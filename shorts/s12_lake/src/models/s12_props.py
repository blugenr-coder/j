# s12 "You Go, I Go": the only NEW models of video #12 (tiny props, lake kit style: chunky, bevelled, flat colours).
#   c12_crayon.glb  Mia's purple crayon: wax body + darker paper band + cone tip. 0.30 long, r 0.04 (a little chunky so it
#                   reads at a medium shot; Roblox hand = 0.4 wide at AV_SCALE). Lies along +Z (three.js), tip at +Z.
#                   Nodes: Crayon (root), Tip (empty at the tip), Grip (empty at the middle).
#   c12_slip.glb    a paper slip 0.48 x 0.26, 0.012 thick, with a soft bend (not a flat card). Materials SlipFace (top, UV 0..1
#                   over the face: the engine draws the name on it), SlipBack, SlipEdge. Lies flat (face up +Y in three.js),
#                   long side along X. Node Grip (empty at one short end, where a hand holds it).
# Run: python3 src/models/s12_props.py   (bpy as a module; writes assets/c12_*.glb)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import bpy, bmesh, math

def crayon():
    reset()
    wax = mat('CrayonWax', (0.42, 0.16, 0.72), 0.45)
    band = mat('CrayonPaper', (0.25, 0.08, 0.46), 0.8)
    stripe = mat('CrayonStripe', (0.92, 0.9, 0.98), 0.8)
    root = bpy.data.objects.new('Crayon', None); bpy.context.collection.objects.link(root)
    L, R = 0.30, 0.04
    # Blender: along +Y here, rotated so that glTF +Z = Blender -Y ... keep simple: build along Blender -Y (= three.js +Z)
    body = cyl('CrayonBody', R, L * 0.78, (0, -L * 0.78 / 2 + 0.0, 0), wax, verts=10, rot=(math.pi / 2, 0, 0), bevel=0.006)
    body.location = (0, 0, 0); body.parent = root
    # body spans y -0.117..0.117 (centred). paper band over the back 60 %
    pb = cyl('CrayonBand', R * 1.07, L * 0.44, (0, 0.03, 0), band, verts=10, rot=(math.pi / 2, 0, 0)); pb.parent = root
    for k, y in enumerate((-0.02, 0.08)):
        s = cyl('CrayonStripe%d' % k, R * 1.09, 0.012, (0, y, 0), stripe, verts=10, rot=(math.pi / 2, 0, 0)); s.parent = root
    # cone tip at -Y (three.js +Z)
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=R, radius2=R * 0.25, depth=0.07, location=(0, -0.117 - 0.035, 0), rotation=(math.pi / 2, 0, 0))
    tip = bpy.context.object; tip.name = 'CrayonTip'; tip.data.materials.append(wax); tip.parent = root
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    e = bpy.data.objects.new('Tip', None); e.location = (0, -0.19, 0); e.parent = root; bpy.context.collection.objects.link(e)
    g = bpy.data.objects.new('Grip', None); g.location = (0, 0.0, 0); g.parent = root; bpy.context.collection.objects.link(g)
    export('c12_crayon')

def slip():
    reset()
    face = mat('SlipFace', (0.97, 0.95, 0.88), 0.9)
    back = mat('SlipBack', (0.93, 0.91, 0.84), 0.9)
    edge = mat('SlipEdge', (0.88, 0.86, 0.8), 0.9)
    W, D, T = 0.48, 0.26, 0.012
    me = bpy.data.meshes.new('Slip'); ob = bpy.data.objects.new('Slip', me); bpy.context.collection.objects.link(ob)
    for m in (face, back, edge): me.materials.append(m)
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    NX = 12
    bend = lambda u: 0.018 * math.sin(math.pi * u)          # a soft arch along the long side (paper, not a card)
    top, bot = [], []
    for i in range(NX + 1):
        u = i / NX; x = -W / 2 + W * u; z = bend(u)
        top.append((bm.verts.new((x, -D / 2, z + T / 2)), bm.verts.new((x, D / 2, z + T / 2))))
        bot.append((bm.verts.new((x, -D / 2, z - T / 2)), bm.verts.new((x, D / 2, z - T / 2))))
    def quad(vs, mi, uvs=None):
        f = bm.faces.new(vs); f.material_index = mi
        if uvs:
            for l, c in zip(f.loops, uvs): l[uv].uv = c
        return f
    for i in range(NX):
        u0, u1 = i / NX, (i + 1) / NX
        # top face (normal +Z): order a0, a1, b1, b0 counter-clockwise from above
        quad([top[i][0], top[i + 1][0], top[i + 1][1], top[i][1]], 0, [(u0, 0), (u1, 0), (u1, 1), (u0, 1)])
        quad([bot[i][1], bot[i + 1][1], bot[i + 1][0], bot[i][0]], 1, [(u0, 1), (u1, 1), (u1, 0), (u0, 0)])
        quad([bot[i][0], bot[i + 1][0], top[i + 1][0], top[i][0]], 2)
        quad([top[i][1], top[i + 1][1], bot[i + 1][1], bot[i][1]], 2)
    quad([bot[0][1], bot[0][0], top[0][0], top[0][1]], 2)
    quad([bot[NX][0], bot[NX][1], top[NX][1], top[NX][0]], 2)
    bm.normal_update(); bm.to_mesh(me); bm.free()
    g = bpy.data.objects.new('Grip', None); g.location = (-W / 2 + 0.05, 0, 0); g.parent = ob; bpy.context.collection.objects.link(g)
    export('c12_slip')

crayon(); slip()
