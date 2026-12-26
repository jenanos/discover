# Sjekker

Alle kjøres fra roten av repoet. De tre som viser `dist/`, trenger `npm run build` først og starter serveren selv.

| Skript | Oppgave |
| --- | --- |
| `bilder.mjs` | Skjermbilder av oppslag, satt sammen seks og seks: `node tools/sjekk/bilder.mjs <utmappe> 10 japan:1080 saturn:720:3:right` |
| `overgang.mjs` | Fryser byttet mellom to oppslag midt i overgangen: `node tools/sjekk/overgang.mjs <utmappe> cosmos` |
| `gammel.mjs` | Viser oppslag i Chromium 61 fra 2017: `node tools/sjekk/gammel.mjs <utmappe> 79 chile` |
| `nett.mjs` | Sjekker det publiserte nettstedet gjennom to timeskift: `node tools/sjekk/nett.mjs japan 79` |

Id-ene er de samme som i `?id=`, så neon heter `10`.
