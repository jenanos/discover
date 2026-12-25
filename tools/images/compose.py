"""Setter frilagte motiver inn i Discovers felles «utstillingsmonter» (1920x1080 WebP).

Bruk: python compose.py <mappe med kilder> <utmappe> [id ...]
Kildemappen har cut/<navn>.png (frilagt), render/<navn>.png og img/orig2/<navn>.jpg.
"""
import sys, os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, minimum_filter

W, H = 1920, 1080
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)

# bg: mørk bakgrunnsfarge, glow: lysflekk bak motivet, box: maks (bredde, høyde), pos: senter-x og bunn-y
SCENES = {
    '006-karbon':    dict(src='cut/grafitt.png', bg=(9, 10, 12), glow=(40, 45, 54), box=(900, 560), pos=(560, 690), gain=1.12, gamma=1.0, sat=.35, tint=(1.0, 1.0, 1.05),
                          extra=dict(src='cut/diamant.png', box=(190, 190), pos=(985, 716), gain=1.35, tint=(1.03, 1.0, .97))),
    '013-aluminium': dict(src='render/folie.png', bg=(9, 11, 14), glow=(40, 48, 58), box=(760, 600), pos=(575, 700), gain=1.0, gamma=1.0, sat=.8, tint=(1, 1, 1), light=.8),
    '014-silisium':  dict(src='cut/silisium.png', bg=(8, 11, 15), glow=(36, 50, 66), box=(860, 590), pos=(560, 700), gain=1.25, gamma=1.08, sat=.8, tint=(.95, 1.0, 1.09)),
    '026-jern':      dict(src='cut/jern.png', bg=(12, 9, 8), glow=(58, 42, 34), box=(860, 610), pos=(565, 700), gain=1.05, gamma=1.2, sat=0, tint=(1.05, .98, .92)),
    '029-kobber':    dict(src='cut/kobber.png', bg=(13, 8, 6), glow=(66, 34, 22), box=(860, 625), pos=(565, 700), gain=.98, gamma=1.22, sat=.95, tint=(1.0, .96, .93)),
    '047-solv':      dict(src='cut/solv.png', bg=(9, 10, 13), glow=(46, 50, 60), box=(930, 560), pos=(565, 690), gain=1.18, gamma=1.15, sat=.45, tint=(1.02, 1.0, 1.0)),
    '079-gull':      dict(src='cut/gull.png', bg=(13, 8, 5), glow=(66, 40, 22), box=(930, 600), pos=(565, 700), gain=1.12, gamma=1.22, sat=.9, tint=(1.12, .93, .78)),
    '002-helium':    dict(src='render/ballong.png', bg=(12, 8, 10), glow=(60, 26, 28), box=(900, 735), pos=(560, 795), gain=1.12, gamma=.95, sat=.95, tint=(1, 1, 1), light=.0, floor=False),
}

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def backdrop(c, cx, cy):
    bg, glow = np.array(c['bg'], np.float32), np.array(c['glow'], np.float32)
    d = np.sqrt(((XX - cx) / 900) ** 2 + ((YY - cy) / 560) ** 2)
    g = np.exp(-2.1 * d * d)[..., None]
    v = 1 - .55 * smooth(.55, 1.5, np.sqrt(((XX - 700) / 1200) ** 2 + ((YY - 480) / 760) ** 2))[..., None]
    return (bg + (glow - bg) * g * .85) * v

def place(img, c, scene_floor=True):
    im = Image.open(c['path']).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 24); im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    k = min(c['box'][0] / im.width, c['box'][1] / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    arr = np.asarray(im).astype(np.float32); rgb, al = arr[..., :3] / 255, arr[..., 3] / 255
    if c['src'].startswith('cut/'):  # trekk kanten litt inn, så rester av gammel bakgrunn forsvinner
        al = gaussian_filter(minimum_filter(al, 3), .7); al = np.clip((al - .35) / .6, 0, 1)
    lum = rgb @ np.array([.2126, .7152, .0722], np.float32)
    rgb = lum[..., None] + (rgb - lum[..., None]) * c.get('sat', 1)
    rgb = np.clip(rgb * c.get('gain', 1), 0, 1) ** c.get('gamma', 1) * np.array(c.get('tint', (1, 1, 1)), np.float32)
    h, w = al.shape; x0 = round(c['pos'][0] - w / 2); y0 = c['pos'][1] - h
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = xx / w, yy / h
    # smalt sidelys fra øvre venstre, skygge ned mot høyre
    s = c.get('light', 1)
    L = 1.25 - .98 * smooth(.12, 1.12, .66 * u + .50 * v)
    rim = np.clip(al - gaussian_filter(np.roll(al, (10, 14), (0, 1)), 9), 0, 1)  # lyskant mot lyset
    rgb = rgb * (1 + (L - 1) * s)[..., None] * (1 + .55 * s * rim)[..., None]
    if scene_floor:
        fy, sx = c['pos'][1] - 10, w * .5
        pool = np.exp(-(((XX - c['pos'][0] + 40) / (sx * 1.5)) ** 2) - ((YY - fy - 26) / 74) ** 2) * (YY > fy - 90)
        img += pool[..., None] * np.array(c['glow'], np.float32) * .55
        yb, ye, xb, xe = max(y0, 0), min(y0 + h, H), max(x0, 0), min(x0 + w, W)
        solid = al > .5  # kontaktskygge: sterkest der motivet nesten berører underlaget
        gap = np.where(solid.any(0), np.argmax(solid[::-1], 0), 9999).astype(np.float32)
        sh = np.zeros((H, W), np.float32)
        sh[fy - 4:fy + 16, xb:xe] = np.exp(-gap / 70)[xb - x0:xe - x0]
        wide = gaussian_filter(np.roll(sh, 40, 1), (24, 60)) * 1.9; sh = gaussian_filter(sh, (7, 14)) * 1.1
        sh = np.clip(1 - (1 - np.clip(sh, 0, .9)) * (1 - np.clip(wide, 0, .75)), 0, .95)
        img *= (1 - sh)[..., None]
    yb, ye, xb, xe = max(y0, 0), min(y0 + h, H), max(x0, 0), min(x0 + w, W)
    A = al[yb - y0:ye - y0, xb - x0:xe - x0, None]; R = rgb[yb - y0:ye - y0, xb - x0:xe - x0] * 255
    if not scene_floor:  # snora toner ut ned mot periodesystemet
        A = A * (1 - smooth(650, 735, YY[yb:ye, xb:xe]))[..., None]
    img[yb:ye, xb:xe] = img[yb:ye, xb:xe] * (1 - A) + R * A
    return img

def finish(img, out):
    img = np.clip(img, 0, 255)
    n = np.random.default_rng(1).normal(0, 1.1, (H, W, 1)).astype(np.float32)  # korn mot striper i mørke toner
    Image.fromarray(np.clip(img + n, 0, 255).astype(np.uint8)).save(out, quality=80, method=6)
    return f'{os.path.basename(out)} {os.path.getsize(out) // 1024} kB'

def sun(src):
    n = 900; im = Image.open(f'{src}/img/orig2/sun.jpg').convert('RGB').resize((n, n), Image.LANCZOS)
    bg = np.array((8, 5, 4), np.float32); img = np.zeros((H, W, 3), np.float32); x0, y0 = 118, -78
    f = np.asarray(im).astype(np.float32)[-y0:]; img[:f.shape[0], x0:x0 + n] = (f / 255) ** 1.12 * 240
    d = np.sqrt((XX - (x0 + n / 2)) ** 2 + (YY - (y0 + n / 2)) ** 2)
    img *= (1 - smooth(395, 448, d))[..., None]  # rund utfasing, ingen firkantet bildekant
    halo = np.exp(-np.clip(d - 350, 0, None) / 150) * smooth(330, 380, d)
    img = np.maximum(img, 0) + halo[..., None] * np.array((38, 15, 4), np.float32) + bg
    return img * (1 - .6 * smooth(720, 900, YY))[..., None]

def aurora(src):
    im = Image.open(f'{src}/img/orig2/aurora.jpg').convert('RGB'); k = 1640 / im.width
    a = np.asarray(im.resize((1640, round(im.height * k)), Image.LANCZOS)).astype(np.float32)[215:]; h = min(a.shape[0], H)  # nordlyset skal ligge over periodesystemet
    bg = np.array((5, 9, 11), np.float32); img = np.zeros((H, W, 3), np.float32) + bg
    fade = (1 - smooth(800, 1190, XX[:h, :1640])) * (1 - smooth(585, 745, YY[:h, :1640]))
    img[:h, :1640] = bg + np.clip(a[:h] * 1.04 - 4, 0, 255) * fade[..., None]
    return img

def make(args):
    name, src, out = args
    if name == '001-hydrogen': img = sun(src)
    elif name == '008-oksygen': img = aurora(src)
    else:
        c = dict(SCENES[name]); c['path'] = f"{src}/{c['src']}"
        img = backdrop(c, c['pos'][0], c['pos'][1] - c['box'][1] * .52)
        img = place(img, c, c.get('floor', True))
        if 'extra' in c:
            e = dict(c, **c['extra']); e['path'] = f"{src}/{e['src']}"; e['glow'] = (12, 13, 15); img = place(img, e)
    return finish(img, f'{out}/{name}.webp')

if __name__ == '__main__':
    src, out, *ids = sys.argv[1:]
    names = [n for n in ['001-hydrogen', '008-oksygen', *SCENES] if not ids or n[:3] in ids or n in ids]
    with ProcessPoolExecutor(5) as ex:
        for r in ex.map(make, [(n, src, out) for n in names]): print(r, flush=True)
