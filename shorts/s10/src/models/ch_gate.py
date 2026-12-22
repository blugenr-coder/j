# s10 "The Last Street": ch_crown_gate.glb (docs/ASSETS.md 5.5): the Gate dais, the balustrade (the town's edge) and the Crown
# Gate. Origin = the WORLD origin (place at 0, 0, 0). three.js coords below.
#   GateDais     pale limestone platform x -42..42, z 50..57.6, top y 0.35, three steps down to the board edge (z 48.6..50: step
#                tops 0.117 / 0.233 / 0.35), base down to -0.5 (it covers the ring road's +Z band).
#   Balustrade   x -100..100 along z 58 (footing z 57.6..58.4, top 0.35), posts every 4 u, turned balusters, rail top y 1.55.
#   The Gate     centred (0, 0.35, 53), its opening facing -Z (the town): two marble pillars 1.4 x 1.4 (x +-3.2, to y 9.35) with
#                gold bases / capitals / fluting strips (GateMarble, GateGold), an arch opening 5.0 wide x 7.2 tall, a lintel band
#                y 9.35..11.35 carrying four medallions (left to right seen from the town: Queen 1.8, Rook 1.6, Bishop 1.6,
#                Knight 1.1, the smallest at the right = -X), each a gold rim, a glass disc GateMedal_Q / _R / _B / _N (own
#                materials, emissive driven by code: NOT named *glass* so the engine's night glow leaves them alone) and a raised
#                gold piece silhouette; a gold crown of five points on top (top y 12.6).
#   GateVeil     a plane filling the opening (arch-shaped, z 53.0) for the code's shimmer (sets.js hides it by default).
# Empties: Veil (0, 1.35, 53), Medallion_Q / _R / _B / _N (disc centres, front face), GateTop.
# Run: python3 src/models/ch_gate.py
from gdkit import *
import bmesh

def done(name):
    assert name.startswith('ch_'), name; export_extras(name)

def apply_all(o):
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

def marble_arr(size=512, seed_=5):
    rng = np.random.default_rng(seed_); yy, xx = np.mgrid[0:size, 0:size] / size
    n = fbm(size, seed_, (4, 8, 16, 32)); w = fbm(size, seed_ + 1, (3, 6, 12))
    v = np.abs(np.sin((xx * 1.4 + yy * 2.1) * 8 + w * 8)) ** 0.22
    vein = np.clip(1 - v, 0, 1) ** 2.2 * np.clip(fbm(size, seed_ + 2, (4, 8)) * 1.7 - 0.35, 0, 1)
    col = np.array([0.93, 0.92, 0.89])[None, None] * (0.95 + 0.06 * n)[..., None]
    col = col * (1 - 0.25 * vein[..., None]) + np.array([0.62, 0.62, 0.64])[None, None] * 0.25 * vein[..., None]
    return np.clip(col, 0, 1)

QUEEN = [(-0.42, -0.62), (0.42, -0.62), (0.42, -0.5), (0.22, -0.42), (0.12, 0.1), (0.25, 0.18), (0.15, 0.25), (0.34, 0.5),
         (0.2, 0.4), (0.17, 0.57), (0.08, 0.41), (0.0, 0.6), (-0.08, 0.41), (-0.17, 0.57), (-0.2, 0.4), (-0.34, 0.5), (-0.15, 0.25),
         (-0.25, 0.18), (-0.12, 0.1), (-0.22, -0.42), (-0.42, -0.5)]
QUEEN_BALLS = [(0.34, 0.55), (0.17, 0.62), (0.0, 0.66), (-0.17, 0.62), (-0.34, 0.55)]
ROOK = [(-0.42, -0.62), (0.42, -0.62), (0.42, -0.48), (0.26, -0.4), (0.24, 0.26), (0.36, 0.34), (0.36, 0.62), (0.22, 0.62), (0.22, 0.48),
        (0.07, 0.48), (0.07, 0.62), (-0.07, 0.62), (-0.07, 0.48), (-0.22, 0.48), (-0.22, 0.62), (-0.36, 0.62), (-0.36, 0.34), (-0.24, 0.26),
        (-0.26, -0.4), (-0.42, -0.48)]
BISHOP = [(-0.42, -0.62), (0.42, -0.62), (0.42, -0.5), (0.24, -0.42), (0.16, 0.0), (0.28, 0.1), (0.2, 0.14), (0.26, 0.36), (0.14, 0.56),
          (0.0, 0.66), (-0.14, 0.56), (-0.26, 0.36), (-0.2, 0.14), (-0.28, 0.1), (-0.16, 0.0), (-0.24, -0.42), (-0.42, -0.5)]
KNIGHT = [(-0.42, -0.62), (0.42, -0.62), (0.42, -0.48), (0.3, -0.4), (0.26, -0.12), (0.06, 0.06), (0.28, 0.0), (0.4, 0.1), (0.38, 0.24),
          (0.16, 0.44), (0.06, 0.62), (-0.02, 0.5), (-0.14, 0.58), (-0.2, 0.42), (-0.3, 0.18), (-0.34, -0.12), (-0.3, -0.4), (-0.42, -0.48)]

def build():
    reset(); seed(801)
    lime = tmat('GateDais', lambda: ashlar_arr((0.86, 0.83, 0.76), 81, 512, rows=4, per=4, joint=0.02, chip=0.3), rough=0.8)
    bal = tmat('Balustrade', lambda: ashlar_arr((0.84, 0.82, 0.77), 82, 512, rows=2, per=2, joint=0.015, chip=0.3, moss=(0.0, 0.18)), rough=0.85)
    marb = tmat('GateMarble', marble_arr, key='ch_marble', rough=0.35)
    gold = tmat('GateGold', lambda: brushed_arr((0.86, 0.66, 0.28), 83, 256, 0.3, 0.05), rough=0.24, metal=0.85)
    veil = pmat('GateVeil', (1.0, 0.86, 0.5), 0.3); vb = veil.node_tree.nodes['Principled BSDF']
    vb.inputs['Alpha'].default_value = 0.35; vb.inputs['Emission Color'].default_value = (1, 0.82, 0.45, 1); vb.inputs['Emission Strength'].default_value = 1.0
    veil.blend_method = 'BLEND'
    # ---------------------------------------------------------------- dais + steps
    P = []
    d = bx3('DaisTop', (-42, 42), (-0.5, 0.35), (50.0, 57.6), lime, bev=0.03); uvbox(d, 1 / 3.0); P.append(d)
    for k in range(3):
        z0 = 48.6 + 0.4667 * k; y1 = 0.1167 * (k + 1)
        w = 41.96 - 0.02 * k; o = bx3(f'Step{k}', (-w, w), (-0.5, y1), (z0, 50.0), lime, bev=0.025); uvbox(o, 1 / 3.0); P.append(o)
    joinp('GateDaisMesh', P)
    # ---------------------------------------------------------------- balustrade along z 58
    B = []
    f = bx3('BalFooting', (-100, 100), (-0.9, 0.35), (57.6, 58.4), bal, bev=0.03); uvbox(f, 1 / 2.0); B.append(f)
    r = bx3('BalPlinth', (-100, 100), (0.35, 0.5), (57.75, 58.25), bal, bev=0.02); uvbox(r, 1 / 2.0); B.append(r)
    r = bx3('BalRail', (-100.1, 100.1), (1.38, 1.55), (57.7, 58.3), bal, bev=0.03); uvbox(r, 1 / 2.0); B.append(r)
    prof = [(0.0, 0.0), (0.1, 0.0), (0.1, 0.04), (0.07, 0.07), (0.075, 0.18), (0.14, 0.34), (0.11, 0.55), (0.06, 0.7), (0.07, 0.8), (0.1, 0.84), (0.1, 0.88), (0.0, 0.88)]
    proto = lathe_uv('BalProto', prof, bal, 10, su=1.0, sv=1.0)
    x = -100.0
    k = 0
    while x <= 100.01:
        p = bx3(f'BalPost{k}', (x - 0.24, x + 0.24), (0.5, 1.38), (57.76, 58.24), bal, bev=0.03); uvbox(p, 1 / 2.0); B.append(p)
        if x < 99.9:
            for j in range(1, 7):
                xx = x + 4.0 * j / 7
                o = proto.copy(); o.data = proto.data; bpy.context.collection.objects.link(o); o.location = T(xx, 0.5, 58.0); B.append(o)
        x += 4.0; k += 1
    for o in B:
        if o.data.users > 1: o.data = o.data.copy()
    bpy.data.objects.remove(proto)
    joinp('BalustradeMesh', B)
    # ---------------------------------------------------------------- the Gate
    Gz = 53.0; y0 = 0.35
    G = []
    for s in (-1, 1):
        cx = s * 3.2
        o = bx3(f'PilBase{s}', (cx - 0.9, cx + 0.9), (y0, y0 + 0.7), (Gz - 0.9, Gz + 0.9), gold, bev=0.05); uvbox(o, 0.5); G.append(o)
        o = bx3(f'Pil{s}', (cx - 0.7, cx + 0.7), (y0 + 0.7, 9.0), (Gz - 0.7, Gz + 0.7), marb, bev=0.04); uvbox(o, 1 / 3.0); G.append(o)
        for zf in (-1, 1):   # fluting strips on the front and back faces, and the side faces
            for k in (-1, 0, 1):
                G.append(bx3(f'Flute{s}{zf}{k}', (cx + 0.36 * k - 0.07, cx + 0.36 * k + 0.07), (y0 + 1.0, 8.7), (Gz + zf * 0.72 - 0.03, Gz + zf * 0.72 + 0.03), gold, bev=0.015))
                G.append(bx3(f'FluteS{s}{zf}{k}', (cx + zf * 0.72 - 0.03, cx + zf * 0.72 + 0.03), (y0 + 1.0, 8.7), (Gz + 0.36 * k - 0.07, Gz + 0.36 * k + 0.07), gold, bev=0.015))
        o = bx3(f'PilCap{s}', (cx - 0.92, cx + 0.92), (9.0, 9.45), (Gz - 0.92, Gz + 0.92), gold, bev=0.05); uvbox(o, 0.5); G.append(o)
    # the arch ring (gold) and the marble spandrel above it, between the pillars (inner faces at x +-2.5)
    spring = y0 + 4.7
    a = arc_block('ArchRing', 2.5, 3.0, -0.62, 0.62, 0.0, PI, gold, segs=24, bevel=0.03, uv_s=0.5)
    a.rotation_euler = (PI / 2, 0, 0); a.location = T(0, spring, Gz); apply_all(a); G.append(a)
    pts = [(-2.5, spring), (-2.5, 9.0), (2.5, 9.0), (2.5, spring)] + [(3.0 * math.cos(t), spring + 3.0 * math.sin(t)) for t in np.linspace(0, PI, 25)[1:-1]]
    pts = [(-2.5, 9.0), (2.5, 9.0), (2.5, spring)] + [(2.95 * math.cos(t), spring + 2.95 * math.sin(t)) for t in np.linspace(0.12, PI - 0.12, 23)] + [(-2.5, spring)]
    sp = prism('Spandrel', pts, 1.0, marb, (0, -Gz, 0)); uvbox(sp, 1 / 3.0); G.append(sp)
    # lintel band with the medallions
    o = bx3('Lintel', (-4.6, 4.6), (9.45, 11.55), (Gz - 0.8, Gz + 0.8), marb, bev=0.05); uvbox(o, 1 / 3.0); G.append(o)
    G.append(bx3('LintelTrimL', (-4.75, 4.75), (9.4, 9.6), (Gz - 0.86, Gz + 0.86), gold, bev=0.04))
    G.append(bx3('LintelTrimH', (-4.75, 4.75), (11.45, 11.7), (Gz - 0.86, Gz + 0.86), gold, bev=0.04))
    joinp('GateBody', G)
    yc = 10.5; zf = Gz - 0.8                     # the lintel's front face (toward the town)
    meds = [('Q', 1.7, QUEEN), ('R', 1.6, ROOK), ('B', 1.6, BISHOP), ('N', 1.1, KNIGHT)]
    widths = sum(m[1] for m in meds) + 0.35 * 3; x = widths / 2   # left (seen from the town) = +X
    for tag, dia, sil in meds:
        xc = x - dia / 2; x -= dia + 0.35; R = dia / 2
        mm = pmat(f'GateMedal_{tag}', (0.98, 0.9, 0.7), 0.2); bb = mm.node_tree.nodes['Principled BSDF']
        bb.inputs['Emission Color'].default_value = (1.0, 0.8, 0.42, 1); bb.inputs['Emission Strength'].default_value = 0.15
        disc = cyl(f'MedalDisc_{tag}', R * 0.86, 0.1, T(xc, yc, zf - 0.05), mm, 48, (PI / 2, 0, 0))
        rim = lth(f'MedalRim_{tag}', [(R * 0.84, 0.0), (R, 0.0), (R, 0.1), (R * 0.95, 0.16), (R * 0.88, 0.16), (R * 0.84, 0.12), (R * 0.84, 0.0)], gold, 48)
        rim.rotation_euler = (-PI / 2, 0, 0); rim.location = T(xc, yc, zf - 0.0); apply_all(rim)
        sc = R * 0.95
        pc = prism(f'MedalPiece_{tag}', [(px * sc, pz * sc) for px, pz in sil], 0.09, gold, T(xc, yc, zf - 0.125), bevel=0.012)
        parts = [disc, rim, pc]
        if tag == 'Q':
            for k, (bx_, bz_) in enumerate(QUEEN_BALLS):
                parts.append(cyl(f'MedalBall_Q{k}', 0.065 * sc * (1.3 if k == 2 else 1), 0.09, T(xc + bx_ * sc, yc + bz_ * sc, zf - 0.125), gold, 16, (PI / 2, 0, 0)))
        g = group(f'Medal_{tag}', parts, T(xc, yc, zf - 0.1))
        add_empty(f'Medallion_{tag}', T(xc, yc, zf - 0.17))
    # the crown on top: a band and five points with balls
    C = [lth('CrownBand', [(0.0, 11.7), (1.5, 11.7), (1.55, 11.8), (1.45, 12.05), (0.0, 12.05)], gold, 40)]
    for k in range(5):
        xk = -1.2 + 0.6 * k; h = 12.6 if k == 2 else (12.4 if k in (1, 3) else 12.2)
        C.append(prism(f'CrownPt{k}', [(xk - 0.26, 12.0), (xk + 0.26, 12.0), (xk, h)], 0.3, gold, T(0, 0, Gz), bevel=0.02))
        C.append(ico(f'CrownBall{k}', 0.13, T(xk, h + 0.08, Gz), gold, sub=2))
    for o in C[:1]: o.location = T(0, 0, Gz); o.scale = (1, 0.35, 1)
    joinp('GateCrown', C)
    # the veil: arch-shaped plane in the opening
    vpts = [(-2.48, y0), (2.48, y0)] + [(2.48 * math.cos(t), spring + 2.48 * math.sin(t)) for t in np.linspace(0, PI, 25)] + [(-2.48, y0 + 0.01)]
    vpts = [(-2.48, y0), (2.48, y0)] + [(2.48 * math.cos(t), spring + 2.48 * math.sin(t)) for t in np.linspace(0, PI, 25)]
    vo = decal('GateVeil', vpts, veil, (0, -Gz, 0))
    add_empty('Veil', T(0, 1.35, Gz)); add_empty('GateTop', T(0, 12.8, Gz))
    done('ch_crown_gate')

if __name__ == '__main__':
    build()
