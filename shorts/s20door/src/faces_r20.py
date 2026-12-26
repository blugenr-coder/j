#!/usr/bin/env python3
"""#20 round-eye story faces (faces/r20_*.png + Daniel's glasses versions faces/dg_r20_*.png). Run: python3 src/faces_r20.py
SHEET=<png> also writes a contact sheet (plain row + dg_ row). Same style + eye geometry as faces_r14 / r18 / r19 (their helpers).
  r20_smirk     KYLE's smirk (10, 13): one brow up (his left = viewer's right), half-lidded eyes looking aside, a lopsided
                one-corner smile with a dimple
  r20_sheepish  DANIEL's sheepish grin (35, tugging the crop top down): brows inner-up, happy closed arcs, a wide wobbly closed
                grin, blush + a sweat drop
  r20_amazed    KYLE amazed (the grow, 32-33): huge eyes with two highlights each, brows high, an open smiling "whoa" mouth
  r20_friendly  KYLE friendly (36, the thermos): soft brows, relaxed open eyes with a highlight, a warm closed smile, light blush
  r20_yell      KYLE yelling "THE FIFTH ONE DIDN'T FIT!" (29-30): brows pulled in + up, wide eyes, a huge open yelling mouth
  r20_sad       DANIEL sad (13-15, the forehead door): brows inner-up, eyes glistening (a tear well), a small wobbly frown
  r20_snore     a BRICK kid asleep standing in the wall (7): eyes shut, a big open snoring O mouth
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, lenses, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, EC, RX, RY, RIM, S, SWEAT
from faces_r18 import eyes, bridge, drop, tear_well, TEAR, TEETH
from faces_r19 import lids


def face(name, g):
    im, d = canvas()
    if name == 'r20_smirk':
        line(d, [(58, 78), (110, 76)], 6)                               # his right brow flat
        line(d, curve((146, 70), (172, 52), (200, 62)), 6)              # the other one cocked up
        eyes(d, (10, 4), 8.5, 1)
        lids(d, 0.36, g)
        line(d, curve((102, 202), (134, 208), (162, 190)), 5)           # the lopsided smile up to his left
        ell(d, 168, 192, 3.2, 3.2, fill=INK)                            # the dimple
        if g: bridge(d)
    elif name == 'r20_sheepish':
        brows(d, 'inner_up')
        if g: lenses(d)
        closed_eyes(d, 'happy', g); cheeks(im, 150); d = ImageDraw.Draw(im)
        d.chord(B(88, 160, 168, 220), 15, 165, fill=MOUTH); d.rectangle(B(98, 188, 158, 196), fill=TEETH)   # a wide awkward grin, teeth
        d.chord(B(88, 160, 168, 220), 15, 165, outline=INK, width=5 * S)
        d.polygon([(212 * S, 46 * S), (205 * S, 62 * S), (219 * S, 62 * S)], fill=SWEAT); ell(d, 212, 64, 7, 7, fill=SWEAT)
    elif name == 'r20_amazed':
        brows(d, 'high')
        eyes(d, (0, -2), 10.0, 2, 1.08)
        d.chord(B(100, 172, 156, 226), 0, 180, fill=MOUTH); d.chord(B(112, 198, 144, 224), 0, 180, fill=TONGUE)
        d.rectangle(B(104, 197, 152, 203), fill=TEETH)
        d.chord(B(100, 172, 156, 226), 0, 180, outline=INK, width=5 * S)
        if g: bridge(d)
    elif name == 'r20_friendly':
        brows(d, 'soft')
        eyes(d, (0, 2), 9.0, 1)
        cheeks(im, 90); d = ImageDraw.Draw(im)
        line(d, curve((98, 190), (128, 214), (158, 190)), 6)
        if g: bridge(d)
    elif name == 'r20_yell':
        line(d, [(56, 64), (112, 82)], 7); line(d, [(144, 82), (200, 64)], 7)
        eyes(d, (0, 0), 7.0, 1, 1.05)
        ell(d, 128, 196, 34, 30, fill=MOUTH); ell(d, 128, 196, 34, 30, outline=INK, width=5 * S)
        d.rectangle(B(102, 170, 154, 177), fill=TEETH)
        ell(d, 128, 212, 18, 9, fill=TONGUE)
        if g: bridge(d)
    elif name == 'r20_sad':
        brows(d, 'inner_up')
        eyes(d, (0, 6), 8.0, 2)
        for cx, cy in EC: tear_well(d, cx, cy)
        line(d, [(108, 206), (116, 200), (124, 204), (132, 199), (140, 204), (148, 206)], 5)
        if g: bridge(d)
    elif name == 'r20_snore':
        brows(d, 'soft')
        if g: lenses(d)
        closed_eyes(d, 'soft', g); d = ImageDraw.Draw(im)
        ell(d, 128, 198, 16, 18, fill=MOUTH); ell(d, 128, 198, 16, 18, outline=INK, width=5 * S)
        ell(d, 128, 208, 9, 5, fill=TONGUE)
    return im


NAMES = ['r20_smirk', 'r20_sheepish', 'r20_amazed', 'r20_friendly', 'r20_yell', 'r20_sad', 'r20_snore']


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
    print('wrote', len(NAMES), 'r20 faces + dg_ versions')


if __name__ == '__main__':
    main()
