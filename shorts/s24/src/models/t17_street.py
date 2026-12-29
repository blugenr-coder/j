# #17 "Silent After Dark": STREET DRESSING added by model review 1 (world + Hark) so the night street reads lived-in.
# Real scale (1 u = 1 m of the scene; R6 Daniel 1.95, Dad 2.45). Blender Z-up, FRONT = -Y (= +Z in three.js), origin = ground centre.
#   t17_car_a / t17_car_b / t17_car_c   parked Roblox-style cars (beveled body, glass cabin with painted pillars + roof, four
#                  wheels with tyre / rim / hub / bolts, black arches, bumpers, grille, head + tail lights, mirrors, handles,
#                  plates). a = red sedan, b = teal estate (long roof), c = cream hatch (short). ~5.2 x 2.25 x 1.9.
#   t17_quiet_sign a street sign on a post: "SHHH!" + "QUIET AFTER DARK" (the town rule as set dressing, in-world text).
# Run: python3 src/models/t17_street.py [car_a car_b car_c quiet_sign]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t15_cottages import *
import houses as HK
from PIL import Image, ImageDraw, ImageFont
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def pm(name, rgb, rough=0.5, metal=0.0, emit=None, es=0.0):
    m = mat(name, rgb, rough); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m

def text_tex(lines, W, H, bg, ink, border=None, sizes=None):
    img = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(img)
    if border: d.rectangle([6, 6, W - 7, H - 7], outline=border, width=10)
    n = len(lines); sizes = sizes or [int(H * 0.7 / n)] * n
    tot = sum(sizes) * 1.15; y = (H - tot) / 2
    for t, s in zip(lines, sizes):
        f = ImageFont.truetype(FONT, s); bb = d.textbbox((0, 0), t, font=f)
        d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y - bb[1]), t, font=f, fill=ink); y += s * 1.15
    return np.flipud(np.asarray(img).astype(np.float32) / 255).copy()   # (HK.tmat images are bottom row first)

def car(key, paint_rgb, roof_len=1.0, L=5.2, W=2.25):
    reset()
    paint = HK.tmat('CarPaint_' + key, np.ones((128, 128, 3), np.float32) * np.array(paint_rgb, np.float32) * (0.97 + 0.03 * HK.pn(128, 128, 3, 3, 31)[..., None]), 0.32)
    paint.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.25
    glass = pm('CarPane', (0.16, 0.22, 0.3), 0.08, 0.5)   # (not '*glass*': the engine lights those as windows)
    chrome = pm('Chrome', (0.78, 0.8, 0.82), 0.22, 0.85); black = pm('CarBlack', (0.05, 0.05, 0.06), 0.7)
    tyre = pm('Tyre', (0.07, 0.07, 0.075), 0.85); rim = pm('Rim', (0.72, 0.74, 0.76), 0.3, 0.7)
    head = pm('HeadLamp', (0.95, 0.93, 0.8), 0.15, 0.0, (1.0, 0.95, 0.75), 0.25)
    tail = pm('TailLamp', (0.75, 0.06, 0.05), 0.2, 0.0, (1.0, 0.1, 0.05), 0.6)
    amber = pm('Indicator', (0.95, 0.55, 0.1), 0.3)
    plate = HK.tmat('Plate', text_tex(['HSH 17'], 256, 64, (236, 232, 210), (30, 30, 40), (40, 40, 50)), 0.5)
    hl = L / 2; P = []
    # lower body: side silhouette (y, z) extruded across the width, beveled
    body = [(-hl, 0.42), (-hl, 0.88), (-hl + 0.25, 1.05), (hl - 0.2, 1.08), (hl, 0.95), (hl, 0.42), (hl - 0.15, 0.3), (-hl + 0.15, 0.3)]
    b = prism(body, -W / 2, W / 2, paint, 1.0); bv = b.modifiers.new('bv', 'BEVEL'); bv.width = 0.07; bv.segments = 3
    bpy.context.view_layer.objects.active = b; bpy.ops.object.modifier_apply(modifier='bv'); P.append(b)
    # cabin: windshield slope -> roof -> rear glass (roof_len stretches the roof toward the back: estate / hatch)
    f0, f1 = -hl + 1.35, -hl + 2.15; r1 = f1 + 1.55 * roof_len; r0 = min(hl - 0.15, r1 + (0.55 if roof_len >= 1.2 else 0.75))
    zt, zb = 1.82, 1.04; cw = W - 0.24
    cab = [(f0, zb), (f1, zt - 0.02), (r1, zt - 0.02), (r0, zb)]
    P.append(prism(cab, -cw / 2, cw / 2, glass, 1.0))
    P.append(bx((cw + 0.04, r1 - f1 + 0.16, 0.08), (0, (f1 + r1) / 2, zt + 0.0), paint, 0.035))     # the roof
    # pillars (A, B, C) on both sides
    for sx in (-1, 1):
        x = sx * (cw / 2 + 0.005)
        P.append(rod((x, f0 + 0.04, zb + 0.02), (x, f1 + 0.03, zt - 0.02), 0.055, paint))
        P.append(rod((x, r1 - 0.03, zt - 0.02), (x, r0 - 0.04, zb + 0.02), 0.075, paint))
        bm = (f1 + r1) / 2 - 0.1; P.append(bx((0.06, 0.13, zt - zb), (x, bm, (zt + zb) / 2), paint, 0.02))
        if roof_len >= 1.2: P.append(bx((0.06, 0.11, zt - zb), (x, bm + 1.05, (zt + zb) / 2), paint, 0.02))
        P.append(bx((0.04, r0 - f0 - 0.1, 0.05), (x, (f0 + r0) / 2, zb + 0.03), chrome, 0.01))        # window sill trim
        # door seams + handles + mirror
        for yy in (f1 - 0.15, bm + 0.05, r1 - 0.05):
            P.append(bx((0.015, 0.025, 0.58), (sx * (W / 2 + 0.003), yy, 0.72), black))
        for yy in (bm - 0.35, r1 - 0.35): P.append(bx((0.04, 0.22, 0.05), (sx * (W / 2 + 0.02), yy, 0.93), chrome, 0.015))
        P.append(bx((0.22, 0.12, 0.14), (sx * (W / 2 + 0.1), f1 - 0.05, 1.15), paint, 0.03))
        P.append(bx((0.02, 0.1, 0.1), (sx * (W / 2 + 0.215), f1 - 0.05, 1.15), glass))
        P.append(bx((0.03, L - 0.8, 0.07), (sx * (W / 2 + 0.01), 0.0, 0.52), black, 0.015))           # rocker / rub strip
    # wheels: tyre + rim + hub + bolts, black arches on the panels
    for wy in (-hl + 1.0, hl - 1.05):
        for sx in (-1, 1):
            cx = sx * (W / 2 - 0.13)
            P.append(cyl('arch', 0.52, 0.02, (sx * (W / 2 + 0.006), wy, 0.44), black, 32, (0, PI / 2, 0)))
            P.append(cyl('tyre', 0.43, 0.32, (cx, wy, 0.43), tyre, 32, (0, PI / 2, 0), 0.04))
            P.append(cyl('rim', 0.27, 0.05, (cx + sx * 0.15, wy, 0.43), rim, 24, (0, PI / 2, 0), 0.01))
            P.append(cyl('hub', 0.09, 0.07, (cx + sx * 0.18, wy, 0.43), chrome, 16, (0, PI / 2, 0)))
            for k in range(5):
                a = 2 * PI * k / 5
                P.append(cyl('bolt', 0.022, 0.06, (cx + sx * 0.18, wy + 0.16 * math.cos(a), 0.43 + 0.16 * math.sin(a)), black, 8, (0, PI / 2, 0)))
    # front: grille, lamps, bumper, plate | back: tail lamps, bumper, plate
    P.append(bx((W * 0.48, 0.05, 0.22), (0, -hl - 0.005, 0.72), black, 0.02))
    for k in range(4): P.append(bx((W * 0.46, 0.03, 0.02), (0, -hl - 0.03, 0.64 + k * 0.055), chrome))
    for sx in (-1, 1):
        P.append(bx((0.42, 0.06, 0.2), (sx * (W / 2 - 0.34), -hl - 0.01, 0.76), head, 0.03))
        P.append(bx((0.16, 0.05, 0.09), (sx * (W / 2 - 0.15), -hl - 0.01, 0.58), amber, 0.02))
        P.append(bx((0.42, 0.06, 0.18), (sx * (W / 2 - 0.3), hl + 0.01, 0.8), tail, 0.03))
    for s in (-1, 1): P.append(bx((W + 0.06, 0.16, 0.16), (0, s * (hl + 0.04), 0.42), chrome, 0.05))
    for s in (-1, 1):
        q = bx((0.6, 0.02, 0.15), (0, s * (hl + 0.13), 0.56), plate); uvp(q, 1.0)
        me = q.data; uvl = me.uv_layers.active.data
        for poly in me.polygons:
            for li in poly.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co; uvl[li].uv = ((v.x / 0.6 + 0.5) * (-s), v.z / 0.15 - 3.23)
        P.append(q)
    join(P, 'Car'); done('t17_car_' + key)

def quiet_sign():
    reset()
    post = pm('SignPost', (0.35, 0.37, 0.4), 0.5, 0.6); black = pm('SignBlack', (0.08, 0.08, 0.09), 0.6)
    face = HK.tmat('QuietFace', text_tex(['SHHH!', 'QUIET', 'AFTER DARK'], 384, 512, (28, 52, 110), (245, 245, 235), (245, 245, 235), [96, 84, 50]), 0.45)
    P = [cyl('post', 0.05, 2.9, (0, 0, 1.45), post, 16), cyl('cap', 0.065, 0.06, (0, 0, 2.93), black, 16),
         cyl('foot', 0.12, 0.06, (0, 0, 0.03), black, 16)]
    w, h = 0.72, 0.96
    back = bx((w + 0.04, 0.03, h + 0.04), (0, -0.075, 2.25), post, 0.012); P.append(back)
    q = bx((w, 0.01, h), (0, -0.095, 2.25), face)   # in FRONT of the post (front = -Y)
    me = q.data; uvl = me.uv_layers.active.data
    for poly in me.polygons:
        for li in poly.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co; uvl[li].uv = (v.x / w + 0.5, (v.z - 2.25) / h + 0.5)
    P.append(q)
    for z in (1.9, 2.6): P.append(bx((0.14, 0.06, 0.05), (0, -0.035, z), black))
    join(P, 'QuietSign'); done('t17_quiet_sign')

def car_a(): car('a', (0.72, 0.12, 0.1))
def car_b(): car('b', (0.12, 0.45, 0.48), roof_len=1.45)
def car_c(): car('c', (0.9, 0.84, 0.66), roof_len=0.8, L=4.6)

if __name__ == '__main__':
    for k in (sys.argv[1:] or ['car_a', 'car_b', 'car_c', 'quiet_sign']): globals()[k]()
