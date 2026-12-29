# #19 "Never Sit Down": THE LIVING CHAIRS (design part: the first four + THE BIG CHAIR). Real scale (1 u = 1 m; R6 Daniel 2.23,
# Mia 1.73, Dad 2.72 = 5 studs -> 1 stud = 0.544 m). Blender Z-up, FRONT = -Y (= +Z in three.js), origin = the ground centre
# under the chair unless noted. Every chair is TWO+ named nodes so web/story/m19 can rig it as a pure function of time:
#   'Frame'  everything that does not move (legs, seat pan / box, back, arms); the seat pan is HOLLOW: its inside is the
#            MOUTH (material 'MouthRed' walls, 'MouthDark' floor), seen only when the lid is open.
#   'Lid'    the CUSHION = the mouth's lid. ORIGIN = THE HINGE: the back edge of the cushion's TOP (x 0) (a hinge at the
#            top-back edge: the opening lid swings forward-up, never back into the chair's back). In three.js the
#            lid opens with lid.rotation.x = -angle (0 shut, ~1.2 rad = the ~70 deg open mouth); its underside is 'MouthRed'.
#   (+ per chair extras below). Material names are stable: 'MouthRed', 'MouthDark', '<Chair>Cushion', ...
#   t19_stool_bakery  round bakery counter stool: turned oak legs (4, splayed), a chrome foot ring, a wooden seat pan (the mouth),
#                     a puffy round RED vinyl cushion with white piping (the Lid). Seat top 0.86, cushion r 0.31.
#   t19_stool_hero    the same stool with the MINT-GREEN cushion (the hero stool: reads again in the trap circle, line 27).
#   t19_school_chair  a classroom chair: steel tube sled frame, a moulded TEAL plastic back, a seat tray (the mouth) and a teal
#                     seat pad (the Lid). Seat top 0.84, 0.52 x 0.5.
#   t19_porch_swing   a honey-oak slatted PORCH SWING, 1.9 wide: seat box (the mouth) + a striped canvas seat cushion (the
#                     Lid), slatted back, arms; 'ChainL' / 'ChainR' = the hanging chains (real links: two short legs from the
#                     arm's front + back eyes join a ring, one chain up to the hook), each ORIGIN = ITS CEILING HOOK (rotate it
#                     about X to swing; hide / drop one to 'unhook' it); 'HookL' / 'HookR' the eye bolts in the porch ceiling.
#                     Origin = the deck under the swing; seat top 0.86 above the deck; the hooks at HOOK_Z = 3.10 (our porch,
#                     house x 1.3: the deck at 0.585, the ceiling underside at 3.69 -> 3.10 above the deck).
#   t19_big_chair     THE BIG CHAIR: a red velvet tufted armchair 12 studs tall (6.6 m back top), 6.4 wide, 5.6 deep: bun feet
#                     (0.85 tall, the town grabs these, line 31), a fringed skirt, rolled arms, a tufted back (diamond seams +
#                     buttons), 'Lid' = the giant LUMPY seat cushion (bulges of what is inside; the hinge at its back edge,
#                     the underside velvet-dark red), the mouth pit inside the seat box, things stuck in the seams (a sneaker,
#                     a work boot, a brass trumpet bell, a mailbag corner) in 'Frame'; 'EyeL' / 'EyeR' = the two big covered
#                     BUTTON EYES on the back (r 0.55, origin = the button centre: pop them out along three +Z; shut = flush).
# Run: python3 src/models/t19_chairs.py [stool_bakery stool_hero school_chair porch_swing big_chair]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
import kit as K
import bmesh, math

HOOK_Z = 3.10

def velvet_tex(base, n=256, seed=5, diamond=None, lw=0.035):
    """velvet: soft mottled pile (+ optional diamond tufting seams: lines u+v = k, u-v = k in one tile)."""
    a = np.ones((n, n, 3), np.float32) * np.array(base, np.float32)
    a *= (0.9 + 0.07 * HK.pn(n, n, 30, 30, seed)[..., None] + 0.03 * HK.pn(n, n, 90, 90, seed + 1)[..., None])
    if diamond:
        v, u = (np.mgrid[0:n, 0:n] + 0.5) / n
        d1 = np.abs(((u + v) % 1.0) - 0.5); d2 = np.abs(((u - v) % 1.0) - 0.5)
        d = np.minimum(np.minimum(d1, 0.5 - d1), np.minimum(d2, 0.5 - d2))      # distance to the nearest seam
        a *= (1 - 0.42 * np.exp(-(d / lw) ** 2))[..., None]                      # the seam crease
        a *= (0.93 + 0.1 * np.clip(d / 0.25, 0, 1))[..., None]                   # the pillow between seams lighter
    return np.clip(a, 0, 1)

def stripes_tex(c1, c2, n=128, k=6, vertical=True):
    a = np.zeros((n, n, 3), np.float32); u = (np.arange(n) + 0.5) / n
    s = ((u * k) % 1) < 0.5
    for i in range(n):
        if vertical: a[:, i] = c1 if s[i] else c2
        else: a[i, :] = c1 if s[i] else c2
    return np.clip(a * (0.95 + 0.05 * HK.pn(n, n, 20, 20, 3)[..., None]), 0, 1)

def cushion(name, W, D, H, z0, M, Mbot, puff=0.06, lumps=(), cuts=14, round_=False, R=None):
    """a soft cushion: box (or disc if round_) W x D, H thick from z0, its top puffed by `puff` toward the centre + gaussian
    `lumps` [(x, y, r, h)]; bottom faces get Mbot (the mouth-red underside)."""
    if round_:
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=R, depth=H, location=(0, 0, z0 + H / 2))
    else:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z0 + H / 2)); o = bpy.context.object; o.scale = (W, D, H); apply(o)
    o = bpy.context.object; o.name = name
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    if round_:
        top = [f for f in bm.faces if f.normal.z > 0.9]
        bmesh.ops.inset_region(bm, faces=top, thickness=R * 0.18); bmesh.ops.inset_region(bm, faces=top, thickness=R * 0.3); bmesh.ops.inset_region(bm, faces=top, thickness=R * 0.3)
        bmesh.ops.poke(bm, faces=[f for f in bm.faces if f.normal.z > 0.9 and len(f.verts) > 4])
    else:
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    zt = z0 + H
    for v in bm.verts:
        if v.co.z > zt - 1e-4:
            if round_: q = min(1.0, math.hypot(v.co.x, v.co.y) / R); f = 1 - q ** 4
            else: f = (1 - min(1, abs(2 * v.co.x / W)) ** 4) * (1 - min(1, abs(2 * v.co.y / D)) ** 4)
            dz = puff * f
            for (lx, ly, lr, lh) in lumps: dz += lh * math.exp(-((v.co.x - lx) ** 2 + (v.co.y - ly) ** 2) / (lr * lr)) * f ** 0.3
            v.co.z += dz
        elif v.co.z > z0 + 1e-4 and not round_:
            # sides bulge out a little (a stuffed cushion, not a box)
            t = (v.co.z - z0) / H; b = 1 + 0.035 * math.sin(math.pi * t)
            v.co.x *= b; v.co.y *= b
    bm.normal_update()
    for f in bm.faces: f.material_index = 1 if f.normal.z < -0.9 else 0
    bm.to_mesh(me); bm.free()
    me.materials.append(M); me.materials.append(Mbot)
    for p in me.polygons: p.use_smooth = True
    uvp(o, 1.0 / max(W if not round_ else 2 * R, 0.3))
    if getattr(Mbot, 'name', '').startswith('MouthRed'):
        # (review19 r1) THE ROOF OF THE MOUTH: a flat red underside read as a plank when the lid gapes, so the lid's underside
        # gets palate ridges (dark-red half-buried rods across it + a centre seam), all inside the pan opening (shut = hidden)
        # (r2: straight bars read as a printed '=' sign: now soft CHEVRON rugae curving back from the front, no centre seam)
        rid = mat('MouthRidge', (0.3, 0.012, 0.035), 0.6)
        sw, sd = (1.1 * R, 1.1 * R) if round_ else (0.62 * W, 0.62 * D)
        n = 4 if round_ else 5; r = max(0.01, 0.022 * min(sw, sd)); P = [o]
        for k in range(n):
            y = -sd / 2 + sd * (k + 0.5) / n; hw = sw / 2 * (math.sqrt(max(0.0, 1 - (2 * y / sd) ** 2)) if round_ else 1.0) * (1.0 - 0.25 * k / n)
            c = 0.5 * sd / n; z = z0 + 0.3 * r
            P.append(rod((-hw, y + c, z), (-0.12 * hw, y, z), r, rid, 10)); P.append(rod((0.12 * hw, y, z), (hw, y + c, z), r, rid, 10))
            P.append(rod((-0.14 * hw, y, z), (0.14 * hw, y, z), r, rid, 10))
        o = join(P, name)
    return o

def mouth_mats():
    return mat('MouthRed', (0.42, 0.03, 0.05), 0.55), mat('MouthDark', (0.1, 0.0, 0.015), 0.8)

def pan(W, D, z0, z1, wall, Mout, Mred, Mdark, round_=False, R=None):
    """the seat pan / box = the mouth: an open-topped box (or cup) z0..z1, outer Mout, inner walls Mred, floor Mdark."""
    P = []
    if round_:
        P.append(K.lathe('PanOut', [(R * 0.55, z0), (R, z0 + 0.02), (R, z1)], Mout, segs=40))
        P.append(K.lathe('PanIn', [(R - wall, z1), (R - wall, z0 + 0.03)][::-1], Mred, segs=40))
        P.append(K.lathe('PanRim', [(R - wall, z1), (R, z1)], Mout, segs=40))
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=R - wall, depth=0.01, location=(0, 0, z0 + 0.03)); o = bpy.context.object; o.data.materials.append(Mdark); P.append(o)
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=R * 0.56, depth=0.02, location=(0, 0, z0 + 0.01)); o = bpy.context.object; o.data.materials.append(Mout); P.append(o)
        return P
    h = z1 - z0
    P.append(bx((W - 0.006, D - 0.006, 0.03), (0, 0, z0 + 0.016), Mout, 0.005))     # (inset: no coplanar faces with the walls)
    P.append(bx((W - 2 * wall, D - 2 * wall, 0.01), (0, 0, z0 + 0.035), Mdark, 0))
    for sx in (-1, 1):
        P.append(bx((wall, D, h), (sx * (W - wall) / 2, 0, z0 + h / 2), Mout, 0.008))
        P.append(bx((0.004, D - 2 * wall, h - 0.04), (sx * (W / 2 - wall - 0.002), 0, z0 + h / 2 + 0.02), Mred, 0))
    for sy in (-1, 1):
        P.append(bx((W - 2 * wall, wall, h), (0, sy * (D - wall) / 2, z0 + h / 2), Mout, 0.008))
        P.append(bx((W - 2 * wall, 0.004, h - 0.04), (0, sy * (D / 2 - wall - 0.002), z0 + h / 2 + 0.02), Mred, 0))
    return P

def hinge_origin(o, y, z):
    K.set_origin(o, (0, y, z))

# ================================================================== the bakery stools
def stool(name, rgb, pipe=(0.97, 0.96, 0.92)):
    reset()
    oak = T('StoolOak', HK.plank_tex((0.66, 0.44, 0.26), 71, planks=3), 0.55)
    chrome = pmat('StoolChrome', (0.86, 0.87, 0.9), 0.18, 1.0)
    cush = mat('StoolCushion', rgb, 0.32); piping = mat('StoolPiping', pipe, 0.4)
    red, dark = mouth_mats()
    R, ZP, ZL = 0.31, 0.62, 0.74      # cushion radius, pan bottom, pan top (= the lid hinge height)
    P = pan(0, 0, ZP, ZL, 0.03, oak, red, dark, round_=True, R=R)
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.append(rod((sx * 0.17, sy * 0.17, ZP + 0.01), (sx * 0.25, sy * 0.25, 0.0), 0.032, oak, 12))
            P.append(sph(0.034, (sx * 0.25, sy * 0.25, 0.012), chrome, seg=10, ring=6))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.215, minor_radius=0.014, major_segments=40, minor_segments=8, location=(0, 0, 0.3)); o = bpy.context.object; o.data.materials.append(chrome); P.append(o)
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(rod((sx * 0.145, sy * 0.145, 0.3), (sx * 0.208, sy * 0.208, 0.3), 0.01, chrome, 6))
    join(P, 'Frame')
    c = cushion('Lid', 0, 0, 0.1, ZL, cush, red, puff=0.035, round_=True, R=R + 0.012)
    bpy.ops.mesh.primitive_torus_add(major_radius=R + 0.012, minor_radius=0.012, major_segments=48, minor_segments=8, location=(0, 0, ZL + 0.05)); t = bpy.context.object; t.data.materials.append(piping)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.022, depth=0.012, location=(0, 0, ZL + 0.137)); b = bpy.context.object; b.data.materials.append(piping)
    lid = join([c, t, b], 'Lid'); hinge_origin(lid, R + 0.012, ZL + 0.1)
    done(name)

def stool_bakery(): stool('t19_stool_bakery', (0.86, 0.12, 0.12))
def stool_hero(): stool('t19_stool_hero', (0.42, 0.88, 0.7))

# ================================================================== the classroom chair
def school_chair():
    reset()
    steel = pmat('SchoolSteel', (0.72, 0.74, 0.78), 0.3, 1.0); shell = mat('SchoolShell', (0.18, 0.62, 0.66), 0.35)
    rub = mat('SchoolFeet', (0.1, 0.1, 0.11), 0.8); red, dark = mouth_mats()
    W, D, ZP, ZL = 0.54, 0.5, 0.7, 0.79
    P = pan(W, D, ZP, ZL, 0.025, shell, red, dark)
    # steel sled frame: two side runners on the floor up to the seat, back posts up to the backrest
    for sx in (-1, 1):
        x = sx * 0.24
        P.append(rod((x, -0.24, 0.02), (x, 0.26, 0.02), 0.016, steel, 10))
        P.append(rod((x, -0.24, 0.02), (x, -0.2, ZP), 0.016, steel, 10)); P.append(rod((x, 0.26, 0.02), (x, 0.22, ZP), 0.016, steel, 10))
        P.append(rod((x, 0.22, ZP), (x, 0.27, 1.45), 0.016, steel, 10))
        for y in (-0.24, 0.26): P.append(bx((0.05, 0.06, 0.02), (x, y, 0.01), rub, 0.004))
    P.append(rod((-0.24, -0.2, ZP - 0.02), (0.24, -0.2, ZP - 0.02), 0.012, steel, 8)); P.append(rod((-0.24, 0.22, ZP - 0.02), (0.24, 0.22, ZP - 0.02), 0.012, steel, 8))
    # the moulded back: a curved shell (a bent box), a hand slot
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.28, 1.2)); b = bpy.context.object; b.scale = (0.52, 0.03, 0.42); apply(b)
    me = b.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=10, use_grid_fill=True)
    for v in bm.verts: v.co.y += 0.09 * (v.co.x / 0.26) ** 2 - 0.02 * ((v.co.z - 1.2) / 0.21)
    bm.to_mesh(me); bm.free(); me.materials.append(shell); K.bpy.ops.object.shade_smooth()
    m = b.modifiers.new('bv', 'BEVEL'); m.width = 0.01; m.segments = 2; bpy.ops.object.modifier_apply(modifier='bv'); P.append(b)
    P.append(bx((0.16, 0.05, 0.04), (0, 0.3, 1.36), mat('SchoolSlot', (0.06, 0.2, 0.22), 0.5), 0.015))
    join(P, 'Frame')
    lid = cushion('Lid', W + 0.01, D + 0.01, 0.05, ZL, shell, red, puff=0.012, cuts=8)
    hinge_origin(lid, (D + 0.01) / 2, ZL + 0.05)
    done('t19_school_chair')

# ================================================================== the porch swing
def chain(p0, p1, steel, r=0.024, link=0.06):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; n = max(2, int(d.length / link)); q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    L = []
    for j in range(n):
        c = p0 + d * ((j + 0.5) / n)
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=r * 0.28, major_segments=10, minor_segments=5, location=(0, 0, 0))
        o = bpy.context.object; o.scale = (1, 1.6, 1)
        o.matrix_world = Matrix.Translation(c) @ q.to_matrix().to_4x4() @ Matrix.Rotation(1.5708 if j % 2 else 0, 4, 'Z') @ Matrix.Rotation(1.5708, 4, 'X') @ o.matrix_world
        apply(o); o.data.materials.append(steel); L.append(o)
    return L

def porch_swing():
    reset()
    paint = T('SwingPaint', HK.plank_tex((0.8, 0.54, 0.3), 81, planks=1), 0.5)   # (design p2: honey-oak stain: white paint vanished against the white porch rails)
    steel = pmat('SwingChain', (0.55, 0.56, 0.6), 0.35, 1.0)
    canvas = T('SwingCushion', stripes_tex((0.95, 0.55, 0.3), (0.98, 0.94, 0.84), k=7), 0.75)
    red, dark = mouth_mats()
    W, D, ZP, ZL = 1.9, 0.62, 0.62, 0.76
    P = pan(W, D, ZP, ZL, 0.04, paint, red, dark)
    for k in range(5): P.append(bx((W - 0.12, 0.08, 0.03), (0, -D / 2 + 0.06 + k * 0.125, ZP - 0.025), paint, 0.006))   # under-slats
    # slatted back (raked), top rail, arms with front posts
    for k in range(9):
        x = -W / 2 + 0.16 + k * (W - 0.32) / 8
        P.append(rod((x, D / 2 + 0.01, ZL), (x, D / 2 + 0.1, 1.55), 0.025, paint, 8))
    P.append(rod((-W / 2 + 0.04, D / 2 + 0.11, 1.57), (W / 2 - 0.04, D / 2 + 0.11, 1.57), 0.045, paint, 12))
    P.append(rod((-W / 2 + 0.04, D / 2, ZL + 0.12), (W / 2 - 0.04, D / 2 + 0.02, ZL + 0.12), 0.03, paint, 10))
    for sx in (-1, 1):
        x = sx * (W / 2 - 0.02)
        P.append(rod((x, D / 2 + 0.09, 1.57), (x, D / 2 - 0.02, ZL - 0.02), 0.04, paint, 10))      # back post
        P.append(bx((0.09, D + 0.1, 0.05), (x, 0.0, 1.12), paint, 0.015))                          # arm
        P.append(rod((x, -D / 2 + 0.05, ZL - 0.02), (x, -D / 2 + 0.05, 1.1), 0.032, paint, 10))     # front post
        for y in (-D / 2 + 0.05, D / 2 - 0.02): P.append(bx((0.05, 0.05, 0.06), (x + sx * 0.06, y, 1.12), steel, 0.01))   # chain eyes
    join(P, 'Frame')
    lid = cushion('Lid', W - 0.04, D - 0.02, 0.1, ZL, canvas, red, puff=0.03, cuts=12)
    hinge_origin(lid, (D - 0.02) / 2, ZL + 0.1)
    # the chains: per side two legs (front + back eye) to a ring at z 1.75, then one chain up to the hook
    for side, sx in (('L', -1), ('R', 1)):
        x = sx * (W / 2 + 0.04); ring = (x, 0.0, 1.75)
        L = chain((x, -D / 2 + 0.05, 1.15), ring, steel) + chain((x, D / 2 - 0.02, 1.15), ring, steel) + chain(ring, (x, 0, HOOK_Z - 0.06), steel)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.05, minor_radius=0.012, major_segments=16, minor_segments=6, location=ring); o = bpy.context.object; o.rotation_euler = (1.5708, 0, 0); apply(o); o.data.materials.append(steel); L.append(o)
        c = join(L, 'Chain' + side); K.set_origin(c, (x, 0, HOOK_Z))
        bpy.ops.mesh.primitive_torus_add(major_radius=0.045, minor_radius=0.013, major_segments=16, minor_segments=6, location=(x, 0, HOOK_Z - 0.04)); e = bpy.context.object; e.rotation_euler = (0, 1.5708, 0); apply(e); e.data.materials.append(steel)
        pl = bx((0.14, 0.14, 0.02), (x, 0, HOOK_Z - 0.005), steel, 0.004)
        join([e, pl], 'Hook' + side)
    done('t19_porch_swing')

# ================================================================== THE BIG CHAIR
def sneaker(loc, rz, M, s=1.0):
    sole, up, lace = M
    P = [bx((0.3 * s, 0.11 * s, 0.05 * s), (0, 0, 0.025 * s), sole, 0.02 * s), bx((0.27 * s, 0.1 * s, 0.1 * s), (-0.01 * s, 0, 0.1 * s), up, 0.035 * s),
         bx((0.12 * s, 0.1 * s, 0.08 * s), (-0.08 * s, 0, 0.17 * s), up, 0.03 * s), bx((0.1 * s, 0.07 * s, 0.01 * s), (0.04 * s, 0, 0.15 * s), lace, 0.004)]
    o = join(P, 'shoe'); o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ o.matrix_world; apply(o); return o

def big_chair():
    # moved to t19_bigchair.py (chairs part): same nodes / size / coordinates, writes t19_bigchair.glb + t19_big_chair.glb
    import t19_bigchair; t19_bigchair.big_chair()

# ================================================================== (chairs part) shared bits for the new chairs
def plush_tex(base, n=256, seed=5, diamond=False):
    """upholstery velvet at furniture scale: soft large mottling (crushed pile) + a faint fine nap, no terry-cloth noise"""
    a = np.ones((n, n, 3), np.float32) * np.array(base, np.float32)
    a *= (0.95 + 0.04 * HK.pn(n, n, 5, 5, seed)[..., None] + 0.012 * HK.pn(n, n, 60, 60, seed + 1)[..., None])
    return np.clip(a, 0, 1)

def stand_cushion(name, W, H, T_, loc, M, Mback, puff=0.05, lean=0.0, cuts=10):
    """an upright back cushion W wide, H tall, T_ thick, its puffed face toward -Y (front), bottom-centre at loc, leaning back `lean` rad"""
    c = cushion(name, W, H, T_, 0, M, Mback, puff=puff, cuts=cuts)      # built flat: W (x) x H (y) x T_ (z), puff on +z
    rot(c, rx=1.5708)                                                     # +z -> -y (the puff faces front), y -> z (height)
    for v in c.data.vertices: v.co.z += H / 2                             # bottom edge at z 0
    rot(c, rx=-lean); c.location = loc; apply(c); return c

def piping(pts, r, M):
    return [rod(a, b, r, M, 8) for a, b in zip(pts, pts[1:])]

def turned_leg(x, y, z0, z1, r, M, segs=16):
    h = z1 - z0
    prof = [(r * 0.55, 0.0), (r * 0.7, 0.04 * h), (r * 0.62, 0.12 * h), (r * 0.8, 0.3 * h), (r * 0.95, 0.55 * h), (r * 0.7, 0.75 * h), (r, 0.88 * h), (r, h)]
    o = K.lathe('leg', [(a, z0 + b) for a, b in prof] + [(0.0, z1)], M, segs=segs); o.location = (x, y, 0); apply(o); return o

def moquette_tex(base, n=256, seed=3):
    """transit-seat moquette: a small repeating pattern of squares + dashes in 3 tones on a dark ground"""
    a = np.ones((n, n, 3), np.float32) * np.array(base, np.float32) * 0.55
    v, u = (np.mgrid[0:n, 0:n] + 0.5) / n
    cu, cv = (u * 8) % 1, (v * 8) % 1
    sq = (np.abs(cu - 0.5) < 0.22) & (np.abs(cv - 0.5) < 0.22)
    a[sq] = np.array(base, np.float32)
    dash = (np.abs(cv - 0.08) < 0.04) & (np.abs(cu - 0.5) < 0.32)
    a[dash] = np.array((0.95, 0.72, 0.25), np.float32)
    dot = ((cu - 0.5) ** 2 + (cv - 0.5) ** 2) < 0.006
    a[dot] = np.array((0.9, 0.35, 0.3), np.float32)
    return np.clip(a * (0.92 + 0.08 * HK.pn(n, n, 60, 60, seed)[..., None]), 0, 1)

def gingham_tex(c, n=128, k=8):
    a = np.ones((n, n, 3), np.float32); v, u = (np.mgrid[0:n, 0:n] + 0.5) / n
    su = ((u * k) % 1) < 0.5; sv = ((v * k) % 1) < 0.5
    w = np.array((0.97, 0.96, 0.93), np.float32); c = np.array(c, np.float32)
    a[:] = w; a[su ^ sv] = w * 0.55 + c * 0.45; a[su & sv] = c
    return np.clip(a, 0, 1)

def dots_tex(bg, dot, n=128, k=6):
    a = np.ones((n, n, 3), np.float32) * np.array(bg, np.float32); v, u = (np.mgrid[0:n, 0:n] + 0.5) / n
    cu, cv = (u * k) % 1, (v * k + 0.5 * (np.floor(u * k) % 2)) % 1
    a[((cu - 0.5) ** 2 + (cv - 0.5) ** 2) < 0.05] = np.array(dot, np.float32)
    return a

# ================================================================== THE RED ARMCHAIR (lines 0-3: the cold open; climbs the Big Chair)
def armchair():
    reset()
    vel = T('ArmVelvet', plush_tex((0.8, 0.16, 0.14), seed=31), 0.9)
    velT = T('ArmVelvetTufted', velvet_tex((0.78, 0.15, 0.13), seed=33, diamond=True, lw=0.05), 0.9)
    seam = mat('ArmWelt', (0.45, 0.06, 0.06), 0.85); wood = T('ArmWood', HK.plank_tex((0.4, 0.22, 0.1), 37, planks=2), 0.45)
    brass = pmat('ArmBrass', (0.88, 0.7, 0.32), 0.35, 0.9); red, dark = mouth_mats()
    W, D, ZB, ZP, ZL = 1.5, 1.22, 0.17, 0.34, 0.64      # width, depth, body bottom (on the legs), pan bottom, pan top = hinge base
    AW, AZ, ZT = 0.26, 1.02, 1.66                       # arm width, arm top, back top
    BY = D / 2 - 0.3                                    # back front face
    IW, SD = W - 2 * AW, BY + D / 2
    P = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.append(turned_leg(sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), 0.0, ZB + 0.02, 0.055, wood))
            P.append(K.cyl('cast', 0.03, 0.02, (sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), 0.01), brass, verts=12))
    # the seat box (mouth) + its velvet front apron
    PB = pan(IW, SD, ZP, ZL, 0.05, vel, red, dark)
    for o in PB: o.location.y += -D / 2 + SD / 2; apply(o); uvp(o, 1 / 0.8)
    P += PB
    P.append(uvp(bx((IW, SD, ZP - ZB), (0, -D / 2 + SD / 2, (ZB + ZP) / 2), vel, 0.03), 1 / 0.8))     # the base under the pan
    # rolled arms: box + roll + scroll disc with a brass stud
    for sx in (-1, 1):
        x = sx * (W / 2 - AW / 2)
        P.append(uvp(bx((AW, D - 0.02, AZ - 0.12 - ZB), (x, -0.01, ZB + (AZ - 0.12 - ZB) / 2), vel, 0.03), 1 / 0.8))
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.15, depth=D - 0.04, location=(x + sx * 0.03, -0.01, AZ - 0.15), rotation=(1.5708, 0, 0)); o = bpy.context.object
        m = o.modifiers.new('bv', 'BEVEL'); m.width = 0.035; m.segments = 3; bpy.ops.object.modifier_apply(modifier='bv'); bpy.ops.object.shade_smooth(); o.data.materials.append(vel); uvp(o, 1 / 0.8); P.append(o)
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.12, depth=0.02, location=(x + sx * 0.03, -D / 2 - 0.0, AZ - 0.15), rotation=(1.5708, 0, 0)); o = bpy.context.object; o.data.materials.append(seam); P.append(o)
        P.append(sph(0.03, (x + sx * 0.03, -D / 2 - 0.015, AZ - 0.15), brass, scale=(1, 0.5, 1), seg=12, ring=6))
        for k in range(9): P.append(sph(0.012, (x + sx * (AW / 2 + 0.001), -D / 2 + 0.08 + k * (D - 0.2) / 8, ZB + 0.05), brass, seg=6, ring=4))   # nail-head trim
    # the back: frame slab + a tufted face + a top roll
    P.append(uvp(bx((W - 0.04, D / 2 - BY - 0.03, ZT - 0.12 - ZB), (0, BY + 0.03 + (D / 2 - BY - 0.03) / 2, ZB + (ZT - 0.12 - ZB) / 2), vel, 0.04), 1 / 0.8))
    tf = cushion('tuft', W - 0.12, ZT - 0.16 - ZL, 0.08, 0, velT, vel, puff=0.03, cuts=12); rot(tf, rx=1.5708)
    for v in tf.data.vertices: v.co.z += (ZT - 0.16 - ZL) / 2
    tf.location = (0, BY + 0.06, ZL); apply(tf); uvp(tf, 1 / 0.42); P.append(tf)
    for i in range(-3, 4):
        for j in range(0, 4):
            if (i + j) % 2: continue
            x, z = i * 0.18, ZL + 0.32 + j * 0.18
            if z > ZT - 0.25 or (abs(x) > IW / 2 - 0.05 and z < AZ + 0.02): continue
            P.append(sph(0.022, (x, BY - 0.02, z), seam, scale=(1, 0.6, 1), seg=10, ring=5))
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.16, depth=W - 0.02, location=(0, BY + 0.14, ZT - 0.16), rotation=(0, 1.5708, 0)); o = bpy.context.object
    m = o.modifiers.new('bv', 'BEVEL'); m.width = 0.04; m.segments = 3; bpy.ops.object.modifier_apply(modifier='bv'); bpy.ops.object.shade_smooth(); o.data.materials.append(vel); uvp(o, 1 / 0.8); P.append(o)
    join(P, 'Frame')
    c = cushion('Lid', IW - 0.02, SD - 0.03, 0.2, ZL, vel, red, puff=0.05, cuts=14)
    c.location.y += -D / 2 + SD / 2; apply(c)
    pip = piping([(-IW / 2 + 0.01, -D / 2 + 0.02, ZL + 0.1), (IW / 2 - 0.01, -D / 2 + 0.02, ZL + 0.1)], 0.016, seam)
    lid = join([c] + pip, 'Lid'); hinge_origin(lid, BY - 0.015, ZL + 0.2)
    done('t19_armchair')

# ================================================================== THE KITCHEN STOOL (lines 5-7: tall, for the standing-height table)
def kitchen_stool():
    reset()
    pine = T('KStoolWood', HK.plank_tex((0.78, 0.6, 0.38), 41, planks=2), 0.5)
    paint = T('KStoolPaint', HK.plank_tex((0.42, 0.62, 0.78), 43, planks=1), 0.45)
    pad = T('KStoolPad', gingham_tex((0.25, 0.45, 0.8)), 0.75); tie = mat('KStoolTie', (0.25, 0.45, 0.8), 0.7)
    rub = mat('KStoolFeet', (0.12, 0.12, 0.12), 0.8); red, dark = mouth_mats()
    W, D, ZP, ZL = 0.5, 0.48, 0.86, 0.94
    P = pan(W, D, ZP, ZL, 0.03, pine, red, dark)
    for sx in (-1, 1):
        for sy in (-1, 1):
            a = (sx * 0.2, sy * 0.19, ZP + 0.005); b = (sx * 0.26, sy * 0.25, 0.02)
            P.append(rod(a, b, 0.024, paint, 10)); P.append(K.cyl('f', 0.026, 0.02, (b[0], b[1], 0.01), rub, verts=10))
    for z, f in ((0.3, 0.86), (0.58, 0.5)):     # two levels of rungs (the lower one a footrest)
        k = (z - 0.02) / (ZP - 0.02); xs = 0.26 - 0.06 * (1 - k) * 0 - (0.06 * (z / ZP)); xs = 0.26 - 0.06 * (z / ZP)
        for sy in (-1, 1): P.append(rod((-xs, sy * (xs - 0.01), z), (xs, sy * (xs - 0.01), z), 0.014, paint, 8))
        for sx in (-1, 1): P.append(rod((sx * xs, -(xs - 0.01), z + 0.03), (sx * xs, xs - 0.01, z + 0.03), 0.014, paint, 8))
    # the low back: two posts, two curved slats
    for sx in (-1, 1): P.append(rod((sx * 0.2, D / 2 - 0.02, ZP), (sx * 0.21, D / 2 + 0.04, 1.36), 0.018, paint, 10))
    for z in (1.12, 1.32):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, D / 2 + 0.03 + (z - 1.1) * 0.05, z)); b = bpy.context.object; b.scale = (0.46, 0.022, 0.08 if z > 1.2 else 0.05); apply(b)
        me = b.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=6, use_grid_fill=True)
        for v in bm.verts: v.co.y += 0.04 * (v.co.x / 0.23) ** 2
        bm.to_mesh(me); bm.free(); me.materials.append(paint); bpy.ops.object.shade_smooth(); P.append(b)
    join(P, 'Frame')
    c = cushion('Lid', W + 0.01, D + 0.01, 0.06, ZL, pad, red, puff=0.03, cuts=10)
    ties = [rod((sx * 0.2, D / 2 + 0.005, ZL + 0.03), (sx * 0.2 + sx * 0.02, D / 2 + 0.03, ZL - 0.1), 0.007, tie, 5) for sx in (-1, 1)]
    lid = join([c] + ties, 'Lid'); hinge_origin(lid, (D + 0.01) / 2, ZL + 0.06)
    done('t19_kitchen_stool')

# ================================================================== THE COUCH (the stampede, 23; Daniel flips one, 30; Grandma, 35)
def couch():
    reset()
    vel = T('CouchVelvet', plush_tex((0.24, 0.55, 0.58), seed=51), 0.9)
    seam = mat('CouchWelt', (0.12, 0.3, 0.33), 0.85); wood = T('CouchWood', HK.plank_tex((0.5, 0.32, 0.16), 53, planks=2), 0.45)
    red, dark = mouth_mats()
    W, D, ZB, ZP, ZL = 2.7, 1.15, 0.16, 0.36, 0.64
    AW, AZ, ZT = 0.28, 1.0, 1.5
    BY = D / 2 - 0.26; IW, SD = W - 2 * AW, BY + D / 2
    P = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.append(rod((sx * (W / 2 - 0.14), sy * (D / 2 - 0.12), ZB + 0.01), (sx * (W / 2 - 0.1), sy * (D / 2 - 0.08), 0.0), 0.035, wood, 10))
    PB = pan(IW, SD, ZP, ZL, 0.05, vel, red, dark)
    for o in PB: o.location.y += -D / 2 + SD / 2; apply(o); uvp(o, 1 / 0.8)
    P += PB
    P.append(uvp(bx((IW, SD, ZP - ZB), (0, -D / 2 + SD / 2, (ZB + ZP) / 2), vel, 0.03), 1 / 0.8))
    for sx in (-1, 1):
        x = sx * (W / 2 - AW / 2)
        P.append(uvp(bx((AW, D - 0.02, AZ - ZB), (x, -0.01, ZB + (AZ - ZB) / 2), vel, 0.07), 1 / 0.8))
    P.append(uvp(bx((W - 0.02, D / 2 - BY - 0.02, ZT - ZB), (0, BY + 0.02 + (D / 2 - BY - 0.02) / 2, ZB + (ZT - ZB) / 2), vel, 0.08), 1 / 0.8))
    # two loose back cushions + buttons
    for sx in (-1, 1):
        bc = stand_cushion('bc', IW / 2 - 0.03, ZT - 0.04 - ZL, 0.2, (sx * IW / 4, BY - 0.1, ZL + 0.0), vel, vel, puff=0.06, lean=0.12); uvp(bc, 1 / 0.8); P.append(bc)
        for k in range(3): P.append(sph(0.024, (sx * IW / 4 + (k - 1) * 0.3, BY - 0.25 + 0.12 * 0.0, ZL + 0.55), seam, scale=(1, 0.6, 1), seg=10, ring=5))
    join(P, 'Frame')
    L = []
    for sx in (-1, 1):
        c = cushion('c', IW / 2 - 0.015, SD - 0.12, 0.21, ZL, vel, red, puff=0.05, cuts=12); c.location = (sx * IW / 4, -D / 2 + (SD - 0.12) / 2 + 0.005, 0); apply(c); L.append(c)
        L += piping([(sx * IW / 4 - IW / 4 + 0.02, -D / 2 + 0.012, ZL + 0.105), (sx * IW / 4 + IW / 4 - 0.02, -D / 2 + 0.012, ZL + 0.105)], 0.015, seam)
    lid = join(L, 'Lid'); hinge_origin(lid, -D / 2 + SD - 0.12, ZL + 0.21)
    done('t19_couch')

# ================================================================== THE PARK BENCH (2, 21, 23, 25, 30: cast-iron ends, oak slats)
def bench():
    reset()
    oak = T('BenchSlat', HK.plank_tex((0.66, 0.44, 0.24), 61, planks=1), 0.55)
    iron = pmat('BenchIron', (0.12, 0.13, 0.14), 0.45, 0.6); bolt = pmat('BenchBolt', (0.6, 0.6, 0.62), 0.35, 0.9)
    red, dark = mouth_mats()
    W, D, ZP, ZL = 2.3, 0.66, 0.66, 0.8
    P = []
    # the trough under the seat slats (the mouth): slatted sides outside, red inside
    PB = pan(W - 0.2, D - 0.06, ZP, ZL, 0.035, oak, red, dark); P += PB
    # cast-iron ends: a scrolled leg frame (front leg, back leg up into the back, arm), as rods + scroll tori
    for sx in (-1, 1):
        x = sx * (W / 2 - 0.06)
        P.append(rod((x, -D / 2 + 0.02, 0.0), (x, -D / 2 + 0.07, ZL), 0.03, iron, 10))                         # front leg
        P.append(rod((x, D / 2 - 0.02, 0.0), (x, D / 2 - 0.08, ZL), 0.03, iron, 10))                            # back leg
        P.append(rod((x, D / 2 - 0.08, ZL), (x, D / 2 + 0.06, 1.55), 0.028, iron, 10))                          # back upright
        P.append(rod((x, -D / 2 + 0.07, ZL), (x, D / 2 - 0.06, ZL), 0.026, iron, 8))                            # seat rail
        P.append(rod((x, -D / 2 + 0.07, ZL), (x, -D / 2 + 0.02, 1.08), 0.024, iron, 8))                         # arm post
        P.append(rod((x, -D / 2 - 0.02, 1.08), (x, D / 2 + 0.0, 1.12), 0.03, iron, 8))                           # arm
        for (yy, zz, r_) in ((-D / 2 - 0.02, 1.0, 0.07), (-D / 2 + 0.04, 0.12, 0.06), (D / 2 - 0.04, 0.12, 0.06)):
            bpy.ops.mesh.primitive_torus_add(major_radius=r_, minor_radius=0.014, major_segments=20, minor_segments=6, location=(x, yy, zz), rotation=(0, 1.5708, 0)); o = bpy.context.object; o.data.materials.append(iron); P.append(o)
        for yy in (-D / 2 + 0.02, D / 2 - 0.02): P.append(bx((0.1, 0.12, 0.03), (x, yy, 0.015), iron, 0.01))    # feet pads
    P.append(rod((-W / 2 + 0.06, D / 2 - 0.1, 0.25), (W / 2 - 0.06, D / 2 - 0.1, 0.25), 0.02, iron, 8))         # stretcher
    for k in range(4):                                                                                             # back slats
        z = 1.0 + k * 0.15
        P.append(uvp(bx((W - 0.06, 0.03, 0.1), (0, D / 2 + 0.0 + (z - ZL) * 0.08, z), oak, 0.01), 1 / 2.3))
    for sx in (-1, 1):
        for k in range(4): P.append(sph(0.015, (sx * (W / 2 - 0.06), D / 2 - 0.02 + (1.0 + k * 0.15 - ZL) * 0.08, 1.0 + k * 0.15), bolt, seg=8, ring=4))
    join(P, 'Frame')
    L = [uvp(bx((W - 0.16, 0.13, 0.04), (0, -D / 2 + 0.07 + k * 0.152, ZL + 0.02), oak, 0.012), 1 / 2.3) for k in range(4)]
    L += [bx((0.05, D - 0.06, 0.02), (sx * (W / 2 - 0.25), 0, ZL - 0.01), iron, 0.005) for sx in (-1, 1)]         # batten under the slats
    for sx in (-1, 1):
        for k in range(4): L.append(sph(0.012, (sx * (W / 2 - 0.25), -D / 2 + 0.07 + k * 0.152, ZL + 0.042), bolt, seg=8, ring=4))
    bot = bx((W - 0.22, D - 0.1, 0.006), (0, 0, ZL - 0.022), red, 0); L.append(bot)                                # the red underside
    lid = join(L, 'Lid'); hinge_origin(lid, D / 2 - 0.05, ZL + 0.04)
    done('t19_bench')

# ================================================================== THE HIGH CHAIR (the stampede, 23; Mia flips one, 30)
def highchair():
    reset()
    paint = mat('HighPaint', (0.96, 0.94, 0.89), 0.42); trim = mat('HighTrim', (0.98, 0.78, 0.3), 0.45)
    pad = T('HighPad', dots_tex((0.99, 0.86, 0.35), (0.98, 0.97, 0.92)), 0.6); red, dark = mouth_mats()
    W, D, ZP, ZL = 0.54, 0.5, 0.92, 0.99
    P = pan(W, D, ZP, ZL, 0.03, paint, red, dark)
    for sx in (-1, 1):
        for sy in (-1, 1):
            a = (sx * 0.22, sy * 0.2, ZP + 0.005); b = (sx * 0.36, sy * 0.36, 0.0)
            P.append(rod(a, b, 0.026, paint, 10)); P.append(sph(0.03, (b[0], b[1], 0.02), trim, seg=10, ring=6))
    for sy in (-1, 1): P.append(rod((-0.31, sy * 0.3, 0.22), (0.31, sy * 0.3, 0.22), 0.015, paint, 8))
    for sx in (-1, 1): P.append(rod((sx * 0.31, -0.3, 0.24), (sx * 0.31, 0.3, 0.24), 0.015, paint, 8))
    P.append(uvp(bx((0.44, 0.12, 0.03), (0, -0.33, 0.5), paint, 0.01), 2))                                       # footrest
    for sx in (-1, 1): P.append(rod((sx * 0.2, -0.27, 0.52), (sx * 0.22, -0.2, ZP), 0.014, paint, 8))
    # the back (rounded top, a cut-out heart) + side arms + the TRAY in front
    for sx in (-1, 1): P.append(rod((sx * 0.23, D / 2 - 0.03, ZP), (sx * 0.23, D / 2 + 0.03, 1.55), 0.022, paint, 10))
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.26, depth=0.03, location=(0, D / 2 + 0.03, 1.36), rotation=(1.5708, 0, 0)); o = bpy.context.object; apply(o)
    for v in o.data.vertices: v.co.z = max(v.co.z, 1.2)
    o.data.materials.append(paint); P.append(o)
    P.append(sph(0.05, (0, D / 2 + 0.005, 1.38), trim, scale=(1, 0.4, 1), seg=12, ring=6))
    for sx in (-1, 1):
        P.append(rod((sx * 0.25, -D / 2 + 0.05, ZL), (sx * 0.25, -D / 2 + 0.03, 1.22), 0.016, paint, 8))
        P.append(rod((sx * 0.25, -D / 2 - 0.06, 1.22), (sx * 0.25, D / 2 + 0.02, 1.22), 0.02, paint, 8))
    tray = uvp(bx((0.66, 0.34, 0.035), (0, -D / 2 - 0.08, 1.25), trim, 0.015), 2); P.append(tray)
    P.append(uvp(bx((0.6, 0.02, 0.04), (0, -D / 2 - 0.245, 1.285), trim, 0.008), 2))
    P.append(K.lathe('cup', [(0.0, 0.0), (0.04, 0.0), (0.05, 0.1), (0.0, 0.1)], mat('HighCup', (0.5, 0.75, 0.95), 0.4), segs=16, loc=(0.18, -D / 2 - 0.1, 1.268)))
    join(P, 'Frame')
    c = cushion('Lid', W - 0.04, D - 0.02, 0.06, ZL, pad, red, puff=0.025, cuts=8)
    lid = join([c], 'Lid'); hinge_origin(lid, (D - 0.02) / 2, ZL + 0.06)
    done('t19_highchair')

# ================================================================== THE DENTIST CHAIR (the stampede, 23; East St)
def dentist():
    reset()
    vin = mat('DentVinyl', (0.38, 0.8, 0.74), 0.32); white = mat('DentPlastic', (0.95, 0.96, 0.97), 0.35)
    chrome = pmat('DentChrome', (0.85, 0.86, 0.9), 0.2, 1.0); lens = emat('DentLamp', (1.0, 0.97, 0.88), 0.6)
    red, dark = mouth_mats()
    W, D, ZP, ZL = 0.7, 0.62, 0.62, 0.74
    P = []
    P.append(K.lathe('base', [(0.0, 0.0), (0.44, 0.0), (0.45, 0.03), (0.4, 0.07), (0.0, 0.07)], white, segs=40))
    P.append(K.lathe('col', [(0.13, 0.06), (0.13, 0.4), (0.1, 0.42), (0.1, ZP - 0.06), (0.0, ZP - 0.06)], chrome, segs=24))
    P.append(uvp(bx((W - 0.06, D - 0.04, 0.08), (0, 0, ZP - 0.04), white, 0.03), 2))
    P += pan(W, D, ZP, ZL, 0.035, white, red, dark)
    # the reclined backrest + headrest (hinged at the seat's back edge, 24 deg back)
    br = stand_cushion('back', W - 0.04, 0.82, 0.12, (0, D / 2 - 0.02, ZL - 0.02), vin, white, puff=0.03, lean=0.42); P.append(br)
    sh = bx((W - 0.02, 0.06, 0.8), (0, 0, 0), white, 0.025); sh.location = (0, D / 2 + 0.06, ZL + 0.38); apply(sh); rot(sh, rx=-0.42, about=(0, D / 2 - 0.02, ZL - 0.02)); P.append(sh)
    hd = stand_cushion('head', 0.32, 0.22, 0.1, (0, D / 2 + 0.3, ZL + 0.78), vin, white, puff=0.03, lean=0.25); P.append(hd)
    P.append(rod((0, D / 2 + 0.36, ZL + 0.74), (0, D / 2 + 0.32, ZL + 0.86), 0.02, chrome, 8))
    # the leg rest sloping down-forward
    lr = cushion('legs', W - 0.06, 0.7, 0.1, 0, vin, white, puff=0.025, cuts=8); lr.location = (0, -0.35, 0); apply(lr)
    rot(lr, rx=0.55); lr.location = (0, -D / 2 + 0.02, ZL - 0.08); apply(lr); P.append(lr)
    fp = bx((W - 0.1, 0.12, 0.05), (0, 0, 0), white, 0.02); rot(fp, rx=0.55 - 1.3); fp.location = (0, -D / 2 - 0.58, ZL - 0.5); apply(fp); P.append(fp)
    # arm rests
    for sx in (-1, 1):
        P.append(rod((sx * (W / 2 + 0.02), D / 2 - 0.1, ZL), (sx * (W / 2 + 0.03), -D / 2 + 0.1, ZL + 0.2), 0.018, chrome, 8))
        P.append(uvp(bx((0.09, 0.42, 0.05), (sx * (W / 2 + 0.03), 0.02, ZL + 0.24), vin, 0.02), 2))
    # the light arm: a post from the back, a curved arm over the head, the lamp head; a tray arm on the right
    P.append(rod((W / 2 + 0.06, D / 2 + 0.1, ZP - 0.06), (W / 2 + 0.06, D / 2 + 0.1, 1.95), 0.025, white, 10))
    pts = [(W / 2 + 0.06, D / 2 + 0.1, 1.95), (0.3, D / 2 - 0.1, 2.05), (0.0, -0.1, 2.0)]
    P += [rod(a, b, 0.022, white, 10) for a, b in zip(pts, pts[1:])]
    lamp = bx((0.32, 0.16, 0.1), (0, -0.12, 1.94), white, 0.04); P.append(lamp); P.append(bx((0.26, 0.11, 0.01), (0, -0.12, 1.885), lens, 0.004))
    P.append(rod((-W / 2 - 0.06, -0.05, ZP - 0.05), (-W / 2 - 0.06, -0.05, 1.05), 0.02, chrome, 8))
    P.append(uvp(bx((0.36, 0.26, 0.025), (-W / 2 - 0.12, -0.12, 1.06), white, 0.01), 2))
    for k in range(3): P.append(rod((-W / 2 - 0.22 + k * 0.08, -0.18, 1.08), (-W / 2 - 0.2 + k * 0.08, -0.02, 1.08), 0.006, chrome, 6))
    join(P, 'Frame')
    c = cushion('Lid', W - 0.02, D - 0.02, 0.12, ZL, vin, red, puff=0.03, cuts=10)
    lid = join([c], 'Lid'); hinge_origin(lid, (D - 0.02) / 2, ZL + 0.12)
    done('t19_dentist')

# ================================================================== THE BUS SEAT (the bus gag, 5; the stampede, 23)
def bus_seat():
    reset()
    moq = T('BusMoquette', moquette_tex((0.12, 0.38, 0.62)), 0.85); chrome = pmat('BusChrome', (0.82, 0.83, 0.86), 0.22, 1.0)
    shell = mat('BusShell', (0.16, 0.18, 0.22), 0.5); steel = pmat('BusChain', (0.5, 0.51, 0.55), 0.35, 1.0)
    red, dark = mouth_mats()
    W, D, ZP, ZL = 1.36, 0.6, 0.68, 0.78
    P = pan(W, D, ZP, ZL, 0.03, shell, red, dark)
    # chrome legs: an aisle-side pedestal frame + a wall-side frame, floor feet with bolts
    for sx in (-1, 1):
        x = sx * (W / 2 - 0.1)
        P.append(rod((x, -0.18, 0.0), (x, -0.12, ZP), 0.024, chrome, 10)); P.append(rod((x, 0.2, 0.0), (x, 0.14, ZP), 0.024, chrome, 10))
        P.append(rod((x, -0.22, 0.015), (x, 0.24, 0.015), 0.02, chrome, 8))
        for y in (-0.22, 0.24): P.append(K.cyl('ft', 0.04, 0.02, (x, y, 0.01), chrome, verts=12))
    # the tall back: moulded shell behind, moquette pad in front, the chrome grab rail on top + side handles
    sh = bx((W, 0.07, 0.86), (0, D / 2 + 0.02, ZL + 0.43), shell, 0.03); rot(sh, rx=-0.1, about=(0, D / 2, ZL)); P.append(sh)
    pd = stand_cushion('pad', W - 0.08, 0.78, 0.07, (0, D / 2 - 0.04, ZL + 0.02), moq, shell, puff=0.02, lean=0.1); uvp(pd, 1.2); P.append(pd)
    for k in range(1, 4):
        x = -W / 2 + k * W / 4
        P.append(rod((x, D / 2 - 0.05 - 0.06 + 0.0, ZL + 0.05), (x, D / 2 - 0.05 - 0.02 + 0.0 + 0.08, ZL + 0.78), 0.008, shell, 6))   # pleat seams
    top = [(-W / 2 + 0.05, D / 2 + 0.12, ZL + 0.9), (-W / 2 + 0.12, D / 2 + 0.14, ZL + 1.0), (W / 2 - 0.12, D / 2 + 0.14, ZL + 1.0), (W / 2 - 0.05, D / 2 + 0.12, ZL + 0.9)]
    P += [rod(a, b, 0.022, chrome, 10) for a, b in zip(top, top[1:])]
    # the CHAIN EYES on the feet (the chains themselves are the 'Chains' node, hidden by the rig unless the bus gag wants them)
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.035, minor_radius=0.01, major_segments=12, minor_segments=5, location=(sx * (W / 2 - 0.1), -0.25, 0.04), rotation=(0, 1.5708, 0)); o = bpy.context.object; o.data.materials.append(steel); P.append(o)
    join(P, 'Frame')
    C = []
    for sx in (-1, 1):
        a = (sx * (W / 2 - 0.1), -0.27, 0.045); b = (sx * (W / 2 - 0.02), -0.62, 0.012)
        C += chain(a, b, steel, r=0.022, link=0.05)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.04, minor_radius=0.012, major_segments=12, minor_segments=5, location=(b[0], b[1] - 0.02, 0.012)); o = bpy.context.object; o.data.materials.append(steel); C.append(o)
        C.append(K.cyl('pl', 0.06, 0.012, (b[0], b[1] - 0.02, 0.006), steel, verts=14))
    join(C, 'Chains')
    c = cushion('Lid', W - 0.04, D - 0.02, 0.08, ZL, moq, red, puff=0.025, cuts=10); uvp(c, 1.2)
    seams = [rod((x, -D / 2 + 0.03, ZL + 0.085), (x, D / 2 - 0.03, ZL + 0.085), 0.007, shell, 6) for x in (-W / 4, 0, W / 4)]
    lid = join([c] + seams, 'Lid'); hinge_origin(lid, (D - 0.02) / 2, ZL + 0.08)
    done('t19_bus_seat')

# ================================================================== THE ONE SHOE + THE WORK BOOT (the GULP rule: one shoe drops out)
def shoe_parts(kind):
    """a real shoe along +X (toe +X), sole at z 0: a cupsole / lug sole with a toe spring, a rounded toe box, the vamp, a rounded
    heel counter, the ankle opening (dark lining inside a padded collar ring), the tongue, laces across the eyelet rows"""
    if kind == 'sneaker':
        sole = mat('SnkSole', (0.97, 0.97, 0.95), 0.6); up = mat('SnkUpper', (0.86, 0.17, 0.14), 0.5); lace = mat('SnkLace', (1, 1, 1), 0.55)
        cap = mat('SnkToeCap', (0.97, 0.97, 0.95), 0.55); lin = mat('SnkLining', (0.18, 0.1, 0.1), 0.8)
        L, Wd, Hh, SH = 0.5, 0.22, 0.2, 0.06
    else:
        sole = mat('BootSole', (0.15, 0.1, 0.07), 0.85); up = T('BootLeather', velvet_tex((0.56, 0.34, 0.16), seed=81), 0.65); lace = mat('BootLace', (0.88, 0.74, 0.46), 0.7)
        cap = mat('BootToeCap', (0.42, 0.25, 0.12), 0.5); lin = mat('BootLining', (0.25, 0.17, 0.1), 0.85)
        L, Wd, Hh, SH = 0.56, 0.25, 0.4, 0.07
    P = []
    # the sole: a rounded slab (an ellipse-ended outline) with the toe sprung up a little
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.5, depth=SH, location=(0, 0, SH / 2)); s_ = bpy.context.object; s_.scale = (L, Wd, 1); apply(s_)
    me = s_.data
    for v in me.vertices:
        if v.co.x > L * 0.3: v.co.z += (v.co.x - L * 0.3) ** 2 * 1.2
    s_.data.materials.append(sole); bpy.ops.object.shade_smooth(); P.append(s_)
    if kind == 'boot':
        for k in range(7): P.append(bx((0.025, Wd * 0.9, 0.02), (-L * 0.4 + k * L * 0.12, 0, 0.004), sole, 0.004))    # lugs
    # toe box + vamp + quarter: overlapping rounded volumes
    P.append(sph(1.0, (L * 0.22, 0, SH + 0.01), up, scale=(L * 0.27, Wd * 0.47, Hh * 0.42), seg=28, ring=14))
    P.append(sph(1.0, (L * 0.34, 0, SH + 0.005), cap, scale=(L * 0.16, Wd * 0.48, Hh * 0.26), seg=24, ring=12))
    P.append(bx((L * 0.5, Wd * 0.92, Hh * 0.62), (-L * 0.12, 0, SH + Hh * 0.3), up, Wd * 0.3, 3))
    hc = K.lathe('heel', [(0.0, 0.0), (Wd * 0.46, 0.0), (Wd * 0.47, Hh * 0.6), (Wd * 0.42, Hh * 0.95), (0.0, Hh * 0.95)], up, segs=28, loc=(-L * 0.28, 0, SH - 0.005))
    hc.scale = (1.15, 1, 1); apply(hc); P.append(hc)
    # the ankle opening: a dark lining disc + a padded collar ring round it, the tongue in front of it
    top = SH + Hh * 0.93
    P.append(K.cyl('open', Wd * 0.34, 0.01, (-L * 0.27, 0, top + 0.002), lin, verts=24))
    bpy.ops.mesh.primitive_torus_add(major_radius=Wd * 0.38, minor_radius=Wd * 0.09, major_segments=28, minor_segments=8, location=(-L * 0.27, 0, top)); o = bpy.context.object; o.scale = (1.2, 1, 1); apply(o)
    o.data.materials.append(sole if kind == 'sneaker' else up); bpy.ops.object.shade_smooth(); P.append(o)
    tg = bx((L * 0.18, Wd * 0.55, 0.03), (-L * 0.08, 0, top - 0.01), up, 0.012); rot(tg, ry=0.5, about=(-L * 0.08, 0, top - 0.01)); P.append(tg)
    for k in range(4 if kind == 'sneaker' else 6):
        x = L * 0.12 - k * L * 0.055; z = SH + Hh * 0.62 + k * Hh * 0.06
        P.append(rod((x, -Wd * 0.26, z), (x - 0.012, Wd * 0.26, z + 0.004), 0.009, lace, 6))
        for sy in (-1, 1): P.append(K.cyl('eye', 0.012, 0.01, (x, sy * Wd * 0.3, z - 0.004), sole if kind == 'boot' else cap, verts=8))
    if kind == 'sneaker':
        st = bx((L * 0.34, 0.008, 0.04), (-L * 0.05, 0, SH + Hh * 0.35), cap, 0.003); rot(st, ry=-0.3, about=(-L * 0.05, 0, SH + Hh * 0.35))
        st.location.y = -Wd * 0.465; apply(st); P.append(st)
        st2 = st.copy(); st2.data = st.data.copy(); bpy.context.collection.objects.link(st2); st2.location.y = Wd * 0.93; apply(st2); P.append(st2)
    else:
        bpy.ops.mesh.primitive_torus_add(major_radius=0.03, minor_radius=0.008, major_segments=10, minor_segments=5, location=(-L * 0.5, 0, top - 0.03), rotation=(1.5708, 0, 1.5708)); o = bpy.context.object; o.data.materials.append(lace); P.append(o)
    return P

def gulp_props():
    for kind, name in (('sneaker', 't19_gulp_shoe'), ('boot', 't19_gulp_boot')):
        reset()
        P = shoe_parts(kind)
        o = join(P, 'Shoe'); K.set_origin(o, (0, 0, 0))
        done(name)

if __name__ == '__main__':
    ALL = ['stool_bakery', 'stool_hero', 'school_chair', 'porch_swing', 'armchair', 'kitchen_stool', 'couch', 'bench', 'highchair', 'dentist', 'bus_seat', 'gulp_props']
    for k in (sys.argv[1:] or ALL): globals()[k]()
