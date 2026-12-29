# #24 "Get To The Bank": THE ICE-CREAM TRUCK (world part, review 0). Real scale (1 u = 1 m). Blender Z-up, NOSE = -Y (= three +Z),
# STREET SIDE = -X (it parks at the east kerb, nose downhill), origin = the ground between the axles (three: the same as the old
# truck24 three.js block: wheels at three z +2.1 / -2.3, x +-1.15).
#   Truck24Body  ONE mesh (every painted / chrome / glass panel of the body, finely cut so it can dent) with a SHAPE KEY 'Crush'
#                (-> a glTF morph target): ONE huge HORN-SHAPED DENT punched into the street side (a ridged spiral imprint of the
#                Ram's curled horn over a broad bowl), the serving-box roof caved down over it, the box bulging out on the kerb
#                side, the street side sagging. morphTargetInfluences[0] = 0 is the SHINY pre-crush truck (28's flash), 1 =
#                crushed flat (as parked, 10 / 23).
#   Wheel{FL,FR,BL,BR}  tyre (tread texture) + chrome hubcap + lug nuts, own nodes (the acts may splay / flatten them).
#   Cone24       the giant cone sign on the roof (waffle cone, pink scoop with a drip, a cherry): its own node (knocked over by the
#                crush in three.js, as before).
#   Chrome24     (empty) the centre of the street-side CHROME PANEL's outer face (x -1.31): world24 puts the mirror there.
# Run: python3 src/models/t24_truck.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_mtn_kit import *
import t14_mtn_kit as MK
from mathutils import Vector, Matrix
PI = math.pi
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def sel(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def apply(o): sel(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
def smooth(o, ang=35): sel(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
def bevel_mod(o, w, segs=3, ang=30):
    md = o.modifiers.new('bv', 'BEVEL'); md.width = w; md.segments = segs; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(ang)
    sel(o); bpy.ops.object.modifier_apply(modifier='bv')
def grid_cut(o, step=0.12):
    """cut the mesh into a grid (bisect planes every `step` on x, y, z) so a smooth displacement field can dent its flat faces"""
    bm = bmesh.new(); bm.from_mesh(o.data)
    lo = [min(v.co[i] for v in bm.verts) for i in range(3)]; hi = [max(v.co[i] for v in bm.verts) for i in range(3)]
    for ax in range(3):
        n = int((hi[ax] - lo[ax]) / step)
        for k in range(1, n + 1):
            c = lo[ax] + k * (hi[ax] - lo[ax]) / (n + 1); no = [0, 0, 0]; no[ax] = 1; co = [0, 0, 0]; co[ax] = c
            g = bm.verts[:] + bm.edges[:] + bm.faces[:]
            bmesh.ops.bisect_plane(bm, geom=g, plane_co=co, plane_no=no)
    bm.to_mesh(o.data); bm.free(); o.data.update()
def uv_box(o, k=1.0): MK.box_uv(o, k)
def rbox(name, x0, x1, y0, y1, z0, z1, m, bev=0.08, step=0.12, segs=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    o.scale = (x1 - x0, y1 - y0, z1 - z0); apply(o); o.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); apply(o)
    bev = min(bev, 0.35 * min(x1 - x0, y1 - y0, z1 - z0))   # (a bevel wider than half the thinnest side folds the faces: zero normals)
    if bev > 0.004: bevel_mod(o, bev, segs)
    if step: grid_cut(o, step)
    uv_box(o); o.data.materials.append(m); return o
def prof_x(name, pts, x0, x1, m, bev=0.08, step=0.12):
    """a side profile (y, z) extruded along x from x0 to x1"""
    bm = bmesh.new(); vs = [bm.verts.new((x0, y, z)) for (y, z) in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); nv = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=nv, vec=(x1 - x0, 0, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if bev: bevel_mod(o, bev)
    if step: grid_cut(o, step)
    uv_box(o); o.data.materials.append(m); return o
def plane_x(name, x, y0, y1, z0, z1, m, flip=False, step=0.12):
    """a decal quad in the x = const plane, facing -x (street side) or +x (flip), UV 0..1 across it (u along +y for -x... reads
    right from outside)"""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    if not flip: co = [(x, y1, z0), (x, y0, z0), (x, y0, z1), (x, y1, z1)]; uvs = [(0, 0), (1, 0), (1, 1), (0, 1)]
    else: co = [(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)]; uvs = [(0, 0), (1, 0), (1, 1), (0, 1)]
    vs = [bm.verts.new(c) for c in co]; f = bm.faces.new(vs)
    for l, t in zip(f.loops, uvs): l[uv].uv = t
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if step:   # subdivide (keeps the UVs interpolated)
        bm = bmesh.new(); bm.from_mesh(o.data); nu = max(1, int(abs(y1 - y0) / step)); nz = max(1, int(abs(z1 - z0) / step))
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=max(nu, nz), use_grid_fill=True); bm.to_mesh(o.data); bm.free()
    o.data.materials.append(m); return o
def plane_y(name, y, x0, x1, z0, z1, m, facing=-1, step=0.12):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    if facing < 0: co = [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]
    else: co = [(x1, y, z0), (x0, y, z0), (x0, y, z1), (x1, y, z1)]
    vs = [bm.verts.new(c) for c in co]; f = bm.faces.new(vs)
    for l, t in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]): l[uv].uv = t
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if step:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=max(1, int(max(abs(x1 - x0), abs(z1 - z0)) / step)), use_grid_fill=True); bm.to_mesh(o.data); bm.free()
    o.data.materials.append(m); return o
def cylY(name, r, y0, y1, x, z, m, verts=24, bev=0.0, step=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=abs(y1 - y0), location=(0, 0, 0)); o = bpy.context.object; o.name = name
    o.rotation_euler = (PI / 2, 0, 0); apply(o); o.location = (x, (y0 + y1) / 2, z); apply(o)
    if bev: bevel_mod(o, bev, 2)
    if step: grid_cut(o, step)
    smooth(o, 40); uv_box(o); o.data.materials.append(m); return o
def cylX(name, r, x0, x1, y, z, m, verts=24, bev=0.0, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=abs(x1 - x0), location=(0, 0, 0))
    else: bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=abs(x1 - x0), location=(0, 0, 0))
    o = bpy.context.object; o.name = name; o.rotation_euler = (0, PI / 2, 0); apply(o); o.location = ((x0 + x1) / 2, y, z); apply(o)
    if bev: bevel_mod(o, bev, 2)
    smooth(o, 40); uv_box(o); o.data.materials.append(m); return o
def sph(name, r, loc, m, scale=(1, 1, 1), seg=20, ring=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    o.scale = scale; apply(o); o.location = loc; apply(o); smooth(o, 60); o.data.materials.append(m); return o
def tor(name, R, r, loc, m, rot=(0, 0, 0), maj=28, mn=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=maj, minor_segments=mn, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    o.rotation_euler = rot; apply(o); o.location = loc; apply(o); smooth(o, 60); o.data.materials.append(m); return o
def lathe(name, prof, m, segs=28, axis='X', loc=(0, 0, 0)):
    """revolve a (radius, height) profile about the local Z axis, then lay that axis along X (wheels)"""
    bm = bmesh.new(); rings = []
    for k in range(segs):
        a = k / segs * 2 * PI; rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), h)) for (r, h) in prof])
    for k in range(segs):
        A, B = rings[k], rings[(k + 1) % segs]
        for i in range(len(prof) - 1): bm.faces.new((A[i], B[i], B[i + 1], A[i + 1]))
    for ring_i in (0, len(prof) - 1):
        if prof[ring_i][0] > 1e-4: bm.faces.new([rings[k][ring_i] for k in range(segs)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if axis == 'X': o.rotation_euler = (0, PI / 2, 0); apply(o)
    o.location = loc; apply(o); smooth(o, 50); o.data.materials.append(m)
    # cylindrical UVs: u round, v along the axis
    bm = bmesh.new(); bm.from_mesh(o.data); uv = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for l in f.loops:
            p = l.vert.co - Vector(loc); l[uv].uv = ((math.atan2(p.z, p.y) / (2 * PI)) % 1.0, p.x * 2 + 0.5)
    bm.to_mesh(o.data); bm.free(); return o
def join(name, obs):
    obs = [o for o in obs if o is not None]; bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = name; return o

# ------------------------------------------------------------------------------------------------ textures
def img_arr(img): return np.asarray(img.convert('RGB'), np.float32) / 255.0
def pink_paint(n=512, seed=1):
    """pastel pink body paint with a soft cream band, a mint pin-stripe and painted SPRINKLES (tileable-ish on the box sides)"""
    b = np.array([0.96, 0.70, 0.78]); nz = fbm(n, seed, (8, 16)); col = b[None, None] * (0.97 + 0.05 * nz[..., None])
    img = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img); r = np.random.default_rng(seed)
    pal = [(250, 250, 240), (120, 200, 170), (250, 210, 90), (140, 170, 240), (240, 110, 130)]
    for _ in range(140):
        x, y, a = r.random() * n, r.random() * n, r.random() * PI; L = 9; c = pal[r.integers(len(pal))]
        d.line([(x, y), (x + L * math.cos(a), y + L * math.sin(a))], fill=c, width=4)
    return img_arr(img.filter(ImageFilter.GaussianBlur(0.6)))
def mint_paint(n=256, seed=2):
    b = np.array([0.66, 0.89, 0.80]); return b[None, None] * (0.97 + 0.05 * fbm(n, seed, (8, 16))[..., None])
def sign_tex(text, w=1024, h=220, bg=(255, 244, 248), fg=(208, 69, 122), rim=(122, 200, 176)):
    img = Image.new('RGB', (w, h), bg); d = ImageDraw.Draw(img); d.rounded_rectangle([6, 6, w - 7, h - 7], 40, outline=rim, width=14)
    f = ImageFont.truetype(FONT, int(h * 0.62)); tw = d.textlength(text, font=f)
    d.text(((w - tw) / 2 + 4, h * 0.14 + 4), text, fill=(150, 40, 80), font=f); d.text(((w - tw) / 2, h * 0.14), text, fill=fg, font=f)
    return img_arr(img)
def menu_tex(w=512, h=512):
    """the hatch-side menu board: painted cones + lollies (pictures only, no words to misspell)"""
    img = Image.new('RGB', (w, h), (250, 246, 236)); d = ImageDraw.Draw(img); d.rounded_rectangle([8, 8, w - 9, h - 9], 30, outline=(122, 200, 176), width=12)
    cols = [(248, 180, 200), (250, 240, 200), (160, 110, 80), (170, 220, 190)]
    for i in range(2):
        for j in range(2):
            cx, cy = 140 + j * 230, 140 + i * 230; d.polygon([(cx - 45, cy), (cx + 45, cy), (cx, cy + 110)], fill=(214, 160, 88), outline=(168, 112, 48))
            for k in range(4): d.line([(cx - 40 + k * 22, cy), (cx - 10 + k * 8, cy + 90)], fill=(168, 112, 48), width=3)
            d.ellipse([cx - 52, cy - 80, cx + 52, cy + 18], fill=cols[(i * 2 + j) % 4], outline=(180, 120, 130), width=3)
            d.ellipse([cx - 10, cy - 100, cx + 10, cy - 78], fill=(220, 40, 60))
    return img_arr(img)
def stripes(n=256, k=8, a=(0.92, 0.30, 0.42), b=(0.99, 0.96, 0.94)):
    x = np.arange(n)[None, :] / n; s = ((x * k) % 1.0) < 0.5; A, B = np.array(a), np.array(b)
    col = np.where(s[..., None], A[None, None], B[None, None]); return np.repeat(col, n, axis=0)
def tread(n=256):
    y, x = np.mgrid[0:n, 0:n] / n; base = 0.10 + 0.03 * fbm(n, 9, (16, 32))
    g = ((np.abs(((x * 24) + 0.3 * np.sign(y - 0.5) * (y - 0.5) * 8) % 1.0 - 0.5) < 0.12) & (np.abs(y - 0.5) < 0.38)) * 0.05
    col = (base - g)[..., None] * np.ones(3)[None, None]; return np.clip(col, 0, 1)
def waffle(n=128):
    y, x = np.mgrid[0:n, 0:n] / n; base = np.array([0.85, 0.63, 0.35])
    l = (np.abs(((x + y) * 6) % 1 - 0.5) < 0.06) | (np.abs(((x - y) * 6) % 1 - 0.5) < 0.06)
    return base[None, None] * (1 - 0.28 * l[..., None])

# ================================================================================================ THE TRUCK
def truck():
    MK.reset()
    PINK = tmat('Truck24_pink', pink_paint(), 0.45); MINT = tmat('Truck24_mint', mint_paint(), 0.5); CREAM = M_('Truck24_cream', (0.98, 0.94, 0.86), 0.5)
    CHR = pmat('Truck24_chrome', (0.92, 0.93, 0.95), 0.12, 1.0); GLASS = pmat('Truck24_glass', (0.10, 0.14, 0.20), 0.08, 0.4)
    DARK = M_('Truck24_dark', (0.10, 0.09, 0.10), 0.8); INSIDE = M_('Truck24_inside', (0.30, 0.22, 0.26), 0.9)
    SIGN = tmat('Truck24_sign', sign_tex('ICE CREAM'), 0.5); MENU = tmat('Truck24_menu', menu_tex(), 0.6)
    AWN = tmat('Truck24_awning', stripes(), 0.7); TYRE = tmat('Truck24_tyre', tread(), 0.9); TAIL = M_('Truck24_tail', (0.85, 0.12, 0.12), 0.3)
    LAMP = pmat('Truck24_lamp', (1.0, 0.97, 0.85), 0.2); WAF = tmat('Truck24_waffle', waffle(), 0.8); SCOOP = M_('Truck24_scoop', (0.97, 0.72, 0.82), 0.55)
    CHERRY = M_('Truck24_cherry', (0.80, 0.08, 0.14), 0.3)
    lm = LAMP.node_tree.nodes['Principled BSDF']; lm.inputs['Emission Color'].default_value = (1, 0.95, 0.8, 1); lm.inputs['Emission Strength'].default_value = 0.6
    body = []
    YB0, YB1 = -1.25, 3.2          # the serving box (y), x +-1.25, z 0.78 .. 3.35
    # the cream lower body (z 0.42 .. 1.25) with the two WHEEL-ARCH notches cut out of its side profile
    sk = [(-3.3, 0.42)]
    for yc in (-2.1, 2.3):
        sk += [(yc - 0.64, 0.42), (yc - 0.64, 0.53)] + [(yc - 0.64 * math.cos(PI * k / 10), 0.53 + 0.64 * math.sin(PI * k / 10)) for k in range(1, 10)] + [(yc + 0.64, 0.53), (yc + 0.64, 0.42)]
    sk += [(3.25, 0.42), (3.25, 1.25), (-3.3, 1.25)]
    body.append(prof_x('Skirt', sk[::-1], -1.3, 1.3, CREAM, 0.06))
    body.append(rbox('Box', -1.25, 1.25, YB0, YB1, 1.2, 3.35, PINK, 0.22))
    body.append(rbox('RoofTrim', -1.32, 1.32, YB0 - 0.05, YB1 + 0.05, 3.3, 3.55, MINT, 0.08))
    cab = prof_x('Cab', [(-1.2, 1.2), (-3.22, 1.2), (-3.28, 1.6), (-2.95, 1.78), (-2.45, 2.72), (-1.15, 2.76)], -1.2, 1.2, MINT, 0.14)
    body.append(cab)
    # windscreen (on the slope), side windows, door seams + handles, the grille, headlights, indicator lamps, mirrors
    ws = bpy.data.meshes.new('Wind'); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    q = [bm.verts.new(c) for c in [(-1.0, -2.97, 1.86), (1.0, -2.97, 1.86), (1.0, -2.5, 2.62), (-1.0, -2.5, 2.62)]]
    for v in q: v.co += Vector((0, -0.03, 0.015))
    bm.faces.new(q); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=6, use_grid_fill=True); bm.to_mesh(ws); bm.free(); wo = bpy.data.objects.new('Wind', ws); bpy.context.collection.objects.link(wo); wo.data.materials.append(GLASS); body.append(wo)
    for sx in (-1, 1):
        body.append(plane_x('SideWin', sx * 1.215, -2.55, -1.45, 1.75, 2.55, GLASS, flip=sx > 0))
        body.append(rbox('DoorSeam', sx * 1.2 - 0.01, sx * 1.2 + 0.01, -2.62, -2.6, 1.25, 2.6, DARK, 0.0, 0.12) if sx < 0 else rbox('DoorSeamR', 1.19, 1.21, -2.62, -2.6, 1.25, 2.6, DARK, 0.0, 0.12))
        body.append(rbox('Handle', sx * 1.22 - 0.04, sx * 1.22 + 0.04, -1.75, -1.5, 1.55, 1.62, CHR, 0.02, 0))
        mirror_arm = rbox('MirArm', sx * 1.2 - 0.04 + sx * 0.12, sx * 1.2 + 0.04 + sx * 0.12, -2.62, -2.55, 2.05, 2.1, DARK, 0.0, 0); body.append(mirror_arm)
        body.append(rbox('Mirror', sx * 1.42 - 0.06, sx * 1.42 + 0.06, -2.64, -2.5, 1.9, 2.3, DARK, 0.03, 0))
        body.append(cylY('Head', 0.2, -3.33, -3.26, sx * 0.78, 1.34, LAMP, 20))
        body.append(tor('HeadRing', 0.21, 0.035, (sx * 0.78, -3.32, 1.34), CHR, rot=(PI / 2, 0, 0)))
        body.append(rbox('Indic', sx * 1.05 - 0.09, sx * 1.05 + 0.09, -3.31, -3.25, 1.1, 1.2, M_('Truck24_amber', (1.0, 0.65, 0.15), 0.3), 0.02, 0))
        body.append(rbox('Tail', sx * 1.0 - 0.12, sx * 1.0 + 0.12, 3.24, 3.3, 0.92, 1.18, TAIL, 0.03, 0))
    for k in range(5): body.append(rbox('Grille', -0.5, 0.5, -3.36, -3.29, 0.98 + k * 0.07, 1.02 + k * 0.07, CHR, 0.01, 0))
    body.append(rbox('BumperF', -1.38, 1.38, -3.52, -3.28, 0.55, 0.85, CHR, 0.1, 0.25))
    body.append(rbox('BumperR', -1.38, 1.38, 3.22, 3.45, 0.55, 0.85, CHR, 0.1, 0.25))
    # wheel arches: cream fender flares on both sides over each wheel
    for (y, sx) in [(-2.1, -1), (-2.1, 1), (2.3, -1), (2.3, 1)]:
        bm = bmesh.new(); vs_o, vs_i = [], []
        for k in range(13):
            a = PI * k / 12; vs_o.append(bm.verts.new((sx * 1.36, y + 0.76 * math.cos(a), 0.53 + 0.76 * math.sin(a)))); vs_i.append(bm.verts.new((sx * 1.36, y + 0.64 * math.cos(a), 0.53 + 0.64 * math.sin(a))))
        for k in range(12): bm.faces.new((vs_o[k], vs_o[k + 1], vs_i[k + 1], vs_i[k]))
        r = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); nv = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
        bmesh.ops.translate(bm, verts=nv, vec=(-sx * 0.1, 0, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        me = bpy.data.meshes.new('Arch'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('Arch', me); bpy.context.collection.objects.link(o); o.data.materials.append(CREAM); uv_box(o); body.append(o)
    # the dark wheel wells (so the arches read as cut-outs): thin dark half discs just inside the skirt
    for (y, sx) in [(-2.1, -1), (-2.1, 1), (2.3, -1), (2.3, 1)]:
        bm = bmesh.new(); c = bm.verts.new((sx * 0.86, y, 0.53)); rim = [bm.verts.new((sx * 0.86, y + 0.66 * math.cos(PI * k / 12), 0.53 + 0.66 * math.sin(PI * k / 12))) for k in range(13)]
        for k in range(12): bm.faces.new((c, rim[k + 1], rim[k]) if sx < 0 else (c, rim[k], rim[k + 1]))
        me = bpy.data.meshes.new('Well'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('Well', me); bpy.context.collection.objects.link(o); o.data.materials.append(DARK); body.append(o)
    # STREET side (-x): the CHROME PANEL (1.5 x 3.4, its outer face x -1.31) + the ICE CREAM sign under it
    body.append(rbox('ChromePanel', -1.31, -1.26, -0.55, 2.75, 1.72, 3.12, CHR, 0.03, 0.12))
    body.append(plane_x('SignL', -1.275, YB0 + 0.2, YB1 - 0.2, 1.27, 1.62, SIGN, flip=False))
    # KERB side (+x): the serving hatch (dark opening + an inside counter), the propped striped flap, the menu board
    body.append(plane_x('Hatch', 1.255, -0.4, 1.6, 1.75, 2.85, INSIDE, flip=True))
    body.append(rbox('Counter', 1.2, 1.55, -0.45, 1.65, 1.62, 1.72, CREAM, 0.03, 0.12))
    for k in range(5): body.append(rbox('Sweet', 1.15, 1.2, -0.2 + k * 0.38, 0.05 + k * 0.38, 1.85, 2.15, [SCOOP, MENU, CREAM, SCOOP, MINT][k], 0.03, 0))
    fl = plane_x('Flap', 0, -0.45, 1.65, 0, 0.75, AWN, flip=True); fl.rotation_euler = (0, -0.95, 0); apply(fl); fl.location = (1.27, 0, 2.95); apply(fl); body.append(fl)
    for yy in (-0.4, 1.6): body.append(rbox('Strut', 1.25, 1.85, yy - 0.02, yy + 0.02, 2.93, 2.97, CHR, 0.0, 0))
    body.append(plane_x('Menu', 1.256, 1.85, 2.9, 1.7, 2.85, MENU, flip=True))
    body.append(plane_y('Rear', YB1 + 0.005, -0.9, 0.9, 1.6, 3.0, MENU, facing=1))
    # a cab-roof loudspeaker
    body.append(cylX('SpkBase', 0.06, -0.15, 0.15, -2.0, 2.82, DARK, 10))
    for sx in (-1, 1): body.append(cylX('Spk', 0.05, 0, sx * 0.42, -2.0, 2.9, CHR, 16, r2=0.2) if sx > 0 else cylX('SpkL', 0.2, -0.42, 0, -2.0, 2.9, CHR, 16, r2=0.05))
    for o in body:
        if o.type == 'MESH':
            o.data.update()
    B = join('Truck24Body', body); smooth(B, 32)
    # ---------------------------------------------------------------- the CRUSH shape key: one HORN-SHAPED DENT on the street side
    # (round 2) CRUSHED FLAT: the serving box SQUASHED DOWN in the middle (the roof sags ~1 m in a V, the walls buckle out), then
    # ONE ridged HORN-CURL imprint punched into the street side of the squashed box (+ a shallow bowl), crumple noise, a sag
    C = Vector((0, 1.15, 2.0))                     # (y, z) centre of the horn's curl on the squashed box side
    th = np.linspace(0.1 * PI, 2.1 * PI, 180)
    rad = 0.9 - 0.55 * (th - th[0]) / (th[-1] - th[0])
    spiral = np.stack([C.y + rad * np.cos(th), C.z + rad * np.sin(th)], 1)           # the curl (y, z)
    width = 0.21 - 0.08 * (th - th[0]) / (th[-1] - th[0])
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(spiral, axis=0).T))]
    sk0 = B.shape_key_add(name='Basis'); sk = B.shape_key_add(name='Crush', from_mix=False)
    def smst(a, b, x): u = min(1, max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u)
    for i, v in enumerate(B.data.vertices):
        p = v.co.copy(); x, y, z = p.x, p.y, p.z
        boxw = smst(-1.7, -0.9, y)                                       # 0 on the cab, 1 on the serving box
        Sq = (0.12 + 0.32 * boxw) * math.exp(-((y - 1.0) ** 2) / 2.6)    # squash fraction (middle of the box most)
        hz = max(0.0, z - 1.2); zs = z if z <= 1.2 else 1.2 + hz * (1 - Sq)   # (below the box floor nothing squashes)
        u = min(1.0, hz / 2.35); buck = 0.2 * (Sq / 0.44) * math.sin(PI * u) * smst(1.2, 1.5, z)
        side = smst(0.9, -1.25, x); top = smst(1.25, 1.7, zs)
        dd = np.hypot(spiral[:, 0] - y, spiral[:, 1] - zs); j = int(np.argmin(dd)); dmin = dd[j]
        horn = math.exp(-(dmin / width[j]) ** 2) * (0.8 + 0.2 * math.cos(seg[j] / 0.19 * 2 * PI))   # ridged imprint
        bowl = math.exp(-((y - C.y) ** 2 / 1.6 + (zs - C.z) ** 2 / 0.9))
        dent = top * side * boxw * (0.78 * horn + 0.12 * bowl)
        crum = 0.05 * (1 - 0.85 * side) * (Sq / 0.44) * top * math.sin(x * 9.1 + y * 7.3) * math.sin(y * 8.3 - z * 9.7) * math.sin(z * 7.9 + x * 5.1) * 2.0
        sag = 0.1 * smst(0.6, -1.3, x) * smst(1.0, 1.3, z) * boxw
        nx = x + math.copysign(buck, x) * (1 - 0.7 * side * boxw * min(1, 3 * bowl)) + dent + crum
        if x < 0: nx = min(nx, max(x, 0.95))                              # the street side never through to the kerb side
        nz = zs - sag + crum * 0.4 - 0.08 * dent
        nz = max(nz, min(z, 1.3))
        ny = y + 0.05 * math.copysign(1, y - C.y) * bowl * top * side
        sk.data[i].co = Vector((nx, ny, nz))
    # ---------------------------------------------------------------- wheels, the roof cone, markers
    for (nm, x, y) in [('WheelFL', -1.12, -2.1), ('WheelFR', 1.12, -2.1), ('WheelBL', -1.12, 2.3), ('WheelBR', 1.12, 2.3)]:
        s = 1 if x > 0 else -1
        tyre = lathe(nm + '_tyre', [(0.0, -0.19), (0.38, -0.2), (0.48, -0.19), (0.52, -0.13), (0.53, 0.0), (0.52, 0.13), (0.48, 0.19), (0.38, 0.2), (0.0, 0.19)], TYRE, 32, 'X', (x, y, 0.53))
        hub = lathe(nm + '_hub', [(0.0, 0.205), (0.2, 0.205), (0.29, 0.2), (0.3, 0.17)], CHR, 28, 'X', (0, 0, 0))
        if s < 0: hub.scale = (-1, 1, 1); apply(hub)
        hub.location = (x, y, 0.53); apply(hub)
        nuts = []
        for k in range(5):
            a = k / 5 * 2 * PI; nuts.append(cylX('Nut', 0.03, x + s * 0.2, x + s * 0.235, y + 0.14 * math.cos(a), 0.53 + 0.14 * math.sin(a), DARK, 6))
        cap = sph('Cap', 0.08, (x + s * 0.215, y, 0.53), CHR, (0.5, 1, 1))
        w = join(nm, [tyre, hub, cap] + nuts)
        sel(w); bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); bpy.context.scene.cursor.location = (0, 0, 0)
    # the roof cone sign (origin = its foot on the roof)
    cone_y = 1.4
    wc = lathe('ConeW', [(0.0, -1.3), (0.06, -1.25), (0.5, 0.0), (0.52, 0.05), (0.0, 0.05)], WAF, 24, 'Z', (0, cone_y, 0))
    sc = sph('Scoop', 0.6, (0, cone_y, 0.42), SCOOP, (1, 1, 0.9), 24, 14)
    drips = [sph('Drip', 0.12, (0.6 * math.cos(a), cone_y + 0.6 * math.sin(a), 0.18), SCOOP, (1, 1, 1.6), 12, 8) for a in (0.4, 1.9, 3.3, 4.8)]
    ch = sph('Cherry', 0.13, (0, cone_y, 1.02), CHERRY); st = rod_('Stem', (0, cone_y, 1.12), (0.08, cone_y + 0.04, 1.32), 0.02, M_('Truck24_stem', (0.30, 0.45, 0.15), 0.7))
    cone = join('Cone24', [wc, sc, ch, st] + drips)
    for v in cone.data.vertices: v.co.z += 1.3                       # the tip at z 0 (the foot), the scoop above
    cone.data.update(); cone.location = (0, 0, 3.55); bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.object.empty_add(location=(-1.31, 1.1, 2.42)); e = bpy.context.object; e.name = 'Chrome24'
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH' and not len(o.data.uv_layers): o.data.uv_layers.new(name='UVMap')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 't24_truck.glb'), export_format='GLB', export_apply=False, export_morph=True,
                              export_morph_normal=True, export_image_format='AUTO')
    print('exported t24_truck tris', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'),
          'body verts', len(B.data.vertices))

def M_(name, rgb, rough=0.7, metal=0.0): return pmat(name, rgb, rough, metal)
def rod_(name, a, b, r, m, verts=8):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    o.matrix_world = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); apply(o); o.data.materials.append(m); return o

if __name__ == '__main__':
    truck()
