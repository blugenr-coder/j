# #21 "Never Stop Pushing": THE CAST's modelled parts (cast part). Run: cd s21push && python3 src/models/t21_cast.py
# -> assets/t21_cast.glb (+ textures/t21c_pages.png, t21c_pic.png, t21c_card.png, t21c_cover_red.png, t21c_cover_yel.png).
# Worn nodes are in the R6 avatar's own rest space (studs, Blender Z-up, the avatar FRONT = +Y: head block +-0.6 round (0, 0, 4.5)
# z 3.9 .. 5.1, torso x +-1 / y +-0.5 / z 2 .. 4, legs z 0..2; the avatar's LEFT = -X), as t17..t20_cast.py; cast21.js parents
# each to its joint with the rest-pose transform. Slippers: leg-box space (as t17's sneaker: x -0.5..0.5, y -0.5..0.5 front +Y,
# z 0..2, sole at 0). Props: their own space (studs), origin + axes per node; cast21.js scales them (x the holder's world/stud).
#   bride_skirt   THE BRIDE's white wedding SKIRT (torso space): an A-line bell from the waist (z 2.06, just outside the torso +
#                 hip blocks) to the ankles (z 0.1), hem 1.62 x 1.5 so the staggered push legs stay inside; soft folds, a lace
#                 hem band, a satin waist sash with a bow at the back. Material t21c_satin / t21c_lace / t21c_sash
#   bride_veil    THE VEIL (head space, fitted on av_crowd_13 + her bob): a pearl tiara over the hair + a sheer tulle drape from
#                 the crown-back down past the shoulder blades (clear of the hair >= 0.04 and of the torso back: y <= -0.6)
#   bowtie        THE GROOM's black satin BOW TIE (torso space, at the collar front)
#   boutonniere   a small white flower on the groom's lapel (torso space)
#   party_hat     THE BIRTHDAY KID's party hat (head space, fitted on av_crowd_23 + hair): a striped cone, a pompom, a
#                 frilled foil rim; materials t21c_hat (vertex-coloured stripes), t21c_pom
#   slipper       MR. GARY's brown corduroy SLIPPER (leg-box space): a soft sole, a rounded toe box, a cream fleece collar
#   spoon         MOM's WOODEN SPOON (prop: origin = the grip centre, +Z toward the bowl; the bowl's hollow faces +Y)
#   megaphone     the MAYOR's MEGAPHONE (prop: origin = the grip centre, the pistol handle along +Z up into the body; the horn
#                 axis = +Y (the bell end at +Y 1.05, the mouthpiece at -Y 0.3), a red band, a trigger)
#   readbook_red  DANIEL's paperback held OPEN for reading (prop: origin = the spine centre, the open pages face +Z, the spine
#                 along Y (the top edge at +Y), the halves at 160 deg). 0.55 x 0.78 studs per page (cast21 scales it 0.85 so the
#                 book is the size of the table book t21_book_red). Materials t21c_cover (red, with the t21c_cover_red.png front
#                 decal on t21c_coverart), t21c_page (t21c_pages.png: text lines), t21c_edge
#   readbook_yel  MIA's picture book held open (the same layout, 0.5 x 0.62, YELLOW cover with the sun, the pages a picture)
#   report_card   the REPORT CARD (prop: origin = the card centre, the printed face toward +Y, up = +Z): 1.15 x 0.8 studs,
#                 the face material t21c_card (t21c_card.png: REPORT CARD ... PUSHING C, the C circled in red)
import bpy, bmesh, math, os
from mathutils import Vector, noise
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(HERE, 't20_cast.py')).read().rsplit('\nmain()', 1)[0]
exec(compile(_src, 't20_cast.py', 'exec'))
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'assets', 't21_cast.glb')
TEX = os.path.join(ROOT, 'textures')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONTR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


# ------------------------------------------------------------------------------------------------------------- textures (PIL)
def textures():
    import random
    rnd = random.Random(21)
    # book pages: cream paper, text lines (word blocks), a margin, a page number
    W, H = 256, 360
    im = Image.new('RGB', (W, H), (246, 240, 224)); d = ImageDraw.Draw(im)
    y = 30
    while y < H - 40:
        x = 22
        while x < W - 30:
            w = rnd.randint(10, 38)
            if x + w > W - 22: break
            d.rectangle([x, y, x + w, y + 5], fill=(92, 88, 84)); x += w + rnd.randint(5, 8)
        y += 14 + (10 if rnd.random() < 0.08 else 0)
    d.rectangle([W // 2 - 6, H - 22, W // 2 + 6, H - 17], fill=(120, 116, 110))
    im.save(os.path.join(TEX, 't21c_pages.png'))
    # Mia's picture-book page: a big round sun over green hills, a little house with a roof (an A-frame!)
    im = Image.new('RGB', (W, H), (250, 246, 232)); d = ImageDraw.Draw(im)
    pic = Image.new('RGB', (W - 28, H - 74), (170, 214, 244)); q = ImageDraw.Draw(pic)
    q.ellipse([W - 124, 16, W - 44, 96], fill=(255, 206, 40))
    q.ellipse([-74, 186, 166, 386], fill=(96, 180, 80)); q.ellipse([76, 206, 326, 406], fill=(120, 196, 96))
    q.polygon([(56, 216), (106, 156), (156, 216)], fill=(200, 60, 50)); q.rectangle([70, 216, 142, 266], fill=(240, 220, 170))
    q.rectangle([96, 234, 116, 266], fill=(130, 80, 40))
    im.paste(pic, (14, 14))
    d.rectangle([40, H - 44, W - 40, H - 36], fill=(92, 88, 84))
    im.save(os.path.join(TEX, 't21c_pic.png'))
    # the red cover (front): a darker band, a white title block (no letters: a plain design), a small emblem
    im = Image.new('RGB', (W, H), (196, 22, 20)); d = ImageDraw.Draw(im)
    d.rectangle([0, 60, W, 150], fill=(150, 14, 14)); d.rectangle([36, 82, W - 36, 98], fill=(250, 236, 214)); d.rectangle([60, 110, W - 60, 122], fill=(250, 236, 214))
    d.polygon([(W // 2 - 50, 290), (W // 2, 220), (W // 2 + 50, 290)], outline=(250, 236, 214), width=8)
    im.save(os.path.join(TEX, 't21c_cover_red.png'))
    # the yellow cover with a big smiling sun
    im = Image.new('RGB', (W, H), (252, 204, 30)); d = ImageDraw.Draw(im)
    cx, cy = W // 2, 170
    for k in range(12):
        a = k * math.pi / 6; d.line([(cx + 62 * math.cos(a), cy + 62 * math.sin(a)), (cx + 100 * math.cos(a), cy + 100 * math.sin(a))], fill=(240, 120, 20), width=12)
    d.ellipse([cx - 52, cy - 52, cx + 52, cy + 52], fill=(255, 150, 30))
    d.ellipse([cx - 22, cy - 16, cx - 10, cy - 4], fill=(60, 30, 10)); d.ellipse([cx + 10, cy - 16, cx + 22, cy - 4], fill=(60, 30, 10))
    d.arc([cx - 26, cy - 14, cx + 26, cy + 26], 20, 160, fill=(60, 30, 10), width=6)
    d.rectangle([30, 30, W - 30, 58], fill=(250, 250, 240))
    im.save(os.path.join(TEX, 't21c_cover_yel.png'))
    # the REPORT CARD (in-world text, allowed): white card, a blue header, three grades and PUSHING ... C circled in red
    W2, H2 = 512, 356
    im = Image.new('RGB', (W2, H2), (252, 250, 244)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W2, 70], fill=(40, 80, 160)); f1 = ImageFont.truetype(FONT, 44); f2 = ImageFont.truetype(FONT, 40); f3 = ImageFont.truetype(FONT, 72)
    d.text((W2 // 2, 36), 'REPORT CARD', font=f1, fill=(255, 255, 255), anchor='mm')
    for i, (s, g) in enumerate([('Reading', 'A'), ('Math', 'B')]):
        yy = 112 + i * 56; d.text((40, yy), s, font=f2, fill=(40, 40, 50), anchor='lm'); d.text((W2 - 70, yy), g, font=f2, fill=(40, 40, 50), anchor='mm')
        d.line([(40, yy + 26), (W2 - 40, yy + 26)], fill=(200, 200, 210), width=2)
    yy = 268; d.text((40, yy), 'PUSHING', font=f2, fill=(40, 40, 50), anchor='lm'); d.text((W2 - 76, yy + 2), 'C', font=f3, fill=(214, 20, 24), anchor='mm')
    d.ellipse([W2 - 136, yy - 54, W2 - 16, yy + 54], outline=(214, 20, 24), width=9)
    d.rectangle([4, 4, W2 - 5, H2 - 5], outline=(40, 80, 160), width=6)
    im.save(os.path.join(TEX, 't21c_card.png'))


def tex_mat(name, png, rough=0.8):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, png)); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    return m


def plane(name, w, h, loc, rot=(0, 0, 0), m=None):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.scale = (w, h, 1)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if m: o.data.materials.append(m)
    return o


def xform(o, rot=None, loc=None):
    if rot: o.rotation_euler = rot
    if loc: o.location = loc
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.select_set(False); return o


# ------------------------------------------------------------------------------------------------------------- THE BRIDE
def bride_skirt(M):
    Z0, Z1 = 2.06, 0.1
    rings = []
    for k in range(25):
        u = k / 24; z = Z0 + (Z1 - Z0) * u
        e = u ** 1.25
        hx, hy = 1.035 + 0.6 * e, 0.565 + 0.95 * e
        amp = 0.012 + 0.05 * e
        rings.append(sq_ring(0, 0, hx, hy, z, 96, 3.2 + 1.6 * (1 - u), lambda a, z=z, amp=amp: 1.0 + amp * math.sin(a * 14 + z * 1.3) + amp * 0.5 * math.sin(a * 23 + 1.7)))
    sk = loft('bs_skirt', rings, m=M['satin']); solidify(sk, 0.03)
    ao(sk, lambda co: 0.88 + 0.12 * min(1, (co.z - Z1) / 0.6) - 0.08 * max(0, (co.z - 1.8) / 0.26))
    parts = [sk]
    # the lace hem band (a slightly larger ring round the bottom)
    hem = [sq_ring(0, 0, 1.645 + 0.005 * j, 1.52 + 0.005 * j, Z1 + 0.18 * j / 3, 96, 3.2, lambda a: 1.0 + 0.05 * math.sin(a * 14 + 0.13) + 0.025 * math.sin(a * 23 + 1.7) + 0.012 * math.sin(a * 96)) for j in range(4)]
    hb = loft('bs_hem', hem, m=M['lace']); solidify(hb, 0.025); parts.append(hb)
    # the waist sash (a band just above the skirt top) + a bow at the back
    sash = loft('bs_sash', [sq_ring(0, 0, 1.045, 0.575, z, 64, 5.0) for z in (2.02, 2.12, 2.22)], m=M['sash']); solidify(sash, 0.02); parts.append(sash)
    b = bow(M, 'bs_bow', Vector((0, -0.6, 2.12)), Vector((1, 0, 0)), Vector((0, 0, 1)), Vector((0, -1, 0)), s=0.55, tails=True)
    parts.append(b)
    return join(parts, 'bride_skirt')


def bride_veil(M, tree):
    C = Vector((0, 0, 4.5))
    NU, NV = 24, 30
    bm = bmesh.new(); grid = []
    for j in range(NV + 1):
        v = j / NV; z = 5.12 - 2.55 * v; row = []
        for i in range(NU + 1):
            u = -1 + 2 * i / NU; x = u * (0.46 + 0.5 * v)
            y = None
            if z > 3.9:
                hit = tree.ray_cast(Vector((x, -4.0, z)), Vector((0, 1, 0)))
                if hit[0] is not None: y = hit[0].y - 0.05
            if y is None or z <= 3.9: y = -0.64 - 0.2 * max(0.0, 3.9 - z) / 1.4
            y = min(y, -0.62 if z < 4.05 else y)
            y -= 0.03 * math.sin(u * 7 + v * 2) * v
            row.append(Vector((x, y, z)))
        grid.append(row)
    # smooth down the rows (the hair silhouette steps) a few times
    for it in range(4):
        for j in range(1, NV):
            for i in range(NU + 1):
                p = grid[j][i]; p.y = min(p.y, 0.5 * (grid[j - 1][i].y + grid[j + 1][i].y) + 0.0)
    V = [[bm.verts.new(p) for p in r] for r in grid]
    for j in range(NV):
        for i in range(NU): bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ve = obj_from_bm(bm, 'bv_tulle'); smooth(ve); solidify(ve, 0.012); ve.data.materials.append(M['tulle'])
    parts = [ve]
    # the tiara: a band arcing over the crown just outside the hair + pearls
    pts = []
    for k in range(17):
        a = math.pi * (0.15 + 0.7 * k / 16); dx, dz = math.cos(a), math.sin(a)
        d = Vector((dx, 0.15, dz)).normalized(); r = hdist(tree, C, d) + 0.03
        pts.append(C + d * r)
    parts.append(tube('bv_band', pts, 0.035, M['silver'], 8))
    for k, p in enumerate(pts[1:-1:2]):
        parts.append(ball('bv_pearl', 0.055 if k != 3 else 0.09, p + Vector((0, 0.04, 0.03)), M['pearl'], seg=12))
    return join(parts, 'bride_veil')


def bowtie(M):
    parts = []
    for s in (-1, 1):
        bm = bmesh.new()
        pts = [Vector((0, 0, 0.0)), Vector((s * 0.34, 0, 0.17)), Vector((s * 0.4, 0, 0.0)), Vector((s * 0.34, 0, -0.17))]
        top = [bm.verts.new(p + Vector((0, 0.06, 0))) for p in pts]; bot = [bm.verts.new(p) for p in pts]
        bm.faces.new(top); bm.faces.new(bot[::-1])
        for i in range(4): bm.faces.new((bot[i], bot[(i + 1) % 4], top[(i + 1) % 4], top[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj_from_bm(bm, 'bt_wing'); o.data.materials.append(M['black_satin'])
        bevel(o, 0.02, 2); parts.append(o)
    parts.append(rbox('bt_knot', -0.07, 0.07, 0.0, 0.09, -0.08, 0.08, 0.03)); parts[-1].data.materials.append(M['black_satin'])
    o = join(parts, 'bowtie')
    for v in o.data.vertices: v.co += Vector((0, 0.52, 3.86))
    return o


def boutonniere(M):
    parts = [ball('bo_c', 0.05, (0.55, 0.53, 3.55), M['gold'], seg=10)]
    for k in range(6):
        a = k * math.pi / 3; parts.append(ball('bo_p', 0.07, (0.55 + 0.08 * math.cos(a), 0.52, 3.55 + 0.08 * math.sin(a)), M['white'], sc=(1, 0.4, 1), seg=10))
    parts.append(ball('bo_leaf', 0.06, (0.48, 0.52, 3.43), M['green'], sc=(1.6, 0.3, 0.8), seg=10))
    return join(parts, 'boutonniere')


# ------------------------------------------------------------------------------------------------------------- party hat
def party_hat(M, tree):
    top = tree.ray_cast(Vector((0, 0.05, 9.0)), Vector((0, 0, -1)))[0]
    z0 = (top.z if top else 5.2) - 0.1
    print('PARTYHAT base z', round(z0, 3))
    H, R = 1.0, 0.4
    bpy.ops.mesh.primitive_cone_add(radius1=R, radius2=0.0, depth=H, vertices=48, location=(0, 0.05, z0 + H / 2), end_fill_type='NOTHING')
    c = bpy.context.object; c.name = 'ph_cone'; bpy.ops.object.transform_apply(location=True)
    bpy.context.view_layer.objects.active = c; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.subdivide(number_cuts=6); bpy.ops.object.mode_set(mode='OBJECT')
    solidify(c, 0.02); smooth(c); c.data.materials.append(M['hat'])
    STR = [(1.0, 0.35, 0.6), (1.0, 0.85, 0.2), (0.3, 0.7, 1.0)]
    vcolor(c, lambda co: STR[int(((math.atan2(co.y - 0.05, co.x) / (2 * math.pi) + 0.5) * 6 + (co.z - z0) * 3.0)) % 3])
    pom = ball('ph_pom', 0.13, (0, 0.05, z0 + H + 0.06), M['pom'], seg=14); fluff(pom, 0.03, 9, 3)
    rim = []
    for k in range(3):
        rim.append(torus('ph_rim', R + 0.01, 0.04, (0, 0.05, z0 + 0.02 + 0.05 * k), m=M['foil'], seg=40, mseg=6))
    o = join([c, pom] + rim, 'party_hat')
    return o


# ------------------------------------------------------------------------------------------------------------- slipper
def slipper(M):
    E = 0.05
    sole = rbox('sl_sole', -0.5 - E - 0.02, 0.5 + E + 0.02, -0.5 - E - 0.02, 0.5 + E + 0.24, 0.0, 0.12, 0.06, 2); sole.data.materials.append(M['slip_sole'])
    up = rbox('sl_upper', -0.5 - E, 0.5 + E, -0.5 - E, 0.5 + E + 0.2, 0.08, 0.5, 0.14, 3)
    bpy.context.view_layer.objects.active = up; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.subdivide(number_cuts=5); bpy.ops.object.mode_set(mode='OBJECT')
    for v in up.data.vertices:
        if v.co.y > 0.1: v.co.z = 0.08 + (v.co.z - 0.08) * (1 - 0.35 * min(1, (v.co.y - 0.1) / 0.6))
        v.co.x += 0.012 * math.sin(v.co.y * 60)   # corduroy wales
    up.data.materials.append(M['slip_cord'])
    collar = loft('sl_collar', [sq_ring(0, 0, 0.6 + 0.02 * math.sin(k), 0.6, 0.42 + 0.06 * k, 48, 4.0, lambda a: 1.0 + 0.03 * noise.noise(Vector((math.cos(a) * 4, math.sin(a) * 4, 0)))) for k in range(4)], m=M['fleece_c'])
    solidify(collar, 0.06); fluff(collar, 0.015, 14, 5)
    parts = [sole, up, collar]
    for q in parts: vcolor(q, lambda co: (lambda n: (0.88 + 0.12 * n,) * 3)(noise.noise(co * 30)))
    return join(parts, 'slipper')


# ------------------------------------------------------------------------------------------------------------- props
def spoon(M):
    bm = bmesh.new()
    prof = []
    for k in range(13):
        u = k / 12; z = -0.55 + 1.35 * u; r = 0.055 + 0.02 * (1 - u) + 0.01 * math.sin(u * 3)
        prof.append((z, r))
    h = None
    rings = [[Vector((math.cos(2 * math.pi * i / 16) * r, math.sin(2 * math.pi * i / 16) * r * 0.75, z)) for i in range(16)] for z, r in prof]
    hd = loft('sp_handle', rings, cap0=True, cap1=False, m=M['spoonwood'])
    bowl = ball('sp_bowl', 1.0, (0, 0, 0), M['spoonwood'], seg=24)
    for v in bowl.data.vertices:
        x, y, z = v.co
        if y > 0.15: y = 0.15 - (y - 0.15) * 0.6   # scooped: the front face pressed in -> a hollow
        v.co = Vector((x * 0.21, y * 0.09, z * 0.3 + 1.05))
    grain(hd, 18, 0.18); grain(bowl, 18, 0.18)
    return join([hd, bowl], 'spoon')


def megaphone(M):
    parts = []
    bpy.ops.mesh.primitive_cone_add(radius1=0.12, radius2=0.44, depth=1.1, vertices=40, location=(0, 0.5, 0.45), rotation=(-math.pi / 2, 0, 0), end_fill_type='NOTHING')
    b = bpy.context.object; b.name = 'mg_horn'; bpy.ops.object.transform_apply(location=True, rotation=True); solidify(b, 0.03); smooth(b); b.data.materials.append(M['mg_white']); parts.append(b)
    parts.append(torus('mg_rim', 0.44, 0.04, (0, 1.05, 0.45), rot=(math.pi / 2, 0, 0), m=M['mg_red'], seg=40, mseg=8))
    band = cyl('mg_band', 0.235, 0.16, (0, 0.38, 0.45), rot=(math.pi / 2, 0, 0), verts=40, r2=0.275); band.data.materials.append(M['mg_red']); parts.append(band)
    mp = cyl('mg_mouth', 0.1, 0.3, (0, -0.15, 0.45), rot=(math.pi / 2, 0, 0), verts=24, m=M['mg_black']); parts.append(mp)
    parts.append(cyl('mg_lip', 0.13, 0.05, (0, -0.3, 0.45), rot=(math.pi / 2, 0, 0), verts=24, m=M['mg_black']))
    g = rbox('mg_grip', -0.075, 0.075, -0.09, 0.09, -0.3, 0.38, 0.05); g.data.materials.append(M['mg_black']); parts.append(g)
    tr = rbox('mg_trig', -0.04, 0.04, 0.09, 0.17, 0.05, 0.25, 0.02); tr.data.materials.append(M['mg_red']); parts.append(tr)
    return join(parts, 'megaphone')


def readbook(M, name, PW, PH, cover, page):
    """an open book, pages up (+Z), spine along Y at the origin, halves tilted up 10 deg each (160 deg open)"""
    parts = []
    T = 0.06   # page block thickness per half
    for s in (-1, 1):
        half = []
        blk = rbox(name + '_blk', 0.0, PW, -PH / 2, PH / 2, -T, 0.0, 0.012, 1); blk.data.materials.append(M['edge'])
        for v in blk.data.vertices:   # the pages curl up toward the spine
            v.co.z += 0.035 * math.exp(-v.co.x / 0.08)
        pg = plane(name + '_page', PW - 0.03, PH - 0.03, (PW / 2 + 0.01, 0, 0.002), m=page)
        for v in pg.data.vertices: v.co.z += 0.035 * math.exp(-max(0.0, v.co.x) / 0.08)
        cv = rbox(name + '_cov', -0.005, PW + 0.03, -PH / 2 - 0.03, PH / 2 + 0.03, -T - 0.025, -T, 0.008, 1); cv.data.materials.append(M[cover])
        half = [blk, pg, cv]
        if s < 0:
            for o in half:
                for v in o.data.vertices: v.co.x = -v.co.x
                o.data.flip_normals()
        for o in half:
            for v in o.data.vertices:
                x, z = v.co.x, v.co.z; a = math.radians(10) * (1 if s > 0 else -1)
                v.co.x, v.co.z = x * math.cos(a) - z * math.sin(a), x * math.sin(a) + z * math.cos(a)
        parts += half
    # the outside cover art on the back (seen from behind: the reader faces +Z, the camera usually behind / beside)
    art = plane(name + '_art', PW * 0.98, PH * 0.98, (0, 0, 0), m=M[cover + 'art'])
    for v in art.data.vertices:
        x, y = v.co.x, v.co.y; X = x + PW * 0.49; a = math.radians(10)
        v.co = Vector((X * math.cos(a) + T * 0 + 0.0, y, X * math.sin(a))) + Vector((math.sin(a) * (T + 0.03), 0, -math.cos(a) * (T + 0.03)))
    art.data.flip_normals(); parts.append(art)
    for l in art.data.uv_layers[0].data: l.uv[0] = 1.0 - l.uv[0]   # seen from below: mirror u
    sp = cyl(name + '_spine', 0.05, PH + 0.06, (0, 0, -T - 0.02), rot=(math.pi / 2, 0, 0), verts=12, m=M[cover]); parts.append(sp)
    return join(parts, name)


def report_card(M):
    W, H = 1.15, 0.8
    body = rbox('rc_body', -W / 2, W / 2, -0.012, 0.0, -H / 2, H / 2, 0.004, 1); body.data.materials.append(M['cardback'])
    face = plane('rc_face', W, H, (0, 0.002, 0), rot=(math.pi / 2, 0, 0), m=M['card'])
    face.data.flip_normals()
    for l in face.data.uv_layers[0].data: l.uv[0] = 1.0 - l.uv[0]   # seen from +Y the plane's +X runs right-to-left: mirror u so the text reads
    # the texture's top must be +Z: plane UV v follows the plane's local Y -> after the X rotation local Y = world +Z: ok.
    return join([body, face], 'report_card')


def main():
    reset()
    textures()
    M = {
        'satin': pmat('t21c_satin', (0.97, 0.96, 0.94), 0.35, True),
        'lace': pmat('t21c_lace', (0.99, 0.98, 0.96), 0.7, False),
        'sash': pmat('t21c_sash', (0.93, 0.9, 0.86), 0.3, False),
        'tulle': pmat('t21c_tulle', (0.98, 0.98, 1.0), 0.6, False),
        'silver': pmat('t21c_silver', (0.85, 0.86, 0.9), 0.25, False, 0.9),
        'pearl': pmat('t21c_pearl', (0.97, 0.95, 0.92), 0.2, False),
        'black_satin': pmat('t21c_bsatin', (0.03, 0.03, 0.035), 0.3, False),
        'gold': pmat('t21c_gold', (0.95, 0.75, 0.25), 0.4, False, 0.5),
        'white': pmat('t21c_white', (0.97, 0.97, 0.95), 0.6, False),
        'green': pmat('t21c_green', (0.25, 0.55, 0.2), 0.7, False),
        'hat': pmat('t21c_hat', (1, 1, 1), 0.5, True),
        'pom': pmat('t21c_pom', (1.0, 0.9, 0.95), 1.0, False),
        'foil': pmat('t21c_foil', (0.95, 0.8, 0.3), 0.25, False, 0.8),
        'slip_sole': pmat('t21c_slip_sole', (0.22, 0.15, 0.1), 0.9, True),
        'slip_cord': pmat('t21c_slip_cord', (0.45, 0.28, 0.15), 0.95, True),
        'fleece_c': pmat('t21c_slip_fleece', (0.9, 0.84, 0.72), 1.0, True),
        'spoonwood': pmat('t21c_spoonwood', (0.78, 0.58, 0.34), 0.7, True),
        'mg_white': pmat('t21c_mg_white', (0.95, 0.95, 0.93), 0.4, False),
        'mg_red': pmat('t21c_mg_red', (0.85, 0.1, 0.1), 0.45, False),
        'mg_black': pmat('t21c_mg_black', (0.06, 0.06, 0.07), 0.6, False),
        'edge': pmat('t21c_edge', (0.94, 0.9, 0.8), 0.9, False),
        'cover': pmat('t21c_cover', (0.78, 0.08, 0.07), 0.6, False),
        'coverart': tex_mat('t21c_coverart', 't21c_cover_red.png', 0.6),
        'ycover': pmat('t21c_ycover', (0.99, 0.8, 0.12), 0.6, False),
        'ycoverart': tex_mat('t21c_ycoverart', 't21c_cover_yel.png', 0.6),
        'page': tex_mat('t21c_page', 't21c_pages.png', 0.9),
        'pic': tex_mat('t21c_pic', 't21c_pic.png', 0.9),
        'card': tex_mat('t21c_card', 't21c_card.png', 0.7),
        'cardback': pmat('t21c_cardback', (0.93, 0.92, 0.88), 0.8, False),
        # bow() (t19) wants these keys
        'satin_red': pmat('t21c_bow', (0.93, 0.9, 0.86), 0.3, False),
    }
    M['satin2'] = M['sash']
    tB = tree_of('av_crowd_13', acc=['Accessory'])
    tK = tree_of('av_crowd_23', acc=['Accessory'])
    objs = [bride_skirt(M), bride_veil(M, tB), bowtie(M), boutonniere(M), party_hat(M, tK), slipper(M), spoon(M), megaphone(M),
            readbook(M, 'readbook_red', 0.55, 0.78, 'cover', M['page']), readbook(M, 'readbook_yel', 0.5, 0.62, 'ycover', M['pic']), report_card(M)]
    for o in objs:
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        print('NODE', o.name, 'faces', len(o.data.polygons), 'min', [round(min(v[i] for v in bb), 3) for i in range(3)], 'max', [round(max(v[i] for v in bb), 3) for i in range(3)])
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_attributes=True)
    print('->', OUT)


main()
