# #21 "Never Stop Pushing": design-part PROPS (real scale, 1 u = 1 m; R6 Daniel 2.23). Blender Z-up, FRONT = -Y (three +Z).
#   t21_pole_cap    the IRON CAP on the stone end of a giant pole (the shaft itself is three.js: street21.js builds one tapered
#                   timber cylinder per pole with textures/t21_wood_col.png so the grain never stretches). Origin = the CONTACT
#                   point (the centre of the flat bearing plate that touches the stone), the pole runs along -Z from it (three: the
#                   cap's local -Y... see street21.js: it is aligned so local +Z(blender) = the pole axis toward the stone).
#                   A riveted sleeve r 0.47 x 1.5 over the shaft end, a flared square bearing plate 1.5 x 1.5 x 0.14 with 4 bolts.
#   t21_pole_butt   the BUTT end on the porch: an iron band (r 0.46) + the wooden CHOCK (the 'notch' block the butt sits in, with
#                   the cut notch + 2 iron spikes into the deck). Origin = the bottom of the butt's end face (the chock rests on the
#                   floor at z 0), pole axis +Z tilted by the shot... street21.js orients the band; the chock stays level.
#   t21_swing       the BACKYARD SWING SET: a wooden A-frame stand (two A legs each end, a 3.6 m top beam, cross braces), two
#                   swings (rope pairs + plank seats), a short slide-free kid set. 3.9 x 2.7 x 2.6 tall. Origin = ground centre,
#                   the beam along X. Nodes: Frame, SwingA, SwingB (pivot = the hook on the beam: three swings them).
#   t21_swing_crushed  the same set FLATTENED by the stone fingertip (line 13): the A legs splayed + snapped, the beam folded down in
#                   a V, seats + ropes in the grass. 4.4 x 3.2 x 0.9.
#   t21_book_red    Daniel's paperback (RED cover) standing OPEN FACE-DOWN like a tiny roof: two halves leaning on each other at
#                   ~ 52 deg from vertical, the spine on top, page edges visible under each cover. 0.15 x 0.21 (each half), apex
#                   0.13 above the table. Origin = the table under the spine. Nodes: CoverL, CoverR (pivot = the spine) for a wobble.
#   t21_book_red_closed  the same book closed, lying flat (Daniel reads it on the porch: the hero hand prop).
#   t21_book_yellow Mia's small picture book (YELLOW cover with a printed sun), open face-down the same way, a bit bigger.
# Run: python3 src/models/t21_props.py [cap butt swing crushed book] ; also writes textures/t21_wood_col.png
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
import houses as HK
import math
from mathutils import Vector, Matrix
TEXD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'textures')

def wood_grain(n=512, seed=4, base=(0.56, 0.38, 0.22)):
    """debarked timber: long straight grain along v (image y), a few knots, slight weathering. Tiles in both axes."""
    yy, xx = np.mgrid[0:n, 0:n] / n
    w = HK.pn(n, n, 2, 30, seed)                                   # long streaks (low freq along y, high across x)
    g = np.sin(2 * math.pi * (xx * 34 + 0.35 * HK.pn(n, n, 3, 5, seed + 1)))
    img = np.array(base)[None, None, :] * (1 + 0.10 * w[..., None] + 0.07 * g[..., None] + 0.04 * HK.pn(n, n, 40, 40, seed + 2)[..., None])
    r = np.random.default_rng(seed)
    for k in range(5):                                             # knots: dark ovals with rings
        cx, cy = r.uniform(0, n), r.uniform(0, n)
        d = np.sqrt(((xx * n - cx + n / 2) % n - n / 2) ** 2 / 1.0 + (((yy * n - cy + n / 2) % n - n / 2) / 2.6) ** 2)
        img *= (1 - 0.35 * np.exp(-(d / 7) ** 2))[..., None] * (1 - 0.06 * np.cos(d / 2.2) * np.exp(-(d / 22) ** 2))[..., None]
    return np.clip(img, 0, 1)

def save_wood():
    from PIL import Image
    a = (wood_grain() * 255).astype(np.uint8); Image.fromarray(a).save(os.path.join(TEXD, 't21_wood_col.png')); print('wrote t21_wood_col.png')

def exp(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_apply=False, export_yup=True)
    print('exported', name)

def iron(): return pmat('PoleIron', (0.2, 0.2, 0.22), 0.45, 0.8)

def cap():
    reset(); I = iron(); R = pmat('PoleRivet', (0.32, 0.3, 0.3), 0.4, 0.9)
    parts = [cyl('sleeve', 0.47, 1.5, (0, 0, -0.75 - 0.14), I, 28)]
    for zz in (-0.35, -1.35): parts.append(cyl('ring', 0.5, 0.14, (0, 0, zz), I, 28))
    for k in range(8):
        a = 2 * math.pi * k / 8
        for zz in (-0.6, -1.1): parts.append(sph(0.06, (0.49 * math.cos(a), 0.49 * math.sin(a), zz), R, seg=8, ring=6))
    parts.append(bx((1.5, 1.5, 0.14), (0, 0, -0.07), I, 0.03))            # the bearing plate (its top face = the contact plane, z 0)
    for sx in (-1, 1):
        for sy in (-1, 1): parts.append(cyl('bolt', 0.08, 0.1, (sx * 0.58, sy * 0.58, -0.16), R, 8))
    # a flared collar between plate and sleeve
    c = cone(0.62, 0.48, 0.28, (0, 0, -0.28), I, 28, 0); parts.append(c)
    o = join(parts, 'PoleCap'); exp('t21_pole_cap')

def butt():
    reset(); I = iron(); W = HK.tmat('ChockWood', wood_grain(256, 9, (0.5, 0.33, 0.2)), 0.85); S = pmat('ChockSpike', (0.25, 0.24, 0.24), 0.5, 0.8)
    band = join([cyl('band', 0.46, 0.5, (0, 0, 0.45), I, 28), cyl('band2', 0.47, 0.08, (0, 0, 0.22), I, 28)], 'PoleBand')
    # the chock: a 1.6 x 1.4 x 0.5 timber block with a V notch cut in its top where the butt end sits
    pts = [(-0.7, 0.0), (0.7, 0.0), (0.7, 0.5), (0.25, 0.5), (0.0, 0.18), (-0.25, 0.5), (-0.7, 0.5)]
    ch = prism(pts, -0.8, 0.8, W, 1.2)
    ch.rotation_euler = (0, 0, math.pi / 2); apply(ch)
    sp = [cyl('sp', 0.05, 0.4, (sx * 0.55, 0.0, 0.05), S, 8) for sx in (-1, 1)]
    Ch = join([ch] + sp, 'Chock'); Ch.location.z -= 0.0; exp('t21_pole_butt')

def swing_parts(W, Rp, Ch, crushed=False):
    parts = []
    H, BW = 2.55, 3.6
    def leg(x, sy):
        # an A leg from the beam end down-out to the ground at y +-1.25 (a box hung from the beam, rotated about X at the top)
        al = math.atan2(1.25, H); L = math.hypot(1.25, H) + 0.08
        o = bx((0.14, 0.14, L), (x, 0, H + 0.04 - L / 2), W, 0.02)
        return rot(o, sy * al, 0, 0, (x, 0, H + 0.04))
    if not crushed:
        parts.append(bx((BW + 0.5, 0.16, 0.16), (0, 0, H), W, 0.02))
        for x in (-BW / 2, BW / 2):
            for sy in (-1, 1): parts.append(leg(x, sy))
            parts.append(bx((0.1, 1.9, 0.1), (x, 0, 0.9), W, 0.02))                  # the cross brace
        frame = join(parts, 'Frame')
        sw = []
        for k, x in enumerate((-0.85, 0.85)):
            hook = Vector((x, 0, H - 0.08))
            ropes = [bx((0.035, 0.035, 2.05), (x + dx, 0, H - 0.08 - 1.025), Rp, 0.0) for dx in (-0.24, 0.24)]
            seat = bx((0.62, 0.22, 0.05), (x, 0, H - 2.16), Ch, 0.01)
            s = join(ropes + [seat], 'Swing' + 'AB'[k]); set_origin(s, hook); sw.append(s)
        return frame, sw
    # crushed: the beam broken in two, folded into a V on the grass, legs splayed / snapped
    a = bx((2.1, 0.16, 0.16), (-1.0, 0.1, 0.35), W, 0.02); rot(a, 0, math.radians(-12), math.radians(8), (-0.05, 0.1, 0.35))
    b = bx((2.1, 0.16, 0.16), (1.05, -0.05, 0.32), W, 0.02); rot(b, 0, math.radians(14), math.radians(-11), (0.05, -0.05, 0.32))
    parts += [a, b]
    for x, sy, ang in ((-1.9, -1, 0.25), (-1.95, 1, -0.3), (1.95, -1, -0.2), (1.9, 1, 0.35)):
        l = bx((0.14, 0.14, 2.6), (x, sy * 1.4, 0.1), W, 0.02); rot(l, math.radians(90 - 8), 0, ang + (0 if sy > 0 else math.pi), (x, sy * 1.4, 0.1)); parts.append(l)
    for x, y, r in ((-0.6, 0.9, 0.5), (0.7, -0.8, -0.3), (0.2, 1.4, 1.1)):
        sp = bx((0.6, 0.05, 0.05), (x, y, 0.05), W, 0.0); rot(sp, 0, 0, r, (x, y, 0.05)); parts.append(sp)        # splinters
    frame = join(parts, 'Frame')
    sw = []
    for k, (x, y, r) in enumerate(((-0.7, -0.4, 0.4), (0.9, 0.5, -0.6))):
        seat = bx((0.62, 0.22, 0.05), (x, y, 0.04), Ch, 0.01); rot(seat, 0, 0.1, r, (x, y, 0.04))
        ropes = [bx((0.035, 1.8, 0.035), (x + dx, y + 0.95, 0.03), Rp, 0.0) for dx in (-0.24, 0.24)]
        s = join([seat] + ropes, 'Swing' + 'AB'[k]); sw.append(s)
    return frame, sw

def swing(crushed=False):
    reset()
    W = HK.tmat('SwingWood', wood_grain(256, 12, (0.62, 0.45, 0.28)), 0.85)
    Rp = pmat('SwingRope', (0.78, 0.7, 0.52), 0.9)
    Ch = HK.tmat('SwingSeat', wood_grain(128, 13, (0.72, 0.28, 0.2)), 0.7)
    swing_parts(W, Rp, Ch, crushed)
    exp('t21_swing_crushed' if crushed else 't21_swing')

def book(name, cover_rgb, w=0.15, h=0.21, th=0.022, ang=52, sun=False):
    """an open paperback lying face-down as a tiny roof: each half = a cover board + its page block, hinged at the spine."""
    reset()
    C = pmat(name + 'Cover', cover_rgb, 0.45)
    P = HK.tmat(name + 'Pages', np.clip(0.93 + 0.04 * HK.pn(64, 64, 3, 30, 3)[..., None] * np.ones(3) - 0.0, 0, 1) * np.array([1.0, 0.97, 0.9]), 0.9)
    SP = pmat(name + 'Spine', tuple(c * 0.7 for c in cover_rgb), 0.5)
    a = math.radians(ang)
    b = math.pi / 2 - a                                      # each half's angle from the table
    apex = w * math.sin(b) + (th + 0.004) * math.cos(b)     # the spine height: the page block's free edge rests ON the table
    halves = []
    for sx, nm in ((-1, 'CoverL'), (1, 'CoverR')):
        cov = bx((w, h, 0.004), (sx * w / 2, 0, 0.002), C, 0.001)
        pg = bx((w - 0.006, h - 0.008, th), (sx * (w / 2 - 0.004), 0, -th / 2), P, 0.001)
        o = join([cov, pg], nm)
        # rotate about the spine (the y axis through the origin): the half leans down-out from the apex to the table
        o.rotation_euler = (0, sx * b, 0); apply(o)
        o.location = (0, 0, apex); apply(o); set_origin(o, (0, 0, apex)); halves.append(o)
    # the rounded spine on top
    sp = cyl('Spine', 0.012, h, (0, 0, apex + 0.002), SP, 12, (math.pi / 2, 0, 0)); sp.name = 'Spine'
    exp(name)

if __name__ == '__main__':
    which = sys.argv[1:] or ['wood', 'cap', 'butt', 'swing', 'crushed', 'book']
    if 'wood' in which: save_wood()
    if 'cap' in which: cap()
    if 'butt' in which: butt()
    if 'swing' in which: swing(False)
    if 'crushed' in which: swing(True)
    if 'book' in which:
        book('t21_book_red', (0.78, 0.08, 0.07))
        book('t21_book_yellow', (0.98, 0.8, 0.12), w=0.2, h=0.24, th=0.012, ang=55)
