// s15 "Every Raindrop = 1 Year" - THE ROOF RIPPED OFF (web/story/m15/roof15.js). Sets part. Line 26: "Then the wind ripped our
// whole roof off." Two views of the same beat, both a PURE FUNCTION OF RIG TIME u (seconds since the rip starts, e.g.
// u = T - W(26, 'ripped')); u < 0 = intact; reset() (ST.reset13) puts everything back every frame:
//   SET.roof15(u, o)    OUTSIDE: the family home (t12_home, its 'Roof' node) is cut at boot into 6 rigid panels (the two slopes
//                       x three bays, cut through the shingle courses, rafters, trim, gable boards and ridge cap by real plane
//                       clipping: no triangles fly with the wrong panel). The wind blows from the street (+X, SET.fx15.windDir):
//                       the FRONT (street) slope's eave lifts first, bay by bay, the panel peels back on the ridge like a page,
//                       tears free and tumbles up and away over the back gardens; the back slope follows 0.3 s later. 48
//                       shingles spin off with it. Under it the attic floor (planks + joists) is revealed: never a hollow
//                       shell. Panels are hidden once far away (> 3.6 s of flight). o.wind: a world direction (default +X).
//                       Returns { k } = how much of the roof is gone (0..1), for sound / camera.
//   SET.roofIn15(u, o)  INSIDE (the bedroom, MAP.Bedroom): Daniel's room's ceiling (gd_upstairs DanCeiling) is 12 tiles that
//                       rip up and away one after another (u 0.05 .. 0.6), a ragged plaster border stays along the walls; the
//                       storm sky shows; the bedroom's rain cover is lifted for this frame once the first tiles are gone (the
//                       rain pours into the room). Hides the ceiling crack (sets15) when its tile goes.
//   SET.ROOF15 = { dur: 3.6, panels, tiles } (data, for a camera that follows a panel: SET.ROOF15.panelAt(i, u) -> world point).
export function roof15(E, ST, U, R) {
  const { THREE, v3, PI, world, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const sm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const home = SET.homeHouse; if (!home) { console.warn('roof15: no home'); return; }
  home.updateMatrixWorld(true);
  const roofNode = home.getObjectByName('Roof'); if (!roofNode) { console.warn('roof15: no Roof node'); return; }
  // ---------------------------------------------------------------------------------------------- triangles of the roof (world)
  const tris = [];
  roofNode.traverse(n => { if (!n.isMesh) return; let g = n.geometry; g = g.index ? g.toNonIndexed() : g.clone();
    const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, mats = Array.isArray(n.material) ? n.material : [n.material];
    const groups = g.groups.length ? g.groups : [{ start: 0, count: P.count, materialIndex: 0 }];
    const nm = new THREE.Matrix3().getNormalMatrix(n.matrixWorld);
    for (const gr of groups) for (let i = gr.start; i + 2 < gr.start + gr.count; i += 3) {
      const t = { p: [], n: [], uv: [], m: mats[gr.materialIndex] || mats[0] };
      for (let j = 0; j < 3; j++) { t.p.push(v3().fromBufferAttribute(P, i + j).applyMatrix4(n.matrixWorld));
        t.n.push(N ? v3().fromBufferAttribute(N, i + j).applyMatrix3(nm).normalize() : v3(0, 1, 0));
        t.uv.push(UV ? new THREE.Vector2().fromBufferAttribute(UV, i + j) : new THREE.Vector2()); }
      tris.push(t); } });
  // plane clipping (axis 'x' | 'z' = c): every triangle goes whole to one side or is cut in two polygons (fan-triangulated)
  const lerpV = (a, b, s) => ({ p: a.p.clone().lerp(b.p, s), n: a.n.clone().lerp(b.n, s).normalize(), uv: a.uv.clone().lerp(b.uv, s) });
  const clip = (list, ax, c) => { const neg = [], pos = [];
    for (const t of list) { const V = [0, 1, 2].map(j => ({ p: t.p[j], n: t.n[j], uv: t.uv[j] })), d = V.map(v => v.p[ax] - c);
      if (d.every(x => x <= 1e-5)) { neg.push(t); continue; } if (d.every(x => x >= -1e-5)) { pos.push(t); continue; }
      const A = [], B = [];
      for (let j = 0; j < 3; j++) { const a = V[j], b = V[(j + 1) % 3], da = d[j], db = d[(j + 1) % 3];
        if (da <= 0) A.push(a); if (da >= 0) B.push(a);
        if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const q = lerpV(a, b, da / (da - db)); A.push(q); B.push(q); } }
      for (const [poly, out] of [[A, neg], [B, pos]]) for (let j = 1; j + 1 < poly.length; j++) { const f = [poly[0], poly[j], poly[j + 1]];
        out.push({ p: f.map(v => v.p), n: f.map(v => v.n), uv: f.map(v => v.uv), m: t.m }); } }
    return [neg, pos]; };
  const rb = new THREE.Box3().setFromObject(roofNode);
  const RX = home.position.x, RY = rb.max.y - 0.15, Z0 = rb.min.z, Z1 = rb.max.z;
  const [front, back] = clip(tris, 'x', RX);                     // front = the street slope (x < ridge)
  const bays = (list, cuts) => { const out = []; let rest = list; for (const c of cuts) { const [a, b] = clip(rest, 'z', c); out.push(a); rest = b; } out.push(rest); return out; };
  const L3 = Z1 - Z0;
  const fb = bays(front, [Z0 + L3 * 0.36, Z0 + L3 * 0.69]), bb = bays(back, [Z0 + L3 * 0.31, Z0 + L3 * 0.64]);   // staggered cuts
  const mkGeo = (list, pivot) => { const byM = new Map(); for (const t of list) { if (!byM.has(t.m)) byM.set(t.m, []); byM.get(t.m).push(t); }
    const pos = [], nor = [], uv = [], mats = [], g = new THREE.BufferGeometry(); let start = 0;
    for (const [m, L] of byM) { for (const t of L) for (let j = 0; j < 3; j++) { pos.push(t.p[j].x - pivot.x, t.p[j].y - pivot.y, t.p[j].z - pivot.z); nor.push(t.n[j].x, t.n[j].y, t.n[j].z); uv.push(t.uv[j].x, t.uv[j].y); }
      g.addGroup(start, L.length * 3, mats.length); mats.push(m); start += L.length * 3; }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeBoundingSphere(); return { g, mats }; };
  const panels = [];
  const addPanel = (list, side, k) => { if (!list.length) return; const c = v3(); let n = 0; for (const t of list) for (const p of t.p) { c.add(p); n++; } c.divideScalar(n);
    const pivot = side < 0 ? v3(RX, RY, c.z) : c.clone();       // front panels hinge on the ridge; back panels about their centre
    const { g, mats } = mkGeo(list, pivot); const m = new THREE.Mesh(g, mats); m.castShadow = true; m.receiveShadow = true; m.visible = false; m.name = 'roof15_panel'; world.add(m);
    const i = panels.length, seed = 17 + i * 7;
    // timing: the front bays go south -> north 0.0 / 0.13 / 0.24, the back ones 0.3 s after their front neighbour
    const d = side < 0 ? [0.0, 0.13, 0.24][k] : 0.3 + [0.05, 0.16, 0.27][k];
    panels.push({ m, pivot, side, k, d, c, v: v3(5.2 + 2.2 * H(seed, 1), 6.2 + 2.4 * H(seed, 2), (H(seed, 3) - 0.5) * 3.2),
      w: 2.4 + 1.8 * H(seed, 4), ax: v3((H(seed, 5) - 0.5) * 0.7, (H(seed, 6) - 0.5) * 0.5, 1).normalize() }); };
  fb.forEach((l, k) => addPanel(l, -1, k)); bb.forEach((l, k) => addPanel(l, 1, k));
  // ---------------------------------------------------------------------------------------------- the attic floor (revealed)
  const hb = new THREE.Box3(); home.getObjectByName('Body').traverse(n => { if (n.isMesh) hb.expandByObject(n); });
  const atticY = 3.52, ax0 = hb.min.x + 0.62, ax1 = hb.max.x - 0.34, az0 = hb.min.z + 0.34, az1 = hb.max.z - 0.34;
  const attic = new THREE.Group(); attic.name = 'roof15_attic'; attic.visible = false; world.add(attic);
  { const plankT = U.grainTex ? U.grainTex(21, [168, 128, 88]) : null; if (plankT) { plankT.wrapS = plankT.wrapT = THREE.RepeatWrapping; plankT.repeat.set(6, 1.4); }
    const pm = U.M(0xb08a62, { map: plankT, roughness: 0.85 }), jm = U.M(0x6a4a30, { roughness: 0.9 }), L = [];
    const bx = (w, h, d, x, y, z, m) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); L.push([g, m]); };
    bx(ax1 - ax0, 0.08, az1 - az0, (ax0 + ax1) / 2, atticY, (az0 + az1) / 2, pm);
    for (let z = az0 + 0.3; z < az1; z += 0.9) bx(ax1 - ax0, 0.16, 0.12, (ax0 + ax1) / 2, atticY + 0.12, z, jm);   // joists
    // broken rafter stubs along both eaves (ragged lengths), a stored trunk + boxes (an attic)
    for (let z = az0 + 0.2, j = 0; z < az1; z += 1.1, j++) for (const s of [-1, 1]) { const l = 0.3 + 0.7 * H(j, s + 40), x = s < 0 ? ax0 + 0.1 : ax1 - 0.1;
      const g = new THREE.BoxGeometry(0.12, l, 0.12); g.translate(0, l / 2, 0); g.rotateZ(-s * 0.85); g.translate(x, atticY + 0.1, z); L.push([g, jm]); }
    bx(0.9, 0.55, 0.6, ax0 + 1.6, atticY + 0.31, az0 + 1.4, U.M(0x7a5030)); bx(0.6, 0.45, 0.6, ax1 - 1.2, atticY + 0.26, az1 - 1.6, U.M(0xa08060)); bx(0.5, 0.4, 0.5, ax1 - 1.9, atticY + 0.24, az1 - 1.3, U.M(0x9a7a5a));
    U.merge(L, attic, { name: 'roof15_atticMesh' }); }
  // ---------------------------------------------------------------------------------------------- shingles spinning off
  const NS = 48, roofM = (panels[0] && panels[0].m.material.find(m => m.name === 'Roof')) || U.M(0x8a3a30);
  const sIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.05, 0.3), roofM, NS); sIM.frustumCulled = false; sIM.visible = false; sIM.castShadow = true; world.add(sIM);
  const roofY = x => RY - Math.abs(x - RX) * ((RY - rb.min.y) / ((rb.max.x - rb.min.x) / 2));
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = v3(), _s = v3(1, 1, 1), _e = new THREE.Euler();
  const windOf = o => (o && o.wind) ? o.wind.clone().setY(0).normalize() : (SET.fx15 && SET.fx15.windDir ? SET.fx15.windDir() : v3(1, 0, 0.2).normalize());
  // a panel's pose at rig time u (pure): returns the world matrix parts
  const panelPose = (P, u, wind, outP, outQ) => { const ul = u - P.d;
    outP.copy(P.pivot); outQ.identity(); if (ul <= 0) return 0;
    const L = P.side < 0 ? 0.34 : 0.16, zAx = v3(0, 0, 1);
    if (ul < L) { const a = P.side < 0 ? -0.95 * sm(0, L, ul) + 0.06 * Math.sin(ul * 47) * (ul / L) : 0.05 * Math.sin(ul * 53);
      outQ.setFromAxisAngle(zAx, a); if (P.side > 0) outP.y += 0.3 * sm(0, L, ul); return 0.2; }
    const tau = ul - L, a0 = P.side < 0 ? -0.95 : 0;
    const side = v3(-wind.z, 0, wind.x), v = wind.clone().multiplyScalar(P.v.x).add(side.multiplyScalar(P.v.z)); v.y = P.v.y;
    const acc = wind.clone().multiplyScalar(10.5); acc.y = -2.6;
    outP.addScaledVector(v, tau).addScaledVector(acc, 0.5 * tau * tau); if (P.side > 0) outP.y += 0.3;
    outQ.setFromAxisAngle(P.ax, a0 - P.w * tau - 0.8 * tau * tau);
    return tau; };
  const ROOF = SET.ROOF15 = { dur: 3.6, panels, panelAt: (i, u) => { const P = panels[i], p = v3(), q = new THREE.Quaternion(); panelPose(P, u, windOf(), p, q); return p; } };
  let dirty = false;
  SET.roof15 = (u, o = {}) => { if (!(u >= 0)) return { k: 0 }; dirty = true; const wind = windOf(o);
    roofNode.visible = false; attic.visible = true; let gone = 0;
    for (const P of panels) { const tau = panelPose(P, u, wind, P.m.position, P.m.quaternion); P.m.visible = tau < ROOF.dur; if (tau > 0.2) gone++; }
    sIM.visible = true;
    for (let j = 0; j < NS; j++) { const te = 0.04 + 1.3 * Math.pow(H(j, 61), 1.3), tau = u - te;
      if (tau < 0 || tau > 3.2) { _m.makeScale(0, 0, 0); sIM.setMatrixAt(j, _m); continue; }
      const x0 = rb.min.x + 0.3 + (rb.max.x - rb.min.x - 0.6) * H(j, 62), z0 = Z0 + 0.3 + (L3 - 0.6) * H(j, 63);
      const side = v3(-wind.z, 0, wind.x), v = wind.clone().multiplyScalar(4 + 4 * H(j, 64)).addScaledVector(side, (H(j, 65) - 0.5) * 4); v.y = 3 + 4 * H(j, 66);
      _p.set(x0, roofY(x0) + 0.05, z0).addScaledVector(v, tau).addScaledVector(wind, 0.5 * 11 * tau * tau); _p.y -= 0.5 * 5.5 * tau * tau;
      if (_p.y < 0.03) _p.y = 0.03;                                  // (they never go under the ground)
      _e.set(tau * (6 + 8 * H(j, 67)), tau * (3 + 5 * H(j, 68)), tau * 4); _q.setFromEuler(_e); _s.setScalar(0.8 + 0.5 * H(j, 69)); _m.compose(_p, _q, _s); sIM.setMatrixAt(j, _m); }
    sIM.instanceMatrix.needsUpdate = true;
    return { k: gone / panels.length }; };
  // ---------------------------------------------------------------------------------------------- inside: the bedroom ceiling
  const up = SET.upstairs, B0 = MAP.Bedroom;
  const ceil = up && up.getObjectByName('DanCeiling');
  const tiles = []; let border = null;
  if (ceil) {
    let cm = null; ceil.traverse(n => { if (n.isMesh && !cm) cm = (Array.isArray(n.material) ? n.material.find(m => /Ceiling/.test(m.name)) : n.material) || null; });
    cm = cm || U.M(0xeee8dc);
    const X0 = B0.x - 11.2, X1 = B0.x - 0.2, ZA = B0.z - 6.2, ZB = B0.z + 6.2, Y0 = 5.46, TH = 0.22, NX = 4, NZ = 3, IN = 0.42;
    const tw = (X1 - X0 - 2 * IN) / NX, td = (ZB - ZA - 2 * IN) / NZ;
    for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const j = i * NZ + k;
      // ragged edges: each tile a box with its 4 bottom corners jittered (a torn slab, not a clean tile)
      const g = new THREE.BoxGeometry(tw + 0.02, TH, td + 0.02, 3, 1, 3), P = g.attributes.position;
      for (let q = 0; q < P.count; q++) { const x = P.getX(q), z = P.getZ(q); if (Math.abs(Math.abs(x) - (tw + 0.02) / 2) < 1e-3 || Math.abs(Math.abs(z) - (td + 0.02) / 2) < 1e-3) { P.setX(q, x + (H(j * 31 + q, 71) - 0.5) * 0.12); P.setZ(q, z + (H(j * 31 + q, 72) - 0.5) * 0.12); } }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, cm); m.visible = false; m.castShadow = true; world.add(m);
      const c = v3(X0 + IN + tw * (i + 0.5), Y0 + TH / 2, ZA + IN + td * (k + 0.5));
      tiles.push({ m, c, d: 0.05 + 0.55 * H(j, 73), v: v3(2.5 + 2 * H(j, 74), 7 + 3 * H(j, 75), (H(j, 76) - 0.5) * 2.4), w: 2 + 2.5 * H(j, 77), ax: v3(H(j, 78) - 0.5, 0.3, H(j, 79) - 0.5).normalize() }); }
    // the ragged border that stays (4 strips along the walls, their inner edge torn)
    const L = [];
    for (const [x0, x1, z0, z1] of [[X0, X1, ZA, ZA + IN], [X0, X1, ZB - IN, ZB], [X0, X0 + IN, ZA, ZB], [X1 - IN, X1, ZA, ZB]]) {
      const g = new THREE.BoxGeometry(x1 - x0, TH, z1 - z0, 12, 1, 12); const P = g.attributes.position;
      for (let q = 0; q < P.count; q++) { const x = P.getX(q), z = P.getZ(q), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        const inner = (z1 - z0 < 1 ? (Math.sign(z) === Math.sign((B0.z) - cz) && Math.abs(Math.abs(z) - (z1 - z0) / 2) < 1e-3) : (Math.sign(x) === Math.sign((B0.x - 5.7) - cx) && Math.abs(Math.abs(x) - (x1 - x0) / 2) < 1e-3));
        if (inner) { const j = Math.round((x + z) * 7); if (z1 - z0 < 1) P.setZ(q, z + Math.sign(z) * (-0.1 + 0.25 * H(j, 81))); else P.setX(q, x + Math.sign(x) * (-0.1 + 0.25 * H(j, 82))); } }
      g.computeVertexNormals(); g.translate((x0 + x1) / 2, Y0 + TH / 2, (z0 + z1) / 2); L.push([g, cm]); }
    border = new THREE.Group(); border.visible = false; world.add(border); U.merge(L, border, { name: 'roof15_ceilBorder' });
  }
  // the bedroom's own rain cover (world15 makes it: SET.coverDan15) is lifted while the ceiling is open
  SET.roofIn15 = (u, o = {}) => { if (!(u >= 0) || !ceil) return { k: 0 }; dirty = true; const wind = windOf(o);
    ceil.visible = false; border.visible = true; let gone = 0;
    for (const T of tiles) { const ul = u - T.d; T.m.position.copy(T.c); T.m.quaternion.identity(); T.m.visible = true;
      if (ul <= 0) continue;
      if (ul < 0.14) { T.m.position.y -= 0.06 * Math.sin(ul * 60) * (ul / 0.14); T.m.rotateOnAxis(T.ax, 0.05 * Math.sin(ul * 70)); continue; }
      const tau = ul - 0.14; gone++;
      const side = v3(-wind.z, 0, wind.x), v = wind.clone().multiplyScalar(T.v.x).addScaledVector(side, T.v.z); v.y = T.v.y;
      T.m.position.addScaledVector(v, tau).addScaledVector(wind, 0.5 * 9 * tau * tau); T.m.position.y -= 0.5 * 2 * tau * tau;
      T.m.quaternion.setFromAxisAngle(T.ax, T.w * tau); T.m.visible = tau < 3.2; }
    if (u > 0.12 && SET.coverDan15) { const c = SET.coverDan15; c.x0 = c.x1 = 1e9; }
    if (SET.crack15m) { const T = tiles.reduce((b, t) => (!b || t.c.distanceToSquared(SET.crack15m.position) < b.c.distanceToSquared(SET.crack15m.position)) ? t : b, null); if (T && u > T.d + 0.14) SET.crack15m.visible = false; else if (T) { SET.crack15m.position.y = T.m.position.y - 0.115; } }
    return { k: gone / Math.max(1, tiles.length) }; };
  ROOF.tiles = tiles;
  ST.reset13.push(() => { if (!dirty) return; dirty = false; roofNode.visible = true; attic.visible = false; sIM.visible = false;
    for (const P of panels) P.m.visible = false; if (ceil) { ceil.visible = true; border.visible = false; for (const T of tiles) T.m.visible = false; }
    if (SET.coverDan15) { const c = SET.coverDan15; c.x0 = c.ox0; c.x1 = c.ox1; } });
  return ROOF;
}
