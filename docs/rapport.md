# Rapport

## Atlas: Afrika del 2, 2. januar 2027

26 nye land, fra Marokko til Kapp Verde. Atlas har nå 151 land og 3065 faktatekster. Afrika er ferdig, og 45 land gjenstår i planen.

### Kontroll

- Tre agenter uten forhistorie sjekket alle faktatekstene, egenskapene, bildetekstene og flaggene mot kildene. De fant rundt 130 ting. Rundt 30 var feil, blant annet titler uten dekning, utdaterte tall og eksport uten årstall. Det som hadde grunnlag, er rettet. De rettede tekstene er ikke sjekket av en ny agent.
- Codex gikk gjennom pull requesten. Etter det er folketall og andeler uten årstall i kilden byttet med ord i ni land.
- Noe av det agentene fant, bygget på egen kunnskap eller sider vi ikke kunne åpne. Da er påstanden tatt ut eller dempet, ikke byttet med et nytt tall.
- Innholdskontrollen, 453 enhetstester og 1268 nettlesertester er bestått.
- Alle 26 oppslagene er sett på som skjermbilder på PC. Marokko, Sentral-Afrika, São Tomé, Ekvatorial-Guinea, Gambia og Kapp Verde er også sett på i Chromium 61. Oppslagene er **ikke prøvd på TV**.

### Kart og navn

- **Vest-Sahara** er skilt fra Marokko med stiplet linje og har eget navn på kartene. Natural Earth regner det Marokko styrer, til Marokko, men det gjør ikke FN. Bildeteksten til Marokko sier at området er omstridt. `DELT` i `atlas_land.py` styrer dette.
- NOAA var fortsatt nede, så høydene kommer fra reservekilden, som i del 1.
- To navn er for lange for overskriften. Den sentralafrikanske republikk står som «Sentral-Afrika» og São Tomé og Príncipe som «São Tomé», med det fulle navnet i linja under.
- Øya Annobón ligger for langt unna til å være med på kartet over Ekvatorial-Guinea. Bildeteksten sier det.
- São Tomé og Príncipe sammenlignes med Hitra, Kapp Verde med Hinnøya.
- Omrisset av Liberia og Guinea-Bissau er mindre enn det oppgitte arealet, trolig fordi Verdensbanken regner med vann. De har unntak i omrisstesten.

### Der kildene er uenige eller tar feil

| Tema | Det vi valgte |
| --- | --- |
| Skog i Gabon | 94 og 85 prosent. Vi bruker 94, som er nærmest Verdensbanken |
| Kamerunfjellet | 4095 og 4040 m. Vi bruker 4095 |
| Kroningen av Bokassa | 1976 og 1977. Flere artikler sier 1977 |
| Høyeste punkt i Ghana | 885 og 907 m. Vi bruker 907, fra målingen i 2019 |
| Slottet Elmina i Ghana | 1482 og 1483. Vi bruker 1482 |
| Høyeste punkt i Liberia, Guinea og Elfenbenskysten | Alle deler Nimba-fjellet. Toppen på 1752 m ligger på grensen mellom Guinea og Elfenbenskysten |
| Fuglearter i Den sentralafrikanske republikk | 800 og 600. Vi bruker 800, fra artikkelen om dyrelivet |
| Fuglearter i Gambia | 560 og 600. Vi bruker «mer enn 600», fra artikkelen om dyrelivet |
| Krypdyr i Togo | 107 og «mer enn 150». Vi bruker 107, fra artikkelen om dyrelivet |
| Norske soldater i Abéché i Tsjad | 150 og 120. Vi bruker «rundt 150» |
| Utvisningen av ghanesere fra Nigeria | Leksikonet sier 1982, men det var trolig i 1983. Vi skriver «på begynnelsen av 1980-tallet» |
| Største moské sør for Sahara | Leksikonet sier Conakry, men det er trolig utdatert etter at Dakar fikk en ny i 2019. Vi skriver «en av de største» |
| Plasser i nasjonalforsamlingen i Sierra Leone | Leksikonet sier 124, men tallet økte trolig i 2023. Vi oppgir ikke tall |
| Under 15 år i Benin | 45 prosent (2023) og 41 (2025). Vi bruker det nyeste |
| Mest eksport fra Benin | Leksikonet nevner gull først, WITS bomull. Vi bruker WITS |
| Andel muslimer i Guinea | 89,1 og 85,2 prosent for samme år. Vi skriver «nesten ni av ti» |
| Regntid i Liberia | April–september og mai–oktober |
| Tsjadsjøen | Forskere er uenige om den krymper. Vi skriver at den endrer størrelse |
| Folketallet i Accra, Conakry og Porto-Novo | Spriker etter hvor mye av byen som regnes med. Årstallet står i teksten |

### Verdt å vite

- **Eksport** er for 2023, unntatt Algerie (2017), Libya og Mali (2019), Guinea (2016) og Guinea-Bissau (2018). Ekvatorial-Guinea, Tsjad, Sierra Leone og Liberia har ikke brukbare tall i WITS, så der står det noe annet.
- Kapp Verde har «Fisk» som viktig eksportvare. I WITS står drivstoff øverst, men det er trolig videresalg til skip og fly.
- Den sentralafrikanske republikk innførte bitcoin som valuta i 2022. Ordningen skal være avviklet siden, men det har vi ikke en kilde for. Teksten sier bare hva som skjedde i 2022.
- Flagget til Mauritania er det fra 2017, med røde striper.
- Styret i Mali, Niger, Burkina Faso, Guinea og Gabon har skiftet ved kupp de siste årene, så de tekstene kan bli foreldet fort.

## Atlas: Afrika del 1, 2. januar 2027

26 nye land, fra Lesotho til Kongo-Brazzaville. Atlas har nå 125 land og 2500 faktatekster. 71 land gjenstår i planen.

### Kontroll

- Tre agenter uten forhistorie sjekket alle 520 faktatekstene, egenskapene og bildetekstene mot kildene. De fant rundt 90 ting, fra klare feil og utdaterte påstander til språk og gjentakelser. Det som hadde grunnlag, er rettet. De rettede tekstene er ikke sjekket av en ny agent.
- Noe av det agentene fant, bygget bare på egen kunnskap. Da er den usikre påstanden tatt ut eller dempet, ikke byttet med et nytt tall.
- Innholdskontrollen, 401 enhetstester og 1164 nettlesertester er bestått.
- Alle 26 oppslagene er sett på som skjermbilder på PC. Seychellene, Mauritius, Somalia og Kongo-Brazzaville er også sett på i Chromium 61. Oppslagene er **ikke prøvd på TV**.
- Codex gikk gjennom pull requesten. Etter det er andeler og folketall uten årstall i kilden byttet med ord, og bildetekstene til Malawi og Tanzania nevner grensestriden.

### Kart og navn

- **Høydene kommer fra en annen kilde enn før.** NOAA svarte ikke, så `hent.py --terreng` henter åpne terrengfliser med data fra blant annet USGS og NOAA. Krediteringen under kartet er tilpasset.
- «Kongo (Brazzaville)» er for langt til å få plass. De to landene heter Kongo-Kinshasa og Kongo-Brazzaville, også på kartene til naboene.
- Kartene følger Natural Earth. Somaliland er tegnet som en del av Somalia med stiplet linje, og Abyei mellom Sudan og Sør-Sudan er stiplet. Bildetekstene sier det.
- Kartet og omrisset av Seychellene viser bare øyene rundt Mahé, for de andre ligger for langt unna. Seychellene og Komorene har derfor unntak i omrisstesten.
- Seychellene sammenlignes med Hitra, Mauritius og Komorene med Hinnøya.
- Malawi og Tanzania er uenige om grensen i Malawisjøen. Bildetekstene til begge sier det.

### Der kildene er uenige eller tar feil

| Tema | Det vi valgte |
| --- | --- |
| Høyeste punkt i Namibia | 2573 og 2606 m. Vi bruker 2573 |
| Thabana Ntlenyana i Lesotho | 3482 og 3483 m. Vi bruker 3482 |
| Laveste punkt i Lesotho | Leksikonet sier 1000 m, men det er trolig rundt 1400. Ikke brukt |
| Nyangani i Zimbabwe | 2592 og 2593 m. Vi bruker 2592 |
| Ras Dejen i Etiopia | 4620 og 4550 m. Vi bruker 4550, fra artikkelen om fjellet |
| Shimbiris i Somalia | 2460 og 2407 m. Vi bruker 2407 |
| Deriba i Sudan | 3042 og 3088 m. Vi bruker 3042 |
| Heha i Burundi | 2684 og 2670 m |
| Kilimanjaro | 5895 og 5892 m. Vi bruker 5895 |
| Dybden i Malawisjøen | 704 og 700 m. Vi bruker 704 |
| Øyer på Seychellene | 115 eller 154, etter hva som telles |
| Arealet til Mauritius | 2010 km² (Verdensbanken) og 2040 |
| Minste land med egen valuta | Leksikonet sier Seychellene, men Maldivene er mindre. Vi skriver «et av de minste» |
| Høyeste sanddyner og nest største kløft i verden | Leksikonet sier Namibia, men det er omstridt. Vi skriver «noen av» og «en av» |
| Under 15 år i Eswatini og på Komorene | Leksikonet sier 17 og 33 prosent, og avviker fra Verdensbanken. Vi bruker ikke leksikonets tall |
| Gislene på Entebbe | Leksikonet sier at 200 ble befridd, men tallet er trolig rundt halvparten. Ikke brukt |
| Alderen på hodeskallen fra Kabwe | Leksikonet sier 125 000–200 000 år, nyere målinger trolig rundt 300 000. Ikke brukt |
| Elefanter i Burundi og neshorn i Sør-Sudan | Nevnes i leksikonet, men er trolig utryddet der. Ikke brukt |
| Fuglearter i Sudan | «Mer enn 1000» regner trolig med Sør-Sudan. Ikke brukt |
| Fugler i Zambia | 750 og 779. Vi skriver «over 750» |
| Jul i Eritrea | 6. januar i landartikkelen, 7. januar i artikkelen om jul. Vi bruker 7. januar |
| Folketallet i Eritrea | Fra 3,6 til over 6 millioner. Vi bruker 3,6 fra Verdensbanken |
| Sudd i Sør-Sudan | «Den største sumpen» eller «en av de største». Vi bruker det siste |
| Skog i Kongo-Brazzaville | 55 og 65 prosent. Verdensbanken støtter det siste, så vi skriver «to tredeler» |
| Skatten for eritreere i utlandet | Leksikonet sier 2,5 prosent, Landinfo skal oppgi 2 (vi fikk ikke åpnet siden). Satsen er ikke brukt |
| Kongeriket Darfur | Fra 1100- eller 1200-tallet. Vi skriver «i middelalderen» |

### Verdt å vite

- **Eksport** er for 2023, unntatt Rwanda (2022) og Sudan (2018). Somalia, Eritrea og Sør-Sudan har ikke tall i WITS, så der viser vi noe annet.
- Noen tekster kan bli foreldet fort: avtalen om Chagosøyene, skipstrafikken ved Djibouti, krigene i Sudan, Sør-Sudan og Kongo-Kinshasa, og den norske ambassaden i Malawi, som etter planen legges ned i 2027.

## Flagg i Atlas, 30. desember 2026

Alle 99 landene viser nå flagget sitt under navnet, på samme plass som det kjemiske symbolet i Elements. Flaggene har sine egne proporsjoner, så Sveits er kvadratisk, Qatar er langt, og Nepal har sine to trekanter. Flagget følger med teksten i landets egen fil og kan ikke komme for sent.

- Flaggene er fra npm-pakken `svg-country-flags` (fri bruk). Alle 99 er sammenlignet på skjerm med den nyere pakken `flag-icons`, og artiklene om flagg i Store norske leksikon er søkt gjennom etter endringer og proporsjoner.
- **Tre var utdaterte og er byttet:** Syria (nytt i 2024), Kirgisistan (rette solstråler fra 2023) og Nord-Korea (nye proporsjoner i 2026). Leksikonet sier ikke hvor sirkelen i det nye nordkoreanske flagget står, så den står en tredel inn, som før.
- **Afghanistan** vises med flagget fra 2004, ikke Talibans hvite flagg fra 2021. Leksikonet regner Talibans flagg som landets, men skriver også at få land anerkjenner styret. Faktateksten om flagget sier hvilket vi viser.
- **Oman** har proporsjonene 1:2 i pakken og 2:3 i leksikonet. Vi bruker 1:2.
- Fargetoner varierer mellom kildene, for eksempel i flaggene til Estland og Turkmenistan. De er ikke rettet.
- Linja under Bosnia er kortet til «Bosnia-Hercegovina, på Balkan» for å få plass.
- Flaggene er sett på i nettleser på PC. De er **ikke prøvd på TV**.

## Atlas: resten av Asia og ny rekkefølge, 30. desember 2026

27 nye land, fra Nord-Korea til Øst-Timor. Atlas har nå 99 land og 1980 faktatekster. 97 land gjenstår i planen.

**Landene hopper nå rundt i verden.** Rekka regnes ut når siden bygges, så land som følger etter hverandre, ligger langt fra hverandre. Med dagens 99 land er det minst 3800 km mellom to på rad, og oftest over 8000. Chile er fortsatt først. Når nye land legges til, regnes rekka ut på nytt.

### Kontroll

- Tre agenter uten forhistorie sjekket alle 540 faktatekstene og egenskapene mot kildene. De fant omtrent 35 feil, utdaterte påstander eller påstander uten dekning, og en del småting. Det som hadde grunnlag, er rettet. De rettede tekstene er ikke sjekket av en ny agent.
- Noe av det agentene fant, bygget bare på søketreff. Da er det usikre tallet tatt ut av teksten, ikke byttet.
- Innholdskontrollen, 348 enhetstester og 1060 nettlesertester er bestått.
- Alle 27 oppslagene er sett på som skjermbilder på PC. Indonesia, Kina, Maldivene og Singapore er også sett på i Chromium 61. Oppslagene er **ikke prøvd på TV**, og det er heller ikke den nye rekkefølgen.

### Grenser

Kartene følger Natural Earth, som viser hvem som styrer. Bildetekstene sier at Kashmir er delt, og at Kina regner Taiwan som sin.

### Der kildene er uenige eller tar feil

| Tema | Det vi valgte |
| --- | --- |
| Høyeste punkt i Bangladesh | Leksikonet sier 1230 m, nyere målinger rundt 1060. Tallet er ikke brukt |
| K2 | 8609, 8611 og 8616 m. Vi bruker 8609 |
| Mount Everest | 8844, 8849 og 8850 m. Vi bruker 8849 |
| Gangkhar Puensum i Bhutan | 7550 og 7570 m. Vi bruker 7570 |
| Høyeste fjell i Mongolia | 4356 og 4374 m. Vi bruker 4374 |
| Phou Bia i Laos | 2817 og 2819 m. Vi bruker 2819 |
| Høyeste punkt på Maldivene | 2,4 m i leksikonet, rundt 5 m andre steder. Vi bruker 2,4 |
| Rogun-demningen i Tadsjikistan | Leksikonet sier ferdig i 2019. Den bygges fortsatt, så vi skriver «skal bli» |
| Buddhaene i Bamian | Fra 100- til 500-tallet, etter hvem du spør. Vi skriver «langt over tusen år» |
| Månedene i Turkmenistan | Leksikonet sier at tre fikk nye navn, andre sier alle. Antallet er ikke brukt |
| Første menneske i rommet | Artikkelen om Bajkonur har feil år. Det var 1961 |
| Største risprodusent | Leksikonet sier Kina, men India har trolig gått forbi. Vi nevner bare hvete |
| Tigre i Thailand | «Flest i Sørøst-Asia» stemmer trolig ikke, for Sumatra har flere. Ikke brukt |
| Kristne land i Sørøst-Asia | Leksikonet sier bare Filippinene, men Øst-Timor er også kristent. Vi nevner begge |
| Øyer i Filippinene | 7107 er et gammelt tall. Vi skriver «over 7000» |
| Øyer på Maldivene | 1192 eller rundt 1800, etter hva som telles |
| T-banen i Tasjkent | Leksikonet sier 1976, operatøren skal oppgi 1977 (vi fikk ikke åpnet siden). Vi skriver «på 1970-tallet» |
| Vulkaner i Indonesia | Leksikonet sier 220 aktive, landets geologiske etat skal oppgi 127 (vi fikk ikke åpnet siden). Antallet er ikke brukt |
| Mindorobøffelen | Leksikonet sier 100–200, nyere tellinger over 400. Vi skriver «noen hundre» |
| Ville kameler | 400 i Mongolia, 950 i verden. Vi bruker 950 |

### Verdt å vite

- **Areal:** Verdensbanken regner ikke med Kashmir i arealet til Pakistan. Omrisset av Maldivene viser atollene med det grunne havet, for øyene er for små til å synes. Begge har unntak i omrisstesten.
- **Tall uten årstall:** Der leksikonet ikke sier hvilket år et tall om økonomi eller folk gjelder, skriver vi «nesten alt», «mange» eller lignende i stedet for tallet.
- **Eksport** er for 2023, unntatt Nepal og Mongolia (2022) og Bangladesh (2015). «Mest eksport» gjelder én varegruppe. I Pakistan er ris størst, men tekstiler er større til sammen.
- Noen tekster kan bli foreldet fort: styret i Myanmar og Afghanistan, Rogun-demningen og oljen i Øst-Timor.

## Atlas: Europa del 2 og Vest-Asia, 28. desember 2026

31 nye land, fra Kroatia til Jemen. Atlas har nå 72 land og 1440 faktatekster. 124 land gjenstår i planen.

### Kontroll

- Tre agenter uten forhistorie sjekket alle 620 faktatekstene og egenskapene mot kildene. De fant omtrent 25 klare feil eller påstander uten dekning, og en del småting. Det som hadde grunnlag, er rettet. De rettede tekstene er ikke sjekket av en ny agent.
- De fleste kildene er artikler i Store norske leksikon. Tar leksikonet feil, fanger ikke kontrollen det alltid.
- Innholdskontrollen og 292 enhetstester er bestått, og 952 nettlesertester er kjørt. Fire feilet først fordi en tekst om Montenegro var for lang. Den er kortet ned, og testene for Montenegro og Saudi-Arabia er kjørt på nytt etter de siste endringene.
- Alle 31 oppslagene er sett på som skjermbilder på PC. Kypros, Montenegro og Bahrain er også sett på i Chromium 61. Oppslagene er **ikke prøvd på TV**.

- Codex gikk gjennom pull requesten og fant feil i leksikonet som agentene ikke kunne se, siden de sjekket mot det samme leksikonet. Sidene som retter dem, kunne ikke åpnes herfra, bare søkes opp. Derfor er de usikre tallene tatt ut, ikke byttet.

### Omstridte grenser

Kartene følger Natural Earth, som viser hvem som styrer. Bildetekstene sier hva som er omstridt: Kosovo, Transnistria, Krim, Kypros, Abkhasia og Sør-Ossetia, Golanhøydene, Vestbredden og Gaza. Arealet til Ukraina (603 550 km²) er med Krim, men kartet er uten.

### Der kildene er uenige eller tar feil

| Tema | Det vi valgte |
| --- | --- |
| Korab, høyest i både Albania og Nord-Makedonia | 2764 og 2754 m. Vi bruker 2764 begge steder |
| Aragats i Armenia | 4090 og 4095 m. Vi bruker 4090 |
| Høyeste punkt i Qatar | 103 og 105 m. Vi bruker 103 |
| Høyeste fjell i Jemen | 3660 og 3666 m. Vi bruker 3660 |
| Gravfeltet ved Varna | Leksikonet sier rundt 3500 før vår tidsregning, men det er trolig eldre. Vi skriver «godt over 5000 år» |
| Utbruddet på Santorini | Rundt 1500 eller 1600 før vår tidsregning. Vi skriver «rundt 3500 år siden» |
| Dødehavsrullene | Funnet i 1946 eller 1947. Vi bruker 1947 |
| Romerne tok Petra | År 105 eller 106. Vi bruker 105 |
| Latinske bokstaver i Aserbajdsjan | 1923 eller 1929. Vi bruker 1929 |
| Taras dal i Montenegro | Leksikonet sier «dypeste og lengste elvedal i Europa». «Lengste» er ikke brukt |
| Høyeste punkt i Montenegro | Leksikonet sier «offisielt» Bobotov Kuk, 2522 m. Zla Kolata på grensen mot Albania er oppgitt til 2534 m. Vi viser bare det høyeste i Durmitor |
| Gravmonumentet på Lovćen | Leksikonet sier toppen på 1749 m. Andre sier en lavere topp ved siden av, rundt 1660 m. Vi skriver «høyt oppe på fjellet» |
| Jordskjelvet i Albania i 2019 | Leksikonet sier 31 døde, FN 51. Tallet er ikke brukt |
| Novi Sad som kulturhovedstad | Leksikonet sier 2021 i én artikkel og at 2021 ble avlyst i en annen. Arrangøren sier 2022. Året er ikke brukt |
| «Brent av solen» | Leksikonet kaller Rustam Ibragimbekov regissør. Det var Nikita Mikhalkov |
| Valg i Qatar | En artikkel sier at de fleste i rådet velges. En nyere sier at emiren utpeker alle siden 2024. Vi bruker den nyeste |
| Burj Khalifa | 828 og 829,8 m. Vi bruker 828 |
| Olje under Aserbajdsjan rundt 1900 | Halvparten eller 59 prosent av verdens olje. Vi skriver «omtrent halvparten» |

### Verdt å vite

- **Areal:** Verdensbanken regner med havområder eller usikre grenser for flere land. Kroatia og Serbia bruker tall fra Store norske leksikon. Iran og Emiratene bruker landareal. For Saudi-Arabia og Jemen er kartkilden mye mindre enn arealet, så omrisstesten har unntak.
- **Eksport** er for 2023, unntatt Iran (2022), Irak (2014) og Syria (2010). Belarus og Jemen har ikke brukbare tall og viser noe annet.
- Kakhovka-reservoaret i Ukraina er fjernet fra kartet, for det ble tappet da demningen ble ødelagt i 2023.
- Noen tekster kan bli foreldet fort: krigene i Ukraina, Gaza, Iran og Jemen, og styret i Syria.

## Atlas: 20 fakta per land og 31 nye land, 28. desember 2026

Du ønsket flere faktatekster på TV-en, om mer enn økonomi, og flere land.

- **Alle land har nå 20 faktatekster**, mot 8 før. Et land står i ti minutter og en tekst i 30 sekunder, så ingenting gjentas.
- **Høyst sju tekster per land handler om økonomi.** Resten er natur, historie, folk, mat, kunst, sport og oppfinnelser. Kontrollen krever 20 tekster.
- **31 nye land:** Norden, Baltikum og resten av Vest- og Mellom-Europa, sammen med Vatikanet, Kosovo og Russland. Atlas har nå 41 land og 820 faktatekster.
- **De minste landene** har kart med mer detaljert omriss, og sammenlignes med noe mindre enn Norge.

### Feil som ble funnet og rettet

- Ringen på verdenskartet tok med Fransk Guyana og havnet midt i Atlanterhavet. Nå ligger den rundt hovedlandet. Russland er lett å se og har ingen ring.
- Verdensbankens areal for Frankrike tar med havområder. Oppslaget bruker 551 700 km² fra Store norske leksikon.
- Kysten av Monaco og Malta var grov i kartkilden. Den er tegnet på nytt fra høydedata.

### Der kildene er uenige eller tar feil

| Tema | Det vi valgte |
| --- | --- |
| Chiles lengde | 4270 og 4630 km. Vi bruker 4270 |
| Ojos del Salado | 6863 og 6887 m. Vi bruker 6863 |
| Grensen mellom Norge og Russland | 196 eller 198 km. Vi skriver «nesten 200» |
| Litauen kristnet | 1386 eller 1396. Vi bruker 1386, da landet gikk sammen med Polen |
| Mont Blanc | 4808,72 og 4810 m. Høyden endrer seg med snøen, og vi skriver 4809 |
| Etna | 3323 og 3329 m. Vi bruker 3329 |
| Slovakias høyeste fjell | 2655 og 2663 m i to artikler samme sted. Vi bruker 2655 |
| Rikest per innbygger | Både Luxembourg og Liechtenstein er oppgitt som nummer én i 2023, med ulike mål. Vi skriver «blant» |
| Belgia uten regjering | Vi skriver 541 dager uten årstall, for årstallet i kilden stemte ikke |
| Liechtensteins hær | Nedlagt i 1868 eller 1878. Vi skriver «på 1800-tallet» |
| Kasinoet i Monte Carlo | 1858 eller 1863. Vi bruker 1863 |
| Vatikanets størrelse | 0,44 km². Omrisset fra OpenStreetMap er litt større |
| Katolikker på Malta | 90,4 og 94,4 prosent. Tallet er ikke brukt |
| Krim og Kosovo | Kartene viser hvem som styrer. Bildetekstene sier hva som er omstridt |

### Verdt å vite

- Faktaene er sjekket mot kildene av den som skrev dem. Ingen uavhengig agent har gått gjennom dem, slik planen legger opp til.
- De nye oppslagene er testet på PC, men ikke prøvd på TV.
- De nye kartene er ikke sett på i Chromium 61. CSS-en er ikke endret.
- Eksporttallene er for 2023, unntatt Russland (2021) og Liechtenstein (2015).

## Hyppigere oppslag og mykere tekstbytte, 27. desember 2026

- Et nytt oppslag kommer hvert tiende minutt, mot før hver time. `?interval=3600` gir det gamle.
- Forskyvningen på én piksel skjer bare ved nytt oppslag eller sidebytte, ikke når faktateksten byttes.
- Faktateksten tones ut på 0,5 sekunder og inn på 0,8. Før tok hver av dem 0,28.
- Hver dag starter nå så langt ute i rekka at hver samling flytter seg minst 30 % av en runde, mot før fem oppslag. Ellers ville den som ser på noen timer hver morgen, fått mye av det samme igjen.

Testet i nettleser på PC: 166 enhetstester og 704 nettlesertester bestått, og tekstbyttet er målt ramme for ramme. **Ikke testet på Chromecast.**

## Elements 92–118, 26. desember 2026

Elements har fått de 27 siste oppslagene, fra uran til oganesson, og er nå komplett med alle 118 grunnstoffene.

| Kontroll | Resultat |
| --- | --- |
| Innholdskontroll | 168 oppslag og 1373 faktatekster til sammen, 942 av dem i Elements |
| Enhetstester | 163 bestått |
| Nettlesertester mot produksjonsbygget | 703 bestått. Alle tekster er målt på begge sider i 720p og 1080p |
| Eldre nettleser | Åtte av de nye oppslagene vist i Chromium 61 fra 2017, uten feil |
| Skjermbilder sett på | Alle 27 nye oppslag, med ett faktum hver, og tolv av dem på nytt etter rettingene |
| Faktakontroll | Tre agenter uten forhistorie sjekket 214 fakta, 115 egenskaper og bildetekstene mot kildene. Rundt 60 punkter ble rettet eller presisert |

Alt er testet i nettleser på PC. **De nye oppslagene er ikke testet på Chromecast.**

### Der kildene er uenige eller tar feil

- **Halveringstidene fra nummer 104** spriker mye, for de bygger på få atomer. Tallene gjelder den typen som varer lengst, og bør sees på igjen om noen år:

| Stoff | Vi skriver | Andre tall i kildene |
| --- | --- | --- |
| Rutherfordium | rundt 1 time (RSC) | SNL 10 minutter |
| Dubnium | rundt ett døgn (RSC 1,2 døgn) | SNL 32 timer |
| Bohrium | rundt 1 minutt (RSC) | SNL 17 sekunder og 1,5 time |
| Hassium | rundt 10 sekunder (SNL, RSC) | Begge nevner også rundt en time for hassium-276 |
| Meitnerium | noen sekunder (RSC) | SNL 30 minutter |
| Darmstadtium | rundt 13 sekunder (RSC) | 11 sekunder og 4 minutter andre steder |
| Røntgenium | rundt 23 sekunder (RSC) | SNL 3,6 sekunder. Nyere tall kan være 11 sekunder |
| Oganesson | rundt 1 millisekund (SNL) | RSC 0,9 «s», trolig trykkfeil for millisekunder |

- **Plutonium:** Halveringstiden på 24 100 år gjelder plutonium-239, som er det vanligste. Plutonium-244 har 80 millioner år.
- **Lawrencium:** 3,6 timer (SNL) eller 11 timer. Oppslaget sier «noen timer».
- **Californium:** SNL oppgir 170 millioner nøytroner i minuttet per mikrogram ett sted. Et annet tall hos SNL gir 144, og halveringstiden gir 138. Vi skriver rundt 140.
- **Meitnerium:** SNL sier at Lise Meitner ble nominert til Nobelprisen tolv ganger. Nobelstiftelsens arkiv har 49. SNL sier også at universitetet i Wien åpnet for kvinner i 1899, andre sier 1897. Teksten sier «i slutten av 1890-årene».
- **Seaborgium:** SNL sier at reglene forbød å kalle opp grunnstoff etter levende. Science History Institute sier at det ikke fantes noe forbud før 1994.
- **Fermium:** Oppdaget i 1952 (SNL) eller 1953 (RSC). Svenskene ville kalle det centurium (RSC) eller nobelium (SNL).
- **Berkelium:** Synlig mengde etter ni år (RSC), eller først i 1962 (SNL).
- **Copernicium:** Forsøket varte én, to eller tre uker. Vi bruker tre (SNL). RSC har «Solid» i tabellen, men skriver at stoffet trolig er flytende.
- **Flerovium:** SNL og RSC sier at stoffet ligner en edelgass. Målinger fra 2022 viser et svært flyktig metall. Det første forsøket varte i 40 døgn (RSC) eller 32 (SNL).
- **Moscovium:** Laget i 2003 (SNL). RSC oppgir 2010.
- **Livermorium:** Oppkalt etter laboratoriet (RSC, GSI) eller byen (SNL).
- **Oganesson:** Først laget i 2002, og kunngjort i 2006.
- **Nobelium:** Joliotium var etter Frédéric Joliot-Curie i tre kilder, etter Irène i én.

### Verdt å vite

- Uran vises som uranglass. Plutonium, americium, curium, berkelium, californium og einsteinium er vist med ekte foto av stoffet eller kapselen det ligger i.
- Resten er ikke fotografert på egen hånd. De har fått personen, laboratoriet eller stedet de er oppkalt etter. Fermium viser bombeprøven der det ble funnet, og nihonium en skive av typen som ble brukt i forsøkene.
- Atombombene over Hiroshima og Nagasaki er nevnt kort og nøkternt under uran og plutonium.
- Nummer 111 heter nå røntgenium i periodesystemet, som i SNL. Adressen er fortsatt `?id=111`.
- Lange navn på 10 og 11 bokstaver er én prosent mindre enn før, for at «Mendelevium» skal få plass.
- Testen som prøvde regelen om fem fakta, lånte nummer 104 fra et annet stoff. Den bruker nå det ekte oppslaget.

## Elements 63–91, 26. desember 2026

Elements har fått 28 nye oppslag, fra europium til protactinium, og har nå 91: alle grunnstoffene til og med 91.

| Kontroll | Resultat |
| --- | --- |
| Innholdskontroll | 141 oppslag og 1159 faktatekster til sammen, 728 av dem i Elements |
| Enhetstester | 163 bestått |
| Nettlesertester mot produksjonsbygget | 595 bestått. Alle tekster er målt på begge sider i 720p og 1080p |
| Eldre nettleser | Åtte av de nye oppslagene vist i Chromium 61 fra 2017, uten feil |
| Skjermbilder sett på | Alle 28 nye oppslag, med ett faktum hver |
| Faktakontroll | Tre agenter uten forhistorie sjekket 224 fakta, 136 egenskaper og bildetekstene mot kildene. Rundt 60 punkter ble rettet eller presisert |

Alt er testet i nettleser på PC. **De nye oppslagene er ikke testet på Chromecast.**

### Der kildene er uenige eller tar feil

- **Actinium:** RSC oppgir 150 milligram per tonn bekblende, SNL 0,15. Regnet ut fra halveringstidene skal det være rundt 0,2, så SNL har rett. Begge sier at stoffet er 150 ganger så radioaktivt som radium, men halveringstidene gir 73 ganger per gram. Det tallet er utelatt.
- **Hafnium:** SNLs smeltepunkt på 2503 °C er trolig kelvin. Vi bruker 2233 °C fra RSC.
- **Wolfram:** Smeltepunktet er 3414 °C (RSC) eller 3422 (SNL). Teksten sier «over 3400».
- **Lutetium:** SNL skriver både lutetium-175 og 176 om den radioaktive typen. Det er 176. Halveringstiden er 36 eller 38 milliarder år.
- **Radium:** SNL sier 100 milligram radiumklorid av rundt to tonn malm, RSC ett milligram av ti tonn. Teksten sier «flere tonn» og «en tidels gram av et salt».
- **Polonium:** Halveringstiden på 138 døgn gjelder polonium-210, den vanlige typen. For polonium-209 oppgir kildene fra 102 til 128 år.
- **Rhenium:** Mineralet fra vulkanen ble funnet i 1992 (RSC) eller 1994 (SNL). Ogawas funn er fra 1905 eller 1908 på samme RSC-side.
- **Osmium:** Produksjonen er under tusen kilo i året (SNL) eller rundt hundre (RSC). Teksten sier begge deler.
- **Platina:** Nær halvparten går til smykker (SNL), eller halvparten til katalysatorer (RSC). Andelen er utelatt.
- **Tantal:** Forskjellen fra niob ble bevist i 1844 (SNL) eller 1846 (RSC).
- **Iridium:** Leirlaget er 65 eller 66 millioner år gammelt. Vi bruker 66, som er det nyeste tallet.
- **Protactinium:** Halveringstiden er 32 500 år (RSC) eller 32 760 (SNL). Teksten sier «over 32 000».
- **Bly:** Kildene er uenige om forbudet mot blyhagl, så det er utelatt.
- **Holmium:** SNL sier at laserlyset ikke skader øynene. Det er farlig å ta bokstavelig og er utelatt.
- **Erbium:** SNL forklarer kjølingen av MR-maskiner med at erbium-nikkel leder varme godt. Det er trolig feil, så forklaringen er utelatt.

### Verdt å vite

- Astat vises med blått lys fra 40 milliarddels gram av stoffet. Selve astatet er ikke synlig, og det står i bildeteksten.
- Francium kan ikke fotograferes. Oppslaget viser bekblende, der stoffet blir til. Thorium vises som thoritt fra Brevik, polonium som en børste mot statisk elektrisitet, radium som urskive og radon som spor i et tåkekammer.
- images-of-elements.com har bare illustrasjoner av polonium, astat, radon og francium. De er ikke brukt.
- Poloniumdrapet i London og giftdrap med thallium er ikke nevnt, bare krimboka til Agatha Christie.

## Elements 35–62, 26. desember 2026

Elements har fått 27 nye oppslag, fra brom til samarium, og har nå 63: de 62 første grunnstoffene og gull.

| Kontroll | Resultat |
| --- | --- |
| Innholdskontroll | 113 oppslag og 935 faktatekster til sammen, 504 av dem i Elements |
| Enhetstester | 163 bestått |
| Nettlesertester mot produksjonsbygget | 483 bestått. Alle tekster er målt på begge sider i 720p og 1080p |
| Eldre nettleser | Åtte av de nye oppslagene vist i Chromium 61 fra 2017, uten feil |
| Skjermbilder sett på | Alle 27 nye oppslag, med ett faktum hver |
| Faktakontroll | Tre agenter uten forhistorie sjekket 216 fakta, 134 egenskaper og bildetekstene mot kildene. Rundt 50 punkter ble rettet eller presisert |

Alt er testet i nettleser på PC. **De nye oppslagene er ikke testet på Chromecast.** Se særlig etter fotografens navn under rubidium. Det er skrevet med kinesiske tegn, og vi vet ikke om TV-en har dem.

### Der kildene er uenige eller tar feil

- **Promethium:** RSC sier ett sted at stoffet er sett i Andromedagalaksen, og et annet sted i stjernebildet Andromeda. Det siste er riktig: Stjernen HR 465 ligger i vår egen galakse. SNLs «10–12 gram per tonn» har trolig mistet et minustegn og er utelatt.
- **Ruthenium:** SNL sier at Yara bruker ruthenium når de lager salpetersyre. SNLs egne artikler om rhodium og salpetersyre sier rhodium, så opplysningen er utelatt.
- **Palladium:** SNL oppgir 190 tonn for 2024. USGS har siden rettet 2024 til 217 tonn og anslår 190 for 2025. Vi bruker USGS.
- **Rhodium:** 23 tonn i 2022 (SNL) eller rundt 30 i året (RSC). Vi bruker det med årstall. Både rhodium, ruthenium og xenon kalles «sjeldnest» i kildene, så ingen av dem får tittelen alene.
- **Krypton:** Meteren ble bestemt av krypton til 1983 (RSC), ikke 1967 (SNL). I 1967 ble sekundet definert på nytt.
- **Molybden:** 0,3 milligram om dagen (SNL) eller en tredels gram på et helt liv (RSC). Teksten sier «mindre enn et halvt milligram».
- **Antimon:** Kinas andel er 88 prosent (RSC) eller rundt 50 (SNL, 2023) og er utelatt.
- **Neodym:** At magnetene er «tusen ganger sterkere» enn vanlige, er trolig feil og er utelatt.
- **Praseodym:** 2500 tonn i året (SNL) er trolig et gammelt tall og er utelatt.
- **Barium:** SNL sier at det er mer av det enn karbon i jordskorpa. Anslagene for karbon spriker for mye, så det er utelatt.
- **Rubidium:** Halveringstiden er 49 milliarder år (SNL) eller 50 (RSC). SNL oppgir også 630 milliarder et annet sted i samme artikkel.
- **Tellur:** Funnet i 1782 (SNL) eller 1783 (RSC). Teksten sier 1780-tallet. Dosen som gir hvitløksånde (RSC), passer dårlig med hvor mye SNL sier at vi spiser hver dag, så teksten sier «kan være nok».
- **Tinn:** RSC sier at tinnpest begynner under 13 grader, SNL at den krever sterk kulde. Teksten sier begge deler. Historien om Napoleons knapper er omstridt, og det står i teksten.
- **Niob og zirkonium:** Navnet niob ble vedtatt i 1949 (SNL) eller 1950 (RSC). Navnet zirkonium er persisk eller arabisk. Vi skriver 1949 og «trolig persisk».

### Verdt å vite

- Technetium og promethium har ingen fast atommasse og viser halveringstid i stedet.
- Technetium vises som et tynt lag på gullfolie, og promethium som en lampestarter med litt av stoffet i. Et foto av de to første bitene promethium-metall ble valgt bort, fordi det bare er klart fritt i USA.
- Molybden vises med stein fra Knaben. Strontium, zirkonium, praseodym og neodym vises som mineral, edelstein og farget glass. Bildetekstene sier det.
- Jodtabletter: Teksten følger rådet fra DSA om bare å ta dem når myndighetene sier fra.

## Elements 3–34, 26. desember 2026

Elements har fått 26 nye oppslag og har nå 36: de 34 første grunnstoffene, sølv og gull.

| Kontroll | Resultat |
| --- | --- |
| Innholdskontroll | 86 oppslag og 719 faktatekster til sammen, 288 av dem i Elements |
| Enhetstester | 163 bestått |
| Nettlesertester mot produksjonsbygget | 375 bestått. Alle tekster er målt på begge sider i 720p og 1080p |
| Eldre nettleser | Sju av de nye oppslagene vist i Chromium 61 fra 2017, uten feil |
| Skjermbilder sett på | Alle 26 nye oppslag, med ett faktum hver |
| Faktakontroll | Tre agenter uten forhistorie sjekket 208 fakta, 130 egenskaper og 26 bildetekster mot kildene. Rundt 90 punkter ble rettet eller presisert |

Alt er testet i nettleser på PC. **De nye oppslagene er ikke testet på Chromecast.** Bildeteksten i Elements er gjort litt smalere, fordi markeringen i gruppe 2 kom borti den.

### Der kildene er uenige eller tar feil

- **Hydrogensulfid:** Store norske leksikon (SNL) sier at fem mikrogram per liter luft er nok til å lukte råtne egg. Andre kilder oppgir langt mindre, så tallet er utelatt.
- **Selen:** SNL sier at vikke samler selen. Det er trolig en feil oversettelse av mjelt. Teksten sier bare «noen planter».
- **Arsen:** SNL kaller bregnen Pteris vittata en klatreplante og oppgir opptil fem prosent arsen. Målinger ligger rundt 2,7, så teksten sier «noen prosent». Arsen går over til gass ved 616 °C (RSC) eller 613 °C (SNL).
- **Germanium:** SNL oppgir opptil to prosent i kull. Andre oppgir 1,6 prosent i kullaske. Tallet er utelatt. Transistoren er datert til 1947 eller 1948, og vi bruker 1947.
- **Scandium:** Oppdaget i 1879 (RSC) eller 1876 (SNL). Teksten sier 1870-årene. Tall for årlig produksjon spriker fra 50 kg metall til 60 tonn oksid og er utelatt.
- **Manganknoller:** Noen få millimeter eller én centimeter på en million år, begge hos SNL. Vi bruker den første, fra artikkelen om knollene.
- **Titan:** RSC sier like sterkt som stål, SNL sier at det gjelder legeringer. Teksten sier legeringer. Tellnes er omtalt som størst i verden og størst i Europa. Vi skriver «en av de største i verden».
- **Gallium:** Kokepunktet er 2229 °C (RSC) eller 2237 og 2403 °C (SNL). Teksten sier over 2200.
- **Fluor i skismøring:** SNL oppgir sesongen 2020/2021, men forbudet ble utsatt. Teksten sier «tidlig på 2020-tallet».
- **Modum Blaafarveværk:** SNL oppgir både 1776 og 1778. Vi bruker 1776.

### Verdt å vite

- De fleste bildene er fra images-of-elements.com, med fri lisens (CC BY 3.0). Bildet av fluorgass der er en fotomontasje, så fluor vises med flusspat.
- Kalsium, kobolt, mangan og vanadium vises som skjell, glass og mineraler. Bildetekstene sier det.
- Sink har stoffgruppen «Metall». SNL regner det ikke med til overgangsmetallene.
- Tallet for fosfat i Marokko kan omfatte Vest-Sahara. Det er ikke avklart.
- Litium, kobolt, fosfor og selen har tall fra 2023 og 2025 som bør fornyes.

## Cosmos er fullført, 26. desember 2026

Cosmos har fått 30 nye oppslag og er ferdig med 40. Rekkefølgen er en reise utover, fra sola til den kosmiske bakgrunnsstrålingen. Kartet har tre nivåer: solsystemet, stjernene og tåkene i Melkeveien, og galaksene utenfor.

| Kontroll | Resultat |
| --- | --- |
| Innholdskontroll | 60 oppslag og 511 faktatekster til sammen, 350 av dem i Cosmos |
| Enhetstester | 163 bestått |
| Nettlesertester mot produksjonsbygget | 271 bestått. Alle tekster er målt på begge sider i 720p og 1080p |
| Eldre nettleser | Sju av de nye oppslagene vist i Chromium 61 fra 2017, uten feil |
| Skjermbilder sett på | Alle 30 nye oppslag, med ett faktum hver |
| Faktakontroll | Tre agenter uten forhistorie sjekket 270 fakta, 150 egenskaper og 30 bildetekster mot kildene. Rundt 50 punkter ble rettet eller presisert |

Alt er testet i nettleser på PC. **Ikke testet på Chromecast.**

### Der kildene er uenige eller tar feil

- **Bennu:** NASAs omtale sier at asteroiden kommer innenfor 299 000 km hvert sjette år. JPLs banedata viser at den nesten alltid er millioner av kilometer unna, og først kommer nærmere enn månen i 2135. Vi bruker JPL.
- **Titan:** NASA sammenligner lufttrykket med 15 meters dykking. 1,6 atmosfærer svarer til rundt 6 meter, og det er brukt.
- **Eris:** NASA oppgir et døgn på 25,9 timer. Nyere målinger viser 15,8 døgn, i takt med månen, og det er brukt.
- **Betelgeuse:** NASA skriver at stjernen ville nådd forbi Jupiter. Store norske leksikons mål når ikke så langt. Teksten sier «langt forbi Mars», som passer med begge. Avstanden er satt til 600 lysår, men kildene spriker fra 500 til 725.
- **Ceres:** NASA antyder at den kan ha mer ferskvann enn jorda. Det går ikke opp med massen og er utelatt.
- **Haumea:** Tallene spriker fordi den er avlang. Vi oppgir lengden, nesten 2000 km. NASAs 1740 km er ikke brukt.
- **Avstander i lysår:** Polaris 430 (SNL 385), Oriontåka 1500 (ESA 1350), Ringtåka 2000 (ESA 2500), Ørnetåka 7000 (ESA 6500), M87 55 millioner (NASA 54).
- **Andre tall:** Melkeveien har 100 milliarder stjerner ifølge NASA og 300 ifølge SNL, så vi skriver 100–300. Fjellene på Pluto er 2–3 km hos NASA og opptil 3,5 hos SNL. Solas alder er 4,5 eller 4,6 milliarder år.
- **Utelatt på grunn av uenighet:** bredden på Krabbetåka og Den store magellanske sky, og hvor mye svakere Sirius B er enn Sirius A.

### Verdt å vite

- Haumea, Makemake, Eris, TRAPPIST-1 og Melkeveien vises med illustrasjoner, og bildetekstene sier det. Tegningen av Haumea er eldre enn oppdagelsen av ringen.
- Io, Callisto, Titan og Ceres er lyst opp fra alle kanter i originalen. Skyggen på den ene siden er lagt til. Ganymedes er dreid en kvart runde, fordi originalen er kuttet på høyre side.
- Navnefeltet har plass til omtrent 17 tegn. Derfor heter oppslagene «Magellanske sky» og «Bakgrunnsstråling», med fullt navn i linja under.
- Bennu, Halley, Eris og TRAPPIST-1 omtaler tall og ferder som kan endre seg. Dragonfly til Titan skal etter planen skytes opp i 2028.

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
