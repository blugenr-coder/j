#!/usr/bin/env python3
"""#24 round-eye story faces (faces/r24_*.png + Daniel's glasses versions faces/dg_r24_*.png). Run: python3 src/faces_r24.py
SHEET=<png> also writes a contact sheet. Same style + eye geometry as faces_r14 / r18 / r21 / r22 / r23.
  r24_bored   MR. PLATT, "most boring man alive" (6, 21): heavy half-shut lids (flat tops across the eyes), pupils low, flat brows,
              a flat slightly down-turned mouth
  r24_glare   MIA glaring at the ice-cream truck (11): brows slammed down-in, eyes narrowed with the pupils hard to the side, a
              pouting pressed mouth with a pushed-out lower lip
  r24_pant    MIA "breathing like a squeaky toy" (23): eyes squeezed half, brows up-in, a small round open mouth, sweat drops,
              pink cheeks
  r24_munch   MRS. DOVE on the ledge (35), annoyed but fine: half-lidded side-eye, one brow up, a chewing lumpy mouth (cheek
              bulge), a crumb
  r24_hum     MR. PLATT painting the door brown (36), he loves it: happy closed arcs, a small contented smile, a music note
  r24_shove   DANIEL shoving Mia clear (31): brows hard down, eyes wide-intense, gritted teeth in a wide mouth
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, EC, RX, RY, RIM, S, SWEAT
from faces_r18 import eyes, bridge, TEETH
from faces_r22 import lenses_rims


def lids(d, top_frac, col=None):
    """cover the top of both eyes down to top_frac of the eye height (0 = the eye top, 1 = the centre) with skin, then an ink lid line"""
    for cx, cy in EC:
        y = cy - RY + 2 * RY * top_frac * 0.5
        d.rectangle(B(cx - RX - 3, cy - RY - 6, cx + RX + 3, y), fill=(0, 0, 0, 0))
        line(d, [(cx - RX * 0.98, y), (cx + RX * 0.98, y)], 7)


def face(name, g):
    im, d = canvas()
    if name == 'r24_bored':
        line(d, [(58, 74), (112, 76)], 6); line(d, [(144, 76), (198, 74)], 6)
        eyes(d, (0, 7), 8.0, 0, 1.0); lids(d, 1.0)
        line(d, curve((106, 206), (128, 202), (150, 208)), 6)
        if g: bridge(d)
    elif name == 'r24_glare':
        line(d, [(56, 64), (114, 84)], 8); line(d, [(142, 84), (200, 64)], 8)
        eyes(d, (9, 4), 8.0, 0, 0.95); lids(d, 0.85)
        for cx, cy in EC: d.chord(B(cx - RX, cy + RY * 0.35, cx + RX, cy + RY + 6), 0, 180, fill=(0, 0, 0, 0))
        line(d, curve((108, 206), (128, 198), (148, 206)), 6)
        d.chord(B(114, 202, 142, 220), 0, 180, fill=MOUTH); d.chord(B(114, 202, 142, 220), 0, 180, outline=INK, width=4 * S)
        if g: bridge(d)
    elif name == 'r24_pant':
        brows(d, 'inner_up')
        closed_eyes(d, 'squeeze', g)
        if g: lenses_rims(d)
        ell(d, 128, 206, 13, 15, fill=MOUTH); ell(d, 128, 212, 8, 6, fill=TONGUE); ell(d, 128, 206, 13, 15, outline=INK, width=4 * S)
        for x, y in ((40, 74), (216, 84)):
            d.polygon([(x * S, (y - 12) * S), ((x - 7) * S, (y + 4) * S), ((x + 7) * S, (y + 4) * S)], fill=SWEAT); ell(d, x, y + 6, 7, 7, fill=SWEAT)
        cheeks(im, 120); d = ImageDraw.Draw(im)
    elif name == 'r24_munch':
        line(d, [(58, 72), (112, 74)], 6); line(d, curve((144, 66), (172, 52), (200, 62)), 6)
        eyes(d, (-9, 3), 8.0, 0, 0.95); lids(d, 0.9)
        pts = [(104, 206), (114, 200), (124, 208), (134, 200), (146, 206), (154, 202)]
        line(d, pts, 6)
        ell(d, 170, 196, 12, 10, outline=INK, width=3 * S)
        ell(d, 102, 222, 4, 3, fill=(240, 226, 170, 255))
        if g: bridge(d)
    elif name == 'r24_hum':
        brows(d, 'soft')
        closed_eyes(d, 'happy', g)
        if g: lenses_rims(d)
        line(d, curve((106, 200), (128, 214), (150, 200)), 6)
        cheeks(im, 90); d = ImageDraw.Draw(im)
        ell(d, 214, 196, 8, 6, fill=INK); line(d, [(221, 196), (221, 160), (236, 168)], 5)
    elif name == 'r24_shove':
        line(d, [(54, 62), (112, 80)], 8); line(d, [(144, 80), (202, 62)], 8)
        eyes(d, (0, 0), 7.5, 1, 1.05)
        d.rounded_rectangle(B(92, 190, 164, 222), radius=10 * S, fill=TEETH, outline=INK, width=5 * S)
        line(d, [(92, 206), (164, 206)], 4)
        for x in (110, 128, 146): line(d, [(x, 192), (x, 220)], 3)
        if g: bridge(d)
    return im


NAMES = ['r24_bored', 'r24_glare', 'r24_pant', 'r24_munch', 'r24_hum', 'r24_shove']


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
    print('wrote', len(NAMES), 'r24 faces + dg_ versions')


if __name__ == '__main__':
    main()
