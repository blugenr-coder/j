# #14 "Never Climb the Mountain": THE PATH'S WOODWORK (REDO_PLAN V1 / V7). -> assets/t14_mtn_sign.glb
# Replaces the TURN BACK box-on-two-sticks: a proper wooden sign of three nailed planks on two rough log posts (rope lashings,
# a stone cairn at each foot), the words painted on the planks (weathered paint, a red border), and a hanging NO CLIMBING
# plank. Plus the path's posts and two more heat-weathered warning signs higher up.
# Nodes (FRONT = Blender -Y = three +Z; origin = ground centre):
#   sign_turnback   2.6 wide, 2.9 tall; the board face centre at three (0, 1.95, 0.08) (where the old one was)
#   sign_hot        a scorched arrow sign on one stake: HOT ROCKS            sign_danger   a tilted DANGER board on a stake
#   post            a path post 1.15 tall (rough square post, a rope groove at 0.95, a chamfered cap): the rope rail hangs
#                   from three (0, 0.95, 0) (the loader strings the rope between posts)
# Run: cd /home/user/j/shorts/s14 && python3 src/models/t14_mtn_sign.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_mtn_kit import *

def tex_wood(n=256, base=(0.46, 0.30, 0.17), planks=1, seed=3, burnt=0.0):
    """grain along u (rows = across the plank): streaks, knots, darker plank seams"""
    r = np.random.default_rng(seed); g = vnoise(n, 6, seed)
    streak = np.repeat(fbm(n, seed + 1, (16, 32, 64))[:, :1], n, 1) * 0.6 + fbm(n, seed + 2, (4, 8)) * 0.4
    col = np.array(base)[None, None] * (0.72 + 0.5 * streak[..., None])
    for _ in range(3):   # knots
        cx, cy = r.integers(0, n, 2); yy, xx = np.mgrid[0:n, 0:n]; d = np.hypot((xx - cx) / 2.2, yy - cy); col *= (1 - 0.35 * sm(7, 2, d))[..., None]
    if planks > 1:
        for k in range(1, planks): y = int(k * n / planks); col[max(0, y - 2):y + 2] *= 0.45
    if burnt > 0:
        b = sm(0.35, 0.8, fbm(n, seed + 7, (4, 8, 16))) * burnt; col = col * (1 - 0.85 * b[..., None])
    return col

def paint_tex(W, H, lines, seed, burnt=0.0, border=True, arrow=False, base=(0.46, 0.30, 0.17), planks=3):
    """the painted face: planks + white paint letters (chipped) + a red border; returns float array H x W x 3"""
    wood = tex_wood(512, base, planks, seed, burnt)
    img = Image.fromarray((np.clip(wood, 0, 1) * 255).astype(np.uint8)).resize((W, H))
    mask = Image.new('L', (W, H), 0); d = ImageDraw.Draw(mask)
    red = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(red)
    if border: dr.rectangle([14, 14, W - 15, H - 15], outline=255, width=max(10, H // 18))
    if arrow:
        dr.polygon([(W * 0.06, H * 0.5), (W * 0.2, H * 0.16), (W * 0.2, H * 0.36), (W * 0.32, H * 0.36), (W * 0.32, H * 0.64), (W * 0.2, H * 0.64), (W * 0.2, H * 0.84)], fill=255)
    n = len(lines)
    for i, (txt, size) in enumerate(lines):
        f = ImageFont.truetype(F_SANS, size); bb = d.textbbox((0, 0), txt, font=f)
        x = (W - (bb[2] - bb[0])) / 2 - bb[0] + (W * 0.1 if arrow else 0); y = H * (i + 0.5) / n - (bb[3] + bb[1]) / 2
        d.text((x, y), txt, font=f, fill=255)
    rng = np.random.default_rng(seed)
    a = np.asarray(mask).astype(np.float32) / 255; rr = np.asarray(red).astype(np.float32) / 255
    chip = sm(0.74, 0.86, fbm(max(W, H), seed + 4, (16, 32, 64))[:H, :W])          # paint chipped off (wood shows)
    brush = 0.86 + 0.14 * fbm(max(W, H), seed + 5, (32, 64))[:H, :W]
    a *= (1 - chip); rr *= (1 - chip * 0.8)
    if burnt: a *= (1 - 0.6 * sm(0.4, 0.8, fbm(max(W, H), seed + 7, (4, 8, 16))[:H, :W]) * burnt)
    col = np.asarray(img).astype(np.float32) / 255
    col = col * (1 - rr[..., None]) + np.array([0.62, 0.10, 0.07]) * brush[..., None] * rr[..., None]
    col = col * (1 - a[..., None]) + np.array([0.93, 0.90, 0.82]) * brush[..., None] * a[..., None]
    return col

def face_board(o, face_m, x0, x1, z0, z1):
    """front (-Y) faces of a board piece -> material 1 with board-space UVs"""
    me = o.data; me.materials.append(face_m)
    bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.new('UVMap')
    mw = o.matrix_world
    for f in bm.faces:
        if f.normal.y < -0.7:
            f.material_index = 1
            for l in f.loops:
                p = mw @ l.vert.co; l[uv].uv = ((p.x - x0) / (x1 - x0), (p.z - z0) / (z1 - z0))
    bm.to_mesh(me); bm.free()

def log_post(name, h, r, m, loc, lean=(0, 0)):
    o = cyl(name, r, h, (loc[0], loc[1], loc[2] + h / 2), m, verts=9, r2=r * 0.86, bev=0.02)
    for v in o.data.vertices:
        if v.co.z > loc[2] + h - 0.01: v.co.z += (v.co.x - loc[0]) * 0.4   # a sawn, slanted top
    o.rotation_euler = (lean[0], lean[1], 0); return o

def lash(name, loc, r, m, n=3):
    obs = []
    for k in range(n):
        bpy.ops.mesh.primitive_torus_add(major_radius=r + 0.025, minor_radius=0.022, major_segments=12, minor_segments=5, location=(loc[0], loc[1], loc[2] + k * 0.05))
        t = bpy.context.object; t.name = f'{name}{k}'; t.data.materials.append(m); obs.append(t)
    return obs

def nails(name, pts, m):
    return [cyl(f'{name}{k}', 0.022, 0.03, (x, y, z), m, verts=6, rot=(math.pi / 2, 0, 0)) for k, (x, y, z) in enumerate(pts)]

def cairn(name, R, M, loc, n=5):
    obs = []
    for k in range(n):
        a = R.random() * 6.28; rr = 0.18 + 0.12 * R.random(); s = 0.13 + 0.08 * R.random()
        o = rock(f'{name}{k}', R, M, s, s * 0.85, s * 0.7, n=10, jit=0.2, base=False)
        o.location = (loc[0] + math.cos(a) * rr, loc[1] + math.sin(a) * rr, loc[2] + (0.12 if k > 3 else 0)); o.rotation_euler.z = a; obs.append(o)
    return obs

def build():
    reset(); R = np.random.default_rng(7)
    BARK = tmat('PostWood', tex_wood(256, (0.36, 0.24, 0.14), 1, 4).transpose(1, 0, 2).copy(), 0.9)
    PLANK = tmat('PlankWood', tex_wood(256, (0.46, 0.30, 0.17), 1, 5), 0.85)
    ROPE = pmat('Rope', (0.62, 0.50, 0.32), 0.95); IRON = pmat('Iron', (0.08, 0.08, 0.09), 0.5, 0.6)
    RM = {'top': tmat('CairnTop', tex_top(128, 41, (0.34, 0.32, 0.30)), 0.95), 'side': tmat('CairnSide', tex_strata(128, 42), 0.92)}
    # ---------------------------------------------------------------- TURN BACK
    obs = []
    for s in (-1, 1):
        p = log_post(f'tbP{s}', 2.75, 0.11, BARK, (s * 1.0, 0, 0)); obs.append(p)
        obs += lash(f'tbL{s}', (s * 1.0, 0, 2.3), 0.1, ROPE); obs += cairn(f'tbC{s}', R, RM, (s * 1.0, 0, 0))
    FACE = tmat('SignTurnBack', paint_tex(1024, 512, [('TURN', 200), ('BACK', 200)], 11), 0.8)
    x0, x1, z0, z1 = -1.25, 1.25, 1.36, 2.56
    for k in range(3):
        zc = z0 + (k + 0.5) * (z1 - z0) / 3; b = box(f'tbB{k}', (2.5 + 0.06 * (k == 1), 0.07, 0.38), ((R.random() - 0.5) * 0.04, -0.12, zc), PLANK, bev=0.015)
        b.rotation_euler.y = (R.random() - 0.5) * 0.03; bpy.context.view_layer.update(); box_uv(b, 0.8); face_board(b, FACE, x0, x1, z0, z1); obs.append(b)
        obs += nails(f'tbN{k}', [(s * 1.0, -0.16, zc) for s in (-1, 1)], IRON)
    # the hanging NO CLIMBING plank (two short ropes)
    F2 = tmat('SignNoClimb', paint_tex(768, 160, [('NO CLIMBING', 96)], 12, border=False, base=(0.40, 0.26, 0.15), planks=1), 0.8)
    b = box('tbHang', (1.5, 0.06, 0.3), (0.05, -0.14, 0.95), PLANK, bev=0.012); b.rotation_euler.y = 0.05; bpy.context.view_layer.update()
    box_uv(b, 0.8); face_board(b, F2, -0.72, 0.82, 0.8, 1.1); obs.append(b)
    for s in (-0.55, 0.65): obs.append(cyl(f'tbR{s}', 0.015, 0.3, (s, -0.14, 1.2), ROPE, verts=5))
    o = join('sign_turnback', obs)
    # ---------------------------------------------------------------- HOT ROCKS (arrow, scorched)
    obs = [log_post('hrP', 1.9, 0.08, BARK, (0, 0, 0), (0.06, -0.08))]
    F3 = tmat('SignHot', paint_tex(768, 256, [('HOT ROCKS', 92)], 13, burnt=0.6, border=False, arrow=True, base=(0.38, 0.24, 0.14), planks=1), 0.85)
    b = box('hrB', (1.5, 0.06, 0.42), (0.35, -0.1, 1.55), PLANK, bev=0.015); b.rotation_euler.y = -0.07; bpy.context.view_layer.update()
    for v in b.data.vertices:   # an arrow point on the left end
        if v.co.x < -0.6: v.co.z = 1.55 + (v.co.z - 1.55) * 0.25; v.co.x -= 0.12
    box_uv(b, 0.8); face_board(b, F3, -0.52, 1.1, 1.34, 1.76); obs.append(b); obs += nails('hrN', [(0.0, -0.14, 1.55)], IRON)
    obs += cairn('hrC', R, RM, (0, 0, 0), 4)
    o = join('sign_hot', obs); o.location.x = 4
    # ---------------------------------------------------------------- DANGER (tilted)
    obs = [log_post('dgP', 1.7, 0.08, BARK, (0, 0, 0))]
    F4 = tmat('SignDanger', paint_tex(512, 384, [('DANGER', 110), ('LAVA', 90)], 14, burnt=0.35, base=(0.42, 0.27, 0.15), planks=2), 0.85)
    b = box('dgB', (1.05, 0.06, 0.8), (0.0, -0.1, 1.3), PLANK, bev=0.015); b.rotation_euler.y = 0.16; bpy.context.view_layer.update()
    box_uv(b, 0.8); face_board(b, F4, -0.53, 0.53, 0.9, 1.7); obs.append(b); obs += nails('dgN', [(0, -0.14, 1.55), (0, -0.14, 1.05)], IRON)
    o = join('sign_danger', obs); o.location.x = 7; o.rotation_euler.y = -0.05
    # ---------------------------------------------------------------- the path post
    obs = [box('ppB', (0.17, 0.17, 1.1), (0, 0, 0.55), BARK, bev=0.03)]
    c = box('ppC', (0.2, 0.2, 0.1), (0, 0, 1.12), BARK, bev=0.04); obs.append(c)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.11, minor_radius=0.03, major_segments=10, minor_segments=5, location=(0, 0, 0.95))
    t = bpy.context.object; t.data.materials.append(ROPE); obs.append(t)
    obs += cairn('ppK', R, RM, (0, 0, 0), 3)
    o = join('post', obs); o.location.x = 10
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH' and ob.name.startswith(('sign_', 'post')): pass
    export('t14_mtn_sign')

if __name__ == '__main__':
    build()
