# Nature kit: trees, bushes, reeds, lilypads, shore rocks, grass, log, mushrooms.
# Chunky Roblox-Studio look: clustered ico-blob canopies with darker undersides (good from low angles),
# beveled parts, small packed numpy textures (bark, leaf mottle, rock).
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np, random

RES = 128

def _tile_noise(n, octaves=((4, 1.0), (8, 0.5), (16, 0.25)), seed=0):
    """Tileable value noise in [0,1] (bilinear upsample of periodic grids)."""
    rng = np.random.default_rng(seed); out = np.zeros((n, n))
    for cells, amp in octaves:
        g = rng.random((cells, cells))
        x = np.arange(n) * cells / n; i0 = np.floor(x).astype(int); f = x - i0; i1 = (i0 + 1) % cells
        f = f * f * (3 - 2 * f)
        a = g[i0][:, i0] * (1 - f)[None, :] + g[i0][:, i1] * f[None, :]
        b = g[i1][:, i0] * (1 - f)[None, :] + g[i1][:, i1] * f[None, :]
        out += amp * (a * (1 - f)[:, None] + b * f[:, None])
    out -= out.min(); return out / max(out.max(), 1e-6)

def img_mat(name, rgb_fn, rough=0.8, n=RES):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    px = np.ones((n, n, 4), np.float32); px[..., :3] = np.clip(rgb_fn(n), 0, 1)
    img = bpy.data.images.new(name + 'Tex', n, n, alpha=False); img.pixels.foreach_set(px.ravel()); img.pack()
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
    nt.links.new(t.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    return m

def tint(base, var, noise):
    base = np.array(base); var = np.array(var)
    return base[None, None, :] + (noise[..., None] - 0.5) * var[None, None, :]

def leaf_mat(name, rgb, seed):
    def f(n):
        nz = _tile_noise(n, ((8, 1.0), (16, 0.7), (32, 0.5)), seed)
        speck = (np.random.default_rng(seed + 9).random((n, n)) > 0.93) * 0.06
        return tint(rgb, (0.10, 0.14, 0.06), nz) + speck[..., None] * np.array([0.6, 0.8, 0.3])
    return img_mat(name, f, 0.85)

def _smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def grad_mat(name, top_rgb, under_rgb, seed, kind='leaf', moss_rgb=None, rough=0.85):
    """Vertical-gradient material: texture row v=0 is the shaded underside, v=1 the sunlit top.
    blob() writes v from each vertex's height on the blob, so canopies/rocks darken smoothly
    underneath (no jagged per-face material boundary) and u carries a tileable mottle."""
    def f(n):
        v = (np.arange(n) / (n - 1))[:, None]          # Blender image row 0 = bottom = v 0
        if kind == 'leaf':
            nz = _tile_noise(n, ((8, 1.0), (16, 0.7), (32, 0.5)), seed)
            g = _smooth(0.14, 0.58, v + (nz - 0.5) * 0.22)
            base = np.array(under_rgb)[None, None] * (1 - g[..., None]) + np.array(top_rgb)[None, None] * g[..., None]
            c = base + (nz[..., None] - 0.5) * np.array((0.10, 0.15, 0.06))
            speck = (np.random.default_rng(seed + 9).random((n, n)) > 0.92) * g * 0.07     # sun-catching leaves
            hole = (np.random.default_rng(seed + 11).random((n, n)) > 0.94) * 0.05          # dark gaps
            c += speck[..., None] * np.array((0.7, 0.9, 0.35)) - hole[..., None]
            return c
        nz = _tile_noise(n, ((4, 1.0), (8, .6), (16, .4), (32, .2)), seed)
        g = _smooth(0.12, 0.42, v + (nz - 0.5) * 0.15)                                         # wet band at the bottom
        c = np.array(under_rgb)[None, None] * (1 - g[..., None]) + np.array(top_rgb)[None, None] * g[..., None]
        c = c + (nz[..., None] - 0.5) * np.array((0.16, 0.15, 0.14))
        if moss_rgb is not None:                                                               # mossy crown
            mz = _tile_noise(n, ((8, 1.0), (16, .6)), seed + 3)
            mg = _smooth(0.0, 0.18, v - 0.78 + (mz - 0.5) * 0.35)
            moss = np.array(moss_rgb)[None, None] + (mz[..., None] - 0.5) * np.array((0.08, 0.12, 0.05))
            c = c * (1 - mg[..., None]) + moss * mg[..., None]
        return c
    return img_mat(name, f, rough)

def bark_mat(name, rgb, seed=1, birch=False):
    def f(n):
        rng = np.random.default_rng(seed)
        streak = _tile_noise(n, ((16, 1.0), (32, 0.5)), seed)
        streak = np.repeat(streak[:1, :], n, 0) * 0.7 + _tile_noise(n, ((4, 1), (8, .5)), seed + 3) * 0.3   # vertical grain
        c = tint(rgb, (0.12, 0.09, 0.06), streak)
        if not birch:   # dark vertical furrows between bark plates
            fur = _tile_noise(n, ((12, 1.0), (24, 0.4)), seed + 7); fur = np.repeat(fur[:1, :], n, 0) * 0.6 + _tile_noise(n, ((4, 1), (16, .5)), seed + 8) * 0.4
            c = c * (1 - 0.6 * _smooth(0.5, 0.68, fur))[..., None] * (1 + 0.12 * _smooth(0.2, 0.0, fur))[..., None]
        if birch:
            c = tint(rgb, (0.08, 0.08, 0.08), _tile_noise(n, ((8, 1),), seed + 5))
            for _ in range(46):   # dark horizontal lenticels
                y = rng.integers(0, n); x = rng.integers(0, n); w = rng.integers(n // 12, n // 4); h = rng.integers(2, 5)
                xs = (np.arange(x, x + w) % n); c[y:y + h, xs] = (0.10, 0.09, 0.08)
        return c
    return img_mat(name, f, 0.9)

def rock_mat(name, rgb, seed=4):
    def f(n):
        nz = _tile_noise(n, ((4, 1.0), (8, .6), (16, .4), (32, .2)), seed)
        return tint(rgb, (0.14, 0.13, 0.12), nz)
    return img_mat(name, f, 0.92)

# ---------------- geometry helpers ----------------
def jitter_verts(o, amt, seed):
    rng = random.Random(seed)
    for v in o.data.vertices:
        d = v.co.normalized() if v.co.length > 1e-5 else v.co
        v.co += d * rng.uniform(-amt, amt)

def blob(name, r, loc, top, under=None, sub=2, squash=(1, 1, 0.85), seed=0, rough_amt=0.08, under_z=-0.25, bias=0.0):
    """Jittered ico sphere with ONE gradient material: UV v follows the vertex direction's z
    (underside -> dark rows of the grad_mat texture), u is a planar mottle coordinate.
    `bias` shifts the whole blob darker (<0, inner/lower clumps) or lighter (>0)."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=(0, 0, 0))
    o = bpy.context.object; o.name = name
    jitter_verts(o, r * rough_amt, seed)
    for v in o.data.vertices: v.co.x *= squash[0]; v.co.y *= squash[1]; v.co.z *= squash[2]
    o.location = loc
    o.data.materials.append(top)
    me = o.data; uv = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name='UVMap')
    rnd = random.Random(seed + 777); ou, ov = rnd.random(), rnd.random()
    for lp in me.loops:
        co = me.vertices[lp.vertex_index].co; d = co.normalized() if co.length > 1e-6 else co
        vz = min(0.94, max(0.06, 0.5 + 0.46 * d.z + bias))
        uv.data[lp.index].uv = ((co.x * 0.55 + co.y * 0.4 + co.z * 0.12) / max(r, 0.3) * 0.8 + ou, vz)
    me.update()
    bpy.ops.object.shade_smooth()
    return o

def tapered(name, r0, r1, h, loc, m, verts=10, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r0, radius2=r1, depth=h, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50)); o.data.materials.append(m); return o

def branch(name, p0, p1, r0, r1, m, verts=8):
    import mathutils
    a = mathutils.Vector(p0); b = mathutils.Vector(p1); d = b - a
    o = tapered(name, r0, r1, d.length, (a + b) / 2, m, verts)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); return o

def star_cone(name, r, h, z0, n, top, under, droop=0.35, inner=0.72, twist=0.0):
    """Pine tier: zig-zag star base (branch tips drooping), apex above; underside cap dark."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); ring = []
    for i in range(2 * n):
        a = math.pi * i / n + twist; rr = r if i % 2 == 0 else r * inner
        dz = -droop if i % 2 == 0 else 0.0
        ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z0 + dz)))
    mid = []   # mid ring gives a slightly convex silhouette
    for i in range(2 * n):
        a = math.pi * i / n + twist; rr = (r if i % 2 == 0 else r * inner) * 0.55
        mid.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z0 + h * 0.48)))
    apex = bm.verts.new((0, 0, z0 + h)); c = bm.verts.new((0, 0, z0 + 0.12 * h))
    k = len(ring)
    for i in range(k):
        j = (i + 1) % k
        bm.faces.new((ring[i], ring[j], mid[j], mid[i]))
        bm.faces.new((mid[i], mid[j], apex))
        f = bm.faces.new((ring[j], ring[i], c)); f.material_index = 1
    bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.data.materials.append(top); o.data.materials.append(under)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35)); o.select_set(False)
    return o

def join_all(name):
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    groups = {}
    return objs

def two_sided(*ms):
    for m in ms: m.use_backface_culling = False

MANIFEST = []
def done(name, note):
    export(name); MANIFEST.append((name, note))

# ---------------- trees ----------------
def oak(name, seed, leaf_rgb, under_rgb, h=7.0, spread=2.6, nblobs=11, lean=0.0):
    reset(); rng = random.Random(seed)
    bark = bark_mat('Bark', (0.44, 0.31, 0.20), seed)
    top = grad_mat('Leaves', leaf_rgb, under_rgb, seed); und = None
    root = empty(name, (0, 0, 0))
    trunk_h = h * 0.48
    tr = tapered('Trunk', 0.42, 0.26, trunk_h, (0, 0, trunk_h / 2), bark, 12); tr.parent = root
    # root flares
    for i in range(5):
        a = 2 * math.pi * i / 5 + rng.uniform(-.3, .3)
        b = branch(f'Root{i}', (0, 0, 0.55), (math.cos(a) * 0.75, math.sin(a) * 0.75, 0.06), 0.2, 0.07, bark, 6); b.parent = root
    # main limbs
    ctr = (lean, 0, h * 0.66)
    tips = []
    for i in range(4):
        a = 2 * math.pi * i / 4 + rng.uniform(-.4, .4) + 0.5
        tip = (math.cos(a) * spread * 0.55 + lean * 0.5, math.sin(a) * spread * 0.55, h * rng.uniform(0.6, 0.72))
        b = branch(f'Limb{i}', (0, 0, trunk_h * 0.85), tip, 0.2, 0.09, bark, 8); b.parent = root; tips.append(tip)
    # canopy blobs: a big core + ring + crown, plus small 'leaf clump' blobs on the surface
    core = blob('CanopyCore', spread * 0.78, ctr, top, und, 2, (1, 1, 0.78), seed, 0.1, bias=-0.1); core.parent = root
    for i in range(nblobs):
        a = 2 * math.pi * i / nblobs + rng.uniform(-.25, .25)
        lvl = i % 3
        rr = spread * rng.uniform(0.75, 0.95) if lvl == 0 else spread * rng.uniform(0.45, 0.7)
        z = ctr[2] + (-0.55 if lvl == 0 else 0.35 if lvl == 1 else 0.95) + rng.uniform(-.25, .25)
        r = rng.uniform(0.95, 1.35) * (1.0 if lvl < 2 else 0.9)
        o = blob(f'Clump{i}', r, (ctr[0] + math.cos(a) * rr, math.sin(a) * rr, z), top, und, 2, (1, 1, 0.82), seed + i, 0.12, bias=(-0.08, 0.0, 0.06)[lvl])
        o.parent = root
    for i in range(12):   # small surface clumps break up the silhouette
        a = rng.uniform(0, 2 * math.pi); rr = spread * rng.uniform(0.9, 1.15); z = ctr[2] + rng.uniform(-0.6, 1.2)
        o = blob(f'Tuft{i}', rng.uniform(0.45, 0.65), (ctr[0] + math.cos(a) * rr, math.sin(a) * rr, z), top, und, 1, (1, 1, 0.85), seed + 50 + i, 0.15); o.parent = root
    crown = blob('Crown', spread * 0.55, (ctr[0], 0, ctr[2] + 1.4), top, und, 2, (1, 1, 0.8), seed + 99, 0.1); crown.parent = root
    # little twig stubs poking out under canopy (visible in low shots)
    for i in range(3):
        a = rng.uniform(0, 6.28)
        b = branch(f'Twig{i}', (0, 0, trunk_h * 0.7), (math.cos(a) * 1.1, math.sin(a) * 1.1, trunk_h * 1.05), 0.08, 0.03, bark, 6); b.parent = root

def birch():
    reset(); rng = random.Random(31)
    bark = bark_mat('BirchBark', (0.90, 0.88, 0.82), 31, birch=True)
    top = grad_mat('BirchLeaves', (0.50, 0.65, 0.25), (0.20, 0.30, 0.10), 31); und = None
    root = empty('nt_birch', (0, 0, 0))
    stems = [(0, 0, 0.0, 6.4), (0.35, 0.15, 0.25, 5.4)]
    for k, (x, y, lean, hh) in enumerate(stems):
        t = branch(f'Trunk{k}', (x, y, 0), (x + lean, y + 0.1 * k, hh), 0.2 - 0.04 * k, 0.09, bark, 10); t.parent = root
    for i in range(6):
        a = 2 * math.pi * i / 6 + rng.uniform(-.3, .3); z = 3.0 + i * 0.4
        b = branch(f'Branch{i}', (0.1, 0, z), (math.cos(a) * 0.75, math.sin(a) * 0.75, z + 0.7), 0.07, 0.03, bark, 6); b.parent = root
    # airy, taller canopy made of smaller clumps
    for i in range(16):
        a = rng.uniform(0, 2 * math.pi); z = rng.uniform(3.6, 6.4); rr = rng.uniform(0.4, 1.7) * (1.1 - abs(z - 4.9) / 4)
        r = rng.uniform(0.6, 0.85)
        o = blob(f'Leaf{i}', r, (math.cos(a) * rr + 0.15, math.sin(a) * rr, z), top, und, 2, (1, 1, 0.9), 31 + i, 0.15); o.parent = root
    done('nt_birch', 'white-bark birch, two stems, airy clumped canopy; lakeshore / garden accent')

def pine():
    reset(); rng = random.Random(41)
    bark = bark_mat('PineBark', (0.33, 0.21, 0.13), 41)
    top = leaf_mat('Needles', (0.17, 0.36, 0.18), 41); und = mat('NeedlesUnder', (0.07, 0.15, 0.08), 0.95)
    root = empty('nt_pine_tall', (0, 0, 0))
    t = tapered('Trunk', 0.3, 0.08, 7.5, (0, 0, 3.75), bark, 10); t.parent = root
    tiers = [(2.3, 2.0, 1.4), (2.0, 1.9, 2.5), (1.7, 1.8, 3.6), (1.4, 1.7, 4.6), (1.1, 1.6, 5.6), (0.8, 1.5, 6.5), (0.5, 1.5, 7.4)]
    for i, (r, h, z0) in enumerate(tiers):
        o = star_cone(f'Tier{i}', r, h, z0, 9, top, und, droop=0.3 + 0.05 * (i < 3), twist=rng.uniform(0, 1)); o.parent = root
    done('nt_pine_tall', 'tall layered green pine (7 drooping star-tiers); background tree line behind town / far shore')

# ---------------- bushes / plants ----------------
def bush_round():
    reset()
    top = grad_mat('BushLeaves', (0.27, 0.49, 0.18), (0.09, 0.19, 0.07), 51); und = None
    root = empty('nt_bush_round', (0, 0, 0))
    spots = [(0, 0, 0.66, 0.75), (0.55, 0.1, 0.5, 0.55), (-0.5, 0.15, 0.5, 0.55), (0.1, -0.4, 0.46, 0.5), (0.05, 0.35, 0.95, 0.5), (-0.2, -0.2, 0.95, 0.42)]
    for i, (x, y, z, r) in enumerate(spots):
        o = blob(f'Bush{i}', r, (x, y, z), top, und, 2, (1, 1, 0.85), 51 + i, 0.12); o.parent = root
    done('nt_bush_round', 'round hedge bush ~1.3 tall; along house fronts, fences, paths')

def bush_flower():
    reset(); rng = random.Random(61)
    top = grad_mat('FBushLeaves', (0.24, 0.45, 0.17), (0.08, 0.18, 0.07), 61); und = None
    pink = mat('FlowerPink', (0.93, 0.50, 0.66), 0.6); white = mat('FlowerWhite', (0.96, 0.94, 0.90), 0.6); yel = mat('FlowerCentre', (0.97, 0.80, 0.25), 0.6)
    root = empty('nt_bush_flower', (0, 0, 0))
    spots = [(0, 0, 0.62, 0.7), (0.5, 0.1, 0.46, 0.5), (-0.5, 0.05, 0.46, 0.5), (0.0, 0.1, 1.05, 0.48)]
    for i, (x, y, z, r) in enumerate(spots):
        o = blob(f'Bush{i}', r, (x, y, z), top, und, 2, (1, 1, 0.85), 61 + i, 0.12); o.parent = root
    # flowers: little 5-petal discs on the upper/outer surface
    import mathutils
    n = 0
    for i, (x, y, z, r) in enumerate(spots):
        for k in range(9):
            th = rng.uniform(0, 2 * math.pi); ph = rng.uniform(0.15, 1.25)
            d = mathutils.Vector((math.cos(th) * math.sin(ph), math.sin(th) * math.sin(ph), math.cos(ph) * 0.85))
            p = mathutils.Vector((x, y, z)) + d * r * 0.98
            pm = pink if rng.random() < 0.65 else white
            for q in range(5):
                a = 2 * math.pi * q / 5
                bpy.ops.mesh.primitive_uv_sphere_add(segments=6, ring_count=3, radius=0.055, location=(0, 0, 0))
                pe = bpy.context.object; pe.name = f'Petal{n}_{q}'; pe.scale = (1.0, 0.7, 0.35)
                off = mathutils.Vector((math.cos(a) * 0.06, math.sin(a) * 0.06, 0))
                rq = d.to_track_quat('Z', 'Y'); pe.rotation_mode = 'QUATERNION'; pe.rotation_quaternion = rq @ mathutils.Quaternion((0, 0, 1), a)
                pe.location = p + rq @ off; pe.data.materials.append(pm); pe.parent = root
            bpy.ops.mesh.primitive_uv_sphere_add(segments=6, ring_count=3, radius=0.035, location=p + d * 0.02)
            ce = bpy.context.object; ce.name = f'FlowerC{n}'; ce.data.materials.append(yel); ce.parent = root
            n += 1
    # merge petals per material to keep node count sane
    bpy.ops.object.select_all(action='DESELECT')
    for mname in ('FlowerPink', 'FlowerWhite', 'FlowerCentre'):
        objs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0].name == mname]
        if len(objs) > 1:
            bpy.ops.object.select_all(action='DESELECT')
            for o in objs: o.select_set(True)
            bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = 'Flowers_' + mname[6:]
    done('nt_bush_flower', 'flowering bush ~1.4 tall, pink/white blossoms; gardens, festival edges, town hall front')

def reeds():
    reset(); rng = random.Random(71)
    stem = mat('ReedStem', (0.42, 0.52, 0.22), 0.8); leaf = mat('ReedLeaf', (0.34, 0.47, 0.18), 0.8)
    dry = mat('ReedDry', (0.62, 0.56, 0.30), 0.85); cat = mat('Cattail', (0.27, 0.15, 0.08), 0.95)
    two_sided(stem, leaf, dry)
    root = empty('nt_reeds', (0, 0, 0))
    import mathutils
    me = bpy.data.meshes.new('Blades'); bm = bmesh.new()
    for i in range(26):   # flat tapered blades with a slight bend
        a = rng.uniform(0, 2 * math.pi); rr = rng.uniform(0, 0.45); x, y = math.cos(a) * rr, math.sin(a) * rr
        h = rng.uniform(0.8, 1.6); w = rng.uniform(0.04, 0.07); th = rng.uniform(0, math.pi)
        lean = mathutils.Vector((math.cos(a), math.sin(a), 0)) * rng.uniform(0.1, 0.4)
        side = mathutils.Vector((math.cos(th), math.sin(th), 0))
        segs = 4; vs = []
        for s in range(segs + 1):
            t = s / segs; c = mathutils.Vector((x, y, h * t)) + lean * t * t; ww = w * (1 - t) + 0.004
            vs.append((bm.verts.new(c - side * ww), bm.verts.new(c + side * ww)))
        mi = 2 if rng.random() < 0.25 else 1
        for s in range(segs):
            f = bm.faces.new((vs[s][0], vs[s][1], vs[s + 1][1], vs[s + 1][0])); f.material_index = mi
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('Blades', me); bpy.context.collection.objects.link(o); o.parent = root
    for m_ in (stem, leaf, dry): o.data.materials.append(m_)
    for i in range(6):   # cattails
        a = rng.uniform(0, 2 * math.pi); rr = rng.uniform(0, 0.35); x, y = math.cos(a) * rr, math.sin(a) * rr; h = rng.uniform(1.25, 1.6)
        s = cyl(f'CatStem{i}', 0.018, h, (x, y, h / 2), stem, 6); s.parent = root
        c = cyl(f'Cattail{i}', 0.055, 0.26, (x, y, h - 0.2), cat, 10, bevel=0.03); c.parent = root
        t = cyl(f'CatTip{i}', 0.008, 0.12, (x, y, h + 0.0), stem, 4); t.parent = root
    done('nt_reeds', 'reed/cattail clump ~1.6 tall; scatter along lake edge, partly in shallow water')

def lilypads():
    reset(); rng = random.Random(81)
    pad = mat('LilyPad', (0.24, 0.45, 0.18), 0.5); padu = mat('LilyPadEdge', (0.15, 0.30, 0.12), 0.6)
    petal = mat('LilyPetal', (1.0, 0.80, 0.88), 0.45); pad2 = mat('LilyPad2', (0.30, 0.50, 0.20), 0.5); two_sided(pad, pad2, padu); ctr = mat('LilyCentre', (0.98, 0.82, 0.25), 0.5)
    root = empty('nt_lilypads', (0, 0, 0))
    import mathutils
    pads = []
    for i in range(9):
        for _ in range(40):
            a = rng.uniform(0, 2 * math.pi); rr = rng.uniform(0, 1.6); r = rng.uniform(0.28, 0.5)
            x, y = math.cos(a) * rr, math.sin(a) * rr
            if all(math.hypot(x - px, y - py) > (r + pr) * 0.9 for px, py, pr in pads): break
        pads.append((x, y, r))
        # disc with a notch (pac-man wedge)
        me = bpy.data.meshes.new(f'Pad{i}'); bm = bmesh.new(); n = 20; notch = rng.uniform(0, 2 * math.pi)
        c = bm.verts.new((0, 0, 0.012)); ring = []
        for k in range(n + 1):
            t = 0.35 + (2 * math.pi - 0.7) * k / n
            ring.append(bm.verts.new((r * math.cos(t + notch), r * math.sin(t + notch), 0.0)))
        for k in range(n):
            bm.faces.new((c, ring[k], ring[k + 1]))
        bm.faces.new([c] + ring[::-1]) if False else None
        # thin rim (darker edge, slight thickness)
        rim = [bm.verts.new((v.co.x, v.co.y, 0.02)) for v in ring]
        for k in range(n):
            f = bm.faces.new((ring[k], ring[k + 1], rim[k + 1], rim[k])); f.material_index = 1
        bm.normal_update(); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(f'Pad{i}', me); bpy.context.collection.objects.link(o)
        o.data.materials.append(pad if i % 3 else pad2); o.data.materials.append(padu); o.location = (x, y, 0.01); o.parent = root
        if i in (1, 4, 7):   # water lily flower
            for layer, (pr, tilt, cnt) in enumerate(((0.16, 0.9, 8), (0.11, 0.5, 6))):
                for q in range(cnt):
                    a2 = 2 * math.pi * q / cnt + layer * 0.3
                    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=4, radius=1, location=(0, 0, 0))
                    pe = bpy.context.object; pe.name = f'Petal{i}_{layer}_{q}'; pe.scale = (pr * 0.55, pr * 0.22, 0.03)
                    pe.rotation_euler = (0, -tilt + 1.57 - 0.9, a2); pe.rotation_euler = (0, -(1.57 - tilt) * 0.6, a2)
                    pe.location = (x + math.cos(a2) * pr * 0.45, y + math.sin(a2) * pr * 0.45, 0.06 + layer * 0.04)
                    pe.data.materials.append(petal); pe.parent = root
            cc = cyl(f'LilyC{i}', 0.04, 0.06, (x, y, 0.1), ctr, 10, bevel=0.015); cc.parent = root
    done('nt_lilypads', 'cluster of 9 lily pads (3 flowering) lying flat at z~0.01; float on lake surface near shore')

def rocks_shore():
    reset(); rng = random.Random(91)
    rm = grad_mat('ShoreRock', (0.56, 0.55, 0.52), (0.24, 0.25, 0.23), 91, kind='rock', rough=0.75)
    rmm = grad_mat('ShoreRockMoss', (0.56, 0.55, 0.52), (0.24, 0.25, 0.23), 93, kind='rock', moss_rgb=(0.33, 0.45, 0.18), rough=0.8); rw = None
    root = empty('nt_rocks_shore', (0, 0, 0))
    spec = [(0, 0, 0.9, (1.3, 1.0, 0.65)), (1.1, 0.3, 0.6, (1.2, 1, 0.6)), (-0.9, 0.4, 0.55, (1, 1.2, 0.7)), (0.5, -0.8, 0.4, (1.3, 1, 0.55)), (-0.3, -0.7, 0.3, (1, 1, 0.6))]
    for i, (x, y, r, sq) in enumerate(spec):
        o = blob(f'Rock{i}', r, (x, y, r * sq[2] * 0.7), rmm if i < 2 else rm, rw, 2, sq, 91 + i, 0.18)
        o.rotation_euler = (0, 0, rng.uniform(0, 6.28)); o.parent = root
    for i in range(7):   # pebbles
        a = rng.uniform(0, 6.28); rr = rng.uniform(1.3, 1.9)
        p = blob(f'Pebble{i}', rng.uniform(0.08, 0.16), (math.cos(a) * rr, math.sin(a) * rr, 0.04), rm, rw, 1, (1.3, 1, 0.5), 200 + i, 0.15); p.parent = root
    done('nt_rocks_shore', '5 smooth shore boulders + pebbles, mossy tops, dark wet bases; lake edge, half in water')

def grass_tuft():
    reset(); rng = random.Random(101)
    g1 = mat('Grass', (0.27, 0.50, 0.15), 0.85); g2 = mat('GrassLight', (0.43, 0.63, 0.20), 0.85); g3 = mat('GrassDry', (0.60, 0.58, 0.28), 0.85)
    two_sided(g1, g2, g3)
    import mathutils
    me = bpy.data.meshes.new('Tuft'); bm = bmesh.new()
    for i in range(22):
        a = rng.uniform(0, 2 * math.pi); rr = rng.uniform(0, 0.18); x, y = math.cos(a) * rr, math.sin(a) * rr
        h = rng.uniform(0.25, 0.55); w = rng.uniform(0.03, 0.05)
        out = mathutils.Vector((math.cos(a), math.sin(a), 0)); side = mathutils.Vector((-out.y, out.x, 0))
        lean = out * rng.uniform(0.08, 0.25)
        p0 = mathutils.Vector((x, y, 0)); b0 = bm.verts.new(p0 - side * w); b1 = bm.verts.new(p0 + side * w)
        m0 = mathutils.Vector((x, y, h * 0.55)) + lean * 0.4
        m1 = bm.verts.new(m0 - side * w * 0.6); m2 = bm.verts.new(m0 + side * w * 0.6)
        tip = bm.verts.new(mathutils.Vector((x, y, h)) + lean)
        mi = rng.choice((0, 0, 0, 1, 1, 2))
        for f_ in ((b0, b1, m2, m1), (m1, m2, tip)):
            f = bm.faces.new(f_); f.material_index = mi
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('nt_grass_tuft', me); bpy.context.collection.objects.link(o)
    for m_ in (g1, g2, g3): o.data.materials.append(m_)
    done('nt_grass_tuft', 'small grass clump ~0.5 tall (double-sided blades); scatter on lawns, path edges, shore')

def log():
    reset(); rng = random.Random(111)
    bark = bark_mat('LogBark', (0.34, 0.24, 0.15), 111); end = mat('LogEnd', (0.72, 0.56, 0.36), 0.8)
    ring = mat('LogRing', (0.55, 0.40, 0.24), 0.8); moss = grad_mat('LogMoss', (0.30, 0.47, 0.15), (0.12, 0.22, 0.07), 300)
    root = empty('nt_log', (0, 0, 0))
    L, R = 3.2, 0.36
    b = cyl('Log', R, L, (0, 0, R), bark, 16, rot=(0, math.pi / 2, 0)); b.parent = root
    for d_ in b.data.uv_layers[0].data: d_.uv = (d_.uv[0] * 2.0, d_.uv[1] * 2.0)   # finer bark grain on the long log
    for sx in (-1, 1):
        e = cyl(f'End{sx}', R * 0.9, 0.04, (sx * L / 2, 0, R), end, 14, rot=(0, math.pi / 2, 0)); e.parent = root
        r_ = cyl(f'Ring{sx}', R * 0.5, 0.05, (sx * L / 2, 0, R), ring, 12, rot=(0, math.pi / 2, 0)); r_.parent = root
        c = cyl(f'Core{sx}', R * 0.15, 0.06, (sx * L / 2, 0, R), end, 8, rot=(0, math.pi / 2, 0)); c.parent = root
    s = branch('Stub', (0.5, 0, R * 1.6), (0.9, 0.35, R * 2.6), 0.11, 0.06, bark, 8); s.parent = root
    for i in range(3):
        m_ = blob(f'Moss{i}', 0.3 + 0.05 * (i == 1), (-0.9 + i * 0.75, 0.04 * (i - 1), R * 1.86), moss, None, 2, (1.5, 1.05, 0.28), 300 + i, 0.2); m_.parent = root
    done('nt_log', 'fallen log 3.2 long (along X), cut ends with rings, moss patches; shore, woods edge, seat at festival')

def mushrooms():
    reset(); rng = random.Random(121)
    stem = mat('MushStem', (0.93, 0.89, 0.80), 0.7); cap = mat('MushCap', (0.74, 0.13, 0.10), 0.45)
    cap2 = mat('MushCapBrown', (0.62, 0.42, 0.25), 0.6); dot = mat('MushDot', (0.97, 0.95, 0.90), 0.6); gill = mat('MushGill', (0.85, 0.78, 0.66), 0.8)
    root = empty('nt_mushrooms', (0, 0, 0))
    spec = [(0, 0, 0.32, 0.17, cap), (0.22, 0.1, 0.22, 0.12, cap), (-0.18, 0.12, 0.18, 0.1, cap2), (0.05, -0.2, 0.14, 0.08, cap2), (-0.08, -0.05, 0.1, 0.06, cap)]
    for i, (x, y, h, r, cm) in enumerate(spec):
        s = lathe(f'Stem{i}', [(r * 0.38, 0), (r * 0.32, h * 0.5), (r * 0.28, h), (0.001, h)], stem, 12, (x, y, 0)); s.parent = root
        c = lathe(f'Cap{i}', [(r * 0.3, h - 0.01), (r, h + r * 0.05), (r * 0.95, h + r * 0.35), (r * 0.7, h + r * 0.7), (r * 0.35, h + r * 0.9), (0.001, h + r * 0.95)], cm, 16, (x, y, 0)); c.parent = root
        g = cyl(f'Gill{i}', r * 0.92, 0.01, (x, y, h + 0.005), gill, 16); g.parent = root
        if cm is cap:
            for k in range(5):
                a = 2 * math.pi * k / 5 + rng.uniform(-.3, .3)
                bpy.ops.mesh.primitive_uv_sphere_add(segments=6, ring_count=3, radius=r * 0.15, location=(x + math.cos(a) * r * 0.55, y + math.sin(a) * r * 0.55, h + r * 0.8))
                d = bpy.context.object; d.name = f'Dot{i}_{k}'; d.scale = (1, 1, 0.5); d.data.materials.append(dot); d.parent = root
    done('nt_mushrooms', 'cluster of 5 toadstools (red w/ white dots + brown) ~0.5 tall; tree bases, by logs')

if __name__ == '__main__':
    oak('nt_oak', 7, (0.33, 0.54, 0.20), (0.11, 0.21, 0.08))
    done('nt_oak', 'rounded broadleaf oak ~7 tall, clustered canopy with dark underside; streets, square, gardens')
    oak('nt_oak2', 19, (0.40, 0.52, 0.18), (0.16, 0.23, 0.08), h=6.2, spread=2.3, nblobs=9, lean=0.4)
    done('nt_oak2', 'oak variant: shorter, lighter olive canopy, leaning; mix with nt_oak')
    birch(); pine(); bush_round(); bush_flower(); reeds(); lilypads(); rocks_shore(); grass_tuft(); log(); mushrooms()
    print('\nMANIFEST (kit_nature)')
    for n, note in MANIFEST: print(f'  {n}: {note}')
