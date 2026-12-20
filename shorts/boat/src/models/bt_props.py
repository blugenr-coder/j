# bt_props: props and vehicles for "DAD'S NEW BOAT" (docs/SCRIPT.md), built with kit_v3 and exported through the QA gate.
# Doc (node names, empties, sizes, how the story animates them): docs/bt_assets_props.md
#
#   boat_new     bt_boat_new        Dad's new red sailboat; white hand-painted DANIEL on both sides (NameF / NameB decals),
#                                   Sail pivot (SailFull / SailSlack / SailFurled + boom), Tiller pivot, rail, deck spots
#   tarp         bt_boat_tarp       the big blue tarp over bt_boat_new (same origin): one thin cloth mesh with shape keys
#                                   Fold / Billow / Peel / Fly / FlapA / FlapB (glTF morph targets) under a Tarp pivot
#   boat_old     bt_boat_old        Dad's old teal fishing boat (wheelhouse, net pile, outboard), intact
#   boat_broken  bt_boat_broken     the same boat broken in two on the rocks: HalfStern / HalfBow pivots, splinters
#   oar          bt_oar             hand prop (Grip near the handle, blade down)
#   anchor       bt_anchor          iron anchor with a long rope run from the ring to a coil on the ground
#   rope_coil    bt_rope_coil       a coil of manila rope with a tail
#   rope_throw   bt_rope_throw      the rope Mia throws: 12 chained segments RopeSeg0..11 (rotate them), Grip at the top, EndSpot
#   rope_moor    bt_rope_moor       the line from the dock bollard to the boat's bow cleat, cut in the middle by the knife:
#                                   RopeDock / RopeBoat pivots, frayed ends hidden inside the rope until it is cut, CutPoint
#   knife        bt_knife           Dad's fishing knife (hand prop, blade down from the fist)
#   bowl         bt_name_bowl       the mayor's big glass bowl heaped with folded paper names (Grip, GripL, GripR)
#   pancakes     bt_pancakes        a tall pancake stack with butter and syrup on a plate
#   paint_can    bt_paint_can       open can of white paint with drips and a bail handle
#   brush        bt_paint_brush     paint brush with a white-paint tip (hand prop)
#   monster_back bt_monster_back    the sea monster's huge dark back with a Fin pivot and spine ridges
#   monster_eye  bt_monster_eye     one huge cream eye with a slit pupil in a dark mound, LidTop pivot to blink
#   monster_jaws bt_monster_jaws    the giant mouth rising out of the water: JawUpper / JawLower pivots, cream teeth
#   monster_shadow bt_monster_shadow the flat dark silhouette that glides under the boats (wider than the dock)
#   fish_crate   bt_fish_crate      slatted wooden crate on ice, heaped with fish;  crate  bt_crate  closed crate (the mayor's)
#   fish         bt_fish            one fish (hand prop, held by the tail)
#   lantern      bt_lantern         hand / hanging oil lantern (Glow glass);  lantern_post  bt_lantern_post  dock post + lantern
#   extras: ladder bt_ladder, key bt_boat_key, contract bt_contract, glasses bt_glasses, wallet bt_wallet, sign bt_sign_deal
# Run: python3 src/models/bt_props.py [names ...]      (no names = everything)
import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_v3 import *
from kit_v3 import _apply, _fixnormals, _flat, _smooth, _textured, _link
import numpy as np

GOLD, SILVER, BLACK = '#EDA617', '#C8CDD3', '#202124'
ROPE = '#D6B77A'; ROPE_D = '#B8955A'
IRON = '#3A4149'
MONSTER = '#1E3640'; MONSTER_D = '#162A33'; TEETH = '#EFE6C9'
WATERLINE_NEW, WATERLINE_OLD = 0.60, 0.55

# ===================================================================================================== generic builders
def _mesh_obj(name, verts, faces, mats, mi=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in verts], [], faces); me.update()
    for m in mats: me.materials.append(m)
    if mi is not None:
        for p, k in zip(me.polygons, mi): p.material_index = k
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); _fixnormals(o); return o

def loft(name, xs, ring_fn, mats, edge_mi, cap_mi=0, notch=None, flat=True):
    """A hull-like solid: one closed ring of (y, z) points per station x (same count everywhere). edge_mi[k] = material
    index of the band between ring points k and k+1. Both ends are capped (cap_mi); notch = ring indices of a quad that
    closes a deck well at the ends (a separate coplanar face, no overlap)."""
    R = [ring_fn(x) for x in xs]; n = len(R[0]); V = []; F = []; MI = []
    for x, ring in zip(xs, R):
        for (y, z) in ring: V.append((x, y, z))
    for s in range(len(xs) - 1):
        for k in range(n):
            a, b = s * n + k, s * n + (k + 1) % n
            F.append((a, b, b + n, a + n)); MI.append(edge_mi[k])
    last = (len(xs) - 1) * n
    for base in (0, last):
        ring = list(range(base, base + n))
        if notch:
            main = [i for i in ring if (i - base) not in notch[1:-1]]
            F.append(tuple(main)); MI.append(cap_mi); F.append(tuple(base + i for i in notch)); MI.append(cap_mi)
        else:
            F.append(tuple(ring)); MI.append(cap_mi)
    o = _mesh_obj(name, V, F, mats, MI)
    if flat: _flat(o)
    if any(_textured(m) for m in mats): uvbox(o)
    return o

def lathe(name, prof, mats, band_mi, loc=(0, 0, 0), segs=32, smooth=20):
    """A solid of revolution about Z: prof = [(r, z), ...] from the axis round to the axis; band_mi[i] = material of the
    band between prof[i] and prof[i+1]. Points with r == 0 are single axis vertices (fans, no degenerate quads)."""
    V = []; idx = []
    for (r, z) in prof:
        if r < 1e-6: idx.append([len(V)]); V.append((0, 0, z))
        else:
            idx.append(list(range(len(V), len(V) + segs)))
            for k in range(segs): a = 2 * PI * k / segs; V.append((r * math.cos(a), r * math.sin(a), z))
    F = []; MI = []
    for i in range(len(prof) - 1):
        A, B = idx[i], idx[i + 1]
        for k in range(segs):
            k2 = (k + 1) % segs
            if len(A) == 1 and len(B) == 1: continue
            if len(A) == 1: F.append((A[0], B[k], B[k2]))
            elif len(B) == 1: F.append((A[k], A[k2], B[0]))
            else: F.append((A[k], A[k2], B[k2], B[k]))
            MI.append(band_mi[i])
    o = _mesh_obj(name, V, F, mats, MI); o.location = loc; _smooth(o, smooth); return o

def sheet(name, shapes, nu, nv, t, mats, mi_fn=None, smooth=40):
    """A thin closed cloth solid over a (u, v) grid. shapes = [(key name, fn(u, v) -> (x, y, z))], the first is the Basis;
    the others become shape keys (glTF morph targets). Each shape is offset +-t/2 along its own surface normal, so the
    thickness stays right in every key. mi_fn(i, j, side) -> material index ('top' | 'bot' | 'edge')."""
    def grid(fn):
        G = np.array([[fn(i / nu, j / nv) for j in range(nv + 1)] for i in range(nu + 1)], float)
        du = np.gradient(G, axis=0); dv = np.gradient(G, axis=1); N = np.cross(du, dv)
        N /= np.maximum(1e-9, np.linalg.norm(N, axis=2))[..., None]
        return np.concatenate([(G + N * t / 2).reshape(-1, 3), (G - N * t / 2).reshape(-1, 3)])
    W = nv + 1; off = (nu + 1) * W; id_ = lambda i, j: i * W + j
    F = []; MI = []; mi_fn = mi_fn or (lambda i, j, s: 0)
    for i in range(nu):
        for j in range(nv):
            F.append((id_(i, j), id_(i + 1, j), id_(i + 1, j + 1), id_(i, j + 1))); MI.append(mi_fn(i, j, 'top'))
            F.append((off + id_(i, j), off + id_(i, j + 1), off + id_(i + 1, j + 1), off + id_(i + 1, j))); MI.append(mi_fn(i, j, 'bot'))
    border = [(i, 0) for i in range(nu)] + [(nu, j) for j in range(nv)] + [(i, nv) for i in range(nu, 0, -1)] + [(0, j) for j in range(nv, 0, -1)]
    for k in range(len(border)):
        a = id_(*border[k]); b = id_(*border[(k + 1) % len(border)])
        F.append((a, off + a, off + b, b)); MI.append(mi_fn(*border[k], 'edge'))
    base = grid(shapes[0][1])
    o = _mesh_obj(name, base, F, mats, MI)
    me = o.data; order = [tuple(v.co) for v in me.vertices]   # from_pydata keeps the vertex order
    o.shape_key_add(name='Basis')
    for kname, fn in shapes[1:]:
        P = grid(fn); k = o.shape_key_add(name=kname, from_mix=False)
        k.value = 0.0
        for vi, p in enumerate(P): k.data[vi].co = Vector(p)
    _smooth(o, smooth); return o

def half_ellipsoid(name, r, scale, loc, keep, mat_out, mat_cut, segs=48, cut=0.0, rings=16):
    """A half ellipsoid: a lathe dome (pole fan, no slivers) with a flat cut face in mat_cut (index 1), turned so the
    dome points to keep ('+z', '-z', '+y', '-y'), then scaled. The cut plane passes through loc."""
    prof = [(r * math.sin(PI / 2 * k / rings), r * math.cos(PI / 2 * k / rings)) for k in range(rings + 1)] + [(0, 0)]
    o = lathe(name, prof, [mat_out, mat_cut], [0] * rings + [1], segs=segs, smooth=30)
    rot = {'+z': (0, 0, 0), '-z': (PI, 0, 0), '+y': (-PI / 2, 0, 0), '-y': (PI / 2, 0, 0)}[keep]
    o.rotation_euler = rot; _apply(o); o.scale = scale; _apply(o); o.location = loc; return o

def _half_ellipsoid_bisect(name, r, scale, loc, keep, mat_out, mat_cut, segs=48, cut=0.0):
    """An ellipsoid cut by the plane <axis> = cut (local), keeping the side keep = '+y' / '-y' / '+z' / '-z'. The cut is
    filled with one flat face in mat_cut (the mouth roof, an eyelid underside)."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=segs // 2, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
    ax = {'y': 1, 'z': 2}[keep[1]]; sgn = 1 if keep[0] == '+' else -1
    no = [0, 0, 0]; no[ax] = 1; co = [0, 0, 0]; co[ax] = cut
    res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no,
                                 clear_inner=(sgn > 0), clear_outer=(sgn < 0))
    edges = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    f = bmesh.ops.contextual_create(bm, geom=edges)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(mat_out); me.materials.append(mat_cut)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); _fixnormals(o)
    for p in me.polygons:
        p.material_index = 1 if abs(p.normal[ax]) > 0.999 and p.area > 0.05 * max(scale) ** 2 * r * r else 0
    _smooth(o, 60); o.location = loc; return o

def parent_to(objs, piv):
    for o in objs:
        mw = o.matrix_world.copy(); o.parent = piv; o.matrix_world = mw

def clamp01(x): return max(0.0, min(1.0, x))

# ===================================================================================================== hulls
class Hull:
    """Hull lines in Blender units. Bow at +X, the FRONT side (-Y) is the side a camera sees in the QA front view."""
    def __init__(s, X0, X1, W, xm0, xm1, zg0, sheer, zc0, bow_rise, t=0.08, well=0.42, stern_in=0.12):
        s.X0, s.X1, s.Wm, s.xm0, s.xm1, s.zg0, s.sheer, s.zc0, s.bow_rise, s.t, s.well, s.stern_in = X0, X1, W, xm0, xm1, zg0, sheer, zc0, bow_rise, t, well, stern_in
    def fb(s, x): return clamp01((x - s.xm1) / (s.X1 - s.xm1))          # 0 at the end of the flat mid body, 1 at the stem
    def fs(s, x): return clamp01((s.xm0 - x) / (s.xm0 - s.X0))          # 0 .. 1 toward the transom
    def W(s, x):
        if x > s.xm1: f = s.fb(x); return max(0.12, s.Wm * (1 - f * f))
        return s.Wm - s.stern_in * s.fs(x)
    def Wc(s, x):
        if x > s.xm1: return s.W(x) * (1 - 0.35 * s.fb(x))
        return s.W(x) - 0.04 * s.fs(x)
    def zg(s, x): return s.zg0 + s.sheer * clamp01((x - (s.xm1 - 0.5)) / (s.X1 - s.xm1 + 0.5)) ** 2 + 0.06 * s.fs(x)
    def zc(s, x): return s.zc0 + s.bow_rise * 0.62 * s.fb(x) ** 2 + 0.05 * s.fs(x)
    def zk(s, x): return s.bow_rise * s.fb(x) ** 2.2 + 0.12 * clamp01((s.xm0 - 0.2 - x) / (s.xm0 - 0.2 - s.X0))
    def zd(s, x): return s.zg(x) - s.well
    def tt(s, x): return min(s.t, 0.45 * s.W(x))
    def ring(s, x):
        W, Wc, zg, zc, zk, zd, t = s.W(x), s.Wc(x), s.zg(x), s.zc(x), s.zk(x), s.zd(x), s.tt(x); Wk = min(0.2, Wc * 0.45)
        return [(-W, zg), (-Wc, zc), (-Wk, zk), (Wk, zk), (Wc, zc), (W, zg), (W - t, zg), (W - t, zd), (-(W - t), zd), (-(W - t), zg)]
    EDGE = ['TOP', 'BOT', 'BOT', 'BOT', 'TOP', 'CAP', 'IN', 'DECK', 'IN', 'CAP']
    def build(s, name, xs, M, cap='TOP'):
        keys = list(M.keys()); mats = [M[k] for k in keys]
        return loft(name, xs, s.ring, mats, [keys.index(k) for k in s.EDGE], keys.index(cap), notch=[5, 6, 7, 8, 9, 0])

def gunwale_line(h, xs, side, dz=0.0, dy=0.0, inner=False):
    return [(x, side * (h.W(x) - (h.tt(x) / 2 if inner else 0) + dy), h.zg(x) + dz) for x in xs]

def name_texture(path, word, bg, fg='#FFFFFF', W=1024, H=256, seed=3, bands=8, drips='DNE'):
    """Hand-painted letters: Inter Black, each letter a little rotated and lifted, fitted into 90% x 62% of the band
    (centred, upper part), white paint drips running straight down from the bottom of some letters (the ones in
    `drips`). The background is the hull colour, so the opaque decal melts into the hull. bands > 1 stacks copies
    vertically (the gate's 8x8 grunge measure needs an even texture); the decal maps band 0 (the top rows)."""
    from PIL import Image, ImageDraw, ImageFont
    rng = random.Random(seed); fp = os.path.join(ROOT, 'fonts', 'Inter-Black.otf'); size = 400; f = ImageFont.truetype(fp, size)
    big = Image.new('L', (size * (len(word) + 2), size * 2), 0); x = size // 2; boxes = []
    for c in word:
        L = Image.new('L', (size * 2, size * 2), 0); ImageDraw.Draw(L).text((size // 2, size // 2), c, font=f, fill=255)
        L = L.rotate(rng.uniform(-4, 4), resample=Image.BICUBIC, center=(size, size)); bb = L.getbbox(); g = L.crop(bb)
        y = size // 2 + int(rng.uniform(-0.03, 0.03) * size); big.paste(255, (x, y), g); boxes.append((x, y, x + g.width, y + g.height))
        x += g.width + int(size * 0.07)
    ub = big.getbbox(); big = big.crop(ub); k = min(W * 0.9 / big.width, H * 0.62 / big.height)
    big = big.resize((int(big.width * k), int(big.height * k)), Image.LANCZOS)
    ox, oy = (W - big.width) // 2, int(H * 0.1)
    mask = Image.new('L', (W, H), 0); mask.paste(big, (ox, oy)); d = ImageDraw.Draw(mask); M = np.asarray(mask)
    for c, (x0, y0, x1, y1) in zip(word, boxes):
        if c not in drips: continue
        X0, X1 = ox + (x0 - ub[0]) * k, ox + (x1 - ub[0]) * k; Yb = oy + (y1 - ub[1]) * k
        for _ in range(rng.randint(1, 2)):
            for _try in range(40):     # a column where the letter is solid at its bottom edge
                dx = rng.uniform(X0 + 4, X1 - 4); yb = int(min(H - 1, Yb - 3))
                col = M[max(0, yb - 12):yb, int(dx)]
                if col.size and col.max() > 200: break
            yb = max(i for i in range(max(0, int(Yb) - 30), min(H, int(Yb) + 2)) if M[i, int(dx)] > 128) if M[max(0, int(Yb) - 30):int(Yb) + 2, int(dx)].max() > 128 else Yb
            ln = rng.uniform(0.05, 0.13) * H; r = rng.uniform(6.5, 9.0)
            d.polygon([(dx - r * 1.6, yb - 3), (dx + r * 1.6, yb - 3), (dx + r, yb + r), (dx - r, yb + r)], fill=255)
            d.rounded_rectangle([dx - r, yb - 2 * r, dx + r, yb + ln], radius=r, fill=255); d.ellipse([dx - r * 1.2, yb + ln - r * 1.0, dx + r * 1.2, yb + ln + r * 1.4], fill=255)
    im = Image.composite(Image.new('RGB', (W, H), fg), Image.new('RGB', (W, H), bg), mask)
    if bands > 1:
        S2 = Image.new('RGB', (W, H * bands))
        for kk in range(bands): S2.paste(im, (0, H * kk))
        im = S2
    im.save(path); return path

# ===================================================================================================== Dad's new boat
NB = Hull(X0=-2.9, X1=3.1, W=1.1, xm0=-2.0, xm1=1.0, zg0=1.55, sheer=0.32, zc0=0.62, bow_rise=0.85)
NB_XS = [-2.9, -2.6, -2.3, -2.0, -1.0, 0.0, 0.5, 1.0, 1.35, 1.7, 2.05, 2.4, 2.65, 2.85, 3.0, 3.1]
NB_MAST_X, NB_BOOM_Z, NB_MAST_TOP = 0.9, 3.0, 5.9
HULL_RED, HULL_BOT = '#C8352E', '#24313B'

def boat_new():
    reset(); h = NB
    M = dict(TOP=mat('HullRed', HULL_RED, 0.45), BOT=mat('HullBottom', HULL_BOT, 0.5), CAP=mat('GunwaleWood', '#8A5A34', 0.5),
             IN=mat('BulwarkIn', '#F1ECE0', 0.5), DECK=rmat('WoodPlanks', '#B98A5A', 'DeckPlanks'))
    wood, dark, white, cream = mat('Wood', '#C9A26B', 0.5), mat('Fitting', '#2E3236', 0.4), mat('White', '#F4F2EC', 0.45), mat('Sail', '#F4EFE0', 0.6)
    seam, rope, red = mat('SailSeam', '#D9CFB6', 0.6), mat('Rope', ROPE, 0.7), mat('PennantRed', '#D8312A', 0.5)
    hull = h.build('Hull', NB_XS, M)
    P = []
    # rub rails (embedded half in the hull side) and the guard rail (posts on the gunwale cap + one top tube round the bow)
    xs = [x for x in np.linspace(-2.88, 3.0, 40)]
    for sd in (-1, 1): P.append(tube('RubRail', gunwale_line(h, xs, sd, dz=-0.05, dy=0.012), 0.05, M['CAP'], sides=16, smooth=False))
    for sd in (-1, 1): P.append(tube('BootStripe', [(x, sd * (h.Wc(x) + 0.004), h.zc(x) + 0.03) for x in xs], 0.028, white, sides=16, smooth=False))
    post_x = list(np.arange(-2.55, 2.5, 0.56))
    for sd in (-1, 1):
        for x in post_x:
            P.append(part('RailPost', (0.07, 0.07, 0.52), (x, sd * (h.W(x) - h.tt(x) / 2), h.zg(x) + 0.25), white))
    rx = list(np.linspace(-2.55, 2.5, 14))
    pts = [(x, -(h.W(x) - h.tt(x) / 2), h.zg(x) + 0.5) for x in rx] + [(2.72, -0.32, h.zg(2.72) + 0.5), (2.84, 0, h.zg(2.84) + 0.5), (2.72, 0.32, h.zg(2.72) + 0.5)] + \
          [(x, (h.W(x) - h.tt(x) / 2), h.zg(x) + 0.5) for x in rx[::-1]]
    P.append(tube('RailTop', pts, 0.032, white, sides=16, smooth=False))
    for x in (2.72, 2.84):     # pulpit posts at the bow
        for sd in ((-1, 1) if x < 2.8 else (0,)):
            y = sd * 0.32 if sd else 0; P.append(part('PulpitPost', (0.06, 0.06, 0.52), (x, y, h.zg(x) + 0.25), white))
    # deck fittings
    sx = -2.45; sw = 2 * (h.W(sx) - h.tt(sx)) + 0.004
    P.append(part('SeatAft', (0.42, sw, 0.42), (sx, 0, h.zd(sx) + 0.2), wood))
    P.append(part('Hatch', (0.9, 0.9, 0.12), (-0.9, 0, h.zd(-0.9) + 0.05), mat('HatchWood', '#9C6B3C', 0.5), bevel=0.015))
    P.append(part('HatchHandle', (0.3, 0.05, 0.05), (-0.9, 0, h.zd(-0.9) + 0.12), dark))
    cx = 2.4; cz = h.zd(cx)
    P += [part('CleatBase', (0.34, 0.08, 0.06), (cx, 0, cz + 0.02), dark), part('CleatTop', (0.44, 0.07, 0.05), (cx, 0, cz + 0.07), dark)]
    for i in range(3):
        P.append(torus('Coil', 0.26 - i * 0.015, 0.035, (1.65, 0.38, h.zd(1.65) + 0.03 + i * 0.06), rope))
    # mast, masthead, pennant, shrouds + forestay
    zd_m = h.zd(NB_MAST_X)
    P.append(cyl('Mast', 0.085, NB_MAST_TOP - zd_m + 0.01, (NB_MAST_X, 0, (NB_MAST_TOP + zd_m - 0.01) / 2), wood, verts=32))
    P.append(part('Masthead', (0.2, 0.12, 0.1), (NB_MAST_X, 0, NB_MAST_TOP), dark))
    P.append(prism('Pennant', [(0, 0), (-0.55, 0.12), (0, 0.25)], 0.012, (NB_MAST_X - 0.08, 0, NB_MAST_TOP + 0.02), red))
    for sd in (-1, 1):
        P.append(tube('Shroud', [(NB_MAST_X, sd * 0.06, NB_MAST_TOP - 0.15), (NB_MAST_X - 0.05, sd * (h.W(NB_MAST_X) - 0.03), h.zg(NB_MAST_X) + 0.02)], 0.012, dark, sides=16, smooth=False))
    P.append(tube('Forestay', [(NB_MAST_X + 0.06, 0, NB_MAST_TOP - 0.12), (2.86, 0, h.zg(2.86) + 0.08)], 0.012, dark, sides=16, smooth=False))
    join('Boat', [hull] + P)
    # the name, painted on both sides (opaque decal 2 mm proud, background = hull red)
    tex = name_texture(os.path.join(TEX, 'bt_name_daniel.png'), 'DANIEL', HULL_RED)
    nm = imat('NamePaint', tex, rough=0.45)
    for nme, sd in (('NameF', '-Y'), ('NameB', '+Y')):
        d = decal(nme, 2.7, 0.675, (-0.5, h.Wm * (-1 if sd == '-Y' else 1), 1.07), nm, normal=sd)
        uvl = d.data.uv_layers[0]
        for i, uvp in enumerate([(0, 1 - 1 / 8), (1, 1 - 1 / 8), (1, 1), (0, 1)]): uvl.data[i].uv = uvp   # band 0 (top rows)
    # Sail pivot at the gooseneck: boom + three sail states (the story shows one at a time)
    gx, gz = NB_MAST_X, NB_BOOM_Z; sp = empty('Sail', (gx, 0, gz))
    boom = cyl('Boom', 0.065, 3.3, (gx - 0.1 - 1.65, 0, gz), wood, verts=24, rot=(0, PI / 2, 0))
    jaw = part('BoomJaw', (0.22, 0.1, 0.1), (gx - 0.08, 0, gz), dark)
    parent_to([join('Boom', [boom, jaw])], sp)
    furl = [tube('Furl', [(gx - 0.15, 0, gz + 0.12), (-2.2, 0, gz + 0.12)], 0.1, cream, sides=16, smooth=False)]
    for fx in (0.3, -0.5, -1.3, -2.0): furl.append(cyl('Tie', 0.115, 0.05, (fx, 0, gz + 0.12), mat('Tie', '#3A6FB0', 0.5), rot=(0, PI / 2, 0)))
    group('SailFurled', furl, parent=sp, loc=(gx, 0, gz))
    tack, clew, head = (gx - 0.12, gz + 0.09), (-2.3, gz + 0.09), (gx - 0.12, NB_MAST_TOP - 0.25)
    def sailfn(belly, side=1):
        def f(u, v):     # u along the foot (tack -> clew), v up the luff; 0.3 headboard at the top
            x0 = tack[0] + (clew[0] - tack[0]) * u * (1 - v) - 0.3 * u * v
            z = tack[1] + (head[1] - tack[1]) * v + (clew[1] - tack[1]) * (1 - v) * u
            y = side * belly * math.sin(PI * u) * (0.35 + 0.65 * math.sin(PI * min(1, v * 1.1 + 0.05))) * (1 - 0.7 * v)
            return (x0, y, z)
        return f
    mi = lambda i, j, s: 1 if (s != 'edge' and j in (4, 8)) else 0
    group('SailFull', [sheet('SailFullSheet', [('Basis', sailfn(0.55))], 8, 12, 0.03, [cream, seam], mi)], parent=sp, loc=(gx, 0, gz))
    group('SailSlack', [sheet('SailSlackSheet', [('Basis', sailfn(0.1, -1))], 8, 12, 0.03, [cream, seam], mi)], parent=sp, loc=(gx, 0, gz))
    # Tiller pivot at the rudder stock (rotate about Z): rudder blade, stock, gudgeons, tiller arm
    X0 = h.X0; tz = h.zg(X0) + 0.12
    T = [part('RudderBlade', (0.44, 0.07, 1.05), (X0 - 0.32, 0, 0.62), wood, bevel=0.01),
         cyl('RudderStock', 0.045, tz - 0.08 + 0.03, (X0 - 0.12, 0, (tz + 0.08) / 2), dark, verts=24),
         part('TillerBar', (1.35, 0.075, 0.075), (X0 - 0.12 + 0.62, 0, tz), wood, bevel=0.01),
         part('TillerGrip', (0.2, 0.09, 0.09), (X0 + 1.1, 0, tz), mat('Grip', '#2E3236', 0.6))]
    for gz2 in (0.35, 1.0): T.append(part('Gudgeon', (0.16, 0.12, 0.07), (X0 - 0.07, 0, gz2), dark))
    group('Tiller', T, loc=(X0 - 0.12, 0, tz))
    # story spots (Blender Z-up; three.js y = Blender z)
    W = h.Wm
    for nme, loc in (('Waterline', (0, 0, WATERLINE_NEW)), ('DeckSpot', (0.1, 0, h.zd(0.1))), ('DeckSpot2', (-1.6, 0.35, h.zd(-1.6))),
                     ('TillerSpot', (-1.55, 0, h.zd(-1.55))), ('RailSpotF', (0.3, -(W - 0.35), h.zd(0.3))), ('RailSpotB', (0.3, W - 0.35, h.zd(0.3))),
                     ('ClimbSpotF', (-0.2, -(W + 0.35), WATERLINE_NEW)), ('ClimbSpotB', (-0.2, W + 0.35, WATERLINE_NEW)),
                     ('CleatBow', (cx, 0, cz + 0.1)), ('PaintSpotF', (-0.5, -W, 1.07)), ('NameSpotF', (-0.5, -W - 0.002, 1.07)),
                     ('NameSpotB', (-0.5, W + 0.002, 1.07)), ('MastTop', (NB_MAST_X, 0, NB_MAST_TOP)), ('BowTip', (h.X1, 0, h.zg(h.X1))),
                     ('SternTip', (h.X0, 0, h.zg(h.X0))), ('LadderFootF', (-0.5, -(W + 0.9), 0.0))):
        empty(nme, loc)
    scale_check(); return export('bt_boat_new')

# ----------------------------------------------------------------------------------------------- the tarp (shape keys)
def tarp():
    """Draped over bt_boat_new (same origin): hem 7 cm outside the hull, over the rail, a tent ridge along the furled boom,
    end flaps closing the stern and the bow. Keys: Fold (front side rolled up over the painting area), Billow (wind under
    the front side), Peel (front half flipped over the ridge), Fly (free sheet 3-4 u up), FlapA / FlapB (ripple, add on Fly)."""
    reset(); h = NB
    blue, hem = mat('TarpBlue', '#1F6FD8', 0.65), mat('TarpHem', '#1652A8', 0.65)
    XA, XB, UE = h.X0 - 0.07, h.X1 + 0.07, 0.07
    ridge0 = NB_BOOM_Z + 0.38
    def zr(x):
        if x <= NB_MAST_X: return ridge0
        f = (x - NB_MAST_X) / (h.X1 - NB_MAST_X); return ridge0 + (h.zg(h.X1) + 0.62 - ridge0) * clamp01(f)
    def poly(x):
        xc = max(h.X0, min(h.X1, x)); W, zg = h.W(xc), h.zg(xc); zh = max(0.68, h.zc(xc) + 0.06)
        so = W + 0.1
        return [(-(W + 0.085), zh), (-so, zg + 0.03), (-so, zg + 0.58), (0.0, zr(xc)), (so, zg + 0.58), (so, zg + 0.03), (W + 0.085, zh)]
    def along(pts, s):     # point + outward normal (2D) at arc length s
        L = [0.0]
        for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a, b))
        s = max(0.0, min(L[-1], s))
        for k in range(len(pts) - 1):
            if s <= L[k + 1] + 1e-9:
                a, b = pts[k], pts[k + 1]; f = (s - L[k]) / max(1e-9, L[k + 1] - L[k]); ty, tz = (b[0] - a[0]) / (L[k + 1] - L[k]), (b[1] - a[1]) / (L[k + 1] - L[k])
                return (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), (-tz, ty), k, f
        return pts[-1], (0, 1), len(pts) - 2, 1.0
    def plen(pts): return sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))
    def xmap(u):
        if u < UE: f = (UE - u) / UE; return XA - 0.03 * f, f
        if u > 1 - UE: f = (u - (1 - UE)) / UE; return XB + 0.03 * f, f
        return XA + (XB - XA) * (u - UE) / (1 - 2 * UE), 0.0
    def draped(u, v):
        x, f = xmap(u); pts = poly(x); L = plen(pts); (y, z), n, k, _ = along(pts, v * L)
        if k == 2 or k == 3:          # sag between the shoulder and the ridge
            a, b = pts[k], pts[k + 1]; s = math.dist(pts[k], (y, z)) / math.dist(a, b); d = 0.07 * math.sin(PI * s)
            y -= n[0] * d; z -= n[1] * d
        if k == 0 or k == 5:          # the side panels hang in shallow folds between tie points
            d = 0.025 * abs(math.sin(5 * PI * u)); y += n[0] * d; z += n[1] * d
        if f > 0:                     # end flap: the section is pulled down into a curtain over the open end
            zlow = 0.95 + 0.25 * (1 - abs(y) / 1.3)
            z = z - f * (z - zlow) * 0.85
        return (x, y, z)
    def fold(u, v):
        x, f = xmap(u); p = draped(u, v)
        w = clamp01(min(x + 1.9, 0.9 - x) / 0.45) if -1.9 < x < 0.9 else 0.0
        w = 0.5 - 0.5 * math.cos(PI * w)
        pts = poly(x); L = plen(pts); s = v * L; s_top = math.dist(pts[0], pts[1]) + math.dist(pts[1], pts[2])
        if w <= 0 or s >= s_top or f > 0: return p
        s2 = s_top + (s_top - s) * 0.92; (y, z), n, k, _ = along(pts, s2)
        y += n[0] * (0.035 + 0.02 * (s_top - s)); z += n[1] * (0.035 + 0.02 * (s_top - s))
        return (p[0], p[1] + (y - p[1]) * w, p[2] + (z - p[2]) * w)
    def lift(u, v):     # a narrow flap propped up and out (Dad works under it); the letters stay hidden behind him
        x, f = xmap(u); p = draped(u, v)
        if f > 0 or not (-1.75 < x < -0.65): return p
        w = math.sin(PI * (x + 1.75) / 1.1) ** 1.5
        pts = poly(x); L = plen(pts); s = v * L; s_top = math.dist(pts[0], pts[1])
        if s >= s_top: return p
        k = 1 - s / s_top                      # 1 at the hem .. 0 at the gunwale
        return (p[0], p[1] - w * 0.6 * k ** 1.3, p[2] + w * 0.42 * k ** 1.1)
    def billow(u, v):
        x, y, z = draped(u, v); wave = 0.8 + 0.2 * math.sin(3 * PI * u + 0.7)
        if v < 0.5: d = 0.45 * math.sin(PI * min(1, v / 0.5)) * wave; lift = 0.4 * (1 - v / 0.3) if v < 0.3 else 0
        else: d = 0.12 * math.sin(PI * (v - 0.5) / 0.5) * wave; lift = 0
        pts = poly(x); _, n, _, _ = along(pts, v * plen(pts))
        return (x, y + n[0] * d - 0.15 * lift, z + n[1] * d + lift)
    def peel(u, v):
        x, y, z = draped(u, v)
        if v >= 0.5: return (x, y, z)
        a = -2.5 * (0.88 + 0.12 * math.sin(2 * PI * u + 0.4)); r0 = zr(max(h.X0, min(h.X1, x)))
        yy, zz = y, z - r0; y2 = yy * math.cos(a) - zz * math.sin(a); z2 = yy * math.sin(a) + zz * math.cos(a)
        d = 0.25 * math.sin(PI * v / 0.5) * math.sin(PI * clamp01(u)) ; return (x, y2 - d * 0.5, z2 + r0 + d)
    WT = 5.2
    def fly(u, v):
        x = XA + (XB - XA) * u
        return (x * 0.95, (v - 0.5) * WT, 3.6 + 0.75 * math.sin(PI * v) - 0.35 * math.sin(PI * u) + 0.25 * math.sin(2 * PI * (u * 1.5 + v * 0.5)))
    def flap(ph):
        def f(u, v):
            x, y, z = draped(u, v); e = 0.35 + 0.65 * abs(2 * v - 1)
            return (x, y, z + 0.45 * e * math.sin(2 * PI * (1.3 * u + 0.6 * v) + ph))
        return f
    NU, NV = 56, 34
    def mi(i, j, s):
        return 1 if (s == 'edge' or j < 2 or j >= NV - 2 or i < 1 or i >= NU - 1) else 0
    piv = empty('Tarp', (0, 0, 0))
    o = sheet('TarpCloth', [('Basis', draped), ('Fold', fold), ('Lift', lift), ('Billow', billow), ('Peel', peel), ('Fly', fly), ('FlapA', flap(0.0)), ('FlapB', flap(PI / 2))],
              NU, NV, 0.018, [blue, hem], mi, smooth=40)
    parent_to([o], piv)
    scale_check(); return export('bt_boat_tarp')

# ===================================================================================================== Dad's old boat
OB = Hull(X0=-2.3, X1=2.4, W=0.95, xm0=-1.6, xm1=0.7, zg0=1.3, sheer=0.26, zc0=0.56, bow_rise=0.7, well=0.38, stern_in=0.1)
OB_XS = [-2.3, -2.0, -1.6, -0.8, 0.0, 0.15, 0.7, 1.05, 1.4, 1.75, 2.0, 2.2, 2.33, 2.4]

def old_parts(h, xs_stern, xs_bow, broken=False):
    M = dict(TOP=mat('HullTeal', '#3B8D95', 0.5), BOT=mat('HullBottomOld', '#6A3F2E', 0.55), CAP=mat('CapCream', '#E6DFCD', 0.5),
             IN=mat('BulwarkInOld', '#D9D1BF', 0.55), DECK=rmat('WoodPlanks', '#9C6B3C', 'DeckOld'), BRK=mat('BrokenWood', '#5A3D26', 0.7))
    cream, roofc, glassm, dark = mat('Cabin', '#ECE6D8', 0.5), mat('CabinRoof', '#B8432F', 0.5), glass('CabinGlass'), mat('OldFitting', '#33373C', 0.5)
    net, flt, wood = mat('Net', '#3E7A4E', 0.8), mat('NetFloat', '#F08A24', 0.45), mat('PatchWood', '#B98A5A', 0.6)
    keys = list(M.keys()); mats = [M[k] for k in keys]; emi = [keys.index(k) for k in h.EDGE]
    S = []; B = []
    if broken:
        S.append(loft('HullStern', xs_stern, h.ring, mats, emi, keys.index('BRK'), notch=[5, 6, 7, 8, 9, 0]))
        B.append(loft('HullBow', xs_bow, h.ring, mats, emi, keys.index('BRK'), notch=[5, 6, 7, 8, 9, 0]))
        # caps: the transom and stem ends back to hull colour (only the broken face is dark wood)
        for o, end in ((S[0], 0), (B[0], 1)):
            for p in o.data.polygons:
                if p.material_index == keys.index('BRK') and ((end == 0 and p.center.x < h.X0 + 0.01) or (end == 1 and p.center.x > h.X1 - 0.01)):
                    p.material_index = keys.index('TOP')
        rng = random.Random(7); xc = xs_stern[-1]
        for side_objs, sgn in ((S, 1), (B, -1)):        # splinters stick out of each broken face
            for k in range(14):
                t = k / 13.0; ring = h.ring(xc); a = ring[int(t * 4.999)]; b = ring[int(t * 4.999) + 1]; f = t * 4.999 % 1
                y, z = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f; ln = rng.uniform(0.12, 0.42)
                m = M['TOP'] if rng.random() < 0.5 else M['BRK']
                sp = part('Splinter', (ln, 0.05, rng.uniform(0.05, 0.1)), (xc + sgn * (ln / 2 - 0.04), y * 0.96, z),
                          m, rot=(rng.uniform(-0.3, 0.3), rng.uniform(-0.25, 0.25), rng.uniform(-0.3, 0.3)))
                side_objs.append(sp)
    else:
        S.append(h.build('Hull', xs_stern, M))
    xs = list(np.linspace(h.X0 + 0.02, h.X1 - 0.08, 32))
    for sd in (-1, 1):
        for grp, lo, hi in (((S, -9, xs_stern[-1] - 0.03), (B, xs_bow[0] + 0.03, 9)) if broken else ((S, -9, 9),)):
            seg = [x for x in xs if lo <= x <= hi]
            if len(seg) >= 2: grp.append(tube('RubRailOld', gunwale_line(h, seg, sd, dz=-0.05, dy=0.012), 0.045, M['CAP'], sides=16, smooth=False))
    # wheelhouse (stern half)
    wx = -0.95; wz = h.zd(wx)
    S += [part('Wheelhouse', (1.1, 1.3, 1.15), (wx, 0, wz + 0.565), cream, bevel=0.02),
          part('CabinRoof', (1.32, 1.5, 0.1), (wx, 0, wz + 1.17), roofc, bevel=0.015),
          part('CabinWinF', (0.04, 0.42, 0.38), (wx + 0.56, -0.27, wz + 0.8), glassm), part('CabinWinF2', (0.04, 0.42, 0.38), (wx + 0.56, 0.27, wz + 0.8), glassm),
          part('CabinWinS', (0.6, 0.04, 0.34), (wx + 0.05, -0.66, wz + 0.8), glassm), part('CabinWinS2', (0.6, 0.04, 0.34), (wx + 0.05, 0.66, wz + 0.8), glassm),
          part('CabinDoor', (0.04, 0.5, 0.85), (wx - 0.56, 0, wz + 0.44), mat('CabinDoor', '#2F5F7A', 0.5)),
          cyl('RoofPole', 0.035, 0.7, (wx - 0.3, 0.45, wz + 1.55), dark, verts=24), part('RoofLamp', (0.12, 0.12, 0.14), (wx - 0.3, 0.45, wz + 1.92), mat('LampYellow', '#F2C230', 0.4)),
          part('Outboard', (0.32, 0.26, 0.42), (h.X0 - 0.2, 0, h.zg(h.X0) + 0.12), dark, bevel=0.03),
          part('OutboardLeg', (0.1, 0.08, 0.95), (h.X0 - 0.2, 0, h.zg(h.X0) - 0.45), dark),
          part('OutboardClamp', (0.26, 0.16, 0.14), (h.X0 - 0.06, 0, h.zg(h.X0) - 0.035), dark)]
    # patches on the front side (old repairs), proud of the flat hull side
    for (px, pz, pw) in ((-1.25, 0.95, 0.5), (0.4, 0.8, 0.42)):
        tgt = S if (not broken or px < xs_stern[-1]) else B
        tgt.append(part('Patch', (pw, 0.03, 0.16), (px, -h.Wm - 0.005, pz), wood, rot=(0, 0.08, 0)))
    # net pile + floats on the foredeck (bow half)
    nx = 1.45; nz = h.zd(nx); tgtB = B if broken else S
    tgtB += [rbox('NetPile', (0.75, 0.8, 0.32), (nx, 0, nz + 0.15), net, r=0.12)]
    for (fx, fy) in ((-0.25, -0.25), (0.1, 0.28), (0.3, -0.1)): tgtB.append(ball('NetFloat', 0.08, (nx + fx, fy, nz + 0.3), flt, segs=24))
    return S, B

def boat_old():
    reset(); h = OB; S, _ = old_parts(h, OB_XS, OB_XS); join('OldBoat', S)
    for nme, loc in (('Waterline', (0, 0, WATERLINE_OLD)), ('DeckSpot', (0.3, 0, h.zd(0.3))), ('WheelSpot', (-0.2, 0, h.zd(-0.2))),
                     ('BowTip', (h.X1, 0, h.zg(h.X1))), ('SternTip', (h.X0, 0, h.zg(h.X0)))):
        empty(nme, loc)
    scale_check(); return export('bt_boat_old')

def boat_broken():
    reset(); h = OB; xc = 0.15
    S, B = old_parts(h, [x for x in OB_XS if x <= xc], [x for x in OB_XS if x >= xc], broken=True)
    ps = group('HalfStern', S, loc=(xc, 0, 0)); pb = group('HalfBow', B, loc=(xc, 0, 0))
    ps.rotation_euler = (0.26, 0.14, -0.16); ps.location = (xc - 0.4, -0.05, 0)
    pb.rotation_euler = (-0.16, -0.34, 0.3); pb.location = (xc + 0.55, 0.2, 0)
    bpy.context.view_layer.update()
    empty('CrackSpot', (xc + 0.07, 0, 0.6)); empty('DadSpot', (xc + 0.1, -1.6, 0))
    scale_check(); return export('bt_boat_broken')

# ===================================================================================================== small props
def oar():
    reset(); wood, red, grip_ = mat('OarWood', '#C9A26B', 0.5), mat('OarTip', '#D8312A', 0.45), mat('OarGrip', '#7A4E2A', 0.6)
    L = 2.3
    blade = [(-0.13, 0.0), (0.13, 0.0), (0.14, 0.5), (0.06, 0.66), (-0.06, 0.66), (-0.14, 0.5)]
    P = [prism('Blade', blade, 0.04, (0, 0, 0.01), wood),
         prism('BladeTip', [(-0.131, 0.0), (0.131, 0.0), (0.137, 0.16), (-0.137, 0.16)], 0.046, (0, 0, 0.012), red),
         cyl('Loom', 0.045, L - 0.6, (0, 0, 0.6 + (L - 0.6) / 2 - 0.02), wood, verts=24),
         cyl('Handle', 0.055, 0.32, (0, 0, L - 0.16), grip_, verts=24)]
    join('Oar', P); grip((0, 0, L - 0.16))
    return export('bt_oar', hand=True)

def anchor():
    reset(); iron, rope = mat('AnchorIron', IRON, 0.45), mat('Rope', ROPE, 0.7)
    P = [part('Shank', (0.09, 0.09, 0.92), (0, 0, 0.56), iron, bevel=0.01),
         tube('Arms', [(-0.46, 0, 0.5), (-0.42, 0, 0.28), (-0.26, 0, 0.12), (0, 0, 0.07), (0.26, 0, 0.12), (0.42, 0, 0.28), (0.46, 0, 0.5)], 0.055, iron, sides=16),
         ball('Crown', 0.08, (0, 0, 0.08), iron, segs=24)]
    for s in (-1, 1):
        P.append(prism('Fluke', [(0, -0.05), (s * 0.13, 0.12), (0, 0.3)], 0.05, (s * 0.44, 0, 0.36), iron, rot=(0, -s * 0.35, 0)))
    P += [cyl('Stock', 0.035, 0.86, (0, 0, 0.94), iron, rot=(PI / 2, 0, 0)), ball('StockEnd', 0.05, (0, 0.43, 0.94), iron), ball('StockEnd', 0.05, (0, -0.43, 0.94), iron),
          torus('Ring', 0.1, 0.026, (0, 0, 1.12), iron, rot=(PI / 2, 0, 0))]
    # the long rope: through the ring, down the shank, out across the ground to a big coil
    P.append(tube('RopeRun', [(0, 0.0, 1.2), (0.05, -0.04, 1.08), (0.12, -0.1, 0.8), (0.3, -0.2, 0.3), (0.5, -0.3, 0.06), (0.75, -0.35, 0.04)], 0.035, rope, sides=16))
    for i in range(4): P.append(torus('RopeCoil', 0.34 - i * 0.02, 0.036, (1.05, -0.35, 0.036 + i * 0.066), rope))
    on_ground(P); join('Anchor', P); empty('RingSpot', (0, 0, 1.12))
    scale_check(); return export('bt_anchor')

def rope_coil():
    reset(); rope = mat('Rope', ROPE, 0.7)
    P = [torus('Coil', 0.36 - (i % 2) * 0.02, 0.04, (0, 0, 0.04 + i * 0.072), rope) for i in range(5)]
    P.append(tube('Tail', [(0.34, 0, 0.36), (0.42, -0.1, 0.2), (0.5, -0.3, 0.045), (0.8, -0.45, 0.042), (1.05, -0.4, 0.042)], 0.038, rope, sides=16))
    on_ground(P); join('RopeCoil', P)
    return export('bt_rope_coil')

def rope_throw():
    """12 chained segments of 0.3 u hanging straight down from RopeSeg0 (the top, at the origin + 3.6). Rotate the
    RopeSeg pivots to throw / swing / lay the rope on the water. A ball at every joint hides the bend."""
    reset(); rope, dk = mat('Rope', ROPE, 0.7), mat('RopeKnot', ROPE_D, 0.7)
    N, Ls, r = 12, 0.3, 0.035; top = N * Ls + 0.12; prev = None
    eye = torus('Eye', 0.07, 0.022, (0, 0, top + 0.06), rope, rot=(PI / 2, 0, 0))
    for i in range(N):
        z0 = top - i * Ls
        parts = [tube('Seg', [(0, 0, z0), (0, 0, z0 - Ls)], r, rope, sides=16, smooth=False), ball('Joint', r * 1.08, (0, 0, z0), rope, segs=24)]
        if i == 0: parts.append(eye)
        if i == N - 1: parts.append(ball('Knot', 0.07, (0, 0, z0 - Ls), dk, segs=24))
        g = group(f'RopeSeg{i}', parts, parent=prev, loc=(0, 0, z0)); prev = g
    e = empty('EndSpot', (0, 0, top - N * Ls), parent=prev)
    grip((0, 0, top - 0.1))
    return export('bt_rope_throw', hand=True)

def rope_moor():
    """Dock bollard at the origin; the line runs +X to the boat's bow cleat at (2.6, 0, 0.42). RopeDock pivots at the
    bollard, RopeBoat at the cleat end; they meet at CutPoint. Each half carries a frayed tuft that sits inside the other
    half until the cut (rotate the pivots down to drop the two ends)."""
    reset(); rope, iron, fr = mat('Rope', ROPE, 0.7), mat('BollardIron', '#2E3236', 0.45), mat('RopeFray', '#E8D3A2', 0.8)
    B = [cyl('BollardPost', 0.17, 0.5, (0, 0, 0.25), iron, verts=32), cyl('BollardCap', 0.23, 0.09, (0, 0, 0.53), iron, verts=32),
         cyl('BollardFoot', 0.24, 0.06, (0, 0, 0.03), iron, verts=32)]
    on_ground(B); join('Bollard', B)
    A = (0.2, 0, 0.36); Bp = (2.6, 0, 0.42); C = (1.4, 0, 0.27)
    def sag(t): return (A[0] + (Bp[0] - A[0]) * t, 0, A[2] + (Bp[2] - A[2]) * t - 0.16 * math.sin(PI * t))
    rng = random.Random(4)
    def tuft(cx, dirx):
        return [cyl('Fray', 0.009, 0.1, (cx + dirx * 0.04, rng.uniform(-0.015, 0.015), sag(0.5)[2] + rng.uniform(-0.015, 0.015)), fr, verts=24,
                    rot=(rng.uniform(-0.2, 0.2), PI / 2 + rng.uniform(-0.2, 0.2), 0)) for _ in range(6)]
    tc = 0.5
    dock = [torus('Loop', 0.205, 0.035, (0, 0, 0.37), rope), tube('LineDock', [sag(t) for t in np.linspace(0, tc, 8)], 0.035, rope, sides=16)] + tuft(sag(tc)[0], 1)
    boat = [tube('LineBoat', [sag(t) for t in np.linspace(tc, 1, 8)], 0.035, rope, sides=16), torus('Eye', 0.09, 0.03, (Bp[0] + 0.07, 0, Bp[2]), rope, rot=(PI / 2, 0, 0))] + tuft(sag(tc)[0], -1)
    group('RopeDock', dock, loc=A); group('RopeBoat', boat, loc=Bp)
    empty('CutPoint', sag(tc)); empty('CleatEnd', Bp)
    return export('bt_rope_moor')

def knife():
    reset(); blade_m, handle, guard = mat('Blade', SILVER, 0.3), mat('KnifeHandle', '#E26A2C', 0.5), mat('KnifeGuard', '#2E3236', 0.45)
    edge = mat('BladeEdge', '#E6E9EE', 0.25)
    bl = [(-0.035, 0.0), (0.035, 0.0), (0.035, -0.26), (0.02, -0.33), (-0.005, -0.37), (-0.035, -0.3)]
    P = [prism('BladeBody', bl, 0.018, (0, 0, 0.37), blade_m),
         prism('BladeBevel', [(-0.0352, -0.04), (-0.022, -0.04), (-0.022, -0.29), (-0.0352, -0.302)], 0.022, (0, 0, 0.37), edge),
         part('Guard', (0.1, 0.05, 0.025), (0, 0, 0.38), guard, bevel=0.006),
         part('Handle', (0.065, 0.045, 0.22), (0, 0, 0.5), handle, bevel=0.012), part('Pommel', (0.07, 0.05, 0.025), (0, 0, 0.615), guard, bevel=0.006)]
    for z in (0.45, 0.55): P.append(cyl('Rivet', 0.009, 0.052, (0, 0, z), guard, verts=24, rot=(PI / 2, 0, 0)))
    join('Knife', P); grip((0, 0, 0.5))
    return export('bt_knife', hand=True)

def name_bowl():
    """The mayor's glass bowl, heaped with folded paper names. Glass is opaque pale blue (rule: no alpha) with a white
    highlight strip; the slips heap above the rim so they read from every angle."""
    reset(); gl, rim, hi_ = mat('BowlGlass', '#A8D8EA', 0.12), mat('BowlRim', '#6FB3CC', 0.15), mat('BowlShine', '#F4FBFF', 0.1)
    paper, paper2, ink, mound = mat('Paper', '#F7F4EA', 0.6), mat('Paper2', '#EFE6CF', 0.6), mat('PaperInk', '#2A2A2A', 0.6), mat('PaperMass', '#EDE8DA', 0.7)
    R = 0.42
    belly = [(R * math.sqrt(max(0, 1 - ((z - 0.3) / 0.25) ** 2)), z) for z in np.linspace(0.07, 0.3, 9)] + \
            [(R - 0.09 * ((z - 0.3) / 0.22) ** 2, z) for z in np.linspace(0.33, 0.52, 7)]
    prof = [(0, 0.0), (0.17, 0.0), (0.175, 0.03)] + belly + [(0.35, 0.55), (0.3, 0.55), (0.29, 0.5), (0.0, 0.5)]
    nb = len(prof) - 1
    P = [lathe('Bowl', prof, [gl, rim, mound], [0] * (nb - 4) + [1, 1, 1, 2])]
    HR, HZ = 0.315, 0.23
    P.append(ball('Heap', HR, (0, 0, 0.5), mound, segs=32, scale=(1, 1, HZ / HR)))
    def rb(z):   # the outer belly radius at height z (same curve as the lathe profile)
        return R * math.sqrt(max(0, 1 - ((z - 0.3) / 0.25) ** 2)) if z <= 0.3 else R - 0.09 * ((z - 0.3) / 0.22) ** 2
    for a0 in (-2.2, -1.95):     # highlight strips that follow the glass, 3 mm proud (front-left)
        V = []; F = []; nz, na = 8, 3
        for i in range(nz + 1):
            z = 0.16 + 0.26 * i / nz
            for j in range(na + 1):
                a = a0 + 0.12 * j / na; rr_ = rb(z) + 0.003; V.append((rr_ * math.cos(a), rr_ * math.sin(a), z))
        for i in range(nz):
            for j in range(na): F.append((i * (na + 1) + j, i * (na + 1) + j + 1, (i + 1) * (na + 1) + j + 1, (i + 1) * (na + 1) + j))
        sh_ = _mesh_obj('Shine', V, F, [hi_]); _smooth(sh_, 30); P.append(sh_)
    rng = random.Random(11)
    for k in range(40):           # folded paper slips stuck into the heap
        th = rng.uniform(0, 2 * PI); rr = 0.29 * math.sqrt(rng.uniform(0, 1)); z = 0.5 + HZ * math.sqrt(max(0, 1 - (rr / HR) ** 2))
        x, y = rr * math.cos(th), rr * math.sin(th); m = paper if k % 3 else paper2; yaw = rng.uniform(0, PI)
        rot = (rng.uniform(-0.6, 0.6), rng.uniform(-0.6, 0.6), yaw)
        s = part('Slip', (0.16, 0.09, 0.012), (x, y, z + 0.012), m, rot=rot)
        P.append(s)
        if k % 4 == 0: P.append(part('SlipInk', (0.09, 0.014, 0.017), (x, y, z + 0.013), ink, rot=rot))
    P.append(part('SlipTall', (0.13, 0.012, 0.17), (0.1, -0.06, 0.76), paper, rot=(0.25, 0.3, 0.4)))
    join('NameBowl', P); grip((0, 0, 0.0)); empty('GripL', (-R, 0, 0.3)); empty('GripR', (R, 0, 0.3)); empty('SlipTop', (0, 0, 0.75))
    scale_check(); return export('bt_name_bowl', hand=True)

def pancakes():
    reset(); plate, band = mat('Plate', '#F7F5EE', 0.35), mat('PlateBand', '#3E7CC4', 0.35)
    pc1, pc2, butter, syrup = mat('Pancake', '#D9953F', 0.6), mat('Pancake2', '#E5AA55', 0.6), mat('Butter', '#F8E27A', 0.4), mat('Syrup', '#9A4A10', 0.15)
    prof = [(0, 0.0), (0.18, 0.0), (0.2, 0.012), (0.3, 0.032), (0.33, 0.05), (0.315, 0.055), (0.28, 0.042), (0.19, 0.026), (0, 0.026)]
    P = [lathe('Plate', prof, [plate, plate, plate, band, band, band, plate, plate], [0, 0, 0, 1, 1, 0, 0, 0])]
    rng = random.Random(5); z = 0.024; n = 7
    for i in range(n):
        P.append(cyl('Pancake', 0.2 - (i % 2) * 0.008, 0.05, (rng.uniform(-0.012, 0.012), rng.uniform(-0.012, 0.012), z + 0.025), pc1 if i % 2 else pc2, verts=32))
        z += 0.04
    top = z - 0.04 + 0.05 + 0.002
    P += [cyl('SyrupTop', 0.165, 0.012, (0, 0, top), syrup, verts=32), part('Butter', (0.1, 0.1, 0.055), (0.02, 0.01, top + 0.025), butter, rot=(0, 0, 0.4), bevel=0.008)]
    for a in (0.3, 1.6, 2.7, 4.4, 5.4):
        ln = rng.uniform(0.07, 0.17)
        P.append(part('SyrupDrip', (0.035, 0.016, ln), ((0.192) * math.cos(a), 0.192 * math.sin(a), top - ln / 2 + 0.004), syrup, rot=(0, 0, a + PI / 2)))
    join('Pancakes', P)
    scale_check(); return export('bt_pancakes')

def paint_can():
    reset(); tin, tin_in, paint, band, wire = mat('Tin', SILVER, 0.35), mat('TinIn', '#9EA4AB', 0.4), mat('WhitePaint', '#FBFAF6', 0.25), mat('CanLabel', '#2B6CC4', 0.45), mat('CanWire', '#3A3F45', 0.4)
    R, Hc, zp = 0.15, 0.28, 0.215
    prof = [(0, 0.0), (R, 0.0), (R, Hc), (R + 0.008, Hc + 0.004), (R - 0.008, Hc + 0.012), (R - 0.016, Hc), (R - 0.016, zp), (0, zp)]
    P = [lathe('Can', prof, [tin, tin, tin, tin, tin, tin_in, paint], [0, 1, 2, 3, 4, 5, 6])]
    P.append(lathe('Label', [(0, 0.06), (R + 0.004, 0.06), (R + 0.004, 0.2), (0, 0.2)], [band], [0, 0, 0], smooth=35))
    P.append(lathe('LabelStripe', [(0, 0.115), (R + 0.007, 0.115), (R + 0.007, 0.145), (0, 0.145)], [paint], [0, 0, 0]))
    rng = random.Random(2)
    for a in (0.4, 1.3, 2.2, 3.9, 5.2):
        ln = rng.uniform(0.05, 0.14)
        P.append(part('Drip', (0.03, 0.012, ln), ((R + 0.008) * math.cos(a), (R + 0.008) * math.sin(a), Hc + 0.008 - ln / 2), paint, rot=(0, 0, a + PI / 2), bevel=0.005))
    for s in (-1, 1): P.append(part('Lug', (0.03, 0.04, 0.05), (s * (R + 0.012), 0, Hc - 0.04), tin))
    arc = [(s_ * (R + 0.02) * math.cos(t), (R + 0.02) * math.sin(t) * 0.55, Hc - 0.04 + (R + 0.02) * math.sin(t) * 0.8) for t in np.linspace(0, PI, 12) for s_ in (1,)]
    P.append(tube('Bail', [(R + 0.02, 0, Hc - 0.04)] + [((R + 0.02) * math.cos(t), -0.6 * (R + 0.02) * math.sin(t), Hc - 0.04 + 0.75 * (R + 0.02) * math.sin(t)) for t in np.linspace(0.15, PI - 0.15, 10)] + [(-(R + 0.02), 0, Hc - 0.04)], 0.008, wire, sides=16))
    on_ground(P); join('PaintCan', P); grip((0, -0.6 * (R + 0.02), Hc - 0.04 + 0.75 * (R + 0.02)))
    return export('bt_paint_can')

def paint_brush():
    reset(); wood, fer, bri, paint = mat('BrushHandle', '#C2552D', 0.5), mat('Ferrule', SILVER, 0.35), mat('Bristle', '#B88A52', 0.7), mat('WhitePaint', '#FBFAF6', 0.25)
    P = [part('PaintTip', (0.094, 0.034, 0.04), (0, 0, 0.022), paint, bevel=0.006),
         part('Bristles', (0.088, 0.028, 0.1), (0, 0, 0.07), bri),
         part('Ferrule', (0.096, 0.036, 0.065), (0, 0, 0.145), fer, bevel=0.004),
         part('Handle', (0.05, 0.03, 0.22), (0, 0, 0.285), wood, bevel=0.012), cyl('HangHole', 0.012, 0.034, (0, 0, 0.36), mat('Hole', '#2A1A12', 0.6), rot=(PI / 2, 0, 0))]
    on_ground(P); join('PaintBrush', P); grip((0, 0, 0.27))
    return export('bt_paint_brush', hand=True)

# ===================================================================================================== the sea monster
def monster_back():
    """The back breaks the water: a long smooth hump (origin = water level; the lower half stays under the surface),
    a tall swept dorsal fin on a Fin pivot (raise it first), five spine ridges behind it."""
    reset(); skin, fin, ridge = mat('MonsterSkin', MONSTER, 0.4), mat('MonsterFin', MONSTER_D, 0.4), mat('MonsterRidge', '#2C4A57', 0.45)
    back = ball('Back', 1.0, (0, 0, 0), skin, segs=64, scale=(7.0, 2.6, 1.7))
    join('Back', [back])
    fo = [(-1.6, -0.2), (1.4, -0.2), (0.8, 0.8), (0.1, 1.8), (-0.9, 2.7), (-1.5, 2.9), (-1.3, 2.2), (-1.4, 1.0)]
    f = prism('FinMesh', fo, 0.32, (1.2, 0, 1.55), fin)
    group('Fin', [f], loc=(1.0, 0, 1.4))
    R = []
    for i, x in enumerate((-1.2, -2.3, -3.3, -4.2, -5.0)):
        hgt = 0.7 - i * 0.1; z = 1.7 * math.sqrt(max(0, 1 - (x / 7.0) ** 2))
        R.append(prism('Ridge', [(-0.35, -0.15), (0.3, -0.15), (-0.25, hgt)], 0.16, (x, 0, z - 0.04), ridge))
    join('Ridges', R)
    empty('EyeSpot', (5.4, -1.2, 0.5)); empty('Water', (0, 0, 0))
    scale_check(); return export('bt_monster_back')

def monster_eye():
    reset(); skin, brow = mat('MonsterSkin', MONSTER, 0.4), mat('MonsterBrow', MONSTER_D, 0.4)
    eye, pupil = glow_mat('GlowEye', '#F5D547', 0.6), mat('Pupil', '#0B0F12', 0.3)
    P = [ball('Mound', 1.2, (0, 0, 0), skin, segs=48, scale=(1.25, 0.9, 0.85)),
         rbox('Brow', (1.7, 0.7, 0.45), (0, -0.5, 0.62), brow, r=0.18, rot=(-0.35, 0, 0))]
    join('EyeMound', P)
    s = ball('GlowSclera', 0.55, (0, -0.78, 0.05), eye, segs=48)
    s.name = 'GlowSclera'
    pu = ball('Pupil', 0.3, (0, -1.305, 0.05), pupil, segs=32, scale=(0.28, 0.12, 0.9))
    join('Pupil', [pu])
    lid = half_ellipsoid('LidMesh', 0.62, (1, 1, 1), (0, 0, 0), '+z', skin, mat('LidUnder', '#0E171D', 0.5))
    lid.rotation_euler = (-1.05, 0, 0); lid.location = (0, -0.78, 0.05); bpy.context.view_layer.update()
    g = group('LidTop', [lid], loc=(0, -0.78, 0.05))
    scale_check(); return export('bt_monster_eye')

def monster_jaws():
    """The mouth comes straight up out of the water: snout tip at +Z. JawUpper is the +Y half, JawLower the -Y half;
    both hinge at the bottom (z = -2.8). The rest pose is OPEN (JawUpper.rotation.x = -0.3, JawLower = +0.3);
    rotation.x = 0 on both shuts it (4 cm gap, the teeth interlock and stick out over the other jaw)."""
    reset(); skin, inside, tooth = mat('MonsterSkin', MONSTER, 0.4), mat('MouthInside', '#1A1630', 0.6), mat('Teeth', TEETH, 0.35)
    RX, RY, RZ = 1.8, 1.25, 3.0
    hinge = (0, 0, -2.8)
    for nm, keep, sgn in (('JawUpper', '+y', 1), ('JawLower', '-y', -1)):
        sh = half_ellipsoid(nm + 'Shell', 1.0, (RX, RY, RZ), (0, 0, 0), keep, skin, inside, cut=0.0)
        sh.location = (0, sgn * 0.02, 0); bpy.context.view_layer.update()
        T = [sh]; n = 12
        for k in range(n):
            t = -0.5 + (PI + 1.0) * (k + (0.5 if sgn < 0 else 0)) / (n - 0.5)  # along the rim, from one side over the tip
            x, z = RX * 0.95 * math.cos(t), RZ * 0.95 * math.sin(t)
            if z < -2.0: continue
            hgt = 0.62 if abs(x) < 1.1 else 0.5
            c = cyl('Tooth', 0.2, hgt, (x, sgn * (0.02 + 0.1 - hgt / 2), z), tooth, verts=24, r2=0.0, rot=(sgn * PI / 2, 0, 0))
            T.append(c)
        g = group(nm, T, loc=hinge); g.rotation_euler = (-sgn * 0.3, 0, 0)
    empty('SnapSpot', (0, 0, 1.0)); empty('Water', (0, 0, 0))
    scale_check(); return export('bt_monster_jaws')

def monster_shadow():
    """A flat dark silhouette (whale-like body, two side fins, a forked tail), 17 u long. Lay it 2-3 cm above the water
    plane; recolor MonsterShadow for a softer first pass (REFERENCE §14.14: low contrast first)."""
    reset(); sh = mat('MonsterShadow', '#0D1E29', 0.9); sh2 = mat('MonsterShadowFin', '#0D1E29', 0.9)
    body = cyl('Body', 1.0, 0.03, (0, 0, 0.03), sh, verts=48); body.scale = (8.0, 2.6, 1); bpy.context.view_layer.objects.active = body; _apply(body); _smooth(body, 35)
    P = [body]
    for s in (-1, 1):
        P.append(prism('SideFin', [(0, 0), (-1.6, s * 0.0 + 2.6), (-2.6, 2.4), (-1.6, 0)], 0.016, (2.0, 0, 0.0), sh2, rot=(PI / 2 * s * 0 + PI / 2, 0, 0) if s > 0 else (-PI / 2, 0, 0)))
    P.append(prism('Tail', [(0, -0.4), (-1.4, -2.2), (-2.0, -2.0), (-1.4, 0), (-2.0, 2.0), (-1.4, 2.2), (0, 0.4)], 0.016, (-7.6, 0, 0.0), sh2, rot=(PI / 2, 0, 0)))
    for o in P[1:]: o.location.z = 0.025
    join('MonsterShadow', P)
    scale_check(); return export('bt_monster_shadow')

# ===================================================================================================== crates, fish, lanterns
def fish_parts(loc=(0, 0, 0), yaw=0.0, tilt=0.0, kind=0, flat=True):
    """One fish lying on its side (flat=True) or standing (flat=False), length 0.46. Returns parts."""
    body_m = mat('FishBody', ['#8FB3C4', '#9AA9B4', '#C98F5A'][kind % 3], 0.35); back_m = mat('FishBack', ['#4E7891', '#5E6E7A', '#9A5F35'][kind % 3], 0.35)
    eye_w, eye_b, fin_m = mat('FishEyeW', '#F4F4F0', 0.3), mat('FishEyeB', '#101418', 0.3), mat('FishFin', ['#6F93A8', '#7F8E99', '#B07445'][kind % 3], 0.4)
    prof = [(0.23, 0.0), (0.18, 0.06), (0.06, 0.085), (-0.08, 0.07), (-0.17, 0.025), (-0.17, -0.025), (-0.08, -0.06), (0.06, -0.075), (0.18, -0.05)]
    backp = [(0.18, 0.061), (0.06, 0.086), (-0.08, 0.071), (-0.17, 0.026), (-0.17, 0.0), (0.18, 0.02)]
    backp = [(x, z + 0.007) for x, z in backp[:3]] + [(-0.176, 0.033), (-0.176, -0.004), (0.18, 0.016)]
    P = [prism('FishBody', prof, 0.07, (0, 0, 0), body_m), prism('FishBack', backp, 0.08, (0, 0, 0), back_m),
         prism('FishTail', [(-0.15, 0.0), (-0.29, 0.09), (-0.26, 0.0), (-0.29, -0.09)], 0.03, (0, 0, 0), fin_m),
         prism('FishDorsal', [(0.04, 0.07), (-0.1, 0.06), (-0.04, 0.13)], 0.02, (0, 0, 0), fin_m)]
    P += [cyl('FishEyeW', 0.022, 0.082, (0.15, 0, -0.012), eye_w, verts=24, rot=(PI / 2, 0, 0)), cyl('FishEyeB', 0.012, 0.09, (0.155, 0, -0.012), eye_b, verts=24, rot=(PI / 2, 0, 0))]
    M = Matrix.Translation(Vector(loc)) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ (Matrix.Rotation(PI / 2, 4, 'X') if flat else Matrix.Identity(4))
    for o in P:
        o.matrix_world = M @ o.matrix_world; _apply(o); bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    return P

def crate_parts(Wx=1.0, Wy=0.7, Hz=0.48, lid=False):
    wood, wood2, post = mat('CrateSlat', '#B07A45', 0.6), mat('CrateSlat2', '#A06D3C', 0.6), mat('CratePost', '#7A4E2A', 0.6)
    P = [part('CrateBottom', (Wx - 0.02, Wy - 0.02, 0.05), (0, 0, 0.03), post)]
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(part('CratePost', (0.07, 0.07, Hz), (sx * (Wx / 2 - 0.035), sy * (Wy / 2 - 0.035), Hz / 2), post))
    n = 3; sh = (Hz - 0.04) / n - 0.035
    for k in range(n):
        z = 0.06 + k * (sh + 0.035) + sh / 2; m = wood if k % 2 == 0 else wood2
        for sy in (-1, 1): P.append(part('SlatX', (Wx - 0.1 + 0.004, 0.03, sh), (0, sy * (Wy / 2 - 0.035), z), m))
        for sx in (-1, 1): P.append(part('SlatY', (0.03, Wy - 0.1 + 0.004, sh), (sx * (Wx / 2 - 0.035), 0, z), m))
    for sx in (-1, 1): P.append(part('Handle', (0.035, 0.26, 0.06), (sx * (Wx / 2 - 0.005), 0, Hz - 0.12), post))
    for sy in (-1, 1): P.append(part('TopRailX', (Wx - 0.1 + 0.01, 0.06, 0.05), (0, sy * (Wy / 2 - 0.035), Hz - 0.034), post))
    for sx in (-1, 1): P.append(part('TopRailY', (0.06, Wy - 0.1 + 0.01, 0.05), (sx * (Wx / 2 - 0.035), 0, Hz - 0.034), post))
    if lid:
        for k in range(4):
            w = (Wx - 0.02) / 4; P.append(part('LidBoard', (w - 0.02, Wy - 0.01, 0.045), (-(Wx - 0.02) / 2 + w * (k + 0.5), 0, Hz + 0.0165), wood if k % 2 else wood2))
        P.append(part('LidBatten', (0.08, Wy - 0.06, 0.03), (-Wx * 0.3, 0, Hz + 0.055), post)); P.append(part('LidBatten', (0.08, Wy - 0.06, 0.03), (Wx * 0.3, 0, Hz + 0.055), post))
    return P

def fish_crate():
    reset(); Wx, Wy, Hz = 1.0, 0.7, 0.48
    P = crate_parts(Wx, Wy, Hz); ice = mat('Ice', '#DDEFF5', 0.2)
    P.append(part('IceBed', (Wx - 0.12, Wy - 0.12, 0.4), (0, 0, 0.05 + 0.2), ice))
    rng = random.Random(9); spots = [(-0.28, -0.12), (0.0, -0.15), (0.28, -0.1), (-0.25, 0.14), (0.05, 0.12), (0.3, 0.15), (-0.08, 0.0), (0.18, 0.02)]
    for i, (x, y) in enumerate(spots):
        P += fish_parts((x, y, 0.47 + 0.03 * (i % 3)), yaw=rng.uniform(-0.6, 0.6) + (PI if i % 2 else 0), tilt=rng.uniform(-0.12, 0.12), kind=i)
    on_ground(P); join('FishCrate', P); empty('TopSpot', (0, 0, 0.6))
    scale_check(); return export('bt_fish_crate')

def crate():
    reset(); P = crate_parts(1.1, 0.8, 0.55, lid=True); on_ground(P); join('Crate', P); empty('StandSpot', (0, 0, 0.62))
    scale_check(); return export('bt_crate')

def fish():
    reset(); P = fish_parts((0, 0, 0.29), yaw=0, tilt=0, kind=0, flat=False)
    # hold by the tail: rotate head-down so the fish hangs from the fist
    for o in P: o.rotation_euler = (0, PI / 2, 0); o.location = (0, 0, 0); _apply(o)
    bpy.context.view_layer.update(); on_ground(P); join('Fish', P); grip((0, 0, 0.53))
    return export('bt_fish', hand=True)

def lantern_parts(z0=0.0, frame='#24443A'):
    fr, glw, cap = mat('LanternFrame', frame, 0.45), glow_mat('GlowLantern', '#FFD27A', 2.2), mat('LanternCap', '#1C2F28', 0.45)
    P = [part('LanternBase', (0.24, 0.24, 0.05), (0, 0, z0 + 0.025), fr, bevel=0.008)]
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(part('LanternPost', (0.03, 0.03, 0.27), (sx * 0.095, sy * 0.095, z0 + 0.05 + 0.13), fr))
    g = part('GlowLanternGlass', (0.18, 0.18, 0.25), (0, 0, z0 + 0.05 + 0.125), glw)
    P += [part('LanternTop', (0.26, 0.26, 0.04), (0, 0, z0 + 0.32), fr, bevel=0.008), part('LanternCap', (0.18, 0.18, 0.06), (0, 0, z0 + 0.365), cap, bevel=0.01),
          cyl('LanternChimney', 0.04, 0.06, (0, 0, z0 + 0.42), cap, verts=24), torus('LanternRing', 0.06, 0.012, (0, 0, z0 + 0.49), fr, rot=(PI / 2, 0, 0))]
    return P, g

def lantern():
    reset(); P, g = lantern_parts(); join('Lantern', P); group('GlowLantern', [g]); on_ground([g])
    grip((0, 0, 0.5)); empty('LightSpot', (0, 0, 0.175))
    return export('bt_lantern', hand=True)

def lantern_post():
    reset(); wood, dk = rmat('WoodPlanks', '#6E5034', 'PostWood'), mat('PostIron', '#2E3236', 0.45)
    Hp = 2.7
    P = [part('Post', (0.2, 0.2, Hp), (0, 0, Hp / 2), wood), part('PostCap', (0.26, 0.26, 0.06), (0, 0, Hp + 0.028), dk),
         part('Arm', (0.62, 0.08, 0.08), (0.36, 0, Hp - 0.18), wood), part('Brace', (0.4, 0.06, 0.06), (0.2, 0, Hp - 0.34), wood, rot=(0, 0.75, 0)),
         part('Hook', (0.03, 0.03, 0.14), (0.6, 0, Hp - 0.27), dk)]
    L, g = lantern_parts(z0=Hp - 0.34 - 0.5 + 0.0)
    for o in L + [g]: o.location.x += 0.6; _apply(o); bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    join('LanternPost', P + L); group('GlowLantern', [g])
    empty('LightSpot', (0.6, 0, Hp - 0.84 + 0.175 + 0.0));
    scale_check(); return export('bt_lantern_post')

# ===================================================================================================== extras
def ladder():
    reset(); wood, paint = mat('LadderWood', '#C9A26B', 0.55), mat('WhitePaint', '#FBFAF6', 0.25)
    Hl, Wl = 2.9, 0.62
    P = [part('Rail', (0.07, 0.09, Hl), (s * Wl / 2, 0, Hl / 2), wood, bevel=0.01) for s in (-1, 1)]
    for k in range(8): P.append(part('Rung', (Wl - 0.07 + 0.004, 0.07, 0.06), (0, 0, 0.3 + k * 0.34), wood))
    rng = random.Random(3)
    for k in range(5): P.append(part('Splat', (rng.uniform(0.04, 0.09), 0.072, 0.012), (rng.uniform(-0.2, 0.2), 0, 0.3 + rng.randint(0, 7) * 0.34 + 0.031), paint))
    on_ground(P); join('Ladder', P); empty('TopSpot', (0, 0, Hl))
    return export('bt_ladder')

def boat_key():
    reset(); brass, tag, tagt = mat('KeyBrass', GOLD, 0.35), mat('KeyTag', '#D8312A', 0.5), mat('KeyTagRing', SILVER, 0.35)
    P = [torus('Bow', 0.085, 0.03, (0, 0, 0.42), brass, rot=(PI / 2, 0, 0)), cyl('BowHub', 0.035, 0.05, (0, 0, 0.32), brass, verts=24),
         cyl('Shaft', 0.022, 0.32, (0, 0, 0.16), brass, verts=24), part('Bit', (0.1, 0.03, 0.05), (0.05, 0, 0.06), brass), part('Bit2', (0.06, 0.03, 0.04), (0.04, 0, 0.13), brass)]
    P += [torus('TagRing', 0.03, 0.006, (0, 0, 0.53), tagt, rot=(PI / 2, 0, 0)), rbox('Tag', (0.07, 0.035, 0.14), (0, 0, 0.62), tag, r=0.012)]
    on_ground(P); join('BoatKey', P); grip((0, 0, 0.47))
    return export('bt_boat_key', hand=True)

def contract():
    """The paper Dad and Mom signed: PICKING DAY / CHILD: DANIEL / FOR: 1 NEW BOAT / two signatures (no gore, no words
    a kid cannot read)."""
    reset(); from PIL import Image, ImageDraw, ImageFont
    p = os.path.join(TEX, 'bt_contract.png'); W, H = 512, 704
    im = Image.new('RGB', (W, H), '#F6F1E1'); d = ImageDraw.Draw(im); fb = os.path.join(ROOT, 'fonts', 'Inter-Black.otf')
    def ctext(y, s, sz, col='#1E1E1E'):
        f = ImageFont.truetype(fb, sz); b = d.textbbox((0, 0), s, font=f); d.text(((W - (b[2] - b[0])) / 2 - b[0], y), s, font=f, fill=col)
    d.rectangle([24, 24, W - 24, H - 24], outline='#8A7A5A', width=4)
    ctext(60, 'PICKING DAY', 54); d.line([70, 136, W - 70, 136], fill='#8A7A5A', width=4)
    ctext(170, 'CHILD:', 40, '#555048'); ctext(222, 'DANIEL', 92, '#B0201A')
    ctext(360, 'FOR: 1 NEW BOAT', 40, '#1E1E1E')
    rng = random.Random(8)
    for k, (x0, lab) in enumerate(((60, 'DAD'), (280, 'MOM'))):
        pts = [(x0 + i * 9, 520 + 18 * math.sin(i * 0.9 + k) + rng.uniform(-6, 6)) for i in range(18)]
        d.line(pts, fill='#1D3F8A', width=6); d.line([x0 - 6, 560, x0 + 172, 560], fill='#555048', width=3)
        f = ImageFont.truetype(fb, 30); d.text((x0 + 50, 575), lab, font=f, fill='#555048')
    im.save(p)
    pm, txt = mat('PaperSheet', '#F6F1E1', 0.6), imat('ContractText', p, rough=0.6)
    Wp, Hp = 0.44, 0.605
    P = [part('Sheet', (Wp, 0.006, Hp), (0, 0, Hp / 2), pm)]
    join('Contract', P); decal('ContractFace', Wp - 0.004, Hp - 0.004, (0, -0.003, Hp / 2), txt, normal='-Y')
    grip((0, 0, 0.02))
    return export('bt_contract', hand=True)

def glasses():
    """Daniel's round wire glasses (they fly off on the swing). Width 0.5 (head 0.5), front at -Y."""
    reset(); wire, lens = mat('GlassesWire', '#151515', 0.35), mat('GlassesLens', '#D6EEF8', 0.08)
    P = []
    for s in (-1, 1):
        P.append(torus('Rim', 0.085, 0.011, (s * 0.115, 0, 0.1), wire, rot=(PI / 2, 0, 0), maj=32, mino=16))
        P.append(cyl('Lens', 0.08, 0.008, (s * 0.115, 0, 0.1), lens, verts=32, rot=(PI / 2, 0, 0)))
        P.append(tube('Temple', [(s * 0.198, 0.0, 0.11), (s * 0.235, 0.12, 0.11), (s * 0.24, 0.3, 0.1), (s * 0.235, 0.36, 0.05)], 0.009, wire, sides=16))
    P.append(tube('Bridge', [(-0.032, 0, 0.12), (0, 0, 0.135), (0.032, 0, 0.12)], 0.009, wire, sides=16))
    on_ground(P); join('Glasses', P)
    return export('bt_glasses')

def wallet():
    reset(); lea, inn, st = mat('Leather', '#6B4226', 0.6), mat('LeatherIn', '#8E5D3A', 0.6), mat('Stitch', '#E8D9B8', 0.5)
    # an open wallet: two boxes meeting in a V at the spine
    L = part('HalfL', (0.2, 0.022, 0.15), (-0.1, 0, 0.075), lea, bevel=0.005); Rr = part('HalfR', (0.2, 0.022, 0.15), (0.1, 0, 0.075), lea, bevel=0.005)
    for o, s in ((L, 1), (Rr, -1)):
        o.matrix_world = Matrix.Rotation(s * 0.45, 4, 'Z') @ o.matrix_world; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    pk = part('Pocket', (0.17, 0.01, 0.07), (0.1 * math.cos(0.45) - 0.004, -0.1 * math.sin(0.45) - 0.0145, 0.05), inn, rot=(0, 0, -0.45))
    on_ground([L, Rr, pk]); join('Wallet', [L, Rr, pk]); grip((0, 0.0, 0.075))
    return export('bt_wallet', hand=True)

def sign_deal():
    reset(); p = os.path.join(TEX, 'bt_sign_deal.png')
    text_tex(p, [('ONE KID', '#1E1E1E', 1.0), ('=', '#B0201A', 0.7), ('ONE NEW BOAT', '#1E1E1E', 1.0)], W=768, H=512, bg='#F2E8CF', border=('#7A4E2A', 10))
    wood, face = rmat('WoodPlanks', '#7A4E2A', 'SignWood'), imat('SignDeal', p, rough=0.6)
    Wb, Hb = 2.4, 1.6
    P = [part('Board', (Wb, 0.12, Hb), (0, 0, 1.3 + Hb / 2), wood)]
    for s in (-1, 1): P.append(part('SignPost', (0.18, 0.18, 1.3 + Hb + 0.15), (s * (Wb / 2 - 0.25), 0.15, (1.3 + Hb + 0.15) / 2), wood))
    on_ground(P); join('SignDeal', P); decal('SignFace', Wb - 0.16, Hb - 0.16, (0, -0.06 + 0.001, 1.301 + Hb / 2), face, normal='-Y')
    scale_check(); return export('bt_sign_deal')

ALL = dict(boat_new=boat_new, tarp=tarp, boat_old=boat_old, boat_broken=boat_broken, oar=oar, anchor=anchor, rope_coil=rope_coil,
           rope_throw=rope_throw, rope_moor=rope_moor, knife=knife, bowl=name_bowl, pancakes=pancakes, paint_can=paint_can,
           brush=paint_brush, monster_back=monster_back, monster_eye=monster_eye, monster_jaws=monster_jaws,
           monster_shadow=monster_shadow, fish_crate=fish_crate, crate=crate, fish=fish, lantern=lantern, lantern_post=lantern_post,
           ladder=ladder, key=boat_key, contract=contract, glasses=glasses, wallet=wallet, sign=sign_deal)

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if not a.startswith('-')] or list(ALL)
    res = {}
    for n in names:
        try: res[n] = ALL[n]()
        except Exception as e:
            import traceback; traceback.print_exc(); res[n] = 'ERROR ' + str(e)
    print('\nSUMMARY'); [print(f'  {k:16s} {"PASS" if v is True else v}') for k, v in res.items()]
