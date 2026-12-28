# s22 THE LONG MAN -> assets/t22_longman.glb   (python3 src/models/t22_longman.py)
# REDESIGN (fix list, "no buggy models"): the block-in boxes read as black PIPES (arms), a BAR (hand), a dark box (head) and a stick
# figure (flight wides). Same 29.2 m creature, same NODE CONTRACT, same joint pivots / 'len' / 'th' extras (the rig, every act pose and
# every measured clearance stay valid), but organic meshes:
#   - limbs are lofted ROUND tubes (16-20 sided rings) with a real radius profile: deltoid / biceps bulge -> thin above the elbow; a
#     bony elbow; forearm thick near the elbow -> a THIN flat wrist; thigh -> knee cap -> calf -> thin ankle. Long sinew / tendon ridges
#     are baked in (light rakes across them; the three material adds a fine fibrous grain + the cold rim, web/story/m22/longman22.js).
#   - a real HAND: a narrow wrist widening to the knuckles, 4 knuckle bumps + tendon ridges on the back, a thenar pad; each finger is 3
#     slender phalanges with swollen joints (visible segments) and a slightly POINTED, palm-curved tip that ends AT the tip node.
#     Finger blocks are never wider than the old ones (the rig's finger capsules = mesh bbox: clearances only grow).
#   - the torso: a pinched waist, a ribcage barrel with rib ridges, a sternum groove, a sloped trapezius, a hunched upper back with shoulder
#     blades, deltoid caps, a long sinewy neck.
#   - the head: a smooth tall EYELESS egg (crown wider, chin narrow), a shallow brow ridge over two faint hollows, nothing else.
# NODE CONTRACT (three.js rest pose = standing, facing -z; every limb hangs along its joint's -y):
#   Root > Hips > Spine > Chest > Neck > Head ;  Chest > ShoulderL/R > UpperArmL/R > ForeArmL/R > HandL/R > F1a..F4a{L,R} > F#b > F#c > F#tip
#   HandL/R > Thumb{L,R}a > Thumb{L,R}b ;  Hips > ThighL/R > ShinL/R > FootL/R.
# Every joint is an EMPTY at its pivot (the segment top; Spine / Chest / Neck pivot at their bottom and grow UP); its mesh is a child
# named '<joint>_m' whose origin is the segment centre (the QA's OBB of a segment = its mesh bounding box).
# glTF extras: every joint carries 'len' (segment length, m) and 'th' (the block-in's half thickness at its far end) -> three userData.
# F1 = the index finger, next to the thumb. Blender: Z up, the model's FRONT faces +Y (-> three -z), its LEFT is -X.
import bpy, bmesh, math, os
from mathutils import Vector
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')

bpy.ops.wm.read_factory_settings(use_empty=True)
def mkmat(name, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (0.0035, 0.0035, 0.0045, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0
    return m
M = mkmat('LongManBlack', 0.7); MH = mkmat('LongManHead', 0.45)
COL = bpy.data.collections.new('LongMan'); bpy.context.scene.collection.children.link(COL)

def empty(name, loc, parent, **extras):
    o = bpy.data.objects.new(name, None); o.empty_display_size = 0.3; COL.objects.link(o)
    o.parent = parent; o.location = loc
    for k, v in extras.items(): o[k] = v
    return o

def finish(name, bm, parent, loc, mat=None, sharp=None):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    if sharp:
        try: me.set_sharp_from_angle(angle=math.radians(sharp))
        except Exception: pass
    o = bpy.data.objects.new(name, me); COL.objects.link(o); o.parent = parent; o.location = loc
    me.materials.append(mat or M)
    return o

def lerp(a, b, u): return a + (b - a) * u
def smooth(e0, e1, x):
    u = min(1.0, max(0.0, (x - e0) / (e1 - e0))) if e1 != e0 else (1.0 if x >= e1 else 0.0); return u * u * (3 - 2 * u)
def bump(x, c, w): return math.exp(-((x - c) / w) ** 2)
def angd(a, b): d = (a - b + math.pi) % (2 * math.pi) - math.pi; return d

def prof_at(prof, t):
    """prof: [(t, rx, ry, ox, oy)] sorted by t; smooth (cosine) interpolation between keys."""
    if t <= prof[0][0]: return prof[0][1:]
    for a, b in zip(prof, prof[1:]):
        if t <= b[0]:
            u = (t - a[0]) / (b[0] - a[0]); u = 0.5 - 0.5 * math.cos(math.pi * u)
            return tuple(lerp(x, y, u) for x, y in zip(a[1:], b[1:]))
    return prof[-1][1:]

def tube(bm, z0, z1, prof, ridges=(), n=16, rings=24, grain=0.0, seed=0.0, cap0=True, cap1=True):
    """A lofted round tube from z0 (t=0) to z1 (t=1). prof keys (t, rx, ry[, ox, oy]); ridges: (theta, t0, t1, amp, width) with theta
    measured from +X towards +Y (+Y = the front); amp relative to the radius. grain: a faint fibrous ripple (relative)."""
    P = [(k + (0.0, 0.0)) if len(k) == 3 else k for k in prof]
    ts = sorted(set([i / rings for i in range(rings + 1)] + [k[0] for k in P]))
    allr = []
    for t in ts:
        rx, ry, ox, oy = prof_at(P, t); z = lerp(z0, z1, t); ring = []
        for i in range(n):
            th = 2 * math.pi * i / n; m = 1.0
            for (rt, a0, a1, amp, w) in ridges:
                env = smooth(a0, a0 + 0.12 * (a1 - a0) + 1e-4, t) * (1 - smooth(a1 - 0.18 * (a1 - a0) - 1e-4, a1, t))
                m += amp * env * bump(angd(th, rt), 0, w)
            if grain: m += grain * math.sin(th * 7 + seed + 3.1 * t) * math.sin(t * 17 + seed * 2 + th * 2)
            ring.append(bm.verts.new((ox + rx * m * math.cos(th), oy + ry * m * math.sin(th), z)))
        allr.append(ring)
    for a, c in zip(allr, allr[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], c[(i + 1) % n], c[i]))
    for ring, ok in ((allr[0], cap0), (allr[-1], cap1)):
        if not ok: continue
        cx = sum(v.co.x for v in ring) / n; cy = sum(v.co.y for v in ring) / n; cz = ring[0].co.z
        rx, ry = (max(v.co.x for v in ring) - min(v.co.x for v in ring)) / 2, (max(v.co.y for v in ring) - min(v.co.y for v in ring)) / 2
        dz = (1 if ring is allr[-1] else -1) * (1 if z1 > z0 else -1) * min(rx, ry) * 0.45   # a rounded dome cap, not a flat disc
        c = bm.verts.new((cx, cy, cz + dz))
        for i in range(n): bm.faces.new((ring[i], ring[(i + 1) % n], c))
    return allr

def blob(bm, c, r, sub=3, deform=None):
    """an ellipsoid (r = (rx, ry, rz)) at c; deform(v_local) -> v_local optional."""
    g = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    for v in g['verts']:
        p = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
        if deform: p = deform(p)
        v.co = p + Vector(c)

def joint(name, parent, loc, L, th, up=False):
    return empty(name, loc, parent, len=L, th=th)

def seg_mesh(j, name, L, prof, up=False, ridges=(), knob=None, endknob=None, n=16, rings=24, grain=0.012, seed=0.0, extra=None, mat=None, origin0=False):
    """the mesh of a joint: a tube from the pivot (t=0) to the far end (t=1). Hanging: pivot at local z +L/2 -> far end -L/2 (the mesh
    origin = the segment centre, the block-in's layout). knob = (rx, ry, rz[, ox, oy]) an ellipsoid at the pivot that fills the bend."""
    s = 1 if up else -1; z0, z1 = -s * L / 2, s * L / 2
    bm = bmesh.new(); tube(bm, z0, z1, prof, ridges=ridges, n=n, rings=rings, grain=grain, seed=seed)
    if knob: blob(bm, (knob[3] if len(knob) > 3 else 0, knob[4] if len(knob) > 4 else 0, z0), knob[:3], sub=2)
    if endknob: blob(bm, (0, 0, z1), endknob, sub=2)
    if extra: extra(bm, z0, z1)
    if origin0:   # the block-in kept this mesh's origin AT the pivot (Chest_m): same here
        for v in bm.verts: v.co.z += s * L / 2
        return finish(name + '_m', bm, j, (0, 0, 0), mat=mat)
    return finish(name + '_m', bm, j, (0, 0, s * L / 2), mat=mat)

FRONT, BACK, LEFTX, RIGHTX = math.pi / 2, -math.pi / 2, math.pi, 0.0

# ======================================================================================================================= TORSO
root = empty('Root', (0, 0, 0), None)
hips = empty('Hips', (0, 0, 15.4), root)
# pelvis: a narrow bony basin; hip-joint balls under the thigh pivots (x +-0.75, z -0.3)
bm = bmesh.new()
tube(bm, -0.85, 0.75, [(0, 0.55, 0.42), (0.35, 1.08, 0.6), (0.7, 1.12, 0.62, 0, -0.02), (1.0, 0.9, 0.55, 0, -0.02)],
     ridges=[(FRONT, 0.4, 1.0, -0.06, 0.35), (LEFTX, 0.45, 0.95, 0.07, 0.3), (RIGHTX, 0.45, 0.95, 0.07, 0.3)], n=20, rings=10)
for sx in (-1, 1): blob(bm, (sx * 0.75, 0, -0.3), (0.6, 0.58, 0.6), sub=2)
finish('Pelvis_m', bm, hips, (0, 0, 0))

spine = joint('Spine', hips, (0, 0, 0.4), 4.2, 0.525, up=True)
# the waist: pinched thin (creepy), widening into the ribcage; a spine groove at the back, a belly hollow at the front
seg_mesh(spine, 'Spine', 4.2, [(0, 0.9, 0.58), (0.35, 0.66, 0.46, 0, -0.02), (0.7, 0.86, 0.56, 0, 0.0), (1.0, 1.18, 0.68, 0, 0.02)], up=True,
         ridges=[(BACK, 0.0, 1.0, -0.07, 0.22), (FRONT, 0.1, 0.8, -0.04, 0.5), (FRONT + 0.55, 0.15, 0.75, 0.05, 0.2), (FRONT - 0.55, 0.15, 0.75, 0.05, 0.2)],
         knob=(0.7, 0.52, 0.55), n=20, rings=18, seed=1.0)

chest = joint('Chest', spine, (0, 0, 4.2), 4.6, 0.6, up=True)
def chest_extra(bm, z0, z1):
    # shoulder blades at the hunched back; a sloped trapezius from the neck down to each shoulder (a coat-hanger shoulder line)
    for sx in (-1, 1):
        blob(bm, (sx * 0.92, -0.66, z0 + 3.3), (0.66, 0.3, 1.0), sub=3)                                  # shoulder blade
        a = -math.atan2(4.55 - 4.12, 1.2) * sx                                                               # trapezius: ONE long soft wedge down the slope
        def rot(p, a=a): return Vector((p.x * math.cos(a) - p.z * math.sin(a), p.y * (1.0 - 0.12 * abs(p.x) / 0.85), p.x * math.sin(a) + p.z * math.cos(a)))
        blob(bm, (sx * 0.95, -0.08, z0 + 4.32), (0.85, 0.52, 0.36), sub=3, deform=rot)
ribs = [(FRONT + d, 0.16 + 0.095 * i, 0.16 + 0.095 * i + 0.055, 0.04, 1.05) for i in range(5) for d in (0.0,)]
seg_mesh(chest, 'Chest', 4.6,
         [(0, 1.2, 0.72, 0, 0.02), (0.3, 1.46, 0.9, 0, 0.04), (0.55, 1.6, 0.98, 0, 0.0), (0.8, 1.64, 0.92, 0, -0.08), (0.9, 1.64, 0.8, 0, -0.1), (1.0, 0.72, 0.55, 0, -0.08)],
         up=True, n=24, rings=30, seed=2.0, grain=0.006,
         ridges=[(FRONT, 0.1, 0.92, -0.05, 0.16)] + ribs + [(BACK, 0.0, 0.95, -0.06, 0.2)],
         knob=(0.75, 0.55, 0.6), extra=chest_extra, origin0=True)

neck = joint('Neck', chest, (0, 0, 4.6), 1.7, 0.28, up=True)
seg_mesh(neck, 'Neck', 1.7, [(0, 0.55, 0.5, 0, -0.06), (0.35, 0.4, 0.38, 0, -0.01), (1.0, 0.37, 0.37, 0, 0.03)], up=True, n=18, rings=12, seed=3.0,
         ridges=[(FRONT + 0.7, 0.0, 1.0, 0.13, 0.25), (FRONT - 0.7, 0.0, 1.0, 0.13, 0.25), (FRONT, 0.2, 0.7, 0.06, 0.2), (BACK, 0.0, 1.0, -0.06, 0.4)], knob=(0.5, 0.45, 0.35))

head = empty('Head', (0, 0, 1.6), neck, len=3.0, th=1.05)
# the eyeless head: a tall egg (crown wide, chin narrow), front a little flatter; a shallow brow ridge across the front over two faint
# hollows (no eyes); nothing else. Centre at local (0, 0, 1.45) like the block-in (poseHeadAt aims this point).
def head_def(p):
    x, y, z = p.x, p.y, p.z            # unit-ish ellipsoid scaled: x +-0.9, y +-1.08, z +-1.5
    zn = z / 1.5
    w = 1.0 + 0.1 * zn - 0.2 * max(0.0, -zn) ** 1.6       # crown wider, the jaw / chin narrowing
    x *= w; y *= (1.0 + 0.05 * zn - 0.1 * max(0.0, -zn) ** 1.5)
    if y > 0:                                             # the face: a flatter front + the brow ridge + two shallow hollows
        y *= 0.93
        fz = bump(z, 0.32, 0.16) * (1 - smooth(0.5, 0.9, abs(x)))   # brow ridge band
        y += 0.1 * fz * smooth(0.55, 1.0, y / 1.0)
        for sx in (-1, 1):
            y -= 0.1 * bump(x, sx * 0.36, 0.2) * bump(z, -0.02, 0.2) * smooth(0.5, 1.0, y / 1.0)
    return Vector((x, y, z))
bm = bmesh.new(); blob(bm, (0, 0, 0), (0.9, 1.08, 1.5), sub=5, deform=head_def)
finish('Head_m', bm, head, (0, 0, 1.45), mat=MH)
knobH = bmesh.new(); blob(knobH, (0, 0, 0), (0.4, 0.4, 0.4), sub=2); finish('HeadJoint_m', knobH, head, (0, 0, 0.05))

# ======================================================================================================================= ARMS / HANDS
for S, sx in (('L', -1), ('R', 1)):
    sh = empty('Shoulder' + S, (sx * 1.75, 0, 4.15), chest, len=0.8, th=0.4)
    # the deltoid: a long soft cap that flows from the shoulder top down into the upper arm (no ball joint)
    bm = bmesh.new(); blob(bm, (-sx * 0.02, 0.0, -0.3), (0.6, 0.62, 1.0), sub=3,
                           deform=lambda p: Vector((p.x * (1.0 - 0.25 * max(0.0, -p.z / 0.95)), p.y * (1.0 - 0.2 * max(0.0, -p.z / 0.95)), p.z)))
    finish('Shoulder' + S + '_m', bm, sh, (sx * 0.05, 0, 0))   # origin as the block-in's
    OUTX = RIGHTX if sx > 0 else LEFTX
    # upper arm: a deltoid / biceps bulge high, triceps at the back, thinning to a bony knee of the elbow
    ua = joint('UpperArm' + S, sh, (0, 0, 0), 8.6, 0.25)
    seg_mesh(ua, 'UpperArm' + S, 8.6, [(0, 0.52, 0.52), (0.12, 0.52, 0.55), (0.3, 0.47, 0.51, 0, 0.02), (0.62, 0.33, 0.36), (0.9, 0.26, 0.28), (1.0, 0.28, 0.29)],
             ridges=[(FRONT, 0.1, 0.6, 0.11, 0.5), (BACK, 0.06, 0.55, 0.1, 0.55), (OUTX, 0.0, 0.3, 0.06, 0.5), (FRONT + 0.9, 0.3, 0.95, 0.07, 0.18), (BACK - 0.9, 0.35, 0.95, 0.07, 0.18)],
             knob=(0.5, 0.5, 0.5), n=20, rings=26, seed=4.0 + sx)
    # forearm: muscle near the elbow, then long tendons down to a THIN, flat wrist; the elbow knob is bony (a little spur at the back)
    fa = joint('ForeArm' + S, ua, (0, 0, -8.6), 8.4, 0.2)
    def fa_extra(bm, z0, z1): blob(bm, (0, -0.15, z0 + 0.05), (0.21, 0.23, 0.27), sub=2)
    seg_mesh(fa, 'ForeArm' + S, 8.4, [(0, 0.3, 0.31), (0.13, 0.43, 0.38), (0.3, 0.38, 0.33), (0.6, 0.25, 0.21), (0.88, 0.16, 0.125), (1.0, 0.155, 0.12)],
             ridges=[(FRONT, 0.4, 1.0, 0.1, 0.22), (FRONT + 0.6, 0.45, 1.0, 0.1, 0.2), (FRONT - 0.6, 0.45, 1.0, 0.08, 0.2), (BACK, 0.35, 1.0, 0.08, 0.3),
                     (OUTX, 0.05, 0.45, 0.1, 0.5)],
             knob=(0.3, 0.31, 0.32), n=20, rings=28, seed=6.0 + sx, extra=fa_extra)
    # the hand: palm 1.5 long from the wrist pivot to the knuckle line (fingers at z -1.5, x = sx * (0.47 - k * 0.313)); the back of
    # the hand is -Y, the palm +Y (the hands hang palms forward). Narrow at the wrist -> wide at the knuckles; a domed back with four
    # tendons running out to low knuckle ridges, a thenar pad at the thumb, a heel pad. Thickness <= 0.36 (the rig's palm capsule r 0.17).
    hd = empty('Hand' + S, (0, 0, -8.4), fa, len=1.5, th=0.17)
    bm = bmesh.new()
    tube(bm, 0.78, -0.82, [(0, 0.165, 0.125), (0.15, 0.27, 0.14), (0.45, 0.48, 0.145, sx * 0.02, -0.01), (0.8, 0.58, 0.135, 0, -0.01), (0.94, 0.58, 0.13), (1.0, 0.5, 0.1)],
         ridges=[(BACK + d, 0.12, 0.98, 0.11, 0.1) for d in (-0.72, -0.24, 0.24, 0.72)] + [(BACK, 0.2, 0.9, 0.08, 0.9)], n=32, rings=20, seed=8.0, grain=0.0)
    for k in range(4):
        x = sx * (0.47 - k * 0.313); blob(bm, (x, -0.035, -0.7), (0.115, 0.1, 0.14), sub=2)                # knuckles (low, merged into the palm)
    blob(bm, (sx * 0.33, 0.07, 0.12), (0.2, 0.095, 0.4), sub=2)                                             # thenar pad (thumb side)
    blob(bm, (-sx * 0.3, 0.06, 0.2), (0.16, 0.08, 0.36), sub=2)                                             # heel pad
    finish('Hand' + S + '_m', bm, hd, (0, 0, -0.75))
    for k in range(4):
        sc = 0.88 if k in (0, 3) else 1.0
        La, Lb, Lc = 1.45 * sc, 1.3 * sc, 1.15 * sc
        x = sx * (0.47 - k * 0.313)   # F1 (index) on the thumb side
        sd = 9.0 + k * 1.7 + sx
        # slender phalanges with swollen joints; 'th' = the block-in's (unchanged), the mesh never wider than the old block
        # each phalanx: a thin bony shaft between two swollen joints with a crease AT the joint (the knob there is smaller than both
        # swellings) and a knuckle bump on the back (-Y) of every joint head -> the segments read even on a straight finger
        def kn(bm, z0, z1, r=0.07): blob(bm, (0, -0.045, z1 + (0.03 if z1 > z0 else -0.03) * 0), (r, 0.055, r * 1.2), sub=2)
        f_a = joint(f'F{k + 1}a{S}', hd, (x, 0, -1.5), La, 0.11)
        seg_mesh(f_a, f'F{k + 1}a{S}', La, [(0, 0.1, 0.094), (0.07, 0.106, 0.1), (0.22, 0.09, 0.084), (0.55, 0.074, 0.069), (0.84, 0.094, 0.088), (0.95, 0.09, 0.084), (1.0, 0.078, 0.074)],
                 ridges=[(BACK, 0.1, 0.9, 0.1, 0.35)], knob=(0.108, 0.1, 0.1), n=16, rings=16, grain=0.0, seed=sd, extra=lambda bm, z0, z1: kn(bm, z0, z1 + 0.06, 0.072))
        f_b = joint(f'F{k + 1}b{S}', f_a, (0, 0, -La), Lb, 0.095)
        seg_mesh(f_b, f'F{k + 1}b{S}', Lb, [(0, 0.08, 0.076), (0.07, 0.094, 0.088), (0.22, 0.08, 0.075), (0.55, 0.066, 0.062), (0.84, 0.084, 0.079), (0.95, 0.08, 0.075), (1.0, 0.07, 0.066)],
                 ridges=[(BACK, 0.1, 0.9, 0.1, 0.35)], knob=(0.078, 0.074, 0.08), n=16, rings=16, grain=0.0, seed=sd + 0.5, extra=lambda bm, z0, z1: kn(bm, z0, z1 + 0.055, 0.064))
        # the last phalanx: thin, then a long slightly pointed tip that curls a touch to the palm side and ends AT the tip node
        f_c = joint(f'F{k + 1}c{S}', f_b, (0, 0, -Lb), Lc, 0.06)
        seg_mesh(f_c, f'F{k + 1}c{S}', Lc, [(0, 0.072, 0.068), (0.07, 0.083, 0.078), (0.24, 0.07, 0.066), (0.5, 0.062, 0.058, 0, 0.004), (0.75, 0.05, 0.046, 0, 0.012), (0.92, 0.025, 0.023, 0, 0.022), (1.0, 0.007, 0.007, 0, 0.026)],
                 knob=(0.07, 0.066, 0.072), n=16, rings=18, grain=0.0, seed=sd + 1.0)
        empty(f'F{k + 1}tip{S}', (0, 0, -Lc), f_c)
    ta = joint('Thumb' + S + 'a', hd, (sx * 0.62, 0.12, -0.5), 1.0, 0.115)
    seg_mesh(ta, 'Thumb' + S + 'a', 1.0, [(0, 0.13, 0.12), (0.5, 0.1, 0.092), (1.0, 0.104, 0.096)], ridges=[(BACK, 0.1, 0.9, 0.1, 0.4)], knob=(0.14, 0.13, 0.14), n=14, rings=10, grain=0.0)
    tb = joint('Thumb' + S + 'b', ta, (0, 0, -1.0), 0.9, 0.07)
    seg_mesh(tb, 'Thumb' + S + 'b', 0.9, [(0, 0.1, 0.094), (0.35, 0.085, 0.08), (0.7, 0.062, 0.058, 0, 0.01), (0.92, 0.028, 0.026, 0, 0.02), (1.0, 0.01, 0.01, 0, 0.024)],
             knob=(0.108, 0.104, 0.104), n=14, rings=12, grain=0.0)

    # ======================================================================================================== LEGS
    th_ = joint('Thigh' + S, hips, (sx * 0.75, 0, -0.3), 7.4, 0.32)
    seg_mesh(th_, 'Thigh' + S, 7.4, [(0, 0.62, 0.62), (0.18, 0.64, 0.68, 0, 0.03), (0.55, 0.47, 0.52, 0, 0.02), (0.9, 0.32, 0.34), (1.0, 0.33, 0.35)],
             ridges=[(FRONT, 0.1, 0.8, 0.08, 0.5), (OUTX, 0.1, 0.9, 0.05, 0.35), (BACK, 0.15, 0.7, 0.06, 0.5)], knob=(0.6, 0.6, 0.6), n=18, rings=24, seed=12.0 + sx)
    sn = joint('Shin' + S, th_, (0, 0, -7.4), 7.2, 0.25)
    def sn_extra(bm, z0, z1): blob(bm, (0, 0.22, z0 - 0.05), (0.24, 0.16, 0.3), sub=2)                     # the knee cap (front)
    seg_mesh(sn, 'Shin' + S, 7.2, [(0, 0.34, 0.34), (0.16, 0.41, 0.5, 0, -0.08), (0.35, 0.36, 0.44, 0, -0.06), (0.75, 0.22, 0.23), (1.0, 0.17, 0.18)],
             ridges=[(FRONT, 0.05, 0.95, 0.09, 0.16), (BACK, 0.08, 0.5, 0.08, 0.6), (BACK, 0.6, 1.0, 0.1, 0.25)], knob=(0.36, 0.36, 0.38), n=18, rings=24, seed=14.0 + sx, extra=sn_extra)
    ft = empty('Foot' + S, (0, 0, -7.2), sn, len=0.5, th=0.25)
    # the foot: long and thin, a bony raised instep, a long pointed toe (+Y forward); sole flat at z -0.5 (ankle 0.5 above the ground)
    bm = bmesh.new(); prof = [(-0.5, 0.42, 0.42), (-0.2, 0.62, 0.5), (0.45, 0.66, 0.4), (1.1, 0.56, 0.3), (1.65, 0.38, 0.2), (2.0, 0.16, 0.12), (2.12, 0.04, 0.07)]
    rings = []; nn = 12
    for y, w, h in prof:
        rg = []
        for i in range(nn):
            a = 2 * math.pi * i / nn; cx, cz = math.cos(a), math.sin(a)
            zz = -0.5 + h * (0.5 + 0.5 * cz) if cz > 0 else -0.5 + h * 0.5 * (1 + cz) ** 0.25 * 0.5 + 0.0   # flat-ish sole
            zz = max(-0.5, zz)
            rg.append(bm.verts.new((w / 2 * cx, y, zz)))
        rings.append(rg)
    for a, c in zip(rings, rings[1:]):
        for i in range(nn): bm.faces.new((a[i], a[(i + 1) % nn], c[(i + 1) % nn], c[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    blob(bm, (0, 0, 0.0), (0.24, 0.26, 0.34), sub=2)                                                        # ankle bone
    for sxx in (-1, 1): blob(bm, (sxx * 0.17, 0.0, -0.1), (0.08, 0.1, 0.1), sub=1)                        # malleoli
    finish('Foot' + S + '_m', bm, ft, (0, 0, 0))

# bounds check (head top 29.2)
bpy.context.view_layer.update()
zs = [(o.matrix_world @ Vector(c)).z for o in COL.objects if o.type == 'MESH' for c in o.bound_box]
print('LongMan bounds z', round(min(zs), 3), round(max(zs), 3), 'meshes', sum(1 for o in COL.objects if o.type == 'MESH'),
      'tris', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in COL.objects if o.type == 'MESH'))
for o in COL.objects:
    if o.type == 'MESH' and (o.name.startswith('F1') or o.name.startswith('Thumb')) and o.name.endswith('R_m') or o.name in ('ThumbRa_m', 'ThumbRb_m'):
        bb = [Vector(c) for c in o.bound_box]; print('bbox', o.name, round(max(v.x for v in bb) - min(v.x for v in bb), 3), round(max(v.y for v in bb) - min(v.y for v in bb), 3))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 't22_longman.glb'), export_format='GLB', export_apply=True, export_extras=True, export_yup=True)
print('exported t22_longman')
