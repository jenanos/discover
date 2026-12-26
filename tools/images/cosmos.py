"""Setter bilder av planeter, måner, stjerner og galakser inn i Discovers mørke rom (1920x1080 WebP).

Bruk: python cosmos.py <mappe med kilder> <utmappe> [navn ...]
Kildemappen har <navn>.jpg, lastet ned fra adressene i content/credits/cosmos.json.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from compose import W, H, XX, YY, finish, smooth

Image.MAX_IMAGE_PIXELS = None  # originalene fra ESO og Hubble er svært store
CX, CY, SIZE = 560, 353, 680  # midt i motivfeltet, over reisekartet

# glow: svakt lys bak kloden, shade: hvor mye skygge som legges til, light: retningen lyset kommer fra
PLANETS = {
    'merkur':  dict(bg=(8, 7, 7), glow=(26, 23, 20), gain=1.12, gamma=1.05, tint=(1.05, 1.0, .94)),
    'venus':   dict(bg=(9, 6, 4), glow=(48, 27, 8), gain=1.05, gamma=1.1, shade=.95, light=(-.55, -.35)),
    'jorda':   dict(bg=(4, 6, 11), glow=(12, 28, 52), gain=1.08, gamma=1.08),
    'manen':   dict(bg=(8, 8, 9), glow=(26, 26, 28), gain=1.05, gamma=1.15, shade=.95, light=(.55, -.3), sat=.75),
    'mars':    dict(bg=(10, 5, 4), glow=(50, 20, 10), gain=1.1, gamma=1.1, shade=.95, light=(-.55, -.35)),
    'jupiter': dict(bg=(8, 6, 5), glow=(36, 26, 18), gain=1.0, gamma=1.08, size=820, pos=(565, 292)),
    'saturn':  dict(bg=(7, 7, 5), glow=(30, 26, 14), gain=1.2, gamma=.95, width=1000, pos=(560, 345)),
    'neptun':  dict(bg=(4, 5, 11), glow=(14, 24, 70), gain=1.0, gamma=1.05, sat=.8),
    'ceres':   dict(bg=(8, 8, 9), glow=(26, 25, 24), gain=1.9, gamma=1.12, tint=(1.04, 1.0, .95), shade=.9, light=(-.5, -.4)),
    'pluto':   dict(bg=(9, 7, 6), glow=(38, 27, 18), gain=1.05, gamma=1.08),
    'io':      dict(bg=(9, 8, 4), glow=(40, 34, 10), gain=1.0, gamma=1.15, sat=.75, shade=.85, light=(-.55, -.35)),
    'callisto': dict(bg=(8, 7, 7), glow=(28, 24, 22), gain=1.05, gamma=1.1, sat=.8, shade=.8, light=(-.5, -.35)),
    'titan':   dict(bg=(5, 8, 8), glow=(14, 36, 32), gain=1.1, gamma=1.05, shade=.8, light=(-.5, -.35)),
}

# Bilder som ikke er en hel, rund klode. width: bredden bildet skaleres til. at: punktet i bildet (0-1) som legges i pos.
# black: hvor mye som trekkes fra, så bakgrunnen blir svart. edge: hvor bredt bildekantene tones ut (venstre, oppe, høyre, nede).
# rotate: en kvart runde mot klokka, så en kuttet høyrekant havner over bildet. sky: egne stjerner rundt motivet, utenfor ellipsen hole (halv bredde, halv høyde). round: rund uttoning (fra, til).
FIELDS = {
    'sola':        dict(width=850, at=(.503, .5), bg=(9, 6, 3), glow=(60, 34, 6), black=.02, gain=1.05, round=(355, 432), hide=(0, .95, .6, 1)),
    'europa':      dict(width=930, at=(.5, .54), bg=(7, 7, 9), glow=(24, 26, 34), sky=240, hole=(440, 330)),
    'ganymedes':   dict(width=1000, at=(.5, 0), pos=(560, 0), rotate=True, bg=(8, 8, 9), glow=(26, 26, 28), black=.05, gain=1.1, sky=240, hole=(440, 660), right=(1040, 1130)),
    'enceladus':   dict(width=578, at=(.52, .5), bg=(6, 8, 10), glow=(18, 28, 36), gain=.98, gamma=1.15, sky=300, hole=(350, 350)),
    'triton':      dict(width=890, at=(.49, .5), pos=(560, 352), bg=(8, 7, 8), glow=(28, 24, 28), gain=1.08, gamma=1.05, sky=240, hole=(450, 350)),
    'bennu':       dict(width=720, at=(.48, .5), pos=(560, 350), bg=(8, 8, 9), glow=(26, 25, 24), black=.04, gain=1.0, gamma=1.1, sky=300, hole=(360, 345), tint=(1.02, 1, .97)),
    '67p':         dict(width=1080, at=(.48, .47), bg=(7, 7, 9), glow=(22, 23, 28), black=.05, gain=1.12, edge=(60, 60, 60, 60), sky=200, hole=(470, 340)),
    'halley':      dict(width=1300, at=(.56, .44), bg=(6, 6, 11), black=.05, gain=1.05, gamma=1.05),
    'haumea':      dict(width=1010, at=(.5, .475), pos=(560, 345), bg=(8, 8, 10), glow=(24, 24, 30), black=.01, sky=300, hole=(330, 340), down=(650, 760)),
    'makemake':    dict(width=1420, at=(.52, .36), pos=(560, 340), bg=(8, 7, 7), gamma=1.05),
    'eris':        dict(width=1600, at=(.475, .51), bg=(7, 7, 10), gain=.96, gamma=1.1),
    'proxima-centauri': dict(width=1040, at=(.503, .5), bg=(9, 6, 5), black=.03, gain=1.05, edge=(150, 60, 150, 60)),
    'sirius':      dict(width=830, at=(.5, .485), pos=(560, 335), bg=(5, 6, 13), black=.06, gain=1.0, gamma=1.1, sat=.8, round=(290, 440)),
    'trappist-1':  dict(width=1500, at=(.395, .42), pos=(560, 300), bg=(9, 5, 4), gamma=1.08),
    'polaris':     dict(width=1400, at=(.45, .5), bg=(5, 7, 12), gamma=1.05),
    'betelgeuse':  dict(width=1400, at=(.475, .5), bg=(9, 5, 3), gain=1.0, gamma=1.05),
    'oriontaka':   dict(width=1350, at=(.43, .47), bg=(8, 6, 8), gain=1.05, gamma=1.08),
    'ringtaka':    dict(width=1160, at=(.49, .5), bg=(6, 7, 8), black=.04, gain=1.05),
    'krabbetaka':  dict(width=750, at=(.5, .5), pos=(560, 352), bg=(6, 7, 8), black=.05, gain=1.12, edge=(50, 0, 50, 0)),
    'ornetaka':    dict(width=1200, at=(.42, .38), pos=(500, 353), bg=(6, 8, 9), gamma=1.08),
    'sagittarius-a': dict(width=900, at=(.44, .5), pos=(545, 345), bg=(9, 5, 3), black=.02, edge=(110, 0, 150, 0)),
    'melkeveien':  dict(width=800, at=(.5, .5), pos=(560, 345), bg=(6, 6, 10), black=.02, gain=1.12, edge=(40, 0, 40, 0), sky=200, hole=(400, 390)),
    'magellanske-sky': dict(width=1250, at=(.5, .43), bg=(7, 6, 8), black=.06, gain=1.7, gamma=1.15),
    'm87':         dict(width=2300, at=(.502, .5), pos=(560, 340), bg=(9, 5, 3), gain=1.0),
    'bakgrunnsstralingen': dict(width=950, at=(.5, .5), pos=(560, 345), bg=(6, 7, 10), glow=(16, 20, 30), gain=.92, sat=.9, right=(1030, 1130)),
}

def stars(rng, n=420):
    """Svake stjerner, så bakgrunnen leses som rom og ikke som en svart flate."""
    out = np.zeros((H, W, 3), np.float32)
    x, y = rng.integers(4, W - 4, n), rng.integers(4, H - 4, n)
    b = 14 + 90 * rng.random(n) ** 5
    c = np.stack([.9 + .2 * rng.random(n), np.ones(n), .95 + .25 * rng.random(n)], 1)
    for dx, dy, f in ((0, 0, 1), (1, 0, .35), (-1, 0, .35), (0, 1, .35), (0, -1, .35)):
        out[y + dy, x + dx] += (b[:, None] * c * f).astype(np.float32)
    fade = (1 - .8 * smooth(980, 1180, XX)) * (1 - .85 * smooth(660, 760, YY))  # rolig bak teksten og kartet
    return out * fade[..., None]

def space(c, pos, spread):
    d = np.sqrt((XX - pos[0]) ** 2 + (YY - pos[1]) ** 2)
    return np.array(c['bg'], np.float32) * .75 + np.exp(-(d / spread) ** 2)[..., None] * np.array(c['glow'], np.float32) * .34

def adjust(rgb, c):
    lum = rgb @ np.array([.2126, .7152, .0722], np.float32)
    rgb = lum[..., None] + (rgb - lum[..., None]) * c.get('sat', 1)
    return np.clip(np.clip(rgb * c.get('gain', 1), 0, 1) ** c.get('gamma', 1) * np.array(c.get('tint', (1, 1, 1)), np.float32), 0, 1)

def planet(name, src, rng):
    c = PLANETS[name]; pos = c.get('pos', (CX, CY))
    im = Image.open(f'{src}/{name}.jpg').convert('RGB')
    a = np.asarray(im.convert('L')).copy()
    a[:4] = a[-4:] = 0
    if name == 'saturn': a[:20] = 0
    solid = a > 26
    ys, xs = np.where(solid.sum(1) > 12)[0], np.where(solid.sum(0) > 12)[0]
    box = [xs[0], ys[0], xs[-1] + 1, ys[-1] + 1]
    if name in ('merkur', 'neptun'):  # nattsiden er svart: bruk høyden, så kloden ikke blir forskjøvet
        d = box[3] - box[1]
        if name == 'merkur': box[0] = box[2] - d
        else: box[2] = box[0] + d
    im = im.crop([int(v) for v in box])
    k = c['width'] / im.width if 'width' in c else c.get('size', SIZE) / im.height
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    rgb = adjust(np.asarray(im).astype(np.float32) / 255, c); h, w = rgb.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = (xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)
    r = np.sqrt(u * u + v * v)
    if name == 'saturn':
        A = smooth(.03, .10, rgb.max(-1))
    else:
        A = 1 - smooth(1 - 5 / h, 1.0, r)
    if 'shade' in c:  # kloder som er kartlagt fra alle kanter, mangler naturlig skygge
        z = np.sqrt(np.clip(1 - r * r, 0, 1)); lx, ly = c['light']; lz = np.sqrt(1 - lx * lx - ly * ly)
        L = np.clip(u * lx + v * ly + z * lz, 0, 1) ** .8
        rgb = rgb * (1 - c['shade'] + c['shade'] * L * 1.12)[..., None]
    img = space(c, pos, 640) ; sky = stars(rng)
    x0, y0 = round(pos[0] - w / 2), round(pos[1] - h / 2)
    top = max(-y0, 0); A, rgb = A[top:], rgb[top:]; y0, h = y0 + top, h - top  # store kloder kan gå ut over kanten øverst
    m = np.zeros((H, W), np.float32); m[y0:y0 + h, x0:x0 + w] = A
    img = img + sky * (1 - np.clip(m * 4, 0, 1))[..., None]
    if name == 'saturn':  # planetens mørke side og skyggen på ringene skal ikke ha stjerner
        dd = ((XX - pos[0]) / 500) ** 2 + ((YY - pos[1]) / 250) ** 2; img = np.where((dd < 1)[..., None], np.minimum(img, space(c, pos, 640)), img)
    img[y0:y0 + h, x0:x0 + w] = img[y0:y0 + h, x0:x0 + w] * (1 - A[..., None]) + np.maximum(rgb * 255, space(c, pos, 640)[y0:y0 + h, x0:x0 + w] * .8) * A[..., None]
    return img

def uranus(src, rng):
    im = Image.open(f'{src}/uranus.jpg').convert('RGB'); k = 2.6
    im = im.resize((round(im.width * k), round(im.height * k)), Image.BICUBIC)
    a = np.asarray(im).astype(np.float32); cx, cy = round(277 * k), round(212 * k)
    c = dict(bg=(6, 6, 12), glow=(10, 10, 22)); pos = (CX, 350)
    img = space(c, pos, 640) + stars(rng, 300) * (smooth(430, 560, np.hypot(XX - pos[0], YY - pos[1])))[..., None]
    x0, y0 = pos[0] - cx, pos[1] - cy
    X0, Y0 = max(x0, 0), max(y0, 0); X1, Y1 = min(x0 + a.shape[1], W), min(y0 + a.shape[0], H)
    part = a[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]
    d = np.hypot((XX - pos[0]) / 1.12, YY - pos[1])[Y0:Y1, X0:X1]
    f = (1 - smooth(345, 520, d))[..., None]
    img[Y0:Y1, X0:X1] = img[Y0:Y1, X0:X1] * (1 - f) + np.clip(part * 1.02 - 4, 0, 255) * f
    return img

def andromeda(src, rng):
    im = Image.open(f'{src}/andromeda.jpg').convert('RGB'); k = 1500 / im.width
    im = im.resize((1500, round(im.height * k)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255
    a = np.clip(a * 1.22 - .035, 0, 1) ** 1.05 * 255
    x0, y0 = 560 - round(980 / 1920 * 1500), 350 - round(655 / 1261 * im.height)
    img = np.zeros((H, W, 3), np.float32) + np.array((6, 5, 10), np.float32)
    X0, Y0 = max(x0, 0), max(y0, 0); X1, Y1 = min(x0 + 1500, W), min(y0 + im.height, H)
    f = (1 - smooth(860, 1130, XX)) * (1 - smooth(600, 760, YY))
    f = f[Y0:Y1, X0:X1, None]
    img[Y0:Y1, X0:X1] = img[Y0:Y1, X0:X1] * (1 - f) + a[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] * f
    return img

def field(name, src, rng):
    c = FIELDS[name]; pos = c.get('pos', (CX, CY))
    im = Image.open(f'{src}/{name}.jpg')
    if 'rotate' in c: im = im.transpose(Image.ROTATE_90)
    k = c['width'] / im.width; size = (c['width'], round(im.height * k))
    if 'rotate' not in c: im.draft(im.mode, (size[0] * 2, size[1] * 2))  # svært store bilder leses i lavere oppløsning
    a = adjust(np.clip(np.asarray(im.convert('RGB').resize(size, Image.LANCZOS)).astype(np.float32) / 255 - c.get('black', 0), 0, 1), c) * 255
    w, h = size; x0, y0 = round(pos[0] - c['at'][0] * w), round(pos[1] - c['at'][1] * h)
    if 'hide' in c:  # skrift som står i originalen
        l, t, r, b = c['hide']; a[round(t * h):round(b * h), round(l * w):round(r * w)] = 0
    img = space({'glow': c['bg'], **c}, pos, 640)
    if 'sky' in c:
        e = np.hypot((XX - pos[0]) / c['hole'][0], (YY - pos[1]) / c['hole'][1])
        img = img + stars(rng, c['sky']) * smooth(1, 1.1, e)[..., None]
    f = (1 - smooth(*c.get('right', (860, 1130)), XX)) * (1 - smooth(*c.get('down', (600, 760)), YY))
    for n, d in zip(c.get('edge', (0, 0, 0, 0)), (XX - x0, YY - y0, x0 + w - XX, y0 + h - YY)):
        if n: f = f * smooth(0, n, d)
    if 'round' in c: f = f * (1 - smooth(*c['round'], np.hypot(XX - pos[0], YY - pos[1])))
    X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    img[Y0:Y1, X0:X1] = np.maximum(img[Y0:Y1, X0:X1], a[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] * f[Y0:Y1, X0:X1, None])
    return img

def make(args):
    name, src, out = args; rng = np.random.default_rng(sum(map(ord, name)))
    if name in FIELDS: return finish(field(name, src, rng), f'{out}/cosmos-{name}.webp')
    img = {'uranus': uranus, 'andromeda': andromeda}[name](src, rng) if name in ('uranus', 'andromeda') else planet(name, src, rng)
    return finish(img, f'{out}/cosmos-{name}.webp')

if __name__ == '__main__':
    src, out, *names = sys.argv[1:]
    with ProcessPoolExecutor(5) as ex:
        for r in ex.map(make, [(n, src, out) for n in names or [*PLANETS, *FIELDS, 'uranus', 'andromeda']]): print(r, flush=True)
