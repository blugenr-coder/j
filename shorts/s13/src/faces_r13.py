#!/usr/bin/env python3
"""#13 "Don't Blink" story faces (faces/r_*.png + Daniel's glasses versions faces/dg_r_*.png).  Run: python3 src/faces_r13.py

FACES ARE THE STORY. Same round-eye geometry as the lake / #12 faces (src/faces_r12.py: eyes centred (85.5, 120) /
(169.5, 120), outer half size 37.5 x 33, 6 px #141414 rim) so nobody's eyes jump style at a cut, plus:

  r_wide        THE SLEEPER STARE: the eyes bigger and rounder (x1.14 / x1.25), tiny pin pupils dead centre, no brows, a
                slack little open mouth. Every sleepwalker, and Daniel / Mia / the kids while they fake it.
  r_blink       EYES CLOSED (the blink frame, 0.12-0.2 s): thick lid arcs where the eyes were + 3 lashes each, no brows, the
                same slack mouth, so a blink on a sleeper face reads as ONLY the eyes changing.
  r_blink_smile closed + a tiny knowing smile (Mia's single blink at Daniel, line 22; her double blink, line 31)
  r_wide_water  Daniel straining (lines 15-18): wide eyes, his RIGHT eye (image left) red-rimmed, half-squeezed and
                watering: a tear running down, strained inner-up brows, a tight wobbly mouth.
  r_wide_tear   the same stare with the tear but no squeeze (the lantern hold, line 18: he must NOT blink)
  r_stare       the staring contest (by day): round eyes, steady medium pupils, level brows pressed in, a tight mouth.
  r_awake       awake again (the kids after the signal, the grown-ups waking, line 37): normal eyes with a highlight, brows
                up, a small open mouth (alert, surprised).
  r_cry_closed  Mia, the last line: eyes squeezed shut (^ ^ arcs), tears streaming, a wobbly smile.
For Daniel (glasses ALWAYS on) every face keeps the standard rims (the lenses never change size): r_wide's dg_ version is
the standard lens with the pin pupils; the closed faces draw the empty rims (skin inside) + the lids inside, and the bridge.
Pure function of nothing: re-running rebuilds the same files.
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'faces')
sys.path.insert(0, HERE)
from faces_glasses import round_face   # noqa: E402

S = 4
INK = (20, 20, 20, 255)
WHITE = (255, 255, 255, 255)
WATER = (122, 186, 255, 255)
MOUTH = (60, 14, 18, 255)
TONGUE = (196, 64, 72, 255)
RED = (226, 96, 96, 200)
EC = [(85.5, 120.0), (169.5, 120.0)]
RX, RY, RIM = 37.5, 33.0, 6.0


def canvas():
    im = Image.new('RGBA', (256 * S, 256 * S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def B(*v): return [x * S for x in v]
def ell(d, cx, cy, rx, ry, **k): d.ellipse(B(cx - rx, cy - ry, cx + rx, cy + ry), **k)


def line(d, pts, w=6, fill=INK):
    d.line([(x * S, y * S) for x, y in pts], fill=fill, width=int(w * S), joint='curve')
    for x, y in (pts[0], pts[-1]): ell(d, x, y, w / 2, w / 2, fill=fill)


def curve(p0, p1, p2, n=18):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / (n - 1) for i in range(n)]]


def eye(d, cx, cy, rx, ry, pr, pup=(0, 0), hi=False):
    ell(d, cx, cy, rx, ry, fill=INK)
    ell(d, cx, cy, rx - RIM, ry - RIM, fill=WHITE)
    ell(d, cx + pup[0], cy + pup[1], pr, pr, fill=INK)
    if hi: ell(d, cx + pup[0] - pr * 0.35, cy + pup[1] - pr * 0.4, pr * 0.34, pr * 0.34, fill=WHITE)


def wide_eyes(d, glasses, pr=5.0):
    sx, sy = (1.0, 1.0) if glasses else (1.06, 1.24)
    for cx, cy in EC: eye(d, cx, cy - (0 if glasses else 3), RX * sx, RY * sy, pr)


def rims(d):   # Daniel's empty lenses (skin inside): the glasses with the eyes closed behind them
    for cx, cy in EC: d.ellipse(B(cx - RX, cy - RY, cx + RX, cy + RY), outline=INK, width=int(RIM * S))


def closed(d, kind='down', w=8):
    """kind 'down': relaxed closed lids (a downward arc + 3 lashes); 'squeeze': ^ ^ arcs (crying / happy squeeze)"""
    for k, (cx, cy) in enumerate(EC):
        if kind == 'down':
            line(d, curve((cx - 25, cy - 2), (cx, cy + 14), (cx + 25, cy - 2)), w)
            for a in (-0.55, 0.0, 0.55):   # lashes under the lid, splayed
                bx, by = cx + 21 * np.sin(a), cy + 6 + 6 * np.cos(a)
                line(d, [(bx, by), (bx + 7 * np.sin(a), by + 7)], 4)
        else:
            line(d, curve((cx - 24, cy + 8), (cx, cy - 12), (cx + 24, cy + 8)), w)


def slack(d):   # the sleeper's slack open mouth
    ell(d, 128, 194, 9, 7, fill=MOUTH); ell(d, 128, 194, 9, 7, outline=INK, width=4 * S)


TEAR_INK = (34, 92, 186, 255)


def tear(d, cx, top, n=1.0):
    # review 2: the light-blue tear vanished on the skin at a medium shot: wider, longer, with a dark-blue outline
    x = cx - 10
    poly = [((x - 4.5) * S, top * S), ((x + 4.5) * S, top * S), ((x + 8) * S, (top + 34 * n) * S), ((x - 8) * S, (top + 34 * n) * S)]
    d.polygon(poly, fill=WATER, outline=TEAR_INK, width=3 * S)
    ell(d, x, top + 34 * n, 10.5, 10.5, fill=WATER, outline=TEAR_INK, width=3 * S)
    d.polygon([((x - 3) * S, (top + 1.5) * S), ((x + 3) * S, (top + 1.5) * S), ((x + 6.5) * S, (top + 34 * n) * S), ((x - 6.5) * S, (top + 34 * n) * S)], fill=WATER)
    ell(d, x - 3, top + 34 * n - 3, 3.2, 3.2, fill=(235, 245, 255, 255))


def save(im, name):
    out = im.resize((256, 256), Image.LANCZOS)
    out.save(os.path.join(OUT, name + '.png'))
    return out


def both(name, draw):
    """draw(d, im, glasses) -> writes faces/<name>.png and faces/dg_<name>.png (the dg_ one drawn with glasses=True, then
    round_face adds the bridge)"""
    im, d = canvas(); draw(d, im, False); save(im, name)
    im, d = canvas(); draw(d, im, True); out = im.resize((256, 256), Image.LANCZOS)
    round_face(out).save(os.path.join(OUT, 'dg_' + name + '.png'))


def f_wide(d, im, g): wide_eyes(d, g); slack(d)


def f_blink(d, im, g):
    if g: rims(d)
    closed(d, 'down'); slack(d)


def f_blink_smile(d, im, g):
    if g: rims(d)
    closed(d, 'down'); line(d, curve((112, 192), (128, 200), (146, 190)), 6)


def f_wide_water(d, im, g):
    line(d, [(56, 70), (112, 60)], 6); line(d, [(144, 60), (200, 70)], 6)         # strained, inner ends up
    cx, cy = EC[0]
    # his right eye (image left): red-rimmed, half squeezed (an upper lid comes down), watering
    eye(d, cx, cy, RX, RY, 6.0, pup=(0, 9))
    d.chord(B(cx - RX + RIM - 1, cy - RY + RIM - 1, cx + RX - RIM + 1, cy + RY - RIM + 1), 180, 360, fill=(245, 205, 176, 255))   # the lid (skin) over the top half
    line(d, curve((cx - RX + 5, cy + 1), (cx, cy - 5), (cx + RX - 5, cy + 1)), 7)
    line(d, curve((cx - RX + 9, cy + RY - 6), (cx, cy + RY), (cx + RX - 9, cy + RY - 6)), 4, fill=RED)
    tear(d, cx + 8, cy + RY - 2, 1.2)
    cx, cy = EC[1]
    eye(d, cx, cy - 1, RX * (1.0 if g else 1.08), RY * (1.0 if g else 1.12), 5.0)
    line(d, [(106, 200), (114, 195), (122, 200), (130, 195), (138, 200), (146, 195), (152, 199)], 5)


def f_wide_tear(d, im, g):
    wide_eyes(d, g, 5.0); cx, cy = EC[0]
    line(d, curve((cx - RX + 9, cy + RY - 4), (cx, cy + RY + 2), (cx + RX - 9, cy + RY - 4)), 4, fill=RED)
    tear(d, cx + 8, cy + RY, 1.3)
    line(d, curve((112, 196), (128, 192), (144, 196)), 5)


def f_stare(d, im, g):
    line(d, [(56, 76), (114, 84)], 7); line(d, [(142, 84), (200, 76)], 7)
    for cx, cy in EC: eye(d, cx, cy, RX, RY, 9.0)
    line(d, [(112, 194), (144, 194)], 6)


def f_awake(d, im, g):
    line(d, curve((54, 70), (84, 54), (114, 66)), 6); line(d, curve((142, 66), (172, 54), (202, 70)), 6)
    for cx, cy in EC: eye(d, cx, cy, RX, RY, 9.0, hi=True)
    ell(d, 128, 192, 10, 8, fill=MOUTH); ell(d, 128, 192, 10, 8, outline=INK, width=4 * S)


def f_cry_closed(d, im, g):
    line(d, [(56, 76), (112, 62)], 6); line(d, [(144, 62), (200, 76)], 6)
    if g: rims(d)
    closed(d, 'squeeze')
    for cx, cy in EC: tear(d, cx + 10, cy + 14, 1.3)
    d.chord(B(98, 172, 158, 212), 0, 180, fill=MOUTH); d.chord(B(110, 192, 146, 220), 200, 340, fill=TONGUE)
    d.chord(B(98, 172, 158, 212), 0, 180, outline=INK, width=5 * S)


def main():
    F = dict(r_wide=f_wide, r_blink=f_blink, r_blink_smile=f_blink_smile, r_wide_water=f_wide_water, r_wide_tear=f_wide_tear,
             r_stare=f_stare, r_awake=f_awake, r_cry_closed=f_cry_closed)
    for n, f in F.items(): both(n, f)
    print('wrote', len(F), 'r13 faces + dg_ versions:', ' '.join(F))


# ---- cast part additions (web/story/cast13.js) ------------------------------------------------------------------------
def cut_lids(d, im, eyes):
    """upper lids (the skin shows through: the head texture is skin under the face) down to height fraction f of each eye,
    with a thick lid line. eyes: [(cx, cy, rx, ry, f)]"""
    for cx, cy, rx, ry, f in eyes:
        ly = cy - ry + 2 * ry * f
        lid = Image.new('L', im.size, 0); ld = ImageDraw.Draw(lid)
        ld.ellipse(B(cx - rx + RIM - 1, cy - ry + RIM - 1, cx + rx - RIM + 1, cy + ry - RIM + 1), fill=255)
        ld.rectangle(B(0, ly, 256, 256), fill=0)
        im.paste((0, 0, 0, 0), (0, 0), lid)
        hw = np.sqrt(max(0.0, 1 - ((ly - cy) / ry) ** 2)) * (rx - RIM * 0.5)
        line(d, [(cx - hw, ly), (cx + hw, ly)], 7)


def half_lids(d, im, g, frac=0.55, pr=5.0):
    """the in-between blink frame: the stare's eyes with the upper lids half down"""
    sx, sy = (1.0, 1.0) if g else (1.06, 1.24)
    E = []
    for cx, cy0 in EC:
        cy = cy0 - (0 if g else 3); eye(d, cx, cy, RX * sx, RY * sy, pr); E.append((cx, cy, RX * sx, RY * sy, frac))
    cut_lids(d, im, E)


def f_half(d, im, g): half_lids(d, im, g, 0.58); slack(d)


def f_half_smile(d, im, g): half_lids(d, im, g, 0.58); line(d, curve((112, 192), (128, 200), (146, 190)), 6)


def f_sus(d, im, g):   # a guard checking a face: one brow down hard, eyes narrowed (lids), a flat mouth pulled to one side
    line(d, [(54, 84), (114, 92)], 7); line(d, curve((142, 80), (172, 70), (202, 76)), 6)
    for k, (cx, cy) in enumerate(EC):
        eye(d, cx, cy, RX, RY, 9.0)
    cut_lids(d, im, [(EC[0][0], EC[0][1], RX, RY, 0.36), (EC[1][0], EC[1][1], RX, RY, 0.22)])
    line(d, [(110, 196), (146, 192)], 6)


def f_greedy(d, im, g):   # a guard with his gold: narrowed eyes, a wide toothy grin
    line(d, [(56, 80), (112, 86)], 6); line(d, [(144, 86), (200, 80)], 6)
    for cx, cy in EC: eye(d, cx, cy, RX, RY, 8.0, pup=(0, 4))
    cut_lids(d, im, [(cx, cy, RX, RY, 0.3) for cx, cy in EC])
    d.chord(B(94, 168, 162, 214), 0, 180, fill=MOUTH)
    d.rectangle(B(100, 190, 156, 199), fill=WHITE)
    d.chord(B(94, 168, 162, 214), 0, 180, outline=INK, width=5 * S)


def f_yell(d, im, g):   # a guard yelling after the kids: angry brows, big open mouth
    line(d, [(54, 72), (114, 90)], 8); line(d, [(142, 90), (202, 72)], 8)
    for cx, cy in EC: eye(d, cx, cy + 3, RX, RY * 0.92, 7.0)
    ell(d, 128, 196, 22, 18, fill=MOUTH); d.chord(B(110, 196, 146, 216), 200, 340, fill=TONGUE); ell(d, 128, 196, 22, 18, outline=INK, width=5 * S)


def f_stare_wet(d, im, g):   # Mia's eyes starting to shine (line 41): the stare, brows tilting up, wet lower lids, big highlights
    line(d, [(56, 78), (112, 70)], 6); line(d, [(144, 70), (200, 78)], 6)
    for cx, cy in EC:
        eye(d, cx, cy, RX, RY, 9.5, hi=True)
        ell(d, cx + 12, cy - 12, 4.5, 4.5, fill=WHITE)
        line(d, curve((cx - RX + 8, cy + RY - 7), (cx, cy + RY - 1), (cx + RX - 8, cy + RY - 7)), 5, fill=WATER)
    line(d, curve((112, 196), (128, 191), (144, 196)), 5)


def f_stare_smile(d, im, g):   # the friendly last contest (line 41): the stare with a small smile
    line(d, [(56, 76), (114, 82)], 6); line(d, [(142, 82), (200, 76)], 6)
    for cx, cy in EC: eye(d, cx, cy, RX, RY, 9.0)
    line(d, curve((110, 190), (128, 202), (148, 190)), 6)


def main2():
    F = dict(r_half=f_half, r_half_smile=f_half_smile, r_sus=f_sus, r_greedy=f_greedy, r_yell=f_yell, r_stare_wet=f_stare_wet, r_stare_smile=f_stare_smile)
    for n, f in F.items(): both(n, f)
    print('wrote', len(F), 'cast13 faces + dg_ versions:', ' '.join(F))


if __name__ == '__main__':
    main()
    main2()
