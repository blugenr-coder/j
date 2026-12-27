# s22 THE LONG MAN -> assets/t22_longman.glb   (python3 src/models/t22_longman.py)
# docs/ASSETS.md 1.1: 29.2 m standing, pitch-black matte (material 'LongManBlack'; the faint blue fresnel rim is added in three by
# web/story/m22/longman22.js), very thin blocky R6-like limbs (bevelled, tapered boxes with rounded joint knobs so a bent joint never
# shows a gap or a corner), a smooth EYELESS head (no face, no eyes, no mouth), very long 3-joint fingers + a 2-joint thumb.
# NODE CONTRACT (the block-in's names, three.js rest pose = standing, facing -z; every limb hangs along its joint's -y):
#   Root > Hips > Spine > Chest > Neck > Head ;  Chest > ShoulderL/R > UpperArmL/R > ForeArmL/R > HandL/R > F1a..F4a{L,R} > F#b > F#c > F#tip
#   HandL/R > Thumb{L,R}a > Thumb{L,R}b ;  Hips > ThighL/R > ShinL/R > FootL/R.
# Every joint is an EMPTY at its pivot (the segment top; Spine / Chest / Neck pivot at their bottom and grow UP); its mesh is a child
# named '<joint>_m' whose origin is the segment centre (the block-in's layout: the QA's OBB of a segment = its mesh bounding box).
# glTF extras: every joint carries 'len' (segment length, m) and 'th' (half thickness at its far end) -> three userData.
# F1 = the index finger, next to the thumb (outer side, x -/+ for L/R: the hands hang palms forward, thumbs out, like the cast).
# Blender: Z up, the model's FRONT faces +Y (-> three -z), its LEFT is -X.
import bpy, bmesh, math, os
from mathutils import Vector, Matrix
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')

bpy.ops.wm.read_factory_settings(use_empty=True)
M = bpy.data.materials.new('LongManBlack'); M.use_nodes = True
b = M.node_tree.nodes.get('Principled BSDF')
b.inputs['Base Color'].default_value = (0.0024, 0.0024, 0.0032, 1); b.inputs['Roughness'].default_value = 0.94; b.inputs['Metallic'].default_value = 0.0
COL = bpy.data.collections.new('LongMan'); bpy.context.scene.collection.children.link(COL)

def empty(name, loc, parent, **extras):
    o = bpy.data.objects.new(name, None); o.empty_display_size = 0.3; COL.objects.link(o)
    o.parent = parent; o.location = loc
    for k, v in extras.items(): o[k] = v
    return o

def finish(name, bm, parent, loc, bevel=0.0, subsurf=0, sharp=34):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); COL.objects.link(o); o.parent = parent; o.location = loc
    me.materials.append(M)
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(40); md.harden_normals = False
    if subsurf:
        md = o.modifiers.new('ss', 'SUBSURF'); md.levels = subsurf; md.render_levels = subsurf
    # bake the modifiers (the GLB is exported with export_apply too; baking here keeps the mesh bounds exact)
    dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me2
    for p in me2.polygons: p.use_smooth = True
    try: me2.set_sharp_from_angle(angle=math.radians(sharp))
    except Exception: pass
    return o

def ring(bm, z, w, d, ox=0.0, oy=0.0):
    return [bm.verts.new((ox + sx * w / 2, oy + sy * d / 2, z)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]

def loft(bm, rings):
    """rings: list of 4-vert rings (bottom -> top or top -> bottom); caps both ends, quads between."""
    for a, c in zip(rings, rings[1:]):
        for i in range(4):
            bm.faces.new((a[i], a[(i + 1) % 4], c[(i + 1) % 4], c[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

def knob(bm, z, r, y=0.0, x=0.0, sub=2):
    """a smooth joint ball (icosphere) at (x, y, z)."""
    g = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in g['verts']: v.co += Vector((x, y, z))

def segment(name, parent, loc, L, top, bot, up=False, knob_r=None, mid=None, bevel=None, tipball=None, **ex):
    """A joint empty + its tapered, bevelled block. top/bot = (w, d) at the joint end / the far end. For a hanging segment the
    joint is at the top (the block spans z 0 .. -L); 'up' segments (spine, chest, neck) span z 0 .. +L. Optional 'mid' = (t, w, d)
    a bulge ring at fraction t (muscle / knuckle bulk). knob_r: a joint ball at the pivot (covers the bend)."""
    j = empty(name, loc, parent, len=L, th=min(bot) / 2, **ex)
    s = 1 if up else -1
    bm = bmesh.new()
    rings = [ring(bm, -s * L / 2, *top)]
    if mid: rings.append(ring(bm, -s * L / 2 + s * L * mid[0], mid[1], mid[2]))
    rings.append(ring(bm, s * L / 2, *bot))
    if up: rings = rings[::-1]
    else: rings = rings[::-1]
    # keep a consistent bottom->top order for loft
    rings.sort(key=lambda r: r[0].co.z)
    loft(bm, rings)
    if knob_r: knob(bm, -s * L / 2, knob_r)
    if tipball: knob(bm, s * L / 2, tipball, sub=2)
    finish(name + '_m', bm, j, (0, 0, s * L / 2), bevel=bevel if bevel is not None else min(min(top), min(bot)) * 0.22)
    return j

root = empty('Root', (0, 0, 0), None)
hips = empty('Hips', (0, 0, 15.4), root)
# pelvis: a bevelled wedge (wide at the hip joints, narrower at the crotch), hip-joint balls
bm = bmesh.new(); loft(bm, [ring(bm, -0.75, 1.5, 0.95), ring(bm, -0.1, 2.4, 1.2), ring(bm, 0.65, 2.15, 1.1)])
for sx in (-1, 1): knob(bm, -0.3, 0.5, x=sx * 0.75)
finish('Pelvis_m', bm, hips, (0, 0, 0), bevel=0.22)
spine = segment('Spine', hips, (0, 0, 0.4), 4.2, (1.55, 0.9), (1.95, 1.05), up=True, knob_r=0.62, mid=(0.45, 1.5, 0.86))
# chest: thin but broad, tapering to the waist, a pectoral shelf + shoulder yoke
chest = empty('Chest', (0, 0, 4.2), spine, len=4.6, th=0.6)
bm = bmesh.new()
loft(bm, [ring(bm, 0.0, 2.05, 1.05), ring(bm, 1.6, 2.35, 1.22, oy=0.03), ring(bm, 3.1, 2.75, 1.32, oy=0.05), ring(bm, 4.1, 2.95, 1.26, oy=0.02), ring(bm, 4.6, 2.3, 1.0)])
knob(bm, 0.0, 0.7)
finish('Chest_m', bm, chest, (0, 0, 0), bevel=0.3)
neck = segment('Neck', chest, (0, 0, 4.6), 1.7, (0.66, 0.66), (0.56, 0.56), up=True, knob_r=0.42)
head = empty('Head', (0, 0, 1.6), neck, len=3.0, th=1.05)
# the eyeless head: a soft rounded block, a touch taller at the crown, the jaw narrowing; front a little flatter (a blank 'face' plane
# that still reads as a head from the side and in silhouette). No face features at all.
bm = bmesh.new()
loft(bm, [ring(bm, -1.5, 1.45, 1.6, oy=0.05), ring(bm, -0.9, 1.85, 2.05, oy=0.03), ring(bm, 0.2, 2.1, 2.3), ring(bm, 1.1, 2.06, 2.28, oy=-0.04), ring(bm, 1.5, 1.7, 1.95, oy=-0.06)])
finish('Head_m', bm, head, (0, 0, 1.45), bevel=0.45, subsurf=2, sharp=80)
knobH = bmesh.new(); knob(knobH, 0, 0.36); finish('HeadJoint_m', knobH, head, (0, 0, 0.05))

for S, sx in (('L', -1), ('R', 1)):
    sh = empty('Shoulder' + S, (sx * 1.75, 0, 4.15), chest, len=0.8, th=0.4)
    bm = bmesh.new(); loft(bm, [ring(bm, -0.42, 0.86, 0.9), ring(bm, 0.0, 1.05, 1.0), ring(bm, 0.36, 0.8, 0.82)]); finish('Shoulder' + S + '_m', bm, sh, (sx * 0.05, 0, 0), bevel=0.24)
    ua = segment('UpperArm' + S, sh, (0, 0, 0), 8.6, (0.66, 0.66), (0.5, 0.5), knob_r=0.42, mid=(0.18, 0.7, 0.68))
    fa = segment('ForeArm' + S, ua, (0, 0, -8.6), 8.4, (0.56, 0.56), (0.42, 0.4), knob_r=0.36, mid=(0.2, 0.6, 0.58))
    hd = empty('Hand' + S, (0, 0, -8.4), fa, len=1.5, th=0.17)
    # palm: wider at the knuckles, a knuckle ridge on the back (+Y is the palm side = the front; the back of the hand is -Y)
    bm = bmesh.new(); loft(bm, [ring(bm, -0.75, 1.3, 0.32), ring(bm, -0.55, 1.34, 0.36, oy=-0.02), ring(bm, 0.45, 1.12, 0.34), ring(bm, 0.75, 0.62, 0.36)])
    knob(bm, 0.75, 0.3)
    for k in range(4): knob(bm, -0.73, 0.15, x=sx * (0.47 - k * 0.313), y=-0.07, sub=1)
    finish('Hand' + S + '_m', bm, hd, (0, 0, -0.75), bevel=0.08)
    for k in range(4):
        sc = 0.88 if k in (0, 3) else 1.0
        La, Lb, Lc = 1.45 * sc, 1.3 * sc, 1.15 * sc
        x = sx * (0.47 - k * 0.313)   # F1 (index) on the thumb side
        fa_ = segment(f'F{k + 1}a{S}', hd, (x, 0, -1.5), La, (0.25, 0.25), (0.22, 0.22), knob_r=0.15, mid=(0.5, 0.235, 0.235))
        fb_ = segment(f'F{k + 1}b{S}', fa_, (0, 0, -La), Lb, (0.22, 0.22), (0.19, 0.19), knob_r=0.13)
        fc_ = segment(f'F{k + 1}c{S}', fb_, (0, 0, -Lb), Lc, (0.19, 0.19), (0.12, 0.13), knob_r=0.115, tipball=0.07)
        empty(f'F{k + 1}tip{S}', (0, 0, -Lc), fc_)
    ta = segment('Thumb' + S + 'a', hd, (sx * 0.62, 0.12, -0.5), 1.0, (0.26, 0.26), (0.23, 0.23), knob_r=0.17)
    tb = segment('Thumb' + S + 'b', ta, (0, 0, -1.0), 0.9, (0.23, 0.23), (0.14, 0.15), knob_r=0.135, tipball=0.08)
    th = segment('Thigh' + S, hips, (sx * 0.75, 0, -0.3), 7.4, (0.86, 0.86), (0.64, 0.64), knob_r=0.5, mid=(0.22, 0.9, 0.9))
    sn = segment('Shin' + S, th, (0, 0, -7.4), 7.2, (0.7, 0.7), (0.5, 0.5), knob_r=0.44, mid=(0.25, 0.74, 0.76))
    ft = empty('Foot' + S, (0, 0, -7.2), sn, len=0.5, th=0.25)
    # the foot: long and thin, a raised instep, a pointed toe (+Y forward); sole flat at z -0.5 (the ankle is 0.5 above the ground)
    bm = bmesh.new(); vs = []
    prof = [(-0.55, 0.62, 0.5), (-0.2, 0.8, 0.5), (0.5, 0.86, 0.42), (1.2, 0.74, 0.32), (1.75, 0.5, 0.22), (2.05, 0.22, 0.14)]   # (y, width, height)
    rings = []
    for y, w, h in prof:
        rings.append([bm.verts.new((sx2 * w / 2, y, z)) for sx2, z in ((-1, -0.5), (1, -0.5), (1, -0.5 + h), (-1, -0.5 + h))])
    for a, c in zip(rings, rings[1:]):
        for i in range(4): bm.faces.new((a[i], a[(i + 1) % 4], c[(i + 1) % 4], c[i]))
    bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    knob(bm, 0.0, 0.34)
    finish('Foot' + S + '_m', bm, ft, (0, 0, 0), bevel=0.1)

# bounds check (head top 29.2)
bpy.context.view_layer.update()
zs = [ (o.matrix_world @ Vector(c)).z for o in COL.objects if o.type == 'MESH' for c in o.bound_box ]
print('LongMan bounds z', round(min(zs), 3), round(max(zs), 3), 'meshes', sum(1 for o in COL.objects if o.type == 'MESH'),
      'tris', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in COL.objects if o.type == 'MESH'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 't22_longman.glb'), export_format='GLB', export_apply=True, export_extras=True, export_yup=True)
print('exported t22_longman')
