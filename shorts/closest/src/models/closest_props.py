# Props for video #2 "In this town, never be the closest" (Roblox-Studio chunky style, same kit as the lake).
# Exports into assets/ (cl_*.glb):
#   cl_square_clock  town-square clock: stone base, ~7-unit iron pole, two-faced clock head, bell, and THE HAND rig
#   cl_porch_post    painted porch post with an iron tie ring at the base (Biscuit's leash)
#   cl_mayor_book    big open ledger; visible pages use material 'Page' (one UV spread for a CanvasTexture)
#   cl_bike          kid's bike (upright) with steer / wheel / crank pivots;  cl_bike_down = same bike lying on its side
#   cl_cast          white leg cast sized for Benji's R6 leg (scene units)
#   cl_sign_dollar   small wooden "FOR SALE $1" yard sign
#   cl_town_edge_sign  wooden "TOWN LIMIT" sign on a post (text on both sides)
#   cl_walker        old person's walking frame (front wheels, tennis balls on the back legs)
#   cl_pie           lattice cherry pie in a tin
# Conventions (kit.py): Blender Z-up, 1 unit = 1 scene unit, FRONT faces -Y (= +Z in three.js), origin = ground centre.
# Axis map Blender -> three.js:  X -> X,  Z -> Y (up),  -Y -> Z (towards the front viewer).
# Run: python3 src/models/closest_props.py [clock post book bike cast dollar edge walker pie]   (no args = all)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_street import *          # kit helpers + street helpers (box with origin at loc, rod, lth, prism, decal, imat, M_wood ...)
import kit as _kit

R3 = np.random.default_rng(1234)
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONTS = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'

# ====================================================================== helpers
def piv(name, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), size=0.15):
    """Empty used as a pivot. loc/rot are in the PARENT's local frame (Blender axes)."""
    bpy.ops.object.empty_add(location=(0, 0, 0)); e = bpy.context.object; e.name = name
    e.empty_display_size = size; e.parent = parent; e.location = loc; e.rotation_euler = rot; return e

def own(o, parent):
    """Attach a mesh that was BUILT IN THE PARENT'S LOCAL FRAME (around the world origin)."""
    o.parent = parent; return o

def keep_parent(child, parent):
    bpy.context.view_layer.update(); mw = child.matrix_world.copy(); child.parent = parent; child.matrix_world = mw; return child

def grp(name, objs):
    return join_list(name, [o for o in objs if o is not None])

def circle(r, n=48, a0=0.0):
    return [(r * math.cos(a0 + 2 * math.pi * i / n), r * math.sin(a0 + 2 * math.pi * i / n)) for i in range(n)]

def pil_tex(img, name):
    p = os.path.join(TMP, name); img.convert('RGB').save(p, quality=92); return p

def flat_img(rgb255, name):
    return pil_tex(Image.new('RGB', (16, 16), rgb255), name)

def lin(c):  # sRGB 0-255 -> linear 0-1 (so flat materials match painted textures)
    return tuple(((v / 255) ** 2.2) for v in c)

def painted_text(d, xy, text, font, fill, jitter=2.0, rot=3.0, img=None):
    """Hand-painted letters: each glyph drawn on its own layer, slightly rotated and shifted."""
    x, y = xy
    for ch in text:
        bb = d.textbbox((0, 0), ch, font=font); w = bb[2] - bb[0]
        if ch == ' ': x += font.size * 0.35; continue
        lay = Image.new('RGBA', (int(font.size * 1.6), int(font.size * 1.6)), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        ld.text((font.size * 0.3 - bb[0], font.size * 0.3 - bb[1]), ch, font=font, fill=fill)
        lay = lay.rotate(R3.uniform(-rot, rot), resample=Image.BICUBIC)
        img.alpha_composite(lay, (int(x - font.size * 0.3 + R3.uniform(-jitter, jitter)), int(y - font.size * 0.3 + R3.uniform(-jitter, jitter))))
        x += w + font.size * 0.06
    return x

def text_width(text, font):
    w = 0
    for ch in text:
        if ch == ' ': w += font.size * 0.35; continue
        bb = font.getbbox(ch); w += bb[2] - bb[0] + font.size * 0.06
    return w - font.size * 0.06

def uvbox_v(o, s=1.0, off=(0.37, 0.0)):
    """Like uvbox but the texture's grain (image x) runs along Z on the side faces (for posts and stakes)."""
    bm = bmesh.new(); bm.from_mesh(o.data); lay = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = l.vert.co + o.location
            u, v = ((c.z, c.y), (c.z, c.x), (c.x, c.y))[ax]
            l[lay].uv = (u * s + off[0], v * s + off[1])
    bm.to_mesh(o.data); bm.free(); return o

def fit_font(path, text, maxw, size):
    while size > 10:
        f = ImageFont.truetype(path, size)
        if text_width(text, f) <= maxw: return f
        size -= 4
    return ImageFont.truetype(path, size)

def wood_img(w, h, base, planks, seed):
    a = tex_wood(256, base, planks, seed); im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return im.convert('RGBA')

# ====================================================================== textures
def tex_stone(size=256, seed=11):
    n = fbm(size, seed, (4, 8, 16, 32)); r = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:size, 0:size] / size
    rows = 2; row = np.floor(yy * rows).astype(int)
    xo = (xx + 0.5 * (row % 2)) % 1; cols = 2
    col = np.floor(xo * cols).astype(int); tint = r.uniform(0.88, 1.08, (rows, cols))[row, col]
    gy = np.minimum((yy * rows) % 1, 1 - (yy * rows) % 1) * size / rows
    gx = np.minimum((xo * cols) % 1, 1 - (xo * cols) % 1) * size / cols
    mort = np.clip(np.minimum(gx, gy) / 3.0, 0.45, 1)
    t = (0.78 + 0.28 * n) * tint * mort
    return np.clip(np.array([0.62, 0.58, 0.52])[None, None] * t[..., None], 0, 1)

def tex_clockface(S=1024):
    img = Image.new('RGBA', (S, S), (40, 36, 32, 255)); d = ImageDraw.Draw(img); c = S / 2
    d.ellipse([0, 0, S - 1, S - 1], fill=(236, 226, 198, 255))
    # aged: darker towards the rim + soft noise
    yy, xx = np.mgrid[0:S, 0:S]; rr = np.sqrt((xx - c) ** 2 + (yy - c) ** 2) / c
    n = np.array(Image.fromarray((fbm(256, 5, (4, 8, 16)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC)) / 255.0
    shade = (1 - 0.16 * np.clip(rr - 0.55, 0, 1) ** 1.5 / 0.45 ** 1.5) * (0.93 + 0.09 * n)
    a = np.asarray(img).astype(np.float32); a[..., :3] *= shade[..., None]; img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(img)
    INK = (28, 24, 22, 255)
    for rr_ in (0.955, 0.835):
        R_ = rr_ * c; d.ellipse([c - R_, c - R_, c + R_, c + R_], outline=INK, width=6)
    for i in range(60):
        th = 2 * math.pi * i / 60; s, k = math.sin(th), -math.cos(th)
        if i % 5 == 0:
            w = 22 if i % 15 == 0 else 13; r0 = 0.80 if i % 15 == 0 else 0.835
        else:
            w = 5; r0 = 0.875
        d.line([(c + s * r0 * c, c + k * r0 * c), (c + s * 0.95 * c, c + k * 0.95 * c)], fill=INK, width=w)
    f = ImageFont.truetype(FONTB, 118)
    for h in range(1, 13):
        th = 2 * math.pi * h / 12; x = c + math.sin(th) * 0.64 * c; y = c - math.cos(th) * 0.64 * c
        t = str(h); bb = d.textbbox((0, 0), t, font=f)
        d.text((x - (bb[2] - bb[0]) / 2 - bb[0], y - (bb[3] - bb[1]) / 2 - bb[1]), t, font=f, fill=INK)
    # little maker's ring in the middle
    d.ellipse([c - 150, c - 150, c + 150, c + 150], outline=(120, 100, 70, 255), width=3)
    return pil_tex(img, 'cl_clockface.jpg')

# ====================================================================== 1  square clock
# Head centre height and arm geometry (Blender units). Exposed in the report.
CZ = 8.30; HR = 1.10; FACE_R = 1.0
L0, L1, L2 = 0.85, 0.82, 0.42        # arm segment lengths (root->joint1, joint1->joint2, joint2->claw)
D_SEG = (-0.315, -0.355, -0.395)     # depth (Blender y) of the three segments; the face is at y = -0.262

def hand_poly(L, w0, w1, tip_w, tail):
    return [(-w0, -tail), (w0, -tail), (w1, L - 0.17), (tip_w, L - 0.15), (0, L), (-tip_w, L - 0.15), (-w1, L - 0.17)]

def build_clock():
    reset()
    IRON = pmat('Iron', (0.040, 0.040, 0.045), 0.42, 0.6)
    IRON2 = pmat('IronEdge', (0.09, 0.085, 0.08), 0.35, 0.75)      # slightly lighter iron for rims, rivets, the hand's ridge
    BRASS = pmat('Brass', (0.80, 0.58, 0.22), 0.28, 0.85)
    STONE = imat('Stone', texfile('cl_stone', tex_stone), 0.85)
    STONE2 = imat('StoneDark', texfile('cl_stone2', lambda: tex_stone(256, 23) * 0.82), 0.9)
    FACE = imat('ClockFace', tex_clockface(), 0.6)

    body = []
    # --- stone base: two chunky steps, a slightly irregular block on top
    body.append(uvbox(box('base0', (1.50, 1.50, 0.22), (0, 0, 0.11), STONE2, bevel=0.05, segs=2), 0.9))
    b1 = uvbox(box('base1', (1.05, 1.05, 0.26), (0, 0, 0.35), STONE, bevel=0.05, segs=2), 0.9, (0.3, 0.1)); b1.rotation_euler.z = math.radians(2.5); body.append(b1)
    body.append(uvbox(box('base2', (0.62, 0.62, 0.10), (0, 0, 0.53), STONE2, bevel=0.03, segs=2), 1.2))
    # --- iron pole (lathe): flared foot, rings, top collar
    prof = [(0.36, 0.58), (0.36, 0.64), (0.30, 0.68), (0.24, 0.74), (0.20, 0.82), (0.17, 0.95), (0.15, 1.10),
            (0.15, 1.52), (0.19, 1.55), (0.19, 1.63), (0.15, 1.66),
            (0.15, 4.00), (0.18, 4.03), (0.18, 4.09), (0.15, 4.12),
            (0.145, 6.55), (0.19, 6.60), (0.19, 6.68), (0.16, 6.72), (0.20, 6.86), (0.28, 6.98), (0.34, 7.06), (0.34, 7.12),
            (0.24, 7.16), (0.16, 7.30), (0.0, 7.32)]
    body.append(lth('pole', prof, IRON, 28))
    # braces from the top collar up to the drum
    for s in (-1, 1):
        ex = s * 0.70; ez = CZ - math.sqrt(HR ** 2 - 0.70 ** 2) + 0.03
        body.append(rod(f'brace{s}', (s * 0.22, 0.10, 6.80), (ex, 0.10, ez), 0.04, IRON, 10))
        body.append(rod(f'braceb{s}', (s * 0.22, -0.10, 6.80), (ex, -0.10, ez), 0.04, IRON, 10))
        body.append(blob(f'braceball{s}', 0.07, (s * 0.30, 0, 6.86), IRON, (1, 1, 1), 10, 6))
    # --- clock head: iron drum, rims, two faces
    body.append(cyl('drum', HR, 0.50, (0, 0, CZ), IRON, verts=56, rot=(math.pi / 2, 0, 0), bevel=0.03))
    body.append(torus('bandmid', HR + 0.01, 0.045, (0, 0, CZ), IRON2, rot=(math.pi / 2, 0, 0), maj=56, mino=8))
    for sy in (-1, 1):
        body.append(torus(f'bezel{sy}', FACE_R + 0.04, 0.055, (0, sy * 0.262, CZ), IRON2, rot=(math.pi / 2, 0, 0), maj=56, mino=8))
        body.append(decal(f'face{sy}', circle(FACE_R, 64), FACE, (0, sy * 0.262, CZ), rotz=0 if sy < 0 else math.pi))
        # rivets around the bezel (a little uneven, handmade)
        for k in range(12):
            a = 2 * math.pi * (k + 0.5) / 12 + R3.uniform(-0.03, 0.03)
            body.append(blob(f'rv{sy}{k}', 0.028, ((HR - 0.02) * math.sin(a), sy * 0.255, CZ + (HR - 0.02) * math.cos(a)), IRON2, (1, 0.6, 1), 8, 5))
    # back face centre cap (front cap belongs to the arm hub)
    body.append(cyl('capB', 0.075, 0.06, (0, 0.30, CZ), IRON2, verts=16, rot=(math.pi / 2, 0, 0), bevel=0.015))
    # crown: scroll ring, ball and spike on top
    top = CZ + HR
    body.append(lth('crown', [(0.30, top - 0.08), (0.30, top + 0.02), (0.18, top + 0.08), (0.10, top + 0.16), (0.09, top + 0.24), (0.0, top + 0.25)], IRON, 20))
    body.append(blob('crownball', 0.13, (0, 0, top + 0.34), BRASS, (1, 1, 1), 14, 8))
    body.append(lth('spike', [(0.05, top + 0.44), (0.035, top + 0.56), (0.0, top + 0.78)], IRON, 10))
    for s in (-1, 1):
        t = torus(f'scroll{s}', 0.16, 0.035, (s * 0.30, 0, top + 0.10), IRON, rot=(math.pi / 2, 0, 0), maj=20, mino=6); body.append(t)
    # bell bracket on +X under the head
    BX, BZ = 0.60, 7.06
    body.append(rod('bkt', (0.12, 0, 6.92), (BX + 0.04, 0, BZ), 0.035, IRON, 10))
    body.append(rod('bkt2', (0.12, 0, 6.70), (BX - 0.15, 0, BZ - 0.01), 0.025, IRON, 8))
    body.append(torus('bktcurl', 0.09, 0.022, (0.34, 0, 6.86), IRON, rot=(math.pi / 2, 0, 0), maj=16, mino=6))
    body.append(box('bktcap', (0.10, 0.10, 0.06), (BX, 0, BZ + 0.02), IRON, bevel=0.015, segs=1))
    ClockBody = grp('ClockBody', body)

    # pole tie point for the leash (pole radius 0.15 there)
    piv('PoleTie', None, (0, 0, 0.95))

    # --- bell (BellPivot at the hanger; bell hangs along -Z; swing = rotation.z (in the face plane) or .x)
    bp = piv('BellPivot', None, (BX, 0, BZ))
    bell = [rod('bellhook', (0, 0, 0), (0, 0, -0.07), 0.02, IRON, 8),
            lth('bell', [(0.0, -0.06), (0.05, -0.065), (0.09, -0.09), (0.11, -0.13), (0.12, -0.20), (0.14, -0.27), (0.18, -0.33),
                         (0.19, -0.36), (0.17, -0.365), (0.16, -0.345), (0.13, -0.29), (0.105, -0.21), (0.09, -0.13), (0.0, -0.11)], BRASS, 28)]
    own(grp('Bell', bell), bp)
    cp = piv('ClapperPivot', bp, (0, 0, -0.10))
    own(grp('Clapper', [rod('clrod', (0, 0, 0), (0, 0, -0.22), 0.014, IRON, 6), blob('clball', 0.04, (0, 0, -0.25), IRON, (1, 1, 1), 10, 6)]), cp)

    # --- hands. three.js: hand.rotation.z = -2*PI*(fraction of the turn); 0 = pointing at 12. Blender rot_y = -(three z).
    centre = piv('ClockCentre', None, (0, 0, CZ))
    def time_rot(frac): return (0, 2 * math.pi * frac, 0)     # Blender rot_y(+a) == three rot_z(-a) == clockwise seen from the front
    hh = piv('HourHand', centre, (0, 0, 0), time_rot((11 + 56 / 60) / 12))
    own(grp('HourHandMesh', [prism('hh', hand_poly(0.60, 0.045, 0.04, 0.10, 0.14), 0.028, IRON, loc=(0, -0.288, 0), bevel=0.008),
                             cyl('hhub', 0.08, 0.03, (0, -0.288, 0), IRON2, verts=16, rot=(math.pi / 2, 0, 0))]), hh)
    # MinuteHand (front) = THE HAND. Its default pose is folded so it reads as an ornate minute hand.
    mh = piv('MinuteHand', centre, (0, 0, 0), time_rot(56 / 60))
    ar = piv('ArmRoot', mh, (0, 0, 0))
    own(grp('ArmHub', [cyl('hub', 0.10, 0.07, (0, -0.33, 0), IRON2, verts=20, rot=(math.pi / 2, 0, 0), bevel=0.015),
                       cyl('cap', 0.065, 0.10, (0, -0.42, 0), BRASS, verts=16, rot=(math.pi / 2, 0, 0), bevel=0.02),
                       prism('tail', [(-0.05, 0), (0.05, 0), (0.09, -0.16), (0, -0.25), (-0.09, -0.16)], 0.03, IRON, loc=(0, D_SEG[0], 0), bevel=0.008)]), ar)
    def seg(name, L, d, w0, w1):
        return grp(name, [prism(name + 'b', [(-w0, 0), (w0, 0), (w1, L), (-w1, L)], 0.036, IRON, loc=(0, d, 0), bevel=0.008),
                          box(name + 'r', (0.028, 0.012, L * 0.8), (0, d - 0.02, L * 0.5), IRON2, bevel=0.004, segs=1)])
    def knuckle(name, d0, d1):
        return grp(name, [cyl(name + 'c', 0.075, abs(d1 - d0) + 0.035, (0, (d0 + d1) / 2, 0), IRON2, verts=18, rot=(math.pi / 2, 0, 0), bevel=0.012),
                          blob(name + 'r', 0.035, (0, min(d0, d1) - 0.03, 0), BRASS, (1, 0.6, 1), 10, 6)])
    own(seg('ArmSeg0', L0, D_SEG[0], 0.068, 0.050), ar)
    j1 = piv('ArmJoint1', ar, (0, 0, L0), (0, -math.pi, 0))          # folded (three rotation.z = PI)
    own(knuckle('ArmKnuckle1', D_SEG[0], D_SEG[1]), j1)
    own(seg('ArmSeg1', L1, D_SEG[1], 0.058, 0.048), j1)
    j2 = piv('ArmJoint2', j1, (0, 0, L1), (0, -math.pi, 0))          # folded back up
    own(knuckle('ArmKnuckle2', D_SEG[1], D_SEG[2]), j2)
    own(seg('ArmSeg2', L2, D_SEG[2], 0.050, 0.044), j2)
    cl = piv('Claw', j2, (0, 0, L2))
    DC = D_SEG[2]
    own(grp('ClawPalm', [cyl('palm', 0.07, 0.10, (0, DC, 0.03), IRON2, verts=12, bevel=0.015),
                         lth('palmtop', [(0.075, 0.07), (0.085, 0.09), (0.05, 0.11), (0.0, 0.115)], IRON, 12, loc=(0, DC, 0))]), cl)
    # three fingers, 120 deg apart around the claw axis; FingerBase{i} fixes the yaw, Finger{i}.rotation.x bends it
    # (three.js: Finger.rotation.x = -0.17 closed (tips meet), 0 = relaxed, +0.6 = wide open)
    for i, a in enumerate((0.0, 2 * math.pi / 3, 4 * math.pi / 3)):
        fb = piv(f'FingerBase{i}', cl, (0, DC, 0.08), (0, 0, a))
        fg = piv(f'Finger{i}', fb, (0, -0.055, 0), (-0.17, 0, 0))
        t = lth(f'tip{i}', [(0.021, 0.0), (0.0, 0.09)], IRON2, 8)       # talon tip, aimed from (0,-0.04,0.28) towards the claw axis
        t.rotation_mode = 'QUATERNION'; t.rotation_quaternion = Vector((0, 0.045, 0.08)).normalized().to_track_quat('Z', 'Y')
        t.location = (0, -0.04, 0.28)
        own(grp(f'FingerMesh{i}', [blob(f'fk{i}', 0.035, (0, 0, 0), IRON2, (1, 1, 1), 10, 6),
                                   rod(f'fa{i}', (0, 0, 0), (0, -0.06, 0.16), 0.025, IRON, 8),
                                   blob(f'fj{i}', 0.027, (0, -0.06, 0.16), IRON2, (1, 1, 1), 8, 5),
                                   rod(f'fb{i}', (0, -0.06, 0.16), (0, -0.04, 0.28), 0.021, IRON, 8), t]), fg)

    # back face hands (plain), under FaceBack which is turned 180 deg so the same rotation.z values read correctly from behind
    fbk = piv('FaceBack', centre, (0, 0, 0), (0, 0, math.pi))
    hb = piv('HourHandB', fbk, (0, 0, 0), time_rot((11 + 56 / 60) / 12))
    own(grp('HourHandBMesh', [prism('hhB', hand_poly(0.60, 0.045, 0.04, 0.10, 0.14), 0.028, IRON, loc=(0, -0.288, 0), bevel=0.008)]), hb)
    mb = piv('MinuteHandB', fbk, (0, 0, 0), time_rot(56 / 60))
    own(grp('MinuteHandBMesh', [prism('mhB', hand_poly(0.93, 0.035, 0.028, 0.07, 0.2), 0.026, IRON, loc=(0, -0.312, 0), bevel=0.008)]), mb)

    pose = os.environ.get('CL_POSE')            # test-only: export a posed copy (arm extended / bell swung)
    if pose:
        import json; P = json.loads(pose)
        for k, v in P.items():
            o = bpy.data.objects[k]; x, y, z = v[:3]
            if len(v) > 3: o.scale = (v[3],) * 3
            if k.startswith('ArmSeg'):
                o.scale = (1, 1, x); nxt = bpy.data.objects[{'ArmSeg0': 'ArmJoint1', 'ArmSeg1': 'ArmJoint2', 'ArmSeg2': 'Claw'}[k]]
                nxt.location.z = (L0, L1, L2)[int(k[-1])] * x; continue
            o.rotation_euler = (x, -z, y)           # given in three.js (x, y, z) -> Blender (x, -z, y)
        _kit.OUT = os.environ.get('CL_OUTDIR', _kit.OUT)
    done(os.environ.get('CL_OUT', 'cl_square_clock'))

# ====================================================================== 2  porch post
def build_post():
    reset()
    PAINT = pmat('PostPaint', (0.80, 0.78, 0.72), 0.65)
    BASE = pmat('PostBase', (0.30, 0.27, 0.24), 0.8)
    IRON = pmat('Iron', (0.05, 0.05, 0.055), 0.45, 0.6)
    P = []
    P.append(uvbox(box('plinth', (0.36, 0.36, 0.26), (0, 0, 0.13), BASE, bevel=0.03, segs=2), 1.5))
    P.append(uvbox(box('plinthcap', (0.31, 0.31, 0.05), (0, 0, 0.285), PAINT, bevel=0.015, segs=1), 1.5))
    shaft = uvbox(box('shaft', (0.22, 0.22, 2.46), (0, 0, 1.54), PAINT, bevel=0.035, segs=2), 0.8); shaft.rotation_euler.z = math.radians(1.5); P.append(shaft)
    P.append(uvbox(box('neck', (0.26, 0.26, 0.06), (0, 0, 2.62), PAINT, bevel=0.015, segs=1), 1.5))
    P.append(uvbox(box('cap', (0.34, 0.34, 0.12), (0, 0, 2.86), PAINT, bevel=0.03, segs=2), 1.5))
    P.append(uvbox(box('capb', (0.30, 0.30, 0.10), (0, 0, 2.75), PAINT, bevel=0.02, segs=1), 1.5))
    # worn bare-wood scuff where the leash rubs
    P.append(box('trim', (0.25, 0.25, 0.05), (0, 0, 0.34), PAINT, bevel=0.015, segs=1))
    # iron eye plate + eye bolt + hanging ring on the front (-Y) face
    RZ = 0.56
    P.append(box('plate', (0.10, 0.018, 0.14), (0, -0.118, RZ + 0.04), IRON, bevel=0.006, segs=1))
    for dz in (-0.04, 0.10):
        P.append(blob(f'nail{dz}', 0.012, (0, -0.128, RZ + dz + 0.0), IRON, (1, 0.6, 1), 6, 4))
    P.append(torus('eye', 0.032, 0.011, (0, -0.15, RZ + 0.04), IRON, rot=(0, math.pi / 2, 0), maj=14, mino=6))
    P.append(torus('ring', 0.08, 0.015, (0, -0.15, RZ - 0.055), IRON, rot=(0, math.pi / 2, 0), maj=22, mino=6))
    grp('PorchPost', P)
    piv('LeashRing', None, (0, -0.15, RZ - 0.055))
    done('cl_porch_post')

# ====================================================================== 3  mayor's ledger
def tex_ledger(W=1024, H=676):
    img = Image.new('RGBA', (W, H), (243, 235, 214, 255)); d = ImageDraw.Draw(img)
    for half in (0, 1):
        x0 = half * W / 2 + 40; x1 = (half + 1) * W / 2 - 40
        d.line([(x0, 70), (x1, 70)], fill=(150, 60, 50, 255), width=3)
        for k in range(1, 22):
            y = 70 + k * 27; d.line([(x0, y), (x1, y)], fill=(150, 175, 205, 255), width=2)
        for fx in (0.62, 0.80):
            x = x0 + (x1 - x0) * fx; d.line([(x, 50), (x, H - 30)], fill=(190, 110, 100, 255), width=2)
    # gutter shadow
    a = np.asarray(img).astype(np.float32); xx = np.abs(np.arange(W) - W / 2) / (W / 2)
    a[..., :3] *= (0.80 + 0.20 * np.clip(xx / 0.08, 0, 1))[None, :, None]
    return pil_tex(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), 'cl_ledger.jpg')

def page_block(name, x_in, x_out, y0, y1, zb, ztop, m_top, m_edge, nx=24):
    """Page stack: top surface curves down into the gutter. UV of the top spans the whole spread (u 0..1 left->right, v 0..1 near->far)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    XS = 0.44; YS = (y0, y1)
    xs = [x_in + (x_out - x_in) * i / nx for i in range(nx + 1)]
    def h(x):
        t = abs(x) / abs(x_out); return zb + (ztop - zb) * (1 - 0.62 * (1 - t) ** 5) - 0.006 * t * t
    top = [[bm.verts.new((x, y, h(x))) for y in YS] for x in xs]
    bot = [[bm.verts.new((x, y, zb)) for y in YS] for x in xs]
    faces_top = []
    for i in range(nx):
        f = bm.faces.new((top[i][0], top[i + 1][0], top[i + 1][1], top[i][1])); faces_top.append(f)
    for i in range(nx):        # near and far edges
        bm.faces.new((bot[i][0], bot[i + 1][0], top[i + 1][0], top[i][0])); bm.faces.new((bot[i][1], top[i][1], top[i + 1][1], bot[i + 1][1]))
    bm.faces.new((bot[0][0], top[0][0], top[0][1], bot[0][1])); bm.faces.new((bot[-1][0], bot[-1][1], top[-1][1], top[-1][0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.material_index = 0 if f in faces_top else 1
        for l in f.loops:
            l[uv].uv = ((l.vert.co.x + XS) / (2 * XS), (l.vert.co.y - (-0.29)) / 0.58) if f in faces_top else (l.vert.co.x * 3, l.vert.co.z * 30)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m_top); o.data.materials.append(m_edge)
    for p in o.data.polygons: p.use_smooth = True
    return o

def build_book():
    reset()
    LEATHER = pmat('Leather', (0.17, 0.035, 0.025), 0.5)
    GOLD = pmat('Gold', (0.95, 0.70, 0.25), 0.3, 0.8)
    PAGE = imat('Page', tex_ledger(), 0.75)
    EDGE = imat('PageEdge', texfile('cl_pageedge', lambda: np.clip(np.array([0.86, 0.80, 0.66])[None, None] * (0.9 + 0.1 * np.sin(np.mgrid[0:64, 0:64][1] * 2.4))[..., None], 0, 1)), 0.9)
    RIB = pmat('Ribbon', (0.55, 0.05, 0.08), 0.5)
    B = []
    tilt = math.radians(4)
    for s in (-1, 1):
        c = box(f'cover{s}', (0.46, 0.64, 0.025), (s * 0.235, 0, 0.0125), LEATHER, bevel=0.008, segs=2)
        B.append(c)
        for cy in (-1, 1):            # gold corner protectors on the outer corners
            g = prism(f'corner{s}{cy}', [(0, 0), (0.07, 0), (0, 0.07)], 0.03, GOLD, bevel=0.004)
            g.rotation_euler = (math.pi / 2, 0, 0); g.location = (s * 0.455, cy * 0.31, 0.012)
            g.scale = (-s, 1, cy)
            bpy.ops.object.select_all(action='DESELECT'); g.select_set(True); bpy.context.view_layer.objects.active = g
            bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); fix(g); B.append(g)
        B.append(page_block(f'pages{s}', s * 0.008, s * 0.44, -0.29, 0.29, 0.025, 0.085, PAGE, EDGE))
    B.append(cyl('spine', 0.03, 0.64, (0, 0, 0.022), LEATHER, verts=12, rot=(math.pi / 2, 0, 0)))
    B.append(box('ribbon', (0.025, 0.16, 0.004), (0.03, -0.36, 0.012), RIB, bevel=0.0))
    B.append(box('ribbon2', (0.025, 0.05, 0.03), (0.02, -0.27, 0.03), RIB, bevel=0.0))
    grp('MayorBook', B)
    done('cl_mayor_book')

# ====================================================================== 4  kid's bike (+ lying-down variant)
def build_bike(down=False):
    reset()
    FR = pmat('BikeGreen', (0.10, 0.55, 0.16), 0.35, 0.25); CH = pmat('Chrome', (0.72, 0.73, 0.76), 0.3, 0.3)
    TY = pmat('Tyre', (0.05, 0.05, 0.05), 0.85); GR = pmat('Grip', (0.95, 0.85, 0.15), 0.6)
    SEAT = pmat('Saddle', (0.10, 0.09, 0.09), 0.6); WH = pmat('WhiteWall', (0.92, 0.92, 0.88), 0.6)
    R = 0.24; zc = R + 0.03
    A_r, A_f = Vector((-0.36, 0, zc)), Vector((0.36, 0, zc))
    def wheel(nm, a):
        P = [torus(nm + 'tyre', R, 0.03, a, TY, rot=(math.pi / 2, 0, 0), maj=32, mino=8),
             torus(nm + 'wall', R - 0.025, 0.012, a, WH, rot=(math.pi / 2, 0, 0), maj=32, mino=5),
             torus(nm + 'rim', R - 0.04, 0.011, a, CH, rot=(math.pi / 2, 0, 0), maj=32, mino=5),
             cyl(nm + 'hub', 0.025, 0.08, a, CH, verts=10, rot=(math.pi / 2, 0, 0))]
        for k in range(12):
            t = k * 2 * math.pi / 12; side = 0.025 if k % 2 else -0.025
            P.append(rod(f'{nm}sp{k}', a + Vector((0, side, 0)), a + Vector(((R - 0.045) * math.cos(t), 0, (R - 0.045) * math.sin(t))), 0.004, CH, 3))
        return grp(nm, P)
    BB = Vector((-0.02, 0, 0.25)); ST = Vector((-0.13, 0, 0.56)); HT = Vector((0.25, 0, 0.58)); HB = Vector((0.28, 0, 0.45))
    frame = [rod('downtube', BB, HB, 0.028, FR), rod('toptube', ST + Vector((0, 0, -0.05)), HT + Vector((0, 0, -0.03)), 0.025, FR),
             rod('seattube', BB, ST, 0.027, FR), rod('headtube', HB + Vector((0.01, 0, -0.03)), HT + Vector((-0.005, 0, 0.04)), 0.033, FR)]
    for s in (-1, 1):
        frame.append(rod(f'chainstay{s}', BB + Vector((0, s * 0.03, 0)), A_r + Vector((0, s * 0.045, 0)), 0.015, FR, 8))
        frame.append(rod(f'seatstay{s}', ST + Vector((0, s * 0.02, -0.05)), A_r + Vector((0, s * 0.045, 0)), 0.013, FR, 8))
    # rear fender + chain guard + training-wheel-free kid bike, saddle
    fd = torus('rfender', R + 0.045, 0.028, A_r, FR, rot=(math.pi / 2, 0, 0), maj=32, mino=6)
    bm = bmesh.new(); bm.from_mesh(fd.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not (math.radians(20) < math.atan2(v.co.y, v.co.x) < math.radians(165))], context='VERTS')
    bm.to_mesh(fd.data); bm.free(); fd.scale = (1, 1, 0.5); frame.append(fd)
    frame.append(rod('seatpost', ST, ST + Vector((-0.02, 0, 0.10)), 0.016, CH, 8))
    frame.append(blob('saddle', 0.085, ST + Vector((-0.03, 0, 0.14)), SEAT, (1.5, 0.85, 0.35), 12, 6))
    frame.append(cyl('chainring', 0.07, 0.012, BB + Vector((0, 0.05, 0)), CH, verts=16, rot=(math.pi / 2, 0, 0)))
    frame.append(box('guard', (0.40, 0.01, 0.10), ((BB.x + A_r.x) / 2, 0.075, (BB.z + A_r.z) / 2), FR, bevel=0.01, segs=1))
    frame[-1].rotation_euler.y = -math.atan2(A_r.z - BB.z, A_r.x - BB.x) + math.pi
    frame.append(cyl('cog', 0.035, 0.012, A_r + Vector((0, 0.05, 0)), CH, verts=12, rot=(math.pi / 2, 0, 0)))
    frame.append(blob('reflector', 0.03, A_r + Vector((-0.12, 0, 0.20)), pmat('Reflector', (0.9, 0.08, 0.05), 0.3), (0.5, 1.2, 1), 8, 5))
    body = grp('BikeFrame', frame)
    wr = wheel('RearWheelMesh', A_r)
    # steering: fork, front wheel, bars (built in world coords, parented with keep-transform)
    STEM = HT + Vector((-0.02, 0, 0.13))
    st = [rod('fork' + str(s), HB + Vector((0, s * 0.035, -0.03)), A_f + Vector((0, s * 0.045, 0)), 0.016, CH, 8) for s in (-1, 1)]
    st += [rod('stem', HT, STEM, 0.017, CH, 8), rod('barc', STEM + Vector((0, -0.07, 0)), STEM + Vector((0, 0.07, 0)), 0.015, CH, 8)]
    for s in (-1, 1):
        st.append(rod(f'barbend{s}', STEM + Vector((0, s * 0.07, 0)), STEM + Vector((-0.06, s * 0.13, 0.07)), 0.014, CH, 8))
        st.append(rod(f'grip{s}', STEM + Vector((-0.06, s * 0.15, 0.07)), STEM + Vector((-0.06, s * 0.25, 0.07)), 0.022, GR, 10))
        for t in range(3):
            st.append(rod(f'str{s}{t}', STEM + Vector((-0.06, s * 0.26, 0.07)), STEM + Vector((-0.12 - 0.03 * t, s * (0.27 + 0.02 * t), -0.08 + 0.03 * t)), 0.006,
                          pmat(f'Streamer{t}', [(0.95, 0.3, 0.6), (0.98, 0.85, 0.2), (0.3, 0.6, 0.95)][t], 0.6), 4))
    fd2 = torus('ffender', R + 0.045, 0.026, A_f, FR, rot=(math.pi / 2, 0, 0), maj=32, mino=6)
    bm = bmesh.new(); bm.from_mesh(fd2.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not (math.radians(25) < math.atan2(v.co.y, v.co.x) < math.radians(140))], context='VERTS')
    bm.to_mesh(fd2.data); bm.free(); fd2.scale = (1, 1, 0.5); st.append(fd2)
    st.append(box('plate', (0.012, 0.16, 0.11), (HT.x + 0.04, 0, HT.z - 0.02), pmat('NumberPlate', (0.97, 0.95, 0.88), 0.5), bevel=0.01, segs=1))
    steer_mesh = grp('SteerMesh', st)
    wf = wheel('FrontWheelMesh', A_f)
    crank = [rod('axle', BB + Vector((0, -0.07, 0)), BB + Vector((0, 0.07, 0)), 0.015, CH, 8)]
    for s in (-1, 1):
        p = BB + Vector((0.09 * s, s * 0.07, -0.06 * s))
        crank.append(rod(f'crank{s}', BB + Vector((0, s * 0.065, 0)), p, 0.012, CH, 6))
        crank.append(box(f'pedal{s}', (0.08, 0.07, 0.02), p + Vector((0, s * 0.045, 0)), pmat('PedalBlk', (0.1, 0.1, 0.1), 0.7), bevel=0.006, segs=1))
    crank_mesh = grp('CrankMesh', crank)
    # pivots (three.js): WheelR / WheelF spin = rotation.z ; Crank = rotation.z ; Steer = rotation.y (about the head tube)
    axis = (HT - HB).normalized(); hp = HB + axis * ((A_f - HB).dot(axis) * 0.0)
    sa = piv('SteerAxis', None, tuple(HB)); sa.rotation_mode = 'QUATERNION'; sa.rotation_quaternion = axis.to_track_quat('Z', 'X')
    bpy.context.view_layer.update(); sa.rotation_mode = 'XYZ'
    stp = piv('Steer', sa)
    piv_wr = piv('WheelR', None, tuple(A_r)); piv_wf = piv('WheelF', None, tuple(A_f)); piv_c = piv('Crank', None, tuple(BB))
    keep_parent(piv_wf, stp)
    keep_parent(steer_mesh, stp); keep_parent(wf, piv_wf); keep_parent(wr, piv_wr); keep_parent(crank_mesh, piv_c)
    name = 'cl_bike'
    if down:
        stp.rotation_euler.z = math.radians(-35)
        root = piv('BikeRoot', None)
        for o in list(bpy.context.scene.objects):
            if o.parent is None and o is not root: keep_parent(o, root)
        root.rotation_euler.x = math.radians(78)
        for _ in range(2):
            bpy.context.view_layer.update(); W = [o.matrix_world @ v.co for o in bpy.context.scene.objects if o.type == 'MESH' for v in o.data.vertices]
            root.location.x -= (min(w.x for w in W) + max(w.x for w in W)) / 2; root.location.y -= (min(w.y for w in W) + max(w.y for w in W)) / 2
            root.location.z -= min(w.z for w in W)
        name = 'cl_bike_down'
    done(name)

# ====================================================================== 5  leg cast (Benji, av2_friend)
LEG_W = 0.407 * 0.97          # R6 leg = 1 x 2 x 1 studs; Benji's scale AV_SCALE * height = 0.395
LEG_L = 2 * LEG_W
def tex_cast(W=512, H=512):
    bg = (240, 238, 230)
    img = Image.new('RGBA', (W, H), bg + (255,)); d = ImageDraw.Draw(img)
    # doodles: heart, a star, scribbled signatures
    d.polygon([(150, 210), (110, 165), (110, 135), (130, 118), (150, 130), (170, 118), (190, 135), (190, 165)], outline=(210, 40, 60, 255), width=7)
    f = ImageFont.truetype(FONTB, 54); painted_text(d, (230, 120), 'DAN', f, (40, 80, 200, 255), 3, 8, img)
    f2 = ImageFont.truetype(FONTS, 40); painted_text(d, (90, 300), 'get well!', f2, (30, 150, 70, 255), 3, 10, img)
    for k in range(5):     # star
        a0 = -math.pi / 2 + k * 4 * math.pi / 5; a1 = -math.pi / 2 + (k + 1) * 4 * math.pi / 5
        d.line([(390 + 45 * math.cos(a0), 380 + 45 * math.sin(a0)), (390 + 45 * math.cos(a1), 380 + 45 * math.sin(a1))], fill=(240, 150, 20, 255), width=6)
    pts = [(80 + i * 9, 430 + 14 * math.sin(i * 0.9) + R3.uniform(-3, 3)) for i in range(26)]
    d.line(pts, fill=(25, 25, 30, 255), width=5)
    return pil_tex(img, 'cl_cast.jpg'), bg

def build_cast():
    reset()
    p, bg = tex_cast()
    PL = imat('CastFront', p, 0.85)
    PLAIN = imat('Cast', flat_img(bg, 'cl_castplain.jpg'), 0.85)
    SOLE = pmat('CastSole', (0.20, 0.21, 0.23), 0.8)
    W = LEG_W + 0.06; Lc = 0.9 * LEG_L; z1 = -LEG_L + Lc; zc = -LEG_L + Lc / 2
    C = [box('cast', (W, W, Lc), (0, 0, zc), PLAIN, bevel=0.045, segs=3)]
    # bandage-wrap ridges, a little uneven
    for k, z in enumerate((-0.17, -0.33, -0.50, -0.64)):
        r = box(f'wrap{k}', (W + 0.012, W + 0.012, 0.035), (0, 0, z), PLAIN, bevel=0.015, segs=2)
        r.rotation_euler = (math.radians(R3.uniform(-4, 4)), math.radians(R3.uniform(-4, 4)), 0); C.append(r)
    # rolled top cuff
    C.append(box('cuff', (W + 0.02, W + 0.02, 0.05), (0, 0, z1 - 0.02), PLAIN, bevel=0.022, segs=3))
    # walking sole
    C.append(box('sole', (W - 0.04, W - 0.01, 0.035), (0, -0.005, -LEG_L - 0.012), SOLE, bevel=0.012, segs=2))
    # doodle panel on the front (-Y) face
    C.append(decal('doodles', rect(W - 0.09, Lc - 0.20), PL, (0, -W / 2 - 0.0035, zc + 0.02)))
    grp('LegCast', C)
    done('cl_cast')

# ====================================================================== 6  FOR SALE $1 yard sign
def tex_dollar(W=1024, H=640):
    img = wood_img(W, H, (0.80, 0.74, 0.62), 2, 41); d = ImageDraw.Draw(img)
    # white painted panel, brushy
    for k in range(60):
        y = R3.uniform(40, H - 40); x0 = R3.uniform(30, 90); x1 = R3.uniform(W - 90, W - 30)
        d.line([(x0, y), (x1, y + R3.uniform(-6, 6))], fill=(246, 244, 236, 255), width=int(R3.uniform(30, 60)))
    t = 'FOR SALE'; f = fit_font(FONTB, t, W - 200, 130); w = text_width(t, f)
    painted_text(d, ((W - w) / 2, 70), t, f, (200, 30, 28, 255), 4, 4, img)
    f2 = ImageFont.truetype(FONTB, 300); t = '$1'; w = text_width(t, f2)
    painted_text(d, ((W - w) / 2, 250), t, f2, (30, 110, 40, 255), 6, 5, img)
    return pil_tex(img, 'cl_dollar.jpg')

def build_dollar():
    reset()
    WD = M_wood('SignWood', (0.62, 0.45, 0.28), 42, 2)
    FACE = imat('DollarFace', tex_dollar(), 0.75)
    BW, BH = 0.80, 0.50; zc = 0.62
    S = []
    for s in (-1, 1):
        st = uvbox_v(box(f'stake{s}', (0.06, 0.045, 0.95), (s * 0.28, 0.035, 0.30), WD, bevel=0.01, segs=1), 1.2, (0.37 + 0.3 * s, 0))
        S.append(st)
        S.append(prism(f'tip{s}', [(-0.03, 0), (0.03, 0), (0, -0.10)], 0.045, WD, loc=(s * 0.28, 0.035, -0.175)))
        S.append(blob(f'nail{s}', 0.012, (s * 0.28, -0.005, zc + 0.12), pmat('Nail', (0.3, 0.3, 0.3), 0.4, 0.8), (1, 0.5, 1), 6, 4))
        S.append(blob(f'nailb{s}', 0.012, (s * 0.28, -0.005, zc - 0.12), pmat('Nail', (0.3, 0.3, 0.3), 0.4, 0.8), (1, 0.5, 1), 6, 4))
    b = uvbox(box('board', (BW, 0.03, BH), (0, 0, 0), WD, bevel=0.012, segs=1), 1.2)
    f = decal('face', rect(BW - 0.02, BH - 0.02), FACE, (0, -0.0155, 0))
    o = grp('Board', [b, f]); o.rotation_euler.y = math.radians(-3); o.location = (0, 0, zc)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=True, rotation=True)
    S.append(o)
    grp('DollarSign', S)
    done('cl_sign_dollar')

# ====================================================================== 7  TOWN LIMIT sign
def tex_edge(W=1024, H=320):
    img = wood_img(W, H, (0.52, 0.34, 0.19), 3, 51); d = ImageDraw.Draw(img)
    d.rounded_rectangle([18, 18, W - 19, H - 19], radius=10, outline=(236, 224, 190, 255), width=7)
    t = 'TOWN LIMIT'; f = fit_font(FONTB, t, W - 150, 150); w = text_width(t, f)
    bb = f.getbbox('T'); painted_text(d, ((W - w) / 2, (H - (bb[3] - bb[1])) / 2 - bb[1]), t, f, (238, 226, 192, 255), 3, 2.5, img)
    a = np.asarray(img).astype(np.float32)          # weathering: blotchy fade
    n = np.array(Image.fromarray((fbm(128, 52, (4, 8, 16)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255.0
    a[..., :3] *= (0.86 + 0.16 * n)[..., None]
    return pil_tex(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), 'cl_townlimit.jpg')

def build_edge():
    reset()
    WD = M_wood('PostWood', (0.45, 0.30, 0.17), 53, 1)
    FACE = imat('TownLimitFace', tex_edge(), 0.75)
    S = [uvbox_v(box('post', (0.17, 0.17, 2.55), (0, 0.10, 1.20), WD, bevel=0.025, segs=2), 0.8),
         prism('cap', [(-0.11, 0), (0.11, 0), (0, 0.09)], 0.21, WD, loc=(0, 0.10, 2.475), bevel=0.01)]
    BW, BH = 1.75, 0.55; zc = 1.80
    b = uvbox(box('board', (BW, 0.05, BH), (0, 0, 0), WD, bevel=0.015, segs=1), 1.0)
    f1 = decal('front', rect(BW - 0.03, BH - 0.03), FACE, (0, -0.0255, 0))
    f2 = decal('back', rect(BW - 0.03, BH - 0.03), FACE, (0, 0.0255, 0), rotz=math.pi)
    o = grp('Board', [b, f1, f2]); o.rotation_euler.y = math.radians(1.8); o.location = (0, -0.005, zc)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=True, rotation=True)
    S.append(o)
    NM = pmat('Nail', (0.3, 0.3, 0.3), 0.4, 0.8)
    for dz in (-0.15, 0.15):
        S.append(blob(f'bolt{dz}', 0.02, (0, -0.033, zc + dz), NM, (1, 0.5, 1), 8, 4))
    # a few grass-worn stones at the foot
    for k in range(4):
        a = k * 1.7; S.append(ico(f'stone{k}', 0.07 + 0.02 * (k % 2), (0.22 * math.cos(a), 0.10 + 0.22 * math.sin(a), 0.02), pmat('Pebble', (0.50, 0.48, 0.45), 0.9), (1.2, 1, 0.6), 1, False))
    grp('TownLimitSign', S)
    done('cl_town_edge_sign')

# ====================================================================== 8a walker
def build_walker():
    reset()
    AL = pmat('Aluminium', (0.70, 0.72, 0.75), 0.35, 0.25)
    FOAM = pmat('GripFoam', (0.22, 0.22, 0.24), 0.8)
    RUB = pmat('RubberTip', (0.15, 0.15, 0.15), 0.85)
    BALL = pmat('TennisBall', (0.80, 0.92, 0.15), 0.9)
    WH = pmat('WalkerWheel', (0.12, 0.12, 0.13), 0.7)
    H = 0.86; X = 0.28; Yf, Yb = -0.20, 0.22
    W = []
    for s in (-1, 1):
        W.append(rod(f'legF{s}', (s * (X + 0.02), Yf - 0.02, 0.12), (s * X, Yf, H), 0.018, AL))
        W.append(rod(f'legB{s}', (s * (X + 0.02), Yb + 0.03, 0.07), (s * X, Yb, H), 0.018, AL))
        W.append(rod(f'top{s}', (s * X, Yf, H), (s * X, Yb, H), 0.019, AL))
        W.append(blob(f'bendF{s}', 0.021, (s * X, Yf, H), AL, (1, 1, 1), 8, 5)); W.append(blob(f'bendB{s}', 0.021, (s * X, Yb, H), AL, (1, 1, 1), 8, 5))
        W.append(rod(f'grip{s}', (s * X, Yb - 0.22, H), (s * X, Yb + 0.005, H), 0.03, FOAM, 12))
        W.append(rod(f'brace{s}', (s * (X + 0.012), Yf - 0.012, 0.36), (s * (X + 0.012), Yb + 0.015, 0.33), 0.013, AL))
        # tennis ball on the back leg, wheel on the front leg
        W.append(blob(f'ball{s}', 0.065, (s * (X + 0.02), Yb + 0.03, 0.06), BALL, (1, 1, 1), 14, 8))
        W.append(torus(f'seam{s}', 0.066, 0.004, (s * (X + 0.02), Yb + 0.03, 0.06), pmat('BallSeam', (0.97, 0.97, 0.95), 0.8), rot=(0.4, 1.1, 0), maj=20, mino=4))
        W.append(cyl(f'wheel{s}', 0.065, 0.035, (s * (X + 0.02), Yf - 0.04, 0.065), WH, verts=20, rot=(0, math.pi / 2, 0), bevel=0.01))
        W.append(cyl(f'hubc{s}', 0.025, 0.045, (s * (X + 0.02), Yf - 0.04, 0.065), AL, verts=10, rot=(0, math.pi / 2, 0)))
        W.append(box(f'fork{s}', (0.05, 0.05, 0.08), (s * (X + 0.02), Yf - 0.03, 0.12), AL, bevel=0.01, segs=1))
        for z in (0.48, 0.52, 0.56):
            W.append(blob(f'hole{s}{z}', 0.006, (s * (X + 0.012) + s * 0.016, Yb + 0.01, z), RUB, (0.5, 1, 1), 6, 4))
    W.append(rod('crossTop', (-X, Yf, H - 0.08), (X, Yf, H - 0.08), 0.017, AL))
    W.append(rod('crossLow', (-X - 0.01, Yf - 0.01, 0.40), (X + 0.01, Yf - 0.01, 0.40), 0.014, AL))
    grp('Walker', W)
    done('cl_walker')

# ====================================================================== 8b pie
def build_pie():
    reset()
    TIN = pmat('PieTin', (0.66, 0.67, 0.69), 0.35, 0.2)
    CRUST = pmat('Crust', (0.86, 0.56, 0.24), 0.7)
    CRUST2 = pmat('CrustDark', (0.70, 0.40, 0.15), 0.7)
    FILL = pmat('Cherry', (0.55, 0.04, 0.08), 0.3)
    P = [lth('tin', [(0.0, 0.0), (0.17, 0.0), (0.20, 0.055), (0.225, 0.06), (0.225, 0.068), (0.195, 0.064), (0.165, 0.008), (0.0, 0.008)], TIN, 40)]
    P.append(lth('filling', [(0.0, 0.05), (0.19, 0.05), (0.19, 0.075), (0.12, 0.088), (0.0, 0.092)], FILL, 40))
    for k in range(5):     # glossy cherries peeking
        a = k * 1.3 + 0.4; r = 0.05 + 0.025 * (k % 3)
        P.append(blob(f'ch{k}', 0.022, (r * math.cos(a), r * math.sin(a), 0.088), FILL, (1, 1, 0.7), 10, 6))
    # crimped rim: ring of chunky dough bumps
    for k in range(22):
        a = 2 * math.pi * k / 22
        P.append(blob(f'rim{k}', 0.032, (0.195 * math.cos(a), 0.195 * math.sin(a), 0.078), CRUST if k % 2 else CRUST2, (1.25, 0.9, 0.75), 8, 5, (0, 0, a)))
    # lattice: 4 strips each way, a little wobbly
    for i, o in enumerate((-0.105, -0.035, 0.035, 0.105)):
        L = 2 * math.sqrt(max(0.19 ** 2 - o ** 2, 0.01))
        s1 = box(f'latx{i}', (L, 0.034, 0.014), (0, o, 0.098 + 0.004 * (i % 2)), CRUST, bevel=0.006, segs=2); s1.rotation_euler.z = math.radians(R3.uniform(-2, 2))
        s2 = box(f'laty{i}', (0.034, L, 0.014), (o, 0, 0.102 - 0.004 * (i % 2)), CRUST, bevel=0.006, segs=2); s2.rotation_euler.z = math.radians(R3.uniform(-2, 2))
        P += [s1, s2]
    grp('Pie', P)
    done('cl_pie')

# ======================================================================
if __name__ == '__main__':
    want = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    jobs = {'clock': build_clock, 'post': build_post, 'book': build_book, 'bike': lambda: (build_bike(False), build_bike(True)),
            'cast': build_cast, 'dollar': build_dollar, 'edge': build_edge, 'walker': build_walker, 'pie': build_pie}
    for k in (want or jobs.keys()): jobs[k]()
    print('tris', STATS)
