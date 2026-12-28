#!/usr/bin/env python3
"""#21 round-eye story faces (faces/r21_*.png + Daniel's glasses versions faces/dg_r21_*.png). Run: python3 src/faces_r21.py
SHEET=<png> also writes a contact sheet (plain row + dg_ row). Same style + eye geometry as faces_r14 / r18 / r19 / r20.
  r21_strain    PUSHING HARD (the whole town, Mia 22): brows pulled down + in, eyes squeezed half shut, teeth GRITTED (a wide
                clenched rectangle with a tooth line), a sweat drop
  r21_straint   Mia straining with wet eyes (22): inner-up brows, eyes wet (tear wells), a wobbly gritted mouth, a tear on the cheek
  r21_stern     MOM's nag face (6, 21): one brow down hard, the other flat, eyes narrowed, a flat pressed mouth
  r21_realise   DANIEL realising (26-27): brows high, eyes very wide with two highlights each, a small round "oh" mouth
  r21_squint    the FIRST SUNSHINE (32-33): eyes squeezed into happy arcs, a wide open smile, blush
  r21_awe       looking UP in awe (30-31): brows high, pupils up, a soft open mouth
  r21_shout     "STOP PUSHING!" (28): brows in + up, eyes wide, a huge open shouting mouth with teeth (determined, not scared)
  r21_sleepy    nodding off on her feet (12): lids 70 % down, brows soft, a small slack mouth
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, lenses, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, EC, RX, RY, RIM, S, SWEAT
from faces_r18 import eyes, bridge, drop, tear_well, TEAR, TEETH
from faces_r19 import lids


def gritted(d, x0, x1, y0, y1, wob=0):
    """clenched teeth: a white rounded box, a tooth seam across the middle, vertical tooth lines, an ink outline"""
    d.rounded_rectangle(B(x0, y0, x1, y1), radius=6 * S, fill=TEETH, outline=INK, width=5 * S)
    ym = (y0 + y1) / 2
    pts = [(x0 + 3, ym)] + [(x0 + (x1 - x0) * i / 8, ym + (wob if i % 2 else -wob)) for i in range(1, 8)] + [(x1 - 3, ym)]
    line(d, pts, 3)
    for i in range(1, 6):
        x = x0 + (x1 - x0) * i / 6
        line(d, [(x, y0 + 3), (x, y1 - 3)], 2)


def face(name, g):
    im, d = canvas()
    if name == 'r21_strain':
        line(d, [(56, 70), (112, 88)], 7); line(d, [(144, 88), (200, 70)], 7)       # brows hard down + in
        eyes(d, (0, 2), 8.0, 1)
        lids(d, 0.45, g)
        gritted(d, 90, 166, 182, 210)
        d.polygon([(214 * S, 44 * S), (207 * S, 60 * S), (221 * S, 60 * S)], fill=SWEAT); ell(d, 214, 62, 7, 7, fill=SWEAT)
        if g: bridge(d)
    elif name == 'r21_straint':
        brows(d, 'inner_up')
        eyes(d, (0, 4), 8.0, 2)
        lids(d, 0.25, g)
        for cx, cy in EC: tear_well(d, cx, cy)
        gritted(d, 96, 160, 186, 208, wob=2.5)
        drop(d, EC[1][0] + 10, EC[1][1] + 38, 6)
        if g: bridge(d)
    elif name == 'r21_stern':
        line(d, [(56, 72), (112, 90)], 7)                                          # her right brow slammed down
        line(d, [(146, 82), (200, 78)], 7)                                         # the other flat
        eyes(d, (0, 3), 8.5, 1)
        lids(d, 0.4, g)
        line(d, [(102, 200), (154, 198)], 6)                                       # a flat pressed mouth
        line(d, [(100, 204), (104, 200)], 4); line(d, [(152, 198), (156, 203)], 4)
        if g: bridge(d)
    elif name == 'r21_realise':
        brows(d, 'high')
        eyes(d, (0, 0), 8.0, 2, 1.12)
        ell(d, 128, 200, 13, 15, fill=MOUTH); ell(d, 128, 200, 13, 15, outline=INK, width=5 * S)
        if g: bridge(d)
    elif name == 'r21_squint':
        brows(d, 'soft')
        if g: lenses(d)
        closed_eyes(d, 'happy', g); cheeks(im, 140); d = ImageDraw.Draw(im)
        d.chord(B(86, 164, 170, 228), 10, 170, fill=MOUTH); d.rectangle(B(96, 190, 160, 197), fill=TEETH)
        d.chord(B(110, 206, 146, 228), 20, 160, fill=TONGUE)
        d.chord(B(86, 164, 170, 228), 10, 170, outline=INK, width=5 * S)
    elif name == 'r21_awe':
        brows(d, 'high')
        eyes(d, (0, -9), 8.5, 2)
        d.chord(B(108, 186, 148, 222), 0, 180, fill=MOUTH); d.chord(B(108, 186, 148, 222), 0, 180, outline=INK, width=5 * S)
        if g: bridge(d)
    elif name == 'r21_shout':
        line(d, [(56, 66), (112, 80)], 7); line(d, [(144, 80), (200, 66)], 7)
        eyes(d, (0, 0), 7.5, 1, 1.05)
        ell(d, 128, 198, 36, 30, fill=MOUTH); ell(d, 128, 198, 36, 30, outline=INK, width=5 * S)
        d.rectangle(B(100, 172, 156, 179), fill=TEETH)
        ell(d, 128, 214, 18, 9, fill=TONGUE)
        if g: bridge(d)
    elif name == 'r21_sleepy':
        brows(d, 'soft')
        eyes(d, (0, 8), 8.0, 0)
        lids(d, 0.72, g)
        ell(d, 128, 204, 9, 7, fill=MOUTH); ell(d, 128, 204, 9, 7, outline=INK, width=4 * S)
        if g: bridge(d)
    return im


NAMES = ['r21_strain', 'r21_straint', 'r21_stern', 'r21_realise', 'r21_squint', 'r21_awe', 'r21_shout', 'r21_sleepy']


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
    print('wrote', len(NAMES), 'r21 faces + dg_ versions')


if __name__ == '__main__':
    main()
