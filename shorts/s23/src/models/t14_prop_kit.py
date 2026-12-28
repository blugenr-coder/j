# #14 "Never Climb the Mountain": shared helpers for the PROPS part's bpy models (src/models/t14_prop_*.py -> assets/t14_prop_*.glb).
# Built on the lake / #12 kit (kit.py box(bevel), kit_street, kit_festival: pmat, imat, wood, rod, lth, blob, cloth ...), Roblox
# chunky-part look, bevelled, 2-3 layered materials per object, PIL textures packed into the GLB.
# Conventions (as #12): Blender Z-up, 1 unit = 1 scene unit (R6 Daniel 1.95 tall, Dad 2.45), FRONT faces -Y (+Z in three.js),
# origin = the ground centre of the footprint unless a script says otherwise.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_festival import *          # kit + kit_street helpers: box, pmat, imat(name,key,fn), wood, rod, lth, blob, torus, prism, cloth ...
import kit_festival as KF
import numpy as np
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TMP14 = os.path.join(ROOT, 'build', 'tex_t14'); os.makedirs(TMP14, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

_TC = {}
def tmat(name, key, fn, rough=0.8, metal=0.0, emit=None, emit_k=0.0):
    """A material with a PIL / numpy texture (fn() -> HxWx3 float array 0..1, or a PIL image). Cached per key."""
    if key not in _TC:
        a = fn(); im = a if isinstance(a, Image.Image) else Image.fromarray(np.clip(np.asarray(a) * 255, 0, 255).astype(np.uint8))
        p = os.path.join(TMP14, key + '.png'); im.convert('RGB').save(p); _TC[key] = p
    m = pmat(name, (1, 1, 1), rough, metal); nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(_TC[key]); t.image.pack()
    b = nt.nodes['Principled BSDF']; nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_k
    return m

def emat(name, rgb, k=2.0):
    m = pmat(name, rgb, 0.5); b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = k; return m

def rng(seed): return np.random.default_rng(seed)

def noise(h, w, seed, oct=(4, 8, 16, 32)):
    n = fbm(max(h, w), seed, oct); return n[:h, :w]

def surf(name, nu, nv, P, m, UV=None, close_v=True, cap=False, smooth=True):
    """A parametric surface: P(u, v) -> (x, y, z) for u in [0,1] (nu+1 rows), v in [0,1) around (nv columns, closed if close_v).
    UV(u, v) -> (s, t) (default (u, v)). Poles: rows whose points coincide are fine (degenerate quads become tris)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    nvv = nv if close_v else nv + 1
    V = [[bm.verts.new(P(i / nu, j / nv)) for j in range(nvv)] for i in range(nu + 1)]
    for i in range(nu):
        for j in range(nv):
            j2 = (j + 1) % nvv if close_v else j + 1
            q = [V[i][j], V[i][j2], V[i + 1][j2], V[i + 1][j]]
            uq = [(i / nu, j / nv), (i / nu, (j + 1) / nv), ((i + 1) / nu, (j + 1) / nv), ((i + 1) / nu, j / nv)]
            try: f = bm.faces.new(q)
            except ValueError: continue
            for l, (uu, vv) in zip(f.loops, uq): l[lay].uv = UV(uu, vv) if UV else (uu, vv)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True)
    if smooth: bpy.ops.object.shade_smooth()
    return o

def outward(o):
    """Recalculate normals outward (closed meshes)."""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o

def tube(name, pts, r, m, verts=10, rfn=None):
    """A smooth tube through pts (list of xyz), radius r (or rfn(t) for t in 0..1), capped with round-ish ends."""
    P = [Vector(p) for p in pts]; n = len(P)
    T = [(P[min(n - 1, k + 1)] - P[max(0, k - 1)]).normalized() for k in range(n)]
    # parallel-transport frames
    up = Vector((0, 0, 1)) if abs(T[0].z) < 0.9 else Vector((1, 0, 0))
    N0 = T[0].cross(up).normalized(); F = [N0]
    for k in range(1, n):
        v = F[-1] - T[k] * F[-1].dot(T[k]); F.append(v.normalized() if v.length > 1e-6 else F[-1])
    def Pf(u, v):
        k = min(n - 1, int(round(u * (n - 1)))); a = 2 * math.pi * v; rr = rfn(u) if rfn else r
        B = T[k].cross(F[k]); return tuple(P[k] + (F[k] * math.cos(a) + B * math.sin(a)) * rr)
    o = surf(name, n - 1, verts, Pf, m, UV=lambda u, v: (v, u * 4))
    # caps
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    edges = [e for e in bm.edges if e.is_boundary]
    if edges: bmesh.ops.holes_fill(bm, edges=edges, sides=0)
    bm.normal_update(); bm.to_mesh(o.data); bm.free(); return outward(o)

def bend_z(o, fn):
    """Deform every vertex: co -> fn(co) (object-local)."""
    for v in o.data.vertices: v.co = Vector(fn(Vector(v.co)))
    o.data.update(); return o

def apply_all(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

def subdiv(o, lv=1):
    md = o.modifiers.new('sd', 'SUBSURF'); md.levels = lv; md.render_levels = lv
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier='sd'); return o

def bevel_mod(o, w=0.03, segs=2):
    md = o.modifiers.new('bv', 'BEVEL'); md.width = w; md.segments = segs; md.limit_method = 'ANGLE'
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier='bv'); return o

def bx(name, size, loc, m, bevel=0.03, rot=(0, 0, 0), segs=2):
    o = box(name, size, loc, m, bevel=bevel, segs=segs); o.rotation_euler = rot; return o

def beam(name, a, b, w, h, m, bevel=0.02, roll=0.0):
    """A box beam from a to b (w across, h thick), bevelled."""
    a, b = Vector(a), Vector(b); d = b - a
    o = box(name, (w, h, d.length), (0, 0, 0), m, bevel=bevel, segs=1)
    o.rotation_mode = 'QUATERNION'; q = d.to_track_quat('Z', 'Y'); q.rotate(Matrix.Rotation(roll, 4, d.normalized())) if roll else None
    o.rotation_quaternion = q; o.location = (a + b) / 2; return o

def uv_box(o, s=1.0):
    """World planar UVs per face (after transforms are applied)."""
    return uvbox(o, s)

def fresh(): reset(); KF.TEXCACHE.clear() if hasattr(KF, 'TEXCACHE') else None

def finish(name, keep_parts=False):
    """Export: joins every root mesh into one node (named name) unless keep_parts; one UV layer each."""
    KF._one_uv()
    if not keep_parts: join_all(name)
    done(name)

# ---------------------------------------------------------------- textures (numpy, 0..1)
def tex_char(size=512, seed=3, ember=0.0, ash=0.25):
    """Charred wood: black base, alligator cracks lighter grey, ash streaks, optional ember glow in the deepest cracks."""
    R = rng(seed); h = w = size; n = noise(h, w, seed)
    a = np.zeros((h, w, 3)) + np.array([0.07, 0.06, 0.055]) * (0.7 + 0.6 * n[..., None])
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    # alligator blocks: grid of cells with lighter rims (the burnt checks)
    cw, ch = size // 10, size // 22
    for r in range(24):
        off = (r % 2) * cw // 2
        for c in range(-1, 12):
            x0 = c * cw + off + int(R.integers(-4, 5)); y0 = r * ch
            g = int(18 + 30 * R.random()); d.rectangle([x0 + 2, y0 + 2, x0 + cw - 3, y0 + ch - 3], fill=(g, g - 3, g - 5))
            d.line([x0 + 3, y0 + 2, x0 + cw - 4, y0 + 2], fill=(g + 34, g + 30, g + 26), width=1)   # lit top edge of each check
    a = np.asarray(img).astype(np.float32) / 255
    # ash: pale grey streaks / dust
    ashm = (noise(h, w, seed + 5, (8, 16, 32)) > 0.62).astype(np.float32) * ash
    a = a * (1 - ashm[..., None]) + np.array([0.42, 0.40, 0.38]) * ashm[..., None]
    if ember > 0:   # glowing cracks: thin orange where the cells' grooves are, faded by noise
        gro = np.zeros((h, w));
        for r in range(24): gro[r * ch:r * ch + 2, :] = 1
        em = gro * (noise(h, w, seed + 9, (4, 8)) > 0.58) * ember
        a = a * (1 - em[..., None]) + np.array([1.0, 0.42, 0.08]) * em[..., None]
    return np.clip(a, 0, 1)

def tex_soot(size=256, seed=4, base=(0.32, 0.29, 0.27)):
    """Sooty plaster / stone: mid grey with black smoke plumes rising (v up)."""
    n = noise(size, size, seed); a = np.zeros((size, size, 3)) + np.array(base) * (0.75 + 0.5 * n[..., None])
    sm = np.clip(noise(size, size, seed + 2, (2, 4, 8)) * 1.6 - 0.45, 0, 1)
    grad = np.linspace(1, 0.3, size)[:, None]            # darker toward the top (smoke rose)
    k = np.clip(sm * grad, 0, 1)[..., None]; a = a * (1 - 0.85 * k) + np.array([0.03, 0.03, 0.03]) * 0.85 * k
    return np.clip(a, 0, 1)

def tex_metal_rust(size=256, seed=5, base=(0.30, 0.28, 0.27)):
    n = noise(size, size, seed); a = np.zeros((size, size, 3)) + np.array(base) * (0.8 + 0.4 * n[..., None])
    rm = np.clip((noise(size, size, seed + 3, (4, 8, 16)) - 0.45) * 3, 0, 1)[..., None]
    a = a * (1 - rm) + np.array([0.42, 0.20, 0.10]) * rm * (0.8 + 0.4 * n[..., None])
    sc = np.clip((noise(size, size, seed + 7, (16, 32)) - 0.6) * 4, 0, 1)[..., None]   # soot
    return np.clip(a * (1 - 0.6 * sc), 0, 1)

def tex_ash(size=512, seed=6):
    n = noise(size, size, seed); a = np.zeros((size, size, 3)) + np.array([0.22, 0.20, 0.19]) * (0.6 + 0.8 * n[..., None])
    pale = np.clip((noise(size, size, seed + 1, (8, 16, 32)) - 0.55) * 3, 0, 1)[..., None]
    a = a * (1 - pale) + np.array([0.48, 0.46, 0.44]) * pale
    R = rng(seed); img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for k in range(300):   # cinders
        x, y = R.integers(0, size, 2); r = int(R.integers(1, 4)); g = int(R.integers(6, 30)); d.ellipse([x - r, y - r, x + r, y + r], fill=(g, g, g))
    return np.asarray(img).astype(np.float32) / 255

def tex_fabric(size=128, c1=(0.92, 0.90, 0.84), c2=None, seed=7, check=0, weave=0.06):
    """Cotton: a fine weave; check=n draws an n x n gingham with c2."""
    yy, xx = np.mgrid[0:size, 0:size]
    a = np.zeros((size, size, 3)) + np.array(c1)
    if check and c2 is not None:
        cs = size // check; mx = ((xx // cs) % 2).astype(np.float32); my = ((yy // cs) % 2).astype(np.float32)
        k = (mx + my) / 2; a = a * (1 - k[..., None]) + np.array(c2) * k[..., None]
    wv = (((xx % 4) < 2) ^ ((yy % 4) < 2)).astype(np.float32) * weave
    a = a * (1 - wv[..., None]); n = noise(size, size, seed, (8, 16)); return np.clip(a * (0.92 + 0.12 * n[..., None]), 0, 1)

def tex_wicker(size=256, seed=8, base=(0.66, 0.46, 0.24)):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32); s = size / 8
    a = np.zeros((size, size, 3)) + np.array(base)
    row = (yy // (s / 2)).astype(int); band = np.sin((xx + (row % 2) * s / 2) / s * math.pi * 2)
    k = (0.75 + 0.25 * band)[..., None]; groove = ((yy % (s / 2)) < 1.6).astype(np.float32)[..., None]
    a = a * k * (1 - 0.55 * groove); n = noise(size, size, seed); return np.clip(a * (0.85 + 0.3 * n[..., None]), 0, 1)
