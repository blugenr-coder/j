# #23 THE PARROT -> assets/t23_parrot.glb   (python3 src/models/t23_parrot.py)
# A blocky giant macaw, bigger than a bus: red body, green wings (red shoulder band, blue flight feathers), long yellow tail,
# a big black hooked beak, a white face patch with rows of tiny feather lines, black block eyes, four thick grey scaly toes per
# foot (zygodactyl: 2 forward, 2 back) with curved dark talons. Superellipse ("soft block") lofts with stepped feather tiers baked
# into the geometry + scallop textures; every flight / covert feather is its own blade with a rachis ridge (it must read as a bird
# up close, never a pipe / blob: the #22 rule).
# Coordinates: written in three.js space (x right, y up, the bird FACES -z) via t23_kit.B(). REST POSE (the GLB): body UPRIGHT
# (its long axis = +y, chest -z, back +z), wings SPREAD flat (span +-x, feathers trailing -y, dorsal side +z), legs straight down,
# toes level, tail straight down (in line with the body). The rig (web/story/m23/creature23.js) poses everything from that rest.
# NODE CONTRACT (names unique; side suffix L / R; every joint an EMPTY at its pivot, its mesh(es) children named *_m):
#   Root > Body (pelvis pivot) > Body_m
#     Body > Neck > Neck_m ; Neck > Head > Head_m, Mouth_m, EyeL/R_m, Lid{L,R} > Lid{L,R}_m, BeakU > BeakU_m, Jaw > Jaw_m, Tongue_m
#     Body > Wing{S} (shoulder) > Arm{S} > Fore{S} > Hand{S}; feathers: F{S}_{bone}{row}{i} empties (pivot = quill root) > *_m
#       rows: arm: 't' tertials, 'l' lesser (red) ; fore: 's' secondaries, 'g' greater, 'm' median, 'r' red marginal ;
#             hand: 'p' primaries, 'q' primary coverts.  extras on a feather empty: rest = its rest in-plane angle (rad, about
#             the bone's local z; -pi/2 = trailing), row, k (index)
#     Body > Tail > TailF0..5 (> *_m), TailC0..4 (red coverts)
#     Body > Leg{S} (hip) > Tarsus{S} > Foot{S} > Toe{S}{1..4} > Toe{S}{n}b > Claw{S}{n}   (toe chains point along their local -z;
#       Toe1 = inner back (hallux), Toe2 = inner front, Toe3 = outer front, Toe4 = outer back (reversed))
#   extras: len (m) on Arm/Fore/Hand/Leg/Tarsus/Toe*/Claw*, r (m: segment radius) on toe segments.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t23_kit import *

reset(); coll('Parrot23')

# ------------------------------------------------------------------------------------------------------------------ materials
RED = mat('Par23_red', img=tex_scallop('p23_red', '#c8261c', '#7e1210', '#ff8a66', 6, 4, seed=3), rough=0.78)
REDH = mat('Par23_redHead', img=tex_scallop('p23_redh', '#cf2a1e', '#84140f', '#ff9470', 8, 6, seed=4), rough=0.78)
GRN = mat('Par23_green', img=tex_scallop('p23_green', '#2f9a3a', '#185a22', '#a6e47e', 5, 4, seed=7), rough=0.75)
FACE = mat('Par23_face', img=tex_face('p23_face'), rough=0.85)
BEAK = mat('Par23_beak', srgb('#141416'), rough=0.3, spec=0.6)
BEAKL = mat('Par23_beakEdge', srgb('#34343a'), rough=0.35)
MOUTH = mat('Par23_mouth', srgb('#1c0e10'), rough=0.9, spec=0.1)
TONG = mat('Par23_tongue', srgb('#3a3036'), rough=0.55)
EYE = mat('Par23_eye', srgb('#050507'), rough=0.12, spec=0.8)
IRIS = mat('Par23_iris', srgb('#efe0a2'), rough=0.4)
GLINT = mat('Par23_glint', (1, 1, 1), rough=0.2, emit=(1, 1, 1), ek=0.7)
SKIN = mat('Par23_scales', img=tex_scales('p23_scales'), rough=0.82)
CLAW = mat('Par23_claw', srgb('#24232a'), rough=0.28, spec=0.6)
V_GB = mat('Par23_vaneGreenBlue', img=tex_vane('p23_vgb', '#2c9440', '#2b5cc8', 0.55, seed=21), rough=0.7)
V_G = mat('Par23_vaneGreen', img=tex_vane('p23_vg', '#33a043', '#2a8a52', 0.8, seed=22), rough=0.72)
V_B = mat('Par23_vaneBlue', img=tex_vane('p23_vb', '#2f62c9', '#1c3891', 0.6, seed=23), rough=0.68)
V_Y = mat('Par23_vaneYellow', img=tex_vane('p23_vy', '#f2c01c', '#f6d44a', 0.7, seed=24), rough=0.72)
V_R = mat('Par23_vaneRed', img=tex_vane('p23_vr', '#cc2a1e', '#e0402a', 0.7, seed=25), rough=0.75)
V_BG = mat('Par23_vaneBlueGreen', img=tex_vane('p23_vbg', '#2a8f5a', '#2c58b8', 0.5, seed=26), rough=0.7)

def prof_at(keys, t):
    if t <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]:
            u = (t - a[0]) / (b[0] - a[0]); u = 0.5 - 0.5 * math.cos(math.pi * u)
            return tuple(lerp(x, y, u) for x, y in zip(a[1:], b[1:]))
    return keys[-1][1:]

def tiered(keys, y0, y1, step, N, n=2.6, tier=0.5, amp=0.035, ytop=None, matfn=None, us=4.0, vs=2.0, lobes=9, wav=0.2, bare=None):
    """Superellipse rings along y (keys: (y, hw, dh, cz)); stepped feather tiers: within each tier the radius grows downward and
    steps back in at the next tier's top (the rows overlap DOWNWARD like real body feathers). The tier edge waves round the body
    (lobes x wav) so the rows read as overlapping feathers, not rings. bare(p) -> True: no tiers there (the bare face skin)."""
    mb = MB(); rings = []; ys = []
    y = y1
    while y > y0 - 1e-6: ys.append(y); y -= step
    ytop = y1 if ytop is None else ytop
    for y in ys:
        hw, dh, cz = prof_at(keys, y)
        ring = []
        for i in range(N):
            th = 2 * math.pi * i / N + math.pi / 2       # i = 0 at the BACK (+z): the UV seam hides on the back
            row = math.floor((ytop - y) / tier)
            f = ((ytop - y) / tier + wav * math.sin(th * lobes + row * 1.7)) % 1.0
            x0, z0 = se_pt(hw, dh, th, n)
            a = amp * (1.0 - float(bare(V(x0, y, cz + z0)))) if bare else amp
            m = 1.0 + a * (f ** 1.6) - a * 0.5
            ring.append(V(x0 * m, y, cz + z0 * m))
        rings.append(ring)
    idx = loft(mb, rings, 0, True, True, us, vs)
    if matfn:
        for fi, f in enumerate(mb.F):
            c = np.mean([mb.V[i] for i in f], 0); mb.M[fi] = matfn(c)
    return mb

# ======================================================================================================================= ROOT / BODY
root = empty('Root', (0, 0, 0))
BODY_Y = 2.74
body = empty('Body', (0, BODY_Y, 0), root)
TORSO = [(-1.15, 0.72, 0.78, 0.38), (-0.75, 1.0, 1.08, 0.24), (-0.2, 1.2, 1.36, 0.08), (0.6, 1.28, 1.52, -0.08), (1.6, 1.32, 1.66, -0.2),
         (2.5, 1.3, 1.6, -0.24), (3.2, 1.2, 1.38, -0.16), (3.75, 1.0, 1.12, -0.06), (4.05, 0.86, 0.95, -0.02)]
mb = tiered(TORSO, -1.15, 4.05, 0.045, 64, n=2.6, tier=0.5, amp=0.04, us=3.0, vs=2.0, lobes=13, wav=0.22)
build('Body_m', mb, body, [RED])
# chest feather fringe: three staggered rows of real scallop feather tips on the chest front (geometry, catches the light)
fr = MB()
for j in range(3):
    yy = 2.65 - j * 0.62
    for i in range(-3, 4):
        x = i * 0.36 + (0.18 if j % 2 else 0)
        if abs(x) > 1.05: continue
        hw, dh, cz = prof_at(TORSO, yy); zf = cz - dh * (1 - (abs(x) / hw) ** 2.6) ** (1 / 2.6)
        ellipsoid(fr, (x, yy - 0.12, zf + 0.04), (0.2, 0.26, 0.07), 0, nu=6, nv=10,
                  deform=lambda p, x=x: V(p[0], p[1], p[2] - 0.05 * (1 - (p[1] / 0.26) ** 2)))
build('Chest_m', fr, body, [RED])

# ======================================================================================================================= NECK + HEAD
neck = empty('Neck', (0, 3.6, -0.14), body)
NECK = [(-0.6, 1.02, 1.08, 0.0), (0.2, 1.0, 1.08, -0.05), (0.9, 0.96, 1.05, -0.06), (1.45, 0.92, 1.0, -0.05)]
build('Neck_m', tiered(NECK, -0.6, 1.45, 0.045, 48, n=2.5, tier=0.34, amp=0.03, us=3.0, vs=1.6, lobes=10, wav=0.25), neck, [RED])
head = empty('Head', (0, 1.05, -0.1), neck)
HEAD = [(-0.55, 0.9, 1.0, 0.06), (0.0, 1.06, 1.24, -0.04), (0.7, 1.13, 1.38, -0.12), (1.3, 1.1, 1.35, -0.1), (1.8, 0.9, 1.15, -0.02), (2.12, 0.46, 0.7, 0.05)]
def face_w(x, y, z):
    """smooth weight of the bare white face (1 = skin, 0 = feathers): the cheek round the eye + the band round the beak root"""
    e1 = ((z + 1.05) / 0.95) ** 2 + ((y - 0.62) / 0.78) ** 2; w1 = (1 - sm(0.9, 1.08, e1)) * sm(0.18, 0.4, abs(x))
    e2 = ((y - 0.58) / 0.72) ** 2 + (x / 1.0) ** 2; w2 = (1 - sm(0.9, 1.1, e2)) * sm(-0.9, -1.05, z)
    return max(w1, w2)
HY0, HY1 = -0.55, 2.12
def head_tex(key, size=1024):
    """ONE unique head texture in the loft's UV space (u = around from the back, v = down from the crown): red scallop feathers with
    the white face painted in with a SOFT edge and its rows of tiny dark feather lines (no stair-stepped material border)."""
    p = os.path.join(TEX, key + '.png')
    red = np.asarray(Image.open(tex_scallop('p23_redh', '#cf2a1e', '#84140f', '#ff9470', 8, 6, seed=4)).convert('RGB')).astype(np.float32) / 255
    face = np.asarray(Image.open(tex_face('p23_face')).convert('RGB')).astype(np.float32) / 255
    out = np.zeros((size, size, 3), np.float32); us_, vs_ = 5.0, 2.2
    CROWN = red.reshape(-1, 3).mean(0) * 0.97      # scallop repeats round / down the head
    for r in range(size):
        v = (r + 0.5) / size; y = HY1 - v * (HY1 - HY0); hw, dh, cz = prof_at(HEAD, y)
        for c in range(0, size):
            u = (c + 0.5) / size; th = 2 * math.pi * u + math.pi / 2; x, zz = se_pt(hw, dh, th, 2.35); z = cz + zz
            w = face_w(x, y, z)
            cw = 1.0 - sm(0.04, 0.16, v)      # the crown pole: the scallops would swirl into a pinwheel; fade them to a soft plain red
            rr = red[int((v * vs_ % 1) * red.shape[0]) % red.shape[0], int((u * us_ % 1) * red.shape[1]) % red.shape[1]]
            if cw > 0: rr = rr * (1 - cw) + CROWN * cw
            if w > 0:
                ff = face[int(((-y / 1.1) % 1) * face.shape[0]) % face.shape[0], int((((z + 0.2) / 1.1) % 1) * face.shape[1]) % face.shape[1]]
                out[r, c] = rr * (1 - w) + ff * w
            else: out[r, c] = rr
    Image.fromarray((np.clip(np.flipud(out), 0, 1) * 255).astype(np.uint8)).save(p); return p     # blender UV v is up: the crown row (v 0) is the image BOTTOM
HEADM = mat('Par23_head', img=head_tex('p23_head'), rough=0.8)
def face_in(c): return face_w(*c) > 0.5
mbh = tiered(HEAD, HY0, HY1, 0.035, 64, n=2.35, tier=0.3, amp=0.022, us=1.0, vs=HY1 - HY0, lobes=11, wav=0.25, bare=lambda p: max(face_w(*p), sm(HY1 - 0.4, HY1 - 0.12, p[1])))
build('Head_m', mbh, head, [HEADM])
# crown + nape tufts (layered feather blocks)
tf = MB()
for (x, y, z, rx, ry, rz) in [(0, 2.0, -0.45, 0.42, 0.18, 0.5), (-0.35, 1.95, 0.1, 0.36, 0.17, 0.45), (0.35, 1.95, 0.1, 0.36, 0.17, 0.45), (0, 1.75, 0.75, 0.55, 0.2, 0.38)]:
    ellipsoid(tf, (x, y, z), (rx, ry, rz), 0, nu=6, nv=12)
build('Tufts_m', tf, head, [REDH])

def head_x(y, z):
    hw, dh, cz = prof_at(HEAD, y); zr = min(0.999, abs((z - cz) / dh)); return hw * (1 - zr ** 2.35) ** (1 / 2.35)

EYE_Y, EYE_Z = 1.02, -0.68
ER = 0.25
for S, sx in (('L', -1), ('R', 1)):
    ex = head_x(EYE_Y, EYE_Z); cx = ex - 0.06          # the eye ball centre (it bulges ~0.19 out of the face)
    e = MB()
    def ball(mb, c, r, m, n=3.0, flat=1.0):
        rings = []
        for i in range(1, 12):
            ph = math.pi * i / 12; ring = []
            for j in range(20):
                th = 2 * math.pi * j / 20; a, b = se_pt(1, 1, ph, n); y, z = se_pt(1, 1, th, n)
                ring.append(V(c[0] + sx * (-a) * r * flat, c[1] + b * r * y, c[2] + b * r * z))     # ph 0 = the inner pole .. pi = the outer
            rings.append(ring)
        loft(mb, rings, m, True, True, cap_dome=0.0)
    ball(e, (sx * cx, EYE_Y, EYE_Z), ER, 0, n=2.8)                                   # the black block eye
    ring = []                                                                          # the pale iris ring round its base
    for j in range(28):
        th = 2 * math.pi * j / 28; ring.append(th)
    rr = MB(); rings = []
    for k, (rad, dx) in enumerate([(ER * 1.05, 0.0), (ER * 1.28, 0.03), (ER * 1.34, 0.0), (ER * 1.2, -0.06)]):
        rings.append([V(sx * (cx + 0.1 + dx), EYE_Y + rad * math.sin(th), EYE_Z + rad * math.cos(th)) for th in ring])
    n_ = len(ring); idx = [[rr.v(p) for p in r_] for r_ in rings[:-1]]; idx.append(idx[0])
    for k in range(len(idx) - 1):
        for j in range(n_):
            jj = (j + 1) % n_; rr.f((idx[k][j], idx[k][jj], idx[k + 1][jj], idx[k + 1][j]), None, 1)
    e.merge(rr)
    ball(e, (sx * (cx + ER * 0.72), EYE_Y + 0.09, EYE_Z - 0.08), 0.045, 2, n=2.2)     # the glint
    build('Eye%s_m' % S, e, head, [EYE, IRIS, GLINT])
    # the eyelid: a spherical shell over the eye, hinged on the eye's front-back axis; rest = tucked up under the brow
    lid = empty('Lid' + S, (sx * cx, EYE_Y, EYE_Z), head)
    lm = MB(); R1, R2 = ER + 0.035, ER + 0.075; rows = []
    for i in range(10):
        ps = math.radians(lerp(-70, 22, i / 9)); row = []
        for j in range(13):
            zt = math.radians(lerp(-62, 62, j / 12))
            d = V(sx * math.sin(ps) * math.cos(zt), math.cos(ps) * math.cos(zt), math.sin(zt)); row.append(d)
        rows.append(row)
    outer = [[lm.v(d * R2) for d in row] for row in rows]; inner = [[lm.v(d * R1) for d in row] for row in rows]
    for i in range(9):
        for j in range(12):
            lm.f((outer[i][j], outer[i][j + 1], outer[i + 1][j + 1], outer[i + 1][j]), [(j / 12, i / 9), ((j + 1) / 12, i / 9), ((j + 1) / 12, (i + 1) / 9), (j / 12, (i + 1) / 9)])
            lm.f((inner[i + 1][j], inner[i + 1][j + 1], inner[i][j + 1], inner[i][j]))
    for i in range(9):
        for j in (0, 12):
            lm.f((outer[i][j], outer[i + 1][j], inner[i + 1][j], inner[i][j]))
    for j in range(12):
        lm.f((outer[9][j], outer[9][j + 1], inner[9][j + 1], inner[9][j])); lm.f((inner[0][j], inner[0][j + 1], outer[0][j + 1], outer[0][j]))
    build('Lid%s_m' % S, lm, lid, [FACE])
# brow ridges: a red feather ridge over each eye (gives the eye a lid line and an expression)
bw = MB()
for sx in (-1, 1):
    ex = head_x(EYE_Y + 0.3, EYE_Z)
    ellipsoid(bw, (sx * (ex - 0.12), EYE_Y + 0.33, EYE_Z + 0.02), (0.2, 0.13, 0.42), 0, nu=7, nv=12)
build('Brow_m', bw, head, [REDH])

# mouth (dark, seen when the beak opens)
mo = MB(); ellipsoid(mo, (0, 0.5, -1.25), (0.55, 0.38, 0.5), 0, nu=8, nv=14); build('Mouth_m', mo, head, [MOUTH])

def cr(pts, n):
    """Catmull-Rom through pts -> n points."""
    P = [np.asarray(p, float) for p in pts]; P = [P[0]] + P + [P[-1]]; out = []
    for k in range(n):
        u = k / (n - 1) * (len(pts) - 1); i = min(int(u), len(pts) - 2); t = u - i
        p0, p1, p2, p3 = P[i], P[i + 1], P[i + 2], P[i + 3]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out

def sag_rings(pts, sec, N=18):
    """rings along a centre line in the sagittal (y, z) plane; section frame: X = +x, Y = X cross tangent."""
    rings = []
    for k, p in enumerate(pts):
        t = nrm(pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]); X = V(1, 0, 0); Y = nrm(np.cross(X, t)); u = k / (len(pts) - 1)
        rings.append([p + X * a + Y * b for (a, b) in (sec(u, 2 * math.pi * i / N) for i in range(N))])
    return rings

# BEAK: upper mandible = a big hooked arc (culmen ridge on top, cutting edges below, a needle hook); lower = a deep scoop
beakU = empty('BeakU', (0, 0.62, -1.28), head)
up = cr([V(0, 0.28, 0.3), V(0, 0.42, -0.25), V(0, 0.4, -0.7), V(0, 0.18, -1.08), V(0, -0.18, -1.32), V(0, -0.6, -1.36), V(0, -0.95, -1.18), V(0, -1.13, -0.96)], 34)
def usec(u, th):
    w = lerp(1.2, 0.1, u ** 0.85) / 2; h = lerp(1.0, 0.12, u ** 0.9) / 2
    a, b = se_pt(w, h, th, 2.3)
    if b > 0: a *= 1 - 0.38 * (b / h) ** 1.5           # the culmen narrows to a ridge
    else: a *= 1 + 0.05 * (-b / h)                       # the cutting edges flare a little
    return a, b
mbu = MB(); loft(mbu, sag_rings(up, usec, 20), 0, True, True, 1.0, 1.0)
for fi, f in enumerate(mbu.F):         # a grey edge band at the base (the cere line)
    if np.mean([mbu.V[i][2] for i in f]) > 0.12: mbu.M[fi] = 1
build('BeakU_m', mbu, beakU, [BEAK, BEAKL])
jaw = empty('Jaw', (0, 0.3, -1.15), head)
lo = cr([V(0, 0.12, 0.25), V(0, 0.08, -0.15), V(0, 0.02, -0.5), V(0, -0.02, -0.78), V(0, 0.12, -0.98)], 24)
def lsec(u, th):
    w = lerp(1.06, 0.26, u ** 1.1) / 2; h = lerp(0.72, 0.2, u) / 2
    a, b = se_pt(w, h, th, 2.2)
    if b > 0: a *= 1 + 0.08 * (b / h)
    return a, b
mbl = MB(); loft(mbl, sag_rings(lo, lsec, 18), 0, True, True)
build('Jaw_m', mbl, jaw, [BEAKL])
tg = MB(); ellipsoid(tg, (0, 0.38, -0.38), (0.27, 0.12, 0.34), 0, nu=6, nv=12); build('Tongue_m', tg, jaw, [TONG])

# ======================================================================================================================= FEATHER BLADE
def feather(mb, root, ang, L, W, T, m=0, z=0.0, roll=0.0, arch=0.06, droop=0.0, NS=14, NC=8, tipw=0.16):
    """A flight / covert feather lying in the bone's x-y plane (normal +z), quill at root, pointing at in-plane angle ang
    (0 = +x span, -pi/2 = -y trailing). Lens section with a rachis ridge on top, a rounded tip, a slight arch, a roll."""
    d = V(math.cos(ang), math.sin(ang), 0.0); w = V(-math.sin(ang), math.cos(ang), 0.0); n = V(0, 0, 1.0)
    cr_, sr_ = math.cos(roll), math.sin(roll)
    rows = []
    for k in range(NS + 1):
        t = k / NS
        wd = W * (0.42 + 0.58 * sm(0.0, 0.22, t))
        if t > 0.78: wd *= max(tipw, math.sqrt(max(0.0, 1 - ((t - 0.78) / 0.22) ** 2)))
        th = T * (1 - 0.55 * t); c = np.asarray(root) + d * (L * t) + n * (z + arch * math.sin(math.pi * t) - droop * t * t)
        top, bot = [], []
        for i in range(NC + 1):
            s = -1 + 2 * i / NC; e = math.sqrt(max(0.0, 1 - s * s))
            zt = th * 0.5 * e ** 0.7 + 0.35 * th * math.exp(-(s / 0.14) ** 2) * (1 - t * 0.6); zb = -th * 0.5 * e ** 0.9
            for zz, arr in ((zt, top), (zb, bot)):
                xw = s * wd * 0.5; xr = xw * cr_ - zz * sr_; zr = xw * sr_ + zz * cr_
                arr.append(c + w * xr + n * zr)
        rows.append((top, bot, t))
    for k in range(NS):
        (t0, b0, v0), (t1, b1, v1) = rows[k], rows[k + 1]
        for i in range(NC):
            u0, u1 = i / NC, (i + 1) / NC
            a = [mb.v(t0[i]), mb.v(t0[i + 1]), mb.v(t1[i + 1]), mb.v(t1[i])]
            mb.f(a, [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], m)
            b = [mb.v(b0[i + 1]), mb.v(b0[i]), mb.v(b1[i]), mb.v(b1[i + 1])]
            mb.f(b, [(u1, v0), (u0, v0), (u0, v1), (u1, v1)], m)
        for (side, ii) in ((0, 0), (1, NC)):     # the two thin edges
            q = [mb.v(t0[ii]), mb.v(t1[ii]), mb.v(b1[ii]), mb.v(b0[ii])]
            mb.f(q if side else q[::-1], [(ii / NC, v0), (ii / NC, v1), (ii / NC, v1), (ii / NC, v0)], m)
    t0, b0, _ = rows[0]
    for i in range(NC):
        mb.f([mb.v(t0[i + 1]), mb.v(t0[i]), mb.v(b0[i]), mb.v(b0[i + 1])], [(0.5, 0)] * 4, m)
    tN, bN, _ = rows[-1]
    for i in range(NC):
        mb.f([mb.v(tN[i]), mb.v(tN[i + 1]), mb.v(bN[i + 1]), mb.v(bN[i])], [(0.5, 1)] * 4, m)

def mirror_mb(mb):
    o = MB(); o.V = [(-x, y, z) for (x, y, z) in mb.V]; o.F = [tuple(reversed(f)) for f in mb.F]; o.UV = [list(reversed(u)) for u in mb.UV]; o.M = list(mb.M); return o

def put(name, mb, parent, mats, sx):
    return build(name, mb if sx > 0 else mirror_mb(mb), parent, mats)

def fnode(S, sx, bone_nm, row, k, root_xyz, ang, L, W, T, m, parent, **kw):
    """A feather empty at its quill root (rest identity), the blade built pointing at ang in the bone frame (mirrored for L)."""
    nm = 'F%s_%s%s%d' % (S, bone_nm, row, k)
    e = empty(nm, (sx * root_xyz[0], root_xyz[1], root_xyz[2]), parent, rest=float(ang), row=row, k=int(k))
    fb = MB(); feather(fb, V(0, 0, 0), ang, L, W, T, 0, **kw)
    put(nm + '_m', fb, e, [m], sx)
    return e

# ======================================================================================================================= WINGS
SH = (1.46, 3.0, 0.36); ARM_L, FORE_L, HAND_L = 2.6, 3.2, 2.4
def bone_flesh(x0, x1, yc, a0, a1, b0, b1, m_red_frac=0.0):
    """the wing's leading-edge mass along a bone (span x): an airfoil section (y chord, z thickness), green coverts texture,
    optionally the red marginal band on the leading edge."""
    mb = MB(); rings = []
    for k in range(13):
        t = k / 12; x = lerp(x0, x1, t); a = lerp(a0, a1, t); b = lerp(b0, b1, t) * (0.75 + 0.25 * math.sin(math.pi * min(1, t * 1.15)))
        ring = []
        for i in range(20):
            ph = 2 * math.pi * i / 20; c, s = math.cos(ph), math.sin(ph)
            y = yc + a * c * (1.0 if c > 0 else 1.25); z = b * s * (1.0 if c > 0 else 0.55) + 0.05 * (1 - c)
            ring.append(V(x, y, z))
        rings.append(ring)
    loft(mb, rings, 0, True, True, 1.5, 1.6)
    if m_red_frac > 0:
        for fi, f in enumerate(mb.F):
            c = np.mean([mb.V[i] for i in f], 0)
            if c[1] > yc + a0 * (1 - 2 * m_red_frac) and c[2] > -0.05: mb.M[fi] = 1
    return mb

for S, sx in (('L', -1), ('R', 1)):
    wing = empty('Wing' + S, (sx * SH[0], SH[1], SH[2]), body)
    arm = empty('Arm' + S, (0, 0, 0), wing, len=ARM_L)
    fore = empty('Fore' + S, (sx * ARM_L, 0, 0), arm, len=FORE_L)
    hand = empty('Hand' + S, (sx * FORE_L, 0, 0), fore, len=HAND_L)
    put('Arm%s_m' % S, bone_flesh(-0.7, ARM_L + 0.15, -0.28, 0.82, 0.72, 0.42, 0.34, 0.35), arm, [GRN, RED], sx)
    put('Fore%s_m' % S, bone_flesh(-0.15, FORE_L + 0.12, -0.22, 0.68, 0.5, 0.32, 0.22, 0.25), fore, [GRN, RED], sx)
    put('Hand%s_m' % S, bone_flesh(-0.12, HAND_L, -0.18, 0.48, 0.26, 0.22, 0.1), hand, [GRN], sx)
    # ARM: tertials (green, trailing) + lesser coverts (red, short, on top)
    for i in range(6):
        fnode(S, sx, 'a', 't', i, (0.25 + i * 0.4, -0.75, -0.02 + 0.012 * i), -math.pi / 2 - 0.04 + 0.01 * i, 2.1 + 0.08 * i, 0.56, 0.1, V_G, arm, roll=0.08)
    for i in range(7):
        fnode(S, sx, 'a', 'l', i, (0.05 + i * 0.37, 0.12, 0.3 + 0.01 * i), -math.pi / 2 + 0.05, 0.85, 0.48, 0.09, V_R, arm, arch=0.03, roll=0.1)
    # FOREARM: secondaries, greater + median coverts, red marginals on the leading edge
    for i in range(11):
        fnode(S, sx, 'f', 's', i, (0.12 + i * 0.29, -0.5, -0.06 + 0.013 * i), -math.pi / 2 - 0.05 + 0.008 * i, 2.75 + 0.06 * math.sin(i * 0.7), 0.54, 0.1, V_GB, fore, roll=0.07, arch=0.08)
    for i in range(11):
        fnode(S, sx, 'f', 'g', i, (0.1 + i * 0.29, -0.2, 0.17 + 0.011 * i), -math.pi / 2 - 0.03, 1.35, 0.46, 0.09, V_G, fore, roll=0.08, arch=0.04)
    # HAND: primaries (blue, fanned out toward the tip) + primary coverts
    for i in range(10):
        fnode(S, sx, 'h', 'p', i, (0.12 + i * 0.23, -0.3, -0.03 - 0.012 * i), -math.pi / 2 + 0.11 + i * 0.125, 3.4 + 0.15 * i - 0.04 * max(0, i - 7) ** 2, 0.5, 0.1, V_B, hand, roll=0.06, arch=0.08)
    for i in range(8):
        fnode(S, sx, 'h', 'q', i, (0.08 + i * 0.27, -0.05, 0.13 + 0.01 * i), -math.pi / 2 + 0.15 + i * 0.1, 1.25, 0.42, 0.08, V_BG, hand, roll=0.08, arch=0.03)

# ======================================================================================================================= TAIL
tail = empty('Tail', (0, -0.8, 0.78), body)
for i in range(6):
    o = i - 2.5; L = 6.6 - abs(o) * 0.9
    e = empty('TailF%d' % i, (o * 0.27, -0.25, 0.1 - 0.035 * abs(o)), tail, o=float(o))
    fb = MB(); feather(fb, V(0, 0, 0), -math.pi / 2, L, 0.66, 0.13, 0, roll=0.05 * o, arch=0.12, NS=18)
    # the tail lies in the body's x-y plane; feather() puts its normal on +z = the back (dorsal) side: right
    build('TailF%d_m' % i, fb, e, [V_Y])
for i in range(5):
    o = i - 2
    e = empty('TailC%d' % i, (o * 0.3, 0.1, 0.32 - 0.03 * abs(o)), tail, o=float(o))
    fb = MB(); feather(fb, V(0, 0, 0), -math.pi / 2 + o * 0.06, 1.7, 0.6, 0.12, 0, roll=0.1 * o, arch=0.06)
    build('TailC%d_m' % i, fb, e, [V_R])
tb = MB(); ellipsoid(tb, (0, 0.05, 0.12), (0.75, 0.55, 0.42), 0, nu=8, nv=16); build('TailBase_m', tb, tail, [RED])

# ======================================================================================================================= LEGS + FEET
THIGH_L, TARS_L = 1.5, 1.0
TOES = {  # name: (pivot offset on the foot, rest yaw (+ swings the toe's -z toward -x = inward for R), lengths a, b, claw)
    '1': ((-0.16, -0.13, 0.12), math.pi - 0.28, 0.5, 0.42, 0.5),
    '2': ((-0.16, -0.13, -0.12), 0.22, 0.6, 0.5, 0.52),
    '3': ((0.16, -0.13, -0.12), -0.22, 0.6, 0.5, 0.52),
    '4': ((0.16, -0.13, 0.12), math.pi + 0.28, 0.5, 0.42, 0.5),
}
def toe_seg(L, r0, r1, knuckle=True):
    """a toe segment along local -z from 0 to -L: scaly top (transverse scute grooves), a fat pad underneath, a knuckle bulge."""
    mb = MB(); rings = []
    for k in range(17):
        t = k / 16; z = -L * t; r = lerp(r0, r1, t)
        r *= 1 + (0.12 * math.exp(-((t - 0.04) / 0.08) ** 2) if knuckle else 0) - 0.04 * (0.5 + 0.5 * math.cos(t * L / 0.13 * 2 * math.pi)) * (0.3 < t < 0.95)
        ring = []
        for i in range(18):
            th = 2 * math.pi * i / 18; x, y = se_pt(r, r, th, 2.3)
            if y < 0: y *= 1.18; x *= 1.04          # the pad bulges down
            ring.append(V(x, y, z))
        rings.append(ring)
    loft(mb, rings, 0, True, True, 1.0, 0.5, cap_dome=0.5)
    return mb
def claw_mesh(r0):
    """a curved talon: an arc of radius 0.42 bending DOWN (-y) along -z, laterally compressed, needle tip."""
    pts = []; Rc = 0.44
    for k in range(15):
        a = 1.45 * k / 14; pts.append(V(0, -Rc * (1 - math.cos(a)) + 0.02, -Rc * math.sin(a) + 0.04))
    rings = []
    for k, p in enumerate(pts):
        t = nrm(pts[min(k + 1, 14)] - pts[max(k - 1, 0)]); X = V(1, 0, 0); Y = nrm(np.cross(X, t)); u = k / 14; r = r0 * (1 - u) ** 0.8 + 0.008
        rings.append([p + X * (math.cos(2 * math.pi * i / 12) * r * 0.82) + Y * (math.sin(2 * math.pi * i / 12) * r) for i in range(12)])
    mb = MB(); loft(mb, rings, 0, True, True, cap_dome=0.2); return mb

for S, sx in (('L', -1), ('R', 1)):
    leg = empty('Leg' + S, (sx * 0.78, -0.4, 0.05), body, len=THIGH_L)
    th = MB(); rings = []
    for k in range(19):       # feathered red "trousers" over the thigh (stepped shingles), widest at the hip
        t = k / 18; y = lerp(0.35, -THIGH_L - 0.12, t); r = lerp(0.62, 0.36, t ** 0.8)
        f = ((0.35 - y) / 0.3) % 1.0; r *= 1 + 0.06 * f ** 1.6
        rings.append([V(math.cos(2 * math.pi * i / 24) * r, y, math.sin(2 * math.pi * i / 24) * r * 1.08) for i in range(24)])
    loft(th, rings, 0, True, True, 2.0, 1.0)
    build('Leg%s_m' % S, th, leg, [RED])
    tar = empty('Tarsus' + S, (0, -THIGH_L, 0), leg, len=TARS_L)
    tm = MB(); rings = []
    for k in range(15):
        t = k / 14; y = lerp(0.05, -TARS_L - 0.06, t); r = lerp(0.3, 0.25, t) * (1 - 0.035 * (0.5 + 0.5 * math.cos(t * TARS_L / 0.14 * 2 * math.pi)))
        rings.append([V(*(lambda xz: (xz[0], y, xz[1]))(se_pt(r, r * 0.92, 2 * math.pi * i / 18, 2.4))) for i in range(18)])
    loft(tm, rings, 0, True, True, 1.0, 0.45)
    build('Tarsus%s_m' % S, tm, tar, [SKIN])
    foot = empty('Foot' + S, (0, -TARS_L, 0), tar)
    fp = MB(); ellipsoid(fp, (0, -0.1, 0), (0.36, 0.2, 0.36), 0, nu=8, nv=16); build('Foot%s_m' % S, fp, foot, [SKIN])
    for n, (off, yaw, La, Lb, Lc) in TOES.items():
        ra, rb = (0.17, 0.15) if n in '23' else (0.16, 0.14)
        yw = yaw if sx > 0 else -yaw
        a = empty('Toe%s%s' % (S, n), (sx * off[0], off[1], off[2]), foot, len=La, r=ra)
        a.rotation_mode = 'XYZ'; a.rotation_euler = (0, 0, yw)       # blender Z = three y: the rest yaw
        build('Toe%s%s_m' % (S, n), toe_seg(La, ra, ra * 0.92), a, [SKIN])
        b = empty('Toe%s%sb' % (S, n), (0, 0, -La), a, len=Lb, r=rb)
        build('Toe%s%sb_m' % (S, n), toe_seg(Lb, rb, rb * 0.85), b, [SKIN])
        c = empty('Claw%s%s' % (S, n), (0, 0.01, -Lb), b, len=Lc, r=rb * 0.8)
        build('Claw%s%s_m' % (S, n), claw_mesh(rb * 0.8), c, [CLAW])

export('t23_parrot')
