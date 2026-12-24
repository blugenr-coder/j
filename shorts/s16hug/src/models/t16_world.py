# #16 "Hug Before Midnight": THE WORLD part's square props (bpy, the s7 / lake kit cwkit; bevelled, textured, snow modelled).
#   t16_restroom  the public WC kiosk for Mr. Fenn (docs/ASSETS.md T2): brick walls on a stone plinth, a shingled gable roof with
#                 modelled snow + icicles, a timber gable with a "RESTROOM" board, a green plank door with a crescent-moon cut-out
#                 on a HINGE PIVOT node 'RestroomDoor' (rotation about three Y: negative = opens outward / toward +Z), a dim lit
#                 interior (tiled floor, a toilet, a paper holder, a ceiling lamp), a lamp bracket over the door, frosted side
#                 window. Footprint 3.4 x 2.8, origin = ground centre, front (door) = -Y Blender = three +Z. Node 'DoorAt' =
#                 the threshold centre outside, 'DoorHinge' = the hinge foot.
#   t16_banner    the "HAPPY NEW YEAR!" banner over the south street: two timber posts (7.2 high, x +-4.6) wrapped with garland,
#                 lanterns on top (LampGlass), a red cloth banner (double-sided text) on a rope, bunting below. Origin = ground
#                 centre between the posts, the banner faces -Y (three +Z) and +Y (the back reads too).
#   t16_brazier   an iron fire basket on three legs with logs and FLAMES (node 'Flames', material 'FireGlow', emissive) + embers.
#   t16_snowman   a snowman (three noisy snow balls, coal eyes / smile / buttons, carrot nose, red knitted scarf, top hat, twig
#                 arms). Height ~2.0. Faces -Y.
#   t16_sled      a wooden sled (slats on curved red runners, a pull rope).
#   t16_gifts     a pile of five wrapped presents (wrapping-paper textures, ribbons, bows).
#   t16_fwshell   last year's skidding FIREWORK: a red paper tube with gold spiral bands, a cone nose, a fizzing fuse end,
#                 a stick. Long axis = Blender X (three X), nose at +X; origin = the tube centre. Node 'FuseEnd' (-X end).
# Run:  cd /home/user/j/shorts/s16hug && python3 src/models/t16_world.py [restroom banner brazier snowman sled gifts fwshell]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *
import houses as H
from kit_festival import cloth, sag_pts, wire

def tbx(name, size, loc, m, s, bev=0.0):
    o = box(name, size, loc, m, bev, 2 if bev else 1); uvbox(o, s); return o

def snow_lump(name, w, dpt, loc, m, h=0.16, seed_=1):
    o = box(name, (w, dpt, h), loc, m, min(h * 0.45, 0.08), 3); noisy(o, h * 0.35, seed_, 2.2); return o

def snowm(): return pmat('Snow', (0.94, 0.96, 1.0), 0.75)
def icem(): return pmat('Icicle', (0.78, 0.9, 1.0), 0.12)

def icicles(prefix, x0, x1, y, z, m, n, seed_):
    rng = np.random.default_rng(seed_); P = []
    for k in range(n):
        x = x0 + (x1 - x0) * (k + rng.uniform(0.2, 0.8)) / n; L = rng.uniform(0.12, 0.42)
        o = H.cone(rng.uniform(0.03, 0.05), 0.002, L, (x, y, z - L / 2), m, 6, 0); o.rotation_euler = (PI, 0, 0); o.name = f'{prefix}{k}'; P.append(o)
    return P

def garland_pts(name, pts, m, r=0.14, berry=None, seed_=1):
    rng = np.random.default_rng(seed_); P = []
    for k, p in enumerate(pts):
        P.append(ico(f'{name}{k}', r * rng.uniform(0.85, 1.15), tuple(p), m, scale=(1.2, 1.0, 0.9), sub=1))
        if berry is not None and k % 3 == 1: P.append(ico(f'{name}b{k}', r * 0.3, tuple(Vector(p) + Vector((0, -r * 0.9, 0))), berry, sub=1))
    return P

# ---------------------------------------------------------------------------------------------------------------- RESTROOM
def build_restroom():
    reset(); seed(1601)
    brick = tmat('KioskBrick', lambda: H.brick_tex((0.52, 0.26, 0.19), 71), key='t16_kiosk_brick', rough=0.9)
    stone = tmat('KioskStone', lambda: ashlar_arr((0.7, 0.68, 0.64), 72, 512, 2, 3), key='t16_kiosk_stone', rough=0.9)
    trim = tmat('KioskTrim', lambda: H.plaster_tex((0.88, 0.85, 0.78), 73), key='t16_kiosk_trim', rough=0.85)
    shing = tmat('KioskShingle', lambda: H.shingle_tex((0.26, 0.2, 0.22), 74), key='t16_kiosk_shingle', rough=0.85)
    board = tmat('KioskBoards', lambda: H.plank_tex((0.42, 0.28, 0.17), 75, 256, 8), key='t16_kiosk_boards', rough=0.85)
    doorm = tmat('KioskDoor', lambda: H.plank_tex((0.16, 0.36, 0.24), 76, 256, 5), key='t16_kiosk_door', rough=0.7)
    tile = tmat('KioskTile', lambda: H.stone_tex((0.62, 0.66, 0.7), 77, 128, 10), key='t16_kiosk_tile', rough=0.5)
    porcelain = pmat('Porcelain', (0.93, 0.94, 0.95), 0.25)
    inner = pmat('KioskInner', (0.55, 0.6, 0.62), 0.8)
    iron = pmat('KioskIron', (0.05, 0.05, 0.055), 0.45, 0.6)
    brass = pmat('KioskBrass', (0.85, 0.66, 0.3), 0.35, 0.8)
    snow, ice = snowm(), icem()
    lamp = glow('LampGlass', (1.0, 0.8, 0.45), 4.0)
    win = glow('Window', (1.0, 0.84, 0.56), 1.6)
    paper = pmat('TPWhite', (0.97, 0.96, 0.93), 0.9)
    def sign_arr():
        def dr(d, img):
            W, Hh = img.size
            d.rounded_rectangle((6, 6, W - 6, Hh - 6), 18, fill=(28, 52, 40), outline=(214, 180, 96), width=8)
            draw_center(d, 'RESTROOM', F_SLAB, W / 2, Hh / 2 + 2, W - 70, Hh - 40, (246, 230, 190), 2, (30, 24, 16))
        return text_arr(768, 160, (28, 52, 40), dr)
    signm = tmat('KioskSign', sign_arr, key='t16_kiosk_sign', rough=0.6)
    def wc_arr():
        def dr(d, img):
            W, Hh = img.size
            d.ellipse((6, 6, W - 6, Hh - 6), fill=(236, 230, 214), outline=(40, 40, 46), width=10)
            draw_center(d, 'WC', F_SANS, W / 2, Hh / 2 + 4, W - 80, Hh - 90, (30, 60, 120))
        return text_arr(256, 256, (236, 230, 214), dr)
    wcm = tmat('KioskWC', wc_arr, key='t16_kiosk_wc', rough=0.5)
    P = []
    HW, HD, T, Z0, ZT = 1.7, 1.4, 0.2, 0.28, 3.0
    DX0, DX1, DH = -0.25, 0.75, 2.2          # the door opening (front wall), hinge at DX0
    # plinth + floor
    P.append(tbx('KPlinth', (2 * HW + 0.3, 2 * HD + 0.3, Z0), (0, 0, Z0 / 2), stone, 1 / 1.2, 0.03))
    P.append(tbx('KFloor', (2 * HW - 2 * T, 2 * HD - 2 * T, 0.04), (0, 0, Z0 + 0.02), tile, 1 / 0.6))
    # the step out of the door
    P.append(tbx('KStep', (1.3, 0.45, 0.16), ((DX0 + DX1) / 2, -HD - 0.32, 0.08), stone, 1 / 1.2, 0.03))
    # walls: back, sides, front split round the door
    hz = ZT - Z0
    P.append(tbx('KWallB', (2 * HW, T, hz), (0, HD - T / 2, Z0 + hz / 2), brick, 1 / 1.4))
    for s in (-1, 1): P.append(tbx('KWallS', (T, 2 * HD - 2 * T, hz), (s * (HW - T / 2), 0, Z0 + hz / 2), brick, 1 / 1.4))
    fy = -HD + T / 2
    P.append(tbx('KWallFL', (DX0 + HW, T, hz), ((-HW + DX0) / 2, fy, Z0 + hz / 2), brick, 1 / 1.4))
    P.append(tbx('KWallFR', (HW - DX1, T, hz), ((DX1 + HW) / 2, fy, Z0 + hz / 2), brick, 1 / 1.4))
    P.append(tbx('KWallFT', (DX1 - DX0, T, hz - DH), ((DX0 + DX1) / 2, fy, Z0 + DH + (hz - DH) / 2), brick, 1 / 1.4))
    # inner faces (plastered, pale) so the open door shows a lit room, not brick-in-brick
    P.append(box('KInB', (2 * HW - 2 * T - 0.02, 0.02, hz - 0.1), (0, HD - T - 0.01, Z0 + hz / 2), inner, 0, 1))
    for s in (-1, 1): P.append(box('KInS', (0.02, 2 * HD - 2 * T - 0.02, hz - 0.1), (s * (HW - T - 0.01), 0, Z0 + hz / 2), inner, 0, 1))
    P.append(box('KCeil', (2 * HW - 2 * T, 2 * HD - 2 * T, 0.05), (0, 0, ZT - 0.03), inner, 0, 1))
    # corner quoins + door surround + cornice
    for x in (-HW, HW):
        for y in (-HD, HD):
            for k in range(5):
                big = k % 2 == 0; z = Z0 + 0.2 + k * 0.56
                P.append(tbx('KQ', (0.34 if big else 0.24, 0.24 if big else 0.34, 0.3), (x + (0.05 if big else 0) * np.sign(x), y + (0 if big else 0.05) * np.sign(y), z + 0.15), trim, 1 / 1.2, 0.015))
    for x in (DX0 - 0.09, DX1 + 0.09): P.append(box('KJamb', (0.18, T + 0.1, DH + 0.1), (x, fy, Z0 + (DH + 0.1) / 2), trim, 0.02, 1))
    P.append(box('KLintel', (DX1 - DX0 + 0.5, T + 0.14, 0.24), ((DX0 + DX1) / 2, fy, Z0 + DH + 0.14), trim, 0.02, 1))
    P.append(snow_lump('SnLintel', DX1 - DX0 + 0.42, 0.2, ((DX0 + DX1) / 2, fy - 0.03, Z0 + DH + 0.3), snow, 0.07, 3))
    P.append(box('KCornice', (2 * HW + 0.24, 2 * HD + 0.24, 0.18), (0, 0, ZT + 0.09), trim, 0.02, 1))
    # gable roof, ridge along Y (front gable faces the square)
    pitch = math.radians(34); ov = 0.3; run = HW + ov; Lr = run / math.cos(pitch); rise = HW * math.tan(pitch)
    for s in (-1, 1):
        r = box('KRoof', (Lr, 2 * HD + 0.7, 0.14), (0, 0, 0), shing, 0.02, 1); uvbox(r, 1 / 1.1)
        r.rotation_euler = (0, s * pitch, 0); r.location = (s * run / 2, 0, ZT + 0.18 + (HW - run / 2) * math.tan(pitch) + 0.07); P.append(r)
        sn = box('KRoofSnow', (Lr - 0.05, 2 * HD + 0.62, 0.16), (0, 0, 0), snow, 0.06, 3); noisy(sn, 0.05, 11 + s, 2.0)
        n = Vector((s * math.sin(pitch), 0, math.cos(pitch)))
        sn.rotation_euler = r.rotation_euler; sn.location = Vector(r.location) + n * 0.15; P.append(sn)
        # icicles along the eave
        ez = ZT + 0.18 - ov * math.tan(pitch) + 0.02
        for o in icicles('KIc', -HD - 0.3, HD + 0.3, 0, ez, ice, 9, 20 + s):
            x, y_, z = o.location; o.location = (s * (HW + ov - 0.05), x, z); P.append(o)
    P.append(box('KRidge', (0.2, 2 * HD + 0.75, 0.16), (0, 0, ZT + 0.18 + rise + 0.12), trim, 0.03, 2))
    P.append(snow_lump('SnRidge', 0.36, 2 * HD + 0.7, (0, 0, ZT + rise + 0.42), snow, 0.12, 13))
    for y, nm in ((-HD - 0.02, 'F'), (HD + 0.02, 'B')):
        g = prism('KGable' + nm, [(-HW, 0), (HW, 0), (0, rise)], 0.14, board, (0, y, ZT + 0.18)); uvbox(g, 1 / 1.0); P.append(g)
        # barge boards
        for s in (-1, 1):
            bb = box('KBarge', (Lr + 0.05, 0.08, 0.16), (0, 0, 0), trim, 0.02, 1); bb.rotation_euler = (0, s * pitch, 0)
            bb.location = (s * run / 2, y + (-0.09 if nm == 'F' else 0.09), ZT + 0.18 + (HW - run / 2) * math.tan(pitch) + 0.02); P.append(bb)
    # the RESTROOM board on the front gable, the WC roundel beside the door
    sg = decal('KSignBoard', rect(1.62, 0.34), signm, (0, -HD - 0.11, ZT + 0.55)); P.append(sg)
    P.append(box('KSignBack', (1.7, 0.06, 0.4), (0, -HD - 0.07, ZT + 0.55), board, 0.01, 1))
    wc = decal('KWCdisc', rect(0.5, 0.5), wcm, (-0.95, -HD - 0.012, Z0 + 1.6)); P.append(wc)
    # lamp bracket over the door
    LX = (DX0 + DX1) / 2
    P.append(rod('KLampArm', (LX, -HD, Z0 + DH + 0.62), (LX, -HD - 0.42, Z0 + DH + 0.62), 0.025, iron))
    P.append(rod('KLampDrop', (LX, -HD - 0.42, Z0 + DH + 0.62), (LX, -HD - 0.42, Z0 + DH + 0.5), 0.015, iron))
    P.append(H.cone(0.17, 0.05, 0.12, (LX, -HD - 0.42, Z0 + DH + 0.48), iron, 12, 0))
    P.append(box('KLampGlass', (0.18, 0.18, 0.22), (LX, -HD - 0.42, Z0 + DH + 0.3), lamp, 0.03, 2))
    P.append(box('KLampBase', (0.22, 0.22, 0.04), (LX, -HD - 0.42, Z0 + DH + 0.18), iron, 0.01, 1))
    # side windows (frosted, lit)
    for s in (-1, 1):
        P.append(box('KWin', (0.05, 0.6, 0.5), (s * (HW + 0.005), 0.2, Z0 + 1.95), win, 0, 1))
        P.append(box('KWinFr', (0.08, 0.72, 0.08), (s * (HW + 0.02), 0.2, Z0 + 2.24), trim, 0.01, 1))
        P.append(box('KWinSill', (0.16, 0.76, 0.08), (s * (HW + 0.05), 0.2, Z0 + 1.66), trim, 0.01, 1))
        P.append(snow_lump('SnWin', 0.14, 0.7, (s * (HW + 0.06), 0.2, Z0 + 1.73), snow, 0.05, 30 + s))
        P.append(box('KWinMul', (0.07, 0.04, 0.5), (s * (HW + 0.02), 0.2, Z0 + 1.95), trim, 0, 1))
    # interior: toilet + paper holder + ceiling lamp
    TX, TY = (DX0 + DX1) / 2, HD - T - 0.36
    bowl = lathe_uv('Bowl', [(0.0, 0.0), (0.16, 0.0), (0.2, 0.18), (0.26, 0.36), (0.25, 0.42), (0.0, 0.42)], porcelain, 24)
    bowl.location = (TX, TY - 0.08, Z0 + 0.04); bowl.scale = (1.0, 1.25, 1.0); P.append(bowl)
    P.append(box('Seat', (0.5, 0.58, 0.05), (TX, TY - 0.1, Z0 + 0.48), pmat('SeatWood', (0.45, 0.3, 0.18), 0.6), 0.02, 2))
    P.append(box('Tank', (0.5, 0.2, 0.42), (TX, TY + 0.22, Z0 + 0.8), porcelain, 0.03, 2))
    P.append(rod('Chain', (TX + 0.18, TY + 0.2, Z0 + 1.0), (TX + 0.18, TY + 0.2, Z0 + 1.5), 0.008, brass))
    P.append(rod('TPBar', (HW - T - 0.02, 0.15, Z0 + 0.8), (HW - T - 0.2, 0.15, Z0 + 0.8), 0.015, brass))
    tp = cyl('TPRoll', 0.08, 0.14, (HW - T - 0.13, 0.15, Z0 + 0.8), paper, 16, (0, PI / 2, 0)); P.append(tp)
    P.append(box('KCeilLamp', (0.3, 0.3, 0.08), (0, 0, ZT - 0.09), lamp, 0.02, 1))
    # snow drifts at the base, a lump on the step
    rng = np.random.default_rng(5)
    for k, (x, y, w, d) in enumerate(((-1.1, -HD - 0.2, 1.0, 0.4), (1.3, -HD - 0.18, 0.7, 0.36), (HW + 0.2, -0.5, 0.4, 1.8), (-HW - 0.2, 0.4, 0.4, 2.2), (0.2, HD + 0.2, 2.6, 0.4))):
        P.append(snow_lump(f'SnDrift{k}', w, d, (x, y, 0.06), snow, 0.22, 60 + k))
    # the plinth top ledge snow
    P.append(snow_lump('SnPlinthL', 1.3, 0.16, (-1.05, -HD - 0.08, Z0 + 0.03), snow, 0.06, 70))
    P.append(snow_lump('SnPlinthR', 0.8, 0.16, (1.3, -HD - 0.08, Z0 + 0.03), snow, 0.06, 71))
    joinp('Kiosk', P)
    # the DOOR on its hinge pivot (closed = rotation 0): planks, Z-brace, the crescent moon cut-out, brass handle
    DW = DX1 - DX0 - 0.04
    D = [tbx('DoorLeaf', (DW, 0.07, DH - 0.04), (DW / 2 + 0.02, 0, (DH - 0.04) / 2 + 0.01), doorm, 1 / 1.0, 0.01)]
    for z in (0.35, DH - 0.4): D.append(box('DoorRail', (DW - 0.1, 0.05, 0.14), (DW / 2 + 0.02, -0.055, z), doorm, 0.01, 1))
    br = box('DoorBrace', (math.hypot(DW - 0.2, DH - 0.95), 0.05, 0.12), (0, 0, 0), doorm, 0.01, 1)
    br.rotation_euler = (0, -math.atan2(DH - 0.95, DW - 0.2), 0); br.location = (DW / 2 + 0.02, -0.055, DH / 2 - 0.02); D.append(br)
    moon = prism('DoorMoon', [(math.cos(a) * 0.15, math.sin(a) * 0.15) for a in np.linspace(-PI * 0.75, PI * 0.75, 12)] +
                 [(0.05 + math.cos(a) * 0.12, math.sin(a) * 0.12) for a in np.linspace(PI * 0.7, -PI * 0.7, 12)], 0.08, lamp, (DW / 2 + 0.02, 0, DH - 0.55))
    D.append(moon)
    D.append(ico('DoorKnob', 0.05, (DW - 0.1, -0.08, 1.05), brass, sub=2))
    D.append(box('DoorPlate', (0.07, 0.02, 0.2), (DW - 0.1, -0.045, 1.05), brass, 0.005, 1))
    for z in (0.3, DH - 0.35): D.append(box('Hinge', (0.34, 0.02, 0.06), (0.17, -0.05, z), iron, 0.005, 1))
    dm = joinp('DoorMesh', D)
    pv = group('RestroomDoor', [], (0, 0, 0)); dm.parent = pv; dm.location = (0, 0, 0); pv.location = (DX0, fy - 0.02, Z0)
    for o in bpy.data.objects:
        if o.type == 'MESH': o.data.validate()
    root = group('Restroom16', [o for o in bpy.data.objects if o.parent is None and o.name != 'Restroom16'])
    add_empty('DoorAt', ((DX0 + DX1) / 2, -HD - 0.5, 0), root)
    add_empty('DoorHinge', (DX0, -HD, 0), root)
    finish('t16_restroom')

# ---------------------------------------------------------------------------------------------------------------- BANNER
def build_banner():
    reset(); seed(1602)
    post = woodm('BannerPost', (0.36, 0.24, 0.15), 81, 0.2)
    green = pmat('Garland', (0.06, 0.22, 0.1), 0.85); red = pmat('BowRed', (0.75, 0.08, 0.08), 0.5)
    gold = pmat('Gilt', (0.92, 0.72, 0.28), 0.3, 0.85); iron = pmat('BannerIron', (0.05, 0.05, 0.055), 0.45, 0.6)
    rope = ropem('BannerRope'); snow = snowm(); lamp = glow('LampGlass', (1.0, 0.8, 0.45), 4.0)
    def ban_arr():
        def dr(d, img):
            W, Hh = img.size
            # deep red cloth with a woven feel, a gold border, stars, the words in gold with a dark outline
            a = np.asarray(img).astype(np.float32)
            d.rectangle((0, 0, W, Hh), fill=(150, 18, 28))
            for y in range(0, Hh, 4): d.line([(0, y), (W, y)], fill=(140, 14, 24), width=1)
            d.rectangle((14, 14, W - 14, Hh - 14), outline=(236, 190, 80), width=10)
            d.rectangle((30, 30, W - 30, Hh - 30), outline=(236, 190, 80), width=3)
            for k, (x, y, r) in enumerate(((90, 140, 34), (W - 90, 140, 34), (210, 70, 16), (W - 210, 70, 16), (200, 220, 14), (W - 200, 220, 14))):
                pts = [(x + math.cos(-PI / 2 + j * PI / 5) * (r if j % 2 == 0 else r * 0.45), y + math.sin(-PI / 2 + j * PI / 5) * (r if j % 2 == 0 else r * 0.45)) for j in range(10)]
                d.polygon(pts, fill=(250, 214, 110))
            draw_center(d, 'HAPPY NEW YEAR!', F_SLAB, W / 2, Hh / 2 + 4, W - 360, Hh - 80, (252, 220, 120), 6, (60, 8, 10))
        return text_arr(2048, 300, (150, 18, 28), dr)
    banm = tmat('BannerCloth', ban_arr, key='t16_banner_cloth', rough=0.85)
    buntc = [pmat(f'Bunting{k}', c, 0.8) for k, c in enumerate(((0.85, 0.12, 0.12), (0.95, 0.75, 0.2), (0.12, 0.45, 0.3), (0.95, 0.94, 0.9)))]
    P = []
    PX, PH = 4.6, 7.2
    for s in (-1, 1):
        x = s * PX
        P.append(tbx('Post', (0.28, 0.28, PH), (x, 0, PH / 2), post, 1 / 1.0, 0.02))
        P.append(tbx('PostFoot', (0.6, 0.6, 0.35), (x, 0, 0.175), pmat('PostStone', (0.62, 0.6, 0.58), 0.9), 1, 0.03))
        P.append(snow_lump('SnFoot', 0.56, 0.56, (x, 0, 0.4), snow, 0.1, 3 + s))
        P.append(box('PostCap', (0.42, 0.42, 0.12), (x, 0, PH + 0.06), post, 0.02, 1))
        # lantern on top
        P.append(box('LanBase', (0.3, 0.3, 0.06), (x, 0, PH + 0.15), iron, 0.01, 1))
        P.append(box('LanGlass', (0.24, 0.24, 0.36), (x, 0, PH + 0.36), lamp, 0.02, 1))
        for cx in (-0.13, 0.13):
            for cy in (-0.13, 0.13): P.append(rod('LanBar', (x + cx, cy, PH + 0.18), (x + cx, cy, PH + 0.55), 0.012, iron, 6))
        P.append(H.cone(0.24, 0.03, 0.2, (x, 0, PH + 0.65), iron, 4, PI / 4))
        P.append(snow_lump('SnLan', 0.3, 0.3, (x, 0, PH + 0.7), snow, 0.06, 7 + s))
        # garland spiralling up the post
        pts = [Vector((x + math.cos(u * 5 * 2 * PI) * 0.2, math.sin(u * 5 * 2 * PI) * 0.2, 0.5 + u * (PH - 1.0))) for u in np.linspace(0, 1, 46)]
        P += garland_pts('PG', pts, green, 0.11, red, 20 + s)
        # bracket arm
        P.append(rod('Arm', (x, 0, PH - 0.3), (x - s * 0.5, 0, PH - 0.3), 0.03, iron, 8))
    # the rope + the banner cloth (both faces)
    BW, BH, BZ = 7.6, 1.15, PH - 0.42
    for pts in (sag_pts((-PX + 0.5, 0, BZ), (PX - 0.5, 0, BZ), 0.12, 14),):
        P += wire('Rope', pts, 0.025, rope, 6)
    for back, y in ((False, -0.02), (True, 0.02)):
        c = cloth('Banner' + ('B' if back else 'F'), BW, BH, banm, 0.0, 0.05, back, 24, 6, 0.5); c.location = (0, y, BZ - 0.05); P.append(c)
    for k in range(9): P.append(torus('Ring', 0.05, 0.012, (-BW / 2 + 0.2 + k * (BW - 0.4) / 8, 0, BZ), gold, (PI / 2, 0, 0), 12, 4))
    P.append(snow_lump('SnBanner', BW - 0.3, 0.12, (0, 0, BZ + 0.06), snow, 0.05, 31))
    # bunting below: triangle flags on a sagging line
    bp = sag_pts((-PX, 0, BZ - 1.55), (PX, 0, BZ - 1.55), 0.55, 24)
    P += wire('BuntLine', bp, 0.012, rope, 5)
    for k in range(1, 24):
        p = bp[k]; f = prism(f'Flag{k}', [(-0.16, 0), (0.16, 0), (0, -0.38)], 0.015, buntc[k % 4], (p.x, 0, p.z - 0.02)); P.append(f)
    joinp('Banner', P)
    finish('t16_banner')

# ---------------------------------------------------------------------------------------------------------------- BRAZIER
def build_brazier():
    reset(); seed(1603)
    iron = pmat('BrazierIron', (0.07, 0.065, 0.06), 0.55, 0.6)
    rust = tmat('BrazierRust', lambda: paint_arr((0.2, 0.12, 0.08), 91, 256, 0.35, 0.4), key='t16_brazier_rust', rough=0.8)
    logm = woodm('BrazierLog', (0.32, 0.2, 0.11), 92, 0.4)
    char = pmat('Charcoal', (0.05, 0.04, 0.035), 0.9)
    ember = glow('EmberGlow', (1.0, 0.3, 0.05), 1.4)
    fire1 = glow('FireGlow', (1.0, 0.4, 0.06), 1.4); fire2 = glow('FireGlowCore', (1.0, 0.78, 0.32), 1.8)
    P = []
    R, Z = 0.48, 0.75
    bowl = lathe_uv('Basket', [(0.0, Z - 0.02), (0.2, Z - 0.02), (0.34, Z + 0.05), (0.44, Z + 0.2), (R, Z + 0.38), (R + 0.02, Z + 0.42), (R - 0.03, Z + 0.42), (R - 0.06, Z + 0.37), (0.4, Z + 0.2), (0.3, Z + 0.08), (0.0, Z + 0.04)], rust, 28)
    P.append(bowl)
    P.append(torus('Rim', R, 0.03, (0, 0, Z + 0.42), iron, (0, 0, 0), 32, 6))
    for k in range(3):
        a = k / 3 * 2 * PI
        P.append(rod('Leg', (math.cos(a) * 0.3, math.sin(a) * 0.3, Z + 0.06), (math.cos(a) * 0.52, math.sin(a) * 0.52, 0.0), 0.03, iron, 8))
        P.append(ico('Foot', 0.05, (math.cos(a) * 0.52, math.sin(a) * 0.52, 0.03), iron, sub=1))
    P.append(torus('LegRing', 0.4, 0.018, (0, 0, 0.3), iron, (0, 0, 0), 24, 5))
    # vents (dark slots with an ember glow behind)
    for k in range(10):
        a = k / 10 * 2 * PI; o = box('Vent', (0.05, 0.06, 0.16), (math.cos(a) * 0.43, math.sin(a) * 0.43, Z + 0.22), ember, 0, 1); o.rotation_euler = (0, 0, a); P.append(o)
    # logs + coals
    rng = np.random.default_rng(9)
    for k in range(5):
        a = k / 5 * 2 * PI + rng.uniform(-0.3, 0.3)
        l = cyl('Log', 0.06, 0.55, (math.cos(a) * 0.12, math.sin(a) * 0.12, Z + 0.34), logm, 10, (rng.uniform(1.0, 1.3), 0, a + PI / 2)); P.append(l)
    for k in range(14):
        a = rng.uniform(0, 2 * PI); r = rng.uniform(0, 0.34)
        P.append(ico('Coal', rng.uniform(0.04, 0.07), (math.cos(a) * r, math.sin(a) * r, Z + 0.3), ember if k % 2 else char, sub=1))
    joinp('Brazier', P)
    # flames (separate node: the story scales / flickers it): a tall core + licking tongues leaning out, embers' glow under them
    F = []
    for k in range(10):
        a = k / 10 * 2 * PI + 0.4; r = 0.16 + 0.06 * (k % 2); h = rng.uniform(0.3, 0.62)
        o = H.cone(rng.uniform(0.06, 0.1), 0.0, h, (0, 0, 0), fire1, 8, 0); noisy(o, 0.012, 40 + k, 9)
        o.rotation_euler = (-math.sin(a) * 0.3, math.cos(a) * 0.3, 0); o.location = (math.cos(a) * r, math.sin(a) * r, Z + 0.36 + h / 2); F.append(o)
    for k in range(4):
        a = k / 4 * 2 * PI + 1.0; h = rng.uniform(0.6, 0.85)
        o = H.cone(0.12, 0.0, h, (math.cos(a) * 0.06, math.sin(a) * 0.06, Z + 0.36 + h / 2), fire1, 10, 0); noisy(o, 0.015, 60 + k, 7); F.append(o)
    for k in range(3):
        a = k / 3 * 2 * PI; o = H.cone(0.07, 0.0, 0.42, (math.cos(a) * 0.05, math.sin(a) * 0.05, Z + 0.36 + 0.21), fire2, 8, 0); F.append(o)
    fm = joinp('FlamesMesh', F)
    pv = group('Flames', [], (0, 0, Z + 0.35)); fm.parent = pv; fm.location = (0, 0, -(Z + 0.35))
    finish('t16_brazier')

# ---------------------------------------------------------------------------------------------------------------- SNOWMAN
def build_snowman():
    reset(); seed(1604)
    snow = snowm(); coal = pmat('Coal', (0.03, 0.03, 0.035), 0.6)
    carrot = pmat('Carrot', (0.95, 0.42, 0.08), 0.6)
    scarf = tmat('ScarfKnit', lambda: H.plank_tex((0.78, 0.1, 0.1), 101, 128, 10), key='t16_scarf', rough=0.95)
    hat = pmat('HatFelt', (0.06, 0.06, 0.07), 0.7); band = pmat('HatBand', (0.7, 0.08, 0.08), 0.6)
    twig = pmat('Twig', (0.24, 0.15, 0.08), 0.9)
    P = []
    for k, (r, z) in enumerate(((0.62, 0.55), (0.46, 1.32), (0.33, 1.9))):
        o = ico(f'Ball{k}', r, (0, 0, z), snow, (1.0, 1.0, 0.92), 3); noisy(o, 0.025, 3 + k, 3.0); P.append(o)
    P.append(snow_lump('SnBase', 1.4, 1.3, (0, 0, 0.04), snow, 0.14, 9))
    for x in (-0.11, 0.11): P.append(ico('Eye', 0.045, (x, -0.29, 2.0), coal, sub=1))
    for k in range(7):
        a = PI + 0.35 + k / 6 * (PI - 0.7); P.append(ico('Smile', 0.025, (math.cos(a) * 0.16, -0.3 + abs(math.sin(a)) * 0.02, 1.86 + math.sin(a) * 0.09), coal, sub=1))
    nose = H.cone(0.055, 0.005, 0.32, (0, -0.42, 1.93), carrot, 10, 0); nose.rotation_euler = (PI / 2, 0, 0); P.append(nose)
    for k, z in enumerate((1.48, 1.3, 1.12, 0.7)): P.append(ico('Button', 0.05, (0, -0.45 if z > 1 else -0.6, z), coal, sub=1))
    P.append(torus('Scarf', 0.3, 0.075, (0, 0, 1.66), scarf, (0, 0, 0), 24, 8))
    tl = box('ScarfTail', (0.16, 0.05, 0.5), (0.18, -0.36, 1.42), scarf, 0.02, 2); tl.rotation_euler = (0.25, 0.15, 0.1); P.append(tl)
    for k in range(4): P.append(box('Fringe', (0.025, 0.02, 0.08), (0.12 + k * 0.04, -0.4, 1.15), scarf, 0, 1))
    P.append(cyl('HatBrim', 0.3, 0.035, (0, 0, 2.17), hat, 24))
    P.append(cyl('HatTop', 0.2, 0.36, (0.0, 0.0, 2.36), hat, 24))
    P.append(cyl('HatBand', 0.205, 0.07, (0, 0, 2.23), band, 24))
    P.append(snow_lump('SnHat', 0.3, 0.3, (0, 0, 2.56), snow, 0.05, 5))
    for s in (-1, 1):
        P.append(rod('Arm', (s * 0.38, 0, 1.4), (s * 0.95, -0.05, 1.75), 0.022, twig, 6))
        P.append(rod('Twig', (s * 0.8, -0.04, 1.66), (s * 0.95, -0.08, 1.56), 0.012, twig, 5))
        P.append(rod('Twig', (s * 0.86, -0.04, 1.71), (s * 0.98, -0.04, 1.86), 0.012, twig, 5))
    joinp('Snowman', P)
    finish('t16_snowman')

# ---------------------------------------------------------------------------------------------------------------- SLED
def build_sled():
    reset(); seed(1605)
    wood = woodm('SledWood', (0.62, 0.42, 0.24), 111, 0.1); redp = pmat('SledRunner', (0.72, 0.1, 0.08), 0.4, 0.3)
    rope = ropem('SledRope'); snow = snowm()
    P = []
    for s in (-1, 1):
        pts = [Vector((s * 0.26, -0.55 + u * 1.15, 0.04)) for u in np.linspace(0, 1, 10)] + [Vector((s * 0.26, 0.6 + 0.1 * math.sin(a), 0.14 - 0.1 * math.cos(a))) for a in np.linspace(0.3, PI, 6)]
        P += wire('Runner', pts, 0.025, redp, 8)
        for y in (-0.35, 0.05, 0.4): P.append(rod('Strut', (s * 0.26, y, 0.04), (s * 0.24, y, 0.2), 0.02, redp, 6))
    for k in range(5): P.append(tbx('Slat', (0.2, 1.1, 0.035), (-0.26 + k * 0.13, 0.02, 0.22), wood, 2, 0.01))
    for y in (-0.42, 0.45): P.append(tbx('Cross', (0.7, 0.08, 0.04), (0, y, 0.19), wood, 2, 0.01))
    P += wire('Rope', [Vector((-0.24, 0.72, 0.2)), Vector((-0.1, 0.95, 0.06)), Vector((0.1, 1.05, 0.03)), Vector((0.3, 0.98, 0.04)), Vector((0.24, 0.72, 0.2))], 0.014, rope, 5)
    P.append(snow_lump('SnSled', 0.5, 0.7, (0.02, -0.1, 0.27), snow, 0.05, 2))
    joinp('Sled', P)
    finish('t16_sled')

# ---------------------------------------------------------------------------------------------------------------- GIFTS
def wrap_arr(bg, fg, kind, seed_):
    def dr(d, img):
        W, Hh = img.size
        if kind == 'stripe':
            for k in range(-W, W * 2, 36): d.polygon([(k, 0), (k + 16, 0), (k + 16 + Hh, Hh), (k + Hh, Hh)], fill=fg)
        elif kind == 'dots':
            for y in range(12, Hh, 40):
                for x in range(12 + (y // 40 % 2) * 20, W, 40): d.ellipse((x - 7, y - 7, x + 7, y + 7), fill=fg)
        else:
            for y in range(20, Hh, 64):
                for x in range(20 + (y // 64 % 2) * 32, W, 64):
                    pts = [(x + math.cos(-PI / 2 + j * PI / 5) * (14 if j % 2 == 0 else 6), y + math.sin(-PI / 2 + j * PI / 5) * (14 if j % 2 == 0 else 6)) for j in range(10)]
                    d.polygon(pts, fill=fg)
    return text_arr(256, 256, bg, dr)

def build_gifts():
    reset(); seed(1606)
    papers = [tmat(f'Wrap{k}', (lambda k=k, a=a: wrap_arr(*a, 120 + k)), key=f't16_wrap{k}', rough=0.55) for k, a in enumerate((
        ((180, 24, 30), (246, 230, 200), 'stripe'), ((24, 96, 60), (250, 220, 110), 'stars'), ((40, 70, 160), (240, 240, 250), 'dots'),
        ((236, 226, 206), (190, 30, 36), 'stripe'), ((120, 40, 140), (250, 200, 90), 'dots')))]
    rib = [pmat('RibbonGold', (0.95, 0.75, 0.25), 0.35, 0.5), pmat('RibbonRed', (0.8, 0.08, 0.1), 0.45), pmat('RibbonWhite', (0.95, 0.95, 0.95), 0.5)]
    snow = snowm()
    P = []
    G = [((0.0, 0.0, 0.0), (0.7, 0.6, 0.5), 0.1, 0, 0), ((0.62, 0.15, 0.0), (0.5, 0.5, 0.42), -0.25, 1, 1), ((-0.5, 0.2, 0.0), (0.45, 0.45, 0.6), 0.3, 2, 2),
         ((0.1, 0.05, 0.5), (0.42, 0.38, 0.32), 0.5, 3, 1), ((0.3, -0.5, 0.0), (0.36, 0.36, 0.3), -0.1, 4, 0)]
    for k, ((x, y, z), (w, d, h), rz, pm, rm) in enumerate(G):
        g = [tbx('Box', (w, d, h), (0, 0, h / 2), papers[pm], 2.2, 0.012)]
        g.append(box('RibA', (w + 0.012, 0.06, h + 0.012), (0, 0, h / 2), rib[rm], 0.004, 1))
        g.append(box('RibB', (0.06, d + 0.012, h + 0.012), (0, 0, h / 2), rib[rm], 0.004, 1))
        for s in (-1, 1):
            lp = torus('Bow', 0.07, 0.022, (s * 0.06, 0, h + 0.05), rib[rm], (PI / 2, 0.5 * s, 0), 14, 5); lp.scale = (1.3, 1, 1); g.append(lp)
        g.append(ico('Knot', 0.035, (0, 0, h + 0.03), rib[rm], sub=1))
        o = joinp(f'Gift{k}', g); o.rotation_euler = (0, 0, rz); o.location = (x, y, z); P.append(o)
    P.append(snow_lump('SnGift', 0.4, 0.3, (0.0, 0.0, 0.52), snow, 0.04, 3))
    P.append(snow_lump('SnGift2', 0.3, 0.3, (-0.5, 0.2, 0.62), snow, 0.04, 4))
    joinp('Gifts', P)
    finish('t16_gifts')

# ---------------------------------------------------------------------------------------------------------------- FIREWORK SHELL
def build_fwshell():
    reset(); seed(1607)
    def tube_arr():
        def dr(d, img):
            W, Hh = img.size
            for k in range(-Hh, W + Hh, 64): d.polygon([(k, 0), (k + 18, 0), (k + 18 + Hh * 0.5, Hh), (k + Hh * 0.5, Hh)], fill=(246, 200, 80))
            for k in range(-Hh, W + Hh, 64): d.polygon([(k + 30, 0), (k + 36, 0), (k + 36 + Hh * 0.5, Hh), (k + 30 + Hh * 0.5, Hh)], fill=(250, 244, 230))
        return text_arr(512, 256, (196, 28, 34), dr)
    paper = tmat('ShellPaper', tube_arr, key='t16_shell_paper', rough=0.7)
    card = pmat('ShellCard', (0.82, 0.7, 0.5), 0.85); gold = pmat('ShellGold', (0.92, 0.72, 0.28), 0.35, 0.8)
    stick = woodm('ShellStick', (0.6, 0.45, 0.28), 121, 0.1); fuse = pmat('Fuse', (0.25, 0.32, 0.6), 0.8)
    char = pmat('ShellBurnt', (0.06, 0.05, 0.05), 0.9); hot = glow('FuseGlow', (1.0, 0.6, 0.2), 6.0)
    P = []
    t = cyl('Tube', 0.14, 0.62, (0, 0, 0), paper, 24, (0, PI / 2, 0)); cyl_uv(t, 1.0, 1.0); P.append(t)
    for x in (-0.28, 0.0, 0.28): P.append(cyl('Band', 0.147, 0.035, (x, 0, 0), gold, 24, (0, PI / 2, 0)))
    nose = H.cone(0.15, 0.0, 0.3, (0.46, 0, 0), card, 24, 0); nose.rotation_euler = (0, PI / 2, 0); P.append(nose)
    P.append(cyl('BaseCap', 0.142, 0.03, (-0.315, 0, 0), char, 24, (0, PI / 2, 0)))
    P.append(cyl('Nozzle', 0.06, 0.06, (-0.35, 0, 0), char, 16, (0, PI / 2, 0)))
    P.append(ico('FuseHot', 0.05, (-0.42, 0, 0), hot, sub=2))
    P += wire('Fuse', [Vector((-0.3, 0.08, 0.1)), Vector((-0.36, 0.14, 0.14)), Vector((-0.45, 0.16, 0.1))], 0.01, fuse, 5)
    P.append(rod('Stick', (-0.2, 0, -0.16), (-1.35, 0, -0.16), 0.022, stick, 8))
    P.append(box('Tie', (0.05, 0.06, 0.3), (-0.05, 0, -0.08), paper, 0.005, 1))
    joinp('Shell', P)
    add_empty('FuseEnd', (-0.42, 0, 0))
    finish('t16_fwshell')

if __name__ == '__main__':
    B = {'restroom': build_restroom, 'banner': build_banner, 'brazier': build_brazier, 'snowman': build_snowman, 'sled': build_sled,
         'gifts': build_gifts, 'fwshell': build_fwshell}
    for n in (sys.argv[1:] or list(B)): B[n]()
