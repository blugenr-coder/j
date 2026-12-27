// s22 "We Sleep Standing Up" - THE WORLD (web/story/m22/world22.js, world part). Supersedes the design block-in's world pieces
// (m22/town22.js: same LAYOUT, same coordinates, same SET.* names for what it had) and adds the modelled #22 sets. It does NOT
// build the Long Man (models part: t22_longman) or dress the cast (cast part).
//
// WIRING (sets part): in sets.js cast(), after the cast layers: `import { world22 } from './m22/world22.js'; world22(E);` and remove
// the STUB set (stub_* meshes + its place()d props). world22 wraps SET.qaReset22 so its per-frame defaults (SET.worldReset22) run
// every frame before the shot; if the sets part rewrites reset(), call `E.SET.worldReset22 && E.SET.worldReset22()` there instead.
// Proof / set sheet: web/test/world22.js (TEST=world22).
//
// FRAME (docs/STAGING.md 1): town-local SET.tn(x, y, z) round SET.MAP.Town22 = world (0, 0, -2000); x EAST, y up, z SOUTH.
//   THE SQUARE    cobbles x -22..22, z -24..18; THE STONE (t22_stone) at (0, 0, -6) facing +z, tilted back 10 deg; the STALL (11, 0, 3)
//                 facing -x; the CRATE (-6.5, 0, -2.5); THE SEVEN (north row, t22_house_open_*) z -33, x -28.5..28.5 every 9.5;
//                 THE BAKERY (t22_bakery x 1.3, the deep striped awning + flour sack) at (31, 0, -4) facing -x; the town hall (-33, 0, -2).
//   MAIN STREET   cobble road x -5..5, z 20..170, walks x +-5..+-7.5; WEST row x -16 (fronts +x) / EAST row x +16 (fronts -x), lots
//                 z 32..152 every 15 (all t22_house_open_*: real upstairs rooms); back rows x -34 / +34 (LIB t17, aerials).
//                 THE FAMILY HOUSE = W row z 62 (open house e; its LEFT window = the kids' window, SET.MAP.FamWin22);
//                 THE HOOK HOUSE = W row z 47 (line 0); THE FRIEND'S HOUSE = E row z 92 (line 14).
//   ROOMS         separate interiors (room-local frame: floor y 0, back wall inner face z -2.8, the lens side z +2.8 open):
//                 'fam' THE BEDROOM at world (300, 0, -2000) (SET.bd(x, y, z)), 'nb' the neighbours (line 2) at (380, 0, -2000),
//                 'nur' the nursery (line 3) at (460, 0, -2000), 'fr' the friend's bedroom after the smash (line 15) at (540, 0, -2000).
//
// API (pure: every function is a pure function of its arguments; SET.worldReset22() puts every default back each frame):
//   SET.T22                      { L, houses, H (house registry by key 'W1'/'E4'/'N3'/'BAK'), rooms, boards, stone, bakery, ... }
//   SET.win22(key, side)         { win (opening centre, outer wall plane), out (outward unit normal), right, up, w, h, back (room back
//                                wall centre at floor level), floorY, box (opening Box3), roomBox } of a house window (side 'L'|'R')
//   SET.winState22(key, side, o) this frame: o.lit 0..1 (warm lamp-lit room), o.open (the sash out of the opening), o.empty (dark +
//                                sash out + buckled empty strap loops on bare brackets), o.board (show the room board, see roomBoard22)
//   SET.roomBoard22(key, side, o) the board on that room's back wall (created once, { w, h, straps }); returns it; visible this frame
//   SET.shatter22(id, F, t, t0, o) glass shards (deterministic ballistic + floor stop). F = { c, right, up, out, w, h, floorY } (win22
//                                gives one; SET.bedWin22(key) for a room window); o.dir +1 = fly along F.out, -1 = inward; hides nothing
//                                itself: pair it with winState22 { open: 1 } / bedroom22 { glass: 0 } from t0.
//   SET.stone22({ paint, glow, spot }) THE STONE: paint 1 fresh .. 0 scraped (flakes), glow 0..1 the moonlit white, spot 0..1 the cool spot
//   SET.awning22(dent)           the bakery awning's BOING dent 0..1 (morph) ; SET.MAP.Awning22 = the canvas top centre (world)
//   SET.useRoom22(key)           the moon shaft + room fill lights move to that room (default 'fam')
//   SET.bedroom22(o)             the family room this frame: o.end (boards gone, two real beds), o.glass (0 = pane gone), o.dawn 0..1
//                                (the orange sunrise flood through the window), o.shaft 0..1 (moon shaft visibility, default 1)
//   SET.board22(o) / SET.strapOn22(id, B, t, o) / SET.emptyStraps22(B, t)   the standing boards (see docs/ASSETS.md 1.2)
//   SET.fire22(t, on)            THE BONFIRE (flames, embers, smoke, the warm flicker light), pure in t
//   SET.banner22(u)              the TRIPLE STRAPS banner unrolls 0..1 (line 9)
//   SET.flies22(obj, t)          the flies circling the green bread (obj = T22.bread or a clone)
//   SET.lookMix22(a, b, w, focus) look a blended toward look b by w (sun, hemi, fog, exposure)
//   SET.flight22(u)              the flight path point (u 0..1), as town22
//   LOOKS (installed into E.LOOKS): fnight / fday / fdawn / fdusk tuned in place; NEW fbed (night bedroom), fflight (high flight),
//                                fsunrise (the sunrise flood, line 12), ffire (bonfire night, line 34), fpredawn sky.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const W22_OWN = ['t22_house_open_a', 't22_house_open_b', 't22_house_open_c', 't22_house_open_d', 't22_house_open_e', 't22_bakery', 't22_floursack',
  't22_stone', 't22_bonfire', 't22_aerial', 't22_bread', 't22_deskbox', 't22_babypack', 'bed',
  't17_house_a', 't17_house_b', 't17_house_c', 't17_house_d', 'townhall', 't21_crate', 't21_megaphone',
  'st_lamp_classic', 'nt_oak', 'nt_oak2', 'nt_pine_tall', 'nt_bush_round', 'dog', 't17_well', 'st_bench_park'];
const LOADED = {};
await Promise.all(W22_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('world22: no ' + n); } }));

export const LAYOUT22 = {   // == town22.js LAYOUT22 (the design block-in): keep them in step
  T0: [0, 0, -2000], B0: [300, 0, -2000],
  square: { x: [-22, 22], z: [-24, 18] }, stone: { p: [0, 0, -6], tilt: 10 }, stall: [11, 0, 3], crate: [-6.5, 0, -2.5],
  north: { z: -33, xs: [-28.5, -19, -9.5, 0, 9.5, 19, 28.5] }, bakery: { p: [31, 0, -4], s: 1.3 }, hall: [-33, 0, -2],
  street: { road: [-5, 5], z: [20, 170], rowX: 16, backX: 34, lots: [32, 47, 62, 77, 92, 107, 122, 137, 152] },
  family: { row: -1, z: 62 }, friend: { row: 1, z: 92 }, hook: { row: -1, z: 47 },
  room: { w: 7.6, d: 5.6, h: 3.4, win: { x: [-0.75, 0.75], sill: 1.45, head: 2.75 }, dan: -1.75, mia: 1.6, mom: -1.0, dad: 1.3 },
  rooms: { fam: [300, 0, -2000], nb: [380, 0, -2000], nur: [460, 0, -2000], fr: [540, 0, -2000] },
  bonfire: [0, 0, 7.5],
};

// ===================================================================================================== LOOKS (world part)
// Every look keeps the r8 fields (sets.js NIGHT / DAY): exp, hemi, sun [colour, intensity, dir toward the light], fog, env, grade.
// Night >= 60 mean luma with faces lit by a cool moon key from the LENS side; day >= 80.
export function looks22(E) {
  const { v3, LOOKS, SKIES, paintSky } = E;
  const dir = a => v3(a[0], a[1], a[2]).normalize();
  if (SKIES && paintSky && !SKIES.predawn) {
    // pre-dawn: deep blue overhead, violet band, a thin orange glow low in the EAST (the sun not up yet), a few last stars
    SKIES.predawn = paintSky({ seed: 61, sunAt: v3(120, 6, 30), below: '#2a2c44', haze: 'rgba(250,150,110,0.75)', stars: 500,
      grad: [[0, '#0a1430'], [0.45, '#1c2c5e'], [0.75, '#4a4c86'], [0.9, '#a56a88'], [0.97, '#f09a70'], [1, '#ffb27a']],
      glow: [[520, 'rgba(255,140,90,0.45)'], [160, 'rgba(255,190,130,0.55)']],
      clouds: { n: 20, shade: 'rgba(40,40,80,0.9)', body: 'rgba(90,80,130,0.85)', rim: 'rgba(255,160,120,0.8)', alpha: 0.85 },
      hills: [['rgba(30,30,52,0.85)', 24, 22, 3], ['rgba(14,14,30,0.95)', 14, 12, 7]] });
    // sunrise: the sun just up, a hot orange disc low in the east over the roofs
    SKIES.sunrise22 = paintSky({ seed: 67, sunAt: v3(120, 9, 30), below: '#d08a6a', haze: 'rgba(255,170,110,0.9)',
      grad: [[0, '#28468a'], [0.45, '#5470b0'], [0.75, '#c08aa0'], [0.9, '#f4a87a'], [0.97, '#ffc27a'], [1, '#ffd08a']],
      glow: [[700, 'rgba(255,150,80,0.6)'], [230, 'rgba(255,196,120,0.85)'], [50, 'rgba(255,246,214,1)'], [28, 'rgba(255,255,244,1)']],
      clouds: { n: 26, shade: 'rgba(130,100,130,0.9)', body: 'rgba(255,200,170,0.95)', rim: 'rgba(255,190,110,1)' },
      hills: [['rgba(110,80,90,0.6)', 26, 22, 3], ['rgba(70,50,60,0.85)', 15, 12, 7]] });
  }
  const B = LOOKS.fnight || {};
  const set = (name, o) => { LOOKS[name] = Object.assign(LOOKS[name] || { ...B }, o); if (LOOKS[name].sun && Array.isArray(LOOKS[name].sun[2])) LOOKS[name].sun[2] = dir(LOOKS[name].sun[2]); };
  // MOONLIT EXTERIOR: cool, the key high + from the lens' general side (south-west -> the faces of people facing south / the lens read)
  set('fnight', { exp: 1.5, fog: [0x1a2644, 140, 900], sun: [0xc6d4f6, 3.3, [-0.3, 0.85, 0.55]], hemi: [0x9cb0dc, 0x3c4258, 1.55], sat: 0.98, con: 1.0, bri: 1.06 });
  // THE NIGHT BEDROOM: a cool moon key from the lens side (faces lit), a low blue fill; the window shaft + room fill are lights (useRoom22)
  set('fbed', { ...LOOKS.fnight, indoor: true, exp: 1.12, hemi: [0x8ea4d8, 0x2c2e3c, 0.9], sun: [0xa8bcf0, 1.9, [0.3, 0.7, 0.65]], fog: [0x101826, 30, 120], sat: 0.95, con: 1.02, bri: 1.0, env: undefined });
  // THE FLIGHT (high over the roofs): a little brighter key, the town below in moonlight
  set('fflight', { ...LOOKS.fnight, exp: 1.2, sun: [0xc6d4f6, 2.5, [-0.3, 0.85, 0.55]], fog: [0x1a2644, 160, 1000] });
  // PRE-DAWN (31-33): deep blue, a low warm glow from the east on the stone's face side, faces readable
  set('fdawn', { sky: 'predawn', exp: 1.42, fog: [0x2a3456, 140, 900], sun: [0xffc2a0, 2.6, [0.75, 0.32, 0.45]], hemi: [0xa0b0e0, 0x4c4458, 1.55], sat: 1.0, con: 1.0, bri: 1.06 });
  // THE SUNRISE FLOOD (line 12 from W(12,'sun')): warm orange low key through the window, a lifted blue fill
  set('fsunrise', { ...LOOKS.fbed, sky: SKIES && SKIES.sunrise22 ? 'sunrise22' : 'dawn', night: false, exp: 1.18, hemi: [0xd8c0c8, 0x5a4440, 1.0], sun: [0xffa860, 3.2, [0.2, 0.35, -0.9]], fog: [0x6a4a48, 40, 200], sat: 1.06, con: 1.02, bri: 1.03 });
  // THE BONFIRE NIGHT (34): fnight with the warm flicker light (SET.fire22) doing the faces
  set('ffire', { ...LOOKS.fnight, exp: 1.42, hemi: [0x8aa0cc, 0x4a3c3a, 1.35] });
  // DAY (the square): bright, warm
  set('fday', { exp: 1.08, sun: [0xfff1dc, 3.1, [0.38, 0.78, 0.5]], hemi: [0xdfeaff, 0xa89c88, 1.15] });
  return LOOKS;
}

export function world22(E) {
  const { THREE, v3, PI, world, SET, CH } = E;
  looks22(E);
  const T0 = v3(...LAYOUT22.T0), B0 = v3(...LAYOUT22.B0);
  SET.MAP = SET.MAP || {}; SET.MAP.Town22 = T0; SET.MAP.Bed22 = B0;
  const tn = SET.tn = (x, y, z) => v3(T0.x + x, T0.y + y, T0.z + z);
  const bd = SET.bd = (x, y, z) => v3(B0.x + x, B0.y + y, B0.z + z);
  const T22 = SET.T22 = { L: LAYOUT22, houses: [], H: {}, windows: {}, floors: [], rooms: {} };
  const RESET = [];                     // per-frame defaults (SET.worldReset22)
  const HOME = [];                      // objects put back (parent, transform, visibility) every frame
  const home = (o, vis) => { if (o) HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; };
  const TL = new THREE.TextureLoader();
  const tex = (f, rx, ry) => { const t = TL.load(new URL(`../../../textures/${f}`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const put = (name, p, ry = 0, s = 1, o = {}) => { const g = LOADED[name]; if (!g) return null; const ob = g.scene.clone(true);
    ob.position.copy(p); ob.rotation.y = ry; ob.scale.setScalar(s);
    ob.traverse(n => { if (!n.isMesh) return; n.castShadow = o.shadow ?? true; n.receiveShadow = true;
      if (o.recolor && o.recolor[n.material.name]) { n.material = n.material.clone(); n.material.color.set(o.recolor[n.material.name]); }
      if (/^Window$|WindowDark/.test(n.material.name)) { n.material = n.material.clone(); if (n.material.name === 'Window' && E.windowMats && !o.dark) { n.material.userData.hx = p.x + p.z * 0.01; E.windowMats.push(n.material); } }
      if (n.material.name === 'Pane22') { n.material = n.material.clone(); n.material.depthWrite = false; n.castShadow = false; n.renderOrder = 2; }
      if (n.material.name === 'GoldLeaf22') { n.material = n.material.clone(); n.material.metalness = 0.35; n.material.roughness = 0.35; n.material.emissive = new THREE.Color(0x4a3400); }   // no env map: full metal reads black
      if (/^Room|^Shop|^Embers22/.test(n.material.name)) n.castShadow = false; });
    (o.parent || world).add(ob); return ob; };
  const floor = m => { T22.floors.push(m); if (SET.addFloor) SET.addFloor(m); return m; };
  const slab = (name, w, d, h, c, map, parent = world) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(0xffffff, { map })); m.name = name;
    m.position.set(c.x, c.y - h / 2, c.z); m.receiveShadow = true; parent.add(m); return m; };
  const rb = (w, h, d, m, r = 0.02) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m); x.castShadow = x.receiveShadow = true; return x; };
  const GY = 0.024;   // pieces standing on the cobbles (cobble top y 0.02 + 4 mm: never coplanar)
  // rest an object on the floor below it: raycast down at its centre onto the registered floors, lift so its lowest point is 3 mm above
  const restOn = o => { if (!o) return; o.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(o), c = bb.getCenter(v3()); const rc = new THREE.Raycaster(v3(c.x, bb.max.y + 5, c.z), v3(0, -1, 0));
    const hit = rc.intersectObjects(T22.floors.filter(f => /grass|cobble|walk/.test(f.name)), false)[0]; if (hit) { o.position.y += hit.point.y + 0.003 - bb.min.y; o.updateMatrixWorld(true); } };
  const nodeW = (ob, name) => { const n = ob && ob.getObjectByName(name); if (!n) return null; ob.updateMatrixWorld(true); return n.getWorldPosition(v3()); };

  // ================================================================================================ LIGHT RIG (fixed count: no recompiles)
  const roomSpot = new THREE.SpotLight(0xb8c8ff, 0, 26, 0.27, 0.5, 1.2);   // review22_0: moved 1.64x further out (see useRoom22), angle / intensity scaled to keep the same shaft roomSpot.castShadow = true; roomSpot.shadow.mapSize.set(1024, 1024); roomSpot.shadow.bias = -0.0004;
  const roomFill = new THREE.PointLight(0x8a9ad0, 0, 10, 1.4);
  const fireL = new THREE.PointLight(0xff9a48, 0, 34, 1.3);
  const stoneSpot = new THREE.SpotLight(0xc8d6ff, 0, 40, 0.36, 0.6, 1.0);
  for (const l of [roomSpot, roomFill, fireL, stoneSpot]) world.add(l);
  world.add(roomSpot.target); world.add(stoneSpot.target);
  T22.lights = { roomSpot, roomFill, fireL, stoneSpot };

  // ================================================================================================ GROUND (all textured)
  { const g = new THREE.Mesh(new THREE.CircleGeometry(420, 96), M(0xdde8d0, { map: tex('grass_col.jpg', 160, 160) }));
    g.rotation.x = -PI / 2; g.position.copy(tn(0, -0.004, 60)); g.receiveShadow = true; g.name = 'town22_grass'; world.add(g); floor(g);
    const sq = LAYOUT22.square;
    floor(slab('town22_cobble_square', sq.x[1] - sq.x[0], sq.z[1] - sq.z[0], 0.04, tn(0, 0.02, (sq.z[0] + sq.z[1]) / 2), tex('cobble_col.jpg', 12, 11)));
    const st = LAYOUT22.street, len = st.z[1] - st.z[0];
    floor(slab('town22_cobble_road', 10, len, 0.04, tn(0, 0.02, (st.z[0] + st.z[1]) / 2), tex('cobble_col.jpg', 2.5, len / 4)));
    for (const sx of [-1, 1]) floor(slab('town22_walk_' + sx, 2.5, len, 0.12, tn(sx * 6.25, 0.12, (st.z[0] + st.z[1]) / 2), tex('concrete_col.jpg', 1, len / 2.5)));
    floor(slab('town22_walk_sqN', 64, 3, 0.12, tn(0, 0.12, -25.5), tex('concrete_col.jpg', 25, 1.2)));
    // kerb stones along the walks (bevelled granite strips, 1 cm proud of the walk top)
    const kerbM = M(0xb4b0a8, { map: tex('concrete_col.jpg', 0.3, len / 3), roughness: 0.85 });
    for (const sx of [-1, 1]) { const k = rb(0.22, 0.14, len, kerbM, 0.03); k.position.copy(tn(sx * 5.05, 0.07, (st.z[0] + st.z[1]) / 2)); k.name = 'town22_kerb'; world.add(k); }
    // far hills
    // far hills: a ring at 680-740 m, clear of the interior sets east of the town (x 300..545: a hill dome round a room put the lens 'inside a mesh')
    for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI, r = 680 + 40 * Math.sin(k * 2.7); const h = 46 + 22 * Math.sin(k * 1.9 + 1);
      const m = new THREE.Mesh(new THREE.SphereGeometry(130, 20, 10, 0, 2 * PI, 0, PI / 2), M(0x3d5440, { map: tex('grass_col.jpg', 20, 6) }));
      m.scale.set(1.4, h * 0.45 / 130, 0.6); m.position.copy(tn(Math.sin(a) * r, -1, 60 + Math.cos(a) * r)); m.rotation.y = a; world.add(m); }
    // flower beds round the square (stone kerbed soil beds + bushes + flowers): never on a walking line
    const soilM = M(0x5a4030, { roughness: 1 }), bedKerb = M(0x9a968e, { map: tex('concrete_col.jpg', 2, 0.3) });
    const flM = [M(0xd83040), M(0xf0c040), M(0xe880b0), M(0xf4f0ea)];
    for (const [x, z, w, d] of [[-15, 15.5, 6, 2], [15, 15.5, 6, 2], [-20.4, -8, 2, 6], [20.4, -12, 2, 6]]) {
      const b = rb(w, 0.28, d, bedKerb, 0.04); b.position.copy(tn(x, GY + 0.14, z)); world.add(b); b.name = 'town22_bed_kerb';
      const s = rb(w - 0.24, 0.05, d - 0.24, soilM, 0.02); s.position.copy(tn(x, GY + 0.28 + 0.006, z)); world.add(s);
      const r = rng(Math.round(x * 13 + z * 7 + 500));
      for (let i = 0; i < Math.round(w * d * 3); i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09 + r() * 0.05, 0), flM[i % 4]); f.position.copy(tn(x + (r() - 0.5) * (w - 0.5), GY + 0.36 + r() * 0.1, z + (r() - 0.5) * (d - 0.5))); f.castShadow = true; world.add(f); }
      put('nt_bush_round', tn(x - w * 0.3, GY + 0.31, z), 0, 0.55); put('nt_bush_round', tn(x + w * 0.3, GY + 0.31, z), 1, 0.5); }
  }

  // ================================================================================================ HOUSES (open houses on the square + Main Street)
  const PAL = [{ Wall: 0xd8c8a8 }, { Wall: 0xb8c8d8 }, { Wall: 0xd8b8b0 }, { Wall: 0xc8d4b0 }, { Wall: 0xe0d0b8 }, { Wall: 0xb0b8c8 }];
  const KINDS = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d'], OPEN = ['a', 'b', 'c', 'd'];
  const WARM = new THREE.Color(0xffd9a0);
  // lit rooms glow only in a night look: look() calls setWindows(night ? 1 : 0) over E.windowMats, so a proxy there tells us
  // (and re-applies every room's lamp glow, whichever order the shot calls winState22 / look in)
  const ROOMMATS = [], NIGHT = { k: 1 };
  if (E.windowMats) E.windowMats.push({ emissive: { set() {} }, set emissiveIntensity(v) { NIGHT.k = v > 0 ? 1 : 0; for (const m of ROOMMATS) m.emissiveIntensity = (m.userData.lit || 0) * NIGHT.k; }, get emissiveIntensity() { return NIGHT.k; } });
  const regOpen = (key, h) => {   // per-room materials (lit / dark this frame) + the window frames
    const R = { key, obj: h, rooms: {} };
    for (const side of ['L', 'R']) { const room = h.getObjectByName('Room' + side), sash = h.getObjectByName('Sash' + side); if (!room) continue;
      const mats = []; room.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); mats.push(n.material); ROOMMATS.push(n.material); n.receiveShadow = true; n.castShadow = false; } });
      R.rooms[side] = { room, sash, mats, board: null, straps: null };
      if (sash) home(sash); }
    T22.H[key] = R; return R; };
  // a TV aerial standing ON a roof: raycast down onto the house's own meshes at house-local (lx, lz), the mast foot 4 cm into the roof
  const _rc = new THREE.Raycaster();
  const aerialOn = (h, lx, lz, ry) => { if (!h) return null; h.updateMatrixWorld(true); const top = h.localToWorld(v3(lx, 30, lz)); _rc.set(top, v3(0, -1, 0)); _rc.far = 40;
    const hit = _rc.intersectObject(h, true)[0]; if (!hit) return null; return put('t22_aerial', hit.point.clone().add(v3(0, -0.04, 0)), ry, 1); };
  const house = (key, x, z, ry, kind, k, openKind) => {
    const h = openKind ? put('t22_house_open_' + openKind, tn(x, 0, z), ry, 1, { recolor: openKind === 'e' ? null : PAL[k % PAL.length] }) : put(kind, tn(x, 0, z), ry, 1, { recolor: PAL[k % PAL.length] });
    if (!h) return null; h.name = 'house22_' + key; T22.houses.push(h); if (openKind) regOpen(key, h); return h; };
  LAYOUT22.north.xs.forEach((x, k) => { const h = house('N' + k, x, LAYOUT22.north.z, 0, null, k, OPEN[k % 4]); T22.windows['N' + k] = h; });
  const st = LAYOUT22.street;
  st.lots.forEach((z, k) => {
    const fam = z === LAYOUT22.family.z;
    house('W' + k, -st.rowX, z, PI / 2, null, k + 2, fam ? 'e' : OPEN[(k + 1) % 4]);
    house('E' + k, st.rowX, z, -PI / 2, null, k + 4, OPEN[(k + 3) % 4]);
    const bw = house('BW' + k, -st.backX, z + 6, PI / 2, KINDS[(k + 2) % 4], k + 1);
    const be = house('BE' + k, st.backX, z - 5, -PI / 2, KINDS[k % 4], k + 3);
    if (k % 2 === 0) { aerialOn(bw, -2.3, 0.0, 0.3 + k); aerialOn(be, 2.1, 0.0, -0.4 + k); }
    if (k < st.lots.length - 1) { put(k % 2 ? 'nt_oak' : 'nt_oak2', tn(-st.rowX + 2, 0, z + 7.5), k, 1.0); put('nt_pine_tall', tn(st.rowX - 1, 0, z + 7.5), k, 1.0); }
  });
  for (let k = 0; k < 7; k++) { const h = house('NN' + k, -30 + k * 10, -47, 0, KINDS[(k + 2) % 4], k + 3); if (k % 2) aerialOn(h, 2.2, 0.0, k); }
  T22.family = T22.H['W' + st.lots.indexOf(LAYOUT22.family.z)]; T22.friend = T22.H['E' + st.lots.indexOf(LAYOUT22.friend.z)]; T22.hook = T22.H['W' + st.lots.indexOf(LAYOUT22.hook.z)];
  T22.keys = { family: 'W' + st.lots.indexOf(LAYOUT22.family.z), friend: 'E' + st.lots.indexOf(LAYOUT22.friend.z), hook: 'W' + st.lots.indexOf(LAYOUT22.hook.z), seven: LAYOUT22.north.xs.map((_, k) => 'N' + k) };

  // ------------------------------------------------------------------------------------------------ the window API
  const winCache = {};
  SET.win22 = (key, side = 'L') => { const ck = key + side; if (winCache[ck]) return winCache[ck];
    const R = T22.H[key]; if (!R) return null; const h = R.obj; h.updateMatrixWorld(true);
    const win = nodeW(h, 'Win' + side), back = nodeW(h, 'Room' + side + '_back');
    const q = h.getWorldQuaternion(new THREE.Quaternion()), s = h.getWorldScale(v3()).x;
    const out = v3(0, 0, 1).applyQuaternion(q), right = v3(1, 0, 0).applyQuaternion(q), up = v3(0, 1, 0);
    const isBak = key === 'BAK', w = (isBak ? 1.1 : 1.2) * s, hh = (isBak ? 1.3 : 1.45) * s;
    const box = new THREE.Box3(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const d of [-0.25, 0.05]) box.expandByPoint(win.clone().addScaledVector(right, sx * w / 2).addScaledVector(up, sy * hh / 2).addScaledVector(out, d * s));
    const rb3 = new THREE.Box3().setFromObject(R.rooms[side].room);
    return (winCache[ck] = { key, side, win, out, right, up, w, h: hh, back, floorY: back.y, box, roomBox: rb3, scale: s, c: win.clone().addScaledVector(out, -0.06 * s), floorY2: back.y }); };
  const WS = {};   // this frame's window states (reset each frame)
  SET.winState22 = (key, side = 'L', o = {}) => { const R = T22.H[key]; if (!R || !R.rooms[side]) return; WS[key + side] = { key, side, ...o }; applyWin(R, side, WS[key + side]); };
  const applyWin = (R, side, o) => { const r = R.rooms[side];
    const lit = o.empty ? 0 : (o.lit ?? r.lit0);
    for (const m of r.mats) { if (/^RoomLamp/.test(m.name)) { m.emissive.copy(WARM); m.userData.lit = 1.6 * lit; m.emissiveIntensity = m.userData.lit * NIGHT.k; continue; }
      if (/^RoomPaper|^RoomTrim|^RoomCurtain|^RoomFloor|^RoomPicture|^RoomFrame/.test(m.name)) { m.emissive.copy(WARM); m.userData.lit = 0.32 * lit; m.emissiveIntensity = m.userData.lit * NIGHT.k; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(o.empty ? 0.45 : 1); } }
    if (r.sash) r.sash.visible = !(o.open || o.empty);
    if (o.empty) { const s = emptyLoopsFor(R, side); s.visible = true; SET.emptyStraps22(s, o.t ?? 0); }
    if (o.board) { const B = SET.roomBoard22(R.key, side); B.visible = true; } };
  // default lighting pattern at night: about 2 of 3 rooms lit (deterministic by key)
  for (const R of Object.values(T22.H)) for (const side of Object.keys(R.rooms)) { let hsh = 0; for (const ch of R.key + side) hsh = (hsh * 31 + ch.charCodeAt(0)) % 997; R.rooms[side].lit0 = hsh % 3 ? 1 : 0; }
  // the room board / the empty buckled loops (created lazily, hidden by the per-frame reset)
  SET.roomBoard22 = (key, side = 'L', o = {}) => { const R = T22.H[key]; const r = R.rooms[side]; if (r.board) { r.board.visible = true; return r.board; }
    const W = SET.win22(key, side), s = W.scale; const B = SET.board22({ w: o.w ?? 1.9, h: o.h ?? 2.75, straps: o.straps ?? 2 }); B.scale.setScalar(1 / 1); world.add(B);
    B.position.copy(W.back).addScaledVector(W.out, 0.14); B.position.y = W.floorY + 0.03 * s; B.quaternion.copy(R.obj.getWorldQuaternion(new THREE.Quaternion()));
    B.updateMatrixWorld(true); r.board = B; home(B, false); B.visible = true; return B; };
  const emptyLoopsFor = (R, side) => { const r = R.rooms[side]; if (r.straps) return r.straps; const W = SET.win22(R.key, side);
    const g = new THREE.Group(); g.name = 'emptyStraps22'; world.add(g); g.position.copy(W.back).addScaledVector(W.out, 0.06); g.position.y = W.floorY; g.quaternion.copy(R.obj.getWorldQuaternion(new THREE.Quaternion()));
    buildEmptyLoops(g, 1.9, 2.75); r.straps = g; home(g, false); return g; };

  // ================================================================================================ THE BAKERY (deep awning, shop display, upstairs room)
  { const P = LAYOUT22.bakery; const b = put('t22_bakery', tn(...P.p), -PI / 2, P.s); T22.bakery = b;
    if (b) { b.name = 'bakery22'; regOpen('BAK', b); T22.H.BAK.rooms.L.lit0 = 1;
      const aw = b.getObjectByName('Awning22'); const awMs = []; aw && aw.traverse(n => { if (n.isMesh && n.morphTargetInfluences) awMs.push(n); }); const awMesh = awMs[0]; T22.awningMesh = awMesh;
      awMs.forEach((m, k) => { m.name = 'bakery22_awning_floor' + (k || ''); m.castShadow = true; floor(m);
        // the dent is applied on the CPU (positions = base + k * the GLB 'Dent' delta, normals recomputed): the GPU morph path did not
        // show in the renders, and CPU positions also keep raycasts / QA floors exact
        const G = m.geometry, mp = G.morphAttributes.position && G.morphAttributes.position[0];
        if (mp) { m.geometry = G.clone(); const G2 = m.geometry; G2.morphAttributes = {}; m.morphTargetInfluences = undefined; m.morphTargetDictionary = undefined; m.updateMorphTargets && m.updateMorphTargets();
          m.userData.dent = { base: Float32Array.from(G2.attributes.position.array), d: Float32Array.from(mp.array), k: 0 }; G2.computeVertexNormals(); } });
      b.traverse(n => { if (n.isMesh && n.material.name === 'ShopBack22') { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffd29a); n.material.emissiveIntensity = 0.5; n.material.userData.lit = 0.5; ROOMMATS.push(n.material); T22.shopMat = n.material; } });
      SET.MAP.Awning22 = nodeW(b, 'AwningTop'); T22.awning = new THREE.Box3().setFromObject(aw || b);
      SET.awning22 = (d = 0) => { const k = 1.8 * Math.max(-0.4, Math.min(1, d));
        for (const m of awMs) { const D = m.userData.dent; if (!D || Math.abs(D.k - k) < 1e-4) continue; D.k = k; const P = m.geometry.attributes.position, A = P.array;
          for (let i = 0; i < A.length; i++) A[i] = D.base[i] + k * D.d[i]; P.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); } };   // d 1 = a 0.56 m BOING dent (0.24 m morph x 1.8 x scale 1.3); d < 0 = the rebound
      RESET.push(() => SET.awning22(0));
      // the flour sack under the awning's front edge (the roll-off of line 30), on the cobbles
      const front = T22.awning.min.x; const sack = put('t22_floursack', tn(0, 0, 0), 0.4, 1.25); if (sack) {  sack.position.set(front - 0.5, T0.y + GY, tn(0, 0, -4.2).z); sack.name = 'floursack22'; T22.sack = sack; sack.userData.qaRest = true; }
      const sack2 = put('t22_floursack', tn(0, 0, 0), 2.1, 1.1); if (sack2) { sack2.position.set(front - 0.4, T0.y + GY, tn(0, 0, -6.4).z); T22.sack2 = sack2; }
      for (const sk of [T22.sack, T22.sack2]) restOn(sk); } }
  T22.hall = put('townhall', tn(...LAYOUT22.hall), PI / 2, 1.2);
  // lamps + benches + trees round the square
  for (const z of [30, 50, 70, 90, 110, 130, 150]) for (const sx of [-1, 1]) put('st_lamp_classic', tn(sx * 5.6, 0.12, z + (sx > 0 ? 10 : 0)), sx > 0 ? -PI / 2 : PI / 2, 1);
  for (const [x, z] of [[-18, 12], [18, 12], [-18, -18], [18, -18]]) put('st_lamp_classic', tn(x, GY, z), 0, 1);
  for (const [x, z, r] of [[-12, 10, 0], [12, 10, PI]]) put('st_bench_park', tn(x, GY, z), r, 1);
  put('t17_well', tn(-14, GY, -14), 0.3, 1);
  for (const [x, z] of [[-19, -20], [-19, 0], [19, 14], [-19, 14], [-8, 14], [8, 14], [19, -20]]) put(x > 0 ? 'nt_oak' : 'nt_oak2', tn(x, GY, z), x * 0.3, 0.9);

  // ================================================================================================ THE STONE (t22_stone + the carving)
  { const S = LAYOUT22.stone, W = 3.4, H = 3.8, D = 0.9;
    const g = new THREE.Group(); g.name = 'stone22'; g.position.copy(tn(...S.p)).add(v3(0, GY, 0)); world.add(g); T22.stone = g;
    const glb = LOADED.t22_stone ? LOADED.t22_stone.scene.clone(true) : null;
    const piv = new THREE.Group(); piv.position.set(0, 0.635 + 0.004, 0.0); piv.rotation.x = -S.tilt * PI / 180; g.add(piv);
    if (glb) { glb.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } });
      const base = glb.getObjectByName('Base'), slabN = glb.getObjectByName('Slab');
      if (base) g.add(base);                    // (GLB node translations kept: their origins are where bpy put them)
      if (slabN) piv.add(slabN); }
    const CW = 1024, CH2 = Math.round(1024 * H / W);
    const LINES = [['AT NIGHT,', 0.17], ['IF YOU LIE', 0.37], ['', 0.56], ['THE LONG MAN', 0.75], ['TAKES YOU', 0.91]];
    const grain = (gx, w, h) => { const r = rng(7);
      gx.fillStyle = '#8f8c86'; gx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { const v = 120 + r() * 50 | 0; gx.fillStyle = `rgba(${v},${v - 3},${v - 8},${0.08 + r() * 0.12})`; gx.fillRect(r() * w, r() * h, 2 + r() * 18, 2 + r() * 10); }
      for (let i = 0; i < 26; i++) { gx.strokeStyle = 'rgba(60,58,54,0.25)'; gx.lineWidth = 1 + r() * 2; gx.beginPath(); let x = r() * w, y = r() * h; gx.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 80; y += r() * 40; gx.lineTo(x, y); } gx.stroke(); }
      const gr = gx.createLinearGradient(0, h * 0.7, 0, h); gr.addColorStop(0, 'rgba(40,50,30,0)'); gr.addColorStop(1, 'rgba(40,60,30,0.35)'); gx.fillStyle = gr; gx.fillRect(0, 0, w, h); };
    const letters = (gx, w, h, col, dx = 0, dy = 0) => { gx.fillStyle = col; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.font = `900 ${w * 0.118}px Cap`;
      for (const [s, y] of LINES) if (s) gx.fillText(s, w / 2 + dx, h * y + dy);
      gx.fillText(',', w * 0.83 + dx, h * 0.56 + dy); };
    const front = E.canvasTex(CW, CH2, (gx, w, h) => { grain(gx, w, h);
      gx.strokeStyle = 'rgba(40,38,36,0.55)'; gx.lineWidth = 10; gx.strokeRect(34, 34, w - 68, h - 68); gx.strokeStyle = 'rgba(210,206,198,0.45)'; gx.lineWidth = 4; gx.strokeRect(42, 42, w - 84, h - 84);
      letters(gx, w, h, 'rgba(222,218,210,0.85)', 3, 4); letters(gx, w, h, '#2c2b2a', 0, 0); });
    const bump = E.canvasTex(CW, CH2, (gx, w, h) => { gx.fillStyle = '#fff'; gx.fillRect(0, 0, w, h); letters(gx, w, h, '#000'); gx.strokeStyle = '#000'; gx.lineWidth = 8; gx.strokeRect(34, 34, w - 68, h - 68); });
    bump.colorSpace = THREE.NoColorSpace;
    const faceM = new THREE.MeshStandardMaterial({ map: front, bumpMap: bump, bumpScale: 3, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.34, H - 0.34), faceM); fp.position.set(0, H / 2, D / 2 + 0.006); fp.receiveShadow = true; piv.add(fp); fp.name = 'stone22_face';
    const paintC = E.canvasTex(1024, 300, (gx, w, h) => { gx.clearRect(0, 0, w, h); gx.fillStyle = '#fbfbf6'; gx.textAlign = 'center'; gx.textBaseline = 'middle';
      gx.font = `900 ${w * 0.25}px Cap`; gx.fillText('DOWN', w / 2, h * 0.46);
      const r = rng(3);
      gx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 160; i++) { gx.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.3})`; gx.fillRect(r() * w, r() * h, 20 + r() * 60, 2); }
      gx.globalCompositeOperation = 'source-over'; gx.fillStyle = '#fbfbf6'; const nx = w * 0.79; gx.fillRect(nx - 7, h * 0.62, 14, h * 0.26); gx.beginPath(); gx.arc(nx, h * 0.88, 11, 0, 2 * PI); gx.fill();
      gx.fillRect(w * 0.28 - 5, h * 0.62, 10, h * 0.12); });
    const flake = E.canvasTex(512, 150, (gx, w, h) => { const r = rng(11);
      gx.fillStyle = '#fff'; gx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { const v = r() * 255 | 0; gx.fillStyle = `rgb(${v},${v},${v})`; gx.beginPath(); gx.ellipse(r() * w, r() * h, 4 + r() * 22, 3 + r() * 12, r() * PI, 0, 2 * PI); gx.fill(); } });
    flake.colorSpace = THREE.NoColorSpace;
    const paintM = new THREE.MeshStandardMaterial({ map: paintC, alphaMap: flake, transparent: false, alphaTest: 0.02, roughness: 0.6, emissive: 0xffffff, emissiveMap: paintC, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const down = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.75), paintM); down.name = 'stone22_DOWN';
    down.position.set(-0.12, H * (1 - 0.56) + 0.02, D / 2 + 0.016); down.rotation.z = 4 * PI / 180; piv.add(down);
    // fix list (sets): the L26 glow read tiny on a phone. A soft HALO round the painted word (additive: a blurred DOWN + a wide
    // elliptical bloom, cool white), same scale / spot as the paint, shown with glow x paint (SET.stone22).
    const HK2 = 1.6, haloC = E.canvasTex(Math.round(1024 * HK2), Math.round(300 * HK2 * 1.25), (gx, w, h) => { gx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 - 12;   // the paint's text centre (h * 0.46 of its 300 px canvas = 12 px above the middle)
      const rg = gx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.42); rg.addColorStop(0, 'rgba(255,255,255,0.5)'); rg.addColorStop(0.45, 'rgba(255,255,255,0.2)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      gx.save(); gx.translate(cx, cy); gx.scale(1, 0.42); gx.translate(-cx, -cy); gx.fillStyle = rg; gx.fillRect(0, 0, w, h); gx.restore();
      gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.font = `900 ${1024 * 0.25}px Cap`;
      for (const [b, a] of [[110, 0.75], [55, 0.5]]) { gx.shadowColor = `rgba(255,255,255,${a})`; gx.shadowBlur = b; gx.shadowOffsetX = 20000; gx.fillStyle = '#fff'; gx.fillText('DOWN', cx - 20000, cy); }
      gx.shadowColor = 'transparent';
      gx.globalCompositeOperation = 'destination-out'; gx.lineWidth = 10; gx.strokeStyle = '#000'; gx.fillStyle = '#000'; gx.fillText('DOWN', cx, cy); gx.strokeText('DOWN', cx, cy); gx.globalCompositeOperation = 'source-over'; });   // the letters themselves stay the paint's own white (crisp)
    const haloM = new THREE.MeshBasicMaterial({ map: haloC, color: 0x7c96ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.55 * HK2, 0.75 * HK2 * 1.25), haloM); halo.name = 'stone22_DOWN_halo'; halo.renderOrder = 3; halo.visible = false;
    halo.position.copy(down.position).add(v3(0, 0, 0.012)); halo.rotation.z = down.rotation.z; piv.add(halo);
    // the scraped state: the paint chips that fell on the plinth top (line 31), white flakes of varied size
    const chipM = M(0xf4f2ea, { roughness: 0.7 }); const chips = new THREE.Group(); chips.name = 'stone22_chips'; g.add(chips);
    { const r = rng(91); for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.04 + r() * 0.08, 0.006, 0.03 + r() * 0.06), chipM);
      c.position.set(-1.3 + r() * 2.4, 0.635 + 0.008, 0.55 + r() * 0.4); c.rotation.y = r() * PI; c.castShadow = false; chips.add(c); } }
    T22.stoneParts = { piv, fp, down, paintM, H, W, D };
    // the cool moon spot on the stone (line 26: "the moon lit the stone"), from high south-west
    const stoneC = fp.getWorldPosition(v3());
    SET.stone22 = (o = {}) => { const p = o.paint ?? 1, gl = o.glow ?? 0; paintM.alphaTest = Math.min(0.999, Math.max(0.02, 1.02 - p)); paintM.needsUpdate = true;
      paintM.emissiveIntensity = 1.9 * gl; down.visible = p > 0.01; chips.visible = p < 0.98;   // fix list: 1.6 -> 1.9 + the halo (2.6 + 0.95 blew the word into a white bar on the 'down' crash)
      const hk = gl * Math.max(0, Math.min(1, (p - 0.5) / 0.4)); haloM.opacity = 1.0 * hk; halo.visible = hk > 0.01;
      const sp = o.spot ?? gl; stoneSpot.intensity = 320 * sp * (1 - 0.5 * gl); /* fix list: the moon spot dims as the word glows (the white word reads against a darker stone) */ stoneSpot.position.copy(stoneC).add(v3(-6, 22, 12)); stoneSpot.target.position.copy(stoneC); };
    RESET.push(() => SET.stone22({}));
    SET.MAP.Stone22 = tn(...S.p); SET.MAP.StoneFace22 = () => fp.getWorldPosition(v3());
  }

  // ================================================================================================ BOARDS
  // plank FRONT = z 0 (the sleeper's back touches it), wall behind (brackets at z -0.115), y 0 = the floor, x 0 = the centre.
  const woodT = tex('t21_wood_col.png', 1, 2);
  const strapT = E.canvasTex(256, 32, (gx, w, h) => { gx.fillStyle = '#6a3e22'; gx.fillRect(0, 0, w, h); gx.strokeStyle = 'rgba(240,220,180,0.55)'; gx.setLineDash([6, 5]); gx.lineWidth = 2;
    for (const y of [5, h - 5]) { gx.beginPath(); gx.moveTo(0, y); gx.lineTo(w, y); gx.stroke(); } const r = rng(5); for (let i = 0; i < 60; i++) { gx.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; gx.fillRect(r() * w, r() * h, 6 + r() * 20, 1); } });
  strapT.wrapS = THREE.RepeatWrapping; strapT.repeat.set(3, 1);
  const velvetT = E.canvasTex(256, 32, (gx, w, h) => { gx.fillStyle = '#a01828'; gx.fillRect(0, 0, w, h); gx.strokeStyle = 'rgba(255,210,120,0.8)'; gx.lineWidth = 3; for (const y of [4, h - 4]) { gx.beginPath(); gx.moveTo(0, y); gx.lineTo(w, y); gx.stroke(); } });
  velvetT.wrapS = THREE.RepeatWrapping; velvetT.repeat.set(3, 1);
  // review22_0: the GOLD board read as pale yellow pine: a gold-leaf texture (deep amber -> bright gold sheen bands, leaf seams, burnish)
  const goldT = E.canvasTex(256, 256, (gx, w, h) => { const g = gx.createLinearGradient(0, 0, w, h);
    [[0, '#8a5606'], [0.2, '#f0b830'], [0.34, '#a86c08'], [0.5, '#ffd84a'], [0.68, '#9a6006'], [0.86, '#e8a824'], [1, '#b07410']].forEach(([k, c]) => g.addColorStop(k, c)); gx.fillStyle = g; gx.fillRect(0, 0, w, h);
    const r = rng(88); for (let i = 0; i < 260; i++) { gx.fillStyle = r() < 0.5 ? 'rgba(255,245,190,0.25)' : 'rgba(110,60,0,0.18)'; gx.fillRect(r() * w, r() * h, 1 + r() * 10, 1); } });
  goldT.wrapS = goldT.wrapT = THREE.RepeatWrapping;
  const ALLB = T22.allBoards = [];   // strapped-sleeper straps + pillows are hidden every frame; strapOn22 rebuilds them
  RESET.push(() => { for (const b of ALLB) { for (const s of b.userData.straps) s.visible = false; if (b.userData.pillow) { b.userData.pillow.visible = false; b.userData.setHead(b.userData.o.h - 0.62, 0); } } });
  const MAT = { wood: M(0xc89a68, { map: woodT, roughness: 0.75 }), gold: M(0xffffff, { map: goldT, metalness: 0.3, roughness: 0.32, emissive: 0x4a2c00, emissiveIntensity: 0.5, envMapIntensity: 0.6 }), iron: M(0x3a3a40, { metalness: 0.6, roughness: 0.5 }),
    leather: M(0xffffff, { map: strapT, roughness: 0.6 }), velvet: M(0xffffff, { map: velvetT, roughness: 0.85 }), brass: M(0xd8b048, { metalness: 0.8, roughness: 0.3 }),
    pillowB: M(0x6c8ed8, { roughness: 0.95 }), pillowY: M(0xf0d050, { roughness: 0.95 }), pillowW: M(0xe8e4dc, { roughness: 0.95 }), pillowR: M(0xb02030, { roughness: 0.9 }) };
  T22.MAT = MAT;
  // a brass buckle: a rectangular frame + a centre bar + a prong (a real buckle, not a block)
  const buckle = (hgt, m = MAT.brass) => { const g = new THREE.Group(), bw = 0.1, bh = hgt + 0.04, t = 0.014;
    for (const sy of [-1, 1]) { const b = rb(bw, t, 0.016, m, 0.005); b.position.y = sy * (bh / 2 - t / 2); g.add(b); }
    for (const sx of [-1, 0, 1]) { const b = rb(t, bh, 0.016, m, 0.005); b.position.x = sx * (bw / 2 - t / 2) * (sx ? 1 : 0); g.add(b); }
    const pr = rb(0.05, 0.008, 0.012, m, 0.003); pr.position.set(0.022, 0, 0.01); g.add(pr); return g; };
  SET.board22 = (o = {}) => { const w = o.w ?? 0.8, h = o.h ?? 2.1, g = new THREE.Group(); g.name = 'board22' + (o.gold ? '_gold' : '') + (o.snapped ? '_snapped' : '');
    const wm = o.gold ? MAT.gold : MAT.wood, sm2 = o.gold ? MAT.velvet : MAT.leather;
    const foot = o.foot ?? 0.14;
    // the plank in two pieces: the body plank and a HEADBOARD above it, which strapOn22 sets back into a padded recess for the
    // sleeper's head (R6 heads are deeper than the torso: flush, the back of the head went through the wood)
    const pl = rb(w, 1, 0.08, wm, 0.012), hbd = rb(w, 1, 0.08, wm, 0.012); g.add(pl); g.add(hbd); g.userData.plank = pl; g.userData.headboard = hbd;
    g.userData.setHead = (yh, rec) => { yh = Math.min(h - 0.1, Math.max(foot + 0.4, yh)); pl.scale.y = yh - foot + 0.02; pl.position.set(0, (foot - 0.02 + yh) / 2, -0.04);
      hbd.scale.y = h - yh; hbd.position.set(0, (yh + h) / 2, -0.04 - rec); };
    g.userData.setHead(h - 0.62, 0);
    for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, h - foot - 0.1, 0.004), M(0x4a3020)); s.position.set(sx * w / 6, foot + (h - foot) / 2, 0.001); g.add(s); }
    const fr = rb(w + 0.04, 0.09, 0.26, wm, 0.02); fr.position.set(0, foot - 0.045, 0.09); g.add(fr); g.userData.footTop = foot;
    for (const sx of [-1, 1]) { const brk = rb(0.06, 0.05, 0.22, MAT.iron, 0.01); brk.position.set(sx * (w / 2 - 0.12), foot - 0.12, 0.04); brk.rotation.x = 0.5; g.add(brk); }   // footrest knee braces
    for (const y of [h * 0.28, h * 0.8]) { const br = rb(w * 0.7, 0.07, 0.07, MAT.iron, 0.01); br.position.set(0, y, -0.115); g.add(br);
      for (const sx of [-1, 1]) { const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), MAT.iron); bolt.rotation.x = PI / 2; bolt.position.set(sx * w * 0.3, y, 0.004); g.add(bolt); } }
    for (const sx of [-1, 1]) { const leg = rb(0.07, foot, 0.07, MAT.iron, 0.01); leg.position.set(sx * (w / 2 - 0.08), foot / 2, 0.15); g.add(leg); }
    if (o.gold) { const crest = rb(w * 0.5, 0.22, 0.05, MAT.gold, 0.03); crest.position.set(0, h + 0.08, -0.03); g.add(crest);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), M(0xc01020, { metalness: 0.3, roughness: 0.2 })); gem.position.set(0, h + 0.08, 0.01); g.add(gem); }
    g.userData.o = { ...o, w, h, foot }; g.userData.straps = []; g.userData.sm = sm2; ALLB.push(g);
    return g; };
  // a display / empty board's flat bands (no sleeper): leather band + buckle at each y
  const flatBands = (b, ys, snappedTop) => { const s2 = b.userData.sm, bw = b.userData.o.w; ys.forEach((y, i) => {
      if (snappedTop && i === 1) { for (const sx of [-1, 1]) { const e = rb(0.035, 0.36, 0.02, s2, 0.008); e.position.set(sx * (bw / 2 - 0.02), y - 0.17, 0.02); e.rotation.z = sx * 0.06; b.add(e); } return; }
      const a = rb(bw + 0.04, 0.08, 0.02, s2, 0.006); a.position.set(0, y, 0.015); b.add(a); const k = buckle(0.08); k.position.set(bw * 0.2, y, 0.03); b.add(k); }); };
  SET.strapOn22 = (id, B, t, o = {}) => { const ch = CH[id]; if (!ch) return null;
    B.updateWorldMatrix(true, true); const q = B.getWorldQuaternion(new THREE.Quaternion()), ry = new THREE.Euler().setFromQuaternion(q, 'YXZ').y;
    const bo = B.userData.o, toW = (x, y, z) => B.localToWorld(v3(x, y, z));
    E.S(id, toW(0, bo.foot, 0.25), ry + PI, { t, face: o.face ?? 'closed', calm: true });
    if (SET.qaState22) SET.qaState22(id, 'back', B);
    const inv = new THREE.Matrix4().copy(B.matrixWorld).invert(); const bsc = B.getWorldScale(v3()).x;
    const boxL = obj => { obj.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(obj); return b.applyMatrix4(inv); };
    // the torso's OWN back face (the QA torso frame: an OBB of the torso mesh, not Box3(P.Torso), which takes in the head / hair /
    // accessories parented to it and left the back ~0.3 m off the plank), in the board frame
    const backZ = () => { if (SET.torsoFrame22) { const T = SET.torsoFrame22(id); return B.worldToLocal(T.c.clone().addScaledVector(T.F, -T.hd)).z; } return boxL(ch.P.Torso).min.z; };
    // R6 parts are skinned: Box3.setFromObject reads the BIND pose. Measure the posed parts with the cast's OBBs (SET.partBox)
    const PK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
    const partL = k => { if (!SET.partBox) return ch.P[k] ? boxL(ch.P[k]) : null; const O = SET.partBox(id, k); if (!O) return null; const b = new THREE.Box3();
      for (const a of [-1, 1]) for (const bb of [-1, 1]) for (const c of [-1, 1]) b.expandByPoint(O.c.clone().addScaledVector(O.ax[0], a * O.h[0]).addScaledVector(O.ax[1], bb * O.h[1]).addScaledVector(O.ax[2], c * O.h[2]).applyMatrix4(inv));
      return b; };
    const bodyL = () => { const b = new THREE.Box3(); for (const k of PK) { const x = partL(k); if (x) b.union(x); } return b; };
    const all = bodyL();
    const dz = 0.006 - backZ(), dy = bo.foot + 0.004 - all.min.y;
    const d = toW(0, dy, dz).sub(toW(0, 0, 0)); ch.g.position.add(d); ch.g.updateMatrixWorld(true);
    // the head: R6 heads are deeper than the torso and the idle pose yaws them: a yawed head's back corner went up to 14 cm INTO the
    // plank. A strapped sleeper's head faces front (yaw 0) and nods forward (pitch, local -X tips the face down) until its back clears
    // the plank front by 1 cm (max 0.4 rad); anything left (a huge hairdo) moves the whole body forward.
    if (ch.P.Head) { const H = ch.P.Head; H.rotation.y = 0; H.rotation.z = 0; ch.g.updateMatrixWorld(true);
      for (let k = 0; k < 4; k++) { const hb = partL('Head'); if (!hb || hb.min.z >= 0.01) break; H.rotation.x = -0.05 * (k + 1); ch.g.updateMatrixWorld(true); } }
    const hb2 = partL('Head'); let gapHead = 0, rec = 0; if (hb2) { gapHead = hb2.min.z; rec = Math.min(0.12, Math.max(0, 0.05 - gapHead)); }   // headboard recess: >= 5 cm of pillow behind the head
    if (hb2 && B.userData.setHead) B.userData.setHead(hb2.min.y - 0.06, rec);
    if (!B.userData.pillow) { const pm = o.pillow || MAT.pillowW; const pw = rb(Math.min(bo.w - 0.1, 0.5), 0.3, 0.1, pm, 0.05); pw.name = 'pillow22'; B.add(pw); B.userData.pillow = pw; }
    if (hb2) { const pz = Math.max(0.03, gapHead + rec); const P = B.userData.pillow; P.scale.z = pz / 0.1; P.position.set(0, (hb2.min.y + hb2.max.y) / 2 - 0.02, -rec + pz / 2 - 0.002); }
    for (const s of B.userData.straps) { B.remove(s); s.traverse(n => { if (n.isMesh) n.geometry.dispose(); }); } B.userData.straps = [];
    if (B.userData.pillow) B.userData.pillow.visible = true;
    const sm2 = B.userData.sm, fb = bodyL();
    const band = (yc, hgt, snapped) => { let z = 0, x0 = 0, x1 = 0; for (const k of PK) { const b = partL(k); if (!b) continue; if (b.max.y > yc - hgt / 2 && b.min.y < yc + hgt / 2 && b.max.z < 0.9) { z = Math.max(z, b.max.z); x0 = Math.min(x0, b.min.x); x1 = Math.max(x1, b.max.x); } }
      const front = z + 0.02; void fb;
      const xs = [Math.min(x0, -bo.w / 2) - 0.03, Math.max(x1, bo.w / 2) + 0.03], w = xs[1] - xs[0], cx = (xs[0] + xs[1]) / 2;
      const grp = new THREE.Group(); grp.name = 'strap22'; B.add(grp); B.userData.straps.push(grp);
      if (!snapped) { const a = rb(w, hgt, 0.025, sm2, 0.008); a.position.set(cx, yc, front + 0.0125); grp.add(a);
        const bk = buckle(hgt); bk.position.set(cx + w * 0.18, yc, front + 0.033); grp.add(bk);
        const tail = rb(0.12, hgt * 0.8, 0.012, sm2, 0.004); tail.position.set(cx + w * 0.18 + 0.1, yc, front + 0.03); grp.add(tail); }
      else { for (const sx of [-1, 1]) { const e = rb(0.03, 0.42, hgt, sm2, 0.008); e.position.set(cx + sx * (w / 2 - 0.02), yc - 0.19, front * 0.5); e.rotation.x = 0.12 * sx; grp.add(e);
          const fray = rb(0.034, 0.03, hgt * 0.7, M(0x8a5a38), 0.004); fray.position.set(cx + sx * (w / 2 - 0.02), yc - 0.41, front * 0.5 + 0.02 * sx); grp.add(fray); } }
      for (const sx of [-1, 1]) { const s = rb(0.025, hgt, front + 0.1, sm2, 0.008); s.position.set(sx > 0 ? xs[1] : xs[0], yc, (front + 0.1) / 2 - 0.1); grp.add(s); }
      return front; };
    const tb2 = partL('Torso'), lb = partL('LegL');
    band(tb2.min.y + (tb2.max.y - tb2.min.y) * 0.62, 0.09, !!bo.snapped);
    if (lb) band(lb.min.y + (lb.max.y - lb.min.y) * 0.3, 0.08, false);
    if (bo.straps === 3) band(tb2.min.y + 0.06, 0.08, false);
    void bsc;
    let deep = 0, deepN = ''; for (const k of PK) { const b = partL(k); if (b && b.min.z < deep) { deep = b.min.z; deepN = k; } } T22.lastDeep = deepN;   // anything behind the plank front (hair, a bun, a hood)
    return { deepest: +deep.toFixed(3), gapBack: +backZ().toFixed(3), gapFeet: +(bodyL().min.y - bo.foot).toFixed(3), gapHead: +gapHead.toFixed(3) }; };
  // THE EMPTY BOARD (line 15, the seven windows): the board GONE, bare brackets on the wall, the straps STILL BUCKLED: two closed
  // leather loops hanging from the brackets (buckle at the front), swinging gently (pendulum, pure in t).
  const buildEmptyLoops = (g, w, h, o = {}) => { const loops = [];   // o.onBoard (fix list, L15): hooks + loops on an EMPTY board's front (no wall bars, no patch)
    const yLo = o.onBoard ? h * 0.37 : h * 0.28;   // QA gate r1: on the empty board (L15) the lower loop's bottom sank into the board's foot plank: its hook row 0.25 m higher
    for (const y of [h * 0.8, yLo]) { if (!o.onBoard) { const br = rb(w * 0.7, 0.07, 0.07, MAT.iron, 0.01); br.position.set(0, y, -0.035); g.add(br); }
      for (const sx of [-1, 1]) { const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 10), MAT.iron); bolt.rotation.x = PI / 2; bolt.position.set(sx * w * 0.3, y, 0.0); g.add(bolt);
        const hook = rb(0.05, 0.12, 0.05, MAT.iron, 0.01); hook.position.set(sx * w * 0.3, y - 0.07, 0.02); g.add(hook); } }
    // the paler unfaded patch where the board hung (the board is gone)
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.1, h - 0.1), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, depthWrite: false }));
    patch.position.set(0, h / 2, -0.07 + 0.003); if (!o.onBoard) g.add(patch);
    for (const [y, sx] of [[h * 0.8, -1], [h * 0.8, 1], [yLo, -1]]) { const pv = new THREE.Group(); pv.position.set(sx * w * 0.3, y - 0.12, 0.03); g.add(pv);
      const L = 0.55, loopW = 0.3; const ring = new THREE.Group(); pv.add(ring);
      const lm = o.leather || MAT.leather, lt = o.onBoard ? 0.04 : 0.025;
      for (const s of [-1, 1]) { const side = rb(lt, L, 0.07, lm, 0.006); side.position.set(s * loopW / 2, -L / 2, 0); ring.add(side); }
      const bot = rb(loopW + lt, lt, 0.07, lm, 0.006); bot.position.set(0, -L, 0); ring.add(bot);
      const bk = buckle(o.onBoard ? 0.1 : 0.07); bk.rotation.z = PI / 2; bk.position.set(loopW / 2 + 0.005, -L * 0.55, 0.02); ring.add(bk);
      loops.push(pv); }
    g.userData.loops = loops; return g; };
  SET.emptyStraps22 = (g, t) => { (g.userData.loops || []).forEach((pv, i) => { pv.rotation.z = 0.12 * Math.sin(t * 2.1 + i * 1.7); pv.rotation.x = 0.06 * Math.sin(t * 1.6 + i); }); };

  // ================================================================================================ ROOMS (interiors)
  const PAPERS = { fam: ['#c9d2e4', 'rgba(255,255,255,0.35)', 'rgba(70,90,140,0.35)'], nb: ['#e4d6c0', 'rgba(255,250,236,0.4)', 'rgba(150,90,60,0.3)'],
    nur: ['#efd2dc', 'rgba(255,255,255,0.4)', 'rgba(200,110,150,0.35)'], fr: ['#cfe0c8', 'rgba(255,255,255,0.35)', 'rgba(70,120,80,0.3)'] };
  const CURT = { fam: 0x4a5a9a, nb: 0x9a4a3a, nur: 0xd88aa8, fr: 0x4a7a5a };
  const hOf = id => { const ch = CH[id]; if (!ch) return { h: 1.6, w: 0.7 }; if (!ch.base) E.resetChar(ch); E.S(id, v3(0, 0, 0), 0, { t: 0, calm: true }); ch.g.updateMatrixWorld(true);
    const ob = k => { const bx = new THREE.Box3(); if (SET.partBox) { const O = SET.partBox(id, k); for (const a of [-1, 1]) for (const c of [-1, 1]) for (const e of [-1, 1]) bx.expandByPoint(O.c.clone().addScaledVector(O.ax[0], a * O.h[0]).addScaledVector(O.ax[1], c * O.h[1]).addScaledVector(O.ax[2], e * O.h[2])); } else if (ch.P[k]) bx.setFromObject(ch.P[k]); return bx; };   // posed OBBs (skinned parts: Box3 reads the bind pose)
    const b = new THREE.Box3(), bw = new THREE.Box3(); for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) b.union(ob(k)); for (const k of ['Torso', 'ArmL', 'ArmR']) bw.union(ob(k)); E.resetChar(ch); return { h: +(b.max.y - b.min.y).toFixed(3), w: +(bw.max.x - bw.min.x).toFixed(3) }; };
  const SZ = T22.sizes = { dan: hOf('dan'), mia: hOf('mia'), mom: hOf('mom'), dad: hOf('dad') };
  const boardFor = (m, kid) => ({ w: Math.max(kid ? 0.62 : 0.78, m.w + 0.12), h: m.h + (kid ? 0.36 : 0.32) });
  const room22 = (key, O) => {
    const R = LAYOUT22.room, w = R.w, d = R.d, h = R.h, wn = R.win;
    const room = new THREE.Group(); room.name = 'room22_' + key; room.position.copy(O); world.add(room);
    const RM = { key, room, O, boards: {}, at: (x, y, z) => v3(O.x + x, O.y + y, O.z + z) }; T22.rooms[key] = RM;
    const [pc, ps, pd] = PAPERS[key];
    const paper = E.canvasTex(512, 512, (gx, W, H) => { gx.fillStyle = pc; gx.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 64) { gx.fillStyle = ps; gx.fillRect(x, 0, 18, H); }
      gx.fillStyle = pd; for (let y = 32; y < H; y += 96) for (let x = 40; x < W; x += 64) { gx.beginPath(); gx.arc(x, y + (x % 128 ? 48 : 0), 7, 0, 2 * PI); gx.fill(); } });
    paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(4, 2);
    const wallM = M(0xffffff, { map: paper, roughness: 0.95 }), trimM = M(0xf2efe6, { roughness: 0.7 }), ceilM = M(0xf4f2ee, { emissive: 0x1c2436, emissiveIntensity: 1 });
    const floorT = E.planks(0x9a6a40, 22); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 2.5);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), M(0xffffff, { map: floorT, roughness: 0.8 })); fl.position.set(0, -0.05, 0); fl.receiveShadow = true; fl.name = 'room22_floor_' + key; room.add(fl); floor(fl);
    const wall = (W2, H2, p, ry, nm) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W2, H2, 0.12), wallM); m.position.copy(p); m.rotation.y = ry; m.receiveShadow = true; m.name = nm; room.add(m); return m; };
    const zb = -d / 2 - 0.06;
    wall(w / 2 + wn.x[0], h, v3((-w / 2 + wn.x[0]) / 2, h / 2, zb), 0, 'room22_wallB_l');
    wall(w / 2 - wn.x[1], h, v3((w / 2 + wn.x[1]) / 2, h / 2, zb), 0, 'room22_wallB_r');
    wall(wn.x[1] - wn.x[0], wn.sill, v3(0, wn.sill / 2, zb), 0, 'room22_wallB_low');
    wall(wn.x[1] - wn.x[0], h - wn.head, v3(0, (h + wn.head) / 2, zb), 0, 'room22_wallB_top');
    wall(d + 0.24, h, v3(-w / 2 - 0.06, h / 2, 0), PI / 2, 'room22_wallL');
    wall(d + 0.24, h, v3(w / 2 + 0.06, h / 2, 0), PI / 2, 'room22_wallR');
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.1, d + 0.24), ceilM); ceil.position.set(0, h + 0.05, 0); ceil.receiveShadow = true; room.add(ceil);
    for (const [x, z, ww, ry] of [[0, -d / 2 + 0.015, w, 0], [-w / 2 + 0.015, 0, d, PI / 2], [w / 2 - 0.015, 0, d, PI / 2]]) {
      const sk = rb(ww, 0.14, 0.03, trimM, 0.01); sk.position.set(x, 0.07, z); sk.rotation.y = ry; room.add(sk);
      const cr = rb(ww, 0.08, 0.04, trimM, 0.01); cr.position.set(x, h - 0.04, z); cr.rotation.y = ry; room.add(cr); }
    // the window (frame, deep sill, mullion + transom, the pane), curtains tied back inside the opening, a rod
    const wx = (wn.x[0] + wn.x[1]) / 2, ww = wn.x[1] - wn.x[0], wh = wn.head - wn.sill;
    const sill = rb(ww + 0.36, 0.06, 0.3, trimM, 0.015); sill.position.set(wx, wn.sill + 0.03, -d / 2 + 0.06); sill.name = 'room22_sill'; room.add(sill);
    const apron = rb(ww + 0.24, 0.12, 0.03, trimM, 0.01); apron.position.set(wx, wn.sill - 0.08, -d / 2 + 0.02); room.add(apron);
    for (const sx of [-1, 1]) { const j = rb(0.08, wh + 0.1, 0.18, trimM, 0.01); j.position.set(wx + sx * (ww / 2 + 0.02), wn.sill + wh / 2, -d / 2 - 0.03); room.add(j); }
    const hd = rb(ww + 0.24, 0.09, 0.18, trimM, 0.01); hd.position.set(wx, wn.head + 0.03, -d / 2 - 0.03); room.add(hd);
    const sashG = new THREE.Group(); sashG.name = 'room22_sash'; room.add(sashG);
    const mullion = rb(0.05, wh, 0.05, trimM, 0.01); mullion.position.set(wx, wn.sill + wh / 2, -d / 2 - 0.08); sashG.add(mullion);
    const transom = rb(ww, 0.05, 0.05, trimM, 0.01); transom.position.set(wx, wn.sill + wh * 0.55, -d / 2 - 0.08); sashG.add(transom);
    const glassM = new THREE.MeshStandardMaterial({ color: 0x6c82aa, roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.07, depthWrite: false, envMapIntensity: 0.3 });   // review22_0: 0.16 pale veil turned the Long Man's black head grey behind the glass (line 18)
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassM); glass.position.set(wx, wn.sill + wh / 2, -d / 2 - 0.1); glass.name = 'room22_glass'; sashG.add(glass); RM.glass = glass; RM.sash = sashG;
    home(sashG);
    const curtM = M(CURT[key], { roughness: 0.95 }); curtM.side = THREE.DoubleSide;
    const drape = (W2, H2, tieY) => { const g2 = new THREE.PlaneGeometry(W2, H2, 28, 16), P2 = g2.attributes.position;
      for (let k = 0; k < P2.count; k++) { const x = P2.getX(k), y = P2.getY(k), u = (x / W2 + 0.5), vy = (y + H2 / 2);
        const gather = Math.exp(-Math.pow((vy - tieY) / 0.3, 2)) * 0.4; P2.setX(k, x * (1 - gather)); P2.setZ(k, 0.025 * Math.sin(u * PI * 5) * (1 + gather)); }
      g2.computeVertexNormals(); return g2; };
    for (const sx of [-1, 1]) { const H2 = wn.head - wn.sill - 0.02, c = new THREE.Mesh(drape(0.3, H2, 0.42), curtM);
      c.position.set(wx + sx * (ww / 2 - 0.13), wn.sill + 0.04 + H2 / 2, -d / 2 - 0.02); c.castShadow = true; room.add(c);
      const tie = rb(0.14, 0.04, 0.1, MAT.brass, 0.015); tie.position.set(c.position.x, wn.sill + 0.46, c.position.z + 0.05); room.add(tie); }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, ww - 0.1, 8), MAT.iron); rod.rotation.z = PI / 2; rod.position.set(wx, wn.head - 0.04, -d / 2 - 0.02); room.add(rod);
    // a ceiling lamp (off at night: a shade + a bulb), a picture, the door on the right wall
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 0.26, 20, 1, true), M(0xf0e6cc, { side: THREE.DoubleSide, roughness: 0.8 })); shade.position.set(0.4, h - 0.55, 0.6); room.add(shade);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 6), MAT.iron); cord.position.set(0.4, h - 0.21, 0.6); room.add(cord);
    const pic = rb(0.6, 0.45, 0.03, M(0x6a4a30), 0.01); pic.position.set(-w / 2 + 0.03, 2.4, 2.0); pic.rotation.y = PI / 2; room.add(pic);
    const picIn = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), M(0x7aa0c8)); picIn.position.set(-w / 2 + 0.05, 2.4, 2.0); picIn.rotation.y = PI / 2; room.add(picIn);
    const door = rb(1.0, 2.3, 0.06, M(0xe8e2d4, { roughness: 0.6 }), 0.02); door.position.set(w / 2 - 0.035, 1.15, 1.6); door.rotation.y = PI / 2; room.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), MAT.brass); knob.position.set(w / 2 - 0.08, 1.05, 1.25); room.add(knob);
    // the rug (clear of the lying spots: lines 17-20 lie under the sill at z -2.5..0.5)
    const rug = rb(1.6, 0.012, 1.1, M(key === 'nur' ? 0xd8a0b8 : 0x3a4a7a, { roughness: 1 }), 0.005); rug.position.set(2.45, 0.006 + 0.004, 1.5); room.add(rug); rug.receiveShadow = true; RM.rug = rug;
    // OUTSIDE THE WINDOW: rooftops (we are upstairs: houses 4.6 m lower), a cobble road, pines, the moon sky
    const out = new THREE.Group(); out.name = 'room22_outside'; room.add(out); RM.outside = out;
    for (let k = 0; k < 7; k++) { const x = -24 + k * 8.5, z = -27 - (k % 2) * 6; put(KINDS[k % 4], v3(x, -4.6, z), (k % 3) * 0.05, 1, { parent: out, recolor: PAL[(k + key.length) % PAL.length] }); }
    for (let k = 0; k < 5; k++) put('nt_pine_tall', v3(-18 + k * 9, -4.6, -42), k, 1.1, { parent: out });
    const og = new THREE.Mesh(new THREE.PlaneGeometry(78, 60), M(0x4a6040, { map: tex('grass_col.jpg', 20, 15) })); og.rotation.x = -PI / 2; og.position.set(0, -4.62, -30); og.name = 'room22_out_grass'; out.add(og);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(78, 8), M(0xffffff, { map: tex('cobble_col.jpg', 20, 2) })); road.rotation.x = -PI / 2; road.position.set(0, -4.6, -12); road.name = 'room22_out_road'; out.add(road);
    RM.box = new THREE.Box3(RM.at(-w / 2, 0, -d / 2), RM.at(w / 2, h, d / 2 + 1.2));
    RM.sill = RM.at(wx, wn.sill + 0.06, -d / 2 + 0.06);
    RM.win = { c: RM.at(wx, wn.sill + wh / 2, -d / 2 - 0.1), right: v3(1, 0, 0), up: v3(0, 1, 0), out: v3(0, 0, -1), w: ww, h: wh, floorY: O.y };
    const bz = -d / 2 + 0.14;
    RM.mk = (k2, o, x, z, ry) => { const B = SET.board22(o); B.position.set(x, 0, z); B.rotation.y = ry; room.add(B); B.name = 'board22_' + key + '_' + k2; RM.boards[k2] = B; return B; };
    RM.bz = bz; RM.dims = { w, d, h, wn };
    return RM; };

  // ================================================================================================ DRESSING (fix list: lived-in rooms)
  // The family bedroom (L2, L6, L10-L13, L17-L20, L34-L36) and the friend's dad's room (L15) were bare walls + boards. Everything here
  // is static (no per-frame state), room-local, and kept OFF the lying / standing spots: the under-window strip (x -1.3..1.3, z -2.8..0.6,
  // lines 17-20), the boards' fronts, the beds (34-36: x -2.9..-1.6 / 1.7..2.9, z -2.7..-0.6) and the window / sill sightline (nothing
  // on the back wall between x -1.1 and 1.1, nothing higher than 0.6 m in front of the window).
  const DR = {};
  DR.paper = (texw, texh, draw) => E.canvasTex(texw, texh, draw);
  DR.sheet = (parent, map, w, h, p, ry = 0, rz = 0, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(0xffffff, { map, roughness: o.rough ?? 0.85 }));
    m.position.copy(p); m.rotation.set(0, ry, rz); m.receiveShadow = true; m.name = o.name || 'dress22_sheet'; parent.add(m);
    if (o.tape) for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.025), M(0xf2ead0, { roughness: 0.6, transparent: true, opacity: 0.85 }));
      tp.position.set(sx * (w / 2 - 0.02), sy * (h / 2 - 0.01), 0.001); tp.rotation.z = sx * sy * 0.6; m.add(tp); }
    if (o.pins) for (const [sx, sy] of [[-1, 1], [1, 1]]) { const pn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M(o.pins, { roughness: 0.4 })); pn.position.set(sx * (w / 2 - 0.03), sy * (h / 2 - 0.03), 0.006); m.add(pn); }
    return m; };
  DR.texRocket = () => DR.paper(256, 360, (gx, w, h) => { const g = gx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#101a48'); g.addColorStop(1, '#2a3a8a'); gx.fillStyle = g; gx.fillRect(0, 0, w, h);
    const r = rng(19); for (let i = 0; i < 70; i++) { gx.fillStyle = `rgba(255,255,230,${0.5 + r() * 0.5})`; gx.fillRect(r() * w, r() * h * 0.8, 2 + r() * 2, 2 + r() * 2); }
    gx.fillStyle = '#e8803a'; gx.beginPath(); gx.arc(w * 0.78, h * 0.18, 30, 0, 2 * PI); gx.fill(); gx.strokeStyle = '#f4d070'; gx.lineWidth = 5; gx.beginPath(); gx.ellipse(w * 0.78, h * 0.18, 50, 12, -0.3, 0, 2 * PI); gx.stroke();
    gx.save(); gx.translate(w * 0.42, h * 0.48); gx.rotate(0.35);
    gx.fillStyle = '#ffb030'; gx.beginPath(); gx.moveTo(-18, 70); gx.lineTo(0, 120); gx.lineTo(18, 70); gx.fill(); gx.fillStyle = '#ff5030'; gx.beginPath(); gx.moveTo(-10, 70); gx.lineTo(0, 100); gx.lineTo(10, 70); gx.fill();
    gx.fillStyle = '#d83030'; gx.beginPath(); gx.moveTo(-30, 30); gx.lineTo(-48, 78); gx.lineTo(-24, 66); gx.fill(); gx.beginPath(); gx.moveTo(30, 30); gx.lineTo(48, 78); gx.lineTo(24, 66); gx.fill();
    gx.fillStyle = '#f4f2ec'; gx.beginPath(); gx.moveTo(0, -90); gx.quadraticCurveTo(34, -40, 30, 70); gx.lineTo(-30, 70); gx.quadraticCurveTo(-34, -40, 0, -90); gx.fill();
    gx.fillStyle = '#d83030'; gx.beginPath(); gx.moveTo(0, -90); gx.quadraticCurveTo(20, -66, 24, -46); gx.lineTo(-24, -46); gx.quadraticCurveTo(-20, -66, 0, -90); gx.fill();
    gx.fillStyle = '#5ab0f0'; gx.strokeStyle = '#30343c'; gx.lineWidth = 5; gx.beginPath(); gx.arc(0, -5, 14, 0, 2 * PI); gx.fill(); gx.stroke(); gx.restore();
    gx.fillStyle = '#ffd84a'; gx.font = '900 56px Cap'; gx.textAlign = 'center'; gx.fillText('SPACE', w / 2, h - 26); });
  DR.texRainbow = () => DR.paper(256, 360, (gx, w, h) => { gx.fillStyle = '#fbe4ec'; gx.fillRect(0, 0, w, h);
    ['#e84a5a', '#f49a3a', '#f4d84a', '#6ac46a', '#4a9ae0', '#9a6ad0'].forEach((c, i) => { gx.strokeStyle = c; gx.lineWidth = 16; gx.beginPath(); gx.arc(w / 2, h * 0.62, 104 - i * 16, PI, 2 * PI); gx.stroke(); });
    gx.fillStyle = '#ffffff'; for (const [x, y] of [[w * 0.14, h * 0.62], [w * 0.86, h * 0.62]]) { for (const [dx, dy, r] of [[-18, 0, 20], [4, -10, 24], [24, 2, 18]]) { gx.beginPath(); gx.arc(x + dx, y + dy, r, 0, 2 * PI); gx.fill(); } }
    gx.fillStyle = '#e8508a'; const heart = (x, y, s) => { gx.beginPath(); gx.moveTo(x, y + s * 0.3); gx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); gx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); gx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); gx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); gx.fill(); };
    heart(w * 0.2, h * 0.12, 30); heart(w * 0.8, h * 0.1, 26); heart(w * 0.5, h * 0.2, 22);
    gx.fillStyle = '#9a3a7a'; gx.font = '900 54px Cap'; gx.textAlign = 'center'; gx.fillText('DREAM', w / 2, h - 30); });
  DR.texDrawing = () => DR.paper(320, 240, (gx, w, h) => { gx.fillStyle = '#fdfcf6'; gx.fillRect(0, 0, w, h); gx.lineCap = 'round'; gx.lineJoin = 'round';
    const cr = (c, lw) => { gx.strokeStyle = c; gx.lineWidth = lw; }; const r = rng(23); const wob = (pts) => { gx.beginPath(); pts.forEach(([x, y], i) => { const X = x + (r() - 0.5) * 3, Y = y + (r() - 0.5) * 3; i ? gx.lineTo(X, Y) : gx.moveTo(X, Y); }); gx.stroke(); };
    cr('#5ab04a', 8); wob([[6, 206], [80, 202], [160, 208], [240, 203], [314, 207]]);
    cr('#f4c020', 6); gx.beginPath(); gx.arc(270, 44, 22, 0, 2 * PI); gx.stroke(); for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; wob([[270 + Math.cos(a) * 30, 44 + Math.sin(a) * 30], [270 + Math.cos(a) * 44, 44 + Math.sin(a) * 44]]); }
    cr('#d83a3a', 6); wob([[40, 200], [40, 120], [120, 120], [120, 200], [40, 200]]); cr('#8a5a2a', 6); wob([[30, 124], [80, 76], [130, 124]]); cr('#3a6ad0', 5); wob([[66, 200], [66, 166], [92, 166], [92, 200]]);
    const kid = (x, s, c) => { cr(c, 4); gx.beginPath(); gx.arc(x, 200 - 58 * s, 9 * s, 0, 2 * PI); gx.stroke(); wob([[x, 200 - 49 * s], [x, 200 - 22 * s]]); wob([[x - 12 * s, 200 - 40 * s], [x + 12 * s, 200 - 40 * s]]); wob([[x - 9 * s, 200], [x, 200 - 22 * s], [x + 9 * s, 200]]); };
    kid(160, 1.15, '#3a3a8a'); kid(190, 1.1, '#c03a8a'); kid(222, 0.85, '#2a7ad0'); kid(246, 0.75, '#e0a020');
    cr('#7a5030', 4); wob([[270, 196], [292, 196]]); gx.beginPath(); gx.arc(296, 188, 7, 0, 2 * PI); gx.stroke(); wob([[272, 196], [272, 204]]); wob([[290, 196], [290, 204]]);
    gx.fillStyle = '#8a3ab0'; gx.font = '900 30px Cap'; gx.save(); gx.translate(80, 40); gx.rotate(-0.06); gx.fillText('MY FAMILY', 0, 0); gx.restore(); });
  DR.texPhoto = () => DR.paper(256, 200, (gx, w, h) => { const g = gx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8ec0e8'); g.addColorStop(0.6, '#d8ecf4'); g.addColorStop(0.62, '#6aa058'); g.addColorStop(1, '#4a8040'); gx.fillStyle = g; gx.fillRect(0, 0, w, h);
    gx.fillStyle = '#5a7a9a'; gx.beginPath(); gx.moveTo(0, h * 0.62); gx.lineTo(70, h * 0.3); gx.lineTo(130, h * 0.55); gx.lineTo(190, h * 0.25); gx.lineTo(w, h * 0.62); gx.fill();
    gx.fillStyle = '#ffffff'; gx.beginPath(); gx.moveTo(56, h * 0.37); gx.lineTo(70, h * 0.3); gx.lineTo(84, h * 0.37); gx.fill(); gx.beginPath(); gx.moveTo(176, h * 0.32); gx.lineTo(190, h * 0.25); gx.lineTo(204, h * 0.32); gx.fill(); });
  DR.texClock = () => DR.paper(256, 256, (gx, w, h) => { gx.fillStyle = '#fbf8ee'; gx.beginPath(); gx.arc(w / 2, h / 2, w / 2, 0, 2 * PI); gx.fill();
    gx.fillStyle = '#26262c'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.font = '900 34px Cap';
    for (let k = 1; k <= 12; k++) { const a = k / 12 * 2 * PI; if (k % 3 === 0) gx.fillText(String(k), w / 2 + Math.sin(a) * 96, h / 2 - Math.cos(a) * 96); else { gx.save(); gx.translate(w / 2 + Math.sin(a) * 100, h / 2 - Math.cos(a) * 100); gx.rotate(a); gx.fillRect(-3, -9, 6, 18); gx.restore(); } } });
  DR.clock = (parent, p, ry, R, rimC) => { const g = new THREE.Group(); g.position.copy(p); g.rotation.y = ry; parent.add(g); g.name = 'dress22_clock';
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.05, 32), M(rimC, { roughness: 0.5 })); rim.rotation.x = PI / 2; rim.position.z = 0.025; rim.castShadow = true; g.add(rim);
    const face = new THREE.Mesh(new THREE.CircleGeometry(R * 0.88, 32), M(0xffffff, { map: DR.texClock(), roughness: 0.6 })); face.position.z = 0.051; g.add(face);
    const handM = M(0x1a1a1e, { roughness: 0.5 });
    for (const [len, wd, a] of [[R * 0.5, 0.022, -0.5], [R * 0.72, 0.014, 2.1]]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(wd, len, 0.006), handM); hd.geometry.translate(0, len / 2 - 0.02, 0); hd.position.z = 0.056 + (wd < 0.02 ? 0.004 : 0); hd.rotation.z = a; g.add(hd); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10), handM); hub.rotation.x = PI / 2; hub.position.z = 0.062; g.add(hub); return g; };
  DR.lamp = (parent, p, shadeC) => { const g = new THREE.Group(); g.position.copy(p); parent.add(g); g.name = 'dress22_lamp';
    const brass = M(0xc8a050, { metalness: 0.6, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.035, 20), brass); base.position.y = 0.018; base.castShadow = true; g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), brass); stem.position.y = 0.18; g.add(stem);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.17, 24, 1, true), M(shadeC, { side: THREE.DoubleSide, roughness: 0.85, emissive: 0xffd8a0, emissiveIntensity: 0.12 })); sh.position.y = 0.36; sh.castShadow = true; g.add(sh);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M(0xfff4e0, { roughness: 0.3 })); bulb.position.y = 0.33; g.add(bulb); return g; };
  DR.chest = (parent, p, ry, w, h, d, drawers, woodM, knobM) => { const g = new THREE.Group(); g.position.copy(p); g.rotation.y = ry; parent.add(g); g.name = 'dress22_chest';
    const body = rb(w, h - 0.06, d, woodM, 0.02); body.position.y = 0.06 + (h - 0.06) / 2; g.add(body);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = rb(0.05, 0.07, 0.05, woodM, 0.01); leg.position.set(sx * (w / 2 - 0.05), 0.035, sz * (d / 2 - 0.05)); g.add(leg); }
    const top = rb(w + 0.03, 0.03, d + 0.03, woodM, 0.01); top.position.y = h - 0.015 + 0.001; g.add(top);
    const fm = M(0xe8d8bc, { map: woodT, roughness: 0.7 }); const dh = (h - 0.14) / drawers;
    for (let k = 0; k < drawers; k++) { const y = 0.1 + dh * (k + 0.5); const df = rb(w - 0.06, dh - 0.035, 0.02, fm, 0.008); df.position.set(0, y, d / 2 + 0.008); g.add(df);
      for (const sx of (w > 0.7 ? [-1, 1] : [0])) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), knobM); kn.position.set(sx * w * 0.25, y, d / 2 + 0.03); g.add(kn); } }
    g.userData.topY = h; return g; };
  DR.basket = (parent, p) => { const g = new THREE.Group(); g.position.copy(p); parent.add(g); g.name = 'dress22_laundry';
    const weave = DR.paper(128, 64, (gx, w, h) => { gx.fillStyle = '#c8a46a'; gx.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { gx.fillStyle = (x / 16 + y / 8) % 2 ? '#a8844a' : '#dcbc84'; gx.fillRect(x, y, 14, 6); } });
    weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.repeat.set(4, 3);
    const wm = M(0xffffff, { map: weave, roughness: 0.95, side: THREE.DoubleSide });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.21, 0.44, 24, 1, true), wm); wall.position.y = 0.22 + 0.004; wall.castShadow = true; g.add(wall);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(0.21, 24), wm); bot.rotation.x = -PI / 2; bot.position.y = 0.006; g.add(bot);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.016, 8, 28), M(0x9a7440, { roughness: 0.8 })); lip.rotation.x = PI / 2; lip.position.y = 0.444; g.add(lip);
    const r = rng(41), cols = [0x4a74c8, 0xf2c84a, 0xe8e4dc, 0xd85a6a, 0x6aa86a, 0x8a8ad0];
    for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), M(cols[k % 6], { roughness: 1 })); c.scale.set(1.3, 0.55, 1); const a = r() * 2 * PI, rr = r() * 0.1;
      c.position.set(Math.cos(a) * rr, 0.4 + r() * 0.06, Math.sin(a) * rr); c.rotation.set(r(), r() * 3, r()); g.add(c); }
    const sock = rb(0.06, 0.2, 0.02, M(0xd85a6a, { roughness: 1 }), 0.01); sock.position.set(0.26, 0.36, 0.0); sock.rotation.z = 0.15; g.add(sock);   // a sock over the rim
    return g; };
  DR.ball = (parent, p, r0) => { const t2 = DR.paper(128, 64, (gx, w, h) => { ['#e84040', '#f4f0e8', '#3a7ad8', '#f4f0e8', '#f4c030', '#f4f0e8'].forEach((c, i) => { gx.fillStyle = c; gx.fillRect(i * w / 6, 0, w / 6 + 1, h); }); });
    const b = new THREE.Mesh(new THREE.SphereGeometry(r0, 20, 14), M(0xffffff, { map: t2, roughness: 0.4 })); b.position.copy(p); b.rotation.z = 0.5; b.castShadow = true; b.name = 'dress22_ball'; parent.add(b); return b; };
  DR.teddy = (parent, p, ry, s) => { const g = new THREE.Group(); g.position.copy(p); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g); g.name = 'dress22_teddy';
    const fur = M(0xa8743e, { roughness: 1 }), lite = M(0xe0b884, { roughness: 1 }), dark = M(0x1c1410, { roughness: 0.4 });
    const S = (r, x, y, z, m = fur, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; };
    S(0.1, 0, 0.11, 0, fur, 1, 1.15, 0.9); S(0.06, 0, 0.1, 0.07, lite, 1, 1.2, 0.5); S(0.075, 0, 0.27, 0.0); S(0.035, 0, 0.255, 0.065, lite);
    S(0.03, -0.055, 0.335, 0); S(0.03, 0.055, 0.335, 0); S(0.012, -0.027, 0.29, 0.066, dark); S(0.012, 0.027, 0.29, 0.066, dark); S(0.013, 0, 0.262, 0.098, dark);
    S(0.04, -0.1, 0.15, 0.02, fur, 1, 1.5, 1); S(0.04, 0.1, 0.15, 0.02, fur, 1, 1.5, 1); S(0.045, -0.055, 0.035, 0.06, fur, 1, 0.8, 1.4); S(0.045, 0.055, 0.035, 0.06, fur, 1, 0.8, 1.4); return g; };
  DR.car = (parent, p, ry) => { const g = new THREE.Group(); g.position.copy(p); g.rotation.y = ry; parent.add(g); g.name = 'dress22_car';
    const bdy = rb(0.2, 0.05, 0.09, M(0x2a8ad8, { roughness: 0.4 }), 0.015); bdy.position.y = 0.045; g.add(bdy); const cab = rb(0.1, 0.045, 0.08, M(0x2a8ad8, { roughness: 0.4 }), 0.015); cab.position.set(-0.01, 0.09, 0); g.add(cab);
    const win = rb(0.102, 0.03, 0.082, M(0xbfe4f4, { roughness: 0.2 }), 0.01); win.position.set(-0.01, 0.092, 0); g.add(win);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), M(0x1a1a1e)); wh.rotation.x = PI / 2; wh.position.set(sx * 0.065, 0.022, sz * 0.046); g.add(wh); } return g; };
  DR.rocketToy = (parent, p) => { const g = new THREE.Group(); g.position.copy(p); parent.add(g); g.name = 'dress22_rocket';
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 14), M(0xf2efe6, { roughness: 0.5 })); b.position.y = 0.1; g.add(b);
    const n = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 14), M(0xd83030, { roughness: 0.5 })); n.position.y = 0.215; g.add(n);
    for (let k = 0; k < 3; k++) { const f = rb(0.008, 0.06, 0.05, M(0xd83030), 0.003); const a = k / 3 * 2 * PI; f.position.set(Math.cos(a) * 0.04, 0.045, Math.sin(a) * 0.04); f.rotation.y = -a; g.add(f); } return g; };
  DR.rugTex = (a, b, c) => { const t2 = DR.paper(256, 180, (gx, w, h) => { gx.fillStyle = a; gx.fillRect(0, 0, w, h); gx.strokeStyle = b; gx.lineWidth = 12; gx.strokeRect(14, 14, w - 28, h - 28); gx.strokeStyle = c; gx.lineWidth = 5; gx.strokeRect(30, 30, w - 60, h - 60);
    gx.fillStyle = b; for (let x = 54; x < w - 40; x += 37) for (let y = 54; y < h - 40; y += 36) { gx.save(); gx.translate(x, y); gx.rotate(PI / 4); gx.fillRect(-6, -6, 12, 12); gx.restore(); }
    gx.fillStyle = 'rgba(255,255,255,0.05)'; const r = rng(5); for (let i = 0; i < 400; i++) gx.fillRect(r() * w, r() * h, 2, 1); }); return t2; };
  DR.fringe = (rug, len) => { const fm = M(0xefe6d0, { roughness: 1 }); for (const sx of [-1, 1]) { const f = rb(0.05, 0.006, len, fm, 0.002); f.position.set(sx * (rug.geometry.parameters.width / 2 + 0.025), 0, 0); rug.add(f); } };

  // the kids' room (fam)
  DR.kids = RM => { const r2 = RM.room, d = LAYOUT22.room.d, wz = -d / 2, wr = LAYOUT22.room.w / 2;
    DR.sheet(r2, DR.texRocket(), 0.52, 0.73, v3(-3.1, 1.62, wz + 0.006), 0, 0.03, { pins: 0xd83030, name: 'dress22_poster_space' });                  // Daniel's side, back wall left of his board
    DR.sheet(r2, DR.texRainbow(), 0.52, 0.73, v3(wr - 0.006, 1.7, -1.35), -PI / 2, -0.03, { pins: 0x3a7ad8, name: 'dress22_poster_dream' });          // Mia's side, the right wall
    DR.sheet(r2, DR.texDrawing(), 0.46, 0.345, v3(2.5, 1.62, wz + 0.006), 0, 0.06, { tape: true, name: 'dress22_drawing' });                          // the kids' drawing, under the shelf
    DR.clock(r2, v3(-3.1, 2.62, wz), 0, 0.19, 0x3a5a9a);                                                                                              // above the space poster
    const ns = DR.chest(r2, v3(-3.43, 0.004, wz + 0.32), 0, 0.46, 0.56, 0.4, 2, M(0xb88a5a, { map: woodT, roughness: 0.75 }), MAT.brass);          // nightstand, back-left corner
    DR.lamp(ns, v3(-0.06, ns.userData.topY + 0.002, -0.02), 0xf6ead0);
    const bk = rb(0.15, 0.035, 0.21, M(0xc04040, { roughness: 0.8 }), 0.006); bk.position.set(0.13, ns.userData.topY + 0.02, 0.06); bk.rotation.y = 0.3; ns.add(bk);
    DR.basket(r2, v3(-3.3, 0.004, 2.25));                                                                                                             // the laundry basket, front-left
    DR.ball(r2, v3(2.95, 0.515 + 0.113, 2.3), 0.11); DR.teddy(r2, v3(3.35, 0.519, 2.32), -0.5, 1.0);                                                   // toys on the toy box
    DR.car(r2, v3(2.55, 2.578, wz + 0.12), 0.2); DR.rocketToy(r2, v3(2.72, 2.563, wz + 0.13)); DR.teddy(r2, v3(1.98, 2.578, wz + 0.15), 0.25, 0.42);   // shelf toys next to the books
    if (RM.rug) { RM.rug.material = M(0xffffff, { map: DR.rugTex('#3a4a8a', '#f2c84a', '#e8e4dc'), roughness: 1 }); DR.fringe(RM.rug, 1.1); }
    // a round play rug front-centre-left (clear of the falls / lying spots, which are all at z < 0.6) + toy blocks on its edge
    const rt = DR.paper(256, 256, (gx, w, h) => { const c = ['#e85a5a', '#f4c040', '#5ab05a', '#4a8ae0']; for (let k = 4; k >= 1; k--) { gx.fillStyle = c[k % 4]; gx.beginPath(); gx.arc(w / 2, h / 2, w / 2 * k / 4, 0, 2 * PI); gx.fill(); } });
    const rr = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.012, 40), M(0xffffff, { map: rt, roughness: 1 })); rr.position.set(-1.25, 0.006 + 0.004, 1.75); rr.receiveShadow = true; rr.name = 'dress22_playrug'; r2.add(rr);
    [[0xe85a5a, -0.82, 1.62, 0.3], [0x4a8ae0, -0.74, 1.8, 1.1], [0xf4c040, -0.79, 1.71, 0.7]].forEach(([c, x, z, ry], i) => { const b = rb(0.1, 0.1, 0.1, M(c, { roughness: 0.6 }), 0.012); b.position.set(x, 0.016 + 0.05 + (i === 2 ? 0.1 : 0), z); b.rotation.y = ry; b.castShadow = true; r2.add(b); });
    // paper bunting along the right wall top (above the door and the poster)
    { const fl = ['#e85a5a', '#f4c040', '#5ab05a', '#4a8ae0', '#c86ad0'], n = 13, z0 = -2.6, z1 = 2.6, y0 = 3.12, sag = 0.12, x = wr - 0.02;
      const cord = []; for (let i = 0; i <= 24; i++) { const u = i / 24; cord.push(v3(x, y0 - sag * 4 * u * (1 - u), z0 + (z1 - z0) * u)); }
      const cm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 48, 0.005, 5), M(0xf2efe6)); r2.add(cm);
      for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, y = y0 - sag * 4 * u * (1 - u), z = z0 + (z1 - z0) * u;
        const sh = new THREE.Shape(); sh.moveTo(-0.08, 0); sh.lineTo(0.08, 0); sh.lineTo(0, -0.17); sh.lineTo(-0.08, 0);
        const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), M(fl[k % 5], { side: THREE.DoubleSide, roughness: 0.9 })); f.position.set(x - 0.004, y, z); f.rotation.y = -PI / 2; r2.add(f); } }
  };
  // the friend's dad's room (fr, L15): an adult's room
  DR.dad = RM => { const r2 = RM.room, d = LAYOUT22.room.d, wz = -d / 2;
    // QA gate r1: the 0.86 m chest at x -3.25 stood 0.55 m INSIDE the empty board (board x -3.36..-1.24) and the lower-left tan loop
    // swung into it (L15). Only 0.44 m is free between the wall (-3.8) and the board: a 0.38 m nightstand-chest at -3.585 (1.6 cm clear
    // of the board, 1.5 cm of the wall), the lamp and photo re-spaced on its top, the tie left out (no room), the wall photo + clock
    // moved into the same strip (they were half hidden behind the board).
    const ch = DR.chest(r2, v3(-3.585, 0.004, wz + 0.3), 0, 0.38, 0.95, 0.48, 3, M(0x8a5a36, { map: woodT, roughness: 0.7 }), MAT.brass);
    DR.lamp(ch, v3(-0.03, ch.userData.topY + 0.002, -0.1), 0xe8dcc0);
    const pf = rb(0.2, 0.25, 0.02, M(0x3a2a1a, { roughness: 0.6 }), 0.005); pf.position.set(0.06, ch.userData.topY + 0.125, 0.12); pf.rotation.set(-0.12, -0.25, 0); ch.add(pf);
    const pin = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.21), M(0xffffff, { map: DR.texPhoto(), roughness: 0.5 })); pin.position.z = 0.011; pf.add(pin);
    const fr2 = rb(0.36, 0.3, 0.03, M(0x4a3420, { roughness: 0.6 }), 0.008); fr2.position.set(-3.585, 1.72, wz + 0.016); r2.add(fr2);
    const im = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.24), M(0xffffff, { map: DR.texPhoto(), roughness: 0.6 })); im.position.set(-3.585, 1.72, wz + 0.032); r2.add(im);
    DR.clock(r2, v3(-3.585, 2.3, wz), 0, 0.16, 0x2a2a30);
    const cert = rb(0.36, 0.27, 0.025, M(0x2a2a30, { roughness: 0.5 }), 0.006); cert.position.set(-1.18, 1.75, wz + 0.014); r2.add(cert);   // "Big promotion today!" (L14)
    const ct = DR.paper(256, 192, (gx, w, h) => { gx.fillStyle = '#f8f2dc'; gx.fillRect(0, 0, w, h); gx.strokeStyle = '#b8902a'; gx.lineWidth = 8; gx.strokeRect(10, 10, w - 20, h - 20); gx.fillStyle = '#3a2a1a'; gx.textAlign = 'center';
      gx.font = '900 30px Cap'; gx.fillText('EMPLOYEE', w / 2, 62); gx.fillText('OF THE YEAR', w / 2, 98); gx.fillStyle = '#c8302a'; gx.beginPath(); gx.arc(w / 2, 142, 20, 0, 2 * PI); gx.fill(); });
    const cim = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22), M(0xffffff, { map: ct, roughness: 0.6 })); cim.position.set(-1.18, 1.75, wz + 0.028); r2.add(cim);
    DR.basket(r2, v3(-3.35, 0.004, 0.35));
    if (RM.rug) { RM.rug.position.set(-2.55, 0.006 + 0.004, -1.25); RM.rug.material = M(0xffffff, { map: DR.rugTex('#7a2a2a', '#d8b878', '#3a2a22'), roughness: 1 }); DR.fringe(RM.rug, 1.1); }
  };

  // ---- 'fam' THE BEDROOM: Daniel (blue pillow) + Mia (yellow) either side of the window, Mom + Dad on the left wall, the dog board
  { const RM = room22('fam', v3(...LAYOUT22.rooms.fam)), R = LAYOUT22.room, w = R.w, d = R.d;
    RM.mk('dan', boardFor(SZ.dan), R.dan, RM.bz, 0); RM.mk('mia', { ...boardFor(SZ.mia, true), kid: true }, R.mia, RM.bz, 0);
    RM.mk('mom', boardFor(SZ.mom), -w / 2 + 0.14, R.mom, PI / 2); RM.mk('dad', boardFor(SZ.dad), -w / 2 + 0.14, R.dad, PI / 2);
    // the snapped twin of Daniel's chest strap is built by strapOn22 when B.userData.o.snapped (line 11): SET.snap22(t) flips it
    T22.boards = RM.boards;
    // the dog's tiny board in the back-right corner (the LIB dog strapped upright, two belly bands + buckles)
    { const B = RM.mk('dog', { w: 0.5, h: 1.25, foot: 0.3 }, w / 2 - 0.45, RM.bz, 0);
      const dg = put('dog', v3(0, 0, 0), 0, 0.62, { parent: B }); if (dg) { dg.rotation.x = -PI / 2 + 0.05; dg.position.set(0, 0.32, 0.36);
        dg.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(dg).applyMatrix4(new THREE.Matrix4().copy(B.matrixWorld).invert()); dg.position.z -= bb.min.z - 0.01; dg.position.y += 0.31 - bb.min.y; T22.dog = dg;
        dg.updateMatrixWorld(true); let fz = 0.3; dg.traverse(n => { if (n.isMesh && /^(Body|Chest|Belly)$/.test(n.name)) { const b = new THREE.Box3().setFromObject(n).applyMatrix4(new THREE.Matrix4().copy(B.matrixWorld).invert()); fz = Math.max(fz, b.max.z); } });
        for (const y of [0.62, 0.95]) { const s = rb(0.5, 0.04, fz + 0.02, MAT.leather, 0.008); s.position.set(0, y, (fz + 0.03) / 2); B.add(s); const k = buckle(0.05); k.position.set(0.12, y, fz + 0.04); B.add(k); } } }
    // a shelf with books + a toy box (right of the dog board, clear of the lying spots)
    const shelf = rb(1.0, 0.05, 0.25, M(0xc89a68, { map: woodT }), 0.01); shelf.position.set(w / 2 - 1.5, 2.55, -d / 2 + 0.13); RM.room.add(shelf);
    for (let k = 0; k < 5; k++) { const bk = rb(0.08, 0.26, 0.18, M([0xc03030, 0x3060c0, 0x40a050, 0xe0b030, 0x8040a0][k]), 0.01); bk.position.set(w / 2 - 1.85 + k * 0.1, 2.71, -d / 2 + 0.13); RM.room.add(bk); }
    const toy = rb(0.8, 0.5, 0.45, M(0xd08a3a, { map: woodT }), 0.03); toy.position.set(w / 2 - 0.6, 0.25 + 0.015, 2.3); RM.room.add(toy);
    // the moon shaft: a soft additive beam from the window down onto the floor (a fake volume)
    // review22_0: the beam fades out toward the window (alphaMap along the height): seen from the floor the lens looked UP the beam and its
    // upper half laid a pale veil over the glass (the Long Man's black head / legs read grey-blue behind it, lines 12, 18, 35)
    const shaftA = E.canvasTex(8, 128, (gx, w, h) => { const g = gx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.8, '#fff'); g.addColorStop(1, '#fff'); gx.fillStyle = g; gx.fillRect(0, 0, w, h); });
    const shaftM = new THREE.MeshBasicMaterial({ color: 0x9fb6ff, alphaMap: shaftA, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const sg = new THREE.CylinderGeometry(0.75, 1.25, 1, 4, 1, true); sg.rotateY(PI / 4); sg.translate(0, -0.5, 0);
    const shaft = new THREE.Mesh(sg, shaftM); shaft.name = 'room22_shaft'; shaft.castShadow = false;
    { const top = v3(0, (R.win.sill + R.win.head) / 2, -d / 2), bot = v3(0.25, 0.01, -0.6), len = top.distanceTo(bot);
      shaft.position.copy(top); shaft.scale.set(1, len, 0.55); shaft.quaternion.setFromUnitVectors(v3(0, -1, 0), bot.clone().sub(top).normalize()); }
    RM.room.add(shaft); RM.shaft = shaft; T22.shaftM = shaftM;
    // the sunrise flood (line 12): an orange glow plane outside the window (the low sun) + the room tint
    const sunM = new THREE.MeshBasicMaterial({ color: 0xffa050, transparent: true, opacity: 0, fog: false, depthWrite: false });
    const sunP = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), sunM); sunP.position.set(0, 1.8, -d / 2 - 6); RM.room.add(sunP); RM.sunM = sunM;
    // THE END (34-36): two real beds where the boards were (the boards gone: bare brackets), LIB bed, headboards on the back wall
    const beds = new THREE.Group(); beds.name = 'room22_beds'; RM.room.add(beds); RM.beds = beds;
    const bedD = put('bed', v3(-2.25, 0.004, -d / 2 + 0.05 + 2.0 * 0.92), 0, 0.92, { parent: beds }), bedM = put('bed', v3(2.3, 0.004, -d / 2 + 0.05 + 2.0 * 0.8), 0, 0.8, { parent: beds });
    for (const b of [bedD, bedM]) if (b) b.traverse(n => { if (n.isMesh && /Blanket|Sheet/.test(n.material.name)) { n.material = n.material.clone(); } });
    if (bedM) bedM.traverse(n => { if (n.isMesh && n.material.name === 'Blanket') n.material.color.set(0xf2c84a); });
    if (bedD) bedD.traverse(n => { if (n.isMesh && n.material.name === 'Blanket') n.material.color.set(0x4a74c8); });
    for (const b of [bedD, bedM]) if (b) { b.traverse(n => { if (n.isMesh && /Mattress|Duvet|Sheet/.test(n.name)) floor(n); }); }
    RM.bedD = bedD; RM.bedM = bedM; beds.visible = false; home(beds, false);
    const bare = new THREE.Group(); bare.name = 'room22_bare'; RM.room.add(bare); bare.visible = false; home(bare, false);
    for (const [x, bw2, bh] of [[R.dan, 1.9, 2.5], [R.mia, 1.5, 2.1]]) { const g = new THREE.Group(); g.position.set(x, 0, -d / 2 + 0.07); bare.add(g);
      for (const y of [bh * 0.28, bh * 0.8]) { const br = rb(bw2 * 0.7, 0.07, 0.07, MAT.iron, 0.01); br.position.set(0, y, 0); g.add(br); } }
    for (const k of ['dan', 'mia', 'mom', 'dad', 'dog']) home(RM.boards[k]);
    // review22_0: the moon shaft now fades out near the window (it veiled the Long Man's black head grey-blue); while his head fills the
    // glass (18, 20) bedroom22({ shaft: 0 }) is still the physically right call (he blocks the moon).
    SET.bedroom22 = (o = {}) => { const end = !!o.end; beds.visible = end; bare.visible = end; for (const k of ['dan', 'mia', 'mom', 'dad', 'dog']) RM.boards[k].visible = !end;
      RM.sash.visible = (o.glass ?? 1) > 0.5; const dw = o.dawn ?? 0; sunM.opacity = 0.95 * dw; shaftM.opacity = 0.09 * (o.shaft ?? 1) * (1 - dw) + 0.12 * dw; shaftM.color.set(dw > 0.01 ? 0xffb070 : 0x9fb6ff);
      if (useRoomKey === 'fam') { roomSpot.color.setRGB(0.72 + 0.28 * dw, 0.78 - 0.1 * dw, 1.0 - 0.6 * dw); roomSpot.intensity = 72 + 108 * dw; } };
    DR.kids(RM);   // fix list: dressing
    SET.MAP.BedSill22 = RM.sill; SET.MAP.BedFloorUnderSill22 = RM.at(0, 0, -d / 2 + 0.55);
    SET.qaRoomBox22 = RM.box;
  }
  // ---- 'nb' the neighbours' bedroom (line 2): Dad (left of the window), Mom (right), the kid on the left wall
  { const RM = room22('nb', v3(...LAYOUT22.rooms.nb)), R = LAYOUT22.room, w = R.w;
    RM.mk('dad', boardFor(SZ.dad), -2.3, RM.bz, 0); RM.mk('mom', boardFor(SZ.mom), 2.3, RM.bz, 0); RM.mk('kid', { ...boardFor(SZ.mia, true), kid: true }, -w / 2 + 0.14, 0.2, PI / 2);
    const lampT = rb(0.5, 0.7, 0.45, M(0x8a6040, { map: woodT }), 0.02); lampT.position.set(w / 2 - 0.5, 0.35 + 0.015, 0.9); RM.room.add(lampT); }
  // ---- 'nur' the nursery (line 3): three baby backpacks on a hook rail (left of the window), a cot, a mobile
  { const RM = room22('nur', v3(...LAYOUT22.rooms.nur)), R = LAYOUT22.room, d = R.d;
    const bp = LOADED.t22_babypack; RM.packs = [];
    if (bp) { const railY = 2.45, cx = -2.3;
      // (bpy origins: the Rail node sits at its board centre (z 0.15 behind the hooks), the Pack node 0.6 below its strap loop,
      //  the Seat empty 0.76 below the loop and 0.16 in front of it: t22_world.py babypack())
      const src = bp.scene; const rail = src.getObjectByName('Rail').clone(true); const railZ = -d / 2 + 0.185; rail.position.set(cx, railY, railZ);   // review22_0: the GLB rail board is 0.12..0.18 BEHIND its origin (it was inside the wall): its back now 5 mm off the wallpaper RM.room.add(rail);
      rail.traverse(n => { if (n.isMesh) n.castShadow = true; });
      const tints = [0x9ec6ea, 0xf2b8c6, 0xf2e08a];
      for (let k = 0; k < 3; k++) { const p = src.getObjectByName('Pack').clone(true); p.traverse(n => { if (n.isMesh) { n.castShadow = true; if (n.material.name === 'PackFabric22') { n.material = n.material.clone(); n.material.color.set(tints[k]); } } });
        const pv = new THREE.Group(); pv.position.set(cx + (k - 1) * 1.0, railY + 0.04, railZ - 0.02); RM.room.add(pv); pv.add(p); p.position.set(0, 0, 0);   // review22_0: the Pack origin IS its strap loop (GLB measured): the loop now hangs ON the hook's arm (it floated 0.6 below)
        RM.packs.push({ pv, pack: p, seat: v3(0, -0.78, 0.16) }); home(pv); } }
    SET.packs22 = t => { RM.packs.forEach((P, k) => { P.pv.rotation.z = 0.05 * Math.sin(t * 1.3 + k * 2.1); P.pv.rotation.x = -0.04 + 0.03 * Math.sin(t * 1.7 + k); }); return RM.packs; };
    // review22_0: THE BABIES (line 3 "Babies nap in hanging backpacks": the packs were empty). Call AFTER SET.packs22(t) every frame:
    // the cast toddlers (cast20 'tod', 'lk1', 'lk2') shrunk to baby size, hips ON each pack's Seat (the front pocket), back against
    // the pack, legs out kicking (pure sine in t), arms loose; the scale is put back by the per-frame reset. Returns the ids seated.
    const BABY_IDS = ['tod', 'lk1', 'lk2'];
    SET.packBabies22 = (t, ids = BABY_IDS, o = {}) => { const out = [];
      RM.packs.forEach((P, k) => { const id = ids[k], ch = CH[id]; if (!ch) return; P.pv.updateMatrixWorld(true); const seat = P.pv.localToWorld(P.seat.clone().add(v3(0, o.up ?? 0.16, 0)));   // hips in the pocket's upper half: the head clears the pack top
        if (ch.g.userData.s22 === undefined) ch.g.userData.s22 = ch.g.scale.x;
        ch.g.scale.setScalar(ch.g.userData.s22); E.S(id, seat.clone(), PI, { t: t + k * 0.9, face: o.face || 'closed', calm: true });   // ry PI = facing +z, out of the pack
        { ch.g.updateMatrixWorld(true); const hb = new THREE.Box3().setFromObject(ch.g); const h0 = Math.max(0.3, hb.max.y - hb.min.y); ch.g.scale.setScalar(ch.g.userData.s22 * (o.h ?? 0.78) / h0); }   // every baby ~0.78 m standing, whoever the base kid is
        const kick = 0.22 * Math.sin(t * 4.2 + k * 1.9);
        SET.aim(id, 'LegL', 0.55 + kick, 0, -0.06); SET.aim(id, 'LegR', 0.55 - kick, 0, 0.06);   // legs dangle forward-down out of the leg holes
        SET.aim(id, 'ArmL', 0.3, 0, -0.25); SET.aim(id, 'ArmR', 0.3, 0, 0.25);
        ch.g.updateMatrixWorld(true); const tb = new THREE.Box3().setFromObject(ch.P.Torso);
        ch.g.position.add(seat.clone().sub(v3((tb.min.x + tb.max.x) / 2, tb.min.y, (tb.min.z + tb.max.z) / 2))); ch.g.updateMatrixWorld(true);
        if (SET.qaState22) SET.qaState22(id, 'air'); out.push(id); });
      return out; };
    RESET.push(() => { for (const id of BABY_IDS) { const ch = CH[id]; if (ch && ch.g.userData.s22 !== undefined) ch.g.scale.setScalar(ch.g.userData.s22); } });
    const cot = new THREE.Group(); cot.position.set(2.2, 0, -1.4); RM.room.add(cot); const cw = M(0xf4f0e8, { roughness: 0.6 });
    const base = rb(1.5, 0.12, 0.85, cw, 0.02); base.position.y = 0.45; cot.add(base); const mat2 = rb(1.4, 0.1, 0.75, M(0xbfe0f0), 0.04); mat2.position.y = 0.56; cot.add(mat2);
    for (let i = 0; i <= 10; i++) for (const sz of [-1, 1]) { const bar = rb(0.035, 0.75, 0.035, cw, 0.01); bar.position.set(-0.72 + i * 0.144, 0.75, sz * 0.4); cot.add(bar); }
    for (const sz of [-1, 1]) { const top = rb(1.54, 0.05, 0.06, cw, 0.015); top.position.set(0, 1.12, sz * 0.4); cot.add(top); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = rb(0.07, 1.15, 0.07, cw, 0.015); leg.position.set(sx * 0.75, 0.575, sz * 0.4); cot.add(leg); } }
  // ---- 'fr' the friend's bedroom AFTER the smash (line 15): the window glass gone (shards on the floor + sill), the board GONE,
  // bare brackets + the straps still buckled, swinging
  { const RM = room22('fr', v3(...LAYOUT22.rooms.fr)), d = LAYOUT22.room.d;
    RM.sash.children.forEach(c => { if (c === RM.glass) c.visible = false; }); RM.glass.visible = false;
    // fix list: 'gone' showed a bare wall. The friend's dad's EMPTY BOARD now hangs there (his size), the buckled loops hanging on its
    // front hooks, in a dressed room (DR.dad)
    const bo = boardFor(SZ.dad), EB = RM.mk('empty', bo, -2.3, RM.bz, 0); EB.userData.empty = true; RM.emptyBoard = EB;
    const g = new THREE.Group(); g.position.set(-2.3, 0, RM.bz + 0.002); RM.room.add(g); buildEmptyLoops(g, bo.w, bo.h, { onBoard: true, leather: M(0xc48a52, { roughness: 0.6 }) }); RM.empty = g;   // tan loops: they read on the dark plank
    { const pw = rb(Math.min(bo.w - 0.1, 0.5), 0.3, 0.1, MAT.pillowW, 0.05); pw.name = 'empty22_pillow'; pw.position.set(0, bo.h - 0.42, 0.05); EB.add(pw); }   // his pillow still on it
    DR.dad(RM);
    const shM = new THREE.MeshStandardMaterial({ color: 0xcfe0ff, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
    const r = rng(77); for (let i = 0; i < 40; i++) { const gm = new THREE.BufferGeometry(); const s = 0.04 + r() * 0.1; gm.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, s, 0, r() * s, r() * s, 0, s], 3)); gm.computeVertexNormals();
      const m = new THREE.Mesh(gm, shM); m.position.set((r() - 0.5) * 2.4, 0.004 + i * 0.0001, -d / 2 + 0.25 + r() * 1.4); m.rotation.y = r() * PI * 2; RM.room.add(m); }
    SET.friendRoom22 = t => SET.emptyStraps22(g, t); }

  // THE SEVEN (line 16): every north-row house's left upstairs window dark + empty, the buckled loops hanging inside
  SET.seven22 = (t, on = 1) => { if (on < 0.5) return; for (const k of T22.keys.seven) SET.winState22(k, 'L', { empty: 1, t }); };

  // the shared moon-shaft + fill rig follows the active room
  let useRoomKey = 'fam';
  SET.useRoom22 = (key = 'fam') => { const RM = T22.rooms[key]; if (!RM) return; useRoomKey = key; SET.qaRoomBox22 = RM.box; if (SET.qaRoom22) SET.qaRoom22(RM.box); const d = LAYOUT22.room.d, wx = 0;
    // review22_0: the moon spot sat 1.8 m above the Long Man's head when it filled the window (line 18): the crown blew out grey. Same beam
    // line through the window, 1.64x further out (above-behind him): his head now cuts the moon shaft (a shadow in the room) and stays black.
    roomSpot.position.copy(RM.at(wx - 2.0, 9.0, -d / 2 - 9.0)); roomSpot.target.position.copy(RM.at(wx + 0.2, 0, -0.6)); roomSpot.color.set(0xb8c8ff); roomSpot.intensity = 72;
    roomFill.position.copy(RM.at(0.5, LAYOUT22.room.h - 0.5, 1.8)); roomFill.intensity = 7; };
  RESET.push(() => { SET.useRoom22('fam'); SET.bedroom22({}); });

  // ================================================================================================ THE MAYOR'S STALL + CRATE + BANNER
  { const s = new THREE.Group(); s.name = 'stall22'; s.position.copy(tn(...LAYOUT22.stall)).add(v3(0, GY, 0)); s.rotation.y = -PI / 2; world.add(s); T22.stall = s;
    const top = rb(4.2, 0.08, 1.2, M(0xc89a68, { map: woodT }), 0.02); top.position.set(0, 1.0, 0); s.add(top);
    const front = rb(4.1, 0.85, 0.05, M(0xc89a68, { map: woodT }), 0.015); front.position.set(0, 0.55, 0.58); s.add(front);
    for (const [x, z] of [[-2, -0.5], [2, -0.5], [-2, 0.5], [2, 0.5]]) { const p = rb(0.1, 2.8, 0.1, MAT.wood, 0.02); p.position.set(x, 1.4, z); s.add(p); }
    const stripes = E.canvasTex(256, 64, (gx, w, h) => { for (let i = 0; i < 8; i++) { gx.fillStyle = i % 2 ? '#f4f0e6' : '#c03040'; gx.fillRect(i * w / 8, 0, w / 8, h); } });
    const canopy = new THREE.Mesh(new RoundedBoxGeometry(4.6, 0.05, 1.8, 2, 0.02), M(0xffffff, { map: stripes })); canopy.position.set(0, 2.85, 0.2); canopy.rotation.x = 0.18; canopy.castShadow = true; s.add(canopy);
    const val = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.28), M(0xffffff, { map: stripes, side: THREE.DoubleSide })); val.position.set(0, 2.58, 1.08); s.add(val);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.5), new THREE.MeshStandardMaterial({ map: E.canvasTex(1024, 156, (gx, w, h) => { gx.fillStyle = '#f2e2b0'; gx.fillRect(0, 0, w, h); gx.strokeStyle = '#6a3e22'; gx.lineWidth = 10; gx.strokeRect(6, 6, w - 12, h - 12);
      gx.fillStyle = '#7a2a18'; gx.font = '900 92px Cap'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText('BOARDS FOR SALE', w / 2, h / 2 + 4); }), roughness: 0.8 }));
    sign.position.set(0, 2.17, 1.1); s.add(sign);
    const signBk = rb(3.7, 0.56, 0.04, MAT.wood, 0.01); signBk.position.set(0, 2.17, 1.075); s.add(signBk);
    for (const sx of [-1.6, 1.6]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), MAT.iron); ch.position.set(sx, 2.56, 1.09); s.add(ch); }
    const b1 = SET.board22({ w: 0.7, h: 1.9 }); b1.position.set(-1.45, 0, 1.0); b1.rotation.x = -0.12; s.add(b1); flatBands(b1, [0.55, 1.35]);
    const b2 = SET.board22({ w: 0.7, h: 1.9 }); b2.position.set(-0.55, 0, 1.05); b2.rotation.x = -0.12; s.add(b2); flatBands(b2, [0.5, 0.95, 1.4]);
    // the +EXTRA tag on the double-strap board
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshStandardMaterial({ map: E.canvasTex(256, 128, (gx, w, h) => { gx.fillStyle = '#ffe14a'; gx.beginPath(); gx.moveTo(20, 0); gx.lineTo(w, 0); gx.lineTo(w, h); gx.lineTo(20, h); gx.lineTo(0, h / 2); gx.fill();
      gx.fillStyle = '#c01818'; gx.font = '900 62px Cap'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText('+EXTRA', w / 2 + 10, h / 2 + 2); }), roughness: 0.7, side: THREE.DoubleSide }));
    tag.position.set(0.1, 1.75, 0.07); tag.rotation.z = -0.15; b2.add(tag);
    const gb = SET.board22({ w: 0.86, h: 2.2, gold: true }); gb.position.set(1.25, 0.04, 1.1); gb.rotation.y = -0.25; s.add(gb); flatBands(gb, [0.6, 1.5]); T22.goldBoard = gb;
    const stand = rb(1.1, 0.04, 0.5, M(0x6a4028, { map: woodT }), 0.01); stand.position.set(1.25, 0.02, 1.05); s.add(stand);
    // THE TRIPLE STRAPS banner (line 9): a cloth that unrolls down from a roller under the canopy front; SET.banner22(u)
    const banT = E.canvasTex(1024, 300, (gx, w, h) => { gx.fillStyle = '#fff6dc'; gx.fillRect(0, 0, w, h); gx.fillStyle = '#c0242c'; gx.fillRect(0, 0, w, 26); gx.fillRect(0, h - 26, w, 26);
      gx.fillStyle = '#1c1c22'; gx.font = '900 150px Cap'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText('TRIPLE STRAPS!', w / 2, h / 2 + 6, w - 70); });   // s22 hunt (act1): maxWidth, the 150 px text was wider than the canvas (it read 'RIPLE STRAP')
    const banG = new THREE.PlaneGeometry(3.4, 1.0); banG.translate(0, -0.5, 0);
    const banner = new THREE.Mesh(banG, new THREE.MeshStandardMaterial({ map: banT, roughness: 0.85, side: THREE.DoubleSide })); banner.position.set(0, 2.42, 1.16); s.add(banner);
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.5, 12), MAT.wood); roller.rotation.z = PI / 2; s.add(roller);
    SET.banner22 = (u = 0) => { const k = sm(u); banner.visible = k > 0.01; banner.scale.y = Math.max(0.001, k); banT.repeat.set(1, Math.max(0.001, k)); banT.offset.set(0, 1 - Math.max(0.001, k)); banT.wrapT = THREE.ClampToEdgeWrapping;
      roller.position.set(0, 2.42 - 1.0 * k - 0.04, 1.2); };
    RESET.push(() => SET.banner22(0));
    T22.crate = put('t21_crate', tn(...LAYOUT22.crate).add(v3(0, GY, 0)), 0, 1.2); if (T22.crate) T22.crate.name = 'crate22';
  }

  // ================================================================================================ THE BONFIRE (34): boards, flames, embers, light
  { const P = tn(...LAYOUT22.bonfire).add(v3(0, GY, 0)); const bf = put('t22_bonfire', P, 0.4, 1); T22.bonfire = bf;
    const fire = new THREE.Group(); fire.name = 'fire22'; fire.position.copy(P); world.add(fire); T22.fire = fire;
    const fireVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
    const fireFS = `uniform float uT; uniform float uSeed; uniform float uK; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 uv = vUv; float y = uv.y; float x = (uv.x - 0.5) * 2.0;
        float flick = n(vec2(uv.x * 4.0 + uSeed, y * 3.0 - uT * 2.6)) * 0.6 + n(vec2(uv.x * 9.0 - uSeed, y * 7.0 - uT * 4.1)) * 0.4;
        float w = (1.0 - y) * (0.75 + 0.35 * flick); float body = smoothstep(w, w - 0.35, abs(x)) * smoothstep(1.0, 0.55 + 0.25 * flick, y) * smoothstep(0.0, 0.08, y);
        vec3 c = mix(vec3(1.0, 0.95, 0.6), vec3(1.0, 0.45, 0.08), smoothstep(0.1, 0.7, y + 0.2 * abs(x))); c = mix(c, vec3(0.8, 0.12, 0.02), smoothstep(0.6, 1.0, y));
        gl_FragColor = vec4(c * 1.6 * uK, body * 0.95 * uK); }`;
    const flames = [];
    // review22_0: the flames were 7 planes rooted INSIDE the teepee: only one narrow cone tip showed above the apex (read as a paper
    // cone). Now: a tall wide crown rising from inside the upper pile + 6 tongues licking out of the pile's sides + 8 low tongues
    // round the base between the logs (all the same noise shader, pure in t).
    const FL = [[0, 0, 1.7, 4.4, 7.2]];   // [angle, radius, base y, width, height]
    for (let k = 0; k < 6; k++) FL.push([(k / 6) * PI * 2 + 0.3, 1.2, 0.5 + (k % 3) * 0.45, 1.7, 3.0 + (k % 2) * 0.9]);
    for (let k = 0; k < 8; k++) FL.push([(k / 8) * PI * 2, 1.65, 0.05, 1.2, 1.5 + (k % 3) * 0.35]);
    FL.forEach(([a, r, y0, wd, hgt], k) => { const fm = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uSeed: { value: k * 3.7 }, uK: { value: k === 0 ? 0.62 : 0.5 } }, vertexShader: fireVS, fragmentShader: fireFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
      const g = new THREE.PlaneGeometry(wd, hgt); g.translate(0, hgt / 2, 0);
      const m = new THREE.Mesh(g, fm); m.position.set(r * Math.cos(a), y0, r * Math.sin(a)); m.rotation.y = -a + PI / 2 + 0.4 * Math.sin(k * 1.7); m.renderOrder = 3; fire.add(m); flames.push(m); });
    // a second plane crossed with each (reads from every side)
    flames.slice().forEach(f => { const c = f.clone(); c.material = f.material.clone(); c.material.uniforms.uSeed.value += 11; c.rotation.y += PI / 2; fire.add(c); flames.push(c); });
    // embers: sparks rising and drifting (pure in t)
    const NE = 80, ePos = new Float32Array(NE * 3); const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
    const em = new THREE.Points(eg, new THREE.PointsMaterial({ color: 0xffb050, size: 0.09, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); fire.add(em);
    const eR = rng(301); const ED = [...Array(NE)].map(() => ({ a: eR() * PI * 2, r: eR() * 1.0, sp: 1.2 + eR() * 1.6, ph: eR() * 10, dr: 0.4 + eR() * 0.8 }));
    // smoke: soft dark puffs rising (transparent sprites, pure in t)
    const smT = E.canvasTex(128, 128, (gx, w, h) => { const rg = gx.createRadialGradient(64, 64, 4, 64, 64, 62); rg.addColorStop(0, 'rgba(70,70,80,0.55)'); rg.addColorStop(1, 'rgba(70,70,80,0)'); gx.fillStyle = rg; gx.fillRect(0, 0, w, h); });
    const puffs = [...Array(10)].map((_, k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smT, transparent: true, depthWrite: false, fog: true })); fire.add(s); return s; });
    SET.fire22 = (t, on = 1) => { fire.visible = on > 0.01; if (bf) bf.visible = true; fireL.intensity = on * (140 + 40 * Math.sin(t * 9.1) + 25 * Math.sin(t * 23.7 + 1) + 15 * Math.sin(t * 5.3 + 2)); fireL.position.copy(P).add(v3(0.3 * Math.sin(t * 3.1), 3.2, 0.3 * Math.cos(t * 2.3)));
      for (const f of flames) f.material.uniforms.uT.value = t;
      for (let i = 0; i < NE; i++) { const D = ED[i], life = 2.4, u = ((t * D.sp / 2.4 + D.ph) % 1 + 1) % 1, y = 0.8 + u * 7.5;
        ePos[i * 3] = Math.cos(D.a + u * D.dr) * (D.r + u * 0.8); ePos[i * 3 + 1] = y * (on > 0 ? 1 : -10); ePos[i * 3 + 2] = Math.sin(D.a + u * D.dr) * (D.r + u * 0.8); void life; }
      eg.attributes.position.needsUpdate = true;
      puffs.forEach((s, k) => { const u = ((t * 0.12 + k / puffs.length) % 1 + 1) % 1; s.position.set(0.6 * Math.sin(k * 2.3) + u * 2.5, 6 + u * 12, 0.6 * Math.cos(k * 1.7) - u * 1.2); s.scale.setScalar(2 + u * 6); s.material.opacity = 0.6 * Math.sin(u * PI) * on; }); };
    RESET.push(() => { fire.visible = false; fireL.intensity = 0; });
    SET.MAP.Bonfire22 = P.clone();
    if (bf) home(bf, false);
  }

  // ================================================================================================ PROPS the world owns (hidden until an act shows them)
  { const bread = put('t22_bread', tn(0, -50, 0), 0, 1); T22.bread = bread; if (bread) { bread.name = 'bread22'; home(bread, false); }
    const flyM = new THREE.MeshBasicMaterial({ color: 0x101010 }), wingM = new THREE.MeshBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    const flies = new THREE.Group(); flies.name = 'flies22'; world.add(flies); T22.flies = flies; home(flies, false);
    for (let i = 0; i < 6; i++) { const f = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), flyM); b.scale.set(1.4, 1, 1); f.add(b);
      for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.012), wingM); w.position.set(0, 0.008, s * 0.01); w.rotation.x = PI / 2; f.add(w); } flies.add(f); }
    SET.flies22 = (obj, t) => { if (!obj) return; obj.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(obj).getCenter(v3()); flies.visible = true; flies.position.copy(c);
      flies.children.forEach((f, i) => { const a = t * (2.2 + i * 0.37) + i * 1.9, r = 0.16 + 0.06 * Math.sin(t * 1.3 + i); f.position.set(Math.cos(a) * r, 0.1 + 0.07 * Math.sin(t * 3.1 + i * 2), Math.sin(a) * r * 0.8); f.rotation.y = -a;
        f.children[1].rotation.z = 0.6 * Math.sin(t * 90 + i); f.children[2].rotation.z = -0.6 * Math.sin(t * 90 + i); }); };
    const box = put('t22_deskbox', tn(0, -50, 0), 0, 1); T22.deskbox = box; if (box) { box.name = 'deskbox22'; home(box, false);
      // fix list (sets): the GLB note read "CLEAH YOUR DESK" from the low L14 lens: its top line ran up to the box rim, under the
      // folded-out front flap, and the R's leg was cut. The note quad is widened / shortened (1.12 x 0.8: 0.45 x 0.25 m of the 0.56 x 0.3 box
      // front) and lowered (top 3 cm under the rim), with a clean canvas note (Cap 900, letter-spaced, every line fitted to 86 % of the width).
      const noteT = E.canvasTex(512, 362, (gx, w, h) => { gx.fillStyle = '#fbfaf4'; gx.fillRect(0, 0, w, h); gx.strokeStyle = '#2a2a2e'; gx.lineWidth = 9; gx.strokeRect(10, 10, w - 20, h - 20);
        gx.save(); gx.translate(w / 2, h / 2); gx.rotate(-2 * PI / 180); gx.fillStyle = '#141418'; gx.textAlign = 'center'; gx.textBaseline = 'middle';
        if ('letterSpacing' in gx) gx.letterSpacing = '6px';
        [['CLEAR', -0.3], ['YOUR', 0], ['DESK', 0.3]].forEach(([s, y]) => { gx.font = '900 96px Cap'; const mw = gx.measureText(s).width, k = Math.min(1, w * 0.86 / mw); gx.font = `900 ${Math.floor(96 * k)}px Cap`; gx.fillText(s, 0, y * h); });
        gx.restore(); });
      noteT.flipY = false;   // glTF UVs (v 0 = image top)
      box.traverse(n => { if (!n.isMesh || !n.material || n.material.name !== 'DeskNote22') return;
        n.material = n.material.clone(); n.material.map = noteT; n.material.needsUpdate = true;
        const gm = n.geometry.clone(); gm.computeBoundingBox(); const bb = gm.boundingBox, c = bb.getCenter(v3()), s = bb.getSize(v3());
        const ax = s.x < s.z ? 'x' : 'z';   // the thin axis (the note's normal); width = the other horizontal axis, height = y
        const P = gm.attributes.position; const yTop = 0.268, hNew = s.y * 0.8, cy = yTop - hNew / 2;
        for (let i = 0; i < P.count; i++) { const wk = ax === 'z' ? 'X' : 'Z'; P['set' + wk](i, c[wk.toLowerCase()] + (P['get' + wk](i) - c[wk.toLowerCase()]) * 1.12); P.setY(i, cy + (P.getY(i) - c.y) * 0.8); }
        P.needsUpdate = true; gm.computeBoundingBox(); gm.computeBoundingSphere(); n.geometry = gm; T22.deskNote = { ax, w: +(s[ax === 'z' ? 'x' : 'z'] * 1.12).toFixed(3), h: +hNew.toFixed(3), top: yTop }; }); }
  }

  // ================================================================================================ GLASS SHATTER (deterministic)
  const shardPools = {};
  const shardM = new THREE.MeshStandardMaterial({ color: 0xd6e6ff, roughness: 0.04, metalness: 0.35, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false, emissive: 0x30405a, emissiveIntensity: 0.4 });
  const stickM = M(0xf2efe6, { roughness: 0.7 });
  SET.shatter22 = (id, F, t, t0, o = {}) => { const N = o.n ?? 46, dir = o.dir ?? 1, sc = o.scale ?? 1;
    let P = shardPools[id]; if (!P) { const g = new THREE.Group(); g.name = 'shards22_' + id; world.add(g); const r = rng(1000 + id.length * 97 + id.charCodeAt(0));
      const items = [];
      for (let i = 0; i < N; i++) { const s = (0.05 + r() * 0.16) * sc; const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute([-s / 2, -s / 3, 0, s / 2, -s / 2 * r(), 0, (r() - 0.5) * s, s * 0.6, 0], 3)); gm.computeVertexNormals();
        const m = new THREE.Mesh(gm, shardM); m.renderOrder = 3; g.add(m); items.push({ m, u: r() - 0.5, v: r() - 0.5, sp: 2.5 + r() * 4.5, lat: (r() - 0.5) * 2.2, upv: 0.5 + r() * 2.2, ax: v3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), w: 6 + r() * 14 }); }
      for (let i = 0; i < 5; i++) { const m = rb(0.04 * sc, (0.3 + r() * 0.4) * sc, 0.04 * sc, stickM, 0.01); g.add(m); items.push({ m, u: r() - 0.5, v: r() - 0.5, sp: 2 + r() * 2.5, lat: (r() - 0.5) * 1.6, upv: 0.8 + r() * 1.5, ax: v3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), w: 4 + r() * 6 }); }
      P = shardPools[id] = { g, items }; home(g, false); }
    const dt = t - t0; P.g.visible = dt >= 0; if (dt < 0) return P;
    const G = 9.8, fy = (F.floorY ?? -1e9) + 0.006, outD = F.out.clone().multiplyScalar(dir);
    for (const it of P.items) { const p0 = F.c.clone().addScaledVector(F.right, it.u * F.w).addScaledVector(F.up, it.v * F.h);
      const vel = outD.clone().multiplyScalar(it.sp).addScaledVector(F.right, it.lat).addScaledVector(F.up, it.upv);
      // time of floor impact (analytic), then rest there flat
      const a = -G / 2, b = vel.y, c = p0.y - fy; const disc = b * b - 4 * a * c; const tImp = disc > 0 ? (-b - Math.sqrt(disc)) / (2 * a) : 1e9; const te = Math.min(dt, Math.max(0, tImp));
      it.m.position.copy(p0).addScaledVector(vel, te); it.m.position.y += -G / 2 * te * te;
      if (dt >= tImp) { it.m.position.y = fy; it.m.quaternion.setFromEuler(new THREE.Euler(-PI / 2, it.w, 0)); }
      else it.m.quaternion.setFromAxisAngle(it.ax, it.w * te); }
    return P; };
  SET.bedWin22 = key => { const RM = T22.rooms[key || 'fam']; return { ...RM.win, c: RM.win.c.clone(), floorY: RM.O.y }; };

  // ================================================================================================ LOOK MIX + misc
  SET.lookMix22 = (a, b, w, focus) => { E.look(a, focus); if (!(w > 0)) return; const A = E.LOOKS[a], Bk = E.LOOKS[b]; if (!Bk) return; const k = Math.min(1, w);
    const ca = new THREE.Color(A.sun[0]), cb = new THREE.Color(Bk.sun[0]); E.sun.color.copy(ca.lerp(cb, k)); E.sun.intensity = A.sun[1] + (Bk.sun[1] - A.sun[1]) * k;
    const da = A.sun[2].clone().normalize(), db = Bk.sun[2].clone().normalize(); E.sun.position.copy(focus).add(da.lerp(db, k).normalize().multiplyScalar(80));
    E.hemi.color.copy(new THREE.Color(A.hemi[0]).lerp(new THREE.Color(Bk.hemi[0]), k)); E.hemi.groundColor.copy(new THREE.Color(A.hemi[1]).lerp(new THREE.Color(Bk.hemi[1]), k)); E.hemi.intensity = A.hemi[2] + (Bk.hemi[2] - A.hemi[2]) * k;
    E.renderer.toneMappingExposure = A.exp + (Bk.exp - A.exp) * k;
    if (E.scene.fog) E.scene.fog.color.copy(new THREE.Color(A.fog[0]).lerp(new THREE.Color(Bk.fog[0]), k)); };

  // the flight path (21-30): from just outside the family window up over the rooftops, over the square, down onto the awning
  const fw = SET.win22(T22.keys.family, 'L'); SET.MAP.FamWin22 = fw ? fw.win.clone() : tn(-12.4, 4.0, 63.6); T22.famWinBox = fw ? fw.box : null;
  const aw = SET.MAP.Awning22 ? SET.MAP.Awning22.clone().sub(T0) : v3(25.5, 4.45, -5.1);
  const fs = SET.MAP.FamWin22.clone().sub(T0).add(v3(1.0, 0.2, 0));
  const FP = [tn(fs.x, fs.y, fs.z), tn(-9, 18, 54), tn(-5, 32, 34), tn(0, 35, 12), tn(14, 30, -2), tn(aw.x - 2.5, aw.y + 9.5, aw.z), tn(aw.x, aw.y + 0.02, aw.z)];
  const curve = new THREE.CatmullRomCurve3(FP, false, 'centripetal'); SET.flight22 = u => curve.getPointAt(Math.min(1, Math.max(0, u)));

  // ================================================================================================ PER-FRAME DEFAULTS
  SET.worldReset22 = () => { for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
    for (const k in WS) delete WS[k];
    for (const R of Object.values(T22.H)) for (const side of Object.keys(R.rooms)) applyWin(R, side, {});
    for (const f of RESET) f(); };
  { const prev = SET.qaReset22; SET.qaReset22 = (...a) => { if (prev) prev(...a); SET.worldReset22(); }; }
  if (SET.groundSafe22) SET.groundSafe22(T22.floors.filter(f => /grass|cobble|walk/.test(f.name)), [T22.stone, T22.crate, T22.bonfire].filter(Boolean));
  if (SET.desatWorld) SET.desatWorld();
  SET.worldReset22();
  return T22;
}
