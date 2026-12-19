# kit_v3: THE builder kit for new models (FIX_PLAN C3, MODEL_DIAG §5). Wraps bpy so the Roblox-Studio part rules cannot be
# broken by accident:
#   - materials are opaque SmoothPlastic, metal 0, backface culling ON (card_mat() is the only double-sided / alpha one);
#   - big surfaces use crisp tiling Roblox materials (rmat) at 64 px/stud, box UVs with 1 tile = 4 studs, no grunge;
#   - parts are boxes / wedges / cylinders (>= 24 verts) / tubes (>= 16 sides, capped) / balls (>= 24 segs), flat chamfers,
#     sharp edges (smooth shading only inside a curve, never across a hard corner);
#   - nothing is flush-coplanar: attach() overlaps abutting parts by 2 mm, decal() sits 2 mm proud, on_ground() lifts 1 mm;
#   - hand props get a 'Grip' empty, light parts are 'Beam*' / 'Glow*' nodes, floating pieces must be named 'Float*';
#   - export() runs the QA gate (src/model_qa_geo.py --gate) and refuses to write a FAILing model into assets/.
# Conventions (same as kit.py): Blender Z-up, 1 unit = 1 three.js unit, the model's FRONT faces -Y (three.js +Z),
# origin = ground centre. Axis map Blender -> three.js: X -> X, Z -> Y, -Y -> Z.
# Docs: docs/MODEL_KIT_V3.md. Demo: python3 src/models/kit_v3_demo.py
import bpy, bmesh, math, os, sys, json, shutil, subprocess, hashlib
import numpy as np
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
ASSETS = os.path.join(ROOT, 'assets'); TEX = os.path.join(ROOT, 'textures'); STAGE = os.path.join(ROOT, 'build', 'kit_v3')
for d in (ASSETS, TEX, STAGE): os.makedirs(d, exist_ok=True)

STUD = 0.407                                   # 1 Roblox stud in scene units (R6 x AV_SCALE)
AV = dict(H=2.28, head_w=0.5, head_h=0.49, shoulder=0.81, torso_d=0.407, arm_w=0.407, leg_h=0.81, hip_y=0.81)
EPS = 0.002                                    # 2 mm: overlap of abutting parts, decal lift
TILE = 4 * STUD                                # one texture tile = 4 studs
PX_STUD = 64                                   # texture density of rmat()
PI = math.pi

def hexrgb(h):
    """'#FFC93C' or 0xFFC93C -> linear RGB tuple (Blender colours are linear)."""
    if isinstance(h, str): h = int(h.lstrip('#'), 16)
    s = [((h >> k) & 255) / 255 for k in (16, 8, 0)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in s)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _MATS.clear()

# ------------------------------------------------------------------------------------------------------------- materials
_MATS = {}
def _principled(m):
    m.use_nodes = True; nt = m.node_tree
    b = nt.nodes.get('Principled BSDF') or nt.nodes.new('ShaderNodeBsdfPrincipled')
    out = nt.nodes.get('Material Output') or nt.nodes.new('ShaderNodeOutputMaterial')
    if not b.outputs['BSDF'].is_linked: nt.links.new(b.outputs['BSDF'], out.inputs['Surface'])
    return nt, b

def mat(name, col, rough=0.45, emit=None, emit_k=1.0):
    """Opaque SmoothPlastic: metal 0, backface culling. col = '#RRGGBB' / 0xRRGGBB / linear (r, g, b)."""
    key = ('m', name)
    if key in _MATS: return _MATS[key]
    m = bpy.data.materials.new(name); nt, b = _principled(m)
    rgb = hexrgb(col) if isinstance(col, (str, int)) else tuple(col)
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = 0.0
    if emit is not None:
        e = hexrgb(emit) if isinstance(emit, (str, int)) else tuple(emit)
        b.inputs['Emission Color'].default_value = (*e, 1); b.inputs['Emission Strength'].default_value = emit_k
    m.use_backface_culling = True; m.diffuse_color = (*rgb, 1)
    _MATS[key] = m; return m

def glass(name='Glass', col='#2E3A48'):
    """Glass is an OPAQUE dark tint (no alpha sorting, no inner facets)."""
    return mat(name, col, rough=0.1)

def glow_mat(name='Glow', col='#FF3030', k=2.0):
    """Emissive light part (bulb, lamp face). Use it on a node named Glow*; the engine casts no shadow from it."""
    assert name.startswith('Glow'), 'glow materials are named Glow*'
    return mat(name, col, rough=0.3, emit=col, emit_k=k)

def beam_mat(name='Beam', col='#FF4040', alpha=0.25):
    """The only alpha material besides cards: a light beam. Nodes using it must be named Beam* (no shadow, not scaled)."""
    assert name.startswith('Beam'), 'beam materials are named Beam*'
    key = ('m', name)
    if key in _MATS: return _MATS[key]
    m = bpy.data.materials.new(name); nt, b = _principled(m); rgb = hexrgb(col)
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Alpha'].default_value = alpha
    b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = 1.5
    m.use_backface_culling = True
    try: m.surface_render_method = 'BLENDED'
    except Exception: m.blend_method = 'BLEND'
    _MATS[key] = m; return m

def card_mat(name, img_path=None, col='#FFFFFF', alpha_clip=True):
    """The ONLY double-sided material: leaves, cloth planes, paper cards. Name it Card* / Leaf* / Cloth*."""
    assert name.startswith(('Card', 'Leaf', 'Cloth')), 'cards are named Card* / Leaf* / Cloth*'
    m = bpy.data.materials.new(name); nt, b = _principled(m)
    b.inputs['Base Color'].default_value = (*hexrgb(col), 1); b.inputs['Metallic'].default_value = 0
    if img_path:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img_path); t.interpolation = 'Linear'
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if alpha_clip:
            nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
            try: m.surface_render_method = 'DITHERED'
            except Exception: m.blend_method = 'CLIP'
    m.use_backface_culling = False
    return m

def imat(name, img_path, rough=0.5, emit=False):
    """Opaque textured material from a PNG (signs, labels, rmat tiles)."""
    key = ('i', name, img_path)
    if key in _MATS: return _MATS[key]
    m = bpy.data.materials.new(name); nt, b = _principled(m)
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img_path); t.interpolation = 'Linear'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.6
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0
    m.use_backface_culling = True; _MATS[key] = m; return m

# ---- crisp tiling Roblox materials (generated once into textures/rbx_<kind>_<tint>.png, 256 px per 4-stud tile)
RMAT_KINDS = ('WoodPlanks', 'Brick', 'Cobblestone', 'Concrete', 'Asphalt', 'Slate', 'DiamondPlate', 'Fabric', 'Grass', 'Sand', 'Metal')
RMAT_ROUGH = dict(WoodPlanks=0.6, Brick=0.75, Cobblestone=0.8, Concrete=0.85, Asphalt=0.7, Slate=0.75, DiamondPlate=0.4,
                  Fabric=0.9, Grass=0.95, Sand=0.95, Metal=0.4)

def _fine(rng, n, amp, k=1):
    """High-frequency speckle only (no low-frequency clouds): per-pixel noise blurred over k px."""
    a = rng.standard_normal((n, n))
    if k > 1:
        for ax in (0, 1): a = sum(np.roll(a, s, ax) for s in range(k)) / k
        a /= max(1e-6, a.std())
    return a * amp

def rmat_image(kind, tint, n=4 * PX_STUD):
    """-> (n, n, 3) float image of one 4x4-stud tile. Even, fine-grained, seamless (tiles at the borders)."""
    rng = np.random.default_rng(int(hashlib.md5(kind.encode()).hexdigest()[:8], 16))  # deterministic per kind
    base = np.array(hexrgb(tint)) ** (1 / 2.2)                # work in sRGB-ish space
    v = np.zeros((n, n)); y, x = np.mgrid[0:n, 0:n]; S = n // 4  # S = pixels per stud
    if kind == 'WoodPlanks':      # 4 planks per tile along x, thin dark seams, staggered butt joints, fine grain streaks
        row = y // S; v += (rng.uniform(-1, 1, 4)[row] * 0.035)
        grain = np.repeat(rng.standard_normal((n, 1)), n, 1); grain = (grain + np.roll(grain, 1, 0)) / 2
        v += grain * 0.025 + _fine(rng, n, 0.012)
        seam = (y % S) < 2; v[seam] -= 0.22
        for r in range(4):
            jx = int(rng.uniform(0.15, 0.85) * n) if r % 2 else int(rng.uniform(0.15, 0.85) * n) // 2
            band = (row == r) & (np.abs(x - jx) < 2); v[band] -= 0.18
    elif kind == 'Brick':         # 8 rows x 2 bricks per row (a brick is 2 x 0.5 studs), light mortar, running bond
        bh = n // 8; bw = n // 2; row = y // bh; off = (row % 2) * (bw // 2); col = (x + off) // bw
        v += rng.uniform(-1, 1, (8, 3))[row, col % 3] * 0.05 + _fine(rng, n, 0.015)
        mortar = ((y % bh) < 3) | (((x + off) % bw) < 3); v[mortar] = 0.18
    elif kind == 'Cobblestone':   # rounded stones on a jittered 4x4 grid (Worley distance), dark joints
        g = 4; pts = [((i + 0.5 + rng.uniform(-0.25, 0.25)) * n / g, (j + 0.5 + rng.uniform(-0.25, 0.25)) * n / g) for i in range(g) for j in range(g)]
        pts = np.array(pts); d1 = np.full((n, n), 1e9); d2 = np.full((n, n), 1e9); idx = np.zeros((n, n), int)
        for k, (px, py) in enumerate(pts):
            for ox in (-n, 0, n):
                for oy in (-n, 0, n):
                    d = np.hypot(x - px - ox, y - py - oy); m = d < d1
                    d2 = np.where(m, d1, np.minimum(d2, d)); idx = np.where(m, k, idx); d1 = np.where(m, d, d1)
        edge = d2 - d1; v += rng.uniform(-1, 1, len(pts))[idx] * 0.05 + _fine(rng, n, 0.015)
        v -= np.clip(1 - edge / 7, 0, 1) * 0.35
    elif kind == 'Slate':         # flagstones: Worley cells with thin joints, slight per-stone tone
        g = 3; pts = np.array([((i + 0.5 + rng.uniform(-0.3, 0.3)) * n / g, (j + 0.5 + rng.uniform(-0.3, 0.3)) * n / g) for i in range(g) for j in range(g)])
        d1 = np.full((n, n), 1e9); d2 = np.full((n, n), 1e9); idx = np.zeros((n, n), int)
        for k, (px, py) in enumerate(pts):
            for ox in (-n, 0, n):
                for oy in (-n, 0, n):
                    d = np.hypot(x - px - ox, y - py - oy); m = d < d1
                    d2 = np.where(m, d1, np.minimum(d2, d)); idx = np.where(m, k, idx); d1 = np.where(m, d, d1)
        v += rng.uniform(-1, 1, len(pts))[idx] * 0.06 + _fine(rng, n, 0.02, 2); v[(d2 - d1) < 2.5] -= 0.25
    elif kind == 'Concrete':      # fine speckle + faint 4-stud panel joint
        v += _fine(rng, n, 0.035, 2) + _fine(rng, n, 0.02); v[(y < 2) | (x < 2)] -= 0.1
    elif kind == 'Asphalt':       # dense dark/light grit
        v += _fine(rng, n, 0.05) + _fine(rng, n, 0.03, 2)
    elif kind == 'Sand':
        v += _fine(rng, n, 0.04) + _fine(rng, n, 0.025, 3)
    elif kind == 'Grass':         # short vertical strokes
        a = rng.standard_normal((n, n)); a = sum(np.roll(a, s, 0) for s in range(5)) / 5; v += a / a.std() * 0.05 + _fine(rng, n, 0.02)
    elif kind == 'Fabric':        # weave cross-hatch, 1 thread per 2 px
        v += np.where(((x // 2) + (y // 2)) % 2 == 0, 0.03, -0.03) + _fine(rng, n, 0.012)
    elif kind == 'DiamondPlate':  # raised diamonds on a 1-stud lattice
        u = ((x + (y // S % 2) * S / 2) % S) - S / 2; w = (y % S) - S / 2
        dia = (np.abs(u) / (S * 0.32) + np.abs(w) / (S * 0.1)) < 1; v += _fine(rng, n, 0.01); v[dia] += 0.12
        dia_s = (np.abs(u) / (S * 0.32) + np.abs(w - 1.5) / (S * 0.1)) < 1; v[dia_s & ~dia] -= 0.1
    elif kind == 'Metal':         # brushed: fine horizontal streaks
        a = rng.standard_normal((n, 1)) * 0.02; v += np.repeat(a, n, 1) + _fine(rng, n, 0.008)
    else: raise ValueError('unknown rmat kind ' + kind)
    img = np.clip(base[None, None, :] * (1 + v[..., None]), 0, 1)
    return img

def rmat(kind, tint, name=None, rough=None):
    """Crisp tiling Roblox material (WoodPlanks Brick Cobblestone Concrete Asphalt Slate DiamondPlate Fabric Grass Sand Metal).
    The texture is generated once (64 px/stud, 1 tile = 4 studs). Use uvbox() (part() does it) for even tiling."""
    from PIL import Image
    tag = (tint if isinstance(tint, str) else '%06X' % tint).lstrip('#').upper()
    path = os.path.join(TEX, f'rbx_{kind.lower()}_{tag}.png')
    if not os.path.exists(path):
        Image.fromarray((rmat_image(kind, tint) * 255).astype(np.uint8)).save(path)
    m = imat(name or f'{kind}_{tag}', path, rough=RMAT_ROUGH[kind] if rough is None else rough)
    m['rmat'] = kind; return m

def text_tex(path, lines, W=512, H=256, bg='#F4F1E8', fg='#1A1A1A', margin=0.1, border=None, font='DejaVuSans-Bold.ttf', sub=None):
    """A sign / label PNG: every line is fitted inside the safe margin (text never touches the frame). lines = [str] or
    [(str, '#col', rel_size)]. border = ('#col', px) draws a frame inside the margin."""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
    fp = None
    for cand in (font, '/usr/share/fonts/truetype/dejavu/' + font):
        if os.path.exists(cand): fp = cand; break
    L = [(l, fg, 1.0) if isinstance(l, str) else l for l in lines]
    mx, my = int(W * margin), int(H * margin)
    if border: d.rectangle([mx // 2, my // 2, W - mx // 2, H - my // 2], outline=border[0], width=border[1])
    tot = sum(r for _, _, r in L); avail = H - 2 * my; y = my
    for text, col, r in L:
        lh = avail * r / tot; sz = int(lh * 0.8)
        while sz > 6:
            f = ImageFont.truetype(fp, sz) if fp else ImageFont.load_default()
            b = d.textbbox((0, 0), text, font=f)
            if b[2] - b[0] <= W - 2 * mx and b[3] - b[1] <= lh * 0.92: break
            sz -= 2
        b = d.textbbox((0, 0), text, font=f)
        d.text(((W - (b[2] - b[0])) / 2 - b[0], y + (lh - (b[3] - b[1])) / 2 - b[1]), text, font=f, fill=col); y += lh
    im.save(path); return path

# ------------------------------------------------------------------------------------------------------------- geometry
def _link(me, name, m, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc
    if m is not None: o.data.materials.append(m)
    return o

def _apply(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

def _smooth(o, angle=35):
    """Smooth only inside curves (face angle < angle), sharp at every hard corner."""
    me = o.data
    for p in me.polygons: p.use_smooth = True
    try:
        me.set_sharp_from_angle(angle=math.radians(angle))
    except Exception:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))

def _flat(o):
    for p in o.data.polygons: p.use_smooth = False

def uvbox(o, tile=TILE):
    """Box-projected UVs in world space: every face maps the two axes across its normal, 1 UV unit = `tile` units."""
    o.data.update(); M = o.matrix_world
    bm = bmesh.new(); bm.from_mesh(o.data); uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = (M.to_3x3() @ f.normal); a = max(range(3), key=lambda k: abs(n[k]))
        ax = [(1, 2), (0, 2), (0, 1)][a]; flip = n[a] < 0
        for l in f.loops:
            p = M @ l.vert.co; u, v = p[ax[0]] / tile, p[ax[1]] / tile
            if (a == 0 and flip) or (a == 1 and not flip): u = -u
            l[uv].uv = (u, v)
    bm.to_mesh(o.data); bm.free(); return o

def _textured(m): return m is not None and 'rmat' in m.keys()

def part(name, size, loc, m, bevel=0.0, rot=(0, 0, 0), segs=1, tile=TILE):
    """A Roblox Part (block). size = (x, y, z) full extents. bevel: a flat chamfer (1-2 segments), never a blob."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=min(bevel, min(size) * 0.45), segments=max(1, min(2, segs)), affect='EDGES', profile=0.5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = _link(me, name, m, loc); o.rotation_euler = rot; _apply(o); _flat(o)
    if _textured(m): uvbox(o, tile)
    return o

def wedge(name, size, loc, m, rot=(0, 0, 0), tile=TILE):
    """Roblox WedgePart: full height at the back (+Y), sloping down to the front edge (-Y) at the bottom."""
    x, y, z = [s / 2 for s in size]
    vs = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, y, z), (x, y, z)]
    fs = [(0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 5), (0, 4, 3), (2, 3, 4, 5)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
    o = _link(me, name, m, loc); o.rotation_euler = rot; _apply(o); _fixnormals(o); _flat(o)
    if _textured(m): uvbox(o, tile)
    return o

def _fixnormals(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()

def cyl(name, r, h, loc, m, verts=32, rot=(0, 0, 0), r2=None, tile=TILE):
    """Cylinder along Z (rot to turn it), >= 24 verts, smooth side, sharp caps. r2: a cone / frustum top radius."""
    verts = max(24, verts)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts, radius1=r, radius2=r if r2 is None else r2, depth=h)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = _link(me, name, m, loc); o.rotation_euler = rot; _apply(o); _smooth(o, 35)
    if _textured(m): uvbox(o, tile)
    return o

def ball(name, r, loc, m, segs=32, scale=(1, 1, 1)):
    """UV sphere, >= 24 segments (smooth). scale squashes it (a dome, a lens)."""
    segs = max(24, segs); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=max(12, segs // 2), radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = _link(me, name, m, loc); _smooth(o, 60); return o

def rbox(name, size, loc, m, r=None, rot=(0, 0, 0)):
    """Rounded box (bags, pillows, cushions): 4-segment round bevel, smooth inside the rounds, flat faces stay flat."""
    r = min(size) * 0.25 if r is None else min(r, min(size) * 0.48)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=r, segments=5, affect='EDGES', profile=0.5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = _link(me, name, m, loc); o.rotation_euler = rot; _apply(o); _smooth(o, 25); return o

def _catmull(pts, n=6):
    P = [Vector(p) for p in pts]
    if len(P) < 3: return P
    out = []
    for i in range(len(P) - 1):
        p0 = P[i - 1] if i > 0 else P[i] * 2 - P[i + 1]; p1, p2 = P[i], P[i + 1]
        p3 = P[i + 2] if i + 2 < len(P) else P[i + 1] * 2 - P[i]
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-1]); return out

def tube(name, pts, r, m, sides=16, caps=True, smooth=True, sub=6):
    """A real tube (hose, cable, stethoscope tubing): a Catmull-Rom path through pts, >= 16 sides, capped ends."""
    sides = max(16, sides); P = _catmull(pts, sub) if smooth else [Vector(p) for p in pts]
    T = [(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized() for i in range(len(P))]
    a = Vector((0, 0, 1)) if abs(T[0].z) < 0.9 else Vector((1, 0, 0))
    N = T[0].cross(a).normalized(); bm = bmesh.new(); rings = []
    for i, p in enumerate(P):
        if i: # parallel transport
            b = T[i - 1].cross(T[i])
            if b.length > 1e-6: N = Matrix.Rotation(T[i - 1].angle(T[i]), 3, b.normalized()) @ N
        Bn = T[i].cross(N).normalized()
        rings.append([bm.verts.new(p + (N * math.cos(2 * PI * k / sides) + Bn * math.sin(2 * PI * k / sides)) * r) for k in range(sides)])
    for ra, rb in zip(rings, rings[1:]):
        for k in range(sides): bm.faces.new((ra[k], ra[(k + 1) % sides], rb[(k + 1) % sides], rb[k]))
    if caps: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = _link(me, name, m); _smooth(o, 40); return o

def torus(name, R, r, loc, m, rot=(0, 0, 0), maj=32, mino=16):
    """A ring (tyre, hose loop): >= 24 x 16 segments."""
    bm = bmesh.new(); maj = max(24, maj); mino = max(16, mino); rings = []
    for i in range(maj):
        a = 2 * PI * i / maj; c = Vector((math.cos(a) * R, math.sin(a) * R, 0)); d = Vector((math.cos(a), math.sin(a), 0))
        rings.append([bm.verts.new(c + d * math.cos(2 * PI * k / mino) * r + Vector((0, 0, math.sin(2 * PI * k / mino) * r))) for k in range(mino)])
    for i in range(maj):
        A, Bq = rings[i], rings[(i + 1) % maj]
        for k in range(mino): bm.faces.new((A[k], Bq[k], Bq[(k + 1) % mino], A[(k + 1) % mino]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = _link(me, name, m, loc); o.rotation_euler = rot; _apply(o); _smooth(o, 40); return o

def prism(name, poly, depth, loc, m, rot=(0, 0, 0)):
    """An extruded flat polygon (x, z points in the XZ plane, extruded along Y by depth): a sign shape, a star, a petal."""
    bm = bmesh.new(); vs0 = [bm.verts.new((x, -depth / 2, z)) for x, z in poly]; vs1 = [bm.verts.new((x, depth / 2, z)) for x, z in poly]
    bm.faces.new(vs0); bm.faces.new(vs1[::-1])
    for i in range(len(poly)): j = (i + 1) % len(poly); bm.faces.new((vs0[i], vs1[i], vs1[j], vs0[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = _link(me, name, m, loc); o.rotation_euler = rot; _apply(o); _flat(o); return o

def decal(name, w, h, loc, m, normal='-Y'):
    """A flat label / painted line / sticker: one quad lifted 2 mm proud of the surface it sits on (loc = the surface point)."""
    ax = {'-Y': (Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0))), '+Y': (Vector((-1, 0, 0)), Vector((0, 0, 1)), Vector((0, 1, 0))),
          '+Z': (Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))), '-X': (Vector((0, -1, 0)), Vector((0, 0, 1)), Vector((-1, 0, 0))),
          '+X': (Vector((0, 1, 0)), Vector((0, 0, 1)), Vector((1, 0, 0)))}[normal]
    u, v, n = ax; c = Vector(loc) + n * EPS
    vs = [c - u * w / 2 - v * h / 2, c + u * w / 2 - v * h / 2, c + u * w / 2 + v * h / 2, c - u * w / 2 + v * h / 2]
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in vs], [], [(0, 1, 2, 3)]); me.update()
    uvl = me.uv_layers.new(); [setattr(uvl.data[i], 'uv', uvp) for i, uvp in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    o = _link(me, name, m); _flat(o); return o

# ------------------------------------------------------------------------------------------------------------- assembly
def bbox(o):
    o.data.update(); P = [o.matrix_world @ v.co for v in o.data.vertices]
    return Vector([min(p[k] for p in P) for k in range(3)]), Vector([max(p[k] for p in P) for k in range(3)])

def attach(a, b, gap=0.003):
    """Make part `a` overlap part `b` by EPS where their boxes touch (|gap| <= 3 mm): the face of `a` on that plane moves
    EPS into `b`, so the two never share a face plane (no z-fighting, no sliver of light)."""
    la, ha = bbox(a); lb, hb = bbox(b); moved = 0
    for k in range(3):
        for face, other, sgn in ((ha[k], lb[k], 1), (la[k], hb[k], -1)):
            if abs(face - other) <= gap:
                inv = a.matrix_world.inverted()
                for v in a.data.vertices:
                    w = a.matrix_world @ v.co
                    if abs(w[k] - face) < 1e-4: w[k] = other + sgn * EPS; v.co = inv @ w
                moved += 1
    a.data.update(); return moved

def on_ground(objs, z=0.0):
    """Lift a group so its lowest point sits 1 mm above z (a ground-resting part never shares the ground plane)."""
    objs = [o for o in objs if o.type == 'MESH']; lo = min(bbox(o)[0].z for o in objs); dz = z + 0.001 - lo
    for o in objs: o.location.z += dz
    return dz

def empty(name, loc=(0, 0, 0), parent=None, rot=(0, 0, 0), size=0.1):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); e.location = loc; e.rotation_euler = rot
    e.empty_display_size = size
    if parent: e.parent = parent; e.matrix_parent_inverse = parent.matrix_world.inverted()
    return e

def grip(loc, rot=(0, 0, 0)):
    """The 'Grip' empty of a hand prop (FIX_PLAN interface 1): where the fist closes. Unrotated, its three.js +Y points up
    (Blender +Z: along the forearm when the arm hangs) and its +Z points to the front (Blender -Y: out of the knuckles)."""
    return empty('Grip', loc, rot=rot, size=0.05)

def group(name, objs, parent=None, loc=(0, 0, 0)):
    """Join mesh parts into one object (materials kept) under an empty pivot `name` (an animatable node)."""
    piv = empty(name, loc, parent)
    ms = [o for o in objs if o is not None and o.type == 'MESH']
    if ms:
        bpy.ops.object.select_all(action='DESELECT')
        for o in ms: o.select_set(True)
        bpy.context.view_layer.objects.active = ms[0]
        if len(ms) > 1: bpy.ops.object.join()
        j = bpy.context.view_layer.objects.active; j.name = name + '_mesh'
        mw = j.matrix_world.copy(); j.parent = piv; j.matrix_world = mw
    return piv

def join(name, objs):
    """Join mesh parts into one mesh object named `name` (no pivot)."""
    ms = [o for o in objs if o is not None and o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    j = bpy.context.view_layer.objects.active; j.name = name; return j

def beam(name, r0, r1, length, loc, m, rot=(0, 0, 0)):
    """A light-beam cone named Beam* (alpha + emissive, no shadow, excluded from the size check)."""
    assert name.startswith('Beam'), 'beams are named Beam*'
    return cyl(name, r0, length, loc, m, verts=32, rot=rot, r2=r1)

def glow(name, size, loc, m, shape='box', rot=(0, 0, 0)):
    """An emissive light part named Glow* (bulb, lamp face, screen)."""
    assert name.startswith('Glow'), 'glow parts are named Glow*'
    if shape == 'box': return part(name, size, loc, m, rot=rot)
    if shape == 'cyl': return cyl(name, size[0], size[1], loc, m, rot=rot)
    return ball(name, size[0], loc, m)

def scale_check(expect=None):
    """Print the model size in studs and avatar heights (Beam* / Glow* excluded); assert it is inside `expect`
    ({'h': (lo, hi), 'w':..., 'd':..., 'max':...} in avatar heights, three.js axes: w = X, h = Y (Blender Z), d = Z)."""
    ms = [o for o in bpy.data.objects if o.type == 'MESH' and not any(n.startswith(('Beam', 'Glow')) for n in _chain(o))]
    lo = Vector([min(bbox(o)[0][k] for o in ms) for k in range(3)]); hi = Vector([max(bbox(o)[1][k] for o in ms) for k in range(3)])
    s = hi - lo; w, h, d = s.x, s.z, s.y
    print(f'size {w:.3f} x {h:.3f} x {d:.3f} u = {w / STUD:.1f} x {h / STUD:.1f} x {d / STUD:.1f} studs = h {h / AV["H"]:.2f} H')
    if expect:
        val = dict(w=w, h=h, d=d, max=max(w, h, d))
        for k, (a, b) in expect.items():
            x = val[k] / AV['H']; assert a <= x <= b, f'scale_check: {k} = {x:.2f} H not in {a}..{b}'
    return w, h, d

def _chain(o):
    out = []
    while o: out.append(o.name); o = o.parent
    return out

def export(name, expect=None, force=False, hand=False):
    """Export assets/<name>.glb through the QA gate: the GLB is written to build/kit_v3/ first, src/model_qa_geo.py --gate
    checks it, and only a PASS is copied into assets/ (with assets/<name>.qa.json). force=True copies a FAIL (debug only)."""
    stage = os.path.join(STAGE, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=stage, export_format='GLB', export_apply=True, export_yup=True)
    cmd = [sys.executable if os.path.basename(sys.executable).startswith('python') else 'python3', '-I',
           os.path.join(ROOT, 'src', 'model_qa_geo.py'), stage, '--gate', '--json', os.path.join(STAGE, name + '.qa.json'), '--name', name]
    if expect: cmd += ['--expect', ','.join(f'{k}={a}:{b}' for k, (a, b) in expect.items())]
    if hand: cmd += ['--hand']
    r = subprocess.run(cmd, capture_output=True, text=True); print(r.stdout.rstrip())
    if r.returncode not in (0, 1): print(r.stderr); raise SystemExit('gate crashed')
    ok = r.returncode == 0
    if ok or force:
        dst = os.path.join(ASSETS, name + '.glb'); shutil.copyfile(stage, dst)
        qa = json.load(open(os.path.join(STAGE, name + '.qa.json')))
        json.dump(dict(asset=name, verdict=qa['verdict'], gate=True, sha1=hashlib.sha1(open(dst, 'rb').read()).hexdigest(),
                       fails=[i['kind'] for i in qa['issues'] if i['sev'] == 'FAIL'], stats=qa['stats']), open(os.path.join(ASSETS, name + '.qa.json'), 'w'), indent=1)
        print(('exported ' if ok else 'FORCED (FAIL) ') + dst)
    else:
        print(f'REFUSED: {name} FAILs the gate; nothing written to assets/ (staged at {stage})')
    return ok
