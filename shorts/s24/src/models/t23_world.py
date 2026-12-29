# #23 "Never Look Back": THE WORLD + PROPS (world part). Real scale (1 u = 1 m; R6 Daniel 2.24, Mia 1.73, the Pike rig ~2.9).
# Blender Z-up, FRONT = -Y (= +Z in three.js), origin = the ground centre unless noted. web/story/m23/world23.js places + rigs them.
#   t23_church    THE CHURCH: a stone TOWER (6.4 x 6.4, origin = the tower's base centre on the square) with a pointed-arch door,
#                 a glowing lancet, CLOCK faces on all four sides (z 13.2), an open BELFRY with a bronze bell, an octagonal lantern
#                 stage and a corbelled CROWN platform (7.6 x 7.6) whose top is at z 22.4 (= world y 26.9 on the 4.5 m square:
#                 the NEST sits on it); behind it (+Y = north) the NAVE (10 x 22, buttresses, 4 tall lancets a side, slate roof,
#                 a five-sided apse). Glass: 'Stained23' (leaded colour panes, world23 makes it glow). Empty 'TowerTop'.
#   t23_cover     a round iron DRAIN COVER: 'Lid' (r 1.15, 0.09 thick: a rim ring, a raised grid of bars over dark slots, two
#                 lifting slots, a cast boss; origin = the lid's top-centre plane) and 'Frame' (the flush frame ring r 1.1..1.32).
#   t23_bars      the IRON BARS bolted over a cover (35): 5 flat bars + 2 cross straps on a band ring r 1.36, 8 hex bolts, a hasp
#                 + padlock. Origin = the ground centre (sits on the frame, 0.11 tall).
#   t23_briefcase Mr. Pike's brown leather briefcase 0.72 x 0.17 x 0.52 (handle, brass latches, piping). Empty 'Grip' (handle).
#   t23_backpack  Zoe's PINK backpack 0.66 x 0.3 x 0.78 (front pocket, zips, top loop, padded shoulder straps). Origin = the
#                 centre of the back panel (the face that rests on the torso). Empty 'Loop'.
#   t23_shoe      Mia's small YELLOW shoe (a strap shoe: white sole, toe cap, strap + button) 0.30 x 0.46 x 0.22. Origin = sole centre.
#   t23_breadbag  Mom's brown PAPER BREAD BAG 0.44 x 0.28 x 0.62 (folded rim, two baguettes sticking out). Empty 'Grip'.
#   t23_broom     a townsfolk BROOM 2.3 long (wood handle, straw head bound with red twine). Origin = the handle's top end; the
#                 broom hangs along -Z. Empty 'Grip'.
#   t23_loaf      a normal crusty LOAF 0.56 long (scored batard). t23_bigloaf: THE BEST BREAD, 1.2 long (the baker holds it up).
#   t23_neckbrace Grandpa's big white NECK BRACE: a foam collar (outer r 0.44, inner r 0.28, 0.3 tall) with a chin cup, a velcro
#                 strap and air holes. Origin = the collar's bottom centre.
#   t23_hookrail  a wooden rail with 3 iron hooks (the fishing net hangs on it in 16), 2.4 long. Origin = the rail's back centre.
# Run: python3 src/models/t23_world.py [church cover bars briefcase backpack shoe breadbag broom loaf neckbrace hookrail]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from houses import *
import houses as HK
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def pm(name, rgb, rough=0.55, metal=0.0, emit=None, es=0.0):
    m = mat(name, rgb, rough); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m
def TM(name, arr, rough=0.7): return HK.tmat(name, np.clip(np.asarray(arr, np.float32), 0, 1).copy(), rough)
def IMG(name, pil, rough=0.6):
    a = np.asarray(pil.convert('RGB'), np.float32)[::-1] / 255.0
    return HK.tmat(name, a.copy(), rough)
def sph(r, loc, m, scale=(1, 1, 1), seg=24, ring=14):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=(0, 0, 0))
    o = bpy.context.object; o.scale = scale; apply(o); o.location = loc; apply(o); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def cy(r, h, loc, m, verts=24, rot=(0, 0, 0), bev=0.0, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=(0, 0, 0))
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=(0, 0, 0))
    o = bpy.context.object
    if bev:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bev; md.segments = 2; md.limit_method = 'ANGLE'; bpy.ops.object.modifier_apply(modifier='bv')
    o.rotation_euler = rot; o.location = loc; apply(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); o.data.materials.append(m); return o
def rb(size, loc, m, bev=0.02, segs=2, rz=0.0, rx=0.0, ry=0.0):
    o = box('b', size, (0, 0, 0), m, bevel=bev, segs=segs)
    o.rotation_euler = (rx, ry, rz); o.location = loc; apply(o); return o
def torus(R, r, loc, m, rot=(0, 0, 0), maj=32, mn=10):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=maj, minor_segments=mn, location=(0, 0, 0))
    o = bpy.context.object; o.rotation_euler = rot; o.location = loc; apply(o); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def tube(pts, r, m, verts=8):
    """a round rod through a polyline of points"""
    objs = []
    for a, b in zip(pts, pts[1:]):
        a, b = Vector(a), Vector(b); d = b - a; L = d.length
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=L, location=(0, 0, 0))
        o = bpy.context.object; o.matrix_world = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); apply(o)
        o.data.materials.append(m); objs.append(o)
        objs.append(sph(r, tuple(b), m, seg=verts, ring=max(4, verts // 2)))
    return join(objs, 'tube')
def node(objs, name, parent=None):
    o = join(objs, name)
    if parent: o.parent = parent
    return o
def done(name):
    export(name)

# ------------------------------------------------------------------------------------------------ textures
def ashlar(base, seed, n=256, rows=8, per=3, mortar=(0.5, 0.47, 0.42)):
    """dressed stone courses: big rectangular blocks, chipped edges, lichen + weather streaks"""
    col = HK.brick_tex(base, seed, n=n, rows=rows, per=per, mortar=mortar)
    col = col * (1 + 0.07 * HK.pn(n, n, 4, 40, seed + 9))[..., None]        # vertical rain streaks
    lich = np.clip(HK.pn(n, n, 12, 12, seed + 11) - 1.4, 0, 1)[..., None]
    return col * (1 - 0.35 * lich) + lich * 0.35 * np.array([0.45, 0.5, 0.36])[None, None]
def slate(seed, n=256):
    return HK.shingle_tex((0.30, 0.33, 0.40), seed, n=n, rows=8)
def wood(base, seed, n=128):
    return HK.plank_tex(base, seed, n=n, planks=5)
def leather(base, seed, n=128):
    b = np.array(base); m = 1 + 0.05 * HK.pn(n, n, 60, 60, seed) + 0.04 * HK.pn(n, n, 8, 8, seed + 1)
    return b[None, None] * m[..., None]
def fabric(base, seed, n=128, weave=32):
    b = np.array(base); y, x = np.mgrid[0:n, 0:n]
    w = 0.94 + 0.06 * ((np.sin(x / n * 2 * PI * weave) * np.sin(y / n * 2 * PI * weave)) > 0)
    return b[None, None] * (w * (1 + 0.04 * HK.pn(n, n, 20, 20, seed)))[..., None]
def crust(base, seed, n=128):
    b = np.array(base); m = 1 + 0.12 * HK.pn(n, n, 10, 10, seed) + 0.06 * HK.pn(n, n, 50, 50, seed + 1)
    flour = np.clip(HK.pn(n, n, 6, 6, seed + 2) - 0.8, 0, 1)[..., None]
    c = b[None, None] * m[..., None]; return c * (1 - 0.5 * flour) + flour * 0.5 * np.array([0.95, 0.92, 0.85])[None, None]

# ================================================================================================ THE CHURCH
def church():
    reset()
    S = TM('Stone23', ashlar((0.66, 0.62, 0.55), 3), 0.92)
    S2 = TM('StoneTrim23', ashlar((0.74, 0.70, 0.62), 5, rows=4, per=2), 0.9)
    SL = TM('Slate23', slate(7), 0.75)
    WD = TM('Door23', wood((0.42, 0.24, 0.12), 2), 0.7)
    IRON = pm('Iron23', (0.08, 0.08, 0.09), 0.45, 0.7)
    BRZ = pm('Bronze23', (0.55, 0.38, 0.16), 0.35, 0.9)
    DARK = pm('Shadow23', (0.03, 0.03, 0.035), 1.0)
    # stained glass: leaded panes in jewel colours (world23 sets emissive = map)
    sg = Image.new('RGB', (128, 256), (30, 30, 30)); d = ImageDraw.Draw(sg); rr = np.random.default_rng(4)
    cols = [(200, 50, 40), (40, 90, 190), (230, 180, 40), (60, 150, 70), (150, 60, 160), (240, 140, 50)]
    for j in range(8):
        for i in range(4):
            c = cols[int(rr.integers(0, len(cols)))]; d.rectangle([i * 32 + 3, j * 32 + 3, i * 32 + 29, j * 32 + 29], fill=c)
    d.ellipse([24, 8, 104, 88], fill=(240, 200, 90), outline=(30, 30, 30), width=5)
    GL = IMG('Stained23', sg, 0.3)
    # clock dial
    dial = Image.new('RGB', (256, 256), (40, 46, 60)); d = ImageDraw.Draw(dial)
    d.ellipse([8, 8, 248, 248], fill=(245, 240, 225), outline=(200, 170, 80), width=10)
    for k in range(12):
        a = k / 12 * 2 * PI; r0, r1 = 92, 112 if k % 3 == 0 else 104
        d.line([128 + r0 * math.sin(a), 128 - r0 * math.cos(a), 128 + r1 * math.sin(a), 128 - r1 * math.cos(a)], fill=(20, 20, 24), width=9 if k % 3 == 0 else 5)
    DIAL = IMG('Dial23', dial, 0.5)
    P = []
    TW, TH = 6.4, 15.5                       # tower width, stone body height
    hw = TW / 2
    # --- TOWER body + plinth + string courses
    P.append(tb((TW, TW, TH), (0, 0, TH / 2), S, 0.25))
    P.append(tb((TW + 0.5, TW + 0.5, 0.8), (0, 0, 0.4), S2, 0.25))
    for z in (5.6, 11.0):
        P.append(tb((TW + 0.3, TW + 0.3, 0.32), (0, 0, z), S2, 0.25))
    # corner buttresses (stepped)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for k, (h, w) in enumerate(((7.0, 1.3), (11.5, 0.95))):
                P.append(tb((w, w, h), (sx * (hw + w / 2 - 0.35), sy * (hw + w / 2 - 0.35), h / 2), S2, 0.25))
                cap = rb((w + 0.08, w + 0.08, 0.5), (sx * (hw + w / 2 - 0.35), sy * (hw + w / 2 - 0.35), h + 0.1), S2, 0.06)
                P.append(cap)
    tower = node(P, 'Tower')
    # --- the DOOR (front, -Y): a pointed arch, two plank leaves, iron straps, a stone surround + 3 steps
    P = []
    def arch_pts(w, h, spring, n=10):
        pts = [(-w / 2, 0), (-w / 2, spring)]
        R = w * 0.8
        for k in range(n + 1):           # pointed arch from two arcs (centres at +-(R - w/2))
            u = k / n
            if u <= 0.5:
                a = math.acos((w / 2 - 0 + (R - w)) / R) if False else None
        # simpler: a parametric gothic arch
        pts = [(-w / 2, 0), (-w / 2, spring)]
        for k in range(1, n):
            u = k / n; x = -w / 2 + w * u; t = 1 - abs(2 * u - 1)
            pts.append((x, spring + (h - spring) * math.sin(t * PI / 2) ** 0.8))
        pts += [(w / 2, spring), (w / 2, 0)]
        return pts
    def arch_slab(w, h, spring, depth, y, m, name):
        pts = arch_pts(w, h, spring)
        me = bpy.data.meshes.new(name); bm = bmesh.new()
        a = [bm.verts.new((x, y - depth / 2, z)) for x, z in pts]; b = [bm.verts.new((x, y + depth / 2, z)) for x, z in pts]
        bm.faces.new(a); bm.faces.new(b[::-1])
        for i in range(len(pts)):
            j = (i + 1) % len(pts); bm.faces.new((a[i], a[j], b[j], b[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return uvp(o, 0.5)
    yF = -hw
    P.append(arch_slab(3.4, 5.0, 3.4, 0.5, yF - 0.2, S2, 'surround'))
    P.append(arch_slab(2.7, 4.5, 3.0, 0.2, yF - 0.37, DARK, 'reveal'))
    door = node(P, 'DoorArch')
    P = []
    for sx in (-1, 1):
        P.append(tb((1.28, 0.12, 3.0), (sx * 0.66, yF - 0.5, 1.5), WD, 0.02))
        for z in (0.7, 1.6, 2.5):
            P.append(rb((1.0, 0.04, 0.1), (sx * 0.62, yF - 0.58, z), IRON, 0.01))
        P.append(torus(0.12, 0.025, (sx * 0.2, yF - 0.6, 1.4), IRON, rot=(PI / 2, 0, 0), maj=16, mn=6))
    P.append(arch_slab(2.56, 4.4, 3.0, 0.12, yF - 0.5, WD, 'tympanum'))
    for k in range(3):
        P.append(tb((4.2 - k * 0.4, 0.55, 0.18), (0, yF - 0.45 - 1.1 + k * 0.5, 0.09 + k * 0.18), S2, 0.03))
    node(P, 'Door')
    # --- the lancet over the door + small slit windows on the sides
    P = []
    for (x, y, rz) in ((0, yF, 0), (hw, 0, PI / 2), (-hw, 0, -PI / 2), (0, hw, PI)):
        o = arch_slab(1.3, 3.2, 2.2, 0.16, -0.06, GL, 'lancet'); o.location = (0, 0, 7.0); apply(o)
        f = arch_slab(1.7, 3.6, 2.4, 0.3, -0.02, S2, 'lancetf'); f.location = (0, 0, 6.8); apply(f)
        g = join([f, o], 'l'); g.matrix_world = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Translation((0, 0, 0)) ; apply(g)
        # nudge outward along its face normal
        n = Vector((math.sin(rz), -math.cos(rz), 0)) * 0.0
        P.append(g)
    node(P, 'Lancets')
    # --- CLOCK faces (4 sides, z 13.2): dial disc + bezel + two hands (fixed at ~6:50: the dusk)
    P = []
    for k in range(4):
        rz = k * PI / 2
        parts = [cy(1.32, 0.12, (0, -hw - 0.08, 13.2), DIAL, verts=40, rot=(PI / 2, 0, 0)),
                 torus(1.34, 0.09, (0, -hw - 0.14, 13.2), BRZ, rot=(PI / 2, 0, 0), maj=40, mn=8)]
        # dial UV: planar
        o = parts[0]; me = o.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
        for f in bm.faces:
            for l in f.loops:
                c = l.vert.co; l[uvl].uv = ((c.x / 2.64) + 0.5, ((c.z - 13.2) / 2.64) + 0.5)
        bm.to_mesh(me); bm.free()
        hm = rb((0.13, 0.05, 0.75), (0, 0, 0), IRON, 0.01); hm.matrix_world = Matrix.Translation((0, -hw - 0.2, 13.2)) @ Matrix.Rotation(0.52, 4, 'Y') @ Matrix.Translation((0, 0, 0.32)); apply(hm)
        mm = rb((0.09, 0.05, 1.05), (0, 0, 0), IRON, 0.01); mm.matrix_world = Matrix.Translation((0, -hw - 0.23, 13.2)) @ Matrix.Rotation(-2.0, 4, 'Y') @ Matrix.Translation((0, 0, 0.45)); apply(mm)
        hub = cy(0.12, 0.08, (0, -hw - 0.26, 13.2), BRZ, verts=16, rot=(PI / 2, 0, 0))
        g = join(parts + [hm, mm, hub], 'c'); g.matrix_world = Matrix.Rotation(rz, 4, 'Z'); apply(g); P.append(g)
    node(P, 'Clock')
    # --- BELFRY (z 15.5 .. 19.5): corner piers + twin pointed openings each side, louvers, the bell
    P = []
    BW = 6.0; bh = BW / 2; z0, z1 = TH, TH + 4.0
    P.append(tb((BW + 0.6, BW + 0.6, 0.35), (0, 0, z0 + 0.17), S2, 0.25))
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.append(tb((1.1, 1.1, 4.0), (sx * (bh - 0.55), sy * (bh - 0.55), z0 + 2.0), S, 0.25))
    for k in range(4):
        rz = k * PI / 2; parts = []
        parts.append(tb((0.5, 0.6, 4.0), (0, -bh + 0.3, z0 + 2.0), S, 0.25))                         # mid mullion
        for sx in (-1, 1):
            parts.append(arch_slab(1.6, 3.3, 2.3, 0.1, -bh + 0.55, DARK, 'bo'))
            parts[-1].location = (sx * 1.15, 0, z0 + 0.35); apply(parts[-1])
            for j in range(6):
                l = rb((1.5, 0.06, 0.24), (sx * 1.15, -bh + 0.42, z0 + 0.8 + j * 0.38), WD, 0.01, rx=-0.5); parts.append(l)
        parts.append(tb((BW, 0.6, 0.9), (0, -bh + 0.3, z1 - 0.45), S, 0.25))                           # lintel band
        g = join(parts, 'bf'); g.matrix_world = Matrix.Rotation(rz, 4, 'Z'); apply(g); P.append(g)
    belf = node(P, 'Belfry')
    bell = lathe('Bell', [(0.02, 0), (0.95, 0.0), (0.9, 0.15), (0.7, 0.6), (0.6, 1.2), (0.55, 1.5), (0.35, 1.7), (0.02, 1.75)], BRZ, segs=32, loc=(0, 0, z0 + 1.2))
    yoke = rb((1.6, 0.25, 0.25), (0, 0, z0 + 3.1), WD, 0.03)
    node([bell, yoke], 'Bell')
    # --- cornice + octagonal LANTERN stage (z 19.5 .. 21.4) + the corbelled CROWN (top z 22.4)
    P = []
    P.append(tb((BW + 0.7, BW + 0.7, 0.4), (0, 0, z1 + 0.2), S2, 0.25))
    oc = cy(3.0, 1.9, (0, 0, z1 + 0.4 + 0.95), S, verts=8, rot=(0, 0, PI / 8)); uvp(oc, 0.5); P.append(oc)
    for k in range(8):                       # little blind arches on the lantern
        a = k * PI / 4; r = 2.82
        o = arch_slab(0.9, 1.4, 0.9, 0.08, 0, DARK, 'oa'); o.matrix_world = Matrix.Translation((r * math.sin(a), -r * math.cos(a), z1 + 0.6)) @ Matrix.Rotation(a, 4, 'Z'); apply(o); P.append(o)
    zc = z1 + 2.3                            # corbels (machicolations) stepping out to the crown slab
    for k in range(28):
        side = k // 7; i = k % 7; u = -3.0 + i
        rz = side * PI / 2
        o = tb((0.45, 0.8, 0.6), (u, -3.4, zc - 0.05), S2, 0.25); o.matrix_world = Matrix.Rotation(rz, 4, 'Z') @ o.matrix_world; apply(o); P.append(o)
    P.append(tb((6.2, 6.2, 0.6), (0, 0, zc - 0.1), S, 0.25))
    P.append(tb((7.6, 7.6, 0.5), (0, 0, 22.4 - 0.25), S2, 0.25))
    node(P, 'Crown')
    empty('TowerTop', (0, 0, 22.4))
    # --- THE NAVE (behind the tower, +Y): walls, buttresses, lancets, slate roof, gable, apse
    P = []
    NW, NL, NH = 10.0, 22.0, 9.0; y0 = hw - 0.4; y1 = y0 + NL; nw = NW / 2
    P.append(tb((NW, NL, NH), (0, (y0 + y1) / 2, NH / 2), S, 0.25))
    P.append(tb((NW + 0.4, NL + 0.4, 0.7), (0, (y0 + y1) / 2, 0.35), S2, 0.25))
    P.append(tb((NW + 0.3, NL + 0.2, 0.3), (0, (y0 + y1) / 2, NH - 0.15), S2, 0.25))
    for j in range(5):
        y = y0 + 2.0 + j * 4.5
        for sx in (-1, 1):
            P.append(tb((1.0, 0.9, 6.8), (sx * (nw + 0.45), y, 3.4), S2, 0.25))
            cap = rb((1.04, 0.95, 1.2), (sx * (nw + 0.45), y, 7.1), S2, 0.05, ry=sx * 0.5); P.append(cap)
    glass = []
    for j in range(4):
        y = y0 + 4.25 + j * 4.5
        for sx in (-1, 1):
            o = arch_slab(1.4, 4.2, 3.0, 0.12, 0, GL, 'nl'); o.matrix_world = Matrix.Translation((sx * (nw + 0.02), y, 2.6)) @ Matrix.Rotation(sx * PI / 2, 4, 'Z'); apply(o); glass.append(o)
            f = arch_slab(1.8, 4.6, 3.2, 0.12, 0, S2, 'nf'); f.matrix_world = Matrix.Translation((sx * (nw - 0.02), y, 2.4)) @ Matrix.Rotation(sx * PI / 2, 4, 'Z'); apply(f); P.append(f)
    # gable walls (prisms) front + back
    gp = [(-nw, NH), (nw, NH), (0, NH + 6.5)]
    for y in (y0 + 0.2, y1 - 0.2):
        me = bpy.data.meshes.new('gab'); bm = bmesh.new()
        a = [bm.verts.new((x, y - 0.2, z)) for x, z in gp]; b = [bm.verts.new((x, y + 0.2, z)) for x, z in gp]
        bm.faces.new(a); bm.faces.new(b[::-1])
        for i in range(3):
            j = (i + 1) % 3; bm.faces.new((a[i], a[j], b[j], b[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new('gab', me); bpy.context.collection.objects.link(o); o.data.materials.append(S); uvp(o, 0.25); P.append(o)
    # rose window on the back gable
    P.append(cy(1.5, 0.2, (0, y1 + 0.02, NH + 2.2), S2, verts=32, rot=(PI / 2, 0, 0)))
    glass.append(cy(1.2, 0.24, (0, y1 + 0.04, NH + 2.2), GL, verts=32, rot=(PI / 2, 0, 0)))
    nave = node(P, 'Nave')
    node(glass, 'NaveGlass')
    # roof: two slate planes with thickness + a ridge
    P = []
    ang = math.atan2(6.5, nw); sl = math.hypot(nw + 0.6, 6.5 + 0.6 * math.tan(ang))
    for sx in (-1, 1):
        o = tb((sl, NL + 1.0, 0.25), (0, 0, 0), SL, 0.02); uvp(o, 0.3)
        o.matrix_world = Matrix.Translation((sx * (nw + 0.6) / 2 - sx * 0.05, (y0 + y1) / 2, NH + 6.5 / 2 - 0.15)) @ Matrix.Rotation(-sx * ang, 4, 'Y'); apply(o); P.append(o)
    P.append(cy(0.22, NL + 1.1, (0, (y0 + y1) / 2, NH + 6.55), pm('Ridge23', (0.22, 0.22, 0.25), 0.6), verts=10, rot=(PI / 2, 0, 0)))
    # a cross on the back gable
    P.append(rb((0.22, 0.22, 1.6), (0, y1, NH + 7.2), IRON, 0.02)); P.append(rb((0.9, 0.22, 0.22), (0, y1, NH + 7.4), IRON, 0.02))
    node(P, 'Roof')
    # apse: a half octagon behind the nave + its conical slate roof
    P = []
    for k in range(5):
        a = -PI / 2 + k * PI / 4; r = 4.0
        o = tb((3.3, 0.8, 7.0), (0, 0, 3.5), S, 0.25); o.matrix_world = Matrix.Translation((r * math.sin(a), y1 + r * math.cos(a) - 0.4, 0)) @ Matrix.Rotation(-a, 4, 'Z') @ o.matrix_world; apply(o); P.append(o)
    ap = cy(4.7, 3.5, (0, y1 - 0.4, 7.0 + 1.75), SL, verts=8, r2=0.3, rot=(0, 0, PI / 8)); uvp(ap, 0.3)
    P.append(ap)
    node(P, 'Apse')
    done('t23_church')

# ================================================================================================ DRAIN COVER
def cover():
    reset()
    IRN = pm('CoverIron23', (0.20, 0.21, 0.23), 0.45, 0.75)
    SLOT = pm('CoverSlot23', (0.02, 0.02, 0.025), 1.0)
    RIM = pm('CoverRim23', (0.25, 0.26, 0.28), 0.4, 0.8)
    R, T = 1.15, 0.09
    P = []
    # the base disc (its top = the slot bottoms, dark) + the outer rim ring (raised) + an inner ring
    P.append(cy(R, T, (0, 0, -T / 2 - 0.01), SLOT, verts=48))
    side = cy(R, T, (0, 0, -T / 2), IRN, verts=48, bev=0.012)
    P.append(torus(R - 0.07, 0.065, (0, 0, -0.03), RIM, maj=48, mn=8))
    P.append(torus(0.78, 0.05, (0, 0, -0.025), RIM, maj=40, mn=8))
    # raised grid of bars across the middle (slots between them)
    bars = []
    for k in range(-6, 7):
        x = k * 0.115
        L = 2 * math.sqrt(max(0, 0.78 ** 2 - x ** 2)) - 0.02
        if L > 0.1: bars.append(rb((0.05, L, 0.05), (x, 0, -0.028), IRN, 0.008))
    for k in range(-3, 4):
        y = k * 0.22
        L = 2 * math.sqrt(max(0, 0.78 ** 2 - y ** 2)) - 0.02
        if L > 0.1: bars.append(rb((L, 0.07, 0.05), (0, y, -0.028), IRN, 0.008))
    # the band between the rings: radial ribs (16) over the dark band, two lifting slots stay dark
    for k in range(16):
        a = k / 16 * 2 * PI
        if k in (0, 8): continue
        r = (0.78 + R - 0.07) / 2
        o = rb((0.06, 0.28, 0.05), (0, 0, 0), IRN, 0.008); o.matrix_world = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, r, -0.028)); apply(o); bars.append(o)
    boss = cy(0.16, 0.06, (0, 0, -0.025), RIM, verts=20, bev=0.01)
    lid = node(P + [side, boss] + bars, 'Lid')
    # the frame: a flush ring r 1.1 .. 1.32 with a bevelled inner lip (sits on the road, top z 0.012)
    fr = lathe('Frame', [(1.1, -0.12), (1.1, -0.01), (1.13, 0.012), (1.3, 0.012), (1.32, -0.01), (1.32, -0.12)], RIM, segs=48)
    done('t23_cover')

def bars():
    reset()
    IRN = pm('BarIron23', (0.13, 0.13, 0.15), 0.5, 0.7)
    BOLT = pm('BarBolt23', (0.42, 0.40, 0.36), 0.35, 0.9)
    LOCK = pm('BarLock23', (0.70, 0.55, 0.22), 0.3, 0.9)
    P = []
    P.append(torus(1.36, 0.06, (0, 0, 0.06), IRN, maj=48, mn=8))
    for k in range(-2, 3):                                  # 5 flat bars N-S
        x = k * 0.5; L = 2 * math.sqrt(1.36 ** 2 - x ** 2)
        P.append(rb((0.14, L, 0.06), (x, 0, 0.09), IRN, 0.015))
    for y in (-0.55, 0.55):                                 # 2 cross straps E-W
        L = 2 * math.sqrt(1.36 ** 2 - y ** 2)
        P.append(rb((L, 0.12, 0.05), (0, y, 0.115), IRN, 0.015))
    for k in range(8):                                      # 8 hex bolts through lugs into the cobbles
        a = k / 8 * 2 * PI + PI / 8; x, y = 1.5 * math.cos(a), 1.5 * math.sin(a)
        lug = rb((0.32, 0.22, 0.05), (0, 0, 0), IRN, 0.02); lug.matrix_world = Matrix.Translation((1.42 * math.cos(a), 1.42 * math.sin(a), 0.03)) @ Matrix.Rotation(a, 4, 'Z'); apply(lug); P.append(lug)
        P.append(cy(0.07, 0.07, (x, y, 0.085), BOLT, verts=6, bev=0.006))
        P.append(cy(0.09, 0.015, (x, y, 0.055), BOLT, verts=16))
    P.append(rb((0.3, 0.12, 0.2), (0.25, 0, 0.2), IRN, 0.02))  # hasp
    lk = rb((0.24, 0.1, 0.22), (0.25, -0.12, 0.08), LOCK, 0.03)
    sh = torus(0.08, 0.018, (0.25, -0.12, 0.22), IRN, rot=(PI / 2, 0, 0), maj=16, mn=6)
    node(P + [lk, sh], 'Bars')
    done('t23_bars')

# ================================================================================================ SMALL PROPS
def briefcase():
    reset()
    LE = TM('Leather23', leather((0.36, 0.20, 0.10), 1), 0.55)
    LE2 = pm('LeatherDark23', (0.22, 0.12, 0.06), 0.6)
    BR = pm('Brass23', (0.82, 0.62, 0.25), 0.3, 0.9)
    W, D, H = 0.72, 0.17, 0.52
    P = [rb((W, D, H), (0, 0, H / 2), LE, 0.04, 3)]
    P.append(rb((W + 0.012, D + 0.012, 0.03), (0, 0, H * 0.72), LE2, 0.01))           # the lid seam piping
    for sx in (-1, 1):
        P.append(rb((0.07, 0.03, 0.07), (sx * 0.2, -D / 2 - 0.01, H * 0.72), BR, 0.01))  # latches
        P.append(rb((0.05, 0.03, 0.035), (sx * 0.2, -D / 2 - 0.01, H * 0.64), BR, 0.008))
        P.append(rb((0.05, D * 0.7, 0.05), (sx * 0.12, 0, H + 0.01), BR, 0.01))         # handle lugs
        for z in (0.0,):
            for sy in (-1, 1): P.append(cy(0.025, 0.02, (sx * (W / 2 - 0.05), sy * (D / 2 - 0.04), 0.0), BR, verts=12))  # feet
    hd = tube([(-0.12, 0, H + 0.03), (-0.1, 0, H + 0.1), (0.1, 0, H + 0.1), (0.12, 0, H + 0.03)], 0.022, LE2, verts=10)
    node(P + [hd], 'Briefcase')
    empty('Grip', (0, 0, H + 0.1))
    done('t23_briefcase')

def backpack():
    reset()
    PK = TM('Pink23', fabric((0.95, 0.45, 0.66), 2), 0.8)
    PK2 = TM('PinkDark23', fabric((0.80, 0.28, 0.50), 3), 0.8)
    ZP = pm('Zip23', (0.92, 0.92, 0.95), 0.4, 0.5)
    W, D, H = 0.66, 0.30, 0.78
    # origin = the centre of the back panel; the bag extends +Y (behind the wearer = three -Z ... the back of the torso faces +Y)
    P = [rb((W, D, H * 0.9), (0, D / 2, 0), PK, 0.12, 4)]
    top = sph(W / 2, (0, D / 2, H * 0.42), PK, scale=(1, D / W * 0.98, 0.55), seg=24, ring=12); P.append(top)
    P.append(rb((W * 0.78, 0.12, H * 0.42), (0, D + 0.04, -H * 0.16), PK2, 0.06, 3))  # front pocket
    P.append(rb((W * 0.7, 0.02, 0.02), (0, D + 0.1, H * 0.04), ZP, 0.005))              # pocket zip
    zt = torus(W * 0.46, 0.012, (0, D / 2, H * 0.12), ZP, rot=(PI / 2, 0, 0), maj=32, mn=6)
    zt.scale = (1, 1, 1); P.append(zt)
    for sx in (-1, 1):                                                                   # side mesh pockets
        P.append(rb((0.06, D * 0.7, H * 0.36), (sx * (W / 2 + 0.02), D / 2, -H * 0.22), PK2, 0.03))
    pack = node(P, 'Pack')
    # padded shoulder straps on the back side (-Y), from the top to the bottom corners
    S = []
    for sx in (-1, 1):
        S.append(tube([(sx * 0.16, 0.02, H * 0.36), (sx * 0.2, -0.1, H * 0.25), (sx * 0.22, -0.12, -H * 0.05), (sx * 0.26, -0.05, -H * 0.38), (sx * 0.27, 0.03, -H * 0.42)], 0.045, PK2, verts=8))
    lp = torus(0.07, 0.016, (0, D / 2, H * 0.47 + 0.02), PK2, rot=(0, PI / 2, 0), maj=14, mn=6)
    node(S + [lp], 'Straps')
    empty('Loop', (0, D / 2, H * 0.47 + 0.09))
    done('t23_backpack')

def shoe():
    reset()
    YL = TM('ShoeYellow23', leather((0.98, 0.80, 0.12), 4), 0.5)
    WH = pm('ShoeSole23', (0.95, 0.94, 0.9), 0.7)
    BT = pm('ShoeButton23', (0.9, 0.35, 0.25), 0.4)
    L, Wd = 0.46, 0.30
    P = [rb((Wd, L, 0.07), (0, 0, 0.035), WH, 0.03, 3)]
    up = rb((Wd - 0.03, L - 0.06, 0.13), (0, 0.01, 0.13), YL, 0.05, 3); P.append(up)
    toe = sph(Wd / 2 - 0.015, (0, -L / 2 + 0.11, 0.1), YL, scale=(1, 1.05, 0.62)); P.append(toe)
    heel = rb((Wd - 0.05, 0.12, 0.17), (0, L / 2 - 0.09, 0.15), YL, 0.04); P.append(heel)
    op = cy(0.09, 0.02, (0, 0.06, 0.2), pm('ShoeInside23', (0.35, 0.22, 0.1), 0.9), verts=20); op.scale = (1, 1.5, 1); apply(op); P.append(op)
    strap = rb((Wd + 0.01, 0.06, 0.03), (0, -0.04, 0.205), YL, 0.012); P.append(strap)
    P.append(cy(0.028, 0.02, (Wd / 2 + 0.008, -0.04, 0.19), BT, verts=12, rot=(0, PI / 2, 0)))
    node(P, 'Shoe')
    done('t23_shoe')

def breadbag():
    reset()
    PB = TM('Paper23', crust((0.78, 0.62, 0.40), 5) * 0.0 + leather((0.80, 0.64, 0.42), 6), 0.85)
    BC = TM('BreadCrust23', crust((0.80, 0.52, 0.22), 7), 0.7)
    W, D, H = 0.44, 0.28, 0.62
    P = [rb((W, D, H), (0, 0, H / 2), PB, 0.03, 2)]
    P.append(rb((W + 0.02, D + 0.02, 0.07), (0, 0, H - 0.02), PB, 0.015))     # folded rim
    for sx in (-1, 1):
        P.append(rb((0.01, D * 0.6, H * 0.8), (sx * (W / 2 + 0.002), 0, H * 0.45), pm('PaperFold23', (0.62, 0.48, 0.3), 0.9), 0.003))  # side gussets
    B = []   # two BAGUETTES (REVIEW 0: carved scoring, they were wooden-looking rods with white tabs)
    SC = TM('BreadScore23', crust((0.93, 0.76, 0.46), 14) * 1.02, 0.85)
    for (x, a, ln) in ((-0.08, 0.18, 0.62), (0.09, -0.22, 0.56)):
        o = scored_bread(ln, 0.058, 4, BC, SC, flat=1.0, ang=0.5, name='bg')
        # lying along Y with its bottom on z 0: stand it up along Z (its scored top facing the bag front, -Y), centre on the origin
        o.location = (0, 0, -0.058); apply(o); o.rotation_euler = (PI / 2, 0, 0); apply(o)
        o.matrix_world = Matrix.Translation((x, 0.02, H + ln * 0.18)) @ Matrix.Rotation(a, 4, 'Y'); apply(o); B.append(o)
    node(P + B, 'BreadBag')
    empty('Grip', (0, 0, H - 0.05))
    done('t23_breadbag')

def broom():
    reset()
    WD = TM('BroomWood23', wood((0.6, 0.42, 0.24), 8), 0.6)
    ST = TM('Straw23', HK.plank_tex((0.86, 0.72, 0.36), 9, planks=24).transpose(1, 0, 2), 0.9)
    TW = pm('Twine23', (0.75, 0.15, 0.12), 0.8)
    P = [cy(0.03, 1.7, (0, 0, -0.85), WD, verts=12)]
    hd = cy(0.12, 0.6, (0, 0, -1.95), ST, verts=16, r2=0.06); hd.scale = (1.5, 0.55, 1); apply(hd); P.append(hd)
    tip = cy(0.19, 0.08, (0, 0, -2.27), ST, verts=16); tip.scale = (1.0, 0.36, 1); apply(tip); P.append(tip)
    for z in (-1.72, -1.84):
        b = cy(0.1, 0.035, (0, 0, z), TW, verts=16); b.scale = (1.05, 0.6, 1); apply(b); P.append(b)
    P.append(sph(0.04, (0, 0, 0.0), WD))
    node(P, 'Broom')
    empty('Grip', (0, 0, -0.5))
    done('t23_broom')

def scored_bread(L, R, n, BC, SC, flat=0.62, ang=0.55, name='bread', seed=0):
    """REVIEW 0: a scored loaf as ONE carved mesh (the scoring used to be white boxes standing on the crust like tiles): an ellipsoid
    with its poles at the two ends (u = round the long axis, v = along it), n diagonal SLASHES cut into the top (a groove of the pale
    golden crumb material, eased edges) each with a raised crust EAR on one side. Origin = the bottom centre (sits on z 0)."""
    import bmesh
    bpy.ops.mesh.primitive_uv_sphere_add(segments=72, ring_count=56, radius=1.0, location=(0, 0, 0))
    o = bpy.context.object; o.rotation_euler = (PI / 2, 0, 0); apply(o); o.scale = (R, L / 2, R * flat); apply(o)
    H = R * flat; bm = bmesh.new(); bm.from_mesh(o.data)
    lS, wS, dep = min(L / (n + 1) * 0.95, R * 1.5), R * 0.12, R * 0.10
    ys = [-L / 2 + L * (k + 1) / (n + 1) for k in range(n)]
    ca, sa = math.cos(ang), math.sin(ang)
    def slash(x, y, z):
        if z < H * 0.45: return None
        best = None
        for yk in ys:
            dy = y - yk; s_ = dy * ca + x * sa; t_ = -dy * sa + x * ca
            if abs(t_) > lS / 2: continue
            w = wS * max(0.0, 1 - (2 * t_ / lS) ** 2) ** 0.5
            if w <= 1e-4: continue
            q = s_ / w
            if best is None or abs(q) < abs(best): best = q
        return best
    for v in bm.verts:
        x, y, z = v.co; q = slash(x, y, z)
        if q is None: continue
        if abs(q) < 1.0: v.co.z -= dep * (1 - q * q)                       # the groove
        elif 1.0 <= q < 2.2: v.co.z += dep * 0.45 * math.sin(math.pi * (q - 1.0) / 1.2)   # the ear (one side lifted)
    for f in bm.faces:
        c = f.calc_center_median(); q = slash(c.x, c.y, c.z + (dep * 0.6))
        f.material_index = 1 if (q is not None and abs(q) < 0.85) else 0
    bm.to_mesh(o.data); bm.free(); o.data.materials.append(BC); o.data.materials.append(SC)
    bpy.ops.object.shade_smooth(); o.location = (0, 0, H); apply(o); o.name = name
    return o

def loaf(big=False):
    reset()
    BC = TM('LoafCrust23', crust((0.78, 0.48, 0.18), 10), 0.7)
    SC = TM('LoafScore23', crust((0.93, 0.76, 0.46), 13) * 1.02, 0.85)
    L = 1.2 if big else 0.56; R = L * 0.21
    o = scored_bread(L, R, 5 if big else 3, BC, SC, name='LoafBody')
    node([o], 'Loaf')
    done('t23_bigloaf' if big else 't23_loaf')

def neckbrace():
    reset()
    FM = TM('Foam23', fabric((0.96, 0.96, 0.94), 11, weave=48), 0.85)
    VL = pm('Velcro23', (0.85, 0.86, 0.88), 0.9)
    HO = pm('BraceHole23', (0.55, 0.56, 0.58), 0.9)
    Ro, Ri, H = 0.44, 0.28, 0.30
    col = lathe('Collar', [(Ri, 0), (Ro - 0.02, 0), (Ro, 0.03), (Ro, H - 0.03), (Ro - 0.02, H), (Ri + 0.02, H), (Ri, H - 0.03), (Ri, 0.03), (Ri, 0)], FM, segs=40)
    # chin cup (front, -Y): a raised scoop
    cup = sph(0.2, (0, -Ro + 0.06, H + 0.02), FM, scale=(1.2, 0.7, 0.45));
    strap = rb((0.2, 0.02, H * 0.7), (0, Ro + 0.005, H / 2), VL, 0.01)
    holes = []
    for k in range(6):
        a = PI * (0.25 + k * 0.1); holes.append(cy(0.022, 0.02, (Ro * math.cos(a), -Ro * math.sin(a) * -1 * 0 + Ro * math.sin(a) * 1, H * 0.55), HO, verts=10, rot=(PI / 2, 0, a + PI / 2)))
    node([col, cup, strap] + holes, 'Brace')
    done('t23_neckbrace')

def hookrail():
    reset()
    WD = TM('RailWood23', wood((0.45, 0.30, 0.16), 12), 0.7)
    IRN = pm('HookIron23', (0.1, 0.1, 0.11), 0.4, 0.8)
    P = [rb((2.4, 0.08, 0.18), (0, -0.04, 0), WD, 0.02)]
    for x in (-0.9, 0, 0.9):
        P.append(tube([(x, -0.06, 0.0), (x, -0.2, 0.0), (x, -0.26, 0.08), (x, -0.24, 0.16)], 0.02, IRN, verts=8))
        P.append(cy(0.03, 0.02, (x, -0.085, 0.0), IRN, verts=10, rot=(PI / 2, 0, 0)))
    node(P, 'Rail')
    done('t23_hookrail')

JOBS = {'church': church, 'cover': cover, 'bars': bars, 'briefcase': briefcase, 'backpack': backpack, 'shoe': shoe, 'breadbag': breadbag,
        'broom': broom, 'loaf': lambda: (loaf(False), loaf(True)), 'neckbrace': neckbrace, 'hookrail': hookrail}
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if a in JOBS] or list(JOBS)
    for k in want: JOBS[k]()
