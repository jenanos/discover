# Plan: fullføre Elements, Cosmos og Atlas

Les [`AGENTS.md`](../AGENTS.md) først. Den har reglene og erfaringene. Denne fila sier hva som skal gjøres, og hvor langt vi er kommet. Kryss av her når noe er ferdig.

## Mål

| Samling | Nå | Ferdig | Nye |
| --- | --- | --- | --- |
| Elements | 91 | 118 | 27 |
| Cosmos | 40 | 40 | 0 |
| Atlas | 10 | 196 | 186 |

Planen begynte med 324 nye oppslag og rundt 2600 faktatekster, fordelt på elleve puljer med omtrent 30 oppslag i hver. Etter pulje 1–4 gjenstår 213.

## Valg som ligger til grunn

Eieren godkjente disse 26. desember 2026.

- **Cosmos stopper på 40.** Samlingen har ingen naturlig slutt, så lista under er et utvalg.
- **Grunnstoff 104–118 kan ha fem fakta.** De andre skal ha minst åtte. Kontrollen er satt opp slik.
- **De 50 amerikanske delstatene venter.** De blir eventuelt en egen samling etterpå.
- **Ferdige puljer publiseres rett til `main`.**
- **Atlas venter på TV-prøven.** Pulje 6–11 skal ikke startes før eieren har sett på kartene på TV-en og sagt at skriften er stor nok. Cosmos og Elements, pulje 1–5, kan gjøres nå.

## Fase 0: grunnarbeid (ferdig 26. desember 2026)

- [x] Verktøyene er samlet i `tools/sjekk/`, `tools/innhold/` og `tools/images/`. Kartdata, Python-miljø og Chromium 61 ligger i `.data/` på utviklingsmaskinen, utenfor Git.
- [x] Hver dag starter minst fem oppslag lenger ut. Med tre timer om dagen har Elements vist alle 118 etter 47 dager. Med ett hakk om dagen ville det tatt 116.
- [x] Omrisset av et land følger med landets egen fil. Skriptet gikk fra 112 til 54 kB, og bygget stopper over 200 kB.
- [x] Kilder og krediteringer er delt per samling. Bildelista i `KREDITERING.md` lages med `npm run kreditering`.
- [x] Testene regner ut rekkefølgen selv og tåler at samlingene vokser. `OPPSLAG=10,japan npm run test:e2e` tester bare noen oppslag.
- [x] Kontrollen godtar tresifret `order` og fem fakta for 104–118. Norge kan være et oppslag og sammenlignes da med Sverige.
- [ ] **TV-prøve, gjøres av eieren:** se på Japan, Saturn og gull fra spiseplassen. Må skriften på kartene i Atlas bli større, endres den i `tools/images/atlas.py`, og de ti første kartene tegnes på nytt før pulje 6.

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
- [ ] **5. Elements 92–118**, 27 nye. Begynn med uran, einsteinium og oganesson.
  - Mange av disse finnes det ikke foto av. Vis noe ekte som hører til, for eksempel laboratoriet, en partikkelakselerator eller personen stoffet er oppkalt etter.

**Stopp her til TV-prøven i fase 0 er krysset av.**

- [ ] **6. Atlas: Norden og resten av Europa, del 1.** Begynn med Sverige og Norge, så Vatikanet, Kosovo og Russland.
- [ ] **7. Atlas: Europa del 2 og Vest-Asia.**
- [ ] **8. Atlas: resten av Asia.** Begynn med Nord-Korea og Maldivene.
- [ ] **9. Atlas: Afrika, del 1.** Begynn med Lesotho og Seychellene.
- [ ] **10. Atlas: Afrika, del 2.**
- [ ] **11. Atlas: Amerika og Oseania.** Begynn med Fiji, Kiribati, Nauru og USA. Fiji og Kiribati ligger over datolinja.

Lista over land er de 193 medlemmene av FN, Vatikanet, Palestina og Kosovo. Kontroller den mot regjeringen.no, og skriv fordelingen på puljene inn her før pulje 6 starter.

### Slik gjøres en pulje

1. Finn og les kilder. Skriv oppslagene i en arbeidsfil, og lag filene med `tools/innhold/lag.ts`. Ta rundt ti om gangen, og commit dem med `"status": "draft"`, så ikke noe går tapt om økten stopper.
2. Lag bilder og kart. Se på alle med `tools/sjekk/bilder.mjs`.
3. La en agent uten forhistorie sjekke hvert faktum mot kilden. Rett det som ikke stemmer.
4. Sett `"status": "published"`. Kjør `npm run kreditering`, `npm run check` og alle nettlesertestene.
5. Se på noen av oppslagene med `tools/sjekk/gammel.mjs`.
6. Commit, push og vent på GitHub Actions. Sjekk nettstedet med `tools/sjekk/nett.mjs`.
7. Kryss av her, og skriv nye erfaringer i `AGENTS.md`.

### Særlig for Atlas

- Folketall og areal for alle land ligger i `.data/verdensbanken/` (hentet fra Verdensbanken i desember 2026). Eksport hentes fra WITS, ett land om gangen.
- Mangler et tall, brukes en annen egenskap. Tall skal aldri anslås.
- Svært små land blir nesten usynlige ved siden av Norge i samme målestokk. Avgjør i pulje 6, med Vatikanet, hvordan det skal vises. Høydedataene har omtrent 450 meter mellom punktene og gir ikke noe relieff for de minste.
- Omrisset kontrolleres mot arealet i oppslaget. Avvik på over 8 prosent stopper testene. Unntak skrives i `tests/unit/content.test.ts` med en grunn.

## Fase 2: avslutning

- [ ] Se gjennom alle tre samlingene i Chromium 61, og mål lastestørrelsen.
- [ ] Oppdater README, `docs/rapport.md` og skjermbildene.
- [ ] Ny prøve på TV, se [`tv-test.md`](tv-test.md).
