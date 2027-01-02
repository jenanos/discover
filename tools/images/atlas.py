"""Tegner relieffkart for Atlas. python atlas.py <data> <ut> [id ...]

<data> har dem/<id>.nc (ETOPO 2022, NOAA) og ne/ (Natural Earth 1:10m).
Hele bildet er 1920 x 1080. Landet plasseres i ruten BOX til venstre, og kartet tones ut under teksten.
"""
import json, os, sys
import numpy as np, shapefile
from netCDF4 import Dataset
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from pyproj import CRS, Transformer
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from shapely.geometry import box, shape
from shapely.ops import linemerge, transform as project, unary_union

W, H = 1920, 1080
SS = 2                      # tegner masker i dobbel størrelse
BOX = (90, 60, 1080, 700)   # der landet skal ligge: venstre, topp, høyre, bunn
# id: ISO, midtpunkt lon/lat, utsnitt av landet (lon0, lat0, lon1, lat1), farge, navn på naboer og hav
LAND = {}; SAMLET = {}; DELT = {}
TOMT = {'Kakhovka Reservoir'}  # tappet da demningen ble ødelagt i 2023
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'atlas_land.py')).read())


def read_dem(path):
    d = Dataset(path)
    z = np.ma.filled(d['z'][:].astype('f4'), 0)
    return np.asarray(d['latitude'][:]), np.asarray(d['longitude'][:]), z


def sample(dem, lon, lat, utenfor=False):
    la, lo, z = dem
    r = (lat - la[0]) / (la[-1] - la[0]) * (len(la) - 1)
    c = (lon - lo[0]) / (lo[-1] - lo[0]) * (len(lo) - 1)
    inside = (r >= 0) & (r <= len(la) - 1) & (c >= 0) & (c <= len(lo) - 1)
    v = map_coordinates(z, [r, c], order=3 if len(la) < 900 else 1, mode='nearest')
    return v if utenfor else np.where(inside, v, np.nan)


def countries(data):
    r = shapefile.Reader(f'{data}/ne/ne_10m_admin_0_countries/ne_10m_admin_0_countries.shp', encoding='utf-8')
    parts = {}
    for s in r.iterShapeRecords(): parts.setdefault(SAMLET.get(s.record['ADM0_A3'], s.record['ADM0_A3']), []).append(shape(s.shape.__geo_interface__))
    move(parts)
    return [(k, unary_union([p.buffer(1e-3) for p in g]).buffer(-1e-3) if len(g) > 1 else g[0]) for k, g in parts.items()]


def move(parts):
    """Flytter det som ligger sør for breddegraden i DELT, over til det andre området."""
    for k, (to, lat) in DELT.items():
        parts.setdefault(to, []).extend(g.intersection(box(-180, -90, 180, lat)) for g in parts[k])
        parts[k] = [g.intersection(box(-180, lat, 180, 90)) for g in parts[k]]


def dividing(data, isos):
    """Linja mellom delene som SAMLET slår sammen."""
    r = shapefile.Reader(f'{data}/ne/ne_10m_admin_0_countries/ne_10m_admin_0_countries.shp', encoding='utf-8')
    parts = {s.record['ADM0_A3']: shape(s.shape.__geo_interface__) for s in r.iterShapeRecords() if s.record['ADM0_A3'] in isos + list(SAMLET)}
    a = parts[isos[0]]
    rest = unary_union([parts[k] for k in isos[1:]])
    line = a.boundary.intersection(rest.buffer(1e-2))
    return [g for g in getattr(line, 'geoms', [line]) if g.geom_type == 'LineString']


def unary_line(parts):
    merged = linemerge(parts)
    return list(getattr(merged, 'geoms', [merged]))


def small(data, key, iso):
    """Et svært lite land og naboene fra OpenStreetMap, klippet av hent.py. Gir land og grenser i samme form som Natural Earth."""
    land = [(k, shape(g)) for k, g in json.load(open(f'{data}/osm/{key}.json')).items()]
    rest = [g for k, g in land if k != iso]
    return land, [a.boundary.intersection(b.buffer(2e-4)) for i, a in enumerate(rest) for b in rest[i + 1:]]


def lakes(data):
    r = shapefile.Reader(f'{data}/ne/ne_10m_lakes/ne_10m_lakes.shp', encoding='utf-8')
    return [shape(s.shape.__geo_interface__) for s in r.iterShapeRecords() if (s.record['scalerank'] or 0) <= 6 and s.record['name'] not in TOMT]


def lines(data, name):
    r = shapefile.Reader(f'{data}/ne/{name}/{name}.shp', encoding='utf-8')
    return [shape(s.shape.__geo_interface__) for s in r.iterShapeRecords() if s.shape.points]


def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], 'f4') / 255


def ramp(v, stops):
    xs = [s[0] for s in stops]
    cs = np.array([hexrgb(s[1]) for s in stops])
    return np.stack([np.interp(v, xs, cs[:, i]) for i in range(3)], -1)


def frame(c, land):
    """Utsnittet til bildet: projeksjonen, landet i meter, meter per piksel og lengde- og breddegrad for hver piksel."""
    lon0, lat0 = c['mid']
    crs = CRS.from_proj4(f'+proj=laea +lat_0={lat0} +lon_0={lon0} +ellps=WGS84 +units=m')
    fwd = Transformer.from_crs('EPSG:4326', crs, always_xy=True)
    inv = Transformer.from_crs(crs, 'EPSG:4326', always_xy=True)
    a, b, d, e = c['box']
    if d < a: d += 360
    ex = np.concatenate([np.linspace(a, d, 60), np.linspace(a, d, 60), np.full(60, a), np.full(60, d)])
    ey = np.concatenate([np.full(60, b), np.full(60, e), np.linspace(b, e, 60), np.linspace(b, e, 60)])
    # Utsnittet følger landet selv, ikke gradnettet rundt det.
    main = unary_union([g for k, g in land if k == c['iso']])
    own = main.intersection(box(a, b, min(d, 180), e))
    if d > 180: own = own.union(main.intersection(box(-180, b, d - 360, e)))
    P = project(fwd.transform, own.simplify(.01))
    x0, y0, x1, y1 = P.bounds
    L, T, R, B = c.get('ramme', BOX)
    m = max((x1 - x0) / (R - L), (y1 - y0) / (B - T))      # meter per piksel
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    ox, oy = cx - m * (L + R) / 2, cy + m * (T + B) / 2     # øvre venstre hjørne
    px = lambda x, y: ((x - ox) / m, (oy - y) / m)

    X, Y = np.meshgrid(ox + (np.arange(W) + .5) * m, oy - (np.arange(H) + .5) * m)
    lon, lat = inv.transform(X, Y)
    return fwd, main, P, m, px, lon, lat


def render(key, data, out, geo):
    c = LAND[key]
    if c.get('lite'):
        land, border = small(data, key, c['iso'])
        geo = {**geo, 'land': land, 'borders': [q for g in border for q in getattr(g, 'geoms', [g]) if q.geom_type == 'LineString'], 'doubt': [], 'lakes': []}
    fwd, main, P, m, px, lon, lat = frame(c, geo['land'])
    x0, y0, x1, y1 = P.bounds; lon0 = c['mid'][0]
    z = np.full(lon.shape, np.nan)
    for name in c.get('dem', [key]):
        part = sample(geo['dem'](name), lon, lat, c.get('utenfor'))  # utenfor=True: strekk høydene ved kanten
        z = np.where(np.isnan(z), part, z)
    z = np.nan_to_num(z, nan=-3000)


    def mask(shapes, width=None):
        im = Image.new('L', (W * SS, H * SS), 0); dr = ImageDraw.Draw(im)
        for g in shapes:
            for q in getattr(g, 'geoms', [g]):
                if q.is_empty: continue
                far = q.bounds
                if far[3] < lat.min() - 3 or far[1] > lat.max() + 3: continue
                rings = [q.coords] if q.geom_type == 'LineString' else [q.exterior.coords] + [i.coords for i in q.interiors]
                for n, ring in enumerate(rings):
                    arr = np.asarray(ring)[:, :2]
                    qx, qy = fwd.transform(arr[:, 0], arr[:, 1]); u, v = px(np.array(qx), np.array(qy))
                    ok = np.isfinite(u) & np.isfinite(v)
                    if not ok.any() or u[ok].max() < -80 or u[ok].min() > W + 80 or v[ok].max() < -80 or v[ok].min() > H + 80: continue
                    pts = [(float(s) * SS, float(t) * SS) for s, t in zip(np.clip(u[ok], -9000, 9000), np.clip(v[ok], -9000, 9000))]
                    if len(pts) < 3: continue
                    if width: dr.line(pts, fill=255, width=width, joint='curve')
                    else: dr.polygon(pts, fill=0 if n else 255)
        return np.asarray(im.resize((W, H), Image.LANCZOS), 'f4') / 255

    # Klipper bort den andre siden av kloden, som ellers brettes over kartet i projeksjonen.
    wide = [box(lon0 + s - 75, max(lat.min() - 6, -88), lon0 + s + 75, min(lat.max() + 6, 88)) for s in (-360, 0, 360)]
    land = mask([part for _, g in geo['land'] for w in wide if g.intersects(w) for part in [g.intersection(w)] if part.geom_type in ('Polygon', 'MultiPolygon')])
    mine = mask([main])
    water = mask([g for g in geo['lakes'] if g.bounds[3] > lat.min() and g.bounds[1] < lat.max()])
    border = mask(geo['borders'], 3)
    doubt = mask(geo['doubt'], 3)

    # Skyggelegging fra nordvest, med overdrevet høyde slik at fjellene synes også i store land.
    zs = gaussian_filter(np.where(land > .5, np.maximum(z, 0), z), .8)
    gy, gx = np.gradient(zs, m)
    k = c.get('relieff', 1.0) * 9 * (m / 1500) ** .72
    nx, ny, nz = -gx * k, gy * k, np.ones_like(zs)
    n = np.sqrt(nx * nx + ny * ny + 1)
    lx, ly, lz = -.52, .52, .68
    shade = np.clip((nx * lx + ny * ly + nz * lz) / n, 0, 1) / lz

    depth = np.clip(-z, 0, 6000)
    sea = ramp(depth, [(0, '#1d4663'), (200, '#153a56'), (2000, '#0e2a42'), (6000, '#081a2c')]) * (.55 + .45 * shade[..., None])
    if c.get('atoll'):
        # Grunt hav rundt korallrevene, tonet inn over de siste meterne.
        reef = np.clip((c['atoll'] - depth) / (c['atoll'] * .6), 0, 1)[..., None]
        sea = sea * (1 - .75 * reef) + .75 * reef * hexrgb('#4fc3c8')
    top = c.get('topp', 3500)
    h = np.clip(z, 0, None) / top
    other = ramp(h, [(0, '#24323d'), (.5, '#33424d'), (1, '#4f5c65')]) * (.35 + .65 * shade[..., None])
    own_c = ramp(h, c['farger']) * (.28 + .78 * shade[..., None])
    lake = np.ones_like(sea) * hexrgb('#1b4a6b')
    img = sea * (1 - land[..., None]) + other * land[..., None]
    img = img * (1 - mine[..., None]) + own_c * mine[..., None]
    img = img * (1 - water[..., None]) + lake * water[..., None]
    img = img * (1 - .38 * (border * (1 - mine))[..., None]) + .38 * (border * (1 - mine))[..., None] * .8
    dash = ((np.add.outer(np.arange(H), np.arange(W)) // 7) % 2)
    img = img * (1 - .5 * (doubt * dash)[..., None]) + .5 * (doubt * dash)[..., None] * .85

    if c.get('deling'):
        split = mask(unary_line(dividing(data, c['deling'])), 5)
        img = img * (1 - .85 * (split * dash)[..., None])

    # Lys kant rundt landet og skygge mot naboene løfter det fram.
    solid = mine > .5
    outd, ind = distance_transform_edt(~solid), distance_transform_edt(solid)
    img *= 1 - .42 * np.exp(-outd / 16)[..., None] * (~solid)[..., None]
    edge = np.clip(1.6 - np.abs(np.where(solid, ind - .5, outd - .5)), 0, 1)
    img = img * (1 - .8 * edge[..., None]) + .8 * edge[..., None] * np.array([1, .95, .82])

    # Tones ut mot teksten til høyre og kartraden nederst.
    bg = hexrgb(c['bg'])
    xx, yy = np.meshgrid(np.arange(W), np.arange(H))
    s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    fade = 1 - s((xx - c.get('fade', 940)) / 210)
    fade *= 1 - .97 * s((yy - 690) / 90)
    fade *= .6 + .4 * s(np.minimum(xx, yy) / 110)
    img = bg + (img - bg) * fade[..., None]
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype('u1'))

    # Navn på naboer, hav og hovedstad.
    fonts = geo['fonts']
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(layer)
    def write(x, y, text, font, fill, anchor='mm', spacing=0):
        if spacing:
            w = sum(font.getlength(t) for t in text) + spacing * (len(text) - 1); x -= w / 2
            for t in text:
                dr.text((x, y), t, font=font, fill=fill, anchor='lm', stroke_width=3, stroke_fill=(8, 18, 28, 150)); x += font.getlength(t) + spacing
        else: dr.text((x, y), text, font=font, fill=fill, anchor=anchor, stroke_width=3, stroke_fill=(8, 18, 28, 190))
    for lo, la, text, kind in c['navn']:
        u, v = px(*fwd.transform(lo, la))
        if kind == 'hav': write(u, v, text, fonts['hav'], (150, 190, 214, 225))
        else: write(u, v, text, fonts['nabo'], (214, 219, 222, 235))
        if u - fonts['nabo'].getlength(text) / 2 < 20 or u < 96 or u > 1010 or v < 54 or v > 690: print(f'  {key}: {text} ligger på {u:.0f},{v:.0f}')
    lo, la, text, side = c['by']
    u, v = px(*fwd.transform(lo, la))
    dr.ellipse((u - 9, v - 9, u + 9, v + 9), fill=(255, 255, 255, 255), outline=(10, 16, 22, 255), width=3)
    dx, dy, an = {'h': (20, 0, 'lm'), 'v': (-20, 0, 'rm'), 'o': (0, -30, 'mm'), 'u': (0, 30, 'mm')}[side]
    dr.text((u + dx, v + dy), text, font=fonts['by'], fill=(255, 255, 255, 255), anchor=an, stroke_width=4, stroke_fill=(10, 16, 22, 220))
    im = Image.alpha_composite(im.convert('RGBA'), layer).convert('RGB')
    path = f'{out}/atlas-{key}.webp'
    im.save(path, quality=80, method=6)
    print(f'{key}: {os.path.getsize(path) // 1000} kB, {m:.0f} m per piksel, landet {(x1-x0)/m:.0f}x{(y1-y0)/m:.0f}')


if __name__ == '__main__':
    data, out, *only = sys.argv[1:]
    cache = {}
    def dem(name):
        if name not in cache: cache[name] = read_dem(f'{data}/dem/{name}.nc')
        return cache[name]
    f = lambda size, bold=False: ImageFont.truetype(f'{data}/fonter/{"b" if bold else "r"}.ttf', size)
    geo = {'land': countries(data), 'lakes': lakes(data), 'dem': dem,
           'borders': lines(data, 'ne_10m_admin_0_boundary_lines_land'), 'doubt': lines(data, 'ne_10m_admin_0_boundary_lines_disputed_areas'),
           'fonts': {'hav': f(27), 'nabo': f(30), 'by': f(33, True)}}
    for key in only or [k for k, c in LAND.items() if 'navn' in c]: render(key, data, out, geo)
