// s20 "I Was Too Big For The Door" - THE TOWN SQUARE + THE WALL + THE MOUNTAIN + THE MOON (web/story/m20/square20.js). DESIGN part
// block-in at the FINAL coordinates (docs/STAGING.md "1. Layout"). Not wired into sets.js yet (the sets part: import { square20 }
// from './m20/square20.js' and call square20(E, ST) in build() or cast(); the test web/test/design20.js calls it itself).
//
// FRAME: town-local coords round SET.MAP.Sq = S0 = world (0, 0, -1500); SET.sq(x, y, z) -> world v3. x EAST, y up, z SOUTH.
// NORTH (-z) = THE MOUNTAIN: the wall, the ridge, the Stompers and the moon (MOON_AT is 17 deg west of north, 21 deg up) are all
// in the north half: a lens looking north sees Door -> wall -> ridge -> moon in one frame.
//   THE SQUARE (cobbles, y 0.02) x -26 .. 26, z -26 .. 26; a dark sett border; the SOUTH STREET (cobbles) x -5 .. 5, z 26 .. 90.
//   THE OLD DOOR (t20_old_door) at (0, 0.02, -12), FRONT +Z (the side the kids come OUT of, toward the square + the crowd); the
//     queue waits behind it on the north side (z -14 .. -24), the step top y 0.32 (registered floor). MAP.Door, MAP.DoorThrough,
//     MAP.DoorBonk (the arch crown underside, y 3.92), MAP.DoorCarve[1..5] (relief panel centres, y ~4.95), MAP.DoorLight.
//   THE FOUNTAIN (cw_fountain, LIB #13) at (0, 0.02, 7): basin r 4.6, rim 0.75; a water disc at 0.57.
//   THE TOWN WALL along z -29 (its town face z -28.4), x -66 .. 66: 22 runs of 6 m (t20_wall_a intact / t20_wall_b half rubble /
//     t20_wall_gap with a kid-wide gap: MAP.WallGaps = the 6 Brick-kid spots, feet y 0.0 on the grass strip), sandbag stacks on the
//     town side (MAP.Sandbags[]), rubble piles. Behind it the MEADOW (grass) to the ridge foot at z -70.
//   HOUSES (t20_house_a/b/c x 1.3, flat roofs: roof y 8.1 (2-storey) / 11.9 (3-storey), MAP.Roofs[]): WEST ROW x -33 facing +X,
//     EAST ROW x 33 facing -X, lots z -18, -6, 6, 18; SOUTH ROW z 34 facing -Z (north), lots x -24, -12, 12, 24. THE FLATTENED
//     HOUSE (t20_flat_house) on the west row's north lot (-33, 0, -18) (it was nearest the wall), the WELCOME mat toward the square.
//     MAP.Balcony = the balcony of the east-row house at z 6 (line 5: the toddler falls off it, Stretch catches him across the square).
//   THE RIDGE (three.js heightfield, SET.ridgeY(x, z) = its height in town-local coords): the foot at z -70, the CREST at z ~ -280
//     (crest 62 .. 96 m, a saddle at x ~ 0 = where the Stompers stand), a back range behind (z -520, up to 170 m); a ring of low
//     wooded hills round the other three sides (so a south-facing lens still has hills on its horizon).
//   THE MOON: SET.moon20(k) = lit fraction (0.5 half (night 1), 0.75 three-quarter (night 2), 1 full (the hook, night 3, the
//     morning's pale day moon)); waxing, lit on the right; the engine's moon disc x 2.1 (radius 3.6 deg) with a drawn phase map.
//   NIGHT LIGHT: SET.night20(k) warm lamp pools round the square (faces lit), SET.windows20 = the engine's window glow.
//   STOMPER MARKS: SET.stompers20(n, night) places n block-out Stompers on the ridge for that night (STAGING "Stomper marks").
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const T20_OWN = ['t20_old_door', 't20_new_door', 't20_stomper', 't20_house_a', 't20_house_b', 't20_house_c', 't20_wall_a', 't20_wall_b',
  't20_wall_gap', 't20_rubble', 't20_sandbags', 't20_flat_house', 'cw_fountain', 'st_lamp_classic', 'fs_lantern_string', 'st_bench_park', 'st_planter',
  'nt_oak', 'nt_oak2', 'nt_pine_tall', 'nt_bush_round', 't15_wagon', 't15_haybales'];
const LOADED = {};
await Promise.all(T20_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('square20: no ' + n); } }));

export const HS = 1.3;
export const LAYOUT20 = {
  S0: [0, 0, -1500], square: { x0: -26, x1: 26, z0: -26, z1: 26, y: 0.02 },
  door: { x: 0, z: -12 }, fountain: { x: 0, z: 7 }, wallZ: -29, wallX: [-66, 66],
  rowW: -33, rowE: 33, rowS: 34, lotsZ: [-18, -6, 6, 18], lotsX: [-24, -12, 12, 24],
  ridge: { foot: -70, crest: -280 },
};
// Stomper marks on the mountain per night (town-local x, z; y = SET.ridgeY): closer each night (docs/STAGING.md)
export const MARKS20 = {
  hook: [[-24, -282], [6, -286], [32, -280]],                 // line 0 flashback (FULL moon): three stand up on the crest
  day1: [[-30, -284], [8, -288], [40, -283]],                 // lines 0-15 by day: three sit / stand dormant on the crest
  night1: [[-46, -262], [30, -258]],                          // 16-18 (HALF moon): + one at the wall (staged by the shot)
  day2: [[-38, -196], [4, -188], [34, -200]],                 // 19-20 by day: visibly lower + closer
  night2: [[-24, -140]],                                      // 21-23 (THREE-QUARTER): + two at the wall
  night3: [[-52, -122], [-18, -104], [16, -96], [48, -116], [0, -150]],   // 24 (FULL): five coming down at once
  morning: [[-60, -300], [-20, -312], [24, -306], [60, -298]], // 36: four far away, small, beyond the crest
};

export function square20(E, ST = {}) {
  const { THREE, PI, v3, world, SET, place } = E;
  Object.assign(E.G, LOADED);
  const MAP = SET.MAP, L = LAYOUT20, S0 = MAP.Sq = v3(...L.S0);
  const sq = SET.sq = (x, y, z) => v3(S0.x + x, S0.y + y, S0.z + z);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
  const tx = (f, r) => E.tex('../textures/' + f, r, r);
  const G = new THREE.Group(); G.name = 'Square20'; G.position.copy(S0); world.add(G); G.updateMatrixWorld(true);
  const hash = E.hash || ((a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); });
  const regFloor = m => { m.updateMatrixWorld(true); if (SET.addFloor) SET.addFloor(m); else (SET.FLOORS = SET.FLOORS || []).push({ m, box: new THREE.Box3().setFromObject(m) }); return m; };
  const regTop = m => { m.updateMatrixWorld(true); SET.FLOORS = SET.FLOORS || []; SET.FLOORS.unshift({ m, box: new THREE.Box3().setFromObject(m) }); return m; };
  const P = (n, x, y, z, ry = 0, s = 1, o = {}) => (E.G[n] ? place(n, sq(x, y, z), ry, s, null, o) : null);
  const plane = (x0, x1, z0, z1, y, mat, name = 'g') => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), g = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w / 4)), Math.max(1, Math.ceil(d / 4)));
    g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    { const Pp = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, Pp.getX(i), -Pp.getZ(i)); U.needsUpdate = true; }
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = name; G.add(m); return m; };
  // ------------------------------------------------------------------------------------------- ground
  const grass = M(0x8fbf6a, { map: tx('grass_col.jpg', 1 / 4), name: 'S20Grass' });
  const cobble = M(0xd2c8bc, { map: tx('cobble_col.jpg', 1 / 2.2), name: 'S20Cobble', roughness: 0.85 });
  const SQ = L.square;
  regFloor(plane(-140, 140, -72, 140, 0.0, grass, 'grass'));
  regFloor(plane(SQ.x0, SQ.x1, SQ.z0, SQ.z1, SQ.y, cobble, 'square'));
  regFloor(plane(-5, 5, SQ.z1, 96, SQ.y, cobble, 'southSt'));
  for (const [x0, x1] of [[-40, SQ.x0], [SQ.x1, 40]]) regFloor(plane(x0, x1, -1.5, 1.5, SQ.y, cobble, 'lane'));   // lanes out between the lots
  { const sett = M(0x857d72, { map: tx('cobble_col.jpg', 1 / 1.1), name: 'S20Setts', polygonOffset: true, polygonOffsetFactor: -2 });
    const band = (x0, x1, z0, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, sett); m.position.set((x0 + x1) / 2, SQ.y + 0.002, (z0 + z1) / 2); m.receiveShadow = true; G.add(m); };
    band(SQ.x0, SQ.x1, SQ.z0, SQ.z0 + 0.8); band(SQ.x0, SQ.x1, SQ.z1 - 0.8, SQ.z1); band(SQ.x0, SQ.x0 + 0.8, SQ.z0, SQ.z1); band(SQ.x1 - 0.8, SQ.x1, SQ.z0, SQ.z1);
    const ring = new THREE.Mesh(new THREE.RingGeometry(5.9, 6.7, 64).rotateX(-PI / 2), sett); ring.position.set(L.fountain.x, SQ.y + 0.002, L.fountain.z); G.add(ring);
    // a path of setts from the fountain to the Door step (the procession line)
    band(-1.4, 1.4, L.door.z + 1.6, L.fountain.z - 6.7); }
  // ------------------------------------------------------------------------------------------- THE OLD DOOR + THE NEW DOOR
  { const D = L.door;
    const door = SET.door20 = P('t20_old_door', D.x, SQ.y, D.z, 0, 1, { shadow: true, clone: true });
    const nd = SET.newDoor20 = P('t20_new_door', D.x, SQ.y, D.z, 0, 2, { shadow: true, clone: true });
    if (nd) nd.visible = false;
    const node = (o, n) => { let r = null; o && o.traverse(c => { if (!r && c.name === n) r = c; }); return r; };
    const wp = (o, n) => { const c = node(o, n); if (!c) return null; o.updateMatrixWorld(true); return c.getWorldPosition(v3()); };
    if (door) {
      for (const n of ['Debris', 'GiantTrace']) { const c = node(door, n); if (c) c.visible = false; }
      door.traverse(c => { if (c.isMesh && c.material && /DoorLeak|TraceGlow/.test(c.material.name)) { c.material = c.material.clone(); c.material.emissiveIntensity = 0; } });
      MAP.Door = sq(D.x, SQ.y, D.z); MAP.DoorThrough = wp(door, 'Through') || sq(D.x, 0.32, D.z); MAP.DoorBonk = wp(door, 'BonkTop'); MAP.DoorLight = wp(door, 'LightOut');
      MAP.DoorCarve = [null, 1, 2, 3, 4, 5].map(k => k && wp(door, 'Panel' + k));
      // the step top as a floor (an invisible plane exactly on it)
      const g = new THREE.PlaneGeometry(4.9, 2.1); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false }));
      m.position.set(D.x, SQ.y + 0.3, D.z); m.name = 'doorStep'; G.add(m); G.updateMatrixWorld(true); regTop(m);
      // SET.doorState20(o): the design-level state switch (the door rig = the props part: bulge morph, nails, leak pulse, white-hot, debris)
      const planks = node(door, 'Planks'), leak = node(door, 'Leak'), nails = []; door.traverse(c => { if (/^Nail\d\d$/.test(c.name)) nails.push(c); });
      const n0 = nails.map(n => n.position.clone());
      const leakMats = []; door.traverse(c => { if (c.isMesh && c.material && c.material.name === 'DoorLeak') leakMats.push(c.material); });
      const oakMats = []; door.traverse(c => { if (c.isMesh && c.material && c.material.name === 'DoorOak') { c.material = c.material.clone(); oakMats.push(c.material); } });
      SET.doorState20 = (o = {}) => {
        const bul = o.bulge || 0;
        for (const m of [planks, leak]) if (m) m.traverse(c => { if (c.morphTargetInfluences) c.morphTargetInfluences[0] = bul; });
        nails.forEach((n, k) => { n.visible = !(o.gone || []).includes(k); n.position.copy(n0[k]); n.position.z += (n.userData.bulge || 0) * bul; });
        for (const m of leakMats) { m.emissive.set(0xfff4e0); m.emissiveIntensity = o.leak || 0; }
        for (const m of oakMats) { m.emissive.set(0xfff6e8); m.emissiveIntensity = o.hot || 0; }
      };
      SET.doorState20({}); } }
  // ------------------------------------------------------------------------------------------- THE FOUNTAIN (+ water)
  { const F = L.fountain; SET.fountain20 = P('cw_fountain', F.x, SQ.y, F.z, 0, 1, { shadow: true });
    const wm = new THREE.MeshStandardMaterial({ color: 0x5a8fa8, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85, name: 'S20Water', envMapIntensity: 1.4 });
    const w = new THREE.Mesh(new THREE.CircleGeometry(4.02, 48).rotateX(-PI / 2), wm); w.position.set(F.x, SQ.y + 0.55, F.z); w.receiveShadow = true; w.name = 'FountainWater'; G.add(w);
    MAP.Fountain = sq(F.x, SQ.y, F.z); MAP.FountainWaterY = SQ.y + 0.55; MAP.FountainRimY = SQ.y + 0.75; }
  // ------------------------------------------------------------------------------------------- HOUSES (flat roofs, pastel)
  const PASTEL = [0xf9c9da, 0xc5ecd8, 0xc4dcf6, 0xf8ecb4, 0xdccdf2, 0xfad6b8, 0xb9e6ec, 0xf4c2c2];
  const pastel = (ob, k) => { ob && ob.traverse(n => { if (n.isMesh && n.material.name === 'Wall') { n.material = n.material.clone(); n.material.color.setHex(PASTEL[k % PASTEL.length]); } }); return ob; };
  MAP.Roofs = []; SET.houses20 = [];
  const house = (v, x, z, ry, k) => { const h = pastel(P('t20_house_' + v, x, 0, z, ry, HS, { shadow: true }), k); if (!h) return null; h.name = 'House20_' + v + '_' + x + '_' + z; SET.houses20.push(h);
    const top = (v === 'b' ? 0.45 + 3 * 2.9 : 0.45 + 2 * 2.9) * HS + 0.04 * HS; MAP.Roofs.push({ p: sq(x, top, z), house: h, v, ry });
    // the roof surface as a floor (kids stand on it: line 6)
    const g = new THREE.PlaneGeometry((v === 'b' ? 7 : v === 'c' ? 9 : 8) * HS - 0.6, 7 * HS - 0.6); g.rotateX(-PI / 2); g.rotateY(ry);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, top, z); m.name = 'roofFloor'; G.add(m); G.updateMatrixWorld(true); regTop(m);
    return h; };
  const VW = ['a', 'c', 'b', 'a'], VE = ['b', 'c', 'a', 'b'], VS = ['c', 'a', 'b', 'c'];
  L.lotsZ.forEach((z, j) => { if (j > 0) house(VW[j], L.rowW, z, PI / 2, j);           // west row faces +X (east), the north lot = the flattened house
    const he = house(VE[j], L.rowE, z, -PI / 2, j + 4); if (z === 6 && he) MAP.BalconyHouse = he; });
  L.lotsX.forEach((x, j) => house(VS[j], x, L.rowS, PI, j + 9));
  // the balcony of the east-row house at z 6 (house a: the balcony slab front at 9.1 / 2 + 0.55 ... in house-local -Y): the toddler's spot
  { const hb = SET.houses20.find(h => h.name === 'House20_a_33_6'); if (hb) { let b = null; hb.traverse(c => { if (!b && c.name === 'BalconySpot') b = c; }); if (b) { hb.updateMatrixWorld(true); MAP.Balcony = b.getWorldPosition(v3()); } } }
  // the flattened house (west row, north lot), the mat toward the square (+X)
  { SET.flatHouse20 = P('t20_flat_house', L.rowW, SQ.y - 0.02, L.lotsZ[0], PI / 2, 1, { shadow: true });
    MAP.FlatHouse = sq(L.rowW, 0, L.lotsZ[0]); MAP.WelcomeMat = sq(L.rowW + 4.9, 0.03, L.lotsZ[0] + 2.2); }
  // backdrop rows (more flat roofs behind the rows, so the town reads as a town, not one square)
  { const back = [[-48, -12, PI / 2, 'b'], [-48, 4, PI / 2, 'a'], [-48, 18, PI / 2, 'c'], [48, -12, -PI / 2, 'a'], [48, 4, -PI / 2, 'c'], [48, 18, -PI / 2, 'b'],
      [-14, 50, PI, 'b'], [14, 50, PI, 'a'], [-30, 48, PI, 'c'], [30, 48, PI, 'b']];
    back.forEach(([x, z, ry, v], k) => pastel(P('t20_house_' + v, x, 0, z, ry, HS, { shadow: false }), k + 13)); }
  // ------------------------------------------------------------------------------------------- THE TOWN WALL + sandbags + rubble
  MAP.WallGaps = []; MAP.Sandbags = []; SET.walls20 = [];
  { const WZ = L.wallZ, n = Math.round((L.wallX[1] - L.wallX[0]) / 6);
    // pattern across the 22 runs (west -> east): a intact, b half rubble, g gap (a Brick kid stands in it)
    const PAT = 'abgbagbbgabgbgabbgbagb';
    for (let k = 0; k < n; k++) { const x = L.wallX[0] + 3 + 6 * k, c = PAT[k % PAT.length];
      const nm = c === 'a' ? 't20_wall_a' : c === 'b' ? 't20_wall_b' : 't20_wall_gap';
      const w = P(nm, x, 0, WZ, 0, 1, { shadow: true }); if (w) { w.name = 'Wall20_' + k; SET.walls20.push(w); }
      if (c === 'g') MAP.WallGaps.push(sq(x, 0, WZ)); }
    // sandbag stacks on the town side + rubble piles at the worst runs
    for (const [x, ry] of [[-14, 0.05], [9, -0.04], [-38, 0.1], [30, 0]]) { const s = P('t20_sandbags', x, SQ.y, WZ + 2.4, ry, 1, { shadow: true }); if (s) MAP.Sandbags.push({ p: sq(x, SQ.y, WZ + 2.4), o: s }); }
    for (const [x, z] of [[-21, WZ + 1.6], [2.5, WZ + 1.4], [21, WZ + 1.8], [-50, WZ + 1.2], [44, WZ + 1.5]]) P('t20_rubble', x, 0, z, hash(x, 3) * 6, 1); }
  // ------------------------------------------------------------------------------------------- dressing: lamps, benches, bunting, hay cart
  SET.lamps20 = [];
  for (const [x, z] of [[-24.5, -24.5], [24.5, -24.5], [-24.5, 24.5], [24.5, 24.5], [-24.5, -4], [24.5, -4], [-24.5, 12], [24.5, 12], [-6, -12.5], [6, -12.5], [-6, 2], [6, 2]]) { const l = P('st_lamp_classic', x, SQ.y, z, 0, 1); if (l) SET.lamps20.push(l); }
  for (const [x, z, ry] of [[-22.6, -12, PI / 2], [22.6, -12, -PI / 2], [-22.6, 20, PI / 2], [22.6, 20, -PI / 2]]) P('st_bench_park', x, SQ.y, z, ry, 1);
  for (const [x, z] of [[-20, 24], [20, 24], [-20, -22], [20, -22]]) P('st_planter', x, SQ.y, z, 0, 1);
  SET.lanterns20 = []; if (E.G.fs_lantern_string) for (const [x, z, ry, s] of [[0, 18, 0, 3.2], [0, -2, 0, 3.2]]) { const l = P('fs_lantern_string', x, 7.0, z, ry, s); if (l) SET.lanterns20.push(l); }
  SET.hayCart20 = P('t15_wagon', -16, SQ.y, 16, 0.4, 1, { shadow: true });   // line 25: the popped Puff drops into it (props part: + the hay load)
  if (E.G.t15_haybales) P('t15_haybales', -19.5, SQ.y, 19, 0.2, 1);
  // trees on the meadow beyond the wall + behind the rows
  for (let k = 0; k < 26; k++) { const x = -130 + k * 10.4 + (hash(k, 3) - 0.5) * 6, z = -40 - hash(k, 4) * 26; P(hash(k, 5) > 0.55 ? 'nt_pine_tall' : 'nt_oak', x, 0, z, hash(k, 6) * 6, 1.0 + 0.5 * hash(k, 7)); }
  for (let k = 0; k < 18; k++) { const s = k < 9 ? -1 : 1, z = -24 + (k % 9) * 7 + (hash(k, 8) - 0.5) * 3; P(hash(k, 9) > 0.5 ? 'nt_oak2' : 'nt_pine_tall', s * (60 + hash(k, 10) * 14), 0, z, hash(k, 11) * 6, 1.0 + 0.4 * hash(k, 12)); }
  // ------------------------------------------------------------------------------------------- THE RIDGE (heightfield) + the hill ring
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const crestH = x => 74 + 12 * Math.sin(x * 0.0113 + 1.3) + 9 * Math.sin(x * 0.029 + 0.4) + 22 * Math.pow(Math.max(0, Math.sin(x * 0.021 + 2.1)), 4)
    + 14 * Math.pow(Math.max(0, Math.sin(x * 0.047 + 0.9)), 6) - 12 * Math.exp(-(((x - 4) / 34) ** 2));   // the saddle (the pass) at x ~ 4
  const ridgeY = SET.ridgeY = (x, z) => {
    const C = crestH(x), cz = L.ridge.crest + 10 * Math.sin(x * 0.013);
    if (z > L.ridge.foot) return 0;
    if (z > cz) { const u = (L.ridge.foot - z) / (L.ridge.foot - cz); return C * Math.pow(sm(0, 1, u), 1.15) + 2.5 * Math.sin(x * 0.21 + z * 0.13) * u; }
    const u = Math.min(1, (cz - z) / 160); return C * (1 - 0.35 * sm(0, 1, u)) + 2 * Math.sin(x * 0.17 - z * 0.11);
  };
  SET.crestZ20 = x => L.ridge.crest + 10 * Math.sin(x * 0.013);
  { const W = 1300, D = 420, nx = 260, nz = 110, g = new THREE.PlaneGeometry(W, D, nx, nz); g.rotateX(-PI / 2); g.translate(0, 0, L.ridge.foot - D / 2 + 2);
    const Pp = g.attributes.position, col = [], c = new THREE.Color(), grassC = new THREE.Color(0x6f9a55), rockC = new THREE.Color(0x66686c), hiC = new THREE.Color(0x7c7e84), dk = new THREE.Color(0x46484e);
    for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), z = Pp.getZ(i), y = ridgeY(x, z); Pp.setY(i, y);
      const n = 0.5 + 0.5 * Math.sin(x * 0.09 + z * 0.05) * Math.cos(z * 0.07 - x * 0.03);
      if (y < 22) c.copy(grassC).lerp(rockC, sm(8, 22, y) * 0.8); else c.copy(rockC).lerp(hiC, sm(40, 90, y) * 0.7).lerp(dk, 0.35 * n);
      col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    { const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, Pp.getX(i) / 9, -Pp.getZ(i) / 9); }
    const rm = M(0xffffff, { vertexColors: true, map: tx('concrete_col.jpg', 1), name: 'S20Ridge', roughness: 1 });
    rm.map.repeat.set(1, 1);
    const ridge = SET.ridge20 = new THREE.Mesh(g, rm); ridge.receiveShadow = true; ridge.name = 'Ridge20'; G.add(ridge);
    // the back range (higher, bluer, through the haze)
    const g2 = new THREE.PlaneGeometry(1600, 260, 200, 40); g2.rotateX(-PI / 2); g2.translate(0, 0, -560);
    const P2 = g2.attributes.position, col2 = [], far = new THREE.Color(0x9aa6b8), farHi = new THREE.Color(0xd8dde6);
    for (let i = 0; i < P2.count; i++) { const x = P2.getX(i), z = P2.getZ(i), e = Math.min(1, Math.max(0, (z + 430) / -130));
      const y = Math.max(0, (110 + 40 * Math.sin(x * 0.007 + 0.6) + 30 * Math.pow(Math.max(0, Math.sin(x * 0.019 + 1.0)), 3)) * Math.pow(Math.sin(PI * Math.min(1, e)), 0.6) - 20);
      P2.setY(i, y); c.copy(far).lerp(farHi, sm(90, 150, y)); col2.push(c.r, c.g, c.b); }
    g2.setAttribute('color', new THREE.Float32BufferAttribute(col2, 3)); g2.computeVertexNormals();
    const back = new THREE.Mesh(g2, M(0xffffff, { vertexColors: true, name: 'S20BackRange', roughness: 1 })); back.name = 'BackRange20'; G.add(back);
    // the hill ring (E / S / W): low wooded hills at r 300 .. 440 from the square
    const g3 = new THREE.RingGeometry(300, 460, 160, 6, 0, PI * 2); g3.rotateX(-PI / 2);
    const P3 = g3.attributes.position, col3 = [], hc = new THREE.Color(0x5f8a52), hc2 = new THREE.Color(0x7c9c6c);
    for (let i = 0; i < P3.count; i++) { const x = P3.getX(i), z = P3.getZ(i), r = Math.hypot(x, z), a = Math.atan2(x, z);
      const north = z < 0 ? sm(0.35, 0.85, -z / r) : 0, e = Math.sin(PI * (r - 300) / 160);
      const y = (1 - north) * e * (28 + 16 * Math.sin(a * 7 + 1) + 10 * Math.sin(a * 17)); P3.setY(i, Math.max(0, y)); c.copy(hc).lerp(hc2, 0.5 + 0.5 * Math.sin(a * 23)); col3.push(c.r, c.g, c.b); }
    g3.setAttribute('color', new THREE.Float32BufferAttribute(col3, 3)); g3.computeVertexNormals();
    const ring = new THREE.Mesh(g3, M(0xffffff, { vertexColors: true, name: 'S20Hills', roughness: 1 })); ring.name = 'Hills20'; G.add(ring);
    // SET.ridgeNight20(k): the mountain materials' multiplier (fnight: 0.5, so the moonlit hemi fill does not read as snow)
    const RM = [rm, back.material, ring.material]; SET.ridgeNight20 = (k = 1) => { for (const m of RM) m.color.setScalar(k); };
    // the far grass to the hills (no void between the town and the ring)
    plane(-460, 460, -72, 460, -0.01, M(0x86b464, { map: tx('grass_col.jpg', 1 / 6), name: 'S20FarGrass' }), 'farGrass');
    // pines on the lower ridge slopes (scattered, deterministic)
    for (let k = 0; k < 70; k++) { const x = -360 + 720 * hash(k, 21), z = -80 - 110 * hash(k, 22); const y = ridgeY(x, z); if (y > 30) continue;
      P('nt_pine_tall', x, y - 0.2, z, hash(k, 23) * 6, 1.6 + 1.2 * hash(k, 24)); } }
  // ------------------------------------------------------------------------------------------- THE STOMPERS (block-out instances)
  SET.stompers20 = [];
  const node = (o, n) => { let r = null; o.traverse(c => { if (!r && c.name === n) r = c; }); return r; };
  const mkStomper = () => { if (!E.G.t20_stomper) return null; const o = E.G.t20_stomper.scene.clone(true); o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    const J = {}; for (const n of ['Hips', 'Torso', 'Head', 'LegL', 'LegR', 'FootL', 'FootR', 'ArmL', 'ArmR', 'ForeL', 'ForeR', 'HandL', 'HandR', 'GripL', 'GripR']) J[n] = node(o, n);
    for (const k in J) if (J[k]) J[k].userData.q0 = J[k].quaternion.clone();
    o.userData.J = J; o.visible = false; world.add(o); return o; };
  for (let k = 0; k < 5; k++) { const s = mkStomper(); if (s) SET.stompers20.push(s); }
  const crackMats = new Set(); SET.stompers20.forEach(s => s.traverse(c => { if (c.isMesh && /Stomp/.test(c.material.name)) crackMats.add(c.material); }));
  // a block-out pose (the threat part writes the real rig): p world feet point, yaw (0 faces +Z = toward the town), walk phase,
  // reach (0..1: the right arm up + forward over the wall), crouch (0..1: sitting dormant on the crest), glow (crack intensity)
  SET.stomperPose20 = (s, o = {}) => { const J = s.userData.J; s.visible = true; s.position.copy(o.p); s.rotation.set(0, o.yaw || 0, 0); s.scale.setScalar(o.scale || 1);
    for (const k in J) if (J[k]) J[k].quaternion.copy(J[k].userData.q0);
    const e = new THREE.Euler(), q = new THREE.Quaternion(), R = (n, x, y = 0, z = 0) => { if (J[n]) J[n].quaternion.multiply(q.setFromEuler(e.set(x, y, z))); };
    const w = o.walk || 0, sw = Math.sin(w), cr = o.crouch || 0, rc = o.reach || 0;
    R('LegL', -0.35 * sw - 0.9 * cr); R('LegR', 0.35 * sw - 0.9 * cr); R('FootL', 0.9 * cr); R('FootR', 0.9 * cr);
    R('Torso', -0.12 - 0.25 * cr + 0.03 * Math.sin(w * 2), 0.06 * sw);
    R('ArmL', 0.3 * sw + 0.25 * cr, 0, -0.08); R('ArmR', -0.3 * sw + 0.25 * cr - 2.0 * rc, 0, 0.08 + 0.2 * rc); R('ForeR', -0.6 * rc); R('ForeL', -0.2 * cr);
    R('Head', 0.1 * cr - 0.15 * rc);
    if (cr) s.position.y -= 3.6 * cr;   // (block-out) the hips drop as the legs fold
    s.updateMatrixWorld(true); };
  SET.stomperGlow20 = k => { for (const m of crackMats) m.emissiveIntensity = k; };
  // the ridge marks for a night: n Stompers from MARKS20[key], feet on the ridge, facing the town
  SET.marks20 = (key, o = {}) => { const L2 = MARKS20[key] || []; SET.stompers20.forEach(s => (s.visible = false));
    L2.forEach(([x, z], k) => { const s = SET.stompers20[k]; if (!s) return; const y = ridgeY(x, z);
      SET.stomperPose20(s, { p: sq(x, y - 0.2, z), yaw: Math.atan2(-x, -z) * 0 + (hash(k, 31) - 0.5) * 0.5, crouch: key === 'day1' || key === 'day2' ? 0.0 : 0, walk: key === 'night3' ? k * 1.3 + (o.t || 0) * 0.8 : 0 }); });
    SET.stomperGlow20(o.glow ?? (key.startsWith('day') || key === 'morning' ? 0.35 : 1.0)); };
  // ------------------------------------------------------------------------------------------- THE MOON (phase) + night lights
  { const moon = E.moon, cache = {};
    const phaseTex = k => { const key = k.toFixed(3); if (cache[key]) return cache[key];
      const t = E.canvasTex(256, 256, (g, w, h) => { const r = w * 0.46, cx = w / 2, cy = h / 2;
        g.clearRect(0, 0, w, h);
        const rg = g.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r); rg.addColorStop(0, '#fffdf2'); rg.addColorStop(1, '#e8e2c8');
        g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.fill();
        g.fillStyle = 'rgba(150,146,128,0.38)';   // maria / craters
        for (const [x, y, s] of [[-0.3, -0.25, 0.22], [0.15, -0.35, 0.14], [0.25, 0.1, 0.2], [-0.1, 0.3, 0.16], [-0.42, 0.12, 0.1], [0.42, -0.08, 0.08]]) { g.beginPath(); g.arc(cx + x * r, cy + y * r, s * r, 0, PI * 2); g.fill(); }
        if (k < 0.999) { g.fillStyle = 'rgba(22,30,58,0.94)'; g.beginPath();
          for (let i = 0; i <= 64; i++) { const yy = -r + 2 * r * i / 64, s = Math.sqrt(Math.max(0, r * r - yy * yy)); const px = cx - s, py = cy + yy; i ? g.lineTo(px, py) : g.moveTo(px, py); }
          for (let i = 64; i >= 0; i--) { const yy = -r + 2 * r * i / 64, s = Math.sqrt(Math.max(0, r * r - yy * yy)); g.lineTo(cx + (1 - 2 * k) * s, cy + yy); }
          g.closePath(); g.fill(); } });
      return (cache[key] = t); };
    SET.moon20 = (k = 1, o = {}) => { if (!moon) return; moon.material.map = phaseTex(k); moon.material.color.set(o.day ? 0xdfe6f2 : 0xffffff); moon.material.transparent = true; moon.material.opacity = o.day ? 0.55 : 1;
      moon.material.needsUpdate = true; moon.scale.setScalar(o.scale || 2.1); if (o.day) moon.visible = true;
      // the moon's place in the sky (in the sky dome, which rides on the lens): az deg WEST of north, el deg up. Default 17.5 W
      // (the engine's MOON_AT bearing) but 30 deg up (MOON_AT is 20.6 up: from the meadow the 80 m crest at 180 m covers that).
      // The engine's night key light reads moon.position, so the moonlight follows.
      const az = (o.az ?? 17.5) * PI / 180, el = (o.el ?? 30) * PI / 180;
      moon.position.set(-Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(440);
      moon.quaternion.setFromUnitVectors(v3(0, 0, 1), moon.position.clone().negate().normalize()); };
    for (const k of [0.5, 0.75, 1]) phaseTex(k); }
  const NL = SET.nightLights20 = [];
  for (const [x, y, z, I] of [[-6, 4.4, -12.5, 1], [6, 4.4, -12.5, 1], [-6, 4.4, 2, 0.9], [6, 4.4, 2, 0.9], [-24.5, 4.4, -4, 0.7], [24.5, 4.4, -4, 0.7], [0, 5, -24, 0.8], [-24.5, 4.4, 12, 0.6], [24.5, 4.4, 12, 0.6]]) {
    const pl = new THREE.PointLight(0xffc27a, 0, 26, 1.3); pl.position.copy(sq(x, y, z)); pl.userData.k = I; world.add(pl); NL.push(pl); }
  SET.night20 = (k = 1) => { for (const pl of NL) pl.intensity = 14 * k * pl.userData.k; };
  SET.night20(0);
  // THE DOOR LIGHT (line 28: white-hot; 31: the blast): a shadow-casting spot at the Door front aimed along the run, so Daniel's
  // shadow lands huge on the south-row fronts. SET.doorLight20(k, aimWorld) (k 0 = off).
  { const sp = SET.doorSpot20 = new THREE.SpotLight(0xfff2dc, 0, 160, 0.62, 0.35, 1.0); sp.position.copy(sq(L.door.x, 0.75, L.door.z + 1.1));
    sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.camera.near = 0.5; sp.shadow.camera.far = 160; sp.shadow.bias = -0.0004;
    world.add(sp); world.add(sp.target);
    SET.doorLight20 = (k = 0, aim) => { sp.intensity = k; sp.visible = k > 0; if (aim) sp.target.position.copy(aim); sp.target.updateMatrixWorld(true); }; SET.doorLight20(0); }
  SET.S20 = { S0, L, HS, MARKS: MARKS20 };
  return G;
}
