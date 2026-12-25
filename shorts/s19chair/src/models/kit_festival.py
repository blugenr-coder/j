# Festival + lake kit for "never look at the lake after dark" (Roblox-Studio chunky-part look, warm palette).
# Exports 9 GLBs (fs_*) into assets/. Conventions: Blender Z-up, 1 unit = 1 scene unit (avatar 2.4 tall),
# FRONT faces -Y, origin = ground centre of the footprint. Night-glowing parts use material 'LampGlass'.
# Run:  cd /home/user/j/shorts/lake && python3 src/models/kit_festival.py [fs_name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import kit_street as ks
from kit_street import (box, pmat, uvbox, fix, lth, rod, blob, ico, torus, prism, decal, rect, join_all, join_list,
                        tris, fbm, value_noise, tex_wood, lampglass, M_iron)

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TMP = os.path.join(ROOT, 'build', 'tex_festival'); os.makedirs(TMP, exist_ok=True)
FD = '/usr/share/fonts/truetype/'
F_SERIF = FD + 'freefont/FreeSerifBold.ttf'
F_SANS = FD + 'dejavu/DejaVuSans-Bold.ttf'
F_SLAB = FD + 'dejavu/DejaVuSerif-Bold.ttf'
for _f in (F_SERIF, F_SLAB):
    if not os.path.exists(_f): F_SERIF = F_SLAB = F_SANS

def _one_uv():
    """Every mesh gets exactly one UV layer named 'UVMap' so joins never split UVs into TEXCOORD_0/1."""
    for o in bpy.context.scene.objects:
        if o.type != 'MESH': continue
        uvs = o.data.uv_layers
        if not len(uvs): uvs.new(name='UVMap')
        keep = uvs.active if uvs.active else uvs[0]
        for u in [u for u in uvs if u.name != keep.name]: uvs.remove(u)
        uvs[0].name = 'UVMap'

_join_all = join_all
def join_all(name, keep=()):
    _one_uv(); return _join_all(name, keep)

# ====================================================================== textures
TEXCACHE = {}
def texfile(key, fn):
    if key not in TEXCACHE:
        a = fn(); p = os.path.join(TMP, key + '.jpg')
        Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).save(p, quality=88); TEXCACHE[key] = p
    return TEXCACHE[key]

def imat(name, key, fn, rough=0.7, metal=0.0):
    m = pmat(name, (1, 1, 1), rough, metal); nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(texfile(key, fn)); t.image.pack()
    nt.links.new(t.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m

def wood(name, base=(0.50, 0.32, 0.17), seed=3, planks=4, rough=0.78, vertical=False):
    """Wood texture; vertical=True turns the grain/planks to run along v (for posts and upright boards)."""
    fn = (lambda: tex_wood(256, base, planks, seed).transpose(1, 0, 2).copy()) if vertical else (lambda: tex_wood(256, base, planks, seed))
    return imat(name, f'wood_{seed}_{planks}_{int(base[0]*100)}_{int(vertical)}', fn, rough)

def cyl_uv(o, su=1.0, sv=1.0):
    """Cylindrical UVs around the object's local Z (lathes have none): u = angle, v = height."""
    bm = bmesh.new(); bm.from_mesh(o.data); lay = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        c = f.calc_center_median(); ac = math.atan2(c.y, c.x)
        for l in f.loops:
            a = math.atan2(l.vert.co.y, l.vert.co.x)
            if a - ac > math.pi: a -= 2 * math.pi
            if ac - a > math.pi: a += 2 * math.pi
            l[lay].uv = (a / (2 * math.pi) * su, l.vert.co.z * sv)
    bm.to_mesh(o.data); bm.free(); return o

def weather(a, seed, amt=0.25):
    """Grime / sun-fade multiplier over an HxWx3 image in [0,1]."""
    h, w = a.shape[:2]; n = fbm(max(h, w), seed, (3, 6, 12, 24))[:h, :w]
    return np.clip(a * (1 - amt + amt * 1.2 * n)[..., None], 0, 1)

def to_arr(img): return np.asarray(img.convert('RGB')).astype(np.float32) / 255

def tex_painted_planks(size=256, paint=(0.30, 0.55, 0.55), top=(0.88, 0.84, 0.74), rows=6, seed=5):
    """Chipped painted boat strakes: planks along u, top strake a cream sheer stripe, wood showing through chips."""
    base = tex_wood(size, (0.42, 0.28, 0.16), rows, seed)
    yy = np.mgrid[0:size, 0:size][0] / size
    row = np.floor(yy * rows).astype(int)                      # row 0 = image top = v 1 (gunwale)
    col = np.where((row == 0)[..., None], np.array(top), np.array(paint))
    r = np.random.default_rng(seed); tint = r.uniform(0.9, 1.08, rows)[row]
    gap = (yy * rows) % 1; seam = np.clip(np.minimum(gap, 1 - gap) * size / rows / 1.6, 0.45, 1)
    chips = fbm(size, seed + 9, (16, 32, 64, 128)); chip = (chips > 0.72)[..., None]
    painted = col * tint[..., None] * seam[..., None] * (0.88 + 0.2 * fbm(size, seed + 2, (4, 8, 16)))[..., None]
    out = np.where(chip, base * 0.9, painted)
    # waterline grime band on the lowest strakes
    out = out * (1 - 0.35 * np.clip((yy - 0.8) / 0.2, 0, 1))[..., None]
    return np.clip(out, 0, 1)

def tex_stripes(size=128, c1=(0.72, 0.10, 0.09), c2=(0.93, 0.88, 0.76), n=2, seed=4):
    xx = np.mgrid[0:size, 0:size][1] / size
    s = (np.floor(xx * n * 2) % 2)[..., None]
    a = np.array(c1) * (1 - s) + np.array(c2) * s
    return weather(np.broadcast_to(a, (size, size, 3)).copy(), seed, 0.18)

def tex_canvas(rgb, size=128, seed=6):
    n = fbm(size, seed, (8, 16, 32)); r = np.random.default_rng(seed)
    weave = 0.93 + 0.07 * ((np.indices((size, size)).sum(0) % 2))
    a = np.array(rgb)[None, None] * (0.86 + 0.22 * n)[..., None] * weave[..., None]
    return np.clip(a, 0, 1)

def tex_check(size=256, n=8, c1=(0.78, 0.12, 0.10), c2=(0.95, 0.93, 0.88), seed=2):
    yy, xx = np.mgrid[0:size, 0:size] / size
    fx = (np.floor(xx * n) % 2); fy = (np.floor(yy * n) % 2)
    a = np.array(c2)[None, None] * np.ones((size, size, 1))
    red = np.array(c1)
    a = np.where(((fx + fy) == 2)[..., None], red, a)                                     # full squares
    a = np.where(((fx + fy) == 1)[..., None], (red + np.array(c2)) / 2 * 1.02, a)          # gingham half-tone
    return weather(a, seed, 0.12)

def tex_ring(size=64): return np.ones((size, size, 3)) * np.array([0.9, 0.9, 0.9])

def text_fit(d, text, font_path, maxw, maxh):
    s = int(maxh)
    while s > 8:
        f = ImageFont.truetype(font_path, s); bb = d.textbbox((0, 0), text, font=f)
        if bb[2] - bb[0] <= maxw and bb[3] - bb[1] <= maxh: return f, bb
        s -= 2
    f = ImageFont.truetype(font_path, 8); return f, d.textbbox((0, 0), text, font=f)

def draw_center(d, text, font_path, cx, cy, maxw, maxh, fill, stroke=0, stroke_fill=None):
    f, bb = text_fit(d, text, font_path, maxw, maxh)
    d.text((cx - (bb[2] - bb[0]) / 2 - bb[0], cy - (bb[3] - bb[1]) / 2 - bb[1]), text, font=f, fill=fill,
           stroke_width=stroke, stroke_fill=stroke_fill)

def painted_mask(W, H, lines, font_path, seed, boxes, jitter=1.0, drips=True):
    """Hand-painted text mask: per-letter wobble/rotation, warped outlines, dry-brush edges and paint drips."""
    r = np.random.default_rng(seed)
    big = 2; Wb, Hb = W * big, H * big
    m = Image.new('L', (Wb, Hb), 0)
    for text, (cx, cy, mw, mh) in zip(lines, boxes):
        cx, cy, mw, mh = cx * big, cy * big, mw * big, mh * big
        d0 = ImageDraw.Draw(Image.new('L', (8, 8)))
        f, bb = text_fit(d0, text, font_path, mw * 0.94, mh)
        tw = bb[2] - bb[0]; x = cx - tw / 2
        fs = f.size
        for ch in text:
            adv = d0.textlength(ch, font=f)
            if ch != ' ':
                sz = int(fs * r.uniform(0.9, 1.1)); ff = ImageFont.truetype(font_path, sz)
                tile = Image.new('L', (int(sz * 1.8), int(sz * 1.8)), 0); dt = ImageDraw.Draw(tile)
                cb = dt.textbbox((0, 0), ch, font=ff)
                dt.text((tile.width / 2 - (cb[2] + cb[0]) / 2, tile.height / 2 - (cb[3] + cb[1]) / 2), ch, font=ff, fill=255)
                tile = tile.rotate(r.uniform(-9, 9) * jitter, resample=Image.BICUBIC)
                px = x + adv / 2 - tile.width / 2 + r.uniform(-2, 2) * big * jitter
                py = cy - tile.height / 2 + r.uniform(-4, 4) * big * jitter
                m.paste(255, (int(px), int(py)), tile)
            x += adv * 1.0
    a = np.asarray(m).astype(np.float32) / 255
    # warp (wobbly brush outlines)
    n1 = value_noise(max(Wb, Hb), 24, seed + 1)[:Hb, :Wb] - 0.5; n2 = value_noise(max(Wb, Hb), 24, seed + 2)[:Hb, :Wb] - 0.5
    yy, xx = np.mgrid[0:Hb, 0:Wb]
    sx = np.clip((xx + n1 * 7 * big).astype(int), 0, Wb - 1); sy = np.clip((yy + n2 * 7 * big).astype(int), 0, Hb - 1)
    a = a[sy, sx]
    if drips:
        img = Image.fromarray((a * 255).astype(np.uint8)); dd = ImageDraw.Draw(img)
        cols = np.where(a.max(0) > 0.5)[0]
        for _ in range(int(len(cols) / (9 * big))):
            c = int(r.choice(cols)); ys = np.where(a[:, c] > 0.5)[0]
            # find bottoms of strokes in this column
            bottoms = ys[np.append(np.diff(ys) > 1, True)]
            yb = int(r.choice(bottoms)); L = r.uniform(6, 42) * big * (r.random() ** 1.5 + 0.2); wdt = r.uniform(1.5, 3.5) * big
            dd.line([(c, yb - 2), (c + r.uniform(-1, 1), yb + L)], fill=255, width=int(wdt))
            dd.ellipse([c - wdt * 0.9, yb + L - wdt * 0.6, c + wdt * 0.9, yb + L + wdt * 1.3], fill=255)
        a = np.asarray(img).astype(np.float32) / 255
    # dry-brush: rough threshold of a blurred mask against noise
    b = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6 * big))).astype(np.float32) / 255
    nn = fbm(max(Wb, Hb), seed + 5, (16, 48, 96, 160))[:Hb, :Wb]
    a = np.clip((b - 0.30 - 0.35 * (nn - 0.5)) * 6, 0, 1)
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    return a

def tex_warning(W=512, H=256):
    """Weathered grey-brown 3-plank board, hand-painted blood-red creepy text with drips + scratches."""
    w = tex_wood(512, (0.46, 0.38, 0.30), 6, 21)[:256]                     # 3 planks over the board height
    w = np.asarray(Image.fromarray((w * 255).astype(np.uint8)).resize((W, H))).astype(np.float32) / 255
    g = w.mean(-1, keepdims=True); w = 0.55 * w + 0.45 * g                  # sun-bleached
    w = weather(w, 30, 0.35)
    yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
    vign = 1 - 0.35 * (np.abs(xx - 0.5) * 2) ** 3 - 0.3 * (np.abs(yy - 0.5) * 2) ** 3; w = w * vign[..., None]
    lines = ['NEVER LOOK AT', 'THE LAKE', 'AFTER DARK']
    boxes = [(W / 2, H * 0.20, W * 0.86, H * 0.20), (W / 2, H * 0.50, W * 0.70, H * 0.25), (W / 2, H * 0.79, W * 0.80, H * 0.21)]
    m = painted_mask(W, H, lines, F_SERIF, 7, boxes)
    nn = fbm(512, 77, (8, 16, 32))[:H, :W]
    paint = np.array([0.42, 0.03, 0.02])[None, None] * (0.75 + 0.5 * nn)[..., None]
    out = w * (1 - m[..., None] * 0.97) + paint * m[..., None]
    # dark soak halo + scratches through everything
    halo = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255
    out = out * (1 - 0.25 * halo[..., None] * (1 - m[..., None]))
    img = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img); r = np.random.default_rng(3)
    for _ in range(7):
        x0, y0 = r.uniform(0, W), r.uniform(0, H); ang = r.uniform(-0.6, 0.6); L = r.uniform(15, 70)
        d.line([(x0, y0), (x0 + L * math.cos(ang), y0 + L * math.sin(ang))], fill=(118, 104, 90), width=1)
    for (px, py) in ((14, 40), (W - 14, 40), (14, 128), (W - 14, 128), (14, 214), (W - 14, 214)):   # nail heads
        d.ellipse([px - 4, py - 4, px + 4, py + 4], fill=(40, 34, 30)); d.ellipse([px - 4, py + 3, px + 3, py + 12], fill=(95, 50, 30))
    return to_arr(img)

def tex_noswim(W=512, H=256):
    """Cream enamel board, red border, 'NO SWIMMING / AFTER DARK', rust streaks."""
    img = Image.new('RGB', (W, H), (236, 228, 205)); d = ImageDraw.Draw(img)
    d.rounded_rectangle([8, 8, W - 9, H - 9], radius=18, outline=(170, 25, 20), width=12)
    d.rectangle([20, 20, W - 21, 74], fill=(170, 25, 20))
    draw_center(d, 'DANGER', F_SANS, W / 2, 47, W * 0.6, 42, (245, 238, 220))
    draw_center(d, 'NO SWIMMING', F_SANS, W / 2, 124, W * 0.86, 60, (25, 22, 20))
    draw_center(d, 'AFTER DARK', F_SANS, W / 2, 196, W * 0.70, 56, (170, 25, 20))
    a = to_arr(img); a = weather(a, 12, 0.22)
    r = np.random.default_rng(5); rust = np.zeros((H, W))
    for _ in range(9):                                       # rust streaks dripping from the top screws/edge
        x = int(r.uniform(10, W - 10)); L = int(r.uniform(20, 110)); wdt = int(r.uniform(2, 6))
        rust[0:L, max(0, x - wdt):x + wdt] += np.linspace(0.7, 0, L)[:, None]
    rust = np.asarray(Image.fromarray((np.clip(rust, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32) / 255
    a = a * (1 - rust[..., None] * 0.6) + np.array([0.45, 0.22, 0.08]) * rust[..., None] * 0.6
    chips = fbm(512, 41, (16, 32, 64))[:H, :W] > 0.75
    a = np.where(chips[..., None], a * 0.55 + np.array([0.25, 0.22, 0.2]) * 0.45, a)
    return np.clip(a, 0, 1)

def tex_banner(W=256, H=512):
    """Vertical festival banner: maroon cloth, gold border, crescent moon + stars, LAKE / FESTIVAL, lanterns + waves."""
    img = Image.new('RGB', (W, H), (122, 22, 28)); d = ImageDraw.Draw(img)
    GOLD = (236, 184, 70); CREAM = (246, 232, 196)
    d.rectangle([7, 7, W - 8, H - 8], outline=GOLD, width=5); d.rectangle([16, 16, W - 17, H - 17], outline=(190, 120, 40), width=2)
    # crescent moon
    cx, cy, R = W / 2, 92, 46
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=CREAM); d.ellipse([cx - R + 24, cy - R - 10, cx + R + 24, cy + R - 10], fill=(122, 22, 28))
    for sx, sy, s in ((60, 60, 6), (196, 70, 8), (186, 130, 5), (70, 140, 4)):
        d.polygon([(sx, sy - s * 2), (sx + s * 0.6, sy - s * 0.6), (sx + s * 2, sy), (sx + s * 0.6, sy + s * 0.6), (sx, sy + s * 2),
                   (sx - s * 0.6, sy + s * 0.6), (sx - s * 2, sy), (sx - s * 0.6, sy - s * 0.6)], fill=GOLD)
    draw_center(d, 'LAKE', F_SLAB, W / 2, 222, W * 0.80, 80, GOLD, 3, (70, 10, 14))
    d.line([(40, 272), (W - 40, 272)], fill=GOLD, width=3)
    draw_center(d, 'FESTIVAL', F_SLAB, W / 2, 302, W * 0.82, 40, CREAM, 2, (70, 10, 14))
    d.line([(40, 330), (W - 40, 330)], fill=GOLD, width=3)
    for k, lx in enumerate((64, 128, 192)):                  # three little lanterns
        ly = 380 + (k % 2) * 10
        d.line([(lx, 342), (lx, ly - 20)], fill=GOLD, width=2)
        d.ellipse([lx - 16, ly - 20, lx + 16, ly + 20], fill=(244, 160, 60)); d.rectangle([lx - 9, ly - 24, lx + 9, ly - 18], fill=(60, 20, 10))
        d.rectangle([lx - 9, ly + 18, lx + 9, ly + 24], fill=(60, 20, 10)); d.line([(lx, ly + 24), (lx, ly + 36)], fill=GOLD, width=3)
    for j in range(3):                                       # waves
        y0 = 412 + j * 14; pts = [(x, y0 + 5 * math.sin(x / 14.0 + j)) for x in range(24, W - 23, 4)]
        d.line(pts, fill=(90, 150, 170) if j % 2 == 0 else CREAM, width=4)
    a = to_arr(img)
    a = a * (0.9 + 0.1 * ((np.indices((H, W))[0] % 3) > 0))[..., None]       # coarse cloth weave
    return np.clip(weather(a, 8, 0.25), 0, 1)

def tex_stallsign(W=512, H=128, text='TREATS'):
    a = tex_wood(512, (0.55, 0.36, 0.20), 2, 17)[:128]
    img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    d.rounded_rectangle([6, 6, W - 7, H - 7], radius=16, outline=(240, 220, 170), width=6)
    draw_center(d, text, F_SLAB, W / 2, H / 2, W * 0.75, H * 0.62, (250, 236, 200), 4, (90, 20, 16))
    for x in (40, W - 40):
        d.ellipse([x - 14, H / 2 - 14, x + 14, H / 2 + 14], fill=(200, 40, 30), outline=(250, 236, 200), width=3)
    return weather(to_arr(img), 14, 0.2)

def tex_plaque(W=256, H=96):
    img = Image.new('RGB', (W, H), (60, 42, 28)); d = ImageDraw.Draw(img)
    d.rectangle([5, 5, W - 6, H - 6], outline=(200, 150, 70), width=4)
    draw_center(d, 'RING ONCE', F_SLAB, W / 2, H * 0.36, W * 0.8, 30, (230, 190, 110))
    draw_center(d, 'AT DUSK', F_SLAB, W / 2, H * 0.70, W * 0.6, 24, (230, 190, 110))
    return weather(to_arr(img), 3, 0.25)

# ====================================================================== geometry helpers
def cloth(name, w, h, m, notch=0.0, wave=0.0, back=False, nx=8, nz=14, phase=0.0):
    """Hanging cloth in XZ (top edge at z=0, centred x), facing -Y; swallowtail notch; gentle y-ripple. UV = bbox."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    V = []
    for j in range(nz + 1):
        row = []
        for i in range(nx + 1):
            u = i / nx; t = j / nz
            zb = -h + notch * (1 - abs(2 * u - 1))                     # bottom edge rises to the notch apex
            z = -t * (-zb) if t < 1 else zb
            z = -t * (h - notch * (1 - abs(2 * u - 1)))
            y = wave * math.sin(u * math.pi * 2 + phase + t * 1.3) * (0.3 + t)
            row.append(bm.verts.new((u * w - w / 2, y, z)))
        V.append(row)
    for j in range(nz):
        for i in range(nx):
            f = bm.faces.new((V[j][i], V[j + 1][i], V[j + 1][i + 1], V[j][i + 1]))
    bm.normal_update()
    for f in bm.faces:
        if f.normal.y > 0: f.normal_flip()
        for l in f.loops:
            u = (l.vert.co.x + w / 2) / w; v = 1 + l.vert.co.z / h
            l[lay].uv = ((1 - u) if back else u, v)
    if back:
        for f in bm.faces: f.normal_flip()
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.shade_smooth()
    return o

def sag_pts(p0, p1, sag, n):
    p0, p1 = Vector(p0), Vector(p1)
    return [p0.lerp(p1, k / n) - Vector((0, 0, sag * 4 * (k / n) * (1 - k / n))) for k in range(n + 1)]

def wire(name, pts, r, m, verts=5):
    return [rod(f'{name}{k}', pts[k], pts[k + 1], r, m, verts) for k in range(len(pts) - 1)]

def rot(o, x=0.0, y=0.0, z=0.0):
    o.rotation_euler = (x, y, z); return o

STATS = {}; SIZES = {}
def done(name):
    STATS[name] = tris(); export(name)

# ====================================================================== 1 stall
def build_stall():
    reset()
    WD = wood('StallWood', (0.52, 0.33, 0.18), 5, 4); WDK = wood('StallWoodDark', (0.34, 0.21, 0.12), 6, 1); WDV = wood('StallPostWood', (0.34, 0.21, 0.12), 6, 1, vertical=True)
    PANEL = wood('StallPanel', (0.60, 0.42, 0.26), 8, 1, vertical=True); WDVB = wood('StallBoard', (0.52, 0.33, 0.18), 5, 1, vertical=True)
    RED = imat('AwningRed', 'canvas_red', lambda: tex_canvas((0.74, 0.12, 0.10), seed=6), 0.85)
    CRM = imat('AwningCream', 'canvas_cream', lambda: tex_canvas((0.94, 0.88, 0.74), seed=7), 0.85)
    TRIM = pmat('TrimGreen', (0.16, 0.36, 0.24), 0.55)
    SIGN = imat('StallSign', 'stallsign', tex_stallsign, 0.6)
    LG = lampglass(); WIRE = pmat('Wire', (0.05, 0.05, 0.05), 0.6); SOCK = pmat('Socket', (0.12, 0.11, 0.10), 0.5, 0.4)
    HW, YF, YB = 1.42, -0.62, 0.70
    # posts (front 2.45 tall, back 2.85) with stone-ish footing blocks
    for sx in (-1, 1):
        uvbox(box(f'postF{sx}', (0.16, 0.16, 2.45), (sx * HW, YF, 1.225), WDV, bevel=0.025, segs=1), 1.2)
        uvbox(box(f'postB{sx}', (0.16, 0.16, 2.85), (sx * HW, YB, 1.425), WDV, bevel=0.025, segs=1), 1.2)
        for y in (YF, YB): box(f'foot{sx}{y}', (0.24, 0.24, 0.08), (sx * HW, y, 0.04), WDK, bevel=0.02, segs=1)
        # side half-walls: horizontal boards
        for i in range(4):
            uvbox(box(f'side{sx}{i}', (0.05, YB - YF, 0.22), (sx * (HW - 0.02), (YF + YB) / 2, 0.14 + i * 0.235), WD, bevel=0.012, segs=1), 1.1, (0, i * 0.27))
        # top side rail + diagonal brace
        uvbox(box(f'srail{sx}', (0.10, YB - YF + 0.16, 0.12), (sx * HW, (YF + YB) / 2, 2.38), WDK, bevel=0.015, segs=1), 1.2)
        rot(uvbox(box(f'brace{sx}', (0.07, 0.07, 0.75), (sx * HW, YF + 0.27, 2.12), WDK, bevel=0.01, segs=1), 1.2), x=math.radians(45))
    # back wall: vertical planks
    nb = 12
    for i in range(nb):
        x = -HW + (i + 0.5) * (2 * HW / nb)
        uvbox(box(f'back{i}', (2 * HW / nb - 0.015, 0.05, 2.70), (x, YB + 0.05, 1.36), WDVB if i % 3 else PANEL, bevel=0.01, segs=1), 0.9, (i * 0.21, 0))
    uvbox(box('backing', (2 * HW, 0.02, 2.66), (0, YB + 0.09, 1.36), WDK, bevel=0.0), 1)
    # back shelf with jars and lanterns
    uvbox(box('shelf', (2.6, 0.26, 0.05), (0, YB - 0.10, 1.62), WDK, bevel=0.01, segs=1), 1)
    uvbox(box('shelf2', (2.6, 0.22, 0.05), (0, YB - 0.08, 2.05), WDK, bevel=0.01, segs=1), 1)
    r = np.random.default_rng(4)
    JAR = [pmat('JarRed', (0.75, 0.18, 0.12), 0.25), pmat('JarYellow', (0.95, 0.72, 0.20), 0.25), pmat('JarGreen', (0.35, 0.62, 0.30), 0.25)]
    LID = pmat('JarLid', (0.85, 0.75, 0.45), 0.35, 0.6)
    for i in range(9):
        x = -1.15 + i * 0.29; hgt = r.uniform(0.16, 0.24)
        cyl(f'jar{i}', 0.07, hgt, (x, YB - 0.10, 1.645 + hgt / 2), JAR[i % 3], verts=10)
        cyl(f'lid{i}', 0.075, 0.03, (x, YB - 0.10, 1.645 + hgt + 0.015), LID, verts=10)
    for i in range(6):     # boxed treats on the top shelf
        x = -1.1 + i * 0.44
        box(f'tbox{i}', (0.30, 0.16, r.uniform(0.15, 0.25)), (x, YB - 0.08, 2.15), JAR[(i + 1) % 3], bevel=0.015, segs=1)
    # counter: front panel + overhanging top + legs inside
    for i in range(10):
        x = -HW + 0.08 + (i + 0.5) * ((2 * HW - 0.16) / 10)
        uvbox(box(f'cpan{i}', ((2 * HW - 0.16) / 10 - 0.012, 0.05, 0.98), (x, YF, 0.53), PANEL if i % 2 else WDVB, bevel=0.01, segs=1), 0.9, (i * 0.3, 0))
    uvbox(box('ctop', (2 * HW + 0.24, 0.62, 0.07), (0, YF + 0.10, 1.06), WDK, bevel=0.02, segs=2), 1)
    uvbox(box('ckick', (2 * HW, 0.08, 0.12), (0, YF - 0.02, 0.06), WDK, bevel=0.015, segs=1), 1)
    uvbox(box('ctrim', (2 * HW - 0.1, 0.03, 0.07), (0, YF - 0.035, 0.98), TRIM, bevel=0.01, segs=1), 1)
    uvbox(box('ctrim2', (2 * HW - 0.1, 0.03, 0.07), (0, YF - 0.035, 0.20), TRIM, bevel=0.01, segs=1), 1)
    # counter goods: candy apples on a tray, glass jar, cash tin, cups
    APPLE = pmat('CandyApple', (0.62, 0.05, 0.05), 0.15); STICK = pmat('Stick', (0.85, 0.75, 0.55), 0.7)
    TRAY = pmat('Tray', (0.80, 0.78, 0.74), 0.35, 0.5)
    box('tray', (0.60, 0.34, 0.03), (-0.75, YF + 0.05, 1.11), TRAY, bevel=0.01, segs=1)
    for i in range(6):
        x = -0.95 + (i % 3) * 0.2; y = YF - 0.04 + (i // 3) * 0.17
        blob(f'apple{i}', 0.075, (x, y, 1.19), APPLE, (1, 1, 0.9), 10, 6)
        rod(f'stick{i}', (x, y, 1.22), (x, y, 1.42), 0.008, STICK, 4)
    GLASS = pmat('Glass', (0.75, 0.85, 0.85), 0.1)
    cyl('bigjar', 0.13, 0.30, (0.35, YF + 0.08, 1.25), GLASS, verts=14); cyl('bigjarlid', 0.135, 0.04, (0.35, YF + 0.08, 1.42), LID, verts=14)
    for i in range(7): blob(f'candy{i}', 0.04, (0.30 + (i % 3) * 0.05, YF + 0.05 + (i // 3) * 0.04, 1.14 + (i % 2) * 0.05), JAR[i % 3], seg=6, rings=4)
    box('tin', (0.28, 0.20, 0.13), (0.95, YF + 0.12, 1.165), pmat('CashTin', (0.18, 0.32, 0.45), 0.4, 0.5), bevel=0.02, segs=1)
    for i in range(3): cyl(f'cup{i}', 0.045, 0.11, (0.65 + i * 0.1, YF - 0.02, 1.15), CRM, verts=8)
    # awning: sloped striped canvas strips from back (z 2.92) to front lip (z 2.42) and beyond posts
    zb, zf, yb, yf = 2.95, 2.40, YB + 0.18, YF - 0.48
    ang = math.atan2(zb - zf, yb - yf); L = math.hypot(zb - zf, yb - yf); ns = 10; sw = (2 * HW + 0.34) / ns
    for i in range(ns):
        x = -(2 * HW + 0.34) / 2 + (i + 0.5) * sw
        o = box(f'aw{i}', (sw + 0.002, L, 0.035), (x, (yb + yf) / 2, (zb + zf) / 2), RED if i % 2 == 0 else CRM, bevel=0.008, segs=1)
        uvbox(o, 1.5); o.rotation_euler.x = ang
        # scalloped valance tab at the front edge
        pts = [(-sw / 2, 0)] + [(sw / 2 * math.cos(math.pi * k / 8 + math.pi) * -1, -0.10 - 0.12 * math.sin(math.pi * k / 8)) for k in range(9)][::-1] + [(sw / 2, 0)]
        pts = [(-sw / 2, 0.0)] + [(-sw / 2 * math.cos(math.pi * k / 8), -0.12 - 0.11 * math.sin(math.pi * k / 8)) for k in range(9)] + [(sw / 2, 0.0)]
        v = prism(f'val{i}', pts, 0.025, RED if i % 2 == 0 else CRM, loc=(x, yf + 0.01, zf - 0.01))
        uvbox(v, 1.5)
    # ridge beam + front awning bar
    uvbox(box('ridge', (2 * HW + 0.4, 0.10, 0.10), (0, yb - 0.02, zb - 0.06), WDK, bevel=0.015, segs=1), 1)
    rod('frontbar', (-HW - 0.2, yf + 0.03, zf - 0.03), (HW + 0.2, yf + 0.03, zf - 0.03), 0.03, WDK, 8)
    for sx in (-1, 1):
        rod(f'awarm{sx}', (sx * HW, YF, 2.40), (sx * HW, yf + 0.05, zf - 0.03), 0.03, WDK, 6)
    # sign board on top of the awning ridge
    sb = box('signboard', (1.6, 0.06, 0.42), (0, 0, 0), WDK, bevel=0.015, segs=1)
    sf = decal('signface', rect(1.56, 0.38), SIGN, (0, -0.032, 0))
    sg = join_list('Sign', [sb, sf]); sg.location = (0, yb - 0.05, zb + 0.24); rot(sg, x=-0.08)
    for sx in (-0.6, 0.6): rod(f'sgpost{sx}', (sx, yb - 0.05, zb - 0.05), (sx, yb - 0.04, zb + 0.06), 0.025, WDK, 6)
    # festoon bulb string along the valance: 3 droops, 13 bulbs
    anchors = [(-HW - 0.1, yf - 0.03, zf - 0.20), (0, yf - 0.03, zf - 0.20), (HW + 0.1, yf - 0.03, zf - 0.20)]
    pts = sag_pts(anchors[0], anchors[1], 0.16, 12)[:-1] + sag_pts(anchors[1], anchors[2], 0.16, 12)
    wire('bw', pts, 0.008, WIRE, 4)
    for k in range(1, len(pts) - 1, 2):
        p = pts[k]
        cyl(f'sock{k}', 0.022, 0.05, (p.x, p.y, p.z - 0.03), SOCK, verts=8)
        blob(f'bulb{k}', 0.045, (p.x, p.y, p.z - 0.085), LG, (1, 1, 1.25), 8, 6)
    # two hanging paper lanterns inside the booth
    for sx in (-0.8, 0.8):
        rod(f'hl{sx}', (sx, 0.0, 2.72), (sx, 0.0, 2.28), 0.006, WIRE, 4)
        lth(f'hlan{sx}', [(0.0, 2.02), (0.10, 2.04), (0.15, 2.12), (0.155, 2.17), (0.15, 2.22), (0.10, 2.28), (0.0, 2.29)], LG, 12)
        cyl(f'hlcap{sx}', 0.07, 0.03, (sx, 0, 2.29), RED, verts=10); cyl(f'hlbot{sx}', 0.07, 0.03, (sx, 0, 2.03), RED, verts=10)
        bpy.data.objects[f'hlan{sx}'].location.x = sx
    join_all('FestivalStall'); done('fs_stall')

# ====================================================================== 2 lantern string
def build_lantern_string():
    reset()
    LG = lampglass(); WIRE = pmat('Wire', (0.06, 0.05, 0.05), 0.6)
    CAPS = [pmat('LanternRed', (0.75, 0.12, 0.10), 0.5), pmat('LanternOrange', (0.92, 0.45, 0.10), 0.5),
            pmat('LanternTeal', (0.12, 0.45, 0.45), 0.5), pmat('LanternGold', (0.85, 0.62, 0.20), 0.4, 0.4)]
    TAS = pmat('Tassel', (0.80, 0.12, 0.10), 0.8)
    n = 40
    pts = [Vector((-5 + 10 * k / n, 0, 4 - 0.8 * (1 - (( -5 + 10 * k / n) / 5) ** 2))) for k in range(n + 1)]   # parabolic catenary, sag 0.8
    wire('w', pts, 0.012, WIRE, 5)
    for s in (-1, 1):   # end eye rings for hooking onto poles / eaves
        torus(f'eye{s}', 0.05, 0.012, (s * 5.0, 0, 4.0), WIRE, rot=(math.pi / 2, 0, 0), maj=10, mino=4)
    r = np.random.default_rng(2)
    for i, x in enumerate(np.linspace(-4.4, 4.4, 11)):
        z0 = 4 - 0.8 * (1 - (x / 5) ** 2); drop = 0.10 + 0.06 * (i % 2); top = z0 - drop
        rod(f'hang{i}', (x, 0, z0), (x, 0, top), 0.006, WIRE, 4)
        cm = CAPS[i % 4]; kind = i % 3
        if kind == 0:     # round globe lantern
            H, R = 0.42, 0.24
            prof = [(0.06, 0), (0.15, 0.03), (0.21, 0.09), (R, 0.19), (0.235, 0.27), (0.20, 0.35), (0.13, 0.40), (0.06, H)]
        elif kind == 1:   # tall cylinder lantern
            H, R = 0.52, 0.17
            prof = [(0.09, 0), (0.15, 0.02), (R, 0.08), (R, 0.44), (0.15, 0.50), (0.09, H)]
        else:             # squat melon lantern
            H, R = 0.34, 0.26
            prof = [(0.07, 0), (0.18, 0.03), (R, 0.13), (0.255, 0.20), (0.18, 0.31), (0.07, H)]
        zb = top - 0.03 - H
        lth(f'lan{i}', [(rr, zb + zz) for rr, zz in prof], LG, 14)
        bpy.data.objects[f'lan{i}'].location.x = x
        for f in (0.33, 0.66):   # paper ribs
            zz = zb + H * f; rr = np.interp(H * f, [p[1] for p in prof], [p[0] for p in prof])
            torus(f'rib{i}{f}', rr + 0.003, 0.008, (x, 0, zz), cm, maj=14, mino=4)
        cyl(f'capT{i}', prof[-1][0] + 0.02, 0.05, (x, 0, zb + H + 0.01), cm, verts=12)
        cyl(f'capB{i}', prof[0][0] + 0.02, 0.04, (x, 0, zb - 0.005), cm, verts=12)
        rod(f'tcord{i}', (x, 0, zb - 0.02), (x, 0, zb - 0.09), 0.006, TAS, 4)
        lth(f'tas{i}', [(0.015, zb - 0.09), (0.03, zb - 0.13), (0.035, zb - 0.22), (0.0, zb - 0.23)], TAS, 8)
        bpy.data.objects[f'tas{i}'].location.x = x
    join_all('LanternString'); done('fs_lantern_string')

# ====================================================================== 3 banner pole
def build_banner_pole():
    reset()
    POLE = pmat('PoleGreen', (0.10, 0.22, 0.16), 0.45, 0.35); GOLD = pmat('Gilt', (0.85, 0.62, 0.22), 0.35, 0.8)
    STONE = pmat('PoleBase', (0.55, 0.50, 0.44), 0.9)
    BAN = imat('FestivalBanner', 'banner', tex_banner, 0.85)
    H = 4.6
    box('plinth', (0.5, 0.5, 0.22), (0, 0, 0.11), STONE, bevel=0.04, segs=2)
    lth('pole', [(0.15, 0.22), (0.15, 0.30), (0.11, 0.36), (0.10, 0.70), (0.075, 0.80), (0.065, H), (0.0, H + 0.001)], POLE, 16)
    for z in (0.75, 2.2, H - 0.05): lth(f'band{z}', [(0.085, z - 0.03), (0.095, z), (0.085, z + 0.03)], GOLD, 16)
    lth('finial', [(0.0, H), (0.07, H + 0.02), (0.08, H + 0.08), (0.05, H + 0.14), (0.02, H + 0.20), (0.0, H + 0.30)], GOLD, 12)
    BW, BH = 0.95, 2.0; x0 = 0.12; xc = x0 + BW / 2 + 0.02; ztop = H - 0.25
    for z, nm in ((ztop + 0.04, 'armT'),):
        rod(nm, (0.05, 0, z), (x0 + BW + 0.12, 0, z), 0.025, POLE, 8)
        blob(nm + 'k', 0.04, (x0 + BW + 0.14, 0, z), GOLD, seg=8, rings=5)
    rod('armstrut', (0.05, 0, ztop - 0.45), (0.65, 0, ztop + 0.02), 0.018, POLE, 6)
    # top sleeve and the double-sided banner cloth with swallowtail notch
    rod('sleeve', (x0, 0, ztop), (x0 + BW + 0.04, 0, ztop), 0.035, BAN, 8)
    f = cloth('bannerF', BW, BH, BAN, notch=0.20, wave=0.035, nx=8, nz=14); f.location = (xc, -0.012, ztop)
    b = cloth('bannerB', BW, BH, BAN, notch=0.20, wave=0.035, back=True, nx=8, nz=14); b.location = (xc, 0.012, ztop)
    # tassels at the tails
    TAS = pmat('BannerTassel', (0.90, 0.68, 0.22), 0.7)
    for sx in (-1, 1):
        x = xc + sx * (BW / 2 - 0.02); zb = ztop - BH
        lth(f'tas{sx}', [(0.012, zb), (0.03, zb - 0.04), (0.035, zb - 0.15), (0.0, zb - 0.16)], TAS, 8)
        bpy.data.objects[f'tas{sx}'].location.x = x
    join_all('BannerPole'); done('fs_banner_pole')

# ====================================================================== 4 torch
def build_torch():
    reset()
    BAM = imat('Bamboo', 'bamboo', lambda: np.clip(tex_wood(128, (0.80, 0.66, 0.40), 1, 31).transpose(1, 0, 2) * 1.1, 0, 1), 0.7)
    NODE = pmat('BambooNode', (0.55, 0.40, 0.20), 0.7); TIN = pmat('TorchTin', (0.22, 0.20, 0.18), 0.4, 0.7)
    WICK = pmat('Wick', (0.08, 0.06, 0.05), 0.9); ROPE = pmat('Twine', (0.72, 0.58, 0.36), 0.9)
    LG = lampglass()
    H = 1.95
    lth('stake', [(0.0, -0.02), (0.035, 0.12), (0.045, 0.18)], NODE, 10)
    cyl_uv(lth('pole', [(0.045, 0.16), (0.045, H - 0.25), (0.0, H - 0.249)], BAM, 12), 1, 0.5)
    for z in (0.5, 1.0, 1.45): lth(f'node{z}', [(0.045, z - 0.02), (0.055, z), (0.045, z + 0.02)], NODE, 12)
    # woven bamboo cup holding the tin canister
    cyl_uv(lth('cup', [(0.05, H - 0.30), (0.09, H - 0.25), (0.12, H - 0.12), (0.13, H - 0.02), (0.11, H - 0.02), (0.10, H - 0.10)], BAM, 14), 2, 2)
    for z in (H - 0.22, H - 0.15, H - 0.08):
        rr = np.interp(z, [H - 0.30, H - 0.25, H - 0.12, H - 0.02], [0.05, 0.09, 0.12, 0.13])
        torus(f'weave{z}', rr + 0.004, 0.008, (0, 0, z), ROPE, maj=14, mino=4)
    lth('tin', [(0.0, H - 0.10), (0.085, H - 0.10), (0.09, H + 0.02), (0.075, H + 0.05), (0.03, H + 0.06)], TIN, 12)
    cyl('wick', 0.02, 0.08, (0, 0, H + 0.08), WICK, verts=6)
    # flame: layered teardrop, slight lean and twist
    prof = [(0.0, H + 0.07), (0.06, H + 0.09), (0.085, H + 0.15), (0.08, H + 0.22), (0.06, H + 0.30), (0.035, H + 0.38), (0.012, H + 0.45), (0.0, H + 0.50)]
    fl = lth('flame', prof, LG, 12); fl.rotation_euler = (0.06, 0.04, 0)
    lth('flame2', [(0.0, H + 0.20), (0.04, H + 0.24), (0.04, H + 0.30), (0.02, H + 0.37), (0.0, H + 0.42)], LG, 8).location = (0.055, -0.02, 0.0)
    lth('flame3', [(0.0, H + 0.16), (0.035, H + 0.20), (0.03, H + 0.26), (0.0, H + 0.33)], LG, 8).location = (-0.05, 0.03, 0.0)
    join_all('Torch'); done('fs_torch')

# ====================================================================== 5 rowboat
def build_rowboat():
    reset()
    HULL = imat('HullPaint', 'hull', tex_painted_planks, 0.75)
    INSIDE = wood('HullInside', (0.48, 0.32, 0.18), 12, 6)
    TRIMW = wood('Gunwale', (0.36, 0.22, 0.12), 13, 1)
    SEAT = wood('Thwart', (0.55, 0.37, 0.21), 14, 2)
    IRON = pmat('Oarlock', (0.18, 0.17, 0.16), 0.45, 0.7); ROPE = pmat('Rope', (0.72, 0.60, 0.40), 0.9)
    OAR = wood('Oar', (0.62, 0.45, 0.26), 15, 1)
    L, W = 3.5, 0.66; NS, NA = 22, 12
    def frame(t):
        """half-width, keel z, gunwale z at station t (0 = stern transom at -X, 1 = bow at +X)."""
        w = W * (0.74 + 0.26 * math.sin(math.pi * min(1, t / 0.9) * 0.5 + 0.2)) if t < 0.45 else W * (math.cos((t - 0.45) / 0.55 * math.pi / 2) ** 0.85)
        w = max(w, 0.015)
        zk = -0.24 + 0.34 * t ** 3.5 + 0.05 * (1 - t) ** 3
        zg = 0.36 + 0.20 * t ** 3 + 0.06 * (1 - t) ** 2
        return w, zk, zg
    def section(t, inset=0.0):
        w, zk, zg = frame(t); x = -L / 2 + t * L
        P = []
        for i in range(NA + 1):
            a = -math.pi / 2 + math.pi * i / NA
            s = math.sin(a); c = math.cos(a)
            y = (w - inset) * (abs(s) ** 0.85) * (1 if s >= 0 else -1)
            z = zg - (zg - zk - inset * 0.8) * (c ** 0.55) if c > 0 else zg
            P.append((x, y, z if inset == 0 else z + inset * 0.6 * (c ** 0.5)))
        return P
    ts = [k / NS for k in range(NS + 1)]
    me = bpy.data.meshes.new('hull'); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    OUT = [[bm.verts.new(p) for p in section(t)] for t in ts]
    INN = [[bm.verts.new(p) for p in section(t, 0.045)] for t in ts]
    def quad(a, b, c, d, mi, uvs):
        f = bm.faces.new((a, b, c, d)); f.material_index = mi
        for l, q in zip(f.loops, uvs): l[uv].uv = q
        return f
    for k in range(NS):
        for i in range(NA):
            vo = lambda ii: abs(ii - NA / 2) / (NA / 2)
            def vz(kk, ii):   # v by height between keel and gunwale -> strakes follow the sheer
                _, zk, zg = frame(ts[kk]); return 0.08 + 0.92 * (OUT[kk][ii].co.z - zk) / (zg - zk)
            uo = lambda kk: (-L / 2 + ts[kk] * L) * 0.55
            quad(OUT[k][i], OUT[k + 1][i], OUT[k + 1][i + 1], OUT[k][i + 1], 0,
                 [(uo(k), vz(k, i)), (uo(k + 1), vz(k + 1, i)), (uo(k + 1), vz(k + 1, i + 1)), (uo(k), vz(k, i + 1))])
            quad(INN[k][i + 1], INN[k + 1][i + 1], INN[k + 1][i], INN[k][i], 1,
                 [(ts[k] * 2.5, vo(i + 1) * 1.5), (ts[k + 1] * 2.5, vo(i + 1) * 1.5), (ts[k + 1] * 2.5, vo(i) * 1.5), (ts[k] * 2.5, vo(i) * 1.5)])
        for i in (0, NA):   # gunwale caps
            quad(OUT[k][i], INN[k][i], INN[k + 1][i], OUT[k + 1][i], 2, [(ts[k] * 2, 0), (ts[k] * 2, 0.1), (ts[k + 1] * 2, 0.1), (ts[k + 1] * 2, 0)])
    for k, mi in ((0, 0), (NS, 0)):   # transom band + bow band
        for i in range(NA):
            quad(OUT[k][i], OUT[k][i + 1], INN[k][i + 1], INN[k][i], mi,
                 [(OUT[k][i].co.y, OUT[k][i].co.z), (OUT[k][i + 1].co.y, OUT[k][i + 1].co.z), (INN[k][i + 1].co.y, INN[k][i + 1].co.z), (INN[k][i].co.y, INN[k][i].co.z)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # inner transom board (closes the stern inside)
    tf = bm.faces.new(INN[0][::-1]); tf.material_index = 1
    for l in tf.loops: l[uv].uv = (l.vert.co.y * 1.5, l.vert.co.z * 1.5)
    bm.normal_update()
    if tf.normal.x < 0: tf.normal_flip()
    bm.to_mesh(me); bm.free()
    hull = bpy.data.objects.new('Hull', me); bpy.context.collection.objects.link(hull)
    for m in (HULL, INSIDE, TRIMW): hull.data.materials.append(m)
    bpy.context.view_layer.objects.active = hull; hull.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50))
    # keel strip, stem post, gunwale rub rails
    kp = [Vector(section(t)[NA // 2]) for t in ts]
    for k in range(NS): rod(f'keel{k}', kp[k] - Vector((0, 0, 0.02)), kp[k + 1] - Vector((0, 0, 0.02)), 0.03, TRIMW, 6)
    for side in (0, NA):
        gp = [Vector(section(t)[side]) for t in ts]
        sgn = 1 if side == NA else -1
        for k in range(NS):
            rod(f'rub{side}{k}', gp[k] + Vector((0, sgn * 0.02, -0.05)), gp[k + 1] + Vector((0, sgn * 0.02, -0.05)), 0.028, TRIMW, 6)
    w, zk, zg = frame(1.0); rod('stem', (L / 2 - 0.02, 0, zk - 0.02), (L / 2 + 0.03, 0, zg + 0.08), 0.045, TRIMW, 8)
    # thwarts (seats) sized to the inner hull at seat height
    def inner_halfwidth(t, z):
        P = section(t, 0.045); best = min(P[NA // 2:], key=lambda p: abs(p[2] - z)); return abs(best[1])
    for t, zs in ((0.14, 0.27), (0.48, 0.25), (0.80, 0.31)):
        x = -L / 2 + t * L; hw = inner_halfwidth(t, zs)
        uvbox(box(f'thwart{t}', (0.26, 2 * hw + 0.02, 0.05), (x, 0, zs), SEAT, bevel=0.012, segs=1), 1.2)
        for s in (-1, 1): box(f'knee{t}{s}', (0.06, 0.05, 0.14), (x, s * (hw - 0.02), zs - 0.08), TRIMW, bevel=0.01, segs=1)
    # floor deck just above the waterline (z=0.05) so scene water never shows inside the hull
    zd = 0.05; dk = []
    for k, t in enumerate(ts):
        P = section(t, 0.045); hwz = 0.0
        for a, b in zip(P[NA // 2:], P[NA // 2 + 1:]):
            if (a[2] - zd) * (b[2] - zd) <= 0 and a[2] != b[2]:
                hwz = abs(a[1] + (b[1] - a[1]) * (zd - a[2]) / (b[2] - a[2])); break
        if hwz > 0.02: dk.append((-L / 2 + t * L, hwz))
    me2 = bpy.data.meshes.new('deck'); bm2 = bmesh.new(); uv2 = bm2.loops.layers.uv.new('UVMap')
    vs = [bm2.verts.new((x, -w, zd)) for x, w in dk] + [bm2.verts.new((x, w, zd)) for x, w in dk[::-1]]
    fdk = bm2.faces.new(vs)
    for l in fdk.loops: l[uv2].uv = (l.vert.co.x * 0.6, l.vert.co.y * 2.2 + 0.5)
    bm2.normal_update()
    if fdk.normal.z < 0: fdk.normal_flip()
    bm2.to_mesh(me2); bm2.free()
    deck = bpy.data.objects.new('Deck', me2); bpy.context.collection.objects.link(deck); deck.data.materials.append(SEAT)
    for j in range(-2, 3):   # raised slat battens on the deck
        uvbox(box(f'slat{j}', (2.2, 0.035, 0.018), (-0.10, j * 0.11, zd + 0.009), TRIMW, bevel=0.005, segs=1), 1.0)
    # oarlocks at the middle thwart and the oars resting inside, blades over the bow seat
    xm = -L / 2 + 0.48 * L; wm, _, zgm = frame(0.48)
    for s in (-1, 1):
        cyl(f'olock{s}', 0.02, 0.10, (xm + 0.25, s * (wm - 0.02), zgm + 0.04), IRON, verts=6)
        torus(f'oring{s}', 0.032, 0.01, (xm + 0.25, s * (wm - 0.02), zgm + 0.10), IRON, rot=(math.pi / 2, 0, 0), maj=10, mino=4)
        p0 = Vector((xm - 0.95, s * 0.12, 0.31)); p1 = Vector((xm + 1.05, s * 0.28, 0.38))
        rod(f'loom{s}', p0, p1, 0.028, OAR, 8)
        d = (p1 - p0).normalized()
        cyl(f'grip{s}', 0.024, 0.16, tuple(p0 - d * 0.08), OAR, verts=8).rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        bl = box(f'blade{s}', (0.55, 0.15, 0.022), tuple(p1 + d * 0.25), OAR, bevel=0.01, segs=1)
        bl.rotation_euler = d.to_track_quat('X', 'Z').to_euler(); bl.rotation_euler.x += s * 0.25
    # coiled painter rope at the bow + bailing can at the stern
    for k in range(3): torus(f'coil{k}', 0.11 - k * 0.025, 0.018, (L / 2 - 0.62, 0.05, 0.08 + k * 0.03), ROPE, maj=14, mino=4)
    rod('painter', (L / 2 - 0.45, 0.10, 0.09), (L / 2 - 0.05, 0.02, zg + 0.04), 0.016, ROPE, 5)
    rod('painter2', (L / 2 - 0.05, 0.02, zg + 0.04), (L / 2 + 0.12, 0.0, zg - 0.25), 0.016, ROPE, 5)
    lth('bailer', [(0.0, -0.10), (0.08, -0.10), (0.09, 0.08), (0.07, 0.08), (0.06, -0.08)], IRON, 10).location = (-L / 2 + 0.40, 0.15, 0.16)
    join_all('Rowboat'); done('fs_rowboat')

# ====================================================================== 6 lifebuoy post
def build_lifebuoy_post():
    reset()
    WD = wood('BuoyPost', (0.45, 0.30, 0.17), 22, 1, vertical=True); WDK = wood('BuoyPostDark', (0.30, 0.19, 0.11), 23, 1)
    RED = pmat('BuoyRed', (0.80, 0.10, 0.07), 0.5); WHT = pmat('BuoyWhite', (0.94, 0.92, 0.86), 0.5)
    ROPE = pmat('Rope', (0.72, 0.60, 0.40), 0.9); IRON = M_iron()
    SIGN = imat('NoSwimSign', 'noswim', tex_noswim, 0.5)
    uvbox(box('post', (0.18, 0.18, 2.35), (0, 0, 1.175), WD, bevel=0.03, segs=1), 1.3)
    rot(box('cap', (0.30, 0.30, 0.06), (0, 0, 2.38), WDK, bevel=0.02, segs=1), z=0)
    prism('roof', [(-0.2, 0), (0.2, 0), (0, 0.12)], 0.32, WDK, loc=(0, 0, 2.41), bevel=0.01)
    # sign board: back plate + printed face (faces -Y), screws
    sb = box('signbk', (1.05, 0.04, 0.53), (0, 0, 0), WDK, bevel=0.015, segs=1)
    sf = decal('signface', rect(1.0, 0.49), SIGN, (0, -0.021, 0))
    sg = join_list('Sign', [sb, sf]); sg.location = (0, -0.115, 1.98)
    for sx in (-0.44, 0.44):
        for sz in (-0.2, 0.2): cyl(f'scr{sx}{sz}', 0.015, 0.01, (sx, -0.142, 1.98 + sz), IRON, verts=6, rot=(math.pi / 2, 0, 0))
    # life ring hanging on a hook, facing -Y
    cyl('hookpeg', 0.025, 0.14, (0, -0.16, 1.62), IRON, verts=8, rot=(math.pi / 2, 0, 0))
    R, rr = 0.32, 0.085; zc = 1.62 - R + 0.02; yc = -0.18
    o = torus('ring', R, rr, (0, yc, zc), WHT, rot=(math.pi / 2, 0, 0), maj=32, mino=10)
    o.data.materials.append(RED)
    for p in o.data.polygons:
        c = p.center; ang = math.atan2(c.z if abs(c.z) > 1e-9 else 0, c.x) if False else math.atan2(c.y, c.x)
        p.material_index = 1 if int(((ang + math.pi / 8) % (2 * math.pi)) / (math.pi / 2)) % 2 == 0 else 0
    # grab-line rope: 4 loops tied at the white sections
    for k in range(4):
        a0 = k * math.pi / 2 + math.pi / 4 - 0.35; a1 = a0 + 0.7
        pts = [Vector((math.cos(a) * (R + rr + 0.025 + 0.04 * math.sin((a - a0) / 0.7 * math.pi)), yc - 0.01, zc + math.sin(a) * (R + rr + 0.025 + 0.04 * math.sin((a - a0) / 0.7 * math.pi)))) for a in np.linspace(a0, a1, 6)]
        wire(f'grab{k}', pts, 0.012, ROPE, 4)
        for a in (a0, a1):
            torus(f'tie{k}{a}', rr + 0.01, 0.012, (math.cos(a) * R, yc, zc + math.sin(a) * R), ROPE, rot=(0, 0, 0), maj=8, mino=4).rotation_euler = (0, -a, 0)
    # rope from the ring wrapped around the post
    for k in range(3): torus(f'wrap{k}', 0.13, 0.016, (0, 0, 0.9 + k * 0.04), ROPE, maj=12, mino=4)
    rod('ropedrop', (0.05, -0.12, 0.92), (0.10, yc - 0.02, zc - R - 0.02), 0.014, ROPE, 4)
    # footing
    box('footing', (0.34, 0.34, 0.12), (0, 0, 0.06), pmat('Concrete', (0.55, 0.53, 0.50), 0.95), bevel=0.03, segs=1)
    join_all('LifebuoyPost'); done('fs_lifebuoy_post')

# ====================================================================== 7 warning sign
def build_warning_sign():
    reset()
    POST = wood('SignPostWood', (0.36, 0.26, 0.18), 25, 1, vertical=True); PLANK = wood('SignPlankBack', (0.44, 0.36, 0.28), 26, 1)
    FACE = imat('WarningPaint', 'warning', tex_warning, 0.8); IRON = M_iron()
    BW, BH = 2.4, 1.2; zc = 1.55
    for sx in (-1, 1):   # rough log posts, a little crooked
        o = cyl_uv(lth(f'post{sx}', [(0.10, -0.05), (0.095, 1.0), (0.09, 2.10), (0.07, 2.22), (0.0, 2.25)], POST, 10), 1, 0.6)
        o.location = (sx * 1.0, 0.07, 0); o.rotation_euler = (0.0, sx * 0.025, 0)
        for k in range(3):   # mud/grass clump at the base
            blob(f'mud{sx}{k}', 0.13, (sx * 1.0 + (k - 1) * 0.09, 0.07 + (k % 2) * 0.06, 0.02), pmat('Mud', (0.22, 0.17, 0.11), 0.95), (1, 1, 0.45), 8, 5)
    # three slightly uneven planks (geometry) behind the painted face
    for i in range(3):
        z = zc + BH / 2 - (i + 0.5) * BH / 3
        o = uvbox(box(f'plank{i}', (BW + (0.06 if i == 1 else 0.0), 0.06, BH / 3 - 0.02), (0.02 * (i - 1), 0.0, z), PLANK, bevel=0.012, segs=1), 1.1, (0, i * 0.3))
        o.rotation_euler.y = (0.012, -0.008, 0.015)[i]
    face = decal('face', rect(BW - 0.02, BH - 0.02), FACE, (0, -0.032, zc)); face.rotation_euler.y = 0.004
    for sx in (-1, 1):
        for i in range(3):
            cyl(f'nail{sx}{i}', 0.018, 0.02, (sx * 1.0, -0.035, zc + BH / 2 - (i + 0.5) * BH / 3), IRON, verts=6, rot=(math.pi / 2, 0, 0))
    # a dead lantern hook nailed on the right post
    rod('hookarm', (1.0, 0.0, 2.05), (1.0, -0.25, 2.05), 0.015, IRON, 6)
    join_all('WarningSign'); done('fs_warning_sign')

# ====================================================================== 8 picnic table
def build_picnic_table():
    reset()
    WD = wood('PicnicWood', (0.55, 0.36, 0.20), 33, 1); WDK = wood('PicnicFrame', (0.42, 0.27, 0.15), 34, 1)
    CLOTH = imat('Gingham', 'gingham', tex_check, 0.9)
    L = 2.1
    for i in range(5):   # top boards
        y = -0.32 + i * 0.16
        uvbox(box(f'top{i}', (L, 0.15, 0.05), (0, y, 0.76), WD, bevel=0.012, segs=1), 0.9, (0, i * 0.27))
    for s in (-1, 1):    # bench boards
        for j in range(2):
            uvbox(box(f'seat{s}{j}', (L, 0.13, 0.045), (0, s * (0.62 + j * 0.0) + s * (j * 0.14 - 0.07), 0.45), WD, bevel=0.012, segs=1), 0.9, (0.3, j * 0.4))
    for x in (-0.78, 0.78):
        for s in (-1, 1):   # A-frame legs
            rod(f'leg{x}{s}', (x, s * 0.72, 0.0), (x, s * 0.22, 0.74), 0.045, WDK, 4)
        uvbox(box(f'cleat{x}', (0.09, 0.78, 0.07), (x, 0, 0.70), WDK, bevel=0.01, segs=1), 1)
        uvbox(box(f'bsupp{x}', (0.09, 1.62, 0.07), (x, 0, 0.395), WDK, bevel=0.01, segs=1), 1)
    for s in (-1, 1): rod(f'diag{s}', (s * 0.78, 0, 0.40), (s * 0.25, 0, 0.70), 0.03, WDK, 4)
    # gingham runner cloth draping over both long edges
    c = uvbox(box('cloth', (1.1, 0.84, 0.012), (0.12, 0, 0.792), CLOTH, bevel=0.0), 0.9)
    for s in (-1, 1): uvbox(box(f'drape{s}', (1.1, 0.012, 0.16), (0.12, s * 0.426, 0.72), CLOTH, bevel=0.0), 0.9)
    # jar candle (LampGlass) + plates + cups
    LG = lampglass(); GL = pmat('JarGlass', (0.80, 0.88, 0.86), 0.1)
    cyl('candlejar', 0.055, 0.12, (0.12, 0.0, 0.86), GL, verts=12)
    cyl('candle', 0.045, 0.08, (0.12, 0.0, 0.84), LG, verts=10)
    lth('cflame', [(0.0, 0.88), (0.015, 0.895), (0.012, 0.915), (0.0, 0.94)], LG, 6).location.x = 0.12
    PL = pmat('Plate', (0.95, 0.94, 0.90), 0.35)
    for i, (x, y) in enumerate(((-0.66, -0.22), (-0.66, 0.22), (0.84, -0.20))):
        lth(f'plate{i}', [(0.0, 0.79), (0.10, 0.79), (0.13, 0.81), (0.12, 0.812), (0.0, 0.80)], PL, 14).location = (x, y, 0)
    CUP = pmat('PaperCup', (0.85, 0.20, 0.15), 0.6)
    for i, (x, y) in enumerate(((-0.35, -0.25), (0.75, 0.15))):
        lth(f"cup{i}", [(0.0, 0.795), (0.035, 0.795), (0.045, 0.91), (0.04, 0.91), (0.03, 0.80)], CUP, 10).location = (x, y, 0)
    join_all('PicnicTable'); done('fs_picnic_table')

# ====================================================================== 9 bell post
def build_bell_post():
    reset()
    WD = wood('BellPostWood', (0.42, 0.27, 0.15), 41, 1, vertical=True); WDK = wood('BellPostDark', (0.28, 0.18, 0.10), 42, 1)
    BELL = pmat('Bell', (0.72, 0.47, 0.20), 0.32, 0.85); IRON = M_iron(); ROPE = pmat('BellRope', (0.70, 0.56, 0.36), 0.9)
    PLQ = imat('BellPlaque', 'plaque', tex_plaque, 0.6)
    STONE = pmat('BellBase', (0.52, 0.48, 0.43), 0.9)
    H = 1.85
    box('base', (0.42, 0.42, 0.14), (0, 0, 0.07), STONE, bevel=0.04, segs=2)
    uvbox(box('post', (0.14, 0.14, H), (0, 0, 0.14 + H / 2), WD, bevel=0.025, segs=1), 1.2)
    box('cap', (0.22, 0.22, 0.05), (0, 0, 0.14 + H + 0.025), WDK, bevel=0.015, segs=1)
    blob('knob', 0.06, (0, 0, 0.14 + H + 0.09), WDK, seg=10, rings=6)
    # gallows arm toward -Y (front) with a diagonal brace
    za = 0.14 + H - 0.12
    uvbox(box('arm', (0.09, 0.62, 0.10), (0, -0.33, za), WDK, bevel=0.015, segs=1), 1.2)
    rot(uvbox(box('brace', (0.06, 0.06, 0.42), (0, -0.16, za - 0.18), WDK, bevel=0.01, segs=1), 1.2), x=-math.radians(45))
    # yoke + bell
    yb = -0.50
    box('yoke', (0.16, 0.06, 0.07), (0, yb, za - 0.085), IRON, bevel=0.01, segs=1)
    zt = za - 0.13
    prof = [(0.0, zt), (0.05, zt - 0.005), (0.075, zt - 0.03), (0.085, zt - 0.08), (0.095, zt - 0.14), (0.12, zt - 0.20),
            (0.155, zt - 0.25), (0.165, zt - 0.27), (0.15, zt - 0.275), (0.11, zt - 0.25), (0.0, zt - 0.25)]
    lth('bell', prof, BELL, 24).location = (0, yb, 0)
    lth('lip', [(0.162, zt - 0.255), (0.172, zt - 0.265), (0.162, zt - 0.275)], BELL, 24).location = (0, yb, 0)
    torus('crown', 0.03, 0.012, (0, yb, zt + 0.02), BELL, rot=(math.pi / 2, 0, 0), maj=10, mino=5)
    rod('clapstem', (0, yb, zt - 0.05), (0, yb, zt - 0.24), 0.008, IRON, 6)
    blob('clapper', 0.03, (0, yb, zt - 0.26), IRON, seg=8, rings=6)
    # pull rope with a knot
    rod('pull', (0, yb, zt - 0.28), (0.02, yb + 0.02, zt - 0.75), 0.012, ROPE, 5)
    blob('knot', 0.025, (0.02, yb + 0.02, zt - 0.76), ROPE, seg=8, rings=5)
    # small brass plaque on the post front
    pb = box('plqbk', (0.13, 0.02, 0.06), (0, 0, 0), WDK, bevel=0.004, segs=1)
    pf = decal('plqface', rect(0.125, 0.055), PLQ, (0, -0.011, 0)); pg = join_list('Plaque', [pb, pf])
    pg.location = (0, -0.08, 1.15); pg.scale = (1.6, 1, 1.6)
    join_all('BellPost'); done('fs_bell_post')

# ====================================================================== run all
BUILDERS = [('fs_stall', build_stall), ('fs_lantern_string', build_lantern_string), ('fs_banner_pole', build_banner_pole),
            ('fs_torch', build_torch), ('fs_rowboat', build_rowboat), ('fs_lifebuoy_post', build_lifebuoy_post),
            ('fs_warning_sign', build_warning_sign), ('fs_picnic_table', build_picnic_table), ('fs_bell_post', build_bell_post)]
USE = {
    'fs_stall': 'festival booth 3.0 wide (X), counter faces -Y, striped awning + TREATS sign; LampGlass bulb festoon + 2 paper lanterns; lakeside festival row',
    'fs_lantern_string': 'catenary string ends at (x=+-5, z=4), sag 0.8, 11 paper lanterns (LampGlass, 3 shapes); hang between poles/eaves, scale X to fit other spans',
    'fs_banner_pole': '4.9 tall green pole on plinth, double-sided LAKE FESTIVAL swallowtail banner hanging to +X (x 0.15..1.1), faces -Y; festival entrance',
    'fs_torch': 'bamboo tiki torch ~2.45 tall with LampGlass flame; line the shore path / festival edges',
    'fs_rowboat': 'old painted rowboat, length along X (bow +X, transom -X), waterline at z=0 (hull dips to -0.27); 2 oars inside; moored by the dock',
    'fs_lifebuoy_post': 'wood post 2.5 tall, red/white life ring + DANGER NO SWIMMING AFTER DARK sign, faces -Y; at dock/shore',
    'fs_warning_sign': '2.4x1.2 board on 2 log posts, blood-red hand-painted NEVER LOOK AT THE LAKE AFTER DARK with drips, faces -Y; lake path hero prop',
    'fs_picnic_table': '2.1 long (X) A-frame picnic table with benches, gingham runner, plates/cups, LampGlass jar candle; festival lawn',
    'fs_bell_post': '2.1 tall post, gallows arm toward -Y holding a small bronze bell (material Bell, ~0.33 dia, hangs at y=-0.5, z 1.36-1.63; single joined mesh); pull rope; festival/dock'}

if __name__ == '__main__':
    only = sys.argv[1:] if len(sys.argv) > 1 else None
    for nm, fn in BUILDERS:
        if only and nm not in only: continue
        fn()
    print('\n==== kit_festival manifest ====')
    for nm, _ in BUILDERS:
        p = os.path.join(OUT, nm + '.glb')
        if os.path.exists(p):
            print(f'{nm:18s} tris={STATS.get(nm, -1):6d} file={os.path.getsize(p) / 1024:7.1f} KB  use: {USE[nm]}')
