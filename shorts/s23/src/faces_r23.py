#!/usr/bin/env python3
"""#23 round-eye story faces (faces/r23_*.png + Daniel's glasses versions faces/dg_r23_*.png). Run: python3 src/faces_r23.py
SHEET=<png> also writes a contact sheet. Same style + eye geometry as faces_r14 / r18 / r21 / r22.
  r23_squeeze  DANIEL "Everything in me screams don't turn." (22): eyes squeezed shut (> <), brows pulled down hard in the middle,
               lips pressed into a tight wavy line (bracing), a sweat drop
  r23_twitch   MIA's head twitch at her name (5): one eye wide, the other half shut (a wink-twitch), brows lopsided, a tiny
               startled 'o' mouth
  r23_stiff    the ROBOT WALK (3): eyes wide straight ahead (pupils centred, small), flat straight brows, mouth a flat line
  r23_cheer    the ROOFTOP CHEER "GOT IT!" (24-25): happy closed arcs, a huge open shouting smile, brows up
  r23_gasp     "Mia! Zoe! Mr. Pike! All alive." (33) / the nest joy: eyes huge with two highlights, brows high, an open
               delighted 'O' smile, blush
  r23_point    "Me." (17): determined: brows down-in, eyes narrowed a little looking ahead, a firm small mouth, chin set
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, lenses, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, EC, RX, RY, RIM, S, SWEAT
from faces_r18 import eyes, bridge, drop, tear_well, TEAR, TEETH
from faces_r22 import lenses_rims


def face(name, g):
    im, d = canvas()
    if name == 'r23_squeeze':
        line(d, [(54, 64), (112, 82)], 7); line(d, [(144, 82), (202, 64)], 7)
        closed_eyes(d, 'squeeze', g)
        if g: lenses_rims(d)
        pts = [(96 + 64 * i / 8, 204 + (3 if i % 2 else -3)) for i in range(9)]
        line(d, pts, 6)
        d.polygon([(214 * S, 70 * S), (207 * S, 86 * S), (221 * S, 86 * S)], fill=SWEAT); ell(d, 214, 88, 7, 7, fill=SWEAT)
    elif name == 'r23_twitch':
        line(d, curve((54, 66), (84, 46), (114, 62)), 6); line(d, [(142, 78), (202, 72)], 6)
        (lx, ly), (rx, ry) = EC
        ell(d, lx, ly, RX * 1.12, RY * 1.12, fill=INK); ell(d, lx, ly, RX * 1.12 - RIM, RY * 1.12 - RIM, fill=WHITE); ell(d, lx, ly, 8, 8, fill=INK); ell(d, lx - 4, ly - 5, 3, 3, fill=WHITE)
        d.chord(B(rx - RX, ry - RY, rx + RX, ry + RY), 0, 180, fill=INK)
        d.chord(B(rx - RX + RIM, ry - RY + RIM, rx + RX - RIM, ry + RY - RIM), 0, 180, fill=WHITE)
        ell(d, rx, ry + 10, 7, 6, fill=INK)
        line(d, curve((rx - RX - 2, ry + 2), (rx, ry - 6), (rx + RX + 2, ry + 2)), 7)
        ell(d, 132, 204, 9, 10, fill=MOUTH); ell(d, 132, 204, 9, 10, outline=INK, width=4 * S)
        if g: bridge(d)
    elif name == 'r23_stiff':
        line(d, [(56, 66), (112, 66)], 6); line(d, [(144, 66), (200, 66)], 6)
        eyes(d, (0, 0), 6.0, 1, 1.05)
        line(d, [(104, 204), (152, 204)], 6)
        if g: bridge(d)
    elif name == 'r23_cheer':
        brows(d, 'high')
        closed_eyes(d, 'happy', g)
        if g: lenses_rims(d)
        d.chord(B(78, 156, 178, 236), 0, 180, fill=MOUTH); d.rectangle(B(90, 196, 166, 203), fill=TEETH)
        d.chord(B(106, 206, 150, 234), 20, 160, fill=TONGUE)
        d.chord(B(78, 156, 178, 236), 0, 180, outline=INK, width=5 * S)
        cheeks(im, 100); d = ImageDraw.Draw(im)
    elif name == 'r23_gasp':
        brows(d, 'high')
        eyes(d, (0, -2), 8.5, 2, 1.15)
        d.chord(B(100, 176, 156, 232), 0, 180, fill=MOUTH); d.chord(B(110, 206, 146, 230), 20, 160, fill=TONGUE)
        d.chord(B(100, 176, 156, 232), 0, 180, outline=INK, width=5 * S)
        cheeks(im, 110); d = ImageDraw.Draw(im)
        if g: bridge(d)
    elif name == 'r23_point':
        line(d, [(56, 64), (112, 76)], 7); line(d, [(144, 76), (200, 64)], 7)
        eyes(d, (0, 2), 8.5, 1, 0.92)
        for cx, cy in EC: d.chord(B(cx - RX * 0.95, cy - RY * 0.95, cx + RX * 0.95, cy - RY * 0.2), 180, 360, fill=(0, 0, 0, 0))
        line(d, curve((110, 204), (128, 200), (146, 204)), 6)
        if g: bridge(d)
    return im


NAMES = ['r23_squeeze', 'r23_twitch', 'r23_stiff', 'r23_cheer', 'r23_gasp', 'r23_point']


def main():
    for n in NAMES:
        save(face(n, False), n); save(face(n, True), 'dg_' + n)
    out = os.environ.get('SHEET')
    if out:
        W = Image.new('RGB', (192 * len(NAMES), 384), (232, 196, 160))
        for i, n in enumerate(NAMES):
            for j, pre in enumerate(('', 'dg_')):
                f = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'faces', pre + n + '.png')).convert('RGBA').resize((192, 192))
                W.paste(f, (192 * i, 192 * j), f)
        W.save(out)
    print('wrote', len(NAMES), 'r23 faces + dg_ versions')


if __name__ == '__main__':
    main()
