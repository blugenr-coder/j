# Hero hand bell: turned brass bell (lathe) with rolled lip, engraved ring bands, brass ferrule,
# turned dark-wood handle with beads, and an iron clapper hanging inside.
# Origin = centre of the mouth rim (0,0,0); bell height ~0.5, total height ~0.95; front faces -Y.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np

reset()

# ---------------- materials ----------------
def metal(name, rgb, rough, metallic):
    m = mat(name, rgb, rough)
    m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metallic
    return m

BELL = metal('Bell', (0.85, 0.62, 0.22), 0.25, 0.85)
IRON = metal('Iron', (0.10, 0.10, 0.11), 0.55, 0.6)

def wood_texture(size=256):
    """Dark polished walnut grain: stripes running along the handle (v), varying across u."""
    rng = np.random.default_rng(7)
    u = np.linspace(0, 1, size, endpoint=False)[None, :]
    v = np.linspace(0, 1, size, endpoint=False)[:, None]
    warp = 0.025 * np.sin(v * 2 * np.pi * 2 + 1.3) + 0.012 * np.sin(v * 2 * np.pi * 5 + u * 6)
    f = (u + warp) * 18.0
    rings = 0.5 + 0.5 * np.sin(f * 2 * np.pi + 0.6 * np.sin(f * 1.7))
    rings = rings ** 2.5
    noise = rng.normal(0, 1, (size, size));
    # smooth noise along v so it reads as fibres
    for _ in range(6): noise = (noise + np.roll(noise, 1, 0) + np.roll(noise, -1, 0)) / 3
    t = np.clip(0.34 * rings + 0.08 * noise + 0.36, 0, 1)
    dark = np.array([0.15, 0.075, 0.038]); light = np.array([0.38, 0.215, 0.11])  # polished walnut, readable in dim light
    rgb = dark[None, None, :] * (1 - t[..., None]) + light[None, None, :] * t[..., None]
    img = bpy.data.images.new('WoodGrain', size, size, alpha=False)
    px = np.ones((size, size, 4), np.float32); px[..., :3] = rgb
    img.pixels.foreach_set(px.ravel()); img.pack()
    return img

WOOD = mat('Wood', (0.36, 0.18, 0.08), 0.30)
_n = WOOD.node_tree.nodes; tex = _n.new('ShaderNodeTexImage'); tex.image = wood_texture()
WOOD.node_tree.links.new(tex.outputs['Color'], _n['Principled BSDF'].inputs['Base Color'])

# ---------------- helpers ----------------
def cleanup(o, uv=False, vscale=1.0):
    """Weld the degenerate axis rings, fix normals outward, optionally add cylindrical UVs."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if uv:
        lay = bm.loops.layers.uv.new('UVMap')
        for f in bm.faces:
            us = []
            for l in f.loops:
                x, y, z = l.vert.co
                us.append((math.atan2(y, x) / (2 * math.pi)) % 1.0)
            if max(us) - min(us) > 0.5: us = [u + 1 if u < 0.5 else u for u in us]
            for l, u in zip(f.loops, us): l[lay].uv = (u, l.vert.co.z * vscale)
    bm.to_mesh(o.data); bm.free(); o.data.update()
    return o

def ring(name, r, z, t, m, segs=48, n=8):
    """A small raised bead ring (half-round) of radius r at height z, thickness t."""
    prof = [(r - 0.002 + t * math.sin(math.pi * k / n), z - t + 2 * t * k / n) for k in range(n + 1)]
    prof = [(r - 0.004, z - t)] + prof + [(r - 0.004, z + t)]
    return cleanup(lathe(name, prof, m, segs))

def smooth(pts, n=4):
    """Catmull-Rom resample of a (r,z) polyline so lathe silhouettes stay smooth."""
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in range(2)))
    out.append(pts[-1]); return out

# ---------------- bell body (one closed shell: inside surface + rolled lip + outside) ----------------
outer = smooth([
    (0.296, 0.046),   # top of rolled lip
    (0.284, 0.062),   # sound bow
    (0.268, 0.085),
    (0.248, 0.118),
    (0.226, 0.158),
    (0.208, 0.205),
    (0.197, 0.255),   # waist
    (0.192, 0.305),
    (0.190, 0.350),
    (0.184, 0.390),   # shoulder
    (0.170, 0.425),
    (0.146, 0.456),
    (0.112, 0.480),   # crown
    (0.070, 0.495),
    (0.030, 0.500),
    (0.000, 0.501),
])
lip = [(0.262, 0.004), (0.276, 0.000), (0.293, 0.002), (0.304, 0.012), (0.309, 0.024),
       (0.307, 0.036), (0.300, 0.044)]   # rolled rim bead, from inner edge round to the outside
inner = smooth([
    (0.000, 0.468),
    (0.040, 0.466),
    (0.088, 0.452),
    (0.126, 0.430),
    (0.152, 0.400),
    (0.165, 0.365),
    (0.171, 0.320),
    (0.175, 0.272),
    (0.184, 0.222),
    (0.200, 0.172),
    (0.222, 0.128),
    (0.242, 0.088),
    (0.255, 0.050),
    (0.260, 0.020),
])
body = cleanup(lathe('BellBody', inner + lip + outer, BELL, segs=56))
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(70))

# engraved / raised decorative ring bands on the outside
def outer_r(z):
    pts = sorted(outer, key=lambda p: p[1])
    for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
        if z0 <= z <= z1: return r0 + (r1 - r0) * (z - z0) / max(z1 - z0, 1e-6)
    return pts[-1][0]
for nm, z, t in [('BellBandLow1', 0.092, 0.0055), ('BellBandLow2', 0.112, 0.0035),
                 ('BellBandHigh1', 0.372, 0.0045), ('BellBandHigh2', 0.392, 0.0035)]:
    ring(nm, outer_r(z) + 0.001, z, t, BELL)

# ---------------- brass collar / ferrule ----------------
collar = cleanup(lathe('Collar', smooth([
    (0.000, 0.488), (0.062, 0.488), (0.070, 0.496), (0.071, 0.506),   # flange seated on the crown
    (0.060, 0.512), (0.050, 0.518), (0.049, 0.540),                    # neck
    (0.055, 0.546), (0.057, 0.556), (0.055, 0.566), (0.048, 0.570),    # ferrule bead
    (0.046, 0.575), (0.000, 0.576)], 3), BELL, 40))
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(70))

# ---------------- turned wooden handle ----------------
handle = cleanup(lathe('Handle', smooth([
    (0.000, 0.570), (0.044, 0.570), (0.046, 0.580),
    (0.054, 0.592), (0.056, 0.602), (0.052, 0.612),          # bead 1
    (0.037, 0.624), (0.033, 0.640),                           # cove neck
    (0.040, 0.660), (0.046, 0.682), (0.047, 0.700),           # small swell
    (0.056, 0.710), (0.058, 0.719), (0.054, 0.728),           # bead 2
    (0.040, 0.738), (0.036, 0.752),                           # neck
    (0.043, 0.780), (0.051, 0.820), (0.055, 0.858),           # grip
    (0.054, 0.892), (0.048, 0.918), (0.038, 0.936),
    (0.024, 0.946), (0.010, 0.950), (0.000, 0.9505)], 3), WOOD, 40), uv=True, vscale=3.0)
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(70))

# ---------------- iron clapper (swings from ClapperPivot) ----------------
# All clapper parts are children of the empty 'ClapperPivot' at the staple (z 0.462), so the scene
# can swing it with ClapperPivot.rotation (three.js x/z). Hangs to z ~0.045.
PZ = 0.462
pivot = empty('ClapperPivot', (0, 0, PZ))
def hang(o):
    o.parent = pivot; o.matrix_parent_inverse = pivot.matrix_world.inverted(); return o
bpy.ops.mesh.primitive_torus_add(major_radius=0.018, minor_radius=0.006, major_segments=20, minor_segments=8,
                                 location=(0, 0, 0.448), rotation=(math.radians(90), 0, 0))
eye = bpy.context.object; eye.name = 'ClapperEye'; eye.data.materials.append(IRON)
bpy.ops.object.shade_smooth(); hang(eye)
hang(cyl('ClapperStaple', 0.010, 0.03, (0, 0, 0.462), IRON, 16))
hang(cyl('ClapperRod', 0.010, 0.33, (0, 0, 0.265), IRON, 16))
bpy.ops.object.shade_smooth()
BR = 0.048
hang(cleanup(lathe('ClapperBall', [(BR * math.sin(math.pi * k / 16), 0.045 + BR - BR * math.cos(math.pi * k / 16))
                                   for k in range(17)], IRON, 24)))
bpy.ops.object.shade_smooth()
hang(cleanup(lathe('ClapperCollar', smooth([(0.0, 0.130), (0.016, 0.132), (0.019, 0.140), (0.016, 0.148), (0.0, 0.150)], 2), IRON, 16)))
bpy.context.view_layer.update()

export('handbell')
