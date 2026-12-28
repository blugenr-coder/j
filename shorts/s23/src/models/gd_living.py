# s8 "Mia's Guards": the living room set + its furniture (docs/ASSETS.md 5.7, shotlist 0.1). THREE.JS local coords of FRAMES.LIV.
#   gd_living_room  shell x -8..8, z -6.5..6.5, ceiling 5.5. Cream-and-sage striped paper over a white wainscot, oak floor.
#                   WallFront (z +6.5, removable): two real sash windows at x -4.2 / +4.2 (sill 1.0, top 3.4, 'Glass'), and on its
#                   OUTSIDE face white clapboard siding, green shutters, flower boxes, a brick plinth; FrontYard = a strip of lawn
#                   and a path outside (z 6.7 .. 16) so line 1's window push-in has ground under the sill.
#                   Stairs along the left wall (x -8 .. -6.4), bottom step at z +2, rising to the back through a stairwell in the
#                   ceiling; every tread is its own node StairTread_1..15, material 'StairTread' (the story turns them black).
#                   Banister on the open side. Front door (closed) in the right wall x +8 at z +3.6.
#                   Nodes: WallFront, WallBack, WallLeft, WallRight, Floor, Ceiling, Stairs, Banister, FrontYard, StairTread_k.
#                   Empties: FloorWater_LIV (0,0,0), WindowL / WindowR (centres), DoorFront, StairFoot (-7.2, 0, 2.4), StairTop.
#   gd_couch        4.6 w x 1.9 h x 1.8 d, seat top 0.85, 'CouchFabric' (mustard corduroy), 3 tufted cushions, 2 throw pillows,
#                   a knitted throw over the left arm, wooden feet. Front three +Z. Empties SitL / SitR (seat top), FeetL / FeetR.
#   gd_coffee_table 2.2 x 0.75 x 1.2 oak, a lower shelf, a magazine and a mug on top. Empty Top.
#   gd_tv_stand     2.6 wide low cabinet with an old-style flat TV, screen 'GlowScreen' (off: near black). Front three +Z.
# Run: python3 src/models/gd_living.py [room couch table tv]
from gdkit import *
import gd_upstairs as U
from gd_upstairs import Side, wall, sash_window, place_group, frame_photo, wainscot_arr

H = 5.5; WT = 0.2; X0, X1, Z0, Z1 = -8.0, 8.0, -6.5, 6.5

def done(name): guard_name(name); finish(name)

def liv_paper_arr(S=512):
    a = np.ones((S, S, 3)) * np.array([0.93, 0.9, 0.8]); yy, xx = np.mgrid[0:S, 0:S] / S
    band = (xx * 4) % 1.0
    a[(band > 0.08) & (band < 0.3)] = np.array([0.72, 0.8, 0.66])
    a[(np.abs(band - 0.05) < 0.008) | (np.abs(band - 0.33) < 0.008)] = np.array([0.6, 0.7, 0.56])
    return np.clip(a * (0.95 + 0.07 * fbm(S, 501, (8, 16, 32)))[..., None], 0, 1)

def clapboard_arr(S=256):
    yy, xx = np.mgrid[0:S, 0:S] / S
    t = (yy * 8) % 1.0
    shade = 0.78 + 0.22 * np.clip(t / 0.85, 0, 1)                    # each board: a shadow under the lap, lighter down the face
    shade[t > 0.94] = 0.62
    a = np.array([0.95, 0.95, 0.93])[None, None] * shade[..., None]
    return np.clip(a * (0.96 + 0.06 * fbm(S, 502, (8, 16, 64)))[..., None], 0, 1)

def brick_arr(S=256):
    a = np.ones((S, S, 3)) * np.array([0.62, 0.3, 0.22]); yy, xx = np.mgrid[0:S, 0:S]
    rng = np.random.default_rng(503); row = yy // 32
    off = (row % 2) * 32; col = (xx + off) // 64
    v = rng.uniform(0.85, 1.12, (8, 6))[row % 8, col % 6]
    a *= v[..., None]
    mort = ((yy % 32) < 3) | (((xx + off) % 64) < 3); a[mort] = np.array([0.78, 0.75, 0.7])
    return np.clip(a, 0, 1)

def lawn_arr(S=256):
    g = fbm(S, 504, (8, 16, 32, 64)); a = np.array([0.3, 0.52, 0.2])[None, None] * (0.75 + 0.45 * g)[..., None]
    return np.clip(a, 0, 1)

def build_room():
    reset(); seed(500)
    M = {}
    M['paper'] = tmat('LivPaper', liv_paper_arr, key='gd_liv_paper', rough=0.85)
    M['wain'] = tmat('LivWainscot', lambda: wainscot_arr((0.94, 0.93, 0.88), 256, 505), key='gd_liv_wain', rough=0.45)
    M['trim'] = tmat('TrimPaint', lambda: paint_arr((0.95, 0.94, 0.9), 407, 256, 0.05, 0.04), key='gd_trim', rough=0.4)
    M['outer'] = tmat('OuterPlaster', lambda: plaster_arr((0.86, 0.84, 0.8), 408), key='gd_outer', rough=0.9)
    M['siding'] = tmat('Siding', clapboard_arr, key='gd_siding', rough=0.7)
    M['brick'] = tmat('Brick', brick_arr, key='gd_brick', rough=0.9)
    M['ceil'] = tmat('CeilingPlaster', lambda: plaster_arr((0.95, 0.94, 0.91), 409), key='gd_ceil', rough=0.95)
    M['floor'] = tmat('LivFloor', lambda: wood_arr((0.64, 0.44, 0.26), 506, 512, 1.0), key='gd_oak_liv', rough=0.55)
    M['tread'] = tmat('StairTread', lambda: wood_arr((0.5, 0.32, 0.18), 507, 256, 1.0), key='gd_tread', rough=0.5)
    M['glass'] = glass('Glass', (0.78, 0.86, 0.92), 0.12)
    M['brass'] = metal('Brass', (0.86, 0.66, 0.3), 0.3, 0.85)
    M['door'] = tmat('FrontDoorPaint', lambda: paint_arr((0.55, 0.12, 0.12), 508, 256, 0.05, 0.05), key='gd_frontdoor', rough=0.35)
    M['shutter'] = tmat('ShutterPaint', lambda: paint_arr((0.2, 0.36, 0.3), 509, 256, 0.05, 0.05), key='gd_shutter', rough=0.45)
    M['frameWood'] = woodm('FrameWood', (0.36, 0.22, 0.13), 414, rough=0.45)
    M['matboard'] = pmat('MatBoard', (0.95, 0.94, 0.9), 0.8)
    M['drape'] = tmat('LivDrape', lambda: fabric_arr((0.62, 0.7, 0.56), 510, 256, 90, 0.12, 0.6), key='gd_drape_liv', rough=0.9)
    M['lawn'] = tmat('Lawn', lawn_arr, key='gd_lawn', rough=0.95)
    M['path'] = tmat('PathStone', lambda: plaster_arr((0.66, 0.64, 0.6), 511), key='gd_path', rough=0.9)
    M['soil'] = pmat('Soil', (0.22, 0.14, 0.09), 0.95)
    M['wood'] = woodm('BanisterWood', (0.42, 0.25, 0.13), 512, rough=0.4)
    liv = Side(M['paper'], M['wain'], 1 / 1.6, 1 / 1.2, True, True)
    out = Side(M['outer'], None, 1 / 2.0, trim=False)
    sid = Side(M['siding'], None, 1 / 2.0, trim=False)
    tr = M['trim']; FS = 1 / 2.8

    # ---- front wall (z 6.5 .. 6.7): inside paper, outside siding; two windows; shutters, flower boxes, brick plinth
    WW, WH, SILL = 2.4, 2.4, 1.0
    holes = [(-4.2, WW, SILL, SILL + WH), (4.2, WW, SILL, SILL + WH)]
    P = wall('WallFront', 'x', Z1, Z1 + WT, X0 - WT, X1 + WT, holes, liv, sid, tr)
    for x in (-4.2, 4.2):
        P += [place_group(sash_window('FW', WW, WH, SILL, M, WT, drapes=M['drape']), 'FrontWindowMesh', x, 0, Z1, PI)]
        for s in (-1, 1):   # louvred shutters on the outside
            sx = x + s * (WW / 2 + 0.25)
            P.append(bx3('Shutter', (sx - 0.3, sx + 0.3), (SILL - 0.05, SILL + WH + 0.05), (Z1 + WT, Z1 + WT + 0.05), M['shutter'], None, 0.01, 1))
            for k in range(14):
                y = SILL + 0.1 + k * (WH - 0.1) / 14
                P.append(bx3('Louvre', (sx - 0.24, sx + 0.24), (y, y + 0.06), (Z1 + WT + 0.05, Z1 + WT + 0.075), M['shutter'], None, 0.006, 1))
        P.append(bx3('FlowerBox', (x - WW / 2 - 0.05, x + WW / 2 + 0.05), (SILL - 0.55, SILL - 0.12), (Z1 + WT, Z1 + WT + 0.4), M['shutter'], 1 / 1.0, 0.02, 2))
        P.append(bx3('FlowerSoil', (x - WW / 2, x + WW / 2), (SILL - 0.16, SILL - 0.12), (Z1 + WT + 0.04, Z1 + WT + 0.36), M['soil']))
        rng = np.random.default_rng(int(x * 10) + 600)
        for k in range(11):
            fx = x - WW / 2 + 0.12 + k * (WW - 0.24) / 10; fz = Z1 + WT + 0.2 + rng.uniform(-0.08, 0.08)
            c = [(0.95, 0.3, 0.35), (1.0, 0.82, 0.25), (0.95, 0.55, 0.8), (1.0, 1.0, 0.95)][k % 4]
            P.append(blob('Leaf', 1.0, (fx, -fz, SILL - 0.05), pmat('FlowerLeaf', (0.22, 0.45, 0.2), 0.8), (0.12, 0.1, 0.09), 8, 5))
            P.append(blob('Bloom', 1.0, (fx + 0.03, -fz + 0.03, SILL + 0.05 + rng.uniform(0, 0.06)), pmat('Bloom%d' % (k % 4), c, 0.7), (0.06, 0.06, 0.05), 8, 5))
    P.append(bx3('Plinth', (X0 - WT - 0.03, X1 + WT + 0.03), (-0.05, 0.55), (Z1 + WT, Z1 + WT + 0.06), M['brick'], 1 / 1.0))
    P.append(bx3('SidingCorner', (X0 - WT - 0.03, X0 - WT + 0.15), (0.55, H + 0.2), (Z1 + WT, Z1 + WT + 0.06), tr))
    P.append(bx3('SidingCorner', (X1 + WT - 0.15, X1 + WT + 0.03), (0.55, H + 0.2), (Z1 + WT, Z1 + WT + 0.06), tr))
    P.append(bx3('Eave', (X0 - WT - 0.4, X1 + WT + 0.4), (H + 0.2, H + 0.45), (Z1 - 0.1, Z1 + WT + 0.5), tr, None, 0.02, 1))
    grp3('WallFront', [joinp('WallFrontMesh', P)])
    emp3('WindowL', -4.2, SILL + WH / 2, Z1); emp3('WindowR', 4.2, SILL + WH / 2, Z1)

    # ---- back wall (z -6.7 .. -6.5) with two family photos over the couch
    P = wall('WallBack', 'x', Z0 - WT, Z0, X0 - WT, X1 + WT, [], out, liv, tr)
    P.append(frame_photo('PhotoLake', 1.4, 1.0, 'lake', M, -1.2, 2.9, Z0, '+z'))
    P.append(frame_photo('PhotoKids', 1.0, 0.8, 'kids', M, 1.0, 2.8, Z0, '+z'))
    grp3('WallBack', [joinp('WallBackMesh', P)])
    # ---- left wall (x -8.2 .. -8) behind the stairs
    grp3('WallLeft', [joinp('WallLeftMesh', wall('WallLeft', 'z', X0 - WT, X0, Z0, Z1, [], out, liv, tr))])
    # ---- right wall (x 8 .. 8.2) with the front door at z 3.6
    DZ, DWd, DHt = 3.6, 1.6, 3.0
    P = wall('WallRight', 'z', X1, X1 + WT, Z0, Z1, [(DZ, DWd, 0.0, DHt)], liv, out, tr)
    D = [bx3('FrontDoorLeaf', (-DWd / 2, DWd / 2), (0.0, DHt), (0.0, 0.06), M['door'], None, 0.012, 1)]
    for (py0, py1) in ((0.25, 1.25), (1.4, 2.0)):
        for c in (-1, 1):
            px0, px1 = (-DWd / 2 + 0.16, -0.06) if c < 0 else (0.06, DWd / 2 - 0.16)
            D.append(bx3('FrontDoorPanel', (px0, px1), (py0, py1), (0.06, 0.085), M['door'], None, 0.02, 2))
    for c in range(3):   # a fan light row of three panes up top
        px = -DWd / 2 + 0.2 + c * (DWd - 0.4) / 2.0 - 0.0
        D.append(bx3('FrontDoorPane', (px - 0.18, px + 0.18), (2.2, 2.75), (0.02, 0.04), M['glass']))
    D.append(ico('FrontDoorKnob', 0.06, (DWd / 2 - 0.18, -0.13, 1.15), M['brass'], sub=2))
    D.append(bx3('Mail', (-0.25, 0.25), (1.6, 1.7), (0.085, 0.1), M['brass'], None, 0.005, 1))
    door = joinp('FrontDoorMesh', D); door.rotation_euler = (0, 0, -PI / 2); door.location = (X1 + 0.02, -DZ, 0)
    bpy.context.view_layer.objects.active = door
    for ob in bpy.context.selected_objects: ob.select_set(False)
    door.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # leaf: rotation -PI/2 about Blender Z turns the +z-facing leaf to face three -X (into the room); sitting x 8.02 .. 8.1
    P.append(door)
    grp3('WallRight', [joinp('WallRightMesh', P)])
    emp3('DoorFront', X1, 0, DZ)

    # ---- floor, ceiling with a stairwell (x -8..-6.4, z -6.5..-2.0)
    grp3('Floor', [bx3('FloorSlab', (X0 - WT, X1 + WT), (-0.2, 0.0), (Z0 - WT, Z1 + WT), M['floor'], FS)])
    SX0, SX1, SZ0, SZ1 = X0, X0 + 1.6, Z0, -2.0
    C = [bx3('CeilingMain', (SX1, X1 + WT), (H, H + 0.2), (Z0 - WT, Z1 + WT), M['ceil'], 1 / 3.0),
         bx3('CeilingStrip', (X0 - WT, SX1), (H, H + 0.2), (SZ1, Z1 + WT), M['ceil'], 1 / 3.0),
         bx3('WellLip', (SX0, SX1), (H - 0.25, H + 0.2), (SZ1, SZ1 + 0.06), tr),
         bx3('WellLip', (SX1, SX1 + 0.06), (H - 0.25, H + 0.2), (Z0, SZ1 + 0.06), tr),
         bx3('WellBox', (X0 - WT, SX1 + 0.06), (H + 0.2, H + 0.25), (Z0 - WT, SZ1 + 0.06), M['outer']),
         cyl('Rose', 0.18, 0.04, (0.0, 0.0, H - 0.02), tr, 24)]
    grp3('Ceiling', [joinp('CeilingMesh', C)])

    # ---- stairs: 15 risers of 0.3667 from z +2.0 back toward z -6.5 (run 0.56), 1.6 wide (x -8 .. -6.4)
    N = 15; RISE = H / N; RUN = 0.56; ZB = 2.0
    st = []
    for k in range(N):
        za = ZB - k * RUN; y1 = (k + 1) * RISE
        st.append(bx3('Riser', (SX0, SX1), (k * RISE, y1 - 0.04), (za - 0.03, za), tr))
        if k < N - 1: st.append(bx3('StairBody', (SX0, SX1), (0.0 if k < 9 else (k - 8) * RISE, y1 - 0.04), (za - RUN, za - 0.03), M['outer'] if k else tr))
    # stringer on the open side (a sloped board), painted
    sv = [(SX1, 0.0, ZB + 0.05), (SX1, 0.5, ZB + 0.05), (SX1, H + 0.3, ZB - N * RUN + 0.3), (SX1, H - 0.4, ZB - N * RUN + 0.3)]
    strg = []
    for dx in (0.0, 0.06):
        strg.append([(p[0] + dx, -p[2], p[1]) for p in sv])
    V = strg[0] + strg[1]; F = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
    st.append(mesh_from('Stringer', V, F, tr, None, False))
    grp3('Stairs', [joinp('StairsMesh', st)])
    for k in range(N - 1):
        za = ZB - k * RUN; y1 = (k + 1) * RISE
        t = bx3(f'StairTread_{k + 1}Mesh', (SX0, SX1 + 0.04), (y1 - 0.04, y1 + 0.02), (za - RUN, za + 0.04), M['tread'], 1 / 1.4, 0.012, 1)
        grp3(f'StairTread_{k + 1}', [t])
    t = bx3('StairTread_15Mesh', (SX0, SX1 + 0.04), (H - 0.04, H + 0.02), (ZB - (N - 1) * RUN - RUN, ZB - (N - 1) * RUN + 0.04), M['tread'], 1 / 1.4, 0.012, 1)
    grp3('StairTread_15', [t])
    # banister: newel at the foot, handrail parallel to the pitch, two balusters per tread
    B = [bx3('Newel', (SX1 - 0.07, SX1 + 0.13), (0.0, 1.45), (ZB - 0.1, ZB + 0.1), M['wood'], None, 0.02, 2),
         bx3('NewelCap', (SX1 - 0.1, SX1 + 0.16), (1.45, 1.55), (ZB - 0.13, ZB + 0.13), M['wood'], None, 0.02, 2)]
    pitch = RISE / RUN
    def rail_y(z): return 1.35 + (ZB - z) * pitch
    B.append(rod('Handrail', (SX1 + 0.03, -(ZB - 0.05), rail_y(ZB - 0.05)), (SX1 + 0.03, -(ZB - (N - 1) * RUN), rail_y(ZB - (N - 1) * RUN)), 0.045, M['wood'], 10))
    for k in range(N - 1):
        za = ZB - k * RUN; y1 = (k + 1) * RISE
        for f in (0.28, 0.72):
            z = za - RUN * f
            B.append(rod('Baluster', (SX1 + 0.03, -z, y1 + 0.02), (SX1 + 0.03, -z, rail_y(z) - 0.03), 0.018, tr, 8))
    grp3('Banister', [joinp('BanisterMesh', B)])
    emp3('StairFoot', (SX0 + SX1) / 2, 0, ZB + 0.4); emp3('StairTop', (SX0 + SX1) / 2, H, ZB - N * RUN)

    # ---- front yard outside: lawn, a stone path to the front step, the foundation strip
    Y = [bx3('LawnSlab', (-14.0, 14.0), (-0.12, -0.02), (Z1 + WT, 18.0), M['lawn'], 1 / 2.5),
         bx3('PathSlab', (2.0, 3.4), (-0.03, 0.0), (Z1 + WT + 0.06, 18.0), M['path'], 1 / 1.4),
         bx3('BedSoil', (X0 - WT, X1 + WT), (-0.06, 0.04), (Z1 + WT + 0.06, Z1 + WT + 0.9), M['soil'])]
    rng = np.random.default_rng(613)
    for k in range(16):   # little shrubs along the house, kept clear of the path
        x = X0 + 0.4 + k * (X1 - X0 - 0.8) / 15
        if 1.6 < x < 3.8: continue
        Y.append(blob('Shrub', 1.0, (x, -(Z1 + WT + 0.45), 0.25), pmat('Shrub', (0.18, 0.38, 0.16), 0.85), (0.35 + rng.uniform(0, 0.1), 0.3, 0.32), 10, 6))
    grp3('FrontYard', [joinp('FrontYardMesh', Y)])
    emp3('FloorWater_LIV', 0, 0, 0)
    done('gd_living_room')

# ------------------------------------------------------------------ furniture
def cord_arr(base, seed_, S=256):
    yy, xx = np.mgrid[0:S, 0:S]; wale = 0.82 + 0.18 * np.abs(np.sin(xx * PI / 6))
    return np.clip(np.array(base)[None, None] * wale[..., None] * (0.94 + 0.08 * fbm(S, seed_, (8, 16, 32)))[..., None], 0, 1)

def build_couch():
    reset(); seed(520)
    fab = tmat('CouchFabric', lambda: cord_arr((0.85, 0.62, 0.18), 521), key='gd_couch_cord', rough=0.9)
    pil = tmat('ThrowPillow', lambda: stripes_arr((0.2, 0.42, 0.45), (0.95, 0.93, 0.86), 6, 256, 522, 0.05), key='gd_couch_pillow', rough=0.85)
    knit = tmat('KnitThrow', lambda: np.clip(np.array([0.78, 0.3, 0.26])[None, None] * (0.8 + 0.2 * np.abs(np.sin(np.mgrid[0:128, 0:128][1] * PI / 4)))[..., None] * np.ones((128, 128, 3)), 0, 1), key='gd_knit', rough=0.95)
    wood = woodm('CouchLegs', (0.36, 0.22, 0.12), 523, rough=0.45)
    btn = pmat('CouchButton', (0.55, 0.38, 0.1), 0.6)
    W, D = 4.6, 1.8; AW = 0.38
    P = []
    # Blender coords: x across, -y front, z up
    base = box('Base', (W - 0.04, D - 0.1, 0.42), (0, 0.0, 0.14 + 0.21), fab, 0.06, 2); uvbox(base, 2.0); P.append(base)
    for s in (-1, 1):
        a = box('Arm', (AW, D, 1.2), (s * (W / 2 - AW / 2), 0, 0.14 + 0.6), fab, 0.12, 3); soft(a, 1); uvbox(a, 2.0); P.append(a)
        P.append(blob('ArmRoll', 1.0, (s * (W / 2 - AW / 2), 0.0, 1.32), fab, (AW * 0.62, D * 0.5, 0.12), 16, 8))
    bk = box('Back', (W - 2 * AW + 0.02, 0.36, 1.76), (0, D / 2 - 0.18, 0.14 + 0.88), fab, 0.1, 3); soft(bk, 1); uvbox(bk, 2.0); P.append(bk)
    cw = (W - 2 * AW) / 3
    for i in range(3):
        cx = -cw + i * cw
        c = box('SeatCushion', (cw - 0.04, D - 0.5, 0.3), (cx, -0.2, 0.56 + 0.15), fab, 0.1, 3); soft(c, 1); uvbox(c, 2.0)
        for v in c.data.vertices:
            if v.co.z > 0.8: v.co.z += 0.02 * math.cos(v.co.x - cx)
        P.append(c)
        bc = box('BackCushion', (cw - 0.06, 0.32, 0.9), (cx, D / 2 - 0.5, 1.3), fab, 0.12, 3); soft(bc, 1); uvbox(bc, 2.0); P.append(bc)
        for (bx_, bz_) in ((-0.3, 1.5), (0.3, 1.5), (0.0, 1.15), (-0.3, 0.95 + 0.0), (0.3, 0.95)):
            if bz_ < 1.0: continue
            P.append(blob('Tuft', 1.0, (cx + bx_, D / 2 - 0.67, bz_), btn, (0.03, 0.015, 0.03), 8, 5))
    for s, ang in ((-1, 0.25), (1, -0.3)):   # throw pillows leaning in the corners
        p = box('Pillow', (0.62, 0.18, 0.62), (s * (W / 2 - AW - 0.42), D / 2 - 0.82, 1.18), pil, 0.08, 3); soft(p, 1); uvbox(p, 1.6)
        p.rotation_euler = (-0.2, ang, 0); P.append(p)
    # knitted throw over the left arm: a draped strip
    def f(u, v):
        x = -W / 2 + 0.02 + 0.0
        a = v * PI; r = AW * 0.62 + 0.04
        if v < 0.5: xx = -W / 2 + AW / 2 - r * math.cos(a * 1.0); zz = 1.2 + r * math.sin(a)
        else: xx = -W / 2 + AW / 2 - r * math.cos(a); zz = 1.2 + r * math.sin(a)
        if v < 0.15: zz -= (0.15 - v) * 5.0; xx = -W / 2 + AW / 2 - r - 0.02
        if v > 0.85: zz -= (v - 0.85) * 5.0; xx = -W / 2 + AW / 2 + r + 0.02
        y = (u - 0.5) * 0.9 - 0.15 + 0.03 * math.sin(v * 9)
        return (xx, y, zz)
    th = grid('Throw', 10, 24, f, knit, uv_fn=lambda u, v: (u * 2, v * 3))
    md = th.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.03
    bpy.context.view_layer.objects.active = th; th.select_set(True); bpy.ops.object.modifier_apply(modifier='so'); P.append(th)
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.append(lth('Foot', [(0.0, 0.0), (0.05, 0.0), (0.07, 0.14), (0.0, 0.14)], wood, 12, (sx * (W / 2 - 0.15), sy * (D / 2 - 0.15), 0)))
    joinp('Couch', P)
    for n, x in (('SitL', -0.75), ('SitR', 0.75)): add_empty(n, (x, 0.0, 0.86))
    for n, x in (('FeetL', -0.95), ('FeetR', 0.95)): add_empty(n, (x, -0.35, 0.86))
    done('gd_couch')

def build_table():
    reset(); seed(530)
    oak = woodm('TableOak', (0.66, 0.46, 0.27), 531, rough=0.4)
    mag = tmat('Magazine', lambda: np.clip(np.dstack([np.full((128, 128), 0.25), np.full((128, 128), 0.55), np.full((128, 128), 0.82)]) * (0.8 + 0.3 * fbm(128, 532, (4, 8)))[..., None], 0, 1), key='gd_magazine', rough=0.3)
    mug = pmat('Mug', (0.95, 0.4, 0.3), 0.3); cof = pmat('Coffee', (0.25, 0.13, 0.06), 0.15)
    W, D, Hh = 2.2, 1.2, 0.75
    P = [box('Top', (W, D, 0.08), (0, 0, Hh - 0.04), oak, 0.02, 2), box('Apron', (W - 0.2, D - 0.2, 0.1), (0, 0, Hh - 0.13), oak, 0.01, 1),
         box('Shelf', (W - 0.24, D - 0.24, 0.04), (0, 0, 0.2), oak, 0.01, 1)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.append(lth('Leg', [(0.0, 0.0), (0.035, 0.0), (0.05, Hh - 0.08), (0.0, Hh - 0.08)], oak, 12, (sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), 0)))
    m = box('Magazine', (0.42, 0.56, 0.012), (-0.45, 0.05, Hh + 0.006), mag, 0.002, 1); m.rotation_euler.z = 0.25; P.append(m)
    P += [lth('MugBody', [(0.0, 0.0), (0.065, 0.0), (0.07, 0.14), (0.062, 0.14), (0.057, 0.02), (0.0, 0.02)], mug, 20, (0.55, -0.1, Hh)),
          cyl('CoffeeTop', 0.058, 0.005, (0.55, -0.1, Hh + 0.11), cof, 20), torus('MugHandle', 0.04, 0.012, (0.63, -0.1, Hh + 0.07), mug, (PI / 2, 0, 0), 12, 6)]
    joinp('CoffeeTable', P); add_empty('Top', (0, 0, Hh))
    done('gd_coffee_table')

def build_tv():
    reset(); seed(540)
    wood = woodm('CabinetWood', (0.42, 0.28, 0.17), 541, rough=0.45)
    blk = pmat('TvPlastic', (0.08, 0.08, 0.09), 0.35)
    scr = pmat('GlowScreen', (0.02, 0.025, 0.03), 0.12)
    knob = metal('CabinetKnob', (0.75, 0.6, 0.3), 0.3, 0.8)
    W = 2.6
    P = [box('Cabinet', (W, 0.6, 0.6), (0, 0, 0.12 + 0.3), wood, 0.02, 2)]
    for i in range(3):
        x = -W / 3 + i * W / 3
        P.append(box('Door', (W / 3 - 0.08, 0.02, 0.5), (x, -0.31, 0.42), wood, 0.01, 1))
        P.append(ico('Knob', 0.025, (x + (0.3 if i == 0 else -0.3 if i == 2 else 0), -0.33, 0.5), knob, sub=2))
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(lth('Leg', [(0.0, 0.0), (0.03, 0.0), (0.04, 0.12), (0.0, 0.12)], wood, 10, (sx * (W / 2 - 0.12), sy * 0.22, 0)))
    tw, th_ = 1.9, 1.12
    P += [box('TvBody', (tw, 0.1, th_), (0, 0.05, 0.72 + 0.12 + th_ / 2), blk, 0.03, 2), box('TvScreen', (tw - 0.12, 0.01, th_ - 0.12), (0, -0.003, 0.72 + 0.12 + th_ / 2), scr, 0.0, 1),
          box('TvNeck', (0.12, 0.06, 0.14), (0, 0.06, 0.72 + 0.06), blk, 0.01, 1), box('TvFoot', (0.6, 0.3, 0.03), (0, 0.02, 0.735), blk, 0.01, 1),
          cyl('TvLed', 0.01, 0.01, (0.8, -0.005, 0.72 + 0.12 + 0.03), pmat('TvLed', (0.9, 0.2, 0.15), 0.3), 8, (PI / 2, 0, 0))]
    joinp('TvStand', P); add_empty('ScreenCentre', (0, -0.01, 0.84 + th_ / 2))
    done('gd_tv_stand')

J = {'room': build_room, 'couch': build_couch, 'table': build_table, 'tv': build_tv}
if __name__ == '__main__':
    for w in (sys.argv[1:] or list(J)): J[w]()
