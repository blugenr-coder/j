# #20 "I Was Too Big For The Door": THE STOMPER (threat part: the rigged model; web/story/m20/stompers20.js animates it).
# A walking boulder: chunky grey rock blocks (an R6-like box rig scaled up: a boulder torso, long block arms, short thick legs with a
# knee, three-toed block feet, a small block head sunk into the shoulders: two slanted crack EYES on its front and a horizontal
# glowing CRACK MOUTH = the seam between the head block and a hinged JAW block, a glowing slab inside), ORANGE lava-glow cracks all
# over (an emissive map: at night only the cracks read). No teeth, no runes, no fire, no skin.
# SIZE: 25.9 m to the top of the head (= 3 x a 2-storey house; 11.6 x Daniel 2.23). Foot 5.6 x 7.6 with the toes: the print in the
# flattened house. The FIST: three three-segment fingers + a two-segment thumb round a tunnel ~1.1 x 0.7 m: an R6 kid
# (2.2 m) sits in it upright along the thumb axis, head + one arm out over the index finger (stompers20.js: SET.stompHold20).
# Blender Z-up, FRONT = -Y (three +Z). Origin = the ground under the hips. Every node's pivot is at its joint, rest rotations are
# identity (three: rotate the nodes, the rig in stompers20.js does 2-bone IK on arms + legs). Hierarchy (three.js node names):
#   Hips (y 6.6) > LegL/R (hip joint) > ShinL/R (knee, y 4.0) > FootL/R (ankle, y 1.7; the toes in front)
#   Hips > Torso (waist) > Head (neck, y 19.4) > Jaw (hinge at the back, y 21.45), Brow, MouthGlow (the slab behind the seam)
#   Torso > ArmL/R (shoulder, y 17.4) > ForeL/R (elbow, y 10.2) > HandL/R (wrist, y 5.0; the palm, the knuckle ridge) >
#     F{L,R}{0,1,2}a > ...b > ...c (the three fingers, a = the knuckle joint; 0 = the front / index finger next to the thumb) and
#     ThumbL/R > ThumbL/R2; GripL/R = an empty at the knuckle line (compat), CavityL/R = an empty at the fist's tunnel centre.
#   Finger + thumb segments hang straight down at rest (an open hand); curl = rotation about the hand's front-back axis (three z):
#   sign = -sx (sx = +1 for the R hand at +x): ROTATION z = -sx * angle bends the finger toward the palm side (the body midline).
# Materials: 'StompRock' (grey rock, crack lines in the base map + an orange 'emissiveMap' on the cracks: the rig drives
#   emissiveIntensity = the slow pulse / the blaze), 'StompFace' (the head front: the two eye cracks), 'StompMouth' (the mouth slab:
#   pure emissive orange-yellow; the rig drives it up on line 26 as he lifts Kyle toward it).
# Run: python3 src/models/t20_stomper.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
import houses as HK
import math

rng = np.random.default_rng(2020)

def crack_maps(n=512, seed=3, nc=7, face=False):
    """base colour (grey rock + dark crack lines) and emissive (orange cracks with a soft glow), as float RGB arrays.
    Cracks are lightning-like: a mean heading with a small random walk + short branches (no curly arcs)."""
    r = np.random.default_rng(seed)
    base = HK.stone_tex((0.37, 0.37, 0.38), seed, n=n, cells=9)
    base = 0.6 * base + 0.4 * np.array([0.35, 0.35, 0.36]) * (1 + 0.1 * HK.pn(n, n, 20, 20, seed + 2))[..., None]
    base = base * (0.9 + 0.14 * HK.pn(n, n, 6, 6, seed + 5)[..., None])
    img = Image.new('L', (n, n), 0); d = ImageDraw.Draw(img)
    def jag(p, ang, L, w, depth=0):
        pts = [p]; a0 = ang
        for k in range(int(L / 9)):
            ang = a0 + 0.55 * (ang - a0) + r.normal(0, 0.32)          # wander round the mean heading (never curls back)
            p = (p[0] + 9 * math.cos(ang), p[1] + 9 * math.sin(ang)); pts.append(p)
            if depth < 2 and r.random() < 0.035:
                jag(p, ang + r.choice([-1, 1]) * r.uniform(0.5, 1.0), L * r.uniform(0.25, 0.45), max(2, w - 3), depth + 1)
        for dx in (-n, 0, n):
            for dy in (-n, 0, n):
                q = [(x + dx, y + dy) for x, y in pts]
                d.line(q, fill=255, width=w)
                for x, y in q[::3]: d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=255)
    if face:
        # the head front (UV 0..1 over the front face of the upper head block): two short slanted EYE cracks + hairline cracks
        def zig(x0, x1, y0, y1, amp, w, nseg):
            pts = [(x0 + (x1 - x0) * k / nseg, y0 + (y1 - y0) * k / nseg + (amp if k % 2 else -amp) * (0.6 + 0.4 * r.random())) for k in range(nseg + 1)]
            d.line(pts, fill=255, width=w)
            for k in range(nseg + 1): d.ellipse([pts[k][0] - w / 2, pts[k][1] - w / 2, pts[k][0] + w / 2, pts[k][1] + w / 2], fill=255)
        # TOP half (v 0.5..1) = the head block's front: two slanted EYE cracks (image y down: 27 % down) + hairline cracks
        for sx in (-1, 1):
            cx = n * (0.5 + sx * 0.22)
            zig(cx - n * 0.1, cx + n * 0.1, n * (0.27 - sx * 0.03), n * (0.27 + sx * 0.03), n * 0.012, int(n * 0.05), 3)
        for k in range(3): jag((r.uniform(0, n), r.uniform(0, n * 0.12)), r.uniform(1.2, 1.9), 60, 3)
        # BOTTOM half (v 0..0.5) = the jaw's front: the wide jagged MOUTH crack just under its top edge (no teeth: a crack)
        zig(n * 0.14, n * 0.86, n * 0.585, n * 0.585, n * 0.022, int(n * 0.045), 11)
        for k in range(3): jag((r.uniform(n * 0.2, n * 0.8), n * 0.62), r.uniform(1.3, 1.8), 50, 2)
    else:
        for k in range(nc): jag((r.uniform(0, n), r.uniform(0, n)), r.uniform(0, 6.28), r.uniform(260, 560), int(r.integers(6, 11)))
    mask = np.asarray(img, np.float32) / 255
    from PIL import ImageFilter
    glow = np.asarray(img.filter(ImageFilter.GaussianBlur(6 if not face else 10)), np.float32) / 255
    core = np.clip(mask * 1.0 + glow * 0.7, 0, 1)
    col = base * (1 - 0.85 * mask[..., None]) + np.array([0.09, 0.035, 0.02]) * mask[..., None]
    col = col * (1 - 0.25 * glow[..., None]) + np.array([0.5, 0.2, 0.05]) * (0.35 * glow)[..., None]
    em = np.stack([core * 1.0, core * 0.42 + mask * 0.25, core * 0.06], -1)
    return np.flipud(np.clip(col, 0, 1)).copy(), np.flipud(np.clip(em, 0, 1)).copy()

def emtex_mat(name, col, em, rough=0.9):
    m = HK.tmat(name, col, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = HK.image(name + '_em', em)
    nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.0
    return m

def rock(size, loc, m, bev=0.5, disp=0.35, sub=2, seed=0, uv=0.1, taper=None):
    """a lumpy boulder block: bevelled box (optionally tapered toward its bottom: taper = (x, y) scale at the bottom face),
    subdivided, displaced with noise (no two blocks alike)."""
    o = bx(size, loc, m, bev, 2)
    if taper:
        z0, z1 = loc[2] - size[2] / 2, loc[2] + size[2] / 2
        for v in o.data.vertices:
            k = min(1, max(0, (z1 - (v.co.z + o.location.z)) / (z1 - z0)))
            v.co.x *= 1 + (taper[0] - 1) * k; v.co.y *= 1 + (taper[1] - 1) * k
    md = o.modifiers.new('sd', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    tx = bpy.data.textures.new('n%d' % seed, 'CLOUDS'); tx.noise_scale = max(1.0, max(size) * 0.28); tx.noise_depth = 2
    dm = o.modifiers.new('dp', 'DISPLACE'); dm.texture = tx; dm.strength = disp; dm.mid_level = 0.5
    dm.texture_coords = 'GLOBAL'
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier='sd'); bpy.ops.object.modifier_apply(modifier='dp')
    uvp(o, uv); bpy.ops.object.shade_smooth()
    return o

def pivot(o, p): set_origin(o, p); return o

def build():
    reset()
    c, e = crack_maps(512, 3, nc=5)
    R = emtex_mat('StompRock', c, e)
    fc, fe = crack_maps(256, 9, face=True)
    F = emtex_mat('StompFace', fc, fe)
    MO = emat('StompMouth', (1.0, 0.5, 0.1), 1.0)
    HY = 6.6
    hips = node_empty('Hips', (0, 0, HY))
    # ---------------------------------------------------------------- legs (thigh + shin, a knee) + three-toed feet
    for sx, sd in ((-1, 'L'), (1, 'R')):
        x = sx * 4.3
        th = rock((4.7, 4.9, 3.9), (x, 0.2, 5.3), R, 0.8, 0.35, seed=10 + sx)          # thigh: z 3.35 .. 7.25 (into the torso)
        th.name = 'Leg' + sd; pivot(th, (x, 0.2, HY)); parent(th, hips)
        sh = rock((4.3, 4.5, 3.4), (x, 0.2, 2.75), R, 0.9, 0.3, seed=14 + sx)          # shin: z 1.05 .. 4.45 (the knee overlap)
        sh.name = 'Shin' + sd; pivot(sh, (x, 0.2, 4.0)); parent(sh, th)
        ft = [rock((5.6, 5.2, 1.8), (x, 0.6, 0.9), R, 0.5, 0.25, seed=20 + sx)]
        for k, dx in enumerate((-1.85, 0.0, 1.85)):
            ln = 2.6 if k == 1 else 2.2
            ft.append(rock((1.65, ln, 1.25), (x + dx, 0.6 - 2.6 - ln / 2 + 0.6, 0.63), R, 0.45, 0.15, sub=1, seed=30 + k + 3 * sx))
        foot = join(ft, 'Foot' + sd); pivot(foot, (x, 0.2, 1.7)); parent(foot, sh)
    # ---------------------------------------------------------------- torso (the boulder) + head + jaw
    tor = rock((15.0, 10.5, 13.4), (0, 0.4, HY + 6.3), R, 2.2, 1.1, seed=40)
    tor.name = 'Torso'; pivot(tor, (0, 0, HY)); parent(tor, hips)
    hump = [rock((5.5, 6.0, 3.6), (sx * 6.6, 0.6, HY + 11.6), R, 1.0, 0.5, sub=1, seed=50 + sx) for sx in (-1, 1)]
    hump.append(rock((9.0, 3.0, 2.2), (0, -4.6, HY + 2.2), R, 0.8, 0.4, sub=1, seed=55))
    hj = join(hump, 'TorsoChunks'); parent(hj, tor)
    # upper head block (the eyes on its front face) z 21.6 .. 25.6
    hd = bx((6.4, 5.6, 4.0), (0, -1.8, 23.6), R, 0.55, 2)
    md = hd.modifiers.new('sd', 'SUBSURF'); md.levels = 1
    bpy.ops.object.select_all(action='DESELECT'); hd.select_set(True); bpy.context.view_layer.objects.active = hd; bpy.ops.object.modifier_apply(modifier='sd')
    uvp(hd, 0.1)
    me = hd.data; me.materials.append(F)
    bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        if f.normal.y < -0.7:
            f.material_index = 1
            for l in f.loops: l[uvl].uv = ((l.vert.co.x + 3.2) / 6.4, 0.5 + 0.5 * (l.vert.co.z - 21.6) / 4.0)
    bm.to_mesh(me); bm.free(); bpy.ops.object.shade_smooth()
    hd.name = 'Head'; pivot(hd, (0, -1.2, 19.4)); parent(hd, tor)
    brow = rock((6.7, 1.3, 0.95), (0, -4.25, 24.85), R, 0.35, 0.12, sub=1, seed=60); brow.name = 'Brow'; parent(brow, hd)
    # the mouth: a glowing slab in the seam between the head and the jaw (the jaw hinges at the back: open = rotation x > 0 in three)
    mo = bx((4.6, 3.0, 0.5), (0, -1.1, 21.5), MO, 0.12, 1); mo.name = 'MouthGlow'; parent(mo, hd)   # hidden inside until the jaw opens
    jw = bx((6.1, 5.3, 2.3), (0, -1.75, 20.45), R, 0.45, 2)                               # z 19.3 .. 21.6: closed = no seam
    md = jw.modifiers.new('sd', 'SUBSURF'); md.levels = 1
    bpy.ops.object.select_all(action='DESELECT'); jw.select_set(True); bpy.context.view_layer.objects.active = jw; bpy.ops.object.modifier_apply(modifier='sd')
    uvp(jw, 0.1); me = jw.data; me.materials.append(F)
    bm = bmesh.new(); bm.from_mesh(me); uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        if f.normal.y < -0.7:
            f.material_index = 1
            for l in f.loops: l[uvl].uv = ((l.vert.co.x + 3.05) / 6.1, 0.5 * (l.vert.co.z - 19.3) / 2.3)
    bm.to_mesh(me); bm.free(); bpy.ops.object.shade_smooth()
    jw.name = 'Jaw'; pivot(jw, (0, 0.7, 21.5)); parent(jw, hd)
    # ---------------------------------------------------------------- arms (long, ape-like) + articulated three-finger hands
    WZ = 5.0
    for sx, sd in ((-1, 'L'), (1, 'R')):
        sh = (sx * 9.4, 0.0, 17.4)
        up = rock((4.6, 4.6, 7.6), (sx * 9.9, 0, 13.7), R, 0.8, 0.45, seed=70 + sx); up.name = 'Arm' + sd; pivot(up, sh); parent(up, tor)
        fo = rock((4.8, 4.8, 5.8), (sx * 10.05, 0, 7.6), R, 0.8, 0.4, seed=80 + sx, taper=(0.66, 0.7))
        fo.name = 'Fore' + sd; pivot(fo, (sx * 10.0, 0, 10.2)); parent(fo, up)
        # the hand frame: d = down (-Z), t = thumb / front (-Y), n = palm normal toward the midline (-sx X)
        W = Vector((sx * 10.1, 0, WZ))
        def P(dd, tt, aa): return (W.x - sx * aa, W.y - tt, W.z - dd)
        palm = [rock((2.0, 2.4, 2.6), P(1.25, 0, -0.6), R, 0.45, 0.12, sub=1, seed=90 + sx),           # the palm: a meaty block, its inner face at a 0.4
                rock((2.1, 2.5, 0.9), P(2.15, 0, -0.65), R, 0.35, 0.1, sub=1, seed=91 + sx)]           # the knuckle ridge
        hand = join(palm, 'Hand' + sd); pivot(hand, W); parent(hand, fo)
        g = node_empty('Grip' + sd, P(2.45, 0, 0.1)); parent(g, hand)
        # three fingers (0 = index, next to the thumb) of three segments; each segment's pivot at its top, hanging straight down
        for fi, tt in enumerate((0.76, 0.0, -0.76)):
            par = hand; dd = 2.45
            for si, (L, wv) in enumerate(((1.45, 0.74), (1.25, 0.72), (0.95, 0.68))):
                s = rock((0.78, wv, L + 0.12), P(dd + L / 2, tt, 0.05), R, 0.22, 0.05, sub=1, seed=100 + 10 * fi + si + (50 if sx > 0 else 0))
                s.name = 'F%s%d%s' % (sd, fi, 'abc'[si]); pivot(s, P(dd, tt, 0.05)); parent(s, par)
                par = s; dd += L
        # the thumb: hinged at the palm's front edge, palm side; two segments
        t1 = rock((0.72, 0.68, 1.35), P(1.0 + 0.62, 1.42, 0.35), R, 0.25, 0.06, sub=1, seed=130 + sx)
        t1.name = 'Thumb' + sd; pivot(t1, P(1.0, 1.42, 0.35)); parent(t1, hand)
        t2 = rock((0.66, 0.62, 1.0), P(1.0 + 1.25 + 0.45, 1.42, 0.35), R, 0.22, 0.05, sub=1, seed=134 + sx)
        t2.name = 'Thumb' + sd + '2'; pivot(t2, P(2.25, 1.42, 0.35)); parent(t2, t1)
        cv = node_empty('Cavity' + sd, P(1.75, 0, 0.95)); parent(cv, hand)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 't20_stomper.glb'), export_format='GLB', export_apply=False, export_yup=True)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('exported t20_stomper tris', tris)

if __name__ == '__main__':
    build()
