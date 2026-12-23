# s8 "Mia's Guards": gd_upstairs.glb = the upstairs hall + Daniel's room + Mia's room in ONE model (docs/ASSETS.md 5.1,
# docs/shotlist.md 0.1), so every through-door view is true. All coordinates below are THREE.JS local coords of FRAMES.UP
# (x along the hall, y up, floor y 0, ceiling 5.5; z across, "left" = -Z looking from Daniel's door to Mia's).
#   hall      x 0 .. 16, z -2.2 .. 2.2 (Daniel's doorway in the wall x -0.2..0, Mia's in x 16..16.2; doorways 1.8 w x 3.0 h, z -0.9..0.9)
#   Daniel    x -11 .. -0.2, z -6 .. 6 (navy-and-white stripe paper, window in the end wall x -11)
#   Mia       x 16.2 .. 27, z -6 .. 6 (pink paper with small stars, window in the end wall x 27)
#   hall window in the -Z wall: centre x 7.2, opening 2.6 w x 2.9 h, sill 1.4 (x 5.9-8.5, y 1.4-4.3): white 6-over-6 sash, deep
#   stool, tied-back drapes (ending at y 0.9: nothing stands on the hall floor). Glass material 'Glass' (not a night glow).
#   NOTHING on the hall floor (story rule): photos, sconces (HallSconceA/B, material GlowSconce), closed side doors (bathroom R x 3.4,
#   parents R x 11.8, linen cupboard L x 13.4), a light switch, a smoke detector, the height chart beside Mia's door.
# Nodes (hide per shot in sets.js / acts): HallCeiling, HallWallL_0/1/2, HallWallR_0/1/2 (segments x 0-5.3 / 5.3-10.7 / 10.7-16;
#   HallWindow is inside HallWallL_1), HallFloor, HallRunner (day only), DanWallHall / DanWallFront (z +6) / DanWallBack (z -6) /
#   DanWallSide (x -11) / DanCeiling / DanFloor, the same Mia*. Every wall is two half-thickness layers, each face textured for its
#   own side (no black backfaces when a lens stands just outside a hidden wall).
# Empties: Spot_1..9 (x 1.0 + 1.8 k, z 0), Throw_Pillow/Pack/Shoe1/Shoe2 (1.2, 3.0, 4.8, 6.6), Land_Duck/Bunny/Frog/Bear (8.4,
#   10.2, 12.0, 13.0), MiaBedEdge (16.3), DanBedFoot (-0.3), MiaBedFoot (16.3), DoorHinge_Dan (0.0, 0, 0.9: hall side),
#   DoorHinge_Mia (16.0, 0, 0.9), FloorWater_Hall/_Dan/_Mia (room centres), MoonPatch (7.2, 0, -0.4), Pendant (8, 5.5, 0),
#   HallWindowCentre (7.2, 2.85, -2.2), DanWindow / MiaWindow centres, SconceA/SconceB light spots.
# Run: python3 src/models/gd_upstairs.py  ->  assets/gd_upstairs.glb
from gdkit import *

H = 5.5; HZ = 2.2; WT = 0.2; DW = 1.8; DH = 3.0; WAIN = 1.2

# ------------------------------------------------------------------ textures
def hall_paper_arr(S=512):
    img = Image.new('RGB', (S, S), (176, 190, 204)); d = ImageDraw.Draw(img)
    for k in range(0, S, 64): d.rectangle((k + 28, 0, k + 36, S), fill=(166, 181, 196))           # soft ticking stripes
    for y in range(0, S, 64):
        for x in range(0, S, 64):
            cx, cy = x + (32 if (y // 64) % 2 else 0), y + 32
            d.polygon([(cx, cy - 11), (cx + 7, cy), (cx, cy + 11), (cx - 7, cy)], fill=(200, 210, 220))   # little diamonds
            d.ellipse((cx - 2, cy - 2, cx + 2, cy + 2), fill=(150, 166, 184))
            for s in (-1, 1): d.arc((cx + s * 12 - 6, cy - 6, cx + s * 12 + 6, cy + 6), 0, 360, fill=(190, 202, 214), width=2)
    a = np.asarray(img).astype(np.float32) / 255
    return np.clip(a * (0.95 + 0.07 * fbm(S, 401, (8, 16, 32)))[..., None], 0, 1)

def wainscot_arr(base=(0.93, 0.92, 0.88), S=256, seed=402):
    a = np.ones((S, S, 3)) * np.array(base); yy, xx = np.mgrid[0:S, 0:S] / S
    m = np.minimum(np.minimum(xx % 0.5, 0.5 - xx % 0.5), np.minimum(yy, 1 - yy))
    a[m < 0.06] *= 1.03
    a[np.abs(m - 0.06) < 0.007] *= 0.78; a[np.abs(m - 0.075) < 0.004] *= 1.06
    return np.clip(a * (0.96 + 0.05 * fbm(S, seed, (8, 16, 32)))[..., None], 0, 1)

def dan_paper_arr(S=512):
    a = stripes_arr((0.24, 0.32, 0.52), (0.84, 0.87, 0.92), 16, S, 403, 0.04)
    img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for y in range(16, S, 64):
        for x in range(32, S, 64):                                                     # tiny white stars on the navy stripes
            if ((x // 32) % 2) == 1: continue
            r = 3; d.polygon([(x + r * math.cos(a_ * PI / 5 - PI / 2) * (1 if a_ % 2 == 0 else 0.45), y + r * math.sin(a_ * PI / 5 - PI / 2) * (1 if a_ % 2 == 0 else 0.45)) for a_ in range(10)], fill=(232, 228, 196))
    return np.asarray(img).astype(np.float32) / 255

def mia_paper_arr(S=512):
    rng = np.random.default_rng(404)
    img = Image.new('RGB', (S, S), (242, 188, 204)); d = ImageDraw.Draw(img)
    for k in range(0, S, 128): d.rectangle((k + 60, 0, k + 68, S), fill=(236, 176, 194))
    for _ in range(46):
        x, y = rng.uniform(0, S, 2); r = rng.uniform(5, 9); c = [(255, 246, 210), (255, 255, 255), (252, 214, 120)][int(rng.integers(0, 3))]
        d.polygon([(x + r * math.cos(a_ * PI / 5 - PI / 2) * (1 if a_ % 2 == 0 else 0.45), y + r * math.sin(a_ * PI / 5 - PI / 2) * (1 if a_ % 2 == 0 else 0.45)) for a_ in range(10)], fill=c)
    a = np.asarray(img).astype(np.float32) / 255
    return np.clip(a * (0.96 + 0.05 * fbm(S, 405, (8, 16, 32)))[..., None], 0, 1)

def runner_arr():
    W, Hh = 1024, 128; img = Image.new('RGB', (W, Hh), (150, 38, 40)); d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, 14), fill=(236, 222, 190)); d.rectangle((0, Hh - 14, W, Hh), fill=(236, 222, 190))
    d.rectangle((0, 18, W, 22), fill=(40, 60, 90)); d.rectangle((0, Hh - 22, W, Hh - 18), fill=(40, 60, 90))
    for x in range(0, W, 64):
        cx, cy = x + 32, Hh // 2
        d.polygon([(cx, cy - 30), (cx + 24, cy), (cx, cy + 30), (cx - 24, cy)], fill=(236, 222, 190))
        d.polygon([(cx, cy - 18), (cx + 14, cy), (cx, cy + 18), (cx - 14, cy)], fill=(40, 60, 90))
        d.ellipse((cx - 5, cy - 5, cx + 5, cy + 5), fill=(230, 170, 60))
        for s in (-1, 1): d.ellipse((cx + s * 32 - 4, cy - 4, cx + s * 32 + 4, cy + 4), fill=(236, 222, 190))
    a = np.asarray(img).astype(np.float32) / 255
    return np.clip(a * fabric_arr((1, 1, 1), 406, 128, 60, 0.15)[np.arange(Hh) % 128][:, np.arange(W) % 128], 0, 1)

def photo_arr(kind):
    W, Hh = 320, 240; img = Image.new('RGB', (W, Hh)); d = ImageDraw.Draw(img)
    if kind == 'lake':
        for y in range(Hh): t = y / Hh; d.line([(0, y), (W, y)], fill=(int(150 + 80 * t), int(196 + 30 * t), 240) if t < 0.5 else (60, 130, 160))
        d.polygon([(0, 120), (90, 70), (170, 120)], fill=(90, 120, 90)); d.polygon([(130, 120), (230, 60), (320, 120)], fill=(70, 104, 80))
        for k, (x, c, h) in enumerate(((70, (230, 200, 60), 86), (120, (40, 90, 200), 70), (170, (230, 140, 170), 58), (220, (180, 120, 200), 90))):
            d.rectangle((x - 14, Hh - 18 - h, x + 14, Hh - 18 - h + 26), fill=(250, 214, 170))            # blocky heads
            d.rectangle((x - 18, Hh - 18 - h + 28, x + 18, Hh - 18), fill=c)
            d.rectangle((x - 8, Hh - 18 - h + 8, x - 4, Hh - 18 - h + 12), fill=(20, 20, 20)); d.rectangle((x + 4, Hh - 18 - h + 8, x + 8, Hh - 18 - h + 12), fill=(20, 20, 20))
        d.ellipse((260, 20, 300, 60), fill=(255, 240, 170))
    elif kind == 'kids':
        d.rectangle((0, 0, W, Hh), fill=(250, 226, 170)); d.rectangle((0, 170, W, Hh), fill=(120, 180, 90))
        for x, c, h in ((110, (40, 90, 200), 110), (200, (240, 210, 60), 86)):
            d.rectangle((x - 22, 170 - h, x + 22, 170 - h + 40), fill=(250, 214, 170)); d.rectangle((x - 28, 170 - h + 42, x + 28, 200), fill=c)
            d.rectangle((x - 10, 170 - h + 12, x - 4, 170 - h + 18), fill=(20, 20, 20)); d.rectangle((x + 4, 170 - h + 12, x + 10, 170 - h + 18), fill=(20, 20, 20))
            d.arc((x - 10, 170 - h + 16, x + 10, 170 - h + 32), 20, 160, fill=(20, 20, 20), width=3)
        d.ellipse((96, 70, 112, 86), outline=(20, 20, 20), width=3); d.ellipse((116, 70, 132, 86), outline=(20, 20, 20), width=3)   # his glasses
        d.ellipse((30, 30, 70, 70), fill=(255, 250, 220))
    else:   # a house drawing in a frame
        d.rectangle((0, 0, W, Hh), fill=(248, 246, 238)); d.rectangle((90, 110, 230, 200), outline=(200, 50, 50), width=6)
        d.polygon([(80, 112), (240, 112), (160, 50)], outline=(60, 60, 160), width=6)
        d.rectangle((145, 150, 175, 200), fill=(120, 80, 40)); d.ellipse((250, 20, 300, 70), fill=(250, 200, 40)); d.line([(0, 200), (W, 200)], fill=(60, 160, 60), width=8)
    a = np.asarray(img.filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32) / 255
    return np.clip(a * 0.92 + 0.04, 0, 1)

def height_chart_arr():
    W, Hh = 96, 640; img = Image.new('RGB', (W, Hh), (252, 246, 226)); d = ImageDraw.Draw(img)
    for k in range(0, Hh, 8): d.line([(0, k), (14 if k % 40 else 30, k)], fill=(90, 80, 70), width=2)
    for k, c in ((150, (240, 90, 140)), (220, (60, 110, 210)), (300, (240, 90, 140)), (360, (60, 110, 210))):
        d.line([(10, k), (W - 6, k)], fill=c, width=5)
    d.rectangle((40, 420, 80, 620), fill=(244, 200, 80)); d.ellipse((34, 380, 86, 430), fill=(244, 200, 80))        # a giraffe
    for y in (450, 500, 560): d.ellipse((50, y, 62, y + 12), fill=(170, 110, 50))
    return np.asarray(img).astype(np.float32) / 255

# ------------------------------------------------------------------ builders (three.js coords)
class Side:
    def __init__(self, paper, wain=None, s=1 / 1.6, ws=1 / 1.2, trim=True, rail=False):
        self.paper, self.wain, self.s, self.ws, self.trim, self.rail = paper, wain, s, ws, trim, rail

def wall(name, axis, c0, c1, a0, a1, holes, A, B, trim_m, top=H):
    """A wall running along `axis` ('x' or 'z') from a0 to a1, occupying the other horizontal axis from c0 to c1 (c0 < c1),
    with rectangular holes [(centre, width, y0, y1)]. A = the face at c0 (Side or None), B = the face at c1. Each half of the
    thickness carries its own side's materials. Casings round every hole on both textured faces."""
    P = []; cm = (c0 + c1) / 2
    xs = [a0]
    for (c, w, y0, y1) in sorted(holes): xs += [c - w / 2, c + w / 2]
    xs.append(a1); hs = sorted(holes)
    def piece(nm, u0, u1, v0, v1, y0, y1, m, s):
        if u1 - u0 < 1e-3 or y1 - y0 < 1e-3: return
        if axis == 'x': P.append(bx3(nm, (u0, u1), (y0, y1), (v0, v1), m, s))
        else: P.append(bx3(nm, (v0, v1), (y0, y1), (u0, u1), m, s))
    def strip(u0, u1, y0, y1):
        for (v0, v1, sd) in ((c0, cm, A), (cm, c1, B)):
            if sd is None: sd = Side(trim_m, None, 1 / 1.6, trim=False)
            if sd.wain is not None and y0 < WAIN:
                piece(name, u0, u1, v0, v1, y0, min(y1, WAIN), sd.wain, sd.ws); piece(name, u0, u1, v0, v1, max(y0, WAIN), y1, sd.paper, sd.s)
            else: piece(name, u0, u1, v0, v1, y0, y1, sd.paper, sd.s)
    k = 0
    for i in range(len(xs) - 1):
        u0, u1 = xs[i], xs[i + 1]
        if i % 2 == 0: strip(u0, u1, 0, top)
        else:
            c, w, y0, y1 = hs[k]; k += 1; strip(u0, u1, 0, y0); strip(u0, u1, y1, top)
    # trim on each textured face: baseboard 0.25 (cut at floor-level holes), chair rail (hall), crown moulding (full length)
    for (sd, v, sg) in ((A, c0, -1), (B, c1, 1)):
        if sd is None or not sd.trim: continue
        def run(nm, u0, u1, y0, y1, dep, bev=0.012):
            if u1 - u0 < 1e-3: return
            if axis == 'x': P.append(bx3(nm, (u0, u1), (y0, y1), (v + sg * dep, v) if sg < 0 else (v, v + dep), trim_m, None, bev, 1))
            else: P.append(bx3(nm, (v + sg * dep, v) if sg < 0 else (v, v + dep), (y0, y1), (u0, u1), trim_m, None, bev, 1))
        segs = [(a0, a1)]
        for (c, w, y0, y1) in hs:
            if y0 < 0.3:
                nxt = []
                for (s0, s1) in segs:
                    if c - w / 2 - 0.12 > s0: nxt.append((s0, min(s1, c - w / 2 - 0.12)))
                    if c + w / 2 + 0.12 < s1: nxt.append((max(s0, c + w / 2 + 0.12), s1))
                segs = nxt
        for (s0, s1) in segs:
            run(name + 'Base', s0, s1, 0, 0.25, 0.045); run(name + 'BaseCap', s0, s1, 0.23, 0.27, 0.06, 0.01)
            if sd.rail: run(name + 'Rail', s0, s1, WAIN - 0.04, WAIN + 0.05, 0.07)
        run(name + 'Crown', a0, a1, top - 0.22, top, 0.12, 0.03); run(name + 'CrownLip', a0, a1, top - 0.3, top - 0.22, 0.05, 0.01)
        # casings
        for (c, w, y0, y1) in hs:
            cw_ = 0.13; d = 0.035
            if y0 < 0.3:   # door: two jambs + head, plinth blocks
                run(name + 'Casing', c - w / 2 - cw_, c - w / 2, 0, y1 + cw_, d); run(name + 'Casing', c + w / 2, c + w / 2 + cw_, 0, y1 + cw_, d)
                run(name + 'Casing', c - w / 2 - cw_, c + w / 2 + cw_, y1, y1 + cw_ + 0.04, d + 0.01)
                run(name + 'Plinth', c - w / 2 - cw_ - 0.01, c - w / 2 + 0.005, 0, 0.3, d + 0.02); run(name + 'Plinth', c + w / 2 - 0.005, c + w / 2 + cw_ + 0.01, 0, 0.3, d + 0.02)
            else:
                run(name + 'Casing', c - w / 2 - cw_, c - w / 2, y0 - 0.1, y1 + cw_, d); run(name + 'Casing', c + w / 2, c + w / 2 + cw_, y0 - 0.1, y1 + cw_, d)
                run(name + 'Casing', c - w / 2 - cw_, c + w / 2 + cw_, y1, y1 + cw_ + 0.04, d + 0.01)
    # reveals (the inside of the opening: painted trim, so no wallpaper shows in the thickness)
    for (c, w, y0, y1) in hs:
        if axis == 'x':
            P.append(bx3(name + 'Reveal', (c - w / 2 - 0.005, c - w / 2 + 0.02), (y0, y1), (c0, c1), trim_m))
            P.append(bx3(name + 'Reveal', (c + w / 2 - 0.02, c + w / 2 + 0.005), (y0, y1), (c0, c1), trim_m))
            P.append(bx3(name + 'Reveal', (c - w / 2, c + w / 2), (y1 - 0.02, y1 + 0.005), (c0, c1), trim_m))
        else:
            P.append(bx3(name + 'Reveal', (c0, c1), (y0, y1), (c - w / 2 - 0.005, c - w / 2 + 0.02), trim_m))
            P.append(bx3(name + 'Reveal', (c0, c1), (y0, y1), (c + w / 2 - 0.02, c + w / 2 + 0.005), trim_m))
            P.append(bx3(name + 'Reveal', (c0, c1), (y1 - 0.02, y1 + 0.005), (c - w / 2, c + w / 2), trim_m))
    return P

def sash_window(name, w, h, sill_y, M, depth=WT, drapes=None):
    """A white 6-over-6 sash window for an opening w x h with its bottom at sill_y, built in a local frame where the wall plane
    is z = 0 .. -depth (outside at -z) and the room is +z. Returns joined meshes (frame, sashes, glass, stool, apron, drapes)."""
    tr, gl = M['trim'], M['glass']; P = []
    y0, y1 = sill_y, sill_y + h
    # stool (deep sill) inside + apron under it, outer sill
    P.append(bx3(name + 'Stool', (-w / 2 - 0.22, w / 2 + 0.22), (y0 - 0.04, y0 + 0.05), (-depth, 0.24), tr, None, 0.02, 2))
    P.append(bx3(name + 'Apron', (-w / 2 - 0.1, w / 2 + 0.1), (y0 - 0.32, y0 - 0.04), (0.0, 0.05), tr, None, 0.012, 1))
    P.append(bx3(name + 'OutSill', (-w / 2 - 0.08, w / 2 + 0.08), (y0 - 0.08, y0), (-depth - 0.12, -depth + 0.02), tr, None, 0.01, 1))
    # box frame (jambs and head inside the opening)
    P.append(bx3(name + 'Jamb', (-w / 2, -w / 2 + 0.09), (y0, y1), (-depth + 0.02, -0.02), tr))
    P.append(bx3(name + 'Jamb', (w / 2 - 0.09, w / 2), (y0, y1), (-depth + 0.02, -0.02), tr))
    P.append(bx3(name + 'Head', (-w / 2, w / 2), (y1 - 0.09, y1), (-depth + 0.02, -0.02), tr))
    # two sashes (upper one slightly further out), 3 x 2 panes each, muntins
    iw = w - 0.18; ih = (h - 0.09) / 2
    for k, (sy0, zc) in enumerate(((y0, -0.07), (y0 + ih, -0.13))):
        sy1 = sy0 + ih + (0.03 if k == 0 else 0)
        z0, z1 = zc - 0.03, zc + 0.03
        P += [bx3(name + 'Stile', (-iw / 2, -iw / 2 + 0.07), (sy0, sy1), (z0, z1), tr, None, 0.008, 1), bx3(name + 'Stile', (iw / 2 - 0.07, iw / 2), (sy0, sy1), (z0, z1), tr, None, 0.008, 1),
              bx3(name + 'SashRail', (-iw / 2, iw / 2), (sy0, sy0 + 0.08), (z0, z1), tr, None, 0.008, 1), bx3(name + 'SashRail', (-iw / 2, iw / 2), (sy1 - 0.06, sy1), (z0, z1), tr, None, 0.008, 1)]
        for j in (1, 2): P.append(bx3(name + 'Muntin', (-iw / 2 + j * iw / 3 - 0.02, -iw / 2 + j * iw / 3 + 0.02), (sy0, sy1), (z0 + 0.01, z1 - 0.01), tr))
        P.append(bx3(name + 'Muntin', (-iw / 2, iw / 2), ((sy0 + sy1) / 2 - 0.02, (sy0 + sy1) / 2 + 0.02), (z0 + 0.01, z1 - 0.01), tr))
        P.append(bx3(name + 'Pane', (-iw / 2 + 0.05, iw / 2 - 0.05), (sy0 + 0.06, sy1 - 0.05), (zc - 0.004, zc + 0.004), gl))
    P.append(bx3(name + 'Lock', (-0.08, 0.08), (y0 + ih + 0.02, y0 + ih + 0.06), (-0.04, 0.0), M['brass'], None, 0.01, 1))
    if drapes is not None:   # tied-back drapes hanging from a rod above the casing; they end at y 0.9 (never on the floor)
        rod_y = y1 + 0.42
        P.append(rod(name + 'CurtainRod', (-w / 2 - 0.75, -0.18 * 0 , 0), (w / 2 + 0.75, 0, 0), 0.03, M['brass'], 10))
        P[-1].location = (0, -0.22, rod_y)
        for s in (-1, 1):
            P.append(ico(name + 'Finial', 0.06, (s * (w / 2 + 0.78), -0.22, rod_y), M['brass'], sub=2))
            P.append(rod(name + 'Bracket', (s * (w / 2 + 0.55), 0.0, rod_y), (s * (w / 2 + 0.55), -0.24, rod_y), 0.015, M['brass'], 6))
            # a drape: a gathered cloth surface from the rod (x from the opening edge out to the rod end), pinched at the tie height
            xo, xi = s * (w / 2 + 0.7), s * (w / 2 - 0.05)
            tie = y0 + 0.4
            def f(u, v, xo=xo, xi=xi, tie=tie, s=s):
                y = rod_y - v * (rod_y - 0.9)
                # width profile: full at the top, pinched at the tie, flaring out below
                if y > tie: k = (y - tie) / (rod_y - tie); wdt = 0.16 + (abs(xi - xo) - 0.16) * k ** 1.3
                else: k = (tie - y) / (tie - 0.9); wdt = 0.16 + 0.22 * k ** 0.8
                x = xo - s * (u * wdt)
                z = 0.22 + 0.05 * math.sin(u * PI * 7) * (0.6 + 0.4 * (1 - k if y > tie else 1)) + 0.02 * u
                return (x, -z, y)
            dr = grid(name + 'Drape', 14, 18, f, drapes, uv_fn=lambda u, v: (u * 2, v * 3))
            md = dr.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.03
            bpy.context.view_layer.objects.active = dr; dr.select_set(True); bpy.ops.object.modifier_apply(modifier='so')
            P.append(dr)
            P.append(torus(name + 'Tie', 0.11, 0.025, (xo - s * 0.08, -0.23, tie), drapes, (PI / 2, 0, 0), 16, 6))
    return P

def place_group(objs, name, x, y, z, ry=0.0):
    """Join objs (built at the three.js origin frame) into one mesh and put it at three (x, y, z) turned ry about three Y."""
    o = joinp(name, objs); o.rotation_euler = (0, 0, ry); o.location = (x, -z, y)
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def closed_door(name, w, h, M, face, x, z):
    """A closed panel door (painted, six raised panels, brass knob) standing just proud of a wall face, built at the origin
    facing +z then turned: face '+z' / '-z'."""
    P = [bx3(name + 'Leaf', (-w / 2, w / 2), (0.0, h), (0.0, 0.05), M['door'], None, 0.012, 1)]
    for r, (py0, py1) in enumerate(((0.25, 1.05), (1.2, 1.85), (2.0, h - 0.2))):
        for c in (-1, 1):
            px0, px1 = (-w / 2 + 0.16, -0.06) if c < 0 else (0.06, w / 2 - 0.16)
            P.append(bx3(name + 'Panel', (px0, px1), (py0, py1), (0.05, 0.075), M['door'], None, 0.02, 2))
    P.append(ico(name + 'Knob', 0.055, (w / 2 - 0.16, -0.12, 1.15), M['brass'], sub=2))
    P.append(cyl(name + 'Rose', 0.05, 0.02, (w / 2 - 0.16, -0.06, 1.15), M['brass'], 16, (PI / 2, 0, 0)))
    o = joinp(name, P)
    o.rotation_euler = (0, 0, 0 if face == '+z' else PI); o.location = (x, -z, 0)
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def frame_photo(name, w, h, kind, M, x, y, z, face):
    m = tmat('Photo_' + kind, lambda: photo_arr(kind), key='gd_photo_' + kind, rough=0.35)
    P = [bx3(name + 'Frame', (-w / 2, w / 2), (-h / 2, h / 2), (0.0, 0.05), M['frameWood'], None, 0.015, 2),
         bx3(name + 'Mat', (-w / 2 + 0.07, w / 2 - 0.07), (-h / 2 + 0.07, h / 2 - 0.07), (0.05, 0.055), M['matboard'])]
    pc = panel3(name + 'Pic', w - 0.26, h - 0.26, m, 0, 0, 0.058, '+z'); P.append(pc)
    o = joinp(name, P); o.rotation_euler = (0, 0, {'+z': 0, '-z': PI, '+x': PI / 2, '-x': -PI / 2}[face]); o.location = (x, -z, y)
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def sconce(name, M, x, y, z, face):
    P = [cyl(name + 'Plate', 0.11, 0.03, (0, 0.0, 0), M['brass'], 20, (PI / 2, 0, 0)),
         rod(name + 'Arm', (0, -0.01, 0), (0, -0.2, 0.12), 0.018, M['brass'], 8),
         lth(name + 'Cup', [(0.03, 0.08), (0.06, 0.12), (0.05, 0.14)], M['brass'], 16, (0, -0.2, 0.06)),
         lth(name + 'Shade', [(0.07, 0.12), (0.1, 0.2), (0.13, 0.36), (0.12, 0.37)], M['sconceGlow'], 24, (0, -0.2, 0.06))]
    o = joinp(name + 'Mesh', P)
    o.rotation_euler = (0, 0, {'+z': 0, '-z': PI}[face]); o.location = (x, -z, y)
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

def build():
    reset(); seed(400)
    M = {}
    M['hallPaper'] = tmat('HallPaper', hall_paper_arr, key='gd_hall_paper', rough=0.85)
    M['wain'] = tmat('HallWainscot', wainscot_arr, key='gd_hall_wain', rough=0.45)
    M['trim'] = tmat('TrimPaint', lambda: paint_arr((0.95, 0.94, 0.9), 407, 256, 0.05, 0.04), key='gd_trim', rough=0.4)
    M['danPaper'] = tmat('DanPaper', dan_paper_arr, key='gd_dan_paper', rough=0.85)
    M['miaPaper'] = tmat('MiaPaper', mia_paper_arr, key='gd_mia_paper', rough=0.85)
    M['outer'] = tmat('OuterPlaster', lambda: plaster_arr((0.86, 0.84, 0.8), 408), key='gd_outer', rough=0.9)
    M['ceil'] = tmat('CeilingPlaster', lambda: plaster_arr((0.95, 0.94, 0.91), 409), key='gd_ceil', rough=0.95)
    M['floor'] = tmat('HallFloor', lambda: wood_arr((0.66, 0.45, 0.27), 410, 512, 1.0), key='gd_oak', rough=0.55)
    M['danFloor'] = tmat('DanFloor', lambda: wood_arr((0.6, 0.41, 0.25), 411, 512, 1.0), key='gd_oak_dan', rough=0.6)
    M['miaFloor'] = tmat('MiaFloor', lambda: wood_arr((0.7, 0.5, 0.32), 412, 512, 1.0), key='gd_oak_mia', rough=0.6)
    M['runner'] = tmat('HallRunnerRug', runner_arr, key='gd_runner', rough=0.95)
    M['glass'] = glass('Glass', (0.78, 0.86, 0.92), 0.12)
    M['brass'] = metal('Brass', (0.86, 0.66, 0.3), 0.3, 0.85)
    M['door'] = tmat('HallDoorPaint', lambda: paint_arr((0.93, 0.91, 0.86), 413, 256, 0.05, 0.05), key='gd_doorpaint', rough=0.4)
    M['frameWood'] = woodm('FrameWood', (0.36, 0.22, 0.13), 414, rough=0.45)
    M['matboard'] = pmat('MatBoard', (0.95, 0.94, 0.9), 0.8)
    M['sconceGlow'] = glow('GlowSconce', (1.0, 0.86, 0.62), 1.2)
    M['drapeHall'] = tmat('HallDrape', lambda: fabric_arr((0.56, 0.62, 0.7), 415, 256, 90, 0.12, 0.6), key='gd_drape_hall', rough=0.9)
    M['drapeDan'] = tmat('DanDrape', lambda: fabric_arr((0.14, 0.2, 0.36), 416, 256, 90, 0.12, 0.6), key='gd_drape_dan', rough=0.9)
    M['drapeMia'] = tmat('MiaDrape', lambda: fabric_arr((0.92, 0.6, 0.72), 417, 256, 90, 0.12, 0.6), key='gd_drape_mia', rough=0.9)
    M['switch'] = pmat('SwitchPlastic', (0.96, 0.95, 0.92), 0.35)
    M['chart'] = tmat('HeightChart', height_chart_arr, key='gd_height_chart', rough=0.8)
    hall = Side(M['hallPaper'], M['wain'], 1 / 1.6, 1 / 1.2, True, True)
    dan = Side(M['danPaper'], None, 1 / 1.4); mia = Side(M['miaPaper'], None, 1 / 1.6)
    out = Side(M['outer'], None, 1 / 2.0, trim=False)
    tr = M['trim']; FS = 1 / 2.8   # floor planks: 8 boards (0.35 u) per texture tile, grain along X

    # ---------------- hall ----------------
    segs = [(0.0, 5.3), (5.3, 10.7), (10.7, 16.0)]
    for k, (a0, a1) in enumerate(segs):
        holes = [(7.2, 2.6, 1.4, 4.3)] if k == 1 else ([(13.4, 1.3, 0.0, 2.7)] if k == 2 else [])
        PL = wall('HallWallL', 'x', -HZ - WT, -HZ, a0, a1, holes, out, hall, tr)
        if k == 1:
            win = place_group(sash_window('HW', 2.6, 2.9, 1.4, M, WT, drapes=M['drapeHall']), 'HallWindowMesh', 7.2, 0, -HZ)
            PL_g = grp3('HallWindow', [win], 7.2, 2.85, -HZ)
            PL.append(PL_g)
        if k == 0:
            PL.append(frame_photo('PhotoLake', 1.2, 0.9, 'lake', M, 2.5, 2.45, -HZ, '+z'))
        if k == 2:
            PL.append(closed_door('LinenDoor', 1.3, 2.7, M, '+z', 13.4, -HZ))
            PL.append(frame_photo('PhotoKids', 0.9, 0.7, 'kids', M, 11.0, 2.4, -HZ, '+z'))
        meshes = [o for o in PL if o.type == 'MESH']; others = [o for o in PL if o.type != 'MESH']
        grp3(f'HallWallL_{k}', [joinp(f'HallWallL_{k}Mesh', meshes)] + others)
        holes = [(3.4, 1.5, 0.0, 2.8)] if k == 0 else ([(11.8, 1.5, 0.0, 2.8)] if k == 2 else [])
        PR = wall('HallWallR', 'x', HZ, HZ + WT, a0, a1, holes, hall, out, tr)
        if k == 0:
            PR.append(closed_door('BathDoor', 1.5, 2.8, M, '-z', 3.4, HZ))
            sw = bx3('Switch', (0.62, 0.78), (1.45, 1.7), (HZ - 0.02, HZ), M['switch'], None, 0.01, 1)
            PR += [sw, bx3('SwitchToggle', (0.68, 0.72), (1.54, 1.62), (HZ - 0.05, HZ - 0.02), M['switch'], None, 0.005, 1)]
        if k == 1:
            PR.append(frame_photo('PhotoDrawing', 1.0, 0.8, 'drawing', M, 7.6, 2.5, HZ, '-z'))
            PR.append(sconce('HallSconceA', M, 5.8, 3.0, HZ, '-z')); PR.append(sconce('HallSconceB', M, 9.4, 3.0, HZ, '-z'))
        if k == 2: PR.append(closed_door('ParentsDoor', 1.5, 2.8, M, '-z', 11.8, HZ))
        meshes = [o for o in PR if o.type == 'MESH']
        sc = [o for o in meshes if o.name.startswith('HallSconce')]
        g = grp3(f'HallWallR_{k}', [joinp(f'HallWallR_{k}Mesh', [o for o in meshes if o not in sc])])
        for o in sc: grp3(o.name.replace('Mesh', ''), [o], 0, 0, 0, g)
    # Daniel's and Mia's hall-end walls (the cross walls with the doorways): room side / hall side halves
    dhall = wall('DanWallHall', 'z', -0.2, -0.1, -6.0 - WT, 6.0 + WT, [(0.0, DW, 0.0, DH)], dan, out, tr)
    # the hall face of the cross wall is only inside the hall for |z| < 2.2: hall paper there, plaster beyond
    dhall += wall('DanWallHallH', 'z', -0.1, 0.0, -HZ, HZ, [(0.0, DW, 0.0, DH)], None, hall, tr)
    grp3('DanWallHall', [joinp('DanWallHallMesh', dhall)])
    mhall = wall('MiaWallHall', 'z', 16.1, 16.2, -6.0 - WT, 6.0 + WT, [(0.0, DW, 0.0, DH)], out, mia, tr)
    mhall += wall('MiaWallHallH', 'z', 16.0, 16.1, -HZ, HZ, [(0.0, DW, 0.0, DH)], hall, None, tr)
    mhall.append(panel3('HeightChartCard', 0.26, 1.5, M['chart'], 15.99, 2.05, -1.32, '-x'))
    grp3('MiaWallHall', [joinp('MiaWallHallMesh', mhall)])
    # hall floor (+0.2 into each threshold), runner rug, ceiling (+ smoke detector)
    hf = bx3('HallFloorSlab', (-0.2, 16.2), (-0.2, 0.0), (-HZ - WT, HZ + WT), M['floor'], FS)
    grp3('HallFloor', [hf])
    rug = bx3('HallRunnerMesh', (0.5, 15.5), (0.0, 0.018), (-0.8, 0.8), M['runner'], None, 0.006, 1)
    me = rug.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co; uvl.data[li].uv = ((co.x + 7.5) / 15.0 * 4.0, (co.y + 0.8) / 1.6)
    grp3('HallRunner', [rug])
    hc = [bx3('HallCeilingSlab', (-0.2, 16.2), (H, H + 0.2), (-HZ - WT, HZ + WT), M['ceil'], 1 / 3.0),
          cyl('SmokeDetector', 0.12, 0.05, (4.2, 0.0, H - 0.025), M['switch'], 24), cyl('SmokeLed', 0.012, 0.01, (4.25, 0.0, H - 0.055), pmat('LedRed', (0.9, 0.1, 0.1), 0.3), 8),
          cyl('PendantRose', 0.16, 0.04, (8.0, 0.0, H - 0.02), M['trim'], 24)]
    grp3('HallCeiling', [joinp('HallCeilingMesh', hc)])

    # ---------------- Daniel's room (x -11 .. -0.2) ----------------
    X0, X1 = -11.0, -0.2
    grp3('DanWallFront', [joinp('DanWallFrontMesh', wall('DanWallFront', 'x', 6.0, 6.0 + WT, X0 - WT, X1, [], dan, out, tr))])
    grp3('DanWallBack', [joinp('DanWallBackMesh', wall('DanWallBack', 'x', -6.0 - WT, -6.0, X0 - WT, X1, [], out, dan, tr))])
    ds = wall('DanWallSide', 'z', X0 - WT, X0, -6.0, 6.0, [(0.0, 2.4, 1.3, 3.5)], out, dan, tr)
    ds.append(place_group(sash_window('DW', 2.4, 2.2, 1.3, M, WT, drapes=M['drapeDan']), 'DanWindowMesh', X0, 0, 0, PI / 2))
    grp3('DanWallSide', [joinp('DanWallSideMesh', ds)])
    grp3('DanFloor', [bx3('DanFloorSlab', (X0 - WT, X1), (-0.2, 0.0), (-6.0 - WT, 6.0 + WT), M['danFloor'], FS)])
    grp3('DanCeiling', [joinp('DanCeilingMesh', [bx3('DanCeilingSlab', (X0 - WT, X1), (H, H + 0.2), (-6.0 - WT, 6.0 + WT), M['ceil'], 1 / 3.0),
                                                 cyl('DanRose', 0.16, 0.04, (-5.5, 0.0, H - 0.02), M['trim'], 24)])])

    # ---------------- Mia's room (x 16.2 .. 27) ----------------
    X0, X1 = 16.2, 27.0
    grp3('MiaWallFront', [joinp('MiaWallFrontMesh', wall('MiaWallFront', 'x', 6.0, 6.0 + WT, X0, X1 + WT, [], mia, out, tr))])
    grp3('MiaWallBack', [joinp('MiaWallBackMesh', wall('MiaWallBack', 'x', -6.0 - WT, -6.0, X0, X1 + WT, [], out, mia, tr))])
    ms = wall('MiaWallSide', 'z', X1, X1 + WT, -6.0, 6.0, [(0.0, 2.4, 1.3, 3.5)], mia, out, tr)
    ms.append(place_group(sash_window('MW', 2.4, 2.2, 1.3, M, WT, drapes=M['drapeMia']), 'MiaWindowMesh', X1, 0, 0, -PI / 2))
    grp3('MiaWallSide', [joinp('MiaWallSideMesh', ms)])
    grp3('MiaFloor', [bx3('MiaFloorSlab', (X0, X1 + WT), (-0.2, 0.0), (-6.0 - WT, 6.0 + WT), M['miaFloor'], FS)])
    grp3('MiaCeiling', [joinp('MiaCeilingMesh', [bx3('MiaCeilingSlab', (X0, X1 + WT), (H, H + 0.2), (-6.0 - WT, 6.0 + WT), M['ceil'], 1 / 3.0),
                                                 cyl('MiaRose', 0.16, 0.04, (21.5, 0.0, H - 0.02), M['trim'], 24)])])

    # ---------------- empties ----------------
    for k in range(9): emp3(f'Spot_{k + 1}', 1.0 + 1.8 * k, 0, 0)
    for n, x in (('Throw_Pillow', 1.2), ('Throw_Pack', 3.0), ('Throw_Shoe1', 4.8), ('Throw_Shoe2', 6.6),
                 ('Land_Duck', 8.4), ('Land_Bunny', 10.2), ('Land_Frog', 12.0), ('Land_Bear', 13.0), ('MiaBedEdge', 16.3),
                 ('DanBedFoot', -0.3), ('MiaBedFoot', 16.3)): emp3(n, x, 0, 0)
    emp3('DoorHinge_Dan', 0.0, 0, 0.9); emp3('DoorHinge_Mia', 16.0, 0, 0.9)
    emp3('FloorWater_Hall', 8.0, 0, 0); emp3('FloorWater_Dan', -5.6, 0, 0); emp3('FloorWater_Mia', 21.6, 0, 0)
    emp3('MoonPatch', 7.2, 0, -0.4); emp3('Pendant', 8.0, H, 0); emp3('HallWindowCentre', 7.2, 2.85, -HZ)
    emp3('DanWindow', -11.0, 2.4, 0); emp3('MiaWindow', 27.0, 2.4, 0)
    emp3('SconceA', 5.8, 3.2, HZ - 0.3); emp3('SconceB', 9.4, 3.2, HZ - 0.3)
    finish('gd_upstairs')

if __name__ == '__main__':
    build()
