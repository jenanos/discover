"""Henter kartdataene til Atlas: python hent.py <data> [id ...]

Uten id hentes bare Natural Earth. Med id hentes også høydene rundt landet fra ETOPO 2022 (NOAA).
Land merket lite=True får omriss fra OpenStreetMap og høyder fra Copernicus DEM (30 m) i stedet.
Utsnittet er det samme som atlas.py tegner. Det som finnes fra før, hentes ikke på nytt.
"""
import io, json, math, os, sys, tarfile, urllib.request, zipfile
import numpy as np
from atlas import LAND, countries, frame, read_dem, sample, small

NE = ['ne_10m_admin_0_countries', 'ne_10m_lakes', 'ne_10m_admin_0_boundary_lines_land',
      'ne_10m_admin_0_boundary_lines_disputed_areas', 'ne_50m_admin_0_countries', 'ne_110m_admin_0_countries']
ETOPO = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ETOPO_2022_v1_15s.nc?z%5B({}):{}:({})%5D%5B({}):{}:({})%5D'

OSM = 'https://registry.npmjs.org/@geo-maps/countries-land-10m/-/countries-land-10m-0.6.0.tgz'
COPERNICUS = '/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{0}/{0}.tif'


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=300) as r: return r.read()


def area(c, land):
    """Gradene bildet dekker, med litt å gå på, og hvor tett punktene skal ligge. Lengdegradene teller fra midten av landet."""
    *_, m, _, lon, lat = frame(c, land)
    mid = c['mid'][0]
    x = (lon - mid + 180) % 360 - 180 + mid
    pad = .01 if c.get('lite') else .1
    return max(lat.min() - pad, -89.9), min(lat.max() + pad, 89.9), x.min() - pad, x.max() + pad, max(1, int(m // 463))


def clip(data, keys):
    """Klipper ut de små landene og naboene deres fra kartet over alle land (OpenStreetMap, lisens ODbL)."""
    from shapely import clip_by_rect
    from shapely.geometry import box, mapping, shape
    os.makedirs(f'{data}/osm', exist_ok=True)
    with tarfile.open(fileobj=io.BytesIO(get(OSM))) as t: world = json.load(t.extractfile('package/map.geo.json'))['features']
    shapes = [(f['properties']['A3'], shape(f['geometry'])) for f in world]
    for key in keys:
        a, b, d, e = LAND[key]['box']; w = max(d - a, e - b) * 2
        around = box(a - w, b - w, d + w, e + w)
        near = {k: mapping(q) for k, g in shapes if box(*g.bounds).intersects(around) for q in [clip_by_rect(g, *around.bounds).buffer(0)] if not q.is_empty}
        json.dump(near, open(f'{data}/osm/{key}.json', 'w')); print('klippet', key, *near)


def fine(path, s, n, w, e):
    """Bytter ut høydene over havet i en ETOPO-fil med Copernicus, som har ett punkt per 30 meter."""
    import rasterio
    from netCDF4 import Dataset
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
    with Dataset(path, 'w') as d:
        for k, v in (('latitude', lat[::-1]), ('longitude', lon)): d.createDimension(k, len(v)); d.createVariable(k, 'f8', (k,))[:] = v
        d.createVariable('z', 'f4', ('latitude', 'longitude'))[:] = z


if __name__ == '__main__':
    data, *ids = sys.argv[1:]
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
            raw = get(ETOPO.format(f'{s:.3f}', step, f'{n:.3f}', f'{max(a, -edge):.3f}', step, f'{min(b, edge):.3f}'))
            open(path, 'wb').write(raw)
            if LAND[key].get('lite'): fine(path, s, n, w, e)
            print('hentet', path, len(raw) // 1000, 'kB')
        if len(parts) > 1: print(f"  skriv dem=['{key}', '{key}-v'] på {key} i atlas_land.py")
