# Plan: fullføre Elements, Cosmos og Atlas

Les [`AGENTS.md`](../AGENTS.md) først. Den har reglene og erfaringene. Denne fila sier hva som skal gjøres, og hvor langt vi er kommet. Kryss av her når noe er ferdig.

## Mål

| Samling | Nå | Ferdig | Nye |
| --- | --- | --- | --- |
| Elements | 118 | 118 | 0 |
| Cosmos | 40 | 40 | 0 |
| Atlas | 151 | 196 | 45 |

Planen begynte med 324 nye oppslag og rundt 2600 faktatekster, fordelt på elleve puljer med omtrent 30 oppslag i hver. Etter pulje 1–10 gjenstår 45. Etter TV-prøven er kravet til Atlas økt fra 8 til 20 fakta per land, se under. Da er det rundt 900 nye faktatekster igjen.

## Valg som ligger til grunn

Eieren godkjente disse 26. desember 2026.

- **Cosmos stopper på 40.** Samlingen har ingen naturlig slutt, så lista under er et utvalg.
- **Grunnstoff 104–118 kan ha fem fakta.** De andre skal ha minst åtte. Kontrollen er satt opp slik.
- **De 50 amerikanske delstatene venter.** De blir eventuelt en egen samling etterpå.
- **Ferdige puljer publiseres rett til `main`.**
- **Atlas er godkjent på TV.** Eieren så på kartene 28. desember 2026 og syntes de var veldig bra. Skriften på kartene endres ikke, og pulje 6–11 kan gjøres.
- **Atlas skal ha minst 20 fakta per land** (ønske fra eieren 28. desember 2026). Et oppslag står i ti minutter og en tekst i 30 sekunder, så 20 tekster gir ingen gjentakelser. Med 8 begynte de på nytt etter fire minutter.
- **Atlas hopper rundt i verden** (ønske fra eieren 30. desember 2026). To naboland skal ikke komme etter hverandre. Rekka regnes ut i `build/order.ts`, og `order` i filene er bare et løpenummer.
- **Alle land i Atlas skal vise flagget sitt** (ønske fra eieren 30. desember 2026). Det står under navnet, der grunnstoffene har kjemisk symbol. De 151 første er ferdige. Pulje 11 lager flagg sammen med kartene.
- **Økonomi er fortsatt bra, men skal ikke dominere.** Velg det mest interessante om landet, se «Hva faktaene skal handle om».

## Fase 0: grunnarbeid (ferdig 26. desember 2026)

- [x] Verktøyene er samlet i `tools/sjekk/`, `tools/innhold/` og `tools/images/`. Kartdata, Python-miljø og Chromium 61 ligger i `.data/` på utviklingsmaskinen, utenfor Git.
- [x] Hver dag starter minst fem oppslag lenger ut. Med tre timer om dagen har Elements vist alle 118 etter 47 dager. Med ett hakk om dagen ville det tatt 116.
- [x] Omrisset av et land følger med landets egen fil. Skriptet gikk fra 112 til 54 kB, og bygget stopper over 200 kB.
- [x] Kilder og krediteringer er delt per samling. Bildelista i `KREDITERING.md` lages med `npm run kreditering`.
- [x] Testene regner ut rekkefølgen selv og tåler at samlingene vokser. `OPPSLAG=10,japan npm run test:e2e` tester bare noen oppslag.
- [x] Kontrollen godtar tresifret `order` og fem fakta for 104–118. Norge kan være et oppslag og sammenlignes da med Sverige.
- [x] **TV-prøve av Atlas, gjort av eieren** 28. desember 2026: «ser veldig bra ut». De ti første kartene trenger ikke tegnes på nytt.

Nettlesertestene er ikke delt opp i GitHub Actions. De tok 20 sekunder for 30 oppslag, så 354 oppslag bør ta rundt fire minutter. Grensen er 15.

## Fase 1: innholdet

Hver pulje begynner med de vanskeligste oppslagene. Da kommer problemene fram før resten lages.

- [x] **1. Cosmos, alle 30** (ferdig 26. desember 2026)**.** Sola, Ceres, Pluto, Eris, Haumea, Makemake, Io, Europa, Ganymedes, Callisto, Titan, Enceladus, Triton, Bennu, 67P, Halley, Proxima Centauri, Sirius, Betelgeuse, Polaris, TRAPPIST-1, Oriontåka, Krabbetåka, Ørnetåka, Ringtåka, Melkeveien, Sagittarius A*, M87*, Den store magellanske sky og bakgrunnsstrålingen.
  - Kartet må få et ekstra nivå for steder utenfor solsystemet. Gjør det først.
  - Eris, Haumea og Makemake finnes ikke på nære bilder. Bruk illustrasjoner fra NASA eller ESA, og si det i bildeteksten.
  - Skal rekkefølgen bli en reise utover, må `order` og filnavnene på de ti første endres.
- [x] **2. Elements 3–34**, 26 nye (ferdig 26. desember 2026).
- [x] **3. Elements 35–62**, 27 nye (ferdig 26. desember 2026).
- [x] **4. Elements 63–91**, 28 nye (ferdig 26. desember 2026).
  - Astat, actinium, protactinium og radon er vist med ekte foto. Francium er vist med uranmalm.
- [x] **5. Elements 92–118**, 27 nye (ferdig 26. desember 2026).
  - Mange av disse finnes det ikke foto av. Vis noe ekte som hører til, for eksempel laboratoriet, en partikkelakselerator eller personen stoffet er oppkalt etter.

- [x] **5b. Atlas: minst 20 fakta til hvert av de ti første landene** (ferdig 28. desember 2026). Kravet står i `build/content.ts`.
- [x] **6. Atlas: Norden og resten av Europa, del 1** (31, ferdig 28. desember 2026). Vatikanet, Kosovo, Russland, Sverige, Norge, Danmark, Finland, Estland, Latvia, Litauen, Polen, Tyskland, Belgia, Luxembourg, Frankrike, Monaco, Storbritannia, Irland, Spania, Portugal, Andorra, Italia, San Marino, Malta, Sveits, Liechtenstein, Østerrike, Tsjekkia, Slovakia, Ungarn og Slovenia.
  - Vatikanet sammenlignes med en fotballbane, Monaco med Vatikanet, Andorra med Hitra, og San Marino, Malta og Liechtenstein med Karmøy.
  - Faktaene er sjekket mot kildene av den som skrev dem, ikke av en ny agent. Se [rapporten](rapport.md).
- [x] **7. Atlas: Europa del 2 og Vest-Asia** (31, ferdig 28. desember 2026). Kroatia, Bosnia-Hercegovina, Serbia, Montenegro, Nord-Makedonia, Albania, Hellas, Bulgaria, Romania, Moldova, Ukraina, Belarus, Tyrkia, Kypros, Georgia, Armenia, Aserbajdsjan, Syria, Libanon, Israel, Palestina, Jordan, Irak, Iran, Kuwait, Saudi-Arabia, Bahrain, Qatar, De forente arabiske emirater, Oman og Jemen.
  - Bahrain sammenlignes med Hitra. Kypros er tegnet som ett land med stiplet delelinje.
  - Tre agenter uten forhistorie sjekket faktaene mot kildene. Se [rapporten](rapport.md).
- [x] **8. Atlas: resten av Asia** (27, ferdig 30. desember 2026). Nord-Korea, Maldivene, Kasakhstan, Usbekistan, Turkmenistan, Kirgisistan, Tadsjikistan, Afghanistan, Pakistan, Nepal, Bhutan, Bangladesh, Sri Lanka, Kina, Mongolia, Sør-Korea, Myanmar, Thailand, Laos, Kambodsja, Vietnam, Malaysia, Singapore, Brunei, Indonesia, Filippinene og Øst-Timor.
  - Maldivene er tegnet med atollene, for øyene er for små til å synes. Singapore sammenlignes med Karmøy.
  - Tre agenter uten forhistorie sjekket faktaene mot kildene. Se [rapporten](rapport.md).
- [x] **9. Atlas: Afrika, del 1** (26, ferdig 2. januar 2027). Lesotho, Seychellene, Sør-Afrika, Eswatini, Namibia, Botswana, Zimbabwe, Mosambik, Madagaskar, Mauritius, Komorene, Malawi, Zambia, Angola, Tanzania, Uganda, Rwanda, Burundi, Etiopia, Eritrea, Djibouti, Somalia, Sudan, Sør-Sudan, Kongo-Kinshasa og Kongo-Brazzaville.
  - Seychellene er tegnet med de indre øyene og sammenlignes med Hitra. Mauritius og Komorene sammenlignes med Hinnøya. Somaliland er en del av Somalia, med stiplet delelinje.
  - Høydene er hentet fra en reservekilde, for NOAA var nede. Se [rapporten](rapport.md).
  - Tre agenter uten forhistorie sjekket faktaene mot kildene.
- [x] **10. Atlas: Afrika, del 2** (26, ferdig 2. januar 2027). Marokko, Algerie, Tunisia, Libya, Mauritania, Mali, Niger, Tsjad, Den sentralafrikanske republikk, Kamerun, Gabon, Ekvatorial-Guinea, São Tomé og Príncipe, Nigeria, Benin, Togo, Ghana, Elfenbenskysten, Burkina Faso, Liberia, Sierra Leone, Guinea, Guinea-Bissau, Senegal, Gambia og Kapp Verde.
  - Vest-Sahara er skilt fra Marokko med stiplet linje og eget navn på kartene. São Tomé og Príncipe sammenlignes med Hitra, Kapp Verde med Hinnøya.
  - Den sentralafrikanske republikk heter «Sentral-Afrika» og São Tomé og Príncipe «São Tomé» i overskriften, fordi navnene er for lange. Det fulle navnet står i linja under.
  - Høydene er hentet fra reservekilden, som i pulje 9.
  - Tre agenter uten forhistorie sjekket faktaene mot kildene. Se [rapporten](rapport.md).
- [ ] **11. Atlas: Amerika og Oseania** (45). Fiji, Kiribati, Nauru, USA, Canada, Guatemala, Belize, Honduras, El Salvador, Nicaragua, Costa Rica, Panama, Cuba, Jamaica, Haiti, Den dominikanske republikk, Bahamas, Antigua og Barbuda, Barbados, Dominica, Grenada, Saint Kitts og Nevis, Saint Lucia, Saint Vincent og Grenadinene, Trinidad og Tobago, Colombia, Venezuela, Guyana, Surinam, Ecuador, Peru, Bolivia, Paraguay, Uruguay, Argentina, Australia, Papua Ny-Guinea, Salomonøyene, Vanuatu, Samoa, Tonga, Tuvalu, Marshalløyene, Mikronesiaføderasjonen og Palau. Fiji og Kiribati ligger over datolinja.

Lista er de 193 medlemmene av FN, Vatikanet, Palestina og Kosovo. Sammen med de ti ferdige blir det 196. Navnene følger Store norske leksikon. Regjeringen.no slipper ikke inn automatiske oppslag, så lista der er ikke brukt.

### Hva faktaene skal handle om

De 20 tekstene om et land skal gi et bilde av hele landet. Dette er en rettesnor, ikke en kvote:

- **Høyst sju om økonomi:** hva landet lever av, kjente selskaper, eksport og strøm.
- **Minst ti om annet,** fra minst fem av disse: natur og dyr, historie, folk og språk, mat, kunst og musikk, sport, vitenskap og oppfinnelser, byer og byggverk, tro og skikker, rekorder og rariteter.
- Minst én tekst knytter landet til Norge når det finnes noe ekte å si.
- Spør om hver tekst: Ville noen ved bordet sagt «visste du at …»? Hvis ikke, finn noe annet.
- Bland rekkefølgen, så to tekster om samme tema ikke kommer etter hverandre. Den første skal fange interessen, for den ser alle.
- To tekster om samme land skal ikke gjenta det samme tallet eller poenget.
- Finnes det ikke 20 gode fakta om et svært lite land, skriv færre og før opp unntaket i kontrollen med en grunn. Heller det enn fyll.

### Slik gjøres en pulje

1. Finn og les kilder. Skriv oppslagene i en arbeidsfil, og lag filene med `tools/innhold/lag.ts`, eller `skriv.py` for land. Ta rundt fem land om gangen, og commit dem med `"status": "draft"`, så ikke noe går tapt om økten stopper.
2. Lag bilder og kart, og flagg til land (se «Flagg» under). Se på alle med `tools/sjekk/bilder.mjs`.
3. La en agent uten forhistorie sjekke hvert faktum mot kilden. Rett det som ikke stemmer.
4. Sett `"status": "published"`. Kjør `npm run kreditering`, `npm run check` og alle nettlesertestene.
5. Se på noen av oppslagene med `tools/sjekk/gammel.mjs`.
6. Commit, push og vent på GitHub Actions. Sjekk nettstedet med `tools/sjekk/nett.mjs`.
7. Kryss av her, og skriv nye erfaringer i `AGENTS.md`.

### Særlig for Atlas

- Folketall og areal for alle land ligger i `.data/verdensbanken/` (hentet fra Verdensbanken i desember 2026). Eksport hentes fra WITS, ett land om gangen.
- Mangler et tall, brukes en annen egenskap. Tall skal aldri anslås.
- Svært små land blir nesten usynlige ved siden av Norge. Gi dem `compare` med noe mindre og kjent. I `atlas_land.py` merkes de `lite=True`, så omriss og høyder blir fine nok. Se etter kantete kyst, og legg til `kyst=True` hvis den er det.
- Verdensbankens areal kan ta med havområder. Det gjaldt Sverige, Nederland og Frankrike. Omrisstesten fanger det.
- Omrisset kontrolleres mot arealet i oppslaget. Avvik på over 8 prosent stopper testene. Unntak skrives i `tests/unit/content.test.ts` med en grunn.

### Flagg

Et land kan ikke publiseres uten flagg. Kontrollen stopper bygget hvis `content/flagg/<id>.webp` mangler.

1. Legg landkoden inn i `CODES` i `tools/images/flagg.mjs`, og kjør skriptet for de nye landene. [`tools/images/README.md`](../tools/images/README.md) sier hvordan pakken med flagg hentes.
2. Les «<land>s flagg og våpen» i Store norske leksikon. Sammenlign farger, figurer og proporsjoner med det ferdige flagget. Se særlig etter endringer etter 2018, for pakken kan ha gamle utgaver. Mauritania fikk for eksempel nytt flagg i 2017.
3. Er flagget utdatert, legg et riktig som `tools/images/flagg/<id>.svg`, med en kommentar om kilden. Skriv det i rapporten. Bygger det på noe med egen lisens, får det sin egen kreditering, `atlas-flagg-<id>`.
4. Har landet et omstridt flagg, velg ett og si i en faktatekst hvilket det er, som for Afghanistan.
5. La den som sjekker faktaene, også se på flagget. Tekst om flagget må stemme med det som vises.
6. Linja under navnet deler plass med flagget og bør ha høyst 30 tegn.

## Fase 2: avslutning

- [ ] Se gjennom alle tre samlingene i Chromium 61, og mål lastestørrelsen.
- [ ] Oppdater README, `docs/rapport.md` og skjermbildene.
- [ ] Ny prøve på TV, se [`tv-test.md`](tv-test.md).
