// s22 "We Sleep Standing Up" - DESIGN BLOCK-IN (web/story/m22/town22.js). The design part's sets at their FINAL coordinates
// (docs/STAGING.md "1. Layout"), the first versions of the new #22 pieces (docs/ASSETS.md) and the Long Man BLOCK-OUT rig.
// NOT wired into sets.js yet: the sets part imports it and calls town22(E) in cast() after the cast (then removes the STUB set);
// web/test/design22.js calls it itself.
//
// FRAME: town-local coords round SET.MAP.Town22 = T0 = world (0, 0, -2000); SET.tn(x, y, z) -> world v3. x EAST, y up, z SOUTH.
//   THE SQUARE        cobbles x -24..24, z -24..20 (y 0.02). THE STONE at (0, 0, -6) facing +z (south), tilted back 10 deg (reads
//                     from the square AND from the flight above). The MAYOR's STALL (BOARDS FOR SALE) at (11, 0, 3) facing -x; his
//                     CRATE at (-6.5, 0, -2.5) (he faces +z, the crowd south of him). NORTH ROW: the SEVEN houses (line 16's seven
//                     empty windows) at z -33, x -28.5 .. 28.5 every 9.5, facing +z. The BAKERY (t17_bakery x 1.3) on the EAST side
//                     at (31, 0, -4) facing -x (its striped awning toward the square: the landing of line 30). The TOWN HALL on the
//                     WEST side at (-33, 0, -2) facing +x.
//   MAIN STREET       runs SOUTH from the square: cobble road x -5..5, z 20..170; concrete walks x +-5..+-7.5 (y 0.12). WEST row
//                     (house centres x -16, fronts toward +x) and EAST row (x +16, fronts toward -x), lots every 15 m from z 32.
//                     THE FAMILY HOUSE = west row z 62 (t17_house_e: its upstairs front-left window = the kids' bedroom, the
//                     BedSash); THE FRIEND'S HOUSE = east row z 92 (line 14). Back rows at x -34 / +34 (the rooftops seen in the
//                     flight). Lamps every 20 m, trees in the gaps.
//   THE FLIGHT        the family window (-12.4, 4.7, 60.3) -> up to y ~34 over (-3, 34, 28) -> over the square (stone below at
//                     line 26) -> the bakery awning (25.5, 4.45, -5.1) (line 30). SET.flight22(u) = the path point (u 0..1).
//   THE BEDROOM       a separate interior at SET.MAP.Bed22 = world (300, 0, -2000) (room-local SET.bd(x, y, z)): 6.4 wide x 5.0 deep
//                     x 3.2 high, the BACK WALL at z -2.5 (facing +z, the lens side open), the WINDOW centred on the back wall
//                     (x -0.65..0.65, SILL top y 1.22, head 2.62), Daniel's board at x -1.15, Mia's at x +1.1 (their heads at the
//                     window's height: line 13), Mom + Dad's boards on the LEFT wall (x -3.2), the dog's tiny board in the back
//                     right corner; outside the window: rooftops (houses set 3.6 m lower) + the moon sky. The floor under the
//                     sill (z -2.5 .. -1.3) is where Daniel + Mia lie (17-20).
//
// API (all pure; nothing here depends on time unless a function takes t):
//   town22(E) -> SET.T22   build once (after the cast: it measures Daniel / Mia to size their boards).
//   SET.stone22({ paint, glow })    the stone's DOWN: paint 1 fresh .. 0 scraped off (flakes go by a noise mask), glow 0..1 (moonlit).
//   SET.board22(o)                  a NEW standing board group: o { w, h, straps 2|3, gold, snapped, kid } (docs/ASSETS.md "Boards").
//   SET.strapOn22(id, B, t, o)      a character strapped to board B: feet on the footrest, back on the plank, straps over the front.
//   SET.LM22                        the Long Man block-out: .root .pose(o) .hand(side) .finger tips; .reset().
//   SET.flight22(u)                 the flight path point.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const T22_OWN = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d', 't17_house_e', 't17_bakery', 'townhall', 't21_crate', 't21_megaphone',
  'st_lamp_classic', 'nt_oak', 'nt_oak2', 'nt_pine_tall', 'nt_bush_round', 'st_picket_fence', 'dog', 't17_well', 'st_bench_park'];
const LOADED = {};
await Promise.all(T22_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('town22: no ' + n); } }));

export const LAYOUT22 = {
  T0: [0, 0, -2000], B0: [300, 0, -2000],
  square: { x: [-22, 22], z: [-24, 18] }, stone: { p: [0, 0, -6], tilt: 10 }, stall: [11, 0, 3], crate: [-6.5, 0, -2.5],
  north: { z: -33, xs: [-28.5, -19, -9.5, 0, 9.5, 19, 28.5] }, bakery: { p: [31, 0, -4], s: 1.3 }, hall: [-33, 0, -2],
  street: { road: [-5, 5], z: [20, 170], rowX: 16, backX: 34, lots: [32, 47, 62, 77, 92, 107, 122, 137, 152] },
  family: { row: -1, z: 62 }, friend: { row: 1, z: 92 },
  room: { w: 7.6, d: 5.6, h: 3.4, win: { x: [-0.75, 0.75], sill: 1.45, head: 2.75 }, dan: -1.75, mia: 1.6, mom: -1.0, dad: 1.3 },
  longman: { height: 29.2 },
};
const HOUSE_S = 1.0;   // t17 houses at x 1.0: ridge 8.4-9.5 m; the Long Man (29 m) = 3.1-3.5 houses (+ his lean / the low lens = "four")

export function town22(E) {
  const { THREE, v3, PI, world, SET, CH } = E;
  const T0 = v3(...LAYOUT22.T0), B0 = v3(...LAYOUT22.B0);
  SET.MAP = SET.MAP || {}; SET.MAP.Town22 = T0; SET.MAP.Bed22 = B0;
  const tn = SET.tn = (x, y, z) => v3(T0.x + x, T0.y + y, T0.z + z);
  const bd = SET.bd = (x, y, z) => v3(B0.x + x, B0.y + y, B0.z + z);
  const T22 = SET.T22 = { L: LAYOUT22, houses: [], windows: {}, floors: [] };
  const TL = new THREE.TextureLoader();
  const tex = (f, rx, ry) => { const t = TL.load(new URL(`../../../textures/${f}`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const put = (name, p, ry = 0, s = 1, o = {}) => { const g = LOADED[name]; if (!g) return null; const ob = g.scene.clone(true);
    ob.position.copy(p); ob.rotation.y = ry; ob.scale.setScalar(s);
    ob.traverse(n => { if (!n.isMesh) return; n.castShadow = o.shadow ?? true; n.receiveShadow = true;
      if (o.recolor && o.recolor[n.material.name]) { n.material = n.material.clone(); n.material.color.set(o.recolor[n.material.name]); }
      if (/^Window$|WindowDark/.test(n.material.name)) { n.material = n.material.clone(); if (n.material.name === 'Window' && E.windowMats && !o.dark) { n.material.userData.hx = p.x + p.z * 0.01; E.windowMats.push(n.material); } } });
    (o.parent || world).add(ob); return ob; };
  const floor = m => { T22.floors.push(m); if (SET.addFloor) SET.addFloor(m); return m; };
  const slab = (name, w, d, h, c, map, parent = world) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(0xffffff, { map })); m.name = name;
    m.position.set(c.x, c.y - h / 2, c.z); m.receiveShadow = true; parent.add(m); return m; };

  // ================================================================================================ GROUND (all textured)
  { const g = new THREE.Mesh(new THREE.CircleGeometry(420, 96), M(0xdde8d0, { map: tex('grass_col.jpg', 160, 160) }));
    g.rotation.x = -PI / 2; g.position.copy(tn(0, -0.004, 60)); g.receiveShadow = true; g.name = 'town22_grass'; world.add(g); floor(g);
    const sq = LAYOUT22.square;
    floor(slab('town22_cobble_square', sq.x[1] - sq.x[0], sq.z[1] - sq.z[0], 0.04, tn(0, 0.02, (sq.z[0] + sq.z[1]) / 2), tex('cobble_col.jpg', 12, 11)));
    const st = LAYOUT22.street, len = st.z[1] - st.z[0];
    floor(slab('town22_cobble_road', 10, len, 0.04, tn(0, 0.02, (st.z[0] + st.z[1]) / 2), tex('cobble_col.jpg', 2.5, len / 4)));
    for (const sx of [-1, 1]) floor(slab('town22_walk_' + sx, 2.5, len, 0.12, tn(sx * 6.25, 0.12, (st.z[0] + st.z[1]) / 2), tex('concrete_col.jpg', 1, len / 2.5)));
    // the walk round the square's three house sides
    floor(slab('town22_walk_sqN', 60, 3, 0.12, tn(0, 0.12, -25.5), tex('concrete_col.jpg', 24, 1.2)));
    // far hills (silhouettes at the horizon, under the night sky)
    for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI, r = 330 + 30 * Math.sin(k * 2.7); const h = 26 + 14 * Math.sin(k * 1.9 + 1);
      const m = new THREE.Mesh(new THREE.SphereGeometry(70, 20, 10, 0, 2 * PI, 0, PI / 2), M(0x3d5440, { map: tex('grass_col.jpg', 20, 6) }));
      m.scale.set(1.4, h * 0.45 / 70, 0.6); m.position.copy(tn(Math.sin(a) * (r + 40), -1, 60 + Math.cos(a) * (r + 40))); m.rotation.y = a; world.add(m); } }

  // ================================================================================================ HOUSES
  const PAL = [{ Wall: 0xd8c8a8 }, { Wall: 0xb8c8d8 }, { Wall: 0xd8b8b0 }, { Wall: 0xc8d4b0 }, { Wall: 0xe0d0b8 }, { Wall: 0xb0b8c8 }];
  const KINDS = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d'];
  const house = (key, x, z, ry, kind, k) => { const h = put(kind, tn(x, 0, z), ry, HOUSE_S, { recolor: PAL[k % PAL.length] }); if (!h) return null; h.name = 'house22_' + key; T22.houses.push(h); return h; };
  LAYOUT22.north.xs.forEach((x, k) => { const h = house('N' + k, x, LAYOUT22.north.z, 0, KINDS[k % 4], k); T22.windows['N' + k] = h; });
  const st = LAYOUT22.street;
  st.lots.forEach((z, k) => {
    const fam = z === LAYOUT22.family.z, fr = z === LAYOUT22.friend.z;
    house('W' + k, -st.rowX, z, PI / 2, fam ? 't17_house_e' : KINDS[(k + 1) % 4], k + 2);
    house('E' + k, st.rowX, z, -PI / 2, KINDS[(k + 3) % 4], k + 4);
    house('BW' + k, -st.backX, z + 6, PI / 2, KINDS[(k + 2) % 4], k + 1);
    house('BE' + k, st.backX, z - 5, -PI / 2, KINDS[k % 4], k + 3);
    if (k < st.lots.length - 1) { put(k % 2 ? 'nt_oak' : 'nt_oak2', tn(-st.rowX + 2, 0, z + 7.5), k, 1.0); put('nt_pine_tall', tn(st.rowX - 1, 0, z + 7.5), k, 1.0); }
  });
  // around the square: the far back rows behind the north row (density from above)
  for (let k = 0; k < 7; k++) house('NN' + k, -30 + k * 10, -47, 0, KINDS[(k + 2) % 4], k + 3);
  T22.family = SET.T22.houses.find(h => h.name === 'house22_W' + st.lots.indexOf(LAYOUT22.family.z));
  if (T22.family) { T22.family.updateMatrixWorld(true); const bs = T22.family.getObjectByName('BedSash'); if (bs) { const b = new THREE.Box3().setFromObject(bs); SET.MAP.FamWin22 = b.getCenter(v3()); T22.famWinBox = b; } }
  T22.friend = SET.T22.houses.find(h => h.name === 'house22_E' + st.lots.indexOf(LAYOUT22.friend.z));
  // the BAKERY + its striped awning (front -> -x onto the square) and the TOWN HALL (front -> +x)
  T22.bakery = put('t17_bakery', tn(...LAYOUT22.bakery.p), -PI / 2, LAYOUT22.bakery.s); if (T22.bakery) T22.bakery.name = 'bakery22';
  T22.hall = put('townhall', tn(...LAYOUT22.hall), PI / 2, 1.2);
  // lamps + benches + trees round the square
  for (const z of [30, 50, 70, 90, 110, 130, 150]) for (const sx of [-1, 1]) put('st_lamp_classic', tn(sx * 5.6, 0.12, z + (sx > 0 ? 10 : 0)), sx > 0 ? -PI / 2 : PI / 2, 1);
  for (const [x, z] of [[-18, 12], [18, 12], [-18, -18], [18, -18]]) put('st_lamp_classic', tn(x, 0.02, z), 0, 1);
  for (const [x, z, r] of [[-12, 10, 0], [12, 10, PI]]) put('st_bench_park', tn(x, 0.02, z), r, 1);
  put('t17_well', tn(-14, 0.02, -14), 0.3, 1);
  for (const [x, z] of [[-19, -20], [-19, 0], [19, 14], [-19, 14], [-8, 14], [8, 14], [19, -20]]) put(x > 0 ? 'nt_oak' : 'nt_oak2', tn(x, 0.02, z), x * 0.3, 0.9);
  for (const [x, z] of [[-10, -19], [10, -19], [-20, 7]]) put('nt_bush_round', tn(x, 0.02, z), 0, 1.2);

  // ================================================================================================ THE STONE (carved + painted DOWN)
  { const S = LAYOUT22.stone, W = 3.4, H = 3.8, D = 0.9;
    const g = new THREE.Group(); g.name = 'stone22'; g.position.copy(tn(...S.p)); world.add(g); T22.stone = g;
    const plinth = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.62, 2.0, 3, 0.08), M(0x8a8880, { map: tex('concrete_col.jpg', 2, 0.4) }));
    plinth.position.y = 0.31 + 0.015; plinth.castShadow = plinth.receiveShadow = true; g.add(plinth);
    const step = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.22, 3.0, 2, 0.05), M(0x8e8a82, { map: tex('concrete_col.jpg', 3, 0.3) }));
    step.position.y = 0.11 + 0.015; step.castShadow = step.receiveShadow = true; g.add(step);
    // the carving: a canvas front texture (stone grain, the carved letters lit from above-left, a bump map from the same letters)
    const CW = 1024, CH2 = Math.round(1024 * H / W);
    const LINES = [['AT NIGHT,', 0.17], ['IF YOU LIE', 0.37], ['', 0.56], ['THE LONG MAN', 0.75], ['TAKES YOU', 0.91]];
    const grain = (gx, w, h) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      gx.fillStyle = '#8f8c86'; gx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { const v = 120 + r() * 50 | 0; gx.fillStyle = `rgba(${v},${v - 3},${v - 8},${0.08 + r() * 0.12})`; gx.fillRect(r() * w, r() * h, 2 + r() * 18, 2 + r() * 10); }
      for (let i = 0; i < 26; i++) { gx.strokeStyle = 'rgba(60,58,54,0.25)'; gx.lineWidth = 1 + r() * 2; gx.beginPath(); let x = r() * w, y = r() * h; gx.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 80; y += r() * 40; gx.lineTo(x, y); } gx.stroke(); }
      // weathering: darker at the bottom, moss at the foot
      const gr = gx.createLinearGradient(0, h * 0.7, 0, h); gr.addColorStop(0, 'rgba(40,50,30,0)'); gr.addColorStop(1, 'rgba(40,60,30,0.35)'); gx.fillStyle = gr; gx.fillRect(0, 0, w, h); };
    const letters = (gx, w, h, col, dx = 0, dy = 0) => { gx.fillStyle = col; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.font = `900 ${w * 0.118}px Cap`;
      for (const [s, y] of LINES) if (s) gx.fillText(s, w / 2 + dx, h * y + dy);
      // the carved comma that ends the painted gap (real text: "AT NIGHT, IF YOU LIE, THE LONG MAN TAKES YOU")
      gx.fillText(',', w * 0.83 + dx, h * 0.56 + dy); };
    const front = E.canvasTex(CW, CH2, (gx, w, h) => { grain(gx, w, h);
      // border bevel
      gx.strokeStyle = 'rgba(40,38,36,0.55)'; gx.lineWidth = 10; gx.strokeRect(34, 34, w - 68, h - 68); gx.strokeStyle = 'rgba(210,206,198,0.45)'; gx.lineWidth = 4; gx.strokeRect(42, 42, w - 84, h - 84);
      letters(gx, w, h, 'rgba(222,218,210,0.85)', 3, 4);      // the lit lower-right lip of each groove
      letters(gx, w, h, '#2c2b2a', 0, 0); });                // the groove (dark grey)
    const bump = E.canvasTex(CW, CH2, (gx, w, h) => { gx.fillStyle = '#fff'; gx.fillRect(0, 0, w, h); letters(gx, w, h, '#000'); gx.strokeStyle = '#000'; gx.lineWidth = 8; gx.strokeRect(34, 34, w - 68, h - 68); });
    bump.colorSpace = THREE.NoColorSpace;
    const side = M(0x8c8982, { map: tex('concrete_col.jpg', 1, 1.2) });
    const faceM = new THREE.MeshStandardMaterial({ map: front, bumpMap: bump, bumpScale: 3, roughness: 0.92 });
    const slabG = new RoundedBoxGeometry(W, H, D, 4, 0.12);
    // per-face materials: RoundedBoxGeometry has no groups: the front gets its own plane 3 mm proud of the face
    const body = new THREE.Mesh(slabG, side); body.castShadow = body.receiveShadow = true;
    const piv = new THREE.Group(); piv.position.set(0, 0.62 + 0.015, 0.0); piv.rotation.x = -S.tilt * PI / 180; g.add(piv);
    body.position.set(0, H / 2, 0); piv.add(body);
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, H - 0.2), faceM); fp.position.set(0, H / 2, D / 2 + 0.003); fp.receiveShadow = true; piv.add(fp); fp.name = 'stone22_face';
    // DOWN: bright white paint, ~4 deg crooked, a little too big, a drip under the N (a separate decal 1 cm proud: never coplanar)
    const paintC = E.canvasTex(1024, 300, (gx, w, h) => { gx.clearRect(0, 0, w, h); gx.fillStyle = '#fbfbf6'; gx.textAlign = 'center'; gx.textBaseline = 'middle';
      gx.font = `900 ${w * 0.25}px Cap`; gx.fillText('DOWN', w / 2, h * 0.46);
      // brush streaks + the drip under the N
      let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      gx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 160; i++) { gx.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.3})`; gx.fillRect(r() * w, r() * h, 20 + r() * 60, 2); }
      gx.globalCompositeOperation = 'source-over'; gx.fillStyle = '#fbfbf6'; const nx = w * 0.79; gx.fillRect(nx - 7, h * 0.62, 14, h * 0.26); gx.beginPath(); gx.arc(nx, h * 0.88, 11, 0, 2 * PI); gx.fill();
      gx.fillRect(w * 0.28 - 5, h * 0.62, 10, h * 0.12); });
    // the flake mask (alphaTest): paint 1 = all there, 0 = all gone. Deterministic noise blobs.
    const flake = E.canvasTex(512, 150, (gx, w, h) => { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      gx.fillStyle = '#fff'; gx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { const v = r() * 255 | 0; gx.fillStyle = `rgb(${v},${v},${v})`; gx.beginPath(); gx.ellipse(r() * w, r() * h, 4 + r() * 22, 3 + r() * 12, r() * PI, 0, 2 * PI); gx.fill(); } });
    flake.colorSpace = THREE.NoColorSpace;
    const paintM = new THREE.MeshStandardMaterial({ map: paintC, alphaMap: flake, transparent: false, alphaTest: 0.02, roughness: 0.6, emissive: 0xffffff, emissiveMap: paintC, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const down = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.75), paintM); down.name = 'stone22_DOWN';
    down.position.set(-0.12, H * (1 - 0.56) + 0.02, D / 2 + 0.012); down.rotation.z = 4 * PI / 180; piv.add(down);
    T22.stoneParts = { piv, fp, down, paintM, H, W, D };
    // the flakes that fell (line 31): small white chips on the plinth, shown with paint < 1
    const chipM = M(0xf4f2ea, { roughness: 0.7 }); const chips = new THREE.Group(); chips.name = 'stone22_chips'; g.add(chips);
    for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.06 + (i % 3) * 0.03, 0.006, 0.05 + (i % 2) * 0.03), chipM);
      c.position.set(-0.9 + (i * 0.37) % 1.8, 0.635 + 0.004, 0.62 + ((i * 0.23) % 0.3)); c.rotation.y = i * 1.3; chips.add(c); }
    SET.stone22 = (o = {}) => { const p = o.paint ?? 1, gl = o.glow ?? 0; paintM.alphaTest = Math.min(0.999, Math.max(0.02, 1.02 - p)); paintM.needsUpdate = true;
      paintM.emissiveIntensity = 1.6 * gl; down.visible = p > 0.01; chips.visible = p < 0.98; };
    SET.stone22({});
    SET.MAP.Stone22 = tn(...S.p); SET.MAP.StoneFace22 = () => fp.getWorldPosition(v3());
  }

  // ================================================================================================ BOARDS
  // A standing board: a 0.08 plank (wood texture) bolted to the wall by two iron brackets, a pillow block at the head, a footrest
  // ledge, leather straps with brass buckles. Local frame: the plank FRONT face is z 0 (the sleeper's back touches it), the wall
  // is behind at z -0.08 - 0.06 (brackets); y 0 = the floor; x 0 = the board centre. o.w / o.h: plank size; o.foot: the footrest
  // top; o.straps: 2 (chest + shins) | 3 (+ hips: TRIPLE STRAPS); o.gold: the Mayor's (gold leaf + red velvet straps); o.snapped:
  // the chest strap torn (two ends hanging); o.kid: smaller rounded top.
  const woodT = tex('t21_wood_col.png', 1, 2);
  const MAT = { wood: M(0xc89a68, { map: woodT, roughness: 0.75 }), gold: M(0xe0b040, { metalness: 0.75, roughness: 0.32, map: woodT }), iron: M(0x3a3a40, { metalness: 0.6, roughness: 0.5 }),
    leather: M(0x6a3e22, { roughness: 0.6 }), velvet: M(0xa01828, { roughness: 0.85 }), brass: M(0xd8b048, { metalness: 0.8, roughness: 0.3 }),
    pillowB: M(0x6c8ed8, { roughness: 0.95 }), pillowY: M(0xf0d050, { roughness: 0.95 }), pillowW: M(0xe8e4dc, { roughness: 0.95 }), pillowR: M(0xb02030, { roughness: 0.9 }) };
  T22.MAT = MAT;
  const rb = (w, h, d, m, r = 0.02) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m); x.castShadow = x.receiveShadow = true; return x; };
  SET.board22 = (o = {}) => { const w = o.w ?? 0.8, h = o.h ?? 2.1, g = new THREE.Group(); g.name = 'board22' + (o.gold ? '_gold' : '') + (o.snapped ? '_snapped' : '');
    const wm = o.gold ? MAT.gold : MAT.wood, sm = o.gold ? MAT.velvet : MAT.leather;
    const foot = o.foot ?? 0.14;
    const pl = rb(w, h - foot + 0.02, 0.08, wm, 0.025); pl.position.set(0, foot + (h - foot) / 2, -0.04); g.add(pl);
    // two planks seams (grooves): thin dark inlays
    for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, h - foot - 0.1, 0.004), M(0x4a3020)); s.position.set(sx * w / 6, foot + (h - foot) / 2, 0.001); g.add(s); }
    const fr = rb(w + 0.04, 0.09, 0.26, wm, 0.02); fr.position.set(0, foot - 0.045, 0.09); g.add(fr); g.userData.footTop = foot;   // footrest ledge
    for (const y of [h * 0.28, h * 0.8]) { const br = rb(w * 0.7, 0.07, 0.07, MAT.iron, 0.01); br.position.set(0, y, -0.115); g.add(br); }
    for (const sx of [-1, 1]) { const leg = rb(0.07, foot, 0.07, MAT.iron, 0.01); leg.position.set(sx * (w / 2 - 0.08), foot / 2, 0.15); g.add(leg); }
    if (o.gold) { const crest = rb(w * 0.5, 0.22, 0.05, MAT.gold, 0.03); crest.position.set(0, h + 0.08, -0.03); g.add(crest);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), M(0xc01020, { metalness: 0.3, roughness: 0.2 })); gem.position.set(0, h + 0.08, 0.01); g.add(gem); }
    g.userData.o = { ...o, w, h, foot }; g.userData.straps = []; g.userData.sm = sm;
    return g; };
  // strap the sleeper `id` onto board B (placed in the world already). The body is solved against the board: feet ON the footrest,
  // the torso's back ON the plank front (z 0 + 1 cm), the head on the pillow block (the pillow fills the gap behind the head). The
  // straps are rebuilt to the measured body: chest (over both arms), shins, + hips (triple). Returns { gapBack, gapFeet }.
  SET.strapOn22 = (id, B, t, o = {}) => { const ch = CH[id]; if (!ch) return null;
    B.updateWorldMatrix(true, true); const q = B.getWorldQuaternion(new THREE.Quaternion()), ry = new THREE.Euler().setFromQuaternion(q, 'YXZ').y;
    const bo = B.userData.o, toW = (x, y, z) => B.localToWorld(v3(x, y, z));
    E.S(id, toW(0, bo.foot, 0.25), ry + PI, { t, face: o.face ?? 'closed', calm: true });   // facing the board's +z (away from the wall)
    if (SET.qaState22) SET.qaState22(id, 'back', B);
    // measure in the board's frame
    const inv = new THREE.Matrix4().copy(B.matrixWorld).invert();
    const boxL = obj => { obj.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(obj); return b.applyMatrix4(inv); };
    const tb = boxL(ch.P.Torso), all = boxL(ch.g), hb = ch.P.HeadMesh ? boxL(ch.P.HeadMesh) : null;
    const dz = 0.006 - tb.min.z, dy = bo.foot + 0.004 - all.min.y;
    const d = toW(0, dy, dz).sub(toW(0, 0, 0)); ch.g.position.add(d); ch.g.updateMatrixWorld(true);
    // the pillow block: from the plank to the back of the head (min 4 cm)
    const hb2 = ch.P.HeadMesh ? boxL(ch.P.HeadMesh) : null; let gapHead = 0;
    if (hb2) gapHead = hb2.min.z;
    if (!B.userData.pillow) { const pm = o.pillow || MAT.pillowW; const pw = rb(Math.min(bo.w - 0.1, 0.5), 0.3, 0.1, pm, 0.05); pw.name = 'pillow22'; B.add(pw); B.userData.pillow = pw; }
    if (hb2) { const pz = Math.max(0.04, gapHead); const P = B.userData.pillow; P.scale.z = pz / 0.1; P.position.set(0, (hb2.min.y + hb2.max.y) / 2 - 0.02, pz / 2 - 0.002); }
    // straps (rebuilt every call: the act may strap someone of another size): front band 2 cm in front of the body at that height
    for (const s of B.userData.straps) B.remove(s); B.userData.straps = [];
    const sm = B.userData.sm, fb = boxL(ch.g);
    const band = (yc, hgt, snapped) => { const front = (() => { // the body's front z at this height band (the max over every part box crossing it)
        let z = 0; ch.g.traverse(n => { if (!n.isMesh || !n.visible) return; const b = boxL(n); if (b.max.y > yc - hgt / 2 && b.min.y < yc + hgt / 2 && b.max.z < 0.9) z = Math.max(z, b.max.z); }); return z + 0.02; })();
      const xs = [Math.min(fb.min.x, -bo.w / 2) - 0.03, Math.max(fb.max.x, bo.w / 2) + 0.03], w = xs[1] - xs[0], cx = (xs[0] + xs[1]) / 2;
      const grp = new THREE.Group(); grp.name = 'strap22'; B.add(grp); B.userData.straps.push(grp);
      if (!snapped) { const a = rb(w, hgt, 0.025, sm, 0.008); a.position.set(cx, yc, front + 0.0125); grp.add(a);
        const bk = rb(0.11, hgt + 0.035, 0.03, MAT.brass, 0.01); bk.position.set(cx + w * 0.18, yc, front + 0.03); grp.add(bk);
        const hole = rb(0.06, hgt - 0.01, 0.012, sm, 0.004); hole.position.set(cx + w * 0.18, yc, front + 0.047); grp.add(hole); }
      else { for (const sx of [-1, 1]) { const e = rb(0.03, 0.42, hgt, sm, 0.008); e.position.set(cx + sx * (w / 2 - 0.02), yc - 0.19, front * 0.5); e.rotation.x = 0.12 * sx; grp.add(e); } }
      for (const sx of [-1, 1]) { const s = rb(0.025, hgt, front + 0.1, sm, 0.008); s.position.set(sx > 0 ? xs[1] : xs[0], yc, (front + 0.1) / 2 - 0.1); grp.add(s); }
      return front; };
    const tb2 = boxL(ch.P.Torso), lb = ch.P.LegL ? boxL(ch.P.LegL) : null;
    const yChest = tb2.min.y + (tb2.max.y - tb2.min.y) * 0.62;
    band(yChest, 0.09, !!bo.snapped);
    if (lb) band(lb.min.y + (lb.max.y - lb.min.y) * 0.3, 0.08, false);
    if (bo.straps === 3) band(tb2.min.y + 0.06, 0.08, false);
    const gapFeet = (() => { const b = boxL(ch.g); return +(b.min.y - bo.foot).toFixed(3); })();
    return { gapBack: +(boxL(ch.P.Torso).min.z).toFixed(3), gapFeet, gapHead: +gapHead.toFixed(3) }; };

  // ================================================================================================ THE BEDROOM (interior, night)
  { const R = LAYOUT22.room, w = R.w, d = R.d, h = R.h, wn = R.win;
    const room = new THREE.Group(); room.name = 'bed22'; room.position.copy(B0); world.add(room); T22.room = room;
    const paper = E.canvasTex(512, 512, (gx, W, H) => { gx.fillStyle = '#c9d2e4'; gx.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 64) { gx.fillStyle = 'rgba(255,255,255,0.35)'; gx.fillRect(x, 0, 18, H); }
      gx.fillStyle = 'rgba(70,90,140,0.35)'; for (let y = 32; y < H; y += 96) for (let x = 40; x < W; x += 64) { gx.beginPath(); gx.arc(x, y + (x % 128 ? 48 : 0), 7, 0, 2 * PI); gx.fill(); } });
    paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(4, 2);
    const wallM = M(0xffffff, { map: paper, roughness: 0.95 }), trimM = M(0xf2efe6, { roughness: 0.7 }), ceilM = M(0xf4f2ee, { emissive: 0x3a4660, emissiveIntensity: 1 });
    const floorT = E.planks(0x9a6a40, 22); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 2.5);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), M(0xffffff, { map: floorT, roughness: 0.8 })); fl.position.set(0, -0.05, 0); fl.receiveShadow = true; fl.name = 'bed22_floor'; room.add(fl); floor(fl);
    const wall = (W2, H2, p, ry, nm) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W2, H2, 0.12), wallM); m.position.copy(p); m.rotation.y = ry; m.receiveShadow = true; m.name = nm; room.add(m); return m; };
    // back wall with the window hole: 4 pieces round x wn.x, y sill..head
    const zb = -d / 2 - 0.06;
    wall(w / 2 + wn.x[0], h, v3((-w / 2 + wn.x[0]) / 2, h / 2, zb), 0, 'bed22_wallB_l');
    wall(w / 2 - wn.x[1], h, v3((w / 2 + wn.x[1]) / 2, h / 2, zb), 0, 'bed22_wallB_r');
    wall(wn.x[1] - wn.x[0], wn.sill, v3(0, wn.sill / 2, zb), 0, 'bed22_wallB_low');
    wall(wn.x[1] - wn.x[0], h - wn.head, v3(0, (h + wn.head) / 2, zb), 0, 'bed22_wallB_top');
    wall(d + 0.24, h, v3(-w / 2 - 0.06, h / 2, 0), PI / 2, 'bed22_wallL');
    wall(d + 0.24, h, v3(w / 2 + 0.06, h / 2, 0), PI / 2, 'bed22_wallR');
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.1, d + 0.24), ceilM); ceil.position.set(0, h + 0.05, 0); ceil.receiveShadow = true; room.add(ceil);
    // skirting + crown trims
    for (const [x, z, ww, ry] of [[0, -d / 2 + 0.015, w, 0], [-w / 2 + 0.015, 0, d, PI / 2], [w / 2 - 0.015, 0, d, PI / 2]]) {
      const sk = rb(ww, 0.14, 0.03, trimM, 0.01); sk.position.set(x, 0.07, z); sk.rotation.y = ry; room.add(sk);
      const cr = rb(ww, 0.08, 0.04, trimM, 0.01); cr.position.set(x, h - 0.04, z); cr.rotation.y = ry; room.add(cr); }
    // the WINDOW: frame, a deep SILL (visible ledge, line 13 / 17-18 / 20), muntins, glass panes (the glass breaks on CRASH: node
    // bed22_glass; the props part swaps it for shards), curtains tied back each side
    const wx = (wn.x[0] + wn.x[1]) / 2, ww = wn.x[1] - wn.x[0], wh = wn.head - wn.sill;
    const sill = rb(ww + 0.36, 0.06, 0.3, trimM, 0.015); sill.position.set(wx, wn.sill + 0.03, -d / 2 + 0.06); sill.name = 'bed22_sill'; room.add(sill);
    const apron = rb(ww + 0.24, 0.12, 0.03, trimM, 0.01); apron.position.set(wx, wn.sill - 0.08, -d / 2 + 0.02); room.add(apron);
    for (const sx of [-1, 1]) { const j = rb(0.08, wh + 0.1, 0.18, trimM, 0.01); j.position.set(wx + sx * (ww / 2 + 0.02), wn.sill + wh / 2, -d / 2 - 0.03); room.add(j); }
    const hd = rb(ww + 0.24, 0.09, 0.18, trimM, 0.01); hd.position.set(wx, wn.head + 0.03, -d / 2 - 0.03); room.add(hd);
    const mullion = rb(0.05, wh, 0.05, trimM, 0.01); mullion.position.set(wx, wn.sill + wh / 2, -d / 2 - 0.08); room.add(mullion);
    const transom = rb(ww, 0.05, 0.05, trimM, 0.01); transom.position.set(wx, wn.sill + wh * 0.55, -d / 2 - 0.08); room.add(transom);
    const glassM = new THREE.MeshStandardMaterial({ color: 0x9fb4d8, roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.16, depthWrite: false });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassM); glass.position.set(wx, wn.sill + wh / 2, -d / 2 - 0.1); glass.name = 'bed22_glass'; room.add(glass); T22.glass = glass;
    const curtM = M(0x4a5a9a, { roughness: 0.95 });
    curtM.side = THREE.DoubleSide;
    const drape = (W2, H2, tieY) => { const g2 = new THREE.PlaneGeometry(W2, H2, 28, 16), P2 = g2.attributes.position;
      for (let k = 0; k < P2.count; k++) { const x = P2.getX(k), y = P2.getY(k), u = (x / W2 + 0.5), vy = (y + H2 / 2);   // folds + gathered at the tie-back
        const gather = Math.exp(-Math.pow((vy - tieY) / 0.3, 2)) * 0.4; P2.setX(k, x * (1 - gather)); P2.setZ(k, 0.025 * Math.sin(u * PI * 5) * (1 + gather)); }
      g2.computeVertexNormals(); return g2; };
    for (const sx of [-1, 1]) { const H2 = wn.head - wn.sill - 0.02, c = new THREE.Mesh(drape(0.3, H2, 0.42), curtM);   // short panels INSIDE the opening (no clash with the boards)
      c.position.set(wx + sx * (ww / 2 - 0.13), wn.sill + 0.04 + H2 / 2, -d / 2 - 0.02); c.castShadow = true; room.add(c);
      const tie = rb(0.14, 0.04, 0.1, MAT.brass, 0.015); tie.position.set(c.position.x, wn.sill + 0.46, c.position.z + 0.05); room.add(tie); }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, ww - 0.1, 8), MAT.iron); rod.rotation.z = PI / 2; rod.position.set(wx, wn.head - 0.04, -d / 2 - 0.02); room.add(rod);
    // dressing: a rug, a toy box, a lamp table, a little shelf, a picture
    const rug = rb(1.5, 0.012, 1.1, M(0x3a4a7a, { roughness: 1 }), 0.005); rug.position.set(2.45, 0.006, 1.2);   // clear of the lying spots (17-20) room.add(rug); rug.receiveShadow = true;
    const toy = rb(0.8, 0.5, 0.45, M(0xd08a3a, { map: woodT }), 0.03); toy.position.set(w / 2 - 0.6, 0.25 + 0.015, 1.4); room.add(toy);
    const shelf = rb(1.0, 0.05, 0.25, M(0xc89a68, { map: woodT }), 0.01); shelf.position.set(w / 2 - 0.65, 2.3, -d / 2 + 0.13); room.add(shelf);
    for (let k = 0; k < 4; k++) { const bk = rb(0.08, 0.26, 0.18, M([0xc03030, 0x3060c0, 0x40a050, 0xe0b030][k]), 0.01); bk.position.set(w / 2 - 1.0 + k * 0.1, 2.46, -d / 2 + 0.13); room.add(bk); }
    const pic = rb(0.6, 0.45, 0.03, M(0x6a4a30), 0.01); pic.position.set(-w / 2 + 0.03, 2.2, 1.0); pic.rotation.y = PI / 2; room.add(pic);
    // BOARDS: Daniel (blue pillow) + Mia (yellow pillow, kid board) on the back wall either side of the window; Mom + Dad on the
    // left wall; the dog's tiny board in the back-right corner. Sized from the measured cast (heights logged by the test).
    const hOf = id => { const ch = CH[id]; if (!ch) return { h: 1.6, w: 0.7 }; if (!ch.base) E.resetChar(ch); E.S(id, v3(0, 0, 0), 0, { t: 0, calm: true }); ch.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(ch.g), bw = new THREE.Box3(); for (const k of ['Torso', 'ArmL', 'ArmR']) if (ch.P[k]) bw.union(new THREE.Box3().setFromObject(ch.P[k])); E.resetChar(ch); return { h: +(b.max.y - b.min.y).toFixed(3), w: +(bw.max.x - bw.min.x).toFixed(3) }; };
    const mD = hOf('dan'), mM = hOf('mia'), mMo = hOf('mom'), mDa = hOf('dad'); T22.sizes = { dan: mD, mia: mM, mom: mMo, dad: mDa };
    const bz = -d / 2 + 0.14;   // plank front face 0.14 off the back wall (brackets)
    const mk = (key, o, x, z, ry) => { const B = SET.board22(o); B.position.set(x, 0, z); B.rotation.y = ry; room.add(B); B.name = 'board22_' + key; return B; };
    T22.boards = {
      dan: mk('dan', { w: Math.max(0.78, mD.w + 0.12), h: mD.h + 0.32 }, R.dan, bz, 0),
      mia: mk('mia', { w: Math.max(0.62, mM.w + 0.12), h: mM.h + 0.36, kid: true }, R.mia, bz, 0),
      mom: mk('mom', { w: Math.max(0.8, mMo.w + 0.12), h: mMo.h + 0.3 }, -w / 2 + 0.14, R.mom, PI / 2),
      dad: mk('dad', { w: Math.max(0.84, mDa.w + 0.12), h: mDa.h + 0.3 }, -w / 2 + 0.14, R.dad, PI / 2),
    };
    // the dog's tiny board (a real dog asset strapped on, grumpy: line 3)
    { const B = mk('dog', { w: 0.5, h: 1.25, foot: 0.3 }, w / 2 - 0.45, -d / 2 + 0.14, 0); T22.boards.dog = B;
      const dg = put('dog', v3(0, 0, 0), 0, 0.62, { parent: B }); if (dg) { dg.rotation.x = -PI / 2 + 0.05; dg.position.set(0, 0.32, 0.36);
        dg.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(dg).applyMatrix4(new THREE.Matrix4().copy(B.matrixWorld).invert()); dg.position.z -= bb.min.z - 0.01; dg.position.y += 0.31 - bb.min.y; T22.dog = dg;
        dg.updateMatrixWorld(true); let fz = 0.3; dg.traverse(n => { if (n.isMesh && /^(Body|Chest|Belly)$/.test(n.name)) { const b = new THREE.Box3().setFromObject(n).applyMatrix4(new THREE.Matrix4().copy(B.matrixWorld).invert()); fz = Math.max(fz, b.max.z); } });
        for (const y of [0.62, 0.95]) { const s = rb(0.58, 0.05, fz + 0.03, MAT.leather, 0.01); s.position.set(0, y, (fz + 0.03) / 2); B.add(s); const k = rb(0.07, 0.07, 0.02, MAT.brass, 0.006); k.position.set(0.12, y, fz + 0.035); B.add(k); } } }
    // OUTSIDE THE WINDOW: rooftops (the street below the upstairs room: houses 3.6 m lower), a lamp glow, trees, the moon sky
    const out = new THREE.Group(); out.name = 'bed22_outside'; room.add(out);
    for (let k = 0; k < 7; k++) { const x = -24 + k * 8.5, z = -27 - (k % 2) * 6; put(KINDS[k % 4], v3(x, -4.6, z), (k % 3) * 0.05, 1, { parent: out, recolor: PAL[k % PAL.length] }); }
    for (let k = 0; k < 5; k++) put('nt_pine_tall', v3(-18 + k * 9, -4.6, -42), k, 1.1, { parent: out });
    const og = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), M(0x4a6040, { map: tex('grass_col.jpg', 30, 15) })); og.rotation.x = -PI / 2; og.position.set(0, -4.62, -30); out.add(og);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 8), M(0xffffff, { map: tex('cobble_col.jpg', 30, 2) })); road.rotation.x = -PI / 2; road.position.set(0, -4.6, -12); out.add(road);
    // moonlight: a cool shaft through the window onto the floor (the sun of fnight lights the faces from the lens side)
    const moonS = new THREE.SpotLight(0xb8c8ff, 40, 14, 0.42, 0.5, 1.2); moonS.position.set(wx - 1.2, 5.5, -d / 2 - 4.5); moonS.target.position.set(wx + 0.2, 0, -0.6); moonS.castShadow = true; moonS.shadow.mapSize.set(1024, 1024);
    room.add(moonS); room.add(moonS.target); T22.moonS = moonS;
    const fillL = new THREE.PointLight(0x8a9ad0, 7, 10, 1.4); fillL.position.set(0.5, h - 0.5, 1.8); room.add(fillL); T22.roomFill = fillL;
    SET.MAP.BedSill22 = bd(wx, wn.sill + 0.06, -d / 2 + 0.06); SET.MAP.BedFloorUnderSill22 = bd(wx, 0, -d / 2 + 0.55);
    SET.qaRoomBox22 = new THREE.Box3(bd(-w / 2, 0, -d / 2), bd(w / 2, h, d / 2 + 1.2));   // the lens may stand 1.2 m into the open side (the 4th wall is open)
  }

  // ================================================================================================ THE MAYOR'S STALL + CRATE (day)
  { const s = new THREE.Group(); s.name = 'stall22'; s.position.copy(tn(...LAYOUT22.stall)); s.rotation.y = -PI / 2; world.add(s); T22.stall = s;
    const top = rb(4.2, 0.08, 1.2, M(0xc89a68, { map: woodT }), 0.02); top.position.set(0, 1.0, 0); s.add(top);
    for (const [x, z] of [[-2, -0.5], [2, -0.5], [-2, 0.5], [2, 0.5]]) { const p = rb(0.1, 2.8, 0.1, MAT.wood, 0.02); p.position.set(x, 1.4, z); s.add(p); }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.05, 1.8), M(0xffffff, { map: E.canvasTex(256, 64, (gx, w, h) => { for (let i = 0; i < 8; i++) { gx.fillStyle = i % 2 ? '#f4f0e6' : '#c03040'; gx.fillRect(i * w / 8, 0, w / 8, h); } }) }));
    canopy.position.set(0, 2.85, 0.2); canopy.rotation.x = 0.18; s.add(canopy);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.55), new THREE.MeshStandardMaterial({ map: E.canvasTex(1024, 156, (gx, w, h) => { gx.fillStyle = '#f2e2b0'; gx.fillRect(0, 0, w, h); gx.strokeStyle = '#6a3e22'; gx.lineWidth = 10; gx.strokeRect(6, 6, w - 12, h - 12);
      gx.fillStyle = '#7a2a18'; gx.font = '900 92px Cap'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText('BOARDS FOR SALE', w / 2, h / 2 + 4); }), roughness: 0.8 }));
    sign.position.set(0, 2.45, 0.92); s.add(sign);
    // display: a plain board, a double-strap board (+EXTRA), the Mayor's GOLD board on a stand
    const b1 = SET.board22({ w: 0.7, h: 1.9 }); b1.position.set(-1.4, 0, 1.0); b1.rotation.x = -0.12; s.add(b1);
    const b2 = SET.board22({ w: 0.7, h: 1.9, straps: 3 }); b2.position.set(-0.55, 0, 1.05); b2.rotation.x = -0.12; s.add(b2);
    const gb = SET.board22({ w: 0.86, h: 2.2, gold: true }); gb.position.set(1.2, 0, 1.1); gb.rotation.y = -0.25; s.add(gb); T22.goldBoard = gb;
    // dummy strap bands on the display boards (no sleeper): two flat leather bands + buckles
    for (const [b, n] of [[b1, 2], [b2, 3], [gb, 2]]) { const sm = b.userData.sm, bw = b.userData.o.w;
      [0.55, 1.35, 0.95].slice(0, n).forEach(y => { const a = rb(bw + 0.04, 0.08, 0.02, sm, 0.006); a.position.set(0, y, 0.015); b.add(a); const k = rb(0.09, 0.1, 0.025, MAT.brass, 0.008); k.position.set(bw * 0.2, y, 0.03); b.add(k); }); }
    T22.crate = put('t21_crate', tn(...LAYOUT22.crate), 0, 1.2);
  }

  // ================================================================================================ THE LONG MAN (BLOCK-OUT rig)
  T22.LM = longMan22(E, T22);

  // the flight path (line 21-30): from the family window up over the rooftops, over the square, down onto the bakery awning
  const FP = [tn(-11.4, 4.2, 63.6), tn(-9, 18, 54), tn(-5, 32, 34), tn(0, 35, 12), tn(14, 30, -2), tn(23, 14, -5), tn(25.5, 4.45, -5.1)];   // from just outside FamWin22 (-12.4, 4.0, 63.6) to the top of the awning as measured (x 24.7..26.3, top y 4.18)
  const curve = new THREE.CatmullRomCurve3(FP, false, 'centripetal'); SET.flight22 = u => curve.getPointAt(Math.min(1, Math.max(0, u)));
  // the bakery awning top (measured): the landing target
  if (T22.bakery) { T22.bakery.updateMatrixWorld(true); let bb = null; T22.bakery.traverse(n => { if (n.isMesh && n.material.name === 'Awning') { const b = new THREE.Box3().setFromObject(n); bb = bb ? bb.union(b) : b; } });
    T22.awning = bb; if (bb) SET.MAP.Awning22 = bb.getCenter(v3()).setY(bb.max.y); }
  if (SET.groundSafe22) SET.groundSafe22(T22.floors.filter(f => /grass|cobble|walk/.test(f.name)), [T22.stone]);
  if (SET.desatWorld) SET.desatWorld(new Set([T22.LM.root]));
  return T22;
}

// =================================================================================================== THE LONG MAN BLOCK-OUT
// ~29 m, pitch black, matte, a faint blue rim (fresnel, view-dependent: reads against the night sky), an eyeless rounded head,
// thin blocky limbs, very long 3-joint fingers. Joint names = the GLB contract for src/models/t22_longman.py (docs/ASSETS.md):
// Root > Hips > Spine > Chest > Neck > Head; Chest > ShoulderL/R > UpperArmL/R > ForeArmL/R > HandL/R > F1..F4 (a, b, c) + Thumb
// (a, b); Hips > ThighL/R > ShinL/R > FootL/R. Rest: standing, facing -z (like the cast), every limb hanging along its joint's -y.
// pose(o): { p (feet centre, world), ry, hip (forward bend, rad), spine, neck, head: [pitch, yaw], legs: { L: footW, R: footW },
//   arms: { L: { at: wristW, pole: v3, hand: { f: dirW, n: palmNormalW }, curl: [a, b, c] | number, spread }, R: ... } }.
export function longMan22(E, T22) {
  const { THREE, v3, PI, world, SET } = E;
  const rim = new THREE.Color(0x6a86d8);
  const mat = new THREE.MeshStandardMaterial({ color: 0x07070a, roughness: 0.94, metalness: 0.0 });
  mat.onBeforeCompile = sh => { sh.uniforms.uRim = { value: rim }; sh.uniforms.uRimK = { value: 0.55 };
    sh.fragmentShader = 'uniform vec3 uRim; uniform float uRimK;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float rf = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.6); totalEmissiveRadiance += uRim * rf * uRimK; }`);
    mat.userData.sh = sh; };
  mat.customProgramCacheKey = () => 'lm22rim'; mat.name = 'LongManBlack';
  const seg = (parent, name, len, w, d, o = {}) => { const j = new THREE.Group(); j.name = name; parent.add(j);
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, len, d, 2, Math.min(w, d) * 0.3), mat); m.position.y = o.up ? len / 2 : -len / 2; m.castShadow = true; m.receiveShadow = false; m.name = name + '_m'; j.add(m); j.userData.len = len; return j; };
  const root = new THREE.Group(); root.name = 'LongMan22'; world.add(root);
  const N = {};
  const hips = N.Hips = new THREE.Group(); hips.name = 'Hips'; root.add(hips); hips.position.y = 15.4;
  const pelvis = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.3, 1.2, 2, 0.35), mat); pelvis.castShadow = true; hips.add(pelvis);
  const spine = N.Spine = seg(hips, 'Spine', 4.2, 1.9, 1.0, { up: true }); spine.position.y = 0.4;
  const chest = N.Chest = seg(spine, 'Chest', 4.6, 2.9, 1.3, { up: true }); chest.position.y = 4.2;
  const neck = N.Neck = seg(chest, 'Neck', 1.7, 0.62, 0.62, { up: true }); neck.position.y = 4.6;
  const head = N.Head = new THREE.Group(); head.name = 'Head'; neck.add(head); head.position.y = 1.6;
  { const hm = new THREE.Mesh(new RoundedBoxGeometry(2.1, 3.0, 2.3, 5, 0.85), mat); hm.position.y = 1.45; hm.castShadow = true; hm.name = 'Head_m'; head.add(hm); }
  for (const s of ['L', 'R']) { const sx = s === 'L' ? -1 : 1;
    const sh = N['Shoulder' + s] = new THREE.Group(); sh.name = 'Shoulder' + s; chest.add(sh); sh.position.set(sx * 1.75, 4.15, 0);
    const cap = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.8, 1.0, 2, 0.25), mat); cap.castShadow = true; sh.add(cap);
    const ua = N['UpperArm' + s] = seg(sh, 'UpperArm' + s, 8.6, 0.62, 0.62);   // arms that hang to his ankles: the 'Long' Man
    const fa = N['ForeArm' + s] = seg(ua, 'ForeArm' + s, 8.4, 0.54, 0.54); fa.position.y = -8.6;
    const hd = N['Hand' + s] = new THREE.Group(); hd.name = 'Hand' + s; fa.add(hd); hd.position.y = -8.4;
    const palm = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.5, 0.34, 2, 0.12), mat); palm.position.y = -0.75; palm.castShadow = true; hd.add(palm);
    const F = N['F' + s] = [];
    for (let k = 0; k < 4; k++) { const L = [1.45, 1.3, 1.15].map(x => x * (k === 0 || k === 3 ? 0.88 : 1));
      const a = seg(hd, `F${k + 1}a${s}`, L[0], 0.24, 0.24); a.position.set(-0.47 + k * 0.313, -1.5, 0);
      const b = seg(a, `F${k + 1}b${s}`, L[1], 0.21, 0.21); b.position.y = -L[0];
      const c = seg(b, `F${k + 1}c${s}`, L[2], 0.18, 0.18); c.position.y = -L[1];
      const tip = new THREE.Object3D(); tip.position.y = -L[2]; c.add(tip); F.push({ a, b, c, tip }); }
    const ta = seg(hd, 'Thumb' + s + 'a', 1.0, 0.24, 0.24); ta.position.set(sx * 0.62, -0.5, -0.12); ta.rotation.z = sx * 0.6;
    const tb = seg(ta, 'Thumb' + s + 'b', 0.9, 0.21, 0.21); tb.position.y = -1.0; N['Thumb' + s] = { a: ta, b: tb };
    const th = N['Thigh' + s] = seg(hips, 'Thigh' + s, 7.4, 0.8, 0.8); th.position.set(sx * 0.75, -0.3, 0);
    const sn = N['Shin' + s] = seg(th, 'Shin' + s, 7.2, 0.7, 0.7); sn.position.y = -7.4;
    const ft = N['Foot' + s] = new THREE.Group(); ft.name = 'Foot' + s; sn.add(ft); ft.position.y = -7.2;
    const fm = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.5, 2.6, 2, 0.18), mat); fm.position.set(0, -0.25, -0.75); fm.castShadow = true; ft.add(fm); }
  const REST = []; root.traverse(n => REST.push([n, n.position.clone(), n.quaternion.clone()]));
  const q = new THREE.Quaternion(), qp = new THREE.Quaternion(), DOWN = v3(0, -1, 0);
  // orient joint j so its -y axis points along dirW (world), keeping the twist that best keeps its +z toward zW (if given)
  const aimJ = (j, dirW, zW) => { j.parent.updateMatrixWorld(true); j.parent.getWorldQuaternion(qp);
    let wq; if (zW) { const y = dirW.clone().normalize().negate(), z = zW.clone().sub(y.clone().multiplyScalar(zW.dot(y))).normalize(), x = v3().crossVectors(y, z);
      wq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
    else wq = new THREE.Quaternion().setFromUnitVectors(DOWN, dirW.clone().normalize());
    j.quaternion.copy(qp.invert().multiply(wq)); j.updateMatrixWorld(true); };
  const wpos = j => { j.updateMatrixWorld(true); return j.getWorldPosition(v3()); };
  const ik2 = (j1, j2, j3, T, pole) => { const S = wpos(j1), a = j1.userData.len, b = j2.userData.len; let D = T.clone().sub(S); const d = Math.min(D.length(), (a + b) * 0.995, ); D.normalize();
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    const pp = (pole || v3(0, 0, -1)).clone(); pp.sub(D.clone().multiplyScalar(pp.dot(D))).normalize();
    const El = S.clone().addScaledVector(D, x).addScaledVector(pp, h), Tc = S.clone().addScaledVector(D, d);
    aimJ(j1, El.clone().sub(S)); aimJ(j2, Tc.clone().sub(El)); return { elbow: El, end: Tc }; };
  const LM = { root, N, mat,
    reset() { for (const [n, p, qq] of REST) { n.position.copy(p); n.quaternion.copy(qq); } root.visible = true; },
    pose(o = {}) { LM.reset(); root.position.copy(o.p || v3()); root.rotation.set(0, o.ry || 0, 0);
      hips.position.y = 15.4 + (o.drop || 0);
      hips.rotation.x = -(o.hip || 0); spine.rotation.x = -(o.spine || 0) * 0.5; chest.rotation.x = -(o.spine || 0) * 0.5; neck.rotation.x = -(o.neck || 0);
      if (o.twist) chest.rotation.y = o.twist;
      if (o.head) { head.rotation.x = -(o.head[0] || 0); head.rotation.y = o.head[1] || 0; }
      root.updateMatrixWorld(true);
      const fwd = v3(0, 0, -1).applyAxisAngle(v3(0, 1, 0), o.ry || 0);
      // feet that the straight legs cannot reach lower the hips (the knees bend): no floating foot, ever
      if (o.legs) { let need = 0; for (const s of ['L', 'R']) { const lg = o.legs[s]; if (!lg) continue; const J = wpos(N['Thigh' + s]), A = lg.clone().add(v3(0, 0.5, 0)), Lr = 0.985 * (N['Thigh' + s].userData.len + N['Shin' + s].userData.len);
          const hz = Math.hypot(J.x - A.x, J.z - A.z), vy = Math.sqrt(Math.max(0, Lr * Lr - hz * hz)); need = Math.max(need, (J.y - A.y) - vy); }
        if (need > 0) { hips.position.y -= need; root.updateMatrixWorld(true); } LM.autoDrop = need; }
      for (const s of ['L', 'R']) { const lg = o.legs && o.legs[s]; if (lg) { const ankle = lg.clone().add(v3(0, 0.5, 0)); ik2(N['Thigh' + s], N['Shin' + s], null, ankle, fwd.clone()); aimJ(N['Foot' + s], v3(0, -1, 0), fwd.clone().negate()); }
        const ar = o.arms && o.arms[s]; if (!ar) continue;
        if (ar.at) ik2(N['UpperArm' + s], N['ForeArm' + s], null, ar.at, ar.pole || fwd.clone().negate().add(v3(0, -0.3, 0)));
        const hd = N['Hand' + s]; if (ar.hand) aimJ(hd, ar.hand.f, ar.hand.n.clone().negate());
        const cu = Array.isArray(ar.curl) ? ar.curl : [ar.curl || 0.15, (ar.curl || 0.15) * 1.1, (ar.curl || 0.15) * 0.9];
        N['F' + s].forEach((f, k) => { const w = ar.fingerK ? ar.fingerK[k] : 1; f.a.rotation.set(cu[0] * w, 0, (ar.spread || 0) * (k - 1.5) * 0.12); f.b.rotation.x = cu[1] * w; f.c.rotation.x = cu[2] * w; });
        const th = N['Thumb' + s]; th.a.rotation.x = (ar.thumb ?? 0.4); th.b.rotation.x = (ar.thumb ?? 0.4) * 0.8; }
      root.updateMatrixWorld(true); return LM; },
    // pose o, then move the whole figure (root) so the HEAD centre lands on target (the knees take the height: o.drop solved), feet
    // kept at their offsets from the root; returns the head centre error
    poseHeadAt(o, target, feetRel) { let drop = o.drop || 0, err = 0;
      for (let it = 0; it < 4; it++) { LM.pose({ ...o, drop, legs: null }); const hc = LM.N.Head.children[0].getWorldPosition(v3()); const dv = target.clone().sub(hc);
        const p = (o.p || v3()).clone().add(v3(dv.x, 0, dv.z)); o = { ...o, p }; drop += dv.y; err = dv.length(); if (err < 0.01) break; }
      const fw = feetRel ? { L: o.p.clone().add(feetRel.L), R: o.p.clone().add(feetRel.R) } : null; LM.pose({ ...o, drop, legs: fw }); o.drop = drop; return { err, drop, p: o.p }; },
    hand(s) { return wpos(N['Hand' + s]); }, tips(s) { return N['F' + s].map(f => wpos(f.tip)); },
    box() { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(root); },
  };
  LM.reset(); root.visible = false;
  SET.LM22 = LM; return LM;
}
