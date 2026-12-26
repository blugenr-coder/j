# #14 PROPS: THE BREAD (docs/audit14 REDO_PLAN V5). Golden, crusty, scored loaves; a burnt one for the last line; baskets; a rack.
#   t14_prop_loaf        a batard 0.46 long (X), 0.25 wide, 0.17 high: domed, three diagonal scores with lifted "ears" and pale crumb
#                        in the cuts, a crust gradient (dark gold top, golden sides, pale floury bottom), flour dust, blisters.
#                        Origin = the centre of its BOTTOM, length along X (matches SET.bread's contract).
#   t14_prop_loaf_b      a second batard (different seed / four scores, a little longer and lower)
#   t14_prop_boule       a round loaf 0.34 across with a cross score
#   t14_prop_baguette    0.92 long, 0.13 wide, five long scores
#   t14_prop_loaf_burnt  the "little burnt" one: the batard's shape, crust nearly black at the ends and the bottom, char spots
#                        and blackened ears on top, still recognisably a loaf (dark brown middle)
#   t14_prop_basket      Dad's bread basket: origin = the HANDLE TOP (it hangs from his hand); an oval wicker basket (rim z -0.62,
#                        bottom z -0.95, 1.3 x 0.92), a gingham cloth over the rim, three loaves + a baguette in it
#   t14_prop_bread_bowl  the kitchen table's basket: a low round wicker bowl (0.86 across), a cloth, four loaves (origin = bottom)
#   t14_prop_bread_rack  a bakery rack: a wooden frame 1.6 wide, 2.1 tall, 4 slatted shelves loaded with loaves / boules /
#                        baguettes (origin = floor centre, front -Y)
# Run: python3 src/models/t14_prop_bread.py [name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_prop_kit import *

# ------------------------------------------------------------------ the loaf shape + its crust texture (shared parametrisation)
# s in [-1, 1] along the loaf (x = s L/2), th around it (th = 2 pi v; th = pi/2 = the top). y_n = cos(th) (across), top = sin(th).
class Loaf:
    def __init__(s, L=0.46, W=0.25, Hh=0.17, p=2.2, slashes=None, seed=1, burnt=0.0, flour=1.0):
        s.L, s.W, s.Hh, s.p, s.seed, s.burnt, s.flour = L, W, Hh, p, seed, burnt, flour
        # slash = (s centre, y centre, direction (ds, dy) unit, half length, half width)
        s.sl = slashes if slashes is not None else [(-0.52, 0.0, (0.42, -0.91), 0.85, 0.2), (0.0, 0.0, (0.42, -0.91), 0.9, 0.2), (0.52, 0.0, (0.42, -0.91), 0.85, 0.2)]
    def prof(s, sv):   # 0..1 thickness along the loaf
        return max(0.0, 1 - abs(sv) ** s.p) ** 0.5
    def cut(s, sv, yn):  # groove 0..1 and the signed across-cut coordinate (for the ear)
        g, side = 0.0, 0.0
        for (sc, yc, (ds, dy), hl, hw) in s.sl:
            a = (sv - sc) * ds + (yn - yc) * dy          # along the cut
            b = -(sv - sc) * dy + (yn - yc) * ds         # across the cut
            if abs(a) > hl: continue
            taper = (1 - (a / hl) ** 2) ** 0.6
            w = hw * taper
            if w <= 0: continue
            gg = math.exp(-(b / max(1e-4, w)) ** 2 * 1.6) * taper
            if gg > g: g, side = gg, b / max(1e-4, w)
        return g, side
    def P(s, u, v):
        sv = 2 * u - 1; th = 2 * math.pi * v; pr = s.prof(sv)
        yn, tp = math.cos(th), math.sin(th)
        x = sv * s.L / 2
        y = yn * s.W / 2 * pr
        if tp >= 0: z = s.Hh * pr * (tp ** 0.75) * (0.86 + 0.14 * (1 - sv * sv))
        else: z = -0.012 * pr * (-tp) ** 2
        # the scores: a groove into the dome + an ear lifted on one side
        if tp > 0.15:
            g, side = s.cut(sv, yn)
            if g > 0.02:
                depth = 0.055 * g * pr; ear = 0.03 * max(0.0, side) * g * pr
                z += -depth + ear * 1.4; y += yn * 0.0
        # gentle lumpiness (hand-shaped)
        z += 0.004 * math.sin(sv * 9 + s.seed) * math.sin(th * 3) * pr
        return (x, y, max(z, -0.012) + 0.012)
    def tex(s, W=512, H=256):
        R = rng(s.seed); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        u = (xx + 0.5) / W; v = 1 - (yy + 0.5) / H; sv = 2 * u - 1; th = 2 * math.pi * v; tp = np.sin(th); yn = np.cos(th)
        top = np.clip(tp, 0, 1); bot = np.clip(-tp, 0, 1)
        c_top = np.array([0.56, 0.31, 0.09]); c_side = np.array([0.80, 0.53, 0.20]); c_bot = np.array([0.72, 0.56, 0.34])
        a = c_side[None, None] * (1 - top[..., None] ** 0.8) + c_top[None, None] * top[..., None] ** 0.8
        a = a * (1 - bot[..., None] ** 0.5) + c_bot * bot[..., None] ** 0.5
        endk = np.clip((np.abs(sv) - 0.72) / 0.28, 0, 1)[..., None]               # ends bake darker
        a = a * (1 - 0.35 * endk)
        n = noise(H, W, s.seed + 11, (8, 16, 32, 64)); a = a * (0.86 + 0.26 * n[..., None])
        # the cuts: pale crumb, the ear lip dark-baked
        G = np.zeros((H, W)); SD = np.zeros((H, W))
        for j in range(H):
            for i in range(0, W):
                if tp[j, i] <= 0.12: continue
                g, sd = s.cut(sv[j, i], yn[j, i]); G[j, i] = g; SD[j, i] = sd
        crumb = np.array([0.98, 0.88, 0.64]); lip = np.array([0.40, 0.20, 0.07])
        gk = np.clip(G * 1.9 - 0.15, 0, 1)[..., None]
        a = a * (1 - gk) + crumb * gk * (0.9 + 0.15 * n[..., None])
        lk = (np.clip(G * 2.2, 0, 1) * (1 - np.clip(G * 1.6 - 0.25, 0, 1)) * (SD > 0))[..., None]
        a = a * (1 - 0.8 * lk) + lip * 0.8 * lk
        # blisters: tiny darker dots on the top crust
        img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
        for k in range(70):
            x, y = int(R.integers(0, W)), int(R.integers(int(H * 0.55), int(H * 0.95))); r = int(R.integers(1, 3))
            d.ellipse([x - r, y - r, x + r, y + r], fill=(140, 72, 28))
        # flour: dusty white on the top (heavier along the ridge), finer specks elsewhere
        if s.flour > 0:
            for k in range(int(500 * s.flour)):
                x = int(R.integers(0, W)); y = int(H * (0.75 + 0.16 * R.standard_normal())) % H; r = R.random()
                c = int(200 + 30 * R.random()); d.point((x, y), fill=(c, c - 6, c - 18)) if r < 0.7 else d.ellipse([x - 1, y - 1, x + 1, y + 1], fill=(c, c - 6, c - 18))
            fl = Image.new('L', (W, H), 0); fd = ImageDraw.Draw(fl)
            for k in range(int(40 * s.flour)):
                x = int(R.integers(0, W)); y = int(H * (0.75 + 0.08 * R.standard_normal())); rx, ry = int(R.integers(8, 30)), int(R.integers(3, 9))
                fd.ellipse([x - rx, y - ry, x + rx, y + ry], fill=int(70 + 60 * R.random()))
            fl = fl.filter(ImageFilter.GaussianBlur(4)); img = Image.composite(Image.new('RGB', (W, H), (240, 232, 214)), img, fl)
        a = np.asarray(img).astype(np.float32) / 255
        if s.burnt > 0:
            b = s.burnt; char = np.array([0.07, 0.05, 0.04])
            # a LITTLE burnt: over-baked dark brown all over, black at the tips, along the bottom edge and on the ears, char spots
            a = a * (1 - 0.5 * b) + np.array([0.26, 0.12, 0.05]) * 0.5 * b
            k = np.clip(np.clip((np.abs(sv) - 0.62) / 0.3, 0, 1) + np.clip((bot - 0.15) * 2.5, 0, 1) * 0.9 + np.clip((0.12 - np.abs(tp)) * 6, 0, 1) * 0.6, 0, 1)
            spots = np.clip((noise(H, W, s.seed + 21, (8, 16, 32)) - 0.56) * 4, 0, 1) * (top > 0.2)
            k = np.clip(np.maximum(k, spots * 0.85 + lk[..., 0] * 0.95), 0, 1) * b
            a = a * (1 - k[..., None]) + char * k[..., None]
        return np.clip(a, 0, 1)

def make_loaf(name, lf, key, nu=56, nv=44):
    m = tmat(name + 'Crust', key, lambda: lf.tex(), rough=0.78)
    o = surf(name, nu, nv, lambda u, v: lf.P(u, v), m)
    outward(o); return o

LOAF_A = lambda: Loaf(seed=1)
LOAF_B = lambda: Loaf(L=0.5, W=0.24, Hh=0.15, seed=2, slashes=[(-0.62, 0.02, (0.45, -0.89), 0.7, 0.18), (-0.21, -0.02, (0.45, -0.89), 0.8, 0.18), (0.21, 0.02, (0.45, -0.89), 0.8, 0.18), (0.62, -0.02, (0.45, -0.89), 0.7, 0.18)])
BOULE = lambda: Loaf(L=0.34, W=0.34, Hh=0.17, p=2.0, seed=3, slashes=[(0, 0, (1, 0), 0.7, 0.13), (0, 0, (0, 1), 0.7, 0.13)])
BAGUETTE = lambda: Loaf(L=0.92, W=0.13, Hh=0.095, p=6.0, seed=4, slashes=[(-0.64 + k * 0.32, 0.0, (0.55, -0.83), 0.42, 0.22) for k in range(5)])
BURNT = lambda: Loaf(seed=5, burnt=1.0, flour=0.25)

SINGLE = {'t14_prop_loaf': (LOAF_A, 'loafA'), 't14_prop_loaf_b': (LOAF_B, 'loafB'), 't14_prop_boule': (BOULE, 'boule'),
          't14_prop_baguette': (BAGUETTE, 'baguette'), 't14_prop_loaf_burnt': (BURNT, 'burnt')}

def build_single(name):
    fresh(); mk, key = SINGLE[name]; o = make_loaf('Loaf', mk(), key); o.name = name
    o.data.materials[0].name = 'BreadBurnt' if 'burnt' in name else 'Bread'
    done(name)

def loaf_at(tag, mk, key, loc, rz=0.0, rx=0.0, ry=0.0, s=1.0):
    o = make_loaf(tag, mk(), key); o.scale = (s, s, s); o.rotation_euler = (rx, ry, rz); o.location = loc; return o

def wicker_basket(tag, rx, ry, z0, z1, M, n=40):
    """An oval wicker basket wall + floor (lathe-like, outward-flared), rim roll; returns the parts."""
    def P(u, v):
        a = 2 * math.pi * v; z = z0 + (z1 - z0) * u; fl = 0.82 + 0.18 * u ** 0.8
        return (rx * fl * math.cos(a), ry * fl * math.sin(a), z)
    wall = surf(tag + 'Wall', 6, n, P, M, UV=lambda u, v: (v * 6, u * 1.2)); wall.data.materials[0] = M
    # thickness: an inner wall a little in
    def Pi(u, v):
        x, y, z = P(u, v); return (x * 0.94, y * 0.94, z)
    inner = surf(tag + 'In', 6, n, Pi, M, UV=lambda u, v: (v * 6, u * 1.2))
    for f in inner.data.polygons: f.flip()
    floor = surf(tag + 'Floor', 1, n, lambda u, v: (rx * 0.82 * u * math.cos(2 * math.pi * v), ry * 0.82 * u * math.sin(2 * math.pi * v), z0 + 0.01), M)
    rim = tube(tag + 'Rim', [(rx * math.cos(2 * math.pi * k / 48), ry * math.sin(2 * math.pi * k / 48), z1) for k in range(49)], 0.028, M, verts=8)
    base = tube(tag + 'Base', [(rx * 0.82 * math.cos(2 * math.pi * k / 48), ry * 0.82 * math.sin(2 * math.pi * k / 48), z0 + 0.01) for k in range(49)], 0.022, M, verts=8)
    return [wall, inner, floor, rim, base]

def lining(tag, rx, ry, z0, z1, M, over=0.07, flaps=4, seed=3):
    """A cloth lining the basket: across the floor, up the inner wall, over the rim and a little down outside, with flaps
    (the square cloth's corners) hanging lower at flaps evenly spaced angles."""
    def P(u, v):
        a = 2 * math.pi * v; ca, sa = math.cos(a), math.sin(a); fl = lambda t: 0.82 + 0.18 * t ** 0.8
        crn = max(0.0, math.cos(flaps * (a - math.pi / 4))) ** 6
        if u < 0.35: t = u / 0.35; r = t * 0.78; return (rx * r * ca, ry * r * sa, z0 + 0.02 + 0.03 * t * t)
        if u < 0.75: t = (u - 0.35) / 0.4; f = fl(t) * 0.92; z = z0 + 0.05 + (z1 - z0 - 0.04) * t; return (rx * f * ca, ry * f * sa, z + 0.006 * math.sin(a * 11 + seed))
        if u < 0.85: t = (u - 0.75) / 0.1; f = 0.93 + 0.12 * t; return (rx * f * ca, ry * f * sa, z1 + 0.035 * math.sin(math.pi * t))
        t = (u - 0.85) / 0.15; f = 1.05 + 0.03 * t; return (rx * f * ca, ry * f * sa, z1 - (over + 0.12 * crn) * t + 0.01 * math.sin(a * 9 + seed))
    return surf(tag, 40, 64, P, M, UV=lambda u, v: (v * 4, u * 2))

def draped_cloth(tag, rx, ry, z, M, drop=0.12, seed=3):
    """A square cloth laid over an oval rim: the middle sags in, the corners hang over the edge."""
    R = rng(seed); nx = 22
    def P(u, v):
        x = (u - 0.5) * 2; y = (v - 0.5) * 2; r = math.hypot(x / 1.0, y / 1.0)
        X, Y = x * rx * 1.05, y * ry * 1.05; zz = z - 0.03 * (1 - r ** 2) * 0
        e = max(abs(x), abs(y))
        if e > 0.8: k = (e - 0.8) / 0.2; X *= 1 - 0.12 * k; Y *= 1 - 0.12 * k; zz = z - drop * k ** 1.3
        zz += 0.008 * math.sin(u * 17 + seed) * math.sin(v * 13)
        return (X, Y, zz)
    return surf(tag, nx, nx, P, M, close_v=False)

def build_basket():
    fresh(); WK = tmat('Wicker', 'wicker', lambda: tex_wicker(256, 8), rough=0.9)
    CL = tmat('Cloth', 'gingham', lambda: tex_fabric(128, (0.94, 0.92, 0.86), (0.78, 0.18, 0.16), 9, check=8), rough=0.95)
    parts = wicker_basket('B', 0.62, 0.43, -0.95, -0.62, WK)
    # the handle: an arch over the long axis, two twisted strands
    for k in (-1, 1):
        pts = [(0.56 * math.cos(math.pi * t / 20), 0.02 * k, -0.62 + 0.62 * math.sin(math.pi * t / 20) - 0.035) for t in range(21)]
        tube(f'H{k}', [(x, y + 0.018 * math.sin(i * 1.4) * k, z) for i, (x, y, z) in enumerate(pts)], 0.024, WK, verts=8)
    # the cloth: tucked in on one side, a corner hanging over the front rim
    lining('Cloth', 0.62, 0.43, -0.95, -0.62, CL, over=0.08)
    loaf_at('L1', LOAF_A, 'loafA', (-0.24, 0.06, -0.70), rz=0.35, ry=-0.12, s=1.15)
    loaf_at('L2', LOAF_B, 'loafB', (0.18, -0.08, -0.70), rz=-0.3, ry=0.15, s=1.1)
    loaf_at('L3', BOULE, 'boule', (0.05, 0.16, -0.66), rz=0.0, s=1.05)
    loaf_at('L4', BAGUETTE, 'baguette', (0.05, 0.05, -0.56), rz=0.12, ry=-0.55, s=1.0)
    join_all('t14_prop_basket'); done('t14_prop_basket')

def build_bowl():
    fresh(); WK = tmat('Wicker', 'wicker', lambda: tex_wicker(256, 8), rough=0.9)
    CL = tmat('Cloth', 'linen', lambda: tex_fabric(128, (0.93, 0.89, 0.80), (0.42, 0.55, 0.74), 12, check=6), rough=0.95)
    wicker_basket('W', 0.43, 0.43, 0.0, 0.2, WK)
    lining('Cloth', 0.43, 0.43, 0.0, 0.2, CL, over=0.06, seed=5)
    loaf_at('L1', LOAF_A, 'loafA', (-0.12, -0.08, 0.13), rz=0.6, ry=0.18, s=0.95)
    loaf_at('L2', LOAF_B, 'loafB', (0.12, 0.08, 0.13), rz=-0.5, ry=-0.15, s=0.9)
    loaf_at('L3', BOULE, 'boule', (0.06, -0.14, 0.12), s=0.8)
    loaf_at('L4', LOAF_A, 'loafA', (-0.04, 0.14, 0.2), rz=2.4, rx=0.25, s=0.85)
    join_all('t14_prop_bread_bowl'); done('t14_prop_bread_bowl')

def build_rack():
    fresh(); WD = wood('RackWood', (0.52, 0.34, 0.18), 21, 3, vertical=True); WD2 = wood('RackSlat', (0.60, 0.42, 0.24), 22, 2)
    W, D, Hh = 1.6, 0.55, 2.1
    for sx in (-1, 1):
        for sy in (-1, 1): box(f'post{sx}{sy}', (0.09, 0.09, Hh), (sx * W / 2, sy * D / 2, Hh / 2), WD, bevel=0.015, segs=1)
        box(f'cap{sx}', (0.1, D + 0.1, 0.06), (sx * W / 2, 0, Hh + 0.03), WD, bevel=0.015, segs=1)
    R = rng(31); shelves = [0.32, 0.82, 1.32, 1.8]
    for k, z in enumerate(shelves):
        for sy in (-1, 1): box(f'rail{k}{sy}', (W, 0.06, 0.06), (0, sy * D / 2, z - 0.03), WD, bevel=0.012, segs=1)
        for j in range(6): box(f'slat{k}{j}', (W - 0.04, 0.07, 0.025), (0, -D / 2 + 0.05 + j * (D - 0.1) / 5, z), WD2, bevel=0.008, segs=1)
        x = -W / 2 + 0.2
        kind = k % 3
        while x < W / 2 - 0.15:
            if kind == 0: loaf_at(f'l{k}_{x:.2f}', LOAF_A if R.random() < 0.5 else LOAF_B, 'loafA', (x + 0.02, (R.random() - 0.5) * 0.12, z + 0.015), rz=math.pi / 2 + (R.random() - 0.5) * 0.3, s=0.95); x += 0.3
            elif kind == 1: loaf_at(f'b{k}_{x:.2f}', BOULE, 'boule', (x + 0.05, (R.random() - 0.5) * 0.14, z + 0.015), rz=R.random() * 3, s=0.95); x += 0.34
            else:
                for j in range(3): loaf_at(f'g{k}_{j}', BAGUETTE, 'baguette', (0.06 * (R.random() - 0.5), -D / 2 + 0.12 + j * 0.15, z + 0.015), rz=(R.random() - 0.5) * 0.08, s=1.45)
                break
    # a tag board at the top
    box('board', (W * 0.6, 0.03, 0.22), (0, -D / 2 - 0.02, Hh - 0.1), WD2, bevel=0.01, segs=1)
    join_all('t14_prop_bread_rack'); done('t14_prop_bread_rack')

ALL = {**{k: (lambda k=k: build_single(k)) for k in SINGLE}, 't14_prop_basket': build_basket, 't14_prop_bread_bowl': build_bowl, 't14_prop_bread_rack': build_rack}
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if not a.startswith('-')] or list(ALL)
    for n in want: ALL[n]()
    print('STATS', STATS if 'STATS' in globals() else '')
