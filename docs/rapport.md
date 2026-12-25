# Sluttrapport, første versjon av Elements

Testet 25. desember 2026 i nettleser på PC. **Ingenting er testet på Chromecast eller TV ennå.** Bruk [prøveprosedyren](tv-test.md).

## Hva som er testet

| Kontroll | Resultat |
| --- | --- |
| Typesjekk og innholdskontroll | Bestått: 10 oppslag, 80 faktatekster, 59 kilder |
| Enhetstester | 54 bestått: startdato, dager før start, begge sommertidsoverganger, årsskifte, midnatt, runder, tilfeldig valg, parametere, dvale, nettfeil og klokke som stilles tilbake |
| Nettlesertester mot produksjonsbygget under `/discover/` | 32 bestått i Chromium 161 |
| Tekst utenfor flata | Alle 80 tekster målt i både 720p og 1080p. Alt ligger innenfor 5 % marg, og navn, bilde og tall står i ro |
| Feilsituasjoner | Manglende bilde, manglende innholdsfil, ugyldig ID og parametere, annen tidssone, side som våkner etter flere døgn |
| Eldre nettleser | Bygget vist og brukt i Chromium 61 fra 2017, uten feil |
| Skjermbilder sett på | Alle ti oppslag. Gull i begge oppløsninger |

## Lastestørrelse

Første åpning med gull er omtrent **147 kB** når tekstfilene er komprimert med gzip. Målet var under 1 MB.

| Del | Størrelse |
| --- | --- |
| Bilde (gull, det største) | 93 kB |
| Tre fontfiler | 45 kB |
| JavaScript, CSS, HTML og innhold | 9 kB |

De andre bildene er på 11–84 kB. Bare det aktive bildet hentes.

## Valg som avviker fra oppdraget

- Bildeteksten står i åpningen øverst i periodesystemet. Da får motivet mer plass.
- Åtte av motivene er ekte fotografier. Ballongen og folien er egne 3D-renderinger.
- Krediteringen vises diskret på skjermen, slik CC-lisensene ber om.
- Oppdraget sa at siden ikke skulle publiseres. Du ba om det i meldingen, så den ligger på GitHub Pages.

## Verdt å vite

- Produksjonstall fra USGS gjelder 2025 og er anslag. De bør oppdateres når neste utgave kommer.
- Lisensen på grafittbildet er bekreftet gjennom Openverse, ikke direkte hos Flickr. De andre er kontrollert på Wikimedia Commons eller hos NASA.
- RSC oppgir utdaterte tall for gullproduksjon og masken til Tutankhamon. De er ikke brukt.
- Det er ikke valgt lisens for koden og tekstene.

## Gjenstår på TV-en

- Leselighet fra 3–5 meter, særlig symbolene i periodesystemet
- Om bevegelsen er jevn på Chromecasten
- Overscan på TV-en
- Om Homey-appen holder siden åpen i en time eller mer
