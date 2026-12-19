# kit_v3 demo: four test props built only with kit_v3 (FIX_PLAN C3). Every one must PASS the gate.
#   kv3_padlock      a chunky Roblox padlock (gold body, silver shackle, keyhole decal), hand prop with Grip
#   kv3_crate        a WoodPlanks crate (rmat), frame boards that overlap 2 mm, lifted 1 mm off the ground
#   kv3_stethoscope  black 16-sided tubes, silver headset with ear span 0.6 u, chest piece; Grip at the chest piece
#   kv3_lamp_post    24-sided pole, box lantern, a Glow* bulb (emissive, no shadow in the engine)
# Run: python3 src/models/kit_v3_demo.py [padlock crate stethoscope lamp]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_v3 import *

def padlock():
    reset()
    gold, dark, silver = mat('Gold', '#FFC93C', 0.35), mat('GoldDark', '#D99A1E', 0.4), mat('Silver', '#C8CDD3', 0.3)
    ink = mat('Ink', '#202124', 0.6)
    W, D, H = 0.34, 0.16, 0.3                                     # ~0.8 x 0.4 x 0.75 studs: chunky, reads at 270x480
    body = part('Body', (W, D, H), (0, 0, H / 2 + 0.001), gold, bevel=0.025)
    band = part('Band', (W + 0.012, D + 0.012, 0.05), (0, 0, H * 0.78), dark, bevel=0.01)   # a proud band, not a flush stripe
    sh = tube('Shackle', [(-0.1, 0, H - 0.02), (-0.1, 0, H + 0.12), (0, 0, H + 0.2), (0.1, 0, H + 0.12), (0.1, 0, H - 0.02)], 0.028, silver, sides=20)
    kh = cyl('Keyhole', 0.028, 0.01, (0, -D / 2 - 0.004, H * 0.45), ink, verts=24, rot=(PI / 2, 0, 0))
    ks = part('KeySlot', (0.018, 0.01, 0.06), (0, -D / 2 - 0.004, H * 0.38), ink)
    join('Padlock', [body, band, sh, kh, ks]); grip((0, 0, H * 0.4))
    return export('kv3_padlock')

def crate():
    reset()
    planks = rmat('WoodPlanks', '#B07A45'); frame = rmat('WoodPlanks', '#7A4E2A', name='CrateFrame')
    S = 0.9                                                      # 2.2 studs: a Roblox crate
    core = part('Core', (S, S, S), (0, 0, S / 2), planks)
    P = [core]
    for sx in (-1, 1):                                           # frame boards sit 2 mm proud of the core faces
        for sy in (-1, 1):
            P.append(part('Post', (0.09, 0.09, S + 0.004), (sx * (S / 2 - 0.04), sy * (S / 2 - 0.04), S / 2), frame))
    for z in (0.05, S - 0.05):
        for sy in (-1, 1): P.append(part('RailX', (S - 0.1, 0.1, 0.09), (0, sy * (S / 2 - 0.045 + EPS), z), frame))
        for sx in (-1, 1): P.append(part('RailY', (0.1, S - 0.1, 0.09), (sx * (S / 2 - 0.045 + EPS), 0, z), frame))
    for sy in (-1, 1):                                           # a diagonal brace on the front and back
        b = part('Brace', (S * 1.22, 0.08, 0.09), (0, sy * (S / 2 + 0.01), S / 2), frame, rot=(0, -PI / 4, 0)); P.append(b)
    on_ground(P); join('Crate', P)
    return export('kv3_crate')

def stethoscope():
    reset()
    rub, silver, dk = mat('StethTube', '#202124', 0.55), mat('Silver', '#C8CDD3', 0.3), mat('Diaphragm', '#3A3D42', 0.4)
    # headset: ear span 0.6 u (head 0.5 wide), two silver arms meeting at a Y, a black tube down to the chest piece
    ear = 0.3; yz = 0.42
    P = []
    for s in (-1, 1):
        P.append(tube('Arm', [(s * ear, 0, 0.62), (s * ear * 0.95, 0, 0.56), (s * 0.12, 0, yz + 0.05), (0, 0, yz)], 0.012, silver, sides=16))
        P.append(ball('EarTip', 0.022, (s * ear, 0, 0.635), dk, segs=24))
    P.append(tube('Hose', [(0, 0, yz + 0.01), (0, 0, 0.3), (0.03, -0.02, 0.18), (0.0, -0.03, 0.09), (0, -0.035, 0.035)], 0.014, rub, sides=16))
    P.append(cyl('Bell', 0.05, 0.03, (0, -0.035, 0.022), silver, verts=32, rot=(0, 0, 0)))
    P.append(cyl('Disc', 0.045, 0.006, (0, -0.035, 0.005), dk, verts=32))
    join('Stethoscope', P); grip((0, -0.035, 0.04))
    return export('kv3_stethoscope')

def lamp():
    reset()
    pole, black = mat('LampPole', '#2B2F36', 0.45), mat('LampTrim', '#1A1C20', 0.5)
    bulb = glow_mat('GlowLamp', '#FFE0A0', 3.0)
    H = 4.6
    P = [cyl('Base', 0.22, 0.3, (0, 0, 0.151), pole, verts=32), cyl('Pole', 0.07, H - 0.3, (0, 0, 0.3 + (H - 0.3) / 2 - EPS), pole, verts=24)]
    P.append(part('Cap', (0.42, 0.42, 0.06), (0, 0, H + 0.03 - EPS), black, bevel=0.01))
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(part('Frame', (0.04, 0.04, 0.4), (sx * 0.16, sy * 0.16, H + 0.26 - EPS), black))
    P.append(wedge('RoofF', (0.48, 0.24, 0.16), (0, -0.12, H + 0.54), black)); P.append(wedge('RoofB', (0.48, 0.24, 0.16), (0, 0.12, H + 0.54), black, rot=(0, 0, PI)))
    P.append(part('Top', (0.5, 0.5, 0.04), (0, 0, H + 0.45), black))
    join('LampPost', P)
    join('GlowBulb', [part('GlowBulb', (0.28, 0.28, 0.36), (0, 0, H + 0.24), bulb)])
    return export('kv3_lamp_post')

if __name__ == '__main__':
    which = sys.argv[1:] or ['padlock', 'crate', 'stethoscope', 'lamp']
    ok = {}
    for w in which: ok[w] = {'padlock': padlock, 'crate': crate, 'stethoscope': stethoscope, 'lamp': lamp}[w]()
    print('KIT_V3_DEMO', ok)
