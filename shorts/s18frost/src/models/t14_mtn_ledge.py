# #14 "Never Climb the Mountain": MIA'S LEDGE (REDO_PLAN V2, audit L18 / L19). -> assets/t14_mtn_ledge.glb
# The lip on the SW inner wall of the crater that cracks and splits on "The rock cracked. She slipped." Two real pieces cut
# from ONE rock (matching faces, a pre-cut hairline seam on the top), strata on the sides, a flat walkable top at y 0.25.
# The split faces are HOT (a glowing crack network): when the outer slab tips, the fresh break glows.
# Frame = erupt14.js's ledge group (three coords): local +Z = out over the lava pool, y up, the top at y +0.25.
#   ledge_a   the inner rock (stays): its origin = the group origin; buried in the wall (z < -1.2), a buttress down to y -6
#   ledge_b   the outer slab + its keel: origin = the PIVOT (group-local (0, -1.1, 0.75), at the slab's inner bottom edge);
#             Mia stands on it at group-local (0, 0.25, 2.0)
# Run: cd /home/user/j/shorts/s14 && python3 src/models/t14_mtn_ledge.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_mtn_kit import *

T = lambda x, y, z: (x, -z, y)            # three -> Blender
PIV = (0.0, -1.1, 0.75)
SPLIT_N = np.array([0.0, -0.18, 1.0])     # the break plane (three coords): z = 0.75 + 0.18 y (leans back at the bottom)
SPLIT_D = 0.75

def cloud(R, n, x, y, z, top=0.25):
    pts = []
    for _ in range(n):
        p = [R.uniform(*x), R.uniform(*y), R.uniform(*z)]
        # round the box corners (a rock, not a brick)
        cx = (x[0] + x[1]) / 2; hw = (x[1] - x[0]) / 2
        p[0] = cx + (p[0] - cx) * (1 - 0.25 * ((p[1] - y[0]) / (y[1] - y[0]) - 0.5) ** 2)
        p[1] = min(p[1], top); pts.append(p)
    # the flat walkable top: a ring of points at exactly y = top
    for k in range(14):
        a = k / 14 * 2 * math.pi; pts.append([cx + math.cos(a) * hw * 0.92, top, (z[0] + z[1]) / 2 + math.sin(a) * (z[1] - z[0]) * 0.46])
    return pts

def skin_split(o, M, hot, origin):
    """strata / top materials, then the faces lying on the split plane -> the hot material"""
    skin_rock(o, M['top'], M['side'], M['base'], base_h=0.6, z_world=0.0, top_n=0.8)
    me = o.data; me.materials.append(hot); hi = len(me.materials) - 1
    nB = Vector(T(*(SPLIT_N / np.linalg.norm(SPLIT_N))))
    for p in me.polygons:
        c = p.center; c3 = np.array([c.x + origin[0], c.z + origin[1], -c.y + origin[2]])
        if abs(c3.dot(SPLIT_N / np.linalg.norm(SPLIT_N)) - SPLIT_D / np.linalg.norm(SPLIT_N)) < 0.12 and abs(p.normal.dot(nB)) > 0.85: p.material_index = hi

def build():
    reset(); R = np.random.default_rng(18)
    M = {'top': tmat('LedgeTop', tex_top(256, 51, (0.16, 0.13, 0.12), ash=0.15), 0.95), 'side': tmat('LedgeStrata', tex_strata(256, 52, bands=8) * 0.6, 0.92),
         'base': tmat('LedgeSoot', tex_hot(128, 53, 9)[0] * 1.6, 1.0)}
    hc, he = tex_hot(256, 54, 9); HOT = tmat('LedgeBreak', hc, 0.85, he, 4.0)
    nn = SPLIT_N / np.linalg.norm(SPLIT_N); dd = SPLIT_D / np.linalg.norm(SPLIT_N)
    # ---- one rock for both pieces: the inner body (buried in the wall) + the outer slab (with a keel under it)
    body = cloud(R, 70, (-2.3, 2.3), (-2.0, 0.25), (-3.4, 1.3))
    butt = cloud(R, 40, (-1.6, 1.6), (-6.5, -1.5), (-2.4, 0.4), top=-1.4)       # the buttress down into the lava
    slab = cloud(R, 60, (-1.75, 1.75), (-0.75, 0.25), (0.4, 3.6))
    keel = cloud(R, 34, (-1.4, 1.4), (-2.6, -0.4), (0.5, 2.6), top=-0.4)
    # ledge_a: everything behind the break plane
    A = hull('ledge_a_body', [T(*p) for p in split_pts(body, nn, dd - 0.02, -1)])
    B2 = hull('ledge_a_butt', [T(*p) for p in split_pts(butt, nn, dd - 0.3, -1)])
    for o in (A, B2): bevel(o, 0.07); skin_split(o, M, HOT, (0, 0, 0))
    # a little rubble on the inner rock's back half (not where anyone stands at the lip)
    rub = []
    for k in range(7):
        s = 0.12 + 0.18 * R.random(); o = rock(f'rub{k}', R, M, s, s * 0.8, s * 0.6, n=10, jit=0.2, base=False)
        x, z = R.uniform(-2.0, 2.0), R.uniform(-3.0, -1.6); o.location = T(x, 0.2, z); o.rotation_euler.z = R.random() * 6; rub.append(o)
    a = join('ledge_a', [A, B2] + rub)
    # ledge_b: in front of the plane, expressed relative to the pivot
    pts = split_pts(slab + keel, nn, dd + 0.02, 1)
    Bo = hull('ledge_b', [T(p[0] - PIV[0], p[1] - PIV[1], p[2] - PIV[2]) for p in pts]); bevel(Bo, 0.06)
    skin_split(Bo, M, HOT, PIV)
    Bo.location.x = 0   # (the node sits at the pivot; the loader puts it under erupt14's pivot group)
    export('t14_mtn_ledge')

if __name__ == '__main__':
    build()
