# #20 "I Was Too Big For The Door": THE OLD DOOR (+ THE NEW DOOR, the button) (design part). Real scale (1 u = 1 m; R6 Daniel
# 2.23, Kyle ~2.2, adults ~2.3-2.7). Blender Z-up, FRONT = -Y (= +Z in three.js: the side the kids come OUT of, facing the square).
# Origin = the ground centre under the stone step.
#   A freestanding stone PORTAL in the open (no wall behind it): a low stone STEP (0.30), two stone PIERS, the carved stone LINTEL
#   with FIVE relief panels + a cornice; fitted inside it the OLD OAK FRAME (thick plank jambs + a round arch head of plank
#   voussoirs, iron straps, big round-head nails). The opening is EMPTY (you step through it): 2.2 wide, crown 3.6 above the step
#   (Daniel 2.23 has ~1.4 m of room over his head: the BONK on the top is impossible, that's the gag).
# Nodes (three.js names; every one is a pure-function-of-time handle for the door rig):
#   'Step'        the stone step (top y 0.30): register it as a floor.
#   'Stone'       piers + lintel back + cornice (static; cracks stay on after the explosion).
#   'Carving'     the five relief panels on the lintel front (+Z): 1 BRICK (square, arms crossed), 2 STILT (long legs), 3 STRETCH
#                 (wavy arms), 4 PUFF (round), 5 TWO GIANT FEET + ankles running off the TOP edge of the stone. Panel centres (three
#                 local, x): -1.72, -0.86, 0, 0.86, 1.72 at y 4.95; panel 0.74 wide x 0.86 tall.
#   'Planks'      the oak frame (jambs + arch head + iron straps) as ONE mesh with a morph target 'Bulge' (0..1: the planks bow out
#                 +-0.14 on the depth axis, most at mid-height; state (c)). Materials 'DoorOak' (emissive: white-hot (e) = the rig
#                 raises its emissive) + 'DoorIron'.
#   'Leak'        thin strips in every plank gap, material 'DoorLeak' (emissive white; the rig drives its emissiveIntensity 0..N:
#                 off (a), faint (c), pulsing (d), full (e)). Carries the same 'Bulge' morph.
#   'Nail00'..    the round-head nails (origin = the head centre, the shank points INTO the wood along local +Z three = -Y
#                 blender for the front nails). Custom prop (glTF extras) 'bulge' = the outward depth displacement of the planks at
#                 the nail at Bulge 1 (the rig adds bulge * k to the nail's depth so it rides the bowing planks), 'face' = +1 front /
#                 -1 back. State (b): Nail07 pops; (d): Nail02, Nail11, Nail16 fire out.
#   'Debris'      (hidden) the frame split into 26 loose plank / strap pieces 'Deb00'.. (origin = each piece's centre) at the
#                 unbulged rest: state (f) hides Planks + Leak + nails and flies these (pure arcs in the rig).
#   'GiantTrace'  (hidden) the payoff line drawing (line 35): an emissive outline that starts at panel 5's feet and climbs out of
#                 the stone into the sky as a full GIANT 12-year-old in glasses (11 m tall), material 'TraceGlow'.
#   empties 'Through' (the opening centre at the step top), 'BonkTop' (the underside of the arch crown), 'Panel1'..'Panel5'
#   (panel centres on the relief surface), 'LightOut' (where the white-hot light comes out of the opening).
# THE NEW DOOR (t20_new_door): the same build in FRESH LIGHT WOOD + pale new stone, no wear, the carving copied; three.js places it
# x 2 (twice as big: crown 7.2 over the step).
# Run: python3 src/models/t20_door.py [old new]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
import houses as HK
import math

Z0 = 0.30                       # step top
OW, CR = 1.1, 1.1               # opening half-width, arch radius
ZS = Z0 + 2.5                   # springline
ZC = ZS + CR                    # crown of the opening (3.9)
FW = 1.65                       # frame outer half-width
ZF = Z0 + 4.1                   # frame top (4.4)
DEP = 0.30                      # frame half-depth (0.6 deep)
PW0, PW1 = 1.65, 2.17           # stone pier x range
ZL0, ZL1 = ZF, ZF + 1.1         # lintel
PANX = [-1.72, -0.86, 0.0, 0.86, 1.72]
PZ = (ZL0 + ZL1) / 2
PWH, PHH = 0.37, 0.43           # panel half sizes

def export_x(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_apply=False, export_extras=True,
                              export_morph=True, export_yup=True)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('exported', name, 'tris', tris, 'nodes', sorted(o.name for o in bpy.data.objects if o.parent is None))

def build(new=False):
    reset()
    if new:
        oak = T('DoorOak', HK.plank_tex((0.86, 0.66, 0.42), 31, planks=6).transpose(1, 0, 2), 0.62)   # (review 0) stripes along the planks
        iron = pmat('DoorIron', (0.22, 0.22, 0.24), 0.4, 0.85)
        stone = T('DoorStone', HK.brick_tex((0.86, 0.84, 0.79), 33, rows=3, per=2, mortar=(0.7, 0.68, 0.64)), 0.85)
        lint = T('DoorLintel', HK.plaster_tex((0.88, 0.85, 0.78), 34), 0.85)
        relief = T('DoorRelief', HK.plaster_tex((0.97, 0.95, 0.9), 35), 0.8)
        recess = mat('DoorRecess', (0.36, 0.33, 0.3), 0.9)
        stepm = T('DoorStepStone', HK.stone_tex((0.8, 0.78, 0.74), 37, n=128, cells=10), 0.9)
    else:
        oak = T('DoorOak', HK.plank_tex((0.36, 0.22, 0.12), 21, planks=6).transpose(1, 0, 2), 0.72)   # (review 0) stripes along the planks
        iron = pmat('DoorIron', (0.12, 0.115, 0.12), 0.55, 0.7)
        stone = T('DoorStone', HK.brick_tex((0.62, 0.6, 0.56), 23, rows=3, per=2, mortar=(0.46, 0.44, 0.41)), 0.92)
        lint = T('DoorLintel', HK.plaster_tex((0.7, 0.66, 0.58), 24), 0.9)
        relief = T('DoorRelief', HK.plaster_tex((0.86, 0.82, 0.73), 25), 0.85)
        recess = mat('DoorRecess', (0.15, 0.14, 0.13), 0.95)   # (review 0) darker: the relief figures read against it
        stepm = T('DoorStepStone', HK.stone_tex((0.55, 0.53, 0.5), 27, n=128, cells=10), 0.95)
    leak = emat('DoorLeak', (1.0, 0.97, 0.9), 1.0)
    nailm = pmat('DoorNail', (0.2, 0.19, 0.18) if not new else (0.34, 0.34, 0.36), 0.45, 0.8)
    glow = emat('TraceGlow', (1.0, 0.95, 0.75), 4.0)

    # ------------------------------------------------------------------ the step (two treads, worn edges)
    S = [tb((5.4, 2.6, Z0 - 0.12), (0, 0, (Z0 - 0.12) / 2), stepm, 0.6, 0.04), tb((4.9, 2.1, 0.12), (0, 0, Z0 - 0.06), stepm, 0.6, 0.03)]
    join(S, 'Step')

    # ------------------------------------------------------------------ stone piers + lintel + cornice
    St = []
    for sx in (-1, 1):
        xc = sx * (PW0 + PW1) / 2
        St.append(tb((PW1 - PW0, 0.84, ZL0 - Z0), (xc, 0, (Z0 + ZL0) / 2), stone, 0.9, 0.02))
        St.append(tb((PW1 - PW0 + 0.14, 0.98, 0.2), (xc, 0, Z0 + 0.1), stone, 0.9, 0.02))           # pier plinths
        St.append(tb((PW1 - PW0 + 0.1, 0.94, 0.12), (xc, 0, ZL0 - 0.06), stone, 0.9, 0.015))         # capitals
    St.append(tb((2 * PW1 + 0.36, 0.86, ZL1 - ZL0), (0, 0.03, PZ), lint, 0.9, 0.02))                  # lintel block (smooth)
    St.append(tb((2 * PW1 + 0.6, 1.04, 0.18), (0, 0.0, ZL1 + 0.09), stone, 0.9, 0.02))               # cornice
    St.append(tb((2 * PW1 + 0.4, 0.9, 0.1), (0, 0.0, ZL1 + 0.23), stone, 0.9, 0.015))
    # panel recesses: dark backs set 0.04 into the lintel front (front face y = -0.40)
    yF = -0.40
    for x in PANX:
        St.append(bx((2 * PWH + 0.02, 0.012, 2 * PHH + 0.02), (x, yF - 0.0055, PZ), recess, 0))
        for (w, h, dx, dz) in ((2 * PWH + 0.08, 0.04, 0, PHH + 0.02), (2 * PWH + 0.08, 0.04, 0, -PHH - 0.02), (0.04, 2 * PHH + 0.08, PWH + 0.02, 0), (0.04, 2 * PHH + 0.08, -PWH - 0.02, 0)):
            St.append(bx((w, 0.06, h), (x + dx, yF - 0.03, PZ + dz), relief, 0.006))                  # raised panel borders
    if not new:   # weathering: a few chipped corners + cracks in the old stone
        for (x, z, w, h) in ((-2.3, ZL1 - 0.1, 0.18, 0.14), (2.28, PZ - 0.3, 0.16, 0.2), (1.95, Z0 + 1.6, 0.12, 0.3)):
            St.append(bx((w, 0.05, h), (x, yF - 0.005, z), recess, 0.01))
    join(St, 'Stone')

    # ------------------------------------------------------------------ the carving (relief figures, raised 0.05 from the recess)
    C = []; yR = yF - 0.0315        # relief front surface ~ y -0.39 .. -0.43
    def rb(w, h, x, z, d=0.05):    # a relief block centred (x, z) in lintel-front coords
        return bx((w, d, h), (x, yR - d / 2 + 0.002, z), relief, 0.008)
    def fig_head(x, z, s=0.11): C.append(rb(s, s, x, z))
    # 1 BRICK: square stocky body, arms crossed, brick courses scored in
    x = PANX[0]; fig_head(x, PZ + 0.27, 0.13)
    C.append(rb(0.34, 0.3, x, PZ + 0.04)); C.append(rb(0.38, 0.07, x, PZ + 0.08, 0.07))               # body + crossed arms bar
    C.append(rb(0.08, 0.1, x - 0.2, PZ + 0.1, 0.07)); C.append(rb(0.08, 0.1, x + 0.2, PZ + 0.1, 0.07))
    for lx in (-0.09, 0.09): C.append(rb(0.12, 0.26, x + lx, PZ - 0.25))
    for zz in (PZ - 0.03, PZ + 0.15):
        C.append(bx((0.3, 0.012, 0.012), (x, yR - 0.05, zz), recess, 0))                              # scored brick lines
    # 2 STILT: small body up top, very long legs
    x = PANX[1]; fig_head(x, PZ + 0.35, 0.09)
    C.append(rb(0.13, 0.14, x, PZ + 0.23)); C.append(rb(0.04, 0.13, x - 0.09, PZ + 0.22)); C.append(rb(0.04, 0.13, x + 0.09, PZ + 0.22))
    for lx, a in ((-0.05, 0.12), (0.05, -0.12)):
        L = 0.56; cx, cz = x + lx + math.sin(a) * L / 2 * -1, PZ + 0.16 - L / 2
        o = rb(0.05, L, 0, 0); rot(o, ry=a); o.location = (cx, 0, cz); apply(o); C.append(o)
    # 3 STRETCH: body + wavy rubber arms out to the panel edges
    x = PANX[2]; fig_head(x, PZ + 0.27, 0.11)
    C.append(rb(0.15, 0.2, x, PZ + 0.1))
    for lx in (-0.04, 0.04): C.append(rb(0.06, 0.2, x + lx, PZ - 0.1))
    for sx in (-1, 1):
        for k in range(9):
            u = (k + 0.5) / 9; xx = x + sx * (0.09 + u * 0.24); zz = PZ + 0.16 + 0.07 * math.sin(u * 2.6 * PI)
            C.append(rb(0.04, 0.045, xx, zz, 0.045))
    # 4 PUFF: a round ball body, little limbs, a head on top
    x = PANX[3]
    o = cyl('pb', 0.17, 0.05, (0, 0, 0), relief, 28, rot=(PI / 2, 0, 0)); o.location = (x, yR - 0.024, PZ + 0.02); apply(o); C.append(o)
    fig_head(x, PZ + 0.27, 0.1)
    C.append(rb(0.1, 0.04, x - 0.21, PZ + 0.07)); C.append(rb(0.1, 0.04, x + 0.21, PZ + 0.07))
    for lx in (-0.06, 0.06): C.append(rb(0.045, 0.14, x + lx, PZ - 0.22))
    for k in range(4):                                                                                  # float lines under it
        C.append(bx((0.1 - 0.02 * k, 0.012, 0.012), (x, yR - 0.005, PZ - 0.33 - 0.025 * k), relief, 0))
    # 5 THE FIFTH: two GIANT FEET + ankles in the same style, running off the TOP edge (the legs continue up out of the stone)
    x = PANX[4]
    # (review 0) the feet must READ as feet at a glance (they read as two pillars before): big chunky R6 shoes in profile, toes
    # pointing OUT (left / right), a rounded toe cap, a thick sole, laces, a cuff; the shins are narrower than the shoes
    for lx in (-0.13, 0.13):
        sg = 1 if lx > 0 else -1
        C.append(rb(0.11, 0.54, x + lx, PZ + 0.16, 0.05))                                              # the shins, up to the top
        C.append(rb(0.16, 0.05, x + lx, PZ - 0.105, 0.064))                                             # the trouser cuff
        C.append(rb(0.28, 0.2, x + lx + 0.04 * sg, PZ - 0.25, 0.078))                                 # the shoe upper (boxy)
        o = cyl('tc', 0.1, 0.078, (0, 0, 0), relief, 20, rot=(PI / 2, 0, 0)); o.location = (x + lx + 0.17 * sg, yR - 0.037, PZ - 0.25); apply(o); C.append(o)   # toe cap
        C.append(rb(0.38, 0.045, x + lx + 0.08 * sg, PZ - 0.37, 0.088))                                 # the thick sole
        C.append(rb(0.05, 0.12, x + lx - 0.095 * sg, PZ - 0.29, 0.084))                                   # the heel counter
        for k in range(3): C.append(rb(0.09, 0.018, x + lx + 0.03 * sg, PZ - 0.18 - 0.045 * k, 0.09))      # laces
    # the legs break through the panel's top border and run on up the lintel to the cornice (cut off by the stone's top edge)
    for lx in (-0.13, 0.13): C.append(bx((0.11, 0.08, ZL1 - (PZ + PHH) + 0.02), (x + lx, yF - 0.04, (PZ + PHH + ZL1) / 2), relief, 0.006))
    join(C, 'Carving')

    # ------------------------------------------------------------------ THE OAK FRAME (planks + iron), one mesh + Bulge morph
    # vertical planks across the whole frame: 3 per jamb (x 1.1 .. 1.65, full height) + 6 over the opening (each from the arch
    # curve up to the frame top), 0.02 gaps between them (the light-leak strips sit in the gaps)
    P, gaps, deb = [], [], []
    def dup(o):
        c = o.copy(); c.data = o.data.copy(); return c
    def zb(x): return ZS + math.sqrt(max(0.0, CR * CR - x * x)) if abs(x) < OW else Z0
    def plank(xa, xb, y0=-DEP, y1=DEP, name='pl'):
        n = 10 if (abs(xa) < OW - 1e-6 or abs(xb) < OW - 1e-6) else 1
        xs = [xa + (xb - xa) * k / n for k in range(n + 1)]
        out = [(x, zb(min(max(x, -OW + 1e-4), OW - 1e-4)) if abs(xa) < OW + 1e-6 and abs(xb) < OW + 1e-6 else Z0) for x in xs] + [(xb, ZF), (xa, ZF)]
        bm = bmesh.new(); F = [bm.verts.new((x, y0, z)) for (x, z) in out]; B = [bm.verts.new((x, y1, z)) for (x, z) in out]
        bm.faces.new(F[::-1]); bm.faces.new(B)
        m = len(out)
        for i in range(m): j = (i + 1) % m; bm.faces.new((F[i], F[j], B[j], B[i]))
        bm.normal_update(); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(oak); uvp(o, 0.9); return o
    g = 0.022
    edges = [-FW, -FW + (FW - OW) / 3, -FW + 2 * (FW - OW) / 3, -OW] + [-OW + 2 * OW * k / 6 for k in range(1, 6)] + [OW, OW + (FW - OW) / 3, OW + 2 * (FW - OW) / 3, FW]
    for k in range(len(edges) - 1):
        xa, xb = edges[k] + (g / 2 if k else 0), edges[k + 1] - (g / 2 if k < len(edges) - 2 else 0)
        o = plank(xa, xb, name='pl%d' % k); P.append(o); deb.append(dup(o))
        if k:
            x = edges[k]; z0 = zb(x) if abs(x) < OW - 1e-6 else (ZS if abs(abs(x) - OW) < 1e-6 else Z0)
            gaps.append(bx((g * 0.7, 2 * DEP - 0.03, ZF - z0 - 0.04), (x, 0, (z0 + ZF) / 2), leak, 0))
    # iron straps (front + back plates): two bands across each jamb, an arched band over the head, the top band, corner brackets
    def strap(w, h, x, z, ry=0.0):
        out = []
        for sy in (-1, 1):
            o = bx((w, 0.03, h), (x, sy * (DEP + 0.015), z), iron, 0.006)
            if ry: rot(o, ry=ry, about=(x, sy * (DEP + 0.015), z))
            out.append(o)
        return out
    for zz in (Z0 + 0.7, Z0 + 1.9):
        for sx in (-1, 1):
            for o in strap(FW - OW + 0.06, 0.1, sx * (OW + FW) / 2, zz): P.append(o); deb.append(dup(o))
    for k in range(20):
        a = PI * (k + 0.5) / 20; r = CR + 0.2
        for o in strap(0.19, 0.08, r * math.cos(a), ZS + r * math.sin(a), ry=-(a - PI / 2)): P.append(o)
    for o in strap(2 * FW - 0.1, 0.1, 0, ZF - 0.14): P.append(o); deb.append(dup(o))
    for sx in (-1, 1):
        for o in strap(0.1, 0.55, sx * (FW - 0.08), ZF - 0.45): P.append(o)
    planks = join(P, 'Planks')
    leakm = join(gaps, 'Leak')
    # Bulge morph: depth displacement = sign(y) * 0.14 * bow(z) * edge(x): planks bow out most at mid-height, least at the stone
    def bulge(x, y, z):
        h = (z - Z0) / (ZF - Z0); bow = math.sin(PI * min(1, max(0, h))) ** 0.8
        return 0.14 * bow * (1 if y >= 0 else -1) * (0.75 + 0.25 * min(1, abs(x) / FW))
    for o in (planks, leakm):
        o.shape_key_add(name='Basis'); sk = o.shape_key_add(name='Bulge', from_mix=False)
        for i, v in enumerate(o.data.vertices):
            c = v.co; d = bulge(c.x, c.y, c.z); sk.data[i].co = (c.x * (1 + 0.03 * abs(d) / 0.14), c.y + d, c.z)
    # ------------------------------------------------------------------ nails: front (-Y) + back, round heads, 4 per strap end
    NP = []
    for zz in (Z0 + 0.7, Z0 + 1.9):
        for sx in (-1, 1):
            for xx in (OW + 0.12, FW - 0.12): NP.append((sx * xx, zz))
    for k in (2, 7, 12, 17):
        a = PI * (k + 0.5) / 20; r = CR + 0.2; NP.append((r * math.cos(a), ZS + r * math.sin(a)))
    for sx in (-1, 1): NP.append((sx * (FW - 0.08), ZF - 0.32)); NP.append((sx * (FW - 0.08), ZF - 0.6)); NP.append((sx * 0.7, ZF - 0.14))
    NP.append((0, ZF - 0.14))
    n = 0
    for face in (1,):
        for (xx, zz) in NP:
            y0 = -DEP - 0.03 - 0.012                  # the head proud of the strap plate
            hd = sph(0.045, (0, 0, 0), nailm, (1, 0.55, 1), seg=14, ring=8)
            sh = cyl('sh', 0.012, 0.16, (0, 0.08, 0), nailm, 8, rot=(PI / 2, 0, 0))
            o = join([hd, sh], 'Nail%02d' % n); o.location = (xx, y0, zz)
            o['bulge'] = round(bulge(xx, -1, zz) * -1, 4); o['face'] = 1
            n += 1
    # ------------------------------------------------------------------ debris pieces (hidden, unbulged rest copies)
    dg = node_empty('Debris', (0, 0, 0))
    for k, o in enumerate(deb):
        bpy.context.collection.objects.link(o); o.name = 'Deb%02d' % k
        if o.data.shape_keys: o.shape_key_clear()
        c = sum((Vector(v.co) for v in o.data.vertices), Vector()) / max(1, len(o.data.vertices))
        set_origin(o, o.matrix_world @ c); parent(o, dg)
    # ------------------------------------------------------------------ the GIANT trace (payoff line 35, hidden)
    G = []
    def ln(p0, p1, r=0.035): G.append(rod(p0, p1, r, glow, 6))
    def poly(pts, r=0.035, close=True):
        for a, b in zip(pts, pts[1:] + (pts[:1] if close else [])): ln(a, b, r)
    yT = yR - 0.06; x = PANX[4]; zf = PZ - 0.4
    # the panel's own feet traced
    for lx in (-0.13, 0.13):
        c5 = x + lx + 0.08 * (1 if lx > 0 else -1); poly([(c5 - 0.17, yT, zf), (c5 + 0.17, yT, zf), (c5 + 0.17, yT, zf + 0.22), (c5 - 0.17, yT, zf + 0.22)], 0.02)
    # a full R6 kid with glasses standing on those feet: scale so a foot (0.22) = an R6 foot (~0.24 of a 2.23 kid) -> ~11 m tall
    s = 0.27 / 0.24 * 2.0
    def K(px, pz): return (x + px * s, yT, zf + pz * s)
    poly([K(-0.5, 0), K(-0.02, 0), K(-0.02, 2.0), K(-0.5, 2.0)])                 # left leg
    poly([K(0.02, 0), K(0.5, 0), K(0.5, 2.0), K(0.02, 2.0)])                     # right leg
    poly([K(-0.52, 2.0), K(0.52, 2.0), K(0.52, 4.0), K(-0.52, 4.0)])             # torso
    poly([K(-1.02, 2.1), K(-0.56, 2.1), K(-0.56, 4.0), K(-1.02, 4.0)])           # arms
    poly([K(0.56, 2.1), K(1.02, 2.1), K(1.02, 4.0), K(0.56, 4.0)])
    poly([K(-0.42, 4.05), K(0.42, 4.05), K(0.42, 4.95), K(-0.42, 4.95)])         # head
    poly([K(-0.36, 4.5), K(-0.06, 4.5), K(-0.06, 4.68), K(-0.36, 4.68)], 0.03)   # glasses
    poly([K(0.06, 4.5), K(0.36, 4.5), K(0.36, 4.68), K(0.06, 4.68)], 0.03)
    ln(K(-0.06, 4.6), K(0.06, 4.6), 0.03)
    ln(K(-0.52, 3.7), K(0.52, 3.7), 0.025)                                      # the hoodie's crop-top hem line
    tr = join(G, 'GiantTrace')
    # ------------------------------------------------------------------ empties
    node_empty('Through', (0, 0, Z0)); node_empty('BonkTop', (0, 0, ZC)); node_empty('LightOut', (0, -DEP, Z0 + 1.6))
    for k, xx in enumerate(PANX): node_empty('Panel%d' % (k + 1), (xx, yR - 0.05, PZ))
    export_x('t20_new_door' if new else 't20_old_door')

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a in ('old', 'new')] or ['old', 'new']
    for a in args: build(new=(a == 'new'))
