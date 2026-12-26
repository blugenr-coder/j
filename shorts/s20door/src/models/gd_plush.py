# s8 "Mia's Guards": the 12 plush "guards" (docs/ASSETS.md 5.3), one GLB each: assets/gd_plush_<name>.glb.
# Soft rounded forms (fuzzy short-pile fur textures, felt pads, glossy button eyes, darker seam threads, a little sewn tag),
# origin at the bottom centre, FRONT faces -Y (three +Z). Every guard takes an R6 foot (0.38 x 0.38) on its top.
# Nodes: Body (the sitting body, legs, arms, tail), Head (pivot at the neck: SitUp / nod), empties Grip (where a hand holds it),
# Top (where Daniel's foot lands), ThrowAxis; the bunny adds EarL (floppy ear pivot), Badge (paper GUARD badge on its chest) and
# PaperHat (folded newspaper hat); the duck Squeak (squeaker, for the squeak cue); the bear GripL / GripR.
# Recolour slots: Fur, FurLight (+ per-animal felt names). Heights (to the top of head / ears / horn):
#   bunny 0.80 (body 0.55)  duck 0.55  frog 0.45  bear 1.15  elephant 0.60  penguin 0.55  lion 0.60  unicorn 0.65  puppy 0.55
#   cat 0.50  turtle 0.35 (0.6 long)  owl 0.50
# Run: python3 src/models/gd_plush.py [bunny duck ...]
from gdkit import *

S = 1.0                         # current animal's scale factor (all builders multiply by it)
def sc(v): return tuple(c * S for c in v)

def ell(name, c, r, m, seg=22, rings=12, noise=0.0, seed_=1, rot=(0, 0, 0)):
    o = sphere_uv(name, 1.0, sc(c), m, sc(r), seg, rings, rot)
    if noise: noisy(o, noise * S, seed_, 6.0 / S)
    return o

def flat_bottom(o, z0=0.0, k=0.25):
    for v in o.data.vertices:
        if v.co.z < z0: v.co.z = z0 + (v.co.z - z0) * k
    o.data.update(); return o

def surf(c, r, az, el):
    """A point on an ellipsoid (centre c, radii r) at azimuth az (0 = front, -Y; + = toward +X) and elevation el (rad)."""
    return (c[0] + r[0] * math.cos(el) * math.sin(az), c[1] - r[1] * math.cos(el) * math.cos(az), c[2] + r[2] * math.sin(el))

def tube_s(name, pts, r, m, verts=8):
    return tube(name, [sc(p) for p in pts], r * S, m, verts, 4.0)

def button_eye(pre, p, r, M, face_dir=(0, -1, 0)):
    """A glossy black button eye at point p (unscaled, already on the surface) with a white glint."""
    x, y, z = p; d = Vector(face_dir).normalized()
    e = ell(pre + 'Eye', (x, y, z), (r, r * 0.7, r), M['eye'], 14, 8)
    g = ell(pre + 'Glint', (x - r * 0.3 + d.x * r * 0.5, y + d.y * r * 0.5, z + r * 0.35), (r * 0.28, r * 0.18, r * 0.28), M['glint'], 8, 5)
    return [e, g]

def tag(pre, x, y, z, M, rz=0.0):
    t = box(pre + 'Tag', (0.012 * S, 0.06 * S, 0.08 * S), sc((x, y, z)), M['tag'], 0.004 * S, 1); t.rotation_euler = (0, 0, rz)
    s = box(pre + 'TagStripe', (0.014 * S, 0.062 * S, 0.012 * S), sc((x, y, z + 0.02)), M['tagred'], 0, 1); s.rotation_euler = (0, 0, rz)
    return [t, s]

def mats(fur, light, seed_, light_tip=None, spots=None, extra=None, fur_fn=None):
    M = {}
    M['fur'] = tmat('Fur', fur_fn or (lambda: fur_arr(fur, seed_, 256, light_tip, 0.16, spots)), key=f'gd_fur_{seed_}', rough=0.95)
    M['light'] = tmat('FurLight', lambda: fur_arr(light, seed_ + 1, 256), key=f'gd_furl_{seed_}', rough=0.95)
    M['eye'] = pmat('ButtonEye', (0.02, 0.02, 0.025), 0.12)
    M['glint'] = pmat('EyeGlint', (1, 1, 1), 0.2)
    M['tag'] = pmat('TagCloth', (0.96, 0.95, 0.92), 0.8)
    M['tagred'] = pmat('TagPrint', (0.8, 0.15, 0.15), 0.8)
    M['thread'] = tmat('SeamThread', lambda: np.clip(np.array(fur)[None, None] * 0.55 * np.ones((16, 16, 3)), 0, 1), key=f'gd_thread_{seed_}', rough=0.9)
    M['nose'] = tmat('NoseFelt', lambda: felt_arr((0.32, 0.18, 0.16), seed_ + 3), key=f'gd_nose_{seed_}', rough=0.9)
    for k, v in (extra or {}).items():
        M[k] = tmat(k, (lambda v=v: felt_arr(v, seed_ + 5)), key=f'gd_{k}_{seed_}', rough=0.9)
    return M

def seam_ring(pre, c, r, z, M, n=28):
    """A thread seam round an ellipsoid at height z (unscaled), slightly proud of the surface."""
    zz = (z - c[2]) / r[2]; k = math.sqrt(max(0.0, 1 - zz * zz)) * 1.01
    pts = [(c[0] + r[0] * k * math.cos(2 * PI * i / n), c[1] + r[1] * k * math.sin(2 * PI * i / n), z) for i in range(n + 1)]
    return tube_s(pre + 'Seam', pts, 0.005, M['thread'], 5)

def seam_front(pre, c, r, a0, a1, M, n=12):
    pts = [surf(c, (r[0] * 1.01, r[1] * 1.01, r[2] * 1.01), 0.0, a0 + (a1 - a0) * i / n) for i in range(n + 1)]
    return tube_s(pre + 'SeamF', pts, 0.004, M['thread'], 5)

def sitter(M, o):
    """A generic sitting plush. o: body (centre, radii), head (centre, radius), belly bool, legs, arms, muzzle..."""
    body, head = [], []
    bc, br = o['bc'], o['br']
    b = flat_bottom(ell('BodyBall', bc, br, M['fur'], 24, 14, 0.004, 3), 0.015 * S); body.append(b)
    if o.get('belly', True):
        body.append(ell('Belly', (bc[0], bc[1] - br[1] * 0.6, bc[2] - br[2] * 0.08), (br[0] * 0.64, br[1] * 0.47, br[2] * 0.7), M['light'], 18, 10))
    body.append(seam_front('Body', bc, br, -0.75, 0.6, M))
    # legs forward (sitting), with felt pads on the soles
    if o.get('legs', True):
        lr = o.get('lr', (0.11, 0.17, 0.1)); lx = o.get('lx', br[0] * 0.55)
        for s in (-1, 1):
            lc = (s * lx, bc[1] - br[1] * 0.75, lr[2] * 0.95)
            body.append(flat_bottom(ell('Leg', lc, lr, M['fur'], 16, 10), 0.01 * S))
            pc = (lc[0], lc[1] - lr[1] * 0.92, lc[2] + 0.005)
            body.append(ell('Pad', pc, (lr[0] * 0.8, lr[0] * 0.18, lr[2] * 0.8), M.get('pad', M['light']), 14, 8))
    if o.get('arms', True):
        ar = o.get('ar', (0.075, 0.075, 0.16))
        for s in (-1, 1):
            ac = (s * br[0] * 0.92, bc[1] - br[1] * 0.25, bc[2] + br[2] * 0.15)
            a = ell('Arm', ac, ar, M['fur'], 14, 8, rot=(0.5, s * -0.45, 0)); body.append(a)
    # tag on the right side, low
    body += tag('Body', br[0] * 0.98 + bc[0], bc[1] + br[1] * 0.1, bc[2] - br[2] * 0.45, M)
    hc, hr = o['hc'], o['hr']
    h = ell('HeadBall', hc, hr, M['fur'], 24, 14, 0.01, 5); head.append(h)
    head.append(seam_ring('Neck', hc, hr, hc[2] - hr[2] * 0.82, M))
    return body, head

def face_std(M, hc, hr, eye_r=0.035, eye_sep=0.55, eye_el=0.18, muzzle=True, nose=True, mz_col='light'):
    P = []
    for s in (-1, 1):
        p = surf(hc, (hr[0] * 1.07, hr[1] * 1.07, hr[2] * 1.07), s * eye_sep * 0.62, eye_el); P += button_eye('F', p, eye_r * 1.35, M, (s * 0.35, -1, 0.15))
    if muzzle:
        mc = surf(hc, hr, 0.0, -0.22); mr = (hr[0] * 0.42, hr[1] * 0.3, hr[2] * 0.3)
        P.append(ell('Muzzle', (mc[0], mc[1] + hr[1] * 0.12, mc[2]), mr, M[mz_col], 16, 10))
        if nose:
            nc = (mc[0], mc[1] + hr[1] * 0.12 - mr[1] * 0.92, mc[2] + mr[2] * 0.45)
            P.append(ell('Nose', nc, (mr[0] * 0.35, mr[1] * 0.25, mr[2] * 0.3), M['nose'], 12, 8))
            mouth = [(nc[0], nc[1], nc[2] - mr[2] * 0.3), (nc[0], nc[1] + 0.003, nc[2] - mr[2] * 0.75)]
            P.append(tube_s('MouthV', mouth, 0.004, M['thread'], 4))
            for s in (-1, 1):
                P.append(tube_s('MouthC', [mouth[1], (nc[0] + s * mr[0] * 0.3, nc[1] + 0.01, nc[2] - mr[2] * 0.95), (nc[0] + s * mr[0] * 0.55, nc[1] + 0.03, nc[2] - mr[2] * 0.8)], 0.004, M['thread'], 4))
    return P

def finish_plush(name, body, head, neck, top, grip, extra_empties=()):
    b = joinp('BodyMesh', body); g = group('Body', [b], (0, 0, 0))
    hm_ = [o for o in head if o.type == 'MESH']; he_ = [o for o in head if o.type != 'MESH']
    h = joinp('HeadMesh', hm_)
    hg = group('Head', [h] + he_, sc(neck), g)
    add_empty('Grip', sc(grip)); add_empty('Top', sc(top)); add_empty('ThrowAxis', sc((0, 0, top[2] * 0.5)))
    for (n, p) in extra_empties: add_empty(n, sc(p))
    guard_name(name); finish(name)
    return hg

# ===================================================================================================== animals
def bunny():
    global S; reset(); seed(500); S = 1.0   # nominal 0.80 tall with ears
    M = mats((0.95, 0.64, 0.75), (0.98, 0.92, 0.84), 501, extra={'InnerEar': (0.96, 0.72, 0.8), 'Teeth': (0.98, 0.98, 0.96), 'Pad': (0.96, 0.78, 0.82)})
    M['pad'] = M['Pad']
    o = dict(bc=(0, 0, 0.19), br=(0.2, 0.18, 0.19), hc=(0, -0.01, 0.46), hr=(0.17, 0.155, 0.15), lr=(0.065, 0.11, 0.06), ar=(0.045, 0.045, 0.1))
    body, head = sitter(M, o)
    body.append(ell('Tail', (0, 0.17, 0.12), (0.06, 0.05, 0.06), M['light'], 12, 8, 0.01, 9))
    hc, hr = o['hc'], o['hr']
    head += face_std(M, hc, hr, 0.026, 0.62, 0.2)
    mc = surf(hc, hr, 0, -0.22)
    for s in (-1, 1): head.append(box('Tooth', (0.022, 0.008, 0.03), (s * 0.012, mc[1] - 0.004, mc[2] - 0.055), M['Teeth'], 0.003, 1))
    for s in (-1, 1): head.append(ell('Cheek', surf(hc, hr, s * 0.75, -0.15), (0.03, 0.01, 0.022), M['InnerEar'], 10, 6))
    # ears: right one up, left one floppy (EarL pivot)
    def ear(pre, base, ang, droop):
        E = [ell(pre + 'Outer', (0, 0, 0.17), (0.055, 0.03, 0.17), M['fur'], 14, 10), ell(pre + 'Inner', (0, -0.018, 0.17), (0.035, 0.014, 0.13), M['InnerEar'], 12, 8)]
        j = joinp(pre + 'Mesh', E); j.rotation_euler = (droop, 0, ang); j.location = base
        bpy.context.view_layer.objects.active = j
        for ob in bpy.context.selected_objects: ob.select_set(False)
        j.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return j
    head.append(ear('EarR', (0.07, 0.0, 0.57), -0.18, -0.1))
    el = ear('EarL', (0, 0, 0), 0.5, 1.15); bpy.context.view_layer.objects.active = el
    el.location = (-0.07, 0.0, 0.57); bpy.ops.object.transform_apply(location=True)
    elg = group('EarL', [el], (-0.07, 0.0, 0.57))
    # the GUARD badge (paper star, red marker letters, gold-crayon border, a safety pin), slightly curled, on the chest
    def badge_arr():
        Wd = 256; img = Image.new('RGBA', (Wd, Wd), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
        pts = [(128 + 118 * math.cos(-PI / 2 + k * PI / 5) * (1 if k % 2 == 0 else 0.5), 132 + 118 * math.sin(-PI / 2 + k * PI / 5) * (1 if k % 2 == 0 else 0.5)) for k in range(10)]
        d.polygon(pts, fill=(250, 248, 236, 255)); d.line(pts + [pts[0]], fill=(232, 180, 40, 255), width=9)
        kf.draw_center(d, 'GUARD', FONT_BLACK, 128, 140, 120, 46, (210, 30, 30))
        return np.asarray(img).astype(np.float32) / 255
    bm_ = tmat('BadgePaper', badge_arr, key='gd_badge', rough=0.85, alpha='MASK')
    bp = grid('BadgeCard', 6, 6, lambda u, v: ((u - 0.5) * 0.2, -0.205 + 0.045 * (2 * abs(u - 0.5)) ** 2 + 0.012 * (2 * abs(v - 0.5)) ** 2, 0.17 + (v - 0.5) * 0.2), bm_, uv_fn=lambda u, v: (u, v))
    md = bp.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.004; bpy.context.view_layer.objects.active = bp; bp.select_set(True); bpy.ops.object.modifier_apply(modifier='so')
    pin = [rod('Pin', (-0.05, -0.207, 0.25), (0.05, -0.207, 0.25), 0.003, metal('PinSteel', (0.8, 0.8, 0.82), 0.25, 1.0), 6),
           ico('PinHead', 0.008, (0.05, -0.207, 0.25), metal('PinSteel', (0.8, 0.8, 0.82), 0.25, 1.0), sub=1)]
    bg = group('Badge', [joinp('BadgeMesh', [bp] + pin)], (0, -0.2, 0.17))
    # the folded newspaper soldier hat (two triangles + a brim band), crayon marks
    def hat_arr():
        img = Image.new('RGB', (256, 256), (236, 232, 218)); d = ImageDraw.Draw(img)
        for y in range(20, 256, 14): d.line([(12, y), (244, y)], fill=(150, 146, 140), width=3)
        d.rectangle((20, 30, 120, 110), fill=(190, 186, 178)); d.line([(30, 200), (226, 170)], fill=(60, 110, 210), width=8)
        d.ellipse((150, 60, 210, 120), outline=(220, 60, 60), width=7)
        return np.asarray(img).astype(np.float32) / 255
    hm = tmat('HatPaper', hat_arr, key='gd_hat', rough=0.85)
    H = [prism('HatFront', [(-0.13, 0.0), (0.13, 0.0), (0.0, 0.14)], 0.01, hm, (0, -0.012, 0)), prism('HatBack', [(-0.13, 0.0), (0.13, 0.0), (0.0, 0.14)], 0.01, hm, (0, 0.012, 0)),
         box('HatBand', (0.27, 0.04, 0.035), (0, 0, 0.018), hm, 0.004, 1)]
    for p in H[:2]:
        me = p.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
        for poly in me.polygons:
            for li in poly.loop_indices: c = me.vertices[me.loops[li].vertex_index].co; uvl.data[li].uv = (c.x / 0.26 + 0.5, c.z / 0.14)
    hj = joinp('PaperHatMesh', H); hj.rotation_euler = (0, 0.12, 0.1); hj.location = (0.02, -0.07, 0.585)
    bpy.context.view_layer.objects.active = hj
    for ob in bpy.context.selected_objects: ob.select_set(False)
    hj.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    hat = group('PaperHat', [hj], (0, 0, 0.6))
    hg = finish_plush('gd_plush_bunny', body, head + [elg, hat], (0, 0, 0.33), (0, 0, 0.62), (0, 0, 0.3))

def duck():
    global S; reset(); seed(510); S = 1.0   # 0.55 tall, 0.5 long
    M = mats((0.97, 0.8, 0.22), (0.99, 0.9, 0.5), 511, extra={'Bill': (0.98, 0.5, 0.12), 'Ribbon': (0.82, 0.12, 0.14)})
    body = [flat_bottom(ell('BodyBall', (0, 0.02, 0.17), (0.2, 0.25, 0.17), M['fur'], 24, 14, 0.01, 3), 0.015)]
    body.append(ell('Tail', (0, 0.25, 0.25), (0.08, 0.08, 0.06), M['fur'], 12, 8, rot=(-0.6, 0, 0)))
    for s in (-1, 1): body.append(ell('Wing', (s * 0.19, 0.04, 0.2), (0.04, 0.15, 0.09), M['fur'], 14, 8, rot=(0.25, 0, 0)))
    for s in (-1, 1): body.append(flat_bottom(ell('Foot', (s * 0.08, -0.22, 0.02), (0.06, 0.08, 0.02), M['Bill'], 12, 6), 0.002))
    body.append(seam_front('Body', (0, 0.02, 0.17), (0.2, 0.25, 0.17), -0.5, 0.7, M))
    body += tag('Body', 0.2, 0.08, 0.1, M)
    hc, hr = (0, -0.07, 0.42), (0.14, 0.13, 0.13)
    head = [ell('HeadBall', hc, hr, M['fur'], 22, 12, 0.008, 5), seam_ring('Neck', hc, hr, hc[2] - hr[2] * 0.85, M)]
    for s in (-1, 1): head += button_eye('F', surf(hc, (hr[0] * 1.06, hr[1] * 1.06, hr[2] * 1.06), s * 0.45, 0.22), 0.026, M, (s * 0.4, -1, 0.1))
    head.append(ell('BillTop', (0, hc[1] - 0.15, hc[2] - 0.03), (0.075, 0.07, 0.022), M['Bill'], 14, 8))
    head.append(ell('BillLow', (0, hc[1] - 0.13, hc[2] - 0.055), (0.06, 0.055, 0.015), M['Bill'], 12, 6))
    bow = [torus('BowRing', 0.1, 0.018, (0, -0.06, 0.3), M['Ribbon'], (0.25, 0, 0), 20, 6)]
    for s in (-1, 1): bow.append(ell('BowLoop', (s * 0.05, -0.17, 0.3), (0.05, 0.015, 0.03), M['Ribbon'], 10, 6, rot=(0, s * 0.3, 0)))
    bow.append(ell('BowKnot', (0, -0.175, 0.3), (0.018, 0.014, 0.02), M['Ribbon'], 8, 6))
    body += bow
    finish_plush('gd_plush_duck', body, head, (0, -0.06, 0.3), (0, 0.0, 0.42), (0, 0.02, 0.3), [('Squeak', (0, 0.0, 0.17))])

def frog():
    global S; reset(); seed(520); S = 1.0   # 0.45 tall, 0.55 wide: flat, squat (a good stepping top)
    M = mats((0.35, 0.69, 0.29), (0.94, 0.92, 0.6), 521, extra={'EyeWhite': (0.98, 0.98, 0.95), 'Cheek': (0.96, 0.6, 0.66)})
    bc, br = (0, 0, 0.15), (0.27, 0.24, 0.15)
    body = [flat_bottom(ell('BodyBall', bc, br, M['fur'], 24, 14, 0.01, 3), 0.015)]
    body.append(ell('Belly', (0, -0.15, 0.12), (0.18, 0.1, 0.11), M['light'], 16, 10))
    for s in (-1, 1):
        body.append(flat_bottom(ell('Leg', (s * 0.24, 0.02, 0.06), (0.1, 0.16, 0.06), M['fur'], 14, 8, rot=(0, 0, s * 0.4)), 0.005))
        for k in (-1, 0, 1): body.append(flat_bottom(ell('Toe', (s * (0.28 + 0.05 * k), -0.16 - 0.02 * abs(k), 0.02), (0.03, 0.05, 0.02), M['fur'], 10, 6), 0.002))
        body.append(ell('Arm', (s * 0.2, -0.17, 0.08), (0.05, 0.06, 0.07), M['fur'], 12, 8))
    body.append(seam_ring('Body', bc, br, 0.2, M))
    body += tag('Body', 0.27, 0.05, 0.1, M)
    hc, hr = (0, -0.04, 0.27), (0.22, 0.18, 0.11)
    head = [ell('HeadBall', hc, hr, M['fur'], 24, 12, 0.008, 5)]
    for s in (-1, 1):
        ec = (s * 0.11, -0.06, 0.37)
        head.append(ell('EyeBump', ec, (0.075, 0.07, 0.07), M['fur'], 16, 10))
        head.append(ell('EyeFelt', (ec[0], ec[1] - 0.05, ec[2] + 0.005), (0.055, 0.03, 0.055), M['EyeWhite'], 14, 8))
        head += button_eye('F', (ec[0] + s * 0.005, ec[1] - 0.08, ec[2]), 0.028, M)
        head.append(ell('Cheek', (s * 0.15, -0.2, 0.25), (0.035, 0.01, 0.025), M['Cheek'], 10, 6))
    smile = [(math.sin(a) * 0.15, -0.2 + 0.03 * (1 - math.cos(a)) - 0.012, 0.24 - 0.03 * math.cos(a)) for a in np.linspace(-1.1, 1.1, 14)]
    head.append(tube_s('Smile', smile, 0.006, M['thread'], 5))
    finish_plush('gd_plush_frog', body, head, (0, -0.04, 0.22), (0, -0.02, 0.44), (0, 0, 0.2))

def bear():
    global S; reset(); seed(530); S = 1.15 / 0.8   # nominal 0.8 tall sitting -> 1.15
    M = mats((0.54, 0.35, 0.2), (0.82, 0.66, 0.46), 531, extra={'Pad': (0.78, 0.6, 0.42), 'Patch': (0.62, 0.48, 0.62), 'Tartan': (0.75, 0.12, 0.12)})
    M['pad'] = M['Pad']
    def tartan():
        a = np.ones((128, 128, 3)) * np.array([0.72, 0.1, 0.1]); yy, xx = np.mgrid[0:128, 0:128]
        a[(xx % 32) < 6] = [0.12, 0.2, 0.12]; a[(yy % 32) < 6] = [0.12, 0.2, 0.12]; a[((xx % 32) == 14) | ((yy % 32) == 14)] = [0.95, 0.85, 0.3]
        return np.clip(a * (0.9 + 0.12 * fbm(128, 533, (16, 32)))[..., None], 0, 1)
    M['Tartan'] = tmat('TartanBow', tartan, key='gd_tartan', rough=0.85)
    o = dict(bc=(0, 0.02, 0.22), br=(0.22, 0.2, 0.22), hc=(0, -0.02, 0.56), hr=(0.19, 0.17, 0.17), lr=(0.08, 0.13, 0.075), ar=(0.06, 0.06, 0.13), lx=0.13)
    body, head = sitter(M, o)
    body.append(ell('Tail', (0, 0.2, 0.1), (0.04, 0.03, 0.04), M['fur'], 10, 6))
    hc, hr = o['hc'], o['hr']
    head += face_std(M, hc, hr, 0.026, 0.55, 0.17)
    for s in (-1, 1):
        ec = surf(hc, hr, s * 0.9, 0.95); ec = (ec[0] * 0.95, ec[1] + 0.02, ec[2])
        head.append(ell('Ear', ec, (0.07, 0.03, 0.065), M['fur'], 14, 8))
        head.append(ell('EarIn', (ec[0], ec[1] - 0.02, ec[2] - 0.005), (0.045, 0.012, 0.04), M['light'] if s > 0 else M['Patch'], 12, 6))
    # the worn patch on the left ear: cross-stitches round it
    ec = surf(hc, hr, -0.9, 0.95)
    for k in range(5):
        a = k * 2 * PI / 5; px, pz = ec[0] * 0.95 + 0.05 * math.cos(a), ec[2] + 0.045 * math.sin(a)
        head.append(tube_s('Stitch', [(px - 0.008, ec[1] - 0.012, pz - 0.008), (px + 0.008, ec[1] - 0.012, pz + 0.008)], 0.003, M['thread'], 4))
    bow = [ell('BowKnot', (0, -0.17, 0.41), (0.03, 0.025, 0.03), M['Tartan'], 10, 6)]
    for s in (-1, 1): bow.append(ell('BowLoop', (s * 0.075, -0.16, 0.41), (0.07, 0.022, 0.045), M['Tartan'], 12, 8, rot=(0, s * 0.35, 0)))
    for s in (-1, 1): bow.append(ell('BowTail', (s * 0.04, -0.175, 0.34), (0.02, 0.012, 0.06), M['Tartan'], 8, 6, rot=(0, s * -0.4, 0)))
    body += bow
    finish_plush('gd_plush_bear', body, head, (0, -0.02, 0.42), (0, -0.02, 0.74), (0, 0, 0.4), [('GripL', (-0.24, 0.0, 0.32)), ('GripR', (0.24, 0.0, 0.32))])

def elephant():
    global S; reset(); seed(540); S = 1.0   # 0.60
    M = mats((0.66, 0.64, 0.74), (0.78, 0.76, 0.84), 541, extra={'InnerEar': (0.95, 0.7, 0.78), 'Pad': (0.92, 0.88, 0.86)})
    M['pad'] = M['Pad']
    o = dict(bc=(0, 0.02, 0.17), br=(0.2, 0.19, 0.17), hc=(0, -0.03, 0.42), hr=(0.16, 0.15, 0.14), lr=(0.07, 0.11, 0.07), lx=0.1, belly=False)
    body, head = sitter(M, o)
    hc, hr = o['hc'], o['hr']
    head += face_std(M, hc, hr, 0.022, 0.6, 0.2, muzzle=False)
    for s in (-1, 1):
        e = ell('Ear', (s * 0.18, 0.02, 0.44), (0.03, 0.12, 0.13), M['fur'], 16, 10, rot=(0, 0, s * 0.35)); head.append(e)
        head.append(ell('EarIn', (s * 0.165, -0.0, 0.44), (0.012, 0.09, 0.1), M['InnerEar'], 14, 8, rot=(0, 0, s * 0.35)))
    trunk = [(0, -0.14, 0.37), (0, -0.2, 0.33), (0, -0.25, 0.31), (0, -0.29, 0.32), (0, -0.315, 0.36)]
    head.append(tube(('Trunk'), [sc(p) for p in trunk], 0.045, M['fur'], 12, 3.0))
    head.append(ell('TrunkTip', (0, -0.318, 0.375), (0.038, 0.038, 0.018), M['light'], 10, 6))
    finish_plush('gd_plush_elephant', body, head, (0, -0.02, 0.3), (0, -0.02, 0.56), (0, 0, 0.25))

def penguin():
    global S; reset(); seed(550); S = 1.0   # 0.55
    M = mats((0.08, 0.08, 0.1), (0.95, 0.95, 0.94), 551, light_tip=(0.25, 0.26, 0.3), extra={'Beak': (0.98, 0.58, 0.12), 'Scarf': (0.8, 0.14, 0.16)})
    bc, br = (0, 0.0, 0.22), (0.19, 0.18, 0.22)
    body = [flat_bottom(ell('BodyBall', bc, br, M['fur'], 24, 14, 0.01, 3), 0.015)]
    body.append(ell('Belly', (0, -0.1, 0.22), (0.14, 0.1, 0.18), M['light'], 18, 10))
    for s in (-1, 1):
        body.append(ell('Flipper', (s * 0.18, 0.0, 0.26), (0.035, 0.08, 0.13), M['fur'], 12, 8, rot=(0, s * 0.35, 0)))
        body.append(flat_bottom(ell('Foot', (s * 0.07, -0.16, 0.02), (0.055, 0.07, 0.02), M['Beak'], 12, 6), 0.002))
    body += tag('Body', 0.19, 0.06, 0.1, M)
    hc, hr = (0, -0.01, 0.47), (0.14, 0.13, 0.12)
    head = [ell('HeadBall', hc, hr, M['fur'], 22, 12, 0.008, 5), ell('Face', (0, -0.07, 0.46), (0.1, 0.07, 0.08), M['light'], 14, 8)]
    for s in (-1, 1): head += button_eye('F', (s * 0.045, -0.135, 0.49), 0.02, M)
    head.append(ell('Beak', (0, -0.15, 0.45), (0.03, 0.045, 0.02), M['Beak'], 10, 6))
    # knitted scarf: a ring round the neck + a hanging tail, ribbed by its texture
    def knit():
        a = np.ones((64, 64, 3)) * np.array([0.8, 0.14, 0.16]); yy, xx = np.mgrid[0:64, 0:64]
        a *= (0.8 + 0.2 * np.abs(np.sin(xx / 64 * PI * 8)))[..., None]; a[(yy % 16) < 3] *= 0.8
        return np.clip(a, 0, 1)
    M['Scarf'] = tmat('ScarfKnit', knit, key='gd_knit', rough=0.95)
    sf = torus('Scarf', 0.135, 0.03, (0, 0.0, 0.37), M['Scarf'], (0, 0, 0), 24, 8); sf.scale = (1.0, 1.0, 1.5); body.append(sf)
    body.append(box('ScarfTail', (0.07, 0.025, 0.17), (0.07, -0.16, 0.29), M['Scarf'], 0.012, 2))
    finish_plush('gd_plush_penguin', body, head, (0, 0, 0.36), (0, 0, 0.58), (0, 0, 0.3))

def lion():
    global S; reset(); seed(560); S = 1.0   # 0.60
    M = mats((0.88, 0.66, 0.3), (0.98, 0.88, 0.62), 561, extra={'Pad': (0.6, 0.38, 0.2)})
    M['mane'] = tmat('Mane', lambda: fur_arr((0.84, 0.38, 0.1), 563, 256, (0.95, 0.55, 0.2), 0.25), key='gd_mane', rough=0.98)
    M['pad'] = M['Pad']
    o = dict(bc=(0, 0.02, 0.17), br=(0.19, 0.18, 0.17), hc=(0, -0.03, 0.42), hr=(0.14, 0.13, 0.13), lr=(0.07, 0.11, 0.065), lx=0.1)
    body, head = sitter(M, o)
    hc, hr = o['hc'], o['hr']
    for k in range(18):   # shaggy yarn mane round the face
        a = k * 2 * PI / 18; p = (hc[0] + 0.15 * math.cos(a), hc[1] + 0.03, hc[2] + 0.15 * math.sin(a))
        head.append(ell('ManeTuft', p, (0.065, 0.05, 0.065), M['mane'], 10, 6, 0.008, 20 + k))
    head.append(ell('HeadBall2', (hc[0], hc[1] - 0.02, hc[2]), (0.125, 0.12, 0.12), M['fur'], 18, 10))
    head += face_std(M, (hc[0], hc[1] - 0.02, hc[2]), (0.125, 0.12, 0.12), 0.02, 0.6, 0.2)
    for s in (-1, 1): head.append(ell('Ear', (s * 0.1, -0.0, 0.54), (0.04, 0.02, 0.035), M['fur'], 10, 6))
    tail = [(0, 0.17, 0.05), (0, 0.28, 0.08), (0.03, 0.33, 0.18), (0.04, 0.32, 0.26)]
    body.append(tube_s('Tail', tail, 0.016, M['fur'], 6)); body.append(ell('TailTuft', (0.04, 0.32, 0.29), (0.04, 0.04, 0.05), M['mane'], 10, 6))
    finish_plush('gd_plush_lion', body, head, (0, -0.02, 0.3), (0, 0, 0.58), (0, 0, 0.25))

def unicorn():
    global S; reset(); seed(570); S = 1.0   # 0.65 with horn
    M = mats((0.97, 0.96, 0.95), (0.99, 0.94, 0.96), 571, light_tip=(1, 1, 1), extra={'InnerEar': (0.96, 0.72, 0.82), 'Pad': (0.96, 0.8, 0.88)})
    M['pad'] = M['Pad']
    M['horn'] = metal('HornGold', (0.95, 0.75, 0.3), 0.3, 0.7)
    o = dict(bc=(0, 0.02, 0.16), br=(0.18, 0.18, 0.16), hc=(0, -0.03, 0.39), hr=(0.13, 0.13, 0.12), lr=(0.065, 0.1, 0.06), lx=0.09, belly=False)
    body, head = sitter(M, o)
    hc, hr = o['hc'], o['hr']
    head += face_std(M, hc, hr, 0.021, 0.6, 0.15, mz_col='light')
    for s in (-1, 1):
        head.append(ell('Ear', (s * 0.08, 0.0, 0.5), (0.03, 0.02, 0.05), M['fur'], 10, 6, rot=(0, s * 0.3, 0)))
        head.append(ell('EarIn', (s * 0.08, -0.012, 0.5), (0.017, 0.01, 0.035), M['InnerEar'], 8, 6, rot=(0, s * 0.3, 0)))
    horn = lth('Horn', [(0.0, 0.0), (0.03, 0.0), (0.024, 0.04), (0.018, 0.08), (0.01, 0.12), (0.0, 0.15)], M['horn'], 16, (0, -0.07, 0.48))
    horn.rotation_euler = (-0.35, 0, 0); head.append(horn)
    for k in range(4): head.append(torus('HornRidge', 0.025 - k * 0.005, 0.004, (0, -0.07 - 0.01 * k, 0.5 + 0.03 * k), M['horn'], (-0.35, 0, 0), 16, 4))
    RB = [(0.95, 0.45, 0.55), (0.98, 0.7, 0.35), (0.98, 0.92, 0.45), (0.5, 0.85, 0.6), (0.5, 0.7, 0.95), (0.72, 0.55, 0.92)]
    for k in range(9):
        c = RB[k % 6]; m = tmat(f'Mane{k % 6}', (lambda c=c: fur_arr(c, 580 + k % 6, 64, None, 0.2)), key=f'gd_umane{k % 6}', rough=0.98)
        a = 0.6 + k * 0.28; p = (0.0 + 0.02 * ((k % 2) * 2 - 1), 0.02 + 0.12 * math.sin(a) * 0.9, 0.39 + 0.13 * math.cos(a))
        head.append(ell('ManeYarn', p, (0.045, 0.04, 0.05), m, 10, 6, 0.008, 40 + k))
    tail = [(0, 0.17, 0.08), (0, 0.27, 0.12), (0.02, 0.3, 0.2)]
    for k, c in enumerate(RB[:3]):
        m = bpy.data.materials.get(f'Mane{k}'); body.append(tube_s('TailYarn', [(p[0] + 0.02 * (k - 1), p[1], p[2]) for p in tail], 0.018, m, 6))
    finish_plush('gd_plush_unicorn', body, head, (0, -0.02, 0.28), (0, 0, 0.53), (0, 0, 0.25))

def puppy():
    global S; reset(); seed(590); S = 1.0   # 0.55
    M = mats((0.95, 0.88, 0.74), (0.99, 0.96, 0.9), 591, extra={'Patch': (0.52, 0.34, 0.2), 'Pad': (0.55, 0.36, 0.22), 'Tongue': (0.95, 0.45, 0.5)})
    M['ears'] = tmat('EarFur', lambda: fur_arr((0.52, 0.34, 0.2), 593), key='gd_puppy_ear', rough=0.95)
    M['pad'] = M['Pad']
    o = dict(bc=(0, 0.02, 0.16), br=(0.18, 0.18, 0.16), hc=(0, -0.03, 0.39), hr=(0.14, 0.13, 0.12), lr=(0.065, 0.1, 0.06), lx=0.09)
    body, head = sitter(M, o)
    hc, hr = o['hc'], o['hr']
    head.append(ell('EyePatch', surf(hc, hr, 0.33, 0.18), (0.05, 0.02, 0.045), M['Patch'], 12, 8))
    head += face_std(M, hc, hr, 0.022, 0.55, 0.18)
    mc = surf(hc, hr, 0, -0.22); head.append(ell('Tongue', (0, mc[1] - 0.03, mc[2] - 0.05), (0.022, 0.01, 0.025), M['Tongue'], 8, 6))
    for s in (-1, 1):
        e = ell('Ear', (s * 0.15, 0.0, 0.36), (0.035, 0.06, 0.12), M['ears'], 12, 8, rot=(0, s * 0.25, 0)); head.append(e)
    tail = [(0, 0.17, 0.08), (0, 0.24, 0.14), (0, 0.27, 0.2)]
    body.append(tube_s('Tail', tail, 0.025, M['fur'], 8))
    finish_plush('gd_plush_puppy', body, head, (0, -0.02, 0.28), (0, 0, 0.51), (0, 0, 0.25))

def cat():
    global S; reset(); seed(600); S = 1.0   # 0.50
    def tabby():
        a = fur_arr((0.6, 0.6, 0.62), 601, 256, (0.75, 0.75, 0.78)); yy, xx = np.mgrid[0:256, 0:256] / 256
        st = (np.sin((yy + 0.04 * np.sin(xx * 12)) * PI * 14) > 0.55)
        a[st] *= 0.55; return np.clip(a, 0, 1)
    M = mats((0.6, 0.6, 0.62), (0.9, 0.9, 0.9), 601, extra={'InnerEar': (0.95, 0.7, 0.75), 'Pad': (0.95, 0.72, 0.76), 'CatEye': (0.7, 0.85, 0.3)}, fur_fn=tabby)
    M['pad'] = M['Pad']
    o = dict(bc=(0, 0.02, 0.15), br=(0.17, 0.16, 0.15), hc=(0, -0.03, 0.36), hr=(0.13, 0.12, 0.11), lr=(0.06, 0.09, 0.055), lx=0.085)
    body, head = sitter(M, o)
    hc, hr = o['hc'], o['hr']
    for s in (-1, 1): head.append(ell('EyeIris', surf(hc, hr, s * 0.34, 0.17), (0.03, 0.012, 0.028), M['CatEye'], 10, 6))
    head += face_std(M, hc, hr, 0.018, 0.55, 0.17)
    for s in (-1, 1):
        ear = prism('Ear', [(-0.05, 0.0), (0.05, 0.0), (0.0, 0.08)], 0.03, M['fur'], (s * 0.07, 0.0, 0.44)); ear.rotation_euler = (0, s * 0.25, 0); head.append(ear)
        ein = prism('EarIn', [(-0.03, 0.0), (0.03, 0.0), (0.0, 0.05)], 0.01, M['InnerEar'], (s * 0.07, -0.018, 0.45)); ein.rotation_euler = (0, s * 0.25, 0); head.append(ein)
        for k in (-1, 1): head.append(tube_s('Whisker', [(s * 0.05, -0.14, 0.33 + k * 0.01), (s * 0.15, -0.13, 0.34 + k * 0.025)], 0.002, M['thread'], 3))
    tail = [(0.05, 0.15, 0.03), (0.18, 0.12, 0.04), (0.24, 0.0, 0.06), (0.24, -0.1, 0.1)]
    body.append(tube_s('Tail', tail, 0.025, M['fur'], 8))
    finish_plush('gd_plush_cat', body, head, (0, -0.02, 0.26), (0, 0, 0.46), (0, 0, 0.22))

def turtle():
    global S; reset(); seed(610); S = 1.0   # 0.35 tall, 0.6 long
    M = mats((0.62, 0.78, 0.36), (0.8, 0.88, 0.5), 611)
    def shell():
        img = Image.new('RGB', (256, 256), (46, 120, 60)); d = ImageDraw.Draw(img)
        for j in range(5):
            for i in range(5):
                cx, cy = i * 56 + (28 if j % 2 else 0), j * 56 + 20
                pts = [(cx + 26 * math.cos(a * PI / 3), cy + 26 * math.sin(a * PI / 3)) for a in range(6)]
                d.polygon(pts, fill=(80, 160, 76), outline=(220, 200, 110)); d.line(pts + [pts[0]], fill=(222, 204, 120), width=4)
        a = np.asarray(img).astype(np.float32) / 255
        return np.clip(a * (0.9 + 0.12 * fbm(256, 612, (16, 32, 64)))[..., None], 0, 1)
    M['shell'] = tmat('ShellFelt', shell, key='gd_shell', rough=0.92)
    body = [flat_bottom(ell('Belly', (0, 0.02, 0.08), (0.22, 0.27, 0.08), M['light'], 20, 10), 0.012)]
    sh = ell('ShellDome', (0, 0.03, 0.11), (0.25, 0.3, 0.2), M['shell'], 26, 14, 0.006, 3)
    for v in sh.data.vertices:
        if v.co.z < 0.1: v.co.z = 0.1 + (v.co.z - 0.1) * 0.2
    sh.data.update(); body.append(sh)
    body.append(torus('ShellRim', 0.27, 0.025, (0, 0.03, 0.1), M['shell'], (0, 0, 0), 32, 6)); body[-1].scale = (0.95, 1.1, 1.0)
    for sx in (-1, 1):
        for sy in (-1, 1): body.append(flat_bottom(ell('Leg', (sx * 0.2, 0.03 + sy * 0.16, 0.04), (0.06, 0.06, 0.04), M['fur'], 12, 8), 0.004))
    body.append(ell('Tail', (0, 0.33, 0.05), (0.03, 0.05, 0.025), M['fur'], 8, 6))
    body += tag('Body', 0.24, 0.1, 0.06, M)
    hc, hr = (0, -0.31, 0.15), (0.09, 0.1, 0.085)
    head = [ell('HeadBall', hc, hr, M['fur'], 18, 10, 0.006, 5), rod('Neck', sc((0, -0.18, 0.1)), sc((0, -0.27, 0.13)), 0.05, M['fur'], 12)]
    for s in (-1, 1): head += button_eye('F', surf(hc, (hr[0] * 1.08, hr[1] * 1.08, hr[2] * 1.08), s * 0.6, 0.25), 0.022, M, (s * 0.5, -1, 0.1))
    smile = [(math.sin(a) * 0.04, -0.4 + 0.01 * (1 - math.cos(a)), 0.13 - 0.01 * math.cos(a)) for a in np.linspace(-1, 1, 8)]
    head.append(tube_s('Smile', smile, 0.004, M['thread'], 4))
    finish_plush('gd_plush_turtle', body, head, (0, -0.22, 0.12), (0, 0.03, 0.31), (0, 0, 0.15))

def owl():
    global S; reset(); seed(620); S = 1.0   # 0.50
    M = mats((0.48, 0.32, 0.2), (0.95, 0.66, 0.3), 621, extra={'EyeDisc': (0.99, 0.97, 0.88), 'EyeRing': (0.98, 0.78, 0.2), 'Beak': (0.96, 0.62, 0.15)})
    bc, br = (0, 0, 0.21), (0.2, 0.18, 0.21)
    body = [flat_bottom(ell('BodyBall', bc, br, M['fur'], 24, 14, 0.01, 3), 0.015)]
    body.append(ell('Belly', (0, -0.1, 0.17), (0.14, 0.1, 0.14), M['light'], 16, 10))
    for k in range(3):
        for j in range(3 - (k % 2)):
            body.append(ell('Feather', ((j - (1 - (k % 2) * 0.5)) * 0.06 + (0.03 if k % 2 else 0), -0.19, 0.12 + 0.06 * k), (0.022, 0.008, 0.016), M['fur'], 8, 4))
    for s in (-1, 1):
        body.append(ell('Wing', (s * 0.19, 0.02, 0.22), (0.04, 0.13, 0.15), M['fur'], 14, 8, rot=(0, s * 0.2, 0)))
        body.append(flat_bottom(ell('Foot', (s * 0.07, -0.16, 0.02), (0.045, 0.05, 0.02), M['Beak'], 10, 6), 0.002))
    body += tag('Body', 0.2, 0.06, 0.1, M)
    hc, hr = (0, -0.01, 0.43), (0.16, 0.14, 0.11)
    head = [ell('HeadBall', hc, hr, M['fur'], 22, 12, 0.008, 5)]
    for s in (-1, 1):
        ec = (s * 0.07, -0.13, 0.44)
        head.append(ell('EyeRing', (ec[0], ec[1] + 0.005, ec[2]), (0.07, 0.02, 0.07), M['EyeRing'], 16, 8))
        head.append(ell('EyeDisc', (ec[0], ec[1] - 0.008, ec[2]), (0.055, 0.015, 0.055), M['EyeDisc'], 16, 8))
        head += button_eye('F', (ec[0], ec[1] - 0.02, ec[2]), 0.03, M)
        tp = [(-0.04, 0.0), (0.03, 0.0), (0.03, 0.08)] if s > 0 else [(-0.03, 0.0), (0.04, 0.0), (-0.03, 0.08)]
        tuft = prism('Tuft', tp, 0.03, M['fur'], (s * 0.11, 0.0, 0.51)); tuft.rotation_euler = (0, s * -0.2, 0)
        head.append(tuft)
    head.append(ell('Beak', (0, -0.15, 0.39), (0.025, 0.02, 0.035), M['Beak'], 8, 6))
    finish_plush('gd_plush_owl', body, head, (0, 0, 0.33), (0, 0, 0.54), (0, 0, 0.25))

ALL = {'bunny': bunny, 'duck': duck, 'frog': frog, 'bear': bear, 'elephant': elephant, 'penguin': penguin, 'lion': lion,
       'unicorn': unicorn, 'puppy': puppy, 'cat': cat, 'turtle': turtle, 'owl': owl}
if __name__ == '__main__':
    for w in (sys.argv[1:] or list(ALL)): ALL[w]()
