# s7 "The Claw": the kitchen (lines 6, 8, 9, 16-19) + its furniture.
#   cw_kitchen_room.glb   shell 16 x 13 x 5.5 (three local x -8..8, z -6.5..6.5, y 0..5.5; the lens side +Z is open: WallFront
#                         node, hidden by sets.js). Small-floral wallpaper over a sage wainscot + chair rail, crown moulding,
#                         plank floor, white subway-tile backsplash behind the counter spot (x 0.5), a window over the sink with
#                         the morning street outside (LitOutside card), a back door with glass panes (x 5.6), the hall doorway
#                         in the left wall at z 0.8 with a short hall, its front door and a coat peg rail beyond (line 19).
#   cw_kitchen_chair.glb  painted spindle-back chair, seat top 0.75, front -Y (three +Z). SeatTop node.
#   cw_fridge.glb         rounded retro fridge 1.4 x 3.0 x 1.2 (cream), chrome handles, magnets, kids' drawings (a claw), a list.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *
import houses as H

def lit_tex(name, arr, k=1.0, rough=0.6):
    m = tmat(name, arr, key='cw_' + name, rough=rough)
    b = m.node_tree.nodes['Principled BSDF']; t_ = [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'][0]
    m.node_tree.links.new(t_.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = k
    return m

def tbx(name, size, loc, m, s, bev=0.0):
    o = box(name, size, loc, m, bev, 2 if bev else 1); uvbox(o, s); return o

def panel(name, w, h, m, loc, rz=0.0):
    o = decal(name, [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], m, (0, 0, 0))
    o.rotation_euler = (0, 0, rz); o.location = loc; return o

def wallpaper_arr(S=512):
    rng = np.random.default_rng(81)
    img = Image.new('RGB', (S, S), (238, 229, 205)); d = ImageDraw.Draw(img)
    for k in range(0, S, 64): d.line([(k + 32, 0), (k + 32, S)], fill=(228, 218, 192), width=10)       # faint stripes
    for y in range(0, S, 64):
        for x in range(0, S, 64):
            cx, cy = x + (32 if (y // 64) % 2 else 0) + 16, y + 20
            for a in range(5):
                an = a * 2 * PI / 5; d.ellipse((cx + 7 * math.cos(an) - 5, cy + 7 * math.sin(an) - 5, cx + 7 * math.cos(an) + 5, cy + 7 * math.sin(an) + 5), fill=(222, 160, 150))
            d.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=(240, 200, 90))
            d.line([(cx, cy + 8), (cx - 4, cy + 26)], fill=(130, 158, 118), width=3)
            d.ellipse((cx - 14, cy + 14, cx - 2, cy + 20), fill=(140, 170, 126)); d.ellipse((cx + 0, cy + 18, cx + 12, cy + 24), fill=(140, 170, 126))
    a = np.asarray(img).astype(np.float32) / 255
    return np.clip(a * (0.96 + 0.06 * fbm(S, 82, (8, 16, 32)))[..., None], 0, 1)

def wainscot_arr(S=256):
    a = np.ones((S, S, 3)) * np.array([0.55, 0.66, 0.55]); yy, xx = np.mgrid[0:S, 0:S] / S
    fr = (np.minimum(np.minimum(xx % 0.5, 0.5 - xx % 0.5), np.minimum(yy, 1 - yy)) < 0.05)
    a[fr] *= 1.08; edge = (np.abs(np.minimum(np.minimum(xx % 0.5, 0.5 - xx % 0.5), np.minimum(yy, 1 - yy)) - 0.05) < 0.006); a[edge] *= 0.8
    return np.clip(a * (0.97 + 0.05 * fbm(S, 83, (8, 16)))[..., None], 0, 1)

def tile_arr(S=256):
    a = np.ones((S, S, 3)) * 0.93; yy, xx = np.mgrid[0:S, 0:S]
    r = (yy // 32); g = ((yy % 32) < 2) | (((xx + (r % 2) * 32) % 64) < 2)
    a[g] = (0.72, 0.72, 0.70); a[~g] *= (0.97 + 0.05 * fbm(S, 84, (4, 8)))[~g][..., None] if False else 1
    return np.clip(a, 0, 1)

def outside_arr():
    W, Hh = 768, 512; img = Image.new('RGB', (W, Hh)); d = ImageDraw.Draw(img)
    for y in range(Hh):
        t = y / Hh; d.line([(0, y), (W, y)], fill=(int(250 - 60 * t), int(214 - 40 * t), int(160 + 40 * t)) if t < 0.55 else (110, 140, 90))
    d.ellipse((540, 140, 640, 240), fill=(255, 240, 200))                       # the low morning sun
    rng = np.random.default_rng(85)
    for k in range(5):
        x = 30 + k * 150 + int(rng.integers(-20, 20)); w = 120; top = 190 + int(rng.integers(-20, 20))
        col = [(230, 214, 180), (200, 214, 214), (236, 196, 170), (220, 220, 170), (210, 196, 220)][k]
        d.rectangle((x, top, x + w, 300), fill=col); d.polygon([(x - 10, top), (x + w + 10, top), (x + w / 2, top - 50)], fill=(110, 80, 70))
        for wx in (x + 18, x + 74): d.rectangle((wx, top + 24, wx + 28, top + 60), fill=(255, 232, 170))
    d.rectangle((0, 300, W, 330), fill=(150, 150, 146)); d.rectangle((0, 330, W, Hh), fill=(108, 146, 86))
    for k in range(6): x = 60 + k * 130; d.ellipse((x - 40, 250, x + 40, 330), fill=(70, 120, 60))
    img = img.filter(ImageFilter.GaussianBlur(2.5))
    return np.asarray(img).astype(np.float32) / 255

def build_room():
    reset(); seed(80)
    W, D, Ht = 16.0, 13.0, 5.5; hw, hd = W / 2, D / 2        # Blender: back wall y = +6.5, open front y = -6.5
    wp = tmat('Wallpaper', wallpaper_arr, key='cw_wallpaper', rough=0.85)
    wn = tmat('Wainscot', wainscot_arr, key='cw_wainscot', rough=0.6)
    trim = pmat('KitTrim', (0.95, 0.93, 0.87), 0.5)
    floor = tmat('KitFloor', lambda: wood_arr((0.6, 0.42, 0.26), 86, 512, 1.0), key='cw_kit_floor', rough=0.6)
    tile = tmat('Backsplash', tile_arr, key='cw_tiles', rough=0.25)
    glassm = glass('Glass', (0.75, 0.85, 0.9), 0.15)
    outside = lit_tex('LitOutside', outside_arr(), 0.9, 0.8)
    doorp = pmat('KitDoorPaint', (0.52, 0.66, 0.6), 0.5)
    ceil = pmat('KitCeiling', (0.96, 0.95, 0.92), 0.9)
    brass = pmat('Brass', (0.85, 0.65, 0.25), 0.3, 0.8)
    T = 0.3; WN = 1.15                                          # wall thickness, wainscot height
    groups = {}
    def wall(nm, a0, a1, axis, pos, holes):
        """A wall along `axis` ('x' or 'y') at the other coordinate `pos`, from a0 to a1, with rectangular holes
        [(c, w, z0, z1)] (c along the wall). Inner face gets wallpaper above WN and wainscot below."""
        P = []
        cuts = sorted(holes)
        # split into vertical strips around the holes
        xs = [a0]
        for (c, w, z0, z1) in cuts: xs += [c - w / 2, c + w / 2]
        xs.append(a1)
        def put(u0, u1, z0, z1):
            if u1 - u0 < 1e-3 or z1 - z0 < 1e-3: return
            for (zz0, zz1, m, s) in ((z0, min(z1, WN), wn, 1 / 1.2), (max(z0, WN), z1, wp, 1 / 1.6)):
                if zz1 - zz0 < 1e-3: continue
                c = (u0 + u1) / 2; L = u1 - u0
                if axis == 'x': o = tbx(nm, (L, T, zz1 - zz0), (c, pos, (zz0 + zz1) / 2), m, s)
                else: o = tbx(nm, (T, L, zz1 - zz0), (pos, c, (zz0 + zz1) / 2), m, s)
                P.append(o)
        k = 0
        for i in range(0, len(xs) - 1):
            u0, u1 = xs[i], xs[i + 1]
            if i % 2 == 0: put(u0, u1, 0, Ht)
            else:
                c, w, z0, z1 = cuts[k]; k += 1; put(u0, u1, 0, z0); put(u0, u1, z1, Ht)
        # chair rail + crown + skirting along the inner face
        inner = -1 if (axis == 'x' and pos > 0) or (axis == 'y' and pos > 0) else 1
        for (zc, hh, dd) in ((WN, 0.08, 0.08), (Ht - 0.12, 0.24, 0.16), (0.1, 0.2, 0.06)):
            if axis == 'x': P.append(box(nm + 'Rail', (a1 - a0, dd, hh), ((a0 + a1) / 2, pos + inner * (T / 2 + dd / 2), zc), trim, 0.01, 1))
            else: P.append(box(nm + 'Rail', (dd, a1 - a0, hh), (pos + inner * (T / 2 + dd / 2), (a0 + a1) / 2, zc), trim, 0.01, 1))
        return P
    # back wall (y = +6.65): window over the sink (x 0.5, z 2.9-4.6), back door (x 5.6, 0-2.7)
    back = wall('WallBack', -hw - T, hw + T, 'x', hd + T / 2, [(0.5, 2.6, 2.9, 4.6), (5.6, 1.3, 0.0, 2.7)])
    # tiled backsplash behind the counter (x -2..3, z 0.95-2.85)
    back.append(tbx('Backsplash', (5.4, 0.04, 1.9), (0.5, hd - 0.02, 1.9), tile, 1 / 1.0))
    # window: frame, sash bars, glass, outside card, sill
    wf = [box('WinFrameT', (2.8, 0.36, 0.14), (0.5, hd, 4.67), trim, 0.01, 1), box('WinFrameB', (3.0, 0.5, 0.12), (0.5, hd - 0.08, 2.84), trim, 0.01, 1),
          box('WinFrameL', (0.14, 0.36, 1.84), (0.5 - 1.37, hd, 3.75), trim, 0.01, 1), box('WinFrameR', (0.14, 0.36, 1.84), (0.5 + 1.37, hd, 3.75), trim, 0.01, 1),
          box('WinMul', (0.06, 0.08, 1.7), (0.5, hd, 3.75), trim, 0, 1), box('WinRail', (2.6, 0.08, 0.06), (0.5, hd, 3.75), trim, 0, 1),
          box('WinGlass', (2.6, 0.02, 1.7), (0.5, hd + 0.05, 3.75), glassm, 0, 1)]
    out_card = panel('Outside', 6.0, 4.0, outside, (0.5, hd + 2.2, 3.6), PI)      # faces the room (-Y), seen through the window
    # flip so it faces -Y (decal faces -Y already; rotating by PI faces +Y): undo
    out_card.rotation_euler = (0, 0, 0)
    back += wf + [out_card]
    # back door: leaf with 6 glass panes, frame, knob
    bd = [box('BackDoor', (1.3, 0.08, 2.65), (5.6, hd + 0.05, 1.33), doorp, 0.02, 2)]
    for r in range(3):
        for c in range(2): bd.append(box('BDPane', (0.42, 0.03, 0.4), (5.6 - 0.25 + c * 0.5, hd - 0.0, 1.75 + r * 0.42), glassm, 0, 1))
    bd += [box('BDFrameL', (0.14, 0.36, 2.75), (5.6 - 0.72, hd, 1.37), trim, 0.01, 1), box('BDFrameR', (0.14, 0.36, 2.75), (5.6 + 0.72, hd, 1.37), trim, 0.01, 1),
           box('BDFrameT', (1.58, 0.36, 0.14), (5.6, hd, 2.77), trim, 0.01, 1), ico('BDKnob', 0.06, (5.6 + 0.48, hd - 0.06, 1.25), brass, sub=2)]
    back += bd
    # outside behind the back door glass (same card idea)
    bdo = panel('OutsideDoor', 2.2, 3.0, outside, (5.6, hd + 1.0, 1.5)); back.append(bdo)
    # left wall (x = -8.15): the hall doorway at three z 0.8 -> Blender y -0.8, width 1.7, height 2.9
    left = wall('WallLeft', -hd, hd, 'y', -hw - T / 2, [(-0.8, 1.7, 0.0, 2.9)])
    left += [box('HallFrameA', (0.36, 0.14, 2.97), (-hw - T / 2, -0.8 - 0.92, 1.45), trim, 0.01, 1), box('HallFrameB', (0.36, 0.14, 2.97), (-hw - T / 2, -0.8 + 0.92, 1.45), trim, 0.01, 1),
             box('HallFrameT', (0.36, 1.98, 0.14), (-hw - T / 2, -0.8, 2.97), trim, 0.01, 1)]
    # the hall beyond: 2.4 wide, 5 long (x -8.3 .. -13.3), its own floor, walls, ceiling, the front door at the end, a peg rail
    hx0, hx1 = -hw - T, -hw - T - 5.0; hy = -0.8
    hall = [tbx('HallFloor', (5.0, 2.4, 0.2), ((hx0 + hx1) / 2, hy, -0.1), floor, 1 / 2.0),
            tbx('HallWallN', (5.0, 0.2, Ht), ((hx0 + hx1) / 2, hy + 1.3, Ht / 2), wp, 1 / 1.6), tbx('HallWallS', (5.0, 0.2, Ht), ((hx0 + hx1) / 2, hy - 1.3, Ht / 2), wp, 1 / 1.6),
            box('HallCeil', (5.0, 2.8, 0.2), ((hx0 + hx1) / 2, hy, Ht + 0.1), ceil, 0, 1), tbx('HallEnd', (0.2, 2.8, Ht), (hx1 - 0.1, hy, Ht / 2), wp, 1 / 1.6),
            box('FrontDoor', (0.1, 1.3, 2.6), (hx1 + 0.05, hy, 1.3), pmat('FrontDoorPaint', (0.62, 0.14, 0.12), 0.45), 0.02, 2),
            box('FrontDoorGlass', (0.04, 0.6, 0.5), (hx1 + 0.12, hy, 2.15), glassm, 0, 1), ico('FrontKnob', 0.06, (hx1 + 0.16, hy + 0.45, 1.25), brass, sub=2),
            box('PegRail', (2.4, 0.1, 0.16), ((hx0 + hx1) / 2, hy + 1.18, 2.2), pmat('PegWood', (0.5, 0.33, 0.2), 0.6), 0.01, 1)]
    for k in range(4): hall.append(rod('Peg', ((hx0 + hx1) / 2 - 0.9 + k * 0.6, hy + 1.15, 2.2), ((hx0 + hx1) / 2 - 0.9 + k * 0.6, hy + 0.95, 2.28), 0.03, brass, 6))
    hall.append(box('HallRunner', (4.4, 1.2, 0.02), ((hx0 + hx1) / 2, hy, 0.01), pmat('HallRug', (0.55, 0.2, 0.2), 0.9), 0, 1))
    hall.append(box('HallSkirt', (5.0, 0.06, 0.2), ((hx0 + hx1) / 2, hy + 1.18, 0.1), trim, 0, 1))
    # right wall: plain (a picture rail, a clock spot)
    right = wall('WallRight', -hd, hd, 'y', hw + T / 2, [])
    # floor, ceiling, front wall (removable)
    fl = tbx('KitFloorSlab', (W + 2 * T, D + 2 * T, 0.2), (0, 0, -0.1), floor, 1 / 2.0)
    ce = box('KitCeilingSlab', (W + 2 * T, D + 2 * T, 0.2), (0, 0, Ht + 0.1), ceil, 0, 1)
    front = wall('WallFront', -hw - T, hw + T, 'x', -hd - T / 2, [])
    for nm, objs in (('WallBack', back), ('WallLeft', left + hall), ('WallRight', right), ('Floor', [fl]), ('Ceiling', [ce]), ('WallFront', front)):
        o = joinp(nm + 'Mesh', objs); group(nm, [o])
    add_empty('HallDoor', (-hw - 0.2, -0.8, 0)); add_empty('FrontDoorSpot', (hx1 + 0.6, hy, 0)); add_empty('WindowCentre', (0.5, hd, 3.75))
    add_empty('BackDoorSpot', (5.6, hd - 0.6, 0))
    finish('cw_kitchen_room')

def build_chair():
    reset(); seed(90)
    paint = tmat('ChairPaint', lambda: paint_arr((0.58, 0.72, 0.74), 91, 256, 0.08, 0.15), key='cw_chair_paint', rough=0.55)
    seat = woodm('ChairSeat', (0.62, 0.44, 0.28), 92)
    P = []
    P.append(box('Seat', (0.56, 0.52, 0.06), (0, 0, 0.72), seat, 0.02, 2))
    for (x, y) in ((-0.23, -0.21), (0.23, -0.21), (-0.23, 0.21), (0.23, 0.21)):
        P.append(lathe_uv('Leg', [(0.022, 0), (0.03, 0.05), (0.024, 0.3), (0.036, 0.36), (0.026, 0.42), (0.026, 0.69)], paint, 10, loc=(x, y, 0)))
    for y in (-0.21, 0.21): P.append(rod('Stretch', (-0.23, y, 0.22), (0.23, y, 0.22), 0.014, paint, 6))
    for x in (-0.23, 0.23): P.append(rod('StretchS', (x, -0.21, 0.3), (x, 0.21, 0.3), 0.014, paint, 6))
    for x in (-0.23, 0.23): P.append(lathe_uv('Post', [(0.026, 0.75), (0.03, 0.8), (0.022, 1.2), (0.03, 1.28), (0.022, 1.62), (0.034, 1.7), (0.0, 1.76)], paint, 10, loc=(x, 0.23, 0)))
    P.append(box('TopRail', (0.5, 0.05, 0.12), (0, 0.24, 1.6), paint, 0.02, 2))
    P.append(box('MidRail', (0.48, 0.035, 0.05), (0, 0.235, 0.98), paint, 0.01, 1))
    for k in range(4): P.append(rod('Spindle', (-0.15 + k * 0.1, 0.235, 0.98), (-0.15 + k * 0.1, 0.24, 1.55), 0.013, paint, 6))
    joinp('Chair', P); add_empty('SeatTop', (0, 0, 0.75))
    finish('cw_kitchen_chair')

def fridge_note_arr(kind):
    W, Hh = 256, 320; img = Image.new('RGB', (W, Hh), (248, 246, 238)); d = ImageDraw.Draw(img)
    if kind == 'claw':
        d.line([(128, 0), (128, 90)], fill=(120, 120, 130), width=6); d.ellipse((88, 80, 168, 130), outline=(200, 40, 40), width=10)
        for s in (-1, 0, 1): d.line([(128 + s * 20, 128), (128 + s * 60, 200), (128 + s * 40, 250)] if s else [(128, 130), (128, 250)], fill=(110, 110, 120), width=8)
        d.ellipse((60, 250, 196, 300), fill=(250, 210, 60))     # a kid in a yellow coat, under it
        kf.draw_center(d, 'MIA', FONT_FRED, 200, 30, 90, 40, (240, 80, 140))
    elif kind == 'sun':
        d.ellipse((70, 60, 186, 176), fill=(250, 200, 40)); d.rectangle((0, 240, W, Hh), fill=(110, 180, 90))
        d.rectangle((40, 190, 110, 250), fill=(220, 70, 60)); d.polygon([(30, 190), (120, 190), (75, 150)], fill=(110, 70, 50))
    else:
        d.rectangle((0, 0, W, 40), fill=(240, 220, 120))
        kf.draw_center(d, 'TO DO', F_SLAB, W / 2, 22, 200, 30, (60, 50, 40))
        for k, t in enumerate(['butter x3', 'milk', 'raincoats', 'CLAW DAY!', 'quarters']):
            d.text((24, 60 + k * 48), '- ' + t, font=font(F_SANS, 30), fill=(40, 50, 120) if k != 3 else (200, 30, 30))
    return np.asarray(img).astype(np.float32) / 255

def build_fridge():
    reset(); seed(95)
    cream = tmat('FridgeEnamel', lambda: paint_arr((0.93, 0.89, 0.78), 96, 256, 0.04, 0.05), key='cw_fridge_enamel', rough=0.3)
    chrome = metal('Chrome', (0.85, 0.86, 0.88), 0.18, 1.0)
    dark = pmat('FridgeGasket', (0.18, 0.17, 0.16), 0.7)
    P = []
    P.append(box('Body', (1.4, 1.2, 2.9), (0, 0, 0.1 + 1.45), cream, 0.22, 4))
    P.append(box('Kick', (1.3, 1.0, 0.12), (0, 0.05, 0.06), dark, 0.02, 1))
    P.append(box('Split', (1.36, 0.02, 0.05), (0, -0.6, 2.1), dark, 0, 1))
    for (z0, z1, hz) in ((0.2, 2.06, 1.7), (2.14, 2.92, 2.3)):
        P.append(box('DoorFace', (1.3, 0.06, z1 - z0), (0, -0.6, (z0 + z1) / 2), cream, 0.05, 2))
        P.append(rod('Handle', (0.55, -0.7, hz - 0.25), (0.55, -0.7, hz + 0.25), 0.028, chrome, 8))
        for zz in (hz - 0.25, hz + 0.25): P.append(rod('HandleFoot', (0.55, -0.63, zz), (0.55, -0.71, zz), 0.03, chrome, 8))
    P.append(box('Badge', (0.4, 0.02, 0.09), (0, -0.635, 2.75), chrome, 0.01, 1))
    # notes, drawings and magnets on the big door (front = -Y)
    notes = [('claw', -0.25, 1.45, 0.42, 0.52, 0.06), ('sun', 0.2, 1.0, 0.36, 0.45, -0.08), ('list', 0.22, 1.6, 0.32, 0.4, 0.05)]
    for kind, x, z, w, h, rz in notes:
        m = tmat('Note_' + kind, lambda k=kind: fridge_note_arr(k), key='cw_note_' + kind, rough=0.9)
        p = panel('Note' + kind, w, h, m, (0, 0, 0)); p.rotation_euler = (0, rz, 0); p.location = (x, -0.64, z); P.append(p)
    MC = [(0.9, 0.2, 0.2), (0.2, 0.5, 0.9), (0.95, 0.75, 0.15), (0.3, 0.7, 0.3)]
    for k, (x, z) in enumerate(((-0.25, 1.7), (0.2, 1.2), (0.22, 1.8), (-0.4, 0.8), (0.4, 2.5), (-0.3, 2.6))):
        P.append(cyl('Magnet', 0.045, 0.03, (x, -0.66, z), pmat(f'Magnet{k % 4}', MC[k % 4], 0.4), 12, (PI / 2, 0, 0)))
    joinp('Fridge', P)
    finish('cw_fridge')

if __name__ == '__main__':
    want = sys.argv[1:] or ['room', 'chair', 'fridge']
    for w in want: {'room': build_room, 'chair': build_chair, 'fridge': build_fridge}[w]()
