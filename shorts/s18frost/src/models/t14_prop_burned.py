# #14 PROPS: THE BURNED HALF (line 3 "That half is still black. Burned houses.", REDO_PLAN V4). Fifty years after the lava:
# charred, collapsed houses (log / board walls burnt to stumps, roofs fallen in, chimneys left standing, soot up the stone,
# a few embers still glowing deep in the cracks for the night look), broken charred fences, rubble, dead trees, the 1976 plaque.
# Every model: origin = the ground centre, FRONT faces -Y (+Z in three.js; the town turns them to face the street).
#   t14_prop_burned_house_a  a log cabin 7.2 wide x 6 deep: the back + left walls standing to the eaves, the right wall burnt down
#                            in steps, the front a door frame and one window hole; the ridge beam fallen corner to corner, rafter
#                            stumps on the left wall, a charred shingle patch still hanging, a sooty stone chimney (right)
#   t14_prop_burned_house_b  a two-storey board house 6.4 x 5.6: four charred corner posts to 5.2, the ground floor walls in
#                            broken boards, the upper floor's joists collapsed into a slope, one blackened gable left standing
#                            (left), a stair stringer, window frames
#   t14_prop_burned_house_c  a small cottage 5.6 x 4.8 burnt down to ~1.2 m: stone footing, wall stubs, the whole roof caved in
#                            and lying broken on the rubble, a brick chimney stack standing, a burnt stove
#   t14_prop_burned_fence    a 4.0 m charred picket fence section along X: two posts (one leaning), a rail snapped, pickets burnt
#                            to random heights, two fallen in the ash
#   t14_prop_rubble          a 2.6 m heap of ash, charred beams, bricks and a bent pipe
#   t14_prop_dead_tree       a burnt tree 4.6 tall: twisted black trunk with an ash-grey split, broken limbs, a few bare twigs
#   t14_prop_plaque          a stone plinth with a cracked bronze plaque: "1976 / NEVER CLIMB THE MOUNTAIN" (faces -Y)
# Run: python3 src/models/t14_prop_burned.py [name ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_prop_kit import *

def mats():
    return {
        'char': tmat('CharWood', 'char_a', lambda: tex_char(512, 3, ember=0.0), rough=0.95),
        'charE': tmat('CharEmber', 'char_e2', lambda: tex_char(512, 7, ember=0.0, ash=0.55), rough=0.95),   # (50 years on: no live embers, the ashiest timbers)
        'char2': tmat('CharWood2', 'char_b', lambda: tex_char(512, 11, ember=0.0, ash=0.4), rough=0.95),
        'stone': tmat('SootStone', 'soot_stone', lambda: stone_tex(), rough=0.92),
        'brick': tmat('SootBrick', 'soot_brick', lambda: brick_tex(), rough=0.9),
        'ash': tmat('Ash', 'ash', lambda: tex_ash(512, 6), rough=1.0),
        'shingle': tmat('CharShingle', 'char_sh', lambda: shingle_tex(), rough=0.95),
        'iron': tmat('BurntIron', 'burnt_iron', lambda: tex_metal_rust(256, 9, (0.16, 0.15, 0.15)), rough=0.7, metal=0.5),
    }

def stone_tex(size=512):
    R = rng(21); img = Image.new('RGB', (size, size), (34, 32, 31)); d = ImageDraw.Draw(img); y = 0
    while y < size:
        h = int(R.integers(40, 70)); x = -int(R.integers(0, 60))
        while x < size:
            w = int(R.integers(60, 120)); g = int(70 + 50 * R.random())
            d.rounded_rectangle([x + 4, y + 4, x + w - 4, y + h - 4], radius=10, fill=(g, g - 3, g - 6)); x += w
        y += h
    a = np.asarray(img).astype(np.float32) / 255
    soot = tex_soot(size, 22, (1, 1, 1)); return np.clip(a * (0.18 + 0.5 * soot), 0, 1)

def brick_tex(size=256):
    img = Image.new('RGB', (size, size), (40, 34, 32)); d = ImageDraw.Draw(img); R = rng(23)
    for r in range(16):
        off = (r % 2) * 16
        for c in range(-1, 9):
            g = R.random(); d.rectangle([c * 32 + off + 2, r * 16 + 2, c * 32 + off + 30, r * 16 + 14], fill=(int(96 + 40 * g), int(44 + 16 * g), int(34 + 12 * g)))
    a = np.asarray(img).astype(np.float32) / 255; soot = tex_soot(size, 24, (1, 1, 1)); return np.clip(a * (0.16 + 0.48 * soot), 0, 1)

def shingle_tex(size=256):
    img = Image.new('RGB', (size, size), (14, 12, 11)); d = ImageDraw.Draw(img); R = rng(25)
    for r in range(8):
        off = (r % 2) * 16
        for c in range(-1, 9):
            g = int(24 + 24 * R.random()); d.rectangle([c * 32 + off + 1, r * 32 + 1, c * 32 + off + 30, r * 32 + 30], fill=(g, g - 2, g - 4))
            d.line([c * 32 + off + 1, r * 32 + 30, c * 32 + off + 30, r * 32 + 30], fill=(4, 4, 4), width=3)
    return np.asarray(img).astype(np.float32) / 255

R = rng(14)
def J(a=0.05): return (R.random() - 0.5) * 2 * a

def logs_wall(tag, x0, x1, y, z0, n, M, ME, hgt=None, d=0.3, lh=0.32, along='x', burn=None):
    """A wall of horizontal logs (bevelled beams) from x0 to x1 at y (along X) or along Y (x0..x1 = y range, y = x position).
    burn(k, t) -> fraction of the log length that survives from the x0 end (and the x1 end) per course: [(a, b)] spans."""
    out = []
    for k in range(n):
        z = z0 + lh * (k + 0.5)
        spans = burn(k) if burn else [(0.0, 1.0)]
        for (a, b) in spans:
            if b - a < 0.04: continue
            ta, tb = x0 + (x1 - x0) * a, x0 + (x1 - x0) * b
            m = ME if R.random() < 0.07 else M
            if along == 'x': o = beam(f'{tag}{k}_{a:.2f}', (ta, y + J(0.03), z), (tb, y + J(0.03), z + J(0.03)), d, lh * 0.94, m, bevel=0.06)
            else: o = beam(f'{tag}{k}_{a:.2f}', (y + J(0.03), ta, z), (y + J(0.03), tb, z + J(0.03)), d, lh * 0.94, m, bevel=0.06)
            out.append(o)
            # a burnt ragged end (a short narrower stub) where the log broke off
            for (tt, s) in ((a, -1), (b, 1)):
                if 0.01 < tt < 0.99:
                    p = x0 + (x1 - x0) * tt
                    c = (p + s * 0.08, y, z) if along == 'x' else (y, p + s * 0.08, z)
                    st = box(f'{tag}{k}_{tt:.2f}e', (0.2, d * 0.7, lh * 0.6) if along == 'x' else (d * 0.7, 0.2, lh * 0.6), c, ME, bevel=0.04, segs=1)
                    st.rotation_euler = (J(0.3), J(0.3), J(0.3))
    return out

def stepped(nk, top_keep, seed):
    """A burn profile: course k keeps (0, f) of its length; f falls off toward the top in steps (ragged)."""
    rr = rng(seed)
    def f(k):
        if k < top_keep: return [(0.0, 1.0)]
        q = max(0.0, 1.0 - (k - top_keep + 1) * (0.22 + 0.1 * rr.random()))
        return [(0.0, q)] if rr.random() < 0.7 else [(0.0, q * 0.5), (q * 0.6 + 0.1, min(1, q * 0.6 + 0.35))]
    return f

def chimney(tag, x, y, h, M, w=0.9):
    box(f'{tag}base', (w + 0.2, w + 0.2, 0.6), (x, y, 0.3), M, bevel=0.05, segs=1)
    box(f'{tag}stack', (w, w * 0.85, h), (x, y, h / 2), M, bevel=0.04, segs=1)
    box(f'{tag}cap', (w + 0.16, w + 0.04, 0.16), (x, y, h + 0.08), M, bevel=0.03, segs=1)
    for k in range(3): box(f'{tag}brk{k}', (0.3, 0.2, 0.14), (x + J(0.3), y - w * 0.43 - 0.1, 0.4 + k * 0.17), M, bevel=0.03, segs=1)   # fallen stones at its foot

def rubble_heap(tag, cx, cy, rx, ry, h, MM, n=14):
    """An ash mound with charred beams and stones sticking out."""
    surf(f'{tag}mound', 8, 32, lambda u, v: (cx + math.cos(2 * math.pi * v) * rx * u * (1 + 0.15 * math.sin(6 * math.pi * v)), cy + math.sin(2 * math.pi * v) * ry * u,
         h * (1 - u ** 2) ** 1.2 + 0.02 + 0.04 * math.sin(9 * v * math.pi + u * 3) * (1 - u)), MM['ash'])
    for k in range(n):
        a = R.random() * 6.28; r = R.random() * 0.8; p = Vector((cx + math.cos(a) * rx * r, cy + math.sin(a) * ry * r, h * (1 - r * r) * 0.8))
        dv = Vector((math.cos(a + 1.6 + J(0.8)), math.sin(a + 1.6 + J(0.8)), 0.4 * J(1))).normalized() * (0.6 + 1.2 * R.random())
        beam(f'{tag}b{k}', p - dv * 0.5, p + dv * 0.5, 0.14 + 0.08 * R.random(), 0.12 + 0.06 * R.random(), MM['char' if k % 3 else 'charE'], bevel=0.03)
    for k in range(n // 2):
        a = R.random() * 6.28; r = 0.3 + R.random() * 0.8
        o = box(f'{tag}s{k}', (0.26, 0.2, 0.14), (cx + math.cos(a) * rx * r, cy + math.sin(a) * ry * r, 0.08 + h * (1 - r * r) * 0.5), MM['brick' if k % 2 else 'stone'], bevel=0.03, segs=1)
        o.rotation_euler = (J(0.5), J(0.5), R.random() * 3)

def foundation(tag, w, d, M, h=0.3):
    for (sx, sy, L, alongx) in ((0, -d / 2, w, 1), (0, d / 2, w, 1), (-w / 2, 0, d, 0), (w / 2, 0, d, 0)):
        box(f'{tag}{sx}{sy}', (L + 0.3, 0.42, h) if alongx else (0.42, L + 0.3, h), (sx, sy, h / 2), M, bevel=0.04, segs=1)

def ground_patch(tag, w, d, M):
    """The house's ash floor (inside the footprint) + a soot fringe."""
    surf(tag, 4, 40, lambda u, v: (math.cos(2 * math.pi * v) * (w * 0.62) * u * (1 + 0.08 * math.sin(7 * math.pi * v)), math.sin(2 * math.pi * v) * (d * 0.62) * u, 0.015 + 0.02 * (1 - u)), M)

def finish_uv(name):
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.parent is None]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for o in obs:
        if o.name.endswith('mound') or 'patch' in o.name or o.name.startswith('trunk') or o.name.startswith('limb'): continue
        uvbox(o, 0.45)
    join_all(name); done(name)

# ---------------------------------------------------------------- house A: the collapsed log cabin
def build_a():
    fresh(); MM = mats(); W, D, n, lh = 7.2, 6.0, 9, 0.32; z0 = 0.3
    foundation('fd', W, D, MM['stone']); ground_patch('patch', W, D, MM['ash'])
    logs_wall('back', -W / 2 - 0.25, W / 2 + 0.25, D / 2, z0, n, MM['char'], MM['charE'])
    logs_wall('left', -D / 2 - 0.25, D / 2 + 0.25, -W / 2, z0, n, MM['char2'], MM['charE'], along='y')
    logs_wall('right', -D / 2 - 0.25, D / 2 + 0.25, W / 2, z0, n, MM['char'], MM['charE'], along='y', burn=stepped(n, 2, 5))
    # the front: logs either side of the door (x -0.6 .. 0.6) and the window hole (x 1.4 .. 2.7, z 1.0 .. 2.1), ragged top
    def front(k):
        z = z0 + lh * (k + 0.5); sp = []
        L = W + 0.5; a0 = 0.0; door = ((-0.65 + L / 2) / L, (0.65 + L / 2) / L); win = ((1.35 + L / 2) / L, (2.75 + L / 2) / L)
        top = 1.0 - max(0, k - 5) * 0.2
        cuts = [door] + ([win] if 1.0 < z < 2.15 else [])
        x = 0.0
        for (a, b) in sorted(cuts):
            sp.append((x, min(a, top))); x = b
        sp.append((x, top if k < 7 else min(top, x + 0.15)))
        return [(a, b) for (a, b) in sp if b > a]
    logs_wall('front', -W / 2 - 0.25, W / 2 + 0.25, -D / 2, z0, n, MM['char'], MM['charE'], burn=front)
    # door frame posts + a charred lintel hanging by one end; the door itself fallen inward
    for sx in (-1, 1): box(f'dpost{sx}', (0.16, 0.34, 2.45), (sx * 0.72, -D / 2, z0 + 1.22), MM['char2'], bevel=0.03, segs=1)
    beam('lintel', (-0.85, -D / 2 - 0.05, z0 + 2.5), (0.7, -D / 2 + 0.1, z0 + 1.9), 0.2, 0.18, MM['char'])
    o = box('door', (1.2, 0.08, 2.2), (0.1, -D / 2 + 1.2, 0.35), MM['char2'], bevel=0.02, segs=1); o.rotation_euler = (math.radians(84), 0, 0.2)
    # window frame (charred, one side broken)
    beam('wsill', (1.3, -D / 2 - 0.2, z0 + 0.98), (2.8, -D / 2 - 0.2, z0 + 0.98), 0.12, 0.1, MM['char2'])
    box('wjamb', (0.1, 0.12, 1.15), (1.32, -D / 2 - 0.2, z0 + 1.55), MM['char2'], bevel=0.02, segs=1)
    # the roof: the ridge beam fallen from the back gable top to the front floor; rafter stumps along the left wall top; a
    # charred shingle patch still hanging off the left wall at a steep angle
    gz = z0 + lh * n
    for k in range(4): logs_wall(f'gable{k}', -W / 2 + 0.6 + k * 0.6, W / 2 - 0.6 - k * 0.6 - (1.6 if k > 1 else 0), D / 2, gz + k * lh, 1, MM['char'], MM['charE'])
    beam('ridge', (-0.4, D / 2 - 0.2, gz + 1.35), (0.9, -D / 2 + 1.4, 0.45), 0.26, 0.26, MM['char'])
    for k in range(6):
        y = -D / 2 + 0.6 + k * 1.0; L = 0.6 + 1.6 * R.random()
        beam(f'raft{k}', (-W / 2, y, gz), (-W / 2 + L * 0.85, y + J(0.1), gz + L * 0.55), 0.14, 0.16, MM['char2'])
    for k in range(4):   # fallen rafters inside, criss-crossed on the rubble
        a = Vector((-2.4 + R.random() * 4, -1.8 + R.random() * 3.4, 0.4 + R.random() * 0.5)); dv = Vector((math.cos(k * 1.3), math.sin(k * 1.3), 0.3 * J(1))).normalized() * 2.2
        beam(f'fall{k}', a - dv / 2, a + dv / 2, 0.14, 0.16, MM['char' if k % 2 else 'charE'])
    pt = surf('roofpatch', 6, 8, lambda u, v: (-W / 2 + 0.2 + 1.7 * u, -1.6 + 2.6 * v + 0.15 * math.sin(u * 5), gz + 1.05 * u - 0.35 * u * u + 0.06 * math.sin(v * 9)), MM['shingle'], close_v=False)
    bpy.ops.object.select_all(action='DESELECT'); pt.select_set(True); bpy.context.view_layer.objects.active = pt
    md = pt.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.08; bpy.ops.object.modifier_apply(modifier='sol')
    chimney('ch', W / 2 + 0.2, 1.0, 5.4, MM['stone'], w=1.0)
    rubble_heap('rub', 0.2, 0.4, 2.4, 2.0, 0.75, MM, n=12)
    # a burnt bed frame + a stove inside
    box('stove', (0.7, 0.6, 0.8), (2.2, 1.9, 0.4), MM['iron'], bevel=0.04, segs=2); rod('pipe', (2.2, 1.9, 0.8), (2.5, 2.3, 2.2), 0.07, MM['iron'], 10)
    finish_uv('t14_prop_burned_house_a')

# ---------------------------------------------------------------- house B: the two-storey shell
def build_b():
    fresh(); MM = mats(); W, D, Hh = 6.4, 5.6, 5.2
    foundation('fd', W, D, MM['stone'], 0.35); ground_patch('patch', W, D, MM['ash'])
    posts = [(-W / 2, -D / 2, Hh), (W / 2, -D / 2, Hh * 0.62), (-W / 2, D / 2, Hh + 0.3), (W / 2, D / 2, Hh * 0.88)]
    for k, (x, y, h) in enumerate(posts):
        beam(f'post{k}', (x, y, 0.3), (x + J(0.08), y + J(0.08), h), 0.3, 0.3, MM['char'])
        box(f'postend{k}', (0.24, 0.24, 0.3), (x, y, h + 0.1), MM['charE'], bevel=0.05, segs=1).rotation_euler = (J(0.4), J(0.4), 0)
    # ground-floor board walls: vertical boards, burnt to ragged heights, gaps
    def boards(tag, a, b, y, alongx, hmax, M, skip=()):
        L = abs(b - a); n = int(L / 0.24)
        for k in range(n):
            t = (k + 0.5) / n; p = a + (b - a) * t
            if any(s0 <= t <= s1 for (s0, s1) in skip): continue
            h = hmax * (0.35 + 0.65 * R.random() ** 0.6) if R.random() < 0.8 else hmax * 0.15
            c = (p, y, 0.3 + h / 2) if alongx else (y, p, 0.3 + h / 2)
            o = box(f'{tag}{k}', (0.22, 0.06, h) if alongx else (0.06, 0.22, h), c, MM['charE'] if R.random() < 0.05 else M, bevel=0.012, segs=1)
            o.rotation_euler = (J(0.04), J(0.04), 0)
            box(f'{tag}{k}t', (0.16, 0.05, 0.14) if alongx else (0.05, 0.16, 0.14), (c[0], c[1], 0.3 + h + 0.03), MM['charE'], bevel=0.02, segs=1).rotation_euler = (J(0.6), J(0.6), 0)
    boards('fw', -W / 2, W / 2, -D / 2, True, 2.6, MM['char2'], skip=((0.42, 0.6), (0.72, 0.9)))
    boards('bw', -W / 2, W / 2, D / 2, True, 2.9, MM['char'])
    boards('lw', -D / 2, D / 2, -W / 2, False, 3.0, MM['char2'])
    boards('rw', -D / 2, D / 2, W / 2, False, 1.4, MM['char'])
    # the upper floor: joists collapsed into a slope (one end on the left wall plate, the other on the ground at the right)
    beam('plateL', (-W / 2, -D / 2, 2.9), (-W / 2, D / 2, 2.9), 0.26, 0.26, MM['char'])
    beam('plateB', (-W / 2, D / 2, 3.0), (W / 2 - 0.6, D / 2, 2.4), 0.26, 0.26, MM['char2'])
    for k in range(8):
        y = -D / 2 + 0.4 + k * 0.68; e = 0.4 + 0.5 * R.random()
        beam(f'joist{k}', (-W / 2 + 0.1, y, 2.85), (W / 2 - e, y + J(0.2), 0.45 + 0.3 * R.random()), 0.12, 0.22, MM['char' if k % 3 else 'charE'])
    for k in range(10):   # floor boards still on some joists
        y = -D / 2 + 0.6 + R.random() * (D - 1.2); t0 = R.random() * 0.5; t1 = t0 + 0.2 + R.random() * 0.3
        a = Vector((-W / 2 + 0.1, y, 2.95)); b = Vector((W / 2 - 0.6, y, 0.75)); pa, pb = a.lerp(b, t0), a.lerp(b, t1)
        beam(f'fb{k}', pa + Vector((0, 0, 0.14)), pb + Vector((0, 0, 0.14)), 0.24, 0.05, MM['char2'])
    # the standing gable (left end): a blackened triangle of boards + its two charred rafters
    for k in range(9):
        y = -D / 2 + 0.3 + k * 0.62; h = 1.6 * (1 - abs(y) / (D / 2)) + 0.1
        box(f'gb{k}', (0.06, 0.58, h), (-W / 2 + 0.05, y, Hh - 0.2 + h / 2), MM['char2'], bevel=0.01, segs=1)
    beam('graftA', (-W / 2, -D / 2, Hh - 0.2), (-W / 2, 0, Hh + 1.5), 0.16, 0.18, MM['char'])
    beam('graftB', (-W / 2, D / 2, Hh - 0.1), (-W / 2, 0.2, Hh + 1.3), 0.16, 0.18, MM['char'])
    # the stair stringer outside on the right, leaning, two treads
    beam('stair', (W / 2 + 0.5, -1.6, 0.0), (W / 2 + 0.1, 1.2, 2.7), 0.12, 0.3, MM['char2'])
    for k in range(3): box(f'tread{k}', (0.8, 0.26, 0.06), (W / 2 + 0.1, -1.1 + k * 0.8, 0.5 + k * 0.75), MM['char'], bevel=0.01, segs=1).rotation_euler = (0, J(0.3), 0)
    # window frames in the front gaps
    for x0 in (-0.6, 1.0):
        beam(f'wf{x0}', (x0, -D / 2 - 0.05, 1.3), (x0 + 1.1, -D / 2 - 0.05, 1.3), 0.12, 0.1, MM['char2']); beam(f'wh{x0}', (x0, -D / 2 - 0.05, 2.4), (x0 + 1.1, -D / 2 - 0.05, 2.36), 0.12, 0.1, MM['char2'])
    rubble_heap('rub', 0.8, 0.2, 2.2, 2.0, 0.6, MM, n=10)
    finish_uv('t14_prop_burned_house_b')

# ---------------------------------------------------------------- house C: burnt down to the ground
def build_c():
    fresh(); MM = mats(); W, D = 5.6, 4.8
    foundation('fd', W, D, MM['stone'], 0.45); ground_patch('patch', W, D, MM['ash'])
    logs_wall('back', -W / 2, W / 2, D / 2, 0.45, 4, MM['char'], MM['charE'], burn=stepped(4, 1, 9))
    logs_wall('left', -D / 2, D / 2, -W / 2, 0.45, 3, MM['char2'], MM['charE'], along='y', burn=stepped(3, 1, 10))
    logs_wall('front', -W / 2, W / 2, -D / 2, 0.45, 2, MM['char'], MM['charE'], burn=lambda k: [(0, 0.35), (0.55, 0.9)] if k else [(0, 0.38), (0.55, 1)])
    # the roof caved in: two broken panels lying on the rubble at angles (rafters + charred shingles)
    for k, (cx, rz, tilt) in enumerate(((-0.9, 0.15, 0.32), (1.2, -0.2, -0.26))):
        def P(u, v, cx=cx, tilt=tilt): return (cx + (u - 0.5) * 2.6, (v - 0.5) * 4.2, 0.7 + (u - 0.5) * 2.6 * math.tan(tilt) + 0.08 * math.sin(v * 7 + k) + 0.25)
        pn = surf(f'roof{k}', 6, 8, P, MM['shingle'], close_v=False); pn.rotation_euler.z = rz
        bpy.ops.object.select_all(action='DESELECT'); pn.select_set(True); bpy.context.view_layer.objects.active = pn
        md = pn.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.1; bpy.ops.object.modifier_apply(modifier='sol')
        for j in range(4):
            y = -1.8 + j * 1.2; a = Vector(P(0.0, (y + 2.1) / 4.2)); b = Vector(P(1.0, (y + 2.1) / 4.2))
            beam(f'rr{k}{j}', a - Vector((0, 0, 0.08)), b - Vector((0, 0, 0.08)), 0.14, 0.14, MM['char2'])
    chimney('ch', -W / 2 + 0.9, D / 2 - 0.1, 4.2, MM['brick'], w=0.85)
    rubble_heap('rub', 0.6, -0.2, 2.0, 1.6, 0.5, MM, n=10)
    box('stove', (0.8, 0.6, 0.85), (-1.2, 1.4, 0.55), MM['iron'], bevel=0.05, segs=2); rod('pipe', (-1.2, 1.4, 0.95), (-1.5, 1.9, 1.6), 0.07, MM['iron'], 10)
    finish_uv('t14_prop_burned_house_c')

def build_fence():
    fresh(); MM = mats(); L = 4.0
    beam('p0', (-L / 2, 0, 0), (-L / 2, 0, 1.25), 0.14, 0.14, MM['char']); beam('p1', (L / 2, 0, 0), (L / 2 + 0.35, 0.1, 1.15), 0.14, 0.14, MM['char'])
    beam('rail0', (-L / 2, 0.08, 0.35), (L / 2 + 0.06, 0.08, 0.33), 0.1, 0.06, MM['char2'])
    beam('rail1a', (-L / 2, 0.08, 0.95), (-0.2, 0.08, 0.92), 0.1, 0.06, MM['char2']); beam('rail1b', (0.3, 0.08, 0.88), (L / 2 + 0.3, 0.12, 1.0), 0.1, 0.06, MM['char2'])
    beam('rail1c', (-0.2, 0.08, 0.92), (0.15, -0.05, 0.25), 0.1, 0.06, MM['charE'])   # the snapped end hanging down
    for k in range(11):
        x = -L / 2 + 0.25 + k * 0.34
        if k in (4, 8):   # fallen
            beam(f'pk{k}', (x, -0.1, 0.03), (x + 0.4, -0.95, 0.05), 0.11, 0.035, MM['char']); continue
        h = 0.5 + 0.75 * R.random() ** 0.7
        o = box(f'pk{k}', (0.11, 0.035, h), (x, 0.0, h / 2), MM['char' if k % 2 else 'char2'], bevel=0.008, segs=1); o.rotation_euler = (J(0.05), J(0.08), 0)
        if h > 0.95: box(f'pkt{k}', (0.11, 0.035, 0.1), (x, 0.0, h + 0.03), MM['char'], bevel=0.008, segs=1).rotation_euler = (0, math.pi / 4, 0)
        else: box(f'pke{k}', (0.08, 0.03, 0.07), (x + 0.01, 0.0, h + 0.02), MM['charE'], bevel=0.01, segs=1).rotation_euler = (J(0.5), J(0.5), 0)
    finish_uv('t14_prop_burned_fence')

def build_rubble():
    fresh(); MM = mats(); rubble_heap('rub', 0, 0, 1.3, 1.0, 0.55, MM, n=14)
    rod('bentpipe', (0.6, -0.4, 0.3), (1.2, -0.9, 0.05), 0.05, MM['iron'], 10); rod('bentpipe2', (0.6, -0.4, 0.3), (0.3, -0.1, 0.8), 0.05, MM['iron'], 10)
    finish_uv('t14_prop_rubble')

def build_tree():
    fresh(); MM = mats()
    TR = tmat('BurntBark', 'burnt_bark', lambda: bark_tex(), rough=0.95)
    pts = [(0, 0, -0.2), (0.05, 0.02, 1.0), (-0.12, 0.08, 2.0), (0.06, -0.05, 3.0), (0.25, 0.0, 3.9), (0.3, 0.05, 4.6)]
    tube('trunk', pts, 0.34, TR, verts=12, rfn=lambda u: 0.36 * (1 - 0.75 * u) + 0.12 * math.exp(-u * 12))
    rr = rng(3)
    for k in range(7):
        t = 0.35 + k * 0.09; base = Vector(pts[min(5, int(t * 5))]).lerp(Vector(pts[min(5, int(t * 5) + 1)]), (t * 5) % 1)
        a = k * 2.4 + rr.random(); L = 1.7 - k * 0.15
        end = base + Vector((math.cos(a) * L, math.sin(a) * L, 0.5 + 0.6 * rr.random()))
        mid = base.lerp(end, 0.5) + Vector((0, 0, 0.25))
        tube(f'limb{k}', [base, mid, end], 0.1, TR, verts=8, rfn=lambda u: 0.12 * (1 - 0.8 * u))
        if k < 5:
            tw = end + Vector((math.cos(a + 0.9) * 0.55, math.sin(a + 0.9) * 0.55, 0.45))
            tube(f'limbt{k}', [end, end.lerp(tw, 0.5) + Vector((0, 0, 0.1)), tw], 0.035, TR, verts=6, rfn=lambda u: 0.035 * (1 - 0.7 * u))
    for k in range(5): o = box(f'root{k}', (0.9, 0.22, 0.18), (math.cos(k * 1.26) * 0.45, math.sin(k * 1.26) * 0.45, 0.05), TR, bevel=0.06, segs=1); o.rotation_euler = (0, 0.25, k * 1.26)
    finish_uv('t14_prop_dead_tree')

def bark_tex(size=256):
    a = tex_char(size, 31, ember=0.0, ash=0.15); yy, xx = np.mgrid[0:size, 0:size]
    split = np.exp(-((xx - size * 0.6 - 6 * np.sin(yy / 13)) / 5.0) ** 2)[..., None]   # an ash-grey crack down the trunk
    return np.clip(a * (1 - split) + np.array([0.36, 0.34, 0.32]) * split, 0, 1)

def build_plaque():
    fresh(); MM = mats()
    BR = tmat('PlaqueBronze', 'plaque', lambda: plaque_tex(), rough=0.5, metal=0.6)
    box('plinth', (1.2, 0.6, 0.9), (0, 0, 0.45), MM['stone'], bevel=0.06, segs=2)
    box('cap', (1.35, 0.7, 0.12), (0, 0, 0.96), MM['stone'], bevel=0.04, segs=2)
    o = box('plate', (0.9, 0.04, 0.5), (0, -0.33, 0.52), BR, bevel=0.01, segs=1)
    # front-face UVs: the plate's -Y face shows the whole texture
    bm = bmesh.new(); bm.from_mesh(o.data); lay = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops: l[lay].uv = ((l.vert.co.x + 0.45) / 0.9, (l.vert.co.z + 0.25) / 0.5)
    bm.to_mesh(o.data); bm.free()
    for k in range(4): box(f'chip{k}', (0.12, 0.1, 0.08), (-0.5 + k * 0.33, -0.36, 0.05), MM['stone'], bevel=0.02, segs=1)
    bpy.ops.object.select_all(action='DESELECT')
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH' and ob.name != 'plate': uvbox(ob, 0.6)
    join_all('t14_prop_plaque'); done('t14_prop_plaque')

def plaque_tex(W=512, H=288):
    img = Image.new('RGB', (W, H), (92, 66, 34)); d = ImageDraw.Draw(img)
    d.rectangle([10, 10, W - 11, H - 11], outline=(170, 132, 74), width=8)
    F1 = ImageFont.truetype(FONT, 92); F2 = ImageFont.truetype(FONT, 34)
    for txt, f, y in (('1976', F1, 40), ('NEVER CLIMB', F2, 160), ('THE MOUNTAIN', F2, 206)):
        w = d.textlength(txt, font=f); d.text(((W - w) / 2 + 2, y + 2), txt, font=f, fill=(40, 28, 14)); d.text(((W - w) / 2, y), txt, font=f, fill=(206, 168, 100))
    # the crack + soot
    d.line([(W * 0.62, 0), (W * 0.58, H * 0.3), (W * 0.66, H * 0.55), (W * 0.6, H)], fill=(20, 14, 8), width=5)
    a = np.asarray(img).astype(np.float32) / 255; return np.clip(a * (0.55 + 0.6 * tex_soot(W, 51, (1, 1, 1))[:H, :W]), 0, 1)

ALL = {'t14_prop_burned_house_a': build_a, 't14_prop_burned_house_b': build_b, 't14_prop_burned_house_c': build_c, 't14_prop_burned_fence': build_fence,
       't14_prop_rubble': build_rubble, 't14_prop_dead_tree': build_tree, 't14_prop_plaque': build_plaque}
if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if not a.startswith('-')] or list(ALL)
    for n in want: ALL[n]()
