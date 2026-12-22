# s10 "The Last Street": the board-town props (docs/ASSETS.md 5.2, 5.3, 5.7, 5.9, 5.10, 5.4 toy knight).
# Kit conventions (gdkit / cwkit / bt2kit): Blender Z up, 1 u = 1 scene unit, FRONT faces -Y (three +Z), origin on the floor.
#   ch_street_sign  6.2 tall cast-iron post (dark green, fluted base, a pawn finial PostPawn), a double blade 4.4 x 1.4 at
#                   y 5.0 (SignBlade: green enamel + white border; the text is a canvas the code swaps per copy; both faces read
#                   correctly from their own side), the "no going back" disc NoBack (1.3 u) at y 3.6. The sign is READ from
#                   First Street looking +Z, so its text face is three -Z (= the model's BACK): sets.js places it with ry = 0 (the face already points three -Z).
#                   Empties BladeCentre, NoBackCentre.
#   ch_stone_pawn   2.3 tall granite chess pawn (PawnStone), base rim radius 0.65; three carved-face heads PawnHeadA (sleepy),
#                   PawnHeadB (o-mouth), PawnHeadC (half smile) (code shows one); empties Rim (base rim at three -Z), Top.
#   ch_chime_ring   brass ring for cw_clock_tower's -Z face (tower-local, scale 1): inner r 1.23, outer 1.68, 12 bulbs
#                   ChimeBulb_1..12 at the hour marks (own materials; bulb 12 at the top, 1 at one o'clock seen from the front).
#                   Origin = the face centre; the ring's back sits on the face plane. Front = three +Z: sets.js turns it PI.
#   ch_bread_sign   a golden loaf 2.6 x 1.1 x 1.0 (BreadCrust, scored, floured) on an iron bracket 1.2 tall (BreadIron).
#   ch_chess_clock  the lore monument: walnut case 3.6 x 2.2 x 1.4 on a 1.2 plinth (PlinthStone, moss), faces ChessFaceTown
#                   (left) / ChessFaceFog (right), hand pivots HandTown / HandFog (rotate about three local Z), flags FlagTown /
#                   FlagFog, plungers PlungerTown (down) / PlungerFog (up) (move along three Y), plaque "THE LONG GAME".
#   (ch_toy_knight is the cast's: src/models/ch_wear.py)
# Run: python3 src/models/ch_props.py [sign pawn chime bread clock]
from gdkit import *
import bmesh

def done(name):
    assert name.startswith('ch_'), 'export only new ch_* names (symlink trap): ' + name
    export_extras(name)

def apply_all(o):
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

def smooth_all(o, ang=40):
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang)); return o

def draw_c(d, c, t, f, fill):
    bb = d.textbbox((0, 0), t, font=f); w, h = bb[2] - bb[0], bb[3] - bb[1]
    d.text((c[0] - w / 2 - bb[0], c[1] - h / 2 - bb[1]), t, font=f, fill=fill)

def uv_faces(o, fn):
    """Per-face UVs: fn(normal, co) -> (u, v) or None (keep)."""
    me = o.data; lay = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            r = fn(p.normal, me.vertices[me.loops[li].vertex_index].co)
            if r is not None: lay.data[li].uv = r

def face_mat(o, m, ny=-1, scale=None):
    """Give the faces of o whose normal points along Blender Y*ny material m with a planar 0..1 UV over its bbox (x, z),
    reading left-to-right from that side. No separate decal: nothing coplanar, no z-fight."""
    o.data.materials.append(m); k = len(o.data.materials) - 1; me = o.data
    xs = [v.co.x for v in me.vertices]; zs = [v.co.z for v in me.vertices]; x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
    lay = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        if p.normal.y * ny > 0.9:
            p.material_index = k
            for li in p.loop_indices:
                co = me.vertices[me.loops[li].vertex_index].co; u = (co.x - x0) / (x1 - x0)
                lay.data[li].uv = (u if ny < 0 else 1 - u, (co.z - z0) / (z1 - z0))
    return o

# ============================================================================================================ street sign
def blade_arr(text='1ST ST', sub=None, W=1024, H=326):
    def dr(d, img):
        d.rounded_rectangle((10, 10, W - 10, H - 10), 26, outline=(246, 246, 238), width=16)
        f = font(FONT_BLACK, 190 if not sub else 150)
        draw_c(d, (W / 2, H / 2 + (0 if not sub else -34)), text, f, (248, 248, 240))
        if sub: draw_c(d, (W / 2, H - 70), sub, font(FONT_BLACK, 58), (248, 248, 240))
    a = text_arr(W, H, (34, 96, 62), dr)
    return np.clip(a * (0.95 + 0.07 * fbm(W, 3, (8, 16, 32))[:H, :W, None]), 0, 1)

def noback_arr(S=512):
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.ellipse((4, 4, S - 4, S - 4), fill=(200, 36, 32, 255)); d.ellipse((58, 58, S - 58, S - 58), fill=(250, 250, 246, 255))
    # a U-shaped back-arrow (goes up, turns, comes back down) in black
    k = (20, 20, 24, 255); w = 34
    d.arc((170, 120, 350, 300), 180, 360, fill=k, width=w)
    d.line((187, 210, 187, 380), fill=k, width=w); d.line((333, 210, 333, 330), fill=k, width=w)
    d.polygon([(290, 318), (376, 318), (333, 392)], fill=k)
    # the red bar across it
    d.line((120, 392, 392, 120), fill=(200, 36, 32, 255), width=46)
    a = np.asarray(img).astype(np.float32) / 255
    rgb = a[..., :3] * (0.96 + 0.05 * fbm(S, 9, (16, 32, 64)))[..., None]
    return np.concatenate([np.clip(rgb, 0, 1), a[..., 3:]], -1)

def build_sign():
    reset(); seed(201)
    iron = tmat('PostIron', lambda: paint_arr((0.10, 0.24, 0.17), 4, 256, 0.1, 0.25), rough=0.42, metal=0.35)
    edge = pmat('SignEdge', (0.12, 0.34, 0.22), 0.4)
    blade = tmat('SignBlade', lambda: blade_arr('MAIN ST'), key='ch_blade', rough=0.35)
    nb = tmat('NoBack', lambda: noback_arr()[..., :3], key='ch_noback', rough=0.45)
    nbb = pmat('NoBackRear', (0.62, 0.63, 0.65), 0.45, 0.6)
    P = []
    # post: fluted base, shaft, collar, top cap (lathe, three y = Blender z)
    P.append(lathe_uv('PostBase', [(0.0, 0.0), (0.34, 0.0), (0.34, 0.1), (0.28, 0.16), (0.27, 0.62), (0.2, 0.74), (0.16, 0.86), (0.12, 0.9), (0.0, 0.9)], iron, 24))
    P.append(ks.fluted('PostShaft', 0.88, 4.2, 0.085, iron, 10, 24))
    P.append(lathe_uv('PostCollar', [(0.0, 3.4), (0.13, 3.4), (0.16, 3.48), (0.13, 3.56), (0.0, 3.56)], iron, 20))
    P.append(lathe_uv('PostCap', [(0.0, 4.16), (0.15, 4.16), (0.2, 4.24), (0.2, 4.3), (0.0, 4.3)], iron, 20))
    # the blade (4.4 x 1.4 x 0.09) centred on the post top, edges enamel green, both faces SignBlade
    b = box('Blade', (4.4, 0.09, 1.4), (0, 0, 5.0), edge, 0.015, 1); apply_all(b)
    face_mat(b, blade, -1); face_mat(b, blade, +1); P.append(b)
    # bracket under the blade, finial with the little pawn on top
    P.append(box('BladeShoe', (0.5, 0.2, 0.12), (0, 0, 4.25), iron, 0.02, 1))
    P.append(box('BladeHat', (0.5, 0.2, 0.1), (0, 0, 5.75), iron, 0.02, 1))
    P.append(lathe_uv('PostPawn', [(0.0, 5.8), (0.16, 5.8), (0.16, 5.85), (0.11, 5.88), (0.075, 6.0), (0.1, 6.02), (0.1, 6.05), (0.05, 6.06),
                                   (0.075, 6.09), (0.09, 6.13), (0.075, 6.18), (0.04, 6.2), (0.0, 6.205)], iron, 20))
    # "no going back" disc on an arm in front of the post (three -Z = Blender +Y side), its face toward three -Z
    disc = cyl('NoBackDisc', 0.65, 0.03, (0, 0.17, 3.6), nbb, 40, (PI / 2, 0, 0)); apply_all(disc)
    face_mat(disc, nb, +1); P.append(disc)                                              # its face toward Blender +Y (three -Z)
    P.append(box('NoBackArm', (0.12, 0.2, 0.12), (0, 0.08, 3.6), iron, 0.02, 1))
    for o in P:
        if o.name in ('BladeShoe', 'BladeHat', 'NoBackArm'): uvbox(o, 1.0)
    add_empty('BladeCentre', (0, 0, 5.0)); add_empty('NoBackCentre', (0, 0.19, 3.6))
    done('ch_street_sign')

# ============================================================================================================ stone pawn
def granite_arr(size=512, seed_=31, face=None):
    rng = np.random.default_rng(seed_)
    n = fbm(size, seed_, (8, 16, 32, 64, 128)); col = np.array([0.60, 0.60, 0.59])[None, None] * (0.82 + 0.3 * n)[..., None]
    sp = rng.random((size, size)); col[sp > 0.93] *= 0.7; col[sp < 0.05] *= 1.15
    lich = np.clip(fbm(size, seed_ + 3, (6, 12, 24)) * 2.2 - 1.45, 0, 1)[..., None]
    col = col * (1 - 0.45 * lich) + np.array([0.62, 0.66, 0.48])[None, None] * 0.45 * lich
    if face is not None: col = face(col, size)
    return np.clip(col, 0, 1)

def face_groove(kind):
    """A soft carved kid face centred on a front-projected texture (u = x / 2R + 0.5, v = (z - zc) / 2R + 0.5)."""
    def f(col, size):
        H, W = col.shape[:2]; img = Image.new('L', (W, H), 0); d = ImageDraw.Draw(img)
        c0, c1, s = W * 0.5, H * 0.5, W * 0.5                     # px per head radius
        ex, ey, lw = 0.3 * s, 0.1 * s, max(4, int(0.05 * s))
        if kind == 'A':     # sleepy: closed arcs, a small soft mouth
            for sx in (-1, 1): d.arc((c0 + sx * ex - 0.13 * s, c1 - ey - 0.1 * s, c0 + sx * ex + 0.13 * s, c1 - ey + 0.08 * s), 20, 160, fill=255, width=lw)
            d.arc((c0 - 0.11 * s, c1 + 0.16 * s, c0 + 0.11 * s, c1 + 0.3 * s), 20, 160, fill=255, width=lw)
        if kind == 'B':     # round eyes, a small o-mouth
            for sx in (-1, 1): d.ellipse((c0 + sx * ex - 0.06 * s, c1 - ey - 0.08 * s, c0 + sx * ex + 0.06 * s, c1 - ey + 0.08 * s), fill=255)
            d.ellipse((c0 - 0.06 * s, c1 + 0.18 * s, c0 + 0.06 * s, c1 + 0.32 * s), outline=255, width=lw)
        if kind == 'C':     # a half smile
            for sx in (-1, 1): d.ellipse((c0 + sx * ex - 0.05 * s, c1 - ey - 0.07 * s, c0 + sx * ex + 0.05 * s, c1 - ey + 0.07 * s), fill=255)
            d.arc((c0 - 0.2 * s, c1 + 0.0 * s, c0 + 0.2 * s, c1 + 0.3 * s), 30, 120, fill=255, width=lw)
        g = np.asarray(img.filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255
        lo = np.roll(g, 4, 0)                                   # a lit lower lip on each groove (light from above)
        return col * (1 - 0.5 * g[..., None]) + 0.16 * np.clip(lo - g, 0, 1)[..., None]
    return f

def build_pawn():
    reset(); seed(301)
    st = tmat('PawnStone', lambda: granite_arr(512, 31), rough=0.9)
    prof = [(0.0, 0.0), (0.65, 0.0), (0.65, 0.2), (0.6, 0.25), (0.525, 0.27), (0.525, 0.4), (0.47, 0.44), (0.42, 0.55), (0.36, 0.8),
            (0.31, 1.05), (0.29, 1.22), (0.33, 1.27), (0.475, 1.31), (0.475, 1.39), (0.33, 1.43), (0.275, 1.48), (0.275, 1.56), (0.0, 1.56)]
    body = lathe_uv('PawnBody', prof, st, 40, su=3.0, sv=0.9)
    noisy(body, 0.006, 3, 8.0)
    R, zc = 0.425, 1.875
    for k, kind in enumerate('ABC'):
        fm = tmat(f'PawnFace{kind}', lambda kind=kind, k=k: granite_arr(512, 31, face_groove(kind)), key=f'ch_pawnface_{kind}', rough=0.9)
        h = sphere_uv(f'PawnHead{kind}', R, (0, 0, zc), st, seg=40, rings=24)
        h.data.materials.append(fm); me = h.data; lay = me.uv_layers['UVMap']
        for p in me.polygons:
            if p.normal.y < -0.05:          # the front hemisphere (three +Z): the face, front-projected
                p.material_index = 1
                for li in p.loop_indices:
                    co = me.vertices[me.loops[li].vertex_index].co
                    lay.data[li].uv = (co.x / (2 * R) + 0.5, (co.z - zc) / (2 * R) + 0.5)
    add_empty('Rim', (0, 0.65, 0.0)); add_empty('Top', (0, 0, 2.3))
    done('ch_stone_pawn')

# ============================================================================================================ chime ring
def build_chime():
    reset(); seed(401)
    br = tmat('ChimeBrass', lambda: brushed_arr((0.72, 0.55, 0.28), 41, 256, 0.25, 0.2), rough=0.32, metal=0.8)
    r0, r1 = 1.23, 1.68; rm = (r0 + r1) / 2
    ring = lth('ChimeRingBody', [(r0, 0.0), (r1, 0.0), (r1, 0.06), (r1 - 0.04, 0.1), (r0 + 0.04, 0.1), (r0, 0.06), (r0, 0.0)], br, 64)
    ring.rotation_euler = (PI / 2, 0, 0); apply_all(ring)    # ring in the XZ plane, front toward Blender -Y (three +Z)
    for o in [ring]: ring.location = (0, 0, 0)
    for k in range(1, 13):
        a = PI / 2 - k * 2 * PI / 12                          # 12 at the top, clockwise seen from the front (-Y)
        x, z = rm * math.cos(a), rm * math.sin(a)
        m = pmat(f'ChimeBulb_{k}', (0.95, 0.92, 0.82), 0.3); m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1.0, 0.78, 0.38, 1)
        m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.0
        cup = cyl(f'ChimeCup_{k}', 0.15, 0.05, (x, -0.12, z), br, 16, (PI / 2, 0, 0))
        bulb = blob(f'ChimeBulb_{k}', 0.13, (x, -0.19, z), m, (1, 0.8, 1), 16, 10)
    done('ch_chime_ring')

# ============================================================================================================ bread sign
def crust_arr(size=512):
    n = fbm(size, 51, (6, 12, 24, 48)); yy, xx = np.mgrid[0:size, 0:size] / size
    col = np.array([0.72, 0.43, 0.16])[None, None] * (0.85 + 0.3 * n)[..., None]
    # three diagonal score marks (lighter inside, dark edges), along u around the loaf top
    for c in (0.3, 0.5, 0.7):
        dd = np.abs((xx - c) - (yy - 0.5) * 0.25)
        sc = np.exp(-(dd / 0.018) ** 2) * (np.abs(yy - 0.5) < 0.2)
        col = col * (1 - 0.15 * sc[..., None]) + np.array([0.93, 0.83, 0.62])[None, None] * 0.6 * sc[..., None]
    fl = np.clip(fbm(size, 52, (16, 32, 64)) * 2 - 1.1, 0, 1)[..., None] * (np.abs(yy - 0.5) < 0.25)[..., None]
    col = col * (1 - 0.5 * fl) + 0.95 * 0.5 * fl
    return np.clip(col, 0, 1)

def build_bread():
    reset(); seed(501)
    cr = tmat('BreadCrust', crust_arr, key='ch_crust', rough=0.6)
    ir = pmat('BreadIron', (0.06, 0.06, 0.065), 0.45, 0.6)
    loaf = sphere_uv('Loaf', 0.5, (0, 0, 1.75), cr, (2.6, 1.1, 1.0), 40, 20)
    # flatten the bottom a little (a loaf sits on its base)
    for v in loaf.data.vertices:
        if v.co.z < 1.55: v.co.z = 1.55 - (1.55 - v.co.z) * 0.4
    me = loaf.data; lay = me.uv_layers['UVMap']
    for p in me.polygons:
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co; lay.data[li].uv = (co.x / 2.6 + 0.5, (co.y / 1.1) * 0.9 + 0.5)
    P = [rod('BrPost', (0, 0, 0), (0, 0, 1.45), 0.05, ir), rod('BrBar', (-0.9, 0, 1.45), (0.9, 0, 1.45), 0.04, ir),
         rod('BrL', (-0.9, 0, 1.45), (-0.9, 0, 1.58), 0.03, ir), rod('BrR', (0.9, 0, 1.45), (0.9, 0, 1.58), 0.03, ir),
         box('BrFoot', (0.5, 0.5, 0.06), (0, 0, 0.03), ir, 0.01, 1)]
    for a in (-1, 1): P.append(rod(f'BrStrut{a}', (0, 0, 0.6), (a * 0.6, 0, 1.45), 0.025, ir))
    done('ch_bread_sign')

# ============================================================================================================ chess clock
def walnut_arr(): return wood_arr((0.36, 0.2, 0.11), 61, 512, 1.1, 0.0)

def clockface_arr(S=512, red=False):
    def dr(d, img):
        d.ellipse((6, 6, S - 6, S - 6), outline=(40, 34, 30), width=10)
        f = font(FONT_BLACK, 50)
        for k in range(1, 13):
            a = PI / 2 - k * 2 * PI / 12; draw_c(d, (S / 2 + 0.38 * S * math.cos(a), S / 2 - 0.38 * S * math.sin(a)), str(k), f, (30, 26, 24))
        for k in range(60):
            a = k * 2 * PI / 60; r0 = 0.46 * S if k % 5 else 0.44 * S
            d.line((S / 2 + r0 * math.cos(a), S / 2 + r0 * math.sin(a), S / 2 + 0.48 * S * math.cos(a), S / 2 + 0.48 * S * math.sin(a)), fill=(40, 34, 30), width=3)
        if red: d.pieslice((S * 0.5 - 0.3 * S, S * 0.5 - 0.3 * S, S * 0.5 + 0.3 * S, S * 0.5 + 0.3 * S), 300, 345, fill=(196, 60, 50))
    a = text_arr(S, S, (236, 228, 206), dr)
    return np.clip(a * (0.94 + 0.08 * fbm(S, 63, (8, 16, 32)))[..., None], 0, 1)

def plaque_arr(W=1024, H=256):
    def dr(d, img):
        d.rectangle((8, 8, W - 8, H - 8), outline=(70, 46, 18), width=8)
        draw_c(d, (W / 2, H * 0.38), 'THE LONG GAME', font(FONT_BLACK, 96), (64, 40, 14))
        draw_c(d, (W / 2, H * 0.74), 'TOWN  vs  FOG  -  BEGUN 1926', font(FONT_BLACK, 50), (64, 40, 14))
    a = text_arr(W, H, (196, 150, 70), dr)
    g = fbm(W, 64, (8, 16, 32))[:H, :W]
    return np.clip(a * (0.82 + 0.3 * g)[..., None], 0, 1)

def build_clock():
    reset(); seed(601)
    wal = tmat('ClockWalnut', walnut_arr, key='ch_walnut', rough=0.45)
    stone = tmat('PlinthStone', lambda: ashlar_arr((0.66, 0.64, 0.6), 65, 512, rows=2, per=2, moss=(0.0, 0.35)), rough=0.85)
    brass = tmat('ClockBrass', lambda: brushed_arr((0.74, 0.56, 0.28), 66, 256, 0.3, 0.3), rough=0.3, metal=0.8)
    fT = tmat('ChessFaceTown', lambda: clockface_arr(), key='ch_face_town', rough=0.35)
    fF = tmat('ChessFaceFog', lambda: clockface_arr(red=True), key='ch_face_fog', rough=0.35)
    blk = pmat('ClockHand', (0.05, 0.05, 0.055), 0.4, 0.3)
    red = pmat('ClockFlag', (0.72, 0.12, 0.1), 0.5)
    pl = tmat('ClockPlaque', plaque_arr, key='ch_plaque', rough=0.35, metal=0.6)
    P = []
    p = box('Plinth', (4.2, 2.0, 1.2), (0, 0, 0.6), stone, 0.05, 2); uvbox(p, 0.5); P.append(p)
    p = box('PlinthCap', (4.4, 2.2, 0.14), (0, 0, 1.27), stone, 0.04, 2); uvbox(p, 0.5); P.append(p)
    case = box('Case', (3.6, 1.4, 2.2), (0, 0, 1.34 + 1.1), wal, 0.05, 2); wood_uv(case, long_axis=0); P.append(case)
    top = box('CaseTop', (3.75, 1.5, 0.12), (0, 0, 1.34 + 2.26), wal, 0.03, 2); wood_uv(top, long_axis=0); P.append(top)
    zc = 1.34 + 1.12
    for sx, m, tag in ((-0.9, fT, 'Town'), (0.9, fF, 'Fog')):
        fc = cyl(f'FaceDisc{tag}', 0.6, 0.06, (sx, -0.73, zc), brass, 48, (PI / 2, 0, 0)); apply_all(fc); face_mat(fc, m, -1); P.append(fc)
        bez = lth(f'Bezel{tag}', [(0.6, 0.0), (0.68, 0.0), (0.68, 0.06), (0.64, 0.1), (0.6, 0.1), (0.6, 0.0)], brass, 48)
        bez.rotation_euler = (PI / 2, 0, 0); bez.location = (sx, -0.7, zc); P.append(bez)
        hand = box(f'HandMesh{tag}', (0.05, 0.02, 0.5), (0, -0.0, 0.22), blk, 0.005, 1)
        hp = group(f'Hand{tag}', [hand], (0, 0, 0)); hp.location = (sx, -0.79, zc); hp.rotation_euler = (0, 0.6 if tag == 'Town' else -0.4, 0)
        fl = prism(f'FlagMesh{tag}', [(0, 0), (0.14, 0.05), (0, 0.11)], 0.012, red, (0.0, 0.0, 0.5))
        fg = group(f'Flag{tag}', [fl], (0, 0, 0)); fg.location = (sx, -0.79, zc)
        down = tag == 'Town'
        pm = lth(f'PlungerMesh{tag}', [(0.0, 0.0), (0.09, 0.0), (0.09, 0.32), (0.18, 0.36), (0.18, 0.44), (0.12, 0.48), (0.0, 0.48)], brass, 24)
        pg = group(f'Plunger{tag}', [pm], (0, 0, 0)); pg.location = (sx, 0.1, 1.34 + 2.32 - (0.22 if down else 0.0))
        P.append(cyl(f'PlungerSleeve{tag}', 0.16, 0.06, (sx, 0.1, 1.34 + 2.35), brass, 24))
    pq = box('Plaque', (2.6, 0.06, 0.66), (0, -1.03, 0.62), brass, 0.01, 1); apply_all(pq); face_mat(pq, pl, -1); P.append(pq)
    done('ch_chess_clock')

if __name__ == '__main__':
    want = sys.argv[1:] or ['sign', 'pawn', 'chime', 'bread', 'clock']
    for w in want: {'sign': build_sign, 'pawn': build_pawn, 'chime': build_chime, 'bread': build_bread, 'clock': build_clock}[w]()
