# #18 "Don't Move When The Music Stops": MR. FROSTY, the ice cream truck (truck part). Run:
#   cd s18frost && python3 src/models/t18_truck.py            -> assets/t18_truck.glb
# Real scale (1 u = 1 m; t17 car 1.86 tall x 5.5 long; box roof 3.02 = 1.6 x the car). Blender Z-up; the GLB is Y-up (three).
# TRUCK FRAME (three.js, as web/story/m18/frosty18.js's contract): origin on the ground midway between the axles, FORWARD +X,
# up +Y, RIGHT +Z = the kerb side (serving window + striped awning), LEFT -Z = the street side (brass SPEAKER horn, coiled
# CABLE, big yellow PLUG in its socket box). In Blender that is: forward +X, kerb side -Y, street side +Y, up +Z.
# NODES (every one an empty or mesh with its origin on its pivot, rest rotation identity; web/story/m18/truck18.js poses them):
#   Frosty (root, ground)            > Body (bounce / roll pivot at the ground centre)
#     Body > Shell                   (the fold squashes it)
#       Shell > Lower                (pink band, chassis, bumpers, fenders + wheel wells, rear doors, socket box)
#               Lower > Socket > Plug (the big yellow plug; Plug origin = the socket face; it pulls out along three -Z)
#               Lower > Cable         (the coiled black cable, horn mount -> plug back, all outside the body)
#       Shell > Upper                (white box: lettering, serving window, awning, menu, roof rails; pivot = its base centre
#                                     z 1.66: the fold squashes it down)  Upper > Speaker > Horn   Upper > FreeSign (new truck only)
#       Shell > Cab                  (hood, raked cab, windshield, the painted smiling GRILLE, bumper; pivot = the cab / box hinge
#                                     at x 1.3, z 1.62)  Cab > EyeL / EyeR (headlight eyes; widen = scale; 'FrostyEye' glows)
#     Body > Cone                    (the GIANT vanilla cone on the roof, origin = the holder base on the roof)
#       Cone > Cherry                (the searchlight head, origin = the sphere centre; its Lens on three +Z)  Cherry > Lens
#     Body > ArmBase                 (turntable on the roof's left rear, yaw about +Y) > J1 (shoulder, rotates about three
#       local Z) > Seg1, J2 > Seg2, J3 > Seg3, ScoopHead > Bowl (mouth DOWN = three -Y), Lid (hemisphere under the bowl, hinge
#       at the rear rim, rotation about three Z: 0 = shut (a closed ball), -2.0 = wide open), Lever (thumb lever)
#       REST = the arm straight out along +X, level; the rig folds it.
#   Frosty > WheelFL / WheelFR / WheelRL / WheelRR   (origin = hub; spin about three local Z; L = street side)
#   ConeProp (separate root, origin = centre of the cone's length, axis along three +Y: tip at -0.23, cherry top +0.27)
#     > ConeHalfA (+ the cherry), ConeHalfB : the two halves of the little cone (split on the three XY plane; each closed with a
#       frosty inner face; hinge = the tip). The rig lays it on its side on the road and cracks it open.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'assets', 't18_truck.glb')
FRED = os.path.join(ROOT, 'fonts', 'Fredoka-var.ttf')
DJV = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
PI = math.pi

bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene

def lin(c): return tuple(((x / 255.0) ** 2.2) for x in c)
def hexc(h): return lin(((h >> 16) & 255, (h >> 8) & 255, h & 255))

# ------------------------------------------------------------------------------------------------ materials + textures
def image_rgba(name, pil):
    pil = pil.convert('RGBA').transpose(Image.FLIP_TOP_BOTTOM)
    a = np.asarray(pil, np.float32) / 255.0
    a[..., :3] = a[..., :3] ** 2.2                    # sRGB -> linear (Blender stores float pixels linear)
    h, w, _ = a.shape
    img = bpy.data.images.new(name, w, h, alpha=True)
    img.pixels.foreach_set(a.ravel()); img.pack(); return img

def mat(name, rgb, rough=0.55, metal=0.0, tex=None, emis=None, alpha=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if tex is not None:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = tex
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emis is not None:
        b.inputs['Emission Color'].default_value = (*emis, 1); b.inputs['Emission Strength'].default_value = 0.0
    if alpha is not None:
        b.inputs['Alpha'].default_value = alpha
        try: m.surface_render_method = 'BLENDED'
        except Exception: pass
    return m

def font(sz, bold=True):
    f = ImageFont.truetype(FRED, sz)
    try: f.set_variation_by_name('Bold' if bold else 'Medium')
    except Exception: pass
    return f

RNG = np.random.default_rng(18)
SPRINK = [(255, 92, 140), (90, 190, 255), (255, 214, 60), (120, 220, 120), (190, 130, 255), (255, 150, 70), (255, 255, 255)]

def sprinkles(d, box, n, rng, lw=9, ln=26):
    x0, y0, x1, y1 = box
    for _ in range(n):
        cx, cy = rng.uniform(x0, x1), rng.uniform(y0, y1); a = rng.uniform(0, PI)
        dx, dy = math.cos(a) * ln / 2, math.sin(a) * ln / 2
        d.line((cx - dx, cy - dy, cx + dx, cy + dy), fill=tuple(SPRINK[rng.integers(len(SPRINK))]) + (255,), width=lw)

def cone_icon(d, cx, cy, s, scoop=(255, 170, 200)):
    # a little painted ice cream cone (decoration on the side panels)
    d.polygon([(cx - 0.42 * s, cy), (cx + 0.42 * s, cy), (cx, cy + 1.1 * s)], fill=(222, 166, 92), outline=(160, 104, 44))
    for k in range(-2, 3):
        d.line((cx + k * 0.17 * s - 0.2 * s, cy + 0.05 * s, cx + k * 0.17 * s + 0.25 * s, cy + 0.7 * s), fill=(176, 118, 56), width=max(2, int(s * 0.05)))
    d.ellipse((cx - 0.5 * s, cy - 0.62 * s, cx + 0.5 * s, cy + 0.2 * s), fill=scoop, outline=(255, 255, 255), width=max(2, int(s * 0.06)))
    d.ellipse((cx - 0.1 * s, cy - 0.9 * s, cx + 0.1 * s, cy - 0.66 * s), fill=(220, 20, 45))

def tex_upper():
    # atlas 2048 x 2048: rows [0, 1024) street side (big MR. FROSTY), [1024, 2048) kerb side (menu board); a white patch for
    # the front / back / top (top-left corner area of the bottom row is left plain white too)
    W, H = 2048, 2048
    im = Image.new('RGBA', (W, H), (252, 248, 243, 255)); d = ImageDraw.Draw(im)
    # subtle vertical sheen bands (painted metal panels) + panel seams
    for k in range(0, W, 341):
        d.line((k, 0, k, H), fill=(232, 228, 224, 255), width=4)
    rng = np.random.default_rng(3)
    # --- street side (top half). u = 0 at the FRONT (x 1.3), u = 1 at the REAR (x -3.6); v 0 = z 1.64 (bottom of the half)
    top = Image.new('RGBA', (W, 1024), (0, 0, 0, 0)); td = ImageDraw.Draw(top)
    sprinkles(td, (40, 60, 1700, 960), 120, rng, 10, 30)
    f = font(300); txt = 'MR. FROSTY'
    bb = td.textbbox((0, 0), txt, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    cx, cy = int(0.53 * W), 440      # (review 1: lifted with the tagline so the socket box + flap never cover the lettering)
    sh = Image.new('RGBA', (W, 1024), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    sd.text((cx - tw / 2 - bb[0] + 14, cy - th / 2 - bb[1] + 18), txt, font=f, fill=(150, 40, 90, 255), stroke_width=34, stroke_fill=(150, 40, 90, 255))
    top.alpha_composite(sh)
    td.text((cx - tw / 2 - bb[0], cy - th / 2 - bb[1]), txt, font=f, fill=(236, 78, 140, 255), stroke_width=30, stroke_fill=(255, 255, 255, 255))
    td.text((cx - tw / 2 - bb[0], cy - th / 2 - bb[1]), txt, font=f, fill=(236, 78, 140, 255))
    f2 = font(96); s2 = 'ICE CREAM  *  SOFT SERVE  *  SPRINKLES'
    bb2 = td.textbbox((0, 0), s2, font=f2)
    td.text((cx - (bb2[2] - bb2[0]) / 2, 668), s2, font=f2, fill=(80, 170, 230, 255), stroke_width=8, stroke_fill=(255, 255, 255, 255))
    cone_icon(td, 150, 330, 170, (255, 170, 200)); cone_icon(td, 1800, 300, 150, (180, 230, 255))
    im.alpha_composite(top, (0, 0))
    # --- kerb side (bottom half). u = 0 at the REAR (x -3.6), 1 at the FRONT (x 1.3). The window covers u 0.16 .. 0.62.
    bot = Image.new('RGBA', (W, 1024), (0, 0, 0, 0)); bd = ImageDraw.Draw(bot)
    sprinkles(bd, (20, 80, 300, 960), 24, rng, 10, 30)
    mx0, mx1 = int(0.655 * W), int(0.975 * W)
    bd.rounded_rectangle((mx0, 120, mx1, 900), 40, fill=(255, 228, 238, 255), outline=(236, 78, 140, 255), width=18)
    f3 = font(110); s3 = 'MR. FROSTY'
    b3 = bd.textbbox((0, 0), s3, font=f3)
    bd.text(((mx0 + mx1) / 2 - (b3[2] - b3[0]) / 2, 150), s3, font=f3, fill=(236, 78, 140, 255), stroke_width=8, stroke_fill=(255, 255, 255, 255))
    for k, col in enumerate([(255, 170, 200), (180, 230, 255), (255, 236, 170)]):
        cone_icon(bd, mx0 + 110 + k * 210, 440, 110, col)
    f4 = font(64);
    for k, s4 in enumerate(['VANILLA', 'STRAWBERRY', 'MINT']):
        b4 = bd.textbbox((0, 0), s4, font=f4); bd.text(((mx0 + mx1) / 2 - (b4[2] - b4[0]) / 2, 640 + k * 80), s4, font=f4, fill=(90, 70, 110, 255))
    im.alpha_composite(bot, (0, 1024))
    # white patch for the other faces (bottom-left corner, v near 1.0 of the kerb half is under the rails: plain)
    d.rectangle((0, H - 40, 40, H), fill=(252, 248, 243, 255))
    return im

def tex_lower():
    # 2048 x 512: rows [0,256) street side, [256,512) kerb side; pink band with a white pinstripe and a sprinkle row
    W, H = 2048, 512
    im = Image.new('RGBA', (W, H), (242, 150, 186, 255)); d = ImageDraw.Draw(im)
    rng = np.random.default_rng(7)
    for y0 in (0, 256):
        d.rectangle((0, y0 + 22, W, y0 + 34), fill=(255, 255, 255, 255))
        d.rectangle((0, y0 + 232, W, y0 + 240), fill=(214, 110, 150, 255))
        sprinkles(d, (20, y0 + 80, W - 20, y0 + 190), 110, rng, 9, 26)
    d.rectangle((0, H - 30, 30, H), fill=(242, 150, 186, 255))
    return im

def tex_grille():
    # the FACE on the hood front (x 3.6, z 0.68 .. 1.62 -> v 0 .. 1; u = (y + 1.3) / 2.6): a painted friendly CLOSED smile with
    # grille bars inside it (z 0.76 .. 1.18), rosy cheeks at its corners, dimples; the eyes (headlights) sit above at z 1.42
    W, H = 1024, 512
    im = Image.new('RGBA', (W, H), (242, 150, 186, 255)); d = ImageDraw.Draw(im)
    row = lambda z: (1 - (z - 0.68) / 0.94) * H
    for cx in (118, W - 118):
        d.ellipse((cx - 70, row(1.2) - 40, cx + 70, row(1.2) + 40), fill=(252, 118, 158, 255))
    x0, x1 = 150, W - 150
    yt0, ytc, yb = row(1.17), row(1.13), row(0.77)
    pts_top = [(x0 + k * (x1 - x0) / 40, yt0 + (ytc - yt0) * math.sin(PI * k / 40)) for k in range(41)]
    pts_bot = [(x1 - k * (x1 - x0) / 40, yt0 + (yb - yt0) * math.sin(PI * k / 40) ** 0.8) for k in range(41)]
    d.polygon(pts_top + pts_bot, fill=(70, 36, 58, 255))
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(pts_top + pts_bot, fill=255)
    bars = Image.new('RGBA', (W, H), (0, 0, 0, 0)); bdr = ImageDraw.Draw(bars)
    for k in range(11):
        x = x0 + 50 + k * (x1 - x0 - 100) / 10
        bdr.rounded_rectangle((x - 17, 0, x + 17, H), 10, fill=(250, 248, 244, 255))
    bdr.rectangle((0, (yt0 + yb) / 2 + 30, W, (yt0 + yb) / 2 + 40), fill=(70, 36, 58, 255))      # a gap line: two rows of bars
    bars.putalpha(Image.fromarray(np.minimum(np.asarray(bars.split()[3]), np.asarray(mask))))
    im.alpha_composite(bars)
    d.line(pts_top + [pts_bot[0]], fill=(255, 255, 255, 255), width=16, joint='curve')
    d.line(pts_bot + [pts_top[0]], fill=(255, 255, 255, 255), width=16, joint='curve')
    for cx, a0, a1 in ((x0 - 22, 120, 250), (x1 + 22, 290, 60)):
        d.arc((cx - 40, yt0 - 40, cx + 40, yt0 + 40), a0, a1, fill=(200, 80, 124, 255), width=14)
    return im

def tex_waffle(W=512):
    im = Image.new('RGBA', (W, W), (222, 168, 96, 255)); d = ImageDraw.Draw(im)
    n = 8; s = W / n
    for i in range(-n, 2 * n):
        d.line((i * s, 0, i * s + W, W), fill=(168, 110, 48, 255), width=14)
        d.line((i * s, W, i * s + W, 0), fill=(168, 110, 48, 255), width=14)
    # toasted mottling
    a = np.asarray(im, np.float32); nz = RNG.normal(0, 1, (W // 16, W // 16))
    nz = np.kron(nz, np.ones((16, 16)))[:W, :W]
    a[..., :3] *= (0.93 + 0.05 * nz)[..., None]
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    return im

def tex_awning():
    W, H = 1024, 256
    im = Image.new('RGBA', (W, H), (255, 255, 255, 255)); d = ImageDraw.Draw(im)
    for k in range(12):
        if k % 2 == 0: d.rectangle((k * W / 12, 0, (k + 1) * W / 12, H), fill=(240, 106, 158, 255))
    return im

def tex_socket():
    # the socket's cream face plate (0.72 x 0.86: z SZ - 0.33 .. SZ + 0.53): the "220" stencil at the top above the plug,
    # 4 screws, hazard stripes along the bottom
    W, H = 256, 306
    im = Image.new('RGBA', (W, H), (232, 227, 216, 255)); d = ImageDraw.Draw(im)
    d.rectangle((6, 6, W - 6, H - 6), outline=(150, 146, 138, 255), width=6)
    f = ImageFont.truetype(DJV, 50)
    d.text((W / 2, 22), '220', font=f, fill=(196, 30, 40, 255), anchor='mt')
    d.line((40, 82, W - 40, 82), fill=(196, 30, 40, 255), width=5)
    for x in (24, W - 24):
        for y in (24, H - 24):
            d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=(120, 120, 124, 255)); d.line((x - 7, y, x + 7, y), fill=(60, 60, 64, 255), width=3)
    for k in range(-2, 12):
        d.polygon([(k * 28, H - 46), (k * 28 + 14, H - 46), (k * 28 + 34, H - 16), (k * 28 + 20, H - 16)], fill=(30, 30, 30, 255))
    return im

def tex_plate():
    W, H = 512, 256
    im = Image.new('RGBA', (W, H), (250, 250, 236, 255)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((8, 8, W - 8, H - 8), 26, outline=(40, 80, 160, 255), width=10)
    f = ImageFont.truetype(DJV, 120); d.text((W / 2, H / 2 + 8), 'FROSTY', font=f, fill=(40, 60, 140, 255), anchor='mm')
    return im

def tex_glass():
    W, H = 256, 256
    im = Image.new('RGBA', (W, H), (40, 66, 96, 255)); d = ImageDraw.Draw(im)
    for y in range(H):
        c = int(40 + 50 * (1 - y / H)); d.line((0, y, W, y), fill=(c, c + 30, c + 62, 255))
    d.polygon([(40, 0), (90, 0), (30, H), (-20, H)], fill=(150, 180, 210, 255))
    d.polygon([(110, 0), (125, 0), (65, H), (50, H)], fill=(120, 150, 185, 255))
    return im.filter(ImageFilter.GaussianBlur(3))

def tex_tyre():
    W, H = 512, 128
    im = Image.new('RGBA', (W, H), (30, 30, 34, 255)); d = ImageDraw.Draw(im)
    for k in range(32):
        x = k * W / 32; d.polygon([(x, 0), (x + 8, 0), (x + 16, H), (x + 8, H)], fill=(16, 16, 18, 255))
    return im

def tex_freesign():
    W, H = 512, 192
    im = Image.new('RGBA', (W, H), (255, 255, 255, 255)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((6, 6, W - 6, H - 6), 30, fill=(255, 240, 120, 255), outline=(236, 78, 140, 255), width=14)
    f = font(130); d.text((W / 2, H / 2 + 4), 'FREE', font=f, fill=(236, 78, 140, 255), anchor='mm', stroke_width=6, stroke_fill=(255, 255, 255, 255))
    return im

M = {}
M['upper'] = mat('FrostyWhite', (1, 1, 1), 0.4, tex=image_rgba('t18_upper', tex_upper()))
M['lower'] = mat('FrostyPink', (1, 1, 1), 0.42, tex=image_rgba('t18_lower', tex_lower()))
M['grille'] = mat('FrostyGrille', (1, 1, 1), 0.42, tex=image_rgba('t18_grille', tex_grille()))
M['pink'] = mat('FrostyPinkPlain', hexc(0xf29bbd), 0.42)
M['pinkdk'] = mat('FrostyPinkDark', hexc(0xd8709c), 0.5)
M['white'] = mat('FrostyWhitePlain', hexc(0xfbf7f2), 0.4)
M['chrome'] = mat('FrostyChrome', hexc(0xdfe3e8), 0.22, 0.9)
M['tyre'] = mat('FrostyTyre', (1, 1, 1), 0.9, tex=image_rgba('t18_tyre', tex_tyre()))
M['rubber'] = mat('FrostyRubber', hexc(0x232328), 0.85)
M['glass'] = mat('FrostyGlass', (1, 1, 1), 0.1, 0.1, tex=image_rgba('t18_glass', tex_glass()))
M['dark'] = mat('FrostyDark', hexc(0x2c2a32), 0.75)
M['well'] = mat('FrostyWell', hexc(0x18171c), 0.9)
M['steel'] = mat('FrostyArm', hexc(0xb4bbc4), 0.32, 0.75)
M['joint'] = mat('FrostyJoint', hexc(0x6f7a88), 0.3, 0.8)
M['armpink'] = mat('FrostyArmPink', hexc(0xf07aa8), 0.4, 0.2)
M['waffle'] = mat('FrostyWaffle', (1, 1, 1), 0.78, tex=image_rgba('t18_waffle', tex_waffle()))
M['cream'] = mat('FrostyCream', hexc(0xfff4e2), 0.55)
M['cherry'] = mat('FrostyCherry', hexc(0xe0102a), 0.22, emis=hexc(0xff1030))
M['lens'] = mat('FrostyLens', hexc(0xffc4cc), 0.05, emis=hexc(0xff2040))
M['stem'] = mat('FrostyStem', hexc(0x4f7d2a), 0.6)
M['brass'] = mat('FrostyBrass', hexc(0xdcaa48), 0.3, 0.85)
M['hornin'] = mat('FrostyHornIn', hexc(0x2e2418), 0.8)
M['cable'] = mat('FrostyCable', hexc(0x17171b), 0.45)
M['plug'] = mat('FrostyPlug', hexc(0xffc000), 0.5)      # (review 1: a deeper, less glossy yellow: reads YELLOW from a wide)
M['prong'] = mat('FrostyProng', hexc(0xe2c070), 0.2, 0.9)
M['socket'] = mat('FrostySocket', hexc(0x5a5e66), 0.55, 0.3)
M['face'] = mat('FrostyFace', (1, 1, 1), 0.6, tex=image_rgba('t18_socket', tex_socket()))
M['eye'] = mat('FrostyEye', hexc(0xfffbea), 0.18, emis=hexc(0xfff2c0))
M['iris'] = mat('FrostyIris', hexc(0x5ab4ee), 0.3)
M['pupil'] = mat('FrostyPupil', hexc(0x16161e), 0.35)
M['shine'] = mat('FrostyShine', hexc(0xffffff), 0.1, emis=hexc(0xffffff))
M['tail'] = mat('FrostyTail', hexc(0xd8182c), 0.25, emis=hexc(0xff2030))
M['amber'] = mat('FrostyAmber', hexc(0xffa62a), 0.25)
M['awning'] = mat('FrostyAwning', (1, 1, 1), 0.7, tex=image_rgba('t18_awning', tex_awning()))
M['plate'] = mat('FrostyPlate', (1, 1, 1), 0.5, tex=image_rgba('t18_plate', tex_plate()))
M['tub1'] = mat('FrostyTubPink', hexc(0xffb3cf), 0.6); M['tub2'] = mat('FrostyTubMint', hexc(0xb8f0d8), 0.6); M['tub3'] = mat('FrostyTubChoc', hexc(0x8a5a3c), 0.6)
M['inner'] = mat('FrostyInside', hexc(0x3a3440), 0.8)
M['frost'] = mat('FrostyFrostIn', hexc(0xe8f4ff), 0.5, emis=hexc(0xcfe6ff))
M['free'] = mat('FrostyFreeSign', (1, 1, 1), 0.5, tex=image_rgba('t18_free', tex_freesign()))
M['knob'] = mat('FrostyKnob', hexc(0xe0102a), 0.3)

# ------------------------------------------------------------------------------------------------ geometry helpers
def link(o): SC.collection.objects.link(o); return o

def sel(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o

def mesh_obj(name, bm, m):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    if isinstance(m, (list, tuple)):
        for mm in m: o.data.materials.append(mm)
    elif m is not None: o.data.materials.append(m)
    return o

def smooth(o, ang=40):
    sel(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang)); return o

def apply_mods(o):
    sel(o)
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    return o

def apply_xf(o):
    sel(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

def rbox(name, x0, x1, y0, y1, z0, z1, m, r=0.08, segs=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x = x0 if v.co.x < 0 else x1; v.co.y = y0 if v.co.y < 0 else y1; v.co.z = z0 if v.co.z < 0 else z1
    o = mesh_obj(name, bm, m)
    if r > 0:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = r; md.segments = segs; md.limit_method = 'NONE'; md.harden_normals = False
        apply_mods(o)
    return smooth(o, 35)

def cylz(name, r, z0, z1, m, n=32, loc=(0, 0), bevel=0.0, r1=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r, radius2=(r if r1 is None else r1), depth=z1 - z0)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(loc[0], loc[1], (z0 + z1) / 2))
    o = mesh_obj(name, bm, m)
    if bevel > 0:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'; apply_mods(o)
    return smooth(o, 40)

def orient(o, R, T=(0, 0, 0)):
    o.matrix_world = Matrix.Translation(Vector(T)) @ R.to_4x4() @ o.matrix_world; apply_xf(o); return o

def rotX(a): return Matrix.Rotation(a, 3, 'X')
def rotY(a): return Matrix.Rotation(a, 3, 'Y')
def rotZ(a): return Matrix.Rotation(a, 3, 'Z')

def cyl_y(name, r, y0, y1, m, x, z, n=32, bevel=0.0, r1=None):
    o = cylz(name, r, y0, y1, m, n, bevel=bevel, r1=r1)     # along z, then turn so z -> +y
    return orient(o, rotX(-PI / 2), (x, 0, z))

def cyl_x(name, r, x0, x1, m, y, z, n=32, bevel=0.0, r1=None):
    o = cylz(name, r, x0, x1, m, n, bevel=bevel, r1=r1)
    return orient(o, rotY(PI / 2), (0, y, z))

def lathe(name, prof, m, n=48, cap_bot=False, cap_top=False):
    """surface of revolution around Z; prof = [(r, z)] bottom -> top"""
    bm = bmesh.new(); rings = []
    for r, z in prof:
        rings.append([bm.verts.new((r * math.cos(2 * PI * i / n), r * math.sin(2 * PI * i / n), z)) for i in range(n)])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n; bm.faces.new((a[i], a[j], b[j], b[i]))
    if cap_bot: bm.faces.new(rings[0][::-1])
    if cap_top: bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return smooth(mesh_obj(name, bm, m), 60)

def sweep(name, pts, radii, m, ring=12, caps=True, uv_len=1.0):
    """tube along pts (list of Vector), radius per point (float or list); parallel-transport frames; UV: u around, v along"""
    pts = [Vector(p) for p in pts]; n = len(pts)
    if not isinstance(radii, (list, tuple)): radii = [radii] * n
    T = []
    for i in range(n):
        a = pts[max(0, i - 1)]; b = pts[min(n - 1, i + 1)]; t = (b - a); T.append(t.normalized() if t.length > 1e-9 else Vector((1, 0, 0)))
    up = Vector((0, 0, 1)) if abs(T[0].z) < 0.9 else Vector((1, 0, 0))
    N = (up - T[0] * up.dot(T[0])).normalized(); frames = []
    for i in range(n):
        if i:
            ax = T[i - 1].cross(T[i])
            if ax.length > 1e-9:
                ang = math.acos(max(-1, min(1, T[i - 1].dot(T[i])))); N = (Matrix.Rotation(ang, 3, ax.normalized()) @ N)
        N = (N - T[i] * N.dot(T[i])).normalized(); frames.append((N.copy(), T[i].cross(N).normalized()))
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); rings = []
    for i in range(n):
        Nn, B = frames[i]; rings.append([bm.verts.new(pts[i] + radii[i] * (math.cos(2 * PI * k / ring) * Nn + math.sin(2 * PI * k / ring) * B)) for k in range(ring)])
    s = [0.0]
    for i in range(1, n): s.append(s[-1] + (pts[i] - pts[i - 1]).length)
    for i in range(n - 1):
        for k in range(ring):
            j = (k + 1) % ring; f = bm.faces.new((rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]))
            for l, (uu, vv) in zip(f.loops, ((k / ring, s[i] / uv_len), ((k + 1) / ring, s[i] / uv_len), ((k + 1) / ring, s[i + 1] / uv_len), (k / ring, s[i + 1] / uv_len))):
                l[uvl].uv = (uu, vv)
    if caps:
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return smooth(mesh_obj(name, bm, m), 70)

def sphere(name, r, loc, m, seg=32, rings=16, scale=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) + Vector(loc)
    return smooth(mesh_obj(name, bm, m), 80)

def torus(name, R, r, m, maj=40, mino=12, arc=2 * PI, a0=0.0):
    """torus in the XY plane around Z (arc from a0)"""
    pts = [Vector((R * math.cos(a0 + arc * k / maj), R * math.sin(a0 + arc * k / maj), 0)) for k in range(maj + 1)]
    if arc >= 2 * PI - 1e-6: pts = pts[:-1] + [pts[0]]
    return sweep(name, pts, r, m, mino, caps=arc < 2 * PI - 1e-6)

def boolean(o, cutter, op='DIFFERENCE'):
    md = o.modifiers.new('b', 'BOOLEAN'); md.operation = op; md.object = cutter
    try: md.solver = 'EXACT'
    except Exception: pass
    apply_mods(o); bpy.data.objects.remove(cutter, do_unlink=True); return o

def join(objs, name):
    objs = [o for o in objs if o is not None]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = name; return o

def empty(name, loc=(0, 0, 0), parent=None):
    e = link(bpy.data.objects.new(name, None)); e.empty_display_size = 0.3; e.location = loc
    if parent is not None: parent_keep(e, parent)
    return e

def parent_keep(child, par):
    bpy.context.view_layer.update()
    mw = child.matrix_world.copy(); child.parent = par; child.matrix_parent_inverse = Matrix.Identity(4)
    child.matrix_world = mw
    return child

def set_origin(o, p):
    p = Vector(p); o.data.transform(Matrix.Translation(-p)); o.location = o.location + p; return o

def uv_box(o, fn):
    """UV each face by its dominant normal axis: fn(axis, sign, co) -> (u, v)"""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i])); sg = 1 if n[ax] > 0 else -1
        for l in f.loops: l[uvl].uv = fn(ax, sg, l.vert.co)
    bm.to_mesh(me); bm.free(); return o

def bolt(name, loc, normal, m, r=0.035, h=0.03):
    o = cylz(name, r, 0, h, m, 6)
    n = Vector(normal).normalized(); q = Vector((0, 0, 1)).rotation_difference(n)
    return orient(o, q.to_matrix(), loc)

# ================================================================================================ BUILD
X0, X1 = -3.6, 1.3          # box body
YW = 1.35                    # half width of the box
ZL0, ZL1 = 0.68, 1.74        # pink lower band
ZU0, ZU1 = 1.64, 3.02        # white upper box
WX = (-2.35, 2.25); WR = 0.52; WY = 1.2

root = empty('Frosty')
body = empty('Body', (0, 0, 0), root)
shell = empty('Shell', (0, 0, 0), body)
lower = empty('Lower', (0, 0, 0), shell)
upper = empty('Upper', (-1.15, 0, ZU0), shell)
cab = empty('Cab', (X1, 0, 1.62), shell)

# ---------------------------------------------------------------- LOWER: pink band with real wheel wells
lw = rbox('LowerBox', X0, X1 + 0.02, -YW + 0.01, YW - 0.01, ZL0, ZL1, M['lower'], 0.2, 4)
def uv_lower(ax, sg, co):
    if ax == 1:   # sides: Blender +Y = street (top half of the atlas: v 0.5 .. 1), -Y = kerb (v 0 .. 0.5)
        v = (co.z - ZL0) / (ZL1 - ZL0)
        if sg > 0: return ((X1 - co.x) / (X1 - X0), 0.5 + 0.5 * v)
        return ((co.x - X0) / (X1 - X0), 0.5 * v)
    return (0.005, 0.005)
for x in (WX[0],):
    for s in (1, -1):
        cut = cyl_y('cut', 0.66, -0.55 if s > 0 else -1.6, 1.6 if s > 0 else 0.55, M['well'], x, 0.52, 40)
        cut.location.y += 0.0
        # only cut the outer 0.5 of each side
        cut2 = cyl_y('cut', 0.66, (0.85 if s > 0 else -1.6), (1.6 if s > 0 else -0.85), M['well'], x, 0.52, 40)
        bpy.data.objects.remove(cut, do_unlink=True)
        boolean(lw, cut2)
uv_box(lw, uv_lower)
parts_lower = [lw]
# wheel-well liners (dark half shells inside the cuts) + pink fender flares round the arches
for x in WX:
    for s in (1, -1):
        y0, y1 = (0.84, 1.36) if s > 0 else (-1.36, -0.84)
        liner = lathe('liner', [(0.62, 0), (0.64, 0)], M['well'], 40)   # placeholder replaced below
        bpy.data.objects.remove(liner, do_unlink=True)
        pts = [Vector((x + 0.64 * math.cos(a), 0, 0.52 + 0.64 * math.sin(a))) for a in np.linspace(-0.12, PI + 0.12, 30)]
        # a curved strip (a half-cylinder shell) = sweep a thin rectangle: build as a bmesh band
        bm = bmesh.new(); rows = []
        for yy in (y0, y1):
            rows.append([bm.verts.new((p.x, yy, p.z)) for p in pts])
        for i in range(len(pts) - 1):
            bm.faces.new((rows[0][i], rows[0][i + 1], rows[1][i + 1], rows[1][i]))
        cap = [bm.verts.new((p.x, (y0 if s > 0 else y1), p.z)) for p in pts]
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        lo = mesh_obj('Liner', bm, M['well']); md = lo.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.03; apply_mods(lo)
        parts_lower.append(lo)
        fl = torus('Fender', 0.68, 0.075, M['pinkdk'], 30, 10, PI + 0.3, -0.15)
        orient(fl, rotX(PI / 2)); fl.scale = (1, 1.6, 1); apply_xf(fl); orient(fl, Matrix.Identity(3), (x, s * (YW - 0.02), 0.52))
        parts_lower.append(fl)
# the cab's lower (hood) has its own wheel well (front wheels)
# chassis + bumpers + step + rear doors (on the rear face of the box) + tail lights + plate
parts_lower.append(rbox('Chassis', -3.35, 3.3, -1.02, 1.02, 0.36, 0.74, M['dark'], 0.05, 2))
for s in (1, -1):   # axle housings
    pass
parts_lower.append(cyl_y('AxleR', 0.09, -1.05, 1.05, M['dark'], WX[0], 0.52, 16))
parts_lower.append(cyl_y('AxleF', 0.09, -1.05, 1.05, M['dark'], WX[1], 0.52, 16))
parts_lower.append(rbox('BumperR', X0 - 0.16, X0 + 0.06, -1.37, 1.37, 0.62, 0.98, M['chrome'], 0.08, 3))
parts_lower.append(rbox('StepR', X0 - 0.42, X0 - 0.1, -0.8, 0.8, 0.5, 0.58, M['rubber'], 0.02, 1))
for sy in (-0.42, 0.42):
    parts_lower.append(rbox('TailL', X0 - 0.05, X0 + 0.02, sy - 0.2 * (1 if sy > 0 else -1) - 0.13, sy - 0.2 * (1 if sy > 0 else -1) + 0.13, 1.18, 1.46, M['tail'], 0.03, 2))
for sy in (-1.1, 1.1):
    parts_lower.append(rbox('TailLamp', X0 - 0.06, X0 + 0.02, sy - 0.14, sy + 0.14, 1.2, 1.52, M['tail'], 0.04, 2))
    parts_lower.append(rbox('Indic', X0 - 0.06, X0 + 0.02, sy - 0.14, sy + 0.14, 1.06, 1.18, M['amber'], 0.03, 2))
pl = rbox('Plate', X0 - 0.2, X0 - 0.15, -0.36, 0.36, 0.7, 0.92, M['plate'], 0.01, 1)
uv_box(pl, lambda ax, sg, co: ((0.36 - co.y) / 0.72, (co.z - 0.7) / 0.22) if ax == 0 else (0.02, 0.02))
parts_lower.append(pl)
# kerb-side step under the serving window + a fuel cap on the street side
parts_lower.append(rbox('SideStep', -2.6, -1.1, -YW - 0.18, -YW + 0.1, 0.52, 0.6, M['chrome'], 0.02, 1))
parts_lower.append(cyl_y('FuelCap', 0.11, YW - 0.03, YW + 0.03, M['chrome'], -0.35, 1.2, 24, 0.01))
# chrome seam trim between the pink band and the white box (covers the overlap: no coplanar faces)
parts_lower.append(rbox('Trim', X0 - 0.01, X1 + 0.03, -YW - 0.025, YW + 0.025, 1.64, 1.75, M['chrome'], 0.04, 2))
LOWER = join(parts_lower, 'LowerMesh'); parent_keep(LOWER, lower)

# ---------------------------------------------------------------- SOCKET + PLUG (street side, three z -1.35 -> Blender y +1.35)
SX, SZ = -1.45, 1.16
sock = empty('Socket', (SX, YW, SZ), lower)
sb = rbox('SocketBox', SX - 0.43, SX + 0.43, YW - 0.02, YW + 0.16, SZ - 0.4, SZ + 0.6, M['socket'], 0.05, 3)
fp = rbox('SocketFace', SX - 0.36, SX + 0.36, YW + 0.16, YW + 0.18, SZ - 0.33, SZ + 0.53, M['face'], 0.008, 1)
uv_box(fp, lambda ax, sg, co: ((SX + 0.36 - co.x) / 0.72, (co.z - (SZ - 0.33)) / 0.86) if ax == 1 else (0.5, 0.5))
flap = rbox('SocketFlap', SX - 0.33, SX + 0.33, YW + 0.18, YW + 0.22, SZ + 0.6, SZ + 0.74, M['socket'], 0.02, 2)   # the open flip cover above
hinge = cyl_x('SocketHinge', 0.03, SX - 0.34, SX + 0.34, M['chrome'], YW + 0.19, SZ + 0.6, 12)
screws = [bolt('scr', (SX + dx, YW + 0.16, SZ + dz), (0, 1, 0), M['chrome'], 0.03, 0.02) for dx in (-0.39, 0.39) for dz in (-0.36, 0.56)]
SOCK = join([sb, fp, flap, hinge] + screws, 'SocketMesh'); parent_keep(SOCK, sock)
plug = empty('Plug', (SX, YW + 0.18, SZ), sock)
pb = rbox('PlugBody', SX - 0.31, SX + 0.31, YW + 0.18, YW + 0.66, SZ - 0.28, SZ + 0.28, M['plug'], 0.12, 4)
ribs = [rbox('PlugRib', SX - 0.325, SX + 0.325, YW + 0.3 + k * 0.08, YW + 0.34 + k * 0.08, SZ - 0.22, SZ + 0.22, M['plug'], 0.015, 1) for k in range(3)]
ribs += [rbox('PlugRibT', SX - 0.22, SX + 0.22, YW + 0.3 + k * 0.08, YW + 0.34 + k * 0.08, SZ - 0.295, SZ + 0.295, M['plug'], 0.015, 1) for k in range(3)]
collar = rbox('PlugCollar', SX - 0.13, SX + 0.13, YW + 0.64, YW + 0.74, SZ - 0.11, SZ + 0.11, M['rubber'], 0.04, 3)
boot = cyl_y('PlugBoot', 0.085, YW + 0.72, YW + 0.84, M['rubber'], SX, SZ, 20, 0.02, r1=0.06)
prongs = [rbox('Prong', SX + dx - 0.035, SX + dx + 0.035, YW + 0.02, YW + 0.19, SZ - 0.07, SZ + 0.07, M['prong'], 0.015, 2) for dx in (-0.11, 0.11)]
PLUG = join([pb, collar, boot] + ribs + prongs, 'PlugMesh'); parent_keep(PLUG, plug)

# ---------------------------------------------------------------- UPPER: white box, lettering, serving window, awning, roof
up = rbox('UpperBox', X0, X1, -YW, YW, ZU0, ZU1, M['upper'], 0.26, 4)
def uv_upper(ax, sg, co):
    if ax == 1:
        v = (co.z - ZU0) / (ZU1 - ZU0)
        if sg > 0: return ((X1 - co.x) / (X1 - X0), 0.5 + 0.5 * v)
        return ((co.x - X0) / (X1 - X0), 0.5 * v)
    return (0.005, 0.005)
uv_box(up, uv_upper)
pu = [up]
# roof: a low pink crown trim + chrome roof rails on posts round the edge
pu.append(rbox('RoofTrim', X0 + 0.12, X1 - 0.12, -YW + 0.12, YW - 0.12, ZU1 - 0.04, ZU1 + 0.05, M['pink'], 0.04, 2))
rail_pts = []
for (xa, ya) in ((X0 + 0.25, -YW + 0.18), (X1 - 0.25, -YW + 0.18)):
    pass
for side in (-1, 1):
    y = side * (YW - 0.16)
    pu.append(sweep('Rail', [Vector((X0 + 0.3, y, ZU1 + 0.28)), Vector((X1 - 0.3, y, ZU1 + 0.28))], 0.035, M['chrome'], 10))
    for x in np.linspace(X0 + 0.35, X1 - 0.35, 5):
        pu.append(cylz('Post', 0.025, ZU1 + 0.02, ZU1 + 0.28, M['chrome'], 10, (x, y)))
for x in (X0 + 0.3, X1 - 0.3):
    pu.append(sweep('RailX', [Vector((x, -(YW - 0.16), ZU1 + 0.28)), Vector((x, YW - 0.16, ZU1 + 0.28))], 0.035, M['chrome'], 10))
# a roof vent (behind the cone)
pu.append(rbox('Vent', 0.25, 0.95, -0.95, -0.35, ZU1, ZU1 + 0.16, M['white'], 0.05, 2))
pu.append(rbox('VentLid', 0.2, 1.0, -1.0, -0.3, ZU1 + 0.16, ZU1 + 0.2, M['pinkdk'], 0.02, 1))
# rear: two doors (seams + handles) + a little ladder
for sy in (-1, 1):
    pu.append(rbox('DoorSeam', X0 - 0.012, X0 + 0.02, -0.01, 0.01, ZL0 + 0.1, ZU1 - 0.2, M['dark'], 0.0, 1))
    pu.append(rbox('DoorHandle', X0 - 0.06, X0 + 0.02, sy * 0.12 - 0.03, sy * 0.12 + 0.03, 1.9, 2.25, M['chrome'], 0.02, 2))
pu.append(rbox('RearWin', X0 - 0.02, X0 + 0.02, -0.9, -0.2, 2.25, 2.75, M['glass'], 0.04, 2))
pu.append(rbox('RearWin2', X0 - 0.02, X0 + 0.02, 0.2, 0.9, 2.25, 2.75, M['glass'], 0.04, 2))
# SERVING WINDOW (kerb side, Blender y = -YW): chrome frame + glass + freezer tubs behind + counter shelf
WX0, WX1, WZ0, WZ1 = -2.8, -0.6, 1.78, 2.72
pu.append(rbox('WinBack', WX0 + 0.05, WX1 - 0.05, -YW - 0.012, -YW + 0.02, WZ0 + 0.05, WZ1 - 0.05, M['inner'], 0.02, 1))
for (a, b, c, d) in ((WX0, WX1, WZ1 - 0.06, WZ1 + 0.04), (WX0, WX1, WZ0 - 0.04, WZ0 + 0.06), (WX0 - 0.05, WX0 + 0.05, WZ0, WZ1), (WX1 - 0.05, WX1 + 0.05, WZ0, WZ1)):
    pu.append(rbox('WinFrame', a, b, -YW - 0.06, -YW + 0.02, c, d, M['chrome'], 0.02, 2))
pu.append(rbox('WinGlass', WX0 + 0.05, (WX0 + WX1) / 2 + 0.04, -YW - 0.04, -YW - 0.025, WZ0 + 0.06, WZ1 - 0.06, M['glass'], 0.005, 1))   # the slid-open pane (left half)
for k, mm in enumerate((M['tub1'], M['tub2'], M['tub3'], M['tub1'])):     # the freezer tubs in the open half
    x = (WX0 + WX1) / 2 + 0.2 + k * 0.24
    pu.append(cylz('Tub', 0.1, WZ0 + 0.06, WZ0 + 0.26, mm, 16, (x, -YW + 0.0)))
pu.append(rbox('Shelf', WX0 - 0.1, WX1 + 0.1, -YW - 0.36, -YW + 0.02, WZ0 - 0.1, WZ0 - 0.04, M['white'], 0.02, 2))
for x in (WX0 + 0.1, WX1 - 0.1):
    pu.append(sweep('ShelfArm', [Vector((x, -YW, WZ0 - 0.32)), Vector((x, -YW - 0.33, WZ0 - 0.1))], 0.018, M['chrome'], 8))
# AWNING: a slanted striped canopy + a scalloped valance (both double-thick plates: no single-sided planes)
AZ0, AY0, AY1, AZ1 = WZ1 + 0.18, -YW - 0.02, -YW - 0.78, WZ1 - 0.1
bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
ax0, ax1 = WX0 - 0.2, WX1 + 0.2
vs = [bm.verts.new(p) for p in ((ax0, AY0, AZ0), (ax1, AY0, AZ0), (ax1, AY1, AZ1), (ax0, AY1, AZ1))]
f = bm.faces.new(vs)
for l, uv in zip(f.loops, ((0, 1), (1, 1), (1, 0), (0, 0))): l[uvl].uv = uv
aw = mesh_obj('Awning', bm, M['awning']); md = aw.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.03; apply_mods(aw)
bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); nS = 12; top = []; botv = []
for k in range(nS * 8 + 1):
    u = k / (nS * 8); x = ax0 + (ax1 - ax0) * u
    sc = abs(math.sin(PI * u * nS)); top.append(bm.verts.new((x, AY1 - 0.01, AZ1))); botv.append(bm.verts.new((x, AY1 - 0.01, AZ1 - 0.1 - 0.12 * sc)))
for k in range(len(top) - 1):
    f = bm.faces.new((botv[k], botv[k + 1], top[k + 1], top[k]))
    for l, uv in zip(f.loops, ((k / (len(top) - 1), 0), ((k + 1) / (len(top) - 1), 0), ((k + 1) / (len(top) - 1), 1), (k / (len(top) - 1), 1))): l[uvl].uv = uv
val = mesh_obj('Valance', bm, M['awning']); md = val.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.025; apply_mods(val)
for x in (ax0 + 0.05, ax1 - 0.05):
    pu.append(sweep('AwnStrut', [Vector((x, -YW, AZ0 - 0.35)), Vector((x, AY1 + 0.04, AZ1 + 0.01))], 0.018, M['chrome'], 8))
pu += [aw, val]
UPPER = join(pu, 'UpperMesh'); parent_keep(UPPER, upper)

# FREE sign (the NEW truck only; the rig hides it on the old one): a board on two posts above the cab end of the roof
fs = rbox('FreeBoard', X1 - 0.75, X1 - 0.65, -0.85, 0.85, ZU1 + 0.38, ZU1 + 0.98, M['free'], 0.03, 2)
uv_box(fs, lambda ax, sg, co: ((0.85 - co.y) / 1.7 if sg > 0 else (co.y + 0.85) / 1.7, (co.z - ZU1 - 0.38) / 0.6) if ax == 0 else (0.02, 0.5))
fsp = [cylz('FreePost', 0.03, ZU1, ZU1 + 0.4, M['chrome'], 10, (X1 - 0.7, sy)) for sy in (-0.6, 0.6)]
freeE = empty('FreeSign', (X1 - 0.7, 0, ZU1), upper); FREE = join([fs] + fsp, 'FreeSignMesh'); parent_keep(FREE, freeE)

# ---------------------------------------------------------------- SPEAKER: brass horn on the street side rear upper corner
SPX, SPY, SPZ = -3.05, YW + 0.02, 2.62
spk = empty('Speaker', (SPX, SPY, SPZ), upper)
mount = [rbox('SpkPlate', SPX - 0.26, SPX + 0.26, YW - 0.01, YW + 0.07, SPZ - 0.2, SPZ + 0.2, M['brass'], 0.04, 2)]
mount += [bolt('sb', (SPX + dx, YW + 0.07, SPZ + dz), (0, 1, 0), M['chrome'], 0.025, 0.02) for dx in (-0.2, 0.2) for dz in (-0.14, 0.14)]
mount.append(cyl_y('SpkNeck', 0.11, YW + 0.05, YW + 0.3, M['brass'], SPX, SPZ, 20, 0.01))
mount.append(sphere('SpkDriver', 0.2, (SPX, YW + 0.32, SPZ), M['brass'], 24, 12, (1, 0.7, 1)))
SPKM = join(mount, 'SpeakerMount'); parent_keep(SPKM, spk)
horn = empty('Horn', (SPX, YW + 0.42, SPZ), spk)
prof = [(0.1 + 0.46 * (u ** 2.7), 0.78 * u) for u in np.linspace(0, 1, 18)]
hout = lathe('HornBell', prof, M['brass'], 48); md = hout.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.02; apply_mods(hout)
# dents in the brass (a few soft pushes, deterministic)
for v in hout.data.vertices:
    p = v.co; a = math.atan2(p.y, p.x)
    d = 0.018 * math.exp(-((a - 1.1) ** 2) / 0.05 - ((p.z - 0.52) ** 2) / 0.01) + 0.012 * math.exp(-((a + 2.0) ** 2) / 0.04 - ((p.z - 0.66) ** 2) / 0.006)
    rr = math.hypot(p.x, p.y)
    if rr > 1e-6: v.co.x -= p.x / rr * d; v.co.y -= p.y / rr * d
bead = torus('HornBead', 0.56, 0.03, M['brass'], 48, 10); bead.location.z = 0.78; apply_xf(bead)
throat = lathe('HornThroat', [(0.0, 0.25), (0.11, 0.27), (0.44, 0.72)], M['hornin'], 32)
grill = [sweep('HornGrill', [Vector((-math.sqrt(0.16 - (k * 0.11) ** 2), k * 0.11, 0.7)), Vector((math.sqrt(0.16 - (k * 0.11) ** 2), k * 0.11, 0.7))], 0.008, M['dark'], 6) for k in range(-3, 4)]
H = join([hout, bead, throat] + grill, 'HornMesh')
# the bell points out (+Y) and back (-X): along Z -> rotate so Z goes to the direction (-0.42, 0.9, 0.05)
dirv = Vector((-0.6, 0.8, 0.05)).normalized(); q = Vector((0, 0, 1)).rotation_difference(dirv)
orient(H, q.to_matrix(), (SPX, YW + 0.36, SPZ)); parent_keep(H, horn)

# ---------------------------------------------------------------- CABLE: a thick black coil from the speaker to the plug's boot
def ctrl_cable():
    # base path (Blender coords), always y >= YW + 0.12 (outside the body), ending at the plug boot (y YW + 0.86)
    return [Vector(p) for p in ((SPX + 0.05, YW + 0.2, SPZ - 0.22), (SPX - 0.15, YW + 0.3, 2.1), (SPX - 0.05, YW + 0.34, 1.55),
                                (-2.6, YW + 0.36, 1.32), (-2.0, YW + 0.5, 1.2), (SX - 0.1, YW + 0.95, SZ + 0.02), (SX, YW + 0.88, SZ))]
def catmull(P, n):
    out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1]); return out
base = catmull(ctrl_cable(), 40)
L = [0.0]
for i in range(1, len(base)): L.append(L[-1] + (base[i] - base[i - 1]).length)
pts = []; turns = 13
for i, c in enumerate(base):
    u = L[i] / L[-1]
    t = (base[min(len(base) - 1, i + 1)] - base[max(0, i - 1)]).normalized()
    n1 = t.cross(Vector((0, 1, 0)));
    if n1.length < 1e-6: n1 = t.cross(Vector((1, 0, 0)))
    n1.normalize(); n2 = t.cross(n1).normalized()
    coil = min(1, u / 0.06, (1 - u) / 0.1) if 0 < u < 1 else 0
    a = u * turns * 2 * PI
    pts.append(c + n1 * math.cos(a) * 0.085 * coil + n2 * math.sin(a) * 0.085 * coil)
fine = catmull(pts, 3)
cable = sweep('CableMesh', fine, 0.045, M['cable'], 10)
cableE = empty('Cable', (0, 0, 0), lower); parent_keep(cable, cableE)

# ---------------------------------------------------------------- CAB: hood + raked cab + windshield + the smiling grille + EYES
cp = []
hood = rbox('Hood', X1 - 0.04, 3.6, -1.3, 1.3, ZL0, 1.62, M['grille'], 0.22, 4)
for x in (WX[1],):
    for s in (1, -1):
        cut = cyl_y('cut', 0.66, (0.85 if s > 0 else -1.6), (1.6 if s > 0 else -0.85), M['well'], x, 0.52, 40)
        boolean(hood, cut)
def uv_hood(ax, sg, co):
    if ax == 0 and sg > 0: return ((co.y + 1.3) / 2.6 if False else (1.3 - co.y) / 2.6 * -1 + 1, (co.z - ZL0) / (1.62 - ZL0))
    return (0.02, 0.95)
# the front face (+X) shows the grille: viewer at +X looking -X, right = -Y -> u = (-y + 1.3) / 2.6 ... mirrored check: u
uv_box(hood, lambda ax, sg, co: (((co.y + 1.3) / 2.6), (co.z - ZL0) / (1.62 - ZL0)) if (ax == 0 and sg > 0) else (0.02, 0.97))
cp.append(hood)
# raked cab (prism in XZ, extruded along Y)
prof = [(X1 - 0.05, 1.56), (3.02, 1.56), (2.62, 2.58), (X1 - 0.05, 2.58)]
bm = bmesh.new(); a = [bm.verts.new((x, -1.24, z)) for x, z in prof]; b = [bm.verts.new((x, 1.24, z)) for x, z in prof]
bm.faces.new(a[::-1]); bm.faces.new(b)
for i in range(4):
    j = (i + 1) % 4; bm.faces.new((a[i], a[j], b[j], b[i]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
cabu = mesh_obj('CabUpper', bm, M['white']); md = cabu.modifiers.new('bv', 'BEVEL'); md.width = 0.2; md.segments = 4; md.limit_method = 'NONE'; apply_mods(cabu); smooth(cabu, 35)
cp.append(cabu)
# windshield: a panel on the raked face, 0.02 proud along its normal
n = Vector((1.02, 0, 0.4)).normalized()     # raked face normal (rise 1.02 over run 0.4)
c0 = Vector(((3.02 + 2.62) / 2, 0, (1.56 + 2.58) / 2)) + n * 0.012
bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
up_d = Vector((-0.4, 0, 1.02)).normalized()
corn = [c0 + up_d * hh + Vector((0, ww, 0)) for hh, ww in ((-0.36, -1.0), (-0.36, 1.0), (0.36, 1.0), (0.36, -1.0))]
f = bm.faces.new([bm.verts.new(p) for p in corn])
for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uvl].uv = uv
ws = mesh_obj('Windshield', bm, M['glass']); md = ws.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.02; md.offset = 1; apply_mods(ws)
cp.append(ws)
for s in (1, -1):    # cab side windows + door seams + handle + mirror
    yy = s * 1.245
    w = rbox('SideWin', 1.55, 2.55, yy - 0.012, yy + 0.012, 1.86, 2.4, M['glass'], 0.04, 2); w.location.y += s * 0.003; apply_xf(w); cp.append(w)
    cp.append(rbox('DoorSeamA', 1.42, 1.45, s * 1.3 - 0.01, s * 1.3 + 0.012, 0.8, 1.6, M['dark'], 0, 1))
    cp.append(rbox('DoorSeamB', 2.78, 2.81, s * 1.3 - 0.01, s * 1.3 + 0.012, 0.8, 1.55, M['dark'], 0, 1))
    cp.append(rbox('DoorHandleC', 1.6, 1.82, s * 1.31 - 0.02, s * 1.31 + 0.03, 1.4, 1.46, M['chrome'], 0.015, 2))
    cp.append(sweep('MirrorArm', [Vector((2.65, s * 1.25, 1.95)), Vector((2.75, s * 1.5, 2.05)), Vector((2.75, s * 1.62, 2.12))], 0.025, M['chrome'], 8))
    cp.append(rbox('Mirror', 2.68, 2.84, s * 1.58, s * 1.58 + s * 0.2 if s > 0 else s * 1.58, 2.0, 2.32, M['chrome'], 0.04, 2) if s > 0 else
              rbox('Mirror', 2.68, 2.84, -1.78, -1.58, 2.0, 2.32, M['chrome'], 0.04, 2))
for s in (1, -1):   # wipers
    cp.append(sweep('Wiper', [Vector((2.98, s * 0.15, 1.62)), Vector((2.86, s * 0.85, 1.95))], 0.016, M['dark'], 6))
cp.append(rbox('BumperF', 3.5, 3.76, -1.33, 1.33, 0.4, 0.72, M['chrome'], 0.1, 3))
pf = rbox('PlateF', 3.75, 3.79, -0.32, 0.32, 0.46, 0.66, M['plate'], 0.01, 1)
uv_box(pf, lambda ax, sg, co: ((co.y + 0.32) / 0.64, (co.z - 0.46) / 0.2) if ax == 0 else (0.02, 0.02)); cp.append(pf)
for s in (1, -1):
    cp.append(rbox('IndicF', 3.55, 3.63, s * 1.13 - 0.09, s * 1.13 + 0.09, 0.8, 0.9, M['amber'], 0.03, 2))
CABM = join(cp, 'CabMesh'); parent_keep(CABM, cab)
# the EYES (headlights): chrome bezel, a glowing white dome, a blue iris + pupil + a shine dot, a pink brow lid on top
EYEZ, EYEY, EYER = 1.42, 0.86, 0.25
for nm, s in (('EyeL', 1), ('EyeR', -1)):
    e = empty(nm, (3.6, s * EYEY, EYEZ), cab)
    parts = []
    bz = torus('Bezel', EYER + 0.03, 0.05, M['chrome'], 40, 10); orient(bz, rotY(PI / 2), (3.62, s * EYEY, EYEZ)); parts.append(bz)
    dome = sphere('Dome', EYER, (0, 0, 0), M['eye'], 32, 16, (0.45, 1, 1))
    bmd = bmesh.new(); bmd.from_mesh(dome.data)
    bmesh.ops.delete(bmd, geom=[v for v in bmd.verts if v.co.x < -0.001], context='VERTS'); bmd.to_mesh(dome.data); bmd.free()
    dome.location = (3.6, s * EYEY, EYEZ); apply_xf(dome); parts.append(dome)
    # pupils look slightly toward the centre-line (a friendly gaze)
    iy = s * EYEY - s * 0.03
    ir = cyl_x('Iris', 0.12, 3.6 + 0.1, 3.6 + 0.118, M['iris'], iy, EYEZ + 0.01, 28); parts.append(ir)
    pp = cyl_x('Pupil', 0.065, 3.6 + 0.117, 3.6 + 0.124, M['pupil'], iy, EYEZ + 0.01, 24); parts.append(pp)
    sh = cyl_x('Shine', 0.025, 3.6 + 0.122, 3.6 + 0.127, M['shine'], iy - 0.03 * s, EYEZ + 0.06, 12); parts.append(sh)
    EM = join(parts, nm + 'Mesh'); parent_keep(EM, e)

# ---------------------------------------------------------------- WHEELS (under the root: they do not bounce with the body)
def wheel(nm, x, s):
    e = empty(nm, (x, s * WY, WR), root)
    prof = [(0.3, -0.2), (0.44, -0.21), (0.5, -0.19), (0.52, -0.12), (0.52, 0.12), (0.5, 0.19), (0.44, 0.21), (0.3, 0.2)]
    ty = lathe('Tyre', prof, M['tyre'], 40)
    # UVs: u around for the tread texture
    me = ty.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops:
            p = l.vert.co; l[uvl].uv = ((math.atan2(p.y, p.x) / (2 * PI)) % 1.0, (p.z + 0.21) / 0.42)
    bm.to_mesh(me); bm.free()
    inner = cylz('Rim', 0.31, -0.19, 0.19, M['white'], 32)
    hub = lathe('Hubcap', [(0.3, 0.19), (0.28, 0.21), (0.2, 0.235), (0.08, 0.25), (0.0, 0.252)], M['chrome'], 32)
    dot = cylz('HubDot', 0.07, 0.245, 0.27, M['pink'], 20)
    nuts = [cylz('Nut', 0.025, 0.2, 0.245, M['chrome'], 6, (0.15 * math.cos(2 * PI * k / 5), 0.15 * math.sin(2 * PI * k / 5))) for k in range(5)]
    W = join([ty, inner, hub, dot] + nuts, nm + 'Mesh')
    # built around Z with the hubcap at +Z: turn so the hubcap faces outward (+Y for s = 1, -Y for s = -1)
    orient(W, rotX(-PI / 2 if s > 0 else PI / 2), (x, s * WY, WR)); parent_keep(W, e)
for nm, x, s in (('WheelFL', WX[1], 1), ('WheelFR', WX[1], -1), ('WheelRL', WX[0], 1), ('WheelRR', WX[0], -1)):
    wheel(nm, x, s)

# ---------------------------------------------------------------- the GIANT CONE + CHERRY searchlight (on the roof)
CX, CY, CZ = -0.4, -0.45, 3.06
coneE = empty('Cone', (CX, CY, CZ), body)
cpart = []
cpart.append(lathe('Holder', [(0.0, 0.0), (0.62, 0.0), (0.64, 0.05), (0.6, 0.18), (0.42, 0.22), (0.0, 0.22)], M['pink'], 40))
# waffle cone: tip in the holder (z 0.16, r 0.12) to the rim (z 1.58, r 0.8); waffle UVs from angle / height
wc = lathe('Waffle', [(0.1, 0.12), (0.8, 1.58)], M['waffle'], 48)
me = wc.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
for f in bm.faces:
    us = [((math.atan2(l.vert.co.y, l.vert.co.x) / (2 * PI)) % 1.0) for l in f.loops]
    if max(us) - min(us) > 0.5: us = [u + 1 if u < 0.5 else u for u in us]
    for l, u in zip(f.loops, us): l[uvl].uv = (u * 4, l.vert.co.z * 2.2)
bm.to_mesh(me); bm.free(); md = wc.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.03; apply_mods(wc); cpart.append(wc)
rim = torus('ConeRim', 0.8, 0.075, M['waffle'], 48, 12); rim.location.z = 1.58; apply_xf(rim); cpart.append(rim)
# soft-serve swirl: a fat tube wound up a cone (3.2 turns), radius tapering, ending in the classic curl
sw = []
NT = 220
for k in range(NT + 1):
    u = k / NT; a = u * 3.2 * 2 * PI
    R = 0.62 * (1 - u) ** 1.05 + 0.02; z = 1.72 + 1.28 * (u ** 0.92)
    sw.append(Vector((R * math.cos(a), R * math.sin(a), z)))
tip = sw[-1]
sw += [tip + Vector((0.05, 0.04, 0.12)), tip + Vector((0.02, 0.1, 0.2))]
rad = [0.26 * (1 - k / (len(sw) - 1)) ** 0.7 + 0.05 for k in range(len(sw))]
cpart.append(sweep('Swirl', sw, rad, M['cream'], 16))
cpart.append(lathe('SwirlBase', [(0.0, 1.5), (0.76, 1.56), (0.82, 1.66), (0.7, 1.86), (0.0, 1.9)], M['cream'], 48))
CONEM = join(cpart, 'ConeMesh'); CONEM.location = (CX, CY, CZ); apply_xf(CONEM); parent_keep(CONEM, coneE)
# the cherry: origin = the sphere centre at cone-local z 3.2 (world z 6.26); its LENS on three +Z = Blender -Y
CHZ = CZ + 3.2
cher = empty('Cherry', (CX, CY, CHZ), coneE)
cb = sphere('CherryBall', 0.34, (0, 0, 0), M['cherry'], 40, 20, (1, 1, 0.94))
# a dimple on top where the stem goes in
for v in cb.data.vertices:
    if v.co.z > 0.2: v.co.z -= 0.05 * math.exp(-(v.co.x ** 2 + v.co.y ** 2) / 0.01)
stem = sweep('CherryStem', [Vector((0, 0, 0.28)), Vector((0.03, 0.02, 0.44)), Vector((0.12, 0.05, 0.6)), Vector((0.24, 0.06, 0.68))], [0.03, 0.028, 0.024, 0.018], M['stem'], 8)
ring = torus('LensRing', 0.22, 0.03, M['chrome'], 36, 8); orient(ring, rotX(PI / 2), (0, -0.305, -0.02))
CHM = join([cb, stem, ring], 'CherryMesh'); CHM.location = (CX, CY, CHZ); apply_xf(CHM); parent_keep(CHM, cher)
lensE = empty('Lens', (CX, CY - 0.31, CHZ - 0.02), cher)
lg = cyl_y('LensGlass', 0.2, -0.04, 0.02, M['lens'], 0, 0, 32, 0.01)
lg.location = (CX, CY - 0.31, CHZ - 0.02); apply_xf(lg); parent_keep(lg, lensE)

# ---------------------------------------------------------------- the 3-joint SCOOP ARM (rest: straight along +X, level)
AX, AY, AZ = -2.9, 0.85, 3.06
LS = [2.7, 2.4, 1.7]; J1H = 0.9; OFF = [0.0, 0.3, -0.3]    # J2 steps +0.3 (street side), J3 back -0.3: a flat Z-fold
armb = empty('ArmBase', (AX, AY, AZ), body)
ab = [lathe('Turntable', [(0.0, 0.0), (0.5, 0.0), (0.52, 0.06), (0.46, 0.2), (0.0, 0.22)], M['joint'], 36)]
ab.append(rbox('Pedestal', -0.2, 0.2, -0.24, 0.24, 0.18, J1H, M['steel'], 0.06, 2))
ab += [bolt('tb', (0.38 * math.cos(2 * PI * k / 8), 0.38 * math.sin(2 * PI * k / 8), 0.2), (0, 0, 1), M['chrome'], 0.03, 0.03) for k in range(8)]
ABM = join(ab, 'ArmBaseMesh'); ABM.location = (AX, AY, AZ); apply_xf(ABM); parent_keep(ABM, armb)
par = armb; jx, jy, jz = AX, AY, AZ + J1H
for k in range(3):
    jx_k = jx + (LS[k - 1] if k else 0); jy_k = jy + OFF[k]
    j = empty('J%d' % (k + 1), (jx_k, jy_k, jz), par)
    s = 0.3 - k * 0.04; rp = 0.2 - k * 0.025; pinw = 0.5 if k == 0 else 0.74
    # pin: spans from this segment's plane to the previous one's (the step), centred between them
    pc = jy_k - OFF[k] / 2 if k else jy_k
    pin = cyl_y('Pin', rp, pc - pinw / 2, pc + pinw / 2, M['joint'], jx_k, jz, 24, 0.02)
    caps = [cyl_y('PinCap', rp * 0.6, pc + sg * pinw / 2 - (0.03 if sg < 0 else 0), pc + sg * pinw / 2 + (0.03 if sg > 0 else 0), M['chrome'], jx_k, jz, 6) for sg in (-1, 1)]
    seg = rbox('SegBox', jx_k + 0.1, jx_k + LS[k] - 0.1, jy_k - s / 2, jy_k + s / 2, jz - s / 2, jz + s / 2, M['steel'], 0.05, 2)
    rib = rbox('SegRib', jx_k + 0.35, jx_k + LS[k] - 0.35, jy_k - s / 2 - 0.01, jy_k + s / 2 + 0.01, jz + s / 2 - 0.01, jz + s / 2 + 0.05, M['armpink'], 0.02, 1)
    band = [rbox('SegBand', jx_k + xx - 0.05, jx_k + xx + 0.05, jy_k - s / 2 - 0.015, jy_k + s / 2 + 0.015, jz - s / 2 - 0.015, jz + s / 2 + 0.015, M['joint'], 0.02, 1) for xx in (0.3, LS[k] - 0.3)]
    bolts = [bolt('sb', (jx_k + xx, jy_k + sg * (s / 2 + 0.015), jz), (0, sg, 0), M['chrome'], 0.025, 0.02) for xx in (0.3, LS[k] - 0.3) for sg in (-1, 1)]
    hose = sweep('Hose', [Vector((jx_k + 0.3, jy_k - s / 2 - 0.04, jz - 0.06)), Vector((jx_k + LS[k] / 2, jy_k - s / 2 - 0.06, jz - 0.1)), Vector((jx_k + LS[k] - 0.3, jy_k - s / 2 - 0.04, jz - 0.06))], 0.022, M['rubber'], 8)
    SG = join([pin, seg, rib, hose] + caps + band + bolts, 'Seg%d' % (k + 1)); parent_keep(SG, j)
    par = j; jx, jy = jx_k, jy_k
# the SCOOP HEAD: a neck + an ice-cream-scoop bowl (mouth DOWN), a hemisphere LID under it (shut = a ball), a thumb LEVER
HX = jx + LS[2]; HY = jy; HZ = jz
head = empty('ScoopHead', (HX, HY, HZ), par)
hp = [cyl_x('Neck', 0.1, HX - 0.05, HX + 0.3, M['joint'], HY, HZ, 20, 0.01)]
hp.append(cyl_x('Collar', 0.13, HX + 0.26, HX + 0.36, M['chrome'], HY, HZ, 24, 0.01))
BR = 0.58; BC = Vector((HX + 0.36 + BR, HY, HZ))
bowlO = sphere('BowlShell', BR, (0, 0, 0), M['chrome'], 40, 20)
bmb = bmesh.new(); bmb.from_mesh(bowlO.data)
bmesh.ops.delete(bmb, geom=[v for v in bmb.verts if v.co.z < -0.001], context='VERTS'); bmb.to_mesh(bowlO.data); bmb.free()
md = bowlO.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.035; apply_mods(bowlO)
bowlO.location = BC; apply_xf(bowlO)
inside = sphere('BowlIn', BR - 0.04, (0, 0, 0), M['cream'], 32, 16)     # a frosty inside (reads as the scoop's mouth from below)
bmi = bmesh.new(); bmi.from_mesh(inside.data)
bmesh.ops.delete(bmi, geom=[v for v in bmi.verts if v.co.z < 0.05], context='VERTS'); bmi.to_mesh(inside.data); bmi.free()
inside.location = BC; apply_xf(inside)
for p in inside.data.polygons: p.use_smooth = True
inside.data.flip_normals()
brim = torus('BowlRim', BR + 0.01, 0.035, M['chrome'], 48, 8); brim.location = BC; apply_xf(brim)
BOWL = join([bowlO, inside, brim], 'BowlMesh')
bowlE = empty('Bowl', (BC.x, BC.y, BC.z), head); parent_keep(BOWL, bowlE)
HM = join(hp, 'HeadMesh'); parent_keep(HM, head)
lid = empty('Lid', (BC.x - BR, BC.y, BC.z), head)      # hinge at the rear rim (three Z axis = Blender -Y)
lo = sphere('LidShell', BR - 0.005, (0, 0, 0), M['steel'], 40, 20)
bml = bmesh.new(); bml.from_mesh(lo.data)
bmesh.ops.delete(bml, geom=[v for v in bml.verts if v.co.z > 0.001], context='VERTS'); bml.to_mesh(lo.data); bml.free()
md = lo.modifiers.new('so', 'SOLIDIFY'); md.thickness = 0.03; apply_mods(lo); lo.location = BC; apply_xf(lo)
lrim = torus('LidRim', BR - 0.01, 0.03, M['armpink'], 48, 8); lrim.location = (BC.x, BC.y, BC.z - 0.01); apply_xf(lrim)
lh = cyl_y('LidHinge', 0.06, BC.y - 0.16, BC.y + 0.16, M['joint'], BC.x - BR, BC.z, 16)
LIDM = join([lo, lrim, lh], 'LidMesh'); parent_keep(LIDM, lid)
lev = empty('Lever', (HX + 0.15, HY, HZ + 0.1), head)
lv = [rbox('LeverBar', HX - 0.4, HX + 0.18, HY - 0.035, HY + 0.035, HZ + 0.1, HZ + 0.17, M['joint'], 0.02, 2),
      sphere('LeverKnob', 0.08, (HX - 0.42, HY, HZ + 0.15), M['knob'], 16, 10)]
LVM = join(lv, 'LeverMesh'); parent_keep(LVM, lev)

# ---------------------------------------------------------------- the CONE PROP (the truck after the fold) + its two halves
cpE = empty('ConeProp', (0, 0, -20))    # parked under the ground; the rig moves it
def cone_prop_mesh():
    s = 0.165    # 0.165 x the roof cone: total ~0.5 m (cartoon: readable on the road from a medium shot)
    parts = []
    wcp = lathe('cWaffle', [(0.0, 0.02), (0.06, 0.05), (0.8 * s / 0.165 * 0.165, 1.58 * s)], M['waffle'], 40, cap_bot=False)
    me = wcp.data; bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        us = [((math.atan2(l.vert.co.y, l.vert.co.x) / (2 * PI)) % 1.0) for l in f.loops]
        if max(us) - min(us) > 0.5: us = [u + 1 if u < 0.5 else u for u in us]
        for l, u in zip(f.loops, us): l[uvl].uv = (u * 3, l.vert.co.z / s * 1.8)
    bm.to_mesh(me); bm.free(); parts.append(wcp)
    rr = torus('cRim', 0.8 * s, 0.075 * s, M['waffle'], 40, 8); rr.location.z = 1.58 * s; apply_xf(rr); parts.append(rr)
    sw = []
    for k in range(141):
        u = k / 140; a = u * 3.0 * 2 * PI; R = (0.62 * (1 - u) + 0.02) * s; z = (1.62 + 1.2 * u) * s
        sw.append(Vector((R * math.cos(a), R * math.sin(a), z)))
    rad = [(0.26 * (1 - k / 140) ** 0.7 + 0.05) * s for k in range(141)]
    parts.append(sweep('cSwirl', sw, rad, M['cream'], 12))
    parts.append(lathe('cTop', [(0.0, 1.5 * s), (0.78 * s, 1.56 * s), (0.82 * s, 1.68 * s), (0.6 * s, 1.9 * s), (0.0, 1.95 * s)], M['cream'], 40))
    ch = sphere('cCherry', 0.34 * s * 1.3, (0.0, 0.0, 3.05 * s), M['cherry'], 24, 12)
    st = sweep('cStem', [Vector((0, 0, 3.3 * s)), Vector((0.02, 0.0, 3.6 * s)), Vector((0.05, 0.0, 3.8 * s))], 0.006, M['stem'], 6)
    parts += [ch, st]
    o = join(parts, 'ConePropFull'); return o, s
full, s = cone_prop_mesh()
zc = (3.6 * s) / 2 - 0.02     # the centre of its length
full.location.z -= zc; apply_xf(full)
# split it on the XZ plane (Blender) = three XY plane: half A (y > 0, Blender) keeps the cherry, B the rest; close the cuts
def half(src, keep_pos):
    o = src.copy(); o.data = src.data.copy(); link(o)
    bm = bmesh.new(); bm.from_mesh(o.data)
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    r = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_inner=keep_pos, clear_outer=not keep_pos)
    cut = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    try: bmesh.ops.holes_fill(bm, edges=cut, sides=0)
    except Exception: pass
    bm.to_mesh(o.data); bm.free()
    # the new cap faces get the frosty inner material
    o.data.materials.append(M['frost']); fi = len(o.data.materials) - 1
    for p in o.data.polygons:
        if abs(p.normal.y) > 0.98 and abs(p.center.y) < 0.004: p.material_index = fi
    return o
hA = half(full, True); hA.name = 'ConeHalfA'; hB = half(full, False); hB.name = 'ConeHalfB'
# the cherry belongs to A only: delete B's cherry verts above the swirl top
bm = bmesh.new(); bm.from_mesh(hB.data)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > (2.98 * s - zc)], context='VERTS'); bm.to_mesh(hB.data); bm.free()
bm = bmesh.new(); bm.from_mesh(hA.data); bm.to_mesh(hA.data); bm.free()
bpy.data.objects.remove(full, do_unlink=True)
# restore the full cherry on A (the bisect cut it): add a whole cherry to A
chA = sphere('cCherry2', 0.34 * s * 1.3, (0.0, 0.0, 3.05 * s - zc), M['cherry'], 24, 12)
hA = join([hA, chA], 'ConeHalfA')
# hinge = the tip (z = -zc + 0.02): set both halves' origins there
for o in (hA, hB):
    set_origin(o, (0, 0, -zc + 0.02))
cpE.location = (0, 0, 0)
for o in (hA, hB): parent_keep(o, cpE)
cpE.location = (0, 0, -20)

# ================================================================================================ checks + export
bpy.context.view_layer.update()
def wbox(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return [min(p[i] for p in pts) for i in range(3)], [max(p[i] for p in pts) for i in range(3)]
for nm in ('UpperMesh', 'LowerMesh', 'CabMesh', 'ConeMesh', 'CherryMesh', 'PlugMesh', 'SocketMesh', 'CableMesh', 'HornMesh', 'BowlMesh', 'WheelFLMesh'):
    o = bpy.data.objects[nm]; a, b = wbox(o); print('BOX %-12s' % nm, ' '.join('%.2f' % v for v in a), '|', ' '.join('%.2f' % v for v in b))
# the cable must stay outside the body side (Blender y >= YW + 0.05)
cy = min((cable.matrix_world @ v.co).y for v in cable.data.vertices); print('CABLE min y %.3f (body side %.2f)' % (cy, YW))
ntri = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'); print('FACES', ntri)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True)
print('exported', OUT)
