# Discover

En illustrert faktabok for TV. Den viser ett tema i ti minutter, med et stort motiv, noen nøkkeltall og korte faktatekster som byttes av seg selv. Så kommer det neste. Siden er laget for å åpnes på en Chromecast fra Homey og trenger verken klikk, lyd eller innlogging.

Den har tre samlinger, med minst åtte faktatekster per oppslag og minst 20 per land. De tyngste grunnstoffene har minst fem:

- **Elements**: alle de 118 grunnstoffene, med hele periodesystemet.
- **Cosmos**: en reise fra sola til det eldste lyset i universet, med et kart som viser hvor vi er.
- **Atlas**: 151 land: Chile, Japan, Kenya, Island, Mexico, India, Nederland, New Zealand, Egypt, Brasil, Vatikanet, Kosovo, Sverige, Norge, Danmark, Finland, Russland, Estland, Latvia, Litauen, Polen, Tyskland, Belgia, Luxembourg, Frankrike, Monaco, Storbritannia, Irland, Spania, Portugal, Andorra, Italia, San Marino, Malta, Sveits, Liechtenstein, Østerrike, Tsjekkia, Slovakia, Ungarn, Slovenia, Kroatia, Bosnia-Hercegovina, Serbia, Montenegro, Nord-Makedonia, Albania, Hellas, Bulgaria, Romania, Moldova, Ukraina, Belarus, Tyrkia, Kypros, Georgia, Armenia, Aserbajdsjan, Syria, Libanon, Israel, Palestina, Jordan, Irak, Iran, Kuwait, Saudi-Arabia, Bahrain, Qatar, De forente arabiske emirater, Oman, Jemen, Nord-Korea, Maldivene, Kasakhstan, Usbekistan, Turkmenistan, Kirgisistan, Tadsjikistan, Afghanistan, Pakistan, Nepal, Bhutan, Bangladesh, Sri Lanka, Kina, Mongolia, Sør-Korea, Myanmar, Thailand, Laos, Kambodsja, Vietnam, Malaysia, Singapore, Brunei, Indonesia, Filippinene, Øst-Timor, Lesotho, Seychellene, Sør-Afrika, Eswatini, Namibia, Botswana, Zimbabwe, Mosambik, Madagaskar, Mauritius, Komorene, Malawi, Zambia, Angola, Tanzania, Uganda, Rwanda, Burundi, Etiopia, Eritrea, Djibouti, Somalia, Sudan, Sør-Sudan, Kongo-Kinshasa, Kongo-Brazzaville, Marokko, Algerie, Tunisia, Libya, Mauritania, Mali, Niger, Tsjad, Den sentralafrikanske republikk, Kamerun, Gabon, Ekvatorial-Guinea, São Tomé og Príncipe, Nigeria, Benin, Togo, Ghana, Elfenbenskysten, Burkina Faso, Liberia, Sierra Leone, Guinea, Guinea-Bissau, Senegal, Gambia og Kapp Verde, med flagg, relieffkart og en sammenligning med Norge i samme målestokk. De minste landene sammenlignes med noe mindre, for eksempel Karmøy.

**Nettsted:** <https://jenanos.github.io/discover/>

![Gull](docs/skjermbilder/gull-1080p.png)

![Saturn](docs/skjermbilder/saturn-1080p.png)

![New Zealand](docs/skjermbilder/new-zealand-1080p.png)

![Japan med bildet til høyre](docs/skjermbilder/japan-720p.png)

## Lenker til Homey

Det er fire moduser, og hver har sin egen lenke. La Homey åpne den du vil ha på Chromecasten. Alt går av seg selv.

| Modus | Lenke | Hva den viser |
| --- | --- | --- |
| **Alle** | `https://jenanos.github.io/discover/` | Veksler mellom Elements, Cosmos og Atlas |
| **Elements** | `https://jenanos.github.io/discover/elements/` | Bare grunnstoffer |
| **Cosmos** | `https://jenanos.github.io/discover/cosmos/` | Bare verdensrommet |
| **Atlas** | `https://jenanos.github.io/discover/atlas/` | Bare land |

Alle fire bytter til et nytt oppslag hvert tiende minutt. Vil du ha ett bestemt oppslag, bruk `https://jenanos.github.io/discover/?id=saturn`. `?id=79` gir gull.

Legg til valg etter `?`, og skill dem med `&`. De virker på alle sidene:

| Eksempel | Hva det gjør |
| --- | --- |
| `…/?interval=1800` | Bytter hver halvtime |
| `…/elements/?interval=86400` | Samme grunnstoff hele dagen |
| `…/cosmos/?order=shuffle` | Blandet rekkefølge, alle én gang per runde |
| `…/elements/?order=random` | Tilfeldig valg hver gang |
| `…/?id=29&facts=20&motion=off` | Kobber, ny tekst hvert 20. sekund, ingen bevegelse |

Åpnes lenken på nytt, begynner siden på dagens oppslag igjen. En flyt som caster på nytt hvert niende minutt, viser derfor det samme oppslaget hele dagen.

### Parametere

| Navn | Verdier | Standard | Grenser |
| --- | --- | --- | --- |
| `order` | `sequential`, `shuffle`, `random` | `sequential` | |
| `id` | atomnummeret for grunnstoffer. For Cosmos: det som står etter tallet i filnavnene i [`content/cosmos/`](content/cosmos/), for eksempel `saturn`, `67p`, `sirius` eller `krabbetaka`. For Atlas: `chile`, `japan`, `kenya`, `island`, `mexico`, `india`, `nederland`, `new-zealand`, `egypt`, `brasil`, `vatikanet`, `kosovo`, `sverige`, `norge`, `danmark`, `finland`, `russland`, `estland`, `latvia`, `litauen`, `polen`, `tyskland`, `belgia`, `luxembourg`, `frankrike`, `monaco`, `storbritannia`, `irland`, `spania`, `portugal`, `andorra`, `italia`, `san-marino`, `malta`, `sveits`, `liechtenstein`, `osterrike`, `tsjekkia`, `slovakia`, `ungarn`, `slovenia`, `kroatia`, `bosnia-hercegovina`, `serbia`, `montenegro`, `nord-makedonia`, `albania`, `hellas`, `bulgaria`, `romania`, `moldova`, `ukraina`, `belarus`, `tyrkia`, `kypros`, `georgia`, `armenia`, `aserbajdsjan`, `syria`, `libanon`, `israel`, `palestina`, `jordan`, `irak`, `iran`, `kuwait`, `saudi-arabia`, `bahrain`, `qatar`, `emiratene`, `oman`, `jemen`, `nord-korea`, `maldivene`, `kasakhstan`, `usbekistan`, `turkmenistan`, `kirgisistan`, `tadsjikistan`, `afghanistan`, `pakistan`, `nepal`, `bhutan`, `bangladesh`, `sri-lanka`, `kina`, `mongolia`, `sor-korea`, `myanmar`, `thailand`, `laos`, `kambodsja`, `vietnam`, `malaysia`, `singapore`, `brunei`, `indonesia`, `filippinene`, `ost-timor`, `lesotho`, `seychellene`, `sor-afrika`, `eswatini`, `namibia`, `botswana`, `zimbabwe`, `mosambik`, `madagaskar`, `mauritius`, `komorene`, `malawi`, `zambia`, `angola`, `tanzania`, `uganda`, `rwanda`, `burundi`, `etiopia`, `eritrea`, `djibouti`, `somalia`, `sudan`, `sor-sudan`, `kongo-kinshasa`, `kongo-brazzaville`, `marokko`, `algerie`, `tunisia`, `libya`, `mauritania`, `mali`, `niger`, `tsjad`, `den-sentralafrikanske-republikk`, `kamerun`, `gabon`, `ekvatorial-guinea`, `sao-tome-og-principe`, `nigeria`, `benin`, `togo`, `ghana`, `elfenbenskysten`, `burkina-faso`, `liberia`, `sierra-leone`, `guinea`, `guinea-bissau`, `senegal`, `gambia` eller `kapp-verde` | dagens | |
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
- Forsiden tar ett oppslag fra hver samling etter tur: hydrogen, sola, Chile, helium, Merkur og så videre.
- Landene i Atlas hopper rundt i verden, så to naboer aldri kommer etter hverandre. Rekka regnes ut når siden bygges, i [`build/order.ts`](build/order.ts). Chile er alltid først. Et nytt land finner sin egen plass, og da kan også de andre få en ny. `order` i filene er bare et løpenummer for landene.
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
2. Lag `content/atlas/11-<id>.json` med de samme feltene som i Cosmos. `order` er neste ledige nummer og styrer ikke når landet vises. `place` er filnavnet i `content/land/`. Svært små land har også `compare`, som sier hva de skal sammenlignes med i stedet for Norge: `{ "place": "karmoy", "name": "Karmøy" }`. Det raskeste er å skrive landet som en tekstfil og bruke `tools/innhold/skriv.py`.
3. Lag flagget med `tools/images/flagg.mjs`. Det havner i `content/flagg/<id>.webp`, og kontrollen stopper bygget hvis det mangler.

Tall om økonomi og folketall skal ha årstall. Eksport og innbyggere må oppdateres når nye tall kommer.

## Publisering på GitHub Pages

[`pages.yml`](.github/workflows/pages.yml) tester og publiserer ved hver push til `main`. I et nytt repo må du én gang velge **Settings → Pages → Source: GitHub Actions**. Pages og Actions er gratis for offentlige repoer.

Bygget bruker bare relative adresser. Det virker derfor både under `/discover/` og på et eget domene uten endringer.

## Oppbygging

| Sted | Innhold |
| --- | --- |
| `content/` | Oppslag, periodesystem, kilder, krediteringer, bilder og flagg |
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
