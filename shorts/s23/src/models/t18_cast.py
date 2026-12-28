# #18 "Don't Move When The Music Stops": THE CAST's modelled parts (cast part). Run: cd s18frost && python3 src/models/t18_cast.py
# -> assets/t18_cast.glb. Every node is in the R6 avatar's own rest space (studs, Blender Z-up, the avatar FRONT = +Y: head block
# +-0.6 round (0, 0, 4.5) z 3.9 .. 5.1, torso x +-1 / y +-0.5 / z 2 .. 4; the avatar's LEFT = -X), as t17_cast.py. cast18.js
# parents each to its joint with the rest-pose transform. The t17_cast.py helpers (meta_blob, fluff, tube, rbox, ...) are reused.
#   dad_beard_half   line 6: Dad's beard with his RIGHT half shaved off (the left half kept, a ragged edge at the chin line)
#   shave_foam       line 6: shaving foam on his RIGHT cheek + jaw (white lumpy foam, conformed to the real av2_dad head)
#   frost_brows      line 34: two bushy FROST eyebrows (white-blue, icicle tips) over his brows (on the face, never over the eyes)
#   frost_beard      line 34: a frost rime over the beard (white-blue clumps on the beard's lower edge + cheeks)
#   nose_cream       line 36: a dab of vanilla soft-serve on his nose (over the moustache)
#   ice_cap          lines 35-36: the white ICE-CREAM-MAN paper cap (soda-jerk garrison cap: long front-to-back, a centre
#                    crease, a pink band + a pink cone badge), sitting on his buzz cut (z >= 5.0 on the crown)
#   news_satchel     the paperboy's canvas NEWSPAPER SATCHEL at the right back hip (rolled newspapers poking out) + the strap
#                    across the chest over the left shoulder (clear of his arms and legs)
#   sweatband        the jogger's terry HEADBAND (pink with a white stripe) round the head at the forehead (above the brows)
import bpy, bmesh, math, os
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 't17_cast.py')).read().rsplit('\nmain()', 1)[0]
exec(compile(_src, 't17_cast.py', 'exec'))
from mathutils.bvhtree import BVHTree
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'assets', 't18_cast.glb')


def head_tree(av='av2_dad'):
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets', 'rbx', av + '.glb'))
    h = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name.endswith('_Head')][0]
    dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); bm.from_object(h, dg); bm.transform(h.matrix_world)
    tree = BVHTree.FromBMesh(bm); bm.free()
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o)
    return tree


HC = Vector((0, 0, 4.5))


def on_head(tree, d, off=0.0):
    """the head surface point along direction d from the head centre (+ off outward) and its normal"""
    d = d.normalized(); far = HC + d * 3.0; hit = tree.ray_cast(far, -d)
    if hit[0] is None: return HC + d * (0.6 + off), d
    return hit[0] + hit[1] * off, hit[1]


def half_beard(M):
    o = dad_beard(M); o.name = 'dad_beard_half'; o.data.name = 'dad_beard_half'
    # his RIGHT half (+X) shaved: a slightly ragged cut line just right of the chin centre
    remove_where(o, lambda c: c.x > 0.04 + 0.05 * math.sin(c.z * 23.0))
    return o


def foam(M, tree):
    balls = []
    for k in range(26):
        u, v = noise.noise(Vector((k * 1.3, 0.2, 0.7))), noise.noise(Vector((0.4, k * 1.7, 1.1)))
        ang = 0.35 + 0.95 * (k / 25) + 0.08 * u      # from the chin (front) round to the jaw side (+X)
        z = 4.0 + 0.42 * ((k * 7) % 11) / 10 + 0.05 * v
        d = Vector((math.sin(ang), math.cos(ang), (z - 4.5) / 0.6 * 0.75))
        p, n = on_head(tree, d, 0.035)
        r = 0.085 + 0.04 * abs(noise.noise(Vector((k * 2.1, 3.3, 0.5))))
        balls.append(((p.x, p.y, p.z), r, (1.1, 1.1, 1.0)))
    o = meta_blob('shave_foam', balls, res=0.02, thresh=0.5)
    # nothing inside the head; nothing in the mouth window (left of x 0.12 at mouth height on the front)
    remove_where(o, lambda c: (abs(c.x) < 0.565 and abs(c.y) < 0.565 and 3.92 < c.z < 5.08) or (c.x < 0.14 and c.y > 0.3 and 4.12 < c.z < 4.3))
    fluff(o, 0.012, 14.0, 21); smooth(o); vcolor(o, lambda co: (lambda n: (0.94 + 0.06 * n,) * 3)(noise.noise(co * 25))); o.data.materials.append(M['foam'])
    return o


def frost_brows(M, tree):
    parts = []
    for s in (-1, 1):
        balls = []
        for k in range(9):   # a bushy arched brow (outer end lower), clumped
            u = k / 8
            x = s * (0.1 + 0.36 * u); z = 4.80 + 0.045 * math.sin(math.pi * u) - 0.03 * u
            p, n = on_head(tree, Vector((x, 0.6, z - 4.5)), 0.03)
            balls.append(((p.x, p.y, p.z), 0.055 + 0.015 * math.sin(math.pi * u), (1.5, 0.8, 0.9)))
        b = meta_blob('fb', balls, res=0.014, thresh=0.5)
        fluff(b, 0.012, 22.0, 5 + s); parts.append(b)
        for k in range(4):   # little icicles hanging off the brow (short: they stop above the eye)
            x = s * (0.16 + 0.1 * k); p, n = on_head(tree, Vector((x, 0.6, 4.78 - 4.5)), 0.05)
            bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.022, radius2=0.002, depth=0.07 + 0.015 * (k % 2), location=(p.x, p.y, p.z - 0.04))
            ic = bpy.context.object; ic.rotation_euler = (math.pi, 0, 0); bpy.ops.object.transform_apply(rotation=True); parts.append(ic)
    for q in parts:
        q.data.materials.clear(); q.data.materials.append(M['frost']); vcolor(q, lambda co: (lambda n: (0.9 + 0.1 * n, 0.95 + 0.05 * n, 1.0))(noise.noise(co * 30))); smooth(q)
    o = join(parts, 'frost_brows')
    remove_where(o, lambda c: abs(c.x) < 0.57 and abs(c.y) < 0.585 and 3.92 < c.z < 5.08)
    return o


def frost_beard(M, tree):
    balls = []
    for k in range(40):
        a = -1.25 + 2.5 * k / 39
        z = 3.9 + 0.08 * abs(math.sin(k * 1.7)) + (0.25 * abs(a) ** 2)
        d = Vector((math.sin(a), math.cos(a), (z - 4.5) / 0.6 * 0.8))
        p, n = on_head(tree, d, 0.24 - 0.1 * abs(a) / 1.25)
        balls.append(((p.x, p.y, p.z), 0.05 + 0.02 * abs(noise.noise(Vector((k * 0.9, 1, 2)))), (1.2, 1.0, 0.8)))
    o = meta_blob('frost_beard', balls, res=0.016, thresh=0.5)
    remove_where(o, lambda c: (abs(c.x) < 0.33 and c.z > 4.1 and c.y > 0.3) or (abs(c.x) < 0.57 and abs(c.y) < 0.57 and 3.92 < c.z < 5.08))
    fluff(o, 0.014, 18.0, 31); smooth(o); vcolor(o, lambda co: (0.92, 0.96, 1.0)); o.data.materials.append(M['frost'])
    return o


def nose_cream(M):
    balls = [((0.0, 0.68, 4.42), 0.075, (1.3, 0.7, 0.8)), ((0.03, 0.72, 4.45), 0.05, (1, 1, 1)), ((-0.02, 0.73, 4.5), 0.03, (1, 1, 1))]
    o = meta_blob('nose_cream', balls, res=0.01, thresh=0.5)
    remove_where(o, lambda c: c.y < 0.6)
    smooth(o); vcolor(o, lambda co: (1, 0.97, 0.88)); o.data.materials.append(M['vanilla']); return o


def ice_cap(M):
    # the soda-jerk paper cap: a long boat shape (x half-width 0.5, y half-length 0.72), the crown crease along y, pointed ends
    bm = bmesh.new(); NU, NV = 40, 14; rows = []
    for i in range(NU + 1):
        u = -1 + 2 * i / NU; row = []
        for j in range(NV + 1):
            v = -1 + 2 * j / NV
            y = 0.74 * u
            half = 0.6 * (1 - abs(u) ** 2.6) ** 0.5 + 0.02
            x = half * v
            top = 0.34 * (1 - abs(u) ** 2.2) * (1 - 0.18 * abs(v)) + 0.03
            zb = 5.0 - 0.12 * (1 - u * u) * 0 + 0.14 * abs(u) ** 2      # the rim rises toward the points (sits on the round crown)
            z = zb + top * (1 - abs(v) ** 6) - 0.05 * (1 - abs(v)) ** 8 * (1 - abs(u))   # a crease down the middle
            row.append(bm.verts.new((x, y, z)))
        rows.append(row)
    for i in range(NU):
        for j in range(NV): bm.faces.new((rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]))
    me = bpy.data.meshes.new('ice_cap'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('ice_cap', me))
    solidify(o, 0.03); smooth(o); o.data.materials.append(M['capW']); o.data.materials.append(M['pink'])
    for p in o.data.polygons:
        c = p.center; p.material_index = 1 if (c.z - (5.0 + 0.14 * (c.y / 0.74) ** 2)) < 0.07 else 0   # the pink band at the rim
    vcolor(o, lambda co: (lambda n: (0.95 + 0.05 * n,) * 3)(noise.noise(co * 18)))
    # the badge: a little pink cone + white scoop on the left side
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.06, radius2=0.0, depth=0.14, location=(-0.6, 0.12, 5.15))
    cn = bpy.context.object; cn.rotation_euler = (math.pi, 0, 0); bpy.ops.object.transform_apply(rotation=True); cn.data.materials.append(M['cone'])
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, segments=12, ring_count=8, location=(-0.6, 0.12, 5.25)); sc = bpy.context.object; sc.data.materials.append(M['pink'])
    for q in (cn, sc): vcolor(q, lambda co: (1, 1, 1)); smooth(q)
    return join([o, cn, sc], 'ice_cap')


def news_satchel(M):
    # (cast pass 2: twice the size: a real canvas paper-round bag over the back-right hip, ~half the torso wide)
    parts = []
    b = meta_blob('sat_body', [((0.5, -0.84, 2.25), 0.62, (1.0, 0.42, 0.88)), ((0.5, -0.83, 2.0), 0.56, (1.0, 0.45, 0.7))], res=0.03)
    remove_where(b, lambda c: c.y > -0.56)
    smooth(b); b.data.materials.append(M['canvas']); vcolor(b, lambda co: (lambda n: (0.86 + 0.14 * n,) * 3)(noise.noise(co * 9))); parts.append(b)
    # rolled newspapers standing up out of it (paper with a string band)
    for k, (x, tl) in enumerate([(0.1, 0.12), (0.36, -0.05), (0.62, 0.15), (0.86, -0.12)]):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.11, depth=0.75, vertices=14, location=(x, -0.86, 2.78))
        r = bpy.context.object; r.rotation_euler = (0.1 * (k % 2), tl, 0); bpy.ops.object.transform_apply(rotation=True)
        r.data.materials.append(M['paper']); vcolor(r, lambda co: (lambda n: (0.9 + 0.1 * n,) * 3)(noise.noise(co * 60))); parts.append(r)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.115, minor_radius=0.014, major_segments=16, minor_segments=6, location=(x + 0.03 * tl, -0.86, 2.9))
        s = bpy.context.object; s.data.materials.append(M['string']); vcolor(s, lambda co: (1, 1, 1)); parts.append(s)
    # the red stripe band round the bag's outer face (the paper's colour)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.5, -1.1, 2.3)); bd = bpy.context.object; bd.scale = (1.0, 0.03, 0.16)
    bpy.ops.object.transform_apply(scale=True); bd.data.materials.append(M['stripe']); vcolor(bd, lambda co: (1, 1, 1)); parts.append(bd)
    front = [Vector(v) for v in [(0.95, -0.6, 2.75), (1.02, -0.2, 3.05), (1.06, 0.25, 3.1), (0.75, 0.535, 3.1), (0.0, 0.535, 3.55), (-0.55, 0.535, 3.88), (-0.75, 0.3, 4.04), (-0.75, 0.0, 4.07)]]
    back = [Vector(v) for v in [(-0.75, 0.0, 4.07), (-0.75, -0.3, 4.04), (-0.5, -0.535, 3.8), (0.0, -0.535, 3.35), (0.2, -0.6, 2.75)]]
    for pts in (front, back):
        t = tube('strap', bez(pts, 20), 0.055, M['canvas2'], 6); vcolor(t, lambda co: (1, 1, 1)); parts.append(t)
    return join(parts, 'news_satchel')


def sweatband(M, tree):
    bm = bmesh.new(); N = 64; rings = []
    for i in range(N):
        a = 2 * math.pi * i / N; ring = []
        for z in (4.86, 4.92, 4.98, 5.04):
            p, n = on_head(tree, Vector((math.sin(a), math.cos(a), (z - 4.5) / 0.6 * 0.5)), 0.0)
            p = Vector((p.x, p.y, z)); hn = Vector((p.x, p.y, 0)).normalized()
            q = p + hn * (0.035 + 0.012 * math.sin(math.pi * (z - 4.86) / 0.18))
            ring.append(bm.verts.new(q))
        rings.append(ring)
    for i in range(N):
        A, Bq = rings[i], rings[(i + 1) % N]
        for j in range(3): bm.faces.new((A[j], Bq[j], Bq[j + 1], A[j + 1]))
    me = bpy.data.meshes.new('sweatband'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('sweatband', me))
    solidify(o, 0.02); smooth(o); o.data.materials.append(M['terry']); o.data.materials.append(M['capW'])
    for p in o.data.polygons: p.material_index = 1 if abs(p.center.z - 4.95) < 0.018 else 0
    vcolor(o, lambda co: (lambda n: (0.86 + 0.14 * n,) * 3)(noise.noise(co * 70)))
    return o


def main():
    reset()
    tree = head_tree('av2_dad')
    M = {
        'beard': pmat('t17_beard_dad', (0.13, 0.095, 0.075), 0.95, True),
        'foam': pmat('t18_shave_foam', (0.97, 0.97, 0.98), 0.6, True),
        'frost': pmat('t18_frost', (0.86, 0.93, 1.0), 0.3, True),
        'vanilla': pmat('t18_vanilla', (1.0, 0.95, 0.82), 0.5, True),
        'capW': pmat('t18_cap_white', (0.97, 0.97, 0.95), 0.8, True),
        'pink': pmat('t18_cap_pink', (0.98, 0.45, 0.62), 0.7, True),
        'cone': pmat('t18_cap_cone', (0.85, 0.6, 0.32), 0.8, True),
        'canvas': pmat('t18_sat_canvas', (0.88, 0.85, 0.76), 0.9, True),   # off-white canvas (his shorts are khaki)
        'canvas2': pmat('t18_sat_strap', (0.42, 0.36, 0.26), 0.9, True),
        'paper': pmat('t18_newspaper', (0.9, 0.89, 0.84), 0.9, True),
        'string': pmat('t18_string', (0.75, 0.2, 0.18), 0.9, True),
        'stripe': pmat('t18_sat_stripe', (0.85, 0.15, 0.14), 0.8, True),
        'terry': pmat('t18_terry', (0.98, 0.35, 0.55), 1.0, True),
    }
    objs = [half_beard(M), foam(M, tree), frost_brows(M, tree), frost_beard(M, tree), nose_cream(M), ice_cap(M), news_satchel(M), sweatband(M, tree)]
    for o in objs:
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        print('NODE', o.name, 'faces', len(o.data.polygons), 'min', [round(min(v[i] for v in bb), 3) for i in range(3)], 'max', [round(max(v[i] for v in bb), 3) for i in range(3)])
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_attributes=True)
    print('->', OUT)


main()
