# s14 PROTOTYPE B "detailed" (proto, not in the story yet): the SDF modelling kit used by proto_detailed_dragons.py.
# Pure numpy (no Blender): signed-distance primitives, smooth booleans, a sparse surface-nets mesher (quads), projection
# onto the exact surface, Taubin smoothing. Everything is in the DESIGN frame: x = the dragon's left, y up, z forward
# (three.js axes; the Blender script converts on the way in).
import numpy as np
from scipy import sparse

f32 = np.float32


def V(*a):
    return np.array(a, dtype=f32)


def norm(v):
    v = np.asarray(v, dtype=f32); return v / (np.linalg.norm(v) + 1e-9)


# ------------------------------------------------------------------ primitives: f(P) -> distance (N,)
def sphere(c, r):
    c = V(*c)
    return lambda P: np.linalg.norm(P - c, axis=1) - r


def ellipsoid(c, r, R=None):
    """iq's ellipsoid bound; R = 3x3 rotation (columns = local axes in design space) or None."""
    c = V(*c); r = V(*r); Rm = None if R is None else np.asarray(R, dtype=f32)
    def f(P):
        q = P - c
        if Rm is not None: q = q @ Rm
        k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
        return k0 * (k0 - 1.0) / (k1 + 1e-9)
    return f


def rcone(a, b, ra, rb, flat=None):
    """round cone between a (radius ra) and b (radius rb); flat = (axis vector, factor): squash across that axis."""
    a = V(*a); b = V(*b)
    fl = None if flat is None else (norm(flat[0]), f32(flat[1]))
    def f(P):
        q = P
        if fl is not None:
            # squash the component along fl axis (about the segment's midpoint plane): an ellipse cross-section
            m = (a + b) * 0.5; d = (q - m) @ fl[0]
            q = q + np.outer(d * (1.0 / fl[1] - 1.0), fl[0])
        ba = b - a; l2 = float(ba @ ba); rr = ra - rb; a2 = l2 - rr * rr; il2 = 1.0 / l2
        pa = q - a; y = pa @ ba; z = y - l2
        x = pa * l2 - np.outer(y, ba); x2 = np.einsum('ij,ij->i', x, x); y2 = y * y * l2; z2 = z * z * l2
        k = np.sign(rr) * rr * rr * x2
        d = np.where(np.sign(z) * a2 * z2 > k, np.sqrt(x2 + z2) * il2 - rb,
            np.where(np.sign(y) * a2 * y2 < k, np.sqrt(x2 + y2) * il2 - ra, (np.sqrt(x2 * a2 * il2) + y * rr) * il2 - ra))
        if fl is not None: d = d * min(1.0, float(fl[1]) ** 0.5)
        return d
    return f


def torus(c, axis, R, r, squash=1.0):
    c = V(*c); ax = norm(axis)
    def f(P):
        q = P - c; h = q @ ax; rad = np.linalg.norm(q - np.outer(h, ax), axis=1)
        return np.sqrt((rad - R) ** 2 + (h / squash) ** 2) - r
    return f


def halfspace(n, d):
    """inside where p.n < d"""
    n = norm(n)
    return lambda P: P @ n - d


# ------------------------------------------------------------------ booleans
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


class Shape:
    """an ordered list of ops: ('u', f, k) union, ('s', f, k) subtract, ('i', f, k) intersect"""
    def __init__(self): self.ops = []
    def u(self, f, k=0.0): self.ops.append(('u', f, k)); return self
    def s(self, f, k=0.0): self.ops.append(('s', f, k)); return self
    def i(self, f, k=0.0): self.ops.append(('i', f, k)); return self
    def __call__(self, P):
        d = None
        for op, f, k in self.ops:
            v = f(P)
            if d is None: d = v if op == 'u' else -v if op == 's' else v; continue
            if op == 'u': d = smin(d, v, k)
            elif op == 's': d = smax(d, -v, k)
            else: d = smax(d, v, k)
        return d


# ------------------------------------------------------------------ meshing: sparse surface nets
def surface_nets(F, lo, h, bbox, coarse=4):
    """F: P(N,3)->d. lo/bbox: box min / max (design units), h: cell. Returns (verts (V,3), quads (Q,4))."""
    lo = V(*lo); hi = V(*bbox)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    # coarse pass: which coarse blocks can hold the surface
    hc = h * coarse; nc = np.ceil((hi - lo) / hc).astype(int) + 1
    gc = np.stack(np.meshgrid(*[lo[a] + np.arange(nc[a]) * hc for a in range(3)], indexing='ij'), -1).reshape(-1, 3)
    dc = F(gc).reshape(nc)
    near = np.abs(dc) < hc * 1.0
    # dilate one block
    nb = near.copy()
    for ax in range(3):
        nb |= np.roll(near, 1, ax) | np.roll(near, -1, ax)
    near = nb
    D = np.full(tuple(n), 1e3, dtype=f32)
    ii = np.argwhere(near)
    for (a, b, c) in ii:
        s0 = np.array([a, b, c]) * coarse; s1 = np.minimum(s0 + coarse + 1, n)
        if np.any(s0 >= n): continue
        xs = [lo[q] + np.arange(s0[q], s1[q]) * h for q in range(3)]
        g = np.stack(np.meshgrid(*xs, indexing='ij'), -1).reshape(-1, 3)
        D[s0[0]:s1[0], s0[1]:s1[1], s0[2]:s1[2]] = F(g).reshape(s1 - s0)
    # far points keep +1e3 (outside); points deep inside that the coarse pass skipped: sign from the coarse grid
    inside_c = dc < 0
    far = D > 999
    if far.any():
        idx = np.argwhere(far); ci = np.minimum(idx // coarse, nc - 1)
        D[far] = np.where(inside_c[ci[:, 0], ci[:, 1], ci[:, 2]], -1e3, 1e3)
    S = D < 0
    # active cells
    c000 = S[:-1, :-1, :-1]; act = np.zeros_like(c000)
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    for (i, j, k) in corners:
        act |= S[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k] != c000
    cells = np.argwhere(act)
    cid = -np.ones(tuple(n - 1), dtype=np.int64); cid[tuple(cells.T)] = np.arange(len(cells))
    # vertex = mean of the edge crossings
    acc = np.zeros((len(cells), 3), dtype=f32); cnt = np.zeros(len(cells), dtype=f32)
    edges = [(a, b) for a in range(8) for b in range(a + 1, 8) if sum(abs(np.array(corners[a]) - np.array(corners[b]))) == 1]
    vals = [D[cells[:, 0] + i, cells[:, 1] + j, cells[:, 2] + k] for (i, j, k) in corners]
    for a, b in edges:
        fa, fb = vals[a], vals[b]; m = (fa < 0) != (fb < 0)
        t = np.clip(fa / (fa - fb + 1e-12), 0, 1)
        pa = np.array(corners[a], dtype=f32); pb = np.array(corners[b], dtype=f32)
        p = pa[None] + t[:, None] * (pb - pa)[None]
        acc[m] += p[m]; cnt[m] += 1
    verts = lo + (cells + acc / np.maximum(cnt, 1)[:, None]) * h
    # quads: every grid edge with a sign change -> the 4 cells around it
    quads = []
    for ax in range(3):
        o1, o2 = [a for a in range(3) if a != ax]
        sl0 = [slice(None)] * 3; sl1 = [slice(None)] * 3
        sl0[ax] = slice(0, n[ax] - 1); sl1[ax] = slice(1, n[ax])
        ch = S[tuple(sl0)] != S[tuple(sl1)]
        e = np.argwhere(ch)
        e = e[(e[:, o1] >= 1) & (e[:, o2] >= 1) & (e[:, o1] < n[o1] - 1) & (e[:, o2] < n[o2] - 1)]
        inside_first = S[tuple(e.T)]
        def C(d1, d2):
            q = e.copy(); q[:, o1] -= d1; q[:, o2] -= d2; return cid[tuple(q.T)]
        a0, a1, a2, a3 = C(1, 1), C(0, 1), C(0, 0), C(1, 0)
        Q = np.stack([a0, a1, a2, a3], 1)
        # orientation: outward normals
        flip = inside_first if ax != 1 else ~inside_first
        Q[flip] = Q[flip][:, ::-1]
        quads.append(Q)
    quads = np.concatenate(quads)
    quads = quads[(quads >= 0).all(1)][:, ::-1].copy()
    return verts.astype(f32), quads


def grad(F, P, e=1e-3):
    g = np.zeros_like(P)
    for a in range(3):
        d = np.zeros(3, dtype=f32); d[a] = e
        g[:, a] = (F(P + d) - F(P - d)) / (2 * e)
    return g


def project(F, P, it=3, e=1e-3):
    for _ in range(it):
        d = F(P); g = grad(F, P, e); gl = np.einsum('ij,ij->i', g, g) + 1e-9
        P = P - (d / gl)[:, None] * g
    return P


def laplacian(nv, quads):
    i = np.concatenate([quads[:, k] for k in range(4)]); j = np.concatenate([quads[:, (k + 1) % 4] for k in range(4)])
    A = sparse.coo_matrix((np.ones(len(i), dtype=f32), (i, j)), shape=(nv, nv)).tocsr()
    A = ((A + A.T) > 0).astype(f32)
    deg = np.asarray(A.sum(1)).ravel(); deg[deg == 0] = 1
    return sparse.diags(1.0 / deg) @ A


def taubin(P, L, it=4, lam=0.5, mu=-0.53):
    for _ in range(it):
        P = P + lam * (L @ P - P)
        P = P + mu * (L @ P - P)
    return P


def mesh_sdf(F, lo, hi, h, smooth=3, proj=2):
    v, q = surface_nets(F, lo, h, hi)
    # drop unreferenced verts
    used = np.zeros(len(v), bool); used[q.ravel()] = True
    remap = -np.ones(len(v), np.int64); remap[used] = np.arange(used.sum())
    v = v[used]; q = remap[q]
    L = laplacian(len(v), q)
    v = taubin(v, L, smooth)
    v = project(F, v, proj, h * 0.05)
    v = taubin(v, L, 1)
    return v.astype(f32), q


def vnormals(v, q):
    n = np.zeros_like(v)
    a, b, c, d = (v[q[:, k]] for k in range(4))
    fn = np.cross(c - a, d - b)
    for k in range(4): np.add.at(n, q[:, k], fn)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)


# ------------------------------------------------------------------ noise (for masks / vertex colour mottling)
def vnoise(P, freq=1.0, seed=0):
    """smooth 3D value noise in [0,1]"""
    p = P * freq + seed * 17.13
    i = np.floor(p); f = p - i; u = f * f * (3 - 2 * f)
    def hsh(ix, iy, iz):
        h = (ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791) ^ (seed * 2654435761 & 0xffffffff)
        h = (h ^ (h >> 13)) * 1274126177
        return ((h ^ (h >> 16)) & 0xffff) / 65535.0
    ii = i.astype(np.int64); out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (u[:, 0] if dx else 1 - u[:, 0]) * (u[:, 1] if dy else 1 - u[:, 1]) * (u[:, 2] if dz else 1 - u[:, 2])
                out = out + w * hsh(ii[:, 0] + dx, ii[:, 1] + dy, ii[:, 2] + dz)
    return out


def fbm(P, freq=1.0, oct=4, seed=0):
    s = 0; a = 0.5; t = 0
    for o in range(oct):
        s = s + a * vnoise(P, freq * (2 ** o), seed + o); t += a; a *= 0.5
    return s / t


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ simple swept tubes (horns, claws, teeth, strings)
def bezier(pts, n):
    pts = np.asarray(pts, dtype=f32); t = np.linspace(0, 1, n)[:, None]
    while len(pts) > 1:
        pts = np.array([pts[i] * (1 - t) + pts[i + 1] * t for i in range(len(pts) - 1)]) if pts.ndim == 2 else \
            np.array([pts[i] * (1 - t) + pts[i + 1] * t for i in range(len(pts) - 1)])
        if pts.ndim == 3 and pts.shape[0] == 1: return pts[0]
    return pts


def bez(pts, n):
    P = np.asarray(pts, dtype=f32); t = np.linspace(0, 1, n)
    from math import comb
    m = len(P) - 1
    B = np.stack([comb(m, i) * t ** i * (1 - t) ** (m - i) for i in range(m + 1)], 1)
    return (B @ P).astype(f32)


def tube(path, radii, seg=12, cap_tip=True, cap_base=True, up=(0, 1, 0), squash=1.0, ribs=None):
    """path (n,3), radii (n,) -> verts, faces (tris+quads as lists). ribs: (count, depth) radius modulation along the path."""
    path = np.asarray(path, dtype=f32); n = len(path)
    T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    upv = norm(up)
    N0 = np.cross(T[0], upv)
    if np.linalg.norm(N0) < 1e-3: N0 = np.cross(T[0], V(1, 0, 0))
    N0 = norm(N0)
    verts = []; faces = []
    N = N0
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); s = s / (s[-1] + 1e-9)
    for i in range(n):
        N = N - T[i] * (N @ T[i]); N = norm(N); B = np.cross(T[i], N)
        r = radii[i]
        if ribs: r = r * (1 - ribs[1] * (0.5 + 0.5 * np.cos(2 * np.pi * ribs[0] * s[i])) * (1 - s[i]) ** 0.5)
        for j in range(seg):
            a = 2 * np.pi * j / seg
            verts.append(path[i] + r * (np.cos(a) * N + np.sin(a) * B * squash))
    for i in range(n - 1):
        for j in range(seg):
            a = i * seg + j; b = i * seg + (j + 1) % seg
            faces.append([a, b, b + seg, a + seg])
    verts = np.array(verts, dtype=f32)
    if cap_tip:
        tip = len(verts); verts = np.vstack([verts, path[-1] + T[-1] * radii[-1] * 0.6])
        for j in range(seg): faces.append([(n - 1) * seg + j, (n - 1) * seg + (j + 1) % seg, tip])
    if cap_base:
        bc = len(verts); verts = np.vstack([verts, path[0] - T[0] * radii[0] * 0.3])
        for j in range(seg): faces.append([(j + 1) % seg, j, bc])
    return verts, faces, s


def uvsphere(c, r, nu=32, nv=20, axis=(0, 0, 1), th0=0.0, th1=np.pi, ph0=-np.pi, ph1=np.pi, closed_phi=True, R2=None):
    """sphere patch around `axis` (theta = angle from axis). Returns verts, quads, (theta, phi) per vert."""
    ax = norm(axis); t1 = np.cross(ax, V(0, 1, 0))
    if np.linalg.norm(t1) < 1e-3: t1 = np.cross(ax, V(1, 0, 0))
    t1 = norm(t1); t2 = np.cross(ax, t1)
    if R2 is not None: t1, t2 = R2
    verts = []; tp = []
    nphi = nu if closed_phi else nu + 1
    for i in range(nv + 1):
        th = th0 + (th1 - th0) * i / nv
        for j in range(nphi):
            ph = ph0 + (ph1 - ph0) * j / nu
            d = np.cos(th) * ax + np.sin(th) * (np.cos(ph) * t1 + np.sin(ph) * t2)
            verts.append(V(*c) + r * d); tp.append((th, ph))
    q = []
    for i in range(nv):
        for j in range(nu):
            a = i * nphi + j; b = i * nphi + (j + 1) % nphi if closed_phi else i * nphi + j + 1
            q.append([a, a + nphi, b + nphi, b])
    return np.array(verts, dtype=f32), q, np.array(tp, dtype=f32)
