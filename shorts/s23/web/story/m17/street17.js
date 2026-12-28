// s17 "Silent After Dark" - THE STREET (web/story/m17/street17.js). DESIGN part block-in (docs/ASSETS.md, docs/STAGING.md
// "Street layout"): every lot, roof and prop at its final coordinates so the acts can be staged on it; the sets part dresses it
// further. Everything is static (no per-frame state) except what reset() puts back.
//
// FRAME: local street coords (x east along the street, y up, z south = toward the lens side of most shots) around SET.MAP.Street
// = S0 (0, 0, -300) world. SET.st(x, y, z) -> world v3. The moon (engine MOON_AT, -Z) hangs over the NORTH row: the roofs + the
// Hark read against it.
//   road (asphalt) z -4..4 from x -82 to 27 | sidewalks (concrete) z -6.5..-4 and 4..6.5 | front yards (grass) to the houses
//   NORTH ROW (front +Z, house centres z -14, front wall z -10.5, porch to -8.7, steps to -7.9, fence z -6.9):
//     roof 7 = THE CHURCH x -64 (tower front z -14.8, nave ridge z -26..-10 along Z at y 11.6, steeple to 22.4)
//     roof 6 x -51 | 5 x -42.5 | 4 x -34 | 3 x -25.5 | 2 x -17 | 1 x -8.5 (NEXT DOOR) | 0 x 0 = OUR HOUSE (t17_house_e)
//     E1 x 8.5 | E2 x 17 (the chase: "Hic. Hop. Hic. Hop.") | alley x 21.2 (trash cans + the cat) | BUS STOP x 24.5 z -5.4
//   SOUTH ROW (front -Z, centres z 14): x -55 .. 21.5 every 8.5, THE BAKERY at x -29.5 (opposite roofs 4 / 3)
//   THE WELL SQUARE (cobbles) x 27..47, z -11..11; THE WELL at (35, 0, -1.5) (hole in the ground under its shaft)
// ROOFS: SET.ROOFS[k] = { k, x, z, kind, ridgeY, chim: v3 (flue top, world) } for k = 7..0, 'E1', 'E2', 'bus', 'well'.
// SET.roofY(x, z) (WORLD x z) -> the top of whatever roof is under that point (raycast down onto the roof meshes; null if none):
// the Hark's feet are put exactly there (no hovering, nothing through).
export function street17(E, ST) {
  const { THREE, PI, v3, world, SET, place } = E;
  const MAP = SET.MAP, S0 = MAP.Street = v3(0, 0, -300);
  const st = SET.st = (x, y, z) => v3(S0.x + x, S0.y + y, S0.z + z);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
  const tx = (f, r) => { const t = E.tex('../textures/' + f, r, r); return t; };
  const G = new THREE.Group(); G.name = 'Street17'; G.position.copy(S0); world.add(G);
  // ------------------------------------------------------------------------------------------- ground (layered, no z-fight)
  // plane x0..x1, z0..z1 at height y (local), uv in metres / tile; holes: [[x, z, r]]
  const plane = (x0, x1, z0, z1, y, mat, holes = [], name = 'g') => {
    const sh = new THREE.Shape(); sh.moveTo(x0, -z0); sh.lineTo(x1, -z0); sh.lineTo(x1, -z1); sh.lineTo(x0, -z1); sh.lineTo(x0, -z0);
    for (const [hx, hz, hr] of holes) { const p = new THREE.Path(); p.absarc(hx, -hz, hr, 0, 2 * PI, true); sh.holes.push(p); }
    const g = new THREE.ShapeGeometry(sh, 24); g.rotateX(-PI / 2); g.translate(0, y, 0);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = name; G.add(m); return m; };
  const WELL = MAP.WellL = v3(35, 0, -1.5);          // local
  const holeR = 0.74;
  const grass = M(0x7d9a62, { map: tx('grass_col.jpg', 1 / 4) });
  const asphalt = M(0x9a9aa2, { map: tx('asphalt_col.jpg', 1 / 6) });
  const conc = M(0xb8b4ac, { map: tx('concrete_col.jpg', 1 / 3) });
  const cobble = M(0xc0b4a4, { map: tx('cobble_col.jpg', 1 / 1.7) });
  plane(-160, 160, -120, 120, 0.0, grass, [[WELL.x, WELL.z, holeR]], 'grass');
  plane(-82, 27, -4, 4, 0.012, asphalt, [], 'road');
  plane(-82, 27, -6.5, -4, 0.02, conc, [], 'walkN'); plane(-82, 27, 4, 6.5, 0.02, conc, [], 'walkS');
  plane(27, 47, -11, 11, 0.025, cobble, [[WELL.x, WELL.z, holeR]], 'square');
  // road markings: a dashed centre line + kerb bands (flat decals, polygon offset)
  { const mk = M(0xe8e2c8, { roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
    for (let x = -80; x < 25; x += 6) { const g = new THREE.PlaneGeometry(2.6, 0.16); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, mk); m.position.set(x + 1.3, 0.014, 0); m.receiveShadow = true; G.add(m); }
    const kb = M(0x8c8a86, { polygonOffset: true, polygonOffsetFactor: -2 });
    for (const z of [-4.08, 4.08]) { const g = new THREE.PlaneGeometry(109, 0.18); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, kb); m.position.set(-27.5, 0.022, z); m.receiveShadow = true; G.add(m); } }
  // ------------------------------------------------------------------------------------------- the rows
  const roofMeshes = []; SET.ROOFS = {};
  const reg = (ob, k, x, z, kind, chimNode) => { ob.traverse(n => { if (n.isMesh) roofMeshes.push(n); });
    const r = { k, x, z, kind, ob }; ob.updateMatrixWorld(true);
    const ch = chimNode && ob.getObjectByName(chimNode); if (ch) { const b = new THREE.Box3().setFromObject(ch); r.chim = v3((b.min.x + b.max.x) / 2, b.max.y - 0.1, (b.min.z + b.max.z) / 2); r.chimBox = b; }
    const bb = new THREE.Box3().setFromObject(ob); r.top = bb.max.y; SET.ROOFS[k] = r; return r; };
  const P = (n, x, z, ry, s = 1, o) => place(n, st(x, 0, z), ry, s, null, o);
  const NV = ['a', 'b', 'c', 'd'];
  // north row (front +Z): 6 .. 1, ours (0), E1, E2
  const north = [[6, -51], [5, -42.5], [4, -34], [3, -25.5], [2, -17], [1, -8.5], [0, 0], ['E1', 8.5], ['E2', 17]];
  north.forEach(([k, x], j) => { const v = k === 0 ? 'e' : NV[(j * 3 + 1) % 4];
    const h = P('t17_house_' + v, x, -14, 0); h.name = 'House_' + k; reg(h, k, x, -14, 'house', 'Chimney'); });
  MAP.Ours = st(0, 0, -14); SET.ourHouse = SET.ROOFS[0].ob;
  // roof 7: the church (front tower toward the street)
  { const c = P('t17_church', -64, -26, 0); c.name = 'Church'; reg(c, 7, -64, -26, 'church', null); }
  // south row (front -Z), the bakery at -29.5
  for (let j = 0; j < 10; j++) { const x = -55 + j * 8.5;
    if (Math.abs(x + 29.5) < 0.1) { const b = P('t17_bakery', x, 13.5, PI); b.name = 'Bakery'; MAP.Bakery = st(x, 0, 9.9); continue; }
    P('t17_house_' + NV[(j * 2 + 3) % 4], x, 14, PI); }
  // the bus stop on the north sidewalk (open side to the road), the trash cans in the alley
  { const b = P('t17_busstop', 24.5, -5.45, 0); reg(b, 'bus', 24.5, -5.45, 'bus', null); MAP.BusStop = st(24.5, 0, -5.2); }
  for (const [x, z, r] of [[21.0, -7.6, 0.3], [21.6, -8.6, -0.5], [20.6, -9.6, 1.2]]) P('st_trashcan', x, z, r, 1);
  MAP.TrashCan = st(21.0, 0, -7.6); MAP.Alley = st(21.2, 0, -8);
  // the well on the square
  { const w = P('t17_well', WELL.x, WELL.z, 0); w.name = 'Well'; reg(w, 'well', WELL.x, WELL.z, 'well', null);
    SET.well = { ob: w, lid: w.getObjectByName('Lid'), screw: w.getObjectByName('Screw') }; MAP.Well = st(WELL.x, 0, WELL.z);
    if (ST.home) { ST.home(SET.well.lid); ST.home(SET.well.screw); } }
  // ------------------------------------------------------------------------------------------- dressing
  // per north / south lot: picket fence along the yard front with a gate gap at the path, a concrete path, a mailbox
  const doorX = { a: -1.55, b: 1.55, c: -1.55, d: 1.55, e: 1.55 };
  const fenceRun = (x0, x1, z, ry) => { const L = x1 - x0; if (L < 0.4) return; place('st_picket_fence', st((x0 + x1) / 2, 0, z), ry, 1, null, { sx: L / 4.0 }); };
  const mailbox = (x, z, ry, col) => { const g = new THREE.Group(); g.position.copy(st(x, 0, z)); g.rotation.y = ry; world.add(g);
    const wood = M(0x6a4a30), body = M(col, { roughness: 0.5, metalness: 0.3 }), flag = M(0xd02a22, { roughness: 0.6 });
    const add = (geo, m, x_, y_, z_, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x_, y_, z_); o.rotation.set(rx, 0, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    add(new THREE.BoxGeometry(0.11, 1.05, 0.11), wood, 0, 0.525, 0); add(new THREE.BoxGeometry(0.3, 0.05, 0.5), wood, 0, 1.06, 0);
    add(new THREE.BoxGeometry(0.26, 0.18, 0.48), body, 0, 1.17, 0); add(new THREE.CylinderGeometry(0.13, 0.13, 0.48, 16, 1, false, 0, PI), body, 0, 1.26, 0, PI / 2, PI / 2);
    add(new THREE.BoxGeometry(0.02, 0.24, 0.05), flag, 0.15, 1.32, -0.1); add(new THREE.BoxGeometry(0.02, 0.09, 0.14), flag, 0.15, 1.4, -0.03); };
  const lots = [...north.map(([k, x], j) => [x, -1, k === 0 ? 'e' : NV[(j * 3 + 1) % 4]]), ...Array.from({ length: 10 }, (_, j) => [-55 + j * 8.5, 1, NV[(j * 2 + 3) % 4]])];
  const MB = [0x2d4f8a, 0x2f2f33, 0x8a2d2d, 0x3d6b44];
  lots.forEach(([x, s, v], j) => { const isBak = s > 0 && Math.abs(x + 29.5) < 0.1;
    const dx = isBak ? 0 : (s < 0 ? doorX[v] : -doorX[v]);   // south row is turned PI: its door x flips
    const zf = s * 6.9, ry = s < 0 ? 0 : PI;
    if (!isBak) { fenceRun(x - 4.2, x + dx - 0.75, zf, ry); fenceRun(x + dx + 0.75, x + 4.2, zf, ry); mailbox(x + dx + 1.05, s * 6.75, ry, MB[j % 4]); }
    plane(x + dx - 0.6, x + dx + 0.6, s < 0 ? -8.0 : 6.5, s < 0 ? -6.5 : 8.0, 0.018, conc, [], 'path'); });
  // street lamps (the engine's LAMP_FX halo + pool), alternating sides; two on the square
  for (const x of [-60, -43, -26, -9, 8.5]) place('st_lamp_classic', st(x + 4.25, 0, -6.0), 0, 1);
  for (const x of [-51, -34, -17, 0, 17]) place('st_lamp_classic', st(x, 0, 6.0), PI, 1);
  for (const [x, z] of [[30, 7.5], [43, -7.5]]) place('st_lamp_classic', st(x, 0, z), 0, 1);
  // trees: a dark band of pines + oaks behind both rows (silhouettes under the moon), hedges at the square
  for (let k = 0; k < 26; k++) { const x = -90 + k * 5.6 + E.hash(k, 1) * 2.5, s = 1.0 + E.hash(k, 2) * 0.5;
    place(k % 3 ? 'nt_pine_tall' : 'nt_oak', st(x, 0, -27 - E.hash(k, 3) * 6), E.hash(k, 4) * 6, s);
    place(k % 3 === 1 ? 'nt_oak' : 'nt_pine_tall', st(x + 2, 0, 26 + E.hash(k, 5) * 6), E.hash(k, 6) * 6, s); }
  for (let k = 0; k < 8; k++) place('nt_pine_tall', st(50 + E.hash(k, 7) * 8, 0, -12 + k * 3.4), E.hash(k, 8) * 6, 1.2 + E.hash(k, 9) * 0.5);
  for (const [x, z, r] of [[29, -10.5, 0], [41, -10.5, 0], [46.5, -6, PI / 2], [46.5, 6, PI / 2]]) place('st_hedge', st(x, 0, z), r, 1);
  place('st_bench_park', st(44.5, 0, 8.0), PI, 1); place('t14_town_flowerbed', st(31, 0, 8.5), 0, 1);
  // the bakery's soft-bread stall in front of its window
  place('t14_town_breadstall', st(-29.5 + 0.9, 0, 8.7), PI, 1);
  // ------------------------------------------------------------------------------------------- review 1: a lived-in street
  // parked cars along the SOUTH kerb (the chase runs on the north walk), the town rule on two street signs, hydrants, a bike
  for (const [v, x, ry] of [['a', -40, PI / 2], ['b', -19.5, -PI / 2], ['c', 11.5, PI / 2], ['a', -64, -PI / 2]]) place('t17_car_' + v, st(x, 0, 2.75), ry, 1);
  place('t17_quiet_sign', st(-29.5, 0, -6.15), 0, 1); place('t17_quiet_sign', st(8.6, 0, 6.15), PI, 1);
  for (const [x, z, r] of [[-13.2, -6.0, 0.4], [-25.0, 6.05, 2.2], [27.8, -4.9, 0.9]]) place('st_hydrant', st(x, 0, z), r, 1);
  place('st_bicycle', st(-44.2, 0, -6.45), 0.04, 1);
  // a lantern hung on the well's east roof post (street side): the square reads at night around the well (lines 26-35)
  { const ln = place('bt_lantern', st(36.25, 1.55, -1.18), 0, 0.8); ln.name = 'WellLantern';
    const pl = new THREE.PointLight(0xffc878, 7, 9, 1.5); pl.position.copy(st(36.25, 1.8, -0.9)); pl.castShadow = false; world.add(pl); SET.wellLight = pl; }
  // the bus stop's ceiling light: a lit strip under the slab (underside y 2.8) + a soft warm light, so the kids under it read
  { const strip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.22), new THREE.MeshStandardMaterial({ color: 0xfff4d8, emissive: 0xfff0c8, emissiveIntensity: 1.6 }));
    strip.position.copy(st(24.5, 2.77, -5.55)); world.add(strip);
    const hous = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.04, 0.3), M(0x2a3440, { metalness: 0.5, roughness: 0.5 })); hous.position.copy(st(24.5, 2.785, -5.55)); world.add(hous);
    const pl = new THREE.PointLight(0xffe8c0, 9, 7.5, 1.6); pl.position.copy(st(24.5, 2.55, -5.3)); pl.castShadow = false; world.add(pl); SET.busLight = pl; }
  // ------------------------------------------------------------------------------------------- roof sampler (the Hark's feet)
  const rc = new THREE.Raycaster(); rc.far = 80;
  SET.roofY = (x, z) => { rc.set(v3(x, S0.y + 60, z), v3(0, -1, 0)); const h = rc.intersectObjects(roofMeshes, false)[0]; return h ? h.point.y : null; };
  SET.roofHit = (x, z) => { rc.set(v3(x, S0.y + 60, z), v3(0, -1, 0)); return rc.intersectObjects(roofMeshes, false)[0] || null; };
  for (const r of Object.values(SET.ROOFS)) { const w = st(r.x, 0, r.z); r.ridgeY = SET.roofY(w.x, w.z + (r.kind === 'house' ? 0 : 0)); r.at = w; }
  return G;
}
