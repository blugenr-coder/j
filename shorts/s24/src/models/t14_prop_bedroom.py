# #14 PROPS: THE KIDS' BEDROOM (lines 5, 9, 12, 13, 38: "nothing marks the bed as Mia's", REDO_PLAN V12). Dressing for
# home14.js's shared room (gd_upstairs): it has to read as two kids' room, with Mia's side clearly hers.
#   t14_prop_bunting_mia  pink / cream pennant bunting 1.9 wide that spells M I A on its three middle flags, two little star
#                         flags each side; origin = the middle of the string (hang it on the wall over her headboard; faces -Y)
#   t14_prop_fairy_lights a 2.4 m sagging string of warm bulbs ('LampGlass': the engine lights them at night); origin = the left
#                         hook, the string runs along +X
#   t14_prop_wall_shelf   a 1.2 m wall shelf on two brackets: books (leaning and stacked), a little BLUE TOY DRAGON (a wink at
#                         the ending), a rocket, a jar of crayons; origin = the back edge middle at the shelf top (faces -Y)
#   t14_prop_toys         floor toys round the rug (1.6 x 1.2): a stack of lettered wooden blocks, a toy train (engine + 2 cars),
#                         a striped ball, a spinning top
#   t14_prop_dollhouse    Mia's dollhouse 0.9 wide x 1.05 tall: open front (rooms, tiny bed, table), pink roof, a chimney
#   t14_prop_rug_round    a round braided rug 1.8 across in pinks and creams (Mia's side)
#   t14_prop_kid_lamp     a bedside mushroom lamp 0.45 tall (the cap = 'LampGlass')
# Run: python3 src/models/t14_prop_bedroom.py [name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_prop_kit import *

def flag_tex(letter, bg, fg, W=128, H=160):
    img = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(img)
    for k in range(0, W, 16): d.line([(k, 0), (k, H)], fill=tuple(max(0, c - 14) for c in bg), width=2)   # fabric stripe
    if letter == '*':
        cx, cy, r = W / 2, H * 0.35, 30; pts = []
        for k in range(10): a = -math.pi / 2 + k * math.pi / 5; rr = r if k % 2 == 0 else r * 0.45; pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        d.polygon(pts, fill=fg)
    elif letter:
        f = ImageFont.truetype(FONT, 84); w = d.textlength(letter, font=f); d.text(((W - w) / 2, 10), letter, font=f, fill=fg)
    return np.asarray(img).astype(np.float32) / 255

def build_bunting():
    fresh(); ST = pmat('String', (0.95, 0.92, 0.85), 0.9)
    W = 1.9; n = 7; flags = ['*', '', 'M', 'I', 'A', '', '*']
    cols = [(244, 168, 190), (250, 236, 214), (236, 112, 150), (250, 236, 214), (236, 112, 150), (250, 236, 214), (244, 168, 190)]
    pts = sag_pts((-W / 2, 0, 0), (W / 2, 0, 0), 0.16, 24); wire('str', pts, 0.008, ST, 5)
    for k in range(n):
        t = (k + 0.5) / n; x = -W / 2 + W * t; z = -0.16 * 4 * t * (1 - t)
        fg = (120, 40, 70) if cols[k][0] > 245 else (255, 250, 240)
        m = tmat(f'Flag{k}', f'flag_{k}_{flags[k] or "_"}', lambda k=k, fg=fg: flag_tex(flags[k], cols[k], fg), 0.95)
        o = decal(f'flag{k}', [(-0.12, 0), (0.12, 0), (0, -0.3)], m, (x, -0.005, z + 0.01))
        o.rotation_euler.x = 0.06
        # back face so it shows from both sides
        b = decal(f'flagb{k}', [(-0.12, 0), (0.12, 0), (0, -0.3)], m, (x, 0.0, z + 0.01)); b.rotation_euler.z = math.pi
    for s in (-1, 1): blob(f'pin{s}', 0.02, (s * W / 2, 0, 0), ST)
    join_all('t14_prop_bunting_mia'); done('t14_prop_bunting_mia')

def build_lights():
    fresh(); WR = pmat('LightWire', (0.12, 0.25, 0.12), 0.6); BU = lampglass(); CAP = pmat('BulbCap', (0.2, 0.5, 0.25), 0.5)
    L = 2.4; pts = sag_pts((0, 0, 0), (L, 0, 0), 0.22, 30); wire('w', pts, 0.006, WR, 4)
    for k in range(13):
        t = (k + 0.5) / 13; x = L * t; z = -0.22 * 4 * t * (1 - t)
        cyl(f'cap{k}', 0.014, 0.03, (x, 0, z - 0.02), CAP, verts=8); blob(f'b{k}', 0.028, (x, 0, z - 0.055), BU, scale=(1, 1, 1.35), seg=10, rings=6)
    join_all('t14_prop_fairy_lights'); done('t14_prop_fairy_lights')

def book(tag, loc, size, M, rz=0.0, ry=0.0):
    o = box(tag, size, loc, M, bevel=0.006, segs=1); o.rotation_euler = (0, ry, rz); return o

def toy_dragon(tag, loc, s, BL, BL2, WH, BK):
    x, y, z = loc
    blob(tag + 'body', 0.06 * s, (x, y, z + 0.06 * s), BL, scale=(1.4, 1, 1))
    blob(tag + 'belly', 0.045 * s, (x, y - 0.03 * s, z + 0.055 * s), BL2, scale=(1.2, 0.6, 0.9))
    blob(tag + 'head', 0.045 * s, (x - 0.07 * s, y - 0.01 * s, z + 0.13 * s), BL, scale=(1.3, 1, 1))
    for sx in (-1, 1):
        blob(tag + f'eye{sx}', 0.014 * s, (x - 0.1 * s, y - 0.035 * s, z + 0.15 * s + sx * 0.0), WH); blob(tag + f'pup{sx}', 0.007 * s, (x - 0.105 * s, y - 0.046 * s, z + 0.15 * s), BK)
        o = decal(tag + f'wing{sx}', [(0, 0), (0.08 * s, 0.02 * s), (0.1 * s, 0.08 * s), (0.02 * s, 0.05 * s)], BL2, (x + 0.01 * s, y + sx * 0.04 * s, z + 0.1 * s)); o.rotation_euler = (sx * 0.6, 0, 0)
        blob(tag + f'leg{sx}', 0.02 * s, (x + 0.02 * s, y + sx * 0.04 * s, z + 0.01 * s), BL)
    tube(tag + 'tail', [(x + 0.07 * s, y, z + 0.05 * s), (x + 0.13 * s, y + 0.02 * s, z + 0.03 * s), (x + 0.17 * s, y - 0.01 * s, z + 0.07 * s)], 0.018 * s, BL, verts=8, rfn=lambda u: 0.02 * s * (1 - 0.7 * u))
    for k in range(2): blob(tag + f'horn{k}', 0.01 * s, (x - 0.06 * s, y + (k - 0.5) * 0.04 * s, z + 0.18 * s), BL2, scale=(0.6, 0.6, 1.6))

def build_shelf():
    fresh(); WD = wood('ShelfWood', (0.86, 0.80, 0.70), 81, 1); BRK = pmat('Bracket', (0.85, 0.82, 0.76), 0.5)
    BM = [pmat(f'Book{k}', c, 0.7) for k, c in enumerate(((0.75, 0.22, 0.2), (0.22, 0.42, 0.7), (0.9, 0.72, 0.2), (0.3, 0.6, 0.35), (0.55, 0.3, 0.6), (0.92, 0.5, 0.25)))]
    BL = pmat('ToyBlue', (0.18, 0.42, 0.85), 0.5); BL2 = pmat('ToyBlueLight', (0.55, 0.75, 0.98), 0.5); WH = pmat('ToyWhite', (0.97, 0.97, 0.97), 0.4); BK = pmat('ToyBlack', (0.05, 0.05, 0.05), 0.4)
    RK = pmat('RocketRed', (0.85, 0.18, 0.16), 0.4); RW = pmat('RocketWhite', (0.94, 0.94, 0.94), 0.4); GL = pmat('JarGlass', (0.82, 0.88, 0.92), 0.1)
    W, D = 1.2, 0.26
    box('board', (W, D, 0.05), (0, -D / 2, -0.025), WD, bevel=0.01, segs=1)
    for sx in (-1, 1): prism(f'br{sx}', [(0, 0), (0.0, -0.22), (0.04, -0.22), (0.2, -0.04), (0.2, 0)], 0.03, BRK, loc=(sx * 0.42, -0.0, -0.05), rotz=-math.pi / 2 if sx > 0 else -math.pi / 2)
    x = -0.55
    for k in range(7):
        h = 0.18 + 0.06 * ((k * 37) % 5) / 4; w = 0.035 + 0.012 * (k % 3)
        book(f'bk{k}', (x, -0.12, h / 2), (w, 0.15, h), BM[k % 6], ry=(0.25 if k == 6 else 0)); x += w + 0.004
    for k in range(3): book(f'st{k}', (0.42, -0.12, 0.02 + k * 0.035), (0.2 - k * 0.02, 0.15, 0.03), BM[(k + 2) % 6], rz=k * 0.2)
    toy_dragon('dr', (0.12, -0.13, 0.0), 1.15, BL, BL2, WH, BK)
    # rocket
    lth('rocket', [(0.0, 0.0), (0.035, 0.0), (0.04, 0.12), (0.03, 0.2), (0.0, 0.25)], RW, 16, loc=(-0.12, -0.12, 0.02))
    for k in range(3): o = prism(f'fin{k}', [(0, 0), (0.05, 0), (0.0, 0.07)], 0.008, RK, loc=(-0.12, -0.12, 0.02), rotz=k * 2.09); o.location.x += 0.035 * math.cos(k * 2.09 + math.pi / 2); o.location.y += 0.035 * math.sin(k * 2.09 + math.pi / 2)
    cyl('rnose', 0.032, 0.03, (-0.12, -0.12, 0.2), RK, verts=16)
    # jar of crayons
    cyl('jar', 0.045, 0.11, (0.5, -0.1, 0.075), GL, verts=16)
    for k in range(6): rod(f'cr{k}', (0.5 + 0.02 * math.cos(k), -0.1 + 0.02 * math.sin(k), 0.06), (0.5 + 0.03 * math.cos(k), -0.1 + 0.03 * math.sin(k), 0.19), 0.008, BM[k % 6], 6)
    join_all('t14_prop_wall_shelf'); done('t14_prop_wall_shelf')

def block_tex(letter, col, W=128):
    img = Image.new('RGB', (W, W), (236, 220, 186)); d = ImageDraw.Draw(img)
    d.rectangle([10, 10, W - 11, W - 11], outline=col, width=8); f = ImageFont.truetype(FONT, 70); w = d.textlength(letter, font=f); d.text(((W - w) / 2, 18), letter, font=f, fill=col)
    return np.asarray(img).astype(np.float32) / 255

def build_toys():
    fresh(); R = rng(91)
    letters = [('A', (200, 50, 40)), ('B', (40, 90, 190)), ('C', (40, 150, 70)), ('D', (220, 150, 20)), ('M', (200, 60, 130)), ('Z', (90, 60, 170))]
    for k, (ch, col) in enumerate(letters):
        m = tmat(f'Block{ch}', f'block_{ch}', lambda ch=ch, col=col: block_tex(ch, col), 0.7)
        pos = [(-0.5, 0.0, 0.07), (-0.36, 0.02, 0.07), (-0.43, 0.01, 0.21), (-0.2, -0.25, 0.07), (-0.62, -0.22, 0.07), (-0.43, 0.0, 0.35)][k]
        o = box(f'blk{ch}', (0.14, 0.14, 0.14), pos, m, bevel=0.012, segs=2); o.rotation_euler.z = R.random() * 0.6 - 0.3
    # the train: engine + two cars + wheels
    RD = pmat('TrainRed', (0.85, 0.18, 0.14), 0.45); YE = pmat('TrainYellow', (0.95, 0.75, 0.15), 0.45); BLU = pmat('TrainBlue', (0.2, 0.42, 0.85), 0.45); BK = pmat('Wheel', (0.08, 0.08, 0.08), 0.5)
    ex, ey = 0.25, 0.25
    box('eng', (0.3, 0.16, 0.12), (ex, ey, 0.1), RD, bevel=0.02); box('cab', (0.12, 0.16, 0.12), (ex + 0.1, ey, 0.21), RD, bevel=0.02); box('roof', (0.16, 0.19, 0.025), (ex + 0.1, ey, 0.28), BK, bevel=0.008, segs=1)
    rot(cyl('boiler', 0.06, 0.18, (ex - 0.05, ey, 0.17), YE, verts=16), 0, math.pi / 2, 0); cyl('stack', 0.025, 0.08, (ex - 0.1, ey, 0.25), BK, verts=10)
    for c, (dx, M) in enumerate(((0.38, YE), (0.7, BLU))):
        box(f'car{c}', (0.26, 0.16, 0.1), (ex + dx, ey, 0.09), M, bevel=0.02); box(f'cargo{c}', (0.18, 0.12, 0.06), (ex + dx, ey, 0.17), RD if c else BLU, bevel=0.015, segs=1)
    for k, dx in enumerate((-0.1, 0.1, 0.3, 0.46, 0.62, 0.78)):
        for s in (-1, 1): rot(cyl(f'wh{k}{s}', 0.04, 0.02, (ex + dx, ey + s * 0.085, 0.04), BK, verts=12), math.pi / 2, 0, 0)
    # the ball (striped) and a top
    BT = tmat('BallStripes', 'ball', lambda: np.repeat(np.array([[(0.92, 0.2, 0.2) if (i // 16) % 2 else (0.98, 0.95, 0.9) for i in range(128)]]), 64, axis=0), 0.4)
    o = surf('ball', 12, 24, lambda u, v: (0.65 + 0.13 * math.sin(math.pi * u) * math.cos(2 * math.pi * v), -0.3 + 0.13 * math.sin(math.pi * u) * math.sin(2 * math.pi * v), 0.13 - 0.13 * math.cos(math.pi * u)), BT, UV=lambda u, v: (v, u))
    lth('top', [(0.0, 0.0), (0.03, 0.02), (0.09, 0.08), (0.06, 0.12), (0.015, 0.13), (0.012, 0.2), (0.0, 0.2)], BLU, 20, loc=(-0.05, -0.45, 0))
    join_all('t14_prop_toys'); done('t14_prop_toys')

def build_dollhouse():
    fresh(); WL = pmat('DollWall', (0.98, 0.93, 0.86), 0.7); RF = pmat('DollRoof', (0.9, 0.45, 0.6), 0.6); TR = pmat('DollTrim', (0.95, 0.95, 0.95), 0.5)
    FL = wood('DollFloor', (0.72, 0.52, 0.32), 92, 4); WP = tmat('DollPaper', 'dollpaper', lambda: tex_fabric(64, (0.98, 0.82, 0.86), (0.96, 0.7, 0.78), 93, check=8), 0.8)
    BD = pmat('DollBed', (0.5, 0.7, 0.95), 0.8); TB = pmat('DollTable', (0.6, 0.38, 0.2), 0.7)
    W, D = 0.9, 0.42
    box('base', (W + 0.06, D + 0.04, 0.05), (0, 0, 0.025), TR, bevel=0.01, segs=1)
    for z in (0.05, 0.42): box(f'floor{z}', (W, D, 0.03), (0, 0, z + 0.015), FL, bevel=0.005, segs=1)
    box('back', (W, 0.03, 0.75), (0, D / 2 - 0.015, 0.425), WP, bevel=0.005, segs=1)
    for sx in (-1, 0, 1): box(f'side{sx}', (0.03, D, 0.75), (sx * (W / 2 - 0.015) if sx else 0.0, 0, 0.425), WL, bevel=0.005, segs=1)
    prism('roofL', [(-W / 2 - 0.06, 0.78), (0, 1.12), (0, 1.07), (-W / 2 - 0.0, 0.76)], D + 0.08, RF)
    prism('roofR', [(W / 2 + 0.06, 0.78), (0, 1.12), (0, 1.07), (W / 2, 0.76)], D + 0.08, RF)
    prism('gable', [(-W / 2, 0.8), (W / 2, 0.8), (0, 1.08)], 0.03, WL, loc=(0, D / 2 - 0.015, 0))
    box('chim', (0.08, 0.08, 0.16), (0.22, 0.05, 1.04), RF, bevel=0.01, segs=1)
    # tiny furniture: a bed upstairs, a table + two chairs downstairs
    box('bed', (0.24, 0.14, 0.06), (-0.2, 0.05, 0.48), BD, bevel=0.01, segs=1); box('pil', (0.06, 0.1, 0.03), (-0.3, 0.05, 0.52), TR, bevel=0.01, segs=1)
    box('table', (0.14, 0.1, 0.01), (0.2, 0.05, 0.16), TB, bevel=0.003, segs=1); cyl('tleg', 0.012, 0.09, (0.2, 0.05, 0.11), TB, verts=8)
    for s in (-1, 1): box(f'ch{s}', (0.05, 0.05, 0.06), (0.2 + s * 0.1, 0.05, 0.1), TB, bevel=0.005, segs=1)
    join_all('t14_prop_dollhouse'); done('t14_prop_dollhouse')

def build_rug():
    fresh(); n = 9; cols = [(0.94, 0.62, 0.72), (0.98, 0.92, 0.84), (0.86, 0.42, 0.56), (0.98, 0.92, 0.84), (0.95, 0.75, 0.55)]
    ms = [pmat(f'Braid{k}', c, 0.95) for k, c in enumerate(cols)]
    for k in range(n):
        r = 0.1 + k * 0.1; tube(f'ring{k}', [(r * math.cos(2 * math.pi * j / 48), r * math.sin(2 * math.pi * j / 48), 0.022) for j in range(49)], 0.05, ms[k % len(ms)], verts=6)
    cyl('centre', 0.1, 0.03, (0, 0, 0.015), ms[0], verts=16)
    join_all('t14_prop_rug_round'); done('t14_prop_rug_round')

def build_lamp():
    fresh(); ST = pmat('LampStem', (0.98, 0.95, 0.88), 0.5); CAP = lampglass(); DOT = pmat('LampDots', (1.0, 1.0, 1.0), 0.6)
    lth('stem', [(0.0, 0.0), (0.1, 0.0), (0.09, 0.03), (0.05, 0.08), (0.045, 0.24), (0.0, 0.24)], ST, 20)
    lth('cap', [(0.0, 0.22), (0.2, 0.22), (0.19, 0.28), (0.14, 0.36), (0.07, 0.41), (0.0, 0.43)], CAP, 28)
    for k in range(6): a = k * 1.05; blob(f'dot{k}', 0.025, (0.13 * math.cos(a), 0.13 * math.sin(a), 0.33), DOT, scale=(1, 1, 0.4))
    join_all('t14_prop_kid_lamp'); done('t14_prop_kid_lamp')

ALL = {'t14_prop_bunting_mia': build_bunting, 't14_prop_fairy_lights': build_lights, 't14_prop_wall_shelf': build_shelf, 't14_prop_toys': build_toys,
       't14_prop_dollhouse': build_dollhouse, 't14_prop_rug_round': build_rug, 't14_prop_kid_lamp': build_lamp}
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if not a.startswith('-')] or list(ALL)
    for n in want: ALL[n]()
