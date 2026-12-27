# #17 "Silent After Dark": THE HARK (Hark part). One GLB of rig PARTS, each a top-level node with its origin where the rig
# attaches it (web/story/m17/hark17.js clones + places them every frame; nothing is skinned). Real scale (1 u = 1 m).
# Blender Z-up, FRONT = -Y (= +Z in three.js). Rods are built along +Z (= +Y in three) from their origin.
#   Torso      matte black bevelled box 2.6 w x 2.0 h x 1.7 d, a lid slab with a shadow gap, a seam band, 4 hip blocks at the
#              bottom corners (three: +-1.05, -0.95, +-0.65), 2 shoulder blocks (three: +-1.42, 0.55, 0), a collar on top.
#              Origin = the box centre.
#   Ear        THE HEAD: one giant pink cartoon human ear, 3.5 h x 2.3 w x 0.7 d (a right ear seen from its side): fat rolled
#              HELIX rim (the C), the crus of the helix, the Y-shaped ANTIHELIX ridge, tragus + antitragus bumps, a FAT ROUND
#              LOBE, a deep darker CONCHA bowl with the ear-canal pit; voxel-remeshed into one soft clay surface, vertex-colour
#              shaded (ridges light pink, grooves darker pink, the pit deep rose, the back mid pink) + a black swivel STALK.
#              Origin = the swivel pivot (top of the torso collar + 0.45); listens with its -Y side (three +Z).
#   Thigh / Shin   square "fence post" poles 5.0 long (taper, end bands), base at the origin.
#   Knee       the cube knee 0.46.   Foot   a post-cap foot pad, origin = the contact point (bottom centre).
#   UpperArm / Forearm   round "broom handle" poles 6.9 long.   Elbow   cube 0.32.   Shoulder  cube 0.36 (arm root).
#   Palm       the small hand block at the wrist (origin = wrist, fingers leave from its +Z end).
#   FingerA / FingerB   the long thin finger sticks (0.85 + 0.75), Knuckle   the finger joint knob.
# Run: python3 src/models/t17_hark.py   (-> assets/t17_hark.glb)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, math
from mathutils import Vector
from kit import reset, mat, box, cyl, OUT

def lin(c): return tuple(((x / 255) ** 2.2) for x in c)

def sel(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = name; return o

def apply_all(o):
    sel(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def tube(name, pts, r, radii=None, m=None, res=4, segs=12):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res
    cu.use_fill_caps = True; cu.resolution_u = segs
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1); sp.points[i].radius = radii[i] if radii else 1.0
    sp.use_endpoint_u = True; sp.order_u = 3
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    sel(o); bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    if m: o.data.materials.append(m)
    return o

def sphere(name, r, loc, scale=(1, 1, 1), m=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    o = bpy.context.object; o.name = name; o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    if m: o.data.materials.append(m)
    return o

def catmull(P, n=6, closed=True):
    out = []; N = len(P)
    rng = range(N) if closed else range(N - 1)
    for i in rng:
        p0 = Vector(P[(i - 1) % N] if closed or i > 0 else P[0]); p1 = Vector(P[i]); p2 = Vector(P[(i + 1) % N])
        p3 = Vector(P[(i + 2) % N] if closed or i + 2 < N else P[-1])
        for k in range(n):
            t = k / n; t2 = t * t; t3 = t2 * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    return out

def rod_square(name, L, w0, w1, m, bands=True, mb=None):
    """a tapered square fence-post pole along +Z from z 0 to L, bevelled; two thin end bands."""
    bm = bmesh.new()
    def ring(z, w):
        h = w / 2; return [bm.verts.new((sx * h, sy * h, z)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    a = ring(0, w0); b = ring(L, w1)
    for i in range(4):
        j = (i + 1) % 4; bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(tuple(reversed(a))); bm.faces.new(tuple(b))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    md = o.modifiers.new('bv', 'BEVEL'); md.width = 0.035; md.segments = 3; md.limit_method = 'ANGLE'
    apply_all(o); sel(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); o.data.materials.append(m)
    P = [o]
    if bands:
        for z, w in ((0.22, w0), (L - 0.22, w1)):
            P.append(box(name + 'b', (w + 0.07, w + 0.07, 0.09), (0, 0, z), mb or m, bevel=0.02, segs=2))
    return join(P, name) if len(P) > 1 else o

def rod_round(name, L, r0, r1, m, verts=16):
    bm = bmesh.new(); rings = []
    for k, (z, r) in enumerate(((0, r0), (L * 0.5, (r0 + r1) / 2), (L, r1))):
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / verts), r * math.sin(2 * math.pi * i / verts), z)) for i in range(verts)])
    for a, b in zip(rings, rings[1:]):
        for i in range(verts):
            j = (i + 1) % verts; bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(tuple(reversed(rings[0]))); bm.faces.new(tuple(rings[-1]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    md = o.modifiers.new('bv', 'BEVEL'); md.width = min(r0, r1) * 0.35; md.segments = 3; md.limit_method = 'ANGLE'
    apply_all(o); sel(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50)); o.data.materials.append(m); return o

def origin_to(o, p):
    cur = bpy.context.scene.cursor.location.copy(); bpy.context.scene.cursor.location = p
    sel(o); bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); bpy.context.scene.cursor.location = cur
    o.location = (0, 0, 0) if False else o.location

# ===================================================================================================== materials
reset()
BLK = mat('HarkBlack', (0.030, 0.030, 0.036), 0.88)
BLK2 = mat('HarkBlack2', (0.050, 0.048, 0.056), 0.8)     # blocks / bands: a hair lighter so the forms read at night
GAP = mat('HarkSeam', (0.008, 0.008, 0.01), 1.0)
EAR = bpy.data.materials.new('HarkEar'); EAR.use_nodes = True
nt = EAR.node_tree; bsdf = nt.nodes.get('Principled BSDF')
ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
nt.links.new(ca.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = 0.6

# ===================================================================================================== THE EAR
# outline of the ear (x across, z up; the face side = -x), the plate y 0 .. 0.36 (back +Y), the ridges stand out toward -Y
OUTL = [(-0.69, 2.55), (-0.83, 2.97), (-0.52, 3.32), (0.06, 3.45), (0.70, 3.37), (1.20, 3.06), (1.45, 2.55), (1.45, 1.95), (1.26, 1.40),
        (1.08, 0.95), (0.98, 0.56), (0.96, 0.26), (0.72, 0.0), (0.32, -0.08), (-0.06, 0.08), (-0.20, 0.40), (-0.26, 0.70), (-0.58, 0.95),
        (-0.64, 1.40), (-0.58, 1.92)]
def ear_parts():
    P = []
    pts = catmull(OUTL, 6)
    bm = bmesh.new(); f = [bm.verts.new((p.x, 0.0, p.y)) for p in pts]; b = [bm.verts.new((p.x, 0.36, p.y)) for p in pts]
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((f[i], f[j], b[j], b[i]))
    bm.faces.new(tuple(f)); bm.faces.new(tuple(reversed(b)))
    bm.normal_update(); me = bpy.data.meshes.new('plate'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('plate', me); bpy.context.collection.objects.link(o); P.append(o)
    # the rounded back (the cartilage cup seen from behind)
    P.append(sphere('back', 1.0, (0.36, 0.30, 1.70), (0.92, 0.30, 1.40)))
    # HELIX: the fat rolled C rim, from the crus at the front top, over the top, down the back, into the lobe
    hel = [(-0.50, -0.10, 2.30), (-0.62, -0.12, 2.86), (-0.38, -0.12, 3.16), (0.08, -0.12, 3.25), (0.64, -0.12, 3.17), (1.05, -0.12, 2.90),
           (1.24, -0.12, 2.45), (1.24, -0.12, 1.95), (1.07, -0.11, 1.45), (0.84, -0.10, 1.00), (0.72, -0.07, 0.62)]
    P.append(tube('helix', hel, 0.24, [0.55, 0.85, 0.95, 1.0, 1.0, 1.0, 0.95, 0.9, 0.85, 0.8, 0.7]))
    # crus of the helix: dives from the front top into the bowl, splitting the concha
    P.append(tube('crus', [(-0.50, -0.08, 2.30), (-0.30, -0.06, 2.06), (0.02, -0.03, 1.92), (0.24, 0.0, 1.88)], 0.13, [1.0, 0.9, 0.7, 0.4]))
    # ANTIHELIX: the Y ridge inside the rim (stem from the antitragus up, two crura at the top)
    P.append(tube('antihelix', [(0.52, 0.0, 0.86), (0.76, -0.02, 1.40), (0.80, -0.03, 1.95), (0.64, -0.02, 2.42), (0.34, 0.0, 2.82)], 0.21, [0.8, 1.0, 1.0, 0.85, 0.6]))
    P.append(tube('crusinf', [(0.74, -0.02, 2.12), (0.42, -0.01, 2.30), (0.02, 0.0, 2.48)], 0.15, [1.0, 0.85, 0.6]))
    # tragus + antitragus: the two bumps guarding the bowl; the FAT ROUND LOBE
    P.append(sphere('tragus', 0.26, (-0.38, -0.02, 1.08), (0.95, 0.62, 1.25)))
    P.append(sphere('antitragus', 0.20, (0.46, -0.06, 0.74), (1.15, 0.8, 0.9)))
    P.append(sphere('lobe', 0.56, (0.36, 0.10, 0.22), (1.0, 0.68, 0.95)))
    for o in P[1:]: pass
    o = join(P, 'EarClay')
    md = o.modifiers.new('rm', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = 0.028; md.use_smooth_shade = True
    apply_all(o)
    # the concha bowl + the ear-canal pit (carved after the fuse)
    pit = sphere('pit', 0.34, (0.16, -0.17, 1.40), (1.3, 1.05, 1.45))
    pit2 = sphere('pit2', 0.17, (0.08, 0.02, 1.30))
    for cut in (pit, pit2):
        md = o.modifiers.new('bo', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = cut; md.solver = 'EXACT'
        apply_all(o); bpy.data.objects.remove(cut)
    md = o.modifiers.new('rm2', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = 0.024; md.use_smooth_shade = True
    md2 = o.modifiers.new('sm', 'SMOOTH'); md2.factor = 0.6; md2.iterations = 6
    md3 = o.modifiers.new('dc', 'DECIMATE'); md3.ratio = 0.35
    apply_all(o); sel(o); bpy.ops.object.shade_smooth()
    return o

ear = ear_parts()
# centre it on the swivel axis: x mid of the outline -> 0, the plate middle -> y 0.06, the lobe bottom 0.30 over the pivot
xs = [v.co.x for v in ear.data.vertices]; zs = [v.co.z for v in ear.data.vertices]; ys = [v.co.y for v in ear.data.vertices]
cx = (min(xs) + max(xs)) / 2; dz = 0.30 - min(zs)
for v in ear.data.vertices: v.co.x -= cx; v.co.z += dz; v.co.y -= 0.12
print('EAR size', round(max(xs) - min(xs), 2), round(max(ys) - min(ys), 2), round(max(zs) - min(zs), 2), 'verts', len(ear.data.vertices))
# vertex colours: ridges light, grooves darker, the pit deep rose, the back mid pink; a soft top-lit grade
RIDGE, MID, GROOVE, DEEP, BACK = lin((252, 190, 204)), lin((236, 146, 170)), lin((194, 84, 120)), lin((128, 40, 72)), lin((232, 146, 166))
me = ear.data
if 'Col' in me.color_attributes: me.color_attributes.remove(me.color_attributes['Col'])
col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
me.calc_loop_triangles() if hasattr(me, 'calc_loop_triangles') else None
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def sstep(a, b, x): u = max(0.0, min(1.0, (x - a) / (b - a))); return u * u * (3 - 2 * u)
ymin = min(v.co.y for v in me.vertices)
pitc = Vector((0.16 - cx, -0.12 - 0.12, 1.40 + dz))
for v in me.vertices:
    p, nrm = v.co, v.normal
    front = sstep(0.15, -0.35, nrm.y)              # 1 = faces the listening side
    d = p.y - ymin                                 # 0 = the most raised ridge, ~0.45 = the bowl floor
    c = mix(RIDGE, MID, sstep(0.05, 0.20, d)); c = mix(c, GROOVE, sstep(0.20, 0.36, d)); c = mix(c, DEEP, sstep(0.40, 0.52, d))
    q = (p - pitc); q.y *= 0.6
    c = mix(c, DEEP, 0.55 * sstep(0.42, 0.12, q.length) * front)
    c = mix(BACK, c, front)
    k = 0.92 + 0.08 * sstep(0.3, 3.6, p.z)         # a faint top-lit grade
    col.data[v.index].color = (c[0] * k, c[1] * k, c[2] * k, 1.0)
me.color_attributes.active_color = col
ear.data.materials.clear(); ear.data.materials.append(EAR)
# the swivel stalk (black, turns with the ear): from inside the torso collar up into the back of the ear
stalk = tube('stalk', [(0, 0.10, -0.55), (0, 0.12, 0.05), (0, 0.26, 0.55), (0, 0.30, 1.05)], 0.27, [1.0, 0.92, 0.8, 0.7], BLK, res=3, segs=8)
collar = cyl('collarS', 0.34, 0.16, (0, 0.1, -0.05), BLK2, verts=24, bevel=0.03)
ear = join([ear, stalk, collar], 'Ear')

# ===================================================================================================== THE TORSO
P = [box('Torso', (2.6, 1.7, 1.62), (0, 0, -0.17), BLK, bevel=0.2, segs=4)]
P.append(box('lid', (2.5, 1.6, 0.30), (0, 0, 0.83), BLK, bevel=0.12, segs=3))              # the lid slab, top at 0.98
P.append(box('gap', (2.44, 1.54, 0.08), (0, 0, 0.66), GAP, bevel=0.02, segs=1))            # its shadow gap
P.append(box('band', (2.64, 1.74, 0.07), (0, 0, -0.45), BLK2, bevel=0.03, segs=2))         # a seam band round the box
for sx in (-1, 1):
    for sy in (-1, 1):
        P.append(box('hip', (0.56, 0.56, 0.46), (sx * 1.05, sy * 0.65, -0.86), BLK2, bevel=0.06, segs=2))
    P.append(box('shoulder', (0.34, 0.62, 0.62), (sx * 1.35, 0, 0.55), BLK2, bevel=0.07, segs=2))
P.append(cyl('collar', 0.46, 0.12, (0, 0, 1.02), BLK2, verts=28, bevel=0.03))
torso = join(P, 'Torso')

# ===================================================================================================== legs / arms / hands
thigh = rod_square('Thigh', 5.0, 0.30, 0.26, BLK, mb=BLK2)
shin = rod_square('Shin', 5.0, 0.26, 0.20, BLK, mb=BLK2)
knee = box('Knee', (0.46, 0.46, 0.46), (0, 0, 0), BLK2, bevel=0.06, segs=3)
fp = [box('pad', (0.46, 0.46, 0.12), (0, 0, 0.06), BLK2, bevel=0.04, segs=2), box('cap', (0.34, 0.34, 0.16), (0, 0, 0.18), BLK, bevel=0.04, segs=2)]
foot = join(fp, 'Foot')
uarm = rod_round('UpperArm', 6.9, 0.13, 0.115, BLK)
farm = rod_round('Forearm', 6.9, 0.115, 0.095, BLK)
elbow = box('Elbow', (0.32, 0.32, 0.32), (0, 0, 0), BLK2, bevel=0.05, segs=3)
shj = box('Shoulder', (0.36, 0.36, 0.36), (0, 0, 0), BLK2, bevel=0.06, segs=3)
palm = box('Palm', (0.36, 0.16, 0.30), (0, 0, 0.12), BLK2, bevel=0.05, segs=2)
fa = rod_round('FingerA', 0.85, 0.052, 0.044, BLK, verts=10)
fb = rod_round('FingerB', 0.75, 0.044, 0.024, BLK, verts=10)
tip = sphere('tipb', 0.03, (0, 0, 0.75)); tip.data.materials.append(BLK); fb = join([fb, tip], 'FingerB')
kn = sphere('Knuckle', 0.068, (0, 0, 0)); kn.data.materials.append(BLK2)

# the parts sit at the world origin (each one's own origin = its attach point): bake the locations into the meshes
for o in bpy.data.objects:
    if o.type == 'MESH': sel(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
print('objects', [(o.name, tuple(round(c, 2) for c in o.location)) for o in bpy.data.objects], 'tris', tris)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 't17_hark.glb'), export_format='GLB', export_apply=True, export_vertex_color='ACTIVE')
print('exported t17_hark')
