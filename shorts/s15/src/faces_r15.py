#!/usr/bin/env python3
"""#15 round-eye story faces (faces/r_*.png + Daniel's glasses versions faces/dg_r_*.png).  Run: python3 src/faces_r15.py

Same style / eye geometry as src/faces_r14.py (its drawing helpers are imported). Daniel's dg_ versions keep his lenses.

  r_crack       THE VOICE CRACK (line 34): one brow shot up, the other down, eyes wide with small pupils, the mouth an open
                lopsided wobble (mid-word, the voice breaking), a tiny blush of embarrassment
  r_determined  "My turn." (31-33): brows pulled down hard toward the nose, pupils a little up, the mouth a firm flat line
  r_countup     counting the drops with his face up in the rain (32-35): eyes squeezed half (drops in the face), brows
                inner-up, the mouth a small round 'o' (saying the number), raindrops on the cheeks
  r_laugh_tear  Mia cries, then laughs (38): the laugh (happy closed arcs, open D mouth) with tears running down both cheeks
  r_soft_cry    Mia crying quietly at 23 (eyes half shut, looking down, a tear, the mouth a small sad wobble)
"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from faces_r14 import canvas, B, ell, line, curve, lenses, open_eyes, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, SWEAT, EC, RX, RY, RIM

TEAR = (110, 180, 255, 235)


def bridge(d):
    line(d, curve((EC[0][0] + RX - 3, 116), (127.5, 109), (EC[1][0] - RX + 3, 116)), 6)


def tear(d, x, y, l=26):
    d.polygon([(x * S_ - 5 * S_, y * S_), (x * S_ + 5 * S_, y * S_), (x * S_, (y - 9) * S_)], fill=TEAR)
    d.rounded_rectangle(B(x - 5, y, x + 5, y + l), radius=5 * S_, fill=TEAR)
    ell(d, x, y + l, 7, 7, fill=TEAR)


from faces_r14 import S as S_


def half_eyes(d, g, look=(0, 4)):
    """half-shut eyes: the upper lid line across, a pupil peeking under it"""
    for cx, cy in EC:
        ell(d, cx, cy, RX, RY, fill=INK); ell(d, cx, cy, RX - RIM, RY - RIM, fill=WHITE)
        ell(d, cx + look[0], cy + look[1] + 6, 8.5, 8.5, fill=INK)
        line(d, curve((cx - RX + 7, cy - 2), (cx, cy - 7), (cx + RX - 7, cy - 2)), 8)   # the heavy upper lid


def face(name, g):
    im, d = canvas()
    if name == 'r_crack':
        line(d, curve((54, 62), (84, 40), (114, 58)), 6); line(d, [(144, 74), (200, 70)], 6)
        open_eyes(d, (0, 0), 6.0)
        cheeks(im, 90); d = ImageDraw.Draw(im)
        pts = [(104, 196), (114, 186), (128, 190), (142, 184), (154, 194), (148, 210), (134, 216), (118, 214), (106, 206)]
        d.polygon([(x * S_, y * S_) for x, y in pts], fill=MOUTH)
        line(d, pts + [pts[0]], 5)
        if g: bridge(d)
    elif name == 'r_determined':
        line(d, [(54, 64), (112, 84)], 8); line(d, [(144, 84), (202, 64)], 8)
        open_eyes(d, (0, -3), 9.5)
        line(d, [(106, 196), (150, 194)], 6)
        if g: bridge(d)
    elif name == 'r_countup':
        brows(d, 'inner_up')
        if g: lenses(d)
        for j, (cx, cy) in enumerate(EC):   # squinting up into the rain: lower lids pushed up, pupils up
            if not g: ell(d, cx, cy, RX, RY, fill=INK); ell(d, cx, cy, RX - RIM, RY - RIM, fill=WHITE)
            ell(d, cx, cy - 10, 7.5, 7.5, fill=INK)
            line(d, curve((cx - RX + 10, cy + 10), (cx, cy + 2), (cx + RX - 10, cy + 10)), 6)
        ell(d, 128, 198, 11, 13, fill=MOUTH); ell(d, 128, 198, 11, 13, outline=INK, width=5 * S_)
        for x, y in ((50, 168), (206, 176), (70, 196)):
            ell(d, x, y, 5, 6, fill=SWEAT)
    elif name == 'r_laugh_tear':
        brows(d, 'high')
        if g: lenses(d)
        closed_eyes(d, 'happy', g); cheeks(im, 120); d = ImageDraw.Draw(im)
        d.chord(B(88, 158, 168, 226), 0, 180, fill=MOUTH); d.chord(B(106, 194, 150, 224), 0, 180, fill=TONGUE)
        d.chord(B(88, 158, 168, 226), 0, 180, outline=INK, width=5 * S_)
        tear(d, 58, 140, 30); tear(d, 198, 140, 30)
    elif name == 'r_soft_cry':
        brows(d, 'inner_up')
        half_eyes(d, g, (0, 6))
        line(d, [(110, 204), (118, 198), (128, 202), (138, 198), (146, 204)], 5)
        tear(d, 66, 146, 22)
        if g: bridge(d)
    return im


NAMES = ['r_crack', 'r_determined', 'r_countup', 'r_laugh_tear', 'r_soft_cry']


def main():
    for n in NAMES:
        save(face(n, False), n); save(face(n, True), 'dg_' + n)
    print('wrote', len(NAMES), 'r15 faces + dg_ versions')


if __name__ == '__main__':
    main()
