# #14 PROPS r2: FILLING THE TWO INTERIORS (review14 r2: "the kitchen (P10) and the bedroom (P8) have huge empty floors and blank
# ceilings: fill them like #13's interiors"). Placed by home14.js, clear of the act cameras' paths.
# KITCHEN
#   t14_prop_pot_rack   a hanging pot rack: a wooden ladder frame 1.7 x 0.6 on four iron chains, iron S-hooks with copper pots,
#                       a skillet, a sieve, a ladle, garlic plaits and dried herb bunches. Origin = the CEILING point (the chains'
#                       top, centre); it hangs down to z -1.55.
#   t14_prop_hutch      a Welsh dresser 1.8 wide x 0.52 deep x 2.45 tall: a base cupboard (two drawers, two panelled doors), a plate
#                       rack upper (three shelves: blue-rimmed plates standing, labelled storage jars - FLOUR / SUGAR / OATS /
#                       BEANS / JAM / YEAST - mugs on hooks, a crock), a cornice. Front -Y.
#   t14_prop_jar_shelf  a 1.5 m two-tier wall shelf of jars, tins and a spice rack (origin = back edge middle at the LOWER shelf top)
#   t14_prop_rag_rug    an oval braided rag rug 3.0 x 2.0, muted brick, oatmeal, slate, olive (origin centre; under the table)
#   t14_prop_rag_runner a rectangular hit-and-miss woven rag rug 2.6 x 1.6 with fringed ends (origin centre)
#   t14_prop_log_basket a wicker log basket with split firewood + kindling, a broom leaning on it (origin floor centre)
# BEDROOM
#   t14_prop_kid_desk   a kid's desk 1.1 x 0.55 x 0.74 (a drawer, a shelf of books on top), a little chair pushed in, a READING LAMP
#                       (an angle-poise, shade 'LampGlass'), a pencil pot, a crayon drawing of the volcano + a dragon, a globe.
#                       Origin floor centre, front -Y (the side the kid sits).
#   t14_prop_mobile     a ceiling mobile: two crossed dowels, a moon, stars, a little rocket and two dragons on threads. Origin =
#                       the ceiling point; hangs to z -1.2.
#   t14_prop_beanbag    a reading corner: a big slouched bean bag (navy, piped), a cushion, an open book face-down, a plush on it.
# Run: python3 src/models/t14_prop_interior.py [name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_prop_kit import *

def lbl_tex(text, bg=(0.94, 0.9, 0.8), fg=(0.25, 0.18, 0.14), W=128, H=64):
    img = Image.new('RGB', (W, H), tuple(int(c * 255) for c in bg)); d = ImageDraw.Draw(img)
    d.rectangle([3, 3, W - 4, H - 4], outline=tuple(int(c * 255) for c in fg), width=3)
    f = ImageFont.truetype(FONT, 26 if len(text) <= 5 else 20); w = d.textlength(text, font=f); d.text(((W - w) / 2, 17), text, font=f, fill=tuple(int(c * 255) for c in fg))
    return np.asarray(img).astype(np.float32) / 255

def chain(tag, a, b, M, link=0.045):
    a, b = Vector(a), Vector(b); n = max(2, int((b - a).length / link))
    for k in range(n):
        p = a.lerp(b, (k + 0.5) / n); o = torus(f'{tag}{k}', link * 0.42, 0.006, tuple(p), M, maj=8, mino=4)
        o.rotation_euler = (math.pi / 2, 0, (k % 2) * math.pi / 2)

def pot(tag, loc, r, h, CU, IR, handle=True):
    x, y, z = loc   # z = the pot's TOP (it hangs by its handle above that)
    lth(tag, [(0.0, z - h), (r * 0.95, z - h), (r, z - h + 0.02), (r, z - 0.01), (r * 1.06, z), (r * 0.94, z), (r * 0.9, z - h + 0.03), (0.0, z - h + 0.03)], CU, 22, loc=(x, y, 0))
    if handle: rod(tag + 'h', (x - r, y, z - 0.02), (x - r - 0.16, y, z + 0.02), 0.014, IR, 6)

def build_pot_rack():
    fresh(); WD = wood('RackOak', (0.50, 0.32, 0.17), 41, 2); IR = pmat('Iron', (0.08, 0.08, 0.085), 0.5, 0.7)
    CU = pmat('Copper', (0.80, 0.42, 0.24), 0.32, 0.9); TIN = pmat('PotTin', (0.66, 0.67, 0.69), 0.35, 0.85)
    GA = pmat('Garlic', (0.93, 0.89, 0.8), 0.8); HB = pmat('Herb', (0.36, 0.42, 0.2), 0.9); HB2 = pmat('HerbDry', (0.52, 0.46, 0.26), 0.9); TW = pmat('Twine', (0.6, 0.47, 0.3), 0.95)
    L, Wd, zr = 1.7, 0.6, -1.05
    for s in (-1, 1): box(f'rail{s}', (L, 0.07, 0.07), (0, s * Wd / 2, zr), WD, bevel=0.012, segs=1)
    for k in range(5): box(f'rung{k}', (0.05, Wd, 0.05), (-L / 2 + 0.08 + k * (L - 0.16) / 4, 0, zr + 0.01), WD, bevel=0.01, segs=1)
    rod('bar', (-L / 2 + 0.05, 0, zr - 0.06), (L / 2 - 0.05, 0, zr - 0.06), 0.014, IR, 8)
    for s in (-1, 1):
        for t in (-1, 1): chain(f'ch{s}{t}', (s * L * 0.42, t * Wd / 2, zr + 0.04), (s * 0.12, t * 0.08, -0.02), IR)
    cyl('plate', 0.14, 0.03, (0, 0, -0.015), IR, verts=16)
    # hanging things on S-hooks along the bar (x positions), each its hook + its drop
    hooks = [-0.72, -0.42, -0.12, 0.18, 0.48, 0.74]
    for k, x in enumerate(hooks): torus(f'hk{k}', 0.025, 0.005, (x, 0, zr - 0.1), IR, maj=10, mino=4).rotation_euler = (math.pi / 2, 0, 0)
    pot('p1', (-0.72 + 0.2, 0, zr - 0.2), 0.15, 0.16, CU, IR)
    pot('p2', (-0.12 + 0.17, 0, zr - 0.18), 0.12, 0.13, CU, IR)
    pot('p3', (0.48 + 0.2, 0, zr - 0.22), 0.16, 0.18, CU, IR)
    # the skillet (hung by its handle end, pan below) and the sieve, the ladle
    rod('skh', (-0.42, 0, zr - 0.12), (-0.42, 0, zr - 0.42), 0.016, IR, 6)
    o = cyl('skillet', 0.17, 0.035, (-0.42, 0, zr - 0.58), IR, verts=24); o.rotation_euler = (math.pi / 2, 0, 0)
    rod('ladle', (0.18, 0.05, zr - 0.12), (0.18, 0.05, zr - 0.5), 0.01, TIN, 6); blob('ladleb', 0.05, (0.18, 0.05, zr - 0.54), TIN, scale=(1, 1, 0.6))
    # garlic plaits + herb bunches hung from the rungs (the frame's far rail)
    for k, x in enumerate((-0.6, 0.0, 0.6)):
        rod(f'gs{k}', (x, -Wd / 2, zr - 0.03), (x, -Wd / 2, zr - 0.5), 0.008, TW, 4)
        for j in range(5): blob(f'g{k}_{j}', 0.04, (x + 0.03 * (j % 2 * 2 - 1), -Wd / 2, zr - 0.14 - j * 0.08), GA, scale=(1, 1, 0.85), seg=10, rings=6)
    for k, x in enumerate((-0.3, 0.32, 0.8)):
        M = HB if k % 2 else HB2; rod(f'hs{k}', (x, Wd / 2, zr - 0.03), (x, Wd / 2, zr - 0.14), 0.006, TW, 4)
        lth(f'hb{k}', [(0.0, zr - 0.5), (0.07, zr - 0.44), (0.05, zr - 0.25), (0.015, zr - 0.15), (0.0, zr - 0.14)], M, 10, loc=(x, Wd / 2, 0))
    join_all('t14_prop_pot_rack'); done('t14_prop_pot_rack')

JARS = [('FLOUR', (0.97, 0.96, 0.93)), ('SUGAR', (0.98, 0.98, 0.98)), ('OATS', (0.82, 0.70, 0.50)), ('BEANS', (0.55, 0.25, 0.18)),
        ('JAM', (0.62, 0.08, 0.12)), ('YEAST', (0.80, 0.66, 0.40)), ('RICE', (0.95, 0.93, 0.88)), ('HONEY', (0.86, 0.55, 0.12))]
def jar(tag, loc, r, h, k, GL, LID):
    x, y, z = loc; name, col = JARS[k % len(JARS)]
    C = pmat(f'Fill{name}', col, 0.85)
    # (the contents ARE the jar body, coloured: an opaque glass hid them) a clear rim band at the base, the glass shoulder + neck
    lth(tag + 'fill', [(0.0, z + 0.01), (r * 0.98, z + 0.01), (r, z + h * 0.74), (0.0, z + h * 0.76)], C, 18, loc=(x, y, 0))
    lth(tag + 'g', [(0.0, z), (r * 1.01, z), (r * 1.01, z + 0.012), (r * 1.01, z + h * 0.74), (r * 1.01, z + h * 0.88), (r * 0.8, z + h * 0.94), (r * 0.8, z + h), (0.0, z + h)][3:] + [(0.0, z + h * 0.74)], GL, 18, loc=(x, y, 0))
    lth(tag + 'b', [(0.0, z), (r * 1.01, z), (r * 1.01, z + 0.012), (0.0, z + 0.012)], GL, 18, loc=(x, y, 0))
    cyl(tag + 'lid', r * 0.86, 0.03, (x, y, z + h + 0.012), LID, verts=16)
    L = tmat(f'Lbl{name}', f'jarlbl_{name}', lambda: lbl_tex(name), 0.8)
    decal(tag + 'lbl', rect(r * 1.3, h * 0.36), L, (x, y - r - 0.004, z + h * 0.45))

def build_hutch():
    fresh(); WD = wood('HutchWood', (0.42, 0.62, 0.62), 51, 1, vertical=True); WH = wood('HutchTop', (0.55, 0.36, 0.2), 52, 3)
    PNL = pmat('HutchPanel', (0.36, 0.55, 0.55), 0.6); KN = pmat('Knob', (0.72, 0.55, 0.3), 0.35, 0.8); BK = pmat('HutchBack', (0.86, 0.82, 0.72), 0.8)
    GL = pmat('JarGlass', (0.86, 0.92, 0.94), 0.08, 0.1); LID = pmat('JarLid', (0.55, 0.36, 0.22), 0.5)
    PL = tmat('Plate', 'plate_blue', lambda: plate_tex(), 0.35); MUG = [pmat(f'Mug{k}', c, 0.4) for k, c in enumerate(((0.85, 0.3, 0.22), (0.95, 0.92, 0.85), (0.3, 0.5, 0.72)))]
    W, D, Hb = 1.8, 0.52, 0.92
    box('base', (W, D, Hb), (0, 0, Hb / 2), WD, bevel=0.02, segs=1)
    box('top', (W + 0.08, D + 0.06, 0.05), (0, -0.01, Hb + 0.025), WH, bevel=0.012, segs=1)
    for s in (-1, 1):
        box(f'drw{s}', (W / 2 - 0.08, 0.02, 0.18), (s * W / 4, -D / 2 - 0.01, Hb - 0.14), PNL, bevel=0.01, segs=1); blob(f'dk{s}', 0.025, (s * W / 4, -D / 2 - 0.04, Hb - 0.14), KN)
        box(f'door{s}', (W / 2 - 0.08, 0.02, 0.55), (s * W / 4, -D / 2 - 0.01, 0.36), PNL, bevel=0.01, segs=1)
        box(f'dpan{s}', (W / 2 - 0.24, 0.02, 0.4), (s * W / 4, -D / 2 - 0.02, 0.36), WD, bevel=0.01, segs=1); blob(f'kk{s}', 0.025, (s * 0.07, -D / 2 - 0.04, 0.42), KN)
    # the upper plate rack: sides, back, three shelves, a cornice
    Du, z0, z1 = 0.3, Hb + 0.05, 2.4
    box('back', (W - 0.04, 0.03, z1 - z0), (0, D / 2 - 0.05, (z0 + z1) / 2), BK, bevel=0.005, segs=1)
    for s in (-1, 1): box(f'up{s}', (0.05, Du, z1 - z0), (s * (W / 2 - 0.025), D / 2 - 0.05 - Du / 2, (z0 + z1) / 2), WD, bevel=0.01, segs=1)
    box('corn', (W + 0.12, Du + 0.1, 0.1), (0, D / 2 - 0.05 - Du / 2 - 0.03, z1 + 0.05), WD, bevel=0.02, segs=1)
    yS = D / 2 - 0.05 - Du / 2
    shelves = [z0 + 0.46, z0 + 0.86, z0 + 1.16]
    for k, z in enumerate(shelves): box(f'sh{k}', (W - 0.1, Du, 0.035), (0, yS, z), WD, bevel=0.008, segs=1)
    # worktop: jars + a crock + a bread board
    xs = [-0.72, -0.5, -0.29]
    for k, x in enumerate(xs): jar(f'j{k}', (x, -0.05, Hb + 0.05), 0.085, 0.26 - 0.03 * k, k, GL, LID)
    lth('crock', [(0.0, Hb + 0.05), (0.11, Hb + 0.05), (0.13, Hb + 0.2), (0.1, Hb + 0.3), (0.0, Hb + 0.3)], MUG[1], 18, loc=(0.6, -0.02, 0))
    for k in range(4): rod(f'sp{k}', (0.6 + 0.02 * math.cos(k * 1.6), -0.02, Hb + 0.25), (0.6 + 0.07 * math.cos(k * 1.6), -0.02 + 0.03 * math.sin(k), Hb + 0.5), 0.012, WH, 6)
    box('board', (0.42, 0.28, 0.03), (0.15, -0.04, Hb + 0.065), WH, bevel=0.008, segs=1)
    # shelf 1 + 2: jars of different sizes; shelf 3: plates standing against the back rail
    for k in range(6): jar(f'a{k}', (-0.72 + k * 0.29, yS - 0.02, shelves[0] + 0.018), 0.075 + 0.01 * (k % 2), 0.22 + 0.04 * ((k * 3) % 2), k + 3, GL, LID)
    for k in range(4): jar(f'b{k}', (-0.66 + k * 0.22, yS - 0.02, shelves[1] + 0.018), 0.07, 0.2, k + 1, GL, LID)
    for k in range(3):
        o = cyl(f'plt{k}', 0.15, 0.02, (0.25 + k * 0.2, yS + 0.06, shelves[1] + 0.17), PL, verts=28); o.rotation_euler = (math.pi / 2 - 0.15, 0, 0)
    for k in range(5):
        o = cyl(f'pl{k}', 0.16, 0.02, (-0.68 + k * 0.34, yS + 0.06, shelves[2] + 0.18), PL, verts=28); o.rotation_euler = (math.pi / 2 - 0.15, 0, 0)
    box('prail', (W - 0.12, 0.02, 0.04), (0, yS - Du / 2 + 0.05, shelves[2] + 0.06), WD, bevel=0.005, segs=1)
    # mugs on hooks under shelf 1
    for k in range(5):
        x = -0.7 + k * 0.35; rod(f'mh{k}', (x, yS - 0.1, shelves[0] - 0.02), (x, yS - 0.1, shelves[0] - 0.08), 0.006, KN, 4)
        lth(f'mug{k}', [(0.0, shelves[0] - 0.2), (0.05, shelves[0] - 0.2), (0.05, shelves[0] - 0.08), (0.0, shelves[0] - 0.08)], MUG[k % 3], 14, loc=(x, yS - 0.1, 0))
        torus(f'mhd{k}', 0.03, 0.008, (x + 0.055, yS - 0.1, shelves[0] - 0.14), MUG[k % 3], maj=10, mino=4).rotation_euler = (math.pi / 2, 0, 0)
    join_all('t14_prop_hutch'); done('t14_prop_hutch')

def plate_tex(W=128):
    yy, xx = np.mgrid[0:W, 0:W].astype(np.float32); r = np.hypot(xx - W / 2, yy - W / 2) / (W / 2)
    a = np.zeros((W, W, 3)) + np.array([0.96, 0.95, 0.92])
    rim = ((r > 0.78) & (r < 0.9)).astype(np.float32)[..., None]; ring = ((r > 0.5) & (r < 0.55)).astype(np.float32)[..., None]
    blue = np.array([0.18, 0.32, 0.62]); a = a * (1 - rim - ring * 0.7) + blue * (rim + ring * 0.7)
    return np.clip(a, 0, 1)

def build_jar_shelf():
    fresh(); WD = wood('JShelf', (0.55, 0.36, 0.2), 53, 1); BR = pmat('JBracket', (0.1, 0.1, 0.1), 0.5, 0.6)
    GL = pmat('JarGlass', (0.86, 0.92, 0.94), 0.08, 0.1); LID = pmat('JarLid', (0.55, 0.36, 0.22), 0.5)
    TN = [pmat(f'Tin{k}', c, 0.4, 0.6) for k, c in enumerate(((0.7, 0.16, 0.14), (0.2, 0.42, 0.3), (0.85, 0.7, 0.3)))]
    W, D = 1.5, 0.26
    for z in (0.0, 0.48):
        box(f'b{z}', (W, D, 0.04), (0, -D / 2, z - 0.02), WD, bevel=0.008, segs=1)
        for s in (-1, 1): prism(f'br{z}{s}', [(0, 0), (0.0, -0.18), (0.03, -0.18), (0.17, -0.03), (0.17, 0)], 0.025, BR, loc=(s * 0.55, 0, z - 0.04), rotz=-math.pi / 2)
    for k in range(5): jar(f'j{k}', (-0.6 + k * 0.3, -0.12, 0.0), 0.07 + 0.012 * (k % 2), 0.2 + 0.05 * (k % 3), k, GL, LID)
    for k in range(3): lth(f'tin{k}', [(0.0, 0.48), (0.08, 0.48), (0.08, 0.66 + 0.04 * k), (0.0, 0.66 + 0.04 * k)], TN[k], 16, loc=(-0.55 + k * 0.22, -0.12, 0))
    # a little spice rack of small jars
    box('sr', (0.5, 0.1, 0.02), (0.4, -0.1, 0.5), WD, bevel=0.005, segs=1)
    for k in range(5): jar(f's{k}', (0.22 + k * 0.09, -0.1, 0.51), 0.032, 0.1, k + 2, GL, LID)
    join_all('t14_prop_jar_shelf'); done('t14_prop_jar_shelf')

def build_rag_rug():
    fresh(); cols = [(0.52, 0.24, 0.18), (0.70, 0.60, 0.44), (0.36, 0.42, 0.50), (0.78, 0.72, 0.60), (0.48, 0.32, 0.22), (0.44, 0.48, 0.36)]   # muted (r2 review: it read as a target)
    # one texture of concentric braided bands (u = radius), the braid's chevrons along each band
    def tex(W=512, H=64):
        a = np.zeros((H, W, 3)); n = 10
        for i in range(W):
            b = int(i / W * n); c = np.array(cols[(b * 5) % len(cols)]) * 0.5 + np.array(cols[(b * 5 + 3) % len(cols)]) * 0.5 * (b % 2) + np.array(cols[(b * 5) % len(cols)]) * 0.5 * (1 - b % 2); f = (i / W * n) % 1
            a[:, i] = c * (0.86 + 0.14 * math.sin(math.pi * f))
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); ch = (np.abs(((yy * 2 + (xx % (W / n)) * 1.4) % 16) - 8) / 8)[..., None]
        return np.clip(a * (0.85 + 0.2 * ch) * (0.9 + 0.12 * noise(H, W, 54, (8, 16))[..., None]), 0, 1)
    M = tmat('RagRug', 'ragrug', tex, 0.98)
    rx, ry = 1.5, 1.0
    surf('rug', 14, 64, lambda u, v: (rx * (0.02 + 0.98 * u) * math.cos(2 * math.pi * v), ry * (0.02 + 0.98 * u) * math.sin(2 * math.pi * v), 0.012 + 0.006 * math.sin(u * 14 * math.pi) * 0.5), M, UV=lambda u, v: (u, v * 8))
    surf('edge', 1, 64, lambda u, v: (rx * math.cos(2 * math.pi * v), ry * math.sin(2 * math.pi * v), 0.014 * (1 - u)), M, UV=lambda u, v: (0.99, v * 8))
    join_all('t14_prop_rag_rug'); done('t14_prop_rag_rug')

def build_log_basket():
    fresh(); WK = tmat('Wicker', 'wicker', lambda: tex_wicker(256, 8), rough=0.9); BK = tmat('Bark', 'logbark', lambda: tex_bark(), 0.95)
    EN = tmat('LogEnd', 'logend', lambda: tex_logend(), 0.9); ST = pmat('BroomStraw', (0.82, 0.68, 0.36), 0.95); HD = wood('BroomStick', (0.5, 0.32, 0.18), 55, 1, vertical=True); RD = pmat('BroomBand', (0.6, 0.15, 0.12), 0.6)
    lth('bask', [(0.0, 0.0), (0.3, 0.0), (0.36, 0.08), (0.4, 0.42), (0.42, 0.44), (0.38, 0.44), (0.35, 0.1), (0.0, 0.03)], WK, 28)
    for s in (-1, 1): torus(f'hnd{s}', 0.07, 0.015, (s * 0.41, 0, 0.42), WK, maj=12, mino=5).rotation_euler = (math.pi / 2, 0, math.pi / 2)
    R = rng(56)
    for k in range(9):
        a = k / 9 * 2 * math.pi + R.random() * 0.4; r = 0.16 * (k % 3 > 0); x, y = r * math.cos(a), r * math.sin(a); L = 0.55 + 0.15 * R.random(); rr = 0.06 + 0.025 * R.random()
        o = cyl(f'log{k}', rr, L, (x, y, 0.2 + L / 2 - 0.05), BK, verts=7); o.rotation_euler = (0.25 * math.cos(a) * (k % 3 > 0), 0.25 * math.sin(a) * (k % 3 > 0), R.random() * 3)
        e = cyl(f'end{k}', rr * 0.95, 0.01, (x, y, 0.2 + L - 0.05), EN, verts=7); e.rotation_euler = o.rotation_euler
    # the broom leaning on the basket's side (its head on the floor)
    rod('stick', (0.55, -0.1, 0.32), (0.32, 0.12, 1.55), 0.018, HD, 8)
    lth('head', [(0.0, 0.0), (0.12, 0.0), (0.1, 0.18), (0.035, 0.32), (0.0, 0.33)], ST, 14, loc=(0.6, -0.15, 0))
    torus('band', 0.07, 0.012, (0.6, -0.15, 0.21), RD, maj=12, mino=4)
    join_all('t14_prop_log_basket'); done('t14_prop_log_basket')

def tex_bark(size=128):
    n = noise(size, size, 57, (4, 8, 16)); a = np.zeros((size, size, 3)) + np.array([0.36, 0.26, 0.18]) * (0.7 + 0.5 * n[..., None])
    xx = np.mgrid[0:size, 0:size][1]; a = a * (0.8 + 0.25 * np.sin(xx * 0.9 + n * 5)[..., None] ** 2); return np.clip(a, 0, 1)

def tex_logend(size=64):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32); r = np.hypot(xx - size / 2, yy - size / 2)
    a = np.zeros((size, size, 3)) + np.array([0.82, 0.66, 0.44]); ring = (np.sin(r * 1.2) * 0.5 + 0.5)[..., None]
    return np.clip(a * (0.85 + 0.15 * ring), 0, 1)

def build_kid_desk():
    fresh(); WD = wood('DeskWood', (0.78, 0.66, 0.5), 61, 3); WH = pmat('DeskWhite', (0.94, 0.94, 0.92), 0.6); YE = pmat('DeskYellow', (0.95, 0.75, 0.25), 0.5)
    LP = pmat('LampRed', (0.82, 0.2, 0.16), 0.4, 0.3); LG = lampglass(); BL = pmat('GlobeBlue', (0.22, 0.45, 0.78), 0.4); GR = pmat('GlobeGreen', (0.32, 0.62, 0.3), 0.6)
    BM = [pmat(f'DBook{k}', c, 0.7) for k, c in enumerate(((0.75, 0.22, 0.2), (0.22, 0.42, 0.7), (0.9, 0.72, 0.2), (0.3, 0.6, 0.35), (0.55, 0.3, 0.6)))]
    DR = tmat('Drawing', 'kiddrawing', lambda: drawing_tex(), 0.9)
    W, D, Hh = 1.1, 0.55, 0.72
    box('top', (W, D, 0.04), (0, 0, Hh - 0.02), WD, bevel=0.01, segs=1)
    for sx in (-1, 1):
        for sy in (-1, 1): box(f'leg{sx}{sy}', (0.05, 0.05, Hh - 0.04), (sx * (W / 2 - 0.04), sy * (D / 2 - 0.04), (Hh - 0.04) / 2), WH, bevel=0.01, segs=1)
    box('drawer', (0.5, 0.03, 0.12), (0.18, -D / 2 + 0.01, Hh - 0.1), YE, bevel=0.01, segs=1); blob('knob', 0.02, (0.18, -D / 2 - 0.02, Hh - 0.1), WH)
    box('apron', (W - 0.1, D - 0.1, 0.12), (0, 0, Hh - 0.1), WH, bevel=0.005, segs=1)
    # the book hutch on the back of the top
    box('hb', (W, 0.2, 0.03), (0, D / 2 - 0.1, Hh + 0.34), WD, bevel=0.008, segs=1)
    for s in (-1, 1): box(f'hs{s}', (0.03, 0.2, 0.34), (s * (W / 2 - 0.015), D / 2 - 0.1, Hh + 0.17), WD, bevel=0.006, segs=1)
    x = -0.48
    for k in range(9):
        h = 0.2 + 0.08 * ((k * 7) % 4) / 3; w = 0.04 + 0.01 * (k % 2)
        box(f'bk{k}', (w, 0.16, h), (x, D / 2 - 0.1, Hh + h / 2), BM[k % 5], bevel=0.005, segs=1); x += w + 0.006
    # the reading lamp: a weighted base, two arms, a cone shade (its inside LampGlass)
    cyl('lb', 0.08, 0.03, (0.38, 0.05, Hh + 0.015), LP, verts=16)
    rod('a1', (0.38, 0.05, Hh + 0.03), (0.3, 0.08, Hh + 0.34), 0.012, LP, 6); rod('a2', (0.3, 0.08, Hh + 0.34), (0.12, 0.02, Hh + 0.42), 0.012, LP, 6)
    sh = lth('shade', [(0.0, 0.1), (0.035, 0.1), (0.09, 0.0), (0.085, -0.005), (0.03, 0.09), (0.0, 0.09)], LP, 18, loc=(0, 0, 0)); sh.location = (0.1, 0.0, Hh + 0.33); sh.rotation_euler = (0, -0.5, 0)
    bl = blob('bulb', 0.035, (0.1, 0.0, Hh + 0.355), LG)
    # paper + drawing, pencil pot, globe
    o = decal('draw', rect(0.42, 0.3), DR, (-0.12, -0.05, Hh + 0.002)); o.rotation_euler = (-math.pi / 2, 0, 0.12)
    lth('pot', [(0.0, Hh), (0.04, Hh), (0.04, Hh + 0.1), (0.0, Hh + 0.1)], YE, 14, loc=(-0.42, 0.05, 0))
    for k in range(5): rod(f'pc{k}', (-0.42 + 0.01 * math.cos(k * 1.3), 0.05 + 0.01 * math.sin(k * 1.3), Hh + 0.04), (-0.42 + 0.03 * math.cos(k * 1.3), 0.05 + 0.03 * math.sin(k * 1.3), Hh + 0.2), 0.006, BM[k], 6)
    cyl('gb', 0.05, 0.02, (0.4, -0.15, Hh + 0.01), WD, verts=12); rod('gs', (0.4, -0.15, Hh + 0.02), (0.4, -0.15, Hh + 0.08), 0.008, WD, 6)
    blob('globe', 0.085, (0.4, -0.15, Hh + 0.16), BL, seg=16, rings=10)
    for k in range(4): blob(f'land{k}', 0.035, (0.4 + 0.075 * math.cos(k * 1.7), -0.15 + 0.075 * math.sin(k * 1.7), Hh + 0.17 + 0.03 * math.sin(k)), GR, scale=(1, 1, 0.5))
    # the little chair, pulled out a little
    cz = 0.4; cy = -D / 2 - 0.12
    box('seat', (0.38, 0.36, 0.04), (0.0, cy, cz), YE, bevel=0.012, segs=1)
    for sx in (-1, 1):
        for sy in (-1, 1): box(f'cl{sx}{sy}', (0.035, 0.035, cz), (sx * 0.16, cy + sy * 0.15, cz / 2), WH, bevel=0.008, segs=1)
        box(f'cb{sx}', (0.035, 0.035, 0.42), (sx * 0.16, cy - 0.16, cz + 0.21), WH, bevel=0.008, segs=1)
    box('back', (0.36, 0.03, 0.16), (0.0, cy - 0.16, cz + 0.33), YE, bevel=0.01, segs=1)
    join_all('t14_prop_kid_desk'); done('t14_prop_kid_desk')

def drawing_tex(W=256, H=180):
    img = Image.new('RGB', (W, H), (250, 248, 240)); d = ImageDraw.Draw(img)
    d.polygon([(40, 160), (128, 40), (216, 160)], fill=(120, 100, 96)); d.polygon([(110, 64), (128, 40), (146, 64)], fill=(240, 120, 30))
    for k in range(5): d.line([(120 + k * 4, 42), (100 + k * 14, 8)], fill=(240, 80, 30), width=3)
    d.ellipse([170, 90, 214, 120], fill=(70, 120, 220)); d.polygon([(170, 100), (150, 80), (176, 96)], fill=(70, 120, 220))   # a blue dragon
    d.ellipse([196, 96, 202, 102], fill=(20, 20, 20)); d.line([(10, 165), (246, 165)], fill=(60, 160, 60), width=6)
    d.ellipse([12, 10, 40, 38], fill=(250, 220, 60))
    return np.asarray(img).astype(np.float32) / 255

def build_mobile():
    fresh(); WD = wood('MobWood', (0.75, 0.6, 0.42), 63, 1); TH = pmat('Thread', (0.95, 0.95, 0.95), 0.9)
    YE = pmat('StarYellow', (0.98, 0.82, 0.3), 0.5); MO = pmat('MoonCream', (0.98, 0.94, 0.78), 0.5); BL = pmat('DragonBlue', (0.3, 0.55, 0.92), 0.5); RD = pmat('RocketRed', (0.88, 0.22, 0.18), 0.45); WH = pmat('MobWhite', (0.96, 0.96, 0.96), 0.4)
    rod('cord', (0, 0, 0), (0, 0, -0.45), 0.004, TH, 4)
    for a in (0.0, math.pi / 2): rod(f'dw{a}', (-0.4 * math.cos(a), -0.4 * math.sin(a), -0.45), (0.4 * math.cos(a), 0.4 * math.sin(a), -0.45), 0.01, WD, 6)
    def star(tag, x, y, z, r):
        pts = [(r * (1 if k % 2 == 0 else 0.45) * math.cos(math.pi / 2 + k * math.pi / 5), r * (1 if k % 2 == 0 else 0.45) * math.sin(math.pi / 2 + k * math.pi / 5)) for k in range(10)]
        o = prism(tag, pts, 0.025, YE); o.location = (x, y, z)
    ends = [(0.4, 0), (-0.4, 0), (0, 0.4), (0, -0.4)]
    drops = [0.35, 0.5, 0.42, 0.6]
    for k, ((x, y), dz) in enumerate(zip(ends, drops)):
        rod(f't{k}', (x, y, -0.45), (x, y, -0.45 - dz), 0.003, TH, 4); z = -0.45 - dz
        if k == 0:   # the moon
            pts = [(0.12 * math.cos(t), 0.12 * math.sin(t)) for t in np.linspace(-1.9, 1.9, 14)] + [(0.07 * math.cos(t) + 0.045, 0.09 * math.sin(t)) for t in np.linspace(1.6, -1.6, 12)]
            o = prism('moon', pts, 0.03, MO); o.location = (x, y, z - 0.12)
        elif k == 1:   # the rocket
            lth('rk', [(0.0, z - 0.22), (0.04, z - 0.2), (0.045, z - 0.08), (0.025, z - 0.01), (0.0, z)], WH, 14, loc=(x, y, 0))
            for j in range(3): o = prism(f'fin{j}', [(0, 0), (0.05, 0), (0.0, 0.07)], 0.008, RD); o.location = (x + 0.04 * math.cos(j * 2.09), y + 0.04 * math.sin(j * 2.09), z - 0.22); o.rotation_euler = (0, 0, j * 2.09)
        else:   # a little dragon (body, head, wings, tail)
            blob(f'db{k}', 0.07, (x, y, z - 0.09), BL, scale=(1.5, 0.8, 0.8)); blob(f'dh{k}', 0.05, (x - 0.1, y, z - 0.05), BL)
            for s in (-1, 1): o = decal(f'dwg{k}{s}', [(0, 0), (0.1, 0.03), (0.13, 0.11), (0.02, 0.07)], BL, (x, y + s * 0.04, z - 0.06)); o.rotation_euler = (s * 0.9, 0, 0)
            tube(f'dt{k}', [(x + 0.08, y, z - 0.1), (x + 0.16, y, z - 0.07), (x + 0.2, y, z - 0.12)], 0.02, BL, verts=8, rfn=lambda u: 0.022 * (1 - 0.7 * u))
    # stars on short threads between
    for k, (x, y, dz) in enumerate(((0.2, 0, 0.25), (-0.2, 0, 0.3), (0, 0.2, 0.2), (0, -0.2, 0.33))):
        rod(f'st{k}', (x, y, -0.45), (x, y, -0.45 - dz), 0.003, TH, 4); star(f'star{k}', x, y, -0.45 - dz - 0.07, 0.07)
    join_all('t14_prop_mobile'); done('t14_prop_mobile')

def build_beanbag():
    fresh(); NV = tmat('BeanNavy', 'bean_navy', lambda: tex_fabric(128, (0.2, 0.28, 0.5), None, 71, weave=0.1), 0.95); PI_ = pmat('BeanPiping', (0.92, 0.86, 0.6), 0.8)
    CU = tmat('Cushion', 'cush', lambda: tex_fabric(128, (0.95, 0.7, 0.3), (0.98, 0.92, 0.8), 72, check=6), 0.9)
    BKc = pmat('BookCover', (0.75, 0.22, 0.2), 0.6); PG = pmat('BookPages', (0.97, 0.95, 0.9), 0.8)
    # the slouched bag: a fat blob pressed in at the seat, a raised back
    def P(u, v):
        a = 2 * math.pi * v; th = math.pi * u; r = 0.5; x = r * math.sin(th) * math.cos(a); y = r * math.sin(th) * math.sin(a); z = -r * math.cos(th)
        z = z * 0.55 + 0.28
        if z > 0.2: z -= 0.18 * max(0.0, -y / r + 0.3) * (1 - abs(x) / r)       # the seat pressed in (front -Y)
        z += 0.12 * max(0.0, y / r) ** 2 * (z > 0.15)                           # the back rises
        z = max(z, 0.0); return (x * 1.05, y, z)
    surf('bag', 24, 40, P, NV)
    torus('pipe', 0.5, 0.012, (0, 0, 0.3), PI_, maj=40, mino=5).scale = (1.05, 1, 0.6)
    o = box('cush', (0.42, 0.14, 0.32), (0.18, 0.18, 0.55), CU, bevel=0.06, segs=3); o.rotation_euler = (0.4, 0, -0.3)
    # the open book face-down on the floor beside it
    for s in (-1, 1): o = box(f'bc{s}', (0.16, 0.22, 0.012), (0.62 + s * 0.08, -0.35, 0.03), BKc, bevel=0.003, segs=1); o.rotation_euler = (0, s * 0.25, 0.3)
    o = box('pages', (0.28, 0.2, 0.02), (0.62, -0.35, 0.018), PG, bevel=0.003, segs=1); o.rotation_euler = (0, 0, 0.3)
    join_all('t14_prop_beanbag'); done('t14_prop_beanbag')

def build_rag_runner():
    """t14_prop_rag_runner: a rectangular woven rag rug 2.6 x 1.6, hit-and-miss stripes (short flecks of colour in each weft band),
    a darker border, cotton fringes at both short ends (origin centre)."""
    fresh(); R = rng(58)
    cols = [(0.70, 0.62, 0.50), (0.52, 0.26, 0.20), (0.38, 0.44, 0.52), (0.74, 0.68, 0.56), (0.56, 0.44, 0.30), (0.42, 0.48, 0.38)]
    def tex(W=512, H=320):
        img = Image.new('RGB', (W, H), (150, 130, 104)); d = ImageDraw.Draw(img); y = 0
        while y < H:
            bh = int(R.integers(5, 14)); c0 = cols[int(R.integers(0, len(cols)))]; x = 0
            while x < W:   # hit-and-miss: segments of the weft band in a neighbour colour
                sw = int(R.integers(10, 60)); c = c0 if R.random() < 0.7 else cols[int(R.integers(0, len(cols)))]; j = 0.88 + 0.2 * R.random()
                d.rectangle([x, y, x + sw, y + bh - 1], fill=tuple(int(255 * min(1, v * j)) for v in c)); x += sw
            d.line([(0, y + bh - 1), (W, y + bh - 1)], fill=(90, 74, 58), width=1); y += bh
        a = np.asarray(img).astype(np.float32) / 255; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        a = a * (0.9 + 0.1 * (np.sin(xx * 1.6) * 0.5 + 0.5))[..., None]                     # the warp threads
        b = ((xx < 14) | (xx > W - 15) | (yy < 10) | (yy > H - 11)).astype(np.float32)[..., None]
        return np.clip(a * (1 - 0.35 * b), 0, 1)
    M = tmat('RagRunner', 'ragrunner', tex, 0.98); FR = pmat('Fringe', (0.86, 0.82, 0.72), 0.95)
    L, Wd = 2.6, 1.6
    o = box('rug', (L, Wd, 0.014), (0, 0, 0.007), M, bevel=0.004, segs=1)
    bm = bmesh.new(); bm.from_mesh(o.data); lay = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops: c = l.vert.co; l[lay].uv = (c.x / L + 0.5, c.y / Wd + 0.5)
    bm.to_mesh(o.data); bm.free()
    for s in (-1, 1):
        for k in range(22):
            y = -Wd / 2 + 0.05 + k * (Wd - 0.1) / 21; rod(f'fr{s}{k}', (s * L / 2, y, 0.006), (s * (L / 2 + 0.07 + 0.015 * math.sin(k * 2.3)), y + 0.01 * math.sin(k), 0.003), 0.006, FR, 4)
    join_all('t14_prop_rag_runner'); done('t14_prop_rag_runner')

ALL = {'t14_prop_pot_rack': build_pot_rack, 't14_prop_hutch': build_hutch, 't14_prop_jar_shelf': build_jar_shelf, 't14_prop_rag_rug': build_rag_rug, 't14_prop_rag_runner': build_rag_runner,
       't14_prop_log_basket': build_log_basket, 't14_prop_kid_desk': build_kid_desk, 't14_prop_mobile': build_mobile, 't14_prop_beanbag': build_beanbag}
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if not a.startswith('-')] or list(ALL)
    for n in want: ALL[n]()
    print('STATS', STATS if 'STATS' in globals() else '')
