# #21 "Never Stop Pushing": THE LEANERS, two colossal polished MARBLE stone kings (design part: the model + its node contract;
# web/story/m21/street21.js places them and drives the notch rig, the threat part animates the hits + the final hand lacing).
#   t21_king_a  the BEARDED king (WEST end of Main Street, tips toward +X)
#   t21_king_b  the CLEAN-SHAVEN king (EAST end, tips toward -X)
# R6-style proportions scaled up, built from boxes: a tall box ROBE whose FRONT is one flat vertical plane (a domino front) and
# which flares wide to the sides + into a TRAIN at the back, a belt, a box torso with a carved V collar, a blocky shoulder MANTLE,
# box arms (upper arm, a rounded ELBOW cap, a forearm angled 45 deg forward so the HANDS hang slightly in front of the robe,
# a block hand with four fingers of two segments + a thumb), a neck, a square head with a calm CLOSED-EYE face carved in relief
# (brow ridge, closed lids with a curved lash line, a nose block, a straight mouth groove, ears), stone hair, a STONE BEARD +
# moustache on king a, a GOLD CROWN (a square band ring, 5 points: front centre, two front corners, two back corners) with one
# big red faceted CROWN JEWEL on the front (a separate node on a gold bezel: it shears off at notch three).
# NO cracks, NO moss, NO glowing eyes: polished statues (smooth grey-white marble with light grey veining, roughness 0.3).
# SIZE: 86.6 m to the top of the crown's front point (38.8 x Daniel 2.23, 31.8 x Dad 2.72); robe hem 52 wide x 30 deep.
# FRAME: Blender Z-up, FRONT = -Y (three +Z). ORIGIN = THE PIVOT = the front bottom edge of the hem (centre): the king tips
# forward about this edge (a domino), so the hem's back (the train) lifts off the ground as it tips. Front plane: the hem band
# front at y 0, the robe / torso / mantle fronts at y 0.6, the head front y 1.0, the crown band's outer front y -0.25.
# Nodes (three.js names; every pivot at its joint, rest rotations identity):
#   Body (robe + hem bands + pleats + belt + torso + collar + mantle + neck)   Head (head + face + ears + hair [+ Beard on a])
#   Crown (gold band + points + bezel)   Jewel (the red gem; pivot = its top, the 'hinge' on the band: three.js swings / drops it)
#   ArmL / ArmR (pivot = the shoulder joint, x +-21.5, y 8.6, z 58) > ElbowL / ElbowR (the rounded elbow cap block: it shears off
#     at notch two) + ForeL / ForeR (pivot = the elbow, z 44) > HandL / HandR (pivot = the wrist) > FingL0..3 / FingR0..3
#     (pivot = the knuckle; 0 = index next to the thumb, 3 = little finger, the OUTERMOST) > TipL0..3 / TipR0..3 (pivot = the
#     middle joint: the fingertip segment, 2.3 x 2.5 x 3.4: it snaps off at notch one), ThumbL / ThumbR.
#   L = the king's LEFT = Blender +X (three: king a's left is NORTH (-Z) once it faces +X; king b's left is SOUTH (+Z)).
#   Empties: CrownTip (the front point's tip), JewelC (the gem centre), Chest (the pole target centre, robe front y 0.6, z 44),
#   HemFront (= origin), TrainBack (the hem's back bottom edge).
# Materials: 'KingMarble' (veined marble map), 'KingCarve' (the darker carved lines: lash lines, mouth, pleat shadows),
#   'KingGold' (metallic), 'KingJewel' (deep red, glossy).
# Run: python3 src/models/t21_king.py   -> assets/t21_king_a.glb, assets/t21_king_b.glb (+ prints the crown-tip numbers)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
import houses as HK
import math, json
from mathutils import Vector

def marble_tex(n=1024, seed=21):
    """polished grey-white marble: a soft cloudy base + thin wandering grey veins (turbulent sine bands) + a few fine hairlines."""
    r = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:n, 0:n] / n
    t1 = HK.pn(n, n, 6, 6, seed); t2 = HK.pn(n, n, 14, 14, seed + 1); t3 = HK.pn(n, n, 3, 3, seed + 2)
    base = np.array([0.86, 0.855, 0.84])[None, None, :] * (1 + 0.055 * t3[..., None] + 0.02 * t2[..., None])   # review21: more cloud (big faces read as stone, not plaster)
    def veins(fx, fy, warp, width, seedk):
        ph = 2 * math.pi * (fx * xx + fy * yy) + warp * (HK.pn(n, n, 4, 4, seedk) + 0.5 * HK.pn(n, n, 9, 9, seedk + 1))
        return np.exp(-(np.abs(np.sin(ph)) / width) ** 2)
    v = 0.55 * veins(2, 3, 2.6, 0.035, seed + 5) + 0.35 * veins(-3, 2, 3.4, 0.022, seed + 9) + 0.25 * veins(5, -1, 4.0, 0.012, seed + 13)
    v = v + 0.32 * veins(1, 4, 3.0, 0.07, seed + 17)          # review21: one soft broad vein family (reads from the street)
    v = np.clip(v, 0, 1)
    vein_col = np.array([0.42, 0.43, 0.47])
    a = 0.85 * v[..., None]
    img = base * (1 - a) + vein_col * a
    return np.clip(img, 0, 1)

def frustum(name, b0, b1, z0, z1, m, bev=0.25):
    """a box whose bottom rect b0 = (x0, x1, y0, y1) at z0 and top rect b1 at z1 (straight edges between), bevelled."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    def ring(b, z): return [bm.verts.new(p) for p in ((b[0], b[2], z), (b[1], b[2], z), (b[1], b[3], z), (b[0], b[3], z))]
    a = ring(b0, z0); c = ring(b1, z1)
    bm.faces.new(a[::-1]); bm.faces.new(c)
    for i in range(4):
        j = (i + 1) % 4; bm.faces.new((a[i], a[j], c[j], c[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if bev:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bev; md.segments = 2; md.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    uvp(o, 1 / 9.0)
    return o

def mb(size, loc, m, bev=0.3, uv=1 / 9.0):
    o = bx(size, loc, m, bev, 2); uvp(o, uv); return o

def build(variant):
    reset()
    MARBLE = HK.tmat('KingMarble', marble_tex(), 0.26)
    CARVE = pmat('KingCarve', (0.42, 0.42, 0.44), 0.55)
    GOLD = pmat('KingGold', (1.0, 0.74, 0.3), 0.3, 1.0)
    JEWEL = pmat('KingJewel', (0.78, 0.04, 0.06), 0.12, 0.0)
    UV = 1 / 9.0
    body = []
    # ------------------------------------------------------------------ the ROBE: front plane y 0.6, flaring to the sides + the train
    body.append(frustum('Robe', (-26, 26, 0.6, 30), (-16, 16, 0.6, 17.2), 2.0, 30.5, MARBLE, 0.35))
    body.append(frustum('HemBand', (-26.6, 26.6, 0.0, 30.6), (-26.0, 26.0, 0.0, 30.0), 0.0, 2.2, MARBLE, 0.2))     # the hem border (front y 0)
    body.append(frustum('HemBand2', (-26.3, 26.3, 0.3, 30.3), (-25.4, 25.4, 0.3, 29.7), 2.6, 3.6, MARBLE, 0.15))  # a second, thin carved band
    # carved pleats: shallow vertical ridges on the front (between them a darker groove line reads as the fold shadow)
    for k in range(-5, 6):
        x0 = k * 4.2
        if abs(x0) > 23: continue
        top_w = 16 / 26
        body.append(frustum('Pleat', (x0 * 1.0 - 0.9, x0 * 1.0 + 0.9, 0.25, 0.7), (x0 * top_w - 0.6, x0 * top_w + 0.6, 0.35, 0.7), 3.6, 29.5, MARBLE, 0.25))
        if k < 5:
            xm = x0 + 2.1
            g = frustum('Groove', (xm - 0.12, xm + 0.12, 0.5, 0.65), (xm * top_w - 0.1, xm * top_w + 0.1, 0.55, 0.65), 3.7, 29.3, CARVE, 0)
            body.append(g)
    # the belt + its buckle block
    body.append(mb((33.0, 17.4, 3.0), (0, 0.3 + 8.7, 31.9), MARBLE, 0.4))
    body.append(mb((5.2, 1.0, 3.6), (0, -0.1, 31.9), MARBLE, 0.3))
    # the torso (front y 0.6, depth 16) z 33.2 .. 59
    body.append(mb((30.0, 16.0, 26.0), (0, 0.6 + 8.0, 46.2), MARBLE, 0.5))
    # the carved V collar: two slanted lapel boards + the groove lines
    for sx in (-1, 1):
        lap = mb((3.2, 0.7, 19.0), (sx * 4.6, 0.3, 50.0), MARBLE, 0.2); rot(lap, 0, sx * math.radians(-17), 0, (sx * 4.6, 0.3, 50.0)); body.append(lap)
        gl = bx((0.3, 0.3, 18.5), (sx * 3.0, 0.12, 50.3), CARVE, 0.0); rot(gl, 0, sx * math.radians(-17), 0, (sx * 3.0, 0.12, 50.3)); body.append(gl)
    # the shoulder MANTLE (blocky shoulders) z 54 .. 61.2 + the neck
    body.append(mb((34.0, 17.6, 6.8), (0, 0.2 + 8.8, 57.8), MARBLE, 0.9))
    body.append(mb((26.0, 15.0, 1.6), (0, 0.4 + 7.5, 61.6), MARBLE, 0.5))
    body.append(mb((10.5, 10.0, 3.0), (0, 3.2 + 5.0, 63.4), MARBLE, 0.4))
    Body = join(body, 'Body'); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    # ------------------------------------------------------------------ the HEAD z 62.8 .. 77.8: front y 1.0, 15 x 15 x 15
    head = [mb((15.0, 15.0, 15.0), (0, 1.0 + 7.5, 70.3), MARBLE, 0.9, UV)]
    FZ = 1.0
    head.append(mb((11.6, 1.0, 1.25), (0, FZ - 0.4, 72.8), MARBLE, 0.35))                     # the brow ridge
    head.append(frustum('Nose', (-1.3, 1.3, FZ - 1.7, FZ + 0.1), (-0.85, 0.85, FZ - 0.5, FZ + 0.1), 66.9, 71.9, MARBLE, 0.25))
    for sx in (-1, 1):
        cx = sx * 3.55
        head.append(sph(1.0, (cx, FZ - 0.05, 70.25), MARBLE, scale=(2.0, 0.42, 0.95)))         # the closed lid (a smooth bulge)
        # the curved lash line (a downward arc: closed, calm), 7 short carved segments
        pts = [(cx + 1.9 * u, 69.75 - 0.42 * (1 - u * u)) for u in np.linspace(-1, 1, 8)]
        for (xa, za), (xb, zb) in zip(pts, pts[1:]):
            L = math.hypot(xb - xa, zb - za); s = bx((L + 0.08, 0.3, 0.2), ((xa + xb) / 2, FZ - 0.38, (za + zb) / 2), CARVE, 0.0)
            rot(s, 0, -math.atan2(zb - za, xb - xa), 0, ((xa + xb) / 2, FZ - 0.38, (za + zb) / 2)); head.append(s)
        head.append(mb((1.6, 6.0, 4.2), (sx * 8.15, 8.5, 69.4), MARBLE, 0.5))                  # the ears
    head.append(bx((4.4, 0.4, 0.34), (0, FZ - 0.08, 65.2), CARVE, 0.0))                         # the mouth: a straight calm groove
    head.append(mb((4.8, 0.5, 0.7), (0, FZ - 0.2, 64.5), MARBLE, 0.2))                           # the lower lip ledge
    # stone hair: a cap band round the sides + back under the crown, side locks
    head.append(mb((15.8, 15.8, 2.2), (0, 1.0 + 7.5 + 0.2, 76.8), MARBLE, 0.6))
    for sx in (-1, 1): head.append(mb((1.3, 9.5, 6.0), (sx * 7.9, 10.5, 73.6), MARBLE, 0.4))
    head.append(mb((15.6, 1.4, 8.0), (0, 16.2, 72.4), MARBLE, 0.5))
    if variant == 'a':
        # the STONE BEARD (stepped carved layers) + moustache + sideburns
        head.append(mb((13.0, 2.6, 6.4), (0, FZ - 1.0, 62.4), MARBLE, 0.8))                     # the beard's main block, z 59.2 .. 65.6
        head.append(mb((10.0, 2.2, 3.6), (0, FZ - 2.2, 58.6), MARBLE, 0.7))                     # the lower step z 56.8 .. 60.4 (on the mantle front)
        head.append(mb((6.0, 1.8, 2.6), (0, FZ - 2.9, 56.2), MARBLE, 0.6))                      # the point
        for k in range(-3, 4):
            g = bx((0.22, 0.3, 5.8), (k * 1.7, FZ - 2.33, 62.1), CARVE, 0.0); head.append(g)
        head.append(mb((7.0, 1.3, 1.25), (0, FZ - 0.75, 66.25), MARBLE, 0.35))                  # the moustache over the mouth
        for sx in (-1, 1): head.append(mb((2.2, 3.0, 7.0), (sx * 6.6, FZ + 1.0, 65.0), MARBLE, 0.4))   # sideburns joining the beard
        # (the mouth groove stays visible between moustache and beard: lift the beard's top to 64.6)
    else:
        head.append(mb((6.0, 1.0, 2.0), (0, FZ - 0.25, 63.6), MARBLE, 0.5))                     # a strong clean chin
    Head = join(head, 'Head'); set_origin(Head, (0, 8.5, 62.8))
    # ------------------------------------------------------------------ the CROWN (gold): band z 76.2 .. 80.6, outer 16.9 square
    cr = []
    BO, BT = 8.45, 1.15
    cr.append(bx((2 * BO, 2 * BO, 4.4), (0, 8.5, 78.4), GOLD, 0.12))      # the band: solid (the head top sits inside it)
    for sx in (-1, 1):
        cr.append(bx((2 * BO + 0.5, 2 * BO + 0.5, 0.55), (0, 8.5, 76.4 + (sx + 1) * 2.0), GOLD, 0.1))   # rims top + bottom
    # the 5 points (4-sided spikes on the band): front centre (tallest) + front corners + back corners, each with a gold ball
    pts = [((0, 8.5 - BO + BT / 2), 6.0), ((-BO + 1.0, 8.5 - BO + 1.0), 4.8), ((BO - 1.0, 8.5 - BO + 1.0), 4.8),
           ((-BO + 1.0, 8.5 + BO - 1.0), 4.4), ((BO - 1.0, 8.5 + BO - 1.0), 4.4)]
    for (px, py), h in pts:
        c = cone(1.75, 0.15, h, (px, py, 80.6 + h / 2), GOLD, 4, math.pi / 4); cr.append(c)
        cr.append(sph(0.62, (px, py, 80.6 + h + 0.35), GOLD, seg=12, ring=8))
    # the bezel (setting) for the jewel on the front of the band
    bez = cyl('Bezel', 2.15, 0.6, (0, 8.5 - BO - 0.2, 78.4), GOLD, 20, (math.pi / 2, 0, 0)); cr.append(bez)
    Crown = join(cr, 'Crown'); set_origin(Crown, (0, 8.5, 76.2))
    tipZ = 80.6 + 6.0 + 0.35 + 0.62
    crown_tip = (0, 8.5 - BO + BT / 2, tipZ)
    # the JEWEL: a faceted red gem (an octahedron-ish cut: 8 sides), 3.4 wide, 4.0 tall, 1.7 deep, on the bezel front
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=1.7, radius2=0.0, depth=2.0, location=(0, 0, 1.0))
    t1 = bpy.context.object
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=1.7, radius2=1.1, depth=0.6, location=(0, 0, -0.3), rotation=(math.pi, 0, 0))
    t2 = bpy.context.object
    J = join([t1, t2], 'Jewel'); J.data.materials.clear(); J.data.materials.append(JEWEL)
    J.scale = (1.0, 1.15, 0.5); apply(J)
    rot(J, math.radians(90), 0, 0)         # its point toward -Y (the front)
    J.location = (0, 8.5 - BO - 0.55, 78.4); apply(J)
    bpy.ops.object.shade_flat()
    set_origin(J, (0, 8.5 - BO - 0.4, 80.3))   # the hinge: the bezel top
    # ------------------------------------------------------------------ ARMS: shoulder (x +-21.5, y 8.6, z 58)
    # (threat part, 2026-12-26: the elbow raised to z 47 and the forearm shortened to 12.5 at 55 deg forward, so the hands hang in
    # front of the BELT (fingertips z 26.3) instead of the hips: at the MEET (50 deg) the old fingertips came down to y 9.4 over the
    # x +-40.5 houses (into their roofs); now their lowest point is y ~15, 2.9 m over the ridges.)
    arms = {}
    ELZ, FL, FA = 47.0, 12.5, 55.0
    for sx, sd in ((1, 'L'), (-1, 'R')):
        SX = sx * 21.5
        up = mb((11.0, 12.0, 58.85 - (ELZ - 2.0)), (SX, 8.6, (58.85 + ELZ - 2.0) / 2), MARBLE, 0.8)
        cap = mb((12.2, 13.2, 5.0), (SX, 8.6, 57.6), MARBLE, 1.2)                               # the shoulder block (a sleeve top)
        Arm = join([up, cap], 'Arm' + sd); set_origin(Arm, (SX, 8.6, 58.0))
        el = mb((9.4, 9.0, 8.0), (SX, 11.2, ELZ - 0.6), MARBLE, 2.2)                            # the rounded ELBOW cap (out back)
        el.name = 'Elbow' + sd; set_origin(el, (SX, 9.0, ELZ)); parent(el, Arm)
        # the forearm: FA deg forward-down from the elbow (z ELZ, y 8.6), FL long, a flared sleeve cuff at the wrist
        fo = mb((10.0, 10.0, FL), (SX, 8.6, ELZ - FL / 2), MARBLE, 0.8)
        cuff = mb((11.4, 11.4, 2.6), (SX, 8.6, ELZ - FL + 1.1), MARBLE, 0.7)
        Fore = join([fo, cuff], 'Fore' + sd)
        rot(Fore, math.radians(-FA), 0, 0, (SX, 8.6, ELZ))
        set_origin(Fore, (SX, 8.6, ELZ)); parent(Fore, Arm)
        WY, WZ = 8.6 - FL * math.sin(math.radians(FA)), ELZ - FL * math.cos(math.radians(FA))
        # the hand hangs from the wrist, tipped 20 deg forward: palm 9 (x) x 4.4 (y) x 6.6 (z)
        hand = [mb((9.0, 4.4, 6.6), (SX, WY - 0.6, WZ - 3.4), MARBLE, 0.7)]
        Hand = join(hand, 'Hand' + sd); set_origin(Hand, (SX, WY, WZ)); parent(Hand, Fore)
        # four fingers: knuckles along the palm's bottom edge (z WZ - 6.7); 0 = index (next to the body / thumb side)
        for fi in range(4):
            fx = SX - sx * (-3.3 + fi * 2.2)                       # index nearest the body (inner side = toward x 0)
            fx = SX + (-sx) * 3.3 + sx * fi * 2.2
            kz = WZ - 6.7
            f1 = mb((2.0, 2.4, 3.4), (fx, WY - 0.6, kz - 1.7), MARBLE, 0.5)
            F1 = join([f1], 'Fing%s%d' % (sd, fi)); set_origin(F1, (fx, WY - 0.6, kz)); parent(F1, Hand)
            f2 = mb((1.9, 2.3, 3.4), (fx, WY - 0.6, kz - 3.4 - 1.7), MARBLE, 0.6)
            Tip = join([f2], 'Tip%s%d' % (sd, fi)); set_origin(Tip, (fx, WY - 0.6, kz - 3.4)); parent(Tip, F1)
        th = mb((2.2, 2.4, 4.6), (SX - sx * 5.4, WY - 1.6, WZ - 3.0), MARBLE, 0.5)
        rot(th, 0, sx * math.radians(18), 0, (SX - sx * 4.4, WY - 1.6, WZ - 1.0))
        Th = join([th], 'Thumb' + sd); set_origin(Th, (SX - sx * 4.4, WY - 1.6, WZ - 1.0)); parent(Th, Hand)
        arms[sd] = Arm
    # empties
    node_empty('CrownTip', crown_tip); node_empty('JewelC', (0, 8.5 - BO - 1.2, 78.4)); node_empty('Chest', (0, 0.6, 44.0))
    node_empty('HemFront', (0, 0, 0)); node_empty('TrainBack', (0, 30.6, 0))
    out = os.path.join(OUT, 't21_king_%s.glb' % variant)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=False, export_yup=True)
    # report: every vertex of the crown + jewel (three frame: x, y = z_b, f = -y_b = forward), for the meet computation
    dg = bpy.context.evaluated_depsgraph_get(); tris = 0; P = []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH': continue
        me = o.evaluated_get(dg).to_mesh(); tris += sum(len(p.vertices) - 2 for p in me.polygons)
        if o.name in ('Crown', 'Jewel', 'Head'):
            for v in me.vertices:
                w = o.matrix_world @ v.co; P.append((o.name, round(w.x, 3), round(w.z, 3), round(-w.y, 3)))
    print('exported', out, 'tris', tris, 'crown tip', crown_tip)
    return P

if __name__ == '__main__':
    rep = {}
    for v in ('a', 'b'):
        P = build(v); rep[v] = P
    json.dump(rep, open('/tmp/claude-0/s/949951425115/scratchpad/s21push/design/king_verts.json', 'w'))
