// "The Claw" (s7) — the world and the cast (sets author). Loaded first; the engine calls, in order:
//   build(E)  once: the outdoor world + the interiors (handles the acts need go on E.SET; spots on E.SET.MAP)
//   cast(E)   once: makeChar() for everybody (+ costume attachments)
//   reset(E, t, i)  every frame, BEFORE the line's shot runs: every story prop back in its default state
//   after(E, t, i)  every frame, after the shot (look-dependent touches: windows under the cloud)
//   surface(p, E)   footstep surface under a world point: 'wood' | 'stone' | 'grass' (audio.py knows these)
// ASSETS / RBX_ASSETS list every GLB the story uses (assets/<name>.glb, assets/rbx/<name>.glb).
//
// THE WORLD MAP (three.js units, Y up, ground y = 0, Daniel 2.14 tall; docs/shotlist.md 0.1, built here):
//   SQUARE: cw_fountain at the origin (basin outer r 4.6, rim top y 0.75, Reflector water r 4.0 at y 0.55, steps r 5.3 / y 0.30
//     and r 5.9 / y 0.15). The cast stands on the north-west half facing in (MAP.danSpot, miaSpot, momSpot), Kyle on the north
//     rim (MAP.kyleRim). The key light comes from the south-east (the `claw` look), the lens works from the basin and the SE.
//     Ring (r 24-31, fronts to the fountain): clock tower (2, 0, -30) N, townhall (18, 0, -26) NE, houses NE-E-S-SW,
//     main street gap at the south (x -3..3), Pizza Pete's (-26, 0, -1) W, the school (-22, 0, -22) NW, two little shops N.
//     The post clock cl_square_clock at (-6.5, 0, -8.5) (SET.setClock(h, m)). Lamps at r 10.5, benches at r 13, banners,
//     a butter stall at (10, 0, 8). Aisles kept clear: north of the rim spot (x -1..2 out to r 11) and north-west.
//   SKY: the cloud cw_storm_cloud (underside y 32, centred over the fountain; MAP.cableExit (0, 32, 0)), the claw SET.claw.
//   MAIN STREET (south, x -3..3, z 26 -> 90): Kyle's house_b at (18, 0, 42) facing -X with his picnic table on the lawn
//     (MAP.kyleTable); Daniel's house_d at (-11, 0, 51) facing +X: its porch deck is y 0.45 (NOT 0.9), x -7.25..-5.86,
//     z 45.7..56.4 (MAP.porchDan, porchMia).
//   INTERIORS far away: FRAMES.KIT (300, 0, 0) the kitchen 16 x 13 x 5.5 (local x -8..8, z -6.5..6.5, open toward +Z:
//     the WallFront node is hidden), FRAMES.ARC (340, 0, 0) Pizza Pete's arcade 20 x 16 x 6.5 (x -10..10, z -8..8).
//   FRAMES.CLOUD (0, 60, 0): inside the cloud.

export const FOUNTAIN = { x: 0, z: 0, r: 4.6, rimIn: 4.05, top: 0.75, water: 0.55, waterR: 4.0, step1: [5.3, 0.30], step2: [5.9, 0.15] };
export const KIT = [300, 0, 0], ARC = [340, 0, 0], CLOUD = [0, 60, 0];
export const ASSETS = ['house_a', 'house_b', 'house_c', 'house_d', 'townhall', 'ho_shop', 'cl_square_clock',
  'st_lamp_classic', 'st_bench_park', 'st_trashcan', 'st_planter', 'st_hydrant', 'st_postbox', 'st_picket_fence', 'st_hedge', 'st_flowerbed', 'st_crates',
  'nt_oak', 'nt_oak2', 'nt_birch', 'nt_bush_round', 'nt_pine_tall', 'nt_grass_tuft',
  'fs_banner_pole', 'fs_lantern_string', 'fs_stall', 'fs_picnic_table', 'cl_bike', 'shoe',
  'in_rug', 'in_lamp_floor', 'in_poster', 'in_plant_pot', 'in_coat_rack', 'in_ceiling_lamp', 'in_window_frame', 'door',
  'bt2_kitchen_counter', 'bt2_kitchen_table', 'bt2_raincoat_hook',
  'cw_fountain', 'cw_sky_claw', 'cw_storm_cloud', 'cw_cloud_inside',
  'cw_arcade_room', 'cw_claw_machine', 'cw_bear', 'cw_stool', 'cw_arcade_cabinet',
  'cw_hood_dan', 'cw_hoodie_empty', 'cw_pockets', 'cw_raincoat_kid', 'cw_raincoat_flat',
  'cw_pizza_petes', 'cw_clock_tower', 'cw_school', 'cw_kitchen_room', 'cw_kitchen_chair', 'cw_fridge',
  'cw_cow', 'cw_butter_tub', 'cw_spatula', 'cw_bike_helmet', 'cw_pizza_slice', 'cw_quarter', 'cw_backpack', 'cw_hotdogs'];
// townsfolk: c0..c23 adults (the lake's hand-picked order, neighbours never alike), c24..c44 kids (Claw Day: yellow raincoats)
export const NC = 24, NK = 21;
const CROWD_IDS = [4, 6, 22, 9, 15, 13, 19, 2, 11, 25, 7, 28, 16, 31, 10, 34, 0, 21, 26, 29, 3, 24, 14, 40];   // (no remy bodies 12 / 33: Kyle is av_remy)
// kid bodies (scaled to kid height in cast()); remy bodies (12, 33) are kept out: Kyle may be a remy
const KID_IDS = [41, 18, 36, 30, 38, 23, 1, 32, 35, 37, 17, 39, 9, 7, 31, 21, 24, 0, 11, 14, 16];
const KID_H = [0.86, 0.88, 0.84, 0.9, 0.86, 0.89, 0.85, 0.87, 0.83, 0.9, 0.86, 0.88, 0.84, 0.87, 0.85, 0.9, 0.83, 0.88, 0.86, 0.89, 0.85];
const avc = n => 'av_crowd_' + String(n).padStart(2, '0');
// Kyle = av_remy (the lake's old single avatar: orange hoodie, black hair), height 1.04, Kyle's face plan set in cast()
// (scene.js only loads the crowd / cast_v2 metas, so AVMETA.av_remy is filled here; skin from assets/rbx/meta.json).
// Derived avatars live in the gitignored assets/rbx7/ (src/models/cw_wear.py tee, ...): loaded as '../rbx7/<name>' (the engine
// fetches assets/rbx/<name>.glb; the browser folds the '..') and aliased to RBX.<name> / AVMETA.<name> in cast().
const RBX7 = ['av7_daniel_tee'];
export const RBX_ASSETS = ['av2_daniel', 'av2_sophie', 'av2_mom', 'av2_friend', 'av_remy', ...RBX7.map(n => '../rbx7/' + n), ...new Set([...CROWD_IDS, ...KID_IDS].map(avc))];

// ---------------- story looks (fields as the engine's LOOKS; sky 'claw' is painted in build()) ----------------
// claw: Claw Day under the cloud: a violet-grey lid overhead, a low warm sun raking in from the south-east under its edge.
export const LOOKS = {
  claw: { sky: 'claw', fog: [0x5e4c60, 50, 260], hemi: [0xa8a0d8, 0x6a5040, 1.1], sun: [0xffb872, 3.8, [40, 12, 30]], exp: 1.08, night: false,
    water: 0x7a7088, waterLook: { deep: 0x22304a, shallow: 0x5a6a80, foam: 0xffe2cc, glint: 4, fmin: 0.45, fmax: 0.98 },
    grade: 'saturate(1.2) contrast(1.17) brightness(1.0) sepia(0.05)', bloom: [0.62, 3.1, 0.62], amb: 'dusk' },
  // arcade: Pizza Pete's inside: a dark plum room, neon pink / teal practicals, the warm pizza counter
  arcade: { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x7a5aa8, 0x2a1820, 0.7], sun: [0xffa0d0, 0.5, [-10, 40, 30]], exp: 1.22, night: false, indoor: true,
    water: 0xb0bccc, grade: 'saturate(1.25) contrast(1.15) brightness(1.04)', bloom: [0.66, 3.4, 0.78], amb: 'room_day' },
  // cloud_in: line 51, inside the cloud: dense violet fog, a dim glow from below
  cloud_in: { sky: 'claw', fog: [0x3a2e4a, 6, 46], hemi: [0x9a88d0, 0x241a30, 0.85], sun: [0xc0a0ff, 0.9, [8, -30, 14]], exp: 1.1, night: false,
    water: 0x7a7088, grade: 'saturate(1.1) contrast(1.12)', bloom: [0.6, 3.0, 0.7], amb: 'fog' },
};
for (const L of Object.values(LOOKS)) L.sun[2] = { x: L.sun[2][0], y: L.sun[2][1], z: L.sun[2][2] }; // (made Vector3 in build)

// ---------------- ground ----------------
// the fountain's steps (r < 5.9), Daniel's porch deck, the interiors at y 0
function ground(x, z) {
  if (x > 250) return 0;
  const r = Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z);
  if (r < FOUNTAIN.r) return FOUNTAIN.top;
  if (r < FOUNTAIN.step1[0]) return FOUNTAIN.step1[1];
  if (r < FOUNTAIN.step2[0]) return FOUNTAIN.step2[1];
  if (x > -7.25 && x < -5.86 && z > 45.7 && z < 56.4) return 0.45; // Daniel's porch
  return 0;
}

const HOME = [];                                  // props reset() puts back every frame
function home(o) { if (!o) return o; HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible }); return o; }

export function build(E) {
  const { THREE, PI, v3, world, place, P, inst, addBox, std, tex, canvasTex, makeWater, FRAMES, SET, setGround, paintSky, SKIES, LOOKS: ELOOKS } = E;
  setGround(ground);
  for (const L of Object.values(LOOKS)) { const s = L.sun[2]; if (!s.isVector3) L.sun[2] = v3(s.x, s.y, s.z); ELOOKS[Object.keys(LOOKS).find(k => LOOKS[k] === L)] = L; }
  FRAMES.KIT = v3(...KIT); FRAMES.ARC = v3(...ARC); FRAMES.CLOUD = v3(...CLOUD);
  const MAP = SET.MAP = {};
  SET.FOUNTAIN = FOUNTAIN;

  // ---------- the claw sky: dark violet-grey overcast overhead, a bright warm band low in the south-east ----------
  SKIES.claw = paintSky({ seed: 71, sunAt: v3(40, 12, 30), below: '#5a4a58', haze: 'rgba(240,170,120,0.85)',
    grad: [[0, '#1c1826'], [0.35, '#2c2638'], [0.62, '#4a3f58'], [0.82, '#7a6476'], [0.93, '#d89a78'], [1, '#ffc488']],
    glow: [[560, 'rgba(255,150,90,0.45)'], [200, 'rgba(255,196,130,0.6)'], [40, 'rgba(255,236,200,0.9)']],
    clouds: { n: 46, pow: 1.4, shade: 'rgba(40,34,52,0.95)', body: 'rgba(92,82,108,0.95)', rim: 'rgba(255,170,120,0.85)' },
    cirrus: [10, 'rgba(255,190,150,0.25)'],
    hills: [['rgba(90,70,84,0.6)', 26, 22, 3], ['rgba(52,42,56,0.85)', 15, 12, 7]] });

  // ---------- ground: cobbles on the square, asphalt streets, grass beyond ----------
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', 120, 120), color: 0x88a068, roughness: 1 }));
  // QA: 15 mm under y 0: the 700 u grass also runs under the kitchen (FRAMES.KIT) and arcade (FRAMES.ARC) rooms, whose floors
  // sit at y 0, and z-fought with them (green grass over the carpet / planks at grazing angles: 9b, 14b, 17b, 18)
  grass.rotation.x = -PI / 2; grass.position.y = -0.015; grass.receiveShadow = true; world.add(grass);
  const cob = new THREE.Mesh(new THREE.CircleGeometry(33, 96), new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 66 * 0.9, 66 * 0.9), color: 0xc8c0b4, roughness: 0.95 }));
  cob.rotation.x = -PI / 2; cob.position.y = 0.004; cob.receiveShadow = true; world.add(cob);
  // a darker ring of setts round the fountain steps and two rings out on the plaza (top-down shots read the circles)
  const sett = new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 40, 40), color: 0x8a8278, roughness: 0.95 });
  for (const [r0, r1] of [[5.9, 6.6], [11.6, 12.2], [17.2, 17.8]]) { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 128, 1), sett); m.rotation.x = -PI / 2; m.position.y = 0.006; m.receiveShadow = true; world.add(m); }
  const asphalt = new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 2, 40), color: 0x9a9690, roughness: 0.95 });
  const walk = new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', 1, 30), color: 0xd0c8bc, roughness: 0.92 });
  const strip = (w, l, x, z, ry, m, y = 0.005) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, l), m); s.rotation.set(-PI / 2, 0, ry); s.position.set(x, y, z); s.receiveShadow = true; world.add(s); return s; };
  strip(6, 70, 0, 61, 0, asphalt); strip(2, 66, -4, 63, 0, walk, 0.007); strip(2, 66, 4, 63, 0, walk, 0.007);   // main street (south)
  strip(6, 80, -72, 0, PI / 2, asphalt); strip(6, 80, 72, 0, PI / 2, asphalt); strip(6, 70, 0, -68, 0, asphalt); // streets out W, E, N

  // ---------- the fountain ----------
  const F = FOUNTAIN;
  SET.fountain = place('cw_fountain', v3(F.x, 0, F.z), 0, 1, null, { shadow: true });
  SET.fountainStreams = SET.fountain.getObjectByName('Streams');
  SET.fountainWater = makeWater({ name: 'fountain', center: v3(F.x, 0, F.z), radius: F.waterR, y: F.water, foam: 0.5 });
  for (const k of ['KyleRim', 'KyleSit', 'DanSplash', 'DanSit', 'KyleSplash', 'MiaRim', 'MiaEdge', 'MomWade', 'DanEdge']) {
    const n = SET.fountain.getObjectByName(k); if (n) { n.updateMatrixWorld(true); MAP[k[0].toLowerCase() + k.slice(1)] = n.getWorldPosition(v3(0, 0, 0)); }
  }
  MAP.fountain = v3(F.x, 0, F.z);
  MAP.danSpot = v3(-5.2, 0, -3.6); MAP.miaSpot = v3(-3.9, 0, -4.9); MAP.momSpot = v3(-6.0, 0, -5.6);
  MAP.cableExit = v3(0, 32, 0);

  // ---------- the cloud over the square (underside y 32, funnel / coin slot in the middle; SET.clink(k) pulses the slot glow) ----------
  SET.cloud = place('cw_storm_cloud', v3(0, 32, 0), 0, 1, null, { clone: true, shadow: false });
  SET.cloud.traverse(n => { if (!n.isMesh) return; n.castShadow = false; n.receiveShadow = false;
    if (n.material.name === 'Cloud') { n.material.emissive = new THREE.Color(0x221d2e); n.material.color.setScalar(0.85); n.material.fog = true; } });
  SET.cloudSwirl = SET.cloud.getObjectByName('CloudSwirl'); SET.cloudMist = SET.cloud.getObjectByName('Mist'); SET.cloudFunnel = SET.cloud.getObjectByName('Funnel');
  SET.cloudBreaks = Array.from({ length: 8 }, (_, k) => SET.cloud.getObjectByName('Break_' + k));
  SET.cloud.updateMatrixWorld(true); MAP.cableExit = SET.cloud.getObjectByName('CableExit').getWorldPosition(v3(0, 0, 0));   // (0, 36.05, 0): the slot
  const gm = n => { let m = null; SET.cloud.traverse(o => { if (o.isMesh && o.material.name === n) m = o.material; }); return m; };
  SET.slotMat = gm('GlowSlot'); SET.ringMat = gm('GlowRing'); const slot0 = SET.slotMat.emissiveIntensity, ring0 = SET.ringMat.emissiveIntensity;
  // the funnel's light (the CLINK pulse lights the billows): k 0 = idle glow, 1 = the flash; red = 1 turns the ring red (LAST TRY)
  SET.clinkLight = new THREE.PointLight(0xd8c8ff, 0, 60, 1.2); SET.clinkLight.position.copy(MAP.cableExit).add(v3(0, -3, 0)); world.add(SET.clinkLight);
  SET.clink = (k, red = 0) => { SET.slotMat.emissiveIntensity = slot0 * (0.6 + 3 * k); SET.ringMat.emissiveIntensity = ring0 * (0.6 + 2.5 * k);
    SET.ringMat.emissive.setRGB(0.78 + 0.22 * red, 0.62 * (1 - red), 1.0 * (1 - red) + 0.1 * red); SET.clinkLight.intensity = 40 * k;
    SET.clinkLight.color.setRGB(0.85 + 0.15 * red, 0.78 * (1 - red * 0.8), 1.0 * (1 - red * 0.85)); };
  // cloud break (line 45): k 0 whole .. 1 gone (the outer chunks drift out and sink away, the core thins)
  const brk0 = SET.cloudBreaks.map(b => b.position.clone());
  SET.cloudBreak = k => { SET.cloudBreaks.forEach((b, j) => { const p = brk0[j]; b.position.set(p.x * (1 + 0.9 * k), p.y + 6 * k, p.z * (1 + 0.9 * k)); b.scale.setScalar(1 - 0.5 * k); b.visible = k < 0.98; });
    SET.cloud.getObjectByName('CloudMain').scale.setScalar(1 - 0.85 * k); SET.cloudSwirl.scale.setScalar(1 - 0.85 * k); SET.cloudFunnel.visible = SET.cloudMist.visible = k < 0.4; SET.cloud.visible = k < 0.999; };
  home(SET.cloud); SET.cloudBreaks.forEach(home); [SET.cloudSwirl, SET.cloudMist, SET.cloudFunnel, SET.cloud.getObjectByName('CloudMain')].forEach(home);
  // inside the cloud (line 51): a hollow chamber at FRAMES.CLOUD
  SET.cloudInside = place('cw_cloud_inside', FRAMES.CLOUD.clone(), 0, 1, null, { shadow: false });
  SET.cloudInside.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = false; if (n.material.name === 'CloudIn') { n.material.side = THREE.DoubleSide; n.material.emissive = new THREE.Color(0x140f20); } } });

  // ---------- the sky claw + its cable (the acts move SET.claw; SET.clawOpen(k): 0 closed .. 1 open 38 deg; SET.setCable()) ----------
  // chrome needs something to reflect: an env map from the claw sky, on the chrome materials only (the rest keeps the lake look)
  const pm = new THREE.PMREMGenerator(E.renderer); SKIES.claw.mapping = THREE.EquirectangularReflectionMapping;
  SET.envClaw = pm.fromEquirectangular(SKIES.claw).texture; SKIES.claw.mapping = THREE.UVMapping; pm.dispose();
  SET.chrome = (root, k = 1) => root.traverse(n => { if (n.isMesh && /Chrome|Gunmetal/.test(n.material.name)) { n.material.envMap = SET.envClaw; n.material.envMapIntensity = k; n.material.needsUpdate = true; } });
  SET.claw = place('cw_sky_claw', v3(0, 9, 0), 0, 1, null, { clone: true, shadow: true }); SET.chrome(SET.claw, 1.3);
  SET.clawProngs = ['ProngA', 'ProngB', 'ProngC'].map(n => SET.claw.getObjectByName(n)); SET.clawTips = SET.clawProngs.map(p => p.getObjectByName(p.name + '_Tip'));
  const prong0 = SET.clawProngs.map(p => p.quaternion.clone()), tip0 = SET.clawTips.map(p => p.quaternion.clone());
  // k: 0 closed, 1 open (38 deg); flop: extra swing of the lower knuckles (radians, per prong array or one number)
  SET.clawOpen = (k, flop = 0) => SET.clawProngs.forEach((p, j) => { p.quaternion.copy(prong0[j]); p.rotateX(-0.66 * k);
    const f = Array.isArray(flop) ? flop[j] : flop; SET.clawTips[j].quaternion.copy(tip0[j]); SET.clawTips[j].rotateX(-f); });
  SET.clawLights = []; SET.claw.traverse(n => { if (n.isMesh && n.material.name === 'GlowCap') SET.clawLights.push(n.material); });
  SET.clawGlow = k => SET.clawLights.forEach(m => m.emissiveIntensity = k);   // the cap lights (the GLB's own strength is ~3)
  SET.clawNode = n => SET.claw.getObjectByName(n);                              // GrabHood, GrabBag, CowGrab, HugSpot, HoodieHang, CableTop
  // the braided steel cable from the cloud funnel down to the claw's eye (a unit tube scaled along its length every frame)
  const rope = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#7c8088'; g.fillRect(0, 0, w, h); for (let y = -h; y < h * 2; y += 16) { g.strokeStyle = 'rgba(30,32,38,0.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 24); g.stroke();
    g.strokeStyle = 'rgba(220,224,232,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 6); g.lineTo(w, y + 30); g.stroke(); } });
  rope.wrapS = rope.wrapT = THREE.RepeatWrapping;
  const cableMat = new THREE.MeshStandardMaterial({ map: rope, color: 0xd8dce4, roughness: 0.35, metalness: 0.6, envMap: SET.envClaw, envMapIntensity: 0.8 });
  SET.cable = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 10, 1, true), cableMat); SET.cable.castShadow = true; SET.cable.name = 'ClawCable'; world.add(SET.cable);
  // setCable(top, bottom?, scroll?): top = the funnel exit (default MAP.cableExit), bottom = the claw's CableTop (default)
  SET.setCable = (top = MAP.cableExit, bottom = null, scroll = 0) => { if (!bottom) { const ct = SET.clawNode('CableTop'); SET.claw.updateMatrixWorld(true); bottom = ct.getWorldPosition(v3(0, 0, 0)); }
    const d = top.clone().sub(bottom), L = d.length(); SET.cable.position.copy(bottom).addScaledVector(d, 0.5); SET.cable.scale.set(1, L, 1);
    SET.cable.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); rope.repeat.set(1, L / 1.2); rope.offset.y = scroll; SET.cable.visible = SET.claw.visible; SET._cableSet = true; };
  SET.claw.visible = false;   // HIDDEN BY DEFAULT: a shot that shows the claw sets SET.claw.visible = true (the cable follows it)
  home(SET.claw); SET.clawProngs.forEach(home); SET.clawTips.forEach(home);

  // ---------- the ring of the square ----------
  const ringFace = (x, z) => Math.atan2(-x, -z);                       // a front (+Z at ry 0) turned to the fountain
  const PAL = [ // house recolours: Wall, Shutter, DoorPaint, Roof
    { Wall: 0xf2e2c4, Shutter: 0x2f5a46, DoorPaint: 0x8a2a24, Roof: 0x6a4a3a }, { Wall: 0xc9dcd8, Shutter: 0x24405c, DoorPaint: 0xd8a030, Roof: 0x4a4a52 },
    { Wall: 0xf0c8b0, Shutter: 0x5a2a2a, DoorPaint: 0x2a5a3a, Roof: 0x5a3a30 }, { Wall: 0xe8e0a8, Shutter: 0x4a6a2a, DoorPaint: 0x2a3a6a, Roof: 0x6a5040 },
    { Wall: 0xd8c8e0, Shutter: 0x3a2a5a, DoorPaint: 0xb04030, Roof: 0x3e3e48 }, { Wall: 0xf4f0e6, Shutter: 0x8a3020, DoorPaint: 0x1f4f6f, Roof: 0x5e4436 },
    { Wall: 0xb8d0b0, Shutter: 0x6a4020, DoorPaint: 0xe0c060, Roof: 0x50463e }];
  const RING = [ // [model, angle (0 = south, +X = east), radius, palette]
    ['house_a', 1.95, 25.5, 0], ['house_c', 1.42, 25, 1], ['house_b', 0.94, 25.5, 2], ['house_d', 0.48, 26, 3],
    ['house_c', -0.49, 26, 4], ['house_a', -0.98, 25.5, 5]];
  SET.ringHouses = RING.map(([m, a, R, pk]) => { const x = Math.sin(a) * R, z = Math.cos(a) * R; return place(m, v3(x, 0, z), ringFace(x, z), 1, PAL[pk], { clone: true, shadow: true }); });
  SET.townhall = P('townhall', 18, -26, ringFace(18, -26), 1.25, { shadow: true }); MAP.townhall = v3(18, 0, -26);
  SET.shops = [[-4.9, -25.5, { PaintGreen: 0x7a2a3a }], [8.6, -24.8, { PaintGreen: 0x2a4a6a }]].map(([x, z, rc]) => P('ho_shop', x, z, ringFace(x, z), 1, { rc, clone: true, shadow: true }));
  MAP.clockTower = v3(2, 0, -30); MAP.school = v3(-22, 0, -22); MAP.pizza = v3(-26, 0, -1);
  MAP.cowSpot = v3(-20, 9.3, -19.6);
  const nodeW = (root, n) => { const o = root.getObjectByName(n); if (!o) return null; root.updateMatrixWorld(true); return o.getWorldPosition(v3(0, 0, 0)); };
  // landmarks (src/models/cw_landmarks.py): Pizza Pete's W (front +X), the clock tower N (22 u), the flat-roof school NW (front SE)
  if (E.G.cw_pizza_petes) { SET.pizzaPetes = P('cw_pizza_petes', -26, -1, PI / 2, 1, { shadow: true }); MAP.PizzaSign = nodeW(SET.pizzaPetes, 'PizzaSign'); MAP.pizzaDoor = nodeW(SET.pizzaPetes, 'DoorSpot'); }
  SET.towerHands = [];
  if (E.G.cw_clock_tower) { SET.tower = P('cw_clock_tower', 2, -30, ringFace(2, -30), 1, { shadow: true });
    for (const f of 'NESW') for (const k of ['HourHand', 'MinuteHand']) { const o = SET.tower.getObjectByName(k + '_' + f); if (o) SET.towerHands.push({ o, min: k === 'MinuteHand', q0: o.quaternion.clone() }); } }
  if (E.G.cw_school) { SET.school = P('cw_school', -24.5, -24.5, PI / 4, 1, { shadow: true }); MAP.school = v3(-24.5, 0, -24.5); const c = nodeW(SET.school, 'CowSpot'); if (c) MAP.cowSpot = c; }
  // the post clock (the 12:00 insert, line 20): SET.setClock(11, 59)
  SET.clock = P('cl_square_clock', -6.5, -8.5, ringFace(-6.5, -8.5), 1, { shadow: true }); MAP.clock = v3(-6.5, 0, -8.5);
  for (const n of ['ArmRoot', 'Claw', 'ArmSeg0', 'ArmSeg1', 'ArmSeg2', 'ArmHub', 'ArmKnuckle1', 'ArmKnuckle2', 'ClawPalm']) { const o = SET.clock.getObjectByName(n); if (o) o.visible = false; } // ('closest' clock arm: not in this story)
  const hands = ['HourHand', 'MinuteHand', 'HourHandB', 'MinuteHandB'].map(n => SET.clock.getObjectByName(n));
  const hand0 = hands.map(h => h && h.quaternion.clone());
  SET.setClock = (h, m) => { const ah = ((h % 12) + m / 60) / 12 * 2 * PI, am = m / 60 * 2 * PI;
    hands.forEach((o, k) => { if (!o) return; o.quaternion.copy(hand0[k]); o.rotateZ((k % 2 ? am : ah) * (k < 2 ? -1 : 1)); });
    for (const h of SET.towerHands) { h.o.quaternion.copy(h.q0); h.o.rotateZ(-(h.min ? am : ah)); } };   // the tower shows the same time
  SET.setClock(11, 59);

  // ---------- square dressing (none of it in the basin, the aisles or the SE lens side) ----------
  SET.lamps = [];
  for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + 0.39, x = Math.sin(a) * 10.5, z = Math.cos(a) * 10.5; SET.lamps.push(P('st_lamp_classic', x, z, ringFace(x, z) + PI, 1)); }
  for (const a of [0.9, 2.2, -2.0, -0.7]) { const x = Math.sin(a) * 13.2, z = Math.cos(a) * 13.2; P('st_bench_park', x, z, ringFace(x, z), 1); }
  // Claw Day banners + lantern strings (banner text CLAW DAY)
  const banTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26);
    g.fillStyle = '#2a1a12'; g.textAlign = 'center'; g.font = '900 92px Cap'; g.fillText('CLAW', w / 2, 170); g.fillText('DAY', w / 2, 280);
    g.strokeStyle = '#2a1a12'; g.lineWidth = 12; g.lineCap = 'round'; const cx = w / 2, cy = 380; g.beginPath(); g.arc(cx, cy - 30, 26, 0, 2 * PI); g.stroke();
    for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(cx + s * 14, cy - 8); g.quadraticCurveTo(cx + s * 50, cy + 30, cx + s * 22, cy + 70); g.stroke(); }
    g.font = '700 30px Cap'; g.fillText('BUTTER UP!', w / 2, 486); });
  banTex.flipY = false;
  SET.banners = [[-9, 4, 1.2], [9, -5, -2.0], [-10.5, -11.5, 0.7]].map(([x, z, ry]) => { const b = P('fs_banner_pole', x, z, ry, 1, { clone: true, shadow: true });
    b.traverse(n => { if (n.isMesh && n.material.name === 'FestivalBanner') { n.material.map = banTex; n.material.color.set(0xffffff); n.material.needsUpdate = true; } }); return b; });
  // lantern strings between neighbouring lamps (the string is 10.1 wide: scaled to the 8.0 gap)
  for (const k of [0, 2, 3, 5, 6]) { const a = SET.lamps[k].position, b = SET.lamps[(k + 1) % 8].position, m = a.clone().add(b).multiplyScalar(0.5);
    const d = b.clone().sub(a); place('fs_lantern_string', v3(m.x, 0.25, m.z), Math.atan2(-d.z, d.x), 1, null, { sx: d.length() / 10.1 }); }
  // the butter stall (south-east edge, behind the lens side; its sign says BUTTER)
  const stallTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f6e7b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a3a12'; g.textAlign = 'center'; g.font = '900 78px Cap'; g.fillText('BUTTER', w / 2, 92); });
  stallTex.flipY = false;
  SET.stall = P('fs_stall', 10.6, 9.2, ringFace(10.6, 9.2), 1, { clone: true, shadow: true });
  SET.stall.traverse(n => { if (n.isMesh && n.material.name === 'StallSign') { n.material.map = stallTex; n.material.color.set(0xffffff); n.material.needsUpdate = true; } });
  P('st_trashcan', 12.6, 3.4, 0.3, 1); P('st_planter', -13.4, 6.2, 0.8, 1); P('st_planter', 14.2, -6.4, 0.2, 1); P('st_hydrant', 7.4, 14.8, 0.4, 1); P('st_postbox', -7.8, 15.6, 0.6, 1);
  P('st_crates', 12.2, 10.6, 0.2, 1); P('nt_oak', 17, -15, 0.4, 0.9); P('nt_oak2', -17.6, 12.4, 1.3, 0.85); P('nt_birch', 19.2, 12.0, 0.6, 0.9); P('nt_oak', -15.0, -14.0, 2.1, 0.8);
  P('nt_bush_round', 15.4, 8.8, 0.3, 0.8); P('nt_bush_round', -14.8, 9.4, 1.1, 0.75); P('st_flowerbed', 13.8, -9.8, 0.9, 1); P('st_flowerbed', -12.6, 15.0, 2.3, 1);

  // ---------- main street (south) ----------
  const sh = (m, x, z, ry, pk) => place(m, v3(x, 0, z), ry, 1, PAL[pk], { clone: true, shadow: true });
  SET.danHouse = sh('house_d', -11, 51, PI / 2, 5);           // Daniel's porch (front +X)
  SET.kyleHouse = sh('house_b', 18, 42, -PI / 2, 2);          // Kyle's house (front -X)
  sh('house_a', -11, 33, PI / 2, 1); sh('house_c', -11, 69, PI / 2, 3); sh('house_a', 18, 60, -PI / 2, 4); sh('house_c', 18, 78, -PI / 2, 0); sh('house_b', -11, 87, PI / 2, 6);
  MAP.porchDan = v3(-6.4, 0.45, 51.2); MAP.porchMia = v3(-6.4, 0.45, 50.0); MAP.porchDeckY = 0.45;
  SET.kyleTable = P('fs_picnic_table', 12.4, 41.6, PI / 2 - 0.2, 1, { shadow: true }); MAP.kyleTable = v3(12.4, 0, 41.6); MAP.kyleSeat = v3(12.9, 0, 41.0);
  P('cl_bike', 14.6, 38.2, 0.9, 1); P('st_hedge', 9.8, 48.0, PI / 2, 1); P('nt_oak2', 14.0, 47.5, 0.6, 0.8); P('st_lamp_classic', 5.4, 44, -PI / 2, 1); P('st_lamp_classic', -5.4, 60, PI / 2, 1);
  for (let z = 30; z <= 92; z += 6.4) { if (z < 48 || z > 54) P('st_picket_fence', -5.2, z, PI / 2, 1); if (z < 39 || z > 45) P('st_picket_fence', 7.6, z + 2.2, PI / 2, 1); }
  P('st_postbox', -4.6, 47.0, PI / 2, 1); P('in_plant_pot', -6.2, 54.6, 0.4, 1, { y: 0.45 }); P('in_plant_pot', -6.3, 47.2, 1.4, 1, { y: 0.45 }); P('cl_bike', -8.6, 43.4, 2.3, 1);

  // ---------- rings 2-3 of the town (aerials), no shadows ----------
  const far = [];
  for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI + 0.2; if (Math.abs(Math.sin(a / 2)) < 0.12) continue; far.push([a, 46 + (k % 3) * 2]); }
  for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * PI + 0.05; if (Math.abs(Math.sin(a / 2)) < 0.08) continue; far.push([a, 70 + (k % 2) * 3]); }
  const HM = ['house_a', 'house_c', 'house_b', 'house_d'];
  far.forEach(([a, R], k) => { const x = Math.sin(a) * R, z = Math.cos(a) * R; place(HM[k % 4], v3(x, 0, z), ringFace(x, z), 1, PAL[k % 7], { clone: true, shadow: false }); });
  for (let k = 0; k < 40; k++) { const a = k / 40 * 2 * PI + 0.11, R = 36 + (k % 4) * 9; const x = Math.sin(a) * R, z = Math.cos(a) * R; if (Math.abs(x) < 6 && z > 0) continue;
    P(['nt_oak', 'nt_pine_tall', 'nt_oak2', 'nt_birch'][k % 4], x, z, k * 1.3, 0.8 + (k % 3) * 0.1, { shadow: false }); }

  // ---------- interiors (big rooms for the zoomed-out lens; front wall removable) ----------
  const room = (O, Wd, Dp, Ht, wallMat, floorMat, name) => {
    const g = new THREE.Group(); g.name = name; g.position.copy(O); world.add(g);
    const fl = addBox(g, [Wd, 0.2, Dp], [0, -0.1, 0], floorMat); fl.name = 'Floor';
    const bk = addBox(g, [Wd, Ht, 0.3], [0, Ht / 2, -Dp / 2 - 0.15], wallMat); bk.name = 'WallBack';
    const l = addBox(g, [0.3, Ht, Dp], [-Wd / 2 - 0.15, Ht / 2, 0], wallMat); l.name = 'WallLeft';
    const r = addBox(g, [0.3, Ht, Dp], [Wd / 2 + 0.15, Ht / 2, 0], wallMat); r.name = 'WallRight';
    const c = addBox(g, [Wd, 0.3, Dp], [0, Ht + 0.15, 0], std(0xf0ece4)); c.name = 'Ceiling';
    const f = addBox(g, [Wd, Ht, 0.3], [0, Ht / 2, Dp / 2 + 0.15], wallMat); f.name = 'WallFront'; f.visible = false;
    return g;
  };
  // kitchen (placeholder shell until cw_kitchen_room; furniture at the shotlist spots)
  const wp = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fb592'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 8, y * 32 + 10, 4, 0, 2 * PI); g.fill(); } });
  wp.wrapS = wp.wrapT = THREE.RepeatWrapping; wp.repeat.set(6, 2.5);
  const kfl = new THREE.MeshStandardMaterial({ map: E.planks(0x9a6a40, 7), roughness: 0.7 }); kfl.map.wrapS = kfl.map.wrapT = THREE.RepeatWrapping; kfl.map.repeat.set(3, 3);
  if (E.G.cw_kitchen_room) {   // src/models/cw_kitchen.py: wallpaper + wainscot, backsplash, window over the sink, back door, the hall (left wall, z 0.8)
    SET.kitchen = new THREE.Group(); SET.kitchen.name = 'Kitchen'; SET.kitchen.position.copy(FRAMES.KIT); world.add(SET.kitchen);
    SET.kitchenRoom = place('cw_kitchen_room', v3(0, 0, 0), 0, 1, null, { parent: SET.kitchen, shadow: true });
    const wf = SET.kitchenRoom.getObjectByName('WallFront'); if (wf) wf.visible = false;
  } else SET.kitchen = room(FRAMES.KIT, 16, 13, 5.5, new THREE.MeshStandardMaterial({ map: wp, roughness: 0.85 }), kfl, 'Kitchen');
  const KI = (n, x, y, z, ry = 0, s = 1, o = {}) => place(n, v3(x, y, z), ry, s, o.rc || null, { parent: SET.kitchen, ...o });
  // chairs round the table (Mia jumps off one in 9: SET.kChairs[1] is hers, at MAP.kMiaSeat), the fridge in the back-left corner
  if (E.G.cw_kitchen_chair) SET.kChairs = [[0.6, -2.05, 0], [1.95, -1.2, -PI / 2], [-0.95, -1.2, PI / 2], [0.4, -0.35, PI]].map(([x, z, ry]) => KI('cw_kitchen_chair', x, 0, z, ry, 1, { shadow: true, clone: true }));
  if (E.G.cw_fridge) SET.kFridge = KI('cw_fridge', -6.6, 0, -5.85, 0, 1, { shadow: true });
  SET.kTable = KI('bt2_kitchen_table', 0.5, 0, -1.2, 0, 1, { shadow: true });
  SET.kCounter = KI('bt2_kitchen_counter', 0.5, 0, -6.5, 0, 1, { shadow: true });
  SET.kCoatHook = KI('bt2_raincoat_hook', -5.2, 0, -6.45, 0, 1, { shadow: true });
  KI('in_ceiling_lamp', 0.5, 5.5, -1.2); KI('in_rug', 0.5, 0.01, -1.0, 0, 1.4); KI('in_coat_rack', -7.4, 0, 1.6, PI / 2);
  MAP.kTable = v3(0.5, 0, -1.2); MAP.kDanSeat = v3(0.6, 0, -2.0); MAP.kMiaSeat = v3(1.9, 0, -1.2); MAP.kFridge = v3(-6.4, 0, -5.4); MAP.kCalendar = v3(-2.6, 2.7, -6.45); MAP.kHall = v3(-8, 0, 0.8);
  // ---------- Pizza Pete's arcade (cw_arcade_room 20 x 16 x 6.5 at FRAMES.ARC; WallFront hidden: the lens stands in the open front) ----------
  SET.arcade = place('cw_arcade_room', FRAMES.ARC.clone(), 0, 1, null, { shadow: true });
  SET.arcade.getObjectByName('WallFront').visible = false; home(SET.arcade.getObjectByName('WallFront'));
  const AI = (n, x, y, z, ry = 0, s = 1, o = {}) => place(n, v3(x, y, z), ry, s, o.rc || null, { parent: SET.arcade, ...o });
  // the claw machine: free-standing, facing +Z, 2+ u of floor behind it (the shot through the glass hides GlassBack)
  SET.machine = AI('cw_claw_machine', -4.0, 0, -3.6, 0, 1, { shadow: true, clone: true }); SET.chrome(SET.machine, 0.8);
  // a second machine (blue-trimmed) and the cabinets along the back and left walls (none of them blue next to Daniel: purple / green / orange)
  AI('cw_claw_machine', -6.4, 0, -6.6, 0.35, 1, { rc: { CabRed: 0x6a2a9a, CabRedScuffed: 0x6a2a9a }, clone: true });
  SET.cabinets = [[-1.4, -7.3, 0, 0x2a8a3a], [0.0, -7.3, 0, 0xd86a1a], [1.4, -7.3, 0, 0x8a2a9a], [2.8, -7.3, 0, 0xd8b81a], [-9.3, -1.2, PI / 2, 0xc8282c], [-9.3, 0.2, PI / 2, 0x2a8a8a]]
    .map(([x, z, ry, c]) => AI('cw_arcade_cabinet', x, 0, z, ry, 1, { rc: { CabPaint: c }, clone: true, shadow: true }));
  SET.stool = AI('cw_stool', -4.0, 0, -2.1, 0, 1, { shadow: true }); SET.chrome(SET.stool, 0.8);
  AI('cw_stool', -1.4, 0, -6.2, 0.4); AI('cw_stool', 1.4, 0, -6.1, -0.3);
  AI('in_plant_pot', 8.8, 0, 6.6, 0.3); AI('in_poster', -9.8, 3.0, 4.2, PI / 2);
  // the machine's handles: mini claw on the gantry, screen, coin slot, glass panes
  const mn = n => SET.machine.getObjectByName(n);
  SET.mini = { gx: mn('GantryX'), gz: mn('GantryZ'), cable: mn('MiniCable'), hub: mn('MiniHub'), prongs: ['A', 'B', 'C'].map(k => mn('MiniProng' + k)), tips: ['A', 'B', 'C'].map(k => mn('MiniProng' + k + '_Tip')),
    grab: mn('MiniGrab'), flap: mn('ChuteFlap'), stick: mn('Stick'), glassBack: mn('GlassBack'), glassFront: mn('GlassFront'), prize: mn('PrizeSpot'), chute: mn('ChuteSpot'), coin: mn('CoinSlot') };
  const M0 = { gx: SET.mini.gx.position.clone(), gz: SET.mini.gz.position.clone(), hub: SET.mini.hub.position.clone(), cs: SET.mini.cable.scale.y,
    pr: SET.mini.prongs.map(p => p.quaternion.clone()), tp: SET.mini.tips.map(p => p.quaternion.clone()) };
  // setMini(x, z, drop, open, flop): gantry offsets in machine units (three x / z, about +-0.45), drop = how far the claw is lowered
  // (0 at the top .. ~0.85 to the prize floor), open 0 closed .. 1 open, flop = knuckle swing (radians)
  SET.setMini = (x = 0, z = 0, drop = 0, open = 0, flop = 0) => { const m = SET.mini;
    m.gx.position.copy(M0.gx); m.gx.position.x += x; m.gz.position.copy(M0.gz); m.gz.position.z += z;
    m.hub.position.copy(M0.hub); m.hub.position.y -= drop; m.cable.scale.y = 0.16 + drop;
    m.prongs.forEach((p, j) => { p.quaternion.copy(M0.pr[j]); p.rotateX(-0.66 * open); m.tips[j].quaternion.copy(M0.tp[j]); m.tips[j].rotateX(-flop); }); };
  [SET.mini.gx, SET.mini.gz, SET.mini.hub, SET.mini.cable, SET.mini.flap, SET.mini.stick, SET.mini.glassBack, ...SET.mini.prongs, ...SET.mini.tips].forEach(home);
  // the machine screen (TRY AGAIN / 3 TRIES ...): SET.screen(text, color)
  const scrC = document.createElement('canvas'); scrC.width = 256; scrC.height = 88; const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace; scrT.flipY = false;
  SET.machine.traverse(n => { if (n.isMesh && n.material.name === 'Screen') { n.material = new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false }); n.material.name = 'ScreenLive'; } });
  SET.screen = (text = 'PLAY!', col = '#3cf0ff', blink = 1) => { const g = scrC.getContext('2d'); g.fillStyle = '#04101a'; g.fillRect(0, 0, 256, 88);
    g.fillStyle = 'rgba(60,240,255,0.08)'; for (let y = 0; y < 88; y += 4) g.fillRect(0, y, 256, 1);
    g.globalAlpha = blink; g.fillStyle = col; g.font = '900 46px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 46); g.globalAlpha = 1; scrT.needsUpdate = true; SET._scr = text; };
  SET.screen('3 TRIES');
  // cabinet screens: a little attract-mode canvas each (static colours)
  SET.cabinets.forEach((c, k) => { const t = canvasTex(128, 96, (g, w, h) => { g.fillStyle = ['#081030', '#200818', '#04201a', '#201a04', '#180428', '#04181e'][k];
    g.fillRect(0, 0, w, h); const r = E.rng(k * 977 + 4111); r(); r(); for (let i = 0; i < 26; i++) { g.fillStyle = ['#ff3ea0', '#3cf0ff', '#ffd23f', '#7bff6a'][i % 4]; g.fillRect(r() * w, r() * h, 6, 6); }
    g.fillStyle = '#fff'; g.font = '900 18px Cap'; g.textAlign = 'center'; g.fillText(['HI 9990', 'PRESS START', 'LEVEL 3', '1UP', 'GAME OVER', 'INSERT COIN'][k], w / 2, h - 12); }); t.flipY = false;
    c.traverse(n => { if (n.isMesh && n.material.name === 'GlowScreen') { n.material = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); } }); });
  // the prizes: 26 bears in tiny hoodies piled in the glass (clones: hoodie colours vary, never blue), + the hero bear (hidden)
  const HC = [0xd83030, 0x30a040, 0xf08a20, 0x8a40c0, 0xf2c230, 0xe85aa0, 0x20a0a0, 0xffffff], FC = [0x9a7048, 0xc89a6a, 0x6a4a30, 0xe0c8a0];
  SET.bears = []; const pr = SET.mini.prize; SET.machine.updateMatrixWorld(true); const pc = SET.machine.worldToLocal(pr.getWorldPosition(v3(0, 0, 0)));
  const rb = E.rng(91731); for (let i = 0; i < 5; i++) rb();
  for (let k = 0; k < 30; k++) { const r = rb, x = (r() - 0.5) * 1.05, z = (r() - 0.5) * 1.05;
    if (x < -0.18 && z > 0.18) continue;   // keep the chute well (front-left) clear
    const y = pc.y + 0.02 + (k % 3) * 0.07 + (0.36 - Math.hypot(x, z)) * 0.18;
    const b = place('cw_bear', v3(x, Math.max(pc.y, y), z), r() * 6.28, 0.95 + r() * 0.15, { HoodiePaint: HC[k % HC.length], Fur: FC[k % 4] }, { parent: SET.machine, rx: (r() - 0.5) * 1.4, rz: (r() - 0.5) * 1.2, shadow: false });
    SET.bears.push(b); }
  SET.bear = place('cw_bear', v3(0, -50, 0), 0, 1, { HoodiePaint: 0xd83030, Fur: 0x9a7048 }, { shadow: true }); SET.bear.visible = false; home(SET.bear);
  SET.bearArms = [SET.bear.getObjectByName('ArmL'), SET.bear.getObjectByName('ArmR')]; SET.bearHoodie = SET.bear.getObjectByName('Hoodie');
  SET.bearArms.forEach(home); home(SET.bearHoodie);
  // the room's own light (only while the arcade look is on: pink and teal from the tubes, warm over the pizza, white over the machine)
  SET.arcLights = [[0xff4aa0, 14, [-4, 5.2, -7.2]], [0x3cf0e8, 12, [-9.2, 5.0, 1.0]], [0xffb060, 16, [7.6, 3.0, -2.0]], [0xfff0e0, 10, [-3.6, 3.6, -1.2]]].map(([c, k, p]) => {
    const l = new THREE.PointLight(c, 0, 14, 1.6); l.position.set(...p); l.userData.k = k; l.visible = false; SET.arcade.add(l); return l; });
  MAP.aMachine = v3(-4.0, 0, -3.6); MAP.aStool = v3(-4.0, 0, -2.1); MAP.aDan = v3(-2.6, 0, -1.6);
}

const KIDS = [];
export function cast(E) {
  const { makeChar, crowdAv, CH, THREE, SET, RBX, AVMETA } = E;
  for (const n of RBX7) if (RBX['../rbx7/' + n]) { RBX[n] = RBX['../rbx7/' + n]; delete RBX['../rbx7/' + n]; }
  if (RBX.av7_daniel_tee && !AVMETA.av7_daniel_tee && AVMETA.av2_daniel) AVMETA.av7_daniel_tee = { ...AVMETA.av2_daniel };
  makeChar('dan', { av: 'av2_daniel', glasses: true });   // Daniel: glasses (on EVERY face: faces/dg_*, src/faces_glasses.py), blue hoodie, the narrator
  makeChar('mia', { av: 'av2_sophie' });                  // Mia, 8 (the lake's Sophie avatar)
  makeChar('mom', { av: 'av2_mom' });
  if (!AVMETA.av_remy) AVMETA.av_remy = { skin: [0.776, 0.541, 0.369], height: 1.04, faces: { ...((AVMETA.av2_friend || {}).faces || {}) } };
  makeChar('kyle', { av: 'av_remy' });                    // Kyle: av_remy at 1.04 (props: cw_backpack / cw_hotdogs, act-wired)
  for (let i = 0; i < NC; i++) makeChar('c' + i, { av: avc(CROWD_IDS[i]) }); // townsfolk c0..c23 (adults)
  for (let k = 0; k < NK; k++) { const id = 'c' + (NC + k), av = avc(KID_IDS[k]); makeChar(id, { av });   // kids c24..c44
    const meta = E.AVMETA[av] || { height: 1 }, inner = CH[id].g.children[0]; inner.scale.multiplyScalar(KID_H[k] / (meta.height || 1)); KIDS.push(id); }
  SET.KIDS = KIDS; SET.ADULTS = Array.from({ length: NC }, (_, i) => 'c' + i);
  // boat2 QA_LOOK fix kept: cut a face window out of Sophie's ponytail hair so Mia's eyes read (head-local, the face looks down -Z)
  // QA (s7): the same window is cut out of Kyle's av_remy fringe (it hung over his eyes: his face read blank in 6, 23-25, 43)
  const faceWin = (id, zc, ytop, xw) => { const mh = CH[id] && CH[id].P.HeadMesh && CH[id].P.HeadMesh.children.find(n => n.isMesh && /Accessory/.test(n.name));
  if (mh) { let g = mh.geometry.clone(); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, keep = [];
    for (let i = 0; i < p.count; i += 3) { let cx = 0, cz = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 3; j++) { cx += p.getX(i + j) / 3; cz += p.getZ(i + j) / 3; y0 = Math.min(y0, p.getY(i + j)); y1 = Math.max(y1, p.getY(i + j)); }
      if (!(cz < zc && y0 < ytop && y1 > -0.62 && Math.abs(cx) < xw)) keep.push(i); }
    const ng = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) { const n = a.itemSize, arr = new a.array.constructor(keep.length * 3 * n);
      keep.forEach((i, q) => { for (let j = 0; j < 3 * n; j++) arr[q * 3 * n + j] = a.array[i * n + j]; }); ng.setAttribute(k, new THREE.BufferAttribute(arr, n, a.normalized)); }
    ng.computeBoundingSphere(); mh.geometry = ng; } };
  faceWin('mia', -0.5, 0.3, 0.5); faceWin('kyle', -0.5, 0.42, 0.62);
  // ---------- the buttered yellow raincoats (cw_raincoat_kid, R6 stud space): Coat_Torso + Coat_Hood on the torso joint,
  // Coat_ArmL / Coat_ArmR on the shoulder joints, so they follow every pose. SET.coat(id, on = true, buttered = true).
  // Default (reset): Mia wears hers from line 17, the kids theirs on lines 20-50, buttered. Mia's hood is left off (ponytail).
  SET.coats = {};
  const CG = E.G.cw_raincoat_kid;
  if (CG) {
    // QA (s7): the coat's stand-up collar rose to y 1.31 (torso space, the neck is at 1.0) and covered Mia's mouth and, side-on,
    // her whole face (17-19, 27-29, 46-49). Squash everything above the neck to 30 % (the collar ends at ~1.08, under the chin)
    CG.scene.traverse(m => { if (!m.isMesh || m.userData.qaCollar || !/^(CoatBody|ButterTorso)/.test(m.name)) return;
      const g = m.geometry.clone(), pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y > 0.98) pa.setY(i, 0.98 + (y - 0.98) * 0.3); }
      g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); m.geometry = g; m.userData.qaCollar = true; });
    const TINT = [0xffffff, 0xffffff, 0xfff4b8, 0xffffff, 0xf0c878, 0xffffff, 0xffffff, 0xffeea0]; // oilskin yellow; a few lemon / mustard
    const mk = (id, k) => { const ch = CH[id]; if (!ch) return; const list = [], butter = []; let paint = null;
      for (const [n, j] of [['Coat_Torso', 'Torso'], ['Coat_Hood', 'Torso'], ['Coat_ArmL', 'ArmL'], ['Coat_ArmR', 'ArmR']]) {
        if (id === 'mia' && n === 'Coat_Hood') continue;
        const src = CG.scene.getObjectByName(n); if (!src || !ch.P[j]) continue; const o = src.clone(true); o.position.set(0, 0, 0); ch.P[j].add(o);
        o.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true;
          if (m.material.name === 'CoatPaint') { if (!paint) { paint = m.material.clone(); paint.color.set(TINT[k % TINT.length]); } m.material = paint; }
          if (/^Butter/.test(m.name) || m.material.name === 'ButterGloss') butter.push(m); });
        o.visible = false; list.push(o); }
      SET.coats[id] = { list, butter, paint }; };
    mk('mia', 0); KIDS.forEach((id, k) => mk(id, k + 1));
    SET.coat = (id, on = true, buttered = true) => { const c = SET.coats[id]; if (!c) return;
      c.list.forEach(o => o.visible = on); c.butter.forEach(m => m.visible = buttered); if (c.paint) c.paint.roughness = buttered ? 0.16 : 0.34; };
  }
}

export function reset(E, t, i) {
  for (const h of HOME) {
    const o = h.o; if (o.parent !== h.parent) h.parent.add(o);
    o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v;
  }
  const S_ = E.SET; if (S_.setClock) S_.setClock(11, 59);
  S_._cableSet = false; if (S_.clawGlow) S_.clawGlow(3); if (S_.clink) S_.clink(0);
  if (S_.coat) for (const id of Object.keys(S_.coats)) S_.coat(id, id === 'mia' ? (i >= 17 && i <= 50) : (i >= 20 && i <= 50), true);
}

export function after(E, t, i) {
  const S_ = E.SET; if (S_.setCable && !S_._cableSet) S_.setCable(); // the cable follows the claw unless the shot set it itself
  // under the cloud the windows of the square glow a little (the claw look is not a night look: no stars, no moon)
  if (E.curLookName === 'claw') E.setWindows(0.55);
  const arc = E.curLookName === 'arcade'; for (const l of S_.arcLights || []) { l.visible = arc; l.intensity = arc ? l.userData.k : 0; }
}

export function surface(p, E) {
  if (p.x > 250) return 'wood';                                     // interiors
  if (p.x > -7.3 && p.x < -5.8 && p.z > 45.6 && p.z < 56.5) return 'wood'; // Daniel's porch
  const r = Math.hypot(p.x, p.z);
  if (r < 34 || Math.abs(p.x) < 5) return 'stone';                  // the square, the street
  return 'grass';
}
