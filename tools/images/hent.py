"""Henter kartdataene til Atlas: python hent.py <data> [id ...]

Uten id hentes bare Natural Earth. Med id hentes også høydene rundt landet fra ETOPO 2022 (NOAA).
Land merket lite=True får omriss fra OpenStreetMap og høyder fra Copernicus DEM (30 m) i stedet.
Noen steder er kysten i OpenStreetMap-kartet for grov. Med kyst=True tegnes den der høydene fra Copernicus møter havet.
Er NOAA nede, legg til --terreng. Da kommer høydene fra terrengflisene til Tilezen (åpne data hos AWS), og kartet skal
krediteres med atlas-kart-terreng, eller atlas-kart-terreng-smaa for et land med lite=True.
Utsnittet er det samme som atlas.py tegner. Det som finnes fra før, hentes ikke på nytt.
"""
import io, json, math, os, sys, tarfile, urllib.request, zipfile
import numpy as np
from atlas import LAND, countries, frame, read_dem, sample, small

NE = ['ne_10m_admin_0_countries', 'ne_10m_lakes', 'ne_10m_admin_0_boundary_lines_land',
      'ne_10m_admin_0_boundary_lines_disputed_areas', 'ne_50m_admin_0_countries', 'ne_110m_admin_0_countries']
ETOPO = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ETOPO_2022_v1_15s.nc?z%5B({}):{}:({})%5D%5B({}):{}:({})%5D'

OSM = 'https://registry.npmjs.org/@geo-maps/countries-land-10m/-/countries-land-10m-0.6.0.tgz'
SEA = 'https://registry.npmjs.org/@geo-maps/countries-maritime-10m/-/countries-maritime-10m-0.6.0.tgz'
TERRENG = 'https://elevation-tiles-prod.s3.amazonaws.com/geotiff/{}/{}/{}.tif'
COPERNICUS = '/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{0}/{0}.tif'


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=300) as r: return r.read()


def write(path, lat, lon, z):
    from netCDF4 import Dataset
    with Dataset(path, 'w') as d:
        for k, v in (('latitude', lat), ('longitude', lon)): d.createDimension(k, len(v)); d.createVariable(k, 'f8', (k,))[:] = v
        d.createVariable('z', 'f4', ('latitude', 'longitude'))[:] = z


def terrain(path, s, n, w, e, step):
    """Høyder og havdyp fra terrengflisene, lagt om fra Mercator til samme rutenett som ETOPO."""
    from concurrent.futures import ThreadPoolExecutor
    from rasterio.io import MemoryFile
    from scipy.ndimage import map_coordinates
    size = lambda k: 512 * 2 ** k
    k = next(k for k in range(3, 12) if 40075017 / size(k) <= 463 * step)
    col = lambda lon: (np.asarray(lon) + 180) / 360 * size(k)
    row = lambda lat: (1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * size(k)
    x0, x1, y0, y1 = int(col(w)) // 512, int(col(e)) // 512, int(row(n)) // 512, int(row(s)) // 512

    def tile(at):
        with MemoryFile(get(TERRENG.format(k, *at))) as m, m.open() as d: return at, d.read(1)
    big = np.zeros(((y1 - y0 + 1) * 512, (x1 - x0 + 1) * 512), 'f4')
    with ThreadPoolExecutor(8) as pool:
        for (x, y), part in pool.map(tile, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
            big[(y - y0) * 512:(y - y0 + 1) * 512, (x - x0) * 512:(x - x0 + 1) * 512] = part
    lat, lon = np.arange(s, n, step / 240), np.arange(w, e, step / 240)
    r, c = np.meshgrid(row(lat) - y0 * 512 - .5, col(lon) - x0 * 512 - .5, indexing='ij')
    write(path, lat, lon, map_coordinates(big, [r, c], order=1, mode='nearest'))


def area(c, land):
    """Gradene bildet dekker, med litt å gå på, og hvor tett punktene skal ligge. Lengdegradene teller fra midten av landet."""
    *_, m, _, lon, lat = frame(c, land)
    mid = c['mid'][0]
    x = (lon - mid + 180) % 360 - 180 + mid
    pad = .01 if c.get('lite') else .1
    return max(lat.min() - pad, -89.9), min(lat.max() + pad, 89.9), x.min() - pad, x.max() + pad, max(1, int(m // 463))


def features(url):
    with tarfile.open(fileobj=io.BytesIO(get(url))) as t: return json.load(t.extractfile('package/map.geo.json'))['features']


def clip(data, keys):
    """Klipper ut de små landene og naboene deres fra kartet over alle land (OpenStreetMap, lisens ODbL)."""
    from shapely import clip_by_rect
    from shapely.geometry import box, mapping, shape
    os.makedirs(f'{data}/osm', exist_ok=True)
    shapes = [(f['properties']['A3'], shape(f['geometry'])) for f in features(OSM)]
    for key in keys:
        a, b, d, e = LAND[key]['box']; w = max(d - a, e - b) * 2
        around = box(a - w, b - w, d + w, e + w)
        near = {k: mapping(q) for k, g in shapes if box(*g.bounds).intersects(around) for q in [clip_by_rect(g, *around.bounds).buffer(0)] if not q.is_empty}
        json.dump(near, open(f'{data}/osm/{key}.json', 'w')); print('klippet', key, *near)


def fine(path, s, n, w, e):
    """Bytter ut høydene over havet i en ETOPO-fil med Copernicus, som har ett punkt per 30 meter."""
    import rasterio
    from rasterio.merge import merge
    name = lambda la, lo: f"Copernicus_DSM_COG_10_{'N' if la >= 0 else 'S'}{abs(la):02d}_00_{'E' if lo >= 0 else 'W'}{abs(lo):03d}_00_DEM"
    tiles = []
    for la in range(math.floor(s), math.floor(n) + 1):
        for lo in range(math.floor(w), math.floor(e) + 1):
            try: tiles.append(rasterio.open(COPERNICUS.format(name(la, lo))))
            except rasterio.errors.RasterioIOError as x:
                if '404' not in str(x): raise    # 404 betyr bare hav i ruten
    z, t = merge(tiles, bounds=(w, s, e, n)); z = z[0]
    lon, lat = t.c + (np.arange(z.shape[1]) + .5) * t.a, t.f + (np.arange(z.shape[0]) + .5) * t.e
    sea = np.minimum(np.nan_to_num(sample(read_dem(path), *np.meshgrid(lon, lat)), nan=-5), -5)
    z = np.where(z > 0, z, sea)[::-1]
    os.remove(path)
    write(path, lat[::-1], lon, z)


def coast(data, keys):
    """Bytter ut kysten i osm/<id>.json med linja mellom land og hav i høydene. Grensene mot naboene er fra kartet med havgrenser."""
    from rasterio.features import shapes
    from rasterio.transform import Affine
    from scipy.ndimage import gaussian_filter, zoom
    from shapely.geometry import box, mapping, shape
    from shapely.ops import unary_union
    waters = {f['properties']['A3']: shape(f['geometry']) for f in features(SEA) if f['properties']['A3'] in [LAND[k]['iso'] for k in keys]}
    for key in keys:
        c = LAND[key]; a, b, d, e = c['box']; pad = max(d - a, e - b) * 1.5
        lat, lon, z = read_dem(f'{data}/dem/{key}.nc')
        j, i = (lat > b - pad) & (lat < e + pad), (lon > a - pad) & (lon < d + pad)
        lat, lon, z = lat[j], lon[i], z[np.ix_(j, i)]
        up = max(2, min(6, 6000 // max(z.shape)))    # glatter ut trinnene mellom punktene
        dx, dy = lon[1] - lon[0], lat[1] - lat[0]
        dry = gaussian_filter(zoom((z > .3).astype('f4'), up, order=1, grid_mode=True, mode='nearest'), up / 2) > .5
        place = Affine(dx / up, 0, lon[0] - dx / 2, 0, dy / up, lat[0] - dy / 2)
        parts = [shape(g) for g, v in shapes(dry.astype('u1'), mask=dry, transform=place) if v]
        land = unary_union([p for p in parts if p.area > 2e-6]).simplify(dx / 5)      # hopper over skjær under 0,02 km²
        own = land.intersection(waters[c['iso']])
        own = unary_union([p for p in getattr(own, 'geoms', [own]) if p.area > 2e-6])
        near = {k: shape(g) for k, g in json.load(open(f'{data}/osm/{key}.json')).items() if k != c['iso']}
        rest = land.difference(waters[c['iso']])
        window = box(*land.bounds)
        # Naboen med mest land i utsnittet får resten av den nye kysten. Med flere naboer langs kysten må dette deles opp.
        side = max(near, key=lambda k: near[k].intersection(window).area, default=None)    # None: ingen naboer, som Mauritius
        if side and near[side].intersects(window): near[side] = unary_union([near[side].difference(window), rest])
        json.dump({c['iso']: mapping(own), **{k: mapping(g) for k, g in near.items()}}, open(f'{data}/osm/{key}.json', 'w')); print('ny kyst', key)


if __name__ == '__main__':
    tiles = '--terreng' in sys.argv
    data, *ids = [a for a in sys.argv[1:] if a != '--terreng']
    missing = [k for k in ids if LAND[k].get('lite') and not os.path.exists(f'{data}/osm/{k}.json')]
    if missing: clip(data, missing)
    for name in NE:
        if os.path.exists(f'{data}/ne/{name}/{name}.shp'): continue
        zipfile.ZipFile(io.BytesIO(get(f'https://naciscdn.org/naturalearth/{name.split("_")[1]}/{"physical" if "lakes" in name else "cultural"}/{name}.zip'))).extractall(f'{data}/ne/{name}')
        print('hentet', name)
    os.makedirs(f'{data}/dem', exist_ok=True)
    land = countries(data) if ids else []
    for key in ids:
        s, n, w, e, step = area(LAND[key], small(data, key, LAND[key]['iso'])[0] if LAND[key].get('lite') else land)
        # Datasettet går fra 180° V til 180° Ø. Utsnitt over datolinja deles i to filer.
        parts = [(w, e)] if w >= -180 and e <= 180 else [(max(w, -180), min(e, 180)), (w + 360, 180) if w < -180 else (-180, e - 360)]
        for i, (a, b) in enumerate(parts):
            path = f'{data}/dem/{key}{"-v" if i else ""}.nc'
            if os.path.exists(path): print('finnes', path); continue
            edge = 179.997
            if tiles: terrain(path, s, n, max(a, -edge), min(b, edge), step)
            else: open(path, 'wb').write(get(ETOPO.format(f'{s:.3f}', step, f'{n:.3f}', f'{max(a, -edge):.3f}', step, f'{min(b, edge):.3f}')))
            if LAND[key].get('lite'): fine(path, s, n, w, e)
            print('hentet', path, os.path.getsize(path) // 1000, 'kB')
        if len(parts) > 1: print(f"  skriv dem=['{key}', '{key}-v'] på {key} i atlas_land.py")
    sharp = [k for k in missing if LAND[k].get('kyst')]
    if sharp: coast(data, sharp)
