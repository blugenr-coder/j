# s10 "The Last Street": ch_board.glb, the board town's ground (docs/ASSETS.md 5.1). Origin = the world origin (place at 0,0,0).
# three.js coords in this file's comments (x right, y up, z toward the Gate). Streets run along X, files a..h along Z.
#   the board   8 x 8 squares of 12 u, x / z in [-48, 48], top y 0.0; light squares (file + street odd) = SquareLight (ivory
#               marble flags, 3 x 3 per square), dark = SquareDark (charcoal slate, never black). 0.04 joints over a grout slab.
#   border      BoardBrass inlay 0.6 wide (|x| or |z| 48 .. 48.6), a granite curb BoardCurb 48.6 .. 49.2 stepping down to
#   ring road   RoadCobble at y -0.12, |x| or |z| 49.2 .. 58.6 (+Z side: to 57.6, where the balustrade footing starts);
#   sidewalk    Sidewalk pavers y 0.0, 58.6 .. 61.5 on the -X, +X and -Z sides (up to z 57.6 on the sides).
#   RoadPaint   the street numbers painted on the ring road at both ends of every street ("1ST" .. "8TH", "8TH" + "LAST ST"),
#               upright for a reader at the board centre looking out; alpha-masked decals 0.03 over the cobbles.
#   FogBoard    beyond the balustrade (z 58.4 .. 150, x -132 .. 132): the same 12 u squares in two greys FogSquareA / B,
#               cracked and mossy, a little sunken and tilted (top y -0.30 .. -0.36), over a dark FogGround slab.
# Empties (three coords): Sq_<f><r> (square centres), Lamp_<sq> (the open squares' lamp spot: centre + (-4.6, +4.6)),
# Sign_<r>_W / _E (street-sign posts at x -/+50.4 on the curb corner, z = street centre - 4), House_<f>1, Bakery_e7, School_d5,
# Cottage_<sq>, Gate, Tower, ChessClock, PawnRow_1..12, Ring_d2.
# Run: python3 src/models/ch_board.py
from gdkit import *

S = 12.0
FILES = 'abcdefgh'
def cx(f): return -42 + 12 * f
def cz(r): return -42 + 12 * (r - 1)          # r = 1..8
BUILT = {'e7', 'd5', 'a7', 'g7', 'b6', 'h5', 'a4', 'g3'} | {f + '1' for f in FILES}
COTTAGES = ['a7', 'g7', 'b6', 'h5', 'a4', 'g3']

def flags_arr(base, seed_, size=1024, dark=False):
    """3 x 3 stone flags per square: per-flag tone, soft veining (marble) or cleft (slate), worn arrises, fine joints."""
    rng = np.random.default_rng(seed_); base = np.array(base)
    yy, xx = np.mgrid[0:size, 0:size] / size
    fu, fv = (xx * 3) % 1, (yy * 3) % 1; fid = (np.floor(xx * 3) * 3 + np.floor(yy * 3)).astype(int)
    tone = rng.uniform(0.92, 1.07, 9)[fid]; hue = rng.uniform(-0.015, 0.015, 9)[fid]
    n1 = fbm(size, seed_ + 1, (4, 8, 16, 32)); n2 = fbm(size, seed_ + 2, (16, 32, 64, 128))
    col = base[None, None] * (tone * (0.93 + 0.12 * n1 + 0.05 * n2))[..., None]
    col[..., 0] += hue; col[..., 2] -= hue
    if not dark:   # marble veins: thin warped bands, soft grey
        w = fbm(size, seed_ + 3, (3, 6, 12)); ph = rng.uniform(0, 6.3, 9)[fid]
        v = np.abs(np.sin((xx * 2.2 + yy * 1.3) * 9 + w * 7 + ph)) ** 0.25
        vein = np.clip(1 - v, 0, 1) ** 2.5 * np.clip(fbm(size, seed_ + 4, (4, 8)) * 1.6 - 0.3, 0, 1)
        col = col * (1 - 0.22 * vein[..., None]) + np.array([0.55, 0.53, 0.52])[None, None] * 0.22 * vein[..., None]
    else:          # slate cleft: streaky layers, a few lighter scuffs
        st = smooth(rng.normal(0, 1, (size, size)), 6, 1); st = (st - st.mean()) / (st.std() + 1e-6)
        col = col * (1 + 0.05 * st)[..., None]
        sc = np.clip(fbm(size, seed_ + 5, (8, 16, 32)) * 1.8 - 1.05, 0, 1)
        col = col + 0.10 * sc[..., None]
    # joints between the flags (inside the square) and the worn edge
    e = np.minimum(np.minimum(fu, 1 - fu), np.minimum(fv, 1 - fv)) * 4.0     # in u (a flag is 4 u)
    jw = 0.035 * (0.8 + 0.5 * n2)
    jm = np.clip((e - jw) / 0.02, 0, 1)
    wear = np.clip((e - jw) / 0.12, 0, 1)
    col = col * ((0.9 if not dark else 1.12) + (0.1 if not dark else -0.12) * wear)[..., None]
    grout = np.array([0.5, 0.48, 0.45]) if not dark else np.array([0.22, 0.22, 0.24])
    col = col * jm[..., None] + grout[None, None] * (0.9 + 0.2 * n1[..., None]) * (1 - jm[..., None])
    sp = rng.random((size, size)); col[sp > 0.997] *= 0.85
    return np.clip(col, 0, 1)

def fog_arr(base, seed_, size=512):
    """Grey, cracked, mossy squares (the Fog's board)."""
    rng = np.random.default_rng(seed_); base = np.array(base)
    a = flags_arr(base, seed_, size, dark=True)
    img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for _ in range(7):   # cracks: wandering dark lines
        x, y = rng.uniform(0, size, 2); ang = rng.uniform(0, 2 * PI)
        for k in range(rng.integers(8, 18)):
            ang += rng.normal(0, 0.5); L = rng.uniform(8, 26); x2, y2 = x + L * math.cos(ang), y + L * math.sin(ang)
            d.line([(x, y), (x2, y2)], fill=(38, 40, 42), width=2); x, y = x2, y2
    a = np.asarray(img).astype(np.float32) / 255
    moss = np.clip(fbm(size, seed_ + 7, (4, 8, 16)) * 1.9 - 1.1, 0, 1)[..., None]
    a = a * (1 - 0.5 * moss) + np.array([0.30, 0.36, 0.24])[None, None] * 0.5 * moss
    return np.clip(a, 0, 1)

def paver_arr(size=512):
    """Sidewalk: big pale concrete pavers (4 x 4 per texture), soft joints."""
    rng = np.random.default_rng(71); yy, xx = np.mgrid[0:size, 0:size] / size
    fid = (np.floor(xx * 4) * 4 + np.floor(yy * 4)).astype(int); tone = rng.uniform(0.93, 1.06, 16)[fid]
    n = fbm(size, 72, (8, 16, 32, 64)); col = np.array([0.74, 0.72, 0.68])[None, None] * (tone * (0.92 + 0.14 * n))[..., None]
    fu, fv = (xx * 4) % 1, (yy * 4) % 1; e = np.minimum(np.minimum(fu, 1 - fu), np.minimum(fv, 1 - fv))
    col = col * (0.72 + 0.28 * np.clip(e / 0.02, 0, 1))[..., None]
    return np.clip(col, 0, 1)

def paint_atlas():
    """8 cells (4 x 2) of 512 x 320: '1ST' .. '7TH', and '8TH' + 'LAST ST'. White road paint, worn, alpha."""
    W, H = 2048, 640; img = Image.new('RGBA', (W, H), (255, 255, 255, 0)); d = ImageDraw.Draw(img)
    fb = font(FONT_BLACK, 250); fs = font(FONT_BLACK, 74)
    for k in range(8):
        x0, y0 = (k % 4) * 512, (k // 4) * 320
        t = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH', '7TH', '8TH'][k]
        if k < 7: draw_center(d, (x0 + 256, y0 + 162), t, fb, (250, 250, 246, 255))
        else:
            draw_center(d, (x0 + 256, y0 + 128), t, font(FONT_BLACK, 200), (250, 250, 246, 255))
            draw_center(d, (x0 + 256, y0 + 268), 'LAST ST', fs, (250, 250, 246, 255))
    a = np.asarray(img).astype(np.float32) / 255
    n = value_noise_rect(W, H, 91)
    a[..., 3] = a[..., 3] * np.clip(0.55 + 0.9 * n, 0, 1)            # worn paint
    a[..., 3] = (a[..., 3] > 0.45).astype(np.float32)                 # alpha mask (MASK mode: no sorting)
    return a

def value_noise_rect(W, H, sd):
    n = fbm(max(W, H), sd, (16, 32, 64, 128, 256)); return n[:H, :W]

def draw_center(d, c, t, f, fill):
    bb = d.textbbox((0, 0), t, font=f); w, h = bb[2] - bb[0], bb[3] - bb[1]
    d.text((c[0] - w / 2 - bb[0], c[1] - h / 2 - bb[1]), t, font=f, fill=fill)

def quad3(name, pts, uvs, m):
    """A one-face quad from three.js points (4, CCW seen from above) with uvs."""
    V = [(p[0], -p[2], p[1]) for p in pts]
    o = mesh_from(name, V, [(0, 1, 2, 3)], m, uvs, smooth_=False)
    o.data.polygons[0].use_smooth = False
    # make sure it faces up (Blender +Z)
    if o.data.polygons[0].normal.z < 0: o.data.polygons[0].flip()
    return o

def build():
    reset(); seed(1001)
    mL = tmat('SquareLight', lambda: flags_arr((0.86, 0.83, 0.76), 1, 1024), rough=0.45)
    mD = tmat('SquareDark', lambda: flags_arr((0.235, 0.245, 0.27), 2, 1024, dark=True), rough=0.55)
    mG = tmat('BoardGrout', lambda: paint_arr((0.28, 0.27, 0.26), 5, 128, 0.2), rough=0.9)
    mBr = tmat('BoardBrass', lambda: brushed_arr((0.78, 0.6, 0.3), 6, 256, 0.3, 0.15), rough=0.3, metal=0.75)
    mCurb = tmat('BoardCurb', lambda: ashlar_arr((0.62, 0.62, 0.6), 7, 512, rows=1, per=6, joint=0.02), rough=0.8)
    mRoad = tmat('RoadCobble', lambda: np.clip(ks.tex_cobble(512) * np.array([1.05, 1.06, 1.12]) * 1.12, 0, 1), rough=0.92)
    mSide = tmat('Sidewalk', lambda: paver_arr(512), rough=0.88)
    mFA = tmat('FogSquareA', lambda: fog_arr((0.47, 0.48, 0.5), 11), rough=0.9)
    mFB = tmat('FogSquareB', lambda: fog_arr((0.34, 0.35, 0.37), 12), rough=0.9)
    mFG = pmat('FogGround', (0.2, 0.21, 0.22), 0.95)
    mP = tmat('RoadPaint', paint_atlas, key='ch_roadpaint', rough=0.7, alpha='MASK', png=True)
    objs = {'L': [], 'D': []}
    R = np.random.default_rng(5)
    for f in range(8):
        for r in range(1, 9):
            x, z = cx(f), cz(r); light = (f + r) % 2 == 1
            o = bx3(f'T{f}{r}', (x - 5.98, x + 5.98), (-0.3, 0.0), (z - 5.98, z + 5.98), mL if light else mD, bev=0.03)
            uvbox(o, 1 / 12, (R.integers(0, 3) / 3, R.integers(0, 3) / 3))
            objs['L' if light else 'D'].append(o)
            emp3(f'Sq_{FILES[f]}{r}', x, 0, z)
    joinp('BoardLight', objs['L']); joinp('BoardDark', objs['D'])
    bx3('BoardBase', (-48, 48), (-0.6, -0.05), (-48, 48), mG)
    # brass inlay frame + granite curb (4 strips each, mitred by overlap order: x strips full length, z strips between)
    br = [bx3('BrN', (-48.6, 48.6), (-0.3, 0.0), (48, 48.6), mBr, bev=0.02), bx3('BrS', (-48.6, 48.6), (-0.3, 0.0), (-48.6, -48), mBr, bev=0.02),
          bx3('BrW', (-48.6, -48), (-0.3, 0.0), (-47.999, 47.999), mBr, bev=0.02), bx3('BrE', (48, 48.6), (-0.3, 0.0), (-47.999, 47.999), mBr, bev=0.02)]
    for o in br: uvbox(o, 0.25)
    joinp('BoardBorder', br)
    cu = [bx3('CuN', (-49.2, 49.2), (-0.4, -0.02), (48.6, 49.2), mCurb, bev=0.04), bx3('CuS', (-49.2, 49.2), (-0.4, -0.02), (-49.2, -48.6), mCurb, bev=0.04),
          bx3('CuW', (-49.2, -48.6), (-0.4, -0.02), (-48.599, 48.599), mCurb, bev=0.04), bx3('CuE', (48.6, 49.2), (-0.4, -0.02), (-48.599, 48.599), mCurb, bev=0.04)]
    for o in cu: uvbox(o, 0.5)
    joinp('BoardCurbs', cu)
    # ring road (y -0.12): S band full width, W / E bands, the N band left and right of the dais (the dais covers x -42..42)
    rd = [bx3('RdS', (-58.6, 58.6), (-0.5, -0.12), (-58.6, -49.2), mRoad), bx3('RdW', (-58.6, -49.2), (-0.5, -0.12), (-49.2, 57.6), mRoad),
          bx3('RdE', (49.2, 58.6), (-0.5, -0.12), (-49.2, 57.6), mRoad), bx3('RdN', (-49.2, 49.2), (-0.5, -0.12), (49.2, 57.6), mRoad)]
    for o in rd: uvbox(o, 1 / 3.0)
    joinp('RingRoad', rd)
    sw = [bx3('SwS', (-61.5, 61.5), (-0.5, 0.0), (-61.5, -58.6), mSide, bev=0.03), bx3('SwW', (-61.5, -58.6), (-0.5, 0.0), (-58.6, 57.6), mSide, bev=0.03),
          bx3('SwE', (58.6, 61.5), (-0.5, 0.0), (-58.6, 57.6), mSide, bev=0.03)]
    for o in sw: uvbox(o, 1 / 6.0)
    joinp('Sidewalks', sw)
    # painted street numbers: 10 (along the street end, z) x 6.25 (across the road, x), centred on the road band
    pq = []
    for r in range(1, 9):
        k = r - 1; u0, v0 = (k % 4) / 4, 1 - (k // 4 + 1) / 2; u1, v1 = u0 + 0.25, v0 + 0.5
        z = cz(r); y = -0.12 + 0.03; xa, xb = 50.8, 57.05
        # +X end: reader looking +X, text left->right along +Z, letter tops toward +X
        pq.append(quad3(f'PaintE{r}', [(xa, y, z - 5), (xa, y, z + 5), (xb, y, z + 5), (xb, y, z - 5)], None, mP))
        uvq = {0: (u0, v0), 1: (u1, v0), 2: (u1, v1), 3: (u0, v1)}
        set_uv(pq[-1], uvq)
        # -X end: reader looking -X, text along -Z, tops toward -X
        pq.append(quad3(f'PaintW{r}', [(-xa, y, z + 5), (-xa, y, z - 5), (-xb, y, z - 5), (-xb, y, z + 5)], None, mP))
        set_uv(pq[-1], uvq)
    joinp('RoadPaintNumbers', pq)
    # the Fog's board: 22 x 8 tiles beyond the balustrade, sunken and tilted a little, two greys
    fa, fb_ = [], []
    bx3('FogStrip', (-132, 132), (-0.8, -0.32), (57.6, 60.0), mFB)
    for i in range(22):
        for j in range(8):
            x = -126 + 12 * i; z = 66 + 12 * j; a = (i + j) % 2 == 0
            dy = float(R.uniform(-0.06, 0.0))
            o = bx3(f'F{i}_{j}', (x - 5.94, x + 5.94), (-0.8, -0.3 + dy), (z - 5.94, z + 5.94), mFA if a else mFB, bev=0.05)
            uvbox(o, 1 / 12, (R.integers(0, 3) / 3, R.integers(0, 3) / 3))
            o.rotation_euler = (float(R.normal(0, 0.004)), float(R.normal(0, 0.004)), float(R.normal(0, 0.006)))
            (fa if a else fb_).append(o)
    joinp('FogBoardA', fa); joinp('FogBoardB', fb_)
    bx3('FogGround', (-140, 140), (-1.0, -0.42), (57.0, 160), mFG)
    g = [o for o in bpy.context.scene.objects if o.name.startswith('Fog') and o.type == 'MESH']
    grp3('FogBoard', g)
    # dressing empties
    for f in range(8):
        emp3(f'House_{FILES[f]}1', cx(f), 0, cz(1))
        for r in range(2, 9):
            sq = f'{FILES[f]}{r}'
            if sq not in BUILT: emp3(f'Lamp_{sq}', cx(f) - 4.6, 0, cz(r) + 4.6)
    for r in range(1, 9):
        emp3(f'Sign_{r}_W', -50.4, -0.12, cz(r) - 4); emp3(f'Sign_{r}_E', 50.4, -0.12, cz(r) - 4)
    emp3('Bakery_e7', cx(4), 0, cz(7)); emp3('School_d5', cx(3), 0, cz(5))
    for sq in COTTAGES: emp3(f'Cottage_{sq}', cx(FILES.index(sq[0])), 0, cz(int(sq[1])))
    emp3('Gate', 0, 0.35, 53); emp3('Tower', 34, 0.35, 54.5); emp3('ChessClock', -24, 0.35, 54)
    for k in range(12): emp3(f'PawnRow_{k + 1}', -38.5 + 7 * k, -0.3, 66)
    emp3('Ring_d2', cx(3), 0, cz(2))
    export_extras('ch_board')

def set_uv(o, uvq):
    me = o.data; lay = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices: lay.data[li].uv = uvq[me.loops[li].vertex_index]

if __name__ == '__main__':
    build()
