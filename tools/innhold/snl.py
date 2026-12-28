"""Henter artikler fra Store norske leksikon til .data/kilder/ og skriver ut starten av teksten.
Finnes ikke artikkelen, søker den og tar beste treff. Se derfor alltid etter at tittelen er riktig.

python tools/innhold/snl.py [-n tegn] <artikkel> [<artikkel> ...]       n = 0 skriver bare ut om artikkelen finnes
Artikkelen er det som står etter snl.no/. Det som er hentet før, hentes ikke på nytt. Teksten legges i <artikkel>.txt.
"""
import html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

args = sys.argv[1:]
limit = 1500
if args[0] == '-n': limit = int(args[1]); args = args[2:]
folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../.data/kilder')
os.makedirs(folder, exist_ok=True)


def text(raw):
    title = re.search(r'(?is)<title>(.*?)</title>', raw)
    raw = re.sub(r'(?is)<(script|style|nav|footer|header|figure|aside|form|button|svg)\b.*?</\1>', ' ', raw)
    parts = re.findall(r'(?is)<(p|h[1-4]|li|tr)\b[^>]*>(.*?)</\1>', raw)
    lines = [re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', p[1]))).strip() for p in parts]
    keep = [l for l in lines if len(l) > 2]
    if 'Kommentarer' in keep: keep = keep[:keep.index('Kommentarer')]
    return (html.unescape(title.group(1)).strip() if title else '') + '\n' + '\n'.join(dict.fromkeys(keep))


def fetch(url):
    time.sleep(.3)
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40) as r: return r.read().decode('utf8', 'ignore')


def get(slug, search=True):
    path = os.path.join(folder, slug.replace('/', '_') + '.txt')
    if os.path.exists(path): return slug, open(path).read(), 200
    try: body = text(fetch('https://snl.no/' + urllib.parse.quote(slug)))
    except urllib.error.HTTPError as e:
        if e.code != 404 or not search: return slug, None, e.code
        try: hits = json.loads(fetch('https://snl.no/api/v1/search?limit=1&query=' + urllib.parse.quote(slug.replace('_', ' '))))
        except Exception as x: return slug, None, repr(x)[:80]
        return get(urllib.parse.unquote(hits[0]['permalink']), False) if hits else (slug, None, 404)
    except Exception as e: return slug, None, repr(e)[:80]
    open(path, 'w').write(body)
    return slug, body, 200


with ThreadPoolExecutor(5) as pool:
    for slug, body, code in pool.map(get, args):
        if body is None: print(f'### {slug}: FINNES IKKE ({code})\n')
        else: print(f'### {slug} ({len(body)} tegn)\n{body[:limit]}\n' if limit else f'### {slug} ({len(body)} tegn)')
