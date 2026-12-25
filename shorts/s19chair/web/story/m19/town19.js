// s19 "Never Sit Down" - THE TOWN + THE SQUARE (web/story/m19/town19.js). DESIGN part block-in at the FINAL coordinates
// (docs/STAGING.md "1. Layout"): Main Street with our house (porch + THE PORCH SWING on its chains), the two rows of pastel
// houses, the bakery's shop front, and THE TOWN SQUARE at the east end of Main Street (cobblestones, THE BIG CHAIR in the
// middle facing west down Main Street, the town STAGE with the squeaky plank, the sign, four streets entering from W / E / N / S,
// lamp posts, houses all round whose windows light up at night). Static except the props a shot poses (rigs: the chairs part).
//
// FRAME: local town coords around SET.MAP.Town = T0 = world (0, 0, -400); SET.tw(x, y, z) -> world v3. x EAST, y up, z SOUTH.
// HOUSE SCALE: every house x 1.3 (an R6 adult is 2.72 m: the #17 houses' 2.2 m doors and 2.4 m porch headroom were too small;
// at x 1.3 Dad + his hat (2.97) clear our porch ceiling (3.10 above the deck) and the doors).
// Ground heights (registered with SET.addFloor so SET.gy / SET.groundFeet stand everyone ON them): grass 0, asphalt 0.012,
// sidewalks 0.12 (raised, kerb faces), THE SQUARE's cobbles 0.02 (a pedestrian plaza at road level: the walks step down 10 cm
// onto it, the streets run straight in: the chairs roll in level), our porch deck 0.585 + its 2 steps.
//   MAIN STREET (asphalt) x -80 .. 76, z -4 .. 4 | walks z -6.6 .. -4 and 4 .. 6.6 | fences z -7.3 / +7.3
//   NORTH ROW houses at z -18 (front +Z), x -60 .. 60 every 12: OUR HOUSE x 36 (t17_house_e x 1.3: door x 38.0, porch deck
//     z -13.45 .. -11.11 at y 0.585, steps x 34.0 .. 38.0 (centre 36) down to z -10.0, THE SWING hung at the porch's west end)
//   SOUTH ROW houses at z +18 (front -Z), x -60 .. 60 every 12; THE BAKERY's shop front (t17_bakery x 1.3) at x 48 (south row)
//   THE SQUARE x 76 .. 124, z -24 .. 24 (cobbles); EAST ST x 124 .. 180 (z -4 .. 4); NORTH ST z -24 .. -90 (x 96 .. 104);
//     SOUTH ST z 24 .. 90 (x 96 .. 104); every street has walks; houses face the square on all 4 sides.
//   THE BIG CHAIR at (108, 0.02, 0) facing WEST (-X, down Main Street): front edge x 105.2, feet at x 105.75 / 110.25, z +-2.65
//   THE TRAP circle centre (99, 0.02, 0) (in front of the chair), radius 9 -> 1.4
//   THE STAGE at (92, 0.02, -15) facing SOUTH (+Z): deck 87 .. 97 x -17.3 .. -12.7, top 0.82; stairs x 88.6 (front left);
//     THE SQUEAKY PLANK at x 92.15 (MAP.Squeak)
//   THE SIGN at (100.5, 0.02, 7.6) facing south-west (toward Main Street)
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const T19_OWN = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d', 't17_house_e', 't17_bakery', 't19_porch_swing', 't19_big_chair', 't19_sign', 't19_stage',
  't19_stool_bakery', 't19_stool_hero', 't19_school_chair'];
const LOADED = {};
await Promise.all(T19_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('town19: no ' + n); } }));

export const HS = 1.3;                                  // the house scale
export const LAYOUT19 = {
  ours: { x: 36, z: -18 }, rowN: -18, rowS: 18, lots: [-60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60],
  square: { x0: 76, x1: 124, z0: -24, z1: 24, y: 0.02 }, bigChair: { x: 108, z: 0, yaw: -Math.PI / 2 }, trap: { x: 99, z: 0, r0: 9, r1: 1.4 },
  stage: { x: 92, z: -15, yaw: 0 }, sign: { x: 100.5, z: 7.6, yaw: -Math.PI / 2 - 0.55 },
  swing: { x: 33.4, z: -12.7 },                         // the porch swing's deck spot (hung), facing +Z
};

export function town19(E, ST = {}) {
  const { THREE, PI, v3, world, SET, place } = E;
  Object.assign(E.G, LOADED);
  const MAP = SET.MAP, T0 = MAP.Town = v3(0, 0, -400);
  const tw = SET.tw = (x, y, z) => v3(T0.x + x, T0.y + y, T0.z + z);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
  const tx = (f, r) => E.tex('../textures/' + f, r, r);
  const G = new THREE.Group(); G.name = 'Town19'; G.position.copy(T0); world.add(G); G.updateMatrixWorld(true);
  const hash = E.hash;
  const regFloor = m => { if (SET.addFloor) SET.addFloor(m); else { m.updateMatrixWorld(true); (SET.FLOORS = SET.FLOORS || []).push({ m, box: new THREE.Box3().setFromObject(m) }); } return m; };
  // raised floors (porch deck + steps, the stage) go FIRST in SET.FLOORS: SET.gy takes the first floor whose box holds (x, z)
  // and casts down from that box's top + 0.5, so the cobbles / walks under the stage would win otherwise
  const regTop = m => { m.updateMatrixWorld(true); SET.FLOORS = SET.FLOORS || []; SET.FLOORS.unshift({ m, box: new THREE.Box3().setFromObject(m) }); return m; };
  // ------------------------------------------------------------------------------------------- ground (tessellated planes, no overlaps)
  const plane = (x0, x1, z0, z1, y, mat, name = 'g') => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), g = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w / 4)), Math.max(1, Math.ceil(d / 4)));
    g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i), -P.getZ(i)); U.needsUpdate = true; }
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = name; G.add(m); return m; };
  const grass = M(0x8fbf6a, { map: tx('grass_col.jpg', 1 / 4), name: 'T19Grass' });
  const asphalt = M(0xa4a6ae, { map: tx('asphalt_col.jpg', 1 / 6), name: 'T19Asphalt' });
  const conc = M(0xd8d2c8, { map: tx('concrete_col.jpg', 1 / 2.6), name: 'T19Walk' });
  const kerbM = M(0xc4beb4, { map: tx('concrete_col.jpg', 1 / 1.3), name: 'T19Kerb', side: THREE.DoubleSide });
  const cobble = M(0xd6ccc0, { map: tx('cobble_col.jpg', 1 / 2.2), name: 'T19Cobble', roughness: 0.85 });
  plane(-220, 260, -220, 180, 0.0, grass, 'grass');
  const SQ = LAYOUT19.square;
  regFloor(plane(-80, SQ.x0, -4, 4, 0.012, asphalt, 'mainSt'));
  regFloor(plane(SQ.x1, 180, -4, 4, 0.012, asphalt, 'eastSt'));
  regFloor(plane(96, 104, -90, SQ.z0, 0.012, asphalt, 'northSt'));
  regFloor(plane(96, 104, SQ.z1, 90, 0.012, asphalt, 'southSt'));
  regFloor(plane(SQ.x0, SQ.x1, SQ.z0, SQ.z1, SQ.y, cobble, 'square'));
  // a border course of dark setts round the square + a ring of setts round the Big Chair (reads as a square, not a car park)
  { const sett = M(0x8a8278, { map: tx('cobble_col.jpg', 1 / 1.1), name: 'T19Setts', polygonOffset: true, polygonOffsetFactor: -2 });
    const band = (x0, x1, z0, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, sett); m.position.set((x0 + x1) / 2, SQ.y + 0.002, (z0 + z1) / 2); m.receiveShadow = true; G.add(m); };
    band(SQ.x0, SQ.x1, SQ.z0, SQ.z0 + 0.8); band(SQ.x0, SQ.x1, SQ.z1 - 0.8, SQ.z1); band(SQ.x0, SQ.x0 + 0.8, SQ.z0, SQ.z1); band(SQ.x1 - 0.8, SQ.x1, SQ.z0, SQ.z1);
    const ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 6.4, 64).rotateX(-PI / 2), sett); ring.position.set(108, SQ.y + 0.002, 0); G.add(ring); }
  const WALK_Y = 0.12;
  const walk = (x0, x1, z0, z1, faces, name) => { const top = plane(x0, x1, z0, z1, WALK_Y, conc, name);
    for (const f of faces) { let g;
      if (f === 'n' || f === 's') { g = new THREE.PlaneGeometry(x1 - x0, WALK_Y); g.translate((x0 + x1) / 2, WALK_Y / 2, f === 'n' ? z0 : z1); }
      else { g = new THREE.PlaneGeometry(z1 - z0, WALK_Y); g.rotateY(PI / 2); g.translate(f === 'w' ? x0 : x1, WALK_Y / 2, (z0 + z1) / 2); }
      const m = new THREE.Mesh(g, kerbM); m.receiveShadow = true; G.add(m); }
    return regFloor(top); };
  walk(-80, SQ.x0, -6.6, -4, ['s', 'n', 'e'], 'walkN'); walk(-80, SQ.x0, 4, 6.6, ['n', 's', 'e'], 'walkS');
  walk(SQ.x1, 180, -6.6, -4, ['s', 'n', 'w'], 'walkEN'); walk(SQ.x1, 180, 4, 6.6, ['n', 's', 'w'], 'walkES');
  walk(93.4, 96, -90, SQ.z0, ['e', 'w', 's'], 'walkNW'); walk(104, 106.6, -90, SQ.z0, ['e', 'w', 's'], 'walkNE');
  walk(93.4, 96, SQ.z1, 90, ['e', 'w', 'n'], 'walkSW'); walk(104, 106.6, SQ.z1, 90, ['e', 'w', 'n'], 'walkSE');
  const path = (x, z0, z1) => regFloor(plane(x - 0.75, x + 0.75, Math.min(z0, z1), Math.max(z0, z1), 0.016, conc, 'path'));
  { const yl = M(0xf2c84a, { roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, name: 'T19PaintY' });
    const strip = (x, z, w, d) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, yl); o.position.set(x, 0.015, z); o.receiveShadow = true; G.add(o); };
    for (let x = -78; x < SQ.x0 - 3; x += 6) strip(x + 1.3, 0, 2.6, 0.16);
    for (let x = SQ.x1 + 2; x < 178; x += 6) strip(x + 1.3, 0, 2.6, 0.16);
    for (let z = SQ.z0 - 4; z > -88; z -= 6) strip(100, z - 1.3, 0.16, 2.6);
    for (let z = SQ.z1 + 2; z < 88; z += 6) strip(100, z + 1.3, 0.16, 2.6); }
  // ------------------------------------------------------------------------------------------- houses (pastel, x 1.3)
  const PASTEL = [0xf9c9da, 0xc5ecd8, 0xc4dcf6, 0xf8ecb4, 0xdccdf2, 0xfad6b8, 0xb9e6ec, 0xf4c2c2];
  const ROOF = [0xffffff, 0xd8e4f2, 0xf2d6cc, 0xe2f0dc, 0xf0e2f4];
  const pastel = (ob, k) => { ob.traverse(n => { if (!n.isMesh) return; const nm = n.material.name;
      if (nm === 'Wall') { n.material = n.material.clone(); n.material.color.setHex(PASTEL[k % PASTEL.length]); }
      if (nm === 'Roof') { n.material = n.material.clone(); n.material.color.setHex(ROOF[(k * 3) % ROOF.length]); }
      if (nm === 'Shutter' || nm === 'DoorPaint' || nm === 'FlowerBox') { n.material = n.material.clone(); n.material.color.offsetHSL(hash(k, 9) * 0.6, -0.1, 0.12); } }); return ob; };
  const houseAt = (x, z, ry, k, model) => pastel(place(model, tw(x, 0, z), ry, HS, null, {}), k);
  const NV = ['a', 'b', 'c', 'd'];
  SET.T19houses = [];
  const fenceRun = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4.0)), ry = -Math.atan2(z1 - z0, x1 - x0);
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; place('st_picket_fence', tw(x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u), ry, 1, null, { sx: L / n / 4.1 }); } };
  const L = LAYOUT19;
  for (const [j, x] of L.lots.entries()) {
    const ours = x === L.ours.x;
    const hN = houseAt(x, L.rowN, 0, j, ours ? 't17_house_e' : 't17_house_' + NV[j % 4]); hN.name = ours ? 'OurHouse' : 'HouseN' + x; SET.T19houses.push(hN);
    path(x, -6.6, -10.0);
    const bakery = x === 48;
    const hS = bakery ? place('t17_bakery', tw(x, 0, 16.6), PI, HS, null, {}) : houseAt(x, L.rowS, PI, j + 5, 't17_house_' + NV[(j + 2) % 4]);
    hS.name = bakery ? 'BakeryFront' : 'HouseS' + x; SET.T19houses.push(hS);
    path(x, 6.6, bakery ? 12.7 : 10.0);
    for (const s of [-1, 1]) { const z = s * 7.3, door = 0;
      if (!(s > 0 && bakery)) { fenceRun(x - 5.9, z, x + door - 1.0, z); fenceRun(x + door + 1.0, z, x + 5.9, z); } }
    if (x !== L.ours.x && hash(x, 1) > 0.4) place(hash(x, 2) > 0.5 ? 'nt_birch' : 'nt_oak2', tw(x - 4.4, 0, -9.6), hash(x, 3) * 6, 0.85 + 0.3 * hash(x, 4));
    if (hash(x, 5) > 0.5) place('nt_oak2', tw(x + 4.6, 0, 9.8), hash(x, 6) * 6, 0.8 + 0.3 * hash(x, 7)); }
  MAP.Ours = tw(36, 0, -18); MAP.OurDoor = tw(36 + 1.55 * HS, 0.585, -13.5);
  // houses facing the square (N / S sides either side of the streets, E side either side of East St)
  for (const [j, [x, z, ry, v]] of [[82, -33, 0, 'b'], [116, -33, 0, 'd'], [82, 33, PI, 'a'], [116, 33, PI, 'c'], [137, -15, -PI / 2, 'a'], [137, 15, -PI / 2, 'b'],
      [70, -33, 0, 'c'], [70, 33, PI, 'd'], [128, -33, 0, 'a'], [128, 33, PI, 'b']].entries()) { const h = houseAt(x, z, ry, j + 20, 't17_house_' + v); h.name = 'SquareHouse' + j; SET.T19houses.push(h); }
  // tree belts behind the rows (no bare grass to the horizon)
  { const belt = (x0, z0, x1, z1, n, seed) => { for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, h1 = hash(k, seed), h2 = hash(k, seed + 1);
        place(h1 > 0.62 ? 'nt_pine_tall' : (h1 > 0.3 ? 'nt_oak' : 'nt_oak2'), tw(x0 + (x1 - x0) * u + (h2 - 0.5) * 4, 0, z0 + (z1 - z0) * u + (hash(k, seed + 2) - 0.5) * 4), h2 * 6, 1.0 + 0.5 * hash(k, seed + 3)); } };
    belt(-80, -32, 64, -32, 22, 41); belt(-80, 32, 64, 32, 22, 43); belt(-90, -28, -90, 28, 8, 45);
    belt(64, -46, 140, -46, 12, 47); belt(64, 46, 140, 46, 12, 49); belt(150, -40, 150, 40, 10, 51);
    belt(86, -60, 86, -90, 5, 53); belt(114, -60, 114, -90, 5, 55); belt(86, 60, 86, 90, 5, 57); belt(114, 60, 114, 90, 5, 59); }
  // ------------------------------------------------------------------------------------------- OUR PORCH (floors + THE SWING)
  { const deckY = 0.45 * HS, z0 = L.ours.z + 3.5 * HS, z1 = z0 + 1.8 * HS, x = L.ours.x, w = 7.1 * HS;
    const inv = new THREE.MeshBasicMaterial({ visible: false });
    const fl = (x0, x1, za, zb, y) => { const g = new THREE.PlaneGeometry(x1 - x0, zb - za); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, inv); m.position.set((x0 + x1) / 2, y, (za + zb) / 2); m.name = 'porchFloor'; G.add(m); G.updateMatrixWorld(true); regTop(m); };
    fl(x - w / 2, x + w / 2, z0, z1, deckY);
    for (let k = 0; k < 2; k++) fl(x - 0.75 * HS, x + 0.75 * HS, z1 + (1 - k) * 0.28 * HS, z1 + (2 - k) * 0.28 * HS, deckY * (k + 1) / 3);
    MAP.Porch = tw(x, deckY, (z0 + z1) / 2); MAP.PorchSteps = tw(x, 0.016, z1 + 0.9 * HS); MAP.PorchDeckY = deckY;
    const sw = SET.swing19 = place('t19_porch_swing', tw(L.swing.x, deckY, L.swing.z), 0, 1, null, { shadow: true });
    MAP.Swing = tw(L.swing.x, deckY, L.swing.z); }
  // ------------------------------------------------------------------------------------------- THE SQUARE
  { const BC = L.bigChair, sY = SQ.y;
    SET.bigChair19 = place('t19_big_chair', tw(BC.x, sY, BC.z), BC.yaw, 1, null, { shadow: true });
    MAP.BigChair = tw(BC.x, sY, BC.z); MAP.Trap = tw(L.trap.x, sY, L.trap.z);
    SET.stage19 = place('t19_stage', tw(L.stage.x, sY, L.stage.z), L.stage.yaw, 1, null, { shadow: true });
    MAP.Stage = tw(L.stage.x, sY + 0.8, L.stage.z); MAP.Squeak = tw(L.stage.x + 0.15, sY + 0.8, L.stage.z); MAP.StageStairs = tw(L.stage.x - 3.4, sY, L.stage.z + 2.3 + 1.3);
    { const g = new THREE.PlaneGeometry(10, 4.6); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); m.position.set(L.stage.x, sY + 0.8, L.stage.z); m.name = 'stageFloor'; G.add(m); G.updateMatrixWorld(true); regTop(m); }
    const sg = SET.sign19 = place('t19_sign', tw(L.sign.x, sY, L.sign.z), L.sign.yaw, 1, null, { shadow: true });
    sg.traverse(n => { if (n.name === 'SignResting') n.visible = false; });
    // lamp posts: the corners + the middle of the N / S edges + two by the Big Chair's front corners
    SET.lamps19 = [];
    for (const [x, z] of [[78.2, -22.2], [121.8, -22.2], [78.2, 22.2], [121.8, 22.2], [88, -22.2], [112, -22.2], [88, 22.2], [112, 22.2], [103.5, -6.5], [103.5, 6.5], [121.8, -9], [121.8, 9]]) SET.lamps19.push(place('st_lamp_classic', tw(x, sY, z), 0, 1));
    for (let x = -70; x <= 66; x += 20) { place('st_lamp_classic', tw(x + 5, WALK_Y, -6.25), 0, 1); place('st_lamp_classic', tw(x, WALK_Y, 6.25), PI, 1); }
    // benches round the square edge (PLACEHOLDER: st_bench_park; the chairs part swaps in the living t19 park bench)
    for (const [x, z, ry] of [[84, 22.6, PI], [116, 22.6, PI], [84, -22.6, 0], [116, -22.6, 0], [122.6, -16, -PI / 2], [122.6, 16, -PI / 2]]) place('st_bench_park', tw(x, sY, z), ry, 1);
    for (const [x, z] of [[80, -20], [120, 20], [80, 20], [120, -20]]) place('st_planter', tw(x, sY, z), 0, 1);
    // NIGHT: warm lamp light pools that really light faces round the trap (SET.night19(k): 0 off .. 1 on; shots call it)
    const NL = SET.nightLights19 = [];
    for (const [x, y, z, I] of [[103.5, 4.4, -6.5, 1], [103.5, 4.4, 6.5, 1], [90, 4.6, -5, 0.8], [91, 4.6, 7, 0.8], [88, 4.4, -22.2, 0.7], [112, 4.4, 22.2, 0.6]]) {
      const pl = new THREE.PointLight(0xffc27a, 0, 24, 1.3); pl.position.copy(tw(x, y, z)); pl.userData.k = I; pl.castShadow = false; world.add(pl); NL.push(pl); }
    SET.night19 = (k = 1) => { for (const pl of NL) pl.intensity = 14 * k * pl.userData.k; }; }
  // parked cars + street dressing
  for (const [v, x, z, ry] of [['a', -40, -2.4, PI / 2], ['b', 8, 2.4, -PI / 2], ['c', 54, -2.4, PI / 2], ['a', 150, 2.4, -PI / 2], ['b', 101.8, -70, PI]]) place('t17_car_' + v, tw(x, 0.012, z), ry, 1);
  for (const [x, z, r] of [[-13.2, -6.25, 0.4], [24.5, 6.2, 2.2], [66.0, -6.2, 0.9]]) place('st_hydrant', tw(x, WALK_Y, z), r, 1);
  place('st_postbox', tw(70.6, WALK_Y, -5.9), 0, 1); place('st_bicycle', tw(28.6, 0.016, -9.0), 0.04, 1);
  SET.T19 = { T0, WALK_Y, L: LAYOUT19, HS };
  return G;
}
