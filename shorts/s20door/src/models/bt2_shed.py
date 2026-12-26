# boat2: the boathouse (fishing shed + slipway, docs/ASSETS.md 4.8) and the harbour dressing (4.12).
# Blender Z up, FRONT -Y (three +Z), origin on the ground. Run: python3 bt2_shed.py [names]
#   bt2_boathouse    10 wide x 8 deep, ridge 7.0: red board-and-batten (weathered), grey shingle roof, big double doors
#                    standing open (DoorL / DoorR pivots), a hayloft door, side windows (Window), a lantern over the doors
#                    (LampGlass: the warm light Daniel sees at night), nets with cork floats + a row of painted buoys on
#                    the side wall, oars, a rope coil on a peg. Inside (seen through the doors): concrete floor, workbench,
#                    tool wall, paint shelf, a hanging bulb (LampGlass). A timber slipway runs from the doors 1 u flat over the
#                    apron, then down 8 u into the water (local z 0 -> -2.1). Place at (20, 1.6, -1) ry PI (doors to the sea).
#                    Empties OfficeSpot (in front of the doors), SlipwayEnd, DoorLamp.
#   bt2_lobster_pots  a stack of 4 wood-and-net creels with a float and rope.     bt2_barrels  3 oak barrels, one open with fish.
#   bt2_fish_crate    wooden crate on crushed ice with 8 silver fish (stackable, 0.7 x 0.45 x 0.3).
#   bt2_net_floats    a net hung over a rail with cork floats (NetRail) + a heap version (NetHeap), 2 nodes.
#   bt2_buoys         5 painted buoys hanging from a rope between two pegs (muted colours), 2.4 long.
from bt2kit import *
import bmesh

def red_boards():
    a = wood_arr((0.74, 0.25, 0.17), 101, 512, 0.55, 0.3)
    a = np.transpose(a, (1, 0, 2))                                   # boards run vertically
    g = fbm(512, 102, (8, 16, 32, 64))
    a = a * (0.85 + 0.25 * g)[..., None]
    pale = np.clip((g - 0.62) * 3, 0, 1)[..., None] * 0.45           # sun-bleached patches
    return np.clip(a * (1 - pale) + np.array((0.62, 0.48, 0.42)) * pale, 0, 1)

def net_arr(size=256, col=(0.20, 0.28, 0.22), cells=14):
    yy, xx = np.mgrid[0:size, 0:size] / size
    u, v = (xx + yy) * cells, (xx - yy) * cells                       # diamond mesh
    line = (np.minimum(u % 1, 1 - u % 1) < 0.08) | (np.minimum(v % 1, 1 - v % 1) < 0.08)
    a = np.zeros((size, size, 4), np.float32); a[..., :3] = col; a[..., 3] = line
    return a

def concrete():
    return np.clip(np.array((0.52, 0.51, 0.49))[None, None] * (0.8 + 0.3 * fbm(256, 103, (8, 16, 32, 64)))[..., None], 0, 1)

def buoy(name, loc, r, col, band, rot=(0, 0, 0)):
    obs = [blob(name, r, loc, col, (1, 1, 1.25), 14, 10, rot)]
    obs.append(torus(name + 'Band', r * 0.98, r * 0.12, loc, band, rot=rot, maj=20, mino=6))
    obs.append(cyl(name + 'Eye', r * 0.18, r * 0.5, (loc[0], loc[1], loc[2] + r * 1.3), band, 8))
    return obs

def build_boathouse():
    reset(); seed(100); r = np.random.default_rng(100)
    RED = tmat('BarnRed', red_boards, key='bt2barnred', rough=0.85)
    BAT = woodm('Batten', (0.50, 0.15, 0.10), 104, 0.4, 0.85, 0.6)
    TRIM = tmat('TrimWhite', lambda: np.clip(np.array((0.86, 0.84, 0.78))[None, None] * (0.85 + 0.2 * fbm(256, 105, (8, 16, 32)))[..., None], 0, 1), key='bt2trim', rough=0.7)
    ROOF = tmat('ShingleGrey', lambda: shingle_tex((0.36, 0.37, 0.38), 106, 256, 8), key='bt2shingle', rough=0.9)
    INW = woodm('ShedInside', (0.36, 0.27, 0.19), 107, 0.2, 0.9, 0.7)
    FLOOR = tmat('Concrete', concrete, key='bt2conc', rough=0.95)
    WIN = pmat('Window', (0.55, 0.62, 0.62), 0.12); IRON = metal('Iron', (0.08, 0.08, 0.08), 0.5, 0.6)
    LG = lampglass(); SLIP = woodm('SlipTimber', (0.42, 0.33, 0.24), 108, 0.5, 0.9, 0.7)
    W, D, Hw, Hr, t = 10.0, 8.0, 4.4, 7.0, 0.16
    obs = []
    def wall(nm, size, loc, uvs=0.25):
        o = box(nm, size, loc, RED, 0.0, 1); uvbox(o, uvs); return o
    # back + side walls (thick boxes: their inner faces are the interior), gables
    wall('WallBack', (W, t, Hw), (0, D / 2 - t / 2, Hw / 2))
    for s in (-1, 1): wall(f'WallSide{s}', (t, D - 2 * t, Hw), (s * (W / 2 - t / 2), 0, Hw / 2))
    # front wall around the 4.2 x 3.6 door opening, + the hayloft opening above it
    dw, dh = 4.2, 3.6
    for s in (-1, 1): wall(f'WallFront{s}', ((W - dw) / 2, t, Hw), (s * (dw / 2 + (W - dw) / 4), -D / 2 + t / 2, Hw / 2))
    wall('WallFrontTop', (dw, t, Hw - dh), (0, -D / 2 + t / 2, dh + (Hw - dh) / 2))
    for nm, y in (('GableF', -D / 2 + t / 2), ('GableB', D / 2 - t / 2)):
        o = prism(nm, [(-W / 2, Hw), (W / 2, Hw), (0, Hr)], t, RED, loc=(0, y, 0)); uvbox(o, 0.25)
    # battens over the board seams, all round (vertical strips every 0.5)
    for k, x in enumerate(np.arange(-W / 2 + 0.25, W / 2, 0.5)):
        if abs(x) < dw / 2 + 0.05: hb = (dh + 0.12, Hw)
        else: hb = (0.0, Hw)
        hg = Hw + (Hr - Hw) * (1 - abs(x) / (W / 2))                 # up the gable
        for y, z0, z1 in ((-D / 2 - 0.02, hb[0], hg), (D / 2 + 0.02, 0, hg)):
            o = box(f'Bat{k}{y}', (0.07, 0.04, z1 - z0 - 0.05), (x, y, (z0 + z1) / 2), BAT, 0.005, 1); uvbox(o, 0.5)
    for k, y in enumerate(np.arange(-D / 2 + 0.3, D / 2, 0.5)):
        for s in (-1, 1): o = box(f'BatS{k}{s}', (0.04, 0.07, Hw - 0.05), (s * (W / 2 + 0.02), y, Hw / 2), BAT, 0.005, 1); uvbox(o, 0.5)
    # trim: corner boards, door frame, eave boards
    for sx in (-1, 1):
        for sy in (-1, 1): box(f'Corner{sx}{sy}', (0.18, 0.18, Hw), (sx * (W / 2 + 0.0), sy * (D / 2 + 0.0), Hw / 2), TRIM, 0.01, 1)
    for s in (-1, 1): box(f'DoorJamb{s}', (0.16, 0.12, dh), (s * (dw / 2 + 0.08), -D / 2 - 0.05, dh / 2), TRIM, 0.01, 1)
    box('DoorHead', (dw + 0.48, 0.12, 0.18), (0, -D / 2 - 0.05, dh + 0.09), TRIM, 0.01, 1)
    # roof: two shingled slabs with an overhang, ridge cap
    pitch = math.atan2(Hr - Hw, W / 2); Lr = math.hypot(W / 2, Hr - Hw) + 0.45
    for s in (-1, 1):
        o = kbox(f'Roof{s}', (Lr, D + 0.8, 0.14), (s * (W / 4 + 0.08), 0, Hw + (Hr - Hw) / 2 + 0.12), ROOF, 0.01, 1)
        o.rotation_euler.y = s * pitch; uvbox(o, 0.5)
    o = kbox('Ridge', (0.3, D + 0.85, 0.12), (0, 0, Hr + 0.2), IRON, 0.02, 1); o.rotation_euler.y = 0
    for y in (-D / 2 - 0.4, D / 2 + 0.4):
        for s in (-1, 1):
            o = kbox(f'Barge{y}{s}', (Lr, 0.06, 0.24), (s * (W / 4 + 0.05), y, Hw + (Hr - Hw) / 2 + 0.05), TRIM, 0.01, 1); o.rotation_euler.y = s * pitch
    # hayloft door (closed, X-braced) + its hoist beam
    box('Hayloft', (1.3, 0.06, 1.3), (0, -D / 2 - 0.06, Hw + 0.75), BAT, 0.01, 1)
    for a in (1, -1):
        o = kbox(f'HayX{a}', (1.7, 0.03, 0.1), (0, -D / 2 - 0.1, Hw + 0.75), TRIM, 0.005, 1); o.rotation_euler.y = a * PI / 4
    box('HoistBeam', (0.16, 1.0, 0.16), (0, -D / 2 - 0.4, Hr - 0.6), BAT, 0.01, 1)
    # the big doors, standing open (pivots at the jambs; rest = open ~ 100 deg)
    for nm, s in (('DoorL', -1), ('DoorR', 1)):
        pv = empty(nm, (s * dw / 2, -D / 2 - 0.08, 0))
        leaf = box(nm + 'Leaf', (dw / 2 - 0.04, 0.08, dh - 0.05), (-s * (dw / 4), 0, dh / 2), RED, 0.0, 1); uvbox(leaf, 0.25)
        zb = kbox(nm + 'Z', (dw / 2 - 0.2, 0.05, 0.14), (-s * dw / 4, -0.05, dh / 2), TRIM, 0.005, 1); zb.rotation_euler.y = s * 0.62
        hb = [kbox(nm + f'H{z}', (dw / 2 - 0.2, 0.05, 0.14), (-s * dw / 4, -0.05, z), TRIM, 0.005, 1) for z in (0.45, dh - 0.45)]
        g = join_group(nm + 'Mesh', [leaf, zb] + hb); g.parent = pv; g.location = (0, 0, 0)
        pv.rotation_euler.z = s * math.radians(100)
    # windows on the sides (two per side) with trim + muntins
    for s in (-1, 1):
        for y in ((-1.8, 1.8) if s < 0 else (-2.7,)):            # +X wall: one window, the net + buoys hang beside it
            box(f'Win{s}{y}', (0.04, 1.0, 1.0), (s * (W / 2 + 0.03), y, 2.4), WIN, 0.0, 1)
            for dz in (-0.55, 0.55): box(f'WinT{s}{y}{dz}', (0.08, 1.2, 0.1), (s * (W / 2 + 0.05), y, 2.4 + dz), TRIM, 0.005, 1)
            for dy in (-0.55, 0.55): box(f'WinS{s}{y}{dy}', (0.08, 0.1, 1.2), (s * (W / 2 + 0.05), y + dy, 2.4), TRIM, 0.005, 1)
            box(f'WinM{s}{y}', (0.06, 0.04, 1.0), (s * (W / 2 + 0.05), y, 2.4), TRIM, 0, 1); box(f'WinN{s}{y}', (0.06, 1.0, 0.04), (s * (W / 2 + 0.05), y, 2.4), TRIM, 0, 1)
    # the lantern over the doors (on a bracket)
    rod('LampArm', (0, -D / 2 - 0.05, dh + 0.55), (0, -D / 2 - 0.55, dh + 0.55), 0.025, IRON, 8)
    cyl('LampCap', 0.16, 0.06, (0, -D / 2 - 0.6, dh + 0.5), IRON, 12); cyl('LampGlassC', 0.11, 0.24, (0, -D / 2 - 0.6, dh + 0.33), LG, 12)
    cyl('LampBase', 0.13, 0.04, (0, -D / 2 - 0.6, dh + 0.19), IRON, 12)
    empty('DoorLamp', (0, -D / 2 - 0.6, dh + 0.33))
    # the outside dressing on the +X side wall (seen from the pier): a net with cork floats, painted buoys, oars, a rope coil
    NET = tmat('NetMesh', net_arr, key='bt2net', rough=0.9, alpha='MASK', png=True); CORK = pmat('Cork', (0.72, 0.52, 0.3), 0.9)
    def netf(u, v): return (W / 2 + 0.12 + 0.12 * math.sin(v * PI) + 0.05 * math.sin(u * 9), -1.4 + 2.6 * u, 3.9 - 2.6 * v - 0.25 * math.sin(u * PI))
    o = grid('WallNet', 12, 8, netf, NET, (lambda u, v: (u * 3, v * 2.6)))
    for p_ in o.data.polygons: p_.flip()
    for k in range(9): blob(f'Cork{k}', 0.07, (W / 2 + 0.14, -1.4 + 0.325 * k, 3.88 - 0.25 * math.sin(k / 8 * PI)), CORK, (0.8, 1.6, 0.8), 8, 6)
    rod('BuoyRope', (W / 2 + 0.1, 1.5, 3.9), (W / 2 + 0.1, 3.75, 3.9), 0.015, ropem('Rope', (0.6, 0.5, 0.34)), 5)
    BC = [pmat('BuoyA', (0.68, 0.22, 0.16), 0.6), pmat('BuoyB', (0.86, 0.78, 0.6), 0.6), pmat('BuoyC', (0.28, 0.42, 0.4), 0.6), pmat('BuoyD', (0.82, 0.55, 0.18), 0.6)]
    for k in range(5): buoy(f'Buoy{k}', (W / 2 + 0.32, 1.8 + 0.45 * k, 3.45 - 0.05 * (k % 2)), 0.19, BC[k % 4], BC[(k + 1) % 4])
    OAR = woodm('Oar', (0.70, 0.52, 0.32), 109, 0.2, 0.6)
    for k, y in enumerate((2.75, 3.1)):
        o = rod(f'Oar{k}', (W / 2 + 0.12, y, 0.1), (W / 2 + 0.2, y + 0.35, 2.9), 0.03, OAR, 8)
        b = kbox(f'Blade{k}', (0.03, 0.16, 0.7), (W / 2 + 0.13, y + 0.02, 0.45), OAR, 0.01, 1)
    rod('Peg', (W / 2 + 0.05, 2.0, 2.0), (W / 2 + 0.32, 2.0, 2.0), 0.03, OAR, 6)
    for k in range(5): torus(f'Coil{k}', 0.26 - 0.01 * k, 0.03, (W / 2 + 0.24, 2.0, 1.7 - 0.02 * k), ropem('Rope', (0.6, 0.5, 0.34)), rot=(0, PI / 2, 0), maj=18, mino=6)
    # inside: floor, workbench + tool wall, paint shelf, a hanging bulb
    box('Floor', (W - 2 * t, D - 2 * t, 0.06), (0, 0, 0.03), FLOOR, 0.0, 1)
    o = box('Bench', (3.2, 0.8, 0.08), (-2.5, D / 2 - 0.6, 1.0), INW, 0.01, 1); uvbox(o, 0.5)
    for sx in (-1, 1):
        for sy in (-1, 1): box(f'BenchLeg{sx}{sy}', (0.08, 0.08, 1.0), (-2.5 + sx * 1.5, D / 2 - 0.6 + sy * 0.3, 0.5), INW, 0.005, 1)
    o = box('ToolBoard', (3.0, 0.04, 1.2), (-2.5, D / 2 - t - 0.03, 2.1), INW, 0.005, 1); uvbox(o, 0.5)
    for k in range(7): box(f'Tool{k}', (0.05, 0.03, 0.3 + 0.2 * (k % 3)), (-3.8 + 0.42 * k, D / 2 - t - 0.07, 2.1), IRON, 0.005, 1)
    o = box('PaintShelf', (2.4, 0.4, 0.05), (2.6, D / 2 - 0.3, 1.8), INW, 0.005, 1)
    PC = [pmat('TinA', (0.85, 0.85, 0.82), 0.4), pmat('TinB', (0.3, 0.45, 0.6), 0.4), pmat('TinC', (0.7, 0.2, 0.15), 0.4)]
    for k in range(6): cyl(f'Tin{k}', 0.12, 0.22, (1.6 + 0.38 * k, D / 2 - 0.3, 1.94), PC[k % 3], 12)
    rod('BulbCord', (0, 0.5, Hr - 0.3), (0, 0.5, 3.2), 0.008, IRON, 4); blob('Bulb', 0.08, (0, 0.5, 3.12), glow('Glow', (1.0, 0.86, 0.6), 1.5), (1, 1, 1.3), 10, 6)
    # the slipway: two rails + sleepers, flat over the apron (1 u), then down into the water
    def sz(y):                                                           # local z of the slip deck at local y (front = -Y)
        if y > -D / 2 - 1.0: return 0.02
        return 0.02 - 2.1 * min(1, (-D / 2 - 1.0 - y) / 8.0)
    ys = np.linspace(-D / 2 - 0.1, -D / 2 - 9.0, 24)
    for s in (-1, 1): tube(f'SlipRail{s}', [(s * 0.9, y, sz(y) + 0.06) for y in ys], 0.07, SLIP, 6, 2.0)
    for k, y in enumerate(np.arange(-D / 2 - 0.3, -D / 2 - 9.0, -0.6)):
        o = kbox(f'Sleeper{k}', (2.4, 0.2, 0.1), (0, y, sz(y)), SLIP, 0.01, 1); o.rotation_euler.x = 0 if y > -D / 2 - 1 else math.atan2(2.1, 8.0); uvbox(o, 0.5)
    for k, y in enumerate(np.arange(-D / 2 - 1.6, -D / 2 - 9.0, -2.0)):
        for s in (-1, 1): cyl(f'SlipPile{k}{s}', 0.11, 3.0, (s * 1.1, y, sz(y) - 1.5), SLIP, 8)
    empty('OfficeSpot', (0, -D / 2 - 1.2, 0)); empty('SlipwayEnd', (0, -D / 2 - 9.0, -2.1))
    finish('bt2_boathouse')

# ---------------------------------------------------------------------------------------- harbour dressing
def build_lobster_pots():
    reset(); seed(110); r = np.random.default_rng(110)
    WD = woodm('PotWood', (0.48, 0.36, 0.24), 111, 0.55, 0.9, 0.7); NET = tmat('PotNet', lambda: net_arr(256, (0.16, 0.3, 0.32), 10), key='bt2potnet', rough=0.9, alpha='MASK', png=True)
    HOOP = woodm('PotHoop', (0.40, 0.30, 0.2), 112, 0.4, 0.9); ROPE = ropem('Rope', (0.6, 0.5, 0.34)); FL = pmat('PotFloat', (0.86, 0.36, 0.1), 0.5)
    def pot(k, x, y, z, rz):
        L, Wd, Hh = 0.9, 0.6, 0.45; obs = []
        obs.append(kbox(f'Base{k}', (L, Wd, 0.05), (0, 0, 0.025), WD, 0.005, 1))
        for j, xx in enumerate((-0.38, 0, 0.38)):
            def hf(u, v, xx=xx): a = PI * u; return (xx + (v - 0.5) * 0.04, (Wd / 2) * math.cos(a), 0.05 + Hh * math.sin(a))
            obs.append(grid(f'Hoop{k}{j}', 10, 1, hf, HOOP))
        def nf(u, v): a = PI * u; return (-L / 2 + L * v, (Wd / 2 - 0.01) * math.cos(a), 0.05 + (Hh - 0.01) * math.sin(a))
        o = grid(f'Net{k}', 12, 6, nf, NET, (lambda u, v: (u * 2, v * 2))); obs.append(o)
        for s in (-1, 1): obs.append(kbox(f'End{k}{s}', (0.02, Wd, 0.06), (s * L / 2, 0, 0.06), WD, 0.004, 1))
        g = join_group(f'Pot{k}', obs); g.location = (x, y, z); g.rotation_euler.z = rz; return g
    pot(0, 0, 0, 0, 0.0); pot(1, 0.95, 0.05, 0, -0.06); pot(2, 0.45, 0.02, 0.5, 0.08); pot(3, 0.1, -0.7, 0, 1.5)
    tube('PotRope', [(0.9, -0.3, 0.05), (1.4, -0.6, 0.02), (1.6, -0.2, 0.02), (1.4, 0.3, 0.02)], 0.02, ROPE, 5)
    blob('Float', 0.13, (1.45, 0.35, 0.13), FL, (1, 1, 1), 12, 8)
    finish('bt2_lobster_pots')

def build_barrels():
    reset(); seed(115)
    OAK = woodm('BarrelOak', (0.50, 0.34, 0.20), 116, 0.35, 0.8, 0.8); IRON = metal('Hoop', (0.12, 0.11, 0.1), 0.5, 0.6)
    FISH = metal('FishSkin', (0.70, 0.74, 0.76), 0.3, 0.55); DARKW = pmat('BarrelInside', (0.12, 0.08, 0.05), 0.9)
    prof = [(0.0, 0.0), (0.3, 0.0), (0.33, 0.05), (0.37, 0.25), (0.39, 0.45), (0.37, 0.65), (0.33, 0.85), (0.3, 0.9), (0.0, 0.9)]
    for k, (x, y, open_) in enumerate([(0, 0, False), (0.82, 0.1, True), (0.4, 0.72, False)]):
        o = lathe(f'Barrel{k}', prof if not open_ else prof[:-1] + [(0.27, 0.9), (0.27, 0.83), (0.0, 0.83)], OAK, 24); o.location = (x, y, 0)
        for z, rr in ((0.12, 0.345), (0.3, 0.38), (0.6, 0.38), (0.8, 0.335)): torus(f'Hoop{k}{z}', rr + 0.008, 0.012, (x, y, z), IRON, maj=24, mino=4)
        if open_:
            cyl(f'Inside{k}', 0.27, 0.01, (x, y, 0.8), DARKW, 20)
            for j in range(6):
                a = j * 1.1; f = blob(f'Fish{k}{j}', 0.05, (x + 0.12 * math.cos(a), y + 0.12 * math.sin(a), 0.84 + 0.02 * (j % 2)), FISH, (3.2, 1, 0.8), 10, 6); f.rotation_euler = (0.2, 0.5 * (j % 2) - 0.25, a + 1.2)
        else:
            cyl(f'Lid{k}', 0.3, 0.02, (x, y, 0.9), OAK, 20)
    finish('bt2_barrels')

def fish_mesh(name, loc, rz, FISH, FIN, L=0.34):
    obs = [blob(name, L / 2, loc, FISH, (1, 0.28, 0.2), 14, 8)]
    tx, ty = loc[0] - L * 0.55 * math.cos(rz), loc[1] - L * 0.55 * math.sin(rz)
    obs.append(prism(name + 'Tail', [(-0.0, 0.0), (-0.09, 0.06), (-0.09, -0.06)], 0.01, FIN))
    t = obs[-1]; t.location = (tx, ty, loc[2]); t.rotation_euler = (0, 0, rz)
    o = obs[0]; o.rotation_euler.z = rz
    return obs

def build_fish_crate():
    reset(); seed(120); r = np.random.default_rng(120)
    WD = woodm('CrateBoard', (0.66, 0.54, 0.40), 121, 0.45, 0.85, 0.7)
    ICE = pmat('Ice', (0.86, 0.92, 0.95), 0.15); FISH = metal('FishSkin', (0.72, 0.76, 0.78), 0.3, 0.55); FIN = pmat('Fin', (0.35, 0.4, 0.42), 0.5)
    Lc, Wc, Hc = 0.7, 0.45, 0.3; tk = 0.03
    o = box('CrateBottom', (Lc, Wc, tk), (0, 0, tk / 2), WD, 0.004, 1); uvbox(o, 1.2)
    for s in (-1, 1):
        for j in range(2):
            o = box(f'Side{s}{j}', (Lc, tk, 0.12), (0, s * (Wc / 2 - tk / 2), 0.06 + j * 0.15 + 0.02), WD, 0.004, 1); uvbox(o, 1.2)
            o = box(f'End{s}{j}', (tk, Wc - 2 * tk, 0.12), (s * (Lc / 2 - tk / 2), 0, 0.06 + j * 0.15 + 0.02), WD, 0.004, 1); uvbox(o, 1.2)
        box(f'Handle{s}', (0.02, 0.16, 0.03), (s * (Lc / 2 + 0.01), 0, Hc - 0.06), WD, 0.004, 1)
    for k in range(4): box(f'Post{k}', (0.04, 0.04, Hc), ((k % 2 - 0.5) * (Lc - 0.04), (k // 2 - 0.5) * (Wc - 0.04), Hc / 2), WD, 0.004, 1)
    ico('IceBed', 0.3, (0, 0, 0.13), ICE, (1.1, 0.68, 0.22), sub=2)
    for k in range(8):   # 2 columns x 4 rows lying along the crate, heads alternating (all inside the 0.64 x 0.39 well)
        c, j = k % 2, k // 2; x = (0.17 if c else -0.12) + r.uniform(-0.01, 0.01); y = -0.135 + 0.09 * j
        fish_mesh(f'Fish{k}', (x, y, 0.21 + 0.012 * (j % 2)), (0.0 if c else PI) + r.uniform(-0.08, 0.08), FISH, FIN, 0.24)
    for k in range(14): ico(f'Cube{k}', 0.022, (r.uniform(-0.3, 0.3), r.uniform(-0.18, 0.18), 0.22 + r.uniform(0, 0.03)), ICE, sub=1)
    empty('StackTop', (0, 0, Hc))
    finish('bt2_fish_crate')

def build_net_floats():
    reset(); seed(125)
    NET = tmat('NetMesh', lambda: net_arr(256, (0.22, 0.32, 0.26), 12), key='bt2net2', rough=0.9, alpha='MASK', png=True)
    CORK = pmat('Cork', (0.72, 0.52, 0.3), 0.9); FL = pmat('NetFloat', (0.86, 0.36, 0.1), 0.5); RAIL = woodm('NetRail', (0.45, 0.33, 0.22), 126, 0.5, 0.9)
    rail = [cyl('RailBar', 0.05, 2.4, (0, 0, 1.1), RAIL, 10, (0, PI / 2, 0))]
    for s in (-1, 1): rail.append(box(f'RailPost{s}', (0.1, 0.1, 1.15), (s * 1.15, 0, 0.575), RAIL, 0.01, 1))
    def nf(u, v):
        x = -1.0 + 2.0 * u; side = 1 if v > 0.5 else -1; vv = abs(v - 0.5) * 2
        return (x + 0.04 * math.sin(vv * 7 + u * 5), side * (0.06 + 0.12 * vv + 0.05 * math.sin(u * 11)), 1.12 - 0.95 * vv - 0.1 * math.sin(u * PI))
    rail.append(grid('NetHung', 16, 12, nf, NET, (lambda u, v: (u * 2.4, v * 2.0))))
    for k in range(10): rail.append(blob(f'Cork{k}', 0.06, (-0.95 + 0.21 * k, 0.03, 1.17), CORK, (1.6, 0.8, 0.8), 8, 6))
    g = join_group('NetRail', rail); g.location = (0, 0, 0)
    heap = []
    for k in range(16):
        a = k * 2.4; d = 0.1 + 0.035 * k
        heap.append(blob(f'H{k}', 0.32, (2.4 + d * math.cos(a), d * math.sin(a), 0.16 + 0.2 * (1 - k / 16)), pmat('Net', (0.2, 0.3, 0.24), 0.9), (1.2, 1.0, 0.45), 10, 6))
    for k in range(10):
        a = k * 1.9; d = 0.15 + 0.05 * k
        heap.append(blob(f'F{k}', 0.07, (2.4 + d * math.cos(a), d * math.sin(a), 0.32 + 0.15 * (1 - k / 10)), FL if k % 3 else CORK, (1.3, 1, 0.8), 8, 6))
    join_group('NetHeap', heap)
    finish('bt2_net_floats')

def build_buoys():
    reset(); seed(130)
    ROPE = ropem('Rope', (0.6, 0.5, 0.34)); PEG = woodm('Peg', (0.45, 0.33, 0.22), 131, 0.5, 0.9)
    BC = [pmat('BuoyA', (0.68, 0.22, 0.16), 0.6), pmat('BuoyB', (0.86, 0.78, 0.6), 0.6), pmat('BuoyC', (0.28, 0.42, 0.4), 0.6), pmat('BuoyD', (0.82, 0.55, 0.18), 0.6)]
    pts = [(-1.2 + 0.1 * k, -0.08, 2.0 - 0.18 * math.sin(k / 24 * PI)) for k in range(25)]
    tube('Line', pts, 0.015, ROPE, 5)
    for s in (-1, 1): rod(f'Peg{s}', (s * 1.2, 0, 2.0), (s * 1.2, -0.16, 2.02), 0.03, PEG, 6)
    for k in range(5):
        x = -0.8 + 0.4 * k; z = 2.0 - 0.18 * math.sin((x + 1.2) / 2.4 * PI)
        rod(f'Drop{k}', (x, -0.08, z), (x, -0.08, z - 0.22 - 0.06 * (k % 2)), 0.01, ROPE, 4)
        buoy(f'Buoy{k}', (x, -0.08, z - 0.48 - 0.06 * (k % 2)), 0.19 - 0.02 * (k % 2), BC[k % 4], BC[(k + 2) % 4])
    finish('bt2_buoys')

if __name__ == '__main__':
    for w_ in (sys.argv[1:] or ['boathouse', 'lobster_pots', 'barrels', 'fish_crate', 'net_floats', 'buoys']): globals()['build_' + w_]()
