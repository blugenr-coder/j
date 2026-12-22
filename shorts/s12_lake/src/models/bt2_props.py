# boat2 hand props, lake-era style (docs/ASSETS.md 4.5, 4.9 pancakes, 4.10). Run: python3 bt2_props.py [names...]
#   bt2_name_bowl   glass fishbowl 1.0 across x 0.85 tall, ~80 folded paper slips heaped to 3/4, names in pencil (no DANIEL).
#                   Origin at the foot. Empties GripL GripR (two hands, at the sides), Grip (the foot), SlipTop.
#   bt2_knife       fisherman's fillet knife 0.38 long, origin = Grip (the fist): blade DOWN (-Z), edge toward -Y.
#                   Sheath: separate mesh over the blade (hide it when the knife is drawn).
#   bt2_rope_coil   a flaked rope coil 0.6 across on the floor (origin at the bottom centre).
#   bt2_paint_can   0.32 tall dented can, green/cream label, white drips; Bail pivot (Grip empty at its top); Lid on the ground.
#   bt2_paint_brush wooden handle, steel ferrule, white-loaded bristles; origin = Grip (mid handle), bristles down (-Z).
#   bt2_ladder      3.0 wooden A-frame step ladder, paint splats; origin on the ground between the feet.
#   bt2_boat_key    brass key 0.18 on a cork float stamped with a sailing boat; origin = Grip (the key ring).
#   bt2_wallet      worn brown leather wallet, open, empty, with stitching and 3 coins; origin bottom centre.
#   bt2_pancakes    6 pancakes 0.9 across on a cream plate with a painted rim, syrup, butter, berries, a fork.
from bt2kit import *
import bmesh

def lthm(name, prof, m, segs=32, loc=(0, 0, 0)):
    o = lathe(name, prof, m, segs, loc); return o

def lathe_uv(o, vscale=1.0):
    """cylindrical UVs for a lathe object: u around, v = z"""
    me = o.data; lay = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        us = []
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; us.append(((math.atan2(c.y, c.x) / (2 * PI)) % 1.0, c.z * vscale))
        if max(u for u, _ in us) - min(u for u, _ in us) > 0.5: us = [(u + 1 if u < 0.5 else u, v) for u, v in us]
        for li, uv in zip(p.loop_indices, us): lay.data[li].uv = uv
    return o

def font(path, size): return ImageFont.truetype(path, size)

# ====================================================================== name bowl
NAMES = ['TOM', 'LILY', 'MIA', 'SAM', 'ANNA', 'BEN', 'NOAH', 'LUCY', 'OWEN', 'ELLA', 'MAX', 'ZOE', 'LEO', 'IVY', 'FINN', 'NORA',
         'JAKE', 'RUBY', 'ADAM', 'MAYA', 'ELI', 'CORA', 'HUGO', 'ALBA', 'OSCAR', 'MILA', 'LUKE', 'ISLA', 'SETH', 'GRACE', 'AMOS', 'JUNE']
def slip_atlas(S=1024, n=8):
    img = Image.new('RGB', (S, S), (236, 228, 206)); d = ImageDraw.Draw(img); r = np.random.default_rng(5)
    c = S // n; HF = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    for k in range(n * n):
        x0, y0 = (k % n) * c, (k // n) * c; tone = int(r.uniform(-14, 10))
        d.rectangle((x0, y0, x0 + c - 1, y0 + c - 1), fill=(236 + tone, 228 + tone, 204 + tone))
        d.line((x0 + c // 2, y0 + 4, x0 + c // 2, y0 + c - 4), fill=(206 + tone, 196 + tone, 170 + tone), width=2)   # the fold
        if k < len(NAMES) * 2 and r.random() < 0.85:
            nm = NAMES[k % len(NAMES)]; f = font(HF, int(c * 0.2))
            tw = d.textlength(nm, font=f); d.text((x0 + c / 2 + 6 + (c / 2 - 12 - tw) / 2, y0 + c * 0.38), nm, font=f, fill=(78, 74, 70))
    return to_arr(img.filter(ImageFilter.GaussianBlur(0.6)))

def build_name_bowl():
    reset(); rng_ = np.random.default_rng(71)
    G = glass('Glass', (0.86, 0.93, 0.96), 0.22, 0.04)
    RIM = glass('BowlRim', (0.92, 0.97, 1.0), 0.45, 0.03)
    SL = tmat('Slip', slip_atlas, rough=0.9)
    # bowl: outer up, rolled rim, inner down (closed glass wall); short foot
    R, CZ, ZT, RT = 0.5, 0.47, 0.80, 0.34
    out = [(0.2, 0.0), (0.22, 0.02), (0.2, 0.05), (0.1, 0.07), (0.11, 0.1)]
    for k in range(1, 25):
        a = -PI / 2 + 0.35 + (PI - 0.35 - math.asin((ZT - CZ) / R) * -1 - PI / 2 + PI / 2) * 0  # placeholder
    # sphere section from the stem (z 0.1) to the opening (z ZT)
    a0 = math.asin((0.1 - CZ) / R); a1 = math.asin((ZT - CZ) / R)
    for k in range(25):
        a = a0 + (a1 - a0) * k / 24; out.append((R * math.cos(a), CZ + R * math.sin(a)))
    inner = []
    for k in range(24, -1, -1):
        a = a0 + (a1 - a0) * k / 24; inner.append(((R - 0.012) * math.cos(a), CZ + (R - 0.012) * math.sin(a)))
    inner.append((0.0, 0.11))
    lthm('Bowl', out + inner, G, 48)
    torus('Rim', RT + 0.005, 0.022, (0, 0, ZT + 0.008), RIM, maj=48, mino=10)
    # slips: folded papers heaped inside to ~3/4 (z up to ~0.62), clear of the glass
    def inside(p, m=0.06):
        return (p.x ** 2 + p.y ** 2 + (p.z - CZ) ** 2) < (R - m) ** 2 and p.z > 0.13
    n = 0; tries = 0; obs = []
    while n < 82 and tries < 4000:
        tries += 1
        z = 0.14 + (0.62 - 0.14) * rng_.random() ** 0.7; rr = (R - 0.07) * math.sqrt(max(0, 1 - ((z - CZ) / (R - 0.07)) ** 2)) * math.sqrt(rng_.random())
        a = rng_.uniform(0, 2 * PI); c = Vector((rr * math.cos(a), rr * math.sin(a), z))
        w, h = rng_.uniform(0.11, 0.15), rng_.uniform(0.06, 0.08); fold = rng_.uniform(0.25, 0.9)
        rot = Euler((rng_.uniform(-1.2, 1.2), rng_.uniform(-1.2, 1.2), rng_.uniform(0, 2 * PI))).to_matrix()
        k = int(rng_.integers(0, 64)); cu, cv = (k % 8) / 8, 1 - (k // 8 + 1) / 8
        V = []; UV = []
        for i in range(3):
            for j in range(2):
                x = (i / 2 - 0.5) * w; yy = 0; zz = (j - 0.5) * h
                if i != 1: yy = math.sin(fold) * w / 2 * 0.6
                xx = x * (math.cos(fold) if i != 1 else 1)
                p = c + rot @ Vector((xx, yy + 0.004 * math.sin(j * 3 + i), zz))
                V.append(p); UV.append((cu + (0.04 + 0.92 * i / 2) / 8, cv + (0.08 + 0.84 * j) / 8))
        if not all(inside(p) for p in V): continue
        F = [(0, 2, 3, 1), (2, 4, 5, 3)]
        obs.append(mesh_from(f'Slip{n}', V, F, SL, UV, False)); n += 1
    join_group('Slips', obs)
    empty('GripL', (0, R + 0.02, CZ)); empty('GripR', (0, -R - 0.02, CZ)); empty('Grip', (0, 0, 0.03)); empty('SlipTop', (0, 0, 0.62))
    print('slips', n); finish('bt2_name_bowl')

# ====================================================================== knife
def build_knife():
    reset(); rng_ = np.random.default_rng(72)
    STEEL = metal('Steel', (0.62, 0.63, 0.64), 0.32, 0.85); EDGE = metal('SteelEdge', (0.9, 0.9, 0.92), 0.15, 0.9)
    HND = woodm('KnifeHandle', (0.45, 0.28, 0.16), 81, 0.2, 0.55, 0.8); BR = metal('Brass', (0.80, 0.58, 0.24), 0.32, 0.65)
    LTH = tmat('Leather', lambda: np.clip(np.array([0.32, 0.19, 0.11]) * (0.75 + 0.45 * fbm(256, 82, (8, 16, 32, 64)))[..., None], 0, 1), rough=0.7)
    CORD = ropem('Lanyard', (0.55, 0.15, 0.1))
    # blade: a tapered, slightly curved flat profile in the YZ plane (spine +Y), thin in X; tip at z -0.22
    prof = []
    for k in range(13):
        t = k / 12; z = -0.012 - 0.208 * t
        spine = 0.012 - 0.006 * t + 0.01 * math.sin(t * PI) * 0.2; edge = -0.016 + 0.014 * t ** 2.2 + 0.006 * math.sin(t * PI)
        if k == 12: spine = edge = -0.004
        prof.append((z, spine, edge))
    V = []
    for z, sp, ed in prof:
        V += [(0.0035, sp, z), (-0.0035, sp, z), (0.0, ed, z)]
    F = []
    for k in range(12):
        a = 3 * k; b = a + 3
        F += [(a, b, b + 2, a + 2), (a + 1, a + 2, b + 2, b + 1), (a, a + 1, b + 1, b)]
    bl = mesh_from('Blade', V, F, STEEL, [(v[1] * 10, v[2] * 4) for v in V], False)
    # bright bevel on the edge: a thin strip
    EV = []
    for z, sp, ed in prof[:-1]: EV += [(0.0015, ed + 0.003, z), (-0.0015, ed + 0.003, z), (0, ed - 0.0005, z)]
    EF = [(3 * k, 3 * k + 3, 3 * k + 5, 3 * k + 2) for k in range(11)] + [(3 * k + 1, 3 * k + 2, 3 * k + 5, 3 * k + 4) for k in range(11)]
    mesh_from('Edge', EV, EF, EDGE, None, False)
    box('Bolster', (0.014, 0.034, 0.014), (0, -0.001, -0.005), BR, 0.003, 1)
    # handle: an oval rod with rivets, a lanyard loop at the end
    h = lth('Handle', [(0.0, 0.0), (0.0145, 0.003), (0.016, 0.04), (0.0155, 0.1), (0.0175, 0.14), (0.013, 0.152), (0.0, 0.153)], HND, 16)
    h.scale = (0.62, 1.0, 1.0)
    for zz in (0.035, 0.11): cyl(f'Rivet{zz}', 0.0045, 0.022, (0, 0, zz), BR, 8).rotation_euler = (0, PI / 2, 0)
    torus('Lanyard', 0.022, 0.004, (0, 0, 0.172), CORD, rot=(0, PI / 2, 0), maj=14, mino=5)
    # the sheath (separate, over the blade)
    sh = lth('SheathBody', [(0.0, -0.245), (0.012, -0.23), (0.02, -0.12), (0.022, -0.02), (0.022, 0.012), (0.0, 0.013)], LTH, 14)
    sh.scale = (0.4, 1.0, 1.0); sh.name = 'Sheath'
    for k in range(9): ico(f'Stitch{k}', 0.0025, (0, -0.021, -0.02 - k * 0.025), pmat('Stitch', (0.85, 0.78, 0.6), 0.8), sub=1)
    st = [o for o in bpy.context.scene.objects if o.name.startswith('Stitch')]; st.append(sh); join_group('Sheath', st)
    # set every part so the GRIP (mid handle) is the origin: shift all down by 0.075
    for o in bpy.context.scene.objects:
        if o.type == 'MESH': o.location.z -= 0.075
    empty('Grip', (0, 0, 0))
    finish('bt2_knife')

# ====================================================================== rope coil
def build_rope_coil():
    reset(); R_ = ropem('Rope', (0.62, 0.52, 0.36))
    pts = []; n = 5; r0 = 0.11
    for k in range(n * 40 + 1):
        t = k / 40; ang = 2 * PI * t; rr = 0.3 - 0.01 * (t % 1) - 0.0 * t
        lay = int(t); rr = 0.29 - 0.045 * (lay % 2) * 0 - 0.0
        z = 0.035 + 0.06 * t + 0.01 * math.sin(ang * 3)
        rr = 0.28 + 0.012 * math.sin(ang * 2 + lay)
        pts.append((rr * math.cos(ang), rr * math.sin(ang), z))
    tail = [pts[-1], (0.33, -0.05, 0.32), (0.4, -0.15, 0.1), (0.48, -0.32, 0.03), (0.62, -0.42, 0.03)]
    tube('Coil', pts, 0.035, R_, 8, 6.0); tube('Tail', tail, 0.035, R_, 8, 6.0)
    finish('bt2_rope_coil')

# ====================================================================== paint can + brush
def can_label(W=512, H=160):
    img = Image.new('RGB', (W, H), (232, 224, 200)); d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, 34), fill=(46, 100, 70)); d.rectangle((0, H - 34, W, H), fill=(46, 100, 70))
    f = font(F_SANS, 40); d.text((40, 52), 'MARINE  GLOSS', font=f, fill=(46, 100, 70))
    f2 = font(F_SANS, 22); d.text((44, 104), 'BRILLIANT WHITE  ·  2.5 L', font=f2, fill=(60, 60, 55))
    a = to_arr(img); g = fbm(512, 91, (8, 16, 32))[:H, :W]
    return np.clip(a * (0.85 + 0.2 * g)[..., None], 0, 1)

def build_paint_can():
    reset(); rng_ = np.random.default_rng(73)
    TIN = metal('Tin', (0.70, 0.70, 0.68), 0.35, 0.8); LAB = tmat('CanLabel', can_label, rough=0.6)
    WH = pmat('PaintWhite', (0.95, 0.94, 0.9), 0.15); WIREM = metal('Wire', (0.3, 0.31, 0.33), 0.35, 0.6)
    R, Hh = 0.13, 0.32
    c = lthm('Can', [(0.0, 0.0), (R - 0.006, 0.0), (R, 0.008), (R, Hh - 0.012), (R + 0.006, Hh - 0.004), (R - 0.012, Hh), (R - 0.012, Hh - 0.015), (0.0, Hh - 0.015)], TIN, 36)
    for v in c.data.vertices:   # a dent on one side
        a = math.atan2(v.co.y, v.co.x); d = math.exp(-((a - 0.9) / 0.35) ** 2) * math.exp(-((v.co.z - 0.12) / 0.06) ** 2)
        if math.hypot(v.co.x, v.co.y) > 0.05: v.co.x -= 0.018 * d * math.cos(a); v.co.y -= 0.018 * d * math.sin(a)
    lb = lthm('Label', [(R + 0.002, 0.04), (R + 0.002, 0.25)], LAB, 36); lathe_uv(lb, 1 / 0.21)
    for v in lb.data.vertices:
        a = math.atan2(v.co.y, v.co.x); d = math.exp(-((a - 0.9) / 0.35) ** 2) * math.exp(-((v.co.z - 0.12) / 0.06) ** 2); v.co.x -= 0.018 * d * math.cos(a); v.co.y -= 0.018 * d * math.sin(a)
    cyl('PaintSurf', R - 0.014, 0.004, (0, 0, Hh - 0.03), WH, 30)
    for k in range(7):  # drips over the rim, straight down
        a = rng_.uniform(0, 2 * PI); L = rng_.uniform(0.04, 0.16)
        o = blob(f'Drip{k}', 0.0075, ((R + 0.004) * math.cos(a), (R + 0.006) * math.sin(a), Hh - 0.005 - L / 2), WH, (1, 0.8, L / 0.015), 8, 6)
    rim_d = torus('RimPaint', R, 0.007, (0, 0, Hh - 0.003), WH, maj=36, mino=6)
    # wire bail: a pivot at the ear axis (Y), handle up
    for s in (-1, 1): cyl(f'Ear{s}', 0.012, 0.01, (0, s * (R + 0.004), Hh - 0.06), TIN, 10).rotation_euler = (PI / 2, 0, 0)
    pv = empty('Bail', (0, 0, Hh - 0.06))
    pts = [(0.0, -(R + 0.008), 0.0)] + [(0.0, (R + 0.015) * math.cos(a), 0.17 * math.sin(a) + 0.0) for a in np.linspace(-PI / 2 + 0.02, PI / 2 - 0.02, 18)[::-1]]
    pts = [(0.0, -(R + 0.015) * math.sin(a), 0.16 * math.cos(a) * 1.0 + 0.02) for a in np.linspace(-PI / 2, PI / 2, 20)]
    b = tube('BailWire', pts, 0.0035, WIREM, 6); b.parent = pv; b.location = (0, 0, 0)
    g = empty('Grip', (0, 0, 0.18)); g.parent = pv; g.location = (0, 0, 0.18)
    # the lid on the ground beside it, paint side up
    lthm('Lid', [(0.0, 0.004), (R + 0.004, 0.0), (R + 0.006, 0.012), (R - 0.01, 0.012), (0.0, 0.014)], TIN, 30).location = (0.24, -0.08, 0)
    cyl('LidPaint', R - 0.012, 0.003, (0.24, -0.08, 0.015), WH, 24)
    # set the can's own meshes into one; the lid stays separate ('Lid')
    parts = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.parent is None and o.name not in ('Lid', 'LidPaint')]
    join_group('PaintCan', parts); join_group('Lid', [bpy.data.objects['Lid'], bpy.data.objects['LidPaint']])
    finish('bt2_paint_can')

def build_paint_brush():
    reset()
    HND = woodm('BrushHandle', (0.70, 0.50, 0.28), 84, 0.0, 0.4, 0.6); FER = metal('Ferrule', (0.72, 0.72, 0.74), 0.25, 0.85)
    BRI = pmat('Bristle', (0.30, 0.24, 0.16), 0.8); WH = pmat('PaintWhite', (0.95, 0.94, 0.9), 0.15)
    h = lth('Handle', [(0.0, 0.0), (0.014, 0.005), (0.016, 0.05), (0.011, 0.12), (0.013, 0.2), (0.008, 0.215), (0.0, 0.216)], HND, 14); h.scale = (1.0, 0.55, 1)
    box('Ferrule', (0.06, 0.02, 0.05), (0, 0, -0.02), FER, 0.004, 1)
    box('Bristles', (0.056, 0.016, 0.06), (0, 0, -0.072), BRI, 0.006, 2)
    o = box('Paint', (0.06, 0.02, 0.04), (0, 0, -0.088), WH, 0.008, 2)
    for k in range(3): blob(f'Drop{k}', 0.006, (-0.018 + k * 0.018, 0, -0.112 - k * 0.006), WH, (1, 1, 2.2), 8, 6)
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH': ob.location.z -= 0.08
    empty('Grip', (0, 0, 0))
    finish('bt2_paint_brush')

# ====================================================================== ladder
def build_ladder():
    reset(); rng_ = np.random.default_rng(74)
    W_ = woodm('LadderWood', (0.66, 0.50, 0.32), 85, 0.35, 0.8, 0.7); WH = pmat('PaintWhite', (0.95, 0.94, 0.9), 0.2)
    GRN = pmat('PaintGreen', (0.16, 0.36, 0.28), 0.25); IRON = metal('Iron', (0.06, 0.06, 0.07), 0.45, 0.6)
    H_, sp = 2.95, 0.75     # height, feet spread front/back from the centre
    ang = math.atan2(sp, H_)
    for side in (-1, 1):   # front (-Y) has the steps, back (+Y) the rear legs
        for x in (-0.3, 0.3):
            beam(f'Rail{side}{x}', (x * (1.0 + 0.25), side * sp, 0.0), (x, side * 0.06, H_), 0.07, 0.035, W_)
    for k in range(7):  # flat steps on the front
        t = (k + 1) / 8; z = H_ * t; y = -sp * (1 - t) - 0.06 * t; hw = 0.3 * (1.0 + 0.25 * (1 - t))
        plank(f'Step{k}', (2 * hw + 0.02, 0.14, 0.03), (0, y, z), W_, 0.006, long_axis=0)
    for k in range(3):
        t = (k + 1) / 4; z = H_ * t * 0.8; y = sp * (1 - t * 0.8); hw = 0.3 * (1.0 + 0.25 * (1 - t * 0.8))
        rod(f'Brace{k}', (-hw, y, z), (hw, y, z), 0.016, W_, 8)
    plank('Top', (0.72, 0.3, 0.04), (0, 0, H_ + 0.02), W_, 0.008, long_axis=0)
    for s in (-1, 1): rod(f'Spreader{s}', (s * 0.27, -sp * 0.55, H_ * 0.45), (s * 0.27, sp * 0.55, H_ * 0.45), 0.008, IRON, 6)
    # paint splats (flat little blobs on the steps and rails)
    for k in range(26):
        t = rng_.uniform(0.1, 0.98); z = H_ * t; x = rng_.uniform(-0.3, 0.3); y = -sp * (1 - t) - 0.075 - 0.002
        m = WH if rng_.random() < 0.7 else GRN; r = rng_.uniform(0.008, 0.025)
        o = blob(f'Splat{k}', r, (x, y, z), m, (1, 0.25, rng_.uniform(0.8, 1.6)), 8, 6)
    finish('bt2_ladder')

# ====================================================================== key
def cork_tag(S=256):
    a = np.array([0.72, 0.55, 0.34]) * (0.8 + 0.35 * fbm(S, 95, (16, 32, 64, 128)))[..., None]
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img); c = (70, 44, 24)
    # a stamped sailing boat: hull, mast, two sails, waves
    d.polygon([(70, 160), (186, 160), (168, 184), (88, 184)], fill=c); d.line((128, 64, 128, 160), fill=c, width=5)
    d.polygon([(132, 70), (132, 152), (180, 152)], fill=c); d.polygon([(124, 84), (124, 152), (88, 152)], fill=c)
    for k in range(3): d.arc((60 + k * 48, 186, 108 + k * 48, 210), 200, 340, fill=c, width=4)
    return to_arr(img)

def build_boat_key():
    reset()
    BR = metal('Brass', (0.80, 0.58, 0.24), 0.3, 0.75); CK = tmat('CorkTag', cork_tag, rough=0.85); RING = metal('Ring', (0.7, 0.7, 0.72), 0.3, 0.85)
    torus('KeyRing', 0.022, 0.0028, (0, 0, 0), RING, rot=(PI / 2, 0, 0), maj=18, mino=6)
    # key: bow (a round head with a hole) + blade with bitting, lying in the XZ plane hanging down (-Z)
    torus('KeyBow', 0.016, 0.006, (0, 0, -0.035), BR, rot=(PI / 2, 0, 0), maj=16, mino=6)
    box('Shank', (0.012, 0.004, 0.11), (0, 0, -0.105), BR, 0.0015, 1)
    for k, h in enumerate((0.006, 0.01, 0.004, 0.012, 0.007)): box(f'Bit{k}', (h, 0.004, 0.008), (0.006 + h / 2, 0, -0.12 - k * 0.009), BR, 0.001, 1)
    # cork float tag on a short chain, beside the key
    torus('TagRing', 0.012, 0.002, (-0.03, 0, -0.02), RING, rot=(PI / 2, 0, 0), maj=14, mino=5)
    o = cyl('Cork', 0.03, 0.022, (-0.045, 0, -0.08), CK, 18); o.rotation_euler = (PI / 2, 0, 0); o.scale = (1.0, 1.0, 1.0)
    o2 = box('CorkFloat', (0.06, 0.024, 0.095), (-0.045, 0, -0.085), CK, 0.01, 3)
    bpy.data.objects.remove(o)
    me = o2.data; lay = me.uv_layers[0] if len(me.uv_layers) else me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; lay.data[li].uv = (0.5 + (c.x) / 0.07, 0.5 + (c.z) / 0.105)
    empty('Grip', (0, 0, 0))
    finish('bt2_boat_key')

# ====================================================================== wallet
def build_wallet():
    reset(); rng_ = np.random.default_rng(76)
    def leather(S=256):
        a = np.array([0.36, 0.21, 0.12]) * (0.72 + 0.4 * fbm(S, 96, (8, 16, 32, 64, 128)))[..., None]
        img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
        for k in range(0, S, 10): d.line((k, 12, k + 5, 12), fill=(214, 186, 140), width=2); d.line((k, S - 12, k + 5, S - 12), fill=(214, 186, 140), width=2)
        for k in range(0, S, 10): d.line((12, k, 12, k + 5), fill=(214, 186, 140), width=2); d.line((S - 12, k, S - 12, k + 5), fill=(214, 186, 140), width=2)
        return to_arr(img)
    LT = tmat('WalletLeather', leather, rough=0.65); IN = pmat('WalletInside', (0.22, 0.13, 0.08), 0.75)
    COIN = metal('Coin', (0.78, 0.6, 0.3), 0.3, 0.85); COIN2 = metal('CoinSilver', (0.7, 0.7, 0.7), 0.3, 0.85)
    for s in (-1, 1):
        o = box(f'Leaf{s}', (0.21, 0.19, 0.012), (s * 0.108, 0, 0.006), LT, 0.004, 2); o.rotation_euler.y = -s * 0.07
        me = o.data; lay = me.uv_layers[0] if len(me.uv_layers) else me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li in p.loop_indices:
                c = me.vertices[me.loops[li].vertex_index].co; lay.data[li].uv = (0.5 + c.x / 0.21, 0.5 + c.y / 0.19)
        box(f'Pocket{s}', (0.18, 0.14, 0.004), (s * 0.108, -0.02, 0.014 + 0.007 * s * 0), IN, 0.002, 1)
    box('Spine', (0.02, 0.19, 0.016), (0, 0, 0.004), LT, 0.006, 2)
    for k, (x, y, m) in enumerate([(0.22, 0.12, COIN), (0.26, 0.07, COIN2), (-0.24, 0.13, COIN)]):
        cyl(f'Coin{k}', 0.018, 0.004, (x, y, 0.002), m, 18)
    finish('bt2_wallet')

# ====================================================================== pancakes
def pancake_top(S=256):
    y, x = np.mgrid[0:S, 0:S] / (S - 1) - 0.5; r = np.sqrt(x * x + y * y) * 2
    brown = np.array([0.62, 0.36, 0.14]); gold = np.array([0.86, 0.62, 0.30]); pale = np.array([0.93, 0.80, 0.55])
    g = fbm(S, 97, (8, 16, 32, 64)); k = np.clip(r / 0.9, 0, 1)
    a = brown * (1 - k[..., None]) + gold * k[..., None]
    a = a * (0.8 + 0.35 * g[..., None]); a = np.where((r > 0.88)[..., None], pale * (0.9 + 0.15 * g[..., None]), a)
    spots = fbm(S, 98, (32, 64)) > 0.78; a = np.where(spots[..., None], a * 0.82, a)
    return np.clip(a, 0, 1)

def plate_tex(S=256):
    y, x = np.mgrid[0:S, 0:S] / (S - 1) - 0.5; r = np.sqrt(x * x + y * y) * 2
    a = np.ones((S, S, 3)) * np.array([0.95, 0.92, 0.84])
    ring = (np.abs(r - 0.86) < 0.025) | (np.abs(r - 0.78) < 0.008); a[ring] = (0.70, 0.30, 0.18)
    return a

def build_pancakes():
    reset(); rng_ = np.random.default_rng(77)
    TOP = tmat('PancakeTop', pancake_top, rough=0.65); EDGE = tmat('PancakeEdge', lambda: np.clip(np.array([0.78, 0.52, 0.24]) * (0.8 + 0.35 * fbm(128, 99, (8, 16, 32)))[..., None], 0, 1), rough=0.75)
    SY = pmat('Syrup', (0.42, 0.16, 0.03), 0.12); BUT = pmat('Butter', (0.98, 0.88, 0.5), 0.35)
    PL = tmat('Plate', plate_tex, rough=0.25); BER = pmat('Berry', (0.35, 0.05, 0.18), 0.25); BER2 = pmat('BerryRed', (0.7, 0.08, 0.1), 0.25)
    FORK = metal('Steel', (0.75, 0.75, 0.77), 0.25, 0.9)
    p = lthm('Plate', [(0.0, 0.0), (0.3, 0.0), (0.34, 0.012), (0.46, 0.035), (0.5, 0.05), (0.49, 0.056), (0.44, 0.042), (0.32, 0.024), (0.0, 0.024)], PL, 48)
    me = p.data; lay = me.uv_layers.new(name='UVMap')
    for pp in me.polygons:
        for li in pp.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; lay.data[li].uv = (0.5 + c.x, 0.5 + c.y)
    z = 0.026; R0 = 0.45 * 0.9 / 0.9 * 1.0
    for k in range(6):
        r = 0.42 + rng_.uniform(-0.015, 0.012); h = 0.052 + rng_.uniform(-0.006, 0.006); off = (rng_.normal(0, 0.012), rng_.normal(0, 0.012))
        side = lthm(f'Cake{k}', [(r - 0.02, z), (r, z + h * 0.3), (r - 0.004, z + h * 0.75), (r - 0.03, z + h)], EDGE, 40)
        side.location = (off[0], off[1], 0); lathe_uv(side, 6.0)
        top = lthm(f'CakeTop{k}', [(r - 0.03, z + h), (r * 0.5, z + h + 0.006), (0.0, z + h + 0.008)], TOP, 40); top.location = side.location
        me = top.data; lay = me.uv_layers.new(name='UVMap')
        for pp in me.polygons:
            for li in pp.loop_indices:
                c = me.vertices[me.loops[li].vertex_index].co; lay.data[li].uv = (0.5 + c.x / (2 * r), 0.5 + c.y / (2 * r))
        ztop = z + h + 0.008; z += h * 0.92
    zt = ztop + 0.002
    # syrup: a glossy pool on top and runs down the side, straight down
    lthm('SyrupPool', [(0.0, zt + 0.008), (0.24, zt + 0.006), (0.3, zt - 0.004)], SY, 36)
    for k in range(7):
        a = rng_.uniform(0, 2 * PI); L = rng_.uniform(0.06, 0.2); rr = 0.415
        blob(f'Run{k}', 0.016, (rr * math.cos(a), rr * math.sin(a), zt - L / 2), SY, (1, 1, L / 0.032), 8, 6)
    box('Butter', (0.1, 0.08, 0.04), (0.02, 0.01, zt + 0.02), BUT, 0.012, 2)
    for k in range(5):
        a = k * 1.3 + 0.4; blob(f'Berry{k}', 0.028, (0.16 * math.cos(a), 0.16 * math.sin(a), zt + 0.022), BER if k % 2 else BER2, (1, 1, 0.9), 10, 8)
    # fork on the plate rim
    box('ForkHandle', (0.02, 0.26, 0.008), (0.43, -0.06, 0.06), FORK, 0.004, 1).rotation_euler.z = 0.25
    finish('bt2_pancakes')

if __name__ == '__main__':
    which = sys.argv[1:] or ['name_bowl', 'knife', 'rope_coil', 'paint_can', 'paint_brush', 'ladder', 'boat_key', 'wallet', 'pancakes']
    for w_ in which: globals()['build_' + w_]()
