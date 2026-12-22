# boat2 kitchen kit (docs/ASSETS.md 4.9). Blender Z up, FRONT -Y (three +Z), origin on the floor. Run: python3 bt2_kitchen.py [names]
#   bt2_kitchen_table    farmhouse table 2.4 x 1.4, top at 1.25 (act1 TABLE_H: pancakes go at KT + (0.55, 1.25, 0.55)),
#                        knife-marked oak top, green/cream check runner, salt + pepper, milk jug, two mugs, fruit bowl.
#                        Empties PlateSpot (three +0.55, +0.55), SeatDad, SeatDan. Placed at MAP.KitchenTable, ry 0.
#   bt2_kitchen_counter  5 u run along the back wall (origin = floor at the wall, x centre): cream painted cabinets with brass
#                        knobs, oak worktop (top 1.03), a white Belfast sink with a tap at local x +0.2 (under the room window
#                        when placed at KIT x 1.6), a jar shelf, hanging copper pans, a check tea towel, bread board + loaf.
#                        (act1 brings the stove + kettle + pan at KL(-3.6, 0, -3.7), left of this run.)
#   bt2_raincoat_hook    wall coat board (centre 3.1 high, 2.0 wide) with 3 iron hooks; DadCoat (yellow raincoat + sou'wester,
#                        middle hook: hidden from the morning on = the empty hook of line 13), Mom's mauve cardigan, a striped
#                        scarf. Placed at KL(-4.4, 0, -4.42), ry 0.
from bt2kit import *
import bmesh

S_ = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))

def check_arr(size=256, a=(0.93, 0.89, 0.78), b=(0.24, 0.45, 0.30), n=8):
    yy, xx = np.mgrid[0:size, 0:size] / size
    sx = (np.floor(xx * n) % 2); sy = (np.floor(yy * n) % 2)
    k = (sx + sy) / 2                                              # 0 cream, 0.5 one band, 1 crossing
    col = np.array(a)[None, None] * (1 - k[..., None]) + np.array(b)[None, None] * k[..., None]
    weave = 0.92 + 0.08 * np.sin(xx * size * 1.6) * np.sin(yy * size * 1.6)
    return np.clip(col * weave[..., None] * (0.95 + 0.1 * fbm(size, 5, (8, 16, 32)))[..., None], 0, 1)

def top_arr():
    a = wood_arr((0.62, 0.44, 0.27), 71, 512, 0.7, 0.1); r = np.random.default_rng(7)
    img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for _ in range(70):                                            # knife marks: short pale/dark nicks
        x, y = r.uniform(0, 512, 2); L = r.uniform(8, 40); ang = r.uniform(0, PI)
        d.line([(x, y), (x + L * math.cos(ang), y + L * math.sin(ang))], fill=(70, 46, 28) if r.random() < 0.5 else (196, 160, 120), width=1)
    for _ in range(5):                                             # mug rings
        x, y = r.uniform(60, 450, 2); rr = r.uniform(18, 26); d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=(92, 62, 38), width=2)
    return np.asarray(img).astype(np.float32) / 255

def knit_arr(base, size=256, sd=3):
    yy, xx = np.mgrid[0:size, 0:size] / size
    rib = 0.75 + 0.25 * np.abs(np.sin(xx * PI * 40)); st = 0.9 + 0.1 * np.sin(yy * PI * 90 + np.sin(xx * PI * 40) * 2)
    return np.clip(np.array(base)[None, None] * (rib * st)[..., None] * (0.92 + 0.15 * fbm(size, sd, (8, 16)))[..., None], 0, 1)

def stripes_arr(cols, n=12, size=128):
    yy = np.mgrid[0:size, 0:size][0] / size; k = (np.floor(yy * n) % len(cols)).astype(int)
    c = np.array(cols)[k]; return np.clip(c * (0.9 + 0.1 * fbm(size, 4, (8, 16)))[..., None], 0, 1)

def paint_arr(base, size=256, sd=2):
    return np.clip(np.array(base)[None, None] * (0.94 + 0.08 * fbm(size, sd, (8, 16, 32)))[..., None], 0, 1)

def mug(name, x, y, z, glaze, band, ry=0.0):
    prof = [(0.0, 0.0), (0.075, 0.0), (0.082, 0.01), (0.085, 0.17), (0.078, 0.175), (0.072, 0.02), (0.0, 0.02)]
    o = lathe(name, prof, glaze, 24); o.location = (x, y, z)
    b = cyl(name + 'Band', 0.0865, 0.03, (x, y, z + 0.12), band, 24)
    h = torus(name + 'H', 0.045, 0.012, (x + 0.09 * math.cos(ry), y + 0.09 * math.sin(ry), z + 0.09), glaze, rot=(PI / 2, 0, ry), maj=14, mino=6)
    return [o, b, h]

def build_kitchen_table():
    reset(); seed(70); r = np.random.default_rng(70)
    TOP = tmat('TableTop', top_arr, key='bt2tabletop', rough=0.55)
    LEG = woodm('TableLeg', (0.50, 0.34, 0.20), 72, 0.1, 0.6, 0.7)
    RUN = tmat('Runner', check_arr, key='bt2check', rough=0.95)
    CER = pmat('Ceramic', (0.93, 0.91, 0.86), 0.25); GRN = pmat('GlazeGreen', (0.30, 0.50, 0.36), 0.3)
    MILK = pmat('Milk', (0.97, 0.97, 0.95), 0.35); BOWLW = woodm('BowlWood', (0.55, 0.36, 0.2), 73, 0.0, 0.5)
    APPLE = pmat('Apple', (0.70, 0.12, 0.08), 0.35); APPLEG = pmat('AppleGreen', (0.48, 0.62, 0.2), 0.4); ORANGE = pmat('Orange', (0.92, 0.5, 0.1), 0.5)
    DARK = woodm('ShakerWood', (0.3, 0.2, 0.12), 74, 0.0, 0.5)
    H = 1.25
    o = box('Top', (2.4, 1.4, 0.1), (0, 0, H - 0.05), TOP, 0.02, 2); uvbox(o, 0.42)
    for sx in (-1, 1):
        o = box(f'ApronX{sx}', (0.05, 1.12, 0.14), (sx * 1.06, 0, H - 0.17), LEG, 0.01, 1); uvbox(o, 0.6)
        o = box(f'ApronY{sx}', (1.98, 0.05, 0.14), (0, sx * 0.56, H - 0.17), LEG, 0.01, 1); uvbox(o, 0.6)
    leg = [(0.0, 0.0), (0.045, 0.0), (0.05, 0.04), (0.042, 0.1), (0.05, 0.5), (0.058, 0.56), (0.045, 0.62), (0.058, 0.68), (0.06, H - 0.24), (0.06, H - 0.1), (0.0, H - 0.1)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            o = lathe(f'Leg{sx}{sy}', leg, LEG, 14); o.location = (sx * 1.06, sy * 0.56, 0)
    # the runner: along X across the middle, hanging 8 cm over each end
    o = box('RunnerTop', (2.4, 0.6, 0.008), (0, 0, H + 0.004), RUN, 0.0, 1); uvbox(o, 0.9)
    for sx in (-1, 1): o = box(f'RunnerEnd{sx}', (0.008, 0.6, 0.14), (sx * 1.204, 0, H - 0.066), RUN, 0.0, 1); uvbox(o, 0.9)
    # mugs (not on the pancake spot (+0.55, -0.55) nor the wallet (-0.25, +0.48))
    mug('MugA', -0.92, -0.38, H + 0.008, CER, GRN, 0.4); mug('MugB', 1.0, 0.12, H + 0.008, CER, GRN, 2.6)
    # milk jug
    jug = [(0.0, 0.0), (0.08, 0.0), (0.095, 0.05), (0.098, 0.13), (0.075, 0.2), (0.07, 0.24), (0.08, 0.27), (0.07, 0.27), (0.062, 0.24), (0.068, 0.2), (0.0, 0.2)]
    o = lathe('Jug', jug, CER, 24); o.location = (0.62, 0.42, H + 0.008)
    cyl('JugMilk', 0.064, 0.005, (0.62, 0.42, H + 0.008 + 0.235), MILK, 20)
    torus('JugH', 0.06, 0.013, (0.62 - 0.1, 0.42, H + 0.15), CER, rot=(PI / 2, 0, 0), maj=14, mino=6)
    prism('Spout', [(0.66, H + 0.25), (0.72, H + 0.285), (0.66, H + 0.27)], 0.05, CER, loc=(0.03, 0.42, 0))
    # salt + pepper on the runner
    sh = [(0.0, 0.0), (0.03, 0.0), (0.032, 0.02), (0.026, 0.07), (0.03, 0.1), (0.02, 0.12), (0.0, 0.125)]
    o = lathe('Salt', sh, CER, 16); o.location = (0.08, 0.06, H + 0.008)
    o = lathe('Pepper', sh, DARK, 16); o.location = (0.16, 0.02, H + 0.008)
    # fruit bowl
    bw = [(0.0, 0.0), (0.09, 0.0), (0.1, 0.02), (0.2, 0.1), (0.21, 0.12), (0.19, 0.12), (0.09, 0.035), (0.0, 0.035)]
    o = lathe('FruitBowl', bw, BOWLW, 28); o.location = (-0.8, 0.3, H + 0.008)
    for k, (dx, dy, dz, m, rr) in enumerate([(-0.06, 0.03, 0.1, APPLE, 0.065), (0.07, 0.04, 0.1, APPLEG, 0.062), (0.0, -0.07, 0.1, ORANGE, 0.068), (0.01, 0.01, 0.19, APPLE, 0.06)]):
        blob(f'Fruit{k}', rr, (-0.8 + dx, 0.3 + dy, H + 0.008 + dz), m, (1, 1, 0.92), 14, 10)
    empty('PlateSpot', (0.55, -0.55, H)); empty('SeatDad', (-0.6, 1.05, 0)); empty('SeatDan', (0.55, -1.0, 0))
    finish('bt2_kitchen_table')

def build_kitchen_counter():
    reset(); seed(75)
    CAB = tmat('CabinetPaint', lambda: paint_arr((0.90, 0.86, 0.74), 256, 3), key='bt2cab', rough=0.5)
    CABD = tmat('CabinetShade', lambda: paint_arr((0.80, 0.76, 0.64), 256, 4), key='bt2cabd', rough=0.5)
    WT = woodm('Worktop', (0.62, 0.44, 0.26), 76, 0.05, 0.45, 0.8)
    BR = metal('Brass', (0.80, 0.58, 0.24), 0.3, 0.7); CHR = metal('Chrome', (0.75, 0.76, 0.78), 0.15, 0.9)
    SINK = pmat('Sink', (0.95, 0.95, 0.93), 0.15); CU = metal('Copper', (0.80, 0.42, 0.24), 0.3, 0.85)
    IRON = metal('Iron', (0.08, 0.08, 0.08), 0.5, 0.6); TOWEL = tmat('Towel', lambda: check_arr(128, (0.95, 0.93, 0.88), (0.58, 0.18, 0.16), 6), key='bt2towel', rough=0.95)
    SHELF = woodm('Shelf', (0.55, 0.38, 0.22), 77, 0.1, 0.6)
    GL = glass('JarGlass', (0.85, 0.92, 0.9), 0.35); BREAD = pmat('Bread', (0.72, 0.48, 0.24), 0.8); BOARD = woodm('BreadBoard', (0.70, 0.52, 0.32), 78, 0.0, 0.6)
    Lx, D, Hc = 5.0, 0.8, 0.95; sx0 = 0.2; sw = 0.8                      # sink at local x 0.2, 0.8 wide
    box('Plinth', (Lx - 0.04, D - 0.08, 0.1), (0, -(D - 0.08) / 2 - 0.02, 0.05), CABD, 0.005, 1)
    o = box('Carcass', (Lx, D - 0.02, Hc - 0.1), (0, -(D - 0.02) / 2, 0.1 + (Hc - 0.1) / 2), CAB, 0.01, 1); uvbox(o, 0.6)
    # doors: shaker panels, 6 across (the two under the sink are a curtain-less pair), brass knobs
    xs = np.linspace(-Lx / 2, Lx / 2, 7)
    for k in range(6):
        x0, x1 = xs[k] + 0.03, xs[k + 1] - 0.03; cx = (x0 + x1) / 2; w = x1 - x0
        o = box(f'Door{k}', (w, 0.03, Hc - 0.2), (cx, -D - 0.005, 0.12 + (Hc - 0.2) / 2), CAB, 0.008, 1); uvbox(o, 0.6)
        o = box(f'Panel{k}', (w - 0.16, 0.012, Hc - 0.36), (cx, -D - 0.022, 0.12 + (Hc - 0.2) / 2), CABD, 0.004, 1); uvbox(o, 0.6)
        kx = x1 - 0.07 if k % 2 == 0 else x0 + 0.07
        ico(f'Knob{k}', 0.022, (kx, -D - 0.045, 0.72), BR, sub=2)
    # worktop with a gap for the sink
    a0, a1 = sx0 - sw / 2, sx0 + sw / 2
    for nm, x0, x1 in (('WorktopL', -Lx / 2 - 0.02, a0), ('WorktopR', a1, Lx / 2 + 0.02)):
        o = box(nm, (x1 - x0, D + 0.06, 0.08), ((x0 + x1) / 2, -(D + 0.06) / 2, Hc + 0.04), WT, 0.01, 2); uvbox(o, 0.5)
    o = box('WorktopBack', (sw, 0.12, 0.08), (sx0, -0.06, Hc + 0.04), WT, 0.01, 2); uvbox(o, 0.5)
    # Belfast sink: thick-walled white box, front proud of the doors
    sy0, sy1 = -0.12, -D - 0.06; zb, zt = Hc - 0.28, Hc + 0.06
    box('SinkBase', (sw, sy0 - sy1, 0.05), (sx0, (sy0 + sy1) / 2, zb + 0.025), SINK, 0.01, 1)
    for nm, sz, loc in (('SinkF', (sw, 0.05, zt - zb), (sx0, sy1 + 0.025, (zb + zt) / 2)), ('SinkB', (sw, 0.05, zt - zb), (sx0, sy0 - 0.025, (zb + zt) / 2)),
                        ('SinkL', (0.05, sy0 - sy1, zt - zb), (a0 + 0.025, (sy0 + sy1) / 2, (zb + zt) / 2)), ('SinkR', (0.05, sy0 - sy1, zt - zb), (a1 - 0.025, (sy0 + sy1) / 2, (zb + zt) / 2))):
        box(nm, sz, loc, SINK, 0.012, 2)
    cyl('Drain', 0.03, 0.006, (sx0, (sy0 + sy1) / 2, zb + 0.052), CHR, 12)
    # tap: a swan neck from the back of the worktop (kept under the window sill at 1.26)
    ty = -0.2
    cyl('TapBase', 0.03, 0.04, (sx0, ty, Hc + 0.1), CHR, 12)
    tube('TapNeck', [(sx0, ty, Hc + 0.1), (sx0, ty, Hc + 0.22), (sx0, ty - 0.06, Hc + 0.28), (sx0, ty - 0.16, Hc + 0.25), (sx0, ty - 0.2, Hc + 0.18)], 0.016, CHR, 8)
    for s in (-1, 1): cyl(f'TapHandle{s}', 0.02, 0.05, (sx0 + s * 0.12, ty, Hc + 0.105), CHR, 8); box(f'TapLever{s}', (0.07, 0.015, 0.012), (sx0 + s * 0.14, ty, Hc + 0.135), CHR, 0.004, 1)
    # bread board + loaf at the left end
    o = box('Board', (0.5, 0.3, 0.03), (-1.7, -0.42, Hc + 0.095), BOARD, 0.01, 1); uvbox(o, 0.8)
    blob('Loaf', 0.13, (-1.72, -0.42, Hc + 0.17), BREAD, (1.6, 0.9, 0.7), 14, 8)
    # tea towel over the third door's knob
    o = box('Towel', (0.28, 0.01, 0.42), (xs[2] + 0.12, -D - 0.06, 0.52), TOWEL, 0.0, 1); uvbox(o, 1.5)
    # jar shelf right of the window (local x 1.55 .. 2.45), 4 jars
    o = box('JarShelf', (0.9, 0.22, 0.04), (2.0, -0.11, 2.4), SHELF, 0.01, 1); uvbox(o, 0.8)
    for s in (-1, 1): prism(f'Bracket{s}', [(0, 2.38), (0, 2.2), (0.18, 2.38)], 0.03, IRON, loc=(2.0 + s * 0.36, 0, 0), rotz=-PI / 2)
    FILL = [pmat('JarRice', (0.92, 0.9, 0.82), 0.8), pmat('JarJam', (0.55, 0.1, 0.12), 0.3), pmat('JarBeans', (0.45, 0.28, 0.15), 0.8), pmat('JarPasta', (0.9, 0.75, 0.42), 0.8)]
    for k in range(4):
        x = 1.67 + k * 0.22; h = 0.16 + 0.04 * (k % 2)
        cyl(f'Jar{k}', 0.07, h, (x, -0.11, 2.42 + h / 2), GL, 16); cyl(f'JarFill{k}', 0.064, h * 0.7, (x, -0.11, 2.42 + h * 0.36), FILL[k], 16)
        cyl(f'JarLid{k}', 0.073, 0.03, (x, -0.11, 2.42 + h + 0.015), [BR, CU, IRON, BR][k], 16)
    # copper pans on a rail left of the window (local x -2.35 .. -1.2)
    rod('PanRail', (-2.4, -0.08, 2.75), (-1.15, -0.08, 2.75), 0.015, IRON, 8)
    for s in (-2.4, -1.15): box(f'RailBr{s}', (0.03, 0.08, 0.03), (s, -0.04, 2.75), IRON, 0.005, 1)
    for k, (x, r_) in enumerate([(-2.15, 0.17), (-1.75, 0.14), (-1.4, 0.12)]):
        zc = 2.75 - 0.06 - 0.36 - r_
        p = cyl(f'Pan{k}', r_, 0.06, (x, -0.06, zc), CU, 24); p.rotation_euler = (PI / 2, 0, 0)
        box(f'PanHandle{k}', (0.03, 0.02, 0.36), (x, -0.075, zc + r_ + 0.17), CU, 0.006, 1)
        torus(f'PanHook{k}', 0.02, 0.005, (x, -0.075, 2.73), IRON, rot=(PI / 2, 0, 0), maj=10, mino=4)
    finish('bt2_kitchen_counter')

def hanging(name, x, y0, ztop, L, W, D, m, sd, sleeves=True, sleeve_m=None):
    """a garment hanging from a hook at (x, ztop): a soft flattened tube that widens from the hanging loop to the shoulders."""
    r = np.random.default_rng(sd); ph = r.uniform(0, 6.28, 3)
    def f(u, v):
        a = u * 2 * PI; sh = S_(0.0, 0.16, v)
        rx = W / 2 * (0.18 + 0.82 * sh) * (1 + 0.06 * v); ry = D / 2 * (0.3 + 0.7 * sh)
        fold = 1 + 0.07 * v * math.sin(a * 5 + ph[0]) + 0.04 * v * math.sin(a * 9 + ph[1])
        return (x + rx * math.cos(a) * fold, y0 + ry * math.sin(a) * fold, ztop - L * v + 0.02 * v * math.sin(a * 3 + ph[2]))
    obs = [grid(name, 32, 14, f, m, (lambda u, v: (u * 2, v * L)), True, True)]
    if sleeves:
        for s in (-1, 1):
            p0 = (x + s * W * 0.47, y0, ztop - L * 0.15); p1 = (x + s * W * 0.5, y0 - 0.01, ztop - L * 0.42); p2 = (x + s * W * 0.46, y0 - 0.03, ztop - L * 0.7)
            obs.append(tube(f'{name}Sleeve{s}', [p0, p1, p2], W * 0.12, sleeve_m or m, 10, 2.0))
            obs.append(cyl(f'{name}Cuff{s}', W * 0.115, 0.05, (p2[0], p2[1], p2[2] - 0.02), sleeve_m or m, 10))
    return obs

def build_raincoat_hook():
    reset(); seed(80)
    BOARD = woodm('CoatBoard', (0.48, 0.32, 0.2), 81, 0.1, 0.6, 0.8); IRON = metal('Iron', (0.12, 0.12, 0.12), 0.45, 0.6)
    YEL = tmat('Oilskin', lambda: np.clip(paint_arr((0.93, 0.72, 0.12), 256, 8) * (1 - 0.12 * np.clip((fbm(256, 9, (16, 32, 64)) - 0.6) * 4, 0, 1))[..., None], 0, 1), key='bt2oilskin', rough=0.38)
    YELD = pmat('OilskinDark', (0.62, 0.44, 0.06), 0.5); TOG = woodm('Toggle', (0.35, 0.22, 0.12), 82, 0.0, 0.5)
    CARD = tmat('Cardigan', lambda: knit_arr((0.55, 0.30, 0.36), 256, 4), key='bt2card', rough=1.0)
    SCARF = tmat('Scarf', lambda: stripes_arr([(0.88, 0.70, 0.30), (0.70, 0.22, 0.16)], 14), key='bt2scarf', rough=1.0)
    BTN = pmat('Button', (0.85, 0.8, 0.7), 0.4)
    o = box('Board', (2.0, 0.06, 0.26), (0, -0.03, 3.1), BOARD, 0.012, 2); uvbox(o, 0.5)
    for x in (-0.65, 0, 0.65):
        rod(f'Hook{x}', (x, -0.06, 3.08), (x, -0.24, 3.16), 0.022, IRON, 8); ico(f'HookEnd{x}', 0.035, (x, -0.245, 3.165), IRON, sub=2)
        cyl(f'Screw{x}', 0.03, 0.01, (x, -0.062, 3.08), IRON, 10, (PI / 2, 0, 0))
    # Dad's raincoat + sou'wester on the middle hook -> one mesh DadCoat
    dc = hanging('Raincoat', 0, -0.22, 3.12, 1.32, 0.66, 0.26, YEL, 83)
    fy = -0.22 - 0.13 - 0.01
    for k in range(4): dc.append(box(f'Toggle{k}', (0.07, 0.03, 0.025), (0.015, fy - 0.01, 2.78 - k * 0.24), TOG, 0.008, 1))
    for s in (-1, 1): dc.append(box(f'Pocket{s}', (0.2, 0.025, 0.06), (s * 0.19, fy + 0.005, 2.2), YELD, 0.01, 1))
    dc.append(torus('Collar', 0.1, 0.03, (0, -0.22, 3.0), YELD, rot=(0, 0, 0), maj=16, mino=6))
    hat = lathe('Souwester', [(0.0, 0.16), (0.1, 0.155), (0.13, 0.12), (0.14, 0.05), (0.15, 0.03), (0.26, 0.0), (0.27, -0.015), (0.25, -0.01), (0.14, 0.015), (0.0, 0.02)], YEL, 24)
    hat.location = (0.02, -0.43, 3.02); hat.rotation_euler = (PI / 2 - 0.25, 0, 0.1); dc.append(hat)
    join_group('DadCoat', dc)
    # Mom's cardigan (left hook), a striped scarf (right hook)
    cd = hanging('Cardigan', -0.65, -0.2, 3.12, 1.05, 0.54, 0.2, CARD, 84)
    for k in range(5): cd.append(cyl(f'CBtn{k}', 0.018, 0.012, (-0.65, -0.2 - 0.1 - 0.012, 2.85 - k * 0.15), BTN, 10, (PI / 2, 0, 0)))
    join_group('Cardigan', cd)
    sc = []
    for s, L, dz in ((-1, 1.0, 0.0), (1, 0.85, 0.05)):
        def f(u, v, s=s, L=L):
            return (0.65 + s * 0.06 + (u - 0.5) * 0.16 + 0.02 * math.sin(v * 7), -0.27 + 0.03 * math.sin(v * 5 + s), 3.14 - L * v)
        sc.append(grid(f'Scarf{s}', 2, 10, f, SCARF, (lambda u, v, L=L: (u, v * L * 2))))
        for k in range(5): sc.append(box(f'Fringe{s}{k}', (0.012, 0.01, 0.07), (0.65 + s * 0.06 - 0.06 + k * 0.03, -0.27 + 0.03 * math.sin(7 * 0 + 5 + s), 3.14 - L - 0.03), SCARF, 0, 1))
    sc.append(torus('ScarfLoop', 0.07, 0.03, (0.65, -0.24, 3.12), SCARF, rot=(PI / 2, 0, 0), maj=14, mino=6))
    join_group('Scarf', sc)
    finish('bt2_raincoat_hook')

if __name__ == '__main__':
    for w_ in (sys.argv[1:] or ['kitchen_table', 'kitchen_counter', 'raincoat_hook']): globals()['build_' + w_]()
