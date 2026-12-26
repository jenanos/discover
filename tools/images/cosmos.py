"""Setter planetbilder inn i Discovers mørke rom (1920x1080 WebP).

Bruk: python cosmos.py <mappe med kilder> <utmappe> [navn ...]
Kildemappen har <navn>.jpg, lastet ned fra adressene i content/credits/cosmos.json.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from compose import W, H, XX, YY, finish, smooth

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

def make(args):
    name, src, out = args; rng = np.random.default_rng(sum(map(ord, name)))
    img = {'uranus': uranus, 'andromeda': andromeda}[name](src, rng) if name in ('uranus', 'andromeda') else planet(name, src, rng)
    return finish(img, f'{out}/cosmos-{name}.webp')

if __name__ == '__main__':
    src, out, *names = sys.argv[1:]
    with ProcessPoolExecutor(5) as ex:
        for r in ex.map(make, [(n, src, out) for n in names or [*PLANETS, 'uranus', 'andromeda']]): print(r, flush=True)
