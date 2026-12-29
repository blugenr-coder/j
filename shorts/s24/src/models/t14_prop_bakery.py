# #14 PROPS: THE BAKER'S KITCHEN (lines 6-8, 41-42: Dad is a baker). Props to dress the family kitchen (home14.js) as a baker's.
#   t14_prop_oven        a brick bread oven 1.7 wide x 1.4 deep x 2.3 tall: a plastered base with a wood store, a brick dome face
#                        with an arched mouth and an iron door hanging open on one hinge, a crack down the bricks ("OVEN
#                        BROKEN"), soot over the mouth, a flue pipe (front -Y)
#   t14_prop_flour_sacks three burlap sacks stacked (one slumped, one open with flour heaped in its mouth and a tin scoop), flour
#                        spilled on the floor round them (~1.3 x 0.9)
#   t14_prop_worktable   a baker's bench 2.2 x 0.9 x 1.0: a thick worn butcher-block top dusted with flour, a dough ball, a
#                        rolling pin, a bench scraper, a ceramic mixing bowl, a stack of bread tins on the shelf below
#   t14_prop_peel        a long wooden bread peel 1.6 (leans on a wall; origin = its handle foot)
#   t14_prop_counter_set countertop clutter (0.9 wide): a flour canister, a sugar jar, a utensil crock (whisk, spoons), a folded tea
#                        towel, a small bread board with a cut loaf
# Run: python3 src/models/t14_prop_bakery.py [name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_prop_kit import *
import t14_prop_bread as BR

def burlap(size=128, seed=61):
    return tex_fabric(size, (0.72, 0.58, 0.40), None, seed, weave=0.18)

def plaster(size=256, seed=62):
    n = noise(size, size, seed); return np.clip(np.zeros((size, size, 3)) + np.array([0.86, 0.80, 0.70]) * (0.85 + 0.25 * n[..., None]), 0, 1)

def bricks_warm(size=256, seed=63):
    img = Image.new('RGB', (size, size), (150, 136, 120)); d = ImageDraw.Draw(img); R = rng(seed)
    for r in range(16):
        off = (r % 2) * 16
        for c in range(-1, 9):
            g = R.random(); d.rectangle([c * 32 + off + 2, r * 16 + 2, c * 32 + off + 30, r * 16 + 14], fill=(int(150 + 40 * g), int(70 + 25 * g), int(48 + 16 * g)))
    return np.asarray(img).astype(np.float32) / 255

def butcher(size=256, seed=64):
    a = KF.tex_wood(size, (0.66, 0.46, 0.26), 8, seed) if hasattr(KF, 'tex_wood') else tex_wood(size, (0.66, 0.46, 0.26), 8, seed)
    R = rng(seed); fl = np.clip((noise(size, size, seed + 1, (4, 8, 16)) - 0.5) * 2.5, 0, 1)[..., None] * 0.55   # flour dust
    return np.clip(a * (1 - fl) + np.array([0.96, 0.94, 0.9]) * fl, 0, 1)

def build_oven():
    fresh()
    PL = tmat('OvenPlaster', 'oven_plaster', plaster, 0.9); BK = tmat('OvenBrick', 'oven_brick', bricks_warm, 0.85)
    IR = pmat('OvenIron', (0.12, 0.11, 0.11), 0.5, 0.7); SOOT = pmat('OvenSoot', (0.04, 0.035, 0.03), 1.0); WD = wood('OvenLogs', (0.48, 0.32, 0.18), 65, 2)
    W, D = 1.7, 1.4
    box('base', (W, D, 0.95), (0, 0, 0.475), PL, bevel=0.05)
    box('store', (W * 0.7, 0.05, 0.6), (0, -D / 2 - 0.0, 0.45), SOOT, bevel=0.01, segs=1)
    for k in range(5): rot(cyl(f'log{k}', 0.07, W * 0.62, (-0.0, -D / 2 + 0.25 + (k % 2) * 0.05, 0.25 + 0.12 * (k // 2) + 0.05 * (k % 2)), WD, verts=10), 0, math.pi / 2, 0)
    box('hearth', (W + 0.12, D + 0.1, 0.12), (0, 0, 1.0), PL, bevel=0.03)
    # the dome: a lathe (r, z) half-ellipsoid behind a brick face wall with the arched mouth
    d = lth('dome', [(0.0, 1.06), (0.8, 1.06), (0.78, 1.4), (0.66, 1.72), (0.42, 1.95), (0.0, 2.04)], BK, 32); d.scale = (W / 1.6, D / 1.6, 1); cyl_uv(d, 6, 4)
    face = prism('face', [(-W / 2, 1.06), (W / 2, 1.06), (W / 2, 2.0), (-W / 2, 2.0)], 0.22, BK, loc=(0, -D / 2 + 0.11, 0))
    uvbox(face, 1.4)
    # the mouth: a dark arch inset + an arch of header bricks
    mouth = [(-0.36, 1.1)] + [(0.36 * math.cos(math.pi * (1 - k / 12)), 1.42 + 0.3 * math.sin(math.pi * k / 12)) for k in range(13)] + [(0.36, 1.1)]
    prism('mouth', mouth, 0.05, SOOT, loc=(0, -D / 2 - 0.005, 0))
    for k in range(9):
        a = math.pi * (k / 8); x, z = 0.46 * math.cos(a), 1.42 + 0.4 * math.sin(a)
        o = box(f'arch{k}', (0.14, 0.12, 0.24), (x, -D / 2 - 0.03, z), BK, bevel=0.02, segs=1); o.rotation_euler = (0, -(a - math.pi / 2), 0)
    # soot plume above the mouth (a dark decal), the crack (a zig-zag of dark thin boxes down the face)
    decal('sootplume', [(-0.5, 1.7), (0.5, 1.7), (0.35, 2.0), (-0.35, 2.0)], SOOT, (0, -D / 2 - 0.012, 0))
    cr = [(0.55, 2.0), (0.48, 1.82), (0.6, 1.65), (0.52, 1.45), (0.62, 1.25), (0.56, 1.06)]
    for k in range(len(cr) - 1): beam(f'crack{k}', (cr[k][0], -D / 2 - 0.015, cr[k][1]), (cr[k + 1][0], -D / 2 - 0.015, cr[k + 1][1]), 0.025, 0.01, SOOT, bevel=0.0)
    # the iron door hanging open on its lower hinge (swung down to the left), a handle
    o = box('door', (0.62, 0.05, 0.5), (-0.62, -D / 2 - 0.12, 1.2), IR, bevel=0.02, segs=1); o.rotation_euler = (0, -1.1, 0.35)
    rod('handle', (-0.8, -D / 2 - 0.2, 1.05), (-0.65, -D / 2 - 0.2, 0.95), 0.025, IR, 8)
    # the flue
    rod('flue', (0, 0.1, 2.0), (0, 0.2, 2.9), 0.13, IR, 14); cyl('fluecap', 0.17, 0.08, (0, 0.2, 2.92), IR, verts=14)
    # a peel + a brush hook on the side
    box('hook', (0.05, 0.05, 0.3), (W / 2 + 0.03, -0.3, 1.6), IR, bevel=0.01, segs=1)
    join_all('t14_prop_oven'); done('t14_prop_oven')

# (review14 r2: "the flour sacks look like potatoes") REAL BURLAP SACKS: a flat-fronted sack body (a superellipse section, square-ish
# with rounded corners, the bottom corners pushed out into "ears", the sides bulging with the load), the top GATHERED into a neck
# with radial gathers, a twine tie wrapped round it and a frilled burlap tuft above; a coarse weave you can see; FLOUR printed on the
# front in faded red stencil with a wheat sheaf; one sack OPEN (its top rolled down into a fat cuff, white flour heaped inside, a tin
# scoop in it), a little flour heap spilled at its foot. (The soft flour dust on the floor is a decal in home14.js.)
def burlap_tex(seed, label=None, W=1024, H=512, ink=(150, 42, 34)):
    """The sack's burlap: u = around (v of the surface, 0..1 = one turn), v = up. Coarse plain weave (thread bands of uneven
    thickness, slubs, gaps), a side seam, the print centred on the front (around 0.75 = -Y)."""
    R = rng(seed); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    base = np.array([0.69, 0.55, 0.37]); n = noise(H, W, seed, (8, 16, 32, 64))
    a = np.zeros((H, W, 3)) + base * (0.82 + 0.3 * n[..., None])
    p = 7.0   # thread pitch (px)
    jx = np.sin(yy * 0.05 + seed) * 1.2; jy = np.sin(xx * 0.037 + seed * 2) * 1.2
    wx = np.cos((xx + jx) / p * math.pi) ** 2; wy = np.cos((yy + jy) / p * math.pi) ** 2
    over = (((xx + jx) // p + (yy + jy) // p) % 2).astype(np.float32)
    th = over * wx + (1 - over) * wy                                          # the thread on top at each cell, lit across its width
    gap = (np.minimum(np.abs(((xx + jx) % p) - p / 2), np.abs(((yy + jy) % p) - p / 2)) > p * 0.42).astype(np.float32)
    a = a * (0.62 + 0.5 * th[..., None]) * (1 - 0.35 * gap[..., None])
    sl = np.clip((noise(H, W, seed + 3, (32, 64)) - 0.62) * 4, 0, 1)[..., None]   # slubs: paler fibres
    a = a * (1 - 0.3 * sl) + np.array([0.86, 0.76, 0.58]) * 0.3 * sl
    seam = np.exp(-((xx - W * 0.25) / 5.0) ** 2)[..., None]                  # the side seam (at +X)
    a = a * (1 - 0.35 * seam)
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    if label:
        lab = Image.new('L', (W, H), 0); d = ImageDraw.Draw(lab); cx, cy = int(W * 0.75), int(H * 0.52)
        f = ImageFont.truetype(FONT, 64); f2 = ImageFont.truetype(FONT, 22)
        tw = d.textlength(label, font=f); d.text((cx - tw / 2, cy - 28), label, font=f, fill=255)
        for k in (-1, 1): d.line([(cx - 125, cy - 38 + (k + 1) * 62), (cx + 125, cy - 38 + (k + 1) * 62)], fill=255, width=5)
        t2 = 'FINE BAKERS'; w2 = d.textlength(t2, font=f2); d.text((cx - w2 / 2, cy + 52), t2, font=f2, fill=255)
        # the wheat sheaf above the word: a stalk fan with grain ears
        for k in range(-2, 3):
            x0, y0 = cx, cy - 36; x1, y1 = cx + k * 13, cy - 108
            d.line([(x0, y0), (x1, y1)], fill=255, width=3)
            for j in range(3): ex, ey = x1 + (x0 - x1) * j * 0.12, y1 + (y0 - y1) * j * 0.12; d.ellipse([ex - 4, ey - 8, ex + 4, ey + 3], fill=255)
        d.rectangle([cx - 16, cy - 56, cx + 16, cy - 51], fill=255)
        # printed on cloth: ink broken by the weave + wear
        la = np.asarray(lab).astype(np.float32) / 255
        la = la * (0.55 + 0.45 * th) * np.clip(1.2 - 0.9 * np.clip(noise(H, W, seed + 7, (8, 16, 32)) - 0.3, 0, 1), 0, 1) * (1 - gap * 0.6)
        im = np.asarray(img).astype(np.float32) / 255; inkc = np.array(ink) / 255
        im = im * (1 - 0.88 * la[..., None]) + inkc * 0.88 * la[..., None]; img = Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8))
    return np.asarray(img).astype(np.float32) / 255

def sack(tag, loc, M, h=0.82, w=0.30, d=0.19, slump=0.0, open_=False, rz=0.0, lean=0.0, seed=1):
    """A filled burlap sack (origin = the floor under its middle, front -Y). open_: the top rolled down into a cuff."""
    neck0, neck1 = (0.72, 0.84) if not open_ else (0.8, 0.86)
    def P(u, v):
        a = 2 * math.pi * v; ca, sa = math.cos(a), math.sin(a)
        ex = 2 / 3.4; X = math.copysign(abs(ca) ** ex, ca); Y = math.copysign(abs(sa) ** ex, sa)   # a rounded-square section
        z = h * u
        if u < 0.1: k = math.sqrt(max(0.0, 1 - ((0.1 - u) / 0.1) ** 2)); bw, bd = 0.82 + 0.18 * k, 0.55 + 0.45 * k; z = h * 0.1 * (1 - (1 - u / 0.1) ** 2)   # the rounded bottom
        else: bw, bd = 1.0, 1.0
        bul = 1 + 0.07 * math.sin(math.pi * min(1.0, u / neck0)) * (1 + 0.8 * slump)       # the load bulges the middle
        ear = 1 + 0.10 * max(0.0, abs(ca) - 0.7) * max(0.0, 1 - u / 0.25)                   # bottom corners pushed out
        W_, D_ = w * bw * bul * ear, d * bd * bul * (1 + 0.25 * slump)
        if not open_:
            if u > neck0:   # the gather: in to the neck, then the frilled tuft above the tie
                if u < neck1: t = (u - neck0) / (neck1 - neck0); s_ = 1 - 0.8 * (t ** 0.7); W_ *= s_; D_ *= s_ * 1.2 + 0.0 * t
                else: t = (u - neck1) / (1 - neck1); s_ = 0.2 + 0.32 * t ** 0.8; W_ = w * s_; D_ = w * s_ * 0.8
            gk = max(0.0, min(1.0, (u - neck0 + 0.08) / 0.1)); r = 1 + 0.10 * gk * math.sin(a * 13 + seed)
            if u > 0.96: r *= 1 + 0.18 * math.sin(a * 9 + seed * 2)                          # the frayed frill
            W_ *= r; D_ *= r
        else:
            if u > neck0:   # the cuff: the top rolled out and down (a fat lip a little wider than the body)
                t = (u - neck0) / (1 - neck0); W_ *= 1.06 + 0.1 * math.sin(math.pi * t); D_ *= 1.1 + 0.14 * math.sin(math.pi * t)
                z = h * (neck0 + 0.06 * math.sin(math.pi * t)) - 0.012 * t
        wr = 0.012 * math.sin(u * 23 + a * 3 + seed) * math.sin(a * 7)                       # fabric wrinkles
        x = X * (W_ + wr) + slump * (u ** 2) * 0.12; y = Y * (D_ + wr)
        return (x, y, z * (1 - 0.18 * slump * u))
    # u around by ARC LENGTH of the section (the rounded-square param bunches at the corners and stretches the face middle: the
    # print's letters spread apart); the table is the mid-height section
    ex = 2 / 3.4; N = 720; pts = []
    for k in range(N + 1):
        a = 2 * math.pi * k / N; ca, sa = math.cos(a), math.sin(a); pts.append((w * math.copysign(abs(ca) ** ex, ca), d * math.copysign(abs(sa) ** ex, sa)))
    acc = [0.0]
    for k in range(N): acc.append(acc[-1] + math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]))
    # anchored so the face middle (a = 3pi/2, -Y) stays at u 0.75
    def S(v):
        f = v * N; i = min(N - 1, int(f)); t = f - i; L = acc[i] + (acc[i + 1] - acc[i]) * t
        return 0.75 + (L - acc[int(0.75 * N)]) / acc[N]
    o = surf(tag, 30, 40, P, M, UV=lambda u, v: (S(v), u))
    bm = bmesh.new(); bm.from_mesh(o.data); e = [x for x in bm.edges if x.is_boundary]; bmesh.ops.holes_fill(bm, edges=e, sides=0); bm.to_mesh(o.data); bm.free()
    o.location = loc; o.rotation_euler = (0, lean, rz); return o, h * neck1

def build_sacks():
    fresh(); FL = pmat('Flour', (0.97, 0.96, 0.93), 1.0); TIN = pmat('Tin', (0.72, 0.73, 0.75), 0.3, 0.9)
    TW = tmat('Twine', 'twine', lambda: tex_fabric(64, (0.58, 0.44, 0.26), None, 66, weave=0.3), 0.95)
    BU = [tmat(f'Burlap{k}', f'burlap_r2_{k}', lambda k=k, L=L: burlap_tex(70 + k, L), 0.96) for k, L in enumerate(['FLOUR', 'FLOUR', 'FLOUR', None])]
    def tie(tag, x, y, z, rz, r=0.07):
        torus(tag, r, 0.014, (x, y, z), TW); torus(tag + 'b', r * 0.98, 0.013, (x, y, z + 0.025), TW)
        for s in (-1, 1): rod(f'{tag}e{s}', (x + 0.02 * s, y - r, z), (x + 0.05 * s, y - r - 0.04, z - 0.13), 0.008, TW, 5)
    # back row: two standing sacks; in front: the OPEN one (left) and one slumped against the right sack
    _, n1 = sack('s1', (-0.36, 0.16, 0), BU[0], 1.0, 0.29, 0.18, rz=0.12, seed=1); tie('t1', -0.36, 0.16, n1 - 0.01, 0)
    _, n2 = sack('s2', (0.30, 0.2, 0), BU[1], 0.94, 0.28, 0.18, rz=-0.18, seed=2); tie('t2', 0.30, 0.2, n2 - 0.01, 0)
    sack('s3', (0.42, -0.24, 0), BU[2], 0.62, 0.28, 0.18, slump=0.8, rz=-0.45, lean=0.28, seed=3)
    so, _ = sack('s4', (-0.42, -0.36, 0), BU[3], 0.6, 0.27, 0.18, open_=True, rz=0.25, seed=4)
    # the flour heaped in the open sack's mouth (a mound filling the cuff) + the scoop
    zt = 0.6 * 0.8
    surf('heap', 8, 28, lambda u, v: (-0.42 + 0.27 * u * math.cos(2 * math.pi * v), -0.36 + 0.18 * u * math.sin(2 * math.pi * v), zt + 0.08 * (1 - u * u) ** 1.3 + 0.006 * math.sin(v * 40) * u), FL)
    rod('scoop', (-0.36, -0.36, zt + 0.06), (-0.5, -0.45, zt + 0.2), 0.055, TIN, 14); rod('scoophandle', (-0.5, -0.45, zt + 0.2), (-0.6, -0.52, zt + 0.3), 0.016, TIN, 6)
    # a little flour spilled at its foot (a low soft mound + a few lumps)
    surf('spill', 6, 30, lambda u, v: (-0.36 + 0.16 * u * math.cos(2 * math.pi * v) * (1 + 0.3 * math.sin(5 * math.pi * v)), -0.6 + 0.09 * u * math.sin(2 * math.pi * v) * (1 + 0.2 * math.sin(3 * math.pi * v)), 0.002 + 0.05 * (1 - u) ** 2), FL)
    for k, (x, y) in enumerate(((-0.14, -0.66), (-0.56, -0.66))): blob(f'lump{k}', 0.02, (x, y, 0.008), FL, scale=(1.2, 1, 0.5))
    join_all('t14_prop_flour_sacks'); done('t14_prop_flour_sacks')

def rolling_pin(tag, loc, rz, M, H_):
    o = rot(cyl(tag, 0.06, 0.5, loc, M, verts=20), 0, math.pi / 2, rz)
    for s in (-1, 1):
        rr = rot(cyl(tag + f'h{s}', 0.025, 0.16, (loc[0] + s * 0.32 * math.cos(rz), loc[1] + s * 0.32 * math.sin(rz), loc[2]), H_, verts=10), 0, math.pi / 2, rz)
    return o

def build_table():
    fresh(); TOP = tmat('Butcher', 'butcher', butcher, 0.8); WD = wood('BenchWood', (0.46, 0.30, 0.17), 66, 3, vertical=True)
    DOUGH = pmat('Dough', (0.95, 0.88, 0.74), 0.85); PIN = wood('PinWood', (0.78, 0.6, 0.38), 67, 1); FL = pmat('FlourDust', (0.97, 0.96, 0.93), 1.0)
    CER = pmat('Ceramic', (0.42, 0.58, 0.72), 0.3); STEEL = pmat('Steel', (0.72, 0.74, 0.76), 0.3, 0.9); TINS = pmat('BreadTin', (0.38, 0.38, 0.4), 0.45, 0.8)
    W, D, Hh = 2.2, 0.9, 1.0
    box('top', (W, D, 0.12), (0, 0, Hh - 0.06), TOP, bevel=0.03)
    for sx in (-1, 1):
        for sy in (-1, 1): box(f'leg{sx}{sy}', (0.1, 0.1, Hh - 0.12), (sx * (W / 2 - 0.1), sy * (D / 2 - 0.1), (Hh - 0.12) / 2), WD, bevel=0.015, segs=1)
    box('shelf', (W - 0.15, D - 0.15, 0.05), (0, 0, 0.22), WD, bevel=0.01, segs=1)
    for k in range(3): box(f'tin{k}', (0.42, 0.22, 0.14), (-0.6 + k * 0.08, 0.05 - k * 0.02, 0.32 + k * 0.14), TINS, bevel=0.015, segs=1)
    blob('dough', 0.17, (-0.35, -0.05, Hh + 0.07), DOUGH, scale=(1.2, 1.0, 0.55), seg=20, rings=12)
    surf('flourpatch', 4, 28, lambda u, v: (-0.1 + 0.7 * u * math.cos(2 * math.pi * v) * (1 + 0.15 * math.sin(5 * math.pi * v)), -0.05 + 0.32 * u * math.sin(2 * math.pi * v), Hh + 0.003), FL)
    rolling_pin('pin', (0.25, -0.12, Hh + 0.06), 0.35, PIN, PIN)
    box('scraper', (0.16, 0.012, 0.11), (0.6, -0.25, Hh + 0.006), STEEL, bevel=0.003, segs=1).rotation_euler = (math.pi / 2, 0, 0.5)
    lth('bowl', [(0.0, 0.0), (0.12, 0.0), (0.22, 0.06), (0.26, 0.18), (0.24, 0.19), (0.2, 0.08), (0.0, 0.03)], CER, 32, loc=(0.75, 0.18, Hh))
    blob('dough2', 0.16, (0.75, 0.18, Hh + 0.12), DOUGH, scale=(1, 1, 0.5), seg=16, rings=10)
    BR.loaf_at('cooling', BR.LOAF_A, 'loafA', (-0.75, 0.22, Hh), rz=0.4, s=1.0)
    join_all('t14_prop_worktable'); done('t14_prop_worktable')

def build_peel():
    fresh(); WD = wood('PeelWood', (0.66, 0.48, 0.28), 68, 1, vertical=True)
    rod('handle', (0, 0, 0), (0, 0, 1.1), 0.03, WD, 10)
    prism('blade', [(-0.2, 1.08), (0.2, 1.08), (0.24, 1.3), (0.22, 1.5), (0.0, 1.56), (-0.22, 1.5), (-0.24, 1.3)], 0.025, WD)
    join_all('t14_prop_peel'); done('t14_prop_peel')

def build_counter():
    fresh(); CER = pmat('Canister', (0.9, 0.88, 0.82), 0.35); LID = pmat('Lid', (0.55, 0.36, 0.2), 0.6); GL = pmat('JarGlass', (0.8, 0.86, 0.9), 0.1)
    SU = pmat('Sugar', (0.98, 0.98, 0.98), 0.9); CROCK = pmat('Crock', (0.36, 0.46, 0.34), 0.4); WD = wood('SpoonWood', (0.7, 0.52, 0.3), 69, 1)
    TW = tmat('Towel', 'towel', lambda: tex_fabric(128, (0.96, 0.95, 0.92), (0.30, 0.48, 0.70), 70, check=4), 0.95); STEEL = pmat('Whisk', (0.75, 0.76, 0.78), 0.3, 0.9)
    INK = tmat('CanLabel', 'canlabel', lambda: can_label(), 0.5)
    cyl('can', 0.11, 0.3, (-0.32, 0, 0.15), CER, verts=24); cyl('canlid', 0.115, 0.04, (-0.32, 0, 0.32), LID, verts=24); blob('knob', 0.03, (-0.32, 0, 0.35), LID)
    decal('canlab', rect(0.14, 0.1), INK, (-0.32, -0.112, 0.16))
    cyl('jar', 0.08, 0.2, (-0.08, 0.06, 0.1), GL, verts=20); cyl('sugar', 0.072, 0.14, (-0.08, 0.06, 0.07), SU, verts=20); cyl('jarlid', 0.085, 0.03, (-0.08, 0.06, 0.215), LID, verts=20)
    lth('crock', [(0.0, 0.0), (0.09, 0.0), (0.1, 0.18), (0.11, 0.2), (0.0, 0.2)], CROCK, 20, loc=(0.18, 0.1, 0))
    for k, a in enumerate((-0.25, 0.1, 0.35)): rod(f'spoon{k}', (0.18, 0.1, 0.1), (0.18 + 0.15 * math.sin(a), 0.1 + 0.06 * math.cos(a * 3), 0.42), 0.012, WD, 6)
    blob('spoonhead', 0.035, (0.18 + 0.15 * math.sin(0.35), 0.1 + 0.06 * math.cos(1.05), 0.44), WD, scale=(1, 0.6, 1.4))
    for k in range(5): rot(torus(f'wh{k}', 0.04, 0.003, (0.18 + 0.15 * math.sin(-0.25), 0.1 + 0.06 * math.cos(-0.75), 0.46), STEEL, maj=12, mino=3), 0, 0, k * math.pi / 5).rotation_euler.x = math.pi / 2
    box('towel', (0.3, 0.2, 0.04), (0.42, -0.08, 0.02), TW, bevel=0.015, segs=2)
    box('board', (0.36, 0.24, 0.03), (0.1, -0.22, 0.015), WD, bevel=0.01, segs=1)
    BR.loaf_at('cutloaf', BR.LOAF_B, 'loafB', (0.08, -0.22, 0.03), rz=0.1, s=0.7)
    join_all('t14_prop_counter_set'); done('t14_prop_counter_set')

def can_label(W=128, H=96):
    img = Image.new('RGB', (W, H), (232, 226, 210)); d = ImageDraw.Draw(img); f = ImageFont.truetype(FONT, 26)
    w = d.textlength('FLOUR', font=f); d.text(((W - w) / 2, 32), 'FLOUR', font=f, fill=(70, 90, 130)); return np.asarray(img).astype(np.float32) / 255

ALL = {'t14_prop_oven': build_oven, 't14_prop_flour_sacks': build_sacks, 't14_prop_worktable': build_table, 't14_prop_peel': build_peel, 't14_prop_counter_set': build_counter}
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if not a.startswith('-')] or list(ALL)
    for n in want: ALL[n]()
