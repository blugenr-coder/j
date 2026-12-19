# Props for video #3 "In this town, never sell your last year" (Roblox-Studio chunky style, same kit as the lake / closest).
# Exports into assets/ (ho_*.glb):
#   ho_shop            Mr. Hollow's narrow two-storey shopfront (fits the street of houses). Pivots 'Door', 'DoorBell'.
#   ho_shop_interior   the shop inside (counter, shelves, lamps, front wall with door + window). Pivots 'Door', 'DoorBell';
#                      empties 'ClockWallAnchor', 'LedgerSpot', 'HollowSpot', 'LampSpot', 'PendantSpot0/1'.
#   ho_clock_wall      the back wall covered with ~50 different clocks; pivots 'Hand_N' (minute), 'HandH_N' (hour), 'Pend_N';
#                      name plates use material 'Plate' (8x8 atlas, cell = plate index), 'RuizClock' has 'PlateRuiz'.
#   ho_ledger          big black leather ledger lying open ('Page' = one UV spread, 'Cover' = outside of the front cover);
#                      pivot 'FrontCover' closes it. ho_ledger_closed = same, closed (Cover up).
#   ho_watch           chunky digital wrist watch sized for an R6 arm (AV_SCALE 0.407), 'Screen' = UV 0..1.
#   ho_party           birthday party set: table, cake with 'Candle_N' (+ 'Flame_N'), banner ('Banner'), 'Balloon_N'.
#   ho_car_cover       empty sports-car cover lying flat on a concrete driveway (+ a 'Sign').
#   ho_dirt_pool       backyard with a fence and a pool-shaped dirt hole, a ladder and a "POOL" sign.
#   ho_slippers        pair of fuzzy slippers ('SlipperL', 'SlipperR') for R6 legs.
#   ho_tophat          Mr. Hollow's top hat.
# Conventions (kit.py): Blender Z-up, 1 unit = 1 scene unit, FRONT faces -Y (= +Z in three.js), origin = ground centre.
# Axis map Blender -> three.js:  X -> X,  Z -> Y (up),  -Y -> Z (towards the front viewer).
# Run: python3 src/models/hollow_props.py [shop interior wall ledger watch party car pool slippers hat]   (no args = all)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_street import *
import kit as _kit
from closest_props import piv, own, keep_parent, grp, circle, pil_tex, painted_text, text_width, fit_font, wood_img, uvbox_v, lin

R4 = np.random.default_rng(777)
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONTS = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
PI = math.pi

# ====================================================================== generic helpers
def cell_uv(o, k, grid):
    """Remap a decal's 0..1 UVs into atlas cell k (row-major from the TOP-left; canvas top = Blender v 1)."""
    c, r = k % grid, k // grid
    u0, v0 = c / grid, 1 - (r + 1) / grid
    for l in o.data.uv_layers.active.data:
        l.uv = (u0 + l.uv[0] / grid, v0 + l.uv[1] / grid)
    return o

def dcell(name, pts, m, loc, k, grid):
    return cell_uv(decal(name, pts, m, loc), k, grid)

def rcyl(name, r, depth, x, y, z, m, verts=32, bevel=0.0):
    """Cylinder with its axis along Y (a disc facing the front)."""
    return cyl(name, r, depth, (x, y, z), m, verts=verts, rot=(PI / 2, 0, 0), bevel=bevel)

def rot_apply(o, rot):
    o.rotation_euler = rot
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); return o

def grid_mesh(name, xs, ys, hfun, mfun, mats, uvs=1.0, keep=None):
    """Height-field grid over xs x ys; hfun(x,y)->z; mfun(cx,cy)->material index; keep(cx,cy)->bool (drop faces)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    V = [[bm.verts.new((x, y, hfun(x, y))) for y in ys] for x in xs]
    for i in range(len(xs) - 1):
        for j in range(len(ys) - 1):
            cx, cy = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
            if keep and not keep(cx, cy): continue
            f = bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1])); f.material_index = mfun(cx, cy)
            for l in f.loops: l[uv].uv = (l.vert.co.x * uvs, l.vert.co.y * uvs)
    for v in [v for v in bm.verts if not v.link_faces]: bm.verts.remove(v)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.z < 0: f.normal_flip()
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for m in mats: o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def strip_mesh(name, pts, m, uv=True, both=True):
    """Quad strip from a list of (top, bottom) point pairs (left->right); UV u along, v bottom->top."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    n = len(pts); T = [bm.verts.new(p[0]) for p in pts]; B = [bm.verts.new(p[1]) for p in pts]
    for i in range(n - 1):
        f = bm.faces.new((B[i], B[i + 1], T[i + 1], T[i]))
        for l in f.loops:
            k = T.index(l.vert) if l.vert in T else B.index(l.vert)
            l[lay].uv = (k / (n - 1), 1.0 if l.vert in T else 0.0)
    bm.normal_update(); bm.faces.ensure_lookup_table()
    if bm.faces[0].normal.y > 0:
        for f in bm.faces: f.normal_flip()
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

def sweep_loop(name, path, w, h, m):
    """Closed loop path (XY points, z=0) swept with a w (radial) x h (z) rectangle; path assumed CCW."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); n = len(path); rings = []
    for i in range(n):
        p0, p1, p2 = Vector(path[i - 1]), Vector(path[i]), Vector(path[(i + 1) % n])
        t = (p2 - p0).normalized(); nrm = Vector((t.y, -t.x))      # outward for CCW
        rings.append([bm.verts.new((p1.x + nrm.x * a, p1.y + nrm.y * a, b)) for a, b in ((0, -h / 2), (w, -h / 2), (w, h / 2), (0, h / 2))])
    for i in range(n):
        a, b = rings[i], rings[(i + 1) % n]
        for k in range(4): bm.faces.new((a[k], b[k], b[(k + 1) % 4], a[(k + 1) % 4]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def rrect(hw, hh, r, n=6):
    """Rounded rectangle (CCW) half sizes hw, hh, corner radius r."""
    P = []
    for cx, cy, a0 in ((hw - r, -hh + r, -PI / 2), (hw - r, hh - r, 0), (-hw + r, hh - r, PI / 2), (-hw + r, -hh + r, PI)):
        for i in range(n + 1):
            a = a0 + (PI / 2) * i / n; P.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return P

def apply_all(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

def hourglass_pts(cx, cy, w, h):
    """Hourglass glyph polygon (two triangles meeting) for PIL."""
    return [(cx - w / 2, cy - h / 2), (cx + w / 2, cy - h / 2), (cx + w * 0.07, cy), (cx + w / 2, cy + h / 2), (cx - w / 2, cy + h / 2), (cx - w * 0.07, cy)]

def aged(img, seed, amt=0.14):
    W, H = img.size; a = np.asarray(img.convert('RGB')).astype(np.float32)
    n = np.array(Image.fromarray((fbm(128, seed, (4, 8, 16)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255.0
    a *= (1 - amt + amt * 1.2 * n)[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')

ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']

# ====================================================================== textures
FACE_STYLES = [  # bg, disc, ink, numerals, ring, accent
    ((70, 50, 34), (238, 228, 200), (30, 26, 22), 'arabic', True, None),          # 0 cream arabic
    ((30, 30, 32), (246, 244, 238), (20, 20, 24), 'roman', True, (170, 30, 30)),  # 1 white roman
    ((20, 20, 22), (24, 24, 26), (214, 172, 80), 'roman', True, None),            # 2 black + gold roman
    ((90, 70, 50), (240, 232, 214), (40, 34, 28), 'ticks', True, None),           # 3 ivory ticks
    ((24, 40, 80), (40, 76, 150), (246, 244, 236), 'arabic', True, None),         # 4 blue enamel
    ((24, 50, 34), (34, 88, 58), (226, 190, 100), 'dots', True, None),            # 5 green + gold dots
    ((60, 40, 26), (250, 250, 246), (16, 16, 18), 'arabic_big', True, None),      # 6 schoolhouse
    ((150, 120, 60), (246, 240, 226), (26, 22, 20), 'roman_sub', True, (40, 60, 140)),  # 7 pocket ornate
    ((80, 60, 40), (226, 206, 160), (50, 36, 24), 'arabic', False, None),         # 8 yellowed
    ((60, 14, 14), (150, 28, 30), (246, 236, 220), 'roman', True, None),          # 9 red face
    ((90, 56, 30), (120, 78, 42), (238, 224, 196), 'roman', False, None),         # 10 cuckoo carved
    ((70, 72, 78), (200, 204, 210), (20, 20, 26), 'ticks', True, None),           # 11 silver
    ((236, 200, 208), (250, 232, 236), (90, 40, 60), 'roman_floral', True, (210, 90, 120)),  # 12 RUIZ floral
    ((160, 120, 40), (232, 196, 110), (60, 40, 14), 'dots', True, None),          # 13 gold sunburst
    ((14, 14, 16), (28, 28, 30), (240, 240, 240), 'arabic', True, None),          # 14 black + white
    ((40, 30, 60), (236, 226, 200), (30, 26, 22), 'roman_moon', True, (40, 50, 120)),  # 15 grandfather moonphase
]

def paint_face(img, ox, oy, S, st, seed):
    bg, disc, ink, num, ring, acc = st; d = ImageDraw.Draw(img); c = S / 2; cx, cy = ox + c, oy + c
    d.rectangle([ox, oy, ox + S - 1, oy + S - 1], fill=bg + (255,))
    R = 0.49 * S; d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=disc + (255,))
    INK = ink + (255,)
    if ring:
        for rr in (0.46, 0.38): r_ = rr * S; d.ellipse([cx - r_, cy - r_, cx + r_, cy + r_], outline=INK, width=4)
    if num == 'roman_moon':        # moon-phase arch at the top
        d.pieslice([cx - 0.30 * S, cy - 0.32 * S, cx + 0.30 * S, cy + 0.28 * S], 200, 340, fill=acc + (255,))
        d.ellipse([cx - 0.12 * S, cy - 0.27 * S, cx + 0.0 * S, cy - 0.15 * S], fill=(240, 220, 120, 255))
        for k in range(6): x = cx + R4.uniform(-0.2, 0.2) * S; y = cy - R4.uniform(0.17, 0.27) * S; d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(250, 250, 240, 255))
    if num == 'roman_floral':      # little painted roses
        for k in range(8):
            a = 2 * PI * (k + 0.5) / 8; x = cx + math.sin(a) * 0.17 * S; y = cy - math.cos(a) * 0.17 * S
            for j in range(5):
                b = 2 * PI * j / 5; d.ellipse([x + 7 * math.cos(b) - 6, y + 7 * math.sin(b) - 6, x + 7 * math.cos(b) + 6, y + 7 * math.sin(b) + 6], fill=acc + (255,))
            d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(250, 220, 120, 255))
            d.ellipse([x + 10, y - 3, x + 21, y + 5], fill=(90, 150, 80, 255))
    if num == 'roman_sub':
        d.ellipse([cx - 0.09 * S, cy + 0.12 * S, cx + 0.09 * S, cy + 0.30 * S], outline=acc + (255,), width=3)
    for i in range(60):
        th = 2 * PI * i / 60; s, k = math.sin(th), -math.cos(th)
        big = i % 5 == 0
        if num == 'dots':
            if big: r0 = 0.42 * S; rr = 13 if i % 15 == 0 else 8; d.ellipse([cx + s * r0 - rr, cy + k * r0 - rr, cx + s * r0 + rr, cy + k * r0 + rr], fill=INK)
            continue
        r0, r1 = (0.39 if big else 0.43) * S, 0.46 * S
        d.line([(cx + s * r0, cy + k * r0), (cx + s * r1, cy + k * r1)], fill=INK, width=(10 if (big and num == 'ticks') else 6 if big else 2))
    if num.startswith('arabic') or num.startswith('roman'):
        roman = num.startswith('roman'); big = num == 'arabic_big'
        f = ImageFont.truetype(FONTS if roman else FONTB, int(S * (0.075 if roman else 0.12 if big else 0.095)))
        rr = 0.31 if roman else 0.30
        for h in range(12):
            t = ROMAN[h] if roman else str(12 if h == 0 else h)
            th = 2 * PI * h / 12; x = cx + math.sin(th) * rr * S; y = cy - math.cos(th) * rr * S
            bb = d.textbbox((0, 0), t, font=f)
            d.text((x - (bb[2] - bb[0]) / 2 - bb[0], y - (bb[3] - bb[1]) / 2 - bb[1]), t, font=f, fill=INK)
    d.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=INK)
    sub = aged(img.crop((ox, oy, ox + S, oy + S)), seed, 0.12); img.paste(sub, (ox, oy))

def tex_faces(S=512):
    img = Image.new('RGBA', (4 * S, 4 * S))
    for k, st in enumerate(FACE_STYLES): paint_face(img, (k % 4) * S, (k // 4) * S, S, st, 100 + k)
    return pil_tex(img, 'ho_clockfaces.jpg')

PLATE_NAMES = ['A. MOORE', 'H. LANG', 'R. PIKE', 'E. STONE', 'J. WEBB', 'C. FRYE', 'M. COLE', 'D. HART',
               'L. GRAY', 'T. BELL', 'S. NASH', 'P. REED', 'F. MARSH', 'G. KANE', 'O. BLAKE', 'B. DUNN',
               'V. HOLT', 'N. CROSS', 'I. FINCH', 'K. LOWE', 'W. BYRNE', 'Y. PRICE', 'U. VANCE', 'Z. MOSS',
               'A. QUINN', 'H. TATE', 'R. OWENS', 'E. PAGE', 'J. ROSS', 'C. WARD', 'M. FOX', 'D. KEMP',
               'L. HAYES', 'T. NOBLE', 'S. GRANT', 'P. LYNCH', 'F. BOYD', 'G. HUNT', 'O. CARR', 'B. FORD',
               'V. LANE', 'N. HALE', 'I. RHODES', 'K. SHAW', 'W. CLARK', 'Y. DOYLE', 'U. BRANDT', 'Z. FLOYD',
               'A. MANN', 'H. POOLE', 'R. GLENN', 'E. YATES', 'J. HOOD', 'C. RAY', 'M. SNOW', 'D. ODELL',
               'L. VOSS', 'T. WOLFE', 'S. KIRK', 'P. CHASE', 'F. LORD', 'G. BRYCE', 'O. DALE', 'B. HOLLIS']

def tex_plates(W=1024, H=512, names=PLATE_NAMES, g=8):
    img = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(img); cw, ch = W // g, H // g
    for k, nm in enumerate(names[:g * g]):
        x0, y0 = (k % g) * cw, (k // g) * ch
        d.rectangle([x0, y0, x0 + cw - 1, y0 + ch - 1], fill=(184, 140, 64, 255))
        d.rectangle([x0 + 3, y0 + 3, x0 + cw - 4, y0 + ch - 4], outline=(110, 78, 30, 255), width=2)
        f = fit_font(FONTB, nm, cw - 16, 26); bb = d.textbbox((0, 0), nm, font=f)
        d.text((x0 + (cw - (bb[2] - bb[0])) / 2 - bb[0], y0 + (ch - (bb[3] - bb[1])) / 2 - bb[1]), nm, font=f, fill=(56, 36, 14, 255))
    return pil_tex(aged(img, 61, 0.16), 'ho_plates.jpg')

def tex_plate_ruiz(W=256, H=64):
    img = Image.new('RGBA', (W, H), (196, 150, 70, 255)); d = ImageDraw.Draw(img)
    d.rectangle([4, 4, W - 5, H - 5], outline=(110, 78, 30, 255), width=3)
    f = ImageFont.truetype(FONTB, 40); t = 'M. RUIZ'; bb = d.textbbox((0, 0), t, font=f)
    d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], (H - (bb[3] - bb[1])) / 2 - bb[1]), t, font=f, fill=(56, 36, 14, 255))
    return pil_tex(aged(img, 62, 0.12), 'ho_plate_ruiz.jpg')

def tex_wallpaper(W=512, H=512):
    img = Image.new('RGBA', (W, H), (30, 52, 40, 255)); d = ImageDraw.Draw(img)
    for x in range(0, W, 64):
        d.rectangle([x, 0, x + 6, H], fill=(38, 64, 48, 255))
        for y in range(0, H, 96):
            cx, cy = x + 32, y + (48 if (x // 64) % 2 else 0) + 24
            d.polygon([(cx, cy - 18), (cx + 11, cy), (cx, cy + 18), (cx - 11, cy)], fill=(56, 84, 58, 255))
    return pil_tex(aged(img, 63, 0.22), 'ho_wallpaper.jpg')

# ====================================================================== materials (shared)
def mats():
    M = SimpleNS()
    M.wd = M_wood('WoodDark', (0.20, 0.11, 0.06), 71, 4)
    M.wm = M_wood('WoodMed', (0.42, 0.24, 0.12), 72, 3)
    M.wr = M_wood('WoodCherry', (0.42, 0.13, 0.08), 73, 3)
    M.wl = M_wood('WoodLight', (0.66, 0.46, 0.26), 74, 3)
    M.brass = pmat('Brass', (0.80, 0.58, 0.22), 0.3, 0.85)
    M.gold = pmat('Gold', (0.95, 0.72, 0.28), 0.25, 0.9)
    M.silver = pmat('Silver', (0.78, 0.79, 0.82), 0.25, 0.85)
    M.iron = pmat('Iron', (0.04, 0.04, 0.045), 0.45, 0.55)
    M.green = pmat('PaintGreen', (0.06, 0.22, 0.12), 0.55)
    M.blue = pmat('PaintBlue', (0.08, 0.16, 0.40), 0.5)
    M.red = pmat('PaintRed', (0.45, 0.06, 0.05), 0.5)
    M.cream = pmat('PaintCream', (0.85, 0.78, 0.62), 0.6)
    M.pink = pmat('PaintPink', (0.85, 0.52, 0.58), 0.5)
    M.handb = pmat('HandBlack', (0.02, 0.02, 0.025), 0.4)
    M.handg = pmat('HandGold', (0.90, 0.68, 0.25), 0.3, 0.8)
    M.leaf = pmat('CarvedLeaf', (0.16, 0.09, 0.04), 0.7)
    M.pane = pmat('DarkPane', (0.015, 0.012, 0.01), 0.15)
    return M

class SimpleNS: pass

# ====================================================================== 2  clock wall
WALL_W, WALL_H = 8.0, 4.2
HANDN = [0]

def hand_shape(L, w, tail, kind):
    if kind == 'spade':
        return [(-w, -tail), (w, -tail), (w * 0.7, L * 0.62), (w * 2.6, L * 0.70), (0, L), (-w * 2.6, L * 0.70), (-w * 0.7, L * 0.62)]
    if kind == 'baton':
        return [(-w, -tail), (w, -tail), (w * 0.9, L), (-w * 0.9, L)]
    return [(-w, -tail), (w, -tail), (w * 0.6, L * 0.85), (0, L), (-w * 0.6, L * 0.85)]   # pointed

def add_hands(i, x, y, z, r, M, kind='pointed', gold=False, parent=None, pend_parent=False):
    """Hand_i (minute) and HandH_i (hour) pivots at (x,y,z); identity = pointing at 12; random default time."""
    hm = M.handg if gold else M.handb
    t = R4.uniform(0, 12); mins = (t % 1)
    P = []
    for nm, L, w, dy, frac in (('HandH', r * 0.52, max(r * 0.05, 0.006), 0.0, t / 12), ('Hand', r * 0.82, max(r * 0.035, 0.005), -0.006, mins)):
        p = piv(f'{nm}_{i}', None, (x, y + dy, z), (0, 2 * PI * frac, 0), 0.05)
        mesh = prism(f'{nm}Mesh_{i}', hand_shape(L, w, r * 0.14, kind), max(0.004, r * 0.02), hm, bevel=0.0)
        own(mesh, p)
        if parent: keep_parent(p, parent)
        P.append(p)
    cap = blob(f'cap{i}', max(r * 0.06, 0.008), (x, y - 0.012, z), M.handg if gold else M.brass, (1, 0.5, 1), 10, 5)
    return P, cap

def plate(i, x, y, z, Mp, w=0.20, h=0.055, ruiz=False):
    o = []
    o.append(box(f'plb{i}', (w + 0.012, 0.012, h + 0.012), (x, y, z), Mp['brass'], bevel=0.003, segs=1))
    if ruiz: o.append(decal(f'pl{i}', rect(w, h), Mp['ruiz'], (x, y - 0.0065, z)))
    else: o.append(dcell(f'pl{i}', rect(w, h), Mp['plate'], (x, y - 0.0065, z), i % 64, 8))
    return o

class Wall:
    def __init__(s, M, FACE, Mp):
        s.M, s.F, s.Mp, s.static, s.n, s.info = M, FACE, Mp, [], 0, []
    def nid(s):
        i = s.n; s.n += 1; return i
    # -- each builder places one clock; z args are centres unless named otherwise; returns the bottom z
    def round(s, x, z, r, rim, cell, d=0.09, kind='pointed', gold=False, plate_dz=0.07, sink=None):
        M = s.M; i = s.nid(); S = sink if sink is not None else s.static
        S.append(rcyl(f'rb{i}', r, d, x, -d / 2, z, rim, 32, 0.012))
        S.append(torus(f'rz{i}', r * 0.93, max(r * 0.05, 0.012), (x, -d, z), M.brass if rim is not M.brass else M.wd, rot=(PI / 2, 0, 0), maj=32, mino=6))
        S.append(dcell(f'rf{i}', circle(r * 0.86, 40), s.F, (x, -d - 0.004, z), cell, 4))
        hs, cap = add_hands(i, x, -d - 0.016, z, r * 0.86, M, kind, gold); S.append(cap)
        S += plate(i, x, -0.01, z - r - plate_dz, s.Mp)
        s.info.append((i, 'round', x, z)); return z - r - plate_dz - 0.04, i
    def square(s, x, z, a, rim, cell, d=0.10):
        M = s.M; i = s.nid(); S = s.static
        S.append(box(f'sb{i}', (a, d, a), (x, -d / 2, z), rim, bevel=0.02, segs=2))
        S.append(box(f'sf{i}', (a * 0.86, 0.02, a * 0.86), (x, -d - 0.005, z), M.brass, bevel=0.008, segs=1))
        S.append(dcell(f'sd{i}', rect(a * 0.78, a * 0.78), s.F, (x, -d - 0.017, z), cell, 4))
        for sx in (-1, 1):
            for sz in (-1, 1): S.append(blob(f'sk{i}{sx}{sz}', 0.022, (x + sx * a * 0.44, -d - 0.01, z + sz * a * 0.44), M.brass, (1, 0.6, 1), 8, 5))
        hs, cap = add_hands(i, x, -d - 0.03, z, a * 0.39, M, 'baton'); S.append(cap)
        S += plate(i, x, -0.01, z - a / 2 - 0.07, s.Mp)
        s.info.append((i, 'square', x, z)); return z - a / 2 - 0.11, i
    def sunburst(s, x, z, R, cell=13):
        M = s.M; i = s.nid(); S = s.static; r = R * 0.48
        S.append(rcyl(f'ub{i}', r, 0.07, x, -0.045, z, M.gold, 32, 0.01))
        for k in range(16):
            a = 2 * PI * k / 16; L = R if k % 2 == 0 else R * 0.8
            p0 = (x + math.sin(a) * r * 0.95, -0.03, z + math.cos(a) * r * 0.95); p1 = (x + math.sin(a) * L, -0.03, z + math.cos(a) * L)
            S.append(rod(f'ur{i}_{k}', p0, p1, 0.014 if k % 2 == 0 else 0.010, M.gold, 6))
            S.append(blob(f'ut{i}_{k}', 0.03 if k % 2 == 0 else 0.02, p1, M.gold, (1, 1, 1), 8, 5))
        S.append(dcell(f'uf{i}', circle(r * 0.86, 40), s.F, (x, -0.083, z), cell, 4))
        hs, cap = add_hands(i, x, -0.095, z, r * 0.86, M, 'spade', gold=False); S.append(cap)
        S += plate(i, x, -0.01, z - R - 0.06, s.Mp)
        s.info.append((i, 'sunburst', x, z)); return z - R - 0.1, i
    def schoolhouse(s, x, ztop, w, rim, cell=6):
        """Octagon head + trunk with a swinging pendulum (Pend_i)."""
        M = s.M; i = s.nid(); S = s.static; zc = ztop - w / 2
        o = prism(f'oh{i}', circle(w / 2, 8, PI / 8), 0.12, rim, loc=(x, -0.06, zc), bevel=0.012); S.append(o)
        S.append(torus(f'or{i}', w * 0.36, 0.014, (x, -0.12, zc), M.brass, rot=(PI / 2, 0, 0), maj=32, mino=6))
        S.append(dcell(f'of{i}', circle(w * 0.34, 40), s.F, (x, -0.124, zc), cell, 4))
        hs, cap = add_hands(i, x, -0.135, zc, w * 0.34, M, 'baton'); S.append(cap)
        th = w * 1.0; tz = zc - w * 0.42 - th / 2
        S.append(box(f'ot{i}', (w * 0.62, 0.10, th), (x, -0.05, tz), rim, bevel=0.012, segs=2))
        S.append(box(f'ow{i}', (w * 0.44, 0.01, th * 0.74), (x, -0.101, tz), M.pane, bevel=0.0))
        S.append(box(f'owf{i}', (w * 0.50, 0.012, th * 0.80), (x, -0.098, tz), M.brass, bevel=0.004, segs=1))
        S.append(prism(f'otb{i}', [(-w * 0.31, 0), (w * 0.31, 0), (0, -w * 0.18)], 0.10, rim, loc=(x, -0.05, tz - th / 2), bevel=0.008))
        p = piv(f'Pend_{i}', None, (x, -0.115, zc - w * 0.30), (0, 0, 0), 0.05); L = th * 0.78
        own(grp(f'PendMesh_{i}', [rod(f'pr{i}', (0, 0, 0), (0, 0, -L), 0.008, M.brass, 6),
                                  rcyl(f'pb{i}', w * 0.11, 0.02, 0, 0, -L, M.brass, 24, 0.005)]), p)
        S += plate(i, x, -0.01, tz - th / 2 - w * 0.18 - 0.07, s.Mp)
        s.info.append((i, 'schoolhouse', x, zc)); return tz - th / 2 - 0.3, i
    def cuckoo(s, x, ztop, w, cell=10):
        M = s.M; i = s.nid(); S = s.static; h = w * 0.85; zc = ztop - w * 0.42 - h / 2
        S.append(box(f'cb{i}', (w, 0.20, h), (x, -0.10, zc), M.wm, bevel=0.015, segs=2))
        for sx in (-1, 1):   # gable roof boards
            rb = box(f'cr{i}{sx}', (w * 0.68, 0.26, 0.04), (0, 0, 0), M.wd, bevel=0.01, segs=1)
            rb.rotation_euler.y = sx * math.radians(38); rb.location = (x + sx * w * 0.27, -0.10, zc + h / 2 + w * 0.2); apply_all(rb); S.append(rb)
        S.append(blob(f'cbird{i}', w * 0.08, (x, -0.11, zc + h / 2 + w * 0.47), M.leaf, (1.4, 0.8, 1), 10, 6))
        for k in range(7):   # carved leaves
            a = PI * (k / 6); S.append(blob(f'cl{i}{k}', w * 0.09, (x + math.cos(a) * w * 0.42, -0.205, zc - h * 0.05 + math.sin(a) * h * 0.45 - h * 0.25), M.leaf, (1.3, 0.4, 0.8), 8, 5, (0, a, 0)))
        S.append(box(f'cdoor{i}', (w * 0.18, 0.02, w * 0.2), (x, -0.205, zc + h * 0.33), M.wd, bevel=0.005, segs=1))
        S.append(blob(f'cbd{i}', w * 0.05, (x, -0.225, zc + h * 0.33), pmat('BirdBlue', (0.15, 0.35, 0.65), 0.5), (1, 1, 1), 8, 5))
        r = w * 0.26; S.append(rcyl(f'cfr{i}', r * 1.08, 0.02, x, -0.205, zc - h * 0.06, M.wl, 32, 0.004))
        S.append(dcell(f'cf{i}', circle(r, 40), s.F, (x, -0.217, zc - h * 0.06), cell, 4))
        hs, cap = add_hands(i, x, -0.228, zc - h * 0.06, r, M, 'spade', gold=False); S.append(cap)
        zb = zc - h / 2
        p = piv(f'Pend_{i}', None, (x, -0.14, zb + 0.02), (0, 0, 0), 0.05); L = w * 0.62
        own(grp(f'PendMesh_{i}', [rod(f'pr{i}', (0, 0, 0), (0, 0, -L), 0.007, M.brass, 6),
                                  blob(f'pb{i}', w * 0.09, (0, 0, -L), M.leaf, (1, 0.35, 1.2), 10, 6)]), p)
        for sx in (-1, 1):    # chains + pine-cone weights (static)
            cx = x + sx * w * 0.22; L2 = w * (0.40 if sx < 0 else 0.55)
            S.append(rod(f'cch{i}{sx}', (cx, -0.08, zb), (cx, -0.08, zb - L2), 0.005, M.brass, 4))
            S.append(blob(f'cpc{i}{sx}', w * 0.06, (cx, -0.08, zb - L2 - w * 0.12), M.leaf, (1, 1, 2.2), 10, 6))
        S += plate(i, x, -0.01, zb - w * 0.80, s.Mp)
        s.info.append((i, 'cuckoo', x, zc)); return zb - w, i
    def pocket(s, x, zhook, r, metal, cell=7):
        M = s.M; i = s.nid(); S = s.static
        S.append(rod(f'hk{i}', (x, -0.0, zhook + 0.02), (x, -0.06, zhook + 0.02), 0.008, M.brass, 6))
        p = piv(f'Pend_{i}', None, (x, -0.06, zhook + 0.015), (0, R4.uniform(-0.08, 0.08), 0), 0.04)
        L = R4.uniform(0.10, 0.22)
        parts = [torus(f'pk{i}', 0.018, 0.005, (0, 0, -0.012), metal, rot=(PI / 2, 0, 0), maj=10, mino=4),
                 rod(f'pc{i}', (0, 0, -0.02), (0, 0, -L), 0.004, metal, 4),
                 torus(f'pg{i}', 0.022, 0.006, (0, 0, -L - 0.02), metal, rot=(0, 0, 0), maj=12, mino=4),
                 cyl(f'pcr{i}', 0.012, 0.03, (0, 0, -L - 0.045), metal, verts=10),
                 rcyl(f'pw{i}', r, 0.035, 0, 0, -L - 0.05 - r, metal, 28, 0.008),
                 torus(f'pz{i}', r * 0.95, 0.008, (0, -0.018, -L - 0.05 - r), metal, rot=(PI / 2, 0, 0), maj=28, mino=4),
                 dcell(f'pf{i}', circle(r * 0.86, 32), s.F, (0, -0.02, -L - 0.05 - r), cell, 4)]
        own(grp(f'PendMesh_{i}', parts), p)
        hs, cap = add_hands(i, 0, -0.026, -L - 0.05 - r, r * 0.86, M, 'pointed')
        for h in hs: h.parent = p      # hands swing with the watch (their location is already in Pend_i's frame)
        cap.parent = p
        S += plate(i, x, -0.01, zhook - 0.50, s.Mp, w=0.16, h=0.045)
        s.info.append((i, 'pocket', x, zhook)); return zhook - 0.48, i
    def mantel(s, x, zshelf, w, rim, cell):
        M = s.M; i = s.nid(); S = s.static; h = w * 0.62
        prof = [(-w / 2, 0), (w / 2, 0), (w / 2, h * 0.55)] + [(math.cos(a) * w / 2, h * 0.55 + math.sin(a) * h * 0.45) for a in np.linspace(0, PI, 12)] + [(-w / 2, h * 0.55)]
        S.append(prism(f'mb{i}', [(px, zshelf + 0.02 + pz) for px, pz in prof], 0.18, rim, loc=(x, -0.12, 0), bevel=0.012))
        S.append(box(f'mbase{i}', (w * 1.08, 0.22, 0.04), (x, -0.12, zshelf + 0.02), M.wd, bevel=0.01, segs=1))
        zc = zshelf + 0.02 + h * 0.58; r = w * 0.27
        S.append(torus(f'mr{i}', r * 1.05, 0.012, (x, -0.215, zc), M.brass, rot=(PI / 2, 0, 0), maj=28, mino=6))
        S.append(dcell(f'mf{i}', circle(r, 32), s.F, (x, -0.216, zc), cell, 4))
        hs, cap = add_hands(i, x, -0.226, zc, r, M, 'pointed'); S.append(cap)
        S += plate(i, x, -0.235, zshelf - 0.06, s.Mp, w=0.18, h=0.05)
        s.info.append((i, 'mantel', x, zc)); return zshelf, i
    def grandfather(s, x, w, rim, cell=15):
        M = s.M; i = s.nid(); S = s.static; D = 0.42
        S.append(box(f'gb{i}', (w, D, 0.45), (x, -D / 2, 0.225), rim, bevel=0.02, segs=2))
        S.append(box(f'gbk{i}', (w * 1.06, D + 0.04, 0.08), (x, -D / 2, 0.04), M.wd, bevel=0.015, segs=1))
        S.append(box(f'gt{i}', (w * 0.82, D - 0.06, 1.35), (x, -D / 2 + 0.03, 1.12), rim, bevel=0.02, segs=2))
        S.append(box(f'gwin{i}', (w * 0.5, 0.01, 0.95), (x, -D + 0.055, 1.12), M.pane, bevel=0.0))
        S.append(box(f'gwf{i}', (w * 0.58, 0.02, 1.03), (x, -D + 0.062, 1.12), M.brass, bevel=0.005, segs=1))
        hz0 = 1.80; hh = 0.80
        S.append(box(f'gh{i}', (w * 1.04, D + 0.02, hh), (x, -D / 2, hz0 + hh / 2), rim, bevel=0.02, segs=2))
        S.append(box(f'ghm{i}', (w * 1.12, D + 0.08, 0.06), (x, -D / 2, hz0), M.wd, bevel=0.015, segs=1))
        arch = prism(f'gar{i}', [(math.cos(a) * w * 0.52, hz0 + hh + math.sin(a) * w * 0.26) for a in np.linspace(0, PI, 14)], D + 0.02, rim, loc=(x, -D / 2, 0), bevel=0.01)
        S.append(arch)
        for sx in (-1, 0, 1):
            S.append(lth(f'gfin{i}{sx}', [(0.04, 0), (0.05, 0.03), (0.03, 0.08), (0.04, 0.12), (0.0, 0.18)], M.brass, 12, loc=(x + sx * w * 0.46, -D / 2, hz0 + hh + (w * 0.26 if sx == 0 else 0.0))))
        zc = hz0 + hh * 0.5; r = w * 0.33
        S.append(torus(f'gr{i}', r * 1.06, 0.016, (x, -D - 0.012, zc), M.brass, rot=(PI / 2, 0, 0), maj=32, mino=6))
        S.append(dcell(f'gf{i}', circle(r, 40), s.F, (x, -D - 0.014, zc), cell, 4))
        hs, cap = add_hands(i, x, -D - 0.026, zc, r, M, 'spade'); S.append(cap)
        for sx in (-1, 1): S.append(rcyl(f'gcol{i}{sx}', 0.03, 0.04, x + sx * w * 0.43, -D - 0.01, zc, M.brass, 12))
        p = piv(f'Pend_{i}', None, (x, -D + 0.035, 1.62), (0, 0, 0), 0.06)
        own(grp(f'PendMesh_{i}', [rod(f'pr{i}', (0, 0, 0), (0, 0, -0.78), 0.012, M.brass, 6),
                                  rcyl(f'pb{i}', 0.11, 0.025, 0, 0, -0.80, M.brass, 28, 0.006)]), p)
        S += plate(i, x, -D - 0.005, 0.30, s.Mp, w=0.24, h=0.06)
        s.info.append((i, 'grandfather', x, zc)); return 0, i

def build_clock_wall():
    reset()
    M = mats()
    FACE = imat('ClockFace', tex_faces(), 0.55)
    Mp = {'brass': M.brass, 'plate': imat('Plate', tex_plates(), 0.4, 0.3), 'ruiz': imat('PlateRuiz', tex_plate_ruiz(), 0.4, 0.3)}
    WP = imat('Wallpaper', tex_wallpaper(), 0.85)
    w = Wall(M, FACE, Mp)
    hw = WALL_W / 2
    back = [uvbox(box('wallback', (WALL_W, 0.06, WALL_H), (0, 0.03, WALL_H / 2), WP, bevel=0.0), 0.8),
            uvbox(box('crown', (WALL_W, 0.12, 0.14), (0, -0.04, WALL_H - 0.07), M.wd, bevel=0.02, segs=2), 0.8),
            uvbox(box('skirt', (WALL_W, 0.08, 0.22), (0, -0.03, 0.11), M.wd, bevel=0.015, segs=2), 0.8)]
    w.static += back
    # --- grandfather clocks at both ends
    w.grandfather(-hw + 0.5, 0.78, M.wr)
    w.grandfather(hw - 0.5, 0.74, M.wd, 15)
    X0, X1 = -hw + 1.0, hw - 1.0
    # --- low cabinet + shelf with mantel clocks (z 0.25 .. 1.3)
    w.static.append(uvbox(box('cab', (X1 - X0, 0.30, 0.72), ((X0 + X1) / 2, -0.15, 0.36), M.wd, bevel=0.02, segs=2), 0.8))
    for k in range(6):
        x = X0 + (X1 - X0) * (k + 0.5) / 6
        w.static.append(box(f'drw{k}', ((X1 - X0) / 6 - 0.08, 0.02, 0.26), (x, -0.31, 0.50), M.wm, bevel=0.008, segs=1))
        w.static.append(blob(f'knob{k}', 0.025, (x, -0.33, 0.50), M.brass, (1, 0.7, 1), 8, 5))
    w.static.append(uvbox(box('shelf', (X1 - X0 + 0.1, 0.34, 0.05), ((X0 + X1) / 2, -0.16, 0.745), M.wm, bevel=0.012, segs=1), 0.8))
    mrims = [M.wr, M.wl, M.wd, M.cream, M.wr, M.wm, M.blue]
    mcells = [0, 8, 1, 11, 3, 14, 0]
    xs = np.linspace(X0 + 0.38, X1 - 0.38, 7)
    for k, x in enumerate(xs): w.mantel(x + R4.uniform(-0.05, 0.05), 0.77, R4.uniform(0.44, 0.56), mrims[k], mcells[k])
    # --- pocket watch rail (hooks at z 1.80)
    w.static.append(rod('rail', (X0, -0.06, 1.73), (X1, -0.06, 1.73), 0.016, M.brass, 10))
    for sx in (X0, X1, 0.0): w.static.append(rod(f'railpost{sx}', (sx, 0, 1.73), (sx, -0.06, 1.73), 0.02, M.brass, 8))
    for k, x in enumerate(np.linspace(X0 + 0.18, X1 - 0.18, 16)):
        w.pocket(x + R4.uniform(-0.03, 0.03), 1.70, R4.uniform(0.055, 0.085), M.gold if k % 3 else M.silver, 7 if k % 2 else 11)
    # --- row B (tops at ~3.05): cuckoos, schoolhouses, rounds, the Ruiz clock in the middle
    ruiz_x = 0.0
    rowB = [('cuckoo', 0.56), ('round', 0.20), ('school', 0.50), ('square', 0.40), ('ruiz', 0.24), ('round', 0.17), ('school', 0.46), ('cuckoo', 0.50), ('round', 0.21)]
    def lay(row, X0, X1, pad=0.06):
        widths = [(2 * v if k in ('round', 'ruiz', 'sun') else v) for k, v in row]
        gap = (X1 - X0 - sum(widths)) / (len(row) + 1)
        x = X0 + gap; out = []
        for (k, v), wd in zip(row, widths): out.append((k, v, x + wd / 2)); x += wd + gap
        return out
    ruiz = None
    for k, v, x in lay(rowB, X0, X1):
        top = 3.02 + R4.uniform(-0.06, 0.04)
        if k == 'cuckoo': w.cuckoo(x, top, v)
        elif k == 'round': w.round(x, top - v - 0.15, v, [M.wd, M.wr, M.brass][int(R4.integers(3))], int(R4.choice([0, 1, 4, 9, 14])))
        elif k == 'school': w.schoolhouse(x, top, v, M.wd if x < 0 else M.wm, 6)
        elif k == 'square': w.square(x, top - v / 2 - 0.12, v, M.green, 3)
        elif k == 'ruiz':
            zc = top - v - 0.12; ruiz_x = x
            R = piv('RuizClock', None, (x, -0.10, zc), size=0.3)
            parts = []
            M.pink2 = pmat('RuizEnamel', (0.80, 0.42, 0.52), 0.4)
            parts.append(rcyl('ruizb', v, 0.10, x, -0.05, zc, M.pink2, 36, 0.014))
            parts.append(torus('ruizr', v * 0.94, 0.016, (x, -0.10, zc), M.gold, rot=(PI / 2, 0, 0), maj=36, mino=6))
            for kk in range(10):      # little flower bumps around the rim
                a = 2 * PI * kk / 10; parts.append(blob(f'ruizfl{kk}', 0.03, (x + math.sin(a) * v * 1.02, -0.09, zc + math.cos(a) * v * 1.02), pmat('RuizFlower', (0.95, 0.85, 0.9), 0.5), (1, 0.6, 1), 8, 5))
            parts.append(blob('ruizbow', 0.05, (x, -0.08, zc + v + 0.05), M.pink2, (1.8, 0.6, 0.9), 10, 6))
            parts.append(dcell('ruizf', circle(v * 0.86, 40), FACE, (x, -0.104, zc), 12, 4))
            i = w.nid(); hs, cap = add_hands(i, x, -0.116, zc, v * 0.86, M, 'spade', gold=True); parts.append(cap)
            parts += plate(i, x, -0.01, zc - v - 0.08, Mp, w=0.22, h=0.06, ruiz=True)
            body = grp('RuizClockBody', parts); keep_parent(body, R)
            for h in hs: keep_parent(h, R)
            w.info.append((i, 'RUIZ', x, zc)); ruiz = i
    # --- row A (centres ~3.62, under the crown moulding)
    rowA = [('sun', 0.36), ('round', 0.24), ('square', 0.44), ('round', 0.17), ('round', 0.27), ('sun', 0.30), ('square', 0.36), ('round', 0.20), ('round', 0.25)]
    for k, v, x in lay([(k, (v if k != 'sun' else v)) for k, v in rowA], X0 - 0.4, X1 + 0.4):
        if k == 'sun': x2 = x; w.sunburst(x2, 3.62, v)
        elif k == 'round': w.round(x, 3.66 + R4.uniform(-0.05, 0.03), v, [M.wd, M.brass, M.red, M.blue, M.silver][int(R4.integers(5))], int(R4.choice([0, 1, 2, 3, 5, 8, 11, 14])), plate_dz=0.05)
        elif k == 'square': w.square(x, 3.62, v, [M.wr, M.wl][int(R4.integers(2))], int(R4.choice([1, 3, 8])))
    # --- fillers on the grandfather side walls (small round clocks above the grandfathers' hoods)
    for sx in (-1, 1):
        w.round(sx * (hw - 0.5), 3.60, 0.22, M.brass, 9 if sx < 0 else 4)
    # --- fillers: small round clocks wherever the wall is still bare (checked against every vertex placed so far)
    def occupied():
        bpy.context.view_layer.update(); P = []
        for o in bpy.context.scene.objects:
            if o.type != 'MESH' or o.name in ('wallback', 'crown', 'skirt'): continue
            mw = o.matrix_world; P += [(mw @ v.co).xz for v in o.data.vertices]
        return np.array(P)
    occ = occupied(); placed = 0
    cand = [(x, z) for x in np.arange(-3.85, 3.86, 0.07) for z in np.arange(1.95, 4.0, 0.07)]
    R4.shuffle(cand)
    for r in (0.17, 0.14, 0.11):
        for x, z in cand:
            if abs(x) > hw - 0.12 - r or z + r > WALL_H - 0.16: continue
            m = (occ[:, 0] > x - r - 0.07) & (occ[:, 0] < x + r + 0.07) & (occ[:, 1] > z - r - 0.16) & (occ[:, 1] < z + r + 0.06)
            if m.any(): continue
            w.round(x, z, r, [M.wd, M.wr, M.brass, M.silver, M.green, M.red][int(R4.integers(6))], int(R4.choice([0, 1, 2, 3, 4, 5, 8, 9, 11, 14])), d=0.07, plate_dz=0.045)
            occ = occupied(); placed += 1
            if len(w.info) >= 58: break
        if len(w.info) >= 58: break
    print('fillers', placed)
    grp('ClockWallBody', w.static)
    print('CLOCKS', len(w.info), 'ruiz', ruiz)
    for it in w.info: print('  clock', it)
    done('ho_clock_wall')
    return w.info

# ====================================================================== 1  shop (exterior)
SW, SD = 6.4, 7.3
YF = -SD / 2

def tex_shopsign(W=2048, H=320):
    img = wood_img(W, H, (0.10, 0.17, 0.11), 2, 81); d = ImageDraw.Draw(img)
    d.rounded_rectangle([14, 14, W - 15, H - 15], radius=16, outline=(212, 170, 80, 255), width=10)
    d.rounded_rectangle([34, 34, W - 35, H - 35], radius=10, outline=(150, 112, 50, 255), width=3)
    t = "HOLLOW'S"; f = ImageFont.truetype(FONTS, 210); tw = text_width(t, f)
    gx = 150; x0 = (W - tw) / 2 + 60
    for cx in (gx, W - gx):     # hourglasses on both ends
        d.polygon(hourglass_pts(cx, H / 2, 120, 190), fill=(232, 196, 110, 255))
        d.rectangle([cx - 78, H / 2 - 108, cx + 78, H / 2 - 92], fill=(212, 170, 80, 255)); d.rectangle([cx - 78, H / 2 + 92, cx + 78, H / 2 + 108], fill=(212, 170, 80, 255))
        d.polygon([(cx - 34, H / 2 + 88), (cx + 34, H / 2 + 88), (cx, H / 2 + 40)], fill=(120, 80, 30, 255))
    bb = f.getbbox('H'); painted_text(d, ((W - tw) / 2, (H - (bb[3] - bb[1])) / 2 - bb[1]), t, f, (236, 200, 110, 255), 2, 1.5, img)
    return pil_tex(aged(img, 82, 0.15), 'ho_shopsign.jpg')

def tex_placard(W=512, H=360):
    img = Image.new('RGBA', (W, H), (236, 226, 200, 255)); d = ImageDraw.Draw(img)
    d.rectangle([10, 10, W - 11, H - 11], outline=(120, 30, 30, 255), width=8)
    f1 = ImageFont.truetype(FONTS, 92); f2 = ImageFont.truetype(FONTB, 50); f3 = ImageFont.truetype(FONTB, 34)
    for t, f, y, col in (('OPEN', f1, 30, (120, 30, 30)), ('11 PM - 12 AM', f2, 150, (30, 26, 22)), ('ONE YEAR', f3, 230, (30, 26, 22)), ('PER PERSON PER NIGHT', f3, 280, (30, 26, 22))):
        bb = d.textbbox((0, 0), t, font=f); d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y), t, font=f, fill=col + (255,))
    return pil_tex(aged(img, 83, 0.1), 'ho_placard.jpg')

def bell_parts(M, scale=1.0):
    s = scale
    return [cyl('spring', 0.03 * s, 0.10 * s, (0, 0, -0.05 * s), M.iron, verts=8),
            torus('coil1', 0.03 * s, 0.006 * s, (0, 0, -0.03 * s), M.iron, maj=10, mino=4), torus('coil2', 0.03 * s, 0.006 * s, (0, 0, -0.07 * s), M.iron, maj=10, mino=4),
            lth('bellb', [(0.0, -0.10 * s), (0.04 * s, -0.105 * s), (0.07 * s, -0.13 * s), (0.085 * s, -0.17 * s), (0.095 * s, -0.22 * s), (0.12 * s, -0.27 * s), (0.13 * s, -0.29 * s), (0.11 * s, -0.29 * s), (0.08 * s, -0.24 * s), (0.0, -0.20 * s)], M.brass, 24),
            blob('clap', 0.025 * s, (0, 0, -0.29 * s), M.iron, (1, 1, 1), 8, 5)]

def door_leaf(M, WINDOW, PLAC, w=1.3, h=2.55, t=0.08):
    """Door leaf built with its hinge edge at x=0, bottom z=0, centred on y=0; extends to +x."""
    P = [uvbox_v(box('dstile', (w, t, h), (w / 2, 0, h / 2), M.green, bevel=0.015, segs=2), 0.8)]
    P.append(box('dglass', (w * 0.70, t + 0.01, h * 0.42), (w / 2, 0, h * 0.70), WINDOW, bevel=0.0))
    for sx in (-1, 1):
        P.append(box(f'dmull{sx}', (0.04, t + 0.03, h * 0.44), (w / 2 + sx * w * 0.0, 0, h * 0.70), M.wd, bevel=0.005, segs=1) if sx < 0 else
                 box('dmullh', (w * 0.72, t + 0.03, 0.04), (w / 2, 0, h * 0.70), M.wd, bevel=0.005, segs=1))
    for sy in (-1, 1):
        P.append(box(f'dpan{sy}', (w * 0.66, 0.02, h * 0.30), (w / 2, sy * (t / 2 + 0.008), h * 0.24), M.wd, bevel=0.01, segs=1))
        P.append(blob(f'knob{sy}', 0.045, (w - 0.14, sy * (t / 2 + 0.05), h * 0.45), M.brass, (1, 1, 1), 10, 6))
        P.append(rod(f'kst{sy}', (w - 0.14, 0, h * 0.45), (w - 0.14, sy * (t / 2 + 0.04), h * 0.45), 0.015, M.brass, 8))
    P.append(box('kick', (w * 0.9, t + 0.02, 0.12), (w / 2, 0, 0.08), M.brass, bevel=0.01, segs=1))
    # placard hanging on the glass (outside face, -y)
    P.append(rod('plstr', (w / 2 - 0.15, -t / 2 - 0.02, h * 0.86), (w / 2, -t / 2 - 0.02, h * 0.92), 0.005, M.iron, 4))
    P.append(rod('plstr2', (w / 2 + 0.15, -t / 2 - 0.02, h * 0.86), (w / 2, -t / 2 - 0.02, h * 0.92), 0.005, M.iron, 4))
    P.append(box('plb', (0.42, 0.012, 0.30), (w / 2, -t / 2 - 0.022, h * 0.78), M.wd, bevel=0.004, segs=1))
    P.append(decal('pl', rect(0.40, 0.28), PLAC, (w / 2, -t / 2 - 0.029, h * 0.78)))
    return grp('DoorMesh', P)

def build_shop():
    reset()
    M = mats()
    WINDOW = pmat('Window', (1.0, 0.78, 0.45), 0.25)
    WDARK = pmat('WindowDark', (0.05, 0.06, 0.08), 0.15)
    SIGN = imat('ShopSign', tex_shopsign(), 0.6)
    PLAC = imat('DoorPlacard', tex_placard(), 0.7)
    STONE = pmat('StoneBase', (0.33, 0.30, 0.27), 0.85)
    UPPER = M_wood('ShopClapboard', (0.20, 0.24, 0.18), 84, 6)
    SIDE = M_wood('ShopSide', (0.28, 0.22, 0.17), 85, 6)
    ROOF = pmat('RoofTar', (0.12, 0.11, 0.11), 0.9)
    BRICK = pmat('Chimney', (0.45, 0.20, 0.14), 0.85)
    LG = lampglass()
    S = []
    hw = SW / 2; TOP = 7.6; PAR = 8.5
    # carcass: side walls, back, roof (walls 0.25 thick, front wall plane y = YF)
    for sx in (-1, 1): S.append(uvbox(box(f'side{sx}', (0.25, SD, TOP), (sx * (hw - 0.125), 0, TOP / 2), SIDE, bevel=0.03, segs=1), 0.5))
    S.append(uvbox(box('back', (SW, 0.25, TOP), (0, SD / 2 - 0.125, TOP / 2), SIDE, bevel=0.03, segs=1), 0.5))
    S.append(box('roof', (SW - 0.1, SD - 0.1, 0.2), (0, 0.1, TOP - 0.1), ROOF, bevel=0.02, segs=1))
    S.append(uvbox(box('chim', (0.7, 0.7, 1.6), (hw - 0.6, SD / 2 - 0.8, TOP + 0.6), BRICK, bevel=0.03, segs=1), 1))
    S.append(box('chimcap', (0.85, 0.85, 0.12), (hw - 0.6, SD / 2 - 0.8, TOP + 1.42), STONE, bevel=0.02, segs=1))
    # front: stone plinth
    S.append(box('plinth', (SW + 0.1, 0.35, 0.35), (0, YF - 0.05, 0.175), STONE, bevel=0.03, segs=1))
    # ground floor pilasters (x = -3.05, +0.95, +3.05)
    GF = 3.6
    for px in (-hw + 0.15, 0.95, hw - 0.15):
        S.append(uvbox_v(box(f'pil{px}', (0.32, 0.32, GF - 0.35), (px, YF - 0.06, 0.35 + (GF - 0.35) / 2), M.green, bevel=0.03, segs=2), 0.7))
        S.append(box(f'pilcap{px}', (0.42, 0.42, 0.10), (px, YF - 0.06, GF - 0.02), M.wd, bevel=0.02, segs=1))
        S.append(box(f'pilbase{px}', (0.42, 0.42, 0.12), (px, YF - 0.06, 0.41), M.wd, bevel=0.02, segs=1))
    # display window (x -2.89 .. 0.79), stall riser below, recess with warm glow + display
    WX0, WX1, WZ0, WZ1 = -hw + 0.31, 0.79, 0.95, 3.05; wcx = (WX0 + WX1) / 2; ww = WX1 - WX0
    S.append(box('riser', (ww, 0.2, WZ0 - 0.35), (wcx, YF + 0.02, 0.35 + (WZ0 - 0.35) / 2), M.green, bevel=0.02, segs=1))
    S.append(box('riserpan', (ww - 0.3, 0.04, WZ0 - 0.55), (wcx, YF - 0.09, 0.35 + (WZ0 - 0.35) / 2), M.wd, bevel=0.01, segs=1))
    S.append(box('sill', (ww + 0.1, 0.42, 0.08), (wcx, YF - 0.02, WZ0), M.wd, bevel=0.02, segs=1))
    S.append(box('glow', (ww, 0.02, WZ1 - WZ0 + 0.4), (wcx, YF + 0.55, (WZ0 + WZ1) / 2 + 0.15), WINDOW, bevel=0.0))
    S.append(box('dispshelf', (ww, 0.55, 0.06), (wcx, YF + 0.27, WZ0 + 0.03), M.wd, bevel=0.01, segs=1))
    for sx in (-1, 1): S.append(box(f'reveal{sx}', (0.04, 0.6, WZ1 - WZ0 + 0.4), (wcx + sx * ww / 2, YF + 0.28, (WZ0 + WZ1) / 2 + 0.15), M.wd, bevel=0.0))
    S.append(box('revealtop', (ww, 0.6, 0.04), (wcx, YF + 0.28, WZ1 + 0.35), M.wd, bevel=0.0))
    # window frame + mullions + transom bar
    for sx in (-1, 1): S.append(box(f'wfr{sx}', (0.08, 0.12, WZ1 - WZ0 + 0.5), (wcx + sx * (ww / 2 - 0.04), YF - 0.02, (WZ0 + WZ1) / 2 + 0.2), M.wd, bevel=0.01, segs=1))
    S.append(box('wtop', (ww, 0.12, 0.08), (wcx, YF - 0.02, WZ1 + 0.42), M.wd, bevel=0.01, segs=1))
    S.append(box('transom', (ww, 0.12, 0.07), (wcx, YF - 0.02, WZ1), M.wd, bevel=0.01, segs=1))
    for k in (1, 2): S.append(box(f'mull{k}', (0.05, 0.10, WZ1 - WZ0), (WX0 + ww * k / 3, YF - 0.02, (WZ0 + WZ1) / 2), M.wd, bevel=0.008, segs=1))
    for k in range(1, 6): S.append(box(f'tmull{k}', (0.03, 0.08, 0.38), (WX0 + ww * k / 6, YF - 0.02, WZ1 + 0.2), M.wd, bevel=0.005, segs=1))
    # display: small clocks + an hourglass on the shelf (in front of the glow, behind the mullions)
    dz = WZ0 + 0.06
    for k, (x, r) in enumerate(((WX0 + 0.45, 0.20), (wcx + 0.15, 0.26), (WX1 - 0.5, 0.17))):
        S.append(box(f'dst{k}', (0.12, 0.12, 0.25), (x, YF + 0.30, dz + 0.125), M.wd, bevel=0.01, segs=1))
        S.append(rcyl(f'dcl{k}', r, 0.08, x, YF + 0.28, dz + 0.25 + r, [M.brass, M.wr, M.wm][k], 28, 0.01))
        S.append(rcyl(f'dcf{k}', r * 0.82, 0.01, x, YF + 0.235, dz + 0.25 + r, M.cream, 28))
        for a, L in ((R4.uniform(0, 6.28), 0.55), (R4.uniform(0, 6.28), 0.75)):
            S.append(rod(f'dch{k}{L}', (x, YF + 0.228, dz + 0.25 + r), (x + math.sin(a) * r * L, YF + 0.228, dz + 0.25 + r + math.cos(a) * r * L), 0.008, M.handb, 4))
    hx = wcx - 0.55
    S.append(cyl('hgb', 0.16, 0.04, (hx, YF + 0.3, dz + 0.02), M.wd, verts=16)); S.append(cyl('hgt', 0.16, 0.04, (hx, YF + 0.3, dz + 0.50), M.wd, verts=16))
    for k in range(3): a = 2 * PI * k / 3 + 0.3; S.append(rod(f'hgr{k}', (hx + 0.13 * math.cos(a), YF + 0.3 + 0.13 * math.sin(a), dz), (hx + 0.13 * math.cos(a), YF + 0.3 + 0.13 * math.sin(a), dz + 0.5), 0.012, M.wd, 6))
    SANDB = pmat('SandBulb', (0.85, 0.88, 0.85), 0.1); SAND = pmat('Sand', (0.86, 0.66, 0.36), 0.8)
    S.append(lth('hgg', [(0.0, dz + 0.04), (0.10, dz + 0.08), (0.11, dz + 0.15), (0.02, dz + 0.26), (0.11, dz + 0.37), (0.10, dz + 0.44), (0.0, dz + 0.48)], SANDB, 16, loc=(hx, YF + 0.3, 0)))
    S.append(lth('hgs', [(0.0, dz + 0.04), (0.095, dz + 0.085), (0.0, dz + 0.17)], SAND, 16, loc=(hx, YF + 0.3, 0.0)))
    # door opening (x 1.35..2.65), recessed 0.25, with the warm interior behind
    DX0, DW, DH = 1.35, 1.3, 2.55; DZ = 0.35
    S.append(box('doorglow', (DW, 0.02, DH), (DX0 + DW / 2, YF + 1.2, DZ + DH / 2), WINDOW, bevel=0.0))
    for sx in (-1, 1): S.append(box(f'jamb{sx}', (0.06, 1.25, DH + 0.1), (DX0 + DW / 2 + sx * (DW / 2 + 0.03), YF + 0.6, DZ + DH / 2), M.wd, bevel=0.0))
    S.append(box('jambtop', (DW + 0.12, 1.25, 0.06), (DX0 + DW / 2, YF + 0.6, DZ + DH + 0.03), M.wd, bevel=0.0))
    S.append(box('doorfloor', (DW + 0.1, 1.25, 0.04), (DX0 + DW / 2, YF + 0.6, DZ - 0.02), M.wd, bevel=0.0))
    S.append(box('dhead', (DW + 0.3, 0.16, 0.14), (DX0 + DW / 2, YF - 0.05, DZ + DH + 0.08), M.wd, bevel=0.015, segs=1))
    S.append(box('dtran', (DW, 0.04, 0.45), (DX0 + DW / 2, YF + 0.05, DZ + DH + 0.40), WINDOW, bevel=0.0))
    S.append(box('dtranbar', (DW + 0.1, 0.10, 0.05), (DX0 + DW / 2, YF - 0.02, DZ + DH + 0.62), M.wd, bevel=0.01, segs=1))
    for k in (1, 2, 3): S.append(box(f'dtm{k}', (0.03, 0.08, 0.45), (DX0 + DW * k / 4, YF - 0.01, DZ + DH + 0.40), M.wd, bevel=0.005, segs=1))
    # the green wall face between window and door, door and right edge (above them comes the fascia)
    for x0, x1 in ((1.11, DX0), (DX0 + DW, hw - 0.31)): S.append(box(f'gfill{x0}', (x1 - x0, 0.12, GF - 0.35), ((x0 + x1) / 2, YF + 0.0, 0.35 + (GF - 0.35) / 2), M.green, bevel=0.0))
    S.append(box('gfstrip', (SW, 0.12, 0.25), (0, YF + 0.0, GF - 0.12), M.green, bevel=0.0))
    # stoop
    S.append(box('stoop', (DW + 0.5, 0.55, DZ), (DX0 + DW / 2, YF - 0.25, DZ / 2), STONE, bevel=0.03, segs=2))
    # fascia sign + cornice + corbels
    S.append(box('fascia', (SW + 0.1, 0.22, 0.85), (0, YF - 0.10, GF + 0.42), M.wd, bevel=0.02, segs=2))
    S.append(decal('signface', rect(SW - 0.4, 0.66), SIGN, (0, YF - 0.215, GF + 0.42)))
    S.append(box('cornice1', (SW + 0.3, 0.42, 0.12), (0, YF - 0.12, GF + 0.90), M.wd, bevel=0.03, segs=2))
    for px in (-hw + 0.15, hw - 0.15):
        S.append(prism(f'corbel{px}', [(0, 0), (0.22, 0), (0.22, -0.05), (0.04, -0.45), (0, -0.45)], 0.24, M.wd, loc=(0, 0, 0), bevel=0.01))
        c = S[-1]; c.rotation_euler.z = -PI / 2; c.location = (px, YF - 0.0, GF + 0.85); apply_all(c)
    # wall lantern on the left pilaster
    LX, LZ = -hw + 0.15, 2.7
    S.append(rod('lbr', (LX, YF - 0.2, LZ + 0.45), (LX, YF - 0.55, LZ + 0.45), 0.025, M.iron, 8))
    S.append(lth('lcage', [(0.0, LZ - 0.02), (0.10, LZ), (0.13, LZ + 0.05), (0.13, LZ + 0.30), (0.17, LZ + 0.33), (0.08, LZ + 0.42), (0.0, LZ + 0.45)], M.iron, 6, loc=(LX, YF - 0.55, 0)))
    S.append(lth('lglass', [(0.0, LZ + 0.04), (0.11, LZ + 0.06), (0.11, LZ + 0.29), (0.0, LZ + 0.31)], LG, 6, loc=(LX, YF - 0.55, 0)))
    # upper storey
    UZ0 = GF + 0.96
    S.append(uvbox(box('upper', (SW, 0.22, TOP - UZ0), (0, YF + 0.11, UZ0 + (TOP - UZ0) / 2), UPPER, bevel=0.0), 0.6))
    for k, wx in enumerate((-1.45, 1.45)):
        z0, z1 = UZ0 + 0.55, UZ0 + 2.35
        S.append(box(f'uwin{k}', (1.1, 0.05, z1 - z0), (wx, YF - 0.0, (z0 + z1) / 2), WDARK, bevel=0.0))
        S.append(box(f'uwinlight{k}', (1.0, 0.02, 0.6), (wx, YF + 0.03, z1 - 0.4), WINDOW if k == 0 else WDARK, bevel=0.0))
        for sx in (-1, 1): S.append(box(f'uwf{k}{sx}', (0.1, 0.12, z1 - z0 + 0.1), (wx + sx * 0.6, YF - 0.04, (z0 + z1) / 2), M.cream, bevel=0.012, segs=1))
        S.append(box(f'uwt{k}', (1.4, 0.18, 0.14), (wx, YF - 0.06, z1 + 0.08), M.cream, bevel=0.02, segs=1))
        S.append(prism(f'uwp{k}', [(-0.75, 0), (0.75, 0), (0, 0.25)], 0.16, M.cream, loc=(wx, YF - 0.06, z1 + 0.15), bevel=0.01))
        S.append(box(f'uws{k}', (1.35, 0.22, 0.08), (wx, YF - 0.08, z0 - 0.04), M.cream, bevel=0.015, segs=1))
        S.append(box(f'uwm{k}', (1.1, 0.08, 0.06), (wx, YF - 0.04, (z0 + z1) / 2), M.cream, bevel=0.008, segs=1))
        S.append(box(f'uwv{k}', (0.05, 0.08, z1 - z0), (wx, YF - 0.035, (z0 + z1) / 2), M.cream, bevel=0.006, segs=1))
        for sx in (-1, 1): S.append(uvbox_v(box(f'shut{k}{sx}', (0.5, 0.06, z1 - z0 + 0.05), (wx + sx * 0.92, YF - 0.05, (z0 + z1) / 2), M.wd, bevel=0.012, segs=1), 1.3))
    # corner boards + false-front parapet with cornice and round pediment
    for sx in (-1, 1): S.append(box(f'corner{sx}', (0.22, 0.26, PAR - UZ0), (sx * (hw - 0.11), YF - 0.02, UZ0 + (PAR - UZ0) / 2), M.cream, bevel=0.02, segs=1))
    S.append(box('cornice2', (SW + 0.35, 0.5, 0.16), (0, YF - 0.12, TOP + 0.02), M.wd, bevel=0.03, segs=2))
    for k in range(9): S.append(box(f'dent{k}', (0.16, 0.18, 0.14), (-hw + 0.45 + k * (SW - 0.9) / 8, YF - 0.13, TOP - 0.13), M.wd, bevel=0.01, segs=1))
    S.append(uvbox(box('parapet', (SW, 0.22, PAR - TOP), (0, YF + 0.11, TOP + (PAR - TOP) / 2), UPPER, bevel=0.0), 0.6))
    S.append(prism('pediment', [(math.cos(a) * 1.3, TOP + (PAR - TOP) + math.sin(a) * 0.55) for a in np.linspace(0, PI, 16)], 0.22, UPPER, loc=(0, YF + 0.11, 0), bevel=0.01))
    S.append(box('parcap', (SW + 0.2, 0.34, 0.1), (0, YF + 0.06, PAR + 0.05), M.wd, bevel=0.02, segs=1))
    S.append(torus('pedring', 0.32, 0.05, (0, YF - 0.02, PAR + 0.12), M.cream, rot=(PI / 2, 0, 0), maj=24, mino=6))
    S.append(rcyl('pedwin', 0.30, 0.04, 0, YF + 0.0, PAR + 0.12, WDARK, 24))
    grp('ShopBody', S)
    # door + bell pivots
    dp = piv('Door', None, (DX0, YF + 0.30, DZ), size=0.3)
    own(door_leaf(M, WINDOW, PLAC, DW, DH), dp)
    BX, BY, BZ = DX0 + DW / 2, YF - 0.62, DZ + DH + 0.22
    bk = [rod('bk1', (BX, YF - 0.12, BZ + 0.05), (BX, BY, BZ + 0.05), 0.022, M.iron, 8),
          rod('bk2', (BX, YF - 0.12, BZ - 0.25), (BX, BY + 0.25, BZ + 0.04), 0.016, M.iron, 6),
          torus('bkc', 0.08, 0.016, (BX, YF - 0.3, BZ - 0.08), M.iron, rot=(0, PI / 2, 0), maj=14, mino=5),
          box('bkplate', (0.14, 0.03, 0.40), (BX, YF - 0.1, BZ - 0.1), M.iron, bevel=0.01, segs=1)]
    grp('BellBracket', bk)
    bp = piv('DoorBell', None, (BX, BY, BZ + 0.03), size=0.2)
    own(grp('DoorBellMesh', bell_parts(M, 1.0)), bp)
    done('ho_shop')

# ====================================================================== 1b shop interior
IW, ID, IH = 8.0, 7.0, 4.2

def tex_floor(W=512, H=512):
    a = tex_wood(256, (0.34, 0.20, 0.10), 6, 91); return a

def build_interior():
    reset()
    M = mats()
    WP = imat('Wallpaper', tex_wallpaper(), 0.85)
    FLOOR = imat('FloorPlanks', texfile('ho_floor', tex_floor), 0.7)
    NIGHT = pmat('NightPane', (0.05, 0.08, 0.16), 0.1)
    LG = lampglass()
    WINDOW = pmat('Window', (1.0, 0.78, 0.45), 0.25)
    PLAC = imat('DoorPlacard', tex_placard(), 0.7)
    SANDB = pmat('SandBulb', (0.85, 0.88, 0.85), 0.1); SAND = pmat('Sand', (0.86, 0.66, 0.36), 0.8)
    JAR = pmat('JarGlass', (0.55, 0.65, 0.6), 0.1)
    RUG = pmat('Rug', (0.35, 0.06, 0.08), 0.9); RUG2 = pmat('RugBorder', (0.75, 0.55, 0.22), 0.9)
    SHADE = pmat('LampShadeGreen', (0.05, 0.30, 0.14), 0.3)
    hw, hd = IW / 2, ID / 2; T = 0.2
    grp('Floor', [uvbox(box('floor', (IW + 2 * T, ID + 2 * T, 0.1), (0, 0, -0.05), FLOOR, bevel=0.0), 0.5)])
    ce = [uvbox(box('ceil', (IW + 2 * T, ID + 2 * T, 0.12), (0, 0, IH + 0.06), M.wd, bevel=0.0), 0.5)]
    for k in range(-1, 2): ce.append(uvbox(box(f'beam{k}', (IW, 0.26, 0.26), (0, k * 2.2, IH - 0.13), M.wd, bevel=0.02, segs=1), 0.6))
    grp('Ceiling', ce)
    def wall(name, size, loc, inner_axis, inner_sign, holes=()):
        P = [uvbox(box(name + 'w', size, loc, WP, bevel=0.0), 0.7)]
        return P
    # back wall (+Y), left (-X), right (+X): wallpaper + wainscot + skirting on the inner face
    def wainscot(name, length, centre, axis, inner):
        """axis 'x' = wall runs along X at y = inner, else along Y at x = inner."""
        P = []
        if axis == 'x':
            s = -1 if inner > 0 else 1
            P.append(uvbox(box(name + 'ws', (length, 0.05, 1.15), (centre, inner + s * 0.025, 0.575), M.wm, bevel=0.01, segs=1), 0.6))
            P.append(box(name + 'wr', (length, 0.09, 0.07), (centre, inner + s * 0.045, 1.17), M.wd, bevel=0.015, segs=1))
            P.append(box(name + 'sk', (length, 0.08, 0.16), (centre, inner + s * 0.04, 0.08), M.wd, bevel=0.01, segs=1))
        else:
            s = -1 if inner > 0 else 1
            P.append(uvbox(box(name + 'ws', (0.05, length, 1.15), (inner + s * 0.025, centre, 0.575), M.wm, bevel=0.01, segs=1), 0.6))
            P.append(box(name + 'wr', (0.09, length, 0.07), (inner + s * 0.045, centre, 1.17), M.wd, bevel=0.015, segs=1))
            P.append(box(name + 'sk', (0.08, length, 0.16), (inner + s * 0.04, centre, 0.08), M.wd, bevel=0.01, segs=1))
        return P
    grp('WallBack', [uvbox(box('bw', (IW + 2 * T, T, IH), (0, hd + T / 2, IH / 2), WP, bevel=0.0), 0.7)])
    grp('WallLeft', [uvbox(box('lw', (T, ID, IH), (-hw - T / 2, 0, IH / 2), WP, bevel=0.0), 0.7)] + wainscot('L', ID, 0, 'y', -hw))
    grp('WallRight', [uvbox(box('rw', (T, ID, IH), (hw + T / 2, 0, IH / 2), WP, bevel=0.0), 0.7)] + wainscot('R', ID, 0, 'y', hw))
    # front wall (-Y) with a window (x -3.4..0.6, z 0.9..3.0) and a door opening (x 1.6..2.9, z 0..2.55)
    yF = -hd - T / 2; WX0, WX1, WZ0, WZ1 = -3.4, 0.6, 0.9, 3.0; DX0, DX1, DH = 1.6, 2.9, 2.55
    F = []
    def fb(nm, x0, x1, z0, z1): F.append(uvbox(box(nm, (x1 - x0, T, z1 - z0), ((x0 + x1) / 2, yF, (z0 + z1) / 2), WP, bevel=0.0), 0.7))
    fb('f1', -hw - T, WX0, 0, IH); fb('f2', WX0, WX1, 0, WZ0); fb('f3', WX0, WX1, WZ1, IH); fb('f4', WX1, DX0, 0, IH); fb('f5', DX0, DX1, DH, IH); fb('f6', DX1, hw + T, 0, IH)
    F.append(box('fwin', (WX1 - WX0, 0.02, WZ1 - WZ0), ((WX0 + WX1) / 2, yF - 0.05, (WZ0 + WZ1) / 2), NIGHT, bevel=0.0))
    for k in (1, 2): F.append(box(f'fm{k}', (0.05, 0.1, WZ1 - WZ0), (WX0 + (WX1 - WX0) * k / 3, yF, (WZ0 + WZ1) / 2), M.wd, bevel=0.008, segs=1))
    F.append(box('fsill', (WX1 - WX0 + 0.1, 0.4, 0.06), ((WX0 + WX1) / 2, yF + 0.1, WZ0), M.wd, bevel=0.012, segs=1))
    for sx in (WX0, WX1): F.append(box(f'fwf{sx}', (0.08, 0.26, WZ1 - WZ0), (sx, yF, (WZ0 + WZ1) / 2), M.wd, bevel=0.01, segs=1))
    F.append(box('fwt', (WX1 - WX0 + 0.1, 0.26, 0.08), ((WX0 + WX1) / 2, yF, WZ1), M.wd, bevel=0.01, segs=1))
    for sx in (DX0, DX1): F.append(box(f'fdj{sx}', (0.1, 0.28, DH), (sx, yF, DH / 2), M.wd, bevel=0.01, segs=1))
    F.append(box('fdh', (DX1 - DX0 + 0.2, 0.28, 0.12), ((DX0 + DX1) / 2, yF, DH + 0.06), M.wd, bevel=0.01, segs=1))
    F.append(box('fdout', (DX1 - DX0, 0.02, DH), ((DX0 + DX1) / 2, yF - 0.6, DH / 2), NIGHT, bevel=0.0))   # dark street seen through the door
    F += wainscot('Fa', WX0 + hw, (-hw + WX0) / 2, 'x', -hd) + wainscot('Fb', DX0 - WX1, (WX1 + DX0) / 2, 'x', -hd) + wainscot('Fc', hw - DX1, (DX1 + hw) / 2, 'x', -hd)
    grp('WallFront', F)
    # door (hinge at x = DX0; three.js Door.rotation.y = +angle opens it inward)
    dp = piv('Door', None, (DX0 + 0.05, -hd - 0.05, 0.0), size=0.3)
    own(door_leaf(M, NIGHT, PLAC, DX1 - DX0 - 0.1, DH - 0.03), dp)
    # bell on a spring bracket, inside, above the door (the top of the door hits it)
    BX, BY, BZ = DX0 + 0.75, -hd + 0.30, DH + 0.28
    grp('BellBracket', [rod('ibk', (BX, -hd, BZ + 0.05), (BX, BY, BZ + 0.05), 0.018, M.iron, 8),
                        box('ibkp', (0.12, 0.03, 0.3), (BX, -hd + 0.015, BZ), M.iron, bevel=0.008, segs=1),
                        torus('ibkc', 0.07, 0.013, (BX, -hd + 0.17, BZ - 0.03), M.iron, rot=(0, PI / 2, 0), maj=14, mino=5)])
    bp = piv('DoorBell', None, (BX, BY, BZ + 0.04), size=0.2)
    own(grp('DoorBellMesh', bell_parts(M, 0.9)), bp)
    # ---- furniture
    U = []
    # counter (x -2.4..1.6, y 0.55..1.45, h 1.15)
    CX0, CX1, CY0, CY1, CH = -2.4, 1.6, 0.55, 1.45, 1.15; ccx = (CX0 + CX1) / 2
    U.append(uvbox(box('cbody', (CX1 - CX0, CY1 - CY0, CH - 0.08), (ccx, (CY0 + CY1) / 2, (CH - 0.08) / 2), M.wr, bevel=0.02, segs=2), 0.6))
    U.append(uvbox(box('ctop', (CX1 - CX0 + 0.16, CY1 - CY0 + 0.18, 0.08), (ccx, (CY0 + CY1) / 2 - 0.04, CH - 0.04), M.wd, bevel=0.025, segs=2), 0.6))
    for k in range(5):
        x = CX0 + (CX1 - CX0) * (k + 0.5) / 5
        U.append(box(f'cpan{k}', ((CX1 - CX0) / 5 - 0.12, 0.03, CH - 0.4), (x, CY0 - 0.01, (CH - 0.08) / 2 + 0.02), M.wd, bevel=0.012, segs=1))
    U.append(box('ckick', (CX1 - CX0 + 0.04, CY1 - CY0 + 0.04, 0.12), (ccx, (CY0 + CY1) / 2, 0.06), M.wd, bevel=0.01, segs=1))
    # counter flap end (right, at x 1.6..2.2) — a low gate
    U.append(box('cgate', (0.04, CY1 - CY0, 0.9), (CX1 + 0.6, (CY0 + CY1) / 2, 0.45), M.wr, bevel=0.01, segs=1))
    # banker's lamp on the counter
    LX, LY = 1.05, 1.05; ZT = CH
    U.append(cyl('lbase', 0.12, 0.04, (LX, LY, ZT + 0.02), M.brass, verts=20, bevel=0.01))
    U.append(rod('lstem', (LX, LY, ZT + 0.04), (LX, LY, ZT + 0.40), 0.015, M.brass, 8))
    U.append(rod('larm', (LX, LY, ZT + 0.40), (LX, LY - 0.1, ZT + 0.42), 0.012, M.brass, 8))
    shade = cyl('lshade', 0.11, 0.42, (LX, LY - 0.12, ZT + 0.44), SHADE, verts=20, rot=(0, PI / 2, 0))
    shade.scale = (1, 1, 0.75); apply_all(shade); U.append(shade)
    U.append(box('lbulb', (0.36, 0.14, 0.02), (LX, LY - 0.12, ZT + 0.40), LG, bevel=0.0))
    # big hourglass on the counter
    hx, hy = -2.0, 1.0; z = ZT
    U.append(cyl('hgb', 0.2, 0.05, (hx, hy, z + 0.025), M.wd, verts=20, bevel=0.01)); U.append(cyl('hgt', 0.2, 0.05, (hx, hy, z + 0.675), M.wd, verts=20, bevel=0.01))
    for k in range(3): a = 2 * PI * k / 3 + 0.5; U.append(rod(f'hgr{k}', (hx + 0.16 * math.cos(a), hy + 0.16 * math.sin(a), z + 0.05), (hx + 0.16 * math.cos(a), hy + 0.16 * math.sin(a), z + 0.65), 0.016, M.wd, 8))
    U.append(lth('hgg', [(0.0, z + 0.05), (0.13, z + 0.09), (0.14, z + 0.18), (0.025, z + 0.35), (0.14, z + 0.52), (0.13, z + 0.61), (0.0, z + 0.65)], SANDB, 20, loc=(hx, hy, 0)))
    U.append(lth('hgs', [(0.0, z + 0.05), (0.125, z + 0.095), (0.0, z + 0.20)], SAND, 20, loc=(hx, hy, 0)))
    U.append(lth('hgs2', [(0.0, z + 0.40), (0.10, z + 0.50), (0.0, z + 0.53)], SAND, 20, loc=(hx, hy, 0)))
    U.append(rod('hgstream', (hx, hy, z + 0.35), (hx, hy, z + 0.2), 0.006, SAND, 6))
    # inkwell + pen next to the ledger spot
    U.append(cyl('ink', 0.05, 0.07, (0.3, 0.8, ZT + 0.035), JAR, verts=12)); U.append(rod('pen', (0.3, 0.8, ZT + 0.05), (0.36, 0.86, ZT + 0.28), 0.008, M.iron, 6))
    # stool behind the counter
    U.append(cyl('stool', 0.25, 0.06, (-1.4, 2.0, 0.78), M.wd, verts=20, bevel=0.015))
    for k in range(3): a = 2 * PI * k / 3; U.append(rod(f'sleg{k}', (-1.4 + 0.18 * math.cos(a), 2.0 + 0.18 * math.sin(a), 0.75), (-1.4 + 0.24 * math.cos(a), 2.0 + 0.24 * math.sin(a), 0.0), 0.025, M.wd, 6))
    # rug in front of the counter
    U.append(box('rug', (3.0, 1.8, 0.02), (-0.4, -0.9, 0.01), RUG2, bevel=0.0)); U.append(box('rugin', (2.7, 1.5, 0.022), (-0.4, -0.9, 0.012), RUG, bevel=0.0))
    # shelving: left wall (y -2.8..0.2) and right wall (y -1.1..2.6)
    def shelves(tag, x_in, y0, y1, side):
        P = []; dep = 0.45; xc = x_in + side * dep / 2; hgt = 3.4
        for sy in (y0, y1): P.append(box(f'{tag}side{sy}', (dep, 0.06, hgt), (xc, sy, hgt / 2), M.wd, bevel=0.01, segs=1))
        P.append(box(f'{tag}back', (0.03, y1 - y0, hgt), (x_in + side * 0.015, (y0 + y1) / 2, hgt / 2), M.wm, bevel=0.0))
        P.append(box(f'{tag}crown', (dep + 0.1, y1 - y0 + 0.16, 0.1), (xc - side * 0.03, (y0 + y1) / 2, hgt + 0.05), M.wd, bevel=0.02, segs=1))
        for k, sz in enumerate((0.15, 0.85, 1.55, 2.25, 2.95)):
            P.append(box(f'{tag}sh{k}', (dep, y1 - y0, 0.04), (xc, (y0 + y1) / 2, sz), M.wd, bevel=0.008, segs=1))
            y = y0 + 0.15
            while y < y1 - 0.2:
                kind = int(R4.integers(5)); xi = xc - side * 0.02
                if kind == 0:     # jar with a lid
                    h = R4.uniform(0.25, 0.4); r = R4.uniform(0.07, 0.11)
                    P.append(cyl(f'{tag}j{k}{y:.2f}', r, h, (xi, y + r, sz + 0.02 + h / 2), JAR, verts=14))
                    P.append(cyl(f'{tag}jl{k}{y:.2f}', r + 0.01, 0.04, (xi, y + r, sz + 0.04 + h), M.brass, verts=14))
                    P.append(cyl(f'{tag}jc{k}{y:.2f}', r * 0.8, h * 0.5, (xi, y + r, sz + 0.02 + h * 0.25), [SAND, M.red, M.blue, M.cream][int(R4.integers(4))], verts=12))
                    y += 2 * r + 0.07
                elif kind == 1:   # small hourglass
                    P.append(lth(f'{tag}hg{k}{y:.2f}', [(0.07, sz + 0.02), (0.07, sz + 0.05), (0.06, sz + 0.07), (0.015, sz + 0.17), (0.06, sz + 0.27), (0.07, sz + 0.29), (0.07, sz + 0.32), (0.0, sz + 0.33)], SANDB, 12, loc=(xi, y + 0.08, 0)))
                    P.append(cyl(f'{tag}hgs{k}{y:.2f}', 0.05, 0.05, (xi, y + 0.08, sz + 0.06), SAND, verts=10))
                    y += 0.22
                elif kind == 2:   # stacked boxes / books
                    n = int(R4.integers(2, 5))
                    for j in range(n):
                        P.append(box(f'{tag}bk{k}{y:.2f}{j}', (0.3, 0.06, R4.uniform(0.22, 0.34)), (xi, y + 0.035 + j * 0.065, sz + 0.02 + 0.15), [M.red, M.green, M.blue, M.wr, M.cream][int(R4.integers(5))], bevel=0.008, segs=1))
                    y += n * 0.065 + 0.08
                elif kind == 3:   # little round clock on a stand
                    r = R4.uniform(0.09, 0.13)
                    cl = cyl(f'{tag}c{k}{y:.2f}', r, 0.06, (xi, y + r, sz + 0.03 + r), [M.brass, M.wr, M.silver][int(R4.integers(3))], verts=20, rot=(0, PI / 2, 0), bevel=0.008)
                    P.append(cl); P.append(cyl(f'{tag}cf{k}{y:.2f}', r * 0.8, 0.065, (xi - side * 0.001, y + r, sz + 0.03 + r), M.cream, verts=20, rot=(0, PI / 2, 0)))
                    y += 2 * r + 0.08
                else:
                    y += 0.12
        return P
    U += shelves('L', -hw, -2.9, 0.1, 1)
    U += shelves('R', hw, -1.2, 2.6, -1)
    # pendant lamps
    for k, (px, py) in enumerate(((-1.2, 0.2), (1.4, -1.2))):
        z0 = IH; zl = 3.05
        U.append(rod(f'pcord{k}', (px, py, z0), (px, py, zl + 0.2), 0.01, M.iron, 6))
        U.append(lth(f'pshade{k}', [(0.05, zl + 0.22), (0.08, zl + 0.2), (0.22, zl + 0.05), (0.30, zl - 0.02), (0.28, zl - 0.03), (0.2, zl + 0.03), (0.07, zl + 0.17), (0.0, zl + 0.18)], M.brass, 24, loc=(px, py, 0)))
        U.append(blob(f'pbulb{k}', 0.08, (px, py, zl + 0.02), LG, (1, 1, 1.1), 12, 8))
        piv(f'PendantSpot{k}', None, (px, py, zl - 0.05))
    grp('Furniture', U)
    piv('ClockWallAnchor', None, (0, hd - 0.06, 0), size=0.5)        # place ho_clock_wall here (its backing front face is at its y = 0)
    piv('LedgerSpot', None, (-0.55, 1.0, CH), size=0.3)
    piv('HollowSpot', None, (-0.4, 2.25, 0), size=0.4)
    piv('LampSpot', None, (LX, LY - 0.12, ZT + 0.36), size=0.2)
    done('ho_shop_interior')

# ====================================================================== 3  ledger
def tex_ledger_pages(W=1024, H=720):
    img = Image.new('RGBA', (W, H), (240, 230, 206, 255)); d = ImageDraw.Draw(img)
    for half in (0, 1):
        x0 = half * W / 2 + 40; x1 = (half + 1) * W / 2 - 40
        d.line([(x0, 80), (x1, 80)], fill=(150, 40, 40, 255), width=3)
        for k in range(1, 15): y = 80 + k * 42; d.line([(x0, y), (x1, y)], fill=(160, 150, 130, 255), width=2)
        x = x0 + (x1 - x0) * 0.7; d.line([(x, 60), (x, H - 30)], fill=(150, 40, 40, 255), width=2)
    a = np.asarray(img).astype(np.float32); xx = np.abs(np.arange(W) - W / 2) / (W / 2)
    a[..., :3] *= (0.78 + 0.22 * np.clip(xx / 0.08, 0, 1))[None, :, None]
    return pil_tex(aged(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), 64, 0.1), 'ho_ledger_pages.jpg')

def tex_ledger_cover(W=640, H=880):
    img = Image.new('RGBA', (W, H), (22, 20, 20, 255)); img = aged(img, 65, 0.3); d = ImageDraw.Draw(img)
    GOLD = (206, 166, 82, 255)
    d.rectangle([30, 30, W - 31, H - 31], outline=GOLD, width=6); d.rectangle([50, 50, W - 51, H - 51], outline=GOLD, width=2)
    d.polygon(hourglass_pts(W / 2, H * 0.3, 120, 180), outline=GOLD, width=6)
    f = fit_font(FONTS, 'DANIEL', W - 140, 120); t = 'DANIEL'; bb = d.textbbox((0, 0), t, font=f)
    d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], H * 0.58), t, font=f, fill=GOLD)
    return pil_tex(img, 'ho_ledger_cover.jpg')

def ledger_pages(name, x_in, x_out, y0, y1, zb, ztop, m_top, m_edge, XS, nx=24):
    from closest_props import page_block
    o = page_block(name, x_in, x_out, y0, y1, zb, ztop, m_top, m_edge, nx)
    uvl = o.data.uv_layers.active.data
    for p in o.data.polygons:      # page_block's UV uses XS=0.44 and y span -0.29..0.29: re-map for this size
        if p.material_index == 0:
            for li in p.loop_indices:
                v = o.data.vertices[o.data.loops[li].vertex_index].co
                uvl[li].uv = ((v.x + XS) / (2 * XS), (v.y - y0) / (y1 - y0))
    return o

def build_ledger(closed=False):
    reset()
    LEATHER = pmat('Leather', (0.025, 0.022, 0.022), 0.45)
    GOLD = pmat('Gold', (0.95, 0.70, 0.25), 0.3, 0.8)
    PAGE = imat('Page', tex_ledger_pages(), 0.75)
    EDGE = imat('PageEdge', texfile('ho_pageedge', lambda: np.clip(np.array([0.86, 0.80, 0.66])[None, None] * (0.9 + 0.1 * np.sin(np.mgrid[0:64, 0:64][1] * 2.4))[..., None], 0, 1)), 0.9)
    COVER = imat('Cover', tex_ledger_cover(), 0.5)
    RIB = pmat('Ribbon', (0.55, 0.05, 0.08), 0.5)
    CW, CL, CT = 0.56, 0.78, 0.03; PT = 0.11; XS = 0.545; HL = CL / 2 - 0.02
    def half(s):
        B = [box(f'cover{s}', (CW, CL, CT), (s * (CW / 2 + 0.01), 0, CT / 2), LEATHER, bevel=0.01, segs=2)]
        for cy in (-1, 1):
            g = prism(f'corner{s}{cy}', [(0, 0), (0.09, 0), (0, 0.09)], CT + 0.008, GOLD, bevel=0.004)
            g.rotation_euler = (PI / 2, 0, 0); g.location = (s * (CW + 0.005), cy * (CL / 2 - 0.005), CT / 2)
            g.scale = (-s, 1, cy); apply_all(g); fix(g); B.append(g)
        B.append(ledger_pages(f'pages{s}', s * 0.012, s * XS, -HL, HL, CT, CT + PT * 0.55, PAGE, EDGE, XS))
        return B
    right = half(1)
    right += [cyl('spine', 0.04, CL, (0, 0, 0.025), LEATHER, verts=12, rot=(PI / 2, 0, 0)),
              box('ribbon', (0.03, 0.2, 0.004), (0.04, -CL / 2 - 0.08, 0.008), RIB, bevel=0.0)]
    grp('LedgerBack', right)
    ZP = CT + PT * 0.55 + 0.001     # hinge height so the closed halves stack: left half lands on top of the right one
    hp = piv('FrontCover', None, (0, 0, ZP), size=0.2)
    left = half(-1)
    # outside of the front cover (bottom face of the left cover), UV reads correctly once the cover is closed
    me = bpy.data.meshes.new('coverface'); bm = bmesh.new(); lay = bm.loops.layers.uv.new('UVMap')
    x0, x1 = -0.01 - CW + 0.03, -0.01 - 0.03; y0, y1 = -CL / 2 + 0.03, CL / 2 - 0.03
    vs = [bm.verts.new((x, y, -0.0015)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    f = bm.faces.new(vs); bm.normal_update()
    if f.normal.z > 0: f.normal_flip()
    for l in f.loops: l[lay].uv = ((-l.vert.co.x - (-x1)) / (x1 - x0), (l.vert.co.y - y0) / (y1 - y0))
    bm.to_mesh(me); bm.free(); cf = bpy.data.objects.new('coverface', me); bpy.context.collection.objects.link(cf); cf.data.materials.append(COVER)
    left.append(cf)
    lm = grp('FrontCoverMesh', left)
    lm.location = (0, 0, -ZP); apply_all(lm); lm.parent = hp
    if closed: hp.rotation_euler = (0, PI, 0)
    done('ho_ledger_closed' if closed else 'ho_ledger')

# ====================================================================== 4  watch
ARM = 0.407

def seg7(d, x, y, w, h, digit, col, th):
    SEG = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd'}[digit]
    P = {'a': [(x, y), (x + w, y)], 'b': [(x + w, y), (x + w, y + h / 2)], 'c': [(x + w, y + h / 2), (x + w, y + h)], 'd': [(x, y + h), (x + w, y + h)],
         'e': [(x, y + h / 2), (x, y + h)], 'f': [(x, y), (x, y + h / 2)], 'g': [(x, y + h / 2), (x + w, y + h / 2)]}
    for s in 'abcdefg':
        c = col if s in SEG else (136, 154, 128, 255)     # unlit segment ghost (pre-blended on the LCD green)
        d.line(P[s], fill=c, width=th)

def tex_watch(W=512, H=400):
    img = Image.new('RGBA', (W, H), (150, 168, 140, 255)); d = ImageDraw.Draw(img, 'RGBA')
    seg7(d, W / 2 - 140, 70, 140, 240, '1', (20, 26, 20, 255), 34)
    f = ImageFont.truetype(FONTB, 30); d.text((24, 16), 'YEARS', font=f, fill=(20, 26, 20, 200))
    return pil_tex(img, 'ho_watch_screen.jpg')

def build_watch():
    reset()
    STRAP = pmat('WatchStrap', (0.04, 0.04, 0.05), 0.7)
    CASE = pmat('WatchCase', (0.12, 0.12, 0.14), 0.35, 0.2)
    BEZ = pmat('WatchBezel', (0.85, 0.25, 0.10), 0.4)
    BTN = pmat('WatchButton', (0.75, 0.76, 0.78), 0.3, 0.7)
    SCR = imat('Screen', tex_watch(), 0.3)
    hw = ARM / 2 + 0.008
    P = [sweep_loop('strap', rrect(hw, hw, 0.05, 5), 0.035, 0.13, STRAP)]
    for k in range(4): P.append(box(f'hole{k}', (0.012, 0.004, 0.012), (hw + 0.036, -0.05 + k * 0.04, 0), CASE, bevel=0.0))
    P.append(box('buckle', (0.03, 0.10, 0.15), (-hw - 0.03, 0.05, 0), BTN, bevel=0.008, segs=1))
    cy = -hw - 0.035
    P.append(box('case', (0.30, 0.10, 0.28), (0, cy - 0.04, 0), CASE, bevel=0.04, segs=3))
    P.append(box('bezel', (0.27, 0.03, 0.25), (0, cy - 0.095, 0), BEZ, bevel=0.025, segs=2))
    P.append(box('glassrim', (0.225, 0.01, 0.185), (0, cy - 0.109, 0), CASE, bevel=0.004, segs=1))
    P.append(decal('screen', rect(0.20, 0.16), SCR, (0, cy - 0.1155, 0)))
    for sx in (-1, 1):
        for z in (0.06, -0.06): P.append(cyl(f'btn{sx}{z}', 0.018, 0.03, (sx * 0.16, cy - 0.04, z), BTN, verts=10, rot=(0, PI / 2, 0), bevel=0.004))
    grp('Watch', P)
    piv('WatchFace', None, (0, cy - 0.116, 0), size=0.1)
    done('ho_watch')

# ====================================================================== 5  party
def tex_banner(W=2048, H=300):
    img = Image.new('RGBA', (W, H), (250, 236, 120, 255)); d = ImageDraw.Draw(img)
    for k in range(0, W, 60): d.polygon([(k, 0), (k + 30, 0), (k + 15, 22)], fill=(230, 80, 120, 255)); d.polygon([(k + 30, H), (k + 60, H), (k + 45, H - 22)], fill=(80, 150, 230, 255))
    cols = [(220, 40, 60), (40, 120, 220), (30, 160, 70), (240, 120, 20), (150, 60, 200)]
    t = 'HAPPY BIRTHDAY DANIEL'; f = fit_font(FONTB, t, W - 120, 190); tw = text_width(t, f); x = (W - tw) / 2
    bb = f.getbbox('H'); y = (H - (bb[3] - bb[1])) / 2 - bb[1]
    for k, ch in enumerate(t):
        if ch == ' ': x += f.size * 0.35; continue
        x = painted_text(d, (x, y), ch, f, cols[k % 5] + (255,), 3, 6, img)
    return pil_tex(img, 'ho_banner.jpg')

BAL_COLS = [(0.85, 0.08, 0.10), (0.10, 0.35, 0.85), (0.98, 0.78, 0.10), (0.15, 0.65, 0.25), (0.60, 0.20, 0.75), (0.95, 0.45, 0.65), (0.98, 0.50, 0.08)]

def build_party():
    reset()
    M = mats()
    TOP = pmat('TableWhite', (0.92, 0.92, 0.90), 0.5)
    CLOTH = pmat('Tablecloth', (0.20, 0.50, 0.95), 0.8)
    METAL = M_galv()
    CAKE = pmat('CakeSponge', (0.92, 0.80, 0.55), 0.8)
    ICING = pmat('Icing', (0.45, 0.70, 0.98), 0.4)
    CREAM = pmat('Cream', (0.98, 0.97, 0.94), 0.4)
    PLATEW = pmat('PaperPlate', (0.97, 0.97, 0.95), 0.6)
    GLOW = pmat('Glow', (1.0, 0.75, 0.25), 0.5)
    WICK = pmat('Wick', (0.1, 0.08, 0.06), 0.8)
    BAN = imat('Banner', tex_banner(), 0.8)
    POLE = M_wood('PoleWood', (0.55, 0.38, 0.22), 92, 1)
    STR = pmat('String', (0.95, 0.95, 0.95), 0.8)
    bal_m = [pmat(f'Balloon{k}', c, 0.25) for k, c in enumerate(BAL_COLS)]
    P = []
    TW, TD, TH = 2.4, 0.9, 0.95
    P.append(box('ttop', (TW, TD, 0.05), (0, 0, TH - 0.025), TOP, bevel=0.015, segs=1))
    P.append(box('cloth', (TW + 0.12, TD + 0.12, 0.012), (0, 0, TH + 0.006), CLOTH, bevel=0.004, segs=1))
    for sy in (-1, 1): P.append(box(f'skirt{sy}', (TW + 0.12, 0.012, 0.28), (0, sy * (TD / 2 + 0.06), TH - 0.13), CLOTH, bevel=0.0))
    for sx in (-1, 1): P.append(box(f'skirtx{sx}', (0.012, TD + 0.12, 0.28), (sx * (TW / 2 + 0.06), 0, TH - 0.13), CLOTH, bevel=0.0))
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(rod(f'leg{sx}{sy}', (sx * (TW / 2 - 0.15), sy * (TD / 2 - 0.1), TH - 0.05), (sx * (TW / 2 - 0.08), sy * (TD / 2 - 0.06), 0), 0.022, METAL, 8))
        P.append(rod(f'brace{sx}', (sx * (TW / 2 - 0.13), -(TD / 2 - 0.09), 0.25), (sx * (TW / 2 - 0.13), (TD / 2 - 0.09), 0.25), 0.014, METAL, 6))
    # cake (centre of the table)
    z0 = TH + 0.012
    P.append(cyl('cakeplate', 0.42, 0.02, (0, 0, z0 + 0.01), PLATEW, verts=32))
    P.append(cyl('cake', 0.33, 0.24, (0, 0, z0 + 0.14), ICING, verts=36, bevel=0.02))
    P.append(cyl('cakemid', 0.335, 0.03, (0, 0, z0 + 0.10), CREAM, verts=36))
    for k in range(18):
        a = 2 * PI * k / 18; P.append(blob(f'drip{k}', 0.035, (0.33 * math.cos(a), 0.33 * math.sin(a), z0 + 0.23 - 0.03 * (k % 3)), CREAM, (0.7, 0.7, 1.4), 8, 5))
        P.append(blob(f'dol{k}', 0.03, (0.30 * math.cos(a + 0.17), 0.30 * math.sin(a + 0.17), z0 + 0.265), CREAM, (1, 1, 0.7), 8, 5))
    for k in range(12):   # sprinkles
        a = R4.uniform(0, 2 * PI); r = R4.uniform(0, 0.2)
        P.append(box(f'spr{k}', (0.03, 0.008, 0.008), (r * math.cos(a), r * math.sin(a), z0 + 0.262), bal_m[k % 7], bevel=0.0))
    # plates, cups, party hats
    for k, x in enumerate((-0.9, -0.55, 0.55, 0.9)):
        y = -0.2 if k % 2 else 0.18
        P.append(cyl(f'pl{k}', 0.13, 0.012, (x, y, z0 + 0.006), PLATEW, verts=20))
        P.append(lth(f'cup{k}', [(0.0, z0), (0.04, z0), (0.055, z0 + 0.14), (0.05, z0 + 0.14), (0.0, z0 + 0.01)], bal_m[k], 14, loc=(x + 0.2, y + 0.1, 0)))
        P.append(lth(f'hat{k}', [(0.08, 0.0), (0.0, 0.22)], bal_m[(k + 2) % 7], 14, loc=(x - 0.05, -y * 0.5, z0 + 0.01)))
        P.append(blob(f'pom{k}', 0.025, (x - 0.05, -y * 0.5, z0 + 0.235), CREAM, (1, 1, 1), 8, 5))
    # presents on the ground
    for k, (x, y, s) in enumerate(((1.55, -0.2, 0.35), (1.75, 0.25, 0.28), (1.5, 0.3, 0.22), (-1.6, 0.1, 0.32))):
        P.append(box(f'gift{k}', (s, s, s * 0.9), (x, y, s * 0.45), bal_m[(k + 1) % 7], bevel=0.015, segs=1))
        P.append(box(f'giftr{k}', (s + 0.01, 0.05, s * 0.9 + 0.01), (x, y, s * 0.45), CREAM, bevel=0.0))
        P.append(box(f'giftr2{k}', (0.05, s + 0.01, s * 0.9 + 0.01), (x, y, s * 0.45), CREAM, bevel=0.0))
        P.append(blob(f'bow{k}', 0.06, (x, y, s * 0.9 + 0.02), CREAM, (1.4, 1, 0.6), 8, 5))
    # banner poles, banner (sagging, both sides), bunting
    PX, PY, PH = 2.15, 0.85, 3.05
    for sx in (-1, 1):
        P.append(cyl(f'pole{sx}', 0.05, PH, (sx * PX, PY, PH / 2), POLE, verts=12))
        P.append(cyl(f'pbase{sx}', 0.22, 0.06, (sx * PX, PY, 0.03), M.wd, verts=16, bevel=0.01))
        P.append(blob(f'ptop{sx}', 0.07, (sx * PX, PY, PH + 0.04), M.gold, (1, 1, 1), 10, 6))
    BZ = 2.45; BH = 0.55; hwb = PX - 0.15
    pts = []
    for k in range(25):
        x = -hwb + 2 * hwb * k / 24; sag = 0.10 * (1 - (x / hwb) ** 2)
        pts.append(((x, PY - 0.01, BZ + BH / 2 - sag), (x, PY - 0.01, BZ - BH / 2 - sag)))
    P.append(strip_mesh('banner', pts, BAN))
    for sx in (-1, 1):
        P.append(rod(f'bstr{sx}', (sx * hwb, PY, BZ + BH / 2), (sx * PX, PY, BZ + BH / 2 + 0.1), 0.006, STR, 4))
        P.append(rod(f'bstr2{sx}', (sx * hwb, PY, BZ - BH / 2), (sx * PX, PY, BZ - BH / 2 + 0.05), 0.006, STR, 4))
    for k in range(17):     # bunting above the banner
        x = -PX + 2 * PX * (k + 0.5) / 17; z = PH - 0.12 - 0.22 * (1 - (x / PX) ** 2)
        P.append(prism(f'flag{k}', [(-0.09, 0), (0.09, 0), (0, -0.2)], 0.008, bal_m[k % 7], loc=(x, PY, z)))
    P.append(strip_mesh('rope', [((-PX + 2 * PX * k / 20, PY, PH - 0.11 - 0.22 * (1 - ((-PX + 2 * PX * k / 20) / PX) ** 2)), (-PX + 2 * PX * k / 20, PY, PH - 0.125 - 0.22 * (1 - ((-PX + 2 * PX * k / 20) / PX) ** 2))) for k in range(21)], STR))
    grp('PartySet', P)
    # cake candles (Candle_N origin at the candle base; Flame_N child, origin at the flame base: scale it to blow it out)
    CAND = [pmat('CandlePink', (0.95, 0.55, 0.70), 0.5), pmat('CandleBlue', (0.4, 0.65, 0.98), 0.5), pmat('CandleYellow', (0.98, 0.88, 0.35), 0.5)]
    for k in range(12):
        a = 2 * PI * k / 12; x, y = 0.22 * math.cos(a), 0.22 * math.sin(a); zb = z0 + 0.255
        c = grp(f'Candle_{k}', [cyl(f'cnd{k}', 0.014, 0.13, (0, 0, 0.065), CAND[k % 3], verts=10),
                                rod(f'wick{k}', (0, 0, 0.13), (0, 0, 0.15), 0.003, WICK, 4)])
        c.location = (x, y, zb)
        fl = blob(f'Flame_{k}', 0.018, (0, 0, 0.022), GLOW, (1, 1, 2.2), 8, 6); set_origin(fl, (0, 0, 0)); fl.parent = c; fl.location = (0, 0, 0.145)
        fl.name = f'Flame_{k}'
    # balloons: Balloon_N origin = the knot of its string (tie point); balloon sits above it
    bunches = [((-PX, PY, 2.75), 5, 0.65), ((PX, PY, 2.75), 5, 0.65), ((-1.6, 0.1, 0.30), 3, 0.95), ((1.55, -0.2, 0.32), 3, 0.95)]
    n = 0
    for (ax, ay, az), cnt, L in bunches:
        for j in range(cnt):
            a = 2 * PI * j / cnt + R4.uniform(-0.3, 0.3); spread = 0.28 + 0.06 * (j % 2)
            out = 0.32 * (1 if ax > 0 else -1)      # drift outwards, off the banner text
            top = Vector((math.cos(a) * spread * 0.8 + out, math.sin(a) * spread * 0.6 - (0.25 if az < 1 else 0), L + R4.uniform(-0.12, 0.18)))
            m = bal_m[(n * 3) % 7]
            mid = top * 0.5 + Vector((R4.uniform(-0.05, 0.05), R4.uniform(-0.05, 0.05), 0))
            parts = [rod(f'bs{n}a', (0, 0, 0), mid, 0.004, STR, 4), rod(f'bs{n}b', mid, top, 0.004, STR, 4),
                     lth(f'bk{n}', [(0.0, 0.0), (0.03, 0.025), (0.0, 0.03)], m, 10, loc=tuple(top)),
                     blob(f'bb{n}', 0.21, tuple(top + Vector((0, 0, 0.24))), m, (1, 1, 1.18), 18, 12)]
            b = grp(f'Balloon_{n}', parts); b.location = (ax, ay, az); n += 1
    print('balloons', n)
    done('ho_party')

# ====================================================================== 6  car cover on the driveway
def tex_driveway(W=512, H=1024):
    img = Image.new('RGBA', (W, H), (150, 148, 142, 255)); img = aged(img, 66, 0.25); d = ImageDraw.Draw(img, 'RGBA')
    for y in (H // 3, 2 * H // 3): d.line([(0, y), (W, y)], fill=(90, 88, 84, 255), width=4)
    d.line([(W // 2, 0), (W // 2, H)], fill=(100, 98, 94, 160), width=3)
    for k in range(5):    # oil stains
        x, y, r = R4.uniform(150, 360), R4.uniform(350, 700), R4.uniform(20, 70)
        d.ellipse([x - r, y - r * 0.7, x + r, y + r * 0.7], fill=(40, 38, 36, 70))
    return pil_tex(img, 'ho_driveway.jpg')

def tex_reserved(W=512, H=340):
    img = Image.new('RGBA', (W, H), (240, 240, 236, 255)); d = ImageDraw.Draw(img)
    d.rectangle([10, 10, W - 11, H - 11], outline=(200, 30, 30, 255), width=12)
    for t, sz, y, c in (('RESERVED', 74, 34, (200, 30, 30)), ('SPORTS CAR', 64, 140, (20, 20, 24)), ('PARKING ONLY', 44, 240, (20, 20, 24))):
        f = ImageFont.truetype(FONTB, sz); bb = d.textbbox((0, 0), t, font=f); d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y), t, font=f, fill=c + (255,))
    return pil_tex(img, 'ho_reserved.jpg')

def build_car_cover():
    reset()
    CON = imat('Concrete', tex_driveway(), 0.85)
    TARP = pmat('Tarp', (0.40, 0.43, 0.48), 0.5, 0.1)
    TARP2 = pmat('TarpStrap', (0.08, 0.08, 0.10), 0.7)
    SIGN = imat('ReservedSign', tex_reserved(), 0.6)
    POST = M_galv()
    D = []
    dw = box('drive', (3.6, 7.6, 0.06), (0, 0, 0.03), CON, bevel=0.01, segs=1)
    bm = bmesh.new(); bm.from_mesh(dw.data); lay = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops: l[lay].uv = ((l.vert.co.x + 1.8) / 3.6, (l.vert.co.y + 3.8) / 7.6)
    bm.to_mesh(dw.data); bm.free(); D.append(dw)
    # tarp: a car-cover silhouette lying flat (sports-car outline with wheel-arch bulges), folds and creases.
    # Mesh conforms to the outline (u across, v along), so the hem is smooth, and it always stays above the slab.
    NU, NV = 28, 72
    def hw(y):
        t = abs(y) / 2.45
        w = 1.0 * max(0.0, 1 - t ** 5) ** 0.2
        return w + 0.13 * math.exp(-((y - 1.45) / 0.28) ** 2) + 0.13 * math.exp(-((y + 1.5) / 0.28) ** 2) + 0.03 * math.sin(y * 4.0)
    me = bpy.data.meshes.new('tarp'); bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    G = []
    for i in range(NV + 1):
        v = -1 + 2 * i / NV; y = 2.45 * math.sin(v * PI / 2)
        row = []
        for j in range(NU + 1):
            u = -1 + 2 * j / NU; x = u * hw(y) * (1 + 0.025 * math.sin(7 * v + 3 * u))
            e = min(1 - abs(u), 1 - abs(math.sin(v * PI / 2)))      # 0 at the hem
            fold = 0.035 * math.sin(3.1 * x + 1.3 * y) * math.sin(1.7 * y - 0.5) + 0.025 * math.sin(7.0 * y + 2 * x)
            crease = 0.05 * math.exp(-((x - 0.3 * math.sin(y)) / 0.09) ** 2) + 0.04 * math.exp(-((y - 0.4 + 0.5 * x) / 0.12) ** 2)
            z = 0.068 + min(1.0, e / 0.12) * (0.045 + fold + crease) + 0.003 * R4.normal()
            row.append(bm.verts.new((x, y, max(z, 0.066))))
        G.append(row)
    for i in range(NV):
        for j in range(NU):
            f = bm.faces.new((G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]))
            for l in f.loops: l[uvl].uv = (l.vert.co.x * 1.5, l.vert.co.y * 1.5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.z < 0: f.normal_flip()
    bm.to_mesh(me); bm.free(); t = bpy.data.objects.new('tarp', me); bpy.context.collection.objects.link(t); t.data.materials.append(TARP)
    for pg in t.data.polygons: pg.use_smooth = True
    t.rotation_euler.z = math.radians(4); t.location = (0.05, 0.2, 0); D.append(t)
    for k, yy in enumerate((-1.2, 1.1)):     # loose straps
        D.append(box(f'strap{k}', (2.3, 0.06, 0.012), (0.05, 0.2 + yy, 0.085 + 0.03 * k), TARP2, bevel=0.0))
        D[-1].rotation_euler.z = math.radians(4 + 6 * (k - 0.5))
    grp('Driveway', D)
    S = [cyl('spost', 0.035, 1.3, (0, 0, 0.65), POST, verts=10),
         box('sbrd', (0.62, 0.025, 0.42), (0, -0.04, 1.15), POST, bevel=0.01, segs=1),
         decal('sface', rect(0.60, 0.40), SIGN, (0, -0.054, 1.15))]
    s = grp('Sign', S); s.location = (-2.1, -3.2, 0)
    done('ho_car_cover')

# ====================================================================== 7  backyard dirt pool
def tex_pool_sign(W=512, H=300):
    img = wood_img(W, H, (0.62, 0.46, 0.30), 2, 93); d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONTB, 170); t = 'POOL'; tw = text_width(t, f); bb = f.getbbox('P')
    painted_text(d, ((W - tw) / 2, (H - (bb[3] - bb[1])) / 2 - bb[1] - 10), t, f, (30, 110, 200, 255), 5, 7, img)
    return pil_tex(img, 'ho_pool_sign.jpg')

def build_dirt_pool():
    reset()
    CHROME = pmat('Chrome', (0.82, 0.83, 0.86), 0.28, 0.35)
    FENCE = M_wood('FenceWood', (0.70, 0.60, 0.46), 96, 1)
    SIGN = imat('PoolSign', tex_pool_sign(), 0.7)
    PINK = pmat('FloatPink', (0.98, 0.45, 0.62), 0.3)
    PW, PL, PD = 2.9, 1.5, 1.3     # pool half-length (x), half-width (y), depth
    PC = (0.0, 0.4)
    def sdf(x, y):
        qx, qy = abs(x - PC[0]) - (PW - 0.7), abs(y - PC[1]) - (PL - 0.7)
        return math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - 0.7
    def mound(x, y): return 0.75 * math.exp(-(((x - 3.7) / 0.9) ** 2 + ((y + 2.4) / 0.75) ** 2))
    def h(x, y):
        s = sdf(x, y)
        if s < 0: d = -PD * min(1, (-s) / 0.28) ** 0.7 + 0.05 * math.sin(3 * x) * math.sin(2.3 * y)
        else: d = 0.04 * math.exp(-s / 0.3)   # little lip of thrown dirt
        return d + mound(x, y) + 0.015 * math.sin(5 * x + 3 * y)
    def mi(cx, cy):
        s = sdf(cx, cy)
        if s < 0.35 or mound(cx, cy) > 0.05: return 1
        if s < 0.8 and (math.sin(cx * 9) + math.sin(cy * 11)) > 0.6: return 1
        return 0
    # one baked top-down ground texture (grass / dirt with soft edges): u = (x+5)/10, v = (y+4)/8
    def bake():
        W, H = 1280, 1024
        X = -5 + 10 * (np.arange(W) + 0.5) / W; Y = 4 - 8 * (np.arange(H) + 0.5) / H; XX, YY = np.meshgrid(X, Y)
        qx, qy = np.abs(XX - PC[0]) - (PW - 0.7), np.abs(YY - PC[1]) - (PL - 0.7)
        SD = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - 0.7
        MO = 0.75 * np.exp(-(((XX - 3.7) / 0.9) ** 2 + ((YY + 2.4) / 0.75) ** 2))
        def up(a): return np.array(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255.0
        n1 = up(fbm(256, 94, (16, 32, 64))); n2 = up(fbm(256, 95, (16, 32, 64))); n3 = up(fbm(128, 97, (8, 16)))
        blade = (np.random.default_rng(5).random((H, W)) > 0.93) * 0.18
        grass = np.array([0.30, 0.50, 0.18])[None, None] * (0.78 + 0.35 * n1 + blade)[..., None]
        dirt = np.array([0.30, 0.19, 0.11])[None, None] * (0.62 + 0.5 * n2)[..., None]
        depth = np.clip(-SD / 0.6, 0, 1); dirt = dirt * (1 - 0.35 * depth)[..., None]
        m = np.clip((0.32 + 0.12 * (n3 - 0.5) - SD) / 0.10, 0, 1)
        m = np.maximum(m, np.clip((MO - 0.04) / 0.08, 0, 1))
        m = np.maximum(m, np.clip(((n3 - 0.62) / 0.05) * (SD < 1.1), 0, 1) * 0.9)   # thrown-dirt clumps near the hole
        a = grass * (1 - m[..., None]) + dirt * m[..., None]
        return pil_tex(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)), 'ho_yard.jpg')
    YARD = imat('YardGround', bake(), 0.95)
    xs = list(np.linspace(-5, 5, 101)); ys = list(np.linspace(-4, 4, 81))
    yard = grid_mesh('yard', xs, ys, h, lambda cx, cy: 0, [YARD], 1.0)
    for l in yard.data.loops:
        co = yard.data.vertices[l.vertex_index].co; yard.data.uv_layers.active.data[l.index].uv = ((co.x + 5) / 10, (co.y + 4) / 8)
    G = [yard]
    # fence: back (y = +4) and both sides
    for k in range(41):
        x = -5 + k * 0.25
        G.append(prism(f'pk{k}', [(-0.05, 0), (0.05, 0), (0.05, 1.5), (0, 1.6), (-0.05, 1.5)], 0.03, FENCE, loc=(x, 3.95, 0)))
    for sx in (-1, 1):
        for k in range(32):
            y = -4 + k * 0.25
            o = prism(f'pks{sx}{k}', [(-0.05, 0), (0.05, 0), (0.05, 1.5), (0, 1.6), (-0.05, 1.5)], 0.03, FENCE, loc=(0, 0, 0)); o.rotation_euler.z = PI / 2; o.location = (sx * 4.97, y, 0); apply_all(o); G.append(o)
    for z in (0.35, 1.15):
        G.append(box(f'rb{z}', (10, 0.06, 0.1), (0, 3.99, z), FENCE, bevel=0.01, segs=1))
        for sx in (-1, 1): G.append(box(f'rs{sx}{z}', (0.06, 8, 0.1), (sx * 5.01, 0, z), FENCE, bevel=0.01, segs=1))
    for x in (-5, -2.5, 0, 2.5, 5): G.append(box(f'fp{x}', (0.12, 0.12, 1.7), (x, 4.03, 0.85), FENCE, bevel=0.02, segs=1))
    # ladder at the near-right end of the hole: two chrome handrails curving over the edge, three steps
    lx, ly = 1.6, PC[1] - PL + 0.02
    for sx in (-0.22, 0.22):
        pts = [(lx + sx, ly - 0.35, 0.0), (lx + sx, ly - 0.35, 0.75), (lx + sx, ly - 0.25, 0.95), (lx + sx, ly - 0.05, 1.0), (lx + sx, ly + 0.15, 0.85), (lx + sx, ly + 0.22, 0.2), (lx + sx, ly + 0.32, -0.95)]
        for k in range(len(pts) - 1): G.append(rod(f'lr{sx}{k}', pts[k], pts[k + 1], 0.025, CHROME, 8))
        for p in pts[1:-1]: G.append(blob(f'lj{sx}{p[2]}', 0.025, p, CHROME, (1, 1, 1), 8, 5))
    for k, z in enumerate((-0.15, -0.45, -0.75)): G.append(box(f'step{k}', (0.42, 0.12, 0.03), (lx, ly + 0.26 + k * 0.03, z), CHROME, bevel=0.008, segs=1))
    # shovel stuck in the dirt mound, a deflated flamingo float in the hole
    G.append(rod('shaft', (3.6, -2.4, 0.5), (3.45, -2.3, 1.7), 0.025, FENCE, 8))
    G.append(box('blade', (0.24, 0.03, 0.3), (3.62, -2.41, 0.42), M_galv(), bevel=0.01, segs=1))
    G.append(box('grip', (0.2, 0.04, 0.04), (3.44, -2.3, 1.72), FENCE, bevel=0.01, segs=1))
    G.append(torus('float', 0.36, 0.11, (-1.0, 0.5, -PD + 0.08), PINK, maj=24, mino=8)); G[-1].scale = (1.1, 1.0, 0.45); apply_all(G[-1])
    G.append(rod('floatneck', (-1.38, 0.42, -PD + 0.1), (-1.62, 0.30, -PD + 0.14), 0.05, PINK, 8))
    G.append(blob('floathead', 0.09, (-1.68, 0.27, -PD + 0.15), PINK, (1.3, 1, 0.7), 10, 6))
    grp('Backyard', G)
    S = [rod('stake', (0, 0, -0.3), (0, 0, 1.0), 0.03, FENCE, 6),
         box('brd', (0.7, 0.03, 0.42), (0, -0.03, 0.85), FENCE, bevel=0.01, segs=1),
         decal('face', rect(0.68, 0.40), SIGN, (0, -0.047, 0.85))]
    s = grp('PoolSign', S); s.location = (-2.2, PC[1] - PL - 0.45, 0.02); s.rotation_euler = (0, math.radians(-6), math.radians(8))
    done('ho_dirt_pool')

# ====================================================================== 8  slippers + top hat
def build_slippers():
    """Fuzzy bunny slippers (Benji's pajama look). Each slipper = sole centre under one R6 leg."""
    reset()
    FUR = pmat('SlipperFur', (0.86, 0.84, 0.80), 0.95)
    PINKF = pmat('SlipperPink', (0.95, 0.55, 0.65), 0.9)
    SOLE = pmat('SlipperSole', (0.30, 0.20, 0.14), 0.8)
    EYE = pmat('SlipperEye', (0.03, 0.03, 0.04), 0.3)
    HOLE = pmat('SlipperInside', (0.55, 0.30, 0.35), 0.9)
    for side, nm in ((-1, 'SlipperL'), (1, 'SlipperR')):
        W, L = ARM + 0.06, ARM + 0.16
        P = [box('sole', (W, L, 0.05), (0, -0.06, 0.025), SOLE, bevel=0.024, segs=2),
             box('upper', (W - 0.01, L - 0.02, 0.19), (0, -0.06, 0.13), FUR, bevel=0.085, segs=3),
             box('opening', (W - 0.12, 0.22, 0.01), (0, 0.04, 0.226), HOLE, bevel=0.004, segs=1)]
        for k in range(18):    # fluffy cuff round the opening
            a = 2 * PI * k / 18; P.append(blob(f'cuff{k}', 0.035, (math.cos(a) * (W / 2 - 0.05), 0.04 + math.sin(a) * 0.13, 0.225), FUR, (1, 1, 0.75), 8, 5))
        for sx in (-1, 1):     # ears + eyes
            e = blob(f'ear{sx}', 0.07, (0, 0, 0), FUR, (0.5, 0.22, 1.4), 10, 6); e.rotation_euler = (math.radians(-25), math.radians(sx * 18), 0); e.location = (sx * 0.075, -0.13, 0.33); apply_all(e); P.append(e)
            e2 = blob(f'earin{sx}', 0.05, (0, 0, 0), PINKF, (0.4, 0.1, 1.2), 8, 5); e2.rotation_euler = (math.radians(-25), math.radians(sx * 18), 0); e2.location = (sx * 0.075, -0.15, 0.33); apply_all(e2); P.append(e2)
            P.append(blob(f'eye{sx}', 0.024, (sx * 0.075, -0.318, 0.175), EYE, (1, 0.6, 1), 8, 5))
        P.append(blob('nose', 0.03, (0, -0.335, 0.125), PINKF, (1.2, 0.8, 0.9), 8, 5))
        o = grp(nm, P); o.location = (side * ARM / 2, 0, 0)
    done('ho_slippers')

def build_tophat():
    reset()
    FELT = pmat('HatFelt', (0.03, 0.03, 0.035), 0.6)
    BAND = pmat('HatBand', (0.35, 0.04, 0.05), 0.5)
    IN = pmat('HatInside', (0.12, 0.02, 0.03), 0.8)
    P = [lth('brim', [(0.0, 0.0), (0.27, 0.0), (0.40, 0.012), (0.44, 0.035), (0.445, 0.05), (0.42, 0.045), (0.38, 0.03), (0.27, 0.035), (0.0, 0.035)], FELT, 40),
         lth('crown', [(0.255, 0.03), (0.25, 0.25), (0.26, 0.45), (0.275, 0.58), (0.27, 0.60), (0.0, 0.605)], FELT, 40),
         lth('band', [(0.262, 0.035), (0.262, 0.13), (0.0, 0.13)], BAND, 40),
         cyl('inner', 0.24, 0.005, (0, 0, -0.001), IN, verts=32)]
    o = grp('TopHat', P); o.rotation_euler.y = math.radians(-2)
    done('ho_tophat')

# ======================================================================
if __name__ == '__main__':
    want = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    jobs = {'shop': build_shop, 'interior': build_interior, 'wall': build_clock_wall, 'ledger': lambda: (build_ledger(False), build_ledger(True)),
            'watch': build_watch, 'party': build_party, 'car': build_car_cover, 'pool': build_dirt_pool, 'slippers': build_slippers, 'hat': build_tophat}
    for k in (want or jobs.keys()): jobs[k]()
    print('tris', STATS)
