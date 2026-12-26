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
    '003-litium':    dict(src='cut/litium.png', bg=(12, 9, 11), glow=(62, 40, 50), box=(860, 610), pos=(565, 700), gain=1.9, gamma=1.0, sat=.35, tint=(1.03, .99, 1.0)),
    '004-beryllium': dict(src='cut/beryllium.png', bg=(6, 11, 10), glow=(30, 56, 48), box=(820, 580), pos=(565, 700), gain=1.35, gamma=1.0, sat=.5, tint=(.97, 1.02, 1.0)),
    '005-bor':       dict(src='cut/bor.png', bg=(11, 10, 8), glow=(60, 54, 42), box=(860, 640), pos=(560, 705), gain=1.7, gamma=1.0, sat=.5, tint=(1.03, 1.0, .95)),
    '009-fluor':     dict(src='cut/fluor.png', bg=(10, 8, 14), glow=(46, 34, 64), box=(860, 590), pos=(565, 700), gain=1.1, gamma=1.0, sat=1.35, tint=(1.0, .97, 1.05)),
    '011-natrium':   dict(src='cut/natrium.png', bg=(13, 9, 5), glow=(62, 46, 24), box=(900, 620), pos=(565, 705), gain=1.25, gamma=1.1, sat=.4, tint=(1.03, 1.0, .95)),
    '012-magnesium': dict(src='cut/magnesium.png', bg=(8, 11, 7), glow=(36, 50, 30), box=(880, 620), pos=(565, 700), gain=1.05, gamma=1.15, sat=.3, tint=(1.0, 1.0, .97)),
    '015-fosfor':    dict(src='cut/fosfor.png', bg=(13, 8, 7), glow=(62, 34, 28), box=(860, 580), pos=(565, 700), gain=1.45, gamma=1.0, sat=1.1, tint=(1.05, .97, .95)),
    '016-svovel':    dict(src='cut/svovel.png', bg=(11, 10, 5), glow=(56, 50, 22), box=(860, 620), pos=(565, 705), gain=1.2, gamma=1.05, sat=1.05, tint=(1.05, 1.02, .9)),
    '017-klor':      dict(src='cut/klor.png', bg=(10, 11, 6), glow=(50, 56, 26), box=(860, 640), pos=(565, 705), gain=1.0, gamma=1.0, sat=1.0, tint=(1, 1, 1), floor=False, top=(60, 230)),
    '019-kalium':    dict(src='cut/kalium.png', bg=(11, 8, 16), glow=(48, 36, 62), box=(880, 610), pos=(565, 700), gain=1.25, gamma=1.1, sat=.45, tint=(1.0, .98, 1.05)),
    '020-kalsium':   dict(src='cut/kalsium.png', bg=(11, 10, 8), glow=(60, 54, 42), box=(860, 620), pos=(565, 705), gain=1.0, gamma=1.2, sat=.5, tint=(1.06, 1.0, .92)),
    '021-scandium':  dict(src='cut/scandium.png', bg=(11, 9, 8), glow=(58, 48, 38), box=(860, 630), pos=(565, 705), gain=1.2, gamma=1.1, sat=.8, tint=(1.05, 1.0, .95)),
    '022-titan':     dict(src='cut/titan.png', bg=(9, 10, 13), glow=(42, 48, 58), box=(880, 610), pos=(565, 700), gain=1.05, gamma=1.2, sat=.35, tint=(.98, 1.0, 1.05)),
    '023-vanadium':  dict(src='cut/vanadium.png', bg=(13, 8, 6), glow=(64, 34, 24), box=(880, 610), pos=(565, 700), gain=1.05, gamma=1.15, sat=1.05, tint=(1, 1, 1)),
    '024-krom':      dict(src='cut/krom.png', bg=(7, 11, 12), glow=(34, 50, 54), box=(860, 610), pos=(565, 700), gain=1.2, gamma=1.1, sat=.4, tint=(.96, 1.01, 1.03)),
    '025-mangan':    dict(src='cut/mangan.png', bg=(13, 8, 10), glow=(62, 32, 42), box=(900, 600), pos=(565, 700), gain=1.05, gamma=1.1, sat=.95, tint=(1, 1, 1)),
    '027-kobolt':    dict(src='cut/kobolt.png', bg=(7, 9, 18), glow=(34, 44, 84), box=(860, 650), pos=(560, 710), gain=1.35, gamma=.95, sat=1.0, tint=(1, 1, 1)),
    '028-nikkel':    dict(src='cut/nikkel.png', bg=(10, 11, 8), glow=(50, 54, 40), box=(860, 610), pos=(565, 705), gain=1.35, gamma=1.05, sat=.5, tint=(1.03, 1.01, .95)),
    '030-sink':      dict(src='cut/sink.png', bg=(8, 11, 13), glow=(38, 50, 58), box=(860, 610), pos=(565, 705), gain=1.0, gamma=1.25, sat=.5, tint=(.97, 1.0, 1.04)),
    '031-gallium':   dict(src='cut/gallium.png', bg=(9, 10, 14), glow=(42, 48, 62), box=(860, 640), pos=(565, 710), gain=1.1, gamma=1.15, sat=.5, tint=(.98, 1.0, 1.05)),
    '032-germanium': dict(src='cut/germanium.png', bg=(10, 9, 12), glow=(48, 44, 58), box=(860, 630), pos=(565, 705), gain=1.2, gamma=1.1, sat=.5, tint=(1.0, .99, 1.03)),
    '033-arsen':     dict(src='cut/arsen.png', bg=(10, 11, 7), glow=(50, 54, 32), box=(860, 650), pos=(565, 710), gain=1.0, gamma=1.1, sat=.5, tint=(1, 1, .97), floor=False, top=(60, 230)),
    '034-selen':     dict(src='cut/selen.png', bg=(13, 8, 8), glow=(62, 36, 34), box=(860, 590), pos=(565, 700), gain=1.6, gamma=1.0, sat=.9, tint=(1.03, .98, .96)),
    '035-brom':      dict(src='cut/brom.png', bg=(13, 8, 6), glow=(66, 36, 22), box=(860, 640), pos=(565, 705), gain=1.1, gamma=1.0, sat=1.0, tint=(1, 1, 1)),
    '037-rubidium':  dict(src='cut/rubidium.png', bg=(13, 8, 9), glow=(62, 36, 42), box=(880, 600), pos=(565, 700), gain=1.15, gamma=1.05, sat=0.5, tint=(1.03, 0.99, 0.99)),
    '038-strontium': dict(src='cut/strontium.png', bg=(13, 8, 7), glow=(64, 36, 30), box=(860, 600), pos=(565, 705), gain=1.1, gamma=1.15, sat=0.8, tint=(1.03, 1, 0.97)),
    '039-yttrium':   dict(src='cut/yttrium.png', bg=(7, 11, 9), glow=(34, 54, 44), box=(880, 620), pos=(565, 705), gain=1.3, gamma=1.05, sat=0.6, tint=(1, 1.01, 1)),
    '040-zirkonium': dict(src='cut/zirkonium.png', bg=(12, 10, 7), glow=(58, 50, 32), box=(800, 560), pos=(565, 700), gain=1.25, gamma=1.05, sat=1.0, tint=(1.02, 1, 0.99)),
    '041-niob':      dict(src='cut/niob.png', bg=(8, 10, 14), glow=(38, 48, 66), box=(980, 660), pos=(470, 700), gain=1.2, gamma=1.1, sat=0.5, tint=(0.99, 1, 1.04), top=(20, 220)),
    '042-molybden':  dict(src='cut/molybden.png', bg=(9, 11, 13), glow=(44, 52, 60), box=(900, 600), pos=(565, 700), gain=1.55, gamma=1.0, sat=0.5, tint=(1, 1, 1.03)),
    '043-technetium': dict(src='cut/technetium.png', bg=(7, 12, 11), glow=(34, 56, 52), box=(700, 420), pos=(565, 600), gain=1.1, gamma=1.0, sat=0.7, tint=(1, 1, 1)),
    '044-ruthenium': dict(src='cut/ruthenium.png', bg=(10, 11, 13), glow=(48, 52, 62), box=(820, 610), pos=(565, 705), gain=1.25, gamma=1.0, sat=0.5, tint=(1, 1, 1.04)),
    '045-rhodium':   dict(src='cut/rhodium.png', bg=(13, 9, 10), glow=(60, 42, 48), box=(700, 620), pos=(565, 705), gain=1.3, gamma=1.0, sat=0.6, tint=(1.02, 1, 1)),
    '046-palladium': dict(src='cut/palladium.png', bg=(10, 11, 14), glow=(48, 52, 64), box=(840, 600), pos=(565, 705), gain=1.2, gamma=1.1, sat=0.4, tint=(1, 1, 1.03)),
    '048-kadmium':   dict(src='cut/kadmium.png', bg=(13, 11, 6), glow=(62, 52, 24), box=(860, 600), pos=(565, 705), gain=1.1, gamma=1.2, sat=0.5, tint=(1.02, 1.01, 0.97)),
    '049-indium':    dict(src='cut/indium.png', bg=(9, 9, 15), glow=(44, 44, 66), box=(860, 600), pos=(565, 705), gain=1.1, gamma=1.15, sat=0.4, tint=(1, 1, 1.04)),
    '050-tinn':      dict(src='cut/tinn.png', bg=(10, 11, 10), glow=(50, 54, 48), box=(860, 620), pos=(565, 710), gain=1.2, gamma=1.0, sat=0.5, tint=(1.01, 1.01, 0.99)),
    '051-antimon':   dict(src='cut/antimon.png', bg=(9, 11, 12), glow=(44, 52, 56), box=(860, 620), pos=(565, 705), gain=1.35, gamma=1.0, sat=0.5, tint=(1, 1, 1.02)),
    '052-tellur':    dict(src='cut/tellur.png', bg=(12, 11, 8), glow=(58, 52, 40), box=(860, 620), pos=(565, 710), gain=1.05, gamma=1.15, sat=0.6, tint=(1.02, 1, 0.97)),
    '053-jod':       dict(src='cut/jod.png', bg=(10, 8, 16), glow=(48, 36, 76), box=(860, 620), pos=(565, 650), gain=1.2, gamma=1.1, sat=0.7, tint=(1, 1, 1.03), floor=False),
    '055-cesium':    dict(src='cut/cesium.png', bg=(13, 11, 6), glow=(62, 50, 26), box=(860, 700), pos=(565, 740), gain=1.3, gamma=1.0, sat=1.1, tint=(1, 1, 1), floor=False),
    '056-barium':    dict(src='cut/barium.png', bg=(8, 12, 7), glow=(38, 56, 32), box=(820, 620), pos=(565, 705), gain=1.2, gamma=1.0, sat=0.5, tint=(1, 1.01, 0.98)),
    '057-lantan':    dict(src='cut/lantan.png', bg=(12, 10, 8), glow=(60, 50, 38), box=(820, 620), pos=(565, 705), gain=1.2, gamma=1.1, sat=0.7, tint=(1.02, 1, 0.98)),
    '058-cerium':    dict(src='cut/cerium.png', bg=(13, 10, 7), glow=(62, 46, 30), box=(860, 600), pos=(565, 705), gain=1.35, gamma=1.0, sat=0.7, tint=(1.02, 1, 0.98)),
    '059-praseodym': dict(src='cut/praseodym.png', bg=(9, 12, 6), glow=(46, 58, 26), box=(820, 610), pos=(565, 705), gain=0.95, gamma=1.1, sat=1.0, tint=(1, 1, 1), light=.5),
    '060-neodym':    dict(src='cut/neodym.png', bg=(11, 8, 16), glow=(50, 40, 74), box=(820, 610), pos=(565, 705), gain=0.95, gamma=1.15, sat=1.15, tint=(1, 1, 1), light=.5),
    '062-samarium':  dict(src='cut/samarium.png', bg=(12, 11, 8), glow=(58, 54, 38), box=(860, 620), pos=(565, 705), gain=1.1, gamma=1.15, sat=0.7, tint=(1.02, 1, 0.97)),
    '061-promethium': dict(src='cut/promethium.png', bg=(7, 12, 9), glow=(34, 58, 44), box=(900, 560), pos=(565, 660), gain=1.3, gamma=1.1, sat=.9, tint=(1, 1, 1), light=.6),
    '063-europium': dict(src='cut/europium.png', bg=(13, 8, 9), glow=(60, 36, 38), box=(720, 600), pos=(565, 705), gain=0.95, gamma=1.15, sat=0.7, tint=(1, 1, 1)),
    '064-gadolinium': dict(src='cut/gadolinium.png', bg=(7, 10, 14), glow=(34, 46, 62), box=(860, 610), pos=(565, 705), gain=1.45, gamma=0.9, sat=0.4, tint=(1, 1, 1)),
    '065-terbium': dict(src='cut/terbium.png', bg=(7, 13, 8), glow=(34, 60, 38), box=(800, 600), pos=(565, 705), gain=1.1, gamma=1.0, sat=0.6, tint=(1, 1, 1)),
    '066-dysprosium': dict(src='cut/dysprosium.png', bg=(12, 11, 7), glow=(58, 52, 32), box=(820, 610), pos=(565, 705), gain=1.45, gamma=0.9, sat=0.6, tint=(1, 1, 1)),
    '067-holmium': dict(src='cut/holmium.png', bg=(13, 11, 6), glow=(62, 50, 26), box=(840, 620), pos=(565, 705), gain=1.15, gamma=1.0, sat=0.8, tint=(1, 1, 1)),
    '068-erbium': dict(src='cut/erbium.png', bg=(14, 8, 11), glow=(64, 36, 48), box=(700, 610), pos=(565, 705), gain=1.2, gamma=1.0, sat=0.6, tint=(1, 1, 1)),
    '069-thulium': dict(src='cut/thulium.png', bg=(6, 12, 13), glow=(28, 54, 58), box=(820, 620), pos=(565, 705), gain=1.5, gamma=0.85, sat=0.6, tint=(1, 1, 1)),
    '070-ytterbium': dict(src='cut/ytterbium.png', bg=(9, 8, 14), glow=(44, 38, 64), box=(780, 620), pos=(565, 705), gain=1.1, gamma=1.0, sat=0.6, tint=(1, 1, 1)),
    '071-lutetium': dict(src='cut/lutetium.png', bg=(9, 10, 13), glow=(44, 48, 58), box=(620, 610), pos=(565, 705), gain=1.1, gamma=1.05, sat=0.6, tint=(1, 1, 1)),
    '072-hafnium': dict(src='cut/hafnium.png', bg=(8, 11, 13), glow=(38, 50, 58), box=(840, 620), pos=(565, 705), gain=1.0, gamma=1.15, sat=0.6, tint=(1, 1, 1)),
    '073-tantal': dict(src='cut/tantal.png', bg=(8, 9, 15), glow=(38, 42, 68), box=(860, 610), pos=(565, 705), gain=1.15, gamma=1.0, sat=0.8, tint=(1, 1, 1)),
    '074-wolfram': dict(src='cut/wolfram.png', bg=(14, 9, 5), glow=(66, 42, 22), box=(880, 580), pos=(565, 700), gain=1.15, gamma=1.05, sat=0.9, tint=(1, 1, 1)),
    '075-rhenium': dict(src='cut/rhenium.png', bg=(10, 10, 14), glow=(46, 46, 62), box=(560, 520), pos=(565, 700), gain=1.0, gamma=1.1, sat=0.6, tint=(1, 1, 1)),
    '076-osmium': dict(src='cut/osmium.png', bg=(6, 9, 15), glow=(28, 42, 70), box=(740, 650), pos=(565, 712), gain=1.35, gamma=0.9, sat=1.0, tint=(1, 1, 1)),
    '077-iridium': dict(src='cut/iridium.png', bg=(12, 11, 8), glow=(56, 50, 38), box=(880, 640), pos=(565, 700), gain=1.35, gamma=0.9, sat=0.7, tint=(1, 1, 1), floor=False),
    '078-platina': dict(src='cut/platina.png', bg=(9, 10, 12), glow=(44, 48, 56), box=(900, 620), pos=(565, 710), gain=0.95, gamma=1.35, sat=0.6, tint=(1, 1, 1)),
    '081-thallium': dict(src='cut/thallium.png', bg=(6, 13, 8), glow=(30, 60, 38), box=(860, 520), pos=(565, 650), gain=0.9, gamma=1.05, sat=0.3, tint=(1, 1, 1)),
    '082-bly': dict(src='cut/bly.png', bg=(8, 9, 13), glow=(38, 42, 58), box=(820, 620), pos=(565, 705), gain=1.3, gamma=0.95, sat=0.6, tint=(1, 1, 1)),
    '083-vismut': dict(src='cut/vismut.png', bg=(13, 8, 13), glow=(60, 36, 58), box=(700, 660), pos=(565, 712), gain=1.15, gamma=1.0, sat=1.1, tint=(1, 1, 1)),
    '084-polonium': dict(src='cut/polonium.png', bg=(6, 10, 16), glow=(28, 46, 72), box=(900, 610), pos=(565, 705), gain=1.25, gamma=1.0, sat=1.0, tint=(1, 1, 1), light=.6),
    '085-astat': dict(src='cut/astat.png', bg=(8, 7, 15), glow=(34, 30, 72), box=(300, 680), pos=(565, 712), gain=1.1, gamma=1.0, sat=1.0, tint=(1, 1, 1), light=0),
    '087-francium': dict(src='cut/francium.png', bg=(14, 9, 5), glow=(64, 42, 24), box=(860, 620), pos=(565, 705), gain=1.0, gamma=1.05, sat=0.9, tint=(1, 1, 1)),
    '090-thorium': dict(src='cut/thorium.png', bg=(12, 10, 6), glow=(58, 48, 28), box=(820, 600), pos=(565, 705), gain=1.45, gamma=0.85, sat=0.9, tint=(1, 1, 1)),
    '095-americium': dict(src='cut/americium.png', bg=(14, 7, 8), glow=(60, 32, 34), box=(560, 560), pos=(565, 690), gain=1.0, gamma=1.0, sat=.8, tint=(1, 1, 1), light=.6),
    '106-seaborgium': dict(src='cut/seaborgium.png', bg=(6, 12, 8), glow=(28, 56, 38), box=(760, 740), pos=(560, 745), gain=1.0, gamma=1.0, sat=0, tint=(.97, 1.0, .97), light=.6, floor=False),
}

# Lysende gass i rør på svart bakgrunn. Bildet legges oppå lyset bak, uten frilegging.
TUBES = {
    '007-nitrogen': dict(src='orig/nitrogen.jpg', bg=(7, 10, 16), glow=(26, 24, 60)),
    '010-neon':     dict(src='orig/neon.jpg', bg=(13, 7, 7), glow=(64, 22, 14)),
    '018-argon':    dict(src='orig/argon.jpg', bg=(9, 8, 17), glow=(36, 22, 64)),
    '036-krypton':  dict(src='orig/krypton.jpg', bg=(9, 9, 16), glow=(34, 30, 60)),
    '054-xenon':    dict(src='orig/xenon.jpg', bg=(6, 9, 17), glow=(18, 32, 70)),
}

# Foto som ikke frilegges. Et utsnitt tones ut i alle kanter: enten oppå lyset bak (mørke bilder) eller i stedet for det.
# utsnitt = (venstre, øvre, høyre, nedre) som del av bildet, plass = (midt x, midt y, bredde, høyde)
PHOTOS = {
    '080-kvikksolv':    dict(src='orig/kvikksolv.jpg', bg=(12, 10, 8), glow=(50, 40, 26), utsnitt=(0, .2, .92, .98), plass=(565, 372, 980, 840), gain=.95, sat=.5, tone=.3),
    '086-radon':        dict(src='orig/radon.jpg', bg=(13, 8, 10), glow=(56, 30, 38), utsnitt=(.3, .08, .98, .95), plass=(585, 375, 1080, 780), gain=1.05, sat=.5, lys=True),
    '088-radium':       dict(src='orig/radium.jpg', bg=(5, 12, 7), glow=(22, 50, 30), utsnitt=(0, 0, 1, 1), plass=(565, 372, 680, 680), gain=1.35, sat=1, lys=True, skarp=True),
    '089-actinium':     dict(src='orig/actinium.jpg', bg=(12, 7, 5), glow=(58, 26, 12), utsnitt=(.05, .1, .95, .82), plass=(565, 375, 860, 860), gain=1.25, sat=1),
    '091-protactinium': dict(src='orig/protactinium.jpg', bg=(10, 9, 8), glow=(44, 38, 30), utsnitt=(.08, .05, .85, .97), plass=(565, 372, 740, 704), gain=.98, sat=0, lys=True, skarp=True, svart=44),
    '092-uran':         dict(src='orig/uran.jpg', bg=(6, 12, 8), glow=(20, 44, 24), utsnitt=(.06, 0, .94, .86), plass=(585, 365, 1080, 760), gain=.95, sat=.95, tone=.6),
    '093-neptunium':    dict(src='orig/neptunium.jpg', bg=(7, 10, 16), glow=(26, 36, 56), utsnitt=(0, .08, 1, .97), plass=(600, 370, 1120, 800), gain=.85, sat=0, tone=.62),
    '094-plutonium':    dict(src='orig/plutonium.jpg', bg=(13, 8, 6), glow=(54, 34, 24), utsnitt=(.05, .02, 1, 1), plass=(580, 370, 1020, 800), gain=1.05, sat=0, tone=.6),
    '096-curium':       dict(src='orig/curium.jpg', bg=(9, 7, 13), glow=(36, 26, 50), utsnitt=(.12, .02, .96, .8), plass=(585, 370, 1060, 780), gain=1.25, sat=1, lys=True),
    '097-berkelium':    dict(src='orig/berkelium.jpg', bg=(7, 12, 10), glow=(30, 46, 38), utsnitt=(.05, 0, .92, .8), plass=(570, 365, 940, 790), gain=.9, sat=.75, tone=.6),
    '098-californium':  dict(src='orig/californium.jpg', bg=(12, 10, 6), glow=(56, 46, 26), utsnitt=(.05, .14, .98, .84), plass=(570, 370, 980, 800), gain=.95, sat=0, tone=.6),
    '099-einsteinium':  dict(src='orig/einsteinium.jpg', bg=(5, 8, 13), glow=(16, 34, 58), utsnitt=(.03, 0, .97, 1), plass=(565, 365, 760, 780), gain=1.05, sat=1, lys=True),
    '100-fermium':      dict(src='orig/fermium.jpg', bg=(11, 8, 7), glow=(44, 30, 22), utsnitt=(.05, .08, .95, .95), plass=(590, 365, 1100, 790), gain=.95, sat=.9, tone=.6),
    '101-mendelevium':  dict(src='orig/mendelevium.jpg', bg=(7, 10, 14), glow=(30, 40, 54), utsnitt=(0, .1, 1, .82), plass=(570, 370, 920, 860), gain=1.0, sat=0, tone=.6),
    '102-nobelium':     dict(src='orig/nobelium.jpg', bg=(12, 10, 6), glow=(62, 52, 30), utsnitt=(0, 0, 1, .96), plass=(565, 372, 600, 740), gain=.8, sat=0, tone=.7),
    '103-lawrencium':   dict(src='orig/lawrencium.jpg', bg=(9, 8, 14), glow=(36, 32, 54), utsnitt=(.05, .05, .95, .95), plass=(590, 370, 1100, 800), gain=.85, sat=0, tone=.62),
    '104-rutherfordium': dict(src='orig/rutherfordium.jpg', bg=(13, 7, 10), glow=(62, 34, 46), utsnitt=(0, 0, 1, .92), plass=(565, 372, 610, 740), gain=.8, sat=0, tone=.7),
    '105-dubnium':      dict(src='orig/dubnium.jpg', bg=(7, 11, 14), glow=(26, 42, 52), utsnitt=(0, .04, 1, .94), plass=(575, 370, 900, 860), gain=.88, sat=.85, tone=.6),
    '107-bohrium':      dict(src='orig/bohrium.jpg', bg=(13, 9, 5), glow=(62, 44, 24), utsnitt=(0, 0, 1, .9), plass=(565, 372, 600, 740), gain=.9, sat=0, tone=.7),
    '108-hassium':      dict(src='orig/hassium.jpg', bg=(13, 8, 7), glow=(54, 32, 26), utsnitt=(0, .1, .96, 1), plass=(600, 370, 1140, 800), gain=1.15, sat=.95, tone=.6),
    '109-meitnerium':   dict(src='orig/meitnerium.jpg', bg=(10, 8, 14), glow=(42, 34, 56), utsnitt=(.05, .08, 1, .8), plass=(570, 370, 860, 860), gain=.95, sat=0, tone=.6),
    '110-darmstadtium': dict(src='orig/darmstadtium.jpg', bg=(9, 9, 14), glow=(38, 36, 56), utsnitt=(0, 0, .92, .96), plass=(600, 370, 1140, 800), gain=.85, sat=.9, tone=.6),
    '111-rontgenium':   dict(src='orig/rontgenium.jpg', bg=(12, 10, 6), glow=(52, 42, 22), utsnitt=(.02, .03, .98, .9), plass=(565, 370, 580, 800), gain=.78, sat=0, tone=.72),
    '112-copernicium':  dict(src='orig/copernicium.jpg', bg=(7, 11, 12), glow=(28, 44, 48), utsnitt=(.08, 0, .95, .98), plass=(570, 370, 860, 860), gain=1.05, sat=.95, tone=.6),
    '113-nihonium':     dict(src='orig/nihonium.jpg', bg=(13, 8, 9), glow=(54, 32, 36), utsnitt=(.24, .235, .93, .84), plass=(580, 372, 960, 760), gain=.95, sat=.8, tone=.62),
    '114-flerovium':    dict(src='orig/flerovium.jpg', bg=(8, 12, 7), glow=(32, 46, 24), utsnitt=(0, .3, .72, 1), plass=(600, 370, 1140, 800), gain=.82, sat=.8, tone=.6),
    '115-moscovium':    dict(src='orig/moscovium.jpg', bg=(12, 8, 11), glow=(48, 32, 44), utsnitt=(.04, .08, .98, .96), plass=(600, 370, 1140, 800), gain=.85, sat=.9, tone=.62),
    '116-livermorium':  dict(src='orig/livermorium.jpg', bg=(11, 9, 7), glow=(44, 36, 26), utsnitt=(.02, .1, .98, .86), plass=(600, 372, 1140, 790), gain=.9, sat=0, tone=.62),
    '117-tenness':      dict(src='orig/tenness.jpg', bg=(12, 9, 5), glow=(44, 34, 18), utsnitt=(.08, .3, 1, 1), plass=(580, 370, 1000, 830), gain=1.15, sat=1, tone=.6),
    '118-oganesson':    dict(src='orig/oganesson.jpg', bg=(8, 9, 14), glow=(32, 36, 56), utsnitt=(.08, .05, 1, .92), plass=(600, 370, 1140, 800), gain=.82, sat=.85, tone=.62),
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
    if 'top' in c:  # motivet er kuttet øverst i originalen
        A = A * smooth(*c['top'], YY[yb:ye, xb:xe])[..., None]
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

def tube(src, c, size=720, cx=565, cy=375):
    a = np.asarray(Image.open(f"{src}/{c['src']}").convert('RGB').resize((size, size), Image.LANCZOS)).astype(np.float32)
    x0, y0 = cx - size // 2, cy - size // 2; top = max(-y0, 0); a = np.clip(a[top:] * 1.06 - 8, 0, 255); y0 += top
    img = backdrop(c, cx, cy); part = img[y0:y0 + a.shape[0], x0:x0 + size]
    part[:] = 255 - (255 - part) * (1 - a / 255)
    return img

def photo(src, c):
    im = Image.open(f"{src}/{c['src']}").convert('RGB'); l, t, r, b = c['utsnitt']; cx, cy, w, h = c['plass']
    im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
    k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2; a = np.asarray(im.crop((x, y, x + w, y + h))).astype(np.float32)
    lum = (a @ np.array([.2126, .7152, .0722], np.float32))[..., None]; a = np.clip((lum + (a - lum) * c['sat']) * c['gain'], 0, 255)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = abs(xx / w * 2 - 1), abs(yy / h * 2 - 1)
    A = 1 - smooth(.9, 1, np.maximum(u, v)) if c.get('skarp') else 1 - smooth(c.get('tone', .55), 1, np.sqrt(u * u + v * v))
    if c.get('lys'): a = np.clip(a * 1.06 - c.get('svart', 10), 0, 255)
    x0, y0 = cx - w // 2, cy - h // 2; top = max(-y0, 0); a, A = a[top:, :], A[top:, :]; y0 += top
    img = backdrop(c, cx, cy); part = img[y0:y0 + a.shape[0], x0:x0 + w]; A = (A * (1 - smooth(650, 750, YY[y0:y0 + a.shape[0], x0:x0 + w])))[..., None]
    part[:] = 255 - (255 - part) * (1 - a * A / 255) if c.get('lys') else part * (1 - A) + a * A
    return img

def make(args):
    name, src, out = args
    if name == '001-hydrogen': img = sun(src)
    elif name == '008-oksygen': img = aurora(src)
    elif name in TUBES: img = tube(src, TUBES[name])
    elif name in PHOTOS: img = photo(src, PHOTOS[name])
    else:
        c = dict(SCENES[name]); c['path'] = f"{src}/{c['src']}"
        img = backdrop(c, c['pos'][0], c['pos'][1] - c['box'][1] * .52)
        img = place(img, c, c.get('floor', True))
        if 'extra' in c:
            e = dict(c, **c['extra']); e['path'] = f"{src}/{e['src']}"; e['glow'] = (12, 13, 15); img = place(img, e)
    return finish(img, f'{out}/{name}.webp')

if __name__ == '__main__':
    src, out, *ids = sys.argv[1:]
    names = [n for n in ['001-hydrogen', '008-oksygen', *SCENES, *TUBES, *PHOTOS] if not ids or n[:3] in ids or n in ids]
    with ProcessPoolExecutor(5) as ex:
        for r in ex.map(make, [(n, src, out) for n in names]): print(r, flush=True)
