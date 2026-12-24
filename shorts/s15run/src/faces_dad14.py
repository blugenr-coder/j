#!/usr/bin/env python3
"""#14 HUMAN DAD's face overlays (faces/dad14_*.png).  Run: python3 src/faces_dad14.py

Dad wears the same clean round-eye faces as Mom / Daniel in #13 (neutral.png, happy.png, talk.png ... the r_ / c_ faces); the
avatar's 3D 'mustache' accessory (a scribbly black hair card that covered the bottom of his eyes = the 'goggly' read) is hidden
by cast14.js, which composites these three overlays onto whatever face he wears (after erasing the drawn brows):

  dad14_stache   a neat, trimmed moustache (dark brown, the hair colour), between the eye bottoms (y 153) and the mouths
                 (top >= 167 on every face he uses): rounded top, a soft centre notch, ends tapering a little down
  dad14_brows    'no eyebrows': two small singed pink patches exactly where the brows were (brow line y ~70), soft edged, a
                 faint shine and a few tiny singed stubble dots: subtle, readable in a close-up
  dad14_flour    a floury smudge on his left cheek (a thumb swipe + dust)

Same canvas as src/faces_r14.py (256 x 256, drawn at 4x and downsampled).
"""
import os
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'faces')
S = 4
HAIR = (50, 32, 23, 255)         # av2_dad's dark_brown buzz cut, a touch darker (reads next to the black eye rims)
HAIR_HI = (92, 62, 44, 255)
INK = (28, 18, 14, 255)


def canvas():
    return Image.new('RGBA', (256 * S, 256 * S), (0, 0, 0, 0))


def save(im, name):
    im.resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, name + '.png'))


def catmull(pts, n=10, closed=True):
    out = []; m = len(pts)
    rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    return out


def stache():
    im = canvas(); d = ImageDraw.Draw(im)
    # outline (clockwise from the left tip): top edge, right tip, bottom edge with a soft centre notch
    P = [(99, 170.5), (104, 163), (113, 158.2), (122, 157.4), (128, 159.6), (134, 157.4), (143, 158.2), (152, 163), (157, 170.5),
         (151, 171.4), (143, 169.6), (135, 170.6), (128, 168.4), (121, 170.6), (113, 169.6), (105, 171.4)]
    P = [(128 + (x - 128) * 1.28, 164.5 + (y - 164.5) * 1.22) for x, y in P]   # (a touch bigger: it reads at medium distance)
    poly = [(x * S, y * S) for x, y in catmull(P, 12)]
    d.polygon(poly, fill=INK)
    # the fill, inset ~1.4 px (the dark rim stays as a fine outline)
    cx, cy = 128, 165
    inner = [(cx + (x - cx) * 0.95, cy + (y - cy) * 0.82) for x, y in catmull(P, 12)]
    d.polygon([(x * S, y * S) for x, y in inner], fill=HAIR)
    # combed hair strokes, fanning out from the centre parting
    for k in range(9):
        u = (k + 0.5) / 9
        for s in (-1, 1):
            x0 = 128 + s * (3 + u * 22); y0 = 160.5 + u * 2.6
            d.line([(x0 * S, y0 * S), ((x0 + s * 3.2) * S, (y0 + 6.5 - u * 1.4) * S)], fill=HAIR_HI, width=int(1.1 * S))
    # a soft top highlight
    hl = canvas(); dh = ImageDraw.Draw(hl)
    for s in (-1, 1):
        dh.ellipse([((128 + s * 13) - 8) * S, 159.6 * S, ((128 + s * 13) + 8) * S, 162.4 * S], fill=(170, 130, 100, 90))
    hl = hl.filter(ImageFilter.GaussianBlur(1.5 * S))
    mask = im.split()[3]
    hl.putalpha(Image.composite(hl.split()[3], Image.new('L', im.size, 0), mask))
    im.alpha_composite(hl)
    return im


def brows():
    im = canvas()
    lay = canvas(); d = ImageDraw.Draw(lay)
    # the brow line of the round faces: brows ~ (56..112, 62..78) / (144..200, 62..78): patch centres slightly inside
    for cx, tilt in ((84, 1), (172, -1)):
        d.ellipse([(cx - 23) * S, (70 - 7.5) * S, (cx + 23) * S, (70 + 7.5) * S], fill=(232, 128, 122, 150))
        d.ellipse([(cx - 15) * S, (69 - 4.5) * S, (cx + 15) * S, (69 + 4.5) * S], fill=(226, 108, 104, 70))
    lay = lay.filter(ImageFilter.GaussianBlur(3.2 * S))
    im.alpha_composite(lay)
    # a faint shine across each patch (healing skin)
    sh = canvas(); d = ImageDraw.Draw(sh)
    for cx in (84, 172):
        d.ellipse([(cx - 10) * S, 65.5 * S, (cx + 8) * S, 68.5 * S], fill=(255, 236, 228, 80))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(1.0 * S)))
    # a few tiny singed stubble dots along the old brow line
    d = ImageDraw.Draw(im)
    import random
    rnd = random.Random(14)
    for cx in (84, 172):
        for k in range(9):
            x = cx - 18 + k * 4.5 + rnd.uniform(-1.2, 1.2); y = 70 + rnd.uniform(-3.0, 3.0) - 2.0 * (1 - ((x - cx) / 20) ** 2)
            r = rnd.uniform(0.55, 0.9)
            d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=(70, 44, 36, 150))
    return im


def flour():
    im = canvas(); lay = canvas(); d = ImageDraw.Draw(lay)
    # a thumb swipe on his left cheek (image left), slanting down-out, under the eye, clear of the moustache
    d.ellipse([46 * S, 168 * S, 82 * S, 182 * S], fill=(255, 252, 244, 150))
    d.ellipse([54 * S, 172 * S, 74 * S, 179 * S], fill=(255, 253, 248, 130))
    lay = lay.rotate(-14, center=(64 * S, 175 * S), resample=Image.BICUBIC)
    im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(2.2 * S)))
    d = ImageDraw.Draw(im)
    import random
    rnd = random.Random(7)
    for k in range(16):
        x, y = rnd.uniform(44, 86), rnd.uniform(164, 190); r = rnd.uniform(0.5, 1.2)
        d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=(255, 253, 248, 200))
    return im


def main():
    save(stache(), 'dad14_stache'); save(brows(), 'dad14_brows'); save(flour(), 'dad14_flour')
    print('wrote faces/dad14_stache.png, dad14_brows.png, dad14_flour.png')


if __name__ == '__main__':
    main()
