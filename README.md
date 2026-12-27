# Discover

En illustrert faktabok for TV. Den viser ett tema i ti minutter, med et stort motiv, noen nøkkeltall og korte faktatekster som byttes av seg selv. Så kommer det neste. Siden er laget for å åpnes på en Chromecast fra Homey og trenger verken klikk, lyd eller innlogging.

Den har tre samlinger, med minst åtte faktatekster per oppslag. De tyngste grunnstoffene har minst fem:

- **Elements**: alle de 118 grunnstoffene, med hele periodesystemet.
- **Cosmos**: en reise fra sola til det eldste lyset i universet, med et kart som viser hvor vi er.
- **Atlas**: Chile, Japan, Kenya, Island, Mexico, India, Nederland, New Zealand, Egypt og Brasil, med relieffkart og en sammenligning med Norge i samme målestokk.

**Nettsted:** <https://jenanos.github.io/discover/>

![Gull](docs/skjermbilder/gull-1080p.png)

![Saturn](docs/skjermbilder/saturn-1080p.png)

![New Zealand](docs/skjermbilder/new-zealand-1080p.png)

![Japan med bildet til høyre](docs/skjermbilder/japan-720p.png)

## Lenker til Homey

La Homey åpne én av disse på Chromecasten. Alt går av seg selv, så ingen side har noe å klikke på. Hver del har sin egen lenke.

| Lenke | Hva den viser |
| --- | --- |
| `https://jenanos.github.io/discover/` | **Forsiden.** Veksler mellom Elements, Cosmos og Atlas hvert tiende minutt |
| `https://jenanos.github.io/discover/elements/` | Bare grunnstoffer, et nytt hvert tiende minutt |
| `https://jenanos.github.io/discover/cosmos/` | Bare verdensrommet, et nytt sted hvert tiende minutt |
| `https://jenanos.github.io/discover/atlas/` | Bare land, et nytt hvert tiende minutt |
| `https://jenanos.github.io/discover/?id=saturn` | Ett bestemt oppslag, her Saturn. `?id=79` gir gull |

Legg til valg etter `?`, og skill dem med `&`. De virker på alle sidene:

| Eksempel | Hva det gjør |
| --- | --- |
| `…/?interval=1800` | Bytter hver halvtime |
| `…/elements/?interval=86400` | Samme grunnstoff hele dagen |
| `…/cosmos/?order=shuffle` | Blandet rekkefølge, alle én gang per runde |
| `…/elements/?order=random` | Tilfeldig valg hver gang |
| `…/?id=29&facts=20&motion=off` | Kobber, ny tekst hvert 20. sekund, ingen bevegelse |

### Slik lages flyten i Homey

1. Installer appen [Google Chromecast](https://homey.app/no-no/app/com.google.chromecast/) fra Athom, og legg til Chromecasten som enhet.
2. Lag en ny Flow. Under **Når** velger du det som skal starte siden, for eksempel et klokkeslett.
3. Under **Så** velger du Chromecasten og kortet **Cast website**. Lim inn en av lenkene over i feltet **Website URL**, med `https://` foran.
4. Lag en Flow til med kortet **Stop casting**, for når siden skal av igjen.

Trykk på testknappen i flyten for å se siden med en gang. Kortene har engelske navn også når Homey står på norsk.

**Forsvinner siden etter 5–10 minutter?** Det har [andre opplevd](https://community.homey.app/t/cast-website-auf-google-chrome-cast/103681), særlig på Nest Hub. Løsningen deres er en Flow som kjører hvert niende minutt: først **Stop casting**, så **Cast website** med ett sekunds forsinkelse. Da begynner siden på dagens oppslag hver gang, så det samme oppslaget står hele dagen. Vil du ha variasjon, bruk en lenke til hver samling og bytt mellom dem i flyten. Kommer det ikke noe problem, trengs ikke dette.

### Parametere

| Navn | Verdier | Standard | Grenser |
| --- | --- | --- | --- |
| `order` | `sequential`, `shuffle`, `random` | `sequential` | |
| `id` | atomnummeret for grunnstoffer. For Cosmos: det som står etter tallet i filnavnene i [`content/cosmos/`](content/cosmos/), for eksempel `saturn`, `67p`, `sirius` eller `krabbetaka`. For Atlas: `chile`, `japan`, `kenya`, `island`, `mexico`, `india`, `nederland`, `new-zealand`, `egypt` eller `brasil` | dagens | |
| `facts` | sekunder per faktatekst | 30 | 10–3600 |
| `interval` | sekunder per oppslag | 600 (ti minutter) | 60–86 400. Største verdi gir ett per kalenderdag |
| `motion` | `off` slår av all animasjon | på | |
| `side` | `left` eller `right` holder bildet fast på én side | bytter side | |

- Tall utenfor grensene flyttes til nærmeste grense. Null, negative tall og tekst ignoreres.
- Ukjente verdier og ID-er ignoreres, og siden viser dagens oppslag.
- Forsiden kjenner alle `id`-ene. `/elements/`, `/cosmos/` og `/atlas/` kjenner bare sine egne.
- En gyldig `id` går foran dato, `order` og `interval`.
- Har systemet slått på redusert bevegelse, byttes tekstene uten overgang.

### Slik velges oppslaget

- Bildet og teksten bytter plass ved hvert nytt oppslag. Står det samme oppslaget lenger enn en time, bytter de plass hver time.
- Samtidig flytter alt seg én piksel, høyst en halv rem (8 piksler i 720p) fra midten. Når bare faktateksten byttes, ligger alt i ro. Sammen med sidebyttet skal det minske faren for innbrenning. Reglene står i `src/core/placement.ts`.
- Siden starter på dagens oppslag og går til det neste etter ti minutter, regnet fra den ble åpnet. Hver ny dag starter så langt ute i rekka at hver samling flytter seg minst 30 % av en runde, så den som ser på noen timer hver morgen, får noe nytt. Regelen står i `strideOf` i `src/core/selection.ts`. Åpnes den på nytt, begynner den på dagens oppslag igjen.
- Ved midnatt begynner den på det nye døgnets oppslag. Datoen er alltid kalenderdatoen i Oslo, også når enheten bruker en annen tidssone.
- Sekvensene starter 1. januar 2027 med hydrogen, sola og Chile. Datoen settes i [`src/config.ts`](src/config.ts). Tidligere datoer teller bakover.
- Forsiden tar ett oppslag fra hver samling etter tur: hydrogen, sola, Chile, helium, Merkur, Japan og så videre.
- Valget regnes ut fra dato, rekkefølge og lista over ferdige oppslag. Ingenting lagres på enheten.
- **Når du legger til et oppslag, endres rekkefølgen.** Plassen regnes som «dager siden start» delt på antall oppslag, så dagens oppslag kan hoppe den dagen du publiserer. Etterpå er alt stabilt igjen.

## Kjøre lokalt

Krever Node 22.18 eller nyere.

```bash
npm install
npm run dev          # utvikling, http://localhost:5173/elements/
npm run check        # typesjekk, innholdskontroll, enhetstester og bygging
npm run preview      # viser bygget på http://localhost:4173/discover/

npx playwright install chromium   # én gang
npm run test:e2e     # nettlesertester mot det ferdige bygget
```

Mangler nettleseren systembiblioteker på Linux, kjør `npx playwright install --with-deps chromium`.

## Endre et grunnstoff

Alle de 118 grunnstoffene er med. Visningskoden skal ikke endres når innholdet rettes. Eksempel: uran, atomnummer 92.

1. Teksten ligger i `content/elements/092-uran.json`: farger, 3–5 egenskaper, bilde og faktatekster. Grunnstoffene til og med 103 skal ha minst åtte faktatekster, de tyngre minst fem.
2. Bildet ligger i `content/images/092-uran.webp` og er 1920 × 1080. Motivet skal ligge til venstre, over periodesystemet, og tone ut i mørk bakgrunn mot høyre. Største størrelse er 300 kB. Se [`tools/images/`](tools/images/README.md).
3. Opphav og lisens står i `content/credits/elements.json`. Oppdater dem hvis bildet byttes.
4. Hver egenskap og faktatekst må vise til minst én kilde i `content/sources/`. Hver samling har sin egen fil, og kilder som flere samlinger bruker, ligger i `felles.json`.
5. Kjør `npm run kreditering`, `npm run check` og `OPPSLAG=92 npm run test:e2e`, og se på `/elements/?id=92`. Uten `OPPSLAG` testes alle oppslagene.

Med mange oppslag på en gang er det raskere å skrive dem i én arbeidsfil, se [`tools/innhold/`](tools/innhold/README.md).

Navn og symbol hentes fra `content/periodic-table.json`. Sett `"status": "draft"` for å jobbe med et oppslag uten å vise det. Kontrollen stopper bygget ved manglende kilde, manglende bilde, for lange tekster, lav kontrast og desimalpunktum.

## Legge til et sted i Cosmos

Et nytt sted trenger bilde, kreditering og kilder på samme måte. Fila heter for eksempel `content/cosmos/16-titan.json`. Den har noen egne felter:

| Felt | Innhold |
| --- | --- |
| `id` | Kort navn til lenken, bare a–z, tall og bindestrek |
| `order` | Plassen i rekkefølgen, som er en reise utover. Filnavnet begynner med samme tall, så filene etterpå må få nye tall når noe settes inn |
| `name` og `label` | Navnet og linja under det |
| `place` | Hvor på kartet oppslaget hører til, for eksempel `titan` eller `ørn`. Kontrollen skriver ut alle stedene hvis navnet er feil |

Kartet har tre nivåer: solsystemet, stjernene og tåkene i Melkeveien, og galaksene utenfor. Nye steder legges til i `src/cosmos/map.ts`.

## Legge til et land i Atlas

1. Legg landet inn i `tools/images/atlas_land.py`, hent høydene med `hent.py`, og lag kartet og omrisset som beskrevet i [`tools/images/README.md`](tools/images/README.md).
2. Lag `content/atlas/11-<id>.json` med de samme feltene som i Cosmos. `place` er filnavnet i `content/land/`.

Tall om økonomi og folketall skal ha årstall. Eksport og innbyggere må oppdateres når nye tall kommer.

## Publisering på GitHub Pages

[`pages.yml`](.github/workflows/pages.yml) tester og publiserer ved hver push til `main`. I et nytt repo må du én gang velge **Settings → Pages → Source: GitHub Actions**. Pages og Actions er gratis for offentlige repoer.

Bygget bruker bare relative adresser. Det virker derfor både under `/discover/` og på et eget domene uten endringer.

## Oppbygging

| Sted | Innhold |
| --- | --- |
| `content/` | Oppslag, periodesystem, kilder, krediteringer og bilder |
| `src/core/` | Dato, valg av oppslag, tidsplan og URL-parametere. Vet ingenting om innholdet |
| `src/collections/` | Visning og lasting som samlingene deler |
| `src/elements/`, `src/cosmos/`, `src/atlas/` | Kartet i hver samling |
| `build/` | Innholdskontroll, Vite-plugin og lokal server |
| `tools/images/` | Skriptene som lagde bildene |
| `tools/innhold/` | Hjelp til å lese kilder og lage oppslag |
| `tools/sjekk/` | Skjermbilder, overganger, gammel nettleser og sjekk av det publiserte nettstedet |
| `.data/` | Kartdata og Python-miljø på utviklingsmaskinen. Ikke i Git |
| `docs/` | [Planen for å fullføre samlingene](docs/plan-fullforing.md), [prøving på TV](docs/tv-test.md), [sluttrapport](docs/rapport.md) og skjermbilder |

### Støttede nettlesere

JavaScript bygges til ES2015 i ett vanlig skript, og CSS til det Chrome 60 forstår. Visningen er prøvd i Chromium 61 fra 2017. Koden bruker `fetch`, `Promise`, `URLSearchParams`, `Intl` med tidssoner, flexbox, egendefinerte CSS-egenskaper og WebP. Mangler nettleseren tidssonedata, brukes EUs sommertidsregel. Mangler `decode()`, brukes vanlig bildelasting.

## Lisenser

Bildene kommer fra NASA, ESA, Wikimedia Commons og Flickr, eller er laget til prosjektet. Se [KREDITERING.md](KREDITERING.md). To av bildene, silisium og kobber, er delt under CC BY-SA 3.0, og det gjelder også de bearbeidede versjonene. Det er ikke valgt lisens for koden og tekstene ennå.
