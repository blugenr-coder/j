# bt_sets: the sets of video #5 "Dad's New Boat" (harbor town by the sea), built with kit_v3 (REFERENCE_V2 §12.3, §14,
# LOOK_WORLD §5.2). Every GLB goes through the kit_v3 export gate (src/model_qa_geo.py --gate) and is only written to
# assets/ on a PASS.  Doc: docs/bt_assets_sets.md (names, pivots, placement, world frames).
#
#   bt_dock          the pier of Picking Day: planks, piles, bracing, bollards, cleats, rope coils, 2 lamps, crates,
#                    the mayor's crate, a ladder, a life ring, bunting (node Bunting), foam rings at the piles
#   bt_town          the harbor town: quay wall + coping, cobble quay street, 3 rows of toy houses on 2 cliff terraces,
#                    a white church, stone stairs, fences, lamps, bollards, barrels, crates, nets, 2 headlands, flat hills
#   bt_harbor_mouth  the 2 rubble breakwaters, the lighthouse, the green beacon, the black rocks at the harbor mouth
#   bt_boat_shed     Dad's red boat shed on the quay: concrete slipway into the water, the boat cradle, a step ladder,
#                    workbench, paint cans, nets, buoys, oars, a hanging lamp
#   bt_boat_trawler  fleet fishing boat (wheelhouse, mast, net drum); material Hull is the recolour slot
#   bt_boat_skiff    small fleet boat (open deck, outboard, furled sail); material Hull is the recolour slot
#   bt_kitchen       Daniel's kitchen (table for the pancakes, 4 chairs, stove, counter, coat hooks with Dad's coat, the
#                    harbor seen through the window as a small part-built diorama)
#   bt_bedroom       Daniel's bedroom (his bed, Mia's bed, window to the night harbor diorama, the door Mia comes in by)
#   bt_seabed        the sea floor (y -10.2) under the whole harbor, with rocks and kelp
#   bt_sea_shape     the sea monster's body as a dark smooth shape (seen from below, underwater)
#   bt_sea_shadow    the shape seen from above: soft layered dark Card patch to lay just on the water surface
#   bt_sea_flat      a fallback flat sea plane (one colour) if the engine water is not used in a shot
#
# Axes: written in three.js coordinates (Y up, +Z = the front / toward the sea) through T(); Blender gets (x, -z, y).
# Run: python3 src/models/bt_sets.py [dock town mouth shed trawler skiff kitchen bedroom seabed shape shadow flat]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_v3 import *
from kit_v3 import _flat, _smooth, _link

# ------------------------------------------------------------------------------------------------ three.js-space helpers
def T(x, y, z): return (x, -z, y)

def bx(name, lo, hi, m, bevel=0.0, tile=TILE):
    """A part from its two three.js corners."""
    c = tuple((a + b) / 2 for a, b in zip(lo, hi)); s = tuple(abs(b - a) for a, b in zip(lo, hi))
    return part(name, (s[0], s[2], s[1]), T(*c), m, bevel=bevel, tile=tile)

def bc(name, c, s, m, ry=0.0, rx=0.0, rz=0.0, tile=TILE):
    """A part from a three.js centre + size + rotation (ry about up, rx about X, rz about the depth axis)."""
    return part(name, (s[0], s[2], s[1]), T(*c), m, rot=(rx, -rz, ry), tile=tile)

def vcyl(name, r, y0, y1, x, z, m, verts=32, r2=None):
    """A vertical cylinder (three.js Y axis) from y0 to y1."""
    return cyl(name, r, y1 - y0, T(x, (y0 + y1) / 2, z), m, verts=verts, r2=r2)

def xcyl(name, r, x0, x1, y, z, m, verts=32):
    return cyl(name, r, abs(x1 - x0), T((x0 + x1) / 2, y, z), m, verts=verts, rot=(0, PI / 2, 0))

def zcyl(name, r, z0, z1, x, y, m, verts=32):
    return cyl(name, r, abs(z1 - z0), T(x, y, (z0 + z1) / 2), m, verts=verts, rot=(PI / 2, 0, 0))

def bar3(name, p1, p2, w, m):
    p1, p2 = Vector(T(*p1)), Vector(T(*p2)); d = p2 - p1
    o = part(name, (w, w, d.length), (0, 0, 0), m)
    o.matrix_world = Matrix.Translation((p1 + p2) / 2) @ d.normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4()
    return o

def emp(name, p, ry=0.0, size=0.3): return empty(name, T(*p), rot=(0, 0, ry), size=size)

def prism3(name, poly, z0, z1, m, textured=False):
    """An outline in the three.js XY plane extruded along Z from z0 to z1 (house bodies, gables, roofs, stairs)."""
    o = prism(name, poly, abs(z1 - z0), T(0, 0, (z0 + z1) / 2), m)
    if textured: uvbox(o)
    return o

def prism3x(name, poly, x0, x1, m, textured=False):
    """An outline in the three.js (z, y) plane, given as (z, y) points, extruded along X from x0 to x1."""
    o = prism(name, [(-z, y) for z, y in poly], abs(x1 - x0), (0, 0, 0), m, rot=(0, 0, PI / 2))
    o.location = T((x0 + x1) / 2, 0, 0); bpy.context.view_layer.update()
    from kit_v3 import _apply as _ap; _ap(o)
    if textured: uvbox(o)
    return o

def ring_mats(o, mats, n_seg, plane='xy'):
    """Alternate materials around a ring (life buoy, lighthouse bands): face angle in the object's local plane."""
    me = o.data
    for mm in mats[1:]: me.materials.append(mm)
    for p in me.polygons:
        c = p.center; a = math.atan2(c.y, c.x) if plane == 'xy' else math.atan2(c.z, c.y)
        p.material_index = int(((a + PI) / (2 * PI)) * n_seg) % len(mats)
    return o

R = np.random.default_rng(5)                     # deterministic dressing
def rr(a, b): return float(R.uniform(a, b))

FLAGS = ('#D63A2F', '#F2C230', '#2E9C9C', '#F2F2F2', '#EE7F2D')   # LOOK_WORLD 5.2 bunting order

# ------------------------------------------------------------------------------------------------ shared small builders
def lamp_post(pre, x, y0, z, M, h=4.4):
    """A harbor lamp: base, black pole, lantern with LampGlass (glows at night via scene.js GLOWS), roof + finial."""
    P = [vcyl(pre + 'Base', 0.24, y0 - 0.02, y0 + 0.5, x, z, M.iron), vcyl(pre + 'Pole', 0.1, y0 + 0.48, y0 + h + 0.02, x, z, M.iron)]
    yl = y0 + h
    P.append(bx(pre + 'Plate', (x - 0.32, yl, z - 0.32), (x + 0.32, yl + 0.09, z + 0.32), M.iron))
    P.append(bx(pre + 'Glass', (x - 0.22, yl + 0.088, z - 0.22), (x + 0.22, yl + 0.7, z + 0.22), M.lamp))
    for i, (dx, dz) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        P.append(bx(pre + f'Post{i}', (x + dx * 0.25 - 0.04, yl + 0.085, z + dz * 0.25 - 0.04), (x + dx * 0.25 + 0.04, yl + 0.705, z + dz * 0.25 + 0.04), M.iron))
    P.append(bx(pre + 'Lid', (x - 0.36, yl + 0.69, z - 0.36), (x + 0.36, yl + 0.8, z + 0.36), M.iron))
    P.append(vcyl(pre + 'Cap', 0.33, yl + 0.79, yl + 1.12, x, z, M.iron, r2=0.05))
    P.append(ball(pre + 'Finial', 0.07, T(x, yl + 1.16, z), M.iron, segs=24))
    return P

def bollard(pre, x, y0, z, M):
    return [vcyl(pre + 'B', 0.26, y0 - 0.02, y0 + 0.6, x, z, M.iron), vcyl(pre + 'C', 0.36, y0 + 0.58, y0 + 0.7, x, z, M.iron)]

def crate(pre, c, s, M, ry=0.0):
    """Wooden crate: a body plus corner and rim boards that stand 2 cm proud (flat colour, no texture)."""
    x, y0, z = c; y0 += 0.001; sx, sy, sz = s; P = [bc(pre + 'Body', (x, y0 + sy / 2, z), (sx, sy, sz), M.crate, ry=ry)]
    ca, sa = math.cos(ry), math.sin(ry)
    for i, (dx, dz) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        lx, lz = dx * (sx / 2 - 0.04), dz * (sz / 2 - 0.04)
        P.append(bc(pre + f'Corner{i}', (x + lx * ca + lz * sa, y0 + sy / 2, z - lx * sa + lz * ca), (0.12, sy - 0.004, 0.12), M.crate_d, ry=ry))
    P.append(bc(pre + 'Band', (x, y0 + sy * 0.5, z), (sx + 0.03, 0.12, sz + 0.03), M.crate_d, ry=ry))
    return P

def barrel(pre, x, y0, z, M, r=0.42, h=1.05):
    return [vcyl(pre + 'Body', r, y0 + 0.001, y0 + h, x, z, M.barrel),
            vcyl(pre + 'Hoop0', r + 0.025, y0 + h * 0.18, y0 + h * 0.25, x, z, M.iron),
            vcyl(pre + 'Hoop1', r + 0.025, y0 + h * 0.75, y0 + h * 0.82, x, z, M.iron)]

def rope_coil(pre, x, y0, z, M, R0=0.32):
    return [torus(pre + f'Coil{k}', R0 - k * 0.03, 0.06, T(x, y0 + 0.061 + k * 0.105, z), M.rope) for k in range(3)]

def catenary(p0, p1, sag, n=9):
    out = []
    for i in range(n):
        u = i / (n - 1); out.append(tuple(a + (b - a) * u for a, b in zip(p0, p1)))
        out[-1] = (out[-1][0], out[-1][1] - sag * 4 * u * (1 - u), out[-1][2])
    return out

def bunting_span(pre, p0, p1, sag, M, nflags=10, k0=0):
    """A sagging line (tube) with triangular flags (thin prisms) hanging under it, 5 colours in turn."""
    pts = catenary(p0, p1, sag); P = [tube(pre + 'Line', [T(*p) for p in pts], 0.025, M.line, sides=16)]
    dx, dz = p1[0] - p0[0], p1[2] - p0[2]; ang = math.atan2(-dz, dx)   # rotation about Blender Z so the flag plane follows the line
    for k in range(nflags):
        u = (k + 0.5) / nflags; x = p0[0] + dx * u; z = p0[2] + dz * u; y = p0[1] + (p1[1] - p0[1]) * u - sag * 4 * u * (1 - u)
        f = prism(pre + f'Flag{k}', [(-0.27, 0), (0.27, 0), (0, -0.62)], 0.03, T(x, y - 0.012, z), M.flags[(k + k0) % 5], rot=(0, 0, ang))
        P.append(f)
    return P

def window(pre, x, yb, zf, M, w=1.3, h=1.7, shutter=None, box=None, facing=1):
    """A house window on a wall whose outer face is at z = zf (facing +z): pane (material Window, glows at night),
    white frame bars, cross mullions, a sill; optional shutters and a flower box (colours)."""
    s = facing; P = []
    P.append(bx(pre + 'Pane', (x - w / 2, yb, zf - 0.05 * s), (x + w / 2, yb + h, zf + 0.05 * s), M.window))
    for nm, lo, hi in (('FrT', (x - w / 2 - 0.12, yb + h, zf - 0.02 * s), (x + w / 2 + 0.12, yb + h + 0.14, zf + 0.09 * s)),
                       ('FrB', (x - w / 2 - 0.12, yb - 0.1, zf - 0.02 * s), (x + w / 2 + 0.12, yb, zf + 0.09 * s)),
                       ('FrL', (x - w / 2 - 0.12, yb - 0.004, zf - 0.02 * s), (x - w / 2, yb + h + 0.004, zf + 0.09 * s)),
                       ('FrR', (x + w / 2, yb - 0.004, zf - 0.02 * s), (x + w / 2 + 0.12, yb + h + 0.004, zf + 0.09 * s)),
                       ('MuV', (x - 0.035, yb, zf), (x + 0.035, yb + h, zf + 0.078 * s)),
                       ('MuH', (x - w / 2, yb + h * 0.55 - 0.035, zf), (x + w / 2, yb + h * 0.55 + 0.035, zf + 0.075 * s)),
                       ('Sill', (x - w / 2 - 0.2, yb - 0.2, zf - 0.02 * s), (x + w / 2 + 0.2, yb - 0.1, zf + 0.2 * s))):
        P.append(bx(pre + nm, lo, hi, M.trim))
    if shutter is not None:
        for sd in (-1, 1):
            x0 = x + sd * (w / 2 + 0.14); x1 = x0 + sd * w * 0.5
            P.append(bx(pre + f'Sh{sd}', (x0, yb, zf - 0.02 * s), (x1, yb + h, zf + 0.06 * s), shutter))
    if box is not None:
        P.append(bx(pre + 'Box', (x - w / 2, yb - 0.5, zf), (x + w / 2, yb - 0.2, zf + 0.34 * s), box))
        for k in range(4):
            fx = x - w / 2 + 0.2 + k * (w - 0.4) / 3
            P.append(bx(pre + f'Fl{k}', (fx - 0.1, yb - 0.21, zf + 0.08 * s), (fx + 0.1, yb - 0.02, zf + 0.26 * s), M.flowers[k % 2]))
    return P

def door(pre, x, yb, zf, M, col, w=1.5, h=3.0):
    P = [bx(pre + 'Leaf', (x - w / 2, yb, zf - 0.05), (x + w / 2, yb + h, zf + 0.06), col)]
    for nm, lo, hi in (('FrT', (x - w / 2 - 0.14, yb + h, zf - 0.02), (x + w / 2 + 0.14, yb + h + 0.16, zf + 0.1)),
                       ('FrL', (x - w / 2 - 0.14, yb, zf - 0.02), (x - w / 2, yb + h + 0.004, zf + 0.1)),
                       ('FrR', (x + w / 2, yb, zf - 0.02), (x + w / 2 + 0.14, yb + h + 0.004, zf + 0.1))):
        P.append(bx(pre + nm, lo, hi, M.trim))
    P.append(bx(pre + 'PanT', (x - w / 2 + 0.2, yb + h * 0.55, zf + 0.05), (x + w / 2 - 0.2, yb + h - 0.25, zf + 0.09), col))
    P.append(bx(pre + 'PanB', (x - w / 2 + 0.2, yb + 0.25, zf + 0.05), (x + w / 2 - 0.2, yb + h * 0.45, zf + 0.09), col))
    P.append(ball(pre + 'Knob', 0.07, T(x + w / 2 - 0.22, yb + h * 0.48, zf + 0.12), M.brass, segs=24))
    return P

# ------------------------------------------------------------------------------------------------ materials
def common_mats():
    M = type('M', (), {})()
    M.iron = mat('Iron', '#26282C', 0.5)
    M.lamp = mat('LampGlass', '#FFE066', 0.2)
    M.window = mat('Window', '#2E3A48', 0.12)
    M.trim = mat('TrimWhite', '#F2F0EA', 0.45)
    M.brass = mat('Brass', '#EDA617', 0.35)
    M.rope = mat('Rope', '#D8C9A0', 0.8)
    M.line = mat('BuntingLine', '#3A3A3A', 0.7)
    M.flags = [mat(f'Flag{i}', c, 0.6) for i, c in enumerate(FLAGS)]
    M.crate = mat('CrateWood', '#B98A55', 0.65); M.crate_d = mat('CrateWoodDark', '#7A5634', 0.65)
    M.barrel = mat('BarrelWood', '#8A5A35', 0.6)
    M.flowers = [mat('FlowerRed', '#D63A2F', 0.6), mat('FlowerYellow', '#F2C230', 0.6)]
    M.foam = mat('Foam', '#F2F5F4', 0.6)
    M.net = mat('Net', '#3F6E5A', 0.85)
    M.buoyO = mat('BuoyOrange', '#EE7F2D', 0.45); M.buoyR = mat('BuoyRed', '#D63A2F', 0.45); M.buoyW = mat('BuoyWhite', '#F2F2F2', 0.45)
    return M

# ================================================================================================ 1. the dock
DY = 1.55       # dock deck top (town street 1.50, quay coping 1.53)
PILES_Z = (1.2, 7.5, 13.8, 20.1, 26.4, 32.7, 39.0)

def build_dock():
    reset(); M = common_mats()
    M.deck = rmat('WoodPlanks', '#B07A45', 'DeckPlanks')
    M.beam = mat('DockBeam', '#6B4A30', 0.7); M.pile = mat('DockPile', '#5A3D28', 0.75)
    P = []
    # deck, fascia boards, stringers, pile caps
    P.append(bx('Deck', (-5, 1.25, -0.4), (5, DY, 40), M.deck, tile=1.75 * TILE))
    P.append(bx('FasciaL', (-5.15, 1.0, 0.1), (-4.98, 1.5, 40.1), M.beam)); P.append(bx('FasciaR', (4.98, 1.0, 0.1), (5.15, 1.5, 40.1), M.beam))
    P.append(bx('FasciaEnd', (-5.15, 1.0, 39.98), (5.15, 1.49, 40.16), M.beam))
    for i, x in enumerate((-3.0, 0.0, 3.0)): P.append(bx(f'Stringer{i}', (x - 0.18, 0.95, 0.0), (x + 0.18, 1.27, 39.9), M.beam))
    for i, z in enumerate(PILES_Z):
        P.append(bx(f'PileCap{i}', (-5.0, 0.7, z - 0.22), (5.0, 0.97, z + 0.22), M.beam))
        for s in (-1, 1):
            P.append(vcyl(f'Pile{i}_{s}', 0.42, -10.2, 2.35, s * 5.2, z, M.pile))
            P.append(vcyl(f'PileTop{i}_{s}', 0.3, 2.34, 2.42, s * 5.2, z, M.beam))
        for x in (-3.0, 3.0): P.append(vcyl(f'PileIn{i}_{x:+.0f}', 0.32, -10.2, 1.0, x, z, M.pile))
        if i + 1 < len(PILES_Z):
            z2 = PILES_Z[i + 1]
            for s in (-1, 1): P.append(bar3(f'Brace{i}_{s}', (s * 5.25, 0.95, z + 0.38), (s * 5.25, 0.12, z2 - 0.38), 0.16, M.beam))
    for s in (-1, 1): P.append(bx(f'Wale{s}', (s * 5.58, 0.35, 0.2), (s * 5.8, 0.62, 39.6), M.beam))
    # bollards, cleats, rope coils
    for i, (x, z) in enumerate(((-4.3, 9.0), (4.3, 9.0), (-4.3, 21.5), (4.3, 28.5), (-4.3, 31.0))): P += bollard(f'Bollard{i}', x, DY, z, M)
    for i, z in enumerate((20.0, 34.6)):
        P.append(bx(f'CleatBar{i}', (4.55, DY + 0.12, z - 0.42), (4.8, DY + 0.24, z + 0.42), M.iron))
        for dz in (-0.18, 0.18): P.append(bx(f'CleatFoot{i}{dz:+.1f}', (4.6, DY - 0.01, z + dz - 0.07), (4.75, DY + 0.125, z + dz + 0.07), M.iron))
    P += rope_coil('RopeA', -3.6, DY, 23.9, M); P += rope_coil('RopeB', 3.55, DY, 29.6, M)
    # lamps (one each side), crates and barrels at the quay end, the mayor's crate
    P += lamp_post('LampA', -4.35, DY, 3.4, M); P += lamp_post('LampB', 4.35, DY, 18.2, M)
    P += crate('CrateA', (-3.5, DY, 1.6), (1.1, 1.0, 1.1), M, ry=0.08); P += crate('CrateB', (-2.25, DY, 1.4), (1.0, 0.9, 1.0), M, ry=-0.12)
    P += crate('CrateC', (-3.45, DY + 1.0, 1.62), (0.95, 0.85, 0.95), M, ry=0.25)
    P += barrel('BarrelA', 3.6, DY, 2.2, M); P += barrel('BarrelB', 2.65, DY, 1.55, M)
    P += crate('MayorCrate', (0, DY, 35.5), (1.7, 0.85, 1.3), M)
    # ladder down to the water (port side, near the end)
    lz0, lz1 = 35.6, 36.4
    for nm, z in (('L', lz0), ('R', lz1)): P.append(bx('LadderRail' + nm, (-5.27, -1.6, z - 0.06), (-5.14, DY + 0.9, z + 0.06), M.iron))
    for k in range(9):
        y = -1.3 + k * 0.36
        P.append(bx(f'LadderRung{k}', (-5.25, y, lz0 + 0.05), (-5.16, y + 0.06, lz1 - 0.05), M.iron))
    # life ring on its board (port side)
    P.append(bx('BuoyPost', (-4.82, DY - 0.01, 14.92), (-4.66, DY + 1.7, 15.08), M.beam))
    P.append(bx('BuoyBoard', (-4.9, DY + 0.65, 14.55), (-4.82, DY + 1.6, 15.45), M.trim))
    lr = torus('LifeRing', 0.36, 0.1, T(-5.0, DY + 1.12, 15.0), M.buoyR, rot=(0, PI / 2, 0))
    ring_mats(lr, [M.buoyR, M.buoyW], 8, plane='yz'); P.append(lr)
    # foam rings at the piles (on the water; Float*)
    foam = []
    for i, z in enumerate(PILES_Z):
        for s in (-1, 1):
            f = torus(f'FloatFoam{i}_{s}', 0.62, 0.07, T(s * 5.2, 0.0, z), M.foam, maj=32, mino=16)
            foam.append(f)
    # bunting on 6 white poles round the ceremony area (node Bunting: hide it on other days)
    pm = mat('PoleWhite', '#EDEDED', 0.5); B = []
    poles = [(-4.6, 11.0), (4.6, 11.0), (-4.6, 24.2), (4.6, 24.2), (-4.6, 37.5), (4.6, 37.5)]
    TOP = DY + 4.9
    for i, (x, z) in enumerate(poles):
        B.append(vcyl(f'BPole{i}', 0.08, DY - 0.01, TOP + 0.1, x, z, pm)); B.append(ball(f'BPoleTop{i}', 0.12, T(x, TOP + 0.16, z), pm, segs=24))
    k0 = 0
    for a, b in ((0, 2), (2, 4), (1, 3), (3, 5), (4, 5), (0, 1)):
        p0 = (poles[a][0], TOP, poles[a][1]); p1 = (poles[b][0], TOP, poles[b][1])
        B += bunting_span(f'Span{a}{b}', p0, p1, 0.75, M, nflags=11 if abs(p1[2] - p0[2]) > 5 else 8, k0=k0); k0 += 2
    join('Dock', P); join('FloatFoam', foam); group('Bunting', B)
    # story nodes
    emp('DockRoot', (0, DY, 0)); emp('DockEnd', (0, DY, 40))
    emp('MayorSpot', (0, DY + 0.85, 35.5), ry=PI); emp('DanielSpot', (0, DY, 31.6))
    emp('CrowdMin', (-4.1, DY, 8.0)); emp('CrowdMax', (4.1, DY, 29.0))
    emp('EdgeSpot', (3.4, DY, 39.5)); emp('SplashSpot', (4.6, 0, 43.5))
    emp('NewBoatMoor', (8.0, 0, 33.0)); emp('MoorBollard', (4.3, DY + 0.7, 28.5)); emp('MoorCleat', (4.68, DY + 0.24, 34.6))
    emp('BoardSpot', (4.5, DY, 33.0), ry=PI / 2)
    emp('FleetA', (-8.2, 0, 14.0)); emp('FleetB', (-8.2, 0, 27.0), ry=PI)
    emp('DadRunStart', (0, DY, 2.5)); emp('DadRunEnd', (3.9, DY, 37.0))
    emp('LadderTop', (-4.6, DY, 36.0), ry=-PI / 2); emp('LadderWater', (-5.6, 0, 36.0))
    return export('bt_dock')

# ================================================================================================ 2. the town
QY = 1.5        # quay street top
WALLS = ('#EDE8DC', '#E8D9A8', '#9FC3D6', '#F0D98A', '#E8A890', '#A8D5BA', '#F2F0E8', '#C9D8E8')
ROOFS = ('#C0392B', '#2E8C8C', '#2D4B7A', '#4A4F57', '#B5512F')
DOORS = ('#B03A2E', '#2F6DB5', '#2E8B57', '#E3B23C')

def house(pre, cx, zf, W, D, yb, floors, style, wc, rc, dc, M, ft=3.4, attic=True, boxes=False, shutters=False, chimney=True):
    """A toy fishing-town house facing +z (front face at z = zf), sunk 0.2 into the ground at yb. style 'F' = gable to the
    street, 'S' = ridge along the street. Returns (parts, info)."""
    wall = mat('Wall_' + wc.lstrip('#'), wc, 0.55); roof = mat('Roof_' + rc.lstrip('#'), rc, 0.5)
    dcol = mat('Door_' + dc.lstrip('#'), dc, 0.5)
    y0 = yb - 0.2; yf = yb + 0.25; yw = yf + floors * ft + 0.1; pitch = math.radians(38 if style == 'F' else 32)
    P = []; zb = zf - D
    if style == 'F':
        yr = yw + W / 2 * math.tan(pitch)
        P.append(prism3(pre + 'Body', [(cx - W / 2, y0), (cx + W / 2, y0), (cx + W / 2, yw), (cx, yr), (cx - W / 2, yw)], zf, zb, wall))
        ov, t = 0.45, 0.3; tp = math.tan(pitch); c = math.cos(pitch)
        ye = yw - ov * tp
        P.append(prism3(pre + 'Roof', [(cx - W / 2 - ov, ye + t / c), (cx, yr + t / c), (cx + W / 2 + ov, ye + t / c),
                                        (cx + W / 2 + ov, ye - 0.05 / c), (cx, yr - 0.05 / c), (cx - W / 2 - ov, ye - 0.05 / c)], zf + 0.35, zb - 0.35, roof))
        P.append(prism3(pre + 'Barge', [(cx - W / 2 - ov, ye - 0.04 / c), (cx, yr - 0.04 / c), (cx + W / 2 + ov, ye - 0.04 / c),
                                         (cx + W / 2 + ov, ye - 0.24 / c), (cx, yr - 0.24 / c), (cx - W / 2 - ov, ye - 0.24 / c)], zf + 0.37, zf + 0.25, M.trim))
        top = yr
    else:
        yr = yw + D / 2 * math.tan(pitch)
        P.append(prism3x(pre + 'Body', [(zf, y0), (zb, y0), (zb, yw), (zf - D / 2, yr), (zf, yw)], cx - W / 2, cx + W / 2, wall))
        ov, t = 0.45, 0.3; tp = math.tan(pitch); c = math.cos(pitch); ye = yw - ov * tp
        P.append(prism3x(pre + 'Roof', [(zf + ov, ye + t / c), (zf - D / 2, yr + t / c), (zb - ov, ye + t / c),
                                         (zb - ov, ye - 0.05 / c), (zf - D / 2, yr - 0.05 / c), (zf + ov, ye - 0.05 / c)], cx - W / 2 - 0.35, cx + W / 2 + 0.35, roof))
        P.append(bx(pre + 'Fascia', (cx - W / 2 - 0.36, ye - 0.3, zf + ov - 0.02), (cx + W / 2 + 0.36, ye - 0.02, zf + ov + 0.1), M.trim))
        top = yr
    # plinth, corner boards
    P.append(bx(pre + 'Plinth', (cx - W / 2 - 0.08, y0 + 0.01, zf - 0.6), (cx + W / 2 + 0.08, yf, zf + 0.08), M.plinth))
    for sd in (-1, 1):
        P.append(bx(pre + f'Corner{sd}', (cx + sd * (W / 2 - 0.2), yf, zf - 0.2), (cx + sd * (W / 2 + 0.03), yw - 0.02, zf + 0.03), M.trim))
    # door + step on the ground floor, windows on every floor
    dx = cx - W * 0.2 if W >= 7 else cx
    P += door(pre + 'Door', dx, yf, zf, M, dcol)
    P.append(bx(pre + 'Step', (dx - 0.95, yb - 0.05, zf), (dx + 0.95, yf, zf + 0.6), M.plinth))
    sh = dcol if shutters else None
    if W >= 7: P += window(pre + 'W0a', cx + W * 0.24, yf + 1.0, zf, M, shutter=sh)
    for f in range(1, floors):
        yy = yf + f * ft + 0.9
        for j, wx in enumerate((cx - W * 0.24, cx + W * 0.24) if W >= 6.5 else (cx,)):
            P += window(pre + f'W{f}{j}', wx, yy, zf, M, shutter=sh, box=(dcol if boxes and f == 1 else None))
    if style == 'F' and attic:
        P += window(pre + 'Attic', cx, yw + 0.35, zf, M, w=0.9, h=0.95)
    if chimney:
        chx = cx + W * 0.28; chz = zb + D * 0.35
        P.append(bx(pre + 'Chimney', (chx - 0.45, yw - 0.5, chz - 0.45), (chx + 0.45, top + 0.9, chz + 0.45), M.brick))
        P.append(bx(pre + 'ChimCap', (chx - 0.55, top + 0.88, chz - 0.55), (chx + 0.55, top + 1.06, chz + 0.55), M.plinth))
    return P, dict(door=(dx, yf, zf), top=top, yw=yw, yf=yf, ft=ft)

def church(pre, cx, zf, yb, M):
    W, D = 9.0, 15.0; wall = mat('ChurchWall', '#F4F1EA', 0.5); roof = mat('ChurchRoof', '#4A4F57', 0.5); spire = mat('Spire', '#2E6E6E', 0.5)
    y0 = yb - 0.2; yw = yb + 8.5; pitch = math.radians(40); yr = yw + W / 2 * math.tan(pitch); zb = zf - D
    P = [prism3(pre + 'Nave', [(cx - W / 2, y0), (cx + W / 2, y0), (cx + W / 2, yw), (cx, yr), (cx - W / 2, yw)], zf - 3.0, zb, wall)]
    c = math.cos(pitch); ov = 0.5; ye = yw - ov * math.tan(pitch)
    P.append(prism3(pre + 'Roof', [(cx - W / 2 - ov, ye + 0.32 / c), (cx, yr + 0.32 / c), (cx + W / 2 + ov, ye + 0.32 / c),
                                    (cx + W / 2 + ov, ye - 0.05 / c), (cx, yr - 0.05 / c), (cx - W / 2 - ov, ye - 0.05 / c)], zf - 2.6, zb - 0.4, roof))
    # tower in front: 4 x 4, to y yb + 17, belfry openings, clock, spire
    tx0, tx1, tz0, tz1 = cx - 2.1, cx + 2.1, zf - 4.2, zf
    ty = yb + 17.0
    P.append(bx(pre + 'Tower', (tx0, y0, tz0), (tx1, ty, tz1), wall))
    P.append(bx(pre + 'TowerBand', (tx0 - 0.1, ty - 4.2, tz0 - 0.1), (tx1 + 0.1, ty - 3.95, tz1 + 0.1), M.trim))
    P.append(bx(pre + 'TowerTop', (tx0 - 0.15, ty - 0.02, tz0 - 0.15), (tx1 + 0.15, ty + 0.3, tz1 + 0.15), M.trim))
    for sd, nm in ((1, 'F'), (-1, 'B')):
        zz = tz1 if sd > 0 else tz0
        P.append(bx(pre + 'Belfry' + nm, (cx - 0.7, ty - 3.5, zz - 0.05), (cx + 0.7, ty - 1.0, zz + 0.05), M.window))
    for sd, nm in ((1, 'R'), (-1, 'L')):
        xx = tx1 if sd > 0 else tx0
        P.append(bx(pre + 'Belfry' + nm, (xx - 0.05, ty - 3.5, (tz0 + tz1) / 2 - 0.7), (xx + 0.05, ty - 1.0, (tz0 + tz1) / 2 + 0.7), M.window))
    P.append(zcyl(pre + 'Clock', 0.95, tz1 - 0.02, tz1 + 0.12, cx, ty - 6.0, M.trim))
    P.append(zcyl(pre + 'ClockRim', 1.05, tz1 - 0.03, tz1 + 0.08, cx, ty - 6.0, M.iron))
    P.append(bx(pre + 'HandH', (cx - 0.05, ty - 6.0, tz1 + 0.11), (cx + 0.05, ty - 5.45, tz1 + 0.15), M.iron))
    P.append(bx(pre + 'HandM', (cx - 0.04, ty - 6.05, tz1 + 0.11), (cx + 0.72, ty - 5.95, tz1 + 0.16), M.iron))
    P.append(vcyl(pre + 'Spire', 2.75, ty + 0.28, ty + 7.0, cx, (tz0 + tz1) / 2, spire, verts=32, r2=0.05))
    P.append(ball(pre + 'SpireBall', 0.2, T(cx, ty + 7.05, (tz0 + tz1) / 2), M.brass, segs=24))
    P += door(pre + 'Door', cx, yb + 0.25, tz1, M, mat('Door_7A4A2A', '#7A4A2A', 0.5), w=1.8, h=3.4)
    P.append(bx(pre + 'Step', (cx - 1.2, yb - 0.05, tz1), (cx + 1.2, yb + 0.25, tz1 + 0.7), M.plinth))
    for k, zz in enumerate((zf - 6.0, zf - 9.5, zf - 13.0)):
        for sd in (-1, 1):
            xx = cx + sd * W / 2
            P.append(bx(pre + f'Win{k}{sd}', (xx - 0.05, yb + 3.0, zz - 0.6), (xx + 0.05, yb + 6.6, zz + 0.6), M.window))
    return P

def build_town():
    reset(); M = common_mats()
    M.slate = rmat('Slate', '#6E7780', 'CliffSlate'); M.quay = rmat('Slate', '#7D848C', 'QuayStone')
    M.cobble = rmat('Cobblestone', '#9A948A', 'QuayCobble'); M.grass = rmat('Grass', '#5FA043', 'Grass')
    M.stairs = rmat('Concrete', '#B8B2A6', 'StairStone'); M.cope = mat('Coping', '#B8B2A6', 0.8)
    M.plinth = mat('Plinth', '#8C8A86', 0.7); M.brick = rmat('Brick', '#9C4A3A', 'ChimneyBrick')
    M.fence = mat('FenceWhite', '#EDEDED', 0.5); M.bench = mat('BenchWood', '#8A5A35', 0.6)
    M.hill1 = mat('Hill1', '#7D93A3', 0.9); M.hill2 = mat('Hill2', '#9CB0BE', 0.9); M.rock = mat('RockA', '#1E2126', 0.7)
    P = []; GAP = (34.0, 46.0)        # the boat shed lot (bt_boat_shed fills it)
    # quay wall, coping, street (with the shed gap)
    for i, (x0, x1) in enumerate(((-73.0, GAP[0]), (GAP[1], 73.0))):
        P.append(bx(f'QuayWall{i}', (x0, -10.2, -3.0), (x1, 1.2, 0.0), M.quay))
        P.append(bx(f'Coping{i}', (x0, 1.2, -0.6), (x1, 1.53, 0.15), M.cope))
        P.append(bx(f'Street{i}', (x0 + 0.3 if i == 0 else x0 - 0.1, 1.1, -20.3), (x1 + 0.1 if i == 0 else x1 - 0.3, QY, -0.5), M.cobble))
    P.append(bx('StreetBehindShed', (GAP[0] - 0.5, 1.1, -20.2), (GAP[1] + 0.5, QY - 0.004, -13.9), M.cobble))
    # terraces: cliff 1 (top 9.5) with grass + a cobble path; cliff 2 (top 17.5)
    T1, T2 = 9.55, 17.55
    P.append(bx('Cliff1', (-73.0, 1.3, -42.0), (73.0, 9.5, -20.0), M.slate))
    P.append(bx('Grass1', (-72.9, 9.3, -40.5), (72.9, T1, -21.0), M.grass))
    P.append(bx('Path1', (-72.8, 9.4, -25.6), (72.8, T1 + 0.05, -21.25), M.cobble))
    P.append(bx('Cliff2', (-73.2, 9.0, -76.0), (73.2, 17.5, -40.0), M.slate))
    P.append(bx('Grass2', (-73.1, 17.3, -76.5), (73.1, T2, -41.0), M.grass))
    P.append(bx('Path2', (-73.0, 17.4, -45.6), (73.0, T2 + 0.05, -41.25), M.cobble))
    # headlands closing the harbor (left and right), stepped, with grass
    for s, nm in ((-1, 'L'), (1, 'R')):
        P.append(bx('Headland' + nm, (s * 72.0, -10.2, -78.0), (s * 112.0, 21.0, 30.0), M.slate))
        P.append(bx('HeadGrass' + nm, (s * 72.5, 20.8, -78.5), (s * 112.5, 21.25, 29.0), M.grass))
        P.append(bx('HeadStep' + nm, (s * 76.0, -10.2, 29.0), (s * 112.0, 6.0, 58.0), M.slate))
        P.append(bx('HeadStepGrass' + nm, (s * 76.5, 5.8, 29.5), (s * 112.5, 6.25, 57.0), M.grass))
        for k in range(7):
            x = s * rr(78, 104); z = rr(56.0, 58.5)
            P.append(bc(f'HeadRock{nm}{k}', (x, rr(-0.6, 1.4), z), (rr(2.5, 5), rr(2.5, 4.5), rr(2.5, 5)), M.rock, ry=rr(-0.6, 0.6), rx=rr(-0.25, 0.25), rz=rr(-0.25, 0.25)))
    # stone stairs from the street to terrace 1 (x -49 .. -36 against the cliff face) with a rail
    n = 25; x0, x1 = -49.0, -36.0; run = (x1 - x0) / n; rise = (T1 - QY) / n
    poly = [(x0, 1.3)]
    for k in range(n): poly += [(x0 + k * run, QY + (k + 1) * rise)] + ([(x0 + (k + 1) * run, QY + (k + 1) * rise)] if k < n - 1 else [])
    poly += [(x1 + 0.6, T1), (x1 + 0.6, 1.3)]
    P.append(prism3('Stairs', poly, -17.6, -20.2, M.stairs, textured=True))
    for k in range(6):
        xx = x0 + 0.3 + k * (x1 - x0 - 0.6) / 5; yy = QY + (xx - x0) / run * rise + rise
        P.append(bx(f'StairPost{k}', (xx - 0.07, yy - 0.3, -17.82), (xx + 0.07, yy + 1.05, -17.68), M.fence))
    P.append(bar3('StairRail', (x0 + 0.3, QY + rise + 1.0, -17.75), (x1 - 0.3, T1 + 0.95, -17.75), 0.1, M.fence))
    # white fences along both terrace edges (open where the stairs arrive)
    for (fy, fz, tag) in ((9.5, -20.5, 'F1'), (17.5, -40.5, 'F2')):
        spans = ((-72.5, -38.0), (-34.5, 72.5)) if tag == 'F1' else ((-72.5, 72.5),)
        for j, (a, b) in enumerate(spans):
            for ry_ in (0.42, 0.85): P.append(bx(f'{tag}Rail{j}_{ry_}', (a, fy + ry_, fz - 0.05), (b, fy + ry_ + 0.1, fz + 0.05), M.fence))
            k = 0; x = a
            while x <= b + 1e-6:
                P.append(bx(f'{tag}Post{j}_{k}', (x - 0.08, fy - 0.01, fz - 0.08), (x + 0.08, fy + 1.1, fz + 0.08), M.fence)); x += 2.25; k += 1
    # a back stair from terrace 1 to terrace 2 (x 34 .. 47)
    n2 = 25; a0, a1 = 34.0, 47.0; run2 = (a1 - a0) / n2; rise2 = (T2 - T1) / n2
    poly = [(a0, T1 - 0.3)]
    for k in range(n2): poly += [(a0 + k * run2, T1 + (k + 1) * rise2)] + ([(a0 + (k + 1) * run2, T1 + (k + 1) * rise2)] if k < n2 - 1 else [])
    poly += [(a1 + 0.6, T2), (a1 + 0.6, T1 - 0.3)]
    P.append(prism3('Stairs2', poly, -37.6, -40.2, M.stairs, textured=True))
    # ---- house rows (fronts face the sea, +z)
    HS = []
    row1 = [(-66.0, 8.0, 'F', 2), (-57.5, 8.2, 'S', 2), (-31.0, 7.6, 'F', 2), (-22.5, 8.4, 'S', 3), (-13.6, 8.0, 'F', 2), (-5.0, 8.4, 'S', 2),
            (3.6, 8.0, 'F', 3), (12.0, 8.0, 'S', 2), (20.4, 8.0, 'F', 2), (28.8, 7.6, 'S', 2), (51.0, 8.0, 'F', 2), (59.5, 8.0, 'S', 3), (68.0, 7.4, 'F', 2)]
    info = {}
    for i, (cx, W, st, fl) in enumerate(row1):
        dan = abs(cx - 20.4) < 0.1
        wc = '#9FC3D6' if dan else WALLS[(i * 3) % len(WALLS)]; rc = '#2D4B7A' if dan else ROOFS[(i * 2 + 1) % len(ROOFS)]
        dc = '#B03A2E' if dan else DOORS[i % len(DOORS)]
        p, inf = house(f'H1_{i}_', cx, -12.0, W, 7.6, QY, fl, st, wc, rc, dc, M, boxes=(i % 3 == 0) or dan, shutters=(i % 2 == 1))
        HS += p; info[cx] = inf
    row2 = [(-64.0, 8.0, 'S', 2), (-54.5, 7.6, 'F', 2), (-44.5, 8.2, 'S', 2), (-12.0, 8.0, 'F', 2), (-2.5, 8.4, 'S', 2), (7.5, 7.6, 'F', 3),
            (17.0, 8.4, 'S', 2), (26.8, 7.8, 'F', 2), (54.0, 8.0, 'S', 2), (64.0, 8.2, 'F', 2)]
    for i, (cx, W, st, fl) in enumerate(row2):
        p, _ = house(f'H2_{i}_', cx, -26.0, W, 7.0, T1, fl, st, WALLS[(i * 5 + 2) % len(WALLS)], ROOFS[(i * 3) % len(ROOFS)], DOORS[(i + 1) % 4], M,
                     boxes=(i % 4 == 1), shutters=(i % 3 == 0))
        HS += p
    row3 = [(-60.0, 8.0, 'F', 2), (-49.0, 8.4, 'S', 2), (-14.0, 8.0, 'F', 2), (-3.5, 8.0, 'S', 2), (7.0, 7.6, 'F', 2), (18.0, 8.4, 'S', 2),
            (29.5, 8.0, 'F', 2), (56.0, 8.0, 'S', 2), (66.0, 7.6, 'F', 2)]
    for i, (cx, W, st, fl) in enumerate(row3):
        p, _ = house(f'H3_{i}_', cx, -46.0, W, 7.0, T2, fl, st, WALLS[(i * 7 + 1) % len(WALLS)], ROOFS[(i * 2 + 3) % len(ROOFS)], DOORS[(i + 2) % 4], M,
                     shutters=(i % 2 == 0))
        HS += p
    HS += church('Church', -32.0, -46.0, T2, M)
    # ---- quay dressing
    D = []
    for k, x in enumerate((-66, -57, -48, -39, -30, -21, -12, 12, 21, 30, 52, 61, 70)): D += bollard(f'QB{k}', float(x), 1.53, -1.0, M)
    for k, x in enumerate((-62.0, -42.0, -24.0, 8.0, 27.0, 56.0)): D += lamp_post(f'QL{k}', x, QY, -1.7, M)
    D += crate('QCrate0', (-27.0, QY, -3.2), (1.1, 1.0, 1.1), M, ry=0.1); D += crate('QCrate1', (-25.8, QY, -3.0), (1.0, 0.9, 1.0), M, ry=-0.2)
    D += crate('QCrate2', (-26.9, QY + 1.0, -3.15), (0.95, 0.85, 0.95), M, ry=0.3); D += crate('QCrate3', (25.0, QY, -3.4), (1.1, 1.0, 1.1), M, ry=-0.1)
    D += crate('QCrate4', (53.5, QY, -3.0), (1.0, 0.95, 1.0), M, ry=0.2)
    for k, (x, z) in enumerate(((-11.5, -3.4), (-10.6, -4.0), (10.0, -2.6), (23.8, -2.4), (54.8, -2.6), (-44.0, -3.5))): D += barrel(f'QBarrel{k}', x, QY, z, M)
    for k, (x, z) in enumerate(((-45.5, -2.4), (-44.6, -2.6), (-45.1, -2.5))):
        y = QY if k < 2 else QY + 0.9
        D.append(bx(f'Pot{k}', (x - 0.45, y + 0.001, z - 0.35), (x + 0.45, y + 0.9, z + 0.35), M.net))
        D.append(bx(f'PotFrame{k}', (x - 0.48, y + 0.86, z - 0.38), (x + 0.48, y + 0.92, z + 0.38), M.crate_d))
    for k, (x, z) in enumerate(((-18.0, -10.6), (6.5, -10.6), (60.0, -10.6))):
        D.append(bx(f'Bench{k}Seat', (x - 1.2, QY + 0.55, z - 0.3), (x + 1.2, QY + 0.66, z + 0.3), M.bench))
        D.append(bx(f'Bench{k}Back', (x - 1.2, QY + 0.66, z - 0.32), (x + 1.2, QY + 1.3, z - 0.2), M.bench))
        for sd in (-1, 1): D.append(bx(f'Bench{k}Leg{sd}', (x + sd * 1.0 - 0.08, QY - 0.01, z - 0.3), (x + sd * 1.0 + 0.08, QY + 0.56, z + 0.3), M.iron))
    for k, (x, z) in enumerate(((-36.0, -3.0), (14.5, -3.2))):
        D.append(rbox(f'NetPile{k}', (2.0, 1.4, 0.9), T(x, QY + 0.44, z), M.net, r=0.3))
        for j in range(3): D.append(ball(f'NetFloat{k}{j}', 0.2, T(x - 0.6 + j * 0.6, QY + 0.98, z + 0.3), M.buoyO, segs=24))
    # ---- flat cut-out hills far behind (2 layers)
    for (zz, col, add, nm) in ((-110.0, M.hill1, 0, 'HillNear'), (-150.0, M.hill2, 12, 'HillFar')):
        pts = [(-280, -10.3)]
        for k in range(15):
            x = -280 + k * 40; pts.append((x, 30 + add + 12 * math.sin(k * 1.7 + add) + 6 * math.sin(k * 0.6)))
        pts.append((280, -10.3))
        P.append(prism3(nm, pts, zz + 1.5, zz - 1.5, col))
    join('Town', P); join('Houses', HS); join('QuayDressing', D)
    # story nodes
    dan = info[20.4]
    emp('DanielDoor', (dan['door'][0], dan['yf'], -11.4), ry=0)
    emp('DanielWindow', (20.4 - 8.0 * 0.24, dan['yf'] + dan['ft'] + 0.9 + 0.85, -11.9))
    emp('DockJoin', (0, QY, -1.0)); emp('ShedLot', (40.0, 0, 0))
    emp('StreetW', (-60.0, QY, -6.0)); emp('StreetE', (60.0, QY, -6.0))
    emp('StairBottom', (-50.0, QY, -18.9), ry=PI / 2); emp('StairTop', (-35.0, T1, -19.0), ry=PI / 2)
    emp('Terrace1Walk', (0, T1 + 0.05, -23.4)); emp('Terrace2Walk', (0, T2 + 0.05, -43.4))
    for k, (x, z) in enumerate(((-34.0, 3.3), (-20.0, 3.3), (16.0, 3.2), (58.0, 3.3))): emp(f'QuayBoat_{k}', (x, 0, z), ry=PI / 2)
    emp('AerialFocus', (0, 6.0, -18.0))
    return export('bt_town')

# ================================================================================================ 3. harbor mouth
def build_mouth():
    reset(); M = common_mats()
    M.core = rmat('Concrete', '#A9A69E', 'BreakwaterTop')
    rocks = [mat('RockA', '#1E2126', 0.7), mat('RockB', '#2A2E34', 0.7), mat('RockC', '#34383F', 0.7)]
    P = []; Rk = []
    for s, nm in ((-1, 'W'), (1, 'E')):
        P.append(bx('Core' + nm, (s * 9.0, -10.2, -3.0), (s * 73.0, 2.2, 3.0), M.core))
        P.append(bx('CoreB' + nm, (s * 67.0, -10.2, -68.0), (s * 73.0, 2.2, -2.9), M.core))
        P.append(bx('Parapet' + nm, (s * 9.0, 2.19, 2.3), (s * 73.0, 3.1, 3.0), M.core))
        # rock armour along both arms (dark blocks, tilted, half under water)
        k = 0; x = 10.5
        while x < 72.0:
            for zs in (-1, 1):
                sz = rr(2.0, 4.2)
                Rk.append(bc(f'Rock{nm}{k}', (s * (x + rr(-0.6, 0.6)), rr(-0.9, 0.6), zs * (3.0 + sz * 0.32) + rr(-0.3, 0.3)), (sz, rr(1.8, 3.4), sz * rr(0.8, 1.2)),
                             rocks[k % 3], ry=rr(-0.5, 0.5), rx=rr(-0.3, 0.3), rz=rr(-0.3, 0.3))); k += 1
            x += rr(2.4, 3.2)
        z = -6.0
        while z > -67.0:
            for xs in (-1, 1):
                sz = rr(2.0, 4.0)
                Rk.append(bc(f'Rock{nm}{k}', (s * (70.0 + xs * (3.0 + sz * 0.32)), rr(-0.9, 0.5), z + rr(-0.6, 0.6)), (sz * rr(0.8, 1.2), rr(1.8, 3.2), sz),
                             rocks[k % 3], ry=rr(-0.5, 0.5), rx=rr(-0.3, 0.3), rz=rr(-0.3, 0.3))); k += 1
            z -= rr(2.4, 3.2)
        for j in range(6):   # the round head of the arm
            a = j / 5 * PI - PI / 2; sz = rr(2.6, 4.2)
            Rk.append(bc(f'Head{nm}{j}', (s * (9.0 - math.cos(a) * 2.6), rr(-0.6, 0.8), math.sin(a) * 3.2), (sz, rr(2.2, 3.4), sz), rocks[j % 3],
                         ry=rr(-0.6, 0.6), rx=rr(-0.3, 0.3), rz=rr(-0.3, 0.3)))
    # the lighthouse on the east head, the green beacon on the west head
    LX, LY = 12.0, 2.2
    lw = mat('LightWhite', '#F2F2F2', 0.45); lr_ = mat('LightRed', '#C0392B', 0.45)
    P.append(vcyl('LightBase', 2.3, LY - 0.01, LY + 1.4, LX, 0.0, M.core))
    ya, yb_, ra, rb = LY + 1.38, LY + 13.6, 1.55, 1.0
    P.append(vcyl('Tower', ra, ya, yb_, LX, 0.0, lw, r2=rb))
    rad = lambda y: ra + (rb - ra) * (y - ya) / (yb_ - ya)
    for i, (y0, y1) in enumerate(((LY + 4.2, LY + 6.4), (LY + 9.2, LY + 11.4))):
        P.append(vcyl(f'TowerBand{i}', rad(y0) + 0.04, y0, y1, LX, 0.0, lr_, r2=rad(y1) + 0.04))
    P.append(vcyl('Gallery', 1.75, LY + 13.58, LY + 13.85, LX, 0.0, M.iron))
    for k in range(12):
        a = 2 * PI * k / 12; P.append(bx(f'GalRail{k}', (LX + 1.62 * math.cos(a) - 0.05, LY + 13.84, 1.62 * math.sin(a) - 0.05), (LX + 1.62 * math.cos(a) + 0.05, LY + 14.6, 1.62 * math.sin(a) + 0.05), M.iron))
    P.append(torus('GalRing', 1.62, 0.05, T(LX, LY + 14.6, 0.0), M.iron))
    P.append(vcyl('Lantern', 0.9, LY + 13.84, LY + 15.5, LX, 0.0, M.lamp))
    for k in range(8):
        a = 2 * PI * k / 8; P.append(bx(f'LanBar{k}', (LX + 0.92 * math.cos(a) - 0.05, LY + 13.82, 0.92 * math.sin(a) - 0.05), (LX + 0.92 * math.cos(a) + 0.05, LY + 15.53, 0.92 * math.sin(a) + 0.05), M.iron))
    P.append(vcyl('LanRoof', 1.15, LY + 15.48, LY + 16.6, LX, 0.0, lr_, r2=0.1)); P.append(ball('LanBall', 0.22, T(LX, LY + 16.7, 0.0), M.iron, segs=24))
    P += door('LightDoor', LX, LY + 1.4, 1.55, M, mat('Door_2D4B7A', '#2D4B7A', 0.5), w=1.0, h=2.0)
    P.append(bx('LightDoorStep', (LX - 0.7, LY + 1.0, 1.4), (LX + 0.7, LY + 1.42, 2.2), M.core))
    gm = mat('BeaconGreen', '#2E8B57', 0.5)
    P.append(vcyl('BeaconBase', 0.9, LY - 0.01, LY + 0.6, -12.0, 0.0, M.core)); P.append(vcyl('BeaconPost', 0.45, LY + 0.58, LY + 5.0, -12.0, 0.0, gm))
    P.append(vcyl('BeaconLamp', 0.38, LY + 4.98, LY + 5.6, -12.0, 0.0, M.lamp)); P.append(vcyl('BeaconCap', 0.5, LY + 5.58, LY + 5.95, -12.0, 0.0, gm, r2=0.1))
    # the black rocks at the harbor mouth (where Dad's old boat broke) and their foam
    foam = []
    clusters = (('A', -17.0, 16.0, 8, 4.6), ('B', 19.0, 21.0, 7, 4.0), ('C', -5.0, 36.0, 4, 3.0))
    for nm, cx, cz, nb, hmax in clusters:
        for j in range(nb):
            a = j / nb * 2 * PI + rr(-0.3, 0.3); rad = rr(0.5, 3.4) if j else 0.0; sz = rr(2.4, 4.8)
            x, z = cx + math.cos(a) * rad, cz + math.sin(a) * rad; h = (hmax if j == 0 else rr(1.8, hmax - 0.6))
            Rk.append(bc(f'Mouth{nm}{j}', (x, h / 2 - 1.4, z), (sz, h + 1.4, sz * rr(0.8, 1.15)), rocks[(j + 1) % 3], ry=rr(-0.8, 0.8), rx=rr(-0.2, 0.2), rz=rr(-0.2, 0.2)))
            for q in range(2):
                fa = a + q * PI + rr(-0.4, 0.4); fr = rad + sz * 0.62
                foam.append(bc(f'FloatFoam{nm}{j}{q}', (cx + math.cos(fa) * fr, 0.02, cz + math.sin(fa) * fr), (rr(1.6, 2.6), 0.05, 0.3), M.foam, ry=-fa + PI / 2))
    for s, nm in ((-1, 'W'), (1, 'E')):
        for q in range(5):
            a = q / 4 * PI - PI / 2
            foam.append(bc(f'FloatFoamHead{nm}{q}', (s * (9.0 - math.cos(a) * 5.4), 0.02, math.sin(a) * 6.0), (2.2, 0.05, 0.3), M.foam, ry=(a if s > 0 else -a)))
    join('Breakwater', P); join('Rocks', Rk); join('FloatFoam', foam)
    emp('MouthGap', (0, 0, 0)); emp('LighthouseTop', (LX, LY + 15.0, 0.0)); emp('WreckSpot', (-14.2, 0.2, 13.0), ry=0.6)
    emp('SailIn', (0, 0, -30.0)); emp('SailGap', (0, 0, 0)); emp('SailOut', (4.0, 0, 40.0)); emp('SailFar', (14.0, 0, 130.0))
    emp('BreakwaterWalkE', (40.0, 2.2, -0.5)); emp('BreakwaterWalkW', (-40.0, 2.2, -0.5))
    return export('bt_harbor_mouth')

# ================================================================================================ 4. Dad's boat shed
def build_shed():
    reset(); M = common_mats()
    M.conc = rmat('Concrete', '#A5A29A', 'ShedConcrete'); M.quay = rmat('Slate', '#7D848C', 'QuayStone')
    M.walls = rmat('WoodPlanks', '#A8402F', 'ShedBoards'); M.roof = mat('ShedRoof', '#3B4550', 0.6)
    M.timber = mat('Timber', '#6B4A30', 0.7); M.bench = mat('BenchWood', '#8A5A35', 0.6); M.ladder = mat('LadderWood', '#C49A6C', 0.6)
    M.cope = mat('Coping', '#B8B2A6', 0.8)
    FY = 1.51; WH = 7.4; P = []
    # floor block (the quay under the shed), slipway ramp, side jetties
    P.append(bx('Floor', (-6.08, -10.2, -14.2), (6.08, FY, 0.0), M.conc))
    P.append(prism3x('Slipway', [(-0.45, FY), (10.9, -2.2), (10.9, -10.2), (-0.45, -10.2)], -3.9, 3.9, M.conc, textured=True))
    for s, nm in ((-1, 'L'), (1, 'R')):
        P.append(bx('Jetty' + nm, (s * 3.8, -10.25, -0.35), (s * 6.0, 1.2, 11.0), M.quay))
        P.append(bx('JettyCope' + nm, (s * 3.75, 1.2, -0.32), (s * 6.11, FY + 0.02, 11.15), M.cope))
    for k, z in enumerate((3.0, 8.0)): P += bollard(f'JB{k}', 5.0, FY + 0.02, z, M)
    # walls: back (pentagon), sides with one window each, front pillars + gable
    yr = WH + 6.05 * math.tan(math.radians(26))
    WL = []
    WL.append(prism3('WallBack', [(-6.05, FY - 0.01), (6.05, FY - 0.01), (6.05, WH), (0, yr), (-6.05, WH)], -13.9, -14.18, M.walls, textured=True))
    for s, nm in ((-1, 'Left'), (1, 'Right')):
        x0, x1 = (s * 5.75, s * 6.05)
        parts = [bx(f'W{nm}a', (x0, FY - 0.01, -14.0), (x1, WH, -9.0), M.walls), bx(f'W{nm}b', (x0, FY - 0.01, -6.6), (x1, WH, -0.2), M.walls),
                 bx(f'W{nm}c', (x0, FY - 0.006, -9.01), (x1, 3.6, -6.59), M.walls), bx(f'W{nm}d', (x0, 5.6, -9.01), (x1, WH - 0.004, -6.59), M.walls)]
        parts.append(bx(f'W{nm}Frame', (x0 - 0.04 * s, 3.5, -9.1), (x1 + 0.04 * s, 3.62, -6.5), M.trim))
        parts.append(bx(f'W{nm}FrameT', (x0 - 0.04 * s, 5.58, -9.1), (x1 + 0.04 * s, 5.7, -6.5), M.trim))
        parts.append(bx(f'W{nm}Mull', (x0 + 0.1 * s, 3.6, -7.86), (x1 - 0.1 * s, 5.6, -7.74), M.trim))
        parts.append(bx(f'W{nm}Glass', ((x0 + x1) / 2 - 0.02, 3.58, -9.05), ((x0 + x1) / 2 + 0.02, 5.62, -6.55), M.window))
        WL.append(join('Wall' + nm, parts))
    FR = [bx('PillarL', (-6.05, FY - 0.01, -0.5), (-4.9, WH, 0.02), M.walls), bx('PillarR', (4.9, FY - 0.01, -0.5), (6.05, WH, 0.02), M.walls),
          bx('Header', (-6.05, WH - 0.9, -0.5), (6.05, WH, 0.03), M.walls),
          prism3('Gable', [(-6.05, WH - 0.01), (6.05, WH - 0.01), (0, yr)], -0.02, -0.3, M.walls, textured=True)]
    for x in (-4.9, 4.9): FR.append(bx(f'Trim{x:+.0f}', (x - 0.12, FY, 0.0), (x + 0.12, WH - 0.9, 0.06), M.trim))
    FR.append(bx('TrimHead', (-5.0, WH - 1.0, 0.0), (5.0, WH - 0.88, 0.06), M.trim))
    P.append(join('WallFront', FR))
    for s, nm in ((-1, 'L'), (1, 'R')):
        P.append(bx('Sill' + nm, (s * 5.7, FY - 0.02, -14.15), (s * 6.1, FY + 0.35, 0.05), M.timber))
    c = math.cos(math.radians(26)); ov = 0.5; tp = math.tan(math.radians(26)); ye = WH - ov * tp
    P.append(prism3('Roof', [(-6.05 - ov, ye + 0.3 / c), (0, yr + 0.3 / c), (6.05 + ov, ye + 0.3 / c), (6.05 + ov, ye - 0.05 / c), (0, yr - 0.05 / c), (-6.05 - ov, ye - 0.05 / c)],
                    0.55, -14.6, M.roof))
    for k, z in enumerate((-12.0, -8.5, -5.0, -1.5)):
        P.append(bx(f'TieBeam{k}', (-5.8, WH - 0.35, z - 0.15), (5.8, WH - 0.05, z + 0.15), M.timber))
    P.append(bx('RidgeBeam', (-0.16, yr - 0.6, -13.9), (0.16, yr - 0.18, -0.3), M.timber))
    for k, z in enumerate((-12.0, -5.0)): P.append(bx(f'KingPost{k}', (-0.12, WH - 0.36, z - 0.12), (0.12, yr - 0.55, z + 0.12), M.timber))
    # the boat cradle (two trestles), the step ladder Dad paints from
    for k, z in enumerate((-9.6, -3.4)):
        P.append(bx(f'Trestle{k}', (-1.3, FY - 0.01, z - 0.4), (1.3, FY + 0.45, z + 0.4), M.timber))
        P.append(bx(f'Chock{k}L', (-1.25, FY + 0.44, z - 0.35), (-0.45, FY + 0.95, z + 0.35), M.timber))
        P.append(bx(f'Chock{k}R', (0.45, FY + 0.44, z - 0.35), (1.25, FY + 0.95, z + 0.35), M.timber))
        P.append(bx(f'KeelBlock{k}', (-0.35, FY + 0.44, z - 0.3), (0.35, FY + 0.55, z + 0.3), M.timber))
    L = []; lx0, lx1, ytop, lz = 2.35, 3.0, FY + 2.45, -6.5
    for dz in (-0.36, 0.36):
        L.append(bar3(f'LadF{dz:+.1f}', (lx0, FY - 0.01, lz + dz), (lx1, ytop, lz + dz), 0.09, M.ladder))
        L.append(bar3(f'LadB{dz:+.1f}', (3.75, FY - 0.01, lz + dz), (lx1 + 0.08, ytop, lz + dz), 0.09, M.ladder))
    for k, hh in enumerate((0.7, 1.35, 2.0)):
        x = lx0 + (lx1 - lx0) * hh / 2.42
        L.append(bx(f'LadStep{k}', (x - 0.16, FY + hh - 0.03, lz - 0.4), (x + 0.16, FY + hh + 0.03, lz + 0.4), M.ladder))
    L.append(bx('LadTop', (lx1 - 0.25, ytop - 0.02, lz - 0.42), (lx1 + 0.3, ytop + 0.05, lz + 0.42), M.ladder))
    group('StepLadder', L)
    # workbench + tool board + paint cans (left wall), shelf with buoys and rope + hanging nets (right wall), oars, drum
    D = []
    D.append(bx('BenchTop', (-5.75, FY + 1.0, -12.6), (-4.5, FY + 1.12, -8.6), M.bench))
    for z in (-12.4, -8.8):
        for x in (-5.6, -4.65): D.append(bx(f'BenchLeg{x:+.1f}{z:+.1f}', (x - 0.07, FY - 0.01, z - 0.07), (x + 0.07, FY + 1.001, z + 0.07), M.timber))
    D.append(bx('BenchShelf', (-5.7, FY + 0.35, -12.5), (-4.6, FY + 0.42, -8.7), M.bench))
    D.append(bx('ToolBoard', (-5.76, FY + 1.6, -12.4), (-5.66, FY + 3.2, -8.8), M.crate))
    for k, z in enumerate((-12.0, -11.2, -10.4, -9.6)):
        D.append(bx(f'Tool{k}', (-5.67, FY + 1.9 + 0.1 * (k % 2), z - 0.05), (-5.6, FY + 2.9, z + 0.05), M.iron))
        if k % 2 == 0: D.append(bx(f'ToolHead{k}', (-5.67, FY + 2.8, z - 0.22), (-5.58, FY + 3.0, z + 0.22), M.iron))
    pw = mat('PaintWhite', '#F2F2F2', 0.4); pb = mat('PaintBlue', '#2F6DB5', 0.45)
    for k, (x, z) in enumerate(((-5.2, -12.1), (-4.85, -11.5), (-5.25, -10.9))):
        D.append(vcyl(f'Can{k}', 0.2, FY + 1.119, FY + 1.5, x, z, pw)); D.append(vcyl(f'CanLid{k}', 0.21, FY + 1.49, FY + 1.54, x, z, pb if k != 1 else M.iron))
    D.append(bx('Shelf', (5.35, FY + 2.6, -12.8), (5.76, FY + 2.68, -8.6), M.bench))
    for k, z in enumerate((-12.3, -11.5, -10.7, -9.9, -9.1)):
        D.append(ball(f'Buoy{k}', 0.28, T(5.48, FY + 2.96, z), (M.buoyO, M.buoyR, M.buoyW)[k % 3], segs=24))
    D += rope_coil('ShedRope', 5.0, FY, -12.6, M)
    D.append(bx('NetHang', (5.62, FY + 0.8, -5.4), (5.78, FY + 3.6, -2.2), M.net))
    D.append(bx('NetPeg', (5.55, FY + 3.55, -5.5), (5.77, FY + 3.7, -2.1), M.timber))
    for k, z in enumerate((-13.4, -12.9)):
        D.append(bc(f'Oar{k}', (-3.8 + k * 0.5, FY + 1.7, -13.84), (0.12, 3.4, 0.12), M.ladder, rz=0.18 - k * 0.05))
        D.append(bc(f'OarBlade{k}', (-3.8 + k * 0.5 + 0.27, FY + 0.45, -13.84), (0.32, 0.9, 0.1), M.ladder, rz=0.18 - k * 0.05))
    D.append(vcyl('Drum', 0.5, FY - 0.01, FY + 1.35, 4.9, -13.2, mat('DrumBlue', '#2F5D8A', 0.5)))
    D += crate('ShedCrate', (3.9, FY, -13.0), (1.0, 0.9, 1.0), M, ry=0.15)
    # the hanging lamp
    D.append(vcyl('LampCord', 0.025, yr - 3.0, yr - 0.5, 0.0, -7.0, M.iron))
    D.append(vcyl('LampShade', 0.55, yr - 3.32, yr - 2.98, 0.0, -7.0, mat('ShadeGreen', '#2E6E4E', 0.5), r2=0.12))
    D.append(ball('LampBulb', 0.16, T(0.0, yr - 3.38, -7.0), M.lamp, segs=24))
    join('ShedDressing', D); join('Shed', P)
    emp('BoatCradle', (0, FY + 0.55, -6.5)); emp('ShedFront', (0, FY, -0.6))
    emp('DadPaint', (lx0 + (lx1 - lx0) * 1.35 / 2.42 + 0.05, FY + 1.38, lz), ry=-PI / 2)
    emp('DanielArrive', (-5.0, FY + 0.02, 2.0), ry=PI); emp('DanielInDoor', (-3.2, FY, -1.2), ry=PI * 0.85)
    emp('SlipwayEnd', (0, -0.3, 6.0)); emp('LampSpot', (0.0, yr - 3.38, -7.0))
    return export('bt_boat_shed')

# ================================================================================================ 5. fleet boats
def hull(name, secs, M):
    """A faceted Roblox 'union' hull lofted through sections (z, half beam B, deck y, keel y), bow at +z.
    Bands: Hull colour above the stripe, a white stripe, Hull again to the waterline, a dark bottom; the deck strip is wood."""
    bm = bmesh.new(); rings = []
    def ring(z, B, yd, yk):
        pts = [(B, yd), (B * 0.99, yd * 0.6), (B * 0.97, yd * 0.38), (B * 0.92, 0.0), (B * 0.62, yk * 0.62), (B * 0.16, yk)]
        full = pts + [(-x, y) for x, y in reversed(pts)]
        return [bm.verts.new(T(x, y, z)) for x, y in full]
    for s in secs: rings.append(ring(*s))
    n = len(rings[0]); bandm = [0, 1, 0, 2, 2, 2, 2, 2, 0, 1, 0]   # per ring segment: 0 hull 1 stripe 2 bottom; last = deck
    faces = []
    for a, b in zip(rings, rings[1:]):
        for k in range(n):
            f = bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k])); f.material_index = bandm[k] if k < n - 1 else 3; faces.append(f)
    bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        if f.material_index == 0 and len(f.verts) > 4: f.material_index = 0
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for mm in (M.hull, M.stripe, M.bottom, M.deck): me.materials.append(mm)
    o = _link(me, name, None); _flat(o)
    # transom / bow caps: colour them hull
    return o

def gunwale_rail(pre, secs, h, M, w=0.1, every=1):
    P = []
    for s in (-1, 1):
        pts = [(s * B * 0.97, yd + h, z) for z, B, yd, yk in secs]
        for i in range(len(pts) - 1): P.append(bar3(f'{pre}Rail{s}_{i}', pts[i], pts[i + 1], w, M.rail))
        for i, (z, B, yd, yk) in enumerate(secs):
            if i % every == 0 and i < len(secs) - 1: P.append(bar3(f'{pre}Stan{s}_{i}', (s * B * 0.97, yd - 0.02, z), (s * B * 0.97, yd + h + 0.02, z), 0.08, M.rail))
    z0, B0, yd0, _ = secs[0]
    P.append(bar3(f'{pre}RailStern', (-B0 * 0.97, yd0 + h, z0), (B0 * 0.97, yd0 + h, z0), w, M.rail))
    return P

def boat_mats(hull='#C0392B'):
    M = common_mats()
    M.hull = mat('Hull', hull, 0.45); M.stripe = mat('HullStripe', '#F2F2F2', 0.45); M.bottom = mat('HullBottom', '#2B2D33', 0.55)
    M.deck = mat('BoatDeck', '#C49A6C', 0.6); M.rail = mat('BoatRail', '#F2F2F2', 0.45); M.cabin = mat('CabinWhite', '#F2F2F2', 0.45)
    M.dark = mat('BoatDark', '#26282C', 0.5)
    return M

def build_trawler():
    reset(); M = boat_mats()
    secs = [(-4.4, 1.5, 1.05, -0.55), (-3.4, 1.68, 1.0, -0.75), (-1.2, 1.75, 1.0, -0.85), (1.0, 1.68, 1.05, -0.85),
            (2.6, 1.38, 1.18, -0.7), (3.7, 0.86, 1.32, -0.4), (4.55, 0.1, 1.45, 0.25)]
    P = [hull('Hull', secs, M)]
    P += gunwale_rail('G', secs, 0.5, M)
    # wheelhouse (forward of midships), roof in the hull colour, windows
    cz0, cz1, cy0, cy1 = 0.0, 2.1, 0.99, 3.0
    P.append(bx('Cabin', (-1.05, cy0, cz0), (1.05, cy1, cz1), M.cabin))
    P.append(bx('CabinRoof', (-1.25, cy1 - 0.01, cz0 - 0.25), (1.25, cy1 + 0.2, cz1 + 0.25), M.hull))
    P.append(bx('WinFront', (-0.85, 2.0, cz1 - 0.05), (0.85, 2.7, cz1 + 0.04), M.window))
    for s in (-1, 1): P.append(bx(f'WinSide{s}', (s * 1.05 - 0.04, 2.0, 0.35), (s * 1.05 + 0.04, 2.7, 1.75), M.window))
    P.append(bx('CabinDoor', (-0.5, cy0, cz0 - 0.05), (0.5, 2.6, cz0 + 0.02), M.hull))
    # mast + cross spar + mast light, stays
    P.append(vcyl('Mast', 0.09, cy1 + 0.18, 6.6, 0.0, 1.1, M.cabin))
    P.append(bx('Spar', (-1.0, 5.5, 1.04), (1.0, 5.62, 1.16), M.cabin))
    P.append(bx('MastLight', (-0.12, 6.55, 0.98), (0.12, 6.8, 1.22), M.lamp))
    P.append(bar3('StayF', (0.0, 6.3, 1.12), (0.0, 1.48, 4.4), 0.04, M.dark)); P.append(bar3('StayA', (0.0, 6.3, 1.06), (0.0, 1.55, -4.2), 0.04, M.dark))
    # aft working deck: net drum on two supports, fish crates, buoys; fenders on the sides
    P.append(bx('DrumSupL', (-1.0, 0.99, -3.25), (-0.85, 1.95, -2.95), M.dark)); P.append(bx('DrumSupR', (0.85, 0.99, -3.25), (1.0, 1.95, -2.95), M.dark))
    P.append(xcyl('NetDrum', 0.45, -0.86, 0.86, 1.75, -3.1, M.net)); P.append(xcyl('DrumAxle', 0.1, -1.02, 1.02, 1.75, -3.1, M.dark))
    for k, (x, z, cc) in enumerate(((-0.9, -1.4, '#2F6DB5'), (-0.15, -1.35, '#EE7F2D'), (0.75, -1.5, '#2F6DB5'))):
        P.append(bx(f'FishBox{k}', (x - 0.32, 0.99, z - 0.24), (x + 0.32, 1.35, z + 0.24), mat('FishBox_' + cc.lstrip('#'), cc, 0.5)))
    for k, z in enumerate((-2.2, 0.4, 2.4)):
        for s in (-1, 1):
            B = np.interp(z, [q[0] for q in secs], [q[1] for q in secs]); yd = float(np.interp(z, [q[0] for q in secs], [q[2] for q in secs]))
            P.append(vcyl(f'Fender{k}{s}', 0.17, yd - 0.75, yd - 0.15, s * (B * 0.97 + 0.2), z, M.buoyW))
            P.append(bar3(f'FenderRope{k}{s}', (s * (B * 0.97 + 0.2), yd - 0.16, z), (s * B * 0.97, yd + 0.5, z), 0.03, M.rope))
    P.append(ball('BowBuoy', 0.22, T(0.0, 1.95, 3.8), M.buoyO, segs=24))
    P.append(bar3('BowBuoyLine', (0.0, 1.73, 3.8), (0.0, 1.47, 3.8), 0.03, M.rope))
    join('Boat', P)
    emp('Deck', (0, 1.0, -2.0)); emp('Bow', (0, 1.45, 4.5)); emp('Stern', (0, 1.05, -4.4)); emp('Helm', (0, 1.0, 0.8))
    emp('MoorPoint', (1.6, 1.5, 3.0))
    return export('bt_boat_trawler', expect={'d': (3.2, 5.0), 'h': (2.8, 4.4)})

def build_skiff():
    reset(); M = boat_mats('#2F6DB5')
    secs = [(-2.7, 1.0, 0.62, -0.3), (-1.8, 1.1, 0.6, -0.42), (0.0, 1.12, 0.6, -0.48), (1.5, 0.95, 0.68, -0.42), (2.4, 0.55, 0.8, -0.2), (2.95, 0.06, 0.92, 0.2)]
    P = [hull('Hull', secs, M)]
    P += gunwale_rail('G', secs, 0.32, M, w=0.08, every=2)
    for k, z in enumerate((-1.2, 0.8)): P.append(bx(f'Thwart{k}', (-0.95, 0.59, z - 0.25), (0.95, 0.78, z + 0.25), M.deck))
    # outboard motor on the transom
    P.append(bx('MotorMount', (-0.2, 0.55, -2.95), (0.2, 0.9, -2.68), M.dark))
    P.append(bx('Motor', (-0.3, 0.85, -3.3), (0.3, 1.45, -2.85), M.dark)); P.append(bx('MotorCap', (-0.33, 1.44, -3.33), (0.33, 1.6, -2.82), M.hull))
    P.append(bx('MotorLeg', (-0.08, -0.5, -3.15), (0.08, 0.86, -2.98), M.dark))
    P.append(bar3('Tiller', (0.0, 1.2, -2.9), (0.0, 1.05, -2.1), 0.06, M.dark))
    # short mast + boom with a furled white sail
    P.append(vcyl('Mast', 0.07, 0.58, 4.2, 0.0, 1.4, M.cabin))
    P.append(zcyl('Boom', 0.06, -0.9, 1.4, 0.0, 1.55, M.cabin))
    P.append(zcyl('Furl', 0.16, -0.75, 1.3, 0.0, 1.73, mat('SailFurled', '#ECE6D6', 0.7)))
    P.append(bar3('SkiffStay', (0.0, 4.0, 1.42), (0.0, 0.95, 2.85), 0.035, M.dark))
    P += rope_coil('SkiffRope', 0.3, 0.6, 2.05, M, R0=0.22)
    P.append(bx('SkiffBox', (-0.7, 0.595, -2.3), (-0.1, 0.95, -1.8), mat('FishBox_EE7F2D', '#EE7F2D', 0.5)))
    join('Boat', P)
    emp('Deck', (0, 0.6, -0.2)); emp('Bow', (0, 0.92, 2.95)); emp('Stern', (0, 0.62, -2.7)); emp('Seat', (0, 0.78, -1.2), ry=0)
    return export('bt_boat_skiff', expect={'d': (2.2, 3.6)})

# ================================================================================================ 6. the kitchen
def chair(pre, x, z, ry, M):
    """A kitchen chair: seat top at y 0.7, back at local -z (the seated person faces local +z)."""
    ca, sa = math.cos(ry), math.sin(ry)
    def at(lx, lz): return (x + lx * ca + lz * sa, z - lx * sa + lz * ca)
    P = []; cx, cz = at(0, 0)
    P.append(bc(pre + 'Seat', (cx, 0.65, cz), (0.9, 0.1, 0.9), M.chair, ry=ry))
    for i, (lx, lz) in enumerate(((-0.37, -0.37), (0.37, -0.37), (0.37, 0.37), (-0.37, 0.37))):
        px, pz = at(lx, lz); P.append(bc(pre + f'Leg{i}', (px, 0.3, pz), (0.09, 0.601, 0.09), M.chair, ry=ry))
    for sd in (-1, 1):
        px, pz = at(sd * 0.37, -0.39); P.append(bc(pre + f'BackPost{sd}', (px, 1.2, pz), (0.09, 1.0, 0.09), M.chair, ry=ry))
    px, pz = at(0, -0.39); P.append(bc(pre + 'BackTop', (px, 1.62, pz), (0.86, 0.16, 0.08), M.chair, ry=ry))
    P.append(bc(pre + 'BackMid', (px, 1.25, pz), (0.66, 0.1, 0.06), M.chair, ry=ry))
    return P

def wall_with_hole(pre, axis, c0, c1, t0, t1, y0, y1, holes, m):
    """A wall slab along `axis` ('x' or 'z') from c0 to c1, thickness t0..t1 on the other axis, y0..y1, with rectangular
    holes [(a0, a1, hy0, hy1)] along the wall: built from boxes around each hole (overlapping 1 cm, no shared faces)."""
    P = []; cuts = sorted(holes); a = c0
    def B(nm, p0, p1, q0, q1):
        if axis == 'x': return bx(nm, (p0, q0, t0), (p1, q1, t1), m)
        return bx(nm, (t0, q0, p0), (t1, q1, p1), m)
    for i, (h0, h1, hy0, hy1) in enumerate(cuts):
        P.append(B(f'{pre}S{i}', a, h0, y0, y1))
        if hy0 > y0 + 0.05: P.append(B(f'{pre}U{i}', h0 - 0.01, h1 + 0.01, y0 + 0.002, hy0))
        P.append(B(f'{pre}O{i}', h0 - 0.01, h1 + 0.01, hy1, y1 - 0.003))
        a = h1
    P.append(B(f'{pre}E', a, c1, y0, y1))
    return P

def diorama_day(M, zw, yfloor=0.0):
    """What the kitchen window shows: the quay, the harbor water, two boats, the far breakwater and headland, sky + clouds."""
    D = []
    sea = mat('ViewSea', '#3A6F8C', 0.4); sky = mat('ViewSkyDay', '#8CB4D8', 0.9); cloud = mat('ViewCloud', '#F4F6F8', 0.9)
    cob = rmat('Cobblestone', '#9A948A', 'QuayCobble'); slate = mat('ViewSlate', '#6E7780', 0.8); grass = mat('ViewGrass', '#5FA043', 0.9)
    D.append(bx('VQuay', (-24, yfloor - 0.6, zw - 9.0), (24, yfloor - 0.3, zw - 0.05), cob))
    D.append(bx('VQuayEdge', (-24.1, yfloor - 2.6, zw - 9.4), (24.1, yfloor - 0.32, zw - 8.9), mat('ViewCope', '#B8B2A6', 0.8)))
    D.append(bx('VSea', (-92, yfloor - 2.1, zw - 80.0), (92, yfloor - 1.9, zw - 9.0), sea))
    for k, (x, z, cc) in enumerate(((-4.0, -16.0, '#C0392B'), (5.5, -24.0, '#2E8B57'))):
        hc = mat('ViewHull_' + cc.lstrip('#'), cc, 0.45)
        D.append(bx(f'VBoat{k}', (x - 2.6, yfloor - 2.0, zw + z - 0.9), (x + 2.6, yfloor - 1.0, zw + z + 0.9), hc))
        D.append(bx(f'VCab{k}', (x - 0.6, yfloor - 1.01, zw + z - 0.6), (x + 0.6, yfloor + 0.3, zw + z + 0.6), M.trim))
        D.append(bx(f'VMast{k}', (x + 1.0 - 0.06, yfloor - 1.01, zw + z - 0.06), (x + 1.0 + 0.06, yfloor + 2.4, zw + z + 0.06), M.trim))
    D.append(bx('VBreakwater', (-60, yfloor - 2.0, zw - 46.0), (25, yfloor + 0.2, zw - 43.0), slate))
    D.append(vcyl('VLight', 1.0, yfloor + 0.19, yfloor + 7.0, 21.0, zw - 44.5, mat('ViewLightRed', '#C0392B', 0.5)))
    D.append(bx('VHeadland', (-90, yfloor - 2.0, zw - 70.0), (-30, yfloor + 10.0, zw - 50.0), slate))
    D.append(bx('VHeadGrass', (-89.9, yfloor + 9.99, zw - 69.9), (-30.5, yfloor + 10.4, zw - 50.5), grass))
    D.append(bx('VSky', (-120, yfloor - 3.0, zw - 82.0), (120, yfloor + 70.0, zw - 80.5), sky))
    for k, (x, y, w) in enumerate(((-30, 26, 18), (10, 34, 24), (42, 22, 14), (-5, 16, 12))):
        D.append(bx(f'VCloud{k}', (x - w / 2, y, zw - 80.6), (x + w / 2, y + 4.0, zw - 80.4), cloud))
        D.append(bx(f'VCloudTop{k}', (x - w / 4, y + 3.99, zw - 80.6), (x + w / 4, y + 6.5, zw - 80.4), cloud))
    return D

def build_kitchen():
    reset(); M = common_mats()
    M.floor = rmat('WoodPlanks', '#B86A2E', 'KitchenFloor'); M.wall = mat('KitchenWall', '#EAD9A0', 0.6)
    M.wains = mat('Wainscot', '#D8B870', 0.55); M.ceil = mat('Ceiling', '#F2EEE6', 0.7); M.beam = mat('CeilBeam', '#7A4A2A', 0.6)
    M.table = mat('TableWood', '#7A4A2A', 0.5); M.chair = mat('ChairWood', '#9A6234', 0.55); M.cloth = mat('TableRunner', '#C0392B', 0.7)
    M.cab = mat('CabinetTeal', '#5E9C9A', 0.5); M.top = mat('Countertop', '#D9D2C2', 0.5); M.stove = mat('Stove', '#2A2A2E', 0.45)
    M.coat = mat('RaincoatYellow', '#E3B23C', 0.5); M.coat2 = mat('CoatRed', '#B03A2E', 0.55); M.blue = mat('DoorBlue', '#2F6DB5', 0.5)
    X, Z, H = 5.5, 4.5, 5.4; P = []
    P.append(bx('Floor', (-X - 0.25, -0.2, -Z - 0.25), (X + 0.25, 0.0, Z + 0.25), M.floor, tile=1.75 * TILE))
    WB = wall_with_hole('WB', 'x', -X - 0.25, X + 0.25, -Z - 0.25, -Z, 0.0, H, [(-2.9, -0.3, 1.9, 4.1)], M.wall)
    WB += [bx('WBWainL', (-X, 0.0, -Z + 0.001), (-2.95, 1.3, -Z + 0.04), M.wains), bx('WBWainR', (-0.25, 0.0, -Z + 0.001), (X, 1.3, -Z + 0.04), M.wains)]
    WB += [bx('WinSill', (-3.05, 1.8, -Z - 0.3), (-0.15, 1.93, -Z + 0.18), M.trim), bx('WinHead', (-3.05, 4.07, -Z - 0.26), (-0.15, 4.25, -Z + 0.06), M.trim),
           bx('WinJambL', (-3.05, 1.9, -Z - 0.26), (-2.85, 4.1, -Z + 0.06), M.trim), bx('WinJambR', (-0.35, 1.9, -Z - 0.26), (-0.15, 4.1, -Z + 0.06), M.trim),
           bx('WinMullV', (-1.64, 1.9, -Z - 0.16), (-1.56, 4.1, -Z - 0.08), M.trim), bx('WinMullH', (-2.9, 2.96, -Z - 0.16), (-0.3, 3.04, -Z - 0.08), M.trim)]
    P.append(join('WallBack', WB))
    WLp = [bx('WL', (-X - 0.25, 0.0, -Z - 0.249), (-X, H, Z + 0.249), M.wall), bx('WLWain', (-X + 0.001, 0.0, -Z), (-X + 0.04, 1.3, Z), M.wains)]
    WLp += [bx('CoatBoard', (-X + 0.035, 3.3, -2.7), (-X + 0.12, 3.55, -0.5), M.table)]
    for k, z in enumerate((-2.3, -1.6, -0.9)): WLp.append(bx(f'Hook{k}', (-X + 0.11, 3.36, z - 0.04), (-X + 0.3, 3.44, z + 0.04), M.iron))
    P.append(join('WallLeft', WLp))
    WR = [bx('WR', (X, 0.0, -Z - 0.249), (X + 0.25, H, Z + 0.249), M.wall), bx('WRWain', (X - 0.04, 0.0, -Z), (X - 0.001, 1.3, Z), M.wains)]
    WR += [bx('HallDoor', (X - 0.06, 0.001, -2.8), (X - 0.02, 3.4, -1.2), mat('DoorWood', '#9A6234', 0.55)),
           bx('HallDoorFrT', (X - 0.1, 3.4, -2.95), (X - 0.03, 3.56, -1.05), M.trim), bx('HallDoorFrL', (X - 0.1, 0.0, -2.95), (X - 0.03, 3.4, -2.8), M.trim),
           bx('HallDoorFrR', (X - 0.1, 0.0, -1.2), (X - 0.03, 3.4, -1.05), M.trim)]
    WR.append(ball('HallKnob', 0.07, T(X - 0.14, 1.6, -1.45), M.brass, segs=24))
    P.append(join('WallRight', WR))
    WF = [bx('WF', (-X - 0.25, 0.0, Z), (X + 0.25, H, Z + 0.25), M.wall), bx('WFWain', (-X, 0.0, Z - 0.04), (X, 1.3, Z - 0.001), M.wains)]
    WF += [bx('Picture', (1.2, 2.6, Z - 0.08), (3.2, 3.9, Z - 0.02), M.table), bx('PictureSea', (1.35, 2.75, Z - 0.1), (3.05, 3.75, Z - 0.075), mat('PicSea', '#3A6F8C', 0.6)),
           bx('PictureBoat', (1.9, 2.95, Z - 0.12), (2.5, 3.2, Z - 0.095), M.cloth)]
    P.append(join('WallFront', WF))
    CE = [bx('Ceil', (-X - 0.25, H, -Z - 0.25), (X + 0.25, H + 0.2, Z + 0.25), M.ceil)]
    for k, z in enumerate((-3.0, -1.0, 1.0, 3.0)): CE.append(bx(f'Beam{k}', (-X, H - 0.25, z - 0.14), (X, H + 0.01, z + 0.14), M.beam))
    CE += [vcyl('LampCord', 0.025, 4.3, H - 0.24, 0.0, 0.3, M.iron), vcyl('LampShade', 0.48, 3.98, 4.32, 0.0, 0.3, mat('ShadeCream', '#F4EAD0', 0.5), r2=0.12),
           ball('LampBulb', 0.14, T(0.0, 3.94, 0.3), M.lamp, segs=24)]
    P.append(join('Ceiling', CE))
    # table + runner + 4 chairs
    F = [bx('TableTop', (-1.4, 1.02, -0.55), (1.4, 1.14, 1.15), M.table)]
    for i, (x, z) in enumerate(((-1.28, -0.43), (1.28, -0.43), (1.28, 1.03), (-1.28, 1.03))): F.append(bx(f'TableLeg{i}', (x - 0.07, 0.0, z - 0.07), (x + 0.07, 1.021, z + 0.07), M.table))
    F.append(bx('Runner', (-1.45, 1.135, -0.1), (1.45, 1.152, 0.7), M.cloth))
    F += chair('ChairD', 0.0, -1.15, 0.0, M); F += chair('ChairDad', 1.95, 0.3, -PI / 2, M)
    F += chair('ChairMia', -1.95, 0.3, PI / 2, M); F += chair('ChairMom', 0.0, 1.75, PI, M)
    F.append(cyl('Rug', 2.4, 0.012, T(0.0, 0.007, 0.3), mat('RugRust', '#8E3B2E', 0.9), verts=48))
    F.append(cyl('RugRing', 2.0, 0.012, T(0.0, 0.013, 0.3), mat('RugYellow', '#E3B23C', 0.9), verts=48))
    F.append(cyl('RugIn', 1.8, 0.012, T(0.0, 0.019, 0.3), mat('RugRust', '#8E3B2E', 0.9), verts=48))
    # counter + sink under the window, stove at the corner, shelf, tall cupboard
    F.append(bx('Counter', (-4.05, 0.0, -Z + 0.002), (0.6, 1.3, -Z + 0.85), M.cab))
    for k in range(4):
        x0 = -3.95 + k * 1.15
        F.append(bx(f'CabDoor{k}', (x0, 0.15, -Z + 0.849), (x0 + 1.05, 1.15, -Z + 0.89), mat('CabinetDoor', '#7FB8B4', 0.5)))
        F.append(ball(f'CabKnob{k}', 0.05, T(x0 + 0.9, 0.95, -Z + 0.92), M.brass, segs=24))
    F.append(bx('CounterTop', (-4.1, 1.3, -Z + 0.006), (0.65, 1.42, -Z + 0.95), M.top))
    F.append(bx('Sink', (-2.35, 1.419, -Z + 0.2), (-0.85, 1.44, -Z + 0.75), mat('SinkSteel', '#C8CDD3', 0.4)))
    F.append(bx('SinkHole', (-2.25, 1.439, -Z + 0.28), (-0.95, 1.443, -Z + 0.68), M.iron))
    F.append(bar3('Tap', (-1.6, 1.44, -Z + 0.12), (-1.6, 1.9, -Z + 0.12), 0.07, mat('SinkSteel', '#C8CDD3', 0.4)))
    F.append(bar3('TapSpout', (-1.6, 1.88, -Z + 0.12), (-1.6, 1.88, -Z + 0.45), 0.07, mat('SinkSteel', '#C8CDD3', 0.4)))
    F.append(bx('StoveBody', (-X + 0.002, 0.0, -Z + 0.002), (-4.06, 1.45, -Z + 0.95), M.stove))
    F.append(bx('OvenDoor', (-5.25, 0.25, -Z + 0.949), (-4.3, 1.05, -Z + 0.99), mat('OvenRed', '#8E2B22', 0.45)))
    F.append(bx('OvenBar', (-5.15, 1.1, -Z + 0.99), (-4.4, 1.16, -Z + 1.06), mat('SinkSteel', '#C8CDD3', 0.4)))
    for k, (x, z) in enumerate(((-5.1, -Z + 0.3), (-4.5, -Z + 0.3), (-5.1, -Z + 0.68), (-4.5, -Z + 0.68))):
        F.append(vcyl(f'Burner{k}', 0.19, 1.449, 1.48, x, z, M.iron))
    F.append(vcyl('StovePipe', 0.16, 1.449, H + 0.01, -5.15, -Z + 0.25, M.iron))
    F.append(bx('Shelf', (0.9, 3.1, -Z + 0.002), (3.9, 3.18, -Z + 0.4), M.table))
    for k, (x, cc) in enumerate(((1.2, '#C0392B'), (1.7, '#E3B23C'), (2.2, '#2E8B57'), (2.7, '#2F6DB5'), (3.4, '#F2F2F2'))):
        F.append(vcyl(f'Jar{k}', 0.16, 3.179, 3.6 if k < 4 else 3.25, x, -Z + 0.2, mat('Jar_' + cc.lstrip('#'), cc, 0.4)))
    F.append(bx('Cupboard', (4.0, 0.0, -Z + 0.002), (X - 0.002, 4.2, -Z + 1.0), M.table))
    for k, x0 in enumerate((4.08, 4.78)): F.append(bx(f'CupDoor{k}', (x0, 0.2, -Z + 0.999), (x0 + 0.62, 4.0, -Z + 1.04), mat('DoorWood', '#9A6234', 0.55)))
    # outside door (blue) on the left wall + the coats on the hooks (DadCoat is its own node: the story hides it)
    DO = [bx('DoorOutLeaf', (-X + 0.001, 0.001, 1.3), (-X + 0.09, 3.4, 2.9), M.blue)]
    DO.append(ball('DoorOutKnob', 0.07, T(-X + 0.16, 1.6, 1.5), M.brass, segs=24))
    F += [bx('DoorOutFrT', (-X + 0.001, 3.4, 1.15), (-X + 0.12, 3.56, 3.05), M.trim), bx('DoorOutFrL', (-X + 0.001, 0.0, 1.15), (-X + 0.12, 3.4, 1.3), M.trim),
          bx('DoorOutFrR', (-X + 0.001, 0.0, 2.9), (-X + 0.12, 3.4, 3.05), M.trim)]
    dpiv = empty('DoorOut', T(-X + 0.05, 0.0, 2.9))
    dj = join('DoorOutLeaf', DO); mw = dj.matrix_world.copy(); dj.parent = dpiv; dj.matrix_world = mw
    def coat(pre, z, m, hat=False):
        C = [bx(pre + 'Body', (-X + 0.12, 1.9, z - 0.45), (-X + 0.42, 3.3, z + 0.45), m), bx(pre + 'Shoulder', (-X + 0.12, 3.15, z - 0.5), (-X + 0.44, 3.42, z + 0.5), m)]
        for sd in (-1, 1): C.append(bx(pre + f'Sleeve{sd}', (-X + 0.14, 2.1, z + sd * 0.5 - 0.14), (-X + 0.4, 3.35, z + sd * 0.5 + 0.14), m))
        C.append(bx(pre + 'Collar', (-X + 0.12, 3.4, z - 0.2), (-X + 0.36, 3.52, z + 0.2), m))
        if hat:
            C.append(bx(pre + 'HatBrim', (-X + 0.1, 3.58, z - 0.38), (-X + 0.58, 3.64, z + 0.38), m)); C.append(bx(pre + 'HatTop', (-X + 0.16, 3.63, z - 0.24), (-X + 0.46, 3.9, z + 0.24), m))
        return C
    group('DadCoat', coat('DadCoat', -2.3, M.coat, hat=True))
    F += coat('MomCoat', -0.9, M.coat2)
    join('Furniture', F)
    P += diorama_day(M, -Z - 0.25)
    join('Room', [o for o in P if o.name not in ('WallBack', 'WallLeft', 'WallRight', 'WallFront', 'Ceiling')])
    # story nodes (three.js; seats: the seated person faces ry)
    emp('SeatDaniel', (0.0, 0.7, -1.15), ry=0.0); emp('SeatDad', (1.95, 0.7, 0.3), ry=-PI / 2); emp('SeatMia', (-1.95, 0.7, 0.3), ry=PI / 2)
    emp('SeatMom', (0.0, 0.7, 1.75), ry=PI); emp('PlateSpot', (0.0, 1.152, -0.2)); emp('TableCentre', (0.0, 1.152, 0.3))
    emp('StoveSpot', (-4.6, 0.0, -2.9), ry=PI); emp('WindowSpot', (-1.6, 0.0, -3.25), ry=PI); emp('CounterSpot', (-1.0, 0.0, -3.35), ry=PI)
    emp('DoorSpot', (-4.7, 0.0, 2.1), ry=PI / 2); emp('CoatHook', (-X + 0.3, 3.4, -2.3)); emp('LampSpot', (0.0, 3.94, 0.3))
    return export('bt_kitchen')

# ================================================================================================ 7. the bedroom
def diorama_night(M, zw, yfloor=0.0):
    """The night harbor seen from the upstairs bedroom: the street below, the dock with 2 lit lamps, Dad's boat under the
    blue tarp, a fleet boat, the breakwater with the lighthouse, a navy sky with a hard white moon and star dots."""
    D = []; lo = yfloor - 6.0
    sea = mat('ViewSeaNight', '#0A1522', 0.35); sky = mat('ViewSkyNight', '#081428', 0.9); slate = mat('ViewSlateNight', '#3C434C', 0.8)
    cob = rmat('Cobblestone', '#7E7A72', 'StreetNight'); deck = mat('ViewDeck', '#8A6038', 0.7); tarp = mat('Tarp', '#1F6FE0', 0.6)
    D.append(bx('VStreet', (-24, lo - 0.4, zw - 10.0), (24, lo, zw - 0.05), cob))
    D.append(bx('VQuayWall', (-60, lo - 2.4, zw - 10.6), (60, lo - 0.02, zw - 9.98), slate))
    D.append(bx('VSea', (-142, lo - 2.05, zw - 120.0), (142, lo - 1.8, zw - 10.2), sea))
    D.append(bx('VDock', (-3.0, lo - 0.6, zw - 34.0), (3.0, lo - 0.25, zw - 10.0), deck))
    for k, z in enumerate((-14.0, -27.0)): D += lamp_post(f'VLamp{k}', 2.6 if k else -2.6, lo - 0.25, zw + z, M, h=3.6)
    D.append(bx('VBoatHull', (3.6, lo - 1.9, zw - 30.0), (6.4, lo - 0.6, zw - 21.0), mat('ViewHullNew', '#F5C518', 0.5)))
    D.append(wedge('VTarp', (2.6, 9.4, 1.6), T(5.0, lo + 0.18, zw - 25.5), tarp))
    D.append(bx('VFleet', (-8.6, lo - 1.9, zw - 26.0), (-6.0, lo - 0.9, zw - 18.0), mat('ViewHull_C0392B', '#C0392B', 0.45)))
    D.append(bx('VFleetCab', (-7.9, lo - 0.91, zw - 22.0), (-6.7, lo + 0.5, zw - 20.6), M.trim))
    D.append(bx('VBreakwater', (-80, lo - 2.0, zw - 72.0), (40, lo + 0.6, zw - 69.0), slate))
    D.append(vcyl('VLightTower', 1.2, lo + 0.59, lo + 9.0, 36.0, zw - 70.5, mat('ViewLightWhite', '#D8DCE2', 0.5)))
    D.append(vcyl('VLightLamp', 0.9, lo + 8.98, lo + 10.2, 36.0, zw - 70.5, M.lamp))
    D.append(bx('VHeadland', (-140, lo - 2.0, zw - 110.0), (-50, lo + 14.0, zw - 80.0), slate))
    D.append(bx('VSky', (-170, lo - 3.0, zw - 122.0), (170, lo + 110.0, zw - 120.5), sky))
    D.append(glow('GlowMoon', (5.0, 0.3), T(-22.0, lo + 48.0, zw - 120.6), glow_mat('GlowMoon', '#EAF2FF', 1.6), shape='cyl', rot=(PI / 2, 0, 0)))
    gs = glow_mat('GlowStar', '#FFFFFF', 1.2)
    for k in range(48):
        x = rr(-120, 120); y = rr(lo + 22, lo + 100); s = rr(0.35, 0.7)
        if abs(x + 22) < 8 and abs(y - lo - 48) < 8: continue
        D.append(glow(f'GlowStar{k}', (s, s, 0.2), T(x, y, zw - 120.6), gs))
    return D

def build_bedroom():
    reset(); M = common_mats()
    M.floor = rmat('WoodPlanks', '#9A6A40', 'BedroomFloor'); M.wall = mat('BedroomWall', '#7E95B8', 0.6); M.ceil = mat('Ceiling', '#E8E8F0', 0.7)
    M.wood = mat('BedWood', '#7A4A2A', 0.55); M.sheet = mat('Mattress', '#ECECEC', 0.7); M.pillow = mat('Pillow', '#F4F4F4', 0.75)
    M.blanket = mat('BlanketRed', '#C0392B', 0.75); M.blanketM = mat('BlanketPink', '#E88AA8', 0.75); M.curtain = mat('Curtain', '#E3C46A', 0.75)
    X, Z, H = 4.5, 4.0, 5.0; P = []
    P.append(bx('Floor', (-X - 0.25, -0.2, -Z - 0.25), (X + 0.25, 0.0, Z + 0.25), M.floor, tile=1.75 * TILE))
    WB = wall_with_hole('WB', 'x', -X - 0.25, X + 0.25, -Z - 0.25, -Z, 0.0, H, [(-0.9, 1.1, 1.5, 3.8)], M.wall)
    WB += [bx('WinSill', (-1.05, 1.4, -Z - 0.3), (1.25, 1.53, -Z + 0.2), M.trim), bx('WinHead', (-1.05, 3.77, -Z - 0.26), (1.25, 3.95, -Z + 0.06), M.trim),
           bx('WinJambL', (-1.05, 1.5, -Z - 0.26), (-0.85, 3.8, -Z + 0.06), M.trim), bx('WinJambR', (1.05, 1.5, -Z - 0.26), (1.25, 3.8, -Z + 0.06), M.trim),
           bx('WinMullV', (0.06, 1.5, -Z - 0.16), (0.14, 3.8, -Z - 0.08), M.trim), bx('WinMullH', (-0.9, 2.61, -Z - 0.16), (1.1, 2.69, -Z - 0.08), M.trim),
           bx('CurtainRod', (-1.9, 4.08, -Z + 0.12), (2.1, 4.16, -Z + 0.2), M.iron),
           bx('CurtainL', (-1.75, 1.3, -Z + 0.21), (-1.1, 4.08, -Z + 0.29), M.curtain), bx('CurtainR', (1.3, 1.3, -Z + 0.21), (1.95, 4.08, -Z + 0.29), M.curtain),
           bx('SkirtB', (-X, 0.0, -Z + 0.001), (X, 0.16, -Z + 0.04), M.trim)]
    P.append(join('WallBack', WB))
    P.append(join('WallLeft', [bx('WL', (-X - 0.25, 0.0, -Z - 0.249), (-X, H, Z + 0.249), M.wall), bx('SkirtL', (-X + 0.001, 0.0, -Z), (-X + 0.04, 0.16, Z), M.trim),
                               bx('Frame', (-X + 0.001, 2.4, -2.9), (-X + 0.07, 3.6, -1.3), M.wood), bx('FrameSea', (-X + 0.06, 2.55, -2.75), (-X + 0.09, 3.45, -1.45), mat('PicSea', '#3A6F8C', 0.6)),
                               bx('FrameBoat', (-X + 0.085, 2.75, -2.35), (-X + 0.11, 3.0, -1.85), M.blanket),
                               prism('FrameSail', [(0, 0), (0.34, 0), (0, 0.34)], 0.02, T(-X + 0.1, 3.0, -2.15), M.trim, rot=(0, 0, PI / 2))]))
    WR = wall_with_hole('WR', 'z', -Z - 0.25, Z + 0.25, X, X + 0.25, 0.0, H, [(1.6, 3.2, 0.0, 3.3)], M.wall)
    WR += [bx('DoorFrT', (X - 0.06, 3.27, 1.45), (X + 0.3, 3.46, 3.35), M.trim), bx('DoorFrA', (X - 0.06, 0.0, 1.45), (X + 0.3, 3.3, 1.65), M.trim),
           bx('DoorFrB', (X - 0.06, 0.0, 3.15), (X + 0.3, 3.3, 3.35), M.trim), bx('SkirtR', (X - 0.04, 0.0, -Z), (X - 0.001, 0.16, 1.44), M.trim)]
    P.append(join('WallRight', WR))
    P.append(join('WallFront', [bx('WF', (-X - 0.25, 0.0, Z), (X + 0.25, H, Z + 0.25), M.wall), bx('SkirtF', (-X, 0.0, Z - 0.04), (X, 0.16, Z - 0.001), M.trim)]))
    P.append(join('Ceiling', [bx('Ceil', (-X - 0.25, H, -Z - 0.25), (X + 0.25, H + 0.2, Z + 0.25), M.ceil)]))
    # the door Mia comes in by (pivot Door at the hinge; Door.rotation.y = +a swings it into the room), and the hall behind
    dpiv = empty('Door', T(X + 0.1, 0.0, 3.14))
    DL = [bx('DoorLeaf', (X + 0.04, 0.01, 1.66), (X + 0.16, 3.25, 3.14), mat('DoorWood', '#B07A45', 0.55))]
    DL.append(ball('DoorKnob', 0.07, T(X + 0.0, 1.6, 1.85), M.brass, segs=24))
    dj = join('DoorLeaf', DL); mw = dj.matrix_world.copy(); dj.parent = dpiv; dj.matrix_world = mw
    hall = mat('HallWall', '#C9B894', 0.6)
    HL = [bx('HallFloor', (X + 0.25, -0.2, 0.6), (8.2, 0.0, 4.2), M.floor, tile=1.75 * TILE), bx('HallFar', (8.0, 0.0, 0.6), (8.25, H, 4.2), hall),
          bx('HallSideA', (X + 0.25, 0.0, 0.35), (8.25, H, 0.6), hall), bx('HallSideB', (X + 0.25, 0.0, 4.2), (8.25, H, 4.45), hall),
          bx('HallCeil', (X + 0.25, H, 0.35), (8.25, H + 0.2, 4.45), M.ceil), bx('HallRunner', (X + 0.6, 0.0005, 1.7), (7.8, 0.012, 3.1), M.blanketM)]
    HL += [vcyl('HallLampBase', 0.12, H - 0.4, H + 0.01, 6.6, 2.4, M.iron), ball('HallBulb', 0.14, T(6.6, H - 0.5, 2.4), M.lamp, segs=24)]
    # Daniel's bed (left, head at the back wall), Mia's bed (right), nightstand + lamp, rug, bookshelf with books, toy boat
    BD = []
    def bed(pre, x0, x1, z0, z1, blanket, mz=None):
        Q = [bx(pre + 'Base', (x0, 0.25, z0 + 0.2), (x1, 0.75, z1 - 0.2), M.wood)]
        for i, (x, z) in enumerate(((x0 + 0.1, z0 + 0.3), (x1 - 0.1, z0 + 0.3), (x1 - 0.1, z1 - 0.3), (x0 + 0.1, z1 - 0.3))):
            Q.append(bx(pre + f'Leg{i}', (x - 0.1, 0.0, z - 0.1), (x + 0.1, 0.251, z + 0.1), M.wood))
        Q.append(bx(pre + 'Head', (x0 - 0.04, 0.0, z0), (x1 + 0.04, 1.9, z0 + 0.2), M.wood))
        Q.append(bx(pre + 'Foot', (x0 - 0.04, 0.0, z1 - 0.2), (x1 + 0.04, 1.15, z1), M.wood))
        Q.append(bx(pre + 'Mattress', (x0 + 0.08, 0.749, z0 + 0.21), (x1 - 0.08, 1.05, z1 - 0.21), M.sheet))
        Q.append(rbox(pre + 'Pillow', (x1 - x0 - 0.8, 0.7, 0.28), T((x0 + x1) / 2, 1.18, z0 + 0.62), M.pillow, r=0.1))
        BL = [bx(pre + 'BlanketTop', (x0 + 0.03, 1.049, z0 + 1.45), (x1 - 0.03, 1.16, z1 - 0.18), blanket),
              bx(pre + 'BlanketSideA', (x0 + 0.02, 0.55, z0 + 1.45), (x0 + 0.08, 1.16, z1 - 0.19), blanket),
              bx(pre + 'BlanketSideB', (x1 - 0.08, 0.55, z0 + 1.45), (x1 - 0.02, 1.16, z1 - 0.19), blanket),
              bx(pre + 'BlanketFold', (x0 + 0.04, 1.159, z0 + 1.43), (x1 - 0.04, 1.24, z0 + 1.85), M.sheet)]
        return Q, BL
    q, bl = bed('BedD', -X + 0.05, -X + 2.25, -Z + 0.03, -Z + 4.03, M.blanket); BD += q; group('Blanket', bl)
    q, bl = bed('BedM', X - 2.05, X - 0.05, -Z + 0.03, -Z + 3.43, M.blanketM); BD += q; group('BlanketMia', bl)
    BD.append(bx('Nightstand', (-2.05, 0.0, -Z + 0.05), (-1.25, 1.1, -Z + 0.85), M.wood))
    BD.append(bx('NightDrawer', (-1.95, 0.55, -Z + 0.849), (-1.35, 0.9, -Z + 0.88), mat('BedWoodLight', '#B07A45', 0.55)))
    BD.append(vcyl('LampBase', 0.14, 1.099, 1.5, -1.65, -Z + 0.45, M.brass))
    BD.append(vcyl('LampShade', 0.32, 1.5, 1.9, -1.65, -Z + 0.45, M.lamp, r2=0.2))
    BD.append(cyl('Rug', 1.7, 0.012, T(0.15, 0.007, -0.6), mat('RugYellow', '#E3B23C', 0.9), verts=48))
    BD.append(cyl('RugIn', 1.3, 0.012, T(0.15, 0.013, -0.6), mat('RugBlue', '#2F6DB5', 0.9), verts=48))
    BD.append(bx('Bookshelf', (-X + 0.002, 0.0, 2.4), (-X + 0.9, 3.2, 3.9), M.wood))
    for k, yy in enumerate((0.9, 1.9)):
        BD.append(bx(f'ShelfBoard{k}', (-X + 0.88, yy, 2.45), (-X + 0.93, yy + 0.08, 3.85), mat('BedWoodLight', '#B07A45', 0.55)))
        for j in range(6):
            cc = ('#C0392B', '#2E8B57', '#E3B23C', '#2F6DB5', '#EE7F2D', '#7E5AA8')[(j + k * 2) % 6]
            BD.append(bx(f'Book{k}{j}', (-X + 0.92, yy + 0.08, 2.5 + j * 0.22), (-X + 0.99, yy + 0.08 + 0.55 + 0.1 * ((j * 7) % 3), 2.69 + j * 0.22), mat('Book_' + cc.lstrip('#'), cc, 0.6)))
    BD.append(bx('ToyBoat', (-X + 0.2, 3.199, 2.7), (-X + 0.75, 3.45, 3.6), mat('ToyRed', '#C0392B', 0.5)))
    BD.append(bx('ToyMast', (-X + 0.44, 3.449, 3.1), (-X + 0.5, 4.1, 3.16), M.trim))
    BD.append(prism('ToySail', [(0, 0), (0.6, 0), (0, 0.6)], 0.03, T(-X + 0.47, 3.47, 3.17), M.trim, rot=(0, 0, PI / 2)))
    join('Furniture', BD); join('Hall', HL)
    room = diorama_night(M, -Z - 0.25)
    join('Room', P[:1] + room)
    emp('BedDanielLie', (-X + 1.15, 1.16, -Z + 2.0), ry=PI); emp('PillowDaniel', (-X + 1.15, 1.32, -Z + 0.62))
    emp('BedDanielEdge', (-X + 2.3, 0.75, -Z + 2.4), ry=PI / 2)
    emp('BedMiaLie', (X - 1.05, 1.16, -Z + 1.7), ry=PI); emp('PillowMia', (X - 1.05, 1.32, -Z + 0.62))
    emp('WindowSpot', (0.1, 0.0, -Z + 0.85), ry=PI); emp('DoorSpot', (X - 0.9, 0.0, 2.4), ry=-PI / 2); emp('HallSpot', (6.6, 0.0, 2.4), ry=-PI / 2)
    emp('LampSpot', (-1.65, 1.7, -Z + 0.45))
    return export('bt_bedroom')

# ================================================================================================ 8. the sea
def build_seabed():
    reset(); M = common_mats()
    sand = rmat('Sand', '#5E6E66', 'SeabedSand'); rocks = [mat('RockA', '#1E2126', 0.7), mat('RockB', '#2A2E34', 0.7)]
    kelp = mat('Kelp', '#2F5A3A', 0.8); P = [bx('Seabed', (-260.0, -10.6, -10.0), (260.0, -10.2, 260.0), sand)]
    for k in range(36):
        x, z, sz = rr(-120, 120), rr(10, 200), rr(2.0, 6.0)
        P.append(bc(f'Rock{k}', (x, -10.2 + sz * 0.25, z), (sz, sz * rr(0.5, 1.0), sz * rr(0.7, 1.2)), rocks[k % 2], ry=rr(-0.8, 0.8), rx=rr(-0.2, 0.2), rz=rr(-0.2, 0.2)))
    for k in range(40):
        x, z = rr(-60, 60), rr(8, 120)
        for j in range(3):
            h = rr(2.5, 6.0); P.append(bc(f'Kelp{k}_{j}', (x + j * 0.5 - 0.5, -10.21 + h / 2, z + rr(-0.4, 0.4)), (0.22, h, 0.22), kelp, rx=rr(-0.08, 0.08), rz=rr(-0.08, 0.08)))
    join('Seabed', P); emp('SeabedCentre', (0, -10.2, 60.0))
    return export('bt_seabed')

def _shape_outline(scale=1.0, n=96):
    """Top-view outline of the beast (three.js xz), star-shaped about the origin: body ellipse, pectoral fins, tail flukes."""
    pts = []
    for i in range(n):
        a = 2 * PI * i / n                                  # a = 0 toward +z (the head)
        r = 1.0 / math.sqrt((math.sin(a) / 8.0) ** 2 + (math.cos(a) / 23.0) ** 2)
        for c, w, h in ((0.95, 0.16, 6.0), (PI * 2 - 0.95, 0.16, 6.0)):     # fins
            d = math.atan2(math.sin(a - c), math.cos(a - c)); r += h * math.exp(-(d / w) ** 2)
        for c, w, h in ((PI - 0.18, 0.06, 6.5), (PI + 0.18, 0.06, 6.5)):    # flukes
            d = math.atan2(math.sin(a - c), math.cos(a - c)); r += h * math.exp(-(d / w) ** 2)
        pts.append((math.sin(a) * r * scale, math.cos(a) * r * scale))
    return pts

def build_shape():
    reset(); beast = mat('Beast', '#141C2E', 0.5)
    P = [ball('Body', 1.0, T(0, 0, 0), beast, segs=48, scale=(7.5, 21.0, 3.2)), ball('Head', 1.0, T(0, 0.3, 12.0), beast, segs=48, scale=(7.0, 10.0, 3.6)),
         ball('Tail', 1.0, T(0, -0.2, -17.0), beast, segs=40, scale=(2.6, 11.0, 1.5))]
    for s in (-1, 1):
        P.append(prism(f'Fin{s}', [(0, 0), (s * 10.0, -4.0), (s * 9.0, -7.5), (0, -6.0)], 0.6, T(s * 5.5, -0.6, 5.0), beast, rot=(PI / 2, 0, 0)))
        P.append(prism(f'Fluke{s}', [(0, 0), (s * 6.5, -5.0), (s * 7.0, -7.0), (s * 1.0, -3.0)], 0.5, T(0, -0.2, -26.0), beast, rot=(PI / 2, 0, 0)))
    for k in range(5): P.append(cyl(f'Ridge{k}', 0.8 - k * 0.08, 1.4, T(0, 3.0 + 0.1 * (2 - abs(k - 2)), 8.0 - k * 4.5), beast, verts=24, r2=0.15))
    group('Beast', P)
    emp('Mouth', (0, 0.3, 21.5)); emp('Centre', (0, 0, 0))
    return export('bt_sea_shape')

def build_shadow():
    reset()
    m = bpy.data.materials.new('CardShadow'); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*hexrgb('#060C14'), 1); b.inputs['Alpha'].default_value = 0.2; b.inputs['Roughness'].default_value = 0.9
    try: m.surface_render_method = 'BLENDED'
    except Exception: m.blend_method = 'BLEND'
    m.use_backface_culling = False
    bm = bmesh.new()
    for li, sc in enumerate((1.0, 0.9, 0.79, 0.67, 0.54)):
        y = li * 0.01; c = bm.verts.new(T(0, y, 0)); ring = [bm.verts.new(T(x, y, z)) for x, z in _shape_outline(sc)]
        for i in range(len(ring)): bm.faces.new((c, ring[(i + 1) % len(ring)], ring[i]))
    me = bpy.data.meshes.new('CardShadow'); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = _link(me, 'CardShadow', None); _flat(o)
    return export('bt_sea_shadow')

def build_flat():
    reset(); m = mat('SeaFlat', '#2E4A5C', 0.3)
    me = bpy.data.meshes.new('SeaFlat'); me.from_pydata([T(-400, 0, -60), T(400, 0, -60), T(400, 0, 700), T(-400, 0, 700)], [], [(0, 1, 2, 3)]); me.update()
    o = _link(me, 'SeaFlat', m); _flat(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        if f.normal.z < 0: f.normal_flip()
    bm.to_mesh(me); bm.free()
    return export('bt_sea_flat')

BUILD = dict(dock=build_dock, town=build_town, mouth=build_mouth, shed=build_shed, trawler=build_trawler, skiff=build_skiff,
             kitchen=build_kitchen, bedroom=build_bedroom, seabed=build_seabed, shape=build_shape, shadow=build_shadow, flat=build_flat)

if __name__ == '__main__':
    which = sys.argv[1:] or list(BUILD)
    res = {}
    for w in which: res[w] = BUILD[w]()
    print('RESULT', ' '.join(f'{k}:{"PASS" if v else "FAIL"}' for k, v in res.items()))
