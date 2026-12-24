#!/usr/bin/env python3
"""#16 round-eye story faces (faces/r16_*.png + Daniel's glasses versions faces/dg_r16_*.png).  Run: python3 src/faces_r16.py

Same style / eye geometry as src/faces_r14.py (round white eyes 75 x 66, a 6 px rim, centred (85.5, 120) / (169.5, 120)).
  r16_angry       Daniel angry ("I thought he let go"): brows slammed down-in, small pupils, a hard frown
  r16_determined  Daniel determined (the run): brows low and flat-in, pupils fixed forward, a set straight mouth, jaw tight
  r16_wobble      Mia's chin wobbling (14): brows up-in, big wet eyes (highlights + a tear welling), a trembling lip, chin dimple
  r16_embarrassed Mr. Fenn (33): eyes sliding aside, brows up, a big blush, a sheepish wavy smile, a sweat drop
  r16_huh         Leo just thawed ("Did I miss midnight?"): one brow up, pupils small, a little sideways 'o'
  r16_blink       a blink (eyes closed, soft mouth): in the dg_ version the closed lids sit inside his lenses
  r16_squint      Daniel WITHOUT his glasses (27, 34): narrowed eyes, small blurry pupils, brows pinched (no dg_ version)
  r16_wail        Mia crying hard (15): eyes squeezed, brows up-in, a wide open crying mouth, two tear streams
Brows drawn on every face (cast14.js erases them only for Dad's burnt variant, not used in #16).
"""
import os
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, lenses, open_eyes, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, SWEAT, EC, RX, RY, RIM, S

TEAR = (122, 186, 255, 255)


def bridge(d):
    line(d, curve((EC[0][0] + RX - 3, 116), (127.5, 109), (EC[1][0] - RX + 3, 116)), 6)


def face(name, g):
    im, d = canvas()
    if name == 'r16_angry':
        line(d, [(52, 66), (112, 88)], 8); line(d, [(144, 88), (204, 66)], 8)
        open_eyes(d, (0, 3), 7.5)
        line(d, curve((96, 206), (128, 180), (160, 206)), 7)
    elif name == 'r16_determined':
        line(d, [(54, 74), (112, 84)], 8); line(d, [(144, 84), (202, 74)], 8)
        open_eyes(d, (0, 1), 9.0, hi=True)
        line(d, [(106, 196), (150, 194)], 7); line(d, [(100, 192), (106, 196)], 4); line(d, [(150, 194), (156, 190)], 4)
    elif name == 'r16_wobble':
        brows(d, 'inner_up'); open_eyes(d, (0, 4), 10.5, hi=True)
        for cx, cy in EC:   # the tear welling on the lower lid
            ell(d, cx + 10, cy + RY - 6, 6, 5, fill=TEAR)
        line(d, [(104, 200), (112, 194), (120, 200), (128, 194), (136, 200), (144, 194), (152, 200)], 5)
        line(d, curve((120, 222), (128, 228), (136, 222)), 3)
    elif name == 'r16_embarrassed':
        brows(d, 'high'); open_eyes(d, (-14, 4), 8.5)
        cheeks(im, 165, (236, 96, 106)); d = ImageDraw.Draw(im)
        for cx in (58, 198):
            for k in range(3): line(d, [(cx - 12 + k * 9, 172), (cx - 6 + k * 9, 162)], 3, fill=(200, 70, 80, 255))
        line(d, [(100, 192), (110, 186), (120, 192), (130, 186), (140, 192), (150, 186)], 5)
        d.polygon([(214 * S, 46 * S), (207 * S, 62 * S), (221 * S, 62 * S)], fill=SWEAT); ell(d, 214, 64, 7.5, 7.5, fill=SWEAT)
    elif name == 'r16_huh':
        line(d, curve((52, 66), (82, 44), (112, 58)), 6); line(d, [(144, 70), (202, 72)], 6)
        open_eyes(d, (3, 0), 6.0)
        ell(d, 140, 194, 10, 12, fill=MOUTH); ell(d, 140, 194, 10, 12, outline=INK, width=4 * S)
    elif name == 'r16_blink':
        brows(d, 'soft')
        if g: lenses(d)
        for cx, cy in EC:
            w = 22 if not g else 15
            line(d, curve((cx - w, cy), (cx, cy + 7), (cx + w, cy)), 7 if not g else 6)
        line(d, curve((108, 186), (128, 196), (148, 186)), 6)
    elif name == 'r16_squint':
        line(d, [(58, 80), (110, 90)], 7); line(d, [(146, 90), (198, 80)], 7)
        for cx, cy in EC:
            ell(d, cx, cy + 4, RX - 6, 14, fill=INK); ell(d, cx, cy + 4, RX - 12, 9, fill=WHITE); ell(d, cx, cy + 4, 7, 7, fill=INK)
        line(d, [(108, 196), (118, 192), (128, 196), (138, 192), (148, 196)], 5)
    elif name == 'r16_wail':
        brows(d, 'inner_up')
        if g: lenses(d)
        closed_eyes(d, 'squeeze', g); d = ImageDraw.Draw(im)
        d.chord(B(90, 168, 166, 236), 180, 360, fill=MOUTH); d.rectangle(B(90, 201, 166, 214), fill=MOUTH)
        d.chord(B(104, 196, 152, 226), 0, 180, fill=TONGUE)
        d.rounded_rectangle(B(90, 176, 166, 220), radius=20 * S, outline=INK, width=5 * S)
        for cx, cy in EC:
            for side in (-1, 1):
                line(d, [(cx + side * 16, cy + 16), (cx + side * 20, cy + 50), (cx + side * 18, cy + 82)], 6, fill=TEAR)
    if g and name in ('r16_angry', 'r16_determined', 'r16_wobble', 'r16_embarrassed', 'r16_huh'):
        bridge(d)
    return im


NAMES = ['r16_angry', 'r16_determined', 'r16_wobble', 'r16_embarrassed', 'r16_huh', 'r16_blink', 'r16_squint', 'r16_wail']


def main():
    for n in NAMES:
        save(face(n, False), n)
        if n != 'r16_squint': save(face(n, True), 'dg_' + n)
    print('wrote', len(NAMES), 'r16 faces + dg_ versions')


if __name__ == '__main__':
    main()
