# Sets B for video #4 "The Golden Ticket": THE RICH SIDE and THE HOSPITAL (Roblox-Studio chunky style, same kit as lake/closest/hollow).
# Exports into assets/ (gt_*.glb) and the readable textures into textures/gt_*.png. Full doc: docs/gt_assets_b.md.
#   gt_rich_street    80 x 52 street block: pale road, white kerbs, paver sidewalks, striped lawns, joggers' path, hedges, gold lamps,
#                     topiary. Empties: HouseLot_0..2, FountainSpot_0..1, PlaygroundSpot, Jog_00..Jog_NN (path points), LampTop_k.
#   gt_rich_house_a   white mansion, gold hip roof, portico. Pivot 'Door'. Windows use material 'Window' (night glow).
#   gt_rich_house_b   wider mansion with two gold-roofed wings. Pivot 'Door'.
#   gt_fountain       three-tier white stone fountain, gold finial. 'FountainWater' discs, 'Spray' sheets, empties Jet_0, Pool.
#   gt_playground     an EMPTY playground: swing set (pivots Swing_0/1 at the top bar), slide, smooth untouched sandbox.
#   gt_hospital       the giant white hospital (48 x 22 x 28 main block) on its own ground: front plaza, drop-off drive,
#                     back service yard with LOADING DOCK (pivots DockDoor_0/1, roll-up) and BACK DOOR (pivot BackDoor).
#   gt_hosp_hall      interior hallway 28 x 4.4 x 3.6 (runs along X). Hideable 'WallFront', 'Ceiling'. Alarm lamps AlarmLamp_k,
#                     extinguisher bracket (empty ExtinguisherSpot), double end doors EndDoorL/R, empty MiaRoomOrigin.
#   gt_hosp_room      Mia's room 9 x 8 x 3.6: BedMia + BedGirl side by side, heart monitors, IV stands (no needles), the door
#                     'RoomDoor' with a small window: 'DoorPane' (intact) + 'PaneShards' (Shard_00..) to swap on the smash,
#                     the sign holder on the girl's foot rail ('BedSign', texture textures/gt_bed_sign.png).
#   gt_extinguisher   red fire extinguisher, hand-held (empty 'Grip').
#   gt_hosp_lobby     the white lobby 16 x 12 x 4.6: glass front with LobbyDoor_0/1, desk + gold heart, waiting chairs (ChairSeat_k).
# Conventions (kit.py): Blender Z-up, 1 unit = 1 scene unit, FRONT faces -Y (= +Z in three.js), origin = ground centre.
# Axis map Blender -> three.js:  X -> X,  Z -> Y (up),  -Y -> Z.   Daniel (av2_daniel) is 2.28 tall, an adult ~2.5, Mia ~1.85.
# Materials are kept low-saturation (whites, creams, pale greys) so Daniel's blue hoodie is the most saturated thing in frame.
# No material name contains 'glass'/'neon' unless it is meant to glow at night (scene.js GLOWS rule).
# Run: python3 src/models/gt_sets_b.py [street house fountain playground hospital lobby hall room ext]   (no args = all)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit_street import *
import kit as _kit
from closest_props import piv, own, grp, lin, pil_tex

PI = math.pi
R = np.random.default_rng(404)
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
TEXO = os.path.join(ROOT, 'textures')

# ====================================================================== fast mesh builder (many sharp parts, one object)
class MB:
    """Collects boxes / prisms / polygons into ONE mesh with several materials (flat, sharp Roblox parts)."""
    def __init__(self, name, uvs=1.0):
        self.name = name; self.bm = bmesh.new(); self.uv = self.bm.loops.layers.uv.new('UVMap'); self.mats = []; self.s = uvs
    def mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def _uv(self, f, s=None):
        s = s or self.s; n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = l.vert.co; u, v = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[ax]; l[self.uv].uv = (u * s, v * s)
    def box(self, size, loc, m, s=None, rz=0.0):
        sx, sy, sz = size[0] / 2, size[1] / 2, size[2] / 2; cx, cy, cz = loc; ca, sa = math.cos(rz), math.sin(rz)
        P = [(-sx, -sy, -sz), (sx, -sy, -sz), (sx, sy, -sz), (-sx, sy, -sz), (-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz)]
        V = [self.bm.verts.new((cx + x * ca - y * sa, cy + x * sa + y * ca, cz + z)) for x, y, z in P]
        k = self.mi(m)
        for q in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            f = self.bm.faces.new([V[i] for i in q]); f.material_index = k; f.normal_update(); self._uv(f, s)
    def prism_z(self, pts, z0, z1, m, s=None):
        """Polygon in XY (CCW) extruded from z0 to z1."""
        k = self.mi(m); B = [self.bm.verts.new((x, y, z0)) for x, y in pts]; T = [self.bm.verts.new((x, y, z1)) for x, y in pts]
        fs = [self.bm.faces.new(list(reversed(B))), self.bm.faces.new(T)]
        n = len(pts)
        for i in range(n):
            j = (i + 1) % n; fs.append(self.bm.faces.new((B[i], B[j], T[j], T[i])))
        for f in fs: f.material_index = k; f.normal_update(); self._uv(f, s)
    def prism_y(self, pts, y0, y1, m, s=None):
        """Polygon in XZ (front view, CCW seen from -Y) extruded from y0 to y1."""
        k = self.mi(m); F = [self.bm.verts.new((x, y0, z)) for x, z in pts]; Bk = [self.bm.verts.new((x, y1, z)) for x, z in pts]
        fs = [self.bm.faces.new(F), self.bm.faces.new(list(reversed(Bk)))]
        n = len(pts)
        for i in range(n):
            j = (i + 1) % n; fs.append(self.bm.faces.new((F[j], F[i], Bk[i], Bk[j])))
        for f in fs: f.material_index = k; f.normal_update(); self._uv(f, s)
    def poly(self, verts, m, s=None):
        k = self.mi(m); f = self.bm.faces.new([self.bm.verts.new(v) for v in verts]); f.material_index = k; f.normal_update(); self._uv(f, s); return f
    def cylz(self, r, z0, z1, loc, m, n=16, s=None):
        self.prism_z([(loc[0] + r * math.cos(2 * PI * i / n), loc[1] + r * math.sin(2 * PI * i / n)) for i in range(n)], z0, z1, m, s)
    def build(self, smooth=False):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        me = bpy.data.meshes.new(self.name); self.bm.to_mesh(me); self.bm.free()
        o = bpy.data.objects.new(self.name, me); bpy.context.collection.objects.link(o)
        for m in self.mats: o.data.materials.append(m)
        if smooth:
            for p in o.data.polygons: p.use_smooth = True
        return o

def strip_path(mb, pts, w, z, m, z0=None):
    """Flat ribbon (top face + side skirts) of width w along a 2D polyline at height z."""
    k = mb.mi(m); L, Rr = [], []
    for i, p in enumerate(pts):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, len(pts) - 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy)
        nx, ny = -dy / d, dx / d
        L.append((p[0] + nx * w / 2, p[1] + ny * w / 2)); Rr.append((p[0] - nx * w / 2, p[1] - ny * w / 2))
    zb = z - 0.08 if z0 is None else z0
    TL = [mb.bm.verts.new((x, y, z)) for x, y in L]; TR = [mb.bm.verts.new((x, y, z)) for x, y in Rr]
    BL = [mb.bm.verts.new((x, y, zb)) for x, y in L]; BR = [mb.bm.verts.new((x, y, zb)) for x, y in Rr]
    for i in range(len(pts) - 1):
        for q in ((TR[i], TR[i + 1], TL[i + 1], TL[i]), (BL[i], BL[i + 1], TL[i + 1], TL[i]), (TR[i], TR[i + 1], BR[i + 1], BR[i])):
            f = mb.bm.faces.new(q); f.material_index = k; f.normal_update(); mb._uv(f)

def hip_roof(mb, w, d, z0, h, m, over=0.5, thick=0.25, m_edge=None):
    """Hip roof over a w x d footprint centred at the origin (ridge along the longer axis)."""
    W, D = w / 2 + over, d / 2 + over
    if W >= D: rl = W - D; ridge = [(-rl, 0, z0 + h), (rl, 0, z0 + h)]
    else: rl = D - W; ridge = [(0, -rl, z0 + h), (0, rl, z0 + h)]
    c = [(-W, -D, z0), (W, -D, z0), (W, D, z0), (-W, D, z0)]
    k = mb.mi(m); bm = mb.bm
    C = [bm.verts.new(p) for p in c]; Rg = [bm.verts.new(p) for p in ridge]
    if W >= D: faces = [(C[0], C[1], Rg[1], Rg[0]), (C[1], C[2], Rg[1]), (C[2], C[3], Rg[0], Rg[1]), (C[3], C[0], Rg[0])]
    else: faces = [(C[0], C[1], Rg[0]), (C[1], C[2], Rg[1], Rg[0]), (C[2], C[3], Rg[1]), (C[3], C[0], Rg[0], Rg[1])]
    for q in faces: f = bm.faces.new(q); f.material_index = k; f.normal_update(); mb._uv(f)
    mb.box((2 * W + 0.1, 2 * D + 0.1, thick), (0, 0, z0 - thick / 2), m_edge or m)       # eave slab

def lathe_obj(name, prof, m, segs=32, loc=(0, 0, 0)):
    return lth(name, prof, m, segs, loc)

def alpha(m, a):
    m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = a
    try: m.surface_render_method = 'BLENDED'
    except Exception: pass
    return m

def C(r, g, b): return lin((r, g, b))

def make_mats():
    M = type('M', (), {})()
    M.white = pmat('HospWhite', C(238, 238, 234), 0.6)
    M.trim = pmat('TrimGrey', C(196, 200, 202), 0.55)
    M.dgrey = pmat('DarkTrim', C(70, 74, 78), 0.5)
    M.mint = pmat('MintPale', C(186, 214, 202), 0.6)
    M.gold = pmat('Gold', C(226, 182, 78), 0.35, 0.3)
    M.goldd = pmat('GoldRoof', C(214, 168, 66), 0.4, 0.25)
    M.win = pmat('Window', C(196, 214, 226), 0.2)                     # glows warm at night (scene setWindows)
    M.pane = pmat('HospPane', C(128, 150, 170), 0.15)                     # dark, never glows
    M.conc = pmat('Concrete', C(176, 173, 166), 0.85)
    M.conc2 = pmat('ConcreteDark', C(140, 138, 132), 0.9)
    M.stone = pmat('WhiteStone', C(232, 226, 212), 0.7)
    M.kerb = pmat('Kerb', C(232, 232, 226), 0.6)
    M.lawnA = pmat('LawnA', C(118, 170, 86), 0.85)
    M.lawnB = pmat('LawnB', C(102, 154, 74), 0.85)
    M.hedge = pmat('Hedge', C(66, 112, 58), 0.9)
    M.jog = pmat('JogPath', C(196, 124, 100), 0.85)
    M.jogl = pmat('JogLine', C(240, 236, 226), 0.7)
    M.iron = pmat('Iron', C(40, 40, 44), 0.45, 0.3)
    M.rubber = pmat('Rubber', C(28, 28, 30), 0.9)
    M.yellow = pmat('DockYellow', C(222, 186, 70), 0.6)
    M.wood = pmat('PaleWood', C(196, 160, 118), 0.7)
    M.glow = pmat('Glow', C(250, 246, 236), 0.3)                       # ceiling panels (glow at night looks)
    M.lamp = lampglass()
    M.water = alpha(pmat('FountainWater', C(170, 206, 210), 0.05), 0.8)
    M.spray = alpha(pmat('Spray', C(236, 246, 248), 0.1), 0.55)
    M.sand = pmat('Sand', C(224, 204, 160), 0.95)
    return M

def paver_tex():
    S = 256; im = Image.new('RGB', (S, S), (206, 196, 176)); d = ImageDraw.Draw(im)
    for j in range(4):
        for i in range(4):
            off = 32 if j % 2 else 0; c = int(R.integers(-10, 10))
            for dx in (0, -S):
                x0 = i * 64 + off + dx; d.rectangle([x0 + 2, j * 64 + 2, x0 + 61, j * 64 + 61], fill=(228 + c, 220 + c, 202 + c))
    return pil_tex(im, 'gt_pavers.jpg')

def asphalt_tex():
    a = fbm(256, 77, (16, 32, 64, 128)); r = np.random.default_rng(78); sp = (r.random((256, 256)) > 0.97) * 0.08
    t = 0.86 + 0.16 * a + sp
    return save(np.clip(np.array([0.58, 0.58, 0.60])[None, None] * t[..., None], 0, 1), 'gt_asphalt.jpg')

def tile_tex(base=(232, 230, 222), line=(196, 196, 190), n=4, name='gt_tiles.jpg'):
    S = 256; im = Image.new('RGB', (S, S), base); d = ImageDraw.Draw(im); st = S // n
    for i in range(n + 1): d.line([(i * st, 0), (i * st, S)], fill=line, width=3); d.line([(0, i * st), (S, i * st)], fill=line, width=3)
    for k in range(18):
        x, y = R.integers(0, S, 2); d.point((int(x), int(y)), fill=(210, 208, 200))
    return pil_tex(im, name)

# ====================================================================== 1  rich street block
STREET_LOTS = [(-26, 26), (0, 26), (26, 26)]
FOUNTAINS = [(-13, 16.5), (13, 16.5)]
PLAYGROUND = (35, 16.0)
def jog_pts():
    return [(x, 10.0 + 1.4 * math.sin(x / 7.0)) for x in np.linspace(-40, 40, 81)]

def gold_lamp(mb, x, y, M):
    mb.box((0.5, 0.5, 0.3), (x, y, 0.15), M.stone)
    mb.cylz(0.09, 0.3, 4.2, (x, y), M.gold, 10)
    mb.box((0.9, 0.12, 0.12), (x, y, 4.15), M.gold)
    for sx in (-1, 1):
        mb.cylz(0.2, 3.65, 3.72, (x + sx * 0.42, y), M.gold, 8)
        mb.cylz(0.16, 3.72, 4.05, (x + sx * 0.42, y), M.lamp, 8)
        mb.cylz(0.22, 4.05, 4.12, (x + sx * 0.42, y), M.gold, 8)

def build_street():
    reset(); M = make_mats()
    ASPH = imat('RichAsphalt', asphalt_tex(), 0.9); PAV = imat('Pavers', paver_tex(), 0.8)
    X0, X1 = -40, 40; L = X1 - X0
    g = MB('Ground', 0.25)
    g.box((L, 8, 0.1), (0, 0, 0.0), ASPH)                                         # road top at z=0.05
    for k in range(-9, 10): g.box((2.2, 0.18, 0.012), (k * 4.2, 0, 0.056), M.kerb)    # centre dashes
    for sy in (-1, 1):
        g.box((L, 0.35, 0.25), (0, sy * 4.175, 0.075), M.kerb)                     # white kerbs (top 0.2)
        g.box((L, 2.9, 0.2), (0, sy * 5.8, 0.1), PAV, s=0.5)                        # sidewalks top z=0.2
    # lawns: mowing stripes 2.5 wide along X (alternating), front strip y -12..-7.25, back field y 7.25..40
    for i in range(int(L / 2.5)):
        x = X0 + 1.25 + i * 2.5; m = M.lawnA if i % 2 == 0 else M.lawnB
        g.box((2.5, 4.75, 0.16), (x, -9.625, 0.08), m)
        g.box((2.5, 32.75, 0.16), (x, 23.625, 0.08), m)
    # driveways / walks from the sidewalk to each house lot and to the fountains
    for (hx, hy) in STREET_LOTS: g.box((3.0, hy - 7.25 - 4.6, 0.02), (hx, 7.25 + (hy - 7.25 - 4.6) / 2, 0.17), PAV, s=0.5)
    for (fx, fy) in FOUNTAINS:
        n = 28; g.prism_z([(fx + 4.1 * math.cos(2 * PI * i / n), fy + 4.1 * math.sin(2 * PI * i / n)) for i in range(n)], 0.16, 0.18, PAV, s=0.5)
    # joggers' path (soft terracotta track with a white centre line)
    P = jog_pts(); strip_path(g, P, 2.2, 0.20, M.jog, 0.1); strip_path(g, P, 0.08, 0.205, M.jogl, 0.19)
    # hedges: low box hedge along the back sidewalk with gaps for the walks, a tall hedge across the back
    gaps = [hx for hx, _ in STREET_LOTS]
    xs = np.arange(X0, X1 + 0.01, 0.5)
    seg = []
    for x in xs:
        if any(abs(x - gx) < 2.2 for gx in gaps):
            if len(seg) > 1: g.box((seg[-1] - seg[0], 0.7, 0.75), ((seg[0] + seg[-1]) / 2, 7.65, 0.53), M.hedge)
            seg = []
        else: seg.append(x)
    if len(seg) > 1: g.box((seg[-1] - seg[0], 0.7, 0.75), ((seg[0] + seg[-1]) / 2, 7.65, 0.53), M.hedge)
    g.box((L, 1.2, 2.6), (0, 39.4, 1.4), M.hedge)
    g.box((L, 0.7, 0.6), (0, -11.6, 0.45), M.hedge)                             # front strip hedge (low, camera side)
    # topiary: cones and balls flanking the walks
    for (hx, hy) in STREET_LOTS:
        for sx in (-1, 1):
            x, y = hx + sx * 2.4, hy - 6.5
            g.box((0.9, 0.9, 0.5), (x, y, 0.4), M.stone)
            g.prism_z([(x + 0.55 * math.cos(2 * PI * i / 8), y + 0.55 * math.sin(2 * PI * i / 8)) for i in range(8)], 0.65, 0.66, M.hedge)
            cone = [(x + 0.5 * math.cos(2 * PI * i / 8), y + 0.5 * math.sin(2 * PI * i / 8)) for i in range(8)]
            # cone (pyramid) as triangles
            k = g.mi(M.hedge); top = g.bm.verts.new((x, y, 2.6)); ring = [g.bm.verts.new((px, py, 0.65)) for px, py in cone]
            for i in range(8): f = g.bm.faces.new((ring[i], ring[(i + 1) % 8], top)); f.material_index = k; f.normal_update()
    g.build()
    # gold lamps along both sidewalks
    lm = MB('GoldLamps')
    LT = []
    for x in range(-36, 37, 12):
        for sy in (-1, 1): gold_lamp(lm, x, sy * 6.9, M); LT.append((x, sy * 6.9))
    lm.build()
    # benches (white, gold legs) facing the path
    bn = MB('Benches')
    for x in (-20, 6, 20):
        y = 10.0 + 1.4 * math.sin(x / 7.0) + 1.9
        bn.box((2.0, 0.6, 0.1), (x, y, 0.62), M.white); bn.box((2.0, 0.1, 0.55), (x, y + 0.3, 0.95), M.white)
        for sx in (-0.85, 0.85): bn.box((0.1, 0.6, 0.45), (x + sx, y, 0.37), M.gold)
    bn.build()
    SPR = [(-33, 14), (-22, 15), (-4, 14), (4, 14), (22, 15), (28, 13), (-20, -9.6), (8, -9.6)]
    sb = MB('SprinklerBases')
    for (x, y) in SPR: sb.cylz(0.12, 0.1, 0.3, (x, y), M.iron, 8)
    sb.build()
    for i, (x, y) in enumerate(SPR):
        p = piv(f'Sprinkler_{i}', None, (x, y, 0.3), size=0.3)                   # spin it about its Z (three Y)
        hm = MB(f'SprinklerHead_{i}'); hm.box((0.1, 0.1, 0.2), (0, 0, 0.1), M.iron); hm.box((0.5, 0.06, 0.06), (0.2, 0, 0.2), M.iron)
        own(hm.build(), p)
        arc = [(0.4 + 3.2 * u, 0.22 + 1.5 * u * (1 - u) * 2.2 - 0.2 * u) for u in np.linspace(0, 1, 9)]   # the jet arc (+X), lands ~3.6 out
        jet = [rod(f'sj{i}_{k}', (arc[k][0], 0, arc[k][1]), (arc[k + 1][0], 0, arc[k + 1][1]), 0.05 + 0.07 * k / 8, M.spray, 6) for k in range(8)]
        jet += [blob(f'sd{i}_{k}', 0.07, (arc[k][0] + 0.1, (k % 3 - 1) * 0.12, arc[k][1] - 0.12), M.spray, (1, 1, 1), 6, 4) for k in range(3, 9)]
        own(grp(f'SprinklerSpray_{i}', jet), p)
    for i, (x, y) in enumerate(STREET_LOTS): piv(f'HouseLot_{i}', None, (x, y, 0.16), size=1.0)
    for i, (x, y) in enumerate(FOUNTAINS): piv(f'FountainSpot_{i}', None, (x, y, 0.18), size=1.0)
    piv('PlaygroundSpot', None, (*PLAYGROUND, 0.16), size=1.0)
    for i, p in enumerate(P[::4]): piv(f'Jog_{i:02d}', None, (p[0], p[1], 0.2), size=0.3)
    for i, (x, y) in enumerate(LT): piv(f'LampTop_{i}', None, (x, y, 3.9), size=0.3)
    done('gt_rich_street')

# ====================================================================== 2  mansions
def mansion(mb, M, cx, w, d, h, roof_h, door=True, portico=True):
    """White block centred at (cx, 0) with windows on the front, gold hip roof."""
    mb.box((w, d, h), (cx, 0, h / 2 + 0.4), M.white, s=0.5)
    mb.box((w + 0.3, d + 0.3, 0.4), (cx, 0, 0.2), M.stone)                       # plinth
    mb.box((w + 0.2, d + 0.2, 0.35), (cx, 0, 0.4 + h / 2), M.trim)                # floor band
    mb.box((w + 0.5, d + 0.5, 0.45), (cx, 0, 0.4 + h - 0.1), M.trim)              # cornice
    yf = -d / 2
    ncol = max(2, int(w / 3.2))
    for fl, (z0, z1) in enumerate(((1.4, 3.7), (0.4 + h / 2 + 0.8, 0.4 + h - 0.8))):
        for i in range(ncol):
            x = cx - w / 2 + (i + 0.5) * w / ncol
            if door and fl == 0 and abs(x - 0) < 1.8: continue
            mb.box((1.5, 0.1, z1 - z0), (x, yf - 0.02, (z0 + z1) / 2), M.win)
            mb.box((1.8, 0.16, 0.18), (x, yf - 0.05, z1 + 0.09), M.stone); mb.box((1.8, 0.2, 0.14), (x, yf - 0.07, z0 - 0.07), M.stone)
            mb.box((0.08, 0.14, z1 - z0), (x, yf - 0.06, (z0 + z1) / 2), M.white); mb.box((1.5, 0.14, 0.08), (x, yf - 0.06, (z0 + z1) / 2 + 0.3), M.white)
            for sx in (-1, 1): mb.box((0.55, 0.08, z1 - z0 + 0.1), (x + sx * 1.05, yf - 0.06, (z0 + z1) / 2), M.trim)   # shutters
    # side windows
    for sx in (-1, 1):
        for i in range(max(1, int(d / 3.5))):
            y = -d / 2 + (i + 0.5) * d / max(1, int(d / 3.5))
            for z0, z1 in ((1.4, 3.7), (0.4 + h / 2 + 0.8, 0.4 + h - 0.8)):
                mb.box((0.1, 1.4, z1 - z0), (cx + sx * (w / 2 + 0.02), y, (z0 + z1) / 2), M.win)
    hip_roof_at(mb, cx, w, d, 0.4 + h + 0.12, roof_h, M.goldd, M.gold)

def hip_roof_at(mb, cx, w, d, z0, h, m, m_edge):
    n0 = len(mb.bm.verts)
    hip_roof(mb, w, d, z0, h, m, 0.6, 0.3, m_edge)
    mb.bm.verts.ensure_lookup_table()
    for v in list(mb.bm.verts)[n0:]: v.co.x += cx

def build_house(var='a'):
    reset(); M = make_mats()
    DOORM = pmat('GoldDoor', C(214, 172, 80), 0.4, 0.25)
    mb = MB('HouseBody', 0.5)
    if var == 'a':
        W, D, H = 14.0, 10.0, 8.0
        mansion(mb, M, 0, W, D, H, 3.6)
    else:
        W, D, H = 12.0, 11.0, 8.8
        mansion(mb, M, 0, W, D, H, 3.8)
        for sx in (-1, 1): mansion(mb, M, sx * 9.5, 7.0, 8.0, 5.6, 2.6, door=False)
    yf = -D / 2
    # portico: 4 white columns, gold pediment, steps
    pz = 0.4 + 4.4
    for x in (-2.6, -1.0, 1.0, 2.6):
        mb.cylz(0.28, 0.4, pz, (x, yf - 2.2), M.white, 14); mb.box((0.75, 0.75, 0.25), (x, yf - 2.2, 0.52), M.stone); mb.box((0.75, 0.75, 0.22), (x, yf - 2.2, pz), M.stone)
    mb.box((6.6, 2.9, 0.45), (0, yf - 1.35, pz + 0.33), M.trim)
    mb.prism_y([(-3.4, pz + 0.55), (3.4, pz + 0.55), (0, pz + 2.0)], yf - 2.85, yf + 0.1, M.gold)
    mb.prism_y([(-2.6, pz + 0.75), (2.6, pz + 0.75), (0, pz + 1.7)], yf - 2.9, yf - 2.84, M.white)
    for k in range(3): mb.box((6.4, 3.4 - k * 0.6, 0.2), (0, yf - 1.7 + k * 0.3, 0.1 + k * 0.2), M.stone)
    # door surround
    mb.box((2.6, 0.2, 3.6), (0, yf - 0.05, 2.2), M.stone); mb.box((2.0, 0.1, 3.0), (0, yf - 0.1, 2.0 + 0.0), M.dgrey)
    mb.build()
    dp = piv('Door', None, (-0.95, yf - 0.16, 0.5), size=0.4)
    dm = MB('DoorMesh'); dm.box((1.9, 0.12, 3.0), (0.95, 0, 1.5), DOORM)
    dm.box((1.5, 0.04, 1.0), (0.95, -0.07, 2.1), M.gold); dm.box((1.5, 0.04, 1.0), (0.95, -0.07, 0.8), M.gold)
    dm.cylz(0.08, -0.16, -0.06, (1.65, 0), M.gold, 8)
    own(dm.build(), dp); dp.children[0].location = (0, 0, 0)
    done(f'gt_rich_house_{var}')

# ====================================================================== 3  fountain
def build_fountain():
    reset(); M = make_mats()
    o = [lth('basin', [(0.0, 0.0), (3.2, 0.0), (3.2, 0.7), (3.0, 0.8), (2.8, 0.8), (2.8, 0.25), (0.0, 0.25)], M.stone, 40),
         lth('ped', [(0.0, 0.2), (0.75, 0.2), (0.55, 0.5), (0.38, 0.9), (0.38, 1.7), (0.6, 1.85), (0.0, 1.85)], M.stone, 24),
         lth('bowl1', [(0.0, 1.75), (0.5, 1.75), (1.55, 2.0), (1.65, 2.25), (1.45, 2.25), (1.45, 2.1), (0.0, 2.1)], M.stone, 32),
         lth('ped2', [(0.0, 2.1), (0.25, 2.1), (0.22, 2.9), (0.4, 3.0), (0.0, 3.0)], M.stone, 20),
         lth('bowl2', [(0.0, 2.95), (0.3, 2.95), (0.85, 3.12), (0.9, 3.3), (0.75, 3.3), (0.75, 3.18), (0.0, 3.18)], M.stone, 28),
         lth('finial', [(0.0, 3.18), (0.12, 3.18), (0.08, 3.4), (0.2, 3.55), (0.16, 3.75), (0.04, 3.85), (0.0, 3.86)], M.gold, 16)]
    grp('FountainStone', o)
    w = [cyl('pool', 2.82, 0.04, (0, 0, 0.6), M.water, verts=40), cyl('w1', 1.47, 0.04, (0, 0, 2.17), M.water, verts=32), cyl('w2', 0.77, 0.04, (0, 0, 3.24), M.water, verts=24)]
    grp('FountainWater', w)
    # falling sheets off each bowl rim (open tubes, flaring out) + the top jet
    s = [lth('sheet1', [(1.66, 2.24), (1.78, 1.6), (1.95, 0.62)], M.spray, 32), lth('sheet2', [(0.91, 3.28), (1.0, 2.8), (1.12, 2.2)], M.spray, 24),
         lth('jet', [(0.03, 3.8), (0.07, 4.4), (0.16, 4.75), (0.3, 4.5), (0.42, 3.95), (0.5, 3.3)], M.spray, 16)]
    grp('Spray', s)
    piv('Jet_0', None, (0, 0, 4.7), size=0.3); piv('Pool', None, (0, 0, 0.62), size=0.5)
    done('gt_fountain')

# ====================================================================== 4  empty playground
def build_playground():
    reset(); M = make_mats()
    PAINT = pmat('PlayYellow', C(226, 198, 104), 0.5); PAINT2 = pmat('PlayCoral', C(214, 140, 120), 0.5)
    CH_ = pmat('Chain', C(150, 152, 156), 0.4, 0.4)
    mb = MB('PlayFrame', 0.5)
    mb.box((8.4, 6.2, 0.06), (0, 0, 0.03), M.sand, s=0.3)                         # smooth sand, no footprints
    for sx in (-1, 1): mb.box((8.6, 0.25, 0.3), (0, sx * 3.2, 0.15), M.wood); mb.box((0.25, 6.6, 0.3), (sx * 4.3, 0, 0.15), M.wood)
    # swing set (left half): A-frames at x=-3.6 and x=-0.4, top bar z=3.2
    TZ = 3.2; SX0, SX1, SY = -3.6, -0.4, -0.8
    bar = rod('topbar', (SX0, SY, TZ), (SX1, SY, TZ), 0.08, PAINT, 12)
    legs = [rod(f'leg{x}{s}', (x, SY + s * 0.9, 0), (x, SY, TZ), 0.07, PAINT, 10) for x in (SX0, SX1) for s in (-1, 1)]
    # slide (right half): ladder, platform 1.6 high, chute down to +X
    PX, PY = 1.6, 0.6
    for sx in (-0.5, 0.5):
        for sy in (-0.5, 0.5): mb.box((0.12, 0.12, 2.4), (PX + sx, PY + sy, 1.2), PAINT2)
    mb.box((1.2, 1.2, 0.12), (PX, PY, 1.6), M.wood)
    for sx in (-0.42, 0.42): mb.box((0.08, 0.08, 1.7), (PX + sx, PY + 1.0, 0.85), PAINT2)
    for k in range(5): mb.box((0.84, 0.1, 0.06), (PX, PY + 1.0, 0.3 + k * 0.3), PAINT2)
    ch = prism('chute', [(0, 0), (2.8, -1.5), (3.2, -1.55), (3.2, -1.45), (2.8, -1.35), (0, 0.12)], 0.9, PAINT, loc=(PX + 0.6, PY, 1.62))
    ch.rotation_euler.z = 0; apply_xf(ch)
    sides = [box(f'cs{s}', (3.3, 0.06, 0.22), (PX + 0.6 + 1.6, PY + s * 0.45, 1.62 - 0.78 + 0.12), PAINT, bevel=0.0) for s in (-1, 1)]
    for o_ in sides: o_.rotation_euler.y = math.atan2(1.5, 2.8) * 0.93; apply_xf(o_)
    pf = mb.build(); grp('Playground', [pf, bar, ch] + legs + sides)
    # bucket left alone in the sand
    grp('Bucket', [lth('bk', [(0.0, 0.0), (0.16, 0.0), (0.2, 0.28), (0.18, 0.28), (0.15, 0.03), (0.0, 0.03)], PAINT2, 16, loc=(2.6, -2.0, 0.06))])
    for i, x in enumerate((-2.8, -1.2)):
        p = piv(f'Swing_{i}', None, (x, SY, TZ - 0.08), size=0.3)
        parts = [rod(f'c{i}{s}', (s * 0.32, 0, 0), (s * 0.32, 0, -2.45), 0.018, CH_, 6) for s in (-1, 1)]
        parts.append(box(f'seat{i}', (0.8, 0.32, 0.06), (0, 0, -2.48), M.rubber, bevel=0.0))
        own(grp(f'SwingMesh_{i}', parts), p)
    done('gt_playground')

def apply_xf(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); return o

# ====================================================================== 5  the hospital exterior
HW_, HD_, HH_ = 48.0, 22.0, 28.0
def tex_hsign(W=1536, H=256):
    im = Image.new('RGB', (W, H), (46, 48, 52)); d = ImageDraw.Draw(im)
    G = (232, 192, 96); y0 = H / 2 + 10; pts = []                                    # NO TEXT: a gold heart + a heartbeat line
    for x in range(40, W - 40, 4):
        ph = (x - 40) % 360
        pts.append((x, y0 - (95 if 160 <= ph < 172 else (-55 if 172 <= ph < 184 else (18 if 120 <= ph < 140 else 0)))))
    d.line(pts, fill=G, width=12); pil_heart(d, W / 2, H / 2 - 4, 92, G)
    return pil_tex(im, 'gt_hosp_sign.jpg')

def pil_heart(d, cx, cy, r, fill):
    """Proper heart shape (PIL, y down) centred at (cx, cy), half-width r."""
    d.polygon([(cx + x * r, cy - z * r) for x, z in heart_pts(0, 0, 1.0, 60)], fill=fill)

def heart_pts(cx, cz, s, n=40):
    return [(cx + s * 16 * math.sin(t) ** 3 / 16, cz + s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16)
            for t in np.linspace(0, 2 * PI, n, endpoint=False)]

def build_hospital():
    reset(); M = make_mats()
    ASPH = imat('RichAsphalt', asphalt_tex(), 0.9); PAV = imat('Pavers', paver_tex(), 0.8)
    SIGN = imat('HospSign', tex_hsign(), 0.6)
    DOCKD = pmat('DockDoorMetal', C(206, 208, 206), 0.5, 0.2)
    W, D, H = HW_, HD_, HH_; yf, yb = -D / 2, D / 2; PZ = 1.0
    b = MB('HospitalBody', 0.25)
    b.box((W, D, H), (0, 0, H / 2), M.white)
    b.box((W + 0.6, D + 0.6, 0.6), (0, 0, H + 0.3), M.trim)                        # roof parapet cap
    b.box((14, 8, 3.2), (6, 2, H + 1.6), M.trim); b.box((6, 6, 2.0), (-12, -1, H + 1.0), M.trim)   # rooftop plant
    FL = 4.0; floors = range(1, 7)
    for f in range(1, 8): b.box((W + 0.3, D + 0.3, 0.3), (0, 0, f * FL - 0.15 + 0.0), M.trim)   # floor bands
    lit = lambda: M.win if R.random() < 0.45 else M.pane
    # front + back windows (15 columns), sides (7 columns)
    for side, y in (('f', yf), ('b', yb)):
        sy = -1 if side == 'f' else 1
        for i in range(15):
            x = -W / 2 + (i + 0.5) * W / 15
            for fl in floors:
                if side == 'f' and abs(x) < 6 and fl < 2: continue
                z = fl * FL + 0.4 + 1.5; b.box((2.0, 0.12, 2.4), (x, y + sy * 0.04, z), lit())
                b.box((2.3, 0.08, 2.7), (x, y + sy * 0.0, z), M.dgrey)
    for sx in (-1, 1):
        for j in range(7):
            y = -D / 2 + (j + 0.5) * D / 7
            for fl in floors:
                z = fl * FL + 0.4 + 1.5; b.box((0.12, 2.0, 2.4), (sx * (W / 2 + 0.04), y, z), lit()); b.box((0.08, 2.3, 2.7), (sx * W / 2, y, z), M.dgrey)
    # ground floor front: lobby glass wall + vertical fins
    b.box((12, 0.1, 3.3), (0, yf - 0.03, 2.65), M.win)
    for k in range(7): b.box((0.18, 0.3, 3.4), (-6 + k * 2, yf - 0.1, 2.7), M.trim)
    # ground floor windows elsewhere (front + back)
    for x in (-18, -12, 12, 18):
        b.box((3.4, 0.12, 2.0), (x, yf - 0.04, 2.2), M.pane); b.box((3.4, 0.12, 2.0), (x, yb + 0.04, 2.2), M.pane)
    # entrance canopy, gold heart + sign over the entrance
    b.box((16, 6, 0.5), (0, yf - 3.0, 4.6), M.white); b.box((16.3, 6.3, 0.15), (0, yf - 3.0, 4.3), M.trim)
    for x in (-7.5, 7.5): b.cylz(0.3, 0.0, 4.4, (x, yf - 5.6), M.white, 14)
    b.prism_y(heart_pts(0, 13.4, 3.2), yf - 0.45, yf - 0.05, M.gold)
    b.box((15.6, 0.3, 2.6), (0, yf - 0.15, 8.6), M.dgrey)
    b.build()
    decal('HospitalSign', rect(15.2, 2.4), SIGN, (0, yf - 0.31, 8.6))
    # sliding lobby doors (two leaves, named so they can slide)
    for i, sx in enumerate((-1, 1)):
        p = piv(f'LobbyDoor_{i}', None, (sx * 1.0, yf - 0.25, PZ), size=0.3)
        dm = MB(f'LobbyDoorMesh_{i}'); dm.box((2.0, 0.1, 2.9), (0, 0, 1.45), M.win); dm.box((2.0, 0.14, 0.12), (0, 0, 2.86), M.trim)
        dm.box((0.1, 0.14, 2.9), (-sx * 0.95, 0, 1.45), M.trim); own(dm.build(), p)
    # ---- ground: front plaza (pavers), steps, drop-off drive, lawns; back service yard (asphalt) ----
    g = MB('HospGround', 0.3)
    g.box((W + 24, 9.0, PZ), (0, yf - 4.5, PZ / 2), PAV, s=0.5)                   # raised plaza (top z = PZ = 1.0)
    for k in range(4): g.box((22, 0.55, PZ - k * 0.25), (0, yf - 9.275 - k * 0.55, (PZ - k * 0.25) / 2), M.stone)   # 4 white steps
    for sx in (-1, 1): g.box((0.6, 2.2, PZ + 0.5), (sx * 11.3, yf - 10.1, (PZ + 0.5) / 2), M.stone)                 # step cheeks
    g.box((W + 24, 8.0, 0.1), (0, yf - 15.2, 0.0), ASPH)                          # drop-off drive (top z 0.05)
    g.box((W + 24, 0.3, 0.2), (0, yf - 19.3, 0.1), M.kerb)
    for i in range(int((W + 24) / 3)):
        m = M.lawnA if i % 2 == 0 else M.lawnB; x = -(W + 24) / 2 + 1.5 + i * 3
        g.box((3, 12, 0.16), (x, yf - 25.45, 0.08), m)                             # front lawn
    for sx in (-1, 1):
        g.box((12, D, 0.16), (sx * (W / 2 + 6), 0, 0.08), M.lawnA)                  # side lawns
        for k in range(5): g.box((1.2, 1.2, 1.2), (sx * (W / 2 + 2.5), -D / 2 + 2 + k * 4.5, 0.6), M.hedge)
    g.box((W + 24, 24, 0.1), (0, yb + 12, 0.0), ASPH)                               # back service yard
    for k in range(6): g.box((0.15, 6, 0.012), (-22 + k * 4, yb + 18, 0.056), M.kerb)     # parking lines
    g.box((W + 24, 0.4, 2.2), (0, yb + 24.2, 1.1), M.white)                         # yard wall (low)
    # loading dock: platform x 6..20, y yb..yb+4, top 1.3; bumpers; yellow edge; steps + rail on the left
    DX0, DX1, DH = 6.0, 20.0, 1.3
    g.box((DX1 - DX0, 4.0, DH), ((DX0 + DX1) / 2, yb + 2.0, DH / 2), M.conc)
    g.box((DX1 - DX0, 0.25, 0.04), ((DX0 + DX1) / 2, yb + 3.85, DH + 0.02), M.yellow)
    for x in (8.0, 11.0, 15.0, 18.0): g.box((0.5, 0.3, 0.6), (x, yb + 4.15, DH - 0.45), M.rubber)
    for k in range(5): g.box((0.45, 1.4, DH * (5 - k) / 5), (DX0 - 0.225 - k * 0.45, yb + 3.2, DH * (5 - k) / 10), M.conc2)
    rail = [rod(f'rail{k}', (DX0 - 0.1 - k * 2.2, yb + 3.85, DH + 1.0 - k * 0.0 - (DH if k else 0)), (DX0 - 0.1 - k * 2.2, yb + 3.85, 0 if k else DH), 0.05, M.yellow, 8) for k in range(2)]
    rail.append(rod('railtop', (DX0 - 0.1, yb + 3.85, DH + 1.0), (DX0 - 2.3, yb + 3.85, 1.0), 0.05, M.yellow, 8))
    # dock door openings (dark) with frames
    for x in (10.0, 16.0):
        g.box((3.8, 0.1, 3.8), (x, yb + 0.03, DH + 1.9), M.dgrey)
        g.box((4.3, 0.3, 0.3), (x, yb + 0.1, DH + 3.95), M.yellow); g.box((0.25, 0.3, 4.0), (x - 2.0, yb + 0.1, DH + 2.0), M.yellow); g.box((0.25, 0.3, 4.0), (x + 2.0, yb + 0.1, DH + 2.0), M.yellow)
    # dock canopy
    g.box((15, 4.6, 0.35), ((DX0 + DX1) / 2, yb + 2.3, DH + 4.9), M.white)
    # back door (ground level) at x = -4: frame, step, little canopy, wall lamp
    BX = -4.0
    g.box((2.2, 0.25, 3.3), (BX, yb + 0.05, 1.65), M.dgrey); g.box((2.8, 1.4, 0.2), (BX, yb + 0.7, 0.1), M.conc)
    g.box((3.4, 1.6, 0.2), (BX, yb + 0.8, 3.6), M.white)
    g.box((0.4, 0.3, 0.3), (BX + 1.6, yb + 0.2, 3.1), M.dgrey); g.box((0.3, 0.12, 0.2), (BX + 1.6, yb + 0.38, 3.0), M.lamp)
    gy = g.build(); grp('HospYard', [gy] + rail)
    # back door leaf (hinge on its left when seen from the yard = +X side... leaf extends towards -X)
    p = piv('BackDoor', None, (BX + 0.85, yb + 0.2, 0.2), size=0.3)
    dm = MB('BackDoorMesh'); dm.box((1.7, 0.1, 2.8), (-0.85, 0, 1.4), DOCKD); dm.box((0.5, 0.12, 0.7), (-0.85, 0, 2.0), M.pane); dm.box((0.4, 0.2, 0.06), (-1.45, 0.1, 1.3), M.iron)
    own(dm.build(), p)
    # roll-up dock doors: pivot at the TOP of the opening; the mesh hangs down (scale Z to 0.05 to roll it up)
    for i, x in enumerate((10.0, 16.0)):
        p = piv(f'DockDoor_{i}', None, (x, yb + 0.12, DH + 3.8), size=0.4)
        dm = MB(f'DockDoorMesh_{i}')
        for k in range(12): dm.box((3.7, 0.1 if k % 2 else 0.14, 0.31), (0, 0, -0.16 - k * 0.316), DOCKD)
        dm.box((3.7, 0.16, 0.12), (0, 0, -3.74), M.rubber); own(dm.build(), p)
    # empties
    piv('CarStop', None, (0, yf - 13.8, 0.05), size=1.0); piv('FrontDoorSpot', None, (0, yf - 1.0, PZ), size=0.5)
    piv('StepsBottom', None, (0, yf - 11.6, 0.05), size=0.5); piv('StepsTop', None, (0, yf - 9.0, PZ), size=0.5)
    piv('BackDoorSpot', None, (BX, yb + 1.2, 0.2), size=0.5); piv('DockEdge', None, (13.0, yb + 3.9, DH), size=0.5)
    piv('TruckSpot', None, (13.0, yb + 9.0, 0.05), size=1.0); piv('YardExit', None, (-30.0, yb + 12.0, 0.05), size=1.0)
    for i, x in enumerate((-6.6, -7.7, -8.8)): piv(f'TrashCanSpot_{i}', None, (x, yb + 0.7, 0.05), size=0.4)
    done('gt_hospital')

# ====================================================================== 6  hallway (interior, runs along X)
HL, HWD, HHT = 28.0, 4.4, 3.6
X_MIA = 2.0
def door_set(mb, x, y, sy, M, LEAF, PANE, leaf=True, w=1.4, h=2.7):
    """Door frame on a wall plane at y (sy=+1: back wall, frame faces -Y into the hall)."""
    yy = y - sy * 0.02
    mb.box((w + 0.3, 0.1, 0.15), (x, yy, h + 0.075), M.trim)
    for s in (-1, 1): mb.box((0.15, 0.1, h), (x + s * (w / 2 + 0.075), yy, h / 2), M.trim)
    if leaf:
        mb.box((w, 0.06, h), (x, y - sy * 0.0, h / 2), LEAF)
        mb.box((0.36, 0.08, 0.6), (x + 0.3, y - sy * 0.01, 1.95), PANE)
        mb.box((0.06, 0.12, 0.06), (x - w / 2 + 0.18, y - sy * 0.06, 1.1), M.gold)
        mb.box((0.3, 0.04, 0.16), (x, y - sy * 0.04, 2.45), M.gold)                # number plate

def build_hall():
    reset(); M = make_mats()
    FLOOR = imat('HospTiles', tile_tex(), 0.5)
    LEAF = pmat('DoorPale', C(214, 200, 176), 0.6)
    PANE = pmat('HallPaneDark', C(70, 84, 98), 0.15)
    ALARM = pmat('AlarmRed', C(200, 40, 36), 0.35)
    x0, x1, y0, y1 = -HL / 2, HL / 2, -HWD / 2, HWD / 2
    f = MB('Floor', 0.5); f.box((HL, HWD, 0.1), (0, 0, -0.05), FLOOR, s=0.5)
    f.box((HL, 0.25, 0.005), (0, -0.4, 0.003), M.gold)                               # gold way-finding line
    f.build()
    c = MB('Ceiling'); c.box((HL, HWD + 0.4, 0.15), (0, 0, HHT + 0.075), M.white)
    for x in np.arange(x0 + 2, x1, 3.0): c.box((1.2, 1.2, 0.04), (x, 0, HHT - 0.02), M.glow)
    c.build()
    def wall(name, y, sy, doors, gap=None):
        w = MB(name, 0.5); t = 0.2; yc = y + sy * t / 2
        xs = sorted(doors + ([gap] if gap is not None else []))
        # wall split around door openings (1.4 wide, 2.7 high) so they can be real holes
        edges = [x0] + [v for x in xs for v in (x - 0.7, x + 0.7)] + [x1]
        for a, b_ in zip(edges[::2], edges[1::2]):
            if b_ - a > 0.01:
                w.box((b_ - a, t, 1.1), ((a + b_) / 2, yc, 0.55), M.mint); w.box((b_ - a, t, HHT - 1.1), ((a + b_) / 2, yc, 1.1 + (HHT - 1.1) / 2), M.white)
                w.box((b_ - a, 0.08, 0.08), ((a + b_) / 2, y - sy * 0.04, 1.1), M.trim)          # chair rail
                w.box((b_ - a, 0.12, 0.06), ((a + b_) / 2, y - sy * 0.12, 0.95), M.wood)         # hand rail
                w.box((b_ - a, 0.04, 0.15), ((a + b_) / 2, y - sy * 0.02, 0.075), M.dgrey)       # skirting
        for x in xs: w.box((1.4, t, HHT - 2.7), (x, yc, 2.7 + (HHT - 2.7) / 2), M.white)
        for x in doors: door_set(w, x, y, sy, M, LEAF, PANE)
        if gap is not None: door_set(w, gap, y, sy, M, LEAF, PANE, leaf=False)
        return w.build()
    wall('WallBack', y1, 1, [-10.0, -4.0, 8.0], gap=X_MIA)
    wall('WallFront', y0, -1, [-7.0, 5.0, 11.0])
    # end walls: -X plain with a window; +X double swing doors (the way out back) with round windows
    e = MB('WallEnds', 0.5)
    e.box((0.2, HWD + 0.4, HHT), (x0 - 0.1, 0, HHT / 2), M.white); e.box((0.1, 2.0, 1.4), (x0 + 0.02, 0, 1.9), PANE)
    for s in (-1, 1): e.box((0.2, (HWD - 2.4) / 2 + 0.2, HHT), (x1 + 0.1, s * (1.2 + (HWD - 2.4) / 4 + 0.1), HHT / 2), M.white)
    e.box((0.2, 2.4, HHT - 2.8), (x1 + 0.1, 0, 2.8 + (HHT - 2.8) / 2), M.white)
    e.box((0.12, 2.6, 0.16), (x1 - 0.02, 0, 2.86), M.trim)
    e.box((0.12, 0.7, 0.3), (x1 - 0.06, 0, 3.1), pmat('ExitSign', C(96, 170, 120), 0.4))
    e.build()
    for nm, s in (('EndDoorL', -1), ('EndDoorR', 1)):
        p = piv(nm, None, (x1 + 0.05, s * 1.2, 0), size=0.3)
        dm = MB(nm + 'Mesh'); dm.box((0.08, 1.18, 2.75), (0, -s * 0.6, 1.375), LEAF)
        dm.box((0.1, 0.4, 0.4), (0, -s * 0.6, 1.9), PANE); dm.box((0.12, 1.1, 0.25), (0, -s * 0.6, 0.2), M.trim)
        own(dm.build(), p)
    # alarm lamps above doors (material AlarmRed: flash its emissive in the scene)
    al = []
    for i, (x, y, sy) in enumerate(((X_MIA, y1, 1), (-4.0, y1, 1), (-7.0, y0, -1), (8.0, y1, 1), (5.0, y0, -1), (x1, 0, 0))):
        if sy == 0: o = blob(f'AlarmLamp_{i}', 0.14, (x - 0.12, 0, 3.35), ALARM, (0.7, 1, 1), 12, 6)
        else: o = blob(f'AlarmLamp_{i}', 0.14, (x, y - sy * 0.12, 3.15), ALARM, (1, 0.7, 1), 12, 6)
        al.append(o)
    # extinguisher bracket right of Mia's door; nurse cart with juice boxes; chairs
    xb = X_MIA + 1.5
    bk = MB('ExtBracket'); bk.box((0.36, 0.06, 0.5), (xb, y1 - 0.03, 1.15), M.dgrey); bk.box((0.3, 0.18, 0.05), (xb, y1 - 0.12, 0.9), M.dgrey)
    bk.box((0.5, 0.04, 0.5), (xb, y1 - 0.02, 2.0), pmat('FireSign', C(200, 60, 50), 0.5)); bk.build()
    piv('ExtinguisherSpot', None, (xb, y1 - 0.2, 0.92), size=0.2)
    ct = MB('JuiceCart')
    cx, cy = -11.5, y0 + 0.6
    for z in (0.35, 0.95): ct.box((1.2, 0.6, 0.05), (cx, cy, z), M.white)
    for sx in (-0.55, 0.55):
        for sy in (-0.25, 0.25): ct.box((0.05, 0.05, 1.0), (cx + sx, cy + sy, 0.5), M.trim)
    JB = pmat('JuiceBox', C(236, 176, 84), 0.6)
    for k in range(6): ct.box((0.12, 0.08, 0.18), (cx - 0.4 + k * 0.16, cy, 1.06), JB)
    ct.build()
    piv('JuiceCartTop', None, (cx, cy, 0.98), size=0.2)
    ch = MB('Chairs')
    for x in (-1.5, -0.5):
        ch.box((0.8, 0.7, 0.1), (x, y0 + 0.55, 0.6), M.mint); ch.box((0.8, 0.1, 0.7), (x, y0 + 0.2, 0.95), M.mint)
        for sx in (-0.35, 0.35): ch.box((0.06, 0.6, 0.55), (x + sx, y0 + 0.55, 0.28), M.trim)
    ch.build()
    piv('MiaRoomOrigin', None, (X_MIA + 3.0, y1 + 0.2 + 4.2, 0), size=0.5)
    piv('MiaDoorHall', None, (X_MIA, y1 - 0.6, 0), size=0.3)
    done('gt_hosp_hall')

# ====================================================================== 7  Mia's room
RW, RD, RH = 9.0, 8.0, 3.6
BED_DZ = 0.25                                                  # beds raised: deck bottom 0.78, mattress top 1.2
DOOR_X, DOOR_W, DOOR_H = -3.0, 1.4, 2.7
PANE_W, PANE_H, PANE_Z, PANE_X = 0.46, 0.62, 1.95, 0.72      # pane centre in door-leaf space (x from hinge)

def tex_bed_sign(W=768, H=576):
    im = Image.new('RGB', (W, H), (250, 248, 240)); d = ImageDraw.Draw(im)
    d.rectangle([10, 10, W - 11, H - 11], outline=(40, 40, 44), width=8)
    def ctext(t, y, size, fill, x0=0):
        f = ImageFont.truetype(FONTB, size); bb = d.textbbox((0, 0), t, font=f)
        while bb[2] - bb[0] > W - 80 - x0: size -= 4; f = ImageFont.truetype(FONTB, size); bb = d.textbbox((0, 0), t, font=f)
        d.text((x0 + (W - x0 - (bb[2] - bb[0])) / 2 - bb[0], y - bb[1]), t, font=f, fill=fill)
    ctext('NEW HEART:', 60, 112, (30, 30, 34))
    ctext('TOMORROW', 210, 120, (30, 30, 34))
    d.line([(60, 380), (W - 60, 380)], fill=(160, 160, 160), width=4)
    ctext('FROM: MIA', 412, 104, (176, 30, 30))
    p = os.path.join(TEXO, 'gt_bed_sign.png'); im.save(p); return p

def tex_monitor(W=512, H=320):
    im = Image.new('RGB', (W, H), (12, 18, 20)); d = ImageDraw.Draw(im)
    for x in range(0, W, 32): d.line([(x, 0), (x, H)], fill=(20, 34, 34))
    for y in range(0, H, 32): d.line([(0, y), (W, y)], fill=(20, 34, 34))
    pts = []; base = 190
    for x in range(10, 360, 2):
        ph = (x - 10) % 116
        yv = base - (110 if 40 <= ph < 44 else (-40 if 44 <= ph < 48 else (12 if 20 <= ph < 30 else (18 if 70 <= ph < 86 else 0))))
        pts.append((x, yv))
    d.line(pts, fill=(110, 230, 140), width=5)
    pil_heart(d, 430, 70, 26, (230, 90, 90))
    return pil_tex(im, 'gt_monitor.jpg')

def shard_cells(w, h, seed=5):
    """Radial fracture of a w x h pane (centred at 0) around an impact point; returns polygons (lists of (x, z))."""
    r = np.random.default_rng(seed); ix, iz = -0.06 * w, -0.1 * h
    n = 9; angs = np.sort(np.linspace(0, 2 * PI, n, endpoint=False) + r.uniform(-0.25, 0.25, n))
    rings = [0.0, 0.07, 0.19, 2.0]
    rad = [[rr * r.uniform(0.8, 1.25) if 0 < rr < 1 else rr for _ in range(n)] for rr in rings]
    def clip(poly):
        for (ax, az, bx, bz) in ((-w / 2, -h / 2, w / 2, -h / 2), (w / 2, -h / 2, w / 2, h / 2), (w / 2, h / 2, -w / 2, h / 2), (-w / 2, h / 2, -w / 2, -h / 2)):
            out = []
            ins = lambda p: (bx - ax) * (p[1] - az) - (bz - az) * (p[0] - ax) >= 0
            for i in range(len(poly)):
                p, q = poly[i], poly[(i + 1) % len(poly)]
                if ins(q):
                    if not ins(p): out.append(isect(p, q, ax, az, bx, bz))
                    out.append(q)
                elif ins(p): out.append(isect(p, q, ax, az, bx, bz))
            poly = out
            if not poly: return []
        return poly
    def isect(p, q, ax, az, bx, bz):
        dx, dz = q[0] - p[0], q[1] - p[1]; ex, ez = bx - ax, bz - az
        t = ((ax - p[0]) * ez - (az - p[1]) * ex) / (dx * ez - dz * ex); return (p[0] + t * dx, p[1] + t * dz)
    cells = []
    for j in range(len(rings) - 1):
        for i in range(n):
            a0, a1 = angs[i], angs[(i + 1) % n] + (2 * PI if i == n - 1 else 0)
            P = lambda rr, a: (ix + rr * math.cos(a), iz + rr * math.sin(a))
            if j == 0: poly = [(ix, iz), P(rad[1][i], a0), P(rad[1][(i + 1) % n], a1)]
            else: poly = [P(rad[j][i], a0), P(rad[j + 1][i], a0), P(rad[j + 1][(i + 1) % n], a1), P(rad[j][(i + 1) % n], a1)]
            if j == len(rings) - 2: poly = [P(rad[j][i], a0)] + [P(2.0, a) for a in np.linspace(a0, a1, 6)] + [P(rad[j][(i + 1) % n], a1)]
            poly = clip(poly[::-1] if signed_area(poly) < 0 else poly)
            if len(poly) >= 3 and abs(signed_area(poly)) > 1e-4: cells.append(poly)
    return cells

def signed_area(p): return 0.5 * sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))

def hosp_bed(name, cx, M, BLANK, BLANKT, PIL, x_sign=False, SIGNM=None):
    """Hospital bed, head against the back wall (+Y), foot towards -Y. Mattress top z=0.95."""
    BW, BL, yh = 1.9, 3.1, RD / 2 - 0.15; Z = BED_DZ
    yc = yh - BL / 2
    mb = MB(name + 'Frame')
    mb.box((BW, BL, 0.18), (cx, yc, 0.62 + Z), M.trim)                                 # deck (bottom 0.53 + Z: a belly crawl fits under)
    for sx in (-1, 1):
        for sy in (-1, 1): mb.box((0.1, 0.1, 0.55 + Z), (cx + sx * (BW / 2 - 0.15), yc + sy * (BL / 2 - 0.15), (0.55 + Z) / 2 + 0.03), M.trim); mb.cylz(0.08, 0.0, 0.08, (cx + sx * (BW / 2 - 0.15), yc + sy * (BL / 2 - 0.15)), M.rubber, 8)
    mb.box((BW + 0.1, 0.12, 1.15), (cx, yh, 1.0 + Z), M.white); mb.box((BW + 0.2, 0.18, 0.12), (cx, yh, 1.6 + Z), M.trim)   # headboard
    yfoot = yc - BL / 2
    mb.box((BW + 0.1, 0.12, 0.6), (cx, yfoot, 0.85 + Z), M.white); mb.box((BW + 0.2, 0.18, 0.1), (cx, yfoot, 1.18 + Z), M.trim)   # foot board
    for sx in (-1, 1):                                                                   # side rails (head half, lowered look)
        mb.box((0.06, 1.3, 0.06), (cx + sx * (BW / 2 + 0.05), yh - 0.85, 1.25 + Z), M.trim)
        mb.box((0.06, 1.3, 0.06), (cx + sx * (BW / 2 + 0.05), yh - 0.85, 1.0 + Z), M.trim)
        for yy in (yh - 0.3, yh - 1.4): mb.box((0.06, 0.06, 0.4), (cx + sx * (BW / 2 + 0.05), yy, 1.05 + Z), M.trim)
    mb.box((BW - 0.1, BL - 0.25, 0.25), (cx, yc + 0.05, 0.825 + Z), pmat('Mattress', C(232, 234, 236), 0.8))
    frame = mb.build()
    # pillow + blanket (separate so a lying character can sink in; blanket covers the foot 2/3)
    pl = blob(name + 'Pillow', 0.5, (cx, yh - 0.55, 1.08 + Z), PIL, (1.5, 0.75, 0.3), 12, 6)
    bl = MB(name + 'Blanket'); bl.box((BW + 0.08, 1.9, 0.42), (cx, yfoot + 0.1 + 0.95, 1.0 + Z), BLANK); bl.box((BW + 0.1, 0.25, 0.44), (cx, yfoot + 0.1 + 1.9, 1.0 + Z), BLANKT)
    for sx in (-1, 1): bl.box((0.05, 1.9, 0.45), (cx + sx * (BW / 2 + 0.06), yfoot + 1.05, 0.65 + Z), BLANK)
    blo = bl.build(); blo.name = name.replace('Bed', 'Blanket')
    o = grp(name, [frame, pl]); blo.parent = None
    piv(name.replace('Bed', 'LieSpot'), None, (cx, yh - 0.55, 0.95 + Z), size=0.3)    # head end of the mattress, mattress top
    if x_sign:
        # sign holder: a clear clip frame on the foot board + the card, TAPED (two tape strips)
        sh = MB('SignHolder'); sh.box((0.96, 0.05, 0.74), (cx, yfoot - 0.09, 0.98 + Z), M.dgrey)
        for sx in (-1, 1): sh.box((0.05, 0.1, 0.1), (cx + sx * 0.44, yfoot - 0.07, 1.37 + Z), M.dgrey)
        TAPE = alpha(pmat('Tape', C(236, 232, 210), 0.6), 0.85)
        for sx in (-1, 1):
            t = box(f'tape{sx}', (0.24, 0.01, 0.07), (cx + sx * 0.4, yfoot - 0.142, 1.28 + Z), TAPE, bevel=0.0); t.rotation_euler.y = sx * -0.6; apply_xf(t)
        sh.build(); grp('SignTape', [o_ for o_ in bpy.context.scene.objects if o_.name.startswith('tape')])
        decal('BedSign', rect(0.84, 0.63), SIGNM, (cx, yfoot - 0.12, 0.98 + Z))
        piv('BedSignCentre', None, (cx, yfoot - 0.12, 0.98 + Z), size=0.2)
    return o

def iv_stand(name, x, y, M, BAG, z_end, end_xy):
    parts = []
    parts.append(lth(name + 'base', [(0.0, 0.0), (0.35, 0.0), (0.35, 0.06), (0.08, 0.1), (0.0, 0.1)], M.trim, 5, loc=(x, y, 0)))
    parts.append(rod(name + 'pole', (x, y, 0.1), (x, y, 2.6), 0.03, M.trim, 8))
    parts.append(rod(name + 'hook', (x - 0.2, y, 2.6), (x + 0.2, y, 2.6), 0.02, M.trim, 6))
    parts.append(blob(name + 'bag', 0.17, (x + 0.15, y, 2.3), BAG, (0.9, 0.45, 1.5), 10, 6))
    parts.append(box(name + 'drip', (0.05, 0.05, 0.12), (x + 0.15, y, 1.95), BAG, bevel=0.0))
    # tube: drapes down and tucks UNDER the blanket edge (no needle anywhere)
    ex, ey = end_xy; pts = [(x + 0.15, y, 1.88), (x + 0.2, y, 1.4), ((x + ex) / 2, (y + ey) / 2, 1.1), (ex, ey, z_end)]
    for k in range(len(pts) - 1): parts.append(rod(f'{name}tube{k}', pts[k], pts[k + 1], 0.012, BAG, 6))
    return grp(name, parts)

def monitor(name, x, y, M, SCR):
    mb = MB(name)
    mb.box((0.12, 0.12, 2.2), (x, y + 0.2, 1.1), M.trim); mb.box((0.5, 0.5, 0.05), (x, y + 0.2, 0.03), M.trim)
    mb.box((0.9, 0.28, 0.65), (x, y, 2.0), M.dgrey)
    o = mb.build()
    d = decal(name + 'Screen', rect(0.78, 0.5), SCR, (x, y - 0.145, 2.0))
    return grp(name, [o, d])

def build_room():
    reset(); M = make_mats()
    FLOOR = imat('HospTiles', tile_tex(), 0.5)
    LEAF = pmat('DoorPale', C(214, 200, 176), 0.6)
    PANE = alpha(pmat('DoorPane', C(206, 226, 232), 0.05), 0.35)                          # intact pane (NOT 'glass': no night glow)
    SHARD = alpha(pmat('ShardPane', C(214, 232, 238), 0.05), 0.55)
    NIGHT = pmat('RoomWindowNight', C(26, 36, 64), 0.1)
    ALARM = pmat('AlarmRed', C(200, 40, 36), 0.35)
    BLM = pmat('BlanketMia', C(236, 206, 176), 0.9); BLMT = pmat('BlanketMiaTrim', C(220, 184, 150), 0.9)
    BLG = pmat('BlanketGirl', C(190, 192, 196), 0.9); BLGT = pmat('BlanketGirlTrim', C(164, 166, 172), 0.9)   # the grey blanket
    PIL = pmat('Pillow', C(248, 248, 246), 0.9)
    BAG = alpha(pmat('IVBag', C(226, 236, 236), 0.2), 0.75)
    SCR = imat('MonitorScreen', tex_monitor(), 0.3)
    SIGNM = imat('BedSign', tex_bed_sign(), 0.6)
    CURT = pmat('CurtainWhite', C(238, 240, 236), 0.9)
    x0, x1, y0, y1 = -RW / 2, RW / 2, -RD / 2, RD / 2
    f = MB('Floor'); f.box((RW, RD, 0.1), (0, 0, -0.05), FLOOR, s=0.5); f.build()
    c = MB('Ceiling'); c.box((RW + 0.4, RD + 0.4, 0.15), (0, 0, RH + 0.075), M.white)
    for x in (-2.2, 2.2):
        for y in (-1.5, 1.8): c.box((1.2, 1.2, 0.04), (x, y, RH - 0.02), M.glow)
    c.build()
    def walls(name, pieces):
        w = MB(name, 0.5)
        for (sx, sy, cx, cy, z0, z1) in pieces:
            w.box((sx, sy, 1.1 - z0 if z1 > 1.1 and z0 < 1.1 else z1 - z0), (cx, cy, (z0 + min(z1, 1.1)) / 2 if z0 < 1.1 else (z0 + z1) / 2), M.mint if z0 < 1.1 else M.white)
            if z1 > 1.1 and z0 < 1.1: w.box((sx, sy, z1 - 1.1), (cx, cy, (1.1 + z1) / 2), M.white)
        return w.build()
    t = 0.2
    walls('WallBack', [(RW + 2 * t, t, 0, y1 + t / 2, 0, RH)])
    walls('WallLeft', [(t, RD, x0 - t / 2, 0, 0, RH)])
    # right wall with a window (x = x1): pieces around a 3.2 x 1.8 opening, sill at 1.1
    WY0, WY1, WZ0, WZ1 = -1.9, 1.3, 1.1, 2.9
    walls('WallRight', [(t, WY0 - y0, x1 + t / 2, (y0 + WY0) / 2, 0, RH), (t, y1 - WY1, x1 + t / 2, (WY1 + y1) / 2, 0, RH),
                        (t, WY1 - WY0, x1 + t / 2, (WY0 + WY1) / 2, 0, WZ0), (t, WY1 - WY0, x1 + t / 2, (WY0 + WY1) / 2, WZ1, RH)])
    wn = MB('RoomWindow'); wn.box((0.06, WY1 - WY0, WZ1 - WZ0), (x1 + 0.15, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2), NIGHT)
    for z in (WZ0, WZ1): wn.box((0.3, WY1 - WY0 + 0.2, 0.12), (x1 + 0.0, (WY0 + WY1) / 2, z), M.trim)
    for y in (WY0, (WY0 + WY1) / 2, WY1): wn.box((0.3, 0.12, WZ1 - WZ0), (x1 + 0.0, y, (WZ0 + WZ1) / 2), M.trim)
    for s, y in ((-1, WY0 - 0.45), (1, WY1 + 0.45)): wn.box((0.15, 0.7, 2.9), (x1 - 0.15, y, 1.6), CURT)
    wn.box((0.08, 4.8, 0.08), (x1 - 0.15, (WY0 + WY1) / 2, 3.1), M.trim); wn.build()
    # front wall (y0) with the door opening; jamb liners run through both walls (room 0.2 + hall 0.2)
    dx0, dx1 = DOOR_X - DOOR_W / 2, DOOR_X + DOOR_W / 2
    walls('WallFront', [(dx0 - x0 + t, t, (x0 - t + dx0) / 2, y0 - t / 2, 0, RH), (x1 + t - dx1, t, (dx1 + x1 + t) / 2, y0 - t / 2, 0, RH),
                        (DOOR_W, t, DOOR_X, y0 - t / 2, DOOR_H, RH)])
    jl = MB('DoorJamb'); JD = 0.42
    for s in (-1, 1): jl.box((0.08, JD, DOOR_H), (DOOR_X + s * (DOOR_W / 2 - 0.04), y0 - JD / 2, DOOR_H / 2), M.trim)
    jl.box((DOOR_W, JD, 0.08), (DOOR_X, y0 - JD / 2, DOOR_H - 0.04), M.trim)
    for yy in (y0 + 0.02, y0 - JD - 0.02):                                              # casings on both faces
        jl.box((DOOR_W + 0.3, 0.06, 0.15), (DOOR_X, yy, DOOR_H + 0.075), M.trim)
        for s in (-1, 1): jl.box((0.15, 0.06, DOOR_H), (DOOR_X + s * (DOOR_W / 2 + 0.075), yy, DOOR_H / 2), M.trim)
    jl.build()
    # ---- THE DOOR: hinge pivot on the left jamb, leaf extends +X; swings into the room (rotate +Z in Blender = -Y in three... see doc)
    LW = DOOR_W - 0.08; LT = 0.08
    dp = piv('RoomDoor', None, (dx0 + 0.04, y0 - 0.1, 0), size=0.3)
    lf = MB('DoorLeaf')
    px0, px1, pz0, pz1 = PANE_X - PANE_W / 2, PANE_X + PANE_W / 2, PANE_Z - PANE_H / 2, PANE_Z + PANE_H / 2
    lf.box((px0, LT, DOOR_H - 0.02), (px0 / 2, 0, (DOOR_H - 0.02) / 2), LEAF)
    lf.box((LW - px1, LT, DOOR_H - 0.02), ((px1 + LW) / 2, 0, (DOOR_H - 0.02) / 2), LEAF)
    lf.box((PANE_W, LT, pz0), (PANE_X, 0, pz0 / 2), LEAF); lf.box((PANE_W, LT, DOOR_H - 0.02 - pz1), (PANE_X, 0, (pz1 + DOOR_H - 0.02) / 2), LEAF)
    for s in (-1, 1):                                                                    # metal frame round the small window, both faces
        lf.box((PANE_W + 0.12, 0.03, 0.06), (PANE_X, s * (LT / 2 + 0.015), pz1 + 0.03), M.dgrey); lf.box((PANE_W + 0.12, 0.03, 0.06), (PANE_X, s * (LT / 2 + 0.015), pz0 - 0.03), M.dgrey)
        lf.box((0.06, 0.03, PANE_H), (px0 - 0.03, s * (LT / 2 + 0.015), PANE_Z), M.dgrey); lf.box((0.06, 0.03, PANE_H), (px1 + 0.03, s * (LT / 2 + 0.015), PANE_Z), M.dgrey)
        lf.box((0.08, 0.12, 0.06), (LW - 0.15, s * 0.08, 1.15), M.gold); lf.box((0.06, 0.03, 0.25), (LW - 0.15, s * 0.05, 1.15), M.gold)
        lf.box((LW - 0.1, 0.02, 0.2), (LW / 2, s * (LT / 2 + 0.01), 0.15), M.trim)      # kick plate
    own(lf.build(), dp)
    pn = MB('DoorPane'); pn.box((PANE_W + 0.02, 0.02, PANE_H + 0.02), (PANE_X, 0, PANE_Z), PANE); own(pn.build(), dp)
    sg = piv('PaneShards', dp, (PANE_X, 0, PANE_Z), size=0.15)
    for i, poly in enumerate(shard_cells(PANE_W, PANE_H)):
        cx_ = sum(p[0] for p in poly) / len(poly); cz_ = sum(p[1] for p in poly) / len(poly)
        sm = MB(f'Shard_{i:02d}'); sm.prism_y([(p[0] - cx_, p[1] - cz_) for p in poly], -0.012, 0.012, SHARD)
        o = sm.build(); o.parent = sg; o.location = (cx_, 0, cz_)
    # alarm lamp over the door (inside)
    blob('AlarmLamp_0', 0.14, (DOOR_X, y0 + 0.12, 3.1), ALARM, (1, 0.7, 1), 12, 6)
    # ---- beds side by side: Mia nearer the door (x -1.5), the pale girl x +2.1; sign holder on the girl's foot rail
    hosp_bed('BedMia', -1.5, M, BLM, BLMT, PIL)
    hosp_bed('BedGirl', 2.1, M, BLG, BLGT, PIL, x_sign=True, SIGNM=SIGNM)
    yh = RD / 2 - 0.15
    monitor('MonitorMia', -3.35, yh - 0.6, M, SCR); monitor('MonitorGirl', 4.0, yh - 0.6, M, SCR)
    iv_stand('IVMia', -0.15, yh - 1.0, M, BAG, 1.32 + BED_DZ, (-0.6, yh - 1.4))
    iv_stand('IVGirl', 3.75, yh - 1.6, M, BAG, 1.32 + BED_DZ, (3.05, yh - 1.7))
    # privacy curtain rail between the beds, curtain bunched at the head end
    cr = MB('CurtainRail'); cr.box((0.06, 4.4, 0.06), (0.3, 0.6, RH - 0.15), M.trim); cr.build()
    # the privacy curtain hangs from the rail between the beds (head end to mid-bed); pivot at the rail for a sway
    cp = piv('PrivacyCurtain', None, (0.3, yh - 0.1, RH - 0.15), size=0.3)
    cm = MB('PrivacyCurtainMesh')
    for k in range(7): cm.box((0.12, 0.27, 3.05), ((0.07 if k % 2 else -0.07), -0.13 - k * 0.25, -1.62), CURT)
    own(cm.build(), cp)
    # air vent on the floor in front of the girl's foot rail (the sign flutters in its draught)
    vn = MB('AirVent'); vx, vy = 2.1, RD / 2 - 0.15 - 3.1 - 0.75
    vn.box((1.0, 0.6, 0.02), (vx, vy, 0.01), M.dgrey)
    for k in range(6): vn.box((0.92, 0.04, 0.03), (vx, vy - 0.25 + k * 0.1, 0.025), M.trim)
    vn.build()
    # Mia's side: her little packed bag on a chair, nightstand with the juice-box spot; the girl's side: gold vase of flowers
    ms = MB('MiaSide')
    ms.box((0.8, 0.7, 0.1), (-3.6, -0.6, 0.6), M.mint); ms.box((0.8, 0.1, 0.7), (-3.6, -0.25, 0.95), M.mint)
    for sx in (-0.35, 0.35): ms.box((0.06, 0.6, 0.55), (-3.6 + sx, -0.6, 0.28), M.trim)
    ms.box((0.55, 0.32, 0.4), (-3.6, -0.7, 0.85), pmat('MiaBag', C(176, 120, 96), 0.8)); ms.box((0.3, 0.05, 0.25), (-3.6, -0.86, 1.08), pmat('MiaBag', C(176, 120, 96), 0.8))
    ms.box((0.8, 0.7, 0.9), (-3.6, yh - 1.6, 0.45), M.white); ms.box((0.85, 0.75, 0.06), (-3.6, yh - 1.6, 0.92), M.trim)
    ms.build(); piv('JuiceSpot', None, (-3.45, yh - 1.65, 0.95), size=0.15); piv('MiaChairSeat', None, (-3.6, -0.6, 0.65), size=0.2)
    gs = MB('GirlSide'); gs.box((0.8, 0.7, 0.9), (4.05, yh - 2.5, 0.45), M.white); gs.box((0.85, 0.75, 0.06), (4.05, yh - 2.5, 0.92), M.trim)
    gs.cylz(0.12, 0.95, 1.35, (4.05, yh - 2.5), M.gold, 12); gs.build()
    fl = [blob(f'fl{k}', 0.1, (4.05 + 0.15 * math.cos(k * 1.3), yh - 2.5 + 0.12 * math.sin(k * 1.3), 1.5 + 0.05 * (k % 2)), pmat(f'Flower{k % 3}', [C(240, 236, 228), C(236, 200, 120), C(232, 190, 186)][k % 3], 0.8), (1, 1, 0.8), 8, 5) for k in range(5)]
    grp('GirlFlowers', fl)
    # empties for staging
    piv('DoorHallSide', None, (DOOR_X, y0 - 1.0, 0), size=0.3); piv('DoorRoomSide', None, (DOOR_X, y0 + 0.9, 0), size=0.3)
    piv('Between', None, (0.3, 0.2, 0), size=0.3); piv('GirlMomSpot', None, (3.6, -0.4, 0), size=0.3)
    done('gt_hosp_room')

# ====================================================================== 8  small props
def build_ext():
    reset(); M = make_mats()
    RED = pmat('ExtRed', C(196, 46, 40), 0.35); CHR = pmat('Chrome', C(200, 202, 206), 0.25, 0.4); LAB = pmat('ExtLabel', C(240, 238, 230), 0.6)
    P = [lth('body', [(0.0, 0.0), (0.12, 0.0), (0.13, 0.03), (0.13, 0.44), (0.1, 0.5), (0.05, 0.52), (0.0, 0.52)], RED, 24),
         cyl('label', 0.133, 0.16, (0, 0, 0.26), LAB, verts=24),
         lth('valve', [(0.0, 0.51), (0.045, 0.51), (0.045, 0.6), (0.0, 0.6)], CHR, 12),
         box('lever', (0.05, 0.22, 0.025), (0, -0.07, 0.64), CHR, bevel=0.006, segs=1), box('handle', (0.05, 0.2, 0.025), (0, -0.06, 0.585), CHR, bevel=0.006, segs=1),
         rod('hose0', (0, 0.04, 0.58), (0, 0.15, 0.52), 0.018, M.rubber, 8), rod('hose1', (0, 0.15, 0.52), (0, 0.16, 0.2), 0.018, M.rubber, 8),
         rod('nozzle', (0, 0.16, 0.2), (0, 0.16, 0.1), 0.03, M.rubber, 8)]
    o = grp('Extinguisher', P)
    piv('Grip', None, (0, -0.06, 0.6), size=0.08); piv('Base', None, (0, 0, 0.0), size=0.08)
    done('gt_extinguisher')

# ====================================================================== 9  the white lobby (Mia on a chair, the nurse, the juice box)
LW_, LD_, LH_ = 16.0, 12.0, 4.6
def build_lobby():
    reset(); M = make_mats()
    FLOOR = imat('HospTiles', tile_tex(), 0.5)
    x0, x1, y0, y1 = -LW_ / 2, LW_ / 2, -LD_ / 2, LD_ / 2; t = 0.2
    f = MB('Floor'); f.box((LW_, LD_, 0.1), (0, 0, -0.05), FLOOR, s=0.35)
    n = 40; f.prism_z([(2.6 * math.cos(2 * PI * i / n), -0.5 + 2.6 * math.sin(2 * PI * i / n)) for i in range(n)], 0.0, 0.006, M.gold)
    f.prism_z([(2.4 * math.cos(2 * PI * i / n), -0.5 + 2.4 * math.sin(2 * PI * i / n)) for i in range(n)], 0.0, 0.008, pmat('FloorInlay', C(242, 238, 228), 0.5))
    f.build()
    c = MB('Ceiling'); c.box((LW_ + 0.4, LD_ + 0.4, 0.15), (0, 0, LH_ + 0.075), M.white)
    for x in (-4.5, 0, 4.5):
        for y in (-3, 2): c.box((1.6, 1.6, 0.04), (x, y, LH_ - 0.02), M.glow)
    c.build()
    # back wall with the hallway opening (x 4.6..6.6, 2.8 high) on the right
    w = MB('WallBack', 0.5); HX0, HX1, HZ = 4.6, 6.8, 2.8
    w.box((HX0 - x0 + t, t, LH_), ((x0 - t + HX0) / 2, y1 + t / 2, LH_ / 2), M.white); w.box((x1 + t - HX1, t, LH_), ((HX1 + x1 + t) / 2, y1 + t / 2, LH_ / 2), M.white)
    w.box((HX1 - HX0, t, LH_ - HZ), ((HX0 + HX1) / 2, y1 + t / 2, (HZ + LH_) / 2), M.white)
    w.box((HX1 - HX0 + 0.3, 0.1, 0.15), ((HX0 + HX1) / 2, y1 - 0.03, HZ + 0.07), M.trim)
    w.prism_y(heart_pts(-1.0, 3.2, 0.9), y1 - 0.12, y1 - 0.01, M.gold)                # gold heart relief behind the desk
    w.build()
    wl = MB('WallLeft', 0.5); wl.box((t, LD_, LH_), (x0 - t / 2, 0, LH_ / 2), M.white); wl.box((0.04, LD_, 1.1), (x0 + 0.02, 0, 0.55), M.mint); wl.build()
    wr = MB('WallRight', 0.5); wr.box((t, LD_, LH_), (x1 + t / 2, 0, LH_ / 2), M.white); wr.box((0.04, LD_, 1.1), (x1 - 0.02, 0, 0.55), M.mint)
    wr.box((0.06, 3.0, 2.0), (x1 - 0.03, -1.0, 2.3), M.pane); wr.build()
    # front wall: glass (Window, glows at night) with the sliding door opening at x -2..2 (matches gt_hospital LobbyDoor_0/1)
    fw = MB('WallFront', 0.5)
    for a_, b_ in ((x0, -2.0), (2.0, x1)):
        fw.box((b_ - a_, 0.1, 3.4), ((a_ + b_) / 2, y0 - 0.05, 1.7), M.win)
        for xx in np.arange(a_, b_ + 0.01, 2.0): fw.box((0.16, 0.24, 3.4), (xx, y0 - 0.05, 1.7), M.trim)
    fw.box((LW_ + 0.4, t, LH_ - 3.4), (0, y0 - t / 2, 3.4 + (LH_ - 3.4) / 2), M.white)
    fw.box((4.2, 0.24, 0.16), (0, y0 - 0.05, 3.32), M.trim); fw.build()
    for i, sx in enumerate((-1, 1)):
        p = piv(f'LobbyDoor_{i}', None, (sx * 1.0, y0 - 0.05, 0), size=0.3)
        dm = MB(f'LobbyDoorMesh_{i}'); dm.box((2.0, 0.08, 3.3), (0, 0, 1.65), M.win); dm.box((2.0, 0.12, 0.12), (0, 0, 3.26), M.trim)
        dm.box((0.1, 0.12, 3.3), (-sx * 0.95, 0, 1.65), M.trim); own(dm.build(), p)
    # reception desk (white, gold top band) in front of the heart
    dk = MB('Desk'); DX, DY = -1.0, y1 - 2.4
    dk.box((5.0, 1.0, 1.25), (DX, DY, 0.625), M.white); dk.box((5.2, 1.2, 0.08), (DX, DY, 1.29), M.gold)
    for sx in (-1, 1): dk.box((1.0, 2.0, 1.25), (DX + sx * 2.5, DY + 0.5, 0.625), M.white)
    dk.box((1.0, 0.5, 0.7), (DX + 1.3, DY + 0.1, 1.68), M.dgrey)                       # a monitor on the desk (back to camera)
    dk.build()
    # waiting chairs along the left wall, facing +X; Mia sits on the second chair
    ch = MB('Chairs')
    for k in range(5):
        y = -3.6 + k * 1.15
        ch.box((0.8, 0.9, 0.1), (x0 + 0.9, y, 0.62), M.mint); ch.box((0.1, 0.9, 0.8), (x0 + 0.45, y, 1.02), M.mint)
        for sy in (-0.4, 0.4): ch.box((0.7, 0.06, 0.6), (x0 + 0.85, y + sy, 0.3), M.trim)
    ch.box((0.5, 0.5, 0.55), (x0 + 0.9, -3.6 + 5 * 1.15, 0.28), M.trim)               # side table
    ch.build()
    for k in range(5): piv(f'ChairSeat_{k}', None, (x0 + 0.9, -3.6 + k * 1.15, 0.67), size=0.2)
    piv('MiaChairSeat', None, (x0 + 0.9, -3.6 + 1 * 1.15, 0.67), size=0.3)
    # potted plants (round topiary in white pots) at the entrance
    pl = MB('Plants')
    for x in (-3.2, 3.2):
        pl.cylz(0.45, 0.0, 0.8, (x, y0 + 0.8), M.white, 12)
    pl.build()
    grp('PlantBalls', [blob(f'pb{x}', 0.62, (x, y0 + 0.8, 1.45), M.hedge, (1, 1, 1.05), 10, 7) for x in (-3.2, 3.2)])
    piv('HallEntry', None, ((HX0 + HX1) / 2, y1 - 0.5, 0), size=0.4); piv('FrontEntry', None, (0, y0 + 0.8, 0), size=0.4)
    piv('NurseDeskSpot', None, (DX, DY + 1.0, 0), size=0.3)
    done('gt_hosp_lobby')

# ======================================================================
if __name__ == '__main__':
    want = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    jobs = {'street': build_street, 'house': lambda: (build_house('a'), build_house('b')), 'fountain': build_fountain, 'playground': build_playground,
            'hospital': build_hospital, 'lobby': build_lobby, 'hall': build_hall, 'room': build_room, 'ext': build_ext}
    for k in (want or jobs.keys()): jobs[k]()
    print('tris', STATS)
