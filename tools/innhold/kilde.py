"""Søker i en nedlastet kilde og skriver ut setningene som treffer. Leser HTML, PDF og ren tekst.

python -I tools/innhold/kilde.py <fil> <regulært uttrykk> [antall]
Hent siden først: curl -sL --fail -A "Mozilla/5.0" -o <fil> <adresse>. --fail er viktig: snl.no svarer
med søketreff når artikkelen ikke finnes, og det er ikke en kilde. PDF krever pypdf (.data/venv).
"""
import html, re, sys

path, pattern, limit = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 12
raw = open(path, 'rb').read()
if raw[:4] == b'%PDF':
    from pypdf import PdfReader
    text = '\n'.join(p.extract_text() for p in PdfReader(path).pages)
else:
    text = raw.decode('utf8', 'ignore')
    if re.search(r'<(html|body|p)\b', text, re.I):
        text = re.sub(r'(?is)<(script|style|nav|footer|header)\b.*?</\1>', ' ', text)
        text = html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'(?i)</(p|h\d|li|div|tr|td|th|dd|dt)>|<br\b[^>]*>', '\n', text)))
seen = set()
for line in (re.sub(r'\s+', ' ', l).strip() for l in text.split('\n')):
    if len(line) > 25 and line not in seen and re.search(pattern, line, re.I):
        seen.add(line); print('-', line[:650])
        if len(seen) >= limit: break
print(f'{len(seen)} treff i {path}')
