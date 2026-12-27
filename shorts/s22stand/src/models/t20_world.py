# #20 "I Was Too Big For The Door": THE WORLD PIECES (world part, 2026-12-26). Real scale (1 u = 1 m; R6 Daniel 2.23).
# Blender Z-up, FRONT = -Y (= +Z in three.js). Origin = the ground centre unless noted. Used by web/story/m20/world20.js.
#   t20_crag_a/b/c  JAGGED ROCK SPIRES for the mountain crest (SCRIPT "a jagged grey mountain"): a cluster of faceted pinnacles
#                   (flat-shaded, leaning, strata ledges), grey cracked-rock texture 'CragRock' + paler weathered tops 'CragTop'.
#                   a: 4 pinnacles, 26 x 18 base, 40 tall; b: 3 pinnacles, 18 x 14, 30 tall; c: a broken tooth ridge, 30 x 10, 22 tall.
#                   The origin is at the base centre; the base sinks 3 m below z 0 (sink it into the ridge slope).
#   t20_mirror      Daniel's STANDING (cheval) MIRROR: an oval walnut frame on two turned posts + bridge feet, tilted back 4 deg on
#                   brass pivots. 'Glass' (the oval glass, material 'MirrorGlass': world20.js swaps it for a three.js Reflector),
#                   'Frame' (wood, brass). Empty 'GlassC' = the glass centre (extras rx, rz = the glass half sizes, tilt). 1.95 tall.
#   t20_haycart     THE HAY CART (line 25: a popped Puff drops into it): a slatted farm cart 3.6 x 2.0, two big spoked wheels
#                   (r 0.78), shafts resting on a prop, a heaped HAY load ('Hay', straw texture) + loose straws + a pitchfork.
#                   Empty 'HaySpot' = the top of the hay heap (z 2.0). Nodes 'Cart', 'Hay', 'WheelL', 'WheelR' (pivot = axle).
#   t20_chunks      DEBRIS chunks for the dust / debris helpers (instanced in three.js, one node each at the origin):
#                   'ChStone' (a dressed wall stone 0.55), 'ChBrick' (a red wall brick 0.42 x 0.2 x 0.16, the wall's brick),
#                   'ChCoping' (a coping slab 0.7), 'ChGravel' (a gravel lump 0.14), 'ChCobble' (a grey cobble 0.22),
#                   'ChRock' (a grey Stomper-rock shard 0.6 with an orange crack face), 'ChSplinter' (an oak splinter 0.7).
# Run: python3 src/models/t20_world.py [crag mirror haycart chunks]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t18_world import *
import houses as HK
from interior import torus
import math

def export_x(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_apply=False, export_extras=True, export_yup=True)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('exported', name, 'tris', tris, 'nodes', sorted(o.name for o in bpy.data.objects if o.parent is None))

def flat(o):
    for p in o.data.polygons: p.use_smooth = False
    return o

def mesh_from(name, verts, faces, m):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

# ------------------------------------------------------------------------------------------------------------- CRAGS
def rock_mats(seed):
    base = HK.stone_tex((0.47, 0.47, 0.49), seed, n=256, cells=60)
    st = 1 + 0.12 * HK.pn(256, 256, 3, 40, seed + 5)[..., None]            # horizontal strata bands
    rock = T('CragRock', base * st, 0.95)
    top = T('CragTop', HK.stone_tex((0.62, 0.62, 0.63), seed + 1, n=256, cells=40), 0.95)
    return rock, top

def pinnacle(r, cx, cy, h, w, lean, sides=9, rings=12):
    """A faceted jagged rock tooth: rings of `sides` verts shrinking to a broken top; each side keeps its own depth all the way
    up (so the flanks read as long vertical rock ribs, not a twisted cone), ledge steps every few rings, the whole thing leaning."""
    V, F = [], []
    a0 = r.uniform(0, 2 * PI); sideF = [r.uniform(0.68, 1.18) for s in range(sides)]
    step = [1.0 + (0.1 if k % 4 == 2 else 0) for k in range(rings)]
    for k in range(rings):
        u = k / (rings - 1); z = -3 + (h + 3) * u
        rad = w * (1 - 0.88 * u) ** 0.9 * step[k] * (1 + r.uniform(-0.05, 0.05))
        for s in range(sides):
            a = a0 + 2 * PI * s / sides + 0.03 * k + r.uniform(-0.06, 0.06); rr = rad * sideF[s] * r.uniform(0.92, 1.08)
            V.append((cx + lean[0] * u * h + rr * math.cos(a), cy + lean[1] * u * h + rr * math.sin(a) * 0.8, z + r.uniform(-0.25, 0.25)))
    apex = len(V); V.append((cx + lean[0] * h + r.uniform(-0.4, 0.4) * w * 0.3, cy + lean[1] * h, h + r.uniform(0.5, 2.0)))
    for k in range(rings - 1):
        for s in range(sides):
            a, b = k * sides + s, k * sides + (s + 1) % sides; c, d = a + sides, b + sides
            F.append((a, b, d)); F.append((a, d, c))
    for s in range(sides): F.append(((rings - 1) * sides + s, (rings - 1) * sides + (s + 1) % sides, apex))
    F.append(tuple(range(sides - 1, -1, -1)))
    return V, F

def crag(name, seed, spec, ledges=4):
    reset(); r = np.random.default_rng(seed)
    rock, top = rock_mats(seed)
    P = []
    for (cx, cy, h, w, lx, ly) in spec:
        V, F = pinnacle(r, cx, cy, h, w, (lx, ly))
        o = mesh_from('pin', V, F, rock); o.data.materials.append(top)
        for p in o.data.polygons:                         # the upper third and the up-facing facets weather paler
            if p.center.z > h * 0.72 or (p.normal.z > 0.75 and p.center.z > 2): p.material_index = 1
        uvp(o, 1 / 7.0); flat(o); P.append(o)
    # strata ledges: flat-topped slabs sticking out of the spires' flanks
    for k in range(ledges):
        cx, cy, h, w, lx, ly = spec[k % len(spec)]; z = r.uniform(0.2, 0.55) * h; a = r.uniform(0, 2 * PI)
        d = w * (1 - z / h) ** 0.85 * 0.85
        o = HK.tb((r.uniform(3, 6), r.uniform(2, 3.5), r.uniform(0.9, 1.6)), (cx + lx * z + d * math.cos(a), cy + ly * z + d * math.sin(a) * 0.8, z), rock, 1 / 7.0, 0.15)
        rot(o, rx=r.uniform(-0.12, 0.12), ry=r.uniform(-0.12, 0.12), rz=a, about=o.location); flat(o); P.append(o)
    # boulders round the foot
    for k in range(7):
        sp = spec[int(r.integers(0, len(spec)))]; a = r.uniform(0, 2 * PI); d = sp[3] * r.uniform(1.0, 1.5)
        o = ico(r.uniform(1.2, 2.6), (sp[0] + d * math.cos(a), sp[1] + d * math.sin(a) * 0.8, 0.2), rock, 1)
        o.scale = (1, r.uniform(0.7, 1.0), r.uniform(0.55, 0.8)); apply(o)
        for v in o.data.vertices: v.co *= r.uniform(0.85, 1.12)
        uvp(o, 1 / 7.0); flat(o); P.append(o)
    join(P, 'Crag')
    export_x(name)

def crags():
    crag('t20_crag_a', 101, [(0, 0, 40, 11, 0.04, 0.0), (-10, 2, 26, 9.0, -0.1, 0.03), (10, -1, 31, 9.5, 0.08, -0.02), (3, 6, 17, 8.0, 0.0, 0.08)])
    crag('t20_crag_b', 102, [(0, 0, 30, 9.0, -0.05, 0.0), (8, 1, 21, 7.5, 0.12, 0.0), (-7, -2, 15, 7.0, -0.14, 0.05)], 3)
    crag('t20_crag_c', 103, [(-12, 0, 18, 7.0, -0.08, 0), (-5, 1, 22, 7.5, 0.0, 0), (2, -1, 14, 6.5, 0.06, 0), (8, 0, 19, 7.0, 0.1, 0), (14, 1, 11, 6.0, 0.15, 0)], 5)

# ------------------------------------------------------------------------------------------------------------- MIRROR
def ring_frame(rx, rz, zc, w, d, m, y=0.0, n=64):
    """an elliptical frame: a rectangular section (w in the glass plane, d deep) swept round the ellipse rx x rz."""
    bm = bmesh.new(); L = []
    for k in range(n):
        a = 2 * PI * k / n; c, s = math.cos(a), math.sin(a)
        nx, nz = c / rx, s / rz; ln = math.hypot(nx, nz); nx, nz = nx / ln, nz / ln
        px, pz = rx * c, zc + rz * s
        ring = []
        for (dw, dd) in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)):
            ring.append(bm.verts.new((px + nx * dw, y + dd, pz + nz * dw)))
        L.append(ring)
    for k in range(n):
        A, B = L[k], L[(k + 1) % n]
        for j in range(4): bm.faces.new((A[j], B[j], B[(j + 1) % 4], A[(j + 1) % 4]))
    me = bpy.data.meshes.new('ring'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('ring', me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth(); return o

def ellipse_disc(rx, rz, zc, y, m, name, n=64, flip=False):
    V = [(0, y, zc)] + [(rx * math.cos(2 * PI * k / n), y, zc + rz * math.sin(2 * PI * k / n)) for k in range(n)]
    F = [((0, 1 + (k + 1) % n, 1 + k) if not flip else (0, 1 + k, 1 + (k + 1) % n)) for k in range(n)]
    o = mesh_from(name, V, F, m)
    me = o.data; me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co; me.uv_layers[0].data[li].uv = (v.x / (2 * rx) + 0.5, (v.z - zc) / (2 * rz) + 0.5)
    return o

def mirror():
    reset()
    wood = T('MirrorWood', HK.plank_tex((0.36, 0.2, 0.11), 41, planks=2), 0.45)
    brass = pmat('MirrorBrass', (0.86, 0.66, 0.3), 0.3, 0.85)
    glass = pmat('MirrorGlass', (0.82, 0.86, 0.9), 0.05, 1.0)
    back = T('MirrorBack', HK.plank_tex((0.3, 0.17, 0.09), 43, planks=5), 0.7)
    RX, RZ, ZC, TILT = 0.36, 0.72, 1.12, math.radians(4)
    F = []
    F.append(ring_frame(RX + 0.045, RZ + 0.045, ZC, 0.1, 0.07, wood))
    F.append(ring_frame(RX + 0.1, RZ + 0.1, ZC, 0.025, 0.05, wood, y=0.01))        # the outer bead
    F.append(ellipse_disc(RX + 0.02, RZ + 0.02, ZC, 0.03, back, 'back', flip=True))  # the back board (faces +Y)
    F.append(sph(0.045, (0, -0.01, ZC + RZ + 0.13), wood, (1, 0.7, 1.3), 12, 8))    # the crest finial
    fr = join(F, 'Frame')
    g = ellipse_disc(RX, RZ, ZC, -0.012, glass, 'Glass')                          # faces -Y (the room)
    for o in (fr, g): rot(o, rx=-TILT, about=(0, 0, ZC))
    S = []
    for sx in (-1, 1):
        x = sx * (RX + 0.2)
        S.append(cyl('post', 0.035, 1.42, (x, 0, 0.13 + 0.71), wood, 16))
        for zz in (0.5, 1.0, 1.5): S.append(sph(0.05, (x, 0, zz), wood, (1, 1, 0.6), 14, 8))   # turned rings
        S.append(sph(0.055, (x, 0, 1.58), wood, (1, 1, 1.1), 14, 8))                          # finial
        S.append(cyl('pivot', 0.04, 0.12, (x - sx * 0.07, 0, ZC), brass, 16, rot=(0, PI / 2, 0)))
        S.append(HK.tb((0.11, 0.62, 0.09), (x, 0, 0.12), wood, 4, 0.03))                        # bridge foot
        for sy in (-1, 1): S.append(sph(0.05, (x, sy * 0.3, 0.05), wood, (1.2, 1.3, 1), 12, 8))  # toes
    S.append(cyl('stretcher', 0.025, 2 * (RX + 0.2), (0, 0, 0.32), wood, 12, rot=(0, PI / 2, 0)))
    st = join(S, 'Stand'); fr2 = join([fr, st], 'Frame')
    e = node_empty('GlassC', (0, -0.012, ZC)); e['rx'] = RX; e['rz'] = RZ; e['tilt'] = TILT
    export_x('t20_mirror')

# ------------------------------------------------------------------------------------------------------------- HAY CART
def straw_tex(seed, n=256):
    r = np.random.default_rng(seed)
    base = np.array((0.86, 0.68, 0.3)); a = np.ones((n, n)) * 0.92
    for k in range(900):                                     # straw strokes
        x0, y0 = r.uniform(0, n, 2); ang = r.uniform(-0.5, 0.5) + (PI / 2 if r.random() < 0.3 else 0); L = r.uniform(12, 50)
        tone = r.uniform(0.7, 1.25)
        for t in np.linspace(0, 1, int(L)):
            xx, yy = int(x0 + math.cos(ang) * L * t) % n, int(y0 + math.sin(ang) * L * t) % n; a[yy, xx] = tone
    a = a * (1 + 0.12 * HK.pn(n, n, 20, 20, seed + 3))
    return base[None, None] * a[..., None]

def haycart():
    reset(); r = np.random.default_rng(55)
    wood = T('CartWood', HK.plank_tex((0.56, 0.38, 0.22), 51, planks=6), 0.8)
    dark = T('CartWoodDark', HK.plank_tex((0.36, 0.24, 0.14), 52, planks=3), 0.8)
    iron = pmat('CartIron', (0.16, 0.16, 0.17), 0.5, 0.7)
    hay = T('Hay', straw_tex(53), 0.95)
    hay2 = T('HayLoose', straw_tex(54) * 1.08, 0.95)
    L, Wd, ZB = 3.6, 2.0, 0.95                       # bed length (Y), width (X), bed top
    C = []
    C.append(HK.tb((Wd, L, 0.1), (0, 0, ZB - 0.05), wood, 1.2, 0.01))                         # bed planks
    for sx in (-1, 1): C.append(HK.tb((0.14, L + 0.3, 0.16), (sx * (Wd / 2 - 0.07), 0, ZB - 0.18), dark, 1.5, 0.02))   # side beams
    for yy in (-L / 2 + 0.2, 0, L / 2 - 0.2): C.append(HK.tb((Wd + 0.1, 0.12, 0.12), (0, yy, ZB - 0.16), dark, 1.5, 0.02))
    # slatted sides + ends: posts + three rails
    for sx in (-1, 1):
        for k in range(6):
            yy = -L / 2 + 0.08 + k * (L - 0.16) / 5; C.append(HK.tb((0.08, 0.08, 0.78), (sx * (Wd / 2 - 0.04), yy, ZB + 0.39), dark, 2, 0.01))
        for zz in (0.22, 0.48, 0.74): C.append(HK.tb((0.05, L, 0.11), (sx * (Wd / 2 - 0.02), 0, ZB + zz), wood, 1.5, 0.01))
    for sy in (-1, 1):
        for zz in (0.22, 0.48, 0.74): C.append(HK.tb((Wd, 0.05, 0.11), (0, sy * (L / 2 - 0.02), ZB + zz), wood, 1.5, 0.01))
    # axle + shafts (forward -Y, resting on a prop stick)
    C.append(cyl('axle', 0.07, Wd + 0.5, (0, 0.2, 0.78), iron, 12, rot=(0, PI / 2, 0)))
    for sx in (-1, 1):
        o = HK.tb((0.1, 2.8, 0.1), (sx * 0.62, -L / 2 - 1.2, 0.62), dark, 2, 0.02); rot(o, rx=0.17, about=(sx * 0.62, -L / 2, ZB - 0.2)); C.append(o)
    C.append(HK.tb((0.08, 0.08, 0.5), (0, -L / 2 - 2.2, 0.25), dark, 2, 0.01))
    C.append(HK.tb((1.3, 0.08, 0.08), (0, -L / 2 - 2.2, 0.42), dark, 2, 0.01))
    cart = join(C, 'Cart')
    # wheels: hub, 12 spokes, felloe ring, iron tyre (axis X)
    for sx, nm in ((-1, 'WheelL'), (1, 'WheelR')):
        x = sx * (Wd / 2 + 0.16); R = 0.78; Wl = []
        Wl.append(cyl('hub', 0.13, 0.24, (x, 0.2, 0.78), dark, 16, rot=(0, PI / 2, 0)))
        for k in range(12):
            a = 2 * PI * k / 12
            o = HK.tb((0.05, 0.07, R - 0.12), (x, 0.2, 0.78 + (R - 0.12) / 2), wood, 2, 0.005); rot(o, rx=a, about=(x, 0.2, 0.78)); Wl.append(o)
        Wl.append(torus('felloe', R - 0.05, 0.06, (x, 0.2, 0.78), wood, rot=(0, PI / 2, 0), major=36, minor=8))
        Wl.append(torus('tyre', R, 0.035, (x, 0.2, 0.78), iron, rot=(0, PI / 2, 0), major=36, minor=6))
        w = join(Wl, nm); set_origin(w, Vector((x, 0.2, 0.78)))
    # the hay heap: a displaced squashed dome filling the bed and heaping to z 2.0
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=1)
    h = bpy.context.object; h.name = 'Hay'
    for v in h.data.vertices:
        x, y, z = v.co
        z2 = max(z, -0.05)
        n = 1 + 0.08 * math.sin(x * 9 + y * 5) * math.cos(y * 7 - x * 3) + 0.05 * math.sin(x * 23 + z * 17)
        v.co = (x * (Wd / 2 - 0.05) * n, y * (L / 2 - 0.05) * n, ZB + 0.05 + z2 * 1.0 * n)
    uvp(h, 0.9); h.data.materials.append(hay); bpy.ops.object.shade_smooth()
    S = [h]
    for k in range(60):                                   # loose straws sticking out + on the ground
        on = k < 44
        if on:
            a = r.uniform(0, 2 * PI); rr = r.uniform(0.3, 1.0)
            p = (math.cos(a) * rr * Wd / 2, math.sin(a) * rr * L / 2, ZB + 0.15 + (1 - rr * rr) ** 0.5 * 0.95)
        else:
            p = (r.uniform(-1.6, 1.6), r.uniform(-2.4, 2.4), 0.02)
        o = HK.tb((0.02, r.uniform(0.25, 0.5), 0.02), p, hay2, 4); rot(o, rx=r.uniform(-1.2, 1.2) if on else 0, rz=r.uniform(-PI, PI), about=p); S.append(o)
    join(S, 'Hay')
    # a pitchfork leaning on the back
    PF = [cyl('handle', 0.025, 1.7, (0, 0, 0.85), wood, 10)]
    PF.append(HK.tb((0.32, 0.03, 0.04), (0, 0, 1.72), iron, 4))
    for k in range(4): PF.append(cyl('tine', 0.012, 0.36, (-0.13 + k * 0.087, 0, 1.9), iron, 6))
    pf = join(PF, 'Fork'); rot(pf, rx=-0.32, about=(0, 0, 0)); pf.location = (0.55, L / 2 + 0.55, 0.0)
    node_empty('HaySpot', (0, 0, 2.0))
    export_x('t20_haycart')

# ------------------------------------------------------------------------------------------------------------- CHUNKS
def chunks():
    reset(); r = np.random.default_rng(77)
    stone = T('ChunkStone', HK.stone_tex((0.62, 0.6, 0.56), 71, n=128, cells=8), 0.92)
    brick = T('ChunkBrick', HK.brick_tex((0.68, 0.3, 0.22), 72, rows=2, per=1, mortar=(0.7, 0.66, 0.6)), 0.9)
    cop = T('ChunkCoping', HK.plaster_tex((0.66, 0.64, 0.6), 73), 0.9)
    grav = mat('ChunkGravel', (0.5, 0.49, 0.47), 0.95)
    cob = T('ChunkCobble', HK.stone_tex((0.55, 0.54, 0.52), 74, n=64, cells=3), 0.9)
    rock = T('ChunkRock', HK.stone_tex((0.4, 0.4, 0.42), 75, n=128, cells=12), 0.95)
    glow = emat('ChunkGlow', (1.0, 0.45, 0.1), 3.0)
    oak = T('ChunkOak', HK.plank_tex((0.36, 0.22, 0.12), 76, planks=2), 0.75)
    def jitter(o, a):
        for v in o.data.vertices: v.co += Vector((r.uniform(-a, a), r.uniform(-a, a), r.uniform(-a, a)))
        return o
    o = jitter(HK.tb((0.55, 0.42, 0.34), (0, 0, 0), stone, 2, 0.05), 0.03); flat(o); o.name = 'ChStone'
    o = HK.tb((0.42, 0.2, 0.16), (0, 0, 0), brick, 2.4, 0.015); o.name = 'ChBrick'
    o = jitter(HK.tb((0.7, 0.5, 0.14), (0, 0, 0), cop, 1.5, 0.03), 0.02); o.name = 'ChCoping'
    o = ico(0.07, (0, 0, 0), grav, 1); jitter(o, 0.02); flat(o); o.name = 'ChGravel'
    o = ico(0.11, (0, 0, 0), cob, 2); o.scale = (1, 1, 0.6); apply(o); jitter(o, 0.012); o.name = 'ChCobble'
    o = ico(0.3, (0, 0, 0), rock, 1); o.scale = (1, 0.8, 0.7); apply(o); jitter(o, 0.06); o.data.materials.append(glow)
    for p in o.data.polygons:
        if p.normal.y < -0.8: p.material_index = 1
    uvp(o, 2); flat(o); o.name = 'ChRock'
    o = HK.tb((0.12, 0.06, 0.7), (0, 0, 0), oak, 2, 0.0)
    for v in o.data.vertices:
        if v.co.z > 0.3: v.co.x *= 0.3; v.co.y *= 0.4
    flat(o); o.name = 'ChSplinter'
    export_x('t20_chunks')

if __name__ == '__main__':
    A = sys.argv[1:] or ['crag', 'mirror', 'haycart', 'chunks']
    if 'crag' in A: crags()
    if 'mirror' in A: mirror()
    if 'haycart' in A: haycart()
    if 'chunks' in A: chunks()
