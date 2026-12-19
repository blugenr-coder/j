# Props + vehicles for video #4 "In this town, there is a golden ticket" (same chunky Roblox-Studio kit as lake / hollow).
# Exports into assets/ (gt_*.glb). Full notes, sizes, pivots and how to drive them: docs/gt_assets_props.md
#   gt_gold_car          long shiny gold limo. Pivots DoorFL/DoorFR/DoorRL/DoorRR (rot Z), WheelFL/FR/RL/RR (rot X);
#                        empties SeatSpot (Mia on the rear bench), HangSpot (Daniel under the floor), GrabBar underneath.
#   gt_trash_truck       rear-hopper garbage truck. Pivot 'Bed' (rot X < 0 tips the body, hinge at the rear axle),
#                        'Tailgate' (child of Bed, rot X > 0 swings it open), 'Garbage' (child of Bed, the fill), wheels;
#                        empties RideSpot0/1 (kids inside the hopper), StepSpot (rear step), DumpSpot (where things land).
#   gt_golden_ticket     gold card, 'TicketFace' (canvas-text) front / 'TicketBack'. Origin = grip (bottom centre).
#   gt_stethoscope_hand  gold chest piece + dangling tube, origin = contact face, 'Grip' empty.
#   gt_steth_neck        alt. gold stethoscope worn round the neck (origin = neck base). The cast kit's gt_stethoscope is the default.
#   gt_juice_box         juice box with a bent straw, origin bottom centre, 'Grip'.
#   gt_fire_ext          red fire extinguisher, origin = the carry handle (hand grip), body hangs below.
#   gt_bed_sign          paper sign taped to the bed, 'SignText' (canvas-text) "NEW HEART: TOMORROW / FROM: MIA".
#   gt_letter            Mia's letter, 'LetterText' (canvas-text) "DON'T TAKE THE TICKET".
#   gt_peel              one peel lying flat;  gt_peel_hat  the same peel draped (sits on a head).
#   gt_garbage_bag       one tied black bag;   gt_garbage_pile  a heap of bags, peels, cans and boxes (the landing).
#   gt_blanket_hood      long quilted wrap with a 'Hood' (origin = neck base). The cast kit's gt_blanket is the default.
#   gt_mia_bag           Mia's little backpack with straps (origin = neck base, attach to Torso).
#   gt_alarm_light       red rotating alarm beacon; pivot 'Spin' (rot Z) carries the reflector and two 'AlarmBeam' cones.
# Conventions (kit.py): Blender Z-up, FRONT faces -Y (= +Z in three.js), origin = ground centre unless stated.
# Axis map Blender -> three.js:  X -> X,  Z -> Y (up),  -Y -> Z.  Blender rot Z = three rotation.y (same sign), rot X = rotation.x.
# Run: python3 src/models/gt_props.py [car truck ticket steth juice ext sign letter peel garbage blanket bag alarm]  (no args = all)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_street import *
import kit as _kit
from closest_props import piv, own, keep_parent, grp, circle, pil_tex, painted_text, text_width, fit_font, lin

R5 = np.random.default_rng(4242)
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONTS = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
PI = math.pi

# ====================================================================== helpers
def rcyl(name, r, depth, loc, m, axis='Y', verts=32, bevel=0.0):
    rot = {'X': (0, PI / 2, 0), 'Y': (PI / 2, 0, 0), 'Z': (0, 0, 0)}[axis]
    return cyl(name, r, depth, loc, m, verts=verts, rot=rot, bevel=bevel)

def alpha(m, a):
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = a
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    try: m.blend_method = 'BLEND'
    except Exception: pass
    return m

def emit(m, rgb, k=1.0):
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = k
    return m

def tube(name, pts, r, m, res=10, bev=3, smooth=True):
    """Bezier tube through pts (auto handles), radius r, converted to a mesh."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.resolution_u = res
    cu.bevel_depth = r; cu.bevel_resolution = bev; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    if smooth: bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o

def sheet(name, w, h, m, nx=12, ny=12, bend=None, loc=(0, 0, 0), back=None, back_off=0.006):
    """Grid in XZ (centred, facing -Y), UV 0..1 (u left->right, v bottom->top). bend(u, v) -> y offset.
    back = material of a second, reversed sheet just behind (so the text is not mirrored on the back)."""
    out = []
    for side, mm in ((0, m), (1, back)):
        if mm is None: continue
        me = bpy.data.meshes.new(name + ('_b' if side else '')); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
        V = [[bm.verts.new(((i / nx - 0.5) * w, (bend(i / nx, j / ny) if bend else 0) + side * back_off, (j / ny - 0.5) * h))
              for j in range(ny + 1)] for i in range(nx + 1)]
        for i in range(nx):
            for j in range(ny):
                q = (V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1])
                f = bm.faces.new(q if side == 0 else q[::-1])
                for l in f.loops:
                    ii = next(a for a in range(nx + 1) if l.vert in V[a]); jj = V[ii].index(l.vert)
                    l[lay].uv = (ii / nx, jj / ny)
        bm.normal_update(); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(me.name, me); bpy.context.collection.objects.link(o); o.data.materials.append(mm)
        for p in o.data.polygons: p.use_smooth = True
        o.location = loc; out.append(o)
    return out

def ring_mesh(name, rings, m, closed=True, uv_u=None):
    """Skin a list of rings (each a list of 3D points, same count). closed = ring loops around."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    R = [[bm.verts.new(p) for p in ring] for ring in rings]; n = len(rings[0]); nr = len(rings)
    for a in range(nr - 1):
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            f = bm.faces.new((R[a][i], R[a][j], R[a + 1][j], R[a + 1][i]))
            for l in f.loops:
                ri = a if l.vert in R[a] else a + 1; k = R[ri].index(l.vert)
                l[lay].uv = (k / n, 1 - ri / (nr - 1))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def solidify(o, t, offset=-1):
    md = o.modifiers.new('so', 'SOLIDIFY'); md.thickness = t; md.offset = offset; md.use_even_offset = True
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier='so'); return o

def lumpy(o, amt, seed, freq=3.0):
    r = np.random.default_rng(seed); ph = r.uniform(0, 10, 9)
    for v in o.data.vertices:
        c = v.co; n = c.normalized() if c.length > 1e-6 else Vector((0, 0, 1))
        d = (math.sin(c.x * freq + ph[0]) * math.sin(c.y * freq * 1.3 + ph[1]) + 0.6 * math.sin(c.z * freq * 1.7 + ph[2]) * math.cos(c.x * freq * 2.1 + ph[3]))
        v.co = c + n * d * amt
    return o

def shrink_wrap_ground(o, z0=0.0):
    zs = [v.co.z for v in o.data.vertices]; m = min(zs)
    for v in o.data.vertices: v.co.z += z0 - m
    return o

def place(o, loc=(0, 0, 0), rot=(0, 0, 0), sc=1.0):
    o.location = loc; o.rotation_euler = rot; o.scale = (sc, sc, sc); return o

def gold_img(W, H, seed=3):
    """Brushed gold foil: diagonal light band + fine streaks (uint8 RGB array)."""
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:H, 0:W] / max(W, H)
    band = 0.5 + 0.5 * np.cos((xx * 1.3 - yy * 0.9) * 2 * PI * 0.8)
    streak = np.repeat(r.normal(0, 1, (H, 1)), W, 1); streak = (streak - streak.min()) / (np.ptp(streak) + 1e-6)
    t = 0.72 + 0.28 * band + 0.06 * (streak - 0.5)
    base = np.array([252, 200, 74]) / 255
    a = np.clip(base[None, None] * t[..., None] * 1.05, 0, 1)
    a[..., 0] = np.clip(a[..., 0] + 0.05 * band, 0, 1)
    return (a * 255).astype(np.uint8)

def ctext(d, cx, y, text, font, fill):
    bb = d.textbbox((0, 0), text, font=font); d.text((cx - (bb[2] - bb[0]) / 2 - bb[0], y - bb[1]), text, font=font, fill=fill)
    return bb[3] - bb[1]

def star_pts(cx, cy, R, r, n=5, a0=-PI / 2):
    return [(cx + (R if k % 2 == 0 else r) * math.cos(a0 + k * PI / n), cy + (R if k % 2 == 0 else r) * math.sin(a0 + k * PI / n)) for k in range(2 * n)]

def star_prism(name, R, depth, m, loc, rot=(0, 0, 0)):
    pts = [(x, -z) for x, z in star_pts(0, 0, R, R * 0.45)]
    o = prism(name, pts, depth, m, loc); o.rotation_euler = rot; return o

# ====================================================================== textures
def tex_ticket(W=1024, H=540):
    img = Image.fromarray(gold_img(W, H, 7)).convert('RGBA'); d = ImageDraw.Draw(img)
    INK = (92, 52, 10, 255); DARK = (60, 32, 6, 255); HI = (255, 236, 170, 255)
    d.rounded_rectangle([14, 14, W - 15, H - 15], radius=36, outline=DARK, width=10)
    d.rounded_rectangle([38, 38, W - 39, H - 39], radius=24, outline=INK, width=4)
    for k in range(0, W - 120, 34):     # scalloped inner trim
        d.ellipse([60 + k, 48, 76 + k, 64], outline=INK, width=3); d.ellipse([60 + k, H - 64, 76 + k, H - 48], outline=INK, width=3)
    for cx in (120, W - 120): d.polygon(star_pts(cx, H / 2 - 10, 62, 26), fill=DARK); d.polygon(star_pts(cx, H / 2 - 14, 48, 20), fill=HI)
    f1 = fit_font(FONTS, 'GOLDEN', 560, 170); f2 = fit_font(FONTS, 'TICKET', 560, 170); f3 = ImageFont.truetype(FONTB, 42)
    y = 96
    for f, t in ((f1, 'GOLDEN'), (f2, 'TICKET')):
        bb = d.textbbox((0, 0), t, font=f); x = W / 2 - (bb[2] - bb[0]) / 2 - bb[0]
        d.text((x + 5, y + 6 - bb[1]), t, font=f, fill=(255, 240, 190, 200)); d.text((x, y - bb[1]), t, font=f, fill=DARK)
        y += (bb[3] - bb[1]) + 26
    ctext(d, W / 2, H - 112, 'ADMIT ONE CHILD', f3, INK)
    return pil_tex(img, 'gt_ticket.jpg')

def tex_ticket_back(W=512, H=270):
    img = Image.fromarray(gold_img(W, H, 9)).convert('RGBA'); d = ImageDraw.Draw(img)
    INK = (110, 66, 16, 255)
    for k in range(-H, W, 22): d.line([(k, 0), (k + H, H)], fill=(205, 150, 50, 255), width=3)
    d.rounded_rectangle([8, 8, W - 9, H - 9], radius=18, outline=(60, 32, 6, 255), width=6)
    d.polygon(star_pts(W / 2, H / 2, 80, 32), fill=INK)
    return pil_tex(img, 'gt_ticket_back.jpg')

def tex_sign(W=1024, H=720):
    img = Image.new('RGBA', (W, H), (246, 246, 242, 255)); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 86], fill=(200, 36, 40, 255))                      # hospital red header band
    d.rectangle([W / 2 - 13, 13, W / 2 + 13, 73], fill=(255, 255, 255, 255)); d.rectangle([W / 2 - 30, 30, W / 2 + 30, 56], fill=(255, 255, 255, 255))
    INK = (22, 22, 26, 255); RED = (190, 20, 24, 255)
    f1 = fit_font(FONTB, 'NEW HEART:', W - 120, 150); f2 = fit_font(FONTB, 'TOMORROW', W - 120, 150); f3 = fit_font(FONTB, 'FROM: MIA', W - 160, 130)
    y = 160; y += ctext(d, W / 2, y, 'NEW HEART:', f1, INK) + 34
    y += ctext(d, W / 2, y, 'TOMORROW', f2, INK) + 40
    d.line([(80, y), (W - 80, y)], fill=(160, 160, 165, 255), width=4); y += 40
    ctext(d, W / 2, y, 'FROM: MIA', f3, RED)
    return pil_tex(img, 'gt_bed_sign.jpg')

def tex_letter(W=768, H=1024):
    img = Image.new('RGBA', (W, H), (250, 247, 236, 255)); d = ImageDraw.Draw(img)
    for y in range(150, H - 40, 64): d.line([(30, y), (W - 30, y)], fill=(150, 185, 225, 255), width=3)
    d.line([(96, 0), (96, H)], fill=(230, 120, 130, 255), width=3)
    BLUE = (30, 50, 150, 255); RED = (200, 26, 30, 255)
    def line(t, y, size, col, x0=120):
        f = fit_font(FONTB, t, W - x0 - 40, size); painted_text(d, (x0, y), t, f, col, 4, 7, img); return f.size
    line('DEAR NEXT', 96, 66, BLUE); line("YEAR'S KID,", 166, 66, BLUE)
    y = 290
    for t in ("DON'T", 'TAKE THE', 'TICKET!'):
        s = line(t, y, 150, RED, 110); y += int(s * 1.12)
    line('- MIA', y + 30, 76, BLUE, 380)
    # a little crayon heart
    hx, hy = 250, y + 70; d.polygon([(hx, hy + 40), (hx - 42, hy), (hx - 30, hy - 28), (hx, hy - 12), (hx + 30, hy - 28), (hx + 42, hy)], fill=(230, 60, 90, 255))
    return pil_tex(img, 'gt_letter.jpg')

def tex_juice(W=512, H=768):
    img = Image.new('RGBA', (W, H), (250, 150, 30, 255)); d = ImageDraw.Draw(img)
    for k in range(0, H, 56): d.rectangle([0, k, W, k + 18], fill=(255, 176, 60, 255))
    d.ellipse([W / 2 - 150, 330, W / 2 + 150, 630], fill=(255, 120, 10, 255), outline=(200, 80, 0, 255), width=10)
    d.ellipse([W / 2 - 60, 300, W / 2 + 10, 345], fill=(60, 160, 50, 255))
    for k in range(8):
        a = 2 * PI * k / 8; d.line([(W / 2, 480), (W / 2 + 110 * math.cos(a), 480 + 110 * math.sin(a))], fill=(255, 200, 120, 255), width=6)
    d.rounded_rectangle([30, 60, W - 30, 260], radius=30, fill=(255, 255, 255, 255))
    ctext(d, W / 2, 100, 'JUICE', fit_font(FONTB, 'JUICE', W - 120, 140), (230, 90, 10, 255))
    return pil_tex(img, 'gt_juice.jpg')

def tex_ext_label(W=256, H=384):
    img = Image.new('RGBA', (W, H), (245, 245, 240, 255)); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 90], fill=(20, 20, 22, 255)); ctext(d, W / 2, 22, 'FIRE', ImageFont.truetype(FONTB, 54), (255, 255, 255, 255))
    for k in range(5): d.rectangle([28, 130 + k * 46, W - 28 - (k % 2) * 60, 148 + k * 46], fill=(60, 60, 64, 255))
    return pil_tex(img, 'gt_ext_label.jpg')

def tex_peel(W=512, H=128):
    r = np.random.default_rng(5); yy, xx = np.mgrid[0:H, 0:W]; yy = yy / H; xx = xx / W
    n = fbm(256, 61, (4, 8, 16, 32)); n = np.array(Image.fromarray((n * 255).astype(np.uint8)).resize((W, H))) / 255
    base = np.array([0.98, 0.84, 0.18]); brown = np.array([0.35, 0.22, 0.06])
    a = base[None, None] * (0.85 + 0.2 * n)[..., None]
    tip = np.clip((xx - 0.86) / 0.1, 0, 1)[..., None]; a = a * (1 - tip) + brown * tip
    stem = np.clip((0.06 - xx) / 0.05, 0, 1)[..., None]; a = a * (1 - stem) + np.array([0.45, 0.42, 0.12]) * stem
    edge = np.clip((np.abs(yy - 0.5) - 0.42) / 0.08, 0, 1)[..., None]; a = a * (1 - 0.35 * edge)
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    for _ in range(40):
        x, y = r.uniform(0.1, 0.85) * W, r.uniform(0.1, 0.9) * H; s = r.uniform(2, 6)
        d.ellipse([x - s, y - s * 0.7, x + s, y + s * 0.7], fill=(90, 60, 20))
    return pil_tex(img, 'gt_peel.jpg')

def tex_quilt(S=512):
    img = Image.new('RGB', (S, S), (236, 230, 238)); d = ImageDraw.Draw(img)
    for k in range(-S, 2 * S, 64):
        d.line([(k, 0), (k + S, S)], fill=(200, 192, 212), width=5); d.line([(k, S), (k + S, 0)], fill=(200, 192, 212), width=5)
    a = np.asarray(img).astype(np.float32) / 255; n = fbm(S, 71, (8, 16, 32))
    a = a * (0.9 + 0.12 * n)[..., None]
    return save(np.clip(a, 0, 1), 'gt_quilt.jpg')

def tex_hazard(W=512, H=128):
    img = Image.new('RGB', (W, H), (240, 190, 20)); d = ImageDraw.Draw(img)
    for k in range(-H, W + H, 64): d.polygon([(k, 0), (k + 32, 0), (k + 32 + H, H), (k + H, H)], fill=(20, 20, 20))
    return pil_tex(img, 'gt_hazard.jpg')

def tex_grime(S=512, base=(0.20, 0.31, 0.22), seed=81):
    n = fbm(S, seed, (4, 8, 16, 32)); yy = np.mgrid[0:S, 0:S][0] / S
    drip = np.clip(fbm(S, seed + 1, (32, 64))[:, :] * 1.4 - 0.5, 0, 1) * (yy ** 1.5)
    t = 0.8 + 0.3 * n - 0.35 * drip
    return save(np.clip(np.array(base)[None, None] * t[..., None], 0, 1), f'gt_grime{seed}.jpg')

# ====================================================================== 1 GOLD CAR (nose at -Y)
CAR = dict(L=10.0, W=2.5, z0=0.75, belt=1.58, roof=2.36, axF=-3.75, axR=3.85, wr=0.52)

def car_door(tag, side, y0, y1, M):
    """Door built in world space; hinge at its FRONT edge (y0). Returns (pivot, mesh)."""
    sx = 1 if side == 'R' else -1; x = sx * CAR['W'] / 2; z0, zb, zr = CAR['z0'] + 0.1, CAR['belt'], CAR['roof'] - 0.06
    P = []
    P.append(box(f'{tag}_panel', (0.12, y1 - y0 - 0.04, zb - z0), (x, (y0 + y1) / 2, (z0 + zb) / 2), M['gold'], bevel=0.04))
    P.append(box(f'{tag}_inner', (0.03, y1 - y0 - 0.14, zb - z0 - 0.12), (x - sx * 0.075, (y0 + y1) / 2, (z0 + zb) / 2), M['leather'], bevel=0.0))
    for yy in (y0 + 0.06, y1 - 0.06): P.append(box(f'{tag}_post{yy:.2f}', (0.08, 0.08, zr - zb), (x, yy, (zb + zr) / 2), M['gold'], bevel=0.02))
    P.append(box(f'{tag}_top', (0.08, y1 - y0 - 0.04, 0.07), (x, (y0 + y1) / 2, zr), M['gold'], bevel=0.02))
    P.append(box(f'{tag}_glass', (0.025, y1 - y0 - 0.16, zr - zb - 0.06), (x, (y0 + y1) / 2, (zb + zr) / 2), M['tint'], bevel=0.0))
    P.append(box(f'{tag}_handle', (0.05, 0.22, 0.05), (x + sx * 0.08, y1 - 0.3, zb - 0.16), M['chrome'], bevel=0.02))
    P.append(box(f'{tag}_trim', (0.03, y1 - y0 - 0.06, 0.05), (x + sx * 0.06, (y0 + y1) / 2, z0 + 0.32), M['chrome'], bevel=0.01))
    mesh = grp(tag + '_mesh', P)
    p = piv(tag, None, (x, y0, z0)); keep_parent(mesh, p); return p

def car_wheel(tag, x, y, M):
    sx = 1 if x > 0 else -1; wr = CAR['wr']
    P = [rcyl(f'{tag}_tire', wr, 0.32, (x, y, wr), M['tire'], 'X', 32, 0.06),
         rcyl(f'{tag}_rim', wr * 0.62, 0.34, (x, y, wr), M['rim'], 'X', 24, 0.03),
         rcyl(f'{tag}_hub', wr * 0.2, 0.38, (x, y, wr), M['chrome'], 'X', 16, 0.02)]
    P.append(rcyl(f'{tag}_cap', wr * 0.42, 0.36, (x, y, wr), M['rim'], 'X', 24, 0.04))
    for k in range(5):
        a = 2 * PI * k / 5; P.append(rcyl(f'{tag}_b{k}', 0.035, 0.4, (x, y + 0.3 * math.cos(a), wr + 0.3 * math.sin(a)), M['chrome'], 'X', 8))
    mesh = grp(tag + '_mesh', P); p = piv(tag, None, (x, y, wr)); keep_parent(mesh, p); return p

def build_gold_car():
    reset()
    M = dict(gold=pmat('GoldPaint', (1.0, 0.56, 0.10), 0.2, 0.35), chrome=pmat('Chrome', (0.86, 0.86, 0.9), 0.18, 0.5),
             rim=pmat('GoldRim', (0.95, 0.52, 0.10), 0.2, 0.5), tire=pmat('Tire', (0.03, 0.03, 0.035), 0.85),
             tint=alpha(pmat('Tint', (0.04, 0.05, 0.08), 0.08, 0.2), 0.72), leather=pmat('CreamLeather', (0.86, 0.74, 0.55), 0.55),
             under=pmat('Undercarriage', (0.08, 0.08, 0.09), 0.7, 0.3), carpet=pmat('RedCarpet', (0.42, 0.05, 0.06), 0.9),
             lamp=lampglass(), tail=pmat('Glow', (1.0, 0.08, 0.06), 0.3), black=pmat('TrimBlack', (0.05, 0.05, 0.06), 0.5))
    L, W, z0, belt, roof = CAR['L'], CAR['W'], CAR['z0'], CAR['belt'], CAR['roof']
    hw = W / 2; yF, yB = -L / 2, L / 2
    # door openings (front edge, rear edge) per side
    DF, DR = (-1.85, -0.75), (1.35, 2.75)
    S = []   # static body
    S.append(box('floor', (W - 0.1, L - 0.3, 0.22), (0, 0, z0 + 0.11), M['under'], bevel=0.05))
    S.append(box('carpet', (W - 0.3, 5.6, 0.03), (0, 0.6, z0 + 0.235), M['carpet'], bevel=0.0))
    # hood + nose, trunk (solid blocks)
    S.append(box('hood', (W, 2.0, belt - z0), (0, yF + 1.0 + 0.15, (z0 + belt) / 2), M['gold'], bevel=0.14))
    S.append(box('nose', (W - 0.1, 0.4, belt - z0 - 0.18), (0, yF + 0.3, (z0 + belt) / 2 - 0.07), M['gold'], bevel=0.14))
    S.append(box('trunk', (W, 1.45, belt - z0), (0, yB - 0.8, (z0 + belt) / 2), M['gold'], bevel=0.14))
    S.append(box('tail', (W - 0.1, 0.3, belt - z0 - 0.18), (0, yB - 0.12, (z0 + belt) / 2 - 0.05), M['gold'], bevel=0.12))
    # side panels between the doors (both sides)
    for sx in (-1, 1):
        x = sx * hw
        for (a, b) in ((DF[1], DR[0]), (DR[1], yB - 1.5), (yF + 2.1, DF[0])):
            S.append(box(f'side{sx}{a:.1f}', (0.12, b - a, belt - z0), (x, (a + b) / 2, (z0 + belt) / 2), M['gold'], bevel=0.04))
        S.append(box(f'sill{sx}', (0.16, L - 0.6, 0.12), (x, 0, z0 + 0.06), M['chrome'], bevel=0.03))
        # pillars + fixed side glass between doors (the long limo window)
        for yy in (DF[1] + 0.04, DR[0] - 0.04, DR[1] + 0.04, yB - 1.55):
            S.append(box(f'pil{sx}{yy:.1f}', (0.1, 0.1, roof - belt), (x, yy, (belt + roof) / 2), M['gold'], bevel=0.03))
        for (a, b) in ((DF[1] + 0.1, DR[0] - 0.1), (DR[1] + 0.1, yB - 1.6)):
            S.append(box(f'win{sx}{a:.1f}', (0.025, b - a, roof - belt - 0.1), (x, (a + b) / 2, (belt + roof) / 2), M['tint'], bevel=0.0))
        S.append(box(f'beltc{sx}', (0.04, yB - 1.5 - DF[0], 0.05), (x + sx * 0.06, (yB - 1.5 + DF[0]) / 2, belt - 0.02), M['chrome'], bevel=0.01))
        # fender flares above the wheels (wheels sit outboard, chunky Roblox style)
        for ay in (CAR['axF'], CAR['axR']):
            S.append(box(f'flare{sx}{ay}', (0.34, 1.45, 0.16), (sx * (hw + 0.1), ay, 2 * CAR['wr'] + 0.12), M['gold'], bevel=0.06))
            S.append(box(f'flareF{sx}{ay}', (0.34, 0.16, 0.5), (sx * (hw + 0.1), ay - 0.72, 2 * CAR['wr'] - 0.1), M['gold'], bevel=0.05))
            S.append(box(f'flareB{sx}{ay}', (0.34, 0.16, 0.5), (sx * (hw + 0.1), ay + 0.72, 2 * CAR['wr'] - 0.1), M['gold'], bevel=0.05))
        # mirror
        S.append(box(f'mirror{sx}', (0.28, 0.12, 0.16), (sx * (hw + 0.14), DF[0] + 0.15, belt + 0.18), M['gold'], bevel=0.04))
    # A pillar / windscreen, rear screen, roof
    S.append(box('roof', (W - 0.04, yB - 1.5 - (DF[0] + 0.35), 0.14), (0, (yB - 1.5 + DF[0] + 0.35) / 2, roof + 0.04), M['gold'], bevel=0.06))
    ws = sheet('windscreen', W - 0.2, 0.9, M['tint'], 2, 2, bend=lambda u, v: -v * 0.0)[0]
    ws.rotation_euler = (-0.75, 0, 0); ws.location = (0, DF[0] + 0.05, (belt + roof) / 2 + 0.02); S.append(ws)
    for sx in (-1, 1): S.append(rod(f'apil{sx}', (sx * (hw - 0.05), DF[0] - 0.2, belt), (sx * (hw - 0.05), DF[0] + 0.38, roof), 0.06, M['gold']))
    for sx in (-1, 1):
        q = prism(f'qglass{sx}', [(-2.45, belt), (DF[0], belt), (DF[0], roof - 0.05)], 0.03, M['tint']); q.rotation_euler = (0, 0, PI / 2); q.location = (sx * (hw - 0.05), 0, 0); S.append(q)
        S.append(box(f'qpost{sx}', (0.1, 0.1, roof - belt), (sx * hw, DF[0] - 0.03, (belt + roof) / 2), M['gold'], bevel=0.03))
    rs = sheet('rearscreen', W - 0.2, 0.85, M['tint'], 2, 2)[0]; rs.rotation_euler = (0.7, 0, 0); rs.location = (0, yB - 1.45, (belt + roof) / 2); S.append(rs)
    for sx in (-1, 1): S.append(rod(f'cpil{sx}', (sx * (hw - 0.05), yB - 1.25, belt), (sx * (hw - 0.05), yB - 1.6, roof), 0.06, M['gold']))
    # bumpers, grille, lamps
    S.append(box('bumperF', (W + 0.1, 0.22, 0.24), (0, yF + 0.05, z0 + 0.22), M['chrome'], bevel=0.08))
    S.append(box('bumperR', (W + 0.1, 0.22, 0.24), (0, yB - 0.0, z0 + 0.22), M['chrome'], bevel=0.08))
    S.append(box('grille', (1.0, 0.06, 0.42), (0, yF + 0.1, z0 + 0.55), M['chrome'], bevel=0.03))
    for k in range(7): S.append(box(f'grbar{k}', (0.03, 0.03, 0.38), (-0.42 + k * 0.14, yF + 0.07, z0 + 0.55), M['black'], bevel=0.0))
    for sx in (-1, 1):
        S.append(rcyl(f'head{sx}', 0.17, 0.08, (sx * 0.85, yF + 0.11, z0 + 0.58), M['lamp'], 'Y', 24, 0.02))
        S.append(rcyl(f'headr{sx}', 0.2, 0.05, (sx * 0.85, yF + 0.14, z0 + 0.58), M['chrome'], 'Y', 24, 0.01))
        S.append(box(f'tail{sx}', (0.42, 0.06, 0.2), (sx * 0.85, yB + 0.04, z0 + 0.58), M['tail'], bevel=0.03))
        S.append(rcyl(f'exhaust{sx}', 0.06, 0.3, (sx * 0.6, yB - 0.05, z0 + 0.05), M['chrome'], 'Y', 12))
    # hood ornament: the rich side's gold star
    S.append(cyl('ornbase', 0.06, 0.06, (0, yF + 0.45, belt + 0.03), M['chrome'], 12))
    S.append(star_prism('ornament', 0.16, 0.04, M['rim'], (0, yF + 0.45, belt + 0.22)))
    # interior: front seat + wheel, rear bench facing forward, side bench (limo)
    S.append(box('seatF', (W - 0.4, 0.6, 0.35), (0, -1.55, z0 + 0.42), M['leather'], bevel=0.1))
    S.append(box('seatFb', (W - 0.4, 0.2, 0.75), (0, -1.15, z0 + 0.85), M['leather'], bevel=0.08))
    S.append(torus('steer', 0.2, 0.035, (-0.5, -2.05, belt + 0.05), M['black'], rot=(1.1, 0, 0)))
    S.append(box('dash', (W - 0.3, 0.35, 0.3), (0, -2.35, belt - 0.1), M['leather'], bevel=0.06))
    S.append(box('benchR', (W - 0.3, 0.75, 0.4), (0, 3.0, z0 + 0.45), M['leather'], bevel=0.12))
    S.append(box('benchRb', (W - 0.3, 0.22, 0.8), (0, 3.38, z0 + 0.95), M['leather'], bevel=0.1))
    S.append(box('benchS', (0.6, 1.8, 0.38), (-hw + 0.45, 0.3, z0 + 0.44), M['leather'], bevel=0.1))
    S.append(box('minibar', (0.55, 0.7, 0.5), (hw - 0.4, -0.2, z0 + 0.5), M['gold'], bevel=0.05))
    # underside: two rails Daniel grips (the GrabBar), a dark pan
    for sx in (-1, 1):
        S.append(rod(f'rail{sx}', (sx * 0.38, -2.9, z0 - 0.09), (sx * 0.38, 3.0, z0 - 0.09), 0.045, M['chrome']))
        for yy in (-2.9, 3.0): S.append(box(f'railm{sx}{yy}', (0.06, 0.06, 0.12), (sx * 0.38, yy, z0 - 0.04), M['under'], bevel=0.0))
    S.append(box('axleF', (W + 0.4, 0.14, 0.14), (0, CAR['axF'], CAR['wr']), M['under'], bevel=0.02))
    S.append(box('axleR', (W + 0.4, 0.14, 0.14), (0, CAR['axR'], CAR['wr']), M['under'], bevel=0.02))
    S.append(box('susF', (0.6, 0.3, z0 - CAR['wr']), (0, CAR['axF'], (z0 + CAR['wr']) / 2), M['under'], bevel=0.02))
    S.append(box('susR', (0.6, 0.3, z0 - CAR['wr']), (0, CAR['axR'], (z0 + CAR['wr']) / 2), M['under'], bevel=0.02))
    grp('GoldCar', S)
    for side in ('L', 'R'):
        car_door('DoorF' + side, side, *DF, M); car_door('DoorR' + side, side, *DR, M)
    for tag, x, y in (('WheelFL', -1, CAR['axF']), ('WheelFR', 1, CAR['axF']), ('WheelRL', -1, CAR['axR']), ('WheelRR', 1, CAR['axR'])):
        car_wheel(tag, x * (hw + 0.12), y, M)
    piv('SeatSpot', None, (0, 2.95, z0 + 0.65))           # hips of a kid sitting on the rear bench, facing -Y
    piv('HangSpot', None, (0, 0.0, 0.36))                 # torso centre of Daniel lying face-up under the floor
    piv('GrabBar', None, (0, -1.0, z0 - 0.09))            # height of the two rails (x = +-0.38)
    piv('DoorStepR', None, (hw + 0.6, (DR[0] + DR[1]) / 2, 0)); piv('DoorStepL', None, (-hw - 0.6, (DR[0] + DR[1]) / 2, 0))
    done('gt_gold_car')

# ====================================================================== 2 TRASH TRUCK (nose at -Y)
TR = dict(W=2.6, cab0=-5.3, cab1=-2.75, body0=-2.6, body1=4.4, zf=1.25, ztop=3.75, wr=0.6)

def garbage_bag(name, r, loc, M, seed, col='bag'):
    o = ico(name, r, (0, 0, 0), M[col], scale=(1, 0.9, 0.82), sub=3); lumpy(o, r * 0.1, seed, 6 / r * 0.25)
    knot = cyl(name + 'k', r * 0.16, r * 0.35, (0, 0, r * 0.82 + r * 0.12), M[col], 8)
    ear1 = blob(name + 'e1', r * 0.14, (r * 0.12, 0, r * 0.82 + r * 0.32), M[col], scale=(1.4, 0.6, 0.8))
    ear2 = blob(name + 'e2', r * 0.14, (-r * 0.12, 0, r * 0.82 + r * 0.32), M[col], scale=(1.4, 0.6, 0.8))
    o = join_list(name, [o, knot, ear1, ear2]); o.location = loc; return o

def peel_mesh(name, M, L=0.26, Wd=0.12, droop=0.0, flaps=4, seed=0):
    """Banana peel: a stem nub + flaps radiating from it. droop > 0 bends flaps down (draped on a head)."""
    r = np.random.default_rng(seed); P = []
    for k in range(flaps):
        a = 2 * PI * k / flaps + r.uniform(-0.3, 0.3); Lk = L * r.uniform(0.85, 1.1)
        me = bpy.data.meshes.new(f'{name}f{k}'); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
        ns, nw = 10, 3; V = []
        for i in range(ns + 1):
            s = i / ns; w = Wd * (math.sin(PI * min(1, s * 0.95 + 0.05)) ** 0.6) * (1 - 0.35 * s); row = []
            for j in range(nw + 1):
                c = j / nw - 0.5; x = s * Lk; y = c * w
                z = 0.05 * (1 - s) ** 2 * 0.6 + 0.03 * math.sin(PI * s) - droop * (s ** 1.6) * Lk + 0.02 * (2 * c) ** 2 + 0.035 * s ** 3
                row.append(bm.verts.new((x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), z)))
            V.append(row)
        for i in range(ns):
            for j in range(nw):
                f = bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
                for l in f.loops:
                    ii = next(q for q in range(ns + 1) if l.vert in V[q]); jj = V[ii].index(l.vert); l[lay].uv = (ii / ns, jj / nw)
        bm.normal_update(); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(me.name, me); bpy.context.collection.objects.link(o); o.data.materials.append(M['peel'])
        for p in o.data.polygons: p.use_smooth = True
        solidify(o, 0.016, 0); P.append(o)
    P.append(cyl(name + 'stem', 0.028, 0.12, (0, 0, 0.09), M['stem'], 8, rot=(0.25, 0, 0)))
    P.append(blob(name + 'base', 0.045, (0, 0, 0.05), M['peel'], scale=(1, 1, 0.8)))
    return join_list(name, P)

def junk_mats():
    return dict(bag=pmat('BagPlastic', (0.035, 0.035, 0.04), 0.45, 0.1), bag2=pmat('BagGreen', (0.08, 0.12, 0.08), 0.45, 0.1),
                peel=imat('BananaPeel', tex_peel(), 0.6), stem=pmat('PeelStem', (0.25, 0.18, 0.06), 0.8),
                can=pmat('CanRed', (0.75, 0.08, 0.06), 0.35, 0.4), can2=pmat('CanSilver', (0.7, 0.72, 0.75), 0.3, 0.5),
                card=pmat('Cardboard', (0.55, 0.40, 0.22), 0.9), paper=pmat('Newspaper', (0.80, 0.78, 0.72), 0.9),
                apple=pmat('AppleCore', (0.85, 0.80, 0.55), 0.7), bottle=alpha(pmat('BottlePlastic', (0.35, 0.6, 0.5), 0.15, 0.0), 0.7))

def junk_scatter(tag, M, x0, x1, y0, y1, zb, n_bags, n_peels, n_misc, seed, top=None, bag_r=(0.32, 0.46)):
    """Heap of garbage on a box area; top(x, y) gives the heap height above zb (for a mound)."""
    r = np.random.default_rng(seed); P = []
    top = top or (lambda x, y: 0.0)
    for k in range(n_bags):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1); rr = r.uniform(*bag_r)
        o = garbage_bag(f'{tag}bag{k}', rr, (x, y, zb + max(0, top(x, y) - rr * 0.6) + rr * 0.55), M, seed + k, 'bag' if r.random() < 0.75 else 'bag2')
        o.rotation_euler = (r.uniform(-0.5, 0.5), r.uniform(-0.5, 0.5), r.uniform(0, 2 * PI)); P.append(o)
    for k in range(n_peels):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1); o = peel_mesh(f'{tag}peel{k}', M, seed=seed * 7 + k)
        o.location = (x, y, zb + top(x, y) + 0.12); o.rotation_euler = (r.uniform(-0.4, 0.4), r.uniform(-0.4, 0.4), r.uniform(0, 2 * PI)); o.scale = (1.3,) * 3; P.append(o)
    for k in range(n_misc):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1); z = zb + top(x, y) + 0.06; kind = k % 4
        if kind == 0: o = rcyl(f'{tag}can{k}', 0.07, 0.24, (x, y, z), M['can' if r.random() < 0.5 else 'can2'], 'X', 14, 0.01)
        elif kind == 1: o = box(f'{tag}box{k}', (r.uniform(0.3, 0.5), r.uniform(0.3, 0.5), r.uniform(0.2, 0.35)), (x, y, z + 0.1), M['card'], bevel=0.02)
        elif kind == 2: o = box(f'{tag}news{k}', (0.45, 0.32, 0.03), (x, y, z), M['paper'], bevel=0.0)
        else: o = rcyl(f'{tag}btl{k}', 0.07, 0.32, (x, y, z), M['bottle'], 'X', 12, 0.02)
        o.rotation_euler = (r.uniform(-0.6, 0.6), r.uniform(-0.6, 0.6), r.uniform(0, 2 * PI)); P.append(o)
    return P

def truck_wheel(tag, x, y, M):
    wr = TR['wr']; sx = 1 if x > 0 else -1
    P = [rcyl(f'{tag}_t', wr, 0.42, (x, y, wr), M['tire'], 'X', 28, 0.07), rcyl(f'{tag}_r', wr * 0.55, 0.44, (x, y, wr), M['rim'], 'X', 16, 0.03),
         rcyl(f'{tag}_h', wr * 0.2, 0.48, (x, y, wr), M['iron'], 'X', 8, 0.02)]
    for k in range(6):
        a = 2 * PI * k / 6; P.append(rcyl(f'{tag}_n{k}', 0.035, 0.5, (x, y + 0.17 * math.cos(a), wr + 0.17 * math.sin(a)), M['iron'], 'X', 6))
    mesh = grp(tag + '_mesh', P); p = piv(tag, None, (x, y, wr)); keep_parent(mesh, p); return p

def build_trash_truck():
    reset()
    M = dict(green=imat('TruckGreen', tex_grime(512, (0.27, 0.38, 0.28), 81), 0.75), white=imat('CabWhite', tex_grime(512, (0.80, 0.80, 0.76), 82), 0.6),
             tint=alpha(pmat('Tint', (0.05, 0.07, 0.09), 0.1, 0.2), 0.75), chrome=pmat('Chrome', (0.8, 0.8, 0.84), 0.25, 0.5),
             iron=M_iron(), tire=pmat('Tire', (0.03, 0.03, 0.035), 0.85), rim=pmat('RimGrey', (0.45, 0.46, 0.48), 0.4, 0.4),
             haz=imat('Hazard', tex_hazard(), 0.6), lamp=lampglass(), tail=pmat('Glow', (1.0, 0.08, 0.06), 0.3),
             inside=pmat('HopperInside', (0.10, 0.12, 0.10), 0.9), gold=pmat('Gold', (1.0, 0.56, 0.10), 0.3, 0.4),
             black=pmat('TrimBlack', (0.05, 0.05, 0.06), 0.6))
    J = junk_mats(); M.update(J)
    W, hw, zf, zt, wr = TR['W'], TR['W'] / 2, TR['zf'], TR['ztop'], TR['wr']
    c0, c1, b0, b1 = TR['cab0'], TR['cab1'], TR['body0'], TR['body1']
    S = []
    # chassis
    for sx in (-1, 1): S.append(box(f'frame{sx}', (0.22, b1 - c0 + 0.2, 0.3), (sx * 0.75, (c0 + b1) / 2, wr + 0.25), M['iron'], bevel=0.02))
    S.append(box('tank', (0.5, 1.2, 0.5), (-hw + 0.15, -1.6, wr + 0.2), M['chrome'], bevel=0.12))
    S.append(box('toolbox', (0.5, 1.0, 0.45), (hw - 0.15, -1.6, wr + 0.2), M['iron'], bevel=0.04))
    # cab
    S.append(box('cab', (W, c1 - c0, 1.0), (0, (c0 + c1) / 2, zf + 0.5), M['white'], bevel=0.1))
    S.append(box('cabtop', (W - 0.1, c1 - c0 - 0.4, 1.05), (0, (c0 + c1) / 2 + 0.2, zf + 1.0 + 0.52), M['white'], bevel=0.1))
    S.append(box('roofcap', (W - 0.2, c1 - c0 - 0.5, 0.12), (0, (c0 + c1) / 2 + 0.25, zf + 2.08), M['white'], bevel=0.05))
    ws = sheet('windscreen', W - 0.35, 0.9, M['tint'], 2, 2)[0]; ws.rotation_euler = (-0.15, 0, 0); ws.location = (0, c0 + 0.38, zf + 1.48); S.append(ws)
    for sx in (-1, 1):
        S.append(box(f'swin{sx}', (0.03, 1.1, 0.75), (sx * (hw - 0.03), (c0 + c1) / 2 + 0.25, zf + 1.5), M['tint'], bevel=0.0))
        S.append(box(f'mir{sx}', (0.1, 0.12, 0.5), (sx * (hw + 0.3), c0 + 0.55, zf + 1.4), M['black'], bevel=0.03))
        S.append(rod(f'mirarm{sx}', (sx * hw, c0 + 0.6, zf + 1.4), (sx * (hw + 0.3), c0 + 0.55, zf + 1.4), 0.025, M['black']))
        S.append(cyl(f'emb{sx}', 0.22, 0.03, (sx * (hw + 0.015), (c0 + c1) / 2 + 0.3, zf + 0.55), M['gold'], 24, rot=(0, PI / 2, 0)))  # gold-star emblem
        S.append(star_prism(f'embs{sx}', 0.15, 0.03, M['white'], (sx * (hw + 0.03), (c0 + c1) / 2 + 0.3, zf + 0.55), rot=(0, 0, PI / 2)))
        S.append(box(f'step{sx}', (0.25, 0.6, 0.08), (sx * (hw - 0.05), c1 - 0.6, 0.55), M['iron'], bevel=0.01))
        S.append(box(f'headl{sx}', (0.42, 0.06, 0.28), (sx * 0.82, c0 - 0.0, zf + 0.15), M['lamp'], bevel=0.03))
        S.append(box(f'beacon{sx}', (0.22, 0.22, 0.16), (sx * 0.7, (c0 + c1) / 2, zf + 2.22), M['lamp'], bevel=0.05))
    S.append(box('grille', (1.3, 0.06, 0.6), (0, c0 - 0.01, zf + 0.25), M['chrome'], bevel=0.03))
    for k in range(6): S.append(box(f'grb{k}', (1.2, 0.05, 0.035), (0, c0 - 0.04, zf + 0.02 + k * 0.09), M['black'], bevel=0.0))
    S.append(box('bumper', (W + 0.15, 0.3, 0.3), (0, c0 - 0.1, wr + 0.05), M['iron'], bevel=0.05))
    # rear: step platform, hinge block (static) and tail lights on the chassis
    S.append(box('rstep', (W - 0.3, 0.45, 0.1), (0, b1 + 0.35, 0.72), M['haz'], bevel=0.01))
    for sx in (-1, 1):
        S.append(rod(f'rstepbr{sx}', (sx * 0.9, b1 - 0.1, wr + 0.3), (sx * 0.9, b1 + 0.5, 0.72), 0.04, M['iron']))
        S.append(box(f'taill{sx}', (0.2, 0.08, 0.3), (sx * (hw - 0.05), b1 + 0.12, wr + 0.42), M['tail'], bevel=0.02))
    S.append(box('hinge', (W - 0.8, 0.3, 0.25), (0, b1 - 0.05, zf - 0.1), M['iron'], bevel=0.03))
    S.append(rod('ram', (0, -2.2, wr + 0.45), (0, -1.0, zf - 0.05), 0.09, M['chrome']))
    grp('TruckChassis', S)
    # ------------------ the bed (container + hopper), pivot at the rear hinge
    bed = piv('Bed', None, (0, b1 - 0.05, zf - 0.05))
    B = []; th = 0.1; yH = 1.4                      # yH: start of the open-top hopper
    B.append(box('bfloor', (W, b1 - b0, th), (0, (b0 + b1) / 2, zf), M['green'], bevel=0.03))
    B.append(box('bfront', (W, th * 1.5, zt - zf), (0, b0, (zf + zt) / 2), M['green'], bevel=0.04))
    B.append(box('broof', (W, yH - b0, th), (0, (b0 + yH) / 2, zt), M['green'], bevel=0.04))
    for sx in (-1, 1):
        x = sx * hw
        # closed part: full-height wall; hopper: wall slopes down to the rear (kids can be seen / climb in)
        B.append(box(f'bwall{sx}', (th, yH - b0, zt - zf), (x, (b0 + yH) / 2, (zf + zt) / 2), M['green'], bevel=0.03))
        pts = [(yH, zt), (b1, zf + 1.3), (b1, zf), (yH, zf)]
        o = prism(f'hwall{sx}', [(p[0], p[1]) for p in pts], th, M['green']); o.rotation_euler = (0, 0, PI / 2); o.location = (x, 0, 0); B.append(o)
        o2 = prism(f'hwalli{sx}', [(p[0], p[1]) for p in pts], 0.02, M['inside']); o2.rotation_euler = (0, 0, PI / 2); o2.location = (x - sx * 0.06, 0, 0); B.append(o2)
        B.append(rod(f'hrim{sx}', (x, yH, zt), (x, b1, zf + 1.3), 0.07, M['iron']))
        for k in range(4): B.append(box(f'rib{sx}{k}', (0.06, 0.1, zt - zf - 0.2), (x + sx * 0.06, b0 + 0.6 + k * 0.95, (zf + zt) / 2), M['green'], bevel=0.02))
        B.append(box(f'stripe{sx}', (0.02, b1 - b0 - 0.3, 0.16), (x + sx * 0.06, (b0 + b1) / 2, zf + 0.25), M['haz'], bevel=0.0))
        B.append(rod(f'grab{sx}', (sx * (hw - 0.15), b1 + 0.06, zf + 0.3), (sx * (hw - 0.15), b1 + 0.06, zf + 1.3), 0.035, M['chrome']))
    B.append(box('hopperlip', (W, 0.25, 0.1), (0, yH, zt - 0.05), M['iron'], bevel=0.02))
    B.append(box('binside', (W - 0.2, b1 - yH, 0.02), (0, (yH + b1) / 2, zf + 0.06), M['inside'], bevel=0.0))
    for sx in (-1, 1): B.append(box(f'bbeacon{sx}', (0.2, 0.2, 0.15), (sx * (hw - 0.15), b0 + 0.2, zt + 0.12), M['lamp'], bevel=0.05))
    bm_ = grp('BedMesh', B); keep_parent(bm_, bed)
    # tailgate (child of Bed): hinge at the top of the rear opening
    tz = zf + 1.25
    tg = piv('Tailgate', None, (0, b1 + 0.02, tz)); keep_parent(tg, bed)
    T = [box('tgate', (W, 0.12, tz - zf - 0.05), (0, b1 + 0.02, (zf + tz) / 2 + 0.02), M['green'], bevel=0.03),
         box('tghaz', (W - 0.2, 0.02, 0.3), (0, b1 + 0.09, zf + 0.35), M['haz'], bevel=0.0),
         box('tgbar', (W - 0.3, 0.08, 0.08), (0, b1 + 0.1, tz - 0.15), M['iron'], bevel=0.02)]
    tm = grp('TailgateMesh', T); keep_parent(tm, tg)
    # garbage fill (child of Bed) - the hopper is filled up to ~zf + 0.95
    gp = piv('Garbage', None, (0, (yH + b1) / 2, zf + 0.05)); keep_parent(gp, bed)
    top = lambda x, y: 1.0 + 0.12 * math.sin(x * 2.1) * math.cos(y * 1.7) + 0.15 * (y - 2.9) / 1.5
    G = junk_scatter('hop', M, -hw + 0.45, hw - 0.45, yH + 0.4, b1 - 0.35, zf + 0.05, 16, 10, 12, 91, top=top)
    G.append(box('gfill', (W - 0.25, b1 - yH - 0.1, 0.95), (0, (yH + b1) / 2, zf + 0.53), M['bag'], bevel=0.15))
    gm = grp('GarbageMesh', G); keep_parent(gm, gp)
    for k, x in enumerate((-0.5, 0.5)): piv(f'RideSpot{k}', bed, (x, -1.4, 1.1))     # hips of a kid sunk in the garbage (Bed-local)
    for tag, x, y in (('WheelF_L', -1, c0 + 0.95), ('WheelF_R', 1, c0 + 0.95), ('WheelR1_L', -1, 2.2), ('WheelR1_R', 1, 2.2), ('WheelR2_L', -1, 3.5), ('WheelR2_R', 1, 3.5)):
        truck_wheel(tag, x * (hw - 0.12), y, M)
    piv('StepSpot', None, (0, b1 + 0.35, 0.77)); piv('DumpSpot', None, (0, b1 + 2.6, 0))
    done('gt_trash_truck')

# ====================================================================== 3 small hand props
def build_ticket():
    reset()
    EDGE = pmat('TicketEdge', (0.85, 0.42, 0.06), 0.3, 0.4)
    FACE = imat('TicketFace', tex_ticket(), 0.3, 0.35); BACK = imat('TicketBack', tex_ticket_back(), 0.35, 0.35)
    w, h, t = 0.48, 0.25, 0.012
    P = [box('card', (w, t, h), (0, 0, h / 2), EDGE, bevel=0.004, segs=1)]
    P.append(decal('face', rect(w - 0.004, h - 0.004), FACE, (0, -t / 2 - 0.0008, h / 2)))
    b = decal('back', rect(w - 0.004, h - 0.004), BACK, (0, t / 2 + 0.0008, h / 2), rotz=PI); P.append(b)
    grp('Ticket', P); piv('Grip', None, (0, 0, 0.03), size=0.05); piv('FaceCentre', None, (0, -t / 2, h / 2), size=0.05)
    done('gt_golden_ticket')

def build_steth_hand():
    reset()
    G = pmat('Gold', (1.0, 0.56, 0.10), 0.22, 0.45); DK = pmat('GoldDark', (0.45, 0.22, 0.03), 0.35, 0.4); BL = pmat('Diaphragm', (0.92, 0.9, 0.82), 0.3)
    P = [rcyl('bell', 0.075, 0.035, (0, 0.0175, 0), G, 'Y', 32, 0.01), rcyl('diaph', 0.065, 0.004, (0, -0.001, 0), BL, 'Y', 32),
         rcyl('bellring', 0.078, 0.012, (0, 0.006, 0), DK, 'Y', 32, 0.003)]
    P.append(rod('stem', (0, 0.03, 0.02), (0, 0.05, 0.14), 0.016, G))
    P.append(tube('tube', [(0, 0.05, 0.14), (0, 0.09, 0.26), (0.04, 0.16, 0.18), (0.05, 0.2, -0.05), (0.02, 0.18, -0.3), (-0.06, 0.12, -0.38)], 0.014, G))
    P.append(tube('ears', [(-0.06, 0.12, -0.38), (-0.14, 0.08, -0.33), (-0.2, 0.06, -0.22)], 0.011, G))
    P.append(tube('ears2', [(-0.06, 0.12, -0.38), (-0.12, 0.16, -0.30), (-0.13, 0.2, -0.18)], 0.011, G))
    P.append(blob('tip1', 0.02, (-0.2, 0.06, -0.21), BL)); P.append(blob('tip2', 0.02, (-0.13, 0.2, -0.17), BL))
    grp('StethoscopeHand', P); piv('Grip', None, (0, 0.04, 0.09), size=0.05)
    done('gt_stethoscope_hand')

def build_steth_neck():
    """Worn: tube round the back of the neck, earpieces hanging left, chest piece hanging right. Origin = neck base (torso top centre)."""
    reset()
    G = pmat('Gold', (1.0, 0.56, 0.10), 0.22, 0.45); BL = pmat('Diaphragm', (0.92, 0.9, 0.82), 0.3)
    yf = -0.235
    P = [tube('neck', [(-0.2, yf, -0.12), (-0.19, -0.1, 0.02), (0, 0.14, 0.03), (0.19, -0.1, 0.02), (0.2, yf, -0.12)], 0.016, G)]
    P.append(tube('earside', [(-0.2, yf, -0.12), (-0.22, yf - 0.01, -0.3), (-0.2, yf - 0.01, -0.4)], 0.013, G))
    P.append(blob('ear1', 0.022, (-0.2, yf - 0.01, -0.42), BL))
    P.append(tube('bellside', [(0.2, yf, -0.12), (0.2, yf - 0.01, -0.35), (0.16, yf - 0.02, -0.55)], 0.016, G))
    P.append(rcyl('bell', 0.075, 0.035, (0.16, yf - 0.03, -0.62), G, 'Y', 32, 0.01))
    P.append(rcyl('diaph', 0.065, 0.004, (0.16, yf - 0.05, -0.62), BL, 'Y', 32))
    grp('Stethoscope', P); piv('BellSpot', None, (0.16, yf - 0.05, -0.62), size=0.05)
    done('gt_steth_neck')

def build_juice():
    reset()
    LAB = imat('JuiceLabel', tex_juice(), 0.5); SIDE = pmat('JuiceSide', (0.98, 0.62, 0.12), 0.5); STRAW = pmat('Straw', (0.95, 0.95, 0.95), 0.4)
    w, d, h = 0.16, 0.1, 0.24
    P = [box('carton', (w, d, h), (0, 0, h / 2), SIDE, bevel=0.008, segs=1)]
    P.append(decal('lf', rect(w - 0.01, h - 0.01), LAB, (0, -d / 2 - 0.001, h / 2)))
    P.append(decal('lb', rect(w - 0.01, h - 0.01), LAB, (0, d / 2 + 0.001, h / 2), rotz=PI))
    P.append(box('seam', (w * 0.9, d * 0.2, 0.02), (0, 0, h + 0.005), SIDE, bevel=0.004, segs=1))
    P.append(tube('straw', [(0.03, 0.0, h - 0.02), (0.03, 0.0, h + 0.11), (0.05, -0.01, h + 0.15), (0.09, -0.01, h + 0.17)], 0.008, STRAW))
    grp('JuiceBox', P); piv('Grip', None, (0, 0, h * 0.45), size=0.05); piv('StrawTip', None, (0.09, -0.01, h + 0.17), size=0.03)
    done('gt_juice_box')

def build_extinguisher():
    reset()
    RED = pmat('ExtRed', (0.80, 0.05, 0.04), 0.3, 0.1); CH = pmat('Chrome', (0.82, 0.82, 0.86), 0.2, 0.5); BLK = pmat('ExtBlack', (0.04, 0.04, 0.045), 0.6)
    LAB = imat('ExtLabel', tex_ext_label(), 0.5); GA = pmat('GaugeFace', (0.95, 0.95, 0.92), 0.4)
    r, zt, zb = 0.1, -0.13, -0.68                     # grip at the origin, body hangs below it
    body = lth('body', [(0.0, zb), (r * 0.92, zb), (r, zb + 0.03), (r, zt - 0.06), (r * 0.75, zt - 0.01), (0.03, zt + 0.0)], RED, 32)
    P = [body, cyl('foot', r * 0.96, 0.03, (0, 0, zb + 0.012), BLK, 32)]
    P.append(cyl('valve', 0.03, 0.08, (0, 0, zt + 0.03), CH, 16))
    P.append(box('lever', (0.05, 0.22, 0.02), (0, -0.02, 0.02), BLK, bevel=0.006, segs=1)); P[-1].rotation_euler = (0.25, 0, 0)
    P.append(box('handle', (0.05, 0.2, 0.025), (0, -0.0, -0.035), CH, bevel=0.006, segs=1))
    P.append(rcyl('gauge', 0.025, 0.02, (0.0, -0.045, zt + 0.06), GA, 'Y', 16))
    P.append(tube('hose', [(0.0, 0.05, zt + 0.04), (0.03, 0.13, zt - 0.05), (0.06, 0.13, zb + 0.25), (0.08, 0.11, zb + 0.2)], 0.014, BLK))
    P.append(cyl('nozzle', 0.022, 0.08, (0.08, 0.11, zb + 0.16), BLK, 10))
    P.append(rcyl('pin', 0.012, 0.06, (0.0, 0.0, zt + 0.05), CH, 'X', 8)); P[-1].location = (0, 0, zt + 0.05)
    lab = sheet('label', 0.13, 0.2, LAB, 8, 2, bend=lambda u, v: r * (1 - math.cos((u - 0.5) * 1.3)) * 0.98)[0]
    lab.location = (0, -r - 0.002, -0.4); P.append(lab)
    grp('Extinguisher', P); piv('Grip', None, (0, 0, -0.035), size=0.05); piv('Bottom', None, (0, 0, zb), size=0.05)
    done('gt_fire_ext')

def build_bed_sign():
    reset()
    TXT = imat('SignText', tex_sign(), 0.75); BACK = pmat('PaperBack', (0.88, 0.88, 0.85), 0.8)
    TAPE = alpha(pmat('Tape', (0.92, 0.88, 0.72), 0.4), 0.8)
    w, h = 0.72, 0.5
    P = sheet('paper', w, h, TXT, 12, 8, bend=lambda u, v: -0.012 * math.sin(PI * u) * (0.6 + 0.4 * v) - 0.01 * (1 - v) ** 2, back=BACK, back_off=0.003)
    for k, (x, z, a) in enumerate(((-w / 2 + 0.04, h / 2 - 0.02, 0.6), (w / 2 - 0.04, h / 2 - 0.02, -0.6), (-w / 2 + 0.04, -h / 2 + 0.02, -0.6), (w / 2 - 0.04, -h / 2 + 0.02, 0.6))):
        t = box(f'tape{k}', (0.16, 0.004, 0.05), (x, -0.012, z), TAPE, bevel=0.0); t.rotation_euler = (0, a, 0); P.append(t)
    grp('BedSign', P)
    piv('Centre', None, (0, 0, 0), size=0.05)
    done('gt_bed_sign')

def build_letter():
    reset()
    TXT = imat('LetterText', tex_letter(), 0.8); BACK = pmat('PaperBack', (0.92, 0.90, 0.84), 0.8)
    w, h = 0.42, 0.56
    P = sheet('letter', w, h, TXT, 10, 12, bend=lambda u, v: 0.025 * (2 * u - 1) ** 2 + 0.03 * (1 - v) ** 3, back=BACK, back_off=0.003)
    for o in P: o.location = (0, 0, h / 2)
    grp('Letter', P)
    piv('Grip', None, (0, 0, 0.05), size=0.05)
    done('gt_letter')

# ====================================================================== 4 garbage, peels
def build_peel():
    reset(); M = junk_mats()
    peel_mesh('BananaPeel', M, L=0.26, Wd=0.12, seed=3); done('gt_peel')
    reset(); M = junk_mats()
    o = peel_mesh('BananaPeelHat', M, L=0.3, Wd=0.13, droop=0.9, seed=5); o.rotation_euler = (0, 0, 0.3)
    done('gt_peel_hat')

def build_garbage():
    reset(); M = junk_mats()
    garbage_bag('GarbageBag', 0.42, (0, 0, 0.42 * 0.82), M, 7); done('gt_garbage_bag')
    reset(); M = junk_mats()
    top = lambda x, y: max(0.0, 0.75 * (1 - (x / 2.2) ** 2 - (y / 1.8) ** 2))
    P = junk_scatter('pile', M, -2.0, 2.0, -1.6, 1.6, 0.0, 22, 24, 22, 131, top=top)
    mound = ico('mound', 1.0, (0, 0, -0.15), M['bag'], scale=(2.1, 1.7, 0.75), sub=3); lumpy(mound, 0.08, 3, 3.0); P.append(mound)
    grp('GarbagePile', P); piv('LandSpot0', None, (-0.6, -0.3, 0.8)); piv('LandSpot1', None, (0.6, -0.2, 0.75))
    done('gt_garbage_pile')

# ====================================================================== 5 blanket, bag (attach to the Torso, origin = neck base)
def build_blanket():
    reset()
    Q = imat('Blanket', tex_quilt(), 0.95); EDGE = pmat('BlanketEdge', (0.82, 0.76, 0.86), 0.9)
    # rings from the shoulders down; each ring = superellipse with a front opening (theta 0 = front, -Y)
    levels = [(0.07, 0.28, 0.21, 0.55), (0.0, 0.56, 0.28, 0.45), (-0.08, 0.84, 0.31, 0.40), (-0.3, 0.88, 0.34, 0.42), (-0.6, 0.90, 0.38, 0.5),
              (-0.9, 0.93, 0.42, 0.62), (-1.15, 0.96, 0.46, 0.75)]
    n = 28; rings = []
    for z, a, b, gap in levels:
        ring = []
        for i in range(n + 1):
            th = gap / 2 + (2 * PI - gap) * i / n
            s, c = math.sin(th), math.cos(th); e = 0.6
            x = a * math.copysign(abs(s) ** e, s); y = -b * math.copysign(abs(c) ** e, c)
            wob = 0.025 * math.sin(th * 5 + z * 7) * (abs(z) / 1.2)
            ring.append((x * (1 + wob), y * (1 + wob), z + (0.03 * math.cos(th * 3) if z < -1 else 0)))
        rings.append(ring)
    o = ring_mesh('Wrap', rings, Q, closed=False); solidify(o, 0.05, 0)
    # rolled hem at the front edges and bottom
    for side in (0, n):
        pts = [rings[k][side] for k in range(len(levels))]; P_ = tube(f'hem{side}', pts, 0.045, EDGE)
    tube('hemb', [rings[-1][i] for i in range(0, n + 1, 2)], 0.04, EDGE)
    # hood: half shell behind/over the head (head centre ~ +0.25 above the neck base for a height-1 R6)
    me = bpy.data.meshes.new('Hood'); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap'); R = 0.34; cz = 0.22
    rows = []
    for j in range(9):
        ph = -0.6 + (PI / 2 + 0.6) * j / 8; row = []
        for i in range(17):
            th = PI * 0.18 + PI * 1.64 * i / 16       # open towards the front (-Y)
            rr = R * (1.0 + 0.08 * (1 - j / 8))
            row.append(bm.verts.new((rr * math.cos(ph) * math.sin(th), -rr * math.cos(ph) * math.cos(th) * 0.95, cz + rr * math.sin(ph))))
        rows.append(row)
    top = bm.verts.new((0, 0.0, cz + R * 1.0))
    for j in range(8):
        for i in range(16):
            f = bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
            for l in f.loops: l[lay].uv = (l.vert.co.x + 0.5, l.vert.co.z)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    h = bpy.data.objects.new('Hood', me); bpy.context.collection.objects.link(h); h.data.materials.append(Q)
    for p in h.data.polygons: p.use_smooth = True
    solidify(h, 0.04, 0)
    def hp(k, sx):
        ph = -0.6 + (PI / 2 + 0.6) * k / 8; rr = R * 1.08
        return (sx * rr * math.cos(ph) * math.sin(PI * 0.18), -rr * math.cos(ph) * math.cos(PI * 0.18) * 0.95, cz + rr * math.sin(ph))
    hem = tube('hoodhem', [hp(k, 1) for k in range(9)] + [hp(k, -1) for k in range(7, -1, -1)], 0.035, EDGE)
    hood = join_list('Hood', [h, hem])
    body = [ob for ob in bpy.context.scene.objects if ob.type == 'MESH' and ob.name not in ('Hood',)]
    grp('Blanket', body)
    done('gt_blanket_hood')

def build_mia_bag():
    reset()
    C = pmat('BagCoral', (0.78, 0.36, 0.30), 0.75); D = pmat('BagDark', (0.35, 0.16, 0.14), 0.8); Y = pmat('BagZip', (0.95, 0.80, 0.30), 0.4, 0.3)
    yb = 0.21 + 0.13                                    # bag centre behind the torso (torso half depth ~0.205)
    P = [box('body', (0.46, 0.24, 0.5), (0, yb, -0.42), C, bevel=0.1), box('pocket', (0.34, 0.08, 0.22), (0, yb + 0.14, -0.52), C, bevel=0.05),
         box('flap', (0.44, 0.1, 0.16), (0, yb + 0.05, -0.2), D, bevel=0.05), box('zip', (0.26, 0.02, 0.025), (0, yb + 0.185, -0.43), Y, bevel=0.0),
         torus('loop', 0.05, 0.012, (0, yb - 0.02, -0.12), D, rot=(PI / 2, 0, 0))]
    for sx in (-1, 1):
        x = sx * 0.2
        P.append(tube(f'strap{sx}', [(x, yb - 0.08, -0.24), (x, 0.05, 0.03), (x * 0.95, -0.2, 0.0), (x * 0.9, -0.235, -0.25), (x, -0.23, -0.5), (x * 1.4, -0.12, -0.66), (x * 1.3, yb - 0.1, -0.62)], 0.02, D))
    P.append(blob('charm', 0.045, (0.16, yb + 0.19, -0.6), Y, scale=(1, 0.5, 1)))
    grp('MiaBag', P)
    done('gt_mia_bag')

# ====================================================================== 6 alarm light
def build_alarm():
    reset()
    BASE = pmat('AlarmBase', (0.12, 0.12, 0.13), 0.5, 0.3); DOME = alpha(pmat('AlarmGlass', (1.0, 0.06, 0.04), 0.15), 0.55)
    BULB = emit(pmat('AlarmBulb', (1.0, 0.3, 0.2), 0.3), (1.0, 0.2, 0.1), 3.0); REF = pmat('Chrome', (0.85, 0.85, 0.9), 0.15, 0.6)
    BEAM = emit(alpha(pmat('AlarmBeam', (1.0, 0.1, 0.06), 0.5), 0.16), (1.0, 0.1, 0.05), 1.0)
    P = [cyl('base', 0.16, 0.08, (0, 0, 0.04), BASE, 32, bevel=0.015), cyl('collar', 0.13, 0.03, (0, 0, 0.095), BASE, 32)]
    P.append(lth('dome', [(0.125, 0.1), (0.125, 0.2), (0.11, 0.27), (0.07, 0.31), (0.0, 0.325)], DOME, 32))
    grp('AlarmLight', P)
    sp = piv('Spin', None, (0, 0, 0.18))
    S = [blob('bulb', 0.04, (0, 0, 0.18), BULB)]
    refl = lth('refl', [(0.0, 0.0), (0.05, 0.02), (0.09, 0.08), (0.1, 0.11)], REF, 24); refl.rotation_euler = (0, -PI / 2, 0); refl.location = (0.03, 0, 0.18); S.append(refl)
    for sgn in (1, -1):
        b = lth(f'beam{sgn}', [(0.04, 0.0), (0.25, 1.2), (0.6, 3.0)], BEAM, 20); b.rotation_euler = (0, sgn * PI / 2, 0); b.location = (sgn * 0.04, 0, 0.18); S.append(b)
    sm = grp('SpinMesh', S); keep_parent(sm, sp)
    done('gt_alarm_light')

if __name__ == '__main__':
    want = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    jobs = {'car': build_gold_car, 'truck': build_trash_truck, 'ticket': build_ticket, 'steth': lambda: (build_steth_hand(), build_steth_neck()),
            'juice': build_juice, 'ext': build_extinguisher, 'sign': build_bed_sign, 'letter': build_letter, 'peel': build_peel,
            'garbage': build_garbage, 'blanket': build_blanket, 'bag': build_mia_bag, 'alarm': build_alarm}
    for k in (want or jobs.keys()): jobs[k]()
    print('TRIS', STATS)
