# s8 "Mia's Guards" model kit: s7's cwkit (the lake / boat2 kit) + a few helpers in THREE.JS coordinates for the sets.
# Conventions (as the lake / boat2 / s7): Blender Z up, 1 unit = 1 scene unit (Daniel 2.14 tall, eye line 1.78), FRONT faces -Y
# (three +Z), origin on the floor unless stated. three.js (x, y, z) == Blender (x, -z, y).
# Export ONLY new names (gd_*): every older name in s8/assets is a symlink into lake / boat2 / s7 (writing it would write through).
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *

def bx3(name, xr, yr, zr, m, s=None, bev=0.0, segs=1):
    """An axis-aligned box given by three.js ranges (x0, x1), (y0, y1), (z0, z1); uvbox at s tiles / unit (None: no UV pass)."""
    (x0, x1), (y0, y1), (z0, z1) = xr, yr, zr
    o = box(name, (x1 - x0, z1 - z0, y1 - y0), ((x0 + x1) / 2, -(z0 + z1) / 2, (y0 + y1) / 2), m, bev, segs if bev else 1)
    if s: uvbox(o, s)
    return o

def emp3(name, x, y, z, parent=None):
    return add_empty(name, (x, -z, y), parent)

def grp3(name, objs, x=0.0, y=0.0, z=0.0, parent=None):
    return group(name, [o for o in objs if o is not None], (x, -z, y), parent)

def panel3(name, w, h, m, x, y, z, face='+z'):
    """A flat textured card w x h centred at three (x, y, z), facing three +Z ('+z'), -Z, +X or -X (UV reads left-to-right
    from the viewer)."""
    o = decal(name, rect(w, h), m, (0, 0, 0))                      # faces Blender -Y = three +Z
    o.rotation_euler = (0, 0, {'+z': 0, '-z': PI, '+x': PI / 2, '-x': -PI / 2}[face])
    o.location = (x, -z, y); return o

def stripes_arr(c1, c2, n=8, size=256, seed=5, var=0.05, vertical=True):
    yy, xx = np.mgrid[0:size, 0:size] / size
    t = (np.floor((xx if vertical else yy) * n) % 2)[..., None]
    a = np.array(c1)[None, None] * (1 - t) + np.array(c2)[None, None] * t
    return np.clip(a * (1 - var / 2 + var * fbm(size, seed, (8, 16, 32)))[..., None], 0, 1)

def plaster_arr(base, seed=3, size=256):
    return np.clip(np.array(base)[None, None] * (0.95 + 0.07 * fbm(size, seed, (4, 8, 16, 32, 64)))[..., None], 0, 1)

def fur_arr(base, seed, size=256, light=None, pile=0.16, spots=None):
    """Short-pile plush fur: fine directional fibres + clumps, lighter tips (light = tip colour)."""
    rng = np.random.default_rng(seed); base = np.array(base)
    f1 = smooth(rng.normal(0, 1, (size, size)), 3, 0); f1 = (f1 - f1.mean()) / (f1.std() + 1e-6)
    cl = fbm(size, seed + 1, (8, 16, 32))
    t = np.clip(0.5 + 0.18 * f1 + 0.5 * (cl - 0.5), 0, 1)
    tip = np.array(light) if light is not None else np.clip(base * 1.25 + 0.05, 0, 1)
    a = base[None, None] * (1 - pile * 2 * t[..., None]) * 0.92 + tip[None, None] * (pile * 2 * t[..., None])
    a = a * (0.9 + 0.12 * fbm(size, seed + 2, (3, 6)))[..., None]
    if spots is not None:
        m = (fbm(size, seed + 7, (3, 6, 12)) > 0.6).astype(np.float32)[..., None]; a = a * (1 - m) + np.array(spots)[None, None] * m
    return np.clip(a, 0, 1)

def felt_arr(base, seed, size=128):
    return np.clip(np.array(base)[None, None] * (0.93 + 0.1 * fbm(size, seed, (16, 32, 64)))[..., None], 0, 1)

def soft(o, lv=2):
    """Subdivision surface (applied), smooth shading: plush / cushion forms with no hard edges."""
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True)
    md = o.modifiers.new('ss', 'SUBSURF'); md.levels = lv; md.render_levels = lv
    bpy.ops.object.modifier_apply(modifier='ss'); bpy.ops.object.shade_smooth(); return o

def sphere_uv(name, r, loc, m, scale=(1, 1, 1), seg=24, rings=14, rot=(0, 0, 0)):
    o = blob(name, r, loc, m, scale, seg, rings, rot)
    me = o.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        cx = p.center.x - loc[0]; cy = p.center.y - loc[1]; ca = math.atan2(cy, cx)
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co; x, y, z = co.x - loc[0], co.y - loc[1], co.z - loc[2]
            a = math.atan2(y, x)
            if a - ca > PI: a -= 2 * PI
            if ca - a > PI: a += 2 * PI
            uvl.data[li].uv = (a / (2 * PI) * 2, (z / max(1e-4, r * scale[2]) * 0.5 + 0.5) * 1.0)
    return o

def export_extras(name):
    stats_print(name)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_apply=True, export_extras=True)
    print('exported', name)

def guard_name(name):
    assert name.startswith('gd_'), 'export only new gd_* names (symlink trap): ' + name
