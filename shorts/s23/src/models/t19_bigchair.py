# #19 "Never Sit Down": THE BIG CHAIR (chairs part; supersedes the design part's big_chair() in t19_chairs.py, same size,
# same node names, same coordinates, so everything placed against it stays valid).
# Real scale (1 u = 1 m; 1 stud = 0.544 m): a red velvet tufted armchair 12 studs tall (6.6 m back top), 6.4 wide, 5.6 deep.
# Blender Z-up, FRONT = -Y (= three +Z), origin = the ground centre under the chair.
#   'Frame'     bun feet (0.85, the town grabs one each, line 31), gold fringe skirt + band, the seat box (its inside = THE PIT:
#               'MouthRed' walls, 'MouthDark' floor, down to the feet), rolled arms with scroll faces + gold buttons, the
#               DEEP-TUFTED BACK (real pillows between diamond seams, buttons sunk at every crossing), the top roll, and the
#               UNDERSIDE (black cambric dust cover + jute webbing + tacks: the flat bottom the town sits on in line 35).
#   'Lid'       the giant LUMPY seat cushion (bulging cube shapes of what is inside; underside 'MouthRed'). ORIGIN = THE HINGE
#               at the cushion's top-back edge: three lid.rotation.x = -a opens it (0 shut, 1.22 = 70 deg). Dense top grid
#               (the rig moves a lump under it by displacing vertices).
#   'EyeL/EyeR' covered BUTTON EYES (r 0.57) at x -/+1.18, z 4.7 on the back; ORIGIN = the button centre; shut = flush in a
#               dimple of the tufting; pop out along three +Z (0.2-0.3).
#   'Trumpet'   a brass trumpet bell + valves sticking out of the RIGHT seam (origin = where it enters the seam: wiggle = toot)
#   'SeamShoe'  a sneaker toe-up in the LEFT seam near the front; 'SeamBoot' a work boot further back in the left seam
#   'Mailbag'   a canvas mailbag corner + strap + two letters poking from the back-right seam (cushion / back)
#   'Hoard'     the floor of the pit: coins, a shoe, a hat (seen when the lid gapes, line 26)
#   empty 'FootFL/FootFR/FootBL/FootBR' the four bun-foot centres (top), 'MouthC' the pit centre at the hinge height
# Run: python3 src/models/t19_bigchair.py   (writes assets/t19_bigchair.glb and the same file as assets/t19_big_chair.glb,
# the name town19.js places)
import sys, os, shutil; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t19_chairs import *
from t19_chairs import velvet_tex, cushion, pan, mouth_mats, sneaker, hinge_origin

W, D, ZF, ZS, ZT = 6.4, 5.6, 0.85, 1.95, 6.6        # width, depth, feet top, seat box top (= the hinge base), back top
AW, AZ = 1.15, 3.7                                   # arm width, arm top
BY0 = D / 2 - 1.25                                   # the back's front face (y)
IW = W - 2 * AW; SD = BY0 + D / 2                    # inner width, seat depth (front edge to the back)
TA = 0.59                                            # tufting lattice (the eyes sit on two of its crossings)
TZ0 = 4.7 - 4 * TA

def cambric_tex(n=256):
    a = np.ones((n, n, 3), np.float32) * np.array((0.3, 0.055, 0.07), np.float32)   # (review19 r1) burgundy, not black: upside down (35) the bottom read as a black grill
    v, u = (np.mgrid[0:n, 0:n] + 0.5) / n
    a *= (1 + 0.12 * np.sin(u * n * 1.6))[..., None] * (1 + 0.12 * np.sin(v * n * 1.6))[..., None]   # the weave
    a *= (0.9 + 0.1 * HK.pn(n, n, 12, 12, 21))[..., None]
    return np.clip(a, 0, 1)

def jute_tex(n=128):
    a = np.ones((n, n, 3), np.float32) * np.array((0.62, 0.5, 0.32), np.float32)
    v, u = (np.mgrid[0:n, 0:n] + 0.5) / n
    a *= (0.82 + 0.18 * (np.sin(u * 90) * np.sin(v * 90) > 0))[..., None]
    a[(np.abs(v - 0.5) > 0.44)] *= 0.7
    return np.clip(a * (0.92 + 0.08 * HK.pn(n, n, 20, 20, 4)[..., None]), 0, 1)

def tufted_face(name, x0, x1, z0, z1, y, M, nx=110, nz=96, depth=0.17, holes=()):
    """the deep-buttoned back's front face: a grid at y facing -Y, pillows bulging toward -Y between the diamond seams of the
    TA lattice (buttons at the crossings); `holes` [(x, z, r)] stay flat (the eyes sit there). Edges fade flat to y."""
    bm = bmesh.new(); V = []
    for j in range(nz + 1):
        row = []
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx; z = z0 + (z1 - z0) * j / nz
            p = (x / TA + (z - TZ0) / TA) / 2; q = (x / TA - (z - TZ0) / TA) / 2
            f = abs(math.sin(math.pi * p) * math.sin(math.pi * q)) ** 0.55
            e = min(1, (x - x0) / 0.35, (x1 - x) / 0.35, (z - z0) / 0.25, (z1 - z) / 0.35); e = max(0, e); e = e * e * (3 - 2 * e)
            for (hx, hz, hr) in holes:
                d = math.hypot(x - hx, z - hz); k = min(1, max(0, (d - hr) / 0.3)); e *= k * k * (3 - 2 * k)
            row.append(bm.verts.new((x, y + 0.04 * (1 - e) - depth * f * e, z)))
        V.append(row)
    for j in range(nz):
        for i in range(nx): bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    if o.data.polygons[0].normal.y > 0: bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.flip_normals(); bpy.ops.object.mode_set(mode='OBJECT')
    me.materials.append(M); [setattr(p, 'use_smooth', True) for p in me.polygons]
    uvp(o, 1 / 1.4); return o

def lumpy(o, lumps, zmin):
    """bulging-cube lumps on the cushion top: supergaussian squares [(x, y, r, h)] (what is inside, pressing up)"""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    for v in bm.verts:
        if v.co.z < zmin: continue
        dz = 0
        for (lx, ly, lr, lh) in lumps: dz += lh * math.exp(-(((v.co.x - lx) / lr) ** 4 + ((v.co.y - ly) / lr) ** 4))
        v.co.z += dz
    bm.normal_update(); bm.to_mesh(me); bm.free()

def trumpet(brass, valve):
    """a trumpet's bell + leadpipe + 3 valves; built along +X (the bell mouth at +X), origin at x 0 (the seam end)"""
    P = [K.lathe('bell', [(0.03, 0.0), (0.035, 0.2), (0.05, 0.42), (0.09, 0.56), (0.17, 0.65), (0.27, 0.7), (0.29, 0.712), (0.26, 0.715), (0.0, 0.69)], brass, segs=36)]
    rot(P[0], ry=1.5708)
    P.append(rod((-0.35, 0.0, 0.0), (0.02, 0.0, 0.0), 0.028, brass, 12))
    P.append(rod((-0.35, 0.0, -0.12), (0.1, 0.0, -0.12), 0.028, brass, 12))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.06, minor_radius=0.028, major_segments=16, minor_segments=8, location=(-0.35, 0, -0.06), rotation=(1.5708, 0, 0)); P.append(bpy.context.object); P[-1].data.materials.append(brass)
    for k in range(3):
        x = -0.15 + k * 0.075
        P.append(K.cyl('v', 0.026, 0.2, (x, 0, -0.06), brass, verts=14))
        P.append(K.cyl('vc', 0.034, 0.03, (x, 0, 0.05), valve, verts=14))
        P.append(K.cyl('vb', 0.012, 0.04, (x, 0, 0.08), brass, verts=8))
    return join(P, 'Trumpet')

def big_chair():
    reset()
    vel = T('BigVelvet', velvet_tex((0.74, 0.07, 0.09), seed=5), 0.92)
    velB = T('BigVelvetBack', velvet_tex((0.7, 0.06, 0.085), seed=7), 0.92)
    velD = mat('BigVelvetSeam', (0.34, 0.02, 0.035), 0.9)
    wood = T('BigWood', HK.plank_tex((0.44, 0.25, 0.12), 91, planks=2), 0.45)
    gold = pmat('BigFringeGold', (0.9, 0.7, 0.28), 0.38, 0.6); btn = mat('BigButton', (0.52, 0.035, 0.05), 0.55)
    red, dark = mouth_mats(); red2 = mat('BigMouthRed', (0.4, 0.02, 0.045), 0.7)
    cam_ = T('BigCambric', cambric_tex(), 0.95); jute = T('BigWebbing', jute_tex(), 0.9); tack = pmat('BigTack', (0.55, 0.5, 0.42), 0.4, 0.8)
    P = []
    # bun feet (turned walnut, brass caps)
    FEET = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = (sx * (W / 2 - 0.55), sy * (D / 2 - 0.55)); FEET.append(c)
            P.append(K.lathe('foot', [(0.0, 0.0), (0.28, 0.0), (0.33, 0.04), (0.42, 0.18), (0.45, 0.36), (0.38, 0.58), (0.3, 0.7), (0.38, 0.78), (0.42, ZF), (0.0, ZF)], wood, segs=32, loc=(c[0], c[1], 0)))
            P.append(K.lathe('cap', [(0.0, 0.0), (0.3, 0.0), (0.3, 0.035), (0.0, 0.035)], gold, segs=32, loc=(c[0], c[1], -0.0)))
    # THE UNDERSIDE: the cambric dust cover (flat, the whole footprint), jute webbing straps, a row of tacks round the edge
    P.append(uvp(bx((W - 0.06, D - 0.06, 0.04), (0, 0, ZF + 0.02), cam_, 0.01), 1 / 1.2))
    for k in range(3):
        y = -D / 2 + 0.95 + k * (D - 1.9) / 2; P.append(uvp(bx((W - 0.3, 0.32, 0.012), (0, y, ZF - 0.006), jute, 0.003), 1 / 0.32))
    for k in range(4):
        x = -W / 2 + 0.95 + k * (W - 1.9) / 3; P.append(uvp(bx((0.32, D - 0.3, 0.01), (x, 0, ZF - 0.012), jute, 0.003), 1 / 0.32))
    for k in range(int(2 * (W + D) / 0.3)):
        u = k * 0.3
        if u < W: p = (-W / 2 + 0.08 + u, -D / 2 + 0.08)
        elif u < W + D: p = (W / 2 - 0.08, -D / 2 + 0.08 + (u - W))
        elif u < 2 * W + D: p = (W / 2 - 0.08 - (u - W - D), D / 2 - 0.08)
        else: p = (-W / 2 + 0.08, D / 2 - 0.08 - (u - 2 * W - D))
        if abs(p[0]) < W / 2 - 0.02 and abs(p[1]) < D / 2 - 0.02: P.append(K.cyl('t', 0.025, 0.012, (p[0], p[1], ZF - 0.002), tack, verts=8))
    # the fringed skirt (hangs from the band over the top of the feet) + the gold band
    for k in range(int(2 * (W + D) / 0.08)):
        u = k * 0.08
        if u < W: p, n = (-W / 2 + u, -D / 2 - 0.035), (0, -1)
        elif u < W + D: p, n = (W / 2 + 0.035, -D / 2 + (u - W)), (1, 0)
        elif u < 2 * W + D: p, n = (W / 2 - (u - W - D), D / 2 + 0.035), (0, 1)
        else: p, n = (-W / 2 - 0.035, D / 2 - (u - 2 * W - D)), (-1, 0)
        L = 0.26 + 0.03 * math.sin(k * 1.7)
        P.append(rod((p[0], p[1], ZF + 0.18), (p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, ZF + 0.18 - L), 0.016, gold, 5))
    for sy in (-1, 1): P.append(bx((W + 0.1, 0.08, 0.12), (0, sy * (D / 2 + 0.01), ZF + 0.2), gold, 0.03))
    for sx in (-1, 1): P.append(bx((0.08, D + 0.1, 0.12), (sx * (W / 2 + 0.01), 0, ZF + 0.2), gold, 0.03))
    # THE SEAT BOX = THE PIT: velvet outside, red walls, dark floor, down to the dust cover
    PB = pan(IW, SD, ZF + 0.04, ZS, 0.22, vel, red2, dark)
    for o in PB: o.location.y += (-D / 2 + SD / 2); apply(o)
    P += PB
    P.append(rod((-IW / 2, -D / 2 - 0.01, ZS - 0.03), (IW / 2, -D / 2 - 0.01, ZS - 0.03), 0.05, velD, 12))     # front welt
    # rolled arms (a box + the roll on top + a scroll face with a gold button + a welt round the scroll)
    for sx in (-1, 1):
        x = sx * (W / 2 - AW / 2)
        P.append(uvp(bx((AW, D - 0.04, AZ - 0.55 - ZF), (x, -0.02, ZF + (AZ - 0.55 - ZF) / 2), vel, 0.12), 1 / 1.6))
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.66, depth=D - 0.06, location=(x + sx * 0.08, -0.03, AZ - 0.66), rotation=(1.5708, 0, 0)); o = bpy.context.object
        m = o.modifiers.new('bv', 'BEVEL'); m.width = 0.14; m.segments = 4; bpy.ops.object.modifier_apply(modifier='bv'); bpy.ops.object.shade_smooth(); o.data.materials.append(vel); uvp(o, 1 / 1.6); P.append(o)
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.52, depth=0.06, location=(x + sx * 0.08, -D / 2 - 0.08, AZ - 0.66), rotation=(1.5708, 0, 0)); o = bpy.context.object; o.data.materials.append(velD); P.append(o)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.55, minor_radius=0.04, major_segments=40, minor_segments=8, location=(x + sx * 0.08, -D / 2 - 0.1, AZ - 0.66), rotation=(1.5708, 0, 0)); o = bpy.context.object; o.data.materials.append(gold); P.append(o)
        P.append(sph(0.14, (x + sx * 0.08, -D / 2 - 0.13, AZ - 0.66), gold, scale=(1, 0.5, 1), seg=16, ring=8))
        # the arm's inner face pleats (vertical welts: the arm reads upholstered, not a slab)
        for k in range(5):
            y = -D / 2 + 0.6 + k * (D - 1.6) / 4
            P.append(rod((sx * (IW / 2 + 0.005), y, ZS + 0.15), (sx * (IW / 2 + 0.005), y, AZ - 0.7), 0.025, velD, 6))
    # THE BACK: a slab, its front face deep-tufted, a top roll, the back panel behind
    BT = D / 2 - BY0
    P.append(uvp(bx((W - 0.1, BT - 0.1, ZT - 0.6 - ZF), (0, BY0 + 0.1 + (BT - 0.1) / 2, (ZT - 0.6 + ZF) / 2), vel, 0.14), 1 / 1.6))
    EY = [(-1.18, 4.7, 0.5), (1.18, 4.7, 0.5)]
    face = tufted_face('tuft', -W / 2 + 0.06, W / 2 - 0.06, ZS + 0.25, ZT - 0.62, BY0 + 0.06, velB, holes=EY); P.append(face)
    for i in range(-6, 7):
        for j in range(-4, 8):
            if (i + j) % 2: continue
            x, z = i * TA, TZ0 + j * TA
            if abs(x) > W / 2 - 0.4 or z < ZS + 0.85 or z > ZT - 1.0: continue
            if z < AZ - 0.2 and abs(x) > IW / 2 - 0.1: continue
            if any(math.hypot(x - ex, z - ez) < 0.4 for ex, ez, _ in EY): continue
            P.append(sph(0.085, (x, BY0 + 0.07, z), btn, scale=(1, 0.6, 1), seg=12, ring=6))
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.66, depth=W - 0.04, location=(0, BY0 + 0.6, ZT - 0.66), rotation=(0, 1.5708, 0)); o = bpy.context.object
    m = o.modifiers.new('bv', 'BEVEL'); m.width = 0.16; m.segments = 4; bpy.ops.object.modifier_apply(modifier='bv'); bpy.ops.object.shade_smooth(); o.data.materials.append(vel); uvp(o, 1 / 1.6); P.append(o)
    P.append(rod((-W / 2 + 0.05, BY0 + 0.0, ZT - 0.66), (W / 2 - 0.05, BY0 + 0.0, ZT - 0.66), 0.045, velD, 10))
    join(P, 'Frame')
    # ---------------------------------------------------------------- things stuck in the seams (own nodes: they fly out in 32)
    shoeM = (mat('ShoeSole', (0.95, 0.95, 0.93), 0.6), mat('ShoeRed', (0.85, 0.15, 0.12), 0.5), mat('ShoeLace', (1, 1, 1), 0.6))
    sx0 = -IW / 2 + 0.02
    def stick(o, d, at, name, back=0.12):
        # a thing stuck in a seam: its local +X (toe / bell) points along d, its heel end pushed `back` into the seam at `at`
        d = Vector(d).normalized(); q = Vector((1, 0, 0)).rotation_difference(d)
        o.matrix_world = Matrix.Translation(Vector(at) + d * (0.2 - back)) @ q.to_matrix().to_4x4() @ o.matrix_world; apply(o); o.name = name; K.set_origin(o, at); return o
    o = sneaker((0, 0, 0), 0, shoeM, 2.4); stick(o, (0.35, -0.45, 0.82), (sx0 + 0.02, -1.6, ZS + 0.85), 'SeamShoe', back=0.0)
    bootM = (mat('BootSole', (0.16, 0.1, 0.07), 0.8), mat('BootLeather', (0.5, 0.31, 0.15), 0.7), mat('BootLace', (0.85, 0.75, 0.5), 0.7))
    o = sneaker((0, 0, 0), 0, bootM, 2.5); o.matrix_world = Matrix.Rotation(3.1416, 4, 'X') @ o.matrix_world; apply(o); stick(o, (0.25, 0.2, 0.95), (sx0 + 0.03, 0.55, ZS + 0.85), 'SeamBoot', back=0.0)
    brass = pmat('TrumpetBrass', (0.95, 0.75, 0.32), 0.2, 1.0); valve = mat('TrumpetPearl', (0.95, 0.92, 0.85), 0.3)
    tr = trumpet(brass, valve); tr.scale = (1.7, 1.7, 1.7); apply(tr); stick(tr, (-0.3, -0.45, 0.85), (IW / 2 - 0.04, -1.3, ZS + 0.8), 'Trumpet', back=0.45)
    bag = T('MailbagCanvas', velvet_tex((0.62, 0.54, 0.38), seed=11), 0.9); strap = mat('MailbagStrap', (0.36, 0.22, 0.12), 0.7)
    paper = mat('Letter', (0.97, 0.96, 0.9), 0.7); stamp = mat('LetterStamp', (0.2, 0.35, 0.75), 0.6)
    MB = [bx((0.9, 0.42, 0.55), (0, 0, 0), bag, 0.1), bx((0.92, 0.06, 0.12), (0, -0.2, 0.1), strap, 0.015), bx((0.12, 0.06, 0.16), (0, -0.23, 0.02), pmat('Buckle', (0.8, 0.7, 0.4), 0.3, 0.9), 0.01)]
    for k, (lx, rz_) in enumerate([(-0.18, 0.2), (0.12, -0.25)]):
        l = bx((0.36, 0.01, 0.24), (lx, 0.0, 0.33), paper, 0.004); rot(l, rz=rz_, rx=0.15); MB.append(l)
        MB.append(bx((0.06, 0.012, 0.07), (lx + 0.12, -0.006, 0.38), stamp, 0.002))
    mb = join(MB, 'Mailbag'); rot(mb, rz=0.6, ry=0.5, rx=-0.35); mb.location = (IW / 2 - 0.4, BY0 - 0.12, ZS + 0.6); apply(mb); K.set_origin(mb, (IW / 2 - 0.4, BY0 - 0.1, ZS + 0.5))
    # the hoard on the pit floor (coins, a hat, a shoe, a spoon)
    coin = pmat('Coin', (0.95, 0.78, 0.3), 0.3, 1.0); felt = mat('HoardHat', (0.25, 0.32, 0.55), 0.8)
    H = []; rng = np.random.default_rng(19); y0 = -D / 2 + SD / 2
    for k in range(70):
        x = rng.uniform(-IW / 2 + 0.35, IW / 2 - 0.35); y = y0 + rng.uniform(-SD / 2 + 0.35, SD / 2 - 0.35)
        c = K.cyl('c', 0.11, 0.025, (x, y, ZF + 0.07 + 0.03 * (k % 3)), coin, verts=14); rot(c, rx=rng.uniform(-0.4, 0.4), ry=rng.uniform(-0.4, 0.4), about=(x, y, ZF + 0.07)); H.append(c)
    o = sneaker((0, 0, 0), 0, shoeM, 1.5); o.location = (0.9, y0 - 0.4, ZF + 0.06); apply(o); rot(o, rz=0.7, about=(0.9, y0 - 0.4, 0)); H.append(o)
    H.append(K.lathe('hat', [(0.0, 0.0), (0.42, 0.0), (0.42, 0.03), (0.26, 0.04), (0.24, 0.3), (0.0, 0.32)], felt, segs=28, loc=(-0.8, y0 + 0.5, ZF + 0.06)))
    hd = join(H, 'Hoard')
    # ---------------------------------------------------------------- THE LID: the giant lumpy seat cushion
    c = cushion('Lid', IW - 0.06, SD - 0.06, 0.6, ZS, vel, red, puff=0.2, cuts=30)
    lumpy(c, [(-0.95, -0.7, 0.42, 0.24), (0.75, -1.05, 0.38, 0.2), (0.35, 0.65, 0.5, 0.26), (-0.6, 1.0, 0.36, 0.17), (1.3, 0.25, 0.3, 0.15), (-1.45, 0.2, 0.28, 0.12)], ZS + 0.55)
    c.location.y += -D / 2 + SD / 2; apply(c)
    pip = [rod((-IW / 2 + 0.06, -D / 2 + 0.03, ZS + 0.32), (IW / 2 - 0.06, -D / 2 + 0.03, ZS + 0.32), 0.05, velD, 10)]
    lid = join([c] + pip, 'Lid'); hinge_origin(lid, BY0 - 0.03, ZS + 0.6)
    # ---------------------------------------------------------------- THE BUTTON EYES
    for side, sx in (('L', -1), ('R', 1)):
        x, z, y = sx * 1.18, 4.7, BY0 + 0.06
        ES = 1.3
        dome = K.lathe('dome', [(0.0, -0.02), (0.42, -0.02), (0.44, 0.05), (0.4, 0.13), (0.28, 0.19), (0.0, 0.21)], mat('EyeVelvet', (0.82, 0.09, 0.11), 0.5), segs=48)
        rim = K.lathe('rim', [(0.3, 0.17), (0.34, 0.205), (0.3, 0.215), (0.0, 0.215)], mat('EyeRim', (0.32, 0.02, 0.04), 0.45), segs=48)
        holes = [K.cyl('h', 0.045, 0.02, (hx, hy, 0.218), mat('EyeHole', (0.03, 0.0, 0.0), 0.9), verts=12) for hx, hy in ((-0.09, -0.09), (0.09, -0.09), (-0.09, 0.09), (0.09, 0.09))]
        th = mat('EyeThread', (0.95, 0.9, 0.82), 0.6)
        t1 = bx((0.27, 0.035, 0.012), (0, 0, 0.226), th, 0.004); t2 = bx((0.27, 0.035, 0.012), (0, 0, 0.226), th, 0.004); rot(t2, rz=1.5708)
        e = join([dome, rim] + holes + [t1, t2], 'Eye' + side)
        e.scale = (ES, ES, ES); apply(e)
        rot(e, rx=1.5708)
        e.location = (x, y, z); apply(e); K.set_origin(e, (x, y, z))
    # empties (marks for the rig)
    for nm, (fx, fy) in zip(('FootFL', 'FootBL', 'FootFR', 'FootBR'), FEET): node_empty(nm, (fx, fy, ZF))
    node_empty('MouthC', (0, -D / 2 + SD / 2, ZS))
    done('t19_bigchair')
    shutil.copyfile(os.path.join(K.OUT, 't19_bigchair.glb'), os.path.join(K.OUT, 't19_big_chair.glb'))

if __name__ == '__main__':
    big_chair()
