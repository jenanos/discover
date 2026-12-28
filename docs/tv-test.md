# Prøving på Chromecast

Eieren så på Atlas på TV 28. desember 2026 og syntes det så veldig bra ut. Resten av punktene under er ikke meldt tilbake. Sett av rundt ti minutter.

1. La Homey caste `https://jenanos.github.io/discover/elements/`. Siden skal komme opp av seg selv og fylle hele skjermen, uten kanter eller rullefelt.
2. Sett deg der dere spiser. Kan du lese faktateksten uten å anstrenge deg? Ser du hvilken rute som lyser i periodesystemet?
3. Se på kantene. Er noe kuttet, står TV-en trolig med overscan. Slå på «Just Scan», «Skjermtilpasning» eller lignende.
   Gjør det samme med `https://jenanos.github.io/discover/cosmos/`. Se særlig om navnene og tallene på kartet er store nok.
   Til slutt `https://jenanos.github.io/discover/`, som veksler mellom alle tre.
   Prøv også `https://jenanos.github.io/discover/atlas/`. Se om navnene på nabolandene kan leses fra spiseplassen.
4. Vent i fire minutter. Faktateksten skal tones rolig ut og inn hvert 30. sekund, mens navn, bilde og tall ligger helt i ro.
5. Se om bildet glir jevnt. Hakker det, bruk `?motion=off`.
6. Cast `…/elements/?interval=60` i ti minutter. Hvert bytte skal være rolig, uten svart skjerm.
7. La siden stå i litt over en time med vanlig lenke. Hvert tiende minutt skal neste oppslag komme av seg selv, med bildet på motsatt side. Vil du se byttet med en gang, bruk `?interval=60`. Kommer Chromecastens egen skjermsparer, eller faller castingen ut? Da ligger årsaken i Homey-appen eller Chromecasten, ikke på siden.
8. Cast til slutt samme lenke to dager på rad. Grunnstoffet skal være et nytt.

## Noter dette

| Spørsmål | Svar |
| --- | --- |
| Modell og programvareversjon (Google Home → enheten → innstillinger) | |
| Hvilken Homey-app og hvilket kort som caster | |
| Leselig fra spiseplassen? | |
| Jevn bevegelse, eller hakking? | |
| Tid fra Homey starter til bildet vises | |
| Holdt siden seg oppe i en time? | |
