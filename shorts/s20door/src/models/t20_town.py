# #20 "I Was Too Big For The Door": THE TOWN PIECES (design part). Blender Z-up, FRONT = -Y (= +Z three.js). Origin = the ground
# centre. Houses are built at the lake-kit scale (door 1.3 x 2.4) and placed x 1.3 in three.js like #19's houses (HS = 1.3: doors
# 3.1, storeys 3.8, an adult R6 2.7 clears every door); everything else is built at real scale (x 1).
#   t20_house_a   2-storey FLAT-ROOF townhouse 8 x 7 (x1.3: 10.4 x 9.1, roof 8.1, parapet top 8.8): plaster 'Wall' (three recolours it
#                 pastel), a BALCONY on the upper floor (slab 'Balcony' 2.6 x 1.1 at z 3.35, railing; line 5: the toddler falls off it),
#                 a flat roof with a parapet (roof surface 'RoofTop' at z 6.25 = three y 8.1 at x 1.3: kids stand on it, line 6), a
#                 roof hatch + a chimney stack. Window glass = 'Window' (the engine's night glow).
#   t20_house_b   3-storey flat-roof townhouse 7 x 7 (roof three y 11.9), a cornice, window boxes, a roof water tank.
#   t20_house_c   2-storey shop house 9 x 7 (roof three y 8.1): a striped AWNING over a shop window, a hanging shop board (blank
#                 painted panel: no text), a flat roof with bunting hooks.
#   t20_wall_a    THE TOWN WALL, intact run: 6.0 long (X) x 1.2 thick x 2.4 tall (real scale): a dressed-stone footing (0.5), RED
#                 BRICK courses above (the Brick kids' texture matches it: material 'WallBrick'), a stone coping.
#   t20_wall_b    the same run HALF RUBBLE: the top knocked down in steps, bricks missing, a crack, loose blocks at the foot.
#   t20_wall_gap  a 6.0 run with a 1.15-wide GAP through the full height in the middle (ragged brick edges): a Brick kid stands IN
#                 it as part of the wall (empty 'KidSpot' = his feet).
#   t20_rubble    a loose pile of wall blocks + bricks (2.6 x 1.6 x 0.9).
#   t20_sandbags  a sandbag stack 3.2 long x 1.1 deep x 1.25 tall: 15 bags 'Bag00'..'Bag14' as separate nodes (origin = each bag's
#                 centre) so a footstep can shake them down (rows 0-5 bottom, 6-10 middle, 11-14 top).
#   t20_flat_house THE FLATTENED HOUSE: a pastel house squashed into a 0.9 slab of debris 10.4 x 9.2 (plaster chunks, roof tar,
#                 a door lying flat, window frames, splinters) with a GIANT THREE-TOED FOOTPRINT pressed 0.35 into its top (the
#                 Stomper's foot: 5.6 x 7.6 with three toes, toes toward -Y three +Z... pointing along the slab's -Y), and the WELCOME
#                 MAT poking out of the front edge ('WelcomeMat': coir + "WELCOME", PIL DejaVuSans-Bold; in-world text: allowed).
# Run: python3 src/models/t20_town.py [house_a house_b house_c wall_a wall_b wall_gap rubble sandbags flat_house]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
import houses as HK
import math

def export_x(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_apply=False, export_extras=True, export_yup=True)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('exported', name, 'tris', tris)

PALS = {
    'a': dict(wall=(0.96, 0.84, 0.86), trim=(0.97, 0.96, 0.93), shutter=(0.35, 0.55, 0.62), door=(0.2, 0.42, 0.55), roof=(0.3, 0.3, 0.32)),
    'b': dict(wall=(0.8, 0.9, 0.96), trim=(0.97, 0.96, 0.93), shutter=(0.75, 0.38, 0.32), door=(0.62, 0.22, 0.2), roof=(0.3, 0.3, 0.32)),
    'c': dict(wall=(0.98, 0.93, 0.74), trim=(0.97, 0.96, 0.93), shutter=(0.3, 0.5, 0.36), door=(0.24, 0.45, 0.3), roof=(0.3, 0.3, 0.32)),
}
ST = 2.9          # storey height (build scale)

def flat_house(name, W, D, nst, pal, seed, balcony=False, shop=False, tank=False):
    reset(); HK.RNG.__init__(np.random.PCG64(seed))
    M = HK.materials(pal, 'plaster', seed)
    M.roof = HK.tmat('Roof', HK.stone_tex((0.42, 0.41, 0.4), seed + 5, n=128, cells=60), 0.95)   # gravel tar roof
    hw, hd = W / 2, D / 2; ZT = HK.PF + nst * ST            # top of the walls = the roof surface
    P = HK.body(-hw, hw, -hd, hd, ZT, M)
    # parapet + coping
    t = 0.2; ph = 0.55
    for (sx, sy, w, d) in ((0, -hd + t / 2, W, t), (0, hd - t / 2, W, t), (-hw + t / 2, 0, t, D - 2 * t), (hw - t / 2, 0, t, D - 2 * t)):
        P.append(HK.tb((w, d, ph), (sx, sy, ZT + ph / 2), M.wall, M.ws))
    for (sx, sy, w, d) in ((0, -hd + t / 2, W + 0.12, t + 0.14), (0, hd - t / 2, W + 0.12, t + 0.14), (-hw + t / 2, 0, t + 0.14, D - 2 * t - 0.14), (hw - t / 2, 0, t + 0.14, D - 2 * t - 0.14)):
        P.append(bx((w, d, 0.08), (sx, sy, ZT + ph + 0.04), M.trim, 0.01))
    if nst >= 3:   # a cornice band under the parapet
        P.append(bx((W + 0.3, D + 0.3, 0.2), (0, 0, ZT - 0.1), M.trim, 0.03))
    for k in range(1, nst): P.append(bx((W + 0.1, D + 0.1, 0.12), (0, 0, HK.PF + k * ST - 0.05), M.trim, 0.01))   # floor bands
    roof = HK.tb((W - 2 * t, D - 2 * t, 0.04), (0, 0, ZT + 0.02), M.roof, 0.8)
    roof.name = 'RoofTop'
    # roof hatch + chimney stack (+ a water tank on b)
    P.append(HK.tb((1.0, 1.0, 0.45), (hw - 1.6, hd - 1.6, ZT + 0.22), M.wall, M.ws)); P.append(bx((1.1, 1.1, 0.07), (hw - 1.6, hd - 1.6, ZT + 0.48), M.door, 0.01))
    P.append(HK.tb((0.8, 0.6, 1.3), (-hw + 1.0, hd - 0.9, ZT + 0.65), M.brick, 1 / 1.0)); P.append(bx((0.95, 0.75, 0.1), (-hw + 1.0, hd - 0.9, ZT + 1.33), M.cap, 0.01))
    if tank:
        P.append(cyl('tank', 0.65, 1.1, (0.8, hd - 1.4, ZT + 1.25), M.trim, 20))
        for sx in (-1, 1):
            for sy in (-1, 1): P.append(bx((0.08, 0.08, 0.7), (0.8 + sx * 0.45, hd - 1.4 + sy * 0.45, ZT + 0.35), M.metal))
    # ground floor: door (+ shop window), upper floors: windows
    yf = -hd
    dx = -W * 0.28 if shop else 0.0
    d = HK.door_leaf(M, glass=shop); HK.put(d, (dx, yf - 0.02, HK.PF))
    s = HK.door_surround(M, transom=True); HK.put(s, (dx, yf - 0.02, HK.PF))
    for k in range(2):
        st = HK.tb((2.0, 0.34, HK.PF - 0.15 * (k + 1)), (dx, yf - 0.17 - 0.34 * k, (HK.PF - 0.15 * (k + 1)) / 2), M.conc, 1 / 1.2, 0.01); P.append(st)
    wins = []
    if shop:
        sw = HK.window(3.6, 1.9, M, shutters=False, curtains=False, crown=False, cols=4); HK.put(sw, (W * 0.16, yf - 0.02, HK.PF + 0.55)); wins.append(sw)
        # the striped awning
        stripes = HK.tmat('Awning', np.broadcast_to(np.where(((np.arange(128)[None, :] // 16) % 2)[..., None] == 0, np.array([0.85, 0.2, 0.2]), np.array([0.97, 0.95, 0.9])), (128, 128, 3)).astype(np.float32), 0.8)
        aw = bx((W - 0.6, 1.4, 0.06), (0, yf - 0.7, HK.PF + ST - 0.35), stripes, 0.01); rot(aw, rx=-0.35, about=(0, yf, HK.PF + ST - 0.1)); uvp(aw, 1 / 1.0); P.append(aw)
        P.append(bx((1.6, 0.06, 0.6), (W * 0.18, yf - 0.9, HK.PF + ST - 0.95), M.door, 0.02))                 # hanging board (blank)
        for sx in (-0.5, 0.5): P.append(rod((W * 0.18 + sx, yf - 0.9, HK.PF + ST - 0.65), (W * 0.18 + sx, yf - 0.05, HK.PF + ST - 0.4), 0.015, M.metal, 6))
    else:
        for x in (-W * 0.32, W * 0.32):
            w = HK.window(1.1, 1.5, M, shutters=True, flower=(seed % 2 == 0)); HK.put(w, (x, yf - 0.02, HK.PF + 0.8)); wins.append(w)
    for k in range(1, nst):
        z = HK.PF + k * ST + 0.7
        xs = (-W * 0.32, 0.0, W * 0.32) if W > 7.5 else (-W * 0.26, W * 0.26)
        for j, x in enumerate(xs):
            if balcony and k == 1 and abs(x) < 0.01:
                dl = HK.door_leaf(M, glass=True); dl.scale = (0.85, 1, 0.92); apply(dl); HK.put(dl, (x, yf - 0.02, HK.PF + k * ST + 0.05))
                P.append(bx((2.8, 1.15, 0.14), (x, yf - 0.55, HK.PF + k * ST - 0.0), M.trim, 0.02))          # balcony slab
                for b in (-1, 1): P.append(bx((0.16, 0.6, 0.35), (x + b * 1.15, yf - 0.3, HK.PF + k * ST - 0.24), M.trim, 0.01))   # brackets
                r = HK.railing(-1.35, 1.35, M, h=0.85); HK.put(r, (x, yf - 1.05, HK.PF + k * ST + 0.07)); P.append(r)
                for sx in (-1, 1):
                    rs = HK.railing(-0.5, 0.5, M, h=0.85); rot(rs, rz=PI / 2); HK.put(rs, (x + sx * 1.35, yf - 0.55, HK.PF + k * ST + 0.07)); P.append(rs)
                continue
            w = HK.window(1.0, 1.45, M, shutters=(W > 7.5), flower=(k == 1 and seed % 3 == 0)); HK.put(w, (x, yf - 0.02, z)); wins.append(w)
    # side + back windows (plain)
    for k in range(nst):
        z = HK.PF + k * ST + 0.8
        for sx in (-1, 1):
            w = HK.window(0.9, 1.3, M, shutters=False, curtains=True, crown=False, cols=2); HK.put(w, (0, 0, 0)); rot(w, rz=sx * PI / 2); HK.put(w, (sx * (hw + 0.02), 0, z)); wins.append(w)
        w = HK.window(1.0, 1.4, M, shutters=False, crown=False); rot(w, rz=PI); HK.put(w, (0, hd + 0.02, z)); wins.append(w)
    join(P + wins + [d, s], 'House')
    node_empty('RoofSpot', (0, 0, ZT + 0.04)); node_empty('DoorSpot', (dx, yf - 0.9, 0.0))
    if balcony: node_empty('BalconySpot', (0, yf - 0.55, HK.PF + ST + 0.07))
    export_x(name)

# ------------------------------------------------------------------ the town wall
def wall_mats():
    brick = T('WallBrick', HK.brick_tex((0.66, 0.26, 0.19), 41, rows=12, per=4, mortar=(0.74, 0.7, 0.64)), 0.9)
    stone = T('WallStone', HK.brick_tex((0.6, 0.58, 0.54), 43, rows=3, per=2, mortar=(0.45, 0.43, 0.4)), 0.92)
    cap = T('WallCap', HK.plaster_tex((0.7, 0.68, 0.63), 45), 0.9)
    return brick, stone, cap

L, TH, HH, FT = 6.0, 1.2, 2.4, 0.5
BS = 1 / 1.6      # brick UV: 1 tile = 1.6 m (12 courses: 0.13 m)
def wall_run(gap=0.0, rubble=False, seed=1):
    r = np.random.default_rng(seed)
    brick, stone, cap = wall_mats()
    P = []
    segs = [(-L / 2, -gap / 2), (gap / 2, L / 2)] if gap else [(-L / 2, L / 2)]
    for (x0, x1) in segs:
        P.append(HK.tb((x1 - x0, TH + 0.1, FT), ((x0 + x1) / 2, 0, FT / 2), stone, 1 / 1.1, 0.02))
        if not rubble:
            P.append(HK.tb((x1 - x0, TH, HH - FT - 0.15), ((x0 + x1) / 2, 0, (FT + HH - 0.15) / 2), brick, BS, 0.01))
            P.append(HK.tb((x1 - x0 + 0.06, TH + 0.16, 0.15), ((x0 + x1) / 2, 0, HH - 0.075), cap, 1 / 1.5, 0.02))
        else:
            # knocked down in steps: columns of 0.5 with random heights, a few full-height stubs
            n = int(round((x1 - x0) / 0.5))
            for k in range(n):
                xa = x0 + k * (x1 - x0) / n; xb = xa + (x1 - x0) / n
                h = FT + (HH - FT - 0.15) * (0.25 + 0.75 * r.random() ** 0.7)
                if k in (0, n - 1): h = HH - 0.15
                P.append(HK.tb((xb - xa + 0.005, TH, h - FT), ((xa + xb) / 2, 0, (FT + h) / 2), brick, BS, 0.012))
                if h > HH - 0.4: P.append(HK.tb((xb - xa + 0.03, TH + 0.16, 0.15), ((xa + xb) / 2, 0, h + 0.075), cap, 1 / 1.5, 0.02))
    if gap:   # ragged brick edges at the gap: a few half bricks sticking out / missing
        for sx in (-1, 1):
            for k in range(7):
                z = FT + 0.13 * (2 * k + 1) * 1.0
                if r.random() < 0.6: P.append(HK.tb((0.12, TH * 0.9, 0.12), (sx * (gap / 2 + 0.03), r.uniform(-0.2, 0.2), z), brick, BS, 0.01))
        node_empty('KidSpot', (0, 0, 0))
    # loose blocks + bricks at the foot (town side +Y blender = three -Z ... front -Y = three +Z: the town side is FRONT)
    nl = 9 if rubble else 3
    for k in range(nl):
        x = r.uniform(-L / 2 + 0.4, L / 2 - 0.4); y = -TH / 2 - r.uniform(0.3, 1.2); s = r.uniform(0.25, 0.45)
        b = HK.tb((s * 1.6, s, s * 0.8), (x, y, s * 0.4), brick if r.random() < 0.7 else stone, BS, 0.03); rot(b, rz=r.uniform(-1, 1), about=(x, y, 0)); P.append(b)
    if rubble:   # a long crack: dark mortar line zig-zag on the front face
        crack = mat('WallCrack', (0.08, 0.07, 0.07), 1.0)
        z = FT + 0.2; x = r.uniform(-1.5, 1.5)
        for k in range(4):
            nx = x + r.uniform(-0.25, 0.25); nz = z + 0.2
            P.append(rod((x, -TH / 2 - 0.006, z), (nx, -TH / 2 - 0.006, nz), 0.012, crack, 4)); x, z = nx, nz
    join(P, 'Wall')

def rubble_pile():
    reset(); r = np.random.default_rng(7); brick, stone, cap = wall_mats(); P = []
    for k in range(26):
        s = r.uniform(0.18, 0.5); x = r.normal(0, 0.7); y = r.normal(0, 0.45); z = s * 0.4 + max(0, 0.5 - math.hypot(x / 1.3, y / 0.8) * 0.5) * r.random()
        b = HK.tb((s * 1.6, s, s * 0.8), (x, y, z), brick if r.random() < 0.65 else (stone if r.random() < 0.7 else cap), BS, 0.03)
        rot(b, rx=r.uniform(-0.4, 0.4), ry=r.uniform(-0.4, 0.4), rz=r.uniform(-2, 2), about=(x, y, z)); P.append(b)
    join(P, 'Rubble'); export_x('t20_rubble')

def sandbags():
    reset(); r = np.random.default_rng(9)
    cloth = T('Sandbag', HK.plaster_tex((0.72, 0.62, 0.44), 51) * (0.95 + 0.06 * HK.pn(256, 256, 60, 8, 52)[..., None]), 0.95)
    tie = mat('SandbagTie', (0.5, 0.42, 0.28), 0.9)
    k = 0
    rows = [(6, 0.0, 0.0), (5, 0.27, 0.42), (4, 0.54, 0.82)]
    for (n, off, z) in rows:
        for j in range(n):
            x = -1.35 + off + j * 0.54 + r.uniform(-0.03, 0.03)
            for depth in ((-0.27, 0.27) if n > 4 else (0.0,)):
                if n > 4 and depth > 0 and n == 5: pass
            b = sph(0.5, (0, 0, 0), cloth, (0.54, 0.98, 0.24), seg=18, ring=10)
            b2 = bx((0.04, 0.5, 0.1), (0.24, 0, 0.12), tie, 0.01)
            o = join([b, b2], 'Bag%02d' % k); rot(o, rz=r.uniform(-0.08, 0.08)); o.location = (x, r.uniform(-0.04, 0.04), z + 0.21)
            set_origin(o, o.location); k += 1
    export_x('t20_sandbags')

def flattened():
    # (world part rework) the slab must read as A HOUSE squashed flat, not a grey pad: the roof (tar) on top with the footprint
    # pressed in, the walls CRUSHED round its edge as layered pastel bands (floors telescoped into each other) with squashed
    # windows + shutters and the squashed front door, a crumpled white parapet, chimney bricks, shards, splinters.
    reset(); r = np.random.default_rng(11)
    M = HK.materials(dict(PALS['a'], wall=(0.94, 0.66, 0.74), shutter=(0.3, 0.52, 0.66)), 'plaster', 61)   # a stronger pink so it reads as a house
    tar = HK.tmat('Roof', HK.stone_tex((0.36, 0.35, 0.34), 63, n=128, cells=60), 0.95)
    W, D, H = 10.4, 9.2, 0.9
    # (review 0) the print read as a pale grey sheet: a DARK cracked pressed-earth texture + a deeper press (0.35 -> 0.55)
    foot = HK.tmat('Footprint', HK.stone_tex((0.11, 0.1, 0.095), 67, n=128, cells=14), 1.0)
    def inside(x, y):
        def rbox(cx, cy, hx, hy, rr):
            qx, qy = max(abs(x - cx) - hx + rr, 0), max(abs(y - cy) - hy + rr, 0); return math.hypot(qx, qy) - rr
        dd = rbox(0.4, 1.2, 2.8, 2.7, 0.6)
        for k, dx in enumerate((-1.85, 0.0, 1.85)):
            ln = 2.6 if k == 1 else 2.2; cy = 1.2 - 2.7 - ln / 2 + 0.5
            dd = min(dd, rbox(0.4 + dx, cy, 0.85, ln / 2 + 0.25, 0.7))
        return dd
    nx, ny = 104, 92
    WI, DI = W - 0.5, D - 0.5                     # the roof sits inside the crushed wall bands
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=nx, y_subdivisions=ny, size=1)
    slab = bpy.context.object; slab.scale = (WI, DI, 1); apply(slab)
    slab.data.materials.append(tar); slab.data.materials.append(foot)
    for v in slab.data.vertices:
        x, y = v.co.x, v.co.y
        edge = min(WI / 2 - abs(x), DI / 2 - abs(y)); h = 0.78 + (H - 0.78) * min(1, max(0, edge / 0.5))
        h += 0.06 * math.sin(x * 3.1 + y * 1.7) * math.cos(y * 2.3 - x) * min(1, edge)
        dd = inside(x, y)
        if dd < 0.25: h -= 0.55 * min(1, (0.25 - dd) / 0.35)
        v.co.z = max(0.0, h)
    for f in slab.data.polygons:
        c = f.center
        if inside(c.x, c.y) < 0.0: f.material_index = 1
    uvp(slab, 0.5); bpy.ops.object.shade_smooth()
    P = [slab]
    # the CRUSHED WALLS: three telescoped storey bands per side (pastel plaster), each bulging a little further out, white floor
    # creases between them, squashed windows / shutters on them, the squashed front door on the front (-Y) band
    sides = [(0, -D / 2, W, 0.0), (0, D / 2, W, PI), (-W / 2, 0, D, -PI / 2), (W / 2, 0, D, PI / 2)]
    for (cx, cy, ln, rz) in sides:
        ox, oy = math.sin(rz), -math.cos(rz)          # outward
        for k in range(3):
            z0 = 0.02 + k * 0.27; bul = 0.06 + 0.07 * (2 - k) + r.uniform(-0.03, 0.03)
            band = HK.tb((ln + 0.2 - 0.08 * k, 0.32, 0.25), (0, 0, z0 + 0.125), M.wall, M.ws, 0.02)
            rot(band, rx=r.uniform(-0.05, 0.05), ry=r.uniform(-0.012, 0.012)); HK.put(band, (cx + ox * (bul - 0.1), cy + oy * (bul - 0.1), 0), rz); P.append(band)
            cr = HK.bx((ln + 0.24 - 0.08 * k, 0.36, 0.035), (0, 0, z0 + 0.255), M.trim, 0.01)
            HK.put(cr, (cx + ox * (bul - 0.08), cy + oy * (bul - 0.08), 0), rz); P.append(cr)
            nwin = int(ln // 3.4)
            for j in range(nwin):
                u = (j + 0.5) / nwin - 0.5; xl = u * ln * 0.86
                if rz == 0.0 and k == 0 and abs(xl - (-2.2)) < 1.6: continue      # the front door's place
                w = HK.window(1.1, 1.5, M, shutters=(j + k) % 2 == 0, curtains=True)
                w.scale = (1 + r.uniform(0.05, 0.25), 1, 0.15); apply(w); rot(w, ry=r.uniform(-0.06, 0.06))
                HK.put(w, (0, 0, z0 + 0.06), 0); w.location = (0, 0, 0)
                HK.put(w, (cx + ox * (bul + 0.07) + math.cos(rz) * xl, cy + oy * (bul + 0.07) + math.sin(rz) * xl, 0), rz); P.append(w)
    # the squashed front door + its surround (front band, ground storey), the doorstep the mat lies on
    dl = HK.door_leaf(M); dl.scale = (1.15, 1, 0.13); apply(dl); HK.put(dl, (-2.2, -D / 2 - 0.42, 0.06)); P.append(dl)
    fr = HK.bx((1.8, 0.2, 0.44), (-2.2, -D / 2 - 0.3, 0.24), M.trim, 0.02); P.append(fr)
    P.append(HK.tb((2.0, 0.6, 0.06), (-2.2, -D / 2 - 0.36, 0.03), M.conc, 1, 0.01))
    # the crumpled PARAPET: broken white coping lengths on the roof edge, some tilted up, some fallen on the roof
    for (cx, cy, ln, rz) in sides:
        n = int(ln / 1.3)
        for j in range(n):
            if r.random() < 0.2: continue
            xl = (j + 0.5) / n * ln - ln / 2
            o = HK.bx((ln / n * r.uniform(0.75, 0.98), 0.3, 0.16), (0, 0, 0), M.trim, 0.02)
            rot(o, rx=r.uniform(-0.35, 0.35), ry=r.uniform(-0.15, 0.15))
            ox, oy = math.sin(rz), -math.cos(rz)
            HK.put(o, (cx + math.cos(rz) * xl - ox * 0.1, cy + math.sin(rz) * xl - oy * 0.1, H + 0.04), rz); P.append(o)
    # the chimney: a squashed brick stack lying over + loose bricks (the footprint pushed them out)
    ch = HK.tb((0.95, 2.2, 0.55), (0, 0, 0), M.brick, 1 / 1.6, 0.03); rot(ch, rz=0.6, ry=0.08); HK.put(ch, (-3.4, 2.9, H + 0.2)); P.append(ch)
    for k in range(14):
        x, y = -3.4 + r.uniform(-1.6, 1.6), 2.9 + r.uniform(-1.6, 1.6)
        if inside(x, y) < 0.3: continue
        o = HK.tb((0.42, 0.2, 0.16), (0, 0, 0), M.brick, 2.4, 0.01); rot(o, rz=r.uniform(-3, 3), ry=r.uniform(-0.3, 0.3)); HK.put(o, (x, y, H + 0.06)); P.append(o)
    # squashed house debris on and round the slab: plaster wall shards (pastel 'Wall'), splinters, roof boards
    for k in range(34):
        x = r.uniform(-W / 2, W / 2); y = r.uniform(-D / 2, D / 2)
        if inside(x, y) < 0.6 or min(W / 2 - abs(x), D / 2 - abs(y)) < 0.9: continue
        s = r.uniform(0.5, 1.4)
        o = HK.tb((s, s * r.uniform(0.5, 1.0), 0.1), (x, y, H + 0.02), M.wall, M.ws, 0.02); rot(o, rx=r.uniform(-0.12, 0.12), ry=r.uniform(-0.12, 0.12), rz=r.uniform(-3, 3), about=(x, y, H)); P.append(o)
    for k in range(18):
        x = r.uniform(-W / 2 - 0.6, W / 2 + 0.6); y = r.choice([-1, 1]) * r.uniform(D / 2 + 0.2, D / 2 + 1.0)
        if abs(x + 2.2) < 1.4 and y < 0: continue
        o = HK.tb((r.uniform(0.4, 1.4), 0.12, 0.08), (x, y, 0.06), M.deck, 1, 0.01); rot(o, rz=r.uniform(-3, 3), about=(x, y, 0)); P.append(o)
    for k in range(12):
        y = r.uniform(-D / 2, D / 2); x = r.choice([-1, 1]) * r.uniform(W / 2 + 0.3, W / 2 + 1.0)
        o = HK.tb((r.uniform(0.3, 0.9), r.uniform(0.3, 0.7), 0.08), (x, y, 0.05), M.wall, M.ws, 0.01); rot(o, rz=r.uniform(-3, 3), rx=r.uniform(-0.2, 0.2), about=(x, y, 0)); P.append(o)
    for k in range(7):   # splinters standing up at the edges
        x = r.uniform(-W / 2, W / 2); y = -D / 2 + r.uniform(0.1, 0.6)
        if abs(x + 2.2) < 1.2: continue
        o = HK.tb((0.1, 0.1, r.uniform(0.6, 1.1)), (x, y, H), M.deck, 1, 0.01); rot(o, rx=r.uniform(-0.6, 0.6), ry=r.uniform(-0.6, 0.6), about=(x, y, H)); P.append(o)
    join(P, 'Slab')
    # the WELCOME mat poking out of the front edge (half under the slab), the ground-floor door's mat
    coir = np.clip(np.array([0.64, 0.45, 0.24])[None, None] * (0.85 + 0.3 * HK.pn(256, 512, 120, 120, 65)[..., None]), 0, 1)
    img = Image.fromarray((np.flipud(coir) * 255).astype(np.uint8)); dr = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 92); bb = dr.textbbox((0, 0), 'WELCOME', font=f)
    dr.rectangle([14, 14, 497, 241], outline=(70, 40, 18), width=12)
    dr.text(((512 - (bb[2] - bb[0])) / 2 - bb[0], (256 - (bb[3] - bb[1])) / 2 - bb[1] + 4), 'WELCOME', font=f, fill=(58, 30, 12))
    tex = np.flipud(np.asarray(img).astype(np.float32) / 255).copy()
    mm = T('WelcomeMat', tex, 0.98)
    bpy.ops.mesh.primitive_plane_add(size=1); m = bpy.context.object; m.scale = (1.4, 0.75, 1); apply(m)
    m.data.materials.append(mm); m.location = (-2.2, -D / 2 - 0.95, 0.022); apply(m); rot(m, rz=0.08, about=(-2.2, -D / 2 - 0.95, 0.022)); m.name = 'WelcomeMat'   # (world part fix: apply the location first, the design build left the mat under the slab)
    sl = bx((1.44, 0.5, 0.02), (-2.2, -D / 2 - 0.62, 0.01), M.deck, 0.004); sl.name = 'MatUnder'
    node_empty('FootprintCentre', (0.4, 1.2 - 1.0, H - 0.35)); node_empty('MatSpot', (-2.2, -D / 2 - 0.95, 0.022))
    export_x('t20_flat_house')

def walls():
    for nm, kw in (('t20_wall_a', dict()), ('t20_wall_b', dict(rubble=True, seed=3)), ('t20_wall_gap', dict(gap=1.15, seed=5))):
        reset(); wall_run(**kw); export_x(nm)

if __name__ == '__main__':
    A = sys.argv[1:] or ['house_a', 'house_b', 'house_c', 'walls', 'rubble', 'sandbags', 'flat_house']
    if 'house_a' in A: flat_house('t20_house_a', 8.0, 7.0, 2, PALS['a'], 4, balcony=True)
    if 'house_b' in A: flat_house('t20_house_b', 7.0, 7.0, 3, PALS['b'], 6, tank=True)
    if 'house_c' in A: flat_house('t20_house_c', 9.0, 7.0, 2, PALS['c'], 9, shop=True)
    if 'walls' in A: walls()
    if 'rubble' in A: rubble_pile()
    if 'sandbags' in A: sandbags()
    if 'flat_house' in A: flattened()
