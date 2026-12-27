# #21 "Never Stop Pushing": WORLD-part props (real scale, 1 u = 1 m; R6 adult ~2.3). Blender Z-up, FRONT = -Y (three +Z).
# Run: python3 src/models/t21_world.py [names...]   (no names = all). Every asset: real modelled pieces, textured, named nodes.
#   t21_mailbox_big   Mr. Gary's big blue drop box (2.55 tall): a hollow shell (walls 0.05) so his head + arm come out of the SLOT
#                     (1.02 x 0.62 opening, centre 1.86 up on the front face); `Flap` (pivot = the slot's top edge, swings in);
#                     legs, a domed top, chrome pull, an embossed MAIL plate. Origin = ground centre.
#   t21_pancake       Mr. Gary's house flattened: the roof slab lying flat (0.55 thick, shingles), splayed wall panels, a door +
#                     a window poking out sideways, toppled chimney bricks, a bent porch rail, an armchair corner, his broken pole
#                     (two halves + iron cap) across the slab. 13 x 11 m. Origin = lot centre on the ground, front (street) -Y.
#   t21_debris        loose pieces for the FX: `Brick0..11` (0.3 x 0.14 x 0.1), `Shingle0..9` (0.6 x 0.34 tiles), `BrokenCap`
#                     (a jagged brick course 1 x 1 footprint, 0.34 tall: scaled onto a cut chimney), `Splinter0..5` (wood),
#                     `Pebble0..5` (marble chips, the king's stone colour), `Hail0..2` (ice).
#   t21_flag_top      the flagpole's top: a gilt ball finial + truck + a pulley. Origin = the pole top (axis +Z).
#   t21_bellrope      the church bell rope WRAPPED round a pole (helix r 0.46, 5 turns over 2.2 m along +Z from the origin) + a
#                     3.4 m hanging tail ending in a tasselled grip + a small brass hand bell. Origin = on the pole axis.
#   t21_crate         the Mayor's soap-box crate (1.3 x 0.95 x 0.72 tall, slatted, stencilled boards). Origin = ground centre.
#   t21_megaphone     the Mayor's megaphone (red + white cone, handle, mouthpiece). Origin = the HANDLE grip, the bell along -Y.
#   t21_barber_pole   the barber's pole sign: wall bracket + glass cylinder over a striped core (`Core`, its UV v along the
#                     height: three scrolls the texture to spin it) + chrome caps + a ball. Origin = the wall plate centre, the
#                     pole stands 0.38 out in -Y.
#   t21_oven          the bakery's big BRICK OVEN annex (2.7 w x 2.4 d x 2.9 tall + flue to 5.4): a brick dome on a plinth with an
#                     arched mouth, `Fire` (emissive embers), loaves on the hearth, a peel leaning on it. Origin = ground centre,
#                     mouth -Y.
#   t21_bakery_flat   t17_bakery (assets) flattened SIDEWAYS by the stone elbow (sheared toward -X, squashed to 42 %), the
#                     awning torn, rubble + beams round it, loaves on the ground. Same origin / frame as t17_bakery.
#   t21_kitchen       the family kitchen dressing: `Stove` (enamel range, 4 burners, oven door, a pot), `Plate0..3`, `Cup0..1`,
#                     `Sill` (the deep windowsill board + apron + a potted herb), `Portrait` (the bearded ancestor pushing a pole,
#                     framed), `Spoon` (Mom's wooden spoon, origin = the grip). Each node origin = its own base centre.
#   t21_cake          the birthday cake: two tiers, pink frosting drips, 7 candles with `Flame` nodes, on a cake board.
#   t21_report_card   Daniel's report card (0.32 x 0.42 card, in-world text: REPORT CARD / Daniel / Reading A / Math B /
#                     PUSHING: C). Origin = the bottom edge centre (held by the teacher).
#   t21_glass_hole    the broken window pane round a pole: a jagged ring of glass shards (inner r 0.5, outer 0.95) + a few shards
#                     on the sill. Origin = the ring centre, the pane in the XZ plane (normal -Y).
#   t21_shard_ring    (no; see t21_glass_hole)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
import houses as HK
import math
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
from t21_props import wood_grain
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
AS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')

def exp(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(AS, name + '.glb'), export_format='GLB', export_apply=False, export_yup=True)
    print('exported', name)

def W_(name, seed, base=(0.56, 0.38, 0.22), n=256): return HK.tmat(name, wood_grain(n, seed, base), 0.82)
def rgbimg(a): return np.clip(np.asarray(a, np.float32), 0, 1).copy()
def brickM(name='Brick21', base=(0.62, 0.3, 0.22), seed=3): return HK.tmat(name, HK.brick_tex(base, seed), 0.85)
def pil_img(img): return np.flipud(np.asarray(img.convert('RGB')).astype(np.float32) / 255).copy()

def shell_box(name, x0, x1, y0, y1, z0, z1, t, M, hole=None):
    """a hollow box (5 walls + floor, open nowhere) of wall thickness t; hole = (side '-y', cx, cz, w, h) cut through that wall."""
    P = []
    P.append(bx((x1 - x0, y1 - y0, t), ((x0 + x1) / 2, (y0 + y1) / 2, z0 + t / 2), M))           # floor
    P.append(bx((t, y1 - y0, z1 - z0), (x0 + t / 2, (y0 + y1) / 2, (z0 + z1) / 2), M))           # left
    P.append(bx((t, y1 - y0, z1 - z0), (x1 - t / 2, (y0 + y1) / 2, (z0 + z1) / 2), M))           # right
    P.append(bx((x1 - x0, t, z1 - z0), ((x0 + x1) / 2, y1 - t / 2, (z0 + z1) / 2), M))           # back
    if hole:
        _, cx, cz, w, h = hole
        # the front wall in 4 pieces round the hole
        P.append(bx((x1 - x0, t, cz - h / 2 - z0), ((x0 + x1) / 2, y0 + t / 2, (z0 + cz - h / 2) / 2), M))
        P.append(bx((x1 - x0, t, z1 - (cz + h / 2)), ((x0 + x1) / 2, y0 + t / 2, (z1 + cz + h / 2) / 2), M))
        P.append(bx((cx - w / 2 - x0, t, h), ((x0 + cx - w / 2) / 2, y0 + t / 2, cz), M))
        P.append(bx((x1 - (cx + w / 2), t, h), ((x1 + cx + w / 2) / 2, y0 + t / 2, cz), M))
    else: P.append(bx((x1 - x0, t, z1 - z0), ((x0 + x1) / 2, y0 + t / 2, (z0 + z1) / 2), M))
    return join(P, name)

# ================================================================================================ the big blue mailbox
def mailbox():
    reset()
    B = pmat('MailBlue', (0.13, 0.3, 0.72), 0.42, 0.15); Dk = pmat('MailInside', (0.05, 0.06, 0.09), 0.9)
    Cr = pmat('MailChrome', (0.8, 0.82, 0.86), 0.25, 0.9); Wt = pmat('MailWhite', (0.94, 0.95, 0.97), 0.5)
    img = Image.new('RGB', (256, 96), (34, 76, 184)); d = ImageDraw.Draw(img); f = ImageFont.truetype(FONTB, 64)
    bb = d.textbbox((0, 0), 'MAIL', font=f); d.text(((256 - bb[2]) / 2, (96 - bb[3]) / 2 - 6), 'MAIL', font=f, fill=(236, 240, 248))
    PL = HK.tmat('MailPlate', pil_img(img), 0.5)
    W, D, Z0, Z1, t = 1.5, 1.25, 0.42, 2.12, 0.05
    sh = shell_box('Box', -W / 2, W / 2, -D / 2, D / 2, Z0, Z1, t, B, hole=('-y', 0, 1.82, 1.02, 0.62))
    # the dome top: a half cylinder along Y (open-free solid: it closes the shell)
    dome = cyl('dome', W / 2, D, (0, 0, Z1), B, 40, (math.pi / 2, 0, 0)); apply(dome)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for v in dome.data.vertices: v.select = v.co.z < Z1 - 1e-4
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
    # close the half-cylinder's flat bottom (the shell has no lid under it): a lid plate
    lid = bx((W, D, t), (0, 0, Z1 - t / 2), B)
    # interior darkness: a dark liner inside the slot area (back + floor of the opening) so the hole reads deep
    liner = bx((W - 2 * t - 0.02, 0.02, Z1 - Z0 - 0.1), (0, D / 2 - t - 0.02, (Z0 + Z1) / 2), Dk)
    liner2 = bx((W - 2 * t - 0.02, D - 2 * t - 0.04, 0.02), (0, 0, 1.45), Dk)
    sl = [bx((1.12, 0.06, 0.05), (0, -D / 2 - 0.02, 1.82 + 0.33), Cr, 0.01), bx((1.12, 0.06, 0.05), (0, -D / 2 - 0.02, 1.82 - 0.33), Cr, 0.01)]
    legs = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            legs.append(bx((0.12, 0.12, Z0), (sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), Z0 / 2), B, 0.01))
            legs.append(bx((0.22, 0.22, 0.03), (sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), 0.015), B, 0.005))
    plate = bx((0.7, 0.012, 0.26), (0, -D / 2 - 0.008, 1.05), PL)
    pull = bx((0.36, 0.06, 0.06), (0, -D / 2 - 0.06, 1.42), Cr, 0.02)
    band = bx((W + 0.02, D + 0.02, 0.06), (0, 0, Z1 - 0.03), B, 0.01)
    door = bx((W - 0.2, 0.015, 0.55), (0, -D / 2 - 0.006, 0.76), B, 0.005)
    join([sh, dome, lid, liner, liner2, plate, pull, band, door] + sl + legs, 'Mailbox')
    fl = bx((1.0, 0.04, 0.6), (0, -D / 2 - 0.035, 1.82), B, 0.008)
    hd = bx((0.3, 0.04, 0.05), (0, -D / 2 - 0.07, 1.82 - 0.22), Cr, 0.015)
    F = join([fl, hd], 'Flap'); set_origin(F, (0, -D / 2 - 0.035, 1.82 + 0.31))
    exp('t21_mailbox_big')

# ================================================================================================ debris
def debris():
    reset()
    Br = brickM('DebBrick', (0.6, 0.29, 0.21), 7); Sh = HK.tmat('DebShingle', HK.shingle_tex((0.52, 0.2, 0.18), 5, 128, 2), 0.8)
    Wd = W_('DebWood', 21, (0.6, 0.42, 0.26), 128)
    Mb = HK.tmat('DebMarble', rgbimg(np.ones((64, 64, 3)) * np.array([0.86, 0.85, 0.83]) * (1 + 0.04 * HK.pn(64, 64, 4, 4, 9))[..., None]), 0.35)
    Ice = amat('DebIce', (0.9, 0.95, 1.0), 0.85, 0.12)
    r = np.random.default_rng(21)
    for k in range(12):
        b = bx((0.3, 0.14, 0.1), (0, 0, 0), Br, 0.012); b.name = 'Brick%d' % k
        for v in b.data.vertices: v.co += Vector(r.uniform(-0.008, 0.008, 3))
        b.location = (k * 0.5, 0, 0)
    for k in range(10):
        s = bx((0.6, 0.34, 0.03), (0, 0, 0), Sh, 0.005); s.name = 'Shingle%d' % k
        for v in s.data.vertices:
            if v.co.x > 0.2 and v.co.y > 0.1 and k % 3 == 0: v.co.x -= 0.15
        s.location = (k * 0.8, 2, 0)
    # the broken cap: a ragged course of half bricks on a 1 x 1 footprint (scaled to the chimney section in three)
    parts = []
    for i in range(4):
        for j in range(4):
            if (i in (1, 2)) and (j in (1, 2)): continue
            h = 0.08 + 0.26 * r.uniform() ** 1.5
            parts.append(bx((0.25, 0.25, h), (-0.375 + i * 0.25, -0.375 + j * 0.25, h / 2), Br, 0.01))
    parts.append(bx((1.0, 1.0, 0.05), (0, 0, 0.025), Br, 0.0))
    o = join(parts, 'BrokenCap'); o.location = (0, 5, 0)
    for k in range(6):
        L = 0.5 + 0.5 * r.uniform()
        s = bx((0.06, 0.05, L), (0, 0, L / 2), Wd, 0.0)
        for v in s.data.vertices:
            if v.co.z > L * 0.8: v.co.x *= 0.2; v.co.y *= 0.2
        s.name = 'Splinter%d' % k; s.location = (k * 0.4, 7, 0)
    for k in range(6):
        p = ico(0.5, (0, 0, 0), Mb, 1); p.name = 'Pebble%d' % k
        for v in p.data.vertices: v.co = Vector((v.co.x * r.uniform(0.7, 1.2), v.co.y * r.uniform(0.7, 1.2), v.co.z * r.uniform(0.6, 1.0)))
        p.location = (k * 1.4, 9, 0)
    for k in range(3):
        p = ico(0.5, (0, 0, 0), Ice, 2); p.name = 'Hail%d' % k
        for v in p.data.vertices: v.co *= r.uniform(0.85, 1.1)
        p.location = (k * 1.4, 11, 0)
    exp('t21_debris')

# ================================================================================================ Mr. Gary's pancake
def pancake():
    reset()
    Sh = HK.tmat('PanRoof', HK.shingle_tex((0.42, 0.3, 0.42), 11, 256, 6), 0.8)
    Sd = HK.tmat('PanSiding', HK.siding_tex((0.95, 0.86, 0.62), 12, 256, 8), 0.8)
    Tr = pmat('PanTrim', (0.96, 0.95, 0.92), 0.6); Dr = pmat('PanDoor', (0.25, 0.45, 0.6), 0.5)
    Gl = amat('PanGlass', (0.55, 0.7, 0.82), 0.7, 0.1); Br = brickM('PanBrick', (0.6, 0.3, 0.22), 13)
    Wd = W_('PanPole', 31); Ir = pmat('PanIron', (0.2, 0.2, 0.22), 0.45, 0.8); Ch = pmat('PanChair', (0.62, 0.22, 0.2), 0.8)
    Dk = pmat('PanDark', (0.16, 0.14, 0.13), 0.9); Br2 = pmat('PanBrass', (0.8, 0.62, 0.25), 0.35, 0.8)
    P = []
    # the roof slab: two roof planes pressed flat, overlapping a little at the old ridge (a crease), 0.55 thick, rough edges
    for sy in (-1, 1):
        s = tb((13.2, 5.6, 0.28), (0, sy * 2.7, 0.42 + (0.04 if sy > 0 else 0)), Sh, 0.5, 0.02)
        for v in s.data.vertices:
            v.co.z += 0.06 * math.sin(v.co.x * 1.3 + sy) + (0.05 if abs(v.co.y) < 0.4 else 0)
        rot(s, math.radians(sy * 2.0), math.radians(1.2 * sy), 0, (0, 0, 0.4)); P.append(s)
    P.append(tb((13.4, 0.35, 0.22), (0, 0.05, 0.62), Sh, 0.5, 0.02))      # the ridge cap
    # the squashed walls: splayed panels sticking out from under the slab on all four sides
    for (x, y, w, rz, out) in ((-4.2, -5.9, 3.8, 0, 1.3), (1.6, -5.95, 4.6, 0.05, 1.1), (5.0, 5.9, 4.2, math.pi, 1.4), (-2.5, 6.0, 5.0, math.pi + 0.04, 1.0),
                               (-6.95, 1.5, 3.6, -math.pi / 2, 1.2), (7.0, -2.0, 3.4, math.pi / 2, 1.0)):
        pnl = tb((w, out, 0.14), (0, -out / 2, 0.1), Sd, 0.6, 0.01)
        rot(pnl, math.radians(-4), 0, 0, (0, 0, 0)); put(pnl, Vector((x, y, 0.02)), rz); P.append(pnl)
        P.append(put(bx((w + 0.1, 0.12, 0.16), (0, -out, 0.1), Tr, 0.01), Vector((x, y, 0.0)), rz))
    # the door poking out sideways (left of the front)
    dr = join([bx((1.0, 2.1, 0.07), (0, -1.05, 0.12), Dr, 0.01), bx((0.08, 0.08, 0.06), (0.36, -1.0, 0.18), Br2, 0.01)] +
              [bx((0.12, 2.2, 0.12), (sx * 0.56, -1.1, 0.1), Tr, 0.01) for sx in (-1, 1)], 'door')
    rot(dr, math.radians(-6), 0, math.radians(14), (0, 0, 0)); put(dr, Vector((-1.3, -5.5, 0.05)), 0); P.append(dr)
    # a window frame sticking out the east side, glass cracked into two panes
    wn = join([bx((1.3, 0.1, 0.1), (0, 0, 0), Tr), bx((1.3, 0.1, 0.1), (0, 0, 1.2), Tr), bx((0.1, 0.1, 1.3), (-0.6, 0, 0.6), Tr), bx((0.1, 0.1, 1.3), (0.6, 0, 0.6), Tr),
               bx((0.55, 0.02, 1.1), (-0.29, 0, 0.6), Gl), bx((0.5, 0.02, 0.9), (0.3, 0, 0.5), Gl), bx((0.06, 0.1, 1.2), (0.0, 0, 0.6), Tr)], 'win')
    rot(wn, math.radians(78), 0, 0, (0, 0, 0)); put(wn, Vector((7.2, 2.4, 0.08)), math.pi / 2 + 0.2); P.append(wn)
    # the chimney toppled: a short broken stack lying on the slab + loose bricks
    ch = tb((0.95, 0.75, 2.6), (0, 0, 0.47), Br, 1.6, 0.02); rot(ch, math.radians(90), 0, math.radians(30), (0, 0, 0)); put(ch, Vector((3.0, 1.6, 0.9)), 0); P.append(ch)
    rng = np.random.default_rng(3)
    for k in range(14):
        b = bx((0.3, 0.14, 0.1), (0, 0, 0.05), Br, 0.01); rot(b, 0, 0, rng.uniform(0, 3.1)); put(b, Vector((4.4 + rng.uniform(-1, 1.4), 1.2 + rng.uniform(-1.4, 1.6), 0.72 + 0.1 * (k % 2))), 0); P.append(b)
    # a squashed armchair corner + a lamp shade peeking out at the front right
    P.append(put(join([bx((1.0, 0.9, 0.3), (0, -0.45, 0.15), Ch, 0.06), bx((1.0, 0.2, 0.42), (0, -0.85, 0.21), Ch, 0.06)], 'chair'), Vector((4.6, -5.5, 0.02)), -0.3))
    P.append(put(cone(0.38, 0.22, 0.32, (0, 0, 0.16), pmat('PanShade', (0.95, 0.85, 0.55), 0.7), 16, 0), Vector((-5.6, -6.3, 0.0)), 0))
    # the porch rail bent flat in front
    for k in range(7): P.append(bx((0.08, 0.08, 0.7), (-3.4 + k * 0.45, -7.4, 0.1), Tr, 0.01))
    P.append(bx((3.2, 0.1, 0.08), (-2.05, -7.4, 0.12), Tr, 0.01))
    for p in P[-8:]: rot(p, math.radians(80), 0, 0, (0, -7.4, 0.06))
    P.append(tb((12.6, 10.8, 0.2), (0, 0, 0.1), Dk, 1.0))   # the dark crushed floor zone under it all (no sky gaps under the slab)
    join(P, 'Pancake')
    # his broken pole: two halves lying across the slab (jagged ends), the cap still on the upper half
    def pole_half(L, name, jag_top=True):
        o = cyl(name, 0.4, L, (0, 0, L / 2), Wd, 20)
        for v in o.data.vertices:
            if v.co.z > L / 2 - 0.01 and jag_top:
                a = math.atan2(v.co.y, v.co.x); v.co.z += 0.35 * abs(math.sin(a * 3.0)) + 0.2 * abs(math.sin(a * 7.0))
        uvp(o, 0.3); return o
    a = pole_half(9.0, 'PoleA'); rot(a, math.radians(92), 0, math.radians(-25), (0, 0, 0)); put(a, Vector((-4.0, -2.0, 1.05)), 0)
    b = pole_half(7.5, 'PoleB'); cp = cyl('cap', 0.47, 1.4, (0, 0, -0.7), Ir, 24)
    b = join([b, cp], 'PoleB'); rot(b, math.radians(88), 0, math.radians(150), (0, 0, 0)); put(b, Vector((-4.2, 0.6, 1.0)), 0)
    exp('t21_pancake')

# ================================================================================================ flag top + bell rope
def flagtop():
    reset()
    Gd = pmat('FlagGilt', (0.9, 0.7, 0.28), 0.3, 1.0); Wh = pmat('FlagWhite', (0.94, 0.94, 0.92), 0.5)
    P = [sph(0.28, (0, 0, 0.58), Gd, seg=24, ring=14), cyl('neck', 0.07, 0.25, (0, 0, 0.27), Gd, 12), cyl('truck', 0.3, 0.16, (0, 0, 0.1), Wh, 24),
         cyl('pul', 0.08, 0.05, (0.31, 0, 0.1), Gd, 12, (math.pi / 2, 0, 0))]
    join(P, 'FlagTop'); exp('t21_flag_top')

def bellrope():
    reset()
    Rp = HK.tmat('BellRope', rgbimg(np.ones((32, 32, 3)) * np.array([0.82, 0.72, 0.52]) * (1 + 0.12 * np.sin(np.arange(32) / 1.2)[None, :, None])), 0.95)
    Rd = pmat('BellSally', (0.72, 0.12, 0.12), 0.8); Bz = pmat('BellBrass', (0.82, 0.6, 0.25), 0.3, 1.0); Wd = pmat('BellWood', (0.35, 0.22, 0.12), 0.6)
    # the helix: a curve with a round bevel
    cu = bpy.data.curves.new('helix', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); N = 160
    pts = [(0.49 * math.cos(6.2832 * 5 * k / N), 0.49 * math.sin(6.2832 * 5 * k / N), 2.2 * k / N) for k in range(N + 1)]
    # the tail: from the last turn down (it hangs: three keeps the knot on the pole; the tail is modelled straight down along -Z world
    # at rest pose of a ~36 deg pole it reads as hanging slack; it is a separate node so three can keep it vertical)
    sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts): p.co = (*c, 1)
    cu.bevel_depth = 0.045; cu.bevel_resolution = 3
    ob = bpy.data.objects.new('Wrap', cu); bpy.context.collection.objects.link(ob); ob.data.materials.append(Rp)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.convert(target='MESH'); w = bpy.context.object; w.name = 'Wrap'
    # the tail (separate node, origin = where it leaves the wrap, hangs along -Z)
    tail = [cyl('t', 0.045, 3.2, (0, 0, -1.6), Rp, 10), cyl('sally', 0.09, 0.7, (0, 0, -2.0), Rd, 16), cyl('tas', 0.06, 0.25, (0, 0, -3.3), Rd, 10),
            cyl('hd', 0.035, 0.3, (0, 0, -3.5), Wd, 8), cone(0.2, 0.08, 0.3, (0, 0, -3.78), Bz, 24, 0), sph(0.05, (0, 0, -3.95), Bz, seg=10, ring=6)]
    T_ = join(tail, 'Tail'); T_.location = (0.49, 0, 2.2)
    exp('t21_bellrope')

# ================================================================================================ crate + megaphone
def crate():
    reset()
    Wd = W_('CrateWood21', 41, (0.68, 0.5, 0.3)); Wd2 = W_('CrateWood21b', 42, (0.55, 0.38, 0.22))
    img = Image.new('RGB', (512, 128), (172, 128, 78)); d = ImageDraw.Draw(img); f = ImageFont.truetype(FONTB, 74)
    bb = d.textbbox((0, 0), 'TOWN', font=f); d.text(((512 - bb[2]) / 2, (128 - bb[3]) / 2 - 8), 'TOWN', font=f, fill=(70, 42, 26))
    St = HK.tmat('CrateStencil', pil_img(img), 0.85)
    W, D, H = 1.3, 0.95, 0.72
    P = [tb((W, D, 0.05), (0, 0, H - 0.025), Wd, 0.6, 0.008)]
    for k in range(3):                                                   # slats round the sides
        z = 0.08 + k * 0.24
        P += [tb((W, 0.04, 0.17), (0, -D / 2 + 0.02, z + 0.08), Wd if k != 1 else Wd2, 0.6, 0.006), tb((W, 0.04, 0.17), (0, D / 2 - 0.02, z + 0.08), Wd, 0.6, 0.006),
              tb((0.04, D, 0.17), (-W / 2 + 0.02, 0, z + 0.08), Wd2, 0.6, 0.006), tb((0.04, D, 0.17), (W / 2 - 0.02, 0, z + 0.08), Wd, 0.6, 0.006)]
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(tb((0.09, 0.09, H - 0.05), (sx * (W / 2 - 0.045), sy * (D / 2 - 0.045), (H - 0.05) / 2), Wd2, 0.6, 0.006))
    P.append(bx((0.8, 0.005, 0.15), (0, -D / 2 - 0.003, 0.4), St))
    for k in range(5): P.append(tb((0.22, D - 0.08, 0.01), (-0.5 + k * 0.25, 0, H + 0.003), Wd2, 0.6))
    join(P, 'Crate'); exp('t21_crate')

def megaphone():
    reset()
    Rd = pmat('MegaRed', (0.82, 0.12, 0.1), 0.45); Wh = pmat('MegaWhite', (0.95, 0.95, 0.93), 0.5); Bk = pmat('MegaBlack', (0.08, 0.08, 0.09), 0.6)
    bell = cone(0.07, 0.26, 0.55, (0, 0, 0), Rd, 32, 0); rot(bell, math.radians(90), 0, 0); bell.location = (0, -0.34, 0.08); apply(bell)
    rim = cyl('rim', 0.27, 0.04, (0, -0.62, 0.08), Wh, 32, (math.pi / 2, 0, 0))
    mouth = cyl('mouth', 0.06, 0.12, (0, -0.03, 0.08), Bk, 16, (math.pi / 2, 0, 0))
    band = cyl('band', 0.16, 0.06, (0, -0.42, 0.08), Wh, 32, (math.pi / 2, 0, 0))
    grip = bx((0.05, 0.06, 0.16), (0, 0, 0), Bk, 0.015); trig = bx((0.03, 0.04, 0.05), (0, -0.04, 0.05), Rd, 0.01)
    join([bell, rim, mouth, band, grip, trig], 'Megaphone'); exp('t21_megaphone')

# ================================================================================================ barber pole
def barber():
    reset()
    n = 256; yy, xx = np.mgrid[0:n, 0:n] / n
    s = ((xx * 2 + yy * 3) % 1.0)                     # 3 helix turns over the height, 2 stripes round
    col = np.where((s < 0.33)[..., None], np.array([0.85, 0.12, 0.12]), np.where((s < 0.5)[..., None], np.array([0.97, 0.97, 0.97]), np.where((s < 0.83)[..., None], np.array([0.15, 0.25, 0.7]), np.array([0.97, 0.97, 0.97]))))
    Co = HK.tmat('BarberStripes', rgbimg(col), 0.4); Gl = amat('BarberGlass', (0.9, 0.95, 1.0), 0.22, 0.05)
    Cr = pmat('BarberChrome', (0.82, 0.84, 0.88), 0.22, 1.0)
    core = cyl('Core', 0.13, 1.1, (0, -0.38, 1.0), Co, 32); apply(core)
    # UV: u round, v along z (cylinder default is fine, but set v = height explicitly)
    me = core.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops:
            c = l.vert.co; l[uvl].uv = ((math.atan2(c.y + 0.38, c.x) / 6.2832) % 1.0, (c.z - 0.45) / 1.1)
    bm.to_mesh(me); bm.free()
    P = [cyl('glass', 0.16, 1.1, (0, -0.38, 1.0), Gl, 32), cyl('capT', 0.2, 0.12, (0, -0.38, 1.61), Cr, 32), cyl('capB', 0.2, 0.12, (0, -0.38, 0.39), Cr, 32),
         sph(0.12, (0, -0.38, 1.76), Cr, seg=20, ring=12), cone(0.06, 0.16, 0.12, (0, -0.38, 0.27), Cr, 24, 0),
         bx((0.3, 0.04, 1.5), (0, -0.02, 1.0), Cr, 0.01), bx((0.06, 0.36, 0.06), (0, -0.2, 1.5), Cr, 0.01), bx((0.06, 0.36, 0.06), (0, -0.2, 0.5), Cr, 0.01)]
    join(P, 'Frame'); exp('t21_barber_pole')

# ================================================================================================ the brick oven annex
def oven():
    reset()
    Br = brickM('OvenBrick', (0.66, 0.32, 0.22), 17); Br2 = brickM('OvenBrickDark', (0.45, 0.22, 0.16), 18)
    St = HK.tmat('OvenStone', HK.stone_tex((0.7, 0.66, 0.6), 4), 0.9); Fi = emat('OvenFire', (1.0, 0.45, 0.12), 6.0)
    Sooty = pmat('OvenSoot', (0.08, 0.07, 0.07), 0.95); Lf = pmat('OvenLoaf', (0.78, 0.5, 0.24), 0.7); Wd = W_('OvenPeel', 51)
    P = [tb((2.7, 2.4, 1.0), (0, 0, 0.5), St, 0.8, 0.02)]                       # the plinth
    dome = sph(1.25, (0, 0.1, 1.0), Br, (1.0, 0.95, 1.2), seg=32, ring=16)
    for v in dome.data.vertices:
        if v.co.z < 1.0: v.co.z = 1.0
    uvp(dome, 2.2); P.append(dome)
    # the arched mouth: a brick arch frame on the front + a sooty recess
    arch = []
    for k in range(9):
        a = math.pi * k / 8; arch.append(bx((0.2, 0.3, 0.14), (0.55 * math.cos(a), -1.08, 1.0 + 0.55 * math.sin(a) * 0.9 + 0.05), Br2, 0.01))
        rot(arch[-1], 0, -(a - math.pi / 2), 0, (0.55 * math.cos(a), -1.08, 1.0 + 0.55 * math.sin(a) * 0.9 + 0.05))
    P += arch
    P.append(bx((0.9, 0.06, 0.5), (0, -1.02, 1.25), Sooty)); P.append(cyl('mouthTop', 0.45, 0.06, (0, -1.02, 1.5), Sooty, 24, (math.pi / 2, 0, 0)))
    P.append(tb((1.3, 0.35, 0.1), (0, -1.25, 1.03), St, 1.0, 0.01))           # the hearth ledge
    P += [tb((0.55, 0.55, 2.6), (0, 0.55, 3.2), Br, 1.6, 0.02), tb((0.68, 0.68, 0.14), (0, 0.55, 4.55), Br2, 1.6, 0.01)]
    for k, (x, y) in enumerate(((-0.4, -1.2), (-0.1, -1.28), (0.25, -1.2))):
        l = sph(0.15, (x, y, 1.15), Lf, (1.4, 0.8, 0.6), seg=16, ring=10); P.append(l)
    join(P, 'Oven')
    f = join([sph(0.22, (sx, -0.9, 1.08), Fi, (1.3, 1, 0.6), seg=12, ring=8) for sx in (-0.2, 0.15)], 'Fire')
    pe = join([bx((0.05, 0.05, 1.8), (0, 0, 0.9), Wd, 0.01), bx((0.36, 0.03, 0.4), (0, 0, 1.9), Wd, 0.01)], 'Peel')
    rot(pe, math.radians(-14), 0, 0, (0, 0, 0)); put(pe, Vector((1.0, -1.32, 0)), 0)
    exp('t21_oven')

# ================================================================================================ the bakery, flattened sideways
def bakery_flat():
    reset()
    bpy.ops.import_scene.gltf(filepath=os.path.join(AS, 't17_bakery.glb'))
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in obs:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # the frame of t17_bakery: three y-up imported back to blender z-up. Height ~ zmax; squash to 42 %, shear toward -X (the king is +X),
    # a bend: the upper storey crumpled more than the ground floor, plus noise
    zmax = max(max((v.co.z for v in o.data.vertices), default=0) for o in obs)
    r = np.random.default_rng(5)
    for o in obs:
        for v in o.data.vertices:
            z = v.co.z; u = z / zmax
            nz = z * (0.62 - 0.26 * u)                                  # squash (the top more)
            v.co.x += -0.85 * nz * (0.3 + 0.7 * u) - 0.2 * math.sin(v.co.y * 0.7) * u
            v.co.z = nz + 0.08 * math.sin(v.co.x * 1.7 + v.co.y) * u
            v.co.y += 0.06 * math.sin(v.co.x * 2.1) * u
    # rubble + broken beams at the foot of the walls, loaves on the ground in front of the door
    Br = brickM('FlatRubble', (0.6, 0.32, 0.24), 23); Wd = W_('FlatBeam', 24, (0.55, 0.38, 0.22)); Lf = pmat('FlatLoaf', (0.8, 0.52, 0.24), 0.7)
    P = []
    for k in range(26):
        b = bx((0.3, 0.14, 0.1), (0, 0, 0.05), Br, 0.01); rot(b, r.uniform(-0.4, 0.4), 0, r.uniform(0, 3.1))
        put(b, Vector((r.uniform(-6.5, 3.5), -r.uniform(3.6, 5.8) if k % 2 else r.uniform(3.6, 5.2), 0.0)), 0); P.append(b)
    for k in range(5):
        bm_ = tb((0.2, 0.2, 3.2), (0, 0, 1.6), Wd, 0.5, 0.01); rot(bm_, math.radians(70 + 8 * k), 0, r.uniform(0, 3.1)); put(bm_, Vector((r.uniform(-6, 2), r.uniform(-5.5, -3.6), 0.15)), 0); P.append(bm_)
    for k in range(7):
        P.append(sph(0.17, (r.uniform(-3.5, 1.5), -r.uniform(4.6, 7.0), 0.1), Lf, (1.4, 0.8, 0.6), seg=14, ring=8))
    join(P, 'Rubble')
    exp('t21_bakery_flat')

# ================================================================================================ kitchen dressing
def portrait_img():
    W, H = 384, 512; img = Image.new('RGB', (W, H), (92, 70, 48)); d = ImageDraw.Draw(img)
    for y in range(H): d.line([(0, y), (W, y)], fill=(int(112 - 30 * y / H), int(88 - 24 * y / H), int(60 - 18 * y / H)))
    d.rectangle([0, 380, W, H], fill=(70, 86, 52))                                     # grass
    d.polygon([(250, 40), (290, 40), (120, 420), (80, 420)], fill=(140, 96, 52))       # the pole, rising up-right... to a grey king edge
    d.rectangle([300, 0, W, 300], fill=(196, 192, 184)); d.line([(300, 0), (300, 300)], fill=(150, 146, 140), width=4)
    # the ancestor: blocky R6, leaning into the pole, top hat, big beard
    d.rectangle([150, 250, 215, 350], fill=(52, 60, 96))                                # torso coat
    d.rectangle([155, 350, 180, 425], fill=(40, 36, 34)); d.rectangle([188, 345, 213, 420], fill=(40, 36, 34))   # legs
    d.rectangle([160, 190, 215, 245], fill=(232, 196, 160))                             # head
    d.polygon([(158, 225), (218, 225), (205, 290), (172, 290)], fill=(120, 76, 44))     # beard
    d.rectangle([166, 140, 210, 192], fill=(28, 26, 26)); d.rectangle([152, 186, 224, 196], fill=(28, 26, 26))   # top hat
    d.rectangle([196, 262, 262, 280], fill=(52, 60, 96)); d.rectangle([196, 290, 252, 306], fill=(52, 60, 96))   # arms to the pole
    d.ellipse([176, 206, 184, 214], fill=(30, 24, 20)); d.ellipse([196, 206, 204, 214], fill=(30, 24, 20))
    for k in range(400):                                                                # varnish crackle / oil texture
        x, y = (k * 97) % W, (k * 53) % H; d.point((x, y), fill=(60, 44, 30))
    return pil_img(img)

def kitchen():
    reset()
    En = pmat('StoveEnamel', (0.93, 0.92, 0.88), 0.32); Bk = pmat('StoveBlack', (0.07, 0.07, 0.08), 0.5, 0.4); Cr = pmat('StoveChrome', (0.8, 0.82, 0.85), 0.25, 1.0)
    Gl = amat('StoveGlass', (0.12, 0.1, 0.1), 0.85, 0.1); Pt = pmat('PotRed', (0.75, 0.2, 0.15), 0.4)
    # --- the stove (0.8 w x 0.66 d x 0.92 + backsplash 1.15), front -Y
    S = [tb((0.8, 0.66, 0.88), (0, 0, 0.44), En, 1.0, 0.02), bx((0.8, 0.66, 0.04), (0, 0, 0.9), Bk, 0.01), bx((0.8, 0.08, 0.3), (0, 0.29, 1.07), En, 0.02),
         bx((0.66, 0.02, 0.42), (0, -0.335, 0.44), Gl, 0.01), bx((0.6, 0.05, 0.04), (0, -0.37, 0.72), Cr, 0.015), bx((0.7, 0.02, 0.12), (0, -0.335, 0.82), Bk, 0.01)]
    for k in range(4): S.append(cyl('kn', 0.03, 0.04, (-0.24 + k * 0.16, -0.35, 0.82), Cr, 12, (math.pi / 2, 0, 0)))
    for sx in (-0.19, 0.19):
        for sy in (-0.15, 0.15):
            S.append(cyl('bur', 0.11, 0.025, (sx, sy, 0.93), Bk, 20)); S.append(cyl('bur2', 0.05, 0.03, (sx, sy, 0.935), Cr, 16))
    S.append(cyl('pot', 0.15, 0.18, (0.19, -0.15, 1.03), Pt, 24)); S.append(bx((0.18, 0.03, 0.02), (0.41, -0.15, 1.1), Bk, 0.008))
    join(S, 'Stove')
    # --- plates + cups
    Pl = pmat('Plate21', (0.97, 0.96, 0.93), 0.3)
    for k in range(4):
        p = lathe('Plate%d' % k, [(0.0, 0.0), (0.08, 0.0), (0.095, 0.008), (0.13, 0.016), (0.135, 0.02), (0.12, 0.018), (0.08, 0.008), (0.0, 0.008)], Pl, 32)
        p.location = (k * 0.4, 1.0, 0)
    for k, c in enumerate(((0.3, 0.52, 0.78), (0.92, 0.72, 0.2))):
        Cm = pmat('Cup21_%d' % k, c, 0.35)
        cu = lathe('cup', [(0.0, 0.0), (0.045, 0.0), (0.05, 0.01), (0.05, 0.1), (0.044, 0.1), (0.044, 0.012), (0.0, 0.012)], Cm, 24)
        h = bpy.data.objects.new('h', None)
        hd = cyl('hd', 0.03, 0.012, (0.065, 0, 0.055), Cm, 12, (math.pi / 2, 0, 0))
        o = join([cu, hd], 'Cup%d' % k); o.location = (k * 0.3, 1.6, 0)
    # --- the windowsill: a deep painted board + apron + a terracotta pot with herbs (origin = the sill top front centre... base centre)
    Sl = pmat('SillPaint', (0.96, 0.95, 0.9), 0.5); Tc = pmat('SillPot', (0.72, 0.38, 0.24), 0.8); Lv = pmat('SillHerb', (0.3, 0.55, 0.24), 0.8)
    s = [bx((1.4, 0.32, 0.05), (0, 0, -0.025), Sl, 0.01), bx((1.3, 0.03, 0.12), (0, -0.14, -0.1), Sl, 0.008),
         cone(0.07, 0.09, 0.14, (0.52, 0.02, 0.07), Tc, 16, 0)]
    for k in range(9): s.append(sph(0.045, (0.52 + 0.05 * math.cos(k * 0.7), 0.02 + 0.05 * math.sin(k * 0.7), 0.17 + 0.02 * (k % 3)), Lv, seg=8, ring=6))
    o = join(s, 'Sill'); o.location = (0, 2.5, 0)
    # --- the portrait (0.62 x 0.8, gilt frame); origin = the bottom centre of the frame back
    Gf = pmat('PortraitGilt', (0.78, 0.58, 0.26), 0.35, 0.9); Pc = HK.tmat('PortraitPaint', portrait_img(), 0.6)
    pr = [bx((0.5, 0.01, 0.66), (0, -0.03, 0.4), Pc)]
    for (w, h, x, z) in ((0.62, 0.07, 0, 0.035), (0.62, 0.07, 0, 0.765), (0.07, 0.8, -0.275, 0.4), (0.07, 0.8, 0.275, 0.4)): pr.append(bx((w, 0.06, h), (x, -0.02, z), Gf, 0.012))
    o = join(pr, 'Portrait'); o.location = (0, 3.2, 0)
    # --- Mom's wooden spoon (origin = the grip, the bowl along +Z)
    Ws = W_('SpoonWood', 61, (0.7, 0.52, 0.32), 64)
    sp = join([cyl('h', 0.014, 0.34, (0, 0, 0.1), Ws, 10), sph(0.045, (0, 0, 0.3), Ws, (1, 0.45, 1.35), seg=14, ring=8)], 'Spoon'); sp.location = (0, 3.8, 0)
    exp('t21_kitchen')

def cake():
    reset()
    Sp = pmat('CakeSponge21', (0.96, 0.86, 0.66), 0.7); Pk = pmat('CakeFrost21', (0.98, 0.66, 0.78), 0.35); Wh = pmat('CakeCream21', (0.99, 0.97, 0.94), 0.4)
    Bd = pmat('CakeBoard21', (0.85, 0.85, 0.88), 0.3, 0.6); Cd = pmat('CandleWax21', (0.45, 0.7, 0.95), 0.5); Fl = emat('CandleFlame21', (1.0, 0.72, 0.25), 8.0)
    Bry = pmat('CakeBerry21', (0.8, 0.1, 0.18), 0.3)
    P = [cyl('board', 0.24, 0.015, (0, 0, 0.0075), Bd, 40), cyl('t1', 0.19, 0.11, (0, 0, 0.07), Pk, 40), cyl('t2', 0.13, 0.09, (0, 0, 0.17), Pk, 40)]
    for k in range(18):
        a = 2 * math.pi * k / 18; h = 0.025 + 0.02 * ((k * 7) % 3)
        P.append(sph(0.018, (0.19 * math.cos(a), 0.19 * math.sin(a), 0.125 - h), Wh, (1, 1, 2.0), seg=8, ring=6))
        P.append(sph(0.014, (0.19 * math.cos(a), 0.19 * math.sin(a), 0.125), Wh, seg=8, ring=6))
    for k in range(10):
        a = 2 * math.pi * k / 10; P.append(sph(0.016, (0.13 * math.cos(a), 0.13 * math.sin(a), 0.215), Wh, seg=8, ring=6))
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.3; P.append(sph(0.018, (0.155 * math.cos(a), 0.155 * math.sin(a), 0.13), Bry, seg=8, ring=6))
    join(P, 'Cake')
    fl = []
    for k in range(7):
        a = 2 * math.pi * k / 7; x, y = (0.08 * math.cos(a), 0.08 * math.sin(a)) if k else (0, 0)
        cyl('c%d' % k, 0.008, 0.07, (x, y, 0.25), Cd, 8)
        fl.append(sph(0.011, (x, y, 0.298), Fl, (1, 1, 1.9), seg=8, ring=6))
    c = [o for o in bpy.context.scene.objects if o.name.startswith('c') and o.type == 'MESH' and o.name != 'Cake']
    join(c, 'Candles'); join(fl, 'Flame')
    exp('t21_cake')

def report():
    reset()
    W, H = 384, 512; img = Image.new('RGB', (W, H), (250, 246, 232)); d = ImageDraw.Draw(img)
    d.rectangle([10, 10, W - 11, H - 11], outline=(40, 70, 140), width=6)
    f1 = ImageFont.truetype(FONTB, 40); f2 = ImageFont.truetype(FONTB, 34); f3 = ImageFont.truetype(FONTB, 50)
    def ct(t, y, f, c):
        bb = d.textbbox((0, 0), t, font=f); d.text(((W - bb[2]) / 2, y), t, font=f, fill=c)
    ct('REPORT CARD', 30, f1, (40, 70, 140)); ct('Daniel', 92, f2, (40, 40, 44))
    d.line([(30, 146), (W - 30, 146)], fill=(40, 70, 140), width=3)
    d.text((40, 170), 'Reading', font=f2, fill=(40, 40, 44)); d.text((300, 170), 'A', font=f2, fill=(40, 40, 44))
    d.text((40, 228), 'Math', font=f2, fill=(40, 40, 44)); d.text((300, 228), 'B', font=f2, fill=(40, 40, 44))
    d.rectangle([24, 300, W - 24, 400], outline=(200, 30, 30), width=5)
    d.text((40, 322), 'PUSHING:', font=f3, fill=(30, 30, 34)); d.text((300, 316), 'C', font=ImageFont.truetype(FONTB, 66), fill=(210, 20, 20))
    ct('Must push harder', 430, ImageFont.truetype(FONTB, 26), (110, 110, 116))
    Pc = HK.tmat('ReportCard', pil_img(img), 0.8)
    card = bx((0.32, 0.004, 0.42), (0, 0, 0.21), Pc)
    # UV the front face onto the full image (box face -Y)
    me = card.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops:
            c = l.vert.co; l[uvl].uv = ((c.x + 0.16) / 0.32 if f.normal.y < 0 else 1 - (c.x + 0.16) / 0.32, c.z / 0.42)
    bm.to_mesh(me); bm.free(); card.name = 'Card'
    exp('t21_report_card')

def glass_hole():
    reset()
    Gl = amat('HoleGlass', (0.82, 0.9, 0.96), 0.45, 0.05)
    r = np.random.default_rng(8); P = []
    for k in range(14):
        a0 = 2 * math.pi * k / 14; a1 = 2 * math.pi * (k + 1) / 14
        ri = 0.5 + 0.12 * r.uniform(); ro = 0.95 + 0.1 * r.uniform(); am = (a0 + a1) / 2
        me = bpy.data.meshes.new('sh'); bm = bmesh.new()
        vs = [bm.verts.new((ro * math.cos(a0), 0, ro * math.sin(a0))), bm.verts.new((ro * math.cos(a1), 0, ro * math.sin(a1))), bm.verts.new((ri * math.cos(am), 0, ri * math.sin(am)))]
        bm.faces.new(vs); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new('sh', me); bpy.context.collection.objects.link(o); o.data.materials.append(Gl); P.append(o)
    join(P, 'GlassHole'); exp('t21_glass_hole')

ALL = {'mailbox': mailbox, 'debris': debris, 'pancake': pancake, 'flagtop': flagtop, 'bellrope': bellrope, 'crate': crate, 'megaphone': megaphone,
       'barber': barber, 'oven': oven, 'bakery_flat': bakery_flat, 'kitchen': kitchen, 'cake': cake, 'report': report, 'glass_hole': glass_hole}
if __name__ == '__main__':
    for n in (sys.argv[1:] or list(ALL)): ALL[n]()
