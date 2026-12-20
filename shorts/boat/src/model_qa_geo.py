#!/usr/bin/env python3
# Geometry QA for one GLB (pure numpy, no Blender): parses the GLB, puts every mesh primitive in world space and checks
#   coplanar overlapping faces (z-fighting), degenerate triangles, non-manifold / open edges, inverted volumes, shading that
#   points against the face (smooth shading across hard corners), floating parts, texture stretching, risky materials
#   (BLEND alpha, doubleSided, metallic without an env map), polycount and the scale against an R6 avatar.
# Run:  python3 -I src/model_qa_geo.py ASSET.glb [--avatar assets/rbx/av2_daniel.glb] [--av-scale 0.407] [--json out.json]
# Called by src/model_qa.js (which adds the turntable sheet). Exit code 0 = PASS, 1 = FAIL.
# Units: three.js world units (glTF is Y-up). The avatar height H (R6 x AV_SCALE, ~2.0) is the yardstick for scale checks.
import sys, os, json, struct, math, argparse, re
import numpy as np

# ------------------------------------------------------------------------------------------------ GLB parsing
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def load_glb(path):
    b = open(path, 'rb').read()
    if b[:4] != b'glTF': raise ValueError('not a GLB: ' + path)
    off = 12; js = None; bin_ = b''
    while off < len(b):
        ln, typ = struct.unpack_from('<II', b, off); chunk = b[off + 8: off + 8 + ln]; off += 8 + ln
        if typ == 0x4E4F534A: js = json.loads(chunk.decode('utf8'))
        elif typ == 0x004E4942: bin_ = chunk
    return js, bin_

def accessor(js, bin_, i):
    a = js['accessors'][i]; bv = js['bufferViews'][a['bufferView']]
    dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]; cnt = a['count']
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride', 0) or dt.itemsize * n
    if stride == dt.itemsize * n: arr = np.frombuffer(bin_, dt, cnt * n, start).reshape(cnt, n)
    else: arr = np.stack([np.frombuffer(bin_, dt, n, start + k * stride) for k in range(cnt)])
    arr = arr.astype(np.float64)
    if a.get('normalized'):
        arr = arr / float(np.iinfo(dt).max)
    return arr

def node_matrix(nd):
    if 'matrix' in nd: return np.array(nd['matrix'], float).reshape(4, 4).T
    t = np.array(nd.get('translation', [0, 0, 0]), float); r = nd.get('rotation', [0, 0, 0, 1]); s = np.array(nd.get('scale', [1, 1, 1]), float)
    x, y, z, w = r
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                  [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                  [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M = np.eye(4); M[:3, :3] = R * s[None, :]; M[:3, 3] = t; return M

def instances(path):
    """-> (parts, mats). part: dict(name, node, P (n,3) world, N (n,3) world or None, UV, T (m,3) int, mat)"""
    js, bin_ = load_glb(path); parts = []
    mats = []
    for m in js.get('materials', []):
        pb = m.get('pbrMetallicRoughness', {})
        mats.append(dict(name=m.get('name', '?'), double=bool(m.get('doubleSided', False)), alpha=m.get('alphaMode', 'OPAQUE'),
                         metal=pb.get('metallicFactor', 1.0), rough=pb.get('roughnessFactor', 1.0), color=pb.get('baseColorFactor', [1, 1, 1, 1]),
                         tex='baseColorTexture' in pb, emissive=max(m.get('emissiveFactor', [0, 0, 0]))))
    # base-colour textures: size + blotchiness (std of the 8x8-blurred luminance = big grunge clouds) + mean saturation
    imgs = {}
    try:
        from PIL import Image; import io
        for ti, tx in enumerate(js.get('textures', [])):
            im = js['images'][tx['source']]; bv = js['bufferViews'][im['bufferView']]
            I = Image.open(io.BytesIO(bin_[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')
            a8 = np.asarray(I.resize((8, 8), Image.BILINEAR), float) / 255; aF = np.asarray(I.resize((64, 64), Image.BILINEAR), float) / 255
            lum8 = a8 @ [0.299, 0.587, 0.114]; lumF = aF @ [0.299, 0.587, 0.114]
            mx, mn = aF.max(2), aF.min(2)
            imgs[ti] = dict(w=I.width, h=I.height, blotch=float(lum8.std() / max(0.05, lumF.mean())), detail=float((lumF - np.repeat(np.repeat(lum8, 8, 0), 8, 1)).std()),
                            sat=float(((mx - mn) / np.maximum(mx, 1e-3)).mean()))
    except Exception as e:
        print('texture decode failed:', e, file=sys.stderr)
    for mi, m in enumerate(js.get('materials', [])):
        t = m.get('pbrMetallicRoughness', {}).get('baseColorTexture')
        if t is not None and t['index'] in imgs: mats[mi]['img'] = imgs[t['index']]
    sc = js['scenes'][js.get('scene', 0)]
    NODE_NAMES[:] = [nd.get('name', '') for nd in js.get('nodes', [])]
    def walk(i, M, path=()):
        nd = js['nodes'][i]; W = M @ node_matrix(nd); path = path + (nd.get('name', ''),)
        if 'mesh' in nd:
            me = js['meshes'][nd['mesh']]
            for k, pr in enumerate(me['primitives']):
                if pr.get('mode', 4) != 4: continue
                P = accessor(js, bin_, pr['attributes']['POSITION'])
                Pw = P @ W[:3, :3].T + W[:3, 3]
                N = None
                if 'NORMAL' in pr['attributes']:
                    Nn = accessor(js, bin_, pr['attributes']['NORMAL']); Ninv = np.linalg.inv(W[:3, :3]).T
                    N = Nn @ Ninv.T; N /= np.maximum(1e-12, np.linalg.norm(N, axis=1))[:, None]
                UV = accessor(js, bin_, pr['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in pr['attributes'] else None
                T = accessor(js, bin_, pr['indices']).astype(np.int64).reshape(-1, 3) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
                if np.linalg.det(W[:3, :3]) < 0: T = T[:, ::-1]
                mi = pr.get('material', -1); mn = mats[mi]['name'] if 0 <= mi < len(mats) else 'nomat'
                parts.append(dict(name=nd.get('name', me.get('name', '?')) + '/' + mn, P=Pw, N=N, UV=UV, T=T, mat=pr.get('material', -1),
                                  path=path + (mn,)))
        for c in nd.get('children', []): walk(c, W, path)
    for i in sc['nodes']: walk(i, np.eye(4))
    return parts, mats

NODE_NAMES = []
FX_RE = re.compile(r'^(beam|glow)|beam|glow', re.I)        # light parts: alpha / emissive allowed, excluded from the size
CARD_RE = re.compile(r'^(card(?!board)|leaf|cloth)', re.I)  # cards: double-sided / alpha allowed
FLOAT_RE = re.compile(r'^float', re.I)
def is_fx(part): return any(FX_RE.search(x or '') for x in part.get('path', ()))
def is_card(part): return any(CARD_RE.search(x or '') for x in part.get('path', ()))
def is_float(part): return any(FLOAT_RE.search(x or '') for x in part.get('path', ()))

# ------------------------------------------------------------------------------------------------ helpers
def weld(P, q):
    key = np.round(P / q).astype(np.int64)
    _, inv = np.unique(key, axis=0, return_inverse=True); return inv.reshape(-1)

def tri_geom(P, T):
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    cr = np.cross(b - a, c - a); A2 = np.linalg.norm(cr, axis=1)
    n = cr / np.maximum(A2, 1e-30)[:, None]
    return a, b, c, n, A2 * 0.5

def clip_area(poly, clip):
    """Area of convex poly ∩ convex clip (2D, both CCW)."""
    out = poly
    for i in range(len(clip)):
        if len(out) == 0: break
        A, B = clip[i], clip[(i + 1) % len(clip)]; inp = out; out = []
        e = B - A
        def inside(p): return e[0] * (p[1] - A[1]) - e[1] * (p[0] - A[0]) >= -1e-12
        for j in range(len(inp)):
            P_, Q = inp[j], inp[(j + 1) % len(inp)]; ip, iq = inside(P_), inside(Q)
            if ip: out.append(P_)
            if ip != iq:
                d = Q - P_; den = e[0] * d[1] - e[1] * d[0]
                if abs(den) > 1e-18:
                    t = (e[1] * (P_[0] - A[0]) - e[0] * (P_[1] - A[1])) / den
                    out.append(P_ + d * t)
    if len(out) < 3: return 0.0, None
    o = np.array(out); x, y = o[:, 0], o[:, 1]
    return 0.5 * abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))), o

def bary(q, p):
    """barycentric coords of 2D point p in triangle q (3x2)"""
    m = np.array([[q[0, 0] - q[2, 0], q[1, 0] - q[2, 0]], [q[0, 1] - q[2, 1], q[1, 1] - q[2, 1]]])
    try: l1, l2 = np.linalg.solve(m, p - q[2])
    except np.linalg.LinAlgError: return None
    return np.array([l1, l2, 1 - l1 - l2])

def basis(n):
    a = np.array([1.0, 0, 0]) if abs(n[0]) < 0.9 else np.array([0, 1.0, 0])
    u = np.cross(n, a); u /= np.linalg.norm(u); v = np.cross(n, u); return u, v

def bbox_pairs(lo, hi, pad):
    """Index pairs whose boxes overlap (sweep along x)."""
    order = np.argsort(lo[:, 0]); out = []; active = []
    los, his = lo[order], hi[order]
    for k in range(len(order)):
        x0 = los[k, 0] - pad
        active = [j for j in active if his[j, 0] >= x0]
        for j in active:
            if np.all(los[k] - pad <= his[j]) and np.all(los[j] - pad <= his[k]): out.append((order[j], order[k]))
        active.append(k)
    return out

# ------------------------------------------------------------------------------------------------ the checks
STUD = 0.407
def check(path, avatar_h, expect=None, tol_cop=0.0015, tol_near=0.006, max_list=12, gate=False, hand=False):
    parts, mats = instances(path)
    R = dict(asset=os.path.basename(path), issues=[], stats={}, flag_tris=[], flag_float=[])
    def issue(sev, kind, msg, where=None): R['issues'].append(dict(sev=sev, kind=kind, msg=msg, where=where))
    if not parts: issue('FAIL', 'empty', 'no triangle meshes'); return R
    # global arrays
    Ps, Ts, part_of, offs = [], [], [], 0
    for i, p in enumerate(parts):
        Ps.append(p['P']); Ts.append(p['T'] + offs); part_of.append(np.full(len(p['T']), i)); offs += len(p['P'])
    P = np.concatenate(Ps); T = np.concatenate(Ts); part_of = np.concatenate(part_of)
    UVg = np.concatenate([p['UV'] if p['UV'] is not None else np.full((len(p['P']), 2), np.nan) for p in parts])
    pmat_ = np.array([p['mat'] for p in parts])
    lo, hi = P.min(0), P.max(0); diag = float(np.linalg.norm(hi - lo))
    solid = [p['P'] for p in parts if not is_fx(p)]                 # Beam* / Glow* do not count toward the size
    slo, shi = (np.concatenate(solid).min(0), np.concatenate(solid).max(0)) if solid else (lo, hi); size = shi - slo
    a, b, c, n, A = tri_geom(P, T)
    R['stats'] = dict(tris=int(len(T)), parts=len(parts), materials=len(mats), size=[round(float(x), 3) for x in size],
                      size_in_avatars=[round(float(x) / avatar_h, 2) for x in size], min=[round(float(x), 3) for x in lo])
    # 1 degenerate
    deg = A < max(1e-10, (diag * 1e-6) ** 2)
    if deg.any(): issue('WARN' if deg.mean() < 0.01 else 'FAIL', 'degenerate', f'{int(deg.sum())} degenerate triangles ({deg.mean():.1%})',
                        sorted({parts[i]['name'] for i in part_of[deg]})[:max_list])
    ok = ~deg
    # 2 per part: open / non-manifold edges, inverted volume, flipped shading
    holes, nonman, inverted, flipshade, hardsmooth, lowround = [], [], [], [], [], []
    for i, p in enumerate(parts):
        Tp = p['T']; Pp = p['P']
        if len(Tp) == 0: continue
        wid = weld(Pp, max(1e-5, diag * 1e-6)); W = wid[Tp]
        good = (W[:, 0] != W[:, 1]) & (W[:, 1] != W[:, 2]) & (W[:, 0] != W[:, 2]); W = W[good]
        if len(W) == 0: continue
        E = np.sort(np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]), axis=1)
        _, cnt = np.unique(E, axis=0, return_counts=True)
        nb, nm = int((cnt == 1).sum()), int((cnt > 2).sum()); ne = len(cnt)
        if nm: nonman.append((p['name'], nm))
        if nb and nb / ne < 0.03: holes.append((p['name'], nb))
        if nb == 0:   # closed: signed volume
            a_, b_, c_ = Pp[Tp[good, 0]], Pp[Tp[good, 1]], Pp[Tp[good, 2]]
            ctr = Pp.mean(0); vol = np.einsum('ij,ij->i', a_ - ctr, np.cross(b_ - ctr, c_ - ctr)).sum() / 6
            if vol < 0: inverted.append((p['name'], round(float(vol), 5)))
        if p['N'] is not None:
            a_, b_, c_ = Pp[Tp[:, 0]], Pp[Tp[:, 1]], Pp[Tp[:, 2]]; cr = np.cross(b_ - a_, c_ - a_); ar = np.linalg.norm(cr, axis=1)
            fn = cr / np.maximum(ar, 1e-30)[:, None]; m = ar > 1e-12
            dots = np.stack([np.einsum('ij,ij->i', p['N'][Tp[:, k]], fn) for k in range(3)], 1)
            fl = (dots.mean(1) < 0) & m
            if m.sum() and fl.sum() / m.sum() > 0.1: flipshade.append((p['name'], f'{fl.sum() / m.sum():.0%}'))
            hs = (dots < math.cos(math.radians(55))).any(1) & m & ~fl
            if m.sum() and (ar[hs].sum() / max(1e-12, ar[m].sum())) > 0.25: hardsmooth.append((p['name'], f'{ar[hs].sum() / ar[m].sum():.0%}'))
            # low-poly round: smooth-shaded edges whose faces turn by 23-70 deg (a curve with < 16 sides shaded as round)
            Tg = Tp[good]; Wg = W
            if len(Tg):
                ed = np.concatenate([np.stack([Wg[:, a], Wg[:, b], Tg[:, a], Tg[:, b], np.arange(len(Tg))], 1) for a, b in ((0, 1), (1, 2), (2, 0))])
                sw = ed[:, 0] > ed[:, 1]; ed[sw] = ed[sw][:, [1, 0, 3, 2, 4]]
                o_ = np.lexsort((ed[:, 1], ed[:, 0])); ed = ed[o_]
                same = (ed[1:, 0] == ed[:-1, 0]) & (ed[1:, 1] == ed[:-1, 1])
                i1 = np.nonzero(same)[0]; A_, B_ = ed[i1], ed[i1 + 1]
                fa, fb = fn[good][A_[:, 4]], fn[good][B_[:, 4]]
                ang = np.degrees(np.arccos(np.clip(np.einsum('ij,ij->i', fa, fb), -1, 1)))
                sm = (np.einsum('ij,ij->i', p['N'][A_[:, 2]], p['N'][B_[:, 2]]) > 0.999) & (np.einsum('ij,ij->i', p['N'][A_[:, 3]], p['N'][B_[:, 3]]) > 0.999)
                bad = sm & (ang > 23) & (ang < 70)
                if bad.any():
                    tri_bad = np.unique(np.concatenate([A_[bad, 4], B_[bad, 4]])); arg = ar[good]
                    frac = arg[tri_bad].sum() / max(1e-12, arg.sum())
                    if frac > 0.12: lowround.append((p['name'], f'{frac:.0%}', f'{np.median(ang[bad]):.0f} deg steps'))
    if nonman: issue('WARN', 'non-manifold', f'{len(nonman)} parts with edges shared by >2 faces', nonman[:max_list])
    if holes: issue('WARN', 'holes', f'{len(holes)} nearly-closed parts with open edges (holes / unwelded seams)', holes[:max_list])
    if inverted: issue('FAIL', 'inverted', f'{len(inverted)} closed parts with inverted normals (negative volume)', inverted[:max_list])
    if flipshade: issue('FAIL', 'flipped-shading', f'{len(flipshade)} parts whose vertex normals point against the faces', flipshade[:max_list])
    if lowround: issue('FAIL' if gate else 'WARN', 'low-poly-round', f'{len(lowround)} parts are round but have < 16 sides (smooth-shaded facets)', lowround[:max_list])
    if hardsmooth: issue('WARN', 'smooth-over-hard-edge', f'{len(hardsmooth)} parts shaded smooth across hard corners (dark smears; Roblox parts are flat-shaded)', hardsmooth[:max_list])
    # 3 coplanar overlapping faces (z-fighting): bucket by plane, then clip pairs
    big = ok & (A > (diag * 2e-5) ** 2)
    idx = np.nonzero(big)[0]
    nn = n[idx].copy(); dd = np.einsum('ij,ij->i', nn, a[idx])
    k_ax = np.argmax(np.abs(nn), 1); sgn = np.sign(nn[np.arange(len(nn)), k_ax]); nc = nn * sgn[:, None]; dc = dd * sgn
    key_n = np.round(nc * 80).astype(np.int64)
    buckets = {}
    kd = np.floor(dc / tol_near).astype(np.int64)
    for j in range(len(idx)):
        buckets.setdefault((key_n[j, 0], key_n[j, 1], key_n[j, 2], kd[j]), []).append(j)
    keys = list(buckets.keys()); pairs_area = {}; flagged = set(); checked = 0
    tmin = np.minimum(np.minimum(a, b), c); tmax = np.maximum(np.maximum(a, b), c)
    for kk in keys:
        js_ = buckets[kk] + buckets.get((kk[0], kk[1], kk[2], kk[3] + 1), [])
        if len(js_) < 2: continue
        ti = idx[np.array(js_)]
        # only pairs from different parts, or same part but non-adjacent (no shared welded vertex) - adjacent ones give area 0 anyway
        for (u, v) in bbox_pairs(tmin[ti], tmax[ti], 0.0):
            i1, i2 = ti[u], ti[v]
            if i1 == i2: continue
            dpl = abs(dc[js_[u]] - dc[js_[v]])
            if dpl > tol_near: continue
            same = sgn[js_[u]] == sgn[js_[v]]
            if len(set(T[i1]) & set(T[i2])) >= 1 and part_of[i1] == part_of[i2]: continue
            checked += 1
            nrm = nc[js_[u]]; uu, vv = basis(nrm)
            def proj(t, keep=False):
                q = np.array([[np.dot(P[x], uu), np.dot(P[x], vv)] for x in T[t]])
                if not keep and (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[1, 1] - q[0, 1]) * (q[2, 0] - q[0, 0]) < 0: q = q[::-1]
                return q
            ar_, poly = clip_area(list(proj(i1)), proj(i2))
            if ar_ < max(1e-5, (diag * 1e-4) ** 2): continue
            m1, m2 = pmat_[part_of[i1]], pmat_[part_of[i2]]
            dbl = (mats[m1]['double'] if m1 >= 0 else False) or (mats[m2]['double'] if m2 >= 0 else False)
            kind = 'coplanar' if dpl <= tol_cop else 'near'
            if not same: kind += '-back' + ('-double' if dbl else '')
            else:
                cen = poly.mean(0)
                # identical pixels: same material and the same UV at the overlap -> the fight cannot be seen
                if m1 == m2:
                    b1, b2 = bary(proj(i1, True), cen), bary(proj(i2, True), cen)
                    if b1 is not None and b2 is not None:
                        uv1, uv2 = b1 @ UVg[T[i1]], b2 @ UVg[T[i2]]
                        if (np.all(np.isnan(uv1)) and np.all(np.isnan(uv2))) or np.nanmax(np.abs(uv1 - uv2)) < 2e-3: kind = 'coplanar-identical'
                # pressed face-to-face against a third, opposite-facing face (a wall bottom on the ground) -> hidden
                if kind in ('coplanar', 'near'):
                    for w in js_:
                        if sgn[w] == sgn[js_[u]] or abs(dc[w] - dc[js_[u]]) > tol_near: continue
                        t3 = idx[w]
                        if not (np.all(tmin[t3] - 1e-6 <= tmax[i1]) and np.all(tmin[i1] - 1e-6 <= tmax[t3])): continue
                        bb = bary(proj(t3, True), cen)
                        if bb is not None and bb.min() > -1e-6: kind = 'coplanar-hidden'; break
            pk = (kind, min(part_of[i1], part_of[i2]), max(part_of[i1], part_of[i2]))
            pairs_area[pk] = pairs_area.get(pk, 0) + ar_
            if kind != 'coplanar' or ar_ < 2e-4: continue      # the overlay shows the visible fights only
            flagged.add(int(i1)); flagged.add(int(i2))
    R['stats']['coplanar_pairs_checked'] = checked
    def summarize(kinds, sev, label):
        L = sorted(((ar_, k) for k, ar_ in pairs_area.items() if k[0] in kinds), reverse=True)
        if not L: return
        tot = sum(x for x, _ in L)
        if sev == 'FAIL' and L[0][0] < 0.01: sev = 'WARN'          # specks under 10x10 cm: warn only
        issue(sev, label, f'{len(L)} part pairs, {tot:.3f} u² of overlapping {label} faces',
              [f'{parts[k[1]]["name"]} x {parts[k[2]]["name"]}: {ar_:.4f} u²' for ar_, k in L[:max_list]])
    summarize({'coplanar'}, 'FAIL', 'z-fighting')
    summarize({'near'}, 'WARN', 'near-coplanar (flickers at distance)')
    summarize({'coplanar-back-double', 'near-back-double'}, 'WARN', 'back-to-back double-sided')
    summarize({'coplanar-hidden'}, 'INFO', 'coplanar but pressed against another face (hidden)')
    summarize({'coplanar-identical'}, 'INFO', 'coplanar, same material and UVs (invisible)')
    R['flag_tris'] = [P[T[t]].round(4).tolist() for t in list(flagged)[:4000]]
    # 4 floating parts: connected components over the whole model (welded), boxes that touch nothing and sit above the ground
    wid = weld(P, max(1e-4, diag * 2e-5)); Wt = wid[T]
    parent = np.arange(wid.max() + 1)
    def find(x):
        r = x
        while parent[r] != r: r = parent[r]
        while parent[x] != r: parent[x], x = r, parent[x]
        return r
    for t in Wt:
        r0 = find(t[0])
        for x in t[1:]:
            rx = find(x)
            if rx != r0: parent[rx] = r0
    comp_v = np.array([find(x) for x in range(len(parent))]); comp_t = comp_v[Wt[:, 0]]
    uc, ci = np.unique(comp_t, return_inverse=True)
    clo = np.full((len(uc), 3), np.inf); chi = np.full((len(uc), 3), -np.inf)
    np.minimum.at(clo, ci, tmin); np.maximum.at(chi, ci, tmax)
    pad = max(0.004, diag * 4e-4); touch = np.zeros(len(uc), bool)
    for (u, v) in bbox_pairs(clo, chi, pad): touch[u] = touch[v] = True
    ground = lo[1]
    fl = np.nonzero(~touch & (clo[:, 1] > ground + pad))[0]
    if len(uc) > 1 and len(fl):
        ext = (chi - clo)[fl]; big_ = fl[np.argsort(-np.linalg.norm(ext, axis=1))]
        unnamed = [q for q in big_ if not (is_float(parts[part_of[np.nonzero(ci == q)[0][0]]]) or is_fx(parts[part_of[np.nonzero(ci == q)[0][0]]]))]
        if gate and unnamed: issue('FAIL', 'floating-unnamed', f'{len(unnamed)} floating pieces not named Float* / Beam* / Glow*',
                                   [f'{parts[part_of[np.nonzero(ci == q)[0][0]]]["name"]} at y={clo[q, 1]:.2f}' for q in unnamed[:max_list]])
        issue('WARN', 'floating', f'{len(fl)} of {len(uc)} pieces touch nothing and float above the ground',
              [f'{parts[part_of[np.nonzero(ci == q)[0][0]]]["name"]} at y={clo[q, 1]:.2f} size {np.linalg.norm(chi[q] - clo[q]):.2f}' for q in big_[:max_list]])
        R['flag_float'] = [[clo[q].round(3).tolist(), chi[q].round(3).tolist()] for q in big_[:400]]
    R['stats']['pieces'] = int(len(uc))
    # 5 texture stretching (UV anisotropy, texel density spread) on textured materials
    stretch = []
    for i, p in enumerate(parts):
        if p['UV'] is None or p['mat'] < 0 or not mats[p['mat']]['tex']: continue
        Tp = p['T']; Pp = p['P']; U = p['UV']
        e1, e2 = Pp[Tp[:, 1]] - Pp[Tp[:, 0]], Pp[Tp[:, 2]] - Pp[Tp[:, 0]]; u1, u2 = U[Tp[:, 1]] - U[Tp[:, 0]], U[Tp[:, 2]] - U[Tp[:, 0]]
        a3 = np.linalg.norm(np.cross(e1, e2), axis=1); a2 = np.abs(u1[:, 0] * u2[:, 1] - u1[:, 1] * u2[:, 0]); m = a3 > (diag * 1e-4) ** 2
        if m.sum() < 1: continue
        # Jacobian 3D->UV via the 2x2 metric: J = [u1 u2] [e1 e2]^+  ; singular values of the 2x2 in a local frame
        X = np.linalg.norm(e1, axis=1); ex = e1 / np.maximum(X, 1e-30)[:, None]; ey = np.cross(np.cross(e1, e2), e1)
        ey /= np.maximum(np.linalg.norm(ey, axis=1), 1e-30)[:, None]
        S = np.stack([np.stack([X, np.zeros_like(X)], 1), np.stack([np.einsum('ij,ij->i', e2, ex), np.einsum('ij,ij->i', e2, ey)], 1)], 2)  # 2x2 cols = edges in local frame
        Uu = np.stack([u1, u2], 2)
        good = m & (np.abs(np.linalg.det(S)) > 1e-14)
        if good.sum() < 1: continue
        J = Uu[good] @ np.linalg.inv(S[good]); sv = np.linalg.svd(J, compute_uv=False)
        an = sv[:, 0] / np.maximum(sv[:, 1], 1e-12); wts = a3[good]
        dens = np.sqrt(a2[good] / a3[good])
        bad = (an > 4) | (sv[:, 1] < 1e-9)
        frac = wts[bad].sum() / wts.sum()
        if frac > 0.08: stretch.append((p['name'], mats[p['mat']]['name'], f'{frac:.0%} stretched >4:1'))
    # texel density (px per stud, 1 stud = AV_SCALE units) and blotchy grunge textures
    dens_by_mat = {}
    for i, p in enumerate(parts):
        if p['UV'] is None or p['mat'] < 0 or 'img' not in mats[p['mat']]: continue
        im = mats[p['mat']]['img']; Tp = p['T']; Pp = p['P']; U = p['UV']
        a3 = np.linalg.norm(np.cross(Pp[Tp[:, 1]] - Pp[Tp[:, 0]], Pp[Tp[:, 2]] - Pp[Tp[:, 0]]), axis=1)
        u1, u2 = U[Tp[:, 1]] - U[Tp[:, 0]], U[Tp[:, 2]] - U[Tp[:, 0]]; a2 = np.abs(u1[:, 0] * u2[:, 1] - u1[:, 1] * u2[:, 0])
        m = (a3 > 1e-8) & (a2 > 1e-12)
        if m.sum() == 0: continue
        d = np.sqrt(a2[m] * im['w'] * im['h'] / a3[m]) * STUD
        dens_by_mat.setdefault(mats[p['mat']]['name'], []).append((np.median(d), a3[m].sum()))
    R['stats']['px_per_stud'] = {k: round(float(sum(x * w for x, w in v) / sum(w for _, w in v)), 1) for k, v in dens_by_mat.items()}
    low = [f'{k}: {v} px/stud' for k, v in R['stats']['px_per_stud'].items() if v < 16]
    if low: issue('WARN', 'blurry-texture', f'{len(low)} textures under 16 px per stud (smeared at close-up; Roblox materials ~32-64 px/stud)', low[:max_list])
    if len(R['stats']['px_per_stud']) > 1:
        vs = sorted(R['stats']['px_per_stud'].values())
        if vs[-1] / max(0.1, vs[0]) > 8: issue('WARN', 'texel-mismatch', f'texel density varies {vs[0]}..{vs[-1]} px/stud across materials (mixed detail scales)')
    grunge = [f"{m['name']} (blotch {m['img']['blotch']:.2f})" for m in mats if 'img' in m and m['img']['blotch'] > 0.22]
    if grunge: issue('WARN', 'grunge', f'{len(grunge)} textures with big low-frequency blotches (dirty clouds; Roblox materials are even, fine-grained)', grunge[:max_list])
    R['stats']['textures'] = {m['name']: {k: round(v, 3) if isinstance(v, float) else v for k, v in m['img'].items()} for m in mats if 'img' in m}
    if stretch: issue('WARN', 'texture-stretch', f'{len(stretch)} textured parts with stretched UVs', stretch[:max_list])
    # 6 materials (Roblox look: SmoothPlastic, opaque, no metal without an env map)
    blend = [m['name'] for m in mats if m['alpha'] == 'BLEND']; metal = [f"{m['name']} (metal {m['metal']:.2f})" for m in mats if m['metal'] > 0.3]
    dbl = [m['name'] for m in mats if m['double']]
    if blend: issue('WARN', 'alpha-blend', f'{len(blend)} BLEND materials (sort / see-through artifacts; use opaque tinted glass)', blend[:max_list])
    if metal: issue('WARN', 'metal', f'{len(metal)} metallic materials (metal reads brown / black in the engine: use bright plastic gold #FFC93C / silver #C8CDD3, metal 0)', metal[:max_list])
    if dbl and len(dbl) == len(mats): issue('WARN', 'double-sided', f'all {len(mats)} materials are doubleSided (hides inverted faces, makes back-to-back faces fight, more shadow acne)')
    elif dbl: issue('INFO', 'double-sided', f'{len(dbl)} doubleSided materials', dbl[:max_list])
    # 7 polycount
    if len(T) > 250000: issue('WARN', 'polycount', f'{len(T)} triangles (heavy for a prop)')
    # 8 scale vs the avatar
    if expect:
        for ax, (lo_, hi_) in expect.items():
            k = {'w': 0, 'h': 1, 'd': 2, 'max': None}[ax]
            val = (size.max() if k is None else size[k]) / avatar_h
            if not (lo_ <= val <= hi_): issue('FAIL', 'scale', f'{ax} = {val:.2f} avatar heights, expected {lo_}..{hi_}')
    if gate: gate_rules(R, parts, mats, issue, deg, pairs_area, stretch, hand, max_list)
    R['verdict'] = 'FAIL' if any(i['sev'] == 'FAIL' for i in R['issues']) else 'PASS'
    return R

def gate_rules(R, parts, mats, issue, deg, pairs_area, stretch, hand, max_list):
    """--gate (FIX_PLAN C4): everything the style rules forbid is a FAIL (MODEL_DIAG §5)."""
    mused = {}
    for p in parts: mused.setdefault(p['mat'], []).append(p)
    metal = [f"{m['name']} ({m['metal']:.2f})" for m in mats if m['metal'] > 0.3]
    if metal: issue('FAIL', 'gate-metal', f'{len(metal)} metallic materials (metal must be 0: gold = #FFC93C plastic)', metal[:max_list])
    blend = [m['name'] for i, m in enumerate(mats) if m['alpha'] == 'BLEND' and not all(is_fx(p) or is_card(p) for p in mused.get(i, [{}]))]
    if blend: issue('FAIL', 'gate-alpha', f'{len(blend)} BLEND materials outside Glow* / Beam* / Card* (glass is opaque tint)', blend[:max_list])
    dbl = [m['name'] for i, m in enumerate(mats) if m['double'] and not all(is_card(p) for p in mused.get(i, [{}]))]
    if dbl and len(dbl) == len(mats): issue('FAIL', 'gate-double-sided', f'all {len(mats)} materials are doubleSided (backface culling must be on)')
    elif dbl: issue('FAIL', 'gate-double-sided', f'{len(dbl)} doubleSided materials outside Card* / Leaf* / Cloth*', dbl[:max_list])
    zf = sum(a for k, a in pairs_area.items() if k[0] == 'coplanar')
    if zf > 0.01 and not any(i['kind'] == 'z-fighting' and i['sev'] == 'FAIL' for i in R['issues']):
        issue('FAIL', 'gate-z-fighting', f'{zf:.3f} u2 of coplanar overlapping faces (> 0.01)')
    dens = R['stats'].get('px_per_stud', {}); low = [f'{k}: {v}' for k, v in dens.items() if v < 32]
    if low: issue('FAIL', 'gate-texel', f'{len(low)} textures under 32 px/stud', low[:max_list])
    gr = [f"{m['name']} ({m['img']['blotch']:.2f})" for m in mats if 'img' in m and m['img']['blotch'] > 0.2]
    if gr: issue('FAIL', 'gate-grunge', f'{len(gr)} textures with grunge blotch > 0.2', gr[:max_list])
    st = [x for x in stretch if float(x[2].split('%')[0]) > 25]
    if st: issue('FAIL', 'gate-uv-stretch', f'{len(st)} textured parts with > 25% stretched UVs', st[:max_list])
    if deg.mean() > 0.005: issue('FAIL', 'gate-degenerate', f'{deg.mean():.1%} degenerate triangles (> 0.5%)')
    if hand and 'Grip' not in NODE_NAMES: issue('FAIL', 'gate-grip', 'a hand prop needs a Grip empty (kit_v3.grip())')

# expected sizes in avatar heights (H = R6 avatar x AV_SCALE ~ 2.0 units); Roblox tools are ~1.2-1.5x real size, cars ~1.1 H tall
EXPECT = {
    'gt_golden_ticket': {'max': (0.15, 0.35), 'grip': True}, 'gt_juice_box': {'h': (0.08, 0.22), 'grip': True}, 'gt_fire_ext': {'h': (0.25, 0.5), 'grip': True},
    'gt_stethoscope_hand': {'max': (0.12, 0.35), 'grip': True}, 'gt_steth_neck': {'max': (0.15, 0.4)}, 'gt_stethoscope': {'max': (0.15, 0.4)},
    'gt_letter': {'max': (0.18, 0.45), 'grip': True}, 'gt_bed_sign': {'max': (0.25, 0.6)}, 'gt_peel': {'max': (0.1, 0.3)},
    'gt_banana_peel': {'max': (0.1, 0.3)}, 'gt_peel_hat': {'max': (0.15, 0.45)}, 'gt_banana_peel_hat': {'max': (0.15, 0.45)},
    'gt_garbage_bag': {'h': (0.2, 0.45)}, 'gt_gold_car': {'h': (0.9, 1.5), 'max': (2.5, 5.5)}, 'gt_trash_truck': {'h': (1.6, 2.6)},
    'gt_alarm_light': {'max': (0.12, 0.4)}, 'gt_guard_booth': {'h': (1.2, 2.2)}, 'gt_mia_bag': {'max': (0.15, 0.4)},
    'gt_kid_bag': {'max': (0.15, 0.4)}, 'gt_nurse_cap': {'max': (0.08, 0.3)}, 'gt_guard_cap': {'max': (0.08, 0.3)},
    'gt_headband': {'max': (0.08, 0.3)}, 'gt_necklace': {'max': (0.05, 0.3)}, 'gt_extinguisher': {'h': (0.25, 0.5), 'grip': True},
    'gt_wall_gate': {'w': (25, 28), 'h': (13.5, 15.5)}, 'gt_wall_seg': {'w': (16, 19), 'h': (13, 15.5)}, 'gt_trash_heap': {'w': (8, 16), 'h': (2.0, 2.8)},
    # kit_v3 demo props (src/models/kit_v3_demo.py)
    'kv3_padlock': {'h': (0.12, 0.3), 'grip': True}, 'kv3_crate': {'h': (0.35, 0.6)}, 'kv3_stethoscope': {'max': (0.2, 0.45), 'grip': True},
    'kv3_lamp_post': {'h': (1.7, 2.6)},
}
# boat video props and vehicles (src/models/bt_props.py, docs/bt_assets_props.md)
EXPECT.update({
    'bt_boat_new': {'h': (2.4, 3.0), 'max': (2.6, 3.2)}, 'bt_boat_tarp': {'h': (1.0, 1.4), 'max': (2.5, 3.0)},
    'bt_boat_old': {'h': (1.1, 1.5), 'max': (2.0, 2.5)}, 'bt_boat_broken': {'max': (2.0, 2.7)},
    'bt_oar': {'h': (0.8, 1.2), 'grip': True}, 'bt_anchor': {'max': (0.7, 1.0)}, 'bt_rope_coil': {'max': (0.5, 0.8)},
    'bt_rope_throw': {'h': (1.4, 1.9), 'grip': True}, 'bt_rope_moor': {'max': (1.1, 1.5)}, 'bt_knife': {'h': (0.2, 0.35), 'grip': True},
    'bt_name_bowl': {'max': (0.3, 0.45), 'grip': True}, 'bt_pancakes': {'max': (0.25, 0.35)}, 'bt_paint_can': {'h': (0.12, 0.2)},
    'bt_paint_brush': {'h': (0.12, 0.22), 'grip': True}, 'bt_monster_back': {'max': (5.5, 7.0)}, 'bt_monster_eye': {'max': (1.1, 1.6)},
    'bt_monster_jaws': {'h': (2.2, 3.0)}, 'bt_monster_shadow': {'max': (7.0, 8.5)}, 'bt_fish_crate': {'max': (0.45, 0.6)},
    'bt_crate': {'max': (0.45, 0.6)}, 'bt_fish': {'max': (0.18, 0.3), 'grip': True}, 'bt_lantern': {'h': (0.2, 0.3), 'grip': True},
    'bt_lantern_post': {'h': (1.0, 1.4)}, 'bt_ladder': {'h': (1.1, 1.4)}, 'bt_boat_key': {'max': (0.25, 0.35), 'grip': True},
    'bt_contract': {'max': (0.22, 0.32), 'grip': True}, 'bt_glasses': {'w': (0.18, 0.26)}, 'bt_wallet': {'max': (0.12, 0.2), 'grip': True},
    'bt_sign_deal': {'h': (1.2, 1.5)},
})

def avatar_height(path, av_scale):
    parts, _ = instances(path); P = np.concatenate([p['P'] for p in parts])
    return float(P[:, 1].max() - P[:, 1].min()) * av_scale

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--avatar', default=None); ap.add_argument('--av-scale', type=float, default=0.407)
    ap.add_argument('--avatar-h', type=float, default=None); ap.add_argument('--json', default=None); ap.add_argument('--quiet', action='store_true')
    ap.add_argument('--expect', default=None, help='e.g. "h=0.9:1.5,max=2.5:5"')
    ap.add_argument('--gate', action='store_true', help='FIX_PLAN C4: style-rule WARNs become FAILs')
    ap.add_argument('--hand', action='store_true', help='a hand prop (must have a Grip empty); implied by EXPECT grip')
    ap.add_argument('--name', default=None, help='asset name for the EXPECT table (default: the file name)')
    A = ap.parse_args()
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    av = A.avatar or os.path.join(root, 'assets', 'rbx', 'av2_daniel.glb')
    H = A.avatar_h or (avatar_height(av, A.av_scale) if os.path.exists(av) else 2.035)
    name = A.name or os.path.splitext(os.path.basename(A.glb))[0]
    ex = dict(EXPECT.get(name, {})); hand = A.hand or bool(ex.pop('grip', False))
    if A.expect: ex = {k: tuple(map(float, v.split(':'))) for k, v in (x.split('=') for x in A.expect.split(','))}
    R = check(A.glb, H, ex or None, gate=A.gate, hand=hand); R['avatar_h'] = round(H, 3); R['gate'] = A.gate
    if A.json: json.dump(R, open(A.json, 'w'))
    if not A.quiet:
        s = R['stats']
        print(f"{R['verdict']}  {R['asset']}  tris {s.get('tris')}  parts {s.get('parts')}  pieces {s.get('pieces')}  size {s.get('size')} = {s.get('size_in_avatars')} avatar heights (H={H:.2f})")
        for i in R['issues']:
            print(f"  {i['sev']:<4} {i['kind']}: {i['msg']}")
            for w in (i['where'] or [])[:6]: print(f"         - {w}")
    sys.exit(1 if R['verdict'] == 'FAIL' else 0)

if __name__ == '__main__': main()
