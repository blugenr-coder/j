# Original Roblox-Studio-style suburban houses for the lake town -> assets/house_a..d.glb
#  house_a: two-storey colonial, cream plaster, red shutters, terracotta shingles, pedimented portico
#  house_b: bungalow, butter-yellow clapboard, green shutters, charcoal roof sweeping over a full-width porch, dormer
#  house_c: front-gabled brick cottage, sage shutters, slate roof, hooded stoop, attic window
#  house_d: L-shaped farmhouse, blue-grey clapboard, black shutters, red door, wrap porch
# Contract (Blender Z-up, front = -Y): origin at ground centre, footprint ~11 x 7.3, front wall plane y = -3.65,
# porch/steps protrude to y >= -5.2, front door mesh 'Door' (1.3 x 2.4) centred at x = 0 with its bottom on the
# porch floor (z = 0.45), all glass uses material 'Window', lantern glass 'LampGlass'.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np
from types import SimpleNamespace
from mathutils import Matrix

W, D = 11.0, 7.3
HW, HD = W / 2, D / 2
YF = -HD          # front wall plane
PF = 0.45         # porch / ground-floor level
PI = math.pi

# ------------------------------------------------------------------ textures (periodic, generated with numpy)
def pn(h, w, cy, cx, seed):
    """Periodic gaussian-filtered noise, unit std. cy/cx = cutoff (in cycles per tile) per axis."""
    rng = np.random.default_rng(seed)
    F = np.fft.fft2(rng.normal(size=(h, w)))
    fy = np.fft.fftfreq(h)[:, None] * h; fx = np.fft.fftfreq(w)[None, :] * w
    F *= np.exp(-(fy / cy) ** 2 / 2 - (fx / cx) ** 2 / 2)
    a = np.real(np.fft.ifft2(F)); return (a - a.mean()) / (a.std() + 1e-9)

def image(name, rgb):
    rgb = np.clip(rgb, 0, 1); h, w, _ = rgb.shape
    img = bpy.data.images.new(name, w, h, alpha=False)
    px = np.ones((h, w, 4), np.float32); px[..., :3] = rgb
    img.pixels.foreach_set(px.ravel()); img.pack(); return img

def siding_tex(base, seed, n=256, boards=6):
    rng = np.random.default_rng(seed); base = np.array(base)
    v = (np.arange(n)[:, None] + 0.5) / n
    t = (v * boards) % 1.0; b = np.floor(v * boards).astype(int)
    shade = 1.07 - 0.17 * t                       # thick butt edge at the bottom catches light
    shade = np.where(t > 0.87, shade * 0.6, shade) # shadow under the board above
    shade = np.where(t < 0.04, shade * 1.06, shade)
    tone = rng.uniform(0.97, 1.03, boards)[b]
    grain = pn(n, n, 40, 4, seed + 1) * 0.025 + pn(n, n, 6, 6, seed + 2) * 0.03
    rgb = base[None, None] * (shade * tone + grain + 0 * t)[..., None]
    rgb = np.broadcast_to(rgb, (n, n, 3)).copy()
    # occasional butt joints
    for k in range(boards):
        for x in rng.integers(0, n, 1):
            rows = (b[:, 0] == k)
            rgb[rows, x % n] *= 0.75
    return rgb

def plaster_tex(base, seed, n=256):
    base = np.array(base)
    m = 1 + 0.022 * pn(n, n, 5, 5, seed) + 0.018 * pn(n, n, 30, 30, seed + 1) + 0.012 * pn(n, n, 120, 120, seed + 2)
    return base[None, None] * m[..., None]

def brick_tex(base, seed, n=256, rows=12, per=4, mortar=(0.78, 0.74, 0.68)):
    rng = np.random.default_rng(seed); base = np.array(base)
    y = np.arange(n)[:, None] + 0.5; x = np.arange(n)[None, :] + 0.5
    rh = n / rows; r = np.floor(y / rh).astype(int) % rows; ty = (y % rh)
    bx_ = x / n * per + (r % 2) * 0.5; bi = np.floor(bx_).astype(int) % per; tx = (bx_ % 1) * n / per
    C = rng.uniform(0.78, 1.15, (rows, per))[..., None] * np.array([1, 1, 1])[None, None]
    C[..., 0] *= rng.uniform(0.95, 1.06, (rows, per)); C[..., 2] *= rng.uniform(0.85, 1.1, (rows, per))
    dark = rng.random((rows, per)) < 0.12; C[dark] *= 0.7
    col = base[None, None] * C[r, bi]
    col = col * (1 + 0.06 * pn(n, n, 50, 50, seed + 3))[..., None]
    edge = np.minimum(np.minimum(ty, rh - ty), np.minimum(tx, n / per - tx))
    col = col * (0.85 + 0.15 * np.clip((edge - 2) / 3, 0, 1))[..., None]
    mm = ((ty < 2.4) | (tx < 2.4))
    col = np.where(mm[..., None], np.array(mortar)[None, None] * (1 + 0.05 * pn(n, n, 80, 80, seed + 4))[..., None], col)
    return col

def shingle_tex(base, seed, n=256, rows=6):
    rng = np.random.default_rng(seed); base = np.array(base)
    rh = n // rows; out = np.zeros((n, n, 3))
    for r in range(rows):
        cuts = [0]; x = int(rng.integers(0, 20))
        cuts = [x]
        while x < cuts[0] + n:
            x += int(rng.integers(22, 46)); cuts.append(x)
        tone = np.ones(n)
        gap = np.zeros(n, bool)
        for a, b in zip(cuts, cuts[1:]):
            tval = rng.uniform(0.8, 1.15)
            idx = np.arange(a, b) % n; tone[idx] = tval; gap[a % n] = True; gap[(a + 1) % n] = True
        t = (np.arange(rh) + 0.5) / rh
        sh = 1.08 - 0.22 * t; sh = np.where(t > 0.84, sh * 0.5, sh)
        block = sh[:, None] * tone[None, :]
        block = np.where(gap[None, :] & (t[:, None] < 0.84), block * 0.45, block)
        out[r * rh:(r + 1) * rh] = block[..., None]
    out = out[:n]
    out *= (1 + 0.05 * pn(n, n, 60, 60, seed + 5) + 0.025 * pn(n, n, 4, 4, seed + 6))[..., None]
    return base[None, None] * out

def stone_tex(base, seed, n=128, cells=26):
    rng = np.random.default_rng(seed); base = np.array(base)
    pts = rng.random((cells, 2)) * n
    yy, xx = np.mgrid[0:n, 0:n] + 0.5
    d1 = np.full((n, n), 1e9); d2 = np.full((n, n), 1e9); idx = np.zeros((n, n), int)
    for i, (px, py) in enumerate(pts):
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                dd = np.sqrt(((xx - px - ox) * 0.75) ** 2 + (yy - py - oy) ** 2)
                closer = dd < d1
                d2 = np.where(closer, d1, np.minimum(d2, dd)); idx = np.where(closer, i, idx); d1 = np.where(closer, dd, d1)
    tone = rng.uniform(0.75, 1.2, cells)[idx]
    col = base[None, None] * (tone * (1 + 0.08 * pn(n, n, 30, 30, seed + 1)))[..., None]
    e = d2 - d1
    col *= (0.55 + 0.45 * np.clip((e - 1.0) / 3.0, 0, 1))[..., None]
    return col

def plank_tex(base, seed, n=128, planks=6):
    rng = np.random.default_rng(seed); base = np.array(base)
    v = (np.arange(n)[:, None] + 0.5) / n; t = (v * planks) % 1; b = np.floor(v * planks).astype(int)
    tone = rng.uniform(0.85, 1.12, planks)[b]
    grain = pn(n, n, 40, 3, seed + 2) * 0.06
    s = tone * (1 + grain) * np.where((t < 0.06), 0.55, 1.0)
    return base[None, None] * np.broadcast_to(s, (n, n))[..., None]

def louver_tex(base, n=128, slats=8):
    base = np.array(base)
    v = (np.arange(n)[:, None] + 0.5) / n; t = (v * slats) % 1
    s = 0.72 + 0.45 * t; s = np.where(t > 0.9, 0.5, s)
    return base[None, None] * np.broadcast_to(s, (n, 32))[..., None]

def tmat(name, rgb_img, rough=0.8):
    m = mat(name, (1, 1, 1), rough); nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = image(name + '_tex', rgb_img)
    nt.links.new(t.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); return m

# ------------------------------------------------------------------ geometry helpers
def bx(size, loc, m, bev=0.0, segs=1):
    return box('p', size, loc, m, bevel=bev, segs=segs)

def uvp(o, s):
    """Box-project UVs from object-local coordinates, s = tiles per unit."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = l.vert.co + o.location
            uv = (c.x, c.y) if ax == 2 else (c.y, c.z) if ax == 0 else (c.x, c.z)
            l[uvl].uv = (uv[0] * s, uv[1] * s)
    bm.to_mesh(me); bm.free(); return o

def tb(size, loc, m, s, bev=0.0):
    return uvp(bx(size, loc, m, bev), s)

def apply(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

def join(objs, name='g'):
    objs = [o for o in objs if o is not None]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = name; return o

def put(o, loc, rz=0.0):
    o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ o.matrix_world
    apply(o); return o

def prism(pts, x0, x1, m, s):
    """Extrude polygon pts=[(y,z)...] along X from x0 to x1."""
    me = bpy.data.meshes.new('prism'); bm = bmesh.new()
    a = [bm.verts.new((x0, y, z)) for y, z in pts]; b = [bm.verts.new((x1, y, z)) for y, z in pts]
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(len(pts)):
        j = (i + 1) % len(pts); bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('prism', me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    return uvp(o, s)

def ico(r, loc, m, sub=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.object; o.data.materials.append(m); return o

def cone(r1, r2, h, loc, m, verts=4, rz=PI / 4):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=loc, rotation=(0, 0, rz))
    o = bpy.context.object; o.data.materials.append(m); return o

RNG = np.random.default_rng(5)

# ------------------------------------------------------------------ building parts (local frame: wall surface y=0, outward -Y)
def flowerbox(w, M, z):
    P = [bx((w, 0.34, 0.3), (0, -0.3, z - 0.15), M.fbox, 0.02), bx((w - 0.08, 0.26, 0.04), (0, -0.3, z + 0.0), M.soil)]
    n = max(3, int(w / 0.24))
    for i in range(n):
        x = -w / 2 + 0.15 + i * (w - 0.3) / (n - 1)
        P.append(ico(0.16 + RNG.uniform(-0.03, 0.03), (x, -0.32 + RNG.uniform(-0.05, 0.05), z + 0.1), M.leaf))
        fm = M.flowers[int(RNG.integers(0, len(M.flowers)))]
        P.append(ico(0.075, (x + RNG.uniform(-0.06, 0.06), -0.42, z + 0.24 + RNG.uniform(-0.04, 0.05)), fm))
    # trailing leaves over the front
    for i in range(n // 2):
        x = -w / 2 + 0.25 + i * (w - 0.5) / max(1, n // 2 - 1)
        P.append(ico(0.1, (x, -0.47, z - 0.05), M.leaf))
    return P

def window(w, h, M, shutters=True, flower=False, curtains=True, crown=True, cols=3):
    P = [bx((w, 0.06, h), (0, 0.01, h / 2), M.glass)]
    if curtains:
        cw = w * 0.22
        for s in (-1, 1): P.append(bx((cw, 0.03, h * 0.94), (s * (w / 2 - cw / 2), -0.035, h / 2), M.curtain))
        P.append(bx((w, 0.03, h * 0.12), (0, -0.035, h * 0.94), M.curtain))
    ft, fd = 0.13, 0.16
    P.append(bx((w + 2 * ft, fd, ft), (0, -fd / 2, h + ft / 2), M.trim, 0.015))
    for s in (-1, 1): P.append(bx((ft, fd, h + 0.02), (s * (w / 2 + ft / 2), -fd / 2, h / 2), M.trim, 0.015))
    P.append(bx((w + 0.46, 0.3, 0.1), (0, -0.15, -0.05), M.trim, 0.02))     # sill
    P.append(bx((w + 0.16, 0.1, 0.14), (0, -0.05, -0.17), M.trim))          # apron
    if crown:
        P.append(bx((w + 0.5, 0.26, 0.1), (0, -0.13, h + ft + 0.05), M.trim, 0.02))
        P.append(bx((w + 0.34, 0.18, 0.08), (0, -0.09, h + ft + 0.14), M.trim))
    # sashes: meeting rail + muntins
    P.append(bx((w, 0.09, 0.08), (0, -0.05, h / 2), M.trim))
    for k in range(1, cols): P.append(bx((0.045, 0.06, h), (-w / 2 + k * w / cols, -0.04, h / 2), M.trim))
    for zz in (h / 4, 3 * h / 4): P.append(bx((w, 0.06, 0.045), (0, -0.04, zz), M.trim))
    if shutters:
        sw = w * 0.5
        for s in (-1, 1):
            cx = s * (w / 2 + ft + sw / 2 + 0.05)
            P.append(tb((sw - 0.1, 0.05, h), (cx, -0.03, h / 2), M.louver, 1 / 0.55))
            for e in (-1, 1): P.append(bx((0.07, 0.09, h + 0.06), (cx + e * (sw / 2 - 0.035), -0.045, h / 2), M.shutter))
            for zz in (0, h / 2, h): P.append(bx((sw, 0.09, 0.08), (cx, -0.045, zz), M.shutter))
    if flower: P += flowerbox(w + 0.3, M, -0.25)
    return join(P, 'win')

def door_leaf(M, glass=False):
    P = [bx((1.3, 0.1, 2.4), (0, -0.0, 1.2), M.door, 0.02)]
    if glass:   # upper glazing (craftsman)
        P.append(bx((0.9, 0.04, 0.5), (0, -0.05, 1.95), M.glass))
        for k in (-1, 1): P.append(bx((0.04, 0.07, 0.5), (k * 0.15, -0.06, 1.95), M.door))
        rows = [(0.35, 0.55), (1.05, 0.55)]
    else:
        rows = [(0.32, 0.6), (1.02, 0.55), (1.72, 0.48)]
    for zc, hh in rows:
        for xc in (-0.3, 0.3):
            P.append(bx((0.44, 0.04, hh), (xc, -0.055, zc + hh / 2), M.door, 0.02))
            P.append(bx((0.32, 0.03, hh - 0.12), (xc, -0.085, zc + hh / 2), M.door, 0.015))
    P.append(ico(0.06, (0.5, -0.14, 1.1), M.brass, 2))
    P.append(bx((0.08, 0.03, 0.3), (0.5, -0.07, 1.05), M.brass))
    P.append(bx((0.36, 0.02, 0.1), (0, -0.06, 1.45), M.brass))  # letter slot
    return join(P, 'Door')

def door_surround(M, transom=True, pilaster=0.22, head=True):
    P = []
    top = 2.4
    if transom:
        P.append(bx((1.3, 0.06, 0.42), (0, 0.01, 2.4 + 0.08 + 0.21), M.glass))
        P.append(bx((1.34, 0.14, 0.08), (0, -0.07, 2.44), M.trim))
        for k in (-1, 0, 1): P.append(bx((0.04, 0.06, 0.42), (k * 0.33, -0.04, 2.69), M.trim))
        top = 2.9
    for s in (-1, 1):
        P.append(bx((pilaster, 0.18, top + 0.02), (s * (0.65 + pilaster / 2), -0.09, top / 2), M.trim, 0.015))
        P.append(bx((pilaster + 0.08, 0.22, 0.16), (s * (0.65 + pilaster / 2), -0.11, 0.08), M.trim))
    if head:
        P.append(bx((1.3 + 2 * pilaster + 0.2, 0.26, 0.18), (0, -0.13, top + 0.09), M.trim, 0.015))
        P.append(bx((1.3 + 2 * pilaster + 0.36, 0.34, 0.08), (0, -0.17, top + 0.22), M.trim, 0.015))
    else:
        P.append(bx((1.3 + 2 * pilaster, 0.18, pilaster), (0, -0.09, top + pilaster / 2), M.trim, 0.015))
    return join(P, 'surround')

def lamp(M):
    P = [bx((0.16, 0.05, 0.4), (0, -0.025, 0.0), M.metal), bx((0.05, 0.32, 0.05), (0, -0.18, 0.12), M.metal)]
    cz, cy = -0.06, -0.36
    P.append(bx((0.18, 0.18, 0.3), (0, cy, cz), M.lampglass))
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(bx((0.03, 0.03, 0.32), (sx * 0.1, cy + sy * 0.1, cz), M.metal))
    P.append(bx((0.24, 0.24, 0.04), (0, cy, cz - 0.17), M.metal))
    P.append(cone(0.2, 0.03, 0.16, (0, cy, cz + 0.23), M.metal))
    P.append(bx((0.05, 0.05, 0.1), (0, cy, cz + 0.34), M.metal))
    return join(P, 'lamp')

def column(h, M, r=0.15, base=0.34):
    P = [bx((base, base, 0.18), (0, 0, 0.09), M.trim, 0.02), bx((base - 0.06, base - 0.06, 0.08), (0, 0, 0.22), M.trim, 0.01)]
    sh = h - 0.62
    P.append(lathe('col', [(r, 0.26), (r, 0.3), (r * 0.98, 0.3 + sh * 0.35), (r * 0.86, 0.26 + sh), (r * 1.05, 0.3 + sh), (r * 1.05, 0.36 + sh)], M.trim, segs=14))
    P.append(bx((base, base, 0.14), (0, 0, h - 0.19), M.trim, 0.02))
    P.append(bx((base + 0.06, base + 0.06, 0.12), (0, 0, h - 0.06), M.trim, 0.02))
    return join(P, 'column')

def railing(x0, x1, M, h=0.95, sp=0.2):
    """Railing along X from x0 to x1 (local y=0, z=0 at deck)."""
    L = x1 - x0; xc = (x0 + x1) / 2
    P = [bx((L, 0.14, 0.08), (xc, 0, h), M.trim, 0.015), bx((L, 0.1, 0.07), (xc, 0, 0.12), M.trim)]
    n = max(1, int(L / sp))
    for i in range(n):
        x = x0 + (i + 0.5) * L / n; P.append(bx((0.055, 0.055, h - 0.16), (x, 0, h / 2 + 0.04), M.trim))
    return join(P, 'rail')

def steps(width, y0, M, n=2, depth=0.3, rise=0.15, mat_=None):
    """Steps in front of y0 (going -Y), top of porch = PF."""
    P = []
    for k in range(n):
        top = PF - rise * (k + 1)
        P.append(tb((width, depth, top), (0, y0 - depth * (k + 0.5) + 0.01, top / 2), mat_ or M.deck, 1 / 1.2, 0.015))
    return P

def gable(hw, hd, ze, rise, M, o=0.45, of=None, ox=0.35, t=0.2, wallmat=None, ws=0.5, ends=True, soffit=True):
    """Roof with ridge along X over the wall rectangle |x|<=hw, |y|<=hd, eaves at ze. Returns object list."""
    of = o if of is None else of
    a = math.atan2(rise, hd); ta = math.tan(a); P = []
    L = 2 * hw + 2 * ox
    for side, ov in ((0, of), (1, o)):
        Ls = (hd + ov) / math.cos(a) + 0.14
        parts = [tb((L, Ls, t), (0, Ls / 2, t / 2), M.roof, 1 / 2.0)]
        for sx in (-1, 1): parts.append(bx((0.1, Ls - 0.12, t + 0.12), (sx * (L / 2 + 0.04), Ls / 2 - 0.07, t / 2 - 0.05), M.trim))
        parts.append(bx((L + 0.18, 0.1, t + 0.14), (0, -0.04, t / 2 - 0.06), M.trim))
        g = join(parts, 'slab')
        g.matrix_world = Matrix.Translation((0, -hd - ov, ze - ov * ta)) @ Matrix.Rotation(a, 4, 'X'); apply(g)
        if side: g.matrix_world = Matrix.Rotation(PI, 4, 'Z') @ g.matrix_world; apply(g)
        P.append(g)
        if soffit and ov > 0.05:
            sgn = -1 if side == 0 else 1
            P.append(bx((L - 0.05, ov, 0.05), (0, sgn * (hd + ov / 2 - 0.02), ze - ov * ta + 0.02), M.trim))
    zr = ze + rise + t / math.cos(a)
    P.append(tb((L + 0.06, 0.34, 0.12), (0, 0, zr - 0.05), M.roof, 1 / 2.0))
    if ends:
        P.append(prism([(-hd, ze - 0.01), (hd, ze - 0.01), (0, ze + rise)], -hw, hw, wallmat or M.wall, ws))
    return P

def shed(x0, x1, y0, y1, z0, z1, M, t=0.16):
    """Mono-pitch roof from wall line y0 (height z0) down to front edge y1 (<y0, height z1)."""
    dy = y0 - y1; a = math.atan2(z0 - z1, dy); Ls = dy / math.cos(a) + 0.05; L = x1 - x0
    parts = [tb((L, Ls, t), (0, Ls / 2, t / 2), M.roof, 1 / 2.0)]
    for sx in (-1, 1): parts.append(bx((0.1, Ls, t + 0.12), (sx * (L / 2 + 0.04), Ls / 2, t / 2 - 0.05), M.trim))
    parts.append(bx((L + 0.18, 0.1, t + 0.16), (0, -0.04, t / 2 - 0.06), M.trim))
    g = join(parts, 'shed')
    g.matrix_world = Matrix.Translation(((x0 + x1) / 2, y1, z1)) @ Matrix.Rotation(a, 4, 'X'); apply(g)
    return [g]

def chimney(x, y, z0, z1, M, sx=0.95, sy=0.75):
    P = [tb((sx, sy, z1 - z0), (x, y, (z0 + z1) / 2), M.brick, 1 / 1.6)]
    P.append(tb((sx + 0.16, sy + 0.16, 0.14), (x, y, z1 - 0.32), M.brick, 1 / 1.6))
    P.append(bx((sx + 0.22, sy + 0.22, 0.12), (x, y, z1 + 0.04), M.cap, 0.02))
    for k in (-1, 1):
        P.append(cyl('pot', 0.11, 0.32, (x + k * sx * 0.22, y, z1 + 0.26), M.pot, verts=10))
    return P

def body(x0, x1, y0, y1, z1, M, corner=True, found=True, wallmat=None, ws=None):
    wm = wallmat or M.wall; s = ws or M.ws
    P = [tb((x1 - x0, y1 - y0, z1), ((x0 + x1) / 2, (y0 + y1) / 2, z1 / 2), wm, s)]
    if found:
        P.append(tb((x1 - x0 + 0.14, y1 - y0 + 0.14, PF), ((x0 + x1) / 2, (y0 + y1) / 2, PF / 2), M.stone, 1 / 1.5, 0.02))
        P.append(bx((x1 - x0 + 0.2, y1 - y0 + 0.2, 0.07), ((x0 + x1) / 2, (y0 + y1) / 2, PF + 0.02), M.trim))  # water table
    if corner:
        for cx in (x0, x1):
            for cy in (y0, y1): P.append(bx((0.26, 0.26, z1 - PF), (cx, cy, (z1 + PF) / 2), M.trim))
    P.append(bx((x1 - x0 + 0.08, y1 - y0 + 0.08, 0.3), ((x0 + x1) / 2, (y0 + y1) / 2, z1 - 0.15), M.trim))  # frieze board
    return P

def materials(pal, wall_kind, seed):
    M = SimpleNamespace()
    if wall_kind == 'siding': M.wall = tmat('Wall', siding_tex(pal['wall'], seed)); M.ws = 1 / 2.0
    elif wall_kind == 'plaster': M.wall = tmat('Wall', plaster_tex(pal['wall'], seed)); M.ws = 1 / 3.0
    else: M.wall = tmat('Wall', brick_tex(pal['wall'], seed)); M.ws = 1 / 1.6
    M.trim = mat('Trim', pal['trim'], 0.6)
    M.shutter = mat('Shutter', pal['shutter'], 0.6)
    M.louver = tmat('Louver', louver_tex(pal['shutter']), 0.65)
    M.door = mat('DoorPaint', pal['door'], 0.45)
    M.roof = tmat('Roof', shingle_tex(pal['roof'], seed + 7), 0.9)
    M.stone = tmat('Foundation', stone_tex(pal.get('stone', (0.62, 0.6, 0.56)), seed + 3), 0.95)
    M.brick = tmat('Brick', brick_tex(pal.get('brick', (0.62, 0.3, 0.22)), seed + 11), 0.9)
    M.deck = tmat('Deck', plank_tex(pal.get('deck', (0.55, 0.53, 0.5)), seed + 4), 0.8)
    M.glass = mat('Window', (1.0, 0.85, 0.55), 0.2)
    M.lampglass = mat('LampGlass', (1.0, 0.86, 0.55), 0.2)
    M.curtain = mat('Curtain', pal.get('curtain', (0.93, 0.9, 0.82)), 0.9)
    M.metal = mat('LampMetal', (0.06, 0.06, 0.06), 0.5)
    M.brass = mat('Brass', (0.85, 0.65, 0.25), 0.3); M.brass.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.8
    M.leaf = mat('Leaf', (0.2, 0.42, 0.16), 0.8)
    M.soil = mat('Soil', (0.2, 0.13, 0.08), 1.0)
    M.fbox = mat('FlowerBox', pal.get('fbox', pal['shutter']), 0.6)
    M.flowers = [mat('FlowerA', pal.get('fa', (0.85, 0.12, 0.18)), 0.7), mat('FlowerB', (1.0, 0.82, 0.25), 0.7), mat('FlowerC', (0.95, 0.55, 0.7), 0.7)]
    M.conc = tmat('StepStone', plaster_tex((0.7, 0.68, 0.64), seed + 9), 0.9)
    M.cap = mat('ChimneyCap', (0.5, 0.49, 0.47), 0.9)
    M.pot = mat('ChimneyPot', (0.6, 0.32, 0.2), 0.8)
    M.ceiling = mat('PorchCeiling', pal.get('ceil', (0.7, 0.85, 0.88)), 0.7)
    return M

def finish(name, P, door):
    house = join(P, 'House')
    export(name)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print(name, 'tris', tris)

def front(o, x, z, y=YF): return put(o, (x, y, z), 0)
def side(o, xs, y, z, xw=HW): return put(o, (xs * xw, y, z), xs * PI / 2)
def back(o, x, z, yb=HD): return put(o, (x, yb, z), PI)

# ================================================================== house A: two-storey colonial
def house_a():
    reset(); RNG.__init__(np.random.PCG64(1))
    M = materials(dict(wall=(0.95, 0.88, 0.72), trim=(0.96, 0.95, 0.9), shutter=(0.6, 0.11, 0.09), door=(0.58, 0.1, 0.08),
                       roof=(0.7, 0.33, 0.2), brick=(0.66, 0.34, 0.24), fa=(0.9, 0.2, 0.2), curtain=(0.95, 0.93, 0.86)), 'plaster', 10)
    ZE = 6.5; P = body(-HW, HW, -HD, HD, ZE, M)
    P.append(bx((W + 0.12, D + 0.12, 0.16), (0, 0, 3.45), M.trim))         # belt course between floors
    P += gable(HW, HD, ZE, 2.2, M, o=0.5, ox=0.4)
    P += chimney(-HW - 0.45, 0.6, 0.0, 9.3, M, sx=1.0, sy=1.3)
    # ground floor
    for x in (-3.4, 3.4): P.append(front(window(1.3, 2.0, M, flower=True), x, 1.25))
    # upper floor
    for x in (-3.4, 3.4): P.append(front(window(1.3, 1.7, M), x, 4.25))
    P.append(front(window(1.0, 1.15, M, cols=2), 0, 4.9))
    # sides and back
    for xs in (-1, 1):
        for y in (-1.6, 1.6):
            if xs == -1 and y > 0: continue   # chimney
            P.append(side(window(1.1, 1.8, M, shutters=False), xs, y, 1.3))
            P.append(side(window(1.1, 1.6, M, shutters=False), xs, y, 4.3))
        P.append(side(window(0.7, 0.9, M, shutters=False, curtains=False, cols=2), xs, 0, 7.1))
    for x in (-3.4, 0, 3.4):
        P.append(back(window(1.1, 1.8, M, shutters=False), x, 1.3)); P.append(back(window(1.1, 1.6, M, shutters=False), x, 4.3))
    # door + portico
    dr = front(door_leaf(M), 0, PF)
    P.append(front(door_surround(M, transom=True, head=False, pilaster=0.16), 0, PF))
    pd, pw = 0.95, 3.2                                  # portico depth (to y=-4.6), width
    P.append(tb((pw + 0.4, pd, PF - 0.08), (0, YF - pd / 2, (PF - 0.08) / 2), M.brick, 1 / 1.6, 0.02))
    P.append(tb((pw + 0.5, pd + 0.06, 0.08), (0, YF - pd / 2 - 0.03, PF - 0.04), M.deck, 1 / 1.2, 0.01))
    P += [put(join(steps(pw - 0.4, 0, M, mat_=M.conc)), (0, YF - pd, 0))]
    hc = 2.75
    for x in (-1.3, 1.3):
        P.append(put(column(hc, M), (x, YF - pd + 0.25, PF)))
        P.append(put(bx((0.26, 0.12, hc), (0, -0.06, hc / 2), M.trim), (x, YF, PF)))   # pilaster on wall
    zb = PF + hc
    P.append(bx((pw + 0.1, pd + 0.1, 0.32), (0, YF - pd / 2, zb + 0.16), M.trim, 0.02))   # entablature
    P.append(bx((pw - 0.2, pd - 0.1, 0.04), (0, YF - pd / 2, zb - 0.01), M.ceiling))
    ped = gable(pd / 2 + 0.05, pw / 2 + 0.05, zb + 0.32, 0.6, M, o=0.12, ox=0.15, t=0.14, wallmat=M.trim, soffit=False)
    P.append(put(join(ped), (0, YF - pd / 2 + 0.05, 0), -PI / 2))
    for x in (-1.0, 1.0): P.append(put(lamp(M), (x * 0.98, YF - 0.12, PF + 1.95)))
    finish('house_a', P, dr)

# ================================================================== house B: bungalow with big porch + dormer
def house_b():
    reset(); RNG.__init__(np.random.PCG64(2))
    M = materials(dict(wall=(0.96, 0.84, 0.5), trim=(0.97, 0.96, 0.92), shutter=(0.2, 0.37, 0.25), door=(0.16, 0.22, 0.38),
                       roof=(0.27, 0.27, 0.29), brick=(0.55, 0.3, 0.24), deck=(0.5, 0.48, 0.46), fa=(0.95, 0.35, 0.5),
                       curtain=(0.97, 0.94, 0.85), ceil=(0.72, 0.86, 0.9)), 'siding', 20)
    ZE = 4.4; RISE = 3.0
    P = body(-HW, HW, -HD, HD, ZE, M)
    pdp = 0.95                                          # porch to y = -4.6
    P += gable(HW, HD, ZE, RISE, M, o=0.5, of=1.3, ox=0.45)
    P += chimney(3.6, 1.3, 4.0, 8.4, M)
    # porch deck + skirt + steps
    P.append(tb((W - 0.6, pdp, PF - 0.1), (0, YF - pdp / 2, (PF - 0.1) / 2), M.stone, 1 / 1.5))
    P.append(tb((W - 0.4, pdp + 0.1, 0.1), (0, YF - pdp / 2 - 0.05, PF - 0.05), M.deck, 1 / 1.2, 0.01))
    P.append(put(join(steps(2.4, 0, M)), (0, YF - pdp, 0)))
    ta = RISE / HD; zbeam = ZE - 1.3 * ta  # roof underside at the front eave
    cy = YF - pdp + 0.28
    for x in (-4.9, -1.5, 1.5, 4.9):
        P.append(put(column(zbeam - PF - 0.28, M, r=0.15), (x, cy, PF)))
    P.append(bx((W - 0.4, 0.3, 0.3), (0, cy, zbeam - 0.15), M.trim, 0.02))
    for a_, b_ in ((-4.75, -1.65), (1.65, 4.75)): P.append(put(railing(a_, b_, M), (0, cy, PF)))
    for xs in (-1, 1): P.append(put(railing(-0.55, 0.55, M), (xs * 4.9, YF - 0.4, PF), PI / 2))
    # dormer on the front slab
    dw, dz0, dze = 3.0, 5.5, 6.65
    yd = YF + 1.3
    P += [tb((dw, 2.35, dze - dz0), (0, yd + 1.175, (dz0 + dze) / 2), M.wall, M.ws)]
    for sx in (-1, 1): P.append(bx((0.2, 0.2, dze - dz0), (sx * dw / 2, yd, (dz0 + dze) / 2), M.trim))
    P.append(bx((dw + 0.06, 0.1, 0.2), (0, yd - 0.02, dze - 0.1), M.trim))
    dr_ = gable(1.0, dw / 2, dze, 0.6, M, o=0.2, ox=0.25, t=0.15, ws=M.ws)
    P.append(put(join(dr_), (0, yd + 0.95, 0), -PI / 2))
    w2 = put(window(1.0, 0.8, M, shutters=False, crown=False, cols=2), (-0.6, yd, dz0 + 0.3)); P.append(w2)
    P.append(put(window(1.0, 0.8, M, shutters=False, crown=False, cols=2), (0.6, yd, dz0 + 0.3)))
    # windows
    for x in (-3.3, 3.3): P.append(front(window(1.4, 1.95, M, flower=True), x, 1.25))
    for xs in (-1, 1):
        for y in (-1.6, 1.6): P.append(side(window(1.1, 1.7, M), xs, y, 1.35))
        P.append(side(window(0.9, 1.0, M, shutters=False, cols=2), xs, 0, 5.2))
    for x in (-3.0, 0.5, 3.0): P.append(back(window(1.1, 1.7, M, shutters=False), x, 1.35))
    dr = front(door_leaf(M, glass=True), 0, PF)
    P.append(front(door_surround(M, transom=False, head=True), 0, PF))
    for x in (-1.15, 1.15): P.append(put(lamp(M), (x, YF - 0.12, PF + 1.95)))
    finish('house_b', P, dr)

# ================================================================== house C: front-gabled brick cottage
def house_c():
    reset(); RNG.__init__(np.random.PCG64(3))
    M = materials(dict(wall=(0.66, 0.31, 0.22), trim=(0.95, 0.92, 0.84), shutter=(0.42, 0.53, 0.42), door=(0.3, 0.42, 0.33),
                       roof=(0.3, 0.33, 0.38), brick=(0.64, 0.3, 0.22), fbox=(0.95, 0.92, 0.84), fa=(0.95, 0.85, 0.3),
                       curtain=(0.9, 0.86, 0.78)), 'brick', 30)
    ZE = 4.7; RISE = 3.4
    P = body(-HW, HW, -HD, HD, ZE, M)
    gm = tmat('GableSiding', siding_tex((0.93, 0.89, 0.78), 31), 0.8)
    g = gable(HD, HW, ZE, RISE, M, o=0.5, ox=0.45, wallmat=gm, ws=1 / 2.0)
    P.append(put(join(g), (0, 0, 0), PI / 2))
    P += chimney(HW + 0.4, 1.4, 0.0, 8.2, M, sx=0.8, sy=1.2)
    # brick lintels (soldier course) instead of plain crowns on the brick walls
    def bwin(w, h, **k):
        o = window(w, h, M, crown=False, **k)
        l = tb((w + 0.5, 0.1, 0.3), (0, -0.05, h + 0.28), M.brick, 1 / 1.6)
        ks = bx((0.22, 0.14, 0.38), (0, -0.08, h + 0.3), M.trim, 0.02)
        return join([o, l, ks], 'win')
    for x in (-3.3, 3.3): P.append(front(bwin(1.3, 1.95, flower=True), x, 1.25))
    P.append(front(window(1.1, 1.3, M, cols=2), 0, ZE + 0.9))      # attic window in the gable
    P.append(bx((W + 0.1, 0.18, 0.14), (0, YF - 0.05, ZE + 0.05), M.trim))
    for xs in (-1, 1):
        for y in (-1.8, 1.6):
            if xs == 1 and y > 0: continue
            P.append(side(bwin(1.1, 1.7, shutters=False), xs, y, 1.35))
    for x in (-3.0, 3.0): P.append(back(bwin(1.1, 1.7, shutters=False), x, 1.35))
    P.append(back(window(1.0, 1.1, M, shutters=False, cols=2), 0, ZE + 0.9))
    # stoop + hood
    sw_, sd = 2.8, 0.94
    P.append(tb((sw_, sd, PF), (0, YF - sd / 2, PF / 2), M.brick, 1 / 1.6, 0.01))
    P.append(tb((sw_ + 0.1, sd + 0.06, 0.08), (0, YF - sd / 2 - 0.03, PF - 0.03), M.conc, 1 / 3.0, 0.01))
    P.append(put(join(steps(sw_ - 0.6, 0, M, mat_=M.conc)), (0, YF - sd, 0)))
    dr = front(door_leaf(M), 0, PF)
    P.append(front(door_surround(M, transom=True, head=False, pilaster=0.18), 0, PF))
    hz = PF + 3.05
    hood = gable(0.6, 1.25, hz, 0.65, M, o=0.12, ox=0.1, t=0.14, wallmat=M.trim, soffit=False)
    P.append(put(join(hood), (0, YF - 0.55, 0), -PI / 2))
    P.append(bx((2.5, 1.1, 0.06), (0, YF - 0.55, hz + 0.0), M.trim))
    for sx in (-1, 1):     # brackets
        P.append(bx((0.14, 0.8, 0.16), (sx * 1.15, YF - 0.4, hz - 0.1), M.trim, 0.02))
        P.append(bx((0.14, 0.16, 0.6), (sx * 1.15, YF - 0.08, hz - 0.45), M.trim, 0.02))
        P.append(put(railing(-0.45, 0.45, M, h=0.85), (sx * (sw_ / 2 - 0.08), YF - sd / 2, PF), PI / 2))
    for x in (-1.0, 1.0): P.append(put(lamp(M), (x * 1.0, YF - 0.12, PF + 1.9)))
    finish('house_c', P, dr)

# ================================================================== house D: L-shaped farmhouse
def house_d():
    reset(); RNG.__init__(np.random.PCG64(4))
    M = materials(dict(wall=(0.56, 0.64, 0.72), trim=(0.96, 0.96, 0.94), shutter=(0.1, 0.1, 0.11), door=(0.62, 0.1, 0.09),
                       roof=(0.22, 0.2, 0.19), brick=(0.6, 0.32, 0.24), deck=(0.56, 0.52, 0.47), fbox=(0.96, 0.96, 0.94),
                       fa=(0.95, 0.4, 0.2), curtain=(0.96, 0.95, 0.9), ceil=(0.75, 0.88, 0.92)), 'siding', 40)
    XW = -1.45                     # wing spans XW..HW (front-gabled, two storey); left block -HW..XW recessed
    YL = -2.0                      # left block front wall
    ZW, RW = 6.2, 2.4
    ZL, RL = 4.2, 2.0
    P = body(XW, HW, -HD, HD, ZW, M)
    P += body(-HW, XW, YL, HD, ZL, M)
    cxw = (XW + HW) / 2; hww = (HW - XW) / 2
    P.append(bx((HW - XW + 0.12, D + 0.12, 0.16), (cxw, 0, 3.4), M.trim))
    g = gable(HD, hww, ZW, RW, M, o=0.45, ox=0.4, ws=M.ws)
    P.append(put(join(g), (cxw, 0, 0), PI / 2))
    hdl = (HD - YL) / 2
    g2 = gable((XW + HW) / 2 + 0.2, hdl, ZL, RL, M, o=0.4, ox=0.35, ws=M.ws)
    P.append(put(join(g2), ((-HW + XW) / 2 - 0.2, (YL + HD) / 2, 0)))
    P += chimney(-4.1, 1.6, 3.5, 7.8, M)
    # wing windows
    P.append(front(window(1.3, 1.95, M, flower=True), 3.3, 1.25))
    for x in (0.4, 3.4): P.append(front(window(1.2, 1.7, M), x, 4.15))
    P.append(front(window(0.9, 0.9, M, shutters=False, cols=2), cxw, ZW + 0.55))
    P.append(bx((HW - XW + 0.1, 0.18, 0.14), (cxw, YF - 0.05, ZW + 0.05), M.trim))
    # left block front (recessed)
    P.append(put(window(1.4, 1.95, M), (-3.45, YL, 1.25)))
    # sides / back
    for y in (-1.6, 1.6):
        P.append(side(window(1.1, 1.7, M, shutters=False), 1, y, 1.35)); P.append(side(window(1.1, 1.6, M, shutters=False), 1, y, 4.2))
    P.append(side(window(1.1, 1.7, M, shutters=False), -1, 0.4, 1.35))
    for x in (-3.4, 0.3, 3.4): P.append(back(window(1.1, 1.7, M, shutters=False), x, 1.35))
    for x in (0.3, 3.4): P.append(back(window(1.1, 1.6, M, shutters=False), x, 4.2))
    # wrap porch: in front of the left block and the door
    px0, px1, py1 = -HW + 0.1, 1.25, YF - 0.9
    P.append(tb((px1 - px0, YL - py1, PF - 0.1), ((px0 + px1) / 2, (YL + py1) / 2, (PF - 0.1) / 2), M.stone, 1 / 1.5))
    P.append(tb((px1 - px0 + 0.1, YL - py1 + 0.06, 0.1), ((px0 + px1) / 2, (YL + py1) / 2 - 0.03, PF - 0.05), M.deck, 1 / 1.2, 0.01))
    P.append(put(join(steps(1.9, 0, M)), (0, py1, 0)))
    P += shed(px0 - 0.15, px1 + 0.2, YL, py1 - 0.3, 3.95, 3.3, M)
    cy = py1 + 0.25; zt = 3.3 + 0.3 * math.tan(math.atan2(0.65, YL - py1 + 0.3))
    for x in (px0 + 0.2, -2.9, -1.05, 1.05): P.append(put(column(zt - PF - 0.22, M, r=0.13), (x, cy, PF)))
    P.append(bx((px1 - px0 + 0.1, 0.26, 0.24), ((px0 + px1) / 2 + 0.05, cy, zt - 0.1), M.trim))
    P.append(bx((px1 - px0, YL - py1 - 0.1, 0.04), ((px0 + px1) / 2, (YL + py1) / 2, 3.45), M.ceiling))
    for a_, b_ in ((px0 + 0.35, -3.05), (-2.75, -1.2)): P.append(put(railing(a_, b_, M), (0, cy, PF)))
    P.append(put(railing(-0.95, 0.75, M), (px0 + 0.2, (YL + py1) / 2 + 0.05, PF), PI / 2))
    dr = front(door_leaf(M), 0, PF)
    P.append(front(door_surround(M, transom=False, head=False, pilaster=0.18), 0, PF))
    P.append(put(lamp(M), (1.1, YF - 0.12, PF + 1.9)))
    P.append(put(lamp(M), (-1.1, YF - 0.12, PF + 1.9)))
    # bench-height flower planter on porch rail side
    finish('house_d', P, dr)

if __name__ == '__main__':
    which = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['a', 'b', 'c', 'd']
    for k in which: globals()['house_' + k]()
