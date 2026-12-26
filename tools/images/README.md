# Bildeverktøy

Skriptene som lagde bildene i `content/images/`. De er ikke en del av bygget, og originalbildene ligger ikke i repoet.

| Skript | Oppgave |
| --- | --- |
| `scene.py` | Rendrer ballongen og folieballen i Blender 4.5: `blender -b -P scene.py -- folie ut.png 1300 140` |
| `cut.py` | Frilegger fotografier med `rembg` og modellen `isnet-general-use`: `python cut.py inn.jpg=ut.png` |
| `compose.py` | Setter motivene inn i den felles bakgrunnen og lagrer 1920 × 1080 WebP: `python compose.py <kilder> ../../content/images 079` |
| `cosmos.py` | Setter planetbildene inn i et mørkt rom: `python cosmos.py <kilder> ../../content/images saturn`. `<kilder>` har `<navn>.jpg` |

Trenger Python 3.12 med `pillow`, `numpy`, `scipy` og `rembg[cpu]`.

`compose.py` venter denne mappestrukturen i `<kilder>`: `cut/<navn>.png`, `render/<navn>.png` og `img/orig2/{sun,aurora}.jpg`. Adressene til originalene står i `content/credits.json`. Legg nye motiver inn i `SCENES` øverst i skriptet.

Motivet skal ligge omtrent mellom x = 90 og 1050 og slutte rundt y = 700, for der begynner periodesystemet.
