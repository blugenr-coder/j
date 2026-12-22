#!/usr/bin/env python3
"""Daniel's glasses on every face decal: faces/<name>.png -> faces/dg_<name>.png  (run: python3 src/faces_glasses.py)

Daniel (av2_daniel) must ALWAYS wear his glasses. In the lake faces his glasses ARE the big round rimmed eyes
(neutral, worried, terror, sad, happy, talk, grin, shock, scream, evil, blank, cry: two white lenses with a ~6 px
#141414 rim, centred at (85.5, 120) / (169.5, 120), outer radius 37.5 on the 256 canvas). The dot-eye c_* faces and
the blink face (sleep) have no lenses, so he lost his glasses whenever a shot gave him one of those.

The engine (scene.js makeChar(.., { glasses: true })) swaps every face of a glasses character for its dg_ version:
  * round-eye faces: unchanged, plus a bridge between the two lenses (so the pair reads as one pair of glasses);
  * dot-eye faces + sleep: the same two lenses as the round faces (white, the same rim), the face's eye on each side
    moved into the middle of its lens (scaled down if it is wider/taller than the lens), the brows put just above the
    lenses, tears falling from under the lenses, the mouth moved down (and scaled if needed) to clear the lenses;
    the same bridge.
Pure function of the source PNGs: re-running it rebuilds the same files.
"""
import glob, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
FACES = os.path.join(HERE, '..', 'faces')
ROUND = {'blank', 'cry', 'evil', 'grin', 'happy', 'neutral', 'sad', 'scream', 'shock', 'talk', 'terror', 'worried', 'frozen'}   # s10: + frozen
SKIP = {'dazed'}   # s10: Kyle's face only (one shut eye has no lens layout); Daniel never wears it
LC = [(85.5, 120.0), (169.5, 120.0)]   # lens centres of the round-eye faces
RO, RIM = 37.5, 6.0                     # outer radius, rim width
INK = (20, 20, 20, 255)
SS = 4                                  # supersampling for the drawn rims


def comps(mask, min_px=12):
    lab, n = ndimage.label(mask)
    out = []
    for k in range(1, n + 1):
        m = lab == k
        if m.sum() < min_px: continue
        ys, xs = np.where(m)
        out.append(dict(m=m, x0=xs.min(), x1=xs.max(), y0=ys.min(), y1=ys.max(), cx=(xs.min() + xs.max()) / 2, cy=(ys.min() + ys.max()) / 2, n=m.sum()))
    return out


def layer(src, mask):
    a = src.copy(); a[~mask] = 0; return Image.fromarray(a, 'RGBA')


def paste_t(dst, img, bb, dx, dy, s=1.0, anchor=None):
    """paste the bbox bb=(x0,y0,x1,y1) of RGBA img into dst moved by (dx, dy), scaled by s around anchor (default bbox centre)"""
    x0, y0, x1, y1 = bb
    crop = img.crop((x0, y0, x1 + 1, y1 + 1))
    ax, ay = anchor if anchor else ((x0 + x1) / 2, (y0 + y1) / 2)
    if abs(s - 1) > 1e-3:
        w, h = crop.size; crop = crop.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    nx = ax + dx + (x0 - ax) * s; ny = ay + dy + (y0 - ay) * s
    dst.alpha_composite(crop, (int(round(nx)), int(round(ny))))


def rims(size, lenses, bridge_y=None, fill=False):
    """lenses: [(cx, cy, ro)]; draws white fills (fill=True) or the ink rims + the bridge, supersampled"""
    big = Image.new('RGBA', (size * SS, size * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    for cx, cy, ro in lenses:
        bx = [(cx - ro) * SS, (cy - ro) * SS, (cx + ro) * SS, (cy + ro) * SS]
        if fill: d.ellipse(bx, fill=(255, 255, 255, 255))
        else: d.ellipse(bx, outline=INK, width=int(RIM * SS))
    if not fill and bridge_y is not None and len(lenses) == 2:
        (ax, ay, ar), (bx_, by, br) = lenses
        xa, xb = ax + ar - RIM * 0.6, bx_ - br + RIM * 0.6
        if xb - xa > 2:   # a slightly arched bridge between the two rims
            pts = [((xa + (xb - xa) * t) * SS, (bridge_y - 3.0 * np.sin(np.pi * t)) * SS) for t in np.linspace(0, 1, 12)]
            d.line(pts, fill=INK, width=int(5 * SS), joint='curve')
    return big.resize((size, size), Image.LANCZOS)


def round_face(src):
    """round-eye face: keep it, add the bridge between the two lens components"""
    a = np.array(src); al = a[..., 3] > 40
    cs = [c for c in comps(al) if c['x1'] - c['x0'] >= 50 and c['y1'] - c['y0'] >= 35 and c['cy'] > 60]
    out = src.copy()
    L = sorted([c for c in cs if c['cx'] < 128], key=lambda c: -c['n'])[:1]
    R = sorted([c for c in cs if c['cx'] >= 128], key=lambda c: -c['n'])[:1]
    if L and R and R[0]['x0'] - L[0]['x1'] > 2:   # two separate lenses (terror's touch: no room for a bridge)
        l, r = L[0], R[0]
        # the lens equator: the rows where the left lens reaches its inner edge / the right lens its inner edge
        ry = np.where(l['m'][:, int(l['x1']) - 1:int(l['x1']) + 1].any(1))[0].tolist() + np.where(r['m'][:, int(r['x0']):int(r['x0']) + 2].any(1))[0].tolist()
        by = float(np.mean(ry)) - 4
        big = Image.new('RGBA', (src.size[0] * SS, src.size[1] * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
        xa, xb = l['x1'] - 2, r['x0'] + 2
        pts = [((xa + (xb - xa) * t) * SS, (by - 3.0 * np.sin(np.pi * t)) * SS) for t in np.linspace(0, 1, 12)]
        d.line(pts, fill=INK, width=int(5 * SS), joint='curve')
        out.alpha_composite(big.resize(src.size, Image.LANCZOS))
    return out


def dot_face(src):
    a = np.array(src); al = a[..., 3] > 40
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    tear = al & (b > r + 40)
    body = al & ~tear
    cs = comps(body)
    # the mouth: the biggest component in the lower part reaching across the middle
    low = [c for c in cs if c['cy'] > 115 and c['x0'] < 140 and c['x1'] > 116]
    mouth = max(low, key=lambda c: c['n']) if low else None
    upper = [c for c in cs if c is not mouth and c['cy'] < (mouth['y0'] if mouth else 256)]
    W = src.size[0]
    out = Image.new('RGBA', src.size, (0, 0, 0, 0))
    lenses = [(LC[0][0], LC[0][1], RO), (LC[1][0], LC[1][1], RO)]
    out.alpha_composite(rims(W, lenses, fill=True))
    ri = RO - RIM - 3   # inner usable radius
    brow_layer, eye_layer = Image.new('RGBA', src.size, (0, 0, 0, 0)), Image.new('RGBA', src.size, (0, 0, 0, 0))
    side_shift = {}
    for side in (0, 1):
        sc = [c for c in upper if (c['cx'] < 128) == (side == 0)]
        if not sc: continue
        sc.sort(key=lambda c: c['cy'])
        eye = sc[-1]; brows = sc[:-1]
        # (a face with one arc per side high up, like c_happy's ^ ^, has that arc as its eye: it goes into the lens)
        lx, ly = LC[side]
        ew, eh = eye['x1'] - eye['x0'] + 1, eye['y1'] - eye['y0'] + 1
        s = min(0.8, (2 * ri * 0.80) / max(ew, eh * 0.9))   # a little smaller: an eye behind the lens
        dx, dy = lx - eye['cx'], ly - eye['cy']
        side_shift[side] = (dx, dy)
        paste_t(eye_layer, layer(a, eye['m']), (eye['x0'], eye['y0'], eye['x1'], eye['y1']), dx, dy, s)
        for bw in brows:   # brows sit just above the lens (bottom 3 px over the rim), keep their x offset from the eye
            bdy = (ly - RO - 3) - bw['y1']
            paste_t(brow_layer, layer(a, bw['m']), (bw['x0'], bw['y0'], bw['x1'], bw['y1']), dx * 0.85, bdy)
    # clip the eyes to the inside of the lenses
    clip = rims(W, [(x, y, RO - RIM * 0.5) for x, y, _ in lenses], fill=True)
    ea = np.array(eye_layer); ea[..., 3] = (ea[..., 3].astype(int) * (np.array(clip)[..., 3].astype(int)) // 255).astype(np.uint8)
    out.alpha_composite(Image.fromarray(ea, 'RGBA'))
    out.alpha_composite(rims(W, lenses, bridge_y=LC[0][1] - RO * 0.16))
    # the mouth: clear of the lenses (top >= lens bottom + 6), bottom <= 238, scaled to fit if needed
    if mouth:
        top_min, bot_max = LC[0][1] + RO + 6, 238
        mh = mouth['y1'] - mouth['y0'] + 1
        s = min(1.0, (bot_max - top_min) / mh)
        ny0 = max(mouth['y0'], top_min)
        if ny0 + mh * s > bot_max: ny0 = bot_max - mh * s
        paste_t(out, layer(a, mouth['m']), (mouth['x0'], mouth['y0'], mouth['x1'], mouth['y1']), 0, ny0 - mouth['y0'], s, anchor=(mouth['cx'], mouth['y0']))
    # tears: fall from under each lens (moved with that side's eye, top at the lens' lower rim)
    for c in comps(tear, 8):
        side = 0 if c['cx'] < 128 else 1
        if side not in side_shift: continue
        dx, dy = side_shift[side]
        tdy = max(c['y0'] + dy, LC[side][1] + RO * 0.55) - c['y0']
        paste_t(out, layer(a, c['m']), (c['x0'], c['y0'], c['x1'], c['y1']), dx * 0.9, tdy)
    out.alpha_composite(brow_layer)
    return out


def main():
    n = 0
    for f in sorted(glob.glob(os.path.join(FACES, '*.png'))):
        name = os.path.basename(f)[:-4]
        if name.startswith('dg_') or name in SKIP: continue
        src = Image.open(f).convert('RGBA')
        out = round_face(src) if name in ROUND else dot_face(src)
        out.save(os.path.join(FACES, 'dg_' + name + '.png')); n += 1
    print('wrote', n, 'dg_ faces')


if __name__ == '__main__':
    main()
