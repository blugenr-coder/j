# s7 "The Claw": the cow + hand props + Kyle's things.
#   cw_cow.glb          Holstein, body 2.8 long, head top 2.2; FACES three -Z (Blender +Y; act1's fallback frame), origin at the
#                       feet. Pivots Head (neck), Jaw, Leg_FL/FR/BL/BR (hips), Tail; ClawGrab empty on the back.
#   cw_butter_tub.glb   0.38 wide, 0.2 tall, BUTTER label; Full (swirled mound) / Empty (scraped smears) groups, Lid, Grip.
#   cw_spatula.glb      0.4 long, origin = the grip at the handle top, blade down (three -Y) with butter; Grip node.
#   cw_bike_helmet.glb  orange kid's helmet in Daniel's HEAD-MESH-local studs (origin 0.144 above the head centre, act1's
#                       frame): shell, vents, visor at the front (three -Z), side straps clear of the glasses.
#   cw_pizza_slice.glb  0.3 long pepperoni slice, Grip at the crust, Bite at the tip.
#   cw_quarter.glb      a 0.06 coin, ridged edge, generic relief (no eagle).
#   cw_backpack.glb     Kyle's red-and-black backpack in TORSO-local studs (parent to ch.P.Torso), back = three +Z;
#                       GrabLoop empty at the top loop, straps over the shoulders.
#   cw_hotdogs.glb      HotDog group (0.32 long, ketchup / mustard zigzags) + a leaning tower of 12 paper plates (0.7 tall)
#                       + two squeeze bottles, origin on the table top.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *

def panel(name, w, h, m, loc, rz=0.0):
    o = decal(name, [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], m, (0, 0, 0))
    o.rotation_euler = (0, 0, rz); o.location = loc; return o

# ===================================================================================================================== cow
def hide_arr(S=512):
    rng = np.random.default_rng(7)
    n = fbm(S, 71, (3, 6, 12)); m = (n > 0.58).astype(np.float32)
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32) / 255
    fur = 0.92 + 0.1 * fbm(S, 72, (32, 64, 128))
    white = np.array([0.95, 0.94, 0.9]); black = np.array([0.08, 0.075, 0.07])
    a = (white[None, None] * (1 - m[..., None]) + black[None, None] * m[..., None]) * fur[..., None]
    return np.clip(a, 0, 1)

def cow_face_arr():
    S = 512; img = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for cx in (150, 362):
        d.ellipse((cx - 78, 150, cx + 78, 330), fill=(255, 255, 255, 255), outline=(20, 20, 20, 255), width=8)
        d.ellipse((cx - 44 + (8 if cx < 256 else -8), 200, cx + 44 + (8 if cx < 256 else -8), 310), fill=(24, 20, 18, 255))
        d.ellipse((cx - 22, 214, cx + 2, 240), fill=(255, 255, 255, 255))
        d.arc((cx - 80, 100, cx + 80, 170), 200, 340, fill=(30, 26, 24, 255), width=9)        # brows
    return np.asarray(img).astype(np.float32) / 255

def build_cow():
    reset(); seed(100)
    hide = tmat('CowHide', hide_arr, key='cw_cow_hide', rough=0.85)
    pink = pmat('CowPink', (0.92, 0.62, 0.64), 0.6)
    hoof = pmat('Hoof', (0.12, 0.1, 0.09), 0.6)
    horn = pmat('Horn', (0.92, 0.86, 0.72), 0.5)
    tag = pmat('EarTag', (0.98, 0.8, 0.1), 0.5)
    collar = pmat('Collar', (0.62, 0.12, 0.12), 0.6)
    face = tmat('CowEyes', cow_face_arr, key='cw_cow_eyes', rough=0.4, alpha='MASK')
    nos = pmat('Nostril', (0.35, 0.15, 0.17), 0.6)
    # body: a soft box (Blender +Y = the head end)
    body = box('Body', (1.2, 2.6, 1.15), (0, 0, 1.38), hide, 0.28, 4); uvbox(body, 1 / 1.4); noisy(body, 0.02, 3, 2.0)
    udder = blob('Udder', 0.2, (0, -0.6, 0.78), pink, (1.0, 1.1, 0.7), 12, 8)
    teats = [rod('Teat', (x, y, 0.72), (x, y, 0.6), 0.03, pink, 6) for x in (-0.08, 0.08) for y in (-0.68, -0.52)]
    joinp('BodyMesh', [body, udder] + teats)
    legs = {}
    for nm, (x, y) in {'FL': (-0.38, 0.95), 'FR': (0.38, 0.95), 'BL': (-0.38, -0.95), 'BR': (0.38, -0.95)}.items():
        lg = box('Leg' + nm, (0.3, 0.32, 0.92), (x, y, 0.5), hide, 0.08, 2); uvbox(lg, 1 / 1.4)
        hf = box('Hoof' + nm, (0.32, 0.34, 0.14), (x, y + 0.01, 0.07), hoof, 0.03, 2)
        m = joinp('LegMesh' + nm, [lg, hf]); legs[nm] = group('Leg_' + nm, [m], (x, y, 0.95))
    # tail
    tl = [rod('TailRod', (0, -1.3, 1.8), (0, -1.42, 0.95), 0.035, hide, 6), blob('TailTuft', 0.09, (0, -1.43, 0.9), pmat('Tuft', (0.1, 0.09, 0.08), 0.9), (0.8, 0.8, 1.6), 8, 6)]
    group('Tail', [joinp('TailMesh', tl)], (0, -1.3, 1.85))
    # head (neck pivot at the front-top of the body)
    hp = (0, 1.25, 1.75)
    hd = box('Skull', (0.78, 0.72, 0.78), (0, 1.55, 1.92), hide, 0.16, 3); uvbox(hd, 1 / 1.4)
    muz = box('Muzzle', (0.66, 0.36, 0.34), (0, 1.95, 1.7), pink, 0.1, 3)
    nostrils = [blob('Nos', 0.04, (s * 0.14, 2.13, 1.74), nos, (1, 0.5, 0.8), 8, 6) for s in (-1, 1)]
    eyes = panel('Eyes', 0.72, 0.72, face, (0, 1.95, 1.98)); eyes.rotation_euler = (0, 0, PI)   # decal faces -Y: turn to face +Y
    eyes.location = (0, 1.942, 2.0)
    horns = [H for s in (-1, 1) for H in [rod('Horn', (s * 0.3, 1.5, 2.28), (s * 0.45, 1.5, 2.48), 0.05, horn, 8)]]
    ears = []
    for s in (-1, 1):
        e = box('Ear', (0.34, 0.1, 0.16), (s * 0.55, 1.45, 2.12), hide, 0.04, 2); e.rotation_euler = (0, s * 0.3, 0); ears.append(e)
        ears.append(box('Tag', (0.06, 0.04, 0.1), (s * 0.66, 1.42, 2.05), tag, 0.01, 1))
    head = joinp('HeadMesh', [hd, muz, eyes] + nostrils + horns + ears)
    hg = group('Head', [head], hp)
    jaw = box('JawMesh', (0.56, 0.4, 0.14), (0, 1.88, 1.48), pink, 0.06, 2)
    group('Jaw', [jaw], (0, 1.65, 1.55), hg)
    col = torus('CollarMesh', 0.46, 0.05, (0, 1.3, 1.62), collar, (math.radians(70), 0, 0), 24, 6)
    group('Collar', [col], (0, 1.3, 1.62), hg)
    add_empty('ClawGrab', (0, 0, 1.98))
    finish('cw_cow')

# ===================================================================================================================== butter tub
def tub_label_arr():
    W, Hh = 512, 128; img = Image.new('RGB', (W, Hh), (255, 214, 74)); d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, 14), fill=(200, 40, 44)); d.rectangle((0, Hh - 14, W, Hh), fill=(200, 40, 44))
    for x0 in (0, W // 2): kf.draw_center(d, 'BUTTER', FONT_BLACK, x0 + W // 4, Hh // 2, W // 2 - 40, 70, (200, 40, 44))
    return np.asarray(img).astype(np.float32) / 255

def build_tub():
    reset(); seed(110)
    lab = tmat('TubLabel', tub_label_arr, key='cw_tub_label', rough=0.45)
    plastic = pmat('TubPlastic', (0.96, 0.95, 0.9), 0.35)
    butter = pmat('Butter', (1.0, 0.86, 0.45), 0.22)
    wall = lathe_uv('TubWall', [(0.16, 0.0), (0.165, 0.01), (0.19, 0.19), (0.2, 0.2), (0.19, 0.205), (0.185, 0.2)], lab, 32, su=1.0, sv=1 / 0.21)
    # UV: label wraps once round the side
    base = cyl('TubBase', 0.16, 0.01, (0, 0, 0.005), plastic, 32)
    group('Tub', [joinp('TubMesh', [wall, base])])
    full = [lathe('Mound', [(0.185, 0.17), (0.18, 0.2), (0.14, 0.24), (0.08, 0.265), (0.0, 0.272)], butter, 28)]
    for k in range(3): full.append(torus('Swirl', 0.05 + k * 0.04, 0.012, (0, 0, 0.255 - k * 0.012), butter, (0, 0, 0), 24, 6))
    group('Full', [joinp('FullMesh', full)])
    emp = []
    for k in range(5):
        a = k * 1.3; s = box('Smear', (0.07, 0.012, 0.09), (0, 0, 0), butter, 0.005, 1)
        s.rotation_euler = (0.2, 0, a + PI / 2); s.location = (math.cos(a) * 0.17, math.sin(a) * 0.17, 0.1 + 0.03 * (k % 2)); emp.append(s)
    emp.append(cyl('Bottom', 0.12, 0.006, (0.01, 0, 0.014), butter, 20))
    group('Empty', [joinp('EmptyMesh', emp)])
    lid = lathe('LidMesh', [(0.0, 0.0), (0.2, 0.0), (0.205, 0.02), (0.2, 0.03), (0.0, 0.035)], plastic, 32)
    lg = group('Lid', [lid], (0, 0, 0)); lg.location = (0.42, 0.0, 0.0)          # lid set aside on the table
    add_empty('Grip', (0.2, 0, 0.12))
    finish('cw_butter_tub')

def build_spatula():
    reset(); seed(120)
    wood = woodm('SpatWood', (0.6, 0.4, 0.22), 121)
    steel = metal('Chrome', (0.82, 0.83, 0.85), 0.25, 1.0)
    butter = pmat('Butter', (1.0, 0.86, 0.45), 0.15)
    P = [box('Handle', (0.045, 0.03, 0.24), (0, 0, -0.12), wood, 0.012, 2), box('Ferrule', (0.05, 0.035, 0.03), (0, 0, -0.245), steel, 0.005, 1),
         box('Neck', (0.03, 0.008, 0.04), (0, 0, -0.275), steel, 0, 1), box('Blade', (0.13, 0.006, 0.12), (0, 0, -0.35), steel, 0.004, 1)]
    P.append(blob('ButterOn', 1.0, (0.01, -0.01, -0.37), butter, (0.05, 0.012, 0.035), 10, 6))
    joinp('Spatula', P); add_empty('Grip', (0, 0, 0))
    finish('cw_spatula')

def build_helmet():
    reset(); seed(130)
    shell = pmat('HelmetShell', (0.95, 0.42, 0.08), 0.28)
    dark = pmat('HelmetDark', (0.1, 0.1, 0.11), 0.5)
    stk = pmat('Sticker', (0.2, 0.75, 0.9), 0.4)
    # frame: head-mesh-local studs, origin 0.144 above the head centre; hair reaches ~+0.95 above the origin, x +-0.86
    C, R = (0, -0.06, 0.2), (0.97, 1.0, 0.92)
    def f(u, v):
        th = v * PI * 0.5; ph = u * 2 * PI
        return (C[0] + R[0] * math.sin(th) * math.cos(ph), C[1] + R[1] * math.sin(th) * math.sin(ph), C[2] + R[2] * math.cos(th))
    o = grid('Shell', 40, 12, f, shell, closed_u=True)
    md = o.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.08
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='so')
    P = [o]
    for k in range(4):     # vents (dark slots along the top, front to back)
        s = box('Vent', (0.1, 0.9, 0.06), ((k - 1.5) * 0.26, 0.0, C[2] + R[2] * 0.985), dark, 0.02, 1); s.rotation_euler = (0, (k - 1.5) * 0.25, 0); P.append(s)
    P.append(torus('Rim', 0.99, 0.04, (0, -0.06, 0.21), dark, (0, 0, 0), 40, 6))
    vis = box('Visor', (1.0, 0.3, 0.05), (0, 1.02, 0.3), dark, 0.02, 1); vis.rotation_euler = (math.radians(18), 0, 0); P.append(vis)
    for s in (-1, 1):   # straps down the sides, behind the glasses (y < 0.25), to the chin
        P.append(box('Strap', (0.04, 0.06, 1.25), (s * 0.66, -0.05, -0.42), dark, 0, 1))
        P.append(box('Buckle', (0.1, 0.1, 0.08), (s * 0.4, 0.42, -1.05), dark, 0.01, 1))
    P.append(box('ChinStrap', (0.75, 0.05, 0.04), (0, 0.45, -1.07), dark, 0, 1))
    P.append(panel('Bolt', 0.3, 0.16, stk, (0.62, -0.5, 0.75), -PI * 0.7))
    joinp('Helmet', P)
    finish('cw_bike_helmet')

def build_slice():
    reset(); seed(140)
    crust = pmat('Crust', (0.82, 0.58, 0.3), 0.7); cheese = pmat('Cheese', (1.0, 0.8, 0.3), 0.35); pep = pmat('Pepperoni', (0.72, 0.16, 0.12), 0.5)
    tri = prism('Slice', [(-0.15, 0), (0.15, 0), (0.0, 0.3)], 0.025, cheese)
    tri.rotation_euler = (-PI / 2, 0, 0); tri.location = (0, 0, 0.025)
    P = [tri, rod('CrustRoll', (-0.16, 0.0, 0.03), (0.16, 0.0, 0.03), 0.025, crust, 10)]
    for (x, y) in ((-0.06, 0.06), (0.06, 0.07), (0.0, 0.15), (-0.02, 0.22)): P.append(cyl('Pep', 0.028, 0.012, (x, y, 0.038), pep, 12))
    P.append(blob('Drip', 0.02, (0.0, 0.31, 0.01), cheese, (1, 1, 2.2), 8, 6))
    joinp('PizzaSlice', P); add_empty('Grip', (0, 0.0, 0.03)); add_empty('Bite', (0, 0.28, 0.03))
    finish('cw_pizza_slice')

def build_quarter():
    reset(); seed(150)
    silver = metal('CoinSilver', (0.8, 0.8, 0.82), 0.3, 1.0)
    P = [cyl('Coin', 0.03, 0.005, (0, 0, 0.0025), silver, 48)]
    for k in range(36):
        a = k * 2 * PI / 36; P.append(box('Ridge', (0.002, 0.003, 0.005), (math.cos(a) * 0.0302, math.sin(a) * 0.0302, 0.0025), silver, 0, 1))
    P.append(torus('Relief', 0.016, 0.0015, (0, 0, 0.005), silver, (0, 0, 0), 24, 4))
    P.append(cyl('Boss', 0.008, 0.002, (0, 0, 0.005), silver, 16))
    joinp('Quarter', P)
    finish('cw_quarter')

def build_backpack():
    reset(); seed(160)
    red = tmat('PackRed', lambda: fabric_arr((0.7, 0.12, 0.12), 161, 256, 80, 0.12), key='cw_pack_red', rough=0.8)
    blk = tmat('PackBlack', lambda: fabric_arr((0.09, 0.09, 0.1), 162, 256, 80, 0.12), key='cw_pack_black', rough=0.8)
    zipm = pmat('PackZip', (0.75, 0.75, 0.78), 0.3, 0.8)
    patch = pmat('PackPatch', (0.98, 0.8, 0.15), 0.6)
    # torso-local studs: the torso is 2 x 1 x 2 centred on 0; its back face at Blender y = -0.5
    P = [box('PackBody', (1.5, 0.75, 1.75), (0, -0.92, -0.05), red, 0.22, 4),
         box('PackPocket', (1.1, 0.3, 0.8), (0, -1.36, -0.4), blk, 0.12, 3),
         box('PackLid', (1.52, 0.78, 0.3), (0, -0.92, 0.82), blk, 0.12, 3),
         box('Zip', (1.2, 0.04, 0.04), (0, -1.52, -0.02), zipm, 0, 1), box('ZipLid', (1.3, 0.04, 0.04), (0, -1.32, 0.68), zipm, 0, 1),
         cyl('Patch', 0.16, 0.02, (0.3, -1.52, -0.45), patch, 16, (PI / 2, 0, 0))]
    loop = torus('TopLoop', 0.26, 0.06, (0, -0.85, 1.22), blk, (PI / 2, 0, PI / 2), 20, 6); loop.scale = (1, 1, 1.4)
    P.append(loop)
    for s in (-1, 1):   # straps: over the shoulder top, down the front of the torso
        P.append(box('StrapTop', (0.22, 1.1, 0.08), (s * 0.5, -0.0, 1.04), blk, 0.02, 1))
        P.append(box('StrapFront', (0.22, 0.08, 1.4), (s * 0.5, 0.54, 0.3), blk, 0.02, 1))
        P.append(box('Buckle', (0.26, 0.1, 0.12), (s * 0.5, 0.56, -0.1), zipm, 0.01, 1))
    joinp('Backpack', P); add_empty('GrabLoop', (0, -0.85, 1.48))
    finish('cw_backpack')

def build_hotdogs():
    reset(); seed(170)
    bun = pmat('Bun', (0.86, 0.6, 0.32), 0.7); dog = pmat('Sausage', (0.62, 0.25, 0.16), 0.45)
    ketch = pmat('Ketchup', (0.75, 0.08, 0.06), 0.25); must = pmat('Mustard', (0.95, 0.75, 0.1), 0.3)
    plate = pmat('PaperPlate', (0.96, 0.95, 0.92), 0.8); smear = pmat('Smear', (0.8, 0.3, 0.1), 0.5)
    def hotdog(pre, loc):
        x, y, z = loc
        P = [blob(pre + 'BunL', 1.0, (x - 0.045, y, z + 0.035), bun, (0.05, 0.16, 0.04), 12, 8), blob(pre + 'BunR', 1.0, (x + 0.045, y, z + 0.035), bun, (0.05, 0.16, 0.04), 12, 8),
             rod(pre + 'Dog', (x, y - 0.16, z + 0.06), (x, y + 0.16, z + 0.06), 0.028, dog, 10)]
        for k, m in ((0, ketch), (1, must)):
            pts = [(x + (0.02 if (i + k) % 2 else -0.02), y - 0.13 + i * 0.026, z + 0.09 + 0.003 * k) for i in range(11)]
            P.append(tube(pre + 'Zig', pts, 0.006, m, verts=5, uvs=1.0))
        return joinp(pre + 'Mesh', P)
    g = group('HotDog', [hotdog('H', (0, 0, 0))], (0, 0, 0)); g.location = (0.5, 0, 0)
    # the leaning tower of plates (12), 0.7 tall
    P = []
    for k in range(12):
        z = k * 0.058; dx = 0.012 * k + 0.002 * k * k
        P.append(lathe('Plate', [(0.0, z), (0.11, z), (0.16, z + 0.02), (0.165, z + 0.024)], plate, 24, loc=(dx, 0, 0)))
        if k % 3 == 1: P.append(cyl('Sm', 0.05, 0.003, (dx + 0.03, 0.02, z + 0.008), smear, 10))
    P.append(hotdog('T', (0.01 * 12 + 0.002 * 144 - 0.02, 0, 12 * 0.058 - 0.04)))
    joinp('PlateTower', P)
    for k, (x, m, cap) in enumerate(((-0.35, ketch, (0.75, 0.08, 0.06)), (-0.5, must, (0.95, 0.75, 0.1)))):
        b = [lathe('Bottle', [(0.0, 0), (0.05, 0), (0.055, 0.02), (0.055, 0.17), (0.03, 0.2), (0.012, 0.26), (0.0, 0.27)], m, 16, loc=(x, 0.1, 0))]
        joinp(f'Bottle{k}', b)
    finish('cw_hotdogs')

if __name__ == '__main__':
    J = {'cow': build_cow, 'tub': build_tub, 'spatula': build_spatula, 'helmet': build_helmet, 'slice': build_slice,
         'quarter': build_quarter, 'backpack': build_backpack, 'hotdogs': build_hotdogs}
    for w in (sys.argv[1:] or list(J)): J[w]()
