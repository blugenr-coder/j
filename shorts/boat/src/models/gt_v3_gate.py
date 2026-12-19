# gt_v3 gate: the giant wall + gate (gt_wall_gate) and its plain run (gt_wall_seg) rebuilt with kit_v3 (FIX_PLAN C5).
# Same size, node names, pivots and empties as src/models/gt_sets_a.py (build_wall_gate / build_wall_seg), so the story
# code keeps working:  Wall (mesh), GateL / GateR (hinge pivots; three.js GateL.rotation.y = +a, GateR = -a opens them)
# with GateLeafL / GateLeafR, Flood_k / FloodAim_k, BoothSpot, GateCentre, WalkwayCentre, CrestCentre.
# Look: crisp Concrete poor face, cream Brick rich face, light steel gate leaves with gold box bars, a chunky gold box
# padlock, gold sun crest, box-post railings, a real razor-wire coil, Asphalt road, hazard stripe decals. All plastic, metal 0.
# Run: python3 src/models/gt_v3_gate.py [gate seg]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_v3 import *
from kit_v3 import _flat

GOLD, GOLD_D, SILVER = '#EDA617', '#BF7F0E', '#C8CDD3'
WH, WT, COP = 28.0, 7.0, 0.6
YP, YR = -WT / 2, WT / 2
GW, GH = 12.0, 15.0
ZC = WH - COP

def hazard_png():
    from PIL import Image
    p = os.path.join(TEX, 'gt_hazard_v3.png')
    if not os.path.exists(p):
        n = 512; y, x = np.mgrid[0:n, 0:n]
        s = ((x + y) // 32) % 2 == 0          # period 64 px: even at any 8x8 block (no blotch)
        img = np.where(s[..., None], np.array([0xF2, 0xB8, 0x14]), np.array([0x1E, 0x1F, 0x22])).astype(np.uint8)
        Image.fromarray(img).save(p)
    return p

def mats():
    M = type('M', (), {})()
    M.poor = rmat('Concrete', '#8E8D88', 'WallConcrete')
    M.rich = rmat('Brick', '#E9DCC0', 'WallRichStone')
    M.cop = mat('Coping', '#C4BFB4', 0.8)
    M.pave = rmat('Slate', '#BDB4A4', 'Walkway')
    M.iron = mat('Iron', '#2A2D33', 0.5)
    M.gold = mat('Gold', GOLD, 0.35); M.goldd = mat('GoldDark', GOLD_D, 0.4)
    M.steel = mat('GateSteel', '#9AA3AD', 0.45)
    M.dark = mat('SteelDark', '#56606C', 0.5)
    M.road = rmat('Asphalt', '#45464A', 'Asphalt')
    M.paint = mat('RoadPaint', '#EDE3B0', 0.7)
    M.haz = imat('Hazard', hazard_png(), 0.6); M.haz['rmat'] = 'Hazard'   # box-projected like an rmat
    M.lamp = mat('LampHousing', '#3A3D42', 0.5)
    M.lens = mat('LampGlass', '#FFE6B0', 0.2)          # scene.js GLOWS: lit at night
    M.tunnel = glow_mat('GlowTunnel', '#FFF1D0', 1.2)
    M.razor = mat('RazorWire', SILVER, 0.35)
    M.lock = mat('PadlockGold', GOLD, 0.3); M.shackle = mat('Shackle', SILVER, 0.3); M.key = mat('Keyhole', '#1A1B1E', 0.6)
    return M

def box(name, lo, hi, m, bevel=0.0):
    """A part given by its two corners (x0, y0, z0) .. (x1, y1, z1)."""
    s = tuple(h - l for l, h in zip(lo, hi)); c = tuple((l + h) / 2 for l, h in zip(lo, hi))
    return part(name, s, c, m, bevel=bevel)

def bar(name, p1, p2, w, m):
    """A square box bar from p1 to p2 (a strut, an arm)."""
    p1, p2 = Vector(p1), Vector(p2); d = p2 - p1
    o = part(name, (w, w, d.length), (0, 0, 0), m)
    o.matrix_world = Matrix.Translation((p1 + p2) / 2) @ d.normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4()
    return o

def place_m(objs, Mx):
    for o in objs: o.matrix_world = Mx @ o.matrix_world
    return objs

FLOODS = []
def flood(k, x, z_base, y_edge, aim, M, big=False):
    """Floodlight: a post on the walkway edge, an arm out over the poor side, a box head aimed at `aim` (Flood_k at the lens)."""
    s = 1.5 if big else 1.0; top = z_base + 3.2 * s
    P = [box('FloodBase', (x - 0.2, y_edge - 0.2, z_base - 0.04), (x + 0.2, y_edge + 0.2, z_base + 0.3), M.lamp)]
    P.append(cyl('FloodPost', 0.12 * s, top - z_base - 0.3, (x, y_edge, (z_base + 0.3 + top) / 2), M.lamp, verts=24))
    hx, hy, hz = x, y_edge - 1.3 * s, top - 0.2
    P.append(box('FloodArm', (x - 0.07 * s, hy, top - 0.1 - 0.07 * s), (x + 0.07 * s, y_edge + 0.1, top - 0.1 + 0.07 * s), M.lamp))
    d = (Vector(aim) - Vector((hx, hy, hz))).normalized()
    q = Vector((0, -1, 0)).rotation_difference(d).to_matrix().to_4x4()
    head = [part('FloodHead', (1.3 * s, 0.7 * s, 0.85 * s), (0, 0.1 * s, 0), M.lamp, bevel=0.04 * s),
            part('FloodLens', (1.1 * s, 0.06, 0.65 * s), (0, -0.25 * s - 0.02, 0), M.lens),
            part('FloodVisor', (1.5 * s, 0.5 * s, 0.08 * s), (0, -0.2 * s, 0.47 * s), M.lamp),
            cyl('FloodYoke', 0.07 * s, 1.5 * s, (0, 0.1 * s, 0), M.lamp, verts=24, rot=(0, PI / 2, 0))]
    for fin in range(4): head.append(part('FloodFin', (0.05, 0.35 * s, 0.7 * s), (-0.45 * s + fin * 0.3 * s, 0.6 * s, 0), M.lamp))
    place_m(head, Matrix.Translation((hx, hy, hz)) @ q); P += head
    gl = Matrix.Translation((hx, hy, hz)) @ q @ Vector((0, -0.32 * s, 0))
    FLOODS.append((f'Flood_{k}', tuple(gl), f'FloodAim_{k}', tuple(aim)))
    return P

def razor(x0, x1, y, z, M, r=0.32):
    """One continuous helix coil (a real tube) between two straight tension wires."""
    turns = int((x1 - x0) / 0.6); n = 8; pts = []
    for i in range(turns * n + 1):
        a = 2 * PI * i / n; pts.append((x0 + (x1 - x0) * i / (turns * n), y + r * math.cos(a), z + r * math.sin(a)))
    P = [tube('RazorCoil', pts, 0.02, M.razor, sides=16, smooth=False)]; _flat(P[0])   # flat: a faceted coil, not a smeared one
    for dz in (-r, r): P.append(cyl('RazorWire', 0.018, x1 - x0, ((x0 + x1) / 2, y, z + dz * 0.98), M.razor, verts=24, rot=(0, PI / 2, 0)))
    return P

def railing(x0, x1, y, z, M, h=1.15, sp=0.4):
    """Box-post railing: iron top + mid rails, square balusters, a gold cap rail and gold post knobs."""
    P = [box('RailTop', (x0, y - 0.05, z + h - 0.05), (x1, y + 0.05, z + h + 0.05), M.iron),
         box('RailMid', (x0, y - 0.03, z + 0.15), (x1, y + 0.03, z + 0.21), M.iron),
         box('RailCap', (x0 - 0.02, y - 0.07, z + h + 0.048), (x1 + 0.02, y + 0.07, z + h + 0.1), M.gold)]
    n = int((x1 - x0) / sp)
    for i in range(n + 1):
        x = x0 + i * (x1 - x0) / n
        if i % 6 == 0:
            P.append(box('RailPost', (x - 0.06, y - 0.06, z - 0.02), (x + 0.06, y + 0.06, z + h + 0.12), M.iron))
            P.append(box('RailKnob', (x - 0.09, y - 0.09, z + h + 0.118), (x + 0.09, y + 0.09, z + h + 0.26), M.gold, bevel=0.03))
        else:
            P.append(box('Baluster', (x - 0.025, y - 0.025, z - 0.01), (x + 0.025, y + 0.025, z + h), M.iron))
    return P

def wall_run(x0, x1, M, pil_xs, gate=False):
    P = []; e = 0.01
    spans = [(x0, -GW / 2), (GW / 2, x1)] if gate else [(x0, x1)]
    for a, b in spans:
        P.append(box('Core', (a, YP, -0.3), (b, YR, ZC), M.poor))
        P.append(box('RichFace', (a + e, YR - 0.1, -0.05), (b - e, YR + 0.1, ZC - 0.004), M.rich))
    if gate:
        P.append(box('CoreLintel', (-GW / 2, YP, GH), (GW / 2, YR, ZC), M.poor))
        P.append(box('RichLintel', (-GW / 2 - 0.5, YR - 0.1, GH), (GW / 2 + 0.5, YR + 0.1, ZC - 0.004), M.rich))
        P.append(box('TunnelCeil', (-GW / 2 - 0.2, YP + 0.05, GH - 0.03), (GW / 2 + 0.2, YR - 0.05, GH + 0.2), M.cop))
    P.append(box('Coping', (x0 + e, -WT / 2 - 0.5, ZC - EPS), (x1 - e, WT / 2 + 0.5, WH - 0.01), M.cop))
    P.append(box('Walkway', (x0 + 2 * e, -WT / 2 + 0.1, WH - 0.05), (x1 - 2 * e, WT / 2 - 0.1, WH + 0.002), M.pave))
    for x in pil_xs:   # buttress pilasters on the poor face (stepped base), flat ones on the rich face
        P.append(box('Pilaster', (x - 0.9, YP - 0.9, -0.25), (x + 0.9, YP + 0.1, ZC - 0.01), M.poor))
        P.append(box('PilasterBase', (x - 1.2, YP - 1.3, -0.22), (x + 1.2, YP + 0.1, 2.2), M.poor))
        P.append(box('PilasterCap', (x - 1.25, YP - 1.35, 2.19), (x + 1.25, YP - 0.05, 2.4), M.cop))
        P.append(box('RichPilaster', (x - 0.6, YR, -0.15), (x + 0.6, YR + 0.35, ZC - 0.5), M.rich))
        P.append(box('RichPilCap', (x - 0.7, YR + 0.05, ZC - 0.52), (x + 0.7, YR + 0.42, ZC - 0.3), M.gold))
    # gold band + plinth on the rich face
    P.append(box('GoldBand', (x0 + 0.03, YR + 0.06, WH - 2.6), (x1 - 0.03, YR + 0.22, WH - 2.25), M.gold))
    P.append(box('RichPlinth', (x0 + 0.02, YR + 0.05, -0.1), (x1 - 0.02, YR + 0.3, 0.6), M.cop))
    # railings on both walkway edges, razor wire on arms outside the poor one
    ye = WT / 2 + 0.5 - 0.15
    P += railing(x0 + 0.2, x1 - 0.2, -ye, WH, M)
    P += railing(x0 + 0.2, x1 - 0.2, ye, WH, M)
    for x in np.arange(x0 + 1, x1, 3.0):
        P.append(bar('RazorArm', (x, YP - 0.45, WH - 0.35), (x, YP - 1.05, WH + 0.5), 0.07, M.iron))
    P += razor(x0 + 0.3, x1 - 0.3, YP - 0.9, WH + 0.18, M)
    return P

def gate_leaf(side, M):
    """One leaf: hinge at x = side*HX, extends to the centre. Light steel slab, dark frame, gold box bars, gold half sun."""
    hy = YP + 0.75; HX = GW / 2 - 0.5; LW = HX; s = -side
    xa, xb = sorted((side * HX, side * HX + s * LW)); cx = (xa + xb) / 2
    P = [box('LeafSlab', (xa, hy - 0.225, 0.05), (xb, hy + 0.225, GH - 0.1), M.steel)]
    xh = side * HX; xm = side * HX + s * LW
    for f in (-1, 1):
        y0 = hy + f * 0.21; y1 = hy + f * 0.45; ylo, yhi = min(y0, y1), max(y0, y1)
        for xe in (xh, xm):     # stiles
            P.append(box('Stile', (min(xe, xe + s * 0.35), ylo, 0.1), (max(xe, xe + s * 0.35), yhi, GH - 0.15), M.dark))
        P.append(box('RailTopD', (xa + 0.02, ylo + 0.005, GH - 0.55), (xb - 0.02, yhi - 0.005, GH - 0.15), M.dark))
        P.append(box('RailBotD', (xa + 0.02, ylo + 0.005, 0.1), (xb - 0.02, yhi - 0.005, 0.6), M.dark))
        y0 = hy + f * 0.22; y1 = hy + f * 0.38; ylo, yhi = min(y0, y1), max(y0, y1)
        for zz in (2.0, 4.4, 11.6, 13.2):       # gold box bars
            P.append(box('GoldBar', (xa + 0.03, ylo, zz - 0.16), (xb - 0.03, yhi, zz + 0.16), M.gold))
        for t in (1.5, 3.0, 4.3):               # vertical gold bars between them
            xx = xh + s * t
            P.append(box('GoldPost', (xx - 0.13, ylo + 0.01, 0.6), (xx + 0.13, yhi - 0.01, GH - 0.55), M.goldd))
        # half sun at the meeting edge (the two halves make one disc when the gate is shut)
        y0 = hy + f * 0.30; y1 = hy + f * 0.46
        poly = [(0, -1.4)] + [(side * 1.4 * math.sin(a), -1.4 * math.cos(a)) for a in np.linspace(0, PI, 26)[1:-1]] + [(0, 1.4)]
        P.append(prism('HalfSun', [(xm + px, 8.0 + pz) for px, pz in poly], abs(y1 - y0), (0, (y0 + y1) / 2, 0), M.gold))
        P.append(prism('HalfSunRim', [(xm + px * 0.62, 8.0 + pz * 0.62) for px, pz in poly], 0.06, (0, y1 + f * 0.025, 0), M.goldd))
    for zz in (1.5, GH / 2, GH - 1.5):
        P.append(cyl('Hinge', 0.26, 1.4, (xh, hy, zz), M.dark, verts=24))
    # chunky hasp on the poor face of each leaf; the padlock hangs on the left one
    P.append(box('Hasp', (min(xm, xm + s * 0.75), hy - 0.62, 5.7), (max(xm, xm + s * 0.75), hy - 0.44, 6.3), M.dark, bevel=0.03))
    if side < 0:
        yl = hy - 1.0
        P.append(part('PadlockBody', (1.1, 0.5, 0.95), (0, yl, 5.0), M.lock, bevel=0.06))
        P.append(part('PadlockPlate', (0.8, 0.04, 0.6), (0, yl - 0.25 - 0.018, 4.95), M.goldd))
        P.append(part('Keyhole', (0.14, 0.04, 0.3), (0, yl - 0.25 - 0.05, 4.9), M.key))
        P.append(cyl('KeyholeTop', 0.11, 0.04, (0, yl - 0.25 - 0.05, 5.08), M.key, verts=24, rot=(PI / 2, 0, 0)))
        pts = [(-0.32, yl, 5.45)] + [(-0.32 * math.cos(a), yl + 0.0, 6.1 + 0.32 * math.sin(a)) for a in np.linspace(0, PI, 9)] + [(0.32, yl, 5.45)]
        pts[1] = (-0.32, yl, 6.1); pts[-2] = (0.32, yl, 6.1)
        P.append(tube('Shackle', pts, 0.09, M.shackle, sides=16, smooth=True, sub=4))
    else:  # drop bolt + handle on the rich face
        P.append(box('DropBolt', (xm + s * 0.4 - 0.08, hy + 0.45, 0.2), (xm + s * 0.4 + 0.08, hy + 0.61, 2.4), M.dark))
    return P

def build_gate():
    reset(); FLOODS.clear(); M = mats()
    X0, X1 = -30.0, 30.0
    P = wall_run(X0, X1, M, [-25, -15, 15, 25], gate=True)
    for sx in (-1, 1):     # jamb towers framing the gate
        xi, xo = sx * (GW / 2 - 0.1), sx * (GW / 2 + 3.0)
        lo, hi = min(xi, xo), max(xi, xo); xc = (lo + hi) / 2
        P.append(box('Jamb', (lo, -5.3, -0.28), (hi, 4.1, WH + 0.2), M.poor))
        P.append(box('JambRich', (lo - 0.02, 4.05, -0.08), (hi + 0.02, 4.2, WH + 0.1), M.rich))
        P.append(box('JambCap', (lo - 0.15, -5.45, WH + 0.19), (hi + 0.15, 4.35, WH + 0.55), M.cop))
        P.append(box('JambCapGold', (lo - 0.05, -5.5, WH + 0.25), (hi + 0.05, -5.42, WH + 0.45), M.gold))
        P.append(part('HazardFront', (3.0, 0.03, 2.6), (xc, -5.3 - 0.005, 1.32), M.haz, tile=4.0))
        P.append(part('HazardSide', (0.03, 1.6, 2.6), (xi - sx * 0.005, YP - 1.3, 1.32), M.haz, tile=4.0))
    # lintel band with rivets, gate frame posts
    P.append(box('LintelBand', (-GW / 2 - 0.1, YP - 1.0, GH - 0.05), (GW / 2 + 0.1, YP + 0.2, GH + 1.35), M.steel, bevel=0.04))
    for k in range(9): P.append(ball('Rivet', 0.11, (-GW / 2 + 0.7 + k * (GW - 1.4) / 8, YP - 1.02, GH + 0.65), M.dark, segs=24))
    for sx in (-1, 1):
        lo, hi = sorted((sx * (GW / 2 - 0.5), sx * GW / 2))
        P.append(box('FramePost', (lo, YP - 0.65, -0.02), (hi, YP + 0.45, GH - 0.03), M.steel))
    # gold sun crest above the gate (poor face), a smaller one on the rich face
    cz = GH + 5.8
    for yy, sc, ff in ((YP, 1.0, -1), (YR + 0.1, 0.6, 1)):
        P.append(cyl('SunDisc', 2.0 * sc, 0.35, (0, yy + ff * 0.17, cz), M.gold, verts=48, rot=(PI / 2, 0, 0)))
        P.append(torus('SunRing', 1.55 * sc, 0.12 * sc, (0, yy + ff * 0.36, cz), M.goldd, rot=(PI / 2, 0, 0), maj=48, mino=16))
        P.append(cyl('SunCore', 0.7 * sc, 0.2, (0, yy + ff * 0.43, cz), M.gold, verts=32, rot=(PI / 2, 0, 0)))
        for k in range(16):
            a = 2 * PI * k / 16; L = (3.6 if k % 2 == 0 else 2.9) * sc
            P.append(prism('SunRay', [(-0.28 * sc, 1.9 * sc), (0.28 * sc, 1.9 * sc), (0, L)], 0.22, (0, 0, 0), M.gold))
            P[-1].matrix_world = Matrix.Translation((0, yy + ff * 0.12, cz)) @ Matrix.Rotation(-a, 4, 'Y') @ P[-1].matrix_world
    # tunnel: ceiling lights, road through the gate, stop line, kerb lines
    for yy in (-2, 0, 2): P.append(glow('GlowTunnelLamp', (3.0, 0.3, 0.08), (0, yy, GH - 0.07), M.tunnel))
    P.append(box('Road', (-GW / 2 + 0.5, -17.0, -0.02), (GW / 2 - 0.5, 13.0, 0.04), M.road))
    P.append(decal('StopLine', GW - 1.4, 0.4, (0, YP - 4.0, 0.04), M.paint, normal='+Z'))
    for sx in (-1, 1): P.append(decal('KerbLine', 0.12, 29.6, (sx * (GW / 2 - 1.0), -2, 0.04), M.paint, normal='+Z'))
    P += flood(0, -4.5, WH, -2.9, (-3, -20, 0), M, big=True)
    P += flood(1, 4.5, WH, -2.9, (3, -20, 0), M, big=True)
    P += flood(2, -20.0, WH, -2.9, (-20, -18, 0), M)
    P += flood(3, 20.0, WH, -2.9, (20, -18, 0), M)
    glows = [o for o in P if o.name.startswith('Glow')]
    join('Wall', [o for o in P if not o.name.startswith('Glow')])
    join('GlowTunnel', glows)
    hy = YP + 0.75; HX = GW / 2 - 0.5
    for side, nmx in ((-1, 'L'), (1, 'R')):
        pv = empty('Gate' + nmx, (side * HX, hy, 0), size=1.0)
        lf = join('GateLeaf' + nmx, gate_leaf(side, M))
        mw = lf.matrix_world.copy(); lf.parent = pv; lf.matrix_world = mw
    for n_, p, n2, a in FLOODS: empty(n_, p, size=0.5); empty(n2, a, size=0.5)
    empty('BoothSpot', (-GW / 2 - 3.4, YP - 6.0, 0), size=0.8)
    empty('GateCentre', (0, YP - 1.0, 0), size=1.0)
    empty('WalkwayCentre', (0, 0, WH), size=1.0)
    empty('CrestCentre', (0, YP - 0.5, cz), size=1.0)
    return export('gt_wall_gate')

def build_seg():
    reset(); FLOODS.clear(); M = mats()
    P = wall_run(-20.0, 20.0, M, [-15, -5, 5, 15])
    P += flood(0, 0.0, WH, -2.9, (0, -18, 0), M)
    join('Wall', P)
    for n_, p, n2, a in FLOODS: empty(n_, p, size=0.5); empty(n2, a, size=0.5)
    return export('gt_wall_seg')

if __name__ == '__main__':
    which = sys.argv[1:] or ['gate', 'seg']
    if 'gate' in which: build_gate()
    if 'seg' in which: build_seg()
