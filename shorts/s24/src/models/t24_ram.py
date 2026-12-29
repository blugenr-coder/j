# #24 THE RAM -> assets/t24_ram.glb   (python3 src/models/t24_ram.py)
# A blocky giant bighorn ram, BIGGER THAN A BUS (t19_bus 12.2 x 3.1 m): withers ~7.9 m, head top ~9.6 m, horns ~10.4 m, nose to
# rump ~15 m, body 5.2 m wide + wool. OFF-WHITE WOOL of chunky rounded block segments (every puff is its own soft block, no fur
# sim) over a soft-block body; GREY legs (muscled forearm / thigh with woolly 'pants', knee + hock knobs, slim cannon bones with
# tendons, fetlock balls, pasterns) on BOULDER-SIZED black cloven HOOVES (two toes + dewclaws + a dark coronet band); a LONG GREY
# FACE with a Roman-nose arch, brow ridges, cheeks, a pale muzzle, a dark nose pad with slanted nostrils (own nodes: they flare),
# a lip line, a jaw that opens (dark mouth, tongue, lower incisors); YELLOW EYES with HORIZONTAL black pupils (own nodes: they
# look), upper lids (blink / calm / sleep), dark eye rings; leaf ears; two HUGE CURLED, RIDGED BROWN HORNS (a spiral tube with
# a rounded-triangle section and ~24 growth rings, pale worn tips) curling back, down round the ear and forward beside the cheek.
# Coordinates: three.js space (x right, y up, the ram FACES -z, its right side +x) via t23_kit.B().
# REST POSE (the GLB): standing, every leg segment STRAIGHT DOWN under its joint (the rig solves the real leg angles with IK),
# neck + head at rest, jaw shut, lids open, pupils centred.
# NODE CONTRACT (the rig web/story/m24/creature24.js; also the ram24.js block-out contract):
#   Root > Body (pivot at bodyY 5.6 above the ground point) > Body_m, Wool_m, Bib_m, Belly_m
#     Body > Neck (pivot (0, 1.0, -4.0)) > Neck_m, Mane_m ; Neck > Head (pivot (0, 1.9, -2.3) in Neck) >
#        Head_m, Brow_m, Cheek_m, Muzzle_m, NosePad_m, Lip_m, Mouth_m, EyeRing_m,
#        Jaw (hinge) > Jaw_m, Tongue_m, Teeth_m ;  Nostril{L,R} > Nostril{L,R}_m ;
#        Eye{L,R} (eye centre; local -z = the gaze) > Eyeball{S}_m, LidLo{S}_m, Pupil{S} > Pupil{S}_m, Lid{S} > Lid{S}_m ;
#        Ear{L,R} > Ear{S}_m, EarIn{S}_m ;  Horn{L,R} > Horn{S}_m
#     Body > Leg{FL,FR,BL,BR} (hip) > Leg{k}_m, Pants{k}_m ; > Knee{k} (knee / hock) > Knee{k}_m ; > Hoof{k} (fetlock) > Hoof{k}_m,
#        Toes{k}_m (the cloven hoof), Dew{k}_m
#     Body > Tail > Tail_m
#   extras: len (m) on Leg* / Knee* (segment lengths); sole (x, y, z: the ground contact point in the Hoof joint frame) on Hoof*;
#           nose (the nose tip in the Head frame), brow (the forehead strike point in the Head frame), seat (rider seat on Body).
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t23_kit as K
from t23_kit import MB, loft, build, empty, export, reset, coll, V, nrm, lerp, sm, fbm, rng, hexc, srgb, se_pt
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TEX = os.path.join(ROOT, 'build', 'tex_t24'); os.makedirs(TEX, exist_ok=True)
PI = math.pi

# ================================================================================================================== textures
def save(a, key):
    p = os.path.join(TEX, key + '.png'); Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(p); return p

def tex_wool(key, size=512, seed=3):
    """Off-white wool: tight curls (short spiral arcs with a light top + a dark under-shadow), soft clumps (shade blotches),
    deep crevices between clumps. Tileable."""
    S = 2; W = size * S; R = rng(seed)
    img = Image.new('RGB', (W, W), (226, 216, 196)); d = ImageDraw.Draw(img)
    # clump shading (big soft blobs)
    for k in range(70):
        x, y, r = R.uniform(0, W), R.uniform(0, W), R.uniform(30, 90) * S
        c = (244, 238, 224) if k % 3 else (205, 192, 168)
        for dx in (-W, 0, W):
            for dy in (-W, 0, W):
                d.ellipse([x + dx - r, y + dy - r * 0.8, x + dx + r, y + dy + r * 0.8], fill=c)
    img = img.filter(ImageFilter.GaussianBlur(14 * S)); d = ImageDraw.Draw(img)
    # curls
    n = 1100
    for k in range(n):
        x, y = R.uniform(0, W), R.uniform(0, W); r = R.uniform(6, 11) * S; a0 = R.uniform(0, 360)
        for dx in (-W, 0, W):
            for dy in (-W, 0, W):
                if not (-30 * S < x + dx < W + 30 * S and -30 * S < y + dy < W + 30 * S): continue
                bb = [x + dx - r, y + dy - r, x + dx + r, y + dy + r]
                d.arc([bb[0] + 2 * S, bb[1] + 3 * S, bb[2] + 2 * S, bb[3] + 3 * S], a0, a0 + 250, fill=(176, 162, 136), width=3 * S)
                d.arc(bb, a0, a0 + 250, fill=(252, 249, 240), width=3 * S)
                r2 = r * 0.5
                d.arc([x + dx - r2, y + dy - r2, x + dx + r2, y + dy + r2], a0 + 120, a0 + 330, fill=(236, 228, 212), width=2 * S)
    img = img.resize((size, size), Image.LANCZOS)
    a = np.asarray(img).astype(np.float32) / 255
    n1 = fbm(size, seed + 5, (4, 8, 16))[..., None]; crev = fbm(size, seed + 9, (6, 12))[..., None]
    a = a * (0.9 + 0.14 * n1) * (1 - 0.18 * np.clip((crev - 0.62) * 4, 0, 1))
    return save(a, key)

def tex_hair(key, base, size=256, seed=11, light=0.16, dark=0.22, mottle=0.1, streak=(1, 6)):
    """Short coat (face, legs): fine strokes along v, soft mottling."""
    S = 2; W = size * S; R = rng(seed); b = np.array(hexc(base))
    img = Image.new('RGB', (W, W), hexc(base)); d = ImageDraw.Draw(img)
    for k in range(2600):
        x, y = R.uniform(0, W), R.uniform(0, W); L = R.uniform(4, 9) * S
        c = b * (1 + light) if k % 2 else b * (1 - dark)
        c = tuple(int(min(255, max(0, v))) for v in c)
        for dx in (-W, 0, W):
            d.line([x + dx, y, x + dx + streak[0] * S * R.uniform(-1, 1), y + L], fill=c, width=S)
    img = img.filter(ImageFilter.GaussianBlur(0.6)).resize((size, size), Image.LANCZOS)
    a = np.asarray(img).astype(np.float32) / 255; n = fbm(size, seed + 1, (3, 6, 12))[..., None]
    a = a * (1 - mottle + 2 * mottle * n)
    return save(a, key)

def tex_horn(key, size=256, seed=21, rings=24):
    """Horn: v along the horn (0 base .. 1 tip), u round it. Warm brown, darker growth-ring grooves (one per ring, matching the
    geometry ridges), fine lengthwise grain, a paler worn tip, lighter keel."""
    H = size * 2; W = size; yy, xx = np.mgrid[0:H, 0:W]; v = 1 - yy / (H - 1); u = xx / (W - 1)
    c0 = np.array(hexc('#7a5634')) / 255; c1 = np.array(hexc('#3c2614')) / 255; ct = np.array(hexc('#cdb08a')) / 255
    ph = (v * rings) % 1.0
    groove = np.exp(-((ph - 0.08) / 0.05) ** 2) + 0.4 * np.exp(-((ph - 0.55) / 0.09) ** 2)
    R = rng(seed); grain = np.zeros_like(u)
    for k in range(40): grain += np.sin(u * 2 * PI * R.integers(6, 40) + R.uniform(0, 6) + v * R.uniform(-3, 3)) / 40
    n = fbm(W, seed)[np.minimum(yy // 2, W - 1), xx]
    col = c0[None, None] * (1 - 0.45 * groove[..., None]) + c1[None, None] * 0.45 * groove[..., None]
    col = col * (0.9 + 0.12 * grain[..., None] + 0.1 * n[..., None])
    tip = np.clip((v - 0.8) / 0.2, 0, 1)[..., None] ** 1.5
    col = col * (1 - 0.6 * tip) + ct[None, None] * 0.6 * tip
    keel = np.exp(-((u - 0.5) / 0.08) ** 2)[..., None]; col = col * (1 + 0.12 * keel)
    return save(col, key)

def tex_iris(key, size=256, seed=31):
    """The eye: u round (equirect), v from the front pole (0) back. Golden-yellow iris with radial fibres + a darker limbal ring;
    the pupil is its own mesh."""
    yy, xx = np.mgrid[0:size, 0:size]; u = xx / size; v = yy / (size - 1)
    c0 = np.array(hexc('#ffd62a')) / 255; c1 = np.array(hexc('#e8a414')) / 255; dk = np.array(hexc('#3a2a10')) / 255
    fib = 0.5 + 0.5 * np.sin(u * 2 * PI * 46 + 3 * np.sin(u * 2 * PI * 7))
    rr = v / 0.42
    col = c0[None, None] * (1 - 0.5 * rr[..., None]) + c1[None, None] * 0.5 * rr[..., None]
    col = col * (0.88 + 0.16 * fib[..., None])
    lim = np.clip((v - 0.36) / 0.08, 0, 1)[..., None]; col = col * (1 - lim) + dk[None, None] * lim
    return save(col, key)

def tex_hoof(key, size=256, seed=41):
    yy, xx = np.mgrid[0:size, 0:size]; u = xx / size; v = yy / size; R = rng(seed)
    b = np.array(hexc('#1d1b1c')) / 255; s = np.zeros_like(u)
    for k in range(30): s += np.sin(u * 2 * PI * R.integers(5, 30) + R.uniform(0, 6)) / 30
    ring = 0.5 + 0.5 * np.sin(v * 2 * PI * 9)
    col = b[None, None] * (1 + 0.55 * s[..., None] + 0.15 * ring[..., None]) + 0.02
    return save(col, key)

def tex_nose(key, size=256, seed=51):
    yy, xx = np.mgrid[0:size, 0:size]; R = rng(seed)
    b = np.array(hexc('#3a3434')) / 255; n = fbm(size, seed, (8, 16, 32))
    pores = (fbm(size, seed + 3, (24, 48)) > 0.68).astype(np.float32)
    col = b[None, None] * (0.9 + 0.15 * n[..., None]) * (1 - 0.18 * pores[..., None])
    return save(col, key)

# ================================================================================================================== materials
reset(); coll('Ram24')
WOOL = K.mat('Ram24_wool', img=tex_wool('r24_wool'), rough=0.95, spec=0.2)
WOOLD = K.mat('Ram24_woolShade', img=tex_wool('r24_woolB', seed=8), rough=0.95, spec=0.2)
FACE = K.mat('Ram24_face', img=tex_hair('r24_face', '#8e8a85', seed=12), rough=0.82, spec=0.3)
MUZ = K.mat('Ram24_muzzle', img=tex_hair('r24_muzzle', '#bdb7ae', seed=13, light=0.1, dark=0.12), rough=0.8, spec=0.3)
LEG = K.mat('Ram24_leg', img=tex_hair('r24_leg', '#86827c', seed=14), rough=0.85, spec=0.3)
LEGD = K.mat('Ram24_legDark', img=tex_hair('r24_legd', '#5e5a55', seed=15), rough=0.85, spec=0.3)
HOOF = K.mat('Ram24_hoof', img=tex_hoof('r24_hoof'), rough=0.32, spec=0.7)
HORN = K.mat('Ram24_horn', img=tex_horn('r24_horn'), rough=0.55, spec=0.45)
NOSE = K.mat('Ram24_nose', img=tex_nose('r24_nose'), rough=0.45, spec=0.5)
DARK = K.mat('Ram24_dark', srgb('#141012'), rough=0.6, spec=0.2)
MOUTH = K.mat('Ram24_mouth', srgb('#2a1416'), rough=0.85, spec=0.1)
TONG = K.mat('Ram24_tongue', srgb('#b85a64'), rough=0.5, spec=0.4)
TEETH = K.mat('Ram24_teeth', srgb('#ece2c8'), rough=0.4, spec=0.5)
IRIS = K.mat('Ram24_iris', img=tex_iris('r24_iris'), rough=0.12, spec=0.9, emit=(0.95, 0.7, 0.12), ek=0.35)
PUPIL = K.mat('Ram24_pupil', srgb('#060506'), rough=0.1, spec=0.9)
RING = K.mat('Ram24_eyering', srgb('#3c3734'), rough=0.7, spec=0.3)
EARIN = K.mat('Ram24_earIn', srgb('#b58c84'), rough=0.7, spec=0.3)

# ================================================================================================================== builders
def sp(x, e): return math.copysign(abs(x) ** e, x)

def ring_pts(c, X, Y, hw, hh, n, N, bulge=None, lower=None):
    """Superellipse ring (n: 2 = ellipse, higher = squarer) round centre c in the plane (X lateral, Y up). lower: half height of
    the lower half (default hh). bulge(th) -> radial factor."""
    out = []
    for i in range(N):
        th = 2 * PI * i / N; x, y = se_pt(hw, hh if (lower is None or math.sin(th) >= 0) else lower, th, n)
        f = bulge(th) if bulge else 1.0
        out.append(np.asarray(c) + X * x * f + Y * y * f)
    return out

def key_interp(keys, u):
    """keys: [(u, a, b, ...)], smooth (cosine) interpolation of the tuple after u."""
    if u <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if u <= b[0]:
            w = (u - a[0]) / (b[0] - a[0]); w = 0.5 - 0.5 * math.cos(PI * w)
            return tuple(lerp(x, y, w) for x, y in zip(a[1:], b[1:]))
    return keys[-1][1:]

def round_end(rings_fn, u0, u1, steps):
    return [rings_fn(lerp(u0, u1, k / steps)) for k in range(steps + 1)]

def puff(mb, c, Z, Xh, a, b, h, m=0, n=3.2, nu=8, nv=14, seed=0, lump=0.07, us=1.0):
    """A wool 'block segment': a soft superellipsoid (half sizes a x b across, h along the normal Z), lumpy (2-3 soft sub-clumps on
    its top), planar UVs from its own tangent plane (offset at random so neighbouring puffs never repeat the texture)."""
    R = rng(seed); Z = nrm(Z); X = nrm(Xh - Z * np.dot(Xh, Z)); Y = np.cross(Z, X)
    ou, ov = R.random(), R.random(); ph1, ph2 = R.uniform(0, 6, 2); k1, k2 = R.uniform(2.2, 3.4, 2)
    sc = 0.55 * us
    def P(x, y, z):
        top = max(0.0, z / h)
        z = z + h * 0.16 * top * math.sin(k1 * x / a + ph1) * math.sin(k2 * y / b + ph2)
        return np.asarray(c) + X * x + Y * y + Z * (z if z > 0 else z * 0.6)
    def UV(x, y): return (ou + x * sc, ov + y * sc)
    idx = []
    for i in range(1, nu):
        phi = -PI / 2 + PI * i / nu; ring = []
        for j in range(nv):
            th = 2 * PI * j / nv
            cp, spp = math.cos(phi), math.sin(phi)
            f = 1 + lump * math.sin(3 * th + ph1) * math.cos(2 * phi) + 0.5 * lump * math.sin(5 * th + ph2)
            x = a * sp(cp, 2 / n) * sp(math.cos(th), 2 / n) * f; y = b * sp(cp, 2 / n) * sp(math.sin(th), 2 / n) * f; z = h * sp(spp, 2 / n)
            ring.append((mb.v(P(x, y, z)), UV(x, y)))
        idx.append(ring)
    for r in range(len(idx) - 1):
        for j in range(nv):
            jj = (j + 1) % nv; q = (idx[r][j], idx[r][jj], idx[r + 1][jj], idx[r + 1][j])
            mb.f(tuple(e[0] for e in q), [e[1] for e in q], m)
    for r, sgn in ((0, -1), (len(idx) - 1, 1)):
        ci = mb.v(P(0, 0, h if sgn > 0 else -h)); cu = UV(0, 0)
        for j in range(nv):
            jj = (j + 1) % nv
            if sgn > 0: mb.f((idx[r][j][0], idx[r][jj][0], ci), [idx[r][j][1], idx[r][jj][1], cu], m)
            else: mb.f((idx[r][jj][0], idx[r][j][0], ci), [idx[r][jj][1], idx[r][j][1], cu], m)

def path_loft(mb, P, prof, N=20, n=2.4, up=V(0, 1, 0), m=0, mfn=None, us=2.0, vs=1.0, caps=(True, True), bulge=None, lowerf=None):
    """Loft along centre points P (list), prof(u) -> (hw, hh, nexp); rings perpendicular to the path, X lateral; mfn(u, th) ->
    material index per face; lowerf(u) -> the lower half height factor."""
    rings = []
    for k, p in enumerate(P):
        t = P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]; X, Y = K.frame_from(t, up)
        if X[0] < 0: X = -X; Y = -Y if np.dot(Y, up) < 0 else Y
        Y = np.cross(nrm(t), X); Y = Y if np.dot(Y, up) >= 0 else -Y
        u = k / (len(P) - 1); hw, hh, ne = prof(u)
        rings.append(ring_pts(p, X, Y, hw, hh, ne, N, (lambda th, u=u: bulge(u, th)) if bulge else None, hh * lowerf(u) if lowerf else None))
    idx = loft(mb, rings, m, caps[0], caps[1], us, vs)
    if mfn:
        # re-assign the material of the side faces (loft adds N faces per ring gap, in order)
        base = len(mb.F) - (len(rings) - 1) * N - (N if caps[0] else 0) - (N if caps[1] else 0)
        for k in range(len(rings) - 1):
            for i in range(N):
                mb.M[base + k * N + i] = mfn((k + 0.5) / (len(rings) - 1), 2 * PI * (i + 0.5) / N)
    return rings

def ellip(mb, c, r, m=0, nu=10, nv=16, rot=None, deform=None):
    def df(p):
        q = rot @ p if rot is not None else p
        return deform(q) if deform else q
    return K.ellipsoid(mb, c, r, m, nu, nv, deform=df)

def rotx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def roty(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rotz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

# ================================================================================================================== the build
BODY_Y = 6.3
root = empty('Root', (0, 0, 0))
body = empty('Body', (0, BODY_Y, 0), root, seat=[0.0, 2.75, -1.6])

# ---- the body core: a soft block (superellipse n 2.6) from the rump (z +5.1) to the chest (z -4.7)
BK = [(-4.75, 0.9, 0.9, 0.55), (-4.55, 1.55, 1.5, 0.45), (-4.1, 2.15, 2.0, 0.3), (-3.2, 2.45, 2.2, 0.15), (-1.5, 2.55, 2.2, 0.05),
      (0.5, 2.6, 2.15, 0.0), (2.5, 2.55, 2.1, 0.05), (3.8, 2.4, 2.05, 0.12), (4.6, 2.0, 1.75, 0.2), (5.05, 1.35, 1.2, 0.3), (5.25, 0.7, 0.7, 0.35)]
BK = [(z, hw * 0.88, hh * 0.92, cy) for z, hw, hh, cy in BK]
def body_ring(zz):
    zs = [k[0] for k in BK]; zz = min(max(zz, zs[0]), zs[-1])
    for a, b in zip(BK, BK[1:]):
        if zz <= b[0]:
            w = (zz - a[0]) / (b[0] - a[0]); w = 0.5 - 0.5 * math.cos(PI * w)
            return tuple(lerp(x, y, w) for x, y in zip(a[1:], b[1:]))
    return BK[-1][1:]
mb = MB(); rings = []
ZS = list(np.linspace(-4.75, 5.25, 30))
for zz in ZS:
    hw, hh, cy = body_ring(zz)
    rings.append(ring_pts(V(0, cy, zz), V(1, 0, 0), V(0, 1, 0), hw, hh, 2.6, 28))
loft(mb, rings, 0, True, True, 3.0, 2.5)
build('Body_m', mb, body, [WOOL])

def body_surf(zz, th, out=0.0):
    """A point on the body core surface (ring at z, angle th: 0 = right side, pi/2 = top) + its outward normal."""
    hw, hh, cy = body_ring(zz); x, y = se_pt(hw, hh, th, 2.6)
    e = 1e-3; x2, y2 = se_pt(hw, hh, th + e, 2.6); tx, ty = x2 - x, y2 - y
    nx_, ny_ = ty, -tx; l = math.hypot(nx_, ny_) or 1; nx_, ny_ = nx_ / l, ny_ / l
    if nx_ * x + ny_ * y < 0: nx_, ny_ = -nx_, -ny_
    hw2, hh2, _ = body_ring(zz + 0.05); dz = -(math.hypot(hw2, hh2) - math.hypot(hw, hh)) / 0.05
    n_ = nrm(V(nx_, ny_, dz * 0.6))
    return V(x, cy + y, zz) + n_ * out, n_

# ---- the wool: rows of chunky puffs round the body (staggered, overlapping like shingles; smaller on the belly, big on the
# back, a deep BIB at the chest, a round rump)
mb = MB(); R = rng(7); seed = 100
zrows = list(np.linspace(-4.35, 4.85, 12))
for ri, zz in enumerate(zrows):
    hw, hh, cy = body_ring(zz); per = 2 * PI * math.sqrt((hw * hw + hh * hh) / 2)
    ncol = max(6, int(per / 1.15))
    for ci in range(ncol):
        th = 2 * PI * (ci + 0.5 * (ri % 2) + R.uniform(-0.15, 0.15)) / ncol
        p, n_ = body_surf(zz + R.uniform(-0.15, 0.15), th)
        under = -math.sin(th)              # 1 at the belly
        s = (1.0 + R.uniform(-0.12, 0.2)) * (0.75 if under > 0.7 else 1.0)
        tang = nrm(np.cross(n_, V(0, 0, 1))) if abs(n_[2]) < 0.95 else V(1, 0, 0)
        puff(mb, p + n_ * 0.12, n_, tang, 0.72 * s, 0.62 * s, 0.42 * s, 0 if (ci + ri) % 3 else 1, seed=seed); seed += 1
# the rump cap + the chest front cap: puffs on the end domes
for k in range(16):
    a = 2 * PI * k / 16; rr = 1.05 + 0.25 * (k % 2)
    for zz, sgn in ((5.15, 1), (-4.65, -1)):
        hw, hh, cy = body_ring(zz - sgn * 0.3)
        p = V(math.cos(a) * hw * 0.55, cy + math.sin(a) * hh * 0.55, zz); n_ = nrm(V(math.cos(a) * 0.5, math.sin(a) * 0.5, sgn * 1.0))
        puff(mb, p, n_, V(-math.sin(a), math.cos(a), 0), 0.7, 0.6, 0.42, k % 2, seed=seed); seed += 1
    if k < 6:
        for zz, sgn in ((5.3, 1), (-4.8, -1)):
            p = V(math.cos(a) * 0.35, 0.3 + math.sin(a) * 0.35, zz); puff(mb, p, V(0, 0, sgn), V(1, 0, 0), 0.6, 0.55, 0.38, 1, seed=seed); seed += 1
build('Wool_m', mb, body, [WOOL, WOOLD])
# the BIB: a deep hanging chest ruff (big puffs stacked under the neck base)
mb = MB()
for j in range(4):
    for i in range(6 - j):
        x = (i - (5 - j) / 2) * 0.8; y = -0.6 - j * 0.65; z = -4.55 + j * 0.25
        puff(mb, V(x, y, z), nrm(V(x * 0.3, -0.2, -1)), V(1, 0, 0), 0.62, 0.55, 0.45, (i + j) % 2, seed=seed); seed += 1
build('Bib_m', mb, body, [WOOL, WOOLD])

# ---- tail: a short woolly tail hanging over the rump
tail = empty('Tail', (0, 1.05, 5.05), body)
mb = MB()
for k in range(4):
    puff(mb, V(0, -0.15 - k * 0.42, 0.35 + 0.05 * k), V(0, -0.15, 1), V(1, 0, 0), 0.55 - 0.05 * k, 0.5 - 0.05 * k, 0.4, k % 2, seed=seed); seed += 1
build('Tail_m', mb, tail, [WOOL, WOOLD])

# ================================================================================================================== legs
# segment lengths: hip -> knee 2.0, knee -> fetlock 1.75, fetlock -> sole 0.78 (standing hip 4.2: a soft bend)
L1, L2 = 2.35, 2.05
SOLE = (0.0, -0.78, -0.22)          # ground contact point in the Hoof (fetlock) frame
LEGS = {'FR': (1.5, -1.45, -3.15), 'FL': (-1.5, -1.45, -3.15), 'BR': (1.55, -1.35, 3.35), 'BL': (-1.55, -1.35, 3.35)}
for k, hp in LEGS.items():
    back = k[0] == 'B'; side = 1 if k[1] == 'R' else -1
    leg = empty('Leg' + k, hp, body, len=L1)
    # upper: muscled forearm / thigh, from inside the body down to the knee; wider front-to-back
    P = [V(0, 0.9 - 2.9 * u, (0.15 if back else -0.05) * math.sin(PI * u)) for u in np.linspace(0, 1, 14)]
    if back: prof = lambda u: (lerp(0.95, 0.42, u ** 0.8), lerp(1.2, 0.46, u ** 0.9), 2.3)
    else: prof = lambda u: (lerp(0.8, 0.42, u ** 0.9), lerp(0.95, 0.46, u ** 0.9), 2.3)
    mb = MB(); path_loft(mb, P, prof, 16, up=V(0, 0, -1), m=0, us=1.0, vs=1.2)
    build('Leg' + k + '_m', mb, leg, [LEG])
    # the woolly 'pants' over the top of the leg (the wool line slopes down to the back)
    mb = MB()
    for j in range(3):
        for i in range(7):
            a = 2 * PI * (i + 0.5 * j) / 7; y = -0.3 - j * 0.42
            rr = (0.95 if back else 0.82) - j * 0.06
            p = V(math.cos(a) * rr, y, math.sin(a) * rr * (1.15 if back else 1.05)); n_ = nrm(V(math.cos(a), -0.25, math.sin(a)))
            puff(mb, p, n_, V(0, 1, 0), 0.5, 0.42, 0.34, (i + j) % 2, seed=seed); seed += 1
    build('Pants' + k + '_m', mb, leg, [WOOL, WOOLD])
    knee = empty('Knee' + k, (0, -L1, 0), leg, len=L2)
    mb = MB()
    # the knee (carpus) / hock knob: a squarish ball; the hock sticks out BACK (the point of the hock)
    ellip(mb, V(0, 0.02, 0.1 if back else -0.04), V(0.5, 0.48, 0.55), 0, 8, 14)
    if back: ellip(mb, V(0, 0.12, 0.48), V(0.26, 0.36, 0.26), 0, 6, 10)
    # cannon bone: slim, a tendon ridge behind
    P = [V(0, -0.1 - (L2 - 0.1) * u, 0.0) for u in np.linspace(0, 1, 10)]
    path_loft(mb, P, lambda u: (lerp(0.36, 0.31, u), lerp(0.38, 0.33, u), 2.6), 14, up=V(0, 0, -1), m=0, vs=1.2)
    P = [V(0, -0.2 - (L2 - 0.5) * u, 0.24) for u in np.linspace(0, 1, 8)]
    path_loft(mb, P, lambda u: (0.14, 0.12 + 0.03 * math.sin(PI * u), 2.0), 10, up=V(0, 0, -1), m=1)
    build('Knee' + k + '_m', mb, knee, [LEG, LEGD])
    hoof = empty('Hoof' + k, (0, -L2, 0), knee, sole=list(SOLE))
    mb = MB()
    ellip(mb, V(0, 0.0, 0.04), V(0.4, 0.38, 0.42), 1, 8, 14)                  # fetlock ball (dark grey)
    P = [V(0, -0.05 - 0.36 * u, -0.1 * u) for u in np.linspace(0, 1, 6)]       # pastern, slanting forward
    path_loft(mb, P, lambda u: (lerp(0.36, 0.44, u), lerp(0.36, 0.42, u), 2.4), 14, up=V(0, 0, -1), m=1)
    P = [V(0, -0.38 - 0.1 * u, -0.12) for u in np.linspace(0, 1, 3)]          # the coronet band (dark hair ring)
    path_loft(mb, P, lambda u: (0.5, 0.52, 2.6), 16, up=V(0, 0, -1), m=2)
    build('Hoof' + k + '_m', mb, hoof, [LEG, LEGD, K.mat('Ram24_coronet', srgb('#3a3634'), rough=0.9)])
    # the cloven hoof: two toes, each a wedge rising at the back, rounded tip forward, a gap between
    mb = MB()
    for s2 in (-1, 1):
        def toe_prof(u, s2=s2):
            return (lerp(0.27, 0.22, u ** 2), lerp(0.24, 0.06, u ** 1.2), 2.8)
        # centre line from the heel (back) to the toe tip (front), on the ground; toes taller at the heel
        P = []
        for u in np.linspace(0, 1, 12):
            z = 0.28 - 1.12 * u; x = s2 * (0.27 - 0.03 * u + 0.02 * math.sin(PI * u)); y = -0.78 + lerp(0.26, 0.08, u ** 0.9)
            P.append(V(x, y, z))
        rings = []
        for i, p in enumerate(P):
            u = i / (len(P) - 1); hw, hh, ne = toe_prof(u)
            # a D section: flat sole (the ground), rounded top
            ring = []
            for j in range(16):
                th = 2 * PI * j / 16; xx, yy = se_pt(hw, hh, th, ne); yy = yy if yy > 0 else max(yy, -0.02) * 0.0 - 0.0
                if yy <= 0: yy = -(p[1] + 0.78) + 0.0          # flat sole at y = -0.78
                ring.append(V(p[0] + xx, p[1] + yy, p[2]))
            rings.append(ring)
        loft(mb, rings, 0, True, True, 1.0, 0.8, cap_dome=0.2)
    build('Toes' + k + '_m', mb, hoof, [HOOF])
    mb = MB()
    for s2 in (-1, 1): ellip(mb, V(s2 * 0.22, -0.28, 0.42), V(0.11, 0.1, 0.14), 0, 6, 8)
    build('Dew' + k + '_m', mb, hoof, [HOOF])

# ================================================================================================================== neck
neck = empty('Neck', (0, 1.0, -4.0), body)
P = [V(0, -0.55 + 2.8 * u ** 1.05, 0.9 - 3.75 * u) for u in np.linspace(0, 1, 14)]
mb = MB(); path_loft(mb, P, lambda u: (lerp(1.75, 1.0, u), lerp(1.95, 1.05, u), 2.4), 22, up=V(0, 1, 0.3), m=0, us=2.0, vs=1.6)
build('Neck_m', mb, neck, [WOOL])
mb = MB()
for j in range(6):
    u = (j + 0.3) / 6.3; c = V(0, -0.55 + 2.8 * u ** 1.05, 0.9 - 3.75 * u); hw, hh = lerp(1.75, 1.0, u), lerp(1.95, 1.05, u)
    nc = 9 - j // 2
    for i in range(nc):
        a = 2 * PI * (i + 0.5 * (j % 2)) / nc
        if math.sin(a) < -0.55 and j > 2: continue                     # the throat stays smooth under the jaw
        tt = V(0, 2.8 * 1.05 * max(u, 0.05) ** 0.05, -3.75); Xf, Yf = K.frame_from(tt, V(0, 1, 0.3)); Xf = Xf if Xf[0] > 0 else -Xf
        Yf = np.cross(nrm(tt), Xf); Yf = Yf if Yf[1] > 0 else -Yf
        xx, yy = se_pt(hw, hh, a, 2.4); dirv = nrm(Xf * math.cos(a) + Yf * math.sin(a))
        p = c + Xf * xx + Yf * yy
        sc = 1.0 - 0.32 * u
        puff(mb, p, dirv, V(0, 0, -1), 0.62 * sc, 0.55 * sc, 0.4 * sc, (i + j) % 2, seed=seed); seed += 1
build('Mane_m', mb, neck, [WOOL, WOOLD])

# ================================================================================================================== head
HEAD_P = (0, 2.15, -2.75)
head = empty('Head', HEAD_P, neck, nose=[0.0, -1.4, -3.3], brow=[0.0, 1.25, -0.35])
# centre line: back of the skull -> the poll -> the forehead -> the Roman-nose bridge -> the muzzle tip (forward + down)
def head_c(u):
    z = lerp(0.75, -3.15, u); y = 0.35 - 1.7 * (u ** 1.55)
    return V(0, y, z)
HP = [head_c(u) for u in np.linspace(0, 1, 26)]
HPROF = [(0.0, 0.55, 0.55, 2.2), (0.05, 0.9, 0.92, 2.4), (0.14, 1.05, 1.05, 2.5), (0.3, 0.98, 0.98, 2.5), (0.45, 0.8, 0.88, 2.5),
         (0.62, 0.66, 0.78, 2.5), (0.8, 0.6, 0.7, 2.6), (0.93, 0.6, 0.64, 2.6), (0.98, 0.5, 0.52, 2.4), (1.0, 0.3, 0.3, 2.2)]
def hprof(u): return key_interp(HPROF, u)
def hbulge(u, th):
    # the Roman nose: the top of the face (th ~ pi/2) arches up along the bridge; the lower half flatter (cheek line)
    top = max(0.0, math.sin(th)); arch = 0.12 * math.sin(PI * min(1, max(0, (u - 0.3) / 0.6))) * top ** 3
    return 1 + arch
def hmat(u, th): return 0 if u < 0.62 else (1 if u < 0.95 else 2)
mb = MB(); path_loft(mb, HP, hprof, 24, up=V(0, 1, 0), m=0, mfn=hmat, bulge=hbulge, lowerf=lambda u: 0.88, us=1.5, vs=1.2)
build('Head_m', mb, head, [FACE, MUZ, NOSE])
# brow ridges (heavy, over each eye) + the frontal boss between the horn bases
mb = MB()
for s in (-1, 1):
    ellip(mb, V(s * 0.6, 0.62, -0.72), V(0.34, 0.15, 0.55), 0, 8, 12, rot=rotz(-s * 0.32) @ rotx(0.22))
ellip(mb, V(0, 0.95, -0.15), V(0.75, 0.26, 0.62), 0, 8, 14)
build('Brow_m', mb, head, [FACE])
mb = MB()
for s in (-1, 1): ellip(mb, V(s * 0.42, -0.5, -1.4), V(0.4, 0.5, 0.85), 0, 8, 14, rot=rotx(0.35))
build('Cheek_m', mb, head, [FACE])
# the pale muzzle sides + the lip line + the philtrum groove; the dark nose pad on the front
mb = MB()
for s in (-1, 1): ellip(mb, V(s * 0.38, -1.42, -2.72), V(0.3, 0.36, 0.5), 0, 8, 12, rot=rotx(0.45))
build('Muzzle_m', mb, head, [MUZ])
mb = MB()
ellip(mb, V(0, -1.38, -3.08), V(0.5, 0.38, 0.2), 0, 8, 14, rot=rotx(0.65))
build('NosePad_m', mb, head, [NOSE])
mb = MB()
P = [V(0, -1.48 - 0.32 * u, -3.12 + 0.18 * u) for u in np.linspace(0, 1, 5)]
path_loft(mb, P, lambda u: (0.035, 0.03, 2.0), 8, up=V(0, 0, -1), m=0)
build('Lip_m', mb, head, [DARK])
for s, S in ((-1, 'L'), (1, 'R')):
    nn = empty('Nostril' + S, (s * 0.26, -1.36, -3.18), head)
    mb = MB(); ellip(mb, V(0, 0, 0), V(0.11, 0.06, 0.07), 0, 6, 10, rot=rotz(s * 0.55) @ roty(s * 0.4))
    build('Nostril' + S + '_m', mb, nn, [DARK])
# the dark mouth inside the lower muzzle (seen when the jaw opens)
mb = MB(); ellip(mb, V(0, -1.28, -1.9), V(0.32, 0.14, 0.8), 0, 8, 14, rot=rotx(0.22))   # (review 0) was (-1.45, r 0.42/0.28/1.05): poked 0.4 m out under the chin
build('Mouth_m', mb, head, [MOUTH])
# the jaw: hinge under the cheek; lower jaw tapering to the chin, a tongue and the lower incisors at the front
jaw = empty('Jaw', (0, -0.75, -0.55), head)
P = [V(0, -0.15 - 0.75 * u ** 1.2, 0.05 - 2.35 * u) for u in np.linspace(0, 1, 14)]
mb = MB(); path_loft(mb, P, lambda u: (lerp(0.66, 0.42, u), lerp(0.5, 0.32, u), 2.4), 18, up=V(0, 1, 0), m=0, mfn=lambda u, th: 0 if u < 0.7 else 1, us=1.0)
build('Jaw_m', mb, jaw, [FACE, MUZ])
mb = MB(); ellip(mb, V(0, -0.52, -1.35), V(0.24, 0.07, 0.62), 0, 6, 12, rot=rotx(0.3)); build('Tongue_m', mb, jaw, [TONG])   # (review 0) inside the jaw
mb = MB()
for i in range(6):
    a = (i - 2.5) / 2.5 * 0.9; x = math.sin(a) * 0.27; z = -2.18 + (1 - math.cos(a)) * 0.22
    ellip(mb, V(x, -0.66, z), V(0.055, 0.1, 0.035), 0, 4, 8, rot=rotx(-0.5) @ roty(a))
build('Teeth_m', mb, jaw, [TEETH])

# ---- eyes: on the sides, a little forward (the gaze axis local -z of the Eye node points out-forward)
ER = 0.34
for s, S in ((-1, 'L'), (1, 'R')):
    ec = V(s * 0.76, 0.3, -0.74)
    gaze = nrm(V(s * 1.0, 0.04, -0.62))
    # the Eye node: local axes = (x: horizontal across the eye, y: up, -z: gaze). Pupils stay HORIZONTAL (the rig turns the
    # Pupil node about the eye centre; the bar keeps level)
    eye = empty('Eye' + S, tuple(ec), head, gaze=list(gaze))
    # frame vectors in head space (the meshes are written in head space offsets about ec, then shifted to the node)
    Zg = -gaze; Xg = nrm(np.cross(V(0, 1, 0), Zg)); Yg = np.cross(Zg, Xg)
    M = np.stack([Xg, Yg, Zg], 1)     # local -> head
    def E2H(p, M=M): return M @ np.asarray(p, float)
    # eyeball: an ellipsoid, the iris UV from the front pole
    mb = MB(); rings = []
    nu, nv = 14, 22
    for i in range(1, nu):
        th = PI * i / nu; ring = []
        for j in range(nv):
            ph = 2 * PI * j / nv
            p = V(math.sin(th) * math.cos(ph) * ER, math.sin(th) * math.sin(ph) * ER, -math.cos(th) * ER)
            ring.append(E2H(p))
        rings.append(ring)
    idx = [[mb.v(p) for p in r] for r in rings]
    for i in range(nu - 2):
        for j in range(nv):
            jj = (j + 1) % nv; v0 = (i + 1) / nu; v1 = (i + 2) / nu
            mb.f((idx[i][j], idx[i][jj], idx[i + 1][jj], idx[i + 1][j]), [(j / nv, v0), ((j + 1) / nv, v0), ((j + 1) / nv, v1), (j / nv, v1)], 0)
    cf = mb.v(E2H(V(0, 0, -ER))); cb = mb.v(E2H(V(0, 0, ER)))
    for j in range(nv):
        jj = (j + 1) % nv; mb.f((idx[0][jj], idx[0][j], cf), [((j + 1) / nv, 1 / nu), (j / nv, 1 / nu), ((j + 0.5) / nv, 0.0)], 0)
        mb.f((idx[-1][j], idx[-1][jj], cb), [(j / nv, 1), ((j + 1) / nv, 1), ((j + 0.5) / nv, 1)], 0)
    build('Eyeball' + S + '_m', mb, eye, [IRIS])
    # the dark eye ring (a fat torus round the ball, in the skull surface)
    mb = MB(); rings = []
    for i in range(18):
        a = 2 * PI * i / 18; ring = []
        cc = V(math.cos(a) * ER * 1.0, math.sin(a) * ER * 1.0, -ER * 0.25)
        for j in range(8):
            b = 2 * PI * j / 8; rad = V(math.cos(a), math.sin(a), 0)
            ring.append(E2H(cc + rad * math.cos(b) * 0.07 + V(0, 0, 1) * math.sin(b) * 0.07))
        rings.append(ring)
    rings.append(rings[0])
    loft(mb, rings, 0, False, False)
    build('EyeRing' + S + '_m', mb, eye, [RING])
    def cap(axis_up, half, r, nth=8, nps=18):
        """A spherical cap (radius r) round eye-local axis_up (+1: the top, -1: the bottom), polar half angle `half`."""
        mb = MB(); rings = []
        for i in range(1, nth + 1):
            th = half * i / nth; ring = []
            for j in range(nps):
                ps = 2 * PI * j / nps
                d = V(math.sin(th) * math.cos(ps), axis_up * math.cos(th), math.sin(th) * math.sin(ps))
                ring.append(E2H(d * r))
            rings.append(ring)
        idx = [[mb.v(p) for p in rr] for rr in rings]
        for i in range(nth - 1):
            for j in range(nps):
                jj = (j + 1) % nps; mb.f((idx[i][j], idx[i][jj], idx[i + 1][jj], idx[i + 1][j]), None, 0)
        pole = mb.v(E2H(V(0, axis_up * r, 0)))
        for j in range(nps): mb.f((idx[0][(j + 1) % nps], idx[0][j], pole), None, 0)
        return mb
    build('LidLo' + S + '_m', cap(-1, 0.98, ER + 0.03), eye, [FACE])
    # PUPIL: a horizontal rounded bar on the ball's front surface (a spherical patch, so turning it about the eye centre keeps it
    # on the surface)
    pup = empty('Pupil' + S, (0, 0, 0), eye)
    mb = MB(); rows, cols = 5, 14; Rp = ER + 0.004
    grid = []
    for i in range(rows):
        row = []
        for j in range(cols):
            ax = (j / (cols - 1) - 0.5) * 1.12; ay = (i / (rows - 1) - 0.5) * 0.34
            ay *= math.sqrt(max(0.05, 1 - (2 * j / (cols - 1) - 1) ** 6))
            p = V(math.sin(ax) * math.cos(ay) * Rp, math.sin(ay) * Rp, -math.cos(ax) * math.cos(ay) * Rp)
            row.append(mb.v(E2H(p)))
        grid.append(row)
    for i in range(rows - 1):
        for j in range(cols - 1): mb.f((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]), None, 0)
    build('Pupil' + S + '_m', mb, pup, [PUPIL])
    # UPPER LID: a cap over the top of the ball (polar half angle 95 deg round eye-local +y); the rig turns the Lid node about the
    # eye's local x: back (open) .. forward-down over the front (shut)
    lid = empty('Lid' + S, (0, 0, 0), eye)
    build('Lid' + S + '_m', cap(1, 1.66, ER + 0.03), lid, [FACE])

# ---- ears: leaf shapes out to the side and back, below the horn base (inside the curl)
for s, S in ((-1, 'L'), (1, 'R')):
    ear = empty('Ear' + S, (s * 0.95, 0.05, 0.3), head)
    P = [V(s * (0.05 + 0.85 * u), -0.12 * u - 0.1 * u * u, 0.25 * u) for u in np.linspace(0, 1, 9)]
    mb = MB(); path_loft(mb, P, lambda u: (0.1 + 0.27 * math.sin(PI * min(1, u * 1.1)) ** 0.7, 0.07 + 0.05 * math.sin(PI * u), 2.2), 12, up=V(0, 1, 0), m=0)
    build('Ear' + S + '_m', mb, ear, [FACE])
    P = [V(s * (0.12 + 0.7 * u), -0.12 * u - 0.1 * u * u + 0.045, 0.25 * u - 0.01) for u in np.linspace(0, 1, 8)]
    mb = MB(); path_loft(mb, P, lambda u: (0.05 + 0.19 * math.sin(PI * u) ** 0.8, 0.02, 2.0), 10, up=V(0, 1, 0), m=0)
    build('EarIn' + S + '_m', mb, ear, [EARIN])

# ---- HORNS: a spiral from the top of the skull: back, down round the ear, forward and up beside the cheek
NS, NR, RINGS = 150, 18, 24
def horn_pt(s, side):
    phi0, A = 0.55, 1.72 * PI
    phi = phi0 - A * s
    R = 1.32 * (1 - 0.3 * s)
    Rz = R * (1 + 0.38 * s)                      # the curl stretches forward at the front (the tip reaches the cheek)
    C = V(0, -0.22, 0.62)
    x = side * (0.55 + 1.75 * s ** 0.9)
    return V(x, C[1] + R * math.cos(phi), C[2] - Rz * math.sin(phi))
def horn_r(s):
    base = 0.6 * (1 - 0.82 * s ** 1.05) + 0.04
    ph = (s * RINGS) % 1.0
    ridge = 1 + 0.1 * (1 - 0.6 * s) * (math.exp(-((ph - 0.5) / 0.2) ** 2) - 0.35)    # raised annulus, a groove between
    return base * ridge
for s_, S in ((-1, 'L'), (1, 'R')):
    hb = horn_pt(0, s_)
    hn = empty('Horn' + S, tuple(hb), head)
    P = [horn_pt(i / NS, s_) - hb for i in range(NS + 1)]
    T = [nrm(P[min(NS, i + 1)] - P[max(0, i - 1)]) for i in range(NS + 1)]
    # parallel-transport frames, starting with the normal toward the curl centre (the keel faces out)
    nv0 = V(s_, 0, 0); nv0 = nrm(nv0 - T[0] * np.dot(nv0, T[0])); frames = []
    nvec = nv0
    for i in range(NS + 1):
        if i:
            ax = np.cross(T[i - 1], T[i]); la = np.linalg.norm(ax)
            if la > 1e-9:
                ang = math.asin(min(1.0, la)); ax = ax / la
                nvec = nvec * math.cos(ang) + np.cross(ax, nvec) * math.sin(ang) + ax * np.dot(ax, nvec) * (1 - math.cos(ang))
        b = np.cross(T[i], nvec); frames.append((nvec, b))
    mb = MB(); idx = []
    for i in range(NS + 1):
        s = i / NS; r = horn_r(s); nvec, b = frames[i]; ring = []
        for j in range(NR):
            th = 2 * PI * j / NR
            # a rounded-triangle section (bighorn horns are triangular), flatter on the inner face
            tri = 1 + 0.11 * math.cos(3 * th) * (1 - 0.6 * s)
            x, y = math.cos(th) * r * tri, math.sin(th) * r * tri * 0.88
            ring.append(mb.v(P[i] + nvec * x + b * y))
        idx.append(ring)
    for i in range(NS):
        for j in range(NR):
            jj = (j + 1) % NR
            mb.f((idx[i][j], idx[i][jj], idx[i + 1][jj], idx[i + 1][j]), [(j / NR, i / NS), ((j + 1) / NR, i / NS), ((j + 1) / NR, (i + 1) / NS), (j / NR, (i + 1) / NS)], 0)
    tip = mb.v(P[NS] + T[NS] * horn_r(1.0) * 0.9)
    for j in range(NR): mb.f((idx[NS][j], idx[NS][(j + 1) % NR], tip), [(j / NR, 1), ((j + 1) / NR, 1), (j / NR, 1)], 0)
    base = mb.v(P[0] - T[0] * 0.15)
    for j in range(NR): mb.f((idx[0][(j + 1) % NR], idx[0][j], base), [(j / NR, 0)] * 3, 0)
    build('Horn' + S + '_m', mb, hn, [HORN])
    hn['tip'] = list(map(float, P[NS] + T[NS] * horn_r(1.0) * 0.9))
    # the low front of the curl (where a person is hooked), horn-local
    sf = min(range(NS + 1), key=lambda i: (P[i] + hb)[2] + 0.6 * (P[i] + hb)[1] if 0.45 < i / NS < 0.95 else 9)
    hn['hook'] = list(map(float, P[sf])); hn['hookS'] = sf / NS

import bpy
for o in bpy.data.objects:
    if o.type == 'MESH':
        me = o.data
        try: me.shade_smooth()
        except Exception: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
export('t24_ram')
