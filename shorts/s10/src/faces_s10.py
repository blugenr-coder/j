#!/usr/bin/env python3
"""s10 new faces (ASSETS 2c), drawn in the lake round-eye style (256 x 256 RGBA, ink #141414, 6 px rims, eye ellipses
centred at (85.5, 120) / (169.5, 120), rx 37.5, ry 32.5):
  laugh   eyes squeezed shut in happy arcs (^ ^), a wide open smile with a tongue    (Daniel #13-14, Mia #14-15, #37)
  dazed   one round eye with a small wandering pupil, the other squinted shut, a wobbly line mouth (Kyle #21-22; no bruise)
  frozen  round eyes open, pupils small and centred, a flat small mouth             (grown-ups at midnight; frost is code)
Then run `python3 src/faces_glasses.py` for the dg_ (Daniel) versions.  Run: python3 src/faces_s10.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
FACES = os.path.join(HERE, '..', 'faces')
SS = 4
INK = (20, 20, 20, 255)
WHITE = (255, 255, 255, 255)
LC = [(85.5, 120.0), (169.5, 120.0)]
RX, RY, RIM = 37.5, 32.5, 6.0


def canvas():
    im = Image.new('RGBA', (256 * SS, 256 * SS), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)


def S(*v): return [x * SS for x in v]


def eye(d, cx, cy, pupil=(0, 0), pr=8.0, rx=RX, ry=RY):
    d.ellipse(S(cx - rx, cy - ry, cx + rx, cy + ry), fill=INK)
    d.ellipse(S(cx - rx + RIM, cy - ry + RIM, cx + rx - RIM, cy + ry - RIM), fill=WHITE)
    px, py = cx + pupil[0], cy + pupil[1]
    d.ellipse(S(px - pr, py - pr, px + pr, py + pr), fill=INK)


def arc_line(d, pts, w):
    d.line([(x * SS, y * SS) for x, y in pts], fill=INK, width=int(w * SS), joint='curve')
    for x, y in (pts[0], pts[-1]):   # round caps
        r = w / 2; d.ellipse(S(x - r, y - r, x + r, y + r), fill=INK)


def done(im, name):
    im.resize((256, 256), Image.LANCZOS).save(os.path.join(FACES, name + '.png')); print('wrote faces/' + name + '.png')


def laugh():
    im, d = canvas()
    for cx, cy in LC:   # ^ arcs: eyes squeezed shut with joy
        pts = [(cx - 26 + 52 * t, cy + 6 - 22 * np.sin(np.pi * t)) for t in np.linspace(0, 1, 24)]
        arc_line(d, pts, 9)
    # wide open D smile: flat top, round bottom, dark inside, pink tongue, a white upper teeth strip
    x0, x1, top, bot = 92, 164, 168, 222
    poly = [(x0, top), (x1, top)] + [(128 + (x1 - 128) * np.cos(a), top + (bot - top) * np.sin(a)) for a in np.linspace(0, np.pi, 40)]
    d.polygon([(x * SS, y * SS) for x, y in poly], fill=INK)
    inner = [(x0 + 6, top + 5), (x1 - 6, top + 5)] + [(128 + (x1 - 134) * np.cos(a), top + 5 + (bot - top - 11) * np.sin(a)) for a in np.linspace(0, np.pi, 40)]
    d.polygon([(x * SS, y * SS) for x, y in inner], fill=(70, 18, 26, 255))
    d.rectangle(S(x0 + 7, top + 5, x1 - 7, top + 13), fill=WHITE)
    d.ellipse(S(112, 196, 144, 218), fill=(232, 96, 116, 255))
    # keep the tongue inside the mouth: re-cut with the inner mask
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(x * SS, y * SS) for x, y in inner], fill=255)
    arr = np.array(im); outside = (np.array(m) == 0)
    tongue = (arr[..., 0] == 232) & (arr[..., 1] == 96)
    arr[tongue & outside] = INK
    im = Image.fromarray(arr, 'RGBA')
    done(im, 'laugh')


def dazed():
    im, d = canvas()
    eye(d, *LC[0], pupil=(6, -5), pr=7)           # left: open, pupil drifting
    cx, cy = LC[1]                                 # right: squinted shut (a slightly wavy line, a little brow-pinch)
    arc_line(d, [(cx - 24 + 48 * t, cy + 2 + 3 * np.sin(np.pi * 2 * t)) for t in np.linspace(0, 1, 24)], 8)
    arc_line(d, [(cx - 20, cy - 36), (cx + 16, cy - 28)], 7)
    # wobbly mouth
    arc_line(d, [(100 + 56 * t, 190 + 5 * np.sin(np.pi * 3 * t)) for t in np.linspace(0, 1, 40)], 7)
    done(im, 'dazed')


def frozen():
    im, d = canvas()
    for cx, cy in LC: eye(d, cx, cy, pupil=(0, 0), pr=6)
    arc_line(d, [(114, 186), (142, 186)], 7)
    done(im, 'frozen')


if __name__ == '__main__':
    laugh(); dazed(); frozen()
