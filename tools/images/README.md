# Bildeverktøy

Skriptene som lagde bildene i `content/images/`. De er ikke en del av bygget, og originalbildene ligger ikke i repoet.

| Skript | Oppgave |
| --- | --- |
| `scene.py` | Rendrer ballongen og folieballen i Blender 4.5: `blender -b -P scene.py -- folie ut.png 1300 140` |
| `cut.py` | Frilegger fotografier med `rembg` og modellen `isnet-general-use`: `python cut.py inn.jpg=ut.png` |
| `compose.py` | Setter frilagte motiver, og lysende gasser i rør (`TUBES`) og foto som ikke frilegges (`PHOTOS`), inn i den felles bakgrunnen og lagrer 1920 × 1080 WebP: `python compose.py <kilder> ../../content/images 079` |
| `cosmos.py` | Setter planeter, stjerner og galakser inn i et mørkt rom. Hele, runde kloder står i `PLANETS`, alt annet i `FIELDS`: `python cosmos.py <kilder> ../../content/images saturn`. `<kilder>` har `<navn>.jpg` |
| `atlas.py` | Tegner relieffkartene: `python atlas.py <data> ../../content/images chile`. Landene står i `atlas_land.py` |
| `verden.py` | Lager verdenskartet og omrissene i Atlas: `python verden.py <data> ../../content chile`. Uten id lages alt på nytt |
| `hent.py` | Henter Natural Earth og høydene rundt et land: `python hent.py <data> chile`. Landet må stå i `atlas_land.py` først. Land merket `lite=True` får omriss fra OpenStreetMap og høyder fra Copernicus DEM. Med `kyst=True` tegnes også kysten av høydene. Med `atoll=100` tegnes havet over 100 meters dybde lyst, og omrisset følger atollene, som på Maldivene. Med `--terreng` hentes høyder og havdyp fra Terrain Tiles på AWS i stedet, når NOAA er nede |
| `flagg.mjs` | Lager flaggene i Atlas: `node tools/images/flagg.mjs <mappa svg i pakken> kenya`. Hent pakken med `npm pack svg-country-flags@1.2.10` og pakk den ut utenfor repoet eller i `.data/`. Landkoden legges i `CODES`. Egne SVG-er i `flagg/` går foran pakken |

På utviklingsmaskinen er `<data>` mappa `.data` i roten av repoet, og Python-miljøet er `.data/venv/bin/python`. Den skal ha:

- `ne/<navn>/<navn>.shp`: Natural Earth `ne_10m_admin_0_countries`, `ne_10m_lakes`, `ne_10m_admin_0_boundary_lines_land`, `ne_10m_admin_0_boundary_lines_disputed_areas`, `ne_50m_admin_0_countries` og `ne_110m_admin_0_countries`
- `dem/<id>.nc`: høyder og havdyp fra ETOPO 2022 (datasettet `ETOPO_2022_v1_15s` hos NOAA ERDDAP) for et område rundt landet, omtrent 1500–2500 punkter bredt
- `osm/<id>.json`: omrisset av svært små land og naboene, laget av `hent.py`. Natural Earth er for grovt til dem
- `fonter/r.ttf` og `fonter/b.ttf`: Source Sans 3 i vanlig og halvfet

Pakkene til kartene og `cosmos.py` står i `requirements.txt`, for Python 3.12. `cut.py` trenger også `rembg[cpu]`, og `scene.py` trenger Blender. De to er ikke installert i `.data/`.

For grunnstoff 3–118 er `<kilder>` mappa `.data/elements`, med `cut/<navn>.png` og `orig/<navn>.jpg`. `rembg` lar seg legge i en midlertidig mappe: `.data/venv/bin/python -m pip install --target <mappe> "rembg[cpu]"`.

`compose.py` venter denne mappestrukturen i `<kilder>`: `cut/<navn>.png`, `render/<navn>.png` og `img/orig2/{sun,aurora}.jpg`. Adressene til originalene står i `content/credits/`. Legg nye motiver inn i `SCENES` øverst i skriptet.

Motivet skal ligge omtrent mellom x = 90 og 1050 og slutte rundt y = 700, for der begynner periodesystemet.
