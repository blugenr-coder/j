// s23 "Never Look Back" - DESIGN BLOCK-IN (web/story/m23/town23.js). The design part's sets at their FINAL coordinates
// (docs/STAGING.md "1. Layout"), the first versions of the new #23 pieces (docs/ASSETS.md) and the two creature rigs
// (m23/parrot23.js, m23/worm23.js). NOT wired into sets.js yet: the sets part imports it and calls town23(E) in cast() after the
// cast (then removes the STUB set); web/test/design23.js calls it itself.
//
// FRAME: town-local coords round T0 = world (0, 0, -3000); SET.tn(x, y, z) -> world v3. x EAST, y up, z SOUTH. The town sits on
// a slope: the SQUARE + CHURCH on a plateau at the TOP (north), BAKERY STREET runs SOUTH, downhill, to Daniel's house at the bottom.
//   GROUND h(z)        plateau y 4.5 for z < -16, a smooth ramp (smoothstep) down to y 0 at z 28, flat (y 0) beyond. SET.gh23(z).
//   THE SQUARE         cobbles x -26..26, z -40..-14 (y 4.52). THE CHURCH (t17_church x 1.7, its spire squashed into a flat tower
//                      top) at (0, 4.5, -60) facing +z (down the street); TOWER TOP y 26.9 at (0, 26.9, -42); THE NEST on it (outer
//                      r 7.0, bowl floor y 27.7). Houses on the square's east / west sides (x +-31), DON'T TURN signs at its corners.
//   BAKERY STREET      road x -5..5 (cobbles), walks x +-5..+-7.5 (+0.12). The HILL part z -14..28 (houses on stone plinths), the
//                      HERO part (flat) z 28..122. House rows: fronts on the walk edge (centres x +-13.7), lots z 36, 46, 56, 66,
//                      76 | the cross LANE z 80..92 | 96, 106, 116. THE BAKERY (t22_bakery x 1.25, shop window + striped awning) =
//                      east lot z 66. The red MAILBOX (7.0, 0.12, 74). DON'T TURN signs on the lane corners (+-7.2, z 82.2 / 89.8),
//                      at the bottom of the hill (z 30) and the street's foot (z 121). The NEVER LOOK BACK banner across the street
//                      at z 30 (y 7.2). The TOWN SIGN (36 only) at the top of the street (-8.8, h, -11) facing south.
//   DRAIN COVERS       round iron covers (hole r 1.1, cover r 1.15, frame r 1.32) on the road's centre line every 6 m:
//                      z 33.8, 39.8, 45.8 (MR. PIKE, line 0/34), 51.8, 57.8 (MIA, 12-13), 63.8, 69.8, 75.8, 81.8, 87.8 (ZOE, 9-10),
//                      93.8, 99.8, 105.8 (DANIEL'S: the worm, 26-32), 111.8, 117.8 (+ closed decorative covers on the hill).
//                      Each hero cover is a real hole (the road surface is cut) with a pit (stone wall, 4 m deep).
//   THE NET HOUSES     west + east lots z 96 face each other; THE NET strung between their front eaves (x -9.6..9.6, z 90..102,
//                      y 7.0); Daniel's TURN SPOT (0, 0, 104.0): the open drain is 1.8 m south of it (his heels after he turns).
//   DANIEL'S HOUSE     t22_house_open_e at (0, 0, 130) facing NORTH (ry PI): its upstairs front-left room (world x 0.1..3.3) is
//                      DANIEL'S BEDROOM, the window looks straight up Bakery Street to the steeple (8-9).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { parrot23 } from './parrot23.js';
import { worm23 } from './worm23.js';
export const T23_OWN = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d', 't17_house_e', 't22_house_open_a', 't22_house_open_b', 't22_house_open_c',
  't22_house_open_d', 't22_house_open_e', 't22_bakery', 't17_church', 'st_lamp_classic', 'st_postbox', 'nt_oak', 'nt_oak2', 'nt_pine_tall', 'nt_bush_round',
  't14_prop_boule', 't14_prop_baguette', 'nightstand', 'in_lamp_table', 'in_poster', 'in_rug', 'in_toy_box', 'gd_plush_bear', 'in_bookshelf_full', 'shoe'];
const LOADED = {};
await Promise.all(T23_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('town23: no ' + n); } }));

export const LAYOUT23 = {
  T0: [0, 0, -3000], HS: 4.5, ramp: [-16, 28],
  square: { x: [-26, 26], z: [-40, -14] }, church: { p: [0, 4.5, -60], s: 1.7 }, towerTop: [0, 26.9, -42], nest: { r: 7.0, rIn: 5.0, floor: 27.7 },
  street: { road: [-5, 5], hill: [-14, 28], hero: [28, 122], rowX: 13.7, lotsW: [36, 46, 56, 66, 76, 96, 106, 116], lotsE: [36, 46, 56, 76, 96, 106, 116], hillLots: [-6, 6, 18], lane: [80, 92] },
  bakery: { p: [13.9, 0, 66], s: 1.25 }, mailbox: [7.0, 0.12, 74], banner: { z: 30, y: 7.2 }, townSign: [-8.8, 0, -11],
  covers: [33.8, 39.8, 45.8, 51.8, 57.8, 63.8, 69.8, 75.8, 81.8, 87.8, 93.8, 99.8, 105.8, 111.8, 117.8], cover: { hole: 1.1, disc: 1.15, frame: 1.32, depth: 4 },
  named: { pike: 45.8, mia: 57.8, zoe: 87.8, dan: 105.8 }, turn: [0, 0, 104.0], net: { x: [-9.6, 9.6], z: [90, 102], y: 7.0 },
  home: { p: [0, 0, 130], room: 'L' },
  parrot: { length: 15.0, height: 8.6, span: 24 }, worm: { height: 12.9, r: 0.95 },
};
const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const gh23 = z => LAYOUT23.HS * (1 - sstep(LAYOUT23.ramp[0], LAYOUT23.ramp[1], z));

export function town23(E) {
  const { THREE, v3, PI, world, SET } = E;
  const L = LAYOUT23, T0 = v3(...L.T0);
  SET.MAP = SET.MAP || {}; SET.MAP.Town23 = T0;
  const tn = SET.tn = (x, y, z) => v3(T0.x + x, T0.y + y, T0.z + z);
  SET.gh23 = gh23;
  const T23 = SET.T23 = { L, houses: [], floors: [], covers: {}, winMats: [], signs: [], H: {} };
  const TL = new THREE.TextureLoader();
  const tex = (f, rx, ry) => { const t = TL.load(new URL(`../../../textures/${f}`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  let seed = 23; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const rb = (w, h, d, m, r = 0.05, seg = 2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), m); o.castShadow = true; o.receiveShadow = true; return o; };
  const floor = m => { T23.floors.push(m); if (SET.addFloor) SET.addFloor(m); return m; };
  const put = (name, p, ry = 0, s = 1, o = {}) => { const g = LOADED[name]; if (!g) return null; const ob = g.scene.clone(true);
    ob.position.copy(p); ob.rotation.y = ry; ob.scale.setScalar(s);
    ob.traverse(n => { if (!n.isMesh) return; n.castShadow = o.shadow ?? true; n.receiveShadow = true;
      if (o.recolor && o.recolor[n.material.name] !== undefined) { n.material = n.material.clone(); n.material.color.set(o.recolor[n.material.name]); }
      if (/^Window$/.test(n.material.name)) { n.material = n.material.clone(); T23.winMats.push(n.material); } });
    (o.parent || world).add(ob); return ob; };
  const nodeW = (ob, name) => { const n = ob && ob.getObjectByName(name); if (!n) return null; ob.updateMatrixWorld(true); return n.getWorldPosition(v3()); };

  // ================================================================================================ textures drawn here
  const stoneTex = (base, mortar, seedS, rep) => ctex(256, 256, (g, w, h) => { g.fillStyle = mortar; g.fillRect(0, 0, w, h); let s = seedS; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * 64 + (j % 2) * 32 + 3, y = j * 32 + 3, c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.12);
      g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.roundRect(x, y, 58, 26, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 4, y + 3, 50, 4); } }, rep);
  const quilt = (a, b) => ctex(128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32);
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.setLineDash([5, 4]); g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });

  // ================================================================================================ GROUND (all textured)
  const HS = L.HS;
  { // grass: one displaced plane following h(z); under the hero road it drops to -6 (the drain pits show through their holes)
    const g = new THREE.PlaneGeometry(260, 460, 130, 230); g.rotateX(-PI / 2); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) + 40; P.setZ(i, z);
      let y = gh23(z) - 0.004; if (Math.abs(x) < 4.9 && z > L.street.hero[0] + 0.5 && z < L.street.hero[1] - 0.5) y = -6; P.setY(i, y); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M(0xdde8d0, { map: tex('grass_col.jpg', 110, 190) })); m.position.copy(T0); m.receiveShadow = true; m.name = 'town23_grass'; world.add(m); floor(m);
    // the square (flat, on the plateau)
    const sq = L.square, sqm = new THREE.Mesh(new THREE.PlaneGeometry(sq.x[1] - sq.x[0], sq.z[1] - sq.z[0]), M(0xffffff, { map: tex('cobble_col.jpg', 13, 6.5) }));
    sqm.rotation.x = -PI / 2; sqm.position.copy(tn(0, HS + 0.02, (sq.z[0] + sq.z[1]) / 2)); sqm.receiveShadow = true; sqm.name = 'town23_cobble_square'; world.add(sqm); floor(sqm);
    // the hill road + walks: displaced strips following h(z)
    const strip = (name, x0, x1, z0, z1, dy, map, nz = 40) => { const sg = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, nz); sg.rotateX(-PI / 2); const Q = sg.attributes.position;
      for (let i = 0; i < Q.count; i++) { const z = Q.getZ(i) + (z0 + z1) / 2; Q.setZ(i, z); Q.setX(i, Q.getX(i) + (x0 + x1) / 2); Q.setY(i, gh23(z) + dy); } sg.computeVertexNormals();
      const sm = new THREE.Mesh(sg, M(0xffffff, { map })); sm.position.copy(T0); sm.receiveShadow = true; sm.name = name; world.add(sm); return floor(sm); };
    const hz = L.street.hill;
    strip('town23_cobble_hill', -5, 5, hz[0], hz[1], 0.02, tex('cobble_col.jpg', 2.5, (hz[1] - hz[0]) / 4));
    for (const sx of [-1, 1]) { strip('town23_walk_hill' + sx, sx > 0 ? 5 : -7.5, sx > 0 ? 7.5 : -5, hz[0], L.street.hero[1], 0.12, tex('concrete_col.jpg', 1, (L.street.hero[1] - hz[0]) / 2.5), 120);
      // the kerb face (a thin vertical strip along the road edge, following the slope)
      const kg = new THREE.PlaneGeometry(L.street.hero[1] - hz[0], 0.12, 120, 1); const K = kg.attributes.position;
      for (let i = 0; i < K.count; i++) { const z = K.getX(i) + (hz[0] + L.street.hero[1]) / 2; K.setXYZ(i, 0, gh23(z) + 0.06 + K.getY(i), z); } kg.computeVertexNormals();
      const km = new THREE.Mesh(kg, M(0xb4b0a8, { map: tex('concrete_col.jpg', 40, 0.1), side: THREE.DoubleSide })); km.position.copy(tn(sx * 5.0, 0, 0)); km.name = 'town23_kerb'; world.add(km); }
    // the HERO road: one flat surface with a round HOLE under every cover (a ShapeGeometry: shape y = -z)
    const hr = L.street.hero, shp = new THREE.Shape(); shp.moveTo(-5, -hr[0]); shp.lineTo(5, -hr[0]); shp.lineTo(5, -hr[1]); shp.lineTo(-5, -hr[1]); shp.lineTo(-5, -hr[0]);
    for (const z of L.covers) { const hp = new THREE.Path(); hp.absarc(0, -z, L.cover.hole, 0, 2 * PI, true); shp.holes.push(hp); }
    const rg = new THREE.ShapeGeometry(shp, 48); rg.rotateX(-PI / 2);
    const rmap = tex('cobble_col.jpg', 0.25, 0.25); const rm = new THREE.Mesh(rg, M(0xffffff, { map: rmap })); rm.position.copy(tn(0, 0.02, 0)); rm.receiveShadow = true; rm.name = 'town23_cobble_road'; world.add(rm); floor(rm);
    // a cross lane at z 80..92 (both sides, flat), cobbles
    for (const sx of [-1, 1]) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(22, 6), M(0xffffff, { map: tex('cobble_col.jpg', 5.5, 1.5) })); ln.rotation.x = -PI / 2; ln.position.copy(tn(sx * 18.5, 0.025, 86)); ln.receiveShadow = true; ln.name = 'town23_lane'; world.add(ln); floor(ln); }
    // the turning circle at the street's foot (in front of Daniel's house)
    const tc = new THREE.Mesh(new THREE.CircleGeometry(7.5, 40), M(0xffffff, { map: tex('cobble_col.jpg', 3.6, 3.6) })); tc.rotation.x = -PI / 2; tc.position.copy(tn(0, 0.021, 121)); tc.name = 'town23_circle'; world.add(tc); floor(tc);
    // the plateau edge: a stone retaining wall each side of the hill road (the square sits up on the hill)
    const wallM = M(0xffffff, { map: stoneTex('#8e8478', '#5a544c', 11, [6, 1]) });
    for (const sx of [-1, 1]) { const wg = new THREE.PlaneGeometry(30, 1, 30, 1); const Wp = wg.attributes.position;
      for (let i = 0; i < Wp.count; i++) { const z = Wp.getX(i) + 1; const top = Wp.getY(i) > 0; Wp.setXYZ(i, 0, top ? gh23(z) + 1.2 : gh23(z) - 0.3, z); } wg.computeVertexNormals();
      const wm = new THREE.Mesh(wg, wallM); wm.material.side = THREE.DoubleSide; wm.position.copy(tn(sx * 8.4, 0, 0)); wm.name = 'town23_wall'; world.add(wm); }
    // far hills
    for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI, r = 640 + 40 * Math.sin(k * 2.7); const h = 46 + 22 * Math.sin(k * 1.9 + 1);
      const m2 = new THREE.Mesh(new THREE.SphereGeometry(130, 20, 10, 0, 2 * PI, 0, PI / 2), M(0x3d5440, { map: tex('grass_col.jpg', 20, 6) }));
      m2.scale.set(1.4, h * 0.45 / 130, 0.6); m2.position.copy(tn(Math.sin(a) * r, -1, 40 + Math.cos(a) * r)); m2.rotation.y = a; world.add(m2); }
  }

  // ================================================================================================ HOUSES
  const PAL = [{ Wall: 0xd8c8a8 }, { Wall: 0xb8c8d8 }, { Wall: 0xd8b8b0 }, { Wall: 0xc8d4b0 }, { Wall: 0xe0d0b8 }, { Wall: 0xb0b8c8 }];
  const KINDS = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d'], OPEN = ['a', 'b', 'c', 'd'];
  const plinthM = M(0xffffff, { map: stoneTex('#9a8e80', '#62594f', 5, [3, 1]) });
  const house = (key, x, z, ry, kind, k) => {
    // on the hill the house stands on a stone plinth: base = the highest ground under its 8 m width, the plinth down to the lowest
    const hi = Math.max(gh23(z - 4.2), gh23(z + 4.2)), lo = Math.min(gh23(z - 4.2), gh23(z + 4.2));
    const h = put(kind, tn(x, hi, z), ry, 1, { recolor: /open_e/.test(kind) ? null : PAL[k % PAL.length] });
    if (!h) return null; h.name = 'house23_' + key; T23.houses.push(h); T23.H[key] = h;
    if (hi - lo > 0.05) { const pl = rb(10.6, hi - lo + 0.5, 8.4, plinthM, 0.05); pl.position.copy(tn(x, lo - 0.3 + (hi - lo + 0.5) / 2, z)); pl.rotation.y = ry + PI / 2; pl.name = 'house23_plinth'; world.add(pl); }
    return h; };
  const st = L.street;
  st.lotsW.forEach((z, k) => house('W' + z, -st.rowX, z, PI / 2, 't22_house_open_' + OPEN[(k + 1) % 4], k + 2));
  st.lotsE.forEach((z, k) => house('E' + z, st.rowX, z, -PI / 2, 't22_house_open_' + OPEN[(k + 3) % 4], k + 4));
  st.hillLots.forEach((z, k) => { house('HW' + z, -st.rowX, z, PI / 2, KINDS[(k + 2) % 4], k + 1); house('HE' + z, st.rowX, z, -PI / 2, KINDS[k % 4], k + 3); });
  // back rows (rooftops seen from the steeple + the flight) and trees in the gaps
  [...st.lotsW, ...st.hillLots].forEach((z, k) => { house('BW' + z, -32, z + 5, PI / 2, KINDS[(k + 1) % 4], k + 5); house('BE' + z, 32, z - 4, -PI / 2, KINDS[(k + 3) % 4], k + 1); });
  for (const z of [41, 51, 61, 101, 111]) { put('nt_oak2', tn(-st.rowX + 1.5, 0, z), z, 0.9); put('nt_pine_tall', tn(st.rowX - 0.5, 0, z + 1), z, 0.9); }
  // the square's sides (x +-31) and the row behind the church
  for (const [z, k] of [[-34, 0], [-22, 1]]) { house('SW' + z, -31, z, PI / 2, KINDS[(k + 1) % 4], k + 2); house('SE' + z, 31, z, -PI / 2, KINDS[(k + 2) % 4], k + 4); }
  for (let k = 0; k < 6; k++) { const x = -30 + k * 12; if (Math.abs(x) < 9) continue; house('NN' + k, x, -74, 0, KINDS[k % 4], k); }
  // DANIEL'S HOUSE at the foot of the street, facing NORTH (up the street)
  T23.home = house('HOME', L.home.p[0], L.home.p[2], PI, 't22_house_open_e', 0);
  for (const sx of [-1, 1]) house('HB' + sx, sx * 14, 132, PI, KINDS[sx > 0 ? 1 : 3], 3);

  // ================================================================================================ THE BAKERY
  { const P = L.bakery; const b = put('t22_bakery', tn(...P.p), -PI / 2, P.s); T23.bakery = b; if (b) { b.name = 'bakery23'; b.updateMatrixWorld(true); }
    if (b) b.traverse(n => { if (n.isMesh && n.material.name === 'ShopBack22') { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffd29a); n.material.emissiveIntensity = 0.6; T23.shopMat = n.material; } });
    T23.shopPane = b && b.getObjectByName('ShopPane'); }
  // the red MAILBOX (st_postbox: its blue body painted red)
  T23.mailbox = put('st_postbox', tn(...L.mailbox), -PI / 2, 1.25, { recolor: { PostBlue: 0xc4161c, PostRed: 0xc4161c } });
  // lamps every 20 m both walks (the hero + the hill)
  for (let z = -8; z <= 118; z += 20) for (const sx of [-1, 1]) put('st_lamp_classic', tn(sx * 6.9, gh23(z + (sx > 0 ? 10 : 0)) + 0.12, z + (sx > 0 ? 10 : 0)), sx > 0 ? -PI / 2 : PI / 2, 1);

  // ================================================================================================ THE CHURCH + THE NEST
  { const C = L.church; const ch = put('t17_church', tn(...C.p), 0, C.s); T23.church = ch;
    // the slate spire is squashed into a flat tower top (the nest sits there): every vertex above the tower's top (model 13.25)
    // inside the tower footprint is clamped to it (zero-area faces, no gaps)
    if (ch) ch.traverse(n => { if (!n.isMesh) return; n.geometry = n.geometry.clone(); n.updateMatrixWorld(true);
      const toRoot = new THREE.Matrix4().copy(ch.matrixWorld).invert().multiply(n.matrixWorld), back = toRoot.clone().invert(), P = n.geometry.attributes.position, q = v3();
      for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i).applyMatrix4(toRoot); if (q.y > 13.25 && Math.abs(q.x) < 2.6 && q.z > 7.5) { q.y = 13.25; q.applyMatrix4(back); P.setXYZ(i, q.x, q.y, q.z); } }
      P.needsUpdate = true; n.geometry.computeVertexNormals(); n.geometry.computeBoundingBox(); n.geometry.computeBoundingSphere(); });
    // a stone parapet ring on the tower top (the nest's seat)
    const tt = tn(...L.towerTop), pm = M(0xffffff, { map: stoneTex('#a49a8a', '#6a6258', 3, [2, 0.5]) });
    for (let k = 0; k < 4; k++) { const a = k * PI / 2; const b = rb(6.6, 0.9, 0.7, pm, 0.06); b.position.copy(tt).add(v3(Math.sin(a) * 2.95, 0.4, Math.cos(a) * 2.95)); b.rotation.y = a; world.add(b); }
    // THE NEST: a giant bowl of twigs (instanced bark-textured twig blocks in crossing rings), a mud + straw base, the inside
    // lined; the nest INTERIOR (33): solid-block blankets + loaves on the floor (no eggs, no rock pile)
    const nest = new THREE.Group(); nest.name = 'nest23'; nest.position.copy(tt).add(v3(0, -0.6, 0)); world.add(nest); T23.nest = nest;
    const barkM = M(0xffffff, { map: tex('t12_bark_col.png', 1, 3) }), barkM2 = M(0xc8a888, { map: tex('t12_bark_col.png', 1, 2) });
    const twig = new THREE.CylinderGeometry(0.11, 0.15, 3.2, 6); const NT = 760;
    const im = new THREE.InstancedMesh(twig, barkM, NT); im.castShadow = true; im.receiveShadow = true; im.name = 'nest23_twigs';
    const im2 = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.1, 2.2, 5), barkM2, 420); im2.castShadow = true; im2.name = 'nest23_twigs2';
    const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), sc = v3(1, 1, 1);
    const ring = (y, r) => r;   // (bowl profile below)
    for (let i = 0; i < NT; i++) { const u = rnd(), a = rnd() * 2 * PI, layer = Math.floor(rnd() * 9), y = 0.15 + layer * 0.38 + rnd() * 0.15;
      const r = L.nest.rIn + 0.25 + (L.nest.r - L.nest.rIn - 0.4) * rnd() + Math.max(0, 1.6 - y) * -0.55 * (1 - u * 0.3);
      e.set((rnd() - 0.5) * 0.7, a + (rnd() - 0.5) * 0.9, PI / 2 + (rnd() - 0.5) * 0.5, 'YXZ'); qq.setFromEuler(e); sc.set(1, 0.7 + rnd() * 0.7, 1);
      m4.compose(v3(Math.sin(a) * ring(y, r), y, Math.cos(a) * ring(y, r)), qq, sc); im.setMatrixAt(i, m4); }
    for (let i = 0; i < 420; i++) { const a = rnd() * 2 * PI, r = L.nest.r - 0.1 + rnd() * 0.9, y = 0.3 + rnd() * 3.2;   // loose ends sticking out
      e.set((rnd() - 0.5) * 1.6, a, PI / 2 + (rnd() - 0.5) * 1.2, 'YXZ'); qq.setFromEuler(e); m4.compose(v3(Math.sin(a) * r, y, Math.cos(a) * r), qq, v3(1, 1, 1)); im2.setMatrixAt(i, m4); }
    nest.add(im); nest.add(im2);
    const mud = new THREE.Mesh(new THREE.CylinderGeometry(L.nest.r - 0.3, 3.2, 1.6, 24), M(0x5a4230, { map: tex('t12_bark_col.png', 4, 1) })); mud.position.y = -0.2; nest.add(mud);
    const lining = new THREE.Mesh(new THREE.CylinderGeometry(L.nest.rIn + 0.3, L.nest.rIn - 0.4, 0.5, 28), M(0xb89a68, { map: tex('t12_bark_col.png', 6, 1) })); lining.position.y = L.nest.floor - nest.position.y + T0.y - 0.25; lining.name = 'nest23_floor'; nest.add(lining); floor(lining);
    // the interior: blanket blocks + loaves (SET.nestInside23(1) shows them; hidden before 33)
    const ins = new THREE.Group(); ins.name = 'nest23_inside'; nest.add(ins); T23.nestInside = ins;
    const fy = lining.position.y + 0.25;
    const blankets = [['#d84a4a', '#f2d0a0', -2.2, -1.0, 0.4], ['#3a74c8', '#cfe0f4', 1.8, -1.6, -0.3], ['#e8b830', '#fff0b8', 0.2, 2.2, 1.2], ['#58a858', '#d8f0c8', -2.0, 2.0, -0.9], ['#a060c0', '#ecd8f4', 2.6, 1.4, 0.7]];
    for (const [a, b, x, z, ry] of blankets) { const bl = rb(2.4, 0.32, 1.8, M(0xffffff, { map: quilt(a, b) }), 0.12); bl.position.set(x, fy + 0.17, z); bl.rotation.y = ry; ins.add(bl);
      const pil = rb(0.8, 0.26, 0.5, M(0xf4f0e8), 0.12); pil.position.set(x + Math.cos(ry) * 0.75, fy + 0.45, z - Math.sin(ry) * 0.75); pil.rotation.y = ry; ins.add(pil); }
    for (const [n, x, z, ry, s] of [['t14_prop_boule', 0.6, -0.2, 0, 1.6], ['t14_prop_boule', -0.4, 0.6, 1, 1.4], ['t14_prop_baguette', 0.9, 0.9, 0.6, 1.5], ['t14_prop_baguette', -0.8, -0.9, 2.2, 1.5]]) put(n, v3(x, fy + 0.01, z), ry, s, { parent: ins });
    ins.visible = false; home23(ins, false);
    SET.MAP.Nest23 = tn(0, L.nest.floor, -42);
  }

  // ================================================================================================ DON'T TURN SIGNS + THE BANNER + THE TOWN SIGN
  const drawParrotSil = (g, cx, cy, s, col) => { g.fillStyle = col; g.save(); g.translate(cx, cy); g.scale(s, s);   // a white macaw silhouette (side view)
    g.beginPath(); g.ellipse(0, 0, 34, 46, -0.35, 0, 2 * PI); g.fill();                                           // body
    g.beginPath(); g.arc(18, -50, 24, 0, 2 * PI); g.fill();                                                        // head
    g.beginPath(); g.moveTo(36, -58); g.quadraticCurveTo(64, -54, 52, -30); g.lineTo(40, -40); g.closePath(); g.fill();  // hooked beak
    g.beginPath(); g.moveTo(-20, 30); g.lineTo(-62, 110); g.lineTo(-40, 112); g.lineTo(2, 40); g.closePath(); g.fill();   // tail
    g.beginPath(); g.moveTo(-10, -20); g.quadraticCurveTo(-70, -10, -56, 40); g.quadraticCurveTo(-20, 20, 8, 10); g.closePath(); g.fill();  // wing
    g.fillRect(-6, 40, 6, 22); g.fillRect(8, 40, 6, 22); g.restore(); };
  const signTex = ctex(512, 640, (g, w, h) => { g.fillStyle = '#c81e1e'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 18; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 30); g.stroke();
    drawParrotSil(g, 250, 260, 1.75, '#ffffff');
    g.strokeStyle = '#ffffff'; g.lineWidth = 26; g.beginPath(); g.arc(256, 250, 170, 0, 2 * PI); g.stroke();
    g.beginPath(); g.moveTo(256 - 120, 250 - 120); g.lineTo(256 + 120, 250 + 120); g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 92px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("DON'T", 256, 495); g.fillText('TURN', 256, 580); });
  const backM = M(0x8a8e94, { metalness: 0.6, roughness: 0.45 }), poleM = M(0x4a4c50, { metalness: 0.7, roughness: 0.4 });
  const signFaceM = M(0xffffff, { map: signTex, roughness: 0.55 });
  const sign = (x, z, ry, y0 = null) => { const g = new THREE.Group(); g.name = 'dontturn23'; const y = y0 ?? gh23(z) + 0.12; g.position.copy(tn(x, y, z)); g.rotation.y = ry; world.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 3.4, 10), poleM); pole.position.y = 1.7; pole.castShadow = true; g.add(pole);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6), poleM); cap.position.y = 3.42; g.add(cap);
    const board = rb(1.0, 1.25, 0.05, backM, 0.08); board.position.set(0, 2.65, 0.06); g.add(board);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.2), signFaceM); face.position.set(0, 2.65, 0.0885); g.add(face);
    for (const yy of [2.25, 3.05]) { const cl = rb(0.22, 0.08, 0.1, poleM, 0.02); cl.position.set(0, yy, 0.02); g.add(cl); }
    T23.signs.push(g); return g; };
  for (const sx of [-1, 1]) {
    sign(sx * 7.2, 82.2, sx > 0 ? -PI / 2 + 0.6 : PI / 2 - 0.6); sign(sx * 7.2, 89.8, sx > 0 ? -PI / 2 - 0.6 : PI / 2 + 0.6);   // the lane corners
    sign(sx * 7.3, 31.2, sx > 0 ? -0.5 : 0.5); sign(sx * 7.4, 120.0, sx > 0 ? PI - 0.4 : PI + 0.4);                        // hill foot, street foot
    sign(sx * 7.4, -12.6, sx > 0 ? -0.4 : 0.4); sign(sx * 25.4, -15.4, sx > 0 ? -0.6 : 0.6, HS + 0.02); sign(sx * 25.4, -38.6, sx > 0 ? -PI / 2 : PI / 2, HS + 0.02); }
  // THE BANNER "NEVER LOOK BACK" across the street at the hill's foot (both faces printed; the in-world title of line 0)
  { const z = L.banner.z, y = L.banner.y, bt = ctex(1024, 192, (g, w, h) => { g.fillStyle = '#a8141a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4d24a'; g.fillRect(0, 10, w, 8); g.fillRect(0, h - 18, w, 8);
      g.fillStyle = '#fff8e8'; g.font = 'bold 118px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NEVER LOOK BACK', w / 2, h / 2 + 4, w - 60); });
    const bg = new THREE.PlaneGeometry(13.6, 2.4, 24, 1); const Bp = bg.attributes.position; for (let i = 0; i < Bp.count; i++) { const u = Bp.getX(i) / 6.8; Bp.setY(i, Bp.getY(i) - 0.35 * (1 - u * u)); } bg.computeVertexNormals();
    const bmat = M(0xffffff, { map: bt, roughness: 0.85 }), bm = new THREE.Group(); bm.position.copy(tn(0, y, z)); bm.name = 'banner23'; world.add(bm); T23.banner = bm;
    for (const r of [0, PI]) { const f = new THREE.Mesh(bg, bmat); f.rotation.y = r; f.position.z = r ? -0.01 : 0.01; f.castShadow = true; bm.add(f); }   // two faces: the text reads right from both sides
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 9.2, 10), poleM); p.position.copy(tn(sx * 7.3, 4.6, z)); p.castShadow = true; world.add(p);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), M(0xd8c8a0)); rope.rotation.z = PI / 2; rope.position.copy(tn(sx * 7.0, y + 1.05, z)); world.add(rope); } }
  // THE TOWN SIGN (36): a painted wooden billboard at the top of the street, facing south; SET.townSign23(1) shows it
  { const p = L.townSign, y = gh23(p[2]) + 0.12, g = new THREE.Group(); g.name = 'townsign23'; g.position.copy(tn(p[0], y, p[2])); g.rotation.y = 0.35; world.add(g); T23.townSign = g;
    const woodM = M(0xffffff, { map: tex('t21_wood_col.png', 1, 1) });
    const ts = ctex(1024, 576, (c, w, h) => { c.fillStyle = '#f2e6c8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2e6a3a'; c.lineWidth = 22; c.strokeRect(14, 14, w - 28, h - 28);
      c.fillStyle = '#2a2a2a'; c.font = 'bold 74px "DejaVu Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      const lines = ['WHEN THE PARROT', 'CALLS YOUR NAME,', 'TURN AROUND', 'AND WAVE']; lines.forEach((s, k) => { c.fillStyle = k >= 2 ? '#b0161c' : '#2a2a2a'; c.fillText(s, 60, 110 + k * 112, 700); });
      // a painted parrot waving (red body, green wing up, yellow tail)
      c.save(); c.translate(860, 300); c.fillStyle = '#d0261e'; c.beginPath(); c.ellipse(0, 20, 62, 90, -0.2, 0, 2 * PI); c.fill(); c.beginPath(); c.arc(16, -80, 46, 0, 2 * PI); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(36, -80, 20, 26, 0, 0, 2 * PI); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(38, -84, 8, 0, 2 * PI); c.fill();
      c.beginPath(); c.moveTo(56, -94); c.quadraticCurveTo(96, -86, 78, -50); c.lineTo(58, -64); c.closePath(); c.fill();
      c.fillStyle = '#2f9a3a'; c.beginPath(); c.moveTo(-30, -10); c.quadraticCurveTo(-110, -150, -60, -190); c.quadraticCurveTo(-20, -90, 10, -20); c.closePath(); c.fill();
      c.fillStyle = '#f2c21e'; c.beginPath(); c.moveTo(-30, 90); c.lineTo(-70, 230); c.lineTo(-30, 232); c.lineTo(10, 100); c.closePath(); c.fill(); c.restore(); });
    const bd = rb(5.0, 2.9, 0.16, woodM, 0.05); bd.position.y = 2.9; g.add(bd);
    const fc = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.7), M(0xffffff, { map: ts, roughness: 0.7 })); fc.position.set(0, 2.9, 0.083); g.add(fc);
    for (const sx of [-1, 1]) { const po = rb(0.24, 4.6, 0.24, woodM, 0.04); po.position.set(sx * 2.1, 2.3, -0.12); g.add(po); }
    const roof = rb(5.5, 0.14, 0.9, M(0x7a3a2a), 0.03); roof.position.set(0, 4.45, 0.15); roof.rotation.x = 0.25; g.add(roof);
    g.visible = false; home23(g, false); SET.townSign23 = (on = 1) => { g.visible = !!on; }; }

  // ================================================================================================ DRAIN COVERS (closed / ajar / open)
  const coverTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#3a3c40'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#55585e'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 112, 0, 2 * PI); g.stroke(); g.beginPath(); g.arc(128, 128, 70, 0, 2 * PI); g.stroke();
    g.fillStyle = '#0c0c0e'; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = 128 + i * 26, y = 128 + j * 26; if (Math.hypot(i * 26, j * 26) > 92) continue; g.fillRect(x - 9, y - 4, 18, 8); }   // the grid of slots
    g.fillStyle = '#62666c'; g.font = 'bold 22px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.fillText('DRAIN', 128, 40); });
  const coverM = M(0xffffff, { map: coverTex, metalness: 0.55, roughness: 0.5 }), coverEdgeM = M(0x2e3034, { metalness: 0.6, roughness: 0.45 });
  const frameM = M(0x46484c, { metalness: 0.6, roughness: 0.5 }), pitM = M(0xffffff, { map: stoneTex('#3a3634', '#151312', 9, [5, 2]), side: THREE.BackSide, roughness: 1 });
  const C = L.cover;
  const mkCover = (key, z, hole) => { const y = gh23(z) + 0.02, g = new THREE.Group(); g.name = 'cover23_' + key; g.position.copy(tn(0, y, z)); world.add(g);
    const tilt = Math.atan2(gh23(z - 0.5) - gh23(z + 0.5), 1); g.rotation.x = tilt;   // lies on the slope (hill covers)
    const fr = new THREE.Mesh(new THREE.RingGeometry(C.hole, C.frame, 40), frameM); fr.rotation.x = -PI / 2; fr.position.y = 0.012; fr.receiveShadow = true; g.add(fr);
    const lid = new THREE.Group(); lid.name = 'Lid'; g.add(lid);
    const top = new THREE.Mesh(new THREE.CircleGeometry(C.disc, 40), coverM); top.rotation.x = -PI / 2; top.position.y = 0.02; top.receiveShadow = true; lid.add(top);
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(C.disc, C.disc, 0.12, 40, 1, true), coverEdgeM); edge.position.y = -0.04; lid.add(edge);
    for (const m of [fr.material, top.material]) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
    if (hole) { const pit = new THREE.Mesh(new THREE.CylinderGeometry(C.hole, C.hole, C.depth, 28, 1, true), pitM); pit.position.y = -C.depth / 2 + 0.01; g.add(pit);
      const bot = new THREE.Mesh(new THREE.CircleGeometry(C.hole, 28), M(0x080808)); bot.rotation.x = -PI / 2; bot.position.y = -C.depth + 0.02; g.add(bot);
      const lip = new THREE.Mesh(new THREE.CylinderGeometry(C.hole + 0.02, C.hole + 0.02, 0.1, 28, 1, true), frameM); lip.material.side = THREE.DoubleSide; lip.position.y = -0.04; g.add(lip); }
    const rec = { key, z, g, lid, top, hole, state: 0 };
    T23.covers[key] = rec; if (hole) floor(top); home23(lid); return rec; };
  L.covers.forEach(z => mkCover('z' + z, z, true));
  for (const z of [-10, -2, 6, 14, 22]) mkCover('h' + z, z, false);
  // state: 0 closed .. 0.1 AJAR (a slim dark crescent, 0.22 m) .. 1 OPEN (slid fully aside as one block, resting on the cobbles).
  // dir: the slide direction in the town frame (default +x: east). Pure: SET.cover23(z, state, dir).
  SET.cover23 = (z, s = 0, dir = v3(1, 0, 0)) => { const r = T23.covers['z' + z] || T23.covers[z]; if (!r) return null; const u = Math.max(0, Math.min(1, s));
    const d = u <= 0.1 ? u / 0.1 * 0.22 : 0.22 + (u - 0.1) / 0.9 * (2 * C.disc + 0.1 - 0.22);
    r.lid.position.set(dir.x * d, u > 0.1 ? 0.07 * Math.min(1, (u - 0.1) / 0.3) : 0, dir.z * d); r.state = u; return r; };
  SET.coverC23 = z => { const r = T23.covers['z' + z]; return r ? r.g.getWorldPosition(v3()) : null; };

  // ================================================================================================ THE NET (one rigid rope block)
  { const NX = 44, NZ = 28, W = L.net.x[1] - L.net.x[0], D = L.net.z[1] - L.net.z[0];
    const ropeM = M(0x5e6a44, { roughness: 0.95, map: ctex(64, 64, (g, w, h) => { g.fillStyle = '#c8c0a0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a7458'; g.lineWidth = 6; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 32, h); g.stroke(); } }, [1, 6]) });
    const segG = new THREE.CylinderGeometry(0.03, 0.03, 1, 5, 1); segG.translate(0, 0.5, 0);
    const nSeg = (NX + 1) * NZ + (NZ + 1) * NX; const seg = new THREE.InstancedMesh(segG, ropeM, nSeg); seg.name = 'net23_rope'; seg.castShadow = true; seg.frustumCulled = false;
    const knot = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.055, 0), M(0x4a5236), (NX + 1) * (NZ + 1)); knot.name = 'net23_knots'; knot.frustumCulled = false;
    const edgeG = new THREE.CylinderGeometry(0.075, 0.075, 1, 8); edgeG.translate(0, 0.5, 0); const edge = new THREE.InstancedMesh(edgeG, M(0x6a5a3a), 2 * (NX + NZ)); edge.name = 'net23_edge'; edge.frustumCulled = false;
    const floatM = M(0xd85a2a, { roughness: 0.6 }); const floats = new THREE.InstancedMesh(new RoundedBoxGeometry(0.34, 0.22, 0.22, 2, 0.08), floatM, 2 * (NX + NZ)); floats.frustumCulled = false; floats.name = 'net23_floats';
    const net = new THREE.Group(); net.name = 'net23'; world.add(net); net.add(seg, knot, edge, floats); T23.net = net;
    const nodes = []; for (let j = 0; j <= NZ; j++) { nodes.push([]); for (let i = 0; i <= NX; i++) nodes[j].push(v3()); }
    const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), UP = v3(0, 1, 0);
    const setSeg = (im, k, a, b) => { const d = b.clone().sub(a), l = d.length(); _q.setFromUnitVectors(UP, d.normalize()); _m.compose(a, _q, v3(1, l, 1)); im.setMatrixAt(k, _m); };
    // o: c (world centre), ry, sag (m, + = belly DOWN when strung), dome (m, + = the middle raised: draped over the parrot, the edge
    //    on the cobbles), lift (0..1: the SOUTH edge (z+) raised by Daniel: the edge row up to lift * 2.2 m, rising back to the
    //    middle), edgeY (the lifted edge's height above the dome's edge plane, m). One rigid piece: the acts move c / ry / shape only.
    SET.net23 = (o = {}) => { net.visible = o.visible ?? true; const c = o.c || tn(0, L.net.y, (L.net.z[0] + L.net.z[1]) / 2), ry = o.ry ?? 0, cs = Math.cos(ry), sn = Math.sin(ry);
      const sag = o.sag ?? 0, dome = o.dome ?? 0, lift = o.lift ?? 0;
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, w = j / NZ * 2 - 1;
        const bell = (1 - u * u) * (1 - w * w); let y = -sag * bell + dome * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.2)) * Math.max(0, 1 - Math.pow(Math.abs(w), 2.2)), 0.6);
        if (dome > 0) y += dome * 0.08 * (Math.sin(u * 7.3 + w * 3.1) * Math.cos(w * 5.7 - u * 2.2)) * bell;   // lumps where the net lies on wings / back
        if (lift > 0 && w > 0) y += lift * 2.4 * Math.pow(w, 2.0) * (1 - 0.35 * u * u);
        const lx = u * W / 2, lz = w * D / 2; nodes[j][i].set(c.x + lx * cs + lz * sn, c.y + y, c.z - lx * sn + lz * cs); }
      let k = 0; for (let j = 0; j <= NZ; j++) for (let i = 0; i < NX; i++) setSeg(seg, k++, nodes[j][i], nodes[j][i + 1]);
      for (let i = 0; i <= NX; i++) for (let j = 0; j < NZ; j++) setSeg(seg, k++, nodes[j][i], nodes[j + 1][i]);
      let q = 0; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { _m.makeTranslation(nodes[j][i].x, nodes[j][i].y, nodes[j][i].z); knot.setMatrixAt(q++, _m); }
      let e2 = 0, f2 = 0; const ring = []; for (let i = 0; i < NX; i++) ring.push([nodes[0][i], nodes[0][i + 1]]); for (let j = 0; j < NZ; j++) ring.push([nodes[j][NX], nodes[j + 1][NX]]);
      for (let i = NX; i > 0; i--) ring.push([nodes[NZ][i], nodes[NZ][i - 1]]); for (let j = NZ; j > 0; j--) ring.push([nodes[j][0], nodes[j - 1][0]]);
      for (const [a, b] of ring) { setSeg(edge, e2++, a, b); _m.makeTranslation((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.08, (a.z + b.z) / 2); if (f2 % 3) _m.scale(v3(0.001, 0.001, 0.001)); floats.setMatrixAt(f2++, _m); }
      for (const im of [seg, knot, edge, floats]) { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere && im.computeBoundingSphere(); }
      T23.netNodes = nodes; return nodes; };
    SET.net23({ sag: 1.2 }); home23(net);
    // the two rooftop anchor poles + ropes (strung state) on the net houses' front eaves
    for (const sx of [-1, 1]) for (const z of L.net.z) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 8), M(0x6a5030)); p.position.copy(tn(sx * 9.9, L.net.y - 0.2, z)); p.castShadow = true; world.add(p); }
  }

  // ================================================================================================ DANIEL'S BEDROOM (8-9): the upstairs room of his house
  { const h = T23.home; if (h) { const room = h.getObjectByName('RoomL'), sash = h.getObjectByName('SashL'); T23.homeSash = sash; if (sash) home23(sash);
      const win = nodeW(h, 'WinL'), back = nodeW(h, 'RoomL_back'); T23.homeWin = win; T23.homeBack = back; SET.MAP.Win23 = win; SET.MAP.Room23 = back;
      if (win && back) { // dressing: the room spans x win.x - 1.45 .. win.x + 1.6 (world), z from the window wall (win.z) to the back
        // wall (back.z > win.z: the house faces north); nothing in the 1.2 m strip in front of the window (Daniel stands there)
        const fl = back.y + 0.01, zb = back.z, zw = win.z, X = dx => win.x + dx, zm = (zb + zw) / 2;
        put('in_rug', v3(X(0.1), fl, zm + 0.2), 0, 0.7);
        put('nightstand', v3(X(1.1), fl, zb - 0.5), PI, 0.75); put('in_lamp_table', v3(X(1.1), fl + 0.76, zb - 0.5), 0, 0.65);
        put('in_poster', v3(X(1.62), fl + 1.75, zm + 0.3), -PI / 2, 0.85); put('in_poster', v3(X(-1.42), fl + 1.8, zm + 0.4), PI / 2, 0.8);
        put('in_toy_box', v3(X(-0.9), fl, zb - 0.45), PI, 0.55); put('gd_plush_bear', v3(X(-0.9), fl + 0.58, zb - 0.45), PI, 0.5);
        const shelf = rb(1.1, 0.06, 0.28, M(0x8a6040), 0.01); shelf.position.set(X(-1.3), fl + 1.5, zm - 0.3); shelf.rotation.y = PI / 2; world.add(shelf);
        T23.roomBox = new THREE.Box3(v3(X(-1.45), fl, zw), v3(X(1.6), fl + 2.9, zb)); }
      // the room's ceiling lamp is taken out (it hung in front of the over-the-shoulder lens); the table lamp lights the room
      if (room) room.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); if (/^RoomLamp/.test(n.material.name)) n.visible = false; } }); } }

  // ================================================================================================ CREATURES
  T23.PAR = parrot23(E); T23.WORM = worm23(E);

  // ================================================================================================ per-frame: windows glow warm at dusk / sunset
  const LOOKGLOW = { fdusk: 0.95, fsunset: 0.55, fday: 0, froom: 0.4, fnight: 1.2 };
  SET.frame23 = (lookName) => { const k = LOOKGLOW[lookName] ?? 0.6; for (const m of T23.winMats) { if (!m.emissive) continue; m.emissive.set(0xffc27a); m.emissiveIntensity = k; }
    if (T23.shopMat) T23.shopMat.emissiveIntensity = 0.35 + 0.5 * k; };
  if (SET.desatWorld) SET.desatWorld(new Set([T23.PAR.root, T23.WORM.root]));
  return T23;

  function home23(o, vis) { (T23.home0 = T23.home0 || []).push({ o, p: o.position.clone(), q: o.quaternion.clone(), v: vis ?? o.visible }); return o; }
}
