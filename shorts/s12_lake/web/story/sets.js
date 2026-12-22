// s12 "You Go, I Go" (video #12, Lake Night): the world (sets, lights, looks, materials) and the cast.
// RULE: every model is a LAKE (video #1) asset (assets/*.glb -> lake/assets), dressed the way lake #1 dressed it. New models: only
// the two tiny props of src/models/s12_props.py (c12_crayon, c12_slip). Docs: docs/ASSETS.md, docs/STAGING.md, docs/SETS_12.md.
// The cast() section belongs to the cast owner (notes to it: docs/CAST_NOTES.md).
//
// SETS (world coordinates; all spots are in SET.MAP, all fixed numbers below are the ones STAGING.md uses):
//   A  the town square at night (and by day): SQ (0, 0, 9), cobbles r 10; the picnic table + bt_name_bowl at SQ + (0, 0, 4.5)
//      (bowl base = MAP.bowl); the town hall x1.6 behind it (z 24); the square clock; 3 lantern strings on banner poles; 6 street
//      lamps; stalls; houses round it; the street to the lake (z -3.5).
//   B  the kitchen: bt_kitchen at KIT (400, 0, 0) (its window view repainted to night), the birthday (ho_party balloons + the
//      cake on the table, SET.birthday(on)), the LAKE NIGHT poster on the wall; SET.MAP.kit.{SeatDaniel, ...} = its seat nodes.
//   C  the bedroom: bt_bedroom at BED (460, 0, 0); SET.MAP.bed.{BedDanielEdge, ...}.
//   D  the dock (dock.glb at (0, 0, -11), deck top 0.45, deck z -7.5..-14.6), torches along the shore + two on the dock end, the
//      lifebuoy, bell post, reeds, rocks; the town stands on the grass at MAP.shoreRow (z -7.6).
//   E  the lake: engine makeWater (lake #1's Reflector water, night palette lifted) centre LAKE (0, 0, -45) r 32; the boat at BP.
//   F  the far shore: pines / oaks / birches all round the lake, hills on the sky.
//
// Handles on E.SET (props are HOME-restored: every frame they go back to their home pose + visibility, the acts move them):
//   SET.boat, SET.boatAt(pos, ry, roll, pitch)  fs_rowboat x1.8 (built-in oars hidden, back seat raised 9 cm), home = BP, ry 0
//   SET.B(x, y, z)          boat-local (unscaled fs_rowboat units, bow +X) -> world, with the boat's current pose (roll included)
//   SET.BOAT                boat-local constants: FLOOR 0.05, MID 0.30 (x -0.07), BACK 0.35 (x -1.2, raised), S 1.8
//   SET.monster(o)          the eye + jaws rig (hidden unless called): o = { rise, jaws, open, squint, blink, slide, sink, fill }
//   SET.prop.{lantern0..3, oar, glasses, crayon, slip}   hidden props (bt_lantern glow-fixed, bt_oar, bt_glasses, c12_crayon, c12_slip)
//   SET.slipText(word)      the readable slip's face: 'Daniel' (purple crayon), 'Nobody', or '' (blank)
//   SET.pile(n, x, y, z, ry) the slip pile (36 slips, flat, jittered): the first n shown, stacked at (x, y, z)
//   SET.bowlFill(on)        the bowl's paper mass (on by default); off = an empty bowl (#40-41: one slip inside, SET.prop.slip)
//   SET.hold(ob, id, arm, along, rx, at)  a prop in a palm (arm-local studs along the arm, default 1.9): its Grip (or the local
//                           point `at`) lands in the palm; lanterns hang upright from the handle; the oar: at = v3(0, 1.0, 0)
//   SET.slipAt(pos, target, word, s)  the readable slip turned to `target` (camera / crowd), text upright
//   SET.lantern(i, pos, k)  one of 6 warm point lights (faces at night); off again every frame
//   SET.pool(i, x, z, r, k) one of 8 warm additive pools on the water / ground (the lantern light on the black lake)
//   SET.townLight(k)        #36: the town's raised lanterns washing across the water onto the eye (0..1)
//   SET.lakeLanterns(k)     #42 (and #36): 43 lanterns round the far / side shores (k = how many of them, 0..1)
//   SET.clockAt(h, m)       the square clock's hands (default 11:52); (12, 0) for #2 / #19
//   SET.birthday(on)        the kitchen birthday dressing (#5): balloons + the cake with candles on the table
//   SET.ring(x, z, t0, k), SET.bubbles(x, z, t0, dur, r), SET.churn(x, z, t0, dur, r)   ring ripples / bubbles / both
//   SET.miaPJ(on), SET.desatWorld(k)   (r8 helpers kept)
export const CAM = { fov: 85 };
export const LAKE = [0, 0, -45], LR = 32;              // the lake: centre / radius (the near shore is at z -13 on x 0)
export const SQ = [0, 0, 9];                           // the town square (cobbles r 10)
export const KIT = [400, 0, 0], BED = [460, 0, 0];     // the interiors, far from the town
export const BP = [0, 0, -40];                         // the boat on the lake (bow +X)
export const EP = [0.4, 0, -50.5];                     // the eye's spot (it looks +Z at the boat)
export const BS = 1.8;                                 // fs_rowboat scale (6.55 x 1.64 x 2.54)
// every lake asset the story uses (+ the two new props)
export const ASSETS = [
  // town (lake #1)
  'house_a', 'house_b', 'house_c', 'house_d', 'townhall', 'cl_square_clock', 'st_lamp_classic', 'st_bench_park', 'st_picket_fence',
  'st_trashcan', 'st_crates', 'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall', 'nt_bush_round', 'nt_reeds', 'nt_rocks_shore', 'nt_log',
  'nt_lilypads', 'rock',
  // festival kit
  'fs_lantern_string', 'fs_banner_pole', 'fs_torch', 'fs_bell_post', 'fs_stall', 'fs_picnic_table', 'fs_rowboat', 'fs_lifebuoy_post',
  // waterfront + story props (all in lake/assets)
  'dock', 'bt_lantern', 'bt_name_bowl', 'bt_oar', 'bt_glasses', 'bt_monster_eye', 'bt_monster_jaws', 'bt_kitchen', 'bt_bedroom',
  'ho_party', 'cl_pie', 'in_poster',
  // NEW (src/models/s12_props.py): the purple crayon and the paper slip
  'c12_crayon', 'c12_slip'];
// cast: Daniel, Mia (av2_sophie), Mom, Dad, the mayor + a few townspeople (the acts may add more av_crowd_* to this list)
// (CAST owner) the townspeople c0..c27 = the lake's own crowd order (scene.js CROWD / crowdAv: neighbouring ids never look alike)
export const CROWD_N = 28;
const CROWD_ORDER = [4, 6, 22, 9, 15, 13, 19, 2, 11, 25, 7, 28, 16, 31, 10, 34, 0, 21, 12, 29, 3, 24, 14, 40, 5, 33, 8, 41];
export const RBX_ASSETS = ['av2_daniel', 'av2_sophie', 'av2_mom', 'av2_dad', 'av2_mayor',
  ...CROWD_ORDER.slice(0, CROWD_N).map(n => 'av_crowd_' + String(n).padStart(2, '0'))];

// ===================================================================================================== LOOKS
// lakeNight = lake #1's night (moonlit deep-blue sky, blue fog, warm lanterns / windows / torches), LIFTED for the >= 65 mean-luma
// bar: its own sky 'night12' (the lake's night sky painted a step brighter: royal blue toward the horizon, moonlit cloud rims),
// the water palette 'night12' (the lake's night water, lighter body + stronger moon glints), more hemisphere fill and exposure.
// kitNight / bedNight: the r8 interior factories with the room lamps warm. lakeDay = lake #1's golden day.
const BLOOM_R8 = [0.52, 4.0, 0.28];
const NIGHT = o => ({ sky: 'night12', fog: [0x000000, 200, 600], night: true, indoor: true, water: 0xb0bccc,
  hemi: [0xa2aecb, 0x4e4c56, 1.12], sun: [0xd2d9ec, 2.9, [-0.12, 1.0, -0.8]], exp: 1.28, env: [0xa4b0cc, 0x5c6476, 0x28292e, 0.52],
  sat: 0.95, con: 0.97, bri: 1.03, bloom: BLOOM_R8, ...o });
const WARM = o => ({ sky: 'dusk', fog: [0x000000, 200, 600], night: false, indoor: true, water: 0x7a7080,
  hemi: [0xc0d8f8, 0x7a746e, 1.0], sun: [0xffe8d8, 2.6, [0.25, 0.21, -1]], exp: 1.1, env: [0xc4d6f2, 0xd0ccc6, 0x62605a, 0.5],
  sat: 0.92, con: 0.98, bri: 1.02, bloom: BLOOM_R8, ...o });
const DAY = o => ({ sky: 'day', fog: [0x000000, 200, 600], night: false, indoor: true, water: 0x8fa3a8,
  hemi: [0xe6eeff, 0x9a8e80, 1.0], sun: [0xfff2e2, 2.8, [0.4, 0.75, -1]], exp: 0.96, env: [0xdfe8ff, 0xe4e0da, 0x86807a, 0.55],
  sat: 1.05, con: 0.98, bri: 1.02, bloom: BLOOM_R8, ...o });
const WL_NIGHT12 = { deep: 0x0c2c66, shallow: 0x1f5096, foam: 0x9ab0d0, glint: 2.2, fmin: 0.7, fmax: 1 };
export const LOOKS = {
  // outdoors, the lake town at night (lake #1 'night' + the lift)
  lakeNight: { sky: 'night12', fog: [0x14285e, 40, 210], hemi: [0x6f90e8, 0x2a2840, 1.35], sun: [0xa8c0ff, 2.8, [-30, 50, -40]], exp: 1.3,
    night: true, water: 0xb8c6dc, waterLook: WL_NIGHT12, env: [0x8aa6ec, 0x3e5498, 0x22243a, 0.5], sat: 1.12, con: 1.1, bri: 1.05, amb: 'night' },
  lakeDay: { sky: 'day', fog: [0xeccaa0, 60, 290], hemi: [0xb8d2ff, 0x8a6a48, 1.0], sun: [0xffc58a, 3.9, [40, 22, 30]], exp: 1.02,
    night: false, water: 0x9fb0b4, wl: 'day', env: [0xdfe8ff, 0xe4e0da, 0x86807a, 0.35], amb: 'day' },
  lakeDusk: { sky: 'dusk', fog: [0x7a5260, 40, 200], hemi: [0xb0a0e0, 0x4a2c30, 0.85], sun: [0xffa874, 2.2, [-50, 13, -40]], exp: 1.1,
    night: false, water: 0x7a7080, wl: 'dusk', env: [0xc4b6e2, 0x9a7a80, 0x4a3a3e, 0.4], amb: 'dusk' },
  // interiors: the moon through the window (key) + the room lamp (engine prac, from the nearest in-room LampGlass) + SET.lantern
  kitNight: NIGHT({ sun: [0xc6d0ea, 1.6, [0.6, 1.0, 0.9]], hemi: [0xb8b0b4, 0x4a3c36, 0.8], exp: 1.2, env: [0xa4b0cc, 0x5c6476, 0x28292e, 0.38], amb: 'room_night' }),
  bedNight: NIGHT({ sun: [0xc6d0ea, 2.0, [0.25, 1.0, -1]], hemi: [0xa2aecb, 0x4e4c56, 0.85], exp: 1.2, env: [0xa4b0cc, 0x5c6476, 0x28292e, 0.4], amb: 'room_night' }),
  kitEvening: WARM({ amb: 'room_day' }),
  roomDay: DAY({ amb: 'room_day' }),
};
for (const L of Object.values(LOOKS)) { const d = L.sun[2]; L.sun[2] = { x: d[0], y: d[1], z: d[2] }; }

const HOME = [];                                  // props reset() puts back every frame (pose + visibility)
function home(o, vis) { if (!o) return o; HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; }
let ST = null;                                    // module state (built in build())

export function build(E) {
  const { THREE, PI, v3, world, place, P, FRAMES, SET, setGround, tex, makeWater, makeShore, canvasTex } = E;
  setGround(() => 0);
  for (const L of Object.values(LOOKS)) if (!L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z);
  for (const L of Object.values(LOOKS)) if (!L.waterLook) L.waterLook = E.WATER_LOOKS[L.wl || (L.night ? 'night' : 'day')];
  // the lifted night sky (lake #1's 'night' recipe, a step brighter so the wide lake frames clear mean luma 65)
  E.SKIES.night12 = E.paintSky({ seed: 37, sunAt: E.MOON_AT, below: '#1a2c66', haze: 'rgba(50,84,170,0.8)', stars: 1600,
    grad: [[0, '#040b24'], [0.4, '#0b1d52'], [0.75, '#173a8c'], [1, '#2d56b0']],
    glow: [[380, 'rgba(90,130,230,0.45)'], [95, 'rgba(190,210,255,0.6)']],
    clouds: { n: 14, shade: 'rgba(6,10,30,0.92)', body: 'rgba(16,28,70,0.88)', rim: 'rgba(90,120,200,0.65)', alpha: 0.75 },
    hills: [['rgba(14,26,66,0.9)', 24, 22, 3], ['rgba(8,14,40,0.95)', 14, 12, 7]] });
  FRAMES.KIT = v3(...KIT); FRAMES.BED = v3(...BED); FRAMES.SQ = v3(...SQ); FRAMES.LAKE = v3(...LAKE); FRAMES.BP = v3(...BP);
  ST = { E, rings: [], bub: [], lan: [], pools: [], pj: false, mon: null, town: 0, lakeL: 0 };
  const MAP = SET.MAP = {};
  const has = n => !!E.G[n];
  const Ph = (n, x, z, ry = 0, s = 1, o = {}) => (has(n) ? home(P(n, x, z, ry, s, o)) : null);
  const topOf = o => new THREE.Box3().setFromObject(o).max.y;
  const nodeW = (o, n) => { o.updateMatrixWorld(true); const x = o.getObjectByName(n); return x ? x.getWorldPosition(v3()) : null; };
  // glow fixes (the boat-story materials 'Glow*' are not matched by the engine's GLOWS rule): emissive = colour, on the SOURCE
  // GLB so every copy glows (lantern glass, the eye's sclera, the bedroom's moon / stars through the window)
  for (const n of ['bt_lantern', 'bt_monster_eye', 'bt_bedroom']) if (has(n)) E.G[n].scene.traverse(m => {
    if (m.isMesh && /^Glow/.test(m.material.name || '') && !m.material.userData.glow12) { m.material.userData.glow12 = 1;
      m.material.emissive.copy(m.material.color); m.material.emissiveIntensity = /Eye/.test(m.material.name) ? 0.9 : 1.5; } });

  // ================================================================ E / F: the lake, its shore, the far shore
  const lk = v3(...LAKE);
  { const sh = new THREE.Shape(); sh.moveTo(-260, -260); sh.lineTo(260, -260); sh.lineTo(260, 260); sh.lineTo(-260, 260);
    const hole = new THREE.Path(); hole.absarc(lk.x, -lk.z, LR + 0.6, 0, 2 * PI, true); sh.holes.push(hole);
    const g = new THREE.Mesh(new THREE.ShapeGeometry(sh, 96), new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', 0.12, 0.12), color: 0x9fbf78, roughness: 1 }));
    g.rotation.x = -PI / 2; g.receiveShadow = true; world.add(g); }
  world.add(makeShore(lk, LR));
  SET.water = makeWater({ center: lk, radius: LR, name: 'lake' });
  MAP.lake = lk.clone();
  // far shore (lake #1: a pine ring with birches / oaks breaking it up; rocks at the waterline; lily pads away from the action)
  const r = E.rng(12);
  for (let k = 0; k < 120; k++) { const a = k / 120 * 2 * PI + r() * 0.03, R = LR + 3.5 + r() * 14, x = lk.x + Math.sin(a) * R, z = lk.z + Math.cos(a) * R;
    if (z > -16 && Math.abs(x) < 26) continue;                         // keep the town shore open (the dock, the shore row)
    const kind = k % 7 === 0 ? 'nt_birch' : k % 5 === 0 ? 'nt_oak2' : k % 9 === 0 ? 'nt_oak' : 'nt_pine_tall';
    Ph(kind, x, z, r() * 6, 0.95 + r() * 0.4, { shadow: false }); }
  for (let k = 0; k < 16; k++) { const a = PI * 0.55 + k / 15 * PI * 0.9, x = lk.x + Math.sin(a) * (LR + 0.9), z = lk.z + Math.cos(a) * (LR + 0.9);
    Ph('nt_rocks_shore', x, z, r() * 6, 0.7 + r() * 0.5, { shadow: false }); }
  for (const [x, z, ry] of [[-17, -58, 0.4], [16, -62, 2.1], [-24, -40, 1.2]]) { const lp = Ph('nt_lilypads', x, z, ry, 1.2, { y: 0.03 }); if (lp) { lp.userData.noRefl = true; E.tagged.push(lp); } }

  // ================================================================ D: the dock, torches, the town's shore
  SET.dock = has('dock') ? home(place('dock', v3(0, 0, -11.0), 0, 1, null, { shadow: true })) : null;
  MAP.deckY = 0.45; MAP.dock = v3(0, 0.45, -9.5); MAP.dockEnd = v3(0, 0.45, -14.2); MAP.shoreRow = v3(0, 0, -7.6);
  MAP.boatDock = v3(0.4, 0, -16.2);                                 // the boat moored across the dock end (ry 0), 0.3 off the end beam
  Ph('fs_lifebuoy_post', 2.1, -9.8, -0.35); Ph('fs_bell_post', -2.3, -7.0, PI / 2 + 0.08);
  Ph('st_crates', 0.75, -8.3, 0.3, 0.32, { y: 0.45 });
  // tiki torches along the shore (leaning a little, not evenly spaced: lake #1) + two on the dock end (faces on the deck)
  for (const [x, z, rz, rx] of [[-15.5, -6.8, 0.05, 0], [-10.5, -7.6, -0.06, 0.03], [-5.2, -8.4, 0.04, -0.05], [4.8, -8.6, -0.08, 0.02], [10.2, -7.7, 0.03, 0.06], [15.8, -6.9, -0.05, 0]]) Ph('fs_torch', x, z, rz * 7, 1, { rz, rx });
  for (const [x, z] of [[-1.0, -14.35], [1.0, -14.35]]) Ph('fs_torch', x, z, 0, 0.85, { y: 0.45 });
  for (const [x, z, ry, s] of [[-6.4, -11.6, 0.4, 1], [-5.6, -12.1, 2.2, 0.8], [6.4, -11.7, 1.4, 0.9], [7.1, -12.2, 3.0, 1.1], [-13.5, -10.9, 0.6, 1.0], [13.8, -10.6, 1.9, 1.0]]) Ph('nt_reeds', x, z, ry, s);
  Ph('nt_rocks_shore', 9.2, -12.0, 1.1, 0.8); Ph('nt_rocks_shore', -10.5, -11.8, 0.4, 0.9);
  Ph('st_bench_park', -8.5, -5.6, PI - 0.1); Ph('st_trashcan', -6.6, -5.4, 0.4); Ph('nt_log', -18.4, -6.4, 0.3, 0.9);
  // the street between the square and the lake (lake #1's asphalt road + kerbs), lamps along it
  { const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 4), new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 50, 1), color: 0x9a9690, roughness: 1 }));
    road.rotation.x = -PI / 2; road.position.set(0, 0.012, -3.5); road.receiveShadow = true; world.add(road);
    for (const z of [-6.1, -0.9]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(200, 0.16, 1.2), new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', 70, 0.5), color: 0xd8d2c8, roughness: 1 }));
      sw.position.set(0, 0.08, z); sw.receiveShadow = true; world.add(sw); } }
  for (const x of [-30, -18, 18, 30]) Ph('st_lamp_classic', x, -6.3, 0);
  MAP.street = v3(-24, 0, -3.5);                                    // where Mia runs to (#15): down the street, out of the light

  // ================================================================ A: the town square
  const sq = v3(...SQ);
  { const cob = new THREE.Mesh(new THREE.CircleGeometry(10.4, 96), new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 18, 18), color: 0xc8c0b4, roughness: 0.95 }));
    cob.rotation.x = -PI / 2; cob.position.set(sq.x, 0.02, sq.z); cob.receiveShadow = true; world.add(cob);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(5, 8), cob.material); path.rotation.x = -PI / 2; path.position.set(0, 0.018, -1.6); world.add(path);   // square -> street
    const path2 = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), cob.material); path2.rotation.x = -PI / 2; path2.position.set(0, 0.018, 20.2); world.add(path2); }  // -> town hall
  SET.townhall = has('townhall') ? home(place('townhall', v3(sq.x, 0, sq.z + 15), PI, 1.6, null, { shadow: true })) : null;
  SET.clock = Ph('cl_square_clock', sq.x + 7.4, sq.z + 6.2, -2.3, 1, { shadow: true });
  if (SET.clock) { const arm = SET.clock.getObjectByName('ArmRoot'); if (arm) arm.visible = false;            // (the claw-story arm)
    for (const n of ['Claw', 'ArmHub']) { const o = SET.clock.getObjectByName(n); if (o) o.visible = false; } }
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI + 0.5, x = sq.x + Math.sin(a) * 10.9, z = sq.z + Math.cos(a) * 10.9; Ph('st_lamp_classic', x, z, a + PI); }
  // three lantern strings over the square on banner poles (lake #1's festival: endpoints at local y 4, x +-5 sx; they sag)
  for (const [z, sx, y] of [[5.6, 1.26, 0.35], [10.6, 1.3, 0.55], [16.4, 1.22, 0.3]]) {
    Ph('fs_banner_pole', sq.x - 5 * sx - 0.1, z, 0.05); Ph('fs_banner_pole', sq.x + 5 * sx + 0.1, z, PI - 0.08);
    Ph('fs_lantern_string', sq.x, z, 0.0, 1, { sx, y }); }
  // the table with the name bowl (the mayor stands behind it, z > 13.5, facing the crowd)
  const table = Ph('fs_picnic_table', sq.x, sq.z + 4.5, 0, 1);
  const ty = table ? topOf(table) : 0.8;
  SET.bowl = has('bt_name_bowl') ? home(place('bt_name_bowl', v3(sq.x, ty, sq.z + 4.5), 0, 1, null, { shadow: true })) : null;
  MAP.square = sq.clone(); MAP.table = v3(sq.x, ty, sq.z + 4.5); MAP.bowl = v3(sq.x, ty, sq.z + 4.5);
  if (SET.bowl) SET.bowl.traverse(n => { if (!n.isMesh) return; const k = E.windowMats.indexOf(n.material);   // BowlGlass is glass, not a lamp:
    if (k >= 0) { E.windowMats.splice(k, 1); n.material.emissive && n.material.emissive.set(0x000000); } });    // no night glow
  ST.bowlPaper = []; if (SET.bowl) SET.bowl.traverse(n => { if (n.isMesh && /^Paper/.test(n.material.name)) ST.bowlPaper.push(home(n)); });
  if (SET.bowl) { const st = SET.bowl.getObjectByName('SlipTop'); MAP.slipTop = st ? st.getWorldPosition(v3()) : v3(sq.x, ty + 0.75, sq.z + 4.5); }
  // stalls at the edge (counters facing the middle), benches, crates
  Ph('fs_stall', sq.x - 9.4, sq.z + 9.6, PI * 0.78); Ph('fs_stall', sq.x + 9.6, sq.z + 9.2, -PI * 0.78); Ph('fs_stall', sq.x - 10.0, sq.z - 1.0, PI * 0.3);
  Ph('st_crates', sq.x - 11.4, sq.z + 7.6, 0.4, 0.5); Ph('st_crates', sq.x + 11.6, sq.z + 7.0, 1.2, 0.45); Ph('st_trashcan', sq.x + 8.6, sq.z - 2.6, 0.2);
  Ph('st_bench_park', sq.x - 7.9, sq.z + 3.2, PI / 2); Ph('st_bench_park', sq.x + 8.0, sq.z + 1.2, -PI / 2);
  // houses round the square and along the street (lake #1 houses: front on +Z, turned to face the square / the lake)
  const PAL = [{ Wall: 0xfff4ea }, { Wall: 0xf6ffee }, { Wall: 0xf2f8ff }, {}, { Wall: 0xffeedd }, { Wall: 0xfff0f0 }, { Wall: 0xfffaf0 }, { Wall: 0xf4fff4 }];
  [[-21, 22], [-13, 31], [13, 31], [21, 22], [-24, 8], [24, 8], [-38, 6], [38, 6], [-50, 6], [50, 6]].forEach(([x, z], k) => {
    const m = ['house_a', 'house_b', 'house_c', 'house_d'][k % 4];
    const ry = Math.abs(x) > 30 ? PI : Math.atan2(sq.x - x, sq.z - z);
    if (has(m)) home(place(m, v3(x, 0, z), ry, 1, PAL[k % PAL.length], { clone: true, shadow: true })); });
  for (let k = 0; k < 40; k++) { const a = k / 40 * 2 * PI + 0.11, R = 46 + (k % 4) * 9, x = Math.sin(a) * R, z = Math.cos(a) * R + 8;
    if (Math.hypot(x - lk.x, z - lk.z) < LR + 6) continue; Ph(['nt_oak', 'nt_pine_tall', 'nt_oak2', 'nt_birch'][k % 4], x, z, k * 1.3, 0.95 + (k % 3) * 0.12, { shadow: false }); }
  for (const [x, z, s] of [[-16, 14, 1], [16, 14, 1.1], [-30, 18, 0.9], [30, 18, 1], [-12, -1, 0.7], [12, -1.2, 0.75]]) Ph('nt_oak2', x, z, x, s, { shadow: false });
  for (const [x, z] of [[-6.6, 21], [6.6, 21], [-10.8, 3.4], [10.8, 3.0]]) Ph('nt_bush_round', x, z, x, 0.9);

  // ================================================================ B: the kitchen, C: the bedroom
  MAP.kit = {}; MAP.bed = {};
  if (has('bt_kitchen')) { SET.kitchen = home(place('bt_kitchen', v3(...KIT), 0, 1, null, { shadow: true }));
    for (const n of ['SeatDaniel', 'SeatMia', 'SeatMom', 'SeatDad', 'TableCentre', 'LampSpot', 'WindowSpot', 'DoorSpot', 'CounterSpot', 'StoveSpot', 'PlateSpot']) MAP.kit[n] = nodeW(SET.kitchen, n);
    // the window view (the boat story's harbour by day) repainted to the lake town at night: dark blue, lit windows warm
    SET.kitchen.traverse(n => { if (!n.isMesh || !/^View|^QuayCobble/.test(n.material.name)) return; const nm = n.material.name; n.material = n.material.clone();
      const c = n.material.color, k = /Sky/.test(nm) ? [0.16, 0.24, 0.5] : /Cloud/.test(nm) ? [0.22, 0.27, 0.42] : /Light/.test(nm) ? [1.4, 1.1, 0.6] : [0.22, 0.26, 0.4];
      c.setRGB(c.r * k[0], c.g * k[1], c.b * k[2]); if (/Sky/.test(nm)) c.setRGB(0.05, 0.09, 0.22); n.material.map = /Sky/.test(nm) ? null : n.material.map; n.material.needsUpdate = true; }); }
  if (has('bt_bedroom')) { SET.bedroom = home(place('bt_bedroom', v3(...BED), 0, 1, null, { shadow: true }));
    for (const n of ['BedDanielEdge', 'BedDanielLie', 'BedMiaLie', 'LampSpot', 'WindowSpot', 'DoorSpot', 'HallSpot']) MAP.bed[n] = nodeW(SET.bedroom, n); }
  // the birthday (#5): ho_party's balloons + the cake (candles lit) on the kitchen table, the LAKE NIGHT poster on the wall
  ST.party = [];
  if (has('ho_party') && MAP.kit.TableCentre) {
    const tc = MAP.kit.TableCentre;
    const src = place('ho_party', v3(0, -100, 0), 0, 1, null, { shadow: false }); src.updateMatrixWorld(true);
    const grab = (pred, pos, ry = 0, s = 1) => { const g = new THREE.Group(); world.add(g);
      src.traverse(n => { if (n.isMesh && pred(n)) { const m = n.clone(); m.matrixAutoUpdate = true; n.matrixWorld.decompose(m.position, m.quaternion, m.scale); m.position.y += 100; g.add(m); } });
      const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(v3()); g.children.forEach(m => { m.position.x -= c.x; m.position.z -= c.z; m.position.y -= bb.min.y; });
      g.position.copy(pos); g.rotation.y = ry; g.scale.setScalar(s); g.visible = false; ST.party.push(home(g, false)); return g; };
    ST.cakeSrc = src; ST.grab = grab;
    // the cake = ho_party's Icing + its 12 candles (wicks, flames); the balloons = its two floor bunches (Balloon_10..15)
    const nodeOf = n => (/^Balloon_\d+$/.test(n.name) ? n.name : n.parent && /^Balloon_\d+$/.test(n.parent.name) ? n.parent.name : '');
    const isCake = n => /^(Icing|CandlePink|CandleBlue|CandleYellow|Wick|Glow)$/.test(n.material.name);
    const bunch = ids => n => ids.includes(nodeOf(n));
    grab(isCake, v3(tc.x - 0.5, tc.y, tc.z + 0.05), 0, 0.8);
    grab(bunch(['Balloon_10', 'Balloon_11', 'Balloon_12']), v3(KIT[0] - 4.5, 0, KIT[2] + 2.9), 0.6, 1.6);
    grab(bunch(['Balloon_13', 'Balloon_14', 'Balloon_15']), v3(KIT[0] + 4.4, 0, KIT[2] - 3.2), 2.2, 1.6);
    src.visible = false; src.position.y = -100; }
  if (has('in_poster')) { const p = place('in_poster', v3(KIT[0] + 1.6, 1.85, KIT[2] - 4.32), 0, 1.15, null, { shadow: false });
    p.traverse(n => { if (n.isMesh && n.material.name === 'PosterArt') { n.material = E.poster(['LAKE NIGHT', 'MIDNIGHT', 'NOBODY LOOKS'], '#2a3c8a');
      const t = n.material.map; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; t.needsUpdate = true; } });   // (in_poster's UVs are mirrored)
    SET.poster = home(p); MAP.kit.Poster = p.position.clone(); }
  if (has('cl_pie') && MAP.kit.TableCentre) { const tc = MAP.kit.TableCentre; ST.pie = home(place('cl_pie', v3(tc.x + 0.6, tc.y, tc.z - 0.1), 0.3, 1.2), false); ST.party.push(ST.pie); }
  SET.birthday = on => { for (const g of ST.party) g.visible = !!on; };

  // ================================================================ the boat (one boat: moored at the dock, or out on the lake)
  if (has('fs_rowboat')) { const b = place('fs_rowboat', v3(...BP), 0, BS, null, { shadow: true });
    b.traverse(n => { if (n.isMesh && n.material.name === 'Oar') n.visible = false; });
    // the stern seat raised 0.05 local (9 cm) so Mia fits under it (docs/ASSETS.md 2b): fs_rowboat's Thwart sub-mesh, x < -0.9, y > 0.15
    b.traverse(n => { if (!n.isMesh || n.material.name !== 'Thwart') return; n.geometry = n.geometry.clone(); const Pp = n.geometry.attributes.position;
      for (let k = 0; k < Pp.count; k++) if (Pp.getX(k) < -0.9 && Pp.getY(k) > 0.15) Pp.setY(k, Pp.getY(k) + 0.05);
      Pp.needsUpdate = true; n.geometry.computeBoundingBox(); n.geometry.computeBoundingSphere(); });
    SET.boat = home(b); }
  MAP.BP = v3(...BP); MAP.EP = v3(...EP);
  SET.BOAT = { S: BS, FLOOR: 0.05, MID: 0.30, MIDX: -0.07, BACK: 0.35, BACKX: -1.2, GUNWALE: 0.6 };
  SET.boatAt = (p, ry = 0, roll = 0, pitch = 0) => { const b = SET.boat; if (!b) return; b.position.copy(p); b.rotation.set(roll, ry, pitch, 'YXZ'); b.updateMatrixWorld(true); };
  SET.B = (x, y, z) => { const b = SET.boat; b.updateMatrixWorld(true); return b.localToWorld(v3(x, y, z)); };

  // ================================================================ hand props (hidden by default; the acts show + place them)
  SET.prop = {};
  const prop = (k, name, s = 1) => { if (!has(name)) return null; const o = place(name, v3(0, -50, 0), 0, s, null, { shadow: true }); o.visible = false; SET.prop[k] = home(o, false); return o; };
  for (let k = 0; k < 4; k++) prop('lantern' + k, 'bt_lantern');
  prop('oar', 'bt_oar'); prop('glasses', 'bt_glasses'); prop('crayon', 'c12_crayon'); prop('slip', 'c12_slip', 1.6);
  prop('crayon2', 'c12_crayon');   // a second crayon (Mia's, while the first one lies in the boat)
  // the readable slip: big purple-crayon letters on the face (the bend of c12_slip keeps it from looking like a card)
  ST.slipTex = {}; const slipFace = w => ST.slipTex[w] || (ST.slipTex[w] = canvasTex(512, 280, (g, W, H) => {
    g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(120,140,200,0.35)'; g.lineWidth = 2;
    for (let y = 60; y < H; y += 52) { g.beginPath(); g.moveTo(14, y); g.lineTo(W - 14, y); g.stroke(); }
    if (!w) return; g.save(); g.translate(W / 2, H / 2 + 8); g.rotate(-0.05);
    const T = w.toUpperCase(); g.font = '900 128px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const k = Math.min(1, W * 0.84 / g.measureText(T).width); g.scale(k, k);                       // the word always fits the slip
    g.strokeStyle = '#5b22a8'; g.lineWidth = 9; g.strokeText(T, 0, 0); g.fillStyle = '#7a3ed0'; g.fillText(T, 0, 0);
    g.globalAlpha = 0.35; g.fillStyle = '#f6f1e2'; for (let k = 0; k < 160; k++) g.fillRect(-W / 2 + (k * 97) % W, -60 + (k * 53) % 120, 3, 1.5);   // wax grain
    g.restore(); }));
  ST.slipMeshes = []; if (SET.prop.slip) SET.prop.slip.traverse(n => { if (n.isMesh && n.material.name === 'SlipFace') { n.material = n.material.clone(); n.material.color.set(0xffffff); ST.slipMeshes.push(n); } });
  SET.slipText = w => { w = w || ''; if (ST.slipWord === w) return; ST.slipWord = w; const t = slipFace(w); for (const n of ST.slipMeshes) { n.material.map = t; n.material.needsUpdate = true; } };
  SET.slipText('Daniel');
  // the slip pile: 36 small slips with "Daniel" in pencil (Daniel's) or purple crayon (Mia's), flat, jittered
  if (has('c12_slip')) {
    const pencil = canvasTex(256, 140, (g, W, H) => { g.fillStyle = '#f4efe0'; g.fillRect(0, 0, W, H); g.font = '700 54px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4a4a52'; g.fillText('Daniel', W / 2, H / 2 + 4); });
    const purple = canvasTex(256, 140, (g, W, H) => { g.fillStyle = '#f4efe0'; g.fillRect(0, 0, W, H); g.font = '900 60px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a3ed0'; g.fillText('DANIEL', W / 2, H / 2 + 4); });
    const src = E.G.c12_slip.scene; ST.pile = []; const pg = new THREE.Group(); world.add(pg); SET.pileGroup = home(pg, false);
    const pr = E.rng(5);
    for (let k = 0; k < 36; k++) { const o = src.clone(true); o.traverse(n => { if (n.isMesh) { n.castShadow = false; n.receiveShadow = true; if (n.material.name === 'SlipFace') { n.material = n.material.clone(); n.material.color.set(0xffffff); n.material.map = k % 3 === 2 ? purple : pencil; } } });
      const lay = Math.floor(k / 6), j = k % 6;
      o.userData.rest = [(pr() - 0.5) * 0.5 + (j % 3 - 1) * 0.18, lay * 0.022 + 0.004, (pr() - 0.5) * 0.4 + (j < 3 ? -0.1 : 0.1), pr() * PI];
      pg.add(o); ST.pile.push(o); } }
  SET.pile = (n, x, y, z, ry = 0) => { const g = SET.pileGroup; if (!g) return; g.visible = n > 0; g.position.set(x, y, z); g.rotation.set(0, ry, 0);
    ST.pile.forEach((o, k) => { o.visible = k < n; const q = o.userData.rest; o.position.set(q[0], q[1], q[2]); o.rotation.set(0, q[3], 0); }); return ST.pile; };
  SET.bowlFill = on => { for (const n of ST.bowlPaper) n.visible = !!on; };
  // a prop in a palm: arm-local (0, -along, 0) (studs). Lanterns hang from their Grip, upright; anything else follows the arm.
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  // HUNT3 fix: the R6 arm mesh hangs offset from its joint (child at (+-0.5, -0.5, 0), 2 studs long: top at joint-local y +0.5,
  // the hand end at y -1.5, centred 0.5 studs OUTWARD). The old palm (0, -along, 0) sat 0.19 u inboard and 0.15 u past the hand,
  // so lanterns / crayons / slips floated beside the fist. `along` keeps its meaning: studs down the arm from its top (1.9 = in the fist).
  SET.handLocal = (j, along = 1.9) => { const m = j.children.find(c => c.isMesh) || j.children[0];
    return m ? v3(m.position.x, m.position.y + 1 - along, m.position.z) : v3(0, -along, 0); };
  SET.hold = (ob, id, arm = 'ArmR', along = 1.9, rx = 0, at = null) => { const ch = E.CH[id]; if (!ch || !ob) return; const j = ch.P[arm]; ch.g.updateMatrixWorld(true);
    const hp = j.localToWorld(SET.handLocal(j, along)); ob.visible = true;
    if (/lantern/i.test(ob.name) || ob.getObjectByName('GlowLantern')) { ob.quaternion.identity(); ob.position.set(hp.x, hp.y - 0.5 * ob.scale.y, hp.z); }
    else { j.getWorldQuaternion(ob.quaternion); ob.quaternion.multiply(_q.setFromEuler(_e.set(rx, 0, 0))); ob.position.copy(hp);
      const gr = ob.getObjectByName('Grip'); if (at || gr) { ob.updateMatrixWorld(true); const gw = at ? ob.localToWorld(at.clone()) : gr.getWorldPosition(v3());
        ob.position.add(hp.clone().sub(gw)); } }   // the Grip (or the object-local point `at`) lands in the palm
    ob.updateMatrixWorld(true); return hp; };
  // the readable slip held up to a viewer: its face turned to `target` (the camera / the crowd), text upright, `pos` = its centre
  SET.slipAt = (pos, target, word = 'Daniel', s = 1.6, roll = 0) => { const o = SET.prop.slip; if (!o) return; SET.slipText(word); o.visible = true; o.scale.setScalar(s);
    const n = target.clone().sub(pos).normalize(), x = v3(0, 1, 0).cross(n).normalize(), z = x.clone().cross(n);
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, z)); if (roll) o.rotateY(roll); o.position.copy(pos); o.updateMatrixWorld(true); return o; };

  // ================================================================ the monster rig (bt_monster_eye x2 + bt_monster_jaws x1.3)
  if (has('bt_monster_eye') && has('bt_monster_jaws')) {
    const eye = place('bt_monster_eye', v3(EP[0], -6, EP[2]), 0, 2.0, null, { shadow: true });
    const jaws = place('bt_monster_jaws', v3(EP[0], -6, EP[2] + 3.2), 0, 1.3, null, { shadow: true, rx: PI / 2 });
    const w = jaws.getObjectByName('Water'); if (w) w.visible = false;
    eye.visible = jaws.visible = false;
    const lid = eye.getObjectByName('LidTop'); const U = jaws.getObjectByName('JawUpper'), Lw = jaws.getObjectByName('JawLower');
    ST.mon = { eye: home(eye, false), jaws: home(jaws, false), lid, lid0: lid ? lid.quaternion.clone() : null, U, L: Lw, U0: U ? U.rotation.x : 0, L0: Lw ? Lw.rotation.x : 0 };
    // warm fill from the boat side (the lanterns' light reaching it) + the town wash (#36)
    ST.mfill = new THREE.PointLight(0xffb070, 0, 16, 1.6); world.add(ST.mfill);
    ST.wash = new THREE.SpotLight(0xffb468, 0, 90, 0.42, 0.6, 1.0); ST.wash.position.set(0, 9, -9); world.add(ST.wash); world.add(ST.wash.target); ST.wash.target.position.set(EP[0], 1.5, EP[2]);
  }
  // o: rise 0..1 (eye up out of the water), jaws 0..1 (jaws up to the water line), open 0..1, squint 0..1, blink 0..1,
  //    slide 0..1 (both 2.0 closer to the boat, #33), sink 0..1 (both 4 down, #37), fill (warm light on it, default 1)
  SET.monster = (o = {}) => { const M = ST.mon; if (!M) return;
    const rise = o.rise ?? 1, jw = o.jaws ?? 0, op = o.open ?? 0, sl = (o.slide ?? 0) * 2.0, sk = (o.sink ?? 0) * 4.0;
    M.eye.visible = rise > 0.001; M.jaws.visible = jw > 0.001;
    M.eye.position.set(EP[0], -2.2 + 3.6 * rise - sk, EP[2] + sl);
    M.jaws.position.set(EP[0], -0.55 - 3.0 * (1 - jw) - sk, EP[2] + 3.2 + sl);
    if (M.U) M.U.rotation.x = M.U0 - 0.5 * op; if (M.L) M.L.rotation.x = M.L0 + 0.2 * op;
    if (M.lid) { M.lid.quaternion.copy(M.lid0); M.lid.rotateX(Math.max(0.55 * (o.squint ?? 0), 1.2 * (o.blink ?? 0))); }
    const f = o.fill ?? 1; ST.mfill.position.set(EP[0], 3.2, EP[2] + 7 + sl); ST.mfill.intensity = 2.4 * 6 * f * (M.eye.visible || M.jaws.visible ? 1 : 0); };
  SET.townLight = k => { ST.town = k; };

  // ================================================================ lanterns all round the lake (#36 / #42)
  if (has('bt_lantern')) { const list = []; for (let k = 0; k < 56; k++) { const a = k / 56 * 2 * PI + 0.05, R = LR + 1.0 + (k % 3) * 0.35;
      const x = lk.x + Math.sin(a) * R, z = lk.z + Math.cos(a) * R; if (z > -24 && Math.abs(x) < 22) continue; list.push([x, z, k * 0.7, 1.5, 0.02]); }
    ST.lakeLan = []; for (const [x, z, ry, s, y] of list) { const o = place('bt_lantern', v3(x, y, z), ry, s, null, { shadow: false }); o.visible = false; ST.lakeLan.push(home(o, false)); } }
  SET.lakeLanterns = k => { ST.lakeL = k; };

  // ================================================================ lights + water effects
  for (let k = 0; k < 6; k++) { const l = new THREE.PointLight(0xffb86a, 0, 9, 2); l.castShadow = false; world.add(l); ST.lan.push(l); }
  SET.lantern = (i, pos, k = 1) => { const l = ST.lan[i]; if (!l) return; l.position.copy(pos); l.intensity = 6 * k; };
  // the room lamps (on by themselves under kitNight / bedNight, at the set's LampSpot)
  ST.roomLamp = new THREE.PointLight(0xffc488, 0, 12, 1.6); world.add(ST.roomLamp);
  // warm additive pools (lantern light on the water / ground): 8 of them, off every frame
  { const t = E.glowTex([[0, 'rgba(255,196,120,0.95)'], [0.3, 'rgba(255,160,80,0.5)'], [0.7, 'rgba(255,120,60,0.12)'], [1, 'rgba(0,0,0,0)']]);
    const m = new THREE.MeshBasicMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true, polygonOffset: true, polygonOffsetFactor: -2 });
    for (let k = 0; k < 8; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m.clone()); p.rotation.x = -PI / 2; p.visible = false; p.renderOrder = 4; p.userData.noRefl = true; E.tagged.push(p); world.add(p); ST.pools.push(p); }
    // the lake-lantern halos (sprites, one per lantern) and the town wash glow on the water
    ST.halo = new THREE.SpriteMaterial({ map: E.glowTex([[0, 'rgba(255,236,190,1)'], [0.15, 'rgba(255,190,110,0.7)'], [0.45, 'rgba(255,140,60,0.2)'], [1, 'rgba(255,120,40,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true });
    ST.halos = (ST.lakeLan || []).map(o => { const h = new THREE.Sprite(ST.halo); h.scale.setScalar(2.8); h.position.copy(o.position).add(v3(0, 0.4, 0)); h.visible = false; world.add(h);
      // + its warm glow on the water just in front of it (the lantern's light on the lake: an additive pool, no extra light)
      const p = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); p.rotation.x = -PI / 2; p.renderOrder = 4; p.userData.noRefl = true; E.tagged.push(p);
      const d = o.position.clone().sub(lk).setY(0).normalize(); p.position.set(o.position.x - d.x * 2.2, 0.05, o.position.z - d.z * 2.2); p.scale.set(1.3, 2.4, 1);
      p.rotation.z = Math.atan2(d.x, d.z); h.userData.pool = p; p.visible = false; world.add(p); return h; }); }
  SET.pool = (i, x, z, rad = 2, k = 1, y) => { const p = ST.pools[i]; if (!p) return; p.visible = true; p.position.set(x, y ?? 0.05, z); p.scale.setScalar(rad); p.material.opacity = Math.min(1, k); };
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 240), 3));
    const m = new THREE.PointsMaterial({ color: 0xcfe0ff, size: 0.08, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
    ST.bubP = new THREE.Points(g, m); ST.bubP.frustumCulled = false; ST.bubP.userData.noRefl = true; E.tagged.push(ST.bubP); world.add(ST.bubP); }
  ST.ringM = [];
  for (let k = 0; k < 16; k++) { const m = new THREE.MeshBasicMaterial({ color: 0xd8e4ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
    const rg = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.0, 64), m); rg.rotation.x = -PI / 2; rg.visible = false; rg.userData.noRefl = true; rg.renderOrder = 5; E.tagged.push(rg); world.add(rg); ST.ringM.push(rg); }
  SET.ring = (x, z, t0, k = 1) => { if (E.T - t0 >= 0 && E.T - t0 <= 2.5) ST.rings.push([x, z, t0, k]); };
  SET.bubbles = (x, z, t0, dur = 0.8, r = 0.3) => { ST.bub.push([x, z, t0, dur, r]); };
  // bubbling water: bubbles + a ring every 0.45 s at jittered spots within r (the lake's own ring ripples, no new VFX)
  SET.churn = (x, z, t0, dur = 2, rad = 2) => { SET.bubbles(x, z, t0, dur, rad);
    for (let k = 0; k * 0.45 < dur; k++) { const a = k * 2.4, rr = rad * (0.3 + 0.6 * E.hash(k, 21)); SET.ring(x + Math.cos(a) * rr, z + Math.sin(a) * rr, t0 + k * 0.45, 0.8); } };
  // the square clock's hands (HourHand / MinuteHand + the B side): default 11:52 (Lake Night, near midnight)
  ST.hands = SET.clock ? ['HourHand', 'MinuteHand', 'HourHandB', 'MinuteHandB'].map(n => SET.clock.getObjectByName(n)).filter(Boolean).map(o => ({ o, q: o.quaternion.clone() })) : [];
  SET.clockAt = (h, m) => { ST.clock = [h, m]; };
  SET.miaPJ = on => { ST.pj = !!on; };
  SET.desatWorld = k => desatWorld(E, k);
  // the env (image-based fill) per look, made at boot (not mid-render)
  ST.pmrem = new THREE.PMREMGenerator(E.renderer); ST.envs = {};
  ST.envOf = (top, mid, bot) => { const key = [top, mid, bot].join(); if (ST.envs[key]) return ST.envs[key];
    const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 48, 24), pos = g.attributes.position, col = [];
    const ct = new THREE.Color(top), cm = new THREE.Color(mid), cb = new THREE.Color(bot), c = new THREE.Color();
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k) / 10; if (y >= 0) c.copy(cm).lerp(ct, Math.pow(y, 0.6)); else c.copy(cm).lerp(cb, Math.pow(-y, 0.45)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const rt = ST.pmrem.fromScene(sc, 0.04); g.dispose(); return (ST.envs[key] = rt.texture); };
  for (const L of Object.values(LOOKS)) if (L.env) ST.envOf(L.env[0], L.env[1], L.env[2]);
}

// r8 helper (kept, not called): the world's albedo desaturated by k (1 = unchanged), the cast and tagged story props untouched
function desatWorld(E, k = 0.72, skip = new Set()) {
  const desat = m => { if (!m || !m.isMeshStandardMaterial || m.userData.r8desat !== undefined) return;
    m.userData.r8desat = k; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { float lw = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(lw), diffuseColor.rgb, ${k.toFixed(3)}); }`); };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|r8desat' + k; m.needsUpdate = true; };
  const chars = new Set(E.allChars.map(c => c.g));
  const walk = o => { if (skip.has(o) || chars.has(o)) return; if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(desat); for (const c of o.children) walk(c); };
  walk(E.world);
}

// ===================================================================================================== CAST
// (CAST owner, s12) Every character is a lake #1 avatar (assets/rbx av2_* / av_crowd_*) at the engine scale (AV_SCALE x the meta
// height; NEVER scaled per shot), animated with the lake's R6 clips (anims/r6.json) + the pose helpers below (E.SET.C).
// Ids: dan (Daniel, glasses ON: every face is its dg_ version) | danNG (Daniel without glasses: line idx 37 after the fall; dot-eye
// faces so the missing glasses read) | mia (av2_sophie, 7; dot-eye c_ faces: in the lake style round rimmed eyes READ AS GLASSES,
// and the story needs her without: idx 8 "he pushes his glasses, she pushes nothing") | mom | dad | mayor | c0..c27 townspeople.
// Faces: the acts may ask any name ('normal', 'happy', 'worried', 'scared', 'shock', 'sad', 'grin', 'smile', 'closed', 'f_c_brave',
// 'f_c_terror', 'f_c_scream', 'f_c_gasp', 'f_c_cry' ...); each character's fmap turns it into a face in its own style.
// Helpers for the acts: E.SET.C (see castKit below), e.g. C.sitOn('dan', seatTopPoint, ry, o), C.lantern('dan', obj, lift),
// C.row('dan', oarObj, boat, phase), C.miaUnder(boat), C.standUp(...), C.turn(...), C.hug(...), C.grab(...), C.write(...), C.run(...).
const DOT = { normal: 'f_c_neutral', blank: 'f_c_neutral', talk: 'f_c_talk', scared: 'f_c_terror', sad: 'f_c_sad', smile: 'f_c_grin', happy: 'f_c_grin',
  grin: 'f_c_happy', worried: 'f_c_worried', shock: 'f_c_shock', cry: 'f_c_cry',
  f_neutral: 'f_c_neutral', f_blank: 'f_c_neutral', f_happy: 'f_c_grin', f_grin: 'f_c_happy', f_talk: 'f_c_talk', f_terror: 'f_c_terror', f_scream: 'f_c_scream',
  f_shock: 'f_c_shock', f_worried: 'f_c_worried', f_sad: 'f_c_sad', f_cry: 'f_c_cry', f_evil: 'f_c_smug' };
export function cast(E) {
  const { makeChar, CH } = E;
  makeChar('dan', { av: 'av2_daniel', glasses: true });          // Daniel (12): glasses, blue hoodie, the narrator
  makeChar('danNG', { av: 'av2_daniel', fmap: DOT });            // Daniel after his glasses fell (idx 37 only)
  makeChar('mia', { av: 'av2_sophie', fmap: DOT });              // Mia (7)
  makeChar('mom', { av: 'av2_mom', fmap: { smile: 'happy' } });  // lake faces ('smile' = a smile, not the evil grin)
  makeChar('dad', { av: 'av2_dad', fmap: { smile: 'happy' } });
  makeChar('mayor', { av: 'av2_mayor', fmap: { smile: 'f_c_grin', happy: 'f_c_grin', normal: 'f_c_smug', worried: 'f_c_worried', shock: 'f_c_shock',
    scared: 'f_c_terror', sad: 'f_c_sad', grin: 'f_c_happy', talk: 'f_c_talk' } });   // lake #1's mayor (dot-eye faces)
  E.RBX_CROWD = RBX_ASSETS.filter(n => n.startsWith('av_crowd_'));
  E.RBX_CROWD.forEach((av, k) => { if (E.RBX[av]) makeChar('c' + k, { av, fmap: { smile: 'happy' } }); });   // townspeople c0..c27 (ids /^c\d/ = crowd)
  miaHair(E);           // r8 FIX kept: no strands through her chest / arms, the face window
  miaPajamas(E);        // r8 FIX kept, opt-in per frame here (SET.miaPJ(true))
  castKit(E);           // s12 pose helpers -> E.SET.C
}

// ----------------------------------------------------------------------------------------------- pose helpers (E.SET.C)
// All pure functions of the arguments (time in, pose out), called inside a shot after look() and before cam(). Conventions as the
// engine: ry 0 faces -Z, facing = (-sin ry, 0, -cos ry), right hand side = (cos ry, 0, -sin ry). A "boat" argument is
// { p: Vector3 (fs_rowboat origin), ry (boat yaw; bow = local +X), s (scale, 1.8) }; boat-local points are in fs_rowboat units.
//   C.sz[id]              measured at boot: { h (standing height), thigh (feet-origin -> underside of the thighs when sitting), hip }
//   C.seatY(id, top)      root y for sitting on a seat whose top is at y `top`
//   C.sitOn(id, p, ry, o) sit with the underside of the thighs ON the seat top p (p.y = seat top); o = S() pose options
//   C.setRot / C.addRot / C.reachTo(id, joint, worldPoint, w) / C.palm(id, 'ArmR'|'ArmL') / C.inHand(obj, id, joint, along, tilt)
//   C.lantern(id, obj, lift, o)   right hand: lift 0 = held low at the side, 1 = raised high beside the head; the lantern hangs
//                                 upright from its Grip. Returns the light point (put SET.lantern(i, it, k) there). o.lap: on the thighs
//   C.row(id, oar, boat, ph, o)   Daniel on the middle thwart facing the stern, the oar in both hands over the right gunwale,
//                                 blade in the water; ph = stroke phase (radians, ~2 PI per 1.8 s). Returns { blade } (ripple point)
//   C.miaUnder(boat, o)           Mia lying face up on the floorboards, legs under the back seat (ASSETS 2b; needs the raised seat)
//   C.standUp(id, seatP, floorP, ry, k, o)   sit (k 0) -> stand (k 1) on the floorboards, rising straight up
//   C.turn(id, p, ry0, ry1, t, t0, o)        turn in place (0.7 s eased, head leads, small foot steps), o.dur
//   C.hug(mom, kid, p, ry, o)     Mom and Daniel face to face, arms round each other; o.back 'mia' hugs Mom from behind
//   C.grab(mom, kid, p, ry, w, o) Mom grabs the kid's near arm and pulls him in to her side, w 0..1 the pull
//   C.write(id, seatP, ry, tableP, t, o)    seated at a table, head down, writing with the right hand (o.crayon: an object in it)
//   C.run(id, a, b, u, t, o)      run from a to b (R6 run clip, stride locked to the ground)
//   C.glassesFall(obj, id, k, floorY)       the bt_glasses prop from the face (k 0) to the planks (k 1)
function castKit(E) {
  const { THREE, PI, v3, CH, S, SET, clamp, ease } = E;
  const C = SET.C = {};
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _m4 = new THREE.Matrix4(), _dl = v3(0, 0, 0), _NY = v3(0, -1, 0), _Y = v3(0, 1, 0);
  const box = new THREE.Box3();
  // ---- measured sizes (standing height, thigh underside when sitting): the seat maths uses these, not guesses
  C.sz = {};
  for (const ch of E.allChars) {
    E.resetChar(ch); S(ch.id, v3(0, 0, 0), 0, { t: 0, calm: true }); ch.g.updateMatrixWorld(true);
    box.setFromObject(ch.g); const h = box.max.y;
    E.resetChar(ch); S(ch.id, v3(0, 0, 0), 0, { t: 0, sit: true }); ch.g.updateMatrixWorld(true);
    let lo = 9; for (const k of ['LegL', 'LegR']) { box.setFromObject(ch.P[k]); lo = Math.min(lo, box.min.y); }
    const hip = ch.P.LegL.getWorldPosition(v3(0, 0, 0)).y;
    C.sz[ch.id] = { h, thigh: lo, hip };
    E.resetChar(ch);
  }
  const fwd = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), right = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  C.fwd = fwd; C.right = right;
  C.seatY = (id, top) => top - C.sz[id].thigh;
  C.sitOn = (id, p, ry, o = {}) => S(id, v3(p.x, C.seatY(id, p.y), p.z), ry, { t: 1, sit: true, calm: true, ...o });
  C.addRot = (id, k, x, y = 0, z = 0) => CH[id].P[k].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z)));
  C.setRot = (id, k, x, y = 0, z = 0, w = 1) => CH[id].P[k].quaternion.slerp(_q.setFromEuler(_e.set(x, y, z)), w);
  C.reachTo = (id, k, p, w = 1) => { const ch = CH[id], j = ch.P[k]; ch.g.updateMatrixWorld(true);
    const pw = j.getWorldPosition(v3(0, 0, 0)); _dl.copy(p).sub(pw); _m4.copy(j.parent.matrixWorld).invert(); _dl.transformDirection(_m4);
    _q.setFromUnitVectors(_NY, _dl); j.quaternion.slerp(_q, w); j.updateMatrixWorld(true); };
  C.palm = (id, k = 'ArmR', along = 1.9) => { const j = CH[id].P[k]; CH[id].g.updateMatrixWorld(true); return j.localToWorld(SET.handLocal(j, along)); };
  C.shoulder = (id, k = 'ArmR') => { CH[id].g.updateMatrixWorld(true); return CH[id].P[k].getWorldPosition(v3(0, 0, 0)); };
  C.inHand = (obj, id, k = 'ArmR', along = 1.9, tilt = 0) => { const j = CH[id].P[k]; CH[id].g.updateMatrixWorld(true); obj.position.copy(j.localToWorld(SET.handLocal(j, along)));
    j.getWorldQuaternion(obj.quaternion); obj.quaternion.multiply(_q.setFromEuler(_e.set(tilt, 0, 0))); obj.updateMatrixWorld(true); return obj; };
  C.headC = id => { CH[id].g.updateMatrixWorld(true); return box.setFromObject(CH[id].P.HeadMesh).getCenter(v3(0, 0, 0)); };
  // the boat frame
  const BL = (bt, x, y, z) => v3(x * bt.s, y * bt.s, z * bt.s).applyAxisAngle(_Y, bt.ry || 0).add(bt.p);
  C.boatPt = BL;

  // ---- the lantern in the right hand (hung upright from its Grip, 0.5 above the lantern origin)
  C.lantern = (id, obj, lift = 0, o = {}) => {
    if (o.lap) { C.setRot(id, 'ArmR', 0.55, 0, -0.18); C.setRot(id, 'ArmL', 0.55, 0, 0.18); }   // seated: both hands on the thighs
    else { const ry = CH[id].g.rotation.y, F = fwd(ry), R = right(ry), sh = C.shoulder(id, 'ArmR');   // low: down at the side; high: up-out-forward 45 deg (the lantern hangs clear of the arm)
      const dLow = v3(0, -0.95, 0).addScaledVector(R, 0.3).addScaledVector(F, 0.12), dHigh = v3(0, 0.62, 0).addScaledVector(R, 0.72).addScaledVector(F, 0.4);
      C.reachTo(id, 'ArmR', sh.add(dLow.normalize().lerp(dHigh.normalize(), lift).normalize())); }
    const hp = C.palm(id, 'ArmR');
    if (obj) { obj.quaternion.identity();
      if (o.lap) {   // standing on his thighs between the two hands (thigh top = root + thigh underside + leg thickness)
        const a = C.palm(id, 'ArmR'), b = C.palm(id, 'ArmL'); obj.position.copy(a).add(b).multiplyScalar(0.5);
        obj.position.y = CH[id].g.position.y + C.sz[id].thigh + 2 * CH[id].sc * 0.5 + 0.02; obj.rotation.y = CH[id].g.rotation.y; }
      else obj.position.set(hp.x, hp.y - 0.5, hp.z);   // hung from the Grip (0.5 above its origin), upright
      obj.updateMatrixWorld(true); }
    return obj ? v3(obj.position.x, obj.position.y + 0.25, obj.position.z) : hp;
  };

  // ---- rowing: the oar (bt_oar, local +Y = blade -> grip, grip at 2.14) through both palms, blade over the right gunwale
  C.OAR_S = 1.4;   // bt_oar at 1.4 = 3.2 u (a kid's oar is ~1.5 x his height); use the same scale wherever the oar is seen
  C.ROW_SEAT = { x: -0.07, z: -0.28 };   // boat-local seat spot on the middle thwart (shifted 0.5 u toward the oar side)
  C.rowSeat = bt => BL(bt, C.ROW_SEAT.x, 0.30, C.ROW_SEAT.z);
  C.row = (id, oar, bt, ph, o = {}) => {
    // he sits on the middle thwart facing the stern, the body turned o.twist (0.55 rad) toward his right (the oar side): both hands
    // then reach forward-right, the upper (left) hand in front of the chest, the lower (right) hand out over the right gunwale
    const ry = (bt.ry || 0) + PI / 2 - (o.twist ?? 0.55), F = fwd(ry), R = right(ry), c = Math.sin(ph), up = Math.max(0, Math.cos(ph)) * 0.14;   // recovery: blade up
    const ch = C.sitOn(id, C.rowSeat(bt), ry, { face: o.face || 'normal', headX: o.headX ?? 0.05, headY: o.headY ?? 0.3, ...(o.pose || {}) });
    C.addRot(id, 'Torso', -0.08 * c);   // lean with the stroke
    const sL = C.shoulder(id, 'ArmL'), sR = C.shoulder(id, 'ArmR');
    const tR = sR.clone().addScaledVector(R, 0.32).addScaledVector(_Y, -0.45 + up).addScaledVector(F, 0.3 + 0.18 * c);   // lower hand: out over the gunwale
    const tL = sL.clone().addScaledVector(R, 0.62).addScaledVector(_Y, -0.08 + up).addScaledVector(F, 0.55 + 0.18 * c);  // upper hand: in front of the chest
    C.reachTo(id, 'ArmR', tR); C.reachTo(id, 'ArmL', tL);
    const pL = C.palm(id, 'ArmL'), pR = C.palm(id, 'ArmR');
    let res = { blade: null };
    if (oar) {
      const a = pR.clone().sub(pL).normalize(), s = o.s || C.OAR_S;   // a: down the shaft toward the blade
      oar.scale.setScalar(s);
      oar.quaternion.setFromUnitVectors(_Y, a.clone().negate());
      // blade face toward the stroke: turn about the shaft so local +Z is as close to F as it can be
      const z = v3(0, 0, 1).applyQuaternion(oar.quaternion), fp = F.clone().addScaledVector(a, -F.dot(a)).normalize();
      const ang = Math.atan2(z.clone().cross(fp).dot(a.clone().negate()), z.dot(fp));
      oar.quaternion.premultiply(_q2.setFromAxisAngle(a.clone().negate(), ang));
      oar.position.copy(pL).addScaledVector(a, 2.1 * s);   // the grip (2.14) in the upper hand
      oar.updateMatrixWorld(true);
      res.blade = oar.position.clone().addScaledVector(a, -0.0);
      res.a = a; res.pL = pL; res.pR = pR;
    }
    return res;
  };

  // ---- Mia hidden under the back seat (ASSETS.md 2b): lying face up, feet at the transom, legs + hips under the raised seat
  C.miaUnder = (bt, o = {}) => {
    const p = BL(bt, -3.0 / bt.s, 0, 0); p.y = bt.p.y + 0.28;
    const m = S('mia', p, 0, { t: 1, lie: true, face: o.face || 'worried', headX: o.headX ?? 0.3, ...o });
    m.g.rotation.order = 'YXZ'; m.g.rotation.set(PI / 2, PI / 2 + (bt.ry || 0), 0);
    const tl = m.g.getObjectByName('MiaHairTail'); if (tl) tl.visible = false;
    return m;
  };
  C.hairTail = on => { const tl = CH.mia && CH.mia.g.getObjectByName('MiaHairTail'); if (tl) tl.visible = on; };

  // ---- stand up from a seat: k 0 seated (thighs on the seat) -> 1 standing (feet on the floor), rising straight up
  const SAVE = { Torso: new THREE.Quaternion(), Head: new THREE.Quaternion(), ArmL: new THREE.Quaternion(), ArmR: new THREE.Quaternion(), LegL: new THREE.Quaternion(), LegR: new THREE.Quaternion() };
  C.standUp = (id, seatP, floorP, ry, k, o = {}) => {
    k = clamp(k); const e = ease(k);
    const sitP = v3(seatP.x, C.seatY(id, seatP.y), seatP.z);
    C.sitOn(id, seatP, ry, o); for (const j in SAVE) SAVE[j].copy(CH[id].P[j].quaternion);
    // the legs swing down as the hips rise: root y from the seated value to the floor, a little faster than the legs
    const y = sitP.y + (floorP.y - sitP.y) * ease(clamp(k * 1.25));
    const ch = S(id, v3(sitP.x + (floorP.x - sitP.x) * e, y, sitP.z + (floorP.z - sitP.z) * e), ry, { t: 1, calm: true, ...o });
    for (const j of ['LegL', 'LegR', 'ArmL', 'ArmR']) ch.P[j].quaternion.slerp(SAVE[j], 1 - e);
    C.addRot(id, 'Torso', -0.35 * Math.sin(PI * k));   // lean forward while rising
    return ch;
  };

  // ---- turn in place: ry eased ry0 -> ry1 over o.dur (0.7 s) from t0; the head leads by ~0.1 s; the feet step (lift) during it
  C.turn = (id, p, ry0, ry1, t, t0, o = {}) => {
    const dur = o.dur || 0.7, u = clamp((t - t0) / dur), uh = clamp((t - t0 + 0.12) / dur);
    let d = ry1 - ry0; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI;
    const ry = ry0 + d * ease(u), lead = d * (ease(uh) - ease(u));
    const ch = S(id, p, ry, { t, calm: true, ...o, headY: (o.headY || 0) + clamp(lead, -0.6, 0.6) });
    if (u > 0 && u < 1) { const s = Math.sin(u * 2 * PI); C.addRot(id, 'LegL', 0.22 * Math.max(0, s)); C.addRot(id, 'LegR', 0.22 * Math.max(0, -s)); }
    return ch;
  };

  // ---- the hug (idx 37): Mom at p facing ry, Daniel (kid) face to face 0.52 in front of her; her arms over his shoulders on both
  //      sides of his head (lateral 0.6 > his head + hair 0.33), palms behind his neck; his arms round her waist outside her torso.
  //      o.back: a second kid (Mia) hugging Mom from BEHIND (0.62 behind her, arms round her waist below Daniel's).
  //      Every part measured apart (web/test/cast12.js MEAS). Returns { kid, back } positions.
  C.hug = (mom, kid, p, ry, o = {}) => {
    const F = fwd(ry), R = right(ry), t = o.t ?? 1, d = o.d ?? 0.6;
    S(mom, p, ry, { t, calm: true, face: o.momFace || 'sad', headX: 0.12, headY: -0.3, ...(o.mom || {}) });
    const kp = p.clone().addScaledVector(F, d);
    S(kid, kp, ry + PI, { t, calm: true, face: o.kidFace || 'closed', headX: -0.12, headY: 0.25, ...(o.kid || {}) });
    const kSh = C.shoulder(kid, 'ArmR').y, mHip = C.sz[mom].hip;
    for (const side of [1, -1]) {
      C.reachTo(mom, side > 0 ? 'ArmR' : 'ArmL', kp.clone().addScaledVector(R, side * 0.66).addScaledVector(F, 0.2).setY(kSh + 0.64));
      // the kid faces -F: his right arm is on Mom's -R side
      C.reachTo(kid, side > 0 ? 'ArmL' : 'ArmR', p.clone().addScaledVector(R, side * 0.64).addScaledVector(F, -0.1).setY(mHip + 0.2));
    }
    let bp = null;
    if (o.back) { const b = o.back; bp = p.clone().addScaledVector(F, -(o.backD ?? 0.62));
      S(b, bp, ry, { t, calm: true, face: o.backFace || 'closed', headX: 0.1, ...(o.backPose || {}) });
      C.addRot(b, 'Torso', -0.05);
      for (const side of [1, -1]) C.reachTo(b, side > 0 ? 'ArmR' : 'ArmL', p.clone().addScaledVector(R, side * 0.62).addScaledVector(F, -0.12).setY(mHip + 0.14)); }
    return { kid: kp, back: bp };
  };

  // ---- Mom pulls the kid in to her side: he stands 0.45 in front of her shoulder line, her near hand flat on his back
  //      (behind his torso: no arm through his arm / head), w 0..1: he slides 0.3 toward her and leans in
  C.grab = (mom, kid, p, ry, w = 1, o = {}) => {
    const F = fwd(ry), R = right(ry), side = o.side ?? 1, t = o.t ?? 1, e = clamp(w);
    S(mom, p, ry, { t, calm: true, face: o.momFace || 'worried', headY: side * 0.3 * e, headX: 0.15 * e, ...(o.mom || {}) });
    const kp = p.clone().addScaledVector(R, side * (1.6 - 0.3 * e)).addScaledVector(F, 0.45);
    S(kid, kp, ry - side * 0.12 * e, { t, calm: true, face: o.kidFace || 'scared', ...(o.kid || {}) });
    C.addRot(kid, 'Torso', 0, 0, side * 0.07 * e);
    const sc = CH[kid].sc / CH.dan.sc, kSh = C.shoulder(kid, 'ArmR').y;
    C.reachTo(mom, side > 0 ? 'ArmR' : 'ArmL', kp.clone().addScaledVector(R, -side * 0.22 * sc).addScaledVector(F, -0.5 * sc).setY(kSh - 0.16 * sc), Math.max(0.001, e));
    return kp;
  };

  // ---- writing at a table (seatP = seat top point, tableP = the table-top point in front of him where the paper is)
  C.write = (id, seatP, ry, tableP, t, o = {}) => {
    const ch = C.sitOn(id, seatP, ry, { t, face: o.face || 'normal', headX: o.headX ?? 0.38, ...(o.pose || {}) });
    // tableP: the paper on the table top in front of the seat; the hands rest on it (forearms on the table, no arms out)
    const R = right(ry), F = fwd(ry), wig = 0.03 * Math.sin(t * 11 + (o.ph || 0)), wig2 = 0.02 * Math.sin(t * 7.3 + 1 + (o.ph || 0));
    const sc = CH[id].sc / CH.dan.sc, top = tableP.y;
    C.reachTo(id, 'ArmR', tableP.clone().addScaledVector(R, 0.1 * sc + wig).addScaledVector(F, wig2).setY(top + 0.12 * sc));
    C.reachTo(id, 'ArmL', tableP.clone().addScaledVector(R, -0.22 * sc).addScaledVector(F, -0.06).setY(top + 0.12 * sc));
    if (o.crayon) C.inHand(o.crayon, id, 'ArmR', 1.9, o.tilt ?? 0.9);
    return ch;
  };

  // ---- run (the R6 run clip; speed >= 13 picks it)
  C.run = (id, a, b, u, t, o = {}) => E.walk(id, a, b, u, t, { speed: 15, ...o });

  // ---- the glasses falling (the bt_glasses prop, ~0.4 s): from in front of the face to flat on the planks
  C.glassesFall = (obj, id, k, floorY, o = {}) => {
    const hc = C.headC(id), ry = CH[id].g.rotation.y, F = fwd(ry);
    const from = hc.clone().addScaledVector(F, 0.3 * CH[id].sc / CH.dan.sc), to = from.clone().addScaledVector(F, 0.25); to.y = floorY + 0.02;
    const kk = clamp(k), y = from.y + (to.y - from.y) * kk * kk;
    obj.position.set(from.x + (to.x - from.x) * kk, Math.max(to.y, y), from.z + (to.z - from.z) * kk);
    obj.rotation.set(-PI / 2 * kk * (o.flip ?? 1), ry, 0.4 * Math.sin(PI * kk));
    obj.visible = true; obj.updateMatrixWorld(true); return obj;
  };
}

// r8 FIX (Mia's model, from s8/s11). av2_sophie's 'Swirly Playful Ponytail' is one rigid accessory on the head: long front strands
// and the back hair's outer strands hung through her chest and arms in every pose that is not standing straight. The fix keeps
// the look: the front curls below the chin are removed, the bangs are cut at the chin line (+ the face window), the long back
// hair below the nape becomes a tail carried by the TORSO drawn in behind her back, the shoulder curls move back 0.14.
function miaHair(E) {
  const { CH, THREE } = E;
  const mh = CH.mia && CH.mia.P.HeadMesh && CH.mia.P.HeadMesh.children.find(n => n.isMesh && /Accessory/.test(n.name));
  if (!mh) return;
  let g = mh.geometry.clone(); if (g.index) g = g.toNonIndexed();
  const P = g.attributes.position, nT = P.count / 3;
  const key = new Map(), wid = new Int32Array(P.count);
  for (let i = 0; i < P.count; i++) { const k = `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`; let w = key.get(k); if (w === undefined) { w = key.size; key.set(k, w); } wid[i] = w; }
  const par = new Int32Array(key.size).map((_, i) => i), f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let t = 0; t < nT; t++) { const a = f(wid[3 * t]), b = f(wid[3 * t + 1]), c = f(wid[3 * t + 2]); par[b] = a; par[f(c)] = a; }
  const comp = new Int32Array(nT), box = new Map();
  for (let t = 0; t < nT; t++) { const c = comp[t] = f(wid[3 * t]); let b = box.get(c); if (!b) box.set(c, b = [9, -9, 9, -9, 9, -9]);
    for (let j = 0; j < 3; j++) { const x = P.getX(3 * t + j), y = P.getY(3 * t + j), z = P.getZ(3 * t + j);
      b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); } }
  const kind = c => { const b = box.get(c);
    if (b[3] < -0.5 && b[5] < 0) return 'drop';
    if (b[5] < -0.3 && b[3] > 0.3) return 'bangs';
    if (b[4] > -0.05 && b[2] < -1.5) return 'back';
    if (b[4] > 0.3 && b[3] < -0.4) return 'curl';
    return 'keep'; };
  const keep = [];
  for (let t = 0; t < nT; t++) { const k = kind(comp[t]); if (k === 'drop') continue;
    if (k === 'bangs') { let cx = 0, cz = 0, cy = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 3; j++) { const i = 3 * t + j; cx += P.getX(i) / 3; cy += P.getY(i) / 3; cz += P.getZ(i) / 3; y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); }
      if (cy < -0.62) continue;
      if (cz < -0.5 && y0 < 0.3 && y1 > -0.62 && Math.abs(cx) < 0.64) continue; }
    keep.push(t); }
  const cy = t => (P.getY(3 * t) + P.getY(3 * t + 1) + P.getY(3 * t + 2)) / 3;
  const onTail = t => { const k = kind(comp[t]); return (k === 'back' || k === 'curl') && cy(t) < -0.6; };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const make = list => { const ng = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) { const n = a.itemSize, arr = new a.array.constructor(list.length * 3 * n);
      list.forEach((t, q) => { for (let j = 0; j < 3 * n; j++) arr[q * 3 * n + j] = a.array[t * 3 * n + j]; }); ng.setAttribute(name, new THREE.BufferAttribute(arr, n, a.normalized)); }
    const Q = ng.attributes.position;
    list.forEach((t, q) => { const k = kind(comp[t]);
      for (let j = 0; j < 3; j++) { const i = 3 * q + j; let x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i);
        if (k === 'back') { const w = sm(-0.45, -0.85, y); x *= 1 - w * 0.34; z = z + w * (0.56 + (z - 0.01) * 0.64 - z); }
        if (k === 'curl') { z += 0.14; x *= 0.92; }
        Q.setXYZ(i, x, y, z); } });
    ng.computeVertexNormals(); ng.computeBoundingSphere(); ng.computeBoundingBox(); return ng; };
  const headL = keep.filter(t => !onTail(t)), tailL = keep.filter(onTail);
  mh.geometry = make(headL);
  const HM = CH.mia.P.HeadMesh, HJ = HM.parent, TM = HJ && HJ.parent;
  if (TM && tailL.length) { const tg = make(tailL); const tail = new THREE.Mesh(tg, mh.material); tail.name = 'MiaHairTail'; tail.castShadow = tail.receiveShadow = true;
    HJ.updateMatrix(); HM.updateMatrix(); mh.updateMatrix(); tail.applyMatrix4(new THREE.Matrix4().multiplyMatrices(HJ.matrix, HM.matrix).multiply(mh.matrix)); TM.add(tail); }
}

// r8 FIX (kept): Mia's lilac pajama trousers (little white stars); opt-in per frame with SET.miaPJ(true)
function miaPajamas(E) {
  const { CH, THREE, canvasTex } = E; if (!CH.mia) return;
  const legs = ['LegL', 'LegR'].map(k => CH.mia.P[k] && CH.mia.P[k].children.find(n => n.isMesh)).filter(Boolean);
  if (!legs.length) return;
  const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b49ee0'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { const x = (k * 73) % w, y = (k * 151) % h; g.fillStyle = k % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(60,40,110,0.07)'; g.fillRect(x, y, 2, 2); }
    g.fillStyle = 'rgba(255,255,255,0.10)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 1);
    g.fillStyle = '#fbf7ff';
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const cx = (i + 0.5 + 0.5 * (j % 2)) * w / 5, cy = (j + 0.5) * h / 5, r0 = 7, r1 = 3;
      g.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, r = q % 2 ? r1 : r0; g.lineTo(((cx + r * Math.cos(a)) % w + w) % w, cy + r * Math.sin(a)); } g.closePath(); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace;
  const pj = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, name: 'MiaPajama' });
  ST_PJ.legs = legs.map(m => ({ m, day: m.material, pj }));
}
const ST_PJ = { legs: [] };

// ===================================================================================================== PER FRAME
export function reset(E, t, i) {
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  ST.rings.length = 0; ST.bub.length = 0; ST.pj = false; ST.town = 0; ST.lakeL = 0; ST.clock = [11, 52];
  for (const l of ST.lan) l.intensity = 0;
  for (const p of ST.pools) p.visible = false;
  if (ST.mfill) ST.mfill.intensity = 0;
  if (E.SET.slipText) E.SET.slipText('Daniel');
}

export function after(E, t, i) {
  if (!ST) return;
  const L = E.curLook, v3 = E.v3;
  for (const l of ST_PJ.legs) l.m.material = ST.pj ? l.pj : l.day;
  // r8 image-based fill (the look's env; looks without one: none)
  if (L && L.env) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
  // the room lamp: on under kitNight / bedNight when the camera is in that room (the LampSpot of bt_kitchen / bt_bedroom)
  { const cp = E.camera.position, room = cp.x > 380 && cp.x < 430 ? 'kit' : cp.x > 440 && cp.x < 490 ? 'bed' : null, M = E.SET.MAP;
    const spot = room && M[room] && M[room].LampSpot;
    if (spot && L && L.night) { ST.roomLamp.position.set(spot.x, spot.y - (room === 'kit' ? 0.55 : -0.2), spot.z + (room === 'bed' ? 0.7 : 0)); ST.roomLamp.intensity = room === 'kit' ? 14 : 9; }
    else ST.roomLamp.intensity = 0; }
  // the square clock (hands at h:m; 0 = 12, clockwise seen from the face)
  if (ST.hands.length) { const [h, m] = ST.clock || [11, 52], ah = ((h % 12) + m / 60) / 12 * 2 * Math.PI, am = m / 60 * 2 * Math.PI;
    for (const H of ST.hands) H.o.rotation.set(0, 0, -(/Minute/.test(H.o.name) ? am : ah)); }
  // the town's lanterns washing across the water onto the eye (#36), the lanterns round the lake (#42)
  if (ST.wash) { ST.wash.intensity = 420 * ST.town; ST.wash.visible = ST.town > 0.001; }
  if (ST.lakeLan) { const n = Math.round(ST.lakeLan.length * ST.lakeL); ST.lakeLan.forEach((o, k) => { const on = k < n || (ST.lakeL >= 1); o.visible = on; if (ST.halos[k]) { ST.halos[k].visible = on; ST.halos[k].userData.pool.visible = on; } }); }
  if (ST.town > 0.001) E.SET.pool(7, EP[0], EP[2] + 6, 9 * ST.town + 1, 0.55 * ST.town);
  // ring ripples on the lake (additive rings at the water line, growing and fading: a pure function of the frame time)
  const wy = (E.SET.water ? E.SET.water.position.y : 0.03) + 0.012;
  ST.ringM.forEach((r, k) => { const g = ST.rings[k]; if (!g) { r.visible = false; return; }
    const a = E.T - g[2], rad = 0.15 + 0.8 * a; r.visible = true; r.position.set(g[0], wy, g[1]); r.scale.setScalar(rad);
    r.material.opacity = 0.55 * g[3] * (1 - a / 2.5); });
  // bubbles
  { const a = ST.bubP.geometry.attributes.position.array; let n = 0;
    for (const [x, z, t0, dur, rad] of ST.bub) { const age = E.T - t0; if (age < 0 || age > dur) continue;
      for (let j = 0; j < 24 && n < 240; j++) { const per = 0.5 + 0.4 * E.hash(j, 3), ph = (age + E.hash(j, 7) * per) % per, kk = ph / per;
        const ang = E.hash(j, 11) * 2 * Math.PI, r0 = rad * Math.sqrt(E.hash(j, 13));
        a[3 * n] = x + Math.cos(ang) * r0; a[3 * n + 1] = wy + kk * 0.12; a[3 * n + 2] = z + Math.sin(ang) * r0; n++; } }
    for (let j = n; j < 240; j++) a[3 * j + 1] = -999; ST.bubP.geometry.attributes.position.needsUpdate = true; ST.bubP.visible = n > 0; }
}

export function surface(p, E) {
  if (p.x > 300) return 'wood';                                       // the interiors (KIT / BED frames)
  if (Math.abs(p.x) < 1.3 && p.z < -7.4 && p.z > -14.7 && p.y > 0.3) return 'wood';   // the dock deck
  if (Math.hypot(p.x - SQ[0], p.z - SQ[2]) < 10.4) return 'stone';    // the square
  if (p.z > -6.7 && p.z < -0.3) return 'stone';                       // the street
  return 'grass';
}
