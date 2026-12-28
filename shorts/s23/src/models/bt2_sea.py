# boat2 open-sea pieces (docs/ASSETS.md 4.7). Water at z 0. Run: python3 bt2_sea.py [sea_rocks breakwater lighthouse]
#   bt2_sea_rocks   black wet basalt: three clusters RockS (2 u), RockM (5 u), RockL (12 u across) side by side along X
#                   (x -12 / 0 / +14), each its own node so the set can place them one by one; a pale barnacle and green
#                   weed band at the waterline, glossy wet tops; FloatFoam rings at z 0.02 round each (alpha).
#   bt2_breakwater  one 20 u module along X (x -10..10): big stone blocks, a 3 u walkway on top at z 2.2, an iron rail on
#                   the harbour side (+Y = three -Z... see the set), rock armour tumbling into the sea on the -Y side
#                   (three +Z). Empties ModStart ModEnd, WalkY.
#   bt2_lighthouse  14 u white tapered tower with two red bands on a stone plinth, black iron gallery and railing,
#                   lantern room with glazing bars and a LampGlass lamp, a door with a LampGlass lamp, a keeper's hut.
#                   Origin at the plinth foot (stands on the breakwater top, z 0 = the walkway). Empties Lamp, DoorLamp.
from bt2kit import *
import bmesh

def basalt_arr(S=512, sd=1):
    g = fbm(S, sd, (8, 16, 32, 64, 128)); g2 = fbm(S, sd + 5, (32, 64, 128))
    a = np.array([0.06, 0.065, 0.07])[None, None] * (0.7 + 0.7 * g[..., None]) + 0.05 * (g2[..., None] > 0.75)
    return np.clip(a, 0, 1)

def band_arr(S=512, sd=2):
    """vertical gradient for the waterline band: v 0 = under water (dark green weed), 0.5 barnacle pale, 1 = black rock"""
    v = np.linspace(0, 1, S)[::-1][:, None] * np.ones((1, S)); g = fbm(S, sd, (16, 32, 64))
    weed = np.array([0.10, 0.16, 0.06]); barn = np.array([0.55, 0.54, 0.48]); rock = np.array([0.07, 0.075, 0.08])
    k1 = np.clip((v - 0.25 + 0.1 * g) / 0.15, 0, 1); k2 = np.clip((v - 0.62 + 0.12 * g) / 0.12, 0, 1)
    a = weed * (1 - k1[..., None]) + barn * k1[..., None]; a = a * (1 - k2[..., None]) + rock * k2[..., None]
    sp = fbm(S, sd + 3, (64, 128)) > 0.62; a = np.where((sp & (k2 < 0.5))[..., None], a * 0.6, a)
    return np.clip(a * (0.8 + 0.3 * g[..., None]), 0, 1)

def foam_arr(S=256, sd=4):
    y, x = np.mgrid[0:S, 0:S] / (S - 1); a = np.zeros((S, S, 4), np.float32); a[..., :3] = 0.95
    g = fbm(S, sd, (8, 16, 32, 64)); prof = np.exp(-((y - 0.5) / 0.22) ** 2)
    a[..., 3] = np.clip(prof * (0.3 + 0.9 * (g > 0.45)) * 0.85, 0, 0.9)
    return a

def rock(name, R, h, sd, M, loc=(0, 0, 0), sx=1.0):
    """faceted rock: a low-poly icosphere squashed and jittered, then split into a band material by height."""
    r = np.random.default_rng(sd)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    for v in o.data.vertices:
        c = v.co.copy(); k = 1 + r.uniform(-0.22, 0.22)
        c.x *= R * sx * k; c.y *= R * 0.8 * k; c.z = c.z * h * k
        if c.z < -0.3 * h: c.z = -0.3 * h - (c.z + 0.3 * h) * 0.2
        c.z += 0.15 * h * math.sin(c.x * 1.3 + sd)
        v.co = c
    o.data.materials.append(M['rock']); o.data.materials.append(M['band'])
    bm = bmesh.new(); bm.from_mesh(o.data); lay = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        zc = f.calc_center_median().z
        f.material_index = 1 if zc < 0.45 else 0
        for l in f.loops:
            co = l.vert.co
            l[lay].uv = ((math.atan2(co.y, co.x) / (2 * PI)) * R * 0.6, (co.z + 0.6) / 1.6) if f.material_index == 1 else (co.x * 0.3, co.y * 0.3 + co.z * 0.3)
    bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = False
    o.location = loc; return o

def foam_ring(name, cx, cy, rx, ry, M, sd):
    r = np.random.default_rng(sd)
    def f(u, v):
        a = 2 * PI * u; k = 1 + 0.08 * math.sin(a * 5 + sd); rr = 0.85 + 0.55 * v
        return (cx + rx * k * rr * math.cos(a), cy + ry * k * rr * math.sin(a), 0.06)
    return grid(name, 40, 1, f, M['foam'], lambda u, v: (u * 6, v), closed_u=True)

def mats():
    M = {}
    M['rock'] = tmat('Basalt', basalt_arr, rough=0.22)
    M['band'] = tmat('RockBand', band_arr, rough=0.5)
    M['foam'] = tmat('FloatFoam', foam_arr, rough=0.6, alpha='BLEND', png=True)
    return M

def build_sea_rocks():
    reset(); M = mats()
    for nm, x, R, h, n, sd in (('RockS', -12, 1.0, 1.4, 2, 11), ('RockM', 0, 2.5, 3.0, 4, 21), ('RockL', 14, 6.0, 5.5, 6, 31)):
        pv = empty(nm, (x, 0, 0)); obs = []; r = np.random.default_rng(sd)
        for k in range(n):
            ang = r.uniform(0, 2 * PI); d = 0 if k == 0 else r.uniform(0.35, 0.8) * R
            rr = R * (1.0 if k == 0 else r.uniform(0.35, 0.6)); hh = h * (1.0 if k == 0 else r.uniform(0.3, 0.6))
            obs.append(rock(f'{nm}_{k}', rr * 0.75, hh, sd + k, M, (d * math.cos(ang), d * math.sin(ang) * 0.7, 0), r.uniform(0.9, 1.3)))
        ro = join_group(f'{nm}Mesh', obs); ro.parent = pv; ro.location = (0, 0, 0)
        fo = foam_ring(f'{nm}Foam', 0, 0, R * 1.05, R * 0.85, M, sd); fo.name = f'FloatFoam{nm[4]}'; fo.parent = pv
    finish('bt2_sea_rocks')

# ====================================================================== breakwater
def build_breakwater():
    reset(); seed(41); M = mats()
    ST = tmat('BreakStone', lambda: stone_tex((0.55, 0.54, 0.5), 7, 512, 12), rough=0.8)
    TOPM = tmat('BreakTop', lambda: stone_tex((0.62, 0.6, 0.56), 8, 256, 10), rough=0.85)
    IRON = metal('Iron', (0.06, 0.06, 0.07), 0.45, 0.6)
    L = 20.0; TOP = 2.2; W = 3.0
    # big blocks in courses (both faces), the walkway slabs on top
    for side in (-1, 1):
        for c, (z0, hh) in enumerate(((-1.5, 1.3), (-0.2, 1.2), (1.0, 1.2))):
            x = -L / 2 + (0.0 if c % 2 == 0 else 0.9)
            k = 0
            while x < L / 2 - 0.05:
                bw = min(RNG.uniform(1.6, 2.6), L / 2 - x)
                o = box(f'B{side}{c}_{k}', (bw - 0.06, 1.0, hh - 0.05), (x + bw / 2, side * (W / 2 + 0.3 - 0.5 - 0.1 * c), z0 + hh / 2), ST, 0.08, 2)
                uvbox(o, 0.45, (RNG.uniform(0, 1), RNG.uniform(0, 1))); x += bw; k += 1
            if c == 0 and side == -1: pass
        x = -L / 2
    box('Core', (L, W - 0.6, 3.6), (0, 0, -0.4), ST, 0.0, 1); uvbox(bpy.context.object, 0.3)
    x = -L / 2; k = 0
    while x < L / 2 - 0.05:
        bw = min(RNG.uniform(1.0, 1.6), L / 2 - x); o = box(f'Slab{k}', (bw - 0.04, W + 0.1, 0.22), (x + bw / 2, 0, TOP - 0.11), TOPM, 0.03, 1)
        uvbox(o, 0.6, (RNG.uniform(0, 1), 0)); x += bw; k += 1
    # rock armour on the sea side (-Y): tumbled black-grey boulders down into the water
    for k in range(26):
        x = -L / 2 + (k + RNG.uniform(0, 0.6)) * L / 26; y = -W / 2 - RNG.uniform(0.6, 2.8); z = RNG.uniform(-0.6, 1.0) * (1 - (abs(y) - W / 2) / 3.5)
        o = rock(f'Armour{k}', RNG.uniform(0.7, 1.2), RNG.uniform(0.7, 1.1), 100 + k, M, (x, y, z))
    # iron rail on the harbour side (+Y)
    xs = np.arange(-L / 2 + 0.5, L / 2, 2.0)
    for k, x in enumerate(xs): rod(f'RP{k}', (x, W / 2 - 0.2, TOP), (x, W / 2 - 0.2, TOP + 1.05), 0.035, IRON, 8)
    rod('RTop', (-L / 2, W / 2 - 0.2, TOP + 1.03), (L / 2, W / 2 - 0.2, TOP + 1.03), 0.03, IRON, 8)
    rod('RMid', (-L / 2, W / 2 - 0.2, TOP + 0.55), (L / 2, W / 2 - 0.2, TOP + 0.55), 0.022, IRON, 8)
    empty('ModStart', (-L / 2, 0, TOP)); empty('ModEnd', (L / 2, 0, TOP)); empty('WalkY', (0, 0, TOP))
    parts = {}
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
        parts.setdefault(o.data.materials[0].name if len(o.data.materials) == 1 else 'rock', []).append(o)
    for kk, v_ in parts.items(): join_group(f'Break_{kk}', v_)
    finish('bt2_breakwater')

# ====================================================================== lighthouse
def tower_arr(W=512, H=1024):
    """white paint with two red bands (v = height 0..1 over 14 u), streaks of grime from the gallery down"""
    v = np.linspace(1, 0, H)[:, None] * np.ones((1, W)); g = fbm(512, 61, (4, 8, 16, 32)); gg = np.vstack([g, g])[:H, :W]
    white = np.array([0.92, 0.91, 0.87]); red = np.array([0.66, 0.12, 0.09])
    band = ((v > 0.30) & (v < 0.42)) | ((v > 0.64) & (v < 0.76))
    a = np.where(band[..., None], red, white) * (0.9 + 0.12 * gg[..., None])
    streak = (fbm(512, 62, (64, 128))[:1, :W] > 0.62).astype(np.float32) * np.clip((v - 0.5) / 0.5, 0, 1)
    a = a * (1 - 0.18 * streak[..., None])
    salt = np.clip((0.12 - v) / 0.12, 0, 1)
    a = a * (1 - 0.25 * salt[..., None] * gg[..., None])
    return np.clip(a, 0, 1)

def build_lighthouse():
    reset(); seed(43)
    TW = tmat('TowerPaint', tower_arr, rough=0.5); IRON = metal('Iron', (0.05, 0.05, 0.055), 0.4, 0.6)
    ST = tmat('PlinthStone', lambda: stone_tex((0.5, 0.49, 0.46), 9, 256, 10), rough=0.85)
    ROOF = pmat('LanternRoof', (0.08, 0.09, 0.1), 0.35, 0.3); LG = lampglass(); WIN = pmat('Window', (0.55, 0.62, 0.62), 0.12)
    DOOR = tmat('DoorPaint', lambda: kf.tex_painted_planks(256, (0.12, 0.25, 0.20), (0.12, 0.25, 0.20), 5, 44), rough=0.6)
    HUT = tmat('HutWall', lambda: plaster_tex((0.9, 0.88, 0.82), 256) if True else None, rough=0.85)
    SH = tmat('HutRoof', lambda: shingle_tex((0.30, 0.30, 0.32), 256) , rough=0.8)
    # plinth
    o = cyl('Plinth', 2.2, 1.0, (0, 0, 0.5), ST, 16); uvbox(o, 0.5)
    # tower: tapered, 14 u from the plinth top, cylindrical UVs (v over the height)
    H_, r0, r1 = 12.0, 1.7, 1.15
    t = lathe('Tower', [(r0 + (r1 - r0) * k / 16, 1.0 + H_ * k / 16) for k in range(17)], TW, 40)
    me = t.data; lay = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        us = []
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; us.append(((math.atan2(c.y, c.x) / (2 * PI)) % 1.0, (c.z - 1.0) / H_))
        if max(u for u, _ in us) - min(u for u, _ in us) > 0.5: us = [(u + 1 if u < 0.5 else u, v) for u, v in us]
        for li, uv in zip(p.loop_indices, us): lay.data[li].uv = uv
    zt = 1.0 + H_
    # small windows up the tower, a door at the bottom (-Y) with its lamp
    for k, z in enumerate((4.2, 7.4, 10.2)):
        r = r0 + (r1 - r0) * (z - 1) / H_; a = PI / 2 + (0.6 if k % 2 else -0.6)
        box(f'Win{k}', (0.32, 0.12, 0.6), ((r - 0.02) * math.cos(a), (r - 0.02) * math.sin(a), z), WIN, 0.02, 1).rotation_euler.z = a + PI / 2
    box('Door', (0.9, 0.12, 1.8), (0, -(r0 - 0.03), 1.0 + 0.9), DOOR, 0.02, 1); uvbox(bpy.context.object, 1.2)
    box('DoorFrame', (1.1, 0.1, 2.0), (0, -(r0 - 0.06), 1.0 + 1.0), IRON, 0.02, 1)
    cyl('DoorLampBody', 0.12, 0.3, (0, -(r0 + 0.2), 3.2), IRON, 10); cyl('DoorLampGlass', 0.1, 0.22, (0, -(r0 + 0.2), 3.0), LG, 10)
    empty('DoorLamp', (0, -(r0 + 0.2), 3.0))
    # gallery: a deck disc, iron railing
    cyl('Gallery', r1 + 0.7, 0.18, (0, 0, zt + 0.09), IRON, 32)
    for k in range(24):
        a = 2 * PI * k / 24; rod(f'GR{k}', ((r1 + 0.62) * math.cos(a), (r1 + 0.62) * math.sin(a), zt + 0.18), ((r1 + 0.62) * math.cos(a), (r1 + 0.62) * math.sin(a), zt + 1.1), 0.025, IRON, 6)
    torus('GRail', r1 + 0.62, 0.035, (0, 0, zt + 1.1), IRON, maj=40, mino=6); torus('GRail2', r1 + 0.62, 0.025, (0, 0, zt + 0.65), IRON, maj=40, mino=6)
    # lantern room: glazing bars, the lamp inside, a dark domed roof with a vent ball
    cyl('LanternBase', r1 * 0.85, 0.6, (0, 0, zt + 0.48), IRON, 16)
    lr = r1 * 0.8; zl = zt + 0.78
    cyl('LanternGlass', lr, 1.5, (0, 0, zl + 0.75), glass('Glass', (0.8, 0.9, 0.95), 0.2, 0.03), 16)
    for k in range(8):
        a = 2 * PI * k / 8; rod(f'Bar{k}', (lr * math.cos(a), lr * math.sin(a), zl), (lr * math.cos(a), lr * math.sin(a), zl + 1.5), 0.04, IRON, 6)
    torus('BarRing', lr, 0.04, (0, 0, zl + 0.75), IRON, maj=24, mino=6)
    ico('Lamp', 0.42, (0, 0, zl + 0.75), LG, (1, 1, 1.2), 2); empty('LampSpot', (0, 0, zl + 0.75))
    lathe('Roof', [(lr + 0.18, zl + 1.5), (lr * 0.7, zl + 1.85), (0.25, zl + 2.15), (0.0, zl + 2.2)], ROOF, 24)
    ico('Vent', 0.18, (0, 0, zl + 2.32), IRON, sub=2); rod('Vane', (0, 0, zl + 2.4), (0, 0, zl + 3.0), 0.02, IRON, 6)
    # the keeper's hut beside the tower (+X)
    box('Hut', (3.0, 2.4, 2.2), (3.6, 0.2, 1.1), HUT, 0.03, 1); uvbox(bpy.context.object, 0.6)
    prism('HutRoofP', [(-1.7, 2.2), (1.7, 2.2), (0.0, 3.3)], 2.8, SH, (3.6, 0.2, 0)); uvbox(bpy.context.object, 0.8)
    box('HutDoor', (0.8, 0.08, 1.6), (3.0, -1.02, 0.8), DOOR, 0.02, 1); uvbox(bpy.context.object, 1.2)
    box('HutWin', (0.7, 0.08, 0.6), (4.3, -1.02, 1.3), WIN, 0.02, 1)
    parts = {}
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
        parts.setdefault(o.data.materials[0].name, []).append(o)
    for kk, v_ in parts.items(): join_group(f'LH_{kk}', v_)
    finish('bt2_lighthouse')

if __name__ == '__main__':
    for w_ in (sys.argv[1:] or ['sea_rocks', 'breakwater', 'lighthouse']): globals()['build_' + w_]()
