# #24 "Get To The Bank": THE CAST's modelled parts (cast part). Run: cd s24 && python3 src/models/t24_cast.py
# -> assets/t24_cast.glb. Worn nodes are in the R6 avatar's own rest space (studs, Blender Z-up, the avatar FRONT = +Y: the head is a
# cylinder r 0.6 round (0, 0, z) z 3.9 .. 5.1, torso x +-1 / y +-0.5 / z 2 .. 4, arms x +-1..2, legs z 0..2; the avatar's LEFT = -X),
# as t17..t23_cast.py; cast24.js parents each to its joint with the rest-pose transform. Props: their own space (studs), origin +
# axes per node (below); cast24.js scales them by the holder's world-per-stud.
#   platt_hair   MR. PLATT's SOLID COMB-OVER (head space, fitted on av_crowd_03's head; his own hair hidden): a low side part over
#                his LEFT ear, one stiff combed sheet swept across the crown to the right, comb grooves running across, short
#                back + sides. Material t24c_hairP (mousy grey-brown)
#   platt_buds   his WHITE EARBUDS (head space): a bud in each ear (x +-0.6 .. 0.7) with a short stem hanging down, a grey tip
#   platt_tie    his DROOPY TIE (torso space): a loosened knot hanging low under an open collar, the blade lying on the shirt
#                (y 0.505 .. 0.55, x within +-0.22) a little crooked, down to the belt. t24c_tie (dull olive), t24c_tieD
#   platt_keys   the BIG RING OF KEYS (prop: origin = the top of the ring, the keys hang to -Z): a steel ring + 6 keys (bows, shanks,
#                cut bits), brass and steel
#   rag          the GREY RAG (prop: origin = the centre of the WIPING FACE, which faces -Z; the rumpled cloth bunches up to +Z where
#                the palm holds it): 0.86 x 0.7 studs, a darker damp patch, frayed edge tufts. t24c_rag
#   roller       the PAINT ROLLER (prop: origin = the GRIP centre, the handle along +-Y (y -0.45 .. 0.45), a bent steel frame up to the
#                roller axis along +X at y 1.45; the nap cylinder r 0.27, x 0.2 .. 1.6, its paint face toward -Z): a red plastic
#                grip, steel wire, the brown-soaked nap (t24c_nap, the door's dull brown)
#   banana       a BANANA (prop: origin = the stem end, the fruit curves along +Y bending toward +Z): five-sided, tapered, a green-
#                brown stem, a dark tip, freckles. t24c_banana, t24c_stem
#   banana_peel  the same banana HALF PEELED (prop, same origin): the cream fruit sticks out of the top, three peel flaps hang down
#                round the stem. t24c_fruit
#   mia_phones   MIA's BIG PINK HEADPHONES (head space, fitted on av2_sophie's head + her t17 hair cap + pigtails): a padded band
#                over the crown (>= 0.04 outside the hair), two big round cups over the ears (outside the hair + clear of the
#                pigtail roots), white ear cushions, sliders. t24c_pink, t24c_pinkD, t24c_cush, t24c_steel
#   half_hair    THE HALF-HAIRCUT MAN (head space, fitted on av_crowd_10's head; his own hair hidden): thick dark hair on his RIGHT
#                half (x >= 0) with a dead-straight edge down the middle, and the LEFT half SHAVED (a stubble shell 1.2 cm out, skin
#                darkened with stubble dots). t24c_hairH, t24c_stub
#   half_cape    his RIGID BARBER CAPE (torso space): a stiff striped sheet hanging from a neck band, a front + back panel that
#                flare out to the hips (|x| <= 0.93: clear of the arms; bottom z 2.08 so the running legs swing under it), a snap at
#                the back of the neck, a wavy hem. t24c_cape (white with thin blue stripes, vertex colours), t24c_capeD
import bpy, bmesh, math, os
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 't20_cast.py')).read().rsplit('\nmain()', 1)[0]
exec(compile(_src, 't20_cast.py', 'exec'))
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'assets', 't24_cast.glb')


def tree_glb(av, extra_glb=None, extra_names=()):
    """BVH of the avatar head + named nodes of another GLB (same rest space)"""
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets', 'rbx', av + '.glb'))
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name.endswith('_Head')]
    if extra_glb:
        before = set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets', extra_glb))
        obs += [o for o in bpy.context.scene.objects if o not in before and o.type == 'MESH' and any(o.name.startswith(n) for n in extra_names)]
    bm = bmesh.new(); dg = bpy.context.evaluated_depsgraph_get()
    for o in obs:
        b2 = bmesh.new(); b2.from_object(o, dg); b2.transform(o.matrix_world); me = bpy.data.meshes.new('tmp'); b2.to_mesh(me); b2.free(); bm.from_mesh(me)
    print('TREE', av, [o.name for o in obs])
    tree = BVHTree.FromBMesh(bm); bm.free()
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o)
    return tree


def col(base, f=30, a=0.08):
    return lambda co: tuple(c * (1 - a + a * noise.noise(co * f)) for c in base)


# ------------------------------------------------------------------------------------------------------------- MR. PLATT
def platt_hair(M, tree):
    C = Vector((0, 0, 4.62))
    PART = -0.36                                                   # the side part, over his LEFT ear (-X)
    def keep(c, d):
        hy = c.y / max(1e-6, math.hypot(c.x, c.y))
        if c.z > 5.25: return True
        if hy > 0.55:                                              # the front: a hairline high on the forehead (receding)
            return c.z >= 5.0 + 0.05 * max(0, c.x)
        if hy < -0.4: return c.z >= 4.22                           # the back down to the nape
        return c.z >= 4.55                                         # the sides: above the ears (the buds sit below)
    o = shell_on(tree, 'pl_hair', C, lambda d: 0.64 + 0.03 * max(0, d.z), keep, 0.035, 128, 64, th=0.05)
    for v in o.data.vertices:
        p = v.co
        # comb grooves running ACROSS the crown (from the part to the right), the combed sheet a little raised over the top
        if p.z > 4.9:
            g = 0.012 * math.sin(p.y * 42.0 + 3.0 * math.sin(p.x * 3.0))
            lift = 0.025 * max(0, min(1, (p.x - PART) / 0.3)) * max(0, (p.z - 4.9) / 0.4)
            v.co = C + (p - C).normalized() * ((p - C).length + g + lift)
        # the part itself: a dip along x = PART on the top-left
        if abs(p.x - PART) < 0.03 and p.z > 4.9: v.co.z -= 0.015
    o.data.materials.append(M['hairP'])
    vcolor(o, lambda co: (lambda k: (k, k, k))(0.82 + 0.1 * math.sin(co.y * 42.0) + 0.06 * noise.noise(co * 30) - (0.25 if abs(co.x - PART) < 0.035 and co.z > 4.95 else 0)))
    o.name = 'platt_hair'; o.data.name = 'platt_hair'; return o


def platt_buds(M):
    parts = []
    for sx in (-1, 1):
        b = ball('bud%d' % sx, 0.085, (sx * 0.655, 0.06, 4.46), M['bud'], sc=(0.7, 1.0, 1.0), seg=18)
        tip = ball('budtip%d' % sx, 0.05, (sx * 0.615, 0.06, 4.47), M['budD'], sc=(0.6, 1, 1), seg=12)
        stem = tube('stem%d' % sx, [Vector((sx * 0.665, 0.08, 4.42)), Vector((sx * 0.672, 0.1, 4.32)), Vector((sx * 0.675, 0.11, 4.2))], 0.028, M['bud'], 10)
        for q in (b, tip, stem): vcolor(q, lambda co: (1, 1, 1))
        parts += [b, tip, stem]
    return join(parts, 'platt_buds')


def platt_tie(M):
    # the knot (loosened: hanging low under an open collar) + the blade, both lying on the shirt
    pts = [Vector((0.0, 0.53, 3.62)), Vector((0.02, 0.535, 3.3)), Vector((0.05, 0.54, 2.95)), Vector((0.07, 0.548, 2.6)), Vector((0.08, 0.552, 2.42))]
    pts = bez(pts, 24)
    bm = bmesh.new(); L = []; R = []
    for k, p in enumerate(pts):
        u = k / (len(pts) - 1); w = 0.085 + 0.12 * u ** 0.8
        if u > 0.92: w *= 1 - (u - 0.92) / 0.08 * 0.85          # the pointed tip
        L.append(bm.verts.new(p + Vector((-w, 0, 0)))); R.append(bm.verts.new(p + Vector((w, 0, 0))))
    for i in range(len(pts) - 1): bm.faces.new((L[i], R[i], R[i + 1], L[i + 1]))
    blade = obj_from_bm(bm, 'tie_blade'); solidify(blade, 0.03); smooth(blade); blade.data.materials.append(M['tie'])
    vcolor(blade, lambda co: (lambda s: (s, s, s))(0.9 + 0.1 * (1 if math.floor((co.z + co.x) * 9) % 2 else 0)))   # diagonal stripes
    knot = ball('tie_knot', 0.13, (0.0, 0.565, 3.66), M['tieD'], sc=(1.0, 0.45, 1.05), seg=16); vcolor(knot, lambda co: (1, 1, 1))
    # the open collar points either side of the knot (white shirt)
    cl = []
    for sx in (-1, 1):
        bm = bmesh.new(); a = bm.verts.new((sx * 0.05, 0.535, 3.99)); b = bm.verts.new((sx * 0.34, 0.535, 3.99)); c = bm.verts.new((sx * 0.16, 0.55, 3.72))
        bm.faces.new((a, b, c) if sx > 0 else (a, c, b)); q = obj_from_bm(bm, 'collar%d' % sx); solidify(q, 0.025); q.data.materials.append(M['shirt']); vcolor(q, lambda co: (1, 1, 1)); cl.append(q)
    return join([blade, knot] + cl, 'platt_tie')


def platt_keys(M):
    parts = []
    ring = torus('key_ring', 0.2, 0.03, (0, 0, -0.2), rot=(math.pi / 2, 0, 0), m=M['steel'], seg=32, mseg=8); vcolor(ring, lambda co: (1, 1, 1)); parts.append(ring)
    for i in range(6):
        a = -0.75 + 1.5 * i / 5; mat = M['brass'] if i % 2 else M['steel']
        d = Vector((math.sin(a), 0, -math.cos(a)))
        top = Vector((0, 0, -0.2)) + d * 0.2
        bow = torus('key_bow%d' % i, 0.075, 0.025, top + d * 0.08, rot=(math.pi / 2, 0, 0), m=mat, seg=16, mseg=6)
        L = 0.42 + 0.06 * (i % 3)
        sh = tube('key_sh%d' % i, [top + d * 0.15, top + d * (0.15 + L)], 0.028, mat, 8)
        bits = []
        for j in range(3):
            q = top + d * (0.15 + L * (0.55 + 0.15 * j))
            bpy.ops.mesh.primitive_cube_add(size=1, location=q + Vector((d.z, 0, -d.x)) * 0.045)
            cb = bpy.context.object; cb.scale = (0.05, 0.03, 0.05 + 0.02 * ((i + j) % 2)); cb.rotation_euler = (0, a, 0); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
            cb.data.materials.append(mat); bits.append(cb)
        for q in [bow, sh] + bits: vcolor(q, lambda co: (1, 1, 1))
        parts += [bow, sh] + bits
    o = join(parts, 'platt_keys'); return o


def rag(M):
    bm = bmesh.new(); NX, NY = 18, 14; W, H = 0.86, 0.7; V = {}
    for i in range(NX + 1):
        for j in range(NY + 1):
            x = (i / NX - 0.5) * W; y = (j / NY - 0.5) * H
            r = math.hypot(x / (W / 2), y / (H / 2))
            z = 0.2 * max(0, 1 - r) ** 1.2 + 0.03 * noise.noise(Vector((x * 6, y * 6, 1.3))) * min(1, r * 2)   # bunched up in the middle
            if r > 0.95: z += 0.02 * noise.noise(Vector((x * 20, y * 20, 0.7)))
            V[i, j] = bm.verts.new((x + 0.02 * noise.noise(Vector((x * 5, y * 5, 2.0))), y + 0.02 * noise.noise(Vector((x * 5, y * 5, 3.0))), max(0.0, z)))
    for i in range(NX):
        for j in range(NY): bm.faces.new((V[i, j], V[i + 1, j], V[i + 1, j + 1], V[i, j + 1]))
    o = obj_from_bm(bm, 'rag'); solidify(o, 0.05)
    for v in o.data.vertices: v.co.z = max(v.co.z, 0.0) if v.co.z > -0.001 else v.co.z
    mn = min(v.co.z for v in o.data.vertices)
    for v in o.data.vertices: v.co.z -= mn                         # the wiping face at z 0
    smooth(o); o.data.materials.append(M['rag'])
    vcolor(o, lambda co: (lambda k: (k, k, k))(0.85 + 0.1 * noise.noise(co * 14) - (0.22 if (co.x + 0.12) ** 2 + (co.y - 0.06) ** 2 < 0.05 else 0)))
    tufts = []
    for k in range(9):
        a = 2 * math.pi * k / 9 + 0.3; p = Vector((math.cos(a) * W * 0.5, math.sin(a) * H * 0.5, 0.02))
        tufts.append(tube('tuft%d' % k, [p, p + Vector((math.cos(a), math.sin(a), 0)) * 0.07 + Vector((0, 0, 0.01))], 0.012, M['rag'], 6))
    for q in tufts: vcolor(q, lambda co: (0.8, 0.8, 0.8))
    for o2 in [o] + tufts: o2.rotation_euler = (0, 0, 0)
    o = join([o] + tufts, 'rag')
    # the wiping face faces -Z: flip so the bunch is +Z (it already is) and the face is at z 0
    return o


def roller(M):
    parts = []
    grip = cyl('rl_grip', 0.1, 0.9, (0, 0, 0), rot=(math.pi / 2, 0, 0), verts=20, m=M['red']); bevel(grip, 0.03); vcolor(grip, lambda co: (lambda k: (k, k, k))(0.9 + 0.1 * math.sin(co.y * 60)))
    ferr = cyl('rl_ferrule', 0.075, 0.12, (0, 0.5, 0), rot=(math.pi / 2, 0, 0), verts=16, m=M['steel']); vcolor(ferr, lambda co: (1, 1, 1))
    wire = tube('rl_wire', bez([Vector((0, 0.55, 0)), Vector((0, 0.95, 0)), Vector((0.03, 1.2, 0.0)), Vector((0.12, 1.42, 0)), Vector((0.2, 1.45, 0)), Vector((1.62, 1.45, 0))], 30), 0.035, M['steel'], 10)
    vcolor(wire, lambda co: (1, 1, 1))
    nap = cyl('rl_nap', 0.27, 1.38, (0.91, 1.45, 0), rot=(0, math.pi / 2, 0), verts=36, m=M['nap']); bevel(nap, 0.04)
    for v in nap.data.vertices:
        rr = math.hypot(v.co.y - 1.45, v.co.z)
        if rr > 0.2: k = 1 + 0.03 * noise.noise(v.co * 25); v.co.y = 1.45 + (v.co.y - 1.45) * k; v.co.z *= k
    vcolor(nap, lambda co: (lambda k: (k, k, k))(0.85 + 0.15 * noise.noise(co * 30)))
    caps = [cyl('rl_cap%d' % s, 0.2, 0.04, (0.2 + 1.42 * s, 1.45, 0), rot=(0, math.pi / 2, 0), verts=20, m=M['steel']) for s in (0, 1)]
    for q in caps: vcolor(q, lambda co: (1, 1, 1))
    return join([grip, ferr, wire, nap] + caps, 'roller')


def banana_fruit(M, name, peeled=False):
    # an arc in the YZ plane from the stem (origin) curving up (+Y) and bending to +Z
    N = 28; L = 1.25; Rc = 1.6
    def cen(u):
        a = u * L / Rc; return Vector((0, Rc * math.sin(a), Rc * (1 - math.cos(a)) * 0.9))
    bm = bmesh.new(); rings = []
    u_end = 0.62 if peeled else 1.0
    for k in range(N + 1):
        u = 0.07 + (u_end - 0.07) * k / N
        c = cen(u); tng = (cen(min(1, u + 0.01)) - cen(max(0, u - 0.01))).normalized()
        nrm = Vector((0, 0, 1)) - tng * tng.z; nrm.normalize(); bi = tng.cross(nrm)
        r = 0.16 * math.sin(math.pi * min(1, (u - 0.04) / 0.98)) ** 0.55 + 0.02
        ring = []
        for i in range(10):
            a = 2 * math.pi * i / 10; f = 1.0 - 0.07 * (i % 2)      # five ridges
            ring.append(bm.verts.new(c + (nrm * math.cos(a) + bi * math.sin(a)) * r * f))
        rings.append(ring)
    for A, Bq in zip(rings, rings[1:]):
        for i in range(10): j = (i + 1) % 10; bm.faces.new((A[i], A[j], Bq[j], Bq[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    peel = obj_from_bm(bm, name + '_skin'); smooth(peel); peel.data.materials.append(M['banana'])
    vcolor(peel, lambda co: (lambda f: (f, f * 0.98, f * 0.9))(1.0 - (0.45 if noise.noise(co * 22) > 0.55 else 0) - (0.5 if co.y > 1.12 and not peeled else 0)))
    stem = tube(name + '_stem', [Vector((0, -0.12, 0.0)), Vector((0, 0.1, 0.004))], 0.05, M['stem'], 8); vcolor(stem, lambda co: (1, 1, 1))
    parts = [peel, stem]
    if peeled:
        # the cream fruit out of the top + three peel flaps folded down
        c0 = cen(0.62); top = tube(name + '_fruit', [c0 - Vector((0, 0.04, 0)), c0 + Vector((0, 0.3, 0.03)), c0 + Vector((0, 0.42, 0.06))], 0.13, M['fruit'], 14,
                                   lambda u: 0.13 * (1 - u ** 3) + 0.02)
        vcolor(top, lambda co: (1, 1, 1)); parts.append(top)
        for k in range(3):
            a = 2 * math.pi * k / 3 + 0.4; d = Vector((math.cos(a), 0, math.sin(a)))
            p0 = c0 + d * 0.13; pts = [p0, p0 + d * 0.1 - Vector((0, 0.12, 0)), p0 + d * 0.16 - Vector((0, 0.32, 0))]
            fl = tube(name + '_flap%d' % k, bez(pts, 8), 0.03, M['banana'], 8, lambda u: 0.07 * (1 - 0.6 * u) + 0.01); fl.scale = (1, 1, 1)
            vcolor(fl, lambda co: (0.95, 0.92, 0.8)); parts.append(fl)
    return join(parts, name)


# ------------------------------------------------------------------------------------------------------------- MIA's HEADPHONES
def mia_phones(M, tree):
    C = Vector((0, -0.03, 4.55))
    def out(d, gap):
        far = C + d * 4.0; hit = tree.ray_cast(far, -d); return ((hit[0] - C).length if hit[0] is not None else 0.8) + gap
    # the band: an arc in the XZ plane (y = YB) from cup to cup over the crown, every point >= 0.05 outside the hair
    YB = 0.06; pts = []
    for k in range(33):
        a = -math.pi / 2 + math.pi * k / 32; d = Vector((math.sin(a), 0, math.cos(a)))
        d2 = (Vector((math.sin(a), YB, math.cos(a)))).normalized()
        r = max(out(d2, 0.06), 0.9 if abs(math.sin(a)) < 0.9 else 0.0)
        pts.append(C + d2 * r)
    # ends pulled down to the cup centres
    band = tube('ph_band', pts[3:-3], 0.06, M['pink'], 12)
    for v in band.data.vertices: v.co.y = YB + (v.co.y - YB) * 1.9   # a flat wide band (y), thin radially
    vcolor(band, col((1, 1, 1), 20, 0.05))
    pad = tube('ph_pad', pts[9:-9], 0.045, M['pinkD'], 10)
    for v in pad.data.vertices:
        v.co = C + (v.co - C) * 0.985
    vcolor(pad, col((1, 1, 1), 40, 0.1))
    parts = [band, pad]
    for sx in (-1, 1):
        # the cup centre: outside the hair at the ear (z 4.5) by its cushion depth
        d = Vector((sx, 0.12, -0.08)).normalized(); rr = out(d, 0.0)
        cx = sx * (abs((C + d * rr).x) + 0.02)
        cz = 4.5; cy = 0.1
        cush = cyl('ph_cush%d' % sx, 0.26, 0.1, (cx + sx * 0.05, cy, cz), rot=(0, math.pi / 2, 0), verts=32, m=M['cush']); bevel(cush, 0.04, 3); vcolor(cush, col((1, 1, 1), 30, 0.06))
        cup = cyl('ph_cup%d' % sx, 0.29, 0.2, (cx + sx * 0.2, cy, cz), rot=(0, math.pi / 2, 0), verts=36, m=M['pink']); bevel(cup, 0.07, 3); vcolor(cup, col((1, 1, 1), 18, 0.05))
        cap = cyl('ph_cap%d' % sx, 0.17, 0.04, (cx + sx * 0.31, cy, cz), rot=(0, math.pi / 2, 0), verts=24, m=M['pinkD']); bevel(cap, 0.015); vcolor(cap, lambda co: (1, 1, 1))
        # the slider: from the band end down into the cup top
        e = pts[3] if sx < 0 else pts[-4]
        sl = tube('ph_slide%d' % sx, [e, Vector((cx + sx * 0.2, cy, cz + 0.27))], 0.035, M['steel'], 8); vcolor(sl, lambda co: (1, 1, 1))
        yoke = tube('ph_yoke%d' % sx, bez([Vector((cx + sx * 0.2, cy - 0.27, cz + 0.06)), Vector((cx + sx * 0.2, cy - 0.12, cz + 0.3)), Vector((cx + sx * 0.2, cy + 0.12, cz + 0.3)), Vector((cx + sx * 0.2, cy + 0.27, cz + 0.06))], 14), 0.03, M['pinkD'], 8)
        vcolor(yoke, lambda co: (1, 1, 1))
        parts += [cush, cup, cap, sl, yoke]
    return join(parts, 'mia_phones')


# ------------------------------------------------------------------------------------------------------------- THE HALF-HAIRCUT MAN
def half_hair(M, tree):
    C = Vector((0, 0, 4.6))
    def line_z(c):
        hy = c.y / max(1e-6, math.hypot(c.x, c.y))
        if hy > 0.6: return 4.98
        if hy < -0.4: return 4.15
        return 4.48
    def keepH(c, d): return c.x >= 0.0 and c.z >= line_z(c)
    hair = shell_on(tree, 'hh_hair', C, lambda d: 0.66 + 0.05 * max(0, d.z), keepH, 0.06, 128, 64, th=0.08)
    fluff(hair, 0.035, 7.0, 4, keep=lambda co: min(1, max(0, co.x * 8)))     # tufty, but a clean edge at x 0
    for v in hair.data.vertices:
        if v.co.x < 0.02: v.co.x = 0.0                                          # the edge dead straight down the middle
    hair.data.materials.append(M['hairH']); vcolor(hair, hair_col((1, 1, 1), 3))
    def keepS(c, d): return c.x < 0.0 and c.z >= line_z(c)
    stub = shell_on(tree, 'hh_stub', C, lambda d: 0.0, keepS, 0.012, 128, 64, th=0.0)
    stub.data.materials.append(M['stub'])
    vcolor(stub, lambda co: (lambda k: (k, k, k))(0.62 if noise.noise(co * 90) > 0.25 else 0.97))
    return join([hair, stub], 'half_hair')


def half_cape(M):
    def stripe(co):
        s = 0.72 if abs(((co.x + 2.0) * 7.0) % 1.0 - 0.5) < 0.07 else 1.0
        return (s, s, 1.0 if s < 1 else 1.0)
    parts = []
    for side in (1, -1):                                   # front (+Y) / back (-Y)
        bm = bmesh.new(); NX, NZ = 24, 14; V = {}
        for i in range(NX + 1):
            for j in range(NZ + 1):
                u = i / NX; w = j / NZ                         # w 0 = top (neck), 1 = hem
                z = 3.98 - w * (3.98 - 2.08) + 0.03 * math.sin(u * 9.0) * w
                hx = 0.55 + (0.93 - 0.55) * min(1, w * 2.2)
                x = (u - 0.5) * 2 * hx
                y = side * (0.515 + 0.11 * w ** 1.5 + 0.02 * math.sin(u * 7.0 + 1.0) * w)
                V[i, j] = bm.verts.new((x, y, z))
        for i in range(NX):
            for j in range(NZ):
                f = (V[i, j], V[i + 1, j], V[i + 1, j + 1], V[i, j + 1]); bm.faces.new(f if side > 0 else f[::-1])
        p = obj_from_bm(bm, 'cape%d' % side); solidify(p, 0.035); smooth(p); p.data.materials.append(M['cape']); vcolor(p, stripe); parts.append(p)
    # the shoulders: two short flat yokes over the torso top joining front + back (|x| <= 0.93, z 4.0 .. 4.04)
    for sx in (-1, 1):
        bm = bmesh.new(); a = bm.verts.new((sx * 0.55, 0.53, 4.0)); b = bm.verts.new((sx * 0.92, 0.53, 4.0)); c = bm.verts.new((sx * 0.92, -0.53, 4.0)); d = bm.verts.new((sx * 0.55, -0.53, 4.0))
        bm.faces.new((a, b, c, d) if sx > 0 else (d, c, b, a)); q = obj_from_bm(bm, 'yoke%d' % sx); solidify(q, 0.04); q.data.materials.append(M['cape']); vcolor(q, stripe); parts.append(q)
    # the neck band (a flat ring on the shoulders round the neck, outside the head cylinder r 0.62) + the snap at the back
    band = torus('cape_band', 0.64, 0.045, (0, 0, 4.03), m=M['capeD'], seg=40, mseg=8); band.scale = (0.95, 0.82, 0.7); bpy.ops.object.transform_apply(scale=True)
    vcolor(band, lambda co: (1, 1, 1)); parts.append(band)
    snap = ball('cape_snap', 0.05, (0, -0.56, 4.0), M['steel'], sc=(1, 0.5, 1), seg=12); vcolor(snap, lambda co: (1, 1, 1)); parts.append(snap)
    return join(parts, 'half_cape')


# ------------------------------------------------------------------------------------------------------------- MRS. DOVE (review 2)
def dove_hair(M, tree):
    """MRS. DOVE's GREY BUN (head space, fitted on av_crowd_06's head; her own long-banged hair hidden): silver-grey hair combed
    straight BACK off the forehead (the hairline high, the eyes + glasses clear), comb grooves running front to back, the sides
    tucked above the ears, and a big round BUN on the back of the crown with a dark band round its base"""
    C = Vector((0, 0, 4.6))
    def keep(c, d):
        hy = c.y / max(1e-6, math.hypot(c.x, c.y))
        if c.z > 5.2: return True
        if hy > 0.55: return c.z >= 4.98                         # the forehead clear (the face + glasses below)
        if hy < -0.35: return c.z >= 4.2                         # the back down to the nape
        return c.z >= 4.6 - 0.2 * max(0, -hy)                    # the sides above the ears
    o = shell_on(tree, 'dv_hair', C, lambda d: 0.63 + 0.02 * max(0, d.z), keep, 0.035, 128, 64, th=0.05)
    for v in o.data.vertices:                                    # comb grooves running front-to-back (across x), a soft roll at the hairline
        p = v.co
        g = 0.011 * math.sin(p.x * 46.0 + 2.0 * math.sin(p.y * 3.0))
        v.co = C + (p - C).normalized() * ((p - C).length + g)
    o.data.materials.append(M['hairD'])
    vcolor(o, lambda co: (lambda k: (k, k, k * 1.02))(0.84 + 0.09 * math.sin(co.x * 46.0) + 0.06 * noise.noise(co * 25)))
    bc = Vector((0, -0.5, 5.12))
    bun = ball('dv_bun', 0.36, bc, M['hairD'], sc=(1.0, 0.82, 0.92), seg=32)
    for v in bun.data.vertices:                                  # a coiled bun: a spiral groove round its axis (local y)
        d = v.co - bc; a = math.atan2(d.z, d.x); r = math.hypot(d.x, d.z)
        v.co = bc + d * (1 + 0.035 * math.sin(a * 3 + r * 26.0))
    vcolor(bun, lambda co: (lambda k: (k, k, k * 1.02))(0.86 + 0.08 * math.sin(math.atan2(co.z - bc.z, co.x - bc.x) * 3 + math.hypot(co.x - bc.x, co.z - bc.z) * 26) + 0.05 * noise.noise(co * 25)))
    band = torus('dv_band', 0.27, 0.045, (0, -0.31, 5.08), rot=(math.pi / 2, 0, 0), m=M['bandD'], seg=32, mseg=8); band.scale = (1.0, 1.0, 0.92)
    bpy.ops.object.select_all(action='DESELECT'); band.select_set(True); bpy.context.view_layer.objects.active = band; bpy.ops.object.transform_apply(scale=True)
    vcolor(band, lambda co: (1, 1, 1))
    pins = [tube('dv_pin%d' % k, [Vector((x0, -0.62, 5.3)), Vector((x0 * 1.6, -0.5, 5.02))], 0.022, M['steel'], 8) for k, x0 in enumerate((-0.12, 0.14))]
    for q in pins: vcolor(q, lambda co: (1, 1, 1))
    return join([o, bun, band] + pins, 'dove_hair')


def main():
    reset()
    M = {
        'hairP': pmat('t24c_hairP', (0.34, 0.3, 0.25), 0.55, True),
        'bud': pmat('t24c_bud', (0.97, 0.97, 0.97), 0.25, True),
        'budD': pmat('t24c_budD', (0.55, 0.57, 0.6), 0.4, True),
        'tie': pmat('t24c_tie', (0.36, 0.38, 0.22), 0.75, True),
        'tieD': pmat('t24c_tieD', (0.28, 0.3, 0.17), 0.75, True),
        'shirt': pmat('t24c_shirt', (0.93, 0.93, 0.9), 0.85, True),
        'steel': pmat('t24c_steel', (0.72, 0.73, 0.75), 0.3, True, 0.85),
        'brass': pmat('t24c_brass', (0.82, 0.64, 0.3), 0.3, True, 0.8),
        'rag': pmat('t24c_rag', (0.52, 0.53, 0.55), 0.95, True),
        'red': pmat('t24c_red', (0.75, 0.12, 0.1), 0.5, True),
        'nap': pmat('t24c_nap', (0.36, 0.25, 0.16), 0.98, True),
        'banana': pmat('t24c_banana', (0.98, 0.84, 0.22), 0.55, True),
        'stem': pmat('t24c_stem', (0.4, 0.36, 0.16), 0.7, True),
        'fruit': pmat('t24c_fruit', (0.98, 0.94, 0.78), 0.6, True),
        'pink': pmat('t24c_pink', (1.0, 0.42, 0.68), 0.45, True),
        'pinkD': pmat('t24c_pinkD', (0.86, 0.28, 0.52), 0.5, True),
        'cush': pmat('t24c_cush', (0.97, 0.94, 0.95), 0.9, True),
        'hairH': pmat('t24c_hairH', (0.16, 0.1, 0.06), 0.6, True),
        'stub': pmat('t24c_stub', (0.6, 0.42, 0.3), 0.9, True),
        'cape': pmat('t24c_cape', (0.97, 0.97, 0.98), 0.6, True),
        'capeD': pmat('t24c_capeD', (0.2, 0.3, 0.6), 0.6, True),
        'hair': pmat('t24c_hairtmp', (1, 1, 1), 0.6, True),
        'hairD': pmat('t24c_hairD', (0.7, 0.7, 0.72), 0.55, True),
        'bandD': pmat('t24c_bandD', (0.32, 0.22, 0.36), 0.6, True),
    }
    tP = tree_of('av_crowd_03')
    tH = tree_of('av_crowd_10')
    tD = tree_of('av_crowd_06')
    tM = tree_glb('av2_sophie', 't17_cast.glb', ('mia_hair', 'mia_tail'))
    objs = [platt_hair(M, tP), platt_buds(M), platt_tie(M), platt_keys(M), rag(M), roller(M), banana_fruit(M, 'banana'), banana_fruit(M, 'banana_peel', True),
            mia_phones(M, tM), half_hair(M, tH), half_cape(M), dove_hair(M, tD)]
    for o in objs:
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        print('NODE', o.name, 'faces', len(o.data.polygons), 'min', [round(min(v[i] for v in bb), 3) for i in range(3)], 'max', [round(max(v[i] for v in bb), 3) for i in range(3)])
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_attributes=True)
    print('->', OUT)


main()
