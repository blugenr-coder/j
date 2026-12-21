# Dad's new boat -> assets/bt2_boat_new.glb (boat2 "Dad's New Boat", the hero prop; lines 3, 14-15, 27-58)
# A small hand-built wooden fishing sloop with a cuddy cabin, brand new: planked hull in deep green gloss, cream sheer
# strake, oxblood boot-top, dark antifouling; varnished mahogany rails, coaming and tiller; brass cleats and portholes.
# "DANIEL" in chunky hand-brushed white capitals on both sides (6 separate letter meshes per side), drips only from the
# bottom edge of a stroke, straight down.
#
# Contract (three.js after glTF export: Y up, Blender -Y = three +Z):
#   origin at the WATERLINE (y 0 = water), centre of the hull; BOW = +X; PORT side = three -Z (Blender +Y).
#   LOA 9.0 (x -4.5 .. 4.5), beam 3.0, deck 1.05 above the water mid-ship (1.47 at the bow), bulwark cap 0.28 above it.
#   Mast 7.5 above the deck at x 2.15; boom 4.2 aft at y 2.45.
# Nodes: Hull (static, joined by material), NameF_D/A/N/I/E/L (PORT, faces the pier head), NameB_* (STARBOARD),
#   NamePencilF_I/E/L + NamePencilB_I/E/L (pencil outlines for the half-painted state; hide by default),
#   Sail (pivot at the gooseneck: rotate .y to swing the boom) > Boom, SailFurled, SailFull, SailSlack,
#   Tiller (pivot at the rudder head: rotate .y) > rudder + tiller, MastheadLamp (LampGlass), ClimbRope (port bow),
#   empties CleatBow CleatStern MoorPoint DeckSpot DeckSpot2 TillerSpot RailSpotF RailSpotB ClimbSpotF ClimbSpotB
#   BowTip SternTip MastTop TarpRidge KnifeSpot.
# Run: cd /home/user/j/shorts/boat2 && python3 src/models/bt2_boat_new.py
from bt2hull import *
import bt2hull

seed(31)
reset()

def hexs(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])

# ------------------------------------------------------------------ textures
def paint_planks(rgb, rows, sd, size=512, seam=0.5, streak=0.05, chips=0.0, grime=0.0, butts=True):
    """Fresh (or old) paint over planks: rows strakes along v (v 0 = bottom of the band), brush streaks along u,
    dark caulked seams, a few butt joints, optional chips showing wood and waterline grime."""
    r = np.random.default_rng(sd); yy, xx = np.mgrid[0:size, 0:size] / size
    vv = 1 - yy                                            # image row 0 = v 1
    row = np.minimum((vv * rows).astype(int), rows - 1); fr = (vv * rows) % 1
    tone = r.uniform(0.95, 1.05, rows)[row]
    st = pn(size, size, 90, 3, sd) * streak + pn(size, size, 8, 8, sd + 1) * 0.025
    col = np.array(rgb)[None, None] * (tone + st)[..., None]
    sh = np.clip(np.minimum(fr, 1 - fr) * size / rows / 3.0, 0, 1)
    col = col * (1 - seam * (1 - sh) ** 3)[..., None]
    col = col * (1 + 0.06 * (fr < 0.5) * (0.5 - fr) * 2 * 0)[..., None]
    if butts:
        for k in range(rows):
            for x in r.uniform(0, 1, 1):
                m = (row == k) & (np.abs(xx - x) < 1.2 / size); col[m] *= 0.62
    if chips:
        wood = wood_arr((0.5, 0.35, 0.22), sd + 5, size, 0.8, 0.4)
        c = fbm(size, sd + 9, (16, 32, 64, 128)) > (1 - chips)
        col = np.where(c[..., None], wood * 0.85, col)
    if grime:
        g = fbm(size, sd + 11, (4, 8, 16, 32))
        col = col * (1 - grime * (0.5 + 0.5 * g) * np.clip((0.35 - vv) / 0.35, 0, 1))[..., None]
    return np.clip(col, 0, 1)

def antifoul(size=256, sd=4):
    g = fbm(size, sd, (4, 8, 16, 32)); yy = np.mgrid[0:size, 0:size][0] / size
    c = hexs('#3a1f1a') * (0.75 + 0.45 * g)[..., None]
    return np.clip(c, 0, 1)

def canvas_sail(size=512, panels=7, sd=8, rgb=(0.93, 0.89, 0.79)):
    """cream sailcloth: cross-cut panel seams (rows), stitching, faint weave, tabling darker at the edges, 2 reef rows."""
    r = np.random.default_rng(sd); yy, xx = np.mgrid[0:size, 0:size] / size; vv = 1 - yy
    a = tex_canvas(rgb, size, sd)
    fr = (vv * panels) % 1; seam = np.minimum(fr, 1 - fr) * size / panels
    a = a * (1 - 0.18 * (seam < 3))[..., None] * (1 - 0.06 * ((seam > 3) & (seam < 7)))[..., None]
    stitch = ((seam > 3.5) & (seam < 5.0) & ((np.mgrid[0:size, 0:size][1] // 4) % 2 == 0))
    a = a * (1 - 0.15 * stitch)[..., None]
    edge = np.minimum(np.minimum(xx, 1 - xx), vv) * size
    a = a * (1 - 0.12 * (edge < 10))[..., None]
    for rv in (0.16, 0.30):                                   # reef points: small dark dots in a row
        for k in range(18):
            cx = (k + 0.5) / 18; m = (np.abs(xx - cx) < 0.004) & (np.abs(vv - rv) < 0.006); a[m] *= 0.45
    g = fbm(size, sd + 3, (4, 8, 16)); a = a * (0.96 + 0.08 * g)[..., None]
    return np.clip(a, 0, 1)

def deck_tex(size=512, sd=3):
    a = wood_arr((0.62, 0.48, 0.30), sd, size, 0.7, 0.05)
    # black caulking between the deck planks (band edges)
    vv = np.linspace(0, 1, size, endpoint=False)[:, None]; bv = (vv * NB) % 1
    return np.clip(a * (1 - 0.65 * (np.minimum(bv, 1 - bv) < 0.025))[..., None] if False else a * (1 - 0.65 * (np.minimum(bv, 1 - bv) < 0.025)).reshape(size, 1, 1), 0, 1)

HULL = tmat('HullPaint', lambda: paint_planks(hexs('#2a5a47'), 4, 41, streak=0.045), rough=0.35)   # #1f4a3a read black in the engine
SHEER = tmat('SheerStrake', lambda: paint_planks(hexs('#efe6cf'), 1, 42, streak=0.03, seam=0.35), rough=0.35)
BOOT = tmat('BootTop', lambda: paint_planks(hexs('#6a2420'), 1, 43, streak=0.03, seam=0.0, butts=False), rough=0.32)
AF = tmat('Antifoul', antifoul, rough=0.6)
DECK = tmat('Deck', deck_tex, key='bt2deck', rough=0.7)
MAHO = woodm('Varnish', (0.44, 0.27, 0.15), 51, 0.0, 0.3, 0.75)           # varnished mahogany: rails, coaming, tiller
SPAR = woodm('Spar', (0.78, 0.55, 0.30), 52, 0.0, 0.32, 0.6)             # varnished spruce: mast, boom
CABIN = tmat('CabinPaint', lambda: paint_planks(hexs('#ece3cc'), 3, 44, streak=0.03, seam=0.4), rough=0.4)
ROOF = tmat('CabinRoof', lambda: tex_canvas((0.80, 0.78, 0.72), 256, 9), key='bt2roof', rough=0.8)
SAILM = tmat('Sail', canvas_sail, rough=0.85)
BRASS = metal('Brass', (0.80, 0.58, 0.24), 0.32, 0.65)
WIRE = metal('Wire', (0.30, 0.31, 0.33), 0.35, 0.6)
ROPE = ropem('Rope', (0.80, 0.72, 0.55))
ROPE2 = ropem('RopeTan', (0.55, 0.42, 0.25))
WIN = pmat('Window', (0.55, 0.62, 0.62), 0.12)
LAMPG = lampglass()
WHITE = pmat('FenderWhite', (0.88, 0.88, 0.85), 0.45)
RED = pmat('BuoyRed', (0.72, 0.09, 0.06), 0.5)
IRON = metal('Iron', (0.06, 0.06, 0.07), 0.45, 0.6)
PAINT = None  # letters below

# ------------------------------------------------------------------ hull
S = bt2hull.smoothstep
H, zd, zs, zk, w = bt2hull.new_boat_hull()
SHEER_W = 0.27
zones = [(lambda t: 0.04, 4, 0, 'flat'), (lambda t: 0.17, 1, 1, 'plank'), (lambda t: zs(t) - SHEER_W, 7, 2, 'plank'), (lambda t: zs(t), 2, 3, 'plank')]
hull = H.outer('HullSkin', zones, [AF, BOOT, HULL, SHEER], ns=48)
tr = H.transom('Transom', HULL)
dk = H.deck('DeckPlanks', DECK)
bw = H.bulwark('Bulwark', HULL, MAHO)
for side in (1, -1):
    H.rubrail(f'RubUpper{side}', zs(0.5) - SHEER_W, MAHO, 0.045, 0.02, 0.975, side=side) if False else None
# rub rails that follow the sheer line: sample along the sheer strake's bottom and just under the cap
def sheer_rail(name, dz, r, side, t0=0.015, t1=0.975, n=44):
    pts = []
    for k in range(n + 1):
        t = t0 + (t1 - t0) * k / n; z = zs(t) - dz; p = H.P(t, z, side); p.y += side * r * 0.5; pts.append(p)
    return tube(name, pts, r, MAHO, 8, 3.0, wood=True)
for side in (1, -1):
    sheer_rail(f'RubRailLow{side}', SHEER_W, 0.05, side)
    sheer_rail(f'RubRailHigh{side}', 0.05, 0.04, side)
# transom cap + stem head (closes the deck at the tips)
y0, _ = H.y_at(H.P(0, zs(0)).x, zs(0))
box('TransomCap', (0.16, 2 * y0 + 0.1, 0.08), (H.P(0, zs(0)).x + 0.02, 0, zs(0) + 0.04), MAHO, 0.02, 2)
bt = H.P(1.0, zs(1.0)); box('StemHead', (0.5, 0.2, 0.12), (bt.x - 0.18, 0, zs(1.0) + 0.02), MAHO, 0.03, 2)
cyl('StemBand', 0.035, 0.6, (bt.x - 0.02, 0, zs(1.0) - 0.25), BRASS, 10)
# keel + skeg (seen from under the water in lines 35-37)
pts = [(-3.6, -0.52), (2.6, -0.55), (3.4, -0.4), (2.9, -1.05), (-2.8, -1.1), (-3.8, -0.75)]
prism('Keel', [(x, z) for x, z in pts], 0.22, MAHO)
# ------------------------------------------------------------------ cockpit, coaming, seats
cx0, cx1 = -3.85, -0.75
zc = zd(0.25)
for side in (1, -1):
    yy = side * 1.02
    b = plank(f'Coaming{side}', (cx1 - cx0, 0.07, 0.3), ((cx0 + cx1) / 2, yy, zc + 0.15), MAHO, 0.02, long_axis=0)
    plank(f'Seat{side}', (cx1 - cx0 - 0.2, 0.42, 0.06), ((cx0 + cx1) / 2 + 0.05, side * 0.78, zc + 0.42), MAHO, 0.015, long_axis=0)
    box(f'SeatFront{side}', (cx1 - cx0 - 0.2, 0.05, 0.4), ((cx0 + cx1) / 2 + 0.05, side * 0.58, zc + 0.2), CABIN, 0.01, 1)
plank('CoamingAft', (0.07, 2.1, 0.3), (cx0, 0, zc + 0.15), MAHO, 0.02, long_axis=1)
# floor grating in the cockpit
for k in range(9):
    plank(f'Grate{k}', (2.4, 0.06, 0.03), (-2.4, -0.48 + k * 0.12, zc + 0.02), MAHO, 0.008, long_axis=0)
# ------------------------------------------------------------------ cuddy cabin
ca0, ca1 = -0.75, 1.45; cw = 0.8; zc2 = zd(0.55)
ch = 1.0
box('CabinSides', (ca1 - ca0, 2 * cw, ch), ((ca0 + ca1) / 2, 0, zc2 + ch / 2 - 0.02), CABIN, 0.04, 2)
uvbox(bpy.context.object, 0.9)
# sloped front (a wedge)
prism('CabinFront', [(ca1, zc2 - 0.02), (ca1 + 0.45, zc2 - 0.02), (ca1, zc2 + ch - 0.02)], 2 * cw, CABIN)
uvbox(bpy.context.object, 0.9)
# roof: cambered canvas over a varnished edge trim
rf = grid('Roof', 10, 6, lambda u, v: (ca0 - 0.1 + (ca1 + 0.3 - ca0) * u, -cw - 0.08 + (2 * cw + 0.16) * v, zc2 + ch + 0.05 + 0.07 * (1 - (2 * v - 1) ** 2)), ROOF, lambda u, v: (u * 2.6, v * 1.8))
rf.data.materials.append(ROOF)
for side in (1, -1):
    plank(f'RoofTrim{side}', (ca1 + 0.4 - ca0, 0.06, 0.09), ((ca0 + ca1 + 0.3) / 2, side * (cw + 0.08), zc2 + ch + 0.02), MAHO, 0.015, long_axis=0)
    rod(f'GrabRail{side}', (ca0 + 0.15, side * 0.55, zc2 + ch + 0.2), (ca1 + 0.1, side * 0.55, zc2 + ch + 0.2), 0.03, MAHO, 8)
    for x in (ca0 + 0.2, (ca0 + ca1) / 2, ca1 + 0.05): box(f'GrabFoot{side}{x:.1f}', (0.06, 0.05, 0.14), (x, side * 0.55, zc2 + ch + 0.13), MAHO, 0.01, 1)
    # two brass portholes per side
    for x in (ca0 + 0.6, ca0 + 1.45):
        torus(f'Port{side}{x:.1f}', 0.15, 0.035, (x, side * (cw + 0.01), zc2 + 0.58), BRASS, rot=(PI / 2, 0, 0), maj=20, mino=6)
        cyl(f'PortGlass{side}{x:.1f}', 0.14, 0.02, (x, side * (cw + 0.005), zc2 + 0.58), WIN, 20, rot=(PI / 2, 0, 0))
    for k in range(2):  # corner posts
        box(f'CabinPost{side}{k}', (0.08, 0.08, ch), ((ca0, ca1)[k], side * cw, zc2 + ch / 2), MAHO, 0.015, 1)
# front windows on the slope
for side in (1, -1):
    o = kbox(f'FrontWin{side}', (0.03, 0.42, 0.3), (ca1 + 0.2, side * 0.36, zc2 + 0.55), WIN, 0.02, 1)
    o.rotation_euler = (0, math.atan2(0.45, ch) * 1.0, 0)
# companionway: varnished doors + sliding hatch
box('DoorL', (0.05, 0.3, 0.75), (ca0 - 0.02, 0.16, zc2 + 0.4), MAHO, 0.012, 1); box('DoorR', (0.05, 0.3, 0.75), (ca0 - 0.02, -0.16, zc2 + 0.4), MAHO, 0.012, 1)
for yy in (0.16, -0.16): cyl(f'DoorKnob{yy}', 0.025, 0.04, (ca0 - 0.06, yy * 0.4, zc2 + 0.45), BRASS, 10, rot=(0, PI / 2, 0))
box('Hatch', (0.8, 0.7, 0.12), (ca0 + 0.35, 0, zc2 + ch + 0.17), MAHO, 0.02, 2)
# blank lifebuoy on the cabin side (port, aft)
o = torus('LifebuoyW', 0.26, 0.07, (ca0 + 1.05, cw + 0.09, zc2 + 0.4), WHITE, rot=(PI / 2, 0, 0), maj=28, mino=8)
o.data.materials.append(RED)
for p in o.data.polygons:
    ang = math.atan2(p.center.z, p.center.x); p.material_index = 1 if int(((ang + PI / 8) % (2 * PI)) / (PI / 2)) % 2 == 0 else 0
box('BuoyHook', (0.05, 0.08, 0.05), (ca0 + 1.05, cw + 0.03, zc2 + 0.68), BRASS, 0.01, 1)
# ------------------------------------------------------------------ mast, rigging, masthead lamp
MX = 2.15; zm = zd(0.74); MTOP = zm + 7.5
lth('Mast', [(0.10, zm - 0.02), (0.10, zm + 0.1), (0.095, zm + 3.0), (0.075, MTOP - 0.4), (0.06, MTOP), (0.0, MTOP + 0.001)], SPAR, 16, (MX, 0, 0))
cyl_uv(bpy.context.object, 1.0, 0.3)
cyl('MastStep', 0.17, 0.12, (MX, 0, zm + 0.05), BRASS, 16, bevel=0.02)
cyl('Truck', 0.09, 0.08, (MX, 0, MTOP + 0.04), MAHO, 12, bevel=0.02)
# masthead lantern (LampGlass)
lamp_objs = [cyl('LampBase', 0.08, 0.04, (MX + 0.12, 0, MTOP - 0.55), IRON, 10), cyl('LampGlassC', 0.06, 0.16, (MX + 0.12, 0, MTOP - 0.45), LAMPG, 12),
             cyl('LampCap', 0.085, 0.04, (MX + 0.12, 0, MTOP - 0.35), IRON, 10), box('LampArm', (0.14, 0.04, 0.04), (MX + 0.06, 0, MTOP - 0.55), IRON, 0.005, 1)]
SPZ = zm + 4.8
for side in (1, -1):
    rod(f'Spreader{side}', (MX, 0, SPZ), (MX, side * 0.75, SPZ + 0.05), 0.03, SPAR, 8)
    yc, _ = H.y_at(MX - 0.2, zs(0.74)); chain = (MX - 0.2, side * (yc - 0.02), zs(0.74) - 0.08)
    rod(f'ShroudUp{side}', (MX, side * 0.04, MTOP - 0.6), (MX, side * 0.75, SPZ + 0.05), 0.012, WIRE, 5)
    rod(f'ShroudLow{side}', (MX, side * 0.75, SPZ + 0.05), chain, 0.012, WIRE, 5)
    rod(f'ShroudInner{side}', (MX, side * 0.05, SPZ - 0.1), (MX - 0.5, side * (yc - 0.06), zs(0.7) - 0.05), 0.011, WIRE, 5)
    box(f'Chainplate{side}', (0.06, 0.03, 0.3), chain, BRASS, 0.008, 1)
rod('Forestay', (MX + 0.05, 0, MTOP - 0.5), (bt.x - 0.05, 0, zs(1.0) + 0.1), 0.012, WIRE, 5)
rod('Backstay', (MX - 0.05, 0, MTOP - 0.1), (H.P(0, zs(0)).x + 0.08, 0, zs(0) + 0.1), 0.011, WIRE, 5)
# furled jib along the forestay (a slim canvas roll)
fs0 = Vector((MX + 0.05, 0, MTOP - 0.5)); fs1 = Vector((bt.x - 0.05, 0, zs(1.0) + 0.1))
jib = [fs1.lerp(fs0, k / 10) for k in range(11)]
tube('JibFurled', [p + Vector((0, 0, 0)) for p in jib[1:8]], 0.07, SAILM, 8, 1.5)
# ------------------------------------------------------------------ sail group (pivot at the gooseneck)
BZ = zc2 + ch + 0.42; BL = 4.2
sail_piv = empty('Sail', (MX - 0.12, 0, BZ))
boom = lth('Boom', [(0.0, 0.0), (0.065, 0.001), (0.07, 0.5), (0.065, BL - 0.2), (0.05, BL), (0.0, BL + 0.001)], SPAR, 12)
boom.rotation_euler = (0, -PI / 2, 0); boom.location = (MX - 0.12, 0, BZ)
cyl_uv(boom, 1.0, 0.3)
goose = cyl('Gooseneck', 0.06, 0.12, (MX - 0.1, 0, BZ), BRASS, 10, rot=(0, PI / 2, 0))
clew = Vector((MX - 0.12 - BL + 0.1, 0, BZ + 0.08)); tack = Vector((MX - 0.1, 0, BZ + 0.08)); head = Vector((MX - 0.1, 0, MTOP - 0.7))
# full sail: triangle with a belly (camber 9 % of the chord, deepest at 40 %), battens on the leech
def sail_surface(u, v, camber, ripple=0.0):
    # v 0 = foot, 1 = head; u 0 = luff, 1 = leech
    luff = tack.lerp(head, v); leech = clew.lerp(head, v)
    p = luff.lerp(leech, u); chord = (leech - luff).length
    cam = camber * chord * (math.sin(PI * min(1, u / 0.82)) if u < 0.82 else math.sin(PI * 0.999) * 0 + math.sin(PI * (1 - (u - 0.82) / 0.18) * 0.5) * 0.25)
    cam *= (1 - 0.6 * v)
    rip = ripple * math.sin(v * 38) * u ** 3 * chord
    return (p.x, cam + rip, p.z)
sf = grid('SailFull', 14, 18, lambda u, v: sail_surface(u, v, 0.11), SAILM, lambda u, v: (u * 1.0, v))
sl = grid('SailSlack', 14, 18, lambda u, v: sail_surface(u, v, 0.025, 0.012), SAILM, lambda u, v: (u * 1.0, v))
for o in (sf, sl):
    for k, vv in enumerate((0.3, 0.52, 0.74)):
        a = Vector(sail_surface(0.86, vv, 0.11 if o is sf else 0.025)); b = Vector(sail_surface(0.99, vv, 0.11 if o is sf else 0.025))
        rod(f'{o.name}Batten{k}', a + Vector((0, 0.01, 0)), b + Vector((0, 0.01, 0)), 0.018, SPAR, 6).parent = o
# furled sail: canvas flaked on the boom (lumpy, wider than tall), sail ties every 0.6
furl = []
for k in range(23):
    x = MX - 0.3 - k * (BL - 0.45) / 22; rr = 0.125 - 0.045 * (k / 22)
    furl.append(Vector((x, 0.012 * math.sin(k * 2.3), BZ + 0.04 + rr * 0.75 + 0.018 * math.sin(k * 1.9))))
fo = tube('SailFurled', furl, 0.13, SAILM, 12, 1.2)
for v_ in fo.data.vertices:
    v_.co.y *= 1.25; v_.co.z = BZ + 0.07 + (v_.co.z - BZ - 0.07) * 0.8 + 0.022 * math.sin(v_.co.x * 13.0) * (1 if v_.co.z > BZ + 0.1 else 0)
for k in range(6):
    x = MX - 0.55 - k * 0.66
    torus(f'SailTie{k}', 0.155, 0.016, (x, 0, BZ + 0.1), ROPE, rot=(0, PI / 2, 0), maj=14, mino=4).scale = (1, 1.18, 0.82)
sail_children = [boom, goose, sf, sl, fo] + [o for o in bpy.context.scene.objects if o.name.startswith('SailTie') or 'Batten' in o.name]
# mainsheet from the boom end to the transom horse
rod('Mainsheet', (clew.x + 0.2, 0, BZ - 0.05), (-3.95, 0, zc + 0.35), 0.014, ROPE, 5)
sail_children.append(bpy.context.object)
# ------------------------------------------------------------------ tiller group (pivot at the rudder head)
rx = H.P(0, 0).x - 0.12
til = empty('Tiller', (rx, 0, zs(0) + 0.1))
rud = prism('Rudder', [(rx + 0.06, -0.9), (rx - 0.55, -0.75), (rx - 0.6, 0.2), (rx - 0.1, zs(0) - 0.15), (rx + 0.06, zs(0) + 0.1)], 0.09, MAHO)
for z in (-0.4, 0.6): box(f'Pintle{z}', (0.16, 0.12, 0.06), (rx + 0.05, 0, z), BRASS, 0.01, 1)
tl = lth('TillerArm', [(0.0, 0.0), (0.05, 0.001), (0.045, 1.4), (0.035, 1.75), (0.0, 1.76)], MAHO, 10)
tl.rotation_euler = (0, PI / 2 - 0.12, 0); tl.location = (rx, 0, zs(0) + 0.1)
til_children = [rud, tl] + [o for o in bpy.context.scene.objects if o.name.startswith('Pintle')]
# ------------------------------------------------------------------ deck hardware and dressing
def cleat(name, x, y, z, rz=0.0):
    obs = [box(f'{name}_b', (0.1, 0.14, 0.05), (x, y, z + 0.025), BRASS, 0.015, 2)]
    for dy in (-0.05, 0.05): obs.append(box(f'{name}_l', (0.06, 0.04, 0.06), (x, y + dy, z + 0.07), BRASS, 0.012, 2))
    obs.append(box(f'{name}_h', (0.07, 0.36, 0.05), (x, y, z + 0.115), BRASS, 0.022, 3))
    g = join_group(name + 'Mesh', obs)
    if rz:
        for v_ in g.data.vertices:
            dx, dy = v_.co.x - x, v_.co.y - y; v_.co.x = x + dx * math.cos(rz) - dy * math.sin(rz); v_.co.y = y + dx * math.sin(rz) + dy * math.cos(rz)
    return g
xb = 3.75; cleat('CleatBowM', xb, 0, zd(0.92) + 0.06, PI / 2)
for side in (1, -1): cleat(f'CleatStern{side}M', -3.95, side * 0.82, zd(0.04) + 0.02, 0.0)
cleat('CleatMastM', MX + 0.35, 0.3, zd(0.76) + 0.06, PI / 2)
# rope coils on the foredeck and in the cockpit
for (x, y, z, r0) in ((3.05, -0.35, zd(0.84), 0.26), (-3.25, -0.55, zc + 0.47, 0.2), (MX + 0.15, 0.45, zd(0.75), 0.18)):
    for i in range(4): torus(f'Coil{x}{i}', r0 - i * 0.04, 0.03, (x, y, z + 0.035 + i * 0.05), ROPE, maj=24, mino=6)
# fenders over the PORT side (the pier side), hung from the cap rail
for x in (3.05, -2.9, -3.75):
    t = H.y_at(x, zs(0.5))[1]; ys, _ = H.y_at(x, 0.55)
    cyl(f'Fender{x}', 0.13, 0.55, (x, ys + 0.14, 0.62), WHITE, 16, bevel=0.06)
    rod(f'FenderLine{x}', (x, ys + 0.14, 0.9), (x, H.y_at(x, zs(t))[0] - 0.05, zs(t) + 0.06), 0.012, ROPE, 5)
# fish box + net basket on the aft deck / cockpit
fb = []
for k, (sx, sy, sz, px, py) in enumerate(((0.7, 0.04, 0.32, 0, -0.28), (0.7, 0.04, 0.32, 0, 0.28), (0.04, 0.56, 0.32, -0.33, 0), (0.04, 0.56, 0.32, 0.33, 0))):
    plank(f'FishBox{k}', (sx, sy, sz), (-1.7 + px, -0.15 + py, zc + 0.47 + sz / 2), MAHO if False else woodm('CrateWood', (0.55, 0.42, 0.28), 61, 0.35), 0.01)
lth('NetBasket', [(0.0, 0.0), (0.22, 0.0), (0.27, 0.32), (0.29, 0.36), (0.25, 0.36), (0.22, 0.04), (0.0, 0.04)], ROPE2, 18, (0.15 + ca1 - 0.2, 0.0, 0))
bpy.context.object.location = (-1.6, 0.6, zc + 0.47); cyl_uv(bpy.context.object, 6, 8)
# knife sheath by the tiller (the knife itself is bt2_knife.glb; KnifeSpot marks where it hangs)
box('SheathHook', (0.04, 0.06, 0.06), (-3.75, 0.98, zc + 0.5), BRASS, 0.01, 1)
# climbing rope over the port bow: from the bow cleat over the cap rail down to the waterline, a loop
cpx = 2.65; ycr, tcr = H.y_at(cpx, zs(0.8))
crp = [Vector((xb - 0.1, 0.06, zd(0.92) + 0.18)), Vector((cpx + 0.4, ycr * 0.5, zs(tcr) + 0.25)), Vector((cpx + 0.1, ycr + 0.02, zs(tcr) + 0.12)),
       Vector((cpx, ycr + 0.12, zs(tcr) - 0.3))]
for k in range(6):
    z = zs(tcr) - 0.3 - k * (zs(tcr) - 0.12) / 5; yy, _ = H.y_at(cpx, max(z, 0.05)); crp.append(Vector((cpx - 0.02 * k, yy + 0.12 + 0.02 * k, z)))
crope = tube('ClimbRope', crp, 0.03, ROPE, 8, 4.0)
# ------------------------------------------------------------------ DANIEL letters (port = +Y = NameF, starboard = NameB)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
PXU = 420                      # texture pixels per unit
CAP = 0.6; ZB = 0.36           # letter cap height, baseline z
NAME = 'DANIEL'
fnt = ImageFont.truetype(FONT, 400)
d0 = ImageDraw.Draw(Image.new('L', (8, 8)))
capbb = d0.textbbox((0, 0), 'H', font=fnt); cap_px = capbb[3] - capbb[1]
FS = int(400 * CAP * PXU / cap_px); fnt = ImageFont.truetype(FONT, FS)
adv = [d0.textlength(c, font=fnt) / PXU for c in NAME]
track = 0.08
total = sum(adv) + track * (len(NAME) - 1)
print('DANIEL word width', round(total, 2))
rng_l = np.random.default_rng(77)
cells = []      # per letter: (x0 in word units, width, image RGBA, pencil RGBA)
DRIP = 0.17; PADX = 0.04; PADT = 0.05
x = 0.0
for k, ch in enumerate(NAME):
    wcell = adv[k] + 2 * PADX; hcell = CAP + DRIP + PADT
    Wp, Hp = int(wcell * PXU), int(hcell * PXU)
    m = Image.new('L', (Wp, Hp), 0); dm = ImageDraw.Draw(m)
    bb = dm.textbbox((0, 0), ch, font=fnt)
    ox = PADX * PXU + (adv[k] * PXU - (bb[2] - bb[0])) / 2 - bb[0] + rng_l.uniform(-3, 3)
    oy = PADT * PXU - bb[1] + rng_l.uniform(-4, 4)
    dm.text((ox, oy), ch, font=fnt, fill=255)
    m = m.rotate(rng_l.uniform(-2.5, 2.5), resample=Image.BICUBIC, center=(Wp / 2, PADT * PXU + CAP * PXU / 2))
    a = np.asarray(m).astype(np.float32) / 255
    # brush wobble
    n1 = value_noise(max(Wp, Hp), 18, 100 + k)[:Hp, :Wp] - 0.5; n2 = value_noise(max(Wp, Hp), 18, 200 + k)[:Hp, :Wp] - 0.5
    yy, xx = np.mgrid[0:Hp, 0:Wp]
    a = a[np.clip((yy + n2 * 6).astype(int), 0, Hp - 1), np.clip((xx + n1 * 6).astype(int), 0, Wp - 1)]
    glyph = a > 0.5
    # drips: only from the glyph's lowest outline (nothing of the glyph below), straight down
    img = Image.fromarray((a * 255).astype(np.uint8)); dd = ImageDraw.Draw(img)
    cols = [c for c in range(Wp) if glyph[:, c].any()]
    bottoms = {c: int(np.where(glyph[:, c])[0].max()) for c in cols}
    base_y = max(bottoms.values()) if bottoms else 0
    cand = [c for c in cols if bottoms[c] > base_y - 10 and 10 < c < Wp - 10]
    nd = int(rng_l.integers(1, 4)); used = []
    for _ in range(nd):
        if not cand: break
        c = int(rng_l.choice(cand))
        if any(abs(c - u) < 26 for u in used): continue
        used.append(c); L = rng_l.uniform(0.04, DRIP - 0.03) * PXU; wd_ = rng_l.uniform(7, 11)
        yb = bottoms[c]; dd.line([(c, yb - 3), (c, yb + L)], fill=255, width=int(wd_))
        dd.ellipse([c - wd_ * 0.75, yb + L - wd_ * 0.5, c + wd_ * 0.75, yb + L + wd_ * 1.0], fill=255)
    a = np.asarray(img).astype(np.float32) / 255
    # dry-brush edge
    b = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.8))).astype(np.float32) / 255
    nn = fbm(max(Wp, Hp), 300 + k, (16, 48, 96))[:Hp, :Wp]
    al = np.clip((b - 0.32 - 0.3 * (nn - 0.5)) * 7, 0, 1)
    streak = pn(Hp, Wp, 70, 4, 400 + k) if Hp == Wp else None
    st = (fbm(max(Wp, Hp), 500 + k, (4, 8, 64))[:Hp, :Wp] - 0.5)
    col = np.ones((Hp, Wp, 3)) * hexs('#f6f3ea')[None, None] * (0.96 + 0.06 * st)[..., None]
    rgba = np.concatenate([col, al[..., None]], -1)
    # pencil outline (half-painted state): thin grey edge of the plain glyph
    gm = Image.fromarray((glyph * 255).astype(np.uint8))
    edge = np.asarray(gm.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3))).astype(np.float32) / 255
    pen = np.concatenate([np.ones((Hp, Wp, 3)) * 0.35, np.clip(edge * 0.9, 0, 1)[..., None]], -1)
    cells.append((x - PADX, wcell, hcell, rgba, pen)); x += adv[k] + track
# atlas: cells side by side
AW = sum(int(c[1] * PXU) for c in cells); AH = int(cells[0][2] * PXU)
atlas = np.zeros((AH, AW, 4)); patlas = np.zeros((AH, AW, 4)); xo = 0; uvr = []
for (cx, wc, hc, rgba, pen) in cells:
    wp = rgba.shape[1]; atlas[:, xo:xo + wp] = rgba[:AH]; patlas[:, xo:xo + wp] = pen[:AH]; uvr.append((xo / AW, (xo + wp) / AW)); xo += wp
NAMEP = tmat('NamePaint', atlas, key='bt2_name', rough=0.2, alpha='MASK', png=True)
PENC = tmat('NamePencil', patlas, key='bt2_name_pencil', rough=0.9, alpha='MASK', png=True)
XC = 0.15                      # word centre along the hull
def letter_patch(name, k, side, m, off=0.012):
    cx, wc, hc, _, _ = cells[k]
    # port (+Y): reading left->right from outside runs from +X (bow) to -X; starboard runs -X -> +X
    if side == 1: xa, xb_ = XC + total / 2 - cx, XC + total / 2 - cx - wc
    else: xa, xb_ = XC - total / 2 + cx, XC - total / 2 + cx + wc
    za, zb = ZB - DRIP, ZB - DRIP + hc
    u0, u1 = uvr[k]
    def fn(u, v):
        xx = xa + (xb_ - xa) * u; zz = zb + (za - zb) * v
        y, _ = H.y_at(xx, zz); return (xx, side * (y + off), zz)
    o = grid(name, 8, 10, fn, m, lambda u, v: (u0 + (u1 - u0) * u, 1 - v))
    if side == 1:  # winding: face outward
        for p in o.data.polygons: p.flip()
    else:
        pass
    o.data.update(); return o
letters = []
for side, tag in ((1, 'F'), (-1, 'B')):
    for k, ch in enumerate(NAME): letters.append(letter_patch(f'Name{tag}_{ch}', k, side, NAMEP))
    for k in (3, 4, 5): letters.append(letter_patch(f'NamePencil{tag}_{NAME[k]}', k, side, PENC, 0.009))
# check the letter normals point outward (away from the hull centre line)
for o in letters:
    me = o.data; nrm = sum((p.normal.y for p in me.polygons)) / len(me.polygons)
    sgn = 1 if o.name.startswith(('NameF', 'NamePencilF')) else -1
    if nrm * sgn < 0:
        for p in me.polygons: p.flip()
# ------------------------------------------------------------------ empties (nodes the sets / acts use)
ym, _ = H.y_at(0, zs(0.5))
E = {
    'CleatBow': (xb, 0, zd(0.92) + 0.18), 'CleatStern': (-3.95, 0.82, zd(0.04) + 0.15), 'MoorPoint': (-3.95, 0.82, zd(0.04) + 0.15),
    'DeckSpot': (2.8, 0.0, zd(0.82) + 0.03), 'DeckSpot2': (-2.0, 0.0, zc + 0.03), 'TillerSpot': (-3.1, -0.78, zc + 0.48),
    'RailSpotF': (3.2, H.y_at(3.2, zs(0.85))[0] - 0.35, zd(0.85)), 'RailSpotB': (-3.3, 0.9, zc),
    'ClimbSpotF': (cpx, H.y_at(cpx, 0.2)[0] + 0.25, 0.0), 'ClimbSpotB': (-2.0, -(H.y_at(-2.0, 0.2)[0] + 0.25), 0.0),
    'BowTip': (bt.x + 0.05, 0, zs(1.0)), 'SternTip': (H.P(0, zs(0)).x - 0.1, 0, zs(0)), 'MastTop': (MX, 0, MTOP),
    'TarpRidge': ((ca0 + ca1) / 2 - 0.6, 0, BZ + 0.25), 'KnifeSpot': (-3.75, 1.0, zc + 0.42), 'NameCenterF': (XC, ym, ZB + CAP / 2),
    'NameCenterB': (XC, -ym, ZB + CAP / 2),
}
for k, p in E.items(): empty(k, p)
# ------------------------------------------------------------------ assemble: static body joined by material; groups kept
keep = set(o.name for o in letters) | {crope.name} | {o.name for o in sail_children} | {o.name for o in til_children} | {o.name for o in lamp_objs}
keep |= {o.name for o in bpy.context.scene.objects if o.parent and o.parent.name in ('SailFull', 'SailSlack')}
static = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name not in keep and o.parent is None]
by = {}
for o in static:
    mm = o.data.materials[0].name if len(o.data.materials) == 1 else 'multi'
    by.setdefault(mm, []).append(o)
for mm, obs in by.items(): join_group('Hull_' + mm, obs)
# lamp: one mesh, LampGlass kept separate material
join_group('MastheadLamp', lamp_objs)
# battens join into their sails
for nm in ('SailFull', 'SailSlack'):
    s_ = bpy.data.objects[nm]; ch_ = [o for o in bpy.context.scene.objects if o.parent == s_]
    for o in ch_: o.parent = None
    join_group(nm, [s_] + ch_)
sail_objs = [bpy.data.objects[n] for n in ('Boom', 'Gooseneck', 'SailFull', 'SailSlack', 'SailFurled', 'Mainsheet')]
ties = [o for o in bpy.context.scene.objects if o.name.startswith('SailTie')]
join_group('SailFurled', [bpy.data.objects['SailFurled']] + ties)
join_group('Boom', [bpy.data.objects['Boom'], bpy.data.objects['Gooseneck'], bpy.data.objects['Mainsheet']])
parent_to([bpy.data.objects[n] for n in ('Boom', 'SailFull', 'SailSlack', 'SailFurled')], sail_piv)
tl_objs = [bpy.data.objects['Rudder'], bpy.data.objects['TillerArm']] + [o for o in bpy.context.scene.objects if o.name.startswith('Pintle')]
join_group('TillerMesh', tl_objs); parent_to([bpy.data.objects['TillerMesh']], til)
finish('bt2_boat_new')
