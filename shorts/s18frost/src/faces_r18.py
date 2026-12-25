#!/usr/bin/env python3
"""#18 round-eye story faces (faces/r18_*.png + Daniel's glasses versions faces/dg_r18_*.png). Run: python3 src/faces_r18.py
SHEET=<png> also writes a contact sheet (plain row + dg_ row).

Same style + eye geometry as src/faces_r14.py / faces_r17.py (imports their helpers). Closed / squeezed eyes get Daniel's two white
lenses first in the dg_ version (his glasses never come off).
  r18_grin     Mia's DELIGHTED plug-yanking grin: brows up, big shiny eyes (2 highlights), a wide open D grin, top teeth, blush
  r18_tongue   the mid-sprint FREEZE with the tongue out: eyes wide + frozen, mouth open, the tongue stuck out to one side
  r18_lip      the trembling lip (balloon gone): brows inner-up, big watery eyes (tear wells on the lower lids), a pouted
  r18_lip2       lower lip; lip2 = the same with the lip wobbled the other way (cast18 alternates them: the micro tremble)
  r18_wow      Mia staring at the big yellow plug like candy: huge sparkly eyes, brows up, a small round 'o'
  r18_tear     Daniel's eye watering in the light (line 15): wide frozen eyes, a STATIC tear on the lower lid of his left eye
  r18_soft     Dad's small soft smile at the kids (line 20): brows inner-up (bittersweet), eyes soft-open, a gentle closed smile
  r18_sideL/R  frozen, only the eyes moving: pupils slid hard left / right, the mouth a tight line (lines 20, 26, 34)
  r18_dartL/R  Dad's whisper out of the corner of his mouth, eyes darting: pupils aside, brows worried, a small 'o' at the corner
  r18_lick     Dad frozen mid-lick (line 36): eyes wide, the tongue out and up (licking), brows up
  r18_achoo    Grandma frozen mid-sneeze: eyes squeezed with tears at the corners, brows pinched up, mouth open 'ah', nose scrunch
  r18_exhale   the breath out after the near miss (13): eyes closed soft, cheeks puffed out a little, a round 'ff' mouth
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, lenses, open_eyes, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, EC, RX, RY, RIM, S

TEAR = (120, 190, 255, 255)
TEETH = (250, 250, 246, 255)


def bridge(d):
    line(d, curve((EC[0][0] + RX - 3, 116), (127.5, 109), (EC[1][0] - RX + 3, 116)), 6)


def eyes(d, pupil=(0, 0), pr=9.0, hi=0, sc=1.0):
    for cx, cy in EC:
        ell(d, cx, cy, RX * sc, RY * sc, fill=INK); ell(d, cx, cy, RX * sc - RIM, RY * sc - RIM, fill=WHITE)
        px, py = cx + pupil[0], cy + pupil[1]
        ell(d, px, py, pr, pr, fill=INK)
        if hi >= 1: ell(d, px - pr * 0.38, py - pr * 0.42, pr * 0.34, pr * 0.34, fill=WHITE)
        if hi >= 2: ell(d, px + pr * 0.42, py + pr * 0.36, pr * 0.18, pr * 0.18, fill=WHITE)


def tear_well(d, cx, cy, w=0.8):
    """a watery line along the lower inner rim (eyes full of tears)"""
    lay = curve((cx - RX * w, cy + RY * 0.45), (cx, cy + RY * 0.95), (cx + RX * w, cy + RY * 0.45))
    line(d, lay, 5, fill=TEAR)


def drop(d, x, y, r=7):
    d.polygon([(x * S, (y - r * 1.9) * S), ((x - r * 0.86) * S, (y - r * 0.2) * S), ((x + r * 0.86) * S, (y - r * 0.2) * S)], fill=TEAR)
    ell(d, x, y, r, r, fill=TEAR); ell(d, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, fill=(230, 245, 255, 255))


def face(name, g):
    im, d = canvas()
    if name == 'r18_grin':
        brows(d, 'high'); eyes(d, (0, -2), 11.0, 2)
        cheeks(im, 130); d = ImageDraw.Draw(im)
        d.chord(B(86, 156, 170, 228), 0, 180, fill=MOUTH)
        d.chord(B(98, 186, 158, 226), 0, 180, fill=TONGUE)
        d.rectangle(B(94, 192, 162, 201), fill=TEETH)                       # the top teeth row
        d.chord(B(86, 156, 170, 228), 0, 180, outline=INK, width=5 * S)
        if g: bridge(d)
    elif name == 'r18_tongue':
        line(d, curve((52, 62), (84, 46), (116, 60)), 6); line(d, curve((140, 60), (172, 46), (204, 62)), 6)
        eyes(d, (0, 0), 5.5, 0, 1.1)
        ell(d, 124, 192, 22, 16, fill=MOUTH); ell(d, 124, 192, 22, 16, outline=INK, width=5 * S)
        # the tongue out of the right corner, hanging down a little
        d.rounded_rectangle(B(126, 192, 156, 222), radius=14 * S, fill=TONGUE, outline=INK, width=4 * S)
        line(d, [(140, 198), (142, 214)], 3, fill=(150, 40, 50, 255))
        if g: bridge(d)
    elif name in ('r18_lip', 'r18_lip2'):
        s = 1 if name == 'r18_lip' else -1
        brows(d, 'inner_up'); eyes(d, (0, 3), 12.5, 2)
        for cx, cy in EC: tear_well(d, cx, cy)
        # pouted lower lip: a wobbly upper line + a fat lower lip curve
        d.chord(B(100, 186, 156, 226 + 2 * s), 0, 180, fill=(196, 96, 104, 255), outline=INK, width=5 * S)
        line(d, [(98, 198), (108, 192 - 3 * s), (118, 198), (128, 192 + 3 * s), (138, 198), (148, 192 - 3 * s), (158, 198)], 6)
        if g: bridge(d)
    elif name == 'r18_wow':
        brows(d, 'high'); eyes(d, (0, -3), 13.0, 2, 1.12)
        ell(d, 128, 194, 9, 11, fill=MOUTH); ell(d, 128, 194, 9, 11, outline=INK, width=4 * S)
        cheeks(im, 80); d = ImageDraw.Draw(im)
        if g: bridge(d)
    elif name == 'r18_tear':
        line(d, curve((50, 58), (84, 38), (118, 56)), 6); line(d, curve((138, 56), (172, 38), (206, 58)), 6)
        eyes(d, (0, -1), 4.5, 0, 1.15)
        for cx, cy in EC: tear_well(d, cx, cy, 0.7)
        drop(d, EC[0][0] - 10, EC[0][1] + RY * 1.15 + 9, 7.5)                # the static tear on the lower lid (left eye)
        line(d, [(116, 202), (140, 202)], 4)
        if g: bridge(d)
    elif name == 'r18_soft':
        line(d, [(58, 74), (110, 64)], 5); line(d, [(146, 64), (198, 74)], 5)
        for cx, cy in EC:
            ell(d, cx, cy, RX, RY, fill=INK); ell(d, cx, cy, RX - RIM, RY - RIM, fill=WHITE); ell(d, cx, cy + 4, 9, 9, fill=INK)
            ell(d, cx - 3, cy, 3, 3, fill=WHITE)
            # soft upper lids: the top of each eye covered (gentle, tired-kind)
            d.chord(B(cx - RX, cy - RY, cx + RX, cy + RY), 180, 360, fill=(0, 0, 0, 0)); d.rectangle(B(cx - RX, cy - RY - 1, cx + RX, cy - RY * 0.25), fill=(0, 0, 0, 0))
            line(d, curve((cx - RX + 3, cy - RY * 0.2), (cx, cy - RY * 0.42), (cx + RX - 3, cy - RY * 0.2)), 6)
        line(d, curve((106, 188), (128, 204), (150, 188)), 5)
        if g: bridge(d)
    elif name in ('r18_sideL', 'r18_sideR'):
        s = -1 if name.endswith('L') else 1
        brows(d, 'inner_up'); eyes(d, (s * 19, 2), 8.0, 1)
        line(d, [(112, 198), (144, 198)], 5)
        if g: bridge(d)
    elif name in ('r18_dartL', 'r18_dartR'):
        s = -1 if name.endswith('L') else 1
        line(d, [(56, 72), (110, 64)], 5); line(d, [(146, 64), (200, 72)], 5)
        eyes(d, (s * 18, 0), 7.5, 1)
        line(d, [(110, 198), (128 + s * 6, 198)], 4)
        ell(d, 128 + s * 16, 196, 7, 6, fill=MOUTH); ell(d, 128 + s * 16, 196, 7, 6, outline=INK, width=3 * S)
        if g: bridge(d)
    elif name == 'r18_lick':
        brows(d, 'high'); eyes(d, (0, -5), 6.0, 0, 1.08)
        ell(d, 128, 190, 18, 13, fill=MOUTH); ell(d, 128, 190, 18, 13, outline=INK, width=5 * S)
        d.rounded_rectangle(B(114, 168, 142, 194), radius=13 * S, fill=TONGUE, outline=INK, width=4 * S)   # tongue up + out
        line(d, [(128, 174), (128, 188)], 3, fill=(150, 40, 50, 255))
        if g: bridge(d)
    elif name == 'r18_achoo':
        line(d, [(58, 62), (110, 74)], 7); line(d, [(146, 74), (198, 62)], 7)
        if g: lenses(d)
        closed_eyes(d, 'squeeze', g); d = ImageDraw.Draw(im)
        for j, (cx, cy) in enumerate(EC): drop(d, cx + (-1 if j == 0 else 1) * 24, cy + 24, 5.5)
        ell(d, 128, 194, 20, 18, fill=MOUTH); ell(d, 128, 194, 20, 18, outline=INK, width=5 * S)
        line(d, [(114, 156), (121, 162)], 4); line(d, [(142, 156), (135, 162)], 4)
    elif name == 'r18_exhale':
        brows(d, 'soft')
        if g: lenses(d)
        closed_eyes(d, 'soft', g); d = ImageDraw.Draw(im)
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
        for cx in (90, 166): dl.arc(B(cx - 20, 166, cx + 20, 206), 110 if cx < 128 else -110, 250 if cx < 128 else 70, fill=(20, 20, 20, 120), width=4 * S)
        im.alpha_composite(lay); d = ImageDraw.Draw(im)
        ell(d, 128, 194, 9, 8, fill=MOUTH); ell(d, 128, 194, 9, 8, outline=INK, width=4 * S)
    return im


NAMES = ['r18_grin', 'r18_tongue', 'r18_lip', 'r18_lip2', 'r18_wow', 'r18_tear', 'r18_soft', 'r18_sideL', 'r18_sideR', 'r18_dartL',
         'r18_dartR', 'r18_lick', 'r18_achoo', 'r18_exhale']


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
    print('wrote', len(NAMES), 'r18 faces + dg_ versions')


if __name__ == '__main__':
    main()
