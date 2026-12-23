# s7 "The Claw": wearables fitted to the R6 avatars (authored in R6 STUD space unless stated) + the derived T-shirt Daniel.
#   cw_hood_dan.glb      HoodDown (torso-local: parent to ch.P.Torso), HoodUp (head-mesh-local: parent to ch.P.HeadMesh),
#                        GrabHood empty, Stretch shape key on HoodDownMesh. Blue sampled from daniel_body.
#   cw_hoodie_empty.glb  the empty blue hoodie hung by its hood, SCENE units at Daniel's scale (0.94 * 0.407 per stud),
#                        origin = the hood top; shape keys Flip (turned up over the hood, sleeves up) and Hang.
#   cw_pockets.glb       two white pocket-lining tabs (torso-local studs): parent to ch.P.Torso.
#   cw_raincoat_kid.glb  Coat_Torso + Coat_Hood (torso-local), Coat_ArmL / Coat_ArmR (shoulder-joint-local), Zip node;
#                        materials CoatPaint (recolour), CoatHem, ZipTeeth, ButterGloss (Butter* meshes = the butter layer).
#   cw_raincoat_flat.glb the same coat laid flat, front up (scene units, ~0.9 wide x 1.0 long), origin at the collar centre
#                        on the table top, the hem toward three +Z (act1's contract), with butter.
#   rbx7/av7_daniel_tee.glb  av2_daniel with the hoodie strips of the body atlas repainted as a white T-shirt (short sleeves).
# Avatar frame (Blender, from the GLB): FRONT = +Y (three -Z), torso centre z 3, head centre z 4.5, shoulders x +-1 z 3.5.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cwkit import *

AV = os.path.join(ROOT, 'assets', 'rbx', 'av2_daniel.glb')
R7 = os.path.join(ROOT, 'assets', 'rbx7'); os.makedirs(R7, exist_ok=True)
DS = 0.94 * 0.407        # Daniel: scene units per stud

def atlas_daniel():
    """Daniel's body atlas (2048 x 1024 RGBA) as a float array, read from the GLB."""
    reset(); bpy.ops.import_scene.gltf(filepath=AV)
    im = bpy.data.materials['daniel_body'].node_tree.nodes
    img = [n for n in im if n.type == 'TEX_IMAGE'][0].image
    a = np.array(img.pixels[:], dtype=np.float32).reshape(img.size[1], img.size[0], 4)[::-1]   # row 0 = top
    return a

def hoodie_tex():
    """A tileable patch of the hoodie blue with its fold shading (sampled from the atlas arm strip)."""
    a = atlas_daniel()
    p = a[140:390, 500:700, :3]                  # folds on the arm strip
    p = np.concatenate([p, p[:, ::-1]], 1); p = np.concatenate([p, p[::-1]], 0)   # mirror-tile -> seamless
    img = Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).resize((256, 256), Image.LANCZOS)
    return np.asarray(img).astype(np.float32) / 255

def hood_mats():
    blue = tmat('HoodieBlue', hoodie_tex, key='cw_hoodie_blue', rough=0.88)
    cord = pmat('Drawstring', (0.82, 0.82, 0.80), 0.8)
    tip = pmat('Aglet', (0.55, 0.56, 0.58), 0.5, 0.3)
    return blue, cord, tip

def sup(t, n=3.0):
    """superellipse point for angle t (|cos|^(2/n) sign)."""
    c, s = math.cos(t), math.sin(t)
    return math.copysign(abs(c) ** (2 / n), c), math.copysign(abs(s) ** (2 / n), s)

def sup_tube(name, z0, z1, a_fn, b_fn, m, nu=36, nv=10, n=3.0, cy_fn=None, wob=0.0, seed_=1):
    """A superellipse tube from z0 to z1 (v 0..1): half-widths a_fn(v) (x), b_fn(v) (y), centre y cy_fn(v)."""
    rng = np.random.default_rng(seed_); ph = rng.uniform(0, 6.28, 4)
    def f(u, v):
        t = u * 2 * PI; cx, sy = sup(t, n); z = z0 + (z1 - z0) * v
        w = 1 + wob * (math.sin(t * 5 + ph[0] + v * 3) * 0.6 + math.sin(t * 9 + ph[1] - v * 5) * 0.4)
        return (a_fn(v) * cx * w, (cy_fn(v) if cy_fn else 0) + b_fn(v) * sy * w, z)
    o = grid(name, nu, nv, f, m, uv_fn=lambda u, v: (u * 2, v * (z1 - z0) * 0.45), closed_u=True)
    return o

def cap(name, z, a, b, m, n=3.0, hole=None, nu=36, rise=0.0):
    """A superellipse cap at height z (optionally with a hole of half-widths hole=(ha, hb)), rising `rise` toward the hole."""
    def f(u, v):
        t = u * 2 * PI; cx, sy = sup(t, n)
        if hole: ra, rb = a + (hole[0] - a) * v, b + (hole[1] - b) * v
        else: ra, rb = a * (1 - v), b * (1 - v)
        return (ra * cx, rb * sy, z + rise * v)
    return grid(name, nu, 3, f, m, uv_fn=lambda u, v: (u * 3, v), closed_u=True)

def flip_normals_out(o, centre=(0, 0, 0)):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()

def solidify(o, t):
    md = o.modifiers.new('so', 'SOLIDIFY'); md.thickness = t; md.offset = 0
    bpy.context.view_layer.objects.active = o
    for ob in bpy.context.selected_objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.modifier_apply(modifier='so'); return o

def ellipsoid_shell(name, c, r, m, keep, nu=40, nv=24):
    """Ellipsoid surface centred c with radii r, keeping faces whose centre (unit-sphere direction) passes keep(d)."""
    def f(u, v):
        th = v * PI; ph = u * 2 * PI
        return (c[0] + r[0] * math.sin(th) * math.cos(ph), c[1] + r[1] * math.sin(th) * math.sin(ph), c[2] + r[2] * math.cos(th))
    o = grid(name, nu, nv, f, m, uv_fn=lambda u, v: (u * 3, v * 2), closed_u=True)
    bm = bmesh.new(); bm.from_mesh(o.data)
    kill = []
    for fa in bm.faces:
        p = fa.calc_center_median(); d = Vector(((p.x - c[0]) / r[0], (p.y - c[1]) / r[1], (p.z - c[2]) / r[2])).normalized()
        if not keep(d): kill.append(fa)
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(o.data); bm.free(); return o

def cord(name, pts, r, m, tipm=None):
    o = tube(name, pts, r, m, verts=6, uvs=2.0)
    out = [o]
    if tipm: out.append(rod(name + 'Tip', pts[-1], Vector(pts[-1]) + Vector((0, 0, -0.12)), r * 1.5, tipm, 6))
    return out

# =====================================================================================================================
def build_hood():
    blue, cordm, tipm = hood_mats()
    reset(); blue, cordm, tipm = hood_mats()
    # ---- HoodDown (torso-local, studs): the hood bunched on the upper back + collar ring + two drawstrings on the chest
    P = []
    b = blob('Bunch', 1.0, (0, -0.74, 0.86), blue, (0.78, 0.30, 0.34), 24, 12); noisy(b, 0.05, 3, 3.0); P.append(b)
    b2 = blob('Bunch2', 1.0, (0, -0.62, 1.02), blue, (0.62, 0.22, 0.18), 20, 10); noisy(b2, 0.03, 4, 3.0); P.append(b2)
    # collar: a soft ring round the neck, open a little at the front (where the cords come out)
    col = sup_tube('Collar', 0.96, 1.16, lambda v: 0.70 + 0.04 * v, lambda v: 0.60 + 0.04 * v, blue, nu=40, nv=3, n=2.6, wob=0.02)
    solidify(col, 0.08); P.append(col)
    down = joinp('HoodDownMesh', P)
    # Stretch shape key: the hood dragged up and taut toward the grab point (line 38)
    down.shape_key_add(name='Basis'); sk = down.shape_key_add(name='Stretch'); sk.interpolation = 'KEY_LINEAR'
    for i, v in enumerate(down.data.vertices):
        co = v.co; t = max(0.0, min(1.0, (co.z - 0.5) / 0.7)) * (1.0 if co.y < -0.3 else 0.35)
        sk.data[i].co = Vector((co.x * (1 - 0.35 * t), co.y - 0.12 * t, co.z + 0.75 * t))
    strings = []
    for s in (-1, 1):
        strings += cord(f'Cord{"LR"[s > 0]}', [(0.2 * s, 0.56, 0.98), (0.22 * s, 0.60, 0.80), (0.25 * s, 0.58, 0.5), (0.24 * s, 0.57, 0.32)], 0.035, cordm, tipm)
    cords = joinp('HoodDownCords', strings)
    gd = group('HoodDown', [down, cords], (0, 0, 0))
    add_empty('GrabHood', (0, -0.86, 1.18), gd)
    # ---- HoodUp (head-mesh-local, studs; the head is a 1.2 cube centred on 0, hair to z 1.09, x +-0.86, y +-0.79)
    C, R = (0, -0.06, 0.16), (1.03, 0.98, 1.08)
    open_cos = math.cos(math.radians(52))
    sh = ellipsoid_shell('HoodShell', C, R, blue, lambda d: d.y < open_cos and d.z > -0.62, 48, 28)
    noisy(sh, 0.025, 7, 4.0); solidify(sh, 0.07)
    # rolled rim round the face opening
    th = math.radians(52); rim = []
    for k in range(41):
        ph = -PI * 0.62 + (PI * 2 * 0.81) * k / 40     # leave the chin gap
        rim.append((C[0] + R[0] * math.sin(th) * math.cos(ph) * 1.0, C[1] + R[1] * math.cos(th) + 0.02, C[2] + R[2] * math.sin(th) * math.sin(ph)))
    rim_o = tube('HoodRim', rim, 0.09, blue, verts=8, uvs=4.0)
    up_strings = []
    for s in (-1, 1):
        up_strings += cord(f'UpCord{"LR"[s > 0]}', [(0.3 * s, 0.66, -0.52), (0.3 * s, 0.7, -0.9), (0.28 * s, 0.68, -1.3)], 0.035, cordm, tipm)
    up = joinp('HoodUpMesh', [sh, rim_o] + up_strings)
    group('HoodUp', [up], (0, 0, 0))
    finish('cw_hood_dan')

def build_pockets():
    reset(); m = tmat('PocketLining', lambda: fabric_arr((0.94, 0.93, 0.9), 12, 128, 70, 0.1), key='cw_lining', rough=0.9)
    P = []
    for s in (-1, 1):
        o = box(f'Tab{s}', (0.28, 0.04, 0.34), (0.42 * s, 0.53, -0.62), m, 0.015, 2)
        o.rotation_euler = (0.25, 0, -0.2 * s); P.append(o)
    group('Pockets', [joinp('PocketTabs', P)])
    finish('cw_pockets')

def build_hoodie_empty():
    hood_mats(); reset(); blue, cordm, tipm = hood_mats()
    cuff = pmat('HoodieCuff', (0.06, 0.25, 0.70), 0.9)
    pocket = pmat('HoodiePocket', (0.035, 0.17, 0.52), 0.9)
    P = []
    # the hood (hanging: point at the top), studs, origin = hood top
    hood = ellipsoid_shell('Hood', (0, 0, -0.78), (0.72, 0.66, 0.8), blue, lambda d: not (d.y > 0.55 and d.z < 0.3), 32, 20)
    noisy(hood, 0.04, 11, 3.0); solidify(hood, 0.06); P.append(hood)
    # limp body: gathered at the neck, a little wider at the hem, wrinkled
    body = sup_tube('Body', -3.45, -1.25, lambda v: 0.98 - 0.22 * v ** 2, lambda v: 0.42 - 0.12 * v ** 2, blue, 40, 14, 3.2,
                    cy_fn=lambda v: 0.04, wob=0.035, seed_=5)
    solidify(body, 0.06); P.append(body)
    P.append(cap('Shoulders', -1.25, 0.76, 0.30, blue, 3.2, hole=(0.36, 0.26), rise=0.15))
    hem = sup_tube('Hem', -3.62, -3.4, lambda v: 0.98, lambda v: 0.44, cuff, 40, 2, 3.2, cy_fn=lambda v: 0.04)
    solidify(hem, 0.07); P.append(hem)
    pk = box('Pocket', (1.15, 0.05, 0.62), (0, 0.48, -2.85), pocket, 0.03, 2); P.append(pk)
    for s in (-1, 1):
        # sleeves hang from the shoulders, a little forward and in
        pts = [(0.82 * s, 0.02, -1.45), (1.0 * s, 0.06, -2.1), (1.08 * s, 0.1, -2.8), (1.04 * s, 0.14, -3.45)]
        sl = tube(f'Sleeve{s}', pts, 0.38, blue, verts=12, uvs=0.9); noisy(sl, 0.03, 20 + s, 4.0); P.append(sl)
        P.append(rod(f'Cuff{s}', (1.04 * s, 0.14, -3.4), (1.03 * s, 0.15, -3.72), 0.36, cuff, 12))
        P += cord(f'Cord{s}', [(0.18 * s, 0.6, -1.45), (0.2 * s, 0.62, -1.9), (0.22 * s, 0.6, -2.35)], 0.035, cordm, tipm)
    me = joinp('HoodieEmpty', P)
    # shape keys: Flip (the body turned up over the hood as he slides out, sleeves up), Hang (stretched, limp)
    me.shape_key_add(name='Basis'); fl = me.shape_key_add(name='Flip'); hg = me.shape_key_add(name='Hang')
    J = -1.3
    for i, v in enumerate(me.data.vertices):
        co = v.co.copy()
        if co.z < J:
            d = J - co.z                                  # distance below the neck join
            fl.data[i].co = Vector((co.x * 0.9, co.y + 0.35 + 0.12 * d, J + 0.25 + d * 0.72))
            hg.data[i].co = Vector((co.x * (0.92 if abs(co.x) < 0.9 else 0.85), co.y, J - d * 1.12))
        else:
            fl.data[i].co = co; hg.data[i].co = Vector((co.x, co.y, co.z * 1.04))
    me.scale = (DS, DS, DS); bpy.context.view_layer.objects.active = me
    for ob in bpy.context.selected_objects: ob.select_set(False)
    me.select_set(True); bpy.ops.object.transform_apply(scale=True)
    finish('cw_hoodie_empty')

# =====================================================================================================================
def oilskin_arr(base=(0.95, 0.76, 0.19)):
    a = fabric_arr(base, 21, 256, 40, 0.10, folds=0.8)
    yy = np.mgrid[0:256, 0:256][0] / 256
    a = a * (1 - 0.06 * (np.abs(((yy * 4) % 1) - 0.5) < 0.012)[..., None])        # faint seams
    return np.clip(a, 0, 1)

def coat_mats():
    m = tmat('CoatPaint', lambda: paint_arr((0.95, 0.76, 0.19), 21, 256, 0.06), key='cw_oilskin2', rough=0.32)
    hem = pmat('CoatHem', (0.80, 0.60, 0.10), 0.4)
    zt = pmat('ZipTeeth', (0.12, 0.11, 0.10), 0.5, 0.3)
    pull = pmat('ZipPull', (0.75, 0.76, 0.78), 0.3, 0.8)
    butter = pmat('ButterGloss', (0.98, 0.80, 0.30), 0.08)
    lining = pmat('CoatLining', (0.20, 0.20, 0.22), 0.8)
    return m, hem, zt, pull, butter, lining

def butter_blobs(prefix, pts, m, seed_):
    rng = np.random.default_rng(seed_); P = []
    for k, (p, nrm) in enumerate(pts):
        s = rng.uniform(0.08, 0.16)
        sc = (s * rng.uniform(1.0, 1.8), s, s * rng.uniform(0.6, 1.0))
        if abs(nrm[0]) > 0.5: sc = (s * 0.5, s * rng.uniform(1.0, 1.6), s * rng.uniform(0.8, 1.4))
        elif abs(nrm[1]) > 0.5: sc = (s * rng.uniform(1.0, 1.8), s * 0.45, s * rng.uniform(0.7, 1.2))
        P.append(blob(f'{prefix}{k}', 1.0, p, m, sc, 10, 6))
    return joinp(prefix, P)

def coat_torso(M, flat=False):
    m, hem, zt, pull, butter, lining = M
    P = []
    a = lambda v: 1.10 + 0.14 * (1 - v) ** 2.2       # flare toward the hem (v = 0 hem, 1 shoulders)
    b = lambda v: 0.58 + 0.07 * (1 - v) ** 2.2
    body = sup_tube('CoatBody', -1.45, 1.04, a, b, m, 44, 14, 3.4, wob=0.006); solidify(body, 0.05); P.append(body)
    P.append(cap('CoatShoulder', 1.04, 1.10, 0.58, m, 3.4, hole=(0.72, 0.62), rise=0.04))
    hm = sup_tube('CoatHemBand', -1.5, -1.3, lambda v: 1.245, lambda v: 0.655, hem, 44, 2, 3.4); solidify(hm, 0.06); P.append(hm)
    # big collar round the neck (stands up, flared)
    col = sup_tube('CoatCollar', 1.0, 1.3, lambda v: 0.74 + 0.1 * v, lambda v: 0.66 + 0.08 * v, m, 40, 3, 2.4); solidify(col, 0.07); P.append(col)
    # zip down the front (+Y), a placket either side
    P.append(box('Placket', (0.22, 0.05, 2.5), (0, 0.65, -0.22), hem, 0.015, 2))
    P.append(box('Teeth', (0.07, 0.06, 2.44), (0, 0.675, -0.22), zt, 0.0, 1))
    # pockets with flaps
    for s in (-1, 1):
        P.append(box(f'PocketFlap{s}', (0.6, 0.06, 0.2), (0.55 * s, 0.66, -0.5), hem, 0.02, 2))
        P.append(box(f'Pocket{s}', (0.56, 0.035, 0.5), (0.55 * s, 0.645, -0.8), m, 0.02, 2))
    torso = joinp('CoatTorsoMesh', P)
    g = group('Coat_Torso', [torso])
    zp = joinp('ZipPullMesh', [box('ZipTab', (0.12, 0.04, 0.24), (0, 0.72, 0.86), pull, 0.015, 2), torus('ZipRing', 0.05, 0.015, (0, 0.72, 1.0), pull, (PI / 2, 0, 0), 10, 5)])
    zn = group('Zip', [zp], (0, 0.72, 0.98), g)
    bt = butter_blobs('ButterTorso', [((0.4, 0.66, 0.3), (0, 1, 0)), ((-0.5, 0.66, -0.2), (0, 1, 0)), ((0.1, 0.66, -1.0), (0, 1, 0)),
                                      ((-1.14, 0.0, 0.2), (1, 0, 0)), ((1.16, -0.1, -0.6), (1, 0, 0)), ((0.3, -0.64, 0.4), (0, 1, 0)),
                                      ((-0.4, -0.66, -0.9), (0, 1, 0)), ((0.7, 0.58, 1.06), (0, 0, 1))], butter, 31)
    bt.parent = g
    # the hood, down on the back
    h = blob('CoatHoodMesh', 1.0, (0, -0.78, 0.95), m, (0.72, 0.30, 0.42), 24, 12); noisy(h, 0.02, 9, 3.0)
    hl = blob('CoatHoodLining', 1.0, (0, -0.70, 1.12), lining, (0.52, 0.16, 0.14), 16, 8)
    group('Coat_Hood', [joinp('CoatHood', [h, hl])])
    return g

def coat_arm(M, s):
    """Sleeve in shoulder-joint-local studs: the arm part is the 1 x 2 x 1 box centred (0.5 s, 0, -0.5)."""
    m, hem, zt, pull, butter, lining = M
    cx = 0.5 * s
    sl = sup_tube(f'Sleeve{s}', -1.2, 0.54, lambda v: 0.565 + 0.03 * (1 - v), lambda v: 0.565 + 0.03 * (1 - v), m, 28, 8, 3.0,
                  cy_fn=lambda v: 0.0, wob=0.006)
    for v in sl.data.vertices: v.co.x += cx
    solidify(sl, 0.05)
    capo = cap(f'SleeveCap{s}', 0.54, 0.565, 0.565, m, 3.0, rise=0.03)
    for v in capo.data.vertices: v.co.x += cx
    cuffo = sup_tube(f'Cuff{s}', -1.26, -0.98, lambda v: 0.63, lambda v: 0.63, hem, 28, 2, 3.0); solidify(cuffo, 0.06)
    for v in cuffo.data.vertices: v.co.x += cx
    arm = joinp(f'CoatArm{"LR"[s > 0]}Mesh', [sl, capo, cuffo])
    g = group(f'Coat_Arm{"LR"[s > 0]}', [arm])
    bt = butter_blobs(f'ButterArm{"LR"[s > 0]}', [((cx + 0.58 * s, 0.0, -0.2), (1, 0, 0)), ((cx, 0.6, 0.1), (0, 1, 0)), ((cx, -0.58, -0.7), (0, 1, 0))], butter, 40 + s)
    bt.parent = g
    return g

def build_raincoat_kid():
    reset(); M = coat_mats()
    coat_torso(M); coat_arm(M, -1); coat_arm(M, 1)
    finish('cw_raincoat_kid')

def build_raincoat_flat():
    """The coat laid flat on the table: body + sleeves out to the sides, flattened (scene units, kid scale ~0.33 / stud)."""
    reset(); M = coat_mats(); m, hem, zt, pull, butter, lining = M
    s = 0.36
    g = coat_torso(M)
    for o in list(bpy.data.objects):
        if o.name.startswith('Coat_Hood') or o.name == 'CoatHood': pass
    arms = [coat_arm(M, -1), coat_arm(M, 1)]
    # lay the arms out flat: rotate each sleeve 70 degrees outward about its shoulder joint, at the torso's sides
    for k, a in enumerate(arms):
        sgn = -1 if k == 0 else 1
        a.location = (1.0 * sgn, 0, 0.5); a.rotation_euler = (0, sgn * -1.1, 0)
    bpy.context.view_layer.update()
    objs = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in objs:
        mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for e in [o for o in bpy.data.objects if o.type == 'EMPTY']: bpy.data.objects.remove(e)
    # flatten: lie it on its back (front up), squash the depth
    butter_objs = [o for o in objs if o.name.startswith('Butter')]
    coat_objs = [o for o in objs if o not in butter_objs]
    coat = joinp('CoatFlat', coat_objs); bt = joinp('ButterFlat', butter_objs)
    for o in (coat, bt):
        for v in o.data.vertices:
            x, y, z = v.co
            v.co = Vector((x * s, (z - 1.3) * s, (y + 0.7) * s * 0.28))   # front (+Y) -> up; collar at the origin, hem toward -Y (three +Z)
        o.data.update()
    bpy.context.view_layer.update()
    mn = min((o.matrix_world @ Vector(c)).z for o in (coat, bt) for c in o.bound_box)
    for o in (coat, bt):
        for v in o.data.vertices: v.co.z -= mn
    finish('cw_raincoat_flat')

# =====================================================================================================================
def build_tee():
    """av2_daniel -> av7_daniel_tee: the blue hoodie strips repainted as a white T-shirt; arms below the sleeve hem skin."""
    a = atlas_daniel()
    rgb = a[..., :3]; al = a[..., 3:]
    H, W = rgb.shape[:2]
    blue = (rgb[..., 2] > rgb[..., 0] + 0.08) & (rgb[..., 2] >= rgb[..., 1])
    lum = rgb.max(-1)
    lb = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32) / 255
    shade = np.clip(0.80 + 0.22 * (lb / (np.percentile(lb[blue], 90) + 1e-6)), 0.70, 1.02)
    tee = np.array([0.95, 0.95, 0.93])[None, None] * shade[..., None]
    tee *= (0.97 + 0.03 * fbm(1024, 3, (16, 32, 64)))[np.arange(H) % 1024][:, np.arange(W) % 1024][..., None]
    out = rgb.copy(); out[blue] = tee[blue]
    skin = np.array([0.96, 0.80, 0.69])
    # arms below the sleeve hem -> skin. Rasterise the arm meshes' UV triangles with their z (studs) per pixel.
    obs = [o for o in bpy.data.objects if o.type == 'MESH' and ('Arm' in o.name)]
    for o in obs:
        me = o.data; me.calc_loop_triangles(); uvl = me.uv_layers.active.data; mw = o.matrix_world
        for tri in me.loop_triangles:
            P3 = [mw @ me.vertices[me.loops[li].vertex_index].co for li in tri.loops]
            UV = [uvl[li].uv for li in tri.loops]
            xs = [u.x * W for u in UV]; ys = [(1 - u.y) * H for u in UV]
            x0, x1 = int(max(0, min(xs))), int(min(W - 1, max(xs) + 1)); y0, y1 = int(max(0, min(ys))), int(min(H - 1, max(ys) + 1))
            if x1 <= x0 or y1 <= y0: continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
            if abs(d) < 1e-9: continue
            l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d
            l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d
            l2 = 1 - l0 - l1
            ins = (l0 >= -0.02) & (l1 >= -0.02) & (l2 >= -0.02)
            z = l0 * P3[0].z + l1 * P3[1].z + l2 * P3[2].z
            sel = ins & (z < 3.22)
            sub = out[y0:y1 + 1, x0:x1 + 1]; bl = blue[y0:y1 + 1, x0:x1 + 1] | (rgb[y0:y1 + 1, x0:x1 + 1].max(-1) > 0.6)
            sub[sel & bl] = skin
            hemz = ins & (z >= 3.22) & (z < 3.34)
            sub[hemz] = sub[hemz] * 0.86                   # the sleeve hem line
    # remove the hoodie's drawstrings (grey, not blue) from the chest: atlas x 205-300, y 215-292
    reg = (slice(215, 292), slice(205, 300)); r0 = rgb[reg]
    grey = (r0.max(-1) > 0.35) & ~blue[reg]
    out[reg][grey] = tee[reg][grey]
    # the hoodie's black hood opening is atlas background (not blue), so the repaint above left it dark: on the torso FRONT
    # it is the V-notch under the chin (atlas x ~297-324, y ~205-305: the front face ends at x 316, its top bevel at 324),
    # which read as a black beard under his mouth; on the torso TOP face (x 404-652, y 658-778) it is the round neck hole.
    # Fill both (with their gutters) with the tee white at the surrounding cloth's median shade.
    nz = 0.97 + 0.03 * fbm(1024, 5, (16, 32, 64))
    for reg in ((slice(128, 384), slice(270, 346)), (slice(654, 795), slice(400, 656))):
        dark = ~blue[reg] & (rgb[reg].max(-1) < 0.5)
        sh = np.median(shade[reg][blue[reg]]) if blue[reg].any() else 0.95
        fill = np.array([0.95, 0.95, 0.93]) * sh * nz[reg][..., None]
        out[reg][dark] = fill[dark]
    img = Image.fromarray((np.clip(np.concatenate([out, al], -1), 0, 1) * 255).astype(np.uint8), 'RGBA')
    # a small faded print on the upper chest. On this atlas the torso front runs model-up = atlas +x (neck at x ~300),
    # model-right = atlas +y (centre y ~252), so the print is drawn upright and turned 90 degrees clockwise.
    pr = Image.new('RGBA', (110, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(pr)
    d.text((55, 22), 'LAKE', font=font(FONT_BLACK, 30), fill=(110, 140, 185, 210), anchor='mm')
    for k in range(3): d.line([(18 + k * 6, 46 + k * 4), (92 - k * 6, 46 + k * 4)], fill=(230, 150, 70, 190), width=3)
    pr = pr.rotate(-90, expand=True)                 # 64 wide (atlas x) x 110 tall (atlas y)
    img.alpha_composite(pr, (238 - 32, 252 - 55))
    path = os.path.join(TMP, 'av7_daniel_tee_body.png'); img.save(path)
    bm = bpy.data.materials['daniel_body']; tn = [n for n in bm.node_tree.nodes if n.type == 'TEX_IMAGE'][0]
    ni = bpy.data.images.load(path); ni.pack(); tn.image = ni
    for o in bpy.data.objects: o.name = o.name.replace('daniel_', 'daniel_') # keep names (makeChar finds joints by suffix)
    bpy.ops.export_scene.gltf(filepath=os.path.join(R7, 'av7_daniel_tee.glb'), export_format='GLB')
    print('exported rbx7/av7_daniel_tee')

if __name__ == '__main__':
    want = sys.argv[1:] or ['hood', 'pockets', 'hoodie', 'coat', 'flat', 'tee']
    for w in want:
        {'hood': build_hood, 'pockets': build_pockets, 'hoodie': build_hoodie_empty, 'coat': build_raincoat_kid,
         'flat': build_raincoat_flat, 'tee': build_tee}[w]()
