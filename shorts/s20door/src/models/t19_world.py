# #19 "Never Sit Down": THE WORLD SETS + SET PROPS (world part). Real scale (1 u = 1 m; R6 Daniel 2.23, Mia 1.73, Dad 2.72 =
# 5 studs; furniture for R6 people is ~1.3 x human furniture: chair seats 0.85, doors 2.9). Blender Z-up, FRONT = -Y (= +Z in
# three.js), origin = the floor centre unless noted. Every asset has NAMED nodes so web/story/m19/world19.js can pose it as a
# pure function of time.
#   t19_toilet        a white porcelain toilet (pedestal, oval bowl, the tank on the back + chrome flush lever) with a pastel
#                     seat: 'Seat' (the ring) and 'Lid' (the cover) are separate nodes, each ORIGIN = ITS HINGE (the back edge of
#                     its top, x 0): three lid.rotation.x = -a lifts the front up (the toilet's "mouth" opening, line 14);
#                     'Water' the bowl water. Origin = the floor under the tank's back face (stand it against a wall). Seat top
#                     0.62, 0.56 wide, 0.92 deep.
#   t19_tall_table    THE TALL STANDING DINNER TABLE (line 5): a farmhouse table 2.4 x 1.15, top 1.42 high (R6 chest height:
#                     everyone eats standing up), turned legs, a foot rail, a red gingham cloth; 4 places (plates of MASHED
#                     POTATOES with a butter pat + gravy, forks, glasses of milk), a bowl of peas, a bread basket, a gravy boat.
#                     'PotatoDad' = Dad's mound (the near-left place, -X end facing +X... see the node), 'SplatDad' = the same
#                     mound flattened with a face-dent + splashes (hidden in three until the faceplant), empty 'DadPlace' (the
#                     plate centre), 'MiaPlace', 'DanPlace', 'MomPlace'. Origin = the floor centre.
#   t19_classroom     THE STANDING-DESK CLASSROOM shell 10 (X) x 9 (Y) x 3.8: a honey wood-strip floor, cream walls over a
#                     mint dado, THE CHALKBOARD on the back wall (+Y = three -Z), a clock, an alphabet strip, 3 tall windows
#                     on the +X wall (bright daylight panels + sills with plants), THE DOOR to the hallway on the -X wall at
#                     y -2.6 with a clear glass window (a short hallway stub behind it: checker floor, lockers, a light: a
#                     chair creeps there, line 4), THE CLASS PHOTO in a frame on the -X wall (rows of R6 kids, every one ON ONE
#                     LEG, arms out, eyes drooping; PIL), cubbies with backpacks on the front wall ('WallFront': hide for the
#                     lens), the teacher's STANDING DESK front-left (an apple, books, a mug). Empties 'Teacher' (behind her desk,
#                     facing -Y = three +Z), 'DoorOut' (the hallway floor 1.2 m outside the door window), 'PhotoCam' (the
#                     photographer's lens point, line 4), 'Lineup' (centre of the kids' line in front of the board).
#   t19_standing_desk a kid's STANDING DESK: steel frame, a slanted oak top 0.8 x 0.6 at 1.2 (front edge), a pencil lip, a book
#                     shelf under it, a foot bar; two books, a pencil, an eraser. Origin = the floor centre; the kid stands at -Y.
#   t19_bus           THE SCHOOL BUS INTERIOR 12.0 (Y) x 3.2 (X) x 3.0: ribbed rubber floor, cream walls + ceiling, 6 rows of
#                     green vinyl bench seats each side of the aisle, EVERY SEAT CHAINED TO THE FLOOR (chains from each seat's
#                     frame to floor eye-bolts + a padlock: the gag, line 5), windows down both sides (open frames: world19
#                     scrolls a street strip past outside), grab rails + hanging straps, THE DRIVER'S STATION at the front
#                     (+Y = three -Z): a big flat steering wheel on a column, the dash, a stop-sign lever, the windshield
#                     opening, the door stairwell on the right. Empties 'Driver' (standing at the wheel, facing +Y = three -Z),
#                     'Aisle0' .. 'Aisle3' (standing kids in the aisle). Origin = the floor centre.
#   t19_dogbed        the family dog's spot: a round plush dog bed (rolled rim, a cushion), a chew bone, a steel water bowl.
#   t19_dust          (none: the dust is three.js billboards, world19 SET.dust19)
# Run: python3 src/models/t19_world.py [toilet tall_table classroom standing_desk bus dogbed]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
from t15_cottages import quad, quad_x
import kit as K
import bmesh, math

# ------------------------------------------------------------------ helpers
def ring_mesh(name, R, r, loc, m, sy=1.0, seg=40, ring=12, z_squash=1.0):
    """a torus ring (the toilet seat, the dog bed rim) lying flat, scaled oval along Y."""
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=ring, location=(0, 0, 0))
    o = bpy.context.object; o.name = name; o.scale = (1, sy, z_squash); apply(o); o.location = loc; apply(o)
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def disc(name, rx, ry, h, loc, m, verts=40, bev=0.0):
    o = K.cyl(name, 1.0, h, loc, m, verts=verts, bevel=0)
    o.scale = (rx, ry, 1); apply(o)
    if bev:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bev; md.segments = 3; md.limit_method = 'ANGLE'
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    return o

def chain(p0, p1, m, link=0.07, r=0.012):
    """a real chain between two points: alternating flattened torus links."""
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length; n = max(2, int(L / (link * 0.78)))
    out = []
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    for k in range(n):
        c = p0 + d * ((k + 0.5) / n)
        bpy.ops.mesh.primitive_torus_add(major_radius=link * 0.42, minor_radius=r, major_segments=12, minor_segments=6, location=(0, 0, 0))
        o = bpy.context.object; o.scale = (0.62, 1.0, 1.0)   # an oval link in its XY plane, long axis Y
        apply(o)
        # long axis along the chain (local Y -> chain dir), alternate links turned 90 deg about the chain
        o.matrix_world = Matrix.Translation(c) @ q.to_matrix().to_4x4() @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation((k % 2) * math.pi / 2, 4, 'Y')
        apply(o); o.data.materials.append(m); out.append(o)
    return out

def padlock(loc, m_body, m_shackle, s=1.0):
    x, y, z = loc
    b = bx((0.09 * s, 0.04 * s, 0.08 * s), (x, y, z), m_body, 0.012 * s)
    sh = ring_mesh('shackle', 0.03 * s, 0.008 * s, (0, 0, 0), m_shackle, seg=14, ring=6)
    sh.rotation_euler = (math.pi / 2, 0, 0); apply(sh); sh.location = (x, y, z + 0.055 * s); apply(sh)
    kh = bx((0.012 * s, 0.006 * s, 0.024 * s), (x, y - 0.022 * s, z - 0.01 * s), mat('KeyHole', (0.08, 0.06, 0.04), 0.5), 0)
    return [b, sh, kh]

def wood_strip_tex(base, seed, n=256, strips=8):
    """a wood-strip floor: strips along U with staggered butt joints."""
    rng = np.random.default_rng(seed); base = np.array(base, np.float32)
    a = np.zeros((n, n, 3), np.float32)
    sw = n // strips
    for i in range(strips):
        off = int(rng.random() * n)
        for j in range(3):
            x0 = (off + j * n // 3) % n
            tone = rng.uniform(0.84, 1.12)
            seg = np.arange(n)
            mask = ((seg - x0) % n) < n // 3
            a[i * sw:(i + 1) * sw, mask] = base * tone
        a[i * sw:i * sw + 2, :] *= 0.6
        for j in range(3):
            x0 = (off + j * n // 3) % n; a[i * sw:(i + 1) * sw, x0:x0 + 2] *= 0.6
    a *= (1 + 0.05 * HK.pn(n, n, 6, 60, seed + 3))[..., None]
    return np.clip(a, 0, 1)

def rubber_tex(n=256):
    a = np.ones((n, n, 3), np.float32) * np.array([0.22, 0.23, 0.25], np.float32)
    v = (np.arange(n)[:, None] + 0.5) / n
    ribs = (np.sin(v * 2 * math.pi * 24) > 0.55).astype(np.float32)
    a *= (1 + 0.45 * ribs)[..., None] * np.ones((1, n, 1))
    a *= (0.95 + 0.05 * HK.pn(n, n, 30, 30, 4))[..., None]
    return np.clip(a, 0, 1)

# ------------------------------------------------------------------ the class photo (PIL): rows of R6 kids on one leg
def class_photo(W=900, H=620, seed=3):
    rng = np.random.default_rng(seed)
    img = Image.new('RGB', (W, H), (90, 120, 170)); d = ImageDraw.Draw(img)
    for y in range(H):   # a studio backdrop: blue mottled gradient
        c = int(70 + 70 * y / H); d.line([(0, y), (W, y)], fill=(c - 10, c + 15, min(255, c + 80)))
    d.rectangle([0, int(H * 0.78), W, H], fill=(150, 120, 90))   # the gym floor
    skins = [(250, 212, 160), (238, 190, 140), (196, 140, 96), (150, 100, 66), (255, 224, 180)]
    shirts = [(220, 60, 60), (60, 120, 220), (250, 200, 60), (90, 180, 110), (200, 110, 210), (250, 140, 60), (70, 200, 200), (240, 240, 240)]
    pants = [(40, 60, 120), (60, 60, 70), (120, 80, 50), (30, 90, 60)]
    rows = [(0.50, 7, 1.0), (0.70, 7, 1.12), (0.92, 6, 1.24)]   # (feet y frac, kids, scale)
    for (fy, nk, s) in rows:
        for k in range(nk):
            cx = int(W * (k + 0.5) / nk + rng.uniform(-8, 8)); fyp = int(H * fy)
            u = s * 9.5   # one stud in px
            sk = skins[rng.integers(len(skins))]; sh = shirts[rng.integers(len(shirts))]; pa = pants[rng.integers(len(pants))]
            legup = 1 if rng.random() < 0.5 else -1
            # standing leg
            lx = cx - u * 1.05 if legup > 0 else cx + u * 0.05
            d.rectangle([lx, fyp - u * 4.2, lx + u * 1.0, fyp], fill=pa)
            d.rectangle([lx - 0.1 * u, fyp - u * 0.5, lx + u * 1.1, fyp], fill=(30, 30, 30))   # shoe
            # raised leg: thigh forward/up, shin hanging (a flamingo knee)
            hx = cx + u * 0.05 if legup > 0 else cx - u * 1.05; hy = fyp - u * 4.2
            d.polygon([(hx, hy), (hx + u, hy), (hx + u + legup * u * 1.6, hy - u * 0.2 + u * 1.2), (hx + legup * u * 1.6, hy + u * 1.4)], fill=pa)
            d.rectangle([hx + legup * u * 1.6 - 0.0 * u, hy + u * 1.2, hx + legup * u * 1.6 + u * 0.95, hy + u * 3.0], fill=pa)
            # torso + arms out
            d.rectangle([cx - u * 1.05, fyp - u * 8.2, cx + u * 1.05, fyp - u * 4.1], fill=sh)
            ay = fyp - u * 8.0 + rng.uniform(-0.4, 0.4) * u
            d.rectangle([cx - u * 3.6, ay, cx - u * 1.05, ay + u * 0.95], fill=sh); d.rectangle([cx + u * 1.05, ay, cx + u * 3.6, ay + u * 0.95], fill=sh)
            d.rectangle([cx - u * 4.1, ay, cx - u * 3.6, ay + u * 0.95], fill=sk); d.rectangle([cx + u * 3.6, ay, cx + u * 4.1, ay + u * 0.95], fill=sk)
            # head + sleepy face (eyes half shut, a wobbly mouth)
            hh = fyp - u * 8.25
            d.rounded_rectangle([cx - u * 1.0, hh - u * 2.0, cx + u * 1.0, hh], radius=int(u * 0.5), fill=sk)
            for ex in (-0.45, 0.45):
                d.line([(cx + (ex - 0.22) * u, hh - u * 1.25), (cx + (ex + 0.22) * u, hh - u * 1.18)], fill=(20, 20, 20), width=max(2, int(u * 0.18)))
            d.arc([cx - u * 0.35, hh - u * 0.85, cx + u * 0.35, hh - u * 0.35], 200, 340, fill=(20, 20, 20), width=max(2, int(u * 0.12)))
            hc = [(40, 30, 20), (90, 60, 30), (220, 180, 90), (20, 20, 20), (150, 70, 30)][rng.integers(5)]
            d.rectangle([cx - u * 1.05, hh - u * 2.15, cx + u * 1.05, hh - u * 1.6], fill=hc)
    a = np.asarray(img).astype(np.float32) / 255
    a = a * (0.96 + 0.04 * HK.pn(H, W, 8, 8, seed)[..., None])
    return np.flipud(np.clip(a, 0, 1)).copy()

# ================================================================== THE TOILET
def toilet():
    reset()
    S = 1.3
    porc = mat('Porcelain19', (0.97, 0.97, 0.96), 0.12); chrome = pmat('ToiletChrome', (0.86, 0.86, 0.9), 0.15, 1.0)
    seatM = mat('ToiletSeat', (0.62, 0.86, 0.9), 0.35); inside = mat('MouthRed', (0.42, 0.06, 0.07), 0.6)
    water = mat('ToiletWater', (0.55, 0.78, 0.9), 0.05)
    P = []
    # pedestal (lathe), oval in Y
    ped = K.lathe('ped', [(0.0, 0.0), (0.17, 0.0), (0.16, 0.06), (0.12, 0.2), (0.12, 0.3), (0.2, 0.42), (0.0, 0.42)], porc, segs=32)
    ped.scale = (S, S * 1.25, S); apply(ped); ped.location = (0, -0.42 * S, 0); apply(ped); P.append(ped)
    # the bowl: an open oval cup (outer + inner walls + rim)
    prof = [(0.12, 0.30), (0.22, 0.34), (0.27, 0.40), (0.28, 0.44), (0.24, 0.445), (0.19, 0.40), (0.1, 0.33), (0.0, 0.32)]
    bowl = K.lathe('bowl', prof, porc, segs=40); bowl.scale = (S, S * 1.3, S); apply(bowl); bowl.location = (0, -0.45 * S, 0); apply(bowl); P.append(bowl)
    wt = disc('water', 0.16 * S, 0.2 * S, 0.01, (0, -0.47 * S, 0.37 * S), water, verts=32); P.append(wt)
    # the back block joining the bowl to the tank
    P.append(bx((0.36 * S, 0.24 * S, 0.42 * S), (0, -0.14 * S, 0.21 * S), porc, 0.05))
    # the tank + its lid + the flush lever
    P.append(bx((0.48 * S, 0.2 * S, 0.42 * S), (0, -0.11 * S, 0.66 * S), porc, 0.03))
    P.append(bx((0.51 * S, 0.23 * S, 0.04 * S), (0, -0.11 * S, 0.885 * S), porc, 0.015))
    P.append(bx((0.03 * S, 0.06 * S, 0.03 * S), (-0.2 * S, -0.22 * S, 0.8 * S), chrome, 0.006)); P.append(bx((0.11 * S, 0.02 * S, 0.02 * S), (-0.15 * S, -0.245 * S, 0.8 * S), chrome, 0.005))
    # supply pipe to the wall
    P.append(rod((-0.15 * S, -0.03 * S, 0.47 * S), (-0.15 * S, -0.03 * S, 0.2 * S), 0.012 * S, chrome, 10))
    join(P, 'Toilet')
    # the SEAT (ring) + the LID (cover), hinges at the back of the bowl rim
    zt = 0.445 * S; hy = -0.2 * S
    seat = ring_mesh('SeatR', 0.205 * S, 0.035 * S, (0, -0.47 * S, zt + 0.022 * S), seatM, sy=1.25, z_squash=0.55)
    hinge = [bx((0.05 * S, 0.05 * S, 0.03 * S), (sx * 0.12 * S, hy - 0.01 * S, zt + 0.015 * S), chrome, 0.008) for sx in (-1, 1)]
    seat = join([seat] + hinge, 'Seat'); K.set_origin(seat, (0, hy, zt + 0.04 * S))
    lid = disc('lidD', 0.235 * S, 0.29 * S, 0.035 * S, (0, -0.48 * S, zt + 0.06 * S), seatM, verts=40, bev=0.01)
    under = disc('lidU', 0.2 * S, 0.25 * S, 0.004, (0, -0.48 * S, zt + 0.0405 * S), inside, verts=32)
    lid = join([lid, under], 'Lid'); K.set_origin(lid, (0, hy, zt + 0.06 * S))
    done('t19_toilet')

# ================================================================== THE TALL STANDING DINNER TABLE
def potato_mound(loc, m, mb, mg, s=1.0, name='Potato'):
    x, y, z = loc
    P = [sph(0.13 * s, (x, y, z + 0.05 * s), m, scale=(1.0, 1.0, 0.62), seg=24, ring=12)]
    for k in range(6):
        a = k * math.pi / 3; P.append(sph(0.06 * s, (x + math.cos(a) * 0.08 * s, y + math.sin(a) * 0.08 * s, z + 0.06 * s), m, scale=(1, 1, 0.7), seg=12, ring=8))
    P.append(sph(0.07 * s, (x, y, z + 0.115 * s), m, scale=(1, 1, 0.8), seg=14, ring=8))   # the peak
    P.append(bx((0.06 * s, 0.05 * s, 0.022 * s), (x + 0.01 * s, y, z + 0.17 * s), mb, 0.006))   # butter pat
    P.append(disc('gravy', 0.07 * s, 0.06 * s, 0.01, (x - 0.03 * s, y + 0.02 * s, z + 0.135 * s), mg, verts=20))
    return join(P, name)

def splat(loc, m, mg, s=1.0):
    """Dad's plate after the faceplant: the mound squashed into a wide potato pancake spilling over the rim, with a SQUARE
    face print in the middle (an R6 head is a rounded block: a square dent ringed by pushed-up ridges), splashes on the cloth."""
    x, y, z = loc
    P = [disc('flat', 0.235 * s, 0.215 * s, 0.03 * s, (x, y, z + 0.018 * s), m, verts=32, bev=0.008)]
    D = 0.11 * s   # half size of the face print
    for k in range(4):   # the ridges round the square print (pushed-up potato)
        a = k * math.pi / 2; cx, cy = x + math.cos(a) * (D + 0.02 * s), y + math.sin(a) * (D + 0.02 * s)
        r = bx((0.05 * s if k % 2 == 0 else 2 * D + 0.06 * s, 2 * D + 0.06 * s if k % 2 == 0 else 0.05 * s, 0.045 * s), (cx, cy, z + 0.045 * s), m, 0.02 * s); P.append(r)
    P.append(bx((2 * D - 0.01 * s, 2 * D - 0.01 * s, 0.012 * s), (x, y, z + 0.034 * s), m, 0.004))   # the pressed floor of the print
    for ex in (-0.045, 0.045): P.append(sph(0.016 * s, (x + ex * s, y - 0.02 * s, z + 0.041 * s), mg, scale=(1, 1, 0.3), seg=10, ring=6))   # two gravy 'eye' dimples
    rng = np.random.default_rng(7)
    for k in range(14):   # splashes over the rim and on the cloth
        a = rng.uniform(0, 2 * math.pi); r = rng.uniform(0.25, 0.42) * s
        P.append(sph(rng.uniform(0.018, 0.04) * s, (x + math.cos(a) * r, y + math.sin(a) * r, z - 0.006 * s), m, scale=(1, 1, 0.4), seg=10, ring=6))
    P.append(disc('gravyS', 0.05 * s, 0.1 * s, 0.006, (x + 0.15 * s, y - 0.08 * s, z + 0.036 * s), mg, verts=16))
    return join(P, 'SplatDad')

def tall_table():
    reset()
    TW, TD, TH = 2.4, 1.15, 1.42
    oak = T('TableOak', HK.plank_tex((0.6, 0.4, 0.22), 51, planks=4), 0.5)
    leg = mat('TableLeg', (0.5, 0.32, 0.18), 0.5)
    g = np.ones((128, 128, 3), np.float32)
    u = (np.arange(128) // 16) % 2; G2 = (u[None, :] + u[:, None])
    g[...] = np.array([0.98, 0.95, 0.92])
    g[(G2 == 1)] = np.array([0.95, 0.55, 0.55]); g[(G2 == 2)] = np.array([0.86, 0.22, 0.24])
    cloth = T('Gingham', g, 0.85)
    plate = mat('Plate19', (0.97, 0.97, 0.95), 0.25); rim = mat('PlateRim', (0.45, 0.65, 0.88), 0.3)
    pot = mat('MashedPotato', (0.98, 0.93, 0.74), 0.75); butter = mat('Butter', (1.0, 0.88, 0.35), 0.4); gravy = mat('Gravy', (0.45, 0.26, 0.12), 0.3)
    steel = pmat('Cutlery', (0.86, 0.86, 0.88), 0.25, 1.0); milk = mat('Milk', (0.99, 0.99, 0.97), 0.3); glass = amat('TableTumbler', (0.9, 0.95, 1.0), 0.3, 0.05)
    pea = mat('Peas', (0.38, 0.7, 0.25), 0.5); bowlM = mat('PeaBowl', (0.98, 0.78, 0.45), 0.35); basket = T('Basket', HK.plank_tex((0.72, 0.52, 0.3), 53, planks=8), 0.8)
    bun = mat('Bun', (0.86, 0.6, 0.32), 0.6)
    P = []
    P.append(uvp(bx((TW, TD, 0.07), (0, 0, TH - 0.035), oak, 0.015), 1.2))
    P.append(bx((TW - 0.2, TD - 0.2, 0.12), (0, 0, TH - 0.13), leg, 0.01))   # apron
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (TW / 2 - 0.12), sy * (TD / 2 - 0.12)
            P.append(K.lathe('leg', [(0.0, 0.0), (0.05, 0.0), (0.045, 0.1), (0.035, 0.18), (0.05, 0.3), (0.04, 0.6), (0.035, 0.9), (0.04, 1.15), (0.055, 1.2), (0.06, TH - 0.19), (0.0, TH - 0.19)], leg, segs=16, loc=(x, y, 0)))
    for sy in (-1, 1): P.append(rod((-TW / 2 + 0.12, sy * (TD / 2 - 0.12), 0.25), (TW / 2 - 0.12, sy * (TD / 2 - 0.12), 0.25), 0.025, leg, 10))   # foot rails
    for sx in (-1, 1): P.append(rod((sx * (TW / 2 - 0.12), -TD / 2 + 0.12, 0.25), (sx * (TW / 2 - 0.12), TD / 2 - 0.12, 0.25), 0.025, leg, 10))
    # the gingham cloth (top + a drop on the long sides)
    P.append(uvp(bx((TW - 0.5, TD + 0.04, 0.008), (0, 0, TH + 0.004), cloth, 0), 1.6))
    for sy in (-1, 1): P.append(uvp(bx((TW - 0.5, 0.008, 0.22), (0, sy * (TD / 2 + 0.024), TH - 0.1), cloth, 0), 1.6))
    zt = TH + 0.009
    places = {'DadPlace': (-0.6, -0.33), 'DanPlace': (0.6, -0.33), 'MomPlace': (0.6, 0.33), 'MiaPlace': (-0.6, 0.33)}
    for nm, (x, y) in places.items():
        P.append(disc('plate', 0.2, 0.2, 0.02, (x, y, zt + 0.01), plate, verts=36, bev=0.006)); P.append(ring_mesh('rimr', 0.185, 0.008, (x, y, zt + 0.021), rim, seg=36, ring=6))
        if nm != 'DadPlace': P.append(potato_mound((x, y, zt + 0.015), pot, butter, gravy, 0.9, 'p'))
        fs = -1 if y < 0 else 1
        P.append(bx((0.025, 0.2, 0.006), (x - 0.27, y, zt + 0.004), steel, 0.002)); P.append(bx((0.025, 0.2, 0.006), (x + 0.27, y, zt + 0.004), steel, 0.002))
        P.append(K.lathe('glass', [(0.0, 0.0), (0.045, 0.0), (0.05, 0.16), (0.046, 0.16), (0.041, 0.01), (0.0, 0.01)], glass, segs=20, loc=(x + 0.3, y + fs * 0.16, zt)))
        P.append(K.cyl('milk', 0.04, 0.12, (x + 0.3, y + fs * 0.16, zt + 0.07), milk, verts=20))
    # centre pieces: peas, a bread basket, a gravy boat
    P.append(K.lathe('pbowl', [(0.0, 0.0), (0.08, 0.0), (0.14, 0.06), (0.15, 0.09), (0.13, 0.09), (0.0, 0.03)], bowlM, segs=28, loc=(0, 0.05, zt)))
    rng = np.random.default_rng(3)
    for k in range(26):
        a = rng.uniform(0, 2 * math.pi); r = rng.uniform(0, 0.11); P.append(sph(0.017, (math.cos(a) * r, 0.05 + math.sin(a) * r, zt + 0.07 + rng.uniform(0, 0.02)), pea, seg=8, ring=5))
    P.append(uvp(bx((0.34, 0.22, 0.09), (0.0, -0.2, zt + 0.045), basket, 0.03), 4.0))
    for k in range(4): P.append(sph(0.055, (-0.09 + k * 0.06, -0.2 + (k % 2) * 0.04 - 0.02, zt + 0.11), bun, scale=(1, 1, 0.75), seg=12, ring=8))
    gb = K.lathe('gboat', [(0.0, 0.0), (0.04, 0.0), (0.07, 0.04), (0.08, 0.07), (0.0, 0.07)], plate, segs=24, loc=(0.25, 0.1, zt)); gb.scale = (1.5, 1, 1); apply(gb); P.append(gb)
    join(P, 'TallTable')
    potato_mound((-0.6, -0.33, zt + 0.015), pot, butter, gravy, 0.95, 'PotatoDad')
    splat((-0.6, -0.33, zt + 0.015), pot, gravy, 1.0)
    for nm, (x, y) in places.items(): node_empty(nm, (x, y, zt))
    done('t19_tall_table')

# ================================================================== THE STANDING DESK (kid)
def standing_desk():
    reset()
    steel = pmat('DeskSteel', (0.36, 0.42, 0.5), 0.35, 0.6); oak = T('DeskOak', HK.plank_tex((0.78, 0.6, 0.38), 61, planks=3), 0.45)
    lip = mat('DeskLip', (0.3, 0.34, 0.4), 0.5); foot = mat('DeskFoot', (0.15, 0.15, 0.16), 0.7)
    books = [mat('BookRed', (0.85, 0.25, 0.22), 0.6), mat('BookBlue', (0.25, 0.45, 0.85), 0.6), mat('BookYel', (0.95, 0.78, 0.25), 0.6), mat('BookGreen', (0.3, 0.7, 0.4), 0.6)]
    pages = mat('Pages', (0.97, 0.95, 0.88), 0.8); pencil = mat('Pencil', (0.98, 0.78, 0.2), 0.5); eraser = mat('Eraser', (0.98, 0.6, 0.65), 0.7)
    W, D, ZF, ZB = 0.8, 0.6, 1.2, 1.28
    P = []
    # the slanted top (front edge low): a box rotated about X
    top = bx((W, D, 0.04), (0, 0, 0), oak, 0.008); uvp(top, 2.0)
    ang = math.atan2(ZB - ZF, D); top.rotation_euler = (ang, 0, 0); apply(top); top.location = (0, 0, (ZF + ZB) / 2); apply(top); P.append(top)
    P.append(bx((W, 0.025, 0.03), (0, -D / 2 - 0.005, ZF + 0.02), lip, 0.005))   # the pencil lip
    # legs: two T-frames (upright + foot)
    for sx in (-1, 1):
        x = sx * (W / 2 - 0.06)
        P.append(bx((0.05, 0.05, ZF - 0.05), (x, 0.05, (ZF - 0.05) / 2 + 0.02), steel, 0.01))
        P.append(bx((0.06, D + 0.05, 0.04), (x, 0.02, 0.03), steel, 0.01))
        for sy in (-1, 1): P.append(bx((0.07, 0.07, 0.025), (x, 0.02 + sy * (D / 2 + 0.0), 0.0125), foot, 0.008))
        P.append(bx((0.05, D - 0.06, 0.04), (x, 0.0, ZF - 0.06), steel, 0.008))
    P.append(bx((W - 0.12, 0.04, 0.04), (0, 0.15, 0.22), steel, 0.008))     # the foot bar
    P.append(bx((W - 0.12, D - 0.12, 0.02), (0, 0.03, 0.86), steel, 0.004))   # the book shelf
    P.append(bx((W - 0.12, 0.02, 0.18), (0, D / 2 - 0.05, 0.95), steel, 0.004))
    # things on it: books (two on the shelf, one open on the top), a pencil, an eraser
    for k in range(2): P.append(bx((0.26, 0.2, 0.04), (-0.18 + k * 0.32, 0.05, 0.89 + 0.02), books[k], 0.006))
    ob = bx((0.34, 0.24, 0.016), (0.0, 0.02, 0.0), pages, 0.003); ob.rotation_euler = (ang, 0, 0.12); apply(ob); ob.location = (-0.1, 0.03, (ZF + ZB) / 2 + 0.03); apply(ob); P.append(ob)
    P.append(rod((0.2, -D / 2 + 0.03, ZF + 0.035), (0.36, -D / 2 + 0.03, ZF + 0.035), 0.008, pencil, 6))
    P.append(bx((0.05, 0.025, 0.02), (0.28, 0.1, ZF + 0.05 + 0.03), eraser, 0.006))
    join(P, 'StandingDesk')
    done('t19_standing_desk')

# ================================================================== THE CLASSROOM
def classroom():
    reset()
    W, D, H = 10.0, 9.0, 3.8
    fl = T('ClassFloor', wood_strip_tex((0.78, 0.58, 0.36), 71), 0.45)
    dado = T('ClassDado', HK.plank_tex((0.6, 0.84, 0.74), 73, planks=12).transpose(1, 0, 2).copy(), 0.6)
    wall = mat('ClassWall', (0.99, 0.95, 0.84), 0.85); rail = mat('ClassRail', (0.96, 0.62, 0.3), 0.5); ceil = mat('ClassCeiling', (0.97, 0.97, 0.95), 0.9)
    lamp = emat('ClassLightPanel', (1.0, 0.98, 0.92), 2.0); win = emat('ClassDaylight', (0.82, 0.92, 1.0), 1.3); mull = mat('ClassMullion', (0.95, 0.95, 0.96), 0.5)
    oak = T('ClassOak', HK.plank_tex((0.62, 0.42, 0.24), 75, planks=3), 0.55)
    board_img = text_img(['Monday', '2 + 2 = 4', 'stand  tall !'], 1024, 340, bg=(40, 78, 60), ink=(236, 238, 228), size=78)
    board_img = np.clip(board_img * (0.93 + 0.07 * HK.pn(340, 1024, 10, 30, 5)[..., None]), 0, 1)
    board = T('Chalkboard', board_img, 0.9); bframe = mat('BoardFrame', (0.55, 0.36, 0.2), 0.6)
    P = [uvp(bx((W, D, 0.1), (0, 0, -0.05), fl, 0), 0.25), bx((W, D, 0.1), (0, 0, H + 0.05), ceil, 0)]
    DH = 1.1
    def wseg(cx, cy, sx, sy, z0, z1):
        if z1 - z0 < 1e-3 or max(sx, sy) < 1e-3: return
        for (a, b, m) in ((z0, min(z1, DH), dado), (max(z0, DH), z1, wall)):
            if b - a > 1e-3: P.append(uvp(bx((sx, sy, b - a), (cx, cy, (a + b) / 2), m, 0), 1.0))
    # back wall (+Y): full
    wseg(0, D / 2 + 0.06, W + 0.24, 0.12, 0, H); P.append(bx((W, 0.04, 0.07), (0, D / 2 - 0.01, DH), rail, 0.01))
    # +X wall with 3 windows (y -2.6, 0.2, 3.0; sill 1.0, head 3.1)
    xw = W / 2 + 0.06
    wy = [-2.8, 0.0, 2.8]; ww = 1.9
    edges = [-D / 2 - 0.12]
    for y in wy: edges += [y - ww / 2, y + ww / 2]
    edges.append(D / 2 + 0.12)
    for k in range(0, len(edges), 2): wseg(xw, (edges[k] + edges[k + 1]) / 2, 0.12, edges[k + 1] - edges[k], 0, H)
    for y in wy:
        wseg(xw, y, 0.12, ww, 0, 1.0); wseg(xw, y, 0.12, ww, 3.1, H)
        P.append(bx((0.02, ww, 2.1), (xw + 0.4, y, 2.05), win, 0))
        for z in (1.0, 2.05, 3.1): P.append(bx((0.1, ww + 0.04, 0.07), (xw - 0.02, y, z), mull, 0.005))
        for dy in (-ww / 2, 0, ww / 2): P.append(bx((0.1, 0.07, 2.1), (xw - 0.02, y + dy, 2.05), mull, 0.005))
        P.append(bx((0.3, ww + 0.1, 0.05), (W / 2 - 0.12, y, 1.0), oak, 0.01))   # the sill
        # a potted plant on each sill
        P.append(K.lathe('pot', [(0.0, 0.0), (0.08, 0.0), (0.11, 0.16), (0.0, 0.16)], mat('PotTerra', (0.78, 0.4, 0.25), 0.7), segs=16, loc=(W / 2 - 0.16, y - 0.4, 1.025)))
        for j in range(5): P.append(sph(0.07, (W / 2 - 0.16 + 0.05 * math.cos(j * 1.3), y - 0.4 + 0.05 * math.sin(j * 1.3), 1.25 + 0.04 * (j % 2)), mat('Leaf19', (0.3, 0.62, 0.28), 0.7), seg=10, ring=6))
    P.append(bx((0.04, D, 0.07), (W / 2 - 0.01, 0, DH), rail, 0.01))
    # -X wall with THE DOOR at y -2.6 (1.3 x 2.9) + its glass window
    xl = -W / 2 - 0.06; DY, DW, DHT = -2.6, 1.3, 2.9
    wseg(xl, (-D / 2 - 0.12 + DY - DW / 2) / 2, 0.12, (DY - DW / 2) - (-D / 2 - 0.12), 0, H)
    wseg(xl, (DY + DW / 2 + D / 2 + 0.12) / 2, 0.12, (D / 2 + 0.12) - (DY + DW / 2), 0, H)
    wseg(xl, DY, 0.12, DW, DHT, H)
    P.append(bx((0.04, D, 0.07), (-W / 2 + 0.01, 0, DH), rail, 0.01))
    door = mat('ClassDoor19', (0.86, 0.62, 0.36), 0.6); frame = mat('ClassDoorFrame', (0.32, 0.35, 0.42), 0.5)
    dglass = amat('DoorPane19', (0.85, 0.93, 1.0), 0.14, 0.04)
    gy0, gy1, gz0, gz1 = DY - 0.36, DY + 0.24, 1.45, 2.45   # the door window
    dparts = [bx((0.06, DW - 0.1, gz0), (xl, DY, gz0 / 2), door, 0.01), bx((0.06, DW - 0.1, DHT - 0.05 - gz1), (xl, DY, (gz1 + DHT - 0.05) / 2), door, 0.01),
              bx((0.06, gy0 - (DY - DW / 2 + 0.05), gz1 - gz0), (xl, (gy0 + DY - DW / 2 + 0.05) / 2, (gz0 + gz1) / 2), door, 0.01),
              bx((0.06, (DY + DW / 2 - 0.05) - gy1, gz1 - gz0), (xl, (gy1 + DY + DW / 2 - 0.05) / 2, (gz0 + gz1) / 2), door, 0.01)]
    P += dparts
    P.append(bx((0.01, gy1 - gy0, gz1 - gz0), (xl, (gy0 + gy1) / 2, (gz0 + gz1) / 2), dglass, 0))
    for (a, b, c, d2) in ((0.14, DW + 0.12, 0.08, (DY, DHT + 0.04)),):
        P.append(bx((a, b, c), (xl, d2[0], d2[1]), frame, 0.01))
    for y in (DY - DW / 2 - 0.03, DY + DW / 2 + 0.03): P.append(bx((0.14, 0.07, DHT + 0.08), (xl, y, (DHT + 0.08) / 2), frame, 0.01))
    knob = pmat('ClassKnob', (0.85, 0.75, 0.4), 0.3, 0.9)
    P.append(sph(0.05, (xl + 0.07, DY + 0.45, 1.25), knob, seg=10, ring=6))
    # the HALLWAY STUB behind the door (seen through the window): checker floor, lockers wall 3 m out, a ceiling panel
    hf = T('StubFloor', tiles_tex((0.9, 0.9, 0.86), (0.36, 0.56, 0.78), n=256, cells=4, grout=(0.7, 0.7, 0.68), gw=2, seed=3), 0.35)
    P.append(uvp(bx((3.2, 6.0, 0.1), (xl - 1.66, DY, -0.05), hf, 0), 0.5))
    P.append(bx((3.2, 6.0, 0.1), (xl - 1.66, DY, H + 0.05), ceil, 0)); P.append(bx((1.0, 2.0, 0.02), (xl - 1.6, DY, H - 0.01), lamp, 0))
    lk = pmat('StubLocker', (0.24, 0.45, 0.85), 0.45, 0.35); lkd = mat('StubVent', (0.1, 0.16, 0.3), 0.6)
    lo = mat('StubWallLow', (0.42, 0.72, 0.72), 0.7)
    P.append(bx((0.12, 6.0, H), (xl - 3.3, DY, H / 2), wall, 0)); P.append(bx((0.1, 6.0, 1.3), (xl - 3.22, DY, 0.65), lo, 0))
    for k in range(9):
        y = DY - 2.5 + k * 0.62; P.append(bx((0.5, 0.59, 2.1), (xl - 2.95, y, 1.15), lk, 0.01))
        for j in range(4): P.append(bx((0.01, 0.3, 0.025), (xl - 2.69, y, 1.85 - j * 0.06), lkd, 0))
    for sy in (-1, 1): P.append(bx((3.2, 0.12, H), (xl - 1.66, DY + sy * 3.06, H / 2), wall, 0))
    # THE CHALKBOARD on the back wall + chalk tray + the clock + the alphabet strip
    BY = D / 2 - 0.02
    P.append(bx((4.8, 0.06, 1.6), (0, BY - 0.02, 1.95), bframe, 0.015))
    P.append(quad_or_back('Board', 4.6, 1.42, (0, BY - 0.055, 1.95), board))
    P.append(bx((4.6, 0.12, 0.04), (0, BY - 0.1, 1.17), bframe, 0.01))
    for k, c in enumerate(((1, 1, 1), (1, 0.8, 0.85), (0.8, 0.9, 1))): P.append(rod((-1.5 + k * 0.2, BY - 0.11, 1.205), (-1.42 + k * 0.2, BY - 0.11, 1.205), 0.012, mat('Chalk%d' % k, c, 0.9), 6))
    clk = mat('ClockFace', (0.98, 0.98, 0.96), 0.4); clr = mat('ClockRim', (0.2, 0.22, 0.28), 0.4)
    P.append(K.cyl('clockR', 0.3, 0.06, (3.3, BY - 0.03, 3.05), clr, verts=32, rot=(math.pi / 2, 0, 0)))
    P.append(K.cyl('clockF', 0.26, 0.02, (3.3, BY - 0.065, 3.05), clk, verts=32, rot=(math.pi / 2, 0, 0)))
    P.append(bx((0.025, 0.01, 0.18), (3.3, BY - 0.08, 3.12), clr, 0)); P.append(bx((0.13, 0.01, 0.022), (3.36, BY - 0.08, 3.05), clr, 0))
    abc = text_img(['A a  B b  C c  D d  E e  F f  G g'], 2048, 160, bg=(250, 236, 200), ink=(50, 90, 160), size=96)
    P.append(quad_or_back('ABC', 7.6, 0.6, (0, BY - 0.025, 3.25), T('ABCStrip', abc, 0.8)))
    # posters + a bulletin board on the back wall right of the board, the CLASS PHOTO on the -X wall
    pal = [(0.98, 0.7, 0.4), (0.5, 0.75, 0.98), (0.6, 0.9, 0.6), (0.98, 0.85, 0.4)]
    for k, (x, z) in enumerate(((-3.6, 2.0), (3.6, 2.0))):
        a = np.ones((128, 96, 3), np.float32) * np.array(pal[k], np.float32)
        yy, xx = np.mgrid[0:128, 0:96]
        circ = ((xx - 48) ** 2 + (yy - 70) ** 2) < 26 ** 2; a[circ] = np.array(pal[(k + 2) % 4]) * 0.8
        a[(yy < 28)] = np.array(pal[(k + 1) % 4])
        P.append(quad_or_back('Poster%d' % k, 1.0, 1.3, (x, BY - 0.02, z), T('Poster19_%d' % k, a, 0.8)))
    PX = -W / 2 + 0.005; PYc, PZc, PW, PH = 1.5, 2.15, 1.95, 1.34
    P.append(bx((0.06, PW + 0.16, PH + 0.16), (PX + 0.03, PYc, PZc), bframe, 0.015))
    P.append(bx((0.02, PW + 0.04, PH + 0.04), (PX + 0.06, PYc, PZc), mat('PhotoMat', (0.97, 0.96, 0.92), 0.7), 0))
    photo = quad_x('ClassPhoto', PW, PH, (PX + 0.075, PYc, PZc), T('ClassPhotoImg', class_photo(), 0.5), 1)
    # cubbies on the front wall (-Y) with backpacks; the front wall is its own node ('WallFront') so the lens can hide it
    FW = []
    for (a, b, m) in ((0, DH, dado), (DH, H, wall)): FW.append(uvp(bx((W + 0.24, 0.12, b - a), (0, -D / 2 - 0.06, (a + b) / 2), m, 0), 1.0))
    cub = T('CubbyOak', HK.plank_tex((0.8, 0.62, 0.4), 77, planks=2), 0.6)
    for k in range(8):
        x = -3.5 + k * 1.0
        FW.append(bx((0.95, 0.45, 1.2), (x, -D / 2 + 0.24, 0.6), cub, 0.01))
        bpm = mat('Backpack%d' % k, [(0.85, 0.3, 0.3), (0.3, 0.5, 0.9), (0.95, 0.75, 0.25), (0.4, 0.75, 0.45)][k % 4], 0.7)
        FW.append(bx((0.42, 0.3, 0.5), (x - 0.1, -D / 2 + 0.28, 0.4), bpm, 0.08))
    join(FW, 'WallFront')
    # ceiling light panels
    for x in (-2.5, 2.5):
        for y in (-2.2, 1.6): P.append(bx((1.4, 0.7, 0.03), (x, y, H - 0.02), lamp, 0))
    # THE TEACHER'S STANDING DESK (front-left, near the board): a tall oak desk + apple, books, a mug, papers
    tx_, ty_ = -3.3, 2.6
    P.append(uvp(bx((1.6, 0.8, 0.06), (tx_, ty_, 1.28), oak, 0.015), 1.5))
    P.append(uvp(bx((1.5, 0.05, 0.9), (tx_, ty_ - 0.36, 0.82), oak, 0.01), 1.5))   # modesty panel (faces the class)
    for sx in (-1, 1): P.append(uvp(bx((0.06, 0.72, 1.25), (tx_ + sx * 0.74, ty_, 0.625), oak, 0.01), 1.5))
    apple = mat('Apple', (0.85, 0.12, 0.12), 0.35); P.append(sph(0.07, (tx_ + 0.5, ty_ - 0.2, 1.38), apple, seg=14, ring=10))
    P.append(rod((tx_ + 0.5, ty_ - 0.2, 1.44), (tx_ + 0.51, ty_ - 0.2, 1.48), 0.008, mat('Stem', (0.35, 0.22, 0.1), 0.8), 6))
    for k in range(3): P.append(bx((0.3, 0.22, 0.05), (tx_ - 0.4, ty_ + 0.1, 1.335 + k * 0.05), [mat('TBook%d' % k, c, 0.6) for c in ((0.3, 0.4, 0.8), (0.8, 0.3, 0.3), (0.3, 0.7, 0.4))][k], 0.005))
    P.append(K.lathe('mug', [(0.0, 0.0), (0.05, 0.0), (0.052, 0.11), (0.046, 0.11), (0.044, 0.01), (0.0, 0.01)], mat('Mug', (0.98, 0.8, 0.3), 0.4), segs=18, loc=(tx_ + 0.1, ty_ + 0.15, 1.31)))
    P.append(bx((0.32, 0.24, 0.004), (tx_ + 0.05, ty_ - 0.15, 1.312), mat('Papers', (0.98, 0.98, 0.95), 0.8), 0))
    # a globe on a cubby top right of the board + a waste bin
    P.append(K.lathe('gstand', [(0.0, 0.0), (0.12, 0.0), (0.03, 0.05), (0.02, 0.3), (0.0, 0.3)], bframe, segs=16, loc=(4.3, 3.9, 0.0)))
    P.append(bx((0.9, 0.5, 0.9), (4.3, 4.1, 0.45), cub, 0.01))
    g = np.ones((64, 128, 3), np.float32) * np.array([0.3, 0.55, 0.9], np.float32); g[(HK.pn(64, 128, 4, 6, 9) > 0.4)] = np.array([0.45, 0.75, 0.35])
    P.append(sph(0.22, (4.3, 4.1, 1.32), T('Globe', g, 0.4), seg=24, ring=14))
    P.append(K.lathe('bin', [(0.0, 0.0), (0.16, 0.0), (0.2, 0.45), (0.18, 0.45), (0.14, 0.02), (0.0, 0.02)], mat('Bin', (0.4, 0.55, 0.8), 0.6), segs=18, loc=(-4.4, 3.8, 0.0)))
    join(P, 'Classroom')
    node_empty('Teacher', (tx_, ty_ + 0.75, 0)); node_empty('DoorOut', (xl - 1.4, DY - 0.2, 0)); node_empty('PhotoCam', (0, -3.6, 1.7))
    node_empty('Lineup', (0, 2.4, 0)); node_empty('DoorIn', (xl + 0.7, DY, 0))
    done('t19_classroom')

def quad_or_back(name, w, h, loc, m):
    """a textured quad facing -Y (into the room from the back wall at +Y)."""
    return quad(name, w, h, loc, m)

# ================================================================== THE SCHOOL BUS INTERIOR
def bus():
    reset()
    L, W, H = 12.0, 3.2, 3.0
    floor = T('BusFloor', rubber_tex(), 0.8); wallM = mat('BusWall', (0.97, 0.93, 0.82), 0.6); ceil = mat('BusCeiling', (0.98, 0.96, 0.9), 0.7)
    yellow = mat('BusYellow', (0.98, 0.76, 0.12), 0.45); seatM = T('BusSeatVinyl', np.clip(np.ones((64, 64, 3)) * np.array([0.22, 0.52, 0.32]) * (0.97 + 0.03 * HK.pn(64, 64, 6, 6, 2)[..., None]), 0, 1), 0.4)
    seatPipe = mat('BusSeatPiping', (0.15, 0.38, 0.22), 0.5)
    steel = pmat('BusSteel', (0.8, 0.8, 0.84), 0.25, 0.9); dark = mat('BusDark', (0.12, 0.12, 0.14), 0.6)
    chainM = pmat('Chain19', (0.62, 0.62, 0.66), 0.35, 0.95); lockM = pmat('Padlock', (0.85, 0.66, 0.2), 0.3, 0.9)
    rubber = mat('BusRubber', (0.08, 0.08, 0.09), 0.7); strapM = mat('BusStrap', (0.12, 0.12, 0.14), 0.6)
    P = [uvp(bx((W, L, 0.1), (0, 0, -0.05), floor, 0), 0.6), bx((W, L, 0.1), (0, 0, H + 0.05), ceil, 0)]
    # the ceiling: an arched look with ribs
    for y in np.arange(-L / 2 + 0.5, L / 2, 1.0): P.append(bx((W, 0.06, 0.05), (0, y, H - 0.02), wallM, 0.01))
    # the side walls: low wall to the window sill (1.1), window band (1.1 .. 2.2) with posts every 1.0, the upper band
    WS, WH = 1.1, 2.25
    winY = np.arange(-L / 2 + 1.6, L / 2 - 1.4, 1.05)
    for sx in (-1, 1):
        x = sx * (W / 2 + 0.06)
        P.append(bx((0.12, L, WS), (x, 0, WS / 2), wallM, 0)); P.append(bx((0.12, L, H - WH), (x, 0, (WH + H) / 2), wallM, 0))
        P.append(bx((0.03, L, 0.12), (sx * W / 2, 0, 0.06), dark, 0))
        ys = list(winY - 0.525) + [winY[-1] + 0.525]
        for y in ys: P.append(bx((0.14, 0.1, WH - WS), (x, y, (WS + WH) / 2), wallM, 0.01))
        P.append(bx((0.14, ys[0] + L / 2, WH - WS), (x, (-L / 2 + ys[0]) / 2, (WS + WH) / 2), wallM, 0))
        P.append(bx((0.14, L / 2 - ys[-1], WH - WS), (x, (L / 2 + ys[-1]) / 2, (WS + WH) / 2), wallM, 0))
        for z in (WS, WH): P.append(bx((0.1, L, 0.05), (sx * (W / 2 - 0.01), 0, z), steel, 0.01))
        for y in winY: P.append(bx((0.04, 1.0, 0.04), (sx * (W / 2 + 0.02), y, (WS + WH) / 2 + 0.12), steel, 0.005))   # the window split
        # grab rail along the ceiling + hanging straps
        P.append(rod((sx * 0.75, -L / 2 + 1.0, H - 0.25), (sx * 0.75, L / 2 - 1.8, H - 0.25), 0.025, steel, 10))
        for y in np.arange(-L / 2 + 1.4, L / 2 - 1.8, 0.7):
            P.append(bx((0.04, 0.03, 0.32), (sx * 0.75, y, H - 0.42), strapM, 0.005))
            P.append(ring_mesh('loop', 0.07, 0.014, (0, 0, 0), strapM, seg=16, ring=6)); P[-1].rotation_euler = (0, math.pi / 2, 0); apply(P[-1]); P[-1].location = (sx * 0.75, y, H - 0.64); apply(P[-1])
    # the back wall (-Y) with the emergency door
    P.append(bx((W + 0.24, 0.12, H), (0, -L / 2 - 0.06, H / 2), wallM, 0))
    P.append(bx((1.2, 0.04, 2.4), (0, -L / 2 + 0.02, 1.25), mat('EmergDoor', (0.85, 0.82, 0.72), 0.5), 0.01))
    P.append(bx((0.9, 0.03, 0.7), (0, -L / 2 + 0.05, 1.9), emat('BusBackPane', (0.85, 0.92, 1.0), 1.2), 0))
    P.append(bx((0.5, 0.06, 0.06), (0.3, -L / 2 + 0.08, 1.3), mat('EmergHandle', (0.85, 0.15, 0.15), 0.4), 0.01))
    # SEATS: 6 rows each side, each a green vinyl bench (seat cushion + tall back), steel legs to the floor + CHAINS + PADLOCKS
    SW = 1.15; rows = np.arange(-L / 2 + 1.3, L / 2 - 2.5, 1.12)
    for sx in (-1, 1):
        cx = sx * (W / 2 - 0.1 - SW / 2)
        for k, y in enumerate(rows):
            P.append(bx((SW, 0.55, 0.16), (cx, y, 0.64), seatM, 0.05))                        # cushion (top 0.72)
            P.append(bx((SW, 0.16, 0.85), (cx, y - 0.3, 1.1), seatM, 0.06))                    # back (top 1.53)
            P.append(rod((cx - SW / 2 + 0.02, y - 0.3, 1.53), (cx + SW / 2 - 0.02, y - 0.3, 1.53), 0.035, steel, 10))   # grab bar
            P.append(bx((SW + 0.02, 0.02, 0.05), (cx, y - 0.39, 1.44), seatPipe, 0.005))
            # the frame: an aisle leg + a wall bracket
            ax = cx - sx * (SW / 2 - 0.1)
            P.append(rod((ax, y + 0.0, 0.56), (ax, y + 0.0, 0.02), 0.03, steel, 10)); P.append(bx((0.16, 0.5, 0.04), (ax, y, 0.02), steel, 0.01))
            P.append(bx((SW - 0.1, 0.06, 0.06), (cx, y, 0.54), steel, 0.01))
            # CHAINS: from the leg + the far end of the frame down to eye bolts in the floor, a padlock on each
            for (px, py, fx, fy) in ((ax, y + 0.1, ax - sx * 0.05, y + 0.42), (cx + sx * (SW / 2 - 0.12), y + 0.02, cx + sx * (SW / 2 - 0.3), y + 0.4)):
                P += chain((px, py, 0.5), (fx, fy, 0.05), chainM, link=0.11, r=0.017)
                P.append(ring_mesh('eye', 0.04, 0.012, (0, 0, 0), chainM, seg=14, ring=6)); P[-1].rotation_euler = (math.pi / 2, 0, 0); apply(P[-1]); P[-1].location = (fx, fy, 0.045); apply(P[-1])
                P.append(disc('eyeplate', 0.06, 0.06, 0.012, (fx, fy, 0.006), chainM, verts=16))
                P += padlock(((px + fx) / 2, (py + fy) / 2 - 0.03, 0.27), lockM, steel, 1.9)
    # THE DRIVER'S STATION (front, +Y): a platform, the dash, the big flat wheel on a column, a lever, the windshield opening
    FY = L / 2
    P.append(bx((W + 0.24, 0.12, 1.25), (0, FY + 0.06, 0.625), yellow, 0))                                # front wall under the windshield
    P.append(bx((W + 0.24, 0.12, H - 2.55), (0, FY + 0.06, (2.55 + H) / 2), yellow, 0))                     # header
    for sx in (-1, 1): P.append(bx((0.16, 0.14, 1.3), (sx * (W / 2 - 0.02), FY + 0.06, 1.9), dark, 0.02))   # A-pillars
    P.append(bx((0.06, 0.14, 1.3), (0.0, FY + 0.06, 1.9), dark, 0.02))                                      # the centre split
    P.append(uvp(bx((W - 0.2, 0.7, 0.3), (0, FY - 0.4, 1.12), dark, 0.05), 1.0))                             # the dash
    gauges = mat('Gauge', (0.95, 0.95, 0.9), 0.3)
    for k in range(3): P.append(K.cyl('gauge', 0.07, 0.02, (-0.9 + k * 0.18, FY - 0.74, 1.24), gauges, verts=20, rot=(math.pi / 2 - 0.5, 0, 0)))
    wx, wy_ = -0.85, FY - 1.05
    P.append(rod((wx, wy_ + 0.35, 0.2), (wx, wy_, 1.25), 0.05, dark, 12))                                   # the column
    wheel = ring_mesh('wheel', 0.33, 0.03, (0, 0, 0), rubber, seg=40, ring=8)
    wheel.rotation_euler = (-0.35, 0, 0); apply(wheel); wheel.location = (wx, wy_, 1.3); apply(wheel); P.append(wheel)
    for a in (0, 2.1, 4.2): P.append(rod((wx, wy_, 1.3), (wx + 0.31 * math.cos(a), wy_ + 0.31 * math.sin(a) * math.cos(0.35), 1.3 + 0.31 * math.sin(a) * math.sin(-0.35)), 0.015, dark, 6))
    P.append(rod((0.1, FY - 0.9, 0.9), (0.15, FY - 1.05, 1.35), 0.02, steel, 6)); P.append(sph(0.05, (0.15, FY - 1.05, 1.37), mat('LeverKnob', (0.85, 0.15, 0.15), 0.3), seg=10, ring=6))
    P.append(bx((1.3, 1.4, 0.18), (wx, FY - 1.1, 0.09), dark, 0.02))                                        # the driver's floor plate
    # the stop sign on the left outside (folded), the mirror inside
    P.append(bx((0.5, 0.08, 0.14), (0, FY - 0.2, 2.45), steel, 0.03)); P.append(bx((0.46, 0.04, 0.12), (0, FY - 0.25, 2.45), mat('BusMirror', (0.75, 0.82, 0.88), 0.05), 0.02))
    # the door stairwell (front right, +X): two steps down + a folding door
    P.append(bx((0.9, 1.1, 0.1), (W / 2 - 0.5, FY - 1.0, -0.15), floor, 0.0))
    P.append(bx((0.06, 1.0, 2.3), (W / 2 + 0.02, FY - 1.0, 1.15), mat('BusDoorPane', (0.8, 0.9, 1.0), 0.1), 0.0))
    P.append(rod((W / 2 - 0.9, FY - 1.5, 0.0), (W / 2 - 0.9, FY - 1.5, 2.3), 0.025, steel, 8))
    # a yellow band along the inside top of the windows (the school-bus colour reads inside)
    for sx in (-1, 1): P.append(bx((0.04, L - 0.4, 0.14), (sx * (W / 2 - 0.02), 0, WH + 0.12), yellow, 0.005))
    join(P, 'Bus')
    node_empty('Driver', (wx, FY - 1.6, 0)); node_empty('WheelC', (wx, wy_, 1.3))
    for k, y in enumerate((1.8, 0.4, -1.2, -2.8)): node_empty('Aisle%d' % k, (0.0, y, 0))
    done('t19_bus')

# ================================================================== THE DOG'S SPOT
def dogbed():
    reset()
    fab = T('DogBedFabric', np.clip(np.ones((128, 128, 3)) * np.array([0.42, 0.52, 0.72]) * (0.86 + 0.14 * HK.pn(128, 128, 40, 40, 3)[..., None]), 0, 1), 0.95)   # soft blue fleece
    cush = mat('DogBedCushion', (0.95, 0.9, 0.82), 0.95); bone = mat('ChewBone', (0.98, 0.95, 0.86), 0.6); steel = pmat('DogBowl', (0.8, 0.82, 0.86), 0.25, 0.9)
    wat = mat('BowlWater', (0.5, 0.72, 0.88), 0.05)
    P = [ring_mesh('rim', 0.86, 0.22, (0, 0, 0.2), fab, sy=0.84, seg=44, ring=14)]
    c = disc('cushion', 0.86, 0.72, 0.16, (0, 0, 0.11), cush, verts=44, bev=0.05); P.append(c)   # cushion top 0.19
    P.append(disc('base', 1.06, 0.9, 0.04, (0, 0, 0.02), fab, verts=44))
    P.append(rod((1.2, -0.62, 0.04), (1.45, -0.7, 0.04), 0.03, bone, 8))
    for (x, y) in ((1.2, -0.62), (1.45, -0.7)):
        for d in (-1, 1): P.append(sph(0.045, (x + d * 0.0, y + d * 0.04, 0.045), bone, seg=10, ring=6))
    P.append(K.lathe('bowl', [(0.0, 0.0), (0.16, 0.0), (0.2, 0.09), (0.19, 0.09), (0.14, 0.015), (0.0, 0.015)], steel, segs=28, loc=(-1.3, -0.45, 0)))
    P.append(disc('water', 0.16, 0.16, 0.005, (-1.3, -0.45, 0.07), wat, verts=24))
    join(P, 'DogBed')
    done('t19_dogbed')

if __name__ == '__main__':
    ALL = ['toilet', 'tall_table', 'standing_desk', 'classroom', 'bus', 'dogbed']
    for k in (sys.argv[1:] or ALL): globals()[k]()
