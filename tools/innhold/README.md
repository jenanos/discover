# Innholdsverktøy

| Skript | Oppgave |
| --- | --- |
| `lag.ts` | Lager oppslagsfiler og fyller på `content/sources/` og `content/credits/` fra en kort arbeidsfil: `node tools/innhold/lag.ts <arbeidsfil.json>` |
| `kilde.py` | Finner setninger i en nedlastet side eller PDF: `.data/venv/bin/python -I tools/innhold/kilde.py side.html 'tonn\|prosent'` |
| `snl.py` | Henter artikler fra Store norske leksikon til `.data/kilder/`: `python3 tools/innhold/snl.py -n 1500 Sverige "elg"`. Finnes ikke artikkelen, tas første søketreff, så sjekk tittelen |
| `skriv.py` | Lager land i Atlas, eller fletter inn flere fakta, fra en kort tekstfil: `python3 tools/innhold/skriv.py .data/tekst/norden.txt --sjekk`. Formatet står øverst i skriptet |

Arbeidsfila til `lag.ts` legges utenfor repoet eller i `.data/`. Slik ser den ut:

```json
{
  "collection": "elements",
  "sources": { "snl-uran": { "title": "uran", "publisher": "Store norske leksikon", "url": "https://snl.no/uran", "checked": "2026-12-26" } },
  "credits": { "uran": { "subject": "…", "title": "…", "creator": "…", "display": "Foto: …", "license": "CC BY 3.0", "licenseUrl": "https://…", "sourceUrl": "https://…", "changes": "…" } },
  "entries": [{
    "id": "92", "number": 92, "name": "uran", "accent": "#e08a5a", "background": "#0c0806",
    "properties": [["Stoffgruppe", "Aktinoid", ["snl-uran"]]],
    "image": ["092-uran.webp", "Bildetekst", "uran"],
    "facts": [["Tittel", "Tekst på 20–45 ord.", ["snl-uran"], "Regnestykke eller merknad, vises ikke"]]
  }]
}
```

For grunnstoffer brukes `name` til filnavnet og til id-ene på faktaene. Er navnet brukt i en annen samling, som titan og månen Titan, setter du `factId` i tillegg, for eksempel `"titan-metall"`. Cosmos og Atlas har `order`, `name`, `label` og `place` i stedet for `number`. `"status": "draft"` holder et oppslag utenfor siden til det er klart.

Skriptet overskriver oppslagsfiler med samme navn og kilder med samme nøkkel. Rett derfor enten i arbeidsfila eller i `content/`, ikke begge steder.
