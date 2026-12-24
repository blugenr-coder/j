# #14 "Never Climb the Mountain": THE VILLAGE DRESSING kit (the village part, docs/audit14/REDO_PLAN.md V11 + the bakery / porch
# notes). Lake / #12 kit style (kit.py box(bevel), kit_festival wood / painted textures): bevelled Roblox blocks, two or three
# tones per object, lit glass = material 'LampGlass', a shop interior that glows at night = material 'Window'.
# Conventions: Blender Z-up, 1 unit = 1 scene unit (an R6 adult ~2.1-2.4 tall), FRONT faces -Y (+Z in three.js), origin = ground
# (or back-wall) centre. BREAD: every loaf is a sculpted, subdivided mesh (no primitives): the crust is a per-vertex colour (dark
# base, golden flanks, a deeper-baked top, pale scored "ears" in the slashes, flour dusting), exported as COLOR_0.
# Exports into assets/:
#   t14_town_breadbay     the bakery's window display: a bay 2.05 wide x 0.42 deep x 1.75 tall that sits ON the shop window
#                         (origin = the back-bottom centre against the wall; front = -Y). Three tiers of loaves (boules, batards,
#                         baguettes in a basket, rolls, a braided loaf, croissants), price cards, a FRESH BREAD board; the back
#                         panel is material 'Window' (it glows like a lit shop at night)
#   t14_town_chalkboard   a sidewalk A-frame chalkboard (0.7 x 1.15): FRESH BREAD / sourdough, rye, rolls + a chalk loaf
#   t14_town_breadstall   a market stall 2.2 wide: a striped blue canopy on 4 posts, a BREAD board, a checked table skirt, baskets
#                         of loaves, crates + flour sacks beside it (counter faces -Y)
#   t14_town_rocker       a porch rocking chair (seat 0.92, R6 sitting height) with a plaid cushion and a knitted throw
#   t14_town_pots         a cluster of three terracotta pots (geraniums, lavender, a box-ball topiary) on saucers
#   t14_town_pot          one terracotta pot of red geraniums
#   t14_town_lantern      a small round porch side-table with a hurricane lantern on it (the glass = 'LampGlass')
#   t14_town_handlantern  a carried lantern: origin = the top of the bail handle (it hangs below, 0 .. -0.55)
#   t14_town_signpost     a wooden finger-post: BAKERY / TOWN SQUARE / MOUNTAIN (NO ENTRY), on a stone footing
#   t14_town_flowerbed    a raised plank bed 2.4 x 0.8 of mixed flowers (tulips, daisies, leaves) for the front gardens
# Run:  cd /home/user/j/shorts/s14 && python3 src/models/t14_town_props.py [name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_festival import *
from kit_festival import _one_uv          # kit + kit_street helpers, wood(), imat(), tex_stripes, tex_check, cloth, sag_pts, done
import numpy as np
from mathutils import Vector

R = np.random.default_rng(14)
PI = math.pi
OUTD = os.path.join(ROOT, 'assets')

def lin(c): return tuple((x ** 2.2) for x in c)          # sRGB-ish -> linear (vertex colours are stored linear)

# every flat colour below is written in sRGB (as it reads on screen); Blender / glTF factors are linear
_pmat = pmat
def pmat(name, rgb, rough=0.55, metal=0.0): return _pmat(name, lin(rgb), rough, metal)
# textured boxes get planar UVs (the cube primitive's cross layout put a quarter of the texture on each face)
_box = box
def box(name, size, loc, m, bevel=0.06, segs=3, parent=None, uvs=1.0):
    o = _box(name, size, loc, m, bevel, segs, parent)
    if m and m.use_nodes and any(n.type == 'TEX_IMAGE' for n in m.node_tree.nodes): uvbox(o, uvs)
    return o

def export_vc(name):
    """export with the active colour attribute (the loaves' crust colours) as COLOR_0"""
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUTD, name + '.glb'), export_format='GLB', export_apply=True, export_vertex_color='ACTIVE')
    print('exported', name, tris())

def add_col(o, fn=None):
    """give a mesh the 'Col' point colour attribute: fn(vertex co local, normal) -> rgb (linear); default white"""
    me = o.data
    a = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices:
        c = fn(v.co, v.normal) if fn else (1, 1, 1)
        a.data[v.index].color = (c[0], c[1], c[2], 1.0)
    me.color_attributes.active_color = a
    return o

def crust_mat():
    m = bpy.data.materials.get('Crust')
    if m: return m
    m = pmat('Crust', (1, 1, 1), 0.62)
    nt = m.node_tree; ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m

# ====================================================================== the loaves
def _sphere(name, seg=40, rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1.0, location=(0, 0, 0))
    o = bpy.context.object; o.name = name; return o

def _segdist(px, py, a, b):
    ax, ay = a; bx_, by = b; dx, dy = bx_ - ax, by - ay; L2 = dx * dx + dy * dy
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / L2)); qx, qy = ax + t * dx, ay + t * dy
    return math.hypot(px - qx, py - qy), (px - qx) * (-dy) + (py - qy) * dx

TONES = {   # (base, flank, top) crust tones, sRGB
    'sour': ((0.3, 0.16, 0.07), (0.7, 0.42, 0.17), (0.46, 0.23, 0.08)),
    'rye': ((0.2, 0.11, 0.06), (0.4, 0.23, 0.12), (0.3, 0.16, 0.08)),
    'white': ((0.42, 0.24, 0.1), (0.85, 0.58, 0.27), (0.66, 0.38, 0.13)),
    'glaze': ((0.3, 0.14, 0.05), (0.62, 0.32, 0.09), (0.5, 0.22, 0.05)),
}

def loaf(name, kind, loc, rz=0.0, s=1.0, tone='sour', seed=1, flour=0.0, tilt=0.0):
    """kind: boule | batard | baguette | roll. Size s = the loaf's half length in scene units (boule radius)."""
    rr = np.random.default_rng(seed); o = _sphere(name)
    base, flank, top = (np.array(lin(c)) for c in TONES[tone])
    if kind == 'boule': sx, sy, zt, zb, slashes, w = 1.0, 1.0, 0.6, 0.16, [((-0.55, -0.15), (0.55, -0.15)), ((-0.15, -0.55), (-0.15, 0.55)), ((-0.45, 0.32), (0.45, 0.32))][: 2 + int(rr.random() < 0.5)], 0.09
    elif kind == 'batard': sx, sy, zt, zb, slashes, w = 1.0, 0.6, 0.38, 0.1, [((-0.75, 0.05), (0.72, -0.08))], 0.07
    elif kind == 'baguette': sx, sy, zt, zb, slashes, w = 1.0, 0.13, 0.11, 0.035, [((-0.78 + k * 0.33, -0.05), (-0.56 + k * 0.33, 0.06)) for k in range(5)], 0.045
    else: sx, sy, zt, zb, slashes, w = 1.0, 1.0, 0.62, 0.2, [((-0.5, 0), (0.5, 0)), ((0, -0.5), (0, 0.5))], 0.1
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bm.normal_update()
    marks = {}
    jit = rr.uniform(-1, 1, 8)
    for v in bm.verts:
        x, y, z = v.co
        a = math.atan2(y, x); bump = 1 + 0.035 * (math.sin(3 * a + jit[0] * 3) + 0.6 * math.sin(5 * a + jit[1] * 3))
        # cross-section: the bottom sits flat, the shoulders round, the top domes (baguettes: pinched pointy ends)
        zz = z * (zt if z > 0 else zb)
        if kind == 'baguette': pinch = 1 - 0.35 * abs(x) ** 5; yy = y * sy * pinch; zz *= pinch
        else: yy = y * sy
        xx = x * sx * bump; yy *= bump
        # the scoring (on the upper skin): a groove with a raised ear on one side
        g = 0.0; ear = 0.0
        if z > 0.15:
            for (A, B) in slashes:
                d, side = _segdist(x, y * (1 if kind != 'baguette' else 1), A, B)
                if d < w: g = max(g, 1 - (d / w) ** 2)
                elif d < w * 2.2 and side > 0: ear = max(ear, 1 - (d - w) / (w * 1.2))
        k = 1 - 0.16 * g + 0.04 * ear
        v.co = Vector((xx * k, yy * k, zz * k + zb * 0.0))
        marks[v.index] = (z, g, ear, x, y)
    bm.to_mesh(o.data); bm.free()
    for v in o.data.vertices: v.co *= s
    def col(co, n):
        z, g, ear, x, y = marks[col.i]; col.i += 1
        t = max(0.0, min(1.0, (z + 0.2) / 1.2))
        c = base * (1 - min(1, t * 2.2)) + flank * min(1, t * 2.2) if t < 0.45 else flank * (1 - (t - 0.45) / 0.55) + top * ((t - 0.45) / 0.55)
        c = c * (0.93 + 0.14 * rr.random())
        if g > 0: c = c * (1 - g) + np.array(lin((0.95, 0.84, 0.6))) * g      # the pale opened crumb in the slash
        if ear > 0.3: c = c * 0.78                                             # the dark baked ear lip
        if flour > 0 and z > 0.35 and rr.random() < flour * (0.4 + 0.6 * z): c = c * 0.35 + np.array(lin((0.95, 0.93, 0.88))) * 0.65
        return c
    col.i = 0
    add_col(o, col); o.data.materials.append(crust_mat())
    bpy.ops.object.shade_smooth()
    o.rotation_euler = (tilt, 0, rz); o.location = loc
    return o

def braid(name, loc, rz=0.0, s=0.34, seed=3):
    """a braided (plaited) loaf: two interleaved rows of tilted, glossy strands, sesame on top"""
    rr = np.random.default_rng(seed); parts = []
    n = 7
    for k in range(n):
        f = (k + 0.5) / n - 0.5; side = 1 if k % 2 else -1; r = (0.36 - 0.2 * abs(f) ** 1.6) * s
        o = _sphere(f'{name}_s{k}', 24, 12)
        for v in o.data.vertices:
            x, y, z = v.co; v.co = Vector((x * r * 1.25, y * r * 0.78, (z * (0.85 if z > 0 else 0.3)) * r))
        o.location = (loc[0] + f * s * 2.1, loc[1] + side * 0.11 * s, loc[2] + 0.02); o.rotation_euler = (0, 0, side * 0.75)
        base, flank, top = (np.array(lin(c)) for c in TONES['glaze'])
        def col(co, nn, r=r):
            t = max(0.0, min(1.0, (co.z / r + 0.3) / 1.2)); c = flank * (1 - t) + top * t
            if co.z < -0.1 * r: c = base
            if co.z > 0.5 * r and rr.random() < 0.05: c = np.array(lin((0.96, 0.9, 0.72)))      # sesame
            return c * (0.94 + 0.1 * rr.random())
        add_col(o, col); o.data.materials.append(crust_mat()); bpy.ops.object.shade_smooth(); parts.append(o)
    return parts

def croissant(name, loc, rz=0.0, s=0.16, seed=5):
    """a croissant: 7 rolled segments on a crescent, fattest in the middle, a darker ridge at every turn"""
    parts = []; n = 7
    for k in range(n):
        f = (k + 0.5) / n; a = (f - 0.5) * 2.3; r = s * (0.33 + 0.67 * math.sin(PI * f) ** 0.8)
        o = _sphere(f'{name}_c{k}', 20, 10)
        for v in o.data.vertices:
            x, y, z = v.co; v.co = Vector((x * r * 0.75, y * r, (z * (0.8 if z > 0 else 0.35)) * r))
        cx, cy = math.sin(a) * s * 1.6, -math.cos(a) * s * 1.6 + s * 1.2
        ca, sa = math.cos(rz), math.sin(rz)
        o.location = (loc[0] + cx * ca - cy * sa, loc[1] + cx * sa + cy * ca, loc[2] + r * 0.3); o.rotation_euler = (0, 0, a + rz)
        base, flank, top = (np.array(lin(c)) for c in TONES['glaze'])
        def col(co, nn, r=r):
            t = max(0.0, min(1.0, (co.z / r + 0.3) / 1.1)); c = flank * (1 - t) + top * t
            edge = abs(co.x) / (r * 0.75); c = c * (1 - 0.35 * max(0, edge - 0.75) / 0.25)
            return c
        add_col(o, col); o.data.materials.append(crust_mat()); bpy.ops.object.shade_smooth(); parts.append(o)
    return parts

def basket(name, loc, r=0.3, h=0.22, oval=1.0, M=None):
    """a wicker basket (woven texture lathe + a rolled rim) with a checked cloth liner folded over the rim"""
    o = lth(f'{name}_b', [(0.0, 0.0), (r * 0.82, 0.0), (r * 0.9, 0.02), (r, h), (r * 0.94, h), (r * 0.82, 0.04), (0.0, 0.04)], M['wicker'], 28, loc)
    cyl_uv(o, 6, 3); o.scale = (oval, 1, 1)
    t = torus(f'{name}_rim', r, 0.028, (loc[0], loc[1], loc[2] + h), M['wickerD'], maj=28, mino=6); t.scale = (oval, 1, 1)
    c = cyl(f'{name}_cloth', r * 0.96, 0.02, (loc[0], loc[1], loc[2] + h * 0.55), M['check'], verts=24); c.scale = (oval, 1, 1)
    for k in range(4):            # cloth corners over the rim
        a = PI / 4 + k * PI / 2
        f = box(f'{name}_cf{k}', (0.16, 0.1, 0.012), (loc[0] + math.cos(a) * r * oval * 1.01, loc[1] + math.sin(a) * r * 1.01, loc[2] + h - 0.03), M['check'], bevel=0.004, segs=1)
        f.rotation_euler = (0.0, -1.2, a)
    return o

def bread_mats():
    M = {}
    M['wicker'] = imat('Wicker', 'wicker', lambda: tex_weave(), 0.9)
    M['wickerD'] = pmat('WickerRim', (0.42, 0.27, 0.12), 0.9)
    M['check'] = imat('CheckCloth', 'check_rw', lambda: tex_check(256, 8, (0.74, 0.12, 0.1), (0.96, 0.94, 0.88), 3), 0.95)
    M['paper'] = pmat('Paper', (0.88, 0.84, 0.76), 0.9)
    return M

def tex_weave(size=256, seed=7):
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:size, 0:size] / size
    n = 16; a = np.sin(xx * n * 2 * PI) * 0.5 + 0.5; b = np.sin(yy * n * 2 * PI) * 0.5 + 0.5
    over = ((np.floor(xx * n) + np.floor(yy * n)) % 2).astype(float)
    t = 0.62 + 0.3 * (over * a + (1 - over) * b) + 0.06 * r.normal(0, 1, (size, size))
    base = np.array([0.72, 0.52, 0.28])
    return np.clip(base[None, None, :] * t[..., None], 0, 1)

def tex_text_board(lines, W=512, H=128, bg=(0.33, 0.2, 0.11), fg=(0.98, 0.9, 0.66), border=(0.86, 0.68, 0.36), font=F_SLAB):
    im = Image.new('RGB', (W, H), tuple(int(c * 255) for c in bg)); d = ImageDraw.Draw(im)
    d.rectangle([5, 5, W - 6, H - 6], outline=tuple(int(c * 255) for c in border), width=5)
    n = len(lines)
    for i, (txt, sc) in enumerate(lines):
        draw_center(d, txt, font, W / 2, H * (i + 0.5) / n, W * 0.88, H / n * sc, tuple(int(c * 255) for c in fg))
    return np.asarray(im).astype(np.float32) / 255

# ====================================================================== 1 the bakery window display (bay)
def build_breadbay():
    reset(); M = bread_mats()
    WD = wood('BayWood', (0.46, 0.27, 0.13), 21, 1); WDV = wood('BayPost', (0.40, 0.23, 0.11), 22, 1, vertical=True)
    CREAM = pmat('BayTrim', (0.93, 0.87, 0.72), 0.7)
    BACK = pmat('Window', (0.62, 0.44, 0.28), 0.8)                      # glows warm at night (engine 'Window' material)
    GLASS = pmat('Glass', (0.8, 0.88, 0.92), 0.05)
    b = GLASS.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = 0.14
    try: GLASS.surface_render_method = 'BLENDED'
    except Exception: GLASS.blend_method = 'BLEND'
    SIGN = imat('BaySign', 'baysign', lambda: tex_text_board([('FRESH  BREAD', 1.0)], 512, 96), 0.7)
    W, D, Hh = 2.05, 0.42, 1.75
    box('sill', (W + 0.16, D + 0.1, 0.1), (0, -(D + 0.1) / 2, 0.05), WD, bevel=0.025)
    box('sillLip', (W + 0.2, 0.06, 0.06), (0, -D - 0.08, 0.1), CREAM, bevel=0.02)
    for k in range(3):    # brackets under the sill
        x = (k - 1) * (W / 2 - 0.15); o = box(f'brk{k}', (0.07, 0.3, 0.26), (x, -0.16, -0.12), WD, bevel=0.02)
    box('back', (W, 0.02, Hh - 0.12), (0, -0.012, Hh / 2), BACK, bevel=0.0)
    for s in (-1, 1):
        box(f'side{s}', (0.07, D, Hh), (s * (W / 2 + 0.01), -D / 2, Hh / 2), WDV, bevel=0.02)
        box(f'post{s}', (0.1, 0.1, Hh + 0.04), (s * (W / 2 + 0.02), -D - 0.01, Hh / 2), WDV, bevel=0.025)
        box(f'sideglass{s}', (0.01, D - 0.1, Hh - 0.2), (s * (W / 2 + 0.05), -D / 2, Hh / 2), GLASS, bevel=0)
    box('cornice', (W + 0.24, D + 0.18, 0.12), (0, -(D + 0.18) / 2, Hh + 0.04), WD, bevel=0.03)
    box('cornice2', (W + 0.3, D + 0.24, 0.05), (0, -(D + 0.24) / 2, Hh + 0.12), CREAM, bevel=0.015)
    box('signboard', (W - 0.1, 0.05, 0.3), (0, -D - 0.07, Hh - 0.2), CREAM, bevel=0.015)
    sg = decal('signface', rect(W - 0.2, 0.24), SIGN, (0, -D - 0.1, Hh - 0.2))
    box('front', (W, 0.012, Hh - 0.48), (0, -D + 0.01, (Hh - 0.38) / 2 + 0.05), GLASS, bevel=0)
    box('mullion', (0.05, 0.05, Hh - 0.42), (0, -D, (Hh - 0.4) / 2 + 0.04), WDV, bevel=0.012)
    box('rail', (W, 0.05, 0.05), (0, -D, Hh - 0.38), WDV, bevel=0.012)
    shelves = [0.1, 0.6, 1.1]
    for i, z in enumerate(shelves[1:]):
        box(f'shelf{i}', (W - 0.06, D - 0.08, 0.04), (0, -D / 2 + 0.02, z - 0.02), WD, bevel=0.012)
        box(f'shelfLip{i}', (W - 0.06, 0.025, 0.06), (0, -D + 0.05, z + 0.01), CREAM, bevel=0.01)
    for i, z in enumerate(shelves):   # paper doilies
        for k in range(3): cyl(f'doily{i}{k}', 0.11, 0.004, ((k - 1) * 0.62, -D / 2 + 0.02, z + 0.004), M['paper'], verts=18)
    frame = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    # tier 1 (bottom): two floury sourdough boules, a white batard, a basket of rolls
    L = []
    L.append(loaf('b1', 'boule', (-0.78, -0.21, shelves[0] + 0.02), 0.3, 0.19, 'sour', 11, flour=0.5))
    L.append(loaf('b2', 'boule', (-0.37, -0.23, shelves[0] + 0.02), 1.2, 0.16, 'rye', 12, flour=0.25))
    L.append(loaf('b3', 'batard', (0.1, -0.22, shelves[0] + 0.02), 0.2, 0.25, 'white', 13, flour=0.1))
    basket('bk1', (0.68, -0.21, shelves[0]), 0.19, 0.1, 1.3, M)
    for k, (x, y) in enumerate([(-0.09, -0.06), (0.09, -0.06), (0.0, 0.07), (-0.13, 0.07), (0.14, 0.06), (0.0, -0.01)]):
        L.append(loaf(f'r{k}', 'roll', (0.68 + x * 1.2, -0.21 + y, shelves[0] + 0.11 + (0.05 if k == 5 else 0)), k, 0.08, 'white', 30 + k))
    # tier 2: baguettes standing in a tall basket (left), two batards, a boule
    basket('bk2', (-0.75, -0.2, shelves[1]), 0.15, 0.2, 1.0, M)
    for k in range(6):
        o = loaf(f'g{k}', 'baguette', (-0.75 + (k % 3 - 1) * 0.06, -0.2 + (k // 3) * 0.07 - 0.035, shelves[1] + 0.4), 0.4 * k, 0.4, 'white', 40 + k)
        o.rotation_euler = (0.12 * (k % 2 * 2 - 1), PI / 2 - 0.12 + 0.05 * k, 0.6 * k); L.append(o)
    L.append(loaf('t1', 'batard', (-0.24, -0.22, shelves[1] + 0.02), -0.25, 0.24, 'sour', 50, flour=0.4))
    L.append(loaf('t2', 'batard', (0.26, -0.2, shelves[1] + 0.02), 0.3, 0.22, 'rye', 51, flour=0.15))
    L.append(loaf('t3', 'boule', (0.74, -0.22, shelves[1] + 0.02), 0.6, 0.17, 'white', 52, flour=0.25))
    # tier 3 (top): a braided loaf on a board, croissants on a tray, a small boule
    box('board', (0.74, 0.3, 0.03), (-0.5, -0.2, shelves[2] + 0.015), WD, bevel=0.01)
    L += braid('br', (-0.5, -0.2, shelves[2] + 0.03), 0.0, 0.34, 60)
    box('tray', (0.62, 0.3, 0.025), (0.24, -0.2, shelves[2] + 0.013), pmat('TrayTin', (0.62, 0.6, 0.58), 0.4, 0.6), bevel=0.008)
    for k, (x, y, a) in enumerate([(-0.17, -0.07, 0.3), (0.0, 0.06, -0.2), (0.17, -0.06, 0.1), (0.06, -0.1, 0.6), (-0.1, 0.08, 1.2)]):
        L += croissant(f'cr{k}', (0.24 + x, -0.2 + y, shelves[2] + 0.03), a, 0.1, 70 + k)
    L.append(loaf('t4', 'boule', (0.78, -0.24, shelves[2] + 0.02), 0.1, 0.14, 'sour', 80, flour=0.6))
    # price cards (paper tents)
    for k, (x, z) in enumerate([(-0.58, shelves[0]), (0.45, shelves[1])]):
        c = box(f'card{k}', (0.09, 0.008, 0.055), (x, -D + 0.07, z + 0.04), M['paper'], bevel=0.002, segs=1); c.rotation_euler.x = -0.3
    # join: the frame (no colour attribute) and the loaves (crust colours) as two meshes
    loaves = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.data.color_attributes.get('Col')]
    rest = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o not in loaves]
    join_list('BayFrame', rest); join_list('Loaves', loaves)
    _one_uv(); export_vc('t14_town_breadbay')

# ====================================================================== 2 the sidewalk chalkboard
def tex_chalk(W=512, H=768, seed=4):
    r = np.random.default_rng(seed)
    a = np.ones((H, W, 3)) * np.array([0.11, 0.14, 0.13]); a = a + 0.05 * np.tile(fbm(W, seed, (4, 8, 16)), (2, 1))[:H, :W, None]
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for k in range(18):   # old smudges
        x, y = r.integers(0, W), r.integers(0, H); d.ellipse([x - 60, y - 20, x + 60, y + 20], fill=(40, 46, 44))
    draw_center(d, 'FRESH', F_SANS, W / 2, H * 0.12, W * 0.8, H * 0.12, (246, 240, 226))
    draw_center(d, 'BREAD', F_SANS, W / 2, H * 0.25, W * 0.8, H * 0.12, (246, 214, 120))
    # a chalk loaf drawing (a boule with three slashes)
    cx, cy = W / 2, H * 0.47
    d.ellipse([cx - 120, cy - 70, cx + 120, cy + 60], outline=(240, 200, 140), width=9)
    for k in range(3): d.line([cx - 70 + k * 55, cy - 40, cx - 40 + k * 55, cy + 20], fill=(250, 236, 200), width=8)
    d.line([cx - 150, cy + 70, cx + 150, cy + 70], fill=(220, 220, 210), width=5)
    for i, (t, c) in enumerate([('sourdough', (236, 236, 228)), ('rye  ·  rolls', (180, 220, 240)), ('croissants', (250, 190, 190))]):
        draw_center(d, t, F_SERIF, W / 2, H * (0.66 + i * 0.09), W * 0.78, H * 0.07, c)
    draw_center(d, 'every morning!', F_SERIF, W / 2, H * 0.93, W * 0.7, H * 0.06, (246, 214, 120))
    im = im.filter(ImageFilter.GaussianBlur(0.8))
    b = np.asarray(im).astype(np.float32) / 255; b += r.normal(0, 0.025, b.shape)
    return np.clip(b, 0, 1)

def build_chalkboard():
    reset(); WD = wood('ChalkFrame', (0.5, 0.31, 0.15), 31, 1, vertical=True)
    CH = imat('Chalk', 'chalk', lambda: tex_chalk(), 0.95); BK = pmat('ChalkBack', (0.12, 0.14, 0.13), 0.95); HIN = pmat('Iron', (0.15, 0.15, 0.16), 0.5, 0.6)
    Wb, Hb, a = 0.72, 1.2, 0.2
    for s in (-1, 1):        # front (-Y, the chalk face) and back legs, leaning together at the top
        g = []
        for x in (-Wb / 2, Wb / 2): g.append(box(f'leg{s}{x}', (0.07, 0.06, Hb), (x, 0, Hb / 2), WD, bevel=0.015))
        g.append(box(f'top{s}', (Wb + 0.07, 0.06, 0.08), (0, 0, Hb - 0.04), WD, bevel=0.015))
        g.append(box(f'bot{s}', (Wb + 0.07, 0.06, 0.08), (0, 0, 0.22), WD, bevel=0.015))
        pn = box(f'panel{s}', (Wb - 0.02, 0.02, Hb - 0.36), (0, 0, (Hb + 0.26) / 2), BK, bevel=0.004, segs=1); g.append(pn)
        if s < 0: g.append(decal('face', rect(Wb - 0.04, Hb - 0.38), CH, (0, -0.012, (Hb + 0.26) / 2)))
        for o in g:
            o.location.y += s * 0.0; pv = Vector((0, 0, Hb))
            o.rotation_euler.x = s * a
            # rotate about the top hinge line: shift so the top stays at (0, 0, Hb)
            off = o.location - pv; off.rotate(Euler((s * a, 0, 0))); o.location = pv + off
    for x in (-0.28, 0.28): rod(f'hinge{x}', (x, -0.03, Hb - 0.02), (x, 0.03, Hb - 0.02), 0.02, HIN, 8)
    rod('chain', (0, -0.19, 0.42), (0, 0.19, 0.42), 0.008, HIN, 4)
    box('ledge', (Wb - 0.06, 0.07, 0.03), (0, -0.21, 0.33), WD, bevel=0.01)
    for k, c in enumerate([(0.95, 0.95, 0.92), (0.95, 0.75, 0.3), (0.6, 0.8, 0.95)]):
        o = rod(f'stick{k}', (-0.2 + k * 0.1, -0.215, 0.36), (-0.12 + k * 0.1, -0.22, 0.36), 0.012, pmat(f'ChalkStick{k}', c, 0.9), 6)
    join_all('Chalkboard'); done('t14_town_chalkboard')

# ====================================================================== 3 the bread market stall
def build_breadstall():
    reset(); M = bread_mats()
    WD = wood('BStallWood', (0.52, 0.33, 0.18), 41, 4); WDV = wood('BStallPost', (0.36, 0.22, 0.12), 42, 1, vertical=True)
    AWN = imat('BStallCanvas', 'stripe_blue', lambda: tex_stripes(128, (0.2, 0.42, 0.68), (0.95, 0.93, 0.86), 4, 9), 0.9)
    AWE = pmat('BStallValance', (0.2, 0.4, 0.66), 0.9)
    SIGN = imat('BStallSign', 'bstallsign', lambda: tex_text_board([('BREAD', 1.0)], 512, 128, (0.92, 0.86, 0.7), (0.55, 0.22, 0.1), (0.36, 0.22, 0.12)), 0.7)
    W, Dp, Ht = 2.2, 0.9, 0.92
    box('top', (W, Dp, 0.08), (0, 0, Ht), WD, bevel=0.025)
    for sx in (-1, 1):
        for sy in (-1, 1): box(f'leg{sx}{sy}', (0.1, 0.1, Ht), (sx * (W / 2 - 0.1), sy * (Dp / 2 - 0.1), Ht / 2), WDV, bevel=0.02)
    sk = box('skirt', (W - 0.04, 0.02, 0.5), (0, -Dp / 2 - 0.02, Ht - 0.28), M['check'], bevel=0.004, segs=1, uvs=1.6)
    box('shelfLow', (W - 0.2, Dp - 0.2, 0.05), (0, 0, 0.25), WD, bevel=0.015)
    # posts + the canopy (sloping down to the front) + a scalloped valance
    for sx in (-1, 1):
        box(f'pf{sx}', (0.09, 0.09, 2.3), (sx * (W / 2 + 0.02), -Dp / 2 - 0.05, 1.15), WDV, bevel=0.02)
        box(f'pb{sx}', (0.09, 0.09, 2.6), (sx * (W / 2 + 0.02), Dp / 2 + 0.05, 1.3), WDV, bevel=0.02)
    cv = box('canopy', (W + 0.5, Dp + 0.7, 0.04), (0, -0.05, 2.45), AWN, bevel=0.01, segs=1); cv.rotation_euler.x = -0.3
    for i in range(10):
        x = -(W + 0.5) / 2 + (i + 0.5) * (W + 0.5) / 10
        pts = [(-0.135, 0.0), (0.135, 0.0)] + [(0.135 * math.cos(PI * k / 10), -0.16 * math.sin(PI * k / 10)) for k in range(1, 10)]
        o = prism(f'sc{i}', pts, 0.02, AWE if i % 2 == 0 else pmat('BStallValW', (0.95, 0.93, 0.86), 0.9), (x, -Dp / 2 - 0.36, 2.29))
    box('signb', (1.2, 0.06, 0.34), (0, -Dp / 2 - 0.08, 2.05), WD, bevel=0.02)
    decal('signf', rect(1.12, 0.28), SIGN, (0, -Dp / 2 - 0.115, 2.05))
    rod('rope1', (-0.5, -Dp / 2 - 0.08, 2.22), (-0.5, -Dp / 2 - 0.08, 2.4), 0.012, pmat('Rope', (0.66, 0.55, 0.36), 0.95), 4)
    rod('rope2', (0.5, -Dp / 2 - 0.08, 2.22), (0.5, -Dp / 2 - 0.08, 2.4), 0.012, pmat('Rope', (0.66, 0.55, 0.36), 0.95), 4)
    # baskets of loaves on the table, a cutting board with a sliced loaf, crates + flour sacks at the side
    L = []
    basket('k1', (-0.72, -0.05, Ht + 0.04), 0.28, 0.16, 1.3, M)
    for k, (x, y) in enumerate([(-0.15, -0.08), (0.12, -0.06), (0.0, 0.1)]): L.append(loaf(f'a{k}', 'boule', (-0.72 + x * 1.4, -0.05 + y, Ht + 0.12), k, 0.13, ['sour', 'rye', 'sour'][k], 100 + k, flour=0.4))
    basket('k2', (0.05, 0.12, Ht + 0.04), 0.2, 0.3, 1.0, M)
    for k in range(5):
        o = loaf(f'g{k}', 'baguette', (0.05 + (k - 2) * 0.05, 0.12 + (k % 2) * 0.06 - 0.03, Ht + 0.42), 0, 0.36, 'white', 110 + k); o.rotation_euler = (0.12 * (k - 2), PI / 2 - 0.2, 0.4 * k); L.append(o)
    basket('k3', (0.72, -0.08, Ht + 0.04), 0.24, 0.12, 1.4, M)
    for k in range(7):
        a = k / 7 * 2 * PI; rr = 0.12 if k else 0
        L.append(loaf(f'r{k}', 'roll', (0.72 + math.cos(a) * rr * 1.4, -0.08 + math.sin(a) * rr, Ht + 0.15 + (0.03 if k == 0 else 0)), k, 0.07, 'white', 120 + k))
    box('cboard', (0.5, 0.3, 0.04), (-0.1, -0.3, Ht + 0.06), WD, bevel=0.01)
    L.append(loaf('cut', 'batard', (-0.15, -0.3, Ht + 0.08), 0.0, 0.18, 'sour', 130, flour=0.3))
    for k in range(2):            # two cut slices lying flat (crumb face up, crust rim)
        cyl(f'slice{k}', 0.1, 0.03, (0.06 + k * 0.08, -0.33 + k * 0.03, Ht + 0.1 + k * 0.03), pmat('Crumb', (0.94, 0.85, 0.66), 0.9), verts=16, rot=(0.0, 0.0, 0.0))
        torus(f'sliceR{k}', 0.1, 0.012, (0.06 + k * 0.08, -0.33 + k * 0.03, Ht + 0.115 + k * 0.03), pmat('CrumbCrust', (0.6, 0.35, 0.14), 0.7), maj=16, mino=4)
    # crates + flour sacks beside (right of the table)
    for k, (x, y, z) in enumerate([(W / 2 + 0.45, -0.1, 0.0), (W / 2 + 0.45, -0.1, 0.42), (W / 2 + 0.5, 0.55, 0.0)]):
        cr = box(f'crate{k}', (0.62, 0.48, 0.4), (x, y, z + 0.2), WD, bevel=0.02); cr.rotation_euler.z = 0.1 * k
    SACK = imat('Burlap', 'burlap14', lambda: tex_canvas((0.78, 0.68, 0.5), 128, 12), 0.95)
    for k, (x, y) in enumerate([(-W / 2 - 0.35, -0.1), (-W / 2 - 0.4, 0.35)]):
        s = blob(f'sack{k}', 0.28, (x, y, 0.32), SACK, scale=(1, 0.85, 1.25), seg=16, rings=8)
        blob(f'sacktop{k}', 0.12, (x, y, 0.72), SACK, scale=(1, 1, 0.8), seg=10, rings=5)
        d = decal(f'flour{k}', rect(0.26, 0.14), imat('FlourLabel', 'flourlab', lambda: tex_text_board([('FLOUR', 1.0)], 256, 96, (0.86, 0.8, 0.66), (0.4, 0.26, 0.14), (0.5, 0.34, 0.2), F_SANS), 0.9), (x, y - 0.25, 0.38))
    loaves = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.data.color_attributes.get('Col')]
    rest = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o not in loaves]
    join_list('Stall', rest); join_list('Loaves', loaves); _one_uv(); export_vc('t14_town_breadstall')

# ====================================================================== 4 the porch rocking chair
def tex_plaid(size=256, c1=(0.62, 0.14, 0.12), c2=(0.16, 0.24, 0.42), c3=(0.92, 0.86, 0.7), seed=2):
    yy, xx = np.mgrid[0:size, 0:size] / size
    a = np.ones((size, size, 3)) * np.array(c1)
    for (f, w, c) in [(4, 0.09, c2), (8, 0.025, c3), (4, 0.03, (0.1, 0.08, 0.08))]:
        bx_ = (np.abs(((xx * f) % 1) - 0.5) < w); by = (np.abs(((yy * f) % 1) - 0.5) < w)
        a[bx_] = a[bx_] * 0.45 + np.array(c) * 0.55; a[by] = a[by] * 0.45 + np.array(c) * 0.55
    return np.clip(a * (0.94 + 0.06 * np.random.default_rng(seed).random((size, size, 1))), 0, 1)

def arc_board(name, r, a0, a1, w, t, cx, cz, y, m, n=14):
    """a curved board in the XZ plane: arc of radius r round (cx, cz) from angle a0 to a1, width w (along Y), thickness t"""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for k in range(n + 1):
        a = a0 + (a1 - a0) * k / n; ring = []
        for (dr, dy) in ((-t / 2, -w / 2), (t / 2, -w / 2), (t / 2, w / 2), (-t / 2, w / 2)):
            ring.append(bm.verts.new((cx + (r + dr) * math.sin(a), y + dy, cz - (r + dr) * math.cos(a))))
        rings.append(ring)
    for A, B in zip(rings, rings[1:]):
        for i in range(4): bm.faces.new((A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    md = o.modifiers.new('bv', 'BEVEL'); md.width = 0.012; md.segments = 2; md.limit_method = 'ANGLE'; bpy.ops.object.modifier_apply(modifier='bv')
    uvbox(o, 1.2); return o

def build_rocker():
    reset(); WD = wood('RockerWood', (0.42, 0.25, 0.12), 51, 1); WDV = wood('RockerPost', (0.4, 0.24, 0.12), 52, 1, vertical=True)
    PL = imat('Plaid', 'plaid', lambda: tex_plaid(), 0.95); KN = imat('Knit', 'knit', lambda: tex_plaid(128, (0.86, 0.8, 0.66), (0.62, 0.5, 0.34), (0.95, 0.92, 0.84), 5), 0.98)
    SW, SD, SZ = 0.98, 0.9, 0.92
    for s in (-1, 1): arc_board(f'rock{s}', 3.0, -0.27, 0.32, 0.07, 0.09, 0.0, 3.06, s * (SW / 2 - 0.05), WD)   # (x along the arc = chair depth)
    # the arcs run along X: rotate the whole lot later so the chair's depth runs along Y
    for (x, s) in [(-0.36, -1), (-0.36, 1), (0.36, -1), (0.36, 1)]:
        z0 = 3.06 - math.sqrt(3.0 ** 2 - x ** 2) + 0.04
        box(f'leg{x}{s}', (0.08, 0.08, SZ - z0), (x, s * (SW / 2 - 0.05), (SZ + z0) / 2), WDV, bevel=0.015)
    box('seat', (SD, SW, 0.07), (0, 0, SZ), WD, bevel=0.02)
    for k in range(5): box(f'slat{k}', (SD - 0.1, 0.012, 0.012), (0, -SW / 2 + 0.1 + k * (SW - 0.2) / 4, SZ + 0.04), WD, bevel=0.004, segs=1)
    # the back: two tall posts leaning back, spindles, a curved top rail
    lean = 0.2
    for s in (-1, 1):
        p = box(f'bpost{s}', (0.09, 0.09, 1.15), (0.4 + 0.11, s * (SW / 2 - 0.05), SZ + 0.55), WDV, bevel=0.02); p.rotation_euler.y = lean
    for k in range(6):
        y = -SW / 2 + 0.17 + k * (SW - 0.34) / 5
        r = rod(f'spin{k}', (0.42, y, SZ + 0.05), (0.42 + 0.95 * math.sin(lean), y, SZ + 0.05 + 0.95 * math.cos(lean)), 0.022, WDV, 8)
    tr = box('toprail', (0.1, SW + 0.06, 0.18), (0.42 + 1.0 * math.sin(lean) + 0.01, 0, SZ + 0.05 + 1.0 * math.cos(lean)), WD, bevel=0.03); tr.rotation_euler.y = lean
    tr2 = box('toprail2', (0.08, SW - 0.1, 0.07), (0.42 + 0.45 * math.sin(lean), 0, SZ + 0.05 + 0.45 * math.cos(lean)), WD, bevel=0.02); tr2.rotation_euler.y = lean
    # arms on turned posts
    for s in (-1, 1):
        box(f'arm{s}', (SD + 0.1, 0.1, 0.05), (0.0, s * (SW / 2 + 0.0), SZ + 0.42), WD, bevel=0.02)
        rod(f'apost{s}', (-0.36, s * (SW / 2 + 0.0), SZ + 0.03), (-0.36, s * (SW / 2 + 0.0), SZ + 0.4), 0.035, WDV, 10)
    # the cushion + the knitted throw over the back
    blob('cushion', 0.4, (-0.02, 0, SZ + 0.08), PL, scale=(1.08, 1.12, 0.16), seg=20, rings=10)
    th = box('throw', (0.07, SW * 0.7, 0.8), (0.42 + 0.55 * math.sin(lean) + 0.06, 0.05, SZ + 0.55 * math.cos(lean) + 0.1), KN, bevel=0.03)
    th.rotation_euler.y = lean
    fold = box('throwFold', (0.12, SW * 0.72, 0.14), (0.42 + 1.0 * math.sin(lean) + 0.04, 0.05, SZ + 1.0 * math.cos(lean) - 0.02), KN, bevel=0.05); fold.rotation_euler.y = lean
    o = join_all('Rocker')
    # depth along X with the back at +X -> the chair faces -X; turn it so it faces -Y (front)
    o.rotation_euler.z = PI / 2; bpy.ops.object.transform_apply(rotation=True)
    done('t14_town_rocker')

# ====================================================================== 5 flower pots
def pot(tag, loc, r, h, M, plant='geranium', seed=1):
    rr = np.random.default_rng(seed); x0, y0, z0 = loc
    o = lth(f'{tag}pot', [(0, 0), (r * 0.72, 0), (r * 0.74, 0.02), (r, h * 0.86), (r * 1.12, h * 0.88), (r * 1.12, h), (r * 0.95, h), (r * 0.9, h * 0.9), (r * 0.8, h * 0.9), (0, h * 0.9)], M['terra'], 28, (x0, y0, z0 + 0.03))
    cyl_uv(o, 2, 1)
    cyl(f'{tag}sauc', r * 0.95, 0.04, (x0, y0, z0 + 0.02), M['terraD'], verts=24)
    cyl(f'{tag}soil', r * 0.92, 0.02, (x0, y0, z0 + h * 0.88), M['soil'], verts=20)
    top = z0 + h * 0.9
    if plant == 'geranium':
        for k in range(14):
            a = rr.random() * 2 * PI; d = rr.random() * r * 0.9
            blob(f'{tag}lf{k}', 0.11 * (r / 0.3), (x0 + math.cos(a) * d, y0 + math.sin(a) * d, top + 0.05 + rr.random() * 0.12), M['leaf' if k % 3 else 'leaf2'], scale=(1, 1, 0.45), seg=10, rings=5)
        for k in range(6):
            a = rr.random() * 2 * PI; d = rr.random() * r * 0.75; zc = top + 0.2 + rr.random() * 0.16
            for j in range(7):
                q = rr.normal(0, 1, 3) * 0.035 * (r / 0.3)
                ico(f'{tag}fl{k}{j}', 0.03 * (r / 0.3), (x0 + math.cos(a) * d + q[0], y0 + math.sin(a) * d + q[1], zc + abs(q[2])), M['red' if k % 3 else 'pink'], sub=1)
            rod(f'{tag}st{k}', (x0 + math.cos(a) * d, y0 + math.sin(a) * d, top), (x0 + math.cos(a) * d, y0 + math.sin(a) * d, zc), 0.008, M['stem'], 4)
    elif plant == 'lavender':
        for k in range(26):
            a = rr.random() * 2 * PI; d = rr.random() * r * 0.8; hh = 0.35 + rr.random() * 0.25
            p0 = (x0 + math.cos(a) * d, y0 + math.sin(a) * d, top); p1 = (p0[0] + math.cos(a) * 0.08, p0[1] + math.sin(a) * 0.08, top + hh)
            rod(f'{tag}ls{k}', p0, p1, 0.008, M['stem'], 4)
            blob(f'{tag}lb{k}', 0.025, (p1[0], p1[1], p1[2] - 0.04), M['lav'], scale=(1, 1, 3.2), seg=6, rings=4)
        for k in range(8):
            a = rr.random() * 2 * PI; d = rr.random() * r * 0.8
            blob(f'{tag}lg{k}', 0.07, (x0 + math.cos(a) * d, y0 + math.sin(a) * d, top + 0.05), M['sage'], scale=(1, 1, 0.6), seg=8, rings=4)
    else:   # box-ball topiary
        rod(f'{tag}trunk', (x0, y0, top), (x0, y0, top + 0.55), 0.025, M['bark'], 6)
        ico(f'{tag}ball', r * 1.05, (x0, y0, top + 0.55 + r * 0.9), M['leaf'], sub=3)
        for k in range(30):
            v = rr.normal(0, 1, 3); v = v / np.linalg.norm(v)
            ico(f'{tag}bb{k}', r * 0.28, (x0 + v[0] * r * 0.95, y0 + v[1] * r * 0.95, top + 0.55 + r * 0.9 + v[2] * r * 0.95), M['leaf2' if k % 2 else 'leaf'], sub=1)

def pot_mats():
    M = {}
    def terra():
        a = np.ones((128, 128, 3)) * np.array([0.72, 0.36, 0.2]); n = fbm(128, 9, (4, 8, 16))
        return np.clip(a * (0.88 + 0.22 * n[..., None]), 0, 1)
    M['terra'] = imat('Terracotta', 'terra', terra, 0.85); M['terraD'] = pmat('TerraDark', (0.55, 0.26, 0.15), 0.85)
    M['soil'] = pmat('Soil', (0.2, 0.13, 0.08), 1.0); M['leaf'] = pmat('Leaf', (0.2, 0.42, 0.14), 0.8); M['leaf2'] = pmat('Leaf2', (0.28, 0.52, 0.18), 0.8)
    M['red'] = pmat('FlowerRed', (0.86, 0.1, 0.12), 0.6); M['pink'] = pmat('FlowerPink', (0.95, 0.45, 0.58), 0.6); M['stem'] = pmat('Stem', (0.25, 0.4, 0.14), 0.8)
    M['lav'] = pmat('Lavender', (0.52, 0.4, 0.78), 0.7); M['sage'] = pmat('Sage', (0.45, 0.55, 0.42), 0.8); M['bark'] = pmat('Bark', (0.3, 0.2, 0.12), 0.9)
    return M

def build_pots():
    reset(); M = pot_mats()
    pot('a', (0, 0, 0), 0.34, 0.5, M, 'geranium', 1); pot('b', (0.62, 0.18, 0), 0.26, 0.42, M, 'lavender', 2); pot('c', (-0.5, 0.3, 0), 0.24, 0.4, M, 'topiary', 3)
    join_all('Pots'); done('t14_town_pots')
    reset(); M = pot_mats(); pot('a', (0, 0, 0), 0.3, 0.46, M, 'geranium', 7); join_all('Pot'); done('t14_town_pot')

# ====================================================================== 6 the porch lantern on a side table + a carried lantern
def lantern_body(tag, loc, s, M):
    x, y, z = loc
    cyl(f'{tag}base', 0.11 * s, 0.05 * s, (x, y, z + 0.025 * s), M['tin'], verts=20, bevel=0.01)
    cyl(f'{tag}font', 0.09 * s, 0.07 * s, (x, y, z + 0.08 * s), M['tinD'], verts=20)
    lth(f'{tag}glass', [(0.04 * s, 0.0), (0.075 * s, 0.04 * s), (0.085 * s, 0.11 * s), (0.07 * s, 0.19 * s), (0.04 * s, 0.24 * s)], lampglass(), 20, (x, y, z + 0.11 * s))
    for k in range(4):
        a = k * PI / 2 + PI / 4
        rod(f'{tag}cage{k}', (x + math.cos(a) * 0.1 * s, y + math.sin(a) * 0.1 * s, z + 0.05 * s), (x + math.cos(a) * 0.09 * s, y + math.sin(a) * 0.09 * s, z + 0.36 * s), 0.006 * s, M['tinD'], 4)
    cyl(f'{tag}cap', 0.075 * s, 0.04 * s, (x, y, z + 0.37 * s), M['tin'], verts=16)
    lth(f'{tag}vent', [(0.075 * s, 0), (0.03 * s, 0.05 * s), (0.0, 0.05 * s)], M['tinD'], 16, (x, y, z + 0.39 * s))
    # the bail handle
    pts = [(x + math.cos(a) * 0.1 * s, y, z + 0.38 * s + math.sin(a) * 0.12 * s) for a in np.linspace(0, PI, 9)]
    for k in range(8): rod(f'{tag}bail{k}', pts[k], pts[k + 1], 0.006 * s, M['tinD'], 4)

def lantern_mats():
    return {'tin': pmat('LanternTin', (0.62, 0.15, 0.12), 0.45, 0.4), 'tinD': pmat('LanternIron', (0.13, 0.13, 0.14), 0.5, 0.6)}

def build_lantern():
    reset(); M = lantern_mats(); WD = wood('TableWood', (0.48, 0.3, 0.16), 61, 1); WDV = wood('TableLeg', (0.42, 0.26, 0.13), 62, 1, vertical=True)
    LACE = pmat('Lace', (0.95, 0.94, 0.9), 0.9)
    cyl('top', 0.34, 0.05, (0, 0, 0.78), WD, verts=28, bevel=0.015)
    cyl('lace', 0.36, 0.012, (0, 0, 0.81), LACE, verts=28)
    cyl('shelf', 0.25, 0.03, (0, 0, 0.3), WD, verts=24)
    for k in range(3):
        a = k * 2 * PI / 3
        rod(f'leg{k}', (math.cos(a) * 0.22, math.sin(a) * 0.22, 0.0), (math.cos(a) * 0.24, math.sin(a) * 0.24, 0.76), 0.03, WDV, 8)
    lantern_body('l', (0.05, 0.02, 0.82), 1.7, M)
    # a mug + a folded newspaper beside the lantern
    lth('mug', [(0.0, 0.0), (0.05, 0.0), (0.055, 0.1), (0.05, 0.1), (0.045, 0.01), (0.0, 0.01)], pmat('Mug', (0.2, 0.36, 0.55), 0.5), 16, (-0.18, -0.1, 0.82))
    torus('mugh', 0.03, 0.008, (-0.235, -0.1, 0.87), pmat('Mug', (0.2, 0.36, 0.55), 0.5), rot=(PI / 2, 0, 0), maj=10, mino=4)
    box('paper', (0.22, 0.16, 0.02), (-0.1, 0.16, 0.825), pmat('Newsprint', (0.86, 0.84, 0.78), 0.95), bevel=0.004, segs=1).rotation_euler.z = 0.4
    join_all('PorchLantern', keep=())
    done('t14_town_lantern')
    reset(); M = lantern_mats(); lantern_body('h', (0, 0, -0.58), 1.4, M); join_all('HandLantern'); done('t14_town_handlantern')

# ====================================================================== 7 the finger-post
def build_signpost():
    reset(); WDV = wood('SignPost', (0.42, 0.27, 0.14), 71, 1, vertical=True); WD = wood('SignArm', (0.5, 0.33, 0.18), 72, 1)
    S = [pmat('SignStone1', (0.55, 0.53, 0.5), 0.9), pmat('SignStone2', (0.46, 0.44, 0.42), 0.9)]
    for k in range(8):
        a = k * 2 * PI / 8; box(f'ft{k}', (0.3, 0.24, 0.22), (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.11), S[k % 2], bevel=0.04).rotation_euler.z = a
    box('post', (0.16, 0.16, 3.0), (0, 0, 1.5), WDV, bevel=0.03)
    lth('cap', [(0.12, 0), (0.12, 0.04), (0.0, 0.18)], WD, 4, (0, 0, 3.0)).rotation_euler.z = PI / 4
    arms = [('BAKERY', 2.55, -0.25, (0.95, 0.88, 0.7), (0.45, 0.24, 0.1)), ('TOWN  SQUARE', 2.15, 2.6, (0.95, 0.88, 0.7), (0.2, 0.3, 0.22)), ('MOUNTAIN', 1.75, 1.35, (0.95, 0.9, 0.84), (0.7, 0.12, 0.1))]
    for i, (txt, z, rz, bg, fg) in enumerate(arms):
        t = imat(f'SignArm{i}', f'signarm{i}', lambda txt=txt, bg=bg, fg=fg: tex_text_board([(txt, 0.9)], 512, 96, bg, fg, (0.4, 0.26, 0.14), F_SANS), 0.75)
        g = []
        g.append(prism(f'arm{i}', [(0.1, -0.14), (1.15, -0.14), (1.32, 0.0), (1.15, 0.14), (0.1, 0.14)], 0.06, WD, (0, 0, z)))
        for s in (-1, 1):
            d = decal(f'af{i}{s}', rect(0.98, 0.22), t, (0.63, s * 0.032, z));
            if s > 0: d.rotation_euler.z = PI; d.location = (0.63, 0.032, z)
            g.append(d)
        for o in g:
            p = o.location.copy(); p.rotate(Euler((0, 0, rz))); o.location = p; o.rotation_euler.z += rz
    # NO ENTRY plate under the MOUNTAIN arm
    t = imat('NoEntry', 'noentry', lambda: tex_text_board([('NO ENTRY', 0.9)], 256, 96, (0.78, 0.12, 0.1), (0.98, 0.95, 0.9), (0.98, 0.95, 0.9), F_SANS), 0.7)
    o = box('nep', (0.5, 0.04, 0.2), (0, 0, 0), pmat('NEback', (0.78, 0.12, 0.1), 0.7), bevel=0.01); d = decal('nef', rect(0.48, 0.18), t, (0, -0.025, 0))
    for ob in (o, d):
        p = Vector((0.55, ob.location.y, 1.48)); p.rotate(Euler((0, 0, 1.35))); ob.location = p; ob.rotation_euler.z = 1.35
    join_all('Signpost'); done('t14_town_signpost')

# ====================================================================== 8 a raised flower bed
def build_flowerbed():
    reset(); WD = wood('BedPlank', (0.46, 0.3, 0.16), 81, 2); SOIL = pmat('BedSoil', (0.22, 0.14, 0.08), 1.0)
    LF = [pmat('BedLeaf', (0.2, 0.44, 0.14), 0.8), pmat('BedLeaf2', (0.3, 0.55, 0.2), 0.8)]
    FL = [pmat('Tulip', (0.9, 0.16, 0.2), 0.6), pmat('TulipY', (0.98, 0.8, 0.2), 0.6), pmat('Daisy', (0.97, 0.96, 0.92), 0.6), pmat('Violet', (0.55, 0.36, 0.8), 0.6), pmat('Pinky', (0.98, 0.55, 0.7), 0.6)]
    YC = pmat('DaisyEye', (0.98, 0.78, 0.15), 0.6); STEM = pmat('BedStem', (0.24, 0.42, 0.14), 0.8)
    L, Wd = 2.4, 0.8
    for s in (-1, 1):
        box(f'pl{s}', (L, 0.08, 0.32), (0, s * Wd / 2, 0.16), WD, bevel=0.02); box(f'pe{s}', (0.08, Wd + 0.08, 0.32), (s * L / 2, 0, 0.16), WD, bevel=0.02)
        for x in (-L / 2, 0, L / 2): box(f'stk{s}{x}', (0.1, 0.1, 0.4), (x, s * Wd / 2, 0.2), WD, bevel=0.02)
    box('soil', (L - 0.06, Wd - 0.06, 0.2), (0, 0, 0.18), SOIL, bevel=0.02)
    rr = np.random.default_rng(8)
    for k in range(70):
        x, y = (rr.random() - 0.5) * (L - 0.25), (rr.random() - 0.5) * (Wd - 0.2)
        kind = k % 5; h = 0.2 + rr.random() * 0.22
        blob(f'lf{k}', 0.07, (x + rr.normal() * 0.04, y + rr.normal() * 0.04, 0.3), LF[k % 2], scale=(1.2, 0.5, 0.5), seg=8, rings=4, rot=(0, 0, rr.random() * 3))
        rod(f'st{k}', (x, y, 0.28), (x, y, 0.28 + h), 0.008, STEM, 4)
        if kind in (0, 1, 4): blob(f'tu{k}', 0.045, (x, y, 0.3 + h), FL[[0, 1, 4][[0, 1, 4].index(kind)]], scale=(1, 1, 1.35), seg=8, rings=5)
        elif kind == 2:
            for j in range(6): a = j * PI / 3; blob(f'dp{k}{j}', 0.028, (x + math.cos(a) * 0.04, y + math.sin(a) * 0.04, 0.3 + h), FL[2], scale=(1.4, 0.6, 0.3), seg=6, rings=3, rot=(0, 0, a))
            ico(f'de{k}', 0.02, (x, y, 0.31 + h), YC, sub=1)
        else: blob(f'vi{k}', 0.035, (x, y, 0.3 + h), FL[3], scale=(1, 1, 0.8), seg=6, rings=4)
    join_all('Flowerbed'); done('t14_town_flowerbed')

from mathutils import Euler
BUILD = {'t14_town_breadbay': build_breadbay, 't14_town_chalkboard': build_chalkboard, 't14_town_breadstall': build_breadstall,
         't14_town_rocker': build_rocker, 't14_town_pots': build_pots, 't14_town_lantern': build_lantern, 't14_town_signpost': build_signpost,
         't14_town_flowerbed': build_flowerbed}
if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a in BUILD] or list(BUILD)
    for n in names: BUILD[n]()
    print('STATS', STATS)
