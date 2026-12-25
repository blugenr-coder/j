# #15 "Never Stop Running": THE HOUSES ON WHEELS (DESIGN part prototype). Run: cd s15run && python3 src/models/t15_wagon.py
# -> assets/t15_wagon.glb       the undercarriage a village house sits on: a timber deck (planks on two long beams + cross
#                                beams, iron straps and bolts), two axle beams with iron axle boxes, the PUSH BAR at the back
#                                (two rails + a crossbar with cloth-wrapped grips, adult waist height), a front bumper beam with a
#                                tow ring and a hanging lantern, side ledges with a strapped water barrel, a crate, a hanging
#                                bucket, firewood under the deck.
#    assets/t15_wagon_dad.glb   the same with the LONG push bar (Dad's, the first house: Daniel lands inside it, line 33).
#    assets/t15_ladder.glb      a rustic ladder (4.0, scaled per house to its eaves) at the back wall: Daniel climbs it (line 32).
#    assets/t15_wheel.glb       one big spoked wooden wheel (iron tyre, 12 spokes, turned hub, axle cap), origin = the hub
#                                centre, axis = X (three.js X): the convoy turns it by distance / radius every frame.
# Conventions (#12 / #14): Blender Z-up, 1 u = 1 scene unit (R6 Daniel 1.95, Dad 2.45), FRONT faces -Y (+Z in three.js),
# origin = the ground centre of the footprint (wheels on the ground at z 0).
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_festival import *
import kit_festival as KF
import numpy as np, math
from mathutils import Vector

L, W = 7.6, 7.0          # deck length (Y) and width (X)
DECK = 1.45              # deck top height
WR = 1.2                 # wheel radius (the wheel centre at z WR)
WX = W / 2 + 0.42        # wheel plane x
WY = 2.55                # axle y (front -, back +)

def mats():
    return dict(
        deck=wood('DeckWood', base=(0.52, 0.34, 0.20), seed=15, planks=6),
        beam=wood('BeamWood', base=(0.36, 0.22, 0.12), seed=16, planks=2),
        pale=wood('PaleWood', base=(0.62, 0.46, 0.30), seed=17, planks=3, vertical=True),
        iron=M_iron(),
        rope=pmat('Rope', (0.62, 0.52, 0.34), 0.9),
        cloth=pmat('GripCloth', (0.58, 0.16, 0.12), 0.85),
        barrel=wood('BarrelWood', base=(0.48, 0.30, 0.16), seed=18, planks=8, vertical=True),
        tin=pmat('Tin', (0.55, 0.57, 0.6), 0.4, 0.5),
        glass=lampglass(),
        logs=wood('LogEnd', base=(0.58, 0.42, 0.26), seed=19, planks=1),
        bark=pmat('Bark', (0.24, 0.16, 0.10), 0.95))

def deck(M):
    # planks across the deck (along X), slight height jitter and gaps, two tones
    n = 17; pw = L / n
    for k in range(n):
        y = -L / 2 + pw * (k + 0.5); h = 0.12 + 0.015 * math.sin(k * 2.7)
        box(f'plank{k}', (W + 0.1 * math.sin(k * 1.3), pw - 0.035, h), (0.03 * math.sin(k * 4.1), y, DECK - h / 2), M['deck'], bevel=0.02, segs=2)
    for x in (-W / 2 + 0.5, W / 2 - 0.5, 0):
        box(f'long{x}', (0.42, L + 0.3, 0.42), (x, 0, DECK - 0.12 - 0.21), M['beam'], bevel=0.05)
    for y in (-L / 2 + 0.3, -1.2, 1.2, L / 2 - 0.3):
        box(f'cross{y}', (W - 0.2, 0.34, 0.3), (0, y, DECK - 0.12 - 0.42 - 0.15), M['beam'], bevel=0.04)
    # iron corner straps + bolts on the deck edge
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f'strap{sx}{sy}', (0.06, 0.9, 0.5), (sx * (W / 2 + 0.06), sy * (L / 2 - 0.45), DECK - 0.27), M['iron'], bevel=0.01, segs=1)
            for b in range(3): ico(f'bolt{sx}{sy}{b}', 0.05, (sx * (W / 2 + 0.1), sy * (L / 2 - 0.15 - b * 0.3), DECK - 0.2), M['iron'], sub=1)
    # skirt boards round the deck edge (a frame the house sits in)
    for sx in (-1, 1): box(f'skirt{sx}', (0.12, L + 0.24, 0.34), (sx * (W / 2 + 0.06), 0, DECK - 0.05), M['beam'], bevel=0.03)
    for sy in (-1, 1): box(f'skirtE{sy}', (W + 0.24, 0.12, 0.34), (0, sy * (L / 2 + 0.06), DECK - 0.05), M['beam'], bevel=0.03)

def axles(M):
    for y in (-WY, WY):
        rod(f'axle{y}', (-WX - 0.25, y, WR), (WX + 0.25, y, WR), 0.17, M['beam'], verts=12)
        for sx in (-1, 1):
            box(f'axbox{y}{sx}', (0.5, 0.62, 0.62), (sx * (W / 2 - 0.3), y, WR + 0.05), M['iron'], bevel=0.05)
            # leaf spring: three stacked iron leaves from the axle box up to the deck beam
            for k in range(3): box(f'leaf{y}{sx}{k}', (0.22, 1.5 - k * 0.35, 0.05), (sx * (W / 2 - 0.3), y, WR + 0.38 + k * 0.06), M['iron'], bevel=0.015, segs=1)

def pushbar(M, reach):
    # two rails from the back beam (y + L/2) back by `reach`, a crossbar at adult waist height, cloth grips at two hands
    z0, z1 = DECK - 0.3, 1.32
    y0, y1 = L / 2 - 0.4, L / 2 + reach
    for x in (-1.45, 1.45):
        rod(f'rail{x}', (x, y0, z0), (x * 0.92, y1, z1), 0.1, M['beam'], verts=10)
        box(f'railplate{x}', (0.3, 0.5, 0.12), (x, y0 + 0.2, z0 - 0.02), M['iron'], bevel=0.02, segs=1)
    rod('crossbar', (-1.55, y1, z1), (1.55, y1, z1), 0.085, M['pale'], verts=12)
    for x in (-0.75, 0.75): rod(f'grip{x}', (x - 0.28, y1, z1), (x + 0.28, y1, z1), 0.105, M['cloth'], verts=10)
    for x in (-1.334, 1.334): ico(f'peg{x}', 0.11, (x, y1, z1), M['iron'], sub=1)
    # a diagonal brace each side (it reads as built to be pushed for years)
    for x in (-1.45, 1.45): rod(f'brace{x}', (x, y0 + 0.5, DECK - 0.55), (x * 0.95, y0 + reach * 0.55, (z0 + z1) / 2 + 0.05), 0.06, M['beam'], verts=8)

def front(M):
    box('bumper', (W + 0.4, 0.38, 0.38), (0, -L / 2 - 0.22, DECK - 0.45), M['beam'], bevel=0.05)
    torus('towring', 0.2, 0.04, (0, -L / 2 - 0.46, DECK - 0.45), M['iron'], rot=(math.pi / 2, 0, 0))
    # a lantern on a hook at the front left corner
    rod('lhook', (-W / 2 + 0.2, -L / 2 - 0.3, DECK - 0.3), (-W / 2 + 0.2, -L / 2 - 0.62, DECK - 0.1), 0.03, M['iron'], verts=6)
    box('lantb', (0.26, 0.26, 0.05), (-W / 2 + 0.2, -L / 2 - 0.62, DECK - 0.4), M['iron'], bevel=0.01, segs=1)
    box('lantg', (0.2, 0.2, 0.3), (-W / 2 + 0.2, -L / 2 - 0.62, DECK - 0.58), M['glass'], bevel=0.01, segs=1)
    box('lantt', (0.28, 0.28, 0.06), (-W / 2 + 0.2, -L / 2 - 0.62, DECK - 0.75), M['iron'], bevel=0.01, segs=1)

def cargo(M):
    # side ledges (under the eaves, between the wheels) with a strapped water barrel and a crate; a bucket on a hook
    for sx in (-1, 1):
        box(f'ledge{sx}', (0.7, 2.6, 0.1), (sx * (W / 2 + 0.42), 0, DECK - 0.42), M['beam'], bevel=0.02)
        for y in (-0.9, 0.9): rod(f'ledgeK{sx}{y}', (sx * (W / 2 + 0.05), y, DECK - 0.85), (sx * (W / 2 + 0.75), y, DECK - 0.47), 0.045, M['beam'], verts=6)
    bx, by, bz = W / 2 + 0.42, -0.45, DECK - 0.37
    lth('barrel', [(0.0, 0.0), (0.28, 0.0), (0.33, 0.25), (0.34, 0.45), (0.33, 0.65), (0.28, 0.9), (0.0, 0.9)], M['barrel'], segs=20, loc=(bx, by, bz))
    for z in (0.12, 0.78): torus(f'hoop{z}', 0.315, 0.018, (bx, by, bz + z), M['iron'], maj=20, mino=4)
    box('crate', (0.55, 0.6, 0.5), (-(W / 2 + 0.42), 0.5, DECK - 0.37 + 0.25), M['pale'], bevel=0.03)
    for z in (0.12, 0.38): box(f'crateS{z}', (0.57, 0.62, 0.05), (-(W / 2 + 0.42), 0.5, DECK - 0.37 + z), M['beam'], bevel=0.01, segs=1)
    rod('bhook', (W / 2 + 0.1, 1.4, DECK - 0.4), (W / 2 + 0.3, 1.4, DECK - 0.75), 0.025, M['iron'], verts=6)
    lth('bucket', [(0.0, 0.0), (0.15, 0.0), (0.2, 0.32), (0.0, 0.32)], M['tin'], segs=16, loc=(W / 2 + 0.32, 1.4, DECK - 1.15))
    # firewood bundle hung under the deck between the axles (two straps)
    for k in range(7):
        a = k * 2.4; x = 0.28 * math.cos(a) * (k > 0); z = DECK - 0.95 + 0.25 * math.sin(a) * (k > 0)
        rod(f'log{k}', (x, -1.5, z), (x, 1.5, z), 0.12, M['bark'], verts=8)
    for y in (-1.0, 1.0): torus(f'lstrap{y}', 0.45, 0.025, (0, y, DECK - 0.95), M['rope'], rot=(math.pi / 2, 0, 0), maj=16, mino=4)
    for y in (-1.0, 1.0): rod(f'lhang{y}', (0, y, DECK - 0.5), (0, y, DECK - 0.55), 0.03, M['rope'], verts=6)

def ladder(M, h=4.0):
    # t15_ladder: origin = the foot centre, 4.0 tall, leaning toward -Y (three +Z: the wall it stands against is in front of it);
    # the convoy scales it in height to each house's eaves and stands it on the deck at the back wall
    x0, y0 = 0.0, -0.62
    lean = 0.16
    for x in (x0 - 0.32, x0 + 0.32): rod(f'lrail{x}', (x, y0 + 0.62, 0), (x, y0 + 0.62 - lean * h, h + 0.25), 0.055, M['pale'], verts=8)
    n = int(h / 0.42)
    for k in range(1, n + 1):
        z = k * 0.42; y = y0 + 0.62 - lean * (k * 0.42)
        rod(f'rung{k}', (x0 - 0.34, y, z), (x0 + 0.34, y, z), 0.04, M['pale'], verts=6)

def build_wagon(name, reach):
    reset(); M = mats()
    deck(M); axles(M); pushbar(M, reach); front(M); cargo(M)
    join_all(name); done(name)

def build_wheel():
    reset(); M = mats()
    # rim: a lathe ring (rectangular section) around the local Z, then turned so the axis is X
    R0, R1, Wd = WR - 0.2, WR - 0.06, 0.38
    rim = lth('rim', [(R0, -Wd / 2), (R1, -Wd / 2), (R1, Wd / 2), (R0, Wd / 2), (R0, -Wd / 2)], M['beam'], segs=40)
    tyre = lth('tyre', [(R1 - 0.005, -Wd / 2 - 0.01), (WR, -Wd / 2 - 0.01), (WR, Wd / 2 + 0.01), (R1 - 0.005, Wd / 2 + 0.01), (R1 - 0.005, -Wd / 2 - 0.01)], M['iron'], segs=40)
    hub = lth('hub', [(0.0, -0.34), (0.16, -0.34), (0.2, -0.26), (0.26, -0.18), (0.28, 0.0), (0.26, 0.18), (0.2, 0.26), (0.16, 0.34), (0.0, 0.34)], M['beam'], segs=20)
    cap = lth('cap', [(0.0, 0.33), (0.13, 0.33), (0.13, 0.42), (0.0, 0.42)], M['iron'], segs=14)
    ring = lth('hubring', [(0.255, -0.12), (0.29, -0.12), (0.29, -0.04), (0.255, -0.04)], M['iron'], segs=20)
    sp = []
    for k in range(12):
        a = 2 * math.pi * k / 12
        o = rod(f'spoke{k}', (0.22 * math.cos(a), 0.22 * math.sin(a), 0), (R0 * math.cos(a), R0 * math.sin(a), 0), 0.055, M['pale'], verts=8)
    # rivets on the tyre
    for k in range(16):
        a = 2 * math.pi * (k + 0.5) / 16; ico(f'riv{k}', 0.035, (WR * math.cos(a), WR * math.sin(a), Wd / 2 - 0.05), M['iron'], sub=1)
    o = join_all('t15_wheel')
    o.rotation_euler = (0, math.pi / 2, 0); bpy.ops.object.transform_apply(rotation=True)
    done('t15_wheel')

if __name__ == '__main__':
    build_wagon('t15_wagon', 1.25)
    build_wagon('t15_wagon_dad', 2.5)
    build_wheel()
    reset(); ladder(mats()); join_all('t15_ladder'); done('t15_ladder')
