# s8 "Mia's Guards": the small story props (docs/ASSETS.md 5.4-5.8). Origin on the floor / bottom centre, FRONT -Y (three +Z).
#   gd_pillow          1.2 x 0.25 x 0.75 loose bed pillow, navy-and-white striped case (Daniel's linen); Top empty
#   gd_backpack_float  0.7 x 0.35 x 0.9 school backpack lying on its back (orange-red + charcoal canvas, zips, front pocket up,
#                      straps flat, a little rubber dinosaur keychain); Top empty
#   gd_sneaker         0.78 long boy's high-top, red canvas, white toe cap / sole / laces with the bow; Top empty
#   gd_nightlight      0.35 tall crescent-moon nightlight on a round base, sleepy face, cord; frosted 'NightGlow' (story-driven)
#   gd_alarm_clock     0.32 tall mint twin-bell clock, numerals; HourHand / MinuteHand pivots at the face centre (rotate about
#                      three local Z; at rest both point to 12), luminous 'GlowHands'
#   gd_rubber_duck     0.28 glossy bath duck (not the plush)
#   gd_toy_robot       0.45 tin wind-up robot, red + silver; Key, LegL, LegR pivots
#   gd_remote          0.22 TV remote
#   gd_pizza_box       0.85 x 0.09 x 0.85 cardboard box, invented "PIZZA" print with a chef moustache; Lid pivot (hinge at the
#                      back edge: rotate about three local X, negative opens), Crusts group (two crusts inside), Top empty
#   gd_pickle_jar      0.4 tall jar ('JarGlass'), pickles in brine, red lid; Grip
#   gd_blanket_drape   granny-square blanket draped over cw_fridge: origin = the fridge top centre (place at the fridge pos + y 3.0),
#                      flat on its 1.4 x 1.33 top and hanging down its front (+Z) 0.6
#   gd_hands           three R6 hand overlays (HandCrossed, HandOpen, HandPinky; PinkyTip empty), origin at the wrist, fingers
#                      down (three -Y), palm toward three -X, cartoon contour (inverted hull 'HandOutline'), recolour 'Skin'
#   gd_robe_skirt      the neighbour's bathrobe skirt: a flared terry shell from the waist (origin) down 0.62, sky blue, white piping
# Run: python3 src/models/gd_props.py [pillow backpack ...]
from gdkit import *

def done(name): guard_name(name); finish(name)

def apply_all(o):
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

def cushion(name, sx, sy, sz, m, loc=(0, 0, 0), lv=2, ex=0.35):
    """A soft rounded cushion: a bevelled box subdivided (Catmull-Clark) into a pillow form, UVs from a box projection."""
    o = box(name, (sx, sy, sz), loc, m, min(sx, sy, sz) * ex, 2)
    soft(o, lv); uvbox(o, 1.0); return o

# ===================================================================================================== Daniel's throw kit
def build_pillow():
    reset(); seed(700)
    m = tmat('PillowCase', lambda: stripes_arr((0.14, 0.2, 0.38), (0.93, 0.93, 0.95), 10, 256, 701, 0.05), key='gd_pillow_case', rough=0.85)
    o = cushion('Pillow', 1.2, 0.75, 0.25, m, (0, 0, 0.125), 2, 0.45)
    # crease folds + a flatter bottom, puffier middle
    for v in o.data.vertices:
        x, y, z = v.co; k = (1 - (2 * x / 1.2) ** 2) * (1 - (2 * y / 0.75) ** 2)
        if z > 0.125: v.co.z += 0.05 * max(0, k)
        v.co.z += 0.008 * math.sin(x * 23) * math.sin(y * 17)
        if v.co.z < 0.01: v.co.z = 0.01
    o.data.update()
    uvl = o.data.uv_layers[0]
    for p in o.data.polygons:
        for li in p.loop_indices: c = o.data.vertices[o.data.loops[li].vertex_index].co; uvl.data[li].uv = ((c.x + 0.6) / 1.2 * 1.0, (c.y + 0.4) / 0.8 + c.z)
    piping = tube('Piping', [(1.2 / 2 * math.cos(a) * 1.0, 0.75 / 2 * math.sin(a), 0.125) for a in np.linspace(0, 2 * PI, 49)], 0.012, pmat('PillowPiping', (0.12, 0.17, 0.32), 0.8), 6)
    for v in piping.data.vertices:   # round-rect path instead of an ellipse
        x, y = v.co.x, v.co.y; a = math.atan2(y / 0.375, x / 0.6); r = (abs(math.cos(a)) ** 6 + abs(math.sin(a)) ** 6) ** (-1 / 6)
        v.co.x, v.co.y = x * r * 0.97, y * r * 0.97
    bpy.data.objects.remove(piping, do_unlink=True); joinp('PillowMesh', [o]); add_empty('Top', (0, 0, 0.3)); add_empty('Grip', (0.5, 0, 0.15))
    done('gd_pillow')

def build_backpack():
    reset(); seed(710)
    red = tmat('PackOrange', lambda: fabric_arr((0.85, 0.3, 0.12), 711, 256, 80, 0.12, 0.4), key='gd_pack_orange', rough=0.8)
    blk = tmat('PackCharcoal', lambda: fabric_arr((0.16, 0.16, 0.18), 712, 256, 80, 0.12, 0.4), key='gd_pack_char', rough=0.8)
    zipm = metal('PackZip', (0.78, 0.78, 0.8), 0.3, 0.8)
    dino = pmat('DinoRubber', (0.3, 0.72, 0.3), 0.35)
    P = [cushion('PackBody', 0.7, 0.9, 0.28, red, (0, 0, 0.14), 1, 0.3),
         cushion('PackBottom', 0.72, 0.22, 0.3, blk, (0, 0.38, 0.15), 1, 0.3),
         cushion('PackPocket', 0.5, 0.42, 0.1, blk, (0, 0.08, 0.3), 1, 0.35)]
    P.append(tube('ZipMain', [(-0.3 * math.cos(a), -0.4 * math.sin(a) + 0.02, 0.262) for a in np.linspace(0.15, PI - 0.15, 20)], 0.008, zipm, 5))
    P.append(tube('ZipPocket', [(x, -0.13, 0.352) for x in np.linspace(-0.22, 0.22, 8)], 0.007, zipm, 5))
    P += [box('Puller', (0.03, 0.06, 0.008), (0.24, -0.16, 0.355), zipm, 0.003, 1), box('Puller', (0.03, 0.06, 0.008), (0.3, -0.36, 0.3), zipm, 0.003, 1)]
    loop = tube('GrabLoop', [(-0.08, -0.45, 0.16), (-0.06, -0.55, 0.17), (0.06, -0.55, 0.17), (0.08, -0.45, 0.16)], 0.015, blk, 6); P.append(loop)
    for s in (-1, 1):   # shoulder straps lying flat along the sides
        P.append(tube('Strap', [(s * 0.22, -0.42, 0.25), (s * 0.32, -0.5, 0.15), (s * 0.4, -0.2, 0.06), (s * 0.42, 0.2, 0.04), (s * 0.3, 0.45, 0.1)], 0.02, blk, 6))
        for v in P[-1].data.vertices: v.co.z = max(0.02, v.co.z)
        P.append(box('StrapBuckle', (0.06, 0.05, 0.015), (s * 0.41, 0.0, 0.05), zipm, 0.004, 1))
    # keychain: a ring and a little rubber dinosaur by the pocket zip
    P.append(torus('KeyRing', 0.02, 0.003, (0.24, -0.19, 0.355), zipm, (0, 0, 0), 12, 4))
    P += [blob('DinoBody', 1.0, (0.27, -0.25, 0.36), dino, (0.03, 0.045, 0.025), 10, 6), blob('DinoHead', 1.0, (0.27, -0.3, 0.375), dino, (0.02, 0.025, 0.018), 8, 5),
          rod('DinoTail', (0.27, -0.21, 0.36), (0.28, -0.17, 0.355), 0.01, dino, 6)]
    for k in range(3): P.append(blob('DinoSpike', 1.0, (0.27, -0.27 + 0.025 * k, 0.388), pmat('DinoSpikes', (0.95, 0.75, 0.2), 0.4), (0.006, 0.008, 0.01), 6, 4))
    joinp('Backpack', P); add_empty('Top', (0, 0, 0.36)); add_empty('Grip', (0, -0.52, 0.17))
    done('gd_backpack_float')

def build_sneaker():
    reset(); seed(720)
    canvas = tmat('SneakerCanvas', lambda: fabric_arr((0.78, 0.13, 0.12), 721, 256, 110, 0.1), key='gd_sneaker_canvas', rough=0.85)
    white = pmat('SneakerRubber', (0.95, 0.94, 0.9), 0.5)
    lace = pmat('SneakerLace', (0.97, 0.97, 0.95), 0.7)
    dark = pmat('SneakerLining', (0.2, 0.2, 0.22), 0.8)
    L = 0.78; W = 0.3
    # sole: a rounded slab
    sole = box('Sole', (W, L, 0.07), (0, 0, 0.035), white, 0.03, 3)
    for v in sole.data.vertices:
        y = v.co.y; k = 1 - 0.25 * ((y + L / 2) / L) ** 0; v.co.x *= 0.85 + 0.15 * math.cos((y / (L / 2)) * 1.2)
    upper = box('Upper', (W * 0.92, L * 0.94, 0.3), (0, 0.02, 0.2), canvas, 0.1, 3)
    for v in upper.data.vertices:
        y, z = v.co.y, v.co.z
        f = (y + L / 2) / L                        # 0 toe .. 1 heel
        if f < 0.45: v.co.z = 0.07 + (z - 0.07) * (0.45 + 0.55 * f / 0.45)   # low toe box
        v.co.x *= 0.85 + 0.15 * math.cos((y / (L / 2)) * 1.2)
    soft(upper, 1); uvbox(upper, 6.0)
    ankle = box('Ankle', (W * 0.8, 0.32, 0.36), (0, 0.18, 0.43), canvas, 0.1, 3); soft(ankle, 1); uvbox(ankle, 6.0)
    toe = blob('ToeCap', 1.0, (0, -L / 2 + 0.1, 0.1), white, (W * 0.44, 0.13, 0.07), 16, 8)
    stripe = box('Foxing', (W * 0.95, L * 0.97, 0.025), (0, 0.0, 0.085), white, 0.012, 1)
    for v in stripe.data.vertices: v.co.x *= 0.85 + 0.15 * math.cos((v.co.y / (L / 2)) * 1.2)
    collar = torus('Collar', 0.13, 0.03, (0, 0.2, 0.6), dark, (0, 0, 0), 20, 6); collar.scale = (0.95, 1.1, 1)
    patch = cyl('AnklePatch', 0.07, 0.01, (W * 0.4 + 0.01, 0.2, 0.43), white, 20, (0, PI / 2, 0))
    P = [sole, upper, ankle, toe, stripe, collar, patch]
    for k in range(5):   # laces criss-cross up the tongue
        y = -0.12 + k * 0.075; z = 0.3 + k * 0.055
        P.append(rod('Lace', (-0.07, y, z), (0.07, y + 0.035, z + 0.02), 0.009, lace, 6)); P.append(rod('Lace', (0.07, y, z), (-0.07, y + 0.035, z + 0.02), 0.009, lace, 6))
    for s in (-1, 1):
        P.append(torus('BowLoop', 0.035, 0.008, (s * 0.04, 0.24, 0.62), lace, (0.3, s * 0.6, 0), 12, 4))
        P.append(rod('BowEnd', (s * 0.01, 0.23, 0.6), (s * 0.06, 0.2, 0.5), 0.008, lace, 5))
    joinp('Sneaker', P); add_empty('Top', (0, 0.0, 0.62)); add_empty('Grip', (0, 0.2, 0.6))
    done('gd_sneaker')

# ===================================================================================================== Mia's nightstand
def build_nightlight():
    reset(); seed(730)
    glowm = glow('NightGlow', (1.0, 0.92, 0.62), 2.0); glowm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.6
    basem = pmat('NightBase', (0.96, 0.95, 0.92), 0.35)
    face = pmat('NightFace', (0.72, 0.56, 0.3), 0.6)
    cord = pmat('Cord', (0.95, 0.95, 0.93), 0.5)
    base = lth('Base', [(0.0, 0.0), (0.13, 0.0), (0.135, 0.02), (0.12, 0.06), (0.06, 0.07), (0.0, 0.07)], basem, 32)
    # crescent: a disc minus an offset disc, extruded, bevelled
    Rr, dd = 0.14, 0.07
    a0 = math.acos(dd / 2 / Rr); b0 = math.acos(-dd / (2 * Rr))
    outer = [(Rr * math.cos(a), Rr * math.sin(a)) for a in np.linspace(a0, 2 * PI - a0, 30)]
    inner = [(dd + Rr * math.cos(a), Rr * math.sin(a)) for a in np.linspace(2 * PI - b0, b0, 24)[1:-1]]
    poly = [(x, z + 0.215) for (x, z) in outer + inner]
    cr = prism('Crescent', poly, 0.07, glowm, (0, 0, 0), 0.0, 0.015)
    soft(cr, 1)
    P = [base, cr]
    # sleepy face in relief on the front of the crescent's fat side
    fy = -0.04
    P.append(tube('EyeShut', [(-0.112 + 0.016 * math.cos(a), fy, 0.25 + 0.012 * math.sin(a)) for a in np.linspace(PI, 2 * PI, 7)], 0.005, face, 4))
    P.append(tube('Smile', [(-0.105 + 0.018 * math.cos(a), fy, 0.19 + 0.015 * math.sin(a)) for a in np.linspace(PI * 1.1, PI * 1.9, 7)], 0.005, face, 4))
    P.append(blob('Cheek', 1.0, (-0.09, fy + 0.002, 0.215), pmat('NightCheek', (1.0, 0.7, 0.62), 0.6), (0.016, 0.004, 0.012), 8, 5))
    P.append(tube('CordMesh', [(0.0, 0.12, 0.02), (0.0, 0.25, 0.01), (0.08, 0.45, 0.005), (0.1, 0.6, 0.005)], 0.008, cord, 5))
    joinp('Nightlight', P); add_empty('LightSpot', (0, -0.05, 0.22))
    done('gd_nightlight')

def clock_face_arr():
    S_ = 512; img = Image.new('RGB', (S_, S_), (252, 250, 240)); d = ImageDraw.Draw(img)
    d.ellipse((8, 8, S_ - 8, S_ - 8), outline=(60, 150, 130), width=14)
    for h in range(1, 13):
        a = h / 12 * 2 * PI; x, y = S_ / 2 + 180 * math.sin(a), S_ / 2 - 180 * math.cos(a)
        kf.draw_center(d, str(h), FONT_BLACK, x, y, 80 if h > 9 else 56, 62, (40, 50, 70))
    rng = np.random.default_rng(741)
    for _ in range(6):
        x, y = rng.uniform(150, 360, 2); r = 12
        d.polygon([(x + r * math.cos(k * PI / 5 - PI / 2) * (1 if k % 2 == 0 else 0.45), y + r * math.sin(k * PI / 5 - PI / 2) * (1 if k % 2 == 0 else 0.45)) for k in range(10)], fill=(250, 200, 60))
    return np.asarray(img).astype(np.float32) / 255

def build_clock():
    reset(); seed(740)
    mint = tmat('ClockMint', lambda: paint_arr((0.55, 0.86, 0.74), 742, 128, 0.05), key='gd_clock_mint', rough=0.3)
    chrome = metal('ClockChrome', (0.85, 0.86, 0.88), 0.2, 1.0)
    facem = tmat('ClockFace', clock_face_arr, key='gd_clock_face', rough=0.4)
    hands = glow('GlowHands', (0.62, 1.0, 0.7), 0.25)
    R = 0.115; cz = 0.155
    body = cyl('Case', R, 0.08, (0, 0, cz), mint, 40, (PI / 2, 0, 0), 0.015)
    bez = torus('Bezel', R, 0.012, (0, -0.042, cz), chrome, (PI / 2, 0, 0), 40, 6)
    fc = cyl('Face', R - 0.01, 0.004, (0, -0.041, cz), facem, 40, (PI / 2, 0, 0))
    me = fc.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; uvl.data[li].uv = (c.x / (2 * (R - 0.01)) + 0.5, (c.y) / (2 * (R - 0.01)) + 0.5)
    glass_ = glass('Glass', (0.9, 0.95, 1.0), 0.12); gl = cyl('FaceGlass', R - 0.008, 0.004, (0, -0.048, cz), glass_, 40, (PI / 2, 0, 0))
    P = [body, bez, fc, gl]
    for s in (-1, 1):
        P.append(blob('Bell', 1.0, (s * 0.075, 0.0, cz + 0.12), chrome, (0.055, 0.045, 0.045), 16, 8))
        P.append(rod('Leg', (s * 0.06, 0.0, cz - 0.09), (s * 0.09, 0.0, 0.0), 0.012, chrome, 8))
        P.append(blob('Foot', 1.0, (s * 0.09, 0.0, 0.008), chrome, (0.02, 0.02, 0.01), 8, 5))
    P.append(rod('Hammer', (0, 0, cz + 0.11), (0, 0, cz + 0.16), 0.008, chrome, 6))
    hdl = tube('Handle', [(-0.07, 0.0, cz + 0.13), (-0.05, 0.0, cz + 0.17), (0.05, 0.0, cz + 0.17), (0.07, 0.0, cz + 0.13)], 0.008, chrome, 6); P.append(hdl)
    joinp('ClockBody', P)
    hc = (0, -0.052, cz)
    hh = box('HourHandMesh', (0.016, 0.004, 0.06), (0, hc[1], cz + 0.03), hands, 0.003, 1)
    mh = box('MinuteHandMesh', (0.01, 0.004, 0.09), (0, hc[1] - 0.004, cz + 0.045), hands, 0.003, 1)
    group('HourHand', [hh], hc); group('MinuteHand', [mh], (hc[0], hc[1] - 0.004, hc[2]))
    cyl('Hub', 0.01, 0.01, (0, -0.058, cz), chrome, 12, (PI / 2, 0, 0))
    add_empty('FaceCentre', hc)
    done('gd_alarm_clock')

# ===================================================================================================== living-room floaters
def build_rubber_duck():
    reset(); seed(750)
    y = pmat('DuckPlastic', (1.0, 0.78, 0.08), 0.18); o_ = pmat('DuckBill', (1.0, 0.42, 0.05), 0.2); e = pmat('DuckEye', (0.03, 0.03, 0.03), 0.1)
    P = [blob('Body', 1.0, (0, 0.02, 0.08), y, (0.11, 0.14, 0.08), 24, 12), blob('Tail', 1.0, (0, 0.13, 0.12), y, (0.05, 0.05, 0.04), 12, 8),
         blob('Head', 1.0, (0, -0.06, 0.2), y, (0.07, 0.07, 0.07), 20, 10), blob('Bill', 1.0, (0, -0.13, 0.19), o_, (0.04, 0.035, 0.015), 12, 6)]
    for s in (-1, 1): P.append(blob('Eye', 1.0, (s * 0.035, -0.115, 0.225), e, (0.012, 0.01, 0.014), 8, 5))
    for v in P[0].data.vertices: v.co.z = max(v.co.z, 0.01)
    joinp('RubberDuck', P); add_empty('Top', (0, 0, 0.27))
    done('gd_rubber_duck')

def build_robot():
    reset(); seed(760)
    redm = tmat('TinRed', lambda: paint_arr((0.8, 0.12, 0.1), 761, 128, 0.06, 0.15), key='gd_tin_red', rough=0.35)
    silver = metal('TinSilver', (0.8, 0.8, 0.82), 0.3, 0.9)
    dark = pmat('TinDark', (0.12, 0.12, 0.14), 0.4)
    eye = glow('RobotEye', (1.0, 0.85, 0.3), 0.8)
    body = [box('Torso', (0.2, 0.15, 0.17), (0, 0, 0.25), redm, 0.02, 2), box('ChestPlate', (0.12, 0.01, 0.09), (0, -0.078, 0.26), silver, 0.005, 1),
            box('Head', (0.15, 0.13, 0.11), (0, 0, 0.4), silver, 0.02, 2), box('Visor', (0.11, 0.01, 0.04), (0, -0.066, 0.41), dark, 0.005, 1),
            rod('Antenna', (0, 0, 0.455), (0, 0, 0.52), 0.006, silver, 6), ico('AntBall', 0.016, (0, 0, 0.525), redm, sub=2)]
    for s in (-1, 1): body.append(cyl('Eye', 0.015, 0.012, (s * 0.032, -0.072, 0.41), eye, 12, (PI / 2, 0, 0)))
    for k in range(3): body.append(cyl('Dial', 0.01, 0.008, (-0.035 + 0.035 * k, -0.085, 0.24), [silver, dark, redm][k], 10, (PI / 2, 0, 0)))
    for s in (-1, 1):
        body.append(rod('Arm', (s * 0.11, 0, 0.31), (s * 0.14, -0.04, 0.2), 0.022, silver, 8)); body.append(box('Claw', (0.03, 0.03, 0.04), (s * 0.145, -0.05, 0.17), redm, 0.008, 1))
    joinp('RobotBody', body)
    for s, n in ((-1, 'LegL'), (1, 'LegR')):
        lg = [box(n + 'Mesh', (0.06, 0.07, 0.15), (s * 0.05, 0, 0.09), silver, 0.012, 1), box(n + 'Foot', (0.08, 0.11, 0.03), (s * 0.05, -0.015, 0.015), redm, 0.01, 1)]
        group(n, [joinp(n + 'J', lg)], (s * 0.05, 0, 0.165))
    key = [rod('KeyShaft', (0, 0.075, 0.27), (0, 0.13, 0.27), 0.006, silver, 6)] + [torus('KeyBow', 0.025, 0.006, (s * 0.025, 0.13, 0.27), silver, (0, PI / 2, 0), 12, 4) for s in (-1, 1)]
    group('Key', [joinp('KeyMesh', key)], (0, 0.075, 0.27))
    add_empty('Top', (0, 0, 0.53))
    done('gd_toy_robot')

def build_remote():
    reset(); seed(770)
    b = pmat('RemoteBody', (0.12, 0.12, 0.13), 0.4); r = pmat('RemoteRed', (0.85, 0.1, 0.1), 0.4); g = pmat('RemoteGrey', (0.55, 0.56, 0.58), 0.5)
    P = [box('Body', (0.06, 0.22, 0.025), (0, 0, 0.0125), b, 0.01, 2), cyl('Power', 0.008, 0.006, (0, -0.09, 0.027), r, 10)]
    for i in range(3):
        for j in range(4): P.append(cyl('Btn', 0.006, 0.005, (-0.016 + 0.016 * i, -0.04 + 0.025 * j, 0.027), g, 8))
    joinp('Remote', P)
    done('gd_remote')

# ===================================================================================================== the neighbour's gag
def pizza_lid_arr():
    S_ = 512; img = Image.new('RGB', (S_, S_), (196, 160, 112)); d = ImageDraw.Draw(img)
    d.rectangle((20, 20, S_ - 20, S_ - 20), outline=(170, 40, 36), width=10)
    d.ellipse((156, 70, 356, 270), fill=(250, 246, 238), outline=(170, 40, 36), width=8)           # the chef's face disc
    d.rectangle((196, 40, 316, 110), fill=(250, 250, 250), outline=(60, 50, 40), width=5); d.ellipse((186, 10, 326, 90), fill=(250, 250, 250), outline=(60, 50, 40), width=5)
    for s in (-1, 1): d.ellipse((256 + s * 40 - 10, 150, 256 + s * 40 + 10, 170), fill=(40, 30, 24))
    d.chord((196, 190, 256, 240), 180, 360, fill=(40, 30, 24)); d.chord((256, 190, 316, 240), 180, 360, fill=(40, 30, 24))      # the moustache
    kf.draw_center(d, 'PIZZA', FONT_BLACK, S_ / 2, 350, 380, 110, (180, 36, 32))
    kf.draw_center(d, 'HOT & FRESH', F_SANS, S_ / 2, 440, 300, 40, (60, 50, 40))
    a = np.asarray(img).astype(np.float32) / 255
    g = fbm(S_, 781, (4, 8, 16)); spots = np.clip((g - 0.66) * 6, 0, 1)[..., None] * 0.25               # grease spots
    return np.clip(a * (0.95 + 0.07 * fbm(S_, 782, (16, 32, 64)))[..., None] * (1 - spots), 0, 1)

def card_arr(seed_=783):
    a = np.ones((128, 128, 3)) * np.array([0.74, 0.6, 0.42]); yy, xx = np.mgrid[0:128, 0:128]
    a *= (0.9 + 0.1 * np.sin(yy / 128 * PI * 24))[..., None]
    return np.clip(a * (0.93 + 0.1 * fbm(128, seed_, (8, 16, 32)))[..., None], 0, 1)

def build_pizza_box():
    reset(); seed(780)
    lid = tmat('PizzaLid', pizza_lid_arr, key='gd_pizza_lid', rough=0.85)
    card = tmat('Cardboard', card_arr, key='gd_cardboard', rough=0.9)
    crust = pmat('Crust', (0.82, 0.58, 0.3), 0.7); grease = pmat('BoxGrease', (0.62, 0.46, 0.28), 0.6)
    W = 0.85; Hh = 0.09
    base = [box('Floor', (W, W, 0.012), (0, 0, 0.006), card, 0.003, 1)]
    for (sx, sy, x, y) in ((W, 0.012, 0, -W / 2), (W, 0.012, 0, W / 2), (0.012, W, -W / 2, 0), (0.012, W, W / 2, 0)):
        base.append(box('Wall', (sx, sy, Hh - 0.01), (x, y, (Hh - 0.01) / 2), card, 0.003, 1))
    base.append(cyl('GreaseSpot', 0.12, 0.002, (0.1, 0.05, 0.013), grease, 20))
    for o in base: uvbox(o, 4.0)
    joinp('BoxBase', base)
    cr = [rod('Crust', (-0.25, -0.1, 0.03), (0.1, -0.25, 0.03), 0.025, crust, 10), rod('Crust2', (-0.1, 0.2, 0.03), (0.25, 0.05, 0.035), 0.025, crust, 10)]
    group('Crusts', [joinp('CrustsMesh', cr)])
    top = box('LidTop', (W + 0.01, W + 0.01, 0.012), (0, 0, Hh - 0.006), lid, 0.003, 1)
    me = top.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices: c = me.vertices[me.loops[li].vertex_index].co; uvl.data[li].uv = (c.x / W + 0.5, c.y / W + 0.5)
    flap = box('LidFlap', (W + 0.01, 0.012, 0.05), (0, -W / 2 - 0.006, Hh - 0.03), card, 0.003, 1); uvbox(flap, 4.0)
    group('Lid', [joinp('LidMesh', [top, flap])], (0, W / 2, Hh))
    add_empty('Top', (0, 0, Hh)); add_empty('Grip', (0, -W / 2, Hh / 2))
    done('gd_pizza_box')

def build_pickle_jar():
    reset(); seed(790)
    jar = glass('JarGlass', (0.85, 0.95, 0.9), 0.28)
    brine = pmat('Brine', (0.72, 0.78, 0.35), 0.15); brine.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.65; brine.blend_method = 'BLEND'
    pick = tmat('Pickle', lambda: np.clip(np.array([0.28, 0.45, 0.14])[None, None] * (0.75 + 0.45 * fbm(128, 791, (16, 32, 64)))[..., None], 0, 1), key='gd_pickle', rough=0.45)
    lidm = pmat('JarLid', (0.82, 0.12, 0.1), 0.35); lab = pmat('JarLabel', (0.97, 0.93, 0.78), 0.7)
    P = [lth('Jar', [(0.0, 0.0), (0.13, 0.0), (0.14, 0.02), (0.14, 0.3), (0.11, 0.34), (0.1, 0.35), (0.1, 0.36)], jar, 32)]
    P.append(lth('BrineVol', [(0.0, 0.01), (0.13, 0.01), (0.132, 0.03), (0.132, 0.28), (0.0, 0.28)], brine, 24))
    for k in range(7):
        a = k * 2.3; P.append(blob('PickleSpear', 1.0, (0.07 * math.cos(a), 0.07 * math.sin(a), 0.07 + 0.03 * (k % 3) + 0.05), pick, (0.03, 0.03, 0.08), 10, 6, (0.3 * math.sin(a), 0.3 * math.cos(a), 0)))
    P.append(cyl('Lid', 0.11, 0.05, (0, 0, 0.385), lidm, 32, (0, 0, 0), 0.01))
    lb = lth('Label', [(0.142, 0.1), (0.142, 0.22)], lab, 32); P.append(lb)
    joinp('PickleJar', P); add_empty('Grip', (0, 0, 0.2))
    done('gd_pickle_jar')

def granny_arr():
    S_ = 512; img = Image.new('RGB', (S_, S_), (40, 34, 30)); d = ImageDraw.Draw(img)
    C = [(230, 90, 80), (240, 190, 70), (110, 170, 120), (90, 140, 200), (200, 120, 190), (240, 150, 90)]
    rng = np.random.default_rng(801)
    for j in range(4):
        for i in range(4):
            x0, y0 = i * 128 + 6, j * 128 + 6; cs = [C[int(k)] for k in rng.integers(0, 6, 3)]
            for r, c in ((58, (246, 240, 226)), (46, cs[0]), (32, cs[1]), (18, cs[2])):
                d.rectangle((x0 + 58 - r, y0 + 58 - r, x0 + 58 + r, y0 + 58 + r), fill=c)
            for k in range(0, 116, 8): d.point((x0 + k, y0 + 2), fill=(60, 50, 44))
    a = np.asarray(img).astype(np.float32) / 255
    yy, xx = np.mgrid[0:S_, 0:S_]; knit = 0.85 + 0.15 * np.abs(np.sin(xx * PI / 6) * np.sin(yy * PI / 6))
    return np.clip(a * knit[..., None], 0, 1)

def build_blanket():
    reset(); seed(800)
    m = tmat('GrannyBlanket', granny_arr, key='gd_granny', rough=0.95)
    # on the fridge top (x -0.75..0.75, three z -0.7..0.7 at y 0.02), then over the front edge (three z 0.66) and down 0.6
    TW, TD = 1.55, 1.42
    def f(u, v):
        x = (u - 0.5) * TW
        L = v * (TD + 0.62)                         # arc length from the back edge
        lump = 0.03 * math.sin(u * 9.0 + v * 3) * math.sin(v * 7)
        if L < TD - 0.06:
            z3 = -TD / 2 + L; y3 = 0.02 + 0.04 * math.sin(u * PI) * math.sin(L / TD * PI) + abs(lump)
        else:
            t = L - (TD - 0.06); a = min(t / 0.12, 1.0) * PI / 2
            z3 = TD / 2 - 0.06 + 0.08 * math.sin(a) + 0.02; y3 = 0.02 - (0.08 * (1 - math.cos(a)) + max(0.0, t - 0.12))
            z3 += 0.025 * math.sin(u * PI * 6 + 1.0) * min(1, t / 0.3)        # folds in the hanging part
            if t > 0.12: x *= 1 + 0.03 * (t - 0.12)
        return (x, -z3, y3)
    o = grid('Blanket', 28, 30, f, m, uv_fn=lambda u, v: (u * 1.6, v * 2.0))
    md = o.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.025
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='so')
    fr = tube('Fringe', [((u - 0.5) * TW * 1.05, -(TD / 2 + 0.11), 0.02 - 0.64) for u in np.linspace(0, 1, 20)], 0.014, pmat('Yarn', (0.96, 0.92, 0.84), 0.95), 6)
    joinp('BlanketMesh', [o, fr])
    done('gd_blanket_drape')

# ===================================================================================================== hands
def outline(o, mo, w=0.012):
    """Inverted hull: a copy pushed out along the normals, faces reversed, black, back-face culled."""
    c = o.copy(); c.data = o.data.copy(); bpy.context.collection.objects.link(c); c.name = o.name + 'Line'
    bm = bmesh.new(); bm.from_mesh(c.data); bm.normal_update()
    for v in bm.verts: v.co += v.normal * w
    bmesh.ops.reverse_faces(bm, faces=bm.faces); bm.to_mesh(c.data); bm.free()
    c.data.materials.clear(); c.data.materials.append(mo); return c

def finger(name, pts, r, m):
    t = tube(name, pts, r, m, 10, 3.0)
    caps = [blob(name + 'Tip', r, pts[-1], m, (1, 1, 1), 10, 6), blob(name + 'Knuck', r * 1.05, pts[0], m, (1, 1, 1), 10, 6)]
    return [t] + caps

def build_hands():
    reset(); seed(810)
    skin = tmat('Skin', lambda: np.clip(np.array([0.98, 0.8, 0.64])[None, None] * (0.95 + 0.06 * fbm(128, 811, (8, 16, 32)))[..., None] * np.ones((128, 128, 3)), 0, 1), key='gd_skin', rough=0.6)
    nail = pmat('Nail', (1.0, 0.88, 0.82), 0.35)
    line = pmat('HandOutline', (0.05, 0.04, 0.04), 0.9); line.use_backface_culling = True
    crease = pmat('PalmLine', (0.75, 0.52, 0.42), 0.7)
    # local frame (Blender): wrist at the origin, fingers down -Z, the palm faces -X (three -X), back of the hand +X;
    # width across Y (0.34), so it caps a 0.38 x 0.38 R6 arm end
    def palm():
        p = box('Palm', (0.13, 0.32, 0.24), (0, 0, -0.14), skin, 0.05, 3); soft(p, 1); uvbox(p, 3.0); return p
    def thumb(curl):
        if curl: pts = [(-0.02, -0.15, -0.08), (-0.08, -0.17, -0.14), (-0.1, -0.1, -0.2)]
        else: pts = [(-0.02, -0.15, -0.08), (-0.05, -0.24, -0.14), (-0.06, -0.29, -0.2)]
        return finger('Thumb', pts, 0.035, skin)
    def curled(y, k=1.0):
        return finger('Curl', [(0.0, y, -0.25), (-0.06, y, -0.31), (-0.1, y, -0.27)], 0.034 * k, skin)
    def straight(y, ang=0.0, L=0.2):
        x1, z1 = 0.0, -0.25; d = (math.sin(ang), math.cos(ang))
        return finger('Finger', [(x1, y, z1), (x1 - 0.01, y + d[0] * L * 0.5, z1 - d[1] * L * 0.5), (x1 - 0.02, y + d[0] * L, z1 - d[1] * L)], 0.034, skin)
    def nails(pts):
        return [blob('Nail', 1.0, p, nail, (0.012, 0.022, 0.026), 8, 5) for p in pts]
    def make(gname, parts, extra=()):
        meshes = [o for o in parts if o.type == 'MESH']
        j = joinp(gname + 'Mesh', meshes); ol = outline(j, line, 0.012)
        group(gname, [j, ol] + list(extra), (0, 0, 0))
    # HandCrossed: index over middle, ring + pinky curled, thumb tucked; slightly oversized fingers (reads at a medium from behind)
    P = [palm()] + thumb(True) + curled(0.045) + curled(0.11, 0.9)
    P += finger('Index', [(0.0, -0.1, -0.25), (0.01, -0.07, -0.36), (0.02, -0.03, -0.47)], 0.04, skin)
    P += finger('Middle', [(0.0, -0.02, -0.25), (-0.03, -0.06, -0.37), (-0.04, -0.1, -0.49)], 0.04, skin)
    P += nails([(0.05, -0.03, -0.46), (0.0, -0.1, -0.48)])
    o = make('HandCrossed', P); o_ = bpy.data.objects['HandCrossed']; o_.location = (0, 0, 0)
    # HandOpen: palm open, fingers straight and a little spread, palm lines; (ECU insert 41b) placed beside the first
    P = [palm()] + thumb(False)
    for k, (y, a) in enumerate(((-0.11, -0.12), (-0.035, -0.04), (0.04, 0.04), (0.11, 0.13))):
        P += straight(y, a, [0.2, 0.23, 0.21, 0.16][k])
    P += [tube('Crease', [(-0.068, -0.12, -0.2), (-0.07, -0.0, -0.16), (-0.068, 0.12, -0.18)], 0.004, crease, 4), tube('Crease', [(-0.068, -0.13, -0.12), (-0.07, 0.0, -0.1), (-0.068, 0.08, -0.06)], 0.004, crease, 4)]
    make('HandOpen', P)
    # HandPinky: a fist with the pinky out and hooked (PinkyTip empty at the hook)
    P = [palm()] + thumb(True) + curled(-0.11) + curled(-0.04) + curled(0.035)
    P += finger('Pinky', [(0.0, 0.11, -0.25), (0.0, 0.15, -0.33), (-0.05, 0.16, -0.38)], 0.03, skin)
    tip = add_empty('PinkyTip', (-0.06, 0.16, -0.38))
    make('HandPinky', P, [tip])
    # spread them out along X so a line-up sees all three (sets.js parents each group to an arm and zeroes its position)
    bpy.data.objects['HandOpen'].location = (0.6, 0, 0); bpy.data.objects['HandPinky'].location = (1.2, 0, 0)
    done('gd_hands')

def build_robe_skirt():
    reset(); seed(820)
    terry = tmat('RobeTerry', lambda: fabric_arr((0.5, 0.7, 0.85), 821, 256, 140, 0.18, 0.4), key='gd_terry', rough=0.95)
    pipe = pmat('RobePiping', (0.97, 0.97, 0.95), 0.8)
    def f(u, v):
        a = u * 2 * PI; rx = 0.52 + 0.12 * v; ry = 0.3 + 0.1 * v
        wob = 0.015 * math.sin(a * 9 + v * 2) * v
        x = (rx + wob) * math.cos(a); y = (ry + wob) * math.sin(a)
        if math.sin(a) < -0.85 and math.cos(a) > -0.1: x += 0.04 * v       # the wrap-over at the front
        return (x, y, -v * 0.62)
    o = grid('Skirt', 40, 8, f, terry, uv_fn=lambda u, v: (u * 4, v), closed_u=True)
    md = o.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.03
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='so')
    hem = tube('Hem', [(0.64 * math.cos(a), 0.4 * math.sin(a), -0.62) for a in np.linspace(0, 2 * PI, 41)], 0.018, pipe, 6)
    edge = tube('FrontEdge', [(0.12, -0.31 - 0.1 * v, -0.62 * v) for v in np.linspace(0, 1, 6)], 0.016, pipe, 6)
    joinp('RobeSkirt', [o, hem, edge])
    done('gd_robe_skirt')

J = {'pillow': build_pillow, 'backpack': build_backpack, 'sneaker': build_sneaker, 'nightlight': build_nightlight, 'clock': build_clock,
     'rubber_duck': build_rubber_duck, 'robot': build_robot, 'remote': build_remote, 'pizza_box': build_pizza_box, 'pickle_jar': build_pickle_jar,
     'blanket': build_blanket, 'hands': build_hands, 'robe': build_robe_skirt}
if __name__ == '__main__':
    for w in (sys.argv[1:] or list(J)): J[w]()
