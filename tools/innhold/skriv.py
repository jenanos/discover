"""Lager og utvider oppslag i Atlas fra en kort tekstfil: python tools/innhold/skriv.py <fil.txt> [--sjekk]

«@chile 8» beholder de åtte første faktaene i Chile og fletter inn de nye, så temaene blandes. Fila kan kjøres på nytt.
Et nytt land trenger linjene med #, = og %. Linja med ~ er stedet landet sammenlignes med, og kan utelates når det er Norge.

  @sverige
  # 11 | Sverige | Land i Nord-Europa | #f0b9bd | snl-artikkelen om landet
  = Høyeste punkt | Kebnekaise, 2096 m | Kebnekaise
  ~ finland | Finland
  % Bildetekst
  Tittel | Tekst på 20-45 ord | Kebnekaise, wits-swe | Regnestykke, kan utelates

Er høydene hentet med hent.py --terreng, kjør med KART=-terreng, så kartet krediteres riktig.
En kilde er enten en nøkkel i content/sources/ eller navnet på en artikkel hentet med snl.py.
"""
import glob, json, os, re, sys

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
load = lambda p: json.load(open(f'{root}/{p}', encoding='utf8'))
sources = load('content/sources/atlas.json')
shared = {k: v for f in glob.glob(f'{root}/content/sources/*.json') for k, v in json.load(open(f, encoding='utf8')).items()}
by_url = {v['url']: k for k, v in shared.items()}
TODAY = os.environ.get('DATO') or __import__('datetime').date.today().isoformat()
errors = []
# Land med lite=True i tools/images/atlas_land.py er tegnet med andre data.
SMALL = {'vatikanet', 'monaco', 'andorra', 'san-marino', 'malta', 'liechtenstein', 'bahrain', 'singapore', 'seychellene', 'mauritius', 'komorene', 'sao-tome-og-principe', 'kapp-verde'}


def source(ref, where):
    from urllib.parse import quote
    ref = ref.strip()
    if ref in shared or ref in sources: return ref
    for url in (f'https://snl.no/{ref}', 'https://snl.no/' + quote(ref)):
        if url in by_url: return by_url[url]
    path = f'{root}/.data/kilder/{ref.replace("/", "_")}.txt'
    if not os.path.exists(path): errors.append(f'{where}: finner ikke kilden «{ref}»'); return ref
    key = 'snl-' + re.sub(r'[^a-z0-9]+', '-', ref.lower().translate(str.maketrans('æåøäöüéíóáúðþ', 'aaoaouieoaudt'))).strip('-')
    title = open(path, encoding='utf8').read().split('\n')[1].strip()
    if key in shared and shared[key]['url'] != 'https://snl.no/' + quote(ref): key += '-2'
    sources[key] = shared[key] = {'title': title, 'publisher': 'Store norske leksikon', 'url': 'https://snl.no/' + quote(ref), 'checked': TODAY}
    by_url[sources[key]['url']] = key
    return key


def fact(cells, where):
    title, text, refs, *note = cells
    words = len(text.split())
    if not 20 <= words <= 45: errors.append(f'{where}: «{title}» har {words} ord')
    if len(text) > 265: errors.append(f'{where}: «{title}» har {len(text)} tegn')
    if len(title) > 44: errors.append(f'{where}: tittelen «{title}» har {len(title)} tegn')
    return {'title': title, 'text': text, 'sources': [source(r, where) for r in refs.split(',')], **({'note': note[0]} if note else {})}


def weave(old, new):
    """Fletter to lister jevnt. Den første gamle teksten blir stående først."""
    if not old: return new
    marks = [(i / len(old), 0, f) for i, f in enumerate(old)] + [((i + .5) / len(new), 1, f) for i, f in enumerate(new)]
    return [f for _, _, f in sorted(marks, key=lambda m: m[:2])]


blocks = {}
for line in open(sys.argv[1], encoding='utf8'):
    line = line.strip()
    if not line or line.startswith('//'): continue
    if line[0] == '@':
        id_, *keep = line[1:].split()
        now = blocks.setdefault(id_, {'facts': [], 'properties': [], 'keep': int(keep[0]) if keep else 0}); continue
    if line[0] == '%': now['caption'] = line[1:].strip(); continue
    cells = [c.strip() for c in line.lstrip('#=~').split('|')]
    if line[0] == '#': now['head'] = cells
    elif line[0] == '~': now['compare'] = cells
    elif line[0] == '=': now['properties'].append(cells)
    else: now['facts'].append(cells)

out = {}
for id_, b in blocks.items():
    path = next(iter(glob.glob(f'{root}/content/atlas/*-{id_}.json')), None)
    path = path if path and re.fullmatch(rf'\d+-{re.escape(id_)}\.json', os.path.basename(path)) else None
    new = [fact(c, id_) for c in b['facts']]
    if 'head' in b:
        order, name, label, accent, _ = b['head']
        entry = {'id': id_, 'order': int(order), 'name': name, 'label': label, 'place': id_, **({'compare': dict(zip(('place', 'name'), b['compare']))} if 'compare' in b else {}), 'status': 'draft', 'accent': accent, 'background': '#07121c',
                 'properties': [{'label': l, 'value': v, 'sources': [source(r, id_) for r in s.split(',')]} for l, v, s in b['properties']],
                 'image': {'file': f'atlas-{id_}.webp', 'caption': b['caption'], 'credit': 'atlas-kart' + os.environ.get('KART', '') + ('-smaa' if id_ in SMALL else '')},
                 'facts': [{'id': f'{id_}-{i + 1}', **f} for i, f in enumerate(new)]}
        if path: entry['status'] = json.load(open(path, encoding='utf8'))['status']
        if len(b['caption']) > 90: errors.append(f'{id_}: bildeteksten har {len(b["caption"])} tegn')
        path = f'{root}/content/atlas/{int(order):02d}-{id_}.json'
    else:
        entry = json.load(open(path, encoding='utf8'))
        first = b['keep'] + 1
        old = sorted((f for f in entry['facts'] if int(f['id'].rsplit('-', 1)[1]) < first), key=lambda f: int(f['id'].rsplit('-', 1)[1]))
        entry['facts'] = weave(old, [{'id': f'{id_}-{first + i}', **f} for i, f in enumerate(new)])
    out[path] = entry
    print(f"{id_}: {len(entry['facts'])} fakta")

titles = {}
for p in glob.glob(f'{root}/content/*/*.json'):
    if os.path.basename(os.path.dirname(p)) in ('elements', 'cosmos', 'atlas') and os.path.abspath(p) not in map(os.path.abspath, out):
        for f in json.load(open(p, encoding='utf8'))['facts']: titles[f['title']] = os.path.basename(p)
for p, e in out.items():
    for f in e['facts']:
        if f['title'] in titles: errors.append(f"{e['id']}: tittelen «{f['title']}» er brukt i {titles[f['title']]}")
        titles[f['title']] = os.path.basename(p)
if errors: print('\n'.join(errors)); sys.exit(1)
if '--sjekk' in sys.argv: sys.exit()
write = lambda p, d: open(p, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
for p, e in out.items(): write(p, e)
write(f'{root}/content/sources/atlas.json', dict(sorted(sources.items())))
