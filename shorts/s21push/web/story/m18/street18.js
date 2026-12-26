// s18 "Don't Move When The Music Stops" - THE PASTEL TOWN (web/story/m18/street18.js). DESIGN part block-in at the FINAL
// coordinates (docs/STAGING.md "1. Town layout"): every lot, park spot, the hopscotch, the crosswalk, the corner yard with its
// sprinkler and the two vaultable fences, so the acts can be staged on it now; the sets part dresses it further (more props,
// the doghouse, porch detail). Static except SET.sprinkler18(t) (a pure function of story time).
//
// FRAME: local town coords around SET.MAP.Town = T0 = world (0, 0, -400); SET.tw(x, y, z) -> world v3. x EAST along Main
// Street, y up, z SOUTH. Ground heights: grass 0, asphalt 0.012, sidewalks 0.12 (raised slabs with a kerb face; registered with
// SET.addFloor so SET.gy / SET.groundFeet stand everyone ON them).
//   MAIN STREET (asphalt) z -4 .. 4, x -110 .. 91 (two lanes: the truck drives EAST in the south lane z +2.0)
//   north sidewalk z -6.6 .. -4 (x -110 .. 88.4) | south sidewalk z 4 .. 6.6 (x -110 .. 101.6)
//   NORTH ROW houses at z -15.5 (front +Z, porch to ~-9.4), fence line z -7.3: x -60 .. 50 every 10; OUR HOUSE x 0 (t17_house_e)
//   SOUTH ROW houses at z +15.5 (front -Z), fence z +7.3: x -60 .. 90 every 10
//   HOPSCOTCH (chalk) on the north sidewalk in front of our house: x 1.0 .. 5.2, centre z -5.3; square 7 at x 4.05, z -5.61
//   CROSSWALK (zebra) x 60.5 .. 63.5 across the whole road
//   MAPLE AVE (the chase street) x 91 .. 99 (asphalt), z -112 .. -4, T-junction with Main Street; sidewalks x 88.4 .. 91 and
//   99 .. 101.6; the truck drives NORTH (-Z) in the east lane x 97
//   THE CORNER YARD x 70 .. 88, z -7.3 .. -24: lawn + SPRINKLER (79, -14) + washline + swing; FENCE A along z -7.3 (x 70 .. 88,
//   from Main Street), FENCE B along x 88.0 (z -7.3 .. -24, onto Maple Ave); the corner house (78, -31) faces Maple Ave (+X)
// SET.T18 = the layout constants + PARK spots (local) + helpers (docs/STAGING.md).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const T18_OWN = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d', 't17_house_e', 't18_swing', 't12_washline'];   // (review 1: t18_swing replaces #14's rusty t14_prop_swing)
const LOADED = {};
await Promise.all(T18_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('street18: no ' + n); } }));

// PARK spots (truck origin, local; yaw 0 = facing EAST (+X), +PI/2 = facing NORTH (-Z) on Maple Ave). See STAGING.md.
export const PARK18 = {
  P0: { x: -22, z: 2.0, yaw: 0, use: 'line 0 hook (frozen street) + line 4 drive-in / park plant' },
  P1: { x: -40, z: 2.0, yaw: 0, use: 'line 1 paperboy flashback (bike at the south kerb x -37)' },
  P2: { x: 6.5, z: 2.0, yaw: 0, use: 'lines 2, 3, 8 insert, 11-13: by our hopscotch' },
  P3: { x: 26, z: 2.0, yaw: 0, use: 'lines 14-15: the bee stop' },
  P4: { x: 44, z: 2.0, yaw: 0, use: 'lines 16-17: the balloon stop' },
  P5: { x: 56.4, z: 2.0, yaw: 0, use: 'lines 18-22: beside the crosswalk (front bumper x 60.0)' },
  C1: { x: 97, z: -18, yaw: Math.PI / 2, use: 'line 24a chase stop 1 (Maple Ave, after fence B)' },
  C2: { x: 97, z: -40, yaw: Math.PI / 2, use: 'lines 24b-25 chase stop 2 (the sniff)' },
  C3: { x: 97, z: -62, yaw: Math.PI / 2, use: 'lines 26-32 third stop: the plug, the roll, the self-scoop; 33-34 the cone (golden hour)' },
  G1: { x: 6.5, z: 2.0, yaw: 0, use: 'lines 35-36 the NEW truck by our hopscotch (golden hour)' },
};

export function street18(E, ST) {
  const { THREE, PI, v3, world, SET, place } = E;
  Object.assign(E.G, LOADED);
  const MAP = SET.MAP, T0 = MAP.Town = v3(0, 0, -400);
  const tw = SET.tw = (x, y, z) => v3(T0.x + x, T0.y + y, T0.z + z);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
  const tx = (f, r) => E.tex('../textures/' + f, r, r);
  const G = new THREE.Group(); G.name = 'Town18'; G.position.copy(T0); world.add(G); G.updateMatrixWorld(true);   // (floors are measured in world space)
  const hash = E.hash;
  // ------------------------------------------------------------------------------------------- ground (layered, no overlaps)
  const plane = (x0, x1, z0, z1, y, mat, name = 'g') => {
    // (act1, docs/ACT_NOTES.md) tessellated ~4 m cells, same UVs as the old 2-triangle ShapeGeometry (u = x, v = -z): the 200 m
    // two-triangle road / grass planes z-fought under swiftshader at 360x640 (grass through the road 1.2 cm above it, low lenses)
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), g = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w / 4)), Math.max(1, Math.ceil(d / 4)));
    g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i), -P.getZ(i)); U.needsUpdate = true; }
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = name; G.add(m); return m; };
  const grass = M(0x8fbf6a, { map: tx('grass_col.jpg', 1 / 4), name: 'T18Grass' });
  const asphalt = M(0xa4a6ae, { map: tx('asphalt_col.jpg', 1 / 6), name: 'T18Asphalt' });
  const conc = M(0xd8d2c8, { map: tx('concrete_col.jpg', 1 / 2.6), name: 'T18Walk' });
  const kerbM = M(0xc4beb4, { map: tx('concrete_col.jpg', 1 / 1.3), name: 'T18Kerb' });
  plane(-200, 200, -200, 160, 0.0, grass, 'grass');
  // (review 1) the asphalt is a registered floor too: SET.gy = 0.012 on the road, so feet, the sprinkles puddle and the drapes
  // sit ON it (before: gy 0 there, the puddle decal at 0.008 was hidden under the asphalt)
  const regFloor = m => { if (SET.addFloor) SET.addFloor(m); else { m.updateMatrixWorld(true); (SET.FLOORS = SET.FLOORS || []).push({ m, box: new THREE.Box3().setFromObject(m) }); } return m; };
  regFloor(plane(-110, 91, -4, 4, 0.012, asphalt, 'road'));
  regFloor(plane(91, 99, -112, 4, 0.012, asphalt, 'maple'));
  const WALK_Y = 0.12;
  // a raised sidewalk slab: top (textured, a floor) + the kerb faces on the sides that are not against another walk
  const walk = (x0, x1, z0, z1, faces, name) => { const top = plane(x0, x1, z0, z1, WALK_Y, conc, name);
    for (const f of faces) { let g;
      if (f === 'n' || f === 's') { g = new THREE.PlaneGeometry(x1 - x0, WALK_Y); g.translate((x0 + x1) / 2, WALK_Y / 2, f === 'n' ? z0 : z1); if (f === 'n') g.rotateY(0), g.scale(1, 1, 1); }
      else { g = new THREE.PlaneGeometry(z1 - z0, WALK_Y); g.rotateY(PI / 2); g.translate(f === 'w' ? x0 : x1, WALK_Y / 2, (z0 + z1) / 2); }
      const m = new THREE.Mesh(g, kerbM); if (f === 'n') m.rotation.y = 0; m.receiveShadow = true; m.material.side = THREE.DoubleSide; G.add(m); }
    if (SET.addFloor) SET.addFloor(top); else { top.updateMatrixWorld(true); (SET.FLOORS = SET.FLOORS || []).push({ m: top, box: new E.THREE.Box3().setFromObject(top) }); } return top; };   // (world part: also before cast() made SET.addFloor)
  walk(-110, 88.4, -6.6, -4, ['s', 'n'], 'walkN');            // north (our side)
  walk(-110, 101.6, 4, 6.6, ['n', 's'], 'walkS');             // south
  walk(88.4, 91, -112, -4, ['e', 'w'], 'walkMW');             // Maple west (the kids come over fence B onto it)
  walk(99, 101.6, -112, 4, ['w', 'e'], 'walkME');             // Maple east
  // concrete paths from the walk to each porch
  const path = (x, z0, z1) => plane(x - 0.6, x + 0.6, Math.min(z0, z1), Math.max(z0, z1), 0.016, conc, 'path');
  // road markings: dashed centre lines, the zebra CROSSWALK + its stop lines (flat decals, polygon offset)
  { const mk = M(0xf4f0e2, { roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, name: 'T18Paint' }), yl = M(0xf2c84a, { roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, name: 'T18PaintY' });
    const strip = (x, z, w, d, m) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.position.set(x, 0.015, z); o.receiveShadow = true; G.add(o); return o; };
    for (let x = -108; x < 88; x += 6) if (x + 2.6 < 59 || x > 65) strip(x + 1.3, 0, 2.6, 0.16, yl);
    for (let z = -110; z < -6; z += 6) strip(95, z + 1.3, 0.16, 2.6, yl);
    for (let k = 0; k < 7; k++) strip(62, -3.3 + k * 1.1, 3.0, 0.55, mk);              // zebra stripes (parallel to the traffic)
    strip(59.6, 2.0, 0.3, 3.6, mk); strip(64.4, -2.0, 0.3, 3.6, mk);                   // stop lines, each lane
    MAP.Crosswalk = tw(62, 0.012, 0); }
  // the HOPSCOTCH: chalk on the north sidewalk in front of our house (1-8, square 7 marked with a chalk star; Mia hops EAST)
  { const S = 0.66, X0 = 1.0, ZC = -5.3;
    const cells = [[0, 0, '1'], [1, 0, '2'], [2, 0, '3'], [3, -1, '4'], [3, 1, '5'], [4, 0, '6'], [5, -1, '7'], [5, 1, '8']];   // [col, row(-1 north / 0 centre / +1 south), label]
    const W = 6 * S + 0.7, D = 2 * S + 0.3, PX = 220;
    const tex = E.canvasTex(Math.round(W * PX), Math.round(D * PX), (g, w, h) => { g.clearRect(0, 0, w, h);
      const ox = 0.1 * PX, oz = h / 2; g.lineWidth = 16; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const cols = ['#ffffff', '#ffe36e', '#9fdcff', '#ffb0d4'];
      for (const [c, r, lab] of cells) { const half = r === 0 ? S : S; const x = ox + c * S * PX, zc = r === 0 ? oz - S * PX / 2 : (r < 0 ? oz - S * PX : oz);
        const ww = S * PX, hh = S * PX; g.fillStyle = ['rgba(255,240,140,0.22)', 'rgba(160,220,255,0.22)', 'rgba(255,170,210,0.24)'][(+lab) % 3]; g.fillRect(x, zc, ww, hh); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.strokeRect(x, zc, ww, hh);
        g.fillStyle = cols[(+lab) % 4]; g.font = `700 ${Math.round(S * PX * 0.7)}px Fred`; g.fillText(lab, x + ww / 2, zc + hh / 2 + 4);
        if (lab === '7') { g.strokeStyle = 'rgba(255,120,180,0.95)'; g.lineWidth = 7; g.beginPath();
          for (let k = 0; k <= 10; k++) { const a = -PI / 2 + k * PI / 5, rr = (k % 2 ? 0.17 : 0.4) * ww; const px = x + ww / 2 + Math.cos(a) * rr, py = zc + hh / 2 + Math.sin(a) * rr; k ? g.lineTo(px, py) : g.moveTo(px, py); }
          g.stroke(); g.lineWidth = 16; } }
      // home arc at the east end
      g.strokeStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(ox + 6 * S * PX, oz, S * PX, -PI / 2, PI / 2); g.stroke();
      g.fillStyle = '#ffffff'; g.font = `700 ${Math.round(S * PX * 0.3)}px Fred`; g.fillText('HOME', ox + 6 * S * PX + S * PX * 0.45, oz + 3);
      // chalk dust smudges
      for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(255,255,255,${0.04 + 0.05 * hash(k, 3)})`; g.fillRect(hash(k, 1) * w, hash(k, 2) * h, 3 + 6 * hash(k, 4), 2); } });
    const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, name: 'T18Chalk' });
    const g = new THREE.PlaneGeometry(W, D); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.position.set(X0 - 0.1 + W / 2, WALK_Y + 0.003, ZC); o.receiveShadow = true; o.name = 'Hopscotch'; G.add(o);
    MAP.Hop = {}; for (const [c, r, lab] of cells) MAP.Hop[lab] = tw(X0 + (c + 0.5) * S, WALK_Y, ZC + (r === 0 ? 0 : r * S / 2));   // each square's centre (world)
    MAP.Hop.home = tw(X0 + 6 * S + 0.3, WALK_Y, ZC); }
  // ------------------------------------------------------------------------------------------- houses (pastel)
  const PASTEL = [0xf9c9da, 0xc5ecd8, 0xc4dcf6, 0xf8ecb4, 0xdccdf2, 0xfad6b8, 0xb9e6ec, 0xf4c2c2];
  const ROOF = [0xffffff, 0xd8e4f2, 0xf2d6cc, 0xe2f0dc, 0xf0e2f4];
  const P = (n, x, z, ry, s = 1) => place(n, tw(x, 0, z), ry, s, null, {});
  const pastel = (ob, k) => { ob.traverse(n => { if (!n.isMesh) return; const nm = n.material.name;
      if (nm === 'Wall') { n.material = n.material.clone(); n.material.color.setHex(PASTEL[k % PASTEL.length]); }
      if (nm === 'Roof') { n.material = n.material.clone(); n.material.color.setHex(ROOF[(k * 3) % ROOF.length]); }
      if (nm === 'Shutter' || nm === 'DoorPaint' || nm === 'FlowerBox') { n.material = n.material.clone(); n.material.color.offsetHSL(hash(k, 9) * 0.6, -0.1, 0.12); } }); return ob; };
  const houseAt = (x, z, ry, k, model) => pastel(P(model, x, z, ry), k);
  const NV = ['a', 'b', 'c', 'd'], COT = ['t15_cottage_a', 't15_cottage_b', 't15_cottage_c', 't15_cottage_d'];
  SET.T18houses = [];
  for (let j = 0, x = -60; x <= 50; x += 10, j++) {
    const model = x === 0 ? 't17_house_e' : (j % 3 === 2 ? COT[j % 4] : 't17_house_' + NV[j % 4]);
    const h = houseAt(x, -15.5, 0, j, model); h.name = x === 0 ? 'OurHouse' : 'HouseN' + x; SET.T18houses.push(h);
    path(x + (model.startsWith('t17') ? 1.55 : 0), -9.2, -6.6); }
  for (let j = 0, x = -60; x <= 90; x += 10, j++) {
    const model = j % 3 === 1 ? COT[(j + 1) % 4] : 't17_house_' + NV[(j + 2) % 4];
    const h = houseAt(x, 15.5, PI, j + 5, model); h.name = 'HouseS' + x; SET.T18houses.push(h);
    path(x - (model.startsWith('t17') ? 1.55 : 0), 6.6, 9.2); }
  // Maple Ave rows (west side faces +X, east side faces -X), north of the corner yard
  for (let j = 0, z = -44; z >= -104; z -= 12, j++) { houseAt(80, z, PI / 2, j + 2, 't17_house_' + NV[(j + 1) % 4]); plane(86.0, 88.4, z - 2.15, z - 0.95, 0.016, conc, 'path'); }
  for (let j = 0, z = -14; z >= -104; z -= 12, j++) { houseAt(110, z, -PI / 2, j + 6, j % 2 ? COT[j % 4] : 't17_house_' + NV[(j + 3) % 4]); }
  // (review 1) the north end of Maple Ave is closed by a row of houses facing down the street (no road running into an empty
  // field in the high wides), and a tree belt rings the whole town (no bare grass to the horizon behind the rows)
  for (const [j, x] of [[0, 84], [1, 95], [2, 106]]) { houseAt(x, -124, 0, j + 4, j === 1 ? 't17_house_b' : COT[(j + 2) % 4]); plane(x - 0.6 + 1.55, x + 0.6 + 1.55, -118, -112, 0.016, conc, 'path'); }
  plane(88.4, 101.6, -113.2, -112, WALK_Y, conc, 'walkEnd');
  houseAt(110, -1.5, -PI / 2, 9, 't17_house_d'); houseAt(110, 11, -PI / 2, 10, COT[1]);   // the T-junction's far side (closes the view east)
  { const belt = (x0, z0, x1, z1, n, seed) => { for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, h1 = hash(k, seed), h2 = hash(k, seed + 1);
        place(h1 > 0.62 ? 'nt_pine_tall' : (h1 > 0.3 ? 'nt_oak' : 'nt_oak2'), tw(x0 + (x1 - x0) * u + (h2 - 0.5) * 4, 0, z0 + (z1 - z0) * u + (hash(k, seed + 2) - 0.5) * 4), h2 * 6, 1.0 + 0.5 * hash(k, seed + 3)); } };
    belt(121, 8, 121, -136, 24, 41); belt(127, 20, 127, -140, 20, 43);          // east of the Maple east row
    belt(70, -140, 126, -140, 12, 45); belt(64, -134, 120, -134, 10, 47);        // behind the north end-cap
    belt(66.5, -44, 66.5, -110, 10, 49);                                             // behind the Maple west row
    belt(-120, -30, -120, 32, 10, 51); belt(-70, -40, 60, -40, 16, 53);         // the west end + a second row north of Main St
    belt(-70, 40, 116, 40, 22, 55); }                                            // a second row south of the south row
  // the T-junction's far side (east of Maple, facing Main Street)
  MAP.Ours = tw(0, 0, -15.5); MAP.OurDoor = tw(1.55, 0.45, -9.6);
  // ------------------------------------------------------------------------------------------- THE CORNER YARD (the chase)
  // corner house at (78, -31) facing Maple Ave; lawn x 70 .. 88, z -7.3 .. -24 with the sprinkler; FENCE A (z -7.3) and FENCE B
  // (x 88.0) are continuous (no gate: the kids vault them); low side fence on the west (x 70) with a gate.
  houseAt(78, -31, PI / 2, 3, 't17_house_c').name = 'CornerHouse';
  const fenceRun = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4.0)), ry = -Math.atan2(z1 - z0, x1 - x0);
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; place('st_picket_fence', tw(x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u), ry, 1, null, { sx: L / n / 4.1 }); } };
  fenceRun(70, -7.3, 88, -7.3);  MAP.FenceA = { a: tw(70, 0, -7.3), b: tw(88, 0, -7.3), vault: tw(75, 0, -7.3), h: 1.25 };
  fenceRun(88, -7.3, 88, -24);   MAP.FenceB = { a: tw(88, 0, -7.3), b: tw(88, 0, -24), vault: tw(88, 0, -16), h: 1.25 };
  fenceRun(70, -7.3, 70, -16);   // west side (to the neighbour)
  // sprinkler: a hose from the corner house, a sled base, a 2-arm rotor spinning; water arcs from both nozzles (pure in t)
  { const SP = tw(79, 0, -14); MAP.Sprinkler = SP;
    const g = new THREE.Group(); g.position.copy(SP); world.add(g); g.name = 'Sprinkler';
    const green = M(0x2f9a4a, { roughness: 0.5, name: 'T18Hose' }), brass = M(0xc8a040, { metalness: 0.8, roughness: 0.3, name: 'T18SprBrass' }), red = M(0xe03a3a, { roughness: 0.5, name: 'T18SprRed' });
    const ad = (geo, m, x, y, z, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    ad(new THREE.BoxGeometry(0.7, 0.06, 0.18), red, 0, 0.03, -0.25); ad(new THREE.BoxGeometry(0.7, 0.06, 0.18), red, 0, 0.03, 0.25);   // sled runners
    ad(new THREE.CylinderGeometry(0.12, 0.16, 0.18, 16), red, 0, 0.12, 0); ad(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 10), brass, 0, 0.32, 0);
    const ROT = new THREE.Group(); ROT.position.set(0, 0.46, 0); g.add(ROT);
    for (const s of [-1, 1]) { const arm = ad(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), brass, s * 0.35, 0, 0, ROT); arm.rotation.z = PI / 2; ad(new THREE.SphereGeometry(0.045, 10, 8), brass, s * 0.7, 0.02, 0, ROT); }
    { const pts = [v3(0.15, 0.06, 0), v3(-1.5, 0.04, -2.5), v3(-3.5, 0.04, -6), v3(-4.6, 0.04, -12), v3(-5.0, 0.5, -15.5)].map(p => p.clone());
      const hose = ad(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.04, 8, false), green, 0, 0, 0); }
    // water: N droplets per nozzle along ballistic arcs (spray outward + tangential), instanced; a soft mist sheet under the arcs
    const N = 240, drop = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshStandardMaterial({ color: 0xb8e2ff, emissive: 0x2a5a80, transparent: true, opacity: 0.88, roughness: 0.05, metalness: 0.1, name: 'T18Water' }), N * 2);
    drop.castShadow = false; g.add(drop);
    const arcs = new THREE.Group(); g.add(arcs);
    const arcM = new THREE.MeshBasicMaterial({ color: 0xd2f0ff, transparent: true, opacity: 0.55, depthWrite: false, name: 'T18Arc' });
    const arcTubes = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), arcM); arcs.add(m); return m; });
    const _m = new THREE.Matrix4();
    SET.sprinkler18 = (t, on = 1) => { const W = 2.4, a = t * W; ROT.rotation.y = a; drop.visible = arcs.visible = on > 0;
      // (world part) each drop is a pure function of t: emitted at t - age from the nozzle as it pointed THEN, flying a ballistic
      // arc (the spray spirals out behind the turning rotor); a drop that has landed is hidden (no blobs on the lawn)
      const TF = 0.72;
      for (let s = 0; s < 2; s++) { const dir = v3(Math.cos(a + s * PI), 0, -Math.sin(a + s * PI)), tan = v3(-dir.z, 0, dir.x).multiplyScalar(-0.35);
        const p0 = v3(0, 0.48, 0).addScaledVector(dir, 0.7), vel = dir.clone().multiplyScalar(3.6).add(tan).setY(2.9);
        const pts = [];
        for (let k = 0; k < N; k++) { const age = ((t * 1.9 + k / N + s * 0.37 + 0.13 * Math.sin(k * 7.1)) % 1) * TF;
          const ang = a - age * W + s * PI, back = v3(Math.cos(ang), 0, -Math.sin(ang)), jit = 1 + 0.08 * Math.sin(k * 3.7 + s);
          const q = v3(0, 0.48, 0).addScaledVector(back, 0.7).addScaledVector(back, 3.6 * jit * age); q.y += 2.9 * jit * age - 4.9 * age * age;
          if (q.y < 0.03) _m.makeScale(0, 0, 0).setPosition(q); else _m.makeScale(0.5, 1.2, 0.5).setPosition(q);
          drop.setMatrixAt(s * N + k, _m); }
        for (let k = 0; k <= 16; k++) { const tt = k / 16 * TF; const r = p0.clone().addScaledVector(vel, tt); r.y -= 4.9 * tt * tt; if (r.y > 0.03) pts.push(r); }
        if (pts.length > 2) { arcTubes[s].geometry.dispose(); arcTubes[s].geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.03, 6, false); } }
      drop.instanceMatrix.needsUpdate = true; };
    SET.sprinkler18(0);
    // a wet dark ring on the lawn where the water lands
    const wet = E.canvasTex(256, 256, (gg, w) => { const rg = gg.createRadialGradient(w / 2, w / 2, w * 0.25, w / 2, w / 2, w / 2); rg.addColorStop(0, 'rgba(20,50,20,0)'); rg.addColorStop(0.55, 'rgba(20,50,25,0.38)'); rg.addColorStop(0.8, 'rgba(20,50,25,0.3)'); rg.addColorStop(1, 'rgba(20,50,20,0)'); gg.fillStyle = rg; gg.fillRect(0, 0, w, w); });
    const wm = new THREE.MeshBasicMaterial({ map: wet, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, name: 'T18Wet' });
    const wg = new THREE.PlaneGeometry(6.6, 6.6); wg.rotateX(-PI / 2); const wmsh = new THREE.Mesh(wg, wm); wmsh.position.set(0, 0.006, 0); g.add(wmsh); }
  // backyard dressing: a washline, a swing, flower beds, a kiddie table (reads as a family backyard)
  place('t12_washline', tw(74.5, 0, -20.5), 0.1, 1); place('t18_swing', tw(83.6, 0, -21.0), -0.3, 1, null, { shadow: true });
  place('st_flowerbed', tw(72.5, 0, -9.0), 0, 1); place('st_flowerbed', tw(85.5, 0, -9.0), 0, 1); place('nt_oak', tw(73, 0, -25), 1.1, 1.1);
  // ------------------------------------------------------------------------------------------- lots: fences, mailboxes, trees
  const mailbox = (x, z, ry, col) => { const g = new THREE.Group(); g.position.copy(tw(x, 0, z)); g.rotation.y = ry; world.add(g);
    const wood = M(0x6a4a30), body = M(col, { roughness: 0.5, metalness: 0.3 }), flag = M(0xd02a22, { roughness: 0.6 });
    const add = (geo, m, x_, y_, z_, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x_, y_, z_); o.rotation.set(rx, 0, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    add(new THREE.BoxGeometry(0.11, 1.05, 0.11), wood, 0, 0.525, 0); add(new THREE.BoxGeometry(0.3, 0.05, 0.5), wood, 0, 1.06, 0);
    add(new THREE.BoxGeometry(0.26, 0.18, 0.48), body, 0, 1.17, 0); add(new THREE.CylinderGeometry(0.13, 0.13, 0.48, 16, 1, false, 0, PI), body, 0, 1.26, 0, PI / 2, PI / 2);
    add(new THREE.BoxGeometry(0.02, 0.24, 0.05), flag, 0.15, 1.32, -0.1); };
  const MB = [0x4a7ac8, 0xe86a9a, 0x5ab08a, 0xf2b84a];
  for (const [s, x0, x1] of [[-1, -60, 50], [1, -60, 90]]) for (let x = x0, j = 0; x <= x1; x += 10, j++) {
    const z = s * 7.3, ry = s < 0 ? 0 : PI, door = s < 0 ? 1.55 : -1.55;
    const segs = [[x - 4.9, x + door - 0.8], [x + door + 0.8, x + 4.9]];
    for (const [a, b] of segs) fenceRun(a, z, b, z);
    mailbox(x + door + 1.15, s * 7.0, ry, MB[j % 4]);
    if (hash(x, s) > 0.45) place(hash(x, 2) > 0.5 ? 'nt_birch' : 'nt_oak2', tw(x - 3.2, 0, s * 9.4), hash(x, 3) * 6, 0.8 + 0.3 * hash(x, 4)); }
  // street lamps along both walks (every 20 m), trees behind the rows, hydrants, bikes, parked cars (none on a park spot)
  for (let x = -100; x <= 80; x += 20) { place('st_lamp_classic', tw(x + 5, WALK_Y, -6.25), 0, 1); place('st_lamp_classic', tw(x, WALK_Y, 6.25), PI, 1); }
  for (let z = -20; z >= -100; z -= 20) { place('st_lamp_classic', tw(88.75, WALK_Y, z), -PI / 2, 1); place('st_lamp_classic', tw(101.25, WALK_Y, z - 10), PI / 2, 1); }
  for (let k = 0; k < 34; k++) { const x = -110 + k * 6.5 + hash(k, 1) * 2.5, s = 1.0 + hash(k, 2) * 0.5;
    if (x < 66) place(k % 3 ? 'nt_oak' : 'nt_pine_tall', tw(x, 0, -26 - hash(k, 3) * 6), hash(k, 4) * 6, s);
    place(k % 3 === 1 ? 'nt_pine_tall' : 'nt_oak', tw(x + 2, 0, 27 + hash(k, 5) * 6), hash(k, 6) * 6, s); }
  for (const [x, z, r] of [[-13.2, -6.25, 0.4], [24.5, 6.2, 2.2], [66.0, -6.2, 0.9], [89.0, -30, 0.3]]) place('st_hydrant', tw(x, WALK_Y, z), r, 1);
  place('st_bicycle', tw(-8.6, 0.016, -8.6), 0.04, 1); place('st_bicycle', tw(31.2, 0.016, 8.4), PI + 0.1, 1);
  for (const [v, x, z, ry] of [['a', -52, -2.4, PI / 2], ['b', 16.5, -2.4, PI / 2], ['c', 36, 2.4, -PI / 2], ['a', 94, -84, PI], ['b', -12, 2.4, -PI / 2], ['c', 92.4, -98, PI], ['b', 97.6, -106, PI]]) place('t17_car_' + v, tw(x, 0.012, z), ry, 1);
  place('st_bench_park', tw(-30, WALK_Y, -6.1), 0, 1); place('st_postbox', tw(58.6, WALK_Y, -5.9), 0, 1); place('st_stopsign', tw(89.0, WALK_Y, 5.6), PI * 0.75, 1);
  SET.T18 = { T0, WALK_Y, PARK: PARK18, park: k => { const p = PARK18[k]; return { p: tw(p.x, 0.012, p.z), yaw: p.yaw }; } };
  return G;
}
