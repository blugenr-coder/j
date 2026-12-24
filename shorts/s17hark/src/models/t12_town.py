# s12 "The Fog Below": the TREE-TOWN BUILDINGS (r2-buildings part, docs/MODELS_12.md 13) -> assets/t12_school.glb,
# assets/t12_shop.glb, assets/t12_party.glb. They replace the lake / s7 "house on a slab" models (cw_school, ho_shop,
# ho_party) on the SchoolDeck / ShopDeck / PartyDeck, in the style and quality of the t12 cabins (src/models/t12_houses.py):
#   t12_school  a log schoolhouse with red plank gables, a front cross-gable with 3D "SCHOOL" letters, big windows, a shed
#               porch, a bell cupola (bronze bell, pyramid roof, weathervane), a play tower + yellow slide (E, chute runs
#               forward) and a rope swing on a beam from the tower to an A-frame, knee braces from the back wall into T2.
#   t12_shop    a two-storey plank grocer: a striped awning with a scalloped valance, a big shop window, a GROCERIES name board,
#               crates of fruit on a stand and on the deck, a blade sign "SHOP" on an iron bracket, a goods hoist (beam, pulley,
#               rope + bridle, a hanging pallet with a fruit crate and sacks) out of the E loft door, knee braces into T3.
#   t12_party   a hexagonal party gazebo: a plank floor + steps, six posts with brackets, rails, a spindle frieze, a stepped
#               shingle hex roof with hip caps and a pennant, a hanging lantern, a cake table (cloth, three-tier cake, candles,
#               strawberries), plates, cups and presents. (Bunting, balloons and the lantern strings are added in JS:
#               web/story/m12/townbuildings.js, with the deck kit's own pieces.)
# HOUSE UNITS like the cabins: the JS places them at scale 1.2 (door 1.56 x 2.88; Dad is 2.70).
# Contract (Blender Z-up, front = -Y -> +Z in three): origin = floor centre at deck level. Nodes: Body, Roof, Extra (+ Cupola
# (school), Play (school), Hoist (shop), Cake (party)). Glass 'Window' (night glow), lamp glass 'LampGlass', candle flames
# 'CandleGlass' (the engine glows /glass/).
# Run: python3 src/models/t12_town.py [-- school shop party]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t12_houses import *       # the cabin kit (houses.py parts + logs, roof courses, knee braces, chimney, loft door)
from mathutils import Vector, Matrix

FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

# ------------------------------------------------------------------ helpers
def stripe_tex(c0, c1, n=256, k=8):
    u = (np.arange(n)[None, :] + 0.5) / n; s = ((u * k) % 1.0) < 0.5
    rgb = np.where(s[..., None], np.array(c0)[None, None], np.array(c1)[None, None]); rgb = np.broadcast_to(rgb, (n, n, 3)).copy()
    rgb *= (0.94 + 0.06 * pn(n, n, 4, 40, 3))[..., None]
    return rgb

def text3d(s, size, depth, m, loc, rz=0.0, font=FONT):
    """3D letters standing in the XZ plane, facing -Y (before rz), centred at loc."""
    bpy.ops.object.text_add(location=(0, 0, 0)); o = bpy.context.object
    o.data.body = s; o.data.size = size; o.data.extrude = depth; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'
    o.data.bevel_depth = min(0.012, depth * 0.4); o.data.bevel_resolution = 1
    try: o.data.font = bpy.data.fonts.load(font, check_existing=True)
    except Exception: pass
    bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    o.data.materials.clear(); o.data.materials.append(m)
    o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(PI / 2, 4, 'X'); apply(o)
    return o

def solid_band(ring0, ring1, t, m, s=0.5):
    """A closed shell between two horizontal polygon rings (lists of (x, y, z), same count): the outer surface ring0 -> ring1,
    the inner one t below. Box-projected UVs (s tiles / unit)."""
    me = bpy.data.meshes.new('band'); bm = bmesh.new(); n = len(ring0)
    A = [bm.verts.new(p) for p in ring0]; B = [bm.verts.new(p) for p in ring1]
    Ai = [bm.verts.new((p[0], p[1], p[2] - t)) for p in ring0]; Bi = [bm.verts.new((p[0], p[1], p[2] - t)) for p in ring1]
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((A[i], A[j], B[j], B[i])); bm.faces.new((Ai[j], Ai[i], Bi[i], Bi[j]))
        bm.faces.new((Ai[i], Ai[j], A[j], A[i])); bm.faces.new((B[i], B[j], Bi[j], Bi[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('band', me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    return uvp(o, s)

def hexring(r, z, n=6, a0=0.0): return [(r * math.cos(a0 + 2 * PI * k / n), r * math.sin(a0 + 2 * PI * k / n), z) for k in range(n)]

def crate(cx, cy, z0, M, w=0.66, d=0.5, h=0.34, fruit=None, tilt=0.0, seed=1, heap=0.06):
    """A slatted fruit crate (corner posts, 2 slats per side with a gap, a floor), filled with fruit balls (heaped)."""
    P = [bx((w - 0.04, d - 0.04, 0.04), (0, 0, 0.03), M.crate)]
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(bx((0.06, 0.06, h), (sx * (w / 2 - 0.03), sy * (d / 2 - 0.03), h / 2), M.crate2, 0.01))
    for zz in (h * 0.28, h * 0.74):
        for sy in (-1, 1): P.append(bx((w - 0.09, 0.035, h * 0.36), (0, sy * (d / 2 - 0.03), zz), M.crate, 0.008))     # (slats 0.0125 inside the posts' faces)
        for sx in (-1, 1): P.append(bx((0.035, d - 0.09, h * 0.36), (sx * (w / 2 - 0.03), 0, zz), M.crate, 0.008))
    if fruit:
        rng = np.random.default_rng(seed); r = fruit[1]; nx, ny = max(2, int((w - 0.1) / (2 * r))), max(2, int((d - 0.1) / (2 * r)))
        for i in range(nx):
            for j in range(ny):
                x = -w / 2 + 0.07 + r + i * (w - 0.14 - 2 * r) / max(1, nx - 1); y = -d / 2 + 0.07 + r + j * (d - 0.14 - 2 * r) / max(1, ny - 1)
                mound = heap * (1 - (2 * x / w) ** 2) * (1 - (2 * y / d) ** 2)
                m = fruit[0][int(rng.integers(0, len(fruit[0])))]
                P.append(fruit_ball(r * rng.uniform(0.9, 1.08), (x + rng.uniform(-0.015, 0.015), y + rng.uniform(-0.015, 0.015), h - r * 0.5 + mound), m))
        for k in range(int(nx * ny * 0.35)):   # a second layer on the heap
            x = rng.uniform(-w / 2 + 0.15, w / 2 - 0.15); y = rng.uniform(-d / 2 + 0.13, d / 2 - 0.13)
            mound = heap * (1 - (2 * x / w) ** 2) * (1 - (2 * y / d) ** 2)
            P.append(fruit_ball(r * 0.95, (x, y, h + r * 0.55 + mound), fruit[0][int(rng.integers(0, len(fruit[0])))]))
    o = join(P, 'crate'); o.matrix_world = Matrix.Translation((cx, cy, z0)) @ Matrix.Rotation(tilt, 4, 'X') @ o.matrix_world; apply(o)
    return o

def fruit_ball(r, loc, m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=r, location=loc)
    o = bpy.context.object; o.scale = (1, 1, 0.92); apply(o); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def sack(loc, M, r=0.22, h=0.5):
    x, y, z = loc
    P = [lathe('sack', [(0.0, 0.0), (r * 0.9, 0.0), (r * 1.05, h * 0.25), (r, h * 0.7), (r * 0.45, h * 0.92), (r * 0.18, h), (r * 0.3, h * 1.12), (0.0, h * 1.14)], M.sack, 12, (x, y, z))]
    P.append(lathe('tie', [(r * 0.2, h * 0.9), (r * 0.22, h * 0.96)], M.rope, 10, (x, y, z)))
    return P

def town_mats(pal, seed):
    M = mats(pal, seed)
    M.crate = tmat('CrateWood', plank_tex((0.72, 0.55, 0.36), seed + 21, planks=4), 0.85)
    M.crate2 = mat('CratePost', (0.42, 0.29, 0.18), 0.85)
    M.apple = mat('Apple', (0.62, 0.04, 0.035), 0.45); M.orange = mat('Orange', (0.95, 0.38, 0.03), 0.55)
    M.pear = mat('Pear', (0.4, 0.62, 0.1), 0.5); M.lemon = mat('Lemon', (0.95, 0.78, 0.12), 0.5); M.plum = mat('Plum', (0.28, 0.08, 0.3), 0.4)
    M.sack = mat('Sack', (0.72, 0.62, 0.44), 1.0)
    M.iron = mat('Iron', (0.08, 0.08, 0.09), 0.5)
    return M

# ================================================================== THE SCHOOL (SchoolDeck, T2, y 70)
def school():
    reset(); RNG.__init__(np.random.PCG64(31))
    M = town_mats(dict(logs=True, wall=(0.76, 0.56, 0.34), gable=(0.6, 0.15, 0.11), trim=(0.95, 0.9, 0.78), shutter=(0.16, 0.32, 0.45),
                       door=(0.16, 0.33, 0.52), roof=(0.2, 0.33, 0.36), fbox=(0.16, 0.32, 0.45), fa=(0.95, 0.8, 0.2),
                       curtain=(0.96, 0.92, 0.78), deck=(0.6, 0.46, 0.32), timber=(0.36, 0.24, 0.15)), 310)
    M.signbg = mat('SignBoard', (0.1, 0.2, 0.3), 0.7); M.letters = mat('SignLetters', (1.0, 0.86, 0.4), 0.45)
    M.slide = mat('SlidePaint', (0.98, 0.72, 0.06), 0.35); M.slide2 = mat('SlideRim', (0.95, 0.55, 0.04), 0.4)
    M.canvas = tmat('TowerCanvas', stripe_tex((0.85, 0.15, 0.12), (0.97, 0.94, 0.86)), 0.9)
    M.seat = mat('SwingSeat', (0.5, 0.33, 0.2), 0.8)
    HW, HD, PF, ZE, RISE = 5.0, 3.0, 0.3, 3.7, 2.3
    YF, YB = -HD, HD
    body = [bx((2 * HW + 0.3, 2 * HD + 0.3, PF), (0, 0, PF / 2), M.timber, 0.05)]
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, 0, (ZE + PF) / 2), M.wall, M.ws))
    body += corner_logs(-HW, HW, -HD, HD, PF, ZE, M)
    # front cross-gable (red planks) with the SCHOOL sign + a little round window
    CW, CR = 2.2, 1.9
    g = prism([(-CW, ZE - 0.05), (CW, ZE - 0.05), (0, ZE + CR)], YF, YF + 2.7, M.gable, 1 / 1.8)
    g.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ g.matrix_world; apply(g); body.append(g)
    sz = ZE + 0.6
    body.append(bx((2.5, 0.1, 0.58), (0, YF - 0.05, sz), M.trim, 0.02))
    body.append(bx((2.34, 0.1, 0.44), (0, YF - 0.1, sz), M.signbg, 0.015))
    body.append(text3d('SCHOOL', 0.42, 0.035, M.letters, (0, YF - 0.16, sz)))
    body.append(on_front(round_window(0.2, M, ring=0.08), 0, ZE + 1.3, YF))
    # big windows: 4 on the front, 2 per side, 3 at the back
    for x in (-3.9, -2.35, 2.35, 3.9): body.append(on_front(window(1.15, 1.75, M, shutters=False, flower=abs(x) > 3, cols=3), x, 0.85, YF))
    for xs in (-1, 1):
        for y in (-1.2, 1.2): body.append(on_side(window(1.15, 1.6, M, shutters=False, cols=3), xs, y, 0.95, HW))
    for x in (-3.0, 0, 3.0): body.append(on_back(window(1.15, 1.5, M, shutters=False, cols=3), x, 1.0, YB))
    # door + a shed porch on two posts, a plank landing, two lamps
    body.append(on_front(door_leaf(M), 0, PF, YF))
    body.append(on_front(door_surround(M, transom=False, head=True, pilaster=0.15), 0, PF, YF))
    R = roof(HW, HD, ZE, RISE, M, o=0.6, ox=0.55, wallmat=M.gable, ws=1 / 1.8)
    for xs in (-1, 1): R.append(on_side(round_window(0.34, M), xs, 0, ZE + 0.8, HW))
    cg = gable(1.7, CW, ZE, CR, M, o=0.38, ox=0.0, t=0.16, ends=False, soffit=False)
    cgo = join(cg, 'cg'); cgo.matrix_world = Matrix.Translation((0, YF + 1.25, 0)) @ Matrix.Rotation(PI / 2, 4, 'Z') @ cgo.matrix_world; apply(cgo); R.append(cgo)
    X = stoop(3.4, 1.35, YF, M, PF)
    X += shed(-1.65, 1.65, YF, YF - 1.3, 3.28, 2.98, M)
    for sx in (-1, 1):
        X.append(bx((0.18, 0.18, 2.98 - PF), (sx * 1.5, YF - 1.18, (2.98 + PF) / 2), M.timber, 0.03))
        X.append(beam((sx * 1.5, YF - 1.18, 2.4), (sx * 1.0, YF - 1.18, 2.92), 0.11, 0.11, M.timber, 0.02))
        X.append(put(lamp(M), (sx * 1.05, YF + 0.01, PF + 1.85)))
    X.append(bx((3.3, 0.16, 0.16), (0, YF - 1.18, 2.98), M.timber, 0.02))
    X.append(bx((1.2, 0.5, 0.02), (0, YF - 0.36, PF + 0.01), M.mat))
    # knee braces from the back wall up into T2's bark (the trunk face is ~3.6-3.9 hu behind the back wall here)
    for x in (-2.0, 2.0):
        X += knee((x, YB + 0.12, ZE - 0.35), (x * 0.92, YB + 3.95, ZE + 1.5), M)
    # BELL CUPOLA on the ridge
    C = []; cz0, cz1 = 5.2, 6.75; hs = 0.7
    C.append(tb((2 * hs, 2 * hs, cz1 - cz0), (0, 0, (cz0 + cz1) / 2), M.gable, 1 / 1.8))
    for sx in (-1, 1):
        for sy in (-1, 1): C.append(bx((0.16, 0.16, cz1 - cz0), (sx * hs, sy * hs, (cz0 + cz1) / 2), M.trim, 0.02))
    C.append(bx((2 * hs + 0.3, 2 * hs + 0.3, 0.14), (0, 0, cz1 + 0.05), M.trim, 0.03))
    pz0, pz1 = cz1 + 0.12, cz1 + 1.15
    for sx in (-1, 1):
        for sy in (-1, 1): C.append(bx((0.14, 0.14, pz1 - pz0), (sx * (hs - 0.08), sy * (hs - 0.08), (pz0 + pz1) / 2), M.trim, 0.02))
    for k in range(4):
        rz = k * PI / 2; o = bx((2 * hs - 0.1, 0.08, 0.08), (0, -(hs - 0.08), pz0 + 0.32), M.trim, 0.01); C.append(put(o, (0, 0, 0), rz))
        for x in (-0.3, 0, 0.3): C.append(put(bx((0.05, 0.05, 0.28), (x, -(hs - 0.08), pz0 + 0.15), M.trim), (0, 0, 0), rz))
    C.append(bx((2 * hs + 0.2, 2 * hs + 0.2, 0.12), (0, 0, pz1 + 0.04), M.trim, 0.03))
    C.append(bx((2 * hs + 0.1, 0.14, 0.14), (0, 0, pz1 - 0.07), M.timber, 0.02))      # the bell beam, under the top plate
    C.append(lathe('bell', [(0.0, -0.02), (0.38, -0.02), (0.4, 0.04), (0.32, 0.16), (0.26, 0.4), (0.24, 0.52), (0.15, 0.6), (0.0, 0.62)], M.brass, 24, (0, 0, pz1 - 0.74)))
    C.append(ico(0.07, (0, 0, pz1 - 0.72), M.metal, 1))
    C.append(cone(1.32, 0.0, 1.05, (0, 0, pz1 + 0.6), M.roof, verts=4, rz=PI / 4))
    C.append(rod((0, 0, pz1 + 1.0), (0, 0, pz1 + 1.95), 0.035, M.iron, 6))
    C.append(ico(0.09, (0, 0, pz1 + 1.15), M.brass, 2))
    C.append(bx((0.75, 0.03, 0.06), (0.05, 0, pz1 + 1.72), M.iron))                     # weathervane arrow
    C.append(prism([(-0.1, pz1 + 1.62), (0.1, pz1 + 1.62), (0.0, pz1 + 1.82)], 0.42, 0.44, M.iron, 1))
    C.append(bx((0.03, 0.22, 0.18), (-0.32, 0, pz1 + 1.72), M.iron))
    for k in range(4): C.append(put(bx((0.42, 0.02, 0.02), (0.21, 0, pz1 + 1.5), M.iron), (0, 0, 0), k * PI / 2))
    # PLAY: a little tower (striped tent roof) on the E side, a yellow slide running forward, a rope swing on a beam to an A-frame
    Pl = []; tx, ty, th, pz = 6.45, -0.1, 0.7, 2.1
    for sx in (-1, 1):
        for sy in (-1, 1): Pl.append(bx((0.17, 0.17, 3.15), (tx + sx * (th - 0.09), ty + sy * (th - 0.09), 1.575), M.timber, 0.03))
    Pl.append(tb((2 * th, 2 * th, 0.12), (tx, ty, pz - 0.06), M.deck, 1 / 1.2, 0.02))
    Pl.append(bx((2 * th, 0.14, 0.18), (tx, ty - th + 0.09, pz - 0.2), M.timber, 0.02)); Pl.append(bx((2 * th, 0.14, 0.18), (tx, ty + th - 0.09, pz - 0.2), M.timber, 0.02))
    Pl.append(put(railing(-th + 0.1, th - 0.1, M, h=0.75), (tx, ty + th - 0.09, pz)))             # back rail
    Pl.append(put(railing(-th + 0.1, th - 0.1, M, h=0.75), (tx - th + 0.09, ty, pz), PI / 2))     # wall-side rail
    for sy in (-1, 1): Pl.append(bx((0.08, 0.36, 0.08), (tx + th - 0.09, ty + sy * (th - 0.27), pz + 0.75), M.trim, 0.01))   # E opening: hand grips
    for k in range(5): Pl.append(rod((tx + th + 0.02, ty - 0.32, 0.35 + k * 0.4), (tx + th + 0.02, ty + 0.32, 0.35 + k * 0.4), 0.045, M.timber, 8))   # ladder rungs
    for sy in (-1, 1): Pl.append(bx((0.1, 0.08, pz + 0.7), (tx + th + 0.02, ty + sy * 0.36, (pz + 0.7) / 2), M.timber, 0.02))
    Pl.append(cone(th * 1.62, 0.0, 1.1, (tx, ty, 3.15 + 0.5), M.canvas, verts=4, rz=PI / 4))
    Pl.append(ico(0.09, (tx, ty, 4.25), M.slide2, 2))
    # the slide: chute from the tower's front edge (z pz) down to a run-out on the deck
    y0, y1, y2, zr = ty - th, ty - th - 3.3, ty - th - 3.9, 0.32
    for a_, b_ in (((tx, y0 + 0.05, pz - 0.02), (tx, y1, zr)), ((tx, y1, zr), (tx, y2, zr - 0.02))):
        Pl.append(beam(a_, b_, 0.7, 0.07, M.slide, 0.02, up=(0, 0, 1)))
        for sx in (-1, 1):
            pa = (a_[0] + sx * 0.37, a_[1], a_[2] + 0.12); pb = (b_[0] + sx * 0.37, b_[1], b_[2] + 0.12)
            Pl.append(beam(pa, pb, 0.06, 0.3, M.slide2, 0.02, up=(0, 0, 1)))
    for yy, zz in ((y1 + 0.15, zr), (y2 + 0.1, zr - 0.02)):
        for sx in (-1, 1): Pl.append(bx((0.1, 0.1, zz - 0.04), (tx + sx * 0.3, yy, (zz - 0.04) / 2), M.timber, 0.01))
    ym = (y0 + y1) / 2; zm = (pz + zr) / 2
    for sx in (-1, 1): Pl.append(bx((0.1, 0.1, zm - 0.06), (tx + sx * 0.3, ym, (zm - 0.06) / 2), M.timber, 0.01))
    # the swing: a beam from the tower's back posts to an A-frame, two ropes, a seat
    yb0, yb1, zb = ty + th - 0.09, ty + th + 3.0, 3.0
    Pl.append(bx((2 * th, 0.18, 0.22), (tx, yb0, zb), M.timber, 0.03))                 # cross beam between the back posts
    Pl.append(beam((tx, yb0, zb), (tx, yb1 + 0.15, zb), 0.2, 0.22, M.timber, 0.03))
    for sx in (-1, 1): Pl.append(beam((tx, yb1, zb + 0.05), (tx + sx * 0.95, yb1, 0.0), 0.16, 0.16, M.timber, 0.03, up=(0, 1, 0)))
    Pl.append(bx((1.3, 0.1, 0.1), (tx, yb1, 1.0), M.timber, 0.02))
    ys = (yb0 + yb1) / 2 + 0.1
    for sy_ in (-1, 1):     # the ropes hang under the beam (along it), the seat swings across it
        Pl.append(rod((tx, ys + sy_ * 0.36, zb - 0.02), (tx, ys + sy_ * 0.36, 0.6), 0.03, M.rope, 6))
        Pl.append(lathe_ring(0.135, 0.17, 0.06, M.rope, 10)); Pl[-1].matrix_world = Matrix.Translation((tx, ys + sy_ * 0.36 + 0.03, zb)); apply(Pl[-1])   # a wrap round the beam
        Pl.append(ico(0.05, (tx, ys + sy_ * 0.36, 0.57), M.rope, 1))
    Pl.append(bx((0.3, 0.86, 0.06), (tx, ys, 0.55), M.seat, 0.02))
    node(body, 'Body'); node(R, 'Roof'); node(X, 'Extra'); node(C, 'Cupola'); node(Pl, 'Play')
    done('t12_school')

# ================================================================== THE SHOP (ShopDeck, T3, y 58)
def shop():
    reset(); RNG.__init__(np.random.PCG64(32))
    M = town_mats(dict(logs=False, wall=(0.4, 0.55, 0.42), gable=(0.93, 0.88, 0.74), trim=(0.95, 0.9, 0.78), shutter=(0.72, 0.24, 0.17),
                       door=(0.78, 0.55, 0.16), roof=(0.5, 0.24, 0.16), fbox=(0.72, 0.24, 0.17), fa=(0.95, 0.85, 0.3),
                       curtain=(0.97, 0.92, 0.78), deck=(0.6, 0.46, 0.32), timber=(0.36, 0.24, 0.15)), 320)
    M.awn = tmat('Awning', stripe_tex((0.82, 0.12, 0.1), (0.97, 0.94, 0.86), k=10), 0.9)
    M.awnR = mat('AwningRed', (0.78, 0.1, 0.08), 0.9); M.awnW = mat('AwningWhite', (0.96, 0.93, 0.85), 0.9)
    M.signbg = mat('SignBoard', (0.18, 0.3, 0.2), 0.7); M.letters = mat('SignLetters', (1.0, 0.88, 0.45), 0.45)
    M.blade = mat('BladeSign', (0.62, 0.14, 0.1), 0.6)
    HW, HD, PF, ZE, RISE = 2.4, 2.5, 0.3, 6.0, 1.8
    YF, YB = -HD, HD
    body = [bx((2 * HW + 0.3, 2 * HD + 0.3, PF), (0, 0, PF / 2), M.timber, 0.05)]
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, 0, (ZE + PF) / 2), M.wall, M.ws))
    for cx in (-HW, HW):
        for cy in (-HD, HD): body.append(bx((0.24, 0.24, ZE - PF), (cx, cy, (ZE + PF) / 2), M.trim, 0.02))
    body.append(bx((2 * HW + 0.1, 2 * HD + 0.1, 0.25), (0, 0, ZE - 0.12), M.trim))
    body.append(bx((2 * HW + 0.12, 2 * HD + 0.12, 0.14), (0, 0, 3.3), M.trim, 0.02))     # floor band
    # ground floor front: glazed door (W), the shop window (E), a lamp between them
    body.append(on_front(door_leaf(M, glass=True), -1.25, PF, YF))
    body.append(on_front(door_surround(M, transom=False, head=True, pilaster=0.14), -1.25, PF, YF))
    body.append(on_front(window(1.95, 1.75, M, shutters=False, curtains=False, cols=4), 1.12, 0.8, YF))
    body.append(put(lamp(M), (-0.2, YF + 0.01, PF + 2.05)))
    # name board over the awning
    body.append(bx((3.7, 0.1, 0.54), (0, YF - 0.05, 3.62), M.trim, 0.02))
    body.append(bx((3.54, 0.1, 0.42), (0, YF - 0.1, 3.62), M.signbg, 0.015))
    body.append(text3d('GROCERIES', 0.33, 0.035, M.letters, (0, YF - 0.16, 3.62)))
    # upper floor: two shuttered windows with flower boxes, a round gable window; side + back windows
    for x in (-1.12, 1.12): body.append(on_front(window(0.8, 0.95, M, flower=True, cols=2), x, 4.5, YF))
    body.append(on_front(round_window(0.3, M), 0, ZE + 0.65, YF))
    body.append(on_side(window(0.9, 1.3, M, shutters=False, cols=2), -1, -0.6, 1.0, HW))
    body.append(on_side(window(0.8, 0.95, M, cols=2), -1, 0.6, 4.5, HW))
    body.append(on_side(window(0.9, 1.3, M, shutters=False, cols=2), 1, 1.2, 1.0, HW))
    body.append(on_back(window(0.9, 1.1, M, shutters=False, cols=2), 0, 4.3, YB))
    R = roof(HD, HW, ZE, RISE, M, o=0.55, ox=0.5, wallmat=M.gable, ws=1 / 1.8)
    Ro = join(R, 'Roof'); Ro.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ Ro.matrix_world; apply(Ro)
    # AWNING: striped canvas from the wall (z 3.2) out to y -HD-1.4, a scalloped valance, two iron stays
    X = []; aw = SimpleNamespace(roof=M.awn, trim=M.awnR)
    ay1, az0, az1 = YF - 1.4, 3.2, 2.78
    X += shed(-2.55, 2.55, YF, ay1, az0, az1, aw, t=0.06)
    n = 12
    for i in range(n):
        x = -2.55 + (i + 0.5) * 5.1 / n; m = M.awnR if i % 2 == 0 else M.awnW
        pts = [(-0.212 + 0.424 * k / 8, 0) for k in range(9)][::-1] + [(0.212 * math.cos(PI * k / 8), -0.2 * math.sin(PI * k / 8)) for k in range(1, 8)]
        sc = prism([(y, z) for y, z in pts], -0.012, 0.012, m, 2)
        sc.matrix_world = Matrix.Translation((x, ay1 - 0.06, az1 - 0.02)) @ Matrix.Rotation(PI / 2, 4, 'Z') @ sc.matrix_world; apply(sc); X.append(sc)
    for sx in (-1, 1):
        X.append(rod((sx * 2.3, YF - 0.02, 4.05), (sx * 2.3, ay1 + 0.12, az1 + 0.12), 0.025, M.iron, 6))
        X.append(bx((0.14, 0.05, 0.2), (sx * 2.3, YF - 0.02, 4.05), M.iron))
    # fruit: a slanted stand of 3 crates under the shop window + 2 crates on the deck in front
    FR = [([M.apple], 0.075), ([M.orange], 0.08), ([M.pear, M.lemon], 0.075), ([M.plum, M.apple], 0.07), ([M.lemon], 0.075)]
    sy = YF - 0.48
    X.append(tb((2.3, 0.62, 0.08), (1.12, sy, 0.52), M.deck, 1 / 1.2, 0.02))
    for sx in (-1, 1):
        for yy in (-0.24, 0.24): X.append(bx((0.08, 0.08, 0.48), (1.12 + sx * 1.05, sy + yy, 0.24), M.timber, 0.01))
    for i, x in enumerate((0.38, 1.12, 1.86)): X.append(crate(x, sy, 0.565, M, fruit=FR[i], tilt=-0.18, seed=40 + i))
    for i, (x, y) in enumerate(((0.55, YF - 1.25), (1.6, YF - 1.2))): X.append(crate(x, y, 0.0, M, w=0.7, d=0.52, fruit=FR[3 + i], seed=50 + i))
    X += sack((2.25, YF - 1.05, 0.0), M)
    # the blade sign: an iron bracket out of the front E corner, the board on two chains, SHOP on both faces
    bz = 4.0; bxa = HW + 0.12
    X.append(bx((0.1, 0.1, 0.7), (bxa, YF + 0.1, bz - 0.25), M.iron))
    X.append(bx((1.45, 0.07, 0.07), (bxa + 0.7, YF + 0.1, bz), M.iron))
    X.append(rod((bxa, YF + 0.1, bz - 0.55), (bxa + 0.9, YF + 0.1, bz - 0.03), 0.025, M.iron, 6))
    X.append(ico(0.06, (bxa + 1.42, YF + 0.1, bz), M.brass, 1))
    sx0, sx1, sz0, sz1 = bxa + 0.25, bxa + 1.25, bz - 1.05, bz - 0.3
    for x in (sx0 + 0.1, sx1 - 0.1): X.append(rod((x, YF + 0.1, bz - 0.03), (x, YF + 0.1, sz1 + 0.02), 0.018, M.iron, 5))
    X.append(bx((sx1 - sx0, 0.07, sz1 - sz0), ((sx0 + sx1) / 2, YF + 0.1, (sz0 + sz1) / 2), M.blade, 0.02))
    X.append(bx((sx1 - sx0 + 0.08, 0.09, 0.06), ((sx0 + sx1) / 2, YF + 0.1, sz1), M.trim, 0.01)); X.append(bx((sx1 - sx0 + 0.08, 0.09, 0.06), ((sx0 + sx1) / 2, YF + 0.1, sz0), M.trim, 0.01))
    for f in (1, -1): X.append(text3d('SHOP', 0.3, 0.025, M.letters, ((sx0 + sx1) / 2, YF + 0.1 - f * 0.045, (sz0 + sz1) / 2), rz=0 if f > 0 else PI))
    # knee braces from the back wall into T3's bark
    for x, ye in ((-0.8, YB + 3.5), (1.6, YB + 2.45)): X += knee((x, YB + 0.12, 4.5), (x, ye, 6.0), M)
    # HOIST (E side): a loft door, a beam + strut out under the eave, a pulley, the rope + bridle to a hanging pallet with a fruit
    # crate and two sacks, the tail rope to a cleat
    H_ = []; hy = -0.3
    H_.append(on_side(loft_door(0.95, 1.3, M), 1, hy, 3.75, HW))
    zb = 5.35; xt = HW + 1.55
    H_.append(beam((HW - 0.4, hy, zb), (HW + 1.8, hy, zb), 0.22, 0.24, M.timber, 0.04))
    H_.append(beam((HW + 0.05, hy, zb - 1.15), (HW + 1.0, hy, zb - 0.1), 0.15, 0.15, M.timber, 0.03))
    H_.append(cyl('wheel', 0.22, 0.11, (xt, hy, zb - 0.38), M.timber, 14, rot=(PI / 2, 0, 0)))
    H_.append(cyl('hub', 0.07, 0.18, (xt, hy, zb - 0.38), M.iron, 8, rot=(PI / 2, 0, 0)))
    for s_ in (-1, 1): H_.append(bx((0.09, 0.035, 0.42), (xt, hy + s_ * 0.085, zb - 0.22), M.iron, 0.01))   # two hanger straps
    pz = 1.15; apex = (xt + 0.22, hy, pz + 1.15)
    H_.append(rod((xt + 0.22, hy, zb - 0.38), apex, 0.032, M.rope, 6)); H_.append(ico(0.06, apex, M.iron, 1))
    H_.append(tb((0.95, 0.95, 0.08), (xt + 0.22, hy, pz), M.crate, 1 / 1.2, 0.015))
    for sx in (-1, 1):
        for sy_ in (-1, 1): H_.append(rod(apex, (xt + 0.22 + sx * 0.44, hy + sy_ * 0.44, pz + 0.03), 0.018, M.rope, 5))
    H_.append(crate(xt + 0.12, hy - 0.12, pz + 0.04, M, w=0.6, d=0.48, h=0.32, fruit=([M.apple, M.orange], 0.072), seed=61))
    H_ += sack((xt + 0.42, hy + 0.28, pz + 0.04), M, r=0.17, h=0.4)
    H_.append(rod((xt - 0.22, hy, zb - 0.38), (HW + 0.2, hy + 0.55, 1.55), 0.028, M.rope, 6))
    H_.append(bx((0.1, 0.36, 0.08), (HW + 0.08, hy + 0.55, 1.5), M.timber, 0.02)); H_.append(ico(0.09, (HW + 0.16, hy + 0.55, 1.45), M.rope, 1))
    node(body, 'Body'); node(X, 'Extra'); node(H_, 'Hoist')
    done('t12_shop')

# ================================================================== THE PARTY GAZEBO (PartyDeck, T4, y 66)
def party():
    reset(); RNG.__init__(np.random.PCG64(33))
    M = town_mats(dict(logs=False, wall=(0.9, 0.86, 0.78), gable=(0.93, 0.88, 0.74), trim=(0.97, 0.95, 0.9), shutter=(0.6, 0.2, 0.3),
                       door=(0.6, 0.2, 0.3), roof=(0.72, 0.3, 0.42), fbox=(0.6, 0.2, 0.3), fa=(0.95, 0.85, 0.3),
                       deck=(0.62, 0.48, 0.34), timber=(0.4, 0.27, 0.17)), 330)
    M.cloth = mat('TableCloth', (0.95, 0.55, 0.68), 0.9); M.cloth2 = mat('TableClothHem', (0.98, 0.95, 0.9), 0.9)
    M.cakeA = mat('CakeIcing', (0.99, 0.95, 0.9), 0.5); M.cakeB = mat('CakePink', (0.98, 0.6, 0.72), 0.5); M.cakeC = mat('CakeSponge', (0.92, 0.72, 0.42), 0.8)
    M.candle = mat('Candle', (0.45, 0.72, 0.98), 0.5); M.flame = mat('CandleGlass', (1.0, 0.78, 0.3), 0.2)
    M.berry = mat('Strawberry', (0.8, 0.06, 0.08), 0.4)
    M.plate = mat('Plate', (0.97, 0.97, 0.95), 0.3); M.cup = mat('CupBlue', (0.25, 0.55, 0.9), 0.5)
    M.giftA = mat('GiftA', (0.25, 0.5, 0.9), 0.5); M.giftB = mat('GiftB', (0.3, 0.72, 0.35), 0.5); M.giftC = mat('GiftC', (0.98, 0.78, 0.2), 0.5)
    M.ribbon = mat('Ribbon', (0.9, 0.15, 0.2), 0.4); M.ribbon2 = mat('Ribbon2', (0.98, 0.95, 0.9), 0.4)
    M.pennant = mat('Pennant', (0.95, 0.2, 0.25), 0.6)
    M.post = tmat('GazeboWood', plank_tex((0.66, 0.46, 0.28), 341, planks=3).transpose(1, 0, 2), 0.8)
    PF, R, RF, ZE = 0.35, 2.9, 3.2, 3.0
    V = [(R * math.cos(k * PI / 3), R * math.sin(k * PI / 3)) for k in range(6)]
    body = []
    # floor: a hex plank platform + fascia, two steps at the front (the flat side at -Y)
    me = bpy.data.meshes.new('floor'); bm = bmesh.new()
    top = [bm.verts.new(p) for p in hexring(RF, PF)]; bot = [bm.verts.new(p) for p in hexring(RF, 0.0)]
    bm.faces.new(top); bm.faces.new(bot[::-1])
    for i in range(6): j = (i + 1) % 6; bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    fo = bpy.data.objects.new('floor', me); bpy.context.collection.objects.link(fo); fo.data.materials.append(M.deck); body.append(uvp(fo, 1 / 1.2))
    for i in range(6):   # fascia boards round the floor edge
        a, b = hexring(RF + 0.04, 0)[i], hexring(RF + 0.04, 0)[(i + 1) % 6]
        body.append(beam((a[0], a[1], PF - 0.12), (b[0], b[1], PF - 0.12), 0.08, 0.26, M.trim, 0.015))
    yfr = -RF * math.cos(PI / 6)
    for k, (h_, d_) in enumerate(((PF * 2 / 3, 0.32), (PF / 3, 0.32))):
        body.append(tb((2.0, d_ + 0.02, h_), (0, yfr - d_ * (k + 0.5), h_ / 2), M.post, 1 / 1.5, 0.02))
    # posts with bases + capitals, ring beams, knee brackets, a spindle frieze, rails on 5 sides (front open)
    for (x, y) in V:
        body.append(bx((0.32, 0.32, 0.16), (x, y, PF + 0.08), M.trim, 0.02))
        body.append(tb((0.22, 0.22, ZE - PF), (x, y, (ZE + PF) / 2), M.post, 1 / 1.5, 0.03))
        body.append(bx((0.3, 0.3, 0.12), (x, y, ZE - 0.1), M.trim, 0.02))
    for i in range(6):
        a, b = V[i], V[(i + 1) % 6]; ang = math.atan2(b[1] - a[1], b[0] - a[0]); L = math.hypot(b[0] - a[0], b[1] - a[1]); mx_, my_ = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        body.append(beam((a[0], a[1], ZE + 0.08), (b[0], b[1], ZE + 0.08), 0.22, 0.26, M.post, 0.025))
        fr = bx((L - 0.2, 0.08, 0.08), (0, 0, ZE - 0.42), M.trim, 0.01); body.append(put(fr, (mx_, my_, 0), ang))
        for k in range(9):
            sp = bx((0.05, 0.05, 0.3), (-L / 2 + 0.25 + k * (L - 0.5) / 8, 0, ZE - 0.23), M.trim); body.append(put(sp, (mx_, my_, 0), ang))
        for e, p in ((1, a), (-1, b)):
            d = Vector((b[0] - a[0], b[1] - a[1], 0)).normalized() * e
            body.append(beam((p[0] + d.x * 0.09, p[1] + d.y * 0.09, ZE - 0.75), (p[0] + d.x * 0.62, p[1] + d.y * 0.62, ZE - 0.04), 0.09, 0.09, M.post, 0.015))
        if i != 4: body.append(put(railing(-L / 2 + 0.12, L / 2 - 0.12, M, h=0.85), (mx_, my_, PF), ang))
    # ROOF: stepped shingle courses on a hex pyramid, a fascia ring, hip caps, a cap + finial + pennant
    Rf = []; re_, ze_, za = 3.65, ZE + 0.02, ZE + 2.2; n = 5
    for k in range(n):
        f0, f1 = k / n, min(1.0, (k + 1.25) / n)
        r0, r1 = re_ + (0.25 - re_) * f0, re_ + (0.25 - re_) * f1; z0, z1 = ze_ + (za - ze_) * f0, ze_ + (za - ze_) * f1
        Rf.append(solid_band(hexring(r0, z0 + 0.03), hexring(r1, z1), 0.1, M.roof, 0.6))
    for i in range(6):
        a, b = hexring(re_ + 0.03, ze_ - 0.02)[i], hexring(re_ + 0.03, ze_ - 0.02)[(i + 1) % 6]
        Rf.append(beam((a[0], a[1], a[2]), (b[0], b[1], b[2]), 0.08, 0.2, M.trim, 0.015))
        Rf.append(beam((a[0] * 0.98, a[1] * 0.98, ze_ + 0.08), (0, 0, za + 0.1), 0.14, 0.12, M.ridge, 0.03))
    Rf.append(cyl('cap', 0.32, 0.22, (0, 0, za + 0.12), M.ridge, 6))
    Rf.append(rod((0, 0, za + 0.2), (0, 0, za + 1.25), 0.04, M.trim, 8))
    Rf.append(ico(0.13, (0, 0, za + 0.42), M.brass, 2)); Rf.append(ico(0.08, (0, 0, za + 1.28), M.brass, 2))
    pen = prism([(-0.02, za + 1.18), (-0.02, za + 0.88), (-0.75, za + 1.03)], -0.01, 0.01, M.pennant, 1)
    pen.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ pen.matrix_world; apply(pen); Rf.append(pen)
    # the centre lantern on a chain under the apex
    Rf.append(rod((0, 0, za + 0.15), (0, 0, 2.62), 0.02, M.iron, 5))
    L_ = put(lamp(M), (0, 0.36, 2.5)); Rf.append(L_)
    # CAKE TABLE: a round table under a pink cloth, a three-tier cake with candles + strawberries, plates, cups; presents
    C = []; tz = 0.8 + PF
    C.append(cyl('top', 0.66, 0.06, (0, 0, tz - 0.03), M.post, 28))
    for k in range(4):
        a = PI / 4 + k * PI / 2; C.append(bx((0.08, 0.08, tz - 0.06 - PF), (0.45 * math.cos(a), 0.45 * math.sin(a), (tz - 0.06 + PF) / 2), M.post, 0.015))
    C.append(cyl('apron', 0.5, 0.08, (0, 0, tz - 0.1), M.post, 20))
    C.append(lathe('cloth', [(0.0, tz + 0.03), (0.66, tz + 0.03), (0.7, tz + 0.0), (0.71, tz - 0.16), (0.67, tz - 0.17), (0.665, tz - 0.02), (0.0, tz - 0.02)], M.cloth2, 32))
    for k in range(16):
        a = 2 * PI * (k + 0.5) / 16; C.append(ico(0.05, (0.705 * math.cos(a), 0.705 * math.sin(a), tz - 0.17), M.cloth, 1))
    C.append(lathe('band', [(0.712, tz - 0.13), (0.716, tz - 0.08)], M.cloth, 32))
    zc = tz + 0.03
    for r_, h_, m in ((0.3, 0.18, M.cakeB), (0.22, 0.16, M.cakeA), (0.14, 0.14, M.cakeB)):
        C.append(cyl('tier', r_, h_, (0, 0, zc + h_ / 2), m, 24, bevel=0.02))
        C.append(lathe('frost', [(r_ + 0.012, zc + h_ - 0.03), (r_ + 0.02, zc + h_ - 0.005), (r_ - 0.02, zc + h_ + 0.015), (0.0, zc + h_ + 0.015)], M.cakeA if m is M.cakeB else M.cakeB, 24))
        nd = int(r_ * 26)
        for k in range(nd):
            a = 2 * PI * k / nd; C.append(ico(0.03, ((r_ + 0.01) * math.cos(a), (r_ + 0.01) * math.sin(a), zc + h_ - 0.045 - 0.02 * (k % 2)), M.cakeA if m is M.cakeB else M.cakeB, 1))
        zc += h_
    for k in range(5):
        a = 2 * PI * k / 5 + 0.3; x, y = 0.08 * math.cos(a), 0.08 * math.sin(a)
        C.append(cyl('candle', 0.017, 0.16, (x, y, zc + 0.095), M.candle, 8)); C.append(ico(0.026, (x, y, zc + 0.2), M.flame, 1))
    for k in range(7):
        a = 2 * PI * k / 7; C.append(ico(0.035, (0.26 * math.cos(a), 0.26 * math.sin(a), tz + 0.03 + 0.18 + 0.03), M.berry, 1))
    for k, a in enumerate((2.3, 3.4, 4.4, 5.6)):
        x, y = 0.48 * math.cos(a), 0.48 * math.sin(a)
        C.append(cyl('plate', 0.1, 0.02, (x, y, tz + 0.045), M.plate, 16))
        C.append(lathe('cup', [(0.0, 0.0), (0.04, 0.0), (0.055, 0.12), (0.05, 0.12), (0.035, 0.012), (0.0, 0.012)], M.cup, 12, (x * 0.8, y * 0.8 + (0.12 if y < 0 else -0.12), tz + 0.03)))
    for (x, y, s_, m, rb) in ((1.35, 1.0, 0.42, M.giftA, M.ribbon2), (1.75, 0.55, 0.3, M.giftB, M.ribbon), (-1.45, 1.05, 0.36, M.giftC, M.ribbon)):
        C.append(bx((s_, s_, s_ * 0.85), (x, y, PF + s_ * 0.425), m, 0.015))
        C.append(bx((s_ + 0.01, 0.06, s_ * 0.85 + 0.01), (x, y, PF + s_ * 0.425), rb)); C.append(bx((0.06, s_ + 0.01, s_ * 0.85 + 0.01), (x, y, PF + s_ * 0.425), rb))
        for e in (-1, 1): C.append(ico(0.06, (x + e * 0.05, y, PF + s_ * 0.85 + 0.04), rb, 1))
    node(body, 'Body'); node(Rf, 'Roof'); node(C, 'Cake')
    done('t12_party')

if __name__ == '__main__':
    which = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['school', 'shop', 'party']
    for k in which: globals()[k]()
