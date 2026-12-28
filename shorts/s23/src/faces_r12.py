#!/usr/bin/env python3
"""#12 round-eye story faces (faces/r_*.png + Daniel's glasses versions faces/dg_r_*.png).  Run: python3 src/faces_r12.py

The lake (the user's favourite) gives the cast the ROUND-EYE faces (faces/neutral, sad, worried, happy, terror, scream ...:
white eyes 75 x 66 with a 6 px #141414 rim centred at (85.5, 120) / (169.5, 120), pupils r ~9). The #12 staging asks for
moods that only exist as dot-eye c_* faces (f_c_tears, f_c_cry_smile, f_c_gasp, f_c_worried_open, f_c_brave, f_c_talk_open)
and for Dad's exhaustion (eyes half closed). Mixing the two styles on one character makes the eyes jump between shapes at a
cut, so these are drawn in the round style, same eye geometry, and web/story/cast12.js maps the f_c_* names onto them for
the main cast and the villagers (makeChar fmap), so the acts can keep writing f_c_tears etc.

  r_tired       Dad, exhausted: heavy lids half over the eyes, pupils under the lids, eye bags, a flat tired mouth
  r_tired2      Dad, nodding off: lids almost shut (a sliver of eye), the same bags and mouth
  r_tears       crying: inner-raised brows, pupils low, tear streams from under both eyes, a wobbly frown
  r_cry_smile   happy tears: inner-raised brows, eyes with highlights, tears, a wide open smile
  r_gasp        surprise: brows high, small pupils, a small open 'o' mouth
  r_worried_open  worried and talking / hearing: inner-raised brows, pupils up-side, a small open mouth
  r_brave       decided: brows low and level-in, steady pupils, a small firm smile
  r_call        calling up (the villagers, line 27): brows up, happy eyes, an open D mouth
Pure function of nothing (drawn): re-running rebuilds the same files. The dg_ versions reuse src/faces_glasses.py round_face
(the bridge between the two lenses: for a round face the rimmed eyes ARE Daniel's glasses).
"""
import os, sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'faces')
sys.path.insert(0, HERE)
from faces_glasses import round_face   # noqa: E402

S = 4
INK = (20, 20, 20, 255)
WATER = (122, 186, 255, 255)
MOUTH = (60, 14, 18, 255)
TONGUE = (196, 64, 72, 255)
EC = [(85.5, 120.0), (169.5, 120.0)]   # eye centres
RX, RY, RIM = 37.5, 33.0, 6.0          # outer half sizes, rim


def canvas():
    im = Image.new('RGBA', (256 * S, 256 * S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def B(*v): return [x * S for x in v]


def ell(d, cx, cy, rx, ry, **k): d.ellipse(B(cx - rx, cy - ry, cx + rx, cy + ry), **k)


def line(d, pts, w=6, fill=INK):
    d.line([(x * S, y * S) for x, y in pts], fill=fill, width=int(w * S), joint='curve')
    for x, y in (pts[0], pts[-1]): ell(d, x, y, w / 2, w / 2, fill=fill)


def curve(p0, p1, p2, n=16):   # quadratic bezier points
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / (n - 1) for i in range(n)]]


def eyes(im, pupil=(0, 0), pr=9.0, lid=None, hi=False):
    """round eyes; pupil offset (dx, dy); lid: y of the upper lid line (everything above it is not drawn) or None"""
    for cx, cy in EC:
        e = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(e)
        ell(d, cx, cy, RX, RY, fill=INK)
        ell(d, cx, cy, RX - RIM, RY - RIM, fill=(255, 255, 255, 255))
        ell(d, cx + pupil[0], cy + pupil[1], pr, pr, fill=INK)
        if hi: ell(d, cx + pupil[0] - pr * 0.35, cy + pupil[1] - pr * 0.4, pr * 0.32, pr * 0.32, fill=(255, 255, 255, 255))
        if lid is not None:   # cut the eye above the lid, then draw the lid line (a slight downward curve)
            m = Image.new('L', im.size, 0); md = ImageDraw.Draw(m)
            pts = curve((cx - RX - 4, lid + 3), (cx, lid - 4), (cx + RX + 4, lid + 3))
            md.polygon([(x * S, y * S) for x, y in pts] + [((cx + RX + 6) * S, 256 * S), ((cx - RX - 6) * S, 256 * S)], fill=255)
            e.putalpha(Image.fromarray(__import__('numpy').minimum(__import__('numpy').array(e.split()[3]), __import__('numpy').array(m))))
            d = ImageDraw.Draw(e)
            line(d, curve((cx - RX + 1, lid + 3), (cx, lid - 4), (cx + RX - 1, lid + 3)), 7)
        im.alpha_composite(e)


def brows(d, kind):
    if kind == 'inner_up':     # worry / sadness: inner ends raised
        line(d, [(56, 76), (112, 62)], 6); line(d, [(144, 62), (200, 76)], 6)
    elif kind == 'high':       # surprise: high gentle arcs
        line(d, curve((54, 70), (84, 52), (114, 66)), 6); line(d, curve((142, 66), (172, 52), (202, 70)), 6)
    elif kind == 'level_in':   # determination: low, inner ends a little down
        line(d, [(56, 72), (114, 80)], 7); line(d, [(142, 80), (200, 72)], 7)
    elif kind == 'tired':      # heavy, slightly sad
        line(d, [(58, 80), (112, 72)], 5); line(d, [(144, 72), (198, 80)], 5)


def tears(d, n=1.0):
    for k, (cx, _) in enumerate(EC):
        x = cx + (-10 if k == 0 else 10)
        d.polygon([((x - 3) * S, 148 * S), ((x + 3) * S, 148 * S), ((x + 6) * S, (150 + 30 * n) * S), ((x - 6) * S, (150 + 30 * n) * S)], fill=WATER)
        ell(d, x, 150 + 30 * n, 8, 8, fill=WATER)
        ell(d, x - 2.5, 150 + 30 * n - 2, 2.6, 2.6, fill=(235, 245, 255, 255))


def save(im, name):
    out = im.resize((256, 256), Image.LANCZOS)
    out.save(os.path.join(OUT, name + '.png'))
    round_face(out).save(os.path.join(OUT, 'dg_' + name + '.png'))


def main():
    # r_tired: lids half over the eyes
    im, d = canvas(); brows(d, 'tired'); eyes(im, pupil=(0, 9), pr=9, lid=114); d = ImageDraw.Draw(im)
    for cx, _ in EC: line(d, curve((cx - 24, 162), (cx, 170), (cx + 24, 162)), 4, fill=(20, 20, 20, 150))
    line(d, curve((106, 196), (128, 192), (150, 197)), 6); save(im, 'r_tired')
    # r_tired2: nodding off, a sliver left
    im, d = canvas(); brows(d, 'tired'); eyes(im, pupil=(0, 14), pr=9, lid=134); d = ImageDraw.Draw(im)
    for cx, _ in EC: line(d, curve((cx - 24, 164), (cx, 172), (cx + 24, 164)), 4, fill=(20, 20, 20, 150))
    line(d, curve((108, 198), (128, 195), (148, 199)), 6); save(im, 'r_tired2')
    # r_tears
    im, d = canvas(); brows(d, 'inner_up'); eyes(im, pupil=(0, 8), pr=10); d = ImageDraw.Draw(im); tears(d)
    line(d, [(104, 210), (113, 203), (122, 208), (128, 203), (134, 208), (143, 203), (152, 210)], 6); save(im, 'r_tears')
    # r_cry_smile
    im, d = canvas(); brows(d, 'inner_up'); eyes(im, pupil=(0, 2), pr=10, hi=True); d = ImageDraw.Draw(im); tears(d, 0.8)
    d.chord(B(96, 168, 160, 214), 0, 180, fill=MOUTH); d.chord(B(110, 192, 146, 222), 200, 340, fill=TONGUE)
    d.chord(B(96, 168, 160, 214), 0, 180, outline=INK, width=5 * S); save(im, 'r_cry_smile')
    # r_gasp
    im, d = canvas(); brows(d, 'high'); eyes(im, pupil=(0, 0), pr=7); d = ImageDraw.Draw(im)
    ell(d, 128, 190, 11, 14, fill=MOUTH); ell(d, 128, 190, 11, 14, outline=INK, width=5 * S); save(im, 'r_gasp')
    # r_worried_open
    im, d = canvas(); brows(d, 'inner_up'); eyes(im, pupil=(4, -3), pr=9); d = ImageDraw.Draw(im)
    ell(d, 128, 192, 13, 9, fill=MOUTH); ell(d, 128, 192, 13, 9, outline=INK, width=5 * S); save(im, 'r_worried_open')
    # r_brave
    im, d = canvas(); brows(d, 'level_in'); eyes(im, pupil=(0, 1), pr=10); d = ImageDraw.Draw(im)
    line(d, curve((106, 190), (130, 198), (152, 186)), 6); save(im, 'r_brave')
    # r_call
    im, d = canvas(); brows(d, 'high'); eyes(im, pupil=(0, -4), pr=9, hi=True); d = ImageDraw.Draw(im)
    d.chord(B(100, 170, 156, 220), 0, 180, fill=MOUTH); d.chord(B(112, 194, 144, 222), 200, 340, fill=TONGUE)
    d.chord(B(100, 170, 156, 220), 0, 180, outline=INK, width=5 * S); save(im, 'r_call')
    print('wrote 8 r_ faces + dg_ versions')


if __name__ == '__main__':
    main()
