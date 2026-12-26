# Street furniture kit for the lakeside town (Roblox-Studio "chunky part" look, warm palette).
# Exports 15 GLBs (st_*) into assets/ and the tileable cobblestone texture textures/cobble_col.jpg.
# Conventions: Blender Z-up, 1 unit = 1 scene unit (avatar 2.4 tall), FRONT faces -Y,
# origin = ground centre of the footprint. Glowing parts use the material named exactly 'LampGlass'.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np
from mathutils import Vector, Matrix, Euler
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.spatial import cKDTree

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TEXOUT = os.path.join(ROOT, 'textures'); os.makedirs(TEXOUT, exist_ok=True)
TMP = os.path.join(ROOT, 'build', 'tex_street'); os.makedirs(TMP, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
if not os.path.exists(FONT): FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
RNG = np.random.default_rng(42)

# ====================================================================== textures (numpy / PIL)
def blur_wrap(a, n=2):
    for _ in range(n):
        a = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5
    return a

def value_noise(size, cells, seed):
    """Tileable smooth value noise in [0,1]."""
    r = np.random.default_rng(seed); g = r.random((cells, cells))
    x = np.arange(size) * cells / size; i0 = np.floor(x).astype(int); f = x - i0; f = f * f * (3 - 2 * f)
    i1 = (i0 + 1) % cells
    a = g[i0][:, i0] * (1 - f)[None, :] + g[i0][:, i1] * f[None, :]
    b = g[i1][:, i0] * (1 - f)[None, :] + g[i1][:, i1] * f[None, :]
    return a * (1 - f)[:, None] + b * f[:, None]

def fbm(size, seed, octaves=(4, 8, 16, 32)):
    t = sum(value_noise(size, c, seed + k) / (k + 1) for k, c in enumerate(octaves))
    return (t - t.min()) / (t.max() - t.min())

def save(arr, name, q=88):
    p = os.path.join(TMP, name); Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8)).save(p, quality=q); return p

def tex_cobble(size=512):
    """Tileable warm cobblestone: wrapped Voronoi cells, rounded/shaded stones, dark sandy mortar."""
    r = np.random.default_rng(11); n = 9
    pts = []
    for i in range(n):
        for j in range(n):
            pts.append(((i + 0.5 + r.uniform(-0.33, 0.33)) / n, (j + 0.5 + r.uniform(-0.33, 0.33)) / n))
    pts = np.array(pts); tiled = np.concatenate([pts + (dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)])
    ids = np.tile(np.arange(len(pts)), 9)
    yy, xx = np.mgrid[0:size, 0:size] / size
    q = np.stack([xx.ravel(), yy.ravel()], 1)
    # slight domain warp for irregular outlines
    w = (fbm(size, 5) - 0.5) * 0.035
    q = q + np.stack([w.ravel(), np.roll(w, size // 3, 0).ravel()], 1)
    d, k = cKDTree(tiled).query(q, k=2)
    edge = ((d[:, 1] - d[:, 0]) * n).reshape(size, size)            # 0 at the cell borders
    cell = ids[k[:, 0]].reshape(size, size)
    pal = np.array([[0.56, 0.42, 0.30], [0.47, 0.36, 0.27], [0.62, 0.50, 0.37], [0.43, 0.34, 0.28],
                    [0.52, 0.45, 0.38], [0.58, 0.40, 0.26], [0.40, 0.31, 0.24], [0.50, 0.40, 0.33]])
    cc = pal[r.integers(0, len(pal), len(pts))] * r.uniform(0.85, 1.12, (len(pts), 1))
    col = cc[cell]
    # dome shading: bright centres, darker rims, light from top-left
    dome = np.clip(edge / 0.55, 0, 1) ** 0.6
    centre = tiled[k[:, 0]].reshape(size, size, 2)
    dx = (xx - centre[..., 0]); dy = (yy - centre[..., 1])
    dx -= np.round(dx); dy -= np.round(dy)
    light = 1 + 0.9 * (-dx - dy) * n * 0.35 * (1 - dome)
    grit = fbm(size, 21, (16, 32, 64, 128))
    col = col * (0.55 + 0.45 * dome)[..., None] * light[..., None] * (0.82 + 0.3 * grit)[..., None]
    mortar = np.array([0.22, 0.18, 0.14]) * (0.8 + 0.4 * grit)[..., None]
    m = np.clip((edge - 0.05) / 0.06, 0, 1)[..., None]
    out = mortar * (1 - m) + col * m
    out = out * (0.9 + 0.2 * fbm(size, 33, (2, 4))[..., None])          # large scale dirt variation
    out = 0.85 * out + 0.15 * out.mean(-1, keepdims=True)
    return np.clip(out, 0, 1)

def tex_wood(size=256, base=(0.50, 0.32, 0.17), planks=4, seed=3):
    r = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:size, 0:size] / size
    n = fbm(size, seed, (4, 8, 16))
    grain = 0.5 + 0.5 * np.sin((yy * planks * 9 + n * 2.5 + 0.3 * np.sin(xx * 2 * np.pi * 3)) * 2 * np.pi)
    fib = blur_wrap(r.normal(0, 1, (size, size)), 1); fib = np.roll(fib, 0, 1)
    for _ in range(5): fib = (fib + np.roll(fib, 1, 1) + np.roll(fib, -1, 1)) / 3     # stretch along x
    t = 0.82 + 0.10 * grain + 0.04 * fib
    pl = np.floor(yy * planks).astype(int); tint = r.uniform(0.86, 1.1, planks)[pl]
    gap = np.abs((yy * planks) % 1 - 0.0); gap = np.minimum(gap, 1 - gap)
    seam = np.clip(gap * size / planks / 2.2, 0.35, 1)
    knots = np.zeros((size, size))
    for _ in range(3):
        cx, cy = r.random(2); d = np.sqrt(((xx - cx + 0.5) % 1 - 0.5) ** 2 * 1.0 + ((yy - cy + 0.5) % 1 - 0.5) ** 2 * 9)
        knots += np.exp(-(d / 0.03) ** 2)
    t = t * tint * seam * (1 - 0.35 * np.clip(knots, 0, 1))
    return np.clip(np.array(base)[None, None, :] * t[..., None] * 1.12, 0, 1)

def tex_leaves(size=256, seed=8, base=(0.18, 0.36, 0.12)):
    r = np.random.default_rng(seed)
    img = Image.new('RGB', (size, size), tuple(int(c * 160) for c in base)); d = ImageDraw.Draw(img)
    for _ in range(1400):
        x, y = r.random(2) * size; s = r.uniform(4, 10); sh = r.uniform(0.55, 1.35)
        c = tuple(int(255 * min(1, base[i] * sh * r.uniform(0.9, 1.1) + (0.06 if i == 0 else 0) * r.random())) for i in range(3))
        for ox in (-size, 0, size):
            for oy in (-size, 0, size):
                d.ellipse([x + ox - s, y + oy - s * 0.6, x + ox + s, y + oy + s * 0.6], fill=c)
    a = np.asarray(img.filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) / 255
    return np.clip(a * (0.75 + 0.45 * fbm(size, seed, (4, 8)))[..., None], 0, 1)

def tex_soil(size=256, seed=4):
    n = fbm(size, seed, (8, 16, 32, 64)); r = np.random.default_rng(seed)
    speck = (r.random((size, size)) > 0.985) * 0.25
    t = 0.6 + 0.5 * n + speck
    return np.clip(np.array([0.24, 0.15, 0.09])[None, None] * t[..., None], 0, 1)

def tex_sign(text, w=512, h=128):
    img = Image.new('RGB', (w, h), (22, 92, 52)); d = ImageDraw.Draw(img)
    d.rounded_rectangle([5, 5, w - 6, h - 6], radius=14, outline=(240, 240, 232), width=6)
    f = ImageFont.truetype(FONT, 78)
    bb = d.textbbox((0, 0), text, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.text(((w - tw) / 2 - bb[0], (h - th) / 2 - bb[1]), text, font=f, fill=(245, 245, 238))
    return np.asarray(img).astype(np.float32) / 255

def octagon_pts(R):
    return [(R * math.cos(math.radians(22.5 + 45 * k)), R * math.sin(math.radians(22.5 + 45 * k))) for k in range(8)]

def tex_stop(size=256):
    img = Image.new('RGB', (size, size), (235, 235, 230)); d = ImageDraw.Draw(img)
    def px(pts, s): return [((x / s + 0.5) * size, (0.5 - z / s) * size) for x, z in pts]
    d.polygon(px(octagon_pts(1.0), 2.0), fill=(240, 240, 235))
    d.polygon(px(octagon_pts(0.90), 2.0), fill=(186, 22, 20))
    f = ImageFont.truetype(FONT, 66); bb = d.textbbox((0, 0), 'STOP', font=f)
    d.text(((size - (bb[2] - bb[0])) / 2 - bb[0], (size - (bb[3] - bb[1])) / 2 - bb[1]), 'STOP', font=f, fill=(248, 248, 244))
    return np.asarray(img).astype(np.float32) / 255

# ====================================================================== bpy helpers
import kit as _kit
def box(name, size, loc, m, bevel=0.06, segs=3, parent=None):
    o = _kit.box(name, size, loc, m, bevel, segs, parent); set_origin(o, loc); return o
TEXCACHE = {}
def texfile(key, fn):
    if key not in TEXCACHE: TEXCACHE[key] = save(fn(), key + '.jpg')
    return TEXCACHE[key]

def pmat(name, rgb, rough=0.55, metal=0.0):
    m = mat(name, rgb, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal
    m.use_backface_culling = False
    return m

def imat(name, path, rough=0.7, metal=0.0):
    m = pmat(name, (1, 1, 1), rough, metal); nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); t.image.pack()
    nt.links.new(t.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m

def lampglass():
    m = pmat('LampGlass', (1.0, 0.82, 0.5), 0.2)
    return m

def uvbox(o, s=1.0, off=(0.0, 0.0)):
    """Planar projection per face on its dominant axis (world-ish coords), s = tiles per unit."""
    bm = bmesh.new(); bm.from_mesh(o.data); lay = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = l.vert.co + o.location
            u, v = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[ax]
            l[lay].uv = (u * s + off[0], v * s + off[1])
    bm.to_mesh(o.data); bm.free(); return o

def fix(o):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free(); return o

def lth(name, prof, m, segs=32, loc=(0, 0, 0), rotz=0.0):
    o = fix(lathe(name, prof, m, segs, loc)); o.rotation_euler.z = rotz; return o

def rod(name, p1, p2, r, m, verts=12):
    p1, p2 = Vector(p1), Vector(p2); d = p2 - p1
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(p1 + p2) / 2)
    o = bpy.context.object; o.name = name
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); o.data.materials.append(m); return o

def blob(name, r, loc, m, scale=(1, 1, 1), seg=8, rings=5, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o

def ico(name, r, loc, m, scale=(1, 1, 1), sub=1, smooth=True):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.object; o.name = name; o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    if smooth: bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o

def torus(name, R, r, loc, m, rot=(0, 0, 0), maj=24, mino=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=maj, minor_segments=mino, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def prism(name, pts, depth, m, loc=(0, 0, 0), rotz=0.0, bevel=0.0):
    """Polygon pts in the XZ plane (front view), extruded along +Y by depth (centred)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [bm.verts.new((x, -depth / 2, z)) for x, z in pts]
    f = bm.faces.new(vs); bm.normal_update()
    if f.normal.y > 0: f.normal_flip()
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.y += depth
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler.z = rotz
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True)
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 1; md.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35)); o.data.materials.append(m); return o

def decal(name, pts, m, loc, rotz=0.0):
    """Flat textured polygon in XZ, facing -Y; UV = bbox of pts (reads left-to-right from the front)."""
    xs = [p[0] for p in pts]; zs = [p[1] for p in pts]
    x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, 0, z)) for x, z in pts]); bm.normal_update()
    if f.normal.y > 0: f.normal_flip()
    lay = bm.loops.layers.uv.new('UVMap')
    for l in f.loops: l[lay].uv = ((l.vert.co.x - x0) / (x1 - x0), (l.vert.co.z - z0) / (z1 - z0))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler.z = rotz; o.data.materials.append(m); return o

def rect(w, h): return [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]

def join_all(name, keep=()):
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name not in keep and o.parent is None]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join(); o = bpy.context.object; o.name = name
    set_origin(o, (0, 0, 0)); return o

def join_list(name, obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join(); o = bpy.context.object; o.name = name; set_origin(o, (0, 0, 0)); return o

def tris():
    dg = bpy.context.evaluated_depsgraph_get(); n = 0
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); n += len(me.loop_triangles); o.evaluated_get(dg).to_mesh_clear()
    return n

def recentre(o):
    """Shift mesh so the XY bbox centre sits on the origin (ground centre of the footprint)."""
    xs = [v.co.x for v in o.data.vertices]; ys = [v.co.y for v in o.data.vertices]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    for v in o.data.vertices: v.co.x -= cx; v.co.y -= cy
    return o

STATS = {}
def done(name):
    STATS[name] = tris(); export(name)

# shared palette
def M_iron(): return pmat('Iron', (0.045, 0.045, 0.05), 0.45, 0.55)
def M_white(): return pmat('WhitePaint', (0.92, 0.90, 0.85), 0.6)
def M_galv(): return pmat('Galvanized', (0.60, 0.63, 0.66), 0.45, 0.2)   # low metal: reads silver-grey, not env-tinted tan
def M_wood(name='Wood', base=(0.50, 0.32, 0.17), seed=3, planks=4):
    return imat(name, texfile(f'wood_{seed}_{planks}', lambda: tex_wood(256, base, planks, seed)), 0.75)
FLOWER_COLS = [(0.85, 0.10, 0.12), (0.95, 0.45, 0.65), (0.98, 0.80, 0.15), (0.55, 0.25, 0.75),
               (0.97, 0.95, 0.92), (0.98, 0.45, 0.10), (0.35, 0.45, 0.90)]

def flower(tag, x, y, z0, h, col_i, stem_m, cent_m, petal_ms, r=0.07, kind=None):
    out = [rod(f'{tag}_stem', (x, y, z0), (x + RNG.uniform(-0.03, 0.03), y + RNG.uniform(-0.03, 0.03), z0 + h), 0.012, stem_m, 6)]
    top = out[0].location * 2 - Vector((x, y, z0))
    kind = kind or ('daisy' if RNG.random() < 0.6 else 'tulip')
    pm = petal_ms[col_i]
    if kind == 'daisy':
        out.append(blob(f'{tag}_c', r * 0.42, top, cent_m, (1, 1, 0.6), 6, 4))
        a0 = RNG.uniform(0, 6.28)
        for k in range(5):
            a = a0 + k * 2 * math.pi / 5
            out.append(blob(f'{tag}_p{k}', r * 0.55, top + Vector((math.cos(a) * r * 0.62, math.sin(a) * r * 0.62, -0.005)), pm,
                            (1.0, 0.6, 0.3), 6, 4, (0, 0, a)))
    else:  # tulip cup
        out.append(lth(f'{tag}_t', [(0.0, -0.005), (r * 0.55, 0.01), (r * 0.75, r * 0.7), (r * 0.62, r * 1.35), (r * 0.5, r * 1.45)], pm, 6,
                       loc=tuple(top - Vector((0, 0, 0.02)))))
    # leaf
    a = RNG.uniform(0, 6.28)
    out.append(blob(f'{tag}_lf', 0.06, (x + math.cos(a) * 0.04, y + math.sin(a) * 0.04, z0 + h * 0.35), stem_m, (1.0, 0.35, 0.12), 6, 4, (0.5, 0, a)))
    return out

def flower_mats():
    return (pmat('Stem', (0.16, 0.40, 0.12), 0.7), pmat('FlowerCentre', (0.95, 0.72, 0.1), 0.6),
            [pmat(f'Petal{i}', c, 0.55) for i, c in enumerate(FLOWER_COLS)])

# ====================================================================== 1 hydrant
def build_hydrant():
    reset()
    RED = pmat('HydrantRed', (0.72, 0.07, 0.05), 0.42); CAP = pmat('HydrantCap', (0.82, 0.80, 0.74), 0.35, 0.6)
    lth('base', [(0.27, 0.0), (0.27, 0.06), (0.22, 0.075), (0.18, 0.10), (0.17, 0.13)], RED)
    lth('barrel', [(0.17, 0.13), (0.165, 0.40), (0.165, 0.60)], RED)
    lth('collar', [(0.165, 0.60), (0.215, 0.61), (0.215, 0.67), (0.19, 0.68), (0.18, 0.70)], RED)
    lth('bonnet', [(0.18, 0.70), (0.17, 0.76), (0.13, 0.82), (0.07, 0.855), (0.0, 0.865)], CAP)
    cyl('nut', 0.05, 0.07, (0, 0, 0.89), CAP, verts=5)
    lth('nutbase', [(0.065, 0.85), (0.065, 0.865), (0.05, 0.87)], CAP)
    for k in range(8):   # flange bolts
        a = k * math.pi / 4 + 0.2
        cyl(f'bolt{k}', 0.018, 0.03, (0.235 * math.cos(a), 0.235 * math.sin(a), 0.075), CAP, verts=6)
        cyl(f'cbolt{k}', 0.014, 0.025, (0.2 * math.cos(a), 0.2 * math.sin(a), 0.68), CAP, verts=6)
    for s in (-1, 1):    # side hose nozzles along X
        cyl(f'noz{s}', 0.065, 0.12, (s * 0.22, 0, 0.46), RED, rot=(0, math.pi / 2, 0))
        cyl(f'nozring{s}', 0.078, 0.03, (s * 0.27, 0, 0.46), RED, rot=(0, math.pi / 2, 0))
        cyl(f'nozcap{s}', 0.07, 0.06, (s * 0.31, 0, 0.46), CAP, verts=6, rot=(0, math.pi / 2, 0))
        cyl(f'noznut{s}', 0.025, 0.04, (s * 0.355, 0, 0.46), CAP, verts=5, rot=(0, math.pi / 2, 0))
    # big front pumper nozzle (-Y)
    cyl('pump', 0.09, 0.12, (0, -0.21, 0.38), RED, rot=(math.pi / 2, 0, 0))
    cyl('pumpring', 0.105, 0.03, (0, -0.265, 0.38), RED, rot=(math.pi / 2, 0, 0))
    cyl('pumpcap', 0.095, 0.07, (0, -0.31, 0.38), CAP, verts=6, rot=(math.pi / 2, 0, 0))
    cyl('pumpnut', 0.03, 0.04, (0, -0.36, 0.38), CAP, verts=5, rot=(math.pi / 2, 0, 0))
    # chain from cap to body
    CH = pmat('Chain', (0.35, 0.34, 0.32), 0.5, 0.8)
    for k in range(5):
        t = k / 4.0
        torus(f'chain{k}', 0.018, 0.005, (0.3 - 0.1 * t, -0.05 - 0.05 * math.sin(t * 3), 0.40 - 0.06 * math.sin(t * math.pi)), CH,
              rot=(0, math.pi / 2 * (k % 2), 0.3), maj=8, mino=4)
    join_all('Hydrant'); done('st_hydrant')

# ====================================================================== 2 trashcan
def build_trashcan():
    reset()
    G = M_galv(); D = pmat('GalvDark', (0.40, 0.42, 0.44), 0.5, 0.2); IN = pmat('CanInside', (0.08, 0.08, 0.08), 0.9)
    prof = [(0.30, 0.0), (0.31, 0.03), (0.31, 0.06)]
    z = 0.06
    for i in range(7):            # corrugated ribs
        prof += [(0.325 + i * 0.006, z + 0.02), (0.325 + i * 0.006, z + 0.05), (0.312 + i * 0.006, z + 0.07)]; z += 0.12
    prof += [(0.36, 0.92), (0.375, 0.93), (0.375, 0.96), (0.355, 0.965), (0.35, 0.90)]
    lth('can', prof, G, 40)
    cyl('bottom', 0.30, 0.02, (0, 0, 0.01), D, 32)
    cyl('dark', 0.345, 0.02, (0, 0, 0.88), IN, 32)
    # lid (slightly askew for character)
    lid = lth('lid', [(0.395, 0.0), (0.395, 0.045), (0.36, 0.06), (0.28, 0.095), (0.15, 0.12), (0.0, 0.125)], G, 40)
    hb = [cyl('lidknob', 0.06, 0.02, (0, 0, 0.13), D, 16)]
    hb.append(rod('h0', (-0.1, 0, 0.13), (-0.1, 0, 0.19), 0.014, D, 8)); hb.append(rod('h1', (0.1, 0, 0.13), (0.1, 0, 0.19), 0.014, D, 8))
    hb.append(rod('h2', (-0.11, 0, 0.195), (0.11, 0, 0.195), 0.02, D, 10))
    L = join_list('Lid', [lid] + hb); L.location = (0.02, 0.0, 0.945); L.rotation_euler = (0.06, -0.04, 0.3)
    for s in (-1, 1):             # side handles
        rod(f'sh{s}a', (s * 0.37, -0.09, 0.80), (s * 0.43, -0.09, 0.80), 0.014, D, 8)
        rod(f'sh{s}b', (s * 0.37, 0.09, 0.80), (s * 0.43, 0.09, 0.80), 0.014, D, 8)
        rod(f'sh{s}c', (s * 0.43, -0.10, 0.80), (s * 0.43, 0.10, 0.80), 0.018, D, 8)
        box(f'shp{s}', (0.02, 0.24, 0.07), (s * 0.365, 0, 0.80), D, bevel=0.008, segs=1)
    for k in range(6):            # rivets around rim
        a = k * math.pi / 3
        blob(f'rv{k}', 0.012, (0.372 * math.cos(a), 0.372 * math.sin(a), 0.945), D, seg=6, rings=4)
    join_all('Trashcan'); done('st_trashcan')

# ====================================================================== 3 street-name sign
def build_sign():
    reset()
    POST = pmat('SignPost', (0.10, 0.20, 0.14), 0.45, 0.5); BL = pmat('SignGreen', (0.09, 0.36, 0.20), 0.45)
    lth('post', [(0.14, 0.0), (0.14, 0.05), (0.10, 0.08), (0.08, 0.18), (0.055, 0.25), (0.045, 0.3), (0.045, 2.5),
                 (0.06, 2.52), (0.06, 2.56), (0.045, 2.58), (0.045, 2.64), (0.0, 2.645)], POST, 20)
    # cast cap bracket holding the lower blade, small clamp block between blades, finial on top
    box('capbrk', (0.14, 0.10, 0.06), (0, 0, 2.66), POST, bevel=0.015, segs=1)
    box('midclamp', (0.10, 0.10, 0.05), (0, 0, 2.985), POST, bevel=0.012, segs=1)
    box('topclamp', (0.08, 0.14, 0.05), (0, 0, 3.27), POST, bevel=0.012, segs=1)
    lth('fcollar', [(0.04, 3.29), (0.05, 3.31), (0.03, 3.34)], POST, 12)
    blob('finial', 0.05, (0, 0, 3.38), POST, (1, 1, 1.25), 12, 8)
    for z, text, rotz in ((2.82, 'LAKE RD', 0.0), (3.13, 'ELM ST', math.pi / 2)):
        m = imat('Sign_' + text.replace(' ', ''), texfile('sign_' + text, lambda t=text: tex_sign(t)), 0.5)
        b = box('blade_' + text, (1.30, 0.04, 0.26), (0, 0, 0), BL, bevel=0.012, segs=2)
        f1 = decal('f_' + text, rect(1.28, 0.24), m, (0, -0.021, 0))
        f2 = decal('b_' + text, rect(1.28, 0.24), m, (0, 0.021, 0), rotz=math.pi)
        o = join_list('Blade_' + text, [b, f1, f2]); o.location = (0, 0, z); o.rotation_euler.z = rotz
        bpy.ops.object.transform_apply(location=True, rotation=True)
    join_all('StreetSign'); done('st_sign')

# ====================================================================== 4 stop sign
def build_stopsign():
    reset()
    POST = M_galv(); BACK = pmat('SignBack', (0.55, 0.56, 0.57), 0.5, 0.7)
    m = imat('StopFace', texfile('stop', tex_stop), 0.45)
    lth('post', [(0.11, 0.0), (0.11, 0.04), (0.06, 0.07), (0.04, 0.10), (0.04, 2.6), (0.03, 2.62), (0.0, 2.625)], POST, 12)
    # square-section channel look: back strap & bolts
    box('strap', (0.10, 0.04, 0.75), (0, -0.045, 2.25), BACK, bevel=0.01, segs=1)
    R = 0.45; zc = 2.25
    prism('oct', octagon_pts(R), 0.03, BACK, loc=(0, -0.075, zc), bevel=0.01)
    decal('face', octagon_pts(R * 0.995), m, (0, -0.0905, zc))
    for dz in (-0.25, 0.25):
        cyl(f'bolt{dz}', 0.018, 0.02, (0, -0.095, zc + dz), BACK, verts=8, rot=(math.pi / 2, 0, 0))
    join_all('StopSign'); done('st_stopsign')

# ====================================================================== 5 postbox (blue street collection box)
def build_postbox():
    reset()
    BLUE = pmat('PostBlue', (0.07, 0.17, 0.45), 0.4, 0.2); TRIM = pmat('PostTrim', (0.05, 0.11, 0.30), 0.45, 0.3)
    MET = pmat('Steel', (0.7, 0.7, 0.68), 0.3, 0.9); RED = pmat('PostRed', (0.75, 0.1, 0.08), 0.45)
    W, D = 0.62, 0.56
    box('body', (W, D, 0.78), (0, 0, 0.30 + 0.39), BLUE, bevel=0.03, segs=2)
    top = cyl('top', D / 2, W, (0, 0, 1.08), BLUE, verts=24, rot=(0, math.pi / 2, 0))
    for s in (-1, 1):
        cyl(f'rim{s}', D / 2 + 0.012, 0.025, (s * (W / 2 + 0.002), 0, 1.08), TRIM, verts=24, rot=(0, math.pi / 2, 0))
    box('skirt', (W + 0.04, D + 0.04, 0.05), (0, 0, 0.32), TRIM, bevel=0.015, segs=1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f'leg{sx}{sy}', (0.07, 0.07, 0.30), (sx * 0.25, sy * 0.22, 0.15), TRIM, bevel=0.012, segs=1)
            box(f'foot{sx}{sy}', (0.13, 0.13, 0.025), (sx * 0.25, sy * 0.22, 0.0125), TRIM, bevel=0.008, segs=1)
    # pull-down mail chute on the front
    ch = box('chute', (0.42, 0.10, 0.20), (0, 0, 0), BLUE, bevel=0.02, segs=2)
    ch.location = (0, -D / 2 - 0.03, 0.98); ch.rotation_euler.x = -0.35
    box('slotdark', (0.36, 0.02, 0.04), (0, -D / 2 - 0.075, 0.90), pmat('Dark', (0.02, 0.02, 0.03), 0.9), bevel=0.005, segs=1)
    rod('handle', (-0.12, -D / 2 - 0.1, 1.04), (0.12, -D / 2 - 0.1, 1.04), 0.016, MET, 10)
    for s in (-1, 1): rod(f'hp{s}', (s * 0.12, -D / 2 - 0.1, 1.04), (s * 0.12, -D / 2 - 0.06, 1.02), 0.014, MET, 8)
    # info plate, lock, door seams, eagle-free stripe
    box('plate', (0.34, 0.012, 0.16), (0, -D / 2 - 0.006, 0.62), pmat('PlateWhite', (0.9, 0.9, 0.86), 0.5), bevel=0.006, segs=1)
    for i in range(3): box(f'pl{i}', (0.26 - i * 0.05, 0.014, 0.018), (0, -D / 2 - 0.008, 0.66 - i * 0.035), BLUE, bevel=0.0, segs=1)
    cyl('lock', 0.035, 0.02, (0.2, -D / 2 - 0.01, 0.45), MET, verts=12, rot=(math.pi / 2, 0, 0))
    box('stripe', (W + 0.005, D + 0.005, 0.05), (0, 0, 0.82), RED, bevel=0.0, segs=1)
    box('doorseam', (0.5, 0.01, 0.006), (0, -D / 2 - 0.004, 0.40), TRIM, bevel=0, segs=1)
    for sx in (-1, 1):
        for z in (0.4, 0.75):
            blob(f'rv{sx}{z}', 0.01, (sx * 0.27, -D / 2 - 0.004, z), MET, seg=6, rings=4)
    join_all('Postbox'); done('st_postbox')

# ====================================================================== 6 planter
def build_planter():
    reset()
    WD = M_wood('PlanterWood', (0.50, 0.34, 0.20), 5, 3); DK = M_wood('PlanterWoodDark', (0.38, 0.22, 0.12), 6, 1)
    SOIL = imat('Soil', texfile('soil', tex_soil), 0.95)
    L, D, H = 1.3, 0.55, 0.5
    for i in range(3):            # horizontal planks on all four sides
        z = 0.06 + 0.075 + i * 0.145
        for s in (-1, 1):
            uvbox(box(f'pf{i}{s}', (L - 0.08, 0.04, 0.13), (0, s * D / 2, z), WD, bevel=0.012, segs=1), 1.2, (0, i * 0.33))
            uvbox(box(f'ps{i}{s}', (0.04, D - 0.08, 0.13), (s * L / 2, 0, z), WD, bevel=0.012, segs=1), 1.2, (0.3, i * 0.33))
    for sx in (-1, 1):
        for sy in (-1, 1):
            uvbox(box(f'post{sx}{sy}', (0.09, 0.09, H + 0.02), (sx * (L / 2 - 0.0), sy * (D / 2 - 0.0), (H + 0.02) / 2 + 0.02), DK, bevel=0.015, segs=1), 1)
            box(f'foot{sx}{sy}', (0.11, 0.11, 0.04), (sx * L / 2, sy * D / 2, 0.02), DK, bevel=0.01, segs=1)
    for s in (-1, 1):             # top cap rim
        uvbox(box(f'rimf{s}', (L + 0.14, 0.08, 0.035), (0, s * D / 2, H + 0.045), DK, bevel=0.01, segs=1), 1)
        uvbox(box(f'rims{s}', (0.08, D + 0.06, 0.035), (s * L / 2, 0, H + 0.045), DK, bevel=0.01, segs=1), 1)
    uvbox(box('soil', (L - 0.06, D - 0.06, 0.06), (0, 0, H - 0.01), SOIL, bevel=0.01, segs=1), 1.5)
    st, ce, pm = flower_mats()
    LEAF = imat('PlanterLeaves', texfile('leaves', tex_leaves), 0.8)
    for i in range(7):            # foliage clumps
        x = -0.5 + i * 0.167
        uvbox(ico(f'clump{i}', 0.15, (x, RNG.uniform(-0.08, 0.08), H + 0.06), LEAF, (1.1, 0.9, 0.7), 1, smooth=False), 2)
    k = 0
    for i in range(6):
        for j in (-1, 1):
            x = -0.54 + i * 0.215 + RNG.uniform(-0.04, 0.04); y = j * 0.11 + RNG.uniform(-0.03, 0.03)
            flower(f'f{k}', x, y, H, RNG.uniform(0.26, 0.42), k % len(FLOWER_COLS), st, ce, pm, r=0.1); k += 1
    join_all('Planter'); done('st_planter')

# ====================================================================== 7 picket fence
def picket_pts(w, h, tip):
    return [(-w / 2, 0), (w / 2, 0), (w / 2, h - tip), (0, h), (-w / 2, h - tip)]

def build_fence():
    reset()
    W = M_white(); SH = pmat('WhiteShadow', (0.80, 0.78, 0.73), 0.65)
    n = 18; span = 3.8
    for i in range(n):
        x = -span / 2 + (i + 0.5) * span / n
        h = 1.02 + (0.02 if i % 2 else 0)
        prism(f'pk{i}', picket_pts(0.13, h, 0.09), 0.035, W, loc=(x, -0.02, 0.04), bevel=0.008)
    for z in (0.28, 0.80):
        box(f'rail{z}', (4.0, 0.05, 0.09), (0, 0.025, z), SH, bevel=0.012, segs=1)
    for s in (-1, 1):
        box(f'post{s}', (0.14, 0.14, 1.12), (s * 1.95, 0.01, 0.56), W, bevel=0.02, segs=2)
        box(f'postcapb{s}', (0.19, 0.19, 0.04), (s * 1.95, 0.01, 1.14), W, bevel=0.01, segs=1)
        prism(f'cap{s}', [(-0.08, 0), (0.08, 0), (0, 0.09)], 0.16, W, loc=(s * 1.95, 0.01, 1.16), bevel=0.0)
        bpy.context.object  # pyramid made of two crossed prisms
        prism(f'cap2{s}', [(-0.08, 0), (0.08, 0), (0, 0.09)], 0.16, W, loc=(s * 1.95, 0.01, 1.16), rotz=math.pi / 2)
    box('kick', (4.0, 0.04, 0.06), (0, 0.0, 0.03), SH, bevel=0.01, segs=1)
    join_all('PicketFence'); done('st_picket_fence')

# ====================================================================== 8 gate
def build_gate():
    reset()
    W = M_white(); SH = pmat('WhiteShadow', (0.80, 0.78, 0.73), 0.65); IR = M_iron()
    PX = 0.72
    for s in (-1, 1):
        box(f'gpost{s}', (0.16, 0.16, 1.30), (s * PX, 0, 0.65), W, bevel=0.025, segs=2)
        box(f'gcap{s}', (0.21, 0.21, 0.05), (s * PX, 0, 1.325), W, bevel=0.012, segs=1)
        blob(f'gball{s}', 0.075, (s * PX, 0, 1.42), W, seg=12, rings=8)
    hinge = empty('GateHinge', (-0.62, -0.02, 0))
    parts = []
    n = 7; x0, x1 = -0.58, 0.58
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        h = 0.95 + 0.17 * math.cos((x / 0.6) * math.pi / 2)        # arched top
        parts.append(prism(f'gp{i}', picket_pts(0.12, h, 0.09), 0.035, W, loc=(x, -0.02, 0.06), bevel=0.008))
    for z in (0.25, 0.78):
        parts.append(box(f'grail{z}', (1.18, 0.05, 0.09), (0, 0.025, z), SH, bevel=0.012, segs=1))
    parts.append(rod('brace', (-0.52, 0.03, 0.30), (0.52, 0.03, 0.74), 0.035, SH, 4))
    for z in (0.25, 0.78):          # black strap hinges
        parts.append(box(f'hinge{z}', (0.30, 0.012, 0.05), (-0.46, -0.045, z), IR, bevel=0.005, segs=1))
        parts.append(cyl(f'hpin{z}', 0.018, 0.12, (-0.62, -0.03, z), IR, verts=8))
    parts.append(box('latch', (0.14, 0.02, 0.04), (0.56, -0.045, 0.80), IR, bevel=0.005, segs=1))
    parts.append(blob('latchknob', 0.025, (0.6, -0.07, 0.80), IR, seg=8, rings=5))
    leaf = join_list('GateLeaf', parts)
    set_origin(leaf, hinge.location)
    leaf.parent = hinge; leaf.matrix_parent_inverse = hinge.matrix_world.inverted()
    box('catch', (0.05, 0.03, 0.06), (PX - 0.1, -0.06, 0.80), IR, bevel=0.005, segs=1)
    join_all('GatePosts', keep=('GateLeaf',)); done('st_gate')

# ====================================================================== 9 classic lamp
def fluted(name, z0, z1, r, m, flutes=12, segs=48):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for z, rr in ((z0, r * 1.0), (z1, r * 0.82)):
        rings.append([bm.verts.new((rr * (1 + 0.09 * math.cos(flutes * 2 * math.pi * i / segs)) * math.cos(2 * math.pi * i / segs),
                                    rr * (1 + 0.09 * math.cos(flutes * 2 * math.pi * i / segs)) * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)])
    for i in range(segs):
        j = (i + 1) % segs; bm.faces.new((rings[0][i], rings[0][j], rings[1][j], rings[1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def build_lamp():
    reset()
    IR = M_iron(); GL = lampglass(); GOLD = pmat('LampBrass', (0.72, 0.52, 0.22), 0.3, 0.85)
    lth('base', [(0.34, 0.0), (0.34, 0.10), (0.30, 0.12), (0.30, 0.16), (0.26, 0.20), (0.26, 0.40), (0.22, 0.44),
                 (0.21, 0.50), (0.17, 0.56), (0.14, 0.70), (0.12, 0.80), (0.14, 0.84), (0.14, 0.90), (0.11, 0.93)], IR, 24)
    for k in range(4):            # base panel bosses
        a = k * math.pi / 2
        box(f'boss{k}', (0.12, 0.03, 0.14), (0.27 * math.cos(a), 0.27 * math.sin(a), 0.30), IR, bevel=0.01, segs=1).rotation_euler.z = a + math.pi / 2
    fluted('shaft', 0.93, 3.05, 0.09, IR)
    lth('collar1', [(0.09, 1.6), (0.12, 1.62), (0.12, 1.68), (0.08, 1.70)], IR, 20)
    lth('collar2', [(0.075, 3.05), (0.11, 3.07), (0.13, 3.12), (0.10, 3.16), (0.08, 3.20), (0.06, 3.55)], IR, 20)
    # crossbar (ladder rest) with ball ends
    rod('xbar', (-0.38, 0, 3.32), (0.38, 0, 3.32), 0.022, IR, 10)
    for s in (-1, 1): blob(f'xball{s}', 0.04, (s * 0.40, 0, 3.32), IR, seg=10, rings=6)
    # four scroll curls supporting the lantern
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        c = Vector((0.13 * math.cos(a), 0.13 * math.sin(a), 3.42))
        torus(f'scroll{k}', 0.07, 0.014, c, IR, rot=(math.pi / 2, 0, a + math.pi / 2), maj=16, mino=6)
        rod(f'sarm{k}', (0.05 * math.cos(a), 0.05 * math.sin(a), 3.30), (0.2 * math.cos(a), 0.2 * math.sin(a), 3.6), 0.014, IR, 6)
        blob(f'sball{k}', 0.025, (0.21 * math.cos(a), 0.21 * math.sin(a), 3.61), GOLD, seg=8, rings=5)
    # lantern
    lth('cup', [(0.06, 3.55), (0.12, 3.58), (0.20, 3.64), (0.22, 3.66), (0.22, 3.70)], IR, 4, rotz=math.pi / 4)
    zb, zt, rb, rt = 3.70, 4.12, 0.20, 0.27          # flared four-sided lantern (half-diagonal radii)
    lth('glass', [(rb * 0.97, zb), (rt * 0.97, zt)], GL, 4, rotz=math.pi / 4)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        rod(f'corner{k}', (rb * math.cos(a), rb * math.sin(a), zb), (rt * math.cos(a), rt * math.sin(a), zt), 0.016, IR, 6)
        # mid mullion on each face
        b = a + math.pi / 4
        rod(f'mull{k}', (rb * 0.707 * math.cos(b), rb * 0.707 * math.sin(b), zb), (rt * 0.707 * math.cos(b), rt * 0.707 * math.sin(b), zt), 0.008, IR, 4)
    lth('band_b', [(0.215, zb - 0.01), (0.225, zb), (0.225, zb + 0.03), (0.205, zb + 0.035)], IR, 4, rotz=math.pi / 4)
    lth('band_t', [(0.27, zt - 0.03), (0.30, zt - 0.02), (0.30, zt + 0.02), (0.26, zt + 0.025)], IR, 4, rotz=math.pi / 4)
    lth('roof', [(0.30, zt + 0.02), (0.33, zt + 0.04), (0.33, zt + 0.06), (0.22, zt + 0.13), (0.10, zt + 0.20), (0.06, zt + 0.22), (0.0, zt + 0.23)], IR, 4, rotz=math.pi / 4)
    lth('vent', [(0.07, zt + 0.21), (0.08, zt + 0.25), (0.06, zt + 0.28), (0.0, zt + 0.285)], IR, 8)
    blob('finial', 0.035, (0, 0, zt + 0.31), GOLD, seg=10, rings=6)
    rod('spike', (0, 0, zt + 0.33), (0, 0, 4.50), 0.012, IR, 6)
    blob('bulb', 0.07, (0, 0, 3.86), GL, (1, 1, 1.3), 12, 8)
    cyl('socket', 0.035, 0.1, (0, 0, 3.74), GOLD, verts=10)
    join_all('LampClassic'); done('st_lamp_classic')

# ====================================================================== 10 park bench
def build_bench():
    reset()
    IR = M_iron(); WD = M_wood('BenchWood', (0.50, 0.32, 0.18), 9, 1)
    L = 2.0
    for s in (-0.88, 0.88):        # cast-iron ends
        rod(f'fleg{s}', (s, -0.30, 0.0), (s, -0.24, 0.42), 0.035, IR, 8)
        rod(f'bleg{s}', (s, 0.24, 0.0), (s, 0.18, 0.42), 0.035, IR, 8)
        rod(f'back{s}', (s, 0.18, 0.42), (s, 0.30, 0.98), 0.03, IR, 8)
        rod(f'sbr{s}', (s, -0.26, 0.40), (s, 0.20, 0.40), 0.03, IR, 8)
        rod(f'arm{s}', (s, 0.22, 0.66), (s, -0.30, 0.66), 0.028, IR, 8)
        rod(f'armp{s}', (s, -0.25, 0.42), (s, -0.30, 0.66), 0.025, IR, 8)
        blob(f'armend{s}', 0.045, (s, -0.32, 0.66), IR, seg=10, rings=6)
        torus(f'curl{s}', 0.07, 0.015, (s, -0.05, 0.22), IR, rot=(0, math.pi / 2, 0), maj=16, mino=6)
        rod(f'diag{s}', (s, -0.27, 0.08), (s, 0.21, 0.08), 0.02, IR, 6)
        for y in (-0.30, 0.24):
            box(f'foot{s}{y}', (0.10, 0.12, 0.03), (s, y, 0.015), IR, bevel=0.008, segs=1)
    rod('midbr', (0, -0.22, 0.40), (0, 0.18, 0.40), 0.025, IR, 6)
    for i in range(5):            # seat slats
        y = -0.25 + i * 0.105
        uvbox(box(f'seat{i}', (L, 0.085, 0.04), (0, y, 0.45), WD, bevel=0.012, segs=1), 0.9, (0, i * 0.23))
    for i in range(3):            # back slats, tilted
        z = 0.60 + i * 0.13; y = 0.21 + (z - 0.42) * 0.215
        o = box(f'back{i}', (L, 0.035, 0.10), (0, y, z), WD, bevel=0.012, segs=1); uvbox(o, 0.9, (0.3, i * 0.31)); o.rotation_euler.x = -0.21
    for s in (-0.6, 0.6):
        blob(f'bolt{s}', 0.012, (s, -0.27, 0.47), IR, seg=6, rings=4)
    join_all('ParkBench'); done('st_bench_park')

# ====================================================================== 11 cobble path tile + texture
def build_cobble():
    reset()
    img = tex_cobble(512); p = os.path.join(TEXOUT, 'cobble_col.jpg')
    Image.fromarray((img * 255).astype(np.uint8)).save(p, quality=90); TEXCACHE['cobble'] = p
    MORT = pmat('CobbleMortar', (0.20, 0.16, 0.12), 0.95)
    box('bed', (2.0, 2.0, 0.04), (0, 0, 0.02), MORT, bevel=0.0)
    cols = [(0.50, 0.37, 0.25), (0.42, 0.32, 0.24), (0.56, 0.44, 0.31), (0.38, 0.30, 0.25), (0.47, 0.41, 0.35),
            (0.55, 0.36, 0.22), (0.35, 0.28, 0.22), (0.45, 0.36, 0.29)]
    sm = [pmat(f'Cobble{i}', tuple(v * 0.66 for v in c), 0.85) for i, c in enumerate(cols)]
    r = np.random.default_rng(5)
    def split(total, lo, hi):
        """Random widths in [lo,hi] summing exactly to total (keeps the tile seamless)."""
        while True:
            w = []; t = 0
            while total - t > hi: x = r.uniform(lo, hi); w.append(x); t += x
            rest = total - t
            if rest >= lo: return w + [rest]
    rows = split(2.0, 0.22, 0.30); y = -1.0
    for j, rh in enumerate(rows):
        x = -1.0
        for i, cw in enumerate(split(2.0, 0.20, 0.40)):
            g = 0.035                                         # mortar gap
            sx, sy, h = cw - g, rh - g, r.uniform(0.05, 0.085)
            o = box(f'cb{i}_{j}', (sx, sy, h), (x + cw / 2, y + rh / 2, 0.025 + h / 2), sm[r.integers(0, len(sm))],
                    bevel=min(sx, sy) * 0.3, segs=2)
            o.rotation_euler = (r.uniform(-0.04, 0.04), r.uniform(-0.04, 0.04), r.uniform(-0.04, 0.04))
            x += cw
        y += rh
    join_all('CobblePath'); done('st_cobble_path')

# ====================================================================== 12 hedge
def build_hedge():
    reset()
    LEAF = imat('HedgeLeaves', texfile('leaves', tex_leaves), 0.85)
    SOIL = imat('Soil', texfile('soil', tex_soil), 0.95)
    uvbox(box('hedge', (3.0, 0.8, 1.0), (0, 0, 0.55), LEAF, bevel=0.14, segs=3), 1.3)
    uvbox(box('bed', (3.1, 0.9, 0.06), (0, 0, 0.03), SOIL, bevel=0.02, segs=1), 1)
    r = np.random.default_rng(9)
    for i in range(22):           # leafy lumps breaking up the silhouette
        side = r.integers(0, 3)
        x = r.uniform(-1.4, 1.4)
        if side == 0: loc = (x, r.uniform(-0.28, 0.28), 1.02)
        else: loc = (x, (0.36 if side == 1 else -0.36), r.uniform(0.3, 0.9))
        uvbox(ico(f'lump{i}', r.uniform(0.13, 0.2), loc, LEAF, (1.4, 0.55 if side else 1.0, 0.5 if side == 0 else 1.1), 2, smooth=True), 2, tuple(r.random(2)))
    join_all('Hedge'); done('st_hedge')

# ====================================================================== 13 flowerbed
def build_flowerbed():
    reset()
    SOIL = imat('Soil', texfile('soil', tex_soil), 0.95)
    st1 = pmat('Edging1', (0.62, 0.55, 0.46), 0.85); st2 = pmat('Edging2', (0.52, 0.45, 0.38), 0.85)
    uvbox(box('soil', (1.9, 0.9, 0.12), (0, 0, 0.06), SOIL, bevel=0.03, segs=2), 1.3)
    r = np.random.default_rng(13)
    for s in (-1, 1):             # stone edging blocks
        for i in range(8):
            box(f'ex{s}{i}', (0.23, 0.12, 0.16), (-0.875 + i * 0.25, s * 0.5, 0.08 + r.uniform(-0.01, 0.01)), st1 if (i + (s > 0)) % 2 else st2, bevel=0.03, segs=1).rotation_euler.z = r.uniform(-0.04, 0.04)
        for i in range(4):
            box(f'ey{s}{i}', (0.12, 0.23, 0.16), (s * 0.99, -0.375 + i * 0.25, 0.08), st2 if i % 2 else st1, bevel=0.03, segs=1).rotation_euler.z = r.uniform(-0.04, 0.04)
    st, ce, pm = flower_mats()
    LEAF = imat('BedLeaves', texfile('leaves', tex_leaves), 0.8)
    for i in range(9):
        uvbox(ico(f'clump{i}', 0.13, (-0.8 + i * 0.2, r.uniform(-0.3, 0.3), 0.13), LEAF, (1.2, 1, 0.6), 1, smooth=False), 2)
    k = 0
    rows = ((-0.28, 0.16, 'daisy'), (0.0, 0.28, 'tulip'), (0.28, 0.40, None))
    for y, h, kind in rows:       # short front row, tall back row
        for i in range(7):
            x = -0.78 + i * 0.26 + r.uniform(-0.04, 0.04)
            ci = (i + (0 if kind == 'daisy' else 2 if kind == 'tulip' else 4)) % len(FLOWER_COLS)
            flower(f'f{k}', x, y + r.uniform(-0.04, 0.04), 0.12, h * r.uniform(0.85, 1.15), ci, st, ce, pm, r=0.075, kind=kind); k += 1
    join_all('Flowerbed'); done('st_flowerbed')

# ====================================================================== 14 bicycle
def build_bicycle():
    reset()
    FR = pmat('BikeRed', (0.78, 0.12, 0.10), 0.35, 0.3); CH = pmat('Chrome', (0.8, 0.8, 0.8), 0.2, 1.0)
    TY = pmat('Tyre', (0.06, 0.06, 0.06), 0.85); GR = pmat('Grip', (0.95, 0.95, 0.92), 0.6)
    SEAT = pmat('Saddle', (0.12, 0.10, 0.09), 0.6); BK = pmat('Basket', (0.85, 0.70, 0.40), 0.7)
    R = 0.30; zc = R + 0.035
    A_r, A_f = Vector((-0.44, 0, zc)), Vector((0.44, 0, zc))
    for nm, a in (('rear', A_r), ('front', A_f)):
        torus(nm + 'tyre', R, 0.035, a, TY, rot=(math.pi / 2, 0, 0), maj=36, mino=8)
        torus(nm + 'rim', R - 0.035, 0.012, a, CH, rot=(math.pi / 2, 0, 0), maj=36, mino=5)
        cyl(nm + 'hub', 0.025, 0.09, a, CH, verts=10, rot=(math.pi / 2, 0, 0))
        for k in range(14):
            t = k * 2 * math.pi / 14; side = 0.03 if k % 2 else -0.03
            rod(f'{nm}sp{k}', a + Vector((0, side, 0)), a + Vector(((R - 0.04) * math.cos(t), 0, (R - 0.04) * math.sin(t))), 0.0035, CH, 3)
        # fender
        fd = torus(nm + 'fender', R + 0.05, 0.03, a, FR, rot=(math.pi / 2, 0, 0), maj=36, mino=6)
        bm = bmesh.new(); bm.from_mesh(fd.data)
        kill = []
        for v in bm.verts:            # keep only the upper arc (torus local XY -> world XZ)
            ang = math.atan2(v.co.y, v.co.x)
            lo, hi = (math.radians(15), math.radians(170)) if nm == 'rear' else (math.radians(10), math.radians(165))
            if not (lo < ang < hi): kill.append(v)
        bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(fd.data); bm.free()
        fd.scale = (1, 1, 0.5)
    BB = Vector((-0.02, 0, 0.31)); ST = Vector((-0.17, 0, 0.74)); HT = Vector((0.30, 0, 0.74)); HB = Vector((0.34, 0, 0.58))
    rod('downtube', BB, HB, 0.03, FR); rod('toptube', ST + Vector((0, 0, -0.06)), HT + Vector((0, 0, -0.04)), 0.026, FR)
    rod('seattube', BB, ST, 0.028, FR); rod('headtube', HB + Vector((0.02, 0, -0.05)), HT + Vector((-0.01, 0, 0.05)), 0.035, FR)
    for s in (-1, 1):
        rod(f'chainstay{s}', BB + Vector((0, s * 0.03, 0)), A_r + Vector((0, s * 0.05, 0)), 0.016, FR, 8)
        rod(f'seatstay{s}', ST + Vector((0, s * 0.02, -0.05)), A_r + Vector((0, s * 0.05, 0)), 0.014, FR, 8)
        rod(f'fork{s}', HB + Vector((0, s * 0.04, -0.04)), A_f + Vector((0, s * 0.05, 0)), 0.017, CH, 8)
    # bars & saddle
    STEM = HT + Vector((-0.03, 0, 0.16))
    rod('stem', HT, STEM, 0.018, CH, 8)
    rod('bar', STEM + Vector((-0.05, -0.26, 0.04)), STEM + Vector((-0.05, 0.26, 0.04)), 0.014, CH, 8)
    rod('barc', STEM + Vector((0, -0.08, 0)), STEM + Vector((0, 0.08, 0)), 0.016, CH, 8)
    for s in (-1, 1):
        rod(f'barbend{s}', STEM + Vector((0, s * 0.08, 0)), STEM + Vector((-0.05, s * 0.14, 0.04)), 0.014, CH, 8)
        rod(f'grip{s}', STEM + Vector((-0.05, s * 0.18, 0.04)), STEM + Vector((-0.05, s * 0.29, 0.04)), 0.022, GR, 10)
        for t in range(3):    # handlebar streamers
            rod(f'str{s}{t}', STEM + Vector((-0.05, s * 0.30, 0.04)), STEM + Vector((-0.12 - 0.03 * t, s * (0.31 + 0.02 * t), -0.12 + 0.03 * t)), 0.006,
                pmat(f'Streamer{t}', [(0.95, 0.3, 0.6), (0.98, 0.85, 0.2), (0.3, 0.6, 0.95)][t], 0.6), 4)
    lth('bell', [(0.0, 0.0), (0.035, 0.0), (0.03, 0.02), (0.015, 0.035), (0.0, 0.037)], CH, 12, loc=tuple(STEM + Vector((-0.02, 0.13, 0.055))))
    rod('seatpost', ST, ST + Vector((-0.03, 0, 0.13)), 0.017, CH, 8)
    blob('saddle', 0.09, ST + Vector((-0.04, 0, 0.17)), SEAT, (1.5, 0.85, 0.35), 12, 6)
    # drivetrain
    cyl('chainring', 0.08, 0.012, BB + Vector((0, 0.05, 0)), CH, verts=18, rot=(math.pi / 2, 0, 0))
    cyl('cog', 0.04, 0.012, A_r + Vector((0, 0.05, 0)), CH, verts=12, rot=(math.pi / 2, 0, 0))
    for dz in (0.08, -0.08):
        rod(f'chain{dz}', BB + Vector((0, 0.05, dz)), A_r + Vector((0, 0.05, dz * 0.5)), 0.008, pmat('ChainDark', (0.2, 0.2, 0.2), 0.5, 0.8), 4)
    for s in (-1, 1):
        p = BB + Vector((0.1 * s, s * 0.07, -0.1 * s * 0.6))
        rod(f'crank{s}', BB + Vector((0, s * 0.06, 0)), p, 0.013, CH, 6)
        box(f'pedal{s}', (0.09, 0.08, 0.02), p + Vector((0, s * 0.05, 0)), pmat('PedalBlk', (0.1, 0.1, 0.1), 0.7), bevel=0.006, segs=1)
    # front basket (wicker-coloured frame)
    bc = A_f + Vector((0.09, 0, 0.47))
    box('bbase', (0.26, 0.30, 0.02), bc + Vector((0, 0, -0.09)), BK, bevel=0.006, segs=1)
    for s in (-1, 1):
        box(f'bwy{s}', (0.26, 0.02, 0.18), bc + Vector((0, s * 0.15, 0)), BK, bevel=0.006, segs=1)
        box(f'bwx{s}', (0.02, 0.30, 0.18), bc + Vector((s * 0.13, 0, 0)), BK, bevel=0.006, segs=1)
    for z in (-0.04, 0.03):
        for s in (-1, 1):
            box(f'bweave{z}{s}', (0.28, 0.32, 0.018), bc + Vector((0, 0, z)), pmat('BasketDark', (0.6, 0.45, 0.25), 0.8), bevel=0.0)
            break
    rod('bstrut', bc + Vector((-0.08, 0, -0.09)), A_f, 0.008, CH, 4)
    # kickstand: built so its foot touches the ground after the lean
    lean = math.radians(9)
    foot = Vector((-0.12, 0.24, 0.24 * math.tan(lean)))
    rod('kick', BB + Vector((-0.08, 0.04, -0.02)), foot, 0.013, CH, 6)
    blob('kickfoot', 0.02, foot, CH, (1.4, 1, 0.5), 8, 4)
    bike = join_all('Bicycle')
    bike.rotation_euler.x = -lean
    bpy.ops.object.transform_apply(rotation=True)
    done('st_bicycle')

# ====================================================================== 15 crates
def crate(tag, size, loc, rotz, WD, DK, IN, lid=True):
    S = size; parts = []
    parts.append(box(tag + 'in', (S - 0.06, S - 0.06, S - 0.06), (0, 0, S / 2), IN, bevel=0.0))
    for i, z in enumerate((S * 0.22, S * 0.5, S * 0.78)):   # side slats
        for s in (-1, 1):
            parts.append(uvbox(box(f'{tag}sx{i}{s}', (S - 0.12, 0.03, S * 0.2), (0, s * (S / 2 - 0.015), z), WD, bevel=0.008, segs=1), 1.1, (i * 0.3, i * 0.21)))
            parts.append(uvbox(box(f'{tag}sy{i}{s}', (0.03, S - 0.12, S * 0.2), (s * (S / 2 - 0.015), 0, z), WD, bevel=0.008, segs=1), 1.1, (i * 0.17, i * 0.4)))
    for sx in (-1, 1):            # corner posts
        for sy in (-1, 1):
            parts.append(uvbox(box(f'{tag}c{sx}{sy}', (0.07, 0.07, S), (sx * (S / 2 - 0.03), sy * (S / 2 - 0.03), S / 2), DK, bevel=0.01, segs=1), 1))
    for z in (0.025, S - 0.025):  # top and bottom frames
        for s in (-1, 1):
            parts.append(uvbox(box(f'{tag}fx{z}{s}', (S, 0.06, 0.05), (0, s * (S / 2 - 0.02), z), DK, bevel=0.01, segs=1), 1))
            parts.append(uvbox(box(f'{tag}fy{z}{s}', (0.06, S, 0.05), (s * (S / 2 - 0.02), 0, z), DK, bevel=0.01, segs=1), 1))
    if lid:
        for i in range(4):
            parts.append(uvbox(box(f'{tag}lid{i}', (S - 0.04, S / 4 - 0.02, 0.025), (0, -S / 2 + (i + 0.5) * S / 4, S + 0.012), WD, bevel=0.006, segs=1), 1.1, (0, i * 0.27)))
    # diagonal brace on the front
    b = uvbox(box(f'{tag}diag', (S * 1.1, 0.025, 0.06), (0, -S / 2 - 0.02, S / 2), DK, bevel=0.008, segs=1), 1); b.rotation_euler.y = math.atan2(S - 0.1, S - 0.1); parts.append(b)
    o = join_list('Crate_' + tag, parts); o.location = loc; o.rotation_euler.z = rotz
    bpy.ops.object.transform_apply(location=True, rotation=True); return o

def build_crates():
    reset()
    WD = M_wood('CrateWood', (0.66, 0.50, 0.33), 21, 1); DK = M_wood('CrateWoodDark', (0.48, 0.33, 0.20), 22, 1)
    IN = pmat('CrateInside', (0.10, 0.07, 0.04), 0.95)
    crate('a', 0.8, (-0.43, 0, 0), 0.05, WD, DK, IN)
    crate('b', 0.8, (0.44, 0.04, 0), -0.08, WD, DK, IN)
    crate('c', 0.75, (0.02, 0.05, 0.825), 0.18, WD, DK, IN, lid=False)
    crate('d', 0.5, (1.05, -0.55, 0), 0.5, WD, DK, IN)
    # apples heaped in the open top crate
    AP = [pmat('Apple', (0.72, 0.08, 0.06), 0.45), pmat('AppleG', (0.55, 0.65, 0.15), 0.5)]
    r = np.random.default_rng(3)
    for i in range(30):
        x, y = r.uniform(-0.26, 0.26, 2)
        p = Vector((x, y, 0)); p.rotate(Euler((0, 0, 0.18)))
        blob(f'apple{i}', 0.07, (0.02 + p.x, 0.05 + p.y, 0.825 + 0.64 + r.uniform(0, 0.05) + (0.03 if abs(x) + abs(y) < 0.3 else 0)), AP[int(r.random() < 0.2)], (1, 1, 0.9), 10, 6)
    recentre(join_all('Crates')); done('st_crates')

# ====================================================================== run all
BUILDERS = [('st_hydrant', build_hydrant), ('st_trashcan', build_trashcan), ('st_sign', build_sign), ('st_stopsign', build_stopsign),
            ('st_postbox', build_postbox), ('st_planter', build_planter), ('st_picket_fence', build_fence), ('st_gate', build_gate),
            ('st_lamp_classic', build_lamp), ('st_bench_park', build_bench), ('st_cobble_path', build_cobble), ('st_hedge', build_hedge),
            ('st_flowerbed', build_flowerbed), ('st_bicycle', build_bicycle), ('st_crates', build_crates)]
USE = {
    'st_hydrant': 'red fire hydrant ~1.0 tall; kerbside on sidewalks', 'st_trashcan': 'lidded galvanized can ~1.15 tall; beside benches/doors',
    'st_sign': 'street-name post ~3.4 tall, crossed blades LAKE RD (X) / ELM ST (Y); street corners', 'st_stopsign': 'stop sign ~2.7 tall, face -Y; corners',
    'st_postbox': 'blue collection box ~1.4 tall; sidewalk near townhall', 'st_planter': 'wood planter 1.3x0.55 with flowers; storefronts/porches',
    'st_picket_fence': 'white picket segment, 4.0 along X (posts at x=+-1.95), tile every 3.9-4.0; house yards', 'st_gate': 'picket gate between 2 posts (1.6 wide); leaf is child of empty GateHinge (rotate Z to open)',
    'st_lamp_classic': 'ornate black iron lamp 4.5 tall, LampGlass lantern + bulb; streets/lakefront', 'st_bench_park': 'cast-iron/wood park bench 2.0 long, sit faces -Y; plaza/lakeside',
    'st_cobble_path': '2x2 raised cobble tile (tileable); or use textures/cobble_col.jpg (512, 1 tile ~2-3 units)', 'st_hedge': 'box hedge 3.0x0.8x1.1; yards',
    'st_flowerbed': '2x1 stone-edged bed with 3 rows of flowers; yards/plaza', 'st_bicycle': 'kid bike leaning on kickstand (+Y side), length X ~1.3; porches',
    'st_crates': 'stack of 4 wooden crates with apples on top ~1.6 tall; docks/festival stalls'}

if __name__ == '__main__':
    only = sys.argv[1:] if len(sys.argv) > 1 else None
    for nm, fn in BUILDERS:
        if only and nm not in only: continue
        fn()
    print('\n==== kit_street manifest ====')
    for nm, _ in BUILDERS:
        p = os.path.join(OUT, nm + '.glb')
        if nm in STATS:
            print(f'{nm:18s} tris={STATS[nm]:6d} size={os.path.getsize(p) / 1024:7.1f} KB  use: {USE[nm]}')
