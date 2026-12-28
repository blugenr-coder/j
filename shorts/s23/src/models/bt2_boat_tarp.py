# The big blue tarp over Dad's new boat -> assets/bt2_boat_tarp.glb (lines 3, 14-15, 16-27)
# Heavy faded navy canvas (#3d5a80) tented over bt2_boat_new: down the hull sides to 0.15 above the water, over the
# cabin and the furled boom (ridge), stern and bow end flaps. Sun-bleached ridge, darker damp hems, welded panel seams,
# brass grommets, a few white paint smears low on the port side near the hidden name (the clue), folds and sags
# between 8 tie-down ropes (Tie_0..Tie_7, separate meshes so they can snap free).
# SAME ORIGIN AND AXES AS bt2_boat_new (waterline, bow +X, port = Blender +Y = three -Z): place both with the same
# position / rotation.
# Morph targets on the mesh 'Tarp' (all 0 at rest; the Tie_* ropes do not morph: hide them once it moves):
#   Lift      the PORT side panel swung up and out like an awning (a work tent; the story uses 0.6)
#   PullDown  the port side yanked down and tight (folds flattened, hem 0.1 lower)
#   Billow    wind under it: sides balloon, roof rises, hems lift
#   Peel      the front half curls up and back over the boom (from the bow)
#   Fly       the whole sheet up, away to starboard and crumpled (it leaves the boat)
#   FlapA / FlapB   two phases of a travelling flutter wave (drive with sin / cos for a moving flap)
# Run: cd /home/user/j/shorts/boat2 && python3 src/models/bt2_boat_tarp.py
from bt2hull import *
import bt2hull
from mathutils import kdtree

seed(7)
reset()
H, zd, zs, zk, w = bt2hull.new_boat_hull()
S = bt2hull.smoothstep
CA0, CA1, CW, CH = bt2hull.NB_CABIN
MX = bt2hull.NB_MAST_X; BL = bt2hull.NB_BOOM
zc2 = zd(0.55); BZ = zc2 + CH + 0.42
X0, X1 = H.P(0.0, 0.5).x - 0.1, H.P(0.985, zs(0.985)).x       # stern flap .. bow end
G = 0.06                                                      # gap to the hull
TIES = [-3.9, -2.85, -1.8, -0.7, 0.4, 1.45, 2.6, 3.55]
HEM = 0.15

def ridge_z(x):
    boom_end = MX - 0.12 - BL
    if x >= MX: return (BZ + 0.32) + (zs(1.0) + 0.25 - BZ - 0.32) * S(MX, X1, x)
    if x >= boom_end: return BZ + 0.32
    return BZ + 0.32 + (zs(0.0) + 0.62 - BZ - 0.32) * ((boom_end - x) / (boom_end - X0)) ** 1.2

def t_of(x): return H.y_at(x, 0.5)[1]

def profile(x, n_side=10, n_roof=14):
    """port half of the cross-section at x, from the hem up to the ridge: list of (y, z, region) region 0 side, 1 roof."""
    t = max(0.0, min(0.985, t_of(min(max(x, H.P(0, 0.5).x), X1))))
    zsh = zs(t); pts = []
    for k in range(n_side + 1):
        z = HEM + (zsh + 0.05 - HEM) * k / n_side
        y, _ = H.y_at(min(max(x, H.P(0, z).x + 0.01), H.P(0.985, z).x), min(z, zsh)); pts.append((y + G + 0.012 * (k == n_side), z, 0))
    ys = pts[-1][0]; edge = (ys + 0.04, zsh + 0.14)
    zr = ridge_z(x)
    sup = [edge]
    if CA0 - 0.25 < x < CA1 + 0.5: sup.append((CW + 0.14, zc2 + CH + 0.33))
    sup.append((0.0, zr))
    # upper convex chain from the edge to the ridge
    chain = [sup[0]]
    for p in sup[1:]:
        chain.append(p)
        while len(chain) >= 3:
            (ay, az), (by, bz), (cy, cz) = chain[-3], chain[-2], chain[-1]
            # keep b only if it is above the line a-c
            zline = az + (cz - az) * (ay - by) / (ay - cy)
            if bz < zline: chain.pop(-2)
            else: break
    # resample the roof chain
    seglen = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(chain, chain[1:])]; Ltot = sum(seglen)
    for k in range(1, n_roof + 1):
        s = Ltot * k / n_roof; i = 0
        while i < len(seglen) - 1 and s > seglen[i]: s -= seglen[i]; i += 1
        a, b = chain[i], chain[i + 1]; f = s / seglen[i] if seglen[i] else 0
        pts.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 1))
    return pts, zsh

NU = 72
xs = [X0 + (X1 - X0) * i / NU for i in range(NU + 1)]
prof = [profile(x) for x in xs]
NP = len(prof[0][0])                  # points per half profile (hem .. ridge)
NV = 2 * NP - 1                       # port hem .. ridge .. starboard hem
def sag_of(x, region, frac_roof):
    if region != 1: return 0.0
    k = max(i for i in range(len(TIES)) if TIES[i] <= x) if x >= TIES[0] else -1
    if k < 0: f = (x - X0) / (TIES[0] - X0)
    elif k == len(TIES) - 1: f = (x - TIES[-1]) / (X1 - TIES[-1])
    else: f = (x - TIES[k]) / (TIES[k + 1] - TIES[k])
    return 0.065 * math.sin(PI * f) * math.sin(PI * frac_roof)

base = []; outn = []; meta = []      # per vertex: (x, y, z), outward (ny, nz), (i, j, side, region, frac)
for i, x in enumerate(xs):
    pts, zsh = prof[i]
    full = [(y, z, r, k) for k, (y, z, r) in enumerate(pts)] + [(-y, z, r, k) for k, (y, z, r) in reversed(list(enumerate(pts[:-1])))]
    for j, (y, z, r, k) in enumerate(full):
        side = 1 if j < NP - 1 else (-1 if j > NP - 1 else 0)
        nroof = sum(1 for p in pts if p[2] == 1); kr = k - (NP - nroof - 1)
        frac = max(0, kr) / nroof if r == 1 else 0.0
        # folds on the sides (vertical, deeper toward the hem) and sags on the roof between the ties
        hz = min(1.0, max(0.0, (z - HEM) / max(zsh - HEM, 0.1)))
        fold = 0.045 * (0.5 + 0.5 * math.sin(x * 5.1 + 1.7 * math.sin(x * 1.3) + (0 if side >= 0 else 2.0))) * (1 - hz) ** 1.4 if r == 0 else 0.0
        fold += 0.03 * (1 - hz) ** 6 if r == 0 else 0.0          # the hem stands off a little
        y2 = y + (fold if side >= 0 else -fold)
        z2 = z - sag_of(x, r, frac)
        base.append(Vector((x, y2, z2))); meta.append((i, j, side, r, frac, hz))
# outward normals in the (y, z) plane from the neighbouring profile points
def V(i, j): return base[i * NV + j]
for i in range(NU + 1):
    for j in range(NV):
        a = V(i, max(j - 1, 0)); b = V(i, min(j + 1, NV - 1)); ty, tz = b.y - a.y, b.z - a.z
        n = Vector((0, tz, -ty)).normalized()     # rotate the tangent (port hem -> ridge -> stbd hem) outward
        outn.append(n)
F = []; UV = []
for i in range(NU):
    for j in range(NV - 1):
        a = i * NV + j; F.append((a, a + NV, a + NV + 1, a + 1))
uvs = [((base[k].x - X0) / (X1 - X0), (k % NV) / (NV - 1)) for k in range(len(base))]

# ------------------------------------------------------------------ end flaps (stern and bow): fill the end profile
def end_flap(i, bulge):
    ring = [base[i * NV + j] for j in range(NV)]; nr = 7; vs = []; fs = []; uv = []; anchors = []
    for r in range(nr + 1):
        s = r / nr
        for j in range(NP):
            a = ring[j]; b = ring[NV - 1 - j]; p = a.lerp(b, s if j < NP - 1 else 0.0)
            if j == NP - 1: p = a
            p = p + Vector((bulge * math.sin(PI * s) * (j / (NP - 1)) ** 0.5, 0, 0))
            vs.append(p); uv.append((0.02 if bulge < 0 else 0.98, 0.5 * (j / (NP - 1)) * (1 - s) + (1 - 0.5 * (j / (NP - 1))) * s))
            anchors.append((i * NV + j, i * NV + NV - 1 - j, s if j < NP - 1 else 0.0))
    for r in range(nr):
        for j in range(NP - 1):
            a = r * NP + j; fs.append((a, a + 1, a + NP + 1, a + NP))
    return vs, fs, uv, anchors
flaps = [end_flap(0, -0.12), end_flap(NU, 0.06)]

# ------------------------------------------------------------------ morph targets (functions of the base grid)
def rotyz(dy, dz, th): return dy * math.cos(th) - dz * math.sin(th), dy * math.sin(th) + dz * math.cos(th)
def morph(key, k):
    p = base[k].copy(); i, j, side, r, frac, hz = meta[k]; x = p.x; n = outn[k]
    if key == 'Lift':
        if side == 1 and r == 0:
            pts, zsh = prof[i]; hy, hzz = pts[-1][0] + 0.04, zsh + 0.14          # hinge at the sheer edge
            th = math.radians(78) * (1 - 0.15 * hz)
            dy, dz = rotyz(p.y - hy, p.z - hzz, -th) if False else rotyz(p.y - hy, p.z - hzz, th)
            if dy < -0.0: dy = -dy
            p = Vector((x, hy + dy, hzz + dz))
        elif side == 1 and r == 1 and frac < 0.35:
            p.z += 0.08 * (1 - frac / 0.35)
        return p
    if key == 'PullDown':
        if side == 1:
            pts, zsh = prof[i]; y0, z0, _ = pts[min(j, NP - 1)]
            if r == 0: p = Vector((x, y0 - 0.012, z0 - 0.1 * (1 - hz)))
            else: p = Vector((x, p.y, p.z + sag_of(x, 1, frac) * 0.8))
        return p
    if key == 'Billow':
        amp = 0.35 + 0.55 * (hz if r == 0 else 1.0)
        rip = 0.08 * math.sin(x * 2.3 + j * 0.35)
        return p + n * (amp + rip) + Vector((0, 0, 0.25 * (r == 1)))
    if key == 'Peel':
        xh = -0.6
        if x <= xh: return p + n * 0.15 * S(-4.5, xh, x)
        zr = ridge_z(xh) + 0.3; a = 1.75 * ((x - xh) / (X1 - xh)) ** 0.9
        dx, dz = x - xh, p.z - zr
        q = Vector((xh + dx * math.cos(a) - dz * math.sin(a) * 0 - dz * math.sin(a), p.y * (1 + 0.25 * (x - xh) / (X1 - xh)), zr + dx * math.sin(a) + dz * math.cos(a)))
        return q + n * 0.2
    if key == 'Fly':
        c = Vector((0.0, 0.0, 2.0)); q = p - c
        q = Vector((q.x * 0.8, q.y * 0.55, q.z * 0.7))
        a = math.radians(-35); q = Vector((q.x, q.y * math.cos(a) - q.z * math.sin(a), q.y * math.sin(a) + q.z * math.cos(a)))
        q += Vector((0, 0, 0.35 * math.sin(x * 1.7 + j * 0.4)))
        return c + q + Vector((-1.8, -6.5, 6.0))
    if key in ('FlapA', 'FlapB'):
        ph = 0.0 if key == 'FlapA' else PI / 2
        amp = 0.09 * (0.4 + 0.6 * (hz if r == 0 else 1.0))
        return p + n * amp * math.sin(x * 2.6 + j * 0.45 + ph)
    return p
KEYS = ['Lift', 'PullDown', 'Billow', 'Peel', 'Fly', 'FlapA', 'FlapB']
MORPH = {key: [morph(key, k) for k in range(len(base))] for key in KEYS}

# ------------------------------------------------------------------ texture
def tarp_tex(Wt=1024, Ht=512):
    r = np.random.default_rng(5); yy, xx = np.mgrid[0:Ht, 0:Wt]; u = xx / Wt; v = 1 - yy / Ht
    base_c = np.array([0x44, 0x63, 0x8a]) / 255
    a = tex_canvas(tuple(base_c), 512, 4); a = np.tile(a, (1, 2, 1))[:Ht, :Wt]
    ridge = np.exp(-((v - 0.5) / 0.16) ** 2)                         # sun-bleached top
    g = fbm(1024, 6, (4, 8, 16, 32))[:Ht, :Wt]
    bleach = np.clip(ridge * (0.55 + 0.6 * g), 0, 1)
    a = a * (1 - 0.45 * bleach[..., None]) + np.array([0.60, 0.67, 0.74])[None, None] * 0.45 * bleach[..., None]
    damp = np.clip(1 - np.minimum(v, 1 - v) / 0.12, 0, 1) ** 1.5 * (0.7 + 0.5 * g)
    a = a * (1 - 0.42 * damp[..., None])
    # welded panel seams every ~1.5 u along the length, and a seam along the ridge
    L = X1 - X0
    for sx in np.arange(X0 + 1.4, X1, 1.5):
        uc = (sx - X0) / L; m = np.abs(u - uc) < 2.2 / Wt; a[m] *= 0.72; m2 = (np.abs(u - uc) < 6 / Wt) & ~m; a[m2] *= 1.06
    m = np.abs(v - 0.5) < 2 / Ht; a[m] *= 0.75
    # hem tape (darker, thicker) + reinforcement patches at the grommets
    hem = (v < 0.018) | (v > 0.982); a[hem] *= 0.62
    for gx in np.arange(X0 + 0.4, X1, 0.8):
        uc = (gx - X0) / L
        for vc in (0.035, 0.965):
            m = (np.abs(u - uc) < 9 / Wt) & (np.abs(v - vc) < 9 / Ht); a[m] = a[m] * 0.85 + 0.15 * np.array([0.7, 0.72, 0.75])
    # white paint smears low on the port side (v small) near the hidden name (x -1.6 .. 2.0)
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for k in range(5):
        x = r.uniform(-1.6, 2.0); uc = (x - X0) / L * Wt; vc = Ht * (1 - r.uniform(0.10, 0.27))
        for q in range(int(r.integers(2, 5))):
            dx = r.uniform(-10, 10); dy = r.uniform(-3, 3); L2 = r.uniform(6, 18)
            d.line([(uc + dx, vc + dy), (uc + dx + L2, vc + dy + r.uniform(-4, 4))], fill=(178, 186, 196), width=int(r.integers(1, 3)))
        if r.random() < 0.5: d.ellipse([uc - 2, vc - 2, uc + 3, vc + 2], fill=(200, 204, 208))
    a = np.asarray(img).astype(np.float32) / 255
    a = weather(a, 12, 0.15)
    return np.clip(a, 0, 1)
TARPM = tmat('TarpCanvas', tarp_tex, rough=0.85)
BRASS = metal('Brass', (0.80, 0.58, 0.24), 0.32, 0.65)
ROPE = ropem('Rope', (0.78, 0.70, 0.52))

# ------------------------------------------------------------------ build the mesh: grid + end flaps + grommets
allv = list(base); allf = list(F); alluv = list(uvs); anchor = [(k, k, 0.0) for k in range(len(base))]
for vs, fs, uv, an in flaps:
    o = len(allv); allv += vs; allf += [tuple(q + o for q in f) for f in fs]; alluv += uv; anchor += an
tarp = mesh_from('Tarp', allv, allf, TARPM, alluv, True)
fix(tarp)
bpy.context.view_layer.objects.active = tarp; tarp.select_set(True); bpy.ops.object.shade_smooth()
# grommets: small brass rings on the hem, every 0.8 (joined into the tarp so they ride the morphs)
grs = []
for gx in np.arange(X0 + 0.4, X1 - 0.2, 0.8):
    i = int(round((gx - X0) / (X1 - X0) * NU))
    for j in (1, NV - 2):
        p = base[i * NV + j]; n = outn[i * NV + j]
        g = torus(f'Grommet{i}{j}', 0.035, 0.011, tuple(p + n * 0.006), BRASS, maj=10, mino=4)
        g.rotation_euler = Vector((0, 0, 1)).rotation_difference(n).to_euler(); grs.append(g)
tarp = join_group('Tarp', [tarp] + grs)
# per-vertex anchors (the end flaps blend two grid points; grommets take their nearest grid point)
kd = kdtree.KDTree(len(base))
for k, p in enumerate(base): kd.insert(p, k)
kd.balance()
me = tarp.data; nv0 = len(me.vertices)
# vertex order after the join: the Tarp vertices first (fix() may have merged a few: map everything by position)
kd_all = kdtree.KDTree(len(allv))
for k, p in enumerate(allv): kd_all.insert(p, k)
kd_all.balance()
tarp.shape_key_add(name='Basis', from_mix=False)
for key in KEYS:
    sk = tarp.shape_key_add(name=key, from_mix=False); M = MORPH[key]
    for vi, vert in enumerate(me.vertices):
        co = vert.co.copy(); (_, k, dist) = kd_all.find(co)
        if dist < 1e-4:
            a, b, s = anchor[k]
            pa = M[a].lerp(M[b], s); pb = base[a].lerp(base[b], s)
            if k >= len(base):  # flap vertex: rebuild through the morphed ring, keep its bulge offset
                off = co - pb; sk.data[vi].co = pa + off
            else: sk.data[vi].co = M[k]
        else:
            (_, g, _) = kd.find(co); sk.data[vi].co = co + (M[g] - base[g])
# ------------------------------------------------------------------ tie-down ropes over the top (do not morph)
for k, x in enumerate(TIES):
    i = int(round((x - X0) / (X1 - X0) * NU)); pts = []
    for j in range(1, NV - 1):
        p = base[i * NV + j]; n = outn[i * NV + j]; pts.append(p + n * 0.035)
    tube(f'Tie_{k}', pts, 0.022, ROPE, 6, 5.0)
empty('TarpRidge', ((CA0 + CA1) / 2 - 0.6, 0, BZ + 0.32))
finish('bt2_boat_tarp')
