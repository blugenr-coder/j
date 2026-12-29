# #23 "Never Look Back": THE CAST's modelled parts (cast part). Run: cd s23 && python3 src/models/t23_cast.py
# -> assets/t23_cast.glb. Worn nodes are in the R6 avatar's own rest space (studs, Blender Z-up, the avatar FRONT = +Y: the head is a
# CYLINDER r 0.6 round (0, 0, z) z 3.9 .. 5.1 (measured on av_zoe / av_crowd_04 / av_crowd_20: max radial 0.601, so the head may yaw
# freely inside anything that stays outside r 0.62), torso x +-1 / y +-0.5 / z 2 .. 4, arms x +-1..2, legs z 0..2; the avatar's
# LEFT = -X), as t17..t21_cast.py; cast23.js parents each to its joint with the rest-pose transform. Props: their own space (studs).
#   pike_cap     MR. PIKE's FLAT CAP (head space, fitted over av_crowd_04's head + hair): a flat tweed crown pulled forward over a short
#                stiff brim, a covered button on top, a band seam. Material t23c_tweed (vertex-coloured herringbone), t23c_tweedD
#   gpa_brace    GRANDPA's BIG WHITE NECK BRACE (torso space): a thick foam collar round the neck, OUTSIDE the head cylinder (inner r
#                0.66 >= 0.62, so his head can turn inside it), sitting on the shoulders (z 4.0 .. 4.33 at the FRONT, under the mouth, rising to 4.52 at the back), a chin cup at the front, rolled
#                edges, two velcro straps + a white plastic front plate with breathing holes. t23c_foam, t23c_strap, t23c_plate
#   zoe_hair     ZOE's hair cap (head space, fitted on av_zoe's head: her buns are hidden): dark brown, a side part, swept back
#   zoe_tail     ZOE's PONYTAIL (head space): from a purple scrunchie at the back of the crown (z 4.95) down to z 4.2, behind the head
#   zoe_hood     ZOE's purple HOODIE parts (torso space): the hood lying flat on the upper back (a ridge round the neck BELOW the head,
#                z <= 3.88, y >= -0.72 so the ponytail and the backpack clear it), two white drawstrings with aglets at the front
#   zoe_pack     ZOE's PINK BACKPACK (torso space): a rounded pack on the back (y -0.53 .. -1.08, z 2.3 .. 3.75) with a front pocket,
#                zips + pulls, a top grab loop and two shoulder straps over the shoulders (x 0.66 .. 0.86: outside the head r 0.62,
#                inside the arm at x 1.0) down to the chest. t23c_pink, t23c_pinkD, t23c_zip
#   zoe_packP    the same backpack as a loose PROP (no straps over the shoulders: they lie flat behind it): origin = the bottom centre,
#                +Z up, the back panel facing -Y (dropped on the cobbles in 11)
#   briefcase    MR. PIKE's BRIEFCASE (prop: origin = the handle grip centre, the case hangs to -Z; the broad faces face +-X so it hangs
#                flat beside his leg): brown leather, a stitched rim, brass clasps + corner caps, a leather handle. t23c_leather,
#                t23c_leatherD, t23c_brass
#   breadbag     MOM's PAPER BREAD BAG (prop: origin = the grip on the rolled top, the bag hangs to -Z, broad faces +-X): kraft paper
#                with a fold rim and creases, a baguette sticking out of the back corner + a round loaf top. t23c_kraft, t23c_crust
import bpy, bmesh, math, os
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 't20_cast.py')).read().rsplit('\nmain()', 1)[0]
exec(compile(_src, 't20_cast.py', 'exec'))
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'assets', 't23_cast.glb')


def tweed(base, dark):
    def f(co):
        hb = 1 if (math.floor(co.z * 22) % 2 == 0) == ((co.x * 22 + co.y * 22) % 2 < 1) else 0   # herringbone-ish weave
        n = noise.noise(co * 30)
        k = 0.88 + 0.08 * hb + 0.06 * n
        return (k, k, k)
    return f


# ------------------------------------------------------------------------------------------------------------- MR. PIKE's FLAT CAP
def pike_cap(M, tree):
    C = Vector((0, 0.02, 4.6))
    def shape(d): return 0.64 + 0.06 * max(0, d.z)
    def keep(c, d): return c.z >= 4.98 - 0.1 * max(0, -d.y)            # the crown covers the top + the back of the head down a little
    crown = shell_on(tree, 'pk_crown', C, shape, keep, 0.05, 64, 40, th=0.06)
    for v in crown.data.vertices:                                     # flat top, pulled FORWARD over the brim (a newsboy / flat cap)
        top = 5.34
        if v.co.z > 5.12:
            k = min(1, (v.co.z - 5.12) / 0.4)
            v.co.z = 5.12 + (v.co.z - 5.12) * (1 - 0.55 * k)
            v.co.y += 0.16 * k * (0.6 + 0.4 * max(0, v.co.y + 0.6))
            v.co.x *= 1 + 0.06 * k
        if v.co.y > 0.25 and v.co.z > 5.05: v.co.z -= 0.05 * min(1, (v.co.y - 0.25) / 0.5)   # the front of the crown slopes onto the brim
    crown.data.materials.append(M['tweed'])
    vcolor(crown, tweed(None, None))
    # the brim: a short stiff peak at the front, just under the crown's front edge
    bm = bmesh.new(); N = 22; r0, r1 = [], []
    for i in range(N + 1):
        a = -1.05 + 2.1 * i / N; d = Vector((math.sin(a), math.cos(a), 0))
        R = 0.66
        r0.append(bm.verts.new(Vector((0, 0.02, 5.0)) + d * R)); r1.append(bm.verts.new(Vector((0, 0.02, 4.93)) + d * (R + 0.26 * math.cos(a * 1.25) ** 1.5)))
    for i in range(N): bm.faces.new((r0[i], r0[i + 1], r1[i + 1], r1[i]))
    brim = obj_from_bm(bm, 'pk_brim'); solidify(brim, 0.045); smooth(brim); brim.data.materials.append(M['tweedD']); vcolor(brim, tweed(None, None))
    # a seam band round the crown's lower edge + the covered button on top
    band = torus('pk_band', 0.69, 0.03, (0, 0, 0), m=M['tweedD'], seg=48, mseg=6); band.scale = (1, 1.04, 1); bpy.ops.object.transform_apply(scale=True)
    band.location = (0, 0.01, 5.0); bpy.ops.object.transform_apply(location=True); vcolor(band, lambda co: (1, 1, 1))
    top = max(v.co.z for v in crown.data.vertices)
    btn = ball('pk_button', 0.07, (0, 0.12, top - 0.01), M['tweedD'], sc=(1, 1, 0.55), seg=14); vcolor(btn, lambda co: (1, 1, 1))
    # short dark hair showing under the cap at the back + over the ears (the avatar's spiky hair is hidden)
    # (qagate2: the hair now runs DOWN the back of the head to the nape (z 4.1): ending at z 4.5 all round, the bare skin under a black
    #  band read as a blindfolded FACE from behind (Pike walks away from the lens in 1-2); over the ears it still stops at z 4.5)
    def keepH(c, d):
        hy = c.y / max(1e-6, math.hypot(c.x, c.y)); zb = 4.1 if hy < -0.42 else 4.5   # (a vertical + a level edge: both follow the shell's grid lines, no staircase)
        return zb <= c.z <= 5.0 and d.y < 0.05
    hair = shell_on(tree, 'pk_hair', Vector((0, 0, 4.7)), lambda d: 0.64, keepH, 0.03, 144, 72, th=0.035)   # (qagate2: finer, the sloped hairline was a staircase)
    for v in hair.data.vertices: v.co += v.normal * 0.004 * noise.noise(v.co * 25)
    hair.data.materials.append(M['pkhair']); vcolor(hair, lambda co: (0.9 + 0.1 * noise.noise(co * 40),) * 3)
    o = join([crown, brim, band, btn, hair], 'pike_cap'); return o


# ------------------------------------------------------------------------------------------------------------- GRANDPA's NECK BRACE
def gpa_brace(M):
    # a superellipse ring: inner r 0.66 (clear of the head cylinder r 0.6 at any yaw), outer 0.98 x 0.9 (inside the arm tops at x 1.0)
    rings = []
    zs = [3.995, 4.03, 4.1, 4.25, 4.42, 4.55, 4.6]
    def chin(a): return 0.07 * max(0, math.cos(a)) ** 3      # a = 0 at the FRONT (+Y): the chin cup rises 7 cm higher at the front
    def outer(z):
        u = (z - 3.995) / (4.6 - 3.995); return 0.96 - 0.06 * (2 * u - 1) ** 6
    bm = bmesh.new(); N = 64; R = []
    prof = [(0.66, 4.0), (0.80, 3.995), (0.94, 4.03), (0.985, 4.18), (0.985, 4.42), (0.95, 4.57), (0.84, 4.62), (0.7, 4.6), (0.66, 4.56), (0.655, 4.3), (0.66, 4.06)]
    for (r, z) in prof:
        ring = []
        for i in range(N):
            a = 2 * math.pi * i / N; c, s = math.cos(a), math.sin(a)   # a = 0 front (+Y)
            k = r if r < 0.7 else 0.66 + (r - 0.66) * (0.92 if abs(c) < 0.7 else 1.0)
            zz = z + chin(a) * (1 if z > 4.2 else 0.3)
            ring.append(bm.verts.new(Vector((s * k, c * k * (0.97 if r > 0.7 else 1.0), zz))))
        R.append(ring)
    for A, B in zip(R, R[1:] + R[:1]):
        for i in range(N):
            j = (i + 1) % N; bm.faces.new((A[i], A[j], B[j], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    foam = obj_from_bm(bm, 'gb_foam'); smooth(foam); foam.data.materials.append(M['foam'])
    vcolor(foam, lambda co: (lambda n: (0.94 + 0.06 * n,) * 3)(noise.noise(co * 25)))
    parts = [foam]
    # two velcro straps round the outside (at z 4.18 and 4.42), slightly proud
    for z in (4.2, 4.42):
        t = torus('gb_strap', 0.995, 0.028, (0, 0, 0), m=M['strap'], seg=64, mseg=6); t.scale = (1, 0.92, 1.4); bpy.ops.object.transform_apply(scale=True)
        t.location = (0, 0, z); bpy.ops.object.transform_apply(location=True); vcolor(t, lambda co: (1, 1, 1)); parts.append(t)
    # the white plastic front plate with breathing holes (a curved slab on the front)
    bm = bmesh.new(); NU, NV = 12, 6; V = []
    for j in range(NV + 1):
        row = []
        for i in range(NU + 1):
            a = -0.62 + 1.24 * i / NU; z = 4.08 + 0.42 * j / NV + 0.05 * math.cos(a) ** 3 * (j / NV)
            row.append(bm.verts.new(Vector((math.sin(a) * 1.0, math.cos(a) * 1.0 * 0.92 + 0.02, z))))
        V.append(row)
    for j in range(NV):
        for i in range(NU): bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    plate = obj_from_bm(bm, 'gb_plate'); solidify(plate, 0.03); smooth(plate); plate.data.materials.append(M['plate']); vcolor(plate, lambda co: (1, 1, 1)); parts.append(plate)
    for k in range(5):
        a = -0.36 + 0.18 * k
        h = cyl('gb_hole', 0.045, 0.04, (math.sin(a) * 1.035, math.cos(a) * 0.955 + 0.02, 4.33), (math.pi / 2, 0, -a), 12, M['holes']); vcolor(h, lambda co: (1, 1, 1)); parts.append(h)
    o = join(parts, 'gpa_brace')
    # review23 #2: the collar is LOW at the FRONT (top z ~4.33, under his mouth: the eyes + mouth read) and tall at the BACK (z ~4.52,
    # a real cervical collar), every vertex scaled in height about the base z 3.995 by the angle round the neck (a = 0 front, +Y)
    mw = o.matrix_world.copy(); mi = mw.inverted()
    for v in o.data.vertices:
        w = mw @ v.co; a = math.atan2(w.x, w.y); hs = 0.53 + (0.84 - 0.53) * (1 - math.cos(a)) / 2
        w.z = 3.995 + (w.z - 3.995) * hs; v.co = mi @ w
    o.data.update()
    return o


# ------------------------------------------------------------------------------------------------------------- ZOE
def zoe_hair(M, tree):
    C = Vector((0, -0.02, 4.55))
    o = sphere_mesh('zoe_hair', 72, 48)
    for v in o.data.vertices:
        d = v.co.normalized()
        r = 0.7 + 0.03 * max(0, d.z) + 0.02 * max(0, -d.y)
        r = max(r, head_dist(tree, C, d) + 0.055)
        v.co = C + d * r
    def hairline(c):
        d = c - C; az = math.atan2(d.x, d.y); a = abs(az) / math.pi
        if a < 0.3:
            fr = 4.98 + 0.06 * math.sin(d.x * 4.0)                 # a side-parted fringe line (higher on her right)
            return fr + (4.45 - fr) * (a / 0.3) ** 2.0
        return 4.45 + (4.15 - 4.45) * ((a - 0.3) / 0.7) ** 0.8
    remove_where(o, lambda c: c.z < hairline(c))
    solidify(o, 0.045); fluff(o, 0.015, 7.0, 11); smooth(o)
    vcolor(o, hair_col((1, 1, 1), 4)); o.data.materials.append(M['zhair'])
    return o


def zoe_tail(M):
    P = [Vector((0, -0.66, 4.98)), Vector((0, -0.86, 4.92)), Vector((0, -0.98, 4.66)), Vector((0, -0.98, 4.4)), Vector((0, -0.9, 4.2))]
    pts = bez(P, 26)
    prof = lambda u: 0.11 + 0.11 * math.sin(math.pi * min(1, u * 1.4)) ** 0.8 * (1 - 0.6 * u) if u < 0.97 else 0.05
    t = tube('ztail', pts, 0.1, M['zhair'], 14, prof); fluff(t, 0.018, 9.0, 13); vcolor(t, hair_col((1, 1, 1), 9))
    d = (pts[3] - pts[1]).normalized()
    bpy.ops.mesh.primitive_torus_add(major_radius=0.13, minor_radius=0.05, major_segments=24, minor_segments=10, location=pts[2])
    tie = bpy.context.object; tie.rotation_mode = 'QUATERNION'; tie.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); tie.data.materials.append(M['scrunch']); smooth(tie)
    fluff(tie, 0.012, 14.0, 2); vcolor(tie, lambda co: (1, 1, 1))
    return join([t, tie], 'zoe_tail')


def zoe_hood(M):
    # the hood lying on the upper back: a soft flattened U-shaped roll round the back of the neck, below the head (z <= 3.88)
    pts = []
    for i in range(21):
        a = -1.25 + 2.5 * i / 20                                   # 0 = straight back (-Y)
        pts.append(Vector((math.sin(a) * 0.72, -0.5 - 0.1 * math.cos(a) - 0.02, 3.78 - 0.05 * math.cos(a) ** 2)))
    roll = tube('zh_roll', pts, 0.09, M['purple'], 12, lambda u: 0.09 + 0.03 * math.sin(math.pi * u)); roll.scale = (1, 1, 1)
    for v in roll.data.vertices:
        v.co.y = min(v.co.y, -0.505); v.co.z = min(v.co.z, 3.88)
    vcolor(roll, lambda co: (lambda n: (0.9 + 0.1 * n,) * 3)(noise.noise(co * 30)))
    # the hood's back panel lying flat on the upper back (inside the roll), a seam line down its middle
    flap = rbox('zh_flap', -0.48, 0.48, -0.6, -0.505, 3.05, 3.8, 0.04, 2)
    for v in flap.data.vertices:
        if v.co.z < 3.4: v.co.x *= 0.55 + 0.45 * (v.co.z - 3.05) / 0.35    # a rounded point at the bottom
    flap.data.materials.append(M['purpleD']); vcolor(flap, lambda co: (lambda n: (0.92 + 0.08 * n,) * 3)(noise.noise(co * 30)))
    parts = [roll, flap]
    for s in (-1, 1):   # the drawstrings: from the neck front down the chest, with aglets
        P = [Vector((s * 0.2, 0.515, 3.8)), Vector((s * 0.22, 0.53, 3.52)), Vector((s * 0.24, 0.53, 3.2))]
        parts.append(tube('zh_cord', bez(P, 10), 0.022, M['cord'], 8))
        a = cyl('zh_aglet', 0.03, 0.1, (s * 0.24, 0.53, 3.14), (0, 0, 0), 10, M['aglet']); parts.append(a)
        e = torus('zh_eyelet', 0.04, 0.012, (s * 0.2, 0.507, 3.8), (math.pi / 2, 0, 0), M['aglet'], 12, 6); parts.append(e)
    for q in parts[2:]: vcolor(q, lambda co: (1, 1, 1))
    return join(parts, 'zoe_hood')


def backpack(M, worn=True):
    y0, y1, z0, z1 = -0.53, -1.08, 2.3, 3.75
    body = rbox('zp_body', -0.64, 0.64, y1, y0, z0, z1, 0.16, 4)
    for v in body.data.vertices:   # a soft rounded top + a slight belly
        if v.co.z > 3.4: v.co.x *= 1 - 0.18 * ((v.co.z - 3.4) / 0.35) ** 2
        if v.co.y < -0.6: v.co.y -= 0.05 * math.sin(math.pi * (v.co.z - z0) / (z1 - z0))
    body.data.materials.append(M['pink'])
    pocket = rbox('zp_pocket', -0.5, 0.5, y1 - 0.2, y1 + 0.05, 2.42, 3.05, 0.1, 3); pocket.data.materials.append(M['pinkD'])
    parts = [body, pocket]
    # zips (a dark line + a pull) over the top arc and across the pocket
    zp = [Vector((math.sin(a) * 0.62, -0.8, 3.0 + 0.72 * math.cos(a) ** 0.6)) for a in [(-1.3 + 2.6 * i / 16) for i in range(17)]]
    parts.append(tube('zp_zip', zp, 0.018, M['zip'], 6))
    parts.append(tube('zp_zip2', [Vector((-0.46, y1 - 0.19, 2.98)), Vector((0.46, y1 - 0.19, 2.98))], 0.016, M['zip'], 6))
    for (x, y, z) in [(0.5, -0.86, 3.6), (0.3, y1 - 0.2, 2.9)]:
        p = rbox('zp_pull', x - 0.03, x + 0.03, y - 0.03, y + 0.03, z - 0.12, z, 0.01, 1); p.data.materials.append(M['aglet']); parts.append(p)
    loop = torus('zp_loop', 0.12, 0.025, (0, -0.8, 3.78), (0, math.pi / 2, 0), M['pinkD'], 16, 6); parts.append(loop)
    if worn:
        for s in (-1, 1):   # the shoulder straps: from the pack top, over the shoulder (x 0.76), down the chest to the waist
            P = [Vector((s * 0.5, -0.62, 3.62)), Vector((s * 0.72, -0.56, 4.0)), Vector((s * 0.76, -0.1, 4.075)), Vector((s * 0.76, 0.5, 3.92)), Vector((s * 0.74, 0.545, 3.3)), Vector((s * 0.7, 0.545, 2.6))]
            st = tube('zp_strap', bez(P, 28), 0.05, M['pinkD'], 8); st.scale = (1, 1, 1)
            for v in st.data.vertices:   # flatten the strap against the body: never inside the torso box
                if v.co.z < 4.0: v.co.y = max(v.co.y, 0.52) if v.co.y > 0 else min(v.co.y, -0.52)
                else: v.co.z = max(v.co.z, 4.02)
                v.co.x = s * min(max(abs(v.co.x), 0.68), 0.9)
            parts.append(st)
            P2 = [Vector((s * 0.55, -0.6, 2.35)), Vector((s * 0.85, -0.5, 2.3)), Vector((s * 0.76, -0.3, 2.6))]
    else:
        for s in (-1, 1):
            P = [Vector((s * 0.5, -0.56, 3.62)), Vector((s * 0.55, -0.5, 3.0)), Vector((s * 0.55, -0.5, 2.4))]
            parts.append(tube('zp_strap', bez(P, 10), 0.05, M['pinkD'], 8))
    for q in parts: vcolor(q, lambda co: (lambda n: (0.9 + 0.1 * n,) * 3)(noise.noise(co * 28)))
    o = join(parts, 'zoe_pack' if worn else 'zoe_packP')
    if not worn:   # prop space: origin = the bottom centre, back panel facing -Y
        for v in o.data.vertices: v.co = Vector((v.co.x, -(v.co.y + 0.8), v.co.z - z0))
    return o


# ------------------------------------------------------------------------------------------------------------- PROPS
def briefcase(M):
    # broad faces face +-X (thin along X), length along Y, the case top at z -0.32 under the handle
    W, D, H = 0.24, 0.95, 0.68
    zt = -0.3
    body = rbox('bc_body', -W / 2, W / 2, -D / 2, D / 2, zt - H, zt, 0.05, 3); body.data.materials.append(M['leather'])
    rim = rbox('bc_rim', -W / 2 - 0.012, W / 2 + 0.012, -D / 2 - 0.012, D / 2 + 0.012, zt - 0.1, zt - 0.06, 0.012, 1); rim.data.materials.append(M['leatherD'])
    parts = [body, rim]
    for sy in (-1, 1):
        cl = rbox('bc_clasp', -W / 2 - 0.03, W / 2 + 0.03, sy * 0.28 - 0.05, sy * 0.28 + 0.05, zt - 0.14, zt - 0.02, 0.01, 1); cl.data.materials.append(M['brass']); parts.append(cl)
        for sz in (0, 1):
            cc = rbox('bc_corner', -W / 2 - 0.015, W / 2 + 0.015, sy * D / 2 - (0.07 if sy > 0 else -0.07) * 1 - 0.0, sy * D / 2 + 0.0, zt - H + (H - 0.07) * sz, zt - H + 0.07 + (H - 0.07) * sz, 0.01, 1)
            cc.data.materials.append(M['brass']); parts.append(cc)
    # the handle: a leather arch from two brass lugs on the top
    P = [Vector((0, -0.18, zt)), Vector((0, -0.17, zt + 0.22)), Vector((0, 0, zt + 0.33)), Vector((0, 0.17, zt + 0.22)), Vector((0, 0.18, zt))]
    h = tube('bc_handle', bez(P, 18), 0.045, M['leatherD'], 10); parts.append(h)
    for sy in (-1, 1):
        lg = rbox('bc_lug', -0.05, 0.05, sy * 0.18 - 0.05, sy * 0.18 + 0.05, zt - 0.01, zt + 0.05, 0.01, 1); lg.data.materials.append(M['brass']); parts.append(lg)
    for q in parts: grain(q, 30, 0.12)
    o = join(parts, 'briefcase')
    for v in o.data.vertices: v.co.z += -0.03   # grip centre at the origin (the handle top inner edge)
    return o


def breadbag(M):
    W, D, H = 0.42, 0.78, 1.05
    zt = -0.12
    body = rbox('bb_body', -W / 2, W / 2, -D / 2, D / 2, zt - H, zt, 0.03, 2)
    bpy.context.view_layer.objects.active = body; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=6); bpy.ops.object.mode_set(mode='OBJECT')
    for v in body.data.vertices:   # creases + the top pinched in where the hand rolls it
        k = (v.co.z - (zt - H)) / H
        v.co.x *= 1 - 0.45 * max(0, k - 0.75) / 0.25
        v.co.x += 0.012 * noise.noise(v.co * 9)
        v.co.y += 0.01 * noise.noise(v.co * 7 + Vector((3, 0, 0)))
    body.data.materials.append(M['kraft'])
    fold = rbox('bb_fold', -W * 0.3, W * 0.3, -D / 2 - 0.01, D / 2 + 0.01, zt - 0.05, zt + 0.08, 0.03, 2); fold.data.materials.append(M['kraftD'])
    parts = [body, fold]
    # a baguette poking up out of the back corner (clear of the grip at y 0) + the top of a round loaf
    P = [Vector((0, -0.28, zt - 0.6)), Vector((0.02, -0.33, zt + 0.25)), Vector((0.04, -0.38, zt + 0.55))]
    bg = tube('bb_baguette', bez(P, 14), 0.09, M['crust'], 12, lambda u: 0.09 if u < 0.85 else 0.09 * (1 - (u - 0.85) / 0.15 * 0.7))
    for v in bg.data.vertices: v.co += v.normal * 0.01 * math.sin(v.co.z * 40)
    parts.append(bg)
    for k in range(3):
        sl = rbox('bb_slash', -0.1, 0.1, -0.31 - 0.012 * k - 0.01, -0.3 - 0.012 * k + 0.01, zt + 0.12 + 0.12 * k, zt + 0.15 + 0.12 * k, 0.005, 1); sl.data.materials.append(M['crumb']); parts.append(sl)
    for q in parts: grain(q, 26, 0.12)
    o = join(parts, 'breadbag'); return o


def mia_shoe(M):
    # Mia's small YELLOW sneaker, loose (the one she loses): studs of her leg block (1 x 1), origin = the sole centre, toe +Y
    parts = []
    sole = rbox('ms_sole', -0.44, 0.44, -0.56, 0.62, 0.0, 0.15, 0.06, 2); sole.data.materials.append(M['rubber']); parts.append(sole)
    up = rbox('ms_upper', -0.41, 0.41, -0.52, 0.58, 0.12, 0.58, 0.12, 3)
    bpy.context.view_layer.objects.active = up; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=4); bpy.ops.object.mode_set(mode='OBJECT')
    for v in up.data.vertices:   # the toe box slopes down to the front, the heel rounded
        k = max(0.0, (v.co.y - 0.05) / 0.53)
        if v.co.z > 0.2: v.co.z = 0.2 + (v.co.z - 0.2) * (1 - 0.55 * k * k)
        v.co.x *= 1 - 0.12 * k * k
        v.co += Vector((0, 0, 0.006 * noise.noise(v.co * 11)))
    up.data.materials.append(M['yellow']); parts.append(up)
    toe = rbox('ms_toe', -0.38, 0.38, 0.3, 0.64, 0.1, 0.27, 0.08, 2); toe.data.materials.append(M['rubber']); parts.append(toe)
    # the opening: a dark lined collar at the top rear
    op = cyl('ms_open', 0.27, 0.06, (0, -0.2, 0.565), m=M['lining'], verts=28); op.scale = (1.0, 1.25, 1.0); bpy.ops.object.transform_apply(scale=True); parts.append(op)
    col = torus('ms_collar', 0.29, 0.045, (0, 0, 0), m=M['yellowD'], seg=28, mseg=8); col.scale = (1.0, 1.25, 1.0); bpy.ops.object.transform_apply(scale=True)
    col.location = (0, -0.2, 0.575); bpy.ops.object.transform_apply(location=True); parts.append(col)
    # a white velcro strap across the instep + a heel tab
    st = rbox('ms_strap', -0.43, 0.43, 0.08, 0.26, 0.38, 0.5, 0.03, 2); st.data.materials.append(M['rubber']); parts.append(st)
    tab = rbox('ms_tab', -0.08, 0.08, -0.56, -0.5, 0.42, 0.66, 0.02, 1); tab.data.materials.append(M['yellowD']); parts.append(tab)
    for q in parts: grain(q, 30, 0.08)
    return join(parts, 'mia_shoe')


def main():
    reset()
    M = {
        'tweed': pmat('t23c_tweed', (0.42, 0.33, 0.24), 0.95, True),
        'tweedD': pmat('t23c_tweedD', (0.3, 0.23, 0.17), 0.95, True),
        'foam': pmat('t23c_foam', (0.95, 0.95, 0.93), 0.9, True),
        'strap': pmat('t23c_strap', (0.86, 0.87, 0.88), 0.7, True),
        'plate': pmat('t23c_plate', (0.98, 0.98, 0.98), 0.35, True),
        'holes': pmat('t23c_holes', (0.55, 0.58, 0.62), 0.6, True),
        'zhair': pmat('t23c_zhair', (0.2, 0.12, 0.07), 0.6, True),
        'scrunch': pmat('t23c_scrunch', (0.58, 0.28, 0.78), 0.9, True),
        'purple': pmat('t23c_purple', (0.44, 0.22, 0.66), 0.95, True),
        'purpleD': pmat('t23c_purpleD', (0.36, 0.17, 0.55), 0.95, True),
        'cord': pmat('t23c_cord', (0.94, 0.94, 0.95), 0.8, True),
        'aglet': pmat('t23c_aglet', (0.75, 0.75, 0.78), 0.3, True, 0.7),
        'pink': pmat('t23c_pink', (0.98, 0.45, 0.7), 0.7, True),
        'pinkD': pmat('t23c_pinkD', (0.85, 0.3, 0.55), 0.7, True),
        'zip': pmat('t23c_zip', (0.2, 0.15, 0.2), 0.5, True),
        'leather': pmat('t23c_leather', (0.36, 0.2, 0.1), 0.55, True),
        'leatherD': pmat('t23c_leatherD', (0.24, 0.13, 0.07), 0.55, True),
        'brass': pmat('t23c_brass', (0.85, 0.66, 0.3), 0.3, True, 0.8),
        'kraft': pmat('t23c_kraft', (0.76, 0.6, 0.4), 0.95, True),
        'kraftD': pmat('t23c_kraftD', (0.66, 0.5, 0.32), 0.95, True),
        'crust': pmat('t23c_crust', (0.78, 0.5, 0.22), 0.7, True),
        'crumb': pmat('t23c_crumb', (0.95, 0.85, 0.62), 0.8, True),
        'pkhair': pmat('t23c_pkhair', (0.1, 0.08, 0.07), 0.6, True),
        'yellow': pmat('t23c_yellow', (1.0, 0.8, 0.16), 0.7, True),
        'yellowD': pmat('t23c_yellowD', (0.9, 0.66, 0.1), 0.7, True),
        'rubber': pmat('t23c_rubber', (0.96, 0.96, 0.94), 0.6, True),
        'lining': pmat('t23c_lining', (0.18, 0.14, 0.12), 0.9, True),
    }
    tP = tree_of('av_crowd_04')   # the head only: his spiky hair is hidden under the cap (cast23.js), the cap fits the head
    tZ = tree_of('av_zoe')
    objs = [pike_cap(M, tP), gpa_brace(M), zoe_hair(M, tZ), zoe_tail(M), zoe_hood(M), backpack(M, True), backpack(M, False), briefcase(M), breadbag(M), mia_shoe(M)]
    for o in objs:
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        print('NODE', o.name, 'faces', len(o.data.polygons), 'min', [round(min(v[i] for v in bb), 3) for i in range(3)], 'max', [round(max(v[i] for v in bb), 3) for i in range(3)])
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_attributes=True)
    print('->', OUT)


main()
