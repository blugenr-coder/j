# #14 "Never Climb the Mountain": THE VOLCANO'S ROCKS (docs/audit14/REDO_PLAN.md V1 / V2). -> assets/t14_mtn_rocks.glb
# Replaces the flat-shaded dodecahedron "dice" (one silhouette for every rock): every piece is a chiselled convex hull with
# bevelled chamfers, strata on its sides (three rock tones), an ash / lichen top and a soot base band.
# Nodes (each modelled round its own origin = ground contact centre; laid out along X only for viewing, the loader ignores
# the node offset). Blender Z-up -> three Y-up.
#   rock_a   round boulder ~2 across                 rock_b   flat slab 2.6 x 1.8, 0.6 high
#   rock_c   leaning spire 1.2 across, 2.6 high      rock_d   stacked strata block (3 offset layers) 2.2 high
#   rock_e   cluster of 3 small rocks                rock_f   a boulder split in two (a dark gap)
#   rock_m   mossy boulder (the green lower slope)   rock_g   gravel heap (scree)
#   hot_a / hot_b   hot rocks: black crust, glowing cracks (EMISSION map; the loader scales emissive by the shot's heat)
#   crag_a / crag_b / crag_c   crater-rim crags: 4-6 stepped layered tiers, 4-6 high (the broken rim, not dice)
#   stump / snag    a charred stump, a dead burnt tree (the burned SW side)
# Run: cd /home/user/j/shorts/s14 && python3 src/models/t14_mtn_rocks.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_mtn_kit import *

def mats():
    M = {}
    M['top'] = tmat('RockTop', tex_top(256, 2, (0.30, 0.28, 0.27), ash=0.45), 0.95)
    M['side'] = tmat('RockStrata', tex_strata(256, 1), 0.92)
    M['base'] = tmat('RockSoot', tex_top(128, 5, (0.08, 0.07, 0.07)), 1.0)
    MM = {'top': tmat('MossTop', tex_top(256, 12, (0.26, 0.26, 0.22), moss=1.0), 0.95),
          'side': tmat('MossStrata', tex_strata(256, 13, moss=0.55), 0.92), 'base': M['base']}
    hc, he = tex_hot(256, 3)
    HM = {'top': tmat('HotRock', hc, 0.85, he, 3.0)}; HM['side'] = HM['top']; HM['base'] = HM['top']
    CM = {'top': tmat('CragTop', tex_top(256, 22, (0.24, 0.18, 0.16), ash=0.2), 0.95), 'side': tmat('CragStrata', tex_strata(256, 21, bands=9), 0.92), 'base': M['base']}
    return M, MM, HM, CM

def build():
    reset(); M, MM, HM, CM = mats(); R = np.random.default_rng(14); X = [0]
    def at(o, w=4.0): o.location.x += X[0]; X[0] += w; return o
    # rock_a: round boulder
    at(rock('rock_a', R, M, 1.05, 0.95, 0.85, n=26, jit=0.12))
    # rock_b: flat slab with a flat top
    at(rock('rock_b', R, M, 1.35, 0.95, 0.5, n=18, jit=0.1, flat_top=0.55, top_n=0.7))
    # rock_c: leaning spire
    o = rock('rock_c', R, M, 0.6, 0.55, 1.35, n=14, jit=0.25); o.rotation_euler = (0.12, -0.18, 0.4); at(o)
    # rock_d: stacked strata block (3 offset layers, each a flat slab)
    parts = []; z = 0.0
    for k, (sx, sy, sz) in enumerate(((1.2, 1.0, 0.42), (1.0, 0.85, 0.38), (0.75, 0.62, 0.34))):
        p = rock(f'd{k}', R, M, sx, sy, sz, n=16, jit=0.1, flat_top=sz * 1.65, top_n=0.7, base=(k == 0))
        p.location = ((R.random() - 0.5) * 0.3, (R.random() - 0.5) * 0.3, z); p.rotation_euler.z = R.random() * 0.6; z += sz * 1.55; parts.append(p)
    at(join('rock_d', parts))
    # rock_e: cluster
    parts = [rock(f'e{k}', R, M, s, s * 0.9, s * 0.75, n=14, loc=(dx, dy, 0)) for k, (s, dx, dy) in enumerate(((0.7, 0, 0), (0.45, 0.85, 0.3), (0.35, -0.55, 0.6)))]
    at(join('rock_e', parts))
    # rock_f: a boulder split in two (the halves lean apart)
    pts = ellipsoid_pts(R, 26, 1.1, 0.9, 0.9, 0.12, flat_bot=-0.1, z0=0.75)
    A = hull('fA', split_pts(pts, (1, 0.2, 0), -0.08, -1)); B = hull('fB', split_pts(pts, (1, 0.2, 0), 0.08, 1))
    for p in (A, B): bevel(p, 0.06); skin_rock(p, M['top'], M['side'], M['base'], 0.15)
    A.rotation_euler.y = 0.08; B.rotation_euler.y = -0.1; B.location.x = 0.12
    at(join('rock_f', [A, B]))
    # rock_m: mossy boulder
    at(rock('rock_m', R, MM, 1.0, 0.9, 0.75, n=24, jit=0.14))
    # rock_g: scree heap (many small chips on a low mound)
    parts = [rock('gmound', R, M, 1.3, 1.1, 0.35, n=18, jit=0.1)]
    for k in range(14):
        a = R.random() * 6.28; rr = R.random() ** 0.6 * 1.2; s = 0.12 + 0.16 * R.random()
        p = rock(f'g{k}', R, M, s, s * 0.8, s * 0.6, n=9, jit=0.2, base=False); p.location = (math.cos(a) * rr, math.sin(a) * rr, 0.28 * (1 - rr / 1.3)); p.rotation_euler = (R.random(), R.random(), R.random()); parts.append(p)
    at(join('rock_g', parts))
    # hot rocks
    at(rock('hot_a', R, HM, 0.9, 0.8, 0.6, n=20, jit=0.15))
    o = rock('hot_b', R, HM, 1.2, 0.7, 0.45, n=16, jit=0.15, flat_top=0.6); at(o)
    # crater-rim crags: stepped tiers leaning outward a little
    for name, tiers, w0 in (('crag_a', 5, 2.4), ('crag_b', 4, 2.0), ('crag_c', 6, 1.8)):
        parts = []; z = 0.0; ox = oy = 0.0
        for k in range(tiers):
            sx = w0 * (1 - 0.13 * k) * (0.9 + 0.2 * R.random()); sy = sx * (0.7 + 0.25 * R.random()); sz = 0.45 + 0.35 * R.random()
            p = rock(f'{name}{k}', R, CM, sx, sy, sz, n=18, jit=0.12, flat_top=sz * 1.7, top_n=0.72, base=(k == 0))
            ox += (R.random() - 0.5) * 0.35; oy += (R.random() - 0.3) * 0.25
            p.location = (ox, oy, z); p.rotation_euler.z = (R.random() - 0.5) * 0.8; z += sz * 1.15; parts.append(p)
        # a broken shard leaning on its side
        s = rock(f'{name}s', R, CM, 0.5, 0.35, 1.0, n=12, jit=0.2); s.location = (w0 * 0.8, 0.3, 0); s.rotation_euler = (0.0, 0.5, 0.3); parts.append(s)
        at(join(name, parts), 6)
    # charred stump + snag (burned side)
    CH = tmat('Charcoal', tex_hot(128, 31, 10)[0] * 1.4, 0.95)
    EMB = pmat('Ember', (0.08, 0.03, 0.02), 0.9)
    s = cyl('stump0', 0.34, 0.7, (0, 0, 0.35), CH, verts=9, r2=0.26, bev=0.03)
    for k in range(4):
        a = k * 1.6 + 0.3; r_ = cyl(f'root{k}', 0.12, 0.6, (math.cos(a) * 0.35, math.sin(a) * 0.35, 0.06), CH, verts=6, r2=0.04, rot=(math.pi / 2 - 0.25, 0, a + math.pi / 2))
        s = join('stump0', [s, r_])
    s.name = 'stump'; box_uv(s, 1.2); at(s, 2)
    parts = [cyl('snagT', 0.22, 4.2, (0, 0, 2.1), CH, verts=8, r2=0.07, bev=0.02)]
    for k, (z, a, L) in enumerate(((2.2, 0.4, 1.4), (2.9, 2.6, 1.1), (3.4, 4.4, 0.8), (1.6, 5.2, 0.9))):
        b = cyl(f'snagB{k}', 0.08, L, (0, 0, 0), CH, verts=6, r2=0.02)
        b.rotation_euler = (0, 0.9, a); b.location = (math.cos(a) * L * 0.38, math.sin(a) * L * 0.38, z + 0.3); parts.append(b)
    o = join('snag', parts); box_uv(o, 1.2); o.rotation_euler.y = 0.05; at(o, 2)
    export('t14_mtn_rocks')

if __name__ == '__main__':
    build()
