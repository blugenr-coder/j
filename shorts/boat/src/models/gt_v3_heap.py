# gt_trash_heap rebuilt with kit_v3 (FIX_PLAN C5, MODEL_DIAG §1 #5, §4.5): a stepped pile of flat-coloured part terraces
# with crates, tyres, boxes, a fridge, a mattress and garbage bags as rounded boxes, plus the banana-peel landing piles.
# Same empties as the old heap (common.js / act3.js): LandSpot (three (3.5, 2.777, 4.5)), LandSpot2 ((4.6, 1.942, 5.2)),
# HeapTop ((0, 4.95, 0)), DumpSpot ((11.5, 0, 4.5)); the truck's lane in front of DumpSpot stays clear.
# Run: python3 src/models/gt_v3_heap.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_v3 import *

A_, B_ = 14.0, 11.0                       # terrace footprint semi-axes at the ground (Blender x, y)
TOPS = [0.45, 0.95, 1.45, 1.93, 2.45, 2.95, 3.45, 3.95, 4.45, 4.93]
LS = [(3.5, -4.5, 2.777), (4.6, -5.2, 1.942)]   # landing spots (Blender coords): the peel piles end exactly there
rad = lambda t: 1 - (t / 5.0) ** 0.8

def surface(x, y, objs):
    """Top of the terraces at (x, y): the highest box top covering the point (ray cast straight down)."""
    dg = bpy.context.evaluated_depsgraph_get(); best = 0.0
    for o in objs:
        oi = o.matrix_world.inverted(); org = oi @ Vector((x, y, 20)); d = (oi.to_3x3() @ Vector((0, 0, -1))).normalized()
        ok, loc, n, i = o.ray_cast(org, d)
        if ok: best = max(best, (o.matrix_world @ loc).z)
    return best

def build():
    reset(); rng = np.random.default_rng(51)
    dirt = [rmat('Sand', '#7B6447', name='HeapDirt'), rmat('Sand', '#6A5A4A', name='HeapDirtDark')]
    crate = rmat('WoodPlanks', '#9C6B3C', name='CrateWood'); board = rmat('WoodPlanks', '#6E5034', name='JunkWood')
    card = mat('Cardboard', '#B8915A', 0.8); tyre = mat('Rubber', '#1E1F22', 0.85); hub = mat('RimGrey', '#8A9099', 0.4)
    bags = [mat('BagBlack', '#24262B', 0.35), mat('BagGreen', '#2F5D34', 0.35), mat('BagGrey', '#5E636B', 0.4)]
    tie = mat('BagTie', '#E8C33A', 0.5); fridge = mat('FridgeWhite', '#E6E4DC', 0.4); dark = mat('TrimBlack', '#2A2B2E', 0.5)
    matt = mat('Mattress', '#D9D2C2', 0.85); pipe = mat('MattressPiping', '#4F7FB8', 0.6)
    can_r, can_s = mat('CanRed', '#C8302A', 0.4), mat('CanSilver', '#C8CDD3', 0.3); bottle = mat('BottleGreen', '#3E8A4E', 0.25)
    peel, peel_d = mat('BananaPeel', '#F2CD32', 0.5), mat('PeelBrown', '#7A5A22', 0.6); peel_bed = mat('PeelBed', '#A88A3A', 0.8)
    T = []                                 # terraces: 3 overlapping turned boxes per step (stepped Roblox parts)
    for k, t in enumerate(TOPS):
        r = rad(t); a, b = A_ * r, B_ * r; z0 = (TOPS[k - 1] - 0.3) if k else 0.001; m = dirt[k % 2]
        for (sx, sy, yaw) in ((0.92, 0.62, 0.0), (0.62, 0.92, 0.0), (0.78, 0.78, 0.35 + 0.1 * k)):
            T.append(part(f'Step{k}', (2 * a * sx, 2 * b * sy, t - z0), (0, 0, (z0 + t) / 2), m, rot=(0, 0, yaw)))
    J = []
    clear = lambda x, y: not (x > 7.5 and -9 < y < 0) and all(math.hypot(x - p[0], y - p[1]) > 1.6 for p in LS)
    def spot(rmax=0.95):
        for _ in range(200):
            q, rr = rng.uniform(0, 2 * PI), math.sqrt(rng.uniform(0, 1)) * rmax
            x, y = A_ * rr * math.cos(q) * 0.92, B_ * rr * math.sin(q) * 0.92
            if clear(x, y): return x, y
        return 0, 0
    def on(o, x, y, sink=0.06):
        """Sit part o (built around z=0) on the terraces at (x, y), sunk a little so it never floats."""
        lo, hi = bbox(o); o.location.z += surface(x, y, T) - lo.z - sink
    # garbage bags: rounded boxes with a yellow tie on top
    for i in range(34):
        x, y = spot(); s = rng.uniform(0.55, 0.85); m = bags[i % 3]; yaw = rng.uniform(0, PI)
        b = rbox('Bag', (s, s * 0.85, s * 0.8), (x, y, 0), m, r=s * 0.22, rot=(0, 0, yaw))
        tt = part('BagTie', (0.12, 0.12, 0.12), (x, y, s * 0.4 + 0.03), tie, rot=(0, 0, yaw)); on(b, x, y); tt.location.z += b.location.z
        J += [b, tt]
    for i in range(9):                     # crates (WoodPlanks), cardboard boxes
        x, y = spot(0.85); s = rng.uniform(0.7, 1.0); yaw = rng.uniform(0, PI)
        c = part('Crate', (s, s, s), (x, y, 0), crate if i % 2 else card, bevel=0.02, rot=(rng.uniform(-0.15, 0.15), 0, yaw)); on(c, x, y, 0.12); J.append(c)
    for i in range(7):                     # tyres lying flat or leaning
        x, y = spot(0.9); lean = rng.uniform(0, 0.5)
        t1 = torus('Tyre', 0.38, 0.16, (x, y, 0), tyre, rot=(lean, 0, rng.uniform(0, PI)))
        t2 = cyl('TyreHub', 0.24, 0.12, (x, y, 0), hub, rot=(lean, 0, 0)); on(t1, x, y, 0.08); t2.location.z = t1.location.z; J += [t1, t2]
    for i in range(6):                     # planks
        x, y = spot(0.9); p = part('Plank', (2.2, 0.3, 0.1), (x, y, 0), board, rot=(0, rng.uniform(-0.25, 0.25), rng.uniform(0, PI))); on(p, x, y, 0.04); J.append(p)
    for i in range(14):                    # cans and bottles
        x, y = spot(); m = [can_r, can_s, bottle][i % 3]
        c = cyl('Can', 0.09, 0.26, (x, y, 0), m, rot=(PI / 2, 0, rng.uniform(0, PI))); on(c, x, y, 0.03); J.append(c)
    # the big pieces: a fridge on its side, a mattress, an old TV box
    x, y = -4.5, 2.5; f = part('Fridge', (1.0, 0.9, 2.0), (x, y, 0), fridge, bevel=0.04, rot=(PI / 2 - 0.3, 0, 0.6)); on(f, x, y, 0.3)
    fh = part('FridgeHandle', (0.08, 0.1, 0.6), (x, y, 0), dark, rot=(PI / 2 - 0.3, 0, 0.6)); fh.location = f.location + Vector((0.3, -0.75, 0.2)); J += [f]
    x, y = -1.5, -6.0; mt = rbox('Mattress', (2.4, 1.5, 0.3), (x, y, 0), matt, r=0.1, rot=(0.15, -0.1, -0.4)); on(mt, x, y, 0.08); J.append(mt)
    x, y = 6.5, 3.5; tv = part('TVBox', (0.9, 0.8, 0.75), (x, y, 0), dark, bevel=0.03, rot=(0, 0.2, 0.8)); on(tv, x, y, 0.1); J.append(tv)
    # the banana-peel landing piles: a soft yellow mound topped with peels, its top exactly at the landing spot
    P = []
    for k, (x, y, zt) in enumerate(LS):
        s0 = surface(x, y, T); assert s0 <= zt + 0.005, f'terrace above LandSpot{k}: {s0}'
        P.append(rbox('PeelPile', (1.8, 1.5, zt - s0 + 0.3), (x, y, (zt + s0 - 0.3) / 2 - 0.06), peel_bed, r=0.2))
        for i in range(22):                # 4-petal peels lying on the pile (thick, flat-shaded)
            a = 2 * PI * i / 7.3 + rng.uniform(-0.2, 0.2); d = rng.uniform(0.0, 0.7)
            px, py = x + math.cos(a) * d, y + math.sin(a) * d * 0.8
            poly = [(0.0, 0.0)] + [(math.cos(q) * (0.36 if j % 2 == 0 else 0.09), math.sin(q) * (0.36 if j % 2 == 0 else 0.09)) for j, q in enumerate(np.linspace(0, 2 * PI, 9)[:-1])]
            pr = prism('Peel', poly[1:], 0.04, (px, py, zt - 0.047 + 0.0065 * i), peel if i % 3 else peel_d, rot=(PI / 2, 0, rng.uniform(0, PI))); P.append(pr)
    join('TrashHeap', T + J + [fh] + P)
    for n, p in (('LandSpot', LS[0]), ('LandSpot2', LS[1]), ('HeapTop', (0, 0, 4.95)), ('DumpSpot', (11.5, -4.5, 0))): empty(n, p)
    return export('gt_trash_heap')

if __name__ == '__main__': print('GT_V3 heap', build())
