# #15 "Never Stop Running": GRANDPA's parts + the dark-shape cloak (CAST part). Run: cd s15run && python3 src/models/t15_gpa.py
# -> assets/t15_gpa.glb       nodes in the R6 avatar's own rest space (studs, Blender Z-up, the avatar FRONT = +Y as the rbx
#                              GLBs import; head centre (0, 0, 4.5), head block +-0.6, torso x +-1 / y +-0.5 / z 2..4):
#                                gpa_beard   a full white beard round the jaw + chin (fluffy, vertex-coloured white / cream /
#                                            grey strands), the mouth window left open (|x| < 0.3, z 4.12 .. 4.34) so the face
#                                            talks; sideburns up to the ears
#                                gpa_stache  a bushy drooping moustache over the upper lip
#                                gpa_brows   two bushy white brow tufts over the eyes (in front of the face)
#                                gpa_bag     the BREAD BAG: a patched cloth satchel at his left back hip on a strap across the
#                                            torso (right shoulder -> left hip), a loaf poking out (line 25)
#                                gpa_scarf   a ragged neck scarf (dusty red)
#                              cast15.js parents each to the matching joint (Head / Torso) with the rest-pose transform.
#    assets/t15_cloak.glb      the DARK SHAPE's dust cloak (lines 3 / 23 / 28): cloak_hood (a deep hood round the head, face
#                              window in shadow) + cloak_cape (a ragged blanket over the shoulders and back to the knees,
#                              behind the arm line so the arms swing free, the legs swing under it). Same avatar space.
#    assets/t15_stick.glb      the WALKING STICK: a gnarled branch, origin = the TIP on the ground, +Z up (three: +Y), 2.45
#                              studs to the worn knob; a crook knot near the top; bark rings + knots; vertex-coloured.
import bpy, bmesh, math, os, random
from mathutils import Vector, noise

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')

def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)

def pmat(name, rgb, rough=0.8, vcol=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    if vcol:
        a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1.0
        mix.inputs[6].default_value = (*rgb, 1); nt.links.new(a.outputs['Color'], mix.inputs[7]); nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    return m

def link(o): bpy.context.collection.objects.link(o); return o

def vcolor(o, fn):
    me = o.data
    if 'Col' not in me.color_attributes: me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    ca = me.color_attributes['Col']
    for v in me.vertices: c = fn(v.co); ca.data[v.index].color = (*c, 1)

def meta_blob(name, balls, res=0.035, thresh=0.6):
    """balls: [(center, radius, (sx, sy, sz))] -> a merged smooth mesh"""
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = thresh
    for c, r, s in balls:
        e = mb.elements.new(); e.co = c; e.radius = r; e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = s
    o = link(bpy.data.objects.new(name + '_mb', mb))
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o); ob = link(bpy.data.objects.new(name, me)); return ob

def fluff(o, amp, freq, seed, keep=None):
    """displace along the normal by fBm (fluffy hair), optional keep(co) -> 0..1 weight"""
    me = o.data; me.calc_normals_split() if hasattr(me, 'calc_normals_split') else None
    bm = bmesh.new(); bm.from_mesh(me); bm.normal_update()
    off = Vector((seed * 3.1, seed * 1.7, seed * 2.3))
    for v in bm.verts:
        w = 1.0 if keep is None else keep(v.co)
        n = noise.fractal(v.co * freq + off, 0.6, 2.0, 3) ; s = noise.noise(v.co * freq * 3.3 + off)
        v.co += v.normal * amp * w * (0.6 * n + 0.4 * s)
    bm.to_mesh(me); bm.free()

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

def remove_where(o, kill):
    bm = bmesh.new(); bm.from_mesh(o.data)
    dead = [f for f in bm.faces if kill(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(o.data); bm.free()

def hair_col(seed, base=(0.95, 0.94, 0.91)):
    def f(co):
        s = noise.noise(Vector((co.x * 31 + seed, co.y * 7, co.z * 31)))   # strands: fast across, slow along
        t = noise.noise(co * 6 + Vector((seed, 0, 0)))
        k = 0.88 + 0.1 * s + 0.05 * t
        return (base[0] * k, base[1] * k, base[2] * (k - 0.03))
    return f

# ------------------------------------------------------------------------------------------------------------- grandpa
def beard(M):
    B = []
    # chin + hang (in front of the chin, below the mouth)
    B += [((0, 0.62, 3.98), 0.36, (1.3, 0.62, 0.9)), ((0, 0.66, 3.82), 0.3, (1.15, 0.6, 0.85)), ((0, 0.62, 3.68), 0.2, (0.9, 0.55, 0.9))]
    for sx in (-1, 1):
        B += [((sx * 0.3, 0.62, 3.96), 0.3, (0.9, 0.6, 0.8)),
              ((sx * 0.5, 0.52, 4.03), 0.26, (0.6, 0.7, 0.9)),       # jaw
              ((sx * 0.6, 0.3, 4.15), 0.22, (0.45, 0.8, 0.9)),       # cheek, beside the face
              ((sx * 0.63, 0.12, 4.38), 0.17, (0.4, 0.7, 1.2)),      # sideburn
              ((sx * 0.62, -0.05, 4.55), 0.12, (0.4, 0.6, 1.0))]     # up to the ears
    o = meta_blob('gpa_beard', B, res=0.03)
    # open the mouth window + keep everything out of the face and out of the head block
    def kill(c):
        if abs(c.x) < 0.33 and c.z > 4.1 and c.y > 0.3: return True                  # the mouth / face area
        if abs(c.x) < 0.5 and c.z > 4.18 and c.y > 0.35: return True                 # cheeks under the eyes stay bare
        if abs(c.x) < 0.56 and abs(c.y) < 0.56 and 3.92 < c.z < 5.08: return True    # inside the head block
        return False
    remove_where(o, kill)
    fluff(o, 0.05, 7.0, 1)
    smooth(o); vcolor(o, hair_col(1)); o.data.materials.append(M['hair']); return o

def stache(M):
    B = []
    for sx in (-1, 1):
        B += [((sx * 0.1, 0.66, 4.37), 0.12, (1.3, 0.55, 0.55)), ((sx * 0.24, 0.65, 4.33), 0.11, (1.0, 0.55, 0.6)),
              ((sx * 0.34, 0.63, 4.24), 0.085, (0.7, 0.55, 0.9))]
    o = meta_blob('gpa_stache', B, res=0.02)
    remove_where(o, lambda c: c.y < 0.6)
    fluff(o, 0.022, 14.0, 2); smooth(o); vcolor(o, hair_col(2)); o.data.materials.append(M['hair']); return o

def brows(M):
    B = []
    for sx in (-1, 1):
        B += [((sx * 0.13, 0.64, 4.8), 0.07, (1.1, 0.5, 0.55)), ((sx * 0.24, 0.64, 4.82), 0.08, (1.2, 0.5, 0.6)),
              ((sx * 0.35, 0.635, 4.79), 0.07, (1.0, 0.5, 0.55))]
    o = meta_blob('gpa_brows', B, res=0.016)
    remove_where(o, lambda c: c.y < 0.6)
    fluff(o, 0.015, 22.0, 3); smooth(o); vcolor(o, hair_col(3)); o.data.materials.append(M['hair']); return o

def tube(name, pts, r, m, verts=10, rfn=None):
    """a swept tube through pts (list of Vector), radius r (or rfn(k / n))"""
    bm = bmesh.new(); rings = []
    for k, p in enumerate(pts):
        a = pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]; a.normalize()
        u = a.cross(Vector((0, 0, 1))) if abs(a.z) < 0.9 else a.cross(Vector((1, 0, 0))); u.normalize(); w = a.cross(u)
        rr = rfn(k / (len(pts) - 1)) if rfn else r
        rings.append([bm.verts.new(p + (u * math.cos(2 * math.pi * i / verts) + w * math.sin(2 * math.pi * i / verts)) * rr) for i in range(verts)])
    for A, Bq in zip(rings, rings[1:]):
        for i in range(verts): j = (i + 1) % verts; bm.faces.new((A[i], A[j], Bq[j], Bq[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new(name, me)); o.data.materials.append(m); smooth(o); return o

def bag(M):
    parts = []
    # the satchel: a soft rounded sack at the left back hip
    b = meta_blob('bag_body', [((-0.62, -0.72, 2.45), 0.36, (1.0, 0.55, 1.1)), ((-0.62, -0.7, 2.2), 0.32, (1.05, 0.6, 0.8))], res=0.03)
    fluff(b, 0.018, 5.0, 4); smooth(b); b.data.materials.append(M['sack'])
    vcolor(b, lambda co: (lambda n: (0.9 + 0.1 * n, 0.88 + 0.1 * n, 0.84 + 0.1 * n))(noise.noise(co * 9)))
    parts.append(b)
    # a darker patch sewn on
    p = meta_blob('bag_patch', [((-0.66, -0.95, 2.32), 0.16, (1.0, 0.25, 0.9))], res=0.02); smooth(p); p.data.materials.append(M['patch']); parts.append(p)
    # the flap over the top + the loaf poking out
    f = meta_blob('bag_flap', [((-0.62, -0.72, 2.7), 0.3, (1.05, 0.62, 0.35))], res=0.025); smooth(f); f.data.materials.append(M['sack2']); parts.append(f)
    l = meta_blob('bag_loaf', [((-0.42, -0.7, 2.86), 0.16, (1.0, 0.9, 1.6)), ((-0.4, -0.7, 3.05), 0.12, (0.9, 0.8, 1.0))], res=0.02)
    smooth(l); l.data.materials.append(M['crust'])
    vcolor(l, lambda co: (lambda n: (1.0, 0.92 + 0.08 * n, 0.85 + 0.1 * n))(noise.noise(co * 14))); parts.append(l)
    # the strap: from the bag over the right shoulder, across the chest (front y 0.53, back y -0.53)
    front = [Vector(v) for v in [(-0.75, -0.52, 2.75), (-0.95, -0.25, 3.0), (-1.02, 0.25, 3.05), (-0.75, 0.535, 3.05), (0.0, 0.535, 3.5), (0.55, 0.535, 3.85), (0.75, 0.3, 4.04), (0.75, 0.0, 4.07)]]
    back = [Vector(v) for v in [(0.75, 0.0, 4.07), (0.75, -0.3, 4.04), (0.5, -0.535, 3.8), (0.0, -0.535, 3.35), (-0.45, -0.535, 2.95)]]
    parts.append(tube('bag_strapF', front, 0.05, M['strap'], 6)); parts.append(tube('bag_strapB', back, 0.05, M['strap'], 6))
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = 'gpa_bag'; return o

def scarf(M):
    o = meta_blob('gpa_scarf', [((0, 0, 4.02), 0.62, (1.65, 0.95, 0.22)), ((0.25, 0.6, 3.85), 0.17, (0.8, 0.3, 1.2))], res=0.03)
    remove_where(o, lambda c: abs(c.x) < 0.58 and abs(c.y) < 0.58 and c.z > 3.92)   # nothing inside the neck / head
    fluff(o, 0.025, 8.0, 5); smooth(o); o.data.materials.append(M['scarf'])
    vcolor(o, lambda co: (lambda n: (0.85 + 0.15 * n,) * 3)(noise.noise(co * 6))); return o

# ------------------------------------------------------------------------------------------------------------- cloak
def cloak(M):
    # the hood: a shell round the head (radius 0.86 .. 0.94), open at the front (the face window), falling onto the shoulders
    bm = bmesh.new(); NU, NV = 28, 18; rings = []
    for j in range(NV + 1):
        v = j / NV; th = -0.5 * math.pi + v * 1.3 * math.pi       # from the shoulders round over the top to the brow
        ring = []
        for i in range(NU + 1):
            u = i / NU; ph = 0.3 + u * (2 * math.pi - 0.6)          # the front gap (ph near 0 = +Y)
            r = 0.9 + 0.04 * noise.noise(Vector((u * 6, v * 6, 1)))
            x = r * math.sin(ph) * math.cos(th) * 1.05; y = r * math.cos(ph) * math.cos(th); z = 4.5 + r * math.sin(th) * 1.08
            if th < 0: x *= 1 + 0.5 * (-th); y = y * (1 + 0.25 * (-th)) - 0.12 * (-th)   # flare out over the shoulders
            ring.append(bm.verts.new((x, y + 0.08 * (1 - v), z)))
        rings.append(ring)
    for A, Bq in zip(rings, rings[1:]):
        for i in range(NU): bm.faces.new((A[i], A[i + 1], Bq[i + 1], Bq[i]))
    me = bpy.data.meshes.new('cloak_hood'); bm.to_mesh(me); bm.free(); hood = link(bpy.data.objects.new('cloak_hood', me))
    sol = hood.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.06; bpy.context.view_layer.objects.active = hood; bpy.ops.object.modifier_apply(modifier='s')
    fluff(hood, 0.03, 4.0, 6); smooth(hood); hood.data.materials.append(M['cloak'])
    vcolor(hood, lambda co: (lambda n: (0.8 + 0.2 * n,) * 3)(noise.noise(co * 3)))
    # the cape: a ragged blanket round the back and sides, from the shoulders (z 4.05) to the knees (z ~1.0), behind the arm line
    bm = bmesh.new(); NU, NV = 30, 22; rings = []
    for j in range(NV + 1):
        v = j / NV; z = 4.1 - v * 3.0
        ring = []
        for i in range(NU + 1):
            u = i / NU; a = math.pi * (0.06 + 0.88 * u)            # round the back: from the left side (a ~0) to the right (a ~pi)
            rx = 1.12 + 0.55 * v + 0.05 * noise.noise(Vector((u * 5, v * 5, 3))); ry = 0.62 + 0.75 * v
            x = -rx * math.cos(a); y = -ry * math.sin(a) - 0.02
            fold = 0.05 * math.sin(u * 22 + v * 3) * v                 # hanging folds
            y -= abs(fold); zz = z
            if j == NV: zz += 0.18 * noise.noise(Vector((u * 9, 0, 7))) + 0.12 * math.sin(u * 37)   # ragged hem
            ring.append(bm.verts.new((x, y, zz)))
        rings.append(ring)
    for A, Bq in zip(rings, rings[1:]):
        for i in range(NU): bm.faces.new((A[i], A[i + 1], Bq[i + 1], Bq[i]))
    me = bpy.data.meshes.new('cloak_cape'); bm.to_mesh(me); bm.free(); cape = link(bpy.data.objects.new('cloak_cape', me))
    sol = cape.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.05; bpy.context.view_layer.objects.active = cape; bpy.ops.object.modifier_apply(modifier='s')
    fluff(cape, 0.03, 3.0, 7); smooth(cape); cape.data.materials.append(M['cloak'])
    vcolor(cape, lambda co: (lambda n: (0.75 + 0.25 * n,) * 3)(noise.noise(co * 2.5)))
    return hood, cape

# ------------------------------------------------------------------------------------------------------------- stick
def stick(M):
    random.seed(15); pts = []; N = 26; L = 2.45
    for k in range(N + 1):
        t = k / N; z = t * L
        x = 0.05 * math.sin(t * 5.1) + 0.03 * math.sin(t * 13 + 1); y = 0.04 * math.sin(t * 4.3 + 2)
        if t > 0.86: x += (t - 0.86) * 0.9      # the top bends into a short crook
        pts.append(Vector((x, y, z)))
    def r(t):
        base = 0.055 + 0.018 * t ** 2
        ring = 0.006 * math.sin(t * 90)          # bark rings
        knob = 0.045 * math.exp(-((t - 0.985) / 0.03) ** 2) + 0.02 * math.exp(-((t - 0.55) / 0.02) ** 2) + 0.016 * math.exp(-((t - 0.3) / 0.02) ** 2)
        return base + ring + knob
    o = tube('t15_stick', pts, 0.06, M['wood'], 12, r)
    # bark grain: displace by a stretched noise, keep the tip round
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    for v in bm.verts:
        n = noise.noise(Vector((v.co.x * 40, v.co.y * 40, v.co.z * 3)))
        v.co += v.normal * 0.008 * n
    bm.to_mesh(o.data); bm.free()
    # a small side twig stub + the worn rubber-dark tip
    tw = tube('twig', [Vector((0.03, 0, 1.33)), Vector((0.11, 0.02, 1.43)), Vector((0.15, 0.02, 1.47))], 0.022, M['wood'], 8, lambda t: 0.025 * (1 - 0.6 * t))
    tip = tube('tip', [Vector((0, 0, 0.0)), Vector((0, 0, 0.1))], 0.064, M['tip'], 12)
    def col(co):
        n = noise.noise(Vector((co.x * 30, co.y * 30, co.z * 2.5))); worn = 1.0 + 0.35 * math.exp(-((co.z - 2.3) / 0.15) ** 2)   # the knob rubbed pale
        return tuple(min(1, c * (0.85 + 0.25 * n) * worn) for c in (1, 1, 1))
    for q in (o, tw): vcolor(q, col)
    for q in (o, tw, tip): q.select_set(True)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); return bpy.context.object

def mats():
    return dict(hair=pmat('GpaHair', (0.93, 0.92, 0.89), 0.9, True), sack=pmat('BagSack', (0.62, 0.52, 0.38), 0.95, True),
                sack2=pmat('BagFlap', (0.5, 0.4, 0.28), 0.95), patch=pmat('BagPatch', (0.36, 0.3, 0.42), 0.95),
                crust=pmat('Crust', (0.72, 0.45, 0.2), 0.7, True), strap=pmat('Strap', (0.3, 0.2, 0.12), 0.8),
                scarf=pmat('Scarf', (0.55, 0.2, 0.14), 0.95, True), cloak=pmat('Cloak', (0.22, 0.12, 0.09), 0.98, True),
                wood=pmat('StickWood', (0.36, 0.24, 0.14), 0.85, True), tip=pmat('StickTip', (0.12, 0.1, 0.08), 0.7))

def export(name, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', use_selection=True, export_apply=True)
    print('exported', name, sum(len(o.data.polygons) for o in objs), 'faces')

if __name__ == '__main__':
    reset(); M = mats(); export('t15_gpa', [beard(M), stache(M), brows(M), bag(M), scarf(M)])
    reset(); M = mats(); export('t15_cloak', list(cloak(M)))
    reset(); M = mats(); export('t15_stick', [stick(M)])
