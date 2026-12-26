# #19 "Never Sit Down": THE CAST's modelled parts (cast part). Run: cd s19chair && python3 src/models/t19_cast.py
# -> assets/t19_cast.glb. Every worn node is in the R6 avatar's own rest space (studs, Blender Z-up, the avatar FRONT = +Y: head
# block +-0.6 round (0, 0, 4.5) z 3.9 .. 5.1, torso x +-1 / y +-0.5 / z 2 .. 4; the avatar's LEFT = -X), as t17_cast.py /
# t18_cast.py; cast19.js parents each to its joint with the rest-pose transform. Boots: leg-box space (as t17's sneaker: the leg
# block x -0.5..0.5, y -0.5..0.5 front +Y, z 0..2, sole at 0). Props (instruments, broom, badge): their own space (studs), the
# origin + axes documented per node; cast19.js scales them (x 0.407 x the holder's scale).
#   mia_bow       Mia's BIG RED SATIN HAIR RIBBON: a bow at the top-back of her head (two puffed loops, a knot, two notched
#                 tails down the back of the hair cap), on the real av2_sophie hair cap (t17 mia_hair), clear of the pigtails
#   mia_loose     her hair LOOSE (after line 9): the chestnut cap made fuller and longer (a shoulder bob: the sides to the jaw,
#                 the back down to the nape, a few strands), no pigtails; clear of the torso (the back sheet behind y -0.62)
#   dad_ribbon    Mia's ribbon TIED ON DAD'S HEAD (line 33): a red band round the head above the brows + the bow knotted at his
#                 LEFT temple (loops front / back, below the hard hat's brim line, so the hat can go back on over it)
#   hardhat       Dad's YELLOW HARD HAT: the shell (a raised centre ridge + two side ribs), the brim + a front peak, a dark
#                 suspension band inside, a sticker; fitted outside the real av2_dad head + buzz cut (>= 0.035 everywhere)
#   workboot      ONE big brown WORK BOOT (leg-box space): a chunky lugged rubber sole, a steel-toe cap bump, leather upper to
#                 z 0.92 with a padded collar, tan laces criss-crossed through 5 eyelet pairs, a pull tab, a heel counter
#   dad_lint      CRUMBS + LINT on Dad's shirt (torso space): grey / white fluff tufts, coloured threads, bread crumbs, a coin
#   nightcap      a floppy striped NIGHTCAP (head space, a generic R6 head + hair hidden): the band round the head, the cone
#                 flopping to the back-left, a pompom; materials nc_main / nc_stripe / nc_pom (cast19 recolours per person)
#   shako         the 1925 band SHAKO: a tall red felt cylinder, a black patent visor + top rim, a gold band + gold cord loops,
#                 a brass badge, a white plume; the chin strap (head space)
#   peakcap       a peaked cap (the bus driver): a navy crown, a black visor, a silver band + badge (head space)
#   snare         a SNARE DRUM on its sling (prop space: origin = the drum centre, axis +Z up): a red shell, gold rope tension
#                 zigzag, white heads, hoops, + 2 drumsticks (separate nodes snare_stickL / R: origin = the grip end, +Y along)
#   bassdrum      a BASS DRUM (prop: origin centre, axis = X): red shell, white heads with a gold star, rope zigzag, a beater
#   trumpet       a TRUMPET (prop: origin = the valve casing centre, the bell toward +Y): bell, lead pipe, the tuning slide
#                 loop, 3 valves with finger buttons, the mouthpiece at -Y
#   tuba          a TUBA (prop: origin = the valve section, held at the chest: the bell UP (+Z) over the left shoulder)
#   badge         the CHAIR FLIPPER badge (prop / worn: origin = the badge centre, the face toward +Y): a round button, a gold
#                 rim, a ribbon rosette behind; the face material t19_badge_face has UVs 0..1 (cast19 maps the PIL texture)
#   broom         Grandma's BROOM (prop: origin = the handle top, the bristles toward -Z): a wooden handle, a red binding, straw
import bpy, bmesh, math, os
from mathutils import Vector, noise, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 't17_cast.py')).read().rsplit('\nmain()', 1)[0]
exec(compile(_src, 't17_cast.py', 'exec'))
from mathutils.bvhtree import BVHTree
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'assets', 't19_cast.glb')


def tree_of(av, acc=False):
    """BVH of the avatar's head (+ its hair / hat accessories if acc), avatar rest space"""
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets', 'rbx', av + '.glb'))
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and (o.name.endswith('_Head') or (acc and any(k in o.name for k in acc)))]
    bm = bmesh.new(); dg = bpy.context.evaluated_depsgraph_get()
    for o in obs:
        b2 = bmesh.new(); b2.from_object(o, dg); b2.transform(o.matrix_world); me = bpy.data.meshes.new('tmp'); b2.to_mesh(me); b2.free(); bm.from_mesh(me)
    tree = BVHTree.FromBMesh(bm); bm.free()
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o)
    return tree


def hdist(tree, c, d):
    far = c + d * 4.0; hit = tree.ray_cast(far, -d)
    return (hit[0] - c).length if hit[0] is not None else 0.0


def shell_on(tree, name, C, shape, keep, gap, seg=72, rings=48, th=0.05):
    """a sphere round C pushed out to max(shape(d), the head surface + gap), cut by keep(co, d)"""
    o = sphere_mesh(name, seg, rings)
    for v in o.data.vertices:
        d = v.co.normalized(); r = max(shape(d), hdist(tree, C, d) + gap); v.co = C + d * r
    remove_where(o, lambda c: not keep(c, (c - C).normalized()))
    if th: solidify(o, th)
    smooth(o); return o


def obj_from_bm(bm, name):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return link(bpy.data.objects.new(name, me))


def cyl(name, r, h, loc, rot=(0, 0, 0), verts=32, m=None, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=verts, location=loc, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, vertices=verts, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if m: o.data.materials.append(m)
    return o


def torus(name, R, r, loc, rot=(0, 0, 0), m=None, seg=32, mseg=10):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=mseg, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if m: o.data.materials.append(m)
    smooth(o); return o


def ball(name, r, loc, m=None, sc=(1, 1, 1), seg=20):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2, location=loc)
    o = bpy.context.object; o.name = name; o.scale = sc; bpy.ops.object.transform_apply(location=True, scale=True)
    if m: o.data.materials.append(m)
    smooth(o); return o


def white(o): vcolor(o, lambda co: (1, 1, 1)); return o


def grain(o, f=40, a=0.1): vcolor(o, lambda co: (lambda n: (1 - a + a * n,) * 3)(noise.noise(co * f))); return o


def bevel(o, w, seg=2):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'NONE'
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='b'); return o


# ------------------------------------------------------------------------------------------------------------- THE BOW
def bow(M, name, C, X, Y, Z, s=1.0, tails=True, tail_down=None):
    """a satin bow centred at C. X = the bow's width axis (the loops go +-X), Z = its 'out' normal (the face we see), Y = up in
    the bow's plane. s scales. Two puffed loops (closed tubes along a teardrop), a knot, two notched tails."""
    X, Y, Z = X.normalized(), Y.normalized(), Z.normalized()
    parts = []
    W = lambda a, b, c: C + (X * a + Y * b + Z * c) * s
    for side in (-1, 1):
        # a loop: a flattened ribbon tube along a teardrop from the knot out and back (the ribbon is 0.2 wide, 0.05 thick)
        pts = []
        N = 40
        for i in range(N + 1):
            u = 2 * math.pi * i / N
            # teardrop in the (X, Y) plane: pointed at the knot, round at the far end
            r = 0.5 * (1 - math.cos(u)) / 2 + 0.02
            a = side * (0.06 + r * 0.98)
            b = 0.24 * math.sin(u) * (0.4 + 0.6 * (1 - math.cos(u)) / 2) + 0.03 * (1 - math.cos(u))
            c = 0.07 * math.sin(u / 2) ** 2
            pts.append(W(a, b, c))
        bm = bmesh.new(); rings = []
        for i, p in enumerate(pts[:-1]):
            p0, p1 = pts[max(i - 1, 0)], pts[i + 1]; tng = (p1 - p0).normalized()
            nrm = Z.copy(); side_v = tng.cross(nrm).normalized()
            w = 0.13 * s * (0.55 + 0.45 * math.sin(math.pi * i / (N - 1)) ** 0.5); t = 0.035 * s
            puff = 0.06 * s * math.sin(math.pi * i / (N - 1))
            ring = []
            for j in range(8):
                ang = 2 * math.pi * j / 8
                ring.append(bm.verts.new(p + side_v * math.cos(ang) * w + nrm * (math.sin(ang) * t + puff * (0.6 + 0.4 * math.sin(ang)))))
            rings.append(ring)
        for A, Bq in zip(rings, rings[1:] + [rings[0]]):
            for j in range(8): k = (j + 1) % 8; bm.faces.new((A[j], A[k], Bq[k], Bq[j]))
        lo = obj_from_bm(bm, 'loop'); smooth(lo); lo.data.materials.append(M['satin']); parts.append(lo)
        if tails:
            # a tail: a ribbon strip hanging from the knot, down and out, a V notch at the end
            td = tail_down or (lambda q: q)
            bm = bmesh.new(); L = 14; prev = None
            for i in range(L + 1):
                u = i / L; a = side * (0.05 + 0.2 * u); b = -0.06 - 0.62 * u; c = -0.02 - 0.05 * math.sin(math.pi * u)
                p = td(W(a, b, c)); w = 0.11 * s * (1 + 0.15 * u)
                ax = (X * math.cos(side * 0.35) + Y * math.sin(side * 0.35) * 0.0).normalized()
                notch = 0.12 * s if i == L else 0
                row = [bm.verts.new(p - ax * w + Y * 0), bm.verts.new(p + Y * notch * 1.0), bm.verts.new(p + ax * w)]
                if prev:
                    bm.faces.new((prev[0], prev[1], row[1], row[0])); bm.faces.new((prev[1], prev[2], row[2], row[1]))
                prev = row
            ta = obj_from_bm(bm, 'tail'); solidify(ta, 0.03 * s); smooth(ta); ta.data.materials.append(M['satin']); parts.append(ta)
    kn = ball('knot', 0.12 * s, C + Z * 0.04 * s, M['satin2'], (1.0, 0.85, 0.75))
    parts.append(kn)
    for q in parts: vcolor(q, lambda co: (lambda n: (0.86 + 0.14 * n,) * 3)(noise.noise(co * 9)))
    return join(parts, name)


def mia_bow(M):
    # the crown-back of Mia's hair cap: C = (0, -0.03, 4.55) + dir * ~0.84; the bow faces back-up
    d = Vector((0, -0.62, 0.78)).normalized(); C = Vector((0, -0.03, 4.55)) + d * 0.86
    Z = d; X = Vector((1, 0, 0)); Y = Z.cross(X).normalized() * -1
    if Y.z < 0: Y = -Y
    # the tails follow the cap down the back (pushed out so they lie on the hair, never inside the head)
    def td(q):
        r = (q - Vector((0, -0.03, 4.55)))
        if r.length < 0.86: q = Vector((0, -0.03, 4.55)) + r.normalized() * 0.86
        return q
    return bow(M, 'mia_bow', C, X, Y, Z, 1.15, True, td)


def mia_loose(M, tree):
    C = Vector((0, -0.03, 4.55))
    def shape(d):
        # fuller than the t17 cap: puffed crown, wide at the sides (a bob), long at the back
        return 0.8 + 0.05 * max(0, d.z) + 0.08 * max(0, -d.y) * (1 - abs(d.z)) + 0.07 * abs(d.x) * (1 - max(0, d.z))
    def keep(c, d):
        az = math.atan2(d.x, d.y); a = abs(az) / math.pi
        if a < 0.28:
            fr = 4.93 - 0.075 * max(0, math.cos(d.x * 13.0)) ** 2 * (1 - a / 0.28)
            hl = fr + (4.12 - fr) * (a / 0.28) ** 2.0
        else: hl = 4.12 + (3.93 - 4.12) * ((a - 0.28) / 0.72) ** 0.8
        return c.z >= hl
    o = shell_on(tree, 'mia_loose', C, shape, keep, 0.085, th=0.055)
    # the bob's ends flick a little outward + strands
    for v in o.data.vertices:
        if v.co.z < 4.3:
            k = (4.3 - v.co.z) / 0.37; out = Vector((v.co.x, v.co.y + 0.03, 0)).normalized()
            v.co += out * 0.05 * k
    fluff(o, 0.022, 7.0, 9)
    # nothing inside the torso (x +-1, y +-0.5, z <= 4.02): push any vertex there back out behind / beside it
    for v in o.data.vertices:
        if v.co.z < 4.04 and abs(v.co.y) < 0.6 and abs(v.co.x) < 1.04: v.co.y = min(v.co.y, -0.64)
    smooth(o); vcolor(o, hair_col((1, 1, 1), 21)); o.data.materials.append(M['hair'])
    return o


def dad_ribbon(M, tree):
    C = Vector((0, 0, 4.5)); bm = bmesh.new(); N = 72; rings = []
    for i in range(N):
        a = 2 * math.pi * i / N; ring = []
        for z in (4.84, 4.9, 4.96, 5.02):
            d = Vector((math.sin(a), math.cos(a), (z - 4.5) / 0.6 * 0.55)).normalized(); r = hdist(tree, C, d)
            p = C + d * r; p = Vector((p.x, p.y, z)); hn = Vector((p.x, p.y, 0)).normalized()
            ring.append(bm.verts.new(p + hn * (0.03 + 0.012 * math.sin(math.pi * (z - 4.84) / 0.18))))
        rings.append(ring)
    for i in range(N):
        A, Bq = rings[i], rings[(i + 1) % N]
        for j in range(3): bm.faces.new((A[j], Bq[j], Bq[j + 1], A[j + 1]))
    band = obj_from_bm(bm, 'band'); solidify(band, 0.02); smooth(band); band.data.materials.append(M['satin'])
    vcolor(band, lambda co: (lambda n: (0.86 + 0.14 * n,) * 3)(noise.noise(co * 9)))
    # the bow at his LEFT temple (-X): its face looks out to the left, the loops front / back along Y (below z 5.02)
    rl = hdist(tree, C, Vector((-1, 0, 0.35)).normalized())
    Cb = Vector((-(rl * 0.94 + 0.08), 0.04, 4.86))
    b = bow(M, 'bowD', Cb, Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((-1, 0, 0)), 0.92, True)
    for v in b.data.vertices:   # the loops never above the brim line (the hat goes back on over it) nor into the head
        if v.co.z > 5.0: v.co.z = 5.0 + (v.co.z - 5.0) * 0.3
        if v.co.x > -0.66: v.co.x = -0.66
    return join([band, b], 'dad_ribbon')


def hardhat(M, tree):
    # (review 2) a real CONSTRUCTION hard hat: the old shell was a low, flat dome with a wide all-round brim, so on Dad it read as a
    # straw sun hat / a pie crust. Now: a TALL smooth glossy dome (taller than wide), one raised centre ridge front-to-back, a NARROW
    # rim all round and the short front PEAK, the dark suspension band under the rim, the sticker.
    C = Vector((0, 0.03, 4.72))
    A, Bf, Cz = 0.78, 0.84, 0.98
    def shape(d):
        return 1.0 / math.sqrt((d.x / A) ** 2 + (d.y / Bf) ** 2 + (d.z / Cz) ** 2)
    RIM = 4.98
    need = 1.0
    for i in range(400):
        a = 2 * math.pi * (i % 40) / 40; e = math.asin(-0.35 + 1.35 * (i // 40) / 9.0 * 0.99)
        d = Vector((math.cos(e) * math.sin(a), math.cos(e) * math.cos(a), math.sin(e)))
        if (C + d * shape(d)).z < RIM: continue
        need = max(need, (hdist(tree, C, d) + 0.04) / shape(d))
    print('HARDHAT scale', round(need, 3))
    sh0 = shape; shape = lambda d: sh0(d) * need
    o = sphere_mesh('hh_shell', 128, 80)
    for v in o.data.vertices:
        d = v.co.normalized(); r = shape(d)
        q = C + d * r
        if q.z > RIM + 0.05:   # the centre ridge (smooth, front to back over the crown) + two low side ribs
            k = min(1.0, (q.z - RIM - 0.05) / 0.25)
            r += k * (0.05 * math.exp(-((q.x) / 0.075) ** 2) + 0.022 * math.exp(-((abs(q.x) - 0.34) / 0.05) ** 2))
        v.co = C + d * r
    remove_where(o, lambda c: c.z < RIM)
    solidify(o, 0.06); smooth(o); o.data.materials.append(M['hhY'])
    # the rim: a narrow lip all round + the front peak (+Y = the avatar front), tipped a little down
    bm = bmesh.new(); N = 128; inner, outer = [], []
    for i in range(N):
        a = 2 * math.pi * i / N; d = Vector((math.sin(a), math.cos(a), 0))
        lo, hi = 0.2, 2.0
        for _ in range(30):
            m = (lo + hi) / 2; q = C + Vector((d.x * m, d.y * m, RIM - C.z)); dd = (q - C).normalized()
            if (q - C).length < shape(dd): lo = m
            else: hi = m
        r0 = lo - 0.02
        fr = max(0.0, math.cos(a)) ** 2
        r1 = r0 + 0.06 + 0.3 * fr
        drop = 0.07 * fr
        inner.append(bm.verts.new(C + d * r0 + Vector((0, 0, RIM - C.z + 0.005))))
        outer.append(bm.verts.new(C + d * r1 + Vector((0, 0, RIM - C.z + 0.005 - drop))))
    for i in range(N):
        j = (i + 1) % N; bm.faces.new((inner[i], inner[j], outer[j], outer[i]))
    br = obj_from_bm(bm, 'hh_brim'); solidify(br, 0.045); smooth(br); br.data.materials.append(M['hhY'])
    band = torus('hh_band', 0.66, 0.035, (0, 0, 0), m=M['hhK'], seg=48, mseg=8)
    band.scale = (1.0, 1.04, 0.7); bpy.ops.object.transform_apply(scale=True); band.location = (0, 0.02, RIM + 0.01); bpy.ops.object.transform_apply(location=True)
    sd = Vector((-0.86, 0.15, 0.55)).normalized(); sp = C + sd * (shape(sd) + 0.01)
    st = rbox('hh_sticker', -0.012, 0.012, -0.08, 0.08, -0.08, 0.08, 0.01, 1); st.location = sp; st.rotation_euler = (0, -math.atan2(sd.z, -sd.x), 0)
    bpy.ops.object.transform_apply(location=True, rotation=True); st.data.materials.append(M['hhG'])
    parts = [o, br, band, st]
    for q in parts: grain(q, 30, 0.04)
    return join(parts, 'hardhat')


def workboot(M):
    E = 0.05
    sole = rbox('wb_sole', -0.5 - E - 0.04, 0.5 + E + 0.04, -0.5 - E - 0.05, 0.5 + E + 0.2, 0.0, 0.2, 0.05, 2)
    bpy.context.view_layer.objects.active = sole; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=6); bpy.ops.object.mode_set(mode='OBJECT')
    for v in sole.data.vertices:   # lugs: notches round the side walls
        if 0.02 < v.co.z < 0.14 and (abs(v.co.x) > 0.55 or v.co.y > 0.72 or v.co.y < -0.56):
            n = Vector((v.co.x, v.co.y - 0.1, 0)).normalized()
            if math.cos((v.co.x + v.co.y) * 26) > 0.2: v.co -= n * 0.03
    sole.data.materials.append(M['lug'])
    welt = rbox('wb_welt', -0.5 - E - 0.03, 0.5 + E + 0.03, -0.5 - E - 0.04, 0.5 + E + 0.17, 0.18, 0.26, 0.03, 1); welt.data.materials.append(M['welt'])
    up = rbox('wb_upper', -0.5 - E, 0.5 + E, -0.5 - E, 0.5 + E + 0.12, 0.2, 0.92, 0.1, 3)
    bpy.context.view_layer.objects.active = up; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=6); bpy.ops.object.mode_set(mode='OBJECT')
    for v in up.data.vertices:
        if v.co.y > 0.25: v.co.z = 0.2 + (v.co.z - 0.2) * (1 - 0.5 * min(1, (v.co.y - 0.25) / 0.42))   # the toe box slopes down
        if v.co.y > 0.45 and v.co.z < 0.45: v.co.y += 0.03 * math.sin(math.pi * min(1, (v.co.z - 0.2) / 0.25))   # the steel toe bump
    up.data.materials.append(M['boot'])
    collar = rbox('wb_collar', -0.5 - E - 0.03, 0.5 + E + 0.03, -0.5 - E - 0.03, 0.5 + E + 0.03, 0.84, 1.0, 0.07, 3); collar.data.materials.append(M['boot2'])
    heel = rbox('wb_heel', -0.42, 0.42, -0.5 - E - 0.03, -0.4, 0.22, 0.6, 0.04, 2); heel.data.materials.append(M['boot2'])
    tab = rbox('wb_tab', -0.12, 0.12, -0.5 - E - 0.06, -0.5 - E, 0.86, 1.12, 0.03, 1); tab.data.materials.append(M['boot2'])
    parts = [sole, welt, up, collar, heel, tab]
    # the tongue (darker, a little proud at the front between the lace rows)
    tg = rbox('wb_tongue', -0.22, 0.22, 0.5, 0.5 + E + 0.04, 0.42, 1.02, 0.04, 2); tg.data.materials.append(M['boot2']); parts.append(tg)
    # laces: 5 eyelet pairs, criss-crossing
    ys = lambda z: 0.5 + E + 0.02 + (0.12 * max(0, (0.6 - z) / 0.4))
    for k in range(5):
        z = 0.88 - k * 0.1; y = ys(z) + 0.01
        for sx in (-1, 1):
            e = torus('eye', 0.03, 0.012, (sx * 0.27, y + 0.005, z), (math.pi / 2, 0, 0), M['brass'], 12, 6); parts.append(e)
        if k < 4:
            z2 = z - 0.1; y2 = ys(z2) + 0.02
            for sx in (-1, 1):
                l = tube('lace', [Vector((sx * 0.27, y + 0.02, z)), Vector((0, (y + y2) / 2 + 0.03, (z + z2) / 2)), Vector((-sx * 0.27, y2 + 0.02, z2))], 0.022, M['lace'], 6); parts.append(l)
    # the bow of the laces on top
    for sx in (-1, 1):
        l = tube('lbow', bez([Vector((0, ys(0.9) + 0.03, 0.92)), Vector((sx * 0.14, ys(0.9) + 0.1, 0.98)), Vector((sx * 0.2, ys(0.9) + 0.06, 0.9)), Vector((0, ys(0.9) + 0.03, 0.92))], 10), 0.02, M['lace'], 6); parts.append(l)
    for q in parts: grain(q, 22, 0.14)
    return join(parts, 'workboot')


def dad_lint(M):
    parts = []
    rnd = lambda k, s: (noise.noise(Vector((k * 1.37 + s, k * 0.71, s * 2.1))) + 1) / 2
    for k in range(34):
        side = k % 4   # 0 front, 1 back, 2 top (shoulders), 3 sides
        u, v = rnd(k, 1), rnd(k, 2)
        if side == 0: p = Vector((-0.9 + 1.8 * u, 0.53, 2.2 + 1.7 * v))
        elif side == 1: p = Vector((-0.9 + 1.8 * u, -0.53, 2.2 + 1.7 * v))
        elif side == 2: p = Vector((-0.95 + 1.9 * u, -0.4 + 0.8 * v, 4.03))
        else: p = Vector(((1 if k % 8 == 3 else -1) * 1.03, -0.4 + 0.8 * u, 2.3 + 1.5 * v))
        kind = k % 3
        if kind == 0:   # lint fluff: a little tuft of blobs
            o = meta_blob('lint', [((p.x, p.y, p.z), 0.07, (1, 1, 1)), ((p.x + 0.05, p.y, p.z + 0.03), 0.05, (1, 1, 1))], res=0.02)
            fluff(o, 0.012, 30, k); o.data.materials.append(M['lint'])
            g = 0.7 + 0.3 * rnd(k, 5); vcolor(o, lambda co, g=g: (g, g, g * 1.02))
        elif kind == 1:   # a crumb: a little lumpy tan cube
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.045 + 0.02 * rnd(k, 7), location=p); o = bpy.context.object
            o.scale = (1.2, 0.9, 0.8); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(M['crumb']); grain(o, 60, 0.3)
        else:           # a coloured thread
            a = 6.28 * rnd(k, 9); q = p + Vector((math.cos(a) * 0.16, 0, math.sin(a) * 0.16))
            if side == 2: q = p + Vector((math.cos(a) * 0.16, math.sin(a) * 0.16, 0))
            if side == 3: q = p + Vector((0, math.cos(a) * 0.16, math.sin(a) * 0.16))
            o = tube('thread', bez([p, (p + q) / 2 + Vector((0.03, 0.0, 0.03)), q], 8), 0.011, M['thread'], 5)
            c = [(0.9, 0.3, 0.3), (0.3, 0.5, 0.95), (0.95, 0.85, 0.3)][k % 3]; vcolor(o, lambda co, c=c: c)
        parts.append(o)
    coin = cyl('coin', 0.09, 0.02, (0.55, 0.54, 3.2), (math.pi / 2, 0.3, 0), 18, M['brass']); white(coin); parts.append(coin)
    return join(parts, 'dad_lint')


def nightcap(M, tree):
    C = Vector((0, 0, 4.55))
    def shape(d): return 0.74 + 0.04 * max(0, d.z)
    def keep(c, d):
        az = math.atan2(d.x, d.y); a = abs(az) / math.pi
        return c.z >= 4.86 - 0.32 * a ** 1.5
    cap = shell_on(tree, 'nc_cap', C, shape, keep, 0.09, 64, 40, th=0.05)
    cap.data.materials.append(M['ncMain']); cap.data.materials.append(M['ncStripe'])
    for p in cap.data.polygons: p.material_index = 1 if math.sin(p.center.z * 22) > 0.55 else 0
    # the band (cuff) round the bottom edge
    bm = bmesh.new(); N = 64; rings = []
    for i in range(N):
        a = 2 * math.pi * i / N; aa = abs(math.atan2(math.sin(a), math.cos(a))) / math.pi
        z0 = 4.86 - 0.32 * aa ** 1.5; ring = []
        for dz in (-0.02, 0.06, 0.14):
            d = Vector((math.sin(a), math.cos(a), (z0 + dz - C.z) / 0.74)).normalized(); r = max(shape(d), hdist(tree, C, d) + 0.09) + 0.05
            ring.append(bm.verts.new(C + d * r))
        rings.append(ring)
    for i in range(N):
        A, Bq = rings[i], rings[(i + 1) % N]
        for j in range(2): bm.faces.new((A[j], Bq[j], Bq[j + 1], A[j + 1]))
    cuff = obj_from_bm(bm, 'nc_cuff'); solidify(cuff, 0.05); smooth(cuff); cuff.data.materials.append(M['ncPom'])
    # the floppy cone: from the crown, up then flopping down to the back-left, tapering to a point
    P = [Vector((0, -0.05, 5.15)), Vector((-0.1, -0.2, 5.5)), Vector((-0.35, -0.45, 5.62)), Vector((-0.62, -0.68, 5.42)), Vector((-0.78, -0.82, 5.1))]
    pts = bez(P, 30)
    cone = tube('nc_cone', pts, 0.4, M['ncMain'], 20, lambda u: 0.5 * (1 - u) ** 1.1 + 0.05)
    cone.data.materials.append(M['ncStripe'])
    for p in cone.data.polygons:
        i = min(range(len(pts)), key=lambda k: (pts[k] - p.center).length); p.material_index = 1 if (i // 4) % 2 else 0
    pom = ball('nc_pom', 0.13, pts[-1] + Vector((-0.02, -0.02, -0.08)), M['ncPom'], seg=16); fluff(pom, 0.03, 18, 4)
    parts = [cap, cuff, cone, pom]
    for q in parts: grain(q, 30, 0.1)
    return join(parts, 'nightcap')


def shako(M, tree):
    C = Vector((0, 0, 4.55))
    # the felt body: a slightly tapered cylinder (wider at the top), sitting on the head from z 4.9
    r_head = max(hdist(tree, C, Vector((math.sin(a), math.cos(a), 0.6)).normalized()) for a in [i * 0.3 for i in range(21)])
    R0 = 0.72; body = cyl('sh_body', R0, 0.95, (0, 0, 5.36), verts=48, m=M['shRed'], r2=R0 * 1.08)
    top = cyl('sh_top', R0 * 1.1, 0.06, (0, 0, 5.85), verts=48, m=M['shBlack'])
    band = cyl('sh_band', R0 * 1.02, 0.14, (0, 0, 4.98), verts=48, m=M['shBlack'])
    gold = cyl('sh_gold', R0 * 1.035, 0.07, (0, 0, 5.12), verts=48, m=M['gold'])
    gold2 = cyl('sh_gold2', R0 * 1.085, 0.05, (0, 0, 5.76), verts=48, m=M['gold'])
    # the visor: a curved patent-black peak to the front
    bm = bmesh.new(); N = 24; row0, row1 = [], []
    for i in range(N + 1):
        a = -1.1 + 2.2 * i / N; d = Vector((math.sin(a), math.cos(a), 0))
        row0.append(bm.verts.new(Vector((0, 0, 4.93)) + d * R0 * 0.98)); row1.append(bm.verts.new(Vector((0, 0, 4.86)) + d * (R0 + 0.32 * math.cos(a * 1.2))))
    for i in range(N): bm.faces.new((row0[i], row0[i + 1], row1[i + 1], row1[i]))
    vis = obj_from_bm(bm, 'sh_visor'); solidify(vis, 0.035); smooth(vis); vis.data.materials.append(M['shBlack'])
    # the brass badge (a sunburst disc) + the plume (a white feather pompom on a stem)
    badge = cyl('sh_badge', 0.17, 0.04, (0, R0 * 1.05 + 0.02, 5.42), (math.pi / 2 - 0.04, 0, 0), 16, M['gold'])
    star = []
    for k in range(8):
        a = k * math.pi / 4; s = cyl('ray', 0.03, 0.26, (math.sin(a) * 0.14, R0 * 1.05 + 0.035, 5.42 + math.cos(a) * 0.14), (math.pi / 2, 0, 0), 6, M['gold'])
        star.append(s)
    stem = cyl('sh_stem', 0.03, 0.22, (0, R0 * 0.85, 5.95), verts=8, m=M['gold'])
    plume = meta_blob('sh_plume', [((0, R0 * 0.85, 6.25), 0.22, (0.75, 0.75, 1.4)), ((0, R0 * 0.88, 6.48), 0.16, (0.7, 0.7, 1.2))], res=0.03)
    fluff(plume, 0.04, 14, 3); plume.data.materials.append(M['plume'])
    # the gold cord loops across the front + the chin strap (round under the chin, from the band at the ears)
    cord = tube('sh_cord', bez([Vector((-0.7, 0.25, 5.2)), Vector((-0.4, 0.78, 5.0)), Vector((0, 0.82, 4.98)), Vector((0.4, 0.78, 5.0)), Vector((0.7, 0.25, 5.2))], 20), 0.025, M['gold'], 6)
    rr = hdist(tree, C, Vector((1, 0, -0.6)).normalized())
    chin = tube('sh_chin', bez([Vector((-0.72, 0.0, 4.95)), Vector((-0.7, 0.12, 4.35)), Vector((-0.4, 0.55, 3.95)), Vector((0, 0.66, 3.9)), Vector((0.4, 0.55, 3.95)), Vector((0.7, 0.12, 4.35)), Vector((0.72, 0.0, 4.95))], 30), 0.022, M['shBlack'], 6)
    # (the strap rides on the jaw: pushed outside the head surface)
    for v in chin.data.vertices:
        d = (v.co - C); r = hdist(tree, C, d.normalized())
        if d.length < r + 0.03: v.co = C + d.normalized() * (r + 0.03)
    parts = [body, top, band, gold, gold2, vis, badge, *star, stem, plume, cord, chin]
    for q in parts: grain(q, 40, 0.08)
    return join(parts, 'shako')


def peakcap(M, tree):
    C = Vector((0, 0, 4.55))
    def shape(d): return 0.7 + 0.12 * max(0, d.z) ** 2
    def keep(c, d): return c.z >= 4.92
    crown = shell_on(tree, 'pc_crown', C, shape, keep, 0.06, 64, 40, th=0.05)
    for v in crown.data.vertices:   # the flat-ish wide top (a driver's cap)
        if v.co.z > 5.2: v.co.z = 5.2 + (v.co.z - 5.2) * 0.45; v.co.x *= 1.06; v.co.y *= 1.06
    crown.data.materials.append(M['navy'])
    band = torus('pc_band', 0.71, 0.05, (0, 0, 0), m=M['silver'], seg=48, mseg=8); band.scale = (1, 1.03, 1.2); bpy.ops.object.transform_apply(scale=True); band.location = (0, 0, 4.98); bpy.ops.object.transform_apply(location=True)
    bm = bmesh.new(); N = 20; r0, r1 = [], []
    for i in range(N + 1):
        a = -1.0 + 2.0 * i / N; d = Vector((math.sin(a), math.cos(a), 0))
        r0.append(bm.verts.new(Vector((0, 0, 4.95)) + d * 0.7)); r1.append(bm.verts.new(Vector((0, 0, 4.86)) + d * (0.7 + 0.3 * math.cos(a * 1.3))))
    for i in range(N): bm.faces.new((r0[i], r0[i + 1], r1[i + 1], r1[i]))
    vis = obj_from_bm(bm, 'pc_visor'); solidify(vis, 0.035); smooth(vis); vis.data.materials.append(M['shBlack'])
    bd = cyl('pc_badge', 0.11, 0.03, (0, 0.78, 5.12), (math.pi / 2 - 0.1, 0, 0), 14, M['silver'])
    parts = [crown, band, vis, bd]
    for q in parts: grain(q, 40, 0.08)
    return join(parts, 'peakcap')


# ------------------------------------------------------------------------------------------------------------- INSTRUMENTS
def zigzag(name, R, z0, z1, n, m, r=0.02, axis='Z'):
    pts = []
    for i in range(2 * n + 1):
        a = 2 * math.pi * i / (2 * n); z = z0 if i % 2 == 0 else z1
        pts.append(Vector((math.cos(a) * R, math.sin(a) * R, z)))
    o = tube(name, pts, r, m, 6)
    if axis == 'X': o.rotation_euler = (0, math.pi / 2, 0); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(rotation=True)
    return o


def snare(M):
    R, H = 0.62, 0.5
    shell = cyl('sn_shell', R, H, (0, 0, 0), verts=48, m=M['drumRed'])
    hoops = [torus('hoop', R + 0.015, 0.035, (0, 0, z), m=M['gold'], seg=48, mseg=8) for z in (-H / 2, H / 2)]
    head = cyl('sn_head', R - 0.01, 0.012, (0, 0, H / 2 + 0.01), verts=48, m=M['drumHead'])
    head2 = cyl('sn_head2', R - 0.01, 0.012, (0, 0, -H / 2 - 0.01), verts=48, m=M['drumHead'])
    zz = zigzag('sn_rope', R + 0.03, -H / 2 + 0.04, H / 2 - 0.04, 9, M['rope'], 0.02)
    lugs = [rbox('lug', -0.03, 0.03, -0.03, 0.03, -0.06, 0.06, 0.01, 1) for _ in range(9)]
    for k, l in enumerate(lugs):
        a = 2 * math.pi * k / 9; l.location = (math.cos(a) * (R + 0.03), math.sin(a) * (R + 0.03), H / 2 - 0.04); bpy.ops.object.select_all(action='DESELECT'); l.select_set(True)
        bpy.context.view_layer.objects.active = l; bpy.ops.object.transform_apply(location=True); l.data.materials.append(M['gold'])
    parts = [shell, *hoops, head, head2, zz, *lugs]
    for q in parts: grain(q, 30, 0.08)
    sn = join(parts, 'snare')
    sticks = []
    for nm in ('snare_stickL', 'snare_stickR'):
        s = cyl(nm, 0.035, 1.25, (0, 0.625, 0), (math.pi / 2, 0, 0), 10, M['wood'], r2=0.022)
        tip = ball('tip', 0.04, (0, 1.26, 0), M['wood'], seg=10); s = join([s, tip], nm); grain(s, 30, 0.12); sticks.append(s)
    return [sn, *sticks]


def bassdrum(M):
    R, D = 1.05, 0.7
    shell = cyl('bd_shell', R, D, (0, 0, 0), (0, math.pi / 2, 0), 64, M['drumRed'])
    hoops = [torus('hoop', R + 0.02, 0.05, (x, 0, 0), (0, math.pi / 2, 0), M['wood2'], 64, 8) for x in (-D / 2, D / 2)]
    heads = [cyl('bd_head', R - 0.01, 0.012, (x, 0, 0), (0, math.pi / 2, 0), 64, M['drumHead']) for x in (-D / 2 - 0.012, D / 2 + 0.012)]
    zz = zigzag('bd_rope', R + 0.035, -D / 2 + 0.05, D / 2 - 0.05, 12, M['rope'], 0.025, axis='X')
    # a gold star painted on the front head (+X)
    star = []
    for k in range(5):
        a = k * 2 * math.pi / 5; s = cyl('st', 0.09, 0.9, (D / 2 + 0.03, math.sin(a) * 0.3, math.cos(a) * 0.3), (a, 0, 0), 3, M['gold'], r2=0.0)
        bpy.ops.object.select_all(action='DESELECT'); s.select_set(True); bpy.context.view_layer.objects.active = s
        s.scale = (0.1, 1, 1); bpy.ops.object.transform_apply(scale=True); star.append(s)
    parts = [shell, *hoops, *heads, zz, *star]
    for q in parts: grain(q, 24, 0.08)
    bd = join(parts, 'bassdrum')
    beat = cyl('bd_beaterS', 0.04, 1.3, (0, 0.65, 0), (math.pi / 2, 0, 0), 10, M['wood'])
    hd = ball('bh', 0.16, (0, 1.32, 0), M['drumHead'], seg=14); be = join([beat, hd], 'bassdrum_beater'); grain(be, 30, 0.1)
    return [bd, be]


def trumpet(M):
    parts = []
    # the valve casings: 3 upright cylinders at the origin, buttons on top
    for k in range(3):
        x = (k - 1) * 0.13
        parts.append(cyl('valve', 0.06, 0.42, (x, 0, 0), verts=16, m=M['gold']))
        parts.append(cyl('cap', 0.07, 0.04, (x, 0, 0.23), verts=16, m=M['gold']))
        parts.append(cyl('stem', 0.02, 0.12, (x, 0, 0.3), verts=8, m=M['gold']))
        parts.append(cyl('btn', 0.05, 0.03, (x, 0, 0.37), verts=14, m=M['pearl']))
    # the bell pipe: from the valves forward (+Y) flaring into the bell
    bell_pts = [Vector((0.13, 0.05, 0.12)), Vector((0.13, 0.4, 0.13)), Vector((0.13, 0.75, 0.14)), Vector((0.13, 1.0, 0.15))]
    bp = tube('bellpipe', bez(bell_pts, 24), 0.04, M['gold'], 12, lambda u: 0.04 + 0.26 * u ** 4.5, caps=False)
    bp.data.materials.clear(); bp.data.materials.append(M['gold']); solidify(bp, 0.012); parts.append(bp)
    # the lead pipe to the mouthpiece (back, -Y), lower
    lp = tube('leadpipe', bez([Vector((-0.13, 0.02, -0.12)), Vector((-0.05, -0.3, -0.13)), Vector((0.0, -0.6, -0.13))], 16), 0.026, M['gold'], 10); parts.append(lp)
    mp = cyl('mouth', 0.045, 0.16, (0.0, -0.66, -0.13), (math.pi / 2, 0, 0), 14, M['silver'], r2=0.02); parts.append(mp)
    # the tuning slide loop under the valves (-Y side, down) + the bottom bow
    loop = tube('slide', bez([Vector((-0.13, -0.02, -0.2)), Vector((-0.13, -0.25, -0.24)), Vector((0.0, -0.35, -0.26)), Vector((0.13, -0.25, -0.24)), Vector((0.13, -0.02, -0.2))], 20), 0.025, M['gold'], 10)
    parts.append(loop)
    bow2 = tube('bow2', bez([Vector((0.13, 0.04, 0.12)), Vector((0.2, 0.2, 0.0)), Vector((0.13, 0.36, -0.12)), Vector((0.0, 0.32, -0.14)), Vector((-0.13, 0.04, -0.12))], 20), 0.026, M['gold'], 10)
    parts.append(bow2)
    for q in parts: white(q)
    return join(parts, 'trumpet')


def tuba(M):
    parts = []
    # the body: a big conical tube coiled once (an oval loop) ending in the bell up over the left shoulder (+Z, -X)
    P = [Vector((0, 0.05, -0.2)), Vector((0.25, 0.12, -0.55)), Vector((0.05, 0.2, -0.85)), Vector((-0.35, 0.2, -0.65)), Vector((-0.45, 0.16, -0.1)),
         Vector((-0.42, 0.1, 0.45)), Vector((-0.38, 0.05, 0.95)), Vector((-0.36, 0.0, 1.35))]
    body = tube('tb_body', bez(P, 50), 0.1, M['gold'], 16, lambda u: 0.07 + 0.08 * u + 0.5 * max(0, (u - 0.8) / 0.2) ** 2.4, caps=False)
    solidify(body, 0.02); parts.append(body)
    # the valve block: 4 upright valves at the front of the coil (the player's right hand)
    for k in range(4):
        y = 0.28 + 0.0 * k; x = 0.12 + k * 0.12
        parts.append(cyl('tv', 0.065, 0.42, (x, y, 0.0), verts=16, m=M['gold'])); parts.append(cyl('tb', 0.055, 0.03, (x, y, 0.27), verts=14, m=M['pearl']))
    parts.append(tube('tb_lead', bez([Vector((0.5, 0.28, 0.1)), Vector((0.7, 0.4, 0.35)), Vector((0.65, 0.6, 0.6))], 14), 0.03, M['gold'], 10))
    parts.append(cyl('tb_mouth', 0.05, 0.14, (0.65, 0.68, 0.62), (math.pi / 2 - 0.4, 0, 0), 12, M['silver'], r2=0.025))
    parts.append(tube('tb_link', bez([Vector((0.05, 0.2, -0.2)), Vector((0.12, 0.28, -0.1)), Vector((0.5, 0.28, -0.1))], 14), 0.035, M['gold'], 10))
    for q in parts: white(q)
    return join(parts, 'tuba')


def badge(M):
    face = cyl('bg_face', 0.3, 0.05, (0, 0.0, 0), (-math.pi / 2, 0, 0), 48, None)
    # UVs: planar on the front (+Y) face; the side/back get the rim colour
    me = face.data; face.data.materials.append(M['badgeFace']); face.data.materials.append(M['gold'])
    uv = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        front = p.normal.y > 0.9; p.material_index = 0 if front else 1
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = (0.5 + co.x / 0.6, 0.5 + co.z / 0.6) if front else (0.5, 0.5)
    rim = torus('bg_rim', 0.3, 0.035, (0, 0.02, 0), (math.pi / 2, 0, 0), M['gold'], 48, 8)
    pin = rbox('bg_pin', -0.2, 0.2, -0.05, -0.03, -0.02, 0.02, 0.008, 1); pin.data.materials.append(M['silver'])
    # a blue ribbon rosette (two notched tails) under it
    tails = []
    for sx in (-1, 1):
        bm = bmesh.new(); v = [bm.verts.new(q) for q in [Vector((sx * 0.05, -0.02, -0.15)), Vector((sx * 0.2, -0.02, -0.15)), Vector((sx * 0.24, -0.02, -0.55)), Vector((sx * 0.16, -0.02, -0.48)), Vector((sx * 0.08, -0.02, -0.55))]]
        bm.faces.new(v if sx > 0 else v[::-1]); t = obj_from_bm(bm, 'bg_tail'); solidify(t, 0.02); t.data.materials.append(M['ribbonBlue']); tails.append(t)
    for q in [rim, pin, *tails]: white(q)
    vcolor(face, lambda co: (1, 1, 1))
    return join([face, rim, pin, *tails], 'badge')


def mailbag(M):
    # (review 2) THE MAILMAN FROM 1987's leather MAIL SATCHEL, worn (torso space: x +-1, y +-0.5 front +Y, z 2 .. 4): a big bag
    # hanging in front of his belly / left hip (clear of the arms, which hang outside x +-1), the flap with a brass buckle, piping,
    # a stack of envelopes sticking out of the top, the strap ends riveted to the bag's top corners
    body = rbox('mb_body', -0.92, 0.18, 0.52, 0.92, 2.02, 2.86, 0.09, 3); body.data.materials.append(M['mailL'])
    flap = rbox('mb_flap', -0.95, 0.21, 0.9, 0.97, 2.4, 2.9, 0.05, 2); flap.data.materials.append(M['mailL2'])
    pip = rbox('mb_pipe', -0.95, 0.21, 0.88, 0.98, 2.38, 2.42, 0.02, 1); pip.data.materials.append(M['mailL2'])
    bk = rbox('mb_buckle', -0.47, -0.27, 0.965, 1.0, 2.43, 2.6, 0.02, 1); bk.data.materials.append(M['brass'])
    bt = rbox('mb_buckle_tab', -0.42, -0.32, 0.95, 0.985, 2.3, 2.47, 0.015, 1); bt.data.materials.append(M['mailL2'])
    parts = [body, flap, pip, bk, bt]
    for k, (x, tilt) in enumerate([(-0.62, 0.12), (-0.38, -0.05), (-0.12, 0.08)]):
        e = rbox('mb_env', x - 0.13, x + 0.13, 0.62, 0.66 + 0.02 * k, 2.6, 3.02 - 0.04 * k, 0.01, 1); e.rotation_euler = (0, tilt, 0)
        bpy.ops.object.transform_apply(rotation=True); e.data.materials.append(M['paper']); parts.append(e)
    for sx in (-0.9, 0.16):
        r = cyl('mb_rivet', 0.035, 0.03, (sx, 0.9, 2.84), (math.pi / 2, 0, 0), 12, M['brass']); parts.append(r)
    for q in parts: grain(q, 26, 0.1)
    return join(parts, 'mailbag')


def letters(M):
    # (review 2) a fanned BUNDLE OF LETTERS from 1987 (prop: origin = the grip at the bundle's bottom centre, the faces toward +Y,
    # up +Z): 4 envelopes, the front one textured (t19_letter_face: UVs 0..1 -> textures/t19_letter1987.png, the stamp + the big
    # 1987 postmark), a red string tie
    W, H = 0.62, 0.42
    parts = []
    for k, ang in enumerate([0.22, 0.08, -0.06, 0.0]):
        front = k == 3
        bm = bmesh.new(); vs = [bm.verts.new(Vector(q)) for q in [(-W / 2, 0, 0), (-W / 2, 0, H), (W / 2, 0, H), (W / 2, 0, 0)]]   # normal +Y
        f = bm.faces.new(vs); uvl = bm.loops.layers.uv.new('UVMap')
        for lp, uv in zip(f.loops, [(0, 0), (0, 1), (1, 1), (1, 0)]): lp[uvl].uv = uv
        e = obj_from_bm(bm, 'lt_env'); solidify(e, 0.012)
        e.rotation_euler = (0, ang, 0); e.location = (0.05 * (k - 2), -0.02 * (3 - k), 0.0); bpy.ops.object.select_all(action='DESELECT')
        bpy.context.view_layer.objects.active = e; e.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True)
        if front:
            e.data.materials.append(M['letterFace']); e.data.materials.append(M['paper'])
            for p in e.data.polygons: p.material_index = 0 if p.normal.y > 0.9 else 1
            vcolor(e, lambda co: (1, 1, 1))
        else:
            e.data.materials.append(M['paper']); vcolor(e, lambda co, k=k: (0.93 - 0.03 * k, 0.9 - 0.04 * k, 0.82 - 0.04 * k))
        parts.append(e)
    tie = torus('lt_tie', 0.2, 0.012, (0, 0.0, 0.12), (0, 0, 0), M['broomRed'], 24, 6); tie.scale = (1.0, 0.18, 1.0)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = tie; tie.select_set(True); bpy.ops.object.transform_apply(scale=True); white(tie); parts.append(tie)
    return join(parts, 'letters1987')


def broom(M):
    handle = cyl('br_handle', 0.06, 3.6, (0, 0, -1.8), verts=12, m=M['wood'])
    cap = ball('br_cap', 0.075, (0, 0, 0.0), M['broomRed'], seg=12)
    bind = cyl('br_bind', 0.16, 0.22, (0, 0, -3.62), verts=16, m=M['broomRed'])
    # the straw: a flat fan from the binding down, many thin strands (tubes) + a body
    body = meta_blob('br_straw', [((0, 0, -4.05), 0.35, (1.0, 0.32, 1.3)), ((0, 0, -4.45), 0.38, (1.25, 0.3, 0.9))], res=0.03)
    for v in body.data.vertices:
        if v.co.z < -4.62: v.co.z = -4.62 - (v.co.z + 4.62) * 0.2
    body.data.materials.append(M['straw']); smooth(body)
    strands = []
    for k in range(26):
        x = -0.4 + 0.8 * k / 25; y = 0.08 * math.sin(k * 2.3)
        strands.append(tube('strand', [Vector((x * 0.4, y, -3.75)), Vector((x * 0.85, y * 1.4, -4.3)), Vector((x * 1.05, y * 1.6, -4.66))], 0.018, M['straw'], 5))
    tie = torus('br_tie', 0.2, 0.025, (0, 0, 0), m=M['broomRed'], seg=24, mseg=6); tie.scale = (1.3, 0.45, 1); bpy.ops.object.transform_apply(scale=True); tie.location = (0, 0, -3.95); bpy.ops.object.transform_apply(location=True)
    parts = [handle, cap, bind, body, *strands, tie]
    for q in parts: grain(q, 18, 0.18)
    return join(parts, 'broom')


def main():
    reset()
    M = {
        'satin': pmat('t19_ribbon_red', (0.86, 0.04, 0.06), 0.32, True),
        'satin2': pmat('t19_ribbon_red2', (0.7, 0.02, 0.04), 0.35, True),
        'hair': pmat('t17_hair_mia', (0.36, 0.19, 0.09), 0.85, True),
        'hhY': pmat('t19_hardhat_yellow', (1.0, 0.76, 0.04), 0.35, True),
        'hhK': pmat('t19_hardhat_band', (0.08, 0.08, 0.09), 0.8, True),
        'hhG': pmat('t19_hardhat_sticker', (0.1, 0.62, 0.22), 0.5, True),
        'lug': pmat('t19_boot_sole', (0.11, 0.1, 0.09), 0.9, True),
        'welt': pmat('t19_boot_welt', (0.52, 0.4, 0.22), 0.8, True),
        'boot': pmat('t19_boot_leather', (0.47, 0.27, 0.12), 0.65, True),
        'boot2': pmat('t19_boot_leather2', (0.33, 0.18, 0.08), 0.7, True),
        'brass': pmat('t19_brass', (0.85, 0.65, 0.25), 0.35, True, 0.8),
        'lace': pmat('t19_lace_tan', (0.85, 0.7, 0.4), 0.9, True),
        'lint': pmat('t19_lint', (0.9, 0.9, 0.92), 1.0, True),
        'crumb': pmat('t19_crumb', (0.78, 0.55, 0.28), 0.9, True),
        'thread': pmat('t19_thread', (1, 1, 1), 0.9, True),
        'ncMain': pmat('t19_nc_main', (0.35, 0.5, 0.9), 0.95, True),
        'ncStripe': pmat('t19_nc_stripe', (0.97, 0.97, 0.95), 0.95, True),
        'ncPom': pmat('t19_nc_pom', (0.97, 0.97, 0.95), 1.0, True),
        'shRed': pmat('t19_band_red', (0.72, 0.06, 0.07), 0.8, True),
        'shBlack': pmat('t19_band_black', (0.03, 0.03, 0.035), 0.25, True),
        'gold': pmat('t19_band_gold', (0.95, 0.72, 0.22), 0.3, True, 0.85),
        'plume': pmat('t19_band_plume', (0.98, 0.98, 0.98), 1.0, True),
        'navy': pmat('t19_driver_navy', (0.07, 0.1, 0.22), 0.8, True),
        'silver': pmat('t19_silver', (0.82, 0.83, 0.86), 0.3, True, 0.85),
        'drumRed': pmat('t19_drum_red', (0.75, 0.07, 0.08), 0.45, True),
        'drumHead': pmat('t19_drum_head', (0.96, 0.95, 0.9), 0.8, True),
        'rope': pmat('t19_drum_rope', (0.95, 0.85, 0.55), 0.9, True),
        'wood': pmat('t19_wood', (0.6, 0.42, 0.24), 0.7, True),
        'wood2': pmat('t19_wood_dark', (0.35, 0.2, 0.1), 0.6, True),
        'pearl': pmat('t19_pearl', (0.96, 0.94, 0.9), 0.3, True),
        'badgeFace': pmat('t19_badge_face', (1, 1, 1), 0.5, False),
        'ribbonBlue': pmat('t19_badge_ribbon', (0.15, 0.35, 0.85), 0.5, True),
        'broomRed': pmat('t19_broom_red', (0.7, 0.12, 0.1), 0.7, True),
        'straw': pmat('t19_straw', (0.86, 0.72, 0.4), 0.95, True),
        'mailL': pmat('t19_mail_leather', (0.42, 0.25, 0.12), 0.6, True),
        'mailL2': pmat('t19_mail_leather2', (0.28, 0.15, 0.07), 0.65, True),
        'paper': pmat('t19_paper', (0.96, 0.94, 0.88), 0.9, True),
        'letterFace': pmat('t19_letter_face', (1, 1, 1), 0.85, False),
    }
    tS = tree_of('av2_sophie')
    tD = tree_of('av2_dad', acc=('BuzzCut', 'mustache'))
    tG = tree_of('av_crowd_12')
    objs = [mia_bow(M), mia_loose(M, tS), dad_ribbon(M, tD), hardhat(M, tD), workboot(M), dad_lint(M), nightcap(M, tG), shako(M, tG), peakcap(M, tG)]
    objs += snare(M) + bassdrum(M) + [trumpet(M), tuba(M), badge(M), broom(M), mailbag(M), letters(M)]
    for o in objs:
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        print('NODE', o.name, 'faces', len(o.data.polygons), 'min', [round(min(v[i] for v in bb), 3) for i in range(3)], 'max', [round(max(v[i] for v in bb), 3) for i in range(3)])
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_attributes=True)
    print('->', OUT)


main()
