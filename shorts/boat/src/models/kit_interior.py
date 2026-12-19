# Interior dressing kit: rug, lamps, bookshelf, toy box, poster, wardrobe, coat rack, shoe rack,
# potted plant, file cabinet, detective corkboard, window frame, ceiling pendant.
# Run: cd /home/user/j/shorts/lake && python3 src/models/kit_interior.py [in_name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np
from mathutils import Vector, Euler; import mathutils
from PIL import Image, ImageDraw, ImageFont

FONT = '/usr/share/fonts/truetype/dejavu/'
def font(sz, kind='Sans-Bold'):
    return ImageFont.truetype(FONT + 'DejaVu' + kind + '.ttf', sz)
def hand(sz):  # "handwriting": oblique sans
    return ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSansBoldOblique.ttf', sz)

RNG = np.random.default_rng(23)

import kit as _kit
def box(name, size, loc, m, bevel=0.06, segs=3, parent=None):
    """kit.box with the object origin kept at loc (kit's version bakes location into the mesh)."""
    o = _kit.box(name, size, loc, m, bevel, segs, parent); set_origin(o, loc); return o

# ------------------------------------------------------------------ textures / materials
def make_img(name, arr):
    """arr: HxWx3 float (top row first) or a PIL image. Saved as JPEG and packed (small GLBs)."""
    if isinstance(arr, Image.Image): arr = np.asarray(arr.convert('RGB'), np.float32) / 255.0
    h, w, _ = arr.shape
    img = bpy.data.images.new(name, w, h, alpha=False)
    rgba = np.ones((h, w, 4), np.float32); rgba[..., :3] = np.clip(arr, 0, 1)
    img.pixels.foreach_set(rgba[::-1].ravel())
    path = os.path.join('/tmp', 'kitint_' + name + '.jpg')
    img.filepath_raw = path; img.file_format = 'JPEG'; bpy.context.scene.render.image_settings.quality = 88
    img.save(); bpy.data.images.remove(img)
    img = bpy.data.images.load(path); img.pack(); return img

def smooth_noise(n, cells, amp, m=None):
    m = m or n
    g = RNG.random((cells + 1, cells + 1))
    x = np.linspace(0, cells, n, endpoint=False); i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f)
    y = np.linspace(0, cells, m, endpoint=False); j = y.astype(int); e = y - j; e = e * e * (3 - 2 * e)
    a = g[j][:, i]; b = g[j][:, i + 1]; c = g[j + 1][:, i]; d = g[j + 1][:, i + 1]
    fx = f[None, :]; fy = e[:, None]
    return ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy - 0.5) * amp

def tex_wood(n=256, dark=(0.30, 0.15, 0.07), light=(0.58, 0.36, 0.19), rings=14):
    """Grain lines run vertically (along V)."""
    u = np.linspace(0, 1, n, endpoint=False)[None, :]; v = np.linspace(0, 1, n, endpoint=False)[:, None]
    warp = smooth_noise(n, 4, 0.06) + 0.012 * np.sin(v * 2 * np.pi * 2 + u * 3)
    f = (u + warp) * rings
    r = 0.5 + 0.5 * np.sin(f * 2 * np.pi + 0.5 * np.sin(f * 0.7)); r = r ** 3.0
    fib = RNG.normal(0, 1, (n, n))
    for _ in range(8): fib = (fib + np.roll(fib, 1, 0) + np.roll(fib, -1, 0)) / 3
    t = np.clip(0.42 + 0.30 * r + 0.10 * fib + smooth_noise(n, 3, 0.22), 0, 1)
    return np.array(dark)[None, None] * (1 - t[..., None]) + np.array(light)[None, None] * t[..., None]

def tex_fabric(n=128, base=(0.93, 0.85, 0.68), amp=0.06):
    u = np.arange(n)[None, :]; v = np.arange(n)[:, None]
    weave = 0.5 * (np.sin(u * np.pi / 2) * np.sin(v * np.pi / 2))
    t = 1 + amp * weave + RNG.normal(0, amp * 0.5, (n, n)) + smooth_noise(n, 4, amp * 1.5)
    return np.array(base)[None, None] * t[..., None]

def tmat(name, img, rough=0.6, tint=(1, 1, 1), metal=0.0, double=False):
    m = mat(name, tint, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = metal
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    m.use_backface_culling = not double
    return m

def pmat(name, rgb, rough=0.55, metal=0.0, double=False):
    m = mat(name, rgb, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal
    m.use_backface_culling = not double; return m

def glass():
    return pmat('LampGlass', (1.0, 0.86, 0.58), 0.3, double=True)

# ------------------------------------------------------------------ geometry helpers
def uv_wood(o, s=0.8, long_axis=None):
    """Tri-planar world-space UVs, grain (V) along the object's longest axis."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.verify()
    mw = o.matrix_world; r3 = mw.to_3x3()
    if long_axis is None:
        d = [max((mw @ v.co)[i] for v in bm.verts) - min((mw @ v.co)[i] for v in bm.verts) for i in range(3)]
        long_axis = d.index(max(d))
    off = RNG.random() * 3
    for f in bm.faces:
        n = r3 @ f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        rest = [i for i in range(3) if i != ax]
        if long_axis in rest: vv = long_axis; uu = [i for i in rest if i != long_axis][0]
        else: uu, vv = rest
        for l in f.loops:
            c = mw @ l.vert.co
            l[uv].uv = (c[uu] * s + off, c[vv] * s * 0.5 + off)
    bm.to_mesh(me); bm.free()

def uv_plane(o, axis='y', rect=(0, 0, 1, 1)):
    """Planar projection of the object's world bbox onto rect (u0,v0,u1,v1). axis y: u=x, v=z; z: u=x, v=y."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.verify()
    mw = o.matrix_world; ia, ib = (0, 2) if axis == 'y' else (0, 1) if axis == 'z' else (1, 2)
    cs = [mw @ v.co for v in bm.verts]
    a0 = min(c[ia] for c in cs); a1 = max(c[ia] for c in cs); b0 = min(c[ib] for c in cs); b1 = max(c[ib] for c in cs)
    for f in bm.faces:
        for l in f.loops:
            c = mw @ l.vert.co
            l[uv].uv = (rect[0] + (c[ia] - a0) / (a1 - a0) * (rect[2] - rect[0]),
                        rect[1] + (c[ib] - b0) / (b1 - b0) * (rect[3] - rect[1]))
    bm.to_mesh(me); bm.free()

def wbox(name, size, loc, m, bevel=0.012, segs=2, s=0.8):
    o = box(name, size, loc, m, bevel=bevel, segs=segs); uv_wood(o, s); return o

def sphere(name, r, loc, m, scale=(1, 1, 1), segs=14, rings=9, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=r, location=loc)
    o = bpy.context.object; o.name = name; o.scale = scale; o.rotation_euler = rot
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def rod(name, p0, p1, r, m, verts=8):
    p0 = Vector(p0); p1 = Vector(p1); d = p1 - p0
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(p0 + p1) / 2)
    o = bpy.context.object; o.name = name
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def rot(o, rx=0, ry=0, rz=0, pivot=None):
    """Rotate object (degrees) about a world pivot (default: its origin)."""
    e = Euler((math.radians(rx), math.radians(ry), math.radians(rz)))
    if pivot is not None:
        pv = Vector(pivot); o.location = pv + e.to_matrix() @ (o.location - pv)
    o.rotation_euler = e; return o

def frustum(name, w0, d0, w1, d1, z0, z1, m, loc=(0, 0, 0), bevel=0.02):
    """Box tapering from w0 x d0 at z0 to w1 x d1 at z1 (x by y)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [bm.verts.new((sx * w / 2, sy * d / 2, z)) for (w, d, z) in ((w0, d0, z0), (w1, d1, z1))
          for (sx, sy) in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    bm.faces.new(vs[3::-1]); bm.faces.new(vs[4:])
    for i in range(4):
        j = (i + 1) % 4; bm.faces.new((vs[i], vs[j], vs[4 + j], vs[4 + i]))
    bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'NONE'
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); o.data.materials.append(m); return o

def leaf(name, L, W, m, loc, rz=0, rx=0, fold=0.35, droop=0.25):
    """Single leaf from its base along local +Y; V-folded on the midrib, drooping tip."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); N = 7; rows = []
    for k in range(N + 1):
        t = k / N; w = W / 2 * (math.sin(math.pi * min(t * 1.08, 1)) ** 0.75) if 0 < k < N else 0.0
        y = t * L; z = -droop * L * t * t
        rows.append([bm.verts.new((-w, y, z + fold * w)), bm.verts.new((0, y, z)), bm.verts.new((w, y, z + fold * w))])
    for a, b in zip(rows, rows[1:]):
        for i in range(2):
            q = [a[i], a[i + 1], b[i + 1], b[i]]
            if len({id(v) for v in q}) == 4: bm.faces.new(q)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    # two-sided leaf: duplicate with reversed winding (single-sided material, no z-fight),
    # and give BOTH sides the same sky-biased normal so the side facing away from the sun
    # doesn't render near-black in the software WebGL preview/scene (cheap translucency).
    front = list(bm.faces)
    dup = bmesh.ops.duplicate(bm, geom=front + list({v for f in front for v in f.verts}) + list({e for f in front for e in f.edges}))
    back = [g for g in dup['geom'] if isinstance(g, bmesh.types.BMFace)]
    bmesh.ops.reverse_faces(bm, faces=back)
    bm.normal_update(); bm.to_mesh(me)
    rot = mathutils.Euler((math.radians(rx), 0, math.radians(rz))).to_matrix()
    up_local = rot.inverted() @ mathutils.Vector((0, 0, 1))
    nrm = {}
    for f in front:
        for v in f.verts: nrm.setdefault(v.co.to_tuple(5), mathutils.Vector()).__iadd__(f.normal)
    cust = []
    for v in me.vertices:
        n = nrm.get(v.co.to_tuple(5), mathutils.Vector((0, 0, 1))).normalized()
        cust.append((n * 0.55 + up_local * 0.8).normalized())
    bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (math.radians(rx), 0, math.radians(rz)); o.data.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    me.normals_split_custom_set_from_vertices(cust)
    return o

def lathe_c(name, prof, m, segs=32, loc=(0, 0, 0)):
    o = lathe(name, prof, m, segs, loc); return o

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); o = bpy.context.object; o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); return o

def join_all(name, exclude=()):
    ex = {e.name for e in exclude}
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name not in ex]
    o = join(objs, name); set_origin(o, (0, 0, 0)); return o

def tris():
    t = 0
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            for p in o.data.polygons: t += len(p.vertices) - 2
    return t

MANIFEST = []
def done(name, note):
    print(name, 'triangles', tris()); export(name); MANIFEST.append((name, note))

# ================================================================== in_rug
def tex_rug(W=3.0, H=2.0, px=512):
    h = int(px * H / W); u = (np.arange(px)[None, :] + 0.5) / px * W; v = (np.arange(h)[:, None] + 0.5) / h * H
    e = np.minimum(np.minimum(u, W - u), np.minimum(v, H - v))  # distance to edge (units)
    red = np.array((0.62, 0.17, 0.12)); navy = np.array((0.13, 0.17, 0.30)); cream = np.array((0.93, 0.85, 0.66))
    gold = np.array((0.88, 0.62, 0.22)); teal = np.array((0.16, 0.42, 0.42)); rust = np.array((0.78, 0.36, 0.16))
    img = np.zeros((h, px, 3)) + red
    def put(mask, c): img[mask] = c
    # field lattice of small diamonds
    fu = (u - W / 2) / 0.22; fv = (v - H / 2) / 0.22
    lat = (np.abs((fu % 1) - 0.5) + np.abs((fv % 1) - 0.5)) < 0.16
    put(lat, rust)
    lat2 = (np.abs((fu % 1) - 0.5) + np.abs((fv % 1) - 0.5)) < 0.07
    put(lat2, gold)
    # central medallion (layered diamonds + circle)
    du = np.abs(u - W / 2); dv = np.abs(v - H / 2); dm = du / 0.75 + dv / 0.55
    put(dm < 1.0, navy); put(dm < 0.86, cream); put(dm < 0.78, teal)
    put(dm < 0.62, gold); put(dm < 0.54, red)
    rr = np.hypot(du, dv); put(rr < 0.2, navy); put(rr < 0.15, gold); put(rr < 0.08, red)
    pet = (dm < 0.54) & (np.abs(np.sin(np.arctan2(dv, du) * 4)) * 0.18 + 0.2 > rr) & (rr > 0.2); put(pet, rust)
    # corner quarter-medallions
    cu = np.minimum(u, W - u); cv = np.minimum(v, H - v); dc = (cu + cv)
    put((dc < 0.75) & (e > 0.33), navy); put((dc < 0.62) & (e > 0.33), gold); put((dc < 0.55) & (e > 0.33), teal)
    # borders
    put(e < 0.34, cream); put(e < 0.31, navy)
    t = np.where(np.abs(u - W / 2) / W * 2 > np.abs(v - H / 2) / H * 2, v, u)  # run coordinate along each border
    bd = (np.abs(((t / 0.16) % 1) - 0.5) + np.abs((e - 0.21) / 0.16)) < 0.38
    put(bd & (e < 0.29) & (e > 0.12), gold)
    bd2 = (np.abs(((t / 0.16) % 1) - 0.5) + np.abs((e - 0.21) / 0.16)) < 0.18
    put(bd2 & (e < 0.29) & (e > 0.12), red)
    put(e < 0.12, cream); put(e < 0.095, red); put(e < 0.03, navy)
    # wool: fine noise + slight wear
    img *= (1 + RNG.normal(0, 0.05, (h, px)) + smooth_noise(px, 6, 0.12, h))[..., None]
    img *= (1 - 0.10 * np.clip(1 - rr / 1.2, 0, 1))[..., None]  # a little walked-on in the middle
    return img

def build_rug():
    reset()
    m = tmat('RugWool', make_img('RugTex', tex_rug()), 0.95)
    o = box('Rug', (3.0, 2.0, 0.02), (0, 0, 0.01), m, bevel=0.006, segs=1); uv_plane(o, 'z')
    fr = pmat('RugFringe', (0.92, 0.86, 0.72), 0.95)
    for sx in (-1, 1):
        for i in range(22):
            y = -0.92 + i * (1.84 / 21)
            f = box('Fringe', (0.12, 0.022, 0.008), (sx * (1.5 + 0.055), y, 0.005), fr, bevel=0)
            f.rotation_euler.z = math.radians(RNG.uniform(-8, 8))
    join_all('in_rug'); done('in_rug', 'patterned wool rug 3x2, flat; lay on floor (bedroom/hallway)')

# ================================================================== lamps
def shade(r0, r1, z0, z1, fabric, trim, segs=32, fringe=None):
    """Fabric shade (outer, LampGlass lit inner), with trim rings."""
    lathe('ShadeOut', [(r0, z0), (r1, z1)], fabric, segs)
    lathe('ShadeIn', [(r0 - 0.006, z0), (r1 - 0.006, z1)], glass(), segs)
    lathe('TrimB', [(r0 - 0.008, z0 - 0.008), (r0 + 0.012, z0 - 0.008), (r0 + 0.012, z0 + 0.018), (r0 - 0.008, z0 + 0.018)], trim, segs)
    lathe('TrimT', [(r1 - 0.008, z1 - 0.014), (r1 + 0.010, z1 - 0.014), (r1 + 0.010, z1 + 0.006), (r1 - 0.008, z1 + 0.006)], trim, segs)
    if fringe:
        for i in range(36):
            a = 2 * math.pi * i / 36
            cyl('Tassel', 0.007, 0.06, ((r0 + 0.006) * math.cos(a), (r0 + 0.006) * math.sin(a), z0 - 0.035), fringe, verts=5)

def build_lamp_table():
    reset()
    cer = pmat('Ceramic', (0.22, 0.48, 0.52), 0.25)
    brass = pmat('Brass', (0.86, 0.64, 0.30), 0.35, 0.6)
    fab = tmat('ShadeFabric', make_img('ShadeTex', tex_fabric(128, (0.95, 0.86, 0.66))), 0.9, double=True)
    trim = pmat('ShadeTrim', (0.55, 0.22, 0.14), 0.8)
    lathe('Base', [(0.001, 0), (0.13, 0), (0.14, 0.02), (0.13, 0.045), (0.10, 0.07), (0.15, 0.14), (0.18, 0.24),
                   (0.17, 0.32), (0.12, 0.40), (0.07, 0.45), (0.05, 0.48), (0.065, 0.50), (0.001, 0.505)], cer, 32)
    lathe('Band', [(0.181, 0.225), (0.186, 0.235), (0.186, 0.255), (0.181, 0.265)], brass, 32)
    lathe('Foot', [(0.001, 0), (0.145, 0), (0.15, 0.012), (0.145, 0.025), (0.001, 0.025)], brass, 32)
    cyl('Neck', 0.018, 0.12, (0, 0, 0.56), brass, 12)
    lathe('Socket', [(0.001, 0.6), (0.032, 0.6), (0.036, 0.62), (0.036, 0.67), (0.03, 0.68), (0.001, 0.68)], brass, 16)
    lathe('Bulb', [(0.001, 0.68), (0.02, 0.69), (0.05, 0.72), (0.06, 0.76), (0.05, 0.80), (0.02, 0.825), (0.001, 0.83)], glass(), 16)
    for s in (-1, 1): rod('Harp', (s * 0.03, 0, 0.64), (0, 0, 0.86), 0.005, brass, 6)
    sphere('Finial', 0.022, (0, 0, 0.88), brass, segs=10, rings=6)
    shade(0.27, 0.15, 0.58, 0.86, fab, trim)
    rod('Chain', (0.05, 0, 0.66), (0.05, 0, 0.56), 0.003, brass, 4); sphere('Pull', 0.01, (0.05, 0, 0.555), brass, segs=8, rings=5)
    join_all('in_lamp_table'); done('in_lamp_table', 'bedside/table lamp ~0.9 tall, teal ceramic base, cream fabric shade; LampGlass bulb + shade lining')

def build_lamp_floor():
    reset()
    brass = pmat('Brass', (0.80, 0.58, 0.28), 0.35, 0.6)
    dark = pmat('DarkMetal', (0.12, 0.10, 0.09), 0.4, 0.7)
    fab = tmat('ShadeFabric', make_img('ShadeTex', tex_fabric(128, (0.90, 0.70, 0.42))), 0.9, double=True)
    trim = pmat('ShadeTrim', (0.45, 0.18, 0.12), 0.8)
    lathe('Base', [(0.001, 0), (0.24, 0), (0.25, 0.015), (0.23, 0.04), (0.14, 0.07), (0.06, 0.09), (0.04, 0.11), (0.001, 0.11)], dark, 32)
    lathe('BaseRing', [(0.24, 0.035), (0.246, 0.042), (0.24, 0.05), (0.2, 0.05)], brass, 32)
    cyl('Pole', 0.02, 1.62, (0, 0, 0.11 + 0.81), brass, 12)
    for z in (0.6, 1.2):
        lathe('Knuckle', [(0.02, z - 0.03), (0.034, z - 0.02), (0.036, z), (0.034, z + 0.02), (0.02, z + 0.03)], brass, 16)
    lathe('Socket', [(0.001, 1.73), (0.04, 1.73), (0.045, 1.76), (0.045, 1.82), (0.001, 1.82)], brass, 16)
    lathe('Bulb', [(0.001, 1.82), (0.03, 1.835), (0.06, 1.87), (0.07, 1.92), (0.06, 1.96), (0.03, 1.985), (0.001, 1.99)], glass(), 16)
    for a in range(3):
        aa = 2 * math.pi * a / 3; rod('Spider', (0, 0, 1.80), (0.27 * math.cos(aa), 0.27 * math.sin(aa), 2.1), 0.005, brass, 5)
    shade(0.36, 0.28, 1.72, 2.14, fab, trim, fringe=trim)
    sphere('Finial', 0.03, (0, 0, 2.18), brass, segs=10, rings=6)
    join_all('in_lamp_floor'); done('in_lamp_floor', 'standing lamp ~2.2 tall, fringed drum shade; LampGlass bulb + lining; corner of bedroom/office')

# ================================================================== bookshelf
BOOKC = [(0.55, 0.12, 0.10), (0.14, 0.20, 0.38), (0.15, 0.34, 0.20), (0.80, 0.58, 0.18), (0.40, 0.24, 0.14),
         (0.88, 0.82, 0.66), (0.16, 0.42, 0.44), (0.38, 0.16, 0.32), (0.78, 0.38, 0.14), (0.25, 0.25, 0.27)]

def books_row(x0, x1, z, depth_back, bmats, gold, hmax, allow_stack=True):
    x = x0 + RNG.uniform(0, 0.03); placed_stack = not allow_stack
    while x < x1 - 0.05:
        if not placed_stack and RNG.random() < 0.18 and x1 - x > 0.32:
            n = RNG.integers(3, 6); zz = z
            for k in range(n):
                t = RNG.uniform(0.035, 0.06); w = RNG.uniform(0.22, 0.28); d = RNG.uniform(0.2, 0.26)
                b = box('BookFlat', (w, d, t), (x + 0.15 + RNG.uniform(-0.015, 0.015), depth_back - d / 2, zz + t / 2), bmats[RNG.integers(len(bmats))], bevel=0.004, segs=1)
                b.rotation_euler.z = math.radians(RNG.uniform(-6, 6)); zz += t
            x += 0.33; placed_stack = True; continue
        w = RNG.uniform(0.04, 0.095); h = min(RNG.uniform(0.2, 0.33), hmax); d = RNG.uniform(0.2, 0.28)
        if x + w > x1:
            w = x1 - x - 0.004
            if w < 0.035: break
        bm = bmats[RNG.integers(len(bmats))]
        lean = 0
        if RNG.random() < 0.08 and x1 - x > 0.3:  # leaning book
            lean = RNG.uniform(10, 22)
        b = box('Book', (w, d, h), (x + w / 2, depth_back - d / 2, z + h / 2), bm, bevel=0.005, segs=1)
        if RNG.random() < 0.45:
            for zb in (z + h * 0.82, z + h * 0.18):
                bb = box('Band', (w * 0.96, 0.006, 0.014), (x + w / 2, depth_back - d - 0.001, zb), gold, bevel=0)
        if lean:
            for o in [b] + ([bb] if False else []):
                pass
            rot(b, 0, lean, 0, pivot=(x + w, 0, z)); x += h * math.sin(math.radians(lean))
        x += w + (RNG.uniform(0.0, 0.004) if RNG.random() < 0.9 else RNG.uniform(0.015, 0.03))

def build_bookshelf():
    reset()
    wood = tmat('ShelfWood', make_img('ShelfWoodTex', tex_wood(256, (0.28, 0.15, 0.08), (0.55, 0.34, 0.18))), 0.6)
    back = pmat('ShelfBack', (0.22, 0.13, 0.08), 0.8)
    bmats = [pmat('Book%d' % i, c, 0.7) for i, c in enumerate(BOOKC)]
    gold = pmat('BookGold', (0.92, 0.72, 0.30), 0.35, 0.8)
    W, D, H = 1.4, 0.42, 2.2
    for s in (-1, 1): wbox('Side', (0.06, D, H - 0.06), (s * (W / 2 - 0.03), 0, (H - 0.06) / 2), wood)
    wbox('Top', (W + 0.08, D + 0.05, 0.05), (0, -0.02, H - 0.025), wood)
    wbox('Crown', (W + 0.02, D + 0.02, 0.04), (0, -0.01, H - 0.07), wood)
    wbox('Plinth', (W - 0.04, 0.03, 0.12), (0, -D / 2 + 0.02, 0.06), wood)
    box('Back', (W - 0.08, 0.02, H - 0.1), (0, D / 2 - 0.01, H / 2), back, bevel=0)
    ys = [0.12 + i * 0.4 for i in range(6)]  # shelf tops: 0.12,0.52,...2.12
    for i, z in enumerate(ys[:-1]): wbox('Shelf', (W - 0.1, D - 0.03, 0.035), (0, -0.01, z - 0.0175), wood)
    leafm = pmat('Leaf', (0.24, 0.48, 0.20), 0.6)
    potm = pmat('Pot', (0.78, 0.40, 0.24), 0.7)
    x0, x1 = -W / 2 + 0.065, W / 2 - 0.065
    for i, z in enumerate(ys[:-1]):
        hmax = 0.36
        if i == 4:   # top compartment: trailing plant on the right, books on the left
            books_row(x0, 0.2, z, D / 2 - 0.03, bmats, gold, hmax, False)
            lathe('PlantPot', [(0.001, z), (0.09, z), (0.11, z + 0.13), (0.12, z + 0.14), (0.12, z + 0.16), (0.001, z + 0.16)], potm, 20, (0.42, -0.02, 0))
            cyl('Soil', 0.105, 0.01, (0.42, -0.02, z + 0.155), back, 16)
            for k in range(26):
                a = RNG.uniform(0, 2 * math.pi); r = RNG.uniform(0.02, 0.09)
                trail = k > 12
                if trail:   # cascading over the front shelf edge
                    t = (k - 13) / 13; px = 0.42 + RNG.uniform(-0.18, 0.18); py = -D / 2 - 0.015
                    pz = z - 0.02 - t * 0.55
                    leaf('Ivy', 0.08, 0.07, leafm, (px, py, pz), rz=RNG.uniform(150, 210), rx=RNG.uniform(-60, -20), droop=0.1)
                else:
                    leaf('Ivy', 0.1, 0.08, leafm, (0.42 + r * math.cos(a), -0.02 + r * math.sin(a), z + 0.16),
                         rz=math.degrees(a) - 90, rx=RNG.uniform(10, 45), droop=0.3)
            # vine strands
            for px in (0.33, 0.47, 0.55):
                rod('Vine', (px, -D / 2 + 0.02, z + 0.14), (px + RNG.uniform(-0.06, 0.06), -D / 2 - 0.01, z - 0.5), 0.004, leafm, 4)
        elif i == 2:  # middle: books, then a small globe and a framed photo
            books_row(x0, 0.25, z, D / 2 - 0.03, bmats, gold, hmax)
            cyl('GlobeStand', 0.07, 0.02, (0.42, -0.02, z + 0.01), gold, 16)
            rod('GlobeAxis', (0.42, -0.02, z + 0.02), (0.42, -0.02, z + 0.2), 0.006, gold, 6)
            sphere('Globe', 0.09, (0.42, -0.02, z + 0.12), pmat('GlobeSea', (0.25, 0.45, 0.62), 0.4), segs=16, rings=10)
            sphere('GlobeLand', 0.0915, (0.42, -0.02, z + 0.12), pmat('GlobeLand', (0.75, 0.66, 0.38), 0.6), scale=(0.6, 1, 0.75), segs=12, rings=8, rot=(0.4, 0.3, 0.8))
            ph = wbox('PhotoFrame', (0.16, 0.02, 0.2), (0.6, -0.05, z + 0.1), wood)
            rot(ph, -10, 0, -12)
            pic = box('Photo', (0.12, 0.004, 0.155), (0.6, -0.062, z + 0.1), pmat('PhotoPic', (0.55, 0.62, 0.68), 0.5), bevel=0)
            rot(pic, -10, 0, -12, pivot=ph.location)
        else:
            books_row(x0, x1, z, D / 2 - 0.03, bmats, gold, hmax)
    # bookends on bottom shelf
    join_all('in_bookshelf_full'); done('in_bookshelf_full', 'tall bookshelf 1.4x0.42x2.2 packed with books, globe, photo, trailing ivy; against a wall, front -Y')

# ================================================================== toy box
def tex_toyfront():
    im = Image.new('RGB', (512, 224), (86, 140, 196)); g = ImageDraw.Draw(im)
    g.rectangle((8, 8, 503, 215), outline=(246, 236, 210), width=6)
    r = np.random.default_rng(3)
    for i in range(20):
        x, y = r.integers(20, 492), r.integers(20, 204); s = r.integers(5, 11)
        pts = [(x + s * math.cos(a * math.pi / 5 - math.pi / 2) * (1 if a % 2 == 0 else 0.45),
                y + s * math.sin(a * math.pi / 5 - math.pi / 2) * (1 if a % 2 == 0 else 0.45)) for a in range(10)]
        g.polygon(pts, fill=(250, 214, 92))
    cols = [(220, 60, 50), (250, 196, 50), (80, 180, 90), (240, 130, 40)]
    f = font(120)
    for i, ch in enumerate('TOYS'):
        x = 70 + i * 100; bx = g.textbbox((0, 0), ch, font=f)
        g.text((x + 4, 40 + 5 - (i % 2) * 10), ch, font=f, fill=(40, 50, 90))
        g.text((x, 40 - (i % 2) * 10), ch, font=f, fill=cols[i])
    return im

def tex_blocks():
    im = Image.new('RGB', (384, 128)); g = ImageDraw.Draw(im)
    for i, (ch, c, bg) in enumerate([('A', (210, 50, 40), (236, 92, 70)), ('B', (40, 80, 180), (90, 140, 220)), ('C', (40, 140, 60), (110, 190, 100))]):
        g.rectangle((i * 128, 0, i * 128 + 127, 127), fill=bg)
        g.rectangle((i * 128 + 12, 12, i * 128 + 115, 115), fill=(246, 238, 214))
        f = font(84); bb = g.textbbox((0, 0), ch, font=f)
        g.text((i * 128 + 64 - (bb[2] + bb[0]) / 2, 64 - (bb[3] + bb[1]) / 2), ch, font=f, fill=c)
    return im

def build_toy_box():
    reset()
    body = pmat('ToyPaint', (0.22, 0.46, 0.82), 0.5)
    trimm = pmat('ToyTrim', (0.96, 0.92, 0.80), 0.5)
    yel = pmat('ToyYellow', (0.98, 0.78, 0.22), 0.5)
    front = tmat('ToyFront', make_img('ToyFrontTex', tex_toyfront()), 0.55)
    inside = pmat('ToyInside', (0.22, 0.17, 0.14), 0.9)
    W, D, H = 1.1, 0.6, 0.6
    box('Bottom', (W, D, 0.05), (0, 0, 0.1), body, 0.01, 1)
    for s in (-1, 1):
        box('WallS', (0.05, D, H - 0.08), (s * (W / 2 - 0.025), 0, 0.08 + (H - 0.08) / 2), body, 0.012, 1)
    box('WallF', (W - 0.1, 0.05, H - 0.08), (0, -D / 2 + 0.025, 0.08 + (H - 0.08) / 2), body, 0.012, 1)
    box('WallB', (W - 0.1, 0.05, H - 0.08), (0, D / 2 - 0.025, 0.08 + (H - 0.08) / 2), body, 0.012, 1)
    fp = box('FrontPanel', (0.94, 0.012, 0.41), (0, -D / 2 - 0.004, 0.33), front, bevel=0.004, segs=1); uv_plane(fp, 'y')
    for sx in (-1, 1):
        for sy in (-1, 1):
            box('Post', (0.08, 0.08, H), (sx * (W / 2 - 0.02), sy * (D / 2 - 0.02), H / 2 + 0.02), trimm, 0.02, 2)
            sphere('Foot', 0.045, (sx * (W / 2 - 0.02), sy * (D / 2 - 0.02), 0.045), yel, segs=10, rings=6)
    box('RimF', (W, 0.07, 0.04), (0, -D / 2 + 0.01, H + 0.0), trimm, 0.012, 1)
    box('RimB', (W, 0.07, 0.04), (0, D / 2 - 0.01, H + 0.0), trimm, 0.012, 1)
    for s in (-1, 1): box('RimS', (0.07, D, 0.04), (s * (W / 2 - 0.01), 0, H), trimm, 0.012, 1)
    box('Fill', (W - 0.1, D - 0.1, 0.02), (0, 0, H - 0.17), inside, bevel=0)
    # lid open past vertical, hinged at the back top edge
    piv = (0, D / 2, H + 0.02)
    lid = [box('Lid', (W + 0.04, D + 0.04, 0.05), (0, 0, H + 0.045), body, 0.015, 2),
           box('LidTrim', (W - 0.12, D - 0.12, 0.02), (0, 0, H + 0.075), trimm, 0.008, 1),
           sphere('LidStar', 0.07, (0, 0, H + 0.085), yel, scale=(1, 1, 0.25), segs=10, rings=5),
           box('LidUnder', (W - 0.16, D - 0.16, 0.02), (0, 0, H + 0.012), trimm, 0.008, 1),
           box('LidUnderIn', (W - 0.26, D - 0.26, 0.02), (0, 0, H + 0.004), body, 0.008, 1),
           sphere('LidUnderStar', 0.08, (0, 0, H + 0.0), yel, scale=(1, 1, 0.25), segs=10, rings=5)]
    for o in lid: rot(o, -108, 0, 0, pivot=piv)
    for s in (-1, 1): cyl('Hinge', 0.018, 0.08, (s * 0.35, D / 2 + 0.01, H + 0.02), pmat('Brass', (0.8, 0.6, 0.3), 0.35, 0.6), 8, rot=(0, math.pi / 2, 0))
    # --- toys
    fur = pmat('BearFur', (0.62, 0.40, 0.22), 0.9); muz = pmat('BearMuzzle', (0.88, 0.74, 0.55), 0.9)
    blk = pmat('Black', (0.05, 0.04, 0.04), 0.3)
    bx, by, bz = -0.28, 0.06, H + 0.07
    sphere('BearHead', 0.13, (bx, by, bz), fur, scale=(1, 0.92, 0.95))
    for s in (-1, 1):
        sphere('BearEar', 0.05, (bx + s * 0.1, by + 0.01, bz + 0.1), fur, scale=(1, 0.6, 1))
        sphere('BearEarIn', 0.03, (bx + s * 0.1, by - 0.015, bz + 0.1), muz, scale=(1, 0.5, 1))
        sphere('BearEye', 0.016, (bx + s * 0.045, by - 0.115, bz + 0.03), blk, segs=8, rings=6)
    sphere('BearMuzzle', 0.055, (bx, by - 0.11, bz - 0.03), muz, scale=(1.1, 0.8, 0.85))
    sphere('BearNose', 0.02, (bx, by - 0.155, bz - 0.01), blk, scale=(1.3, 1, 0.9), segs=8, rings=6)
    rod('BearArm', (bx + 0.07, by - 0.06, H - 0.06), (bx + 0.1, -D / 2 - 0.02, H + 0.03), 0.045, fur, 10)
    sphere('BearArmEnd', 0.045, (bx + 0.07, by - 0.06, H - 0.06), fur, segs=10, rings=6)
    sphere('BearPaw', 0.05, (bx + 0.1, -D / 2 - 0.035, H + 0.0), fur, scale=(1, 0.9, 1.2), segs=10, rings=6)
    sphere('BearPad', 0.03, (bx + 0.1, -D / 2 - 0.075, H - 0.01), muz, scale=(1, 0.4, 1), segs=8, rings=5)
    sphere('BearBody', 0.15, (bx, by + 0.02, H - 0.1), fur)
    # ball
    sphere('Ball', 0.11, (0.05, 0.08, H - 0.05), pmat('BallRed', (0.88, 0.22, 0.18), 0.35))
    cyl('BallBand', 0.112, 0.05, (0.05, 0.08, H - 0.05), pmat('BallWhite', (0.97, 0.95, 0.9), 0.35), 20, rot=(0.5, 0.3, 0))
    # rocket toy leaning out
    rk = [lathe('Rocket', [(0.001, 0), (0.04, 0.0), (0.05, 0.05), (0.05, 0.25), (0.04, 0.31), (0.02, 0.35), (0.001, 0.37)], trimm, 16, (0.3, 0.12, H - 0.15)),
          sphere('RocketNose', 0.032, (0.3, 0.12, H - 0.15 + 0.32), pmat('RocketRed', (0.85, 0.2, 0.15), 0.4), scale=(1, 1, 1.4)),
          sphere('RocketWin', 0.02, (0.3, 0.12 - 0.045, H - 0.15 + 0.2), pmat('RocketWin', (0.3, 0.6, 0.85), 0.2), scale=(1, 0.4, 1))]
    for k in range(3):
        a = 2 * math.pi * k / 3 + 0.4
        rk.append(box('Fin', (0.05, 0.012, 0.09), (0.3 + 0.06 * math.cos(a), 0.12 + 0.06 * math.sin(a), H - 0.15 + 0.04), pmat('RocketRed', (0.85, 0.2, 0.15), 0.4), bevel=0.004, segs=1))
        rk[-1].rotation_euler.z = a
    for o in rk: rot(o, 0, 28, 0, pivot=(0.3, 0.12, H - 0.15))
    # wooden letter blocks (inside, on the rim and on the floor)
    bt = tmat('Blocks', make_img('BlocksTex', tex_blocks()), 0.6)
    for k, (p, rz, rx) in enumerate([((0.33, -0.12, H - 0.08), 20, 0), ((0.62, -0.42, 0.065), -12, 0), ((0.78, -0.3, 0.065), 30, 0)]):
        b = box('Block', (0.13, 0.13, 0.13), p, bt, bevel=0.012, segs=1); uv_plane(b, 'y', (k / 3, 0, (k + 1) / 3, 1))
        rot(b, rx, 0, rz)
    # drum
    cyl('Drum', 0.09, 0.1, (-0.05, -0.12, H - 0.08), pmat('DrumRed', (0.75, 0.18, 0.16), 0.5), 16, rot=(0.3, 0, 0))
    cyl('DrumSkin', 0.092, 0.02, (-0.05, -0.135, H - 0.03), trimm, 16, rot=(0.3, 0, 0))
    join_all('in_toy_box'); done('in_toy_box', "kid's painted toy chest 1.1x0.6 (0.6 tall, lid open back to ~1.2), teddy/ball/rocket/blocks peeking + 2 blocks on floor in front-right")

# ================================================================== poster
def tex_poster():
    w, h = 360, 512; im = Image.new('RGB', (w, h)); g = ImageDraw.Draw(im)
    for y in range(h):
        t = y / h; g.line([(0, y), (w, y)], fill=(int(18 + 60 * t), int(22 + 14 * t), int(66 + 40 * t)))
    r = np.random.default_rng(5)
    for i in range(160):
        x, y = r.integers(0, w), r.integers(0, 380); s = r.choice([1, 1, 1, 2, 3])
        g.ellipse((x - s / 2, y - s / 2, x + s / 2, y + s / 2), fill=(255, 250, 220))
    # ringed planet
    cx, cy, R = 250, 135, 58
    g.ellipse((cx - 105, cy - 22, cx + 105, cy + 22), outline=(236, 200, 140), width=7)
    g.ellipse((cx - R, cy - R, cx + R, cy + R), fill=(230, 132, 60))
    for k, yy in enumerate(range(cy - 40, cy + 50, 16)):
        hw = int(math.sqrt(max(R * R - (yy - cy) ** 2, 0)))
        g.line([(cx - hw + 3, yy), (cx + hw - 3, yy)], fill=(196, 92, 44) if k % 2 else (246, 170, 92), width=6)
    g.arc((cx - 105, cy - 22, cx + 105, cy + 22), 0, 180, fill=(236, 200, 140), width=7)
    # moon
    g.ellipse((40, 60, 100, 120), fill=(210, 210, 200))
    for (x, y, s) in [(60, 80, 9), (80, 100, 6), (55, 104, 5)]: g.ellipse((x - s, y - s, x + s, y + s), fill=(176, 176, 166))
    # rocket with flame
    rx, ry = 120, 300
    g.polygon([(rx - 26, ry + 40), (rx - 50, ry + 80), (rx - 26, ry + 70)], fill=(220, 50, 40))
    g.polygon([(rx + 26, ry + 40), (rx + 50, ry + 80), (rx + 26, ry + 70)], fill=(220, 50, 40))
    g.polygon([(rx - 14, ry + 74), (rx, ry + 130), (rx + 14, ry + 74)], fill=(255, 180, 40))
    g.polygon([(rx - 7, ry + 74), (rx, ry + 108), (rx + 7, ry + 74)], fill=(255, 245, 180))
    g.rounded_rectangle((rx - 26, ry - 40, rx + 26, ry + 76), 20, fill=(240, 236, 226))
    g.polygon([(rx - 26, ry - 30), (rx, ry - 92), (rx + 26, ry - 30)], fill=(220, 50, 40))
    g.ellipse((rx - 14, ry - 18, rx + 14, ry + 10), fill=(60, 120, 200), outline=(150, 150, 160), width=4)
    # moon surface + dinosaur astronaut
    g.ellipse((-80, 360, 440, 560), fill=(150, 146, 150)); g.ellipse((200, 400, 240, 416), fill=(120, 116, 122))
    dx, dy = 255, 360
    g.ellipse((dx - 36, dy - 20, dx + 36, dy + 22), fill=(90, 170, 80))         # body
    g.polygon([(dx + 30, dy - 4), (dx + 80, dy + 12), (dx + 30, dy + 14)], fill=(90, 170, 80))  # tail
    g.rectangle((dx - 26, dy - 52, dx - 8, dy - 6), fill=(90, 170, 80))          # neck
    g.ellipse((dx - 46, dy - 74, dx - 4, dy - 44), fill=(90, 170, 80))           # head
    g.ellipse((dx - 54, dy - 82, dx + 4, dy - 36), outline=(220, 240, 255), width=3)  # helmet
    g.ellipse((dx - 34, dy - 66, dx - 26, dy - 58), fill=(20, 20, 20))
    for lx in (-22, 14): g.rectangle((dx + lx, dy + 14, dx + lx + 10, dy + 34), fill=(70, 140, 64))
    for k in range(4): g.polygon([(dx - 18 + k * 14, dy - 18 - (k == 1) * 2), (dx - 11 + k * 14, dy - 30), (dx - 4 + k * 14, dy - 16)], fill=(240, 160, 50))
    # title
    f = font(66); t = 'SPACE'; bb = g.textbbox((0, 0), t, font=f)
    g.text(((w - bb[2]) / 2 + 3, 418 + 3), t, font=f, fill=(60, 20, 30)); g.text(((w - bb[2]) / 2, 418), t, font=f, fill=(255, 208, 60))
    f2 = font(20); t = 'EXPLORE THE STARS'; bb = g.textbbox((0, 0), t, font=f2)
    g.text(((w - bb[2]) / 2, 488), t, font=f2, fill=(250, 240, 220))
    return im

def build_poster():
    reset()
    frame = tmat('PosterFrame', make_img('PosterFrameTex', tex_wood(128, (0.12, 0.07, 0.04), (0.30, 0.18, 0.10))), 0.5)
    matm = pmat('PosterMat', (0.95, 0.92, 0.85), 0.8)
    art = tmat('PosterArt', make_img('PosterArtTex', tex_poster()), 0.6)
    W, H, d = 1.0, 1.36, 0.045
    for s in (-1, 1):
        wbox('FrameV', (0.06, d, H), (s * (W / 2 - 0.03), -d / 2, 0), frame, 0.01, 2)
        wbox('FrameH', (W, d, 0.06), (0, -d / 2, s * (H / 2 - 0.03)), frame, 0.01, 2)
    box('Mat', (W - 0.1, 0.01, H - 0.1), (0, -0.012, 0), matm, bevel=0)
    a = box('Art', (0.8, 0.006, 0.8 * 512 / 360), (0, -0.02, 0), art, bevel=0); uv_plane(a, 'y')
    pin = pmat('Pin', (0.8, 0.2, 0.15), 0.4)
    join_all('in_poster'); done('in_poster', 'framed kids space poster 1.0x1.36, back on y=0 plane, origin at centre; hang on bedroom wall (front -Y)')

# ================================================================== wardrobe
def build_wardrobe():
    reset()
    wood = tmat('WardrobeWood', make_img('WardWoodTex', tex_wood(256, (0.22, 0.11, 0.06), (0.46, 0.27, 0.14), 18)), 0.55)
    dark = pmat('WardrobeInside', (0.08, 0.06, 0.05), 0.9)
    brass = pmat('Brass', (0.85, 0.63, 0.30), 0.35, 0.6)
    W, D, H = 1.6, 0.7, 2.6
    for s in (-1, 1): wbox('Side', (0.06, D, H - 0.25), (s * (W / 2 - 0.03), 0, 0.12 + (H - 0.25) / 2), wood)
    for s in (-1, 1):
        for t in (-1, 1): wbox('Foot', (0.12, 0.12, 0.12), (s * (W / 2 - 0.08), t * (D / 2 - 0.08), 0.06), wood, 0.02)
    wbox('Plinth', (W + 0.02, D + 0.02, 0.1), (0, 0, 0.17), wood, 0.015)
    wbox('Top', (W + 0.04, D + 0.04, 0.06), (0, 0, H - 0.15), wood)
    wbox('Crown1', (W + 0.1, D + 0.08, 0.05), (0, -0.02, H - 0.095), wood)
    wbox('Crown2', (W + 0.16, D + 0.11, 0.07), (0, -0.035, H - 0.035), wood)
    box('Inside', (W - 0.12, 0.02, H - 0.55), (0, D / 2 - 0.03, 0.55 + (H - 0.55) / 2 - 0.1), dark, bevel=0)
    box('InFloor', (W - 0.12, D - 0.06, 0.02), (0, 0, 0.6), dark, bevel=0)
    box('InTop', (W - 0.12, D - 0.06, 0.02), (0, 0, H - 0.2), dark, bevel=0)
    rod('Rail', (-W / 2 + 0.06, 0, H - 0.35), (W / 2 - 0.06, 0, H - 0.35), 0.015, brass, 8)
    for k, (x, c) in enumerate([(-0.45, (0.25, 0.3, 0.45)), (-0.2, (0.55, 0.2, 0.18)), (0.2, (0.3, 0.32, 0.26))]):
        frustum('Hung', 0.38, 0.1, 0.44, 0.12, H - 1.3, H - 0.45, pmat('Cloth%d' % k, c, 0.9), (x, 0, 0), 0.02)
    # drawers
    for k, z in enumerate((0.38,)):
        wbox('Drawer', (W - 0.14, 0.04, 0.3), (0, -D / 2 - 0.0, z), wood, 0.015)
        wbox('DrawerPanel', (W - 0.3, 0.02, 0.2), (0, -D / 2 - 0.025, z), wood, 0.01)
        for s in (-1, 1):
            rod('Handle', (s * 0.4 - 0.07, -D / 2 - 0.06, z), (s * 0.4 + 0.07, -D / 2 - 0.06, z), 0.012, brass, 8)
            for e in (-1, 1): rod('HandlePost', (s * 0.4 + e * 0.06, -D / 2 - 0.03, z), (s * 0.4 + e * 0.06, -D / 2 - 0.065, z), 0.009, brass, 6)
    wbox('MidRail', (W - 0.08, 0.05, 0.06), (0, -D / 2 + 0.02, 0.56), wood)
    # doors: separate nodes Door_L / Door_R, origins on their hinge axes (rotate about Y in three.js to open)
    dz0, dz1 = 0.6, H - 0.2; dh = dz1 - dz0; dw = (W - 0.12) / 2
    doors = []
    for s, nm in ((-1, 'Door_L'), (1, 'Door_R')):
        cx = s * dw / 2; parts = [wbox(nm, (dw - 0.01, 0.045, dh), (cx, -D / 2 - 0.005, dz0 + dh / 2), wood, 0.015)]
        for (pz, ph) in ((dz0 + 0.12, dh * 0.55), (dz0 + 0.12 + dh * 0.55 + 0.1, dh * 0.45 - 0.34)):
            parts.append(wbox('PanelRaise', (dw - 0.2, 0.02, ph), (cx, -D / 2 - 0.035, pz + ph / 2), wood, 0.012))
            for e in (-1, 1):
                parts.append(wbox('Mould', (dw - 0.14, 0.015, 0.03), (cx, -D / 2 - 0.03, pz + ph / 2 + e * (ph / 2 + 0.02)), wood, 0.006, 1))
                parts.append(wbox('Mould', (0.03, 0.015, ph + 0.07), (cx + e * (dw / 2 - 0.07), -D / 2 - 0.03, pz + ph / 2), wood, 0.006, 1))
        kx = cx - s * (dw / 2 - 0.08); kz = dz0 + dh * 0.5
        parts.append(sphere('Knob', 0.028, (kx, -D / 2 - 0.06, kz), brass, scale=(1, 0.8, 1), segs=10, rings=7))
        parts.append(cyl('KnobStem', 0.012, 0.03, (kx, -D / 2 - 0.035, kz), brass, 8, rot=(math.pi / 2, 0, 0)))
        if s == 1:
            parts.append(box('Escutcheon', (0.04, 0.008, 0.08), (kx, -D / 2 - 0.03, kz - 0.1), brass, bevel=0.004, segs=1))
            parts.append(box('Keyhole', (0.01, 0.004, 0.03), (kx, -D / 2 - 0.035, kz - 0.1), dark, bevel=0))
        d = join(parts, nm); set_origin(d, (s * dw, -D / 2 - 0.005, dz0)); doors.append(d)
    join_all('in_wardrobe_body', exclude=doors)
    done('in_wardrobe', 'walnut wardrobe 1.6x0.7x2.6 (crown wider); nodes Door_L/Door_R pivot at hinge (outer edges) -> rotate about Y to open, dark interior with hanging clothes')

# ================================================================== coat rack
def build_coat_rack():
    reset()
    wood = tmat('RackWood', make_img('RackWoodTex', tex_wood(128, (0.25, 0.13, 0.07), (0.50, 0.30, 0.16))), 0.5)
    brass = pmat('Brass', (0.82, 0.62, 0.30), 0.35, 0.6)
    lathe('Pole', [(0.045, 0.12), (0.04, 0.3), (0.035, 1.7), (0.04, 1.86), (0.05, 1.9), (0.001, 1.92)], wood, 14)
    lathe('Collar', [(0.06, 0.08), (0.07, 0.12), (0.06, 0.2), (0.04, 0.25)], wood, 14)
    sphere('Top', 0.055, (0, 0, 1.95), wood, segs=12, rings=8)
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2; c, s = math.cos(a), math.sin(a)
        rod('Leg', (0.05 * c, 0.05 * s, 0.2), (0.34 * c, 0.34 * s, 0.03), 0.025, wood, 8)
        sphere('LegFoot', 0.035, (0.34 * c, 0.34 * s, 0.036), wood, segs=8, rings=6)
    for k in range(6):
        a = k * math.pi / 3 + math.pi / 6; c, s = math.cos(a), math.sin(a); z = 1.74 if k % 2 else 1.64
        rod('Hook', (0.03 * c, 0.03 * s, z), (0.17 * c, 0.17 * s, z + 0.09), 0.011, brass, 6)
        sphere('HookTip', 0.018, (0.17 * c, 0.17 * s, z + 0.09), brass, segs=8, rings=5)
    # trench coat hanging on the front hook
    coat = pmat('CoatTan', (0.60, 0.46, 0.28), 0.85); coatd = pmat('CoatDark', (0.42, 0.30, 0.17), 0.85)
    btn = pmat('CoatButton', (0.18, 0.12, 0.08), 0.4)
    cy0 = -0.2
    frustum('CoatBody', 0.58, 0.24, 0.42, 0.16, 0.5, 1.56, coat, (0, cy0, 0), 0.04)
    frustum('CoatShoulder', 0.46, 0.17, 0.24, 0.12, 1.5, 1.68, coat, (0, cy0, 0), 0.04)
    box('CoatFlap', (0.03, 0.02, 0.9), (0.02, cy0 - 0.11, 1.0), coatd, 0.008, 1).rotation_euler.x = math.radians(-4)
    for s in (-1, 1):
        sphere('ShoulderPad', 0.09, (s * 0.22, cy0, 1.56), coat, scale=(1, 0.95, 0.7), segs=12, rings=7)
        frustum('Sleeve', 0.14, 0.14, 0.12, 0.13, 0.84, 1.56, coat, (s * 0.29, cy0 + 0.01, 0), 0.035)
        box('Cuff', (0.15, 0.15, 0.06), (s * 0.29, cy0 + 0.01, 0.86), coatd, 0.02, 1)
        box('SleeveStrap', (0.15, 0.15, 0.03), (s * 0.29, cy0 + 0.01, 0.95), coatd, 0.01, 1)
        lap = box('Lapel', (0.11, 0.03, 0.3), (s * 0.085, cy0 - 0.095, 1.44), coatd, 0.012, 1); lap.rotation_euler.y = math.radians(-s * 16)
        box('Epaulette', (0.14, 0.06, 0.02), (s * 0.2, cy0, 1.635), coatd, 0.008, 1)
        box('Pocket', (0.13, 0.02, 0.11), (s * 0.16, cy0 - 0.125, 0.82), coatd, 0.01, 1)
        for z in (1.28, 1.14):
            sphere('Button', 0.02, (s * 0.09, cy0 - 0.1, z), btn, scale=(1, 0.5, 1), segs=8, rings=5)
    box('Collar', (0.3, 0.12, 0.08), (0, cy0 - 0.02, 1.66), coatd, 0.03, 2)
    box('Belt', (0.53, 0.235, 0.06), (0, cy0, 1.0), coatd, 0.02, 1)
    box('Buckle', (0.08, 0.02, 0.07), (0, cy0 - 0.122, 1.0), brass, 0.008, 1)
    for s in (-1, 1): rod('BeltEnd', (0.03 * s, cy0 - 0.125, 0.98), (0.08 * s, cy0 - 0.135, 0.8), 0.018, coatd, 6)
    # fedora on the top knob, tilted
    hat = pmat('HatFelt', (0.22, 0.18, 0.15), 0.85, double=True); band = pmat('HatBand', (0.08, 0.06, 0.05), 0.6)
    hp = [lathe('HatBrim', [(0.06, 0.0), (0.2, -0.005), (0.23, 0.015), (0.2, 0.012), (0.06, 0.02)], hat, 28, (0.04, 0.0, 1.95)),
          lathe('HatCrown', [(0.12, 0.0), (0.125, 0.06), (0.115, 0.12), (0.06, 0.14), (0.001, 0.125)], hat, 28, (0.04, 0.0, 1.95)),
          lathe('HatBand', [(0.124, 0.006), (0.128, 0.008), (0.127, 0.04), (0.122, 0.042)], band, 28, (0.04, 0.0, 1.95))]
    for o in hp: rot(o, 8, 10, 0, pivot=(0, 0, 1.95))
    # red scarf on a back hook
    sc = pmat('Scarf', (0.66, 0.14, 0.12), 0.9)
    for s in (-1, 1):
        b = box('Scarf', (0.1, 0.025, 0.7), (0.12 + s * 0.05, 0.12, 1.36), sc, 0.012, 1); b.rotation_euler.y = math.radians(s * 4)
    join_all('in_coat_rack'); done('in_coat_rack', "coat tree ~2.1 tall with inspector's tan trench coat (front), fedora on top, red scarf; hallway/office")

# ================================================================== shoe rack
def shoe(x, y, z, kind, m, sole, s=1.0, ry=0):
    parts = []
    L, Wd = 0.27 * s, 0.1 * s
    parts.append(box('Sole', (Wd, L, 0.025 * s), (x, y, z + 0.0125 * s), sole, 0.01 * s, 1))
    parts.append(box('Upper', (Wd * 0.94, L * 0.62, 0.075 * s), (x, y + L * 0.17, z + 0.06 * s), m, 0.03 * s, 2))
    parts.append(sphere('Toe', 0.05 * s, (x, y - L * 0.27, z + 0.04 * s), m, scale=(0.95, 1.4, 0.72), segs=10, rings=6))
    if kind == 'sneaker':
        parts.append(box('Laces', (Wd * 0.5, L * 0.3, 0.01), (x, y - 0.02 * s, z + 0.098 * s), sole, 0.004, 1))
        parts.append(box('Stripe', (Wd * 0.98, L * 0.25, 0.018 * s), (x, y + 0.02 * s, z + 0.055 * s), sole, 0.006, 1))
    if kind in ('boot', 'rain'):
        hgt = 0.2 if kind == 'boot' else 0.24
        parts.append(box('Shaft', (Wd * 0.92, L * 0.42, hgt * s), (x, y + L * 0.22, z + (0.06 + hgt / 2) * s), m, 0.03 * s, 2))
        if kind == 'boot': parts.append(box('Heel', (Wd, L * 0.25, 0.03 * s), (x, y + L * 0.38, z + 0.015 * s), sole, 0.006, 1))
    for p in parts: rot(p, 0, 0, ry, pivot=(x, y, z))
    return parts

def build_shoe_rack():
    reset()
    wood = tmat('ShoeRackWood', make_img('ShoeWoodTex', tex_wood(128, (0.42, 0.27, 0.14), (0.70, 0.52, 0.32))), 0.6)
    W, D, H = 1.0, 0.36, 0.55
    for s in (-1, 1): wbox('Side', (0.04, D, H), (s * (W / 2 - 0.02), 0, H / 2), wood)
    wbox('Top', (W + 0.04, D + 0.02, 0.035), (0, 0, H + 0.0175), wood)
    for z in (0.08, 0.3):
        for k in range(5):
            y = -D / 2 + 0.04 + k * (D - 0.08) / 4
            rod('Slat', (-W / 2 + 0.04, y, z), (W / 2 - 0.04, y, z), 0.014, wood, 8)
    sole = pmat('SoleWhite', (0.94, 0.92, 0.88), 0.6); soled = pmat('SoleDark', (0.12, 0.09, 0.07), 0.7)
    brown = pmat('Leather', (0.40, 0.22, 0.12), 0.45); yel = pmat('RainYellow', (0.98, 0.78, 0.18), 0.35)
    red = pmat('SneakerRed', (0.82, 0.20, 0.17), 0.6); blue = pmat('SneakerBlue', (0.24, 0.42, 0.75), 0.6)
    black = pmat('ShoeBlack', (0.08, 0.07, 0.07), 0.3); pink = pmat('Slipper', (0.92, 0.62, 0.66), 0.95)
    zb, zt = 0.094, 0.314
    for dx in (-0.06, 0.06): shoe(-0.3 + dx, -0.02, zb, 'boot', brown, soled, 1.0, RNG.uniform(-4, 4))
    for dx in (-0.05, 0.05): shoe(0.05 + dx, -0.03, zb, 'rain', yel, soled, 0.8, RNG.uniform(-6, 6))
    shoe(0.33, -0.02, zb, 'plain', black, soled, 1.0, 8); shoe(0.39, 0.0, zb, 'plain', black, soled, 1.0, -3)
    for dx in (-0.06, 0.06): shoe(-0.3 + dx, -0.02, zt, 'sneaker', red, sole, 1.0, RNG.uniform(-5, 5))
    for dx in (-0.05, 0.05): shoe(0.02 + dx, -0.03, zt, 'sneaker', blue, sole, 0.8, RNG.uniform(-5, 5))
    for dx in (-0.06, 0.06): shoe(0.32 + dx, -0.02, zt, 'plain', pink, pink, 0.95, RNG.uniform(-8, 8))
    # a pair kicked off in front on the floor
    shoe(-0.15, -0.38, 0.0, 'sneaker', blue, sole, 0.8, 25); shoe(0.0, -0.45, 0.0, 'sneaker', blue, sole, 0.8, -40)
    join_all('in_shoe_rack'); done('in_shoe_rack', 'two-tier slatted shoe bench 1.0x0.36x0.57 with boots, rain boots, sneakers, slippers + kid sneakers kicked off in front; hallway by the door')

# ================================================================== plant pot
def build_plant_pot():
    reset()
    pot = pmat('Terracotta', (0.74, 0.38, 0.22), 0.8); potd = pmat('TerracottaDark', (0.60, 0.29, 0.17), 0.8)
    soil = pmat('Soil', (0.18, 0.12, 0.08), 1.0); stem = pmat('Stem', (0.30, 0.38, 0.16), 0.7)
    lf = [pmat('LeafA', (0.20, 0.45, 0.18), 0.55), pmat('LeafB', (0.28, 0.55, 0.22), 0.55),
          pmat('LeafC', (0.15, 0.36, 0.15), 0.55)]
    lathe('Saucer', [(0.001, 0), (0.24, 0), (0.26, 0.04), (0.25, 0.045), (0.21, 0.02), (0.001, 0.02)], potd, 28)
    lathe('Pot', [(0.001, 0.02), (0.16, 0.02), (0.21, 0.36), (0.235, 0.37), (0.24, 0.44), (0.225, 0.45), (0.205, 0.44), (0.19, 0.39), (0.001, 0.39)], pot, 28)
    cyl('Soil', 0.19, 0.02, (0, 0, 0.395), soil, 20)
    for k in range(5):  # pebbles
        a = RNG.uniform(0, 6.28); sphere('Pebble', 0.02, (0.12 * math.cos(a), 0.12 * math.sin(a), 0.41), potd, scale=(1, 0.8, 0.5), segs=6, rings=4)
    # fiddle-leaf style: 3 stems with big leaves along them, top crown
    for st in range(3):
        a0 = st * 2.1 + 0.3; lean = 0.12 + 0.05 * st
        top = (lean * math.cos(a0), lean * math.sin(a0), 1.05 + 0.18 * st)
        rod('Trunk', (0.02 * math.cos(a0), 0.02 * math.sin(a0), 0.39), top, 0.018, stem, 6)
        n = 7
        for k in range(n):
            t = 0.25 + 0.75 * k / (n - 1)
            p = (top[0] * t, top[1] * t, 0.39 + (top[2] - 0.39) * t)
            az = math.degrees(a0) + k * 137.5 + RNG.uniform(-15, 15)
            L = 0.28 + 0.1 * RNG.random() - 0.06 * (k == n - 1)
            leaf('Leaf', L, L * 0.62, lf[RNG.integers(3)], p, rz=az - 90, rx=RNG.uniform(25, 55) if k < n - 1 else 75, droop=0.35, fold=0.3)
    join_all('in_plant_pot'); done('in_plant_pot', 'terracotta potted fiddle-leaf plant ~1.5 tall on saucer; room corners, hallway, office')

# ================================================================== file cabinet
def tex_labels():
    im = Image.new('RGB', (256, 256), (238, 228, 200)); g = ImageDraw.Draw(im); f = font(27, 'SansMono-Bold')
    for i, t in enumerate(['1951-1976', 'MISSING', 'LAKE RPTS', 'CLOSED']):
        y = i * 64; g.rectangle((0, y, 255, y + 63), fill=(240, 230, 204) if i % 2 else (232, 222, 194))
        bb = g.textbbox((0, 0), t, font=f); g.text(((256 - bb[2]) / 2, y + 16), t, font=f, fill=(40, 34, 30) if i != 1 else (150, 30, 24))
        if i == 3: g.line([(8, y + 34), (248, y + 30)], fill=(150, 30, 24), width=4)
    return im

def build_file_cabinet():
    reset()
    steel = pmat('CabinetSteel', (0.38, 0.44, 0.38), 0.45, 0.45)
    steeld = pmat('CabinetDark', (0.16, 0.18, 0.16), 0.6, 0.3)
    chrome = pmat('Chrome', (0.86, 0.86, 0.84), 0.3, 0.55)
    lab = tmat('Labels', make_img('LabelsTex', tex_labels()), 0.8)
    manila = pmat('Manila', (0.88, 0.74, 0.46), 0.85); paper = pmat('Paper', (0.95, 0.93, 0.86), 0.9)
    W, D, H = 0.55, 0.7, 1.4
    box('Body', (W, D, H - 0.06), (0, 0.0, 0.06 + (H - 0.06) / 2), steel, 0.02, 2)
    box('Kick', (W - 0.04, D - 0.04, 0.06), (0, 0.01, 0.03), steeld, 0.005, 1)
    dh = (H - 0.1) / 4
    for i in range(4):
        z = 0.08 + dh * (3 - i) + dh / 2; pull = 0.2 if i == 1 else 0.0; y = -D / 2 - pull
        box('Drawer', (W - 0.04, 0.03, dh - 0.03), (0, y - 0.005, z), steel, 0.012, 2)
        box('Inset', (W - 0.12, 0.006, dh - 0.11), (0, y - 0.022, z - 0.01), steel, 0.004, 1)
        rod('Handle', (-0.1, y - 0.06, z - 0.03), (0.1, y - 0.06, z - 0.03), 0.012, chrome, 8)
        for e in (-1, 1): box('HandlePost', (0.02, 0.05, 0.03), (e * 0.1, y - 0.04, z - 0.03), chrome, 0.006, 1)
        box('LabelSlot', (0.28, 0.012, 0.095), (0, y - 0.026, z + 0.065), chrome, 0.006, 1)
        lb = box('Label', (0.25, 0.004, 0.065), (0, y - 0.033, z + 0.065), lab, bevel=0); uv_plane(lb, 'y', (0, 1 - (i + 1) / 4, 1, 1 - i / 4))
        if pull:   # drawer pulled out: side walls + folders with tabs
            for e in (-1, 1): box('DrawerWall', (0.015, pull + 0.05, dh - 0.08), (e * (W / 2 - 0.05), -D / 2 - pull / 2 + 0.02, z - 0.02), steel, 0.003, 1)
            for k in range(9):
                fy = -D / 2 - pull + 0.04 + k * 0.022; ft = RNG.uniform(-8, 8)
                f = box('Folder', (W - 0.13, 0.008, dh - 0.07), (0, fy, z - 0.005), manila if k % 3 else paper, 0.002, 1)
                t = box('Tab', (0.08, 0.008, 0.03), (RNG.uniform(-0.12, 0.12), fy, z + dh / 2 - 0.03), manila, 0.002, 1)
                for o in (f, t): rot(o, ft, 0, 0, pivot=(0, fy, z - 0.1))
    cyl('Lock', 0.016, 0.02, (W / 2 - 0.06, -D / 2 - 0.005, H - 0.035), chrome, 12, rot=(math.pi / 2, 0, 0))
    # stack of case files on top
    for k in range(4):
        f = box('TopFile', (0.32, 0.42, 0.025), (RNG.uniform(-0.02, 0.02), RNG.uniform(-0.02, 0.02), H + 0.0125 + k * 0.026), manila if k % 2 == 0 else paper, 0.004, 1)
        f.rotation_euler.z = math.radians(RNG.uniform(-10, 10))
    join_all('in_file_cabinet'); done('in_file_cabinet', "olive steel 4-drawer office cabinet 0.55x0.7x1.4, typed label slots ('MISSING', 'LAKE REPORTS'...), 2nd drawer pulled open with folders, files on top; inspector's office")

# ================================================================== corkboard
def tex_cork(n=256):
    base = np.array((0.72, 0.52, 0.32))
    t = 1 + RNG.normal(0, 0.10, (n, n)) + smooth_noise(n, 16, 0.25)
    spots = RNG.random((n, n)) < 0.04
    t[spots] *= 0.65
    return base[None, None] * t[..., None]

ATLAS = {  # name: (x0,y0,x1,y1) pixels in the 512 atlas
    'map': (0, 0, 236, 172), 'news': (240, 0, 400, 204), 'pol1': (408, 0, 508, 122),
    'pol2': (0, 180, 100, 302), 'pol3': (108, 180, 208, 302), 'missing': (216, 212, 356, 402),
    'note1': (364, 212, 444, 292), 'note2': (364, 300, 444, 380), 'note3': (0, 312, 80, 392),
    'card': (88, 312, 208, 392), 'note4': (432, 400, 512, 480)}

def tex_board_atlas():
    im = Image.new('RGB', (512, 512), (40, 40, 40)); g = ImageDraw.Draw(im); r = np.random.default_rng(9)
    def R(k): return ATLAS[k]
    # --- lake map
    x0, y0, x1, y1 = R('map'); g.rectangle(R('map'), fill=(226, 214, 180))
    for k in range(6): g.ellipse((x0 + 40 - k * 9, y0 + 30 - k * 6, x0 + 200 + k * 7, y0 + 150 + k * 4), outline=(196, 180, 140))
    g.ellipse((x0 + 60, y0 + 46, x0 + 176, y0 + 128), fill=(96, 140, 170), outline=(40, 66, 90), width=3)
    g.ellipse((x0 + 150, y0 + 80, x0 + 196, y0 + 120), fill=(96, 140, 170))
    for k in range(9): g.rectangle((x0 + 18 + k * 22, y0 + 140, x0 + 30 + k * 22, y0 + 150), fill=(120, 90, 60))
    for k in range(14): g.line([(x0 + 30 + k * 13, y0 + 136), (x0 + 36 + k * 13, y0 + 132)], fill=(90, 70, 50), width=2)
    for (px, py) in [(100, 80), (140, 100), (118, 64)]:
        g.line([(x0 + px - 7, y0 + py - 7), (x0 + px + 7, y0 + py + 7)], fill=(200, 30, 26), width=4)
        g.line([(x0 + px - 7, y0 + py + 7), (x0 + px + 7, y0 + py - 7)], fill=(200, 30, 26), width=4)
    g.ellipse((x0 + 108, y0 + 52, x0 + 160, y0 + 112), outline=(200, 30, 26), width=2)
    g.text((x0 + 10, y0 + 8), 'THE LAKE', font=font(18, 'Serif-Bold'), fill=(60, 40, 30))
    g.text((x0 + 178, y0 + 40), '?', font=hand(30), fill=(200, 30, 26))
    # --- newspaper clipping
    x0, y0, x1, y1 = R('news'); g.rectangle(R('news'), fill=(214, 206, 184))
    g.text((x0 + 8, y0 + 4), 'TOWN GAZETTE', font=font(15, 'Serif-Bold'), fill=(30, 30, 30))
    g.line([(x0 + 6, y0 + 24), (x1 - 6, y0 + 24)], fill=(40, 40, 40), width=2)
    g.text((x0 + 8, y0 + 28), 'CHILD VANISHES', font=font(17), fill=(20, 20, 20))
    g.text((x0 + 8, y0 + 48), 'AT THE LAKE', font=font(17), fill=(20, 20, 20))
    g.rectangle((x0 + 8, y0 + 74, x0 + 80, y0 + 130), fill=(70, 74, 80)); g.ellipse((x0 + 20, y0 + 100, x0 + 70, y0 + 122), fill=(30, 34, 40))
    g.ellipse((x0 + 52, y0 + 80, x0 + 64, y0 + 92), fill=(220, 220, 210))
    for k in range(14):
        yy = y0 + 76 + k * 9
        xs = x0 + 88 if yy < y0 + 132 else x0 + 8
        g.line([(xs, yy), (x1 - 8 - r.integers(0, 30), yy)], fill=(110, 106, 96), width=3)
    # --- polaroids
    def pol(key, draw, cap):
        x0, y0, x1, y1 = R(key); g.rectangle(R(key), fill=(242, 240, 232))
        px0, py0, px1, py1 = x0 + 8, y0 + 8, x1 - 8, y1 - 28; draw(px0, py0, px1, py1)
        g.text((x0 + 12, y1 - 24), cap, font=hand(15), fill=(40, 40, 90))
    def p1(a, b, c, d):   # figure standing in the lake at night
        g.rectangle((a, b, c, d), fill=(24, 34, 60)); g.ellipse((c - 26, b + 6, c - 10, b + 22), fill=(230, 230, 200))
        g.rectangle((a, b + 50, c, d), fill=(10, 16, 28))
        for k in range(4): g.line([(a + 6, b + 56 + k * 7), (c - 6, b + 56 + k * 7)], fill=(30, 46, 70), width=1)
        mx = (a + c) // 2; g.rectangle((mx - 3, b + 36, mx + 3, b + 56), fill=(200, 204, 210)); g.ellipse((mx - 5, b + 27, mx + 5, b + 38), fill=(214, 216, 220))
    def p2(a, b, c, d):   # house with one lit window
        g.rectangle((a, b, c, d), fill=(20, 26, 44)); g.rectangle((a, d - 14, c, d), fill=(16, 30, 20))
        g.rectangle((a + 22, b + 40, a + 64, d - 12), fill=(60, 52, 50)); g.polygon([(a + 16, b + 42), (a + 43, b + 18), (a + 70, b + 42)], fill=(70, 40, 34))
        g.rectangle((a + 34, b + 50, a + 48, b + 64), fill=(255, 200, 90))
    def p3(a, b, c, d):   # pale blurred face
        g.rectangle((a, b, c, d), fill=(60, 66, 70)); mx = (a + c) // 2; my = (b + d) // 2
        g.ellipse((mx - 26, my - 32, mx + 26, my + 32), fill=(170, 176, 172))
        for s in (-1, 1): g.ellipse((mx + s * 11 - 6, my - 10, mx + s * 11 + 6, my + 4), fill=(10, 10, 12))
        g.ellipse((mx - 6, my + 12, mx + 6, my + 22), fill=(30, 26, 26))
    pol('pol1', p1, '1951'); pol('pol2', p2, '1976'); pol('pol3', p3, '2001 ??')
    # --- MISSING poster
    x0, y0, x1, y1 = R('missing'); g.rectangle(R('missing'), fill=(240, 236, 222))
    f = font(28); bb = g.textbbox((0, 0), 'MISSING', font=f); g.text((x0 + (140 - bb[2]) / 2, y0 + 6), 'MISSING', font=f, fill=(180, 24, 20))
    g.rectangle((x0 + 30, y0 + 44, x1 - 30, y0 + 126), fill=(150, 176, 196))
    mx = (x0 + x1) // 2
    g.rectangle((mx - 22, y0 + 60, mx + 22, y0 + 106), fill=(236, 196, 150))       # blocky head
    g.rectangle((mx - 24, y0 + 54, mx + 24, y0 + 70), fill=(90, 56, 30))           # hair
    for s in (-1, 1): g.rectangle((mx + s * 9 - 3, y0 + 78, mx + s * 9 + 3, y0 + 86), fill=(20, 20, 20))
    g.arc((mx - 9, y0 + 86, mx + 9, y0 + 98), 20, 160, fill=(20, 20, 20), width=2)
    g.rectangle((mx - 30, y0 + 108, mx + 30, y0 + 126), fill=(200, 60, 50))
    g.text((x0 + 10, y0 + 132), 'LAST SEEN NEAR', font=font(13), fill=(30, 30, 30))
    g.text((x0 + 10, y0 + 148), 'THE LAKE AFTER DARK', font=font(11), fill=(30, 30, 30))
    for k in range(2): g.line([(x0 + 12, y0 + 170 + k * 8), (x1 - 14, y0 + 170 + k * 8)], fill=(120, 120, 120), width=2)
    # --- notes
    def note(key, bg, lines, col=(30, 30, 60), sz=15):
        x0, y0, x1, y1 = R(key); g.rectangle(R(key), fill=bg)
        for k, t in enumerate(lines): g.text((x0 + 6, y0 + 8 + k * (sz + 4)), t, font=hand(sz), fill=col)
    note('note1', (250, 226, 90), ['WHO RANG', 'THE BELL?'])
    note('note2', (246, 160, 170), ['NEVER', 'AFTER', 'DARK'], (120, 20, 20), 17)
    note('note3', (150, 214, 150), ["DON'T", 'LOOK AT', 'THE LAKE'], (20, 40, 30), 14)
    note('note4', (250, 226, 90), ['EVERY', '25 YRS'], (30, 30, 60), 16)
    x0, y0, x1, y1 = R('card'); g.rectangle(R('card'), fill=(244, 242, 236))
    for k in range(5): g.line([(x0 + 4, y0 + 22 + k * 13), (x1 - 4, y0 + 22 + k * 13)], fill=(150, 180, 220), width=1)
    g.line([(x0, y0 + 16), (x1, y0 + 16)], fill=(220, 90, 90), width=2)
    for k, t in enumerate(['1951', '1976', '2001', '2026 ?']):
        g.text((x0 + 10 + (k % 2) * 54, y0 + 22 + (k // 2) * 26), t, font=hand(17), fill=(30, 30, 80) if k < 3 else (190, 20, 20))
    return im

def build_corkboard():
    reset()
    frame = tmat('BoardFrame', make_img('BoardFrameTex', tex_wood(128, (0.28, 0.16, 0.08), (0.52, 0.32, 0.17))), 0.55)
    cork = tmat('Cork', make_img('CorkTex', tex_cork()), 0.95)
    atl = tmat('BoardItems', make_img('BoardItemsTex', tex_board_atlas()), 0.8)
    pinm = pmat('PinRed', (0.85, 0.1, 0.08), 0.3); string = pmat('RedString', (0.75, 0.05, 0.05), 0.7)
    steel = pmat('PinSteel', (0.8, 0.8, 0.8), 0.3, 1.0)
    W, H = 1.8, 1.2
    c = box('Cork', (W - 0.08, 0.03, H - 0.08), (0, -0.015, 0), cork, bevel=0); uv_plane(c, 'y', (0, 0, 2.4, 1.6))
    for s in (-1, 1):
        wbox('FrameV', (0.07, 0.06, H), (s * (W / 2 - 0.035), -0.03, 0), frame, 0.012)
        wbox('FrameH', (W, 0.06, 0.07), (0, -0.03, s * (H / 2 - 0.035)), frame, 0.012)
    S = 0.0021  # units per atlas pixel
    place = {'map': (-0.56, 0.27), 'pol1': (-0.2, 0.36), 'missing': (0.04, 0.1), 'news': (0.5, 0.22),
             'pol2': (-0.66, -0.27), 'pol3': (0.33, -0.28), 'card': (-0.3, -0.3), 'note1': (0.74, -0.24),
             'note2': (-0.34, 0.04), 'note3': (0.03, -0.37), 'note4': (0.74, 0.42)}
    pins = {}
    for k, (x, z) in place.items():
        x0, y0, x1, y1 = ATLAS[k]; w = (x1 - x0) * S; h = (y1 - y0) * S
        yy = -0.032 - 0.001 * len(pins)
        o = box('Item_' + k, (w, 0.002, h), (x, yy, z), atl, bevel=0)
        uv_plane(o, 'y', (x0 / 512, 1 - y1 / 512, x1 / 512, 1 - y0 / 512))
        ang = RNG.uniform(-7, 7); rot(o, 0, ang, 0)
        a = math.radians(ang); px, pz = x + math.sin(a) * (h / 2 - 0.03), z + math.cos(a) * (h / 2 - 0.03)
        pins[k] = (px, pz)
        sphere('PinHead', 0.017, (px, -0.07, pz), pinm, segs=10, rings=6)
        cyl('PinShaft', 0.004, 0.04, (px, -0.05, pz), steel, 6, rot=(math.pi / 2, 0, 0))
    for a, b in [('missing', 'map'), ('missing', 'pol1'), ('missing', 'news'), ('missing', 'pol3'), ('map', 'pol2'),
                 ('pol2', 'card'), ('card', 'missing'), ('news', 'note1'), ('pol3', 'note3'), ('note2', 'pol1'),
                 ('news', 'note4'), ('note3', 'card'), ('pol3', 'note1')]:
        (ax, az), (bx, bz) = pins[a], pins[b]
        rod('String', (ax, -0.062, az), (bx, -0.062, bz), 0.003, string, 4)
    join_all('in_corkboard'); done('in_corkboard', "detective pinboard 1.8x1.2 (back on y=0, origin centre): lake map, MISSING poster, clipping, 3 polaroids, notes, dates card 1951/1976/2001/2026?, red pins + red string; inspector's office wall")

# ================================================================== window frame
def build_window_frame():
    reset()
    paint = pmat('WindowPaint', (0.95, 0.93, 0.87), 0.45)
    shade_ = pmat('WindowPaintShade', (0.86, 0.83, 0.76), 0.5)
    OW, OH = 2.4, 2.2           # opening (matches scene holes)
    T = 0.4                     # depth through the wall (y -0.2..0.2)
    # jamb frame through the wall
    for s in (-1, 1): box('Jamb', (0.15, T, OH + 0.2), (s * (OW / 2 + 0.075), 0, 0), paint, 0.02, 2)
    box('Head', (OW + 0.3, T, 0.1), (0, 0, OH / 2 + 0.05), paint, 0.02, 2)
    box('Stool', (OW + 0.3, T, 0.1), (0, 0, -OH / 2 - 0.05), paint, 0.02, 2)
    # front casing (room side, -Y) with fluted look
    for s in (-1, 1):
        box('Casing', (0.17, 0.05, OH + 0.26), (s * (OW / 2 + 0.09), -T / 2 - 0.025, 0.02), paint, 0.015, 2)
        for k in (-1, 1): box('Flute', (0.02, 0.012, OH + 0.1), (s * (OW / 2 + 0.09) + k * 0.04, -T / 2 - 0.054, 0.02), shade_, 0.005, 1)
        box('Rosette', (0.2, 0.065, 0.2), (s * (OW / 2 + 0.09), -T / 2 - 0.03, OH / 2 + 0.1), paint, 0.02, 2)
        sphere('RosetteKnob', 0.045, (s * (OW / 2 + 0.09), -T / 2 - 0.065, OH / 2 + 0.1), paint, scale=(1, 0.5, 1), segs=12, rings=6)
    box('HeadCasing', (OW + 0.2, 0.05, 0.2), (0, -T / 2 - 0.025, OH / 2 + 0.1), paint, 0.015, 2)
    box('Cornice', (OW + 0.56, 0.1, 0.06), (0, -T / 2 - 0.04, OH / 2 + 0.23), paint, 0.02, 2)
    box('CorniceTop', (OW + 0.64, 0.13, 0.04), (0, -T / 2 - 0.055, OH / 2 + 0.28), paint, 0.015, 2)
    for k in range(9):  # dentils
        box('Dentil', (0.06, 0.03, 0.05), (-1.2 + k * 0.3, -T / 2 - 0.1, OH / 2 + 0.175), shade_, 0.008, 1)
    # sill projecting into the room + apron with brackets
    box('Sill', (OW + 0.5, T / 2 + 0.2, 0.06), (0, -T / 2 - 0.0, -OH / 2 - 0.03), paint, 0.02, 2)
    box('Apron', (OW + 0.2, 0.05, 0.14), (0, -T / 2 - 0.025, -OH / 2 - 0.13), paint, 0.015, 2)
    for s in (-1, 0, 1):
        box('Bracket', (0.07, 0.12, 0.1), (s * 1.0, -T / 2 - 0.08, -OH / 2 - 0.11), shade_, 0.02, 2)
    # sashes: meeting rail + mullions (2 cols x 2 rows of 3x2 panes)
    box('MeetRail', (OW, 0.1, 0.09), (0, -0.03, 0.1), paint, 0.015, 2)
    box('SashTop', (OW, 0.07, 0.07), (0, -0.03, OH / 2 - 0.035), paint, 0.012, 1)
    box('SashBot', (OW, 0.07, 0.09), (0, -0.03, -OH / 2 + 0.045), paint, 0.012, 1)
    for s in (-1, 1): box('SashSide', (0.07, 0.07, OH), (s * (OW / 2 - 0.035), -0.03, 0), paint, 0.012, 1)
    box('Mullion', (0.08, 0.08, OH), (0, -0.03, 0), paint, 0.015, 2)
    for x in (-0.6, 0.6): box('Muntin', (0.04, 0.05, OH - 0.1), (x, -0.03, 0), paint, 0.01, 1)
    for z in (0.62, -0.45): box('MuntinH', (OW - 0.1, 0.05, 0.04), (0, -0.03, z), paint, 0.01, 1)
    # little latch on the meeting rail
    brass = pmat('Brass', (0.85, 0.63, 0.30), 0.35, 0.6)
    box('Latch', (0.1, 0.03, 0.03), (0.0, -0.095, 0.155), brass, 0.008, 1)
    join_all('in_window_frame'); done('in_window_frame', 'white painted window surround for the 2.4x2.2 wall holes: origin = opening centre, depth 0.4 (y -0.2..0.2, matches windowIn bars), casing/sill/cornice project into the room (-Y); open panes, 3x2 mullions')

# ================================================================== ceiling lamp
def build_ceiling_lamp():
    reset()
    enamel = pmat('ShadeEnamel', (0.16, 0.36, 0.33), 0.35, 0.2)
    brass = pmat('Brass', (0.85, 0.63, 0.30), 0.35, 0.6)
    cordm = pmat('Cord', (0.10, 0.08, 0.07), 0.7)
    lathe('Canopy', [(0.001, -0.06), (0.06, -0.06), (0.1, -0.03), (0.11, 0.0), (0.001, 0.0)], brass, 24)
    # chain of links
    z = -0.06; k = 0
    while z > -0.62:
        o = cyl('Link', 0.022, 0.008, (0, 0, z - 0.025), brass, 10, rot=(math.pi / 2, 0, (k % 2) * math.pi / 2)); z -= 0.04; k += 1
        o.scale = (1, 1.6, 1)
    cyl('Cord', 0.008, 0.56, (0, 0, -0.34), cordm, 6)
    lathe('Fitter', [(0.001, -0.74), (0.04, -0.74), (0.05, -0.72), (0.05, -0.66), (0.035, -0.62), (0.001, -0.62)], brass, 16)
    z0 = -0.74
    lathe('ShadeOut', [(0.355, z0 - 0.28), (0.34, z0 - 0.27), (0.3, z0 - 0.22), (0.2, z0 - 0.12), (0.09, z0 - 0.04), (0.05, z0)], enamel, 32)
    lathe('ShadeIn', [(0.045, z0 - 0.004), (0.085, z0 - 0.044), (0.195, z0 - 0.124), (0.295, z0 - 0.224), (0.335, z0 - 0.274), (0.35, z0 - 0.28)], glass(), 32)
    lathe('ShadeLip', [(0.34, z0 - 0.29), (0.36, z0 - 0.295), (0.36, z0 - 0.285), (0.345, z0 - 0.275)], brass, 32)
    lathe('Bulb', [(0.001, z0 - 0.05), (0.03, z0 - 0.06), (0.07, z0 - 0.12), (0.08, z0 - 0.18), (0.06, z0 - 0.23), (0.03, z0 - 0.25), (0.001, z0 - 0.255)], glass(), 16)
    join_all('in_ceiling_lamp'); done('in_ceiling_lamp', 'teal enamel pendant: ORIGIN AT CEILING MOUNT (top), hangs down 1.03 below origin; LampGlass bulb + shade lining; ceiling of bedroom/office (swingable)')

BUILDERS = {'in_rug': build_rug, 'in_lamp_table': build_lamp_table, 'in_lamp_floor': build_lamp_floor,
            'in_bookshelf_full': build_bookshelf, 'in_toy_box': build_toy_box, 'in_poster': build_poster,
            'in_wardrobe': build_wardrobe, 'in_coat_rack': build_coat_rack, 'in_shoe_rack': build_shoe_rack,
            'in_plant_pot': build_plant_pot, 'in_file_cabinet': build_file_cabinet, 'in_corkboard': build_corkboard,
            'in_window_frame': build_window_frame, 'in_ceiling_lamp': build_ceiling_lamp}

if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if a in BUILDERS] or list(BUILDERS)
    for n in want: BUILDERS[n]()
    print('\nMANIFEST (kit_interior)')
    for n, note in MANIFEST:
        sz = os.path.getsize(os.path.join(OUT, n + '.glb')) / 1024
        print(f'  {n:20s} {sz:7.0f} KB  {note}')
