# Small story props, Roblox-Studio style (chunky beveled parts):
#   dog.glb, shoe.glb, clipboard.glb, frame.glb, rock.glb
# Blender Z up, front faces -Y. Run: python3 src/models/props_small.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np

# ---------------- shared helpers ----------------
def pmat(name, rgb, rough=0.55, metallic=0.0, spec=None):
    m = mat(name, rgb, rough)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = metallic
    return m

def tex_mat(name, img, rough=0.6, metallic=0.0):
    m = mat(name, (1, 1, 1), rough)
    n = m.node_tree.nodes; t = n.new('ShaderNodeTexImage'); t.image = img
    m.node_tree.links.new(t.outputs['Color'], n['Principled BSDF'].inputs['Base Color'])
    n['Principled BSDF'].inputs['Metallic'].default_value = metallic
    return m

def np_image(name, rgb):
    h, w = rgb.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=False)
    px = np.ones((h, w, 4), np.float32); px[..., :3] = np.clip(rgb, 0, 1)
    img.pixels.foreach_set(px.ravel()); img.pack(); return img

def rot(o, rx=0, ry=0, rz=0):
    """Rotate about the part's own bbox centre (kit.box applies location, leaving origin at world 0)."""
    from mathutils import Vector
    vs = [v.co for v in o.data.vertices]
    c = Vector([(min(v[i] for v in vs) + max(v[i] for v in vs)) / 2 for i in range(3)])
    if o.location.length < 1e-9:
        from mathutils import Matrix
        o.data.transform(Matrix.Translation(-c)); o.location = c
    o.rotation_euler = (math.radians(rx), math.radians(ry), math.radians(rz)); return o

def apply_all(objs):
    for o in objs:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

def prism(name, outline, z0, z1, m, bevel=0.0, segs=3):
    """Extrude a closed 2D outline (list of (x, y), CCW) between z0 and z1, optional bevel."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    lo = [bm.verts.new((x, y, z0)) for x, y in outline]
    hi = [bm.verts.new((x, y, z1)) for x, y in outline]
    n = len(outline)
    bm.faces.new(list(reversed(lo))); bm.faces.new(hi)
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = segs; md.limit_method = 'ANGLE'
        md.angle_limit = math.radians(50)
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    o.data.materials.append(m); return o

def finish(name):
    bpy.ops.object.select_all(action='SELECT')
    export(name)

# =====================================================================
# DOG
# =====================================================================
def build_dog():
    reset()
    FUR = pmat('Fur', (0.78, 0.53, 0.23), 0.75)
    FURL = pmat('FurLight', (0.97, 0.84, 0.62), 0.75)
    FURD = pmat('FurDark', (0.45, 0.27, 0.11), 0.75)
    EYE = pmat('Eye', (0.02, 0.02, 0.025), 0.08)
    SHINE = pmat('EyeShine', (1, 1, 1), 0.2)
    NOSE = pmat('Nose', (0.04, 0.03, 0.03), 0.15)
    TONGUE = pmat('Tongue', (0.93, 0.38, 0.45), 0.4)
    COLLAR = pmat('Collar', (0.80, 0.07, 0.07), 0.45)
    GOLD = pmat('Gold', (1.0, 0.74, 0.25), 0.35, 0.45)

    # torso: main block + chest + rump, slight chunky layering
    box('Body', (0.50, 0.82, 0.40), (0, 0.02, 0.58), FUR, bevel=0.08)
    box('Chest', (0.46, 0.26, 0.42), (0, -0.30, 0.60), FURL, bevel=0.08)
    box('Belly', (0.38, 0.62, 0.06), (0, 0.05, 0.37), FURL, bevel=0.025)
    box('Rump', (0.48, 0.20, 0.38), (0, 0.42, 0.60), FUR, bevel=0.08)
    box('BackPatch', (0.36, 0.34, 0.04), (0, 0.18, 0.79), FURD, bevel=0.02)
    # neck
    box('Neck', (0.30, 0.24, 0.26), (0, -0.42, 0.76), FUR, bevel=0.06)
    # collar ring + tag
    box('Collar', (0.37, 0.31, 0.10), (0, -0.43, 0.72), COLLAR, bevel=0.035)
    box('CollarBuckle', (0.08, 0.02, 0.06), (0, -0.59, 0.72), GOLD, bevel=0.008)
    cyl('CollarRing', 0.022, 0.012, (0, -0.595, 0.67), GOLD, verts=16, rot=(math.pi / 2, 0, 0))
    t = cyl('Tag', 0.045, 0.014, (0, -0.60, 0.615), GOLD, verts=24, rot=(math.pi / 2, 0, 0), bevel=0.004)
    # head (top of skull ~1.08, ear tips ~1.17)
    HZ = 0.89
    box('Head', (0.46, 0.42, 0.40), (0, -0.62, HZ), FUR, bevel=0.09)
    box('Brow', (0.40, 0.06, 0.06), (0, -0.82, HZ + 0.15), FUR, bevel=0.03)
    box('Snout', (0.26, 0.20, 0.17), (0, -0.88, HZ - 0.09), FURL, bevel=0.06)
    box('Chin', (0.20, 0.14, 0.06), (0, -0.85, HZ - 0.185), FURL, bevel=0.025)
    box('Nose', (0.11, 0.06, 0.07), (0, -0.98, HZ - 0.035), NOSE, bevel=0.025)
    box('Mouth', (0.012, 0.01, 0.05), (0, -0.981, HZ - 0.10), NOSE, bevel=0.004)
    box('MouthLine', (0.12, 0.01, 0.012), (0, -0.981, HZ - 0.125), NOSE, bevel=0.004)
    tg = box('Tongue', (0.075, 0.035, 0.09), (0.0, -0.955, HZ - 0.17), TONGUE, bevel=0.02); rot(tg, 12, 0, 0)
    box('Blaze', (0.10, 0.02, 0.16), (0, -0.835, HZ + 0.05), FURL, bevel=0.01)
    for s, x in (('L', -0.11), ('R', 0.11)):
        box('Eye' + s, (0.085, 0.03, 0.10), (x, -0.835, HZ + 0.05), EYE, bevel=0.02)
        box('EyeShine' + s, (0.025, 0.01, 0.03), (x + 0.018, -0.852, HZ + 0.075), SHINE, bevel=0.006)
        # floppy ears: a fold on the top corner of the skull, flap hanging down the side of the head
        sg = -1 if x < 0 else 1
        e1 = box('EarBase' + s, (0.15, 0.17, 0.07), (sg * 0.20, -0.58, HZ + 0.205), FURD, bevel=0.03)
        rot(e1, 0, sg * 18, 0)
        e2 = box('Ear' + s, (0.06, 0.17, 0.30), (sg * 0.285, -0.58, HZ + 0.03), FURD, bevel=0.028)
        rot(e2, 0, -sg * 14, 0)
    # legs with lighter paws
    for nm, x, y in (('FL', -0.15, -0.30), ('FR', 0.15, -0.30), ('BL', -0.15, 0.36), ('BR', 0.15, 0.36)):
        box('Leg' + nm, (0.15, 0.15, 0.36), (x, y, 0.24), FUR, bevel=0.04)
        box('Paw' + nm, (0.17, 0.20, 0.08), (x, y - 0.025, 0.04), FURL, bevel=0.03)
        if nm[0] == 'B':
            box('Haunch' + nm, (0.08, 0.26, 0.26), (x * 1.73, y - 0.02, 0.52), FUR, bevel=0.05)
    # tail: two segments angled up/back, light tip
    t1 = box('Tail', (0.09, 0.09, 0.28), (0, 0.58, 0.82), FUR, bevel=0.03); rot(t1, -40, 0, 0)
    t2 = box('TailTip', (0.10, 0.10, 0.12), (0, 0.67, 0.95), FURL, bevel=0.035); rot(t2, -40, 0, 0)
    finish('dog')

# =====================================================================
# SHOE
# =====================================================================
def shoe_outline(L=0.5, W=0.26, n=40, scale=1.0, dy=0.0):
    """Sneaker footprint: rounded toe at -Y, narrower waist, round heel at +Y."""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        x = math.cos(a); y = math.sin(a)
        # half-width varies along length: toe wide, waist narrow, heel medium
        t = y  # -1 toe .. 1 heel
        hw = W / 2 * (0.92 + 0.08 * math.cos(t * 2.5) - 0.06 * max(0, t)) * (1 + 0.05 * (x > 0) * (t < 0))
        xx = math.copysign(abs(x) ** 0.75, x) * hw
        yy = math.copysign(abs(y) ** 0.9, y) * L / 2
        pts.append((xx * scale, yy * scale + dy))
    return pts

def shoe_h(y):
    """Height of the upper above its base along the shoe (y: -0.25 toe .. +0.25 heel)."""
    pts = [(-0.26, 0.040), (-0.20, 0.060), (-0.13, 0.078), (-0.06, 0.098), (0.0, 0.118), (0.06, 0.138), (0.11, 0.150), (0.26, 0.150)]
    for (y0, h0), (y1, h1) in zip(pts, pts[1:]):
        if y <= y1:
            t = max(0.0, (y - y0) / (y1 - y0)); t = t * t * (3 - 2 * t); return h0 + (h1 - h0) * t
    return pts[-1][1]

def shoe_loft(name, outline, z0, m, hfun, K=12, ex=0.8, grow=0.0):
    """Upper shell: every footprint point rises on a rounded arch toward the centre line x=0,
    reaching z0 + hfun(y). Cross-sections are superellipse arches; top closed with a thin cap."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); n = len(outline); rings = []
    for k in range(K + 1):
        th = math.radians(88) * k / K
        fx = math.cos(th) ** ex; fz = math.sin(th) ** ex
        ring = []
        for (x, y) in outline:
            gx = x + math.copysign(grow, x) * fx
            ring.append(bm.verts.new((gx * fx, y, z0 - grow * 0.3 + (hfun(y) + grow) * fz)))
        rings.append(ring)
    for ra, rb in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n; bm.faces.new((ra[i], ra[j], rb[j], rb[i]))
    top = bm.faces.new(rings[-1]); bot = bm.faces.new(list(reversed(rings[0])))
    bmesh.ops.triangulate(bm, faces=[top, bot])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50)); o.data.materials.append(m); return o

def shell_piece(name, src, m, cuts, thick=0.007):
    """Copy src mesh, keep the part on the negative side of every (co, no) plane, solidify outward."""
    me = src.data.copy(); me.name = name; bm = bmesh.new(); bm.from_mesh(me)
    for co, no in cuts:
        g = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=g, dist=1e-5, plane_co=co, plane_no=no, clear_outer=True)
    # drop the flat bottom cap pieces (faces pointing straight down)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -0.9], context='FACES')
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    md = o.modifiers.new('sd', 'SOLIDIFY'); md.thickness = thick; md.offset = 1.0; md.use_even_offset = True
    bpy.ops.object.modifier_apply(modifier='sd')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50)); return o

def rod(name, p0, p1, r, m, verts=10):
    from mathutils import Vector
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(p0 + p1) / 2)
    o = bpy.context.object; o.name = name
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def build_shoe():
    reset()
    from mathutils.bvhtree import BVHTree
    WHITE = pmat('ShoeRubber', (0.97, 0.96, 0.94), 0.5)
    GREY = pmat('ShoeTread', (0.42, 0.42, 0.46), 0.85)
    UP = pmat('ShoeUpper', (1.0, 0.44, 0.68), 0.6)
    DPINK = pmat('ShoeAccent', (0.72, 0.13, 0.40), 0.55)
    LACE = pmat('Lace', (0.98, 0.98, 0.98), 0.7)
    LINING = pmat('ShoeLining', (0.22, 0.07, 0.15), 0.9)
    L, W = 0.5, 0.26
    prism('Tread', shoe_outline(L - 0.008, W - 0.01, n=56), 0.0, 0.016, GREY, bevel=0.006)
    prism('Sole', shoe_outline(L, W, n=56), 0.012, 0.062, WHITE, bevel=0.014)
    prism('SoleStripe', shoe_outline(L + 0.003, W + 0.003, n=56), 0.030, 0.038, DPINK, bevel=0.003)
    Z0 = 0.05
    up = shoe_loft('Upper', shoe_outline(L - 0.024, W - 0.026, n=56), Z0, UP, shoe_h)
    # rubber toe cap and heel counter: shells cut from the upper
    shell_piece('ToeCap', up, WHITE, [((0, -0.150, 0), (0, 1, 0)), ((0, 0, Z0 + 0.052), (0, 0.45, 1))], 0.008)
    shell_piece('HeelCounter', up, DPINK, [((0, 0.135, 0), (0, -1, 0)), ((0, 0.2, Z0 + 0.075), (0, -0.5, 1))], 0.007)
    # side stripes: a slanted band on each side
    for sg, nm in ((-1, 'StripeL'), (1, 'StripeR')):
        shell_piece(nm, up, WHITE, [((sg * 0.07, 0, 0), (-sg, 0, 0)), ((0, 0.02, Z0 + 0.075), (0, -0.55, 1)),
                                     ((0, 0.02, Z0 + 0.045), (0, 0.55, -1)), ((0, 0.12, 0), (0, 1, 0)), ((0, -0.08, 0), (0, -1, 0))], 0.005)
    bpy.context.view_layer.update()
    bvh = BVHTree.FromObject(up, bpy.context.evaluated_depsgraph_get())
    def surf(x, y):
        hit = bvh.ray_cast((x, y, 1.0), (0, 0, -1))
        return hit[0].z if hit[0] is not None else Z0 + shoe_h(y)
    # ankle opening: lining oval + padded accent collar around it
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=12, radius=1, location=(0, 0.152, surf(0, 0.152) - 0.004))
    op = bpy.context.object; op.name = 'CollarOpening'; op.scale = (0.068, 0.078, 0.016)
    bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); op.data.materials.append(LINING)
    bpy.ops.mesh.primitive_torus_add(major_segments=40, minor_segments=10, major_radius=1, minor_radius=0.16,
                                     location=(0, 0.152, surf(0, 0.152) - 0.002))
    cp = bpy.context.object; cp.name = 'CollarPad'; cp.scale = (0.08, 0.09, 0.06)
    bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); cp.data.materials.append(DPINK)
    # tongue: slab lying on the instep, rising toward the collar
    yt0, yt1 = -0.12, 0.052
    tg = box('Tongue', (0.085, 0.01, 0.012), (0, 0, 0), UP, bevel=0.005)  # placeholder, replaced below
    bpy.data.objects.remove(tg)
    me = bpy.data.meshes.new('Tongue'); bm = bmesh.new()
    prof = [yt0 + (yt1 - yt0) * i / 8 for i in range(9)]
    rows = []
    for y in prof:
        zc = surf(0, y) + 0.006
        rows.append([bm.verts.new((x, y, zc - 0.25 * x * x / 0.05)) for x in (-0.05, -0.025, 0, 0.025, 0.05)])
    for ra, rb in zip(rows, rows[1:]):
        for i in range(4): bm.faces.new((ra[i], ra[i + 1], rb[i + 1], rb[i]))
    bm.to_mesh(me); bm.free()
    tg = bpy.data.objects.new('Tongue', me); bpy.context.collection.objects.link(tg)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = tg; tg.select_set(True)
    md = tg.modifiers.new('sd', 'SOLIDIFY'); md.thickness = 0.012; md.offset = 1.0; bpy.ops.object.modifier_apply(modifier='sd')
    bpy.ops.object.shade_smooth(); tg.data.materials.append(UP)
    # tongue top end sticks up out of the collar
    t2 = box('TongueTop', (0.09, 0.022, 0.05), (0, yt1 + 0.012, surf(0, yt1) + 0.022), UP, bevel=0.01); rot(t2, -18, 0, 0)
    box('TongueLabel', (0.045, 0.006, 0.022), (0, yt1 + 0.0, surf(0, yt1) + 0.03), WHITE, bevel=0.003)
    # eyestays (accent strips each side of the lacing) + eyelets + criss-cross laces
    ys = [-0.105 + i * 0.034 for i in range(5)]
    ex = 0.052
    for sg, nm in ((-1, 'L'), (1, 'R')):
        pts = [(sg * (ex + 0.004), y, surf(sg * (ex + 0.004), y) + 0.002) for y in [ys[0] - 0.02] + ys + [ys[-1] + 0.025]]
        for k, (a, b) in enumerate(zip(pts, pts[1:])):
            rod('Eyestay%s%d' % (nm, k), a, b, 0.012, DPINK, verts=8)
    for i, y in enumerate(ys):
        for sg, nm in ((-1, 'L'), (1, 'R')):
            z = surf(sg * ex, y)
            cyl('Eyelet%d%s' % (i, nm), 0.0085, 0.008, (sg * ex, y, z + 0.012), WHITE, verts=12)
    for i in range(len(ys) - 1):
        for sg in (-1, 1):
            a = (sg * ex, ys[i], surf(sg * ex, ys[i]) + 0.016); b = (-sg * ex, ys[i + 1], surf(-sg * ex, ys[i + 1]) + 0.016)
            mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, surf(0, (a[1] + b[1]) / 2) + 0.022)
            rod('Lace%d%s' % (i, 'a' if sg < 0 else 'b'), a, mid, 0.0055, LACE, verts=8)
            rod('Lace%d%s2' % (i, 'a' if sg < 0 else 'b'), mid, b, 0.0055, LACE, verts=8)
    # bow on the top eyelet pair: two loops + two tails
    yb = ys[-1]; zb = surf(0, yb) + 0.03
    for sg, nm in ((-1, 'L'), (1, 'R')):
        bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=8, major_radius=0.022, minor_radius=0.0055,
                                         location=(sg * 0.026, yb - 0.004, zb), rotation=(math.radians(70), 0, sg * math.radians(15)))
        lp = bpy.context.object; lp.name = 'LaceBow' + nm; lp.scale = (1.25, 1, 0.8)
        bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); lp.data.materials.append(LACE)
        rod('LaceEnd' + nm, (0, yb - 0.006, zb - 0.003), (sg * 0.035, yb - 0.05, surf(sg * 0.035, yb - 0.05) + 0.012), 0.005, LACE, verts=8)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.011, location=(0, yb - 0.004, zb))
    kn = bpy.context.object; kn.name = 'LaceKnot'; bpy.ops.object.shade_smooth(); kn.data.materials.append(LACE)
    # heel pull tab
    zh = surf(0, 0.235)
    ht = box('HeelTab', (0.05, 0.018, 0.075), (0, 0.236, zh + 0.012), DPINK, bevel=0.009); rot(ht, 12, 0, 0)
    finish('shoe')

# =====================================================================
# CLIPBOARD
# =====================================================================
def board_texture():
    rng = np.random.default_rng(3); s = 256
    v = np.linspace(0, 1, s)[:, None]; u = np.linspace(0, 1, s)[None, :]
    n = rng.normal(0, 1, (s, s))
    for _ in range(5): n = (n + np.roll(n, 1, 1) + np.roll(n, -1, 1)) / 3
    t = 0.5 + 0.18 * np.sin((u * 30 + 0.3 * np.sin(v * 9)) * 2 * np.pi) * 0.4 + 0.12 * n
    a = np.array([0.33, 0.20, 0.10]); b = np.array([0.50, 0.32, 0.17])
    return np_image('Hardboard', a * (1 - t[..., None]) + b * t[..., None])

def paper_texture():
    s = 512; rgb = np.ones((s, s, 3)) * np.array([0.97, 0.96, 0.92])
    rows = np.arange(s)
    # ruled lines (v=0 is bottom in Blender images; header at top)
    for y in range(40, 430, 22):
        rgb[y:y + 2, 30:-30] = [0.70, 0.80, 0.92]
    rgb[:, 62:64] = [0.93, 0.62, 0.62]  # margin line
    rng = np.random.default_rng(11)
    for y in range(40, 410, 22):  # faint handwriting scribbles
        x = 75; end = rng.integers(220, 470)
        while x < end:
            w = rng.integers(14, 40)
            rgb[y + 5:y + 8, x:x + w] = [0.45, 0.48, 0.58]
            x += w + rng.integers(6, 12)
    rgb[450:470, 40:300] = [0.35, 0.38, 0.48]  # title bar
    return np_image('PaperLines', rgb)

def build_clipboard():
    reset()
    BOARD = tex_mat('Clipboard', board_texture(), 0.6)
    PAPER = tex_mat('Paper', paper_texture(), 0.85)
    PAPER2 = pmat('PaperUnder', (0.93, 0.92, 0.86), 0.9)
    STEEL = pmat('ClipMetal', (0.80, 0.81, 0.84), 0.3, 0.55)
    SPRING = pmat('ClipSpring', (0.35, 0.35, 0.38), 0.4, 0.5)
    W, H, T = 0.5, 0.65, 0.03
    b = box('Board', (W, H, T), (0, 0, T / 2), BOARD, bevel=0.012)
    # UVs for the board via cube projection
    bpy.ops.object.select_all(action='DESELECT'); b.select_set(True); bpy.context.view_layer.objects.active = b
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.cube_project(cube_size=1.0)
    bpy.ops.object.mode_set(mode='OBJECT')
    # under sheets (slightly offset/rotated) then the top sheet
    s1 = box('SheetUnder1', (0.43, 0.555, 0.002), (0.006, -0.035, T + 0.002), PAPER2, bevel=0); rot(s1, 0, 0, 2.0)
    s2 = box('SheetUnder2', (0.43, 0.555, 0.002), (-0.004, -0.03, T + 0.004), PAPER2, bevel=0); rot(s2, 0, 0, -1.2)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.035, T + 0.0065))
    top = bpy.context.object; top.name = 'Sheet'; top.scale = (0.43, 0.555, 1)
    bpy.ops.object.transform_apply(scale=True); top.data.materials.append(PAPER)
    # metal clip at +Y end
    yc = H / 2 - 0.07
    box('ClipBase', (0.20, 0.10, 0.008), (0, yc, T + 0.012), STEEL, bevel=0.004)
    cyl('ClipHinge', 0.012, 0.19, (0, yc + 0.035, T + 0.022), SPRING, verts=16, rot=(0, math.pi / 2, 0))
    jaw = box('ClipJaw', (0.17, 0.08, 0.006), (0, yc - 0.03, T + 0.016), STEEL, bevel=0.003); rot(jaw, -6, 0, 0)
    # lever: curved wire loop rising above the hinge
    lv = box('ClipLever', (0.13, 0.07, 0.006), (0, yc + 0.06, T + 0.045), STEEL, bevel=0.003); rot(lv, 35, 0, 0)
    cyl('ClipLeverRoll', 0.008, 0.13, (0, yc + 0.085, T + 0.065), STEEL, verts=12, rot=(0, math.pi / 2, 0))
    for s in (-1, 1):
        cyl('Rivet' + ('L' if s < 0 else 'R'), 0.009, 0.006, (s * 0.075, yc + 0.01, T + 0.018), SPRING, verts=12)
    box('HangHole', (0.06, 0.02, 0.001), (0, H / 2 - 0.022, T + 0.0005), SPRING, bevel=0)
    finish('clipboard')

# =====================================================================
# FRAME
# =====================================================================
def frame_wood_texture():
    rng = np.random.default_rng(5); s = 256
    u = np.linspace(0, 1, s, endpoint=False)[None, :]; v = np.linspace(0, 1, s, endpoint=False)[:, None]
    n = rng.normal(0, 1, (s, s))
    for _ in range(8): n = (n + np.roll(n, 1, 1) + np.roll(n, -1, 1)) / 3
    f = (v + 0.02 * np.sin(u * 2 * np.pi * 3)) * 14
    t = (0.5 + 0.5 * np.sin(f * 2 * np.pi + 0.8 * np.sin(u * 40))) ** 2 * 0.45 + 0.12 * n + 0.3
    a = np.array([0.20, 0.115, 0.055]); b = np.array([0.47, 0.31, 0.15])
    return np_image('FrameWood', a * (1 - t[..., None]) + b * t[..., None])

def rect_sweep(name, W, H, profile, m, uv_len=4.0):
    """Mitred rectangular moulding. profile = [(inset_from_outer, y), ...] outer->inner.
    y negative = toward the viewer (-Y)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    rings = []
    for d, y in profile:
        hw, hh = W / 2 - d, H / 2 - d
        rings.append([bm.verts.new(p) for p in ((-hw, y, -hh), (hw, y, -hh), (hw, y, hh), (-hw, y, hh))])
    uvl = bm.loops.layers.uv.new('UVMap')
    acc = [0.0]
    for a, b in zip(profile, profile[1:]):
        acc.append(acc[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    for k, (ra, rb) in enumerate(zip(rings, rings[1:])):
        for i in range(4):
            j = (i + 1) % 4
            f = bm.faces.new((ra[i], ra[j], rb[j], rb[i]))
            for l in f.loops:
                c = l.vert.co
                along = (c.x if i % 2 == 0 else c.z) / uv_len
                prof = acc[k] if l.vert in ra else acc[k + 1]
                l[uvl].uv = (prof * 3.0, along)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))
    o.data.materials.append(m); return o

def build_frame():
    reset()
    WOOD = tex_mat('FrameWood', frame_wood_texture(), 0.45)
    GILT = pmat('Gilt', (0.92, 0.68, 0.28), 0.3, 0.9)
    BACK = pmat('FrameBacking', (0.16, 0.09, 0.05), 0.9)
    PHOTO = pmat('Photo', (1, 1, 1), 0.5)
    W, H = 2.2, 1.6
    # outer moulding profile (inset, y): back -> outer rim -> rounded crown -> cove -> bead
    arc = [(0.0, 0.03), (0.0, -0.035), (0.012, -0.055), (0.03, -0.068), (0.055, -0.072), (0.08, -0.068),
           (0.10, -0.058), (0.11, -0.045), (0.118, -0.035), (0.13, -0.034), (0.14, -0.040), (0.145, -0.052),
           (0.15, -0.058)]
    rect_sweep('FrameMoulding', W, H, arc + [(0.155, -0.058), (0.155, 0.03)], WOOD)
    rect_sweep('FrameOuterBack', W, H, [(0.155, 0.03), (0.0, 0.03)], BACK)
    # gilded inner bead + liner stepping down toward the photo
    gilt = [(0.155, -0.058), (0.16, -0.066), (0.168, -0.07), (0.176, -0.066), (0.18, -0.058), (0.18, -0.05),
            (0.19, -0.048), (0.19, -0.062), (0.2, -0.066), (0.2, -0.04)]
    rect_sweep('FrameGiltLip', W, H, gilt, GILT)
    # thin gold line on the crown of outer rim
    rect_sweep('FrameGiltRim', W, H, [(0.0, -0.036), (-0.004, -0.03), (-0.004, -0.012), (0.0, -0.006)], GILT)
    # backing board behind the photo
    box('FrameBack', (W - 0.3, 0.02, H - 0.3), (0, 0.0, 0), BACK, bevel=0)
    # corner ornaments: gilt rosettes + leaf scrolls
    for sx in (-1, 1):
        for sz in (-1, 1):
            cx, cz = sx * (W / 2 - 0.075), sz * (H / 2 - 0.075)
            r = cyl('CornerRosette', 0.06, 0.03, (cx, -0.075, cz), GILT, verts=24, rot=(math.pi / 2, 0, 0), bevel=0.012)
            cyl('CornerBoss', 0.028, 0.02, (cx, -0.095, cz), GILT, verts=16, rot=(math.pi / 2, 0, 0), bevel=0.008)
            for k in range(8):
                a = k * math.pi / 4
                bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=1,
                                                     location=(cx + math.cos(a) * 0.05, -0.08, cz + math.sin(a) * 0.05))
                pe = bpy.context.object; pe.name = 'CornerPetal'; pe.scale = (0.024, 0.011, 0.014)
                pe.rotation_euler = (0, -a, 0); bpy.ops.object.shade_smooth(); pe.data.materials.append(GILT)
            # tapering bead-and-scroll trail running along both edges from each corner
            for k, (off, rr) in enumerate(((0.12, 0.024), (0.17, 0.019), (0.21, 0.015), (0.245, 0.011))):
                for dx, dz in ((-sx * off, 0), (0, -sz * off * 0.9)):
                    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=rr,
                                                         location=(cx + dx, -0.066, cz + dz))
                    bd = bpy.context.object; bd.name = 'CornerBead'; bd.scale = (1.3 if dz == 0 else 0.8, 0.5, 0.8 if dz == 0 else 1.3)
                    bpy.ops.object.shade_smooth(); bd.data.materials.append(GILT)
    # centre crest top and bottom
    for sz in (-1, 1):
        cyl('Crest', 0.05, 0.025, (0, -0.078, sz * (H / 2 - 0.075)), GILT, verts=24, rot=(math.pi / 2, 0, 0), bevel=0.01)
        for sx in (-1, 1):
            for k, (off, rr) in enumerate(((0.08, 0.022), (0.125, 0.018), (0.165, 0.014), (0.2, 0.01))):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=rr,
                                                     location=(sx * off, -0.066, sz * (H / 2 - 0.075)))
                bd = bpy.context.object; bd.name = 'CrestBead'; bd.scale = (1.4, 0.5, 0.8)
                bpy.ops.object.shade_smooth(); bd.data.materials.append(GILT)
    # the photo plane (exact name + material), facing -Y, UV u->+X v->+Z
    me = bpy.data.meshes.new('Photo'); bm = bmesh.new()
    pw, ph = 1.9, 1.3
    vs = [bm.verts.new(p) for p in ((-pw / 2, -0.06, -ph / 2), (pw / 2, -0.06, -ph / 2), (pw / 2, -0.06, ph / 2), (-pw / 2, -0.06, ph / 2))]
    f = bm.faces.new(vs)  # CCW seen from -Y -> normal -Y
    uvl = bm.loops.layers.uv.new('UVMap')
    for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uvl].uv = uv
    bm.normal_update()
    bm.to_mesh(me); bm.free()
    p = bpy.data.objects.new('Photo', me); bpy.context.collection.objects.link(p); me.materials.append(PHOTO)
    print('Photo normal', me.polygons[0].normal[:])
    finish('frame')

# =====================================================================
# ROCK
# =====================================================================
def vcol_mat(name, rough=0.9):
    """Principled material whose base colour comes from the mesh colour attribute 'Col' (exports as COLOR_0)."""
    m = mat(name, (1, 1, 1), rough); n = m.node_tree.nodes
    ca = n.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
    m.node_tree.links.new(ca.outputs['Color'], n['Principled BSDF'].inputs['Base Color']); return m

def _fbm(P, dirs, freq, phase, amp):
    return np.sum(amp * np.sin((P @ dirs.T) * freq + phase), axis=1)

def build_rock():
    reset()
    ROCK = vcol_mat('Rock', 0.88)          # grey stone, moss and wet band painted in vertex colour
    MOSS = pmat('Moss', (0.15, 0.28, 0.06), 0.95)   # raised moss cushions on top
    ROCKD = pmat('RockDark', (0.27, 0.27, 0.27), 0.9)
    rng = np.random.default_rng(42)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1.0)
    o = bpy.context.object; o.name = 'Rock'
    P = np.array([v.co[:] for v in o.data.vertices])
    dirs = rng.normal(0, 1, (16, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]
    freq = rng.uniform(2.0, 7.0, 16); phase = rng.uniform(0, 6.28, 16); amp = rng.uniform(0.02, 0.07, 16) / (freq / 3)
    Q = P * (1.0 + _fbm(P, dirs, freq, phase, amp))[:, None]
    # chisel: clamp against random planes -> flat facets with crisp ridges (Roblox-ish carved boulder)
    planes = rng.normal(0, 1, (20, 3)); planes[:, 2] = np.abs(planes[:, 2]) * 0.7; planes /= np.linalg.norm(planes, axis=1)[:, None]
    planes[0] = (0, 0, 1)
    lim = rng.uniform(0.70, 0.84, 20); lim[0] = 0.80
    for n_, l_ in zip(planes, lim):
        h = Q @ n_; over = np.maximum(0, h - l_); Q = Q - np.outer(over * 0.92, n_)
    Q *= np.array([0.88, 0.68, 0.58])
    # flatten the bottom, sit on the floor (slightly sunk)
    low = Q[:, 2] < -0.16; Q[low, 2] = -0.16 + (Q[low, 2] + 0.16) * 0.1
    Q[:, 2] -= Q[:, 2].min() + 0.04
    for v, q in zip(o.data.vertices, Q): v.co = q
    o.data.update()
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(26))
    o.data.materials.append(ROCK)
    me = o.data; me.calc_loop_triangles() if hasattr(me, 'calc_loop_triangles') else None
    # --- vertex colours: stone tones + cavity darkening + moss on top + wet band at the base
    V = np.array([v.co[:] for v in me.vertices]); N = np.array([v.normal[:] for v in me.vertices])
    nb = [[] for _ in V]
    for e in me.edges:
        i, j = e.vertices; nb[i].append(j); nb[j].append(i)
    cav = np.array([np.dot(V[i] - V[nb[i]].mean(0), N[i]) for i in range(len(V))])   # >0 ridge, <0 crevice
    cav = np.clip(cav / (np.abs(cav).max() + 1e-9) * 3, -1, 1)
    d2 = rng.normal(0, 1, (10, 3)); d2 /= np.linalg.norm(d2, axis=1)[:, None]
    tone = _fbm(V, d2, rng.uniform(4, 14, 10), rng.uniform(0, 6.28, 10), np.full(10, 0.1))
    speck = _fbm(V, d2[::-1], rng.uniform(25, 45, 10), rng.uniform(0, 6.28, 10), np.full(10, 0.1))
    base = np.array([0.30, 0.30, 0.305]); warm = np.array([0.36, 0.34, 0.31]); cool = np.array([0.21, 0.23, 0.25])
    t = np.clip(0.5 + tone * 1.6, 0, 1)[:, None]
    col = base * (1 - t) + np.where(tone[:, None] > 0, warm, cool) * t
    col *= (1.0 + 0.35 * cav[:, None]) * (1.0 + 0.10 * np.sign(speck)[:, None])
    ztop = V[:, 2].max()
    mossn = _fbm(V, d2, np.full(10, 5.0), rng.uniform(0, 6.28, 10), np.full(10, 0.12))
    mw = np.clip((N[:, 2] - 0.2) * 2.4, 0, 1) * np.clip((V[:, 2] / ztop - 0.3) * 3, 0, 1) * np.clip(0.75 + mossn * 3.0, 0, 1)
    mossc = np.array([0.16, 0.30, 0.06]) * (1 + 0.25 * np.clip(tone * 3, -1, 1))[:, None]
    col = col * (1 - mw[:, None]) + mossc * mw[:, None]
    wet = np.clip((0.12 - V[:, 2]) / 0.1, 0, 1)[:, None]
    col = col * (1 - 0.45 * wet)
    col = np.clip(col, 0, 1)
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(col): ca.data[i].color = (*c, 1.0)
    me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0
    # moss cushions: flattened lumpy blobs sitting where the moss weight is highest on the top
    order = np.argsort(-mw * (V[:, 2] / ztop)); picked = []
    for i in order:
        if mw[i] < 0.5 or len(picked) >= 5: break
        if N[i, 2] < 0.85 or V[i, 2] < 0.93 * ztop: continue
        if all(np.linalg.norm(V[i, :2] - V[j, :2]) > 0.2 for j in picked): picked.append(i)
    for k, i in enumerate(picked):
        r = 0.08 + 0.06 * rng.random()
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1, location=tuple(V[i] - N[i] * 0.045))
        m_ = bpy.context.object; m_.name = 'MossClump'
        for v in m_.data.vertices:
            q = np.array(v.co[:]); q *= 1 + 0.15 * math.sin(q[0] * 5 + k) * math.sin(q[1] * 6 + 2 * k)
            v.co = (q[0] * r * 1.3, q[1] * r, q[2] * r * 0.6)
        m_.rotation_euler = (0, 0, rng.uniform(0, 3.14))
        bpy.ops.object.shade_smooth(); m_.data.materials.append(MOSS)
    # pebbles around the base
    for i, (x, y, sz) in enumerate(((0.82, -0.32, 0.12), (-0.78, -0.36, 0.09), (0.6, 0.44, 0.1), (-0.5, 0.45, 0.07))):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=sz, location=(x, y, sz * 0.3))
        pb = bpy.context.object; pb.name = 'Pebble'; pb.scale = (1.25, 1.0, 0.6); pb.rotation_euler = (0, 0, i * 1.3)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(30)); pb.data.materials.append(ROCKD)
    print('rock dims', o.dimensions[:], 'tris', sum(len(p.vertices) - 2 for p in me.polygons), 'moss clumps', len(picked))
    finish('rock')

if __name__ == '__main__':
    which = sys.argv[1:] or ['dog', 'shoe', 'clipboard', 'frame', 'rock']
    for w in which: globals()['build_' + w]()
