# cw_storm_cloud + cw_cloud_inside: the claw's cloud (docs/ASSETS.md 5.3). Run: python3 cw_cloud.py [storm|inside]
# cw_storm_cloud (origin = the point under the funnel on the cloud's underside, placed at (0, 32, 0) by sets.js):
#   a huge dark lumpy disc ~140 u wide, underside at local y 0 (world 32) with hanging mammatus billows, ~18 u thick,
#   vertex-coloured (dark slate-violet folds, lighter bulges, a warm rim on the edges facing the low south-east sun).
#   The funnel / coin slot in the middle: a vortex 12 u wide at the mouth going 4 u up to a throat (r 2.6) closed by a dark
#   plate with the slot-shaped glow GlowSlot (5 x 0.8) and the ring GlowRing round it (both emissive: pulse them on CLINK).
#   Nodes: CableExit (local (0, 4.05, 0): the cable comes out of the slot), CloudMain, CloudSwirl (the inner ring of billows
#   round the funnel: rotate about Y), Funnel, Mist (6 alpha cards hanging under the funnel), Break_0..Break_7 (outer chunks:
#   origin at each chunk's centre, drift them outward + fade for line 45).
# cw_cloud_inside (origin = the middle of a hollow chamber ~30 u across, inward-facing billows, a dim floor glow GlowFloor).
from cwkit import *
import sys

SUN = Vector((40, -30, 12)).normalized()          # the claw look's key (three (40, 12, 30)) in Blender coords

def cloud_mat(name='Cloud'):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 1.0
    return m

def paint(o, dark, light, rim, zmin, zmax, rim_k=1.0, rmax=70.0, inside=False):
    """Vertex colours: dark in the folds (down-facing, low) -> light on the bulges; warm rim where the surface faces the sun
    near the outer edge."""
    me = o.data
    if 'Col' not in me.color_attributes: me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    ca = me.color_attributes['Col']; dark, light, rim = map(np.array, (dark, light, rim))
    mw = o.matrix_world; nm = mw.to_3x3()
    for p in me.polygons:
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index]; w = mw @ v.co; n = (nm @ v.normal).normalized()
            if inside: n = -n
            h = (w.z - zmin) / max(1e-3, zmax - zmin)
            up = 0.5 + 0.5 * n.z
            k = np.clip(0.15 + 0.55 * h + 0.45 * up + 0.12 * math.sin(w.x * 0.21 + w.y * 0.17), 0, 1)
            c = dark * (1 - k) + light * k
            sd = max(0.0, n.dot(SUN)); edge = min(1.0, math.hypot(w.x, w.y) / rmax) ** 1.5
            c = c * (1 - 0.6 * sd * edge * rim_k) + rim * (0.6 * sd * edge * rim_k)
            ca.data[li].color = (*np.clip(c, 0, 1), 1)

def puff(name, loc, r, sc, m, sub=2, amp=0.12, sd=0):
    o = ico(name, r, loc, m, sc, sub); noisy(o, amp * r, sd, 1.3 / r); return o

def build_storm():
    reset(); seed(401); R = np.random.default_rng(401)
    M = cloud_mat('Cloud')
    DARK, LIGHT, RIM = (0.15, 0.14, 0.21), (0.40, 0.38, 0.50), (0.70, 0.52, 0.42)
    main = []
    # the central mass: two layers of big flattened puffs (radius 6-13) out to r 42, the underside bulging down to ~0
    for k in range(84):
        a = R.uniform(0, 2 * PI); rr = 10 + 32 * math.sqrt(R.uniform(0, 1)); r = R.uniform(8, 15)
        z = R.uniform(3, 10) + r * 0.25
        main.append(puff(f'M{k}', (rr * math.cos(a), rr * math.sin(a), z), r, (1.25, 1.25, 0.62), M, 3, 0.14, k))
    for k in range(26):  # a top layer (seen in the aerials) piling up higher
        a = R.uniform(0, 2 * PI); rr = 6 + 30 * math.sqrt(R.uniform(0, 1)); r = R.uniform(7, 12)
        main.append(puff(f'T{k}', (rr * math.cos(a), rr * math.sin(a), R.uniform(12, 17)), r, (1.2, 1.2, 0.7), M, 3, 0.16, 100 + k))
    for k in range(120):  # mammatus: round hanging lobes packed under the cloud (a bumpy ceiling seen from the square)
        a = R.uniform(0, 2 * PI); rr = 8.5 + 35 * math.sqrt(R.uniform(0, 1)); r = R.uniform(3.2, 5.6)
        main.append(puff(f'Mm{k}', (rr * math.cos(a), rr * math.sin(a), r * 0.72 + R.uniform(-0.2, 0.6)), r, (1.15, 1.15, 0.8), M, 2, 0.14, 200 + k))
    cm = joinp('CloudMain', main)
    # the swirl: a ring of billows round the funnel mouth (rotate CloudSwirl about Y in the story)
    sw = []
    for k in range(16):
        a = 2 * PI * k / 16; rr = 8.5 + R.uniform(-0.8, 1.2); r = R.uniform(2.6, 3.8)
        o = puff(f'S{k}', (rr * math.cos(a), rr * math.sin(a), 1.4 + R.uniform(-0.4, 0.6)), r, (1.5, 0.9, 0.7), M, 3, 0.12, 300 + k)
        o.rotation_euler.z = a + PI / 2; sw.append(o)
    swm = joinp('SwirlMesh', sw)
    # the funnel: a vortex lathe from the mouth (r 6.5, z 0.6) to the throat (r 2.6, z 4), with spiral ridges
    def fn(u, v):
        a = 2 * PI * u; r = 6.5 - 3.9 * v ** 0.8; z = 0.6 + 3.4 * v
        r += 0.35 * math.sin(a * 5 + v * 9) * (1 - v * 0.6)
        return (r * math.cos(a), r * math.sin(a), z)
    fu = grid('FunnelMesh', 80, 14, fn, M, closed_u=True)
    for p_ in fu.data.polygons: p_.flip()             # faces point inward/down (seen from below)
    fu.data.update()
    # the throat plate with the slot, and the glow ring
    PLATE = pmat('SlotPlate', (0.05, 0.045, 0.07), 0.9)
    GS = glow('GlowSlot', (1.0, 0.92, 0.72), 4.0); GR = glow('GlowRing', (0.78, 0.62, 1.0), 2.5)
    plate = cyl('ThroatPlate', 2.75, 0.3, (0, 0, 4.15), PLATE, 48)
    slot = box('GlowSlotMesh', (5.0, 0.8, 0.06), (0, 0, 3.99), GS, 0.2, 2)
    slotlip = box('SlotLip', (5.4, 1.2, 0.16), (0, 0, 4.0), pmat('SlotLip', (0.12, 0.11, 0.14), 0.6, 0.4), 0.12, 2)
    ring = torus('GlowRingMesh', 2.75, 0.18, (0, 0, 3.95), GR, (0, 0, 0), 64, 10)
    funnel = group('Funnel', [fu, plate, slotlip])
    # the outer chunks (Break_k): 8 groups of puffs between r 40 and 68, origin at the chunk centre
    breaks = []
    for k in range(8):
        a0 = 2 * PI * k / 8 + 0.2; c = Vector((54 * math.cos(a0), 54 * math.sin(a0), 6.0))
        ps = []
        for j in range(12):
            a = a0 + R.uniform(-0.36, 0.36); rr = R.uniform(40, 68); r = R.uniform(5.5, 10)
            ps.append(puff(f'B{k}_{j}', (rr * math.cos(a), rr * math.sin(a), R.uniform(2.5, 9) + r * 0.2), r, (1.3, 1.3, 0.6), M, 3, 0.14, 400 + k * 20 + j))
            if j < 6:
                rm = R.uniform(1.8, 3.4)
                ps.append(puff(f'Bm{k}_{j}', (rr * math.cos(a) + R.uniform(-3, 3), rr * math.sin(a) + R.uniform(-3, 3), rm * 0.5 + 0.6), rm, (1, 1, 0.9), M, 2, 0.1, 500 + k * 20 + j))
        bm_ = joinp(f'BreakMesh_{k}', ps)
        set_origin(bm_, tuple(c)); breaks.append(group(f'Break_{k}', [bm_], tuple(c)))
    # vertex colours (after joins: world positions)
    zmin, zmax = -2.0, 24.0
    for o in [cm, swm, fu] + [b.children[0] for b in breaks]: paint(o, DARK, LIGHT, RIM, zmin, zmax)
    # the swirl group, mist cards
    group('CloudSwirl', [swm])
    def mist_arr():
        n = 256; yy, xx = np.mgrid[0:n, 0:n] / n; d = np.sqrt((xx - 0.5) ** 2 * 1.0 + (yy - 0.5) ** 2 * 1.6)
        a = np.zeros((n, n, 4)); a[..., :3] = (0.62, 0.58, 0.72); f = fbm(n, 7, (4, 8, 16))
        a[..., 3] = np.clip((1 - d * 2.1) * (0.55 + 0.6 * f), 0, 1) * 0.7; return np.clip(a, 0, 1)
    MI = tmat('CloudMist', mist_arr, key='cw_mist', rough=1.0, alpha='BLEND', png=True)
    mist = []
    for k in range(6):
        a = 2 * PI * k / 6 + 0.3; rr = R.uniform(1.5, 4.5)
        o = decal(f'MistCard{k}', rect(9, 5), MI, (rr * math.cos(a), rr * math.sin(a), -1.6 - R.uniform(0, 2.2)), a)
        mist.append(o)
    group('Mist', mist)
    add_empty('CableExit', (0, 0, 4.05))
    stats_print('cw_storm_cloud')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'cw_storm_cloud.glb'), export_format='GLB', export_apply=True, export_vertex_color='ACTIVE')
    print('exported cw_storm_cloud')

def build_inside():
    reset(); seed(402); R = np.random.default_rng(402)
    M = cloud_mat('CloudIn')
    ps = []
    for k in range(70):   # a shell of billows round a 30 u chamber (we look at their inner sides)
        u, v = R.uniform(0, 1), R.uniform(-0.85, 0.95); a = 2 * PI * u; ph = math.asin(v)
        rr = 16 + R.uniform(-1.5, 2.5); r = R.uniform(4.5, 8)
        ps.append(puff(f'I{k}', (rr * math.cos(ph) * math.cos(a), rr * math.cos(ph) * math.sin(a), rr * math.sin(ph) * 0.75), r, (1, 1, 0.8), M, 2, 0.15, k))
    for k in range(18):   # wisps drifting near the walls (the middle stays clear for the claw and the lens)
        a = R.uniform(0, 2 * PI); rr = R.uniform(11.5, 13.5)
        ps.append(puff(f'W{k}', (rr * math.cos(a), rr * math.sin(a), R.uniform(-6, 7)), R.uniform(1.6, 3.0), (1.8, 1.8, 0.7), M, 2, 0.2, 100 + k))
    o = joinp('CloudInside', ps)
    paint(o, (0.10, 0.08, 0.16), (0.40, 0.34, 0.55), (0.6, 0.5, 0.9), -12, 12, 0.6, 20, inside=False)
    GF = glow('GlowFloor', (0.55, 0.42, 0.9), 1.4)
    fl = cyl('GlowFloorDisc', 9, 0.2, (0, 0, -11), GF, 48)
    stats_print('cw_cloud_inside')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'cw_cloud_inside.glb'), export_format='GLB', export_apply=True, export_vertex_color='ACTIVE')
    print('exported cw_cloud_inside')

if __name__ == '__main__':
    w = sys.argv[1:] or ['storm', 'inside']
    if 'storm' in w: build_storm()
    if 'inside' in w: build_inside()
