# #16 "Hug Before Midnight": WINTER WEAR for the R6 cast + crowd (cast part, docs/ASSETS.md C2 / C3 / crowd).
# R6 STUD space (the joint-local frames of every R6 avatar: torso box x +-1, depth y +-0.5, z +-1; arm box 1 x 1 x 2 centred
# (0.5 s, 0, -0.5) in the shoulder joint's frame). Blender Z up, FRONT = +Y (three -Z): the frame cw_wear.py's raincoat uses.
# All textures are light / neutral so the engine tints them per wearer (material.color multiplies).
#   t16_puffer   a short quilted PUFFER jacket: Coat_Torso (5 horizontal baffles, stand collar under the chin, zip + pull, two
#                welt pockets, a rib hem), Coat_Hood (hood down on the back + a FAUX-FUR trim round its opening), Coat_ArmL /
#                Coat_ArmR (quilted sleeves, rib cuffs ending 0.55 above the hand end so a mitten / hand shows).
#                Materials: PufferPaint (tint), PufferRib (tint, darker), FurTrim, ZipTeeth, ZipPull.
#   t16_beanie   a knit beanie with a folded rib cuff and a POM-POM, built for a 0.54-wide head (scene units, Daniel scale) like
#                bt2_beanie: origin = the centre of the cuff's bottom ring. Materials Knit (tint), KnitCuff (tint), Pom (tint).
#   t16_scarf    a knitted scarf in torso-local studs: a soft double wrap round the neck sitting on the shoulders + two tails
#                hanging down the chest (left), fringed. Two nodes: Scarf (over a bare torso) and ScarfCoat (over t16_puffer).
#                Materials Scarf (stripes in greys: tint), Fringe.
#   t16_earmuffs fluffy earmuffs on a band over the head top, 0.54-wide head nominal; origin = the head-top centre.
#                Materials MuffFur (tint), MuffBand.
# Run:  cd /home/user/j/shorts/s16hug && python3 src/models/t16_wear.py [puffer beanie scarf earmuffs]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *

# ----------------------------------------------------------------------------------------------------------- textures
def nylon_arr(size=256, sd=5):
    """quilted nylon: near white, a soft sheen noise and fine stitch-free ripstop grid"""
    yy, xx = np.mgrid[0:size, 0:size] / size
    n = fbm(size, sd, (4, 8, 16))
    grid_ = 1 - 0.035 * ((np.abs(((xx * 24) % 1) - 0.5) < 0.04) | (np.abs(((yy * 24) % 1) - 0.5) < 0.04))
    v = (0.86 + 0.12 * n) * grid_
    return np.clip(np.stack([v, v, v], -1), 0, 1)

def rib_arr(size=256, sd=6, rib=30, base=0.78):
    yy, xx = np.mgrid[0:size, 0:size] / size
    r = 0.7 + 0.3 * np.abs(np.sin(xx * PI * rib)); st = 0.92 + 0.08 * np.sin(yy * PI * 60 + np.sin(xx * PI * rib) * 2)
    v = base * r * st * (0.94 + 0.1 * fbm(size, sd, (8, 16)))
    return np.clip(np.stack([v, v, v], -1), 0, 1)

def knit_arr(size=256, sd=3, cols=16):
    """stocking-stitch V's (as t16_props' mitten knit), light grey"""
    rng = np.random.default_rng(sd); yy, xx = np.mgrid[0:size, 0:size] / size
    col = (xx * cols) % 1.0; row = (yy * cols * 1.6 + np.abs(col - 0.5) * 0.9) % 1.0
    v = 0.84 + 0.1 * np.sin(row * 2 * PI) + 0.05 * np.cos(col * 2 * PI)
    v = v * (0.94 + 0.06 * rng.random((size, size)))
    return np.clip(np.stack([v, v, v], -1), 0, 1)

def scarf_arr(size=256, sd=8):
    """knit with bold stripes (white / mid grey): the tint makes them two tones of the scarf colour"""
    a = knit_arr(size, sd, 20)
    yy = np.mgrid[0:size, 0:size][0] / size
    band = ((yy * 4) % 1.0) < 0.32
    a[band] *= 0.62
    return np.clip(a, 0, 1)

def fur_arr(size=256, sd=9, base=(0.97, 0.96, 0.94)):
    """faux fur: dense short strands (streaks along v) with soft clumps"""
    rng = np.random.default_rng(sd)
    a = np.ones((size, size), np.float32) * 0.9
    for _ in range(2600):
        x, y = rng.integers(0, size), rng.integers(0, size); L = rng.integers(6, 18); sh = rng.uniform(-0.12, 0.12)
        for k in range(L):
            yy = (y + k) % size; xx = int(x + sh * k) % size; a[yy, xx] = a[yy, xx] * 0.82 + rng.uniform(0.0, 0.25)
    a = a * (0.85 + 0.2 * fbm(size, sd, (8, 16, 32)))
    return np.clip(np.array(base)[None, None] * a[..., None], 0, 1)

def mats():
    P = tmat('PufferPaint', lambda: nylon_arr(), key='t16_nylon', rough=0.42)
    R = tmat('PufferRib', lambda: rib_arr(base=0.7), key='t16_rib', rough=0.95)
    F = tmat('FurTrim', lambda: fur_arr(), key='t16_fur', rough=1.0)
    Z = pmat('ZipTeeth', (0.12, 0.11, 0.10), 0.5, 0.3)
    ZP = pmat('ZipPull', (0.78, 0.79, 0.80), 0.3, 0.8)
    return P, R, F, Z, ZP

# ----------------------------------------------------------------------------------------------------------- the puffer
def sup(t, n=3.0):
    c, s = math.cos(t), math.sin(t)
    return math.copysign(abs(c) ** (2 / n), c), math.copysign(abs(s) ** (2 / n), s)

def quilted(name, z0, z1, a0, b0, nb, puff, m, nu=48, nv=None, n=3.4, flare=0.0, cx=0.0):
    """a superellipse tube z0..z1 whose half-widths bulge out between nb seams (the puffer's baffles)"""
    nv = nv or nb * 6
    def f(u, v):
        t = u * 2 * PI; sx, sy = sup(t, n); z = z0 + (z1 - z0) * v
        bul = puff * math.sin(PI * ((v * nb) % 1.0)) ** 0.7
        fl = flare * (1 - v) ** 2
        return (cx + (a0 + bul + fl) * sx, (b0 + bul + fl * 0.5) * sy, z)
    o = grid(name, nu, nv, f, m, uv_fn=lambda u, v: (u * 3.0, v * (z1 - z0) * 1.2), closed_u=True)
    solidify(o, 0.035); return o

def solidify(o, t):
    md = o.modifiers.new('so', 'SOLIDIFY'); md.thickness = t; md.offset = -1
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.modifier_apply(modifier='so'); return o

def ring_cap(name, z, a, b, ha, hb, m, n=3.4, nu=48, rise=0.0):
    def f(u, v):
        t = u * 2 * PI; sx, sy = sup(t, n); ra, rb = a + (ha - a) * v, b + (hb - b) * v
        return (ra * sx, rb * sy, z + rise * v)
    return grid(name, nu, 3, f, m, uv_fn=lambda u, v: (u * 3, v), closed_u=True)

def puffer_torso(M):
    P, R, F, Z, ZP = M; parts = []
    # body: x half 1.0 + 0.09 clearance, depth 0.5 + 0.1; 5 baffles from the hem (-1.12) to the shoulders (0.98)
    parts.append(quilted('PufBody', -1.06, 0.98, 1.085, 0.6, 5, 0.055, P, flare=0.02))
    parts.append(ring_cap('PufShoulder', 0.98, 1.1, 0.62, 0.7, 0.56, P, rise=0.05))
    hem = quilted('PufHem', -1.18, -1.04, 1.1, 0.615, 1, 0.0, R, nv=2); parts.append(hem)
    # stand collar (low: tops out under the chin, y 1.08) in rib
    col = quilted('PufCollar', 0.98, 1.09, 0.71, 0.58, 1, 0.012, P, nv=3, n=2.6); parts.append(col)
    # zip down the front (+Y) with a narrow placket
    parts.append(box('PufPlacket', (0.16, 0.05, 2.22), (0, 0.655, -0.08), P, 0.015, 2))
    parts.append(box('PufTeeth', (0.05, 0.05, 2.18), (0, 0.675, -0.08), Z, 0.0, 1))
    # welt pockets (slanted)
    for s in (-1, 1):
        o = box(f'PufWelt{s}', (0.42, 0.05, 0.08), (0.58 * s, 0.665, -0.62), R, 0.015, 2); o.rotation_euler.y = 0.35 * s; parts.append(o)
    body = joinp('CoatTorsoMesh', parts)
    g = group('Coat_Torso', [body])
    zp = joinp('ZipPullMesh', [box('ZipTab', (0.1, 0.035, 0.2), (0, 0.71, 0.86), ZP, 0.012, 2), torus('ZipRing', 0.04, 0.012, (0, 0.71, 0.98), ZP, (PI / 2, 0, 0), 10, 5)])
    group('Zip', [zp], (0, 0.71, 0.98), g)
    # the hood, down on the back: a soft quilted shell + the fur ring round its opening (facing up / back)
    h = blob('PufHoodShell', 1.0, (0, -0.8, 0.86), P, (0.74, 0.3, 0.36), 28, 14); noisy(h, 0.012, 9, 3.0)
    fur = torus('PufHoodFur', 0.62, 0.11, (0, -0.76, 1.02), F, (0.35, 0, 0), 36, 10); fur.scale = (1.0, 0.55, 1.0)
    bpy.context.view_layer.objects.active = fur; bpy.ops.object.transform_apply(scale=True); noisy(fur, 0.025, 4, 9.0)
    group('Coat_Hood', [joinp('CoatHood', [h, fur])])
    # (alternative to the hood, for long hair: Mia) a fur collar ring round the stand collar
    def fc(u, v):
        t = u * 2 * PI; sx, sy = sup(t, 2.6); ph = v * 2 * PI; r = 0.085 * (1 + 0.1 * math.sin(t * 11))
        return ((0.74 + r * math.cos(ph)) * sx, (0.61 + r * math.cos(ph)) * sy, 1.04 + r * math.sin(ph) * 0.8)
    fco = grid('FurCollarRing', 48, 10, fc, F, uv_fn=lambda u, v: (u * 6, v), closed_u=True); noisy(fco, 0.012, 6, 12.0)
    group('Coat_FurCollar', [joinp('CoatFurCollar', [fco])])
    return g

def puffer_arm(M, s):
    P, R, F, Z, ZP = M; cx = 0.5 * s
    sl = quilted(f'PufSleeve{s}', -0.92, 0.5, 0.575, 0.575, 4, 0.05, P, nu=32, n=3.0, cx=cx)
    capo = ring_cap(f'PufSleeveCap{s}', 0.5, 0.6, 0.6, 0.0, 0.0, P, n=3.0, nu=32, rise=0.06)
    for v in capo.data.vertices: v.co.x += cx
    cuffo = quilted(f'PufCuff{s}', -1.0, -0.88, 0.585, 0.585, 1, 0.0, R, nu=32, nv=2, n=3.0, cx=cx)
    arm = joinp(f'CoatArm{"LR"[s > 0]}Mesh', [sl, capo, cuffo])
    return group(f'Coat_Arm{"LR"[s > 0]}', [arm])

def build_puffer():
    reset(); seed(1601); M = mats()
    puffer_torso(M); puffer_arm(M, -1); puffer_arm(M, 1)
    finish('t16_puffer')

# ----------------------------------------------------------------------------------------------------------- beanie
def build_beanie():
    reset(); seed(1602)
    K = tmat('Knit', lambda: knit_arr(256, 3, 18), key='t16_knit_grey', rough=1.0)
    KC = tmat('KnitCuff', lambda: rib_arr(256, 4, 36, 0.86), key='t16_rib_light', rough=1.0)
    PM = tmat('Pom', lambda: fur_arr(128, 5, (0.95, 0.95, 0.95)), key='t16_pom', rough=1.0)
    Rr, Hd = 0.292, 0.25
    def dome(u, v):
        a = 2 * PI * u; ph = v * PI / 2; rr = Rr * math.cos(ph) * (1 + 0.025 * math.sin(a * 9) * (1 - v))
        return (rr * math.cos(a), rr * math.sin(a) * 1.02, 0.085 + Hd * math.sin(ph) * (1 + 0.06 * max(0, math.sin(a))))
    grid('Crown', 44, 12, dome, K, (lambda u, v: (u * 3, v * 1.2)), True, True)
    def cuff(u, v):
        a = 2 * PI * u; rr = Rr + 0.016 + 0.008 * math.sin(v * PI)
        return (rr * math.cos(a), rr * math.sin(a) * 1.02, 0.1 * v - 0.005)
    grid('Cuff', 44, 4, cuff, KC, (lambda u, v: (u * 6, v * 0.5)), True, True)
    def lip(u, v):
        a = 2 * PI * u; rr = Rr + 0.024 - 0.026 * v
        return (rr * math.cos(a), rr * math.sin(a) * 1.02, 0.095 + 0.006 * v)
    grid('CuffTop', 44, 1, lip, KC, None, True, True)
    p = blob('Pompom', 0.085, (0, 0.01, 0.085 + Hd + 0.06), PM, (1, 1, 0.92), 18, 12); noisy(p, 0.012, 7, 40.0)
    finish('t16_beanie')

# ----------------------------------------------------------------------------------------------------------- scarf
def build_scarf():
    reset(); seed(1603)
    SC = tmat('Scarf', lambda: scarf_arr(), key='t16_scarf', rough=1.0)
    FR = tmat('Fringe', lambda: rib_arr(128, 9, 24, 0.8), key='t16_fringe', rough=1.0)
    def make(name, a, b, dy):
        parts = []
        # the wrap: two soft rolls round the neck, the lower one resting on the shoulders (torso top z 1.0)
        for k, (z, r) in enumerate([(1.06, 0.13), (1.2, 0.115)]):
            def f(u, v, z=z, r=r, k=k):
                t = u * 2 * PI; sx, sy = sup(t, 2.6); ph = v * 2 * PI
                rr = r * (1 + 0.08 * math.sin(t * 3 + k))
                ox, oy = (a + rr * math.cos(ph) * 0.9) * sx, (b + rr * math.cos(ph) * 0.9) * sy
                return (ox, oy + 0.04 * max(0, sy) * k, z + rr * math.sin(ph) * 0.85 - 0.05 * max(0, sy))
            o = grid(f'{name}Wrap{k}', 40, 10, f, SC, uv_fn=lambda u, v: (u * 4, v), closed_u=True); parts.append(o)
        # two tails down the left chest (wearer's left = -x), slightly apart, a little sway outward at the end
        for k, (x0, L) in enumerate([(-0.34, 1.05), (-0.58, 0.85)]):
            def f(u, v, x0=x0, L=L):
                w = 0.17; x = x0 + (u - 0.5) * 2 * w + 0.05 * v * v; z = 0.98 - L * v
                y = dy + 0.03 * math.sin(PI * u) + 0.02 * v
                return (x, y, z)
            o = grid(f'{name}Tail{k}', 6, 10, f, SC, uv_fn=lambda u, v: (u * 0.8, v * 2.2)); solidify(o, 0.05); parts.append(o)
            for q in range(5):   # fringe
                xq = x0 - 0.13 + q * 0.065 + 0.05; zq = 0.98 - L
                parts.append(rod(f'{name}Fr{k}{q}', (xq, dy + 0.0, zq), (xq + 0.01, dy + 0.01, zq - 0.13), 0.016, FR, 5))
        return group(name, [joinp(name + 'Mesh', parts)])
    make('Scarf', 0.6, 0.5, 0.56)          # over a bare R6 torso (front face y 0.5)
    make('ScarfCoat', 0.72, 0.62, 0.72)    # over t16_puffer (front ~0.66, the zip placket 0.68)
    finish('t16_scarf')

# ----------------------------------------------------------------------------------------------------------- earmuffs
def build_earmuffs():
    reset(); seed(1604)
    MF = tmat('MuffFur', lambda: fur_arr(128, 11, (0.95, 0.95, 0.95)), key='t16_muff', rough=1.0)
    BD = pmat('MuffBand', (0.18, 0.18, 0.2), 0.45, 0.2)
    R = 0.3   # half the nominal head width + clearance (scene units, Daniel's head 0.54)
    pts = [((R + 0.01) * math.cos(a), 0.0, -0.2 + 0.225 * math.sin(a)) for a in np.linspace(0.0, PI, 17)]
    band = tube('MuffBandTube', pts, 0.014, BD, verts=8)
    band.scale = (1, 2.2, 1)   # a flat band
    bpy.context.view_layer.objects.active = band; bpy.ops.object.transform_apply(scale=True)
    P = [band]
    for s in (-1, 1):
        P.append(blob(f'Muff{s}', 0.095, (s * (R + 0.03), 0.0, -0.22), MF, (0.62, 1.0, 1.08), 18, 12))
        noisy(P[-1], 0.01, 3 + s, 40.0)
    finish('t16_earmuffs')

if __name__ == '__main__':
    for w_ in (sys.argv[1:] or ['puffer', 'beanie', 'scarf', 'earmuffs']): globals()['build_' + w_]()
