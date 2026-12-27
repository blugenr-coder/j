# Lofted plank-on-frame hull for the boat2 boats (Dad's new boat, the old boat SALLY, the trawler).
# Blender Z up, BOW +X, PORT +Y, the WATERLINE at z = 0. Sections at constant x (+ a stem rake near the bow).
# The vertex rows sit EXACTLY on the paint lines (antifouling / boot-top / topsides / sheer strake), so every paint
# band is a clean line that follows the hull, and each band's texture v runs bottom -> top of that band (the planks
# follow the sheer, as on the lake's fs_rowboat).
from bt2kit import *

def smoothstep(a, b, x):
    t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

class Hull:
    def __init__(s, L, w, zk, zs, zd, rake=0.0, ex=None, flare=0.0):
        """w(t) half beam, zk(t) keel (bottom of the canoe body), zs(t) sheer (top of the planking), zd(t) deck,
        t = 0 at the transom (-L/2) .. 1 at the stem. rake: how far the stem leans forward per unit height."""
        s.L, s.w, s.zk, s.zs, s.zd, s.rake, s.flare = L, w, zk, zs, zd, rake, flare
        s.ex = ex or (lambda t: 2.4 - 1.1 * smoothstep(0.55, 1.0, t))
    def xs(s, t): return -s.L / 2 + t * (s.L - s.rake * (s.zs(1) - s.zk(1)))
    def rk(s, t): return s.rake * smoothstep(0.7, 1.0, t)
    def f(s, q, t):
        a = s.ex(t); y = (1 - (1 - q) ** a) ** 0.5
        return y * (1 + s.flare * smoothstep(0.5, 1.0, t) * q ** 3)
    def P(s, t, z, side=1):
        zk, zs = s.zk(t), s.zs(t); q = min(1, max(0, (z - zk) / max(zs - zk, 1e-6)))
        return Vector((s.xs(t) + s.rk(t) * (z - zk), side * s.w(t) * s.f(q, t), z))
    def y_at(s, x, z):
        """half breadth of the planking at (x, z) (for decals, rub rails, fenders): bisection on t."""
        a, b = 0.0, 1.0
        for _ in range(40):
            m = (a + b) / 2
            if s.P(m, z).x < x: a = m
            else: b = m
        return s.P((a + b) / 2, z).y, (a + b) / 2

    def outer(s, name, zones, mats, ns=44, su=0.45):
        """zones: [(ztop(t), nrows, mat_index, kind)] bottom->top; the first zone starts at the keel, the last ends at
        the sheer. Each band is its own strip of rows (its edge rows are exactly on the paint line); kind 'plank' maps
        v 0..1 over the band (the texture's strakes follow the sheer), 'flat' maps v by z."""
        ts = [k / ns for k in range(ns + 1)]
        V, UV, F, FM = [], [], [], []
        for zi, (ztop, n, mi, kind) in enumerate(zones):
            for side in (1, -1):
                base = len(V)
                for k, t in enumerate(ts):
                    z0 = s.zk(t) if zi == 0 else min(max(zones[zi - 1][0](t), s.zk(t)), s.zs(t))
                    z1 = s.zs(t) if zi == len(zones) - 1 else min(max(ztop(t), z0), s.zs(t))
                    for r in range(n + 1):
                        q = r / n; z = z0 + (z1 - z0) * q; p = s.P(t, z, side)
                        V.append(p); UV.append((p.x * su * side, q if kind == 'plank' else z * su))
                for k in range(ns):
                    for r in range(n):
                        a_ = base + k * (n + 1) + r; b_ = a_ + n + 1
                        F.append((a_, b_, b_ + 1, a_ + 1) if side == 1 else (a_, a_ + 1, b_ + 1, b_)); FM.append(mi)
        o = mesh_from(name, V, F, None, UV, True, mats, FM)
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50))
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_area() < 1e-9], context='FACES')
        bm.to_mesh(o.data); bm.free()
        return o

    def transom(s, name, m, zs_off=0.0):
        """flat stern board closing the hull at t = 0 (outer section, both sides)."""
        n = 16; pts = []
        zk, zs = s.zk(0), s.zs(0) + zs_off
        for i in range(n + 1): pts.append(s.P(0, zk + (zs - zk) * i / n, 1))
        for i in range(n, -1, -1): pts.append(s.P(0, zk + (zs - zk) * i / n, -1))
        pts = [p - Vector((0.002, 0, 0)) for p in pts]
        o = mesh_from(name, pts, [list(range(len(pts)))], m, [(p.y * 0.5, p.z * 0.5) for p in pts], False)
        o.data.polygons[0].use_smooth = False
        fix(o); return o

    def deck(s, name, m, inset=0.09, ns=40, camber=0.06, t1=0.985, plank_w=0.13):
        """deck at zd(t), cambered, inside the bulwark (inset from the planking)."""
        V, F, UV = [], [], []; nc = 10
        ts = [t1 * k / ns for k in range(ns + 1)]
        for k, t in enumerate(ts):
            zd = s.zd(t); y, _ = s.y_at(s.P(t, zd).x, zd); y = max(y - inset, 0.005)
            x = s.P(t, zd).x
            for c in range(nc + 1):
                yy = -y + 2 * y * c / nc; z = zd + camber * (1 - (yy / max(y, 1e-3)) ** 2) * min(1, y / 0.8)
                V.append(Vector((x, yy, z))); UV.append((x * 0.33, yy / (plank_w * NB)))
        for k in range(ns):
            for c in range(nc):
                a = k * (nc + 1) + c; F.append((a, a + nc + 1, a + nc + 2, a + 1))
        o = mesh_from(name, V, F, m, UV, True)
        return o

    def bulwark(s, name, m, cap_m, inset=0.09, ns=44, t1=0.985, cap_w=0.14, cap_h=0.07):
        """inner face of the bulwark (planking top zs down to the deck zd, inset) + a varnished cap rail on top."""
        objs = []
        for side in (1, -1):
            V, F, UV = [], [], []
            ts = [t1 * k / ns for k in range(ns + 1)]
            for k, t in enumerate(ts):
                zs, zd = s.zs(t), s.zd(t)
                for j, z in enumerate((zs, zd)):
                    y, _ = s.y_at(s.P(t, z).x, z); p = Vector((s.P(t, z).x, side * max(y - inset, 0.004), z))
                    V.append(p); UV.append((p.x * 0.45, z * 0.45))
            for k in range(ns):
                a = 2 * k; F.append((a, a + 2, a + 3, a + 1) if side == -1 else (a, a + 1, a + 3, a + 2))
            objs.append(mesh_from(f'{name}{side}', V, F, m, UV, True))
            # cap rail along the sheer
            pts = []
            for k in range(ns + 1):
                t = t1 * k / ns; zs = s.zs(t); p = s.P(t, zs, side); p.y -= side * inset * 0.45; p.z += cap_h * 0.5; pts.append(p)
            c = tube(f'{name}Cap{side}', pts, cap_w * 0.5, cap_m, 8, 2.0, wood=True)
            c.scale = (1, 1, 1); objs.append(c)
        return objs

    def rubrail(s, name, z, m, r=0.05, t0=0.03, t1=0.97, n=40, side=1, out=0.0):
        pts = []
        for k in range(n + 1):
            t = t0 + (t1 - t0) * k / n; p = s.P(t, z, side); p.y += side * (r * 0.55 + out); pts.append(p)
        return tube(name, pts, r, m, 8, 3.0, wood=True)


def new_boat_hull():
    """Dad's new boat (bt2_boat_new / bt2_boat_tarp share it): returns H, zd, zs, zk, w."""
    S = smoothstep
    zd = lambda t: 1.05 + 0.42 * S(0.45, 1.0, t) ** 1.3 + 0.10 * (1 - S(0.0, 0.35, t))
    zs = lambda t: zd(t) + 0.28
    zk = lambda t: -0.20 - 0.36 * S(0.0, 0.35, t) + 0.22 * S(0.72, 1.0, t)
    def w(t):
        if t < 0.42: return 1.5 - 0.36 * ((0.42 - t) / 0.42) ** 2
        return max(1.5 * max(0.0, 1 - ((t - 0.42) / 0.58) ** 2.0) ** 0.62, 0.0)
    return Hull(9.0, w, zk, zs, zd, rake=0.42, flare=0.12), zd, zs, zk, w
# new boat layout numbers the tarp needs (keep in step with bt2_boat_new.py)
NB_CABIN = (-0.75, 1.45, 0.8, 1.0)      # x0, x1, half width, height above zd(0.55)
NB_MAST_X = 2.15
NB_BOOM = 4.2
