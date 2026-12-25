# #15 "Never Stop Running": THE WORLD props (WORLD part). Run: cd s15run && python3 src/models/t15_world.py [name ...]
#   t15_rock        the rock Daniel's foot hits (line 14): a lumpy half-buried boulder (0.46 tall) in a ring of packed dirt + pebbles
#   t15_footing     line 41: the stone plinth a house is set down on once the wheels are gone (7.3 x 7.9 x 0.8, cobble walls,
#                   a timber sill on top, three wooden steps at the front, stones + moss tufts at the foot)
#   t15_breadcart   the baker's two-wheeled push-cart (NO wheels: the JS adds two t15_wheel at 0.55 and turns them): a plank bed
#                   with slatted sides, three wicker bread baskets (the JS fills them with the t14 loaves), a canvas hood over the
#                   front half, push handles at the back, a lantern pole, a BREAD board, a prop leg. Axle on the origin's line.
#   t15_laundry     a washing line along a house's side wall: two iron brackets, a sagging rope, pegs, shirts / trousers / socks /
#                   a towel / a little dress. Local three +Z = out from the wall, the line along X (6.4 long), origin = the wall.
#   t15_pans        a wall bracket with a hook bar: two frying pans, a stew pot, a kettle, a ladle (local three +Z = out of the wall)
#   t15_roofboard   a roofer's crawl board (4.0 long, cleats every 0.42, two iron hooks): laid on each roof slope of the houses
#                   Daniel runs across (line 32), the JS stretches it to the slope.
#   t15_haybales    three round straw bales (one on top) for the farm verges
#   t15_signboard   a hand-painted roadside board on two posts ("DON'T STOP")
# Conventions (#12 / #14): Blender Z-up, 1 u = 1 scene unit, FRONT faces -Y (+Z in three.js), origin = the ground centre.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_festival import *
import kit_festival as KF
import numpy as np, math
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

def H(*a):
    x = math.sin(sum(v * k for v, k in zip(a, (12.9898, 78.233, 37.719)))) * 43758.5453
    return x - math.floor(x)

def tex_rock(size=256, seed=3, base=(0.52, 0.48, 0.44)):
    n = fbm(size, seed, (4, 8, 16, 32)); m = fbm(size, seed + 9, (16, 32, 64))
    a = np.array(base)[None, None] * (0.62 + 0.55 * n)[..., None] * (0.9 + 0.18 * m)[..., None]
    moss = np.clip((fbm(size, seed + 4, (4, 8)) - 0.62) * 4, 0, 1)[..., None]
    a = a * (1 - moss * 0.5) + np.array([0.30, 0.38, 0.18])[None, None] * moss * 0.5
    return np.clip(a, 0, 1)

def tex_dirt(size=256, seed=5):
    n = fbm(size, seed, (4, 8, 16, 32))
    return np.clip(np.array([0.50, 0.33, 0.22])[None, None] * (0.7 + 0.5 * n)[..., None], 0, 1)

def tex_straw(size=256, seed=7):
    r = np.random.default_rng(seed); a = np.zeros((size, size, 3))
    n = fbm(size, seed, (8, 16, 32)); base = np.array([0.80, 0.66, 0.34])
    a[:] = base * (0.75 + 0.35 * n)[..., None]
    img = Image.fromarray((a * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for k in range(900):
        x, y = r.integers(0, size, 2); l = r.integers(6, 22); c = tuple(int(v * 255 * r.uniform(0.6, 1.15)) for v in base)
        d.line([(x, y), (x + l, y + r.integers(-3, 4))], fill=tuple(min(255, v) for v in c), width=1)
    return np.asarray(img).astype(np.float32) / 255

def tex_wicker(size=128, seed=8):
    yy, xx = np.indices((size, size)); w = ((xx // 8 + yy // 8) % 2).astype(float)
    s = 0.5 + 0.5 * np.sin(xx / 8 * math.pi) * (w * 2 - 1) * np.sin(yy / 8 * math.pi)
    n = fbm(size, seed, (8, 16))
    return np.clip(np.array([0.70, 0.52, 0.28])[None, None] * (0.6 + 0.4 * s + 0.2 * n)[..., None], 0, 1)

def tex_board(text, W=512, H=192, bg=(0.86, 0.80, 0.66), ink=(150, 40, 30)):
    a = KF.tex_painted_planks(256, paint=bg, top=bg, rows=3, seed=21)
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((W, H)); d = ImageDraw.Draw(img)
    KF.draw_center(d, text, KF.F_SANS, W / 2, H / 2, W * 0.86, H * 0.62, ink)
    return KF.weather(np.asarray(img).astype(np.float32) / 255, 5, 0.3)

def painted_quad(name, w, h, loc, m, facing=-1, axis='y'):
    # one quad showing the painted texture the right way round, facing -Y (facing -1) / +Y, or -X / +X (axis 'x')
    me = bpy.data.meshes.new(name); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    cx, cy, cz = loc; vs = []
    for (u, v) in ((0, 0), (1, 0), (1, 1), (0, 1)):
        a = (u - 0.5) * w; z = cz + (v - 0.5) * h
        if axis == 'y': p = (cx + a * (-facing), cy, z)      # seen from -Y: u grows toward +X
        else: p = (cx, cy + a * facing, z)                    # seen from -X (facing -1): u grows toward -Y
        vs.append(bm.verts.new(p))
    f = bm.faces.new(vs)
    for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[lay].uv = uv
    bm.normal_update()
    want = Vector((0, facing, 0)) if axis == 'y' else Vector((facing, 0, 0))
    if f.normal.dot(want) < 0: f.normal_flip()
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

def displace(o, amp, freq, seed):
    for v in o.data.vertices:
        p = v.co; n = p.normalized()
        f = sum(math.sin(p.x * freq * k + seed * k) * math.sin(p.y * freq * k * 1.3 + 1.7 * k) * math.sin(p.z * freq * k * 0.9 + 2.3) / k for k in (1, 2, 4))
        v.co = p + n * amp * f

def mats():
    return dict(
        rock=imat('Rock', 'rock15', lambda: tex_rock(256, 3)), dirt=imat('PackedDirt', 'dirt15', lambda: tex_dirt()),
        stone=imat('FootingStone', 'cobble15', lambda: tex_rock(256, 11, (0.60, 0.55, 0.48))),
        wood=wood('CartWood', (0.55, 0.37, 0.22), 31, 4), dark=wood('CartBeam', (0.34, 0.21, 0.12), 32, 2),
        pale=wood('PaleWood', (0.66, 0.50, 0.33), 33, 3, vertical=True), iron=M_iron(),
        canvas=imat('Canvas', 'canvas15', lambda: KF.tex_canvas((0.90, 0.84, 0.70))), wick=imat('Wicker', 'wick15', lambda: tex_wicker()),
        rope=pmat('Rope', (0.66, 0.56, 0.38), 0.9), straw=imat('Straw', 'straw15', lambda: tex_straw()),
        moss=pmat('Moss', (0.30, 0.42, 0.18), 0.95), glass=lampglass(), tin=pmat('Tin', (0.55, 0.57, 0.6), 0.4, 0.5),
        copper=pmat('Copper', (0.72, 0.38, 0.20), 0.35, 0.7), cast=pmat('CastIron', (0.09, 0.09, 0.10), 0.5, 0.4))

def uvb(o, s=1.0):
    KF.ks.uvbox(o, s); return o

# ---------------------------------------------------------------------------------------------------- the rock
def build_rock():
    reset(); M = mats()
    o = ico('rock', 0.5, (0, 0, 0), M['rock'], scale=(0.95, 0.72, 0.62), sub=3)
    displace(o, 0.07, 2.4, 1.3); o.location = (0, 0, 0.12); uvb(o, 1.2)
    o2 = ico('rockb', 0.26, (0.42, 0.22, 0.02), M['rock'], scale=(1, 0.8, 0.6), sub=2); displace(o2, 0.04, 4, 2.1); uvb(o2, 1.5)
    ring = blob('mound', 0.85, (0, 0, -0.05), M['dirt'], scale=(1.1, 0.95, 0.12), seg=20, rings=8); uvb(ring, 0.8)
    for k in range(9):
        a = k * 2.39; r = 0.65 + 0.35 * H(k, 1)
        p = ico(f'peb{k}', 0.05 + 0.05 * H(k, 2), (r * math.cos(a), r * math.sin(a), 0.02), M['rock'], scale=(1, 0.8, 0.55), sub=1); uvb(p, 3)
    join_all('t15_rock'); done('t15_rock')

# ---------------------------------------------------------------------------------------------------- the footing
def build_footing():
    reset(); M = mats()
    W, L, Hh = 7.3, 7.9, 0.8
    # the plinth: rows of rough stones (each its own lumpy block) round a rubble core
    core = box('core', (W - 0.3, L - 0.3, Hh - 0.05), (0, 0, (Hh - 0.05) / 2), M['stone'], bevel=0.04); uvb(core, 0.6)
    k = 0
    for side in range(4):
        n = 9 if side < 2 else 10; length = W if side < 2 else L
        for row in range(2):
            for i in range(n):
                t = (i + 0.5 + (0.5 if row else 0)) / n - 0.5
                if abs(t) > 0.5: continue
                w = length / n * (0.9 + 0.15 * H(k, 3)); h = Hh / 2 * (0.95 + 0.1 * H(k, 4)); d = 0.32
                z = h / 2 + row * Hh / 2
                if side < 2: loc = (t * length, (L / 2 - d / 2 + 0.04) * (1 if side else -1), z); sz = (w - 0.05, d, h - 0.04)
                else: loc = ((W / 2 - d / 2 + 0.04) * (1 if side == 3 else -1), t * length, z); sz = (d, w - 0.05, h - 0.04)
                b = box(f'st{k}', sz, loc, M['stone'], bevel=0.07, segs=2); uvb(b, 0.9); k += 1
    sill = box('sill', (W - 0.1, L - 0.1, 0.12), (0, 0, Hh + 0.04), M['dark'], bevel=0.03)
    # three steps at the front (-Y), centred
    for s in range(3):
        st = box(f'step{s}', (1.8, 0.34, 0.16), (0, -L / 2 - 0.2 - (2 - s) * 0.32, 0.08 + s * 0.27), M['wood'], bevel=0.03)
        for x in (-0.82, 0.82): box(f'stepS{s}{x}', (0.1, 0.34, 0.24 + s * 0.27), (x, -L / 2 - 0.2 - (2 - s) * 0.32, (0.24 + s * 0.27) / 2), M['dark'], bevel=0.02, segs=1)
    # stones and moss tufts at the foot
    for j in range(16):
        a = j / 16 * 2 * math.pi; x = math.cos(a) * (W / 2 + 0.25); y = math.sin(a) * (L / 2 + 0.25)
        x = max(-W / 2 - 0.3, min(W / 2 + 0.3, x * 1.3)); y = max(-L / 2 - 0.3, min(L / 2 + 0.3, y * 1.3))
        if y < -L / 2 and abs(x) < 1.2: continue
        p = ico(f'fs{j}', 0.12 + 0.1 * H(j, 7), (x, y, 0.03), M['rock'], scale=(1.2, 0.9, 0.6), sub=1); uvb(p, 2)
        if H(j, 8) < 0.6: blob(f'moss{j}', 0.2, (x + 0.15, y + 0.1, 0.02), M['moss'], scale=(1.2, 1, 0.45), seg=8, rings=4)
    join_all('t15_footing'); done('t15_footing')

# ---------------------------------------------------------------------------------------------------- the bread cart
CART_AXLE = 0.66      # wheel radius (t15_wheel 1.2 x 0.55)
def build_breadcart():
    reset(); M = mats()
    Lc, Wc, z0 = 2.7, 1.6, 0.95      # bed length (Y), width (X), bed top
    for i in range(9):   # bed planks
        y = -Lc / 2 + (i + 0.5) * Lc / 9; box(f'bed{i}', (Wc, Lc / 9 - 0.03, 0.08), (0, y, z0 - 0.04), M['wood'], bevel=0.015, segs=1)
    for x in (-Wc / 2 + 0.15, Wc / 2 - 0.15): box(f'sill{x}', (0.16, Lc + 0.1, 0.18), (x, 0, z0 - 0.17), M['dark'], bevel=0.03)
    box('axlebeam', (Wc + 0.5, 0.2, 0.2), (0, 0.15, CART_AXLE), M['dark'], bevel=0.03)
    for x in (-Wc / 2 + 0.15, Wc / 2 - 0.15): box(f'hang{x}', (0.12, 0.2, z0 - 0.26 - CART_AXLE + 0.1), (x, 0.15, (z0 - 0.26 + CART_AXLE) / 2), M['dark'], bevel=0.02, segs=1)
    rod('axle', (-Wc / 2 - 0.45, 0.15, CART_AXLE), (Wc / 2 + 0.45, 0.15, CART_AXLE), 0.07, M['iron'], verts=10)
    # slatted sides (posts + two rails), a tail board
    for sx in (-1, 1):
        for y in (-Lc / 2 + 0.06, -0.45, 0.45, Lc / 2 - 0.06): box(f'post{sx}{y}', (0.08, 0.08, 0.55), (sx * (Wc / 2 - 0.04), y, z0 + 0.27), M['pale'], bevel=0.015, segs=1)
        for z in (0.2, 0.48): box(f'rail{sx}{z}', (0.06, Lc, 0.1), (sx * (Wc / 2 - 0.04), 0, z0 + z), M['wood'], bevel=0.015, segs=1)
    for y in (-Lc / 2 + 0.04, Lc / 2 - 0.04):
        for z in (0.2, 0.48): box(f'end{y}{z}', (Wc, 0.06, 0.1), (0, y, z0 + z), M['wood'], bevel=0.015, segs=1)
    # the BREAD board on both sides
    bm = imat('BreadBoard', 'board_bread', lambda: tex_board('BREAD', 512, 160));
    for sx in (-1, 1):
        box(f'board{sx}', (0.04, 1.5, 0.44), (sx * (Wc / 2 + 0.01), 0.35, z0 + 0.34), M['dark'], bevel=0.0, segs=1)
        painted_quad(f'paint{sx}', 1.46, 0.4, (sx * (Wc / 2 + 0.035), 0.35, z0 + 0.34), bm, facing=sx, axis='x')
    # three wicker baskets on the bed (the loaves go in from JS: tops at z0 + 0.42)
    for k, y in enumerate((-0.85, 0.0, 0.85)):
        bk = lth(f'basket{k}', [(0.0, 0.0), (0.42, 0.0), (0.5, 0.3), (0.53, 0.36), (0.47, 0.36), (0.44, 0.31), (0.0, 0.31)], M['wick'], segs=20, loc=(0, y, z0)); cyl_uv(bk, 6, 3)
        bk.scale = (1.25, 0.95, 1);
    # canvas hood over the front half: three hoops + a curved sheet
    for y in (-1.3, -0.75, -0.2):
        pts = [Vector((math.cos(a) * (Wc / 2 - 0.02), y, z0 + 0.55 + math.sin(a) * 0.62)) for a in np.linspace(0, math.pi, 9)]
        wire(f'hoop{y}', pts, 0.025, M['dark'], verts=6)
    me = bpy.data.meshes.new('hood'); bmh = bmesh.new(); lay = bmh.loops.layers.uv.new('UVMap'); V = []
    for j in range(5):
        y = -1.36 + j * (1.22 / 4); row = []
        for i in range(13):
            a = i / 12 * math.pi; sag = 0.03 * math.sin(j / 4 * math.pi * 2)
            row.append(bmh.verts.new((math.cos(a) * (Wc / 2 + 0.01), y, z0 + 0.55 + math.sin(a) * (0.64 - sag))))
        V.append(row)
    for j in range(4):
        for i in range(12):
            f = bmh.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
            for l, (u, v) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[lay].uv = (u / 12 * 2, v / 4)
    bmh.normal_update(); bmh.to_mesh(me); bmh.free(); ho = bpy.data.objects.new('hood', me); bpy.context.collection.objects.link(ho); ho.data.materials.append(M['canvas'])
    # push handles at the back (+Y: the baker pushes it from the cloud's side), cloth grips
    for x in (-0.62, 0.62):
        rod(f'handle{x}', (x, Lc / 2 - 0.2, z0 - 0.15), (x * 1.05, Lc / 2 + 1.25, 1.05), 0.055, M['dark'], verts=8)
        rod(f'grip{x}', (x * 1.05, Lc / 2 + 1.0, 1.0), (x * 1.05, Lc / 2 + 1.3, 1.06), 0.07, M['rope'], verts=8)
    rod('hcross', (-0.6, Lc / 2 + 0.55, 0.88), (0.6, Lc / 2 + 0.55, 0.88), 0.04, M['dark'], verts=6)
    # a prop leg at the back (rests it level when the baker lets go)
    rod('leg', (0, Lc / 2 - 0.1, z0 - 0.2), (0, Lc / 2 + 0.1, 0.0), 0.06, M['dark'], verts=8)
    for x in (-0.62, 0.62): rod(f'legs{x}', (x, Lc / 2 - 0.15, z0 - 0.22), (x, Lc / 2 + 0.05, 0.0), 0.05, M['dark'], verts=8)
    # lantern pole at the back left corner, lantern on a hook
    rod('lpole', (-Wc / 2 + 0.04, Lc / 2 - 0.06, z0), (-Wc / 2 + 0.04, Lc / 2 - 0.06, z0 + 1.75), 0.04, M['dark'], verts=8)
    rod('larm', (-Wc / 2 + 0.04, Lc / 2 - 0.06, z0 + 1.7), (-Wc / 2 - 0.36, Lc / 2 - 0.06, z0 + 1.7), 0.025, M['iron'], verts=6)
    lx, ly, lz = -Wc / 2 - 0.34, Lc / 2 - 0.06, z0 + 1.42
    box('lcap', (0.24, 0.24, 0.06), (lx, ly, lz + 0.2), M['iron'], bevel=0.01, segs=1); box('lglass', (0.18, 0.18, 0.28), (lx, ly, lz), M['glass'], bevel=0.01, segs=1)
    box('lbase', (0.24, 0.24, 0.05), (lx, ly, lz - 0.16), M['iron'], bevel=0.01, segs=1); rod('lbail', (lx, ly, lz + 0.23), (lx, ly, lz + 0.28), 0.015, M['iron'], verts=6)
    # flour sacks under the hood and a tin scoop hanging
    for k, (x, y) in enumerate(((-0.4, -1.05), (0.42, -1.1))):
        s = blob(f'sack{k}', 0.26, (x, y, z0 + 0.22), M['canvas'], scale=(1, 0.8, 1.05), seg=12, rings=8); uvb(s, 2)
    rod('shook', (Wc / 2 + 0.02, -0.9, z0 + 0.5), (Wc / 2 + 0.12, -0.9, z0 + 0.35), 0.015, M['iron'], verts=6)
    lth('scoop', [(0.0, 0.0), (0.09, 0.0), (0.11, 0.16), (0.0, 0.16)], M['tin'], segs=12, loc=(Wc / 2 + 0.14, -0.9, z0 + 0.12))
    join_all('t15_breadcart'); done('t15_breadcart')

# ---------------------------------------------------------------------------------------------------- the laundry line
def build_laundry():
    reset(); M = mats()
    Ln, out = 6.4, 0.42
    cols = [(0.86, 0.30, 0.26), (0.30, 0.48, 0.78), (0.94, 0.92, 0.86), (0.92, 0.76, 0.30), (0.42, 0.62, 0.40), (0.78, 0.52, 0.70), (0.60, 0.46, 0.34)]
    CM = [imat(f'Cloth{k}', f'cloth15_{k}', (lambda c=c, k=k: KF.tex_canvas(c, 128, 40 + k))) for k, c in enumerate(cols)]
    for x in (-Ln / 2, Ln / 2):   # wall brackets: plate + arm + brace
        box(f'plate{x}', (0.12, 0.04, 0.34), (x, 0.02, 0), M['iron'], bevel=0.01, segs=1)
        rod(f'arm{x}', (x, 0.0, 0.08), (x, -out, 0.08), 0.022, M['iron'], verts=6)
        rod(f'brace{x}', (x, 0.0, -0.14), (x, -out * 0.8, 0.08), 0.016, M['iron'], verts=6)
    pts = sag_pts((-Ln / 2, -out, 0.08), (Ln / 2, -out, 0.08), 0.22, 16); wire('line', pts, 0.014, M['rope'], verts=5)
    def yat(x): u = (x + Ln / 2) / Ln; return 0.08 - 0.22 * 4 * u * (1 - u)
    items = [('shirt', 0.9), ('trousers', 0.62), ('sock', 0.22), ('sock', 0.22), ('towel', 0.8), ('dress', 0.7), ('shirt', 0.85), ('sock', 0.22)]
    x = -Ln / 2 + 0.35; k = 0
    for kind, w in items:
        if x + w > Ln / 2 - 0.25: break
        cx = x + w / 2; z = yat(cx); m = CM[k % len(CM)]
        if kind == 'shirt':
            body = cloth(f'c{k}', w * 0.72, 0.7, m, wave=0.02, phase=k, nx=6, nz=8); body.location = (cx, -out, z)
            for sx in (-1, 1):
                sl = cloth(f'sl{k}{sx}', w * 0.24, 0.36, m, wave=0.01, nx=2, nz=4); sl.location = (cx + sx * w * 0.42, -out - 0.01, z - 0.02); sl.rotation_euler = (0, sx * 0.5, 0)
        elif kind == 'trousers':
            for sx in (-1, 1):
                lg = cloth(f'c{k}{sx}', w * 0.44, 0.82, m, wave=0.02, phase=k + sx, nx=3, nz=8); lg.location = (cx + sx * w * 0.24, -out, z); lg.rotation_euler = (0, -sx * 0.06, 0)
            box(f'waist{k}', (w, 0.03, 0.08), (cx, -out, z - 0.04), m, bevel=0.0, segs=1)
        elif kind == 'dress':
            d = cloth(f'c{k}', w, 0.75, m, notch=-0.05, wave=0.03, phase=k, nx=8, nz=8); d.location = (cx, -out, z)
            bmh = bmesh.new(); bmh.from_mesh(d.data)
            for v in bmh.verts: v.co.x *= 0.55 + 0.6 * min(1, -v.co.z / 0.75)
            bmh.to_mesh(d.data); bmh.free()
        else:
            hh = {'sock': 0.36, 'towel': 0.62}[kind]; c = cloth(f'c{k}', w, hh, m, wave=0.02, phase=k * 2, nx=4, nz=6); c.location = (cx, -out, z)
        for px in (cx - w * 0.38, cx + w * 0.38):
            box(f'peg{k}{px}', (0.035, 0.05, 0.11), (px, -out - 0.012, yat(px) - 0.02), M['pale'], bevel=0.008, segs=1)
        x += w + 0.12; k += 1
    join_all('t15_laundry'); done('t15_laundry')

# ---------------------------------------------------------------------------------------------------- the pans
def build_pans():
    reset(); M = mats()
    box('plate', (0.5, 0.04, 0.14), (0, 0.02, 0), M['dark'], bevel=0.01, segs=1)
    for x in (-0.24, 0.24): rod(f'arm{x}', (x, 0, 0.0), (x, -0.32, 0.0), 0.02, M['iron'], verts=6)
    rod('bar', (-0.7, -0.32, 0), (0.7, -0.32, 0), 0.02, M['iron'], verts=6)
    def hook(x, dz=0.12): rod(f'hk{x}', (x, -0.32, 0), (x, -0.32, -dz), 0.01, M['iron'], verts=5)
    # frying pans (disc + rim), hanging by the handle: the pan plane faces out (-Y)
    for k, (x, r) in enumerate(((-0.55, 0.2), (0.12, 0.16))):
        hook(x); rod(f'ph{k}', (x, -0.33, -0.12), (x, -0.33, -0.48), 0.018, M['cast'], verts=6)
        p = lth(f'pan{k}', [(0.0, 0.0), (r, 0.0), (r + 0.02, 0.05), (r - 0.005, 0.05), (r - 0.02, 0.012), (0.0, 0.012)], M['cast'], segs=20)
        p.rotation_euler = (math.pi / 2, 0, 0); p.location = (x, -0.31, -0.48 - r)
    # a stew pot on a bail, a kettle, a ladle
    hook(-0.2, 0.08); rod('bailL', (-0.2, -0.32, -0.08), (-0.34, -0.32, -0.3), 0.008, M['iron'], verts=4); rod('bailR', (-0.2, -0.32, -0.08), (-0.06, -0.32, -0.3), 0.008, M['iron'], verts=4)
    lth('pot', [(0.0, 0.0), (0.12, 0.0), (0.15, 0.03), (0.15, 0.2), (0.16, 0.22), (0.0, 0.22)], M['cast'], segs=18, loc=(-0.2, -0.36, -0.52))
    hook(0.45, 0.06)
    lth('kettle', [(0.0, 0.0), (0.12, 0.0), (0.14, 0.06), (0.13, 0.14), (0.08, 0.19), (0.03, 0.21), (0.0, 0.21)], M['copper'], segs=18, loc=(0.45, -0.38, -0.42))
    rod('spout', (0.55, -0.38, -0.34), (0.64, -0.38, -0.24), 0.02, M['copper'], verts=6)
    for a in np.linspace(0.2, math.pi - 0.2, 5)[:-1]:
        pass
    pts = [Vector((0.45 + math.cos(a) * 0.09, -0.38, -0.21 + math.sin(a) * 0.12)) for a in np.linspace(0, math.pi, 7)]; wire('khandle', pts, 0.01, M['iron'], verts=4)
    rod('khook', (0.45, -0.32, -0.06), (0.45, -0.38, -0.09), 0.008, M['iron'], verts=4)
    hook(0.65, 0.05); rod('ladle', (0.65, -0.33, -0.06), (0.65, -0.33, -0.5), 0.012, M['tin'], verts=6)
    lth('ladleb', [(0.0, 0.0), (0.06, 0.02), (0.07, 0.06), (0.0, 0.06)], M['tin'], segs=12, loc=(0.65, -0.34, -0.58))
    join_all('t15_pans'); done('t15_pans')

# ---------------------------------------------------------------------------------------------------- the roof crawl board
def build_roofboard():
    reset(); M = mats()
    Lb = 4.0
    box('board', (0.5, Lb, 0.06), (0, 0, 0.03), M['wood'], bevel=0.012, segs=1)
    for k in range(int(Lb / 0.42)):
        y = -Lb / 2 + 0.25 + k * 0.42; box(f'cleat{k}', (0.5, 0.06, 0.05), (0, y, 0.085), M['dark'], bevel=0.01, segs=1)
    for x in (-0.18, 0.18):
        box(f'hook{x}', (0.06, 0.3, 0.03), (x, -Lb / 2 - 0.12, 0.05), M['iron'], bevel=0.005, segs=1)
    join_all('t15_roofboard'); done('t15_roofboard')

# ---------------------------------------------------------------------------------------------------- hay bales
def build_haybales():
    reset(); M = mats()
    R, Wd = 0.72, 1.2
    def bale(nm, loc, rz, tilt=0.0):
        b = lth(nm, [(0.0, -Wd / 2), (R - 0.08, -Wd / 2), (R, -Wd / 2 + 0.08), (R, Wd / 2 - 0.08), (R - 0.08, Wd / 2), (0.0, Wd / 2)], M['straw'], segs=28)
        cyl_uv(b, 3, 1.2); displace(b, 0.02, 5, H(loc[0], loc[1]) * 7)
        b.rotation_euler = (math.pi / 2, 0, rz); b.location = loc
        for z in (-0.3, 0.3):
            t = torus(nm + f'tw{z}', R + 0.005, 0.012, (0, 0, 0), M['rope'], maj=28, mino=4); t.rotation_euler = (math.pi / 2, 0, rz)
            t.location = (loc[0] + math.sin(rz) * z, loc[1] - math.cos(rz) * z, loc[2])
    bale('b1', (-0.75, 0, R), 0.1); bale('b2', (0.78, 0.15, R), -0.15); bale('b3', (0.0, 0.08, 2 * R + 0.5), 0.05)
    for k in range(10):
        a = k * 0.62; blob(f'loose{k}', 0.12, (math.cos(a) * 1.5, math.sin(a) * 1.1, 0.02), M['straw'], scale=(1.6, 1, 0.3), seg=8, rings=4)
    join_all('t15_haybales'); done('t15_haybales')

# ---------------------------------------------------------------------------------------------------- roadside board
def build_signboard():
    reset(); M = mats()
    bm = imat('SignBoard', 'board_keep', lambda: tex_board("DON'T STOP", 512, 200, bg=(0.90, 0.86, 0.74)))
    for x in (-0.85, 0.85): rod(f'post{x}', (x, 0, -0.3), (x + 0.03 * x, 0, 2.0), 0.07, M['dark'], verts=8)
    box('board', (2.1, 0.06, 0.82), (0, -0.05, 1.5), M['dark'], bevel=0.01, segs=1)
    painted_quad('paint', 2.04, 0.76, (0, -0.085, 1.5), bm, facing=-1, axis='y')
    for k in range(6): blob(f'tuft{k}', 0.18, ((k - 2.5) * 0.4, 0.05 * k, 0.03), M['moss'], scale=(1.3, 1, 0.6), seg=8, rings=4)
    join_all('t15_signboard'); done('t15_signboard')

B = dict(t15_rock=build_rock, t15_footing=build_footing, t15_breadcart=build_breadcart, t15_laundry=build_laundry, t15_pans=build_pans,
         t15_roofboard=build_roofboard, t15_haybales=build_haybales, t15_signboard=build_signboard)
if __name__ == '__main__':
    for n in (sys.argv[1:] or list(B)): B[n]()
    print('STATS', STATS)
