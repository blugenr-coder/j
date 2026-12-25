#!/usr/bin/env python3
"""#17 round-eye story faces (faces/r17_*.png + Daniel's glasses versions faces/dg_r17_*.png). Run: python3 src/faces_r17.py

Same style + eye geometry as src/faces_r14.py (imports its drawing helpers). Closed / squeezed eyes get Daniel's two white lenses
first in the dg_ version (his glasses never come off).
  r17_hic      Mia's HICCUP: brows shot up, eyes wide with tiny pupils, a small round surprised 'o' mouth
  r17_giggle   Mia giggling behind her hands: happy squeezed arcs, brows high, blush, a small closed smile with a tooth gap
  r17_puff     holding her breath: eyes wide, brows pinched up, the mouth a pressed line, the cheeks blown round (shading arcs)
  r17_burst    the burst HIC!: eyes squeezed > <, brows pinched, the mouth a big open round 'O'
  r17_whisper  Daniel whispering / shushing: eyes alert to one side, brows level, a small sideways 'o' mouth
  r17_relief   relieved: eyes softly closed, brows high + soft, a wide relieved smile
  r17_huge     the BIG SCARE (the ear in her face) / fingers brushing his glasses: huge eyes, pin pupils, brows way up, a tiny
               trembling mouth
  r17_sneeze   the mailman's pre-sneeze 'ah-ah-': eyes half shut, brows up, mouth open, nostrils flared
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, lenses, open_eyes, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, EC, RX, RY, RIM

PINK = (240, 150, 160, 255)


def bridge(d):
    line(d, curve((EC[0][0] + RX - 3, 116), (127.5, 109), (EC[1][0] - RX + 3, 116)), 6)


def big_eyes(d, sc=1.15, pr=4.5, up=0):
    for cx, cy in EC:
        ell(d, cx, cy - up, RX * sc, RY * sc, fill=INK); ell(d, cx, cy - up, RX * sc - RIM, RY * sc - RIM, fill=WHITE)
        ell(d, cx, cy - up, pr, pr, fill=INK)


def face(name, g):
    im, d = canvas()
    if name == 'r17_hic':
        brows(d, 'high'); open_eyes(d, (0, -1), 5.5)
        ell(d, 128, 192, 11, 13, fill=MOUTH); ell(d, 128, 192, 11, 13, outline=INK, width=5 * 4)
        if g: bridge(d)
    elif name == 'r17_giggle':
        brows(d, 'high')
        if g: lenses(d)
        closed_eyes(d, 'happy', g); cheeks(im, 140); d = ImageDraw.Draw(im)
        d.chord(B(104, 172, 152, 204), 0, 180, fill=MOUTH); d.chord(B(104, 172, 152, 204), 0, 180, outline=INK, width=5 * 4)
        d.rectangle(B(119, 189, 137, 195), fill=WHITE)
    elif name == 'r17_puff':
        brows(d, 'inner_up'); open_eyes(d, (0, 0), 7.0)
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
        for cx in (84, 172):
            ell(dl, cx, 186, 34, 28, fill=(255, 140, 140, 70))
            dl.arc(B(cx - 34, 158, cx + 34, 214), 200 if cx < 128 else -20, 330 if cx < 128 else 120, fill=(30, 20, 20, 150), width=4 * 4)
        im.alpha_composite(lay); d = ImageDraw.Draw(im)
        line(d, [(116, 194), (140, 194)], 6)
        if g: bridge(d)
    elif name == 'r17_burst':
        brows(d, 'pinch')
        if g: lenses(d)
        closed_eyes(d, 'squeeze', g); d = ImageDraw.Draw(im)
        ell(d, 128, 192, 26, 28, fill=MOUTH); ell(d, 128, 204, 15, 9, fill=TONGUE); ell(d, 128, 192, 26, 28, outline=INK, width=5 * 4)
    elif name == 'r17_whisper':
        brows(d, 'soft'); open_eyes(d, (-11, 0), 9.0, hi=True)
        ell(d, 114, 194, 13, 10, fill=MOUTH); ell(d, 114, 194, 13, 10, outline=INK, width=4 * 4)
        if g: bridge(d)
    elif name == 'r17_relief':
        brows(d, 'high')
        if g: lenses(d)
        closed_eyes(d, 'soft', g); d = ImageDraw.Draw(im)
        line(d, curve((96, 180), (128, 212), (160, 180)), 6)
        line(d, [(92, 176), (98, 184)], 4); line(d, [(164, 176), (158, 184)], 4)
    elif name == 'r17_huge':
        line(d, curve((50, 58), (84, 36), (118, 54)), 6); line(d, curve((138, 54), (172, 36), (206, 58)), 6)
        big_eyes(d, 1.18, 4.0, 2)
        line(d, [(114, 202), (120, 198), (128, 202), (136, 198), (142, 202)], 4)
        if g: bridge(d)
    elif name == 'r17_sneeze':
        brows(d, 'high')
        for cx, cy in EC:   # half-shut lids: the upper half of each eye covered by a heavy lid line
            ell(d, cx, cy, RX, RY, fill=INK); ell(d, cx, cy, RX - RIM, RY - RIM, fill=WHITE); ell(d, cx, cy + 6, 7, 7, fill=INK)
            d.rectangle(B(cx - RX, cy - RY, cx + RX, cy - 2), fill=(0, 0, 0, 0))
            line(d, [(cx - RX + 4, cy - 2), (cx + RX - 4, cy - 2)], 7)
        ell(d, 128, 192, 18, 16, fill=MOUTH); ell(d, 128, 192, 18, 16, outline=INK, width=5 * 4)
        ell(d, 118, 160, 4, 3, fill=INK); ell(d, 138, 160, 4, 3, fill=INK)
        if g: bridge(d)
    return im


NAMES = ['r17_hic', 'r17_giggle', 'r17_puff', 'r17_burst', 'r17_whisper', 'r17_relief', 'r17_huge', 'r17_sneeze']


def main():
    for n in NAMES:
        save(face(n, False), n); save(face(n, True), 'dg_' + n)
    # a contact sheet to look at (scratch)
    out = os.environ.get('SHEET')
    if out:
        W = Image.new('RGB', (256 * len(NAMES), 512), (232, 196, 160))
        for i, n in enumerate(NAMES):
            for j, pre in enumerate(('', 'dg_')):
                f = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'faces', pre + n + '.png')).convert('RGBA')
                W.paste(f, (256 * i, 256 * j), f)
        W.save(out)
    print('wrote', len(NAMES), 'r17 faces + dg_ versions')


if __name__ == '__main__':
    main()
