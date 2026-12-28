# #23 creature kit (src/models/t23_parrot.py, t23_worm.py): mesh builder, lofts, PIL textures packed into the GLB.
# Everything is written in THREE.JS coordinates (x right, y up, z back = the creature faces -z) and converted to Blender (Z up,
# front +Y) by B(): blender (X, Y, Z) = three (x, -z, y). The glTF exporter (+Y up) converts back, so the node names, pivots and
# rest frames the rig (web/story/m23/creature23.js) reads are exactly the three coordinates written here.
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(ROOT, 'assets')
TEX = os.path.join(ROOT, 'build', 'tex_t23'); os.makedirs(TEX, exist_ok=True)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def B(p): return Vector((p[0], -p[2], p[1]))
def V(*a): return np.array(a, dtype=float)
def nrm(v): v = np.asarray(v, float); l = np.linalg.norm(v); return v / l if l > 1e-12 else v
def lerp(a, b, u): return a + (b - a) * u
def sm(e0, e1, x):
    u = min(1.0, max(0.0, (x - e0) / (e1 - e0))); return u * u * (3 - 2 * u)

# ------------------------------------------------------------------------------------------------------------------ textures
def rng(seed): return np.random.default_rng(seed)
def vnoise(size, cells, seed):
    R = rng(seed); g = R.random((cells + 1, cells + 1)); g[-1, :] = g[0, :]; g[:, -1] = g[:, 0]
    x = np.linspace(0, cells, size, endpoint=False); i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f)
    a = g[i][:, i]; b = g[i][:, i + 1]; c = g[i + 1][:, i]; d = g[i + 1][:, i + 1]
    fx = f[None, :]; fy = f[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
def fbm(size, seed, oct=(4, 8, 16)):
    t = sum(vnoise(size, c, seed + k) / (k + 1) for k, c in enumerate(oct)); return (t - t.min()) / (t.max() - t.min() + 1e-9)

def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def tex_scallop(key, base, edge, rim, cols=6, rows=4, size=512, seed=1):
    """Tileable rows of overlapping rounded feather ends (each row hangs DOWN over the next: v grows downward in the image)."""
    p = os.path.join(TEX, key + '.png')
    S = 2; W = size * S; img = Image.new('RGB', (W, W), hexc(base)); d = ImageDraw.Draw(img); R = rng(seed)
    cw = W / cols; rh = W / rows; B0 = np.array(hexc(base)); E0 = np.array(hexc(edge)); RM = np.array(hexc(rim))
    for j in range(rows + 1):
        for i in range(-1, cols + 1):
            x = (i + (0.5 if j % 2 else 0.0)) * cw; y = j * rh
            jit = R.uniform(-0.06, 0.06); tone = B0 * (0.92 + 0.12 * R.random())
            for (dx, dy) in [(0, 0), (W, 0), (-W, 0), (0, W), (0, -W)]:
                xx, yy = x + dx, y + dy - rh * 0.35
                d.ellipse([xx - cw * 0.56, yy - rh * 0.9, xx + cw * 0.56, yy + rh * (1.0 + jit)], fill=tuple(int(c) for c in E0))
                d.ellipse([xx - cw * 0.50, yy - rh * 0.95, xx + cw * 0.50, yy + rh * (0.86 + jit)], fill=tuple(int(c) for c in tone))
                d.arc([xx - cw * 0.42, yy - rh * 0.6, xx + cw * 0.42, yy + rh * (0.74 + jit)], 25, 155, fill=tuple(int(c) for c in (tone * 0.5 + RM * 0.5)), width=3 * S)
                d.line([xx, yy - rh * 0.5, xx, yy + rh * 0.8], fill=tuple(int(c) for c in (tone * 0.75 + E0 * 0.25)), width=2 * S)
    img = img.resize((size, size), Image.LANCZOS)
    a = np.asarray(img).astype(np.float32) / 255; n = fbm(size, seed + 7)[..., None]
    a = np.clip(a * (0.9 + 0.18 * n), 0, 1)
    Image.fromarray((a * 255).astype(np.uint8)).save(p); return p

def tex_vane(key, base, tip=None, tip_from=0.62, edge='#000000', size=256, seed=3):
    """A flight feather (u across the width 0..1, v along the length: v 0 = the root at the image BOTTOM .. 1 = the tip at the top):
    a pale rachis down the middle, barbs angled toward the tip, a darker vane edge, an optional differently coloured tip."""
    p = os.path.join(TEX, key + '.png'); W = size; H = size * 2
    a = np.zeros((H, W, 3), np.float32); yy, xx = np.mgrid[0:H, 0:W]; v = 1 - yy / (H - 1); u = xx / (W - 1)
    c0 = np.array(hexc(base)) / 255.0; c1 = np.array(hexc(tip)) / 255.0 if tip else c0
    k = np.clip((v - tip_from + 0.06) / 0.12, 0, 1); k = (k * k * (3 - 2 * k))[..., None]; col = c0 * (1 - k) + c1 * k
    off = np.abs(u - 0.5) * 2
    barb = 0.5 + 0.5 * np.sin((v * 46 - off * 9.0) * math.pi)        # barbs slant toward the tip
    shade = 0.82 + 0.16 * barb[..., None] - 0.18 * (off[..., None] ** 3)
    a = col * shade
    rach = np.exp(-((u - 0.5) / 0.035) ** 2)[..., None]; a = a * (1 - 0.55 * rach) + np.array([0.93, 0.92, 0.85]) * 0.55 * rach * (0.6 + 0.4 * col.mean(-1, keepdims=True) / max(col.mean(), 1e-3))
    n = fbm(W, seed)[np.minimum(yy // 2, W - 1), xx][..., None]; a = np.clip(a * (0.92 + 0.12 * n), 0, 1)
    Image.fromarray((a * 255).astype(np.uint8)).save(p); return p

def tex_face(key, size=512, seed=5):
    """The macaw's bare white face: cream-white skin with rows of tiny dark feather lines."""
    p = os.path.join(TEX, key + '.png'); S = 2; W = size * S
    img = Image.new('RGB', (W, W), (240, 236, 228)); d = ImageDraw.Draw(img); R = rng(seed)
    for j in range(9):
        y0 = (j + 0.5) * W / 9
        for i in range(14):
            x0 = (i + 0.5 * (j % 2)) * W / 13 + R.uniform(-6, 6) * S
            L = R.uniform(20, 30) * S
            d.line([x0 - L / 2, y0 + R.uniform(-3, 3) * S, x0 + L / 2, y0 + R.uniform(2, 7) * S], fill=(60, 40, 38), width=4 * S)
    img = img.filter(ImageFilter.GaussianBlur(1.2)).resize((size, size), Image.LANCZOS)
    a = np.asarray(img).astype(np.float32) / 255; n = fbm(size, seed)[..., None]; a = np.clip(a * (0.95 + 0.07 * n), 0, 1)
    Image.fromarray((a * 255).astype(np.uint8)).save(p); return p

def tex_scales(key, base='#8f8c90', line='#5c5960', size=256, seed=9, cols=4, rows=6):
    """Bird-leg scutes: rows of rounded plates with dark seams."""
    p = os.path.join(TEX, key + '.png'); S = 2; W = size * S
    img = Image.new('RGB', (W, W), hexc(line)); d = ImageDraw.Draw(img); R = rng(seed); b = np.array(hexc(base))
    cw = W / cols; rh = W / rows
    for j in range(rows + 1):
        for i in range(-1, cols + 1):
            x = (i + 0.5 * (j % 2)) * cw; y = j * rh; t = b * (0.9 + 0.2 * R.random())
            for dx in (0, W, -W):
                for dy in (0, W, -W):
                    d.rounded_rectangle([x + dx + 3 * S, y + dy + 3 * S, x + dx + cw - 3 * S, y + dy + rh - 3 * S], radius=int(rh * 0.35), fill=tuple(int(c) for c in t))
                    d.line([x + dx + 8 * S, y + dy + 7 * S, x + dx + cw - 8 * S, y + dy + 7 * S], fill=tuple(int(min(255, c * 1.15)) for c in t), width=2 * S)
    img = img.resize((size, size), Image.LANCZOS); a = np.asarray(img).astype(np.float32) / 255; n = fbm(size, seed)[..., None]
    a = np.clip(a * (0.9 + 0.15 * n), 0, 1); Image.fromarray((a * 255).astype(np.uint8)).save(p); return p

def tex_skin(key, base, crease, size=256, seed=11, rings=8):
    """Worm skin: fine circumferential wrinkles (v), soft mottling, faint longitudinal muscle striation (u)."""
    p = os.path.join(TEX, key + '.png'); yy, xx = np.mgrid[0:size, 0:size]; u = xx / size; v = yy / size
    b = np.array(hexc(base)) / 255.0; c = np.array(hexc(crease)) / 255.0
    w = 0.5 + 0.5 * np.sin(v * rings * 2 * math.pi + 0.6 * np.sin(u * 6 * math.pi)); w = w ** 3
    n = fbm(size, seed); m = fbm(size, seed + 3, (2, 4, 8))
    st = 0.5 + 0.5 * np.sin(u * 48 * math.pi + n * 2)
    a = b[None, None] * (1 - 0.35 * w[..., None]) + c[None, None] * 0.35 * w[..., None]
    a = a * (0.93 + 0.06 * st[..., None]) * (0.94 + 0.1 * m[..., None])
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(p); return p

_MC = {}
def mat(name, rgb=(1, 1, 1), rough=0.7, metal=0.0, img=None, emit=None, ek=0.0, spec=0.5):
    if name in _MC: return _MC[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*[c for c in rgb], 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    try: b.inputs['Specular IOR Level'].default_value = spec
    except Exception: pass
    if img:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img); t.image.pack(); t.interpolation = 'Linear'
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = ek
    _MC[name] = m; return m

def srgb(h):
    c = np.array(hexc(h)) / 255.0; return tuple(np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4))

# ------------------------------------------------------------------------------------------------------------------ mesh builder
class MB:
    """Accumulates a mesh in three coordinates: verts, faces with per-corner UVs and a material slot per face."""
    def __init__(s): s.V = []; s.F = []; s.UV = []; s.M = []
    def v(s, p): s.V.append(tuple(float(x) for x in p)); return len(s.V) - 1
    def f(s, idx, uv=None, m=0): s.F.append(tuple(idx)); s.UV.append(uv or [(0.0, 0.0)] * len(idx)); s.M.append(m)
    def merge(s, o):
        k = len(s.V); s.V += o.V; s.F += [tuple(i + k for i in f) for f in o.F]; s.UV += o.UV; s.M += o.M

COL = None
def coll(name):
    global COL; COL = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(COL); return COL

def empty(name, loc, parent=None, **extras):
    o = bpy.data.objects.new(name, None); o.empty_display_size = 0.2; COL.objects.link(o)
    o.parent = parent; o.location = B(loc)
    for k, v in extras.items(): o[k] = v
    return o

def build(name, mb, parent, mats, loc=(0, 0, 0), smooth=True, sharp=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    vs = [bm.verts.new(B(p)) for p in mb.V]
    for f, uv, mi in zip(mb.F, mb.UV, mb.M):
        if len(set(f)) < 3: continue
        try: face = bm.faces.new([vs[i] for i in f])
        except ValueError: continue
        face.material_index = mi
        for l, t in zip(face.loops, uv): l[uvl].uv = t
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    if sharp:
        try: me.set_sharp_from_angle(angle=math.radians(sharp))
        except Exception: pass
    for m in mats: me.materials.append(m)
    o = bpy.data.objects.new(name, me); COL.objects.link(o); o.parent = parent; o.location = B(loc)
    return o

def loft(mb, rings, m=0, cap0=True, cap1=True, us=1.0, vs=1.0, uv_len=True, cap_dome=0.35):
    """Closed rings (lists of 3D points, same count) -> quads; UV u = around (x us), v = along (arc length / vs)."""
    n = len(rings[0]); idx = [[mb.v(p) for p in r] for r in rings]
    cs = [np.mean(np.array(r), 0) for r in rings]; L = [0.0]
    for a, b in zip(cs, cs[1:]): L.append(L[-1] + (np.linalg.norm(b - a) if uv_len else 1.0))
    for k in range(len(rings) - 1):
        for i in range(n):
            j = (i + 1) % n
            mb.f((idx[k][i], idx[k][j], idx[k + 1][j], idx[k + 1][i]),
                 [(i / n * us, L[k] / vs), ((i + 1) / n * us, L[k] / vs), ((i + 1) / n * us, L[k + 1] / vs), (i / n * us, L[k + 1] / vs)], m)
    for ok, r, k, sgn in ((cap0, rings[0], 0, -1), (cap1, rings[-1], len(rings) - 1, 1)):
        if not ok: continue
        c = cs[k]; ax = cs[min(k + 1, len(cs) - 1)] - cs[max(k - 1, 0)]; ax = nrm(ax) * sgn
        rad = np.mean([np.linalg.norm(np.array(p) - c) for p in r])
        ci = mb.v(c + ax * rad * cap_dome)
        for i in range(n):
            j = (i + 1) % n; mb.f((idx[k][i], idx[k][j], ci), [(i / n * us, L[k] / vs), ((i + 1) / n * us, L[k] / vs), ((i + 0.5) / n * us, L[k] / vs)], m)
    return idx

def se_pt(a, b, th, n):
    c, s = math.cos(th), math.sin(th)
    return a * math.copysign(abs(c) ** (2.0 / n), c), b * math.copysign(abs(s) ** (2.0 / n), s)

def frame_from(t, up):
    t = nrm(t); x = np.cross(up, t)
    if np.linalg.norm(x) < 1e-6: x = np.cross(V(1, 0, 0), t)
    x = nrm(x); y = np.cross(t, x); return x, y

def path_rings(pts, sec, up=V(0, 1, 0), N=12):
    """pts: centre-line points; sec(t, th) -> (x, y) in the section frame (x = lateral, y = 'up' side); returns rings."""
    pts = [np.asarray(p, float) for p in pts]; rings = []
    for k, p in enumerate(pts):
        t = pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]; X, Y = frame_from(t, up)
        u = k / (len(pts) - 1); ring = []
        for i in range(N):
            th = 2 * math.pi * i / N; x, y = sec(u, th); ring.append(p + X * x + Y * y)
        rings.append(ring)
    return rings

def ellipsoid(mb, c, r, m=0, nu=10, nv=16, deform=None, us=1.0, vs=1.0):
    rings = []
    for i in range(1, nu):
        ph = math.pi * i / nu; ring = []
        for j in range(nv):
            th = 2 * math.pi * j / nv
            p = V(math.sin(ph) * math.cos(th) * r[0], -math.cos(ph) * r[1], math.sin(ph) * math.sin(th) * r[2])
            if deform: p = deform(p)
            ring.append(np.asarray(c) + p)
        rings.append(ring)
    return loft(mb, rings, m, True, True, us, vs, cap_dome=0.0)

def export(name):
    for o in bpy.context.scene.objects: o.select_set(o.users_collection[0] == COL if o.users_collection else False)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', use_selection=False,
                              export_extras=True, export_yup=True, export_apply=False, export_animations=False)
    print('wrote', os.path.join(OUT, name + '.glb'))
