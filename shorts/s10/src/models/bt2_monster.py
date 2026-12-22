# boat2: the sea monster, one design in three GLBs (docs/ASSETS.md 4.4): a deep-sea angler-eel, slate-teal-black wet skin
# with a mottled lighter belly, barnacle clusters, old scars, hanging kelp, glossy. Nothing gory.
#   bt2_monster_jaws  the head breaching straight up (lines 43-45). Root origin = the water surface (Water empty, z 0).
#                     Hinge 3 u below the water: pivots JawUpper (+X side) / JawLower (-X side) rotate about Y
#                     (three: about local Z, act3 sets up.rotation.z = -open, lo.rotation.z = open; 0 = snapped shut,
#                     the teeth interlocking). Exported REST OPEN (28 deg each). Mouth 10 u wide (along Y), tips ~8 u
#                     above the water when open. Three staggered rows of teeth, wine gums, ribbed palate, black throat,
#                     WaterSheetU / WaterSheetL (alpha streaks) and drips on the lips. Empty SnapSpot (where the feet were).
#   bt2_monster_eye   a 6 x 4 skin patch facing -Y (three +Z) with one 2.4 u eye: GlowEye iris (faint emissive), Pupil
#                     (vertical slit, scale x to narrow), LidTop / LidBottom pivots (rotate about X: LidTop +x closes,
#                     LidBottom -x closes), a cornea ('Glass'), a ring of barnacles.
#   bt2_monster_body  the 40 u underwater silhouette, head toward +Y (three -Z), a chain Seg_0 (head) .. Seg_9 (tail),
#                     each a child of the one before, so rotating Seg_k about Z (three: rotation.y) bends everything aft.
#                     Dorsal spines, two long pectoral fins, a tail fin; low detail (seen through water and fog).
from bt2kit import *
import bmesh

_EYE = {}
# ------------------------------------------------------------------ textures
def skin_arr(S=1024, seed_=7, base=(0.21, 0.32, 0.33), light=(0.38, 0.47, 0.44), scars=True):
    r = np.random.default_rng(seed_)
    n1 = fbm(S, seed_, (4, 8, 16, 32)); n2 = fbm(S, seed_ + 20, (24, 48, 96))
    m = np.clip((n1 - 0.45) * 2.2, 0, 1) ** 1.3
    a = np.array(base)[None, None] * (1 - m[..., None]) + np.array(light)[None, None] * m[..., None]
    a = a * (0.82 + 0.3 * n2[..., None])
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for _ in range(int(S * 0.5)):   # pale speckles and pores
        x, y = r.uniform(0, S, 2); rr = r.uniform(1, 3.5); c = int(r.uniform(70, 120))
        d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=(c - 10, c + 5, c))
    for _ in range(int(S * 0.04)):  # darker blotches
        x, y = r.uniform(0, S, 2); rr = r.uniform(6, 22)
        d.ellipse((x - rr, y - rr * 0.7, x + rr, y + rr * 0.7), fill=(14, 24, 27))
    if scars:
        for _ in range(9):          # old scars: thin pale streaks with a darker edge
            x, y = r.uniform(0, S, 2); L = r.uniform(S * 0.05, S * 0.16); ang = r.uniform(0, PI)
            pts = [(x + math.cos(ang) * L * t + 6 * math.sin(t * 9), y + math.sin(ang) * L * t + 6 * math.cos(t * 7)) for t in np.linspace(0, 1, 12)]
            d.line(pts, fill=(30, 40, 42), width=7); d.line(pts, fill=(140, 150, 140), width=3)
    img = img.filter(ImageFilter.GaussianBlur(0.8))
    return to_arr(img)

def gum_arr(W=512, H=512):
    v = np.linspace(0, 1, H)[:, None]; u = np.linspace(0, 1, W)[None, :]
    base = np.array([0.42, 0.14, 0.2]); dark = np.array([0.02, 0.005, 0.01])
    k = np.clip(v / 0.3, 0, 1) ** 1.3          # v = 0 deep in the throat -> black
    a = dark[None, None] * (1 - k[..., None]) + base[None, None] * k[..., None]
    rib = 0.5 + 0.5 * np.sin(v * 2 * PI * 18 + 0.6 * np.sin(u * 2 * PI * 2))
    a = a * (0.75 + 0.45 * rib[..., None] ** 2)
    a = a * (0.85 + 0.3 * fbm(512, 77)[:H, :W][..., None])
    return np.clip(a, 0, 1)

def tooth_arr(W=32, H=256):
    v = np.linspace(0, 1, H)[:, None] * np.ones((1, W))   # v 0 = base
    base = np.array([0.52, 0.40, 0.20]); ivory = np.array([0.92, 0.88, 0.76])
    k = np.clip(v / 0.4, 0, 1) ** 0.8
    a = base * (1 - k[..., None]) + ivory * k[..., None]
    return np.clip(a * (0.92 + 0.12 * np.random.default_rng(3).random((H, W, 1))), 0, 1)[::-1]

def streak_arr(W=256, H=512, seed_=5):
    r = np.random.default_rng(seed_); a = np.zeros((H, W, 4), np.float32); a[..., :3] = (0.85, 0.93, 0.97)
    al = np.zeros((H, W), np.float32)
    for _ in range(40):
        x = r.uniform(0, W); w = r.uniform(1.5, 6); y0 = r.uniform(0, H * 0.4); y1 = r.uniform(H * 0.6, H)
        xs = np.arange(W); prof = np.exp(-((xs - x) / w) ** 2)
        ys = np.arange(H); on = ((ys > y0) & (ys < y1)).astype(np.float32) * np.clip((ys - y0) / 30, 0, 1) * np.clip((y1 - ys) / 60, 0, 1)
        al += r.uniform(0.25, 0.7) * on[:, None] * prof[None, :]
    edge = np.clip(np.minimum(np.arange(W), W - 1 - np.arange(W)) / 30, 0, 1)[None, :]
    a[..., 3] = np.clip(al, 0, 0.75) * edge
    return a

def iris_arr(S=512):
    y, x = np.mgrid[0:S, 0:S].astype(np.float32); cx = cy = (S - 1) / 2
    dx, dy = (x - cx) / (S / 2), (y - cy) / (S / 2); rr = np.sqrt(dx ** 2 + (dy * 0.72) ** 2); th = np.arctan2(dy, dx)
    amber = np.array([0.88, 0.62, 0.14]); green = np.array([0.36, 0.48, 0.14]); dark = np.array([0.05, 0.06, 0.03])
    k = np.clip(rr / 0.85, 0, 1)
    a = amber[None, None] * (1 - k[..., None]) + green[None, None] * k[..., None]
    fib = fbm(S, 33, (8, 16, 32)); ang = 0.5 + 0.5 * np.sin(th * 23 + 4 * fib); a = a * (0.85 + 0.2 * ang[..., None])
    a = a * (0.85 + 0.3 * fbm(S, 31)[..., None])
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img); r = np.random.default_rng(9)
    for _ in range(26):   # dark veins wandering in from the rim
        t0 = r.uniform(0, 2 * PI); pts = []; rad = 1.0
        for k_ in range(10):
            rad -= r.uniform(0.03, 0.07); t0 += r.uniform(-0.12, 0.12)
            pts.append((cx + math.cos(t0) * rad * S / 2, cy + math.sin(t0) * rad * S / 2 / 0.72))
        d.line(pts, fill=(40, 30, 10), width=int(r.uniform(2, 4)))
    a = to_arr(img.filter(ImageFilter.GaussianBlur(1.0)))
    limb = np.clip((rr - 0.86) / 0.1, 0, 1)[..., None]   # dark limbal ring
    return np.clip(a * (1 - limb) + dark * limb, 0, 1)

def mats():
    _EYE.clear(); M = {}
    M['skin'] = tmat('MonsterSkin', lambda: skin_arr(1024, 7), rough=0.3)
    M['belly'] = tmat('MonsterBelly', lambda: skin_arr(1024, 8, (0.33, 0.40, 0.36), (0.48, 0.54, 0.47), False), rough=0.32)
    M['gum'] = tmat('Gum', gum_arr, rough=0.35)
    M['tooth'] = tmat('Tooth', tooth_arr, rough=0.35)
    M['lip'] = pmat('Lip', (0.06, 0.07, 0.075), 0.25)
    M['barn'] = pmat('Barnacle', (0.42, 0.42, 0.37), 0.85)
    M['barn2'] = pmat('BarnacleDark', (0.30, 0.31, 0.28), 0.8)
    M['kelp'] = pmat('Kelp', (0.13, 0.17, 0.06), 0.45)
    M['throat'] = pmat('Throat', (0.005, 0.002, 0.003), 0.6)
    M['drip'] = glass('Drip', (0.8, 0.9, 0.95), 0.45, 0.03)
    M['sheet'] = tmat('WaterSheet', streak_arr, rough=0.05, alpha='BLEND', png=True)
    return M

# ------------------------------------------------------------------ pieces
def barnacles(prefix, pts, M, rng_):
    """clusters of small barnacle cones on a surface: pts = [(pos, normal)]"""
    obs = []
    for k, (p, n) in enumerate(pts):
        n = Vector(n).normalized(); t = n.orthogonal().normalized(); b = n.cross(t)
        for j in range(int(rng_.integers(5, 11))):
            off = t * rng_.normal(0, 0.22) + b * rng_.normal(0, 0.22); r0 = rng_.uniform(0.04, 0.12); h = r0 * rng_.uniform(0.6, 1.1)
            base = Vector(p) + off - n * 0.03
            bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=r0, radius2=r0 * 0.45, depth=h, location=base + n * h / 2)
            o = bpy.context.object; o.name = f'{prefix}{k}_{j}'; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = n.to_track_quat('Z', 'Y')
            o.data.materials.append(M['barn'] if rng_.random() < 0.45 else M['barn2']); obs.append(o)
    return obs

def tooth(name, base, direction, h, r0, M, curl=Vector((0, 0, 0)), broken=False):
    """A curved conical tooth from base along direction (bent toward curl), UV v 0 at the base."""
    d = Vector(direction).normalized(); side = d.orthogonal().normalized(); side2 = d.cross(side)
    N = 6; ring = 7; V = []; UV = []; F = []
    top = 0.62 if broken else 1.0
    for i in range(N + 1):
        s = i / N * top; c = Vector(base) + d * h * s + Vector(curl) * h * s * s
        rr = r0 * (1 - s) ** 0.9 + 0.004
        for j in range(ring):
            a = 2 * PI * j / ring; V.append(c + (side * math.cos(a) + side2 * math.sin(a)) * rr); UV.append((j / ring, s))
    for i in range(N):
        for j in range(ring):
            a = i * ring + j; b = i * ring + (j + 1) % ring; F.append((a, b, b + ring, a + ring))
    tip = len(V); c = Vector(base) + d * h * top + Vector(curl) * h * top * top; V.append(c if broken else c + d * 0.01); UV.append((0.5, top))
    for j in range(ring): F.append((N * ring + j, N * ring + (j + 1) % ring, tip))
    o = mesh_from(name, V, F, M['tooth'], UV, True)
    return o

def kelp(name, top, length, M, rng_, w=0.16):
    pts = []; p = Vector(top)
    for k in range(9):
        pts.append(p.copy()); p = p + Vector((rng_.normal(0, 0.06), rng_.normal(0, 0.06), -length / 8))
    V = []; F = []; UV = []
    for k, q in enumerate(pts):
        ww = w * (1 - 0.5 * k / 8) * (1 + 0.3 * math.sin(k * 1.7)); tw = k * 0.5
        V += [q + Vector((math.cos(tw) * ww, math.sin(tw) * ww, 0)), q - Vector((math.cos(tw) * ww, math.sin(tw) * ww, 0))]; UV += [(0, k / 8), (1, k / 8)]
    for k in range(8): F.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
    return mesh_from(name, V, F, M['kelp'], UV, True)

# ====================================================================== jaws
A_, B_, L_ = 5.1, 2.7, 11.8        # mouth half-width (Y), jaw depth (X), jaw length from the hinge
HZ = -3.0                          # hinge height (root frame, water z 0)
OPEN = math.radians(22)

def jaw_pt(sd, u, v, ka=1.0, kb=1.0, kl=1.0):
    """outer jaw surface, pivot frame (hinge at origin). u 0..1 around (rim at 0 and 1), v 0..1 hinge -> snout tip."""
    th = v * PI / 2; ph = u * PI
    cw = max(math.cos(th), 0) ** 0.72; cd = max(math.cos(th), 0) ** 0.55
    y = A_ * ka * cw * math.cos(ph)
    x = sd * B_ * kb * cd * math.sin(ph)
    z = L_ * kl * math.sin(th)
    if sd > 0: x *= 1.0 + 0.12 * math.sin(ph) * math.sin(th * 2)        # the upper jaw's brow / snout hump
    else: x *= 1.0 + 0.18 * math.sin(ph) * (1 - v) ** 2                  # the lower jaw's heavy chin
    return Vector((x, y, z))

def build_jaw(sd, M, rng_, pivot):
    obs = []; tag = 'U' if sd > 0 else 'L'
    nu, nv = 36, 30
    # outer skin (with a little noise in the normal direction), the lower jaw in belly colour
    def outer(u, v):
        p = jaw_pt(sd, u, v); n = Vector((p.x / B_ ** 2, p.y / A_ ** 2, p.z / L_ ** 2)).normalized()
        bump = 0.08 * math.sin(u * 23 + v * 7) * math.sin(v * 17) + 0.05 * math.sin(u * 51 + 2 * sd) * math.cos(v * 31)
        return tuple(p + n * bump * math.sin(u * PI) ** 0.5)
    o = grid(f'Skin{tag}', nu, nv, outer, M['skin'] if sd > 0 else M['belly'], lambda u, v: (u * 2.0, v * 3.0)); obs.append(o)
    # gum shell (inner, facing the gap), the throat end at the hinge black
    g = grid(f'Gum{tag}', nu, nv, lambda u, v: tuple(jaw_pt(sd, u, v * 0.985, 0.9, 0.72, 0.93) + Vector((sd * 0.05, 0, 0))), M['gum'], lambda u, v: (u, v))
    obs.append(g)
    # the lip: a rounded band between the outer rim and the gum rim, in the rim plane (x ~ 0)
    def rim(k, t):   # k 1.0 outer, 0.0 inner;  t 0..1 along the arch (y -A -> tip -> +A)
        if t < 0.5: u, v = 0.0, t * 2
        else: u, v = 1.0, (1 - t) * 2
        po = jaw_pt(sd, u, v); pi = jaw_pt(sd, u, v * 0.985, 0.9, 0.72, 0.93)
        p = pi.lerp(po, k); p.x = sd * (0.05 + 0.32 * math.sin(PI * k)); return p
    lip = grid(f'Lip{tag}', 64, 4, lambda t, k: tuple(rim(k, t)), M['lip'], lambda t, k: (t * 8, k)); obs.append(lip)
    for p in lip.data.polygons: p.use_smooth = True
    # three staggered rows of teeth along the arch, pointing across the gap (-sd X), bent back toward the throat
    off = 0.0 if sd > 0 else 0.5
    rows = [(0.965, 0.18, 26, (0.75, 1.4)), (0.90, 0.55, 20, (0.45, 0.85)), (0.84, 0.95, 15, (0.3, 0.55))]
    for ri, (kk, xin, n, (h0, h1)) in enumerate(rows):
        for j in range(n):
            t = (j + 0.5 + off + 0.33 * ri + rng_.normal(0, 0.08)) / n
            t = min(max(t, 0.02), 0.98)
            if t < 0.5: u, v = 0.0, t * 2
            else: u, v = 1.0, (1 - t) * 2
            po = jaw_pt(sd, u, v); pi = jaw_pt(sd, u, v * 0.985, 0.9, 0.72, 0.93); p = pi.lerp(po, (kk - 0.84) / 0.16 if kk > 0.84 else 0.0)
            p = Vector((0, p.y * kk / max(kk, 0.84), p.z * (0.97 if ri else 1.0)))
            if p.z < 2.2: continue                                              # under the water: no teeth needed
            base = Vector((sd * (xin + 0.08), p.y, p.z))
            inward = Vector((0, -p.y / A_, -(p.z - 1.5) / L_)).normalized() if (abs(p.y) + abs(p.z)) > 0.1 else Vector((0, 0, -1))
            h = rng_.uniform(h0, h1) * (1.25 if (ri == 0 and j % 5 == 2) else 1.0)
            dirv = Vector((-sd, 0, 0)) + inward * 0.35 + Vector((0, rng_.normal(0, 0.08), rng_.normal(0, 0.08)))
            obs.append(tooth(f'Tooth{tag}{ri}_{j}', base - dirv.normalized() * 0.18, dirv, h + 0.18, 0.12 + 0.13 * h, M,
                             curl=inward * 0.35, broken=(rng_.random() < 0.09)))
    # barnacle clusters on the outer skin (more on the lower jaw near the water)
    pts = []
    for _ in range(22 if sd > 0 else 28):
        u = rng_.uniform(0.12, 0.88); v = rng_.uniform(0.05, 0.6 if sd < 0 else 0.75)
        p = jaw_pt(sd, u, v); n = Vector((p.x / B_ ** 2, p.y / A_ ** 2, p.z / L_ ** 2)).normalized(); pts.append((p + n * 0.02, n))
    obs += barnacles(f'Barn{tag}', pts, M, rng_)
    # hanging kelp strands from the lower half
    for k in range(7):
        u = rng_.uniform(0.15, 0.85); v = rng_.uniform(0.18, 0.4); p = jaw_pt(sd, u, v); n = Vector((p.x / B_ ** 2, p.y / A_ ** 2, 0)).normalized()
        obs.append(kelp(f'Kelp{tag}{k}', p + n * 0.05, rng_.uniform(1.0, 2.4), M, rng_))
    # eyes low on the upper jaw, one each side (amber, black slit), under a brow
    if sd > 0 and False:   # (removed: in act3's line-43 framing the two eyes showed as dark discs off the shell; act2 has bt2_monster_eye)
        gm = eye_mat()
        for s in (-1, 1):
            u = 0.5 + s * 0.36; v = 0.30; p = jaw_pt(sd, u, v); n = Vector((p.x / B_ ** 2, p.y / A_ ** 2, p.z / L_ ** 2)).normalized()
            e = ico(f'JawEye{s}', 0.42, p + n * 0.05, gm, (1, 1, 1), 2); obs.append(e)
            sl = blob(f'JawSlit{s}', 0.43, p + n * 0.07, pmat('PupilBlack', (0.01, 0.01, 0.012), 0.12), (0.2, 0.2, 0.9), 10, 8); obs.append(sl)
            sl.rotation_mode = 'QUATERNION'; sl.rotation_quaternion = n.to_track_quat('X', 'Z')
            br = blob(f'JawBrow{s}', 0.62, p + n * 0.08 + Vector((0, 0, 0.42)), M['skin'], (0.7, 1.1, 0.42), 12, 8); obs.append(br)
    # the water sheeting off the outer skin (alpha streak ribbons) and drips under the lip
    sh = []
    for k in range(9):
        uc = rng_.uniform(0.12, 0.88); du = rng_.uniform(0.04, 0.08); vt = rng_.uniform(0.55, 0.95)
        def wf(a, b, uc=uc, du=du, vt=vt):
            u = uc + (a - 0.5) * du; v = vt * (1 - b); p = jaw_pt(sd, u, v); n = Vector((p.x / B_ ** 2, p.y / A_ ** 2, p.z / L_ ** 2)).normalized()
            return tuple(p + n * 0.035)
        sh.append(grid(f'Sheet{tag}{k}', 3, 14, wf, M['sheet'], lambda a, b: (a, 1 - b)))
    ws = join_group(f'WaterSheet{tag}', sh); obs.append(ws)
    for k in range(16):
        t = rng_.uniform(0.15, 0.85)
        if t < 0.5: u, v = 0.0, t * 2
        else: u, v = 1.0, (1 - t) * 2
        p = rim(0.6, t)
        if p.z < 3.5 or True: continue   # (drips removed: in act3's close camera they read as flat black lenses against the dusk sky)
        obs.append(blob(f'Drip{tag}{k}', 0.05, p + Vector((sd * 0.05, 0, -0.12)), M['drip'], (1, 1, rng_.uniform(2.5, 5)), 8, 6))
    if sd < 0:   # a fat tongue lying in the lower jaw
        tg = grid('Tongue', 18, 14, lambda u, v: tuple(jaw_pt(sd, 0.25 + 0.5 * u, 0.05 + 0.5 * v, 0.55, 0.55, 0.9) * 1.0 + Vector((-0.05 * sd, 0, 0)) - Vector((0, 0, 0))), M['gum'], lambda u, v: (u, 0.4 + 0.6 * v))
        for vv in tg.data.vertices: vv.co.x = sd * min(abs(vv.co.x), 0.9 * abs(vv.co.x) + 0.25)
        obs.append(tg)
    keep = [o for o in obs if o.name.startswith('WaterSheet')]
    parts = {}
    for o in obs:
        if o in keep: continue
        k = o.data.materials[0].name if o.data.materials else 'x'; parts.setdefault(k, []).append(o)
    res = [join_group(f'Jaw{tag}_{k}', v_) for k, v_ in parts.items()] + keep
    for o in res: o.parent = pivot
    return res

def eye_mat():
    if 'm' in _EYE: return _EYE['m']
    m = tmat('GlowEye', iris_arr, rough=0.12)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]
    nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.45
    _EYE['m'] = m; return m

def build_jaws():
    reset(); rng_ = np.random.default_rng(404); M = mats()
    root_obs = []
    # the neck / head base column, from deep down up to just under the hinge, and the black throat between the jaws
    def col(u, v):
        a = 2 * PI * u; z = -16 + (HZ + 0.25 + 16) * v
        k = 1.0 + 0.18 * (1 - v) + 0.04 * math.sin(a * 5 + v * 9)
        return (B_ * 1.08 * k * math.cos(a), A_ * 1.03 * k * math.sin(a), z)
    c = grid('Neck', 40, 10, col, M['skin'], lambda u, v: (u * 4, v * 3), closed_u=True); root_obs.append(c)
    th = grid('ThroatCap', 24, 6, lambda u, v: (B_ * 0.95 * (1 - v) * math.cos(2 * PI * u), A_ * 0.95 * (1 - v) * math.sin(2 * PI * u), HZ + 0.25 - 1.2 * v * v), M['throat'], closed_u=True)
    root_obs.append(th)
    pts = []
    for _ in range(14):
        a = rng_.uniform(0, 2 * PI); z = rng_.uniform(-7.0, HZ); pts.append((Vector((B_ * 1.1 * math.cos(a), A_ * 1.05 * math.sin(a), z)), Vector((math.cos(a) / B_, math.sin(a) / A_, 0)).normalized()))
    root_obs += barnacles('BarnN', pts, M, rng_)
    parts = {}
    for o in root_obs: parts.setdefault(o.data.materials[0].name, []).append(o)
    for k, v_ in parts.items(): join_group(f'Head_{k}', v_)
    for name, sd in (('JawUpper', 1), ('JawLower', -1)):
        pv = empty(name, (0, 0, HZ)); build_jaw(sd, M, rng_, pv)
        pv.rotation_euler = (0, sd * OPEN, 0)
    empty('Water', (0, 0, 0)); empty('SnapSpot', (0, 0, HZ + L_ - 0.6))
    finish('bt2_monster_jaws')

# ====================================================================== eye
def build_eye():
    reset(); rng_ = np.random.default_rng(505); M = mats(); obs = []
    EW, EH = 1.2, 0.84                       # eye half-width (2.4 u wide) / half-height
    n1 = fbm(256, 12)
    def skin_xz(x, z):
        r = math.sqrt((x / 3) ** 2 + (z / 2) ** 2)
        y = -0.55 * max(0, 1 - r * r) + 2.2 * max(0, r - 0.65) ** 2          # domed, the rim curling back into the body
        e = math.sqrt((x / (EW * 1.0)) ** 2 + (z / (EH * 1.0)) ** 2)
        y -= 0.26 * math.exp(-((e - 1.08) / 0.25) ** 2)                        # the socket rim swelling round the eye
        uu, vv = min(max(x / 6 + 0.5, 0), 0.999), min(max(z / 4 + 0.5, 0), 0.999)
        y += 0.06 * (n1[int(vv * 255), int(uu * 255)] - 0.5) + 0.03 * math.sin(x * 9) * math.sin(z * 7)
        return (x, y, z)
    def ring(u, v):
        a = 2 * PI * u; w = v ** 1.15
        return skin_xz((EW * 0.97 + (3.0 - EW * 0.97) * w) * math.cos(a), (EH * 0.97 + (2.0 - EH * 0.97) * w) * math.sin(a))
    o = grid('SkinPatch', 64, 22, ring, M['skin'], lambda u, v: ((ring(u, v)[0] / 6 + 0.5) * 3, (ring(u, v)[2] / 4 + 0.5) * 2), closed_u=True)
    skin = lambda u, v: skin_xz((u - 0.5) * 6, (v - 0.5) * 4)
    obs.append(o)
    # the eyeball: a flattened sphere, the iris texture projected from the front
    ey = -0.42
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1.0, location=(0, 0, 0)); e = bpy.context.object; e.name = 'Eyeball'
    for v in e.data.vertices: v.co = Vector((v.co.x * EW * 1.04, v.co.y * 0.5 + ey + 0.08, v.co.z * EH * 1.06))
    lay = e.data.uv_layers.new(name='UVMap')
    for p in e.data.polygons:
        for li in p.loop_indices:
            c = e.data.vertices[e.data.loops[li].vertex_index].co; lay.data[li].uv = (0.5 + c.x / (2 * EW * 1.04), 0.5 + c.z / (2 * EH * 1.06))
    bpy.ops.object.shade_smooth(); e.data.materials.append(eye_mat())
    # cornea: a clear wet shell just in front
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=1.0, location=(0, 0, 0)); c = bpy.context.object; c.name = 'Cornea'
    for v in c.data.vertices: v.co = Vector((v.co.x * EW * 1.05, v.co.y * 0.56 + ey + 0.06, v.co.z * EH * 1.07))
    bpy.ops.object.shade_smooth(); c.data.materials.append(glass('Glass', (0.9, 0.95, 1.0), 0.12, 0.02))
    # the slit pupil: a thin lens on the front of the eyeball, origin at the eye centre (scale x to narrow)
    front = ey + 0.08 - 0.5
    pv = []
    for j in range(13):
        for i in range(5):
            zz = (j / 12 - 0.5) * 2 * EH * 0.92; w = 0.2 * math.sqrt(max(0, 1 - (zz / (EH * 0.95)) ** 2)) + 0.01
            xx = (i / 4 - 0.5) * 2 * w
            yy = ey + 0.08 - 0.5 * math.sqrt(max(0, 1 - (xx / (EW * 1.04)) ** 2 - (zz / (EH * 1.06)) ** 2)) - 0.012
            pv.append((xx, yy, zz))
    pf = [(j * 5 + i, j * 5 + i + 1, (j + 1) * 5 + i + 1, (j + 1) * 5 + i) for j in range(12) for i in range(4)]
    pu = mesh_from('Pupil', pv, pf, pmat('PupilBlack', (0.008, 0.008, 0.01), 0.1)); set_origin(pu, (0, front, 0))
    for p in pu.data.polygons: p.flip()
    # lids: shells of a slightly bigger ellipsoid covering the top / bottom of the eye, pivots at the eye centre (rotate about X)
    def lid(name, s, e0, e1):
        def f(u, v):
            a = (u - 0.5) * PI * 0.98; el = e0 + (e1 - e0) * v
            r = 1.0 + 0.04 * math.sin(u * PI)
            return (EW * 1.12 * r * math.sin(a) * math.cos(el), (ey + 0.08) - 0.62 * r * math.cos(a) * math.cos(el), s * EH * 1.16 * r * math.sin(el))
        g = grid(name + 'Mesh', 24, 8, f, M['skin'], lambda u, v: (u * 1.5, v * 0.6))
        if s < 0:
            for p in g.data.polygons: p.flip()
        rim = tube(name + 'Rim', [f(u, 0) for u in np.linspace(0.02, 0.98, 20)], 0.06, M['lip'], 8)
        g2 = join_group(name + 'Skin', [g, rim]); pvt = empty(name, (0, ey + 0.08, 0)); g2.parent = pvt; g2.location = (0, -(ey + 0.08), 0)
        return pvt
    lid('LidTop', 1, math.radians(52), math.radians(100)); lid('LidBottom', -1, math.radians(62), math.radians(100))
    # barnacle ring and a few on the patch
    pts = []
    for k in range(16):
        a = 2 * PI * k / 16 + rng_.normal(0, 0.1); rr = 1.4 + rng_.uniform(0, 0.25)
        x, z = EW * rr * math.cos(a), EH * rr * math.sin(a); u, v = x / 6 + 0.5, z / 4 + 0.5
        if (x / 3) ** 2 + (z / 2) ** 2 < 0.4: pts.append((Vector(skin(u, v)) + Vector((0, 0.06, 0)), Vector((0, -1, 0))))
    obs += barnacles('BarnE', pts, M, rng_)
    parts = {}
    for o_ in obs: parts.setdefault(o_.data.materials[0].name, []).append(o_)
    for k, v_ in parts.items():
        if k != 'MonsterSkin': join_group(f'Eye_{k}', v_)
    finish('bt2_monster_eye')

# ====================================================================== body
def build_body():
    reset(); rng_ = np.random.default_rng(606); M = mats()
    NS, SL = 10, 4.0                                  # 10 segments x 4 u = 40 u, head at +Y
    def rad(s):   # body radius along s (0 = snout tip, 40 = tail tip)
        if s < 5: return 0.8 + 1.5 * math.sin(min(s / 5, 1) * PI / 2)
        return 2.3 * (1 - (s - 5) / 35) ** 0.75 + 0.15
    prev = None
    for k in range(NS):
        s0, s1 = k * SL, (k + 1) * SL
        y0 = 40 / 2 - s0                               # joint position (Y), head end of this segment
        def f(u, v, s0=s0, s1=s1, k=k):
            s = s0 - (0.6 if k else 0) + (s1 - s0 + (1.2 if k < NS - 1 else 0)) * v
            r = rad(max(min(s, 40), 0)); a = 2 * PI * u
            if k == 0 and s < 0.8: r *= max(0.25, s / 0.8)
            if k == NS - 1 and s > 39.4: r *= max(0.1, (40 - s) / 0.6 + 0.1)
            x = r * math.cos(a); z = r * 0.82 * math.sin(a) + (0.25 * r if math.sin(a) > 0 else 0) * math.sin(a)
            return (x, 40 / 2 - s, z)
        o = grid(f'Seg{k}Skin', 24, 10, f, M['skin'], lambda u, v: (u * 2, v * 1.5), closed_u=True)
        belly = grid(f'Seg{k}Belly', 10, 10, lambda u, v, f=f: tuple(Vector(f(0.6 + 0.3 * u, v)) * 1.0 + Vector((0, 0, -0.02))), M['belly'], lambda u, v: (u, v))
        part = [o, belly]
        # dorsal spines
        for j in range(3):
            s = s0 + (j + 0.5) * SL / 3; r = rad(min(s, 40)); h = 0.4 + 1.1 * r / 1.85
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.16 + 0.1 * r, radius2=0.01, depth=h, location=(0, 40 / 2 - s - 0.2, r * 1.05 + h * 0.35))
            sp = bpy.context.object; sp.rotation_euler.x = -0.5; sp.data.materials.append(M['tooth']); part.append(sp)
        if k == 0:   # the head: jaw line, glowing eyes, the lure on its stalk
            for sx in (-1, 1):
                e = ico(f'BodyEye{sx}', 0.28, (sx * 1.1, 40 / 2 - 2.0, 0.45), eye_mat(), (1, 1, 1), 2); part.append(e)
            part.append(tube('JawLine', [(math.cos(a) * 1.25, 40 / 2 - 0.8 - 1.6 * abs(math.sin(a)), -0.35) for a in np.linspace(0.2, PI - 0.2, 12)], 0.07, M['lip'], 6))
            stalk = [(0, 40 / 2 - 1.8, 1.3), (0, 40 / 2 - 0.6, 2.4), (0, 40 / 2 + 0.9, 2.5), (0, 40 / 2 + 1.6, 1.9)]
            part.append(tube('LureStalk', stalk, 0.06, M['skin'], 6)); part.append(ico('Lure', 0.22, (0, 40 / 2 + 1.65, 1.7), glow('Glow', (0.7, 1.0, 0.85), 1.5), (1, 1, 1), 2))
        if k == 1:   # two long pectoral fins
            for sx in (-1, 1):
                fv = [(sx * 1.6, 40 / 2 - 5.2, -0.2), (sx * 5.2, 40 / 2 - 7.6, -0.9), (sx * 4.6, 40 / 2 - 8.8, -1.0), (sx * 1.6, 40 / 2 - 7.4, -0.3)]
                fn = mesh_from(f'Fin{sx}', fv, [(0, 1, 2, 3)], M['belly'], [(0, 0), (1, 0), (1, 1), (0, 1)]); part.append(fn)
        if k == NS - 1:   # the tail fin (vertical)
            tv = [(0, -40 / 2 + 2.5, 0.2), (0, -40 / 2 - 1.8, 2.6), (0, -40 / 2 - 2.4, 0), (0, -40 / 2 - 1.8, -2.4), (0, -40 / 2 + 2.5, -0.2)]
            part.append(mesh_from('TailFin', tv, [(0, 1, 2), (0, 2, 4), (2, 3, 4)], M['belly'], [(0, 0.5), (1, 1), (1, 0.5), (1, 0), (0, 0.5)]))
        seg = join_group(f'Seg_{k}', part); set_origin(seg, (0, y0, 0))
        if prev is not None:
            mw = seg.matrix_world.copy(); seg.parent = prev; seg.matrix_world = mw
        prev = seg
    finish('bt2_monster_body')

if __name__ == '__main__':
    which = sys.argv[1:] or ['jaws', 'eye', 'body']
    for w_ in which: globals()['build_' + w_]()
