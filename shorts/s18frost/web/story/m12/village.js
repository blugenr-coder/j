// s12 "The Fog Below" - THE LOWER VILLAGE + LANTERNS (web/story/m12/village.js). Owner: the village part (docs/MODELS_12.md 5).
// kitVillage (from kit12 buildKit): SET.kit.lanternString (ribbed paper lanterns, t12_paper_lantern, on a sagging rope; one
// shared InstancedMesh pool for every string; ST.lanternMats). lanternKit (first thing in kit12 buildSets): the lake's
// bt_lantern_post made to glow, returns lantern(p, ry, s). buildVillage: the floor (vertex-tinted grass, the cobble square with a
// kerb ring, cobble lanes to every house), the lake houses with window boxes / flower beds / fences, lantern posts and strings,
// a well, market stalls, a cart, washing lines, benches, small trees, bushes, flowers, grass, trunk lanterns, props.
// Anchors (unchanged): MAP.Catch, MAP.HangSide, MAP.VillageHome, MAP.VillagePosts, MAP.Picnic / PicnicRy, SET.villageHouses.
// Rules: nothing inside r 10 of the catch spot except the 7 lantern posts (r 11.5); nothing on the T1 side; nothing tall in
// the money-shot corridor (deg -14 .. 26 from C, r < 34); every prop is checked against the trunks' root circles, the houses
// and the other props (a conflict is logged as a page warning and the prop is skipped). Deterministic (E.hash only).
import { kitUtil } from './util.js';

export function kitVillage(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  const { M, mesh } = kitUtil(E);
  const KIT = SET.kit;
  // the paper colours (warm self-lit: cream / orange / red), as before; the glow is the emissive, bloom does the rest
  const paperM = [[0xffe0a0, 0xffb040], [0xffb860, 0xff8a20], [0xff8a60, 0xff5a20]].map(([c, e]) => M(c, { emissive: e, emissiveIntensity: 1.5, roughness: 0.8 }));
  const ropeM = M(0x4a3a2a, { roughness: 1 });
  // one pool of instances for every string: [paper x3 colours, caps / ribs, tassels] (5 draw calls in all)
  const CAP = 900, src = E.G.t12_paper_lantern && E.G.t12_paper_lantern.scene, parts = [];
  if (src) { src.updateMatrixWorld(true);
    src.traverse(n => { if (!n.isMesh) return; const nm = n.material.name, geo = n.geometry.clone().applyMatrix4(n.matrixWorld);
      if (nm === 'Paper') paperM.forEach((m, k) => parts.push({ geo, mat: m, col: k }));
      else parts.push({ geo, mat: nm === 'Tassel' ? M(0xc8402a) : M(0x3a2a20, { roughness: 0.7 }), col: -1 }); }); }
  const pool = parts.map(p => { const im = new THREE.InstancedMesh(p.geo, p.mat, CAP); im.count = 0; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.name = 'PaperLanterns'; world.add(im); return { ...p, im }; });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = v3(1, 1, 1), _e = new THREE.Euler();
  const addLantern = (q, col, ry, s) => { _e.set(0, ry, 0); _q.setFromEuler(_e); _s.setScalar(s); _m.compose(q, _q, _s);
    for (const p of pool) { if (p.col >= 0 && p.col !== col) continue; if (p.im.count >= CAP) continue; p.im.setMatrixAt(p.im.count++, _m); p.im.instanceMatrix.needsUpdate = true; } };
  // a string of paper lanterns from A to B (world): a sagging rope and o.n lanterns hanging under it (o.sag, o.c0 colour offset)
  KIT.lanternString = (A, B, o = {}) => {
    const n = o.n ?? 5, s = o.sag ?? 0.8;
    const P = u => A.clone().lerp(B, u).add(v3(0, -s * Math.sin(PI * u), 0));
    // fit pass: o.avoid (objects): a string whose wire / lanterns would pass through one of them (porch roofs, the facades it runs
    // along) is not hung (null); the last 0.15 u at each end may touch (they are tied there)
    if (o.avoid && o.avoid.length) { const L = A.distanceTo(B), rc = new THREE.Raycaster(); o.avoid.forEach(ob => ob.updateMatrixWorld(true));
      for (let k = 0; k < 40; k++) { const a = P(k / 40), b = P((k + 1) / 40), d = b.clone().sub(a), l = d.length(); d.normalize();
        for (const ob of o.avoid) { rc.set(a, d); rc.far = l; for (const h of rc.intersectObject(ob, true)) { const u = (k + h.distance / l) / 40;
          if (u * L > 0.15 && (1 - u) * L > 0.15) return null; } } }
      for (let k = 0; k < n; k++) { const u = (o.u0 ?? 0) + ((o.u1 ?? 1) - (o.u0 ?? 0)) * (k + 0.5) / n, q = P(u); rc.set(q.clone().add(v3(0, 0.05, 0)), v3(0, -1, 0)); rc.far = 0.65;
        if (o.avoid.some(ob => rc.intersectObject(ob, true).length)) return null; } }
    const g = new THREE.Group(); world.add(g); g.name = 'LanternString';
    const pts = []; for (let k = 0; k <= 16; k++) pts.push(P(k / 16));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.03, 5, false), ropeM, g, false);
    const ua = o.u0 ?? 0, ub = o.u1 ?? 1;   // fit pass: the span the lanterns hang along (eave strings keep them off the eaves)
    for (let k = 0; k < n; k++) { const u = ua + (ub - ua) * (k + 0.5) / n, q = P(u), col = (k + (o.c0 || 0)) % 3;
      if (pool.length) addLantern(q, col, E.hash(k, A.x) * PI, (o.s ?? 1) * (0.9 + 0.2 * E.hash(k, B.z)));
      else { const b = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.36, 10), paperM[col], g, false); b.position.copy(q).add(v3(0, -0.36, 0)); } }
    return g; };
  ST.lanternMats = (ST.lanternMats || []).concat(paperM);
}

export function lanternKit(E, ST) {
  const { THREE, place } = E;
  const glowLanterns = ob => ob.traverse(n => { if (n.isMesh && /GlowLantern|GlowLamp/.test(n.material.name)) { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffb050); n.material.emissiveIntensity = 2.2; ST.lanternMats = ST.lanternMats || []; ST.lanternMats.push(n.material); } });
  // lantern glass -> 'LampGlass' so the engine's lamp fx find it (halo sprite; village lanterns also get a warm ground pool)
  E.LAMP_FX.bt_lantern_post = { halo: 1.5, pool: 3.6 }; E.LAMP_FX.bt_lantern_post_town = { halo: 1.5 };
  // the village kit's own glass (t12_village.py): halos (+ a pool under the well lantern)
  Object.assign(E.LAMP_FX, { t12_well: { halo: 1.0, pool: 2.6 }, t12_market: { halo: 0.9, pool: 2.4 }, t12_trunk_lantern: { halo: 1.4 } });
  const lantern = (p, ry = 0, s = 1.2) => { const o = place('bt_lantern_post', p, ry, s); glowLanterns(o);
    o.traverse(n => { if (n.isMesh && /GlowLantern/.test(n.material.name)) n.material.name = 'LampGlass'; });
    if (p.y > 1) { const L = E.LAMPS.find(l => l.ob === o); if (L) L.name = 'bt_lantern_post_town'; } return o; };
  return lantern;
}

export function buildVillage(E, ST, lantern) {
  const { THREE, PI, v3, world, SET, place } = E;
  const K = SET.kit, MAP = SET.MAP, H = E.hash;
  // ---------------------------------------------------------------------- THE LOWER VILLAGE (under the fog ceiling)
  // (the hang side = SET.hang's 'right' of a body lying head-to-tip along the branch = (-dir.z, 0, dir.x))
  const hp = SET.storm.at(0.5), sd = SET.storm.dir, sside = MAP.HangSide = v3(-sd.z, 0, sd.x);
  const C = MAP.Catch = hp.clone().addScaledVector(sside, 1.35).setY(0);   // ~(-28.1, 0, 37.0): right under Daniel's hang point
  const pol = (deg, r) => v3(C.x + Math.sin(deg * PI / 180) * r, 0, C.z + Math.cos(deg * PI / 180) * r);
  const degOf = p => Math.atan2(p.x - C.x, p.z - C.z) * 180 / PI, rOf = p => Math.hypot(p.x - C.x, p.z - C.z);
  const faceC = p => Math.atan2(C.x - p.x, C.z - p.z);

  // ---- occupancy: trunks (root circles), houses, props. free(p, rad, tall) -> null or the reason
  const trunkHit = (p, rad) => { for (const T of SET.trees) { const d = Math.hypot(p.x - T.x, p.z - T.z); if (d < T.r * 2.15 + 1 + rad) return T.g.name + ' ' + (d - T.r * 2.15 - 1 - rad).toFixed(1); } return null; };
  const occ = [];   // { p, r }
  const free = (p, rad, tall = true) => { const t = trunkHit(p, rad); if (t) return t; const r = rOf(p), d = degOf(p);
    if (r - rad < 10) return 'catch zone';
    if (tall && r < 34 && d > -14 && d < 26) return 'money-shot corridor';
    for (const o of occ) if (Math.hypot(p.x - o.p.x, p.z - o.p.z) < o.r + rad) return 'occupied';
    for (const [A, B] of fences) if (segD(p, A, B) < rad * 0.6 + 0.1) return 'fence';
    for (const b of gardenBoxes) { const e = rad * 0.6; if (p.x > b.min.x - e && p.x < b.max.x + e && p.z > b.min.z - e && p.z < b.max.z + e) return 'garden'; }
    return null; };
  const claim = (p, rad) => occ.push({ p: p.clone(), r: rad });
  // fit pass: the front-garden fences as segments (free() keeps a prop's core, 0.6 of its radius, off them)
  const curtainDone = new WeakSet(), gardenBoxes = [];   // (and the beds / planters / fences as boxes: props keep their core off them, grass / mushrooms all of it)
  const fences = [], fenceHalf = () => { const g = E.G.st_picket_fence && E.G.st_picket_fence.scene; if (!g) return 1.5; const b = new THREE.Box3().setFromObject(g); return (b.max.x - b.min.x) * 0.85 / 2; };
  const segD = (p, A, B) => { const ab = B.clone().sub(A).setY(0), t = Math.max(0, Math.min(1, p.clone().sub(A).setY(0).dot(ab) / ab.lengthSq())); return Math.hypot(p.x - (A.x + ab.x * t), p.z - (A.z + ab.z * t)); };
  const put = (name, p, ry, s, rad, o = {}) => { const why = free(p, rad, o.tall ?? true); if (why) { console.warn('VILLAGE skip ' + name + ' ' + degOf(p).toFixed(0) + '/' + rOf(p).toFixed(1) + ': ' + why); return null; }
    claim(p, rad); return place(name, p, ry, s, o.rc || null, o); };

  // ---------------------------------------------------------------------- FLOOR
  // grass (860 x 860), vertex-tinted in big soft patches (a darker lush green near the houses, lighter worn grass round the
  // square and along the lanes), the cobble square (r 17) with a kerb ring, cobble lanes, and the backdrop ring (r 255)
  const lanes = [];   // [A, B, width] segments (ground)
  {
    const gt = E.tex('../textures/grass_col.jpg', 140, 140), N = 120, geo = new THREE.PlaneGeometry(860, 860, N, N);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    const nz = (x, z, f, s) => { const X = x * f, Z = z * f, i = Math.floor(X), j = Math.floor(Z), u = X - i, v = Z - j, a = H(i + s, j), b = H(i + 1 + s, j), cc = H(i + s, j + 1), d = H(i + 1 + s, j + 1), su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return (a + (b - a) * su) * (1 - sv) + (cc + (d - cc) * su) * sv; };
    for (let k = 0; k < pos.count; k++) { const x = pos.getX(k), z = -pos.getY(k);
      const n = nz(x, z, 0.035, 3) * 0.6 + nz(x, z, 0.12, 9) * 0.4, rr = Math.hypot(x - C.x, z - C.z);
      const worn = Math.max(0, 1 - Math.abs(rr - 19) / 5) * 0.5;
      c.setRGB(0.82 + 0.3 * n + worn * 0.25, 0.95 + 0.22 * n + worn * 0.1, 0.72 + 0.2 * n); col.set([c.r, c.g, c.b], k * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const gr = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: gt, color: 0x5f7c4c, roughness: 1, vertexColors: true }));
    gr.rotation.x = -PI / 2; gr.receiveShadow = true; gr.name = 'VillageFloor'; world.add(gr);
    const ct = E.tex('../textures/cobble_col.jpg', 10, 10); const sq = new THREE.Mesh(new THREE.CircleGeometry(17, 64), new THREE.MeshStandardMaterial({ map: ct, color: 0xb6ad9c, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 }));
    sq.rotation.x = -PI / 2; sq.position.set(C.x, 0.02, C.z); sq.receiveShadow = true; sq.name = 'CatchSquare'; world.add(sq);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(255, 255, 40, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x9aa0ae, side: THREE.BackSide, roughness: 1 }));
    ring.position.y = 14; ring.name = 'VillageBackdrop'; world.add(ring);
  }

  // ---------------------------------------------------------------------- HOUSES (unchanged positions)
  // the box of an object in its own frame (rotation undone): a house's half width along its rt axis etc.
  const localBox = ob => { ob.updateMatrixWorld(true); const inv = ob.matrixWorld.clone().invert(), b = new THREE.Box3(), t = new THREE.Box3();
    ob.traverse(n => { if (!n.isMesh) return; if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); t.copy(n.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld)); b.union(t); });
    return b.applyMatrix4(new THREE.Matrix4().makeScale(ob.scale.x, ob.scale.y, ob.scale.z)); };
  // fit pass, the end of buildVillage: kerb stones that something else stands on (a trunk's flare / roots, a house wall or porch,
  // a flower bed, planter, fence, bush, prop) are dropped (they went up to 0.8 into T1's flare and 0.14 into houses); the
  // obstacles are found by a ray down through each stone's two ends and middle
  const fitFilter = () => { if (!kerbIM) return;
    const obst = []; for (const o of world.children) { if (o === kerbIM.im || (tuftG && tuftG.includes(o)) || /^(VillageFloor|CatchSquare|VillageLanes|VillageBackdrop|PaperLanterns|LanternString|Fog|Lightning|storm_rain|HandsField)/.test(o.name)) continue;
      const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty() || bb.min.y > 0.6 || bb.max.y < -0.2 || bb.min.x > C.x + 90 || bb.max.x < C.x - 90 || bb.min.z > C.z + 90 || bb.max.z < C.z - 90) continue; obst.push(o); }
    const rc = new THREE.Raycaster(), dn = v3(0, -1, 0), m = new THREE.Matrix4(), z = v3(0, 0, 0); let n = 0;
    kerbIM.kerbs.forEach(([p, ry], k) => { const ax = v3(Math.cos(ry), 0, -Math.sin(ry));
      const sd = v3(-ax.z, 0, ax.x);
      for (const [f, g] of [[-0.36, 0], [0, 0], [0.36, 0], [-0.3, 0.13], [-0.3, -0.13], [0.3, 0.13], [0.3, -0.13]]) { rc.set(p.clone().addScaledVector(ax, f).addScaledVector(sd, g).setY(1.2), dn); rc.far = 1.4;
        const hit = rc.intersectObjects(obst, true).find(h => h.object.visible && !(h.object.material && h.object.material.transparent));
        if (hit && hit.point.y > 0.03) { m.makeScale(0, 0, 0); m.setPosition(p); kerbIM.im.setMatrixAt(k, m); n++; break; } } });
    kerbIM.im.instanceMatrix.needsUpdate = true; kerbIM.im.computeBoundingSphere && kerbIM.im.computeBoundingSphere(); };
  const footR = ob => { ob.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(ob); return { r: Math.hypot(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2, h: bb.max.y - bb.min.y, bb }; };
  const vh = [['house_a', -15, 23], ['house_b', -55, 23], ['house_d', -95, 23], ['house_c', 78, 23], ['house_b', 112, 22.5],
    ['house_c', 5, 45], ['house_d', -40, 46], ['house_a', -75, 46], ['house_d', 90, 46], ['house_a', -150, 47]];
  SET.villageHouses = [];
  for (const [n, deg, r] of vh) { const p = pol(deg, r), ry = faceC(p); const ob = place(n, p, ry, 1);
    // fit pass: the lake houses' two porch lamps hang 0.12 in front of their wall (back plate at local z 3.77, the wall face at
    // 3.65: the lake GLB, not rebuilt here): the lamp meshes are moved back onto it on this copy
    ob.traverse(m => { if (m.isMesh && /^Lamp(Metal|Glass)$/.test(m.material.name)) m.position.z -= 0.11; });
    // the curtains are in the window-frame plane (the frame's face z-fought with them): set 0.012 back into the window
    // (one mesh holds the curtains of every wall: each vertex goes back along its own normal, once per shared geometry)
    ob.traverse(m => { if (!m.isMesh || m.material.name !== 'Curtain' || curtainDone.has(m.geometry)) return; curtainDone.add(m.geometry);
      const ps = m.geometry.attributes.position, nr = m.geometry.attributes.normal; if (!nr) return;
      for (let i = 0; i < ps.count; i++) ps.setXYZ(i, ps.getX(i) - 0.012 * nr.getX(i), ps.getY(i) - 0.012 * nr.getY(i), ps.getZ(i) - 0.012 * nr.getZ(i));
      ps.needsUpdate = true; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); });
    const f = footR(ob), hit = trunkHit(p, f.r * 0.8); if (hit || r - f.r * 0.8 < 9) console.warn('VILLAGE house ' + n + ' ' + deg + ' ' + r + ' r ' + f.r.toFixed(1) + ' hits ' + hit);
    const fw = v3(Math.sin(ry), 0, Math.cos(ry)), rt = v3(Math.cos(ry), 0, -Math.sin(ry));
    SET.villageHouses.push({ ob, deg, r, ry, p, fw, rt, front: p.clone().add(fw.clone().multiplyScalar(f.r * 0.55)), h: f.h });
    occ.push({ p: p.clone(), r: 6.6, house: true }); }
  MAP.VillageHome = SET.villageHouses[0].front.clone();   // line 39: the family in front of a village house (house_a at -15 deg)

  // ---------------------------------------------------------------------- COBBLE LANES + KERBS
  // a lane from the square's edge to every house's door (the house front + 5.2 along its facing), widening to a small
  // forecourt; the ring-2 houses get a lane from the square too (through the gap between the ring-1 houses)
  const cobM = new THREE.MeshStandardMaterial({ map: (() => { const t = E.tex('../textures/cobble_col.jpg', 1, 1); return t; })(), color: 0xa8a092, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1 });
  const laneGeo = []; const kerbs = []; let kerbIM = null;
  const lane = (A, B, w) => { const d = B.clone().sub(A), L = d.length(); if (L < 0.5) return; d.normalize(); const s = v3(-d.z, 0, d.x);
    const pts = [A.clone().addScaledVector(s, -w / 2), A.clone().addScaledVector(s, w / 2), B.clone().addScaledVector(s, w / 2), B.clone().addScaledVector(s, -w / 2)];
    laneGeo.push(pts); lanes.push([A.clone(), B.clone(), w]);
    for (const side of [-1, 1]) for (let u = 0.4; u < L - 0.3; u += 0.66) { const q = A.clone().addScaledVector(d, u).addScaledVector(s, side * (w / 2 + 0.12));
      if (rOf(q) < 17.6) continue; kerbs.push([q, Math.atan2(d.x, d.z) + PI / 2]); } };
  for (const h of SET.villageHouses) { const door = h.p.clone().addScaledVector(h.fw, 5.6);
    const edge = C.clone().add(door.clone().sub(C).setLength(16.8));
    if (h.r < 30) lane(edge, door, 2.8);
    else { const mid = C.clone().add(door.clone().sub(C).setLength(31)); lane(edge, mid, 2.6); lane(mid, door, 2.6); } }
  { const pos = [], uv = [], idx = [];
    for (const q of laneGeo) { const b = pos.length / 3; for (const p of q) { pos.push(p.x, 0.012, p.z); uv.push(p.x / 4.2, -p.z / 4.2); } idx.push(b, b + 2, b + 1, b, b + 3, b + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { const ii = g.index.array; for (let k = 0; k < ii.length; k += 3) { const t = ii[k + 1]; ii[k + 1] = ii[k + 2]; ii[k + 2] = t; } g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, cobM); m.receiveShadow = true; m.name = 'VillageLanes'; world.add(m); }
  // the square's kerb ring (r 17.2, gaps where the lanes leave) + the lane kerbs: one InstancedMesh per kerb material
  { const n = 162; for (let k = 0; k < n; k++) { const a = 2 * PI * k / n, q = v3(C.x + Math.sin(a) * 17.25, 0, C.z + Math.cos(a) * 17.25);
      if (lanes.some(([A, B, w]) => { const d = B.clone().sub(A).normalize(), t = q.clone().sub(A).dot(d); return t > -1 && t < 1.2 && Math.abs(q.clone().sub(A).cross(d).y) < w / 2 + 0.2; })) continue;
      kerbs.push([q, a]); }   // ry = a lays the stone along the ring (its long axis is local x)
    const kg = E.G.t12_kerb.scene; kg.updateMatrixWorld(true); let kgeo = null, kmat = null; kg.traverse(n => { if (n.isMesh && !kgeo) { kgeo = n.geometry.clone().applyMatrix4(n.matrixWorld); kmat = n.material; } });
    const im = new THREE.InstancedMesh(kgeo, kmat, kerbs.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    kerbs.forEach(([p, ry], k) => { e.set(0, ry + (H(k, 5) - 0.5) * 0.08, 0); q.setFromEuler(e); m.compose(v3(p.x, -0.075 + H(k, 6) * 0.03, p.z), q, v3(1.08, 0.85, 0.75)); im.setMatrixAt(k, m);   // contiguous, low: a stone edging, not a row of teeth
      { const v = 0.42 + 0.2 * H(k, 7); im.setColorAt(k, c.setRGB(v, v * 0.95, v * 0.88)); } });
    im.receiveShadow = true; im.castShadow = false; im.name = 'VillageKerbs'; world.add(im); kerbIM = { im, kerbs }; }
  const onLane = (p, pad) => lanes.some(([A, B, w]) => { const d = B.clone().sub(A), L = d.length(); d.normalize(); const t = p.clone().sub(A).dot(d); return t > -pad && t < L + pad && Math.abs(p.clone().sub(A).cross(d).y) < w / 2 + pad; });

  // ---------------------------------------------------------------------- LANTERN POSTS + STRINGS (positions unchanged)
  const postA = [-105, -70, -35, 0, 35, 70, 105], posts = [];
  const postH = E.assetH('bt_lantern_post') * 1.3;
  for (const deg of postA) { const p = pol(deg, 11.5); lantern(p, (deg + 180) * PI / 180, 1.3); posts.push(p); occ.push({ p: p.clone(), r: 0.6 }); }
  MAP.VillagePosts = posts;
  for (let k = 0; k + 1 < posts.length; k++) K.lanternString(posts[k].clone().setY(postH * 0.92), posts[k + 1].clone().setY(postH * 0.92), { n: 7, sag: 0.9, c0: k });
  // fit pass: a string to a house ends where its line first meets the house (the porch roof / facade), not inside it (it ran
  // 0.1 through the porch roofs), and its lanterns keep off the last 20 % (the sag there dipped them into the porch roof)
  const toHouse = (a, b, h) => { h.ob.updateMatrixWorld(true); const d = b.clone().sub(a), L = d.length(); d.normalize();
    const hit = new THREE.Raycaster(a, d, 0, L + 0.5).intersectObject(h.ob, true)[0]; return hit ? hit.point.clone().addScaledVector(d, -0.03) : b; };
  SET.villageHouses.slice(0, 5).forEach((h, k) => { const pk = posts.reduce((b, p) => (p.distanceTo(h.p) < b.distanceTo(h.p) ? p : b), posts[0]);
    const a = pk.clone().setY(postH * 0.92); K.lanternString(a, toHouse(a, h.front.clone().setY(Math.min(4.6, h.h * 0.55)), h), { n: 5, sag: 0.7, c0: k, u0: 0.04, u1: 0.8, avoid: SET.villageHouses.filter(q => q !== h).map(q => q.ob) }); });
  // eave to eave between neighbouring ring-1 houses, and from ring-1 eaves out to the ring-2 houses behind them
  // (an eave point: just in front of the facade's corner on the side toward the other house)
  // fit pass: the eave point is pulled back onto the facade (a ray toward the house): it hung 0.27 in front of the wall
  const eave = (h, o) => { const q = h.p.clone().addScaledVector(h.fw, 5.35).addScaledVector(h.rt, Math.sign(o.p.clone().sub(h.p).dot(h.rt)) * 4.8).setY(Math.min(5.0, h.h * 0.55));
    h.ob.updateMatrixWorld(true); const hit = new THREE.Raycaster(q.clone().addScaledVector(h.fw, 0.5), h.fw.clone().negate(), 0, 2.5).intersectObject(h.ob, true)[0];
    return hit ? hit.point.clone().addScaledVector(h.fw, 0.02) : q; };
  const R1 = SET.villageHouses.filter(h => h.r < 30), R2 = SET.villageHouses.filter(h => h.r > 30);
  // fit pass: the lanterns hang along the middle 70 % (near the ends they went 0.1-0.37 into the porch roofs), and a pair whose
  // eaves are under 4 u apart gets no string (houses 3 / 4: 1.1 apart, the string was a loop of lanterns through both)
  [[0, 1], [1, 2], [3, 4]].forEach(([a, b], k) => { const A = R1[a], B = R1[b], ea = eave(A, B), eb = eave(B, A); if (ea.distanceTo(eb) < 4) return;
    K.lanternString(ea, eb, { n: Math.max(3, Math.min(7, Math.round(ea.distanceTo(eb) * 0.7 / 0.9))), sag: 1.2, c0: k + 1, u0: 0.15, u1: 0.85, avoid: SET.villageHouses.map(h => h.ob) }); });
  // the ring-2 lanes: a lantern post half way (r 31) with a string to the house's door
  for (const h of R2) { const door = h.p.clone().addScaledVector(h.fw, 5.6), dir = door.clone().sub(C).setY(0).normalize(), side = v3(-dir.z, 0, dir.x);
    const lp = C.clone().addScaledVector(dir, 31).addScaledVector(side, 2.3); if (free(lp, 0.5, false)) continue; claim(lp, 0.6);
    lantern(lp, Math.atan2(-side.x, -side.z) - PI / 2, 1.3); { const a = lp.clone().setY(postH * 0.92);
      K.lanternString(a, toHouse(a, door.clone().addScaledVector(side, 2.3).addScaledVector(dir, -0.4).setY(Math.min(4.6, h.h * 0.5)), h), { n: 5, sag: 0.8, c0: 1, u0: 0.04, u1: 0.8, avoid: SET.villageHouses.filter(q => q !== h).map(q => q.ob) }); } }

  // ---------------------------------------------------------------------- HOUSE DRESSING (front gardens)
  const gardenBush = [];
  // each house: a flower bed each side of its door, a planter, picket fence runs either side of the lane, flowering bushes
  // inBox(a, b, mat): a vertex of a's material-mat meshes is inside b's local bounding box
  const inBox = (a, b, mat) => { b.updateMatrixWorld(true); a.updateMatrixWorld(true); const inv = b.matrixWorld.clone().invert(), lb = new THREE.Box3(), v = v3(0, 0, 0); let hit = false;
    b.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); lb.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).applyMatrix4(inv)); } });
    a.traverse(m => { if (hit || !m.isMesh || m.material.name !== mat) return; const ps = m.geometry.attributes.position;
      for (let i = 0; i < ps.count && !hit; i += 3) if (lb.containsPoint(v.fromBufferAttribute(ps, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv))) hit = true; }); return hit; };
  for (const [k, h] of SET.villageHouses.entries()) {
    const at = (f, s) => h.p.clone().addScaledVector(h.fw, f).addScaledVector(h.rt, s), beds = [];
    for (const s of [-1, 1]) {
      { const bd = place('st_flowerbed', at(6.05, s * 3.0), h.ry, 1); beds.push(bd); gardenBoxes.push(new THREE.Box3().setFromObject(bd)); }
      // fit pass: the square's props keep off the fences (a barrel stood 0.27 in one); a fence whose end would run into the
      // neighbour house's fence (their end pickets 0.06 in one another / coplanar) is left out
      { const hl = fenceHalf(), fA = at(7.38, s * 4.0 - hl), fB = at(7.38, s * 4.0 + hl);
        if (!fences.some(([A, B]) => segD(fA, A, B) < 0.35 || segD(fB, A, B) < 0.35 || segD(A, fA, fB) < 0.35 || segD(B, fA, fB) < 0.35)) {
          gardenBoxes.push(new THREE.Box3().setFromObject(place('st_picket_fence', at(7.38, s * 4.0), h.ry, 1, null, { sx: 0.85 }))); fences.push([fA, fB]); } }
      // fit pass: the bush clears the house's side wall (its local half width + the bush radius; at a fixed 5.7 it went up to 0.39
      // into the wider houses); placed after the square's furniture (gardenBushes), skipped if it would stand in a neighbour
      // house, another bush or a claimed prop (the well, a stall: they keep their places)
      if (H(k, s) > 0.35) { const bs = 0.8 + 0.3 * H(k, s + 5), lb = localBox(h.ob), side = s > 0 ? lb.max.x : -lb.min.x, q = at(4.2, s * Math.max(5.7, side + 1.25 * bs + 0.15));
        gardenBush.push([q, H(k, s + 3) * 6, bs, h]); }
    }
    // fit pass: the planter turned end-on to the facade, between the door line and the flower bed (lengthways along the facade
    // at 1.9 it stood 0.6 into the bed): tried at 1.4 then 1.2 from the door line, kept only where none of its wood is inside
    // the bed's box (else no planter at that house)
    { const sg = H(k, 9) > 0.5 ? 1 : -1; for (const sv of [1.4, 1.2]) { const pl = place('st_planter', at(6.1, sg * sv), h.ry + PI / 2, 0.8);
        if (!beds.some(b => inBox(pl, b, 'PlanterWood'))) { gardenBoxes.push(new THREE.Box3().setFromObject(pl)); break; } pl.parent.remove(pl); } }
  }

  // ---------------------------------------------------------------------- THE SQUARE'S FURNITURE
  { const pp = pol(-20, 15); MAP.Picnic = pp.clone(); MAP.PicnicRy = faceC(pp); place('fs_picnic_table', pp, MAP.PicnicRy + PI / 2, 1.1); claim(pp, 1.6); }
  // the well (a landmark), market stalls along the square's edge (counters facing in), a loaded cart, benches facing in
  const tryAt = (name, deg, r, s, rad, o = {}) => { for (const dd of [0, 6, -6, 12, -12, 18, -18]) for (const dr of [0, 1.5, -1.5, 3]) {
      const p = pol(deg + dd, r + dr); if (free(p, rad, o.tall ?? true) || onLane(p, rad * 0.7)) continue;
      claim(p, rad); return place(name, p, faceC(p) + (o.ry || 0), s, null, o); }
    console.warn('VILLAGE no room for ' + name + ' at ' + deg + '/' + r); return null; };
  SET.villageWell = tryAt('t12_well', 150, 17.5, 1.05, 1.7);
  tryAt('t12_market', -78, 16.2, 1.0, 1.7); tryAt('t12_market', 92, 16.0, 1.0, 1.7); tryAt('t12_market', -128, 16.5, 1.0, 1.7);
  tryAt('t12_cart', 62, 15.5, 1.0, 1.4, { ry: PI / 2 });
  for (const [deg, r] of [[-62, 13.8], [-90, 13.6], [80, 13.6], [-118, 13.6], [118, 13.6]]) tryAt('st_bench_park', deg, r, 1.0, 1.1, { tall: false });
  // fit pass: the fish on the barrel lids (the boat2 GLB, not rebuilt here) are let down onto the lid / barrel under them
  // (they hovered 0.06-0.27 over it), the ones beside the barrels onto the ground (0.4 in the air), on this copy
  const settle = (ob, re) => { if (!ob) return; ob.updateMatrixWorld(true); const others = [], movers = [];
    ob.traverse(m => { if (m.isMesh) (re.test(m.name) ? movers : others).push(m); });
    const rc = new THREE.Raycaster(), dn = v3(0, -1, 0);
    for (const m of movers) { const bb = new THREE.Box3().setFromObject(m), c = bb.getCenter(v3(0, 0, 0)), ex = bb.max.clone().sub(bb.min).multiplyScalar(0.3); let d = Infinity;
      for (const [fx, fz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { rc.set(v3(c.x + fx * ex.x, bb.min.y + 0.03, c.z + fz * ex.z), dn); rc.far = 0.33;
        const h = rc.intersectObjects(others, false)[0]; if (h) d = Math.min(d, h.distance - 0.03); }
      if (d === Infinity) d = bb.min.y + 0.005;   // nothing of the prop under it: down onto the ground
      if (d < Infinity && d > 0.01) { const w = m.getWorldPosition(v3(0, 0, 0)); w.y -= d - 0.01; m.position.copy(m.parent.worldToLocal(w)); m.updateMatrixWorld(true); } } };
  for (const [deg, r] of [[-82, 18.6], [100, 18.6], [140, 15.2], [-136, 19]]) settle(tryAt('bt2_barrels', deg, r, 0.75, 1.2), /^Fish/);
  tryAt('st_crates', -118, 14.4, 1, 1.0); tryAt('st_crates', 120, 14.8, 0.9, 1.0);
  // washing lines between ring-1 house gardens
  for (const [deg, r] of [[-35, 30], [-75, 31], [95, 31], [-125, 30]]) tryAt('t12_washline', deg, r, 1.0, 2.6, { ry: PI / 2 });

  { const done = [];
    for (const [q, ry, bs, h0] of gardenBush) { const rad = 1.05 * bs;
      if (SET.villageHouses.some(h => { if (h === h0) return false; const l = h.ob.worldToLocal(q.clone()), b = h.lb || (h.lb = localBox(h.ob)); return l.x > b.min.x - rad && l.x < b.max.x + rad && l.z > b.min.z - rad && l.z < b.max.z + rad; })) continue;
      if (occ.some(o => !o.house && Math.hypot(q.x - o.p.x, q.z - o.p.z) < o.r + rad) || done.some(([p, r]) => Math.hypot(q.x - p.x, q.z - p.z) < r + rad)) continue;
      place('nt_bush_flower', q, ry, bs); done.push([q, rad]); claim(q, rad); } }

  // ---------------------------------------------------------------------- TREES, BUSHES, GRASS, FLOWERS
  const treeKinds = ['tree', 'nt_oak2', 'tree', 'nt_birch'];
  for (const [k, [deg, r, s]] of [[-35, 33, 1.6], [-115, 30, 1.5], [95, 31, 1.7], [-20, 62, 1.8], [-58, 63, 1.7], [-95, 60, 1.6], [70, 62, 1.6], [110, 58, 1.7], [120, 30, 1.5], [-57, 35, 1.6],
    [30, 34, 1.4], [-160, 32, 1.5], [-5, 33, 1.4], [135, 36, 1.5], [-140, 58, 1.6], [20, 58, 1.7]].entries()) {
    const kind = treeKinds[k % 4], sc = kind === 'tree' ? s : s * 0.55;
    for (const dd of [0, 5, -5, 10, -10]) { const p = pol(deg + dd, r); if (free(p, 2, false) || onLane(p, 1.5)) continue; claim(p, 2); place(kind, p, H(deg, r) * 6, sc); break; } }
  for (const [deg, r] of [[-52, 14.5], [18, 14.5], [52, 14.5], [-88, 14.5], [88, 14.5], [-20, 31], [-90, 33], [60, 32], [-45, 19.5], [40, 20], [-108, 19.5], [130, 20.5]]) {
    const p = pol(deg, r); if (free(p, 0.9, false) || onLane(p, 0.8)) continue; claim(p, 0.9); place(H(deg, 3) > 0.5 ? 'nt_bush_round' : 'nt_bush_flower', p, H(r, deg) * 6, H(deg, 3) > 0.5 ? 1.2 : 0.9); }
  // grass tufts and mushrooms in the grass (instanced), round logs at the trunks' feet
  let tuftG = null;
  { const tufts = [], mush = [];
    for (let k = 0; k < 700; k++) { const a = H(k, 61) * 2 * PI, r = 18 + 60 * Math.sqrt(H(k, 67)), p = v3(C.x + Math.sin(a) * r, 0, C.z + Math.cos(a) * r);
      if (trunkHit(p, -1.5 + 0.0) || onLane(p, 0.5) || occ.some(o => Math.hypot(p.x - o.p.x, p.z - o.p.z) < o.r * 0.9)) continue;
      if (gardenBoxes.some(b => p.x > b.min.x - 0.5 && p.x < b.max.x + 0.5 && p.z > b.min.z - 0.5 && p.z < b.max.z + 0.5)) continue;
      if (SET.villageHouses.some(h => { const l = h.ob.worldToLocal(p.clone()), b = h.lb || (h.lb = localBox(h.ob)); return l.x > b.min.x - 0.6 && l.x < b.max.x + 0.6 && l.z > b.min.z - 0.6 && l.z < b.max.z + 0.6; })) continue;   // fit pass: not in a wall
      (k % 9 === 0 ? mush : tufts).push([p.x, p.z, H(k, 71) * 6, 0.9 + 0.8 * H(k, 73)]); }
    tuftG = [E.inst('nt_grass_tuft', tufts), E.inst('nt_mushrooms', mush)]; }
  // ---------------------------------------------------------------------- THE TRUNKS IN THE VILLAGE
  // bracket lanterns nailed to the trunks round the village (facing the square), at y 9 (above the root flare, the trunk
  // surface is r +- 0.15 there): warm light climbing the bark toward the fog
  for (const T of SET.trees) { const d = Math.hypot(T.x - C.x, T.z - C.z); if (d > 75) continue;
    const toC = Math.atan2(C.x - T.x, C.z - T.z);
    // fit pass: the plate (0.75 x 1.76 at s 2.2) sits 0.02 into the outermost bark ridges under it (T.barkR); at T.r + 0.05 it
    // was up to 0.56 inside the bark (the flare is wider than r at y 7-11) or 0.3 off it
    for (const [da, y] of [[0, 9.0], [0.7, 11.5], [-0.75, 7.6]]) { const a = toC + da, rr = T.barkR ? T.barkR(a, y, 0.38, 0.9) - 0.02 : T.r + 0.05, p = v3(T.x + Math.sin(a) * rr, y, T.z + Math.cos(a) * rr);
      place('t12_trunk_lantern', p, a, 2.2); } }
  fitFilter();
}
