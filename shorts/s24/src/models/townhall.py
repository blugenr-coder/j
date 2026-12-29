# Town hall with an open belfry and a swinging bronze bell.
# Footprint ~6 x 4 (plus portico and steps), belfry spire tip ~10. Front faces -Y.
# Swing contract: Empty 'BellPivot' at the axle (0, 0, 6.9); Bell, clapper, headstock, straps and wheel
# are its children. The axle runs along Blender Y, so rotating BellPivot about its local Y
# (three.js Z after export) swings the bell side to side as seen from the front.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np
from mathutils import Vector, Matrix

reset()
RNG = np.random.default_rng(7)

# ------------------------------------------------------------------ textures
def make_img(name, arr):
    h, w, _ = arr.shape
    img = bpy.data.images.new(name, w, h, alpha=False)
    rgba = np.ones((h, w, 4), np.float32); rgba[..., :3] = np.clip(arr, 0, 1)
    img.pixels.foreach_set(rgba[::-1].ravel())          # blender stores bottom row first
    path = os.path.join(bpy.app.tempdir or '/tmp', name + '.jpg')
    img.filepath_raw = path; img.file_format = 'JPEG'; bpy.context.scene.render.image_settings.quality = 88
    img.save(); bpy.data.images.remove(img)
    img = bpy.data.images.load(path); img.pack(); return img

def smooth_noise(n, cells, amp):
    g = RNG.random((cells + 1, cells + 1))
    x = np.linspace(0, cells, n, endpoint=False); i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f)
    a = g[i][:, i]; b = g[i][:, i + 1]; c = g[i + 1][:, i]; d = g[i + 1][:, i + 1]
    fx = f[None, :]; fy = f[:, None]
    return ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy - 0.5) * amp

def tex_brick(n=512, rows=12, cols=6):
    img = np.zeros((n, n, 3)); mortar = np.array([0.78, 0.74, 0.68])
    rh = n // rows; cw = n // cols
    for r in range(rows):
        off = (cw // 2) * (r % 2)
        for c in range(-1, cols + 1):
            base = np.array([0.62, 0.27, 0.18]) * (0.82 + 0.32 * RNG.random()) + RNG.normal(0, 0.025, 3)
            x0 = c * cw + off; y0 = r * rh
            xs = np.arange(x0, x0 + cw) % n
            img[y0:y0 + rh][:, xs] = base
    img += smooth_noise(n, 32, 0.08)[..., None] + RNG.normal(0, 0.02, (n, n, 1))
    m = 5
    for r in range(rows + 1):
        img[max(r * rh - m // 2, 0):r * rh + m // 2 + 1] = mortar
        if r < rows:
            off = (cw // 2) * (r % 2)
            for c in range(cols + 1):
                x = (c * cw + off) % n
                img[r * rh:(r + 1) * rh, max(x - m // 2, 0):x + m // 2 + 1] = mortar
    # soft shadow under each course
    for r in range(rows):
        y = r * rh + m // 2 + 1; img[y:y + 3] *= 0.85
    return img

def tex_stone(n=512, rows=4):
    img = np.zeros((n, n, 3)); rh = n // rows; gap = np.array([0.33, 0.31, 0.29])
    for r in range(rows):
        x = int(RNG.integers(0, 60))
        while x < n + 200:
            w = int(RNG.integers(90, 190)); tone = 0.55 + 0.2 * RNG.random()
            col = np.array([tone, tone * 0.97, tone * 0.9]) + RNG.normal(0, 0.02, 3)
            xs = np.arange(x, x + w) % n
            img[r * rh:(r + 1) * rh][:, xs] = col
            # bevel highlight / shadow
            img[r * rh + 6:r * rh + 12][:, xs] *= 1.1
            img[(r + 1) * rh - 12:(r + 1) * rh - 6][:, xs] *= 0.82
            xe = (x + w) % n; img[r * rh:(r + 1) * rh, max(xe - 6, 0):xe + 1] = gap
            x += w
        img[r * rh:r * rh + 6] = gap
    img += smooth_noise(n, 24, 0.12)[..., None] + RNG.normal(0, 0.025, (n, n, 1))
    return img

def tex_shingle(n=512, rows=10, base=(0.36, 0.40, 0.48)):
    img = np.zeros((n, n, 3)); rh = n // rows; base = np.array(base)
    for r in range(rows):
        x = int(RNG.integers(0, 40)) + (r % 2) * 25
        while x < n + 120:
            w = int(RNG.integers(40, 72)); col = base * (0.8 + 0.35 * RNG.random())
            xs = np.arange(x, x + w) % n
            seg = np.linspace(0.75, 1.08, rh)[:, None, None]     # darker at the top (covered) end
            img[r * rh:(r + 1) * rh][:, xs] = col * seg
            img[r * rh:(r + 1) * rh, xs[-3:]] *= 0.55            # gap between shingles
            x += w
        img[(r + 1) * rh - 5:(r + 1) * rh] *= 0.45              # shadow line at the butt edge
    img += smooth_noise(n, 20, 0.06)[..., None] + RNG.normal(0, 0.015, (n, n, 1))
    return img[::-1]   # butt edges point down when v grows upward

def tex_wood(n=256, base=(0.45, 0.27, 0.14), planks=4, vertical=True):
    y = np.arange(n)[:, None]; x = np.arange(n)[None, :]
    a = x if vertical else y; b = y if vertical else x
    warp = smooth_noise(n, 5, 14.0)
    grain = 0.5 + 0.5 * np.sin((a + warp) * 0.45 + np.sin(b * 0.03) * 3)
    img = np.array(base)[None, None, :] * (0.78 + 0.28 * grain[..., None])
    pw = n // planks
    for p in range(planks):
        tone = 0.88 + 0.2 * RNG.random()
        sl = (slice(None), slice(p * pw, (p + 1) * pw)) if vertical else (slice(p * pw, (p + 1) * pw), slice(None))
        img[sl] *= tone
        edge = (slice(None), slice(p * pw, p * pw + 3)) if vertical else (slice(p * pw, p * pw + 3), slice(None))
        img[edge] *= 0.45
    img += RNG.normal(0, 0.012, (n, n, 1))
    return img

def tex_oak(n=256, planks=4):
    """Weathered brown oak: fine grain along U, narrow planks with dark joints and a few knots."""
    y = np.arange(n)[:, None].astype(float); x = np.arange(n)[None, :].astype(float)
    warp = smooth_noise(n, 6, 10.0)
    grain = 0.5 + 0.5 * np.sin((y + warp) * 1.1 + np.sin(x * 0.05) * 2.0)
    fine = 0.5 + 0.5 * np.sin((y + warp * 0.6) * 3.3)
    base = np.array([0.40, 0.28, 0.18])
    img = base[None, None, :] * (0.80 + 0.16 * grain[..., None] + 0.06 * fine[..., None])
    pw = n // planks
    for p in range(planks):
        img[p * pw:(p + 1) * pw] *= 0.86 + 0.22 * RNG.random()
        img[p * pw:p * pw + 2] *= 0.4
        cut = int(RNG.integers(0, n))                        # butt joint
        img[p * pw:(p + 1) * pw, cut:cut + 2] *= 0.45
        for _ in range(2):                                   # knots
            cy, cx = p * pw + int(RNG.integers(8, pw - 8)), int(RNG.integers(0, n))
            d = ((y - cy) ** 2 * 2.5 + (x - cx) ** 2) ** 0.5
            img *= (1 - 0.35 * np.exp(-(d / 4.0) ** 2))[..., None]
    img += smooth_noise(n, 8, 0.05)[..., None] + RNG.normal(0, 0.012, (n, n, 1))
    return img

def tex_bell(n=512):
    """Bronze bell skin. V runs along the lathe profile (0 = inside crown, 1 = top of outer crown),
    U runs around. Polished strike ring at the lip, dark grooves at the beads, a cast inscription band on
    the waist, a few green-brown patina streaks running down from the shoulder (tileable in U)."""
    v = np.linspace(0, 1, n)[:, None]; u = np.linspace(0, 1, n, endpoint=False)[None, :]
    bronze = np.array([0.80, 0.56, 0.22])
    img = np.ones((n, n, 3)) * bronze
    # cast-surface mottling (tileable: sums of integer-frequency sines)
    mott = sum(np.sin(2 * np.pi * (k * u + RNG.random())) * np.sin(2 * np.pi * (k * 0.7 * v + RNG.random())) / k
               for k in (3, 5, 9, 14))
    img *= (1 + 0.06 * mott)[..., None]
    def band(v0, v1, col, mix=1.0):
        m = ((v >= v0) & (v < v1)).astype(float) * mix
        img[:] = img * (1 - m[..., None]) + np.array(col) * m[..., None]
    # profile index fractions (see BELL_PROFILE below)
    band(0.00, V_LIP[0], (0.42, 0.29, 0.13))           # inside: dull, dark
    band(V_LIP[0], V_LIP[1], (0.98, 0.78, 0.40))       # polished strike ring / lip
    for vv in V_GROOVES:                               # bead lines: dark grime in the grooves
        img[(np.abs(v[:, 0] - vv) < 0.006)] *= 0.55
    # inscription band on the waist: rows of small raised "letters" (darker, with a light top edge)
    vi0, vi1 = V_INSCR
    rows = np.where((v[:, 0] > vi0) & (v[:, 0] < vi1))[0]
    if len(rows):
        r0, r1 = rows[0], rows[-1]
        letters = 46; lw = n // letters
        for i in range(letters):
            if i % 12 == 11: continue                  # word gaps
            x0 = i * lw + 2; pat = RNG.random((3, 2)) > 0.35
            hh = (r1 - r0) // 3
            for a in range(3):
                for b in range(2):
                    if pat[a, b]:
                        ys = slice(r0 + a * hh, r0 + (a + 1) * hh); xs = slice(x0 + b * (lw - 4) // 2, x0 + (b + 1) * (lw - 4) // 2)
                        img[ys, xs] *= 0.68
                        img[ys.start:ys.start + 2, xs] *= 1.35   # lit top edge of the raised letter
        img[r0 - 3:r0] *= 0.6; img[r1:r1 + 3] *= 0.6    # fillets around the band
    # patina streaks from the shoulder downwards
    streak = np.zeros((n, n))
    for k, ph in ((7, RNG.random()), (11, RNG.random()), (17, RNG.random())):
        streak += np.clip(np.sin(2 * np.pi * (k * u + ph)), 0, 1) ** 6
    fall = np.clip((v - 0.62) / 0.3, 0, 1)             # strongest near the crown, fades towards the waist
    pat = np.clip(streak * fall * 0.55, 0, 0.6)
    img = img * (1 - pat[..., None]) + np.array([0.30, 0.42, 0.30]) * pat[..., None]
    img += RNG.normal(0, 0.012, (n, n, 1))
    return img[::-1]          # row 0 of the array is v = 0; make_img stores row 0 as the top (v = 1)

def tex_glass(n=128):
    """Window glass: dark blue-grey pane with a diagonal sheen and cream curtains tied back at the sides."""
    y = np.linspace(1, 0, n)[:, None]; x = np.linspace(0, 1, n)[None, :]
    img = np.ones((n, n, 3)) * np.array([0.16, 0.21, 0.27])
    img *= (0.85 + 0.3 * y)[..., None]
    sheen = np.exp(-((x + y * 0.8 - 0.75) / 0.07) ** 2) * 0.35 + np.exp(-((x + y * 0.8 - 0.98) / 0.03) ** 2) * 0.2
    img += sheen[..., None] * np.array([0.8, 0.85, 0.9])
    # curtains: width narrows at the tie-back (y ~ 0.45) and flares below
    w = 0.16 + 0.06 * np.abs(y - 0.45) / 0.55 + 0.05 * np.clip(0.45 - y, 0, 1)
    folds = 0.85 + 0.15 * np.sin(x * 120)
    cur = ((x < w) | (x > 1 - w)).astype(float)
    ccol = np.array([0.86, 0.80, 0.66])
    img = img * (1 - cur[..., None]) + (ccol * folds[..., None]) * cur[..., None]
    valance = (y > 0.9).astype(float)
    vcol = ccol[None, None, :] * 0.9 * (0.85 + 0.15 * np.sin(x * 60))[..., None]
    img = img * (1 - valance[..., None]) + vcol * valance[..., None]
    img[(np.abs(y[:, 0] - 0.9) < 0.012)] *= 0.6
    tie = (np.abs(y - 0.45) < 0.025) & cur.astype(bool)
    img[tie] = np.array([0.55, 0.18, 0.14])
    return img

# ------------------------------------------------------------------ bell profile (needed by its texture)
BZ = 5.9; H = 0.9
outer = [(0.500, 0.000), (0.507, 0.022), (0.506, 0.048), (0.494, 0.078), (0.478, 0.105), (0.490, 0.116), (0.476, 0.127),
         (0.452, 0.16), (0.42, 0.205), (0.392, 0.255), (0.372, 0.31), (0.384, 0.322), (0.369, 0.334), (0.355, 0.39),
         (0.345, 0.46), (0.338, 0.54), (0.334, 0.62), (0.334, 0.655), (0.348, 0.665), (0.348, 0.69), (0.333, 0.70),
         (0.326, 0.76), (0.312, 0.80), (0.285, 0.835), (0.24, 0.862), (0.17, 0.883), (0.09, 0.896), (0.0, 0.9)]
inner = [(0.0, 0.82), (0.12, 0.815), (0.2, 0.8), (0.25, 0.77), (0.27, 0.70), (0.28, 0.56), (0.29, 0.42), (0.31, 0.30),
         (0.345, 0.20), (0.39, 0.11), (0.42, 0.05), (0.438, 0.012)]
lip = [(0.455, -0.006), (0.48, -0.008)]
BELL_PROFILE = [(r, BZ + z * H / 0.9) for r, z in inner + lip + outer]
_NP = len(BELL_PROFILE) - 1
def _vfrac(idx): return idx / _NP
_io = len(inner) + len(lip)                    # index of first outer point
V_GROOVES = [_vfrac(_io + i) for i, (r, z) in enumerate(outer) if z in (0.105, 0.127, 0.31, 0.334, 0.655, 0.69, 0.70)]
V_LIP = (_vfrac(len(inner) - 2), _vfrac(_io + 4))
V_INSCR = (_vfrac(_io + [z for r, z in outer].index(0.39)) + 0.004, _vfrac(_io + [z for r, z in outer].index(0.54)) - 0.004)

def tmat(name, img, rough=0.8, metal=0.0, tint=None):
    m = mat(name, tint or (1, 1, 1), rough)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = metal
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m

def pmat(name, rgb, rough=0.55, metal=0.0):
    m = mat(name, rgb, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal; return m

M_BRICK = tmat('Brick', make_img('brick', tex_brick()), 0.85)
M_STONE = tmat('Stone', make_img('stone', tex_stone()), 0.9)
M_ROOF = tmat('Roof', make_img('shingle', tex_shingle()), 0.75)
M_SPIRE = tmat('SpireRoof', make_img('copper', tex_shingle(base=(0.33, 0.58, 0.50))), 0.6)
M_DOOR = tmat('Door', make_img('doorwood', tex_wood(base=(0.42, 0.2, 0.1))), 0.6)
M_TIMBER = tmat('Timber', make_img('oak', tex_oak()), 0.85)
M_TRIM = pmat('Trim', (0.93, 0.89, 0.80), 0.55)
M_TRIM2 = pmat('TrimShade', (0.80, 0.75, 0.66), 0.6)          # slightly darker cream for moldings
M_WIN = tmat('Window', make_img('glass', tex_glass()), 0.15)
M_SHUT = pmat('Shutter', (0.16, 0.33, 0.24), 0.6)
M_IRON = pmat('Iron', (0.09, 0.09, 0.1), 0.45, 0.6)
M_BELL = tmat('Bell', make_img('bronze', tex_bell()), 0.3, 0.7)
M_GILT = pmat('Gilt', (0.95, 0.72, 0.25), 0.3, 0.85)
M_STEP = M_STONE

# ------------------------------------------------------------------ helpers
STATIC = []          # meshes merged by material at the end
def S(o): STATIC.append(o); return o

def uvbox(o, tile=2.0):
    """Box-project world-space UVs (1 texture tile = `tile` units)."""
    me = o.data
    if not me.uv_layers: me.uv_layers.new(name='UVMap')
    uv = me.uv_layers.active.data; mw = o.matrix_world; nm = mw.to_3x3()
    for p in me.polygons:
        n = (nm @ p.normal); ax = max(range(3), key=lambda k: abs(n[k]))
        for li in p.loop_indices:
            v = mw @ me.vertices[me.loops[li].vertex_index].co
            if ax == 2: u, w = v.x, v.y
            elif ax == 0: u, w = v.y * (1 if n.x > 0 else -1), v.z
            else: u, w = v.x * (-1 if n.y > 0 else 1), v.z
            uv[li].uv = (u / tile, w / tile)
    return o

def B(name, size, loc, m, bevel=0.03, segs=None, tile=None):
    if segs is None: segs = 1 if bevel <= 0.021 else 2       # tiny bevels read fine with one segment
    o = box(name, size, loc, m, bevel, segs)
    if tile: uvbox(o, tile)
    return S(o)

def C(name, r, h, loc, m, verts=24, rot=(0, 0, 0), bevel=0.0):
    return S(cyl(name, r, h, loc, m, verts, rot, bevel))

def prism_xz(name, pts, y0, y1, m, smooth=False):
    """Polygon in the XZ plane (list of (x, z)), extruded from y0 to y1."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    f = [bm.verts.new((x, y0, z)) for x, z in pts]; b = [bm.verts.new((x, y1, z)) for x, z in pts]
    bm.faces.new(f); bm.faces.new(list(reversed(b)))
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((f[i], b[i], b[j], f[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    for p in me.polygons: p.use_smooth = False
    return o

def place_obj(o, rotz=0.0, offset=(0, 0, 0)):
    o.matrix_world = Matrix.Translation(offset) @ Matrix.Rotation(rotz, 4, 'Z') @ o.matrix_world
    bpy.context.view_layer.update()
    return o

def closed_lathe(name, prof, m, segs=48, loc=(0, 0, 0)):
    o = lathe(name, prof, m, segs, loc)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.004)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=0.004)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    return o

def lathe_uv(name, prof, m, segs=48):
    """Surface of revolution with UVs: U = angle / 2pi (seam duplicated), V = profile index / (n-1).
    Points with radius 0 become a single pole vertex (triangle fan), so there are no degenerate faces."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    rings = []
    for (r, z) in prof:
        if r < 1e-6:
            v = bm.verts.new((0, 0, z)); rings.append([v] * (segs + 1))
        else:
            ring = [bm.verts.new((r * math.cos(2 * math.pi * i / segs), r * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)]
            rings.append(ring + [ring[0]])
    n = len(prof) - 1
    for k in range(n):
        a, b = rings[k], rings[k + 1]
        for i in range(segs):
            quad = [(a[i], i, k), (a[i + 1], i + 1, k), (b[i + 1], i + 1, k + 1), (b[i], i, k + 1)]
            seen = []; vs = []
            for q in quad:
                if q[0] in seen: continue
                seen.append(q[0]); vs.append(q)
            if len(vs) < 3: continue
            f = bm.faces.new([q[0] for q in vs])
            for lp, q in zip(f.loops, vs):
                lp[uvl].uv = (q[1] / segs, q[2] / n)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50)); o.data.materials.append(m); return o

def uv_fit(o, a=0, b=2, flip_u=False):
    """Planar UVs: local axes a/b fitted to the 0..1 square (for window panes)."""
    me = o.data
    if not me.uv_layers: me.uv_layers.new(name='UVMap')
    uv = me.uv_layers.active.data
    cs = [v.co for v in me.vertices]
    lo = [min(c[k] for c in cs) for k in range(3)]; hi = [max(c[k] for c in cs) for k in range(3)]
    for p in me.polygons:
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co
            u = (c[a] - lo[a]) / max(hi[a] - lo[a], 1e-6); w = (c[b] - lo[b]) / max(hi[b] - lo[b], 1e-6)
            uv[li].uv = (1 - u if flip_u else u, w)
    return o

def rbox(name, size, loc, m, rot, bevel=0.0):
    o = box(name, size, (0, 0, 0), m, bevel)
    o.rotation_euler = rot; apply_rot(o); o.location = loc; return o

def apply_rot(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

def join(objs, name):
    objs = [o for o in objs if o]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = name; return o

# ------------------------------------------------------------------ dimensions
HW, HD = 3.0, 2.0          # hall half-width (X) / half-depth (Y)
Z0 = 0.55                  # top of stone plinth = floor level
WALL_TOP = 3.4
EAVE_Z, RIDGE_Z = 3.62, 4.78
TW = 1.1                   # tower half-width
BF = 1.25                  # belfry half-width
FLOOR = 5.72               # belfry floor top
SPRING, ARCH_TOP, ENT_TOP = 7.0, 7.52, 7.95
PIV = 6.9                  # bell axle

# ------------------------------------------------------------------ hall body
B('Plinth', (2 * HW + 0.24, 2 * HD + 0.24, Z0), (0, 0, Z0 / 2), M_STONE, 0.04, tile=2.0)
B('PlinthCap', (2 * HW + 0.32, 2 * HD + 0.32, 0.1), (0, 0, Z0 + 0.0), M_TRIM2, 0.03)
B('Walls', (2 * HW, 2 * HD, WALL_TOP - Z0), (0, 0, (WALL_TOP + Z0) / 2), M_BRICK, 0.02, tile=2.0)
# string course between floors
B('Band', (2 * HW + 0.1, 2 * HD + 0.1, 0.12), (0, 0, 2.95), M_TRIM, 0.03)
# cornice: frieze + stepped crown molding
B('Frieze', (2 * HW + 0.08, 2 * HD + 0.08, 0.26), (0, 0, WALL_TOP + 0.05), M_TRIM, 0.02)
B('Cornice1', (2 * HW + 0.26, 2 * HD + 0.26, 0.1), (0, 0, WALL_TOP + 0.22), M_TRIM2, 0.03)
B('Cornice2', (2 * HW + 0.42, 2 * HD + 0.42, 0.1), (0, 0, WALL_TOP + 0.31), M_TRIM, 0.035)
# dentils under the cornice (front and back)
for sy in (-1, 1):
    for i in range(29):
        x = -2.8 + i * 0.2
        B('Dentil', (0.09, 0.06, 0.09), (x, sy * (HD + 0.07), WALL_TOP + 0.13), M_TRIM, 0.0)
for sx in (-1, 1):
    for i in range(19):
        y = -1.8 + i * 0.2
        B('Dentil', (0.06, 0.09, 0.09), (sx * (HW + 0.07), y, WALL_TOP + 0.13), M_TRIM, 0.0)
# quoins at the corners (alternating long/short cream blocks)
for sx in (-1, 1):
    for sy in (-1, 1):
        for k in range(7):
            z = Z0 + 0.2 + k * 0.38; L = 0.46 if k % 2 == 0 else 0.3
            B('Quoin', (L, 0.06, 0.3), (sx * (HW - L / 2 + 0.03), sy * (HD + 0.01), z), M_TRIM, 0.02)
            B('Quoin', (0.06, L, 0.3), (sx * (HW + 0.01), sy * (HD - L / 2 + 0.03), z), M_TRIM, 0.02)

# ------------------------------------------------------------------ main roof (ridge along X, gable ends)
run = HD + 0.3; rise = RIDGE_Z - EAVE_Z; ang = math.atan2(rise, run); slope = math.hypot(run, rise)
for sy in (-1, 1):
    o = box('RoofSlab', (2 * HW + 0.6, slope + 0.05, 0.14), (0, 0, 0), M_ROOF, 0.03, 2)
    o.rotation_euler = (ang if sy < 0 else -ang, 0, 0)
    o.location = (0, sy * run / 2, EAVE_Z + rise / 2 + 0.07)
    apply_rot(o); bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    S(uvbox(o, 1.8))
    # fascia board along the eave
    B('Fascia', (2 * HW + 0.64, 0.08, 0.18), (0, sy * (run + 0.02), EAVE_Z - 0.02), M_TRIM, 0.02)
    # raking bargeboards on both gable ends, with a small drip moulding along the bottom edge
    for sx in (-1, 1):
        for bw, bh, dz, dx, m_ in ((0.08, 0.26, -0.05, 0.31, M_TRIM), (0.12, 0.06, -0.19, 0.29, M_TRIM2)):
            o = box('Barge', (bw, slope + 0.06, bh), (0, 0, 0), m_, 0.02, 1)
            o.rotation_euler = (ang if sy < 0 else -ang, 0, 0)
            o.location = (sx * (HW + dx), sy * run / 2, EAVE_Z + rise / 2 + 0.07 + dz)
            apply_rot(o); bpy.ops.object.transform_apply(location=True, rotation=False, scale=False); S(o)
for sx in (-1, 1):   # ridge finial blocks where the bargeboards meet
    B('BargeApex', (0.12, 0.2, 0.3), (sx * (HW + 0.31), 0, RIDGE_Z + 0.04), M_TRIM, 0.02)
o = C('RidgeCap', 0.1, 2 * HW + 0.64, (0, 0, RIDGE_Z + 0.14), M_ROOF, 12, (0, math.pi / 2, 0)); uvbox(o, 1.8)
# gable triangles (brick) with raking trim
for sx in (-1, 1):
    g = prism_xz('Gable', [(-HD, EAVE_Z - 0.05), (HD, EAVE_Z - 0.05), (0, RIDGE_Z + 0.02)], -0.1, 0.1, M_BRICK)
    g.rotation_euler = (0, 0, math.pi / 2); g.location = (sx * (HW - 0.12), 0, 0); apply_rot(g)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False); S(uvbox(g, 2.0))
    # oculus window in the gable
    o = C('GableRing', 0.3, 0.1, (sx * (HW - 0.0), 0, 4.08), M_TRIM, 32, (0, math.pi / 2, 0))
    w = cyl('GableWindow', 0.22, 0.1, (sx * (HW + 0.02), 0, 4.08), M_WIN, 32, (0, math.pi / 2, 0))
    uv_fit(w, 0, 1); [setattr(l, 'uv', (0.3 + 0.4 * l.uv[0], 0.5 + 0.35 * l.uv[1])) for l in w.data.uv_layers.active.data]
    for a in (0, math.pi / 2):
        S(rbox('GableMullion', (0.04, 0.04, 0.44), (sx * (HW + 0.07), 0, 4.08), M_TRIM, (a, 0, 0)))

# chimney (back right)
B('Chimney', (0.5, 0.5, 1.6), (2.1, 0.9, 4.6), M_BRICK, 0.02, tile=2.0)
B('ChimneyCap', (0.64, 0.64, 0.12), (2.1, 0.9, 5.42), M_STONE, 0.03, tile=2.0)
C('ChimneyPot', 0.09, 0.25, (2.1, 0.9, 5.58), M_IRON, 12)

# ------------------------------------------------------------------ windows
WIN_OBJS = []
def sbox(name, size, loc, m, bevel=0.0):
    return box(name, size, loc, m, bevel, 1)

def window(x, y, z, w=0.78, h=1.3, face='-y', shutters=True, arched=False):
    """Window centred at (x, z) on a wall facing `face`. Built facing -Y then rotated."""
    rot = {'-y': 0, '+y': math.pi, '-x': -math.pi / 2, '+x': math.pi / 2}[face]
    parts = []
    gl = sbox('Window', (w - 0.1, 0.06, h - 0.1), (0, 0.0, 0), M_WIN, 0.0)
    if arched:
        top = cyl('Window', (w - 0.1) / 2, 0.06, (0, 0.0, h / 2 - 0.05), M_WIN, 24, (math.pi / 2, 0, 0))
        gl = join([gl, top], 'Window')
    uv_fit(gl)
    fr = [sbox('WinFrame', (0.08, 0.12, h + 0.06), (sx * (w / 2), -0.03, 0), M_TRIM, 0.02) for sx in (-1, 1)]
    fr += [sbox('WinFrame', (w + 0.08, 0.12, 0.08), (0, -0.03, -h / 2), M_TRIM, 0.02)]
    if arched:
        a = prism_xz('WinArch', [(math.cos(t) * (w / 2 + 0.04), h / 2 - 0.05 + math.sin(t) * (w / 2 + 0.04)) for t in np.linspace(0, math.pi, 17)] +
                     [(math.cos(t) * (w / 2 - 0.04), h / 2 - 0.05 + math.sin(t) * (w / 2 - 0.04)) for t in np.linspace(math.pi, 0, 17)], -0.09, 0.03, M_TRIM)
        fr.append(a)
        fr.append(sbox('Keystone', (0.14, 0.14, 0.2), (0, -0.06, h / 2 - 0.05 + w / 2 + 0.02), M_TRIM, 0.02))
    else:
        fr.append(sbox('WinFrame', (w + 0.08, 0.12, 0.08), (0, -0.03, h / 2), M_TRIM, 0.02))
        fr.append(sbox('Lintel', (w + 0.34, 0.14, 0.16), (0, -0.05, h / 2 + 0.14), M_TRIM, 0.03))
        fr.append(sbox('Keystone', (0.16, 0.17, 0.22), (0, -0.07, h / 2 + 0.15), M_TRIM2, 0.02))
    fr.append(sbox('Mullion', (0.05, 0.08, h - 0.1), (0, -0.04, 0), M_TRIM, 0.0))
    for k in (1, 2):
        fr.append(sbox('Mullion', (w - 0.1, 0.08, 0.04), (0, -0.04, -h / 2 + k * h / 3), M_TRIM, 0.0))
    fr.append(sbox('Sill', (w + 0.3, 0.24, 0.08), (0, -0.1, -h / 2 - 0.08), M_TRIM, 0.025))
    fr.append(sbox('SillBracket', (w - 0.1, 0.1, 0.08), (0, -0.06, -h / 2 - 0.15), M_TRIM2, 0.02))
    sh = []
    if shutters:
        for sx in (-1, 1):
            p = sbox('Shutter', (w / 2 + 0.02, 0.05, h), (sx * (w * 0.75 + 0.07), -0.04, 0), M_SHUT, 0.015)
            sh.append(p)
            for k in range(5):
                sh.append(sbox('Louver', (w / 2 - 0.06, 0.03, 0.03), (sx * (w * 0.75 + 0.07), -0.075, -h / 2 + 0.2 + k * (h - 0.4) / 4), M_SHUT, 0.0))
    for o in [gl] + fr + sh:
        place_obj(o, rot, (x, y, z))
    S(join(fr, 'WinFrame'))
    if sh: S(join(sh, 'Shutter'))
    gl.name = 'Window'; WIN_OBJS.append(gl)

WY = -HD - 0.02
# front: two each side of the portico (ground floor tall windows)
for x in (-2.25, 2.25):
    window(x, WY, 1.75, 0.8, 1.45, '-y')
for x in (-1.45, 1.45):
    window(x, WY, 1.75, 0.6, 1.45, '-y', shutters=False, arched=True)
# back
for x in (-2.0, 0.0, 2.0):
    window(x, HD + 0.02, 1.75, 0.8, 1.45, '+y')
# sides
for sx in (-1, 1):
    for y in (-0.9, 0.9):
        window(sx * (HW + 0.02), y, 1.75, 0.8, 1.45, '+x' if sx > 0 else '-x')

# ------------------------------------------------------------------ front portico, door, steps
DY = -HD
# door surround (pilasters + entablature) and recessed door
B('DoorRecess', (1.3, 0.1, 2.3), (0, DY - 0.0, Z0 + 1.15), M_TRIM2, 0.0)
door_parts = [box('Door', (1.06, 0.1, 2.05), (0, DY - 0.07, Z0 + 1.03), M_DOOR, 0.02)]
for sx in (-1, 1):
    for z, h in ((Z0 + 0.55, 0.75), (Z0 + 1.5, 0.85)):
        door_parts.append(box('DoorPanel', (0.38, 0.05, h), (sx * 0.25, DY - 0.13, z), M_DOOR, 0.025))
door = join(door_parts, 'Door'); uvbox(door, 1.2)
knob = C('DoorKnob', 0.05, 0.08, (0.36, DY - 0.18, Z0 + 1.0), M_GILT, 12, (math.pi / 2, 0, 0))
B('DoorPlate', (0.06, 0.02, 0.22), (0.36, DY - 0.14, Z0 + 1.0), M_GILT, 0.01)
# transom (fanlight) over the door
tr = box('Window', (1.0, 0.06, 0.34), (0, DY - 0.05, Z0 + 2.27), M_WIN, 0.0); tr.name = 'Window'; WIN_OBJS.append(tr)
uv_fit(tr); [setattr(l, 'uv', (0.3 + 0.4 * l.uv[0], 0.55 + 0.25 * l.uv[1])) for l in tr.data.uv_layers.active.data]   # transom: plain glass strip
for k in (-1, 0, 1):
    B('TransomBar', (0.04, 0.07, 0.34), (k * 0.25, DY - 0.08, Z0 + 2.27), M_TRIM, 0.0)
B('TransomFrame', (1.2, 0.12, 0.08), (0, DY - 0.07, Z0 + 2.08), M_TRIM, 0.02)
B('TransomFrame', (1.2, 0.12, 0.08), (0, DY - 0.07, Z0 + 2.47), M_TRIM, 0.02)
for sx in (-1, 1):
    B('DoorJamb', (0.1, 0.14, 2.42), (sx * 0.6, DY - 0.07, Z0 + 1.21), M_TRIM, 0.02)

# portico: two columns, entablature and a small shingled gable
PY = DY - 0.72
for sx in (-1, 1):
    cx = sx * 1.0
    o = closed_lathe('Column', [(0.0, 0), (0.2, 0), (0.2, 0.1), (0.16, 0.13), (0.15, 0.2), (0.13, 2.0), (0.15, 2.08),
                                (0.19, 2.14), (0.19, 2.22), (0.0, 2.22)], M_TRIM, 24, (cx, PY, Z0))
    S(o)
    B('ColumnBase', (0.44, 0.44, 0.12), (cx, PY, Z0 + 0.04), M_TRIM2, 0.03)
    B('ColumnAbacus', (0.44, 0.44, 0.1), (cx, PY, Z0 + 2.25), M_TRIM2, 0.03)
    # matching pilaster on the wall
    B('Pilaster', (0.3, 0.1, 2.3), (cx, DY - 0.04, Z0 + 1.15), M_TRIM, 0.02)
ENT_Z = Z0 + 2.3
B('PorticoBeam', (2.5, 0.92, 0.26), (0, DY - 0.42, ENT_Z + 0.13), M_TRIM, 0.03)
B('PorticoBeam2', (2.62, 1.0, 0.08), (0, DY - 0.45, ENT_Z + 0.3), M_TRIM2, 0.02)
pz0 = ENT_Z + 0.34; prise = 0.55
tri = prism_xz('Pediment', [(-1.25, pz0), (1.25, pz0), (0, pz0 + prise)], DY - 0.88, DY - 0.1, M_TRIM); S(tri)
prun = 1.38; pang = math.atan2(prise + 0.05, prun); plen = math.hypot(prun, prise + 0.05)
for sx in (-1, 1):
    o = box('PorticoRoof', (plen, 1.08, 0.1), (0, 0, 0), M_ROOF, 0.02, 2)
    o.rotation_euler = (0, sx * pang, 0); o.location = (sx * prun / 2, DY - 0.47, pz0 + prise / 2 + 0.08)
    apply_rot(o); bpy.ops.object.transform_apply(location=True, rotation=False, scale=False); S(uvbox(o, 1.8))
    o = box('PedimentRake', (plen - 0.02, 0.1, 0.16), (0, 0, 0), M_TRIM, 0.02, 1)       # raking cornice
    o.rotation_euler = (0, sx * pang, 0); o.location = (sx * prun / 2, DY - 0.96, pz0 + prise / 2 + 0.02)
    apply_rot(o); bpy.ops.object.transform_apply(location=True, rotation=False, scale=False); S(o)
# round medallion in the pediment
C('Medallion', 0.15, 0.04, (0, DY - 0.9, pz0 + 0.2), M_GILT, 24, (math.pi / 2, 0, 0))
# steps (stone) from ground to floor level
for k in range(3):
    h = Z0 * (3 - k) / 3
    B('Step', (2.9 - k * 0.2, 0.42 + (2 - k) * 0.38, h), (0, DY - 0.2 - (0.42 + (2 - k) * 0.38) / 2 + 0.2, h / 2), M_STEP, 0.03, tile=1.5)
# portico floor slab
B('PorticoFloor', (2.7, 1.0, 0.06), (0, DY - 0.45, Z0 + 0.02), M_TRIM2, 0.02)
# lanterns either side of the door
for sx in (-1, 1):
    B('LanternArm', (0.04, 0.2, 0.04), (sx * 0.78, DY - 0.16, Z0 + 1.95), M_IRON, 0.0)
    B('LanternTop', (0.2, 0.2, 0.06), (sx * 0.78, DY - 0.28, Z0 + 2.02), M_IRON, 0.02)
    lg = box('Window', (0.14, 0.14, 0.22), (sx * 0.78, DY - 0.28, Z0 + 1.86), pmat('LampGlass', (1.0, 0.86, 0.55), 0.2), 0.01)
    lg.name = 'LanternGlass'
    B('LanternBase', (0.18, 0.18, 0.05), (sx * 0.78, DY - 0.28, Z0 + 1.73), M_IRON, 0.01)
# name board above the portico
B('NameBoard', (1.6, 0.06, 0.28), (0, DY - 0.03, 3.12), M_TIMBER, 0.02)
for k, x in enumerate(np.linspace(-0.6, 0.6, 9)):
    B('Letter', (0.08, 0.02, 0.14), (x, DY - 0.07, 3.12), M_GILT, 0.0)

# ------------------------------------------------------------------ tower (clock stage)
T0 = 3.2
B('Tower', (2 * TW, 2 * TW, 5.5 - T0), (0, 0, (5.5 + T0) / 2), M_BRICK, 0.02, tile=2.0)
for sx in (-1, 1):
    for sy in (-1, 1):
        for k in range(4):
            z = 4.15 + k * 0.36; L = 0.34 if k % 2 == 0 else 0.22
            B('Quoin', (L, 0.05, 0.28), (sx * (TW - L / 2 + 0.02), sy * (TW + 0.01), z), M_TRIM, 0.02)
            B('Quoin', (0.05, L, 0.28), (sx * (TW + 0.01), sy * (TW - L / 2 + 0.02), z), M_TRIM, 0.02)
B('TowerBand', (2 * TW + 0.12, 2 * TW + 0.12, 0.12), (0, 0, 4.3), M_TRIM, 0.03)
B('TowerCornice1', (2 * TW + 0.2, 2 * TW + 0.2, 0.14), (0, 0, 5.47), M_TRIM2, 0.03)
B('TowerCornice2', (2 * BF + 0.2, 2 * BF + 0.2, 0.14), (0, 0, 5.6), M_TRIM, 0.04)
B('BelfryFloor', (2 * BF - 0.1, 2 * BF - 0.1, 0.06), (0, 0, FLOOR - 0.03), M_TIMBER, 0.0, tile=1.5)
# small louvred vents on the tower sides and back
for face, rot in (('+x', math.pi / 2), ('-x', -math.pi / 2), ('+y', math.pi)):
    parts = [sbox('Vent', (0.5, 0.06, 0.6), (0, 0, 0), M_SHUT, 0.02)]
    for k in range(5):
        parts.append(sbox('Louver', (0.46, 0.04, 0.03), (0, -0.04, -0.22 + k * 0.11), M_SHUT, 0.0))
    parts.append(sbox('VentFrame', (0.62, 0.08, 0.72), (0, 0.02, 0), M_TRIM, 0.02))
    for p in parts: place_obj(p, rot, (0, 0, 4.9)); p.location = p.location + Vector((0, 0, 0))
    v = join(parts, 'TowerVent')
    d = {'+x': (TW, 0, 0), '-x': (-TW, 0, 0), '+y': (0, TW, 0)}[face]
    v.location = Vector(d) + v.location; S(v)

# ------------------------------------------------------------------ clock (front of the tower)
CZ = 4.88; CR = 0.42; CY = -TW
C('ClockSurround', CR + 0.1, 0.1, (0, CY - 0.03, CZ), M_TRIM2, 40, (math.pi / 2, 0, 0))
C('ClockBezel', CR + 0.04, 0.08, (0, CY - 0.08, CZ), M_GILT, 40, (math.pi / 2, 0, 0))
face = cyl('ClockFace', CR, 0.06, (0, CY - 0.11, CZ), M_TRIM, 40, (math.pi / 2, 0, 0)); S(face)
for i in range(12):
    a = i * math.pi / 6; L = 0.09 if i % 3 == 0 else 0.05; W = 0.035 if i % 3 == 0 else 0.022
    o = box('ClockTick', (W, 0.02, L), (0, 0, 0), M_IRON, 0.0)
    o.rotation_euler = (0, a, 0); o.location = (math.sin(a) * (CR - 0.07), CY - 0.15, CZ + math.cos(a) * (CR - 0.07))
    apply_rot(o); S(o)
# hands at ~8:00 (the bell rings at 8)
for a, L, W in ((math.radians(240), 0.22, 0.045), (math.radians(0), 0.32, 0.03)):
    o = box('ClockHand', (W, 0.02, L), (0, 0, 0), M_IRON, 0.0)
    o.rotation_euler = (0, a, 0)
    o.location = (math.sin(a) * L / 2, CY - 0.17, CZ + math.cos(a) * L / 2); apply_rot(o); S(o)
C('ClockHub', 0.035, 0.04, (0, CY - 0.18, CZ), M_GILT, 12, (math.pi / 2, 0, 0))
# little pediment hood over the clock

# ------------------------------------------------------------------ belfry: 4 open arched sides
PW = 0.36                    # pier width
IN = BF - PW                 # inner half-width of each opening
for sx in (-1, 1):
    for sy in (-1, 1):
        px, py = sx * (BF - PW / 2), sy * (BF - PW / 2)
        B('PierBase', (PW + 0.1, PW + 0.1, 0.2), (px, py, FLOOR + 0.1), M_TRIM2, 0.03)
        B('Pier', (PW, PW, ARCH_TOP - FLOOR), (px, py, (ARCH_TOP + FLOOR) / 2), M_TRIM, 0.03)
        B('PierCap', (PW + 0.1, PW + 0.1, 0.1), (px, py, SPRING - 0.05), M_TRIM2, 0.03)
# arch spandrel panels on every face, with archivolt and keystone
def arch_pts(rx, rz, z0, n=20, rev=False):
    ts = np.linspace(0, math.pi, n); pts = [(math.cos(t) * rx, z0 + math.sin(t) * rz) for t in ts]
    return pts[::-1] if rev else pts
for rot in (0, math.pi / 2, math.pi, -math.pi / 2):
    spand = prism_xz('Spandrel', [(-IN - 0.02, SPRING), (-IN - 0.02, ENT_TOP - 0.25), (IN + 0.02, ENT_TOP - 0.25), (IN + 0.02, SPRING)]
                     + arch_pts(IN, ARCH_TOP - SPRING, SPRING)[1:-1], -0.12, 0.12, M_TRIM)
    ring = prism_xz('Archivolt', arch_pts(IN + 0.0, ARCH_TOP - SPRING, SPRING) + arch_pts(IN - 0.09, ARCH_TOP - SPRING - 0.08, SPRING, rev=True),
                    -0.16, 0.16, M_TRIM2)
    key = box('Keystone', (0.18, 0.36, 0.26), (0, 0, ARCH_TOP - 0.02), M_TRIM, 0.02)
    sill = box('BelfrySill', (2 * IN, 0.34, 0.08), (0, 0, FLOOR + 0.04), M_TRIM2, 0.02)
    for o in (spand, ring, key, sill):
        place_obj(o, rot, (0, 0, 0))
        # move to the face
        d = Matrix.Rotation(rot, 4, 'Z') @ Vector((0, -(BF - 0.14), 0))
        o.location = o.location + d; S(o)
# entablature + cornice above the arches
B('BelfryFrieze', (2 * BF, 2 * BF, ENT_TOP - (ARCH_TOP - 0.0)), (0, 0, (ENT_TOP + ARCH_TOP) / 2), M_TRIM, 0.02)
B('BelfryCornice1', (2 * BF + 0.18, 2 * BF + 0.18, 0.1), (0, 0, ENT_TOP + 0.02), M_TRIM2, 0.03)
B('BelfryCornice2', (2 * BF + 0.32, 2 * BF + 0.32, 0.1), (0, 0, ENT_TOP + 0.11), M_TRIM, 0.035)
B('BelfryCeiling', (2 * BF - 0.3, 2 * BF - 0.3, 0.06), (0, 0, ARCH_TOP + 0.02), M_TIMBER, 0.0, tile=1.5)
# corner urns on the cornice
for sx in (-1, 1):
    for sy in (-1, 1):
        o = closed_lathe('Urn', [(0, 0), (0.11, 0), (0.11, 0.05), (0.06, 0.08), (0.12, 0.17), (0.1, 0.27), (0.04, 0.3),
                                 (0.05, 0.34), (0.0, 0.38)], M_TRIM, 16, (sx * (BF + 0.02), sy * (BF + 0.02), ENT_TOP + 0.16))
        S(o)

# ------------------------------------------------------------------ spire + weathervane
SP0 = ENT_TOP + 0.16
o = closed_lathe('Spire', [(0, SP0), (1.36 * math.sqrt(2), SP0), (1.36 * math.sqrt(2), SP0 + 0.06), (1.12 * math.sqrt(2), SP0 + 0.3),
                           (0.14 * math.sqrt(2), SP0 + 1.58), (0.0, SP0 + 1.66)], M_SPIRE, 4)
o.rotation_euler = (0, 0, math.pi / 4); apply_rot(o)
for p in o.data.polygons: p.use_smooth = False
S(uvbox(o, 1.2))
# hip ridges
for k in range(4):
    a = math.pi / 4 + k * math.pi / 2
    x0, y0 = math.cos(a) * 1.12 * math.sqrt(2) * 0.99, math.sin(a) * 1.12 * math.sqrt(2) * 0.99
    p0 = Vector((x0, y0, SP0 + 0.32)); p1 = Vector((0, 0, SP0 + 1.66)); d = p1 - p0
    r = cyl('HipRidge', 0.035, d.length, (p0 + p1) / 2, M_TRIM, 8)
    r.rotation_mode = 'QUATERNION'; r.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); apply_rot(r); S(r)
TIP = SP0 + 1.66
S(closed_lathe('Finial', [(0, TIP - 0.05), (0.08, TIP - 0.05), (0.1, TIP + 0.02), (0.05, TIP + 0.08), (0.11, TIP + 0.18),
                          (0.05, TIP + 0.27), (0, TIP + 0.3)], M_GILT, 16))
C('VaneRod', 0.018, 0.7, (0, 0, TIP + 0.6), M_IRON, 8)
for a in (0, math.pi / 2):
    S(rbox('VaneCross', (0.5, 0.02, 0.02), (0, 0, TIP + 0.5), M_IRON, (0, 0, a)))
B('VaneN', (0.05, 0.01, 0.07), (0, 0.26, TIP + 0.5), M_GILT, 0.0)
# arrow with a tail fin and a little rooster-ish flag
B('VaneShaft', (0.7, 0.02, 0.025), (0, 0, TIP + 0.78), M_GILT, 0.0)
S(prism_xz('VaneHead', [(0.35, TIP + 0.72), (0.47, TIP + 0.78), (0.35, TIP + 0.84)], -0.012, 0.012, M_GILT))
S(prism_xz('VaneTail', [(-0.35, TIP + 0.78), (-0.22, TIP + 0.78), (-0.3, TIP + 0.98), (-0.42, TIP + 0.98)], -0.012, 0.012, M_GILT))
S(closed_lathe('VaneBall', [(0, TIP + 0.62), (0.04, TIP + 0.64), (0.05, TIP + 0.67), (0.04, TIP + 0.7), (0, TIP + 0.72)], M_GILT, 12))

# ------------------------------------------------------------------ static bell frame
# Two oak beams run left-right just under the arch crowns, front and back of the bell. The axle's gudgeon
# pins hang from them in iron stirrup bearings, so nothing static crosses in front of the bell.
AY = 0.95
for sy in (-1, 1):
    y = sy * AY
    B('BellBeam', (2 * BF - 0.2, 0.18, 0.2), (0, y, PIV + 0.33), M_TIMBER, 0.025, tile=1.5)
    B('BeamCorbel', (0.18, 0.2, 0.3), (-(BF - 0.42), y, PIV + 0.12), M_TIMBER, 0.02, tile=1.5)
    B('BeamCorbel', (0.18, 0.2, 0.3), ((BF - 0.42), y, PIV + 0.12), M_TIMBER, 0.02, tile=1.5)
    for sx in (-1, 1):
        B('Stirrup', (0.035, 0.05, 0.36), (sx * 0.08, y, PIV + 0.08), M_IRON, 0.0)
        B('StirrupBolt', (0.06, 0.24, 0.05), (sx * 0.08, y, PIV + 0.29), M_IRON, 0.01)
    C('BearingBoss', 0.09, 0.08, (0, y, PIV), M_IRON, 16, (math.pi / 2, 0, 0))
# bell rope hole and coil of rope on the floor
C('RopeHole', 0.08, 0.02, (0.56, 0.68, FLOOR + 0.005), M_IRON, 12)

# ------------------------------------------------------------------ THE BELL (swinging assembly)
pivot = empty('BellPivot', (0, 0, PIV))
bell = lathe_uv('Bell', BELL_PROFILE, M_BELL, 48)
bell.parent = pivot; bell.matrix_parent_inverse = pivot.matrix_world.inverted()
CROWN = BZ + H
# canons (crown loops) holding the bell under the headstock
cano = []
for a in (0, math.pi / 2):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.075, minor_radius=0.022, major_segments=16, minor_segments=8,
                                     location=(0, 0, CROWN + 0.02), rotation=(math.pi / 2, 0, a))
    t = bpy.context.object; t.name = 'BellCanon'; t.data.materials.append(M_BELL); cano.append(t)
cano.append(cyl('BellCanon', 0.11, 0.05, (0, 0, CROWN - 0.005), M_BELL, 24))
cn = join(cano, 'BellCrown'); cn.parent = pivot; cn.matrix_parent_inverse = pivot.matrix_world.inverted()
# headstock: oak beam along the axle (Y) with iron straps and gudgeon pins
hs = [box('Headstock', (0.3, 1.66, 0.24), (0, 0, PIV + 0.07), M_TIMBER, 0.03)]
hs.append(box('Headstock', (0.36, 0.5, 0.08), (0, 0, CROWN + 0.04), M_TIMBER, 0.02))     # stock block on the crown
hd = join(hs, 'Headstock'); uvbox(hd, 1.5); hd.parent = pivot; hd.matrix_parent_inverse = pivot.matrix_world.inverted()
st = []
for y in (-0.17, 0.17):
    st.append(box('Strap', (0.34, 0.05, 0.02), (0, y, PIV + 0.2), M_IRON, 0.0))       # over the top
    for sx in (-1, 1):
        st.append(box('Strap', (0.02, 0.05, 0.36), (sx * 0.16, y, PIV + 0.02), M_IRON, 0.0))
        st.append(box('Bolt', (0.04, 0.04, 0.04), (sx * 0.175, y, PIV + 0.12), M_IRON, 0.01))
        # strap continues down onto the shoulder of the bell
        p0 = Vector((sx * 0.16, y, PIV - 0.16)); p1 = Vector((sx * 0.26, y * 0.9, CROWN - 0.06)); d = p1 - p0
        s = box('Strap', (0.02, 0.05, d.length + 0.02), (0, 0, 0), M_IRON, 0.0)
        s.rotation_mode = 'QUATERNION'; s.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d); s.location = (p0 + p1) / 2
        apply_rot(s); bpy.ops.object.transform_apply(location=True, rotation=False, scale=False); st.append(s)
for sy in (-1, 1):
    for sx in (-1, 1):                                                                       # end hoops
        st.append(box('Strap', (0.04, 0.03, 0.28), (sx * 0.15, sy * 0.81, PIV + 0.07), M_IRON, 0.0))
    for dz in (-0.05, 0.19):
        st.append(box('Strap', (0.34, 0.03, 0.04), (0, sy * 0.81, PIV + dz), M_IRON, 0.0))
    st.append(cyl('GudgeonFlange', 0.07, 0.03, (0, sy * 0.835, PIV), M_IRON, 16, (math.pi / 2, 0, 0)))
    st.append(box('Strap', (0.32, 0.12, 0.02), (0, sy * 0.78, PIV + 0.2), M_IRON, 0.0))
    st.append(cyl('Gudgeon', 0.045, 0.2, (0, sy * 0.93, PIV), M_IRON, 12, (math.pi / 2, 0, 0)))
straps = join(st, 'BellIron'); straps.parent = pivot; straps.matrix_parent_inverse = pivot.matrix_world.inverted()
# bell wheel (behind the bell, in the swing plane) - turns with the bell
wh = []
WY_ = 0.64; WR = 0.56
bpy.ops.mesh.primitive_torus_add(major_radius=WR, minor_radius=0.03, major_segments=40, minor_segments=6,
                                 location=(0, WY_, PIV), rotation=(math.pi / 2, 0, 0))
t = bpy.context.object; t.name = 'Wheel'; t.data.materials.append(M_TIMBER); wh.append(t)
for k in range(6):
    a = k * math.pi / 3 + math.pi / 6
    wh.append(rbox('Spoke', (0.035, 0.035, WR), (math.sin(a) * WR / 2, WY_, PIV + math.cos(a) * WR / 2), M_TIMBER, (0, a, 0)))
wh.append(cyl('WheelHub', 0.08, 0.1, (0, WY_, PIV), M_TIMBER, 16, (math.pi / 2, 0, 0)))
wheel = join(wh, 'BellWheel'); uvbox(wheel, 1.5); wheel.parent = pivot; wheel.matrix_parent_inverse = pivot.matrix_world.inverted()
# rope hanging from the wheel rim (moves with the wheel)
rope = cyl('BellRope', 0.018, 0.75, (WR + 0.0, WY_ + 0.04, PIV - 0.37), pmat('Rope', (0.72, 0.6, 0.4), 0.9), 8)
rope.parent = pivot; rope.matrix_parent_inverse = pivot.matrix_world.inverted()
# clapper: its own pivot just under the crown, child of BellPivot (optional secondary swing)
cp = empty('ClapperPivot', (0, 0, CROWN - 0.1)); cp.parent = pivot; cp.matrix_parent_inverse = pivot.matrix_world.inverted()
cl = [cyl('ClapperRod', 0.025, 0.62, (0, 0, CROWN - 0.1 - 0.31), M_IRON, 10)]
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.1, location=(0, 0, BZ + 0.2))
sph = bpy.context.object; sph.scale = (1, 1, 1.15); bpy.ops.object.transform_apply(scale=True); sph.data.materials.append(M_IRON)
bpy.ops.object.shade_smooth(); cl.append(sph)
cl.append(cyl('ClapperFlight', 0.035, 0.16, (0, 0, BZ + 0.04), M_IRON, 10))
cl.append(cyl('ClapperLoop', 0.045, 0.05, (0, 0, CROWN - 0.1), M_IRON, 10, (math.pi / 2, 0, 0)))
clap = join(cl, 'Clapper'); clap.parent = cp; clap.matrix_parent_inverse = cp.matrix_world.inverted()

# ------------------------------------------------------------------ merge static parts per material
groups = {}
for o in STATIC:
    if o.name not in bpy.data.objects or o.type != 'MESH': continue
    groups.setdefault(o.data.materials[0].name, []).append(o)
for mname, objs in groups.items():
    join(objs, 'Hall_' + mname)
export('townhall')
