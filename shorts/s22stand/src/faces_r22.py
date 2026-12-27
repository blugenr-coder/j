#!/usr/bin/env python3
"""#22 round-eye story faces (faces/r22_*.png + Daniel's glasses versions faces/dg_r22_*.png). Run: python3 src/faces_r22.py
SHEET=<png> also writes a contact sheet (plain row + dg_ row). Same style + eye geometry as faces_r14 / r18 / r19 / r21.
  r22_yep      MIA "Yep." (19): eyes HUGE and wide open (x1.22, two highlights each, pin-ish pupils), brows high, a TINY smile
               (she is clearly awake: the cute gag)
  r22_fake     MIA brave-fake (10 "I'm not scared", 23 "I'm... fine"): a wide forced smile with a wobbly line, brows inner-up,
               eyes wet (tear wells) + one tear: the smile says fine, the eyes say scared
  r22_sob      MIA ugly-crying (29): eyes squeezed shut (> <) with tear streams, brows inner-up hard, a big wailing mouth
  r22_honest   DANIEL "I'M SCARED TOO!" (28): brows inner-up (scared, not angry), eyes wide + wet, a big open yelling mouth
  r22_whisper  "I'm a little scared." / "Me too." (35): soft inner-up brows, eyes open looking aside, a small rounded mouth, blush
  r22_flour    THE BAKER beaming with FLOUR on his face (7): happy closed-arc eyes, a huge grin, white flour smudges on the cheeks
               + the nose (no glasses version needed)
  r22_shriek   THE MAYOR "OKAY! GRANDPA PAINTED IT!" (33): brows shot up, tiny pin pupils in huge eyes, a tall screaming mouth,
               sweat drops
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, lenses, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, EC, RX, RY, RIM, S, SWEAT
from faces_r18 import eyes, bridge, drop, tear_well, TEAR, TEETH

FLOUR = (250, 248, 240, 235)


def stream(d, x, y0, y1):
    """a tear stream down the cheek: a wavy blue band"""
    pts = [(x + 3 * math.sin(i * 0.9), y0 + (y1 - y0) * i / 8) for i in range(9)]
    line(d, pts, 6, fill=TEAR)


def flour(im):
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for cx, cy, rx, ry in [(52, 166, 22, 13), (66, 176, 12, 8), (200, 160, 18, 11), (128, 150, 10, 8), (110, 58, 14, 7), (190, 180, 9, 6)]:
        ell(d, cx, cy, rx, ry, fill=FLOUR)
    for cx, cy in [(40, 150), (214, 172), (140, 44), (76, 190)]:
        ell(d, cx, cy, 4, 4, fill=FLOUR)
    im.alpha_composite(lay)


def face(name, g):
    im, d = canvas()
    if name == 'r22_yep':
        brows(d, 'high')
        eyes(d, (0, 0), 6.5, 2, 1.22)
        line(d, curve((114, 202), (128, 210), (142, 202)), 5)          # a tiny smile
        if g: bridge(d)
    elif name == 'r22_fake':
        brows(d, 'inner_up')
        eyes(d, (0, 3), 8.0, 2)
        for cx, cy in EC: tear_well(d, cx, cy)
        drop(d, EC[0][0] - 6, EC[0][1] + 40, 6)
        # the forced smile: a wide chord, its top edge wobbling
        d.chord(B(84, 168, 172, 222), 10, 170, fill=MOUTH); d.rectangle(B(96, 186, 160, 193), fill=TEETH)
        pts = [(86 + 84 * i / 10, 184 + (2.5 if i % 2 else -2.5)) for i in range(11)]
        line(d, pts, 5)
        d.chord(B(84, 168, 172, 222), 10, 170, outline=INK, width=5 * S)
        if g: bridge(d)
    elif name == 'r22_sob':
        line(d, [(56, 80), (112, 58)], 7); line(d, [(144, 58), (200, 80)], 7)
        closed_eyes(d, 'squeeze', g)
        if g: lenses_rims(d)
        stream(d, EC[0][0] - 4, EC[0][1] + 18, 198); stream(d, EC[1][0] + 4, EC[1][1] + 18, 198)
        ell(d, 128, 202, 30, 24, fill=MOUTH); ell(d, 128, 202, 30, 24, outline=INK, width=5 * S)
        ell(d, 128, 216, 16, 8, fill=TONGUE)
        line(d, [(104, 186), (152, 186)], 0.1)
    elif name == 'r22_honest':
        brows(d, 'inner_up')
        eyes(d, (0, -2), 7.5, 2, 1.08)
        for cx, cy in EC: tear_well(d, cx, cy, 0.7)
        ell(d, 128, 200, 30, 27, fill=MOUTH); ell(d, 128, 200, 30, 27, outline=INK, width=5 * S)
        d.rectangle(B(106, 178, 150, 184), fill=TEETH)
        ell(d, 128, 214, 15, 8, fill=TONGUE)
        if g: bridge(d)
    elif name == 'r22_whisper':
        brows(d, 'inner_up')
        eyes(d, (9, 2), 8.5, 1)
        ell(d, 128, 202, 10, 8, fill=MOUTH); ell(d, 128, 202, 10, 8, outline=INK, width=4 * S)
        cheeks(im, 90); d = ImageDraw.Draw(im)
        if g: bridge(d)
    elif name == 'r22_flour':
        brows(d, 'soft')
        closed_eyes(d, 'happy', False)
        d.chord(B(80, 160, 176, 230), 8, 172, fill=MOUTH); d.rectangle(B(92, 186, 164, 194), fill=TEETH)
        d.chord(B(108, 204, 148, 228), 20, 160, fill=TONGUE)
        d.chord(B(80, 160, 176, 230), 8, 172, outline=INK, width=5 * S)
        flour(im); d = ImageDraw.Draw(im)
    elif name == 'r22_shriek':
        line(d, curve((52, 64), (82, 40), (114, 58)), 6); line(d, curve((142, 58), (174, 40), (204, 64)), 6)
        eyes(d, (0, 0), 4.5, 0, 1.15)
        ell(d, 128, 204, 20, 32, fill=MOUTH); ell(d, 128, 204, 20, 32, outline=INK, width=5 * S)
        ell(d, 128, 222, 11, 8, fill=TONGUE)
        d.polygon([(30 * S, 60 * S), (23 * S, 76 * S), (37 * S, 76 * S)], fill=SWEAT); ell(d, 30, 78, 7, 7, fill=SWEAT)
        d.polygon([(222 * S, 74 * S), (215 * S, 90 * S), (229 * S, 90 * S)], fill=SWEAT); ell(d, 222, 92, 7, 7, fill=SWEAT)
        if g: bridge(d)
    return im


def lenses_rims(d):
    """Daniel's lens rims + bridge round squeezed eyes (closed_eyes(g=True) draws the eyes small inside them)"""
    for cx, cy in EC:
        ell(d, cx, cy, RX - RIM / 2, RY - RIM / 2, outline=INK, width=int(RIM * S))
    bridge(d)


NAMES = ['r22_yep', 'r22_fake', 'r22_sob', 'r22_honest', 'r22_whisper', 'r22_flour', 'r22_shriek']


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
    print('wrote', len(NAMES), 'r22 faces + dg_ versions')


if __name__ == '__main__':
    main()
