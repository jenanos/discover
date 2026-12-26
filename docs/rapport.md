# Rapport

## Klart for flere oppslag, 26. desember 2026

Grunnarbeidet for å fullføre samlingene er gjort. Innholdet er det samme, men hver dag starter nå minst fem oppslag lenger ut enn dagen før. Skriptet er halvert, fra 112 til 54 kB, fordi omrisset av et land følger med landets egen fil.

Testet i nettleser på PC, også i Chromium 61: 132 enhetstester og 151 nettlesertester bestått. Resten av arbeidet står i [planen](plan-fullforing.md).

## Sidebytte og skjermvern, 26. desember 2026

Bildet og teksten bytter plass ved hvert nytt oppslag, i alle samlingene. Alt flytter seg også én piksel hver gang teksten byttes. Det skal minske faren for innbrenning, men virkningen på en skjerm er ikke målt.

Testet i nettleser på PC, også i Chromium 61 fra 2017: 109 enhetstester og 150 nettlesertester bestått. Alle tekster er målt på begge sider i 720p og 1080p. **Ikke testet på Chromecast.**

Siden henter ingen nye filer for dette. Koden vokste med omtrent 1 kB.

## Atlas, 26. desember 2026

Testet i nettleser på PC. **Ingenting er testet på Chromecast ennå.**

| Kontroll | Resultat |
| --- | --- |
| Innholdskontroll | 30 oppslag, 241 faktatekster, 194 kilder |
| Enhetstester | 91 bestått. Omrissene er målt mot offisielt areal, og Norge og landet har alltid samme målestokk |
| Nettlesertester mot produksjonsbygget | 87 bestått. Alle tekster er målt i 720p og 1080p |
| Eldre nettleser | Atlas vist i Chromium 61 fra 2017, uten feil |
| Skjermbilder sett på | Alle ti land |

### Verdt å vite

- Folketall er fra 2025 og eksport fra 2023, som er siste år i kilden (Verdensbanken og WITS). De bør fornyes omtrent én gang i året.
- «Mest eksport» er de to største varetypene med navn i WITS. Store varegrupper kan være delt på flere linjer der, så rekkefølgen er en forenkling.
- Sammenligninger med Norge bruker Fastlands-Norge, 323 807 km². Svalbard og Jan Mayen er ikke med.
- Grenser følger Natural Earth, som viser hvem som kontrollerer området i praksis. Det gjelder blant annet Kashmir. Bildeteksten for India sier det.
- Fjellhøydene i kartene er overdrevet for at de skal synes. Fargene viser høyde, ikke planter eller klima.
- Kilder er uenige om høyden på noen fjell. Pico de Orizaba oppgis til både 5700 og 5610 meter, og Ojos del Salado til 6863 og 6887. Tallene på skjermen følger Store norske leksikon.

## Felles forside, 26. desember 2026

`/discover/` veksler nå mellom Elements og Cosmos hver time. Testet i nettleser på PC med simulert klokke: 79 enhetstester og 63 nettlesertester bestått. Ikke testet på Chromecast.

## Cosmos og timeskift, 26. desember 2026

Testet i nettleser på PC. **Ingenting er testet på Chromecast ennå.**

| Kontroll | Resultat |
| --- | --- |
| Innholdskontroll | 20 oppslag, 160 faktatekster, 94 kilder |
| Enhetstester | 74 bestått. Reisetidene for lyset på kartet er regnet mot NASAs middelavstander |
| Nettlesertester mot produksjonsbygget | 58 bestått. Alle 160 tekster er målt i 720p og 1080p |
| Eldre nettleser | Cosmos og Elements vist i Chromium 61 fra 2017, uten feil |
| Skjermbilder sett på | Alle ti oppslag i Cosmos |

Første åpning av Cosmos er på omtrent 75–220 kB. Andromeda er tyngst på grunn av alle stjernene.

### Verdt å vite

- Avstander og størrelser på kartet er ikke i målestokk. Rekkefølgen og reisetidene stemmer.
- Radarbildet av Venus har kunstige farger, Uranus er fotografert i infrarødt, og blåfargen på Neptun er forsterket. Bildetekstene sier det.
- Venus, månen og Mars er kartlagt i fullt lys. Skyggen på den ene siden er lagt til.
- NASAs faktaside oppgir Olympus Mons til 40 km. ESA oppgir rundt 22 km, og det er brukt.
- NASAs tabell har 28 måner ved Uranus. En 29. ble meldt i 2025, så tallet står ikke på skjermen.
- Merkur- og månetekstene omtaler ferdene BepiColombo og Artemis II i 2026. De bør leses over om et par år.

# Første versjon av Elements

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
