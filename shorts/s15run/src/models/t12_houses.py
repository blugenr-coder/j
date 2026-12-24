# s12 "The Fog Below": the TREE-HOUSE CABINS (houses part, docs/MODELS_12.md 2.3) -> assets/t12_home.glb,
# assets/t12_cabin_a.glb, t12_cabin_b.glb, t12_cabin_c.glb.
#   t12_home    the family's tree house: a log cabin with a front cross-gable (round attic window), a red shingle roof with
#               real stepped shingle courses, rafter tails, log-end corners, shuttered windows with curtains + flower boxes,
#               a hooded door with two lanterns, a stone chimney (W), a rope pulley + bucket on a beam out of the E gable,
#               two knee braces from the back wall into the trunk.
#   t12_cabin_a an A-frame (green roof, big gable window wall, a little balcony)
#   t12_cabin_b a tall two-storey board cabin with a balcony on brackets (blue roof)
#   t12_cabin_c a wide low log cabin with a shed-roof porch on posts and a lean-to (moss roof)
# Built with the lake house kit (src/models/houses.py helpers: window, door_leaf, door_surround, lamp, railing, gable,
# textures) in HOUSE UNITS; the JS places them at scale 1.2 (door 1.56 x 2.88: Dad is 2.70).
# Contract (Blender Z-up, front = -Y -> +Z in three): origin = floor centre at deck level; separate named nodes so the falling
# rig can move them: Body, Roof, Chimney, Stoop, Pulley, Braces (home) / Body, Roof, Extra (cabins). Glass 'Window' (the
# engine's night glow), lamp glass 'LampGlass'.
# Run: python3 src/models/t12_houses.py [-- home a b c]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from houses import *          # kit helpers + the lake house parts and textures (nothing is built on import)
from mathutils import Vector, Matrix
import houses as _houses

# ------------------------------------------------------------------ fit pass (docs/MODELS_12.md 11): t12-only overrides of two
# lake-kit parts (the lake's own GLBs are not rebuilt from here)
def railing(x0, x1, M, h=0.95, sp=0.2):
    """The lake railing, but the balusters stand ON the deck (z 0): the lake one starts them at z 0.12, so every balcony rail
    floated 0.1 over its floor."""
    L = x1 - x0; xc = (x0 + x1) / 2
    P = [bx((L, 0.14, 0.08), (xc, 0, h), M.trim, 0.015), bx((L, 0.1, 0.07), (xc, 0, 0.12), M.trim)]
    n = max(1, int(L / sp))
    for i in range(n):
        x = x0 + (i + 0.5) * L / n; P.append(bx((0.055, 0.055, h - 0.02), (x, 0, (h - 0.02) / 2), M.trim))
    return join(P, 'rail')

_flowerbox0 = _houses.flowerbox
def _flowerbox(w, M, z):
    """The lake flower box with the same random draws, but each flower sits ON its leaf ball (the lake one could leave a
    flower 0.05 over the leaves)."""
    P = _flowerbox0(w, M, z); n = max(3, int(w / 0.24))
    for i in range(n):
        lf, fl = P[2 + 2 * i], P[3 + 2 * i]; lc, fc = Vector(lf.location), Vector(fl.location)
        rl = max(lf.dimensions) / 2; v = fc - lc; dmax = 0.8 * (rl + 0.075)
        if v.length > dmax: fl.location = lc + v.normalized() * dmax
    return P
_houses.flowerbox = _flowerbox

# ------------------------------------------------------------------ extra textures
def log_tex(base, seed, n=256, logs=8, chink=(0.86, 0.8, 0.68)):
    """Horizontal round logs with light chinking between them (v = up)."""
    rng = np.random.default_rng(seed); base = np.array(base)
    v = (np.arange(n)[:, None] + 0.5) / n; t = (v * logs) % 1.0; b = np.floor(v * logs).astype(int)
    prof = 0.62 + 0.5 * np.sin(np.pi * np.clip((t - 0.09) / 0.82, 0, 1)) ** 0.6     # round log: dark top/bottom, lit middle
    tone = rng.uniform(0.86, 1.12, logs)[b]
    grain = pn(n, n, 60, 3, seed + 1) * 0.05 + pn(n, n, 8, 8, seed + 2) * 0.04
    rgb = base[None, None] * (prof * tone * (1 + grain))[..., None]
    rgb = np.broadcast_to(rgb, (n, n, 3)).copy()
    ch = (t < 0.09)[..., 0] if t.ndim == 3 else (t < 0.09)
    ch = np.broadcast_to(ch, (n, n))
    rgb[ch] = np.array(chink) * (0.9 + 0.06 * pn(n, n, 50, 50, seed + 3))[ch][:, None]
    # knots
    for _ in range(6):
        cy, cx = rng.integers(0, n, 2); rr = rng.uniform(2.5, 4.5)
        yy, xx = np.mgrid[0:n, 0:n]; d = np.sqrt(((xx - cx + n / 2) % n - n / 2) ** 2 + (((yy - cy + n / 2) % n - n / 2) * 1.6) ** 2)
        rgb *= np.where(d < rr, 0.62, np.where(d < rr * 1.8, 0.88, 1.0))[..., None]
    return rgb

def board_tex(base, seed, n=256, boards=6):
    """Vertical board-and-batten (u = across)."""
    rng = np.random.default_rng(seed); base = np.array(base)
    u = (np.arange(n)[None, :] + 0.5) / n; t = (u * boards) % 1.0; b = np.floor(u * boards).astype(int)
    s = rng.uniform(0.88, 1.1, boards)[b] * (1 + pn(n, n, 3, 50, seed + 1) * 0.05)
    s = np.where(t < 0.1, s * 1.12, s); s = np.where((t > 0.1) & (t < 0.14), s * 0.6, s)     # batten + its shadow
    s = np.where(t > 0.96, s * 0.7, s)
    return base[None, None] * np.broadcast_to(s, (n, n))[..., None]

def endgrain_tex(base, seed, n=128):
    yy, xx = (np.mgrid[0:n, 0:n] + 0.5) / n - 0.5; r = np.sqrt(xx ** 2 + yy ** 2)
    rings = 0.9 + 0.1 * np.sin(r * 90 + pn(n, n, 6, 6, seed) * 1.5)
    s = np.where(r > 0.43, 0.55, rings * (1.05 - 0.4 * r))
    return np.array(base)[None, None] * s[..., None]

# ------------------------------------------------------------------ geometry helpers
def beam(p0, p1, w, h, m, bev=0.03, up=(0, 0, 1)):
    """A bevelled box from p0 to p1 (w across, h 'up')."""
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    o = bx((w, L, h), (0, 0, 0), m, bev)
    y = d.normalized(); x = y.cross(Vector(up)); x = x.normalized() if x.length > 1e-4 else Vector((1, 0, 0)); z = x.cross(y)
    R = Matrix((x, y, z)).transposed().to_4x4()
    o.matrix_world = Matrix.Translation((p0 + p1) / 2) @ R; apply(o); return o

def rod(p0, p1, r, m, verts=8):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(0, 0, 0))
    o = bpy.context.object; o.data.materials.append(m)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    o.matrix_world = Matrix.Translation((p0 + p1) / 2) @ q.to_matrix().to_4x4(); apply(o)
    bpy.ops.object.shade_smooth(); return o

def roof(hw, hd, ze, rise, M, o=0.55, ox=0.5, t=0.18, wallmat=None, ws=0.5, ends=True, tails=True):
    """gable() (ridge along X over |x|<=hw, |y|<=hd) + stepped shingle courses + rafter tails + purlin ends."""
    a = math.atan2(rise, hd); ta = math.tan(a); L = 2 * hw + 2 * ox
    P = gable(hw, hd, ze, rise, M, o=o, ox=ox, t=t, wallmat=wallmat, ws=ws, ends=ends)
    Ls = (hd + o) / math.cos(a) + 0.14
    for side in (0, 1):
        parts = []; c = 0.34; n = int((Ls - 0.1) / c); dl = 0.17
        for i in range(n):        # course i: a thin board, lower edge lifted (saw-tooth profile = real shingle steps)
            y0 = i * c - 0.02
            s = tb((L - 0.04, c + 0.06, 0.05), (0, y0 + (c + 0.06) / 2, t + 0.04), M.roof, 1 / 2.0)
            s.matrix_world = Matrix.Translation((0, y0, t + 0.01)) @ Matrix.Rotation(-math.atan2(0.07, c), 4, 'X') @ Matrix.Translation((0, -y0, -t - 0.01)) @ s.matrix_world
            apply(s); parts.append(s)
        if tails:
            k = int(L / 0.62)
            for j in range(k + 1):
                x = -L / 2 + 0.12 + j * (L - 0.24) / k
                parts.append(bx((0.13, o + 0.05, 0.17), (x, (o + 0.05) / 2 + 0.05, -0.08), M.timber, 0.02))
        g = join(parts, 'courses')
        g.matrix_world = Matrix.Translation((0, -hd - o, ze - o * ta)) @ Matrix.Rotation(a, 4, 'X') @ g.matrix_world; apply(g)
        if side: g.matrix_world = Matrix.Rotation(PI, 4, 'Z') @ g.matrix_world; apply(g)
        P.append(g)
    # ridge cap: a heavier rounded beam
    zr = ze + rise + t / math.cos(a)
    P.append(bx((L + 0.14, 0.42, 0.2), (0, 0, zr + 0.04), M.ridge, 0.06))
    # purlins poking out of the gable ends
    for sx in (-1, 1):
        for f in (0.35, 0.72):
            yy = hd * (1 - f); zz = ze + rise * f - 0.18
            for sy in (-1, 1): P.append(bx((ox + 0.25, 0.18, 0.2), (sx * (hw + (ox + 0.25) / 2 - 0.1), sy * yy, zz), M.timber, 0.03))
    return P

def corner_logs(x0, x1, y0, y1, z0, z1, M, r=0.17, spacing=0.36, ext=0.34):
    """Log-cabin corners: stacked log ends crossing at the 4 corners, alternating direction."""
    P = []; n = int((z1 - z0) / spacing)
    for cx in (x0, x1):
        for cy in (y0, y1):
            sx = 1 if cx > 0 else -1; sy = 1 if cy > 0 else -1
            for i in range(n):
                z = z0 + (i + 0.5) * spacing
                if i % 2 == 0: o = rod((cx - sx * 0.25, cy, z), (cx + sx * ext, cy, z), r, M.logend, 10)
                else: o = rod((cx, cy - sy * 0.25, z), (cx, cy + sy * ext, z), r, M.logend, 10)
                P.append(o)
    return P

def round_window(r, M, ring=0.12):
    """A round window in a wall (local: wall plane y=0, outward -Y, centre at origin)."""
    P = [cyl('rw', r, 0.06, (0, 0.0, 0), M.glass, 20, rot=(PI / 2, 0, 0))]
    P.append(lathe_ring(r, r + ring, 0.14, M.trim))
    P.append(bx((2 * r, 0.06, 0.05), (0, -0.04, 0), M.trim)); P.append(bx((0.05, 0.06, 2 * r), (0, -0.04, 0), M.trim))
    return join(P, 'rwin')

def lathe_ring(r0, r1, d, m, segs=24):
    """A flat ring (washer) of depth d in the XZ plane, front at y = -d."""
    me = bpy.data.meshes.new('ring'); bm = bmesh.new(); V = []
    for (r, y) in ((r0, 0), (r1, 0), (r1, -d), (r0, -d)):
        V.append([bm.verts.new((r * math.cos(2 * PI * i / segs), y, r * math.sin(2 * PI * i / segs))) for i in range(segs)])
    for a_, b_ in zip(V, V[1:] + V[:1]):
        for i in range(segs):
            j = (i + 1) % segs; bm.faces.new((a_[i], a_[j], b_[j], b_[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('ring', me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

def stone_chimney(x, y, z0, z1, M, sx=1.1, sy=1.0, seed=7):
    """Fieldstone chimney: courses of 2-3 irregular bevelled stones (random widths / heights / depth, 4 tones) over a dark
    mortar core, a narrower stack above the eaves, a stone cap with two clay pots."""
    P = []; z = z0; rng = np.random.default_rng(seed)
    while z < z1 - 0.05:
        h = min(0.3 + 0.2 * rng.random(), z1 - z); top = z > z1 - 2.4
        w = sx - (0.24 if top else 0); d = sy - (0.2 if top else 0)
        k = int(rng.integers(2, 4)); cuts = np.sort(rng.uniform(0.25, 0.75, k - 1)) if k > 2 else np.array([rng.uniform(0.3, 0.7)])
        edges = np.concatenate([[0], cuts, [1]]) * w - w / 2
        for a_, b_ in zip(edges, edges[1:]):
            m = M.stones[int(rng.integers(0, len(M.stones)))]; dd = d + rng.uniform(-0.02, 0.07); hh = h - 0.05 - 0.04 * rng.random()
            P.append(bx((b_ - a_ - 0.05, dd, hh), (x + (a_ + b_) / 2, y + rng.uniform(-0.02, 0.02), z + h / 2), m, 0.06))
        P.append(bx((w - 0.08, d - 0.08, h + 0.01), (x, y, z + h / 2), M.mortar))
        z += h
    P.append(bx((sx - 0.04, sy + 0.04, 0.2), (x, y, z1 + 0.08), M.cap, 0.04))
    P.append(bx((sx - 0.24, sy - 0.16, 0.12), (x, y, z1 + 0.22), M.cap, 0.03))
    for k in (-1, 1): P.append(cyl('pot', 0.12, 0.38, (x + k * 0.2, y, z1 + 0.45), M.pot, verts=10))
    return P

def bucket(loc, M, r=0.32, h=0.5):
    x, y, z = loc
    P = [lathe('bk', [(0.0, 0.0), (r * 0.82, 0.0), (r, h), (r * 0.9, h), (r * 0.74, 0.06), (0.0, 0.06)], M.bucket, 16, (x, y, z))]
    for zz in (0.12, h - 0.08): P.append(lathe('band', [(r * (0.84 + 0.16 * zz / h) + 0.015, zz - 0.035), (r * (0.84 + 0.16 * zz / h) + 0.015, zz + 0.035)], M.metal, 16, (x, y, z)))
    P.append(rod((x - r, y, z + h), (x, y, z + h + 0.38), 0.025, M.metal, 6)); P.append(rod((x + r, y, z + h), (x, y, z + h + 0.38), 0.025, M.metal, 6))
    return P

def pulley(tip, zbot, M):
    """A pulley wheel at tip (axis Y) with a rope down to a bucket at zbot, plus the tail rope."""
    x, y, z = tip; P = []
    P.append(cyl('wheel', 0.24, 0.12, (x, y, z - 0.3), M.timber, 14, rot=(PI / 2, 0, 0)))
    P.append(cyl('hub', 0.08, 0.2, (x, y, z - 0.3), M.metal, 8, rot=(PI / 2, 0, 0)))
    for sy in (-1, 1): P.append(bx((0.5, 0.04, 0.62), (x, y + sy * 0.09, z - 0.2), M.metal, 0.01))
    P.append(rod((x + 0.24, y, z - 0.3), (x + 0.24, y, zbot + 0.88), 0.035, M.rope, 6))       # bucket side
    P.append(rod((x - 0.24, y, z - 0.3), (x - 0.24, y, zbot + 1.6), 0.035, M.rope, 6))        # tail rope
    P.append(ico(0.07, (x - 0.24, y, zbot + 1.58), M.rope, 1))
    P += bucket((x + 0.24, y, zbot), M)
    return P

def loft_door(w, h, M):
    """A plank hay-loft door with a frame and a Z-brace (local wall frame: y=0 wall, outward -Y, bottom at z=0)."""
    P = [tb((w, 0.08, h), (0, -0.04, h / 2), M.loft, 1 / 1.2, 0.01)]
    for sx in (-1, 1): P.append(bx((0.12, 0.14, h + 0.12), (sx * (w / 2 + 0.06), -0.07, h / 2), M.trim, 0.015))
    P.append(bx((w + 0.36, 0.16, 0.12), (0, -0.08, h + 0.1), M.trim, 0.015)); P.append(bx((w + 0.3, 0.22, 0.08), (0, -0.11, -0.04), M.trim, 0.015))
    for zz in (0.18, h - 0.18): P.append(bx((w - 0.1, 0.05, 0.12), (0, -0.1, zz), M.timber, 0.01))
    P.append(beam((-w / 2 + 0.12, -0.1, 0.22), (w / 2 - 0.12, -0.1, h - 0.22), 0.1, 0.05, M.timber, 0.01, up=(0, -1, 0)))
    for zz in (0.25, h - 0.25): P.append(bx((0.3, 0.04, 0.06), (w / 2 - 0.2, -0.13, zz), M.metal))
    return join(P, 'loft')

def bulb_string(a, b, sag, M, step=0.5):
    """A sagging rope with warm bulbs hanging on short drops."""
    a, b = Vector(a), Vector(b); n = max(2, int((b - a).length / step)); P = []
    pts = [a.lerp(b, i / n) - Vector((0, 0, sag * 4 * (i / n) * (1 - i / n))) for i in range(n + 1)]
    for p0, p1 in zip(pts, pts[1:]): P.append(rod(p0, p1, 0.022, M.rope, 5))
    for p in pts[1:-1]:
        P.append(rod(p, p - Vector((0, 0, 0.12)), 0.014, M.metal, 4))
        P.append(cyl('bcap', 0.06, 0.07, (p.x, p.y, p.z - 0.15), M.metal, 6))
        P.append(ico(0.11, (p.x, p.y, p.z - 0.27), M.lampglass, 2))
    return P

def knee(p_wall, p_trunk, M, w=0.32):
    """A heavy timber knee brace with an iron strap at each end."""
    P = [beam(p_wall, p_trunk, w, w, M.timber, 0.04)]
    for p in (p_wall,):
        P.append(bx((w + 0.08, 0.06, w + 0.3), (p[0], p[1] - 0.02, p[2]), M.metal, 0.01))
    return P

def stoop(w, d, y0, M, h=0.3):
    """A plank landing in front of the door + one step, local front = -Y from wall plane y0."""
    P = [tb((w, d, h), (0, y0 - d / 2, h / 2), M.deck, 1 / 1.2, 0.02)]
    P.append(bx((w + 0.08, 0.1, 0.08), (0, y0 - d + 0.02, h - 0.02), M.timber, 0.01))
    return P

def mats(pal, seed):
    M = materials(pal, 'siding', seed)
    if pal.get('logs'):
        M.wall = tmat('Wall', log_tex(pal['wall'], seed), 0.85); M.ws = 1 / 2.9          # 8 logs per 2.9 u = 0.36 / log
    else:
        M.wall = tmat('Wall', board_tex(pal['wall'], seed), 0.8); M.ws = 1 / 1.8
    M.gable = tmat('GableBoards', board_tex(pal.get('gable', pal['wall']), seed + 1), 0.8)
    M.loft = tmat('LoftDoor', board_tex(pal.get('loft', pal['shutter']), seed + 4, boards=5), 0.8)
    M.roof = tmat('Roof', shingle_tex(pal['roof'], seed + 7), 0.9)
    M.ridge = mat('RidgeCap', tuple(c * 0.75 for c in pal['roof']), 0.8)
    M.timber = mat('Timber', pal.get('timber', (0.33, 0.22, 0.14)), 0.85)
    M.logend = tmat('LogEnd', endgrain_tex(pal.get('end', (0.78, 0.6, 0.4)), seed + 2), 0.85)
    M.rope = mat('Rope', (0.74, 0.62, 0.42), 0.95)
    M.bucket = tmat('BucketWood', plank_tex((0.62, 0.44, 0.26), seed + 5, planks=8).transpose(1, 0, 2), 0.8)
    # (linear colour factors: sRGB ~ x ** (1 / 2.2); fieldstone browns + greys over a near-black mortar)
    M.stones = [mat('StoneA', (0.2, 0.14, 0.095), 0.95), mat('StoneB', (0.15, 0.135, 0.125), 0.95), mat('StoneC', (0.27, 0.19, 0.12), 0.95),
                mat('StoneD', (0.17, 0.14, 0.1), 0.95), mat('StoneE', (0.33, 0.26, 0.18), 0.95)]
    M.mortar = mat('Mortar', (0.05, 0.045, 0.04), 1.0)
    M.mat = mat('Doormat', (0.55, 0.22, 0.16), 1.0)
    return M

def node(P, name):
    o = join(P, name); return o

def done(name):
    export(name)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print(name, 'tris', tris, 'objects', [o.name for o in bpy.data.objects if o.type == 'MESH'])

# wall-mounting (local window frames: wall surface y=0, outward -Y)
def on_front(o, x, z, yf): return put(o, (x, yf, z), 0)
def on_side(o, xs, y, z, xw): return put(o, (xs * xw, y, z), xs * PI / 2)
def on_back(o, x, z, yb): return put(o, (x, yb, z), PI)

# ================================================================== THE FAMILY'S TREE HOUSE
def home():
    reset(); RNG.__init__(np.random.PCG64(12))
    M = mats(dict(logs=True, wall=(0.7, 0.47, 0.28), gable=(0.5, 0.36, 0.25), trim=(0.94, 0.88, 0.74), shutter=(0.22, 0.42, 0.3),
                  door=(0.2, 0.4, 0.55), roof=(0.66, 0.27, 0.2), fbox=(0.22, 0.42, 0.3), fa=(0.92, 0.2, 0.25),
                  curtain=(0.97, 0.9, 0.72), deck=(0.6, 0.46, 0.32), timber=(0.36, 0.24, 0.15)), 120)
    HW, HD, PF, ZE, RISE = 4.25, 2.25, 0.3, 3.55, 2.6
    YF, YB = -HD, HD
    body = []
    # sill beam + log walls + corner log ends + a frieze log under the eaves
    body.append(bx((2 * HW + 0.3, 2 * HD + 0.3, PF), (0, 0, PF / 2), M.timber, 0.05))
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, 0, (ZE + PF) / 2), M.wall, M.ws))
    body += corner_logs(-HW, HW, -HD, HD, PF, ZE, M)
    # front cross-gable (a wall dormer over the door): its gable triangle in the front wall plane
    CW, CR = 1.75, 1.55
    g = prism([(-CW, ZE - 0.05), (CW, ZE - 0.05), (0, ZE + CR)], YF, YF + 2.0, M.gable, 1 / 1.8)   # (y,z) pts along X: rotate
    g.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ g.matrix_world; apply(g)                  # -> triangle facing -Y
    body.append(g)
    body.append(on_front(round_window(0.48, M), 0, ZE + 0.62, YF - 0.0))
    # windows: front pair with shutters + flower boxes, sides, back
    for x in (-2.7, 2.7): body.append(on_front(window(1.1, 1.45, M, flower=True), x, 1.05, YF))
    body.append(on_side(window(1.0, 1.3, M, shutters=False, flower=True, cols=2), 1, 0.2, 1.2, HW))
    body.append(on_side(window(0.8, 1.0, M, shutters=False, cols=2), -1, -1.4, 1.45, HW))
    for x in (-2.2, 2.2): body.append(on_back(window(1.0, 1.2, M, shutters=False, cols=2), x, 1.35, YB))
    # door + surround
    body.append(on_front(door_leaf(M), 0, PF, YF))
    body.append(on_front(door_surround(M, transom=False, head=False, pilaster=0.16), 0, PF, YF))
    body.append(bx((1.2, 0.5, 0.02), (0, YF - 0.36, PF + 0.01), M.mat))                # doormat on the stoop
    # side gable boards (the gable ends of the main roof are in roof(), wallmat = boards)
    # ROOF (its own node so the fall rig can throw it)
    R = roof(HW, HD, ZE, RISE, M, o=0.6, ox=0.55, wallmat=M.gable, ws=1 / 1.8)
    # the cross-gable's own little roof, ridge along Y, from the front eave back into the main roof
    cg = gable(1.25, CW, ZE, CR, M, o=0.38, ox=0.0, t=0.16, ends=False, soffit=False)      # ridge along X over |y|<=CW -> rotate 90
    cgo = join(cg, 'cg'); cgo.matrix_world = Matrix.Translation((0, YF + 0.75, 0)) @ Matrix.Rotation(PI / 2, 4, 'Z') @ cgo.matrix_world; apply(cgo)
    R.append(cgo)
    R.append(bx((0.16, 0.16, 0.5), (0, YF - 0.42, ZE + CR + 0.05), M.timber, 0.02))       # finial
    # STOOP: plank landing, a door hood on carved brackets, two lanterns
    S = stoop(2.3, 0.62, YF, M, PF)
    hz = PF + 2.66
    hood = gable(0.42, 1.0, hz, 0.42, M, o=0.1, ox=0.06, t=0.12, wallmat=M.gable, ws=1 / 1.8, soffit=False)
    S.append(put(join(hood), (0, YF - 0.42, 0), -PI / 2))
    S.append(bx((2.0, 0.86, 0.05), (0, YF - 0.43, hz - 0.02), M.timber))
    for sx in (-1, 1):       # timber knee brackets: a post on the wall + a diagonal
        S.append(bx((0.13, 0.13, 0.95), (sx * 0.92, YF - 0.07, hz - 0.5), M.timber, 0.02))
        S.append(beam((sx * 0.92, YF - 0.08, hz - 0.62), (sx * 0.92, YF - 0.76, hz - 0.08), 0.11, 0.11, M.timber, 0.02))
        S.append(bx((0.13, 0.84, 0.13), (sx * 0.92, YF - 0.42, hz - 0.08), M.timber, 0.02))
        S.append(put(lamp(M), (sx * 1.32, YF - 0.12, PF + 1.85)))
    # CHIMNEY (W side, stone, through the eave line)
    C = stone_chimney(-HW - 0.55, 0.45, 0.0, ZE + RISE + 0.9, M)
    C.append(bx((0.5, 0.25, 0.25), (-HW - 0.1, 0.45, ZE + 0.2), M.metal, 0.02))    # strap to the wall
    # PULLEY: a beam out of the E gable apex, wheel, rope down past the deck to a bucket
    zb = ZE + RISE - 0.55
    PU = [beam((HW - 0.6, 0, zb), (HW + 2.4, 0, zb), 0.24, 0.26, M.timber, 0.04)]
    PU.append(beam((HW + 0.05, 0, zb - 1.3), (HW + 1.2, 0, zb - 0.06), 0.16, 0.16, M.timber, 0.03))   # strut
    PU += pulley((HW + 2.15, 0, zb - 0.13), 1.05, M)
    # the hay-loft door under the pulley beam (E gable) + a rope cleat on the wall
    PU.append(on_side(loft_door(0.95, 1.2, M), 1, 0, ZE + 0.2, HW))
    PU.append(bx((0.1, 0.36, 0.08), (HW + 0.08, 0.75, 1.95), M.timber, 0.02)); PU.append(ico(0.11, (HW + 0.16, 0.75, 1.88), M.rope, 1))
    # LANTERN STRINGS under the front eave, either side of the cross-gable (warm bulbs, glow at night)
    for xa, xb in ((-HW - 0.2, -1.35), (1.35, HW + 0.2)): PU += bulb_string((xa, YF - 0.66, 2.74), (xb, YF - 0.66, 2.74), 0.22, M)
    # BRACES: two knee braces from the back wall top into the trunk (world trunk face ~1.5-2.1 hu behind the back wall)
    B = []
    for x in (-2.6, 2.6):
        B += knee((x, YB + 0.12, ZE - 0.25), (x * 0.8, YB + 2.6, ZE + 2.0), M)
        B += knee((x, YB + 0.12, PF + 0.45), (x * 0.8, YB + 2.6, PF + 0.2), M, 0.26)    # floor tie
    node(body, 'Body'); node(R, 'Roof'); node(S, 'Stoop'); node(C, 'Chimney'); node(PU, 'Pulley'); node(B, 'Braces')
    done('t12_home')

# ================================================================== NEIGHBOUR CABINS
def cabin_a():
    """A-frame: steep green roof almost to the floor, a glass gable wall, a little balcony at the gable."""
    reset(); RNG.__init__(np.random.PCG64(21))
    M = mats(dict(logs=False, wall=(0.82, 0.7, 0.52), gable=(0.8, 0.66, 0.46), trim=(0.95, 0.92, 0.84), shutter=(0.6, 0.2, 0.15),
                  door=(0.62, 0.18, 0.14), roof=(0.25, 0.45, 0.32), fbox=(0.6, 0.2, 0.15), fa=(0.95, 0.8, 0.25)), 210)
    HW, HD, PF, ZE, RISE = 3.0, 3.2, 0.3, 1.1, 5.2           # ridge along Y: gable faces front
    body = [bx((2 * HW + 0.3, 2 * HD + 0.3, PF), (0, 0, PF / 2), M.timber, 0.05)]
    body.append(tb((2 * HW - 0.1, 2 * HD, ZE - PF + 0.4), (0, 0, (ZE + PF + 0.4) / 2), M.wall, M.ws))
    # front + back gable walls (triangles), ridge along Y
    for yy, sg in ((-HD, 1), (HD, -1)):
        g = prism([(-HW, ZE - 0.02), (HW, ZE - 0.02), (0, ZE + RISE)], yy, yy + sg * 0.01, M.gable, 1 / 1.8)
        g.matrix_world = Matrix.Rotation(-PI / 2, 4, 'Z') @ g.matrix_world; apply(g); body.append(g)
    # lower wall of the gable under ZE (front/back)
    for yy in (-HD, HD): body.append(tb((2 * HW, 0.2, ZE + 0.05), (0, yy, (ZE + 0.05) / 2), M.gable, 1 / 1.8))
    body.append(on_front(door_leaf(M), 0, PF, -HD))
    body.append(on_front(door_surround(M, transom=False, head=True, pilaster=0.16), 0, PF, -HD))
    for x in (-1.75, 1.75): body.append(on_front(window(0.75, 1.3, M, shutters=False, cols=2, crown=False, flower=True), x, 0.9, -HD))
    body.append(on_front(window(1.6, 1.3, M, shutters=False, cols=4), 0, 3.6, -HD))     # loft window
    body.append(on_front(round_window(0.38, M), 0, 5.35, -HD))
    for x in (0,): body.append(on_back(window(1.2, 1.2, M, shutters=False, cols=2), x, 3.2, HD))
    R = roof(HD, HW, ZE, RISE, M, o=0.45, ox=0.5, ends=False)
    Ro = join(R, 'Roof'); Ro.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ Ro.matrix_world; apply(Ro)
    # a dormer-ish skylight box on the side slopes would clutter: instead a stove pipe
    X = [rod((1.4, 1.2, 3.0), (1.4, 1.2, ZE + RISE + 0.6), 0.14, M.metal, 10), cyl('cap', 0.24, 0.1, (1.4, 1.2, ZE + RISE + 0.65), M.metal, 10)]
    # balcony under the loft window on two brackets
    bz = 3.05
    X.append(tb((2.4, 0.9, 0.14), (0, -HD - 0.45, bz), M.deck, 1 / 1.2, 0.02))
    X.append(put(railing(-1.2, 1.2, M, h=0.8), (0, -HD - 0.88, bz + 0.07)))
    for sx in (-1, 1):
        X.append(put(railing(-0.43, 0.43, M, h=0.8), (sx * 1.15, -HD - 0.45, bz + 0.07), PI / 2))
        X.append(beam((sx * 1.0, -HD, bz - 1.0), (sx * 1.0, -HD - 0.85, bz - 0.06), 0.14, 0.14, M.timber, 0.02))
    X += stoop(1.9, 0.55, -HD, M, PF)
    X.append(put(lamp(M), (1.0, -HD + 0.01, PF + 1.85)))   # fit pass: back plate on the wall (was 0.12 off it)
    # fit pass: the bucket stands on the deck (floor level, z 0): at -1.2 (a lake-house drop over the water) it hung 1.4 u
    # through the tree deck the cabin stands on (rope 0.09 in the boards, bucket under them)
    X += pulley((HW + 0.9, -1.0, 2.9), 0.005, M)
    X.append(beam((HW - 0.6, -1.0, 3.02), (HW + 1.15, -1.0, 3.02), 0.2, 0.22, M.timber, 0.03))
    node(body, 'Body'); node(X, 'Extra')
    done('t12_cabin_a')

def cabin_b():
    """Tall two-storey board cabin, front gable, a wrap balcony on the upper floor."""
    reset(); RNG.__init__(np.random.PCG64(22))
    M = mats(dict(logs=False, wall=(0.55, 0.66, 0.74), gable=(0.93, 0.9, 0.82), trim=(0.96, 0.95, 0.9), shutter=(0.85, 0.62, 0.2),
                  door=(0.85, 0.55, 0.15), roof=(0.25, 0.32, 0.46), fbox=(0.96, 0.95, 0.9), fa=(0.95, 0.45, 0.55)), 220)
    HW, HD, PF, ZE, RISE = 2.9, 2.6, 0.3, 6.0, 2.4
    body = [bx((2 * HW + 0.3, 2 * HD + 0.3, PF), (0, 0, PF / 2), M.timber, 0.05)]
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, 0, (ZE + PF) / 2), M.wall, M.ws))
    for cx in (-HW, HW):
        for cy in (-HD, HD): body.append(bx((0.24, 0.24, ZE - PF), (cx, cy, (ZE + PF) / 2), M.trim, 0.02))
    body.append(bx((2 * HW + 0.12, 2 * HD + 0.12, 0.18), (0, 0, 3.1), M.trim, 0.02))
    body.append(on_front(door_leaf(M, glass=True), -0.9, PF, -HD))
    body.append(on_front(door_surround(M, transom=False, head=True, pilaster=0.16), -0.9, PF, -HD))
    body.append(on_front(window(1.0, 1.4, M, flower=True), 1.55, 1.1, -HD))
    body.append(on_front(door_leaf(M, glass=True), 0, 3.2, -HD))                        # balcony door
    for x in (-1.8, 1.8): body.append(on_front(window(0.8, 1.3, M, shutters=False, cols=2), x, 4.0, -HD))
    for xs in (-1, 1):
        body.append(on_side(window(0.9, 1.3, M), xs, 0.3, 1.2, HW)); body.append(on_side(window(0.9, 1.2, M), xs, 0.3, 4.2, HW))
    body.append(on_back(window(1.0, 1.3, M, shutters=False), 0, 1.2, HD))
    R = roof(HD, HW, ZE, RISE, M, o=0.55, ox=0.5, wallmat=M.gable, ws=1 / 1.8)
    Ro = join(R, 'Roof'); Ro.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ Ro.matrix_world; apply(Ro)
    X = [on_front(round_window(0.4, M), 0, ZE + 0.9, -HD)]
    # balcony on the upper floor, on 3 knee brackets
    bz = 3.18
    X.append(tb((2 * HW + 0.6, 1.2, 0.16), (0, -HD - 0.6, bz - 0.08), M.deck, 1 / 1.2, 0.02))
    X.append(put(railing(-HW - 0.3, HW + 0.3, M, h=0.85), (0, -HD - 1.15, bz)))
    # fit pass: the side rails run to the wall and touch the corner trim (they stopped 0.06 short of both, in the air)
    for sx in (-1, 1): X.append(put(railing(-0.55, 0.6, M, h=0.85), (sx * (HW + 0.2), -HD - 0.6, bz), PI / 2))
    for x in (-HW + 0.3, 0.9, HW - 0.3): X.append(beam((x, -HD, bz - 1.2), (x, -HD - 1.05, bz - 0.12), 0.16, 0.16, M.timber, 0.02))
    X += stoop(1.8, 0.55, -HD, M, PF)
    X.append(put(lamp(M), (0.2, -HD + 0.01, PF + 1.9)))   # fit pass: back plate on the wall (was 0.12 off it)
    X += stone_chimney(HW + 0.5, 1.2, 0.0, ZE + RISE + 0.5, M, 0.95, 0.85)
    node(body, 'Body'); node(X, 'Extra')
    done('t12_cabin_b')

def cabin_c():
    """Wide low log cabin with a shed-roof porch on posts, a lean-to on the side."""
    reset(); RNG.__init__(np.random.PCG64(23))
    M = mats(dict(logs=True, wall=(0.6, 0.42, 0.28), gable=(0.72, 0.58, 0.42), trim=(0.9, 0.84, 0.7), shutter=(0.5, 0.18, 0.16),
                  door=(0.32, 0.5, 0.32), roof=(0.36, 0.42, 0.28), fbox=(0.5, 0.18, 0.16), fa=(0.95, 0.85, 0.3)), 230)
    HW, HD, PF, ZE, RISE = 3.9, 2.0, 0.3, 3.2, 2.0
    body = [bx((2 * HW + 0.3, 2 * HD + 0.3, PF), (0, 0, PF / 2), M.timber, 0.05)]
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, 0, (ZE + PF) / 2), M.wall, M.ws))
    body += corner_logs(-HW, HW, -HD, HD, PF, ZE, M)
    body.append(on_front(door_leaf(M), 0.6, PF, -HD))
    body.append(on_front(door_surround(M, transom=False, head=False, pilaster=0.14), 0.6, PF, -HD))
    for x in (-2.1, 2.7): body.append(on_front(window(1.0, 1.3, M, flower=True), x, 1.0, -HD))
    for xs in (-1, 1): body.append(on_side(window(0.9, 1.1, M, shutters=False, cols=2), xs, 0.0, 1.3, HW))
    for x in (-2.0, 2.0): body.append(on_back(window(1.0, 1.1, M, shutters=False, cols=2), x, 1.3, HD))
    R = roof(HW, HD, ZE, RISE, M, o=0.5, ox=0.5, wallmat=M.gable, ws=1 / 1.8)
    for xs in (-1, 1): R.append(on_side(round_window(0.32, M), xs, 0, ZE + 0.75, HW))
    # porch: deck strip, 4 posts, beam, shed roof down from under the eave, railings
    X = []; pd = 1.6; zt = ZE - 0.25; zf = 2.55
    X.append(tb((2 * HW + 0.2, pd, PF), (0, -HD - pd / 2, PF / 2), M.deck, 1 / 1.2, 0.02))
    for x in (-HW, -1.0, 2.2, HW): X.append(bx((0.2, 0.2, zf - PF), (x, -HD - pd + 0.15, (zf + PF) / 2), M.timber, 0.03))
    X.append(bx((2 * HW + 0.3, 0.24, 0.24), (0, -HD - pd + 0.15, zf + 0.1), M.timber, 0.03))
    X += shed(-HW - 0.25, HW + 0.25, -HD, -HD - pd - 0.35, zt, zf + 0.12, M)
    for a_, b_ in ((-HW + 0.1, -1.1), (2.3, HW - 0.1)): X.append(put(railing(a_, b_, M, h=0.8), (0, -HD - pd + 0.15, PF)))
    X.append(put(lamp(M), (-0.35, -HD + 0.01, PF + 1.85)))   # fit pass: back plate on the wall (was 0.12 off it)
    X += stone_chimney(-HW - 0.5, 0.0, 0.0, ZE + RISE + 0.7, M, 1.0, 0.9)
    # lean-to woodshed on the E side, with a stack of log ends
    X.append(bx((1.3, 2.6, 0.2), (HW + 0.7, 0.4, 0.1), M.timber, 0.03))
    for y in (-0.8, 1.6): X.append(bx((0.16, 0.16, 1.9), (HW + 1.25, y, 1.05), M.timber, 0.02))
    lt = tb((1.6, 3.0, 0.14), (HW + 0.75, 0.4, 2.15), M.roof, 0.5); lt.rotation_euler = (0, math.radians(14), 0); apply(lt); X.append(lt)
    for i in range(4):
        for j in range(5):
            # fit pass: each log rests in the groove of the two below (layers 0.27 apart, was 0.36: every layer floated 0.08)
            X.append(rod((HW + 0.25, -0.6 + j * 0.42 + (i % 2) * 0.21, 0.355 + i * 0.27), (HW + 1.1, -0.6 + j * 0.42 + (i % 2) * 0.21, 0.355 + i * 0.27), 0.17, M.logend, 9))
    node(body, 'Body'); node(R, 'Roof'); node(X, 'Extra')
    done('t12_cabin_c')

if __name__ == '__main__':
    which = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['home', 'a', 'b', 'c']
    for k in which: (home if k == 'home' else globals()['cabin_' + k])()
