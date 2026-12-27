// s15 "Never Stop Running" - THE WORLD (web/story/m15/world15.js). WORLD part.
// buildWorld15(E, ST, MOT, o) -> W (also ST.W15). Everything that moves is a pure function of story time t (motion15):
//   LAND       road15 buildLand (photo-grass hills, the dirt road with ruts + frayed edges, trees, verges, fences) + the FARM
//              DRESSING along the route (farmsteads: a well, hay bales, barrels, crates, a washline, a cart, a gate; a finger
//              post at the valley floor; a hand-painted DON'T STOP board; boulders on the steepest hill), all on the ground.
//   HOUSES     HOUSES15 (6 distinct houses): A1 t12_cabin_a (Dad's, the long bar), B1 t15_cottage_c, A2 t15_cottage_a,
//              B2 t12_cabin_b, A3 t15_cottage_b (THE LAST HOUSE), B3 t15_cottage_d (the bakery). Each on the t15_wagon
//              undercarriage (t15_wagon_dad under A1) + four t15_wheel turning by distance / radius, pitched / rolled to the ground
//              under its wheels; dressed (wall-mounted by raycast on the house itself, so nothing floats or sinks): a laundry
//              line on the outer side wall, pans by the door, potted plants, a rocker on A3's porch, roof crawl boards along the
//              ridges of A2 / A3 (Daniel's roof run), a ladder at A3's (and A2's) back wall up to the roof edge.
//              W.roofY(id, lz, lx) = the roof surface height in the house frame (deck = 0 is the deck top); W.roofPoint(id, t, lz,
//              lx) its world point; W.ladder(id) the ladder foot / top (house frame).
//   CART       the baker's bread cart (t15_breadcart + two t15_wheel 0.55 turning), loaves in its baskets, behind the bakery
//              (CART15); W.cart.handles(t) = the push-handle grips (world) for the baker's hands.
//   ROCK       the rock Daniel's foot hits on line 14 (t15_rock, half buried in the road at W.rock.s / x).
//   SETTLED    line 41 ("Now our houses don't have wheels"): W.update(t, { settled: 1 }) shows the same six houses set down on
//              t15_footing plinths along both sides of the road on the crest meadow (facing the street), no wheels, no push bars;
//              their wheels leaning on the side walls and stacked leaning in a row at the back, flower beds, fences, a washline, benches, the well,
//              the bread cart parked at the bakery.
// Formation (HOUSES15, replaces motion15 FORM.houses for whoever uses world15; FORM itself is not changed): lane A as FORM
// (A1 0, A2 -12.6, A3 -23.8 at x -3.9: the roof run); lane B moved up to make room for a sixth house: B1 -1.5 (beside A1, its
// front 1.5 behind Dad's), B2 -12.5, B3 -23.5, and 0.2 further out (x +4.6, FORM 4.4): the inner wheels of the two lanes run
// side by side (A at x +0.02, B at +0.68: 0.28 between the tyres; their hub caps face their own decks, so nothing crosses);
// 11 u apart along the road (house 7.6 + bar 1.2 + pushers + 0.8 margin, the late-brake bunching included); the BREAD CART at
// -32 (lane B): the baker is the very last of the town, at the edge of the cloud's rolling base dust (~o -34), where he throws
// the bread into the cloud at night (line 12).
import { RW, FORM, HOUSE, roadAt, ground, uOfS, sOfU, lateral } from './motion15.js';
import { buildLand } from './road15.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const W15_OWN = ['t15_wagon', 't15_wagon_dad', 't15_wheel', 't15_ladder', 't15_rock', 't15_footing', 't15_breadcart', 't15_laundry',
  't15_pans', 't15_roofboard', 't15_haybales', 't15_signboard', 't15_cottage_a', 't15_cottage_b', 't15_cottage_c', 't15_cottage_d'];
// library GLBs used here (already in sets.js ASSETS): t12_cabin_a / b, t12_well, t12_washline, t12_cart, bt2_barrels, st_crates,
// st_picket_fence, st_gate, st_bench_park, t14_town_rocker, t14_town_pots, t14_town_pot, t14_town_flowerbed, t14_town_signpost,
// t14_prop_loaf / loaf_b / boule / baguette, fs_picnic_table, t14_town_lantern
const LOADED = {};
await Promise.all(W15_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('world15: no ' + n); } }));

export const HOUSES15 = [
  { id: 'A1', o: 0, x: -3.9, model: 't12_cabin_a', lag: 0, dad: true, gear: { pots: 1 } },
  { id: 'B1', o: -1.5, x: 4.6, model: 't15_cottage_c', lag: 0.25, gear: { laundry: -1, pans: [['x', 1, 1.8, 1.5], ['x', 1, 1.4, 1.5]] } },
  { id: 'A2', o: -12.6, x: -3.9, model: 't15_cottage_a', lag: 0.5, roofRun: true, gear: { laundry: 1, pots: 1 } },
  { id: 'B2', o: -12.5, x: 4.6, model: 't12_cabin_b', lag: 0.45, gear: { laundry: -1 } },
  { id: 'A3', o: -23.8, x: -3.9, model: 't15_cottage_b', lag: 0.9, last: true, roofRun: true, gear: { laundry: 1, rocker: 1 } },
  { id: 'B3', o: -23.5, x: 4.6, model: 't15_cottage_d', lag: 0.6, bakery: true, gear: { pans: [['z', -1, 1.6, 1.5], ['z', -1, -1.6, 1.5], ['z', -1, 0, 2.0]] } },
];
export const CART15 = { o: -32.0, x: 4.6, lag: 0.7 };
const H = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

export function buildWorld15(E, ST, MOT, o = {}) {
  const { THREE, v3, PI, world, SET, place } = E;
  Object.assign(E.G, LOADED);
  const has = n => !!E.G[n];
  const land = o.land === false ? null : buildLand(E, ST, o.land || {});
  const G = new THREE.Group(); G.name = 'world15'; world.add(G);
  const WR = 1.2, WX = HOUSE.W / 2 + 0.42, WY = 2.55, DECK = 1.45;
  const rc = new THREE.Raycaster();
  const castOn = (obj, from, dir, far = 30) => { rc.set(from, dir); rc.far = far; const h = rc.intersectObject(obj, true).find(q => q.object.isMesh); return h || null; };
  // ---------------------------------------------------------------------------------------------------- the houses
  const houses = HOUSES15.map(h => {
    const g = new THREE.Group(); g.name = 'house_' + h.id; G.add(g);
    const rig = new THREE.Group(); rig.name = 'rig'; g.add(rig);                  // everything that goes when the wheels go
    const wag = place(h.dad ? 't15_wagon_dad' : 't15_wagon', v3(0, 0, 0), 0, 1, null, { parent: rig, shadow: true });
    const cab = place(h.model, v3(0, 0, 0), 0, 1, null, { parent: g, shadow: true }); cab.name = 'cab_' + h.id;
    cab.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(cab), sz = b.getSize(v3(0, 0, 0)), c = b.getCenter(v3(0, 0, 0));
    const s = Math.min((HOUSE.W - 0.3) / sz.x, (HOUSE.L - 0.3) / sz.z, 1.0);
    cab.scale.setScalar(s); cab.position.set(-c.x * s, DECK - b.min.y * s, -c.z * s); cab.updateMatrixWorld(true);
    g.updateMatrixWorld(true);
    // the roof height field in the house frame (y over the deck top), sampled by rays from above
    const NXr = 17, NZr = 41, X0 = -3.5, Z0 = -4.0, DXr = 7 / (NXr - 1), DZr = 8 / (NZr - 1), RF = new Float32Array(NXr * NZr);
    for (let i = 0; i < NXr; i++) for (let j = 0; j < NZr; j++) { const hit = castOn(cab, v3(X0 + i * DXr, 40, Z0 + j * DZr), v3(0, -1, 0), 60);
      RF[i * NZr + j] = hit ? hit.point.y - DECK : -1; }
    const roofY = (lz, lx = 0) => { const fi = Math.max(0, Math.min(NXr - 1.001, (lx - X0) / DXr)), fj = Math.max(0, Math.min(NZr - 1.001, (lz - Z0) / DZr));
      const i = Math.floor(fi), j = Math.floor(fj), a = fi - i, bb = fj - j, q = (ii, jj) => RF[ii * NZr + jj];
      return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - bb) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * bb; };
    // a wall point by a horizontal ray toward the house from outside: returns { p, n } in the house frame (or null)
    const wallAt = (side, along, y, axis) => {   // axis 'x': side = +1 (local +X wall), along = z; axis 'z': side = +1 (front)
      const from = axis === 'x' ? v3(side * 8, y, along) : v3(along, y, side * 8), dir = axis === 'x' ? v3(-side, 0, 0) : v3(0, 0, -side);
      const hit = castOn(cab, from, dir, 9); if (!hit) return null; const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      return { p: hit.point.clone(), n, object: hit.object }; };
    const back = wallAt(-1, -2.0, DECK + 1.2, 'z');
    const H1 = { ...h, g, rig, wag, cab, sc: s, top: DECK + sz.y * s, roofY, wallAt, gear: [], boards: [], wheels: [] };
    // ---- the ladder at the back wall (x -2.0 in the house frame: right of the door side as seen from the back), to the roof edge
    if (h.roofRun || h.last) {
      const lx = h.id === 'A3' ? -1.5 : -1.6, bw = wallAt(-1, lx, DECK + 1.0, 'z'), wz = bw ? bw.p.z : -HOUSE.L / 2 + 0.2;
      // the roof edge over the back wall at lx (the lowest roof point behind the wall line)
      let ey = 0; for (let z = wz - 0.6; z < wz + 0.8; z += 0.1) ey = Math.max(ey, roofY(z, lx) > 0 && z < wz + 0.5 ? roofY(z, lx) : 0);
      const eaveY = roofY(wz + 0.35, lx) > 0 ? roofY(wz + 0.35, lx) : ey;
      const topY = DECK + eaveY + 0.45, hgt = topY - DECK, sy = hgt / 4.25;
      const lad = place('t15_ladder', v3(lx, DECK, wz - 0.64 - 0.06), 0, 1, null, { parent: rig, shadow: true }); lad.scale.set(1, sy, 1);
      H1.lad = { foot: v3(lx, DECK, wz - 0.7), top: v3(lx, topY, wz - 0.06), obj: lad };
    }
    // ---- crawl boards along the ridge (the roof run): find the ridge line (max roof y along z at x 0), lay boards on it
    if (h.roofRun) {
      let ymax = 0; for (let z = -3.9; z < 3.9; z += 0.05) ymax = Math.max(ymax, roofY(z, 0));
      let zA = null, zB = null; for (let z = -3.9; z < 3.9; z += 0.05) if (roofY(z, 0) > ymax - 0.3) { if (zA === null) zA = z; zB = z; }
      if (zA !== null) {
        const yA = roofY(zA + 0.25, 0), yB = roofY(zB - 0.25, 0), len = zB - zA - 0.3;
        const bd = place('t15_roofboard', v3(0, DECK + (yA + yB) / 2 + 0.02, (zA + zB) / 2), 0, 1, null, { parent: rig, shadow: true });
        bd.scale.set(1, 1, len / 4.27); bd.rotation.x = Math.atan2(yA - yB, len);
        H1.boards.push(bd); H1.ridge = { z0: zA + 0.2, z1: zB - 0.2, y0: yA, y1: yB };
      }
    }
    // ---- dressing (on the house itself; wall points by raycast)
    const gr = h.gear || {};
    if (gr.laundry && has('t15_laundry')) {   // the outer side wall: +1 = local +X (the traveller's left)
      const ly = DECK + 2.7; let done = false;
      for (const zz of [2.4, 2.1, 1.8, 1.5]) {
        const hits = [-zz, 0, zz].map(z => wallAt(gr.laundry, z, ly, 'x')).filter(Boolean);
        if (hits.length < 3 || Math.max(...hits.map(q => q.p.x)) - Math.min(...hits.map(q => q.p.x)) > 0.25) continue;
        const wx = gr.laundry > 0 ? Math.max(...hits.map(q => q.p.x)) : Math.min(...hits.map(q => q.p.x));
        const L = place('t15_laundry', v3(wx, ly, 0), gr.laundry > 0 ? PI / 2 : -PI / 2, 1, null, { parent: g, shadow: true });
        L.scale.x = Math.min(1, (2 * zz + 0.5) / 6.5); H1.gear.push({ kind: 'laundry', obj: L, ph: H(h.o, 3) * 6 }); done = true; break; }
      if (!done) console.warn('world15: no flat side wall for laundry on', h.id);
    }
    if (gr.pans && has('t15_pans')) {   // candidates [axis 'z' (front +1 / back -1) | 'x' (left +1 / right -1), side, along, height over the deck]
      let ok = false;
      for (const [ax, fb, px, py] of gr.pans) { const w = wallAt(fb, px, DECK + py, ax), w2 = wallAt(fb, px + 0.6, DECK + py - 0.4, ax), w3 = wallAt(fb, px - 0.6, DECK + py - 0.4, ax);
        const k = ax === 'z' ? 'z' : 'x';
        if (!w || !w2 || !w3 || Math.abs(w.n[k]) < 0.9 || Math.abs(w2.p[k] - w.p[k]) > 0.08 || Math.abs(w3.p[k] - w.p[k]) > 0.08) continue;
        if ([w, w2, w3].some(q => /Window|Glass|Shutter|Louver|Trim/i.test(q.object?.material?.name || ''))) continue;
        const pos = w.p.clone(); pos[k] += fb * 0.01; const ry = ax === 'z' ? (fb > 0 ? 0 : PI) : (fb > 0 ? PI / 2 : -PI / 2);
        const P2 = place('t15_pans', pos, ry, 1, null, { parent: g, shadow: true }); H1.gear.push({ kind: 'pans', obj: P2, ph: H(h.o, 5) * 6 }); ok = true; break; }
      if (!ok) console.warn('world15: no wall for pans on', h.id);
    }
    if (gr.rocker && has('t14_town_rocker')) {   // on the porch floor (A3's porch: find the floor by a ray down at the porch)
      const hit = castOn(cab, v3(-1.2, DECK + 1.6, 2.55), v3(0, -1, 0), 4);
      if (hit && hit.point.y < DECK + 0.6) { const R = place('t14_town_rocker', v3(-1.2, hit.point.y, 2.5), 0.15, 0.65, null, { parent: g, shadow: true }); H1.gear.push({ kind: 'rocker', obj: R, ph: 0 }); H1.porch = { x: -1.2, y: hit.point.y, z: 2.5 }; }
      else console.warn('world15: no porch floor on', h.id, hit && hit.point.y);
    }
    if (gr.pots && has('t14_town_pot')) {   // pots on the stoop either side of the door (a ray down finds the stoop floor)
      for (const px of (h.dad ? [-1.2, 1.2] : [-1.75, 0.35])) { let hit = null, pz = 0;
        for (let z = 3.9; z > 1.5 && !hit; z -= 0.1) { const q = castOn(cab, v3(px, DECK + 1.0, z), v3(0, -1, 0), 2); if (q && q.point.y < DECK + 0.5 && q.point.y > DECK - 0.01) { hit = q; pz = z - 0.25; } }
        if (hit) H1.gear.push({ kind: 'pot', obj: place('t14_town_pot', v3(px, hit.point.y, pz), H(px, 2) * 6, 0.62, null, { parent: g, shadow: true }) });
        else console.warn('world15: no stoop for a pot on', h.id, px); }
    }
    // ---- the wheels
    // hub caps: the outer wheel's cap faces out of the road, the inner wheel's cap faces its own deck (the two lanes' inner wheels
    // run 0.28 apart: no cap may stick into the other lane's wheel); local +X = the traveller's left: lane A (x < 0) all caps +X,
    // lane B all caps -X
    for (const wz of [-WY, WY]) for (const wx of [-WX, WX]) { const w = place('t15_wheel', v3(wx, WR, wz), 0, 1, null, { parent: rig, shadow: true }); if (h.x > 0) w.rotation.y = PI; H1.wheels.push(w); }
    return H1;
  });
  // ---------------------------------------------------------------------------------------------------- the bread cart
  const cart = (() => {
    const g = new THREE.Group(); g.name = 'breadcart'; G.add(g);
    place('t15_breadcart', v3(0, 0, 0), 0, 1, null, { parent: g, shadow: true });
    const CR = 0.66, wheels = [];
    for (const wx of [-1.06, 1.06]) { const w = place('t15_wheel', v3(wx, CR, -0.15), 0, 0.55, null, { parent: g, shadow: true }); if (wx < 0) w.rotation.y = PI; wheels.push(w); }
    // loaves in the three baskets (tops at y 1.26, basket centres z 0.85 / 0 / -0.85, radius ~0.5 x 0.6)
    const breads = ['t14_prop_loaf', 't14_prop_boule', 't14_prop_loaf_b', 't14_prop_baguette'].filter(has);
    const sizeOf = n => { const ob = E.G[n].scene; ob.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(ob); return bb.getSize(v3(0, 0, 0)); };
    let k = 0;
    for (const bz of [0.85, 0, -0.85]) for (const [dx, dz, up] of [[-0.22, -0.12, 0], [0.2, 0.1, 0], [0.0, 0.0, 1], [-0.1, 0.22, 0]]) {
      const n = breads[(k++) % breads.length]; if (!n) break; const sz = sizeOf(n), sc = 0.42 / Math.max(sz.x, sz.z);
      const ob = place(n, v3(dx, 1.0 + 0.2 + up * 0.13, bz + dz), H(k, 9) * 6, sc, null, { parent: g, shadow: false });
      ob.rotation.z = (H(k, 4) - 0.5) * 0.35; }
    return { g, wheels, CR, s: 0 };
  })();
  // ---------------------------------------------------------------------------------------------------- the rock (line 14)
  // default: the left road edge (x -9.4, just outside lane A's outer wheel line: the lane-A side runners' path) beside A3's
  // front at the trip time; the acts move it to Daniel's foot with W.placeRock(s, x) (it must stay off the wheel lines and decks)
  const K = MOT.K;
  const rock = { obj: place('t15_rock', v3(0, 0, 0), 0, 1, null, { parent: G, shadow: true }), s: 0, x: 0, top: 0, r: 0.9 };
  const placeRock = (s, x) => { const r = roadAt(s, x); rock.obj.position.set(r.x, ground(r.x, r.z) - 0.06, r.z); rock.obj.rotation.y = r.ry + 0.4; Object.assign(rock, { s, x, top: ground(r.x, r.z) + 0.6 }); return rock; };
  placeRock(o.rockS ?? (MOT.sTown(K.trip) - 20 + 0.45), o.rockX ?? -9.4);
  // ---------------------------------------------------------------------------------------------------- farm dressing on the verges
  const farm = new THREE.Group(); farm.name = 'farm15'; G.add(farm);
  const atRoad = (u, d) => roadAt(sOfU(u), d);
  const put = (n, u, d, rot = 0, sc = 1, oo = {}) => { if (!has(n)) return null; const r = atRoad(u, d);
    const ob = place(n, v3(r.x, ground(r.x, r.z) + (oo.dy || 0), r.z), r.ry + rot, sc, null, { parent: farm, shadow: oo.shadow ?? true }); return ob; };
  // farmstead 1 (right of the road on the first flat, behind the picket fence at u 60-110)
  put('t15_haybales', 78, 15.5, 0.4); put('t15_haybales', 96, 14.8, -0.7, 0.9); put('t12_well', 88, 15.5, PI / 2);
  put('bt2_barrels', 70, 14.2, 0.3); put('st_crates', 72, 15.6, -0.4); put('t12_washline', 104, 15.2, PI / 2 + 0.1); put('t12_cart', 84, 13.2, -PI / 2 + 0.3);
  // the hand-painted DON'T STOP board on the left verge (the hook road), and another before the hill
  put('t15_signboard', 22, -11.2, PI * 0.82); put('t15_signboard', 222, 11.4, -PI * 0.82);
  // farmstead 2 (left, u 150-200 fence), a finger post at the valley floor
  put('t15_haybales', 162, -15.2, 1.1); put('t15_haybales', 178, -14.6, 0.2, 1.1); put('st_crates', 170, -13.8, 0.9); put('bt2_barrels', 186, -13.6, -0.5);
  put('t14_town_signpost', 238, -10.6, PI / 2 + 0.3); put('t14_town_signpost', 18, 10.8, -PI / 2 - 0.2);
  // boulders on the steepest hill (big t15_rock), a few on the meadows (never on the road corridor)
  for (const [u, d, sc, rot] of [[256, -12.5, 2.4, 0.3], [268, 13.2, 2.0, 1.4], [281, -14.0, 2.8, 2.2], [296, 12.6, 1.8, 0.7], [305, -12.2, 1.5, 2.9], [318, 14.4, 2.6, 1.9], [40, 13.8, 1.6, 0.2], [130, -13.4, 2.0, 1.1], [205, 12.8, 1.7, 2.6]])
    put('t15_rock', u, d, rot, sc, { dy: -0.12 * sc });
  // ---------------------------------------------------------------------------------------------------- the settled village (line 41)
  const vil = new THREE.Group(); vil.name = 'village15_settled'; vil.visible = false; G.add(vil);
  const SET15 = [];   // per house: { g pose (pos, ry), footing }
  { const slots = [['A1', 378, -12.4], ['B1', 382, 12.4], ['A2', 391, -12.4], ['B2', 395, 12.4], ['A3', 404, -12.4], ['B3', 408, 12.4]];
    for (const [id, u, d] of slots) {
      const h = houses.find(q => q.id === id), r = atRoad(u, d), c = atRoad(u, 0), dir = v3(c.x - r.x, 0, c.z - r.z).normalize(), ry = Math.atan2(dir.x, dir.z);
      // the footing sits level, sunk to the lowest ground under its corners
      const right = v3(dir.z, 0, -dir.x); let gmin = 1e9, gmax = -1e9;
      for (const [a, bq] of [[-3.9, -4.3], [3.9, -4.3], [-3.9, 4.3], [3.9, 4.3], [0, 0]]) { const px = r.x + right.x * a + dir.x * bq, pz = r.z + right.z * a + dir.z * bq; const gy = ground(px, pz); gmin = Math.min(gmin, gy); gmax = Math.max(gmax, gy); }
      const y0 = gmin - 0.12, fh = 0.92;
      const ft = place('t15_footing', v3(r.x, y0, r.z), ry, 1, null, { parent: vil, shadow: true });
      SET15.push({ id, pos: v3(r.x, y0 + fh - DECK, r.z), ry, dir, right, y0, top: y0 + fh, gmax, s: sOfU(u), d });
      // garden: wheels leaning on the side wall, a wheel table, flower beds, a fence, pots, a bench
      const at = (a, bq, y = null) => { const px = r.x + right.x * a + dir.x * bq, pz = r.z + right.z * a + dir.z * bq; return v3(px, y ?? ground(px, pz), pz); };
      const side = H(u, 1) < 0.5 ? 1 : -1;
      for (const k of [0, 1]) {   // two wheels leaning on the side wall, their tops on the wall (lean 0.27 rad)
        const p = at(side * (HOUSE.W / 2 + 0.25 + 0.42), -1.5 + k * 2.7), pv = new THREE.Group(); pv.position.copy(p); pv.rotation.y = ry; vil.add(pv);
        const lean = new THREE.Group(); lean.rotation.z = side * 0.27; pv.add(lean);
        const w = place('t15_wheel', v3(0, WR, 0), 0, 1, null, { parent: lean, shadow: true }); w.rotation.x = k * 0.9 + H(u, k); }
      { // three spare wheels stacked leaning one on the next against the back wall (the first one against the footing / wall)
        for (let k = 0; k < 3; k++) { const p = at(-side * 1.7, -(HOUSE.L / 2 + 0.75 + k * 0.72)), pv = new THREE.Group(); pv.position.copy(p); pv.rotation.y = ry + PI / 2; vil.add(pv);
          const lean = new THREE.Group(); lean.rotation.z = 0.36; pv.add(lean);
          const w = place('t15_wheel', v3(0, WR, 0), 0, 1, null, { parent: lean, shadow: true }); w.rotation.x = H(u, k + 3) * 6; } }
      if (has('t14_town_flowerbed')) for (const a of [-2.2, 2.2]) { const p = at(a, -(HOUSE.L / 2 + 1.25)); place('t14_town_flowerbed', p, ry, 1, null, { parent: vil, shadow: true }); }
      if (has('t14_town_pots')) { const p = at(side * 1.6, -(HOUSE.L / 2 + 0.75)); place('t14_town_pots', p, ry, 0.8, null, { parent: vil, shadow: true }); }
      if (has('st_picket_fence')) for (const a of [-3.4, 3.4]) { const p = at(a, -(HOUSE.L / 2 + 2.6)); place('st_picket_fence', p, ry + PI / 2, 1, null, { parent: vil, shadow: true, sx: 0.75 }); }
    }
    const P = (n, u, d, rot = 0, sc = 1) => { if (!has(n)) return; const r = atRoad(u, d); place(n, v3(r.x, ground(r.x, r.z), r.z), r.ry + rot, sc, null, { parent: vil, shadow: true }); };
    P('t12_well', 386.5, 13.0, PI / 2); P('st_bench_park', 398.5, -11.6, PI / 2); P('fs_picnic_table', 386.5, -12.8, 0.2); P('t12_washline', 399.0, 13.4, PI / 2);
    P('t14_town_signpost', 372.5, -10.2, PI / 2); P('t14_town_lantern', 414, 10.6, 0); P('t14_town_lantern', 414, -10.6, 0); P('t15_haybales', 418, 15.5, 0.5);
  }
  const cartPark = { r: atRoad(412.5, 9.4) };
  // ---------------------------------------------------------------------------------------------------- frame helpers + update
  const _m = new THREE.Matrix4(), Xv = v3(0, 0, 0), Yv = v3(0, 0, 0), Zv = v3(0, 0, 0);
  const frameAt = (s, x, hy = WY, hx = WX) => {
    const f = roadAt(s + hy, x), b = roadAt(s - hy, x), l = roadAt(s, x - hx), r = roadAt(s, x + hx), m = roadAt(s, x);
    Zv.set(f.x - b.x, f.y - b.y, f.z - b.z).normalize(); Xv.set(l.x - r.x, l.y - r.y, l.z - r.z).normalize();
    Yv.crossVectors(Zv, Xv).normalize(); Xv.crossVectors(Yv, Zv).normalize();
    const y = (f.y + b.y + l.y + r.y) / 4; return { pos: v3(m.x, y, m.z), X: Xv.clone(), Y: Yv.clone(), Z: Zv.clone(), r: m };
  };
  const sOf = (oo, lag, t) => MOT.sTown(t) + oo + MOT.bunch(t, lag || 0);
  const W = { group: G, land, houses, cart, rock, placeRock, farm, village: vil, frameAt, sOf, HOUSES15, CART15,
    houseFrame(id, t) { const h = houses.find(q => q.id === id); return frameAt(sOf(h.o, h.lag, t), h.x); },
    roofY(id, lz, lx = 0) { return houses.find(q => q.id === id).roofY(lz, lx); },
    roofPoint(id, t, lz, lx = 0) { const h = houses.find(q => q.id === id); W.update(t, { only: id }); h.g.updateMatrixWorld(true); return h.g.localToWorld(v3(lx, DECK + h.roofY(lz, lx), lz)); },
    ladder(id) { return houses.find(q => q.id === id).lad; },
    settled: false,
    update(t, uo = {}) {
      const settled = uo.only ? W.settled : !!uo.settled; if (!uo.only) { W.settled = settled; vil.visible = settled; }
      for (const h of houses) {
        if (uo.only && h.id !== uo.only) continue;
        h.rig.visible = !settled;
        if (settled) {   // set down on its footing (level, facing the street); h.F / h.s stay valid frames (the convoy's pushers must
          // not be drawn on line 41: CV.update(t, { hideCrowd: true }) or the acts' own staging)
          const P = SET15.find(q => q.id === h.id); h.g.position.copy(P.pos); h.g.quaternion.setFromEuler(new THREE.Euler(0, P.ry, 0));
          h.F = { pos: P.pos.clone(), X: v3(Math.cos(P.ry), 0, -Math.sin(P.ry)), Y: v3(0, 1, 0), Z: P.dir.clone(), r: roadAt(P.s, P.d) }; h.s = P.s; continue; }
        const s = sOf(h.o, h.lag, t), F = frameAt(s, h.x);
        _m.makeBasis(F.X, F.Y, F.Z); h.g.quaternion.setFromRotationMatrix(_m); h.g.position.copy(F.pos); h.F = F; h.s = s;
        for (const w of h.wheels) w.rotation.x = s / WR;   // Euler XYZ: Rx is applied last (parent frame), so a flipped wheel (y PI) rolls the same way: top forward
        // the hanging dressing sways with the ride (a pure function of t and the speed)
        const v = MOT.vTown(t);
        for (const q of h.gear) if (q.kind === 'laundry' || q.kind === 'pans') q.obj.rotation.x = (q.kind === 'laundry' ? -0.12 : -0.06) * Math.min(1, v / 5.5) + 0.05 * Math.sin(t * 2.3 + q.ph) * Math.min(1, v / 2);
      }
      if (uo.only) return W;
      // the cart: on its two wheels + the leg / the baker's hands (level along the road slope), wheels turning
      if (settled) { const r = cartPark.r; cart.g.position.set(r.x, ground(r.x, r.z), r.z); cart.g.quaternion.setFromEuler(new THREE.Euler(0, r.ry + 0.25, 0)); }
      else { const s = sOf(CART15.o, CART15.lag, t), F = frameAt(s, CART15.x, 1.3, 1.06); cart.s = s;
        _m.makeBasis(F.X, F.Y, F.Z); cart.g.quaternion.setFromRotationMatrix(_m); cart.g.position.copy(F.pos);
        for (const w of cart.wheels) w.rotation.x = s / cart.CR; }
      rock.obj.visible = !settled && uo.rock !== false;
      return W;
    },
  };
  W.cart.handles = t => { W.update(t); cart.g.updateMatrixWorld(true); return [-0.65, 0.65].map(x => cart.g.localToWorld(v3(x, 1.03, -2.5))); };
  ST.W15 = W; SET.world15 = W;
  return W;
}
