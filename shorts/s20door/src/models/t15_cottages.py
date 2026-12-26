# #15 "Never Stop Running": FOUR NEW VILLAGE COTTAGES built for the wagon deck (WORLD part). -> assets/t15_cottage_a..d.glb
# Built at REAL scale (1 u = 1 scene unit, door 1.3 x 2.4: Dad 2.45, Daniel 1.95) on the 6.7 x 7.3 deck footprint, so the
# convoy places them at scale ~1 (the #12 cabins / lake houses would need 0.54-0.82 there and turn into doll houses).
#   t15_cottage_a  (A2) front-gabled board cottage, sage siding, white trim, red shingles; RIDGE ALONG THE ROAD (Daniel's
#                  roof run, line 32): no chimney on the ridge (a stove pipe on the side slope), gable round window,
#                  hooded door, flower boxes, a bench on the stoop
#   t15_cottage_b  (A3, THE LAST HOUSE) a log cottage, front gable (ridge along the road), moss-green shingles, a full-width
#                  porch under a shed roof on four posts, a lantern; the back wall is plain (the ladder stands there)
#   t15_cottage_c  (B1) white-washed plaster cottage, side gable (ridge across the road), blue shutters, a front cross-gable
#                  dormer, a stone chimney on the right gable, a rain barrel
#   t15_cottage_d  (B3, THE BAKERY, in front of the baker's cart) cream plaster + timber frame, a striped awning over a bay
#                  shop window with a bread shelf, a painted BAKERY board, a brick oven chimney, side gable
# Contract (Blender Z-up, front = -Y -> +Z in three): origin = the floor centre (the deck top); named nodes Body / Roof / Extra;
# glass 'Window', lamp glass 'LampGlass'. Run: python3 src/models/t15_cottages.py [a b c d]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t12_houses import *       # the #12 cabin kit (roof with shingle courses, logs, chimney, stoop ...) + the lake house kit
import t12_houses as T12
import houses as HK
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont

PF = 0.25        # floor sill height over the deck

def sign_img(text, W=512, H=128, bg=(0.92, 0.86, 0.70), ink=(120, 50, 30), border=(90, 60, 40)):
    img = Image.new('RGB', (W, H), tuple(int(c * 255) for c in bg)); d = ImageDraw.Draw(img)
    d.rectangle([4, 4, W - 5, H - 5], outline=border, width=8)
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', int(H * 0.62))
    bb = d.textbbox((0, 0), text, font=f); d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], (H - (bb[3] - bb[1])) / 2 - bb[1]), text, font=f, fill=ink)
    a = np.asarray(img).astype(np.float32) / 255
    return np.clip(a * (0.9 + 0.1 * HK.pn(H, W, 6, 20, 5))[..., None], 0, 1)

def quad(name, w, h, loc, m):
    """A textured quad facing -Y (u along +X), centre loc."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    x, y, z = loc
    vs = [bm.verts.new((x - w / 2, y, z - h / 2)), bm.verts.new((x + w / 2, y, z - h / 2)), bm.verts.new((x + w / 2, y, z + h / 2)), bm.verts.new((x - w / 2, y, z + h / 2))]
    f = bm.faces.new(vs)
    for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[lay].uv = uv
    bm.normal_update()
    if f.normal.y > 0: f.normal_flip()
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

def quad_x(name, w, h, loc, m, facing):
    """A textured quad facing +X (facing 1) or -X (-1), centre loc, the texture the right way round seen from that side."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    x, y, z = loc
    d = 1 if facing > 0 else -1   # seen from +X (looking -X, up Z) the viewer's right is +Y: u grows toward +Y; from -X toward -Y
    vs = [bm.verts.new((x, y - d * w / 2, z - h / 2)), bm.verts.new((x, y + d * w / 2, z - h / 2)), bm.verts.new((x, y + d * w / 2, z + h / 2)), bm.verts.new((x, y - d * w / 2, z + h / 2))]
    f = bm.faces.new(vs)
    for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[lay].uv = uv
    bm.normal_update()
    if f.normal.x * facing < 0: f.normal_flip()
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

def sill(HW, HD, M):
    return [bx((2 * HW + 0.3, 2 * HD + 0.3, PF), (0, 0, PF / 2), M.timber, 0.05)]

def ridge_y_roof(HW, HD, ZE, RISE, M, o=0.45, ox=0.45):
    R = roof(HD, HW, ZE, RISE, M, o=o, ox=ox, wallmat=M.gable, ws=1 / 1.8)
    Ro = join(R, 'Roof'); Ro.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ Ro.matrix_world; apply(Ro); return Ro

def bench(M, w=1.4):
    P = [bx((w, 0.42, 0.07), (0, 0, 0.46), M.deck, 0.01), bx((w, 0.06, 0.4), (0, 0.2, 0.75), M.deck, 0.01)]
    for sx in (-1, 1): P += [bx((0.07, 0.4, 0.46), (sx * (w / 2 - 0.08), 0, 0.23), M.timber, 0.01), bx((0.07, 0.06, 0.95), (sx * (w / 2 - 0.08), 0.2, 0.47), M.timber, 0.01)]
    return join(P, 'bench')

def rain_barrel(loc, M):
    x, y, z = loc
    P = [lathe('rb', [(0.0, 0.0), (0.3, 0.0), (0.35, 0.3), (0.35, 0.55), (0.3, 0.85), (0.0, 0.85)], M.bucket, 18, (x, y, z))]
    for zz in (0.12, 0.72): P.append(lathe('band', [(0.335, zz - 0.03), (0.345, zz + 0.03)], M.metal, 18, (x, y, z)))
    return P

# ================================================================== A: front-gabled board cottage (A2: the roof run)
def cottage_a():
    reset(); RNG.__init__(np.random.PCG64(151))
    M = mats(dict(logs=False, wall=(0.52, 0.66, 0.50), gable=(0.93, 0.9, 0.82), trim=(0.96, 0.95, 0.9), shutter=(0.72, 0.22, 0.18),
                  door=(0.70, 0.22, 0.16), roof=(0.62, 0.24, 0.18), fbox=(0.96, 0.95, 0.9), fa=(0.95, 0.75, 0.25), timber=(0.36, 0.24, 0.15)), 151)
    HW, HD, ZE, RISE = 2.7, 2.9, 3.5, 2.1
    body = sill(HW, HD, M)
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, 0, (ZE + PF) / 2), M.wall, M.ws))
    for cx in (-HW, HW):
        for cy in (-HD, HD): body.append(bx((0.22, 0.22, ZE - PF), (cx, cy, (ZE + PF) / 2), M.trim, 0.02))
    body.append(bx((2 * HW + 0.1, 2 * HD + 0.1, 0.2), (0, 0, ZE - 0.1), M.trim, 0.02))
    body.append(on_front(door_leaf(M, glass=True), -0.75, PF, -HD))
    body.append(on_front(door_surround(M, transom=False, head=True, pilaster=0.14), -0.75, PF, -HD))
    body.append(on_front(window(0.95, 1.25, M, flower=True), 1.45, 1.15, -HD))
    for xs in (-1, 1):
        for y in (-1.3, 1.3): body.append(on_side(window(0.85, 1.2, M, flower=(y < 0)), xs, y, 1.15, HW))
    body.append(on_back(window(0.9, 1.1, M, shutters=False, cols=2), 1.2, 1.3, HD))
    Ro = ridge_y_roof(HW, HD, ZE, RISE, M, o=0.42, ox=0.5)
    X = [on_front(round_window(0.38, M), 0, ZE + 0.85, -HD)]
    # door hood on two brackets, a stoop with a bench and a lantern
    hz = PF + 2.62
    hood = gable(0.45, 0.95, hz, 0.38, M, o=0.08, ox=0.06, t=0.1, wallmat=M.gable, ws=1 / 1.8, soffit=False)
    X.append(put(join(hood), (-0.75, -HD - 0.45, 0), -PI / 2))
    for sx in (-1, 1): X.append(beam((-0.75 + sx * 0.85, -HD, hz - 0.6), (-0.75 + sx * 0.85, -HD - 0.7, hz - 0.05), 0.1, 0.1, M.timber, 0.02))
    X += stoop(2 * HW + 0.2, 0.6, -HD, M, PF)
    X.append(put(lamp(M), (0.2, -HD + 0.01, PF + 1.85)))
    X.append(put(bench(M, 1.2), (HW - 0.85, -HD - 0.3, PF), PI))
    # a stove pipe on the right slope (off the ridge path), guyed
    X.append(rod((1.5, 1.4, ZE - 0.5), (1.5, 1.4, ZE + RISE + 0.5), 0.13, M.metal, 10)); X.append(cyl('cap', 0.24, 0.1, (1.5, 1.4, ZE + RISE + 0.55), M.metal, 10))
    node(body, 'Body'); Ro.name = 'Roof'; node(X, 'Extra')
    done('t15_cottage_a')

# ================================================================== B: log cottage with a porch (A3: the last house)
def cottage_b():
    reset(); RNG.__init__(np.random.PCG64(152))
    M = mats(dict(logs=True, wall=(0.66, 0.45, 0.28), gable=(0.74, 0.6, 0.42), trim=(0.92, 0.86, 0.72), shutter=(0.24, 0.40, 0.55),
                  door=(0.24, 0.40, 0.55), roof=(0.34, 0.46, 0.30), fbox=(0.24, 0.40, 0.55), fa=(0.95, 0.4, 0.5), deck=(0.6, 0.46, 0.32)), 152)
    HW, HD, ZE, RISE = 2.8, 2.45, 3.1, 2.0
    yc = 0.55                                   # the body sits back: the porch takes the front 1.3
    body = [bx((2 * HW + 0.3, 2 * HD + 0.3, PF), (0, yc, PF / 2), M.timber, 0.05)]
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, yc, (ZE + PF) / 2), M.wall, M.ws))
    body += corner_logs(-HW, HW, yc - HD, yc + HD, PF, ZE, M)
    yf = yc - HD
    body.append(on_front(door_leaf(M), 0.0, PF, yf))
    body.append(on_front(door_surround(M, transom=False, head=False, pilaster=0.14), 0.0, PF, yf))
    for x in (-1.75, 1.75): body.append(on_front(window(0.9, 1.2, M, flower=True), x, 1.05, yf))
    for xs in (-1, 1): body.append(on_side(window(0.85, 1.1, M, shutters=False, cols=2), xs, yc + 0.3, 1.25, HW))
    R = roof(HD, HW, ZE, RISE, M, o=0.4, ox=0.45, wallmat=M.gable, ws=1 / 1.8)
    Ro = join(R, 'Roof'); Ro.matrix_world = Matrix.Translation((0, yc, 0)) @ Matrix.Rotation(PI / 2, 4, 'Z') @ Ro.matrix_world; apply(Ro)
    X = [on_front(window(0.8, 0.8, M, shutters=False, crown=False, cols=2), 0, ZE + 0.45, yf - 0.02)]
    # porch: deck, 4 posts, beam, shed roof from under the gable eave, railings each side of the steps
    pd = 1.25; zf = 2.45
    X.append(tb((2 * HW + 0.2, pd, PF), (0, yf - pd / 2, PF / 2), M.deck, 1 / 1.2, 0.02))
    for x in (-HW + 0.05, -0.85, 0.85, HW - 0.05): X.append(bx((0.18, 0.18, zf - PF), (x, yf - pd + 0.12, (zf + PF) / 2), M.timber, 0.03))
    X.append(bx((2 * HW + 0.2, 0.22, 0.22), (0, yf - pd + 0.12, zf + 0.1), M.timber, 0.03))
    X += shed(-HW - 0.15, HW + 0.15, yf, yf - pd - 0.3, ZE - 0.45, zf + 0.12, M)
    for a_, b_ in ((-HW + 0.12, -0.95), (0.95, HW - 0.12)): X.append(put(railing(a_, b_, M, h=0.75), (0, yf - pd + 0.12, PF)))
    X.append(put(lamp(M), (-0.95, yf + 0.01, PF + 1.8)))
    X += rain_barrel((HW - 0.55, yf - 0.45, PF), M)
    # firewood under the porch bench line
    for i in range(3):
        for j in range(4): X.append(rod((-HW + 0.25, yf - 0.25 - j * 0.3 - (i % 2) * 0.15, PF + 0.14 + i * 0.24), (-HW + 1.0, yf - 0.25 - j * 0.3 - (i % 2) * 0.15, PF + 0.14 + i * 0.24), 0.13, M.logend, 9))
    node(body, 'Body'); Ro.name = 'Roof'; node(X, 'Extra')
    done('t15_cottage_b')

# ================================================================== C: white plaster cottage, side gable + dormer (B1)
def cottage_c():
    reset(); RNG.__init__(np.random.PCG64(153))
    M = mats(dict(logs=False, wall=(0.93, 0.9, 0.84), gable=(0.93, 0.9, 0.84), trim=(0.40, 0.30, 0.22), shutter=(0.22, 0.42, 0.68),
                  door=(0.22, 0.42, 0.68), roof=(0.30, 0.30, 0.34), fbox=(0.22, 0.42, 0.68), fa=(0.95, 0.3, 0.3), timber=(0.34, 0.24, 0.16)), 153)
    M.wall = HK.tmat('Wall', HK.plaster_tex((0.93, 0.9, 0.84), 153)); M.ws = 1 / 3.0; M.gable = M.wall
    HW, HD, ZE, RISE = 2.95, 2.55, 3.0, 2.3
    body = sill(HW, HD, M)
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, 0, (ZE + PF) / 2), M.wall, M.ws))
    for cx in (-HW, HW):
        for cy in (-HD, HD): body.append(bx((0.2, 0.2, ZE - PF), (cx, cy, (ZE + PF) / 2), M.timber, 0.02))
    body.append(bx((2 * HW + 0.08, 2 * HD + 0.08, 0.18), (0, 0, ZE - 0.09), M.timber, 0.02))
    body.append(on_front(door_leaf(M), 0.0, PF, -HD))
    body.append(on_front(door_surround(M, transom=False, head=True, pilaster=0.14), 0.0, PF, -HD))
    for x in (-1.85, 1.85): body.append(on_front(window(0.95, 1.25, M, flower=True), x, 1.05, -HD))
    for xs in (-1, 1): body.append(on_side(window(0.8, 1.0, M, shutters=False, cols=2), xs, 0.0, ZE + 0.35, HW))
    for x in (-1.5, 1.5): body.append(on_back(window(0.9, 1.1, M), x, 1.2, HD))
    body.append(on_side(window(0.9, 1.2, M), -1, -0.6, 1.1, HW))
    R = roof(HW, HD, ZE, RISE, M, o=0.42, ox=0.42, wallmat=M.gable, ws=1 / 3.0)
    # front cross-gable dormer (window wall in the front plane, its own small roof, ridge along Y)
    dw, dz0, dze = 1.7, ZE - 0.2, ZE + 1.05
    body.append(tb((dw, 1.3, dze - dz0), (0, -HD + 0.65, (dz0 + dze) / 2), M.wall, M.ws))
    dg = prism([(-dw / 2 - 0.02, dze - 0.02), (dw / 2 + 0.02, dze - 0.02), (0, dze + 0.75)], -HD, -HD + 0.01, M.gable, 1 / 3.0)
    dg.matrix_world = Matrix.Rotation(-PI / 2, 4, 'Z') @ dg.matrix_world; apply(dg); body.append(dg)
    body.append(on_front(window(0.8, 0.75, M, shutters=False, crown=False, cols=2), 0, dz0 + 0.3, -HD))
    cg = gable(1.0, dw / 2, dze, 0.75, M, o=0.22, ox=0.18, t=0.14, ends=False, soffit=False)
    cgo = join(cg, 'cg'); cgo.matrix_world = Matrix.Translation((0, -HD + 0.82, 0)) @ Matrix.Rotation(PI / 2, 4, 'Z') @ cgo.matrix_world; apply(cgo); R.append(cgo)
    X = stone_chimney(HW + 0.45, 0.6, 0.0, ZE + RISE + 0.55, M, 0.9, 0.85, seed=15)
    X.append(bx((0.45, 0.22, 0.22), (HW + 0.05, 0.6, ZE - 0.3), M.metal, 0.02))
    X += stoop(1.8, 0.45, -HD, M, PF)
    X.append(put(lamp(M), (0.95, -HD + 0.01, PF + 1.85)))
    X += rain_barrel((-HW + 0.4, -HD - 0.4, PF - 0.25), M)
    node(body, 'Body'); node(R, 'Roof'); node(X, 'Extra')
    done('t15_cottage_c')

# ================================================================== D: the bakery (B3)
def cottage_d():
    reset(); RNG.__init__(np.random.PCG64(154))
    M = mats(dict(logs=False, wall=(0.95, 0.86, 0.66), gable=(0.95, 0.86, 0.66), trim=(0.38, 0.24, 0.15), shutter=(0.55, 0.20, 0.16),
                  door=(0.55, 0.20, 0.16), roof=(0.66, 0.36, 0.22), fbox=(0.55, 0.20, 0.16), fa=(0.95, 0.85, 0.3), timber=(0.38, 0.24, 0.15)), 154)
    M.wall = HK.tmat('Wall', HK.plaster_tex((0.95, 0.86, 0.66), 154)); M.ws = 1 / 3.0; M.gable = M.wall
    awn = HK.tmat('Awning', np.asarray(Image.fromarray((KFstripes() * 255).astype(np.uint8))).astype(np.float32) / 255, 0.85)
    sg = HK.tmat('BakerySign', sign_img('BAKERY'), 0.8)
    HW, HD, ZE, RISE = 2.95, 2.6, 3.3, 2.2
    body = sill(HW, HD, M)
    body.append(tb((2 * HW, 2 * HD, ZE - PF), (0, 0, (ZE + PF) / 2), M.wall, M.ws))
    # timber frame: corner posts, a mid rail, diagonal braces on the front
    for cx in (-HW, HW):
        for cy in (-HD, HD): body.append(bx((0.22, 0.24, ZE - PF), (cx, cy, (ZE + PF) / 2), M.timber, 0.02))
    body.append(bx((2 * HW + 0.08, 2 * HD + 0.08, 0.2), (0, 0, ZE - 0.1), M.timber, 0.02))
    for sx in (-1, 1): body.append(beam((sx * (HW - 0.1), -HD - 0.05, PF + 0.1), (sx * (HW - 0.95), -HD - 0.05, ZE - 0.25), 0.14, 0.08, M.timber, 0.02, up=(0, -1, 0)))
    body.append(on_front(door_leaf(M, glass=True), 1.55, PF, -HD))
    body.append(on_front(door_surround(M, transom=False, head=False, pilaster=0.13), 1.55, PF, -HD))
    # the bay shop window (a box out of the wall), its glass, a bread shelf behind it
    bw, bd, bz0, bz1 = 2.5, 0.55, 0.85, 2.3
    bxc = -0.85
    body.append(bx((bw + 0.2, bd, 0.18), (bxc, -HD - bd / 2, bz0 - 0.09), M.timber, 0.02))
    body.append(bx((bw + 0.3, bd + 0.15, 0.16), (bxc, -HD - bd / 2 - 0.05, bz1 + 0.08), M.timber, 0.02))
    body.append(bx((bw, 0.05, bz1 - bz0), (bxc, -HD - bd + 0.03, (bz0 + bz1) / 2), M.glass))
    for k in range(4): body.append(bx((0.08, 0.1, bz1 - bz0), (bxc - bw / 2 + k * bw / 3, -HD - bd + 0.02, (bz0 + bz1) / 2), M.timber, 0.01))
    for sx in (-1, 1): body.append(bx((0.05, bd - 0.05, bz1 - bz0), (bxc + sx * (bw / 2 + 0.05), -HD - bd / 2, (bz0 + bz1) / 2), M.glass))
    body.append(bx((bw + 0.1, 0.9, 0.5), (bxc, -HD - bd / 2 + 0.1, bz0 - 0.43), M.wall, 0.02))
    # loaves on the shelf behind the glass (simple: brown blobs, the real bread props go on the cart)
    for k in range(7):
        body.append(blob_l((bxc - bw / 2 + 0.25 + k * (bw - 0.5) / 6, -HD - bd / 2 + 0.05, bz0 + 0.12), M))
    # awning above the shop window: striped canvas slope + scalloped valance
    a0, a1 = bz1 + 0.42, bz1 + 0.04   # (low: the BAKERY board goes between the awning and the top rail, below the eave)
    th = math.atan2(a0 - a1, 1.0); Ls = math.hypot(a0 - a1, 1.0)
    aw = tb((bw + 0.6, Ls, 0.04), (0, 0, 0), awn, 1.0)
    aw.matrix_world = Matrix.Translation((bxc, -HD - 0.5, (a0 + a1) / 2)) @ Matrix.Rotation(th, 4, 'X'); apply(aw)
    body.append(aw)
    for k in range(9):
        x = bxc - (bw + 0.6) / 2 + (k + 0.5) * (bw + 0.6) / 9
        body.append(cyl('scal', 0.17, 0.03, (x, -HD - 1.05, a1 - 0.02), awn, 12, rot=(PI / 2, 0, 0)))
    for sx in (-1, 1): body.append(rod((bxc + sx * (bw / 2 + 0.25), -HD - 0.02, a0 + 0.05), (bxc + sx * (bw / 2 + 0.25), -HD - 1.0, a1 + 0.05), 0.025, M.metal, 6))
    # BAKERY board between the awning and the eave
    # BAKERY blade sign: hangs from an iron bracket between the bay and the door, sticking out of the front wall, painted on
    # both faces (+-X: read from beside the convoy, where the camera mostly is; the eave hides anything flat above the awning)
    sx0, sz = 0.86, 2.55   # x: right of the awning's end (0.70), left of the door surround (~1.0)
    body.append(rod((sx0, -HD, sz + 0.62), (sx0, -HD - 1.55, sz + 0.62), 0.03, M.metal, 6))
    body.append(rod((sx0, -HD, sz + 0.2), (sx0, -HD - 0.9, sz + 0.62), 0.02, M.metal, 6))
    for yy in (-HD - 0.38, -HD - 1.38): body.append(rod((sx0, yy, sz + 0.62), (sx0, yy, sz + 0.33), 0.012, M.metal, 4))
    body.append(bx((0.07, 1.22, 0.42), (sx0, -HD - 0.88, sz + 0.12), M.timber, 0.02))
    for f in (-1, 1): body.append(quad_x('signface', 1.12, 0.34, (sx0 + f * 0.04, -HD - 0.88, sz + 0.12), sg, f))
    for xs in (-1, 1): body.append(on_side(window(0.85, 1.15, M), xs, 0.2, 1.2, HW))
    body.append(on_back(window(1.0, 1.1, M, shutters=False), 0, 1.3, HD))
    R = roof(HW, HD, ZE, RISE, M, o=0.5, ox=0.42, wallmat=M.gable, ws=1 / 3.0)
    for xs in (-1, 1): R.append(on_side(round_window(0.3, M), xs, 0, ZE + 0.8, HW))
    # the oven chimney: brick, through the back slope, a little wider (the bread oven inside)
    X = HK.chimney(-1.3, 1.3, ZE - 0.6, ZE + RISE + 0.8, M, 1.0, 0.85)
    X.append(put(join(stoop(1.5, 0.42, 0, M, PF)), (1.55, -HD, 0)))
    X.append(put(lamp(M), (2.45, -HD + 0.01, PF + 1.9)))
    node(body, 'Body'); node(R, 'Roof'); node(X, 'Extra')
    done('t15_cottage_d')

def blob_l(loc, M):
    if not hasattr(M, 'crust'): M.crust = mat('Crust', (0.62, 0.36, 0.14), 0.7)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.13, location=loc)
    o = bpy.context.object; o.scale = (1.5, 0.9, 0.7); apply(o); bpy.ops.object.shade_smooth(); o.data.materials.append(M.crust); return o

def KFstripes(size=128, c1=(0.78, 0.14, 0.12), c2=(0.96, 0.92, 0.82), n=4):
    x = np.arange(size)[None, :] * np.ones((size, 1)); s = ((x // (size // (2 * n))) % 2)[..., None]
    return np.clip(np.array(c1) * s + np.array(c2) * (1 - s), 0, 1)

if __name__ == '__main__':
    which = sys.argv[1:] or ['a', 'b', 'c', 'd']
    for k in which: globals()['cottage_' + k]()
