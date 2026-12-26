# #20 "I Was Too Big For The Door": THE CAST's modelled parts (cast part). Run: cd s20door && python3 src/models/t20_cast.py
# -> assets/t20_cast.glb. Worn nodes are in the R6 avatar's own rest space (studs, Blender Z-up, the avatar FRONT = +Y: head block
# +-0.6 round (0, 0, 4.5) z 3.9 .. 5.1, torso x +-1 / y +-0.5 / z 2 .. 4, arms x +-1..2, legs x 0..+-1 z 0..2; the avatar's
# LEFT = -X), as t17 / t18 / t19_cast.py; cast20.js parents each to its joint with the rest-pose transform. Props: own space
# (studs), origin + axes per node; cast20.js scales them (x the holder's world-per-stud).
#   hb_body       DANIEL'S BAGGY HOODIE (three sizes too big), the body: a loose fleece shell over the torso (x +-0.995 so it never
#                 clips the arms; y +-0.6; z 1.92 .. 4.0) with sag folds, a kangaroo pocket, two drawstrings with
#                 aglets and the HOOD bunched behind the neck (clear of the head block). Material t20c_fleece (cast20 recolours
#                 it to his hoodie blue), t20c_rib, t20c_cord, t20c_inner (the dark inside).
#   hb_hemFL/FR/BL/BR  the long hem (mid-thigh, z 2.12 .. 1.0) in four quarters (front / back x left / right), origin = the HIP AXIS (0, 0, 2.02):
#                 cast20 swings each quarter with its own thigh (the front ones when the leg goes forward, the back ones when it goes back) so the
#                 hem rides on the legs and never cuts them (inner x +-1.005, y +-0.53 > the leg blocks); a ribbed band at the bottom
#   hb_sleeveL/R  the sleeves, a foot PAST the hands (z 4.08 .. 1.25), loose folds, a rib cuff and a dark open end; origin = the
#                 shoulder top (+-1.5, 0, 4.08) so cast20 can shorten them along the arm (line 23: at the wrists = scale 0.75)
#   ky_hair       KYLE's SPIKY RED HAIR (head space, fitted on av_crowd_14's head): a cap + 17 spikes swept up and back
#   thermos       the tiny thermos (prop: origin = the body centre, +Z up): a steel body, a red grip band, the cup-cap, a handle
#   marker        the black felt marker (prop: origin = the grip centre, +Z toward the nib), the cap at -Z end
#   mop           the MOP (prop: origin = the handle top, the head toward -Z): a wooden handle 6.2 studs, a steel clamp, 46 grey
#                 cotton strands (a pure-geometry mop head) + a blue hang loop at the top
import bpy, bmesh, math, os
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 't19_cast.py')).read().rsplit('\nmain()', 1)[0]
_src = _src.replace("_src = open(os.path.join(HERE, 't17_cast.py')).read()", "_src = open(os.path.join(HERE, 't17_cast.py')).read()")
exec(compile(_src, 't19_cast.py', 'exec'))
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'assets', 't20_cast.glb')


def sq_ring(cx, cy, hx, hy, z, n=48, p=6.0, wob=None):
    """a superellipse ring (rounded rectangle) at height z; wob(a) -> radial factor"""
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n; c, s = math.cos(a), math.sin(a)
        x = math.copysign(abs(c) ** (2 / p), c) * hx; y = math.copysign(abs(s) ** (2 / p), s) * hy
        f = wob(a) if wob else 1.0
        out.append(Vector((cx + x * f, cy + y * f, z)))
    return out


def loft(name, rings, closed=True, cap0=False, cap1=False, m=None):
    bm = bmesh.new(); R = [[bm.verts.new(p) for p in r] for r in rings]; n = len(rings[0])
    for A, Bq in zip(R, R[1:]):
        for i in range(n if closed else n - 1):
            j = (i + 1) % n; bm.faces.new((A[i], A[j], Bq[j], Bq[i]))
    if cap0: bm.faces.new(R[0][::-1])
    if cap1: bm.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(bm, name); smooth(o)
    if m: o.data.materials.append(m)
    return o


def ao(o, fn):
    vcolor(o, lambda co: (lambda k: (k, k, k))(max(0.3, min(1.0, fn(co)))))


# ------------------------------------------------------------------------------------------------------------- BAGGY HOODIE
def hoodie_body(M):
    parts = []
    def wob(z):
        return lambda a: 1.0 + 0.012 * math.sin(a * 5 + z * 7) + 0.01 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, z * 3)))
    zs = [1.92 + (4.0 - 1.92) * k / 16 for k in range(17)]
    rings = []
    for z in zs:
        sag = 1.0 + 0.04 * math.exp(-((z - 2.35) / 0.35) ** 2)   # the fleece pools above the hem
        rings.append(sq_ring(0, 0, 0.995 if True else 1, 0.6 * sag, z, 56, 5.0, wob(z)))
        for p in rings[-1]: p.x = max(-0.995, min(0.995, p.x))
    # the shoulders round in toward the neck opening (under the head block: it hides the top)
    top = [sq_ring(0, 0, 0.995 * f, 0.6 * f, 4.0 + 0.06 * (1 - f) / 0.45, 56, 5.0) for f in (0.9, 0.7, 0.55)]
    body = loft('hb_shell', rings + top, cap1=True, m=M['fleece'])
    ao(body, lambda co: 0.82 + 0.18 * min(1, (co.z - 1.92) / 0.5) - 0.12 * max(0, abs(co.x) - 0.85) / 0.15)
    parts.append(body)
    # the kangaroo pocket (front, low): a slab with rounded side openings + a stitch line
    pk = rbox('hb_pocket', -0.62, 0.62, 0.585, 0.665, 2.18, 2.78, 0.04); pk.data.materials.append(M['fleece'])
    for v in pk.data.vertices:
        if v.co.z > 2.6: v.co.x *= 0.82 + 0.18 * (2.78 - v.co.z) / 0.18
    ao(pk, lambda co: 0.78 + 0.2 * (co.y - 0.585) / 0.08); parts.append(pk)
    # the neck rib (a collar ring round the head's base, outside the head block +-0.6)
    # the hood bunched behind the neck (clear of the head's back face y -0.6)
    hood = ball('hb_hood', 1.0, (0, -0.86, 4.08), M['fleece'], sc=(0.78, 0.24, 0.3), seg=28)
    for v in hood.data.vertices:
        if v.co.y > -0.66: v.co.y = -0.66 - 0.01 * (v.co.y + 0.66)
    fluff(hood, 0.03, 4.0, 3); ao(hood, lambda co: 0.65 + 0.35 * min(1, (co.z - 3.8) / 0.5)); parts.append(hood)
    hoodin = ball('hb_hood_in', 1.0, (0, -0.8, 4.2), M['inner'], sc=(0.6, 0.12, 0.16), seg=20)
    for v in hoodin.data.vertices:
        if v.co.y > -0.665: v.co.y = -0.665
    parts.append(hoodin)
    # drawstrings with aglets (hang from the neck front, clear of the head front y 0.6: they start below the chin z 3.9)
    for sx in (-0.2, 0.2):
        pts = [Vector((sx, 0.62, 3.95)), Vector((sx * 1.05, 0.645, 3.7)), Vector((sx * 1.1, 0.65, 3.42))]
        parts.append(tube('hb_cord', bez(pts, 8), 0.028, M['cord'], 8))
        parts.append(cyl('hb_aglet', 0.034, 0.09, (sx * 1.1, 0.652, 3.35), m=M['aglet'], verts=12))
    return join(parts, 'hb_body')


def hem_half(M, front, side):
    """the long hem: a U half (front y > 0 or back) from z 2.12 down to 1.0, flaring a little; origin = the hip axis"""
    sg = 1 if front else -1; N = 40
    def half(hx, hy, z, flare):
        out = []
        for i in range(N + 1):
            a0 = (0 if side > 0 else math.pi / 2) if front else (math.pi if side < 0 else 1.5 * math.pi)
            a = a0 + (math.pi / 2) * i / N
            c, s = math.cos(a), math.sin(a)
            x = math.copysign(abs(c) ** (2 / 5.0), c) * hx * flare; y = math.copysign(abs(s) ** (2 / 5.0), s) * hy * flare
            y += 0.012 * math.sin(i * 0.9 + z * 5)   # soft folds
            out.append(Vector((x, y, z)))
        return out
    zs = [2.12 - (2.12 - 1.0) * k / 10 for k in range(11)]
    outer = [half(1.06, 0.62, z, 1.0 + 0.03 * (2.12 - z)) for z in zs]
    inner = [half(1.005, 0.535, z, 1.0 + 0.03 * (2.12 - z)) for z in zs]
    bm = bmesh.new(); O = [[bm.verts.new(p) for p in r] for r in outer]; I = [[bm.verts.new(p) for p in r] for r in inner]
    for A, Bq in zip(O, O[1:]):
        for i in range(N): bm.faces.new((A[i], A[i + 1], Bq[i + 1], Bq[i]))
    for A, Bq in zip(I, I[1:]):
        for i in range(N): bm.faces.new((A[i + 1], A[i], Bq[i], Bq[i + 1]))
    for R1, R2 in ((O[0], I[0]), (O[-1], I[-1])):
        for i in range(N): bm.faces.new((R1[i], R2[i], R2[i + 1], R1[i + 1]))
    for k in range(len(zs) - 1):   # the side edges (the split at y = 0)
        for e in (0, N): bm.faces.new((O[k][e], O[k + 1][e], I[k + 1][e], I[k][e]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_from_bm(bm, 'hb_hem'); smooth(o); o.data.materials.append(M['fleece']); o.data.materials.append(M['rib'])
    for p in o.data.polygons: p.material_index = 1 if p.center.z < 1.16 else 0
    ao(o, lambda co: 0.72 + 0.28 * min(1, (co.z - 1.0) / 1.1))
    o.name = ('hb_hemF' if front else 'hb_hemB') + ('R' if side > 0 else 'L'); o.data.name = o.name
    set_origin(o, Vector((0, 0, 2.02))); return o


def sleeve(M, side):
    """a baggy sleeve round the arm block (x 1..2 right / -2..-1 left), a foot past the hand, open end; origin = the shoulder top"""
    cx = 1.5 * side; zs = [4.08 - (4.08 - 1.25) * k / 18 for k in range(19)]
    rings = []
    for k, z in enumerate(zs):
        u = (4.08 - z) / (4.08 - 1.25)
        hx = 0.505 + 0.05 * u + 0.025 * math.sin(u * 19); hy = 0.53 + 0.05 * u + 0.025 * math.sin(u * 19 + 1)
        r = sq_ring(cx, 0, hx, hy, z, 40, 4.5, lambda a: 1.0 + 0.01 * math.sin(a * 6 + z * 9))
        for p in r:   # never inside the body shell (the inner side flat at x 1.005)
            p.x = max(p.x, 1.005) if side > 0 else min(p.x, -1.005)
        rings.append(r)
    # the shoulder cap (domed over the top of the arm)
    cap = [sq_ring(cx, 0, 0.505 * f, 0.53 * f, 4.08 + 0.1 * (1 - f) ** 0.6, 40, 4.5) for f in (0.8, 0.5, 0.2)]
    sl = loft('hb_sl', cap[::-1] + rings, cap0=True, m=M['fleece'])
    ao(sl, lambda co: 0.75 + 0.25 * math.cos((co.z - 3.0) * 0.6))
    clamp = lambda r: [Vector((max(p.x, 1.005) if side > 0 else min(p.x, -1.005), p.y, p.z)) for p in r]
    cuff = loft('hb_cuff', [clamp(sq_ring(cx + 0.04 * side, 0, 0.58, 0.62, z, 40, 4.5)) for z in (1.42, 1.33, 1.24)], m=M['rib'])
    inside = loft('hb_slin', [[Vector((max(p.x, 1.04) if side > 0 else min(p.x, -1.04), p.y, p.z)) for p in sq_ring(cx, 0, 0.5, 0.52, z, 40, 4.5)] for z in (1.25, 1.6, 1.9)], cap1=True, m=M['inner'])
    o = join([sl, cuff, inside], 'hb_sleeveR' if side > 0 else 'hb_sleeveL')
    set_origin(o, Vector((cx, 0, 4.08))); return o


# ------------------------------------------------------------------------------------------------------------- KYLE'S HAIR
def kyle_hair(M, tree):
    C = Vector((0, 0, 4.5))
    def shape(d): return 0.66
    def keep(c, d):
        if d.y > 0.3: return c.z > 4.9 - 0.1 * (1 - d.y)
        return c.z > 4.55 - 0.25 * max(0, -d.y)
    cap = shell_on(tree, 'ky_cap', C, shape, keep, 0.05, 64, 40, th=0.05)
    cap.data.materials.append(M['kyhair'])
    parts = [cap]
    import random; rnd = random.Random(20)
    spikes = []
    for row, (el, n, L) in enumerate(((62, 7, 0.42), (40, 7, 0.38), (78, 3, 0.36))):
        for i in range(n):
            az = (i / n) * 2 * math.pi + row * 0.4
            if row == 1 and math.cos(az) > 0.6: continue    # none straight over the face
            d = Vector((math.sin(az) * math.cos(math.radians(el)), math.cos(az) * math.cos(math.radians(el)), math.sin(math.radians(el)))).normalized()
            base_r = hdist(tree, C, d) + 0.03; base = C + d * base_r
            if base.z < 4.75: continue
            up = (d + Vector((0, -0.45, 0.9))).normalized()   # swept up and back
            Ls = L * (0.85 + 0.3 * rnd.random())
            pts = [base - d * 0.06, base + up * Ls * 0.5 + d * 0.04, base + up * Ls]
            spikes.append(tube('ky_spike', bez(pts, 6), 0.1, M['kyhair'], 10, lambda u: 0.13 * (1 - u) ** 1.2 + 0.005))
    # a front fringe of three short spikes pointing up off the forehead
    for x in (-0.28, 0.0, 0.28):
        b = Vector((x, 0.5, 4.92)); spikes.append(tube('ky_fr', bez([b, b + Vector((x * 0.2, 0.1, 0.18)), b + Vector((x * 0.3, 0.05, 0.36))], 6), 0.1, M['kyhair'], 10, lambda u: 0.11 * (1 - u) ** 1.2 + 0.005))
    parts += spikes
    for q in parts: vcolor(q, lambda co: (lambda k: (k, k * 0.9, k * 0.8))(0.6 + 0.4 * min(1, max(0, (co.z - 4.7) / 0.7))))
    return join(parts, 'ky_hair')


# ------------------------------------------------------------------------------------------------------------- PROPS
def thermos(M):
    body = cyl('th_body', 0.16, 0.6, (0, 0, 0), m=M['steel'], verts=28)
    band = cyl('th_band', 0.165, 0.18, (0, 0, -0.05), m=M['red'], verts=28)
    neck = cyl('th_neck', 0.13, 0.06, (0, 0, 0.33), m=M['steel2'], verts=28)
    cup = cyl('th_cup', 0.175, 0.2, (0, 0, 0.45), m=M['red'], verts=28, r2=0.15)
    base = cyl('th_base', 0.15, 0.04, (0, 0, -0.31), m=M['steel2'], verts=28)
    h = tube('th_handle', bez([Vector((0.16, 0, 0.18)), Vector((0.3, 0, 0.1)), Vector((0.3, 0, -0.12)), Vector((0.16, 0, -0.2))], 10), 0.035, M['black'], 8)
    for q in (body, band, neck, cup, base): bevel(q, 0.01)
    return join([body, band, neck, cup, base, h], 'thermos')


def marker(M):
    body = cyl('mk_body', 0.06, 0.5, (0, 0, 0), m=M['white'], verts=20)
    grip = cyl('mk_grip', 0.064, 0.16, (0, 0, 0.12), m=M['black'], verts=20)
    cone = cyl('mk_cone', 0.06, 0.08, (0, 0, 0.29), m=M['black'], verts=20, r2=0.03)
    nib = cyl('mk_nib', 0.025, 0.05, (0, 0, 0.355), m=M['black'], verts=12, r2=0.012)
    capE = cyl('mk_end', 0.066, 0.08, (0, 0, -0.26), m=M['black'], verts=20)
    for q in (body,): bevel(q, 0.008)
    return join([body, grip, cone, nib, capE], 'marker')


def mop(M):
    parts = []
    hd = cyl('mop_handle', 0.07, 6.2, (0, 0, -3.1), m=M['wood'], verts=16); grain(hd, 6, 0.15); parts.append(hd)
    parts.append(torus('mop_loop', 0.09, 0.02, (0, 0, 0.06), rot=(math.pi / 2, 0, 0), m=M['blue'], seg=16, mseg=6))
    parts.append(cyl('mop_cap', 0.08, 0.1, (0, 0, -0.02), m=M['blue'], verts=16))
    cl = cyl('mop_clamp', 0.16, 0.26, (0, 0, -6.25), m=M['steel'], verts=20, r2=0.12); parts.append(cl)
    import random; rnd = random.Random(7)
    for i in range(46):
        a = 2 * math.pi * i / 46 + rnd.random() * 0.1; r0 = 0.1 + 0.04 * (i % 2)
        L = 1.05 + 0.3 * rnd.random(); out = 0.35 + 0.25 * rnd.random()
        b = Vector((math.cos(a) * r0, math.sin(a) * r0, -6.32))
        pts = [b, b + Vector((math.cos(a) * out * 0.5, math.sin(a) * out * 0.5, -L * 0.45)), b + Vector((math.cos(a) * out, math.sin(a) * out, -L))]
        s = tube('mop_str', bez(pts, 7), 0.045, M['cotton'], 6); parts.append(s)
    for q in parts[4:]: vcolor(q, lambda co: (lambda k: (k, k, k))(0.65 + 0.35 * noise.noise(co * 3) ** 2 + 0.15))
    return join(parts, 'mop')


def main():
    reset()
    M = {
        'fleece': pmat('t20c_fleece', (0.2, 0.45, 0.85), 0.95, True),
        'rib': pmat('t20c_rib', (0.17, 0.38, 0.74), 0.95, True),
        'inner': pmat('t20c_inner', (0.05, 0.08, 0.16), 1.0, False),
        'cord': pmat('t20c_cord', (0.93, 0.93, 0.95), 0.8, False),
        'aglet': pmat('t20c_aglet', (0.75, 0.75, 0.78), 0.3, False, 0.7),
        'kyhair': pmat('t20c_kyle_hair', (0.86, 0.2, 0.06), 0.7, True),
        'steel': pmat('t20c_steel', (0.78, 0.8, 0.84), 0.3, False, 0.8),
        'steel2': pmat('t20c_steel2', (0.55, 0.57, 0.62), 0.35, False, 0.8),
        'red': pmat('t20c_red', (0.82, 0.12, 0.1), 0.5, False),
        'black': pmat('t20c_black', (0.06, 0.06, 0.07), 0.6, False),
        'white': pmat('t20c_white', (0.94, 0.94, 0.92), 0.5, False),
        'wood': pmat('t20c_wood', (0.66, 0.46, 0.26), 0.7, True),
        'blue': pmat('t20c_blue', (0.15, 0.4, 0.85), 0.5, False),
        'cotton': pmat('t20c_cotton', (0.86, 0.85, 0.8), 1.0, True),
    }
    tK = tree_of('av_crowd_14')
    objs = [hoodie_body(M), hem_half(M, True, 1), hem_half(M, True, -1), hem_half(M, False, 1), hem_half(M, False, -1), sleeve(M, -1), sleeve(M, 1), kyle_hair(M, tK), thermos(M), marker(M), mop(M)]
    for o in objs:
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        print('NODE', o.name, 'faces', len(o.data.polygons), 'loc', [round(x, 3) for x in o.location], 'min', [round(min(v[i] for v in bb), 3) for i in range(3)], 'max', [round(max(v[i] for v in bb), 3) for i in range(3)])
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_attributes=True)
    print('->', OUT)


main()
