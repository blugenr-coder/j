# #19 "Never Sit Down": THE SQUARE PROPS + THE BAKERY ROOM (design part). Real scale (1 u = 1 m; R6 Daniel 2.23, Mia 1.73, Dad
# 2.72). Blender Z-up, FRONT = -Y (= +Z in three.js), origin = the ground / floor centre unless noted.
#   t19_sign      THE BIG CHAIR's sign on two posts: an old painted board 2.6 x 1.3 (bottom 1.5, top 2.8) with a carved frame;
#                 'SignHungry' = "THE BIG CHAIR." / "HUNGRY SINCE 1925." (lines 3, 21-31), 'SignResting' = "THE BIG CHAIR." /
#                 "RESTING SINCE TODAY." (the sunrise variant, 35: hidden by default in three; same place); 'Posts' (+ the
#                 back of the board). PIL text, DejaVuSans-Bold (in-world text: allowed).
#   t19_stage     the town STAGE: a plank platform 10.0 (X) x 4.6 (Y) x 0.8, planks running front-to-back (0.3 wide), a
#                 painted skirt with a red / white / blue bunting swag along the front, 4-step stairs at the front left
#                 (x -3.4), a back rail. 'Squeak' = THE ODD-COLOURED PLANK (paler, greener, a knot: line 22), its ORIGIN = its
#                 top centre (dip it 1-2 cm when stepped on); plank index 18 of 33 = x +0.15 (Daniel steps on it from the stairs).
#   t19_bakery    the BAKERY ROOM 10.0 (X) x 8.0 (Y) x 4.2: pink / cream checker tile floor ('BakeryFloor'), mint beadboard
#                 wainscot + a pink rail + cream plaster walls, a white ceiling, THE DISPLAY COUNTER (glass front + top, cakes,
#                 cupcakes, pies on two glass shelves inside, a cash register + a bell on top) across the back of the shop
#                 (y +2.0, x -3.6 .. 2.0), the BREAD WALL behind it (3 oak shelves y +3.75, heights 1.55 / 2.15 / 2.75: the
#                 loaves go on in three), the kitchen door (back wall, x 3.6), THE SHOP WINDOW (front wall -Y, x -4.6 .. 1.4,
#                 sill 0.95, head 3.3, mullions) with THE WINDOW LEDGE (an oak eat-in ledge 0.4 deep at 1.12, where the two
#                 stools stand), the glazed front door (x 3.2), a hanging BAKERY board over the counter facing the room, a
#                 chalkboard menu on the left wall. Empties: 'StoolA' / 'StoolB' (the stools' spots at the ledge), 'MiaSpot'
#                 (Mia at the counter glass, facing +Y = three -Z), 'Baker' (behind the counter). Origin = the floor centre.
# Run: python3 src/models/t19_sets.py [sign stage bakery]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
from t15_cottages import quad
import kit as K
import math

def board_tex(lines, W=1024, H=512, seed=11, bg=(232, 220, 190), ink=(120, 20, 24), border=(90, 52, 30)):
    # an old painted sign: cream paint on wood with wear, dark red letters (auto-fit to the board), a border
    img = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(img)
    d.rectangle([10, 10, W - 11, H - 11], outline=border, width=max(6, W // 90))
    n = len(lines); fs = int(H * 0.62 / n)
    while fs > 10:
        f = ImageFont.truetype(FONT, fs)
        if max(d.textbbox((0, 0), t, font=f)[2] - d.textbbox((0, 0), t, font=f)[0] for t in lines) < W * 0.86: break
        fs -= 4
    for k, t in enumerate(lines):
        bb = d.textbbox((0, 0), t, font=f); cy = H * (k + 0.5) / n
        d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], cy - (bb[3] - bb[1]) / 2 - bb[1]), t, font=f, fill=ink)
    a = np.flipud(np.asarray(img).astype(np.float32) / 255).copy()
    a = a * (0.9 + 0.06 * HK.pn(H, W, 3, 60, seed)[..., None]) * (0.95 + 0.05 * HK.pn(H, W, 30, 30, seed + 1)[..., None])
    return np.clip(a, 0, 1)

def sign():
    reset()
    wood = T('SignWood', HK.plank_tex((0.42, 0.27, 0.15), 21, planks=2), 0.75); frame = mat('SignFrame', (0.3, 0.17, 0.09), 0.7)
    BW, BH, ZB = 2.6, 1.3, 1.5
    P = []
    for sx in (-1, 1):
        P.append(bx((0.14, 0.14, ZB + BH + 0.25), (sx * (BW / 2 - 0.12), 0.06, (ZB + BH + 0.25) / 2), wood, 0.02))
        P.append(bx((0.2, 0.2, 0.08), (sx * (BW / 2 - 0.12), 0.06, ZB + BH + 0.29), frame, 0.02))       # post caps
    P.append(bx((BW + 0.12, 0.08, BH + 0.12), (0, 0.04, ZB + BH / 2), wood, 0.02))                       # the board back
    for z in (ZB - 0.03, ZB + BH + 0.03): P.append(bx((BW + 0.16, 0.1, 0.07), (0, -0.01, z), frame, 0.015))
    for x in (-BW / 2 - 0.05, BW / 2 + 0.05): P.append(bx((0.07, 0.1, BH + 0.12), (x, -0.01, ZB + BH / 2), frame, 0.015))
    join(P, 'Posts')
    quad('SignHungry', BW, BH, (0, -0.014, ZB + BH / 2), T('SignHungryPaint', board_tex(['THE BIG CHAIR.', 'HUNGRY SINCE 1925.']), 0.8))
    quad('SignResting', BW, BH, (0, -0.004, ZB + BH / 2), T('SignRestingPaint', board_tex(['THE BIG CHAIR.', 'RESTING SINCE TODAY.'], seed=12), 0.8))
    done('t19_sign')

def stage():
    reset()
    W, D, H = 10.0, 4.6, 0.8
    plank = T('StagePlank', HK.plank_tex((0.62, 0.45, 0.28), 31, planks=1), 0.7)
    odd = T('StagePlankOdd', HK.plank_tex((0.74, 0.7, 0.5), 33, planks=1) * 1.0, 0.75)
    skirt = T('StageSkirt', HK.plank_tex((0.94, 0.92, 0.86), 35, planks=1), 0.7); trim = mat('StageTrim', (0.55, 0.12, 0.12), 0.6)
    post = mat('StagePost', (0.4, 0.26, 0.15), 0.7)
    P = []
    n = 33; pw = W / n
    sq = None
    for k in range(n):
        x = -W / 2 + (k + 0.5) * pw
        o = bx((pw - 0.012, D, 0.06), (x, 0, H - 0.03), odd if k == 18 else plank, 0.006)
        if k == 18:
            knot = sph(0.05, (x + 0.02, -0.6, H + 0.001), mat('StageKnot', (0.3, 0.18, 0.08), 0.8), scale=(1, 1.6, 0.05), seg=12, ring=6)
            sq = join([o, knot], 'Squeak'); K.set_origin(sq, (x, 0, H))
        else: P.append(o)
    for k in range(int(D / 0.6)):
        P.append(bx((W - 0.1, 0.1, 0.16), (0, -D / 2 + 0.3 + k * 0.6, H - 0.14), post, 0))                   # joists
    for sx in (-1, 0, 1):
        for sy in (-1, 1): P.append(bx((0.16, 0.16, H - 0.06), (sx * (W / 2 - 0.2), sy * (D / 2 - 0.2), (H - 0.06) / 2), post, 0.01))
    # skirt boards on the 4 sides (vertical), a trim band
    for sy in (-1, 1): P.append(uvp(bx((W, 0.04, H - 0.06), (0, sy * (D / 2 + 0.02), (H - 0.06) / 2), skirt, 0), 1.0))
    for sx in (-1, 1): P.append(uvp(bx((0.04, D, H - 0.06), (sx * (W / 2 + 0.02), 0, (H - 0.06) / 2), skirt, 0), 1.0))
    P.append(bx((W + 0.1, 0.07, 0.09), (0, -D / 2 - 0.03, H - 0.045), trim, 0.01))
    # bunting swag along the front (pennants red / white / blue on a sagging string)
    cols = [mat('BuntRed', (0.85, 0.15, 0.15), 0.6), mat('BuntWhite', (0.95, 0.95, 0.92), 0.6), mat('BuntBlue', (0.15, 0.3, 0.75), 0.6)]
    for s in range(4):
        x0 = -W / 2 + s * W / 4
        for k in range(6):
            u = (k + 0.5) / 6; x = x0 + u * W / 4; z = H - 0.12 - 0.22 * math.sin(math.pi * u)
            me = bpy.data.meshes.new('pen'); import bmesh as _b; bm = _b.new()
            v = [bm.verts.new((x - 0.13, -D / 2 - 0.06, z)), bm.verts.new((x + 0.13, -D / 2 - 0.06, z)), bm.verts.new((x, -D / 2 - 0.06, z - 0.3))]
            bm.faces.new(v); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('pen', me); bpy.context.collection.objects.link(o); o.data.materials.append(cols[(s * 6 + k) % 3]); P.append(o)
    # front stairs at the left (x -3.4): 4 steps up to the deck
    for k in range(4):
        P.append(tb((1.5, 0.32, H * (k + 1) / 5), (-3.4, -D / 2 - 0.16 - (3 - k) * 0.32, H * (k + 1) / 10), plank, 1.0, 0.01))
    # back rail
    for x in np.linspace(-W / 2 + 0.1, W / 2 - 0.1, 11): P.append(bx((0.08, 0.08, 0.9), (x, D / 2 - 0.08, H + 0.45), post, 0.01))
    P.append(bx((W - 0.1, 0.1, 0.08), (0, D / 2 - 0.08, H + 0.92), post, 0.01))
    join(P, 'Stage')
    done('t19_stage')

def cake(loc, r, h, cM, fM, M_top=None, top=True):
    o1 = K.cyl('cake', r, h, (loc[0], loc[1], loc[2] + h / 2), cM, verts=24, bevel=0.01)
    o2 = K.cyl('frost', r * 1.02, h * 0.25, (loc[0], loc[1], loc[2] + h * 0.9), fM, verts=24, bevel=0.01)
    L = [o1, o2]
    for k in range(8 if top else 0):
        a = k * math.pi / 4; L.append(sph(r * 0.12, (loc[0] + math.cos(a) * r * 0.75, loc[1] + math.sin(a) * r * 0.75, loc[2] + h * 1.05), M_top or fM, seg=8, ring=5))
    return L

def bakery():
    reset()
    W, D, H = 10.0, 8.0, 4.2
    fl = T('BakeryFloor', tiles_tex((0.96, 0.93, 0.86), (0.93, 0.6, 0.66), n=256, cells=4, grout=(0.8, 0.78, 0.74), gw=2, seed=8), 0.4)
    bead = T('BakeryWainscot', HK.plank_tex((0.62, 0.86, 0.76), 41, planks=10).transpose(1, 0, 2).copy(), 0.6)
    plaster = mat('BakeryPlaster', (0.98, 0.94, 0.84), 0.85); rail = mat('BakeryRail', (0.93, 0.5, 0.58), 0.5)
    ceil = mat('BakeryCeiling', (0.98, 0.97, 0.94), 0.9); oak = T('BakeryOak', HK.plank_tex((0.62, 0.42, 0.24), 43, planks=3), 0.55)
    glass = amat('BakeryGlass', (0.85, 0.95, 1.0), 0.22, 0.05); chrome = pmat('BakeryChrome', (0.86, 0.87, 0.9), 0.2, 1.0)
    skyW = emat('BakeryDaylight', (0.82, 0.92, 1.0), 1.2); frameM = mat('BakeryFrame', (0.96, 0.96, 0.94), 0.5)
    P = [uvp(bx((W, D, 0.1), (0, 0, -0.05), fl, 0), 0.5), bx((W, D, 0.1), (0, 0, H + 0.05), ceil, 0)]
    WL = 1.2
    def wall(cx, cy, sx, sy, zr):
        z0, z1 = zr; P.append(uvp(bx((sx, sy, z1 - z0), (cx, cy, (z0 + z1) / 2), bead if z1 <= WL + 1e-3 else plaster, 0), 1.0))
    # side walls + back wall (full), wainscot + plaster + rail
    for sx in (-1, 1):
        wall(sx * (W / 2 + 0.06), 0, 0.12, D, (0, WL)); wall(sx * (W / 2 + 0.06), 0, 0.12, D, (WL, H))
        P.append(bx((0.05, D, 0.08), (sx * (W / 2 - 0.0), 0, WL), rail, 0.01))
    wall(0, D / 2 + 0.06, W + 0.24, 0.12, (0, WL)); wall(0, D / 2 + 0.06, W + 0.24, 0.12, (WL, H))
    P.append(bx((W, 0.05, 0.08), (0, D / 2, WL), rail, 0.01))
    # the kitchen door in the back wall (x 3.6) (a swing door with a porthole)
    P.append(bx((1.3, 0.06, 2.6), (3.6, D / 2 - 0.02, 1.3), frameM, 0.01)); P.append(bx((1.15, 0.05, 2.5), (3.6, D / 2 - 0.05, 1.25), oak, 0.01))
    P.append(K.cyl('port', 0.18, 0.02, (3.6, D / 2 - 0.08, 1.8), glass, verts=24, rot=(1.5708, 0, 0)))
    # FRONT wall (-Y) with the shop window x -4.6 .. 1.4 (sill 0.95, head 3.3) and the door x 3.2 (2.7 high)
    yF = -D / 2 - 0.06
    def fw(x0, x1, z0, z1, m=None): P.append(uvp(bx((x1 - x0, 0.12, z1 - z0), ((x0 + x1) / 2, yF, (z0 + z1) / 2), m or (bead if z1 <= WL + 1e-3 else plaster), 0), 1.0))
    fw(-W / 2 - 0.12, -4.6, 0, H); fw(1.4, 2.6, 0, H); fw(3.8, W / 2 + 0.12, 0, H)
    fw(-4.6, 1.4, 0, 0.95); fw(-4.6, 1.4, 3.3, H); fw(2.6, 3.8, 2.7, H)
    P.append(bx((6.0, 0.03, 2.35), (-1.6, yF - 0.02, 2.125), glass, 0))
    for x in (-4.6, -2.6, -0.6, 1.4): P.append(bx((0.08, 0.16, 2.35), (x, yF, 2.125), frameM, 0.005))
    for z in (0.95, 2.6, 3.3): P.append(bx((6.08, 0.16, 0.08), (-1.6, yF, z), frameM, 0.005))
    P.append(bx((1.1, 0.05, 2.6), (3.2, yF + 0.02, 1.3), frameM, 0.01)); P.append(bx((0.8, 0.03, 1.6), (3.2, yF - 0.0, 1.6), glass, 0))
    P.append(rod((2.8, yF + 0.08, 1.1), (2.8, yF + 0.08, 1.5), 0.02, chrome, 8))
    # (the street outside is set dressing in three; a soft daylight panel far behind the glass keeps the window bright)
    P.append(bx((7.0, 0.02, 3.0), (-1.6, yF - 3.0, 2.0), skyW, 0))
    # THE WINDOW LEDGE (eat-in bar) along the inside of the shop window
    P.append(bx((6.1, 0.42, 0.06), (-1.6, yF + 0.27, 1.12), oak, 0.01))
    for x in (-4.3, -1.6, 1.1): P.append(bx((0.06, 0.3, 0.3), (x, yF + 0.2, 0.95), oak, 0.01))
    # THE DISPLAY COUNTER across the back (y +2.0, x -3.6 .. 2.0): oak base, glass front + top, 2 glass shelves of cakes
    CY, CX0, CX1, CH, CD = 2.0, -3.6, 2.0, 1.15, 0.9
    cx, cl = (CX0 + CX1) / 2, CX1 - CX0
    P.append(uvp(bx((cl, CD, 0.45), (cx, CY, 0.225), oak, 0.02), 1.5))
    P.append(bx((cl, CD - 0.1, 0.03), (cx, CY + 0.02, 0.465), chrome, 0))
    P.append(bx((cl, 0.02, CH - 0.48), (cx, CY - CD / 2 + 0.02, 0.48 + (CH - 0.48) / 2), glass, 0))
    P.append(bx((cl, CD, 0.02), (cx, CY, CH), glass, 0))
    for x in (CX0, CX1): P.append(bx((0.04, CD, CH - 0.45), (x, CY, 0.45 + (CH - 0.45) / 2), chrome, 0))
    P.append(bx((cl, CD - 0.1, 0.015), (cx, CY + 0.02, 0.82), glass, 0))
    pink = mat('CakePink', (0.98, 0.7, 0.78), 0.5); choc = mat('CakeChoc', (0.36, 0.2, 0.12), 0.6); cream = mat('CakeCream', (0.99, 0.96, 0.88), 0.5)
    sponge = mat('CakeSponge', (0.96, 0.82, 0.55), 0.7); berry = mat('CakeBerry', (0.85, 0.1, 0.18), 0.4); mint = mat('CakeMint', (0.62, 0.9, 0.76), 0.5)
    k = 0
    for x in np.arange(CX0 + 0.45, CX1 - 0.3, 0.75):
        f = [pink, choc, mint, cream][k % 4]; k += 1
        P += cake((x, CY + 0.05, 0.48), 0.25, 0.22, sponge, f, berry)
        for j in range(3):
            P += cake((x - 0.2 + j * 0.2, CY + 0.12, 0.835), 0.07, 0.08, sponge, [pink, cream, choc][(j + k) % 3], berry, top=False)
    # the cash register + a bell on top
    reg = mat('Register', (0.85, 0.75, 0.55), 0.35)
    P.append(bx((0.5, 0.45, 0.3), (1.5, CY + 0.1, CH + 0.16), reg, 0.03)); P.append(bx((0.42, 0.18, 0.18), (1.5, CY + 0.2, CH + 0.38), reg, 0.02))
    P.append(K.lathe('bell', [(0.0, 0.0), (0.09, 0.0), (0.085, 0.03), (0.06, 0.07), (0.0, 0.085)], chrome, segs=24, loc=(0.7, CY - 0.1, CH + 0.01)))
    # THE BREAD WALL (3 oak shelves) behind the counter + brackets
    for z in (1.55, 2.15, 2.75):
        P.append(bx((6.0, 0.5, 0.05), (-0.8, D / 2 - 0.25, z), oak, 0.01))
        for x in (-3.6, -0.8, 2.0): P.append(bx((0.05, 0.4, 0.2), (x, D / 2 - 0.22, z - 0.12), oak, 0.01))
    # the hanging BAKERY board over the counter (faces the room, -Y) + its chains
    bt = T('BakeryBoard', board_tex(['BAKERY'], W=1024, H=320, seed=14), 0.7)
    P.append(bx((2.4, 0.06, 0.8), (-0.8, 1.0, 3.25), oak, 0.02)); P.append(quad('BakeryBoardFace', 2.3, 0.72, (-0.8, 0.965, 3.25), bt))
    for x in (-1.8, 0.2): P.append(rod((x, 1.0, 3.65), (x, 1.0, H), 0.012, chrome, 6))
    # the chalkboard menu on the left wall (facing +X)
    from t15_cottages import quad_x
    cb = text_img(['TODAY', 'buns . cakes', 'pies . bread'], 512, 512, bg=(38, 48, 42), ink=(236, 236, 226), border=(150, 110, 70), size=70)
    P.append(bx((0.06, 1.6, 1.3), (-W / 2 + 0.03, -0.5, 2.1), oak, 0.01)); P.append(quad_x('Chalk', 1.45, 1.15, (-W / 2 + 0.065, -0.5, 2.1), T('BakeryChalk', cb, 0.9), 1))
    join(P, 'Bakery')
    # empties (spots)
    node_empty('StoolA', (-3.0, yF + 0.75, 0)); node_empty('StoolB', (-0.4, yF + 0.75, 0))
    node_empty('MiaSpot', (-1.2, CY - CD / 2 - 0.7, 0)); node_empty('Baker', (-0.6, CY + 1.0, 0))
    done('t19_bakery')

if __name__ == '__main__':
    ALL = ['sign', 'stage', 'bakery']
    for k in (sys.argv[1:] or ALL): globals()[k]()
