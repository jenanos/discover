"""Lager verdenskartet (content/world.json) og omrissene (content/land/<id>.json) i Atlas.

python verden.py <data> <content> [id ...]     Uten id lages alt på nytt. Med id lages bare de landene.

Omrissene er i samme målestokk (kilometer) og flatetro projeksjon, så landene kan sammenlignes direkte.
"""
import json, os, sys
import shapefile
from pyproj import CRS, Transformer
from shapely.geometry import Point, box, shape
from shapely.ops import transform, unary_union
data, out, *only = sys.argv[1:]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'atlas_land.py')).read())

def read(name):
    r = shapefile.Reader(f'{data}/ne/{name}/{name}.shp', encoding='utf-8')
    parts = {}
    for s in r.iterShapeRecords(): parts.setdefault(SAMLET.get(s.record['ADM0_A3'], s.record['ADM0_A3']), []).append(shape(s.shape.__geo_interface__))
    for k, (to, lat) in DELT.items():
        parts.setdefault(to, []).extend(g.intersection(box(-180, -90, 180, lat)) for g in parts[k])
        parts[k] = [g.intersection(box(-180, lat, 180, 90)) for g in parts[k]]
    return {k: unary_union([p.buffer(1e-3) for p in g]).buffer(-1e-3) if len(g) > 1 else g[0] for k, g in parts.items()}

def polys(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
def path(g, k, dx, dy, least, digits=0):
    parts = []
    for p in sorted(polys(g), key=lambda p: -p.area):
        if p.area < least: continue
        pts = [((x - dx) * k, (dy - y) * k) for x, y in p.exterior.coords[:-1]]
        f = (lambda v: str(round(v))) if digits == 0 else (lambda v: f'{v:.{digits}f}'.rstrip('0').rstrip('.'))
        seq = []
        for q in ((f(x), f(y)) for x, y in pts):
            if not seq or seq[-1] != q: seq.append(q)
        if len(seq) > 2: parts.append('M' + 'L'.join(f'{a} {b}' for a, b in seq) + 'Z')
    return ''.join(parts)

fine, coarse, mid = read('ne_10m_admin_0_countries'), read('ne_110m_admin_0_countries'), read('ne_50m_admin_0_countries')
def reefs(c, key, crs):
    """Atollene i et øyrike: havet som er grunnere enn c['atoll'] meter, i kilometer."""
    from netCDF4 import Dataset
    from rasterio.features import shapes
    from rasterio.transform import Affine
    d = Dataset(f'{data}/dem/{key}.nc'); la, lo, z = d['latitude'][:], d['longitude'][:], d['z'][:].filled(-9999)
    a, b, x, y = c['box']; j, i = (la > b - .1) & (la < y + .1), (lo > a) & (lo < x)
    la, lo, z = la[j], lo[i], z[j][:, i]; dx, dy = float(lo[1] - lo[0]), float(la[1] - la[0])
    shallow = (z > -c['atoll']).astype('u1')
    parts = [shape(g) for g, v in shapes(shallow, mask=shallow > 0, transform=Affine(dx, 0, float(lo[0]) - dx / 2, 0, dy, float(la[0]) - dy / 2))]
    return transform(Transformer.from_crs('EPSG:4326', crs, always_xy=True).transform, unary_union(parts))

# Verdenskartet: Natural Earth-projeksjonen, uten Antarktis, 1000 enheter bredt.
world = Transformer.from_crs('EPSG:4326', CRS.from_proj4('+proj=natearth +lon_0=11'), always_xy=True)
cut = -169  # kutter ved 169° V, som er kanten av kartet når midten er 11° Ø
def flat(g):
    west = g.intersection(box(-180, -56, cut, 84)); east = g.intersection(box(cut + .01, -56, 180, 84))
    a = transform(world.transform, east) if not east.is_empty else east
    b = transform(lambda x, y: world.transform([v + 360 - .02 for v in x], y), west) if not west.is_empty else west
    return unary_union([a, b])
land = flat(unary_union([g.buffer(.02) for k, g in coarse.items() if k != 'ATA']))
x0, y0, x1, y1 = land.bounds; k = 1000 / (x1 - x0)
def save(name, value):
    with open(f'{out}/{name}.json', 'w') as f: json.dump(value, f, ensure_ascii=False, separators=(',', ':')); f.write('\n')
if not only: save('world', {'width': 1000, 'height': round((y1 - y0) * k), 'land': path(land.simplify(1.3 / k), k, x0, y1, 12 / k / k)})
os.makedirs(f'{out}/land', exist_ok=True)
for key, c in LAND.items():
    if only and key not in only: continue
    exact = shape(json.load(open(f'{data}/osm/{key}.json'))[c['iso']]) if c.get('lite') else fine[c['iso']]
    if 'del' in c: exact = next(p for p in polys(exact) if p.contains(Point(c['del'])))
    g = flat(exact if 'del' in c or c.get('lite') else mid.get(c['iso'], exact)); seen = g.intersection(box(x0, y0, x1, y1))
    if c['box'][2] < c['box'][0]: c['box'] = (*c['box'][:2], c['box'][2] + 360, c['box'][3])
    crs = CRS.from_proj4(f"+proj=laea +lat_0={c['mid'][1]} +lon_0={c['mid'][0]} +units=km")
    a, b, d, e = c['box']
    own = exact.intersection(box(a, b, min(d, 180), e))
    if d > 180: own = unary_union([own, exact.intersection(box(-180, b, d - 360, e))])  # over datolinja
    part = transform(Transformer.from_crs('EPSG:4326', crs, always_xy=True).transform, own)
    if c.get('atoll'): part = reefs(c, key, crs)
    l, bt, r, t = part.bounds; w, h = r - l, t - bt; tol = max(w, h) / 420
    # Små land trenger flere desimaler, og de får være med på verdenskartet selv om de er mindre enn grensen.
    size = max(w, h); digits = 0 if size > 700 else 1 if size > 70 else 2 if size > 7 else 3
    spot = path(seen.simplify(.5 / k), k, x0, y1, .3 / k / k, 1) or path(seen.buffer(.4 / k), k, x0, y1, 0, 1)
    whole = lambda v: round(v) if digits == 0 else round(v, digits)
    value = {'map': spot, 'shape': path(part.simplify(tol), 1, l, t, tol * tol * 1.5, digits), 'width': whole(w), 'height': whole(h)}
    save(f'land/{key}', value)
    print(key, value['width'], 'x', value['height'], 'km,', len(value['map']) + len(value['shape']), 'byte')
