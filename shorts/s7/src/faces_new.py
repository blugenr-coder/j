#!/usr/bin/env python3
"""The story faces docs/ASSETS.md 5.14 asked for that the acts already call (f_puff, f_soaked, f_watch), drawn in the
dot-eye c_* style of faces/c_neutral.png (black oval eyes ~14 x 28 at y 75, 6 px ink lines, 256 canvas, transparent).
Until these existed the engine drew a featureless head for them (scene.js face() caches an unknown name as an empty
canvas), so Kyle read faceless in lines 6, 24 and 27-33.  Run: python3 src/faces_new.py && python3 src/faces_glasses.py
  puff   - cheeks puffed full of hot dog: happy squint eyes, round cheek bulges, a small pursed mouth
  soaked - dripping wet: flat half-lidded eyes, a wobbly flat mouth, water drops running from the hair line
  watch  - quiet, focused: eyes with a highlight looking up, brows level, a small closed mouth
"""
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'faces')
S = 4                                      # supersampling
INK = (20, 20, 20, 255)
WATER = (122, 186, 255, 255)


def canvas():
    im = Image.new('RGBA', (256 * S, 256 * S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def eye(d, cx, cy, w=14, h=28):
    d.ellipse([(cx - w / 2) * S, (cy - h / 2) * S, (cx + w / 2) * S, (cy + h / 2) * S], fill=INK)


def arc(d, box, a0, a1, w=6):
    d.arc([v * S for v in box], a0, a1, fill=INK, width=w * S)


def line(d, pts, w=6):
    d.line([(x * S, y * S) for x, y in pts], fill=INK, width=w * S, joint='curve')
    for x, y in (pts[0], pts[-1]):
        r = w / 2
        d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=INK)


def drop(d, cx, cy, r=7):
    d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=WATER)
    d.polygon([((cx - r * 0.85) * S, (cy - r * 0.5) * S), (cx * S, (cy - r * 2.3) * S), ((cx + r * 0.85) * S, (cy - r * 0.5) * S)], fill=WATER)
    d.ellipse([(cx - r * 0.45) * S, (cy - r * 0.1) * S, (cx - r * 0.05) * S, (cy + r * 0.35) * S], fill=(235, 245, 255, 255))


def save(im, name):
    im.resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, name + '.png'))


# puff: ^ ^ squint eyes, two round cheek bulges (outline arcs), a small pursed 'o' mouth pushed sideways
im, d = canvas()
arc(d, (90, 66, 120, 92), 200, 340)
arc(d, (136, 66, 166, 92), 200, 340)
for x0 in (60, 150):                                # full cheeks: a rosy bulge each side with a short outline
    d.ellipse([x0 * S, 122 * S, (x0 + 46) * S, 164 * S], fill=(236, 120, 110, 150))
arc(d, (56, 118, 110, 170), 120, 230, 5)
arc(d, (146, 118, 200, 170), -50, 60, 5)
d.ellipse([118 * S, 146 * S, 140 * S, 164 * S], outline=INK, width=6 * S)
save(im, 'puff')

# soaked: lids flat over the eyes (half-closed), a wobbly flat mouth, drops from the hair line and one off the chin
im, d = canvas()
for cx in (105, 151):
    eye(d, cx, 82, 14, 18)
    line(d, [(cx - 13, 73), (cx + 13, 73)], 6)
line(d, [(104, 160), (116, 155), (128, 160), (140, 155), (152, 160)], 6)
drop(d, 82, 70); drop(d, 178, 104, 6); drop(d, 64, 128, 5); drop(d, 192, 150, 6)
save(im, 'soaked')

# watch: eyes with a highlight up-right (looking up at the claw), level brows, a small closed mouth
im, d = canvas()
for cx in (105, 151):
    eye(d, cx, 76, 15, 30)
    d.ellipse([(cx + 0) * S, 64 * S, (cx + 6) * S, 70 * S], fill=(255, 255, 255, 255))
    line(d, [(cx - 12, 46), (cx + 12, 46)], 6)
line(d, [(116, 158), (140, 158)], 6)
save(im, 'watch')
print('faces/puff.png faces/soaked.png faces/watch.png')
