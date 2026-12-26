#!/usr/bin/env python3
"""#19 round-eye story faces (faces/r19_*.png + Daniel's glasses versions faces/dg_r19_*.png). Run: python3 src/faces_r19.py
SHEET=<png> also writes a contact sheet (plain row + dg_ row).

Same style + eye geometry as src/faces_r14.py / faces_r18.py (imports their helpers). Closed / squeezed eyes get Daniel's two
white lenses first in the dg_ version (his glasses never come off).
  r19_yawn      the HUGE yawn (Mia 8, the tired man 0, the cashier 2): eyes squeezed shut with a tear, brows up, a tall O mouth
  r19_offended  Mia OFFENDED (10): brows slanted down hard, eyes narrowed + glaring aside, cheeks puffed, a pouty little mouth
  r19_sigh      the teacher's tired SIGH (13): eyes closed flat (lids), brows soft-down, a flat mouth breathing out
  r19_narrow    Daniel's eyes NARROWING on the limp stool (10): lids pressed down half over the pupils, a tight line mouth
  r19_flat      Daniel's flat "Nope." stare (14): half-lidded, pupils dead-centre, a flat line mouth
  r19_pant      tired PANTING (jelly legs 11, the tug 17, the circle 25): eyes wide-worried, an open mouth, sweat drop
  r19_dazed     the dazed tumble out of the Big Chair (33-34): swirl-ish eyes (one higher), a wobbly happy smile
  r19_reflect   Daniel looking UP at the Big Chair with its giant BUTTON EYE reflected in his glasses (26): in each lens a
                big red covered button (4 thread holes) + a glint, pupils up; the plain version shows the same in the eyes
  r19_cheer     Mia's PROUD cheer (36, the badge): huge happy closed-arc eyes, a big open smile, blush
  r19_doze      asleep standing (Dad 5, Grandma 5, the bus driver): eyes shut, mouth a little open, a drool dot
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from faces_r14 import canvas, B, ell, line, curve, lenses, open_eyes, closed_eyes, brows, cheeks, save, INK, WHITE, MOUTH, TONGUE, EC, RX, RY, RIM, S, SWEAT
from faces_r18 import eyes, bridge, drop, TEAR, TEETH

RED = (196, 28, 34, 255)
RED2 = (150, 16, 22, 255)


def lids(d, k, g):
    """upper lids pressed down over the round eyes by k (0..1): skin-less, drawn as a heavy ink band from the top of each eye"""
    for cx, cy in EC:
        top = cy - RY; y = top + (2 * RY) * k
        # the lid: fill the part of the eye above y with the face colour (transparent -> shows skin) + a thick lid line
        poly = []
        import math
        for i in range(41):
            a = math.pi + math.pi * i / 40; px = cx + RX * math.cos(a); py = cy + RY * math.sin(a)
            poly.append((px * S, min(py, y) * S))
        poly += [((cx + RX) * S, y * S), ((cx - RX) * S, y * S)]
        d.polygon(poly, fill=(0, 0, 0, 0))
        line(d, [(cx - RX * 0.95, y), (cx + RX * 0.95, y)], 6)
        if g: ell(d, cx, cy, RX - RIM / 2, RY - RIM / 2, outline=INK, width=int(RIM * S))   # his lens rims stay whole


def button_eye(d, cx, cy, r):
    """the Big Chair's covered button seen in a lens: a red velvet disc, a darker rim, 4 thread holes + a glint"""
    ell(d, cx, cy, r, r, fill=RED2); ell(d, cx, cy, r * 0.84, r * 0.84, fill=RED)
    for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1)): ell(d, cx + dx * r * 0.24, cy + dy * r * 0.24, r * 0.1, r * 0.1, fill=(60, 6, 10, 255))
    ell(d, cx - r * 0.42, cy - r * 0.45, r * 0.2, r * 0.13, fill=(255, 235, 235, 255))


def face(name, g):
    im, d = canvas()
    if name == 'r19_yawn':
        brows(d, 'high')
        if g: lenses(d)
        closed_eyes(d, 'squeeze', g); d = ImageDraw.Draw(im)
        for j, (cx, cy) in enumerate(EC): drop(d, cx + (-1 if j == 0 else 1) * 26, cy + 22, 5.0)
        ell(d, 128, 196, 24, 32, fill=MOUTH); ell(d, 128, 196, 24, 32, outline=INK, width=5 * S)
        ell(d, 128, 214, 14, 9, fill=TONGUE)
    elif name == 'r19_offended':
        line(d, [(56, 62), (112, 80)], 7); line(d, [(144, 80), (200, 62)], 7)   # slanted down hard to the nose
        eyes(d, (12, 4), 8.0, 1)
        lids(d, 0.38, g)
        cheeks(im, 150, (236, 110, 110)); d = ImageDraw.Draw(im)
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
        for cx in (90, 166): dl.arc(B(cx - 20, 166, cx + 20, 206), 110 if cx < 128 else -110, 250 if cx < 128 else 70, fill=(20, 20, 20, 120), width=4 * S)
        im.alpha_composite(lay); d = ImageDraw.Draw(im)
        line(d, curve((116, 200), (128, 190), (140, 200)), 5)
        if g: bridge(d)
    elif name == 'r19_sigh':
        line(d, curve((58, 70), (84, 76), (110, 72)), 5); line(d, curve((146, 72), (172, 76), (198, 70)), 5)
        if g: lenses(d)
        for cx, cy in EC:
            w = 24 * (0.62 if g else 1)
            line(d, [(cx - w, cy + 2), (cx + w, cy + 2)], 6 if g else 7)
            line(d, curve((cx - w, cy + 2), (cx, cy + 12), (cx + w, cy + 2)), 4 if g else 5)
        d = ImageDraw.Draw(im)
        line(d, [(110, 198), (146, 196)], 5)
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
        for k, (x, y) in enumerate(((160, 210), (176, 220), (190, 228))): ell(dl, x, y, 5 - k, 4 - k * 0.8, fill=(200, 220, 240, 150))
        im.alpha_composite(lay); d = ImageDraw.Draw(im)
    elif name == 'r19_narrow':
        line(d, [(56, 74), (112, 78)], 7); line(d, [(144, 78), (200, 74)], 7)
        eyes(d, (0, 4), 9.0, 1)
        lids(d, 0.5, g)
        line(d, [(112, 200), (144, 200)], 5)
        if g: bridge(d)
    elif name == 'r19_flat':
        line(d, [(58, 76), (110, 76)], 6); line(d, [(146, 76), (198, 76)], 6)
        eyes(d, (0, 6), 7.5, 1)
        lids(d, 0.45, g)
        line(d, [(108, 200), (148, 200)], 5)
        if g: bridge(d)
    elif name == 'r19_pant':
        brows(d, 'inner_up'); eyes(d, (0, 0), 7.5, 1)
        ell(d, 128, 196, 18, 15, fill=MOUTH); ell(d, 128, 196, 18, 15, outline=INK, width=5 * S)
        ell(d, 128, 205, 10, 6, fill=TONGUE)
        d.polygon([(212 * S, 50 * S), (206 * S, 64 * S), (218 * S, 64 * S)], fill=SWEAT); ell(d, 212, 66, 6.5, 6.5, fill=SWEAT)
        d.polygon([(44 * S, 70 * S), (39 * S, 82 * S), (49 * S, 82 * S)], fill=SWEAT); ell(d, 44, 84, 5.5, 5.5, fill=SWEAT)
        if g: bridge(d)
    elif name == 'r19_dazed':
        brows(d, 'soft')
        for j, (cx, cy) in enumerate(EC):
            cy2 = cy + (-6 if j == 0 else 5)
            ell(d, cx, cy2, RX, RY, fill=INK); ell(d, cx, cy2, RX - RIM, RY - RIM, fill=WHITE)
            import math
            pts = [(cx + math.cos(a * 0.35) * a * 1.5, cy2 + math.sin(a * 0.35) * a * 1.3) for a in [i * 0.9 for i in range(1, 22)]]
            line(d, pts, 4)
        line(d, [(104, 196), (114, 202), (126, 196), (138, 204), (152, 196)], 5)
        if g: bridge(d)
    elif name == 'r19_reflect':
        brows(d, 'inner_up')
        for cx, cy in EC:
            ell(d, cx, cy, RX, RY, fill=INK); ell(d, cx, cy, RX - RIM, RY - RIM, fill=WHITE)
            button_eye(d, cx + 2, cy - 6, 22)
            ell(d, cx + 16, cy + 14, 4, 3, fill=(255, 255, 255, 255))
        ell(d, 128, 198, 13, 11, fill=MOUTH); ell(d, 128, 198, 13, 11, outline=INK, width=4 * S)
        if g: bridge(d)
    elif name == 'r19_cheer':
        brows(d, 'high')
        if g: lenses(d)
        closed_eyes(d, 'happy', g); cheeks(im, 140); d = ImageDraw.Draw(im)
        d.chord(B(92, 164, 164, 224), 0, 180, fill=MOUTH); d.chord(B(106, 196, 150, 222), 0, 180, fill=TONGUE)
        d.rectangle(B(98, 194, 158, 201), fill=TEETH)
        d.chord(B(92, 164, 164, 224), 0, 180, outline=INK, width=5 * S)
    elif name == 'r19_doze':
        brows(d, 'soft')
        if g: lenses(d)
        closed_eyes(d, 'soft', g); d = ImageDraw.Draw(im)
        ell(d, 132, 198, 9, 7, fill=MOUTH); ell(d, 132, 198, 9, 7, outline=INK, width=4 * S)
        ell(d, 146, 212, 4, 5, fill=TEAR)
    return im


NAMES = ['r19_yawn', 'r19_offended', 'r19_sigh', 'r19_narrow', 'r19_flat', 'r19_pant', 'r19_dazed', 'r19_reflect', 'r19_cheer', 'r19_doze']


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
    print('wrote', len(NAMES), 'r19 faces + dg_ versions')


if __name__ == '__main__':
    main()
