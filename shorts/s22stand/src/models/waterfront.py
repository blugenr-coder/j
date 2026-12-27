# Waterfront props: wooden footbridge (assets/bridge.glb) and lake dock (assets/dock.glb).
# Blender Z up, front faces -Y. z = 0 is water level.
#  bridge: spans y -6..6 along Y, walk deck x -1.2..1.2, plank TOP exactly z = 1.13 (flat), short ramps
#          beyond y = +-6 (objects 'RampPlank_*', 'RampStringer_*'), piles to z -1.5, handrails at x = +-1.15, top ~2.1.
#          Materials: 'Plank', 'Post', 'Rail' (+ 'Iron', 'Lantern', 'Glow', 'Rope').
#  dock:   pier x -0.9..0.9, y -3.5..3.5, plank TOP exactly z = 0.45, piles to z -1.5 with rope wraps,
#          cleats, low edge beams, ladder at the lake end (y = +3.5). Origin at deck centre (x, y), z 0 = water.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np

RNG = np.random.default_rng(11)
NB = 8  # tone bands in each wood texture

# ---------------------------------------------------------------- textures
def smooth(a, n, axis):
    for _ in range(n): a = (a + np.roll(a, 1, axis) + np.roll(a, -1, axis)) / 3
    return a

def wood_image(name, base, seed, size=512, contrast=1.0, weather=0.0):
    """Grain runs along u. The tile is split into NB horizontal bands (v), each one board of a
    slightly different tone, so each plank can pick a band via its UVs (colour variation)."""
    rng = np.random.default_rng(seed)
    u = np.linspace(0, 1, size, endpoint=False)[None, :]
    v = np.linspace(0, 1, size, endpoint=False)[:, None]
    band = np.floor(v * NB)
    bv = (v * NB) % 1.0
    ph = rng.uniform(0, 6.28, NB)[band.astype(int)]
    warp = 0.06 * np.sin(u * 2 * np.pi * 2 + ph) + 0.03 * np.sin(u * 2 * np.pi * 5 + ph * 2)
    f = (bv + warp) * 7.0 + ph
    rings = 0.5 + 0.5 * np.sin(f * 2 * np.pi + 0.8 * np.sin(u * 9 + ph))
    rings = rings ** 3
    fib = rng.normal(0, 1, (size, size)); fib = smooth(fib, 10, 1)
    t = 0.42 * rings * contrast + 0.16 * fib + 0.4
    # knots
    for _ in range(14):
        ku, kv = rng.uniform(0, 1), (rng.integers(0, NB) + rng.uniform(0.25, 0.75)) / NB
        d = np.sqrt(((u - ku) * 1.0) ** 2 + ((v - kv) * 3.0) ** 2)
        t = t - 0.5 * np.exp(-(d / 0.012) ** 2)
    t = np.clip(t, 0, 1)
    tones = rng.uniform(0.78, 1.18, NB)[band.astype(int)]
    hue = rng.uniform(-0.04, 0.04, NB)[band.astype(int)]
    base = np.array(base)
    dark, light = base * 0.55, base * 1.25
    rgb = dark[None, None, :] * (1 - t[..., None]) + light[None, None, :] * t[..., None]
    rgb = rgb * tones[..., None]
    rgb[..., 0] += hue; rgb[..., 2] -= hue * 0.5
    if weather:  # grey-out weathering blotches
        w = smooth(smooth(rng.normal(0, 1, (size, size)), 25, 0), 25, 1)
        w = np.clip((w - w.mean()) / (w.std() + 1e-6) * 0.5 + 0.3, 0, 1)[..., None] * weather
        grey = rgb.mean(-1, keepdims=True) * np.array([1.0, 1.0, 1.02]) * 1.1
        rgb = rgb * (1 - w) + grey * w
    # dark seams at band edges (board edges)
    edge = np.minimum(bv, 1 - bv)
    rgb = rgb * (0.6 + 0.4 * np.clip(edge / 0.06, 0, 1))[..., None]
    rgb = rgb * 0.78 + rgb.mean(-1, keepdims=True) * 0.22   # pull out some of the orange
    rgb = np.clip(rgb, 0, 1)
    img = bpy.data.images.new(name, size, size, alpha=False)
    px = np.ones((size, size, 4), np.float32); px[..., :3] = rgb[::-1] if False else rgb
    img.pixels.foreach_set(px.ravel()); img.pack()
    return img

def tex_mat(name, img, rough=0.75, rgb=(1, 1, 1)):
    m = mat(name, rgb, rough)
    nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
    nt.links.new(t.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return m

def metal(name, rgb, rough, metallic):
    m = mat(name, rgb, rough)
    m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metallic
    return m

def rope_image(size=128):
    u = np.linspace(0, 1, size, endpoint=False)[None, :]
    v = np.linspace(0, 1, size, endpoint=False)[:, None]
    s = 0.5 + 0.5 * np.sin((u * 6 + v * 3) * 2 * np.pi)
    rgb = np.array([0.42, 0.33, 0.2])[None, None] * (0.6 + 0.5 * s[..., None])
    img = bpy.data.images.new('RopeTwist', size, size, alpha=False)
    px = np.ones((size, size, 4), np.float32); px[..., :3] = np.clip(rgb, 0, 1)
    img.pixels.foreach_set(px.ravel()); img.pack(); return img

# ---------------------------------------------------------------- UV helpers
def wood_uv(o, band=None, scale=0.33, long_axis=None):
    """Grain-aligned UVs: u runs along the object's long axis (world units * scale), v maps the
    across-grain extent of each face into one tone band of the texture."""
    me = o.data
    co = np.array([v.co[:] for v in me.vertices])
    mn, mx = co.min(0), co.max(0); ext = np.maximum(mx - mn, 1e-4)
    L = int(np.argmax(ext)) if long_axis is None else long_axis
    if band is None: band = int(RNG.integers(0, NB))
    off = RNG.uniform(0, 1)
    uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        n = np.abs(np.array(p.normal[:])); N = int(np.argmax(n))
        if N == L:  # end grain: use the two other axes
            others = [a for a in range(3) if a != L]; ua, A = others[0], others[1]
        else:
            ua = L; A = [a for a in range(3) if a not in (L, N)][0]
        for li in p.loop_indices:
            c = co[me.loops[li].vertex_index]
            uu = c[ua] * scale + off
            vv = (band + 0.08 + 0.84 * (c[A] - mn[A]) / ext[A]) / NB
            uvl.data[li].uv = (uu, vv)
    return o

def pivot(o, rot):
    """kit.box() bakes location into the mesh: move the origin to the bbox centre, then rotate there."""
    co = np.array([v.co[:] for v in o.data.vertices]); c = (co.min(0) + co.max(0)) / 2
    set_origin(o, tuple(c)); o.rotation_euler = rot

def strut(name, p0, p1, y, t, m):
    """Square timber between two points (x, z) in the XZ plane at depth y."""
    dx, dz = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dz)
    o = plank(name, (t, t, L), ((p0[0] + p1[0]) / 2, y, (p0[1] + p1[1]) / 2), m, 0.015, long_axis=2)
    pivot(o, (0, math.atan2(dx, dz), 0)); return o

def plank(name, size, loc, m, bevel=0.025, band=None, long_axis=None, segs=2):
    o = box(name, size, loc, m, bevel, segs)
    return wood_uv(o, band, long_axis=long_axis)

def wood_cyl(name, r, h, loc, m, verts=20, rot=(0, 0, 0)):
    o = cyl(name, r, h, loc, m, verts, rot, bevel=min(r * 0.25, 0.03))
    return wood_uv(o, long_axis=2 if rot == (0, 0, 0) else None)

def ring_torus(name, R, r, loc, m, major=24, minor=8, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=major,
                                     minor_segments=minor, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def rope_wrap(prefix, x, y, ztop, R, m, turns=4, r=0.035):
    for i in range(turns):
        o = ring_torus(f'{prefix}_{i}', R + 0.01, r, (x, y, ztop - i * r * 1.9), m, 24, 8)
        o.rotation_euler = (math.radians(RNG.uniform(-4, 4)), math.radians(RNG.uniform(-4, 4)), 0)
        # cylindrical-ish UV for the twist texture
        me = o.data; uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li in p.loop_indices:
                c = me.vertices[me.loops[li].vertex_index].co
                uvl.data[li].uv = ((math.atan2(c.y, c.x) / (2 * math.pi)) * 8, c.z * 6)

def half_ring(name, R, r, loc, m, rot=(0, 0, 0), keep='z+'):
    """Bent tube (half torus) for ladder grab handles; kept half is z >= 0 in local coords."""
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=24, minor_segments=8,
                                     location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    o = bpy.context.object; o.name = name
    bpy.ops.object.transform_apply(rotation=True)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context='VERTS')
    bm.to_mesh(o.data); bm.free()
    o.location = loc; o.rotation_euler = rot
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

# ================================================================ BRIDGE
def build_bridge():
    reset()
    global RNG; RNG = np.random.default_rng(11)
    PLANK = tex_mat('Plank', wood_image('PlankWood', (0.56, 0.38, 0.22), 1, weather=0.25), 0.8)
    POST = tex_mat('Post', wood_image('PostWood', (0.38, 0.25, 0.14), 2, weather=0.15), 0.85)
    RAIL = tex_mat('Rail', wood_image('RailWood', (0.50, 0.32, 0.17), 3, contrast=0.8), 0.6)
    IRON = metal('Iron', (0.09, 0.09, 0.1), 0.5, 0.7)
    LAMP = metal('Lantern', (0.08, 0.08, 0.09), 0.45, 0.6)
    GLOW = mat('Glow', (1.0, 0.78, 0.4), 0.2)
    b = GLOW.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = (1.0, 0.7, 0.3, 1); b.inputs['Emission Strength'].default_value = 2.0

    TOP = 1.13; PT = 0.1                         # plank top / thickness
    # --- deck planks across the span (run along X), small gaps, slight overhang / length jitter
    pitch, n = 0.3, 40
    for i in range(n):
        y = -6 + pitch * (i + 0.5)
        w = pitch - 0.035
        l = 2.62 + RNG.uniform(-0.06, 0.06); xo = RNG.uniform(-0.03, 0.03)
        plank(f'Plank_{i:02d}', (l, w, PT), (xo, y, TOP - PT / 2), PLANK, 0.02, long_axis=0)
    # --- stringers + outer fascia beams
    for k, x in enumerate((-0.85, 0.0, 0.85)):
        plank(f'Stringer_{k}', (0.2, 12.2, 0.32), (x, 0, TOP - PT - 0.16), POST, 0.03)
    for s, x in (('L', -1.29), ('R', 1.29)):
        plank(f'Fascia_{s}', (0.1, 12.3, 0.26), (x, 0, TOP - 0.13 - 0.02), RAIL, 0.025)
    # --- bents: two piles + cap beam + X bracing
    bents = (-6.0, -2.0, 2.0, 6.0)
    cap_top = TOP - PT - 0.32
    for j, y in enumerate(bents):
        plank(f'CapBeam_{j}', (3.1, 0.3, 0.26), (0, y, cap_top - 0.13), POST, 0.03)
        for s, x in (('L', -1.2), ('R', 1.2)):
            h = cap_top - (-1.5)
            wood_cyl(f'Pile_{j}{s}', 0.16, h, (x, y, -1.5 + h / 2), POST, 20)
            ring_torus(f'PileBand_{j}{s}', 0.165, 0.025, (x, y, cap_top - 0.35), IRON, 20, 6)
            # dark wet band at the waterline
            cyl(f'PileWet_{j}{s}', 0.168, 0.5, (x, y, -0.05), metal('WetWood', (0.12, 0.1, 0.07), 0.35, 0.0), 20)
        # X bracing between the piles (above the water)
        zb0, zb1 = -0.1, cap_top - 0.3
        ang = math.atan2(zb1 - zb0, 2.4)
        ln = math.hypot(2.4, zb1 - zb0)
        for k, sgn in enumerate((1, -1)):
            o = plank(f'Brace_{j}{k}', (ln, 0.08, 0.16), (0, y + (0.2 if k == 0 else -0.2), (zb0 + zb1) / 2), POST, 0.02, long_axis=0)
            pivot(o, (0, -sgn * ang, 0))
    # --- handrails at x = +-1.15
    post_ys = [-6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0]
    for k, y in enumerate((-4.0, 0.0, 4.0)):
        plank(f'Outrigger_{k}', (3.1, 0.2, 0.2), (0, y, cap_top - 0.1), POST, 0.025, long_axis=0)
    RTOP = 2.1
    for s, x in (('L', -1.15), ('R', 1.15)):
        for k, y in enumerate(post_ys):
            big = k in (0, len(post_ys) - 1)
            ps = 0.24 if big else 0.18
            ph = (RTOP + (0.18 if big else 0.0)) - TOP
            plank(f'RailPost_{s}{k}', (ps, ps, ph), (x, y, TOP + ph / 2), POST, 0.03, long_axis=2)
            # post cap
            plank(f'PostCap_{s}{k}', (ps + 0.08, ps + 0.08, 0.06), (x, y, TOP + ph + 0.03), RAIL, 0.02)
            if big:
                cyl(f'PostKnob_{s}{k}', 0.07, 0.08, (x, y, TOP + ph + 0.1), RAIL, 16, bevel=0.02)
            # knee brace: from the post's outer face down past the fascia to the end of the cap /
            # outrigger beam below the deck (so every post is visibly propped, nothing ends in air)
            sx = -1 if x < 0 else 1
            strut(f'KneeBrace_{s}{k}', (sx * 1.47, cap_top - 0.02), (x + sx * (ps / 2 + 0.02), TOP + 0.48), y, 0.08, POST)
            cyl(f'Bolt_{s}{k}', 0.035, 0.03, (x + (-0.105 if x < 0 else 0.105) * (ps / 0.18), y, TOP + 0.25), IRON, 10, rot=(0, math.radians(90), 0))
        plank(f'TopRail_{s}', (0.2, 12.3, 0.09), (x, 0, RTOP - 0.045), RAIL, 0.03, long_axis=1)
        plank(f'MidRail_{s}', (0.09, 12.0, 0.11), (x, 0, RTOP - 0.2), RAIL, 0.02, long_axis=1)
        plank(f'BottomRail_{s}', (0.11, 12.0, 0.1), (x, 0, TOP + 0.16), RAIL, 0.02, long_axis=1)
        # balusters between posts
        for k in range(len(post_ys) - 1):
            y0, y1 = post_ys[k], post_ys[k + 1]
            nb = 5
            for q in range(nb):
                y = y0 + (y1 - y0) * (q + 1) / (nb + 1)
                z0, z1 = TOP + 0.21, RTOP - 0.25
                plank(f'Baluster_{s}{k}{q}', (0.06, 0.06, z1 - z0), (x, y, (z0 + z1) / 2), RAIL, 0.012, long_axis=2, segs=1)
    # --- lanterns on the four end posts
    for s, x in (('L', -1.15), ('R', 1.15)):
        for e, y in (('S', -6.0), ('N', 6.0)):
            zt = RTOP + 0.18 + 0.14
            cyl(f'LanternRod_{s}{e}', 0.025, 0.25, (x, y, zt + 0.12), LAMP, 8)
            box(f'LanternBase_{s}{e}', (0.24, 0.24, 0.05), (x, y, zt + 0.27), LAMP, 0.01, 1)
            box(f'LanternGlass_{s}{e}', (0.17, 0.17, 0.24), (x, y, zt + 0.415), GLOW, 0.01, 1)
            for cx in (-0.1, 0.1):
                for cy in (-0.1, 0.1):
                    box(f'LanternFrame_{s}{e}', (0.03, 0.03, 0.26), (x + cx, y + cy, zt + 0.415), LAMP, 0.0)
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.2, radius2=0.03, depth=0.14,
                                            location=(x, y, zt + 0.6), rotation=(0, 0, math.radians(45)))
            c = bpy.context.object; c.name = f'LanternRoof_{s}{e}'; c.data.materials.append(LAMP)
            cyl(f'LanternTop_{s}{e}', 0.03, 0.06, (x, y, zt + 0.69), LAMP, 8)
    # --- end ramps (outside the flat 12-unit span), down to z ~0.1
    for e, sgn in (('S', -1), ('N', 1)):
        rl, drop = 2.3, TOP - 0.12
        ang = math.atan2(drop, rl); L = math.hypot(rl, drop)
        for i in range(int(L / 0.3)):
            d = 0.3 * (i + 0.5)
            yy = sgn * 6.0 + sgn * d * math.cos(ang); zz = TOP - d * math.sin(ang) - PT / 2
            o = plank(f'RampPlank_{e}{i}', (2.4 + RNG.uniform(-0.05, 0.05), 0.265, PT), (0, yy, zz), PLANK, 0.02, long_axis=0)
            pivot(o, (-sgn * ang, 0, 0))
        for x in (-0.95, 0.95):
            o = plank(f'RampStringer_{e}{x:+.0f}', (0.16, L, 0.22),
                      (x, sgn * 6.0 + sgn * L / 2 * math.cos(ang), TOP - PT - 0.11 - L / 2 * math.sin(ang)), POST, 0.02, long_axis=1)
            pivot(o, (-sgn * ang, 0, 0))
    export('bridge')

# ================================================================ DOCK
def build_dock():
    reset()
    global RNG; RNG = np.random.default_rng(23)
    PLANK = tex_mat('Plank', wood_image('DockPlankWood', (0.52, 0.37, 0.24), 4, weather=0.45), 0.85)
    POST = tex_mat('Post', wood_image('DockPostWood', (0.34, 0.24, 0.15), 5, weather=0.3), 0.85)
    RAIL = tex_mat('Rail', wood_image('DockBeamWood', (0.45, 0.3, 0.17), 6, weather=0.2), 0.75)
    IRON = metal('Iron', (0.08, 0.08, 0.09), 0.45, 0.75)
    ROPE = tex_mat('Rope', rope_image(), 0.95)
    WET = mat('WetWood', (0.1, 0.09, 0.06), 0.35)

    TOP = 0.45; PT = 0.09
    pitch, n = 0.28, 25          # 25 * 0.28 = 7.0
    for i in range(n):
        y = -3.5 + pitch * (i + 0.5)
        l = 1.8 + RNG.uniform(-0.04, 0.03); xo = RNG.uniform(-0.03, 0.03)
        plank(f'Plank_{i:02d}', (l, pitch - 0.035, PT), (xo, y, TOP - PT / 2), PLANK, 0.018, long_axis=0)
    # joists under the planks
    for k, x in enumerate((-0.6, 0.0, 0.6)):
        plank(f'Joist_{k}', (0.14, 7.0, 0.2), (x, 0, TOP - PT - 0.1), POST, 0.025)
    # low edge beams (curb) on both long sides
    for s, x in (('L', -0.86), ('R', 0.86)):
        plank(f'EdgeBeam_{s}', (0.14, 7.05, 0.14), (x, 0, TOP + 0.07), RAIL, 0.03, long_axis=1)
        plank(f'Fascia_{s}', (0.08, 7.1, 0.24), (x + (-0.06 if x < 0 else 0.06), 0, TOP - 0.12), RAIL, 0.02, long_axis=1)
    plank('EndBeam_N', (1.86, 0.1, 0.24), (0, 3.52, TOP - 0.12), RAIL, 0.02)
    # piles with rope wraps
    pile_ys = (-3.3, -1.1, 1.1, 3.3)
    for j, y in enumerate(pile_ys):
        plank(f'CapBeam_{j}', (2.1, 0.22, 0.2), (0, y, TOP - PT - 0.2 - 0.1), POST, 0.025)
        for s, x in (('L', -0.98), ('R', 0.98)):
            ztop = TOP + (0.42 if j in (0, 3) else 0.12)
            h = ztop + 1.5
            wood_cyl(f'Pile_{j}{s}', 0.13, h, (x, y, -1.5 + h / 2), POST, 20)
            cyl(f'PileCap_{j}{s}', 0.12, 0.04, (x, y, ztop + 0.01), WET, 20, bevel=0.015)
            cyl(f'PileWet_{j}{s}', 0.136, 0.45, (x, y, -0.08), WET, 20)
            if j in (0, 3) or s == 'L':
                rope_wrap(f'RopeWrap_{j}{s}', x, y, ztop - 0.12, 0.13, ROPE, 3 if j in (0, 3) else 2)
    # mooring cleats on the edge beams
    def cleat(name, x, y):
        zc = TOP + 0.14
        box(f'{name}_Base', (0.1, 0.12, 0.05), (x, y, zc + 0.025), IRON, 0.015, 2)
        for dy in (-0.05, 0.05):
            box(f'{name}_Leg', (0.06, 0.04, 0.06), (x, y + dy, zc + 0.07), IRON, 0.012, 2)
        box(f'{name}_Horn', (0.07, 0.34, 0.05), (x, y, zc + 0.115), IRON, 0.022, 3)
    cleat('Cleat_L', -0.86, -0.6); cleat('Cleat_R', 0.86, 1.6); cleat('Cleat_R2', 0.86, -2.4)
    # a short coil of rope near a cleat
    for i in range(3):
        ring_torus(f'RopeCoil_{i}', 0.16 - i * 0.035, 0.028, (-0.5, -1.0, TOP + 0.03 + i * 0.045), ROPE, 24, 8)
    # ladder at the lake end (y = +3.5), going down into the water
    ly = 3.62; lw = 0.25
    lift, gr = 0.62, 0.17          # grab hoops rise above the deck so the ladder reads from afar
    for s, x in (('L', -lw), ('R', lw)):
        rl = 1.65 + lift
        cyl(f'LadderRail_{s}', 0.028, rl, (x, ly, TOP + lift - rl / 2), IRON, 12)
        half_ring(f'LadderGrab_{s}', gr, 0.028, (x, ly - gr, TOP + lift), IRON, rot=(0, 0, math.radians(90)))
        cyl(f'LadderFoot_{s}', 0.028, lift, (x, ly - 2 * gr, TOP + lift / 2), IRON, 12)
        cyl(f'LadderFootPlate_{s}', 0.06, 0.025, (x, ly - 2 * gr, TOP + 0.0125), IRON, 12, bevel=0.008)
        box(f'LadderBracket_{s}', (0.06, 0.14, 0.04), (x, ly - 0.06, TOP - 0.3), IRON, 0.01, 1)
    for k in range(5):
        z = TOP - 0.3 - k * 0.3
        cyl(f'LadderRung_{k}', 0.024, 2 * lw, (0, ly, z), IRON, 10, rot=(0, math.radians(90), 0))
    # tidy up hierarchy-free export
    export('dock')

build_bridge()
build_dock()
