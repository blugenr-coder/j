# Worn props for video #4 "The Golden Ticket" (cast kit; see docs/gt_cast.md). Exports into assets/ (gt_*.glb):
#   gt_stethoscope  the doctor's GOLD stethoscope (loop round the neck, two drops down the chest, chest piece)   -> Torso joint
#   gt_necklace     rich mom's pearls + gold pendant with a green gem                                           -> Torso joint
#   gt_kid_bag      Mia's little bag: strap across the chest, small coral purse with a gold clasp at the hip    -> Torso joint
#   gt_blanket      the pale girl's thick cream blanket wrapped round shoulders, arms and torso (gold hem)     -> Torso joint
#   gt_guard_cap    black peaked guard cap with a gold badge                                                   -> Head joint
#   gt_nurse_cap    small white nurse cap with a gold cross                                                    -> Head joint
#   gt_headband     white terry sweatband with a gold stripe (the old rich joggers)                            -> Head joint
# Conventions (kit.py): Blender Z-up, 1 unit = 1 scene unit, FRONT faces -Y. Origin = the R6 JOINT the prop is parented to,
# in scene units of a height-1 avatar (1 stud = AV_SCALE = 0.407): Torso joint = torso centre (torso 0.814 x 0.407 x 0.814),
# Head joint = the neck (head centre at z = +0.2035, head cube 0.488). Attach in three.js like the watch in scene.js:
#   p.scale.setScalar(1 / AV_SCALE); p.rotation.y = PI; ch.P.Torso.add(p)      (web/lib/gt_cast.js does this)
# Materials with readable names: GtGold (metal), Pearl, Gem, BagBody, BagStrap, BlanketWool, BlanketTrim, CapBlack, CapWhite, Terry.
# Run: python3 src/models/gt_cast_props.py [stethoscope necklace bag blanket cap nurse headband]   (no args = all)
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_street import *
from mathutils import Vector

S = 0.407                      # one stud in scene units
TX, TY, TZ = S, S / 2, S       # torso half extents (x, y = depth, z)
FRONT = -TY                    # torso front surface (y)
HZ, HH = S / 2, 0.6 * S        # head centre z (above the neck joint), head half size
PI = math.pi

def M_gold(): return pmat('GtGold', (1.0, 0.72, 0.18), 0.28, 0.9)

def chain(name, pts, r, m, verts=10):
    """Smooth tube through points (rods + ball joints), joined into one mesh."""
    obs = [rod(f'{name}_{i}', a, b, r, m, verts) for i, (a, b) in enumerate(zip(pts, pts[1:]))]
    obs += [ico(f'{name}_j{i}', r, p, m, sub=1) for i, p in enumerate(pts)]
    return join_list(name, obs)

def bez(p0, p1, p2, n=10):
    p0, p1, p2 = Vector(p0), Vector(p1), Vector(p2)
    return [tuple((1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t * t * p2) for t in [i / n for i in range(n + 1)]]

def finish(name):
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in obs: o.data.name = o.name
    done(name)

# ---------------------------------------------------------------------------------------------- stethoscope (Torso joint)
def build_stethoscope():
    reset(); g = M_gold(); dark = pmat('StethTube', (0.16, 0.12, 0.06), 0.5)
    y = FRONT - 0.02
    # loop round the back of the neck (sits on the shoulders)
    torus('NeckLoop', 0.2, 0.02, (0, 0.0, TZ + 0.015), g, maj=28, mino=8)
    # two drops down the chest
    L = bez((-0.15, -0.13, TZ + 0.02), (-0.2, y, TZ - 0.05), (-0.13, y, 0.02), 10)
    R = bez((0.15, -0.13, TZ + 0.02), (0.2, y, TZ - 0.05), (0.13, y, -0.05), 10)
    chain('DropL', L, 0.02, g); chain('DropR', R, 0.02, g)
    # earpieces (left end): two little gold knobs
    for i, dx in enumerate((-0.035, 0.035)):
        rod(f'Ear{i}', (-0.13 + dx, y, 0.03), (-0.13 + dx * 1.6, y - 0.01, -0.06), 0.012, g)
        ico(f'EarTip{i}', 0.022, (-0.13 + dx * 1.6, y - 0.01, -0.07), dark, sub=2)
    # chest piece (right end): a gold disc with a dark membrane
    rod('StemR', (0.13, y, -0.05), (0.13, y, -0.12), 0.016, g)
    o = cyl('ChestPiece', 0.065, 0.035, (0.13, y - 0.005, -0.16), g, verts=28, rot=(PI / 2, 0, 0), bevel=0.008)
    cyl('Membrane', 0.05, 0.01, (0.13, y - 0.024, -0.16), pmat('StethFace', (0.92, 0.9, 0.85), 0.3), verts=24, rot=(PI / 2, 0, 0))
    finish('gt_stethoscope')

# ---------------------------------------------------------------------------------------------- necklace (Torso joint)
def build_necklace():
    reset(); g = M_gold(); pearl = pmat('Pearl', (0.97, 0.95, 0.9), 0.18, 0.1); gem = pmat('Gem', (0.05, 0.55, 0.3), 0.08, 0.2)
    y = FRONT - 0.012
    arc = bez((-0.17, -0.06, TZ + 0.01), (0.0, y - 0.03, TZ - 0.25), (0.17, -0.06, TZ + 0.01), 16)
    for i, p in enumerate(arc): ico(f'Pearl{i}', 0.022, p, pearl, sub=2)
    # behind the neck (mostly hidden by the hair)
    torus('Back', 0.17, 0.01, (0, 0.03, TZ + 0.012), g, maj=24, mino=6)
    low = arc[len(arc) // 2]
    rod('Bail', (0, y - 0.01, low[2] - 0.015), (0, y - 0.01, low[2] - 0.05), 0.01, g)
    cyl('Pendant', 0.05, 0.022, (0, y - 0.012, low[2] - 0.1), g, verts=6, rot=(PI / 2, 0, 0), bevel=0.006)
    ico('Stone', 0.036, (0, y - 0.03, low[2] - 0.1), gem, scale=(1, 0.55, 1.15), sub=1, smooth=False)
    finish('gt_necklace')

# ---------------------------------------------------------------------------------------------- Mia's bag (Torso joint)
def build_bag():
    reset(); body = pmat('BagBody', (0.95, 0.5, 0.42), 0.6); strap = pmat('BagStrap', (0.62, 0.3, 0.22), 0.7); g = M_gold()
    y = FRONT - 0.018
    # strap: right shoulder -> across the chest -> left hip; and back over the shoulder behind
    chain('StrapF', [(0.26, -0.06, TZ + 0.02), (0.22, y, TZ - 0.06), (-0.16, y, -0.18), (-0.24, y - 0.02, -0.27)], 0.016, strap, verts=8)
    chain('StrapB', [(0.26, -0.06, TZ + 0.02), (0.24, TY + 0.018, TZ - 0.06), (-0.3, TY + 0.018, -0.3), (-0.33, 0.0, -0.33)], 0.016, strap, verts=8)
    box('Purse', (0.24, 0.085, 0.18), (-0.28, y - 0.05, -0.34), body, bevel=0.03)
    box('Flap', (0.245, 0.02, 0.1), (-0.28, y - 0.1, -0.3), pmat('BagFlap', (0.86, 0.38, 0.34), 0.6), bevel=0.012)
    ico('Clasp', 0.022, (-0.28, y - 0.115, -0.33), g, sub=2)
    finish('gt_kid_bag')

# ---------------------------------------------------------------------------------------------- blanket (Torso joint)
def build_blanket():
    reset(); wool = pmat('BlanketWool', (0.93, 0.9, 0.82), 0.95); trim = pmat('BlanketTrim', (0.95, 0.72, 0.25), 0.5, 0.3)
    W, D, z0, z1 = 0.92, 0.3, -0.66, TZ + 0.06
    o = box('Blanket', (2 * W, 2 * D, z1 - z0), (0, 0, (z0 + z1) / 2), wool, bevel=0.14, segs=4)
    # taper: hem a little narrower than the shoulders, shoulders rounded down to the arms
    for v in o.data.vertices:
        z = v.co.z + (z0 + z1) / 2
        u = (z - z0) / (z1 - z0)
        v.co.x *= 0.86 + 0.14 * u
        if z > TZ - 0.1 and abs(v.co.x) > 0.45: v.co.z -= (abs(v.co.x) - 0.45) * 0.55
    # thick rolled collar round the neck
    torus('Collar', 0.2, 0.075, (0, 0.0, TZ + 0.06), wool, maj=24, mino=10)
    # front overlap fold (a raised flap edge, slightly off-centre) and the gold hem
    box('Fold', (0.05, 0.05, z1 - z0 - 0.2), (0.08, -D - 0.0, (z0 + z1) / 2 - 0.05), wool, bevel=0.02)
    box('Hem', (2 * W * 0.86 - 0.1, 2 * D + 0.03, 0.05), (0, 0, z0 + 0.06), trim, bevel=0.02)
    finish('gt_blanket')

# ---------------------------------------------------------------------------------------------- head props (Head joint)
def build_cap():
    reset(); blk = pmat('CapBlack', (0.05, 0.05, 0.06), 0.5); g = M_gold()
    zc = HZ + HH - 0.02
    cyl('Crown', HH + 0.035, 0.15, (0, 0, zc), blk, verts=32, bevel=0.02)
    o = cyl('Top', HH + 0.06, 0.05, (0, 0.01, zc + 0.09), blk, verts=32, bevel=0.015)
    vis = cyl('Visor', HH * 0.9, 0.025, (0, -HH - 0.02, zc - 0.07), blk, verts=32)
    for v in vis.data.vertices:  # keep the front half only
        if v.co.y > 0: v.co.y *= 0.05
    vis.rotation_euler.x = -0.22
    box('Band', (2 * HH + 0.08, 0.012, 0.035), (0, -HH - 0.035, zc - 0.035), g, bevel=0.004)
    cyl('Badge', 0.05, 0.02, (0, -HH - 0.045, zc + 0.03), g, verts=5, rot=(PI / 2, 0, 0), bevel=0.006)
    finish('gt_guard_cap')

def build_nurse():
    reset(); wht = pmat('CapWhite', (0.97, 0.97, 0.96), 0.6); g = M_gold()
    zc = HZ + HH + 0.13
    o = box('NurseCap', (0.42, 0.24, 0.13), (0, -0.04, zc), wht, bevel=0.03)
    for v in o.data.vertices:  # folded front ridge: the front edge stands up higher
        if v.co.y < 0 and v.co.z > 0: v.co.z += 0.03
    box('CrossV', (0.028, 0.01, 0.08), (0, -0.165, zc + 0.02), g, bevel=0.004)
    box('CrossH', (0.08, 0.01, 0.028), (0, -0.165, zc + 0.02), g, bevel=0.004)
    finish('gt_nurse_cap')

def build_headband():
    reset(); terry = pmat('Terry', (0.97, 0.96, 0.93), 0.95); g = M_gold()
    o = box('Band', (2 * HH + 0.05, 2 * HH + 0.05, 0.08), (0, 0, HZ + 0.14), terry, bevel=0.035)
    box('Stripe', (2 * HH + 0.056, 2 * HH + 0.056, 0.02), (0, 0, HZ + 0.14), g, bevel=0.006)
    finish('gt_headband')

ALL = {'stethoscope': build_stethoscope, 'necklace': build_necklace, 'bag': build_bag, 'blanket': build_blanket,
       'cap': build_cap, 'nurse': build_nurse, 'headband': build_headband}
if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a in ALL] or list(ALL)
    for a in args: ALL[a]()
    print('tris', STATS)
