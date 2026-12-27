# #22 "We Sleep Standing Up": THE WORLD (world part). Real scale (1 u = 1 m; R6 Daniel 2.24, Mia 1.73, Dad 2.77).
# Blender Z-up, FRONT = -Y (= +Z in three.js), origin = the ground centre of the footprint unless noted. Every asset has named
# nodes so web/story/m22/world22.js can rig it as a pure function of time.
#
#   t22_house_open_a..e  the #17 row houses (t17_town.py house(): same palettes, siding, porch, roof, chimney) REBUILT with the two
#                 UPSTAIRS FRONT WINDOWS as REAL OPENINGS into two small bedrooms (a person strapped to a board can be seen through
#                 the glass, a giant finger can go in, the glass can be smashed). Rooms: x -3.28..-0.12 (L) / 0.12..3.28 (R),
#                 y -3.28..-0.3 (3.0 deep), floor top z 2.33, ceiling z 5.3 (2.97 clear). Openings x +-1.0..+-2.2 (1.2 wide),
#                 z 3.65..5.1 (sill 1.32 above the room floor). Nodes: Body, Roof, Chimney, Porch, RoomL / RoomR (the lining:
#                 wallpaper 'RoomPaper22', planks 'RoomFloor22', trims 'RoomTrim22', curtains 'RoomCurtain22'; world22 clones
#                 them per room for lit / dark), SashL / SashR (the glass pane 'Pane22' + meeting rail + muntins: hidden when the
#                 window is open / smashed), Aerial (a, c, e: a TV aerial on the chimney). Empties: WinL / WinR (the opening
#                 centre on the outer wall plane), RoomL_back / RoomR_back (the back wall centre at floor level: a board goes there).
#   t22_bakery    the #17 bakery (front gable, plaster) rebuilt: the sign BAKERY, the UPSTAIRS LEFT window a real opening into the
#                 baker's bedroom (RoomL, SashL, WinL, RoomL_back as above: room x -2.78..-0.12, y -2.78..-0.3, floor z 2.9,
#                 ceiling z 5.15), the SHOP WINDOW a real glazed bay with a lit display (loaves, rolls, a cake: 'ShopBack22'
#                 lit), node ShopPane (its glass), and THE DEEP AWNING: 'Awning22' (striped canvas 3.9 x 2.05, wall edge z 3.32,
#                 front edge z 2.78, a scalloped valance; a MORPH TARGET 'Dent' = the canvas centre pushed 0.24 down for the
#                 BOING), 'AwningFrame' (iron arms + front bar + wall rail). (world22 scales the bakery x 1.3.) Empty AwningTop =
#                 the canvas centre (top surface).
#   t22_floursack a burlap flour sack (stencilled FLOUR, tied neck), slumped. 0.62 x 0.42 x 0.7.
#   t22_stone     THE STONE: 'Slab' (a hewn grey slab 3.4 x 3.8 x 0.9, chamfered + chipped edges, origin = its bottom centre;
#                 world22 tilts it 10 deg and lays the carved face decal on its front), 'Base' (a moulded plinth 4.4 x 2.0 x 0.62
#                 on a step 5.6 x 3.0 x 0.22, top at z 0.635).
#   t22_bonfire   THE BONFIRE of boards: a stone ring r 2.3, a teepee of 18 standing boards (straps + buckles still on some),
#                 charred toward the bottom, logs + embers at the base ('Embers22' emissive), node GoldBoard (the Mayor's gold
#                 board on top, red velvet straps). ~5.6 tall.
#   t22_aerial    a rooftop TV aerial: mast + boom + elements + a bracket (2.6 tall). Origin = the mast foot.
#   t22_bread     the GREEN FUZZY BREAD: a split-top loaf, bright green with darker mould spots + a crust of fuzz tufts. 0.46 long.
#   t22_deskbox   the CLEAR YOUR DESK box: an open cardboard box with flaps, a potted plant, a red stapler, a mug, a frame and the
#                 white note CLEAR YOUR DESK on the front. 0.56 x 0.4 x 0.3 (0.62 with the plant). Origin = the box bottom centre.
#   t22_babypack  a padded pastel baby carrier-backpack hanging from a wall hook rail by its strap loop (the baby is cast: it sits
#                 in the seat, legs out of the leg holes). Node Pack (pivot = the hook point), Rail (the wooden rail + 3 brass hooks
#                 1.0 apart: put one Pack per hook). Empty Seat = where the baby's hips go.
# Run: python3 src/models/t22_world.py [houses bakery floursack stone bonfire aerial bread deskbox babypack]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t17_town import *              # t17 house kit: PALS, chim17, win_dark, porch, HW, HD, ZE, RISE, PFL + t15 / t12 / houses kit
import t17_town as T17
import random
import houses as HK
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def pm(name, rgb, rough=0.55, metal=0.0, emit=None, es=0.0):
    m = mat(name, rgb, rough); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m
def amat(name, rgb, alpha, rough=0.08):
    m = mat(name, rgb, rough); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = alpha
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    try: m.blend_method = 'BLEND'
    except Exception: pass
    return m
def sph(r, loc, m, scale=(1, 1, 1), seg=24, ring=14):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=(0, 0, 0))
    o = bpy.context.object; o.scale = scale; apply(o); o.location = loc; apply(o); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def TM(name, arr, rough=0.7): return HK.tmat(name, np.clip(np.asarray(arr, np.float32), 0, 1).copy(), rough)

def tbw(size, loc, m, s, bev=0.0):
    """a textured box whose UVs are projected in WORLD coordinates (pieces of one wall line up: siding courses, bricks)."""
    o = bx(size, loc, m, bev); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False); return uvp(o, s)
def empty_at(name, loc):
    bpy.ops.object.empty_add(location=loc); e = bpy.context.object; e.name = name; return e
def text_np(lines, W, H, bg, ink, border=None, sizes=None, font=FONT, rot=0):
    img = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(img)
    if border: d.rectangle([6, 6, W - 7, H - 7], outline=border, width=max(6, W // 60))
    n = len(lines); sizes = sizes or [int(H * 0.62 / n)] * n
    tot = sum(sizes) * 1.12; y = (H - tot) / 2
    for t, s in zip(lines, sizes):
        f = ImageFont.truetype(font, s); bb = d.textbbox((0, 0), t, font=f)
        d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y - bb[1]), t, font=f, fill=ink); y += s * 1.12
    if rot: img = img.rotate(rot, resample=Image.BICUBIC, fillcolor=bg)
    return np.flipud(np.asarray(img).astype(np.float32) / 255).copy()

def paper_tex(base, stripe, dot, seed, n=256):
    """wallpaper: soft vertical stripes + a small dot motif (tiles)."""
    a = np.ones((n, n, 3), np.float32) * np.array(base, np.float32)
    x = np.arange(n)[None, :] * np.ones((n, 1)); y = np.arange(n)[:, None] * np.ones((1, n))
    s = ((x % 64) < 18)[..., None]; a = np.where(s, a * 0.0 + np.array(stripe, np.float32), a)
    for cx in range(40, n, 64):
        for cy in range(16, n, 64):
            yy = cy + (32 if (cx // 64) % 2 else 0)
            m = ((x - cx) ** 2 + (y - (yy % n)) ** 2) < 36
            a[m] = np.array(dot, np.float32)
    return np.clip(a * (0.97 + 0.03 * HK.pn(n, n, 8, 8, seed)[..., None]), 0, 1)

ROOM_PAPERS = [((0.78, 0.84, 0.92), (0.88, 0.91, 0.96), (0.42, 0.52, 0.72)), ((0.92, 0.84, 0.74), (0.97, 0.91, 0.82), (0.72, 0.42, 0.34)),
               ((0.8, 0.9, 0.8), (0.9, 0.96, 0.88), (0.36, 0.58, 0.4)), ((0.92, 0.82, 0.88), (0.97, 0.9, 0.94), (0.66, 0.38, 0.56)),
               ((0.94, 0.9, 0.72), (0.98, 0.95, 0.84), (0.7, 0.56, 0.24))]

def room_mats(seed, kind=0):
    R = SimpleNamespace()
    base, stripe, dot = ROOM_PAPERS[kind % len(ROOM_PAPERS)]
    R.paper = TM('RoomPaper22_%d' % kind, paper_tex(base, stripe, dot, seed), 0.95)
    R.floor = TM('RoomFloor22', HK.plank_tex((0.55, 0.38, 0.24), seed + 1, planks=6), 0.8)
    R.trim = mat('RoomTrim22', (0.93, 0.91, 0.86), 0.6)
    R.curtain = mat('RoomCurtain22_%d' % kind, ((0.42, 0.5, 0.78), (0.78, 0.36, 0.3), (0.4, 0.62, 0.42), (0.7, 0.42, 0.62), (0.8, 0.66, 0.3))[kind % 5], 0.95)
    R.lamp = pm('RoomLamp22', (1.0, 0.92, 0.76), 0.4)
    R.iron = pm('RoomIron22', (0.2, 0.2, 0.22), 0.5, 0.6)
    R.frame = mat('RoomFrame22', (0.45, 0.3, 0.18), 0.6)
    R.pic = mat('RoomPicture22', (0.5, 0.66, 0.8), 0.6)
    return R

def room_lining(x0, x1, y0, y1, zf, zc, R, hole, name):
    """the inside of a small upstairs bedroom: floor, ceiling, 3 walls + the front wall's inside round the window hole
    hole = (hx0, hx1, hz0, hz1) on the front wall (y = y0). Lining 2 cm thick, 5 mm inside the cavity faces."""
    e = 0.005; t = 0.02; P = []
    P.append(tbw((x1 - x0 - 2 * e, y1 - y0 - 2 * e, 0.03), ((x0 + x1) / 2, (y0 + y1) / 2, zf + 0.015), R.floor, 1 / 1.6))
    P.append(tbw((x1 - x0 - 2 * e, y1 - y0 - 2 * e, t), ((x0 + x1) / 2, (y0 + y1) / 2, zc - e - t / 2), R.trim, 1))
    P.append(tbw((x1 - x0 - 2 * e, t, zc - zf), ((x0 + x1) / 2, y1 - e - t / 2, (zf + zc) / 2), R.paper, 1 / 1.4))      # back
    for xs, xx in ((-1, x0 + e + t / 2), (1, x1 - e - t / 2)):
        P.append(tbw((t, y1 - y0 - 2 * e, zc - zf), (xx, (y0 + y1) / 2, (zf + zc) / 2), R.paper, 1 / 1.4))
    hx0, hx1, hz0, hz1 = hole; yf = y0 + e + t / 2
    P.append(tbw((x1 - x0 - 2 * e, t, hz0 - zf), ((x0 + x1) / 2, yf, (zf + hz0) / 2), R.paper, 1 / 1.4))
    P.append(tbw((x1 - x0 - 2 * e, t, zc - hz1), ((x0 + x1) / 2, yf, (hz1 + zc) / 2), R.paper, 1 / 1.4))
    P.append(tbw((hx0 - x0 - e, t, hz1 - hz0), ((x0 + e + hx0) / 2, yf, (hz0 + hz1) / 2), R.paper, 1 / 1.4))
    P.append(tbw((x1 - e - hx1, t, hz1 - hz0), ((hx1 + x1 - e) / 2, yf, (hz0 + hz1) / 2), R.paper, 1 / 1.4))
    # skirting round the 3 walls, an inner window board (sill) + architrave round the hole
    P.append(bx((x1 - x0 - 0.06, 0.03, 0.12), ((x0 + x1) / 2, y1 - 0.04, zf + 0.09), R.trim, 0.008))
    for xx in (x0 + 0.04, x1 - 0.04): P.append(bx((0.03, y1 - y0 - 0.06, 0.12), (xx, (y0 + y1) / 2, zf + 0.09), R.trim, 0.008))
    P.append(bx((hx1 - hx0 + 0.2, 0.12, 0.04), ((hx0 + hx1) / 2, yf + 0.05, hz0 - 0.01), R.trim, 0.01))
    for xx in (hx0 - 0.04, hx1 + 0.04): P.append(bx((0.07, 0.03, hz1 - hz0 + 0.08), (xx, yf + 0.02, (hz0 + hz1) / 2), R.trim, 0.006))
    P.append(bx((hx1 - hx0 + 0.15, 0.03, 0.07), ((hx0 + hx1) / 2, yf + 0.02, hz1 + 0.04), R.trim, 0.006))
    # curtains tied back to the sides of the hole (inside the room, clear of the opening)
    for xx, sx in ((hx0 - 0.2, -1), (hx1 + 0.2, 1)):
        P.append(bx((0.28, 0.06, hz1 - hz0 + 0.25), (xx, yf + 0.06, (hz0 + hz1) / 2 + 0.08), R.curtain, 0.02))
        P.append(bx((0.32, 0.08, 0.05), (xx, yf + 0.08, hz0 + 0.45), R.frame, 0.01))
    P.append(rod((hx0 - 0.4, yf + 0.06, hz1 + 0.16), (hx1 + 0.4, yf + 0.06, hz1 + 0.16), 0.016, R.iron, 8))
    # a ceiling lamp (a shade on a short drop), a picture on a side wall, two wall brackets on the back wall (the board mounts)
    cx = (x0 + x1) / 2
    P.append(rod((cx, (y0 + y1) / 2, zc - 0.02), (cx, (y0 + y1) / 2, zc - 0.3), 0.012, R.iron, 6))
    P.append(cone(0.2, 0.08, 0.18, (cx, (y0 + y1) / 2, zc - 0.36), R.lamp, verts=16, rz=0))
    side_x = x0 + 0.04 if cx > 0 else x1 - 0.04
    P.append(bx((0.03, 0.55, 0.42), (side_x, (y0 + y1) / 2 + 0.3, zf + 1.75), R.frame, 0.01))
    P.append(bx((0.035, 0.45, 0.32), (side_x, (y0 + y1) / 2 + 0.3, zf + 1.75), R.pic, 0.005))
    for zz in (zf + 0.75, zf + 2.2): P.append(bx((0.6, 0.06, 0.07), (cx, y1 - 0.05, zz), R.iron, 0.01))
    o = join(P, name); return o

def window_open(w, h, M, shutters=True, crown=True):
    """window() without its glass / rails / muntins / curtains: the frame round a REAL opening (local wall plane y 0, outward -Y)."""
    P = []; ft, fd = 0.13, 0.16
    P.append(bx((w + 2 * ft, fd, ft), (0, -fd / 2, h + ft / 2), M.trim, 0.015))
    for s in (-1, 1): P.append(bx((ft, fd, h + 0.02), (s * (w / 2 + ft / 2), -fd / 2, h / 2), M.trim, 0.015))
    P.append(bx((w + 0.46, 0.3, 0.1), (0, -0.15, -0.05), M.trim, 0.02))
    P.append(bx((w + 0.16, 0.1, 0.14), (0, -0.05, -0.17), M.trim))
    if crown:
        P.append(bx((w + 0.5, 0.26, 0.1), (0, -0.13, h + ft + 0.05), M.trim, 0.02))
        P.append(bx((w + 0.34, 0.18, 0.08), (0, -0.09, h + ft + 0.14), M.trim))
    if shutters:
        sw = w * 0.5
        for s in (-1, 1):
            cx = s * (w / 2 + ft + sw / 2 + 0.05)
            P.append(tb((sw - 0.1, 0.05, h), (cx, -0.03, h / 2), M.louver, 1 / 0.55))
            for e in (-1, 1): P.append(bx((0.07, 0.09, h + 0.06), (cx + e * (sw / 2 - 0.035), -0.045, h / 2), M.shutter))
            for zz in (0, h / 2, h): P.append(bx((sw, 0.09, 0.08), (cx, -0.045, zz), M.shutter))
    return join(P, 'wino')

def reveal(hx0, hx1, hz0, hz1, y0, depth, m):
    """trim liners on the 4 sides of a hole through a wall (front face y0, depth into +Y)."""
    P = []; t = 0.03; yc = y0 + depth / 2
    P.append(bx((hx1 - hx0, depth, t), ((hx0 + hx1) / 2, yc, hz0 + t / 2), m)); P.append(bx((hx1 - hx0, depth, t), ((hx0 + hx1) / 2, yc, hz1 - t / 2), m))
    for xx in (hx0 + t / 2, hx1 - t / 2): P.append(bx((t, depth, hz1 - hz0), (xx, yc, (hz0 + hz1) / 2), m))
    return P

def sash(w, h, x, z0, y0, M, pane, name, cols=2):
    """the glazing in an opening: a pane + meeting rail + muntins + a thin frame (one node: hidden when open / smashed)."""
    P = [bx((w - 0.02, 0.012, h - 0.02), (x, y0 + 0.06, z0 + h / 2), pane)]
    P.append(bx((w, 0.06, 0.07), (x, y0 + 0.05, z0 + h / 2), M.trim))
    for k in range(1, cols): P.append(bx((0.045, 0.05, h), (x - w / 2 + k * w / cols, y0 + 0.05, z0 + h / 2), M.trim))
    for zz in (h / 4, 3 * h / 4): P.append(bx((w, 0.05, 0.04), (x, y0 + 0.05, z0 + zz), M.trim))
    for zz in (0.025, h - 0.025): P.append(bx((w, 0.07, 0.05), (x, y0 + 0.05, z0 + zz), M.trim))
    for xx in (x - w / 2 + 0.025, x + w / 2 - 0.025): P.append(bx((0.05, 0.07, h), (xx, y0 + 0.05, z0 + h / 2), M.trim))
    return join(P, name)

def aerial_parts(M, base=(0, 0, 0), h=2.6):
    """a TV aerial: a mast, a yagi boom with elements, a reflector; base = the mast foot."""
    x, y, z = base; P = [rod((x, y, z), (x, y, z + h), 0.025, M, 8)]
    for k in range(3): P.append(rod((x - 0.02, y - 0.06, z + 0.15 + k * 0.12), (x + 0.02, y + 0.06, z + 0.15 + k * 0.12), 0.012, M, 6))   # strap bands
    zb = z + h - 0.15; P.append(rod((x, y - 0.9, zb), (x, y + 0.6, zb), 0.018, M, 6))
    for k in range(7):
        yy = y - 0.85 + k * 0.2; L = 0.75 - k * 0.06
        P.append(rod((x - L / 2, yy, zb), (x + L / 2, yy, zb), 0.008, M, 5))
    P.append(rod((x - 0.45, y + 0.58, zb - 0.25), (x - 0.45, y + 0.58, zb + 0.25), 0.008, M, 5)); P.append(rod((x + 0.45, y + 0.58, zb - 0.25), (x + 0.45, y + 0.58, zb + 0.25), 0.008, M, 5))
    P.append(rod((x - 0.45, y + 0.58, zb), (x + 0.45, y + 0.58, zb), 0.01, M, 5))
    P.append(rod((x, y, zb - 0.6), (x, y - 0.3, zb), 0.01, M, 5))
    return P

# ================================================================== the open row houses
ZF, RC, RY1, WT = 2.3, 5.3, -0.3, 0.22      # room floor (structure top), room ceiling, room back wall (y), wall thickness
def house_open(k):
    pal, kind, seed, o = PALS[k]
    reset(); HK.RNG = np.random.default_rng(seed); globals()['RNG'] = HK.RNG
    M = HK.materials(pal, kind, seed)
    M.ridge = mat('RidgeCap', tuple(c * 0.75 for c in pal['roof']), 0.8); M.timber = mat('Timber', (0.33, 0.22, 0.14), 0.85)
    M.roof = tmat('Roof', HK.shingle_tex(pal['roof'], seed + 7), 0.9)
    M.soot = mat('Soot', (0.02, 0.018, 0.016), 1.0); M.dglass = mat('WindowDark', (0.07, 0.09, 0.14), 0.15)
    pane = amat('Pane22', (0.62, 0.72, 0.86), 0.22)
    ws = M.ws; ds = o['door']
    # --- the body: solid below the rooms, the upstairs built round two room cavities
    B = []
    B.append(tbw((2 * HW, 2 * HD, ZF), (0, 0, ZF / 2), M.wall, ws))
    B.append(tbw((2 * HW, HD - RY1, ZE - ZF), (0, (RY1 + HD) / 2, (ZF + ZE) / 2), M.wall, ws))                     # back block
    yr0 = -HD + WT
    for xa, xb in ((-HW, -3.28), (3.28, HW), (-0.12, 0.12)): B.append(tbw((xb - xa, RY1 - yr0, ZE - ZF), ((xa + xb) / 2, (yr0 + RY1) / 2, (ZF + ZE) / 2), M.wall, ws))
    B.append(tbw((2 * HW, RY1 - yr0, ZE - RC), (0, (yr0 + RY1) / 2, (RC + ZE) / 2), M.wall, ws))                    # ceiling slab
    holes = [(-2.2, -1.0), (1.0, 2.2)]; hz0, hz1 = 3.65, 3.65 + 1.45
    yc = -HD + WT / 2
    B.append(tbw((2 * HW, WT, hz0 - ZF), (0, yc, (ZF + hz0) / 2), M.wall, ws))
    B.append(tbw((2 * HW, WT, ZE - hz1), (0, yc, (hz1 + ZE) / 2), M.wall, ws))
    for xa, xb in ((-HW, -2.2), (-1.0, 1.0), (2.2, HW)): B.append(tbw((xb - xa, WT, hz1 - hz0), ((xa + xb) / 2, yc, (hz0 + hz1) / 2), M.wall, ws))
    # foundation, water table, corner boards, frieze, the belt course as a RING (never through the rooms)
    B.append(tb((2 * HW + 0.14, 2 * HD + 0.14, PF), (0, 0, PF / 2), M.stone, 1 / 1.5, 0.02))
    B.append(bx((2 * HW + 0.2, 2 * HD + 0.2, 0.07), (0, 0, PF + 0.02), M.trim))
    for cx in (-HW, HW):
        for cy in (-HD, HD): B.append(bx((0.26, 0.26, ZE - PF), (cx, cy, (ZE + PF) / 2), M.trim))
    for zc_, hh in ((3.05, 0.16), (ZE - 0.15, 0.3)):
        B.append(bx((2 * HW + 0.12, 0.12, hh), (0, -HD - 0.0, zc_), M.trim)); B.append(bx((2 * HW + 0.12, 0.12, hh), (0, HD, zc_), M.trim))
        for xs in (-1, 1): B.append(bx((0.12, 2 * HD + 0.12, hh), (xs * HW, 0, zc_), M.trim))
    # downstairs: door + big window (as house())
    B.append(on_front(door_leaf(M, glass=(k in 'bd')), ds * 1.55, PFL, -HD))
    B.append(on_front(door_surround(M, transom=(k in 'ac'), head=True, pilaster=0.14), ds * 1.55, PFL, -HD))
    B.append(on_front(window(1.4, 1.6, M, flower=(k in 'ad')), -ds * 1.45, 1.05, -HD))
    # upstairs: the two real openings (frame outside, reveal liners in the hole)
    sashes = []
    for (xa, xb), side in zip(holes, 'LR'):
        x = (xa + xb) / 2
        B.append(on_front(window_open(1.2, 1.45, M, shutters=True, crown=True), x, hz0, -HD))
        B += reveal(xa, xb, hz0, hz1, -HD, WT, M.trim)
        sashes.append(sash(1.2, 1.45, x, hz0, -HD, M, pane, 'Sash' + side))
    for xs in (-1, 1):
        for y in (-1.4, 1.4):
            B.append(on_side(win_dark(0.9, 1.4, M, shutters=False, cols=2) if y > 0 else window(0.9, 1.4, M, shutters=False, cols=2), xs, y, 1.1, HW))
            B.append(on_side(window(0.9, 1.25, M, shutters=False, cols=2) if (xs + y > 0) else win_dark(0.9, 1.25, M, shutters=False, cols=2), xs, y, 3.7, HW))
        B.append(on_side(round_window(0.36, M), xs, 0, ZE + 0.85, HW))
    for x in (-1.6, 1.6):
        B.append(on_back(win_dark(1.0, 1.4, M, shutters=False, cols=2), x, 1.1, HD)); B.append(on_back(window(1.0, 1.25, M, shutters=False, cols=2), x, 3.7, HD))
    R = roof(HW, HD, ZE, RISE, M, o=0.45, ox=0.4, wallmat=M.wall, ws=M.ws)
    C = chim17(o['chim'], ZE + 0.2, ZE + RISE + 1.35, M)
    Pp = porch(M, 2 * HW + 0.1, 1.8, 3.0, 3.35, posts=4, rail=True)
    Pp.append(put(lamp(M), (ds * 1.55 + ds * 1.0, -HD + 0.01, PFL + 1.95)))
    node(B, 'Body'); node(R, 'Roof'); node(C, 'Chimney'); node(Pp, 'Porch')
    # the rooms (each its own wallpaper colourway)
    kinds = {'a': (1, 3), 'b': (0, 2), 'c': (4, 1), 'd': (2, 0), 'e': (0, 4)}[k]
    for (xa, xb), side, kk, (x0, x1) in zip(holes, 'LR', kinds, ((-3.28, -0.12), (0.12, 3.28))):
        Rm = room_mats(seed + 40 + kk, kk)
        room_lining(x0, x1, yr0, RY1, ZF, RC, Rm, (xa, xb, hz0, hz1), 'Room' + side)
        empty_at('Win' + side, ((xa + xb) / 2, -HD, (hz0 + hz1) / 2))
        empty_at('Room' + side + '_back', ((x0 + x1) / 2, RY1 - 0.025, ZF + 0.03))
    if k in 'ace':
        ax = o['chim']; am = pm('AerialMetal', (0.55, 0.56, 0.58), 0.35, 0.8)
        join(aerial_parts(am, (ax + 0.62, 0.0, ZE + RISE + 0.9), 2.4), 'Aerial')
    done('t22_house_open_' + k)

# ================================================================== the bakery (open upstairs window, shop display, deep awning)
def awning22(aw, metal, bw=3.0, bd=3.0, cxw=-0.9):
    """THE DEEP AWNING: a subdivided canvas (UV stripes along the slope) with a scalloped valance; morph 'Dent'."""
    W, D, z0, z1, n, m = 3.9, 2.05, 3.32, 2.78, 26, 16
    me = bpy.data.meshes.new('Awning22'); bm_ = bmesh.new(); uvl = bm_.loops.layers.uv.new('UVMap')
    V = [[None] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        for j in range(m + 1):
            u, v = i / n, j / m
            x = cxw - W / 2 + u * W; y = -bd - v * D; z = z0 + (z1 - z0) * v - 0.06 * math.sin(math.pi * v)   # a slight sag
            V[i][j] = bm_.verts.new((x, y, z))
    for i in range(n):
        for j in range(m):
            f = bm_.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uvl].uv = (a / n * 6, b / m)
    bm_.normal_update()
    for f in bm_.faces:
        if f.normal.z < 0: f.normal_flip()
    # thickness: a solidify keeps it a real sheet (both sides visible)
    bm_.to_mesh(me); bm_.free()
    o = bpy.data.objects.new('Awning22', me); bpy.context.collection.objects.link(o); o.data.materials.append(aw)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    sm = o.modifiers.new('sol', 'SOLIDIFY'); sm.thickness = 0.03; sm.offset = -1; bpy.ops.object.modifier_apply(modifier='sol')
    bpy.ops.object.shade_smooth()
    # the valance: a scalloped strip hanging from the front edge (joined into the canvas so the morph moves it too)
    vm = bpy.data.meshes.new('val'); b2 = bmesh.new(); uv2 = b2.loops.layers.uv.new('UVMap'); ns = 13 * 4
    yv = -bd - D - 0.005; top = z1 - 0.06 * 0
    pts = []
    for i in range(ns + 1):
        u = i / ns; x = cxw - W / 2 + u * W; sc = abs(math.sin(math.pi * u * 13)); pts.append((x, top, top - 0.2 - 0.1 * sc, u))
    for i in range(ns):
        a0 = b2.verts.new((pts[i][0], yv, pts[i][1])); a1 = b2.verts.new((pts[i + 1][0], yv, pts[i + 1][1]))
        c1 = b2.verts.new((pts[i + 1][0], yv, pts[i + 1][2])); c0 = b2.verts.new((pts[i][0], yv, pts[i][2]))
        f = b2.faces.new((c0, c1, a1, a0))
        for l, uv in zip(f.loops, ((pts[i][3] * 6, 0), (pts[i + 1][3] * 6, 0), (pts[i + 1][3] * 6, 0.15), (pts[i][3] * 6, 0.15))): l[uv2].uv = uv
    b2.to_mesh(vm); b2.free(); vo = bpy.data.objects.new('val', vm); bpy.context.collection.objects.link(vo); vo.data.materials.append(aw)
    bpy.ops.object.select_all(action='DESELECT'); vo.select_set(True); bpy.context.view_layer.objects.active = vo
    s2 = vo.modifiers.new('sol', 'SOLIDIFY'); s2.thickness = 0.02; bpy.ops.object.modifier_apply(modifier='sol')
    o = join([o, vo], 'Awning22')
    # morph target 'Dent': the canvas pushed down round its centre (gaussian), the valance follows a little
    o.shape_key_add(name='Basis'); sk = o.shape_key_add(name='Dent')
    cx, cy = cxw, -bd - D * 0.52
    for i, vtx in enumerate(o.data.vertices):
        p = vtx.co; d2 = ((p.x - cx) / 1.25) ** 2 + ((p.y - cy) / 0.85) ** 2
        sk.data[i].co = Vector((p.x, p.y, p.z - 0.24 * math.exp(-d2)))
    # the frame: a wall rail, two diagonal iron arms to the front corners, a front bar under the valance top
    F = [rod((cxw - W / 2, -bd - 0.03, z0 + 0.03), (cxw + W / 2, -bd - 0.03, z0 + 0.03), 0.035, metal, 8)]
    for sx in (-1, 1):
        xx = cxw + sx * (W / 2 - 0.08)
        F.append(rod((xx, -bd, z0 - 0.95), (xx, -bd - D + 0.04, z1 - 0.04), 0.03, metal, 8))
        F.append(rod((xx, -bd - 0.02, z0 + 0.02), (xx, -bd - D + 0.04, z1 - 0.04), 0.022, metal, 8))
        F.append(bx((0.14, 0.04, 0.2), (xx, -bd - 0.02, z0 - 0.95), metal, 0.01))
    F.append(rod((cxw - W / 2 + 0.05, -bd - D + 0.02, z1 - 0.05), (cxw + W / 2 - 0.05, -bd - D + 0.02, z1 - 0.05), 0.03, metal, 8))
    join(F, 'AwningFrame')
    empty_at('AwningTop', (cx, cy, z0 + (z1 - z0) * 0.52 - 0.06 * math.sin(math.pi * 0.52) + 0.002))
    return o

def loaf(loc, M, L=0.32, Wd=0.16, H=0.12, rz=0.0, m=None):
    o = sph(0.5, (0, 0, 0), m or M, scale=(L, Wd, H), seg=16, ring=10)
    o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rz, 4, 'Z') @ o.matrix_world; apply(o); return o

def bakery22():
    reset(); HK.RNG = np.random.default_rng(180)
    M = HK.materials(dict(wall=(0.95, 0.86, 0.7), trim=(0.45, 0.28, 0.18), shutter=(0.5, 0.2, 0.15), door=(0.5, 0.2, 0.15), roof=(0.58, 0.26, 0.18)), 'plaster', 180)
    M.ridge = mat('RidgeCap', (0.44, 0.2, 0.14), 0.8); M.timber = mat('Timber', (0.33, 0.22, 0.14), 0.85)
    M.roof = tmat('Roof', HK.shingle_tex((0.58, 0.26, 0.18), 187), 0.9); M.soot = mat('Soot', (0.02, 0.018, 0.016), 1.0)
    pane = amat('Pane22', (0.62, 0.72, 0.86), 0.2); ws = M.ws
    bw, bd, be, br = 3.0, 3.0, 5.2, 2.6
    zf, zc, ry1 = 2.9, 5.15, -0.3; yr0 = -bd + WT
    hx0, hx1, hz0, hz1 = -2.05, -0.95, 3.65, 3.65 + 1.3
    # shop bay opening (real): x -2.5..0.7, z 1.05..2.75; display box 0.95 deep behind it
    sx0, sx1, sz0, sz1, sdp = -2.5, 0.7, 1.05, 2.75, 0.95
    B = []
    B.append(tbw((2 * bw, bd - ry1, be - zf), (0, (ry1 + bd) / 2, (zf + be) / 2), M.wall, ws))
    for xa, xb in ((-bw, -2.78), (-0.12, bw)): B.append(tbw((xb - xa, ry1 - yr0, be - zf), ((xa + xb) / 2, (yr0 + ry1) / 2, (zf + be) / 2), M.wall, ws))
    B.append(tbw((2 * bw, ry1 - yr0, be - zc), (0, (yr0 + ry1) / 2, (zc + be) / 2), M.wall, ws))
    yc = -bd + WT / 2
    B.append(tbw((2 * bw, WT, hz0 - zf), (0, yc, (zf + hz0) / 2), M.wall, ws))
    B.append(tbw((2 * bw, WT, be - hz1), (0, yc, (hz1 + be) / 2), M.wall, ws))
    for xa, xb in ((-bw, hx0), (hx1, bw)): B.append(tbw((xb - xa, WT, hz1 - hz0), ((xa + xb) / 2, yc, (hz0 + hz1) / 2), M.wall, ws))
    # carve the shop bay out of the solid ground floor: rebuild the ground floor front as pieces round the bay + the display box
    gd = sdp + 0.02
    B.append(tbw((2 * bw, 2 * bd - gd, zf), (0, gd / 2, zf / 2), M.wall, ws))                             # behind the display
    B.append(tbw((2 * bw, gd, sz0), (0, -bd + gd / 2, sz0 / 2), M.wall, ws))                               # below the bay
    B.append(tbw((2 * bw, gd, zf - sz1), (0, -bd + gd / 2, (sz1 + zf) / 2), M.wall, ws))                   # above the bay
    for xa, xb in ((-bw, sx0), (sx1, bw)): B.append(tbw((xb - xa, gd, sz1 - sz0), ((xa + xb) / 2, -bd + gd / 2, (sz0 + sz1) / 2), M.wall, ws))
    shopM = pm('ShopBack22', (0.98, 0.9, 0.72), 0.6, 0.0, (1.0, 0.82, 0.55), 0.6)
    shelfM = TM('ShopShelf22', HK.plank_tex((0.6, 0.42, 0.26), 183, planks=3), 0.6)
    crust = TM('Crust22', np.ones((64, 64, 3)) * np.array((0.72, 0.42, 0.16)) * (0.92 + 0.08 * HK.pn(64, 64, 6, 6, 9)[..., None]), 0.7)
    roll = mat('Roll22', (0.82, 0.55, 0.24), 0.6); cake = mat('Cake22', (0.97, 0.9, 0.86), 0.5); icing = mat('Icing22', (0.95, 0.5, 0.6), 0.4)
    D = []
    D.append(bx((sx1 - sx0 + 0.04, 0.03, sz1 - sz0 + 0.04), ((sx0 + sx1) / 2, -bd + sdp, (sz0 + sz1) / 2), shopM))       # lit back
    for xx in (sx0 - 0.015, sx1 + 0.015): D.append(bx((0.03, sdp, sz1 - sz0 + 0.04), (xx, -bd + sdp / 2, (sz0 + sz1) / 2), shopM))
    D.append(bx((sx1 - sx0 + 0.04, sdp, 0.03), ((sx0 + sx1) / 2, -bd + sdp / 2, sz1 + 0.015), shopM))
    D.append(tb((sx1 - sx0, sdp, 0.05), ((sx0 + sx1) / 2, -bd + sdp / 2, sz0 + 0.025), shelfM, 1 / 1.2))
    D.append(tb((sx1 - sx0, 0.4, 0.04), ((sx0 + sx1) / 2, -bd + sdp - 0.22, sz0 + 0.75), shelfM, 1 / 1.2))
    for i in range(6): D.append(loaf((sx0 + 0.32 + i * 0.5, -bd + 0.45, sz0 + 0.13), crust, 0.36, 0.17, 0.14, 0.2 * (i % 3 - 1)))
    for i in range(9): D.append(sph(0.07, (sx0 + 0.3 + i * 0.32, -bd + sdp - 0.2, sz0 + 0.84), roll, scale=(1.2, 1, 0.8), seg=12, ring=8))
    D.append(cyl('cake', 0.22, 0.2, (sx1 - 0.5, -bd + 0.5, sz0 + 0.15), cake, 24)); D.append(cyl('icing', 0.225, 0.04, (sx1 - 0.5, -bd + 0.5, sz0 + 0.26), icing, 24))
    node(D, 'ShopDisplay')
    # the shop window glazing + its timber frame
    sash(sx1 - sx0, sz1 - sz0, (sx0 + sx1) / 2, sz0, -bd - 0.03, M, pane, 'ShopPane', cols=4)
    for x in (sx0 - 0.05, sx1 + 0.05): B.append(bx((0.12, 0.14, 1.85), (x, -bd - 0.05, 1.9), M.trim))
    for z in (sz0 - 0.06, sz1 + 0.06): B.append(bx((3.5, 0.14, 0.12), ((sx0 + sx1) / 2, -bd - 0.06, z), M.trim))
    B.append(bx((3.5, 0.5, 0.1), ((sx0 + sx1) / 2, -bd - 0.2, 0.98), M.trim, 0.02))
    B.append(tb((2 * bw + 0.14, 2 * bd + 0.14, PF), (0, 0, PF / 2), M.stone, 1 / 1.5, 0.02))
    for cx in (-bw, bw):
        for cy in (-bd, bd): B.append(bx((0.26, 0.26, be - PF), (cx, cy, (be + PF) / 2), M.trim))
    for zc_, hh in ((3.15, 0.16), (be - 0.15, 0.3)):
        B.append(bx((2 * bw + 0.12, 0.12, hh), (0, -bd, zc_), M.trim)); B.append(bx((2 * bw + 0.12, 0.12, hh), (0, bd, zc_), M.trim))
        for xs in (-1, 1): B.append(bx((0.12, 2 * bd + 0.12, hh), (xs * bw, 0, zc_), M.trim))
    B.append(on_front(door_leaf(M, glass=True), 1.9, PFL, -bd)); B.append(on_front(door_surround(M, transom=False, head=True, pilaster=0.12), 1.9, PFL, -bd))
    B.append(on_front(window_open(1.1, 1.3, M, shutters=True, crown=True), (hx0 + hx1) / 2, hz0, -bd))
    B += reveal(hx0, hx1, hz0, hz1, -bd, WT, M.trim)
    sash(1.1, 1.3, (hx0 + hx1) / 2, hz0, -bd, M, pane, 'SashL')
    B.append(on_front(window(1.1, 1.3, M, flower=True, cols=2), 1.5, 3.65, -bd))
    for xs in (-1, 1): B.append(on_side(window(0.9, 1.3, M, shutters=False, cols=2), xs, 0, 1.2, bw))
    R = roof(bd, bw, be, br, M, o=0.4, ox=0.45, wallmat=M.wall, ws=M.ws)
    Ro = join(R, 'Roof'); Ro.matrix_world = Matrix.Rotation(PI / 2, 4, 'Z') @ Ro.matrix_world; apply(Ro)
    X = chim17(0, be + 0.5, be + br + 1.0, M, 0.9, 0.8)
    for o_ in X: o_.location.y = 1.6
    sg = HK.tmat('BakerySign', np.flipud(sign_img('BAKERY', W=1100, H=192, bg=(0.97, 0.92, 0.78), ink=(110, 50, 25), border=(110, 60, 35))).copy(), 0.7)
    q = quad('sign', 3.0, 0.55, (0, 0, 0), sg); q.matrix_world = Matrix.Translation((0, -bd - 0.13, 5.72)) @ q.matrix_world; apply(q); X.append(q)
    X.append(bx((3.2, 0.1, 0.72), (0, -bd - 0.07, 5.72), M.trim, 0.02))
    X += stoop(5.8, 0.5, -bd, M, PFL)
    X.append(put(lamp(M), (1.0, -bd + 0.01, PFL + 2.0)))
    node(B, 'Body'); Ro.name = 'Roof'; node(X, 'Extra')
    Rm = room_mats(203, 1); room_lining(-2.78, -0.12, yr0, ry1, zf, zc, Rm, (hx0, hx1, hz0, hz1), 'RoomL')
    empty_at('WinL', ((hx0 + hx1) / 2, -bd, (hz0 + hz1) / 2)); empty_at('RoomL_back', ((-2.78 - 0.12) / 2, ry1 - 0.025, zf + 0.03))
    aw = tmat('Awning22Canvas', KFstripes(256, (0.78, 0.16, 0.14), (0.97, 0.94, 0.86), 1), 0.85)
    metal = pm('AwningIron22', (0.12, 0.12, 0.13), 0.45, 0.7)
    awning22(aw, metal, bw, bd, -0.9)
    done('t22_bakery')

def floursack():
    reset()
    burlap = TM('Burlap22', (lambda n=128: (lambda yy, xx: np.stack([np.ones((n, n)) * c for c in (0.8, 0.68, 0.48)], -1) * (0.9 + 0.06 * ((yy % 4) < 2) * ((xx % 4) < 2) + 0.05 * HK.pn(n, n, 10, 10, 3))[..., None])(*np.mgrid[0:n, 0:n]))(), 0.95)
    st = HK.tmat('SackStencil22', text_np(['FLOUR'], 512, 256, (219, 199, 153), (150, 40, 30), sizes=[150]), 0.95)
    # a tall burlap pillow: flat squashed bottom, a full belly, the top GATHERED into a tied neck with a flared tuft (not a jar)
    o = sph(0.5, (0, 0, 0.42), burlap, scale=(0.6, 0.42, 0.86), seg=32, ring=20)
    rr = random.Random(5)
    for v in o.data.vertices:
        z = v.co.z
        if z < 0.06: v.co.z = 0.06 + (z - 0.06) * 0.12; v.co.x *= 1.06; v.co.y *= 1.08          # slumped flat bottom
        if z > 0.55:                                                                                # gathered top
            k = min(1.0, (z - 0.55) / 0.3); k = k * k * (3 - 2 * k); v.co.x *= 1 - 0.78 * k; v.co.y *= 1 - 0.7 * k
        v.co.x *= 1.0 + 0.035 * math.sin(z * 31 + v.co.y * 9); v.co.y *= 1.0 + 0.03 * math.sin(z * 27 + v.co.x * 11)   # burlap creases
    tie = cyl('tie', 0.085, 0.045, (0, 0, 0.8), mat('Twine22', (0.6, 0.48, 0.3), 0.9), 12)
    tuft = cone(0.15, 0.06, 0.13, (0, 0, 0.88), burlap, verts=10, rz=0); tuft.rotation_euler = (math.pi, 0, 0); apply(tuft)
    q = quad('st', 0.3, 0.15, (0, -0.229, 0.36), st)
    join([o, tie, tuft, q], 'FlourSack'); done('t22_floursack')

# ================================================================== THE STONE (the slab + the base)
def stone_tex(n=256, seed=31):
    a = np.ones((n, n, 3), np.float32) * np.array((0.5, 0.49, 0.47), np.float32)
    a *= (1 + 0.07 * HK.pn(n, n, 4, 4, seed) + 0.05 * HK.pn(n, n, 24, 24, seed + 1) + 0.03 * HK.pn(n, n, 90, 90, seed + 2))[..., None]
    sp = HK.pn(n, n, 60, 60, seed + 3) > 2.2; a[sp] *= 0.75
    return np.clip(a, 0, 1)
def stone():
    reset()
    sm = TM('Stone22', stone_tex(), 0.92); bm_ = TM('StoneBase22', stone_tex(256, 37) * 1.05, 0.9)
    moss = mat('Moss22', (0.18, 0.28, 0.12), 0.95)
    W, H, Dd = 3.4, 3.8, 0.9
    s = bx((W, Dd, H), (0, 0, H / 2), sm, 0.1, 3)
    sub = s.modifiers.new('sd', 'SUBSURF'); sub.levels = 1; sub.subdivision_type = 'SIMPLE'
    bpy.context.view_layer.objects.active = s; bpy.ops.object.modifier_apply(modifier='sd')
    rng = np.random.default_rng(5)
    for v in s.data.vertices:   # hewn: rough sides + back + top, the FRONT (y = -Dd/2) kept flat for the carving; chips at the edges
        p = v.co
        if p.y > -Dd / 2 + 0.02:
            k = 0.035 if abs(p.x) > W / 2 - 0.15 or p.z > H - 0.15 else 0.02
            v.co.x += rng.normal() * k * (1 if abs(p.x) > W / 2 - 0.2 else 0.2); v.co.z += rng.normal() * k * (1 if p.z > H - 0.2 else 0.15)
            v.co.y += abs(rng.normal()) * 0.015
    uvp(s, 1 / 1.6); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    # a few chips knocked off the front edge (small dark wedges at the rim, never over the carving area)
    P = [s]
    for (x, z) in ((-1.62, 3.3), (1.55, 0.4), (-1.6, 0.9), (1.6, 3.62), (0.6, 3.72)):
        P.append(bx((0.12, 0.1, 0.1), (x, -Dd / 2 + 0.02, z), mat('StoneChip22', (0.34, 0.33, 0.31), 0.95), 0.02))
    for (x, z) in ((-1.4, 0.08), (0.9, 0.06), (1.5, 0.12)): P.append(sph(0.12, (x, -Dd / 2 + 0.03, z), moss, scale=(1.8, 0.5, 0.6), seg=10, ring=6))
    join(P, 'Slab')
    # the base: a step + a moulded plinth (a chamfered top course), moss at the corners
    Bp = [tb((5.6, 3.0, 0.22), (0, 0, 0.11), bm_, 1 / 1.6, 0.05)]
    Bp.append(tb((4.4, 2.0, 0.5), (0, 0, 0.22 + 0.25), bm_, 1 / 1.6, 0.06))
    Bp.append(tb((4.56, 2.16, 0.07), (0, 0, 0.22 + 0.5 + 0.0), bm_, 1 / 1.6, 0.03))
    Bp.append(tb((4.3, 1.9, 0.06), (0, 0, 0.635 - 0.03), bm_, 1 / 1.6, 0.02))
    for (x, y) in ((-2.7, -1.4), (2.6, 1.4), (-2.6, 1.42)): Bp.append(sph(0.16, (x, y, 0.23), moss, scale=(1.5, 1.2, 0.35), seg=10, ring=6))
    join(Bp, 'Base'); done('t22_stone')

# ================================================================== THE BONFIRE of boards
def bonfire():
    reset()
    rng = np.random.default_rng(22)
    wood = TM('BoardWood22', HK.plank_tex((0.66, 0.46, 0.28), 221, planks=2), 0.75)
    char = TM('BoardChar22', np.ones((64, 64, 3)) * np.array((0.06, 0.05, 0.045)) * (0.8 + 0.4 * HK.pn(64, 64, 8, 8, 4)[..., None]), 0.95)
    leather = mat('Leather22', (0.4, 0.22, 0.12), 0.6); brass = pm('Brass22', (0.85, 0.66, 0.28), 0.3, 0.8)
    stoneM = TM('RingStone22', stone_tex(128, 41), 0.95); logM = TM('Log22', HK.plank_tex((0.32, 0.22, 0.14), 225, planks=1), 0.9)
    ember = pm('Embers22', (0.9, 0.3, 0.05), 0.6, 0.0, (1.0, 0.36, 0.06), 4.0)
    P = []
    for k in range(16):   # stone ring
        a = 2 * math.pi * k / 16; P.append(sph(0.32, (2.3 * math.cos(a), 2.3 * math.sin(a), 0.16), stoneM, scale=(1.2, 1.0, 0.7), seg=10, ring=7))
    for k in range(7):    # base logs + embers
        a = 2 * math.pi * k / 7 + 0.3; P.append(rod((0.3 * math.cos(a), 0.3 * math.sin(a), 0.16), (1.6 * math.cos(a), 1.6 * math.sin(a), 0.12), 0.13, logM, 10))
    P.append(sph(1.05, (0, 0, 0.0), ember, scale=(1, 1, 0.22), seg=16, ring=8))
    for k in range(18):   # the teepee of boards: each leans in to a point ~5 m up, charred lower third
        a = 2 * math.pi * k / 18 + rng.uniform(-0.08, 0.08); L = rng.uniform(2.3, 2.8); wd = rng.uniform(0.62, 0.82)
        foot = Vector((1.45 * math.cos(a), 1.45 * math.sin(a), 0.1)); top = Vector((0.25 * math.cos(a + 0.4), 0.25 * math.sin(a + 0.4), 0.0))
        dirv = (Vector((top.x, top.y, 4.6)) - foot).normalized()
        Pb = [tb((wd, 0.08, L * 0.62), (0, 0, L * 0.38 + L * 0.31), wood, 1 / 1.2, 0.015), bx((wd + 0.005, 0.085, L * 0.38), (0, 0, L * 0.19), char, 0.015)]
        if k % 3 == 0:
            for zz in (L * 0.5, L * 0.82): Pb.append(bx((wd + 0.05, 0.1, 0.07), (0, 0, zz), leather, 0.01)); Pb.append(bx((0.08, 0.12, 0.09), (wd * 0.2, 0, zz), brass, 0.01))
        b = join(Pb, 'b'); q = Vector((0, 0, 1)).rotation_difference(dirv)
        b.matrix_world = Matrix.Translation(foot) @ q.to_matrix().to_4x4() @ Matrix.Rotation(a + math.pi / 2, 4, 'Z') @ b.matrix_world; apply(b); P.append(b)
    join(P, 'Bonfire')
    # the Mayor's gold board on top (leaning across the apex)
    gold = pm('GoldLeaf22', (0.95, 0.72, 0.25), 0.3, 0.85); velvet = mat('Velvet22', (0.55, 0.04, 0.08), 0.85); gem = pm('Gem22', (0.75, 0.03, 0.06), 0.15, 0.3)
    G = [bx((0.86, 0.09, 2.2), (0, 0, 1.1), gold, 0.03), bx((0.9, 0.3, 0.09), (0, -0.1, 0.05), gold, 0.02)]
    for zz in (0.7, 1.55): G.append(bx((0.92, 0.12, 0.09), (0, -0.02, zz), velvet, 0.015)); G.append(bx((0.1, 0.14, 0.11), (0.18, -0.03, zz), brass, 0.01))
    G.append(bx((0.44, 0.06, 0.22), (0, 0, 2.28), gold, 0.03)); G.append(sph(0.06, (0, -0.04, 2.28), gem, seg=8, ring=6))
    g = join(G, 'GoldBoard'); g.matrix_world = Matrix.Translation((0.2, -0.5, 3.55)) @ Matrix.Rotation(0.55, 4, 'X') @ Matrix.Rotation(0.3, 4, 'Y') @ g.matrix_world; apply(g)
    done('t22_bonfire')

def aerial():
    reset(); am = pm('AerialMetal', (0.55, 0.56, 0.58), 0.35, 0.8)
    join(aerial_parts(am, (0, 0, 0), 2.6), 'Aerial'); done('t22_aerial')

# ================================================================== props: the green bread, the desk box, the baby backpack
def bread():
    reset()
    n = 128; g = np.ones((n, n, 3), np.float32) * np.array((0.32, 0.72, 0.12), np.float32)
    g *= (1 + 0.12 * HK.pn(n, n, 10, 10, 71))[..., None]; spots = HK.pn(n, n, 14, 14, 72) > 1.3; g[spots] = np.array((0.14, 0.34, 0.06))
    yel = HK.pn(n, n, 9, 9, 73) > 1.6; g[yel] = np.array((0.62, 0.78, 0.18))
    green = TM('BreadGreen22', g, 0.95); fuzz = mat('BreadFuzz22', (0.58, 0.9, 0.36), 1.0); crumb = mat('BreadCrumb22', (0.86, 0.9, 0.62), 0.9)
    o = sph(0.5, (0, 0, 0.09), green, scale=(0.46, 0.22, 0.2), seg=28, ring=16)
    for v in o.data.vertices:
        if v.co.z < 0.02: v.co.z = 0.02 + (v.co.z - 0.02) * 0.2
    P = [o]
    for k in range(4): P.append(bx((0.03, 0.17, 0.02), (-0.15 + k * 0.1, 0, 0.19), crumb, 0.008))       # score cuts
    rng = np.random.default_rng(7)
    for i in range(220):   # fuzz tufts all over the crust
        u = rng.uniform(0, 2 * math.pi); vv = rng.uniform(0.15, math.pi / 2)
        x = 0.23 * math.cos(u) * math.sin(vv); y = 0.11 * math.sin(u) * math.sin(vv); z = 0.02 + 0.08 * math.cos(vv) + 0.07
        nrm = Vector((x / 0.23 ** 2, y / 0.11 ** 2, (z - 0.09) / 0.1 ** 2)).normalized()
        c = cone(0.012, 0.0, 0.035 + rng.uniform(0, 0.02), (0, 0, 0), fuzz, verts=4)
        c.matrix_world = Matrix.Translation(Vector((x, y, z)) + nrm * 0.008) @ Vector((0, 0, 1)).rotation_difference(nrm).to_matrix().to_4x4() @ c.matrix_world; apply(c); P.append(c)
    join(P, 'Bread'); done('t22_bread')

def deskbox():
    reset()
    card = TM('Cardboard22', np.ones((64, 64, 3)) * np.array((0.66, 0.48, 0.3)) * (0.94 + 0.06 * HK.pn(64, 64, 4, 30, 5)[..., None]), 0.9)
    note = HK.tmat('DeskNote22', text_np(['CLEAR', 'YOUR', 'DESK'], 512, 400, (250, 250, 246), (12, 12, 14), border=(30, 30, 30), sizes=[118, 118, 118], rot=-3), 0.8)
    tape = amat('Tape22', (0.9, 0.86, 0.7), 0.55, 0.3)
    W, D, H = 0.56, 0.4, 0.3; t = 0.012; P = []
    P.append(bx((W, D, t), (0, 0, t / 2), card))
    for sy in (-1, 1): P.append(bx((W, t, H), (0, sy * (D / 2 - t / 2), H / 2), card, 0.004))
    for sx in (-1, 1): P.append(bx((t, D, H), (sx * (W / 2 - t / 2), 0, H / 2), card, 0.004))
    for sy in (-1, 1):   # flaps folded out
        f = bx((W - 0.02, t, D * 0.48), (0, 0, D * 0.24), card); f.matrix_world = Matrix.Translation((0, sy * D / 2, H)) @ Matrix.Rotation(sy * 1.15, 4, 'X') @ f.matrix_world; apply(f); P.append(f)
    for sx in (-1, 1):
        f = bx((t, D - 0.02, W * 0.3), (0, 0, W * 0.15), card); f.matrix_world = Matrix.Translation((sx * W / 2, 0, H)) @ Matrix.Rotation(-sx * 1.2, 4, 'Y') @ f.matrix_world; apply(f); P.append(f)
    q = quad('note', 0.4, 0.31, (0.0, -D / 2 - 0.004, H * 0.5), note); P.append(q)
    P.append(bx((0.12, 0.003, 0.03), (-0.17, -D / 2 - 0.006, H * 0.5 + 0.15), tape)); P.append(bx((0.12, 0.003, 0.03), (0.17, -D / 2 - 0.006, H * 0.5 + 0.15), tape))
    join(P, 'Box')
    pot = mat('Pot22', (0.72, 0.36, 0.22), 0.8); leaf = mat('Leaf22', (0.2, 0.55, 0.2), 0.7); soil = mat('Soil22', (0.2, 0.13, 0.08), 1.0)
    red = pm('Stapler22', (0.8, 0.08, 0.06), 0.35); steel = pm('Steel22', (0.7, 0.7, 0.72), 0.3, 0.8); mug = mat('Mug22', (0.95, 0.95, 0.92), 0.4)
    I = [cone(0.07, 0.09, 0.14, (0.14, 0.06, 0.16), pot, verts=16, rz=0), cyl('soil', 0.085, 0.01, (0.14, 0.06, 0.226), soil, 16)]
    rng = np.random.default_rng(3)
    for k in range(9):
        a = k * 0.7; L = 0.16 + 0.06 * rng.random()
        lf = sph(0.5, (0, 0, 0), leaf, scale=(0.05, 0.02, L), seg=10, ring=6)
        lf.matrix_world = Matrix.Translation((0.14 + 0.03 * math.cos(a), 0.06 + 0.03 * math.sin(a), 0.23 + L * 0.42)) @ Matrix.Rotation(0.35 * math.cos(a), 4, 'Y') @ Matrix.Rotation(0.35 * math.sin(a), 4, 'X') @ lf.matrix_world; apply(lf); I.append(lf)
    st = [bx((0.06, 0.2, 0.04), (0, 0, 0.02), red, 0.012), bx((0.055, 0.19, 0.03), (0, 0.005, 0.055), red, 0.012), bx((0.064, 0.2, 0.012), (0, 0, 0.006), steel, 0.004)]
    s = join(st, 'stapler'); s.matrix_world = Matrix.Translation((-0.13, -0.04, 0.25)) @ Matrix.Rotation(0.5, 4, 'X') @ Matrix.Rotation(0.3, 4, 'Z') @ s.matrix_world; apply(s); I.append(s)
    I.append(cyl('mug', 0.045, 0.1, (-0.14, 0.1, 0.27), mug, 16)); I.append(bx((0.012, 0.04, 0.06), (-0.19, 0.1, 0.27), mug, 0.005))
    fr = bx((0.16, 0.012, 0.2), (0.0, 0.12, 0.33), mat('Frame22', (0.25, 0.18, 0.12), 0.6), 0.005); fr.matrix_world = Matrix.Translation((0, 0.12, 0.3)) @ Matrix.Rotation(-0.25, 4, 'X') @ Matrix.Translation((0, -0.12, -0.3)) @ fr.matrix_world; apply(fr); I.append(fr)
    join(I, 'Contents'); done('t22_deskbox')

def babypack():
    reset()
    cols = [(0.62, 0.78, 0.92), (0.95, 0.72, 0.78), (0.95, 0.88, 0.55)]
    fab = mat('PackFabric22', cols[0], 0.9); pad = mat('PackPad22', (0.95, 0.94, 0.9), 0.95); webbing = mat('PackStrap22', (0.25, 0.28, 0.36), 0.7)
    buckle = pm('PackBuckle22', (0.1, 0.1, 0.11), 0.4); brass = pm('HookBrass22', (0.85, 0.66, 0.28), 0.3, 0.8)
    woodr = TM('RailWood22', HK.plank_tex((0.62, 0.44, 0.27), 231, planks=1), 0.6)
    # the pack hangs from its loop at the origin (the hook point); the seat ~0.62 below it; front = -Y
    P = [bx((0.5, 0.2, 0.55), (0, 0.0, -0.62), fab, 0.08, 4), bx((0.42, 0.06, 0.4), (0, -0.11, -0.66), pad, 0.03)]
    for sx in (-1, 1):   # shoulder straps up to the loop, leg holes at the bottom front
        P.append(rod((sx * 0.18, 0.02, -0.36), (sx * 0.04, 0.0, -0.03), 0.025, webbing, 6))
        P.append(cyl('leg', 0.075, 0.04, (sx * 0.12, -0.08, -0.9), pad, 14, rot=(0.4, 0, 0)))
    P.append(cyl('loop', 0.05, 0.03, (0, 0, -0.02), webbing, 12, rot=(math.pi / 2, 0, 0)))
    P.append(bx((0.14, 0.03, 0.06), (0, -0.115, -0.5), buckle, 0.01)); P.append(bx((0.46, 0.06, 0.05), (0, -0.09, -0.42), webbing, 0.01))
    P.append(bx((0.3, 0.06, 0.18), (0, 0.13, -0.6), fab, 0.03))
    join(P, 'Pack'); empty_at('Seat', (0, -0.16, -0.78))
    R = [tb((2.6, 0.06, 0.14), (0, 0.15, 0.06), woodr, 1 / 1.0, 0.015)]
    for k in (-1, 0, 1):
        R.append(rod((k * 1.0, 0.12, 0.04), (k * 1.0, 0.0, 0.04), 0.018, brass, 8)); R.append(rod((k * 1.0, 0.0, 0.04), (k * 1.0, -0.01, 0.12), 0.016, brass, 8))
    join(R, 'Rail'); done('t22_babypack')

if __name__ == '__main__':
    which = sys.argv[1:] or ['houses', 'bakery', 'floursack', 'stone', 'bonfire', 'aerial', 'bread', 'deskbox', 'babypack']
    for k in which:
        if k == 'houses':
            for v in 'abcde': house_open(v)
        elif k.startswith('house_'): house_open(k[-1])
        elif k == 'bakery': bakery22()
        else: globals()[k]()
