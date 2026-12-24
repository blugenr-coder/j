// s12 FIT CHECK (fit part, docs/MODELS_12.md section 11): do all the placed models mesh and sit where they should?
//
// Two uses of this file:
//  1. THE CHECK (scene-graph geometry, no rendering): `node src/fit12.js [out.json]` opens the page (lab mode), imports this
//     file and calls fitRun(E). It prints the list of fit problems (and writes the JSON). What it does, on the world as built
//     (rest pose, every static model; characters, fog, rain, lightning, hands field, sky and lamp sprites are left out):
//       - every mesh (and every instance of an InstancedMesh) is split into connected pieces ("components", vertices welded
//         at 1e-4), all triangles go into a uniform grid (cell 0.75 u);
//       - CONTACT: every vertex looks for other components within 0.3 u (closest point on triangle, signed by the face normal
//         when the other piece is closed). Two pieces touch if they are within TOL (0.05 u) or one is inside the other;
//       - FLOAT: the touch graph is flood-filled from the ground (y 0, the village floor) - every cluster of pieces that is
//         not connected to the ground is floating (a lantern off its hook, a leaf clump off its limb, a crate in mid-air);
//       - PENETRATION: vertices of one object inside a closed piece of ANOTHER object, deeper than TOL (bridge through trunk,
//         rope through roof, deck through deck, house through trunk). The depth is measured with a wider search (2.5 u);
//       - SUPPORT: for every placed model (houses, props, posts, village dressing) the lowest vertices cast rays down onto
//         what is under them: gap > TOL = floating, below the support > TOL = sunk, nothing below = overhang;
//       - BARK: every non-tree piece that comes within 0.3 u of a trunk / root / limb without touching it (a brace or bracket
//         that stops short of the bark), and every piece buried in the bark deeper than 0.25 u;
//       - ENDS: both ends of every rope bridge (plank top at u 0 / 1 vs the deck top, the ropes tied to a post / the deck),
//         the ladder top and bottom, the storm rope's top;
//       - Z-FIGHT: same-facing coplanar overlapping faces of two different pieces (|plane gap| < 0.004 u);
//       - GROUND LAYERS: the floor / cobble square / lanes / kerbs heights (coplanar ground decals).
//     opts (env FIT_* in src/fit12.js): { tol, only: regexp on object labels }.
//  2. THE JOINT LENSES (TEST=fit12, stills): one close fixed lens per joint type, for before / after crops:
//     TEST=fit12 STILLS=<dir> SHOTS=0,...,17 FRAC=0.5 node src/render.js stills 540 960
//     0 home house / deck (porch corner)  1 home deck / trunk (back, underside)  2 deck brackets + braces (school)
//     3 bridge end homeSchool at the home deck  4 bridge end at the school deck  5 ladder top (storm deck)  6 ladder bottom
//     7 storm rope anchor  8 lantern hooks (home anchor post lantern)  9 walk branch / trunk  10 storm branch / T1
//     11 root / ground (T1 village)  12 village house on the ground + props  13 cabin on its deck (T5)  14 party deck house
//     15 shop deck / trunk  16 village trunk lanterns  17 crown limbs / trunk top
export default function (E, T) {
  const { v3, S, look, cam, SET } = E; const M = SET.MAP;
  const V = []; const add = (lk, P, L, f) => V.push({ lk, P, L, f });
  const br = n => SET.bridges[n];
  add('tday', () => v3(-6.5, 63.6, 22), () => v3(-4.6, 62.4, 14.6));                                     // 0 house corner on the deck
  add('tday', () => v3(9.5, 59.5, 2.5), () => v3(4, 61.2, 5.2));                                        // 1 home deck vs trunk (E back)
  add('tday', () => v3(33, 64.5, 14), () => v3(37, 67.8, 8));                                           // 2 school deck underside
  add('tday', () => br('homeSchool').at(0.04).add(v3(-1.5, 2.2, 4.5)), () => br('homeSchool').at(0.0).add(v3(0, 0.6, 0)));   // 3
  add('tday', () => br('homeSchool').at(0.93).add(v3(2.8, 2.0, 3.5)), () => br('homeSchool').at(1.0).add(v3(0, 0.6, 0)));    // 4
  add('tnight', () => v3(-24.3, 51.8, 34.5), () => v3(-26.5, 49.8, 31.3));                              // 5 ladder top
  add('tnight', () => v3(-23.8, 41.6, 35.5), () => v3(-26.5, 40.4, 31.4));                              // 6 ladder bottom
  add('tstorm', () => M.StormRope.clone().add(v3(2.5, 7.2, 3.0)), () => M.StormRope.clone().add(v3(0, 6.6, 0)));             // 7
  add('tnight', () => v3(-5.5, 63.8, 25.5), () => v3(-6.5, 63.6, 19.6));                                // 8 lantern / anchor post
  add('tnight', () => v3(-10, 60.5, 6.5), () => SET.walkBranch.at(0.02).add(v3(0, -0.6, 0)));           // 9 walk branch root
  add('tstorm', () => M.Storm.clone().add(v3(-1, 2.5, 7)), () => SET.storm.at(0.05).add(v3(0, -0.6, 0)));                    // 10
  add('below', () => v3(-20, 3.2, 31), () => v3(-28, 0.8, 24));                                         // 11 roots / ground T1
  add('below', () => M.Catch.clone().add(v3(14, 2.4, 12)), () => SET.villageHouses[0].p.clone().add(v3(0, 1.5, 0)));          // 12
  add('tday', () => v3(38, 56.5, 54), () => v3(45, 54.8, 45));                                          // 13 cabin on its deck
  add('tday', () => v3(16, 67.5, -48), () => v3(8, 66.6, -42));                                         // 14 party deck
  add('tday', () => v3(-33, 56.5, -2), () => v3(-38, 57.8, -13));                                       // 15 shop deck / trunk
  add('below', () => v3(-22, 4.5, 34), () => v3(-28, 5.5, 26));                                         // 16 trunk lanterns
  add('tday', () => v3(14, 128, 24), () => v3(0, 122, 0));                                              // 17 crown limbs
  V.forEach((v, i) => { delete T.SUB[i];
    T.SHOTS[i] = (u, t) => { const P = v.P(), L = v.L(); look(v.lk, L); if (v.f) v.f(t); cam(P, P, L, L, u); }; });
}

// =============================================================================================== THE CHECK
export function fitRun(E, opt = {}) {
  const THREE = E.THREE, SET = E.SET, world = E.world;
  const TOL = opt.tol ?? 0.05, RQ = 0.3, CS = 0.75, ZF = 0.004;
  const t0 = performance.now(); const log = []; const tm = s => log.push(`${s}: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  world.updateMatrixWorld(true);

  // ------------------------------------------------------------------------------------------- object labels
  const LBL = new Map();
  const lab = (o, s) => { if (o && o.isObject3D && !LBL.has(o)) LBL.set(o, s); };
  (SET.trees || []).forEach((t, i) => { lab(t.g, 'tree' + i); });
  for (const [k, t] of Object.entries(SET.T || {})) lab(t.g, 'tree' + k.slice(1));
  for (const D of SET.kit._decks || []) lab(D.g, 'deck:' + D.name + '@' + ((SET.trees || []).findIndex(t => t === D.T)));
  for (const [n, b] of Object.entries(SET.bridges || {})) lab(b.g, 'bridge:' + n);
  for (const [n, b] of [['walkBranch', SET.walkBranch], ['crackBranch', SET.crackBranch], ['crackBranch2', SET.crackBranch2], ['stormBranch', SET.storm], ['stormFork', SET.stormFork]]) if (b) lab(b.g, n);
  lab(SET.stormRope, 'stormRope'); if (SET.ladderStorm) lab(SET.ladderStorm.g, 'ladderStorm');
  if (SET.home) { lab(SET.home.house, 'home:house'); lab(SET.home.g, 'home'); }
  (SET.cabins || []).forEach((c, i) => lab(c.g, 'cabin:' + (c.name || i)));
  (SET.villageHouses || []).forEach((h, i) => lab(h.ob, 'villageHouse' + i));
  lab(SET.villageWell, 'villageWell');
  const geoAsset = new Map(); for (const [n, gl] of Object.entries(E.G || {})) if (gl && gl.scene) gl.scene.traverse(m => { if (m.isMesh) geoAsset.set(m.geometry, n); });
  const f1 = x => (Math.round(x * 10) / 10).toFixed(1), fp = p => `(${f1(p.x)}, ${f1(p.y)}, ${f1(p.z)})`;
  const chars = new Set(Object.values(E.CH || {}).map(c => c.g));
  const SKIP = /^(Fog|Lightning|storm_rain|HandsField|YellowBracelet|VillageBackdrop)/;
  const GROUND = /^(VillageFloor|CatchSquare|VillageLanes)$/;
  const visChain = n => { for (let o = n; o && o !== world; o = o.parent) if (!o.visible) return false; return true; };
  const skipMat = m => !m || m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < 0.6) || m.colorWrite === false;
  // the objects: world children (Home and the tree groups are split into their parts: deck / house / posts, trunk / roots / vines / crown)
  const objs = []; const objOf = new Map();
  const nameOf = o => { if (LBL.has(o)) return LBL.get(o); let a = null; o.traverse(n => { if (!a && n.isMesh && geoAsset.has(n.geometry)) a = geoAsset.get(n.geometry); });
    let nm = o.name && o.name !== 'Scene' && o.name !== 'Group' && o.name !== 'Mesh' ? o.name : null;
    if (!nm) o.traverse(n => { if (!nm && n !== o && n.name && !/^(Scene|Group|Mesh|Object3D)$/.test(n.name) && !/^[A-Z][a-z]+_\d/.test(n.name)) nm = n.name; });
    return (a || nm || o.type); };
  const addObj = (o, label) => { const id = objs.length; const bb = new THREE.Box3().setFromObject(o); objs.push({ id, o, label: label + ' ' + fp(bb.getCenter(new THREE.Vector3())), base: label, bb }); o.traverse(n => objOf.set(n, id)); return id; };
  const ground = [];
  for (const o of world.children) {
    if (chars.has(o) || SKIP.test(o.name) || !o.visible || o.isSprite || o.isLight) continue;
    if (GROUND.test(o.name)) { ground.push(o); continue; }
    if (o === SET.home?.g || /^Tree\d+$/.test(o.name) || LBL.get(o)?.startsWith('tree')) {
      const base = LBL.get(o) || nameOf(o);
      o.children.forEach((c, k) => { if (!c.visible) return; let nm = c.name && !/^(Scene|Group|Mesh)$/.test(c.name) ? c.name : (LBL.get(c) || (o === SET.home?.g ? nameOf(c) : (c.isGroup ? 'crown' : 'part' + k)));
        addObj(c, base + '.' + nm); });
      continue; }
    if (o.isInstancedMesh) { for (let k = 0; k < o.count; k++) objs.push({ id: objs.length, o, inst: k, label: `${o.name}#${k}`, base: o.name }); continue; }
    addObj(o, nameOf(o));
  }
  // InstancedMesh pools at the world root that share one count (the paper lanterns: globe / cap / tassel = one lantern per index)
  const pool = new Map(); objs.forEach(ob => { if (ob.inst === undefined) return; const key = ob.o.name + ':' + ob.o.count + ':' + ob.inst; if (!pool.has(key)) pool.set(key, ob.id); ob.pid = pool.get(key); });

  // ------------------------------------------------------------------------------------------- geometry: components, triangles
  const geoCache = new Map();
  function geoInfo(g) { if (geoCache.has(g)) return geoCache.get(g);
    const pos = g.attributes.position, nv = pos.count, idx = g.index ? g.index.array : null, nt = idx ? idx.length / 3 : nv / 3;
    const key = new Map(), wid = new Int32Array(nv); let nw = 0; const wpos = [];
    for (let i = 0; i < nv; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const k = Math.round(x * 1e4) + ',' + Math.round(y * 1e4) + ',' + Math.round(z * 1e4);
      let w = key.get(k); if (w === undefined) { w = nw++; key.set(k, w); wpos.push(x, y, z); } wid[i] = w; }
    const par = new Int32Array(nw); for (let i = 0; i < nw; i++) par[i] = i;
    const fd = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
    const tri = new Int32Array(nt * 3); for (let t = 0; t < nt; t++) for (let j = 0; j < 3; j++) tri[t * 3 + j] = wid[idx ? idx[t * 3 + j] : t * 3 + j];
    for (let t = 0; t < nt; t++) { const a = fd(tri[t * 3]), b = fd(tri[t * 3 + 1]), c = fd(tri[t * 3 + 2]); par[b] = a; par[fd(c)] = fd(a); }
    const cmap = new Map(), vc = new Int32Array(nw); let nc = 0; for (let i = 0; i < nw; i++) { const r = fd(i); let c = cmap.get(r); if (c === undefined) { c = nc++; cmap.set(r, c); } vc[i] = c; }
    // closedness per component: boundary edges / all edges
    const edges = new Map(), cE = new Float64Array(nc), cB = new Float64Array(nc);
    for (let t = 0; t < nt; t++) for (let j = 0; j < 3; j++) { const a = tri[t * 3 + j], b = tri[t * 3 + (j + 1) % 3]; if (a === b) continue; const k = a < b ? a * nw + b : b * nw + a; edges.set(k, (edges.get(k) || 0) + 1); }
    for (const [k, n] of edges) { const a = Math.floor(k / nw), c = vc[a]; cE[c]++; if (n === 1) cB[c]++; }
    const closed = new Uint8Array(nc); for (let c = 0; c < nc; c++) closed[c] = cE[c] > 0 && cB[c] / cE[c] < 0.03 ? 1 : 0;
    const info = { nw, wpos: new Float32Array(wpos), tri, nt, vc, nc, closed }; geoCache.set(g, info); return info; }

  // collect the pieces
  const comps = [];          // { obj, mesh, closed, v0, v1 (welded vertex range), t0, t1, bb: [6], mat }
  const VX = [], TV = [], TC = [];   // vertices (world), triangle vertex coords (world), triangle -> comp
  const meshes = [];
  for (const ob of objs) {
    const list = ob.inst !== undefined ? [ob.o] : []; if (ob.inst === undefined) ob.o.traverse(n => { if (n.isMesh) list.push(n); });
    for (const m of list) { if (!visChain(m) || skipMat(Array.isArray(m.material) ? m.material[0] : m.material) || m.isSkinnedMesh) continue;
      const insts = m.isInstancedMesh ? (ob.inst !== undefined ? [ob.inst] : [...Array(m.count).keys()]) : [-1];
      const gi = geoInfo(m.geometry); const im = new THREE.Matrix4(), mw = new THREE.Matrix4();
      for (const k of insts) { if (k >= 0) { m.getMatrixAt(k, im); mw.multiplyMatrices(m.matrixWorld, im); } else mw.copy(m.matrixWorld);
        if (Math.abs(mw.determinant()) < 1e-9) continue;
        const e = mw.elements; const base = comps.length; const vbase = VX.length / 3;
        for (let c = 0; c < gi.nc; c++) comps.push({ obj: ob.pid ?? ob.id, mesh: meshes.length, closed: gi.closed[c], vl: [], tl: [], bb: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] });
        for (let i = 0; i < gi.nw; i++) { const x = gi.wpos[i * 3], y = gi.wpos[i * 3 + 1], z = gi.wpos[i * 3 + 2];
          const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
          VX.push(X, Y, Z); const C = comps[base + gi.vc[i]]; C.vl.push(vbase + i); const b = C.bb;
          if (X < b[0]) b[0] = X; if (Y < b[1]) b[1] = Y; if (Z < b[2]) b[2] = Z; if (X > b[3]) b[3] = X; if (Y > b[4]) b[4] = Y; if (Z > b[5]) b[5] = Z; }
        const flip = mw.determinant() < 0;
        for (let t = 0; t < gi.nt; t++) { const a = gi.tri[t * 3], b = gi.tri[t * 3 + (flip ? 2 : 1)], c = gi.tri[t * 3 + (flip ? 1 : 2)]; if (a === b || b === c || a === c) continue;
          const tid = TC.length; TC.push(base + gi.vc[a]); comps[base + gi.vc[a]].tl.push(tid);
          for (const w of [a, b, c]) TV.push(VX[(vbase + w) * 3], VX[(vbase + w) * 3 + 1], VX[(vbase + w) * 3 + 2]); } }
      meshes.push({ m, obj: ob.pid ?? ob.id, mat: Array.isArray(m.material) ? m.material[0] : m.material }); }
  }
  const NC = comps.length, NT = TC.length; tm(`pieces ${NC}, triangles ${NT}, vertices ${VX.length / 3}`);
  const tv = new Float32Array(TV), tcomp = new Int32Array(TC); TV.length = 0;
  const vx = new Float32Array(VX); VX.length = 0;
  // triangle normals (unit) + plane offsets
  const tn = new Float32Array(NT * 3), td = new Float32Array(NT);
  for (let t = 0; t < NT; t++) { const o = t * 9; const ux = tv[o + 3] - tv[o], uy = tv[o + 4] - tv[o + 1], uz = tv[o + 5] - tv[o + 2], wx = tv[o + 6] - tv[o], wy = tv[o + 7] - tv[o + 1], wz = tv[o + 8] - tv[o + 2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    tn[t * 3] = nx; tn[t * 3 + 1] = ny; tn[t * 3 + 2] = nz; td[t] = nx * tv[o] + ny * tv[o + 1] + nz * tv[o + 2]; }

  // ------------------------------------------------------------------------------------------- the grid
  const KX = 8192, cell = v => Math.floor(v / CS), ck = (i, j, k) => ((i + 4096) * KX + (j + 4096)) * KX + (k + 4096);
  const cnt = new Map();
  const triCells = (t, f) => { const o = t * 9; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let j = 0; j < 3; j++) { const x = tv[o + j * 3], y = tv[o + j * 3 + 1], z = tv[o + j * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const i0 = cell(x0), i1 = cell(x1), j0 = cell(y0), j1 = cell(y1), k0 = cell(z0), k1 = cell(z1);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) * (k1 - k0 + 1) > 4000) return; // giant triangles (far backdrop scale): not indexed
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) f(ck(i, j, k)); };
  for (let t = 0; t < NT; t++) triCells(t, k => cnt.set(k, (cnt.get(k) || 0) + 1));
  const off = new Map(); let tot = 0; for (const [k, n] of cnt) { off.set(k, tot); tot += n; }
  const fill = new Map(), cellT = new Int32Array(tot);
  for (let t = 0; t < NT; t++) triCells(t, k => { const o = off.get(k), f = fill.get(k) || 0; cellT[o + f] = t; fill.set(k, f + 1); });
  tm(`grid ${cnt.size} cells, ${tot} entries`);

  // closest point on triangle t to p: returns squared distance, writes the point into CP and the region (0 = face interior)
  const CP = [0, 0, 0]; let REG = 0;
  function closest(t, px, py, pz) { const o = t * 9;
    const ax = tv[o], ay = tv[o + 1], az = tv[o + 2], bx = tv[o + 3], by = tv[o + 4], bz = tv[o + 5], cx = tv[o + 6], cy = tv[o + 7], cz = tv[o + 8];
    const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az, apx = px - ax, apy = py - ay, apz = pz - az;
    const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; let x, y, z;
    if (d1 <= 0 && d2 <= 0) { x = ax; y = ay; z = az; REG = 1; }
    else { const bpx = px - bx, bpy = py - by, bpz = pz - bz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
      if (d3 >= 0 && d4 <= d3) { x = bx; y = by; z = bz; REG = 1; }
      else { const vc = d1 * d4 - d3 * d2;
        if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); x = ax + v * abx; y = ay + v * aby; z = az + v * abz; REG = 2; }
        else { const cpx = px - cx, cpy = py - cy, cpz = pz - cz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
          if (d6 >= 0 && d5 <= d6) { x = cx; y = cy; z = cz; REG = 1; }
          else { const vb = d5 * d2 - d1 * d6;
            if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); x = ax + w * acx; y = ay + w * acy; z = az + w * acz; REG = 2; }
            else { const va = d3 * d6 - d5 * d4;
              if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); x = bx + w * (cx - bx); y = by + w * (cy - by); z = bz + w * (cz - bz); REG = 2; }
              else { const dn = 1 / (va + vb + vc), v = vb * dn, w = vc * dn; x = ax + abx * v + acx * w; y = ay + aby * v + acy * w; z = az + abz * v + acz * w; REG = 0; } } } } } }
    CP[0] = x; CP[1] = y; CP[2] = z; return (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2; }
  // all triangles in the cells round p (radius r); stamp avoids testing a triangle twice
  const stamp = new Int32Array(NT); let sv = 0;
  function around(px, py, pz, r, f) { sv++; const i0 = cell(px - r), i1 = cell(px + r), j0 = cell(py - r), j1 = cell(py + r), k0 = cell(pz - r), k1 = cell(pz + r);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) { const key = ck(i, j, k), o = off.get(key); if (o === undefined) continue; const n = cnt.get(key);
      for (let q = o; q < o + n; q++) { const t = cellT[q]; if (stamp[t] === sv) continue; stamp[t] = sv; f(t); } } }
  // signed distance of p to comp c's surface near it (within r): { d, s } (s -1 inside / +1 outside by the pseudo-normal) or null
  function sdist(px, py, pz, c, r) { let best = Infinity, nx = 0, ny = 0, nz = 0, bx = 0, by = 0, bz = 0;
    around(px, py, pz, r, t => { if (tcomp[t] !== c) return; const d2 = closest(t, px, py, pz);
      if (d2 < best - 1e-10) { best = d2; nx = tn[t * 3]; ny = tn[t * 3 + 1]; nz = tn[t * 3 + 2]; bx = CP[0]; by = CP[1]; bz = CP[2]; }
      else if (d2 < best + 1e-10) { nx += tn[t * 3]; ny += tn[t * 3 + 1]; nz += tn[t * 3 + 2]; } });
    if (best === Infinity || best > r * r) return null; const d = Math.sqrt(best);
    const s = (px - bx) * nx + (py - by) * ny + (pz - bz) * nz; return { d, s: s < -1e-7 ? -1 : 1 }; }

  // ------------------------------------------------------------------------------------------- pass A: contact + inside
  const GY = 0;   // the village floor
  const onGround = new Uint8Array(NC), ground0 = ground.length > 0;
  const pairs = new Map();   // key a * NC + b (a < b by ... both directions kept) -> { a, b, minD, inside (count of a's vertices inside b), p }
  const near = new Map();    // per (a, b) with a != b
  const objCnt = objs.length;
  const ES = 0.15;   // edge samples (every 0.15 along longer triangle edges): crossing beams touch edge-to-face, with no vertex in the contact
  const isTrunkObj = o => /\.Trunk$/.test(objs[o].base);
  const query = (c, px, py, pz) => {
    const per = new Map();
    around(px, py, pz, RQ, t => { const b = tcomp[t]; if (b === c) return; const d2 = closest(t, px, py, pz); if (d2 > RQ * RQ) return;
      let e = per.get(b); if (!e) { e = { d2: Infinity, nx: 0, ny: 0, nz: 0, x: 0, y: 0, z: 0 }; per.set(b, e); }
      if (d2 < e.d2 - 1e-10) { e.d2 = d2; e.nx = tn[t * 3]; e.ny = tn[t * 3 + 1]; e.nz = tn[t * 3 + 2]; e.x = CP[0]; e.y = CP[1]; e.z = CP[2]; }
      else if (d2 < e.d2 + 1e-10) { e.nx += tn[t * 3]; e.ny += tn[t * 3 + 1]; e.nz += tn[t * 3 + 2]; } });
    for (const [b, e] of per) { const d = Math.sqrt(e.d2), inside = comps[b].closed && ((px - e.x) * e.nx + (py - e.y) * e.ny + (pz - e.z) * e.nz) < -1e-7;
      const k = c * NC + b; let P = pairs.get(k); if (!P) { P = { a: c, b, minD: Infinity, inside: 0, maxIn: 0, p: null, pin: null }; pairs.set(k, P); }
      if (d < P.minD) { P.minD = d; P.p = [px, py, pz]; }
      if (inside) { P.inside++; if (d > P.maxIn) { P.maxIn = d; P.pin = [px, py, pz]; } } } };
  let nES = 0;
  for (let c = 0; c < NC; c++) { const C = comps[c];
    for (const vi of C.vl) { const px = vx[vi * 3], py = vx[vi * 3 + 1], pz = vx[vi * 3 + 2];
      if (ground0 && py <= GY + TOL && py >= GY - 3) onGround[c] = 1;
      query(c, px, py, pz); }
    if (isTrunkObj(C.obj)) continue;
    for (const t of C.tl) { const o = t * 9;
      for (let j = 0; j < 3; j++) { const k2 = (j + 1) % 3, ax = tv[o + j * 3], ay = tv[o + j * 3 + 1], az = tv[o + j * 3 + 2], bx = tv[o + k2 * 3], by = tv[o + k2 * 3 + 1], bz = tv[o + k2 * 3 + 2];
        if (ax > bx || (ax === bx && (ay > by || (ay === by && az > bz)))) continue;   // each shared edge once
        const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.floor(L / ES); if (n < 1) continue;
        for (let q = 1; q <= n; q++) { const f = q / (n + 1); query(c, ax + (bx - ax) * f, ay + (by - ay) * f, az + (bz - az) * f); nES++; } } } }
  tm(`contact pass: ${pairs.size} piece pairs within ${RQ}, ${nES} edge samples`);
  const touch = P => P.minD <= TOL || P.inside > 0;
  const byA = Array.from({ length: NC }, () => []); for (const P of pairs.values()) byA[P.a].push(P);
  const compsOf = Array.from({ length: objs.length }, () => []); for (let c = 0; c < NC; c++) compsOf[comps[c].obj].push(c);

  // ------------------------------------------------------------------------------------------- FLOAT: flood fill from the ground
  const adj = Array.from({ length: NC }, () => []);
  for (const P of pairs.values()) if (touch(P)) { adj[P.a].push(P.b); adj[P.b].push(P.a); }
  const anch = new Uint8Array(NC), stack = [];
  for (let c = 0; c < NC; c++) if (onGround[c]) { anch[c] = 1; stack.push(c); }
  while (stack.length) { const c = stack.pop(); for (const b of adj[c]) if (!anch[b]) { anch[b] = 1; stack.push(b); } }
  const seen = new Uint8Array(NC), floats = [];
  for (let c = 0; c < NC; c++) { if (anch[c] || seen[c]) continue; const cl = []; stack.push(c); seen[c] = 1;
    while (stack.length) { const x = stack.pop(); cl.push(x); for (const b of adj[x]) if (!seen[b]) { seen[b] = 1; stack.push(b); } }
    // nearest other geometry (up to RQ) from the cluster
    let gap = Infinity, gp = null, gobj = -1, pA = -1, pB = -1; const inCl = new Set(cl); const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let nv = 0;
    for (const x of cl) { const b2 = comps[x].bb; for (let j = 0; j < 3; j++) { bb[j] = Math.min(bb[j], b2[j]); bb[j + 3] = Math.max(bb[j + 3], b2[j + 3]); } nv += comps[x].vl.length; }
    for (const x of cl) for (const P of byA[x]) if (!inCl.has(P.b) && P.minD < gap) { gap = P.minD; gp = P.p; gobj = comps[P.b].obj; pA = x; pB = P.b; }
    const objsIn = [...new Set(cl.map(x => comps[x].obj))];
    floats.push({ objs: objsIn.map(o => objs[o].label), pieces: cl.length, verts: nv, bb: bb.map(f1).join(','), size: Math.max(bb[3] - bb[0], bb[4] - bb[1], bb[5] - bb[2]),
      pieceA: pA >= 0 ? meshes[comps[pA].mesh].m.name + ' ' + comps[pA].bb.map(v => v.toFixed(2)).join(',') : '', pieceB: pB >= 0 ? meshes[comps[pB].mesh].m.name + ' ' + comps[pB].bb.map(v => v.toFixed(2)).join(',') : '',
      gap: gap === Infinity ? `> ${RQ}` : +gap.toFixed(3), nearest: gobj >= 0 ? objs[gobj].label : '-', at: gp ? fp({ x: gp[0], y: gp[1], z: gp[2] }) : fp({ x: (bb[0] + bb[3]) / 2, y: bb[1], z: (bb[2] + bb[5]) / 2 }) }); }
  tm(`float: ${floats.length} floating clusters`);

  // ------------------------------------------------------------------------------------------- PENETRATION between objects
  const pen = new Map();   // objA|objB -> { maxDepth, at, n }
  const deepCheck = [];
  const treeNo = o => { const m = /^tree(\d+)\./.exec(objs[o].base); return m ? +m[1] : -1; };
  for (const P of pairs.values()) { if (!P.inside) continue; const A = comps[P.a], B = comps[P.b]; if (A.obj === B.obj) continue; const ta = treeNo(A.obj); if (ta >= 0 && ta === treeNo(B.obj)) continue; deepCheck.push(P); }
  for (const P of deepCheck) { const A = comps[P.a], B = comps[P.b], bb = B.bb; let md = P.maxIn, at = P.pin, n = P.inside;
    // vertices of A deeper than RQ inside B: wider search
    for (const vi of A.vl) { const px = vx[vi * 3], py = vx[vi * 3 + 1], pz = vx[vi * 3 + 2]; if (px < bb[0] || py < bb[1] || pz < bb[2] || px > bb[3] || py > bb[4] || pz > bb[5]) continue;
      const s = sdist(px, py, pz, P.b, 2.5); if (s && s.s < 0 && s.d > md) { md = s.d; at = [px, py, pz]; } }
    if (md <= TOL) continue;
    const key = A.obj + '|' + B.obj; const e = pen.get(key) || { a: A.obj, b: B.obj, depth: 0, at: null, n: 0, pieces: 0 };
    e.n += n; e.pieces++; if (md > e.depth) { e.depth = md; e.at = at; } pen.set(key, e); }
  tm(`penetration: ${pen.size} object pairs`);

  // ------------------------------------------------------------------------------------------- BARK: near misses + buried
  const isTreeObj = o => /^tree\d+\.|^(walkBranch|crackBranch2?|stormBranch|stormFork)$/.test(objs[o].base);
  const bark = new Map();
  for (const P of pairs.values()) { const A = comps[P.a], B = comps[P.b]; if (A.obj === B.obj || isTreeObj(A.obj) || !isTreeObj(B.obj)) continue;
    const key = A.obj + '|' + B.obj; const e = bark.get(key) || { a: A.obj, b: B.obj, minGap: Infinity, gapAt: null, touching: 0, near: 0, pieces: new Set(), npieces: new Set() };
    if (touch(P)) { e.touching++; e.pieces.add(P.a); } else { e.near++; e.npieces.add(P.a); if (P.minD < e.minGap) { e.minGap = P.minD; e.gapAt = P.p; } }
    bark.set(key, e); }
  // a piece that comes near the bark (within RQ) but touches nothing of the tree, and its own object does not touch there either
  const nearMiss = [];
  for (const e of bark.values()) for (const c of e.npieces) { if (e.pieces.has(c)) continue;
    let touchesTree = false; for (const b of adj[c]) if (comps[b].obj === e.b) { touchesTree = true; break; } if (touchesTree) continue;
    let g = Infinity, at = null; for (const P of byA[c]) if (comps[P.b].obj === e.b && P.minD < g) { g = P.minD; at = P.p; }
    const C = comps[c]; nearMiss.push({ obj: objs[C.obj].label, tree: objs[e.b].label, gap: +g.toFixed(3), size: +Math.max(C.bb[3] - C.bb[0], C.bb[4] - C.bb[1], C.bb[5] - C.bb[2]).toFixed(2), at: fp({ x: at[0], y: at[1], z: at[2] }) }); }
  tm('bark');

  // ------------------------------------------------------------------------------------------- SUPPORT: what is under each model
  const rayDown = (px, py, pz, own, maxD = 3) => { // first triangle below (px, py, pz) of another object, within maxD: returns hit y or null
    let best = -Infinity; const i = cell(px), k = cell(pz), j0 = cell(py - maxD), j1 = cell(py); sv++;
    for (let j = j1; j >= j0; j--) { const key = ck(i, j, k), o = off.get(key); if (o === undefined) continue; const n = cnt.get(key);
      for (let q = o; q < o + n; q++) { const t = cellT[q]; if (stamp[t] === sv) continue; stamp[t] = sv; if (own(comps[tcomp[t]].obj)) continue;
        const ny = tn[t * 3 + 1]; if (Math.abs(ny) < 1e-6) continue; const y = (td[t] - tn[t * 3] * px - tn[t * 3 + 2] * pz) / ny;
        if (y > py + 1e-4 || y < py - maxD || y <= best) continue;
        const o9 = t * 9; // barycentric in xz
        const x0 = tv[o9], z0 = tv[o9 + 2], x1 = tv[o9 + 3], z1 = tv[o9 + 5], x2 = tv[o9 + 6], z2 = tv[o9 + 8];
        const den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2); if (Math.abs(den) < 1e-12) continue;
        const l0 = ((z1 - z2) * (px - x2) + (x2 - x1) * (pz - z2)) / den, l1 = ((z2 - z0) * (px - x2) + (x0 - x2) * (pz - z2)) / den, l2 = 1 - l0 - l1;
        if (l0 < -1e-6 || l1 < -1e-6 || l2 < -1e-6) continue; best = y; } }
    if (ground0 && py >= GY - 1e-4 && GY > best && py - GY <= maxD) best = GY;
    return best === -Infinity ? null : best; };
  const support = [];
  const SUPPORTED = o => { const b = objs[o].base; if (isTreeObj(o) || /^(bridge:|deck:|home\.HomeDeck|ladderStorm|stormRope|PaperLanterns|LanternString|Bunting|Balloons|Rope$|t12_trunk_lantern|SignFrame|fs_lantern_string)/.test(b)) return false; return true; };
  for (const ob of objs) { if (ob.pid !== undefined && ob.pid !== ob.id) continue; if (!SUPPORTED(ob.id)) continue;
    const cs = compsOf[ob.id]; if (!cs.length) continue;
    let ymin = Infinity; for (const c of cs) ymin = Math.min(ymin, comps[c].bb[1]);
    const feet = []; for (const c of cs) for (const vi of comps[c].vl) if (vx[vi * 3 + 1] < ymin + 0.03) feet.push(vi);
    // spread samples: the extreme feet in 8 directions + a few random ones
    const sm = new Set(); const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (const [dx, dz] of dirs) { let b = -Infinity, bi = -1; for (const vi of feet) { const s = vx[vi * 3] * dx + vx[vi * 3 + 2] * dz; if (s > b) { b = s; bi = vi; } } if (bi >= 0) sm.add(bi); }
    for (let q = 0; q < 8 && feet.length; q++) sm.add(feet[Math.floor(E.hash(ob.id, q) * feet.length)]);
    const own = o => o === ob.id; const gaps = [];
    for (const vi of sm) { const px = vx[vi * 3], py = vx[vi * 3 + 1], pz = vx[vi * 3 + 2];
      const hy = rayDown(px, py + 0.3, pz, own, 4); gaps.push(hy === null ? null : +(py - hy).toFixed(3)); }
    const g = gaps.filter(x => x !== null).sort((a, b) => a - b); const none = gaps.filter(x => x === null).length;
    const med = g.length ? g[Math.floor(g.length / 2)] : null;
    if (none || med === null || Math.abs(med) > TOL || g[g.length - 1] > TOL || g[0] < -TOL)
      support.push({ obj: ob.label, ymin: +ymin.toFixed(3), median: med, min: g[0] ?? null, max: g[g.length - 1] ?? null, nothingBelow: none, samples: gaps.length }); }
  tm('support');

  // ------------------------------------------------------------------------------------------- ENDS: bridges, ladder, rope
  const ends = [];
  const objIdOf = o => objOf.get(o);
  const touchObjNear = (oid, pt, r, otherTest) => { // does any piece of oid touch a piece of another object (otherTest) within r of pt?
    let best = null; for (const c of compsOf[oid]) for (const P of byA[c]) { if (!touch(P)) continue; const B = comps[P.b]; if (B.obj === oid || !otherTest(B.obj)) continue;
      const d = Math.hypot(P.p[0] - pt.x, P.p[1] - pt.y, P.p[2] - pt.z); if (d <= r && (!best || d < best.d)) best = { d, other: objs[B.obj].label }; } return best; };
  const deckTop = pt => { const hy = rayDown(pt.x, pt.y + 0.5, pt.z, o => /^bridge:|^ladder/.test(objs[o].base), 2); return hy; };
  for (const [n, b] of Object.entries(SET.bridges || {})) { const oid = objIdOf(b.g); if (oid === undefined) continue;
    for (const [u, nm] of [[0, 'A'], [1, 'B']]) { const p = b.at(u), hy = deckTop(p);
      const t = touchObjNear(oid, p, 3.2, o => /^deck:|^home\.HomeDeck/.test(objs[o].base));
      ends.push({ what: `bridge ${n} end ${nm} ${fp(p)}`, plankTopVsDeck: hy === null ? 'no deck under the end' : +(p.y - hy).toFixed(3), tiedTo: t ? `${t.other} (${t.d.toFixed(2)} from the end)` : 'NOTHING within 3.2' }); } }
  if (SET.ladderStorm) { const oid = objIdOf(SET.ladderStorm.g), top = SET.ladderStorm.at(0), bot = SET.ladderStorm.at(1);
    const t = touchObjNear(oid, top, 1.5, o => !/^ladder/.test(objs[o].base)); ends.push({ what: `ladder top ${fp(top)}`, tiedTo: t ? `${t.other} (${t.d.toFixed(2)})` : 'NOTHING within 1.5' });
    const tb = touchObjNear(oid, bot, 1.5, o => !/^ladder/.test(objs[o].base)); const hb = rayDown(bot.x, bot.y + 0.3, bot.z, o => o === oid, 20);
    ends.push({ what: `ladder bottom ${fp(bot)}`, tiedTo: tb ? `${tb.other} (${tb.d.toFixed(2)})` : 'free-hanging', below: hb === null ? 'nothing within 20' : `surface ${(bot.y - hb).toFixed(2)} below` }); }
  if (SET.stormRope) { const oid = objIdOf(SET.stormRope); const bb = new THREE.Box3().setFromObject(SET.stormRope); const top = new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2);
    const t = touchObjNear(oid, top, 1.0, o => o !== oid); ends.push({ what: `storm rope top ${fp(top)}`, tiedTo: t ? `${t.other} (${t.d.toFixed(2)})` : 'NOTHING within 1.0' }); }
  tm('ends');

  // ------------------------------------------------------------------------------------------- Z-FIGHT: coplanar same-facing overlaps
  const zf = new Map();
  const zfOk = m => m && (m.polygonOffset || m.depthWrite === false || m.transparent);
  const triMesh = new Int32Array(NT); for (let t = 0; t < NT; t++) triMesh[t] = comps[tcomp[t]].mesh;
  // the downward faces an object rests on (crate bottoms on the floor, stacked crates) can't be seen: no z-fight
  const objMinY = new Float64Array(objs.length).fill(1e9); for (const C of comps) objMinY[C.obj] = Math.min(objMinY[C.obj], C.bb[1]);
  for (let t = 0; t < NT; t++) { const o = t * 9, c = tcomp[t]; const mx = (tv[o] + tv[o + 3] + tv[o + 6]) / 3, my = (tv[o + 1] + tv[o + 4] + tv[o + 7]) / 3, mz = (tv[o + 2] + tv[o + 5] + tv[o + 8]) / 3;
    const nx = tn[t * 3], ny = tn[t * 3 + 1], nz = tn[t * 3 + 2]; if (zfOk(meshes[triMesh[t]].mat)) continue;
    if (ny < -0.9 && my - objMinY[comps[c].obj] < 0.03) continue;
    around(mx, my, mz, ZF, s => { const b = tcomp[s]; if (b === c || s < t && false) return; if (nx * tn[s * 3] + ny * tn[s * 3 + 1] + nz * tn[s * 3 + 2] < 0.995) return;
      if (zfOk(meshes[triMesh[s]].mat)) return; const d2 = closest(s, mx, my, mz); if (REG !== 0 || d2 > ZF * ZF) return;
      const A = comps[c], B = comps[b]; const ka = Math.min(A.mesh, B.mesh) + '|' + Math.max(A.mesh, B.mesh);
      const e = zf.get(ka) || { a: A.obj, b: B.obj, ma: meshes[A.mesh].m.name, mb: meshes[B.mesh].m.name, n: 0, down: 0, at: [mx, my, mz] }; e.n++; if (ny < -0.9) e.down++; zf.set(ka, e); }); }
  tm(`z-fight: ${zf.size} mesh pairs`);

  // ------------------------------------------------------------------------------------------- GROUND LAYERS
  const gl = ground.map(o => { const bb = new THREE.Box3().setFromObject(o); const m = o.material; return { name: o.name, y0: +bb.min.y.toFixed(4), y1: +bb.max.y.toFixed(4), polygonOffset: !!(m && m.polygonOffset), po: m ? [m.polygonOffsetFactor, m.polygonOffsetUnits] : null, renderOrder: o.renderOrder }; });

  // ------------------------------------------------------------------------------------------- the report
  const only = opt.only ? new RegExp(opt.only) : null; const keep = s => !only || only.test(s);
  const R = { tol: TOL, log, counts: { objects: objs.length, pieces: NC, triangles: NT },
    floating: floats.filter(f => f.objs.some(keep)).sort((a, b) => b.size - a.size),
    penetration: [...pen.values()].map(e => ({ a: objs[e.a].label, b: objs[e.b].label, depth: +e.depth.toFixed(3), verts: e.n, pieces: e.pieces, at: fp({ x: e.at[0], y: e.at[1], z: e.at[2] }) })).filter(e => keep(e.a) || keep(e.b)).sort((a, b) => b.depth - a.depth),
    barkNearMiss: nearMiss.filter(e => keep(e.obj) || keep(e.tree)).sort((a, b) => a.gap - b.gap),
    support: support.filter(e => keep(e.obj)), ends, groundLayers: gl,
    zfight: [...zf.values()].map(e => ({ a: objs[e.a].label, b: objs[e.b].label, meshes: e.ma + ' / ' + e.mb, faces: e.n, down: e.down, at: fp({ x: e.at[0], y: e.at[1], z: e.at[2] }) })).filter(e => keep(e.a) || keep(e.b)).sort((a, b) => b.faces - a.faces) };
  tm('done'); return R;
}
