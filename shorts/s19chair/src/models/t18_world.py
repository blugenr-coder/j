# #18 "Don't Move When The Music Stops": THE WORLD PROPS + SETS (world part). Real scale (1 u = 1 m; R6 Daniel 2.23, Mia 1.73,
# Dad 2.72, dog 1.15). Blender Z-up, FRONT = -Y (= +Z in three.js), origin = the ground / floor centre unless noted.
# Every asset is named + has named nodes so web/story/m18/world18.js can rig it as a pure function of time.
#   t18_wagon     Mia's red wagon: steel tub with a rolled rim + white pin stripe, chassis, 4 wheels ('WheelBL' / 'WheelBR' at the
#                 back axle, 'Steer' (front axle turntable, pivot at its centre) > 'WheelFL' / 'WheelFR' + 'Handle' (pivot on the
#                 front bracket, the bar lies forward (-Y) along the ground at rest; rotate about X to lift it). 1.3 x 0.7 x 0.5.
#   t18_balloon   a red party balloon ('Balloon', origin = the knot at the bottom: the string hangs from it). d 0.56, h 0.7.
#   t18_bee       a cartoon bumblebee: 'Body' (stripes, fuzz collar, head, big eyes, antennae, stinger, legs), 'WingL' / 'WingR'
#                 (pivots at the wing roots; folded back along the body at rest). Origin = the body centre. 0.24 long.
#   t18_pigeon    a city pigeon: 'Body' (grey, green-purple sheen neck, wing bars, tail, pink legs + toes), 'Head' (pivot at the
#                 neck), 'WingL' / 'WingR' (pivots at the shoulders, folded). Origin = between the feet. 0.42 long, 0.36 tall.
#   t18_grocery   a kraft paper grocery bag (folded rim) full: baguette, celery, a milk carton, a lettuce; 'Bag' + 'Orange1' /
#                 'Orange2' on top (separate nodes: one rolls out). 0.46 x 0.3 x 0.52 (bag), 0.78 tall with the baguette.
#   t18_orange    one orange (dimpled peel, a stem + a leaf). r 0.085. Origin = the centre.
#   t18_cap       the paperboy's RED baseball cap: 6-panel crown with seams + button, a curved brim (front -Y), the back strap +
#                 adjuster. Origin = the crown's bottom centre. Fits a 0.58-wide R6 head (scale it to the head).
#   t18_blender   a pastel kitchen blender: 'Base' (motor base, buttons, dial), 'Jug' (clear jug + handle + blades), 'Smoothie'
#                 (the pink fill inside the jug), 'Lid' (pops off); empty 'CordOut' (where the cord leaves the base). h 0.58.
#   t18_toaster   a chrome 2-slice toaster: 'Toaster' (+ lever, dial), 'Toast1' / 'Toast2' (slices in the slots: pop up +Z),
#                 empty 'CordOut'. 0.34 x 0.2 x 0.22.
#   t18_doghouse  a blue plank doghouse with a red shingle roof, white trim, an arched door, a bone sign, a water bowl; the
#                 SEATBELT anchor: a grey webbing strap + a buckle receiver (red release button) bolted to the door post,
#                 empty 'Buckle' = the latch point (the belt from the dog's collar clicks in there). 1.6 x 1.9 x 1.9.
#   t18_trophies  the school hallway TROPHY CASE: oak cabinet 3.6 x 2.5 x 0.55, 3 shelves of gold cups each topped by a tiny
#                 FROZEN R6 statue (one leg up, arms out, mid-sneeze, mid-jump ...), engraved front plates + four big wall plaques
#                 "BEST STATUE" with years (PIL, DejaVuSans-Bold), a banner "BEST STATUE CHAMPIONS". Origin = floor, back on the wall.
#   t18_hallway   the school HALLWAY shell 7 x 16 x 3.8: checker vinyl floor ('HallFloor'), two-tone painted walls + a stripe,
#                 a row of blue LOCKERS (numbered) on the left wall (-X), 3 classroom doors with windows on the right wall (+X),
#                 a bulletin board, a water fountain, bright ceiling light panels, a window wall at the far end (+Y).
#                 The trophy case goes on the right wall between the doors (world18 places it). Origin = the floor centre.
#   t18_bathroom  the BATHROOM 4.0 x 3.4 x 3.0: tiled floor + aqua wall tiles, the VANITY on the back wall (+Y = three -Z) with a
#                 basin, chrome faucet, toothbrush cup, a shaving-foam can; THE MIRROR: a framed opening in the back wall (the
#                 camera looks at Dad FROM the mirror: 'MirrorSilver' faces the room (back-face culled), 'MirrorFilm' a faint
#                 glass sheen facing out), a light bar with bulbs, the bathtub + a shower curtain on the right wall, a towel bar
#                 + pink towel on the left wall, the door + a picture on the front wall, a bath mat. Empty 'DadSpot' (where Dad
#                 stands, facing the mirror), 'MirrorCam' (a lens point 1.0 m behind the mirror opening).
#   t18_razor     Dad's razor (handle + head with a blue strip), origin = the grip centre, head toward +Z.
# Run: python3 src/models/t18_world.py [wagon balloon bee pigeon grocery orange cap blender toaster doghouse trophies hallway bathroom razor]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t15_cottages import *
import houses as HK
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def pmat(name, rgb, rough=0.55, metal=0.0):
    m = mat(name, rgb, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal; return m
def amat(name, rgb, alpha, rough=0.08, cull=False):
    m = mat(name, rgb, rough); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = alpha
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    try: m.blend_method = 'BLEND'
    except Exception: pass
    m.use_backface_culling = cull
    return m
def emat(name, rgb, strength=1.0):
    m = mat(name, rgb, 0.5); b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = strength; return m
def T(name, arr, rough=0.7): return HK.tmat(name, np.clip(np.asarray(arr, np.float32), 0, 1).copy(), rough)

def sph(r, loc, m, scale=(1, 1, 1), seg=24, ring=14):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=(0, 0, 0))
    o = bpy.context.object; o.scale = scale; apply(o); o.location = loc; apply(o); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def parent(child, par):
    child.parent = par; child.matrix_parent_inverse = par.matrix_world.inverted(); return child
def node_empty(name, loc):
    bpy.ops.object.empty_add(location=loc); e = bpy.context.object; e.name = name; return e
def rot(o, rx=0, ry=0, rz=0, about=(0, 0, 0)):
    a = Vector(about); o.matrix_world = Matrix.Translation(a) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Translation(-a) @ o.matrix_world; apply(o); return o
def text_img(lines, W=512, H=256, bg=(30, 30, 34), ink=(236, 200, 90), border=None, size=None, font=FONT):
    img = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(img)
    if border: d.rectangle([6, 6, W - 7, H - 7], outline=border, width=max(4, W // 80))
    n = len(lines); fs = size or int(H * 0.7 / n)
    f = ImageFont.truetype(font, fs)
    for k, t in enumerate(lines):
        bb = d.textbbox((0, 0), t, font=f); w = bb[2] - bb[0]; h = fs
        cy = H * (k + 0.5) / n
        d.text(((W - w) / 2 - bb[0], cy - (bb[3] - bb[1]) / 2 - bb[1]), t, font=f, fill=ink)
    return np.flipud(np.asarray(img).astype(np.float32) / 255).copy()
def tiles_tex(c1, c2, n=256, cells=4, grout=(0.82, 0.82, 0.8), gw=3, checker=True, seed=1):
    a = np.zeros((n, n, 3), np.float32); s = n // cells
    rng = np.random.default_rng(seed)
    for i in range(cells):
        for j in range(cells):
            c = np.array(c2 if (checker and (i + j) % 2) else c1, np.float32) * (0.96 + 0.05 * rng.random())
            a[i * s:(i + 1) * s, j * s:(j + 1) * s] = c
            # a soft glaze: lighter top-left of each tile
            yy, xx = np.mgrid[0:s, 0:s] / s
            a[i * s:(i + 1) * s, j * s:(j + 1) * s] *= (1.03 - 0.06 * (xx + yy) / 2)[..., None]
    for k in range(cells + 1):
        p = min(k * s, n - 1); a[max(0, p - gw // 2):p + gw // 2 + 1, :] = grout; a[:, max(0, p - gw // 2):p + gw // 2 + 1] = grout
    return np.clip(a * (0.97 + 0.03 * HK.pn(n, n, 12, 12, seed + 7)[..., None]), 0, 1)
def tag(objs, name):
    o = join(objs, name); return o

# ================================================================== the red wagon
def wagon():
    reset()
    red = pmat('WagonRed', (0.82, 0.08, 0.07), 0.32, 0.25); redD = pmat('WagonRedDark', (0.5, 0.04, 0.04), 0.45, 0.2)
    white = mat('WagonWhite', (0.95, 0.94, 0.9), 0.4); blk = mat('WagonTyre', (0.06, 0.06, 0.065), 0.8)
    steel = pmat('WagonSteel', (0.55, 0.56, 0.6), 0.35, 0.8); grip = mat('WagonGrip', (0.08, 0.08, 0.09), 0.6)
    L, W, Hh, Z0, t = 1.3, 0.68, 0.3, 0.24, 0.03
    B = [bx((W, L, t), (0, 0, Z0 + t / 2), red, 0.01)]
    for sx in (-1, 1): B.append(bx((t, L, Hh), (sx * (W / 2 - t / 2), 0, Z0 + Hh / 2), red, 0.008))
    for sy in (-1, 1): B.append(bx((W - 2 * t, t, Hh), (0, sy * (L / 2 - t / 2), Z0 + Hh / 2), red, 0.008))
    zr = Z0 + Hh
    for sx in (-1, 1): B.append(rod((sx * W / 2, -L / 2, zr), (sx * W / 2, L / 2, zr), 0.025, red, 10))
    for sy in (-1, 1): B.append(rod((-W / 2, sy * L / 2, zr), (W / 2, sy * L / 2, zr), 0.025, red, 10))
    for sx in (-1, 1):
        for sy in (-1, 1): B.append(sph(0.026, (sx * W / 2, sy * L / 2, zr), red, seg=10, ring=6))
    # white pin stripes along the sides + the ends, a rib pressed into each side
    for sx in (-1, 1):
        B.append(bx((0.006, L - 0.12, 0.03), (sx * (W / 2 + 0.002), 0, Z0 + 0.2), white, 0))
        B.append(bx((0.012, L - 0.2, 0.05), (sx * (W / 2 + 0.004), 0, Z0 + 0.09), redD, 0.006))
    for sy in (-1, 1): B.append(bx((W - 0.14, 0.006, 0.03), (0, sy * (L / 2 + 0.002), Z0 + 0.2), white, 0))
    # chassis: two cross bolsters + a spine
    B.append(bx((0.08, L - 0.15, 0.04), (0, 0.05, Z0 - 0.03), steel, 0.01))
    B.append(bx((W - 0.08, 0.07, 0.05), (0, L / 2 - 0.22, Z0 - 0.03), steel, 0.01))
    B.append(rod((-W / 2 + 0.03, L / 2 - 0.22, 0.13), (W / 2 - 0.03, L / 2 - 0.22, 0.13), 0.016, steel))   # back axle
    for sx in (-1, 1): B.append(bx((0.03, 0.06, Z0 - 0.13), (sx * (W / 2 - 0.08), L / 2 - 0.22, (Z0 + 0.13) / 2), steel, 0.005))
    body = join(B, 'Tub')
    def wheel(nm, x, y):
        R = 0.13
        P = [lathe('ty', [(0.06, -0.035), (R - 0.02, -0.04), (R, -0.025), (R + 0.004, 0), (R, 0.025), (R - 0.02, 0.04), (0.06, 0.035), (0.06, -0.035)], blk, 28)]
        P.append(lathe('hb', [(0.0, 0.04), (0.07, 0.036), (0.075, 0.0), (0.07, -0.036), (0.0, -0.04)], white, 20))
        P.append(cyl('cap', 0.03, 0.09, (0, 0, 0), red, 12))
        for k in range(5):
            a = k * 2 * PI / 5; P.append(bx((0.012, 0.012, 0.085), (0.045 * math.cos(a), 0.045 * math.sin(a), 0), steel, 0))
        o = join(P, nm); rot(o, ry=PI / 2); o.location = (x, y, R); apply(o); set_origin(o, (x, y, R)); return o
    wb = [wheel('WheelBL', -W / 2 - 0.02, L / 2 - 0.22), wheel('WheelBR', W / 2 + 0.02, L / 2 - 0.22)]
    yF = -L / 2 + 0.22
    S = [bx((0.18, 0.18, 0.04), (0, yF, Z0 - 0.03), steel, 0.01), cyl('kp', 0.03, 0.1, (0, yF, Z0 - 0.06), steel, 12)]
    S.append(rod((-W / 2 + 0.03, yF, 0.13), (W / 2 - 0.03, yF, 0.13), 0.016, steel))
    for sx in (-1, 1): S.append(bx((0.03, 0.06, Z0 - 0.13), (sx * (W / 2 - 0.08), yF, (Z0 + 0.13) / 2), steel, 0.005))
    S.append(bx((0.1, 0.16, 0.035), (0, yF - 0.12, 0.14), steel, 0.008))      # the handle bracket
    steer = join(S, 'Steer'); set_origin(steer, (0, yF, 0.13))
    wf = [wheel('WheelFL', -W / 2 - 0.02, yF), wheel('WheelFR', W / 2 + 0.02, yF)]
    for w in wf: parent(w, steer)
    hp = (0, yF - 0.2, 0.14); HL = 1.05
    Hd = [rod(hp, (0, hp[1] - HL, hp[2]), 0.018, steel, 10), cyl('hpin', 0.022, 0.1, hp, steel, 10, rot=(0, PI / 2, 0))]
    e = (0, hp[1] - HL, hp[2])
    Hd.append(rod((e[0] - 0.1, e[1], e[2]), (e[0] + 0.1, e[1], e[2]), 0.012, steel))
    Hd.append(rod((e[0] - 0.09, e[1] - 0.05, e[2]), (e[0] + 0.09, e[1] - 0.05, e[2]), 0.026, grip, 12))    # the T-grip
    for sx in (-1, 1): Hd.append(rod((sx * 0.1, e[1], e[2]), (sx * 0.09, e[1] - 0.05, e[2]), 0.012, steel))
    hd = join(Hd, 'Handle'); set_origin(hd, hp); parent(hd, steer)
    done('t18_wagon')

# ================================================================== the red balloon
def balloon():
    reset()
    red = pmat('BalloonRed', (0.88, 0.05, 0.08), 0.22, 0.0); knot = mat('BalloonKnot', (0.7, 0.03, 0.05), 0.4)
    prof = [(0.0, 0.0), (0.025, 0.005), (0.03, 0.03), (0.018, 0.055), (0.03, 0.075)]
    for k in range(1, 15):
        u = k / 14; z = 0.075 + u * 0.62
        r = 0.28 * math.sin(min(1, u * 1.08) * PI) ** 0.72 * (1 - 0.18 * (1 - u))
        prof.append((max(0.03, r), z))
    prof.append((0.0, 0.075 + 0.63))
    o = lathe('bl', prof, red, 40)
    k = [lathe('kn', [(0.0, 0.0), (0.03, 0.0), (0.04, 0.02), (0.03, 0.04), (0.0, 0.045)], knot, 16)]
    join([o] + k, 'Balloon')
    done('t18_balloon')

# ================================================================== the bee
def bee_tex():
    n = 256; a = np.zeros((n, n, 3), np.float32); a[:] = (0.98, 0.76, 0.08)
    v = np.arange(n)[:, None] / n * np.ones((1, n))
    a[(np.sin(v * 2 * PI * 3.2 + 0.8) > 0.25)] = (0.07, 0.05, 0.03)
    return np.clip(a * (0.9 + 0.1 * HK.pn(n, n, 30, 30, 41)[..., None]), 0, 1)
def bee():
    reset()
    st = T('BeeStripes', bee_tex(), 0.9); blk = mat('BeeBlack', (0.05, 0.04, 0.03), 0.7); wht = mat('BeeEyeWhite', (0.98, 0.98, 0.96), 0.3)
    fuzz = mat('BeeFuzz', (1.0, 0.86, 0.35), 0.95); wing = amat('BeeWing', (0.85, 0.93, 1.0), 0.45, 0.1)
    B = [sph(0.1, (0, 0, 0), st, scale=(0.82, 1.18, 0.84), seg=28, ring=18)]
    rot(B[0], rx=0)   # sphere UV v runs along z: we want the stripes ACROSS the body (along Y) -> rotate the body 90 about X
    rot(B[0], rx=PI / 2)
    B.append(sph(0.062, (0, -0.075, 0.012), fuzz, scale=(1.15, 0.6, 1.05), seg=16, ring=10))      # fuzzy collar
    B.append(sph(0.062, (0, -0.135, 0.02), blk, scale=(1.0, 0.9, 0.95), seg=20, ring=12))        # head
    for sx in (-1, 1):
        B.append(sph(0.03, (sx * 0.036, -0.175, 0.04), wht, scale=(0.9, 0.7, 1.15), seg=14, ring=10))
        B.append(sph(0.016, (sx * 0.04, -0.196, 0.045), blk, seg=10, ring=8))
        B.append(rod((sx * 0.02, -0.17, 0.07), (sx * 0.05, -0.21, 0.13), 0.0045, blk, 6)); B.append(sph(0.011, (sx * 0.05, -0.21, 0.13), blk, seg=8, ring=6))
        for k, y in enumerate((-0.05, -0.01, 0.03)):
            B.append(rod((sx * 0.05, y, -0.05), (sx * 0.085, y - 0.01, -0.1), 0.006, blk, 6))
    B.append(cone(0.022, 0.0, 0.05, (0, 0.13, -0.005), blk, 10, 0)); rot(B[-1], rx=-PI / 2, about=(0, 0.13, -0.005))
    join(B, 'Body')
    for nm, sx in (('WingL', -1), ('WingR', 1)):
        w = sph(0.07, (0, 0, 0), wing, scale=(0.42, 1.0, 0.04), seg=18, ring=8)
        # folded back along the body: the root at the top of the thorax, the wing lying back + out a little
        w.location = (sx * 0.03, 0.04, 0.085); apply(w); rot(w, rz=sx * 0.22, about=(sx * 0.02, -0.02, 0.085)); rot(w, ry=sx * 0.18, about=(sx * 0.02, -0.02, 0.085))
        w.name = nm; set_origin(w, (sx * 0.02, -0.02, 0.085))
    done('t18_bee')

# ================================================================== the pigeon
def pigeon():
    reset()
    n = 128; g = np.zeros((n, n, 3), np.float32); g[:] = (0.56, 0.58, 0.64)
    grey = T('PigeonGrey', g * (0.93 + 0.07 * HK.pn(n, n, 14, 14, 11)[..., None]), 0.85)
    dark = mat('PigeonDark', (0.26, 0.27, 0.32), 0.8); neck = pmat('PigeonNeck', (0.22, 0.46, 0.4), 0.35, 0.45)
    purp = pmat('PigeonPurple', (0.42, 0.26, 0.48), 0.35, 0.45); beak = mat('PigeonBeak', (0.2, 0.2, 0.22), 0.5)
    cere = mat('PigeonCere', (0.92, 0.9, 0.86), 0.6); eye = mat('PigeonEye', (0.95, 0.45, 0.08), 0.3); pup = mat('PigeonPupil', (0.02, 0.02, 0.02), 0.2)
    leg = mat('PigeonLeg', (0.86, 0.38, 0.42), 0.6); light = mat('PigeonLight', (0.75, 0.77, 0.82), 0.8)
    B = [sph(0.11, (0, 0.02, 0.2), grey, scale=(0.95, 1.55, 0.95))]
    rot(B[0], rx=-0.25, about=(0, 0.02, 0.2))
    B.append(sph(0.085, (0, -0.1, 0.25), light, scale=(0.95, 0.9, 0.95)))         # breast
    B.append(sph(0.07, (0, -0.11, 0.3), neck, scale=(0.95, 0.9, 1.0)))             # sheen neck (green)
    B.append(sph(0.06, (0, -0.1, 0.27), purp, scale=(1.05, 0.9, 0.7)))             # purple lower band
    tl = bx((0.1, 0.17, 0.025), (0, 0.22, 0.18), grey, 0.01); rot(tl, rx=0.35, about=(0, 0.14, 0.2)); B.append(tl)
    tb_ = bx((0.102, 0.04, 0.027), (0, 0.29, 0.155), dark, 0.008); rot(tb_, rx=0.35, about=(0, 0.14, 0.2)); B.append(tb_)
    for sx in (-1, 1):
        B.append(rod((sx * 0.03, 0.0, 0.12), (sx * 0.035, -0.01, 0.025), 0.011, leg, 8))
        for dx, dy in ((0, -0.06), (sx * 0.03, -0.045), (-sx * 0.025, -0.045), (0, 0.035)):
            B.append(rod((sx * 0.035, -0.01, 0.012), (sx * 0.035 + dx, -0.01 + dy, 0.008), 0.007, leg, 6))
    body = join(B, 'Body')
    Hh = [sph(0.055, (0, -0.15, 0.39), grey, scale=(0.95, 1.1, 0.95))]
    Hh.append(cone(0.016, 0.004, 0.05, (0, -0.205, 0.385), beak, 10, 0)); rot(Hh[-1], rx=PI / 2 + 0.25, about=(0, -0.205, 0.385))
    Hh.append(sph(0.014, (0, -0.195, 0.4), cere, scale=(1.2, 1.0, 0.7), seg=10, ring=6))
    for sx in (-1, 1):
        Hh.append(sph(0.014, (sx * 0.045, -0.17, 0.405), eye, seg=10, ring=8)); Hh.append(sph(0.007, (sx * 0.054, -0.172, 0.406), pup, seg=8, ring=6))
    head = join(Hh, 'Head'); set_origin(head, (0, -0.12, 0.32))
    for nm, sx in (('WingL', -1), ('WingR', 1)):
        W = [sph(0.08, (sx * 0.09, 0.07, 0.22), grey, scale=(0.32, 1.65, 0.8))]
        rot(W[0], rx=-0.22, about=(sx * 0.09, 0.07, 0.22))
        for k, y in enumerate((0.06, 0.12)):
            W.append(bx((0.012, 0.03, 0.08), (sx * 0.117, y, 0.215 - k * 0.012), dark, 0.004))
        W.append(sph(0.05, (sx * 0.085, 0.21, 0.18), dark, scale=(0.3, 1.4, 0.5)))      # dark primaries at the tip
        w = join(W, nm); set_origin(w, (sx * 0.08, -0.04, 0.27))
    done('t18_pigeon')

# ================================================================== groceries
def kraft_tex():
    n = 256; a = np.zeros((n, n, 3), np.float32); a[:] = (0.74, 0.56, 0.36)
    a *= (0.93 + 0.07 * HK.pn(n, n, 40, 6, 3)[..., None])
    a[:, 60:64] *= 0.9; a[:, 190:194] *= 0.9          # fold creases
    return np.clip(a, 0, 1)
def orange_mats():
    n = 128; o = np.zeros((n, n, 3), np.float32); o[:] = (0.98, 0.5, 0.05)
    o *= (0.92 + 0.08 * HK.pn(n, n, 40, 40, 77)[..., None])
    return T('OrangePeel', o, 0.55), mat('OrangeLeaf', (0.2, 0.55, 0.15), 0.6), mat('OrangeStem', (0.35, 0.3, 0.12), 0.7)
def orange_ob(name, loc, M3):
    peel, leaf, stem = M3
    P = [sph(0.085, loc, peel, scale=(1, 1, 0.94), seg=22, ring=14)]
    P.append(cyl('st', 0.008, 0.02, (loc[0], loc[1], loc[2] + 0.084), stem, 6))
    lf = sph(0.03, (loc[0] + 0.025, loc[1], loc[2] + 0.088), leaf, scale=(1.0, 0.45, 0.12), seg=10, ring=6); rot(lf, ry=-0.4, about=(loc[0], loc[1], loc[2] + 0.088)); P.append(lf)
    o = join(P, name); set_origin(o, loc); return o
def grocery():
    reset()
    kr = T('BagKraft', kraft_tex(), 0.9); krd = mat('BagKraftDark', (0.6, 0.44, 0.27), 0.9)
    bread = mat('Baguette', (0.85, 0.6, 0.3), 0.7); breadD = mat('BaguetteScore', (0.96, 0.84, 0.6), 0.7)
    cel = mat('Celery', (0.55, 0.82, 0.35), 0.6); celL = mat('CeleryLeaf', (0.3, 0.62, 0.2), 0.7)
    milk = mat('MilkCarton', (0.96, 0.96, 0.95), 0.5); milkB = mat('MilkBlue', (0.25, 0.5, 0.88), 0.5); let_ = mat('Lettuce', (0.48, 0.78, 0.3), 0.75)
    W, D, H, t = 0.46, 0.3, 0.52, 0.012
    B = [bx((W, D, t), (0, 0, t / 2), kr, 0)]
    for sx in (-1, 1): B.append(uvp(bx((t, D, H), (sx * (W / 2 - t / 2), 0, H / 2), kr, 0), 2))
    for sy in (-1, 1): B.append(uvp(bx((W, t, H), (0, sy * (D / 2 - t / 2), H / 2), kr, 0), 2))
    # the folded-over rim band + a gusset crease on each short side
    for sy in (-1, 1): B.append(bx((W + 0.012, t + 0.01, 0.05), (0, sy * (D / 2 - t / 2), H - 0.025), krd, 0.003))
    for sx in (-1, 1): B.append(bx((t + 0.01, D + 0.012, 0.05), (sx * (W / 2 - t / 2), 0, H - 0.025), krd, 0.003))
    for sx in (-1, 1): B.append(bx((0.004, 0.012, H - 0.08), (sx * (W / 2 + 0.002), 0, H / 2 - 0.02), krd, 0))
    # a printed green leaf + a band on the front (a market logo, no words)
    lg = sph(0.06, (0, -D / 2 - 0.002, 0.28), cel, scale=(0.7, 0.05, 1.0), seg=12, ring=8); rot(lg, ry=0.6, about=(0, -D / 2, 0.28)); B.append(lg)
    B.append(bx((W - 0.04, 0.004, 0.025), (0, -D / 2 - 0.002, 0.17), cel, 0))
    # contents
    bg = lathe('bag', [(0.0, -0.3), (0.035, -0.29), (0.045, -0.24), (0.047, 0.2), (0.042, 0.26), (0.02, 0.3), (0.0, 0.305)], bread, 16)
    rot(bg, ry=0.32); bg.location = (0.12, 0.05, 0.5); apply(bg); B.append(bg)
    for k in range(4):
        sc = bx((0.06, 0.012, 0.012), (0.0, 0, -0.14 + k * 0.1), breadD, 0.004); rot(sc, ry=0.32 + 0.5); sc.location = (0.12 + 0.045 * math.cos(0.32) + 0.035 * math.sin(0.32) * (-0.14 + k * 0.1) * 0, 0.05 - 0.045, 0.5); apply(sc)
        # place the score marks along the baguette's front face
        sc.matrix_world = Matrix.Translation(Vector((0.12, 0.05, 0.5)) + Vector((math.sin(0.32), 0, math.cos(0.32))) * (-0.14 + k * 0.1) + Vector((0, -0.045, 0)) - sc.matrix_world.translation) @ sc.matrix_world; apply(sc); B.append(sc)
    for k, (x, y) in enumerate(((-0.13, 0.06), (-0.1, 0.09), (-0.15, 0.1))):
        s = rod((x, y, 0.1), (x - 0.02, y + 0.01, 0.68), 0.018, cel, 8); B.append(s)
        for j in range(3): B.append(ico(0.035, (x - 0.02 + (j - 1) * 0.025, y + 0.01, 0.69 + 0.015 * j), celL, 1))
    B.append(bx((0.11, 0.11, 0.24), (0.0, -0.05, 0.4), milk, 0.008)); B.append(bx((0.112, 0.112, 0.05), (0.0, -0.05, 0.36), milkB, 0.006))
    B.append(prism([(-0.055, 0.52), (0.055, 0.52), (0, 0.57)], -0.055, 0.055, milk, 1)); B[-1].location = (0, -0.05, 0); apply(B[-1])
    B.append(ico(0.09, (-0.03, 0.06, 0.52), let_, 2))
    join(B, 'Bag')
    M3 = orange_mats()
    orange_ob('Orange1', (0.12, -0.06, 0.55), M3); orange_ob('Orange2', (-0.1, -0.07, 0.54), M3)
    done('t18_grocery')
def orange():
    reset(); orange_ob('Orange', (0, 0, 0), orange_mats()); done('t18_orange')

# ================================================================== the paperboy's red cap
def cap():
    reset()
    red = mat('CapRed', (0.74, 0.03, 0.035), 0.6); redD = mat('CapSeam', (0.6, 0.04, 0.04), 0.65); wht = mat('CapWhite', (0.96, 0.95, 0.92), 0.6)
    under = mat('CapUnder', (0.2, 0.45, 0.25), 0.7); snap = pmat('CapSnap', (0.7, 0.7, 0.72), 0.3, 0.8)
    R, Hc = 0.3, 0.22
    prof = [(R * math.cos(a), Hc * math.sin(a)) for a in np.linspace(0, PI / 2, 12)]
    crown = lathe('cr', [(R + 0.004, -0.01)] + prof, red, 36)
    P = [crown]
    for k in range(6):   # panel seams along the meridians
        a = k * PI / 3 + PI / 6
        pts = [(R * math.cos(b) * math.cos(a), R * math.cos(b) * math.sin(a), Hc * math.sin(b)) for b in np.linspace(0.05, PI / 2 - 0.12, 8)]
        for p0, p1 in zip(pts, pts[1:]):
            P.append(rod((p0[0] * 1.01, p0[1] * 1.01, p0[2] * 1.01), (p1[0] * 1.01, p1[1] * 1.01, p1[2] * 1.01), 0.006, redD, 5))
    P.append(sph(0.025, (0, 0, Hc + 0.004), red, scale=(1, 1, 0.5), seg=12, ring=6))
    # brim: a curved flattened half-disc in front (-Y)
    me = bpy.data.meshes.new('brim'); bm = bmesh.new(); nu, nv = 16, 5
    vs = []
    for i in range(nu + 1):
        a = PI + i * PI / nu   # PI .. 2PI: the -Y half
        row = []
        for j in range(nv + 1):
            rr = R * 0.96 + (0.28 * (math.sin(a - PI)) ** 0.6 + 0.02) * j / nv
            x, y = rr * math.cos(a), rr * math.sin(a)
            z = 0.012 - 0.05 * (x / (R + 0.3)) ** 2 * 1.6 - 0.02 * (j / nv) ** 2
            row.append((x, y, z))
        vs.append(row)
    top = [[bm.verts.new(p) for p in row] for row in vs]
    bot = [[bm.verts.new((p[0], p[1], p[2] - 0.016)) for p in row] for row in vs]
    for i in range(nu):
        for j in range(nv):
            bm.faces.new((top[i][j], top[i + 1][j], top[i + 1][j + 1], top[i][j + 1]))
            bm.faces.new((bot[i][j + 1], bot[i + 1][j + 1], bot[i + 1][j], bot[i][j]))
    for i in range(nu): bm.faces.new((top[i][nv], top[i + 1][nv], bot[i + 1][nv], bot[i][nv]))
    for j in range(nv):
        bm.faces.new((top[0][j + 1], top[0][j], bot[0][j], bot[0][j + 1])); bm.faces.new((top[nu][j], top[nu][j + 1], bot[nu][j + 1], bot[nu][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    br = bpy.data.objects.new('brim', me); bpy.context.collection.objects.link(br); br.data.materials.append(red); P.append(br)
    # the back: the strap opening (a white adjuster band + snap) and a white front patch (a star)
    P.append(bx((0.16, 0.02, 0.03), (0, R - 0.006, 0.035), wht, 0.008)); P.append(cyl('sn', 0.012, 0.012, (0.03, R + 0.006, 0.035), snap, 10, rot=(PI / 2, 0, 0)))
    st = []
    for k in range(10):
        a = PI / 2 + k * PI / 5; rr = 0.06 if k % 2 == 0 else 0.026; st.append((rr * math.cos(a), rr * math.sin(a)))
    me2 = bpy.data.meshes.new('star'); bm = bmesh.new(); vv = [bm.verts.new((x, 0, z)) for x, z in st]; c = bm.verts.new((0, 0, 0))
    for i in range(10): bm.faces.new((c, vv[i], vv[(i + 1) % 10]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me2); bm.free()
    so = bpy.data.objects.new('star', me2); bpy.context.collection.objects.link(so); so.data.materials.append(wht)
    so.location = (0, -R * 0.83, Hc * 0.58); so.rotation_euler = (0.62, 0, 0); apply(so); P.append(so)
    join(P, 'Cap')
    done('t18_cap')

# ================================================================== the blender + the toaster
def blender_():
    reset()
    base = mat('BlenderMint', (0.62, 0.88, 0.78), 0.35); dark = mat('BlenderDark', (0.12, 0.12, 0.14), 0.4); chrome = pmat('BlenderChrome', (0.8, 0.8, 0.84), 0.2, 1.0)
    glass = amat('BlenderJug', (0.85, 0.95, 1.0), 0.32, 0.05); pink = mat('SmoothiePink', (0.96, 0.42, 0.62), 0.45)
    lidm = mat('BlenderLid', (0.95, 0.55, 0.7), 0.4); btn = [mat('BlenderBtn%d' % k, c, 0.4) for k, c in enumerate(((0.95, 0.3, 0.3), (0.98, 0.85, 0.3), (0.35, 0.7, 0.95)))]
    B = [lathe('bs', [(0.0, 0.0), (0.16, 0.0), (0.165, 0.01), (0.15, 0.17), (0.12, 0.19), (0.0, 0.19)], base, 4)]
    rot(B[0], rz=PI / 4)
    B.append(bx((0.2, 0.02, 0.09), (0, -0.115, 0.09), dark, 0.01))
    for k, x in enumerate((-0.06, 0.0, 0.06)): B.append(cyl('b', 0.018, 0.02, (x, -0.128, 0.09), btn[k], 14, rot=(PI / 2, 0, 0)))
    B.append(cyl('dial', 0.03, 0.025, (0.0, -0.13, 0.145), chrome, 18, rot=(PI / 2, 0, 0)))
    for sx in (-1, 1):
        for sy in (-1, 1): B.append(cyl('ft', 0.022, 0.015, (sx * 0.1, sy * 0.1, 0.006), dark, 10))
    join(B, 'Base')
    J = [lathe('jg', [(0.075, 0.19), (0.09, 0.2), (0.12, 0.5), (0.125, 0.52), (0.115, 0.52), (0.11, 0.5), (0.08, 0.21), (0.0, 0.21)], glass, 32)]
    J.append(lathe('col', [(0.0, 0.19), (0.095, 0.19), (0.095, 0.225), (0.0, 0.225)], dark, 24))
    for k in range(4):
        bl = bx((0.09, 0.016, 0.004), (0, 0, 0.24), chrome, 0); rot(bl, rz=k * PI / 4, about=(0, 0, 0.24)); rot(bl, rx=0.25 * (1 if k % 2 else -1), about=(0, 0, 0.24)); J.append(bl)
    hd = [rod((0.118, 0, 0.47), (0.19, 0, 0.45), 0.018, glass), rod((0.19, 0, 0.45), (0.18, 0, 0.27), 0.02, glass), rod((0.18, 0, 0.27), (0.1, 0, 0.25), 0.018, glass)]
    J += hd
    join(J, 'Jug')
    join([lathe('sm', [(0.0, 0.226), (0.084, 0.226), (0.11, 0.44), (0.0, 0.445)], pink, 28)], 'Smoothie')
    L = [lathe('ld', [(0.0, 0.0), (0.127, 0.0), (0.13, 0.03), (0.06, 0.035), (0.055, 0.06), (0.0, 0.065)], lidm, 32)]
    lid = join(L, 'Lid'); lid.location = (0, 0, 0.515); apply(lid); set_origin(lid, (0, 0, 0.515))
    node_empty('CordOut', (0, 0.14, 0.04))
    done('t18_blender')

def toaster():
    reset()
    ch = pmat('ToasterChrome', (0.82, 0.82, 0.86), 0.18, 1.0); blk = mat('ToasterBlack', (0.08, 0.08, 0.09), 0.5); cream = mat('ToasterCream', (0.98, 0.86, 0.9), 0.45)
    crust = mat('ToastCrust', (0.72, 0.45, 0.2), 0.8); crumb = mat('ToastCrumb', (0.96, 0.84, 0.6), 0.8)
    B = [bx((0.34, 0.2, 0.2), (0, 0, 0.11), cream, 0.06)]
    B.append(bx((0.35, 0.21, 0.02), (0, 0, 0.012), ch, 0.008))
    for x in (-0.07, 0.07): B.append(bx((0.03, 0.15, 0.02), (x, 0, 0.212), blk, 0.006))
    B.append(bx((0.025, 0.05, 0.07), (0.18, 0, 0.14), blk, 0.01)); B.append(bx((0.04, 0.06, 0.02), (0.195, 0, 0.18), ch, 0.006))   # lever
    B.append(cyl('dial', 0.022, 0.02, (0.18, 0.0, 0.07), ch, 14, rot=(0, PI / 2, 0)))
    for sx in (-1, 1): B.append(cyl('ft', 0.02, 0.015, (sx * 0.13, 0, 0.0), blk, 10))
    join(B, 'Toaster')
    for nm, x in (('Toast1', -0.07), ('Toast2', 0.07)):
        P = [bx((0.022, 0.13, 0.13), (x, 0, 0.2), crust, 0.02), bx((0.024, 0.11, 0.11), (x, 0, 0.195), crumb, 0.015)]
        o = join(P, nm); set_origin(o, (x, 0, 0.2))
    node_empty('CordOut', (0, 0.11, 0.05))
    done('t18_toaster')

# ================================================================== the doghouse + the seatbelt anchor
def doghouse():
    reset()
    wall = T('DoghouseBlue', HK.plank_tex((0.55, 0.74, 0.9), 31), 0.85); trim = mat('DoghouseTrim', (0.97, 0.96, 0.92), 0.55)
    roofm = T('DoghouseRoof', HK.shingle_tex((0.82, 0.24, 0.22), 33), 0.8); inside = mat('DoghouseInside', (0.12, 0.1, 0.09), 0.95)
    floor_ = T('DoghouseFloor', HK.plank_tex((0.62, 0.48, 0.32), 35), 0.9); bone = mat('BoneWhite', (0.97, 0.94, 0.86), 0.6)
    web = mat('BeltWebbing', (0.25, 0.27, 0.3), 0.8); bkl = pmat('BuckleSteel', (0.7, 0.7, 0.74), 0.3, 0.9); btn = mat('BuckleRed', (0.85, 0.08, 0.06), 0.4)
    bowl = pmat('BowlSteel', (0.75, 0.76, 0.8), 0.25, 0.9); water = amat('BowlWater', (0.5, 0.75, 0.95), 0.7, 0.05)
    W, D, ZE, RISE, t = 1.5, 1.8, 1.2, 0.7, 0.06
    P = [uvp(bx((W + 0.16, D + 0.16, 0.1), (0, 0, 0.05), floor_, 0.01), 1.2)]
    # walls: back, sides, front with an arched door (0.74 x 0.98)
    P.append(uvp(bx((W, t, ZE), (0, D / 2 - t / 2, 0.1 + ZE / 2), wall, 0), 1))
    for sx in (-1, 1): P.append(uvp(bx((t, D, ZE), (sx * (W / 2 - t / 2), 0, 0.1 + ZE / 2), wall, 0), 1))
    dw, dh = 0.74, 0.98; yf = -D / 2 + t / 2
    P.append(uvp(bx(((W - dw) / 2, t, ZE), (-(W + dw) / 4, yf, 0.1 + ZE / 2), wall, 0), 1))
    P.append(uvp(bx(((W - dw) / 2, t, ZE), ((W + dw) / 4, yf, 0.1 + ZE / 2), wall, 0), 1))
    P.append(uvp(bx((dw, t, ZE - dh), (0, yf, 0.1 + dh + (ZE - dh) / 2), wall, 0), 1))
    # gable triangles front + back
    for y0, y1 in ((-D / 2, -D / 2 + t), (D / 2 - t, D / 2)):
        g = prism([(-W / 2, 0.1 + ZE), (W / 2, 0.1 + ZE), (0, 0.1 + ZE + RISE)], y0, y1, wall, 1)
        g.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ g.matrix_world; apply(g); P.append(g)
    # the dark inside (a box inset so the doorway reads deep)
    P.append(bx((W - 2 * t - 0.01, D - 2 * t - 0.01, 0.01), (0, 0, 0.105), inside, 0))
    P.append(bx((W - 2 * t - 0.02, 0.01, ZE - 0.02), (0, D / 2 - t - 0.01, 0.1 + ZE / 2), inside, 0))
    for sx in (-1, 1): P.append(bx((0.01, D - 2 * t - 0.02, ZE - 0.02), (sx * (W / 2 - t - 0.01), 0, 0.1 + ZE / 2), inside, 0))
    # arched door trim + corner trims
    for sx in (-1, 1): P.append(bx((0.07, 0.04, dh), (sx * (dw / 2 + 0.035), -D / 2 - 0.01, 0.1 + dh / 2), trim, 0.01))
    for k in range(9):
        a0, a1 = PI * k / 9, PI * (k + 1) / 9; r = dw / 2 + 0.035
        P.append(rod((r * math.cos(a0), -D / 2 - 0.01, 0.1 + dh - 0.05 + 0.25 * math.sin(a0)), (r * math.cos(a1), -D / 2 - 0.01, 0.1 + dh - 0.05 + 0.25 * math.sin(a1)), 0.035, trim, 6))
    P.append(bx((dw, t + 0.002, 0.25), (0, yf, 0.1 + dh + 0.08), inside, 0))   # the arch top reads as the dark inside
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(bx((0.08, 0.08, ZE), (sx * W / 2, sy * D / 2, 0.1 + ZE / 2), trim, 0.01))
    # the roof: two shingle slabs with an overhang + a ridge board
    o = 0.18; slope = math.atan2(RISE, W / 2); Ls = math.hypot(W / 2, RISE) + o
    for sx in (-1, 1):
        r = uvp(bx((Ls, D + 2 * o, 0.07), (0, 0, 0), roofm, 0.01), 1.5)
        cx = sx * (W / 4 + (o / 2) * math.cos(slope)); cz = 0.1 + ZE + RISE / 2 - (o / 2) * math.sin(slope) + 0.045
        r.matrix_world = Matrix.Translation((cx, 0, cz)) @ Matrix.Rotation(sx * slope, 4, 'Y'); apply(r); P.append(r)
    P.append(bx((0.1, D + 2 * o + 0.02, 0.08), (0, 0, 0.1 + ZE + RISE + 0.07), trim, 0.02))
    # the bone sign over the door (no name: a white bone)
    P.append(bx((0.36, 0.04, 0.09), (0, -D / 2 - 0.03, 0.1 + ZE + 0.25), bone, 0.03))
    for sx in (-1, 1):
        for sz in (-1, 1): P.append(sph(0.05, (sx * 0.19, -D / 2 - 0.03, 0.1 + ZE + 0.25 + sz * 0.035), bone, seg=12, ring=8))
    # THE SEATBELT ANCHOR: a webbing strap bolted to the right door post, the buckle receiver at its end (red release button)
    ax, ay, az = dw / 2 + 0.11, -D / 2 - 0.05, 0.62
    P.append(bx((0.06, 0.012, 0.34), (ax, ay, az + 0.12), web, 0.004))
    P.append(cyl('bolt', 0.02, 0.02, (ax, ay - 0.012, az + 0.26), bkl, 10, rot=(PI / 2, 0, 0)))
    P.append(bx((0.075, 0.045, 0.13), (ax, ay - 0.02, az - 0.06), dark_ := mat('BuckleBlack', (0.08, 0.08, 0.09), 0.5), 0.012))
    P.append(bx((0.05, 0.02, 0.035), (ax, ay - 0.048, az - 0.02), btn, 0.008))
    P.append(bx((0.05, 0.03, 0.01), (ax, ay - 0.02, az - 0.128), bkl, 0.003))
    # a water bowl beside the house
    P.append(lathe('bw', [(0.0, 0.0), (0.15, 0.0), (0.18, 0.08), (0.16, 0.08), (0.13, 0.015), (0.0, 0.015)], bowl, 28)); P[-1].location = (W / 2 + 0.35, -D / 2 + 0.15, 0); apply(P[-1])
    P.append(cyl('wt', 0.145, 0.01, (W / 2 + 0.35, -D / 2 + 0.15, 0.06), water, 24))
    join(P, 'Doghouse')
    node_empty('Buckle', (ax, ay - 0.02, az - 0.13))
    node_empty('DogSpot', (0, -D / 2 - 0.9, 0))
    done('t18_doghouse')

# ================================================================== the trophy case (school hallway)
def r6_statue(loc, pose, cols, M):
    """A tiny frozen R6 figure (0.2 tall) on loc (its feet), in a frozen pose. Returns its objects."""
    x0, y0, z0 = loc; s = 0.06     # 1 stud = s
    skin, torso, legs = M.skin, cols[0], cols[1]
    P = []
    lift = {'oneleg': (0, 0.0), 'jump': (0, 0.0)}
    # legs (2 x 1 x 2 studs each: 1 wide), torso 2 x 1 x 2, arms 1 x 1 x 2, head 1.2 x 1.2 x 1
    def limb(c, size, pivot, rx=0, ry=0, m=None):
        o = bx((size[0] * s, size[1] * s, size[2] * s), (pivot[0], pivot[1], pivot[2] - size[2] * s / 2), m, 0.004)
        rot(o, rx=rx, ry=ry, about=pivot); return o
    hip = z0 + 2 * s
    if pose == 'oneleg':
        P.append(limb(0, (1, 1, 2), (x0 - 0.5 * s, y0, hip), m=legs)); P.append(limb(0, (1, 1, 2), (x0 + 0.5 * s, y0, hip), rx=-1.4, m=legs))
        arms = (1.45, -1.45)
    elif pose == 'sneeze':
        P.append(limb(0, (1, 1, 2), (x0 - 0.5 * s, y0, hip), m=legs)); P.append(limb(0, (1, 1, 2), (x0 + 0.5 * s, y0, hip), m=legs)); arms = (0.4, -2.3)
    elif pose == 'jump':
        P.append(limb(0, (1, 1, 2), (x0 - 0.5 * s, y0, hip), rx=0.6, m=legs)); P.append(limb(0, (1, 1, 2), (x0 + 0.5 * s, y0, hip), rx=-0.5, m=legs)); arms = (2.8, -2.8)
    elif pose == 'run':
        P.append(limb(0, (1, 1, 2), (x0 - 0.5 * s, y0, hip), rx=0.7, m=legs)); P.append(limb(0, (1, 1, 2), (x0 + 0.5 * s, y0, hip), rx=-0.7, m=legs)); arms = ('runA', 'runB')
    else:   # 'salute' / 'tpose-free' wave
        P.append(limb(0, (1, 1, 2), (x0 - 0.5 * s, y0, hip), m=legs)); P.append(limb(0, (1, 1, 2), (x0 + 0.5 * s, y0, hip), m=legs)); arms = (0.0, -2.9)
    P.append(bx((2 * s, s, 2 * s), (x0, y0, hip + s), torso, 0.004))
    sh = hip + 2 * s
    for k, sx in enumerate((-1, 1)):
        a = arms[k]
        if a == 'runA': P.append(limb(0, (1, 1, 2), (x0 + sx * 1.5 * s, y0, sh), rx=-0.8, m=torso))
        elif a == 'runB': P.append(limb(0, (1, 1, 2), (x0 + sx * 1.5 * s, y0, sh), rx=0.8, m=torso))
        else: P.append(limb(0, (1, 1, 2), (x0 + sx * 1.5 * s, y0, sh), ry=a * (-1 if sx < 0 else 1) * (-1), m=torso))
    hd = bx((1.2 * s, 1.2 * s, 1.1 * s), (x0, y0, sh + 0.6 * s), skin, 0.008)
    if pose == 'sneeze': rot(hd, rx=0.45, about=(x0, y0, sh))
    P.append(hd)
    # little black face dots (eyes) on the front
    for sx in (-1, 1): P.append(bx((0.006, 0.003, 0.009), (x0 + sx * 0.012, y0 - 0.6 * s - 0.001, sh + 0.66 * s), M.ink, 0))
    if pose == 'oneleg':
        for o in P: pass
    return P
def trophy(loc, h, M, pose, cols):
    x, y, z = loc; P = []
    P.append(bx((0.16, 0.16, 0.08), (x, y, z + 0.04), M.marble, 0.01)); P.append(bx((0.12, 0.12, 0.04), (x, y, z + 0.1), M.marble, 0.008))
    P.append(bx((0.1, 0.004, 0.035), (x, y - 0.081, z + 0.045), M.brass, 0))
    zb = z + 0.12
    P.append(lathe('tr', [(0.0, zb), (0.05, zb), (0.035, zb + 0.02), (0.014, zb + 0.05), (0.014, zb + h * 0.35), (0.03, zb + h * 0.4), (0.07, zb + h * 0.55), (0.085, zb + h * 0.8), (0.09, zb + h), (0.08, zb + h), (0.0, zb + h * 0.6)], M.gold, 28, loc=(x, y, 0)))
    for sx in (-1, 1):
        pts = [(sx * 0.085, y, zb + h * 0.85), (sx * 0.13, y, zb + h * 0.82), (sx * 0.135, y, zb + h * 0.62), (sx * 0.07, y, zb + h * 0.5)]
        for a, b in zip(pts, pts[1:]): P.append(rod((a[0] + x, a[1], a[2]), (b[0] + x, b[1], b[2]), 0.01, M.gold, 8))
    P.append(cyl('lidd', 0.07, 0.015, (x, y, zb + h + 0.008), M.gold, 24))
    P += r6_statue((x, y, zb + h + 0.016), pose, cols, M)
    return P
def plaque_img(year):
    return text_img(['BEST', 'STATUE', year], W=384, H=448, bg=(26, 26, 30), ink=(240, 200, 90), border=(200, 160, 60))
def trophies():
    reset()
    oak = T('CaseOak', HK.plank_tex((0.62, 0.42, 0.24), 51), 0.6); back = mat('CaseBack', (0.16, 0.24, 0.42), 0.9)
    M = type('M', (), {})()
    M.gold = pmat('TrophyGold', (0.95, 0.72, 0.22), 0.25, 0.9); M.brass = pmat('TrophyBrass', (0.85, 0.66, 0.3), 0.3, 0.8)
    M.marble = mat('TrophyMarble', (0.08, 0.08, 0.1), 0.35); M.skin = mat('StatueGold', (0.98, 0.8, 0.3), 0.3); M.skin.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.85
    M.ink = mat('StatueInk', (0.1, 0.06, 0.02), 0.5)
    W, H, D = 3.6, 2.5, 0.55
    P = [uvp(bx((W, 0.04, H), (0, D / 2 - 0.02, H / 2), back, 0), 1)]
    for sx in (-1, 1): P.append(uvp(bx((0.08, D, H), (sx * (W / 2 - 0.04), 0, H / 2), oak, 0.01), 1.5))
    P.append(uvp(bx((W, D, 0.12), (0, 0, H - 0.06), oak, 0.015), 1.5))
    P.append(uvp(bx((W, D + 0.04, 0.75), (0, -0.02, 0.375), oak, 0.015), 1.5))      # the cabinet base (doors)
    for k in range(4):
        x = -W / 2 + W * (k + 0.5) / 4
        P.append(bx((W / 4 - 0.1, 0.02, 0.6), (x, -D / 2 - 0.04, 0.38), oak, 0.01)); P.append(sph(0.025, (x + (0.35 if k % 2 == 0 else -0.35), -D / 2 - 0.06, 0.45), M.brass, seg=10, ring=6))
    shelves = (0.75, 1.32, 1.86)
    for z in shelves[1:]: P.append(uvp(bx((W - 0.16, D - 0.06, 0.04), (0, 0.0, z), oak, 0.006), 1.5))
    cols = [((0.9, 0.2, 0.2), (0.2, 0.3, 0.7)), ((0.25, 0.6, 0.95), (0.25, 0.25, 0.3)), ((0.98, 0.85, 0.2), (0.3, 0.5, 0.3)), ((0.6, 0.35, 0.8), (0.2, 0.2, 0.35)),
            ((0.35, 0.8, 0.45), (0.45, 0.3, 0.2)), ((0.98, 0.55, 0.2), (0.2, 0.3, 0.6)), ((0.95, 0.5, 0.7), (0.3, 0.3, 0.35)), ((0.4, 0.7, 0.9), (0.6, 0.6, 0.65))]
    cmats = [(mat('StatueTorso%d' % k, a, 0.5), mat('StatueLegs%d' % k, b, 0.5)) for k, (a, b) in enumerate(cols)]
    # statues are GOLD figures on top of the cups (gold skin) but with painted shirts so the poses read
    poses = ['oneleg', 'sneeze', 'jump', 'run', 'wave', 'oneleg', 'run', 'jump', 'sneeze', 'wave', 'oneleg', 'jump']
    k = 0
    for si, z in enumerate(shelves):
        n = 4 if si < 2 else 4
        for j in range(n):
            x = -W / 2 + 0.45 + j * (W - 0.9) / (n - 1)
            h = 0.22 + 0.08 * ((j + si) % 3)
            P += trophy((x, -0.02, z + 0.02), h, M, poses[k % len(poses)], cmats[k % len(cmats)]); k += 1
    case = join(P, 'TrophyCase')
    # engraved front plates on the base doors: "BEST STATUE" (gold on black), readable; four big wall plaques above the case
    pl = []
    for j in range(4):
        x = -W / 2 + W * (j + 0.5) / 4
        im = text_img(['BEST STATUE'], W=512, H=128, bg=(24, 24, 28), ink=(240, 200, 90), border=(200, 160, 60), size=70)
        m = HK.tmat('PlateText%d' % j, im, 0.4)
        q = quad('pl', 0.72, 0.18, (x, -D / 2 - 0.052, 0.56), m); pl.append(q)
    years = ['2019', '2020', '2021', '2022']
    for j in range(4):
        x = -1.35 + j * 0.9
        pl.append(bx((0.62, 0.05, 0.74), (x, D / 2 - 0.06, H + 0.72), oak, 0.02))
        m = HK.tmat('PlaqueText%d' % j, plaque_img(years[j]), 0.35)
        pl.append(quad('pq', 0.5, 0.58, (x, D / 2 - 0.0855, H + 0.72), m))
    ban = HK.tmat('CaseBanner', text_img(['BEST STATUE CHAMPIONS'], W=1024, H=128, bg=(200, 40, 50), ink=(255, 240, 200), size=78), 0.7)
    pl.append(quad('bn', 2.8, 0.3, (0, -D / 2 - 0.012, H + 0.1), ban)); pl.append(bx((2.9, 0.03, 0.36), (0, -D / 2 + 0.008, H + 0.1), oak, 0.01))
    join(pl, 'Plaques')
    done('t18_trophies')

# ================================================================== the school hallway
def hallway():
    reset()
    W, L, H = 7.0, 16.0, 3.8
    fl = T('HallFloor', tiles_tex((0.9, 0.9, 0.86), (0.36, 0.56, 0.78), n=256, cells=4, grout=(0.7, 0.7, 0.68), gw=2, seed=3), 0.35)
    lo = mat('HallWallLow', (0.42, 0.72, 0.72), 0.7); hi = mat('HallWallHigh', (0.98, 0.95, 0.86), 0.8); stripe = mat('HallStripe', (0.96, 0.6, 0.25), 0.6)
    ceil = mat('HallCeiling', (0.96, 0.96, 0.94), 0.9); lamp = emat('HallLightPanel', (1.0, 0.98, 0.92), 2.2)
    lk = pmat('LockerBlue', (0.24, 0.45, 0.85), 0.45, 0.35); lkd = mat('LockerVent', (0.1, 0.16, 0.3), 0.6); hnd = pmat('LockerHandle', (0.8, 0.8, 0.84), 0.3, 0.9)
    door = mat('ClassDoor', (0.86, 0.62, 0.36), 0.6); frame = mat('DoorFrame', (0.32, 0.35, 0.42), 0.5); glass = mat('DoorWindow', (0.75, 0.86, 0.95), 0.1)
    cork = T('HallCork', np.clip(np.ones((128, 128, 3), np.float32) * np.array([0.75, 0.55, 0.35]) * (0.85 + 0.15 * HK.pn(128, 128, 40, 40, 9)[..., None]), 0, 1), 0.9)
    paper = [mat('Paper%d' % k, c, 0.8) for k, c in enumerate(((1, 1, 0.92), (0.98, 0.8, 0.85), (0.8, 0.92, 1.0), (0.85, 0.98, 0.8)))]
    skirting = mat('HallSkirting', (0.2, 0.22, 0.28), 0.6); win = emat('HallWindowLight', (0.85, 0.93, 1.0), 1.5); mull = mat('HallMullion', (0.9, 0.9, 0.92), 0.5)
    P = [uvp(bx((W, L, 0.1), (0, 0, -0.05), fl, 0), 0.5)]
    P.append(bx((W, L, 0.1), (0, 0, H + 0.05), ceil, 0))
    for sx in (-1, 1):
        P.append(bx((0.12, L, 1.3), (sx * (W / 2 + 0.06), 0, 0.65), lo, 0)); P.append(bx((0.12, L, H - 1.3), (sx * (W / 2 + 0.06), 0, 1.3 + (H - 1.3) / 2), hi, 0))
        P.append(bx((0.03, L, 0.12), (sx * (W / 2 - 0.0), 0, 1.3), stripe, 0)); P.append(bx((0.03, L, 0.14), (sx * (W / 2 - 0.0), 0, 0.07), skirting, 0))
    for sy in (-1, 1):
        P.append(bx((W + 0.24, 0.12, 1.3), (0, sy * (L / 2 + 0.06), 0.65), lo, 0)); P.append(bx((W + 0.24, 0.12, H - 1.3), (0, sy * (L / 2 + 0.06), 1.3 + (H - 1.3) / 2), hi, 0))
    # the window wall at the far end (+Y): 3 tall bright windows
    for k in range(3):
        x = -2.2 + k * 2.2
        P.append(bx((1.6, 0.02, 2.0), (x, L / 2 - 0.0, 2.1), win, 0))
        P.append(bx((1.7, 0.08, 0.08), (x, L / 2 - 0.03, 3.12), mull, 0)); P.append(bx((1.7, 0.08, 0.08), (x, L / 2 - 0.03, 1.08), mull, 0))
        for dx in (-0.83, 0, 0.83): P.append(bx((0.07, 0.08, 2.1), (x + dx, L / 2 - 0.03, 2.1), mull, 0))
    # ceiling light panels down the centre
    for y in np.arange(-L / 2 + 1.5, L / 2, 3.0): P.append(bx((1.2, 0.6, 0.03), (0, y, H - 0.02), lamp, 0))
    # LOCKERS along the left wall (-X): 2 tiers, numbered
    lw = 0.62; n = int((L - 2.0) / lw)
    for k in range(n):
        y = -L / 2 + 1.0 + (k + 0.5) * lw; xL = -W / 2 + 0.3
        P.append(bx((0.58, lw - 0.03, 2.1), (xL, y, 1.05 + 0.1), lk, 0.01))
        for j in range(4): P.append(bx((0.01, 0.3, 0.025), (xL + 0.29, y, 1.85 - j * 0.06), lkd, 0))
        P.append(bx((0.03, 0.05, 0.16), (xL + 0.3, y + 0.18, 1.2), hnd, 0.008))
        P.append(bx((0.01, 0.12, 0.08), (xL + 0.292, y, 2.05), hnd, 0.004))
    P.append(bx((0.6, L - 2.0, 0.1), (-W / 2 + 0.3, 0, 0.05), skirting, 0))
    # classroom doors on the right wall (+X) at y -5.5, 0.0 (the trophy case goes between) and 5.5
    for y in (-6.0, 6.0):
        xr = W / 2 - 0.02
        P.append(bx((0.08, 1.4, 2.6), (xr, y, 1.3), frame, 0.01)); P.append(bx((0.06, 1.2, 2.45), (xr - 0.03, y, 1.25), door, 0.01))
        P.append(bx((0.05, 0.4, 0.7), (xr - 0.06, y - 0.25, 1.75), glass, 0.005)); P.append(sph(0.05, (xr - 0.1, y + 0.45, 1.15), hnd, seg=10, ring=6))
    # bulletin board on the right wall near the camera end + papers
    P.append(bx((0.06, 2.2, 1.2), (W / 2 - 0.03, -3.0, 1.95), frame, 0.01)); P.append(bx((0.03, 2.05, 1.06), (W / 2 - 0.06, -3.0, 1.95), cork, 0))
    rng = np.random.default_rng(4)
    for k in range(7):
        P.append(bx((0.01, 0.32 + 0.1 * rng.random(), 0.4), (W / 2 - 0.08, -3.8 + k * 0.27, 1.75 + 0.35 * rng.random()), paper[k % 4], 0))
    # a water fountain on the left wall at the far end
    P.append(bx((0.5, 0.6, 0.35), (-W / 2 + 0.25, L / 2 - 0.8, 0.95), hnd, 0.04))
    join(P, 'Hallway')
    done('t18_hallway')

# ================================================================== the bathroom (Dad mid-shave)
def bathroom():
    reset()
    W, D, H = 4.0, 3.4, 3.5
    wt = T('BathWallTile', tiles_tex((0.66, 0.88, 0.88), (0.66, 0.88, 0.88), n=256, cells=8, grout=(0.95, 0.95, 0.93), gw=3, checker=False, seed=5), 0.3)
    paint = mat('BathPaint', (0.99, 0.94, 0.86), 0.85); fl = T('BathFloor', tiles_tex((0.96, 0.96, 0.94), (0.92, 0.62, 0.66), n=256, cells=4, grout=(0.75, 0.75, 0.73), gw=2, seed=6), 0.35)
    ceil = mat('BathCeiling', (0.98, 0.98, 0.96), 0.9); trim = mat('BathTrim', (0.98, 0.98, 0.98), 0.4)
    cab = mat('VanityWhite', (0.97, 0.97, 0.95), 0.4); drawer = mat('VanityDrawer', (0.98, 0.72, 0.78), 0.45); top = mat('VanityTop', (0.86, 0.88, 0.9), 0.25)
    porc = mat('Porcelain', (0.98, 0.98, 0.98), 0.15); chrome = pmat('BathChrome', (0.85, 0.85, 0.9), 0.15, 1.0)
    silver = pmat('MirrorSilver', (0.8, 0.85, 0.9), 0.08, 0.9); silver.use_backface_culling = True
    film = amat('MirrorFilm', (0.85, 0.92, 1.0), 0.06, 0.05, cull=True)
    frame = mat('MirrorFrame', (0.98, 0.98, 0.98), 0.4); bulb = emat('MirrorBulb', (1.0, 0.96, 0.85), 3.0)
    towel = mat('TowelPink', (0.98, 0.6, 0.7), 0.95); curtain_m = T('ShowerCurtain', np.clip(KFstripes(128, (0.55, 0.82, 0.98), (1.0, 1.0, 1.0), 6), 0, 1), 0.8)
    doorm = mat('BathDoor', (0.98, 0.96, 0.9), 0.5); knob = pmat('BathKnob', (0.85, 0.7, 0.3), 0.3, 0.9); mat_ = mat('BathMat', (0.4, 0.75, 0.6), 0.95)
    picm = HK.tmat('BathPicture', np.clip(KFstripes(64, (0.98, 0.8, 0.4), (0.5, 0.8, 0.95), 2), 0, 1), 0.7)
    cup = mat('ToothCup', (0.4, 0.7, 0.95), 0.4); brushA = mat('BrushA', (0.95, 0.3, 0.35), 0.4); brushB = mat('BrushB', (0.3, 0.8, 0.4), 0.4)
    foam = mat('FoamCan', (0.25, 0.45, 0.85), 0.35); foamT = mat('FoamWhite', (0.98, 0.98, 0.98), 0.6)
    P = [uvp(bx((W, D, 0.1), (0, 0, -0.05), fl, 0), 0.8)]
    P.append(bx((W, D, 0.1), (0, 0, H + 0.05), ceil, 0))
    TH = 1.45  # tile height
    def wallY(y, sgn, hole=None):
        """a wall at y (room face toward -sgn*Y...), tiles to TH then paint; hole = (x0, x1, z0, z1) cut out."""
        parts = []
        def slab(x0, x1, z0, z1):
            if x1 - x0 < 1e-3 or z1 - z0 < 1e-3: return
            for (a, b, m) in ((z0, min(z1, TH), wt), (max(z0, TH), z1, paint)):
                if b - a > 1e-3: parts.append(uvp(bx((x1 - x0, 0.12, b - a), ((x0 + x1) / 2, y + sgn * 0.06, (a + b) / 2), m, 0), 2.2))
        if hole:
            x0, x1, z0, z1 = hole
            slab(-W / 2 - 0.12, x0, 0, H); slab(x1, W / 2 + 0.12, 0, H); slab(x0, x1, 0, z0); slab(x0, x1, z1, H)
        else: slab(-W / 2 - 0.12, W / 2 + 0.12, 0, H)
        return parts
    MX0, MX1, MZ0, MZ1 = -0.8, 0.8, 1.36, 3.24       # the mirror opening (centred over the basin)
    P += wallY(D / 2, 1, (MX0, MX1, MZ0, MZ1))      # back wall (+Y) with the mirror opening
    P += wallY(-D / 2, -1)                           # front wall (-Y): the door
    for sx in (-1, 1):
        for (a, b, m) in ((0, TH, wt), (TH, H, paint)): P.append(uvp(bx((0.12, D, b - a), (sx * (W / 2 + 0.06), 0, (a + b) / 2), m, 0), 2.2))
    # tile cap trims
    for sx in (-1, 1): P.append(bx((0.03, D, 0.05), (sx * W / 2, 0, TH), trim, 0.005))
    P.append(bx((W, 0.03, 0.05), (0, -D / 2, TH), trim, 0.005))
    P.append(bx((MX0 + W / 2, 0.03, 0.05), ((-W / 2 + MX0) / 2, D / 2, TH), trim, 0.005)); P.append(bx((W / 2 - MX1, 0.03, 0.05), ((W / 2 + MX1) / 2, D / 2, TH), trim, 0.005))
    # THE MIRROR: frame around the opening, the silver (room side, back-culled) + the faint film (outside face)
    fw = 0.08
    P.append(bx((MX1 - MX0 + 2 * fw, 0.06, fw), (0, D / 2 - 0.03, MZ0 - fw / 2), frame, 0.015)); P.append(bx((MX1 - MX0 + 2 * fw, 0.06, fw), (0, D / 2 - 0.03, MZ1 + fw / 2), frame, 0.015))
    for x in (MX0 - fw / 2, MX1 + fw / 2): P.append(bx((fw, 0.06, MZ1 - MZ0), (x, D / 2 - 0.03, (MZ0 + MZ1) / 2), frame, 0.015))
    ms = quad('mirror', MX1 - MX0, MZ1 - MZ0, (0, D / 2 + 0.005, (MZ0 + MZ1) / 2), silver)     # faces -Y (the room)
    mf = quad('film', MX1 - MX0, MZ1 - MZ0, (0, D / 2 + 0.01, (MZ0 + MZ1) / 2), film); mf.rotation_euler = (0, 0, PI); mf.location = (0, D + 0.02, 0); apply(mf)   # flipped: faces +Y
    # the light bar over the mirror + 4 bulbs
    P.append(bx((1.6, 0.1, 0.08), (0, D / 2 - 0.06, MZ1 + 0.15), chrome, 0.02))
    for k in range(5): P.append(sph(0.055, (-0.64 + k * 0.32, D / 2 - 0.14, MZ1 + 0.15), bulb, seg=12, ring=8))
    # the VANITY under the mirror: cabinet + 2 pink drawers + 2 doors, a stone top, an oval basin, chrome faucet
    VW, VD, VH = 1.5, 0.62, 1.2; vy = D / 2 - VD / 2
    P.append(bx((VW, VD, VH - 0.06), (0, vy, (VH - 0.06) / 2), cab, 0.02))
    for x in (-0.37, 0.37):
        P.append(bx((0.68, 0.02, 0.26), (x, vy - VD / 2 - 0.005, VH - 0.25), drawer, 0.01)); P.append(bx((0.18, 0.03, 0.03), (x, vy - VD / 2 - 0.025, VH - 0.25), chrome, 0.008))
        P.append(bx((0.68, 0.02, 0.56), (x, vy - VD / 2 - 0.005, 0.38), cab, 0.01)); P.append(sph(0.025, (x + (0.25 if x < 0 else -0.25), vy - VD / 2 - 0.025, 0.55), chrome, seg=10, ring=6))
    P.append(bx((VW + 0.06, VD + 0.04, 0.06), (0, vy - 0.02, VH - 0.03), top, 0.01))
    P.append(lathe('basin', [(0.0, VH - 0.16), (0.2, VH - 0.15), (0.3, VH - 0.06), (0.33, VH + 0.005), (0.3, VH + 0.005)], porc, 32)); P[-1].scale = (1.0, 0.7, 1.0); P[-1].location = (0, vy - 0.03, 0); apply(P[-1])
    P.append(cyl('fb', 0.035, 0.12, (0, vy + 0.22, VH + 0.06), chrome, 16)); P.append(rod((0, vy + 0.22, VH + 0.12), (0, vy + 0.06, VH + 0.12), 0.022, chrome, 12))
    for sx in (-1, 1): P.append(cyl('tap', 0.03, 0.06, (sx * 0.16, vy + 0.22, VH + 0.03), chrome, 12)); P.append(bx((0.09, 0.02, 0.02), (sx * 0.16, vy + 0.22, VH + 0.07), chrome, 0.005))
    # toothbrush cup + brushes, the shaving foam can, a soap
    P.append(lathe('cup', [(0.0, 0.0), (0.04, 0.0), (0.045, 0.11), (0.04, 0.11), (0.035, 0.01), (0.0, 0.01)], cup, 20)); P[-1].location = (-0.55, vy + 0.1, VH); apply(P[-1])
    for k, m in enumerate((brushA, brushB)): P.append(rod((-0.55 + (k - 0.5) * 0.03, vy + 0.1, VH + 0.02), (-0.55 + (k - 0.5) * 0.06, vy + 0.1 + (k - 0.5) * 0.03, VH + 0.22), 0.008, m, 6))
    P.append(cyl('can', 0.04, 0.2, (0.55, vy + 0.05, VH + 0.1), foam, 18)); P.append(cyl('canT', 0.03, 0.04, (0.55, vy + 0.05, VH + 0.22), foamT, 14))
    P.append(sph(0.05, (0.62, vy + 0.05, VH + 0.27), foamT, scale=(1.3, 1.0, 0.6), seg=12, ring=8))   # a dollop of foam on the can
    P.append(bx((0.12, 0.07, 0.04), (0.35, vy + 0.15, VH + 0.02), drawer, 0.02))
    # bathtub on the right wall (+X) with a curtain on a rod
    TW, TL = 0.85, 2.2; tx = W / 2 - TW / 2
    P.append(bx((TW, TL, 0.62), (tx, -D / 2 + TL / 2 + 0.05, 0.31), porc, 0.06)); P.append(bx((TW - 0.16, TL - 0.16, 0.05), (tx, -D / 2 + TL / 2 + 0.05, 0.6), mat('TubInside', (0.86, 0.9, 0.95), 0.2), 0.02))
    P.append(rod((tx - TW / 2 - 0.02, -D / 2 + 0.05, 2.75), (tx - TW / 2 - 0.02, -D / 2 + TL + 0.05, 2.75), 0.015, chrome))
    # the curtain: a wavy sheet pulled half open (toward the back wall)
    me = bpy.data.meshes.new('cur'); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); nu = 24
    y0c, y1c = -D / 2 + 1.05, -D / 2 + TL + 0.05; x_c = tx - TW / 2 - 0.02
    V = [[bm.verts.new((x_c + 0.06 * math.sin(i * 1.3), y0c + (y1c - y0c) * i / nu, z)) for z in (0.55, 2.73)] for i in range(nu + 1)]
    for i in range(nu):
        f = bm.faces.new((V[i][0], V[i + 1][0], V[i + 1][1], V[i][1]))
        for l, (a, b) in zip(f.loops, ((i / nu, 0), ((i + 1) / nu, 0), ((i + 1) / nu, 1), (i / nu, 1))): l[uv].uv = (a * 3, b)
    bm.to_mesh(me); bm.free(); cu = bpy.data.objects.new('curtain', me); bpy.context.collection.objects.link(cu); cu.data.materials.append(curtain_m); P.append(cu)
    curtain_m.use_backface_culling = False
    # towel bar + towel on the left wall (-X)
    P.append(rod((-W / 2 + 0.06, -0.5, 1.75), (-W / 2 + 0.06, 0.4, 1.75), 0.014, chrome))
    P.append(bx((0.06, 0.8, 0.9), (-W / 2 + 0.07, -0.05, 1.3), towel, 0.025)); P.append(bx((0.09, 0.82, 0.05), (-W / 2 + 0.09, -0.05, 0.92), mat('TowelStripe', (1, 1, 1), 0.9), 0.01))
    # a small frosted window high on the left wall
    P.append(bx((0.04, 0.8, 0.6), (-W / 2 + 0.01, 0.9, 2.6), emat('BathWindow', (0.9, 0.95, 1.0), 1.4), 0.01))
    for z in (2.3, 2.9): P.append(bx((0.06, 0.88, 0.05), (-W / 2 + 0.03, 0.9, z), trim, 0.01))
    # the front wall (-Y): the door + a framed picture + a robe hook; the bath mat on the floor
    P.append(bx((1.1, 0.06, 2.9), (-1.0, -D / 2 + 0.03, 1.45), doorm, 0.01)); P.append(bx((1.24, 0.07, 0.06), (-1.0, -D / 2 + 0.035, 2.93), trim, 0.01))
    for x in (-1.58, -0.42): P.append(bx((0.06, 0.07, 2.96), (x, -D / 2 + 0.035, 1.48), trim, 0.01))
    P.append(sph(0.04, (-0.6, -D / 2 + 0.08, 1.1), knob, seg=10, ring=6))
    P.append(bx((0.6, 0.04, 0.46), (0.55, -D / 2 + 0.02, 2.15), frame, 0.01)); P.append(quad('pic', 0.5, 0.36, (0.55, -D / 2 + 0.045, 2.15), picm)); P[-1].rotation_euler = (0, 0, PI); P[-1].location = (1.1, -D + 0.09, 0); apply(P[-1])
    P.append(bx((1.0, 0.65, 0.02), (0, 0.55, 0.01), mat_, 0.02))
    join(P, 'Bathroom')
    join([ms], 'Mirror'); join([mf], 'MirrorFilmNode')
    node_empty('DadSpot', (0, D / 2 - VD - 0.3, 0)); node_empty('MirrorCam', (0, D / 2 + 1.0, 2.42))
    done('t18_bathroom')

def razor():
    reset()
    h = mat('RazorHandle', (0.25, 0.5, 0.9), 0.4); g = mat('RazorGrip', (0.15, 0.15, 0.18), 0.7); c = pmat('RazorChrome', (0.85, 0.85, 0.9), 0.2, 1.0); s = mat('RazorStrip', (0.5, 0.85, 0.95), 0.4)
    P = [rod((0, 0, -0.09), (0, 0.0, 0.08), 0.012, h, 10), rod((0, 0, -0.03), (0, 0, 0.03), 0.014, g, 10)]
    P.append(bx((0.11, 0.03, 0.035), (0, -0.01, 0.1), c, 0.008)); P.append(bx((0.1, 0.012, 0.012), (0, -0.027, 0.112), s, 0.003))
    join(P, 'Razor')
    done('t18_razor')

# ================================================================== the backyard swing set (review 1: replaces #14's rusty prop)
#   t18_swing     a pastel wooden A-frame swing set for the corner yard: two splayed leg pairs (white), a mint top beam with
#                 capped ends + hanger brackets, two swings (red / yellow moulded seats on steel chains of real links), ground
#                 anchor plates. 3.6 wide (X) x 2.3 deep (Y), beam 2.75 high. Origin = the ground centre under the beam.
def swing():
    reset()
    wood = T('SwingWhite', HK.plank_tex((0.96, 0.95, 0.92), 61), 0.7); beamM = T('SwingMint', HK.plank_tex((0.62, 0.86, 0.76), 63), 0.65)
    steel = pmat('SwingSteel', (0.78, 0.8, 0.84), 0.3, 1.0); red = mat('SwingRed', (0.9, 0.22, 0.24), 0.45); yel = mat('SwingYellow', (0.98, 0.8, 0.2), 0.45)
    dark = mat('SwingAnchor', (0.25, 0.27, 0.3), 0.6)
    L, H, D = 3.6, 2.75, 1.15
    P = []
    for sx in (-1, 1):
        x = sx * (L / 2 - 0.15)
        for sy in (-1, 1): P.append(rod((x, sy * D, 0.0), (x, 0, H), 0.07, wood, 10)); P.append(bx((0.3, 0.3, 0.03), (x, sy * D, 0.015), dark, 0.01))
        P.append(rod((x, -D * 0.55, H * 0.45), (x, D * 0.55, H * 0.45), 0.045, wood, 8))        # the cross brace
        P.append(bx((0.18, 0.24, 0.24), (x, 0, H - 0.02), wood, 0.03))                           # the leg joint block
    P.append(bx((L + 0.2, 0.18, 0.2), (0, 0, H + 0.08), beamM, 0.03))
    for sx in (-1, 1): P.append(bx((0.06, 0.22, 0.24), (sx * (L / 2 + 0.12), 0, H + 0.08), wood, 0.02))
    links = []
    for k, (xc, seatM) in enumerate(((-0.75, red), (0.75, yel))):
        zs = 0.62
        for sx in (-1, 1):
            xh = xc + sx * 0.28
            P.append(bx((0.06, 0.1, 0.06), (xh, 0, H - 0.05), steel, 0.01))                          # the hanger bracket
            n = 22; z0, z1 = H - 0.08, zs + 0.04
            for j in range(n):
                z = z0 - (j + 0.5) * (z0 - z1) / n
                bpy.ops.mesh.primitive_torus_add(major_radius=0.026, minor_radius=0.007, major_segments=10, minor_segments=5, location=(xh, 0, z))
                o = bpy.context.object; o.scale = (1, 1, 1.7); o.rotation_euler = (0, 0, 0) if j % 2 else (0, 0, 1.5708)
                o.rotation_euler[0] = 1.5708; apply(o); o.data.materials.append(steel); links.append(o)
        seat = bx((0.72, 0.3, 0.06), (xc, 0, zs), seatM, 0.025)
        P.append(seat); P.append(bx((0.7, 0.04, 0.05), (xc, -0.14, zs + 0.035), seatM, 0.015)); P.append(bx((0.7, 0.04, 0.05), (xc, 0.14, zs + 0.035), seatM, 0.015))
    join(P + links, 'SwingSet')
    done('t18_swing')

if __name__ == '__main__':
    ALL = ['wagon', 'balloon', 'bee', 'pigeon', 'grocery', 'orange', 'cap', 'blender', 'toaster', 'doghouse', 'trophies', 'hallway', 'bathroom', 'razor', 'swing']
    FN = {'blender': blender_}
    for k in (sys.argv[1:] or ALL): (FN.get(k) or globals()[k])()
