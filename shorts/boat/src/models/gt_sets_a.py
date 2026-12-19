# Sets A for video #4 "The Golden Ticket" (Roblox-Studio chunky style, same kit as the lake / closest / hollow props).
# Exports into assets/ (gt_*.glb):
#   gt_wall_gate    60-unit section of THE WALL (28 tall, 7 thick) with the giant double swinging gate, gold sun crest,
#                   top walkway + railings, razor wire, 4 floodlights, tunnel road.  Pivots 'GateL', 'GateR'.
#   gt_wall_seg     40-unit straight wall segment (same section) that tiles left/right of the gate section.
#   gt_guard_booth  guard booth with a boom barrier.  Pivots 'Boom', 'BoothDoor'.
#   gt_poor_lane    the poor side: a muddy lane between cramped shacks, laundry lines ('Cloth_N' swing), poles, wires,
#                   puddles, junk; Daniel and Mia's house 'HomeShack' with pivot 'HomeDoor'.
#   gt_trash_heap   the dump: garbage mound, bags, tyres, junk and a soft landing pile of banana peels.
#   gt_banana_peel  one banana peel (for scatter / inserts).
#   gt_home_int     Daniel and Mia's kitchen: table, 3 chairs ('Chair_N'), stove, sink, shelves, Mia's cot,
#                   bare bulb, back-wall window that looks at the gate (no glass), 'Curtain', 'Door'.
# Conventions (kit.py): Blender Z-up, 1 unit = 1 scene unit, FRONT faces -Y (= +Z in three.js), origin = ground centre.
# Axis map Blender -> three.js:  X -> X,  Z -> Y (up),  -Y -> Z (towards the front viewer).
# Scale: an R6 avatar at AV_SCALE 0.407 is ~2.1 (Daniel) tall, a kid ~1.6-1.9, adults ~2.5.
# Run: python3 src/models/gt_sets_a.py [gate seg booth lane heap peel home]   (no args = all)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_street import *
import kit as _kit
import houses as H
from closest_props import piv, own, keep_parent, grp, lin
from mathutils import Vector, Matrix, Quaternion

PI = math.pi
RG = np.random.default_rng(404)
WH, WT = 28.0, 7.0            # wall height (top of the walkway), wall core thickness
COP = 0.6                     # coping slab thickness (overhangs 0.5 on both faces)
YP, YR = -WT / 2, WT / 2      # poor face (front, -Y) and rich face (+Y)
GW, GH = 12.0, 15.0           # gate opening width / height
PXU = 36                      # texture pixels per unit for the wall textures

def rr(a, b): return float(RG.uniform(a, b))
def pick(seq): return seq[int(RG.integers(0, len(seq)))]

# ====================================================================== textures (numpy, 0..1 sRGB-ish like houses.py)
def nm(name, arr, rough=0.85, metal=0.0):
    m = H.tmat(name, arr, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal; return m

def drips(h, w, n, z0u, seed, lmin=2, lmax=12, wmin=2, wmax=7):
    """Vertical grime streaks hanging from height z0u (units), periodic in x. Returns (h,w) 0..1."""
    r = np.random.default_rng(seed); D = np.zeros((h, w)); z = np.arange(h)[:, None] / PXU; x = np.arange(w)[None, :]
    for _ in range(n):
        x0 = r.uniform(0, w); L = r.uniform(lmin, lmax); wd = r.uniform(wmin, wmax); zs = z0u - r.uniform(0, 0.6)
        dx = np.abs(((x - x0) + w / 2) % w - w / 2)
        across = np.exp(-(dx / wd) ** 2); along = np.where(z < zs, np.exp(-(zs - z) / L), 0)
        D = np.maximum(D, across * along * r.uniform(0.5, 1))
    return D

def tex_concrete(base, seed, wu=8, hu=WH, grime=1.0, ndrip=26):
    w, h = int(wu * PXU), int(hu * PXU); base = np.array(base)
    m = 1 + 0.06 * H.pn(h, w, 8, 3, seed) + 0.035 * H.pn(h, w, 60, 18, seed + 1) + 0.03 * H.pn(h, w, 300, 90, seed + 2)
    rgb = base[None, None] * m[..., None]
    z = (np.arange(h)[:, None] + 0.5) / PXU; x = (np.arange(w)[None, :] + 0.5) / PXU
    dx = np.minimum(x % 4, 4 - x % 4); dz = np.minimum(z % 3.5, 3.5 - z % 3.5)
    seam = (dx < 0.05) | (dz < 0.05); lip = ((dx >= 0.05) & (dx < 0.12)) | ((dz >= 0.05) & (dz < 0.11))
    rgb = np.where(seam[..., None], rgb * 0.55, np.where(lip[..., None], rgb * 1.07, rgb))
    tx = np.minimum(np.abs((x % 4) - 1), np.abs((x % 4) - 3)); tz = np.minimum(np.abs((z % 3.5) - 0.9), np.abs((z % 3.5) - 2.6))
    hole = (tx ** 2 + tz ** 2) < 0.07 ** 2
    rgb = np.where(hole[..., None], rgb * 0.35, rgb)
    D = drips(h, w, ndrip, hu - 0.7, seed + 5) * grime
    rgb = rgb * (1 - 0.42 * D)[..., None] + np.array([0.16, 0.13, 0.09])[None, None] * (0.25 * D)[..., None]
    g = np.clip(1 - z / 2.6, 0, 1) ** 1.4 * grime * (0.8 + 0.3 * H.pn(h, w, 30, 30, seed + 7)[:, :] * 0.5)
    mud = np.array([0.26, 0.22, 0.17])
    rgb = rgb * (1 - 0.5 * g)[..., None] + mud[None, None] * (0.5 * g)[..., None]
    stain = np.clip(H.pn(h, w, 5, 2, seed + 9), 0, None) * 0.07 * grime
    return np.clip(rgb * (1 - stain)[..., None], 0, 1)

def tex_ashlar(base, seed, wu=8, hu=WH, rows=20, per=4):
    w, h = int(wu * PXU), int(hu * PXU); r = np.random.default_rng(seed); base = np.array(base)
    z = (np.arange(h)[:, None] + 0.5); x = (np.arange(w)[None, :] + 0.5)
    rh = h / rows; ri = np.floor(z / rh).astype(int) % rows; ty = z % rh
    bxp = x / w * per + (ri % 2) * 0.5; bi = np.floor(bxp).astype(int) % per; tx = (bxp % 1) * w / per
    tone = r.uniform(0.94, 1.05, (rows, per))[ri, bi]
    col = base[None, None] * (tone * (1 + 0.025 * H.pn(h, w, 40, 12, seed + 1)))[..., None]
    e = np.minimum(np.minimum(ty, rh - ty), np.minimum(tx, w / per - tx))
    col = col * (0.9 + 0.1 * np.clip((e - 1.5) / 3, 0, 1))[..., None]
    col = np.where((e < 1.6)[..., None], np.array([0.93, 0.9, 0.84])[None, None], col)
    return np.clip(col, 0, 1)

def tex_steel(base=(0.25, 0.26, 0.28), seed=3, n=256):
    base = np.array(base); r = np.random.default_rng(seed)
    m = 1 + 0.07 * H.pn(n, n, 6, 6, seed) + 0.05 * H.pn(n, n, 60, 60, seed + 1)
    rgb = base[None, None] * m[..., None]
    rust = np.clip(H.pn(n, n, 10, 3, seed + 2) - 1.0, 0, None)
    rgb = rgb * (1 - 0.6 * np.clip(rust, 0, 1))[..., None] + np.array([0.36, 0.17, 0.07])[None, None] * (0.6 * np.clip(rust, 0, 1))[..., None]
    for _ in range(40):      # scratches
        y0, x0 = r.integers(0, n, 2); L = r.integers(8, 40)
        for k in range(L): rgb[(y0 + k // 6) % n, (x0 + k) % n] *= 1.5
    return np.clip(rgb, 0, 1)

def tex_corrugated(base, seed, n=256, ridges=16, rust=0.6, vertical=True):
    base = np.array(base)
    x = (np.arange(n)[None, :] + 0.5) / n
    s = 0.82 + 0.3 * np.sin(2 * PI * ridges * x) ** 2
    s = np.broadcast_to(s, (n, n)).copy()
    s *= 1 + 0.05 * H.pn(n, n, 20, 20, seed)
    rgb = base[None, None] * s[..., None]
    R = np.clip((H.pn(n, n, 6, 6, seed + 1) + 0.6 * H.pn(n, n, 30, 30, seed + 2)) * 0.5 - (1.1 - rust), 0, 1)
    R = np.clip(R * 2.5, 0, 1)
    rgb = rgb * (1 - R)[..., None] + (np.array([0.42, 0.21, 0.09])[None, None] * s[..., None]) * R[..., None]
    rgb = rgb * (1 - 0.25 * drips(n, n, 10, n / PXU, seed + 3, 1, 5) * 0)[..., None]
    if not vertical: rgb = rgb.transpose(1, 0, 2)
    return np.clip(rgb, 0, 1)

def tex_plaster_cracked(base, seed, n=256, nbrick=3):
    r = np.random.default_rng(seed); rgb = H.plaster_tex(base, seed, n)
    blot = np.clip(H.pn(n, n, 4, 4, seed + 1) - 0.6, 0, None) * 0.12
    rgb = rgb * (1 - blot)[..., None]
    for _ in range(6):        # cracks: random walks
        y, x = r.integers(0, n, 2); a = r.uniform(0, 2 * PI)
        for k in range(r.integers(30, 90)):
            a += r.normal(0, 0.4); y = (y + math.sin(a) * 1.5); x = (x + math.cos(a) * 1.5)
            rgb[int(y) % n, int(x) % n] *= 0.45
    for _ in range(nbrick):   # bare-brick patches where the plaster fell off
        y0, x0 = r.integers(0, n - 60, 2); hh, ww = r.integers(20, 50, 2)
        br = H.brick_tex((0.55, 0.32, 0.24), seed + 9, 64, rows=8, per=2)
        yy, xx = np.mgrid[0:hh, 0:ww]
        mask = ((yy - hh / 2) / (hh / 2)) ** 2 + ((xx - ww / 2) / (ww / 2)) ** 2 < 1 - 0.3 * r.random((hh, ww))
        sub = rgb[y0:y0 + hh, x0:x0 + ww]; sub[mask] = br[yy[mask] % 64, xx[mask] % 64]
    return np.clip(rgb, 0, 1)

def tex_planks_v(base, seed, n=128, planks=5):
    return H.plank_tex(base, seed, n, planks).transpose(1, 0, 2).copy()

def tex_mud(seed, n=256, ruts=False):
    base = np.array([0.31, 0.27, 0.22])
    m = 1 + 0.12 * H.pn(n, n, 6, 6, seed) + 0.08 * H.pn(n, n, 40, 40, seed + 1) + 0.05 * H.pn(n, n, 120, 120, seed + 2)
    rgb = base[None, None] * m[..., None]
    wet = np.clip(H.pn(n, n, 5, 5, seed + 3) - 0.4, 0, 1)
    rgb = rgb * (1 - 0.35 * wet)[..., None]
    if ruts:      # tyre ruts along v at u = 0.3 / 0.7
        u = (np.arange(n)[None, :] + 0.5) / n
        for c in (0.3, 0.7):
            d = np.abs(u - c); rgb = rgb * (1 - 0.35 * np.exp(-(d / 0.025) ** 2))[..., None]
            rgb = rgb * (1 + 0.12 * np.exp(-((d - 0.04) / 0.012) ** 2))[..., None]
        for _ in range(500):   # tread marks
            pass
    stones = np.random.default_rng(seed).random((n, n)) > 0.996
    rgb[stones] = np.array([0.5, 0.46, 0.4])
    return np.clip(rgb, 0, 1)

def tex_garbage(seed, n=256):
    r = np.random.default_rng(seed)
    pal = np.array([[0.08, 0.08, 0.09], [0.13, 0.16, 0.11], [0.36, 0.28, 0.18], [0.40, 0.38, 0.34], [0.26, 0.21, 0.15],
                    [0.42, 0.40, 0.26], [0.18, 0.19, 0.21], [0.30, 0.17, 0.12], [0.50, 0.47, 0.42]])
    cells = 160; pts = r.random((cells, 2)) * n; ci = r.integers(0, len(pal), cells)
    yy, xx = np.mgrid[0:n, 0:n] + 0.5; best = np.full((n, n), 1e9); idx = np.zeros((n, n), int)
    for i, (px, py) in enumerate(pts):
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                d = np.hypot(xx - px - ox, (yy - py - oy) * 1.3); c = d < best; best = np.where(c, d, best); idx = np.where(c, i, idx)
    rgb = pal[ci[idx]] * (1 + 0.15 * H.pn(n, n, 40, 40, seed + 1))[..., None]
    rgb *= (0.7 + 0.3 * np.clip(H.pn(n, n, 8, 8, seed + 2) * 0.5 + 0.5, 0, 1))[..., None]
    return np.clip(rgb, 0, 1)

def tex_stripes(c1, c2, n=128, k=8, diag=True):
    y, x = np.mgrid[0:n, 0:n] / n; t = ((x + y) if diag else x) * k
    s = (np.floor(t) % 2)[..., None]
    return np.clip(np.array(c1)[None, None] * s + np.array(c2)[None, None] * (1 - s), 0, 1) * (1 + 0.04 * H.pn(n, n, 30, 30, 2))[..., None]

def tex_check(c1, c2, n=128, k=8):
    y, x = np.mgrid[0:n, 0:n] / n; a = (np.floor(x * k) + np.floor(y * k)) % 2
    v = (np.floor(x * k) % 2)[..., None] * 0.5 + (np.floor(y * k) % 2)[..., None] * 0.5
    return np.clip(np.array(c1)[None, None] * v + np.array(c2)[None, None] * (1 - v), 0, 1)

# ====================================================================== geometry helpers
def uvw(o, su=1 / 8, sv=1 / WH, st=None):
    """World-space UVs: walls along X use (x, z), walls along Y (y, z), tops (x, y)*st. Call before joining."""
    st = su if st is None else st
    bm = bmesh.new(); bm.from_mesh(o.data); lay = bm.loops.layers.uv.verify(); M = o.matrix_world
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = M @ l.vert.co
            l[lay].uv = (c.x * st, c.y * st) if ax == 2 else (c.x * su, c.z * sv) if ax == 1 else (c.y * su, c.z * sv)
    bm.to_mesh(o.data); bm.free(); return o

def facemat(o, rules):
    """rules: [(test(normal)->bool, material)], first match wins (world-space normals; object must have no rotation)."""
    for _, m in rules:
        if m.name not in [x.name for x in o.data.materials]: o.data.materials.append(m)
    names = [x.name for x in o.data.materials]
    for p in o.data.polygons:
        for t, m in rules:
            if t(p.normal): p.material_index = names.index(m.name); break
    return o

def B(size, loc, m, bev=0.0, s=None, seg=1):
    o = box('b', size, loc, m, bevel=bev, segs=seg)
    if s: uvbox(o, s)
    return o

def C(r, h, loc, m, verts=12, rot=(0, 0, 0)):
    return cyl('c', r, h, loc, m, verts=verts, rot=rot)

def R(p1, p2, r, m, verts=8): return rod('r', p1, p2, r, m, verts)

def tilt(o, rx=0, ry=0, rz=0, about=None):
    """Rotate a (box) object about its origin (or a world point) and apply."""
    about = Vector(about) if about else o.location.copy()
    o.matrix_world = Matrix.Translation(about) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Translation(-about) @ o.matrix_world
    return o

def sag(p0, p1, s, n=8):
    p0, p1 = Vector(p0), Vector(p1)
    return [p0.lerp(p1, i / n) - Vector((0, 0, s * (1 - (2 * i / n - 1) ** 2))) for i in range(n + 1)]

def wire(pts, r, m, verts=5): return [R(a, b, r, m, verts) for a, b in zip(pts, pts[1:])]

def T(name, parts, parent=None):
    o = grp(name, [p for p in parts if p is not None])
    if parent: keep_parent(o, parent)
    return o

def emp(name, loc, parent=None, size=0.3):
    e = piv(name, None, loc, size=size)
    if parent: keep_parent(e, parent)
    return e

# ====================================================================== shared wall materials
def wall_mats():
    M = type('M', (), {})()
    M.poor = nm('WallConcrete', texfile_np('gt_conc_poor', lambda: tex_concrete((0.58, 0.585, 0.58), 11)), 0.95)
    M.rich = nm('WallRichStone', texfile_np('gt_ashlar', lambda: tex_ashlar((0.95, 0.92, 0.84), 12)), 0.8)
    M.cop = nm('Coping', H.plaster_tex((0.70, 0.68, 0.64), 13, 128), 0.9)
    M.pave = nm('Walkway', H.brick_tex((0.80, 0.76, 0.68), 14, 128, rows=2, per=2, mortar=(0.55, 0.53, 0.5)), 0.85)
    M.iron = pmat('Iron', (0.05, 0.05, 0.055), 0.45, 0.6)
    M.gold = pmat('Gold', (1.0, 0.70, 0.18), 0.28, 0.9)
    M.steel = nm('GateSteel', texfile_np('gt_steel', tex_steel), 0.55, 0.55)
    M.dark = pmat('SteelDark', (0.07, 0.075, 0.08), 0.5, 0.5)
    M.road = nm('Asphalt', H.plaster_tex((0.17, 0.17, 0.18), 15, 128) * (1 + 0.15 * (np.random.default_rng(1).random((128, 128, 1)) - 0.5)), 0.95)
    M.paint = pmat('RoadPaint', (0.85, 0.80, 0.55), 0.8)
    M.haz = nm('Hazard', tex_stripes((0.92, 0.72, 0.08), (0.06, 0.06, 0.06), k=6), 0.7)
    M.lamp = pmat('LampHousing', (0.22, 0.23, 0.24), 0.5, 0.4)
    M.glass = lampglass()
    M.razor = pmat('RazorWire', (0.55, 0.57, 0.6), 0.35, 0.8)
    return M

_NP = {}
def texfile_np(key, fn):
    if key not in _NP: _NP[key] = fn()
    return _NP[key]

# ====================================================================== the wall
FLOODS = []
def flood(k, x, z_base, y_edge, aim, M, big=False):
    """Floodlight on a post rising from the walkway at y_edge, arm out over the poor side, head aimed at 'aim'."""
    s = 1.5 if big else 1.0
    top = z_base + 3.2 * s; P = [B((0.35, 0.35, 0.3), (x, y_edge, z_base + 0.15), M.lamp)]
    P.append(R((x, y_edge, z_base), (x, y_edge, top), 0.12 * s, M.lamp))
    hx, hy, hz = x, y_edge - 1.3 * s, top - 0.2
    P.append(R((x, y_edge, top - 0.1), (hx, hy, top - 0.1), 0.08 * s, M.lamp))
    d = (Vector(aim) - Vector((hx, hy, hz))).normalized()
    q = Vector((0, -1, 0)).rotation_difference(d).to_matrix().to_4x4()
    head = [B((1.3 * s, 0.7 * s, 0.85 * s), (0, 0.1 * s, 0), M.lamp, 0.05), B((1.1 * s, 0.06, 0.65 * s), (0, -0.27 * s, 0), M.glass),
            B((1.5 * s, 0.12, 0.1 * s), (0, -0.3 * s, 0.47 * s), M.lamp), C(0.07 * s, 1.5 * s, (0, 0.1 * s, 0), M.lamp, 8, (0, PI / 2, 0))]
    for fin in range(4): head.append(B((0.05, 0.35 * s, 0.75 * s), (-0.45 * s + fin * 0.3 * s, 0.6 * s, 0), M.lamp))
    for o in head:
        o.matrix_world = Matrix.Translation((hx, hy, hz)) @ q @ o.matrix_world
    P += head
    gl = Matrix.Translation((hx, hy, hz)) @ q @ Vector((0, -0.32 * s, 0))
    FLOODS.append((f'Flood_{k}', tuple(gl), f'FloodAim_{k}', tuple(aim)))
    return P

def razor(x0, x1, y, z, M, r=0.32):
    P = []; n = int((x1 - x0) / 0.45)
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        t = torus('rz', r, 0.018, (x, y, z), M.razor, rot=(0, PI / 2 + 0.35 * (1 if i % 2 else -1), 0), maj=10, mino=3); P.append(t)
    P.append(R((x0, y, z - r), (x1, y, z - r), 0.015, M.razor, 4)); P.append(R((x0, y, z + r), (x1, y, z + r), 0.015, M.razor, 4))
    return P

def railing(x0, x1, y, z, M, h=1.15, sp=0.32, spikes=0):
    P = [B((x1 - x0, 0.1, 0.1), ((x0 + x1) / 2, y, z + h), M.iron, 0.02), B((x1 - x0, 0.06, 0.06), ((x0 + x1) / 2, y, z + 0.18), M.iron)]
    P.append(B((x1 - x0, 0.14, 0.05), ((x0 + x1) / 2, y, z + h + 0.07), M.gold))
    n = int((x1 - x0) / sp)
    for i in range(n + 1):
        x = x0 + i * (x1 - x0) / n
        if i % 6 == 0:
            P.append(B((0.12, 0.12, h + 0.1), (x, y, z + (h + 0.1) / 2), M.iron)); P.append(ico('fin', 0.09, (x, y, z + h + 0.2), M.gold))
        else:
            P.append(C(0.022, h, (x, y, z + h / 2), M.iron, 6))
        if spikes and i % 2 == 0:
            P.append(R((x, y, z + h), (x, y + spikes * 0.35, z + h + 0.4), 0.025, M.iron, 4))
    return P

def wall_run(x0, x1, M, pil_xs, gate=False):
    """Wall from x0 to x1 (optionally with the gate hole in -GW/2..GW/2). Returns mesh parts (already UV'd + face mats)."""
    P = []
    spans = [(x0, -GW / 2), (GW / 2, x1)] if gate else [(x0, x1)]
    zc = WH - COP
    for a, b in spans:
        P.append(B((b - a, WT, zc), ((a + b) / 2, 0, zc / 2), M.poor))
    if gate:
        P.append(B((GW, WT, zc - GH), (0, 0, GH + (zc - GH) / 2), M.poor))
    P.append(B((x1 - x0, WT + 1.0, COP), ((x0 + x1) / 2, 0, zc + COP / 2), M.cop))
    for x in pil_xs:   # buttress pilasters on the poor face (stepped), flat ones on the rich face
        P.append(B((1.8, 0.9, zc), (x, YP - 0.45, zc / 2), M.poor))
        P.append(B((2.4, 1.3, 2.2), (x, YP - 0.65, 1.1), M.poor))
        P.append(B((1.2, 0.3, zc - 0.5), (x, YR + 0.15, (zc - 0.5) / 2), M.rich))
    for o in P:
        uvw(o, st=0.5); m0 = o.data.materials[0]
        if m0 == M.cop: facemat(o, [(lambda n: n.z > 0.7, M.pave), (lambda n: True, M.cop)])
        else: facemat(o, [(lambda n: n.z > 0.7, M.cop), (lambda n: n.y > 0.7, M.rich), (lambda n: True, m0)])
    # gold band + plinth on the rich face
    P.append(B((x1 - x0, 0.14, 0.35), ((x0 + x1) / 2, YR + 0.07, WH - 2.4), M.gold))
    P.append(uvw(B((x1 - x0, 0.25, 0.6), ((x0 + x1) / 2, YR + 0.12, 0.3), M.cop), st=0.5))
    # railings on both edges of the walkway, razor wire outside the poor one
    ye = WT / 2 + 0.5 - 0.15
    P += railing(x0 + 0.2, x1 - 0.2, -ye, WH, M, spikes=-1)
    P += railing(x0 + 0.2, x1 - 0.2, ye, WH, M)
    for x in np.arange(x0 + 1, x1, 3.0):
        P.append(R((x, YP - 0.5, WH - 0.3), (x, YP - 1.0, WH + 0.1), 0.03, M.iron, 4))
    P += razor(x0 + 0.3, x1 - 0.3, YP - 1.0, WH + 0.1, M)
    return P

def build_wall_gate():
    reset(); FLOODS.clear(); M = wall_mats()
    X0, X1 = -30.0, 30.0
    P = wall_run(X0, X1, M, [-25, -15, 15, 25], gate=True)
    # jamb towers framing the gate (protrude more on the poor side), hazard paint at the bottom
    for s in (-1, 1):
        xc = s * (GW / 2 + 1.5)
        j = B((3.0, WT + 2.4, WH - COP + 0.8), (xc, -0.6, (WH - COP + 0.8) / 2), M.poor); uvw(j, st=0.5)
        facemat(j, [(lambda n: n.z > 0.7, M.cop), (lambda n: n.y > 0.7, M.rich), (lambda n: True, M.poor)]); P.append(j)
        P.append(uvbox(B((3.04, 0.05, 2.6), (xc, YP - 1.8 - 0.03, 1.3), M.haz), 0.35))
        P.append(uvbox(B((0.05, 2.0, 2.6), (s * (GW / 2 - 0.03), YP - 0.9, 1.3), M.haz), 0.35))
        P.append(B((3.3, WT + 2.7, 0.35), (xc, -0.6, WH + 0.38), M.cop))
    # lintel band, gate frame, gold sun crest above the gate (poor face) and a smaller one (rich face)
    P.append(uvbox(B((GW + 0.2, 1.2, 1.4), (0, YP - 0.4, GH + 0.7), M.steel, 0.04), 1 / 3))
    for k in range(9): P.append(ico('rv', 0.11, (-GW / 2 + 0.7 + k * (GW - 1.4) / 8, YP - 1.02, GH + 0.7), M.dark))
    for s in (-1, 1): P.append(B((0.5, 1.1, GH), (s * (GW / 2 - 0.25), YP - 0.1, GH / 2), M.steel))
    cz = GH + 5.8
    for yy, sc, ff in ((YP - 0.05, 1.0, -1), (YR + 0.05, 0.6, 1)):
        disc = cyl('sun', 2.0 * sc, 0.35, (0, yy + ff * 0.17, cz), M.gold, verts=40, rot=(PI / 2, 0, 0)); P.append(disc)
        P.append(torus('sunr', 1.55 * sc, 0.12 * sc, (0, yy + ff * 0.36, cz), M.gold, (PI / 2, 0, 0), 40, 8))
        P.append(cyl('sunc', 0.7 * sc, 0.2, (0, yy + ff * 0.4, cz), M.gold, verts=32, rot=(PI / 2, 0, 0)))
        for k in range(16):
            a = 2 * PI * k / 16; L = (3.6 if k % 2 == 0 else 2.9) * sc
            ray = prism('ray', [(-0.28 * sc, 0), (0.28 * sc, 0), (0, L - 1.9 * sc)], 0.22, M.gold)
            ray.location = (0, yy + ff * 0.12, cz); ray.rotation_euler = (0, -a, 0)
            ray.matrix_world = Matrix.Translation((0, yy + ff * 0.12, cz)) @ Matrix.Rotation(-a, 4, 'Y') @ Matrix.Translation((0, 0, 1.9 * sc))
            P.append(ray)
    # tunnel: ceiling lights, road through the gate, stop line, kerbs
    for yy in (-2, 0, 2): P.append(B((3.0, 0.3, 0.08), (0, yy, GH - 0.05), M.glass))
    P.append(uvbox(B((GW - 1.0, 30, 0.04), (0, -2, 0.02), M.road), 0.25))
    P.append(B((GW - 1.4, 0.4, 0.01), (0, YP - 4.0, 0.045), M.paint))
    for s in (-1, 1):
        P.append(B((0.12, 26, 0.01), (s * (GW / 2 - 1.0), -2, 0.045), M.paint))
    # floodlights: two big ones over the gate, two on the wall
    P += flood(0, -4.5, WH, -2.9, (-3, -20, 0), M, big=True)
    P += flood(1, 4.5, WH, -2.9, (3, -20, 0), M, big=True)
    P += flood(2, -20.0, WH, -2.9, (-20, -18, 0), M)
    P += flood(3, 20.0, WH, -2.9, (20, -18, 0), M)
    T('Wall', P)
    # gate leaves (hinges inside the tunnel, near the poor face). three.js: GateL.rotation.y = +a, GateR.rotation.y = -a opens (to the rich side)
    hy = YP + 0.75; HX = GW / 2 - 0.5
    for side, nmx in ((-1, 'L'), (1, 'R')):
        pv = emp('Gate' + nmx, (side * HX, hy, 0), size=1.0)
        LW = HX; s = -side           # leaf extends from the hinge towards the centre: x = hinge + s*t, t in 0..LW
        lp = []
        cx = side * HX + s * LW / 2
        lp.append(uvbox(B((LW, 0.45, GH - 0.15), (cx, hy, (GH - 0.15) / 2 + 0.05), M.steel, 0.03), 1 / 3))
        for zz in np.arange(1.4, GH - 0.4, 2.6):        # horizontal ribs, both faces
            for f in (-1, 1): lp.append(B((LW - 0.2, 0.16, 0.28), (cx, hy + f * 0.3, zz), M.dark, 0.03))
            for t in np.linspace(0.4, LW - 0.4, 7): lp.append(ico('rv', 0.07, (side * HX + s * t, hy - 0.4, zz), M.dark))
        for f in (-1, 1):
            lp.append(B((0.3, 0.16, GH - 0.2), (side * HX + s * 0.15, hy + f * 0.3, GH / 2), M.dark))
            lp.append(B((0.3, 0.16, GH - 0.2), (side * HX + s * (LW - 0.15), hy + f * 0.3, GH / 2), M.dark))
            lp.append(B((LW, 0.2, 0.3), (cx, hy + f * 0.3, GH - 0.25), M.gold))
            hd = prism('half', [(0, -1.3), (0, 1.3)] + [(side * 1.3 * math.cos(a), 1.3 * math.sin(a)) for a in np.linspace(PI / 2, -PI / 2, 14)][1:-1], 0.12, M.gold)
            hd.matrix_world = Matrix.Translation((side * HX + s * LW, hy + f * 0.32, 8.0)) @ hd.matrix_world
            lp.append(hd)
        for zz in (1.5, GH / 2, GH - 1.5): lp.append(C(0.24, 1.4, (side * HX, hy, zz), M.dark, 12))
        # big drop bolt and handle on the inside face
        lp.append(R((side * HX + s * (LW - 0.5), hy + 0.42, 0.3), (side * HX + s * (LW - 0.5), hy + 0.42, 2.2), 0.08, M.dark))
        leaf = T('GateLeaf' + nmx, lp); keep_parent(leaf, pv)
    for n_, p, n2, a in FLOODS: emp(n_, p, size=0.5); emp(n2, a, size=0.5)
    emp('BoothSpot', (-GW / 2 - 3.4, YP - 6.0, 0), size=0.8)
    emp('GateCentre', (0, YP - 1.0, 0), size=1.0)
    emp('WalkwayCentre', (0, 0, WH), size=1.0)
    emp('CrestCentre', (0, YP - 0.5, cz), size=1.0)
    done('gt_wall_gate')

def build_wall_seg():
    reset(); FLOODS.clear(); M = wall_mats()
    P = wall_run(-20.0, 20.0, M, [-15, -5, 5, 15])
    P += flood(0, 0.0, WH, -2.9, (0, -18, 0), M)
    T('Wall', P)
    for n_, p, n2, a in FLOODS: emp(n_, p, size=0.5); emp(n2, a, size=0.5)
    done('gt_wall_seg')

# ====================================================================== guard booth
def build_booth():
    reset()
    PAINT = nm('BoothPaint', H.plaster_tex((0.66, 0.70, 0.64), 21, 128), 0.6)
    CON = nm('BoothBase', H.plaster_tex((0.6, 0.58, 0.55), 22, 128), 0.9)
    WIN = pmat('Window', (0.75, 0.85, 0.9), 0.15); FR = pmat('BoothFrame', (0.12, 0.13, 0.14), 0.5, 0.4)
    HAZ = nm('Hazard', tex_stripes((0.92, 0.72, 0.08), (0.06, 0.06, 0.06), k=6), 0.7)
    BOOM = nm('BoomStripes', tex_stripes((0.85, 0.1, 0.08), (0.95, 0.95, 0.92), k=8, diag=False), 0.5)
    LG = lampglass(); SCR = pmat('Screen', (0.1, 0.2, 0.25), 0.2); DESK = M_wood('BoothDesk', (0.45, 0.33, 0.22))
    W_, D_, Hh = 2.6, 2.2, 2.75
    P = [uvbox(B((W_ + 0.5, D_ + 0.5, 0.25), (0, 0, 0.125), CON), 0.5), uvbox(B((W_ + 0.56, D_ + 0.56, 0.06), (0, 0, 0.22), HAZ), 0.4)]
    z0 = 0.25; zb = z0 + 1.05
    # lower walls (door gap on +X side: y -0.45..0.55)
    P.append(uvbox(B((W_, 0.1, 1.05), (0, -D_ / 2, z0 + 0.525), PAINT), 0.5)); P.append(uvbox(B((W_, 0.1, Hh), (0, D_ / 2, z0 + Hh / 2), PAINT), 0.5))
    P.append(uvbox(B((0.1, D_, 1.05), (-W_ / 2, 0, z0 + 0.525), PAINT), 0.5))
    P.append(uvbox(B((0.1, 0.55, Hh), (W_ / 2, -D_ / 2 + 0.275, z0 + Hh / 2), PAINT), 0.5)); P.append(uvbox(B((0.1, 0.45, Hh), (W_ / 2, D_ / 2 - 0.225, z0 + Hh / 2), PAINT), 0.5))
    P.append(B((0.1, 1.2, 0.3), (W_ / 2, 0.05, z0 + Hh - 0.15), PAINT))
    # glass band + frames
    P.append(B((W_ - 0.1, 0.04, 1.45), (0, -D_ / 2, zb + 0.725), WIN)); P.append(B((0.04, D_ - 0.1, 1.45), (-W_ / 2, 0, zb + 0.725), WIN))
    for x in (-W_ / 2, 0, W_ / 2): P.append(B((0.1, 0.14, 1.5), (x, -D_ / 2, zb + 0.72), FR))
    for y in (-D_ / 2, 0, D_ / 2): P.append(B((0.14, 0.1, 1.5), (-W_ / 2, y, zb + 0.72), FR))
    P.append(B((W_ + 0.1, 0.16, 0.1), (0, -D_ / 2, zb), FR)); P.append(B((0.16, D_ + 0.1, 0.1), (-W_ / 2, 0, zb), FR))
    P.append(B((W_ + 0.1, 0.16, 0.12), (0, -D_ / 2, zb + 1.46), FR)); P.append(B((0.16, D_ + 0.1, 0.12), (-W_ / 2, 0, zb + 1.46), FR))
    zt = z0 + Hh
    P.append(B((W_ + 0.7, D_ + 0.7, 0.22), (0, 0, zt + 0.11), FR, 0.03)); P.append(B((W_ + 0.5, D_ + 0.5, 0.1), (0, 0, zt + 0.27), PAINT))
    # beacon + floodlamp on the roof, camera
    P.append(C(0.18, 0.3, (0.8, 0.5, zt + 0.47), LG, 12)); P.append(C(0.2, 0.08, (0.8, 0.5, zt + 0.32), FR, 12))
    P.append(B((0.4, 0.3, 0.25), (-0.9, -D_ / 2 - 0.2, zt - 0.1), FR)); P.append(C(0.07, 0.25, (-0.9, -D_ / 2 - 0.42, zt - 0.1), SCR, 10, (PI / 2, 0, 0)))
    # inside: desk under the front window, stool, monitor
    P.append(uvbox(B((W_ - 0.3, 0.6, 0.08), (0, -D_ / 2 + 0.4, z0 + 1.0), DESK), 1.0))
    P.append(B((0.6, 0.15, 0.4), (-0.5, -D_ / 2 + 0.5, z0 + 1.28), FR)); P.append(B((0.52, 0.02, 0.32), (-0.5, -D_ / 2 + 0.42, z0 + 1.28), SCR))
    P.append(C(0.22, 0.06, (0.2, 0.1, z0 + 0.75), FR, 12)); P.append(C(0.04, 0.75, (0.2, 0.1, z0 + 0.375), FR, 6))
    T('Booth', P)
    dp = emp('BoothDoor', (W_ / 2, -D_ / 2 + 0.55, z0), size=0.3)
    T('BoothDoorLeaf', [uvbox(B((0.06, 0.95, 2.3), (W_ / 2 + 0.02, -D_ / 2 + 0.55 + 0.475, z0 + 1.15), PAINT), 0.5),
                         B((0.04, 0.6, 0.7), (W_ / 2 + 0.06, -D_ / 2 + 1.02, z0 + 1.65), WIN)], dp)
    # boom barrier: post at x = 2.2, arm along +X (12.5 long) -> spans the 11-wide gate road from BoothSpot. three.js: Boom.rotation.z = +a lifts it.
    BX = W_ / 2 + 0.9
    T('BoomPost', [uvbox(B((0.5, 0.5, 1.0), (BX, 0, 0.5), BOOM), 0.5), B((0.6, 0.6, 0.08), (BX, 0, 1.02), FR)])
    bp = emp('Boom', (BX, 0, 1.15), size=0.4)
    arm = [uvbox(B((12.5, 0.16, 0.16), (BX + 6.25, 0, 1.15), BOOM, 0.02), 1.0), B((0.9, 0.3, 0.35), (BX - 0.55, 0, 1.15), FR, 0.03),
           C(0.12, 0.5, (BX, 0, 1.15), FR, 12, (PI / 2, 0, 0))]
    for k in range(6): arm.append(B((0.04, 0.03, 0.3), (BX + 1.5 + k * 2.1, 0, 1.03), BOOM))
    T('BoomArm', arm, bp)
    T('BoomRest', [uvbox(B((0.18, 0.18, 1.0), (BX + 12.7, 0, 0.5), BOOM), 1.0), B((0.4, 0.18, 0.1), (BX + 12.7, 0, 1.05), FR)])
    emp('GuardSpot', (0.2, 0.1, z0), size=0.3)
    done('gt_guard_booth')

# ====================================================================== poor-side materials and shacks
def poor_mats():
    M = type('M', (), {})()
    M.walls = [nm('ShackTin0', tex_corrugated((0.42, 0.50, 0.52), 31, rust=0.7), 0.6, 0.3),
               nm('ShackTin1', tex_corrugated((0.55, 0.30, 0.24), 32, rust=0.8), 0.6, 0.3),
               nm('ShackPlank0', tex_planks_v((0.47, 0.38, 0.28), 33), 0.85),
               nm('ShackPlank1', tex_planks_v((0.38, 0.40, 0.36), 34), 0.85),
               nm('ShackPlaster0', tex_plaster_cracked((0.78, 0.62, 0.48), 35), 0.9),
               nm('ShackPlaster1', tex_plaster_cracked((0.62, 0.66, 0.56), 36), 0.9),
               nm('ShackBlock', H.brick_tex((0.58, 0.57, 0.55), 37, 128, rows=8, per=2, mortar=(0.45, 0.44, 0.42)), 0.95)]
    M.home = nm('HomePlaster', tex_plaster_cracked((0.66, 0.76, 0.70), 38), 0.9)
    M.roofs = [nm('RoofTin0', tex_corrugated((0.50, 0.50, 0.49), 41, rust=0.45), 0.55, 0.4),
               nm('RoofTin1', tex_corrugated((0.44, 0.41, 0.37), 42, rust=0.6), 0.6, 0.3)]
    M.wood = M_wood('OldWood', (0.40, 0.31, 0.22), 43, 4); M.dkwood = pmat('DarkWood', (0.2, 0.15, 0.11), 0.85)
    M.win = pmat('Window', (0.55, 0.6, 0.62), 0.2); M.frame = pmat('WinFrame', (0.30, 0.27, 0.23), 0.8)
    M.cloths = [pmat(f'Cloth{i}', c, 0.95) for i, c in enumerate([(0.75, 0.25, 0.20), (0.85, 0.72, 0.30), (0.90, 0.88, 0.82),
                 (0.55, 0.55, 0.52), (0.60, 0.55, 0.38), (0.75, 0.55, 0.58), (0.35, 0.45, 0.33), (0.40, 0.30, 0.45)])]
    M.tarp = pmat('Tarp', (0.55, 0.50, 0.32), 0.9); M.tarp2 = pmat('Tarp2', (0.36, 0.44, 0.36), 0.9)
    M.metal = pmat('PipeMetal', (0.30, 0.30, 0.31), 0.5, 0.5); M.rust = pmat('Rust', (0.36, 0.18, 0.09), 0.9)
    M.black = pmat('Rubber', (0.05, 0.05, 0.05), 0.9); M.cable = pmat('Cable', (0.04, 0.04, 0.04), 0.7)
    M.barrel = pmat('BarrelBlue', (0.22, 0.30, 0.38), 0.6, 0.2); M.barrel2 = pmat('BarrelRust', (0.42, 0.24, 0.14), 0.7, 0.3)
    M.plastic = pmat('PlasticWhite', (0.82, 0.8, 0.74), 0.6); M.pole = pmat('PoleWood', (0.27, 0.21, 0.15), 0.9)
    M.lamp = lampglass(); M.stone = pmat('Stone', (0.45, 0.43, 0.40), 0.95)
    M.mud = nm('LaneMud', tex_mud(51, ruts=True), 0.85); M.dirt = nm('Dirt', tex_mud(52), 0.95)
    M.puddle = pmat('Puddle', (0.06, 0.07, 0.09), 0.04, 0.0)
    M.pallet = M_wood('Pallet', (0.58, 0.48, 0.34), 53, 5); M.green = pmat('PlantGreen', (0.24, 0.36, 0.18), 0.8)
    M.pot = pmat('PotClay', (0.55, 0.30, 0.20), 0.85); M.door = [M_wood('DoorWood0', (0.35, 0.25, 0.18), 54, 4), pmat('DoorPaint1', (0.45, 0.52, 0.48), 0.7)]
    M.curtain = pmat('DoorCurtain', (0.55, 0.35, 0.30), 0.95)
    return M

def shack(M, w, d, h, seed, wallm=None, two=False, door_x=None, window=True, props=True, home=False):
    """Shack in local frame: front wall plane y = -d/2 faces -Y, origin = ground centre. Returns (parts, door_info)."""
    r = np.random.default_rng(seed); wm = wallm or M.walls[int(r.integers(0, len(M.walls)))]
    P = [uvbox(B((w, d, h), (0, 0, h / 2), wm), 0.25)]
    yf = -d / 2
    P.append(B((w + 0.06, d + 0.06, 0.35), (0, 0, 0.175), M.stone))                  # dirty footing
    # patches of other material on the front
    for _ in range(int(r.integers(0, 3))):
        pw, ph = r.uniform(0.7, 1.6), r.uniform(0.6, 1.4); px = r.uniform(-w / 2 + pw / 2, w / 2 - pw / 2); pz = r.uniform(0.5, h - ph / 2 - 0.2)
        p = uvbox(B((pw, 0.05, ph), (px, yf - 0.03, pz), M.walls[int(r.integers(0, 2))]), 0.3); p.rotation_euler.y = r.uniform(-0.08, 0.08); P.append(p)
    # mono-pitch tin roof, high at the back
    rm = M.roofs[int(r.integers(0, 2))]; ov = 0.45; zb, zf = h + 0.55, h - 0.05; dy = d + ov + 0.3
    a = math.atan2(zb - zf, dy); L = dy / math.cos(a)
    roof = uvbox(B((w + 0.5, L, 0.1), (0, 0, 0), rm), 0.25)
    roof.matrix_world = Matrix.Translation((0, (yf - ov + d / 2 + 0.3) / 2, (zb + zf) / 2)) @ Matrix.Rotation(a, 4, 'X')
    P.append(roof)
    for sx in (-1, 1):
        g = prism('gab', [(-d / 2, h), (d / 2, h), (d / 2, h + 0.5)], 0.1, wm)
        g.matrix_world = Matrix.Translation((sx * (w / 2 - 0.05), 0, 0)) @ Matrix.Rotation(PI / 2, 4, 'Z'); P.append(g)
    for _ in range(int(r.integers(0, 3))):                                          # tyres / rocks holding the roof down
        x = r.uniform(-w / 2 + 0.5, w / 2 - 0.5); yy = r.uniform(-d / 2, d / 2); zz = zf + (yy - (yf - ov)) * math.tan(a) + 0.12
        P.append(torus('tyre', 0.32, 0.12, (x, yy, zz), M.black, (a, 0, 0)) if r.random() < 0.6 else ico('rock', 0.22, (x, yy, zz), M.stone))
    if two:   # small upper room set back
        w2, d2, h2 = w * r.uniform(0.55, 0.75), d * 0.6, 2.4; x2 = r.uniform(-(w - w2) / 2, (w - w2) / 2)
        wm2 = M.walls[int(r.integers(0, len(M.walls)))]
        P.append(uvbox(B((w2, d2, h2), (x2, d / 2 - d2 / 2 - 0.1, h + h2 / 2 + 0.2), wm2), 0.25))
        P.append(uvbox(B((w2 + 0.5, d2 + 0.6, 0.1), (x2, d / 2 - d2 / 2 - 0.1, h + h2 + 0.3), rm), 0.25))
        P.append(B((0.8, 0.06, 0.7), (x2, d / 2 - d2 - 0.13, h + 1.5), M.win)); P.append(B((0.95, 0.1, 0.85), (x2, d / 2 - d2 - 0.11, h + 1.5), M.frame))
    # door + window
    dw, dh = 1.15, 2.55
    dx = door_x if door_x is not None else r.uniform(-w / 2 + 0.9, w / 2 - 0.9)
    for sx in (-1, 1): P.append(B((0.12, 0.14, dh + 0.1), (dx + sx * (dw / 2 + 0.06), yf - 0.05, dh / 2 + 0.3), M.frame))
    P.append(B((dw + 0.4, 0.16, 0.14), (dx, yf - 0.05, dh + 0.35), M.frame))
    door = None
    if home: door = (dx, yf, dw, dh)
    elif r.random() < 0.3:    # curtain doorway
        P.append(B((dw, 0.04, dh), (dx, yf - 0.03, dh / 2 + 0.3), M.curtain))
    else:
        P.append(uvbox(B((dw, 0.08, dh), (dx, yf - 0.03, dh / 2 + 0.3), M.door[int(r.integers(0, 2))]), 0.6))
        P.append(ico('knob', 0.05, (dx + dw / 2 - 0.15, yf - 0.1, 1.4), M.metal))
    if window:
        wx = dx + (1 if dx < 0 else -1) * r.uniform(1.4, 1.8); wx = max(-w / 2 + 0.7, min(w / 2 - 0.7, wx))
        ww, wh = 1.0, 0.9
        if abs(wx - dx) > 1.2:
            P.append(B((ww, 0.05, wh), (wx, yf - 0.02, 1.85), M.win))
            P.append(B((ww + 0.2, 0.12, 0.1), (wx, yf - 0.05, 1.85 + wh / 2 + 0.05), M.frame)); P.append(B((ww + 0.3, 0.2, 0.08), (wx, yf - 0.08, 1.85 - wh / 2 - 0.04), M.frame))
            for sx in (-1, 1): P.append(B((0.1, 0.12, wh), (wx + sx * (ww / 2 + 0.05), yf - 0.05, 1.85), M.frame))
            P.append(B((0.05, 0.1, wh), (wx, yf - 0.05, 1.85), M.frame))
            if not home and r.random() < 0.3:     # boarded up
                for k in (-1, 1):
                    b = B((1.35, 0.06, 0.16), (wx, yf - 0.12, 1.85), M.wood); b.rotation_euler.y = k * 0.55; P.append(b)
            elif r.random() < 0.6 or home:
                P.append(B((ww * 0.35, 0.03, wh * 0.9), (wx - ww * 0.28, yf + 0.0, 1.85), M.cloths[int(r.integers(0, 8))]))
    if props:
        # stove pipe, gutter-less drip barrel, crates, a plastic chair, a gas bottle
        px = r.uniform(-w / 2 + 0.4, w / 2 - 0.4)
        P.append(C(0.1, 1.4, (px, d / 2 - 0.6, h + 0.9), M.metal, 8)); P.append(C(0.17, 0.08, (px, d / 2 - 0.6, h + 1.62), M.metal, 8))
        side = 1 if dx < 0 else -1
        if r.random() < 0.7: P.append(C(0.33, 1.0, (side * (w / 2 - 0.45), yf - 0.45, 0.5), pick([M.barrel, M.barrel2]), 14))
        if r.random() < 0.6:
            for k in range(int(r.integers(1, 3))):
                P.append(uvbox(B((0.6, 0.5, 0.45), (side * (w / 2 - 1.2) + r.uniform(-0.2, 0.2), yf - 0.4, 0.225 + k * 0.45), M.pallet, 0.02), 1.2))
        if r.random() < 0.35:
            P.append(B((0.5, 0.5, 0.06), (dx + side * 1.0, yf - 0.6, 0.6), M.plastic)); P.append(B((0.5, 0.06, 0.55), (dx + side * 1.0, yf - 0.37, 0.9), M.plastic))
            for sx in (-1, 1):
                for sy in (-1, 1): P.append(C(0.03, 0.6, (dx + side * 1.0 + sx * 0.21, yf - 0.6 + sy * 0.21, 0.3), M.plastic, 5))
        if r.random() < 0.4: P.append(C(0.18, 0.7, (dx - side * 0.95, yf - 0.3, 0.35), M.rust, 10))
        if r.random() < 0.5:   # tarp awning on two sticks
            aw = r.uniform(1.6, 2.6); ax_ = dx + side * r.uniform(0, 0.6)
            t = B((aw, 1.3, 0.03), (ax_, yf - 0.62, 2.95), pick([M.tarp, M.tarp2])); t.rotation_euler.x = -0.3; P.append(t)
            for sx in (-1, 1): P.append(R((ax_ + sx * aw / 2, yf - 1.25, 0), (ax_ + sx * aw / 2, yf - 1.25, 2.75), 0.04, M.pole, 5))
    # pallet step
    P.append(uvbox(B((1.4, 0.8, 0.2), (dx, yf - 0.45, 0.1), M.pallet, 0.01), 1.2))
    return P, door

def place(objs, loc, rz):
    for o in objs:
        o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ o.matrix_world
    return objs

def garment(M, kind, col, x, y, z, rz=0.0):
    """One piece of laundry hanging from (x,y,z) (origin on the line), facing +-Y. Named later."""
    if kind == 'shirt':
        pts = [(-0.42, 0), (0.42, 0), (0.62, -0.28), (0.42, -0.36), (0.36, -0.95), (-0.36, -0.95), (-0.42, -0.36), (-0.62, -0.28)]
    elif kind == 'pants':
        pts = [(-0.34, 0), (0.34, 0), (0.38, -1.15), (0.08, -1.15), (0, -0.4), (-0.08, -1.15), (-0.38, -1.15)]
    elif kind == 'sheet':
        pts = [(-0.8, 0), (0.8, 0), (0.8, -1.5), (-0.8, -1.5)]
    elif kind == 'towel':
        pts = [(-0.35, 0), (0.35, 0), (0.35, -0.75), (-0.35, -0.75)]
    else:   # small kid's dress
        pts = [(-0.22, 0), (0.22, 0), (0.3, -0.2), (0.24, -0.25), (0.42, -0.8), (-0.42, -0.8), (-0.24, -0.25), (-0.3, -0.2)]
    o = prism('g', pts, 0.03, col); o.location = (x, y, z); o.rotation_euler.z = rz
    pins = [ico('pin', 0.035, (x + px * math.cos(rz), y + px * math.sin(rz), z), M.dkwood) for px in (pts[0][0] + 0.06, pts[1][0] - 0.06)]
    return o, pins

LANE_HW = 4.0     # lane half width (house fronts at |x| = LANE_HW)

def build_lane():
    reset(); M = poor_mats(); rng = np.random.default_rng(77)
    parts = []; info = {}
    # ground: dirt everywhere, muddy lane with ruts, puddles
    g = B((60, 70, 0.1), (0, -5, -0.05), M.dirt); uvbox(g, 0.12); parts.append(g)
    lane = B((2 * LANE_HW + 0.6, 56, 0.04), (0, -5, 0.01), M.mud)
    bm = bmesh.new(); bm.from_mesh(lane.data); lay = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops: c = lane.matrix_world @ l.vert.co; l[lay].uv = ((c.x + LANE_HW + 0.3) / (2 * LANE_HW + 0.6), c.y / 8)
    bm.to_mesh(lane.data); bm.free(); parts.append(lane)
    for k in range(11):
        cx, cy = rng.uniform(-3, 3), rng.uniform(-30, 20); r0 = rng.uniform(0.6, 1.6)
        pts = [(r0 * (1 + 0.25 * math.sin(3 * a + k)) * math.cos(a) * 1.4, r0 * (1 + 0.25 * math.sin(3 * a + k)) * math.sin(a)) for a in np.linspace(0, 2 * PI, 18)[:-1]]
        me = bpy.data.meshes.new('pud'); bmp = bmesh.new(); bmp.faces.new([bmp.verts.new((px, py, 0)) for px, py in pts]); bmp.to_mesh(me); bmp.free()
        o = bpy.data.objects.new('pud', me); bpy.context.collection.objects.link(o); o.location = (cx, cy, 0.04); o.data.materials.append(M.puddle); parts.append(o)
    # houses: left side faces +X (rz=+90deg), right side faces -X (rz=-90deg)
    home_done = False
    for side in (-1, 1):
        y = -30.0; k = 0
        while y < 15.5:
            w = float(rng.uniform(4.2, 6.2)); d = float(rng.uniform(4.6, 5.6)); h = float(rng.uniform(3.0, 3.8))
            two = rng.random() < 0.4
            if y + w > 18: break
            yc = y + w / 2
            is_home = (side == 1 and yc > 8 and not home_done)
            P, door = shack(M, w, d, h, 1000 + side * 100 + k, wallm=M.home if is_home else None, two=two and not is_home,
                            door_x=(-0.8 if is_home else None), home=is_home)
            rz = -side * PI / 2
            loc = (side * (LANE_HW + d / 2), yc, 0)
            if is_home:
                # Daniel and Mia's: side window looking at the wall (local -X wall -> world +Y), a flower can, a bench
                wx = -w / 2
                hp = [B((0.05, 1.1, 0.95), (wx - 0.02, 0.4, 1.9), M.win), B((0.12, 1.3, 0.1), (wx - 0.05, 0.4, 2.43), M.frame),
                      B((0.2, 1.4, 0.08), (wx - 0.08, 0.4, 1.38), M.frame), B((0.1, 0.1, 0.95), (wx - 0.05, 0.4, 1.9), M.frame)]
                hp += [C(0.2, 0.35, (0.6, -d / 2 - 0.35, 0.175), M.pot, 12), ico('plant', 0.3, (0.6, -d / 2 - 0.35, 0.5), M.green)]
                hp += [uvbox(B((1.4, 0.4, 0.08), (1.6, -d / 2 - 0.3, 0.55), M.wood), 1.0), B((0.08, 0.3, 0.5), (1.05, -d / 2 - 0.3, 0.27), M.wood), B((0.08, 0.3, 0.5), (2.15, -d / 2 - 0.3, 0.27), M.wood)]
                hp += [ico('flw', 0.07, (0.6 + 0.12 * math.cos(a), -d / 2 - 0.35 + 0.12 * math.sin(a), 0.78), pick(M.cloths[:2])) for a in np.linspace(0, 2 * PI, 6)[:-1]]
                P += hp
                place(P, loc, rz); hs = T('HomeShack', P)
                dx, yf, dw, dh = door
                hinge = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ Vector((dx - dw / 2, yf - 0.03, 0.3))
                dp = emp('HomeDoor', tuple(hinge), size=0.3); dp.rotation_euler.z = rz
                leaf = [uvbox(B((dw, 0.08, dh), (dw / 2, 0, dh / 2), M.door[1]), 0.6), ico('knob', 0.05, (dw - 0.15, -0.07, 1.1), M.metal)]
                for o in leaf: o.matrix_world = Matrix.Translation(tuple(hinge)) @ Matrix.Rotation(rz, 4, 'Z') @ o.matrix_world
                T('HomeDoorLeaf', leaf, dp)
                info['home'] = (loc, rz, w, d); home_done = True
                emp('HomeFront', tuple(Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ Vector((dx, -d / 2 - 1.5, 0))), size=0.5)
                emp('HomeWindowOut', tuple(Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ Vector((wx - 0.3, 0.4, 1.9))), size=0.4)
            else:
                parts += place(P, loc, rz)
            y += w + float(rng.choice([0.05, 0.1, 0.2, 0.9])); k += 1
        # back row: simpler, taller shacks behind (no props)
        y = -32.0
        while y < 14:
            w = float(rng.uniform(4.5, 7)); d = 5.0; h = float(rng.uniform(3.4, 5.0))
            P, _ = shack(M, w, d, h, 3000 + side * 100 + int(y * 10), two=rng.random() < 0.5, props=False)
            parts += place(P, (side * (LANE_HW + 6.4 + d / 2), y + w / 2, 0), -side * PI / 2 + (PI if rng.random() < 0.5 else 0))
            y += w + 0.1
    # utility poles with sagging wires along the lane + a bare-bulb lamp on some
    poles = []
    for i, yy in enumerate(np.arange(-28, 18, 9.0)):
        sx = -1 if i % 2 == 0 else 1; px = sx * (LANE_HW - 0.35)
        p = [C(0.14, 7.2, (px, yy, 3.6), M.pole, 8), B((1.8, 0.14, 0.14), (px, yy, 6.8), M.pole)]
        if i % 2 == 0:
            p += [R((px, yy, 5.0), (px - sx * 1.2, yy, 5.2), 0.04, M.metal), ico('bulbcap', 0.12, (px - sx * 1.2, yy, 5.12), M.metal),
                  ico('bulb', 0.1, (px - sx * 1.2, yy, 4.98), M.lamp)]
            emp(f'LaneLamp_{i // 2}', (px - sx * 1.2, yy, 4.95), size=0.3)
        parts += p; poles.append((px, yy))
    for (a, ya), (b, yb) in zip(poles, poles[1:]):
        for o in (-0.7, 0.0, 0.7):
            parts += wire(sag((a + o, ya, 6.8), (b + o, yb, 6.8), 0.6), 0.02, M.cable, 4)
    for (px, yy) in poles[::2]:   # drop wires to the houses
        sx = 1 if px < 0 else -1
        parts += wire(sag((px, yy, 6.6), (sx * (LANE_HW + 0.3), yy + 2.5, 3.6), 0.3, 5), 0.015, M.cable, 4)
    # laundry lines across the lane (garments are separate objects 'Cloth_N' with the origin on the line: swing rotation.x)
    cl = 0
    for li, yy in enumerate((-22.5, -12.0, -3.0, 6.0)):
        z0 = rng.uniform(4.3, 4.7); pts = sag((-LANE_HW - 0.1, yy, z0), (LANE_HW + 0.1, yy + rng.uniform(-1, 1), z0 + rng.uniform(-0.3, 0.3)), 0.45, 10)
        parts += wire(pts, 0.018, M.cable, 4)
        for s in (-1, 1):
            q = pts[0 if s < 0 else -1]; parts.append(R((s * (LANE_HW - 0.05), q.y, 0), (s * (LANE_HW - 0.05), q.y, q.z + 0.3), 0.05, M.pole, 6))
        t = rng.uniform(0.08, 0.2)
        while t < 0.9:
            kind = rng.choice(['shirt', 'shirt', 'pants', 'sheet', 'towel', 'dress'])
            pi = t * 10; i0 = int(pi); f = pi - i0; p = pts[i0].lerp(pts[min(i0 + 1, 10)], f)
            dirv = (pts[-1] - pts[0]).normalized(); rz = math.atan2(dirv.y, dirv.x)
            o, pins = garment(M, kind, M.cloths[int(rng.integers(0, len(M.cloths)))], p.x, p.y, p.z, rz)
            o.name = f'Cloth_{cl}'; cl += 1; parts += pins
            t += {'sheet': 0.24, 'pants': 0.14, 'shirt': 0.16, 'towel': 0.12, 'dress': 0.11}[kind] + rng.uniform(0.0, 0.05)
    # junk along the lane: a broken cart, tyres, a water pump, crates
    parts += [torus('tyre', 0.38, 0.14, (3.2, -15.5, 0.14), M.black), torus('tyre', 0.38, 0.14, (3.3, -15.3, 0.42), M.black, (0.2, 0.1, 0)),
              C(0.12, 1.1, (-3.2, -6.5, 0.55), M.metal, 10), R((-3.2, -6.5, 1.0), (-2.7, -6.5, 1.2), 0.04, M.metal), C(0.35, 0.5, (-3.2, -6.0, 0.25), M.barrel, 14)]
    cart = [uvbox(B((1.6, 1.0, 0.5), (0, 0, 0.75), M.pallet), 1.0), torus('wh', 0.35, 0.06, (0.4, -0.55, 0.35), M.black, (PI / 2, 0, 0)), torus('wh', 0.35, 0.06, (0.4, 0.55, 0.35), M.black, (PI / 2, 0, 0)),
            R((-0.8, -0.4, 0.8), (-1.8, -0.4, 0.4), 0.04, M.wood), R((-0.8, 0.4, 0.8), (-1.8, 0.4, 0.4), 0.04, M.wood)]
    parts += place(cart, (2.6, -25.0, 0), 0.4)
    T('Lane', parts)
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and o.name.startswith('Cloth_'):
            pass
    emp('LaneEnd', (0, 18.0, 0), size=1.0)
    emp('LaneStart', (0, -32.0, 0), size=1.0)
    done('gt_poor_lane')
    print('lane info', info)

# ====================================================================== trash heap + banana peel
def peel_parts(M, loc, rz, s=1.0, tilt_=0.0, lod=0):
    """Banana peel: a stub, a little cup, 4 curling petals lying out. ~0.34 long at s=1."""
    P = []
    Y = M.peel; BR = M.peelBrown; IN = M.peelIn
    cup = blob('cup', 0.05 * s, (0, 0, 0.045 * s), Y, (1, 1, 1.1), 10 - 4 * lod, 6 - 2 * lod); P.append(cup)
    P.append(R((0, 0, 0.08 * s), (0, 0.02 * s, 0.16 * s), 0.022 * s, BR, 6))
    for k in range(4):
        a = k * PI / 2 + 0.4 + 0.25 * math.sin(k * 2.3); L = (0.2 + 0.03 * math.cos(k * 1.7)) * s
        pet = blob('pet', 1.0, (0, 0, 0), Y, (L / 2, 0.032 * s, 0.012 * s), 10 - 4 * lod, 6 - 2 * lod)
        pet.matrix_world = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((L / 2 + 0.04 * s, 0, 0.02 * s)) @ Matrix.Rotation(-0.25, 4, 'Y') @ pet.matrix_world
        inn = blob('in', 1.0, (0, 0, 0), IN, (L / 2 * 0.8, 0.024 * s, 0.006 * s), 8 - 3 * lod, 5 - 2 * lod)
        inn.matrix_world = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((L / 2 + 0.04 * s, 0, 0.032 * s)) @ Matrix.Rotation(-0.25, 4, 'Y') @ inn.matrix_world
        tip = ico('tip', 0.018 * s, (0, 0, 0), BR); tip.matrix_world = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((L + 0.04 * s, 0, -0.02 * s))
        P += [pet, inn, tip]
    for o in P: o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(tilt_, 4, 'X') @ o.matrix_world
    return P

def heap_mats():
    M = type('M', (), {})()
    M.peel = pmat('BananaPeel', (0.95, 0.78, 0.18), 0.6); M.peelBrown = pmat('PeelBrown', (0.30, 0.20, 0.08), 0.8)
    M.peelIn = pmat('PeelInside', (0.85, 0.72, 0.36), 0.8)
    return M

def build_peel():
    reset(); M = heap_mats()
    T('BananaPeel', peel_parts(M, (0, 0, 0), 0.0, 1.0))
    done('gt_banana_peel')

def build_heap():
    reset(); M = heap_mats(); r = np.random.default_rng(91)
    G = nm('Garbage', tex_garbage(92), 0.8); DIRT = nm('Dirt', tex_mud(93), 0.95)
    BAGS = [pmat('BagBlack', (0.012, 0.012, 0.015), 0.22), pmat('BagGreen', (0.02, 0.05, 0.022), 0.25), pmat('BagGrey', (0.05, 0.055, 0.06), 0.25),
            pmat('BagWhite', (0.45, 0.44, 0.40), 0.3)]   # linear values (pmat), i.e. near-black, dark green, charcoal, off-white
    CARD = nm('Cardboard', H.plank_tex((0.6, 0.45, 0.28), 94, 64, 3), 0.9); TYRE = pmat('Rubber', (0.05, 0.05, 0.05), 0.9)
    CAN = pmat('TinCan', (0.6, 0.6, 0.62), 0.35, 0.8); RUST = pmat('Rust', (0.40, 0.2, 0.09), 0.9)
    MAT = nm('Mattress', tex_stripes((0.78, 0.74, 0.66), (0.55, 0.6, 0.66), k=10, diag=False), 0.9)
    FRIDGE = pmat('FridgeWhite', (0.8, 0.79, 0.74), 0.5); WOOD = M_wood('JunkWood', (0.42, 0.33, 0.24), 95, 4)
    BOT = pmat('BottleGreen', (0.15, 0.35, 0.18), 0.2); PEEL = M.peel
    HX, HY, HZ = 9.0, 6.5, 5.0       # main mound half sizes / height; landing pile in front-right
    def hfun(x, y):
        h = HZ * math.exp(-((x / HX) ** 2 + (y / HY) ** 2) * 2.2)
        h += 1.6 * math.exp(-(((x - 3.5) / 3.2) ** 2 + ((y + 4.5) / 2.4) ** 2) * 2.0)      # soft landing pile
        h += 0.35 * math.sin(x * 1.7 + y * 0.6) * math.cos(y * 1.3 - x * 0.4) * min(1, h / 1.2)
        return max(0.0, h) - 0.05
    xs = np.linspace(-HX * 1.25, HX * 1.25, 46); ys = np.linspace(-HY * 1.4, HY * 1.25, 40)
    from hollow_props import grid_mesh
    mound = grid_mesh('Mound', xs, ys, hfun, lambda cx, cy: 0, [G], uvs=0.2)
    parts = [mound, uvbox(B((34, 26, 0.1), (0, 0, -0.05), DIRT), 0.12)]
    def surf(x, y): return hfun(x, y)
    def normal(x, y):
        e = 0.2; return Vector((-(hfun(x + e, y) - hfun(x - e, y)) / (2 * e), -(hfun(x, y + e) - hfun(x, y - e)) / (2 * e), 1)).normalized()
    def on(o, x, y, sink=0.1):
        n = normal(x, y); q = Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4()
        o.matrix_world = Matrix.Translation((x, y, surf(x, y) - sink)) @ q @ Matrix.Rotation(r.uniform(0, 2 * PI), 4, 'Z') @ o.matrix_world
        return o
    def rp(fr=1.0):
        while True:
            x, y = r.uniform(-HX, HX) * fr, r.uniform(-HY, HY) * fr
            if (x / HX) ** 2 + (y / HY) ** 2 < 0.95 * fr * fr: return x, y
    for _ in range(95):     # garbage bags with a knot
        x, y = rp(); s = r.uniform(0.35, 0.6); m = BAGS[3] if r.random() < 0.08 else BAGS[int(r.integers(0, 3))]
        b = blob('bag', s, (0, 0, s * 0.5), m, (r.uniform(0.9, 1.2), r.uniform(0.75, 1.0), r.uniform(0.6, 0.8)), 10, 7); k = H.cone(0.12 * s / 0.45, 0.02, 0.25 * s / 0.45, (0, 0, s * 1.15), m, 6)
        for o in (b, k): on(o, x, y, s * 0.25)
        b2 = [b, k]; parts += b2
    for _ in range(26):     # cardboard boxes
        x, y = rp(); w = r.uniform(0.5, 1.1); o = uvbox(B((w, w * r.uniform(0.6, 1), w * r.uniform(0.4, 0.8)), (0, 0, w * 0.2), CARD), 1.5)
        o.rotation_euler = (r.uniform(-0.4, 0.4), r.uniform(-0.4, 0.4), 0); parts.append(on(o, x, y))
    for _ in range(9):
        x, y = rp(); t = torus('tyre', 0.42, 0.15, (0, 0, 0.1), TYRE, (r.uniform(-0.6, 0.6), r.uniform(-0.6, 0.6), 0)); parts.append(on(t, x, y))
    for _ in range(30):
        x, y = rp(); c = C(0.07, 0.18, (0, 0, 0.0), CAN if r.random() < 0.6 else RUST, 8, (PI / 2, 0, 0)); parts.append(on(c, x, y, 0.0))
    for _ in range(14):
        x, y = rp(); c = C(0.06, 0.32, (0, 0, 0.0), BOT, 8, (PI / 2, 0, 0)); parts.append(on(c, x, y, 0.0))
    for _ in range(10):
        x, y = rp(); p = uvbox(B((r.uniform(1.2, 2.6), 0.18, 0.08), (0, 0, 0.05), WOOD), 1.0); p.rotation_euler.y = r.uniform(-0.3, 0.3); parts.append(on(p, x, y))
    # big junk: a mattress sliding down the back, a fridge half buried, a broken chair, a shopping-cart-ish frame
    mt = uvbox(B((2.6, 1.6, 0.3), (0, 0, 0), MAT, 0.08, 2), 0.5); mt.rotation_euler = (0.5, 0.1, 0.3); mt.location = (-4.5, 2.5, 3.0); parts.append(mt)
    fr = B((1.0, 0.9, 2.0), (0, 0, 0), FRIDGE, 0.08, 2); fr.rotation_euler = (0.4, -0.6, 0.2); fr.location = (-1.5, 1.0, 4.5); parts.append(fr)
    ch = [B((0.7, 0.7, 0.08), (0, 0, 0.7), WOOD), B((0.7, 0.08, 0.8), (0, 0.31, 1.1), WOOD)] + [C(0.04, 0.7, (sx * 0.3, sy * 0.3, 0.35), WOOD, 6) for sx in (-1, 1) for sy in (-1, 1)]
    for o in ch: o.matrix_world = Matrix.Translation((2.5, 1.0, 3.6)) @ Matrix.Rotation(1.2, 4, 'Y') @ o.matrix_world
    parts += ch
    # banana peels: scattered on the mound + a thick carpet on the landing pile
    for _ in range(26):
        x, y = rp(); parts += [on(o, x, y, -0.03) for o in peel_parts(M, (0, 0, 0), 0, r.uniform(1.3, 1.8), lod=1)]
    for _ in range(75):
        a = r.uniform(0, 2 * PI); d = math.sqrt(r.random()) * 2.6
        x, y = 3.5 + math.cos(a) * d * 1.25, -4.5 + math.sin(a) * d * 0.9
        parts += [on(o, x, y, -0.03) for o in peel_parts(M, (0, 0, 0), 0, r.uniform(1.4, 1.9), lod=1)]
    for _ in range(12):     # a few bags on the landing pile too
        a = r.uniform(0, 2 * PI); d = math.sqrt(r.random()) * 2.4; x, y = 3.5 + math.cos(a) * d * 1.3, -4.5 + math.sin(a) * d
        s = r.uniform(0.3, 0.45); b = blob('bag', s, (0, 0, s * 0.5), BAGS[int(r.integers(0, 3))], (1, 1, 0.7), 10, 7); parts.append(on(b, x, y, s * 0.3))
    T('TrashHeap', parts)
    emp('LandSpot', (3.5, -4.5, hfun(3.5, -4.5)), size=0.5)
    emp('LandSpot2', (4.6, -5.2, hfun(4.6, -5.2)), size=0.5)
    emp('DumpSpot', (11.5, -4.5, 0), size=1.0)
    emp('HeapTop', (0, 0, hfun(0, 0)), size=0.5)
    done('gt_trash_heap')

# ====================================================================== home interior (kitchen)
IW, ID, IH = 7.6, 5.6, 3.4

def tex_drawing(seed, kind, n=128):
    """Mia's crayon drawings: a sun + house, or the wall with a gate, on off-white paper."""
    from PIL import Image, ImageDraw
    img = Image.new('RGB', (n, int(n * 1.3)), (236, 230, 214)); d = ImageDraw.Draw(img); W_, H_ = img.size
    if kind == 0:
        d.ellipse([10, 8, 40, 38], outline=(235, 170, 30), width=4)
        for a in range(8): d.line([25 + 18 * math.cos(a * PI / 4), 23 + 18 * math.sin(a * PI / 4), 25 + 26 * math.cos(a * PI / 4), 23 + 26 * math.sin(a * PI / 4)], fill=(235, 170, 30), width=3)
        d.rectangle([40, 90, 100, 140], outline=(170, 70, 50), width=4); d.polygon([(34, 92), (70, 60), (106, 92)], outline=(120, 80, 60), width=4)
        d.line([10, 150, 118, 150], fill=(80, 140, 60), width=5)
        for x in (52, 82): d.ellipse([x - 6, 115, x + 6, 127], outline=(60, 90, 170), width=3)
    else:
        d.rectangle([4, 30, W_ - 4, 140], fill=(150, 150, 150)); d.rectangle([44, 80, 84, 140], fill=(60, 60, 60))
        d.ellipse([54, 40, 74, 60], fill=(235, 180, 40))
        for x in (20, 100): d.line([x, 150, x, 132], fill=(60, 90, 170), width=4); d.ellipse([x - 5, 120, x + 5, 130], outline=(60, 90, 170), width=3)
    a = np.asarray(img).astype(np.float32) / 255.0
    return a[::-1].copy()

def build_home():
    reset(); r = np.random.default_rng(123)
    WP = nm('KitchenWall', tex_plaster_cracked((0.66, 0.70, 0.60), 61, nbrick=1), 0.9)
    WAIN = nm('Wainscot', tex_planks_v((0.46, 0.40, 0.32), 62, 128, 6), 0.85)
    FLOOR = nm('FloorPlanks', H.plank_tex((0.45, 0.35, 0.25), 63, 128, 6), 0.8)
    CEIL = nm('CeilingTin', tex_corrugated((0.45, 0.43, 0.40), 64, rust=0.3), 0.7, 0.2)
    WD = M_wood('Wood', (0.45, 0.33, 0.22), 65, 4); DK = pmat('DarkWood', (0.22, 0.16, 0.11), 0.8)
    CLOTH = nm('Tablecloth', tex_check((0.80, 0.42, 0.36), (0.93, 0.9, 0.84), k=10), 0.9)
    TIN = pmat('Tin', (0.62, 0.62, 0.64), 0.35, 0.7); ENAM = pmat('Enamel', (0.86, 0.85, 0.80), 0.3)
    STOVE = pmat('StoveIron', (0.12, 0.12, 0.13), 0.5, 0.4); CUR = pmat('Curtain', (0.86, 0.80, 0.62), 0.95)
    SINKC = pmat('SinkCurtain', (0.55, 0.62, 0.55), 0.95); JAR = pmat('JarGlass', (0.55, 0.65, 0.6), 0.1)
    LG = lampglass(); CORD = pmat('Cable', (0.04, 0.04, 0.04), 0.7); BLANK = nm('Blanket', tex_check((0.45, 0.30, 0.45), (0.62, 0.48, 0.60), k=6), 0.95)
    PIL = pmat('Pillow', (0.92, 0.9, 0.85), 0.9); BEAR = pmat('TeddyBrown', (0.55, 0.38, 0.22), 0.95); FLW = pmat('FlowerYellow', (0.95, 0.8, 0.2), 0.7)
    LEAF = pmat('Leaf', (0.25, 0.42, 0.2), 0.8); BREAD = pmat('Bread', (0.72, 0.5, 0.28), 0.8); PAPER = [nm(f'Drawing{k}', tex_drawing(k, k), 0.9) for k in range(2)]
    hw, hd, Tk = IW / 2, ID / 2, 0.2
    grp('Floor', [uvbox(B((IW + 2 * Tk, ID + 2 * Tk, 0.1), (0, 0, -0.05), FLOOR), 0.5)])
    grp('Ceiling', [uvbox(B((IW + 2 * Tk, ID + 2 * Tk, 0.1), (0, 0, IH + 0.05), CEIL), 0.4)] +
        [uvbox(B((IW, 0.22, 0.22), (0, y, IH - 0.11), DK), 0.6) for y in (-1.6, 1.6)])
    def wains(length, centre, axis, inner):
        s = -1 if inner > 0 else 1
        if axis == 'x': return [uvbox(B((length, 0.04, 1.05), (centre, inner + s * 0.02, 0.525), WAIN), 0.6), B((length, 0.08, 0.06), (centre, inner + s * 0.04, 1.08), DK)]
        return [uvbox(B((0.04, length, 1.05), (inner + s * 0.02, centre, 0.525), WAIN), 0.6), B((0.08, length, 0.06), (inner + s * 0.04, centre, 1.08), DK)]
    # back wall (+Y) with the window that looks at the gate: x 0.2..2.0, z 1.2..2.5 (open, no glass)
    WX0, WX1, WZ0, WZ1 = 0.2, 2.0, 1.2, 2.5; yb = hd + Tk / 2
    Bk = []
    def bb(x0, x1, z0, z1): Bk.append(uvbox(B((x1 - x0, Tk, z1 - z0), ((x0 + x1) / 2, yb, (z0 + z1) / 2), WP), 0.35))
    bb(-hw - Tk, WX0, 0, IH); bb(WX0, WX1, 0, WZ0); bb(WX0, WX1, WZ1, IH); bb(WX1, hw + Tk, 0, IH)
    Bk += wains(WX0 + hw, (-hw + WX0) / 2, 'x', hd) + wains(WX1 - WX0, (WX0 + WX1) / 2, 'x', hd) + wains(hw - WX1, (WX1 + hw) / 2, 'x', hd)
    for sx in (WX0, WX1): Bk.append(B((0.1, Tk + 0.1, WZ1 - WZ0 + 0.1), (sx, yb, (WZ0 + WZ1) / 2), WD))
    Bk.append(B((WX1 - WX0 + 0.3, Tk + 0.25, 0.08), ((WX0 + WX1) / 2, yb - 0.1, WZ0 - 0.02), WD)); Bk.append(B((WX1 - WX0 + 0.2, Tk + 0.1, 0.1), ((WX0 + WX1) / 2, yb, WZ1), WD))
    Bk.append(B((0.05, 0.05, WZ1 - WZ0), ((WX0 + WX1) / 2, yb, (WZ0 + WZ1) / 2), WD)); Bk.append(B((WX1 - WX0, 0.05, 0.05), ((WX0 + WX1) / 2, yb, (WZ0 + WZ1) / 2), WD))
    Bk.append(R((WX0 - 0.2, hd - 0.08, WZ1 + 0.12), (WX1 + 0.2, hd - 0.08, WZ1 + 0.12), 0.012, CORD, 4))
    Bk.append(C(0.1, 0.2, (WX0 + 0.35, hd - 0.05, WZ0 + 0.12), JAR, 10)); Bk.append(ico('fl', 0.08, (WX0 + 0.35, hd - 0.05, WZ0 + 0.32), FLW))
    grp('WallBack', Bk)
    # curtain on its string (left half drawn): separate for sway
    cu = B((0.55, 0.03, WZ1 - WZ0 + 0.1), (WX0 + 0.3, hd - 0.1, (WZ0 + WZ1) / 2 + 0.05), CUR); cu.name = 'Curtain'
    set_origin(cu, (WX0 + 0.3, hd - 0.1, WZ1 + 0.12))
    # left wall (-X) with the door opening y -1.6..-0.4
    DY0, DY1, DH = -1.7, -0.45, 2.6; xl = -hw - Tk / 2
    Lw = [uvbox(B((Tk, DY0 + hd, IH), (xl, (-hd + DY0) / 2, IH / 2), WP), 0.35), uvbox(B((Tk, DY1 - DY0, IH - DH), (xl, (DY0 + DY1) / 2, (DH + IH) / 2), WP), 0.35),
          uvbox(B((Tk, hd - DY1, IH), (xl, (DY1 + hd) / 2, IH / 2), WP), 0.35)]
    Lw += wains(DY0 + hd, (-hd + DY0) / 2, 'y', -hw) + wains(hd - DY1, (DY1 + hd) / 2, 'y', -hw)
    for sy in (DY0, DY1): Lw.append(B((Tk + 0.1, 0.1, DH), (xl, sy, DH / 2), WD))
    Lw.append(B((Tk + 0.1, DY1 - DY0 + 0.2, 0.12), (xl, (DY0 + DY1) / 2, DH + 0.06), WD))
    Lw.append(B((0.02, DY1 - DY0, DH), (xl - 0.35, (DY0 + DY1) / 2, DH / 2), pmat('NightPane', (0.05, 0.07, 0.12), 0.9)))
    grp('WallLeft', Lw)
    grp('WallRight', [uvbox(B((Tk, ID, IH), (hw + Tk / 2, 0, IH / 2), WP), 0.35)] + wains(ID, 0, 'y', hw))
    grp('WallFront', [uvbox(B((IW + 2 * Tk, Tk, IH), (0, -hd - Tk / 2, IH / 2), WP), 0.35)] + wains(IW, 0, 'x', -hd))
    dp = piv('Door', None, (-hw - 0.02, DY0 + 0.05, 0), size=0.3)   # three.js Door.rotation.y = -a swings it into the room
    own(grp('DoorLeaf', [uvbox(B((0.08, DY1 - DY0 - 0.1, DH - 0.05), (0, (DY1 - DY0 - 0.1) / 2, (DH - 0.05) / 2), WD), 0.6),
                         ico('knob', 0.05, (0.07, DY1 - DY0 - 0.28, 1.15), TIN)]), dp)
    # kitchen table + three mismatched chairs
    TX, TY, TZ = -0.7, 0.5, 1.05
    tb = [uvbox(B((1.9, 1.05, 0.08), (TX, TY, TZ - 0.04), WD), 0.8), B((2.0, 1.15, 0.02), (TX, TY, TZ + 0.005), CLOTH)]
    for sx in (-1, 1):
        for sy in (-1, 1): tb.append(B((0.09, 0.09, TZ - 0.08), (TX + sx * 0.82, TY + sy * 0.42, (TZ - 0.08) / 2), WD))
    tb.append(B((0.15, 0.15, 0.06), (TX + 0.82, TY - 0.42, 0.03), WD))       # the folded-paper shim under the wobbly leg
    for k, (dx, dy) in enumerate(((-0.5, -0.1), (0.35, 0.15), (0.0, 0.3))):  # tin plates, cups
        tb.append(C(0.18, 0.02, (TX + dx, TY + dy, TZ + 0.02), TIN, 16)); tb.append(C(0.06, 0.13, (TX + dx + 0.25, TY + dy - 0.1, TZ + 0.075), ENAM, 10))
    tb.append(blob('bread', 0.17, (TX + 0.6, TY - 0.25, TZ + 0.07), BREAD, (1.4, 0.8, 0.55), 10, 6))
    tb.append(C(0.07, 0.18, (TX - 0.1, TY + 0.0, TZ + 0.09), JAR, 10)); tb += [ico('wf', 0.05, (TX - 0.1 + 0.05 * math.cos(a), TY + 0.05 * math.sin(a), TZ + 0.27), FLW) for a in (0, 2.1, 4.2)]
    tb.append(R((TX - 0.1, TY, TZ + 0.1), (TX - 0.1, TY, TZ + 0.25), 0.008, LEAF, 4))
    grp('KitchenTable', tb)
    def chair(name, x, y, rz, m, back=True):
        P = [uvbox(B((0.62, 0.6, 0.07), (0, 0, 0.72), m), 0.8)]
        for sx in (-1, 1):
            for sy in (-1, 1): P.append(B((0.06, 0.06, 0.72), (sx * 0.26, sy * 0.25, 0.36), m))
        if back:
            for sx in (-1, 1): P.append(B((0.06, 0.06, 0.75), (sx * 0.26, 0.27, 1.1), m))
            P += [B((0.6, 0.05, 0.14), (0, 0.27, 1.4), m), B((0.6, 0.05, 0.08), (0, 0.27, 1.05), m)]
        o = grp(name, P); o.rotation_euler.z = rz; o.location = (x, y, 0); return o
    chair('Chair_0', TX - 0.4, TY - 0.95, PI + 0.05, WD)                         # front: backrest toward the camera (-Y), sitter faces the table
    chair('Chair_1', TX + 0.35, TY + 1.0, 0.1, DK)                               # behind the table, sitter faces the camera
    chair('Chair_2', TX - 1.4, TY + 0.1, -PI / 2 + 0.15, pmat('ChairPaint', (0.42, 0.50, 0.46), 0.7), back=False)   # stool-ish
    # counter along the right wall: curtain-front cabinet, basin, two-burner stove + kettle, shelf with jars and cans
    cx = hw - 0.4
    ct = [uvbox(B((0.75, 2.8, 0.08), (cx, 0.4, 1.05), WD), 0.8), B((0.02, 2.7, 0.95), (cx - 0.37, 0.4, 0.5), SINKC)]
    ct += [B((0.7, 0.06, 1.0), (cx, y, 0.5), DK) for y in (-0.95, 1.75)]
    ct.append(lth('basin', [(0.0, 0.0), (0.25, 0.0), (0.32, 0.16), (0.30, 0.16), (0.23, 0.02), (0.0, 0.02)], ENAM, 20, (cx, 1.1, 1.09)))
    ct.append(C(0.18, 0.35, (cx - 0.05, 1.75, 0.18), TIN, 12)); ct.append(R((cx - 0.05, 1.6, 0.35), (cx - 0.05, 1.9, 0.35), 0.01, TIN, 4))
    ct.append(B((0.7, 0.9, 0.18), (cx, -0.3, 1.18), STOVE)); ct += [C(0.13, 0.03, (cx, y, 1.28), STOVE, 14) for y in (-0.52, -0.08)]
    ct.append(lth('kettle', [(0.0, 0.0), (0.14, 0.0), (0.16, 0.08), (0.14, 0.2), (0.06, 0.26), (0.0, 0.27)], ENAM, 18, (cx, -0.52, 1.3)))
    ct.append(R((cx - 0.12, -0.52, 1.4), (cx - 0.25, -0.52, 1.5), 0.02, ENAM, 6))
    ct.append(C(0.03, 0.7, (cx + 0.2, -0.3, 1.6), STOVE, 6))      # gas pipe to the wall
    ct.append(uvbox(B((0.4, 2.4, 0.05), (hw - 0.2, 0.5, 2.25), WD), 0.8))
    for k in range(9):
        y = -0.5 + k * 0.26; m = JAR if k % 3 else TIN
        ct.append(C(0.08, r.uniform(0.15, 0.3), (hw - 0.22, y, 2.35), m, 10))
    for k in range(4): ct.append(B((0.04, 0.04, 0.3), (hw - 0.1, -0.9 + k * 0.25, 2.0), DK))    # hooks
    ct += [C(0.12, 0.03, (hw - 0.14, -0.9 + k * 0.25, 1.82), TIN, 12, (0, PI / 2, 0)) for k in range(3)]
    grp('Counter', ct)
    # Mia's cot in the back-left corner, with a teddy; her drawings taped on the wall above
    bx_, by_ = -hw + 0.55, hd - 1.2
    cot = [uvbox(B((0.95, 2.0, 0.08), (bx_, by_, 0.5), WD), 0.8), B((0.85, 1.9, 0.18), (bx_, by_, 0.63), PIL)]
    cot += [B((0.07, 0.07, 0.55), (bx_ + sx * 0.42, by_ + sy * 0.95, 0.27), WD) for sx in (-1, 1) for sy in (-1, 1)]
    bl = uvbox(B((0.92, 1.3, 0.1), (bx_, by_ - 0.3, 0.76), BLANK, 0.04, 2), 1.0); cot.append(bl)
    cot.append(blob('pillow', 0.3, (bx_, by_ + 0.7, 0.8), PIL, (1.2, 0.7, 0.35), 10, 6))
    cot += [blob('bear', 0.14, (bx_ + 0.15, by_ + 0.45, 0.92), BEAR, (1, 0.8, 1.1), 10, 6), ico('bh', 0.1, (bx_ + 0.15, by_ + 0.43, 1.1), BEAR, sub=2),
            ico('be1', 0.04, (bx_ + 0.07, by_ + 0.43, 1.19), BEAR), ico('be2', 0.04, (bx_ + 0.23, by_ + 0.43, 1.19), BEAR)]
    grp('MiaCot', cot)
    dr = []
    for k, (y, z, a) in enumerate(((by_ - 0.2, 1.75, 0.05), (by_ + 0.6, 1.9, -0.08))):
        d = decal(f'drw{k}', rect(0.42, 0.55), PAPER[k], (0, 0, 0)); d.matrix_world = Matrix.Translation((-hw + 0.012, y, z)) @ Matrix.Rotation(-PI / 2, 4, 'Z') @ Matrix.Rotation(a, 4, 'Y'); dr.append(d)
    grp('Drawings', dr)
    # bare bulb on a cord over the table + bucket, broom, a calendar-less nail with a coat
    bulb = [R((TX, TY, IH), (TX, TY, IH - 0.9), 0.012, CORD, 4), C(0.05, 0.1, (TX, TY, IH - 0.92), TIN, 10), ico('bulb', 0.09, (TX, TY, IH - 1.03), LG, sub=2)]
    grp('BulbCord', bulb)
    emp('Bulb', (TX, TY, IH - 1.03), size=0.2)
    misc = [lth('bucket', [(0.0, 0.0), (0.17, 0.0), (0.21, 0.36), (0.19, 0.36), (0.15, 0.02), (0.0, 0.02)], TIN, 16, (hw - 0.5, -1.7, 0.0)),
            R((hw - 0.3, -2.3, 0.0), (hw - 0.15, -2.4, 1.7), 0.025, WD, 6), blob('brm', 0.16, (hw - 0.3, -2.3, 0.15), pmat('Straw', (0.75, 0.62, 0.35), 0.9), (1.2, 0.5, 1.4), 8, 5),
            B((0.06, 0.06, 0.06), (-hw + 0.03, -2.2, 2.05), DK), blob('coat', 0.3, (-hw + 0.17, -2.2, 1.6), pmat('CoatGrey', (0.38, 0.38, 0.4), 0.95), (0.45, 0.8, 1.3), 10, 6)]
    grp('Misc', misc)
    emp('WindowView', ((WX0 + WX1) / 2, hd + 0.4, (WZ0 + WZ1) / 2), size=0.3)
    emp('WindowInside', ((WX0 + WX1) / 2, hd - 0.8, 0), size=0.3)
    emp('SeatFront', (TX - 0.4, TY - 0.95, 0), size=0.3); emp('SeatBack', (TX + 0.35, TY + 1.0, 0), size=0.3)
    emp('CotSpot', (bx_, by_, 0.75), size=0.3)
    done('gt_home_int')

# ======================================================================
if __name__ == '__main__':
    want = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    jobs = {'gate': build_wall_gate, 'seg': build_wall_seg, 'booth': build_booth, 'lane': build_lane, 'heap': build_heap,
            'peel': build_peel, 'home': build_home}
    for k in (want or jobs.keys()): jobs[k]()
    print('tris', STATS)
