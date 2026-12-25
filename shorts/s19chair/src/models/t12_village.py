# #12 "The Fog Below": THE LOWER VILLAGE kit (the village part, docs/MODELS_12.md 2.4 / 5). Lake-kit style (kit.py box(bevel),
# kit_festival wood / paper lanterns): bevelled Roblox blocks, two or three tones per object, lit glass = material 'LampGlass'.
# Conventions: Blender Z-up, 1 unit = 1 scene unit (avatar ~2.4 tall), FRONT faces -Y (+Z in three.js), origin = ground centre.
# Exports into assets/:
#   t12_well           stone well (r 1.2) with a shingle roof on two posts, crank, rope, bucket, a hook lantern      ~3.3 tall
#   t12_cart           hand cart (1.7 x 1.1) loaded with crates, pumpkins and sacks, handles toward -X
#   t12_trunk_lantern  an iron bracket + lantern to nail on a trunk: origin = the trunk contact point, arm out along -Y (front)
#   t12_paper_lantern  one ribbed paper lantern: origin = the hook (top), body hangs below (0 .. -0.62); paper = 'Paper'
#   t12_washline       two T-posts 4.6 apart (x +-2.3) with a sagging line and laundry
#   t12_market         a market stall 2.6 wide (counter faces -Y), striped awning, crates of produce, a lantern
#   t12_kerb           one bevelled kerb stone 0.62 x 0.34 x 0.22 (instanced round the square in three.js)
# Run:  cd /home/user/j/shorts/s12 && python3 src/models/t12_village.py [name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_festival import *          # kit + kit_street helpers, wood(), imat(), sag_pts(), wire(), done(), join_all()
import numpy as np
from mathutils import Vector

R = np.random.default_rng(12)

def stones():
    return [pmat('Stone1', (0.52, 0.50, 0.47), 0.9), pmat('Stone2', (0.44, 0.42, 0.40), 0.9), pmat('Stone3', (0.60, 0.57, 0.52), 0.9)]

def roof_shingles(tag, x0, x1, y_eave, z_eave, y_ridge, z_ridge, mats, rows=6, w=0.42):
    """Shingle rows on one roof slope from the eave line (y_eave, z_eave) to the ridge (y_ridge, z_ridge), x from x0 to x1."""
    # fit pass: the tiles now tilt WITH the slope (the sign was flipped: each row leant the other way, a louvre of loose slats
    # with 0.15 gaps between the rows); each row laps 0.08 over the one below and sits 0.012 higher so the laps don't z-fight
    d = Vector((0, y_ridge - y_eave, z_ridge - z_eave)); L = d.length; ang = math.atan2(d.z, abs(d.y)) * (1 if d.y > 0 else -1)
    nrm = Vector((0, -d.z, d.y) if d.y > 0 else (0, d.z, -d.y)).normalized()
    for r in range(rows):
        f = (r + 0.5) / rows; lift = 0.05 + 0.012 * (r % 2); y = y_eave + d.y * f + nrm.y * (lift - 0.05); z = z_eave + d.z * f + 0.05 + nrm.z * (lift - 0.05)
        n = int((x1 - x0) / w) + 1; off = (w / 2) * (r % 2)
        for k in range(n + 1):
            xa = max(x0, x0 + k * w - off); xb = min(x1, x0 + (k + 1) * w - off)
            if xb - xa < 0.08: continue
            o = box(f'{tag}sh{r}_{k}', (xb - xa - 0.02, L / rows + 0.08, 0.06), ((xa + xb) / 2, y, z), mats[int(R.integers(len(mats)))], bevel=0.015, segs=1)
            o.rotation_euler.x = ang

# ====================================================================== well
def build_well():
    reset(); S = stones(); WD = wood('WellWood', (0.46, 0.29, 0.15), 7, 1, vertical=True); WDH = wood('WellBeam', (0.40, 0.25, 0.13), 9, 1)
    SH = [pmat('Shingle1', (0.50, 0.20, 0.14), 0.8), pmat('Shingle2', (0.42, 0.16, 0.11), 0.8), pmat('Shingle3', (0.58, 0.26, 0.17), 0.8)]
    IRON = pmat('Iron', (0.12, 0.12, 0.13), 0.5, 0.6); WATER = pmat('WellWater', (0.03, 0.06, 0.10), 0.15); ROPE = pmat('Rope', (0.66, 0.55, 0.36), 0.95)
    MOSS = pmat('Moss', (0.09, 0.20, 0.06), 0.95)
    Rr, n = 1.0, 14
    for c in range(3):           # three courses of bevelled blocks, staggered
        for k in range(n):
            a = 2 * math.pi * (k + 0.5 * (c % 2)) / n; h = 0.30
            o = box(f'st{c}_{k}', (0.42 + 0.03 * R.random(), 0.36, h - 0.02), (Rr * math.cos(a), Rr * math.sin(a), 0.15 + c * h), S[int(R.integers(3))], bevel=0.05, segs=2)
            o.rotation_euler.z = a + math.pi / 2 + (R.random() - 0.5) * 0.06
    for k in range(n):               # the cap slabs (overhang)
        a = 2 * math.pi * (k + 0.25) / n
        o = box(f'cap{k}', (0.5, 0.5, 0.12), (1.02 * math.cos(a), 1.02 * math.sin(a), 0.96), S[2], bevel=0.04, segs=2); o.rotation_euler.z = a + math.pi / 2
    for k in range(5):               # moss on a few blocks at the foot
        a = R.random() * 6.28; blob(f'moss{k}', 0.16, (1.2 * math.cos(a), 1.2 * math.sin(a), 0.05), MOSS, scale=(1.4, 1, 0.4), seg=8, rings=4)
    cyl('water', 0.82, 0.04, (0, 0, 0.62), WATER, verts=28)
    cyl('floorfill', 0.84, 0.6, (0, 0, 0.3), S[1], verts=20)
    for s in (-1, 1):                # posts + feet blocks
        box(f'post{s}', (0.2, 0.2, 2.1), (s * 1.08, 0, 1.95), WD, bevel=0.04)
        box(f'pfoot{s}', (0.34, 0.34, 0.16), (s * 1.08, 0, 1.0), WDH, bevel=0.04)
        o = box(f'brace{s}', (0.12, 0.5, 0.12), (s * 1.08, 0, 2.65), WDH, bevel=0.03)
    box('ridge', (2.9, 0.16, 0.16), (0, 0, 3.12), WDH, bevel=0.03)
    box('crossbeam', (2.4, 0.14, 0.14), (0, 0, 2.95), WDH, bevel=0.03)
    for s in (-1, 1):                # gable boards + the shingle slopes
        # fit pass: the rafters rise to the ridge (they were rotated the wrong way: a V under the roof, touching no tile)
        o = box(f'rafterA{s}', (0.1, 1.25, 0.1), (s * 1.25, -0.5, 2.76), WDH, bevel=0.02); o.rotation_euler.x = 0.62
        o = box(f'rafterB{s}', (0.1, 1.25, 0.1), (s * 1.25, 0.5, 2.76), WDH, bevel=0.02); o.rotation_euler.x = -0.62
    roof_shingles('L', -1.45, 1.45, -1.02, 2.42, 0.0, 3.16, SH)
    roof_shingles('R', -1.45, 1.45, 1.02, 2.42, 0.0, 3.16, SH)
    # the windlass: axle with a rope drum, crank handle on +X
    rod('axle', (-1.0, 0, 2.05), (1.25, 0, 2.05), 0.05, IRON, 10)
    cyl('drum', 0.16, 1.1, (0, 0, 2.05), WDH, verts=14, rot=(0, math.pi / 2, 0))
    for k in range(6): torus(f'wrap{k}', 0.165, 0.022, (-0.4 + k * 0.16, 0, 2.05), ROPE, rot=(0, math.pi / 2, 0), maj=14, mino=4)
    rod('crank1', (1.25, 0, 2.05), (1.25, 0, 1.72), 0.04, IRON, 8); rod('crank2', (1.25, 0, 1.72), (1.45, 0, 1.72), 0.035, IRON, 8)
    rod('rope', (0.0, -0.16, 2.05), (0.0, -0.16, 1.48), 0.02, ROPE, 6)
    lth('bucket', [(0.0, 1.06), (0.17, 1.06), (0.2, 1.08), (0.24, 1.40), (0.0, 1.40)], WDH, 14, loc=(0, -0.16, 0))
    torus('bband', 0.225, 0.015, (0, -0.16, 1.32), IRON, maj=14, mino=4)
    torus('bhandle', 0.22, 0.012, (0, -0.16, 1.40), IRON, rot=(math.pi / 2, 0, 0), maj=14, mino=4)
    # hook lantern on the -X post, facing front
    rod('lhook', (-1.08, -0.1, 2.5), (-1.08, -0.45, 2.5), 0.025, IRON, 6)
    rod('lchain', (-1.08, -0.45, 2.52), (-1.08, -0.45, 2.33), 0.014, IRON, 4)   # fit pass: the lantern hangs ON the hook (it hung 0.15 under it)
    box('lcap', (0.22, 0.22, 0.06), (-1.08, -0.45, 2.32), IRON, bevel=0.02)
    box('lglass', (0.17, 0.17, 0.26), (-1.08, -0.45, 2.15), lampglass(), bevel=0.02)
    box('lbase', (0.22, 0.22, 0.05), (-1.08, -0.45, 2.0), IRON, bevel=0.02)
    for sx in (-1, 1):
        for sy in (-1, 1): rod(f'lbar{sx}{sy}', (-1.08 + sx * 0.095, -0.45 + sy * 0.095, 2.02), (-1.08 + sx * 0.095, -0.45 + sy * 0.095, 2.3), 0.012, IRON, 4)
    join_all('Well'); done('t12_well')

# ====================================================================== cart
def build_cart():
    reset(); WD = wood('CartWood', (0.55, 0.36, 0.19), 3, 4); WDK = wood('CartDark', (0.36, 0.22, 0.12), 6, 1); IRON = pmat('Iron', (0.12, 0.12, 0.13), 0.5, 0.6)
    PUMP = [pmat('Pumpkin', (0.92, 0.45, 0.08), 0.6), pmat('Pumpkin2', (0.85, 0.36, 0.06), 0.6)]; STEM = pmat('Stem', (0.25, 0.30, 0.10), 0.8)
    SACK = pmat('Sack', (0.74, 0.64, 0.46), 0.95); APL = pmat('Apples', (0.70, 0.08, 0.06), 0.45); CR = wood('CrateWood', (0.62, 0.45, 0.26), 11, 3)
    z = 0.72
    box('bed', (1.7, 1.06, 0.1), (0, 0, z), WD, bevel=0.03)
    for s in (-1, 1):
        box(f'side{s}', (1.7, 0.08, 0.3), (0, s * 0.53, z + 0.19), WD, bevel=0.025)
        box(f'end{s}', (0.08, 1.06, 0.3), (s * 0.85, 0, z + 0.19), WD, bevel=0.025)
        for x in (-0.82, 0, 0.82): box(f'stake{s}{x}', (0.1, 0.1, 0.42), (x, s * 0.56, z + 0.17), WDK, bevel=0.02)
        # wheels: rim torus, hub, 8 spokes
        y = s * 0.66
        torus(f'rim{s}', 0.47, 0.06, (0.15, y, 0.5), WDK, rot=(math.pi / 2, 0, 0), maj=20, mino=6)
        torus(f'tyre{s}', 0.5, 0.025, (0.15, y, 0.5), IRON, rot=(math.pi / 2, 0, 0), maj=20, mino=4)
        cyl(f'hub{s}', 0.1, 0.16, (0.15, y, 0.5), IRON, verts=10, rot=(math.pi / 2, 0, 0))
        for k in range(8):
            a = k * math.pi / 4; rod(f'sp{s}{k}', (0.15, y, 0.5), (0.15 + 0.44 * math.cos(a), y, 0.5 + 0.44 * math.sin(a)), 0.025, WDK, 5)
        rod(f'handle{s}', (-0.85, s * 0.4, z + 0.05), (-1.75, s * 0.4, 0.52), 0.045, WDK, 8)
    rod('axle', (0.15, -0.7, 0.5), (0.15, 0.7, 0.5), 0.04, IRON, 8)
    box('leg', (0.08, 0.08, 0.64), (-0.7, 0, 0.34), WDK, bevel=0.02)
    rod('handlebar', (-1.75, -0.42, 0.52), (-1.75, 0.42, 0.52), 0.04, WDK, 8)
    # load: two crates (one of apples), pumpkins, a sack
    for k, (x, y, s) in enumerate([(0.45, -0.18, 0.5), (-0.25, 0.2, 0.44)]):
        box(f'crate{k}', (s, s, s * 0.7), (x, y, z + 0.05 + s * 0.35), CR, bevel=0.025)
        if k == 0:
            for a in range(7): blob(f'ap{a}', 0.075, (x - 0.15 + 0.1 * (a % 4), y - 0.1 + 0.15 * (a // 4), z + 0.05 + s * 0.7 + 0.03), APL, seg=8, rings=5)
    for k, (x, y, r) in enumerate([(-0.4, -0.25, 0.2), (0.0, -0.3, 0.17), (0.25, 0.28, 0.19)]):
        blob(f'pk{k}', r, (x, y, z + 0.05 + r * 0.8), PUMP[k % 2], scale=(1, 1, 0.78), seg=12, rings=8)
        rod(f'pks{k}', (x, y, z + 0.05 + r * 1.5), (x + 0.03, y, z + 0.05 + r * 1.85), 0.025, STEM, 5)
    blob('sack', 0.26, (-0.62, 0.15, z + 0.3), SACK, scale=(0.9, 1.0, 1.15), seg=10, rings=6)
    join_all('Cart'); done('t12_cart')

# ====================================================================== trunk lantern (bracket nailed to a trunk)
def build_trunk_lantern():
    reset(); IRON = pmat('Iron', (0.10, 0.10, 0.11), 0.5, 0.6); WDK = wood('BracketWood', (0.36, 0.22, 0.12), 6, 1, vertical=True)
    box('plate', (0.34, 0.14, 0.8), (0, -0.07, 0), WDK, bevel=0.03)
    for z in (-0.28, 0.28): cyl(f'nail{z}', 0.035, 0.04, (0, -0.15, z), IRON, verts=8, rot=(math.pi / 2, 0, 0))
    box('arm', (0.08, 0.95, 0.08), (0, -0.6, 0.28), IRON, bevel=0.015)
    rod('brace', (0, -0.12, -0.22), (0, -0.72, 0.26), 0.03, IRON, 6)
    torus('curl', 0.08, 0.02, (0, -1.0, 0.36), IRON, rot=(0, math.pi / 2, 0), maj=12, mino=4)
    rod('hook', (0, -0.95, 0.24), (0, -0.95, 0.1), 0.015, IRON, 4)
    box('lcap', (0.3, 0.3, 0.07), (0, -0.95, 0.06), IRON, bevel=0.02)
    lth('lroof', [(0.2, 0.09), (0.05, 0.2), (0.0, 0.2)], IRON, 4, loc=(0, -0.95, 0), rotz=math.pi / 4)
    box('lglass', (0.24, 0.24, 0.36), (0, -0.95, -0.17), lampglass(), bevel=0.02)
    box('lbase', (0.3, 0.3, 0.06), (0, -0.95, -0.38), IRON, bevel=0.02)
    for sx in (-1, 1):
        for sy in (-1, 1): rod(f'lbar{sx}{sy}', (sx * 0.13, -0.95 + sy * 0.13, -0.36), (sx * 0.13, -0.95 + sy * 0.13, 0.03), 0.015, IRON, 4)
    join_all('TrunkLantern'); done('t12_trunk_lantern')

# ====================================================================== one paper lantern (instanced along strings)
def build_paper_lantern():
    reset(); PAPER = pmat('Paper', (1.0, 0.85, 0.6), 0.8); CAP = pmat('LanternCap', (0.20, 0.13, 0.09), 0.6); TAS = pmat('Tassel', (0.80, 0.12, 0.10), 0.8)
    rod('cord', (0, 0, 0), (0, 0, -0.1), 0.008, CAP, 4)
    cyl('capT', 0.14, 0.05, (0, 0, -0.12), CAP, verts=12)
    prof = [(0.1, 0), (0.19, 0.04), (0.245, 0.12), (0.26, 0.2), (0.245, 0.28), (0.19, 0.36), (0.1, 0.4)]   # globe, 8 vertical ribs
    zb = -0.55
    o = lth('body', [(r, zb + z) for r, z in prof], PAPER, 16)
    for k in range(8):
        a = k * math.pi / 4; pts = [(r * math.cos(a) * 1.01, r * math.sin(a) * 1.01, zb + z) for r, z in prof]
        for j in range(len(pts) - 1): rod(f'rib{k}_{j}', pts[j], pts[j + 1], 0.009, CAP, 4)
    for f in (0.12, 0.2, 0.28): torus(f'ring{f}', np.interp(f, [p[1] for p in prof], [p[0] for p in prof]) + 0.004, 0.007, (0, 0, zb + f), CAP, maj=16, mino=3)
    cyl('capB', 0.12, 0.04, (0, 0, zb - 0.01), CAP, verts=12)
    rod('tcord', (0, 0, zb - 0.03), (0, 0, zb - 0.1), 0.006, TAS, 4)
    lth('tas', [(0.015, zb - 0.1), (0.03, zb - 0.13), (0.035, zb - 0.24), (0.0, zb - 0.25)], TAS, 8)
    join_all('PaperLantern'); done('t12_paper_lantern')

# ====================================================================== washing line
def build_washline():
    reset(); WD = wood('LinePost', (0.42, 0.27, 0.14), 7, 1, vertical=True); ROPE = pmat('Rope', (0.82, 0.76, 0.62), 0.95); PEG = pmat('Peg', (0.75, 0.62, 0.42), 0.8)
    CL = [pmat('ClothWhite', (0.92, 0.90, 0.86), 0.95), pmat('ClothBlue', (0.25, 0.42, 0.70), 0.95), pmat('ClothRed', (0.72, 0.20, 0.18), 0.95),
          pmat('ClothGreen', (0.38, 0.58, 0.36), 0.95), pmat('ClothCheck', (0.86, 0.78, 0.40), 0.95)]
    for s in (-1, 1):
        box(f'post{s}', (0.14, 0.14, 2.3), (s * 2.3, 0, 1.15), WD, bevel=0.03)
        box(f'tee{s}', (0.12, 0.7, 0.1), (s * 2.3, 0, 2.2), WD, bevel=0.025)
        blob(f'foot{s}', 0.2, (s * 2.3, 0, 0.0), pmat('Stone2', (0.44, 0.42, 0.40), 0.9), scale=(1, 1, 0.5), seg=8, rings=4)
    for yy in (-0.25, 0.25):
        pts = sag_pts((-2.3, yy, 2.2), (2.3, yy, 2.2), 0.28, 12); wire(f'line{yy}', pts, 0.012, ROPE, 4)
    items = [(-1.6, -0.25, 'shirt', 1), (-0.8, -0.25, 'sheet', 0), (0.25, -0.25, 'shirt', 2), (1.2, -0.25, 'towel', 4),
             (-1.2, 0.25, 'towel', 3), (0.0, 0.25, 'shirt', 0), (1.4, 0.25, 'sheet', 1)]
    for k, (x, yy, kind, c) in enumerate(items):
        u = (x + 2.3) / 4.6; zt = 2.2 - 0.28 * 4 * u * (1 - u) - 0.02
        if kind == 'shirt':
            box(f'sb{k}', (0.5, 0.03, 0.6), (x, yy, zt - 0.32), CL[c], bevel=0.012, segs=1)
            for s in (-1, 1):
                o = box(f'sl{k}{s}', (0.2, 0.03, 0.3), (x + s * 0.32, yy, zt - 0.18), CL[c], bevel=0.01, segs=1); o.rotation_euler.y = s * 0.5
        elif kind == 'sheet':
            box(f'sh{k}', (0.75, 0.025, 0.95), (x, yy, zt - 0.49), CL[c], bevel=0.01, segs=1)
        else:
            box(f'tw{k}', (0.42, 0.03, 0.62), (x, yy, zt - 0.32), CL[c], bevel=0.01, segs=1)
            # (fit pass: the band 0.43 wide x 0.045 thick, not 0.42 x 0.035: its ends and faces were in the towel's, z-fighting)
            box(f'twb{k}', (0.43, 0.045, 0.07), (x, yy, zt - 0.52), CL[(c + 2) % 5], bevel=0.008, segs=1)
        for s in (-1, 1): box(f'pg{k}{s}', (0.03, 0.05, 0.1), (x + s * 0.18, yy, zt - 0.02), PEG, bevel=0.008, segs=1)
    join_all('Washline'); done('t12_washline')

# ====================================================================== market stall
def build_market():
    reset(); WD = wood('MkWood', (0.52, 0.33, 0.18), 5, 4); WDV = wood('MkPost', (0.36, 0.22, 0.12), 6, 1, vertical=True); CR = wood('MkCrate', (0.62, 0.45, 0.26), 11, 3)
    STR = [pmat('AwnRed', (0.74, 0.16, 0.12), 0.85), pmat('AwnCream', (0.94, 0.88, 0.74), 0.85)]
    FR = [pmat('Apples', (0.70, 0.08, 0.06), 0.45), pmat('Oranges', (0.95, 0.52, 0.08), 0.5), pmat('Greens', (0.36, 0.62, 0.18), 0.7), pmat('Bread', (0.78, 0.55, 0.28), 0.8)]
    W = 2.6
    box('counter', (W, 0.8, 0.08), (0, -0.2, 0.95), WD, bevel=0.03)
    box('front', (W, 0.06, 0.9), (0, -0.58, 0.48), WD, bevel=0.02)
    for s in (-1, 1): box(f'side{s}', (0.06, 0.8, 0.9), (s * W / 2, -0.2, 0.48), WD, bevel=0.02)
    for x in (-W / 2, W / 2):
        for y in (-0.62, 0.3): box(f'p{x}{y}', (0.12, 0.12, 2.5 if y > 0 else 2.2), (x, y, 1.25 if y > 0 else 1.1), WDV, bevel=0.025)
    n = 8                                  # striped awning slats, sloping to the front, with a scalloped edge
    for k in range(n):
        x = -W / 2 - 0.1 + (W + 0.2) * (k + 0.5) / n
        o = box(f'aw{k}', ((W + 0.2) / n, 1.4, 0.04), (x, -0.25, 2.33), STR[k % 2], bevel=0.01, segs=1); o.rotation_euler.x = 0.3
        blob(f'sc{k}', 0.16, (x, -0.95, 2.1), STR[k % 2], scale=(1, 0.25, 0.7), seg=10, rings=5)
    for k, (x, f) in enumerate([(-0.85, 0), (-0.28, 1), (0.3, 2), (0.85, 3)]):   # produce crates on the counter
        box(f'cr{k}', (0.5, 0.5, 0.22), (x, -0.22, 1.1), CR, bevel=0.02)
        for a in range(9): blob(f'fr{k}_{a}', 0.07, (x - 0.15 + 0.15 * (a % 3), -0.37 + 0.15 * (a // 3), 1.24), FR[f], seg=8, rings=5)
    for k, x in enumerate((-0.9, 0.4)): box(f'gc{k}', (0.55, 0.45, 0.35), (x, -0.95, 0.18), CR, bevel=0.025)
    box('lglass', (0.18, 0.18, 0.26), (W / 2 - 0.2, -0.8, 1.85), lampglass(), bevel=0.02)
    rod('lh', (W / 2 - 0.2, -0.8, 1.98), (W / 2 - 0.2, -0.8, 2.15), 0.015, pmat('Iron', (0.1, 0.1, 0.11), 0.5, 0.6), 4)
    join_all('Market'); done('t12_market')

# ====================================================================== kerb stone
def build_kerb():
    reset(); box('kerb', (0.62, 0.34, 0.22), (0, 0, 0.11), pmat('Kerb', (0.62, 0.60, 0.56), 0.9), bevel=0.05, segs=2); join_all('Kerb'); done('t12_kerb')

BUILDERS = [('t12_well', build_well), ('t12_cart', build_cart), ('t12_trunk_lantern', build_trunk_lantern), ('t12_paper_lantern', build_paper_lantern),
            ('t12_washline', build_washline), ('t12_market', build_market), ('t12_kerb', build_kerb)]
if __name__ == '__main__':
    only = sys.argv[1:] if len(sys.argv) > 1 else None
    for nm, fn in BUILDERS:
        if only and nm not in only: continue
        fn()
    for nm, _ in BUILDERS:
        p = os.path.join(OUT, nm + '.glb')
        if os.path.exists(p): print(f'{nm:20s} tris={STATS.get(nm, -1):6d} {os.path.getsize(p) / 1024:7.1f} KB')
