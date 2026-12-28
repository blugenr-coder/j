# #14 "Never Climb the Mountain": THE VOLCANO KIT (shared helpers for src/models/t14_mtn_*.py). bpy 5.x as a module.
# Style: the lake / #12 kit (bevelled chunky Roblox parts, 2-3 materials per object, packed numpy textures), for ROCK and LAVA:
#   rock()      a chiselled rock = the convex hull of jittered points (big planar facets) -> bevel (the light-catching chamfers)
#               -> per-face materials by facing: TOP faces (normal z > 0.55) get the top texture (ash / gravel / lichen), SIDE faces
#               the STRATA texture (three rock tones in horizontal bands, v = world height), the lowest faces a crust / soot band.
#   split()     the same hull cut in two by a plane (two pieces with matching flat faces): split boulders, Mia's cracking ledge.
#   meta()      metaball blobs -> one mesh (lava lobes, smoke billows).
# Conventions: Blender Z-up, 1 unit = 1 scene unit (R6 adults ~2.1 tall). glTF turns Blender (x, y, z) into three (x, z, -y).
# Textures are written to build/tex_t14mtn/ and packed into the GLB.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(ROOT, 'assets'); os.makedirs(OUT, exist_ok=True)
TMP = os.path.join(ROOT, 'build', 'tex_t14mtn'); os.makedirs(TMP, exist_ok=True)
F_SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F_SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

# ============================================================================ noise / textures (tileable, numpy)
def vnoise(n, cells, seed):
    r = np.random.default_rng(seed); g = r.random((cells, cells))
    x = np.arange(n) * cells / n; i0 = np.floor(x).astype(int); f = x - i0; f = f * f * (3 - 2 * f); i1 = (i0 + 1) % cells
    a = g[i0][:, i0] * (1 - f)[None, :] + g[i0][:, i1] * f[None, :]
    b = g[i1][:, i0] * (1 - f)[None, :] + g[i1][:, i1] * f[None, :]
    return a * (1 - f)[:, None] + b * f[:, None]

def fbm(n, seed, oct=(4, 8, 16, 32)):
    t = sum(vnoise(n, c, seed + k) / (k + 1) for k, c in enumerate(oct)); return (t - t.min()) / (t.max() - t.min() + 1e-9)

def voronoi(n, cells, seed):
    """tileable F1, F2 distance fields (in cell units) for crack networks"""
    r = np.random.default_rng(seed); pts = (np.arange(cells)[:, None, None] + 0) * 0
    P = []
    for i in range(cells):
        for j in range(cells): P.append(((i + r.random()) / cells, (j + r.random()) / cells))
    P = np.array(P); yy, xx = np.mgrid[0:n, 0:n] / n
    d1 = np.full((n, n), 9.0); d2 = np.full((n, n), 9.0)
    for (px, py) in P:
        dx = np.abs(xx - px); dx = np.minimum(dx, 1 - dx); dy = np.abs(yy - py); dy = np.minimum(dy, 1 - dy)
        d = np.sqrt(dx * dx + dy * dy) * cells
        m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); d1 = np.where(m, d, d1)
    return d1, d2

def sm(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def save(arr, name, q=90):
    p = os.path.join(TMP, name + '.png'); Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8)).save(p); return p

# rock palettes: three strata tones (dark basalt, rust-brown tuff, grey ash band)
BASALT = np.array([0.20, 0.18, 0.17]); TUFF = np.array([0.36, 0.24, 0.17]); ASH = np.array([0.38, 0.35, 0.32])

def tex_strata(n=256, seed=1, tones=(BASALT, TUFF, ASH), bands=7, moss=0.0):
    """side faces: horizontal strata bands (rows = v = height), wobbly band edges, chips and vertical cracks, darker crevices"""
    r = np.random.default_rng(seed); v = np.arange(n)[:, None] / n
    wob = (fbm(n, seed + 3, (4, 8)) - 0.5) * 0.09
    edges = np.sort(r.random(bands)); idx = np.searchsorted(edges, (v + wob) % 1.0) % bands
    order = r.integers(0, 3, bands); order[0] = 0
    col = np.array(tones)[order][idx]                                                   # n x n x 3
    nz = fbm(n, seed + 5)
    col = col * (0.82 + 0.36 * nz[..., None])
    # band seams: a dark line at every band edge (the layered look)
    fv = ((v + wob) % 1.0)
    seam = np.zeros((n, n))
    for e in edges: seam = np.maximum(seam, sm(0.012, 0.0, np.abs(fv - e)))
    col *= (1 - 0.45 * seam)[..., None]
    # vertical joint cracks
    d1, d2 = voronoi(n, 8, seed + 9); jt = sm(0.05, 0.0, d2 - d1)[(np.arange(n) // 3) % n][:, :]   # cells stretched up (joints)
    col *= (1 - 0.22 * jt)[..., None]
    # light chips
    chip = (r.random((n, n)) > 0.985) * 0.10; col += chip[..., None]
    if moss > 0:
        m = sm(0.55, 0.8, fbm(n, seed + 11, (4, 8, 16))) * moss
        col = col * (1 - m[..., None]) + np.array([0.16, 0.24, 0.10])[None, None] * m[..., None] * (0.8 + 0.4 * nz[..., None])
    return col

def tex_top(n=256, seed=2, base=(0.30, 0.28, 0.27), moss=0.0, ash=0.0):
    """top faces: gravel speckle + lichen / moss patches (moss) or a pale ash dusting (ash)"""
    r = np.random.default_rng(seed); nz = fbm(n, seed)
    col = np.array(base)[None, None] * (0.8 + 0.4 * nz[..., None])
    d1, d2 = voronoi(n, 14, seed + 1); peb = sm(0.35, 0.0, d1)                            # pebbles
    col *= (0.95 + 0.08 * peb)[..., None]; col *= (1 - 0.15 * sm(0.04, 0.0, d2 - d1))[..., None]
    if moss > 0:
        m = sm(0.45, 0.7, fbm(n, seed + 7, (4, 8, 16))) * moss
        mc = np.array([0.20, 0.32, 0.11])[None, None] * (0.75 + 0.5 * fbm(n, seed + 8, (16, 32))[..., None])
        col = col * (1 - m[..., None]) + mc * m[..., None]
    if ash > 0:
        a = sm(0.4, 0.75, fbm(n, seed + 9, (4, 8, 16))) * ash; col = col * (1 - a[..., None]) + np.array([0.62, 0.60, 0.57]) * a[..., None]
    col += ((r.random((n, n)) > 0.97) * 0.08)[..., None]
    return col

def tex_hot(n=256, seed=3, cells=7):
    """a hot rock: black crust plates (base colour) + an EMISSION map of glowing cracks (orange core, red falloff)"""
    d1, d2 = voronoi(n, cells, seed); g = d2 - d1; nz = fbm(n, seed + 4)
    crack = sm(0.10, 0.0, g + (nz - 0.5) * 0.05)
    col = np.array([0.07, 0.055, 0.05])[None, None] * (0.7 + 0.6 * nz[..., None])
    col = col * (1 - 0.6 * crack[..., None]) + np.array([0.35, 0.08, 0.02]) * crack[..., None] * 0.4
    em = np.zeros((n, n, 3)); core = sm(0.05, 0.0, g); halo = sm(0.2, 0.0, g)
    em += np.array([1.0, 0.32, 0.05]) * core[..., None]; em += np.array([0.55, 0.06, 0.0]) * (halo * 0.5)[..., None]
    return col, np.clip(em, 0, 1)

# ============================================================================ materials
def pmat(name, rgb=(0.8, 0.8, 0.8), rough=0.9, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    return m

def tmat(name, arr, rough=0.9, emis=None, emis_k=1.0):
    m = pmat(name, (1, 1, 1), rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(save(arr, name)); t.image.pack()
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emis is not None:
        e = nt.nodes.new('ShaderNodeTexImage'); e.image = bpy.data.images.load(save(emis, name + '_em')); e.image.pack()
        nt.links.new(e.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emis_k
    return m

# ============================================================================ geometry
def _obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o

def hull(name, pts):
    bm = bmesh.new()
    for p in pts: bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts[:])
    # drop interior verts the hull left loose
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(4), verts=bm.verts[:], edges=bm.edges[:])
    return _obj(name, bm)

def ellipsoid_pts(rng, n, sx, sy, sz, jit=0.18, flat_top=None, flat_bot=0.0, z0=0.0):
    pts = []
    for _ in range(n):
        u = rng.normal(size=3); u /= np.linalg.norm(u) + 1e-9
        k = 1 - jit * rng.random()
        p = [u[0] * sx * k, u[1] * sy * k, u[2] * sz * k + z0]
        if flat_top is not None: p[2] = min(p[2], flat_top)
        p[2] = max(p[2], flat_bot)
        pts.append(p)
    return pts

def bevel(o, w, segs=2, angle=30):
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    md = o.modifiers.new('bv', 'BEVEL'); md.width = w; md.segments = segs; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(angle)
    md.harden_normals = False
    bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    o.select_set(False)

def skin_rock(o, top, side, base=None, base_h=0.25, uv_k=0.33, z_world=0.0, top_n=0.55):
    """materials by facing + box-projected UVs (side faces: u = along the face, v = WORLD height, so strata stay level)"""
    me = o.data
    me.materials.clear(); me.materials.append(top); me.materials.append(side)
    if base: me.materials.append(base)
    bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.new('UVMap')
    zmin = min(v.co.z for v in bm.verts)
    for f in bm.faces:
        nrm = f.normal; c = f.calc_center_median()
        if nrm.z > top_n: f.material_index = 0
        elif base and c.z < zmin + base_h: f.material_index = 2
        else: f.material_index = 1
        for l in f.loops:
            p = l.vert.co
            if f.material_index == 0: l[uv].uv = (p.x * uv_k, p.y * uv_k)
            else:
                ax = abs(nrm.x) > abs(nrm.y)
                l[uv].uv = ((p.y if ax else p.x) * uv_k, (p.z + z_world) * uv_k * 0.6)
    bm.to_mesh(me); bm.free(); me.update()

def rock(name, rng, M, sx=1.0, sy=1.0, sz=0.8, n=16, jit=0.2, flat_top=None, bev=None, loc=(0, 0, 0), sink=0.12, base=True, top_n=0.55):
    pts = ellipsoid_pts(rng, n, sx, sy, sz, jit, flat_top, flat_bot=-sz * sink, z0=sz * (1 - sink) * 0.9)
    o = hull(name, pts); bevel(o, bev if bev is not None else 0.05 * min(sx, sy, sz) + 0.02)
    skin_rock(o, M['top'], M['side'], M.get('base') if base else None, base_h=0.18 * sz, top_n=top_n)
    o.location = loc; return o

def split_pts(pts, nrm, d, side):
    """points of a hull on one side of the plane n.p = d (side +1 / -1); points beyond it are projected onto the plane"""
    nrm = np.array(nrm, float); nrm /= np.linalg.norm(nrm); out = []
    for p in pts:
        p = np.array(p, float); s = p.dot(nrm) - d
        if s * side < 0: p = p - s * nrm
        out.append(p.tolist())
    return out

def meta(name, balls, res=0.12, thresh=0.6):
    """balls: [(x, y, z, r, (sx, sy, sz))] -> a mesh object (metaball converted)"""
    mb = bpy.data.metaballs.new(name + 'MB'); mb.resolution = res; mb.render_resolution = res; mb.threshold = thresh
    for b in balls:
        e = mb.elements.new(); e.co = b[:3]; e.radius = b[3]
        if len(b) > 4 and b[4] is not None:
            e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = b[4]
    ob = bpy.data.objects.new(name + 'MBO', mb); bpy.context.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.data.objects.remove(ob); return o

def join(name, obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join(); o = bpy.context.object; o.name = name; o.data.name = name
    # one UV layer only
    uvs = o.data.uv_layers
    while len(uvs) > 1: uvs.remove(uvs[-1])
    return o

def box(name, size, loc, m, bev=0.04, segs=2, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bev:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bev; md.segments = segs; md.limit_method = 'NONE'
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    o.data.materials.append(m); return o

def cyl(name, r, h, loc, m, verts=12, rot=(0, 0, 0), bev=0.0, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    if bev:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bev; md.segments = 2; md.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    o.data.materials.append(m); return o

def box_uv(o, k=1.0):
    """box projection UVs for wood / boards (u along the longest horizontal axis)"""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        n = f.normal; a = (abs(n.x), abs(n.y), abs(n.z)); ax = a.index(max(a))
        for l in f.loops:
            p = l.vert.co
            l[uv].uv = ((p.y, p.z) if ax == 0 else (p.x, p.z) if ax == 1 else (p.x, p.y))
            l[uv].uv = (l[uv].uv[0] * k, l[uv].uv[1] * k)
    bm.to_mesh(me); bm.free()

def tris(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)

def export(name):
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            uvs = o.data.uv_layers
            if not len(uvs): uvs.new(name='UVMap')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_apply=True,
                              export_image_format='AUTO')
    n = sum(tris(o) for o in bpy.context.scene.objects if o.type == 'MESH')
    print('exported', name, 'tris', n)
