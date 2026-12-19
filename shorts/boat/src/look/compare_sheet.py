#!/usr/bin/env python3
"""docs/look_compare.jpg: reference main kid / faces / adults / extras against ours.  python3 -I src/look/compare_sheet.py <work> <out>
<work> holds f_v1..f_v4 (reference frames every 0.5 s, NNNN.jpg), r5 (the 115 stills), ours/ and h3/ (src/look_lineup.js renders)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
W0, out = sys.argv[1], sys.argv[2]
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; f1 = ImageFont.truetype(FB, 30); f2 = ImageFont.truetype(FB, 17)
fr = lambda v, t: os.path.join(W0, 'f_' + v, '%04d.jpg' % (int(t * 2) + 1))
def tile(p, h, crop=None):
    im = Image.open(p).convert('RGB')
    if crop: im = im.crop(crop)
    return im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
def row(items, h, gap=6):
    ims = [(tile(p, h, c), lab) for p, c, lab in items]; w = sum(i.width for i, _ in ims) + gap * (len(ims) - 1)
    S = Image.new('RGB', (w, h), (18, 18, 18)); d = ImageDraw.Draw(S); x = 0
    for im, lab in ims:
        S.paste(im, (x, 0)); d.text((x + 6, h - 24), lab, fill=(255, 235, 60), font=f2, stroke_width=3, stroke_fill=(0, 0, 0)); x += im.width + gap
    return S
R5 = lambda n: os.path.join(W0, 'r5', 'r%03d.jpg' % n); O = lambda n: os.path.join(W0, 'ours', n + '.png'); H = lambda n: os.path.join(W0, 'h3', 'o_' + n + '.png')
rows = [
 ('1  MAIN KID   reference', row([(fr('v1', 30), None, 'v1 30 s'), (fr('v2', 9), None, 'v2 9 s'), (fr('v4', 96), None, 'v4 96 s'), (fr('v1', 80), None, 'v1 80 s'), (R5(36), None, '#5 still 36')], 560),
  'ours: Daniel, rules applied (dn_ faces, skin #f1dcc0, folds levelled) / as loaded today', row([(O('k1'), None, 'dn_happy'), (O('k2'), None, 'dn_c_angry'), (O('k3'), None, 'dn_sad + Mia worried'), (O('k1raw'), None, 'no rules: asset as is')], 560)),
 ('2  FACES   reference', row([(os.path.join(W0, 'ref', 'face_%d.jpg' % i), None, l) for i, l in enumerate(['v1 30 s', 'v2 31 s', 'v1 24 s', 'v1 112 s', 'v4 58 s', 'v1 82 s', 'v4 24 s', 'v1 136 s'])], 215),
  'ours: pass-2 faces on Daniel\'s head (he wears the dn_ copy: same drawing + wire frames, row 1)', row([(H(n), (20, 0, 280, 250), n) for n in 'happy,c_angry,scream,c_cry_smile,grin,c_worried_open,c_grin,c_cry'.split(',')], 286)),
 ('3  ADULTS   reference', row([(fr('v2', 94), None, 'v2 94 s mayor'), (fr('v4', 54), None, 'v4 54 s teacher'), (fr('v3', 20), None, 'v3 20 s'), (fr('v2', 30), None, 'v2 30 s shopkeeper'), (R5(114), None, '#5 still 114')], 560),
  'ours', row([(O('a_mayor'), None, 'Mayor c_stern'), (O('a_dad'), None, 'Dad happy'), (O('a_mom'), None, 'Mom worried'), (O('a_fish'), None, 'fisherman c_sus')], 560)),
 ('4  EXTRAS   reference', row([(fr('v3', 8), None, 'v3 8 s'), (fr('v2', 93), None, 'v2 93 s'), (fr('v1', 25), None, 'v1 25 s'), (fr('v3', 33), None, 'v3 33 s'), (R5(4), None, '#5 still 4')], 560),
  'ours: outfit-safe crowd, earth repaint / the same avatars as loaded', row([(O('c_crowd'), None, 'rule 5.5 applied'), (O('c_crowd_raw'), None, 'as loaded')], 560)),
]
WID = max(a.width + b.width for _, a, _, b in rows) + 30; Ht = sum(a.height + 44 for _, a, _, _ in rows)
S = Image.new('RGB', (WID, Ht), (18, 18, 18)); d = ImageDraw.Draw(S); y = 0
for la, a, lb, b in rows:
    d.text((8, y + 5), la, fill=(255, 255, 255), font=f1); d.text((a.width + 30, y + 9), lb.upper()[:1] + lb[1:], fill=(120, 220, 255), font=ImageFont.truetype(FB, 22)); y += 44
    S.paste(a, (0, y)); S.paste(b, (a.width + 30, y)); d.rectangle([a.width + 10, y, a.width + 18, y + a.height], fill=(255, 0, 255)); y += a.height
S.save(out, quality=88); print(out, S.size)
