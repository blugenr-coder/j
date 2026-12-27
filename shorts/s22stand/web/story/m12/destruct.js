// s12 "The Fog Below" - DESTRUCTION RIGS (web/story/m12/destruct.js). Owner: the destruction part (docs/MODELS_12.md 7).
// Deterministic rigs the acts call every frame with a rig time t (seconds since the rig started; t < 0 = intact):
//   SET.fx.bridge(name, t, o)  ROPE BRIDGE COLLAPSE: one foot rope snaps and whips, the deck rolls, then the bridge tears at
//                              o.cut (u, default 0.5): the two halves swing down as flexible chains (planks + ropes skinned
//                              on them) and slam into the deck edges / trunks under their anchors, planks break loose and
//                              tumble into the fog (a few bounce off what is below), the torn rope ends whip.
//   SET.fx.house(t, o)         THE TREE HOUSE COLLAPSE (line 11): jolts + cracks (dust, splinters), the deck braces tear out
//                              of the trunk, the deck tips, shutters / flower boxes / lanterns / the chimney top / the pulley
//                              come off, the back edge fails and the platform swings on one rope from the trunk while the
//                              roof sections slide off and the wall panels, door, porch, loose deck planks break away; the
//                              rope snaps and the platform drops into the fog. The rope bridges tied to the home deck tear
//                              at the home end and swing down onto their far decks.
//   SET.fx.branch(B, t, o)     BRANCH SNAP (lines 5-6): the crack opens in jolts (splinters, bark dust), the branch snaps,
//                              hinges down on its last fibres, tears free and tumbles into the fog. B = SET.crackBranch
//                              (Mom's, T0) or SET.crackBranch2 (line 5, T2 east, new here).
// How: everything moving is the upgraded models' own geometry (the t12_home cabin's nodes, the HomeDeck boards / beams /
// braces, the lanterns, the bridges' plank instances and rope mesh, the breakable branch's outer part), split into pieces at
// boot-of-rig (wall faces cut along jagged log lines and given thickness, roof / chimney / braces cut with capped fresh-wood
// faces). Motion is BAKED once per rig (on its first call) by a small fixed-step solver (1/240 s: rigid boxes with contact
// points vs trunks / branches / decks / cabins / bridges and vs each other, position-based chains for the bridges and the
// rope), recorded at 60 Hz and played back by interpolation: a pure function of t, same result every frame / every run.
// Pieces below Y_FB + 3 (deep inside the fog) are hidden. reset (sets.js, via ST.breakables) puts everything back each frame.
import { Y_FB, Y_FT } from './fog.js';

export function buildDestruct(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  const K = SET.kit;
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
  const H = (a, b) => E.hash(a, b);
  const G = 14, DT = 1 / 240, REC = 4, FPS = 60;          // gravity (u/s2: Daniel 2.15 u ~ 1.35 m), solver step, record 60 Hz
  const HIDE_Y = Y_FB + 3;                                  // inside the fog: hidden
  const FX = SET.fx = { dur: { house: 6.5, bridge: 6.0, branch: 4.5 }, events: {} };
  const RIGS = [];
  const clamp01 = x => Math.max(0, Math.min(1, x));

  // the second breakable branch (line 5, "the branches here break"): T2 (school tree) east side, away from the decks / bridges
  SET.crackBranch2 = K.breakBranch(SET.T.T2, PI / 2, 62, 13, 0.58, { w: 1.5 });

  // reset hook: sets.js reset() calls b.snap(0) on every ST.breakables entry every frame (before the shot)
  ST.breakables = ST.breakables || [];
  ST.breakables.push({ snap: k => { if (!k) for (const r of RIGS) if (r.dirty) { r.reset(); r.dirty = false; } } });

  const breakM = ST.mats.plankM.clone(); breakM.color.set(0xf2d9aa); breakM.name = 'FreshBreak';
  // r2 (collapse-rain part): the wall panels' cut faces. The inside of a wall is interior boards (vertical tongue-and-groove pine,
  // a dark skirting strip, a few knots), not the log face again; a vertical cut through the logs shows each log's end grain
  // (the house's own LogEnd texture, one ring per log course); a cut along a log shows fresh long grain; the cut edges are
  // ragged (the middle of the thickness pushed in / out) and bristle with splinters.
  const interiorTex = E.canvasTex(256, 256, (g, w, h) => { const id = g.createImageData(w, h), d = id.data, nb = 5, bw = w / nb;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const b = Math.floor(x / bw), fx = (x % bw) / bw, tone = 0.86 + 0.16 * H(b, 41);
      let v = tone * (0.93 + 0.05 * Math.sin((y + 9 * H(b, 42)) * 0.11 + x * 0.05) + 0.03 * Math.sin(y * 0.47 + b));
      if (fx < 0.035 || fx > 0.975) v *= 0.42; else if (fx < 0.07) v *= 0.82;                       // the grooves
      const kx = (b + 0.5) * bw + (H(b, 43) - 0.5) * bw * 0.4, ky = H(b, 44) * h, kd = Math.hypot((x - kx) / 1.2, y - ky); if (kd < 5) v *= 0.55 + 0.45 * kd / 5;
      v += (H(x * 0.3 + y, 45) - 0.5) * 0.04;
      const i = (y * w + x) * 4; d[i] = 255 * Math.min(1, v * 0.93); d[i + 1] = 255 * Math.min(1, v * 0.72); d[i + 2] = 255 * Math.min(1, v * 0.5); d[i + 3] = 255; }
    g.putImageData(id, 0, 0); });
  interiorTex.wrapS = interiorTex.wrapT = THREE.RepeatWrapping;
  const interiorM = new THREE.MeshStandardMaterial({ map: interiorTex, roughness: 0.82, name: 'InteriorBoards' });
  let logEndM = breakM;   // (set to the house's LogEnd material in houseRig)
  const ropeM = ST.mats.ropeM;
  // r2 (collapse-rain part): the support rope is a thick wet rope (darker), lashed twice round T0 ON the bark between two bolted
  // iron brackets (K.lashing), instead of two loose tori r + 0.2 off the trunk (they read as a halo in every home shot)
  const wetRopeM = ropeM.clone(); wetRopeM.color.multiplyScalar(0.66); wetRopeM.name = 'WetRope';
  const SUP = { y: 70.5, r: 0.11 };
  SUP.thC = SET.T && SET.T.T0 ? Math.atan2(2.4, Math.sqrt((SET.T.T0.r + 0.05) ** 2 - 2.4 ** 2)) : 0;
  const supLashing = parent => K.lashing(SET.T.T0, SUP.y, SUP.thC, { parent, r: SUP.r, turns: 2, name: 'SupportLashing' });
  const supTube = (pts, L) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.1, 8, false); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L * 1.9, uv.getY(i)); return g; };
  const dustTex = E.canvasTex(64, 64, (g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    rg.addColorStop(0, 'rgba(255,255,255,0.85)'); rg.addColorStop(0.45, 'rgba(255,255,255,0.4)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); });

  // =============================================================================================== COLLIDERS (static world)
  const COLS = [];
  const addCyl = (x, z, r, y0, y1, tag) => COLS.push({ k: 0, x, z, r, y0, y1, tag, c: v3(x, (y0 + y1) / 2, z), br: Math.hypot(r, (y1 - y0) / 2) });
  const addCap = (a, b, r, tag, list = COLS) => list.push({ k: 1, a: a.clone(), b: b.clone(), ab: b.clone().sub(a), r, tag, c: a.clone().lerp(b, 0.5), br: a.distanceTo(b) / 2 + r });
  const addBox = (m, hx, hy, hz, tag) => { const p = v3(0, 0, 0), q = new Q4(), s = v3(1, 1, 1); m.decompose(p, q, s);
    COLS.push({ k: 2, inv: m.clone().invert(), q, hx, hy, hz, tag, c: p, br: Math.hypot(hx, hy, hz) }); };
  let colsBuilt = false;
  function buildCols() { if (colsBuilt) return; colsBuilt = true;
    for (const T of SET.trees) addCyl(T.x, T.z, T.r + 0.22, 9, T.top || 150, 'trunk:' + T.g.name);
    for (const [n, b] of [['walk', SET.walkBranch], ['storm', SET.storm], ['fork', SET.stormFork], ['crack', SET.crackBranch], ['crack2', SET.crackBranch2]]) if (b) {
      const dn = v3(0, -b.h / 2, 0); addCap(b.at(0).add(dn), b.at(1).add(dn), Math.max(b.w, b.h) * 0.5 + 0.05, 'branch:' + n); }
    for (const D of K._decks) { D.g.updateMatrixWorld(true); addBox(D.g.matrixWorld.clone().multiply(new M4().makeTranslation(0, -0.5, 0)), D.w / 2 + 0.12, 0.62, D.d / 2 + 0.12, 'deck:' + D.name); }
    for (const c of SET.cabins || []) { const bb = new THREE.Box3().setFromObject(c.g), ctr = bb.getCenter(v3(0, 0, 0)), hs = bb.getSize(v3(0, 0, 0)).multiplyScalar(0.5);
      addBox(new M4().makeTranslation(ctr.x, ctr.y, ctr.z), hs.x, hs.y, hs.z, 'cabin'); }
    for (const [n, br] of Object.entries(SET.bridges || {})) { const N = Math.max(4, Math.round(br.L / 4));
      for (let k = 0; k < N; k++) addCap(br.at(k / N).add(v3(0, 0.35, 0)), br.at((k + 1) / N).add(v3(0, 0.35, 0)), 0.75, 'bridge:' + n); }
  }
  const _a = v3(0, 0, 0), _b = v3(0, 0, 0);
  // penetration of a sphere (p, rad) into collider C: depth > 0 (normal in out, pointing out of C) or 0
  function pen(C, p, rad, out) {
    if (C.k === 0) { if (p.y < C.y0 - rad || p.y > C.y1 + rad) return 0; const dx = p.x - C.x, dz = p.z - C.z, d = Math.hypot(dx, dz), D = C.r + rad - d;
      if (D <= 0) return 0; if (d < 1e-6) out.set(1, 0, 0); else out.set(dx / d, 0, dz / d); return D; }
    if (C.k === 1) { _a.copy(p).sub(C.a); const s = clamp01(_a.dot(C.ab) / C.ab.lengthSq()); _b.copy(C.a).addScaledVector(C.ab, s); out.copy(p).sub(_b);
      const d = out.length(), D = C.r + rad - d; if (D <= 0) return 0; if (d < 1e-6) out.set(0, 1, 0); else out.multiplyScalar(1 / d); return D; }
    _a.copy(p).applyMatrix4(C.inv); const ex = C.hx + rad - Math.abs(_a.x), ey = C.hy + rad - Math.abs(_a.y), ez = C.hz + rad - Math.abs(_a.z);
    if (ex <= 0 || ey <= 0 || ez <= 0) return 0;
    if (ex < ey && ex < ez) out.set(Math.sign(_a.x) || 1, 0, 0); else if (ey < ez) out.set(0, Math.sign(_a.y) || 1, 0); else out.set(0, 0, Math.sign(_a.z) || 1);
    out.applyQuaternion(C.q); return Math.min(ex, ey, ez); }

  // =============================================================================================== RIGID BODIES
  // a body: an oriented box (half extents, for body-vs-body tests) + contact points (local, sampled from its real vertices)
  function mkBody(o) {
    const m = o.m || 1, h = o.half.clone().addScalar(0.04);
    const b = { m, im: 1 / m, half: o.half.clone(), pts: o.pts, wp: o.pts.map(() => v3(0, 0, 0)), p: o.p.clone(), q: o.q.clone(), v: v3(0, 0, 0), w: v3(0, 0, 0),
      dyn: false, frozen: false, ign: new Set(), name: o.name || '', rec: null, e: o.e ?? 0.25, mu: o.mu ?? 0.5, rpt: o.rpt ?? 0.03,
      Ib: v3(3 / (m * (h.y * h.y + h.z * h.z)), 3 / (m * (h.x * h.x + h.z * h.z)), 3 / (m * (h.x * h.x + h.y * h.y))) };
    b.rad = o.half.length(); for (const s of b.pts) b.rad = Math.max(b.rad, s.length());
    return b; }
  const _qi = new Q4(), _t1 = v3(0, 0, 0), _t2 = v3(0, 0, 0), _r = v3(0, 0, 0), _ro = v3(0, 0, 0), _vp = v3(0, 0, 0), _J = v3(0, 0, 0), _tn = v3(0, 0, 0), _n = v3(0, 0, 0), _l = v3(0, 0, 0), _q = new Q4(), _ax = v3(0, 0, 0);
  const invI = (b, a, out) => { _qi.copy(b.q).invert(); return out.copy(a).applyQuaternion(_qi).multiply(b.Ib).applyQuaternion(b.q); };
  const velAt = (b, r, out) => out.copy(b.w).cross(r).add(b.v);
  const applyJ = (b, r, J) => { b.v.addScaledVector(J, b.im); _t2.copy(r).cross(J); b.w.add(invI(b, _t2, _t1)); };
  const kTerm = (b, r, n) => { _t2.copy(r).cross(n); invI(b, _t2, _t1); _t1.cross(r); return b.im + n.dot(_t1); };
  const _vo = v3(0, 0, 0);
  function contact(b, P, n, d, o, e, mu) {
    _r.copy(P).sub(b.p); velAt(b, _r, _vp);
    const od = !!(o && o.dyn);
    if (o) { _ro.copy(P).sub(o.p); velAt(o, _ro, _vo); _vp.sub(_vo); }
    const c = Math.min(0.04, Math.max(0, d - 0.004) * 0.5);
    if (od) { b.p.addScaledVector(n, c * 0.5); o.p.addScaledVector(n, -c * 0.5); } else b.p.addScaledVector(n, c);
    const vn = _vp.dot(n); if (vn >= 0) return;
    let k = kTerm(b, _r, n); if (od) k += kTerm(o, _ro, n);
    const j = -(1 + (vn < -1.2 ? e : 0)) * vn / k;
    _J.copy(n).multiplyScalar(j); applyJ(b, _r, _J); if (od) { _J.negate(); applyJ(o, _ro, _J); }
    _tn.copy(_vp).addScaledVector(n, -vn); const vt = _tn.length(); if (vt < 1e-4) return; _tn.multiplyScalar(1 / vt);
    let kt = kTerm(b, _r, _tn); if (od) kt += kTerm(o, _ro, _tn);
    const jt = Math.min(vt / kt, mu * j); _J.copy(_tn).multiplyScalar(-jt); applyJ(b, _r, _J); if (od) { _J.negate(); applyJ(o, _ro, _J); } }
  function integrate(b, dt) {
    b.v.y -= G * dt; b.v.multiplyScalar(1 - 0.06 * dt); b.w.multiplyScalar(1 - 0.2 * dt);
    b.p.addScaledVector(b.v, dt); const wl = b.w.length();
    if (wl > 1e-6) { _q.setFromAxisAngle(_ax.copy(b.w).multiplyScalar(1 / wl), wl * dt); b.q.premultiply(_q).normalize(); } }
  const worldPts = b => { for (let i = 0; i < b.pts.length; i++) b.wp[i].copy(b.pts[i]).applyQuaternion(b.q).add(b.p); };
  // static contacts (points that start inside a collider are ignored until they are out: braces in the bark, planks on decks)
  function collideStatic(b, cols, seed) {
    for (let ci = 0; ci < cols.length; ci++) { const C = cols[ci]; if (C.c.distanceTo(b.p) > C.br + b.rad + 0.3) continue;
      for (let i = 0; i < b.pts.length; i++) { const key = ci * 128 + i, d = pen(C, b.wp[i], b.rpt, _n);
        if (seed) { if (d > 0) b.ign.add(key); continue; }
        if (b.ign.has(key)) { if (d <= 0) b.ign.delete(key); continue; }
        if (d > 0) contact(b, b.wp[i], _n, d, null, b.e, b.mu); } } }
  // point P inside body B's box: depth, out = B's face normal (world) the point is nearest to
  function inBox(P, B, out) { _l.copy(P).sub(B.p).applyQuaternion(_qi.copy(B.q).invert()); const h = B.half;
    const ex = h.x - Math.abs(_l.x), ey = h.y - Math.abs(_l.y), ez = h.z - Math.abs(_l.z); if (ex <= 0 || ey <= 0 || ez <= 0) return 0;
    if (ex < ey && ex < ez) out.set(Math.sign(_l.x) || 1, 0, 0); else if (ey < ez) out.set(0, Math.sign(_l.y) || 1, 0); else out.set(0, 0, Math.sign(_l.z) || 1);
    out.applyQuaternion(B.q); return Math.min(ex, ey, ez); }
  const _n2 = v3(0, 0, 0);
  function pairOverlap(A, B) { if (A.p.distanceTo(B.p) > A.rad + B.rad) return false;
    for (const P of A.wp) if (inBox(P, B, _n2) > 0) return true; for (const P of B.wp) if (inBox(P, A, _n2) > 0) return true; return false; }
  function collidePair(A, B) { // A dynamic, B dynamic or kinematic (its v / w are its kinematic velocities)
    if (A.p.distanceTo(B.p) > A.rad + B.rad) return;
    for (const P of A.wp) { const d = inBox(P, B, _n2); if (d > 0) contact(A, P, _n2, d, B, 0.2, 0.45); }
    for (const P of B.wp) { const d = inBox(P, A, _n2); if (d > 0) { _n2.negate(); contact(A, P, _n2, d, B, 0.2, 0.45); } } }
  // kinematic velocity from two poses dt apart
  function kinVel(b, p0, q0, p1, q1, dt) { b.v.copy(p1).sub(p0).multiplyScalar(1 / dt);
    _q.copy(q1).multiply(_qi.copy(q0).invert()); if (_q.w < 0) { _q.x = -_q.x; _q.y = -_q.y; _q.z = -_q.z; _q.w = -_q.w; }
    const s = Math.sqrt(Math.max(0, 1 - _q.w * _q.w)), ang = 2 * Math.acos(Math.min(1, _q.w)); if (s < 1e-6) b.w.set(0, 0, 0); else b.w.set(_q.x / s, _q.y / s, _q.z / s).multiplyScalar(ang / dt); }
  // the recording: 60 Hz poses (p xyz, q xyzw)
  const recPut = (b, f) => { const r = b.rec, i = f * 7; r[i] = b.p.x; r[i + 1] = b.p.y; r[i + 2] = b.p.z; r[i + 3] = b.q.x; r[i + 4] = b.q.y; r[i + 5] = b.q.z; r[i + 6] = b.q.w; };
  const _pq = new Q4(), _pq2 = new Q4();
  function recGet(rec, nf, t, P, Q) { const x = Math.max(0, Math.min(nf - 1.001, t * FPS)), f = Math.floor(x), u = x - f, i = f * 7, j = i + 7;
    P.set(rec[i] + (rec[j] - rec[i]) * u, rec[i + 1] + (rec[j + 1] - rec[i + 1]) * u, rec[i + 2] + (rec[j + 2] - rec[i + 2]) * u);
    _pq.set(rec[i + 3], rec[i + 4], rec[i + 5], rec[i + 6]); _pq2.set(rec[j + 3], rec[j + 4], rec[j + 5], rec[j + 6]); Q.slerpQuaternions(_pq, _pq2, u); }

  // =============================================================================================== GEOMETRY TOOLS
  // a "soup": non-indexed triangles with their attributes { mat, names, sz, a: [arrays], n }
  const KEEP = ['position', 'normal', 'uv', 'uv1', 'color'];
  function soupOf(mesh, M) { let g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone(); g.applyMatrix4(M);
    const names = KEEP.filter(n => g.attributes[n]), sz = names.map(n => g.attributes[n].itemSize), n = g.attributes.position.count;
    const a = names.map((nm, k) => { const at = g.attributes[nm], s = sz[k], out = new Array(n * s); for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) out[i * s + c] = at.getComponent(i, c); return out; });
    return { mat: mesh.material, names, sz, a, n }; }
  const soupNew = (S, mat) => ({ mat: mat || S.mat, names: S.names, sz: S.sz, a: S.names.map(() => []), n: 0 });
  const pushV = (D, S, i) => { for (let k = 0; k < S.a.length; k++) { const s = S.sz[k], src = S.a[k], dst = D.a[k]; for (let c = 0; c < s; c++) dst.push(src[i * s + c]); } D.n++; };
  const pushLerp = (D, S, i, j, u) => { for (let k = 0; k < S.a.length; k++) { const s = S.sz[k], src = S.a[k], dst = D.a[k]; for (let c = 0; c < s; c++) dst.push(src[i * s + c] + (src[j * s + c] - src[i * s + c]) * u); } D.n++; };
  const P3 = (S, i) => { const a = S.a[0]; return v3(a[3 * i], a[3 * i + 1], a[3 * i + 2]); };
  const lerpV = (S, i, j, u) => P3(S, i).lerp(P3(S, j), u);
  // split by f(position) <= 0 | > 0; cut triangles are split on the zero crossing; returns [neg, pos, segs] (segs: cut segments)
  function splitSoup(S, f) {
    const A = soupNew(S), B = soupNew(S), segs = [];
    for (let t = 0; t < S.n; t += 3) {
      const fv = [f(P3(S, t)), f(P3(S, t + 1)), f(P3(S, t + 2))], sg = fv.map(x => x > 0);
      if (!sg[0] && !sg[1] && !sg[2]) { for (let j = 0; j < 3; j++) pushV(A, S, t + j); continue; }
      if (sg[0] && sg[1] && sg[2]) { for (let j = 0; j < 3; j++) pushV(B, S, t + j); continue; }
      let l = 0; for (let j = 0; j < 3; j++) if (sg[j] !== sg[(j + 1) % 3] && sg[j] !== sg[(j + 2) % 3]) l = j;
      const i0 = t + l, i1 = t + (l + 1) % 3, i2 = t + (l + 2) % 3, f0 = fv[l], f1 = fv[(l + 1) % 3], f2 = fv[(l + 2) % 3];
      const u1 = f0 / (f0 - f1), u2 = f0 / (f0 - f2), L = sg[l] ? B : A, O = sg[l] ? A : B;
      pushV(L, S, i0); pushLerp(L, S, i0, i1, u1); pushLerp(L, S, i0, i2, u2);
      pushLerp(O, S, i0, i1, u1); pushV(O, S, i1); pushV(O, S, i2); pushLerp(O, S, i0, i1, u1); pushV(O, S, i2); pushLerp(O, S, i0, i2, u2);
      segs.push([lerpV(S, i0, i1, u1), lerpV(S, i0, i2, u2)]); }
    return [A, B, segs]; }
  // per-triangle predicate on the centroid
  function splitTri(S, pred) { const A = soupNew(S), B = soupNew(S);
    for (let t = 0; t < S.n; t += 3) { const c = P3(S, t).add(P3(S, t + 1)).add(P3(S, t + 2)).multiplyScalar(1 / 3); const D = pred(c, t) ? B : A; for (let j = 0; j < 3; j++) pushV(D, S, t + j); }
    return [A, B]; }
  // subdivide until every edge is <= maxE (longest-edge bisection)
  function subdivide(S, maxE) { let cur = S;
    for (let it = 0; it < 12; it++) { const D = soupNew(cur); let any = false;
      for (let t = 0; t < cur.n; t += 3) { const p = [P3(cur, t), P3(cur, t + 1), P3(cur, t + 2)], e = [p[0].distanceTo(p[1]), p[1].distanceTo(p[2]), p[2].distanceTo(p[0])];
        const m = e.indexOf(Math.max(...e)); if (e[m] <= maxE) { for (let j = 0; j < 3; j++) pushV(D, cur, t + j); continue; } any = true;
        const a = t + m, b = t + (m + 1) % 3, c = t + (m + 2) % 3;
        pushV(D, cur, a); pushLerp(D, cur, a, b, 0.5); pushV(D, cur, c); pushLerp(D, cur, a, b, 0.5); pushV(D, cur, b); pushV(D, cur, c); }
      cur = D; if (!any) break; }
    return cur; }
  const vkey = p => `${Math.round(p.x * 2000)},${Math.round(p.y * 2000)},${Math.round(p.z * 2000)}`;
  // connected components (welded by position): per triangle id; returns { id: Int32Array(nTri), n }
  function components(S) { const nt = S.n / 3, key = new Map(), par = []; const f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    const vid = new Int32Array(S.n); for (let i = 0; i < S.n; i++) { const k = vkey(P3(S, i)); let w = key.get(k); if (w === undefined) { w = key.size; key.set(k, w); par.push(w); } vid[i] = w; }
    for (let t = 0; t < nt; t++) { const a = f(vid[3 * t]), b = f(vid[3 * t + 1]), c = f(vid[3 * t + 2]); par[b] = a; par[f(c)] = a; }
    const ids = new Int32Array(nt), m = new Map(); for (let t = 0; t < nt; t++) { const r = f(vid[3 * t]); let c = m.get(r); if (c === undefined) { c = m.size; m.set(r, c); } ids[t] = c; }
    return { id: ids, n: m.size }; }
  function compSplit(S) { const { id, n } = components(S), out = []; for (let c = 0; c < n; c++) out.push(soupNew(S));
    for (let t = 0; t < S.n / 3; t++) for (let j = 0; j < 3; j++) pushV(out[id[t]], S, 3 * t + j); return out; }
  const centroid = S => { const c = v3(0, 0, 0); for (let i = 0; i < S.n; i++) c.add(P3(S, i)); return c.multiplyScalar(1 / Math.max(1, S.n)); };
  const bbox = S => { const b = new THREE.Box3(); for (let i = 0; i < S.n; i++) b.expandByPoint(P3(S, i)); return b; };
  const concat = (list) => { const D = soupNew(list[0]); for (const S of list) for (let i = 0; i < S.n; i++) pushV(D, S, i); return D; };
  // caps over cut segments (closed loops only), fan-triangulated, fresh-wood material, facing +grad (side 0) / -grad (side 1)
  function caps(segs, gradAt) { const out = [{ mat: breakM, names: ['position', 'normal', 'uv'], sz: [3, 3, 2], a: [[], [], []], n: 0 }, null];
    out[1] = { ...out[0], a: [[], [], []], n: 0 };
    const adj = new Map(), pts = new Map(), add = (k, o) => { if (!adj.has(k)) adj.set(k, []); adj.get(k).push(o); };
    segs.forEach(([a, b], i) => { const ka = vkey(a), kb = vkey(b); if (ka === kb) return; pts.set(ka, a); pts.set(kb, b); add(ka, kb); add(kb, ka); });
    const used = new Set();
    for (const k0 of adj.keys()) { if (used.has(k0)) continue; const loop = [k0]; used.add(k0); let prev = null, cur = k0, closed = false;
      for (let it = 0; it < 4000; it++) { const nb = (adj.get(cur) || []).filter(x => x !== prev); const nx = nb.find(x => !used.has(x)) ?? (nb.includes(k0) && loop.length > 2 ? k0 : null);
        if (nx === null || nx === undefined) break; if (nx === k0) { closed = true; break; } loop.push(nx); used.add(nx); prev = cur; cur = nx; }
      if (!closed || loop.length < 3) continue;
      const P = loop.map(k => pts.get(k)), c = P.reduce((s, p) => s.add(p), v3(0, 0, 0)).multiplyScalar(1 / P.length), g = gradAt(c).normalize();
      const e1 = Math.abs(g.y) < 0.9 ? v3(0, 1, 0).cross(g).normalize() : v3(1, 0, 0).cross(g).normalize(), e2 = g.clone().cross(e1);
      for (let s = 0; s < 2; s++) { const D = out[s], nrm = s ? g.clone().negate() : g;
        for (let i = 0; i < P.length; i++) { let a = P[i], b = P[(i + 1) % P.length]; const tn = b.clone().sub(c).cross(a.clone().sub(c)); if (tn.dot(nrm) < 0) [a, b] = [b, a];
          for (const p of [c, b, a]) { D.a[0].push(p.x, p.y, p.z); D.a[1].push(nrm.x, nrm.y, nrm.z); D.a[2].push(p.dot(e1) * 0.6, p.dot(e2) * 0.6); D.n++; } } } }
    return out; }
  const gradOf = f => p => { const e = 0.01; return v3(f(v3(p.x + e, p.y, p.z)) - f(v3(p.x - e, p.y, p.z)), f(v3(p.x, p.y + e, p.z)) - f(v3(p.x, p.y - e, p.z)), f(v3(p.x, p.y, p.z + e)) - f(v3(p.x, p.y, p.z - e))); };
  // split with caps: returns [neg, pos, capNeg, capPos]
  function cutSoup(S, f, cap = true) { const [A, B, segs] = splitSoup(S, f); if (!cap) return [A, B, null, null]; const [cA, cB] = caps(segs, gradOf(f)); return [A, B, cA, cB]; }
  // a wall panel (one flat face of the cabin's wall box, cut out) given thickness t inward: inner face (reversed), fresh-wood
  // edges; the inner face is mitred at the box corners (clamped into [lo + t, hi - t] on the face's in-plane horizontal axis)
  function extrude(S, nrm, t, ax, lo, hi, seed = 0) {
    const inner = soupNew(S, interiorM), mk = () => ({ mat: breakM, names: ['position', 'normal', 'uv'], sz: [3, 3, 2], a: [[], [], []], n: 0 });
    const side = mk(), endS = mk(); endS.mat = logEndM;
    const pk = S.names.indexOf('position'), nk = S.names.indexOf('normal'), uk = S.names.indexOf('uv');
    const inP = p => { const q = p.clone().addScaledVector(nrm, -t); q[ax] = Math.max(lo + t, Math.min(hi - t, q[ax])); return q; };
    for (let tt = 0; tt < S.n; tt += 3) for (const j of [0, 2, 1]) { const i = tt + j; pushV(inner, S, i); const q = inP(P3(S, i)), at = inner.a[pk], an = inner.a[nk], b = (inner.n - 1) * 3;
      at[b] = q.x; at[b + 1] = q.y; at[b + 2] = q.z; an[b] = -nrm.x; an[b + 1] = -nrm.y; an[b + 2] = -nrm.z;
      if (uk >= 0) { const au = inner.a[uk], c = (inner.n - 1) * 2; au[c] = q[ax] * 0.42 * (nrm[ax === 'x' ? 'z' : 'x'] > 0 ? -1 : 1); au[c + 1] = q.y * 0.3; } }
    const cnt = new Map(), E = [];
    for (let tt = 0; tt < S.n; tt += 3) for (let j = 0; j < 3; j++) { const a = P3(S, tt + j), b = P3(S, tt + (j + 1) % 3), c = P3(S, tt + (j + 2) % 3), ka = vkey(a), kb = vkey(b), k = ka < kb ? ka + '|' + kb : kb + '|' + ka;
      cnt.set(k, (cnt.get(k) || 0) + 1); E.push([k, a, b, c]); }
    // ragged mid-thickness: one offset per cut-line vertex (shared by both neighbouring edges)
    const rag = p => (H(Math.round(p.x * 97 + p.y * 131 + p.z * 61), seed + 5) - 0.5) * 0.13;
    const push = (D, P, N, U) => { D.a[0].push(P.x, P.y, P.z); D.a[1].push(N.x, N.y, N.z); D.a[2].push(U[0], U[1]); D.n++; };
    const tri = (D, p, q, r, up, uq, ur, out) => { const tn = q.clone().sub(p).cross(r.clone().sub(p)); if (tn.dot(out) < 0) { push(D, p, out, up); push(D, r, out, ur); push(D, q, out, uq); } else { push(D, p, out, up); push(D, q, out, uq); push(D, r, out, ur); } };
    let ns = 0;
    for (const [k, a, b, c] of E) { if (cnt.get(k) !== 1) continue; const a2 = inP(a), b2 = inP(b), ed = b.clone().sub(a), m = a.clone().lerp(b, 0.5);
      const out = m.clone().sub(c); out.addScaledVector(ed, -out.dot(ed) / Math.max(1e-9, ed.lengthSq())); out.addScaledVector(nrm, -out.dot(nrm)); out.normalize();
      const L = ed.length(), vert = Math.abs(ed.y) > 0.6 * L, corner = Math.abs(m[ax]) > hi - 0.08 || m.y < 0.45;
      const am = a.clone().lerp(a2, 0.5).addScaledVector(out, corner ? 0 : rag(a)), bm = b.clone().lerp(b2, 0.5).addScaledVector(out, corner ? 0 : rag(b));
      const D = vert && !corner ? endS : side;
      // uv: end grain = one ring tile per log course (0.3625 u), across the thickness; long grain = along the edge
      const U = p => vert && !corner ? [0.5 + (p.clone().sub(m).dot(nrm)) / 0.3625, p.y / 0.3625] : [p.clone().sub(a).dot(ed) / Math.max(1e-6, L) * L * 0.5, (p.clone().sub(m).dot(nrm) + t) * 2.2];
      for (const [p, q, r] of [[a, b, bm], [a, bm, am], [am, bm, b2], [am, b2, a2]]) tri(D, p, q, r, U(p), U(q), U(r), out);
      // splinters: thin pale slivers sticking out of a cut edge (not the house corners / the sill)
      if (corner) continue; const nsp = Math.floor(L / 0.07);
      for (let q = 0; q < nsp; q++) { const hq = H(ns++, seed + 11); if (hq > 0.55) continue;
        const f = (q + 0.5) / nsp, base = a.clone().lerp(b, f).lerp(a2.clone().lerp(b2, f), 0.15 + 0.7 * H(ns, seed + 12)).addScaledVector(out, -0.01);
        const len = 0.05 + 0.2 * Math.pow(H(ns, seed + 13), 1.6), wd = 0.018 + 0.03 * H(ns, seed + 14);
        const dv = out.clone().addScaledVector(nrm, (H(ns, seed + 15) - 0.5) * 0.9).addScaledVector(ed.clone().normalize(), (H(ns, seed + 16) - 0.5) * 0.7).normalize(), tip = base.clone().addScaledVector(dv, len);
        const e1 = vert ? v3(0, 1, 0) : ed.clone().normalize(), e2 = nrm.clone(), b0 = base.clone().addScaledVector(e1, wd), b1 = base.clone().addScaledVector(e1, -wd * 0.5).addScaledVector(e2, wd * 0.8), b3 = base.clone().addScaledVector(e1, -wd * 0.5).addScaledVector(e2, -wd * 0.8);
        for (const [p, r] of [[b0, b1], [b1, b3], [b3, b0]]) { const nn = p.clone().sub(base).add(r.clone().sub(base)).normalize(); tri(side, p, r, tip, [0, 0], [0.05, 0], [0.02, len * 2], nn); } } }
    return [inner, side, endS]; }
  // r2: planar (box) uv on the faces of a soup the model never showed (pred(normal) true = keep the model's uv): the cross-gable's
  // hidden prism faces had one stretched texel row (flat brown slabs when the dormer flies off)
  function boxUV(S, sc, keep) { const uk = S.names.indexOf('uv'), nk = S.names.indexOf('normal'); if (uk < 0 || nk < 0) return S; const nn = v3(0, 0, 0);
    for (let t = 0; t < S.n; t += 3) { const a = S.a[nk]; nn.set(a[3 * t], a[3 * t + 1], a[3 * t + 2]); if (keep(nn)) continue;
      const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
      for (let j = 0; j < 3; j++) { const p = P3(S, t + j), u = S.a[uk], i = 2 * (t + j); if (ay >= ax && ay >= az) { u[i] = p.x * sc; u[i + 1] = p.z * sc; } else if (ax >= az) { u[i] = p.z * sc; u[i + 1] = p.y * sc; } else { u[i] = p.x * sc; u[i + 1] = p.y * sc; } } }
    return S; }
  const xform = (S, M) => { const pk = S.names.indexOf('position'), nk = S.names.indexOf('normal'), nm = new THREE.Matrix3().getNormalMatrix(M), p = v3(0, 0, 0);
    for (let i = 0; i < S.n; i++) { const a = S.a[pk]; p.set(a[3 * i], a[3 * i + 1], a[3 * i + 2]).applyMatrix4(M); a[3 * i] = p.x; a[3 * i + 1] = p.y; a[3 * i + 2] = p.z;
      if (nk >= 0) { const b = S.a[nk]; p.set(b[3 * i], b[3 * i + 1], b[3 * i + 2]).applyMatrix3(nm).normalize(); b[3 * i] = p.x; b[3 * i + 1] = p.y; b[3 * i + 2] = p.z; } } return S; };
  // PCA frame of a point set: { c (box centre), q, half }
  function pcaFrame(pts) { const c0 = pts.reduce((s, p) => s.add(p), v3(0, 0, 0)).multiplyScalar(1 / pts.length);
    const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of pts) { const d = [p.x - c0.x, p.y - c0.y, p.z - c0.z]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += d[i] * d[j]; }
    const a = C.map(r => r.slice()), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let it = 0; it < 30; it++) { let p = 0, q = 1; if (Math.abs(a[0][2]) > Math.abs(a[p][q])) { p = 0; q = 2; } if (Math.abs(a[1][2]) > Math.abs(a[p][q])) { p = 1; q = 2; }
      if (Math.abs(a[p][q]) < 1e-9) break; const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), s = Math.sin(th);
      for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
      for (let k = 0; k < 3; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; } }
    const e1 = v3(V[0][0], V[1][0], V[2][0]).normalize(), e2 = v3(V[0][1], V[1][1], V[2][1]).normalize(), e3 = e1.clone().cross(e2).normalize(); e2.copy(e3.clone().cross(e1));
    const R = new M4().makeBasis(e1, e2, e3), q = new Q4().setFromRotationMatrix(R), lo = v3(1e9, 1e9, 1e9), hi = v3(-1e9, -1e9, -1e9);
    for (const p of pts) { const l = p.clone().sub(c0); const x = l.dot(e1), y = l.dot(e2), z = l.dot(e3); lo.min(v3(x, y, z)); hi.max(v3(x, y, z)); }
    const mid = lo.clone().add(hi).multiplyScalar(0.5); const c = c0.clone().addScaledVector(e1, mid.x).addScaledVector(e2, mid.y).addScaledVector(e3, mid.z);
    return { c, q, half: hi.clone().sub(lo).multiplyScalar(0.5) }; }
  // farthest point sampling (n points) of a point list
  function fps(list, n, seedPts = []) { if (!list.length) return []; const out = seedPts.slice(); if (!out.length) out.push(list[0]);
    const d = list.map(p => Math.min(...out.map(o => p.distanceToSquared(o))));
    while (out.length < n) { let bi = 0; for (let i = 1; i < list.length; i++) if (d[i] > d[bi]) bi = i; if (d[bi] < 1e-6) break; out.push(list[bi]); for (let i = 0; i < list.length; i++) d[i] = Math.min(d[i], list[i].distanceToSquared(list[bi])); }
    return out; }
  const soupPts = (soups, step) => { const out = []; for (const S of soups) for (let i = 0; i < S.n; i += step) out.push(P3(S, i)); return out; };
  // a piece from world-space soups: a Group (origin = its box centre, PCA axes) with one mesh per material, + its body
  function makePiece(name, soups, parent, o = {}) {
    soups = soups.filter(S => S && S.n); if (!soups.length) return null;
    const total = soups.reduce((s, S) => s + S.n, 0), all = soupPts(soups, Math.max(1, Math.floor(total / 2500)));
    const fr = o.frame || pcaFrame(all), inv = new M4().compose(fr.c, fr.q, v3(1, 1, 1)).invert();
    const grp = new THREE.Group(); grp.name = 'DX_' + name; parent.add(grp);
    const byMat = new Map(); for (const S of soups) { const k = S.mat.uuid + '|' + S.names.join(','); if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(S); }
    for (const list of byMat.values()) { const S = xform(concat(list), inv), g = new THREE.BufferGeometry();
      S.names.forEach((nm, k) => g.setAttribute(nm, new THREE.Float32BufferAttribute(S.a[k], S.sz[k])));
      g.computeBoundingSphere(); const m = new THREE.Mesh(g, S.mat); m.castShadow = o.cast ?? true; m.receiveShadow = true; m.frustumCulled = false; grp.add(m); }
    const lp = all.map(p => p.clone().applyMatrix4(inv)), pts = fps(lp, o.npts || 18, (o.extra || []).map(p => p.clone().applyMatrix4(inv)));
    const vol = 8 * Math.max(0.05, fr.half.x) * Math.max(0.05, fr.half.y) * Math.max(0.05, fr.half.z);
    const body = mkBody({ half: fr.half.clone().multiplyScalar(o.shrink ?? 0.94), pts, m: o.m || Math.max(0.3, Math.min(300, vol * (o.rho || 0.6))), p: fr.c, q: fr.q, name, e: o.e, mu: o.mu });
    body.p0 = fr.c.clone(); body.q0 = fr.q.clone();
    return { name, grp, body }; }

  // =============================================================================================== PARTICLES
  // splinters (instanced pale wood slivers) and dust puffs (soft sprites); bursts are events { t0, p, n, ... }; a pure function of t
  function particles(parent, nS, nD) {
    const sg = new THREE.BoxGeometry(0.07, 0.05, 0.46, 1, 1, 2), pa = sg.attributes.position;
    for (let i = 0; i < pa.count; i++) { const z = pa.getZ(i), k = 1 - 0.75 * Math.abs(z) / 0.23; pa.setX(i, pa.getX(i) * k); pa.setY(i, pa.getY(i) * k); } sg.computeVertexNormals();
    const im = new THREE.InstancedMesh(sg, breakM, nS); im.frustumCulled = false; im.castShadow = false; im.name = 'DX_splinters'; parent.add(im);
    const sp = []; for (let i = 0; i < nD; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: 0xd6ccb8, transparent: true, depthWrite: false, opacity: 0, fog: true })); s.visible = false; s.renderOrder = 3; parent.add(s); sp.push(s); }
    const P = { im, sp, bursts: [], puffs: [] }, m = new M4(), q = new Q4(), e = new THREE.Euler(), pv = v3(0, 0, 0), sc = v3(1, 1, 1), s0 = v3(0, 0, 0);
    P.burst = (t0, p, n, o = {}) => P.bursts.push({ t0, p: p.clone(), n, dir: (o.dir || v3(0, 1, 0)).clone().normalize(), spread: o.spread ?? 0.9, sp: o.speed ?? 4, seed: o.seed ?? P.bursts.length * 7 + 1, size: o.size ?? 1, k: o.drag ?? 1.4 });
    P.puff = (t0, p, n, o = {}) => P.puffs.push({ t0, p: p.clone(), n, r: o.r ?? 0.6, size: o.size ?? 1.6, life: o.life ?? 1.8, a: o.a ?? 0.55, seed: o.seed ?? P.puffs.length * 5 + 3, drift: (o.drift || v3(0.3, 0.5, 0)).clone() });
    // (r3: the slivers drifted on for 4 s like snow: each shrinks away from ~1.8 s after its burst)
    P.render = t => { let k = 0;
      for (const b of P.bursts) for (let j = 0; j < b.n && k < nS; j++, k++) {
        const tau = t - b.t0 - 0.04 * H(j, b.seed + 9); if (tau < 0 || tau > 9) { m.compose(b.p, q.identity(), s0); im.setMatrixAt(k, m); continue; }
        const a = H(j, b.seed) * 2 * PI, c = 1 - b.spread * H(j, b.seed + 1), s = Math.sqrt(Math.max(0, 1 - c * c));
        const t1 = Math.abs(b.dir.y) < 0.9 ? v3(0, 1, 0).cross(b.dir).normalize() : v3(1, 0, 0).cross(b.dir).normalize(), t2 = b.dir.clone().cross(t1);
        const v0 = b.dir.clone().multiplyScalar(c).addScaledVector(t1, s * Math.cos(a)).addScaledVector(t2, s * Math.sin(a)).multiplyScalar(b.sp * (0.45 + 0.8 * H(j, b.seed + 2)));
        const kk = b.k, ex = (1 - Math.exp(-kk * tau)) / kk;
        pv.copy(b.p).addScaledVector(v0, ex); pv.y -= (G / kk) * (tau - ex);
        if (pv.y < HIDE_Y) { m.compose(b.p, q.identity(), s0); im.setMatrixAt(k, m); continue; }
        e.set(H(j, b.seed + 3) * 6 + tau * (4 + 9 * H(j, b.seed + 4)), H(j, b.seed + 5) * 6, H(j, b.seed + 6) * 6 + tau * 3); q.setFromEuler(e);
        const z = b.size * (0.45 + 0.9 * H(j, b.seed + 7)) * Math.min(1, Math.max(0, (2.7 + 0.6 * H(j, b.seed + 10) - tau) / 0.9)); sc.set(z, z, z * (0.6 + 0.9 * H(j, b.seed + 8))); m.compose(pv, q, sc); im.setMatrixAt(k, m); }
      for (; k < nS; k++) { m.compose(s0, q.identity(), s0); im.setMatrixAt(k, m); }
      im.instanceMatrix.needsUpdate = true; im.visible = true;
      let d = 0;
      for (const f of P.puffs) for (let j = 0; j < f.n && d < nD; j++, d++) { const s = sp[d], tau = t - f.t0 - 0.06 * H(j, f.seed); if (tau < 0 || tau > f.life) { s.visible = false; continue; }
        const a = H(j, f.seed + 1) * 2 * PI, r = f.r * Math.sqrt(H(j, f.seed + 2)), up = (H(j, f.seed + 3) - 0.4) * f.r;
        s.position.set(f.p.x + Math.cos(a) * r, f.p.y + up, f.p.z + Math.sin(a) * r).addScaledVector(f.drift, tau * (0.6 + 0.8 * H(j, f.seed + 4)));
        s.position.x += Math.cos(a) * tau * 0.6; s.position.z += Math.sin(a) * tau * 0.6;
        const z = f.size * (0.5 + 0.7 * H(j, f.seed + 5)) * (0.45 + 1.2 * (1 - Math.exp(-tau / 0.45))); s.scale.set(z, z, 1);
        s.material.opacity = f.a * Math.min(1, tau / 0.08) * Math.pow(1 - tau / f.life, 1.6); s.material.rotation = H(j, f.seed + 6) * 6 + tau * 0.4; s.visible = s.position.y > HIDE_Y; }
      for (; d < nD; d++) sp[d].visible = false; };
    P.hide = () => { im.visible = false; for (const s of sp) s.visible = false; };
    P.hide(); return P; }

  // =============================================================================================== CHAINS (position based)
  // nodes x[k] (rest r[k]); pins: [{ i, at(t) -> V3 | null (free) }]; collision points per node: off(k, X, Y) world offsets.
  // Baked at DT, recorded at 60 Hz as Float32 (x y z per node).
  function bakeChain(o) {
    const n = o.rest.length, x = o.rest.map(p => p.clone()), xp = o.rest.map(p => p.clone()), L = [], L2 = [];
    for (let k = 0; k + 1 < n; k++) L.push(o.rest[k].distanceTo(o.rest[k + 1]));
    for (let k = 0; k + 2 < n; k++) L2.push(o.rest[k].distanceTo(o.rest[k + 2]));
    const nf = Math.ceil(o.tEnd * FPS) + 2, rec = new Float32Array(nf * n * 3), cols = o.cols, ign = new Set(), steps = Math.ceil(o.tEnd / DT);
    const side = o.side, tmp = v3(0, 0, 0), F = v3(0, 0, 0), Xs = v3(0, 0, 0), Ys = v3(0, 0, 0), nn = v3(0, 0, 0);
    const pinAt = (k, t) => { for (const p of o.pins) if (p.i === k) { const q = p.at(t); if (q) return q; } return null; };
    const testPts = (k, seed) => { // points across the plank and at the hand-rope height, pushed out of the colliders
      F.copy(x[Math.min(n - 1, k + 1)]).sub(x[Math.max(0, k - 1)]).normalize(); Xs.copy(side).addScaledVector(F, -side.dot(F)).normalize(); Ys.copy(F).cross(Xs);
      for (let pi = 0; pi < o.offs.length; pi++) { const [ox, oy, rr] = o.offs[pi]; tmp.copy(x[k]).addScaledVector(Xs, ox).addScaledVector(Ys, oy);
        for (let ci = 0; ci < cols.length; ci++) { const C = cols[ci]; if (C.c.distanceTo(tmp) > C.br + 2.5) continue; const key = (k * 16 + pi) * 512 + ci, d = pen(C, tmp, rr, nn);
          if (seed) { if (d > 0) ign.add(key); continue; } if (ign.has(key)) { if (d <= 0) ign.delete(key); continue; }
          if (d > 0) { x[k].addScaledVector(nn, d); tmp.addScaledVector(nn, d); const vx = x[k].clone().sub(xp[k]), vn = vx.dot(nn); if (vn < 0) { vx.addScaledVector(nn, -vn * 1.3); vx.multiplyScalar(0.7); xp[k].copy(x[k]).sub(vx); } } } } };
    for (let k = 0; k < n; k++) testPts(k, true);
    let f = 0; const put = () => { for (let k = 0; k < n; k++) { const i = (f * n + k) * 3; rec[i] = x[k].x; rec[i + 1] = x[k].y; rec[i + 2] = x[k].z; } f++; };
    put();
    for (let s = 1; s <= steps; s++) { const t = s * DT;
      for (let k = 0; k < n; k++) { const pp = pinAt(k, t); if (pp) { xp[k].copy(x[k]); x[k].copy(pp); continue; }
        tmp.copy(x[k]).sub(xp[k]).multiplyScalar(o.damp ?? 0.9985); xp[k].copy(x[k]); x[k].add(tmp); x[k].y -= G * DT * DT; }
      for (let it = 0; it < (o.iters || 14); it++) {
        for (let k = 0; k + 1 < n; k++) { const a = x[k], b = x[k + 1], wa = pinAt(k, t) ? 0 : 1, wb = pinAt(k + 1, t) ? 0 : 1; if (!wa && !wb) continue;
          tmp.copy(b).sub(a); const d = tmp.length(), c = (d - L[k]) / (d * (wa + wb)); a.addScaledVector(tmp, c * wa); b.addScaledVector(tmp, -c * wb); }
        for (let k = 0; k + 2 < n; k++) { const a = x[k], b = x[k + 2], wa = pinAt(k, t) ? 0 : 1, wb = pinAt(k + 2, t) ? 0 : 1; if (!wa && !wb) continue;
          tmp.copy(b).sub(a); const d = tmp.length(), mn = L2[k] * (o.bendMin ?? 0.55); if (d >= mn) continue; const c = (d - mn) / (d * (wa + wb)) * 0.5; a.addScaledVector(tmp, c * wa); b.addScaledVector(tmp, -c * wb); }
      }
      if (s % 2 === 0) for (let k = 0; k < n; k++) if (!pinAt(k, t)) testPts(k, false);
      if (s % REC === 0) put(); }
    while (f < nf) { const i0 = (f - 1) * n * 3; rec.copyWithin(f * n * 3, i0, i0 + n * 3); f++; }
    return { rec, n, nf, t0: o.t0 || 0 }; }
  function chainAt(ch, t, out) { const x = Math.max(0, Math.min(ch.nf - 1.001, (t - ch.t0) * FPS)), f = Math.floor(x), u = x - f, r = ch.rec, n = ch.n;
    for (let k = 0; k < n; k++) { const i = (f * n + k) * 3, j = i + n * 3; out[k].set(r[i] + (r[j] - r[i]) * u, r[i + 1] + (r[j + 1] - r[i + 1]) * u, r[i + 2] + (r[j + 2] - r[i + 2]) * u); } }

  // =============================================================================================== 1. ROPE BRIDGE COLLAPSE
  // FX.bridge(name, t, o): o.cut (u 0..1 of the tear, default 0.5; 0 / 1 = that end comes loose, the whole bridge swings from
  // the other end), o.side (+1 / -1: the foot rope that snaps first; mid tears only), o.tTear (0.38: the rest tears),
  // o.pinA / o.pinB (t -> world point | null: a moving end, used by the house rig), o.release (planks that break loose, 0..1).
  const BR = {};
  function bridgeRig(name, o) {
    const br = SET.bridges[name]; if (!br) throw new Error('fx.bridge: no bridge ' + name);
    buildCols();
    const A = br.A, B = br.B, Lh = Math.hypot(B.x - A.x, B.z - A.z), dirH = v3(B.x - A.x, 0, B.z - A.z).normalize(), side = v3(dirH.z, 0, -dirH.x), W = 1.9;
    const uPin = o.uPin ?? 1;   // r2: o.uPin (with cut 0): only u < uPin tears and hangs from a fixed point at uPin (stays)
    const uc = o.cut ?? 0.5, endCut = uc <= 0.001 || uc >= 0.999, tTear = endCut ? (o.tTear ?? 0) : (o.tTear ?? 0.38), s0 = o.side ?? 1, seed = Math.round(br.L * 13) + (o.seed || 0);
    const pinFree = endCut ? (uc <= 0.001 ? o.pinA : o.pinB) : null, tb = endCut ? (pinFree ? (o.release0 ?? 0) : tTear) : tTear, tSim = pinFree ? 0 : tb;   // tb: the tear / release time
    const uOf = p => ((p.x - A.x) * dirH.x + (p.z - A.z) * dirH.z) / Lh;
    const restF = (u, F, X, Y) => { const e = 0.004; F.copy(br.at(Math.min(1, u + e))).sub(br.at(Math.max(0, u - e))).normalize(); X.copy(side).addScaledVector(F, -side.dot(F)).normalize(); Y.copy(F).cross(X); if (Y.y < 0) { X.negate(); Y.negate(); } };
    const PL = br.planks, nP = PL.n;
    // which planks: tear zone (loose at the tear), chain nodes, later releases
    const near = []; for (let i = 0; i < nP; i++) near.push([Math.abs(PL.u[i] - uc), i]); near.sort((a, b) => a[0] - b[0]);
    const tearSet = new Set(endCut ? [] : near.slice(0, 3).map(x => x[1]));
    const halves = [];
    const mkHalf = (h, u0, u1, pinU) => { const pl = []; for (let i = 0; i < nP; i++) if (!tearSet.has(i) && PL.u[i] >= u0 && PL.u[i] < u1) pl.push(i); pl.sort((a, b) => PL.u[a] - PL.u[b]);
      const us = pl.map(i => PL.u[i]), nodes = pl.map(i => ({ u: PL.u[i], plank: i }));
      if (pinU === 0) nodes.unshift({ u: 0, plank: -1 }); else nodes.push({ u: Math.min(1, u1), plank: -1 });
      if (!endCut) { if (pinU === 0) nodes.push({ u: uc, plank: -1 }); else nodes.unshift({ u: uc, plank: -1 }); }
      else { if (pinU === 0) nodes.push({ u: 1, plank: -1 }); else nodes.unshift({ u: 0, plank: -1 }); }
      return { h, nodes, pinI: pinU === 0 ? 0 : nodes.length - 1, u0, u1 }; };
    if (endCut) halves.push(uc <= 0.001 ? mkHalf(0, -1, uPin < 1 ? uPin : 2, 1) : mkHalf(0, -1, 2, 0));
    else { halves.push(mkHalf(0, -1, uc, 0)); halves.push(mkHalf(1, uc, 2, 1)); }
    const excl = new Set(['bridge:' + name, ...(o.excl || [])]), cols = COLS.filter(C => !excl.has(C.tag));
    const tEnd = FX.dur.bridge + (o.extra || 0);
    const OFFS = [[W / 2, 0, 0.1], [-W / 2, 0, 0.1], [0, 0, 0.12], [W / 2 + 0.05, 1.05, 0.09], [-W / 2 - 0.05, 1.05, 0.09]];
    for (const hf of halves) { const rest = hf.nodes.map(nd => br.at(Math.max(0, Math.min(1, nd.u))));
      const pinEnd = hf.pinI ? o.pinB : o.pinA, pins = [{ i: hf.pinI, at: t => (pinEnd && pinEnd(t + tSim)) || rest[hf.pinI] }];
      if (pinFree) { const freeI = hf.pinI ? 0 : hf.nodes.length - 1; pins.push({ i: freeI, at: t => (t + tSim < tb ? pinFree(t + tSim) : null) }); }
      hf.ch = bakeChain({ rest, pins, cols, side, tEnd: tEnd - tSim, t0: tSim, offs: OFFS, iters: 14, bendMin: 0.5 });
      hf.X = hf.nodes.map(() => v3(0, 0, 0)); hf.Fr = hf.nodes.map(() => ({ F: v3(0, 0, 0), X: v3(0, 0, 0), Y: v3(0, 0, 0), X0: v3(0, 0, 0), P: v3(0, 0, 0) })); }
    // the roll before the tear (one foot rope gone): node frames turn about the intact foot rope near the cut
    const rollAt = (u, t, k) => { if (endCut) { const tt = t - tb; return tt <= 0 ? 0 : 0.06 * Math.sin(5.1 * tt + k * 0.5) * Math.exp(-tt / 1.6) * Math.min(1, tt * 3) * (uPin < 1 ? clamp01((uPin - u) / 0.08) : 1); }
      const bump = Math.exp(-Math.pow((u - uc) / 0.13, 2)), r0 = 0.62 * s0 * bump;
      if (t < tTear) { const x = t / 0.09; return r0 * (1 - Math.exp(-x) * Math.cos(x * 2.2)); }
      const tt = t - tTear; return r0 * Math.exp(-tt / 0.5) + 0.1 * Math.sin(5.3 * tt + k * 0.45) * Math.exp(-tt / 1.8) * Math.min(1, tt * 4); };
    // planks: local matrix in the rest frame; the loose ones (tear zone + later releases) are rigid bodies
    const Lk = [], restM = [], plankHalf = [], plankNode = [];
    for (let i = 0; i < nP; i++) { const F = v3(0, 0, 0), X = v3(0, 0, 0), Y = v3(0, 0, 0); restF(PL.u[i], F, X, Y); const R = new M4().makeBasis(X, Y, F).setPosition(br.at(PL.u[i]));
      restM.push(R); Lk.push(R.clone().invert().multiply(PL.base[i])); plankHalf.push(-1); plankNode.push(-1); }
    halves.forEach((hf, h) => hf.nodes.forEach((nd, k) => { if (nd.plank >= 0) { plankHalf[nd.plank] = h; plankNode[nd.plank] = k; } }));
    const rel = o.release ?? 0.4, loose = [];
    for (const i of tearSet) loose.push({ i, t: tb + 0.02 * H(i, seed) });
    halves.forEach((hf) => { const nn = hf.nodes.length; hf.nodes.forEach((nd, k) => { if (nd.plank < 0) return; const dFree = hf.pinI ? (nn - 1 - k) : k, f = 1 - dFree / nn;   // f: 1 at the pinned end .. 0 at the free end
        if (H(nd.plank, seed + 3) < rel * (0.4 + 0.9 * (1 - f))) loose.push({ i: nd.plank, t: tb + 0.25 + 2.6 * (0.15 + 0.85 * f) * H(nd.plank, seed + 4) + 0.3 * f }); }); });
    // frames per frame time (for the planks' kinematic boxes during the loose-plank solve and for drawing)
    const frameAt = (t) => { for (const hf of halves) { const n = hf.nodes.length;
        if (t < hf.ch.t0) hf.nodes.forEach((nd, k) => hf.X[k].copy(br.at(Math.max(0, Math.min(1, nd.u))))); else chainAt(hf.ch, t, hf.X);
        for (let k = 0; k < n; k++) { const fr = hf.Fr[k], u = hf.nodes[k].u; if (t < hf.ch.t0) restF(Math.max(0, Math.min(1, u)), fr.F, fr.X, fr.Y);
          else { fr.F.copy(hf.X[Math.min(n - 1, k + 1)]).sub(hf.X[Math.max(0, k - 1)]).normalize();
            fr.X.copy(side).addScaledVector(fr.F, -side.dot(fr.F)).normalize(); fr.Y.copy(fr.F).cross(fr.X); }
          fr.X0.copy(fr.X); fr.P.copy(hf.X[k]);
          const r = rollAt(u, t, k); if (r) { const q = new Q4().setFromAxisAngle(fr.F, r); fr.X.applyQuaternion(q); fr.Y.applyQuaternion(q);
            if (!endCut) fr.P.addScaledVector(fr.X0, -s0 * W / 2).addScaledVector(fr.X, s0 * W / 2); } } } };
    // the loose planks' solve
    const bodies = loose.map(L => { const i = L.i, sx = Lk[i].elements, h = v3(1.05 * Math.hypot(sx[0], sx[1], sx[2]), 0.07, 0.26 * Math.hypot(sx[8], sx[9], sx[10]));
      const pts = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push(v3(x * h.x, y * h.y, z * h.z)); pts.push(v3(0, h.y, h.z), v3(0, h.y, -h.z), v3(0, -h.y, h.z), v3(0, -h.y, -h.z));
      const b = mkBody({ half: h, pts, m: 1, p: v3(0, 0, 0), q: new Q4(), name: 'plank' + i, e: 0.35, mu: 0.4, rpt: 0.02 }); b.i = i; b.tr = L.t; b.started = false; return b; });
    const kin = []; // chain planks as kinematic boxes
    for (const hf of halves) hf.nodes.forEach((nd, k) => { if (nd.plank < 0) return; const b = mkBody({ half: v3(1.05, 0.08, 0.27), pts: [], m: 1, p: v3(0, 0, 0), q: new Q4() }); b.hf = hf; b.k = k; b.i = nd.plank; kin.push(b); });
    const steps = Math.ceil(tEnd / DT), nf = Math.ceil(tEnd * FPS) + 2; for (const b of bodies) b.rec = new Float32Array(nf * 7);
    const _M = new M4(), _p = v3(0, 0, 0), _qq = new Q4(), _s = v3(1, 1, 1), prevK = new Map();
    const relOf = new Map(); // body i -> time it left the chain
    let f = 0;
    for (let s = 0; s <= steps; s++) { const t = s * DT; const need = bodies.some(b => !b.frozen && (b.started || t >= b.tr - DT));
      if (need) { frameAt(t);
        for (const kb of kin) { const fr = kb.hf.Fr[kb.k]; _M.makeBasis(fr.X, fr.Y, fr.F).setPosition(fr.P); _M.decompose(_p, _qq, _s); const pv = prevK.get(kb) || [_p.clone(), _qq.clone()];
          kb.released = bodies.some(b => b.i === kb.i && b.started); kinVel(kb, pv[0], pv[1], _p, _qq, DT); kb.p.copy(_p); kb.q.copy(_qq); prevK.set(kb, [_p.clone(), _qq.clone()]); } }
      for (const b of bodies) { if (b.frozen) continue;
        if (!b.started) { if (t < b.tr) continue; b.started = true; // leave the chain / the tear with the plank's own frame and velocity
          let fr = null, hfr = null; const h = plankHalf[b.i]; if (h >= 0) { hfr = halves[h]; fr = hfr.Fr[plankNode[b.i]]; }
          if (fr) { _M.makeBasis(fr.X, fr.Y, fr.F).setPosition(fr.P); const kb = kin.find(x => x.i === b.i); if (kb) { b.v.copy(kb.v); b.w.copy(kb.w); } }
          else { _M.copy(restM[b.i]); const F = v3(0, 0, 0), X = v3(0, 0, 0), Y = v3(0, 0, 0); restF(PL.u[b.i], F, X, Y); const r = rollAt(PL.u[b.i], t, 0); if (r) { const q = new Q4().setFromAxisAngle(F, r); X.applyQuaternion(q); Y.applyQuaternion(q); }
            _M.makeBasis(X, Y, F).setPosition(br.at(PL.u[b.i]).addScaledVector(side, -s0 * W / 2).addScaledVector(X, s0 * W / 2)); }
          _M.decompose(b.p, b.q, _s); const Y = v3(0, 1, 0).applyQuaternion(b.q), Xa = v3(1, 0, 0).applyQuaternion(b.q), sg = H(b.i, seed + 5) < 0.5 ? -1 : 1;
          b.v.addScaledVector(Y, 0.6 + 1.4 * H(b.i, seed + 6)).addScaledVector(side, sg * (0.4 + 0.8 * H(b.i, seed + 7))).add(v3(0, 0.6, 0));
          b.w.addScaledVector(Xa, sg * (1.5 + 4 * H(b.i, seed + 8))).add(v3(H(b.i, 1) - 0.5, H(b.i, 2) - 0.5, H(b.i, 3) - 0.5).multiplyScalar(3));
          b.dyn = true; worldPts(b); collideStatic(b, cols, true); b.ignK = new Set(kin.filter(k => pairOverlap(b, k)).map(k => k.i)); relOf.set(b.i, t); }
        integrate(b, DT); worldPts(b); collideStatic(b, cols, false);
        for (const kb of kin) { if (kb.i === b.i || kb.released) continue; if (b.ignK.has(kb.i)) { if (!pairOverlap(b, kb)) b.ignK.delete(kb.i); continue; } collidePair(b, kb); }
        for (const o2 of bodies) if (o2 !== b && o2.started && !o2.frozen && b.name < o2.name) { worldPts(o2); collidePair(b, o2); }
        if (b.p.y < HIDE_Y - 2) b.frozen = true; }
      if (s % REC === 0 && f < nf) { for (const b of bodies) { if (!b.started) { b.p.set(0, -999, 0); } recPut(b, f); } f++; } }
    while (f < nf) { for (const b of bodies) recPut(b, f); f++; }
    // the rope mesh: a deformable copy skinned to the chain halves
    const src = br.ropes.geometry, nv = src.attributes.position.count, rg = new THREE.BufferGeometry();
    const pos = new Float32Array(src.attributes.position.array), nor = new Float32Array(src.attributes.normal.array);
    rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    for (const k of Object.keys(src.attributes)) if (k !== 'position' && k !== 'normal') rg.setAttribute(k, src.attributes[k]);
    const vh = new Int8Array(nv), vu = new Float32Array(nv), off = new Float32Array(nv * 3), noff = new Float32Array(nv * 3), foot = new Uint8Array(nv), stat = new Uint8Array(nv);
    { const F = v3(0, 0, 0), X = v3(0, 0, 0), Y = v3(0, 0, 0), p = v3(0, 0, 0), nn = v3(0, 0, 0);
      for (let i = 0; i < nv; i++) { p.fromBufferAttribute(src.attributes.position, i); nn.fromBufferAttribute(src.attributes.normal, i); const u = uOf(p); vu[i] = u;
        vh[i] = halves.length === 1 ? 0 : (u < uc ? 0 : 1); restF(Math.max(0, Math.min(1, u)), F, X, Y); const d = p.clone().sub(br.at(Math.max(0, Math.min(1, u))));
        off[3 * i] = d.dot(X); off[3 * i + 1] = d.dot(Y); off[3 * i + 2] = d.dot(F); noff[3 * i] = nn.dot(X); noff[3 * i + 1] = nn.dot(Y); noff[3 * i + 2] = nn.dot(F);
        const hf0 = halves[vh[i]], pu = hf0.nodes[hf0.pinI].u; stat[i] = (hf0.pinI === 0 ? u < pu - 1e-4 : u > pu + 1e-4) ? 1 : 0;
        foot[i] = (off[3 * i + 1] < 0.08 && off[3 * i + 1] > -0.3 && off[3 * i] * s0 > 0.6) ? 1 : 0; } }
    // index variants: intact | the first foot rope cut | torn through
    const si = src.index.array, keep1 = [], keep2 = [];
    for (let t = 0; t < si.length; t += 3) { const a = si[t], b = si[t + 1], c = si[t + 2];
      const cross = (x, y) => (vu[x] - uc) * (vu[y] - uc) < 0 || Math.abs(vu[x] - uc) < 0.004;
      const straddle = !endCut && (cross(a, b) || cross(b, c) || cross(c, a) || vh[a] !== vh[b] || vh[b] !== vh[c]);
      if (!(straddle && foot[a] && foot[b] && foot[c])) keep1.push(a, b, c); if (!straddle) keep2.push(a, b, c); }
    const idx1 = new THREE.BufferAttribute(new Uint32Array(keep1), 1), idx2 = new THREE.BufferAttribute(new Uint32Array(keep2), 1);
    rg.setIndex(idx1);
    const rm = new THREE.Mesh(rg, br.ropes.material); rm.name = 'DX_bridgeRopes_' + name; rm.frustumCulled = false; rm.castShadow = false; rm.receiveShadow = true; rm.visible = false; world.add(rm);
    // per vertex: segment of its half (node k, fraction s along u)
    const seg = new Int16Array(nv), fr = new Float32Array(nv);
    for (let i = 0; i < nv; i++) { const hf = halves[vh[i]], ns = hf.nodes, u = vu[i]; let k = 0; while (k < ns.length - 2 && ns[k + 1].u < u) k++; seg[i] = k; fr[i] = (u - ns[k].u) / Math.max(1e-6, ns[k + 1].u - ns[k].u); }
    const parts = particles(world, 140, 26);
    const snapP = br.at(uc).addScaledVector(side, s0 * W / 2);
    if (!endCut) { parts.burst(0, snapP, 22, { dir: v3(0, 1, 0).addScaledVector(side, s0), speed: 5, size: 0.7, seed: seed + 1 }); parts.puff(0, snapP, 5, { r: 0.4, size: 1.2, life: 1.2, a: 0.45 });
      parts.burst(tTear, br.at(uc).add(v3(0, 0.5, 0)), 34, { dir: v3(0, 1, 0), speed: 6, spread: 1, size: 0.8, seed: seed + 2 }); parts.puff(tTear, br.at(uc), 7, { r: 0.8, size: 1.6, life: 1.6, a: 0.5 }); }
    else { const pe = br.at(uc <= 0.001 ? 0 : 1); parts.burst(tb, pe.clone().add(v3(0, 0.4, 0)), 26, { dir: v3(0, 1, 0), speed: 5, size: 0.8, seed: seed + 3 }); }
    for (const L of loose) if (H(L.i, seed + 11) < 0.45) parts.burst(L.t, br.at(PL.u[L.i]), 4, { dir: v3(0, -1, 0), speed: 2, spread: 1, size: 0.5, seed: L.i * 3 + seed });
    const R = { name, br, halves, bodies, nf, rm, parts, tTear: tb, uc, endCut, dirty: false, events: { snap: endCut ? null : 0, tear: tb } };
    const _P = v3(0, 0, 0), _Qb = new Q4(), _Mi = new M4(), _hide = new M4().makeScale(0, 0, 0);
    const Fi = v3(0, 0, 0), Xi = v3(0, 0, 0), Yi = v3(0, 0, 0), Pi = v3(0, 0, 0), pp = v3(0, 0, 0);
    R.draw = t => { R.dirty = true; br.g.position.set(0, 0, 0); br.g.quaternion.identity(); br.g.scale.set(1, 1, 1);
      frameAt(t);
      // planks
      const looseNow = new Set(); for (const b of bodies) if (t >= b.tr) looseNow.add(b.i);
      for (const hf of halves) hf.nodes.forEach((nd, k) => { if (nd.plank < 0 || looseNow.has(nd.plank)) return; const f2 = hf.Fr[k]; _Mi.makeBasis(f2.X, f2.Y, f2.F).setPosition(f2.P).multiply(Lk[nd.plank]); PL.set(nd.plank, _Mi); });
      for (const b of bodies) { if (t < b.tr) { if (tearSet.has(b.i)) { const F = v3(0, 0, 0), X = v3(0, 0, 0), Y = v3(0, 0, 0); restF(PL.u[b.i], F, X, Y); const r = rollAt(PL.u[b.i], t, 0); const q = new Q4().setFromAxisAngle(F, r); X.applyQuaternion(q); Y.applyQuaternion(q);
            _Mi.makeBasis(X, Y, F).setPosition(br.at(PL.u[b.i]).addScaledVector(side, -s0 * W / 2).addScaledVector(X, s0 * W / 2)).multiply(Lk[b.i]); PL.set(b.i, _Mi); } continue; }
        recGet(b.rec, nf, t, _P, _Qb); if (_P.y < HIDE_Y) { PL.set(b.i, _hide); continue; } _Mi.compose(_P, _Qb, v3(1, 1, 1)).multiply(Lk[b.i]); PL.set(b.i, _Mi); }
      // ropes
      br.ropes.visible = false; rm.visible = true; rg.setIndex(t < tTear && !endCut ? idx1 : idx2);
      const s0p = src.attributes.position.array, s0n = src.attributes.normal.array;
      for (let i = 0; i < nv; i++) { if (stat[i]) { pos[3 * i] = s0p[3 * i]; pos[3 * i + 1] = s0p[3 * i + 1]; pos[3 * i + 2] = s0p[3 * i + 2]; nor[3 * i] = s0n[3 * i]; nor[3 * i + 1] = s0n[3 * i + 1]; nor[3 * i + 2] = s0n[3 * i + 2]; continue; }
        const hf = halves[vh[i]], k = seg[i], s = fr[i], a = hf.Fr[k], b = hf.Fr[k + 1], ss = Math.max(0, Math.min(1, s));
        Fi.copy(a.F).lerp(b.F, ss).normalize(); Xi.copy(a.X).lerp(b.X, ss); Xi.addScaledVector(Fi, -Xi.dot(Fi)).normalize(); Yi.copy(Fi).cross(Xi);
        Pi.copy(a.P).lerp(b.P, ss);
        let ox = off[3 * i], oy = off[3 * i + 1], oz = off[3 * i + 2];
        if (!endCut && foot[i] && t >= 0) { const d = Math.abs(vu[i] - uc) * br.L, w = d < 1.4 ? Math.pow(1 - d / 1.4, 2) : 0; if (w > 0) { const tt = t; // the snapped foot rope's ends recoil and dangle
            oy -= w * 0.55 * (1 - Math.exp(-tt / 0.07)); ox += w * s0 * 0.3 * Math.sin(tt * 24) * Math.exp(-tt / 0.18); oz += w * Math.sign(vu[i] - uc) * 0.35 * (1 - Math.exp(-tt / 0.06)); } }
        pp.copy(Pi).addScaledVector(Xi, ox).addScaledVector(Yi, oy).addScaledVector(Fi, oz); pos[3 * i] = pp.x; pos[3 * i + 1] = pp.y; pos[3 * i + 2] = pp.z;
        pp.set(0, 0, 0).addScaledVector(Xi, noff[3 * i]).addScaledVector(Yi, noff[3 * i + 1]).addScaledVector(Fi, noff[3 * i + 2]); nor[3 * i] = pp.x; nor[3 * i + 1] = pp.y; nor[3 * i + 2] = pp.z; }
      rg.attributes.position.needsUpdate = true; rg.attributes.normal.needsUpdate = true;
      parts.render(t); };
    R.reset = () => { br.ropes.visible = true; rm.visible = false; PL.reset(); parts.hide(); };
    RIGS.push(R); return R; }
  FX.bridge = (name, t, o = {}) => { const key = name + '|' + JSON.stringify({ c: o.cut ?? 0.5, s: o.side ?? 1, r: o.release ?? 0.4, k: o.key || '' });
    if (t < 0 && !BR[key]) return null; if (!BR[key]) BR[key] = bridgeRig(name, o); const R = BR[key]; if (t < 0) return R; R.draw(t); return R; };
  FX.events.bridge = { snap: 0, tear: 0.38 };

  // =============================================================================================== 2. THE TREE HOUSE COLLAPSE
  const HOUSE = { T_BREAK: 1.5, T_SNAP: 3.5 };
  FX.events.house = { jolts: [0, 0.3, 0.55], bracesGo: 0.35, tip: 0.7, break: HOUSE.T_BREAK, roof: 1.45, walls: 1.95, ropeSnap: HOUSE.T_SNAP };
  let houseR = null;
  function houseRig(o) {
    buildCols();
    const homeG = SET.home.g, deck = SET.home.deck, hs = SET.home.house; homeG.updateMatrixWorld(true);
    const gInv = homeG.matrixWorld.clone().invert(), toW = ob => gInv.clone().multiply(ob.matrixWorld);   // rest world (homeG at identity)
    const root = new THREE.Group(); root.name = 'DX_house'; root.visible = false; world.add(root);
    const P = {}; const add = (k, S) => { if (!S || !S.n) return; (P[k] = P[k] || []).push(S); };
    // ---------------- the cabin (house units, node local = house local)
    const hW = toW(hs);
    const jag = (a, b, c) => p => a * Math.sin(p.y * 4.7 + c) + b * Math.sin(p.y * 11.3 + c * 2.1 + p.x * 0.7 + p.z * 0.9);
    const WX = 4.25, WZ = 2.25;
    const frontCuts = [-1.35, 1.35], backCuts = [0.15], sideCuts = [0.05], hCut = 1.95;
    const panelOf = (face, p) => { const cut = (face === 'F' ? frontCuts : face === 'B' ? backCuts : sideCuts), j = jag(0.16, 0.07, face.charCodeAt(0));
      const c = (face === 'F' || face === 'B') ? p.x : p.z; let i = 0; for (const x of cut) if (c - x - j(p) > 0) i++;
      const row = face === 'F' ? 0 : (p.y - hCut - 0.12 * Math.sin(c * 3.1 + face.charCodeAt(0)) > 0 ? 1 : 0); return 'w' + face + i + (face === 'F' ? '' : row); };
    const faceOf = p => { const dx = WX - Math.abs(p.x), dz = WZ - Math.abs(p.z); return dz < dx ? (p.z > 0 ? 'F' : 'B') : (p.x > 0 ? 'R' : 'L'); };
    const shutterSoups = [], flowerSoups = [];
    hs.traverse(m => { if (m.isMesh && m.material && m.material.name === 'LogEnd' && logEndM === breakM) { logEndM = m.material.clone(); logEndM.vertexColors = false; logEndM.name = 'LogEndCut'; } });
    for (const nodeName of ['Body', 'Roof', 'Stoop', 'Chimney', 'Pulley', 'Braces']) { const node = hs.getObjectByName(nodeName); if (!node) continue;
      node.traverse(m => { if (!m.isMesh) return; const S0 = soupOf(m, hs.matrixWorld.clone().invert().multiply(m.matrixWorld)), mn = m.material.name;
        if (nodeName === 'Roof') { const fx = p => p.x - 0.12 * Math.sin(p.z * 2.3 + 1.1), [L, R2, cL, cR] = cutSoup(S0, fx);
          for (const [S, sx, cs] of [[L, 'L', cL], [R2, 'R', cR]]) { const [Bk, Fr, cB, cF] = cutSoup(S, p => p.z); add('roofB' + sx, Bk); add('roofF' + sx, Fr); add('roofB' + sx, cB); add('roofF' + sx, cF);
            if (cs) { const [c1, c2] = splitTri(cs, p => p.z > 0); add('roofB' + sx, c1); add('roofF' + sx, c2); } } return; }
        if (nodeName === 'Stoop') { add('stoop', S0); return; }
        if (nodeName === 'Chimney') { const f1 = p => p.y - 3.3 - 0.15 * Math.sin(p.x * 9 + p.z * 7), f2 = p => p.y - 5.5 - 0.12 * Math.sin(p.x * 8 - p.z * 9);
          const [a, rest, ca, cr] = cutSoup(S0, f1), [b, c, cb, cc] = cutSoup(rest, f2); add('chimA', a); add('chimA', ca); add('chimB', cr ? splitTri(cr, () => false)[0] : null); add('chimB', b); add('chimB', cb); add('chimC', c); add('chimC', cc); return; }
        if (nodeName === 'Braces') { const [a, b, ca, cb] = cutSoup(S0, p => p.x); add('braceL', a); add('braceL', ca); add('braceR', b); add('braceR', cb); return; }
        if (nodeName === 'Pulley') { const [rest, lights] = splitTri(S0, c => c.z > 2.55); add('pulley', rest);
          const [l, r] = splitTri(lights, c => c.x > 0); add('roofFL', l); add('roofFR', r); return; }
        // Body
        // (r2: the cabin floor's flat grey top read as a slab once the walls were gone: dropped, the deck boards show instead)
        if (mn === 'Timber') { const nk = S0.names.indexOf('normal'); add('floor', splitTri(S0, (c, t) => S0.a[nk][3 * t + 1] > 0.9 && c.y < 0.7)[0]); return; }
        if (mn === 'Doormat') { add('floor', S0); return; }
        if (mn === 'DoorPaint' || mn === 'Brass') { add('door', S0); return; }
        if (mn === 'Wall') { const T2 = subdivide(S0, 0.22);
          const faces = { F: soupNew(T2), B: soupNew(T2), L: soupNew(T2), R: soupNew(T2) }, nk = T2.names.indexOf('normal');
          for (let t = 0; t < T2.n; t += 3) { const nx = T2.a[nk][3 * t], ny = T2.a[nk][3 * t + 1], nz = T2.a[nk][3 * t + 2]; if (Math.abs(ny) > 0.5) continue;
            const f = Math.abs(nz) > Math.abs(nx) ? (nz > 0 ? 'F' : 'B') : (nx > 0 ? 'R' : 'L'); for (let j = 0; j < 3; j++) pushV(faces[f], T2, t + j); }
          for (const [f, S] of Object.entries(faces)) { const cuts = f === 'F' ? frontCuts : f === 'B' ? backCuts : sideCuts, ax = (f === 'F' || f === 'B') ? 'x' : 'z', j = jag(0.16, 0.07, f.charCodeAt(0));
            let rest = S; const strips = [];
            for (const x of cuts) { const [a, b] = splitSoup(rest, p => p[ax] - x - j(p)); strips.push(a); rest = b; } strips.push(rest);
            strips.forEach((st, i) => { const rows = f === 'F' ? [st] : splitSoup(st, p => p.y - hCut - 0.12 * Math.sin(p[ax] * 3.1 + f.charCodeAt(0))).slice(0, 2);
              rows.forEach((pc, r) => { if (!pc.n) return; const key = 'w' + f + i + (f === 'F' ? '' : r), nrm = { F: v3(0, 0, 1), B: v3(0, 0, -1), L: v3(-1, 0, 0), R: v3(1, 0, 0) }[f];
                const [inner, sd, eg] = extrude(pc, nrm, 0.28, ax, ax === 'x' ? -WX : -WZ, ax === 'x' ? WX : WZ, key.length * 7 + key.charCodeAt(1) + i * 3 + r); add(key, pc); add(key, inner); add(key, sd); add(key, eg); }); }); }
          return; }
        const comps = compSplit(S0);
        for (const C of comps) { const c = centroid(C);
          if (mn === 'Shutter' || mn === 'Louver') { shutterSoups.push(C); continue; }
          if (/Flower|Soil|Leaf/.test(mn)) { flowerSoups.push(C); continue; }
          if (c.y > 3.6 && c.z > 0.15 && Math.abs(c.x) < 2.0) { add('dormer', mn === 'GableBoards' ? boxUV(C, 0.55, nn => nn.z > 0.9) : C); continue; }
          add(panelOf(faceOf(c), c), C); } }); }
    // shutters / flower boxes: clusters of touching components, each its own loose piece
    const cluster = (list, gap) => { const bbs = list.map(bbox), par = list.map((_, i) => i), f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (bbs[i].clone().expandByScalar(gap).intersectsBox(bbs[j])) par[f(j)] = f(i);
      const m = new Map(); list.forEach((S, i) => { const r = f(i); if (!m.has(r)) m.set(r, []); m.get(r).push(S); }); return [...m.values()]; };
    cluster(shutterSoups, 0.03).forEach((cl, i) => cl.forEach(S => add('shut' + i, S)));
    cluster(flowerSoups, 0.05).forEach((cl, i) => cl.forEach(S => add('flow' + i, S)));
    // house units -> rest world
    for (const k of Object.keys(P)) P[k] = P[k].map(S => xform(S, hW));
    // ---------------- the deck (deck local: x +-7.5, z +-7, top y 0)
    const dW = toW(deck.g), T0 = SET.T.T0, tl = deck.g.worldToLocal(v3(T0.x, deck.g.position.y, T0.z));
    const DP = {}; const addD = (k, S) => { if (S && S.n) (DP[k] = DP[k] || []).push(S); };
    const boards = [];
    deck.g.children.forEach(m => { if (!m.isMesh) return; const S0 = soupOf(m, deck.g.matrixWorld.clone().invert().multiply(m.matrixWorld)); const comps = compSplit(S0);
      for (const C of comps) { const c = centroid(C), bb = bbox(C);
        if (c.y < -1.15) { const a = Math.atan2(c.x - tl.x, c.z - tl.z); addD('dbr' + (a < -0.25 ? 0 : a > 0.25 ? 2 : 1), C); continue; }
        if (m.material === ST.mats.plankM || (m.material.color && m.material.color.getHex() === 0xf8e6cc && /HomeDeck$/.test(m.name))) { if (c.y > -0.25 && bb.max.x - bb.min.x > 0.5) { boards.push({ C, c, bb }); continue; } }
        addD('platform', C); } });
    // loose boards: front / side edge boards, ~16, the rest stay with the platform
    const nails = [];
    boards.forEach((b, i) => { const edge = b.c.z > 1.2 || Math.abs(b.c.x) > 4.8, pick = edge && H(i, 17) < 0.42 && Object.keys(DP).filter(k => k.startsWith('dpl')).length < 16;
      if (pick && Math.hypot(b.c.x - tl.x, b.c.z - tl.z) > T0.r + 2.5) addD('dpl' + i, b.C); else addD('platform', b.C); });
    // the deck's nail heads went to 'platform' with the iron mesh: move the ones on loose boards with them
    { const plat = DP.platform; const keepP = []; const lb = Object.entries(DP).filter(([k]) => k.startsWith('dpl')).map(([k, l]) => [k, bbox(l[0]).expandByScalar(0.03)]);
      for (const S of plat) { const c = centroid(S), bb = bbox(S); if (bb.max.x - bb.min.x < 0.12 && c.y > -0.06) { const hit = lb.find(([, b]) => b.containsPoint(c)); if (hit) { addD(hit[0], S); continue; } } keepP.push(S); }
      DP.platform = keepP; }
    for (const k of Object.keys(DP)) DP[k] = DP[k].map(S => xform(S, dW));
    // ---------------- the porch lanterns
    const lan = homeG.children.filter(c => c !== deck.g && c !== hs && c.name !== 'HomeSupportRope');   // (the rest-scene support rope: not a lantern piece)
    lan.forEach((L, i) => { L.updateMatrixWorld(true); const list = []; L.traverse(m => { if (m.isMesh) list.push(soupOf(m, toW(m))); }); DP['lantern' + i] = list; });
    // ---------------- pieces
    const all = { ...P, ...DP }, pieces = {};
    const trunkPts = []; for (const S of DP.platform) for (let i = 0; i < S.n; i += 7) { const p = P3(S, i); if (Math.hypot(p.x - T0.x, p.z - T0.z) < T0.r + 1.0) trunkPts.push(p); }
    for (const [k, list] of Object.entries(all)) { if (k === 'platform') continue; const pc = makePiece(k, list, root, { npts: 16, rho: 0.5 }); if (pc) pieces[k] = pc; }
    const dl = deck.g.position, platFrame = { c: v3(dl.x, dl.y - 0.45, dl.z), q: new Q4(), half: v3(deck.w / 2, 0.5, deck.d / 2) };
    pieces.platform = makePiece('platform', DP.platform, root, { frame: platFrame, npts: 24, extra: fps(trunkPts, 8), m: 120, shrink: 1 });
    const plat = pieces.platform.body; plat.half.set(deck.w / 2 + 0.05, 0.55, deck.d / 2 + 0.05);
    // the support rope: from the trunk (tied round it at y 70.5) to the deck's E-back corner
    // (r1: tied at the E-back corner the platform swung round onto the crack branch and stayed there; now it is tied near the
    // back-centre beside the trunk cut-out: a trapdoor swing down against the trunk's front, clear of the side branches)
    const ropeG = new THREE.Group(); root.add(ropeG); const lashR = supLashing(ropeG);
    const ropeA = lashR.tie.clone(), attL = v3(2.4, 0.35, (T0.z + 6.35) - deck.g.position.z);   // attL: platform-body local
    const attW = t => attL.clone().applyQuaternion(plat.q).add(plat.p);
    plat.q.identity(); const ropeLen = attW(0).distanceTo(ropeA);
    // ---------------- timeline (release times, kicks)
    const REL = { dbr0: 0.35, dbr1: 0.48, dbr2: 0.6, lantern0: 0.95, lantern1: 1.22, chimC: 1.0, pulley: 1.12, roofFR: 1.45, roofFL: 1.56, stoop: 1.6, dormer: 1.62, braceL: 1.5, braceR: 1.55,
      roofBL: 1.78, roofBR: 1.9, chimB: 1.75, door: 1.92, chimA: 2.3, floor: 99 };
    let si = 0, fi = 0; for (const k of Object.keys(pieces)) { if (k.startsWith('shut')) REL[k] = 0.72 + 0.12 * (si++) + 0.08 * H(si, 3); if (k.startsWith('flow')) REL[k] = 0.85 + 0.15 * (fi++) + 0.1 * H(fi, 5); }
    const wall = Object.keys(pieces).filter(k => /^w[FBLR]/.test(k)).sort((a, b) => ('FRLB'.indexOf(a[1]) - 'FRLB'.indexOf(b[1])) || a.localeCompare(b));
    wall.forEach((k, i) => { REL[k] = 1.98 + i * 0.075 + 0.06 * H(i, 9); });
    Object.keys(pieces).filter(k => k.startsWith('dpl')).forEach((k, i) => { REL[k] = 1.65 + 1.7 * H(i, 21); });
    const order = Object.keys(pieces).filter(k => k !== 'platform');
    for (const k of order) pieces[k].body.rel = new M4().compose(pieces[k].body.p0, pieces[k].body.q0, v3(1, 1, 1)).premultiply(new M4().compose(plat.p0, plat.q0, v3(1, 1, 1)).invert());
    // the platform before the break: jolts, then it tips about the back edge (pivot y 61.4, z 6.2, axis X)
    const piv = v3(0, 61.4, 6.2), jolts = [[0, 0.012, 0.03], [0.3, 0.014, 0.05], [0.55, 0.018, 0.06]];
    const platKin = (t, p, q) => { let a = 0, dy = 0;
      for (const [t0, aa, dd] of jolts) { const tau = t - t0; if (tau < 0) continue; const s = 1 - Math.exp(-tau / 0.05) * Math.cos(tau * 34); a += aa * s; dy += dd * s; }
      if (t > 0.7) { const u = Math.min(1, (t - 0.7) / 0.8); a += (0.32 - 0.044) * u * u; }
      q.setFromAxisAngle(v3(1, 0, 0), a); p.copy(plat.p0).sub(piv).applyQuaternion(q).add(piv); p.y -= dy; q.multiply(plat.q0); };
    // ---------------- the solve
    const tEnd = FX.dur.house, steps = Math.ceil(tEnd / DT), nf = Math.ceil(tEnd * FPS) + 2;
    const bodies = Object.values(pieces).map(pc => pc.body); for (const b of bodies) b.rec = new Float32Array(nf * 7);
    const tied = (o.bridges || SET.homeFallBridges || ['homeSchool', 'homeShop', 'homeT5']).filter(n => SET.bridges[n] && !(o.keep || []).includes(n));
    const exclH = new Set(['deck:HomeDeck', ...tied.map(n => 'bridge:' + n)]), cols = COLS.filter(C => !exclH.has(C.tag));
    const hc0 = v3(0, 63.5, 11.1);
    const _p0 = v3(0, 0, 0), _q0 = new Q4(), _p1 = v3(0, 0, 0), _q1 = new Q4(), _M = new M4(), _s = v3(1, 1, 1), ign = new Set();
    const ropeNodes = 12, ropeRest = []; for (let k = 0; k < ropeNodes; k++) ropeRest.push(ropeA.clone().lerp(attW(0), k / (ropeNodes - 1)));
    let f = 0, platDyn = false;
    const attachPose = (b, P0, Q0) => { _M.compose(P0, Q0, _s).multiply(b.rel).decompose(b.p, b.q, _s); };
    const prevPose = new Map();
    for (let s = 0; s <= steps; s++) { const t = s * DT;
      // platform
      if (!platDyn) { platKin(t, _p1, _q1); platKin(Math.max(0, t - DT), _p0, _q0); plat.p.copy(_p1); plat.q.copy(_q1); kinVel(plat, _p0, _q0, _p1, _q1, DT);
        if (t >= HOUSE.T_BREAK) { platDyn = true; plat.dyn = true; worldPts(plat); collideStatic(plat, cols, true); } }
      else { integrate(plat, DT); worldPts(plat); collideStatic(plat, cols, false);
        if (t < HOUSE.T_SNAP) { // the rope: an inequality distance constraint (|attach - anchor| <= length)
          const aw = attW(t), d = aw.distanceTo(ropeA); if (d > ropeLen) { const n = aw.clone().sub(ropeA).normalize(), r = aw.clone().sub(plat.p), wgen = kTerm(plat, r, n), lam = (d - ropeLen) / wgen;
            plat.p.addScaledVector(n, -lam * plat.im); const dth = invI(plat, r.clone().cross(n), v3(0, 0, 0)).multiplyScalar(-lam); const dl2 = dth.length(); if (dl2 > 1e-9) plat.q.premultiply(new Q4().setFromAxisAngle(dth.clone().multiplyScalar(1 / dl2), dl2)).normalize();
            const vp = velAt(plat, r, v3(0, 0, 0)), vn = vp.dot(n); if (vn > 0) { const J = n.clone().multiplyScalar(-vn / wgen); applyJ(plat, r, J); } } } }
      // attached pieces follow the platform; releases
      for (const b of bodies) { if (b === plat || b.frozen) continue;
        if (!b.dyn) { const pv = prevPose.get(b); attachPose(b, plat.p, plat.q); if (pv) kinVel(b, pv[0], pv[1], b.p, b.q, DT); prevPose.set(b, [b.p.clone(), b.q.clone()]);
          if (t >= (REL[b.name] ?? 99) && t < tEnd) { b.dyn = true; const hc = hc0.clone().sub(plat.p0).applyQuaternion(plat.q).add(plat.p), outw = b.p.clone().sub(hc).setY(0);
            if (b.name.startsWith('dbr')) outw.copy(b.p).sub(v3(T0.x, b.p.y, T0.z)); outw.normalize();
            const kick = b.name.startsWith('w') ? 1.4 : b.name.startsWith('roof') ? 0.7 : b.name.startsWith('dpl') ? 0.9 : 1.1;
            b.v.addScaledVector(outw, kick * (0.7 + 0.6 * H(b.name.length, b.p.x))).add(v3(0, 0.5 * H(b.p.z, 3), 0));
            b.w.add(v3(H(b.p.x, 1) - 0.5, H(b.p.y, 2) - 0.5, H(b.p.z, 3) - 0.5).multiplyScalar(b.name.startsWith('dpl') ? 6 : 2.2));
            worldPts(b); collideStatic(b, cols, true); for (const o2 of bodies) if (o2 !== b && pairOverlap(b, o2)) ign.add(b.name < o2.name ? b.name + '|' + o2.name : o2.name + '|' + b.name); }
          continue; }
        integrate(b, DT); worldPts(b); collideStatic(b, cols, false); if (b.p.y < HIDE_Y - 2) b.frozen = true; }
      // body pairs (at least one dynamic)
      for (let i = 0; i < bodies.length; i++) { const A2 = bodies[i]; if (A2.frozen) continue; worldPts(A2); }
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) { let A2 = bodies[i], B2 = bodies[j]; if (A2.frozen || B2.frozen || (!A2.dyn && !B2.dyn)) continue;
        if ((A2 === plat && !B2.dyn) || (B2 === plat && !A2.dyn)) continue;
        const key = A2.name < B2.name ? A2.name + '|' + B2.name : B2.name + '|' + A2.name; if (ign.has(key)) { if (!pairOverlap(A2, B2)) ign.delete(key); continue; }
        if (!A2.dyn) [A2, B2] = [B2, A2]; collidePair(A2, B2); }
      if (s % REC === 0 && f < nf) { for (const b of bodies) recPut(b, f); f++; } }
    while (f < nf) { for (const b of bodies) recPut(b, f); f++; }
    // the rope after the snap: a chain hanging from the anchor, its free end recoiling
    const ropeRec = (() => { const attRec = t => { const P2 = v3(0, 0, 0), Q2 = new Q4(); recGet(plat.rec, nf, t, P2, Q2); return attL.clone().applyQuaternion(Q2).add(P2); };
      const rest = []; for (let k = 0; k < ropeNodes; k++) rest.push(ropeA.clone().lerp(attRec(HOUSE.T_SNAP), k / (ropeNodes - 1)));
      // the rope's natural length is ropeLen: re-space the nodes on the taut line
      const dir = attRec(HOUSE.T_SNAP).sub(ropeA).normalize(); for (let k = 0; k < ropeNodes; k++) rest[k] = ropeA.clone().addScaledVector(dir, ropeLen * k / (ropeNodes - 1));
      const ch = bakeChain({ rest, pins: [{ i: 0, at: () => ropeA }, { i: ropeNodes - 1, at: t => (t < 0.02 ? ropeA.clone().addScaledVector(dir, ropeLen * (1 - t * 50 * 0.03)) : null) }], cols: COLS.filter(C => C.tag.startsWith('trunk')), side: v3(1, 0, 0), tEnd: tEnd - HOUSE.T_SNAP + 0.1, t0: HOUSE.T_SNAP, offs: [[0, 0, 0.09]], iters: 10, bendMin: 0.3, damp: 0.996 });
      return ch; })();
    const ropeMesh = new THREE.Mesh(new THREE.BufferGeometry(), wetRopeM); ropeMesh.castShadow = true; ropeMesh.frustumCulled = false; ropeG.add(ropeMesh);
    const ropeX = []; for (let k = 0; k < ropeNodes; k++) ropeX.push(v3(0, 0, 0));
    const tube = pts => supTube(pts, ropeLen);
    // particles: cracks at the trunk / braces, the brackets tearing, roof and wall breaks, the rope snap
    const parts = particles(root, 380, 70);
    const brk = deck.g.localToWorld(tl.clone().add(v3(0, -0.6, 0)));
    for (const [t0] of jolts) { for (const sx of [-4, 0, 4]) { const p = v3(sx, 61.6, 6.6); parts.burst(t0 + 0.01, p, 7, { dir: v3(0, -0.3, 1), speed: 4, size: 0.8, seed: Math.round(t0 * 100 + sx) + 5 }); parts.puff(t0, p, 3, { r: 0.5, size: 1.5, life: 1.4, a: 0.45 }); } }
    ['dbr0', 'dbr1', 'dbr2'].forEach((k, i) => { const pc = pieces[k]; if (!pc) return; const ft = pc.body.p0.clone().lerp(v3(T0.x, pc.body.p0.y - 2.5, T0.z), 0.6); parts.burst(REL[k], ft, 16, { dir: ft.clone().sub(v3(T0.x, ft.y, T0.z)).normalize().add(v3(0, 0.6, 0)), speed: 5, size: 0.9, seed: 30 + i }); parts.puff(REL[k], ft, 4, { r: 0.6, size: 1.8, life: 1.6, a: 0.5 }); });
    parts.burst(HOUSE.T_BREAK, v3(0, 61.5, 7.0), 40, { dir: v3(0, 0.4, 1), speed: 6, spread: 1, size: 1, seed: 41 }); parts.puff(HOUSE.T_BREAK, v3(0, 61.5, 7.2), 8, { r: 2.5, size: 2.4, life: 2, a: 0.55 });
    for (const k of ['roofFR', 'roofFL', 'roofBL', 'roofBR', 'chimB', 'door', ...wall.filter((_, i) => i % 2 === 0)]) if (pieces[k]) { const pc = pieces[k].body; const tt = REL[k], Pw = v3(0, 0, 0), Qw = new Q4(); recGet(pc.rec, nf, tt, Pw, Qw); parts.burst(tt, Pw, 9, { speed: 3.5, size: 0.8, seed: Math.round(tt * 100) }); parts.puff(tt, Pw, 2, { r: 0.8, size: 1.8, life: 1.3, a: 0.4 }); }
    { const Pw = v3(0, 0, 0), Qw = new Q4(); recGet(plat.rec, nf, HOUSE.T_SNAP, Pw, Qw); const aw = attL.clone().applyQuaternion(Qw).add(Pw); parts.burst(HOUSE.T_SNAP, aw, 18, { speed: 4, size: 0.6, seed: 77 }); }
    // lantern halos (engine lamp fx sprites at the porch lantern glass): carried with the lantern pieces
    const halos = []; world.updateMatrixWorld(true);
    for (const L of E.LAMPS || []) { let o2 = L.ob, inHome = false; while (o2) { if (o2 === homeG) inHome = true; o2 = o2.parent; } if (!inHome || !L.glass) continue;
      const li = lan.findIndex(x => { let y = L.ob; while (y) { if (y === x) return true; y = y.parent; } return false; }); if (li < 0) continue;
      for (const c of L.parent.children) if (c.isSprite && c.getWorldPosition(v3(0, 0, 0)).distanceTo(L.glass) < 0.3) { const pc = pieces['lantern' + li]; if (!pc) continue;
        const local = L.glass.clone().sub(pc.body.p0).applyQuaternion(pc.body.q0.clone().invert()); halos.push({ s: c, p0: c.position.clone(), local, pc, par: L.parent }); } }
    // the bridges tied to the home deck: their home end follows the deck, then tears at the break
    const brR = tied.map(n => { const br = SET.bridges[n]; const aL = br.A.clone().sub(plat.p0).applyQuaternion(plat.q0.clone().invert());
      const pinA = t => { const P2 = v3(0, 0, 0), Q2 = new Q4(); recGet(plat.rec, nf, t, P2, Q2); return aL.clone().applyQuaternion(Q2).add(P2); };
      return bridgeRig(n, { cut: 0, pinA, release0: HOUSE.T_BREAK + 0.12 + 0.1 * H(n.length, 3), tTear: 0, release: 0.35, excl: [...exclH] }); });
    // r2 (collapse-rain part): homeStorm (the family's bridge) hangs from its stays (bridges.js, u 0.16): its porch end follows
    // the tipping deck, tears off the fascia at T_BREAK + 0.3 and hangs from the stays (planks shaken loose); u >= 0.16 holds.
    // (o.bridges with 'homeStorm' still drops the whole bridge; o.keep: ['homeStorm'] keeps it untouched)
    const hsB = SET.bridges.homeStorm, hsR = hsB && hsB.stays && !tied.includes('homeStorm') && !(o.keep || []).includes('homeStorm') ? (() => {
      const aL = hsB.A.clone().sub(plat.p0).applyQuaternion(plat.q0.clone().invert());
      const pinA = t => { const P2 = v3(0, 0, 0), Q2 = new Q4(); recGet(plat.rec, nf, t, P2, Q2); return aL.clone().applyQuaternion(Q2).add(P2); };
      return bridgeRig('homeStorm', { cut: 0, uPin: hsB.stays.u, pinA, release0: HOUSE.T_BREAK + 0.3, tTear: 0, release: 0.45, excl: [...exclH, 'bridge:homeStorm'], seed: 5 }); })() : null;
    // r2: the cabin's interior lamp (a warm point light in the room, carried by the floor piece; it lights the opened walls and
    // the close lens, which read too dark at 53 mean luma) + a cold lightning fill that flickers on the jolts / the break / the snap
    const lampL = new THREE.PointLight(0xffb468, 0, 16, 1.3); root.add(lampL);
    const flashL = new THREE.PointLight(0xb8c8ff, 0, 40, 1.1); root.add(flashL);
    const lampLocal = v3(0, 2.4, 0.3).applyMatrix4(hW).sub(pieces.floor ? pieces.floor.body.p0 : plat.p0).applyQuaternion((pieces.floor ? pieces.floor.body.q0 : plat.q0).clone().invert());
    // r2: the HomeDeck's anchor-post lanterns (the glowing glass in the platform's rail mesh) are real lights now, carried by the
    // platform: warm light on the roofs / walls from the front corners (the close lens)
    const glassC = []; for (const S of DP.platform) if (S.mat && S.mat.emissive && S.mat.emissive.getHex() === 0xffa040) { for (const C of compSplit(S)) { const c = centroid(C); if (!glassC.some(g => g.distanceTo(c) < 0.6)) glassC.push(c); } }
    const lanL = glassC.slice(0, 3).map(c => { const L = new THREE.PointLight(0xffb060, 0, 11, 1.5); root.add(L); return { L, local: c.clone().sub(plat.p0).applyQuaternion(plat.q0.clone().invert()) }; });
    const flick = t => { let k = 0; for (const [t0, am] of [[0, 0.35], [0.55, 0.45], [HOUSE.T_BREAK, 1], [HOUSE.T_SNAP, 0.8]]) { const d = t - t0; if (d >= 0 && d < 0.5) k = Math.max(k, am * (Math.exp(-d * 14) + 0.5 * Math.exp(-Math.max(0, d - 0.12) * 18) * (d > 0.12 ? 1 : 0))); } return Math.min(1, k); };
    const R = { root, pieces, bodies, nf, parts, dirty: false, brR, hsR, plat, halos, ropeMesh, lampL, flashL };
    const _P = v3(0, 0, 0), _Q = new Q4();
    R.draw = t => { R.dirty = true; homeG.visible = false; root.visible = true;
      for (const pc of Object.values(pieces)) { recGet(pc.body.rec, nf, Math.max(0, t), _P, _Q); pc.grp.position.copy(_P); pc.grp.quaternion.copy(_Q); pc.grp.visible = _P.y > HIDE_Y; }
      // rope
      if (t < HOUSE.T_SNAP) { recGet(plat.rec, nf, Math.max(0, t), _P, _Q); const aw = attL.clone().applyQuaternion(_Q).add(_P); for (let k = 0; k < ropeNodes; k++) ropeX[k].copy(ropeA).lerp(aw, k / (ropeNodes - 1)); }
      else chainAt(ropeRec, t, ropeX);
      ropeMesh.geometry.dispose(); ropeMesh.geometry = tube(ropeX);
      for (const h of halos) { const g2 = h.pc.grp; const wp = h.local.clone().applyQuaternion(g2.quaternion).add(g2.position); h.s.position.copy(h.par.worldToLocal(wp)); if (!g2.visible) h.s.visible = false; }
      for (const b of brR) b.draw(Math.max(0, t));
      if (hsR) hsR.draw(Math.max(0, t));
      { const fp = pieces.floor || pieces.platform, g2 = fp.grp; lampL.position.copy(lampLocal).applyQuaternion(g2.quaternion).add(g2.position);
        const fl = flick(Math.max(0, t)), on = g2.visible && g2.position.y > HIDE_Y + 4;
        const open = clamp01((t - 1.35) / 0.8);   // (no shadows: the lamp only comes up as the roof / walls come off, else it lit the deck through the walls)
        lampL.intensity = on ? 60 * open * (1 - 0.55 * fl * (0.5 + 0.5 * Math.sin(t * 90))) : 0;
        flashL.position.set(6, 76, 30); flashL.intensity = 260 * fl;
        const pg = pieces.platform.grp; for (const l of lanL) { l.L.position.copy(l.local).applyQuaternion(pg.quaternion).add(pg.position); l.L.intensity = pg.visible && pg.position.y > HIDE_Y + 4 ? 22 * clamp01((t - 0.9) / 1.0) * (1 - 0.6 * fl) : 0; } }   // (faded in from the tip: lit at t 0 they popped the rest look)
      parts.render(t); };
    R.reset = () => { root.visible = false; parts.hide(); for (const h of halos) h.s.position.copy(h.p0); for (const b of brR) { b.reset(); b.dirty = false; } if (hsR) { hsR.reset(); hsR.dirty = false; } };
    RIGS.push(R); return R; }
  // fit pass (no pop when the house rig takes over): the support rope the rig hangs the platform on (tied round T0 at y 70.5,
  // down to the deck's back) is in the rest scene too, in the rig's t = 0 pose, as part of the home group (hidden with it when
  // the rig draws, so the rig's own rope replaces it exactly)
  if (SET.home && SET.home.deck && SET.T.T0) { const T0 = SET.T.T0, homeG = SET.home.g, dl = SET.home.deck.g.position;
    const sg = new THREE.Group(); sg.name = 'HomeSupportRope'; const lash = supLashing(sg);
    const A = lash.tie.clone(), B = v3(dl.x + 2.4, dl.y - 0.45 + 0.35, T0.z + 6.35), L = A.distanceTo(B);
    const pts = []; for (let k = 0; k < 12; k++) pts.push(A.clone().lerp(B, k / 11));
    const rm = new THREE.Mesh(supTube(pts, L), wetRopeM); rm.castShadow = true; sg.add(rm);
    homeG.updateMatrixWorld(true); sg.applyMatrix4(homeG.matrixWorld.clone().invert()); homeG.add(sg); }
  FX.house = (t, o = {}) => { if (!houseR) houseR = houseRig(o); houseR.draw(t); return houseR; };
  // the legacy call (models12 view 15 / older staging): homeFall(k) k 0..1 = crack + tip, > 1 = seconds of fall -> the rig
  SET.homeFallLegacy = SET.homeFall;
  SET.homeFall = (k, o = {}) => FX.house(k <= 1 ? k * HOUSE.T_BREAK : HOUSE.T_BREAK + (k - 1), o);

  // =============================================================================================== 3. BRANCH SNAP
  // FX.branch(B, t): B = SET.crackBranch | SET.crackBranch2 | 'crack' | 'crack2'. Returns { M (the outer part's world matrix,
  // for staging Mom on it), free, theta }. 0-0.55 the crack opens in three jolts, 0.55 snap, it hinges down on its fibres,
  // ~1.05 it tears free and tumbles.
  const BRK = new Map();
  const T_SNAPB = 0.55;
  FX.events.branch = { jolts: [0, 0.2, 0.4], snap: T_SNAPB, free: null };
  function branchRig(B) {
    buildCols(); B.g.updateMatrixWorld(true);
    const piv = B.piv, Lo = B.L * (1 - B.brk), g = B.g, gq = g.getWorldQuaternion(new Q4()), axis = v3(1, 0, 0).applyQuaternion(gq);
    // hinge: theta'' = (3 G / 2 Lo) cos(theta) - c theta'
    const jolt = [[0, 0.025], [0.2, 0.06], [0.4, 0.1]];
    const thetaPre = t => { let a = 0; for (const [t0, aa] of jolt) { const tau = t - t0; if (tau < 0) continue; const prev = a; a = aa; const s = 1 - Math.exp(-tau / 0.04) * Math.cos(tau * 40); a = prev + (aa - prev) * s; } return a; };
    const hinge = []; let th = thetaPre(T_SNAPB), om = 1.1, tFree = null; const hdt = 1 / 600;
    for (let t = T_SNAPB; t < T_SNAPB + 2; t += hdt) { hinge.push([t, th, om]); if (th >= 1.02) { tFree = t; break; } const acc = (3 * G / (2 * Lo)) * Math.cos(th) - 0.4 * om; om += acc * hdt; th += om * hdt; }
    if (tFree === null) tFree = T_SNAPB + 1.5;
    const thetaAt = t => { if (t < T_SNAPB) return thetaPre(t); const i = Math.min(hinge.length - 1, Math.floor((t - T_SNAPB) / hdt)); return hinge[i][1]; };
    // the outer part as a body
    const soups = []; piv.updateMatrixWorld(true); const pInv = piv.matrixWorld.clone().invert();
    piv.traverse(m => { if (m.isMesh && m.visible !== false) soups.push(soupOf(m, pInv.clone().multiply(m.matrixWorld))); });
    const fr = pcaFrame(soupPts(soups, 3)), rel = new M4().compose(fr.c, fr.q, v3(1, 1, 1));   // piv-local body frame
    const pts = fps(soupPts(soups, 2).map(p => p.clone().sub(fr.c).applyQuaternion(fr.q.clone().invert())), 20);
    const restPiv = (th0) => { const q = new Q4().setFromAxisAngle(v3(1, 0, 0), th0), l = new M4().compose(v3(0, -B.h, B.L * B.brk + B.T.r), q, v3(1, 1, 1)); return g.matrixWorld.clone().multiply(l); };
    // (the pivot position: breakBranch's piv sits at (0, -h, zb), zb = T.r + L * brk)
    const pivAt = th0 => restPiv(th0);
    const body = mkBody({ half: fr.half.clone().multiplyScalar(0.92), pts, m: 6, p: v3(0, 0, 0), q: new Q4(), name: 'outer', e: 0.3, mu: 0.5, rpt: 0.04 });
    const M0 = pivAt(thetaAt(tFree)).multiply(rel); M0.decompose(body.p, body.q, v3(1, 1, 1));
    const Mb = pivAt(thetaAt(tFree - 1 / 120)).multiply(rel), pb = v3(0, 0, 0), qb = new Q4(); Mb.decompose(pb, qb, v3(1, 1, 1)); kinVel(body, pb, qb, body.p, body.q, 1 / 120);
    body.v.add(v3(0, -0.5, 0)); body.dyn = true;
    const inner = []; addCap(B.at(0).add(v3(0, -B.h / 2, 0)), B.at(B.brk).add(v3(0, -B.h / 2, 0)), Math.max(B.w, B.h) * 0.5, 'inner', inner);
    const tag = B === SET.crackBranch ? 'branch:crack' : B === SET.crackBranch2 ? 'branch:crack2' : '';
    const cols = COLS.filter(C => C.tag !== tag).concat(inner);
    worldPts(body); collideStatic(body, cols, true);
    const tEnd = FX.dur.branch, nf = Math.ceil((tEnd - tFree) * FPS) + 2; body.rec = new Float32Array(nf * 7);
    let f = 0; recPut(body, f++);
    for (let s = 1; s <= Math.ceil((tEnd - tFree) / DT); s++) { if (!body.frozen) { integrate(body, DT); worldPts(body); collideStatic(body, cols, false); if (body.p.y < HIDE_Y - 2) body.frozen = true; } if (s % REC === 0 && f < nf) recPut(body, f++); }
    while (f < nf) recPut(body, f++);
    const parts = particles(world, 170, 30), top = B.at(B.brk).add(v3(0, 0.05, 0)), bot = B.at(B.brk).add(v3(0, -B.h, 0)), dir = B.dir.clone();
    for (const [t0, aa] of jolt) { parts.burst(t0, top, Math.round(4 + aa * 60), { dir: v3(0, 1, 0), speed: 2.5, spread: 0.8, size: 0.45, seed: Math.round(t0 * 50) + 3 }); parts.puff(t0, top, 2, { r: 0.25, size: 0.9, life: 1.0, a: 0.35, drift: v3(0, 0.2, 0) }); }
    parts.burst(T_SNAPB, top.clone().lerp(bot, 0.4), 52, { dir: v3(0, 0.7, 0).add(dir), speed: 6.5, spread: 1, size: 0.75, seed: 61 }); parts.puff(T_SNAPB, top.clone().lerp(bot, 0.5), 7, { r: 0.6, size: 1.6, life: 1.6, a: 0.5 });
    parts.burst(tFree, bot, 30, { dir: v3(0, -0.3, 0).add(dir), speed: 4.5, spread: 1, size: 0.7, seed: 71 }); parts.puff(tFree, bot, 5, { r: 0.5, size: 1.4, life: 1.4, a: 0.45 });
    const R = { B, dirty: false, tFree, parts };
    const _P = v3(0, 0, 0), _Q = new Q4(), _M = new M4(), relInv = rel.clone().invert(), gInv = new M4();
    R.draw = t => { R.dirty = true; const c = Math.min(1, t / 0.45);
      B.crack.visible = t > 0.001 && t < T_SNAPB; B.crack.scale.set(Math.max(0.2, Math.min(1, thetaAt(t) / 0.1)), 1, 1 + 1.5 * c); B.spl.visible = B.capO.visible = t >= T_SNAPB;
      piv.visible = true; let M;
      if (t < tFree) { piv.position.set(0, -B.h, B.T.r + B.L * B.brk); piv.quaternion.setFromAxisAngle(v3(1, 0, 0), thetaAt(t)); piv.updateMatrixWorld(true); M = piv.matrixWorld.clone(); }
      else { recGet(body.rec, nf, t - tFree, _P, _Q); _M.compose(_P, _Q, v3(1, 1, 1)).multiply(relInv); g.updateMatrixWorld(true); gInv.copy(g.matrixWorld).invert(); const l = gInv.multiply(_M); l.decompose(piv.position, piv.quaternion, piv.scale); piv.visible = _P.y > HIDE_Y; M = _M.clone(); }
      parts.render(t); return { M, free: t >= tFree, theta: thetaAt(Math.min(t, tFree)) }; };
    R.reset = () => { parts.hide(); B.snap(0); };
    RIGS.push(R); return R; }
  FX.branch = (B, t) => { if (B === 'crack') B = SET.crackBranch; if (B === 'crack2') B = SET.crackBranch2; if (!BRK.has(B)) BRK.set(B, branchRig(B)); const R = BRK.get(B);
    FX.events.branch.free = R.tFree; if (t < 0) return { M: null, free: false, theta: 0 }; return R.draw(t); };
}
