# Interior furniture for the kid's bedroom, the hallway and the lake-inspector office.
# Exports: bed, nightstand, desk, chair, door, curtain (assets/<name>.glb).
# Conventions: Blender Z up, front faces -Y. Origins at floor level & centred on x,y
# except door + curtain whose origin is their geometric (bounding-box) centre.
#  bed:        footprint 2.6 x 4.0, headboard at +Y, mattress top z=0.85, duvet 'Blanket' top ~1.0
#  nightstand: 1.2 x 0.8, top surface exactly z=1.0
#  desk:       3.6 x 1.6, top surface z=1.1, drawers face -Y, centre-front of the top kept clear
#  chair:      wooden swivel office chair, seat top z~0.6
#  door:       1.5 x 2.8 x 0.2 slab ('Door'), knobs on both faces, origin at centre
#  curtain:    1.4 x 2.6 pleated panel ('Curtain'), thickness ~0.12, origin at centre
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
import numpy as np
from mathutils import Vector, Matrix

RNG = np.random.default_rng(11)

# ------------------------------------------------------------------ textures
def make_img(name, arr):
    h, w, _ = arr.shape
    img = bpy.data.images.new(name, w, h, alpha=False)
    rgba = np.ones((h, w, 4), np.float32); rgba[..., :3] = np.clip(arr, 0, 1)
    img.pixels.foreach_set(rgba[::-1].ravel()); img.pack(); return img

def smooth_noise(n, cells, amp, cy=None):
    """Tileable value noise (wraps at the image edges so box-projected UVs show no seams)."""
    cy = cy or cells
    g = RNG.random((cy, cells))
    x = np.linspace(0, cells, n, endpoint=False); i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f)
    y = np.linspace(0, cy, n, endpoint=False); k = y.astype(int); e = y - k; e = e * e * (3 - 2 * e)
    i1 = (i + 1) % cells; k1 = (k + 1) % cy
    a = g[k][:, i]; b = g[k][:, i1]; c = g[k1][:, i]; d = g[k1][:, i1]
    fx = f[None, :]; fy = e[:, None]
    return ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy - 0.5) * amp

def tex_wood(n=256, dark=(0.30, 0.15, 0.07), light=(0.58, 0.36, 0.19), rings=20, planks=1):
    """Fine, mostly straight Roblox-Studio-like grain. Lines run along V. Fully tileable."""
    u = np.linspace(0, 1, n, endpoint=False)[None, :]; v = np.linspace(0, 1, n, endpoint=False)[:, None]
    # gentle, tileable warp: low-frequency noise + integer-frequency sines
    warp = smooth_noise(n, 3, 0.035, 2) + 0.006 * np.sin(v * 2 * np.pi * 1 + u * 2 * np.pi) + 0.004 * np.sin(v * 2 * np.pi * 3)
    f = (u + warp) * rings
    r = 0.5 + 0.5 * np.sin(f * 2 * np.pi); r = r ** 4.0                       # thin late-wood lines
    r2 = (0.5 + 0.5 * np.sin(f * 2 * np.pi * 3 + 1.3)) ** 6                   # finer secondary lines
    fib = RNG.normal(0, 1, (n, n))
    for _ in range(10): fib = (fib + np.roll(fib, 1, 0) + np.roll(fib, -1, 0)) / 3   # streaks along V (roll wraps)
    t = np.clip(0.62 - 0.20 * r - 0.07 * r2 + 0.05 * fib + smooth_noise(n, 4, 0.16, 2), 0, 1)
    img = np.array(dark)[None, None] * (1 - t[..., None]) + np.array(light)[None, None] * t[..., None]
    if planks > 1:
        pw = n // planks
        for p in range(planks):
            img[:, p * pw:(p + 1) * pw] *= 0.92 + 0.14 * RNG.random()
            img[:, p * pw:p * pw + 2] *= 0.55
    return img

def tmat(name, img, rough=0.6):
    m = mat(name, (1, 1, 1), rough); nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
    nt.links.new(t.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); return m

def pmat(name, rgb, rough=0.55, metal=0.0):
    m = mat(name, rgb, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal; return m

# ------------------------------------------------------------------ geometry helpers
def uvbox(o, tile=1.5):
    """World box-projected UVs; the texture's grain (V) follows the object's longest axis where possible."""
    me = o.data
    if not me.uv_layers: me.uv_layers.new(name='UVMap')
    uv = me.uv_layers.active.data; mw = o.matrix_world; nm = mw.to_3x3()
    pts = [mw @ v.co for v in me.vertices]
    ext = [max(p[k] for p in pts) - min(p[k] for p in pts) for k in range(3)]
    long_ax = max(range(3), key=lambda k: ext[k])
    for p in me.polygons:
        n = nm @ p.normal; ax = max(range(3), key=lambda k: abs(n[k]))
        pair = [k for k in range(3) if k != ax]
        if long_ax in pair: vax = long_ax; uax = [k for k in pair if k != long_ax][0]
        else: uax, vax = pair[0], pair[1]
        for li in p.loop_indices:
            v = mw @ me.vertices[me.loops[li].vertex_index].co
            uv[li].uv = (v[uax] / tile + 0.37 * ax, v[vax] / tile)
    return o

def pivot(o, loc):
    """Make sure the object's origin sits at `loc` (bpy 5 may bake the location into the mesh)."""
    d = Vector(loc) - o.matrix_world.translation
    if d.length > 1e-7:
        mw = o.matrix_world.copy(); inv = mw.inverted()
        for v in o.data.vertices: v.co = inv @ ((mw @ v.co) - d)
        o.location = o.location + d; o.data.update()
    return o

def B(name, size, loc, m, bevel=0.02, segs=2, tile=1.0):
    o = pivot(box(name, size, loc, m, bevel, segs), loc)
    if tile: uvbox(o, tile)
    return o

def C(name, r, h, loc, m, verts=24, rot=(0, 0, 0), bevel=0.0, tile=None):
    o = cyl(name, r, h, loc, m, verts, rot, bevel)
    if tile: uvbox(o, tile)
    return o

def sphere(name, r, loc, m, scale=(1, 1, 1), segs=24, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=r, location=loc)
    o = bpy.context.object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o

def clean(o, uv_tile=None):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free(); o.data.update()
    if uv_tile: uvbox(o, uv_tile)
    return o

def turned(name, prof, m, segs=32, loc=(0, 0, 0), tile=None):
    """Closed lathe (profile should start and end at radius 0)."""
    return clean(lathe(name, prof, m, segs, loc), tile)

def taper(o, bottom_scale, axis_z=True):
    """Scale vertices toward the object's axis, linearly from 1 at top to bottom_scale at bottom."""
    zs = [v.co.z for v in o.data.vertices]; z0, z1 = min(zs), max(zs)
    for v in o.data.vertices:
        t = (v.co.z - z0) / max(z1 - z0, 1e-6); s = bottom_scale + (1 - bottom_scale) * t
        v.co.x *= s; v.co.y *= s
    o.data.update(); return o

def slice_axis(o, axis=0, n=12):
    """Add n evenly spaced edge loops across the object along a local axis (so it can be bent)."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    lo = min(v.co[axis] for v in bm.verts); hi = max(v.co[axis] for v in bm.verts)
    no = [0, 0, 0]; no[axis] = 1
    for i in range(1, n):
        co = [0, 0, 0]; co[axis] = lo + (hi - lo) * i / n
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    bm.to_mesh(o.data); bm.free(); o.data.update(); return o

def bend_y(o, k, cx=0.0):
    """Curve an object in plan: world y += k * (x - cx)^2."""
    for v in o.data.vertices:
        wx = o.matrix_world @ v.co
        v.co.y += k * (wx.x - cx) ** 2
    o.data.update(); return o

def superellipsoid(name, sx, sy, sz, m, ex=0.35, ez=0.8, loc=(0, 0, 0), segs=40, rings=20):
    """Pillow/cushion shape: boxy in plan (ex<1) with puffed, pinched-corner profile."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=1, location=loc)
    o = bpy.context.object; o.name = name
    sp = lambda a, p: math.copysign(abs(a) ** p, a)
    for v in o.data.vertices:
        x, y, z = v.co
        v.co = (sp(x, ex) * sx, sp(y, ex) * sy, sp(z, ez) * sz * (1 - 0.35 * (abs(sp(x, ex)) ** 4 + abs(sp(y, ex)) ** 4) / 2))
    o.data.update(); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def prism_xz(name, pts, y0, y1, m):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    f = [bm.verts.new((x, y0, z)) for x, z in pts]; b = [bm.verts.new((x, y1, z)) for x, z in pts]
    bm.faces.new(f); bm.faces.new(list(reversed(b)))
    for i in range(len(pts)):
        j = (i + 1) % len(pts); bm.faces.new((f[i], b[i], b[j], f[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o
    md = o.modifiers.new('bv', 'BEVEL'); md.width = 0.015; md.segments = 2; md.limit_method = 'ANGLE'
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='bv')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    return o

def torus(name, R, r, loc, m, rot=(0, 0, 0), major=24, minor=10):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=major, minor_segments=minor,
                                     location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

def grid_mesh(name, P, m, solid=0.0, smooth=True):
    """P: (nu, nv, 3) array of vertex positions -> quad grid mesh (optionally solidified)."""
    nu, nv, _ = P.shape
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    V = [[bm.verts.new(tuple(P[i, j])) for j in range(nv)] for i in range(nu)]
    for i in range(nu - 1):
        for j in range(nv - 1):
            bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if solid:
        md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = solid; md.offset = 0.0; md.use_even_offset = True
        bpy.ops.object.modifier_apply(modifier='sol')
    if smooth: bpy.ops.object.shade_smooth()
    return o

def all_meshes():
    return [o for o in bpy.data.objects if o.type == 'MESH']

def bbox():
    pts = [o.matrix_world @ Vector(c) for o in all_meshes() for c in o.bound_box]
    lo = Vector([min(p[k] for p in pts) for k in range(3)]); hi = Vector([max(p[k] for p in pts) for k in range(3)])
    return lo, hi

def recenter():
    """Shift every object so the combined bounding-box centre is the origin."""
    lo, hi = bbox(); c = (lo + hi) / 2
    for o in bpy.data.objects:
        if o.parent is None: o.location -= c
    bpy.context.view_layer.update()

def ground_centre():
    """Shift so the bbox is centred on x,y with its lowest point at z=0."""
    lo, hi = bbox(); c = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    for o in bpy.data.objects:
        if o.parent is None: o.location -= c
    bpy.context.view_layer.update()

def wood_mats(tag=''):
    W = tmat('Wood', make_img('oak', tex_wood()), 0.55)
    D = tmat('DarkWood', make_img('walnut', tex_wood(dark=(0.13, 0.06, 0.03), light=(0.33, 0.17, 0.08))), 0.45)
    return W, D

def brass(): return pmat('Brass', (0.88, 0.66, 0.28), 0.28, 0.9)

def textured(m):
    return m is not None and m.use_nodes and any(n.type == 'TEX_IMAGE' for n in m.node_tree.nodes)

def report(name):
    for o in all_meshes():
        o.data.name = o.name
        # every mesh with a wood texture needs UVs, otherwise it samples one texel (and the exporter splits the material)
        if not o.data.uv_layers and any(textured(m) for m in o.data.materials): uvbox(o, 1.2)
    lo, hi = bbox(); print(name, 'bbox', [round(v, 3) for v in lo], [round(v, 3) for v in hi])

# ================================================================== BED
def build_bed():
    reset()
    WOOD, DARK = wood_mats()
    PAINT = tmat('BedWood', make_img('pine', tex_wood(dark=(0.42, 0.23, 0.11), light=(0.74, 0.50, 0.28), rings=14)), 0.5)
    MATT = pmat('Mattress', (0.93, 0.92, 0.88), 0.8)
    SHEET = pmat('Sheet', (0.97, 0.97, 0.95), 0.85)
    PILLOW = pmat('Pillow', (0.98, 0.97, 0.94), 0.85)
    BLANKET = pmat('Blanket', (0.18, 0.43, 0.87), 0.85)
    TRIM = pmat('BedTrim', (0.95, 0.90, 0.80), 0.55)

    HX, HY = 1.19, 1.90          # post centres
    PS = 0.15                    # post size
    # posts: head posts tall with turned finials, foot posts lower
    for sx in (-1, 1):
        for (py, top) in ((HY, 2.05), (-HY, 1.35)):
            tag = 'Head' if py > 0 else 'Foot'
            B(f'Post{tag}{"L" if sx < 0 else "R"}', (PS, PS, top), (sx * HX, py, top / 2), PAINT, 0.025)
            B(f'PostCap{tag}{"L" if sx < 0 else "R"}', (PS + 0.04, PS + 0.04, 0.06), (sx * HX, py, top + 0.03), PAINT, 0.02)
            turned(f'Finial{tag}{"L" if sx < 0 else "R"}',
                   [(0, 0), (0.06, 0), (0.06, 0.02), (0.035, 0.05), (0.075, 0.11), (0.08, 0.14), (0.065, 0.18), (0.03, 0.21), (0, 0.22)],
                   PAINT, 24, (sx * HX, py, top + 0.06), tile=0.5)
            B(f'Foot{tag}{"L" if sx < 0 else "R"}', (PS + 0.04, PS + 0.04, 0.08), (sx * HX, py, 0.04), DARK, 0.02)
    # side rails + mattress support
    for sx in (-1, 1):
        B('SideRail' + ('L' if sx < 0 else 'R'), (0.08, 2 * HY - PS, 0.28), (sx * (HX - 0.03), 0, 0.42), PAINT, 0.025)
        B('SideRailTrim' + ('L' if sx < 0 else 'R'), (0.1, 2 * HY - PS, 0.04), (sx * (HX - 0.03), 0, 0.57), PAINT, 0.015)
    B('Platform', (2 * HX - 0.1, 2 * HY - 0.1, 0.06), (0, 0, 0.5), WOOD, 0.01)
    # headboard: rails, arched top, panel with vertical slats
    B('HeadRailLow', (2 * HX - PS, 0.1, 0.16), (0, HY, 0.68), PAINT, 0.025)
    B('HeadRailMid', (2 * HX - PS, 0.1, 0.12), (0, HY, 1.62), PAINT, 0.025)
    n = 40; arch = [(-HX + PS / 2 + (2 * HX - PS) * i / n, 1.68 + 0.26 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    pts = arch + [(HX - PS / 2, 1.68 - 0.0)][:0]
    top_pts = [(x, z + 0.1) for x, z in arch]
    prof = top_pts + [(x, 1.62) for x, z in reversed(arch)][:1] + [(HX - PS / 2, 1.62)][:0]
    poly = [(x, z) for x, z in top_pts] + [(HX - PS / 2, 1.64), (-HX + PS / 2, 1.64)]
    poly = list(reversed(poly[:len(top_pts)])) + poly[len(top_pts):]
    hb = prism_xz('HeadArch', [(-HX + PS / 2, 1.64)] + top_pts + [(HX - PS / 2, 1.64)], HY - 0.05, HY + 0.05, PAINT); uvbox(hb, 1.5)
    # arched inner panel
    inner = [(x * 0.97, 0.76 + 0.0) for x, _ in arch[:1]]
    panel_pts = [(-HX + PS / 2 + 0.02, 0.76)] + [(x, z - 0.02) for x, z in arch if True][1:-1] + [(HX - PS / 2 - 0.02, 0.76)]
    pn = prism_xz('HeadPanel', [(x, min(z, 1.6) if False else z) for x, z in panel_pts], HY - 0.025, HY + 0.025, WOOD); uvbox(pn, 1.5)
    # decorative raised slats on the headboard front (-Y side)
    for i in range(7):
        x = -0.78 + i * 0.26
        top = 1.58 + 0.24 * math.sin(math.pi * (x + HX - PS / 2) / (2 * HX - PS)) - 0.08
        B(f'HeadSlat{i}', (0.13, 0.05, top - 0.78), (x, HY - 0.045, 0.78 + (top - 0.78) / 2), PAINT, 0.02)
    # star cut-out ornament (kid's bed) on the mid rail
    sp = [(0.12 * math.cos(math.pi / 2 + k * math.pi / 5) * (1 if k % 2 == 0 else 0.45),
           1.86 + 0.12 * math.sin(math.pi / 2 + k * math.pi / 5) * (1 if k % 2 == 0 else 0.45)) for k in range(10)]
    st = prism_xz('HeadStar', sp, HY - 0.075, HY - 0.035, pmat('StarYellow', (0.98, 0.78, 0.25), 0.5))
    # footboard
    B('FootRailLow', (2 * HX - PS, 0.1, 0.16), (0, -HY, 0.68), PAINT, 0.025)
    B('FootRailTop', (2 * HX - PS + 0.04, 0.14, 0.1), (0, -HY, 1.22), PAINT, 0.03)
    B('FootPanel', (2 * HX - PS - 0.02, 0.05, 0.48), (0, -HY, 0.98), WOOD, 0.01)
    for i in range(5):
        x = -0.8 + i * 0.4
        B(f'FootPanelBead{i}', (0.2, 0.04, 0.36), (x, -HY - 0.035, 0.98), PAINT, 0.02)

    # mattress (top exactly z=0.85) with a piped seam
    MX, MY0, MY1 = 1.12, -1.80, 1.82
    B('Mattress', (2 * MX, MY1 - MY0, 0.32), (0, (MY0 + MY1) / 2, 0.69), MATT, 0.06, 3, tile=None)
    B('MattressSeam', (2 * MX + 0.03, MY1 - MY0 + 0.03, 0.03), (0, (MY0 + MY1) / 2, 0.79), TRIM, 0.012, 2, tile=None)
    B('SheetHead', (2 * MX + 0.01, 0.9, 0.03), (0, MY1 - 0.44, 0.84), SHEET, 0.012, 2, tile=None)

    # pillow near the headboard
    pil = superellipsoid('Pillow', 0.78, 0.33, 0.14, PILLOW, 0.3, 0.75, (0, 1.38, 0.97))
    pil.rotation_euler = (math.radians(-12), 0, math.radians(2))
    for v in pil.data.vertices:          # slight dent in the middle
        d = (v.co.x / 0.78) ** 2 + (v.co.y / 0.33) ** 2
        if v.co.z > 0: v.co.z -= 0.035 * max(0, 1 - d * 1.5)
    pil.data.update()

    # duvet: flat sheet draped over a rounded-rect mattress with folds, quilt seams and a turned-down cuff
    TOP = 0.965; RAD = 0.13; EX = MX - 0.02; EY0 = MY0 + 0.04; YH = 0.80
    nu, nv = 70, 90
    EXT = math.pi / 2 * RAD + (TOP - RAD - 0.62)
    xs = np.linspace(-EX - EXT, EX + EXT, nu); ys = np.linspace(EY0 - 0.20, YH, nv)
    P = np.zeros((nu, nv, 3))
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            dx = max(abs(x) - EX, 0) * math.copysign(1, x); dy = min(y - EY0, 0)
            d = math.hypot(dx, dy)
            z_wr = 0.018 * math.sin(x * 5.1 + y * 1.3) * math.sin(y * 3.7 - x * 0.8) + 0.012 * math.sin(y * 9.0 + x * 2)
            # quilt seams every 0.55 along both axes (soft grooves)
            sx = (x % 0.56) / 0.56; sy = (y % 0.62) / 0.62
            seam = -0.02 * (math.exp(-((sx - 0.5) ** 2) / 0.004) + math.exp(-((sy - 0.5) ** 2) / 0.004))
            if d < 1e-6:
                # turn-down roll near the head end
                roll = 0.03 * math.exp(-((y - (YH - 0.12)) ** 2) / 0.006)
                P[i, j] = (x, y, TOP + z_wr + seam * (1 if y < YH - 0.25 else 0) + roll)
                continue
            ux, uy = dx / d, dy / d
            fade = max(0.0, 1 - d / 0.08)
            arc = math.pi / 2 * RAD
            if d < arc:
                a = d / RAD; out = RAD * math.sin(a); z = TOP - RAD * (1 - math.cos(a))
            else:
                out = RAD + 0.0; z = TOP - RAD - (d - arc)
                out += 0.0 * (d - arc)                    # slight outward flare as it hangs
            # hanging folds: wavy outward offset growing towards the hem
            along = y if abs(ux) > abs(uy) else x
            fold = (0.022 * math.sin(along * 7.3 + 1.1) + 0.01 * math.sin(along * 15.7)) * min(1, max(0, d - arc) / 0.25)
            ex = (math.copysign(EX, x) if abs(x) > EX else x); ey = (EY0 if y < EY0 else y)
            P[i, j] = (ex + ux * (out + fold), ey + uy * (out + fold), z + z_wr * fade)
    # hem height: wavy and not lower than the side rails
    hem = np.clip((0.75 - P[..., 2]) / 0.13, 0, 1)
    P[..., 2] += hem * 0.03 * np.sin(P[..., 0] * 6 + P[..., 1] * 7)
    duv = grid_mesh('Duvet', P, BLANKET, solid=0.05)
    # foot end: the duvet tucks behind the footboard so clip anything past the footboard plane
    for v in duv.data.vertices:
        if v.co.y < -HY + 0.09: v.co.y = -HY + 0.09
    duv.data.update()
    # turned-down sheet cuff at the head end of the duvet
    cuff = superellipsoid('SheetCuff', EX + 0.1, 0.13, 0.07, SHEET, 0.12, 0.9, (0, YH + 0.04, TOP - 0.01))
    report('bed'); export('bed')

# ================================================================== NIGHTSTAND
def build_nightstand():
    reset()
    WOOD, DARK = wood_mats(); BR = brass()
    INSIDE = pmat('ShelfShadow', (0.16, 0.09, 0.05), 0.8)
    W, D = 1.2, 0.8
    B('Top', (W, D, 0.07), (0, 0, 1.0 - 0.035), WOOD, 0.025, 3)
    B('TopLip', (W - 0.06, D - 0.06, 0.04), (0, 0, 0.91), DARK, 0.012)
    cw, cd, z0, z1 = W - 0.14, D - 0.14, 0.24, 0.89
    for sx in (-1, 1):
        B('Side' + ('L' if sx < 0 else 'R'), (0.05, cd, z1 - z0), (sx * (cw / 2 - 0.025), 0, (z0 + z1) / 2), WOOD, 0.012)
    B('Back', (cw, 0.04, z1 - z0), (0, cd / 2 - 0.02, (z0 + z1) / 2), WOOD, 0.01)
    B('Bottom', (cw, cd, 0.05), (0, 0, z0 + 0.025), WOOD, 0.012)
    B('Shelf', (cw - 0.08, cd - 0.06, 0.035), (0, 0.0, 0.53), WOOD, 0.01)
    B('Cavity', (cw - 0.1, 0.02, 0.24), (0, cd / 2 - 0.05, 0.40), INSIDE, 0.0, tile=None)
    # drawer: front with raised field, brass knob with rosette
    B('DrawerRail', (cw, 0.04, 0.04), (0, -cd / 2 + 0.02, 0.585), DARK, 0.01)
    B('Drawer', (cw - 0.08, 0.05, 0.26), (0, -cd / 2 - 0.0, 0.745), WOOD, 0.02, 3)
    B('DrawerField', (cw - 0.24, 0.03, 0.16), (0, -cd / 2 - 0.03, 0.745), WOOD, 0.03, 3)
    C('KnobRose', 0.045, 0.012, (0, -cd / 2 - 0.05, 0.745), BR, 24, (math.pi / 2, 0, 0), 0.004)
    kn = turned('Knob', [(0, 0), (0.018, 0), (0.014, 0.03), (0.04, 0.055), (0.042, 0.07), (0.03, 0.085), (0, 0.09)], BR, 24)
    kn.rotation_euler = (math.pi / 2, 0, 0); kn.location = (0, -cd / 2 - 0.055, 0.745)
    # a book on the lower shelf
    for i, (c, h) in enumerate([((0.55, 0.12, 0.12), 0.05), ((0.15, 0.3, 0.55), 0.04)]):
        B(f'ShelfBook{i}', (0.42 - i * 0.04, 0.3, h), (-0.12 + i * 0.03, 0.02, 0.27 + 0.025 + i * 0.045 + h / 2 - 0.005),
          pmat(f'BookCover{i}', c, 0.6), 0.01, tile=None)
    # tapered legs
    for sx in (-1, 1):
        for sy in (-1, 1):
            lg = B(f'Leg{"L" if sx < 0 else "R"}{"F" if sy < 0 else "B"}', (0.09, 0.09, 0.24),
                   (sx * (cw / 2 - 0.06), sy * (cd / 2 - 0.06), 0.12), DARK, 0.015)
            taper(lg, 0.6)
            B(lg.name + 'Foot', (0.06, 0.06, 0.02), (sx * (cw / 2 - 0.06), sy * (cd / 2 - 0.06), 0.01), BR, 0.006, tile=None)
    report('nightstand'); export('nightstand')

# ================================================================== DESK
def pull_handle(name, x, y, z, BR, w=0.22):
    """Brass bail pull: back plate, two posts, round bar (front faces -Y; y is the drawer face)."""
    B(name + 'Plate', (w + 0.06, 0.012, 0.08), (x, y - 0.006, z), BR, 0.006, tile=None)
    for sx in (-1, 1):
        C(name + 'Post' + str(sx), 0.014, 0.05, (x + sx * w / 2, y - 0.03, z), BR, 12, (math.pi / 2, 0, 0))
    C(name + 'Bar', 0.013, w + 0.03, (x, y - 0.055, z - 0.01), BR, 12, (0, math.pi / 2, 0))

def build_desk():
    reset()
    WOOD, DARK = wood_mats(); BR = brass()
    LEATHER = pmat('Leather', (0.13, 0.30, 0.20), 0.55)
    PAPER = pmat('Paper', (0.95, 0.93, 0.86), 0.9)
    INK = pmat('Ink', (0.15, 0.15, 0.18), 0.6)
    W, D, TOP = 3.6, 1.6, 1.1
    B('DeskTop', (W, D, 0.08), (0, 0, TOP - 0.04), WOOD, 0.03, 3)
    B('DeskTopMould', (W - 0.08, D - 0.08, 0.05), (0, 0, TOP - 0.1), DARK, 0.015)
    B('Blotter', (1.7, 0.9, 0.006), (0, 0.18, TOP + 0.003), LEATHER, 0.003, 1, tile=None)
    for sx in (-1, 1):
        B(f'BlotterCorner{sx}a', (0.12, 0.12, 0.012), (sx * 0.8, 0.18 - 0.4, TOP + 0.006), DARK, 0.004, 1)
        B(f'BlotterCorner{sx}b', (0.12, 0.12, 0.012), (sx * 0.8, 0.18 + 0.4, TOP + 0.006), DARK, 0.004, 1)
    # pedestals
    PW, PD, PZ0, PZ1 = 1.05, D - 0.16, 0.1, TOP - 0.125
    for side, sx in (('L', -1), ('R', 1)):
        cx = sx * (W / 2 - 0.08 - PW / 2)
        B(f'Pedestal{side}', (PW, PD, PZ1 - PZ0), (cx, 0.0, (PZ0 + PZ1) / 2), WOOD, 0.02)
        B(f'Plinth{side}', (PW + 0.06, PD + 0.06, 0.1), (cx, 0.0, 0.05), DARK, 0.02)
        for k in range(2):     # corner pilasters
            B(f'Pilaster{side}{k}', (0.07, 0.04, PZ1 - PZ0), (cx + (k * 2 - 1) * (PW / 2 - 0.035), -PD / 2 - 0.02, (PZ0 + PZ1) / 2), DARK, 0.015)
        hs = [0.24, 0.24, 0.36]; z = PZ1 - 0.03
        for k, h in enumerate(hs):
            zc = z - h / 2; fy = -PD / 2 - 0.025
            B(f'Drawer{side}{k}', (PW - 0.16, 0.05, h - 0.035), (cx, fy, zc), WOOD, 0.015, 3)
            B(f'DrawerField{side}{k}', (PW - 0.3, 0.02, h - 0.12), (cx, fy - 0.03, zc), WOOD, 0.02, 2)
            pull_handle(f'Handle{side}{k}', cx, fy - 0.04, zc + (0.0 if k < 2 else 0.06), BR)
            if k == 0:
                B(f'Keyhole{side}', (0.02, 0.01, 0.04), (cx, fy - 0.045, zc - 0.07), INK, 0.004, 1, tile=None)
            z -= h
    # centre: modesty panel at the back + shallow pencil drawer
    B('ModestyPanel', (W - 0.16 - 2 * PW, 0.05, 0.6), (0, PD / 2 - 0.05, PZ1 - 0.3), WOOD, 0.015)
    B('Apron', (W - 0.16 - 2 * PW, 0.06, 0.16), (0, -PD / 2 - 0.0, PZ1 - 0.08), DARK, 0.015)
    B('PencilDrawer', (W - 0.36 - 2 * PW, 0.04, 0.11), (0, -PD / 2 - 0.04, PZ1 - 0.08), WOOD, 0.012)
    pull_handle('HandleCentre', 0, -PD / 2 - 0.06, PZ1 - 0.08, BR, 0.16)

    # --- desk dressing (kept to the back and sides; centre-front clear)
    # banker's lamp, back-left
    lx, ly = -1.25, 0.45
    turned('LampBase', [(0, 0), (0.16, 0), (0.17, 0.015), (0.15, 0.04), (0.06, 0.07), (0.035, 0.09), (0, 0.095)], BR, 32, (lx, ly, TOP))
    C('LampStem', 0.018, 0.42, (lx, ly + 0.05, TOP + 0.29), BR, 12)
    C('LampArm', 0.016, 0.16, (lx, ly - 0.02, TOP + 0.48), BR, 12, (math.pi / 2, 0, 0))
    sh = turned('LampShade', [(0, -0.30), (0.04, -0.30), (0.10, -0.27), (0.13, -0.20), (0.135, 0), (0.13, 0.20), (0.10, 0.27), (0.04, 0.30), (0, 0.30)],
                pmat('LampGlass', (0.05, 0.42, 0.20), 0.2), 32)
    bm = bmesh.new(); bm.from_mesh(sh.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
    bm.to_mesh(sh.data); bm.free()
    sol = sh.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.012
    bpy.context.view_layer.objects.active = sh; sh.select_set(True); bpy.ops.object.modifier_apply(modifier='s')
    sh.rotation_euler = (0, -math.pi / 2, 0); sh.location = (lx, ly - 0.1, TOP + 0.47)
    sh.scale = (1, 0.9, 1)
    C('LampBulb', 0.04, 0.4, (lx, ly - 0.1, TOP + 0.44), pmat('Bulb', (1.0, 0.92, 0.7), 0.3), 12, (0, math.pi / 2, 0))
    C('LampPull', 0.004, 0.12, (lx + 0.08, ly - 0.16, TOP + 0.37), BR, 6)
    # papers + folders, right
    for i in range(5):
        p = B(f'Paper{i}', (0.42, 0.56, 0.008), (1.12 + 0.02 * RNG.normal(), 0.05 + 0.02 * RNG.normal(), TOP + 0.006 + i * 0.009), PAPER, 0.002, 1, tile=None)
        p.rotation_euler = (0, 0, math.radians(8 + 5 * RNG.normal()))
    f = B('Folder', (0.46, 0.6, 0.02), (1.15, 0.1, TOP + 0.012), pmat('FolderManila', (0.85, 0.66, 0.36), 0.8), 0.004, 1, tile=None)
    f.rotation_euler = (0, 0, math.radians(-4))
    for i in range(4):
        B(f'TextLine{i}', (0.28, 0.012, 0.002), (1.12, 0.22 - i * 0.07, TOP + 0.052), INK, 0, 1, tile=None).rotation_euler = (0, 0, math.radians(8))
    # stacked books, back right
    for i, (c, h, w) in enumerate([((0.45, 0.10, 0.08), 0.09, 0.6), ((0.12, 0.22, 0.35), 0.07, 0.55), ((0.55, 0.42, 0.18), 0.08, 0.5)]):
        b = B(f'Book{i}', (w, 0.42, h), (1.32, 0.42, TOP + sum(x[1] for x in [((0, 0, 0), 0.09), ((0, 0, 0), 0.07), ((0, 0, 0), 0.08)][:i]) + h / 2),
              pmat(f'BookCover{i}', c, 0.6), 0.012, 2, tile=None)
        b.rotation_euler = (0, 0, math.radians((i - 1) * 6))
        B(f'BookPages{i}', (w - 0.04, 0.02, h - 0.02), (1.32, 0.42 - 0.21, b.location.z), PAPER, 0.004, 1, tile=None).rotation_euler = b.rotation_euler
    # coffee mug, right-front
    mx, my = 0.95, -0.42
    turned('Mug', [(0, 0), (0.085, 0), (0.09, 0.01), (0.09, 0.2), (0.075, 0.2), (0.075, 0.03), (0, 0.03)], pmat('MugCeramic', (0.85, 0.18, 0.14), 0.35), 32, (mx, my, TOP))
    C('Coffee', 0.074, 0.01, (mx, my, TOP + 0.175), pmat('Coffee', (0.18, 0.09, 0.04), 0.15), 24)
    torus('MugHandle', 0.055, 0.014, (mx + 0.1, my, TOP + 0.1), pmat('MugCeramic', (0.85, 0.18, 0.14), 0.35), (math.pi / 2, 0, 0))
    # pen cup + pens, back-left of centre
    turned('PenCup', [(0, 0), (0.06, 0), (0.06, 0.16), (0.052, 0.16), (0.052, 0.01), (0, 0.01)], DARK, 24, (-0.75, 0.6, TOP))
    for k, (dx, dy, c) in enumerate([(0.01, 0.0, (0.1, 0.1, 0.5)), (-0.015, 0.01, (0.75, 0.1, 0.1)), (0.0, -0.015, (0.1, 0.1, 0.1))]):
        pen = C(f'Pen{k}', 0.008, 0.22, (-0.75 + dx, 0.6 + dy, TOP + 0.15), pmat(f'Pen{k}', c, 0.4), 8)
        pen.rotation_euler = (math.radians(10 * (k - 1)), math.radians(8 * (1 - k)), 0)
    # name plate at the back edge, facing the visitor (-Y)
    np_ = prism_xz('NamePlate', [(-0.3, 0), (0.3, 0), (0.3, 0.1), (-0.3, 0.1)], 0, 0.04, DARK)
    np_.location = (0.0, 0.66, TOP); np_.rotation_euler = (math.radians(-20), 0, 0)
    B('NamePlateBrass', (0.52, 0.01, 0.06), (0, 0.655, TOP + 0.05), BR, 0.004, 1, tile=None).rotation_euler = (math.radians(-20), 0, 0)
    report('desk'); export('desk')

# ================================================================== CHAIR
def build_chair():
    reset()
    WOOD, DARK = wood_mats(); BR = brass()
    IRON = pmat('Iron', (0.10, 0.10, 0.11), 0.45, 0.7)
    SEATZ = 0.6
    # saddle seat (dished top)
    seat = superellipsoid('Seat', 0.52, 0.47, 0.05, WOOD, 0.25, 0.5, (0, 0, SEATZ - 0.05))
    for v in seat.data.vertices:
        if v.co.z > 0: v.co.z -= 0.025 * max(0, 1 - (v.co.x / 0.45) ** 2 - ((v.co.y + 0.05) / 0.4) ** 2)
        if v.co.y < -0.3 and v.co.z > 0: v.co.z -= 0.03 * ((-v.co.y - 0.3) / 0.17)   # rolled front edge
    seat.data.update(); uvbox(seat, 1.2)
    B('SeatApron', (0.9, 0.8, 0.06), (0, 0.02, SEATZ - 0.12), DARK, 0.02)
    # curved back: two bent rails, spindles, crest rail rising to ~1.55
    R0, K = 0.36, 0.9
    def ycurve(x): return R0 + 0.0 - K * 0.0 + 0.0 + (0.0) - (0.25 * (1 - (x / 0.55) ** 2))
    crest = B('CrestRail', (1.1, 0.09, 0.2), (0, 0, 1.42), WOOD, 0.04, 3); taper(crest, 1.0)
    slice_axis(crest, 0, 16)
    for v in crest.data.vertices:
        w = crest.matrix_world @ v.co; v.co.y += 0.42 - 0.35 * (1 - (w.x / 0.6) ** 2)
        v.co.z += 0.05 * (1 - (w.x / 0.55) ** 2)          # raised centre
    crest.data.update(); uvbox(crest, 1.2)
    low = slice_axis(B('LowerBackRail', (1.0, 0.07, 0.08), (0, 0, 0.82), WOOD, 0.025), 0, 14)
    for v in low.data.vertices:
        w = low.matrix_world @ v.co; v.co.y += 0.38 - 0.3 * (1 - (w.x / 0.55) ** 2)
    low.data.update(); uvbox(low, 1.2)
    for i in range(7):
        x = -0.42 + i * 0.14
        y = 0.40 - 0.32 * (1 - (x / 0.58) ** 2)
        turned(f'Spindle{i}', [(0, 0), (0.022, 0), (0.026, 0.12), (0.02, 0.3), (0.024, 0.45), (0.02, 0.58), (0, 0.6)], DARK, 12, (x, y, 0.84), tile=0.5)
    # back posts (support crest) + arms
    for sx in (-1, 1):
        x = sx * 0.5; y = 0.40 - 0.32 * (1 - (x / 0.58) ** 2)
        p = B(f'BackPost{sx}', (0.07, 0.07, 0.9), (x, y + 0.02, 0.98), WOOD, 0.02); p.rotation_euler = (math.radians(-8), 0, 0)
        # arm runs from the front knob back into the back post (no floating gap), slightly sloping up to the back
        arm = slice_axis(B(f'Arm{sx}', (0.1, 0.70, 0.05), (sx * 0.5, -0.02, 0.9), WOOD, 0.02, 3), 1, 10)
        for v in arm.data.vertices:
            w = arm.matrix_world @ v.co; v.co.z += 0.04 * (w.y + 0.37) / 0.7
            v.co.x += sx * 0.025 * max(0.0, (-w.y - 0.05) / 0.32) ** 2     # front flares out a touch
        arm.data.update(); uvbox(arm, 1.2)
        turned(f'ArmPost{sx}', [(0, 0), (0.025, 0), (0.03, 0.06), (0.022, 0.15), (0.028, 0.24), (0.02, 0.3), (0, 0.31)], DARK, 12, (sx * 0.505, -0.26, SEATZ - 0.02), tile=0.5)
        turned(f'ArmKnob{sx}', [(0, 0), (0.05, 0), (0.055, 0.03), (0.035, 0.06), (0, 0.065)], WOOD, 16, (sx * 0.525, -0.33, 0.9), tile=0.5)
    # swivel: tilt block, column, 4-star cast base with casters
    B('TiltBlock', (0.34, 0.34, 0.08), (0, 0.02, SEATZ - 0.19), IRON, 0.02, tile=None)
    C('Column', 0.045, 0.32, (0, 0.02, 0.27), IRON, 16)
    turned('Hub', [(0, 0), (0.1, 0), (0.1, 0.05), (0.06, 0.1), (0, 0.1)], IRON, 20, (0, 0.02, 0.09))
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        leg = slice_axis(B(f'BaseLeg{k}', (0.5, 0.07, 0.06), (0, 0, 0), DARK, 0.02, tile=None), 0, 6)
        for v in leg.data.vertices:          # arch downwards to the tip
            t = (v.co.x + 0.25) / 0.5; v.co.z -= 0.06 * t ** 2
        leg.data.update()
        leg.rotation_euler = (0, 0, a); leg.location = (0.3 * math.cos(a), 0.02 + 0.3 * math.sin(a), 0.14)
        uvbox(leg, 1.0)
        tx, ty = 0.52 * math.cos(a), 0.02 + 0.52 * math.sin(a)
        C(f'CasterFork{k}', 0.02, 0.05, (tx, ty, 0.08), IRON, 8)
        C(f'Caster{k}', 0.04, 0.035, (tx, ty, 0.04), IRON, 16, (0, math.pi / 2, a))
    ground_centre()
    report('chair'); export('chair')

# ================================================================== DOOR
def knob_set(side, BR, DK):
    """Brass escutcheon plate + knob + keyhole on one face. side=-1 -> -Y face, +1 -> +Y face."""
    x, z = 0.645, -0.40; y = side * 0.1
    B(f'KnobPlate{"Front" if side < 0 else "Back"}', (0.1, 0.016, 0.36), (x, y + side * 0.008, z - 0.05), BR, 0.012, 2, tile=None)
    kn = turned(f'Knob{"Front" if side < 0 else "Back"}',
                [(0, 0), (0.03, 0), (0.022, 0.03), (0.02, 0.05), (0.05, 0.075), (0.062, 0.1), (0.058, 0.125), (0.035, 0.14), (0, 0.145)], BR, 32)
    kn.rotation_euler = (side * -math.pi / 2, 0, 0); kn.location = (x, y + side * 0.014, z)
    B(f'Keyhole{"Front" if side < 0 else "Back"}', (0.018, 0.01, 0.05), (x, y + side * 0.018, z - 0.13), DK, 0.004, 1, tile=None)
    C(f'KeyholeTop{"Front" if side < 0 else "Back"}', 0.014, 0.01, (x, y + side * 0.018, z - 0.105), DK, 12, (math.pi / 2, 0, 0))

def build_door():
    reset()
    DOOR = tmat('Door', make_img('doorwood', tex_wood(dark=(0.24, 0.13, 0.06), light=(0.50, 0.31, 0.16), rings=14, planks=1)), 0.5)
    PANEL = tmat('DoorPanel', make_img('doorpanel', tex_wood(dark=(0.27, 0.15, 0.07), light=(0.56, 0.35, 0.18), rings=11)), 0.45)
    BR = brass(); DK = pmat('KeyholeDark', (0.03, 0.02, 0.02), 0.6)
    W, H, T = 1.5, 2.8, 0.2
    B('DoorSlab', (W, T, H), (0, 0, 0), DOOR, 0.02, 2, tile=1.6)
    # classic 6-panel layout (x centre, z centre, width, height)
    cols = (-0.29, 0.29); pw = 0.42
    rows = ((0.93, 0.62), (0.03, 0.88), (-0.92, 0.62))
    for side in (-1, 1):
        y = side * T / 2; tag = 'F' if side < 0 else 'B'
        for ci, x in enumerate(cols):
            for ri, (z, ph) in enumerate(rows):
                nm = f'{tag}{ri}{ci}'
                # recess shadow frame (darker sunk ring) + moulding ring + raised field
                B(f'Moulding{nm}T', (pw + 0.06, 0.03, 0.035), (x, y + side * 0.012, z + ph / 2 + 0.012), DOOR, 0.012, 2, tile=1.6)
                B(f'Moulding{nm}Bt', (pw + 0.06, 0.03, 0.035), (x, y + side * 0.012, z - ph / 2 - 0.012), DOOR, 0.012, 2, tile=1.6)
                B(f'Moulding{nm}L', (0.035, 0.03, ph + 0.06), (x - pw / 2 - 0.012, y + side * 0.012, z), DOOR, 0.012, 2, tile=1.6)
                B(f'Moulding{nm}R', (0.035, 0.03, ph + 0.06), (x + pw / 2 + 0.012, y + side * 0.012, z), DOOR, 0.012, 2, tile=1.6)
                fld = B(f'Panel{nm}', (pw - 0.03, 0.05, ph - 0.03), (x, y, z), PANEL, 0.0, tile=1.6)
                # raise the field: pull the centre face out, leave a chamfer to the edge
                for v in fld.data.vertices:
                    if v.co.y * side > 0:
                        if abs(v.co.x) < 0.01 or True:
                            pass
                bm = bmesh.new(); bm.from_mesh(fld.data)
                face = [f for f in bm.faces if f.normal.y * side > 0.9][0]
                r = bmesh.ops.inset_region(bm, faces=[face], thickness=0.06, depth=0.018)
                bm.to_mesh(fld.data); bm.free(); fld.data.update(); uvbox(fld, 1.6)
                bpy.context.view_layer.objects.active = fld
    for side in (-1, 1): knob_set(side, BR, DK)
    # hinges on the -X edge (flush leaves) + kick plate on the front
    for z in (1.05, 0.0, -1.05):
        B(f'Hinge{z:+.0f}', (0.006, 0.12, 0.22), (-W / 2 - 0.002, 0.0, z), BR, 0.002, 1, tile=None)
        C(f'HingePin{z:+.0f}', 0.016, 0.24, (-W / 2 + 0.005, T / 2 - 0.002, z), BR, 12)
    # the slab was built at the origin: keep the origin at the SLAB's centre (hinges/knobs stick out asymmetrically)
    report('door'); export('door')

# ================================================================== CURTAIN
def build_curtain():
    reset()
    CUR = pmat('Curtain', (0.20, 0.36, 0.78), 0.9)
    W, H = 1.4, 2.6
    nu, nv = 150, 60
    us = np.linspace(-1, 1, nu); vs = np.linspace(0, 1, nv)          # v=0 hem, 1 header
    rng = np.random.default_rng(5)
    # per-pleat variation: amplitude multipliers and phase jitter (smooth along x)
    kx = np.linspace(0, 1, nu)
    amp_var = 0.62 + 0.8 * (0.5 + 0.5 * np.sin(kx * 17.0 + 0.7) * np.sin(kx * 5.3 + 2.0)) * (0.75 + 0.25 * np.cos(kx * 11.0))
    P = np.zeros((nu, nv, 3))
    for j, v in enumerate(vs):
        low = max(0.0, 1 - v / 0.6) ** 1.3                                  # 1 at hem, 0 above 60%
        top = max(0.0, (v - 0.9) / 0.1)                                     # header zone
        for i, u in enumerate(us):
            x = u * W / 2
            # 7 pleats at the header; spacing wanders a little and folds drift sideways lower down
            ph = 2 * math.pi * (x / W * 7.0) + 0.55 * math.sin(x * 4.3) + 0.3 * math.sin(x * 9.1 + 0.4) + 0.9 * low * math.sin(x * 2.1 + 1.0 + 1.2 * v)
            s_ = math.sin(ph)
            sharp = 0.55 + 0.6 * (1 - v)                                     # crisp at top, rounder at hem
            pleat = math.copysign(abs(s_) ** sharp, s_)
            amp = 0.034 * amp_var[i] * (0.85 + 0.15 * v) * (1 + 0.15 * math.sin(v * 7 + x * 3))
            y = amp * pleat
            # broad soft folds near the hem (two larger waves wandering with height)
            y += 0.030 * low * math.sin(2 * math.pi * x / 0.7 + 0.8 + 1.5 * v)
            y += 0.016 * (1 - v) * math.sin(2 * math.pi * x / 1.1 + 2.0 - 2.2 * v)   # long diagonal fold
            # header: pinch-pleats gathered tight under the rod
            y *= 1 - 0.35 * top * (0.5 + 0.5 * math.cos(ph * 2))
            # slight overall sway so it is not perfectly planar
            y += 0.006 * math.sin(math.pi * v) * math.sin(x * 2.4 + 0.5)
            z = -H / 2 + v * H
            # hem lifts where folds bulge outward, plus a gentle sag
            if v < 0.03:
                z += (0.03 - v) / 0.03 * (0.012 * (0.5 + 0.5 * s_) * amp_var[i] + 0.02 * (0.5 + 0.5 * math.sin(2 * math.pi * x / 0.7 + 0.8)))
            xf = x * (1 + 0.04 * low)                                        # hem flares a little
            P[i, j] = (xf, y, z)
    sc = (W / 2 - 0.012) / np.abs(P[..., 0]).max(); P[..., 0] *= sc
    P[..., 1] -= (P[..., 1].max() + P[..., 1].min()) / 2
    P[..., 1] *= (0.06 - 0.013) / np.abs(P[..., 1]).max()        # total thickness incl. solidify = 0.12
    grid_mesh('CurtainPanel', P, CUR, solid=0.026)
    # header tape: a slightly stiffer band following the pleats at the top
    hdr = P[:, -1, :].copy()
    Q = np.stack([hdr + np.array([0, 0, -0.09]), hdr], axis=1)
    Q[:, :, 1] *= 0.85
    grid_mesh('CurtainHeader', Q, CUR, solid=0.04)
    recenter()
    report('curtain'); export('curtain')

if __name__ == '__main__':
    which = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['bed', 'nightstand', 'desk', 'chair', 'door', 'curtain']
    for w in which: globals()['build_' + w]()
