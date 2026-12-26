"""Henter kartdataene til Atlas: python hent.py <data> [id ...]

Uten id hentes bare Natural Earth. Med id hentes også høydene rundt landet fra ETOPO 2022 (NOAA).
Utsnittet er det samme som atlas.py tegner. Det som finnes fra før, hentes ikke på nytt.
"""
import io, os, sys, urllib.request, zipfile
from atlas import LAND, countries, frame

NE = ['ne_10m_admin_0_countries', 'ne_10m_lakes', 'ne_10m_admin_0_boundary_lines_land',
      'ne_10m_admin_0_boundary_lines_disputed_areas', 'ne_50m_admin_0_countries', 'ne_110m_admin_0_countries']
ETOPO = 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/ETOPO_2022_v1_15s.nc?z%5B({}):{}:({})%5D%5B({}):{}:({})%5D'


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=300) as r: return r.read()


def area(c, land):
    """Gradene bildet dekker, med litt å gå på, og hvor tett punktene skal ligge. Lengdegradene teller fra midten av landet."""
    *_, m, _, lon, lat = frame(c, land)
    mid = c['mid'][0]
    x = (lon - mid + 180) % 360 - 180 + mid
    return max(lat.min() - .1, -89.9), min(lat.max() + .1, 89.9), x.min() - .1, x.max() + .1, max(1, int(m // 463))


if __name__ == '__main__':
    data, *ids = sys.argv[1:]
    for name in NE:
        if os.path.exists(f'{data}/ne/{name}/{name}.shp'): continue
        zipfile.ZipFile(io.BytesIO(get(f'https://naciscdn.org/naturalearth/{name.split("_")[1]}/{"physical" if "lakes" in name else "cultural"}/{name}.zip'))).extractall(f'{data}/ne/{name}')
        print('hentet', name)
    os.makedirs(f'{data}/dem', exist_ok=True)
    land = countries(data) if ids else []
    for key in ids:
        s, n, w, e, step = area(LAND[key], land)
        # Datasettet går fra 180° V til 180° Ø. Utsnitt over datolinja deles i to filer.
        parts = [(w, e)] if w >= -180 and e <= 180 else [(max(w, -180), min(e, 180)), (w + 360, 180) if w < -180 else (-180, e - 360)]
        for i, (a, b) in enumerate(parts):
            path = f'{data}/dem/{key}{"-v" if i else ""}.nc'
            if os.path.exists(path): print('finnes', path); continue
            edge = 179.997
            raw = get(ETOPO.format(f'{s:.3f}', step, f'{n:.3f}', f'{max(a, -edge):.3f}', step, f'{min(b, edge):.3f}'))
            open(path, 'wb').write(raw); print('hentet', path, len(raw) // 1000, 'kB')
        if len(parts) > 1: print(f"  skriv dem=['{key}', '{key}-v'] på {key} i atlas_land.py")
