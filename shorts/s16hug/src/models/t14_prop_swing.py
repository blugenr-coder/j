# #14 PROPS: THE MELTED SWING SET (line 3 "A melted swing set", REDO_PLAN V4). Fifty years after the lava: a playground A-frame
# swing whose top bar SAGS in the middle like warm wax, one A-leg buckled at the knee, the paint burnt off to scorched rusty steel
# (a few red paint flakes left), the chains drooping: one seat still hangs askew from a single fused chain, its rubber strap melted
# into drips; the other seat's chains snapped, the seat fallen and melted into a black puddle on the ash.
#   t14_prop_swing   origin = the ground centre; the top bar along X (4.4 wide), the legs splay along Y (+-0.95), ~2.45 tall
# Run: python3 src/models/t14_prop_swing.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_prop_kit import *

def chain(tag, pts, M, link=0.07, r=0.011):
    """Chain links (alternating 90 deg tori) along a polyline."""
    P = [Vector(p) for p in pts]; out = []
    L = sum((P[i + 1] - P[i]).length for i in range(len(P) - 1)); n = max(2, int(L / link)); seg = 0; acc = 0.0
    for k in range(n):
        d = k * L / n
        while seg < len(P) - 2 and acc + (P[seg + 1] - P[seg]).length < d: acc += (P[seg + 1] - P[seg]).length; seg += 1
        a, b = P[seg], P[seg + 1]; t = (d - acc) / max(1e-6, (b - a).length); p = a.lerp(b, min(1, t)); dv = (b - a).normalized()
        o = torus(f'{tag}{k}', link * 0.5, r, p, M, maj=12, mino=5); o.scale = (0.55, 1.0, 1)
        o.rotation_mode = 'QUATERNION'; q = dv.to_track_quat('Y', 'Z')
        o.rotation_quaternion = q @ Matrix.Rotation(math.pi / 2 * (k % 2), 4, 'Y').to_quaternion(); out.append(o)
    return out

def build():
    fresh()
    STEEL = tmat('ScorchedSteel', 'swing_steel', lambda: tex_metal_rust(256, 41, (0.26, 0.24, 0.23)), rough=0.72, metal=0.55)
    PAINT = pmat('BurntPaint', (0.42, 0.08, 0.06), 0.85)
    CH = tmat('ChainRust', 'swing_chain', lambda: tex_metal_rust(128, 43, (0.22, 0.2, 0.19)), rough=0.7, metal=0.6)
    RUB = pmat('MeltedRubber', (0.045, 0.04, 0.038), 0.6)
    ASH = tmat('AshPuddle', 'swing_ash', lambda: tex_ash(256, 44), rough=1.0)
    W, D, Hh = 2.2, 0.95, 2.45
    # the A-legs: tubes from the feet to the bar ends; the +X end buckled (a knee bend + it leans in)
    lt = Vector((-W + 0.12, 0, Hh)); rt = Vector((W - 0.25, 0, Hh - 0.55))
    for sy in (-1, 1):
        tube(f'legL{sy}', [(-W, sy * D, 0), (-W + 0.04, sy * D * 0.5, Hh * 0.5), lt + Vector((0, sy * 0.06, 0))], 0.055, STEEL, verts=12)
        # buckled: the lower leg straight, then a kink outward, the upper part leaning in and down
        tube(f'legR{sy}', [(W, sy * D, 0), (W - 0.02, sy * D * 0.72, 0.75), (W + 0.12, sy * D * 0.52, 1.1), (W - 0.1, sy * D * 0.26, 1.5), rt + Vector((0, sy * 0.06, 0))], 0.055, STEEL, verts=12)
        cyl(f'footL{sy}', 0.1, 0.06, (-W, sy * D, 0.03), STEEL, verts=12); cyl(f'footR{sy}', 0.1, 0.06, (W, sy * D, 0.03), STEEL, verts=12)
    # the top bar: sagging between the two A tops (a catenary-ish droop, deepest a bit right of centre), a wax-like thickening
    # where it sags most, and drips hanging off it
    bar = []
    for k in range(25):
        t = k / 24; x = lt.x + (rt.x - lt.x) * t; z = lt.z + (rt.z - lt.z) * t - 0.62 * math.sin(math.pi * t) ** 1.4 * (0.8 + 0.4 * t)
        bar.append((x, 0.02 * math.sin(t * 7), z))
    tube('bar', bar, 0.07, STEEL, verts=14, rfn=lambda u: 0.07 * (1 + 0.45 * math.exp(-((u - 0.58) / 0.12) ** 2)))
    for (u, L) in [(0.45, 0.22), (0.58, 0.34), (0.63, 0.2), (0.72, 0.14)]:
        k = int(u * 24); x, y, z = bar[k]
        tube(f'drip{u}', [(x, y, z - 0.04), (x + 0.01, y, z - L * 0.5), (x - 0.01, y, z - L)], 0.03, STEEL, verts=8, rfn=lambda t: 0.032 * (1 - 0.6 * t) + 0.012 * math.exp(-((t - 0.95) / 0.06) ** 2))
        blob(f'dripball{u}', 0.025, (x - 0.01, y, z - L - 0.01), STEEL, scale=(1, 1, 1.5))
    # paint flakes left on the legs (red), soot rings at the joints
    for k, (x, z) in enumerate([(-W + 0.02, 0.6), (-W + 0.05, 1.4), (W - 0.01, 0.4)]):
        for sy in (-1, 1): o = box(f'flake{k}{sy}', (0.07, 0.04, 0.12), (x + 0.04 * sy, sy * D * (1 - z / Hh) * 0.98 - 0.055 * sy, z), PAINT, bevel=0.01, segs=1)
    # SEAT 1 (left): hanging askew from ONE fused chain (the other chain stretched and broken, hanging short), its strap melted
    x1 = bar[7][0]; zt1 = bar[7][2] - 0.05
    c1 = [(x1 - 0.1, 0, zt1), (x1 - 0.14, 0.02, zt1 - 0.6), (x1 - 0.2, 0.02, zt1 - 1.2), (x1 - 0.25, 0.0, zt1 - 1.62)]
    chain('ch1a', c1, CH)
    chain('ch1b', [(x1 + 0.28, 0, bar[9][2] - 0.05), (x1 + 0.3, 0.01, bar[9][2] - 0.55), (x1 + 0.27, 0.0, bar[9][2] - 0.75)], CH)
    seat_z = zt1 - 1.6
    # the strap: a bent, sagging slab drooping off the chain end, its free end melted into a long drip
    def strap(u, v):
        s = (u - 0.5) * 2; th = 2 * math.pi * v
        x = x1 + 0.05 + s * 0.3 * (1 - 0.15 * (s + 1)); y = math.cos(th) * 0.13; z = seat_z - 0.04 + math.sin(th) * 0.035 - 0.22 * (s + 1) ** 1.6 * 0.5
        return (x, y, z)
    outward(surf('strap', 24, 16, strap, RUB))
    tube('strapdrip', [(x1 + 0.25, 0, seat_z - 0.36), (x1 + 0.27, 0.01, seat_z - 0.55), (x1 + 0.26, 0, seat_z - 0.72)], 0.035, RUB, verts=8, rfn=lambda t: 0.04 * (1 - 0.7 * t) + 0.02 * math.exp(-((t - 0.97) / 0.05) ** 2))
    # SEAT 2 (right): two short snapped chain stubs, the seat fallen and melted flat into a black puddle on the ash
    x2 = bar[16][0]
    for dx in (-0.22, 0.22):
        k = 16 + (1 if dx > 0 else -1); zb = bar[k][2] - 0.05
        chain(f'ch2{dx}', [(x2 + dx, 0, zb), (x2 + dx * 1.05, 0.01, zb - 0.32 - 0.1 * (dx > 0))], CH)
    pud = surf('puddle', 10, 28, lambda u, v: ((x2 + 0.1) + math.cos(2 * math.pi * v) * (0.62 + 0.12 * math.sin(6 * math.pi * v)) * u, math.sin(2 * math.pi * v) * (0.4 + 0.08 * math.cos(5 * math.pi * v)) * u, 0.012 + 0.035 * (1 - u ** 2)), RUB)
    # the fallen seat itself, half sunk in the puddle, curled
    def seat2(u, v):
        s = (u - 0.5) * 2; th = 2 * math.pi * v
        return (x2 + s * 0.27, math.cos(th) * 0.12 + 0.05 * s * s, 0.05 + math.sin(th) * 0.02 + 0.06 * (1 - s * s) * 0.5)
    outward(surf('seat2', 20, 14, seat2, RUB))
    chain('ch2fall', [(x2 + 0.26, 0.05, 0.04), (x2 + 0.6, 0.3, 0.03), (x2 + 0.75, 0.55, 0.03)], CH)
    # ash heaps / cinders round the feet, a scorched ring of ground under the frame
    for k, (x, y) in enumerate([(-W, D), (-W, -D), (W, D), (W, -D)]):
        blob(f'ash{k}', 0.18, (x + 0.08, y * 1.05, 0.0), ASH, scale=(1.4, 1, 0.35), seg=10, rings=6)
    join_all('t14_prop_swing'); done('t14_prop_swing')

if __name__ == '__main__': build()
