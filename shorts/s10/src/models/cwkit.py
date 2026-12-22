# s7 "The Claw" model kit: boat2's bt2kit (the lake-era kit) plus a few s7 texture / mesh helpers.
# Conventions (as the lake / boat2): Blender Z up, 1 unit = 1 scene unit (Daniel 2.14 tall, eye line 1.78), FRONT faces -Y
# (three +Z), origin on the floor unless stated. GLBs export to s7/assets/<name>.glb (kit.OUT). Run: python3 cw_<x>.py [names]
# three.js (x, y, z)  ==  Blender (x, -z, y).
from bt2kit import *
import bmesh

def T(x, y, z):
    """three.js coords -> Blender coords."""
    return (x, -z, y)

def ashlar_arr(base, seed, size=512, rows=4, per=3, mortar=(0.62, 0.58, 0.52), joint=0.035, chip=0.5, moss=None, wet=None):
    """Dressed-stone blocks: `rows` courses, `per` blocks per course (offset every other course), per-block tone,
    soft noise, chipped arrises, darker joints. moss=(v0, v1) puts a green-dark band between v fractions (0 = bottom)."""
    rng = np.random.default_rng(seed); base = np.array(base)
    yy, xx = np.mgrid[0:size, 0:size] / size
    v = 1 - yy                                   # image row 0 = top of the texture = v 1
    r = np.floor(v * rows); fv = (v * rows) % 1
    off = (r % 2) * 0.5 / per
    u = (xx + off) % 1; c = np.floor(u * per); fu = (u * per) % 1
    bid = (r * 31 + c * 7).astype(int) % 97
    tone = rng.uniform(0.82, 1.14, 97)[bid]; hue = rng.uniform(-0.03, 0.03, 97)[bid]
    n1 = fbm(size, seed + 1, (8, 16, 32, 64)); n2 = fbm(size, seed + 2, (4, 8, 16))
    col = base[None, None] * (tone * (0.86 + 0.28 * n1))[..., None]
    col[..., 0] += hue; col[..., 2] -= hue * 0.6
    # chipped / worn joints: the joint width wobbles with noise
    jw = joint * (0.7 + chip * 1.2 * n2)
    ex = np.minimum(fu, 1 - fu) / per * rows; ey = np.minimum(fv, 1 - fv)
    e = np.minimum(ex * per / rows, ey)
    jm = np.clip((e - jw * 0.5) / (jw * 0.9), 0, 1)
    edge = np.clip((e - jw) / 0.06, 0, 1)
    col = col * (0.82 + 0.18 * edge)[..., None]
    col = col * jm[..., None] + np.array(mortar)[None, None] * (0.8 + 0.3 * n1[..., None]) * (1 - jm[..., None])
    # pits and specks
    sp = rng.random((size, size)); col[sp > 0.995] *= 0.6; col[sp < 0.004] *= 1.18
    if moss:
        a, b = moss; mb = np.clip(1 - np.abs((v - (a + b) / 2) / ((b - a) / 2 + 1e-6)), 0, 1) ** 0.6
        mb = mb * np.clip(0.4 + 0.9 * n2, 0, 1)
        col = col * (1 - 0.55 * mb[..., None]) + np.array([0.20, 0.27, 0.12])[None, None] * 0.55 * mb[..., None]
    if wet is not None:                          # darken everything below v = wet
        w = np.clip((wet - v) / 0.05, 0, 1)[..., None]; col = col * (1 - 0.42 * w)
    return np.clip(col, 0, 1)

def brushed_arr(base, seed, size=256, scratch=0.25, grime=0.0, axis=0):
    """Brushed metal: fine streaks along u (axis 0) with scattered scratches and optional grime."""
    rng = np.random.default_rng(seed); base = np.array(base)
    st = smooth(rng.normal(0, 1, (size, size)), 18, 1 - axis)
    st = (st - st.mean()) / (st.std() + 1e-6)
    col = base[None, None] * (1 + 0.05 * st)[..., None]
    img = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for _ in range(int(220 * scratch)):
        x, y = rng.uniform(0, size, 2); L = rng.uniform(4, 30); a = rng.uniform(0, PI)
        c = int(255 * min(1, base.mean() * rng.uniform(1.1, 1.35))) if rng.random() < 0.6 else int(255 * base.mean() * 0.6)
        d.line([(x, y), (x + L * math.cos(a), y + L * math.sin(a))], fill=(c, c, c), width=1)
    a = np.asarray(img).astype(np.float32) / 255
    if grime:
        g = fbm(size, seed + 5, (3, 6, 12)); a = a * (1 - grime * np.clip(g * 1.3 - 0.2, 0, 1))[..., None]
    return np.clip(a, 0, 1)

def paint_arr(base, seed=3, size=256, var=0.08, grime=0.0):
    a = np.array(base)[None, None] * (1 - var / 2 + var * fbm(size, seed, (8, 16, 32)))[..., None]
    if grime: a = a * (1 - grime * np.clip(fbm(size, seed + 9, (3, 6, 12)) * 1.4 - 0.3, 0, 1))[..., None]
    return np.clip(a, 0, 1)

def fabric_arr(base, seed=4, size=256, weave=90, var=0.12, folds=0.0):
    yy, xx = np.mgrid[0:size, 0:size] / size
    w = 0.9 + 0.1 * np.sin(xx * PI * weave) * np.sin(yy * PI * weave)
    n = fbm(size, seed, (6, 12, 24))
    a = np.array(base)[None, None] * (w * (1 - var / 2 + var * n))[..., None]
    if folds:
        f = smooth(smooth(np.random.default_rng(seed).normal(0, 1, (size, size)), 30, 0), 6, 1)
        f = (f - f.mean()) / (f.std() + 1e-6); a = a * (1 + folds * 0.15 * f)[..., None]
    return np.clip(a, 0, 1)

def text_arr(W, H, bg, draw):
    """A PIL canvas (RGB or RGBA bg) -> float array; draw(d, img) paints on it."""
    img = Image.new('RGBA' if len(bg) == 4 else 'RGB', (W, H), tuple(int(c) for c in bg)); d = ImageDraw.Draw(img); draw(d, img)
    return np.asarray(img).astype(np.float32) / 255

def font(path, size):
    return ImageFont.truetype(path, size)

FONT_BLACK = os.path.join(ROOT, 'fonts', 'Inter-Black.otf')
FONT_FRED = os.path.join(ROOT, 'fonts', 'Fredoka-var.ttf')

def emis(name, rgb, strength=2.0, rough=0.3):
    """An emissive material (the engine treats names matching /neon|glass/ or 'Glow' as night glows; Glow* names are
    left to the story code)."""
    return glow(name, rgb, strength)

def lathe_uv(name, prof, m, segs=48, su=1.0, sv=1.0, loc=(0, 0, 0), smooth_angle=50):
    """lathe + cylindrical UVs (u around in units of su per full turn, v = arc length along the profile * sv)."""
    o = lth(name, prof, m, segs, loc)
    me = o.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    acc = [0.0]
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]): acc.append(acc[-1] + math.hypot(r1 - r0, z1 - z0))
    np_ = len(prof)
    for p in me.polygons:
        cang = math.atan2(p.center.y, p.center.x)
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index; co = me.vertices[vi].co
            a = math.atan2(co.y, co.x)
            if a - cang > PI: a -= 2 * PI
            if cang - a > PI: a += 2 * PI
            # nearest profile point by (r, z)
            rr = math.hypot(co.x, co.y); k = min(range(np_), key=lambda i: (prof[i][0] - rr) ** 2 + (prof[i][1] - co.z) ** 2)
            uvl.data[li].uv = (a / (2 * PI) * su, acc[k] * sv)
    return o

def arc_block(name, r0, r1, z0, z1, a0, a1, m, segs=6, bevel=0.02, uv_s=1.0):
    """A curved stone block (ring sector) between radii r0-r1, heights z0-z1, angles a0-a1 (radians)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = []
    for i in range(segs + 1):
        a = a0 + (a1 - a0) * i / segs; ca, sa = math.cos(a), math.sin(a)
        vs.append([bm.verts.new((r * ca, r * sa, z)) for (r, z) in ((r0, z0), (r1, z0), (r1, z1), (r0, z1))])
    for i in range(segs):
        A, B = vs[i], vs[i + 1]
        for k in range(4):
            j = (k + 1) % 4; bm.faces.new((A[k], A[j], B[j], B[k]))
    bm.faces.new(list(reversed(vs[0]))); bm.faces.new(vs[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True)
    if bevel:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(50)
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    # UV: box projection in world-ish units with a per-block random offset (joints never line up)
    uvbox(o, uv_s, (float(RNG.uniform(0, 1)), float(RNG.uniform(0, 1))))
    return o

def noisy(o, amp, seed=1, scale=1.0):
    """Displace every vertex along its normal by smooth 3D value noise (for clouds, rocks, plush)."""
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 100, (6, 3)); fr = rng.uniform(0.7, 1.4, 6)
    me = o.data
    for v in me.vertices:
        p = np.array(v.co[:]) * scale; d = 0.0
        for k in range(6): d += math.sin(p[0] * fr[k] * (k + 1) + ph[k, 0]) * math.sin(p[1] * fr[k] * (k + 1) * 1.1 + ph[k, 1]) * math.sin(p[2] * fr[k] * (k + 1) * 0.9 + ph[k, 2]) / (k + 1)
        v.co += v.normal * (amp * d)
    me.update(); return o

def add_empty(name, loc, parent=None):
    e = empty(name, loc); e.empty_display_size = 0.1
    if parent is not None:
        mw = e.matrix_world.copy(); e.parent = parent; e.matrix_world = mw
    return e

def group(name, objs, loc=(0, 0, 0), parent=None):
    """An empty `name` at loc that parents objs (keeps their world transforms): a pivot / node for the engine."""
    g = empty(name, loc); g.empty_display_size = 0.2
    if parent is not None:
        mw = g.matrix_world.copy(); g.parent = parent; g.matrix_world = mw
    for o in objs:
        mw = o.matrix_world.copy(); o.parent = g; o.matrix_world = mw
    return g

def joinp(name, objs):
    """join_group that tolerates single objects."""
    objs = [o for o in objs if o is not None and o.type == 'MESH']
    if len(objs) == 1:
        o = objs[0]; o.name = name; return o
    return join_group(name, objs)
