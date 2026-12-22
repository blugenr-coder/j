# boat2: Dad's old boat SALLY (whole + broken) and the harbour trawler (docs/ASSETS.md 4.6, 4.11).
# Same conventions as bt2_boat_new: origin at the WATERLINE, BOW +X, PORT +Y (three -Z). Run: python3 bt2_boats.py [names]
#   bt2_boat_old     LOA 7.0, beam 2.4: faded teal planking with peeling paint showing bare wood (the fs_rowboat HullPaint
#                    treatment), a cream sheer strake, rust streaks under the cleats, patched planks, tyre fenders, a
#                    wheelhouse 1.6 x 1.4 x 1.9 with cracked panes (Window), a net pile with orange floats, SALLY on the bow.
#                    Empties DeckSpot (Dad), WheelSpot, BowTip, SternTip.
#   bt2_boat_broken  the same boat split mid-ship with jagged splintered planks: BowHalf up on a rock (bow raised),
#                    SternHalf tipped down and flooded; Debris_* loose planks + a crate floating. Empties WreckSpot (the
#                    centre of the wreck), RockSpot (put a bt2_sea_rocks RockM there, under the bow half).
#   bt2_trawler      LOA 10, beam 3.4: weathered planking in a NEUTRAL light paint (recolour slots HullPaint, CabinPaint:
#                    the set tints them dull red / faded green / cream / black), wheelhouse with Window, a mast + derrick
#                    boom with a lamp (LampGlass), a net drum, gallows, fish boxes, tyre fenders, rust streaks.
#                    Empties DeckSpot, DeckSpot2, BowTip, SternTip.
from bt2hull import *
import bt2hull
from bt2paint import paint_planks, antifoul, hexs
import bmesh

def chipped(paint, top, rows, sd, size=512, chips=0.72, top_rows=1):
    """tex_painted_planks at 512 with stronger peeling: wood shows through where fbm > chips."""
    base = wood_arr((0.45, 0.31, 0.19), sd, size, 0.8, 0.5)
    yy = np.mgrid[0:size, 0:size][0] / size; row = np.floor(yy * rows).astype(int)
    col = np.where((row < top_rows)[..., None], np.array(top), np.array(paint))
    r = np.random.default_rng(sd); tint = r.uniform(0.9, 1.08, rows)[row]
    gap = (yy * rows) % 1; seam = np.clip(np.minimum(gap, 1 - gap) * size / rows / 1.6, 0.45, 1)
    f = fbm(size, sd + 9, (16, 32, 64, 128)); chip = (f > chips)[..., None]; rim = ((f > chips - 0.03) & (f <= chips))[..., None]
    painted = col * tint[..., None] * seam[..., None] * (0.85 + 0.25 * fbm(size, sd + 2, (4, 8, 16)))[..., None]
    out = np.where(chip, base * 0.85, np.where(rim, painted * 1.12, painted))
    out = out * (1 - 0.4 * np.clip((yy - 0.75) / 0.25, 0, 1))[..., None]            # waterline grime
    return np.clip(out, 0, 1)

def rust_arr(W=128, H=256, sd=3):
    r = np.random.default_rng(sd); a = np.zeros((H, W, 4), np.float32); a[..., :3] = (0.42, 0.18, 0.07)
    x = np.arange(W)[None, :]; y = np.arange(H)[:, None]
    al = np.zeros((H, W))
    for _ in range(6):
        cx = r.uniform(W * 0.3, W * 0.7); w = r.uniform(3, 9); L = r.uniform(0.4, 1.0) * H
        al += r.uniform(0.3, 0.7) * np.exp(-((x - cx) / w) ** 2) * np.clip(1 - y / L, 0, 1)
    a[..., 3] = np.clip(al, 0, 0.85); return a

def name_arr(text, W=512, H=128, sd=5, col=(236, 230, 212)):
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    f = ImageFont.truetype(F_SERIF, 96); tw = d.textlength(text, font=f); d.text(((W - tw) / 2, 6), text, font=f, fill=col + (255,))
    a = np.asarray(img).astype(np.float32) / 255; g = fbm(512, sd, (16, 32, 64, 128))[:H, :W]
    a[..., 3] *= (g < 0.72)                                                            # weathered: flaked away in places
    return a

def conform(name, H, x0, x1, z0, z1, side, m, nu=12, nv=4, off=0.012, flip=False):
    def f(u, v):
        x = x0 + (x1 - x0) * u; z = z0 + (z1 - z0) * v; y, _ = H.y_at(x, z); return (x, side * (y + off), z)
    o = grid(name, nu, nv, f, m, (lambda u, v: (1 - u if (side > 0) else u, v)))
    if side > 0:                                   # grid normal is du x dv = -Y: flip on the port side
        for p in o.data.polygons: p.flip()
    return o

def cleat(name, x, y, z, m, rz=0.0):
    obs = [kbox(f'{name}_b', (0.1, 0.12, 0.05), (x, y, z + 0.025), m, 0.012, 2), kbox(f'{name}_h', (0.07, 0.34, 0.05), (x, y, z + 0.11), m, 0.02, 2)]
    for dy in (-0.05, 0.05): obs.append(kbox(f'{name}_l', (0.06, 0.04, 0.06), (x, y + dy, z + 0.07), m, 0.01, 2))
    g = join_group(name, obs)
    if rz:
        for v_ in g.data.vertices:
            dx, dy = v_.co.x - x, v_.co.y - y; v_.co.x = x + dx * math.cos(rz) - dy * math.sin(rz); v_.co.y = y + dx * math.sin(rz) + dy * math.cos(rz)
    return g

def net_pile(prefix, x, y, z, M, rng_, n=14, R=0.7):
    obs = []
    for k in range(n):
        a = rng_.uniform(0, 2 * PI); d = rng_.uniform(0, R); h = 0.22 * (1 - d / R) + 0.08
        obs.append(blob(f'{prefix}N{k}', rng_.uniform(0.25, 0.4), (x + d * math.cos(a), y + d * math.sin(a), z + h * 0.6), M['net'], (1.2, 1.0, 0.45), 10, 6))
    for k in range(int(n * 0.8)):
        a = rng_.uniform(0, 2 * PI); d = rng_.uniform(0, R * 1.05)
        obs.append(blob(f'{prefix}F{k}', 0.07, (x + d * math.cos(a), y + d * math.sin(a), z + 0.3 * (1 - d / R) + 0.12), M['float'], (1.3, 1.0, 0.8), 8, 6))
    return obs

def boat_mats(hull_rgb, top_rgb, sd, neutral=False):
    M = {}; K = f'b{sd}'
    M['af'] = tmat('Antifoul', antifoul, rough=0.6)
    M['hull'] = tmat('HullPaint', lambda: chipped(hull_rgb, top_rgb, 7, sd, 512, 0.74 if not neutral else 0.8), key=K + 'hull', rough=0.6)
    M['deck'] = woodm('OldDeck', (0.48, 0.36, 0.24), sd + 3, 0.5, 0.85, 0.6)
    M['cap'] = woodm('Gunwale', (0.36, 0.24, 0.14), sd + 4, 0.35, 0.75, 0.7)
    M['iron'] = metal('Iron', (0.08, 0.07, 0.07), 0.55, 0.6)
    M['rust'] = tmat('Rust', rust_arr, key='bt2rust', rough=0.8, alpha='BLEND', png=True)
    M['tyre'] = pmat('Tyre', (0.03, 0.03, 0.03), 0.8)
    M['rope'] = ropem('Rope', (0.55, 0.45, 0.3))
    M['net'] = pmat('Net', (0.18, 0.26, 0.2), 0.9)
    M['float'] = pmat('NetFloat', (0.85, 0.36, 0.08), 0.5)
    M['win'] = pmat('Window', (0.55, 0.62, 0.62), 0.12)
    M['roof'] = tmat('TarRoof', lambda: tex_canvas((0.2, 0.2, 0.2), 256, sd), key=f'tar{sd}', rough=0.75)
    M['patch'] = woodm('PatchWood', (0.58, 0.44, 0.28), sd + 6, 0.1, 0.8, 0.8)
    return M

# ====================================================================== SALLY
def sally_hull():
    S = smoothstep
    zd = lambda t: 0.78 + 0.32 * S(0.5, 1.0, t) ** 1.3
    zs = lambda t: zd(t) + 0.32
    zk = lambda t: -0.15 - 0.3 * S(0.0, 0.3, t) + 0.2 * S(0.75, 1.0, t)
    def w(t):
        if t < 0.4: return 1.2 - 0.25 * ((0.4 - t) / 0.4) ** 2
        return max(1.2 * max(0.0, 1 - ((t - 0.4) / 0.6) ** 2.0) ** 0.6, 0.0)
    return Hull(7.0, w, zk, zs, zd, rake=0.3, flare=0.1), zd, zs, zk, w

def build_sally(M, rng_):
    H, zd, zs, zk, w = sally_hull(); obs = []
    zones = [(lambda t: 0.05, 3, 0, 'flat'), (lambda t: zs(t), 9, 1, 'plank')]
    obs.append(H.outer('HullSkin', zones, [M['af'], M['hull']], ns=40))
    obs.append(H.transom('Transom', M['hull'])); obs.append(H.deck('Deck', M['deck']))
    obs += H.bulwark('Bulwark', M['hull'], M['cap'])
    for side in (1, -1): obs.append(H.rubrail(f'Rub{side}', zs(0.5) - 0.3, M['cap'], 0.045, 0.03, 0.96, side=side))
    pts = [(-3.0, -0.4), (2.0, -0.45), (2.8, -0.3), (2.4, -0.75), (-2.4, -0.8), (-3.2, -0.6)]
    obs.append(prism('Keel', pts, 0.16, M['cap']))
    # wheelhouse 1.6 x 1.4 x 1.9 a little aft of mid-ship, cream planks faded, cracked panes
    CAB = tmat('CabinPaint', lambda: chipped((0.86, 0.83, 0.74), (0.86, 0.83, 0.74), 6, 17, 256, 0.8), key='sallycab', rough=0.7)
    xc, d0 = -0.9, zd(0.4)
    o = box('Wheelhouse', (1.6, 1.4, 1.9), (xc, 0, d0 + 0.95), CAB, 0.03, 1); uvbox(o, 0.7); obs.append(o)
    o = box('WhRoof', (1.85, 1.6, 0.1), (xc, 0, d0 + 1.95), M['roof'], 0.03, 1); uvbox(o, 0.8); obs.append(o)
    CR = pmat('Crack', (0.80, 0.86, 0.86), 0.2)
    for k, (dx, dy, sx, sy) in enumerate([(0.81, -0.33, 0.04, 0.5), (0.81, 0.33, 0.04, 0.5), (0, 0.71, 0.55, 0.04), (0, -0.71, 0.55, 0.04)]):
        o = box(f'Pane{k}', (sx if sx > 0.05 else 0.04, sy if sy > 0.05 else 0.04, 0.6), (xc + dx, dy, d0 + 1.35), M['win'], 0.0, 1); obs.append(o)
        # a crack: 4 thin hairlines radiating from an impact point near one corner (only on 3 of the 4 panes)
        if k == 2: continue
        ci = (rng_.uniform(-0.12, 0.12), rng_.uniform(0.05, 0.2))
        for j in range(4):
            ang = j * 1.57 + rng_.uniform(-0.5, 0.5); L = rng_.uniform(0.12, 0.26)
            a0, b0 = ci[0] + 0.5 * L * math.cos(ang), ci[1] + 0.5 * L * math.sin(ang)
            if sx < 0.05: c = kbox(f'Crack{k}{j}', (0.004, 0.006, L), (xc + dx + 0.022, dy + a0, d0 + 1.35 + b0), CR, 0, 1); c.rotation_euler.x = -(ang - PI / 2)
            else: c = kbox(f'Crack{k}{j}', (0.006, 0.004, L), (xc + a0, dy + math.copysign(0.022, dy), d0 + 1.35 + b0), CR, 0, 1); c.rotation_euler.y = ang - PI / 2
            obs.append(c)
    door = box('WhDoor', (0.05, 0.6, 1.4), (xc - 0.81, 0.25, d0 + 0.75), M['cap'], 0.01, 1); uvbox(door, 1.0); obs.append(door)
    # mast with a lamp, a derrick boom
    obs.append(wood_cyl('Mast', 0.08, 3.6, (xc + 0.35, 0, d0 + 1.95 + 1.8), M['cap']))
    obs.append(cyl('MastLampGlass', 0.07, 0.14, (xc + 0.35, 0.12, d0 + 3.2), lampglass(), 10))
    obs.append(rod('Boom', (xc + 0.3, 0.05, d0 + 2.3), (-2.9, 0.55, d0 + 1.25), 0.05, M['cap'], 8))   # derrick over the net pile aft (the foredeck stays clear for Dad)
    pst = H.P(0.86, zs(0.86), 1)   # a shroud to the PORT rail (not a forestay on the centre line: Dad stands on the foredeck)
    obs.append(tube('Stay', [(xc + 0.35, 0.05, d0 + 3.7), (pst.x, pst.y - 0.1, zs(0.86) + 0.05)], 0.012, M['iron'], 5))
    # cleats with rust streaks below, tyre fenders, a net pile aft, patches
    for side in (1, -1):
        for t, nm in ((0.12, 'S'), (0.86, 'B')):
            p = H.P(t, zs(t), side); obs.append(cleat(f'Cleat{nm}{side}', p.x, side * (abs(p.y) - 0.12), zd(t) + 0.02, M['iron']))
            obs.append(conform(f'Rust{nm}{side}', H, p.x - 0.12, p.x + 0.12, zs(t) - 0.75, zs(t) - 0.02, side, M['rust'], 3, 4, 0.01))
        for k, t in enumerate((0.2, 0.37, 0.54)):               # aft of the name (SALLY sits at x 0.95..2.3)
            p = H.P(t, zs(t) - 0.4, side); tyrem = torus(f'Tyre{side}{k}', 0.24, 0.09, (p.x, side * (abs(p.y) + 0.1), zs(t) - 0.42), M['tyre'], rot=(PI / 2, 0, 0), maj=18, mino=8); obs.append(tyrem)
            obs.append(rod(f'TyreRope{side}{k}', (p.x, side * (abs(p.y) + 0.08), zs(t) - 0.15), (p.x, side * (abs(p.y) - 0.05), zs(t) + 0.06), 0.018, M['rope'], 5))
        for k in range(2):
            t = rng_.uniform(0.2, 0.75); z = rng_.uniform(0.25, 0.6); x = H.P(t, z).x
            obs.append(conform(f'Patch{side}{k}', H, x - 0.3, x + 0.3, z - 0.09, z + 0.09, side, M['patch'], 4, 2, 0.008))
    obs += net_pile('Net', -2.4, 0.2, zd(0.1), M, rng_)
    # SALLY on both bows (weathered white)
    NM = tmat('NameSally', lambda: name_arr('SALLY'), rough=0.6, alpha='MASK', png=True)
    for side in (1, -1):
        x0 = 0.95; obs.append(conform(f'Name{side}', H, x0, x0 + 1.35, zs(0.78) - 0.62, zs(0.78) - 0.28, side, NM, 14, 3, 0.014))
    return H, zd, zs, obs

def build_boat_old():
    reset(); seed(91); rng_ = np.random.default_rng(91); M = boat_mats((0.30, 0.55, 0.55), (0.86, 0.82, 0.70), 91)
    H, zd, zs, obs = build_sally(M, rng_)
    empty('DeckSpot', (-2.2, -0.4, zd(0.15))); empty('WheelSpot', (-1.4, 0.3, zd(0.35))); empty('BowTip', (3.45, 0, zs(1.0))); empty('SternTip', (-3.5, 0, zs(0)))
    parts = {}
    for o in obs: parts.setdefault(o.data.materials[0].name if o.data.materials else 'x', []).append(o)
    for k, v_ in parts.items(): join_group(f'Sally_{k}', v_)
    finish('bt2_boat_old')

def build_boat_broken():
    reset(); seed(92); rng_ = np.random.default_rng(92); M = boat_mats((0.30, 0.55, 0.55), (0.86, 0.82, 0.70), 91)
    H, zd, zs, obs = build_sally(M, rng_)
    # inner planking: the split exposes the inside of the hull, so give the skin + transom a back face set in by 4 cm
    INW = woodm('InnerWood', (0.34, 0.24, 0.15), 63, 0.3, 0.9, 0.7)
    for o in [o for o in obs if o.name in ('HullSkin', 'Transom')]:
        c = o.copy(); c.data = o.data.copy(); bpy.context.collection.objects.link(c); c.name = o.name + 'In'
        bm = bmesh.new(); bm.from_mesh(c.data); bm.normal_update()
        for v_ in bm.verts: v_.co -= v_.normal * 0.04
        bmesh.ops.reverse_faces(bm, faces=bm.faces); bm.to_mesh(c.data); bm.free()
        c.data.materials.clear(); c.data.materials.append(INW)
        for p_ in c.data.polygons: p_.material_index = 0
        obs.append(c)
    whole = join_group('Whole', obs)
    cut = lambda y, z: 0.15 + 0.28 * math.sin(y * 6.3 + 1.0) + 0.18 * math.sin(z * 9.1) + 0.12 * math.sin(y * 17 + z * 11)
    halves = {}
    for nm, keep in (('BowHalf', lambda c: c.x > cut(c.y, c.z)), ('Stern', lambda c: c.x <= cut(c.y, c.z))):
        o = whole.copy(); o.data = whole.data.copy(); bpy.context.collection.objects.link(o); o.name = nm
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f.calc_center_median())], context='FACES')
        bm.to_mesh(o.data); bm.free(); halves[nm] = o
    bpy.data.objects.remove(whole)
    # splintered plank ends sticking out of the break on both halves
    for nm, sgn in (('BowHalf', -1), ('Stern', 1)):
        sp = []
        for k in range(26):
            side = 1 if k % 2 else -1; z = rng_.uniform(-0.3, 1.05)
            x = cut(side * 1.1, z); y = side * max(H.y_at(x, z)[0] - 0.04, 0.05)
            L = rng_.uniform(0.2, 0.7)
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.06, radius2=0.004, depth=L, location=(x + sgn * L / 2, y, z))
            c = bpy.context.object; c.name = f'Splinter{nm}{k}'; c.rotation_euler = (rng_.normal(0, 0.15), sgn * PI / 2 + rng_.normal(0, 0.2), rng_.uniform(0, PI))
            c.data.materials.append(M['patch']); sp.append(c)
        for k in range(8):  # broken deck planks
            y = rng_.uniform(-0.9, 0.9); x = cut(y, zd(0.48)); L = rng_.uniform(0.3, 0.8)
            b = kbox(f'DeckEnd{nm}{k}', (L, 0.12, 0.03), (x + sgn * L / 2, y, zd(0.48) + 0.02), M['deck'], 0.005, 1); b.rotation_euler = (rng_.normal(0, 0.1), sgn * rng_.uniform(0.05, 0.35), rng_.normal(0, 0.2)); sp.append(b)
        g = join_group(nm + 'Splinters', sp)
        halves[nm + 'S'] = g
    # pose: bow half up on the rock (raised, listing), stern half tipped down into the water and flooded
    bow, bs, st, ss = halves['BowHalf'], halves['BowHalfS'], halves['Stern'], halves['SternS']
    pb = empty('BowHalfPivot', (0.4, 0, 0)); ps = empty('SternHalfPivot', (0.0, 0, 0))
    for o in (bow, bs): o.parent = pb; o.location = (-0.4, 0, 0)
    for o in (st, ss): o.parent = ps
    pb.location = (1.6, 0.4, 0.75); pb.rotation_euler = (0.32, -0.38, 0.25)
    ps.location = (-1.4, -0.6, -0.55); ps.rotation_euler = (-0.25, 0.42, -0.2)
    bow.name = 'BowHalf'; st.name = 'SternHalf'
    # flooded: a dark water plane inside the stern half is not needed (the sea covers it); debris floating
    for k in range(7):
        L = rng_.uniform(0.8, 1.8); o = kbox(f'Debris_Plank{k}', (L, 0.16, 0.04), (rng_.uniform(-6, 5), rng_.uniform(-4, 4), 0.02), M['hull'] if k % 2 else M['deck'], 0.006, 1)
        o.rotation_euler.z = rng_.uniform(0, PI); uvbox(o, 0.4)
    CRT = woodm('CrateWood', (0.55, 0.42, 0.28), 61, 0.35, 0.85)
    o = kbox('Debris_Crate', (0.7, 0.5, 0.45), (-3.6, 2.4, 0.05), CRT, 0.02, 1); o.rotation_euler = (0.15, 0.1, 0.7); uvbox(o, 1.2)
    empty('WreckSpot', (0, 0, 0)); empty('RockSpot', (2.2, 0.4, 0))
    finish('bt2_boat_broken')

# ====================================================================== trawler
def build_trawler():
    reset(); seed(93); rng_ = np.random.default_rng(93)
    M = boat_mats((0.86, 0.86, 0.84), (0.95, 0.95, 0.93), 93, neutral=True)
    S = smoothstep
    zd = lambda t: 1.15 + 0.45 * S(0.45, 1.0, t) ** 1.3
    zs = lambda t: zd(t) + 0.45
    zk = lambda t: -0.3 - 0.45 * S(0.0, 0.3, t) + 0.3 * S(0.75, 1.0, t)
    def w(t):
        if t < 0.4: return 1.7 - 0.25 * ((0.4 - t) / 0.4) ** 2
        return max(1.7 * max(0.0, 1 - ((t - 0.4) / 0.6) ** 2.0) ** 0.6, 0.0)
    H = Hull(10.0, w, zk, zs, zd, rake=0.25, flare=0.12); obs = []
    BOOTM = pmat('BootTop', (0.08, 0.08, 0.08), 0.6)
    zones = [(lambda t: 0.06, 3, 0, 'flat'), (lambda t: 0.22, 1, 1, 'flat'), (lambda t: zs(t), 9, 2, 'plank')]
    obs.append(H.outer('HullSkin', zones, [M['af'], BOOTM, M['hull']], ns=44))
    obs.append(H.transom('Transom', M['hull'])); obs.append(H.deck('Deck', M['deck']))
    obs += H.bulwark('Bulwark', M['hull'], M['cap'])
    for side in (1, -1):
        obs.append(H.rubrail(f'Rub{side}', zs(0.5) - 0.12, M['cap'], 0.06, 0.02, 0.97, side=side))
        obs.append(H.rubrail(f'Rub2{side}', 0.45, M['cap'], 0.05, 0.05, 0.9, side=side))
    obs.append(prism('Keel', [(-4.4, -0.7), (3.0, -0.75), (3.9, -0.5), (3.4, -1.15), (-3.6, -1.2), (-4.6, -0.95)], 0.2, M['cap']))
    # wheelhouse forward of mid-ship (CabinPaint, recolour slot), windows all round, a tar roof, a lamp mast
    CAB = tmat('CabinPaint', lambda: chipped((0.9, 0.9, 0.88), (0.9, 0.9, 0.88), 6, 94, 256, 0.82), key='trawlcab', rough=0.65)
    xc, d0 = 1.1, zd(0.6)
    o = box('Wheelhouse', (2.2, 2.0, 2.0), (xc, 0, d0 + 1.0), CAB, 0.04, 1); uvbox(o, 0.6); obs.append(o)
    o = box('WhRoof', (2.5, 2.3, 0.12), (xc, 0, d0 + 2.04), M['roof'], 0.03, 1); uvbox(o, 0.8); obs.append(o)
    for k, (dx, dy, sx, sy) in enumerate([(1.11, -0.5, 0.04, 0.7), (1.11, 0.5, 0.04, 0.7), (0.4, 1.01, 0.7, 0.04), (0.4, -1.01, 0.7, 0.04), (-0.5, 1.01, 0.6, 0.04), (-0.5, -1.01, 0.6, 0.04)]):
        obs.append(box(f'Pane{k}', (max(sx, 0.04), max(sy, 0.04), 0.65), (xc + dx, dy, d0 + 1.4), M['win'], 0.0, 1))
    obs.append(box('WhDoor', (0.05, 0.7, 1.5), (xc - 1.11, -0.4, d0 + 0.8), M['cap'], 0.01, 1))
    obs.append(wood_cyl('Mast', 0.1, 4.6, (xc + 0.2, 0, d0 + 2.1 + 2.3), M['cap']))
    obs.append(cyl('MastLampGlass', 0.09, 0.18, (xc + 0.2, 0.14, d0 + 4.1), lampglass(), 10))
    obs.append(rod('Yard', (xc + 0.2, -1.0, d0 + 3.6), (xc + 0.2, 1.0, d0 + 3.6), 0.04, M['cap'], 8))
    obs.append(rod('Derrick', (xc + 0.0, 0, d0 + 2.8), (-3.4, 0, d0 + 1.2), 0.07, M['cap'], 8))
    obs.append(tube('Fore', [(xc + 0.2, 0, d0 + 4.6), (4.7, 0, zs(1.0) + 0.1)], 0.014, M['iron'], 5))
    # working deck aft: net drum, gallows, fish boxes, a net pile
    dz = zd(0.15)
    o = cyl('Drum', 0.45, 1.6, (-2.0, 0, dz + 0.65), M['net'], 20); o.rotation_euler = (PI / 2, 0, 0); obs.append(o)
    for s in (-1, 1):
        obs.append(cyl(f'DrumEnd{s}', 0.6, 0.06, (-2.0, s * 0.82, dz + 0.65), M['iron'], 20, (PI / 2, 0, 0)))
        obs.append(kbox(f'DrumPost{s}', (0.12, 0.08, 0.7), (-2.0, s * 0.88, dz + 0.35), M['iron'], 0.01, 1))
    for s in (-1, 1):   # gallows: an inverted U at the stern quarters
        p = H.P(0.05, zs(0.05), s)
        obs.append(rod(f'GalA{s}', (p.x + 0.1, s * (abs(p.y) - 0.15), zd(0.05)), (p.x + 0.1, s * (abs(p.y) - 0.15), zd(0.05) + 2.0), 0.06, M['iron'], 8))
        obs.append(rod(f'GalB{s}', (p.x + 0.9, s * (abs(p.y) - 0.15), zd(0.12)), (p.x + 0.9, s * (abs(p.y) - 0.15), zd(0.12) + 2.0), 0.06, M['iron'], 8))
        obs.append(rod(f'GalT{s}', (p.x + 0.1, s * (abs(p.y) - 0.15), zd(0.05) + 2.0), (p.x + 0.9, s * (abs(p.y) - 0.15), zd(0.12) + 2.0), 0.06, M['iron'], 8))
    FB = tmat('FishBox', lambda: kf.tex_painted_planks(256, (0.20, 0.34, 0.52), (0.20, 0.34, 0.52), 3, 95), rough=0.7)
    for k, (x, y, zz) in enumerate([(-0.4, 1.0, 0), (-0.4, 0.4, 0), (-0.4, 0.7, 0.32), (-3.4, -0.8, 0)]):
        o = kbox(f'FishBox{k}', (0.6, 0.45, 0.3), (x, y, dz + 0.16 + zz), FB, 0.02, 1); o.rotation_euler.z = rng_.normal(0, 0.12); uvbox(o, 1.2); obs.append(o)
    obs += net_pile('Net', -3.2, 0.5, zd(0.05), M, rng_, 12, 0.55)
    for side in (1, -1):
        for t in (0.12, 0.88):
            p = H.P(t, zs(t), side); obs.append(cleat(f'Cleat{t}{side}', p.x, side * (abs(p.y) - 0.15), zd(t) + 0.02, M['iron']))
            obs.append(conform(f'Rust{t}{side}', H, p.x - 0.14, p.x + 0.14, zs(t) - 1.0, zs(t) - 0.02, side, M['rust'], 3, 4, 0.01))
        for k, t in enumerate((0.25, 0.45, 0.65)):
            p = H.P(t, zs(t) - 0.5, side)
            obs.append(torus(f'Tyre{side}{k}', 0.3, 0.11, (p.x, side * (abs(p.y) + 0.12), zs(t) - 0.55), M['tyre'], rot=(PI / 2, 0, 0), maj=18, mino=8))
            obs.append(rod(f'TyreRope{side}{k}', (p.x, side * (abs(p.y) + 0.1), zs(t) - 0.22), (p.x, side * (abs(p.y) - 0.05), zs(t) + 0.06), 0.02, M['rope'], 5))
    empty('DeckSpot', (-1.0, -0.6, zd(0.3))); empty('DeckSpot2', (-2.8, 0.6, zd(0.1))); empty('BowTip', (4.8, 0, zs(1.0))); empty('SternTip', (-5.0, 0, zs(0)))
    parts = {}
    for o in obs: parts.setdefault(o.data.materials[0].name if o.data.materials else 'x', []).append(o)
    for k, v_ in parts.items(): join_group(f'Trawler_{k}', v_)
    finish('bt2_trawler')

if __name__ == '__main__':
    for w_ in (sys.argv[1:] or ['boat_old', 'boat_broken', 'trawler']): globals()['build_' + w_]()
