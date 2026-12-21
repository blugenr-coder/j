# s7 "The Claw": the square's landmark buildings (lake-era house kit: houses.py windows / textures).
#   cw_pizza_petes.glb  12 x 9 x 9.5 corner shopfront, front -Y (three +Z): brick ground floor, glowing arcade windows,
#                       striped awning, cream upper floor, big lit sign PIZZA PETE'S / ARCADE + claw icon (PizzaSign node),
#                       pizza-slice blade sign, sandwich board, two bistro tables. Door pivot. Placed with its front to +X.
#   cw_clock_tower.glb  22 u: 4 x 4 brick shaft, stone quoins, clock stage 15-17.6 with four 2.6 u faces
#                       (HourHand_N/E/S/W, MinuteHand_N/E/S/W pivots at the face centres, hands at 12:00), louvred belfry,
#                       copper-green spire, weathervane. N = three -Z (Blender +Y), S = the front (Blender -Y).
#   cw_school.glb       26 x 16 two-storey brick school, flat gravel roof at 9.3 behind a 0.8 parapet (vents, hatch, AC box,
#                       skylight), tall windows with kids' drawings, SCHOOL sign, entrance, flagpole, bike rack, CowSpot node.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *
import houses as H

def lit(name, rgb, k=3.0): return glow(name, rgb, k)

def lit_tex(name, arr, k=2.0, rough=0.4, alpha=None):
    m = tmat(name, arr, key='cw_' + name, rough=rough, alpha=alpha)
    b = m.node_tree.nodes['Principled BSDF']; t_ = [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'][0]
    m.node_tree.links.new(t_.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = k
    return m

def tbx(name, size, loc, m, s, bev=0.0):
    o = box(name, size, loc, m, bev, 2 if bev else 1); uvbox(o, s); return o

def panel(name, w, h, m, loc, rz=0.0, flip=False):
    """A flat textured quad (UV 0..1, reads left-to-right from the front) facing -Y, then turned rz about Z."""
    o = decal(name, [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], m, (0, 0, 0))
    o.rotation_euler = (0, 0, rz); o.location = loc; return o

def apply_all():
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.parent is None: o.select_set(True)
    if bpy.context.selected_objects:
        bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

# =====================================================================================================================
def arcade_window_arr(seed):
    """What you see through Pizza Pete's windows: dark room, glowing cabinets, a pink tube, a claw machine."""
    rng = np.random.default_rng(seed); W, Hh = 512, 320
    img = Image.new('RGB', (W, Hh), (26, 12, 34)); d = ImageDraw.Draw(img)
    for y in range(Hh): d.line([(0, y), (W, y)], fill=(int(30 + 30 * y / Hh), int(10 + 8 * y / Hh), int(40 + 10 * y / Hh)))
    d.rectangle((0, 18, W, 26), fill=(255, 70, 170)); d.rectangle((0, 30, W, 34), fill=(60, 240, 230))
    x = 14
    while x < W - 60:
        w = int(rng.integers(56, 80)); c = [(255, 80, 180), (60, 240, 230), (255, 210, 60), (140, 120, 255)][int(rng.integers(0, 4))]
        d.rectangle((x, 90, x + w, Hh), fill=(18, 10, 24)); d.rectangle((x + 6, 110, x + w - 6, 170), fill=c)
        d.rectangle((x + 4, 76, x + w - 4, 96), fill=tuple(min(255, int(v * 1.1)) for v in c))
        d.rectangle((x + 10, 120, x + w - 10, 160), fill=tuple(int(v * 0.55) for v in c))
        x += w + int(rng.integers(10, 30))
    # the claw machine (red, glass box glowing teal)
    d.rectangle((300, 70, 380, Hh), fill=(170, 30, 36)); d.rectangle((308, 84, 372, 190), fill=(80, 220, 210)); d.line([(340, 84), (340, 130)], fill=(220, 220, 230), width=3)
    for k in range(9): d.ellipse((312 + (k % 4) * 15, 165 - (k // 4) * 10, 326 + (k % 4) * 15, 182 - (k // 4) * 10), fill=[(230, 60, 60), (240, 180, 70), (90, 160, 240)][k % 3])
    img = img.filter(ImageFilter.GaussianBlur(1.6))
    return np.asarray(img).astype(np.float32) / 255

def sign_arr():
    W, Hh = 1400, 520
    img = Image.new('RGB', (W, Hh), (34, 18, 14)); d = ImageDraw.Draw(img)
    d.rounded_rectangle((8, 8, W - 8, Hh - 8), 40, outline=(255, 214, 90), width=14)
    kf.draw_center(d, "PIZZA PETE'S", FONT_BLACK, W / 2 + 70, 170, W - 300, 230, (255, 196, 48), stroke=8, stroke_fill=(200, 40, 30))
    kf.draw_center(d, 'ARCADE', FONT_BLACK, W / 2 + 70, 395, 640, 140, (255, 92, 190), stroke=5, stroke_fill=(120, 20, 90))
    # the claw icon (left): a hub and three prongs, neon teal
    cx, cy = 150, 250
    d.line([(cx, 40), (cx, cy - 70)], fill=(70, 245, 235), width=12)
    d.ellipse((cx - 50, cy - 80, cx + 50, cy - 20), outline=(70, 245, 235), width=14)
    for s in (-1, 0, 1):
        pts = [(cx + s * 30, cy - 30), (cx + s * 80, cy + 50), (cx + s * 55, cy + 130)] if s else [(cx, cy - 20), (cx, cy + 135)]
        d.line(pts, fill=(70, 245, 235), width=14, joint='curve')
    return np.asarray(img).astype(np.float32) / 255

def slice_arr():
    W = 256; img = Image.new('RGBA', (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.polygon([(20, 30), (236, 30), (128, 240)], fill=(250, 196, 60, 255), outline=(170, 90, 30, 255))
    d.rectangle((16, 18, 240, 44), fill=(200, 120, 50, 255))
    for (x, y) in ((80, 70), (160, 76), (122, 130), (100, 100), (150, 120)): d.ellipse((x - 16, y - 16, x + 16, y + 16), fill=(190, 40, 34, 255))
    return np.asarray(img).astype(np.float32) / 255

def board_arr():
    W, Hh = 256, 384; img = Image.new('RGB', (W, Hh), (30, 34, 30)); d = ImageDraw.Draw(img)
    d.rectangle((6, 6, W - 6, Hh - 6), outline=(150, 110, 60), width=10)
    kf.draw_center(d, 'SLICE', F_SLAB, W / 2, 70, 200, 60, (245, 240, 230))
    kf.draw_center(d, '$2', FONT_BLACK, W / 2, 140, 160, 70, (255, 200, 60))
    kf.draw_center(d, 'CLAW', FONT_BLACK, W / 2, 230, 200, 56, (255, 110, 190))
    kf.draw_center(d, 'GAME', FONT_BLACK, W / 2, 285, 200, 56, (255, 110, 190))
    kf.draw_center(d, 'INSIDE', F_SLAB, W / 2, 340, 200, 40, (200, 230, 230))
    return np.asarray(img).astype(np.float32) / 255

def awning_arr():
    a = np.zeros((64, 256, 3)); cols = [(0.17, 0.52, 0.24), (0.95, 0.94, 0.89), (0.78, 0.17, 0.17)]
    for k in range(12): a[:, k * 256 // 12:(k + 1) * 256 // 12] = cols[k % 3]
    return np.clip(a * (0.94 + 0.08 * fbm(256, 5, (8, 16)))[:64, :, None], 0, 1)

def build_pizza():
    reset(); seed(41)
    M = H.materials(dict(wall=(0.93, 0.87, 0.74), trim=(0.95, 0.93, 0.86), shutter=(0.2, 0.36, 0.24), door=(0.17, 0.32, 0.22),
                         roof=(0.3, 0.28, 0.27), brick=(0.6, 0.24, 0.18), curtain=(0.95, 0.9, 0.8)), 'plaster', 70)
    brick = tmat('PizzaBrick', lambda: H.brick_tex((0.58, 0.22, 0.17), 71), key='cw_pizza_brick', rough=0.9)
    dark = pmat('ShopTrim', (0.16, 0.28, 0.2), 0.5)
    W, D, Z1, ZT = 12.0, 9.0, 4.6, 9.3
    hw, hd, yf = W / 2, D / 2, -D / 2
    P = []
    P.append(tbx('Ground', (W, D, Z1), (0, 0, Z1 / 2), brick, 1 / 2.6))
    P.append(H.tb((W, D, ZT - Z1), (0, 0, (Z1 + ZT) / 2), M.wall, M.ws))
    P.append(box('Belt', (W + 0.24, D + 0.24, 0.32), (0, 0, Z1 + 0.05), M.trim, 0.03, 2))
    P.append(box('Cornice', (W + 0.5, D + 0.5, 0.36), (0, 0, ZT + 0.05), M.trim, 0.04, 2))
    P.append(box('CorniceTop', (W + 0.3, D + 0.3, 0.2), (0, 0, ZT + 0.32), M.trim, 0.03, 2))
    P.append(box('Roof', (W - 0.2, D - 0.2, 0.1), (0, 0, ZT + 0.38), pmat('Tar', (0.18, 0.18, 0.19), 0.95), 0, 1))
    for x in (-hw, hw):
        for y in (yf, -yf): P.append(box('Quoin', (0.3, 0.3, ZT - Z1), (x, y, (Z1 + ZT) / 2), M.trim, 0.02, 1))
    # ---- shopfront: two big windows (glass + glowing arcade behind), a door in the middle, a dark green frame
    win_arr = [arcade_window_arr(5), arcade_window_arr(9)]
    for k, x in enumerate((-3.4, 3.4)):
        for (fx, fz, sx, sz) in ((x, 3.4, 4.3, 0.2), (x, 0.7, 4.3, 0.2), (x - 2.05, 2.05, 0.2, 2.9), (x + 2.05, 2.05, 0.2, 2.9)):
            P.append(box(f'Frame{k}', (sx, 0.24, sz), (fx, yf - 0.12, fz), dark, 0.02, 2))
        inside = lit_tex(f'GlowArcade{k}', win_arr[k], 1.3, 0.6)
        P.append(panel(f'Inside{k}', 3.9, 2.5, inside, (x, yf - 0.03, 2.05)))
        P.append(box(f'Pane{k}', (3.95, 0.03, 2.5), (x, yf - 0.16, 2.05), glass('Glass', (0.6, 0.7, 0.75), 0.18), 0, 1))
        P.append(box(f'Mull{k}', (0.08, 0.1, 2.5), (x, yf - 0.2, 2.05), dark, 0, 1))
        P.append(box(f'Sill{k}', (4.5, 0.4, 0.14), (x, yf - 0.2, 0.62), M.trim, 0.02, 2))
        P.append(tbx(f'Kick{k}', (4.3, 0.18, 0.55), (x, yf - 0.08, 0.28), brick, 1 / 2.6))
    P.append(box('DoorFrame', (1.8, 0.24, 3.0), (0, yf - 0.07, 1.5), dark, 0.02, 2))
    P.append(box('DoorStep', (2.2, 0.6, 0.12), (0, yf - 0.32, 0.06), pmat('StepStone', (0.6, 0.58, 0.55), 0.9), 0.02, 2))
    finish_parts = []
    door = box('DoorLeaf', (1.4, 0.08, 2.6), (0.7, 0, 1.3), dark, 0.02, 2)
    dg = box('DoorGlass', (1.0, 0.03, 1.4), (0.7, -0.05, 1.75), glass('Glass', (0.6, 0.7, 0.75), 0.18), 0, 1)
    dh = rod('DoorHandle', (1.25, -0.08, 1.3), (1.25, -0.08, 1.0), 0.025, pmat('Brass', (0.85, 0.65, 0.25), 0.3, 0.8))
    dp = group('Door', [joinp('DoorMesh', [door, dg, dh])], (-0.7, yf - 0.1, 0.0))
    # door leaf geometry is local to the hinge: move it
    for o in dp.children: o.location = (0, 0, 0)
    # ---- the awning (green / white / red stripes) over the shopfront + scalloped valance
    aw = tmat('Awning', awning_arr, key='cw_awning', rough=0.85)
    a_ = box('AwningSlab', (W - 0.6, 1.7, 0.06), (0, 0, 0), aw, 0, 1); a_.rotation_euler = (math.radians(-24), 0, 0); a_.location = (0, yf - 0.8, 3.75)
    uvl = a_.data.uv_layers.get('UVMap') or a_.data.uv_layers.new(name='UVMap')
    for p in a_.data.polygons:
        for li in p.loop_indices:
            co = a_.data.vertices[a_.data.loops[li].vertex_index].co; uvl.data[li].uv = (co.x / 2.2, (co.y + 0.85) / 1.7)
    P.append(a_)
    for k in range(22):
        x = -hw + 0.55 + k * (W - 1.1) / 21
        v = blob(f'Scallop{k}', 0.3, (x, yf - 1.58, 3.33), aw, (1.0, 0.05, 0.6), 12, 6); P.append(v)
    for s in (-1, 1): P.append(rod(f'AwArm{s}', (s * (hw - 0.5), yf, 4.05), (s * (hw - 0.5), yf - 1.55, 3.42), 0.03, pmat('Iron', (0.1, 0.1, 0.1), 0.5, 0.5)))
    # ---- upper floor windows either side of the sign; the big lit sign in the middle
    for x in (-4.6, 4.6):
        w = H.window(1.2, 1.9, M, shutters=False, flower=True); P.append(H.put(w, (x, yf, 5.7)))
    sg = lit_tex('LitSign', sign_arr(), 1.6, 0.5)
    P.append(box('SignBack', (7.0, 0.22, 2.7), (0, yf - 0.1, 6.95), pmat('SignFrame', (0.12, 0.08, 0.06), 0.6), 0.04, 2))
    sp = panel('SignFace', 6.8, 2.52, sg, (0, yf - 0.22, 6.95))
    for s in (-1, 1): P.append(rod(f'SignBolt{s}', (s * 3.2, yf, 8.2), (s * 3.2, yf - 0.3, 8.2), 0.04, pmat('Iron', (0.1, 0.1, 0.1), 0.5, 0.5)))
    bulbs = []
    for k in range(18):
        t = k / 18; x = -3.4 + 6.8 * t
        bulbs.append(ico(f'B{k}', 0.07, (x, yf - 0.25, 8.33), lit('GlowBulbs', (1.0, 0.85, 0.5), 4.0), sub=1))
        bulbs.append(ico(f'Bb{k}', 0.07, (x, yf - 0.25, 5.57), lit('GlowBulbs', (1.0, 0.85, 0.5), 4.0), sub=1))
    # side windows (the square sees the +X / -X sides at an angle)
    for xs in (-1, 1):
        for y in (-2.0, 2.0):
            w = H.window(1.1, 1.8, M, shutters=False); P.append(H.put(w, (xs * hw, y, 5.8), xs * PI / 2))
            w2 = H.window(1.3, 1.9, M, shutters=False, curtains=False); P.append(H.put(w2, (xs * hw, y, 1.1), xs * PI / 2))
    # the pizza-slice blade sign on a bracket at the right corner
    br = [rod('BladeArm', (hw - 0.1, yf - 0.05, 6.4), (hw - 0.1, yf - 1.5, 6.4), 0.04, pmat('Iron', (0.1, 0.1, 0.1), 0.5, 0.5)),
          rod('BladeStay', (hw - 0.1, yf - 0.05, 5.8), (hw - 0.1, yf - 1.2, 6.4), 0.03, pmat('Iron', (0.1, 0.1, 0.1), 0.5, 0.5))]
    sl = tmat('SliceSign', slice_arr, key='cw_slice', rough=0.5, alpha='MASK')
    for s in (-1, 1):
        q = panel(f'Slice{s}', 1.1, 1.1, sl, (hw - 0.1 + 0.012 * s, yf - 0.9, 5.75), rz=s * PI / 2); br.append(q)
    P += br
    # sandwich board + bistro tables (in front, on the pavement)
    bd = tmat('BoardFace', board_arr, key='cw_board', rough=0.8)
    wood = woodm('BoardWood', (0.45, 0.3, 0.18), 3)
    for s in (-1, 1):
        f = panel(f'Board{s}', 0.62, 0.95, bd, (0, 0, 0)); f.rotation_euler = (s * math.radians(-12) + (PI if s > 0 else 0) * 0, 0, 0 if s < 0 else PI)
        f.location = (2.6 + 0, yf - 2.2 + s * 0.1, 0.52); P.append(f)
        fr = box(f'BoardFrame{s}', (0.7, 0.04, 1.05), (2.6, yf - 2.2 + s * 0.11, 0.52), wood, 0.01, 1); fr.rotation_euler = (s * math.radians(-12), 0, 0); P.append(fr)
    iron = pmat('BistroIron', (0.08, 0.09, 0.09), 0.5, 0.6)
    for k, x in enumerate((-4.4, -1.9)):
        y = yf - 2.4
        P.append(cyl(f'Top{k}', 0.38, 0.04, (x, y, 0.74), pmat('BistroTop', (0.92, 0.9, 0.85), 0.4), 20))
        P.append(rod(f'Stem{k}', (x, y, 0.05), (x, y, 0.72), 0.03, iron)); P.append(cyl(f'Foot{k}', 0.22, 0.03, (x, y, 0.02), iron, 16))
        for s in (-1, 1):
            cx = x + s * 0.62
            P.append(cyl(f'Seat{k}{s}', 0.2, 0.04, (cx, y, 0.46), iron, 16))
            for a in range(3):
                an = a * 2 * PI / 3; P.append(rod(f'Leg{k}{s}{a}', (cx + 0.15 * math.cos(an), y + 0.15 * math.sin(an), 0.0), (cx + 0.1 * math.cos(an), y + 0.1 * math.sin(an), 0.45), 0.012, iron, 5))
            P.append(rod(f'Back{k}{s}', (cx + s * 0.18, y, 0.46), (cx + s * 0.2, y, 0.9), 0.015, iron, 5))
            P.append(box(f'BackRail{k}{s}', (0.04, 0.34, 0.12), (cx + s * 0.2, y, 0.86), iron, 0.01, 1))
    for nm, objs in (('Building', P), ('SignLit', [sp]), ('SignBulbs', bulbs)):
        joinp(nm, objs)
    add_empty('PizzaSign', (0, yf - 0.3, 6.95))
    add_empty('DoorSpot', (0, yf - 1.2, 0))
    finish('cw_pizza_petes')

# =====================================================================================================================
def clockface_arr():
    S = 512; img = Image.new('RGB', (S, S), (60, 50, 40)); d = ImageDraw.Draw(img)
    d.ellipse((6, 6, S - 6, S - 6), fill=(236, 226, 196), outline=(30, 28, 26), width=18)
    d.ellipse((40, 40, S - 40, S - 40), outline=(60, 50, 40), width=4)
    R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    f = font(F_SERIF, 44)
    for k in range(12):
        a = k / 12 * 2 * PI; x, y = S / 2 + math.sin(a) * 190, S / 2 - math.cos(a) * 190
        d.text((x, y), R[k], font=f, fill=(30, 28, 26), anchor='mm')
    for k in range(60):
        a = k / 60 * 2 * PI; r0 = 222 if k % 5 else 212
        d.line([(S / 2 + math.sin(a) * r0, S / 2 - math.cos(a) * r0), (S / 2 + math.sin(a) * 232, S / 2 - math.cos(a) * 232)], fill=(30, 28, 26), width=3 if k % 5 else 6)
    return np.asarray(img).astype(np.float32) / 255

def build_clock_tower():
    reset(); seed(52)
    brick = tmat('TowerBrick', lambda: H.brick_tex((0.55, 0.26, 0.19), 52), key='cw_tower_brick', rough=0.9)
    stone = tmat('TowerStone', lambda: H.plaster_tex((0.8, 0.76, 0.68), 53), key='cw_tower_stone', rough=0.85)
    copper = tmat('Copper', lambda: paint_arr((0.36, 0.62, 0.52), 54, 256, 0.18, 0.25), key='cw_copper', rough=0.6)
    iron = pmat('TowerIron', (0.07, 0.07, 0.07), 0.45, 0.6)
    gold = pmat('Gilt', (0.9, 0.7, 0.25), 0.3, 0.9)
    louv = pmat('Louvre', (0.22, 0.2, 0.18), 0.8)
    P = []
    P.append(tbx('Plinth', (5.0, 5.0, 1.2), (0, 0, 0.6), stone, 1 / 2.0, 0.03))
    P.append(box('PlinthCap', (5.2, 5.2, 0.2), (0, 0, 1.25), stone, 0.03, 2))
    P.append(tbx('Shaft', (4.0, 4.0, 13.8), (0, 0, 1.2 + 6.9), brick, 1 / 2.6))
    for x in (-2, 2):
        for y in (-2, 2):
            for k in range(13):
                z = 1.4 + k * 1.05; big = k % 2 == 0
                P.append(tbx('Q', (0.5 if big else 0.34, 0.34 if big else 0.5, 0.48), (x + (0.08 if big else 0) * np.sign(x), y + (0 if big else 0.08) * np.sign(y), z + 0.24), stone, 1 / 1.6, 0.02))
    for z in (5.4, 10.2):
        P.append(box('Course', (4.3, 4.3, 0.24), (0, 0, z), stone, 0.03, 2))
    # front door (south) + narrow lancet windows up the shaft
    P.append(box('TowerDoor', (1.3, 0.12, 2.3), (0, -2.02, 1.2 + 1.15), pmat('TowerDoorPaint', (0.3, 0.16, 0.1), 0.6), 0.02, 2))
    P.append(box('TowerDoorArch', (1.7, 0.2, 0.3), (0, -2.06, 3.6), stone, 0.03, 2))
    for k, z in enumerate((7.2, 11.8)):
        for (x, y, rz) in ((0, -2.0, 0), (0, 2.0, PI), (2.0, 0, PI / 2), (-2.0, 0, -PI / 2)):
            g = [box('Slit', (0.5, 0.1, 1.5), (0, -0.01, 0), mat('Window', (1.0, 0.85, 0.55), 0.2), 0, 1),
                 box('SlitSurr', (0.8, 0.12, 0.2), (0, -0.05, 0.85), stone, 0.02, 1), box('SlitSill', (0.8, 0.2, 0.12), (0, -0.08, -0.8), stone, 0.02, 1)]
            o = joinp('SlitW', g); o.rotation_euler = (0, 0, rz); o.location = (x, y, z); P.append(o)
    # clock stage
    P.append(tbx('Stage', (4.6, 4.6, 2.6), (0, 0, 15.0 + 1.3), stone, 1 / 2.0, 0.03))
    P.append(box('StageBase', (4.9, 4.9, 0.3), (0, 0, 15.0), stone, 0.04, 2))
    P.append(box('StageTop', (5.0, 5.0, 0.32), (0, 0, 17.65), stone, 0.04, 2))
    cf = tmat('ClockFace', clockface_arr, key='cw_clockface', rough=0.5)
    hands = []
    for nm, (x, y, rz) in {'S': (0, -2.3, 0), 'N': (0, 2.3, PI), 'E': (2.3, 0, PI / 2), 'W': (-2.3, 0, -PI / 2)}.items():
        dsk = cyl(f'Face{nm}', 1.3, 0.06, (0, 0, 0), cf, 40, (PI / 2, 0, 0))
        # cylinder caps: UV the -Y cap as the clock (top = 12)
        uvl = dsk.data.uv_layers.get('UVMap') or dsk.data.uv_layers.new(name='UVMap')
        for p in dsk.data.polygons:
            for li in p.loop_indices:
                co = dsk.data.vertices[dsk.data.loops[li].vertex_index].co
                uvl.data[li].uv = (0.5 + co.x / 2.6, 0.5 + co.y / 2.6)
        ring = torus(f'Bezel{nm}', 1.33, 0.07, (0, -0.04, 0), iron, (PI / 2, 0, 0), 40, 6)
        o = joinp(f'Clock{nm}', [dsk, ring]); o.rotation_euler = (0, 0, rz); o.location = (x, y, 16.3); P.append(o)
        # hands: pivots at the face centre, hands pointing up (12:00); local -Y = out of the face
        for hn, L, w, off in (('HourHand', 0.72, 0.11, 0.07), ('MinuteHand', 1.08, 0.07, 0.1)):
            hm = joinp(hn + nm + 'Mesh', [box('h', (w, 0.03, L), (0, -off, L / 2 - 0.12), gold, 0.01, 1), ico('hb', w * 0.9, (0, -off, 0), gold, sub=1)])
            pv = group(f'{hn}_{nm}', [hm], (0, 0, 0)); pv.rotation_euler = (0, 0, rz); pv.location = (x, y, 16.3)
            # bring the hand into place: its geometry was built at the origin facing -Y
            hm.parent = pv; hm.location = (0, -0.05, 0); hm.rotation_euler = (0, 0, 0)
            hands.append(pv)
    # belfry: corner piers, louvres, cornice
    for x in (-1.95, 1.95):
        for y in (-1.95, 1.95): P.append(tbx('Pier', (0.7, 0.7, 2.2), (x, y, 17.8 + 1.1), brick, 1 / 2.6))
    for (x, y, rz) in ((0, -1.9, 0), (0, 1.9, 0), (1.9, 0, PI / 2), (-1.9, 0, PI / 2)):
        g = []
        for k in range(7): s_ = box('L', (3.2, 0.06, 0.26), (0, 0, k * 0.27), louv, 0, 1); s_.rotation_euler = (math.radians(35), 0, 0); g.append(s_)
        g.append(box('Arch', (3.3, 0.3, 0.3), (0, 0, 1.95), stone, 0.02, 1))
        o = joinp('Louvres', g); o.rotation_euler = (0, 0, rz); o.location = (x, y, 18.0); P.append(o)
    P.append(box('BelfryFloor', (4.0, 4.0, 0.2), (0, 0, 17.85), stone, 0, 1))
    P.append(box('BelfryCornice', (4.9, 4.9, 0.35), (0, 0, 20.1), stone, 0.04, 2))
    # spire: four-sided copper pyramid with a little flare, finial, weathervane
    sp = H.cone(3.3, 0.06, 3.6, (0, 0, 20.25 + 1.8), copper, 4, PI / 4); P.append(sp)
    uvbox(sp, 1 / 1.5)
    for (x, y) in ((-2.05, -2.05), (2.05, -2.05), (-2.05, 2.05), (2.05, 2.05)):
        P.append(H.cone(0.28, 0.03, 0.9, (x, y, 20.7), copper, 4, PI / 4))
    P.append(ico('Finial', 0.14, (0, 0, 24.1), gold, sub=2))
    P.append(rod('VaneRod', (0, 0, 23.9), (0, 0, 25.0), 0.03, iron))
    vane = [box('Arrow', (1.3, 0.03, 0.06), (0, 0, 24.8), iron, 0, 1), H.cone(0.14, 0.0, 0.3, (0.75, 0, 24.8), iron, 3, 0),
            box('Tail', (0.3, 0.02, 0.32), (-0.6, 0, 24.85), iron, 0, 1), box('NS', (0.04, 1.0, 0.04), (0, 0, 24.5), iron, 0, 1), box('EW', (1.0, 0.04, 0.04), (0, 0, 24.5), iron, 0, 1)]
    for o in vane[3:]: pass
    P += vane
    joinp('Tower', P)
    # scale to 22 u to the spire tip (the vane rises a little above): measured top = 25 -> s
    root = group('ClockTower', [o for o in bpy.data.objects if o.parent is None and o.name != 'ClockTower'])
    sc = 22.0 / 24.2; root.scale = (sc, sc, sc)
    finish('cw_clock_tower')

# =====================================================================================================================
def drawing_window_arr(seed):
    """A school window pane: dark glass with kids' drawings taped on (sun, house, a claw, a cow)."""
    rng = np.random.default_rng(seed); W, Hh = 256, 384
    img = Image.new('RGB', (W, Hh), (52, 66, 84)); d = ImageDraw.Draw(img)
    for y in range(Hh): d.line([(0, y), (W, y)], fill=(int(48 + 26 * y / Hh), int(60 + 22 * y / Hh), int(80 + 18 * y / Hh)))
    for k in range(int(rng.integers(1, 3))):
        x0, y0 = int(rng.integers(10, 120)), int(rng.integers(20, 240)); w, h = 110, 90
        d.rectangle((x0, y0, x0 + w, y0 + h), fill=(246, 244, 236)); kind = int(rng.integers(0, 4))
        cx, cy = x0 + w // 2, y0 + h // 2
        if kind == 0: d.ellipse((cx - 22, cy - 22, cx + 22, cy + 22), fill=(250, 200, 40)); [d.line([(cx, cy), (cx + 36 * math.cos(a), cy + 36 * math.sin(a))], fill=(250, 170, 30), width=3) for a in np.linspace(0, 6.28, 9)]
        elif kind == 1: d.rectangle((cx - 26, cy - 6, cx + 26, cy + 30), fill=(220, 60, 50)); d.polygon([(cx - 32, cy - 6), (cx + 32, cy - 6), (cx, cy - 32)], fill=(90, 60, 40))
        elif kind == 2: d.line([(cx, y0 + 4), (cx, cy - 10)], fill=(90, 90, 100), width=3); d.arc((cx - 24, cy - 14, cx + 24, cy + 34), 200, 340, fill=(90, 90, 100), width=5); d.ellipse((cx - 10, cy - 18, cx + 10, cy - 4), fill=(200, 40, 40))
        else: d.ellipse((cx - 30, cy - 14, cx + 30, cy + 16), fill=(255, 255, 255), outline=(20, 20, 20), width=3); d.ellipse((cx - 14, cy - 8, cx + 2, cy + 6), fill=(20, 20, 20)); [d.line([(cx + dx, cy + 14), (cx + dx, cy + 34)], fill=(20, 20, 20), width=4) for dx in (-20, -8, 8, 20)]
        d.rectangle((x0 + w // 2 - 12, y0 - 4, x0 + w // 2 + 12, y0 + 6), fill=(230, 230, 200))
    return np.asarray(img).astype(np.float32) / 255

def school_sign_arr():
    W, Hh = 1024, 200; img = Image.new('RGB', (W, Hh), (240, 234, 214)); d = ImageDraw.Draw(img)
    d.rectangle((6, 6, W - 6, Hh - 6), outline=(32, 48, 74), width=12)
    kf.draw_center(d, 'SCHOOL', FONT_BLACK, W / 2, Hh / 2, W - 120, 130, (32, 48, 74))
    return np.asarray(img).astype(np.float32) / 255

def build_school():
    reset(); seed(63)
    brick = tmat('SchoolBrick', lambda: H.brick_tex((0.62, 0.3, 0.21), 63), key='cw_school_brick', rough=0.9)
    trim = pmat('SchoolTrim', (0.88, 0.85, 0.78), 0.7)
    par = tmat('Parapet', lambda: H.plaster_tex((0.8, 0.77, 0.7), 64), key='cw_parapet', rough=0.85)
    gravel = tmat('Gravel', lambda: H.stone_tex((0.42, 0.4, 0.38), 65, 128, 90), key='cw_gravel', rough=1.0)
    metal_ = pmat('RoofMetal', (0.62, 0.64, 0.66), 0.45, 0.6)
    frame = pmat('WinFrame', (0.9, 0.9, 0.86), 0.5)
    W, D, ZT = 26.0, 16.0, 9.3
    hw, hd, yf = W / 2, D / 2, -D / 2
    P = []
    P.append(tbx('Body', (W, D, ZT), (0, 0, ZT / 2), brick, 1 / 2.6))
    P.append(box('Base', (W + 0.2, D + 0.2, 0.7), (0, 0, 0.35), par, 0.02, 1))
    P.append(box('Band', (W + 0.16, D + 0.16, 0.24), (0, 0, 4.7), trim, 0.02, 1))
    # parapet + coping
    for (sx, sy, x, y) in ((W + 0.3, 0.4, 0, yf), (W + 0.3, 0.4, 0, -yf), (0.4, D, -hw, 0), (0.4, D, hw, 0)):
        P.append(tbx('Par', (sx, sy, 0.8), (x, y, ZT + 0.4), par, 1 / 2.0)); P.append(box('Coping', (sx + 0.14, sy + 0.14, 0.12), (x, y, ZT + 0.86), trim, 0.02, 1))
    rf = box('RoofDeck', (W - 0.4, D - 0.4, 0.06), (0, 0, ZT + 0.02), gravel, 0, 1); uvbox(rf, 1 / 4.0); P.append(rf)
    # roof clutter (away from the cow's spot): vents, a hatch, an AC box, a skylight
    P.append(box('AC', (2.2, 1.6, 1.2), (6.5, 3.0, ZT + 0.6), metal_, 0.03, 2))
    P.append(cyl('ACFan', 0.55, 0.06, (6.5, 3.0, ZT + 1.22), pmat('FanGrille', (0.2, 0.2, 0.22), 0.6, 0.4), 20))
    for (x, y, h) in ((-6.0, 2.4, 1.2), (-8.5, -2.0, 0.9), (2.0, 4.5, 1.0), (10.0, -3.5, 1.1)):
        P.append(cyl('Vent', 0.22, h, (x, y, ZT + h / 2), metal_, 12)); P.append(cyl('VentCap', 0.36, 0.08, (x, y, ZT + h + 0.04), metal_, 12))
    P.append(box('Hatch', (1.2, 1.2, 0.5), (9.5, 4.5, ZT + 0.25), metal_, 0.03, 2))
    P.append(box('Skylight', (2.4, 2.4, 0.4), (-9.5, 4.0, ZT + 0.2), frame, 0.03, 2))
    P.append(box('SkyGlass', (2.1, 2.1, 0.06), (-9.5, 4.0, ZT + 0.42), mat('Window', (1.0, 0.85, 0.55), 0.2), 0, 1))
    # windows: two rows along the front (and the sides): tall panes with drawings (some), white frames
    pane_mats = [lit_tex(f'Drawings{k}', drawing_window_arr(70 + k), 0.18, 0.25) for k in range(4)]
    plain = mat('Window', (1.0, 0.85, 0.55), 0.2)
    def win(x, y, z, rz, k):
        g = [box('Frm', (1.9, 0.14, 2.7), (0, 0.0, 0), frame, 0.02, 1)]
        pm = pane_mats[k % 4] if k % 3 != 2 else plain
        if pm is plain: g.append(box('Pn', (1.62, 0.04, 2.42), (0, -0.08, 0), plain, 0, 1))
        else: g.append(panel('Pn', 1.62, 2.42, pm, (0, -0.09, 0)))
        g.append(box('Mid', (1.62, 0.06, 0.07), (0, -0.1, 0.25), frame, 0, 1)); g.append(box('Mul', (0.06, 0.06, 2.42), (0, -0.1, 0), frame, 0, 1))
        g.append(box('Sill', (2.1, 0.3, 0.12), (0, -0.14, -1.42), trim, 0.02, 1))
        o = joinp('Win', g); o.rotation_euler = (0, 0, rz); o.location = (x, y, z); return o
    k = 0
    for row, z in enumerate((2.4, 6.9)):
        for i in range(8):
            x = -11.2 + i * 3.2
            if row == 0 and abs(x) < 2.0: continue
            P.append(win(x, yf - 0.02, z, 0, k)); k += 1
        for i in range(4):
            y = -5.4 + i * 3.6
            P.append(win(-hw - 0.02, y, z, -PI / 2, k)); k += 1; P.append(win(hw + 0.02, y, z, PI / 2, k)); k += 1
    # entrance: portico, double doors, SCHOOL sign, steps
    P.append(box('Porch', (5.0, 2.0, 0.3), (0, yf - 1.0, 0.15), par, 0.02, 1))
    for s in (-1, 1):
        P.append(cyl(f'Col{s}', 0.2, 3.6, (s * 2.1, yf - 1.7, 0.3 + 1.8), trim, 16))
    P.append(box('Canopy', (5.2, 2.2, 0.3), (0, yf - 1.0, 4.05), trim, 0.03, 2))
    for s in (-1, 1):
        P.append(box(f'DoorS{s}', (0.95, 0.1, 2.5), (s * 0.5, yf - 0.03, 0.3 + 1.25), pmat('SchoolDoor', (0.18, 0.32, 0.55), 0.5), 0.02, 2))
        P.append(box(f'DoorW{s}', (0.5, 0.04, 0.9), (s * 0.5, yf - 0.1, 0.3 + 1.8), plain, 0, 1))
    P.append(box('DoorTrans', (2.0, 0.08, 0.5), (0, yf - 0.04, 3.25), plain, 0, 1))
    sg = tmat('SchoolSign', school_sign_arr, key='cw_school_sign', rough=0.6)
    P.append(box('SignBoard', (6.2, 0.16, 1.3), (0, yf - 0.06, 5.55), trim, 0.02, 1))
    P.append(panel('SignFace', 6.0, 1.17, sg, (0, yf - 0.15, 5.55)))
    # flagpole + flag, bike rack
    P.append(rod('Flagpole', (8.5, yf - 2.5, 0), (8.5, yf - 2.5, 10.5), 0.07, metal_))
    P.append(ico('PoleBall', 0.14, (8.5, yf - 2.5, 10.6), pmat('Gilt', (0.9, 0.7, 0.25), 0.3, 0.9), sub=2))
    fl = grid('Flag', 10, 4, lambda u, v: (8.5 + u * 1.8, yf - 2.5 + 0.12 * math.sin(u * 7), 9.0 + v * 1.1), tmat('FlagCloth', lambda: awning_arr()[::-1], key='cw_flag', rough=0.8))
    P.append(fl)
    for i in range(6):
        x = -9.5 + i * 0.7
        P.append(grid(f'Hoop{i}', 10, 1, lambda u, v, x=x: (x + 0.25 * math.cos(u * PI), yf - 2.2 + 0.03 * (v - 0.5), 0.05 + 0.7 * math.sin(u * PI)), metal_))
    P.append(box('RackBar', (4.0, 0.05, 0.05), (-7.75, yf - 2.2, 0.05), metal_, 0, 1))
    joinp('School', P)
    # CowSpot: three-local (-0.3, 9.3, 6.6); with the school at (-24.5, 0, -24.5) turned PI/4 that is world (-20.05, 9.3, -19.6)
    add_empty('CowSpot', (-0.3, -6.6, ZT))     # 1.4 behind the front parapet: a low camera on the square sees the cow over it
    finish('cw_school')

if __name__ == '__main__':
    want = sys.argv[1:] or ['pizza', 'tower', 'school']
    for w in want: {'pizza': build_pizza, 'tower': build_clock_tower, 'school': build_school}[w]()
