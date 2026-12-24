#!/usr/bin/env python3
"""#14 round-eye story faces (faces/r_*.png + Daniel's glasses versions faces/dg_r_*.png).  Run: python3 src/faces_r14.py

Same style and eye geometry as src/faces_r12.py (round white eyes 75 x 66, a 6 px #141414 rim, centred at (85.5, 120) /
(169.5, 120)). Faces with CLOSED / SQUEEZED eyes get, in their dg_ version, Daniel's two white lenses + the bridge drawn
first and the eye marks drawn inside them (his glasses never come off).

  r_laugh     Mia laughing ("Mia thinks it's hilarious"): happy closed arcs, brows high, a big open D mouth + tongue, blush
  r_spicy     "the spiciest soup in the world": eyes squeezed > <, brows inner-up, red cheeks, mouth open, tongue out, sweat
  r_sneeze    the sneeze: eyes squeezed shut, brows pulled in, mouth wide open "ah-CHOO"
  r_kiss      the goodnight kiss (Dad): eyes softly closed, a puckered mouth
  r_chew      eating warm bread: happy closed arcs, puffed cheeks, a small wavy mouth
  r_scared    Daniel scared (bed empty / the climb): brows inner-up, small pupils, a wobbly open mouth
  r_proud     a sheepish proud grin (the end, no eyebrows): happy eyes with highlights, a lopsided closed grin
Brows are drawn on every face here: cast14.js erases them for the brow-less variants (Dad always, Daniel at the end).
"""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'faces')
S = 4
INK = (20, 20, 20, 255)
WHITE = (255, 255, 255, 255)
MOUTH = (60, 14, 18, 255)
TONGUE = (196, 64, 72, 255)
BLUSH = (236, 120, 120, 110)
SWEAT = (122, 186, 255, 255)
EC = [(85.5, 120.0), (169.5, 120.0)]
RX, RY, RIM = 37.5, 33.0, 6.0


def canvas():
    im = Image.new('RGBA', (256 * S, 256 * S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def B(*v): return [x * S for x in v]


def ell(d, cx, cy, rx, ry, **k): d.ellipse(B(cx - rx, cy - ry, cx + rx, cy + ry), **k)


def line(d, pts, w=6, fill=INK):
    d.line([(x * S, y * S) for x, y in pts], fill=fill, width=int(w * S), joint='curve')
    for x, y in (pts[0], pts[-1]): ell(d, x, y, w / 2, w / 2, fill=fill)


def curve(p0, p1, p2, n=18):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / (n - 1) for i in range(n)]]


def lenses(d):
    """Daniel's glasses: two white lenses with the rim + the bridge (the same as the round faces' eyes + faces_glasses bridge)"""
    for cx, cy in EC:
        ell(d, cx, cy, RX, RY, fill=INK); ell(d, cx, cy, RX - RIM, RY - RIM, fill=WHITE)
    line(d, curve((EC[0][0] + RX - 3, 116), (127.5, 109), (EC[1][0] - RX + 3, 116)), 6)


def open_eyes(d, pupil=(0, 0), pr=9.0, hi=False):
    for cx, cy in EC:
        ell(d, cx, cy, RX, RY, fill=INK); ell(d, cx, cy, RX - RIM, RY - RIM, fill=WHITE)
        ell(d, cx + pupil[0], cy + pupil[1], pr, pr, fill=INK)
        if hi: ell(d, cx + pupil[0] - pr * 0.35, cy + pupil[1] - pr * 0.4, pr * 0.32, pr * 0.32, fill=WHITE)


def closed_eyes(d, kind, g):
    """kind: 'happy' (upward arcs ^), 'soft' (downward arcs, asleep / a kiss), 'squeeze' (> <). g: inside Daniel's lenses (smaller)"""
    k = 0.62 if g else 1.0
    for j, (cx, cy) in enumerate(EC):
        w, h = 24 * k, 12 * k
        if kind == 'happy': line(d, curve((cx - w, cy + h * 0.6), (cx, cy - h * 1.6), (cx + w, cy + h * 0.6)), 7 if not g else 6)
        elif kind == 'soft': line(d, curve((cx - w, cy - h * 0.2), (cx, cy + h * 1.2), (cx + w, cy - h * 0.2)), 7 if not g else 6)
        else:   # squeeze: > on the left eye, < on the right
            s = 1 if j == 0 else -1
            line(d, [(cx - s * w * 0.9, cy - h * 1.1), (cx + s * w * 0.7, cy), (cx - s * w * 0.9, cy + h * 1.1)], 7 if not g else 6)


def brows(d, kind):
    if kind == 'high':
        line(d, curve((54, 70), (84, 52), (114, 66)), 6); line(d, curve((142, 66), (172, 52), (202, 70)), 6)
    elif kind == 'inner_up':
        line(d, [(56, 76), (112, 62)], 6); line(d, [(144, 62), (200, 76)], 6)
    elif kind == 'pinch':     # pulled in hard (the sneeze)
        line(d, [(58, 66), (110, 80)], 7); line(d, [(146, 80), (198, 66)], 7)
    elif kind == 'soft':
        line(d, curve((58, 74), (84, 64), (110, 72)), 5); line(d, curve((146, 72), (172, 64), (198, 74)), 5)


def cheeks(im, alpha=110, col=(236, 120, 120)):
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for cx in (58, 198): ell(d, cx, 168, 20, 12, fill=col + (alpha,))
    im.alpha_composite(lay)


def save(im, name):
    im.resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, name + '.png'))


def face(name, g):
    im, d = canvas()
    if name == 'r_laugh':
        brows(d, 'high')
        if g: lenses(d)
        closed_eyes(d, 'happy', g); cheeks(im, 120); d = ImageDraw.Draw(im)
        d.chord(B(88, 158, 168, 226), 0, 180, fill=MOUTH); d.chord(B(106, 194, 150, 224), 0, 180, fill=TONGUE)
        d.chord(B(88, 158, 168, 226), 0, 180, outline=INK, width=5 * S)
    elif name == 'r_spicy':
        brows(d, 'inner_up')
        if g: lenses(d)
        closed_eyes(d, 'squeeze', g); cheeks(im, 170, (230, 70, 60)); d = ImageDraw.Draw(im)
        ell(d, 128, 196, 22, 15, fill=MOUTH); ell(d, 128, 196, 22, 15, outline=INK, width=5 * S)
        d.rounded_rectangle(B(116, 198, 140, 232), radius=11 * S, fill=TONGUE, outline=INK, width=4 * S)
        line(d, [(128, 204), (128, 222)], 3, fill=(150, 40, 50, 255))
        for x, y in ((214, 70), (40, 84)):
            d.polygon([((x) * S, (y - 12) * S), ((x - 6) * S, (y + 2) * S), ((x + 6) * S, (y + 2) * S)], fill=SWEAT); ell(d, x, y + 3, 6.5, 6.5, fill=SWEAT)
    elif name == 'r_sneeze':
        brows(d, 'pinch')
        if g: lenses(d)
        closed_eyes(d, 'squeeze', g); d = ImageDraw.Draw(im)
        ell(d, 128, 194, 20, 22, fill=MOUTH); ell(d, 128, 194, 20, 22, outline=INK, width=5 * S)
        line(d, [(116, 158), (122, 162)], 4); line(d, [(140, 158), (134, 162)], 4)   # the nose scrunch
    elif name == 'r_kiss':
        brows(d, 'soft')
        if g: lenses(d)
        closed_eyes(d, 'soft', g); d = ImageDraw.Draw(im)
        line(d, curve((118, 182), (132, 186), (122, 192)), 5); line(d, curve((122, 192), (134, 198), (120, 204)), 5)
    elif name == 'r_chew':
        brows(d, 'soft')
        if g: lenses(d)
        closed_eyes(d, 'happy', g); cheeks(im, 90)
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
        for cx in (96, 160): dl.arc(B(cx - 20, 168, cx + 20, 206), 100 if cx < 128 else -100, 260 if cx < 128 else 80, fill=(20, 20, 20, 140), width=4 * S)
        im.alpha_composite(lay); d = ImageDraw.Draw(im)
        line(d, [(112, 192), (120, 188), (128, 192), (136, 188), (144, 192)], 5)
    elif name == 'r_scared':
        brows(d, 'inner_up'); open_eyes(d, (0, -2), 6.5)
        line(d, [(108, 200), (116, 194), (124, 200), (132, 194), (140, 200), (148, 194)], 5)
        d.polygon([(208 * S, 52 * S), (202 * S, 66 * S), (214 * S, 66 * S)], fill=SWEAT); ell(d, 208, 68, 6.5, 6.5, fill=SWEAT)
    elif name == 'r_proud':
        brows(d, 'high'); open_eyes(d, (0, 1), 9.5, hi=True)
        d.chord(B(100, 168, 162, 206), 10, 170, fill=MOUTH); d.chord(B(100, 168, 162, 206), 10, 170, outline=INK, width=5 * S)
        line(d, [(102, 180), (162, 176)], 5)
    if g and name in ('r_scared', 'r_proud'):   # round open eyes = his lenses: add the bridge
        line(d, curve((EC[0][0] + RX - 3, 116), (127.5, 109), (EC[1][0] - RX + 3, 116)), 6)
    return im


NAMES = ['r_laugh', 'r_spicy', 'r_sneeze', 'r_kiss', 'r_chew', 'r_scared', 'r_proud']


def main():
    for n in NAMES:
        save(face(n, False), n); save(face(n, True), 'dg_' + n)
    print('wrote', len(NAMES), 'r14 faces + dg_ versions')


if __name__ == '__main__':
    main()
