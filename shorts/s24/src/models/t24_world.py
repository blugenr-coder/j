# #24 "Get To The Bank": THE WORLD PROPS (world part). Real scale (1 u = 1 m; R6 Daniel 2.24, Mia 1.73, adults ~2.1-2.8).
# Blender Z-up, FRONT = -Y (= +Z in three.js), origin = the ground / rest point unless noted. web/story/m24/world24.js places them.
#   t24_ledge     THE LEDGE (35): a flat granite shelf halfway up the mountain. Walkable top = material 'LedgeTop24', EXACTLY at
#                 z 0 (three y 0), x -4.6..4.6, y -3.4 (front lip, out over the town) .. +2.2; under it a tapering faceted buttress
#                 (z -7); behind it (+Y = into the mountain) a stepped CLIFF of strata blocks up to z ~7.5; boulders at both ends,
#                 loose stones + grass / moss tufts on the shelf edges (none in the sitting spot round (0.6, -0.6)). Empty 'Seat'.
#                 Plain rock: no lava, no glow.
#   t24_grocery   Mrs. Dove's PAPER GROCERY BAG (0.62 x 0.40 x 0.78 bag, crumpled kraft, folded rim): a BANANA BUNCH sticking
#                 out of the top (to z ~1.12), a baguette, a leek. Origin = the bag's bottom centre. Empty 'Grip' (the rim).
#   t24_bag2      the second bag (oranges + a milk carton + a loaf; no banana). Same size.
#   t24_banana    one BANANA, 0.44 long (yellow, green stem, brown tip). Origin = the middle (where a hand holds it). Long axis = X.
#   t24_banana_peel  the same banana half PEELED (cream fruit + 3 peel flaps hanging down), for eating on the ledge. Origin = grip.
#   t24_rag       Mr. Platt's GREY RAG: a rigid crumpled cloth pad 0.36 x 0.30 x 0.07 (folds, frayed edge darker). Origin = the
#                 centre of the WIPING face (the bottom, z 0): the face that touches the door is the -Z face.
#   t24_keys      Mr. Platt's big KEY RING: an iron ring r 0.13 with 6 keys (brass + iron, bows + bits). Origin = the top of the
#                 ring (where it hangs from a belt / a hand).
#   t24_earbuds   two white EARBUDS (bud + stem, 0.09 + 0.11) as nodes 'BudL' / 'BudR' (origin = the bud centre, stem down -Z).
#   t24_roller    a PAINT ROLLER: a 0.5 wide roller sleeve soaked DULL BROWN, the bent wire frame, a 1.1 m wooden pole with a
#                 grip. Origin = the grip end of the pole (the hand); the roller is at +Z 1.45 (the pole runs up +Z). Empty 'Grip',
#                 empty 'Roll' (the roller axis centre).
#   t24_tray      a PAINT TRAY with dull brown paint (0.55 x 0.7) + a brown paint TIN with a lid leaning on it. Origin = the ground.
#   t24_boxes     the pile of FLAT CARDBOARD BOXES in the alley (31): 9 flattened boxes (crease lines, flaps, tape, printed
#                 arrows / THIS SIDE UP) stacked loosely, 1.9 x 1.5 footprint, the top sheet's upper face 'BoxTop24' at z 1.08;
#                 two standing boxes behind. Origin = the ground centre of the pile.
# Run: python3 src/models/t24_world.py [ledge grocery bag2 banana peel rag keys earbuds roller tray boxes]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_mtn_kit import *
import t14_mtn_kit as MK
from mathutils import Vector, Matrix
PI = math.pi
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def apply(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
def smooth(o, ang=40):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
def M_(name, rgb, rough=0.7, metal=0.0): return pmat(name, rgb, rough, metal)
def sph(name, r, loc, m, scale=(1, 1, 1), seg=20, ring=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=(0, 0, 0))
    o = bpy.context.object; o.name = name; o.scale = scale; apply(o); o.location = loc; apply(o); smooth(o, 60); o.data.materials.append(m); return o
def tor(name, R, r, loc, m, rot=(0, 0, 0), maj=32, mn=10):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=maj, minor_segments=mn, location=(0, 0, 0))
    o = bpy.context.object; o.name = name; o.rotation_euler = rot; o.location = loc; apply(o); smooth(o, 60); o.data.materials.append(m); return o
def rod(name, a, b, r, m, verts=10, r2=None):
    a, b = Vector(a), Vector(b); d = b - a
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(0, 0, 0))
    else: bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=d.length, location=(0, 0, 0))
    o = bpy.context.object; o.name = name; o.matrix_world = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); apply(o)
    smooth(o, 50); o.data.materials.append(m); return o
def empty_(name, loc, parent=None):
    bpy.ops.object.empty_add(location=loc); e = bpy.context.object; e.name = name
    if parent: e.parent = parent
    return e
def jn(name, obs):
    obs = [o for o in obs if o is not None]
    return MK.join(name, obs) if len(obs) > 1 else obs[0]
def noise_verts(o, amp, seed, freq=6.0, zmin=None, keep_bottom=False):
    """deterministic smooth jitter of every vertex (crumpled paper / cloth): a sum of sines in object space"""
    r = np.random.default_rng(seed); ph = r.random(9) * 6.28
    for v in o.data.vertices:
        p = v.co
        if keep_bottom and p.z < (zmin if zmin is not None else 0.02): continue
        dx = math.sin(p.y * freq + ph[0]) * math.cos(p.z * freq * 0.8 + ph[1]) + 0.5 * math.sin(p.z * freq * 2.1 + ph[2])
        dy = math.sin(p.x * freq + ph[3]) * math.cos(p.z * freq * 0.9 + ph[4]) + 0.5 * math.sin(p.x * freq * 2.3 + ph[5])
        dz = math.sin(p.x * freq * 1.1 + ph[6]) * math.cos(p.y * freq + ph[7]) * 0.6
        v.co = Vector((p.x + dx * amp, p.y + dy * amp, p.z + dz * amp * 0.5))
    o.data.update()
def subdiv_box(name, size, loc, m, cuts=6, bev=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); o = bpy.context.object; o.name = name; o.scale = size; apply(o)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True); bm.to_mesh(o.data); bm.free()
    if bev:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bev; md.segments = 2; md.limit_method = 'ANGLE'; bpy.ops.object.modifier_apply(modifier='bv')
    o.location = loc; apply(o); o.data.materials.append(m); return o

# ------------------------------------------------------------------------------------------------ textures (numpy, tileable)
def kraft(seed, n=256):
    base = np.array([0.62, 0.45, 0.28]); nz = fbm(n, seed, (8, 16, 32, 64))
    col = base[None, None] * (0.86 + 0.26 * nz[..., None])
    r = np.random.default_rng(seed); y = np.arange(n)[:, None]
    for _ in range(9):                                   # creases: thin dark / light lines at random angles
        a = r.random() * PI; c = r.random() * n; x = np.arange(n)[None, :]
        d = np.abs((x - n / 2) * math.cos(a) + (y - n / 2) * math.sin(a) - (c - n / 2))
        col *= (1 - 0.10 * sm(2.0, 0.0, d))[..., None]; col += (0.05 * sm(3.5, 1.5, d) * (d > 2))[..., None]
    fib = (r.random((n, n)) > 0.992) * 0.06; return np.clip(col + fib[..., None], 0, 1)
def cloth(base, seed, n=128, weave=40):
    b = np.array(base); y, x = np.mgrid[0:n, 0:n]
    w = 0.92 + 0.08 * ((np.sin(x / n * 2 * PI * weave) * np.sin(y / n * 2 * PI * weave)) > 0)
    stain = sm(0.55, 0.8, fbm(n, seed + 3, (4, 8)))
    return b[None, None] * (w * (1 + 0.06 * (fbm(n, seed, (16, 32)) - 0.5)) * (1 - 0.18 * stain))[..., None]
def banana_tex(n=128, seed=4):
    # u along the banana (0 stem .. 1 tip), v round it: yellow with a few brown sugar spots, green toward the stem, ridge lines
    v, u = np.mgrid[0:n, 0:n] / n
    col = np.array([0.95, 0.80, 0.18])[None, None] * np.ones((n, n, 1))
    g = sm(0.18, 0.0, u)[..., None]; col = col * (1 - g) + np.array([0.48, 0.62, 0.16]) * g
    tip = sm(0.93, 1.0, u)[..., None]; col = col * (1 - tip) + np.array([0.22, 0.15, 0.08]) * tip
    ridge = sm(0.03, 0.0, np.abs((v * 5) % 1 - 0.5) - 0.47 + 0.03); col *= (1 - 0.12 * ridge)[..., None]
    r = np.random.default_rng(seed); sp = np.zeros((n, n))
    for _ in range(26):
        cx, cy, rr = r.random() * 0.8 + 0.15, r.random(), 0.01 + r.random() * 0.015
        sp = np.maximum(sp, sm(rr, rr * 0.3, np.hypot(u - cx, (v - cy) * 0.6)))
    return col * (1 - 0.6 * sp[..., None]) + np.array([0.35, 0.22, 0.08]) * 0.6 * sp[..., None]
def card(seed, n=256, text=True):
    base = np.array([0.66, 0.50, 0.32]); nz = fbm(n, seed, (8, 16, 32))
    col = base[None, None] * (0.9 + 0.18 * nz[..., None])
    y = np.arange(n)[:, None] / n
    flute = 0.97 + 0.03 * np.sin(np.arange(n)[None, :] / n * 2 * PI * 48)                     # corrugation
    col *= flute[..., None]
    crease = sm(0.006, 0.0, np.abs(y - 0.33)) + sm(0.006, 0.0, np.abs(y - 0.66)); col *= (1 - 0.28 * crease)[..., None]
    img = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    if text:
        f = ImageFont.truetype(FONT, 22); d.text((18, 12), 'THIS SIDE UP', fill=(70, 46, 26), font=f)
        for k in range(2): x0 = 170 + k * 34; d.polygon([(x0, 60), (x0 + 14, 34), (x0 + 28, 60)], fill=(70, 46, 26)); d.rectangle([x0 + 9, 60, x0 + 19, 82], fill=(70, 46, 26))
        d.rectangle([0, 118, n, 138], fill=(170, 150, 110))                                     # a strip of packing tape
        d.text((30, 190), 'FRAGILE', fill=(150, 40, 30), font=ImageFont.truetype(FONT, 26))
    return np.asarray(img, np.float32) / 255.0
def bake_img(arr): return arr

# ================================================================================================ THE LEDGE
def ledge():
    reset(); R = np.random.default_rng(2401)
    GR = (np.array([0.42, 0.40, 0.40]), np.array([0.52, 0.48, 0.46]), np.array([0.36, 0.34, 0.36]))   # granite greys (the town mountain)
    M = {'top': tmat('LedgeTop24', tex_top(256, 61, (0.44, 0.42, 0.40), moss=0.55), 0.95),
         'side': tmat('LedgeRock24', tex_strata(256, 62, tones=GR, bands=9, moss=0.25), 0.92),
         'base': tmat('LedgeRockDark24', tex_strata(256, 63, tones=GR, bands=6) * 0.8, 0.95)}
    CL = {'top': tmat('CliffTop24', tex_top(256, 64, (0.46, 0.44, 0.42), moss=0.7), 0.95), 'side': tmat('CliffRock24', tex_strata(256, 65, tones=GR, bands=10, moss=0.3), 0.92)}
    obs = []
    # the shelf: one faceted hull with a FLAT top at z 0
    pts = []
    for _ in range(90):
        x = R.uniform(-4.8, 4.8); y = R.uniform(-3.6, 2.4); z = R.uniform(-3.2, 0.0)
        taper = 1 - 0.35 * (-z / 3.2); pts.append([x * taper, y * (1 - 0.15 * (-z / 3.2)), z])
    for k in range(20):
        a = k / 20 * 2 * PI; pts.append([4.6 * math.cos(a) * (1 + 0.05 * math.sin(3 * a)), -0.6 + 2.8 * math.sin(a) * (1 + 0.04 * math.cos(5 * a)), 0.0])
    shelf = hull('LedgeShelf', pts); bevel(shelf, 0.12, 2, 25)
    skin_rock(shelf, M['top'], M['side'], M['base'], base_h=0.8, top_n=0.97); obs.append(shelf)
    # the buttress under it, tapering into the slope
    bp = [[R.uniform(-3.2, 3.2) * (1 - 0.5 * t), R.uniform(-2.4, 2.4) * (1 - 0.3 * t) + 0.6 * t, -2.6 - 4.8 * t] for t in R.random(70)]
    butt = hull('LedgeButt', bp); bevel(butt, 0.15, 2, 25); skin_rock(butt, M['side'], M['side'], M['base'], base_h=1.5, top_n=0.99); obs.append(butt)
    # the cliff behind: stepped strata blocks (three tiers), faceted, set back from the shelf top
    for (cx, cy, cz, sx, sy, sz) in [(-3.6, 3.4, 1.6, 2.6, 1.8, 2.6), (0.4, 3.9, 2.4, 3.2, 2.0, 3.4), (4.0, 3.2, 1.3, 2.2, 1.6, 2.2),
                                     (-1.8, 4.9, 5.0, 2.8, 1.8, 2.4), (2.6, 5.2, 5.4, 2.6, 1.6, 2.8), (0.0, 6.2, 7.6, 3.4, 1.8, 1.6),
                                     (-5.6, 4.0, 3.6, 1.8, 1.8, 3.0), (5.8, 4.2, 3.2, 1.8, 1.6, 3.0)]:
        p = [[cx + R.uniform(-sx, sx), cy + R.uniform(-sy, sy), max(-0.6, cz + R.uniform(-sz, sz))] for _ in range(26)]
        o = hull('Cliff', p); bevel(o, 0.1, 2, 25); skin_rock(o, CL['top'], CL['side'], None, top_n=0.7, z_world=0); obs.append(o)
    # boulders at the two ends of the shelf + loose stones on the edges (the sitting spot stays clear)
    for (x, y, s) in [(-4.3, 0.9, 1.1), (4.5, 0.4, 0.95), (-3.9, -2.4, 0.55), (3.8, -2.6, 0.45), (2.6, 1.6, 0.6)]:
        o = rock('Boulder', R, M, sx=s, sy=s * 0.85, sz=s * 0.8, n=18, loc=(x, y, -0.12)); obs.append(o)
    for k in range(16):
        x = R.uniform(-4.2, 4.2); y = R.uniform(-3.0, 1.8)
        if math.hypot(x - 0.6, y + 0.6) < 1.9: continue
        s = R.uniform(0.08, 0.22); o = rock('Stone', R, M, sx=s, sy=s * 0.8, sz=s * 0.55, n=10, loc=(x, y, -0.03)); obs.append(o)
    # grass + moss tufts along the back and the ends (blade clumps: thin cones)
    G1 = M_('LedgeGrass24', (0.30, 0.44, 0.16), 0.9); G2 = M_('LedgeGrass24b', (0.42, 0.52, 0.20), 0.9)
    for k in range(22):
        a = R.random() * 2 * PI; x = R.uniform(-4.3, 4.3); y = R.uniform(0.6, 2.0) if k < 14 else R.uniform(-3.0, 2.0)
        if math.hypot(x - 0.6, y + 0.6) < 2.0: continue
        for j in range(5):
            h = R.uniform(0.18, 0.42); dx, dy = R.uniform(-0.12, 0.12), R.uniform(-0.12, 0.12)
            o = rod('Blade', (x + dx, y + dy, -0.02), (x + dx * 2.5 + R.uniform(-0.08, 0.08), y + dy * 2.5, h), 0.035, G1 if j % 2 else G2, verts=4, r2=0.004); obs.append(o)
    lg = jn('Ledge24', obs)
    empty_('Seat', (0.6, -0.6, 0.0))
    export('t24_ledge')

# ================================================================================================ GROCERIES
def bag_shell(Mk, Md):
    # an open-top paper bag: tapered box with walls (no lid), a folded-over rim band, crumpled
    W, D, H = 0.62, 0.40, 0.78; t = 0.018; obs = []
    for (sz, loc) in [((W, t, H), (0, -D / 2, H / 2)), ((W, t, H), (0, D / 2, H / 2)), ((t, D, H), (-W / 2, 0, H / 2)), ((t, D, H), (W / 2, 0, H / 2)), ((W, D, t), (0, 0, t / 2))]:
        o = subdiv_box('BagWall', sz, loc, Mk, cuts=5); obs.append(o)
    rim = []
    for (sz, loc) in [((W + 0.03, 0.03, 0.09), (0, -D / 2 - 0.006, H - 0.03)), ((W + 0.03, 0.03, 0.09), (0, D / 2 + 0.006, H - 0.03)),
                      ((0.03, D + 0.03, 0.09), (-W / 2 - 0.006, 0, H - 0.03)), ((0.03, D + 0.03, 0.09), (W / 2 + 0.006, 0, H - 0.03))]:
        rim.append(subdiv_box('BagRim', sz, loc, Md, cuts=3))
    bag = jn('Bag', obs + rim)
    noise_verts(bag, 0.012, 7, freq=9.0, keep_bottom=True)
    # gusset fold lines on the narrow sides (a pinched crease)
    return bag
def banana_mesh(name, L=0.44, r=0.045, M=None, peel=False, Mf=None, seg=22, ring=8):
    """a curved banana: rings along an arc (bend in the XZ plane), 5-sided cross-section (the ridges), tapering both ends"""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); rings = []
    R0 = 0.42; ang = L / R0
    for i in range(seg + 1):
        u = i / seg; a = -ang / 2 + ang * u
        c = Vector((math.sin(a) * R0, 0, R0 - math.cos(a) * R0))
        tng = Vector((math.cos(a), 0, math.sin(a))); nrm = Vector((-math.sin(a), 0, math.cos(a))); bi = Vector((0, 1, 0))
        rad = r * (0.25 + 0.75 * math.sin(min(1, u * 1.15) * PI) ** 0.6) if u > 0.06 else r * 0.32
        if peel and u < 0.55: rad *= 1.0
        ring_v = []
        for j in range(ring):
            t = j / ring * 2 * PI; k = 1 + 0.08 * math.cos(5 * t)
            ring_v.append(bm.verts.new(c + (nrm * math.cos(t) + bi * math.sin(t)) * rad * k))
        rings.append(ring_v)
    for i in range(seg):
        for j in range(ring):
            jj = (j + 1) % ring; f = bm.faces.new((rings[i][j], rings[i][jj], rings[i + 1][jj], rings[i + 1][j]))
            for l, (uu, vv) in zip(f.loops, [(i / seg, j / ring), (i / seg, (j + 1) / ring), ((i + 1) / seg, (j + 1) / ring), ((i + 1) / seg, j / ring)]): l[uv].uv = (uu, vv)
    for rg in (rings[0], rings[-1][::-1]):
        c = bm.verts.new(sum((v.co for v in rg), Vector()) / len(rg))
        for j in range(ring): bm.faces.new((rg[j], rg[(j + 1) % ring], c))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = MK._obj(name, bm); smooth(o, 70); o.data.materials.append(M)
    # centre: the middle of the banana at the origin
    return o
def banana_mats():
    return tmat('Banana24', banana_tex(), 0.6), M_('BananaStem24', (0.26, 0.30, 0.12), 0.8), M_('BananaFlesh24', (0.96, 0.92, 0.74), 0.55)
def one_banana(MB, MS, loc=(0, 0, 0), rot=(0, 0, 0), name='Banana'):
    b = banana_mesh('Banana', M=MB)
    st = rod('Stem', (-0.215, 0, 0.055), (-0.27, 0, 0.085), 0.016, MS, verts=6, r2=0.012)
    o = jn(name, [b, st]); o.rotation_euler = rot; o.location = loc; apply(o); return o
def bunch(MB, MS, loc, tilt=0.0):
    obs = []
    for k, (dy, rz, s) in enumerate([(-0.05, 0.25, 1.0), (0.0, 0.0, 1.05), (0.05, -0.25, 0.98)]):
        b = one_banana(MB, MS, rot=(0, -1.25 + tilt, rz), loc=(0, dy, 0)); b.scale = (s, s, s); apply(b); obs.append(b)
    crown = sph('Crown', 0.03, (0.0, 0, 0.0), MS); obs.append(crown)
    o = jn('Bunch', obs); o.location = loc; apply(o); return o
def baguette(Mc, loc, rot):
    o = sph('Baguette', 0.05, (0, 0, 0), Mc, scale=(1, 1, 6.4), seg=16, ring=12); noise_verts(o, 0.004, 3, 20)
    o.rotation_euler = rot; o.location = loc; apply(o); return o
def grocery():
    reset()
    Mk = tmat('BagKraft24', kraft(11), 0.95); Md = tmat('BagKraftDark24', kraft(12) * 0.85, 0.95)
    MB, MS, _ = banana_mats(); Mc = tmat('Crust24', MK.tex_top(128, 13, (0.72, 0.48, 0.22)) * 1.0 + 0.1, 0.8)
    LG = M_('Leek24', (0.86, 0.90, 0.80), 0.7); LGr = M_('LeekLeaf24', (0.30, 0.52, 0.22), 0.8)
    bag = bag_shell(Mk, Md)
    bn = bunch(MB, MS, (0.08, 0.02, 0.86), tilt=0.15)
    bg = baguette(Mc, (-0.16, 0.06, 0.78), (0.22, 0.18, 0))
    lk = rod('Leek', (0.18, -0.08, 0.3), (0.12, -0.12, 1.02), 0.035, LG, verts=10)
    lv = [rod('LeekLeaf', (0.12, -0.12, 1.0), (0.12 + dx, -0.12 + dy, 1.2), 0.03, LGr, verts=5, r2=0.006) for dx, dy in [(0.07, 0.02), (-0.05, 0.04), (0.0, -0.07)]]
    fill = subdiv_box('Fill', (0.56, 0.34, 0.06), (0, 0, 0.70), Md, cuts=2)             # what is under the shopping (no see-through)
    o = jn('Bag', [bag, bn, bg, lk, *lv, fill])
    empty_('Grip', (0, -0.2, 0.74))
    export('t24_grocery')
def bag2():
    reset()
    Mk = tmat('BagKraft24', kraft(21), 0.95); Md = tmat('BagKraftDark24', kraft(22) * 0.85, 0.95)
    OR = tmat('Orange24', MK.tex_top(64, 23, (0.95, 0.52, 0.12)) * 1.1, 0.6); Mc = tmat('Crust24', MK.tex_top(128, 13, (0.72, 0.48, 0.22)) + 0.1, 0.8)
    MW = M_('Milk24', (0.95, 0.95, 0.93), 0.6); MBl = M_('MilkBlue24', (0.25, 0.45, 0.80), 0.6)
    bag = bag_shell(Mk, Md)
    ors = [sph('Orange', 0.085, (x, y, z), OR, seg=16, ring=10) for x, y, z in [(-0.15, -0.06, 0.8), (0.0, 0.08, 0.82), (-0.05, -0.1, 0.78)]]
    milk = subdiv_box('Milk', (0.14, 0.14, 0.34), (0.17, 0.04, 0.8), MW, cuts=1)
    cap = subdiv_box('MilkCap', (0.145, 0.145, 0.09), (0.17, 0.04, 0.93), MBl, cuts=1)
    loaf = sph('Loaf', 0.12, (-0.06, 0.06, 0.74), Mc, scale=(1.4, 1.0, 0.8))
    fill = subdiv_box('Fill', (0.56, 0.34, 0.06), (0, 0, 0.66), Md, cuts=2)
    jn('Bag', [bag, *ors, milk, cap, loaf, fill]); empty_('Grip', (0, -0.2, 0.74))
    export('t24_bag2')
def banana():
    reset(); MB, MS, _ = banana_mats(); one_banana(MB, MS, name='Banana'); export('t24_banana')
def peel():
    reset(); MB, MS, MF = banana_mats()
    # the bottom half: the skin (closed), the top half: the cream fruit; three peel flaps hang down from the middle
    b = banana_mesh('Skin', M=MB); bm = bmesh.new(); bm.from_mesh(b.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x > 0.02], context='VERTS'); bm.to_mesh(b.data); bm.free()
    f = banana_mesh('Fruit', r=0.037, M=MF); bm = bmesh.new(); bm.from_mesh(f.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x < -0.04], context='VERTS'); bm.to_mesh(f.data); bm.free()
    flaps = []
    for k, t in enumerate([0.0, 2.1, 4.2]):
        n = Vector((0, math.cos(t), math.sin(t)))
        base = Vector((0.02, 0, 0.0)) + n * 0.04
        tip = base + Vector((-0.17, 0, -0.05)) + n * 0.05
        o = rod('Flap', tuple(base), tuple(tip), 0.022, MB, verts=6, r2=0.008); o.scale = (1, 1, 1); flaps.append(o)
    st = rod('Stem', (-0.215, 0, 0.055), (-0.27, 0, 0.085), 0.016, MS, verts=6, r2=0.012)
    jn('BananaPeel', [b, f, st, *flaps]); export('t24_banana_peel')

# ================================================================================================ MR. PLATT'S THINGS
def rag():
    reset(); MR = tmat('Rag24', cloth((0.50, 0.50, 0.52), 31), 0.95); MRd = M_('RagEdge24', (0.30, 0.30, 0.32), 1.0)
    pad = subdiv_box('Rag', (0.36, 0.30, 0.07), (0, 0, 0.035), MR, cuts=6, bev=0.0)
    noise_verts(pad, 0.012, 9, freq=14.0)
    for v in pad.data.vertices:                     # the wiping face stays flat (it touches the steel)
        if v.co.z < 0.012: v.co.z = 0.0
    fold = subdiv_box('Fold', (0.2, 0.3, 0.05), (0.09, 0.0, 0.085), MR, cuts=4); noise_verts(fold, 0.01, 10, 16.0)
    fr = [rod('Fray', (x, -0.155, 0.03), (x + 0.01, -0.19, 0.02), 0.008, MRd, verts=4, r2=0.003) for x in np.linspace(-0.15, 0.15, 9)]
    jn('Rag', [pad, fold, *fr]); export('t24_rag')
def keys():
    reset(); IR = M_('KeyIron24', (0.32, 0.32, 0.34), 0.4, 0.85); BR = M_('KeyBrass24', (0.78, 0.60, 0.22), 0.35, 0.9)
    ring = tor('Ring', 0.13, 0.014, (0, 0, -0.13), IR, rot=(PI / 2, 0, 0), maj=40, mn=8)
    obs = [ring]
    for k in range(6):
        a = -PI / 2 + (k - 2.5) * 0.36; m = BR if k % 2 else IR
        px, pz = math.cos(a) * 0.13, -0.13 + math.sin(a) * 0.13; d = Vector((math.cos(a), 0, math.sin(a)))
        bow = tor('Bow', 0.035, 0.012, (px + d.x * 0.04, 0.0, pz + d.z * 0.04), m, rot=(PI / 2, 0, 0), maj=16, mn=6)
        sh = rod('Shaft', (px + d.x * 0.075, 0, pz + d.z * 0.075), (px + d.x * 0.24, 0, pz + d.z * 0.24), 0.011, m, verts=6)
        bit = MK.box('Bit', (0.03, 0.012, 0.03), (px + d.x * 0.2 + d.z * 0.02, 0, pz + d.z * 0.2 - d.x * 0.02), m, bev=0.003)
        obs += [bow, sh, bit]
    jn('Keys', obs); export('t24_keys')
def earbuds():
    reset(); W = M_('Earbud24', (0.95, 0.95, 0.96), 0.25); G = M_('EarbudGrille24', (0.25, 0.25, 0.28), 0.6)
    for nm, sx in [('BudL', -1), ('BudR', 1)]:
        b = sph('Bud', 0.045, (0, 0, 0), W, scale=(1, 1.15, 1)); s = rod('Stem', (0, 0.01, -0.02), (0, 0.025, -0.13), 0.016, W, verts=10)
        g = sph('Grille', 0.02, (sx * 0.03, -0.0, 0.005), G)
        o = jn(nm, [b, s, g]); o.location = (sx * 0.2, 0, 0)
    export('t24_earbuds')
def roller():
    reset()
    BRN = tmat('RollerPaint24', np.array([0.36, 0.25, 0.16])[None, None] * (0.85 + 0.3 * fbm(64, 41, (8, 16)))[..., None], 0.95)
    WD = tmat('Pole24', MK.tex_strata(64, 42, tones=(np.array([0.62, 0.44, 0.26]), np.array([0.56, 0.38, 0.22]), np.array([0.66, 0.48, 0.30])), bands=5), 0.7)
    MT = M_('RollerWire24', (0.70, 0.72, 0.75), 0.3, 0.9); GR = M_('RollerGrip24', (0.15, 0.15, 0.17), 0.7)
    pole = rod('Pole', (0, 0, 0.0), (0, 0, 1.12), 0.028, WD, verts=10)
    grip = rod('Grip', (0, 0, -0.02), (0, 0, 0.22), 0.04, GR, verts=12)
    ferrule = rod('Ferrule', (0, 0, 1.08), (0, 0, 1.2), 0.034, MT, verts=12)
    wire = [rod('Wire', (0, 0, 1.18), (0, 0, 1.30), 0.012, MT, verts=6), rod('Wire', (0, 0, 1.30), (0.26, 0, 1.36), 0.012, MT, verts=6),
            rod('Wire', (0.26, 0, 1.36), (0.26, 0, 1.45), 0.012, MT, verts=6)]
    sleeve = rod('Sleeve', (0.27, 0, 1.45), (-0.25, 0, 1.45), 0.075, BRN, verts=18)
    noise_verts(sleeve, 0.004, 5, 30)
    caps = [rod('Cap', (x, 0, 1.45), (x + d, 0, 1.45), 0.05, MT, verts=12) for x, d in [(0.27, 0.02), (-0.25, -0.02)]]
    drips = [sph('Drip', 0.018, (x, -0.06, 1.39), BRN, scale=(1, 1, 1.8)) for x in (-0.12, 0.05, 0.18)]
    jn('Roller', [pole, grip, ferrule, *wire, sleeve, *caps, *drips])
    empty_('Grip', (0, 0, 0.1)); empty_('Roll', (0.01, 0, 1.45))
    export('t24_roller')
def tray():
    reset(); TR = M_('TrayMetal24', (0.72, 0.74, 0.76), 0.35, 0.8)
    BRN = tmat('TrayPaint24', np.array([0.36, 0.25, 0.16])[None, None] * (0.9 + 0.2 * fbm(64, 51, (8, 16)))[..., None], 0.4)
    LB = tmat('TinLabel24', np.array([0.85, 0.82, 0.72])[None, None] * np.ones((64, 64, 1)), 0.6)
    obs = []
    obs.append(MK.box('TrayBase', (0.55, 0.7, 0.02), (0, 0, 0.01), TR, bev=0.005))
    for (sz, loc) in [((0.02, 0.7, 0.1), (-0.275, 0, 0.05)), ((0.02, 0.7, 0.1), (0.275, 0, 0.05)), ((0.55, 0.02, 0.1), (0, 0.35, 0.05)), ((0.55, 0.02, 0.04), (0, -0.35, 0.02))]:
        obs.append(MK.box('TrayWall', sz, loc, TR, bev=0.004))
    pool = MK.box('Pool', (0.51, 0.36, 0.012), (0, 0.15, 0.06), BRN, bev=0.004); obs.append(pool)
    ramp = MK.box('Ramp', (0.51, 0.34, 0.012), (0, -0.17, 0.04), TR, bev=0.003); ramp.rotation_euler = (-0.12, 0, 0); apply(ramp); obs.append(ramp)
    # (review 0) the TIN reads as a paint tin (it read as a layered cake): a bare-metal can with rolled rims, a wire bail handle
    # on two ear lugs, a printed wrap-round LABEL (a brown swatch + 'DULL BROWN'), brown drips down from the rim, a paint-smeared lid
    TINM = M_('TinMetal24', (0.78, 0.79, 0.80), 0.3, 0.9)
    tin = MK.cyl('Tin', 0.13, 0.26, (0.48, 0.12, 0.13), TINM, verts=32); obs.append(tin)
    for zz in (0.006, 0.255): obs.append(tor('TinRim', 0.131, 0.008, (0.48, 0.12, zz), TINM, maj=32, mn=6))
    lab = Image.new('RGB', (512, 160), (236, 228, 206)); d = ImageDraw.Draw(lab)
    d.rectangle([0, 0, 512, 14], fill=(150, 40, 40)); d.rectangle([0, 146, 512, 160], fill=(150, 40, 40))
    for k in range(2):
        x0 = 20 + k * 256; d.rounded_rectangle([x0, 30, x0 + 70, 130], 10, fill=(94, 66, 42)); f = ImageFont.truetype(FONT, 34)
        d.text((x0 + 84, 34), 'DULL', fill=(60, 40, 26), font=f); d.text((x0 + 84, 80), 'BROWN', fill=(60, 40, 26), font=f)
    labm = tmat('TinLabel24', np.asarray(lab, np.float32) / 255.0, 0.6)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.1325, depth=0.15, location=(0.48, 0.12, 0.125), end_fill_type='NOTHING'); lb = bpy.context.object; lb.name = 'Label'
    me = lb.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.verify()
    for f_ in bm.faces:
        us = [((math.atan2(l.vert.co.y, l.vert.co.x) / (2 * PI)) % 1.0) for l in f_.loops]
        if max(us) - min(us) > 0.5: us = [u + 1 if u < 0.5 else u for u in us]
        for l, u in zip(f_.loops, us): l[uv].uv = (u * 2, (l.vert.co.z + 0.075) / 0.15)
    bm.to_mesh(me); bm.free(); smooth(lb, 60); lb.data.materials.append(labm); obs.append(lb)
    lid = MK.cyl('Lid', 0.128, 0.012, (0.48, 0.12, 0.266), TINM, verts=32); obs.append(lid)
    smear = MK.cyl('Smear', 0.09, 0.004, (0.5, 0.11, 0.274), BRN, verts=20); obs.append(smear)
    for k, a in enumerate((0.3, 1.4, 2.6, 4.0, 5.2)):
        L = 0.05 + 0.03 * (k % 3); x, y = 0.48 + 0.134 * math.cos(a), 0.12 + 0.134 * math.sin(a)
        dr = sph('Drip', 0.012, (x, y, 0.262 - L / 2), BRN, scale=(1, 1, L / 0.024), seg=10, ring=6); obs.append(dr)
    for sgn in (-1, 1): obs.append(sph('Lug', 0.016, (0.48 + sgn * 0.134, 0.12, 0.23), TINM, seg=10, ring=6))
    bail = tor('Bail', 0.135, 0.004, (0.48, 0.12, 0.23), M_('Wire24', (0.55, 0.56, 0.58), 0.4, 0.9), rot=(PI / 2, 0, 0), maj=32, mn=5)
    bm = bmesh.new(); bm.from_mesh(bail.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 0.228], context='VERTS'); bm.to_mesh(bail.data); bm.free(); obs.append(bail)
    jn('Tray', obs); export('t24_tray')

# ================================================================================================ THE BOX PILE (31)
def boxes():
    reset(); R = np.random.default_rng(2431)
    CA = tmat('Card24', card(71), 0.95); CB = tmat('Card24b', card(72, text=False) * 0.95, 0.95); TP = M_('Tape24', (0.68, 0.60, 0.44), 0.5)
    obs = []; z = 0.0
    for k in range(9):
        w, d, t = R.uniform(1.6, 1.95), R.uniform(1.15, 1.5), 0.11
        o = subdiv_box('Sheet', (w, d, t), (0, 0, 0), CA if k % 2 else CB, cuts=3, bev=0.01)
        for v in o.data.vertices: v.co.z += 0.012 * math.sin(v.co.x * 3 + k) * math.cos(v.co.y * 2)
        o.data.update(); o.rotation_euler = (0, 0, R.uniform(-0.35, 0.35)); o.location = (R.uniform(-0.12, 0.12), R.uniform(-0.1, 0.1), z + t / 2); apply(o); obs.append(o)
        # a flap edge sticking up on some sheets
        if k % 3 == 1: f = MK.box('Flap', (0.5, 0.06, 0.25), (R.uniform(-0.4, 0.4), d / 2 - 0.05, z + 0.17), CA, bev=0.01); f.rotation_euler = (0.5, 0, 0); apply(f); obs.append(f)
        z += t
    top = MK.box('TopSheet', (1.75, 1.3, 0.02), (0.02, 0.0, z + 0.01), CA, bev=0.004); top.name = 'TopSheet'; obs.append(top)
    tape = MK.box('Tape', (0.08, 1.31, 0.004), (0.3, 0, z + 0.022), TP, bev=0.0); obs.append(tape)
    pile = jn('Pile', obs)
    for p in pile.data.polygons:      # the upper face of the top sheet: its own material (a registered floor in world24)
        if p.normal.z > 0.95 and p.center.z > z + 0.015: p.material_index = len(pile.data.materials)
    pile.data.materials.append(tmat('BoxTop24', card(73), 0.95))
    for (x, y, s, rz) in [(-0.4, 1.35, 0.9, 0.2), (0.6, 1.25, 0.7, -0.3)]:
        b = subdiv_box('Box', (s, s * 0.9, s * 0.85), (x, y, s * 0.425), CB, cuts=2, bev=0.02); b.rotation_euler = (0, 0, rz); apply(b)
        tp = MK.box('Tape', (s + 0.01, 0.1, 0.004), (x, y, s * 0.85 + 0.002), TP, bev=0.0); tp.rotation_euler = (0, 0, rz); apply(tp)
        jn('Box', [b, tp])
    print('BOXTOP z', round(z + 0.02, 3))
    export('t24_boxes')

ALL = {'ledge': ledge, 'grocery': grocery, 'bag2': bag2, 'banana': banana, 'peel': peel, 'rag': rag, 'keys': keys, 'earbuds': earbuds,
       'roller': roller, 'tray': tray, 'boxes': boxes}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(ALL)): ALL[k]()
