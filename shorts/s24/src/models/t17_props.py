# #17 "Silent After Dark": THE WORLD PROPS (world part, docs/ASSETS.md "Still to build"). Real scale (1 u = 1 m; R6 Daniel 1.95,
# Mia ~1.5, Dad 2.45). Blender Z-up, FRONT = -Y (= +Z in three.js), origin = the ground / floor centre unless noted.
#   t17_trashcan   a galvanised metal can (ribbed lathe body, two side handles, a dented rim) h 1.0 r 0.34; nodes 'Can' (origin =
#                  ground centre) and 'Lid' (origin = the lid centre on the rim, z 1.0; a domed lid with a handle). world17 tips
#                  the can over its bottom edge and lets the lid fly + roll (line 22, CRASH).
#   t17_cat        an orange blocky cat (Roblox-ish: box body, cube head with ears, a striped texture, white muzzle + chest,
#                  green eyes): nodes 'Body' (origin = between the paws on the ground), 'Head' (pivot at the neck), 'Tail' (pivot
#                  at the root), 'LegFL' / 'LegFR' / 'LegBL' / 'LegBR' (pivots at the shoulders / hips). 0.75 long, 0.5 tall.
#   t17_glass      a tumbler of water: 'Tumbler' clear glass (alpha), 'WaterIn' water, a thick base; h 0.24 r 0.085 (cartoon
#                  size so it reads in a wide two-shot). Origin = the bottom centre.
#   t17_shards     the smashed glass: 9 shard nodes 'Shard0'..'Shard8' at their resting spots + 'Puddle' (a flat irregular water
#                  pool) + 'Base' (the thick bottom ring). world17 flies every shard from the impact point to its spot.
#   t17_sock_rack  a three-shelf wooden shoe rack holding ONLY SOCKS (pairs folded over the bars, rolled pairs, odd stripes) +
#                  a hand-written card "SOCKS ONLY". 1.2 wide, 1.05 tall, 0.36 deep.
#   t17_padded_door the front door padded like a pillow: a frame + 'Leaf' node (hinge on its left edge: origin on the hinge line
#                  at the floor) with a quilted cushion (tufts, buttons), a soft knob wrapped in felt, a felt draught snake at the
#                  bottom. Opening 1.3 x 2.4.
#   t17_socks      the mailman's neat pair of empty socks (grey with a red band) + his cap with the badge, on a doormat (line 1).
#   t17_sash       the bedroom window's inner sash (gd_upstairs 'DanWindow' has none): node 'Sash' (lower sash, slides up +Z to
#                  open, line 20) + 'Frame' (the fixed upper sash + the meeting rail). Fits the 1.5 x 1.8 opening (measured).
# Run: python3 src/models/t17_props.py [trashcan cat glass shards sock_rack padded_door socks sash]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t15_cottages import *
import houses as HK
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def pmat(name, rgb, rough=0.55, metal=0.0):
    m = mat(name, rgb, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal; return m
def amat(name, rgb, alpha, rough=0.08):
    m = mat(name, rgb, rough); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = alpha
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    try: m.blend_method = 'BLEND'
    except Exception: pass
    return m
def img_tex(arr): return np.clip(np.asarray(arr, np.float32), 0, 1)
def xf(o, M_):
    o.matrix_world = M_ @ o.matrix_world; apply(o); return o

# ================================================================== trash can
def trashcan():
    reset()
    # galvanised: a light grey with a soft mottled texture (the engine has no env reflections on it at night, keep it bright)
    n = 256; base = np.ones((n, n, 3), np.float32) * np.array([0.62, 0.64, 0.66], np.float32)
    tex = base * (0.86 + 0.14 * HK.pn(n, n, 8, 8, 171)[..., None])
    galv = HK.tmat('Galvanized', tex, 0.45); galv.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.55
    dark = pmat('GalvDark', (0.3, 0.31, 0.33), 0.5, 0.5); inside = mat('CanInside', (0.08, 0.08, 0.08), 0.9)
    trash = mat('TrashBag', (0.06, 0.07, 0.06), 0.4)
    R, H = 0.34, 1.0
    prof = [(0.29, 0.0), (0.3, 0.02)]
    for k in range(5):   # ribs: the body bulges at 5 bands
        z = 0.08 + k * 0.2; prof += [(0.3 + 0.04 * (z / H), z), (0.322 + 0.04 * (z / H), z + 0.03), (0.322 + 0.04 * (z / H), z + 0.06), (0.3 + 0.04 * (z / H), z + 0.09)]
    prof += [(R, H - 0.04), (R + 0.02, H - 0.02), (R + 0.02, H), (R - 0.02, H), (R - 0.02, 0.06), (0.0, 0.06)]
    P = [lathe('can', prof, galv, 40)]
    P.append(lathe('foot', [(0.26, 0.0), (0.31, 0.0), (0.31, 0.035), (0.26, 0.035)], dark, 32))
    P.append(cyl('innerbot', R - 0.03, 0.02, (0, 0, 0.07), inside, 32))
    P.append(ico(0.22, (0.03, 0.02, 0.82), trash, 2)); P[-1].scale = (1.1, 1.0, 0.7); apply(P[-1])   # a trash bag peeking at the top
    for sx in (-1, 1):   # side handles
        P.append(rod((sx * (R + 0.02), -0.09, 0.78), (sx * (R + 0.08), -0.09, 0.74), 0.014, dark))
        P.append(rod((sx * (R + 0.08), -0.09, 0.74), (sx * (R + 0.08), 0.09, 0.74), 0.016, dark))
        P.append(rod((sx * (R + 0.08), 0.09, 0.74), (sx * (R + 0.02), 0.09, 0.78), 0.014, dark))
    join(P, 'Can')
    L = [lathe('lid', [(0.0, 0.1), (0.12, 0.095), (0.26, 0.06), (R + 0.04, 0.02), (R + 0.05, 0.0), (R + 0.05, -0.04), (R + 0.02, -0.04), (R + 0.02, 0.0), (0, 0.0)], galv, 40)]
    for k in range(3): L.append(lathe('lr', [(0.1 + k * 0.08, 0.1 - k * 0.018), (0.12 + k * 0.08, 0.104 - k * 0.018), (0.14 + k * 0.08, 0.096 - k * 0.018)], dark, 40))
    L.append(rod((-0.12, 0, 0.1), (-0.1, 0, 0.17), 0.014, dark)); L.append(rod((-0.1, 0, 0.17), (0.1, 0, 0.17), 0.016, dark)); L.append(rod((0.1, 0, 0.17), (0.12, 0, 0.1), 0.014, dark))
    lid = join(L, 'Lid'); lid.location = (0, 0, H)
    done('t17_trashcan')

# ================================================================== the cat
def cat_tex():
    n = 256; a = np.zeros((n, n, 3), np.float32); a[:] = (0.86, 0.42, 0.1)
    yy, xx = np.mgrid[0:n, 0:n] / n
    stripes = (np.sin((xx * 9 + 0.6 * np.sin(yy * 6)) * 2 * PI) > 0.45)
    a[stripes] = (0.62, 0.26, 0.05)
    return a * (0.92 + 0.08 * HK.pn(n, n, 6, 6, 191)[..., None])

def cat():
    reset()
    fur = HK.tmat('CatFur', cat_tex(), 0.85); white = mat('CatWhite', (0.92, 0.88, 0.8), 0.85); pink = mat('CatPink', (0.9, 0.5, 0.55), 0.7)
    eye = mat('CatEye', (0.35, 0.75, 0.2), 0.2); pupil = mat('CatPupil', (0.02, 0.02, 0.02), 0.2); dark = mat('CatDark', (0.12, 0.08, 0.05), 0.8)
    # body (front = -Y): torso 0.32 w x 0.62 l x 0.28 h, belly at z 0.2
    B = [tb((0.32, 0.6, 0.27), (0, 0.02, 0.33), fur, 2, 0.06)]
    B.append(bx((0.24, 0.12, 0.2), (0, -0.27, 0.32), white, 0.04))     # white chest
    body = join(B, 'Body')
    # head (pivot = neck at (0, -0.28, 0.44))
    Hh = [tb((0.3, 0.26, 0.26), (0, -0.4, 0.54), fur, 2, 0.06)]
    Hh.append(bx((0.16, 0.08, 0.1), (0, -0.54, 0.49), white, 0.03))                          # muzzle
    Hh.append(bx((0.05, 0.03, 0.035), (0, -0.585, 0.525), pink, 0.01))                         # nose
    for sx in (-1, 1):
        e = cone(0.07, 0.0, 0.13, (sx * 0.095, -0.4, 0.72), fur, 4, PI / 4); Hh.append(e)      # ears
        Hh.append(cone(0.04, 0.0, 0.08, (sx * 0.095, -0.425, 0.71), pink, 4, PI / 4))
        Hh.append(bx((0.075, 0.02, 0.085), (sx * 0.075, -0.535, 0.6), eye, 0.015))             # big cartoon eyes
        Hh.append(bx((0.022, 0.02, 0.07), (sx * 0.075, -0.546, 0.6), pupil, 0.005))
        for dz in (-0.012, 0.012): Hh.append(rod((sx * 0.07, -0.56, 0.495 + dz), (sx * 0.2, -0.57, 0.5 + dz * 2.5), 0.003, white, 4))   # whiskers
    head = join(Hh, 'Head')
    set_origin(head, (0, -0.28, 0.44))
    legs = {}
    for nm, sx, y in (('LegFL', -1, -0.2), ('LegFR', 1, -0.2), ('LegBL', -1, 0.22), ('LegBR', 1, 0.22)):
        L = [tb((0.09, 0.09, 0.27), (sx * 0.1, y, 0.135), fur, 3, 0.02), bx((0.1, 0.12, 0.05), (sx * 0.1, y - 0.015, 0.025), white, 0.02)]
        o = join(L, nm); set_origin(o, (sx * 0.1, y, 0.27)); legs[nm] = o
    # tail: 5 boxes curving up (pivot = root at (0, 0.31, 0.4))
    T = []; p = Vector((0, 0.31, 0.4)); d = Vector((0, 1, 0.3)).normalized()
    for k in range(6):
        q = p + d * 0.08; T.append(beam(tuple(p), tuple(q), 0.065 - k * 0.004, 0.065 - k * 0.004, fur if k < 5 else dark, 0.015))
        p = q; d = (d + Vector((0, -0.05, 0.45))).normalized()
    tail = join(T, 'Tail'); set_origin(tail, (0, 0.31, 0.4))
    done('t17_cat')

# ================================================================== the glass of water + the shards
def glass_mats():
    return amat('Tumbler', (0.78, 0.9, 1.0), 0.45, 0.05), amat('WaterIn', (0.35, 0.65, 0.95), 0.7, 0.05)

def glass():
    reset(); tg, wt = glass_mats(); base = amat('TumblerBase', (0.8, 0.9, 0.98), 0.6, 0.05)
    R0, R1, H = 0.07, 0.088, 0.24
    P = [lathe('gl', [(R0, 0.0), (R1, H), (R1 - 0.008, H), (R0 - 0.008, 0.03), (0.0, 0.03)], tg, 32)]
    P.append(lathe('bs', [(0.0, 0.0), (R0, 0.0), (R0 - 0.004, 0.03), (0.0, 0.03)], base, 32))
    P.append(lathe('wt', [(0.0, 0.032), (R0 - 0.006, 0.032), (R0 + (R1 - R0) * 0.72 - 0.009, H * 0.72), (0.0, H * 0.72)], wt, 32))
    join(P, 'Glass17'); done('t17_glass')

def shards():
    reset(); tg, wt = glass_mats(); rng = np.random.default_rng(201)
    tg2 = amat('ShardClear', (0.8, 0.92, 1.0), 0.75, 0.05)
    # puddle: an irregular flat pool r ~0.45
    me = bpy.data.meshes.new('pud'); bm = bmesh.new(); c = bm.verts.new((0, 0, 0.004)); ring = []
    for i in range(28):
        a = 2 * PI * i / 28; r = 0.36 + 0.1 * math.sin(a * 3 + 1) + 0.06 * math.sin(a * 7)
        ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a) * 0.8, 0.004)))
    for i in range(28): bm.faces.new((c, ring[i], ring[(i + 1) % 28]))
    bm.normal_update(); bm.to_mesh(me); bm.free(); pud = bpy.data.objects.new('Puddle', me); bpy.context.collection.objects.link(pud); pud.data.materials.append(amat('Puddle', (0.5, 0.7, 0.9), 0.45, 0.02))
    # the bottom ring stays near the centre
    b = lathe('Base', [(0.0, 0.0), (0.07, 0.0), (0.066, 0.03), (0.06, 0.055), (0.052, 0.03), (0.0, 0.03)], tg2, 20); b.location = (0.04, -0.03, 0.0)
    for k in range(9):   # curved shards: pieces of the wall (a few faces of a cylinder) lying down
        a0 = rng.uniform(0, 2 * PI); da = rng.uniform(0.5, 1.1); h = rng.uniform(0.05, 0.12)
        me = bpy.data.meshes.new('sh'); bm = bmesh.new(); vs = []
        for j in range(4):
            a = a0 + da * j / 3; vs.append([bm.verts.new((0.085 * math.cos(a), 0.085 * math.sin(a), z)) for z in (0, h * (0.6 + 0.4 * math.sin(j * 1.7 + k)))])
        for j in range(3): bm.faces.new((vs[j][0], vs[j + 1][0], vs[j + 1][1], vs[j][1]))
        bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.008)
        bm.normal_update(); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('Shard%d' % k, me); bpy.context.collection.objects.link(o); o.data.materials.append(tg2)
        # lying on its side, spread over the tiles (radius 0.25 .. 0.75)
        ang = 2 * PI * k / 9 + rng.uniform(-0.25, 0.25); r = rng.uniform(0.28, 0.75)
        o.rotation_euler = (PI / 2 + rng.uniform(-0.3, 0.3), 0, rng.uniform(0, 2 * PI)); o.location = (r * math.cos(ang), r * math.sin(ang), 0.012)
    done('t17_shards')

# ================================================================== socks
SOCKC = [((0.92, 0.9, 0.86), (0.75, 0.15, 0.12)), ((0.2, 0.35, 0.7), (0.95, 0.85, 0.3)), ((0.35, 0.6, 0.3), (0.95, 0.95, 0.9)),
         ((0.85, 0.35, 0.55), (0.98, 0.9, 0.95)), ((0.55, 0.55, 0.58), (0.75, 0.15, 0.12)), ((0.95, 0.75, 0.2), (0.3, 0.2, 0.15)),
         ((0.45, 0.25, 0.6), (0.85, 0.85, 0.85)), ((0.15, 0.15, 0.17), (0.9, 0.9, 0.9))]
def sock_tex(c0, c1, n=128, bands=3):
    a = np.zeros((n, n, 3), np.float32); a[:] = c0
    yy = np.mgrid[0:n, 0:n][0] / n
    for k in range(bands):
        a[(yy > 0.08 + k * 0.1) & (yy < 0.13 + k * 0.1)] = c1
    return a * (0.9 + 0.1 * HK.pn(n, n, 16, 16, int(c0[0] * 100))[..., None])
_SOCKM = {}
def sockmat(i):
    if i not in _SOCKM: c0, c1 = SOCKC[i % len(SOCKC)]; _SOCKM[i] = HK.tmat('Sock%d' % i, sock_tex(c0, c1), 0.95)
    return _SOCKM[i]
def sock(i, flat=False, L=0.26, leg=0.22, w=0.085):
    """One sock lying along +X (foot) with the leg tube up (+Z) or flat (-X): rounded boxes, uv along the leg for the bands."""
    m = sockmat(i)
    if flat:
        P = [tb((leg, w, 0.035), (-leg / 2, 0, 0.018), m, 4, 0.015), tb((L, w * 1.05, 0.04), (L / 2 - 0.02, 0.01, 0.02), m, 4, 0.018)]
        P.append(tb((0.07, w * 1.08, 0.045), (L - 0.03, 0.01, 0.022), sockmat(i + 3), 6, 0.02))   # toe in the band colour
    else:
        P = [tb((w, w, leg), (0, 0, leg / 2 + 0.03), m, 4, 0.02), tb((L, w * 1.05, w * 0.9), (L / 2 - w / 2, 0, w * 0.45), m, 4, 0.025)]
        P.append(tb((0.07, w * 1.08, w * 0.92), (L - w / 2 - 0.03, 0, w * 0.46), sockmat(i + 3), 6, 0.025))
    return join(P, 'sock')

def draped(i, x, y, z):
    """A pair folded over a rack bar at (x, y, z): two socks hanging on both sides, a bit fat."""
    P = []
    for sy, off in ((-1, 0.0), (1, 0.03)):
        s = tb((0.085, 0.03, 0.2), (x + off, y + sy * 0.03, z - 0.1), sockmat(i), 4, 0.012); P.append(s)
        P.append(tb((0.085, 0.032, 0.06), (x + off, y + sy * 0.032, z - 0.21), sockmat(i + 3), 6, 0.012))
    P.append(rod((x, y - 0.03, z + 0.01), (x, y + 0.03, z + 0.01), 0.025, sockmat(i)))
    return P

def rolled(i, x, y, z):
    o = cyl('roll', 0.055, 0.12, (x, y, z + 0.055), sockmat(i), 14, rot=(0, PI / 2, 0)); return [o, cyl('roll2', 0.045, 0.125, (x, y, z + 0.055), sockmat(i + 3), 14, rot=(0, PI / 2, 0))]

def sock_rack():
    reset(); _SOCKM.clear(); rng = np.random.default_rng(211)
    wood = HK.tmat('RackWood', HK.plank_tex((0.55, 0.36, 0.2), 212, planks=2), 0.7)
    W, D, H = 1.2, 0.36, 1.05; P = []
    for sx in (-1, 1): P.append(tb((0.06, D, H), (sx * (W / 2 - 0.03), 0, H / 2), wood, 2, 0.01))
    P.append(tb((W, D, 0.05), (0, 0, H - 0.025), wood, 2, 0.01))                       # top board
    for z in (0.12, 0.45, 0.78):                                                        # three shelves of two round bars
        for y in (-0.1, 0.1): P.append(rod((-W / 2 + 0.06, y, z), (W / 2 - 0.06, y, z), 0.018, wood, 10))
    k = 0
    for zi, z in enumerate((0.12, 0.45, 0.78)):
        x = -W / 2 + 0.16
        while x < W / 2 - 0.14:
            c = int(rng.integers(0, 8))
            if (zi + k) % 3 == 1: P += rolled(c, x, 0.0, z + 0.02)
            else:   # a pair lying side by side on the bars, like shoes
                for dy in (-0.05, 0.05):
                    s = sock(c, flat=True); s.matrix_world = Matrix.Translation((x, dy, z + 0.02)) @ Matrix.Rotation(PI / 2, 4, 'Z') @ Matrix.Scale(0.75, 4) @ s.matrix_world; apply(s); P.append(s)
            x += 0.2; k += 1
    # pairs draped over the top board edge
    for j, x in enumerate((-0.44, 0.44)): P += draped(int(rng.integers(0, 8)), x, -D / 2 - 0.01, H)
    # the card: SOCKS ONLY
    card = HK.tmat('RackCard', np.flipud(sign_img('SOCKS ONLY', W=600, H=128, bg=(0.97, 0.95, 0.88), ink=(40, 60, 120), border=(200, 60, 50))).copy(), 0.8)
    q = quad('card', 0.72, 0.155, (0, 0, 0), card); q.matrix_world = Matrix.Translation((0.0, -0.05, H + 0.1)) @ q.matrix_world; apply(q); P.append(q)   # a card standing on the top board
    P.append(bx((0.76, 0.012, 0.19), (0.0, -0.035, H + 0.1), wood, 0.004))
    join(P, 'SockRack'); done('t17_sock_rack')

# ================================================================== the padded front door
def quilt_tex(n=256, base=(0.72, 0.2, 0.22)):
    a = np.zeros((n, n, 3), np.float32); a[:] = base
    yy, xx = np.mgrid[0:n, 0:n] / n
    # diamond quilting: lines at 45 deg, shaded pillows between them
    u, v = (xx + yy) * 4, (xx - yy) * 4
    du, dv = np.abs(u - np.round(u)), np.abs(v - np.round(v))
    pillow = np.minimum(du, dv) * 2
    a *= (0.62 + 0.38 * np.clip(pillow * 1.6, 0, 1) ** 0.6)[..., None]
    return a * (0.95 + 0.05 * HK.pn(n, n, 32, 32, 221)[..., None])

def padded_door():
    reset()
    trim = mat('DoorTrim', (0.93, 0.92, 0.88), 0.6); quilt = HK.tmat('DoorQuilt', quilt_tex(), 0.95)
    btn = mat('QuiltButton', (0.95, 0.85, 0.5), 0.5); felt = mat('Felt', (0.55, 0.42, 0.3), 1.0)
    W, H, T = 1.3, 2.4, 0.08
    F = []   # the frame (casing) around the opening, front = -Y
    for sx in (-1, 1): F.append(bx((0.14, 0.22, H + 0.14), (sx * (W / 2 + 0.07), 0, (H + 0.14) / 2), trim, 0.02))
    F.append(bx((W + 0.42, 0.24, 0.16), (0, 0, H + 0.1), trim, 0.02)); F.append(bx((W + 0.2, 0.26, 0.05), (0, 0, 0.025), trim, 0.01))
    join(F, 'Frame')
    # the leaf: slab + a fat quilted cushion on the front (a subdivided, puffed box), brass buttons at the quilt crossings
    L = [bx((W - 0.04, T, H - 0.04), (0, 0, H / 2), trim, 0.01)]
    cu = tb((W - 0.16, 0.12, H - 0.2), (0, -T / 2 - 0.05, H / 2), quilt, 1 / (W - 0.16), 0.05)
    md = cu.modifiers.new('ss', 'SUBSURF'); md.levels = 2; bpy.context.view_layer.objects.active = cu; bpy.ops.object.modifier_apply(modifier='ss')
    # puff: push the front face verts out in a pillow profile
    for v in cu.data.vertices:
        if v.co.y < -T / 2 - 0.05:
            ux = 1 - (2 * v.co.x / (W - 0.16)) ** 2; uz = 1 - (2 * (v.co.z - H / 2) / (H - 0.2)) ** 2
            v.co.y -= 0.07 * max(0, ux) ** 0.5 * max(0, uz) ** 0.5
    # re-uv the cushion front (planar x / z over the leaf so the quilt diamonds are square)
    me = cu.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops: l[uvl].uv = ((l.vert.co.x + W / 2) / 1.2, l.vert.co.z / 1.2)
    bm.to_mesh(me); bm.free(); bpy.ops.object.shade_smooth()
    L.append(cu)
    cw, ch = W - 0.16, H - 0.2
    for j in range(1, 8):
        for i in range(-2, 3):
            x, z = i * 0.24 + (j % 2) * 0.12, 0.1 + j * 0.3
            if abs(x) > 0.5: continue
            ux = max(0, 1 - (2 * x / cw) ** 2); uz = max(0, 1 - (2 * (z - H / 2) / ch) ** 2)
            ys = -T / 2 - 0.05 - 0.06 - 0.07 * ux ** 0.5 * uz ** 0.5
            L.append(ico(0.028, (x, ys + 0.008, z), btn, 1))
    # a felt-wrapped knob, a felt draught snake along the bottom, a felt letter flap
    L.append(ico(0.09, (W / 2 - 0.2, -T / 2 - 0.24, 1.05), felt, 2))
    L.append(rod((-W / 2 + 0.05, -T / 2 - 0.1, 0.07), (W / 2 - 0.05, -T / 2 - 0.1, 0.07), 0.065, felt, 12))
    lf = join(L, 'Leaf')
    # buttons sit on the puffed surface: snap them onto it (ray toward +Y)
    set_origin(lf, (-W / 2 + 0.02, 0, 0))
    done('t17_padded_door')

# ================================================================== the mailman's socks + cap (line 1)
def socks():
    reset(); _SOCKM.clear()
    mt = HK.tmat('Doormat', np.clip(np.ones((64, 64, 3), np.float32) * np.array([0.5, 0.33, 0.18], np.float32) * (0.8 + 0.2 * HK.pn(64, 64, 32, 32, 231)[..., None]), 0, 1), 1.0)
    P = [tb((1.1, 0.65, 0.03), (0, 0, 0.015), mt, 2, 0.01)]
    for dx in (-0.08, 0.08):   # the pair, standing upright as if the feet just vanished, a little slumped
        s = sock(4, L=0.3, leg=0.28, w=0.1); s.matrix_world = Matrix.Translation((dx, 0.05, 0.03)) @ Matrix.Rotation(PI / 2 + 0.05 * dx * 10, 4, 'Z') @ Matrix.Rotation(-0.12, 4, 'Y') @ s.matrix_world
        apply(s); P.append(s)
    # the cap: navy crown + a peak + a gold badge, lying beside the socks
    navy = mat('CapNavy', (0.08, 0.12, 0.3), 0.8); peak = mat('CapPeak', (0.04, 0.04, 0.05), 0.4); gold = pmat('CapBadge', (0.85, 0.65, 0.2), 0.35, 0.8)
    C = [lathe('crown', [(0.0, 0.0), (0.14, 0.0), (0.15, 0.08), (0.17, 0.13), (0.0, 0.14)], navy, 28)]
    pk = cyl('peak', 0.13, 0.015, (0, -0.12, 0.01), peak, 24); pk.scale = (1, 0.6, 1); apply(pk); C.append(pk)
    C.append(cyl('band', 0.152, 0.03, (0, 0, 0.05), peak, 28)); C.append(bx((0.05, 0.01, 0.04), (0, -0.155, 0.09), gold, 0.005))
    cap = join(C, 'cap'); cap.matrix_world = Matrix.Translation((0.34, -0.05, 0.03)) @ Matrix.Rotation(-0.5, 4, 'Z') @ cap.matrix_world; apply(cap); P.append(cap)
    join(P, 'Socks'); done('t17_socks')

# ================================================================== the bedroom window inner sash
def sash():
    reset()
    paint = mat('SashPaint', (0.93, 0.92, 0.88), 0.55); g = amat('SashPane', (0.8, 0.88, 1.0), 0.18, 0.05)
    W, H = 1.5, 1.8; h2 = H / 2
    S = [bx((W - 0.06, 0.04, h2 - 0.08), (0, 0, h2 / 2), g)]
    for z in (0.04, h2 - 0.04): S.append(bx((W, 0.07, 0.08), (0, 0, z), paint, 0.01))
    for sx in (-1, 1): S.append(bx((0.07, 0.07, h2), (sx * (W / 2 - 0.035), 0, h2 / 2), paint, 0.01))
    S.append(bx((0.04, 0.05, h2 - 0.1), (0, 0, h2 / 2), paint)); S.append(bx((0.18, 0.05, 0.04), (0, -0.05, 0.1), pmat('SashBrass', (0.8, 0.6, 0.25), 0.3, 0.8)))
    join(S, 'Sash')
    F = [bx((W - 0.06, 0.04, h2 - 0.08), (0, 0.08, h2 + h2 / 2), g)]
    for z in (h2 + 0.04, H - 0.04): F.append(bx((W, 0.07, 0.08), (0, 0.08, z), paint, 0.01))
    for sx in (-1, 1): F.append(bx((0.07, 0.07, h2), (sx * (W / 2 - 0.035), 0.08, h2 + h2 / 2), paint, 0.01))
    F.append(bx((0.04, 0.05, h2 - 0.1), (0, 0.08, h2 + h2 / 2), paint))
    join(F, 'Frame'); done('t17_sash')

if __name__ == '__main__':
    which = sys.argv[1:] or ['trashcan', 'cat', 'glass', 'shards', 'sock_rack', 'padded_door', 'socks', 'sash']
    for k in which: globals()[k]()
