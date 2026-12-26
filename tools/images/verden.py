"""Lager content/world.json: verdenskartet og omrissene i Atlas. python verden.py <data> <content/world.json>

Omrissene er i samme målestokk (kilometer) og flatetro projeksjon, så landene kan sammenlignes direkte.
"""
import json, os, sys
import shapefile
from pyproj import CRS, Transformer
from shapely.geometry import box, shape
from shapely.ops import transform, unary_union
data, out = sys.argv[1:3]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'atlas_land.py')).read())
LAND['norge'] = dict(iso='NOR', mid=(15, 65), box=(4, 57.5, 31.5, 71.5))

def read(name):
    r = shapefile.Reader(f'{data}/ne/{name}/{name}.shp', encoding='utf-8')
    return {s.record['ADM0_A3']: shape(s.shape.__geo_interface__) for s in r.iterShapeRecords()}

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
result = {'width': 1000, 'height': round((y1 - y0) * k), 'land': path(land.simplify(1.3 / k), k, x0, y1, 12 / k / k), 'countries': {}}
for key, c in LAND.items():
    g = flat(mid[c['iso']]); own = g.intersection(box(x0, y0, x1, y1))
    crs = CRS.from_proj4(f"+proj=laea +lat_0={c['mid'][1]} +lon_0={c['mid'][0]} +units=km")
    a, b, d, e = c['box']
    part = transform(Transformer.from_crs('EPSG:4326', crs, always_xy=True).transform, fine[c['iso']].intersection(box(a, b, min(d, 180), e)))
    l, bt, r, t = part.bounds; w, h = r - l, t - bt; tol = max(w, h) / 420
    result['countries'][key] = {
        'map': path(own.simplify(.5 / k), k, x0, y1, .3 / k / k, 1),
        'shape': path(part.simplify(tol), 1, l, t, tol * tol * 1.5, 0 if max(w, h) > 700 else 1), 'width': round(w), 'height': round(h)}
json.dump(result, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print(os.path.getsize(out), 'byte', len(result['land']), {k: (v['width'], v['height'], len(v['map']), len(v['shape'])) for k, v in result['countries'].items()})
