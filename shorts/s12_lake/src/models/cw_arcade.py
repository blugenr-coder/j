# Pizza Pete's arcade (docs/ASSETS.md 5.6, 5.8). Run: python3 cw_arcade.py [machine bear stool cabinet room]
#   cw_claw_machine  1.3 w x 1.3 d x 2.8 tall (origin = floor centre, front -Y = three +Z). Glass box y 1.15-2.4 with a
#     prize floor at y 1.22, a chute with a flap at the front-left (ChuteFlap pivot), a lit marquee "PIZZA PETE'S CLAW" with
#     bulbs (GlowMarquee), LED strips round the glass (LitTeal), side panels LitPink, a control deck (Stick pivot, Button),
#     a coin door with the slot (CoinSlot empty, GlowCoin), a small screen (material Screen: sets.js paints it), the sticker
#     "3 TRIES - 25c" on the glass. Inside: gantry rails, GantryX (moves along three X) > GantryZ (along three Z) > MiniCable
#     (a unit-length cable: scale its Y) > MiniHub (the sky claw design at 1/13: MiniProngA/B/C pivots, MiniGrab).
#     Glass panes: GlassFront, GlassLeft, GlassRight, GlassBack (hide GlassBack for the shot through the machine).
#     Nodes: PrizeSpot (centre of the pile), ChuteSpot (where a won bear drops), MiniHome (the claw's rest point).
#   cw_bear        a plush teddy 0.30 tall in a tiny hoodie (Fur / HoodiePaint recolour slots), pivots ArmL / ArmR (shoulders:
#                  rotate about three X to lift the arms; -2.6 rad = arms straight up), Hoodie (the hoodie as its own node so
#                  it can stay in the claw: it has its own arms), HoodGrab empty (the hood's top).
#   cw_stool       chrome bar stool, red vinyl seat at 0.75 (SeatTop empty).
#   cw_arcade_cabinet  upright video game cabinet 0.95 w x 0.9 d x 2.5 tall, CabPaint recolour, GlowScreen (canvas in sets.js).
#   cw_arcade_room the room 20 x 16 x 6.5 (local three x -10..10, z -8..8, origin = floor centre): WallBack, WallLeft, WallRight,
#     WallFront (window + door onto the square; hidden by the shots that stand in the open front), Ceiling (drop ceiling with
#     lit panels LitPanel), Floor (confetti carpet). Dressing built in: lit tube strips (LitPink / LitTeal / LitYellow) and
#     two lit signs, the pizza counter (right) with an oven, a menu board, a pizza under a warm lamp (PizzaLamp empty), the
#     prize counter (front-left) with shelves of plush, 4 tables with checked cloths and pizza boxes, a gumball machine.
from cwkit import *
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cw_claw import make_claw, claw_mats

def lit(name, rgb, k=3.0): return glow(name, rgb, k)

# ------------------------------------------------------------------ claw machine
def build_machine():
    reset(); seed(501)
    RED = tmat('CabRed', lambda: paint_arr((0.74, 0.11, 0.12), 41, 256, 0.06, 0.18), key='cw_cabred', rough=0.28)
    CREAM = tmat('CabCream', lambda: paint_arr((0.93, 0.88, 0.76), 42, 256, 0.05, 0.12), key='cw_cabcream', rough=0.35)
    CH = tmat('Chrome', lambda: brushed_arr((0.80, 0.81, 0.83), 31, 256, 0.35), key='cw_chrome', rough=0.22, metal=0.9)
    BLK = pmat('BlackPlastic', (0.03, 0.03, 0.035), 0.4)
    GLS = glass('Glass', (0.85, 0.92, 0.95), 0.13, 0.03)
    TEAL = lit('LitTeal', (0.2, 0.95, 0.9), 3.2); PINK = lit('LitPink', (1.0, 0.25, 0.65), 3.0)
    BULB = lit('GlowMarquee', (1.0, 0.86, 0.55), 3.5); COIN = lit('GlowCoin', (1.0, 0.6, 0.15), 2.5)
    FELT = tmat('PrizeFelt', lambda: fabric_arr((0.12, 0.10, 0.22), 43, 128, 60), key='cw_felt', rough=0.95)
    BTN = pmat('ButtonRed', (0.85, 0.06, 0.05), 0.25)
    SCR = pmat('Screen', (0.05, 0.08, 0.1), 0.3)
    W, D = 1.3, 1.3; hw, hd = W / 2, D / 2
    parts = []
    # base cabinet 0 - 1.12 (red with a cream kick plate, chrome corner trims, scuffs at kick height)
    def scuff_arr():
        a = paint_arr((0.74, 0.11, 0.12), 44, 256, 0.06, 0.2); r = np.random.default_rng(4)
        img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
        for _ in range(26):
            x, y = r.uniform(0, 256), r.uniform(150, 250); L = r.uniform(6, 30)
            d.line([(x, y), (x + L, y + r.uniform(-4, 4))], fill=(200, 170, 160), width=1)
        return np.asarray(img).astype(np.float32) / 255
    RS = tmat('CabRedScuffed', scuff_arr, key='cw_cabscuff', rough=0.3)
    parts.append(uvbox(box('Base', (W, D, 1.0), (0, 0, 0.6), RS, 0.03, 2), 1.0))
    parts.append(uvbox(box('Kick', (W + 0.02, D + 0.02, 0.12), (0, 0, 0.06), CREAM, 0.02, 1), 1.0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(box(f'Corner{sx}{sy}', (0.06, 0.06, 2.78), (sx * (hw - 0.01), sy * (hd - 0.01), 1.39), CH, 0.02, 2))
    # control deck: a sloped panel at the front, 1.0-1.12, joystick + button + coin door below
    deck = prism('Deck', [(-hw, 0.0), (hw, 0.0), (hw, 0.14), (-hw, 0.14)], 0.36, CREAM, (0, -hd - 0.14, 1.0), 0, 0.02); parts.append(deck)
    parts.append(box('DeckTrim', (W + 0.02, 0.38, 0.03), (0, -hd - 0.14, 1.155), CH, 0.01, 1))
    parts.append(box('DeckFace', (W, 0.03, 0.14), (0, -hd - 0.32, 1.07), RED, 0.01, 1))
    parts.append(cyl('Button', 0.075, 0.05, (0.3, -hd - 0.16, 1.19), BTN, 24, bevel=0.015))
    parts.append(cyl('ButtonRing', 0.095, 0.02, (0.3, -hd - 0.16, 1.17), CH, 24))
    parts.append(cyl('StickBase', 0.07, 0.03, (-0.25, -hd - 0.16, 1.18), BLK, 20))
    # coin door: a chrome plate with the slot, "25c" and a glowing coin return
    def coin_arr():
        def dr(d, img):
            d.rectangle([10, 10, 246, 374], outline=(60, 60, 64), width=6)
            d.text((128, 70), '25¢', font=font(FONT_BLACK, 70), fill=(30, 30, 34), anchor='mm')
            d.rounded_rectangle([108, 120, 148, 220], 6, fill=(20, 20, 22))
            d.text((128, 270), 'INSERT', font=font(FONT_BLACK, 30), fill=(30, 30, 34), anchor='mm')
            d.text((128, 310), 'COIN', font=font(FONT_BLACK, 30), fill=(30, 30, 34), anchor='mm')
        return text_arr(256, 384, (196, 198, 202), dr)
    CP = tmat('CoinPlate', coin_arr, key='cw_coinplate', rough=0.3, metal=0.6)
    parts.append(decal('CoinDoor', rect(0.26, 0.39), CP, (-0.32, -hd - 0.012, 0.62)))
    parts.append(box('CoinReturn', (0.12, 0.04, 0.06), (-0.32, -hd - 0.02, 0.36), COIN, 0.01, 1))
    # chute: a cream box at the front-left with a flap
    parts.append(box('Chute', (0.38, 0.1, 0.36), (-0.38 + 0.28, -hd - 0.04, 0.3 + 0.12), CREAM, 0.02, 1))
    flap = box('ChuteFlapMesh', (0.32, 0.02, 0.28), (0.0, 0.0, -0.14), pmat('FlapSmoke', (0.12, 0.1, 0.12), 0.2), 0.008, 1)
    fp = group('ChuteFlap', [], (-0.1, -hd - 0.1, 0.56)); flap.location = (-0.1, -hd - 0.1, 0.42); mw = flap.matrix_world.copy(); flap.parent = fp; flap.matrix_world = mw
    # glass box frame 1.12 - 2.42: chrome posts + teal LED strips; panes as separate nodes
    for z in (1.15, 2.40):
        for (sx, sy, L, rz) in ((0, -hd, W, 0), (0, hd, W, 0), (-hw, 0, D, PI / 2), (hw, 0, D, PI / 2)):
            o = box(f'Rail{z}{sx}{sy}', (L, 0.05, 0.05), (sx, sy, z), CH, 0.015, 1); o.rotation_euler.z = rz; parts.append(o)
            o2 = box(f'Led{z}{sx}{sy}', (L - 0.1, 0.02, 0.02), (sx * 0.96, sy * 0.96, z + (0.04 if z < 2 else -0.04)), TEAL, 0.005, 1); o2.rotation_euler.z = rz; parts.append(o2)
    panes = {'GlassFront': ((0, -hd + 0.015, 1.775), (W - 0.08, 0.012, 1.22)), 'GlassBack': ((0, hd - 0.015, 1.775), (W - 0.08, 0.012, 1.22)),
             'GlassLeft': ((-hw + 0.015, 0, 1.775), (0.012, D - 0.08, 1.22)), 'GlassRight': ((hw - 0.015, 0, 1.775), (0.012, D - 0.08, 1.22))}
    for nm, (loc, sz) in panes.items():
        g = box(nm + 'Mesh', sz, loc, GLS, 0.0, 1); group(nm, [g])
    # sticker on the front glass "3 TRIES - 25c"
    def sticker_arr():
        def dr(d, img):
            d.rounded_rectangle([4, 4, 380, 188], 30, fill=(255, 214, 40, 255), outline=(200, 30, 40, 255), width=10)
            d.text((192, 72), '3 TRIES', font=font(FONT_BLACK, 74), fill=(200, 30, 40, 255), anchor='mm')
            d.text((192, 146), '25¢', font=font(FONT_BLACK, 60), fill=(40, 20, 20, 255), anchor='mm')
        return text_arr(384, 192, (0, 0, 0, 0), dr)
    ST = tmat('Sticker', sticker_arr, key='cw_sticker', rough=0.4, alpha='BLEND', png=True)
    parts.append(decal('StickerMesh', rect(0.34, 0.17), ST, (0.36, -hd + 0.004, 1.3)))
    # prize floor (felt) + the chute well (a clear acrylic box in the front-left corner) + the screen
    parts.append(box('PrizeFloor', (W - 0.08, D - 0.08, 0.1), (0, 0, 1.17), FELT, 0.01, 1))
    for (x, y, sx, sy) in ((-0.4, -0.3, 0.42, 0.012), (-0.4, -0.3 + 0.21, 0.42, 0.012), (-0.19, -0.3 + 0.105, 0.012, 0.21)):
        pass
    well = box('ChuteWell', (0.36, 0.36, 0.22), (-0.42, -0.42, 1.33), GLS, 0.0, 1); parts.append(well)
    parts.append(box('ChuteWellRim', (0.38, 0.38, 0.02), (-0.42, -0.42, 1.44), CH, 0.005, 1))
    parts.append(box('ScreenBezel', (0.38, 0.012, 0.15), (0.12, -hd - 0.34, 1.07), BLK, 0.004, 1))
    scr_ = decal('ScreenMesh', rect(0.32, 0.11), SCR, (0.12, -hd - 0.349, 1.07))   # on the deck face (UV 0..1: sets.js canvas)
    parts.append(scr_)
    # top cabinet + marquee 2.42 - 2.8
    parts.append(uvbox(box('Top', (W, D, 0.12), (0, 0, 2.48), RED, 0.02, 1), 1.0))
    def marquee_arr():
        def dr(d, img):
            for k in range(0, 1024, 64): d.rectangle([k, 0, k + 32, 256], fill=(196, 20, 36))
            d.rounded_rectangle([24, 28, 1000, 228], 40, fill=(250, 238, 210), outline=(30, 20, 20), width=10)
            d.text((512, 100), "PIZZA PETE'S", font=font(FONT_BLACK, 104), fill=(196, 20, 36), anchor='mm', stroke_width=4, stroke_fill=(40, 10, 10))
            d.text((512, 190), 'CLAW', font=font(FONT_BLACK, 76), fill=(30, 110, 180), anchor='mm')
        return text_arr(1024, 256, (196, 20, 36), dr)
    MQ = tmat('MarqueeFace', marquee_arr, key='cw_marquee', rough=0.4)
    mq = box('Marquee', (W + 0.04, 0.3, 0.3), (0, -0.05, 2.7), RED, 0.03, 2); parts.append(mq)
    mqf = decal('MarqueeSign', rect(W - 0.06, 0.25), MQ, (0, -0.205, 2.7)); parts.append(mqf)
    # emissive copy of the sign behind a thin glass for the lit look: the sign itself glows a little
    m = MQ.node_tree.nodes['Principled BSDF']; tex_ = [n for n in MQ.node_tree.nodes if n.type == 'TEX_IMAGE'][0]
    MQ.node_tree.links.new(tex_.outputs['Color'], m.inputs['Emission Color']); m.inputs['Emission Strength'].default_value = 0.9
    for k in range(14):  # bulbs round the marquee
        x = -hw + 0.04 + (W - 0.08) * k / 13
        for z in (2.57, 2.83): parts.append(blob(f'Bulb{k}{z}', 0.022, (x, -0.21, z), BULB, (1, 1, 1), 10, 6))
    for z in (2.62, 2.7, 2.78):
        for sx in (-1, 1): parts.append(blob(f'BulbS{z}{sx}', 0.022, (sx * (hw + 0.025), -0.21, z), BULB, (1, 1, 1), 10, 6))
    # pink lit side panels (a stripe on each side of the base)
    for sx in (-1, 1): parts.append(box(f'SidePink{sx}', (0.01, 0.9, 0.06), (sx * (hw + 0.003), 0, 0.9), PINK, 0.005, 1))
    for sx in (-1, 1): parts.append(box(f'SidePinkB{sx}', (0.01, 0.9, 0.06), (sx * (hw + 0.003), 0, 0.3), PINK, 0.005, 1))
    body = joinp('MachineBody', parts)
    # joystick pivot
    stick = [cyl('StickShaft', 0.012, 0.12, (0, 0, 0.06), CH, 10), blob('StickBall', 0.04, (0, 0, 0.13), BTN, (1, 1, 1), 14, 8)]
    sk = joinp('StickMesh', stick); sk.location = (-0.25, -hd - 0.16, 1.19)
    group('Stick', [sk], (-0.25, -hd - 0.16, 1.19))
    # gantry: two rails under the top (along X), GantryX carriage, GantryZ trolley, MiniCable, MiniHub claw
    GM = tmat('Gunmetal', lambda: brushed_arr((0.26, 0.27, 0.29), 33, 128, 0.5, grime=0.2), key='cw_gunmetal', rough=0.42, metal=0.85)
    rails = [box('GantryRailL', (W - 0.1, 0.03, 0.03), (0, -hd + 0.1, 2.36), GM, 0.006, 1), box('GantryRailR', (W - 0.1, 0.03, 0.03), (0, hd - 0.1, 2.36), GM, 0.006, 1)]
    joinp('GantryRails', rails)
    gx_bar = box('GantryXBar', (0.05, D - 0.16, 0.035), (0, 0, 2.33), GM, 0.008, 1)
    gx = group('GantryX', [gx_bar], (0, 0, 2.33))
    trol = box('TrolleyMesh', (0.09, 0.09, 0.05), (0, 0, 2.3), CH, 0.01, 1)
    gz = group('GantryZ', [trol], (0, 0, 2.3), gx)
    # the mini cable: unit length from its top down (scale Y in three to lengthen it)
    cab = cyl('MiniCableMesh', 0.004, 1.0, (0, 0, 2.28 - 0.5), GM, 6)
    mc = group('MiniCable', [cab], (0, 0, 2.28), gz)
    mats = claw_mats()
    hub = make_claw(1 / 13, 'Mini', mats, 8)
    hub.location = (0, 0, 2.12)
    mw = hub.matrix_world.copy(); hub.parent = gz; hub.matrix_world = Matrix.Translation((0, 0, 2.12))
    add_empty('MiniHome', (0, 0, 2.12))
    g = bpy.data.objects.get('MiniGrabHood')
    if g: g.name = 'MiniGrab'
    add_empty('PrizeSpot', (0.12, 0.1, 1.22)); add_empty('ChuteSpot', (-0.42, -0.42, 1.25)); add_empty('CoinSlot', (-0.32, -hd - 0.02, 0.66))
    finish('cw_claw_machine')

# ------------------------------------------------------------------ teddy bear in a tiny hoodie
def fur_arr(base=(0.62, 0.44, 0.27), size=256, sd=5):
    r = np.random.default_rng(sd); n = r.normal(0, 1, (size, size))
    st = smooth(smooth(n, 1, 0), 3, 1); st = (st - st.mean()) / (st.std() + 1e-6)
    f = fbm(size, sd, (6, 12, 24))
    a = np.array(base)[None, None] * (0.82 + 0.12 * st + 0.14 * f)[..., None]
    return np.clip(a, 0, 1)

def build_bear():
    reset(); seed(511)
    FUR = tmat('Fur', lambda: fur_arr((0.62, 0.45, 0.28)), key='cw_fur', rough=0.95)
    FURL = tmat('FurLight', lambda: fur_arr((0.86, 0.74, 0.58), sd=6), key='cw_furlight', rough=0.95)
    EYE = pmat('ButtonEye', (0.02, 0.02, 0.02), 0.15); NOSE = pmat('BearNose', (0.08, 0.05, 0.04), 0.3)
    THR = pmat('Stitch', (0.18, 0.1, 0.07), 0.8)
    HOOD = tmat('HoodiePaint', lambda: fabric_arr((0.85, 0.85, 0.85), 47, 128, 70, 0.1, 1.0), key='cw_hoodie_w', rough=0.9)   # white: recolour
    CUFF = tmat('HoodieRib', lambda: fabric_arr((0.7, 0.7, 0.7), 48, 64, 40), key='cw_hoodie_rib', rough=0.9)
    DS = pmat('Drawstring', (0.95, 0.95, 0.92), 0.7)
    # body (pear), head, ears, muzzle, legs: the bear stands 0.30 tall, faces -Y
    body = [blob('Body', 0.075, (0, 0, 0.11), FUR, (1, 0.85, 1.1), 16, 10)]
    head = [blob('Head', 0.068, (0, -0.005, 0.215), FUR, (1.05, 0.95, 0.95), 18, 12)]
    for s in (-1, 1):
        head.append(blob(f'Ear{s}', 0.026, (s * 0.052, 0.0, 0.272), FUR, (1, 0.6, 1), 12, 8))
        head.append(blob(f'EarIn{s}', 0.017, (s * 0.052, -0.012, 0.272), FURL, (1, 0.4, 1), 10, 6))
        head.append(blob(f'Eye{s}', 0.0095, (s * 0.024, -0.062, 0.228), EYE, (1, 0.6, 1), 10, 6))
        body.append(blob(f'Leg{s}', 0.032, (s * 0.042, -0.02, 0.03), FUR, (1, 1.25, 0.9), 12, 8))
        body.append(blob(f'Sole{s}', 0.022, (s * 0.042, -0.055, 0.03), FURL, (1, 0.35, 1), 10, 6))
    head.append(blob('Muzzle', 0.03, (0, -0.058, 0.2), FURL, (1.15, 0.8, 0.85), 14, 8))
    head.append(blob('Nose', 0.011, (0, -0.083, 0.208), NOSE, (1.3, 0.8, 0.9), 10, 6))
    head.append(rod('Mouth', (0, -0.084, 0.198), (0, -0.081, 0.186), 0.002, THR, 4))
    for s in (-1, 1): head.append(rod(f'MouthS{s}', (0, -0.081, 0.186), (s * 0.009, -0.079, 0.183), 0.002, THR, 4))
    head.append(rod('Seam', (0, -0.04, 0.27), (0, 0.06, 0.25), 0.0015, THR, 4))
    bear = joinp('BearBody', body + head)
    # the hoodie: a shell over the torso + hood on the back + its own sleeves (on the arm pivots)
    hood_parts = [blob('HoodieShell', 0.081, (0, 0, 0.12), HOOD, (1.04, 0.9, 1.0), 18, 10)]
    hood_parts.append(blob('HoodBack', 0.05, (0, 0.05, 0.19), HOOD, (1.1, 0.75, 0.85), 14, 8))
    hood_parts.append(torus('HoodieHem', 0.068, 0.012, (0, 0, 0.05), CUFF, (0, 0, 0), 24, 6))
    hood_parts.append(blob('Pocket', 0.035, (0, -0.07, 0.095), HOOD, (1.3, 0.35, 0.7), 12, 6))
    for s in (-1, 1): hood_parts.append(rod(f'DS{s}', (s * 0.016, -0.072, 0.175), (s * 0.02, -0.08, 0.13), 0.0025, DS, 5))
    hoodie = joinp('HoodieMesh', hood_parts)
    hp = group('Hoodie', [hoodie], (0, 0, 0.12))
    add_empty('HoodGrab', (0, 0.04, 0.225), hp)
    root = empty('Bear', (0, 0, 0))
    for o in (bear,): mw = o.matrix_world.copy(); o.parent = root; o.matrix_world = mw
    mw = hp.matrix_world.copy(); hp.parent = root; hp.matrix_world = mw
    for s, nm in ((1, 'ArmL'), (-1, 'ArmR')):   # three ArmL = the bear's left (Blender +X when it faces -Y)
        sh = (s * 0.07, 0.0, 0.155)
        arm = blob(f'ArmMesh{nm}', 0.026, (s * 0.088, -0.012, 0.098), FUR, (0.9, 0.9, 2.5), 12, 8)
        paw = blob(f'Paw{nm}', 0.019, (s * 0.09, -0.024, 0.045), FURL, (1, 0.6, 1), 10, 6)
        sleeve = blob(f'Sleeve{nm}', 0.029, (s * 0.083, -0.008, 0.125), HOOD, (0.95, 0.95, 1.3), 12, 8)
        ap = group(nm, [joinp(f'ArmFur{nm}', [arm, paw])], sh, root)
        # the sleeve belongs to the hoodie but follows the arm (a child of the arm pivot named HoodieSleeveL/R)
        sp = group('HoodieSleeve' + nm[-1], [sleeve], sh, ap)
    finish('cw_bear')

# ------------------------------------------------------------------ stool
def build_stool():
    reset(); seed(521)
    CH = tmat('Chrome', lambda: brushed_arr((0.80, 0.81, 0.83), 31, 256, 0.35), key='cw_chrome', rough=0.22, metal=0.9)
    VIN = tmat('VinylRed', lambda: paint_arr((0.72, 0.06, 0.07), 52, 128, 0.12), key='cw_vinyl', rough=0.3)
    BLK = pmat('BlackRubber', (0.03, 0.03, 0.03), 0.8)
    p = [lathe_uv('Base', [(0.0, 0.0), (0.24, 0.0), (0.25, 0.02), (0.2, 0.05), (0.05, 0.07), (0.0, 0.07)], CH, 32, 2, 2),
         cyl('Post', 0.035, 0.6, (0, 0, 0.36), CH, 16), torus('FootRing', 0.19, 0.014, (0, 0, 0.32), CH, (0, 0, 0), 32, 8),
         lathe_uv('Cush', [(0.0, 0.66), (0.2, 0.66), (0.215, 0.69), (0.21, 0.73), (0.17, 0.755), (0.0, 0.76)], VIN, 32, 2, 3),
         torus('Piping', 0.212, 0.01, (0, 0, 0.705), CH, (0, 0, 0), 32, 6), cyl('Collar', 0.06, 0.04, (0, 0, 0.64), BLK, 16)]
    for k in range(4):
        a = PI / 4 + k * PI / 2; p.append(rod(f'Spoke{k}', (0, 0, 0.32), (0.19 * math.cos(a), 0.19 * math.sin(a), 0.32), 0.01, CH, 6))
    joinp('Stool', p); add_empty('SeatTop', (0, 0, 0.76)); finish('cw_stool')

# ------------------------------------------------------------------ arcade cabinet
def build_cabinet():
    reset(); seed(531)
    def side_arr():
        a = paint_arr((0.85, 0.85, 0.88), 61, 512, 0.05, 0.15); img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
        # an 80s side-art swoosh + stars (white base, recoloured by CabPaint)
        for k, c in enumerate([(30, 30, 40), (240, 60, 140), (40, 200, 200)]):
            d.polygon([(0, 200 + k * 50), (512, 40 + k * 50), (512, 80 + k * 50), (0, 240 + k * 50)], fill=c)
        for _ in range(12):
            x, y = np.random.default_rng(_).uniform(40, 470, 2); d.regular_polygon((x, y, 14), 5, fill=(255, 220, 60))
        return np.asarray(img).astype(np.float32) / 255
    CAB = tmat('CabPaint', side_arr, key='cw_cabside', rough=0.35)
    BLK = tmat('CabBlack', lambda: paint_arr((0.05, 0.05, 0.06), 62, 128, 0.1, 0.2), key='cw_cabblack', rough=0.45)
    SCR = lit('GlowScreen', (0.25, 0.6, 1.0), 2.2)
    BEZ = pmat('Bezel', (0.02, 0.02, 0.02), 0.2)
    def mq_arr():
        def dr(d, img):
            d.rectangle([0, 0, 512, 128], fill=(20, 10, 40)); d.text((256, 64), 'GALAXY CLAW', font=font(FONT_BLACK, 62), fill=(255, 80, 180), anchor='mm', stroke_width=3, stroke_fill=(255, 230, 255))
        return text_arr(512, 128, (20, 10, 40), dr)
    MQ = tmat('CabMarquee', mq_arr, key='cw_cabmq', rough=0.4)
    b = MQ.node_tree.nodes['Principled BSDF']; t_ = [n for n in MQ.node_tree.nodes if n.type == 'TEX_IMAGE'][0]; MQ.node_tree.links.new(t_.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.4
    BTN = [pmat('BtnR', (0.9, 0.1, 0.1), 0.25), pmat('BtnY', (0.95, 0.8, 0.1), 0.25), pmat('BtnB', (0.1, 0.4, 0.95), 0.25)]
    W, D = 0.95, 0.9
    side = [(0, 0), (0.9, 0), (0.9, 1.05), (0.62, 1.15), (0.55, 1.7), (0.7, 2.2), (0.7, 2.5), (0.1, 2.5), (0.0, 2.3)]
    p = []
    for sx in (-1, 1):
        o = prism(f'Side{sx}', [(y - 0.45, z) for (y, z) in side], 0.04, CAB, (sx * (W / 2 - 0.02), 0, 0), PI / 2, 0.01)
        uvbox(o, 1.0); p.append(o)
    p.append(box('Back', (W - 0.08, 0.04, 2.5), (0, 0.43, 1.25), BLK, 0.01, 1))
    p.append(box('Front', (W - 0.08, 0.04, 1.05), (0, -0.43, 0.525), BLK, 0.01, 1))
    p.append(box('Deck', (W - 0.08, 0.32, 0.05), (0, -0.33, 1.08), BLK, 0.01, 1))
    p.append(box('ScreenBox', (W - 0.08, 0.5, 0.62), (0, -0.05, 1.52), BLK, 0.01, 1))
    scr = decal('ScreenFace', rect(W - 0.2, 0.5), SCR, (0, -0.125, 1.5)); scr.rotation_euler.x = math.radians(-14); p.append(scr)
    p.append(box('BezelMesh', (W - 0.12, 0.015, 0.58), (0, -0.115, 1.5), BEZ, 0.005, 1))
    p.append(box('Top', (W - 0.08, 0.6, 0.05), (0, 0.13, 2.48), BLK, 0.01, 1))
    p.append(decal('MarqueeMesh', rect(W - 0.1, 0.24), MQ, (0, -0.235, 2.33)))
    p.append(box('MqBox', (W - 0.08, 0.04, 0.3), (0, -0.21, 2.33), BLK, 0.01, 1))
    p.append(cyl('Stick', 0.012, 0.1, (-0.22, -0.35, 1.15), BLK, 8)); p.append(blob('StickBall', 0.035, (-0.22, -0.35, 1.21), BTN[0], (1, 1, 1), 12, 8))
    for k, m in enumerate(BTN): p.append(cyl(f'Btn{k}', 0.03, 0.025, (0.02 + k * 0.1, -0.36, 1.115), m, 16))
    p.append(box('CoinDoor', (0.24, 0.02, 0.3), (0, -0.455, 0.6), pmat('CoinChrome', (0.7, 0.7, 0.72), 0.3, 0.6), 0.01, 1))
    p.append(box('CoinLit', (0.04, 0.025, 0.08), (-0.05, -0.465, 0.65), lit('GlowCoinCab', (1.0, 0.4, 0.1), 2.0), 0.005, 1))
    joinp('Cabinet', p); finish('cw_arcade_cabinet')

# ------------------------------------------------------------------ the room
def carpet_arr(size=1024):
    r = np.random.default_rng(81); img = Image.new('RGB', (size, size), (16, 16, 34)); d = ImageDraw.Draw(img)
    cols = [(232, 62, 140), (46, 196, 182), (255, 210, 63), (123, 92, 255), (250, 250, 250)]
    for k in range(900):
        x, y = r.uniform(0, size, 2); c = cols[k % 5]; s = r.uniform(6, 18); kind = k % 4
        if kind == 0: d.line([(x, y), (x + s * 2, y + r.uniform(-s, s))], fill=c, width=5)
        elif kind == 1: d.ellipse([x - s / 2, y - s / 2, x + s / 2, y + s / 2], outline=c, width=4)
        elif kind == 2: d.regular_polygon((x, y, s * 0.6), 3, rotation=r.uniform(0, 360), fill=c)
        else: d.line([(x, y), (x + s, y + s), (x + 2 * s, y)], fill=c, width=4)
    a = np.asarray(img).astype(np.float32) / 255
    return np.clip(a * (0.85 + 0.2 * fbm(size, 82, (16, 32, 64)))[..., None], 0, 1)

def wall_arr(W=1024, H=512):
    """Plum wall: a dark wainscot (black-white checker band), plum paint, an 80s mural band (zigzags + stars)."""
    img = Image.new('RGB', (W, H), (84, 40, 82)); d = ImageDraw.Draw(img); r = np.random.default_rng(83)
    # v: image row 0 = top (y 6.5), row H = floor. wainscot = floor .. 1.1 u (H * 1.1 / 6.5)
    wy = int(H * (1 - 1.1 / 6.5)); d.rectangle([0, wy, W, H], fill=(30, 18, 34))
    for k in range(0, W, 32):
        for j in (0, 1): d.rectangle([k + j * 16, wy - 18 + j * 9, k + j * 16 + 16, wy - 9 + j * 9], fill=(240, 240, 240) if (k // 32 + j) % 2 else (20, 20, 20))
    my0, my1 = int(H * (1 - 3.6 / 6.5)), int(H * (1 - 2.3 / 6.5))
    d.rectangle([0, my0, W, my1], fill=(40, 22, 60))
    for k in range(0, W, 64):
        d.line([(k, my1 - 10), (k + 32, my0 + 14), (k + 64, my1 - 10)], fill=(46, 196, 182), width=8)
        d.line([(k, my1 - 34), (k + 32, my0 + 38), (k + 64, my1 - 34)], fill=(232, 62, 140), width=6)
    for _ in range(40): x, y = r.uniform(0, W), r.uniform(my0 + 6, my1 - 6); d.regular_polygon((x, y, r.uniform(4, 9)), 4, rotation=45, fill=(255, 210, 63))
    d.rectangle([0, my0 - 6, W, my0], fill=(200, 160, 60)); d.rectangle([0, my1, W, my1 + 6], fill=(200, 160, 60))
    a = np.asarray(img).astype(np.float32) / 255
    return np.clip(a * (0.9 + 0.14 * fbm(512, 84, (8, 16, 32)))[np.arange(H) % 512][:, np.arange(W) % 512][..., None], 0, 1)

def build_room():
    reset(); seed(541)
    WD, DP, HT = 20.0, 16.0, 6.5; hx, hy = WD / 2, DP / 2
    WALL = tmat('ArcadeWall', wall_arr, key='cw_arcwall', rough=0.8)
    CARP = tmat('Carpet', carpet_arr, key='cw_carpet', rough=0.97)
    def ceil_arr():
        n = 256; a = np.ones((n, n, 3)) * 0.82; a[:6, :] = 0.45; a[:, :6] = 0.45
        return np.clip(a * (0.92 + 0.12 * fbm(n, 85, (16, 32)))[..., None], 0, 1)
    CEIL = tmat('CeilTile', ceil_arr, key='cw_ceiltile', rough=0.9)
    PANEL = lit('LitPanel', (1.0, 0.95, 0.88), 1.6)
    PINK, TEAL, YEL = lit('LitPink', (1.0, 0.25, 0.65), 3.2), lit('LitTeal', (0.2, 0.95, 0.9), 3.2), lit('LitYellow', (1.0, 0.85, 0.25), 3.0)
    TRIM = pmat('TrimBlack', (0.04, 0.03, 0.05), 0.5)
    WOOD = woodm('CounterWood', (0.55, 0.33, 0.18), 86, 0.0, 0.5)
    RED = tmat('CounterRed', lambda: paint_arr((0.70, 0.12, 0.12), 87, 256, 0.06, 0.12), key='cw_counterred', rough=0.4)
    STEEL = tmat('Steel', lambda: brushed_arr((0.62, 0.63, 0.65), 88, 256, 0.3), key='cw_steel', rough=0.35, metal=0.6)
    BRICK = tmat('OvenBrick', lambda: brick_tex((0.62, 0.28, 0.18), 89, 256, rows=10, per=4), key='cw_ovenbrick', rough=0.9)
    FIRE = lit('GlowOven', (1.0, 0.45, 0.12), 3.5)
    CHECK = tmat('TableCloth', lambda: kf.tex_check(256, 8, (0.78, 0.12, 0.10), (0.95, 0.93, 0.88), 2), key='cw_tablecheck', rough=0.9)
    BOX = tmat('PizzaBox', lambda: paint_arr((0.72, 0.58, 0.40), 90, 128, 0.1), key='cw_pizzabox', rough=0.9)
    CHEESE = pmat('Cheese', (0.98, 0.78, 0.30), 0.45); PEP = pmat('Pepperoni', (0.66, 0.12, 0.08), 0.5); CRUST = pmat('Crust', (0.80, 0.52, 0.24), 0.7)
    parts = []
    # floor / ceiling / walls (each its own node)
    fl = box('FloorMesh', (WD, DP, 0.2), (0, 0, -0.1), CARP, 0.0, 1); uvbox(fl, 0.25); group('Floor', [fl])
    def wall(nm, size, loc, window=None):
        o = box(nm + 'Mesh', size, loc, WALL, 0.0, 1)
        # UV: u along the wall (1 tile per 10 u), v = height / 6.5
        me = o.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
        along = 0 if size[0] > size[1] else 1
        for p_ in me.polygons:
            for li in p_.loop_indices:
                c = me.vertices[me.loops[li].vertex_index].co + o.location
                uvl.data[li].uv = (c[along] / 10.0, c.z / HT)
        return o
    group('WallBack', [wall('WallBack', (WD + 0.6, 0.3, HT), (0, hy + 0.15, HT / 2))])
    group('WallLeft', [wall('WallLeft', (0.3, DP, HT), (-hx - 0.15, 0, HT / 2))])
    group('WallRight', [wall('WallRight', (0.3, DP, HT), (hx + 0.15, 0, HT / 2))])
    # front wall with a big window (onto the square) and a glass door
    GLS = glass('Glass', (0.7, 0.8, 0.9), 0.18, 0.05)
    fw = [wall('FW1', (6.0, 0.3, HT), (-7.0, -hy - 0.15, HT / 2)), wall('FW2', (5.0, 0.3, HT), (7.5, -hy - 0.15, HT / 2)),
          wall('FW3', (9.0, 0.3, 1.0), (-0.5, -hy - 0.15, 0.5)), wall('FW4', (9.0, 0.3, 2.3), (-0.5, -hy - 0.15, HT - 1.15)),
          box('FWin', (9.0, 0.04, 3.2), (-0.5, -hy - 0.15, 2.6), GLS, 0.0, 1),
          box('FDoor', (1.4, 0.04, 2.6), (4.3, -hy - 0.15, 1.3), GLS, 0.0, 1)]
    for x in (-5.0, -2.0, 1.0, 4.0): fw.append(box(f'Mullion{x}', (0.12, 0.34, 3.2), (x, -hy - 0.15, 2.6), TRIM, 0.01, 1))
    fw.append(wall('FW5', (1.3, 0.3, HT - 2.6), (4.3, -hy - 0.15, 2.6 + (HT - 2.6) / 2)))
    group('WallFront', fw)
    # drop ceiling: tiles + lit panels + a black grid
    c = box('CeilMesh', (WD, DP, 0.12), (0, 0, HT + 0.06), CEIL, 0.0, 1); uvbox(c, 0.5)
    cp = [c]
    for x in (-6.0, 0.0, 6.0):
        for y in (-4.5, 0.5, 5.0): cp.append(box(f'Panel{x}{y}', (1.8, 1.2, 0.03), (x, y, HT - 0.01), PANEL, 0.0, 1))
    group('Ceiling', cp)
    # skirting + top trim + lit tube strips (pink along the back, teal on the left, yellow on the right) + lit signs
    for (sz, loc) in (((WD, 0.06, 0.25), (0, hy - 0.03, 0.125)), ((0.06, DP, 0.25), (-hx + 0.03, 0, 0.125)), ((0.06, DP, 0.25), (hx - 0.03, 0, 0.125)),
                      ((WD, 0.08, 0.12), (0, hy - 0.04, HT - 0.06)), ((0.08, DP, 0.12), (-hx + 0.04, 0, HT - 0.06)), ((0.08, DP, 0.12), (hx - 0.04, 0, HT - 0.06))):
        parts.append(box('Trim', sz, loc, TRIM, 0.01, 1))
    parts.append(rod('TubeBack', (-hx + 0.3, hy - 0.08, 4.9), (hx - 0.3, hy - 0.08, 4.9), 0.035, PINK, 10))
    parts.append(rod('TubeBack2', (-hx + 0.3, hy - 0.08, 1.35), (hx - 0.3, hy - 0.08, 1.35), 0.03, TEAL, 10))
    parts.append(rod('TubeLeft', (-hx + 0.08, -hy + 0.3, 4.9), (-hx + 0.08, hy - 0.3, 4.9), 0.035, TEAL, 10))
    parts.append(rod('TubeRight', (hx - 0.08, -hy + 0.3, 4.9), (hx - 0.08, hy - 0.3, 4.9), 0.035, YEL, 10))
    def sign_arr(text, col):
        def dr(d, img):
            d.text((512, 128), text, font=font(FONT_BLACK, 170), fill=(255, 255, 255, 255), anchor='mm', stroke_width=14, stroke_fill=col + (255,))
        return text_arr(1024, 256, (0, 0, 0, 0), dr)
    for (txt, col, loc, rz, w) in (('GAMES', (255, 60, 160), (-4.5, hy - 0.06, 3.9), 0, 4.2), ('PIZZA', (255, 200, 40), (6.0, hy - 0.06, 3.9), 0, 3.6)):
        m = tmat('LitSign' + txt.title(), lambda t=txt, c=col: sign_arr(t, c), key='cw_sign_' + txt, rough=0.3, alpha='BLEND', png=True)
        b = m.node_tree.nodes['Principled BSDF']; t_ = [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'][0]
        m.node_tree.links.new(t_.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 2.5
        d_ = decal('Sign' + txt, rect(w, w / 4), m, (loc[0], loc[1] - 0.02, loc[2]), 0.0); parts.append(d_)
        parts.append(box('SignBack' + txt, (w * 1.05, 0.04, w / 4 * 1.2), (loc[0], hy - 0.03, loc[2]), TRIM, 0.01, 1))
    # ---- pizza counter (right side, along the right wall from y -5 to +3) with an oven behind
    cx = hx - 2.2
    parts.append(uvbox(box('CounterBody', (1.2, 7.5, 1.15), (cx, -0.6, 0.575), RED, 0.03, 2), 1.0))
    parts.append(plank('CounterTop', (1.4, 7.7, 0.1), (cx, -0.6, 1.2), WOOD, 0.02))
    parts.append(box('CounterKick', (1.22, 7.52, 0.15), (cx, -0.6, 0.075), TRIM, 0.01, 1))
    parts.append(box('SneezeGlass', (0.02, 3.0, 0.5), (cx - 0.6, -2.0, 1.55), GLS, 0.0, 1))
    oven = [uvbox(box('OvenBody', (1.2, 2.6, 2.8), (hx - 0.6, 3.2, 1.4), BRICK, 0.04, 2), 0.8),
            box('OvenMouth', (0.05, 1.2, 0.55), (hx - 1.21, 3.2, 1.25), FIRE, 0.02, 1),
            box('OvenHood', (1.4, 2.8, 0.5), (hx - 0.7, 3.2, 3.05), STEEL, 0.03, 2), cyl('OvenPipe', 0.25, 3.2, (hx - 0.6, 3.2, 4.9), STEEL, 16)]
    parts += oven
    # menu board over the counter
    def menu_arr():
        def dr(d, img):
            d.rectangle([0, 0, 1024, 512], fill=(24, 22, 24)); d.rectangle([12, 12, 1012, 500], outline=(200, 160, 60), width=10)
            d.text((512, 70), "PIZZA PETE'S", font=font(FONT_BLACK, 80), fill=(255, 200, 40), anchor='mm')
            rows = [('CHEESE SLICE', '1.50'), ('PEPPERONI SLICE', '2.00'), ('WHOLE PIE', '12.00'), ('SODA', '1.00'), ('CLAW (3 TRIES)', '0.25')]
            for k, (a, b) in enumerate(rows):
                d.text((60, 160 + k * 66), a, font=font(FONT_BLACK, 44), fill=(240, 240, 240), anchor='lm'); d.text((964, 160 + k * 66), b, font=font(FONT_BLACK, 44), fill=(255, 200, 40), anchor='rm')
        return text_arr(1024, 512, (24, 22, 24), dr)
    MENU = tmat('MenuBoard', menu_arr, key='cw_menu', rough=0.6)
    parts.append(decal('Menu', rect(3.6, 1.8), MENU, (hx - 0.06, -0.8, 3.6), -PI / 2))
    parts.append(box('MenuFrame', (0.06, 3.8, 2.0), (hx - 0.03, -0.8, 3.6), TRIM, 0.01, 1))
    # a pizza on a stand under the warm lamp + stacked boxes on the counter
    pz = [cyl('PizzaStand', 0.04, 0.25, (cx, -2.0, 1.375), STEEL, 10), cyl('PizzaTray', 0.42, 0.02, (cx, -2.0, 1.5), STEEL, 32),
          cyl('PizzaCrust', 0.4, 0.04, (cx, -2.0, 1.53), CRUST, 32, bevel=0.015), cyl('PizzaCheese', 0.36, 0.02, (cx, -2.0, 1.55), CHEESE, 32)]
    for k in range(9):
        a = 2 * PI * k / 9 + 0.3; rr = 0.12 + 0.12 * (k % 2)
        pz.append(cyl(f'Pep{k}', 0.045, 0.012, (cx + rr * math.cos(a), -2.0 + rr * math.sin(a), 1.565), PEP, 14))
    parts += pz
    for k in range(4): parts.append(box(f'Box{k}', (0.6, 0.6, 0.08), (cx + 0.05 * (k % 2), 1.6, 1.29 + k * 0.085), BOX, 0.01, 1))
    lamp = [cyl('PizzaLampShade', 0.3, 0.25, (cx, -2.0, 2.6), RED, 24), rod('PizzaLampCord', (cx, -2.0, 2.72), (cx, -2.0, HT), 0.01, TRIM, 6),
            blob('PizzaLampBulb', 0.09, (cx, -2.0, 2.47), lampglass(), (1, 1, 1), 12, 8)]
    parts += lamp
    add_empty('PizzaLamp', (cx, -2.0, 2.4))
    # ---- prize counter (front-left) with shelves of plush on the left wall
    px, py = -hx + 1.2, 3.4
    parts.append(uvbox(box('PrizeCounter', (1.0, 3.2, 1.1), (px + 0.6, -py, 0.55), RED, 0.03, 2), 1.0))
    parts.append(plank('PrizeTop', (1.2, 3.4, 0.08), (px + 0.6, -py, 1.14), WOOD, 0.02))
    parts.append(box('PrizeCase', (0.9, 3.0, 0.45), (px + 0.6, -py, 1.42), GLS, 0.0, 1))
    PL = [tmat(f'Plush{k}', lambda c=c: fur_arr(c, 128, 60 + k), key=f'cw_plush{k}', rough=0.95) for k, c in enumerate([(0.62, 0.45, 0.28), (0.9, 0.55, 0.7), (0.4, 0.7, 0.9), (0.95, 0.85, 0.5), (0.6, 0.85, 0.5)])]
    for j, z in enumerate((1.6, 2.4, 3.2)):
        parts.append(plank(f'Shelf{j}', (0.6, 5.2, 0.06), (-hx + 0.3, -3.2, z), WOOD, 0.01))
        for k in range(9):
            y = -5.5 + k * 0.58; m = PL[(k + j) % 5]; s = 0.85 + 0.3 * ((k * 7 + j) % 3) / 2
            parts.append(blob(f'PB{j}{k}', 0.13 * s, (-hx + 0.32, y, z + 0.14 * s), m, (1, 0.9, 1.05), 12, 8))
            parts.append(blob(f'PH{j}{k}', 0.1 * s, (-hx + 0.32, y - 0.02, z + 0.33 * s), m, (1, 1, 1), 12, 8))
            for e in (-1, 1): parts.append(blob(f'PE{j}{k}{e}', 0.04 * s, (-hx + 0.32, y + e * 0.07 * s, z + 0.42 * s), m, (1, 0.6, 1), 8, 6))
    # ---- four tables with checked cloths, chairs as simple chrome-red stools, pizza boxes
    for k, (x, y) in enumerate(((2.6, -3.4), (5.0, -0.6), (2.2, 1.6), (4.8, 4.4))):
        parts.append(cyl(f'TableTop{k}', 0.75, 0.05, (x, y, 1.05), CHECK, 32, bevel=0.01))
        parts.append(lathe_uv(f'TableCloth{k}', [(0.76, 1.05), (0.8, 0.9), (0.82, 0.8)], CHECK, 32, 6, 2))
        parts.append(cyl(f'TablePost{k}', 0.05, 1.0, (x, y, 0.52), STEEL, 12)); parts.append(cyl(f'TableFoot{k}', 0.35, 0.04, (x, y, 0.02), STEEL, 24))
        if k % 2 == 0:
            parts.append(box(f'TBox{k}', (0.55, 0.55, 0.07), (x + 0.1, y - 0.1, 1.11), BOX, 0.01, 1))
        else:
            parts.append(cyl(f'TPlate{k}', 0.18, 0.015, (x - 0.2, y + 0.1, 1.085), pmat('Plate', (0.95, 0.95, 0.93), 0.3), 24))
            parts.append(prism(f'TSlice{k}', [(0, 0), (0.22, 0.06), (0.22, -0.06)], 0.02, CHEESE, (x - 0.3, y + 0.1, 1.1), 0.0))
        for j in range(2):
            a = j * PI + 0.6 * k; sx, sy = x + 1.05 * math.cos(a), y + 1.05 * math.sin(a)
            parts.append(cyl(f'Chair{k}{j}', 0.22, 0.08, (sx, sy, 0.72), RED, 20, bevel=0.02)); parts.append(cyl(f'ChairP{k}{j}', 0.03, 0.7, (sx, sy, 0.35), STEEL, 8))
            parts.append(cyl(f'ChairF{k}{j}', 0.2, 0.03, (sx, sy, 0.015), STEEL, 16))
    # ---- gumball machine near the door
    GB = [lathe_uv('GumStand', [(0.0, 0.0), (0.25, 0.0), (0.2, 0.08), (0.08, 0.15), (0.06, 0.9), (0.18, 0.95), (0.0, 0.95)], RED, 24, 2, 2),
          blob('GumGlobe', 0.3, (2.0 - 9.0, -6.6, 1.25), GLS, (1, 1, 1), 20, 12)]
    GB[0].location = (2.0 - 9.0, -6.6, 0)
    GBC = [pmat(f'Gum{k}', c, 0.3) for k, c in enumerate([(0.9, 0.1, 0.1), (0.1, 0.6, 0.9), (0.95, 0.85, 0.1), (0.2, 0.8, 0.3), (0.95, 0.5, 0.8)])]
    for k in range(40):
        a, b_ = RNG.uniform(0, 2 * PI), RNG.uniform(-1, 0.6); rr = 0.22 * math.sqrt(1 - b_ * b_)
        GB.append(blob(f'Gb{k}', 0.035, (-7.0 + rr * math.cos(a), -6.6 + rr * math.sin(a), 1.25 + 0.24 * b_), GBC[k % 5], (1, 1, 1), 8, 6))
    GB.append(blob('GumCap', 0.12, (-7.0, -6.6, 1.55), RED, (1, 1, 0.5), 16, 8))
    parts += GB
    joinp('ArcadeDressing', parts)
    add_empty('WindowCentre', (-0.5, -hy, 2.6))
    finish('cw_arcade_room')

if __name__ == '__main__':
    w = sys.argv[1:] or ['machine', 'bear', 'stool', 'cabinet', 'room']
    for k in w: globals()['build_' + {'machine': 'machine', 'bear': 'bear', 'stool': 'stool', 'cabinet': 'cabinet', 'room': 'room'}[k]]()
