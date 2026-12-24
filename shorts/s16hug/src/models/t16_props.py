# #16 "Hug Before Midnight": small hand props (design part, docs/ASSETS.md P1-P3). Lake / s7 kit (cwkit), bevelled, textured.
#   t16_mitten   Mia's PINK MITTEN: a knitted mitten (rib-knit texture, material 'MittenPink'), thumb, a ribbed cuff (material
#                'MittenCuff', paler pink) and a white pom-pom on a short cord. Child size: 0.34 long. Origin = the cuff opening centre;
#                the fingers point down -Z (Blender) = three -Y, palm faces -Y (three +Z). Node 'MittenTip' = fingertip end.
#   t16_phone    a smartphone 0.16 x 0.32 x 0.022: dark case, a lit screen (material 'Screen'), camera bump. Origin = its centre.
#   t16_tp_roll  a toilet paper roll (core + 9 sheets wound) with a 0.9 trailing ribbon of sheets that curls down (perforations in
#                the texture). Origin = the roll centre, roll axis along X; the ribbon hangs down -Z (three -Y) toward -Y.
# Run:  cd /home/user/j/shorts/s16hug && python3 src/models/t16_props.py [mitten phone tp]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *

def knit_arr(base, seed_, size=256, ribs=16):
    rng = np.random.default_rng(seed_); a = np.zeros((size, size, 3), np.float32) + np.array(base, np.float32)
    x = np.arange(size)[None, :] / size; y = np.arange(size)[:, None] / size
    # V stitches: columns of chevrons
    col = (x * ribs) % 1.0; row = (y * ribs * 1.6 + np.abs(col - 0.5) * 0.9) % 1.0
    sh = 0.82 + 0.18 * np.sin(row * 2 * PI) * 0.5 + 0.1 * np.cos(col * 2 * PI)
    a *= sh[..., None]
    a *= (0.94 + 0.06 * rng.random((size, size)))[..., None]
    return np.clip(a, 0, 1)

def build_mitten():
    reset(); seed(161)
    pink = tmat('MittenPink', lambda: knit_arr((0.98, 0.42, 0.66), 3), key='t16_knit_pink', rough=0.95)
    cuffm = tmat('MittenCuff', lambda: knit_arr((1.0, 0.72, 0.84), 4, 256, 28), key='t16_knit_cuff', rough=0.95)
    white = pmat('PomWhite', (0.97, 0.96, 0.95), 0.95)
    P = []
    body = blob('MitBody', 0.1, (0, 0, -0.17), pink, scale=(1.0, 0.55, 1.75), seg=20, rings=14); uvbox(body, 6.0); P.append(body)
    th = blob('MitThumb', 0.045, (0.085, -0.01, -0.13), pink, scale=(1.0, 0.85, 1.9), seg=12, rings=8, rot=(0, 0.55, 0)); uvbox(th, 6.0); P.append(th)
    cuff = cyl('MitCuff', 0.088, 0.1, (0, 0, -0.03), cuffm, 24); uvbox(cuff, 6.0); cuff.scale = (1.0, 0.62, 1.0); P.append(cuff)
    for k in range(3): P.append(torus('MitRib', 0.088, 0.012, (0, 0, -0.06 + k * 0.03), cuffm, (0, 0, 0), 24, 6))
    for o in P[-3:]: o.scale = (1.0, 0.62, 1.0)
    P.append(rod('PomCord', (0.05, 0.0, -0.01), (0.09, 0.0, 0.07), 0.007, white, 6))
    pom = ico('Pom', 0.035, (0.095, 0.0, 0.09), white, sub=2); noisy(pom, 0.006, 2, 40); P.append(pom)
    o = joinp('Mitten', P)
    add_empty('MittenTip', (0, 0, -0.34))
    finish('t16_mitten')

def build_phone():
    reset(); seed(162)
    case = pmat('PhoneCase', (0.08, 0.09, 0.12), 0.4, 0.2)
    def scr():
        W, Hh = 128, 256; img = Image.new('RGB', (W, Hh), (30, 60, 120)); d = ImageDraw.Draw(img)
        for y in range(Hh): d.line([(0, y), (W, y)], fill=(int(40 + 60 * y / Hh), int(70 + 40 * y / Hh), int(150 - 30 * y / Hh)))
        for k in range(4):
            for j in range(4): d.rounded_rectangle((12 + j * 28, 40 + k * 34, 34 + j * 28, 62 + k * 34), 5, fill=[(250, 200, 80), (120, 220, 140), (240, 110, 120), (130, 180, 250)][(j + k) % 4])
        d.rounded_rectangle((40, 6, 88, 14), 4, fill=(10, 10, 14)); return np.asarray(img).astype(np.float32) / 255
    sm = tmat('Screen', scr, key='t16_phone_screen', rough=0.2)
    b = sm.node_tree.nodes['Principled BSDF']; t_ = [n for n in sm.node_tree.nodes if n.type == 'TEX_IMAGE'][0]
    sm.node_tree.links.new(t_.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.2
    P = [box('PhoneBody', (0.16, 0.022, 0.32), (0, 0, 0), case, 0.01, 3)]
    sc_ = panel = decal('PhoneScreen', [(-0.07, -0.145), (0.07, -0.145), (0.07, 0.145), (-0.07, 0.145)], sm, (0, 0, 0))
    sc_.rotation_euler = (PI / 2, 0, 0); sc_.location = (0, -0.0115, 0); P.append(sc_)
    P.append(box('CamBump', (0.05, 0.008, 0.05), (-0.04, 0.014, 0.11), case, 0.005, 2))
    joinp('Phone', P); finish('t16_phone')

def build_tp():
    reset(); seed(163)
    def paper():
        W, Hh = 256, 512; a = np.ones((Hh, W, 3), np.float32) * np.array([0.97, 0.96, 0.93], np.float32)
        for k in range(1, 6): a[int(k * Hh / 6) - 1:int(k * Hh / 6) + 1, ::6] *= 0.82   # perforations
        rng = np.random.default_rng(3); a *= (0.96 + 0.04 * rng.random((Hh, W)))[..., None]
        # quilted dots
        yy, xx = np.mgrid[0:Hh, 0:W]; a *= (0.97 + 0.03 * np.sin(xx * 0.4) * np.sin(yy * 0.4))[..., None]; return a
    pm = tmat('Paper', paper, key='t16_tp', rough=0.95)
    core = pmat('Cardboard', (0.62, 0.46, 0.3), 0.9)
    P = []
    roll = cyl('Roll', 0.06, 0.11, (0, 0, 0), pm, 32, (0, PI / 2, 0)); uvbox(roll, 4.0); P.append(roll)
    hole = cyl('Core', 0.022, 0.112, (0, 0, 0), core, 16, (0, PI / 2, 0)); P.append(hole)
    # the trailing ribbon: a strip leaving the roll's front bottom, curling down and swinging out (a pinned curve, 24 segments)
    me = bpy.data.meshes.new('Ribbon'); vs = []; fs = []; N = 24; Lr = 0.95
    for k in range(N + 1):
        u = k / N; s = u * Lr
        y = -0.06 - 0.12 * math.sin(u * 2.2) - 0.05 * u; z = -0.02 - s * 0.82 + 0.04 * math.sin(u * 7.0)
        tw = 0.25 * math.sin(u * 4.0)
        for sx in (-0.05, 0.05): vs.append((sx * math.cos(tw), y + sx * math.sin(tw) * 0.3, z))
        if k: i = 2 * k; fs.append((i - 2, i - 1, i + 1, i))
    me.from_pydata(vs, [], fs); me.update()
    uvl = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index; uvl.data[li].uv = ((vi % 2), (vi // 2) / N * 2.0)
    rb = bpy.data.objects.new('Ribbon', me); bpy.context.collection.objects.link(rb); rb.data.materials.append(pm)
    sol = rb.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.004
    bpy.context.view_layer.objects.active = rb; rb.select_set(True); bpy.ops.object.modifier_apply(modifier='sol')
    P.append(rb)
    joinp('ToiletPaper', P); finish('t16_tp_roll')

if __name__ == '__main__':
    want = sys.argv[1:] or ['mitten', 'phone', 'tp']
    for w in want: {'mitten': build_mitten, 'phone': build_phone, 'tp': build_tp}[w]()
