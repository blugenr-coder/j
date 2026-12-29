# #23 THE WORM -> assets/t23_worm.glb   (python3 src/models/t23_worm.py)
# A giant CHALK-WHITE segmented worm (it lives under Bakery Street; risen it towers ~13 m, 1.5x the parrot). No eyes. A round
# mouth: a fleshy puckered lip of 16 lobes, a dark gum ring, three rings of blocky tapered fangs (16 / 13 / 10) round a deep dark
# throat funnel. Body: 36 bulging rings with soft grooves (seamless: every ring meets its neighbour on the same radius), fine
# circumferential wrinkles + mottling (texture), short dark bristles (setae) on every other ring, a smooth pink saddle (rings 8-11).
# Coordinates: three.js space via t23_kit.B(). REST POSE: straight up the +y axis, the head on top at y = 0 .. 0.6, the body hanging
# DOWN (ring k spans y = -k*SL .. -(k+1)*SL). The rig (web/story/m23/creature23.js) bends every ring's vertices onto the spine curve.
# NODE CONTRACT:
#   Root > Seg00..Seg35 (empties at the ring's top centre; mesh Seg##_m, vertices in ring-local space: y 0 .. -SL; extras: k, sl)
#   Root > Head (the mouth end, pivot = the top of Seg00) > Head_m (collar + gum + throat funnel), Lip00..Lip15 (> Lip##_m),
#          Tooth{r}_{jj} (r = 1 outer .. 3 inner; > *_m). Lips / teeth: local +x = radial outward, +y up, +z tangent; the rig
#          turns them about local z (+ = inward / closing). extras: ring, phi.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t23_kit import *

reset(); coll('Worm23')
R, SL, NS = 0.95, 0.52, 36
SKIN = mat('Worm23_skin', img=tex_skin('w23_skin', '#f1ebe4', '#c9aaa5', seed=11, rings=7), rough=0.42)
SADDLE = mat('Worm23_saddle', img=tex_skin('w23_saddle', '#e8b6b0', '#c88884', seed=12, rings=11), rough=0.48)
BRIS = mat('Worm23_bristle', srgb('#3b302e'), rough=0.55)
LIP = mat('Worm23_lip', img=tex_skin('w23_lip', '#eecac4', '#c4908c', seed=13, rings=3), rough=0.42)
GUM = mat('Worm23_gum', srgb('#7c2a32'), rough=0.55)
TOOTH = mat('Worm23_tooth', srgb('#f3ead0'), rough=0.32, spec=0.6)
THR = mat('Worm23_throat', srgb('#4a1118'), rough=0.85, spec=0.2)
THRD = mat('Worm23_throatDeep', srgb('#120305'), rough=1.0, spec=0.0)

def rad(s):
    """the body radius at arc distance s below the head (a fat neck, then a slow taper), with the smooth saddle swell."""
    r = R * (1.1 - 0.1 * sm(0.0, 2.6, s)) * (1 - 0.0035 * max(0.0, s - 3))
    sad = sm(7.4 * SL, 8.0 * SL, s) * (1 - sm(11.6 * SL, 12.2 * SL, s))
    return r * (1 + 0.055 * sad)

root = empty('Root', (0, 0, 0))
NA = 30
for k in range(NS):
    seg = empty('Seg%02d' % k, (0, -k * SL, 0), root, k=k, sl=SL)
    saddle = 8 <= k <= 11
    mb = MB(); rings = []; NV = 12
    for i in range(NV + 1):
        u = i / NV; y = -u * SL; s = k * SL + u * SL
        amp = 0.018 if saddle else 0.075
        b = math.sin(math.pi * u) ** 0.65
        r = rad(s) * (1 + amp * b - amp * 0.35)
        ring = []
        for j in range(NA):
            th = 2 * math.pi * j / NA
            rr = r * (1 + 0.012 * math.sin(th * 3 + k * 1.3) * b)          # slight irregularity (alive, not lathe-perfect)
            ring.append(V(rr * math.cos(th), y, rr * math.sin(th)))
        rings.append(ring)
    # quads, UV: u around, v along the whole body (continuous wrinkles)
    idx = [[mb.v(p) for p in ring] for ring in rings]
    for i in range(NV):
        v0 = (k * SL + i / NV * SL) / 1.1; v1 = (k * SL + (i + 1) / NV * SL) / 1.1
        for j in range(NA):
            jj = (j + 1) % NA
            mb.f((idx[i][j], idx[i][jj], idx[i + 1][jj], idx[i + 1][j]), [(j / NA * 3, -v0), ((j + 1) / NA * 3, -v0), ((j + 1) / NA * 3, -v1), (j / NA * 3, -v1)], 0)
    # setae: short dark bristles on every other ring (8 round), leaning down-back like a worm's
    if k % 2 == 0 and k > 1 and not saddle:
        for j in range(8):
            th = 2 * math.pi * (j + 0.5 * ((k // 2) % 2)) / 8; c, s_ = math.cos(th), math.sin(th)
            r0 = rad(k * SL + SL / 2) * (1 + 0.075 * 0.65); base = V(c * r0 * 0.97, -SL / 2, s_ * r0 * 0.97)
            out = V(c, -0.55, s_); out = nrm(out); tip = base + out * 0.17
            t1 = nrm(np.cross(out, V(0, 1, 0))); t2 = nrm(np.cross(out, t1)); w = 0.032
            q = [mb.v(base + t1 * w * math.cos(a) + t2 * w * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 5)[:-1]]
            ti = mb.v(tip)
            for a in range(4): mb.f((q[a], q[(a + 1) % 4], ti), None, 1)
    build('Seg%02d_m' % k, mb, seg, [SADDLE if saddle else SKIN, BRIS])

# ======================================================================================================================= HEAD
head = empty('Head', (0, 0, 0), root)
hm = MB()
# profile (radius, y, material): collar up from the body top, the rim rolling INWARD, the gum, then the throat funnel down into dark
prof = [(rad(0) * 1.0, 0.0, 0), (R * 1.13, 0.18, 0), (R * 1.16, 0.34, 0), (R * 1.1, 0.48, 0), (R * 0.98, 0.56, 0), (R * 0.88, 0.58, 2),
        (R * 0.78, 0.55, 2), (R * 0.7, 0.42, 2), (R * 0.6, 0.2, 3), (R * 0.48, -0.2, 3), (R * 0.36, -0.7, 4), (R * 0.22, -1.3, 4), (R * 0.08, -1.7, 4)]
NA2 = 40
idx = []
for (r, y, m) in prof:
    idx.append([hm.v(V(r * math.cos(2 * math.pi * j / NA2), y, r * math.sin(2 * math.pi * j / NA2))) for j in range(NA2)])
for i in range(len(prof) - 1):
    m = prof[i + 1][2] if prof[i + 1][2] != 0 else prof[i][2]
    m = {0: 0, 2: 1, 3: 2, 4: 3}[m]
    for j in range(NA2):
        jj = (j + 1) % NA2
        hm.f((idx[i][j], idx[i][jj], idx[i + 1][jj], idx[i + 1][j]), [(j / NA2 * 3, i * 0.15), ((j + 1) / NA2 * 3, i * 0.15), ((j + 1) / NA2 * 3, (i + 1) * 0.15), (j / NA2 * 3, (i + 1) * 0.15)], m)
ci = hm.v(V(0, -1.75, 0))
for j in range(NA2): hm.f((idx[-1][j], idx[-1][(j + 1) % NA2], ci), None, 3)
# the collar's flesh folds (5 soft vertical creases baked in as bumps)
build('Head_m', hm, head, [SKIN, GUM, THR, THRD])

# LIPS: 16 fleshy lobes standing on the rim (hinge at the rim, local +x outward)
NL = 16
for j in range(NL):
    phi = 2 * math.pi * j / NL
    rl = R * 0.95
    e = empty('Lip%02d' % j, (rl * math.cos(phi), 0.5, rl * math.sin(phi)), head, ring=0, phi=float(phi))
    e.rotation_mode = 'XYZ'; e.rotation_euler = (0, 0, -phi)
    lm = MB()
    def lobe(p, sx=0.17, sy=0.36, sz=0.24):
        # a fleshy rounded lobe: thick at the root, a rounded lip edge, slightly cupped inward
        q = V(p[0] * sx, p[1] * sy, p[2] * sz)
        yy = (q[1] / sy + 1) / 2
        q[2] *= 1.0 - 0.25 * yy; q[0] += -0.07 * yy * yy + 0.04
        q[1] += sy
        return q
    ellipsoid(lm, (0, 0, 0), (1, 1, 1), 0, nu=8, nv=14, deform=lobe)
    build('Lip%02d_m' % j, lm, e, [LIP])

# TEETH: three rings of blocky tapered fangs, hinged at the gum (local +x outward), curving inward at the tip
def fang(h, w):
    mb = MB(); rings = []
    for k in range(10):
        t = k / 9; ww = w * (1 - 0.88 * t ** 1.2) + 0.006
        c = V(-0.12 * h * t * t, h * t, 0)                     # the tip hooks inward (-x)
        ring = []
        for i in range(12):
            th = 2 * math.pi * i / 12; a, b = se_pt(ww * 0.5, ww * 0.55, th, 3.6)
            ring.append(c + V(a, 0, b))
        rings.append(ring)
    loft(mb, rings, 0, True, True, cap_dome=0.3); return mb
for ring, n, rr, h, w, ty in [(1, 16, 0.8, 0.56, 0.24, 0.5), (2, 13, 0.62, 0.44, 0.2, 0.33), (3, 10, 0.45, 0.33, 0.16, 0.12)]:
    for j in range(n):
        phi = 2 * math.pi * (j + ring * 0.37) / n
        e = empty('Tooth%d_%02d' % (ring, j), (R * rr * math.cos(phi), ty, R * rr * math.sin(phi)), head, ring=ring, phi=float(phi))
        e.rotation_mode = 'XYZ'; e.rotation_euler = (0, 0, -phi)
        build('Tooth%d_%02d_m' % (ring, j), fang(h, w), e, [TOOTH])

export('t23_worm')
