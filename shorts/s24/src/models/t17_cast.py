# #17 "Silent After Dark": THE CAST's modelled parts (cast part). Run: cd s17hark && python3 src/models/t17_cast.py
# -> assets/t17_cast.glb. Every node is in the R6 avatar's own rest space (studs, Blender Z-up, the avatar FRONT = +Y, as the rbx
# GLBs import: head block +-0.6 round (0, 0, 4.5) z 3.9 .. 5.1, torso x +-1 / y +-0.5 / z 2 .. 4, legs x 0..+-1 z 0 .. 2), except
# the sock / sneaker (leg-box space, see below). cast17.js parents each to its joint with the rest-pose transform.
#   mia_hair      Mia's new hair cap (chestnut, strand-streaked): over the head top and back, a jagged fringe above the brows,
#                 down over the ears; built ON the real av2_sophie head mesh (every cap point >= 0.07 outside it: no poke-through)
#   mia_tailL/R   her two PIGTAILS (a short bouncy bunch each side, back-low, ending above the shoulders) + a pink hair tie and
#                 bobble; node origin = the tie point (cast17 swings them: the hiccup bounce, the HIC burst flings them up)
#   dad_beard     Dad's short full beard (very dark brown, his buzz cut's colour), the mouth window open (his moustache stays)
#   mail_bag      the mailman's leather satchel at the left back hip, a flap + buckle, letters poking out, the strap across the
#                 chest over the right shoulder
#   gorilla_mask  Dad's rubber GORILLA MASK (line 15): a fur skull over the whole head (hair hidden), the bottom rim resting just
#                 above the shoulders (z >= 4.06), a grey rubber face: brow ridge, deep eye holes, flat nose + nostrils, a big
#                 muzzle with an open snarl, white teeth, pink gums; small ears. + gorilla_glasses: Daniel's round glasses worn
#                 OVER the mask (his glasses never come off).
#   sock          ONE SOCK in leg-box space: the leg block is x -0.5..0.5, y -0.5..0.5 (front +Y), z 0..2 (sole at 0). The sock
#                 covers z 0 .. 0.64, 0.035 proud of the block, rounded edges, a ribbed cuff (materials sock_main / sock_cuff /
#                 sock_toe: cast17 recolours them per person), a rounded toe 0.12 proud at the front, the sole flush at z 0.
#   sneaker       a noisy SHOE (line 34: shoes back on): rubber sole (z 0 .. 0.16, flush at 0), canvas upper to z 0.62, laces,
#                 toe cap. Same leg-box space.
#   sock_pair     the mailman's NEAT PAIR OF SOCKS left on the porch mat (line 1): two folded socks side by side, origin on the
#                 floor (studs, x along the pair); + cast17 adds his cap (the avatar's own cap mesh, recoloured) on top.
import bpy, bmesh, math, os
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'assets', 't17_cast.glb')


def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)


def pmat(name, rgb, rough=0.8, vcol=False, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if vcol:
        a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1.0
        mix.inputs[6].default_value = (*rgb, 1); nt.links.new(a.outputs['Color'], mix.inputs[7]); nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    return m


def link(o): bpy.context.collection.objects.link(o); return o


def vcolor(o, fn):
    me = o.data
    if 'Col' not in me.color_attributes: me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    ca = me.color_attributes['Col']
    for v in me.vertices: c = fn(v.co); ca.data[v.index].color = (*c, 1)


def smooth(o):
    for p in o.data.polygons: p.use_smooth = True


def remove_where(o, kill):
    bm = bmesh.new(); bm.from_mesh(o.data)
    dead = [f for f in bm.faces if kill(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(o.data); bm.free()


def meta_blob(name, balls, res=0.03, thresh=0.6):
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = thresh
    for c, r, s in balls:
        e = mb.elements.new(); e.co = c; e.radius = r; e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = s
    o = link(bpy.data.objects.new(name + '_mb', mb)); bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o); return link(bpy.data.objects.new(name, me))


def fluff(o, amp, freq, seed, keep=None):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update(); off = Vector((seed * 3.1, seed * 1.7, seed * 2.3))
    for v in bm.verts:
        w = 1.0 if keep is None else keep(v.co)
        n = noise.fractal(v.co * freq + off, 0.6, 2.0, 3); s = noise.noise(v.co * freq * 3.3 + off)
        v.co += v.normal * amp * w * (0.6 * n + 0.4 * s)
    bm.to_mesh(o.data); bm.free()


def solidify(o, th):
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th; s.offset = -1
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='s')


def tube(name, pts, r, m, verts=10, rfn=None, caps=True):
    bm = bmesh.new(); rings = []
    for k, p in enumerate(pts):
        a = pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]; a.normalize()
        u = a.cross(Vector((0, 0, 1))) if abs(a.z) < 0.9 else a.cross(Vector((1, 0, 0))); u.normalize(); w = a.cross(u)
        rr = rfn(k / (len(pts) - 1)) if rfn else r
        rings.append([bm.verts.new(p + (u * math.cos(2 * math.pi * i / verts) + w * math.sin(2 * math.pi * i / verts)) * rr) for i in range(verts)])
    for A, Bq in zip(rings, rings[1:]):
        for i in range(verts): j = (i + 1) % verts; bm.faces.new((A[i], A[j], Bq[j], Bq[i]))
    if caps: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new(name, me))
    if m: o.data.materials.append(m)
    smooth(o); return o


def bez(P, n):
    """Catmull-Rom through P -> n points"""
    out = []
    for i in range(n):
        u = i / (n - 1) * (len(P) - 1); k = min(int(u), len(P) - 2); f = u - k
        p0, p1, p2, p3 = P[max(k - 1, 0)], P[k], P[k + 1], P[min(k + 2, len(P) - 1)]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3))
    return out


def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = name; o.data.name = name; return o


def sphere_mesh(name, seg=64, rings=40):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return link(bpy.data.objects.new(name, me))


def set_origin(o, p):
    me = o.data; me.transform(__import__('mathutils').Matrix.Translation(-p)); o.location = p


# ------------------------------------------------------------------------------------------------------- the real head (for fits)
def head_bvh():
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets', 'rbx', 'av2_sophie.glb'))
    h = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name.endswith('_Head')][0]
    dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); bm.from_object(h, dg); bm.transform(h.matrix_world)
    tree = BVHTree.FromBMesh(bm); bm.free()
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o)
    return tree


def head_dist(tree, c, d):
    """distance from c along d to the head surface (from far outside, inward)"""
    far = c + d * 3.0; hit = tree.ray_cast(far, -d)
    return (hit[0] - c).length if hit[0] is not None else 0.6


# ------------------------------------------------------------------------------------------------------------- MIA's hair
def hair_col(base, seed):
    def f(co):
        s = noise.noise(Vector((co.x * 34 + seed, co.y * 34, co.z * 4)))   # strands: fast round, slow down
        t = noise.noise(co * 5 + Vector((seed, 0, 0)))
        k = 0.86 + 0.12 * s + 0.06 * t
        return (base[0] * k, base[1] * k, base[2] * k)
    return f


def mia_hair(M, tree):
    C = Vector((0, -0.03, 4.55))
    o = sphere_mesh('mia_hair', 72, 48); me = o.data
    for v in me.vertices:
        d = v.co.normalized()
        # a soft boxy round cap (superellipse-ish), puffed at the crown and the back, a little fuller at the sides
        r = 0.78 + 0.05 * max(0, d.z) + 0.06 * max(0, -d.y) * (1 - abs(d.z)) + 0.02 * abs(d.x)
        hd = head_dist(tree, C, d)
        r = max(r, hd + 0.075)
        v.co = C + d * r
    # cut: the face window + the hairline. Keep a vertex if z > the hairline height for its direction
    def hairline(c):
        d = (c - C); az = math.atan2(d.x, d.y)                 # 0 = front, +-pi = back
        a = abs(az) / math.pi                                  # 0 front .. 1 back
        # front: the fringe at 4.92 with three soft points down to 4.84; sides 4.3 (over the ears); back 4.05 (nape)
        if a < 0.28:
            fr = 4.93 - 0.075 * max(0, math.cos(d.x * 13.0)) ** 2 * (1 - a / 0.28)
            return fr + (4.4 - fr) * (a / 0.28) ** 2.2
        return 4.4 + (4.05 - 4.4) * ((a - 0.28) / 0.72) ** 0.8
    remove_where(o, lambda c: c.z < hairline(c))
    solidify(o, 0.05)
    fluff(o, 0.025, 6.0, 3)
    smooth(o); vcolor(o, hair_col((1, 1, 1), 1)); o.data.materials.append(M['hair'])
    return o


def mia_tail(M, side):
    s = side   # -1 left (ArmL side, -X), +1 right
    P0 = Vector((s * 0.74, -0.28, 4.93))
    P = [P0, Vector((s * 0.92, -0.36, 4.86)), Vector((s * 1.04, -0.42, 4.66)), Vector((s * 1.06, -0.43, 4.46)), Vector((s * 0.99, -0.38, 4.33))]
    pts = bez(P, 26)
    prof = lambda u: 0.1 + 0.12 * math.sin(math.pi * min(1, u * 1.6)) ** 0.8 * (1 - 0.55 * u) if u < 0.97 else 0.05
    t = tube('tail', pts, 0.1, M['hair'], 14, prof)
    fluff(t, 0.02, 9.0, 5 + s)
    vcolor(t, hair_col((1, 1, 1), 7 + s))
    # the hair tie: a pink torus round the bunch's root + a bobble on top
    d = (pts[2] - pts[0]).normalized()
    bpy.ops.mesh.primitive_torus_add(major_radius=0.115, minor_radius=0.045, major_segments=24, minor_segments=10, location=pts[1])
    tie = bpy.context.object; tie.rotation_mode = 'QUATERNION'; tie.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); tie.data.materials.append(M['tie']); smooth(tie)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.075, segments=16, ring_count=10, location=pts[1] + Vector((0, 0, 0.12)) + Vector((s * 0.02, -0.02, 0)))
    bob = bpy.context.object; bob.data.materials.append(M['tie']); smooth(bob)
    for q in (tie, bob): vcolor(q, lambda co: (1, 1, 1))
    o = join([t, tie, bob], 'mia_tail' + ('L' if s < 0 else 'R'))
    set_origin(o, pts[1].copy())
    return o


# ------------------------------------------------------------------------------------------------------------- DAD's beard
def dad_beard(M):
    B = [((0, 0.6, 3.98), 0.3, (1.25, 0.55, 0.62)), ((0, 0.64, 3.9), 0.22, (1.0, 0.5, 0.6))]
    for sx in (-1, 1):
        B += [((sx * 0.3, 0.6, 3.97), 0.27, (0.9, 0.55, 0.7)), ((sx * 0.5, 0.5, 4.03), 0.24, (0.6, 0.65, 0.8)),
              ((sx * 0.6, 0.3, 4.15), 0.2, (0.42, 0.75, 0.85)), ((sx * 0.62, 0.12, 4.38), 0.15, (0.38, 0.62, 1.1)),
              ((sx * 0.61, -0.04, 4.55), 0.1, (0.38, 0.55, 0.9))]
    o = meta_blob('dad_beard', B, res=0.026)
    def kill(c):
        if abs(c.x) < 0.33 and c.z > 4.1 and c.y > 0.3: return True
        if abs(c.x) < 0.5 and c.z > 4.18 and c.y > 0.35: return True
        if abs(c.x) < 0.56 and abs(c.y) < 0.56 and 3.92 < c.z < 5.08: return True
        if c.z < 3.84: return True
        return False
    remove_where(o, kill)
    fluff(o, 0.035, 9.0, 11); smooth(o); vcolor(o, hair_col((1, 1, 1), 13)); o.data.materials.append(M['beard']); return o


# ------------------------------------------------------------------------------------------------------------- MAILMAN's bag
def mail_bag(M):
    parts = []
    b = meta_blob('bag_body', [((-0.66, -0.74, 2.5), 0.42, (1.0, 0.42, 0.9)), ((-0.66, -0.73, 2.3), 0.38, (1.02, 0.45, 0.7))], res=0.028)
    remove_where(b, lambda c: c.y > -0.52)   # nothing inside his back
    smooth(b); b.data.materials.append(M['leather']); vcolor(b, lambda co: (lambda n: (0.85 + 0.15 * n,) * 3)(noise.noise(co * 7))); parts.append(b)
    f = meta_blob('bag_flap', [((-0.66, -0.86, 2.68), 0.36, (1.05, 0.25, 0.55))], res=0.024); remove_where(f, lambda c: c.y > -0.55)
    smooth(f); f.data.materials.append(M['leather2']); vcolor(f, lambda co: (1, 1, 1)); parts.append(f)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.66, -1.0, 2.52)); bk = bpy.context.object; bk.scale = (0.12, 0.04, 0.1)
    bpy.ops.object.transform_apply(scale=True); bk.data.materials.append(M['brass']); vcolor(bk, lambda co: (1, 1, 1)); parts.append(bk)
    for k, (x, z, tl) in enumerate([(-0.86, 2.86, 0.18), (-0.62, 2.9, -0.1), (-0.42, 2.84, 0.22)]):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -0.78, z)); e = bpy.context.object; e.scale = (0.26, 0.02, 0.18); e.rotation_euler = (0, tl, 0)
        bpy.ops.object.transform_apply(scale=True, rotation=True); e.data.materials.append(M['paper']); vcolor(e, lambda co: (1, 1, 1)); parts.append(e)
    front = [Vector(v) for v in [(-0.78, -0.52, 2.8), (-1.0, -0.2, 3.05), (-1.04, 0.25, 3.1), (-0.75, 0.535, 3.1), (0.0, 0.535, 3.55), (0.55, 0.535, 3.88), (0.75, 0.3, 4.04), (0.75, 0.0, 4.07)]]
    back = [Vector(v) for v in [(0.75, 0.0, 4.07), (0.75, -0.3, 4.04), (0.5, -0.535, 3.8), (0.0, -0.535, 3.35), (-0.45, -0.535, 2.95)]]
    for pts in (front, back):
        t = tube('strap', bez(pts, 20), 0.055, M['leather2'], 6); vcolor(t, lambda co: (1, 1, 1)); parts.append(t)
    return join(parts, 'mail_bag')


# ------------------------------------------------------------------------------------------------------------- GORILLA MASK
def gauss(d, a, w):
    return math.exp(-((d - a).length / w) ** 2)


def gorilla(M):
    C = Vector((0, 0.02, 4.72))
    o = sphere_mesh('gorilla_mask', 96, 64)
    MUZ = Vector((0, 1, -0.42)).normalized(); BROW = Vector((0, 1, 0.22)).normalized(); CREST = Vector((0, -0.25, 1)).normalized()
    EYE = [Vector((s * 0.36, 1, 0.08)).normalized() for s in (-1, 1)]
    JOWL = [Vector((s * 0.62, 0.75, -0.35)).normalized() for s in (-1, 1)]
    NOSE = Vector((0, 1, -0.12)).normalized()
    for v in o.data.vertices:
        d = v.co.normalized()
        r = 1.0
        r += 0.34 * gauss(d, MUZ, 0.5) + 0.1 * gauss(d, NOSE, 0.22)
        # the brow ridge: a horizontal bar (wide in x, narrow in z)
        bd = Vector(((d.x) / 2.2, d.y - BROW.y, (d.z - BROW.z) / 0.55)); r += 0.17 * math.exp(-(bd.length / 0.32) ** 2) * (1 if d.y > 0.3 else 0)
        r += 0.12 * gauss(d, CREST, 0.42)
        for j in JOWL: r += 0.08 * gauss(d, j, 0.35)
        for e in EYE: r -= 0.1 * gauss(d, e, 0.17)
        v.co = C + Vector((d.x * 0.97 * r, d.y * 0.93 * r, d.z * 1.0 * r))
    remove_where(o, lambda c: c.z < 4.07)
    # colour regions (vertex colour, the materials multiply): fur / rubber face / eye holes / mouth / nostrils
    def region(co):
        d = (co - C); d.x /= 0.97; d.y /= 0.93; d = d.normalized()
        face = d.y > 0.45 and -0.85 < d.z < 0.5 and abs(d.x) < 0.78 - 0.3 * max(0, d.z)
        if face:
            for e in EYE:
                if (d - e).length < 0.1: return 'eye'
            m = Vector((d.x / 1.6, d.y, d.z)) - Vector((0, MUZ.y, MUZ.z - 0.08))
            if m.length < 0.16 and d.z < MUZ.z + 0.02: return 'mouth'
            for s in (-1, 1):
                if (d - Vector((s * 0.11, 0.97, -0.17)).normalized()).length < 0.055: return 'nostril'
            return 'face'
        return 'fur'
    REG = {}
    for v in o.data.vertices: REG[v.index] = region(v.co)
    # fur: shaggy (normal displacement on the fur verts only), the face smooth rubber with a few wrinkles
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    for v in bm.verts:
        rg = REG[v.index]
        if rg == 'fur': v.co += v.normal * (0.06 * noise.fractal(v.co * 7, 0.6, 2.0, 3) + 0.025 * noise.noise(v.co * 23))
        elif rg == 'eye': v.co -= v.normal * 0.07
        elif rg == 'mouth': v.co -= v.normal * 0.09
        elif rg == 'nostril': v.co -= v.normal * 0.04
        else: v.co += v.normal * 0.012 * math.sin(v.co.z * 70) * max(0, (v.co.z - 4.85) * 4)   # forehead wrinkles
    bm.to_mesh(o.data); bm.free()
    solidify(o, 0.05)
    # materials by region: 0 fur 1 face 2 dark (eyes, nostrils) 3 mouth
    for m in (M['fur'], M['rubber'], M['hole'], M['mouth']): o.data.materials.append(m)
    me = o.data
    # after solidify the vertex order: the first N are the originals (inner shell appended) -> region by nearest original index
    N = len(REG)
    for p in me.polygons:
        regs = [REG.get(i % N, 'fur') for i in p.vertices]
        best = max(set(regs), key=regs.count)
        p.material_index = {'fur': 0, 'face': 1, 'eye': 2, 'nostril': 2, 'mouth': 3}[best]
    vcolor(o, lambda co: (lambda n: (0.8 + 0.2 * n,) * 3)(noise.noise(co * 11)))
    smooth(o)
    parts = [o]
    # teeth: two rows of blocky white teeth round the open mouth + pink gums
    def surf(d):   # the mask's surface point along a direction (approx: the same radius function)
        r = 1.0 + 0.34 * gauss(d, MUZ, 0.5) + 0.1 * gauss(d, NOSE, 0.22)
        for j in JOWL: r += 0.08 * gauss(d, j, 0.35)
        return C + Vector((d.x * 0.97 * r, d.y * 0.93 * r, d.z * r))
    for row, dz in ((0, 0.07), (1, -0.1)):
        for k in range(6):
            ax = (k - 2.5) * 0.06
            d = Vector((ax, MUZ.y, MUZ.z - 0.08 + dz)).normalized(); p = surf(d) - d * 0.05
            bpy.ops.mesh.primitive_cube_add(size=1, location=p); tt = bpy.context.object
            big = 1.35 if k in (0, 5) else 1.0
            tt.scale = (0.075, 0.06, 0.09 * big); tt.rotation_euler = (math.atan2(d.z, d.y) * -1 + 0.0, 0, 0)
            bpy.ops.object.transform_apply(scale=True, rotation=True); bev = tt.modifiers.new('b', 'BEVEL'); bev.width = 0.015; bev.segments = 2
            bpy.ops.object.modifier_apply(modifier='b'); tt.data.materials.append(M['teeth']); vcolor(tt, lambda co: (1, 1, 1)); parts.append(tt)
    # ears: small rubbery ears at the sides
    for s in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.2, segments=18, ring_count=12, location=(s * 1.0, -0.02, 4.78))
        e = bpy.context.object; e.scale = (0.35, 0.8, 1.0); bpy.ops.object.transform_apply(scale=True)
        e.data.materials.append(M['rubber']); vcolor(e, lambda co: (0.9, 0.9, 0.9)); smooth(e); parts.append(e)
    mask = join(parts, 'gorilla_mask')
    # Daniel's round glasses OVER the mask: on the face in front of the eye holes
    gp = []
    eyes = [surf(e) + e * 0.06 for e in EYE]
    for p in eyes:
        bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.026, major_segments=32, minor_segments=8, location=p)
        r = bpy.context.object; r.rotation_euler = (math.pi / 2, 0, 0); bpy.ops.object.transform_apply(rotation=True, location=True); gp.append(r)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.15, depth=0.008, vertices=32, location=p); l = bpy.context.object; l.rotation_euler = (math.pi / 2, 0, 0)
        bpy.ops.object.transform_apply(rotation=True, location=True); l.data.materials.append(M['lens']); gp.append(l)
    br = tube('bridge', bez([eyes[0] + Vector((0.15, 0, 0)), (eyes[0] + eyes[1]) / 2 + Vector((0, 0.02, 0.04)), eyes[1] - Vector((0.15, 0, 0))], 8), 0.022, None, 6); gp.append(br)
    for s, p in zip((-1, 1), eyes):
        a = p + Vector((s * 0.16, 0, 0)); tm = tube('temple', bez([a, Vector((s * 0.9, 0.55, p.z + 0.02)), Vector((s * 1.06, 0.05, 4.84))], 10), 0.02, None, 6); gp.append(tm)
    for q in gp:
        if not q.data.materials: q.data.materials.append(M['frame'])
        vcolor(q, lambda co: (1, 1, 1)); smooth(q)
    glasses = join(gp, 'gorilla_glasses')
    return mask, glasses


# ------------------------------------------------------------------------------------------------------------- SOCK / SNEAKER
def rbox(name, x0, x1, y0, y1, z0, z1, rad, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.object; o.name = name; o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new('b', 'BEVEL'); b.width = rad; b.segments = seg; b.limit_method = 'NONE'
    bpy.ops.object.modifier_apply(modifier='b'); return o


def sock(M):
    E = 0.035
    body = rbox('sock_body', -0.5 - E, 0.5 + E, -0.5 - E, 0.5 + E, 0.0, 0.52, 0.07, 2)
    # subdivide the side walls so the rib / toe shaping has verts
    bpy.context.view_layer.objects.active = body; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=2); bpy.ops.object.mode_set(mode='OBJECT')
    for v in body.data.vertices:   # the toe: the front bottom bulges forward (rounded), never below the sole
        if v.co.y > 0.3 and v.co.z < 0.34:
            k = (1 - v.co.z / 0.34) ** 0.7 * min(1, (v.co.y - 0.3) / 0.25) * (1 - (abs(v.co.x) / 0.56) ** 4)
            v.co.y += 0.12 * k
        v.co.z = max(0.0, v.co.z)
    body.data.materials.append(M['sock_main']); body.data.materials.append(M['sock_toe'])
    for p in body.data.polygons:
        c = p.center; p.material_index = 1 if (c.y > 0.45 and c.z < 0.3) or (c.y < -0.5 and c.z < 0.22) or c.z < 0.004 else 0
    cuff = rbox('sock_cuff', -0.5 - E - 0.012, 0.5 + E + 0.012, -0.5 - E - 0.012, 0.5 + E + 0.012, 0.5, 0.66, 0.06, 2)
    bpy.context.view_layer.objects.active = cuff; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=3); bpy.ops.object.mode_set(mode='OBJECT')
    for v in cuff.data.vertices:   # vertical ribs
        if 0.52 < v.co.z < 0.64:
            ang = math.atan2(v.co.y, v.co.x); n = Vector((v.co.x, v.co.y, 0)).normalized()
            v.co += n * 0.008 * math.cos((v.co.x + v.co.y) * 60)
    cuff.data.materials.append(M['sock_cuff'])
    for q in (body, cuff): vcolor(q, lambda co: (lambda n: (0.9 + 0.1 * n,) * 3)(noise.noise(co * 40)))
    o = join([body, cuff], 'sock'); return o


def sneaker(M):
    E = 0.04
    sole = rbox('sn_sole', -0.5 - E - 0.02, 0.5 + E + 0.02, -0.5 - E - 0.03, 0.5 + E + 0.16, 0.0, 0.16, 0.05, 2)
    sole.data.materials.append(M['sole'])
    up = rbox('sn_upper', -0.5 - E, 0.5 + E, -0.5 - E, 0.5 + E + 0.1, 0.12, 0.62, 0.08, 3)
    bpy.context.view_layer.objects.active = up; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=5); bpy.ops.object.mode_set(mode='OBJECT')
    for v in up.data.vertices:   # the toe box slopes down to the front
        if v.co.y > 0.2: v.co.z = 0.12 + (v.co.z - 0.12) * (1 - 0.45 * min(1, (v.co.y - 0.2) / 0.45))
    up.data.materials.append(M['canvas'])
    cap = rbox('sn_cap', -0.5 - E + 0.04, 0.5 + E - 0.04, 0.36, 0.5 + E + 0.14, 0.1, 0.3, 0.06, 2); cap.data.materials.append(M['sole'])
    parts = [sole, up, cap]
    for k in range(4):   # laces across the top front
        z = 0.5 - k * 0.06; y = 0.2 + k * 0.07
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y + 0.06, z + 0.02)); l = bpy.context.object; l.scale = (0.5, 0.035, 0.025)
        bpy.ops.object.transform_apply(scale=True); l.data.materials.append(M['lace']); parts.append(l)
    for q in parts: vcolor(q, lambda co: (1, 1, 1))
    return join(parts, 'sneaker')


def sock_pair(M):
    parts = []
    for s in (-1, 1):   # two socks folded in half, lying side by side (studs): each 0.95 long, 0.5 wide, 0.22 high
        b = rbox('ps', s * 0.3 - 0.25, s * 0.3 + 0.25, -0.5, 0.45, 0.0, 0.22, 0.09, 3)
        bpy.context.view_layer.objects.active = b; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.subdivide(number_cuts=4); bpy.ops.object.mode_set(mode='OBJECT')
        for v in b.data.vertices: v.co.z = max(0.0, v.co.z * (1 + 0.15 * math.sin(v.co.y * 6 + s)))
        b.data.materials.append(M['sock_main'])
        c = rbox('pc', s * 0.3 - 0.265, s * 0.3 + 0.265, 0.3, 0.47, 0.0, 0.24, 0.07, 2); c.data.materials.append(M['sock_cuff'])
        t = rbox('pt', s * 0.3 - 0.26, s * 0.3 + 0.26, -0.52, -0.34, 0.0, 0.225, 0.08, 2); t.data.materials.append(M['sock_toe'])
        parts += [b, c, t]
    for q in parts: vcolor(q, lambda co: (lambda n: (0.9 + 0.1 * n,) * 3)(noise.noise(co * 40)))
    return join(parts, 'sock_pair')


def main():
    reset()
    tree = head_bvh()
    M = {
        'hair': pmat('t17_hair_mia', (0.36, 0.19, 0.09), 0.85, True),
        'tie': pmat('t17_hair_tie', (0.95, 0.32, 0.58), 0.5, True),
        'beard': pmat('t17_beard_dad', (0.13, 0.095, 0.075), 0.95, True),
        'leather': pmat('t17_bag_leather', (0.42, 0.24, 0.12), 0.7, True),
        'leather2': pmat('t17_bag_leather2', (0.32, 0.18, 0.09), 0.7, True),
        'brass': pmat('t17_bag_brass', (0.8, 0.62, 0.25), 0.35, True, 0.8),
        'paper': pmat('t17_bag_paper', (0.94, 0.92, 0.86), 0.9, True),
        'fur': pmat('t17_gor_fur', (0.085, 0.078, 0.075), 1.0, True),
        'rubber': pmat('t17_gor_rubber', (0.3, 0.27, 0.27), 0.55, True),
        'hole': pmat('t17_gor_hole', (0.015, 0.012, 0.012), 1.0, True),
        'mouth': pmat('t17_gor_mouth', (0.5, 0.12, 0.15), 0.6, True),
        'teeth': pmat('t17_gor_teeth', (0.95, 0.93, 0.85), 0.4, True),
        'frame': pmat('t17_glasses_frame', (0.06, 0.06, 0.07), 0.4, True),
        'lens': pmat('t17_glasses_lens', (0.85, 0.92, 1.0), 0.1, False),
        'sock_main': pmat('t17_sock_main', (1, 1, 1), 0.95, True),
        'sock_cuff': pmat('t17_sock_cuff', (1, 1, 1), 0.95, True),
        'sock_toe': pmat('t17_sock_toe', (1, 1, 1), 0.95, True),
        'sole': pmat('t17_shoe_sole', (0.95, 0.94, 0.9), 0.7, True),
        'canvas': pmat('t17_shoe_canvas', (0.8, 0.15, 0.12), 0.85, True),
        'lace': pmat('t17_shoe_lace', (0.97, 0.97, 0.95), 0.8, True),
    }
    objs = [mia_hair(M, tree), mia_tail(M, -1), mia_tail(M, 1), dad_beard(M), mail_bag(M)]
    objs += list(gorilla(M)); objs += [sock(M), sneaker(M), sock_pair(M)]
    for o in objs:
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        print('NODE', o.name, 'tris~', len(o.data.polygons), 'min', [round(min(v[i] for v in bb), 3) for i in range(3)], 'max', [round(max(v[i] for v in bb), 3) for i in range(3)])
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_attributes=True)
    print('->', OUT)


main()
