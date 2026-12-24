# Shared helpers for the boat2 gap models (bt2_*.py). Everything here is the LAKE-era modelling kit, reused as is:
#   kit.py          reset / mat / box / cyl / empty / set_origin / lathe / export (OUT = boat2/assets)
#   kit_street.py   pmat / uvbox / rod / lth / blob / ico / torus / prism / decal / join_all / tris / fbm / tex_wood
#   kit_festival.py tex_painted_planks / tex_canvas / weather / painted_mask / draw_center / imat (file textures) / wood
#   houses.py       siding / shingle / brick / stone / plank textures (periodic numpy)
#   waterfront.py   wood_image / wood_uv / plank / wood_cyl / rope_wrap / rope_image (copied here: that file builds on import)
# Conventions (as the lake): Blender Z up, 1 unit = 1 lake scene unit (Daniel 2.14 tall incl. hair, eye line 1.78),
# front faces -Y (three +Z), water at z = 0 for anything that floats or stands in the sea.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import numpy as np
from mathutils import Vector, Matrix, Euler
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import kit_street as ks
from kit_street import (pmat, uvbox, fix, lth, rod, blob, ico, torus, prism, decal, rect, join_list, tris, fbm, value_noise,
                        tex_wood, lampglass, recentre)
from kit_street import box as kbox   # box whose origin stays at loc (kit.box bakes loc into the mesh)
import kit_festival as kf
from kit_festival import (tex_painted_planks, tex_canvas, weather, painted_mask, draw_center, text_fit, to_arr, cyl_uv,
                          F_SERIF, F_SANS, F_SLAB, join_all)
from houses import pn, siding_tex, plaster_tex, brick_tex, shingle_tex, stone_tex, plank_tex

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TMP = os.path.join(ROOT, 'build', 'tex_bt2'); os.makedirs(TMP, exist_ok=True)
RNG = np.random.default_rng(11)
NB = 8
PI = math.pi

def seed(n):
    global RNG; RNG = np.random.default_rng(n)

# ------------------------------------------------------------------ textures
def smooth(a, n, axis):
    for _ in range(n): a = (a + np.roll(a, 1, axis) + np.roll(a, -1, axis)) / 3
    return a

def wood_arr(base, seed_, size=512, contrast=1.0, weather_=0.0):
    """waterfront.wood_image as an array: grain along u, NB tone bands along v (one per board), knots, weathering."""
    rng = np.random.default_rng(seed_)
    u = np.linspace(0, 1, size, endpoint=False)[None, :]
    v = np.linspace(0, 1, size, endpoint=False)[:, None]
    band = np.floor(v * NB); bv = (v * NB) % 1.0
    ph = rng.uniform(0, 6.28, NB)[band.astype(int)]
    warp = 0.06 * np.sin(u * 2 * np.pi * 2 + ph) + 0.03 * np.sin(u * 2 * np.pi * 5 + ph * 2)
    f = (bv + warp) * 7.0 + ph
    rings = (0.5 + 0.5 * np.sin(f * 2 * np.pi + 0.8 * np.sin(u * 9 + ph))) ** 3
    fib = smooth(rng.normal(0, 1, (size, size)), 10, 1)
    t = 0.42 * rings * contrast + 0.16 * fib + 0.4
    for _ in range(14):
        ku, kv = rng.uniform(0, 1), (rng.integers(0, NB) + rng.uniform(0.25, 0.75)) / NB
        d = np.sqrt(((u - ku) * 1.0) ** 2 + ((v - kv) * 3.0) ** 2); t = t - 0.5 * np.exp(-(d / 0.012) ** 2)
    t = np.clip(t, 0, 1)
    tones = rng.uniform(0.78, 1.18, NB)[band.astype(int)]; hue = rng.uniform(-0.04, 0.04, NB)[band.astype(int)]
    base = np.array(base); dark, light = base * 0.55, base * 1.25
    rgb = dark[None, None, :] * (1 - t[..., None]) + light[None, None, :] * t[..., None]
    rgb = rgb * tones[..., None]; rgb[..., 0] += hue; rgb[..., 2] -= hue * 0.5
    if weather_:
        w = smooth(smooth(rng.normal(0, 1, (size, size)), 25, 0), 25, 1)
        w = np.clip((w - w.mean()) / (w.std() + 1e-6) * 0.5 + 0.3, 0, 1)[..., None] * weather_
        grey = rgb.mean(-1, keepdims=True) * np.array([1.0, 1.0, 1.02]) * 1.1
        rgb = rgb * (1 - w) + grey * w
    edge = np.minimum(bv, 1 - bv)
    rgb = rgb * (0.6 + 0.4 * np.clip(edge / 0.06, 0, 1))[..., None]
    rgb = rgb * 0.78 + rgb.mean(-1, keepdims=True) * 0.22
    return np.clip(rgb, 0, 1)

def save_jpg(arr, key, q=88):
    p = os.path.join(TMP, key + '.jpg')
    Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8)).save(p, quality=q); return p

def save_png(arr, key):
    p = os.path.join(TMP, key + '.png'); a = np.clip(arr * 255, 0, 255).astype(np.uint8)
    Image.fromarray(a, 'RGBA' if a.shape[-1] == 4 else 'RGB').save(p); return p

_TC = {}
def tmat(name, arr_or_fn, key=None, rough=0.75, metal=0.0, alpha=None, png=False):
    """Material with an image texture (packed into the GLB). alpha: None | 'MASK' | 'BLEND'."""
    key = key or name
    ex = bpy.data.materials.get(name)
    if ex is not None and ex.use_nodes and any(n.type == 'TEX_IMAGE' for n in ex.node_tree.nodes): return ex
    if key not in _TC:
        a = arr_or_fn() if callable(arr_or_fn) else arr_or_fn
        _TC[key] = save_png(a, key) if (png or a.shape[-1] == 4) else save_jpg(a, key)
    m = pmat(name, (1, 1, 1), rough, metal); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(_TC[key]); t.image.pack()
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if alpha:
        nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
        m.blend_method = 'BLEND' if alpha == 'BLEND' else 'CLIP'
        try: m.surface_render_method = 'BLENDED' if alpha == 'BLEND' else 'DITHERED'
        except Exception: pass
    return m

def woodm(name, base, seed_, weather_=0.0, rough=0.8, contrast=1.0):
    return tmat(name, lambda: wood_arr(base, seed_, 512, contrast, weather_), key=f'w_{name}_{seed_}', rough=rough)

def metal(name, rgb, rough=0.45, metallic=0.7): return pmat(name, rgb, rough, metallic)

def glow(name, rgb=(1.0, 0.78, 0.4), strength=2.0):
    m = pmat(name, rgb, 0.2); b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = strength; return m

def glass(name='Glass', rgb=(0.85, 0.92, 0.95), alpha=0.25, rough=0.05):
    m = pmat(name, rgb, rough); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = alpha
    m.blend_method = 'BLEND'
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    return m

def rope_arr(size=128, base=(0.42, 0.33, 0.2)):
    u = np.linspace(0, 1, size, endpoint=False)[None, :]; v = np.linspace(0, 1, size, endpoint=False)[:, None]
    s = 0.5 + 0.5 * np.sin((u * 6 + v * 3) * 2 * np.pi)
    return np.clip(np.array(base)[None, None] * (0.6 + 0.5 * s[..., None]), 0, 1)

def ropem(name='Rope', base=(0.42, 0.33, 0.2)): return tmat(name, lambda: rope_arr(128, base), key=f'rope_{int(base[0]*100)}', rough=0.95)

# ------------------------------------------------------------------ UV / geometry helpers (waterfront.py)
def wood_uv(o, band=None, scale=0.33, long_axis=None):
    me = o.data; co = np.array([v.co[:] for v in me.vertices])
    mn, mx = co.min(0), co.max(0); ext = np.maximum(mx - mn, 1e-4)
    L = int(np.argmax(ext)) if long_axis is None else long_axis
    if band is None: band = int(RNG.integers(0, NB))
    off = RNG.uniform(0, 1)
    uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        n = np.abs(np.array(p.normal[:])); N = int(np.argmax(n))
        if N == L: others = [a for a in range(3) if a != L]; ua, A = others[0], others[1]
        else: ua = L; A = [a for a in range(3) if a not in (L, N)][0]
        for li in p.loop_indices:
            c = co[me.loops[li].vertex_index]
            uvl.data[li].uv = (c[ua] * scale + off, (band + 0.08 + 0.84 * (c[A] - mn[A]) / ext[A]) / NB)
    return o

def plank(name, size, loc, m, bevel=0.025, band=None, long_axis=None, segs=2):
    o = box(name, size, loc, m, bevel, segs); return wood_uv(o, band, long_axis=long_axis)

def wood_cyl(name, r, h, loc, m, verts=20, rot=(0, 0, 0)):
    o = cyl(name, r, h, loc, m, verts, rot, bevel=min(r * 0.25, 0.03))
    return wood_uv(o, long_axis=2 if tuple(rot) == (0, 0, 0) else None)

def pivot(o, rot):
    co = np.array([v.co[:] for v in o.data.vertices]); c = (co.min(0) + co.max(0)) / 2
    set_origin(o, tuple(c)); o.rotation_euler = rot

def beam(name, p0, p1, w, h, m, bevel=0.02, up=(0, 0, 1)):
    """A square timber from p0 to p1 (any direction), w across, h tall, wood grain along it."""
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    o = box(name, (L, w, h), (0, 0, 0), m, bevel, 2); wood_uv(o, long_axis=0)
    q = d.to_track_quat('X', 'Z'); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; o.location = (p0 + p1) / 2
    return o

def rope_wrap(prefix, x, y, ztop, R, m, turns=4, r=0.035):
    out = []
    for i in range(turns):
        o = torus(f'{prefix}_{i}', R + 0.01, r, (x, y, ztop - i * r * 1.9), m, maj=24, mino=8)
        o.rotation_euler = (math.radians(RNG.uniform(-4, 4)), math.radians(RNG.uniform(-4, 4)), 0)
        me = o.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li in p.loop_indices:
                c = me.vertices[me.loops[li].vertex_index].co
                uvl.data[li].uv = ((math.atan2(c.y, c.x) / (2 * math.pi)) * 8, c.z * 6)
        out.append(o)
    return out

def tube(name, pts, r, m, verts=8, uvs=6.0, wood=False):
    """A rope / hose / rail tube through a point list (bmesh rings, twist-texture UVs: u around, v along)."""
    pts = [Vector(p) for p in pts]; me = bpy.data.meshes.new(name); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    rings = []; acc = 0.0; prev_n = None
    for k, p in enumerate(pts):
        t = (pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]).normalized()
        n = (prev_n - t * prev_n.dot(t)).normalized() if prev_n is not None and (prev_n - t * prev_n.dot(t)).length > 1e-6 else (t.orthogonal().normalized())
        prev_n = n; b = t.cross(n)
        if k: acc += (p - pts[k - 1]).length
        rings.append(([bm.verts.new(p + (n * math.cos(2 * PI * i / verts) + b * math.sin(2 * PI * i / verts)) * r) for i in range(verts)], acc))
    for (ra, va), (rb, vb) in zip(rings, rings[1:]):
        for i in range(verts):
            j = (i + 1) % verts; f = bm.faces.new((ra[i], ra[j], rb[j], rb[i]))
            if wood:   # grain along the tube, one tone band around it (wood_arr textures)
                bd = (sum(map(ord, name)) % NB); q = lambda ii: (bd + 0.1 + 0.8 * ii / verts) / NB
                uvq = ((va * 0.33, q(i)), (va * 0.33, q(i + 1)), (vb * 0.33, q(i + 1)), (vb * 0.33, q(i)))
            else: uvq = ((i / verts, va * uvs), ((i + 1) / verts, va * uvs), ((i + 1) / verts, vb * uvs), (i / verts, vb * uvs))
            for l, uv in zip(f.loops, uvq): l[lay].uv = uv
    for ring, _ in (rings[0], rings[-1]):
        try: bm.faces.new(ring)
        except Exception: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def sag(p0, p1, s, n=12):
    p0, p1 = Vector(p0), Vector(p1)
    return [p0.lerp(p1, k / n) - Vector((0, 0, s * 4 * (k / n) * (1 - k / n))) for k in range(n + 1)]

def mesh_from(name, verts, faces, m=None, uvs=None, smooth_=True, mats=None, fmat=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces]); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for mm in (mats or ([m] if m else [])): o.data.materials.append(mm)
    if fmat is not None:
        for p, k in zip(o.data.polygons, fmat): p.material_index = k
    if uvs is not None:
        lay = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li in p.loop_indices: lay.data[li].uv = uvs[me.loops[li].vertex_index]
    for p in o.data.polygons: p.use_smooth = smooth_
    return o

def grid(name, nu, nv, fn, m, uv_fn=None, smooth_=True, closed_u=False):
    """Parametric surface: fn(u, v) -> (x, y, z) for u in [0,1] (nu+1 samples), v in [0,1]."""
    V = []; UV = []
    cu = nu if closed_u else nu + 1
    for j in range(nv + 1):
        for i in range(cu):
            u, v = i / nu, j / nv; V.append(fn(u, v)); UV.append(uv_fn(u, v) if uv_fn else (u, v))
    F = []
    for j in range(nv):
        for i in range(nu):
            a = j * cu + i; b = j * cu + (i + 1) % cu if closed_u else j * cu + i + 1
            F.append((a, b, b + cu, a + cu))
    o = mesh_from(name, V, F, m, UV, smooth_)
    return o

def parent_to(objs, parent):
    for o in objs:
        mw = o.matrix_world.copy(); o.parent = parent; o.matrix_world = mw
    return parent

def join_group(name, objs):
    """Join a list of mesh objects into one (applies transforms); keeps one UV layer."""
    objs = [o for o in objs if o.type == 'MESH']
    for o in objs:
        uvs = o.data.uv_layers
        if not len(uvs): uvs.new(name='UVMap')
        for u in [u for u in uvs][1:]: uvs.remove(u)
        uvs[0].name = 'UVMap'
    return join_list(name, objs)

def stats_print(name):
    n = tris(); mats = sorted({ms.material.name for o in bpy.context.scene.objects if o.type == 'MESH' for ms in o.material_slots if ms.material})
    print(f'[{name}] tris={n} mats={mats}'); return n

def finish(name):
    stats_print(name); export(name)
