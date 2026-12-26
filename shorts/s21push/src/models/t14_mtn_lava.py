# #14 "Never Climb the Mountain": LAVA FRONTS, CRUST, SMOKE (REDO_PLAN V3 / V9, audit L25 / L26 / L31 / L33 / L34).
# -> assets/t14_mtn_lava.glb. Replaces the hard-edged hemisphere "dome decal" front and the sprite smoke.
#   front_adv / front_slow / front_stop   the river's lobed FRONT in 3 states (advancing: hot toes, a thin crust rim; slowing:
#            crust plates closing over the top; stopped: a cooled black ropy crust with a few dull glowing seams). Unit frame
#            (three coords): x across -1..1 (the river's half width), z along the flow, the NOSE at z +1 (toes reach ~1.08), the
#            tail runs back to z -1.7 under the river ribbon, y 0..~1 (scaled by the rig). Materials: 'LavaMolten' (the loader
#            puts the animated lava shader on it), 'LavaCrust' (dark plates, glowing cracks: EMISSION map), 'LavaCool' (cooled).
#   crust_plate   one floating crust plate (~1 x 0.8, 0.14 thick) for the river (instanced, drifting with the flow)
#   plume         the eruption column's ash billows: a 100-high cauliflower column (base r ~10, head r ~40), origin at the vent
#   puff_a/b/c    small billow clusters (r ~1) for steam / smoke wisps
# Run: cd /home/user/j/shorts/s14 && python3 src/models/t14_mtn_lava.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_mtn_kit import *

T = lambda x, y, z: (x, -z, y)            # three -> Blender

def lobe_balls(R, state):
    B = []
    # the body: a tongue of ellipsoids along the flow
    for k in range(8):
        z = -1.7 + k * 0.3; B.append((*T(0, 0.0, z), 1.0, (1.0, 0.6, 0.62)))
    for x in (-0.55, 0.0, 0.55): B.append((*T(x, 0.0, 0.35), 0.6, (1.0, 0.7, 1.0)))   # the shoulder that joins the toes to the body
    # the toes along the front (state: advancing = big separate toes, stopped = merged, fatter)
    nt = {'adv': 5, 'slow': 5, 'stop': 4}[state]
    for k in range(nt):
        x = -0.78 + 1.56 * k / (nt - 1) + (R.random() - 0.5) * 0.12
        zf = 0.55 + 0.32 * (1 - abs(x)) + (R.random() - 0.5) * 0.12
        r = 0.42 + 0.12 * R.random() + (0.08 if state == 'stop' else 0)
        B.append((*T(x, 0.0, zf), r, (1.0, 0.75, 1.0)))
    # side lobes (the flow spreading at its banks)
    for s in (-1, 1): B.append((*T(s * 0.82, 0.0, -0.3), 0.5, (1.0, 0.7, 1.4)))
    return B

def wrinkle(o, amp, freq, seed):
    """ropy surface: displace verts along their normal by a banded pattern across the flow"""
    R = np.random.default_rng(seed); ph = R.random() * 6
    me = o.data; me.calc_loop_triangles()
    for v in me.vertices:
        p = v.co; band = math.sin((-p.y) * freq + math.sin(p.x * 2.3 + ph) * 1.4)   # bands curve with the flow (Blender -y = forward)
        v.co += v.normal * amp * band * max(0.0, min(1.0, p.z * 3))

def flatten(o):
    for v in o.data.vertices:
        if v.co.z < 0.0: v.co.z = 0.0
        v.co.z *= 1.0

def assign(o, mats, state, R):
    me = o.data
    for m in mats: me.materials.append(m)
    n_rng = np.random.default_rng(5)
    for p in me.polygons:
        n = p.normal; c = p.center
        up = n.z
        if state == 'adv': molten = up > 0.55 and c.z > 0.25
        elif state == 'slow': molten = up > 0.8 and c.z > 0.4 and abs(c.x) < 0.75 and (math.sin(c.x * 5.1) * math.sin(c.y * 4.3) > -0.35)
        else: molten = up > 0.9 and c.z > 0.5 and abs(math.sin(c.x * 7.3 + c.y * 3.1)) < 0.12   # thin dull seams
        p.material_index = 0 if molten else (1 if state != 'stop' else 2)
    # UVs: planar top-down (crust plates follow the world-ish frame)
    bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for l in f.loops: l[uv].uv = (l.vert.co.x * 2.2, l.vert.co.y * 2.2 + l.vert.co.z * 1.2)
    bm.to_mesh(me); bm.free()

def tex_crust(n=256, seed=61, glow=1.0, cool=False):
    d1, d2 = voronoi(n, 6, seed); g = d2 - d1; nz = fbm(n, seed + 2)
    ridge = sm(0.0, 0.5, d1)                                                             # plates domed in their middle
    base = np.array([0.10, 0.06, 0.05]) if not cool else np.array([0.11, 0.10, 0.10])
    col = base[None, None] * (0.6 + 0.6 * nz[..., None]) * (0.75 + 0.4 * ridge[..., None])
    crack = sm(0.09, 0.0, g)
    col *= (1 - 0.5 * crack)[..., None]
    em = np.zeros((n, n, 3))
    if cool: em += np.array([0.5, 0.07, 0.0]) * (sm(0.035, 0.0, g) * (fbm(n, seed + 5, (4, 8)) > 0.55))[..., None]
    else: em += np.array([1.0, 0.36, 0.05]) * sm(0.06, 0.0, g)[..., None] * glow + np.array([0.5, 0.06, 0]) * (sm(0.18, 0.0, g) * 0.6)[..., None] * glow
    return col, np.clip(em, 0, 1)

# (redo14r2) THE STOPPED FRONT, remodelled (it read as a smooth brown lobe with pill-shaped toes, lines 33-34 / review M8):
# a real flow front: the hot core (glowing red-orange, only seen through the cracks), CHUNKY BLACK CRUST PLATES laid over it with
# gaps (the glowing cracks), a RAISED ROUNDED EDGE (a levee ridge along the nose and the sides) whose plates are TORN (tilted up,
# split, some standing on edge), fallen crust blocks at its foot and a few small glowing DRIPS oozing out under the toe.
def tex_plate(n=256, seed=81, side=False):
    nz = fbm(n, seed); nz2 = fbm(n, seed + 3, (16, 32, 64)); d1, d2 = voronoi(n, 5, seed + 7); g = d2 - d1
    base = np.array([0.055, 0.048, 0.046]) if not side else np.array([0.045, 0.034, 0.03])
    col = base[None, None] * (0.55 + 0.7 * nz[..., None]) * (0.8 + 0.4 * nz2[..., None])
    ves = (nz2 > 0.68).astype(float) * 0.5                                    # vesicles (pitted basalt)
    col *= (1 - 0.5 * ves)[..., None]
    col *= (1 - 0.45 * sm(0.05, 0.0, g))[..., None]                            # hairline cracks in each plate
    em = np.zeros((n, n, 3))
    if side:   # the plate's edges face the hot cracks: they glow dull red-orange (mottled)
        em += np.array([1.0, 0.2, 0.02])[None, None] * (0.35 + 0.65 * sm(0.3, 0.7, nz))[..., None]
    else:
        em += np.array([0.9, 0.14, 0.0]) * (sm(0.03, 0.0, g) * (nz > 0.5))[..., None] * 0.6
    return np.clip(col, 0, 1), np.clip(em, 0, 1)

def tex_core(n=512, seed=91):
    """the stopped front's skin between / under the plates: dark chilled crust broken by a network of glowing cracks (bright
    orange core lines, a red falloff), some cracks wide (the plates pulled apart), some hairline"""
    d1, d2 = voronoi(n, 6, seed); g = d2 - d1; nz = fbm(n, seed + 1); nz2 = fbm(n, seed + 5, (8, 16, 32))
    w = 0.035 + 0.07 * sm(0.4, 0.8, nz)                                          # the crack width varies along the network
    core = sm(w, 0.0, g); halo = sm(w * 4.0, 0.0, g)
    col = np.array([0.07, 0.05, 0.045])[None, None] * (0.6 + 0.6 * nz2[..., None])
    col = col * (1 - 0.5 * halo[..., None]) + np.array([0.4, 0.07, 0.01]) * core[..., None]
    em = np.array([1.0, 0.24, 0.02])[None, None] * core[..., None] + np.array([0.55, 0.05, 0.0])[None, None] * (halo * 0.45)[..., None]
    em *= (0.55 + 0.45 * sm(0.3, 0.7, nz2))[..., None]
    return np.clip(col, 0, 1), np.clip(em, 0, 1)

def build_stop(R, M):
    from mathutils.bvhtree import BVHTree
    from mathutils import Matrix, Quaternion
    rr = np.random.default_rng(1414)
    # built in a WORLD-PROPORTIONED frame (x across +-AX, z along -1.7 .. ~1.1) and squeezed to the rig's unit frame (x +-1) at the
    # end: the rig stretches the lobe ~AX x wider than long (the street's width over LOBE_L), so round toes / square-ish plates
    # here stay round / square-ish in the street
    AX = 1.6
    B = []
    for k in range(8):
        z = -1.7 + k * 0.3; hk = 0.32 + 0.3 * (k / 7)          # lower at the tail (under the river ribbon), a bulging front
        for x in (-1.45, -0.5, 0.5, 1.45): B.append((*T(x, 0.0, z), 0.72, (1.25, hk, 1.0)))
    nt = 6
    for k in range(nt):
        x = -1.85 + 3.7 * k / (nt - 1) + (rr.random() - 0.5) * 0.2; zf = 0.5 + 0.38 * (1 - abs(x) / AX) + (rr.random() - 0.5) * 0.12
        B.append((*T(x, 0.0, zf), 0.52 + 0.08 * rr.random(), (1.15, 0.72, 1.0)))
    # the levee: a rounded ridge round the outline (the sides + the nose), higher than the middle (the raised edge)
    def outline(f):   # f 0..1 along the outline: left side (tail -> nose), the nose arc, the right side (nose -> tail)
        if f < 0.25: g = f / 0.25; return -2.05, -1.6 + g * 1.9
        if f > 0.75: g = (f - 0.75) / 0.25; return 2.05, 0.3 - g * 1.9
        a = -math.pi / 2 + (f - 0.25) / 0.5 * math.pi; return 2.05 * math.sin(a), 0.3 + 0.72 * math.cos(a)
    for k in range(40):
        x, z = outline(k / 39); hz = max(0.0, min(1.0, (z + 0.9) / 1.2))   # the raised edge: full round the nose, dying out down the sides
        B.append((*T(x + (rr.random() - 0.5) * 0.08, 0.08 + 0.2 * hz + 0.05 * rr.random(), z), 0.3 + 0.08 * rr.random(), (1.0, 0.7 + 0.25 * hz, 1.0)))
    core = meta('front_stop', B, res=0.06, thresh=0.6); flatten(core)
    bpy.context.view_layer.objects.active = core; core.select_set(True); bpy.ops.object.shade_smooth(); core.select_set(False)
    core.data.materials.append(M['hot'])
    me = core.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        nn = f.normal
        for l in f.loops:
            c = l.vert.co
            if nn.z > 0.6: l[uv].uv = (c.x * 0.42, c.y * 0.42)
            elif abs(nn.x) > abs(nn.y): l[uv].uv = (c.y * 0.42, c.z * 0.42)
            else: l[uv].uv = (c.x * 0.42, c.z * 0.42)
    bm.to_mesh(me); bm.free()
    bm = bmesh.new(); bm.from_mesh(me); bvh = BVHTree.FromBMesh(bm); bm.free()
    zmax = max(v.co.z for v in me.vertices)
    # ---- crust plates: greedy-spaced points on the core (top + flanks), each a chunky flat hull laid on the surface
    cand = [(v.co.copy(), v.normal.copy()) for v in me.vertices if v.normal.z > -0.2 and v.co.z > 0.05]
    order = rr.permutation(len(cand)); picked = []
    for i in order:
        p, n = cand[i]
        if all((p - q).length > 0.34 for q, _ in picked): picked.append((p, n))
    obs = []; PM = {'top': M['plate'], 'side': M['pside'], 'base': M['pside']}
    for j, (p, n) in enumerate(picked):
        rim = p.z > zmax * 0.75 or n.z < 0.5        # the levee crest + the front face: torn plates, tilted / lifted
        s0 = 0.19 + 0.06 * rr.random()
        o = rock('pl%d' % j, rr, PM, s0 * (0.85 + 0.3 * rr.random()), s0 * (0.85 + 0.3 * rr.random()), 0.07 + 0.05 * rr.random(), n=16, jit=0.25, flat_top=0.06, sink=0.4, base=False, top_n=0.5, bev=0.014)
        q = Vector((0, 0, 1)).rotation_difference(n)
        tilt = Quaternion(Vector((rr.random() - 0.5, rr.random() - 0.5, 0)).normalized(), (0.55 if rim else 0.1) * rr.random())
        spin = Quaternion(Vector((0, 0, 1)), rr.random() * 6.28)
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q @ tilt @ spin
        o.location = p + n * ((0.04 if rim else 0.012) + 0.02 * rr.random())
        obs.append(o)
    # big upturned slabs standing on the levee crest (the torn crust)
    for j in range(10):
        x, z = outline(0.04 + 0.92 * (j + rr.random() * 0.5) / 10)
        hit = bvh.ray_cast(Vector(T(x * 0.96, 3.0, z * 0.98 if z > 0 else z)), Vector((0, 0, -1)))
        if hit[0] is None: continue
        o = rock('slab%d' % j, rr, PM, 0.22 + 0.08 * rr.random(), 0.06, 0.16 + 0.07 * rr.random(), n=14, jit=0.18, sink=0.1, base=False, bev=0.016)
        o.rotation_mode = 'XYZ'; o.rotation_euler = (0.45 * (rr.random() - 0.5), 0.6 * (rr.random() - 0.5), math.atan2(x, z if z > 0.3 else 0.01) * 0 + rr.random() * 6.28)
        o.location = hit[0] + Vector((0, 0, 0.03)); obs.append(o)
    # fallen crust blocks round the foot of the front
    for j in range(22):
        x, z = outline(0.08 + 0.84 * rr.random()); out = Vector(T(math.copysign(1, x) if abs(x) > 2.0 else math.sin(math.atan2(x, max(1e-3, (z - 0.3) / 0.35))), 0, 0 if abs(x) > 2.0 else 1)).normalized()
        s0 = 0.05 + 0.08 * rr.random(); d = 0.25 + 0.2 * rr.random()
        o = rock('blk%d' % j, rr, PM, s0, s0 * 0.8, s0 * 0.7, n=12, jit=0.25, sink=0.15, base=False, bev=0.008)
        o.rotation_mode = 'XYZ'; o.rotation_euler = (rr.random(), rr.random(), rr.random() * 6.28); o.location = Vector(T(x, 0.0, z)) + out * d; obs.append(o)
    # glowing drips: small molten blobs oozing out from under the front face onto the ground
    for j in range(9):
        x, z = outline(0.27 + 0.46 * (j + 0.3 + 0.4 * rr.random()) / 9)
        out = Vector(T(x, 0, (z - 0.3) * 2.8)).normalized()
        base = Vector(T(x, 0.0, z)) + out * (0.18 + 0.06 * rr.random())
        bl = [(base.x, base.y, 0.04, 0.14 + 0.05 * rr.random(), None)]
        for k in range(1, 4): bl.append((base.x + out.x * 0.09 * k, base.y + out.y * 0.09 * k, 0.03, 0.11 - 0.02 * k, None))
        d = meta('drip%d' % j, bl, res=0.015, thresh=0.6); flatten(d); d.data.materials.append(M['drip'])
        bpy.context.view_layer.objects.active = d; d.select_set(True); bpy.ops.object.shade_smooth(); d.select_set(False); obs.append(d)
    core = join('front_stop', [core] + obs)
    core.data.transform(Matrix.Diagonal((1.0 / AX, 1.0, 1.0, 1.0)))   # back to the rig's unit frame (x +-1)
    core.data.update()
    return core

def build():
    reset(); R = np.random.default_rng(25)
    MOL = pmat('LavaMolten', (1.0, 0.35, 0.05), 0.4); b = MOL.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, 0.35, 0.05, 1); b.inputs['Emission Strength'].default_value = 2.0
    c1, e1 = tex_crust(256, 61); CR = tmat('LavaCrust', c1, 0.8, e1, 3.0)
    c2, e2 = tex_crust(256, 62, cool=True); CO = tmat('LavaCool', c2, 0.95, e2, 1.5)
    X = 0
    pc, pe = tex_plate(256, 81); pc2, pe2 = tex_plate(256, 82, side=True)
    cc, ce = tex_core(512, 91)
    SM = {'hot': tmat('LavaStopCore', cc, 0.9, ce, 4.0), 'plate': tmat('LavaStopPlate', pc, 0.95, pe, 1.0), 'pside': tmat('LavaStopPlateSide', pc2, 0.95, pe2, 2.2),
          'drip': pmat('LavaStopDrip', (0.6, 0.12, 0.02), 0.5)}
    for nm, (col, k) in (('drip', ((1.0, 0.2, 0.02), 2.0)),):
        bb = SM[nm].node_tree.nodes['Principled BSDF']; bb.inputs['Emission Color'].default_value = (*col, 1); bb.inputs['Emission Strength'].default_value = k
    for state in ('adv', 'slow', 'stop'):
        if state == 'stop':
            o = build_stop(R, SM); o.location.x = X; X += 3.5; continue
        o = meta('front_' + state, lobe_balls(R, state), res=0.07, thresh=0.6)
        flatten(o)
        if state == 'stop': wrinkle(o, 0.035, 9.0, 3)
        elif state == 'slow': wrinkle(o, 0.02, 11.0, 4)
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth(); o.select_set(False)
        assign(o, [MOL, CR, CO], state, R)
        o.location.x = X; X += 3.5
    # crust plate
    PL = {'top': CR, 'side': CR, 'base': CR}
    o = rock('crust_plate', R, PL, 0.55, 0.42, 0.09, n=14, jit=0.15, flat_top=0.16, sink=0.0, top_n=0.6); o.location.x = X; X += 2
    # plume: a cauliflower column of billows (real units: 100 high)
    ASH = pmat('Ash', (0.22, 0.2, 0.2), 1.0)
    balls = []
    for k in range(150):   # a cauliflower column: many smaller billows widening upward (a lumpy silhouette, not a bulb)
        f = (k / 149) ** 0.9; y = f * 96; spread = 5 + 30 * f ** 1.3; a = R.random() * 6.28; off = spread * math.sqrt(R.random())
        r = 5 + 10 * f + R.random() * 6
        balls.append((*T(math.cos(a) * off, y + (R.random() - 0.5) * 6, math.sin(a) * off * 0.85), r, None))
    for k in range(40):    # the spreading head: billows round its rim
        a = k / 40 * 6.28 + R.random() * 0.2; rr = 28 + 14 * R.random()
        balls.append((*T(math.cos(a) * rr, 84 + R.random() * 18, math.sin(a) * rr * 0.8), 9 + 7 * R.random(), None))
    o = meta('plume', balls, res=1.8, thresh=0.6); o.data.materials.append(ASH)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth(); o.select_set(False); o.location.x = X + 60; X += 140
    # puffs
    for name, n, seed in (('puff_a', 6, 1), ('puff_b', 8, 2), ('puff_c', 5, 3)):
        rr = np.random.default_rng(seed); balls = [(*T(0, 0, 0), 0.7, None)]
        for k in range(n):
            a = rr.random() * 6.28; e = rr.random() * 1.2; d = 0.45 + 0.25 * rr.random()
            balls.append((*T(math.cos(a) * d, e * 0.4, math.sin(a) * d), 0.35 + 0.3 * rr.random(), None))
        o = meta(name, balls, res=0.08, thresh=0.6); o.data.materials.append(ASH)
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth(); o.select_set(False); o.location.x = X; X += 3
    export('t14_mtn_lava')

if __name__ == '__main__':
    build()
