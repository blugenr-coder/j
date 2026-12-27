# Builds all 3D assets in Blender (bpy) and exports one GLB per asset to assets/.
# Style: blocky "plastic toy" avatars and props, beveled edges, flat named materials
# (three.js recolors materials by name per character).
import bpy, bmesh, math, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets'); os.makedirs(OUT, exist_ok=True)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.55):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    return m

def box(name, size, loc, m, bevel=0.06, segs=3, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = segs; md.limit_method = 'NONE'
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    o.data.materials.append(m)
    if parent: o.parent = parent
    return o

def cyl(name, r, h, loc, m, verts=24, rot=(0,0,0), bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method='ANGLE'
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    o.data.materials.append(m); return o

def empty(name, loc, parent=None):
    bpy.ops.object.empty_add(location=loc); e = bpy.context.object; e.name = name
    if parent: e.parent = parent
    return e

def set_origin(o, point):
    cur = bpy.context.scene.cursor.location.copy()
    bpy.context.scene.cursor.location = point
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.context.scene.cursor.location = cur

def export(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_apply=True)
    print('exported', name)

# ---------- Blocky avatar (units: 1 stud ~ 0.25) ----------
def avatar(name='avatar', kid=False):
    reset()
    skin, shirt, pants = mat('Skin', (1, .8, .2)), mat('Shirt', (.2, .4, .9)), mat('Pants', (.15, .3, .2))
    s = 0.85 if kid else 1.0
    root = empty('Root', (0, 0, 0))
    # legs, pivot at hip
    for side, x in (('L', -.25), ('R', .25)):
        lg = box('Leg' + side, (.48*s, .48*s, 1.0*s), (x*s, 0, .5*s), pants, .05)
        set_origin(lg, (x*s, 0, 1.0*s)); lg.parent = root
    tor = box('Torso', (1.0*s, .5*s, 1.0*s), (0, 0, 1.5*s), shirt, .07); tor.parent = root
    for side, x in (('L', -.75), ('R', .75)):
        a = box('Arm' + side, (.46*s, .46*s, 1.0*s), (x*s, 0, 1.5*s), skin, .07)
        set_origin(a, (x*s, 0, 1.92*s)); a.parent = root
    # head: rounded short cylinder, the classic toy-avatar head
    h = cyl('Head', .36*s, .62*s, (0, 0, 2.33*s), skin, 32, bevel=.1)
    set_origin(h, (0, 0, 2.02*s)); h.parent = root
    # face plane (three.js swaps its texture: normal / smile / black eyes)
    bpy.ops.mesh.primitive_plane_add(size=.5*s, location=(0, -.365*s, 2.33*s), rotation=(math.radians(90), 0, 0))
    f = bpy.context.object; f.name = 'Face'; f.data.materials.append(mat('Face', (1, 1, 1))); f.parent = h
    f.location = (0, -.362*s, .31*s)
    # hair cap
    hc = cyl('Hair', .375*s, .16*s, (0, 0, 2.62*s), mat('Hair', (.25, .15, .08)), 32, bevel=.06); hc.parent = h
    hc.location = (0, 0, .58*s)
    export(name)

avatar('avatar'); avatar('avatar_kid', kid=True)

# ---------- House ----------
reset()
wall, roof, wood, glass, trim = mat('Wall', (.93, .87, .76)), mat('Roof', (.55, .18, .15)), mat('Door', (.35, .2, .1)), mat('Window', (.95, .8, .4), .2), mat('Trim', (.95, .95, .95))
box('Body', (4, 3.4, 2.6), (0, 0, 1.3), wall, .05)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=3.05, depth=1.6, location=(0, 0, 3.4), rotation=(0, 0, math.radians(45)))
r = bpy.context.object; r.name = 'Roof'; r.scale = (1.0, .85, 1); r.data.materials.append(roof)
box('Door', (.8, .12, 1.5), (0, -1.71, .75), wood, .03)
box('Knob', (.1, .1, .1), (.25, -1.79, .75), trim, .03)
for x in (-1.3, 1.3):
    box('Win', (.8, .1, .8), (x, -1.71, 1.6), glass, .02)
    box('Curt', (.84, .06, .1), (x, -1.77, 2.05), trim, .02)
box('Chimney', (.4, .4, 1.0), (1.1, .5, 3.6), mat('Brick', (.6, .3, .25)), .03)
box('Step', (1.2, .6, .15), (0, -2.0, .075), mat('Stone', (.6, .6, .62)), .03)
export('house')

# ---------- Tree ----------
reset()
cyl('Trunk', .2, 1.4, (0, 0, .7), mat('Bark', (.4, .26, .15)), 10)
leaf = mat('Leaves', (.2, .55, .25))
for z, sc in ((1.7, 1.3), (2.5, 1.0), (3.15, .65)):
    box('Leaf', (sc*1.6, sc*1.6, .9), (0, 0, z), leaf, .12)
export('tree')

# ---------- Bridge ----------
reset()
plank, post = mat('Plank', (.55, .38, .22)), mat('Post', (.4, .27, .15))
box('Deck', (2.4, 12, .25), (0, 0, 1.0), plank, .04)
for y in range(-5, 6, 2):
    for x in (-1.1, 1.1):
        box('Post', (.2, .2, 2.4), (x, y, .6), post, .03)
for x in (-1.1, 1.1):
    box('Rail', (.15, 12, .15), (x, 0, 1.75), post, .03)
export('bridge')

# ---------- Town hall with bell tower ----------
reset()
w2 = mat('Wall', (.85, .82, .78)); rf = mat('Roof', (.25, .3, .4)); bell = mat('Bell', (.85, .65, .2), .25)
box('Hall', (6, 4, 3.2), (0, 0, 1.6), w2, .05)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=4.3, depth=1.8, location=(0, 0, 4.1), rotation=(0, 0, math.radians(45)))
r = bpy.context.object; r.scale = (1, .7, 1); r.data.materials.append(rf)
box('Tower', (1.8, 1.8, 2.0), (0, 0, 4.7), w2, .05)
for x in (-.75, .75):
    for y in (-.75, .75):
        box('Pillar', (.3, .3, 1.5), (x, y, 6.45), w2, .04)
box('TowerCap', (1.9, 1.9, .3), (0, 0, 7.3), w2, .04)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1.5, depth=1.8, location=(0, 0, 8.35), rotation=(0, 0, math.radians(45)))
bpy.context.object.data.materials.append(rf)
bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.45, radius2=.15, depth=.7, location=(0, -.1, 6.3))
bpy.context.object.data.materials.append(bell)
box('Door', (1.2, .12, 2.0), (0, -2.02, 1.0), mat('Door', (.3, .18, .1)), .03)
box('Clock', (1.0, .1, 1.0), (0, -.92, 4.7), mat('Trim', (.95, .95, .9)), .05)
export('townhall')

# ---------- Hand bell ----------
reset()
bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.35, radius2=.12, depth=.5, location=(0, 0, .25))
bpy.context.object.data.materials.append(mat('Bell', (.9, .7, .2), .2))
cyl('Handle', .06, .45, (0, 0, .7), mat('Wood', (.35, .2, .1)), 12)
export('handbell')

# ---------- Street lamp ----------
reset()
cyl('Pole', .07, 3.0, (0, 0, 1.5), mat('Iron', (.12, .12, .14), .4), 12)
box('Lamp', (.4, .4, .5), (0, 0, 3.1), mat('LampGlass', (1, .85, .5), .1), .05)
export('lamp')

# ---------- Picture frame (photo texture applied in three.js on 'Photo') ----------
reset()
box('Frame', (2.2, .1, 1.6), (0, 0, 0), mat('FrameWood', (.4, .25, .12)), .04)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -.06, 0), rotation=(math.radians(90), 0, 0))
p = bpy.context.object; p.name = 'Photo'; p.scale = (1.9, 1.3, 1); p.data.materials.append(mat('Photo', (1, 1, 1)))
export('frame')

# ---------- Rock ----------
reset()
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.6)
o = bpy.context.object; o.scale = (1.3, 1, .6); o.data.materials.append(mat('Rock', (.5, .5, .52), .9))
export('rock')
