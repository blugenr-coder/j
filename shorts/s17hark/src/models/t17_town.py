# #17 "Silent After Dark": THE STREET (design part, docs/ASSETS.md). Built on the lake / #12 / #15 house kit (houses.py,
# t12_houses.py roof() with real shingle courses, t15_cottages.py quad / sign_img / shed). Real scale: 1 u = 1 m, R6 Daniel 1.95,
# Dad 2.45, doors 1.3 x 2.4. Blender Z-up, FRONT = -Y (= +Z in three.js), origin = ground centre of the footprint.
#   t17_house_a..e   two-storey row houses, 7.0 wide (X) x 7.0 deep, eaves 5.6, SIDE GABLE (ridge along X = along the street,
#                    ridge top z 8.25 +- variant), a brick chimney ON THE RIDGE with an open dark flue (the Hark's arm goes in),
#                    full-width porch (deck 0.45, 1.8 deep, shed roof from z 3.35 at the wall to 3.0 at the front), lit windows
#                    ('Window' = the engine's night glow) and some dark ones ('WindowDark'). Variants: a cream siding / red
#                    shingles, b blue-grey siding / charcoal, c brick / slate, d butter plaster / green, e (= OURS) sage siding /
#                    brown shingles, the kids' bedroom window upstairs LEFT opens onto the porch roof.
#                    Nodes: Body, Roof, Chimney, Porch (+ for e: BedSash = the lower sash of the bedroom window, slides up +Z).
#                    ROOF CONTRACT (for the Hark's feet, web/story/m17/street17.js roofY): ridge along X at y 0, eave line
#                    z = ZE - o*tan(a) at y = +-(HD + o), slope a = atan(RISE / HD).
#   t17_church       stone church, nave 9 x 16 (ridge along Y, i.e. ACROSS the street), front gable to the street, square tower
#                    3.6 at the front centre to z 13.2 with a louvred belfry, a slate spire to z 21.5, tall pointed windows
#                    (warm glass), double doors.
#   t17_busstop      a bus shelter: 4.4 x 2.0 FLAT roof (top z 2.95, a fascia), 4 steel posts, a back glass panel with frame,
#                    a bench, a BUS sign on a pole, a timetable board.
#   t17_well         the old stone well: ring of bevelled stones r 1.0 / 0.72, h 0.85, a stone rim; a dark shaft 4 deep;
#                    THE IRON LID (node 'Lid', origin = lid centre at the rim top) with rivets + the SCREW (node 'Screw', origin =
#                    its axis on the lid top: a threaded post + a T handle that turns); the TINY POINTED WOODEN ROOF on two posts
#                    (eaves z 2.55, ridge z 3.4, along X, shingles; roof top contract: ridge line x -1.35..1.35 at y 0).
#   t17_bakery       a narrow shop house for the south row (6.0 x 6.0, eaves 5.2, front gable): a big shop window + door, a
#                    striped awning, the sign board "SOFT BREAD ONLY", a poster "CRUNCHY TOAST" with a red circle + slash.
#   t17_fireplace    the bedroom fireplace: a brick chimney breast 1.9 wide x 0.7 deep x 3.0 high (to the ceiling), a firebox
#                    opening 1.1 x 0.95 x 0.6 (dark soot inside, the flue going up out of sight), a wooden mantel, a hearth.
# Run: python3 src/models/t17_town.py [houses church busstop well bakery fireplace]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t15_cottages import *          # t12 kit (roof with courses, mats, node, done ...) + quad / sign_img / rain_barrel
import houses as HK
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def pmat(name, rgb, rough=0.55, metal=0.0):
    m = mat(name, rgb, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal; return m

HW, HD, ZE, RISE = 3.5, 3.5, 5.6, 2.4      # row house: half width / half depth / eaves / roof rise
PFL = 0.45                                   # ground floor level (houses.py PF)

def chim17(x, z0, z1, M, sx=1.1, sy=0.9):
    """A brick chimney on the ridge (y 0) with an OPEN flue: a cap ring around a dark sooty hole 0.62 x 0.5."""
    P = [tb((sx, sy, z1 - z0), (x, 0, (z0 + z1) / 2), M.brick, 1 / 1.6)]
    P.append(tb((sx + 0.16, sy + 0.16, 0.16), (x, 0, z1 - 0.35), M.brick, 1 / 1.6))          # corbel course
    fw, fd, rim = 0.62, 0.5, 0.12
    for sgn in (-1, 1):   # cap ring: two long + two short stone slabs around the flue
        P.append(bx((sx + 0.22, (sy + 0.22 - fd) / 2, 0.12), (x, sgn * (fd / 2 + (sy + 0.22 - fd) / 4), z1 + 0.06), M.cap, 0.02))
        P.append(bx(((sx + 0.22 - fw) / 2, fd, 0.12), (x + sgn * (fw / 2 + (sx + 0.22 - fw) / 4), 0, z1 + 0.06), M.cap, 0.02))
    P.append(bx((fw, fd, 0.04), (x, 0, z1 - 0.4), M.soot))                                    # the flue floor, deep inside
    for sgn in (-1, 1):   # inner flue walls (dark) so the hole reads deep from a low angle
        P.append(bx((fw, 0.03, 0.5), (x, sgn * (fd / 2 - 0.015), z1 - 0.15), M.soot)); P.append(bx((0.03, fd, 0.5), (x + sgn * (fw / 2 - 0.015), 0, z1 - 0.15), M.soot))
    return P

def win_dark(w, h, M, **k):
    """A window whose glass is unlit at night (WindowDark)."""
    o = window(w, h, M, **k)
    for i, m in enumerate(o.data.materials):
        if m and m.name == 'Window': o.data.materials[i] = M.dglass
    return o

def porch(M, w, d, zt, zw, posts=4, rail=True):
    """Full-width porch in front of the wall y = -HD: deck at PFL, posts, a beam, a shed roof from (wall, zw) to (front, zt)."""
    yf = -HD; P = [tb((w, d, PFL), (0, yf - d / 2, PFL / 2), M.deck, 1 / 1.2, 0.02)]
    P.append(bx((w + 0.06, 0.1, 0.1), (0, yf - d + 0.03, PFL - 0.04), M.trim, 0.01))
    xs = [-w / 2 + 0.15 + i * (w - 0.3) / (posts - 1) for i in range(posts)]
    for x in xs:
        P.append(bx((0.2, 0.2, zt - PFL), (x, yf - d + 0.16, (zt + PFL) / 2), M.trim, 0.03))
        P.append(bx((0.3, 0.3, 0.12), (x, yf - d + 0.16, PFL + 0.06), M.trim, 0.02))
    P.append(bx((w + 0.1, 0.24, 0.24), (0, yf - d + 0.16, zt + 0.0), M.trim, 0.03))
    P += shed(-w / 2 - 0.15, w / 2 + 0.15, yf, yf - d - 0.3, zw, zt + 0.1, M)
    P.append(bx((w - 0.1, d - 0.1, 0.04), (0, yf - d / 2, zt - 0.14), M.ceiling))
    if rail:
        P.append(put(railing(-w / 2 + 0.25, -0.85, M, h=0.8), (0, yf - d + 0.16, PFL)))
        P.append(put(railing(0.85, w / 2 - 0.25, M, h=0.8), (0, yf - d + 0.16, PFL)))
    P += [put(join(steps(1.5, 0, M, n=3, depth=0.28, rise=0.15, mat_=M.conc)), (0, yf - d, 0))]
    return P

PALS = {
    'a': (dict(wall=(0.95, 0.9, 0.78), trim=(0.97, 0.96, 0.92), shutter=(0.55, 0.12, 0.1), door=(0.55, 0.12, 0.1), roof=(0.62, 0.24, 0.17),
               brick=(0.6, 0.3, 0.22), deck=(0.55, 0.5, 0.46)), 'siding', 171, dict(door=-1, chim=1.3)),
    'b': (dict(wall=(0.56, 0.64, 0.72), trim=(0.95, 0.95, 0.93), shutter=(0.12, 0.14, 0.18), door=(0.75, 0.2, 0.15), roof=(0.25, 0.25, 0.28),
               brick=(0.55, 0.28, 0.22), deck=(0.5, 0.48, 0.46)), 'siding', 172, dict(door=1, chim=-1.4)),
    'c': (dict(wall=(0.62, 0.32, 0.24), trim=(0.93, 0.9, 0.84), shutter=(0.2, 0.36, 0.3), door=(0.2, 0.36, 0.3), roof=(0.33, 0.35, 0.4),
               brick=(0.5, 0.26, 0.2), deck=(0.5, 0.46, 0.42)), 'brick', 173, dict(door=-1, chim=-1.2)),
    'd': (dict(wall=(0.96, 0.84, 0.52), trim=(0.97, 0.96, 0.9), shutter=(0.22, 0.42, 0.26), door=(0.18, 0.26, 0.42), roof=(0.3, 0.42, 0.3),
               brick=(0.58, 0.3, 0.24), deck=(0.55, 0.5, 0.45)), 'plaster', 174, dict(door=1, chim=1.4)),
    'e': (dict(wall=(0.6, 0.72, 0.6), trim=(0.97, 0.96, 0.92), shutter=(0.42, 0.26, 0.16), door=(0.24, 0.4, 0.62), roof=(0.45, 0.3, 0.22),
               brick=(0.6, 0.32, 0.24), deck=(0.56, 0.48, 0.4)), 'siding', 175, dict(door=1, chim=1.2, ours=True)),
}

def house(k):
    pal, kind, seed, o = PALS[k]
    reset(); HK.RNG = np.random.default_rng(seed); globals()['RNG'] = HK.RNG
    M = HK.materials(pal, kind, seed)
    M.ridge = mat('RidgeCap', tuple(c * 0.75 for c in pal['roof']), 0.8); M.timber = mat('Timber', (0.33, 0.22, 0.14), 0.85)
    M.roof = tmat('Roof', HK.shingle_tex(pal['roof'], seed + 7), 0.9)
    M.soot = mat('Soot', (0.02, 0.018, 0.016), 1.0); M.dglass = mat('WindowDark', (0.07, 0.09, 0.14), 0.15)
    ds = o['door']
    B = body(-HW, HW, -HD, HD, ZE, M)
    B.append(bx((2 * HW + 0.12, 2 * HD + 0.12, 0.16), (0, 0, 3.05), M.trim))             # belt course between the floors
    # front: door + one big window downstairs, two windows upstairs (the left one in house e = the kids' bedroom)
    B.append(on_front(door_leaf(M, glass=(k in 'bd')), ds * 1.55, PFL, -HD))
    B.append(on_front(door_surround(M, transom=(k in 'ac'), head=True, pilaster=0.14), ds * 1.55, PFL, -HD))
    B.append(on_front(window(1.4, 1.6, M, flower=(k in 'ad')), -ds * 1.45, 1.05, -HD))
    sash = None
    for x in (-1.6, 1.6):
        if o.get('ours') and x < 0:
            # the kids' bedroom window: frame + glass upper sash fixed, the LOWER sash its own node (slides up to open)
            w, h = 1.2, 1.45
            fr = window(w, h, M, shutters=True, curtains=True, crown=True, cols=2)
            B.append(on_front(fr, x, 3.65, -HD))
            sash = put(join([bx((w - 0.04, 0.05, h / 2 - 0.02), (0, -0.09, h / 4), M.glass), bx((w, 0.08, 0.07), (0, -0.1, h / 2 - 0.03), M.trim),
                             bx((w, 0.08, 0.07), (0, -0.1, 0.03), M.trim)], 'BedSash'), (x, -HD, 3.65))
            continue
        lit = (seed + int(x * 10)) % 3 != 0
        B.append(on_front((window if lit else win_dark)(1.2, 1.45, M, flower=False, cols=2), x, 3.65, -HD))
    for xs in (-1, 1):
        for y in (-1.4, 1.4):
            B.append(on_side(win_dark(0.9, 1.4, M, shutters=False, cols=2) if y > 0 else window(0.9, 1.4, M, shutters=False, cols=2), xs, y, 1.1, HW))
            B.append(on_side(window(0.9, 1.25, M, shutters=False, cols=2) if (xs + y > 0) else win_dark(0.9, 1.25, M, shutters=False, cols=2), xs, y, 3.7, HW))
        B.append(on_side(round_window(0.36, M), xs, 0, ZE + 0.85, HW))
    for x in (-1.6, 1.6):
        B.append(on_back(win_dark(1.0, 1.4, M, shutters=False, cols=2), x, 1.1, HD)); B.append(on_back(window(1.0, 1.25, M, shutters=False, cols=2), x, 3.7, HD))
    R = roof(HW, HD, ZE, RISE, M, o=0.45, ox=0.4, wallmat=M.wall, ws=M.ws)
    C = chim17(o['chim'], ZE + 0.2, ZE + RISE + 1.35, M)
    Pp = porch(M, 2 * HW + 0.1, 1.8, 3.0, 3.35, posts=4, rail=True)
    Pp.append(put(lamp(M), (ds * 1.55 + ds * 1.0, -HD + 0.01, PFL + 1.95)))
    node(B, 'Body'); node(R, 'Roof'); node(C, 'Chimney'); node(Pp, 'Porch')
    if sash: sash.name = 'BedSash'
    done('t17_house_' + k)

# ================================================================== the church (front gable to the street, tower + spire)
def stone_mat(name, base, seed):
    return HK.tmat(name, HK.stone_tex(base, seed, n=128, cells=30), 0.95)

def pointed(w, h, M, glass):
    """A tall pointed (gothic) window: glass + stone surround, local wall plane y 0, outward -Y, sill at z 0."""
    r = w / 2; P = [bx((w, 0.06, h - r), (0, 0.02, (h - r) / 2), glass)]
    P.append(prism([(-r, h - r), (r, h - r), (0, h + 0.15)], 0.0, 0.06, glass, 1.0))
    P[-1].matrix_world = Matrix.Rotation(-PI / 2, 4, 'Z') @ P[-1].matrix_world; apply(P[-1])
    for s in (-1, 1): P.append(bx((0.16, 0.2, h - r), (s * (r + 0.08), -0.1, (h - r) / 2), M.trimstone, 0.02))
    for s in (-1, 1):
        b = bx((0.16, 0.2, r * 1.25), (s * r * 0.5, -0.1, h - r + r * 0.48), M.trimstone, 0.02)
        b.matrix_world = Matrix.Translation((s * r * 0.5, -0.1, h - r + r * 0.48)) @ Matrix.Rotation(s * 0.75, 4, 'Y') @ Matrix.Translation((-s * r * 0.5, 0.1, -(h - r + r * 0.48))) @ b.matrix_world; apply(b); P.append(b)
    P.append(bx((w + 0.4, 0.3, 0.12), (0, -0.15, -0.06), M.trimstone, 0.02))
    P.append(bx((0.05, 0.07, h - r), (0, -0.03, (h - r) / 2), M.lead))
    P.append(bx((w, 0.07, 0.05), (0, -0.03, (h - r) * 0.55), M.lead))
    return join(P, 'pwin')

def church():
    reset(); HK.RNG = np.random.default_rng(176)
    M = HK.materials(dict(wall=(0.72, 0.7, 0.66), trim=(0.85, 0.83, 0.78), shutter=(0.3, 0.2, 0.14), door=(0.42, 0.18, 0.12), roof=(0.24, 0.26, 0.3)), 'plaster', 176)
    M.wall = stone_mat('ChurchStone', (0.66, 0.64, 0.6), 176); M.ws = 1 / 2.2
    M.trimstone = mat('TrimStone', (0.8, 0.78, 0.72), 0.9); M.lead = mat('Lead', (0.08, 0.08, 0.09), 0.5)
    M.ridge = mat('RidgeCap', (0.18, 0.19, 0.22), 0.8); M.timber = mat('Timber', (0.3, 0.2, 0.13), 0.85)
    M.roof = tmat('Roof', HK.shingle_tex((0.24, 0.26, 0.3), 183, rows=8), 0.9)
    M.sglass = mat('Window', (1.0, 0.78, 0.45), 0.2)
    NW, ND, NE, NR = 4.5, 8.0, 7.2, 4.2     # nave half width (x), half depth (y), eaves, rise
    B = [tb((2 * NW, 2 * ND, NE), (0, 0, NE / 2), M.wall, M.ws)]
    B.append(tb((2 * NW + 0.3, 2 * ND + 0.3, 0.5), (0, 0, 0.25), M.wall, M.ws, 0.03))
    for cx in (-NW, NW):            # buttresses along the sides
        for y in (-5.0, -1.6, 1.8, 5.2): B.append(tb((0.6, 0.7, 5.2), (cx + (0.3 if cx > 0 else -0.3), y, 2.6), M.wall, M.ws, 0.04)); B.append(bx((0.66, 0.76, 0.18), (cx + (0.3 if cx > 0 else -0.3), y, 5.25), M.trimstone, 0.03))
        for y in (-3.3, 0.1, 3.5): B.append(on_side(pointed(1.0, 3.4, M, M.sglass), 1 if cx > 0 else -1, y, 2.2, NW))
    # roof: ridge along Y (rotate the kit roof)
    R = roof(ND, NW, NE, NR, M, o=0.5, ox=0.45, wallmat=M.wall, ws=M.ws, tails=False)
    Ro = join(R, 'Roof'); Ro.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ Ro.matrix_world; apply(Ro)
    # front gable (y = -ND): rose window high, doors in the tower
    # tower 3.6 square at the front centre, from the ground to z 13.2; belfry with louvres; spire to 21.5
    TW = 1.8; ty = -ND - TW + 0.4
    T = [tb((2 * TW, 2 * TW, 13.2), (0, ty, 6.6), M.wall, M.ws)]
    for zz in (7.2, 10.0): T.append(bx((2 * TW + 0.22, 2 * TW + 0.22, 0.2), (0, ty, zz), M.trimstone, 0.03))
    T.append(bx((2 * TW + 0.4, 2 * TW + 0.4, 0.35), (0, ty, 13.2), M.trimstone, 0.04))
    lou = HK.tmat('Louver', HK.louver_tex((0.32, 0.24, 0.18), slats=10), 0.7)
    for ang in range(4):
        P2 = [tb((1.3, 0.08, 2.2), (0, 0.0, 11.4), lou, 1 / 0.9)]
        P2.append(prism([(-0.65, 12.5), (0.65, 12.5), (0, 13.0)], 0, 0.08, lou, 1.0)); P2[-1].matrix_world = Matrix.Rotation(-PI / 2, 4, 'Z') @ P2[-1].matrix_world; apply(P2[-1])
        for s in (-1, 1): P2.append(bx((0.18, 0.22, 2.4), (s * 0.74, -0.1, 11.4), M.trimstone, 0.02))
        g = join(P2, 'belfry'); g.matrix_world = Matrix.Rotation(ang * PI / 2, 4, 'Z') @ Matrix.Translation((0, -TW - 0.01, 0)) @ g.matrix_world; apply(g)
        g.matrix_world = Matrix.Translation((0, ty, 0)) @ g.matrix_world; apply(g); T.append(g)
    # double doors + pointed hood
    for s in (-1, 1): T.append(bx((0.8, 0.12, 2.9), (s * 0.41, ty - TW - 0.02, 1.45), M.door, 0.02))
    for s in (-1, 1):
        for zz in (0.6, 2.2): T.append(bx((0.7, 0.04, 0.06), (s * 0.41, ty - TW - 0.09, zz), M.lead))
    T.append(put(pointed(1.7, 3.0, M, M.door), (0, ty - TW - 0.03, 0.0)))
    T.append(put(pointed(0.7, 1.9, M, M.sglass), (0, ty - TW, 7.6)))
    T.append(tb((2.6, 1.3, 0.3), (0, ty - TW - 0.6, 0.15), M.wall, M.ws, 0.02))
    # spire: square pyramid, slate shingles, small cross on top
    sp = cone(TW * 1.45, 0.05, 8.3, (0, ty, 13.35 + 4.15), M.roof, verts=4, rz=PI / 4)
    HK.uvp(sp, 1 / 1.5); T.append(sp)
    for ang in range(4):   # the four little gable dormers at the spire's foot
        dg = prism([(-0.5, 13.35), (0.5, 13.35), (0, 14.3)], -0.06, 0.06, M.trimstone, 1.0)
        dg.matrix_world = Matrix.Rotation(ang * PI / 2, 4, 'Z') @ Matrix.Translation((0, -TW * 0.75, 0)) @ Matrix.Rotation(-PI / 2, 4, 'Z') @ dg.matrix_world; apply(dg)
        dg.matrix_world = Matrix.Translation((0, ty, 0)) @ dg.matrix_world; apply(dg); T.append(dg)
    T.append(bx((0.08, 0.08, 1.0), (0, ty, 21.9), M.brass)); T.append(bx((0.5, 0.08, 0.08), (0, ty, 22.1), M.brass))
    # steps + lamps
    T.append(put(lamp(M), (1.4, ty - TW - 0.01, 2.4))); T.append(put(lamp(M), (-1.4, ty - TW - 0.01, 2.4)))
    node(B, 'Body'); Ro.name = 'Roof'; node(T, 'Tower')
    done('t17_church')

# ================================================================== the bus stop (flat roof: the Hark lands on it, line 23)
def busstop():
    reset()
    steel = pmat('Steel', (0.16, 0.2, 0.24), 0.45, 0.6); roofm = pmat('ShelterRoof', (0.2, 0.32, 0.42), 0.6, 0.3)
    glass = mat('ShelterGlass', (0.55, 0.65, 0.7), 0.1); wood = HK.tmat('BenchWood', HK.plank_tex((0.55, 0.36, 0.2), 181), 0.7)
    W, Dp, H = 4.4, 2.0, 2.8
    P = []
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(cyl('post', 0.06, H, (sx * (W / 2 - 0.15), sy * (Dp / 2 - 0.15), H / 2), steel, 12))
    P.append(bx((W, Dp, 0.12), (0, 0, H + 0.06), roofm, 0.03))                       # the slab (top z 2.92)
    P.append(bx((W + 0.08, 0.06, 0.26), (0, -Dp / 2 - 0.02, H + 0.02), steel, 0.01))   # fascia front
    P.append(bx((W + 0.08, 0.06, 0.26), (0, Dp / 2 + 0.02, H + 0.02), steel, 0.01))
    for sx in (-1, 1): P.append(bx((0.06, Dp + 0.08, 0.26), (sx * (W / 2 + 0.02), 0, H + 0.02), steel, 0.01))
    P.append(bx((W - 0.3, 0.03, 0.04), (0, 0, H + 0.13), steel))                       # a seam on the roof top
    # back glass panel in a frame + one side panel
    P.append(bx((W - 0.4, 0.04, 1.9), (0, Dp / 2 - 0.15, 1.25), glass))
    for zz in (0.3, 2.2): P.append(bx((W - 0.3, 0.07, 0.07), (0, Dp / 2 - 0.15, zz), steel))
    P.append(bx((0.04, Dp - 0.5, 1.9), (W / 2 - 0.15, 0.1, 1.25), glass))
    # bench
    P.append(tb((2.4, 0.42, 0.06), (-0.3, Dp / 2 - 0.5, 0.48), wood, 1 / 1.2, 0.01))
    for x in (-1.3, 0.7): P.append(bx((0.06, 0.36, 0.46), (x, Dp / 2 - 0.5, 0.23), steel))
    # timetable board on the side panel
    tt = HK.tmat('Timetable', sign_img('BUS 7', W=256, H=128, bg=(0.95, 0.93, 0.86), ink=(30, 50, 90), border=(30, 50, 90)), 0.7)
    q = quad('tt', 0.7, 0.35, (0, 0, 0), tt); q.matrix_world = Matrix.Translation((-W / 2 + 0.6, Dp / 2 - 0.2, 1.6)) @ q.matrix_world; apply(q); P.append(q)
    # the sign pole at the kerb
    P.append(cyl('pole', 0.05, 2.6, (W / 2 + 0.5, -Dp / 2 - 0.1, 1.3), steel, 10))
    sg = HK.tmat('BusSign', sign_img('BUS', W=256, H=256, bg=(0.15, 0.45, 0.75), ink=(250, 250, 245), border=(250, 250, 245)), 0.6)
    q = quad('sg', 0.6, 0.6, (0, 0, 0), sg); q.matrix_world = Matrix.Translation((W / 2 + 0.5, -Dp / 2 - 0.16, 2.4)) @ q.matrix_world; apply(q); P.append(q)
    q2 = quad('sg2', 0.6, 0.6, (0, 0, 0), sg); q2.matrix_world = Matrix.Translation((W / 2 + 0.5, -Dp / 2 - 0.04, 2.4)) @ Matrix.Rotation(PI, 4, 'Z') @ q2.matrix_world; apply(q2); P.append(q2)
    # review 1: the timetable + both BUS plates read mirrored in the engine from the side they face: flip their U
    for o in P:
        if o.name.startswith(('tt', 'sg')):
            for l in o.data.uv_layers.active.data: l.uv = (l.uv[0], 1 - l.uv[1])   # (empirical: this axis is the image's horizontal here)
    join(P, 'BusStop'); done('t17_busstop')

# ================================================================== the old stone well (lid + screw + tiny roof)
def well():
    reset(); rng = np.random.default_rng(177)
    stones = [mat('WellStoneA', (0.42, 0.4, 0.37), 0.95), mat('WellStoneB', (0.34, 0.33, 0.31), 0.95), mat('WellStoneC', (0.5, 0.47, 0.42), 0.95)]
    mortar = mat('Mortar', (0.12, 0.11, 0.1), 1.0); soot = mat('Soot', (0.015, 0.015, 0.02), 1.0)
    iron = pmat('Iron', (0.09, 0.09, 0.1), 0.5, 0.7); rust = pmat('IronRust', (0.25, 0.13, 0.08), 0.8, 0.3)
    wood = HK.tmat('WellWood', HK.plank_tex((0.42, 0.28, 0.16), 178, planks=3), 0.8)
    M = SimpleNamespace(roof=tmat('Roof', HK.shingle_tex((0.42, 0.26, 0.17), 179), 0.9), trim=mat('Trim', (0.36, 0.24, 0.14), 0.8),
                        timber=mat('Timber', (0.33, 0.22, 0.14), 0.85), ridge=mat('RidgeCap', (0.3, 0.19, 0.12), 0.8), wall=wood)
    R0, R1, H = 0.72, 1.02, 0.85
    P = [lathe('core', [(R0 + 0.02, 0), (R1 - 0.04, 0), (R1 - 0.04, H - 0.1), (R0 + 0.02, H - 0.1)], mortar, 40)]
    # stone courses: 4 rows of bevelled blocks around the ring, staggered
    nrow, n = 4, 14
    for r in range(nrow):
        z0 = r * (H - 0.12) / nrow; hh = (H - 0.12) / nrow - 0.03
        for i in range(n):
            a = 2 * PI * (i + 0.5 * (r % 2)) / n + rng.uniform(-0.03, 0.03); da = 2 * PI / n * 0.92
            cx, cy = math.cos(a) * (R0 + R1) / 2, math.sin(a) * (R0 + R1) / 2
            b = bx((R1 - R0 + rng.uniform(0.0, 0.06), 2 * math.sin(da / 2) * R1, hh), (0, 0, 0), stones[int(rng.integers(0, 3))], 0.04, 2)
            b.matrix_world = Matrix.Translation((cx, cy, z0 + hh / 2 + 0.015)) @ Matrix.Rotation(a, 4, 'Z') @ b.matrix_world; apply(b); P.append(b)
    # the rim: a flat ring of cap stones
    P.append(lathe('rim', [(R0 - 0.04, H - 0.12), (R1 + 0.06, H - 0.12), (R1 + 0.06, H - 0.02), (R1 + 0.02, H), (R0, H), (R0 - 0.04, H - 0.04)], stones[2], 40))
    # the shaft: dark inner wall 4 deep + a black bottom
    P.append(lathe('shaft', [(R0 + 0.01, H - 0.12), (R0 + 0.01, -4.0), (0.0, -4.0)], soot, 32))
    for k in P[-1:]:   # flip normals inward (we look into it)
        bpy.ops.object.select_all(action='DESELECT'); k.select_set(True); bpy.context.view_layer.objects.active = k
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.flip_normals(); bpy.ops.object.mode_set(mode='OBJECT')
    # tiny roof on two posts (x +-1.25), eaves z 2.55, ridge z ~3.4 along X
    for sx in (-1, 1):
        P.append(bx((0.18, 0.18, 2.6 - 0.1), (sx * 1.25, 0, 0.1 + 1.25), M.timber, 0.03))
        P.append(bx((0.3, 0.3, 0.12), (sx * 1.25, 0, H + 0.0), M.timber, 0.02))
        P.append(beam((sx * 1.25, 0, 2.0), (sx * 0.85, 0, 2.5), 0.1, 0.1, M.timber))   # knee brace
    P.append(bx((2.7, 0.16, 0.16), (0, 0, 2.5), M.timber, 0.03))                          # tie beam
    R = roof(1.35, 0.9, 2.6, 0.75, M, o=0.32, ox=0.12, t=0.1, wallmat=wood, ws=1 / 1.0, tails=False)
    body = join(P + R, 'Well')
    # THE LID (origin = its centre on the rim top z H): an iron disc r 0.82, a raised ring, radial straps, rivets
    L = [lathe('lid', [(0.0, 0.0), (0.84, 0.0), (0.84, 0.06), (0.8, 0.09), (0.0, 0.09)], iron, 40)]
    L.append(lathe('ring', [(0.6, 0.09), (0.66, 0.09), (0.66, 0.12), (0.6, 0.12)], iron, 40))
    for i in range(6):
        a = 2 * PI * i / 6; s = bx((0.66, 0.08, 0.03), (0.38, 0, 0.1), rust, 0.01); s.matrix_world = Matrix.Rotation(a, 4, 'Z') @ s.matrix_world; apply(s); L.append(s)
        for rr in (0.2, 0.5, 0.75): L.append(ico(0.025, (math.cos(a) * rr, math.sin(a) * rr, 0.11), iron, 1))
    L.append(cyl('boss', 0.13, 0.1, (0, 0, 0.13), iron, 16))
    lid = join(L, 'Lid'); lid.location = (0, 0, H);
    # THE SCREW (origin = its axis on the lid top): a threaded post + a T handle
    S = [cyl('post', 0.05, 0.5, (0, 0, 0.25), iron, 12)]
    for k in range(8): S.append(lathe('th', [(0.05, 0.03 + k * 0.05), (0.068, 0.045 + k * 0.05), (0.05, 0.06 + k * 0.05)], iron, 12))
    S.append(cyl('nut', 0.09, 0.08, (0, 0, 0.5), iron, 6)); S.append(rod((-0.42, 0, 0.53), (0.42, 0, 0.53), 0.03, iron, 10))
    for sx in (-1, 1): S.append(ico(0.05, (sx * 0.44, 0, 0.53), iron, 1))
    scr = join(S, 'Screw'); scr.location = (0, 0, H + 0.14)
    done('t17_well')

# ================================================================== the bakery (south row)
def toast_poster():
    img = Image.new('RGB', (384, 512), (246, 238, 218)); d = ImageDraw.Draw(img)
    d.rectangle([6, 6, 377, 505], outline=(120, 40, 30), width=10)
    f = ImageFont.truetype(FONT, 46)
    for txt, y in (('CRUNCHY', 34), ('TOAST', 88)):
        bb = d.textbbox((0, 0), txt, font=f); d.text(((384 - bb[2] + bb[0]) / 2 - bb[0], y), txt, font=f, fill=(90, 40, 25))
    # the toast slice
    d.rounded_rectangle([110, 190, 274, 380], radius=40, fill=(200, 130, 60), outline=(120, 70, 30), width=8)
    d.rounded_rectangle([132, 214, 252, 360], radius=26, fill=(236, 196, 120))
    for (x, y) in ((160, 250), (210, 300), (180, 330), (225, 240)): d.line([x, y, x + 18, y + 8], fill=(150, 90, 40), width=5)
    # the red circle + slash
    d.ellipse([70, 160, 314, 404], outline=(210, 30, 30), width=22); d.line([105, 195, 280, 370], fill=(210, 30, 30), width=24)
    f2 = ImageFont.truetype(FONT, 50); txt = 'ILLEGAL'; bb = d.textbbox((0, 0), txt, font=f2)
    d.text(((384 - bb[2] + bb[0]) / 2 - bb[0], 425), txt, font=f2, fill=(200, 25, 25))
    return np.asarray(img).astype(np.float32) / 255

def bakery():
    reset(); HK.RNG = np.random.default_rng(180)
    M = HK.materials(dict(wall=(0.95, 0.86, 0.7), trim=(0.45, 0.28, 0.18), shutter=(0.5, 0.2, 0.15), door=(0.5, 0.2, 0.15), roof=(0.58, 0.26, 0.18)), 'plaster', 180)
    M.ridge = mat('RidgeCap', (0.44, 0.2, 0.14), 0.8); M.timber = mat('Timber', (0.33, 0.22, 0.14), 0.85)
    M.roof = tmat('Roof', HK.shingle_tex((0.58, 0.26, 0.18), 187), 0.9); M.soot = mat('Soot', (0.02, 0.018, 0.016), 1.0)
    bw, bd, be, br = 3.0, 3.0, 5.2, 2.6
    B = body(-bw, bw, -bd, bd, be, M)
    B.append(bx((2 * bw + 0.12, 2 * bd + 0.12, 0.16), (0, 0, 3.15), M.trim))
    # shop window: a big glazed bay 3.2 x 1.7, a mullion grid, a timber frame; door right
    B.append(bx((3.2, 0.06, 1.7), (-0.9, -bd - 0.01, 1.05 + 0.85), M.glass))
    for x in (-2.5, -0.9, 0.7): B.append(bx((0.1, 0.12, 1.8), (x, -bd - 0.05, 1.9), M.trim))
    for z in (1.0, 2.8): B.append(bx((3.4, 0.14, 0.12), (-0.9, -bd - 0.06, z), M.trim))
    B.append(bx((3.5, 0.5, 0.1), (-0.9, -bd - 0.2, 0.98), M.trim, 0.02))
    B.append(on_front(door_leaf(M, glass=True), 1.9, PFL, -bd)); B.append(on_front(door_surround(M, transom=False, head=True, pilaster=0.12), 1.9, PFL, -bd))
    for x in (-1.5, 1.5): B.append(on_front(window(1.1, 1.3, M, flower=True, cols=2), x, 3.65, -bd))
    for xs in (-1, 1): B.append(on_side(window(0.9, 1.3, M, shutters=False, cols=2), xs, 0, 1.2, bw))
    # front gable roof: ridge along Y (rotate the kit roof)
    R = roof(bd, bw, be, br, M, o=0.4, ox=0.45, wallmat=M.wall, ws=M.ws)
    Ro = join(R, 'Roof'); Ro.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ Ro.matrix_world; apply(Ro)
    X = chim17(0, be + 0.5, be + br + 1.0, M, 0.9, 0.8)
    for o_ in X: o_.location.y = 1.6;
    # striped awning over the shop window (a sloped slab + valance)
    aw = tmat('Awning', KFstripes(256, (0.78, 0.16, 0.14), (0.97, 0.94, 0.86), 6), 0.85)
    a = tb((3.8, 1.3, 0.06), (0, 0.65, 0), aw, 1 / 3.8); a.matrix_world = Matrix.Translation((-0.9, -bd - 1.25, 2.95)) @ Matrix.Rotation(-0.38, 4, 'X') @ Matrix.Translation((0, -0.65, 0)) @ a.matrix_world; apply(a); X.append(a)
    X.append(tb((3.8, 0.04, 0.3), (-0.9, -bd - 1.28, 2.62), aw, 1 / 3.8))
    for sx in (-1, 1): X.append(rod((-0.9 + sx * 1.8, -bd, 3.35), (-0.9 + sx * 1.8, -bd - 1.2, 2.82), 0.025, M.metal, 8))
    # the sign board over the awning: SOFT BREAD ONLY
    sg = HK.tmat('BakerySign', np.flipud(sign_img('SOFT BREAD ONLY', W=1300, H=192, bg=(0.97, 0.92, 0.78), ink=(110, 50, 25), border=(110, 60, 35))).copy(), 0.7)   # (world part: flipud = the image rows go bottom-up in Blender)
    q = quad('sign', 3.7, 0.55, (0, 0, 0), sg); q.matrix_world = Matrix.Translation((0, -bd - 0.13, 5.72)) @ q.matrix_world; apply(q); X.append(q)   # (world part: moved up into the gable, clear of the upstairs windows)
    X.append(bx((3.9, 0.1, 0.72), (0, -bd - 0.07, 5.72), M.trim, 0.02))
    # the poster on the wall right of the door
    tp = HK.tmat('ToastPoster', np.flipud(toast_poster()).copy(), 0.7)
    q = quad('poster', 0.5, 0.67, (0, 0, 0), tp); q.matrix_world = Matrix.Translation((1.9, -bd - 0.12, 1.75)) @ q.matrix_world; apply(q); X.append(q)   # (world part: on the shop door, the wall spot was hidden by the door surround)
    X += stoop(5.8, 0.5, -bd, M, PFL)
    X.append(put(lamp(M), (1.0, -bd + 0.01, PFL + 2.0)))
    node(B, 'Body'); Ro.name = 'Roof'; node(X, 'Extra')
    done('t17_bakery')

# ================================================================== the bedroom fireplace (the arm comes out of it, line 19)
def fireplace():
    reset()
    M = HK.materials(dict(wall=(0.6, 0.3, 0.22), trim=(0.9, 0.88, 0.82), shutter=(0.3, 0.2, 0.1), door=(0.3, 0.2, 0.1), roof=(0.3, 0.3, 0.3)), 'brick', 185)
    soot = mat('Soot', (0.02, 0.018, 0.016), 1.0); wood = HK.tmat('MantelWood', HK.plank_tex((0.42, 0.26, 0.15), 186, planks=2), 0.6)
    hearth = HK.tmat('Hearth', HK.stone_tex((0.5, 0.48, 0.45), 187, n=128, cells=12), 0.9)
    iron = pmat('Iron', (0.06, 0.06, 0.07), 0.5, 0.6)
    W2, D, H, ow, oh, od = 0.95, 0.7, 5.8, 0.55, 0.95, 0.6   # review 1: H 3.0 -> 5.8 (ceiling ~5.5), the breast runs up into the ceiling (the arm in the flue showed above it)
    # front face at y = -D (toward the room, -Y); back at y 0 = the wall
    P = []
    P.append(tb((2 * W2, D, H - oh), (0, -D / 2, oh + (H - oh) / 2), M.wall, M.ws))        # above the opening
    for sx in (-1, 1): P.append(tb((W2 - ow, D, oh), (sx * (ow + (W2 - ow) / 2), -D / 2, oh / 2), M.wall, M.ws))
    # the firebox: soot walls + floor, a flue slot going up (open top inside, out of sight)
    P.append(bx((2 * ow, 0.06, oh + 0.5), (0, -0.05, oh / 2 + 0.25), soot))
    for sx in (-1, 1): P.append(bx((0.06, od, oh), (sx * (ow - 0.03), -D + od / 2 + 0.02, oh / 2), soot))
    P.append(bx((2 * ow, od, 0.04), (0, -D + od / 2, 0.02), soot))
    # (no ceiling inside the firebox front: the flue = the gap between the soot back wall and the front lintel, 0.4 deep)
    P.append(bx((2 * ow + 0.1, 0.06, 0.1), (0, -D - 0.01, oh + 0.03), iron))
    # mantel + hearth
    P.append(tb((2 * W2 + 0.4, 0.42, 0.12), (0, -D - 0.08, oh + 0.42), wood, 1 / 1.2, 0.02))
    P.append(tb((2 * W2 + 0.1, 0.22, 0.24), (0, -D - 0.02, oh + 0.26), wood, 1 / 1.2, 0.02))
    P.append(tb((2 * W2 + 0.6, 0.9, 0.08), (0, -D - 0.45, 0.04), hearth, 1 / 1.0, 0.02))
    # a few logs (cold) + andirons
    for (x, z) in ((-0.2, 0.15), (0.2, 0.15), (0.0, 0.32)): P.append(rod((x - 0.08, -0.25, z), (x + 0.08, -0.6, z), 0.08, wood, 8))
    for sx in (-1, 1): P.append(bx((0.04, 0.4, 0.18), (sx * 0.35, -0.42, 0.09), iron))
    join(P, 'Fireplace'); done('t17_fireplace')

if __name__ == '__main__':
    which = sys.argv[1:] or ['houses', 'church', 'busstop', 'well', 'bakery', 'fireplace']
    for k in which:
        if k == 'houses':
            for v in 'abcde': house(v)
        elif k.startswith('house_'): house(k[-1])
        else: globals()[k]()
