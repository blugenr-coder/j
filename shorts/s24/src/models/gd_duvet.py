# s8 "Mia's Guards": Mia's duvet (FIX r8: replaces the `bed` asset's thin 'Duvet' sheet on her bed and act1's hemisphere hump).
# Coordinates = the `bed` asset's own (Blender): x across the bed (mattress +-1.12), y along it (headboard +Y at 1.90, footboard
# inner face -1.83), z up (mattress top 0.85, pillow 0.83-1.11 at y 1.38). Place it with EXACTLY the bed's transform (sets.js
# parents it to SET.miaBed), so it always sits on that mattress.
#   gd_duvet       'made' bed: a puffy pink kid's duvet (top ~1.0, the acts' DUVET 1.03 surface), turned down at y 0.95 with a lilac
#                  cuff, sides draped over the rails to z ~0.64 in soft folds, the foot end tucked down inside the footboard.
#                  For kneeling / crawling / sitting ON the bed (lines 14-16, 20-38).
#   gd_duvet_lap   the same duvet folded back to her waist (edge y 0.70, cuff on her lap) with a soft hump over her legs (top ~1.30
#                  from y 0.72 to 0.05): Mia sits up against the pillow on the SHEET (hips y 0.85-1.05, seat 0.87) with her legs
#                  under it (lines 8, 17, 18).
# Closed shells (top, underside resting on the mattress at 0.862, edge walls): no open edges, no back faces, no z-fight with the
# mattress (0.012 above it). Materials: 'MiaDuvet' (pink cotton with little white stars and hearts), 'MiaDuvetCuff' (lilac
# reverse with white dots), recolourable.
# Run: python3 src/models/gd_duvet.py [made lap]
from gdkit import *
from PIL import Image, ImageDraw

def fabric_print(base, motif, size=512, seed_=901, dots=False):
    """Soft cotton print: base colour, fine weave, a scatter of small white stars / hearts (or polka dots), tileable."""
    S_ = size; img = Image.new('RGB', (S_, S_), tuple(int(c * 255) for c in base)); d = ImageDraw.Draw(img)
    rng = np.random.default_rng(seed_)
    n = 6
    for j in range(n):
        for i in range(n):
            cx = (i + 0.5 + 0.5 * (j % 2)) * S_ / n + rng.uniform(-10, 10); cy = (j + 0.5) * S_ / n + rng.uniform(-10, 10)
            for ox in (-S_, 0, S_):
                for oy in (-S_, 0, S_):
                    x, y = cx + ox, cy + oy
                    if dots: d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=motif); continue
                    if (i + j) % 2 == 0:   # five-point star
                        r0, r1, a0 = 17, 7.5, rng.uniform(0, 1.2)
                        pts = [(x + (r0 if k % 2 == 0 else r1) * math.cos(a0 + k * PI / 5 - PI / 2), y + (r0 if k % 2 == 0 else r1) * math.sin(a0 + k * PI / 5 - PI / 2)) for k in range(10)]
                        d.polygon(pts, fill=motif)
                    else:                 # heart
                        s = 8.5; d.ellipse((x - 2 * s, y - 1.6 * s, x, y + 0.4 * s), fill=motif); d.ellipse((x, y - 1.6 * s, x + 2 * s, y + 0.4 * s), fill=motif)
                        d.polygon([(x - 1.95 * s, y - 0.3 * s), (x + 1.95 * s, y - 0.3 * s), (x, y + 2.0 * s)], fill=motif)
    a = np.asarray(img).astype(np.float32) / 255
    yy, xx = np.mgrid[0:S_, 0:S_]
    weave = 0.96 + 0.04 * np.sin(xx * PI / 2.0) * np.sin(yy * PI / 2.0)
    mott = 0.97 + 0.05 * fbm(S_, seed_ + 1, (4, 8, 16))
    return np.clip(a * (weave * mott)[..., None], 0, 1)

# ---------------------------------------------------------------------------------------------------- the surface
EX = 1.10; R = 0.12; ZHEM = 0.64; YFOOT = -1.80; ZIN = 0.862; T = 0.07

def shape(y_edge, hump):
    """Return f(s, y) -> outer point (x, y, z) for the arc-length s across (0 = centre) and y along the bed."""
    def ztop(x, y):
        z = 0.985 + 0.02 * (1 - min(1.0, (x / EX) ** 2))                         # a little loft in the middle
        z += 0.010 * math.cos(x * 5.7) * math.cos(y * 5.1)                         # soft quilt puffs (no hard seams)
        z += 0.006 * math.sin(x * 2.3 + y * 3.1) * math.sin(y * 1.7 - x * 0.9)
        # a few long soft wrinkles running in from the sides (a slept-in duvet, not a slab)
        for (yc, ang, amp) in ((-0.55, 0.5, 0.016), (-1.2, -0.4, 0.014), (0.15, 0.3, 0.012)):
            dd = (y - yc) * math.cos(ang) - x * math.sin(ang)
            z += amp * math.exp(-(dd / 0.07) ** 2) * min(1.0, abs(x) / 0.6)
        if hump:
            ax = abs(x); bx = 1.0 if ax < 0.40 else (0.5 + 0.5 * math.cos(PI * min(1.0, (ax - 0.40) / 0.42)))
            if y >= 0.20: by = 1.0
            else: by = 0.5 + 0.5 * math.cos(PI * min(1.0, (0.20 - y) / 0.42))   # the toes end slopes down softly
            z += 0.30 * bx * by + 0.012 * math.sin(y * 13 + x * 4) * bx * by      # folds across the shins
        if y < YFOOT + 0.14:                                                        # the foot end rolls down inside the footboard
            k = (YFOOT + 0.14 - y) / 0.14; z -= 0.10 * k * k
        return z
    arc = PI / 2 * R
    def f(s, y):
        a_s = abs(s); sg = 1 if s >= 0 else -1
        if a_s <= EX: x = s; return (x, y, ztop(x, y))
        zt = ztop(sg * EX, y)
        if a_s <= EX + arc:
            a = (a_s - EX) / R; return (sg * (EX + R * math.sin(a)), y, zt - R * (1 - math.cos(a)))
        d = a_s - EX - arc                                                          # hanging part
        fold = (0.034 * math.sin(y * 6.1 + 1.1) + 0.014 * math.sin(y * 13.7 + 0.4)) * min(1.0, d / 0.16)
        flare = 0.07 * d
        return (sg * (EX + R + flare + fold), y, zt - R - d)
    def s_max(y): return EX + arc + (ztop(EX, y) - R - (ZHEM + 0.028 * math.sin(y * 6.1 + 2.6) + 0.01 * math.sin(y * 17.0)))
    return f, s_max

def shell(name, f, s_max, y0, y1, m, nu=84, nv=110, uv=1.0):
    """Closed shell: outer grid (s across, y along), the underside (resting on the mattress / offset inward), edge walls."""
    ys = np.linspace(y0, y1, nv)
    O = np.zeros((nu, nv, 3))
    for j, y in enumerate(ys):
        sm = s_max(y)
        for i, u in enumerate(np.linspace(-1, 1, nu)):
            s = sm * math.copysign(abs(u) ** 1.0, u); O[i, j] = f(s, y)
    # normals by finite differences (outward / up)
    du = np.gradient(O, axis=0); dv = np.gradient(O, axis=1); N = np.cross(dv, du)
    N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9
    if N[nu // 2, nv // 2, 2] < 0: N = -N
    I = O - N * T
    flat = np.abs(I[..., 0]) < 1.125
    I[..., 2] = np.where(flat, ZIN, I[..., 2])
    I[..., 0] = np.where(flat, I[..., 0], np.sign(I[..., 0]) * np.maximum(np.abs(I[..., 0]), 1.15))
    V = list(map(tuple, O.reshape(-1, 3))) + list(map(tuple, I.reshape(-1, 3)))
    off = nu * nv; idx = lambda i, j, k=0: k * off + i * nv + j
    F = []
    for i in range(nu - 1):
        for j in range(nv - 1):
            F.append((idx(i, j), idx(i, j + 1), idx(i + 1, j + 1), idx(i + 1, j)))            # outer
            F.append((idx(i, j, 1), idx(i + 1, j, 1), idx(i + 1, j + 1, 1), idx(i, j + 1, 1)))  # inner (reversed)
    for i in range(nu - 1):                                                                   # head / foot walls
        F.append((idx(i, nv - 1), idx(i, nv - 1, 1), idx(i + 1, nv - 1, 1), idx(i + 1, nv - 1)))
        F.append((idx(i, 0), idx(i + 1, 0), idx(i + 1, 0, 1), idx(i, 0, 1)))
    for j in range(nv - 1):                                                                   # the two hems
        F.append((idx(0, j), idx(0, j, 1), idx(0, j + 1, 1), idx(0, j + 1)))
        F.append((idx(nu - 1, j), idx(nu - 1, j + 1), idx(nu - 1, j + 1, 1), idx(nu - 1, j, 1)))
    # UVs: arc length across, y along (1 tile = 1 / uv units): the print is not stretched on the drape
    S = np.zeros((nu, nv)); S[1:] = np.cumsum(np.linalg.norm(np.diff(O, axis=0), axis=2), axis=0); S -= S[nu // 2]
    UV = [(S[i, j] * uv, O[i, j, 1] * uv) for i in range(nu) for j in range(nv)] * 2
    o = mesh_from(name, V, F, m, UV, True)
    me = o.data; me.normals_split_custom_set_from_vertices if False else None
    return o, O, N

def cuff(name, f, s_max, y_edge, L, m, nu=84, nt=14, uv=1.0):
    """The turned-down band: a flattened closed tube along s, lying on the duvet from y_edge toward the foot by L, rolling over
    the edge (its normal offset follows the duvet surface, so it drapes down the sides with it)."""
    eps = 0.004
    def S_(s, y): return np.array(f(s, y))
    def Nrm(s, y):
        a = S_(s + eps, y) - S_(s - eps, y); b = S_(s, y + eps) - S_(s, y - eps); n = np.cross(b, a); n /= np.linalg.norm(n) + 1e-9
        return n if n[2] >= -0.2 or abs(s) > EX else -n
    V = []; UV = []
    th = np.linspace(0, 2 * PI, nt, endpoint=False)
    for i, u in enumerate(np.linspace(-1, 1, nu)):
        ye = y_edge; sm = s_max(ye) - 0.02; s = sm * u
        for t in th:
            yy = ye - L / 2 + (L / 2 + 0.035) * math.cos(t)                            # along the bed (the roll at the edge end)
            hh = 0.032 + 0.030 * math.sin(t)                                           # height off the duvet: 0.002 .. 0.062
            ysurf = min(ye, yy)
            p = S_(s, ysurf) + Nrm(s, ysurf) * hh
            if yy > ye: p = p + np.array([0, yy - ye, 0])
            V.append(tuple(p)); UV.append((s * uv, yy * uv + 0.3 * math.sin(t)))
    F = []
    for i in range(nu - 1):
        for k in range(nt):
            a = i * nt + k; b = i * nt + (k + 1) % nt
            F.append((a, b, b + nt, a + nt))
    # end caps (fans) at the two hem ends
    V0 = len(V)
    for i, sgn in ((0, 1), (nu - 1, -1)):
        ring = [i * nt + k for k in range(nt)]; c = tuple(np.mean([V[r] for r in ring], axis=0)); V.append(c); UV.append((0, 0)); ci = len(V) - 1
        for k in range(nt):
            a, b = ring[k], ring[(k + 1) % nt]
            F.append((ci, b, a) if sgn > 0 else (ci, a, b))
    o = mesh_from(name, V, F, m, UV, True)
    return o

def build(name, y_edge, hump):
    reset(); seed(900)
    pink = tmat('MiaDuvet', lambda: fabric_print((0.96, 0.66, 0.80), (255, 250, 246), 512, 901), key='gd_duvet_pink', rough=0.92)
    lil = tmat('MiaDuvetCuff', lambda: fabric_print((0.80, 0.70, 0.93), (255, 255, 255), 512, 905, dots=True), key='gd_duvet_lilac', rough=0.9)
    f, s_max = shape(y_edge, hump)
    o, O, N = shell('Duvet', f, s_max, YFOOT, y_edge, pink, uv=1 / 0.9)
    c = cuff('DuvetCuff', f, s_max, y_edge, 0.26, lil, uv=1 / 0.7)
    for ob in (o, c):
        bpy.context.view_layer.objects.active = ob
        for x in bpy.context.selected_objects: x.select_set(False)
        ob.select_set(True); bpy.ops.object.shade_smooth()
    g = group('DuvetRoot', [o, c])
    # handles: the surface top at the centre of the lap / the knee spot
    add_empty('Top', (0, -0.5, float(f(0, -0.5)[2])))
    if hump: add_empty('LapTop', (0, 0.45, float(f(0, 0.45)[2])))
    done(name)

def done(name): guard_name(name); finish(name)

J = {'made': lambda: build('gd_duvet', 0.95, False), 'lap': lambda: build('gd_duvet_lap', 0.70, True)}
if __name__ == '__main__':
    for w in (sys.argv[1:] or list(J)): J[w]()
