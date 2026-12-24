# Harbour structures for boat2 -> assets/bt2_pier_seg.glb, bt2_pier_head.glb, bt2_quay.glb, bt2_quay_steps.glb, bt2_podium.glb
# Lake-era build (waterfront.py dock, scaled up): plank-by-plank timber with the lake wood texture (weather 0.45),
# bevelled beams, piles with a dark wet band + green weed + barnacles from the water down, cross bracing, iron cleats,
# squat bollards, iron ladders, fender tyres; granite quay with wet band, weed and iron rings.
# Axes (Blender Z up; glTF: Blender +Y = three -Z). WATER at z = 0, the deck / quay top at z = 1.6.
#   bt2_pier_seg   8 wide (x -4..4) x 4 long; runs from y 0 (SegStart, land side) to y 4 (SegEnd, toward the sea =
#                  three -Z). Chain copies every 4 u. Empties SegStart SegEnd LampSpot BuoySpot TyreSide (-X side).
#   bt2_pier_head  16 wide (x -8..8) x 7 deep, y 0 (joins the last segment) .. 7 (the sea end). Empties: MoorBollard,
#                  NewBoatMoor (boat origin alongside the east face), EdgeSpot, SplashSpot, MayorSpot, DanielSpot,
#                  PodiumSpot, LampSpotSW, LampSpotSE, CrowdMin, CrowdMax.
#   bt2_quay       20 u module along x (x -10..10): wall face at y 0 facing the sea (+Y), cobbled apron to y -10,
#                  granite coping, iron rings, an iron railing. bt2_quay_steps: same with a stone stair down to the water.
#   bt2_podium     the mayor's stand: 2 fish crates + plank top (1.6 x 1.0, 0.9 high), green cloth with gold fringe,
#                  brass hand rail at the front (-Y = the crowd side when placed facing +Z). Empty Top.
# Run: cd /home/user/j/shorts/boat2 && python3 src/models/bt2_harbour.py [pier_seg pier_head quay podium]
from bt2kit import *

TOP = 1.6; PT = 0.11

def mats():
    M = {}
    M['plank'] = woodm('Plank', (0.52, 0.38, 0.25), 4, 0.45, 0.85, 0.5)
    M['plank2'] = woodm('PlankNew', (0.60, 0.44, 0.28), 14, 0.15, 0.8, 0.55)          # replaced boards: fresher tone
    M['post'] = woodm('Post', (0.34, 0.24, 0.15), 5, 0.3, 0.85, 0.7)
    M['beam'] = woodm('Rail', (0.45, 0.30, 0.17), 6, 0.2, 0.75)
    M['iron'] = metal('Iron', (0.07, 0.07, 0.08), 0.5, 0.7)
    M['rust'] = pmat('Rust', (0.22, 0.10, 0.05), 0.85)
    M['rope'] = ropem('Rope', (0.50, 0.40, 0.26))
    M['tyre'] = pmat('Tyre', (0.03, 0.03, 0.03), 0.8)
    M['pile'] = tmat('PileWet', pile_tex, rough=0.6)
    M['barn'] = pmat('Barnacle', (0.55, 0.52, 0.46), 0.9)
    return M

def pile_tex(Wt=256, Ht=512):
    """a pile's full height, v 0 = z -3 .. v 1 = z 1.4: dry weathered wood above, a dark wet band, green weed / algae
    from the waterline down, barnacle speckle, darker deep below."""
    yy, xx = np.mgrid[0:Ht, 0:Wt]; v = 1 - yy / Ht; z = -3 + 4.4 * v
    wood = wood_arr((0.34, 0.24, 0.15), 21, 512, 0.9, 0.35)[:Ht, :Wt].transpose(1, 0, 2) if False else np.rot90(wood_arr((0.34, 0.24, 0.15), 21, 512, 0.9, 0.35), 1)[:Ht, :Wt]
    g = fbm(512, 3, (8, 16, 32, 64))[:Ht, :Wt]
    wet = np.clip((0.55 - z) / 0.5, 0, 1)                    # wet from 0.55 down
    col = wood * (1 - 0.55 * wet[..., None])
    weed = np.clip((0.05 - z) / 0.3, 0, 1) * np.clip((z + 1.6) / 0.6, 0, 1) * (0.5 + 0.7 * g)
    col = col * (1 - weed[..., None] * 0.8) + np.array([0.13, 0.22, 0.08])[None, None] * weed[..., None] * 0.8
    deep = np.clip((-0.8 - z) / 1.2, 0, 1); col = col * (1 - 0.5 * deep[..., None]) + np.array([0.05, 0.10, 0.09]) * 0.5 * deep[..., None]
    r = np.random.default_rng(4); sp = (r.random((Ht, Wt)) > 0.965) & (z < 0.15) & (z > -0.9)
    col[sp] = col[sp] * 0.3 + np.array([0.62, 0.60, 0.54]) * 0.7
    return np.clip(col, 0, 1)

def pile(name, x, y, r, ztop, M, zbot=-3.0, wrap=False, barn=True):
    o = cyl(name, r, ztop - zbot, (x, y, (ztop + zbot) / 2), M['pile'], 18, bevel=0.03)
    # v from z (-3 .. 1.4), u around
    me = o.data; lay = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co
            lay.data[li].uv = ((math.atan2(c.y - y, c.x - x) / (2 * PI)) * 1.0, (c.z + 3) / 4.4)
    cyl(name + 'Cap', r * 0.95, 0.05, (x, y, ztop + 0.02), M['post'], 18, bevel=0.015)
    if wrap: rope_wrap(name + 'Rope', x, y, ztop - 0.25, r, M['rope'], 3, 0.04)
    if barn:
        for k in range(int(RNG.integers(5, 10))):
            a = RNG.uniform(0, 2 * PI); z = RNG.uniform(-0.6, 0.05)
            ico(f'{name}B{k}', RNG.uniform(0.03, 0.06), (x + math.cos(a) * r, y + math.sin(a) * r, z), M['barn'], (1, 1, 0.6), 1)
    return o

def cleat(name, x, y, z, M, rz=0.0):
    obs = [kbox(f'{name}_b', (0.12, 0.16, 0.06), (x, y, z + 0.03), M['iron'], 0.015, 2)]
    for dy in (-0.06, 0.06): obs.append(kbox(f'{name}_l', (0.07, 0.05, 0.07), (x, y + dy, z + 0.09), M['iron'], 0.012, 2))
    obs.append(kbox(f'{name}_h', (0.08, 0.44, 0.06), (x, y, z + 0.15), M['iron'], 0.025, 3))
    g = join_group(name, obs)
    if rz:
        for v_ in g.data.vertices:
            dx, dy = v_.co.x - x, v_.co.y - y; v_.co.x = x + dx * math.cos(rz) - dy * math.sin(rz); v_.co.y = y + dx * math.sin(rz) + dy * math.cos(rz)
    return g

def bollard(name, x, y, z, M, r=0.2, h=0.55):
    o = wood_cyl(name, r, h, (x, y, z + h / 2), M['post'])
    cyl(name + 'Top', r * 1.08, 0.06, (x, y, z + h + 0.02), M['iron'], 16, bevel=0.02)
    cyl(name + 'Band', r * 1.03, 0.05, (x, y, z + h * 0.35), M['iron'], 16)
    return o

def ladder(name, x, y, M, face=1, ztop=TOP, zbot=-1.0):
    """iron ladder on an edge: rails down to below the water, grab hoops above the deck; face +1 = on the +X side."""
    lw = 0.26; out = 0.1 * face
    for s in (-1, 1):
        rod(f'{name}R{s}', (x + out, y + s * lw, zbot), (x + out, y + s * lw, ztop + 0.7), 0.03, M['iron'], 10)
        rod(f'{name}G{s}', (x + out, y + s * lw, ztop + 0.7), (x - 0.35 * face, y + s * lw, ztop + 0.7), 0.03, M['iron'], 10)
        rod(f'{name}F{s}', (x - 0.35 * face, y + s * lw, ztop + 0.7), (x - 0.35 * face, y + s * lw, ztop), 0.03, M['iron'], 10)
    for k in range(int((ztop - zbot) / 0.3)):
        z = ztop - 0.25 - k * 0.3; rod(f'{name}Rung{k}', (x + out, y - lw, z), (x + out, y + lw, z), 0.026, M['iron'], 8)
    for z in (ztop - 0.35, 0.3): kbox(f'{name}Br{z}', (abs(out) + 0.12, 0.08, 0.05), (x + out / 2, y, z), M['iron'], 0.01, 1)

def tyre(name, x, y, z, M, face=-1):
    o = torus(name, 0.3, 0.12, (x, y, z), M['tyre'], rot=(0, PI / 2, 0), maj=20, mino=8)
    rod(name + 'Rope', (x, y, z + 0.38), (x - 0.15 * face, y, TOP + 0.05), 0.02, M['rope'], 5)
    return o

def deck_span(prefix, x0, x1, y0, y1, M, across=True, pitch=0.38, kerb=True, nails=True):
    """planks laid across (along x) between y0..y1 (or along y if across=False), stringers below, kerbs on the long edges."""
    if across:
        n = int(round((y1 - y0) / pitch))
        for i in range(n):
            y = y0 + (y1 - y0) * (i + 0.5) / n; l = (x1 - x0) + RNG.uniform(-0.05, 0.05); xo = RNG.uniform(-0.03, 0.03)
            m = M['plank2'] if RNG.random() < 0.1 else M['plank']
            o = plank(f'{prefix}P{i}', (l, (y1 - y0) / n - 0.035, PT), ((x0 + x1) / 2 + xo, y, TOP - PT / 2 + RNG.uniform(-0.006, 0.006)), m, 0.02, long_axis=0)
            if nails:
                for xs in np.linspace(x0 + 0.35, x1 - 0.35, 5):
                    for dy in (-0.09, 0.09): cyl(f'{prefix}N{i}{xs:.1f}{dy}', 0.018, 0.012, (xs, y + dy, TOP + 0.002), M['iron'], 6)
        for k, xs in enumerate(np.linspace(x0 + 0.4, x1 - 0.4, 5)):
            plank(f'{prefix}Str{k}', (0.2, y1 - y0, 0.34), (xs, (y0 + y1) / 2, TOP - PT - 0.17), M['post'], 0.03, long_axis=1)
        if kerb:
            for s, x in (('L', x0 + 0.1), ('R', x1 - 0.1)):
                plank(f'{prefix}Kerb{s}', (0.2, y1 - y0, 0.2), (x, (y0 + y1) / 2, TOP + 0.1), M['beam'], 0.03, long_axis=1)
                plank(f'{prefix}Fascia{s}', (0.1, y1 - y0, 0.4), (x + (-0.15 if s == 'L' else 0.15), (y0 + y1) / 2, TOP - 0.2), M['beam'], 0.02, long_axis=1)
    else:
        n = int(round((x1 - x0) / pitch))
        for i in range(n):
            x = x0 + (x1 - x0) * (i + 0.5) / n; l = (y1 - y0) + RNG.uniform(-0.04, 0.04)
            m = M['plank2'] if RNG.random() < 0.1 else M['plank']
            plank(f'{prefix}P{i}', ((x1 - x0) / n - 0.035, l, PT), (x, (y0 + y1) / 2 + RNG.uniform(-0.03, 0.03), TOP - PT / 2 + RNG.uniform(-0.006, 0.006)), m, 0.02, long_axis=1)
            if nails:
                for ys in np.linspace(y0 + 0.35, y1 - 0.35, 4):
                    for dx in (-0.09, 0.09): cyl(f'{prefix}N{i}{ys:.1f}{dx}', 0.018, 0.012, (x + dx, ys, TOP + 0.002), M['iron'], 6)
        for k, ys in enumerate(np.linspace(y0 + 0.4, y1 - 0.4, 4)):
            plank(f'{prefix}Str{k}', (x1 - x0, 0.2, 0.34), ((x0 + x1) / 2, ys, TOP - PT - 0.17), M['post'], 0.03, long_axis=0)

def bent(prefix, xs, y, M, wraps=()):
    """a row of piles across the pier at y with a cap beam and X bracing between neighbours (above and below water)."""
    cap = TOP - PT - 0.34
    plank(f'{prefix}Cap', (xs[-1] - xs[0] + 0.8, 0.32, 0.3), ((xs[0] + xs[-1]) / 2, y, cap - 0.15), M['post'], 0.03, long_axis=0)
    for k, x in enumerate(xs): pile(f'{prefix}Pile{k}', x, y, 0.225, cap - 0.05, M, wrap=k in wraps)
    for a, b in zip(xs, xs[1:]):
        for sgn, dy in ((1, 0.27), (-1, -0.27)):
            z0, z1 = -0.9, cap - 0.4
            beam(f'{prefix}Br{a:.0f}{sgn}', (a + 0.2, y + dy, z0 if sgn > 0 else z1), (b - 0.2, y + dy, z1 if sgn > 0 else z0), 0.1, 0.2, M['post'])
        beam(f'{prefix}Wale{a:.0f}', (a, y + 0.3, -0.2), (b, y + 0.3, -0.2), 0.12, 0.22, M['post'])

def joined_export(name, keep_empties=True):
    """join all meshes by material (fewer draw calls), keep empties, export."""
    by = {}
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
        mm = o.data.materials[0].name if len(o.data.materials) else 'none'
        by.setdefault(mm, []).append(o)
    for mm, obs in by.items(): join_group(f'{name}_{mm}', obs)
    finish(name)

# ====================================================================== pier segment
def build_pier_seg():
    reset(); seed(41); M = mats()
    deck_span('D', -4, 4, 0, 4, M)
    bent('B', [-3.8, 0.0, 3.8], 2.0, M, wraps=(0,))
    # longitudinal wales under the deck edges (tie the bents together; read from the water)
    for s in (-1, 1): beam(f'Wale{s}', (s * 3.8, 0, 0.6), (s * 3.8, 4, 0.6), 0.14, 0.24, M['post'])
    cleat('CleatW', -3.75, 1.0, TOP + 0.2, M, PI / 2 * 0); cleat('CleatE', 3.75, 3.0, TOP + 0.2, M)
    bollard('Bollard', -3.55, 3.2, TOP, M)
    for k, y in enumerate((0.9, 3.1)): tyre(f'Tyre{k}', -4.35, y, 0.85, M, -1)
    empty('SegStart', (0, 0, TOP)); empty('SegEnd', (0, 4, TOP)); empty('LampSpot', (3.62, 1.8, TOP + 0.2)); empty('BuoySpot', (-3.55, 1.9, TOP + 0.2))
    empty('TyreSide', (-4.35, 2.0, 0.85))
    joined_export('bt2_pier_seg')

def build_pier_seg_ladder():
    """variant with an iron ladder on each side (for the throw / the climb out)."""
    reset(); seed(43); M = mats()
    deck_span('D', -4, 4, 0, 4, M)
    bent('B', [-3.8, 0.0, 3.8], 2.0, M, wraps=(2,))
    for s in (-1, 1): beam(f'Wale{s}', (s * 3.8, 0, 0.6), (s * 3.8, 4, 0.6), 0.14, 0.24, M['post'])
    ladder('LadW', -4.15, 3.0, M, -1); ladder('LadE', 4.15, 1.0, M, 1)
    cleat('CleatE', 3.75, 3.0, TOP + 0.2, M); bollard('Bollard', -3.55, 1.0, TOP, M)
    empty('SegStart', (0, 0, TOP)); empty('SegEnd', (0, 4, TOP)); empty('LampSpot', (3.62, 2.6, TOP + 0.2)); empty('BuoySpot', (-3.55, 2.2, TOP + 0.2))
    joined_export('bt2_pier_seg_ladder')

# ====================================================================== pier head
def build_pier_head():
    reset(); seed(47); M = mats()
    deck_span('D', -8, 8, 0, 7, M, across=False)
    # kerbs round the three sea sides + the two short land-side returns beyond the pier width
    plank('KerbS', (16, 0.22, 0.2), (0, 6.9, TOP + 0.1), M['beam'], 0.03, long_axis=0)
    plank('FasciaS', (16.2, 0.1, 0.42), (0, 7.05, TOP - 0.2), M['beam'], 0.02, long_axis=0)
    for s in (-1, 1):
        plank(f'Kerb{s}', (0.22, 7.0, 0.2), (s * 7.9, 3.5, TOP + 0.1), M['beam'], 0.03, long_axis=1)
        plank(f'Fascia{s}', (0.1, 7.2, 0.42), (s * 8.05, 3.5, TOP - 0.2), M['beam'], 0.02, long_axis=1)
        plank(f'KerbN{s}', (3.9, 0.22, 0.2), (s * 6.0, 0.1, TOP + 0.1), M['beam'], 0.03, long_axis=0)
        plank(f'FasciaN{s}', (4.0, 0.1, 0.42), (s * 6.0, -0.05, TOP - 0.2), M['beam'], 0.02, long_axis=0)
    for y in (0.5, 3.5, 6.6):
        bent(f'B{y:.0f}', [-7.6, -3.8, 0.0, 3.8, 7.6], y, M, wraps=(0, 4) if y > 6 else ())
    for s in (-1, 1):
        for x in (-7.6, -3.8, 0, 3.8, 7.6): beam(f'Wale{s}{x:.0f}', (x, 0.5, 0.6), (x, 6.6, 0.6), 0.14, 0.24, M['post']) if abs(x) == 7.6 else None
    # mooring: the bollard + cleat where the new boat is tied (east side, land end), cleats round the edge
    bollard('MoorBollardMesh', 7.4, 0.42, TOP, M, 0.24, 0.62)
    cleat('MoorCleat', 7.75, 1.6, TOP + 0.2, M)
    for (x, y, rz) in ((-7.75, 2.0, 0), (-7.75, 5.4, 0), (7.75, 5.4, 0), (-4.5, 6.85, PI / 2), (3.0, 6.85, PI / 2)): cleat(f'Cl{x}{y}', x, y, TOP + 0.2, M, rz)
    bollard('BollardSW', -7.3, 6.5, TOP, M); bollard('BollardSE', 7.3, 6.5, TOP, M)
    ladder('LadE', 8.15, 4.2, M, 1); ladder('LadW', -8.15, 3.0, M, -1)
    for k, y in enumerate((1.2, 2.8, 4.8)): tyre(f'TyreE{k}', 8.4, y, 0.8, M, 1)
    for k, y in enumerate((1.5, 4.5)): tyre(f'TyreW{k}', -8.4, y, 0.8, M, -1)
    # a coil of rope and a heap of net by the bollard
    for i in range(4): torus(f'Coil{i}', 0.34 - i * 0.06, 0.04, (6.4, 0.9, TOP + 0.04 + i * 0.07), M['rope'], maj=24, mino=6)
    E = {'MoorBollard': (7.4, 0.42, TOP + 0.6), 'NewBoatMoor': (10.6, 3.5, 0.0), 'EdgeSpot': (5.0, 6.75, TOP), 'SplashSpot': (5.5, 10.2, 0.0),
         'MayorSpot': (0.0, 5.8, TOP + 0.9), 'PodiumSpot': (0.0, 5.8, TOP), 'DanielSpot': (2.2, 2.8, TOP), 'LampSpotSW': (-7.45, 6.45, TOP + 0.2),
         'LampSpotSE': (7.45, 6.45, TOP + 0.2), 'CrowdMin': (-3.6, -14.0, TOP), 'CrowdMax': (3.6, 2.0, TOP)}
    for k, p in E.items(): empty(k, p)
    joined_export('bt2_pier_head')

# ====================================================================== quay
def ashlar_tex(Wt=1024, Ht=640):
    """granite quay face, 4 u wide x 2.6 tall (z -1.0 .. 1.6): ashlar courses, dark wet band below 0.45, green weed and
    barnacles from the waterline down, rust streaks under the rings, a lighter dry top."""
    r = np.random.default_rng(9); yy, xx = np.mgrid[0:Ht, 0:Wt]; v = 1 - yy / Ht; z = -1.0 + 2.6 * v
    a = np.zeros((Ht, Wt, 3)); rows = 5; rh = Ht / rows
    for k in range(rows):
        y0 = int(Ht - (k + 1) * rh); y1 = int(Ht - k * rh); x = -r.uniform(0, 200)
        while x < Wt:
            w_ = r.uniform(150, 280); tone = r.uniform(0.82, 1.12); hue = r.uniform(-0.03, 0.03)
            c = np.array([0.50 + hue, 0.50, 0.49 - hue]) * tone
            xa, xb = int(max(0, x)), int(min(Wt, x + w_)); a[y0:y1, xa:xb] = c; a[y0:y1, max(0, xa):max(0, xa) + 4] *= 0.35
            x += w_
        a[y0:y0 + 5] *= 0.35
    g = fbm(1024, 12, (8, 16, 32, 64, 128))[:Ht, :Wt]; speck = r.random((Ht, Wt))
    a = a * (0.78 + 0.35 * g)[..., None] * (1 - 0.12 * (speck > 0.9))[..., None]
    wet = np.clip((0.5 - z) / 0.4, 0, 1); a = a * (1 - 0.5 * wet[..., None])
    weed = np.clip((0.12 - z) / 0.25, 0, 1) * (0.4 + 0.8 * g)
    a = a * (1 - 0.75 * weed[..., None]) + np.array([0.12, 0.20, 0.07]) * 0.75 * weed[..., None]
    sp = (speck > 0.975) & (z < 0.15) & (z > -0.7); a[sp] = a[sp] * 0.3 + np.array([0.6, 0.58, 0.52]) * 0.7
    for xr in (0.25, 0.75):   # rust streaks below the two rings
        cx = int(xr * Wt); L = int(r.uniform(90, 170))
        y0 = int(Ht * (1 - (1.3 + 1.0) / 2.6)); m = np.zeros((Ht, Wt)); m[y0:y0 + L, cx - 6:cx + 6] = np.linspace(0.8, 0, L)[:, None]
        m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32) / 255
        a = a * (1 - 0.5 * m[..., None]) + np.array([0.35, 0.16, 0.06]) * 0.5 * m[..., None]
    return np.clip(a, 0, 1)

def build_quay(steps=False, open_=False):
    reset(); seed(53 if steps else (55 if open_ else 51)); M = mats()
    FACE = tmat('QuayStone', ashlar_tex, rough=0.75)
    COPE = tmat('Coping', lambda: stone_tex((0.62, 0.61, 0.58), 3, 256, 10), rough=0.8)
    COB = tmat('Cobble', lambda: np.asarray(Image.open(os.path.join(ROOT, 'textures', 'cobble_col.jpg')).convert('RGB').resize((512, 512))).astype(np.float32) / 255, key='cobble', rough=0.95)
    L = 20.0
    # wall face (y 0, facing +Y = the sea), v by height (texture covers z -1 .. 1.6, 4 u per tile)
    wf = grid('QuayFace', 40, 4, lambda u, v: (-L / 2 + L * u, 0.0, -1.0 + 2.45 * v), FACE, lambda u, v: (u * L / 4, v * 2.45 / 2.6))
    for p in wf.data.polygons: p.flip()
    # coping stones (slightly proud), each its own bevelled block
    x = -L / 2; k = 0
    while x < L / 2 - 0.01:
        wd = min(RNG.uniform(1.1, 1.7), L / 2 - x); o = box(f'Cope{k}', (wd - 0.03, 0.75, 0.22), (x + wd / 2, -0.3, TOP - 0.1), COPE, 0.04, 2); uvbox(o, 0.6, (RNG.uniform(0, 1), 0)); x += wd; k += 1
    # cobbled apron to y -10 with a drain gutter along y -9
    ap = grid('Apron', 20, 10, lambda u, v: (-L / 2 + L * u, -0.65 - 9.35 * v, TOP), COB, lambda u, v: (u * L * 0.9, v * 9.35 * 0.9))
    for p in ap.data.polygons: p.flip()
    if any(p.normal.z < 0 for p in ap.data.polygons):
        for p in ap.data.polygons: p.flip()
    box('Gutter', (L, 0.35, 0.06), (0, -9.0, TOP - 0.01), metal('GutterIron', (0.12, 0.12, 0.13), 0.55, 0.5), 0.01, 1)
    for gx in np.arange(-L / 2 + 0.2, L / 2, 0.18): box(f'Grate{gx:.2f}', (0.04, 0.33, 0.02), (gx, -9.0, TOP + 0.03), M['iron'], 0.0, 1)
    # under the coping: the wall's top edge return, and the body down to the sea bed (hidden)
    box('WallBody', (L, 0.6, 3.0), (0, -0.32, TOP - 1.7), FACE, 0.0, 1); uvbox(bpy.context.object, 0.25)
    # iron mooring rings on the coping face
    for xr in (-L / 2 + 5, L / 2 - 5, -L / 2 + 15 if not steps else -1e9):
        if xr < -100: continue
        box(f'RingPlate{xr}', (0.24, 0.05, 0.24), (xr, 0.03, TOP - 0.45), M['iron'], 0.02, 1)
        torus(f'Ring{xr}', 0.17, 0.028, (xr, 0.09, TOP - 0.62), M['iron'], rot=(PI / 2, 0, 0), maj=18, mino=6)
    # bollards on the coping
    for bx_ in (-L / 2 + 2.5, L / 2 - 2.5): bollard(f'QB{bx_}', bx_, -0.35, TOP, M, 0.22, 0.5)
    if steps:
        # a flight of granite steps down into the water along the face, x 2..9 (rowboats tie here): solid blocks
        n = 9; WET = tmat('StepWet', lambda: stone_tex((0.26, 0.30, 0.22), 5, 256, 10), rough=0.4)
        for i in range(n):
            top = TOP - (i + 1) * (TOP + 0.6) / n + 0.2
            o = box(f'Step{i}', (7.0, 0.42, top + 1.0), (5.5, 0.21 + i * 0.4, (top - 1.0) / 2), WET if top < 0.35 else COPE, 0.03, 2); uvbox(o, 0.6, (RNG.uniform(0, 1), 0))
        sw = prism('StairWall', [(0.0, TOP + 0.05), (0.0, -1.0), (n * 0.4 + 0.2, -1.0), (n * 0.4 + 0.2, -0.45)], 0.4, FACE)
        sw.rotation_euler = (0, 0, PI / 2); sw.location = (9.2, 0.0, 0); uvbox(sw, 0.3)
        # an iron handrail down the stair
        for k in range(5):
            y = 0.2 + k * (n * 0.4 - 0.4) / 4; z = TOP + 0.9 - k * (TOP + 0.4) / 4
            rod(f'HRpost{k}', (9.0, y, z - 0.9 - 0.0), (9.0, y, z), 0.03, M['iron'], 8)
        rod('HRrail', (9.0, 0.2, TOP + 0.9), (9.0, n * 0.4 - 0.2, 0.5), 0.035, M['iron'], 8)
        # railing on the rest of the open edge
        rail_x = (-L / 2 + 0.3, 1.6)
        empty('StepsTop', (5.5, 0.1, TOP)); empty('StepsBottom', (5.5, n * 0.4 - 0.2, 0.0))
    elif open_:
        rail_x = None  # the pier root: rails both sides of an opening x -4.6 .. 4.6
    else:
        rail_x = (-L / 2 + 6.5, L / 2 - 0.3)
    # iron railing: posts every 1.5, top rail + middle rail
    runs = [(-L / 2 + 0.3, -4.6), (4.6, L / 2 - 0.3)] if open_ else [rail_x]
    for ri, (x0, x1) in enumerate(runs):
        xs = list(np.arange(x0, x1 + 0.01, 1.5))
        if xs[-1] < x1 - 0.2: xs.append(x1)
        for k, x in enumerate(xs):
            rod(f'RP{ri}_{k}', (x, -0.5, TOP + 0.2), (x, -0.5, TOP + 1.1), 0.035, M['iron'], 8)
            cyl(f'RPf{ri}_{k}', 0.07, 0.06, (x, -0.5, TOP + 0.23), M['iron'], 10)
            ico(f'RPk{ri}_{k}', 0.05, (x, -0.5, TOP + 1.14), M['iron'])
        rod(f'RTop{ri}', (x0, -0.5, TOP + 1.08), (xs[-1], -0.5, TOP + 1.08), 0.03, M['iron'], 8)
        rod(f'RMid{ri}', (x0, -0.5, TOP + 0.65), (xs[-1], -0.5, TOP + 0.65), 0.022, M['iron'], 8)
    empty('ModStart', (-L / 2, 0, TOP)); empty('ModEnd', (L / 2, 0, TOP))
    joined_export('bt2_quay_steps' if steps else ('bt2_quay_open' if open_ else 'bt2_quay'))

# ====================================================================== podium
def build_podium():
    reset(); seed(61); M = mats()
    CR = woodm('CrateWood', (0.55, 0.42, 0.28), 61, 0.35, 0.85)
    CRD = woodm('CrateDark', (0.40, 0.30, 0.20), 62, 0.3, 0.85)
    STEN = tmat('CrateStencil', lambda: stencil_tex('HARBOUR FISH CO.'), rough=0.85)
    CLOTH = tmat('PodiumCloth', lambda: tex_canvas((0.26, 0.47, 0.33), 256, 3), key='podcloth', rough=0.9)
    GOLD = pmat('Fringe', (0.75, 0.55, 0.18), 0.5, 0.3)
    BRASS = metal('Brass', (0.80, 0.58, 0.24), 0.32, 0.65)
    W, D = 1.6, 1.0
    def crate(z0, h, k):
        for s in (-1, 1):
            for j in range(3):
                plank(f'C{k}S{s}{j}', (W, 0.04, h / 3 - 0.02), (0, s * D / 2, z0 + h / 6 + j * h / 3), CR, 0.01, long_axis=0)
                plank(f'C{k}E{s}{j}', (0.04, D - 0.04, h / 3 - 0.02), (s * W / 2, 0, z0 + h / 6 + j * h / 3), CR, 0.01, long_axis=1)
            for x in (-W / 2 + 0.04, W / 2 - 0.04):
                plank(f'C{k}Post{s}{x:.1f}', (0.07, 0.07, h), (x, s * (D / 2 - 0.04), z0 + h / 2), CRD, 0.01, long_axis=2)
        decal(f'C{k}Sten', rect(1.1, 0.16), STEN, (0, -D / 2 - 0.022, z0 + h * 0.55))
    crate(0.0, 0.4, 0); crate(0.4, 0.4, 1)
    for j in range(5): plank(f'Top{j}', (W + 0.12, (D + 0.12) / 5 - 0.02, 0.05), (0, -(D + 0.12) / 2 + (j + 0.5) * (D + 0.12) / 5, 0.825), CRD, 0.012, long_axis=0)
    # the cloth draped over the front and the two ends (hangs to 0.25 above the deck), gold fringe
    def drape(name, w, h, loc, rz):
        o = grid(name, 16, 8, lambda u, v: ((u - 0.5) * w, 0.015 * math.sin(u * 25) * v, -h * v), CLOTH, lambda u, v: (u * w, v * h))
        o.location = loc; o.rotation_euler.z = rz; return o
    drape('ClothF', W + 0.14, 0.55, (0, -(D + 0.14) / 2, 0.85), 0)
    for s in (-1, 1): drape(f'ClothE{s}', D + 0.14, 0.55, (s * (W + 0.14) / 2, 0, 0.85), s * PI / 2)
    o = grid('ClothTop', 8, 4, lambda u, v: ((u - 0.5) * (W + 0.16), (v - 0.5) * (D + 0.16), 0.855), CLOTH, lambda u, v: (u, v))
    for k in range(40):
        x = -(W + 0.14) / 2 + (k + 0.5) * (W + 0.14) / 40; rod(f'Fr{k}', (x, -(D + 0.16) / 2, 0.3), (x, -(D + 0.16) / 2, 0.24), 0.008, GOLD, 4)
    rod('FringeBand', (-(W + 0.14) / 2, -(D + 0.16) / 2, 0.3), ((W + 0.14) / 2, -(D + 0.16) / 2, 0.3), 0.015, GOLD, 6)
    # the town crest on the front cloth: a gold anchor in a ring
    CREST = tmat('PodiumCrest', crest_tex, rough=0.8, alpha='MASK', png=True)
    decal('Crest', rect(0.46, 0.46), CREST, (0, -(D + 0.14) / 2 - 0.006, 0.55))
    empty('Top', (0, 0.1, 0.86))
    joined_export('bt2_podium')

def crest_tex(S=256):
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(img); g = (214, 168, 70, 255)
    d.ellipse((10, 10, S - 10, S - 10), outline=g, width=12)
    c = S // 2; d.ellipse((c - 18, 46, c + 18, 82), outline=g, width=9)           # the ring at the top
    d.rectangle((c - 7, 80, c + 7, 196), fill=g); d.rectangle((c - 46, 100, c + 46, 112), fill=g)  # shank, stock
    d.arc((c - 70, 120, c + 70, 214), 20, 160, fill=g, width=13)                   # the arms
    for sx in (-1, 1): d.polygon([(c + sx * 66, 150), (c + sx * 82, 176), (c + sx * 50, 172)], fill=g)  # flukes
    return np.asarray(img).astype(np.float32) / 255

def stencil_tex(text, W=512, H=80):
    a = wood_arr((0.55, 0.42, 0.28), 61, 512)[:H, :W]
    img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    draw_center(d, text, F_SANS, W / 2, H / 2, W * 0.9, H * 0.6, (40, 30, 24))
    b = to_arr(img); g = fbm(512, 8, (16, 32))[:H, :W]
    return np.clip(a * (1 - 0) * 0 + b * (0.9 + 0.15 * g)[..., None], 0, 1)

if __name__ == '__main__':
    which = sys.argv[1:] or ['pier_seg', 'pier_seg_ladder', 'pier_head', 'quay', 'quay_steps', 'podium']
    for w_ in which:
        if w_ == 'quay': build_quay(False)
        elif w_ == 'quay_open': build_quay(False, True)
        elif w_ == 'quay_steps': build_quay(True)
        else: globals()['build_' + w_]()
