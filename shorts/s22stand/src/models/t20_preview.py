# quick model check (design part): import a GLB and render a few EEVEE views to PNG (not used by the film).
# python3 src/models/t20_preview.py assets/t20_old_door.glb out.png [az_deg el_deg dist tx ty tz] [hide=Node1,Node2] [show=..]
import sys, math, bpy
from mathutils import Vector
a = sys.argv[1:]
glb, out = a[0], a[1]
nums = [float(x) for x in a[2:8]] if len(a) >= 8 else [20, 12, 9, 0, 0, 2.5]
opts = dict(x.split('=') for x in a[8:] if '=' in x)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
for o in bpy.data.objects:
    if o.name in opts.get('hide', '').split(','): o.hide_render = True
    if o.name.startswith(('Deb', 'GiantTrace')) and o.name not in opts.get('show', '').split(','): o.hide_render = True
    if o.name in opts.get('show', '').split(','):
        o.hide_render = False
        for c in o.children_recursive: c.hide_render = False
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(opts.get('spp', 12)); sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y = int(opts.get('w', 640)), int(opts.get('h', 800))
az, el, d, tx, ty, tz = nums
t = Vector((tx, ty, tz))
# three-style coords given: (tx, ty, tz) with y up -> blender (x, -z, y)
tb = Vector((t.x, -t.z, t.y))
cp = tb + d * Vector((math.sin(math.radians(az)) * math.cos(math.radians(el)), -math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el))))
bpy.ops.object.camera_add(location=cp); cam = bpy.context.object; sc.camera = cam
cam.data.lens = float(opts.get('lens', 35))
dirv = tb - cp; cam.rotation_euler = dirv.to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.62, 0.72, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.8
bpy.ops.object.light_add(type='SUN', location=(5, -8, 10)); s = bpy.context.object; s.data.energy = 3.5; s.rotation_euler = (math.radians(50), 0, math.radians(-30))
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -0.001))
sc.render.filepath = out; sc.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
print('wrote', out)
