# gt_v3 props: the worst Golden Ticket props rebuilt with kit_v3 (FIX_PLAN C5, MODEL_DIAG §4). Same names, pivots and
# empties as the old GLBs (src/models/gt_props.py), so the story code keeps working; exported through the QA gate.
#   alarm   gt_alarm_light       box housing + opaque red Glow dome; Spin pivot with the reflector and two separate Beam* cones
#   steth   gt_stethoscope_hand  silver chest piece in the fist (Grip), black 16-sided hose, silver Y headset
#           gt_stethoscope       the doctor's worn one: a black U over the shoulders, headset + chest piece on the chest
#   car     gt_gold_car          a Roblox limo: long box body, wedge hood, box pillars, solid doors, opaque dark glass,
#                                32-segment wheels, silver bumper boxes. Pivots DoorFL/FR/RL/RR, WheelFL/FR/RL/RR, empties kept
# Run: python3 src/models/gt_v3_props.py [alarm steth car]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_v3 import *

GOLD, GOLD_D, SILVER, BLACK = '#EDA617', '#BF7F0E', '#C8CDD3', '#202124'

# ===================================================================================================== alarm light
def alarm():
    reset()
    base = mat('AlarmBase', '#2A2C30', 0.5); trim = mat('AlarmTrim', SILVER, 0.35)
    dome = glow_mat('GlowDome', '#D8140C', 0.9); bulb = glow_mat('GlowBulb', '#FFD0B0', 4.0); refl = mat('Reflector', SILVER, 0.2)
    bm_ = beam_mat('BeamAlarmBeam', '#FF3020', 0.16)          # the story softens /AlarmBeam/ materials (act3.js)
    P = [part('Housing', (0.34, 0.34, 0.08), (0, 0, 0.041), base, bevel=0.012),
         cyl('Collar', 0.135, 0.03, (0, 0, 0.08 + 0.015 - EPS), trim, verts=32)]
    join('AlarmLight', P)
    d = [cyl('GlowDome', 0.12, 0.16, (0, 0, 0.093 + 0.08 - EPS), dome, verts=32), ball('GlowDomeTop', 0.12, (0, 0, 0.25), dome, segs=32, scale=(1, 1, 0.55))]
    join('GlowDome', d)
    sp = empty('Spin', (0, 0, 0.18))
    s = [cyl('GlowBulbS', 0.03, 0.06, (0, 0, 0.18), bulb, verts=24), part('Reflector', (0.02, 0.16, 0.12), (-0.04, 0, 0.18), refl)]
    sm = join('SpinMesh', s); sm.parent = sp; sm.matrix_parent_inverse = sp.matrix_world.inverted()
    for sgn in (1, -1):    # 3 u long cones, pointing along +-X from the spin centre (separate Beam* nodes: no shadow, no size)
        b = beam(f'BeamCone{"A" if sgn > 0 else "B"}', 0.05, 0.6, 3.0, (sgn * (0.04 + 1.5), 0, 0.18), bm_, rot=(0, -sgn * PI / 2, 0))
        b.parent = sp; b.matrix_parent_inverse = sp.matrix_world.inverted()
    return export('gt_alarm_light')

# ===================================================================================================== stethoscopes
def steth_hand():
    """Held by the chest piece (Grip, three.js +Y up the forearm): the hose drops from the fist and curls, the headset hangs."""
    reset()
    rub, silver, dk, gold = mat('StethTube', BLACK, 0.55), mat('Silver', SILVER, 0.3), mat('Diaphragm', '#3A3D42', 0.4), mat('GoldTrim', GOLD, 0.35)
    P = [cyl('Bell', 0.055, 0.035, (0, -0.03, 0.0), silver, verts=32, rot=(PI / 2, 0, 0)),
         cyl('Disc', 0.05, 0.008, (0, -0.03 - 0.0175 - 0.004 + EPS, 0.0), dk, verts=32, rot=(PI / 2, 0, 0)),
         cyl('Ring', 0.058, 0.012, (0, -0.03 + 0.012, 0.0), gold, verts=32, rot=(PI / 2, 0, 0)),
         cyl('Stem', 0.012, 0.06, (0, -0.03 + 0.045, 0.0), silver, verts=24, rot=(PI / 2, 0, 0))]
    P.append(tube('Hose', [(0, 0.04, 0.0), (0, 0.07, -0.05), (0.02, 0.07, -0.18), (0.05, 0.04, -0.3), (0.04, 0.01, -0.38)], 0.012, rub, sides=16))
    yz = -0.39
    P.append(cyl('Yoke', 0.018, 0.03, (0.04, 0.01, yz), silver, verts=24))
    for s in (-1, 1):   # the headset hangs folded (tips 0.26 apart): it is in the doctor's hand, not in his ears
        P.append(tube('Arm', [(0.04, 0.01, yz - 0.01), (0.04 + s * 0.06, 0.01, yz - 0.06), (0.04 + s * 0.12, 0.01, yz - 0.03), (0.04 + s * 0.13, 0.01, yz + 0.05)], 0.008, silver, sides=16))
        P.append(ball('EarTip', 0.016, (0.04 + s * 0.13, 0.01, yz + 0.062), dk, segs=24))
    join('StethoscopeHand', P); grip((0, 0.0, 0.0))
    return export('gt_stethoscope_hand')

def steth_worn():
    """Torso prop (gt_cast doctor props: ['gt_stethoscope', 'Torso']), authored round the torso centre in scene units.
    Torso: 0.81 wide, 0.81 tall, 0.407 deep (front face at Blender y = -0.2035). The tube lies over the shoulders behind
    the neck; the chest piece hangs on the left of the chest, the folded headset on the right. Nothing near the face."""
    reset()
    rub, silver, dk, gold = mat('StethTube', BLACK, 0.55), mat('Silver', SILVER, 0.3), mat('StethFace', '#3A3D42', 0.4), mat('GtGold', GOLD, 0.35)
    F = -0.2035 - 0.018; top = 0.407 + 0.016
    P = [tube('NeckLoop', [(-0.15, F, 0.06), (-0.16, F, 0.3), (-0.17, -0.12, top), (-0.12, 0.06, top + 0.01), (0, 0.12, top + 0.01),
                           (0.12, 0.06, top + 0.01), (0.17, -0.12, top), (0.16, F, 0.3), (0.15, F, 0.16)], 0.016, rub, sides=16)]
    # chest piece (left), gold ring: the "gold doctor" accent
    P.append(cyl('ChestPiece', 0.055, 0.03, (-0.15, F - 0.004, 0.02), silver, verts=32, rot=(PI / 2, 0, 0)))
    P.append(cyl('Membrane', 0.047, 0.006, (-0.15, F - 0.004 - 0.015 - 0.003 + EPS, 0.02), dk, verts=32, rot=(PI / 2, 0, 0)))
    P.append(cyl('GoldRing', 0.06, 0.012, (-0.15, F - 0.004 + 0.012, 0.02), gold, verts=32, rot=(PI / 2, 0, 0)))
    # headset (right): yoke, two silver arms opening upward, ear tips
    P.append(cyl('Yoke', 0.02, 0.03, (0.15, F, 0.15), silver, verts=24))
    for s in (-1, 1):
        P.append(tube('Ear', [(0.15, F, 0.14), (0.15 + s * 0.05, F - 0.01, 0.1), (0.15 + s * 0.09, F - 0.015, 0.14), (0.15 + s * 0.095, F - 0.015, 0.22)], 0.009, silver, sides=16))
        P.append(ball('EarTip', 0.017, (0.15 + s * 0.095, F - 0.015, 0.235), dk, segs=24))
    join('Stethoscope', P)
    return export('gt_stethoscope')

# ===================================================================================================== the gold car
def car():
    reset()
    gold = mat('GoldPaint', '#CF8A0C', 0.3); goldd = mat('GoldRim', '#A0650A', 0.35); chrome = mat('Chrome', SILVER, 0.25)   # deeper than GOLD: the big sunlit body washes out
    tint = glass('Tint', '#2E3A48'); tire = mat('Tire', '#1B1C1F', 0.85); under = mat('Undercarriage', '#141518', 0.7)
    black = mat('TrimBlack', '#1A1B1E', 0.5); head = glow_mat('GlowHead', '#FFF4D6', 1.5); tail = glow_mat('GlowTail', '#FF2A1E', 1.5)
    L, hw = 10.0, 1.3; yF, yB = -L / 2, L / 2
    z0, belt, roof = 0.42, 1.45, 2.3
    S = []
    # body: one long gold block (the limo), a wedge hood on the nose, a slightly raised trunk lid, black undercarriage inset
    S.append(part('Body', (2 * hw, L, belt - z0), (0, 0, (z0 + belt) / 2), gold, bevel=0.05))
    S.append(part('Under', (2 * hw - 0.3, L - 0.6, 0.14), (0, 0, z0 + 0.03), under))
    S.append(wedge('Hood', (2 * hw - 0.1, 2.2, 0.16), (0, yF + 1.2 + 0.2, belt + 0.08 - 0.02), gold))
    S.append(part('Trunk', (2 * hw - 0.1, 1.4, 0.1), (0, yB - 0.8, belt + 0.05 - 0.035), gold, bevel=0.02))
    # cabin: an opaque dark glass core from the windscreen to the rear screen, gold box pillars outside it, gold roof slab
    c0, c1 = yF + 2.6, yB - 1.6
    S.append(part('CabinGlass', (2 * hw - 0.14, c1 - c0, roof - belt + 0.04), (0, (c0 + c1) / 2, (belt + roof) / 2 - 0.01), tint))
    S.append(wedge('Windscreen', (2 * hw - 0.14, 0.6, roof - belt + 0.04), (0, c0 - 0.3 + 0.02, (belt + roof) / 2 - 0.005), tint, rot=(0, 0, PI)))
    S.append(wedge('RearScreen', (2 * hw - 0.14, 0.45, roof - belt + 0.04), (0, c1 + 0.225 - 0.02, (belt + roof) / 2 + 0.004), tint))
    S.append(part('Roof', (2 * hw - 0.04, c1 - c0 + 0.2, 0.12), (0, (c0 + c1) / 2, roof + 0.06), gold, bevel=0.03))
    for sx in (-1, 1):
        for yy in (c0, -0.62, 1.33, 2.75, c1):     # A / B / C / D / E pillars (box parts, not rods)
            S.append(part('Pillar', (0.1, 0.14, roof - belt + 0.06), (sx * (hw - 0.07 + 0.03), yy, (belt + roof) / 2 + 0.01), gold))
        S.append(part('Sill', (0.06, L - 1.0, 0.1), (sx * (hw + 0.03 - EPS), 0, z0 + 0.1), chrome))
        S.append(part('BeltLine', (0.04, L - 0.6, 0.05), (sx * (hw + 0.02 - EPS), 0, belt - 0.06), chrome))
        S.append(part('Mirror', (0.22, 0.1, 0.14), (sx * (hw + 0.1), c0 + 0.2, belt + 0.14), gold, bevel=0.02))
        S.append(part('MirrorArm', (0.14, 0.04, 0.04), (sx * (hw + 0.02), c0 + 0.2, belt + 0.1), gold))
    # nose and tail: bumpers, grille, lights (Glow parts), hood ornament
    S.append(part('BumperF', (2 * hw + 0.1, 0.24, 0.24), (0, yF - 0.1, z0 + 0.2), chrome, bevel=0.04))
    S.append(part('BumperR', (2 * hw + 0.1, 0.24, 0.24), (0, yB + 0.1, z0 + 0.2), chrome, bevel=0.04))
    S.append(part('Grille', (1.0, 0.05, 0.4), (0, yF - 0.02, (z0 + belt) / 2 + 0.06), chrome))
    for k in range(6): S.append(part('GrilleBar', (0.04, 0.04, 0.34), (-0.375 + k * 0.15, yF - 0.05, (z0 + belt) / 2 + 0.06), black))
    for sx in (-1, 1):
        S.append(part('GlowHead', (0.34, 0.04, 0.2), (sx * 0.85, yF - 0.015, (z0 + belt) / 2 + 0.12), head))
        S.append(part('GlowTail', (0.36, 0.04, 0.18), (sx * 0.9, yB + 0.015, (z0 + belt) / 2 + 0.15), tail))
    S.append(cyl('OrnBase', 0.05, 0.05, (0, yF + 0.4, belt + 0.14), chrome, verts=24))
    S.append(prism('Ornament', [(0.13 * math.sin(2 * PI * k / 10) * (1 if k % 2 == 0 else 0.45), 0.13 * math.cos(2 * PI * k / 10) * (1 if k % 2 == 0 else 0.45)) for k in range(10)], 0.035, (0, yF + 0.4, belt + 0.27), goldd))
    join('GoldCar', S)
    # doors: hinge at the front edge, the door runs back from it (DoorRR.rotation.y = -1.25 opens it, act2.js)
    for tag, y0, y1 in (('F', -1.85, -0.68), ('R', 1.35, 2.68)):
        for sx, sd in ((-1, 'L'), (1, 'R')):
            pv = empty(f'Door{tag}{sd}', (sx * 1.25, y0, 0.85))
            D = [part('Panel', (0.07, y1 - y0 - 0.04, belt - z0 - 0.12), (sx * (hw + 0.035 - 0.01), (y0 + y1) / 2, (z0 + belt) / 2 + 0.04), gold),
                 part('Handle', (0.04, 0.22, 0.05), (sx * (hw + 0.08 - 0.01), y1 - 0.25, belt - 0.2), chrome),
                 part('DoorGlass', (0.05, y1 - y0 - 0.16, roof - belt - 0.06), (sx * (hw - 0.02), (y0 + y1) / 2, (belt + roof) / 2 - 0.06), tint)]
            m = join(f'Door{tag}{sd}_mesh', D); m.parent = pv; m.matrix_parent_inverse = pv.matrix_world.inverted()
    # wheels: 32-segment tyre, gold hub, silver cap; pivot at the axle (WheelXX.rotation.x rolls it)
    for tag, y in (('F', -3.75), ('R', 3.85)):
        for sx, sd in ((-1, 'L'), (1, 'R')):
            pv = empty(f'Wheel{tag}{sd}', (sx * 1.37, y, 0.52))
            Wp = [cyl('Tyre', 0.52, 0.36, (sx * 1.37, y, 0.52), tire, verts=32, rot=(0, PI / 2, 0)),
                  cyl('Hub', 0.3, 0.38, (sx * 1.37, y, 0.52), goldd, verts=32, rot=(0, PI / 2, 0)),
                  cyl('Cap', 0.12, 0.4, (sx * 1.37, y, 0.52), chrome, verts=24, rot=(0, PI / 2, 0))]
            m = join(f'Wheel{tag}{sd}_mesh', Wp); m.parent = pv; m.matrix_parent_inverse = pv.matrix_world.inverted()
    # story empties (three.js positions of the old car, converted: three (x, y, z) = Blender (x, -y... see kit.py axis map)
    for n, p in (('DoorStepL', (-1.85, 2.05, 0)), ('DoorStepR', (1.85, 2.05, 0)), ('GrabBar', (0, -1.0, 0.66)), ('HangSpot', (0, 0, 0.36)), ('SeatSpot', (0, 2.95, 1.4))):
        empty(n, p)
    return export('gt_gold_car')

if __name__ == '__main__':
    jobs = dict(alarm=alarm, steth=lambda: (steth_hand(), steth_worn()), car=car)
    for k in (sys.argv[1:] or list(jobs)): print('GT_V3', k, jobs[k]())
