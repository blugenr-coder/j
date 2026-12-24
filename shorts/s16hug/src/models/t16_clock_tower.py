# #16 "Hug Before Midnight": THE CLOCK TOWER of the town square (design part, docs/ASSETS.md T1).
# Forked from s7's cw_landmarks.build_clock_tower (same kit, same conventions) and rebuilt for #16:
#   - a stepped stone plinth (two steps all round, a door with a wreath on the south face, a brass plaque),
#   - a brick shaft with stone quoins, string courses, lancet windows (material 'Window': they glow at night),
#   - the CLOCK STAGE with four BIG backlit faces (r 1.9, bold Roman numerals, the face material 'ClockFace' is emissive so
#     it reads at night), gilt bezels, and HANDS as separate pivots: HourHand_<S|N|E|W>, MinuteHand_<S|N|E|W> (the pivot is the
#     face centre, the hand points at 12 at rotation 0; three.js turns the pivot about the face normal),
#   - an OPEN BELFRY: four piers + round arches on every side, a bronze BELL hanging from a timber yoke: pivot node 'BellPivot'
#     (the yoke axis, rotation about three.js X swings it), clapper inside, a warm lamp under it (material 'LampGlass'),
#   - a copper spire with dormers, finial, weathervane,
#   - modelled SNOW (material 'Snow') lying on every ledge: plinth steps, string courses, stage cornice, belfry sills, the spire
#     foot and the dormer roofs, plus evergreen garlands (material 'Garland') with red bows under the clock faces.
# Conventions: Blender Z up, 1 unit = 1 scene unit (an R6 adult ~2.2), FRONT = south = -Y (three +Z), origin = ground centre.
# Height to the vane tip: 27.5. Nodes in three.js: getObjectByName('HourHand_S') etc. (S = the front / three +Z).
# Run:  cd /home/user/j/shorts/s16hug && python3 src/models/t16_clock_tower.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *
import houses as H

def tbx(name, size, loc, m, s, bev=0.0):
    o = box(name, size, loc, m, bev, 2 if bev else 1); uvbox(o, s); return o

def clockface_arr():
    S = 1024; img = Image.new('RGB', (S, S), (40, 34, 28)); d = ImageDraw.Draw(img)
    c = S / 2
    d.ellipse((8, 8, S - 8, S - 8), fill=(246, 236, 206), outline=(22, 20, 20), width=34)
    d.ellipse((70, 70, S - 70, S - 70), outline=(70, 56, 40), width=6)
    d.ellipse((c - 250, c - 250, c + 250, c + 250), outline=(196, 176, 140), width=3)
    R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    f = font(F_SERIF, 108)
    for k in range(12):
        a = k / 12 * 2 * PI; x, y = c + math.sin(a) * 350, c - math.cos(a) * 350
        d.text((x, y), R[k], font=f, fill=(24, 22, 22), anchor='mm', stroke_width=3, stroke_fill=(24, 22, 22))
    for k in range(60):
        a = k / 60 * 2 * PI; r0 = 440 if k % 5 else 420
        d.line([(c + math.sin(a) * r0, c - math.cos(a) * r0), (c + math.sin(a) * 466, c - math.cos(a) * 466)], fill=(24, 22, 22), width=6 if k % 5 else 14)
    a = np.asarray(img).astype(np.float32) / 255
    return a

def snow_lump(name, w, dpt, loc, m, h=0.16, seed_=1):
    """a soft snow slab lying on a ledge (rounded top, slightly overhanging, noisy)"""
    o = box(name, (w, dpt, h), loc, m, min(h * 0.45, 0.08), 3)
    noisy(o, h * 0.35, seed_, 2.2); return o

def garland(name, p0, p1, sag, m, bow_m, n=18):
    pts = [Vector(p0).lerp(Vector(p1), k / n) + Vector((0, 0, -sag * math.sin(PI * k / n))) for k in range(n + 1)]
    P = []
    for k, p in enumerate(pts):
        P.append(ico(f'{name}_b{k}', 0.16, tuple(p), m, scale=(1.2, 1.0, 0.9), sub=1))
    for p in (pts[0], pts[-1]):
        P.append(ico(f'{name}_bow', 0.13, tuple(p + Vector((0, -0.12, 0.02))), bow_m, scale=(1.5, 0.6, 0.9), sub=1))
        P.append(box(f'{name}_tail', (0.08, 0.04, 0.4), tuple(p + Vector((0.06, -0.14, -0.22))), bow_m, 0.01, 1))
    return P

def build():
    reset(); seed(16)
    brick = tmat('TowerBrick', lambda: H.brick_tex((0.56, 0.28, 0.2), 61), key='t16_tower_brick', rough=0.9)
    stone = tmat('TowerStone', lambda: ashlar_arr((0.78, 0.74, 0.66), 62, 512, 4, 3), key='t16_tower_ashlar', rough=0.88)
    plain = tmat('TowerTrim', lambda: H.plaster_tex((0.84, 0.8, 0.72), 63), key='t16_tower_trim', rough=0.85)
    copper = tmat('Copper', lambda: paint_arr((0.36, 0.62, 0.54), 64, 256, 0.18, 0.25), key='t16_copper', rough=0.6)
    iron = pmat('TowerIron', (0.05, 0.05, 0.055), 0.45, 0.6)
    gold = pmat('Gilt', (0.92, 0.72, 0.28), 0.3, 0.85)
    bronze = pmat('BellBronze', (0.72, 0.46, 0.2), 0.32, 0.6)
    timber = pmat('YokeTimber', (0.3, 0.2, 0.12), 0.8)
    snow = pmat('Snow', (0.94, 0.96, 1.0), 0.75)
    green = pmat('Garland', (0.06, 0.2, 0.09), 0.85)
    red = pmat('BowRed', (0.75, 0.08, 0.08), 0.5)
    win = glow('Window', (1.0, 0.82, 0.5), 2.2)
    lamp = glow('LampGlass', (1.0, 0.8, 0.45), 4.0)
    cf = tmat('ClockFace', clockface_arr, key='t16_clockface', rough=0.45)
    b = cf.node_tree.nodes['Principled BSDF']; t_ = [n for n in cf.node_tree.nodes if n.type == 'TEX_IMAGE'][0]
    cf.node_tree.links.new(t_.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.9
    P = []
    # ---- plinth: two steps + base block
    P.append(tbx('Step1', (7.4, 7.4, 0.32), (0, 0, 0.16), stone, 1 / 2.2, 0.03))
    P.append(tbx('Step2', (6.6, 6.6, 0.32), (0, 0, 0.48), stone, 1 / 2.2, 0.03))
    P.append(tbx('Plinth', (5.8, 5.8, 1.3), (0, 0, 0.64 + 0.65), stone, 1 / 2.2, 0.03))
    P.append(box('PlinthCap', (6.0, 6.0, 0.22), (0, 0, 2.05), plain, 0.03, 2))
    for k, (w, z) in enumerate(((7.3, 0.33), (6.5, 0.65))):
        for s in range(4):
            rz = s * PI / 2; ca, sa = math.cos(rz), math.sin(rz)
            for j in range(3):
                x = -w / 3 + j * w / 3
                o = snow_lump(f'SnStep{k}{s}{j}', w / 3 * 0.92, 0.32, (0, 0, 0), snow, 0.1, 10 + k * 10 + s * 3 + j)
                o.location = (x * ca - (-(w / 2) + 0.2) * sa, x * sa + (-(w / 2) + 0.2) * ca, z + 0.04); o.rotation_euler = (0, 0, rz)
                if s == 0 and j == 1: o.scale = (0.25, 1, 1)   # trodden in front of the door
                P.append(o)
    # ---- shaft (brick) + quoins + courses
    SH0, SH1, HW = 2.16, 15.6, 2.3
    P.append(tbx('Shaft', (2 * HW, 2 * HW, SH1 - SH0), (0, 0, (SH0 + SH1) / 2), brick, 1 / 2.6))
    for x in (-HW, HW):
        for y in (-HW, HW):
            for k in range(13):
                z = SH0 + 0.2 + k * 1.02; big = k % 2 == 0
                P.append(tbx('Q', (0.56 if big else 0.38, 0.38 if big else 0.56, 0.5), (x + (0.09 if big else 0) * np.sign(x), y + (0 if big else 0.09) * np.sign(y), z + 0.25), plain, 1 / 1.6, 0.02))
    for k, z in enumerate((6.2, 11.0)):
        P.append(box(f'Course{k}', (2 * HW + 0.36, 2 * HW + 0.36, 0.26), (0, 0, z), plain, 0.03, 2))
        P.append(snow_lump(f'SnCourse{k}', 2 * HW + 0.3, 2 * HW + 0.3, (0, 0, z + 0.16), snow, 0.09, 30 + k))
    # door (south): arched panel door, stone surround, wreath with a red bow, lamp over it
    P.append(box('TowerDoor', (1.5, 0.14, 2.5), (0, -HW - 0.02, SH0 + 1.25), pmat('TowerDoorPaint', (0.36, 0.12, 0.08), 0.6), 0.02, 2))
    for x in (-0.36, 0.36):
        P.append(box('DoorPanel', (0.5, 0.06, 0.9), (x, -HW - 0.1, SH0 + 1.75), pmat('TowerDoorPaint', (0.36, 0.12, 0.08), 0.6), 0.02, 1))
        P.append(box('DoorPanel', (0.5, 0.06, 0.8), (x, -HW - 0.1, SH0 + 0.6), pmat('TowerDoorPaint', (0.36, 0.12, 0.08), 0.6), 0.02, 1))
    for s in (-1, 1): P.append(box('DoorJamb', (0.32, 0.3, 2.8), (s * 0.92, -HW - 0.06, SH0 + 1.4), plain, 0.03, 2))
    P.append(box('DoorLintel', (2.2, 0.34, 0.4), (0, -HW - 0.06, SH0 + 2.95), plain, 0.03, 2))
    P.append(snow_lump('SnLintel', 2.1, 0.34, (0, -HW - 0.08, SH0 + 3.2), snow, 0.08, 41))
    wr = torus('Wreath', 0.34, 0.11, (0, -HW - 0.2, SH0 + 1.9), green, (PI / 2, 0, 0), 24, 8); noisy(wr, 0.03, 5, 8); P.append(wr)
    P.append(ico('WreathBow', 0.1, (0, -HW - 0.32, SH0 + 1.6), red, scale=(1.6, 0.6, 0.9), sub=1))
    for k in range(6):
        a = k / 6 * 2 * PI; P.append(ico('Berry', 0.045, (math.cos(a) * 0.34, -HW - 0.3, SH0 + 1.9 + math.sin(a) * 0.34), red, sub=1))
    P.append(box('Plaque', (0.9, 0.05, 0.5), (1.9, -2.92, 1.3), gold, 0.01, 1))
    # lancet windows up the shaft (glow at night)
    for k, z in enumerate((8.4, 13.0)):
        for (x, y, rz) in ((0, -HW, 0), (0, HW, PI), (HW, 0, PI / 2), (-HW, 0, -PI / 2)):
            g = [box('Slit', (0.6, 0.1, 1.7), (0, -0.01, 0), win, 0, 1),
                 box('SlitMull', (0.06, 0.12, 1.7), (0, -0.04, 0), iron, 0, 1),
                 box('SlitSurr', (0.94, 0.14, 0.22), (0, -0.06, 0.96), plain, 0.02, 1), box('SlitSill', (0.94, 0.24, 0.12), (0, -0.1, -0.9), plain, 0.02, 1),
                 snow_lump('SnSill', 0.86, 0.22, (0, -0.12, -0.8), snow, 0.06, 50 + k)]
            o = joinp('SlitW', g); o.rotation_euler = (0, 0, rz); o.location = (x, y, z); P.append(o)
    # ---- clock stage
    CZ0, CZ1, CW = 15.6, 19.8, 2.9
    P.append(box('StageBase', (2 * CW + 0.4, 2 * CW + 0.4, 0.36), (0, 0, CZ0), plain, 0.04, 2))
    P.append(snow_lump('SnStageBase', 2 * CW + 0.3, 2 * CW + 0.3, (0, 0, CZ0 + 0.22), snow, 0.1, 60))
    P.append(tbx('Stage', (2 * CW, 2 * CW, CZ1 - CZ0), (0, 0, (CZ0 + CZ1) / 2), stone, 1 / 2.0, 0.03))
    for x in (-CW, CW):
        for y in (-CW, CW): P.append(tbx('StagePier', (0.5, 0.5, CZ1 - CZ0), (x, y, (CZ0 + CZ1) / 2), plain, 1 / 1.6, 0.03))
    P.append(box('StageTop', (2 * CW + 0.5, 2 * CW + 0.5, 0.36), (0, 0, CZ1), plain, 0.04, 2))
    P.append(snow_lump('SnStageTop', 2 * CW + 0.4, 2 * CW + 0.4, (0, 0, CZ1 + 0.24), snow, 0.12, 61))
    FZ, FR = (CZ0 + CZ1) / 2 + 0.05, 1.9
    for nm, (x, y, rz) in {'S': (0, -CW - 0.02, 0), 'N': (0, CW + 0.02, PI), 'E': (CW + 0.02, 0, PI / 2), 'W': (-CW - 0.02, 0, -PI / 2)}.items():
        dsk = cyl(f'Face{nm}', FR, 0.08, (0, 0, 0), cf, 48, (PI / 2, 0, 0))
        uvl = dsk.data.uv_layers.get('UVMap') or dsk.data.uv_layers.new(name='UVMap')
        for p in dsk.data.polygons:
            for li in p.loop_indices:
                co = dsk.data.vertices[dsk.data.loops[li].vertex_index].co
                uvl.data[li].uv = (0.5 + co.x / (2 * FR), 0.5 + co.y / (2 * FR))
        ring = torus(f'Bezel{nm}', FR + 0.04, 0.1, (0, -0.05, 0), gold, (PI / 2, 0, 0), 48, 8)
        surr = torus(f'Surround{nm}', FR + 0.26, 0.16, (0, 0.0, 0), plain, (PI / 2, 0, 0), 48, 6)
        o = joinp(f'Clock{nm}', [dsk, ring, surr]); o.rotation_euler = (0, 0, rz); o.location = (x, y, FZ); P.append(o)
        # garland swag under the face with bows at the corners
        g = garland(f'Gar{nm}', (-CW + 0.3, -0.25, FZ - FR - 0.05), (CW - 0.3, -0.25, FZ - FR - 0.05), 0.35, green, red)
        go = joinp(f'Garland{nm}', g); go.rotation_euler = (0, 0, rz); go.location = (x, y, 0); P.append(go)
        # hands: pivot at the face centre; geometry built pointing up (+Z = 12 o'clock), out of the face = -Y
        for hn, L, w, off in (('HourHand', 1.12, 0.2, 0.1), ('MinuteHand', 1.62, 0.12, 0.15)):
            parts = [box('h', (w, 0.04, L), (0, -off, L / 2 - 0.2), iron, 0.01, 1), ico('hb', w * 0.9, (0, -off, 0), iron, sub=1),
                     kbox('tip', (w * 1.8, 0.04, w * 1.8), (0, -off, L - 0.24), iron, 0.01, 1)]
            parts[-1].rotation_euler = (0, PI / 4, 0)
            parts.append(ico('cap', 0.09, (0, -off - 0.03, 0), gold, sub=1))
            hm = joinp(hn + nm + 'Mesh', parts)
            pv = group(f'{hn}_{nm}', [], (0, 0, 0))
            hm.parent = pv; hm.location = (0, -0.06, 0)
            pv.rotation_euler = (0, 0, rz); pv.location = (x, y, FZ)
    # ---- open belfry: piers + round arches each side, bell on a yoke
    BZ0, BZ1, BW = CZ1 + 0.18, CZ1 + 4.4, 2.6
    P.append(box('BelfryFloor', (2 * BW, 2 * BW, 0.2), (0, 0, BZ0 + 0.1), plain, 0, 1))
    for x in (-BW + 0.35, BW - 0.35):
        for y in (-BW + 0.35, BW - 0.35): P.append(tbx('Pier', (0.8, 0.8, BZ1 - BZ0), (x, y, (BZ0 + BZ1) / 2), brick, 1 / 2.6))
    for (x, y, rz) in ((0, -BW + 0.35, 0), (0, BW - 0.35, PI), (BW - 0.35, 0, PI / 2), (-BW + 0.35, 0, -PI / 2)):
        g = []
        # arch voussoirs (a half ring of stone blocks) springing at BZ1-1.55
        for k in range(9):
            a0, a1 = PI * k / 9, PI * (k + 1) / 9
            blk = arc_block('Vous', 1.55, 1.95, -0.22, 0.22, a0 + 0.01, a1 - 0.01, plain, 3, 0.02, 1.2)
            blk.rotation_euler = (PI / 2, 0, 0); g.append(blk)
        g.append(box('Spandrel', (4.4, 0.36, 0.55), (0, 0, 1.75), brick, 0, 1))
        g.append(box('Balustrade', (3.6, 0.3, 0.5), (0, 0, -BZ1 + BZ0 + 1.85 + 0.25), plain, 0.03, 1))
        g.append(snow_lump('SnBal', 3.5, 0.3, (0, 0, -BZ1 + BZ0 + 1.85 + 0.55), snow, 0.08, 70))
        o = joinp('Arches', g); o.rotation_euler = (0, 0, rz); o.location = (x, y, BZ1 - 1.95); P.append(o)
    P.append(box('BelfryCornice', (2 * BW + 0.6, 2 * BW + 0.6, 0.4), (0, 0, BZ1 + 0.2), plain, 0.04, 2))
    P.append(snow_lump('SnCornice', 2 * BW + 0.5, 2 * BW + 0.5, (0, 0, BZ1 + 0.44), snow, 0.14, 71))
    # yoke + bell (bell hangs from BellPivot at the yoke axis, z = BZ1 - 0.6)
    YZ = BZ1 - 0.7
    P.append(box('YokeBeam', (2 * BW - 1.0, 0.32, 0.36), (0, 0, YZ + 0.3), timber, 0.02, 1))
    for s in (-1, 1): P.append(box('YokeStand', (0.3, 0.36, YZ + 0.3 - BZ0), (s * (BW - 0.75), 0, (YZ + 0.3 + BZ0) / 2), timber, 0.02, 1))
    prof = [(0.0, 0.05), (0.22, 0.05), (0.3, -0.05), (0.42, -0.25), (0.5, -0.65), (0.6, -1.05), (0.82, -1.35), (0.94, -1.5), (0.9, -1.56), (0.0, -1.56)]
    bell = lathe_uv('Bell', prof, bronze, 40)
    inner = lathe_uv('BellIn', [(0.0, -0.3), (0.36, -0.35), (0.46, -0.7), (0.56, -1.08), (0.84, -1.5), (0.0, -1.5)], pmat('BellInside', (0.22, 0.14, 0.07), 0.7), 32)
    band = torus('BellBand', 0.86, 0.04, (0, 0, -1.33), gold, (0, 0, 0), 40, 6)
    crown = torus('BellCrown', 0.14, 0.05, (0, 0, 0.12), bronze, (PI / 2, 0, 0), 16, 6)
    clap = [rod('ClapRod', (0, 0, -0.3), (0, 0, -1.25), 0.035, iron), ico('ClapBall', 0.13, (0, 0, -1.3), iron, sub=2)]
    bo = joinp('BellMesh', [bell, inner, band, crown] + clap)
    bp = group('BellPivot', [], (0, 0, 0)); bo.parent = bp; bo.location = (0, 0, 0); bp.location = (0, 0, YZ)
    P.append(box('BellLamp', (0.22, 0.22, 0.3), (0, 0, YZ + 0.05), lamp, 0.02, 1))
    # ---- spire (copper), dormers, finial, vane
    SZ = BZ1 + 0.4
    sp = H.cone(4.0, 0.08, 4.6, (0, 0, SZ + 2.3), copper, 4, PI / 4); uvbox(sp, 1 / 1.5); P.append(sp)
    snow_sp = H.cone(3.25, 1.2, 1.2, (0, 0, SZ + 0.75), snow, 4, PI / 4); noisy(snow_sp, 0.06, 80, 2.0); P.append(snow_sp)
    for (x, y) in ((-2.45, -2.45), (2.45, -2.45), (-2.45, 2.45), (2.45, 2.45)):
        P.append(H.cone(0.34, 0.03, 1.1, (x, y, SZ + 0.55), copper, 4, PI / 4))
    for (x, y, rz) in ((0, -1.55, 0), (0, 1.55, PI), (1.55, 0, PI / 2), (-1.55, 0, -PI / 2)):
        g = [box('Dormer', (0.8, 0.5, 0.8), (0, 0, 0), copper, 0.02, 1), box('DormerWin', (0.44, 0.06, 0.5), (0, -0.26, -0.02), win, 0, 1)]
        r_ = H.cone(0.62, 0.02, 0.5, (0, 0, 0.62), copper, 4, PI / 4); g.append(r_)
        g.append(H.cone(0.5, 0.05, 0.28, (0, 0, 0.62), snow, 4, PI / 4))
        o = joinp('Dormer', g); o.rotation_euler = (0, 0, rz); o.location = (x, y, SZ + 1.7); P.append(o)
    TOPZ = SZ + 4.6
    P.append(ico('Finial', 0.18, (0, 0, TOPZ + 0.1), gold, sub=2))
    P.append(rod('VaneRod', (0, 0, TOPZ - 0.1), (0, 0, TOPZ + 1.3), 0.035, iron))
    P += [box('Arrow', (1.5, 0.03, 0.07), (0, 0, TOPZ + 1.15), iron, 0, 1), H.cone(0.16, 0.0, 0.34, (0.85, 0, TOPZ + 1.15), iron, 3, 0),
          box('Tail', (0.34, 0.02, 0.36), (-0.68, 0, TOPZ + 1.2), iron, 0, 1), box('NS', (0.05, 1.1, 0.05), (0, 0, TOPZ + 0.8), iron, 0, 1),
          box('EW', (1.1, 0.05, 0.05), (0, 0, TOPZ + 0.8), iron, 0, 1)]
    joinp('Tower', P)
    for o in bpy.data.objects:
        if o.type == 'MESH': o.data.validate()
    root = group('ClockTower16', [o for o in bpy.data.objects if o.parent is None and o.name != 'ClockTower16'])
    add_empty('FaceS', (0, -CW - 0.1, FZ), root)
    add_empty('BellAt', (0, 0, YZ), root)
    finish('t16_clock_tower')

if __name__ == '__main__':
    build()
