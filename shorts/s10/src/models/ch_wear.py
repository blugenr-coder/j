# s10 "The Last Street": the kids' chess headwear + the toy knight (docs/ASSETS.md 5.4). Blender Z up, FRONT -Y (three +Z =
# the face side of an R6 avatar at rotY PI... i.e. the avatar's face side), 1 unit = 1 scene unit, built for Daniel's head
# (av2_daniel: head top y 1.952, head radius 0.235 at the brow; his hair r ~0.33 at the hat rim). Origin = the centre of the
# head top (the seat). sets.js cast() fits every piece to its wearer (docs/CAST_NOTES.md):
#   Cap   (pawn hat + knight head) the skull cap, rim at z -0.09 (head y 1.862 on Daniel: above the glasses 1.84). Its own node so
#         the code can scale it in x / depth to cover the wearer's hair cross-section at the rim (the hair above the rim is cut).
#   Top / Horse  everything above the cap (uniform scale with the head).
#   ch_pawn_hat     Cap + Top (collar disc, neck, ball): ivory 'PawnHat' / 'PawnBall'. Daniel 2.43 tall with it.
#   ch_knight_head  Cap + Collar + Horse (classic knight profile, mane, ears, big friendly eyes, nostrils): 'KnightIvory', trim
#                   'KnightGold', eyes 'KnightEye' / 'KnightEyeHi', nostrils 'KnightDark'. Muzzle tip forward 0.32, ears to 0.82
#                   (Daniel 2.77). Mane back <= 0.25 (Mia rides behind him, STAGING 0.4).
#   ch_queen_crown  origin = the band's bottom centre: band (inner r 0.25, outer 0.28, 0.16 tall), 8 points on the band to 0.42
#                   with pearls, a red velvet dome inside, a ball-and-cross finial to 0.60. 'CrownGold', 'CrownPearl',
#                   'CrownVelvet', 'CrownJewel'. Empty 'StackTop' (z 0.445): the next crown's band bottom rests on the pearls.
#   ch_toy_knight   the wooden toy knight for the coffee table (0.34 tall, base r 0.08); 'ToyWood', 'ToyFelt'.
# Run: python3 src/models/ch_wear.py [pawn_hat knight_head queen_crown toy_knight]
from bt2kit import *
import bmesh

IVORY = (0.89, 0.86, 0.79)


def solid_lathe(name, outer, inner, m, segs=48):
    """closed solid of revolution: outer profile bottom->top, inner profile bottom->top (joined at the bottom rim and the top)"""
    prof = list(outer) + list(reversed(inner))
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for (r, z) in prof:
        rings.append([bm.verts.new((r * math.cos(2 * PI * i / segs), r * math.sin(2 * PI * i / segs), z)) for i in range(segs)])
    for a, b in zip(rings, rings[1:] + [rings[0]]):
        for i in range(segs):
            j = (i + 1) % segs; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50)); o.data.materials.append(m); return o


def cap(m):
    # a snug skull cap: rolled rim at z -0.09 (outer r 0.272, inner 0.258: the head is r 0.235 there, the hair under it is drawn
    # in to r 0.25 by the code), the dome up to the collar underside (z 0.035)
    outer = [(0.262, -0.096), (0.270, -0.090), (0.274, -0.078), (0.272, -0.055), (0.262, -0.025), (0.245, 0.005), (0.220, 0.028), (0.0, 0.045)]
    inner = [(0.256, -0.096), (0.256, -0.07), (0.248, -0.04), (0.232, -0.012), (0.20, 0.012), (0.0, 0.025)]
    return solid_lathe('Cap', outer, inner, m, 56)


def collar(name, m, r=0.31):
    return lathe(name, [(0.0, 0.03), (r - 0.03, 0.03), (r - 0.005, 0.038), (r, 0.06), (r - 0.005, 0.082), (r - 0.03, 0.09), (0.0, 0.092)], m, 56)


def build_pawn_hat():
    reset(); seed(1001)
    M = pmat('PawnHat', IVORY, 0.5); MB = pmat('PawnBall', (0.93, 0.91, 0.85), 0.42)
    c = cap(M)
    col = collar('Collar', M)
    neck = lathe('Neck', [(0.0, 0.09), (0.150, 0.09), (0.128, 0.13), (0.108, 0.18), (0.100, 0.22), (0.104, 0.25), (0.13, 0.262), (0.13, 0.275), (0.0, 0.28)], M, 48)
    ball = blob('Ball', 0.16, (0, 0, 0.405), MB, seg=40, rings=24)
    top = join_list('Top', [col, neck, ball])
    finish('ch_pawn_hat')


def profile_slab(name, pts, half_w, m, taper=None):
    """side-profile polygon pts [(f, h)] (f forward = -Y) extruded across X (+-half_w); taper(f, h) -> x scale"""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    L = [bm.verts.new((-half_w * (taper(f, h) if taper else 1), -f, h)) for f, h in pts]
    R = [bm.verts.new((half_w * (taper(f, h) if taper else 1), -f, h)) for f, h in pts]
    n = len(pts)
    bm.faces.new(L); bm.faces.new(list(reversed(R)))
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((L[i], R[i], R[j], L[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    # the two side ngons are triangulated first (an ngon under smooth shading pinches into dark creases), then the edges round
    bm = bmesh.new(); bm.from_mesh(o.data); big = [f for f in bm.faces if len(f.verts) > 4]
    bmesh.ops.triangulate(bm, faces=big, quad_method='BEAUTY', ngon_method='BEAUTY'); bm.to_mesh(o.data); bm.free()
    md = o.modifiers.new('bv', 'BEVEL'); md.width = 0.04 * (half_w / 0.125); md.segments = 6; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(50)
    bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))
    o.data.materials.append(m); return o


# the knight's side profile (f forward, h up), clockwise from the back of the neck base; built for Daniel (scale 1)
KNIGHT = [(-0.19, 0.085), (-0.215, 0.20), (-0.205, 0.33), (-0.165, 0.46), (-0.10, 0.58), (-0.035, 0.665), (0.03, 0.705),
          (0.10, 0.700), (0.17, 0.675), (0.24, 0.635), (0.295, 0.600), (0.322, 0.565), (0.325, 0.520), (0.305, 0.485),
          (0.25, 0.470), (0.18, 0.462), (0.12, 0.435), (0.085, 0.385), (0.085, 0.31), (0.115, 0.215), (0.16, 0.13), (0.185, 0.085)]


def knight_body(prefix, M, MG, ME, MH, MD, s=1.0, mane=True, base=None):
    """the horse (profile slab + ears + eyes + nostrils + mane) at scale s; returns the list of objects"""
    P = [(f * s, h * s) for f, h in KNIGHT]
    hw = 0.125 * s
    taper = lambda f, h: 1.0 - 0.28 * max(0.0, min(1.0, (f / s - 0.16) / 0.16)) - 0.10 * max(0.0, min(1.0, (0.30 - h / s) / 0.2)) * 0
    body = profile_slab(prefix + 'Body', P, hw, M, taper)
    obs = [body]
    for sd in (-1, 1):   # ears: rounded cones leaning a little forward and out
        e = cyl(f'{prefix}Ear{sd}', 0.045 * s, 0.16 * s, (sd * 0.062 * s, -0.005 * s, 0.735 * s), M, verts=16)
        bm = bmesh.new(); bm.from_mesh(e.data)
        for v in bm.verts:   # taper to a rounded tip
            t = (v.co.z + 0.08 * s) / (0.16 * s); k = 1.0 - 0.78 * max(0.0, min(1.0, t))
            v.co.x *= k; v.co.y *= k * 0.8
        bm.to_mesh(e.data); bm.free()
        e.rotation_euler = (-0.18, sd * 0.22, 0); bpy.ops.object.select_all(action='DESELECT'); e.select_set(True)
        bpy.context.view_layer.objects.active = e; bpy.ops.object.transform_apply(rotation=True); bpy.ops.object.shade_smooth()
        obs.append(e)
        # eyes: big friendly dark glossy ovals on the head's sides, angled a little forward, with a white catch-light
        ex, ey, ez = sd * (hw * 0.80 + 0.012 * s), -0.155 * s, 0.615 * s
        eo = blob(f'{prefix}Eye{sd}', 0.052 * s, (ex, ey, ez), ME, scale=(0.42, 1.0, 1.12), seg=20, rings=12, rot=(0, 0, sd * 0.38))
        hi = blob(f'{prefix}EyeHi{sd}', 0.014 * s, (ex + sd * 0.019 * s, ey - 0.018 * s, ez + 0.022 * s), MH, seg=10, rings=6)
        obs += [eo, hi]
        # nostril: a small dark oval on the muzzle front
        no = blob(f'{prefix}Nostril{sd}', 0.022 * s, (sd * 0.045 * s, -0.318 * s, 0.535 * s), MD, scale=(0.8, 0.45, 1.0), seg=12, rings=8)
        obs.append(no)
    if mane:   # carved mane: a row of rounded tufts along the back of the neck (gold-trimmed edge), back <= 0.25
        for k in range(7):
            t = k / 6.0
            f = -0.215 + 0.16 * t * t + 0.02 * t; h = 0.17 + 0.47 * t
            f = [(-0.212, 0.17), (-0.218, 0.25), (-0.212, 0.33), (-0.192, 0.40), (-0.165, 0.47), (-0.13, 0.535), (-0.085, 0.60)][k]
            fb, hb = f
            m = blob(f'{prefix}Mane{k}', 0.05 * s, (0, -(fb + 0.012) * s, hb * s), MG, scale=(0.75, 0.70, 1.15), seg=16, rings=10, rot=(0.5 * t, 0, 0))
            obs.append(m)
    return obs


def build_knight_head():
    reset(); seed(1002)
    M = pmat('KnightIvory', IVORY, 0.45); MG = pmat('KnightGold', (0.86, 0.66, 0.30), 0.3, 0.8)
    ME = pmat('KnightEye', (0.05, 0.045, 0.06), 0.15); MH = pmat('KnightEyeHi', (1, 1, 1), 0.3); MD = pmat('KnightDark', (0.33, 0.27, 0.22), 0.7)
    c = cap(M)
    col = collar('Collar', M, r=0.285)   # (narrower than the pawn's 0.31: Mia's pawn hat rides just behind it, STAGING 0.4)
    trim = torus('CollarTrim', 0.283, 0.011, (0, 0, 0.06), MG, maj=56, mino=8)
    obs = knight_body('', M, MG, ME, MH, MD)
    horse = join_list('Horse', [col, trim] + obs)
    finish('ch_knight_head')


def build_queen_crown():
    reset(); seed(1003)
    G = pmat('CrownGold', (0.95, 0.72, 0.28), 0.24, 1.0); PL = pmat('CrownPearl', (0.96, 0.94, 0.90), 0.3)
    V = pmat('CrownVelvet', (0.62, 0.08, 0.12), 0.85); J = pmat('CrownJewel', (0.85, 0.06, 0.10), 0.12)
    band = solid_lathe('Band', [(0.25, 0.0), (0.282, 0.0), (0.288, 0.012), (0.288, 0.148), (0.282, 0.16)], [(0.25, 0.0), (0.25, 0.16)], G, 64)
    # rims: rolled gold beads at the band bottom and top
    r0 = torus('RimLow', 0.284, 0.012, (0, 0, 0.012), G, maj=64, mino=8); r1 = torus('RimHigh', 0.284, 0.010, (0, 0, 0.152), G, maj=64, mino=8)
    obs = [band, r0, r1]
    for k in range(8):   # points: curved triangular plates on the band (mid radius 0.266), each with a pearl on top
        a0 = 2 * PI * k / 8; w = 2 * PI / 8 * 0.42
        me = bpy.data.meshes.new(f'Point{k}'); bm = bmesh.new()
        N = 8; vs_o, vs_i = [], []
        for i in range(N + 1):
            u = i / N; a = a0 - w + 2 * w * u
            for (lst, rr) in ((vs_o, 0.280), (vs_i, 0.254)):
                lst.append((bm.verts.new((rr * math.cos(a), rr * math.sin(a), 0.15)), a))
        apx_o = bm.verts.new((0.272 * math.cos(a0), 0.272 * math.sin(a0), 0.405)); apx_i = bm.verts.new((0.258 * math.cos(a0), 0.258 * math.sin(a0), 0.405))
        for i in range(N):
            bm.faces.new((vs_o[i][0], vs_o[i + 1][0], apx_o)); bm.faces.new((vs_i[i + 1][0], vs_i[i][0], apx_i))
            bm.faces.new((vs_o[i + 1][0], vs_o[i][0], vs_i[i][0], vs_i[i + 1][0]))
        bm.faces.new((vs_o[0][0], vs_i[0][0], apx_i, apx_o)); bm.faces.new((vs_i[N][0], vs_o[N][0], apx_o, apx_i))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(f'Point{k}', me); bpy.context.collection.objects.link(o); o.data.materials.append(G); obs.append(o)
        obs.append(blob(f'Pearl{k}', 0.026, (0.266 * math.cos(a0), 0.266 * math.sin(a0), 0.419), PL, seg=14, rings=8))
        # a small red jewel on the band under each point
        obs.append(blob(f'Jewel{k}', 0.022, (0.289 * math.cos(a0), 0.289 * math.sin(a0), 0.08), J, scale=(1, 1, 1.25), seg=12, rings=8))
    dome = solid_lathe('Velvet', [(0.248, 0.10), (0.245, 0.20), (0.225, 0.29), (0.18, 0.36), (0.11, 0.405), (0.0, 0.42)],
                       [(0.236, 0.10), (0.233, 0.20), (0.213, 0.28), (0.17, 0.35), (0.10, 0.39), (0.0, 0.405)], V, 48)
    obs.append(dome)
    obs.append(lathe('FinialBase', [(0.0, 0.415), (0.05, 0.415), (0.045, 0.44), (0.0, 0.445)], G, 24))
    obs.append(blob('FinialBall', 0.045, (0, 0, 0.485), G, seg=20, rings=12))
    obs.append(kbox('CrossV', (0.022, 0.022, 0.085), (0, 0, 0.565), G, 0.0, 1))
    obs.append(kbox('CrossH', (0.065, 0.022, 0.022), (0, 0, 0.575), G, 0.0, 1))
    crown = join_list('Crown', obs)
    empty('StackTop', (0, 0, 0.445))
    finish('ch_queen_crown')


def build_toy_knight():
    reset(); seed(1004)
    W = pmat('ToyWood', (0.80, 0.62, 0.40), 0.35); F = pmat('ToyFelt', (0.12, 0.30, 0.16), 0.95)
    ME = pmat('ToyEye', (0.10, 0.07, 0.05), 0.3); MH = pmat('ToyEyeHi', (0.95, 0.9, 0.8), 0.4); MD = pmat('ToyDark', (0.45, 0.30, 0.18), 0.5)
    s = 0.40
    base = lathe('Base', [(0.0, 0.0), (0.080, 0.0), (0.082, 0.012), (0.074, 0.030), (0.058, 0.040), (0.052, 0.050), (0.0, 0.050)], W, 32)
    felt = cyl('Felt', 0.079, 0.004, (0, 0, 0.002), F, verts=32)
    obs = knight_body('T', W, W, ME, MH, MD, s=s, mane=True)
    for o in obs: o.location.z += 0.02   # sits on the base (the profile's bottom is at h 0.085 * s)
    knight = join_list('ToyKnight', [base, felt] + obs)
    finish('ch_toy_knight')


if __name__ == '__main__':
    for w_ in (sys.argv[1:] or ['pawn_hat', 'knight_head', 'queen_crown', 'toy_knight']): globals()['build_' + w_]()
