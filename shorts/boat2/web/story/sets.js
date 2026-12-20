// "Dad's New Boat" — the world and the cast (sets author). Loaded first; the engine calls, in order:
//   build(E)  once: the outdoor world + the interiors (put handles the acts need on E.SET)
//   cast(E)   once: makeChar() for everybody
//   reset(E, t, i)  every frame, BEFORE the line's shot runs: put every story prop back in its default state
//   surface(p, E)   footstep surface under a world point: 'wood' | 'stone' | 'grass' (audio.py knows these)
// ASSETS / RBX_ASSETS list every GLB the story uses (assets/<name>.glb, assets/rbx/<name>.glb).
//
// THE HARBOUR (docs/shotlist.md §0.1; three.js units, Y up, water y = 0, Daniel ~2.14 tall):
//   land + quay at y 1.6, the quay wall face along z = -6 (bt2_quay modules, steps at x -18..-11 with rowboats),
//   a cobbled quay street z -6..8, house rows at z 13 / 30 (Daniel's house_a at x 8), the townhall belfry behind;
//   the pier x -4..4 from z -6 to -38 (8 x bt2_pier_seg, deck 1.6), the pier head x -8..8, z -38..-45 (bt2_pier_head),
//   bt2_podium at (0, 1.6, -43.8) facing +Z, Dad's new boat (bt2_boat_new under bt2_boat_tarp) at (10.6, 0, -41.5),
//   bow -Z, port side on the pier head's east face, its stern line from CleatStern to MoorBollard (7.4, 1.6, -38.4);
//   the trawlers on the pier's west side (x -6.5, z -14 / -24 / -32), the harbour office at (16, 1.6, -2);
//   the breakwater at z -100 with a gap x -6..6, the lighthouse on its east tip, black rocks beyond; the wreck far out at WRECK.
//   Interiors far away: BED (300, 0, 0), KIT (340, 0, 0).
// Handles for the acts are on E.SET (see the end of build()); SET.MAP has every named spot as a Vector3.
// reset() puts every story prop back (transform, parent, visibility, morphs) each frame, so a shot can move anything freely.

export const SHORE = -6;                   // the quay wall face (the sea is z < SHORE)
export const DECK_Y = 1.6;                 // land, quay, pier and pier-head deck height
export const DOCK = { x: 0, z0: SHORE, z1: -38, top: DECK_Y }; // the pier (kept under the placeholder's name)
export const BED = [300, 0, 0], KIT = [340, 0, 0], WRECK = [0, 0, -400];
export const BOAT_AT = [10.6, 0, -41.5];   // NewBoatMoor: the boat's origin (waterline), bow toward -Z

const BT2 = ['bt2_boat_new', 'bt2_boat_tarp', 'bt2_pier_seg', 'bt2_pier_seg_ladder', 'bt2_pier_head', 'bt2_quay', 'bt2_quay_open', 'bt2_quay_steps', 'bt2_podium',
  'bt2_boat_old', 'bt2_boat_broken', 'bt2_trawler', 'bt2_breakwater', 'bt2_lighthouse', 'bt2_sea_rocks', 'bt2_monster_jaws', 'bt2_monster_eye', 'bt2_monster_body',
  'bt2_name_bowl', 'bt2_knife', 'bt2_boat_key', 'bt2_rope_coil', 'bt2_ladder', 'bt2_wallet', 'bt2_pancakes', 'bt2_kitchen_table', 'bt2_kitchen_counter', 'bt2_raincoat_hook',
  'bt2_boathouse', 'bt2_lobster_pots', 'bt2_barrels', 'bt2_fish_crate', 'bt2_net_floats', 'bt2_buoys', 'bt2_beanie', 'bt2_guard_cap'];
export const ASSETS = ['house_a', 'house_b', 'house_c', 'house_d', 'townhall', 'bed', 'nightstand', 'chair', 'door', 'curtain', 'frame', 'rock',
  'st_trashcan', 'st_picket_fence', 'st_gate', 'st_lamp_classic', 'st_bench_park', 'st_hedge', 'st_flowerbed', 'st_crates', 'st_planter', 'st_postbox', 'st_hydrant',
  'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall', 'nt_bush_round', 'nt_bush_flower', 'nt_grass_tuft', 'nt_rocks_shore',
  'in_rug', 'in_lamp_table', 'in_lamp_floor', 'in_bookshelf_full', 'in_toy_box', 'in_poster', 'in_wardrobe', 'in_ceiling_lamp', 'in_plant_pot',
  'fs_rowboat', 'fs_lifebuoy_post', 'fs_bell_post', 'fs_torch', 'fs_stall', ...BT2];
// townsfolk: crowdAv(i) for i < NC (the lake's hand-picked order, neighbours never alike)
export const NC = 36;
const CROWD_IDS = [4, 6, 22, 9, 15, 13, 19, 2, 11, 25, 7, 28, 16, 31, 10, 34, 0, 21, 12, 29, 3, 24, 14, 40, 5, 33, 8, 41, 18, 36, 20, 30, 26, 38, 23, 44];
export const RBX_ASSETS = ['av2_daniel', 'av2_dad', 'av2_mom', 'av2_mayor', 'av2_sophie', 'av_crowd_19', 'av_crowd_10', 'av_crowd_28',
  ...CROWD_IDS.map(n => 'av_crowd_' + String(n).padStart(2, '0')), 'm_mailbox', 'm_pine'];

// story looks (optional): same fields as the engine's LOOKS
export const LOOKS = {};

// ground height under (x, z)
function ground(x, z) {
  if (x > 250) return 0;                                                   // interiors
  if (z >= SHORE) return Math.abs(x) < 130 ? DECK_Y : 0;                   // the town and the quay
  if (Math.abs(x) <= 4.2 && z >= -38) return DECK_Y;                       // the pier
  if (Math.abs(x) <= 8.2 && z >= -45.2) return DECK_Y;                     // the pier head
  return 0;                                                                // the sea (characters swim at y 0)
}

const HOME = [];                                  // props reset() puts back every frame
function home(o) { if (!o) return o; HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible }); return o; }
const MORPHS = [];                                // meshes with morph targets (the tarp): influences back to 0

export function build(E) {
  const { THREE, PI, v3, world, place, P, inst, addBox, std, tex, canvasTex, fence, gate, makeWater, room, windowIn, outsideBackdrop, rng, FRAMES, SET, setGround, G, LAMP_FX } = E;
  const has = n => !!G[n];
  setGround(ground);
  FRAMES.BED = v3(...BED); FRAMES.KIT = v3(...KIT); FRAMES.WRECK = v3(...WRECK);
  const MAP = SET.MAP = {}; SET.spots = MAP; SET.deckY = SET.pierDeck = DECK_Y;
  const Y = DECK_Y;
  // a GLB's empties into SET.MAP (world positions), first come first served
  const spotsOf = (o, names) => { o.updateMatrixWorld(true); for (const n of names) { const e = o.getObjectByName(n); if (e && !MAP[n]) MAP[n] = e.getWorldPosition(v3(0, 0, 0)); } };
  const retext = (o, matName, w, h, draw) => { const t = canvasTex(w, h, draw); t.flipY = false; o.traverse(n => { if (n.isMesh && n.material.name === matName) { n.material = n.material.clone(); n.material.map = t; n.material.needsUpdate = true; } }); return o; };

  // ---------- the sea: the lake's Reflector water, big enough for the sail-out and the far wreck frame ----------
  SET.sea = makeWater({ name: 'sea', center: v3(0, 0, SHORE - 330 + 0.2), w: 900, d: 660, shore: { p: [0, SHORE + 0.2], n: [0, -1] } });

  // ---------- the quay: stone wall modules along z = SHORE (face toward the sea), the pier root open, steps at x -20 ----------
  for (let k = -5; k <= 5; k++) {
    const x = k * 20, n = k === 0 || k === 1 ? 'bt2_quay_open' : k === -1 ? 'bt2_quay_steps' : 'bt2_quay'; // k 1: the boathouse slipway
    const q = place(n, v3(x, 0, SHORE), 0, 1, null, { shadow: true });
    if (k === -1) { SET.quaySteps = q; spotsOf(q, ['StepsTop', 'StepsBottom']); }
  }
  // the quay street behind the apron (z 4 .. 9), front gardens and the town ground beyond
  const LAND = 240;
  const cob = new THREE.Mesh(new THREE.PlaneGeometry(260, 5.2), new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 260 * 0.9, 5.2 * 0.9), color: 0xc8c0b4, roughness: 0.95 }));
  cob.rotation.x = -PI / 2; cob.position.set(0, Y + 0.004, 4 + 2.6 - 0.05); cob.receiveShadow = true; world.add(cob);
  const kerb = new THREE.Mesh(new THREE.BoxGeometry(260, 0.14, 0.32), new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', 80, 0.2), color: 0xb8b2a8, roughness: 1 }));
  kerb.position.set(0, Y + 0.02, 9.25); kerb.receiveShadow = true; world.add(kerb);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, LAND), new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', 400 * 0.12, LAND * 0.12), color: 0x9fbf78, roughness: 1 }));
  grass.rotation.x = -PI / 2; grass.position.set(0, Y - 0.01, 9.2 + LAND / 2); grass.receiveShadow = true; world.add(grass);
  // beyond the quay modules: plain banks down to the water at both ends (seen only far away)
  for (const s of [-1, 1]) { const b = addBox(world, [140, Y + 1.2, 16], [s * (110 + 70), (Y - 1.2) / 2, SHORE + 8], std(0x6a6458, { roughness: 1 })); b.castShadow = false; }

  // ---------- the town (the lake's houses at y 1.6, turned to face the sea; neighbours always differ) ----------
  const HX = [-44, -31, -18, -5, 8, 21, 34, 47];
  const HV = [['house_c', 1, 0xfff4ea, null, 0x2f4a6a], ['house_b', 0, 0xf6ffee, 0x7a3a2a, null], ['house_d', 0, 0xfffaf0, 0x5a2a1a, 0x2a4a3a], ['house_d', 1, 0xf2f8ff, null, null],
    ['house_a', 0, null, null, null], // Daniel's house (8, 13)
    ['house_c', 0, 0xffeedd, 0x3a4a6a, 0x8a2a20], ['house_b', 1, 0xfff0f0, 0x2a4a6a, 0x6a2a2a], ['house_a', 1, 0xf4fff4, 0x2a4a3a, 0x2a3a5a]];
  const LOUVER = { house_a: [132, 24, 20], house_b: [44, 82, 55], house_c: [93, 117, 93], house_d: [22, 22, 24] };
  const house = (x, z, v) => {
    const rc = {}; if (v[2]) rc.Wall = v[2]; if (v[3]) rc.Shutter = v[3]; if (v[4]) rc.DoorPaint = v[4];
    const o = place(v[0], v3(x, Y, z), PI, 1, rc, { clone: true, shadow: true }); if (v[1]) o.scale.x = -1;
    if (v[3]) { // the louver texture is already painted: re-tint by the ratio new / old
      const c = new THREE.Color(v[3]), a = LOUVER[v[0]]; c.convertLinearToSRGB();
      const k = [c.r * 255 / Math.max(a[0], 18), c.g * 255 / Math.max(a[1], 18), c.b * 255 / Math.max(a[2], 18)].map(q => Math.pow(Math.min(q, 6), 2.2));
      o.traverse(n => { if (n.isMesh && n.material.name === 'Louver') n.material.color.setRGB(k[0], k[1], k[2]); });
    }
    return o;
  };
  HX.forEach((x, i) => { const o = house(x, 13, HV[i]); if (x === 8) SET.danHouse = o; });
  const BV = [['house_b', 1, 0xfff6e8], ['house_a', 1, 0xf4fff4, 0x2a4a3a, 0x2a3a5a], ['house_c', 1, 0xfff0e6], ['house_d', 0, 0xfff8f0, 0x6a2a20], ['house_a', 0, 0xfff4f4, 0x1a1a1a, 0x1a2a4a]];
  [-24, -10, 4, 18, 32].forEach((x, i) => house(x, 30, BV[i]));
  SET.townhall = P('townhall', -14, 44, PI + 0.05, 1.25, { shadow: true }); // its belfry over the roofs (16a)
  // street lamps along the quay street: irregular spacing, one old pole leaning
  for (const [x, z, ry, rz] of [[-38.5, 8.6, PI + 0.1, 0], [-27.0, 8.6, PI - 0.05, 0], [-15.2, 8.7, PI + 0.02, 0], [-6.6, 8.6, PI + 0.12, 0], [12.6, 8.6, PI + 0.04, 0],
    [25.0, 8.6, PI + 0.3, 0.06], [37.6, 8.6, PI - 0.15, 0], [-24.5, -4.9, 0.1, 0], [-9.0, -4.9, -0.06, 0], [9.0, -4.9, 0.05, 0], [27.5, -4.9, 0.2, 0]]) P('st_lamp_classic', x, z, ry, 1, { rz });
  P('st_hydrant', 19.4, 8.4, 0.6); P('st_postbox', -13.4, 9.9, -0.2); P('st_bench_park', -3.2, 7.9, PI); P('st_bench_park', 26.4, -3.5, 0.04); P('st_trashcan', -4.9, 8.3, 0.3); P('st_trashcan', 13.4, -4.3, 0.6);
  // Daniel's front garden (the lake's): fence line at z 9.6, his gate at x 8
  fence(5.95, 9.6, 0, 0.7); fence(3.1, 9.6, 0.01, 0.68); fence(10.05, 9.6, 0, 0.7); fence(12.85, 9.6, -0.01, 0.62);
  SET.danGate = gate(8, 9.6, 0);
  place('m_mailbox', v3(9.6, Y, 9.2), PI + 0.06, 0.36); P('st_flowerbed', 4.6, 10.8, 0.04, 0.82); P('st_trashcan', 11.9, 10.7, 0.3);
  fence(-8.1, 9.6, 0, 0.7); fence(-1.9, 9.6, 0, 0.7); gate(-5, 9.6, 0.2); P('st_hedge', -33.7, 10.2, 0, 0.98); P('st_hedge', 17.9, 10.2, 0.02);
  P('nt_oak', -17.8, 22, 0.4, 1.15); P('nt_pine_tall', 40.5, 20, 0.3, 1.1); P('nt_oak2', 14.4, 18.5, 1.1, 0.92); P('nt_birch', 27.4, 19.6, 1.3);
  P('nt_oak2', -36.5, 21, 2.6, 1.0); P('nt_birch', -52.0, 18, 0.2, 0.95); P('nt_pine_tall', 55, 24, 1.2, 1.05);
  inst('nt_grass_tuft', [[-6.9, 10.0, 0.2, 0.8], [-3.1, 9.9, 1.3, 0.7], [2.3, 9.95, 4.4, 0.8], [6.9, 10.0, 0.6, 0.6], [13.2, 10.0, 2.2, 0.8], [19.6, 9.95, 0.9, 0.7]]);

  // ---------- the quay at work: the fish stall, crates, rowboats at the steps ----------
  const stall = P('fs_stall', -12.6, -1.2, PI + 0.08, 1, { shadow: true });
  retext(stall, 'StallSign', 512, 128, (g, w, h) => {
    g.fillStyle = '#e9dcbc'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f5a6a'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#e9dcbc'; g.fillRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#2f5a6a'; g.font = '900 74px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FRESH FISH', w / 2, h / 2 + 4);
    for (const x of [34, w - 34]) { g.beginPath(); g.arc(x, h / 2, 9, 0, 2 * PI); g.fill(); }
  });
  P('st_crates', -10.2, -2.6, 0.2, 0.5); P('st_crates', -15.0, -2.2, -0.3, 0.45); P('st_crates', 3.4, -0.9, 0.5, 0.42); P('st_crates', -6.2, -4.2, 0.9, 0.4);
  SET.rowboats = [[-12.4, -10.8, PI / 2 - 0.12], [-15.6, -11.6, PI / 2 + 0.2], [-22.6, -9.6, PI / 2 - 0.3], [-26.0, -10.4, PI / 2 + 0.08]].map(([x, z, ry], k) => {
    const b = P('fs_rowboat', x, z, ry, 1, { y: 0, shadow: true }); b.userData.bob = { y: 0, ph: k * 1.7, a: 0.05 }; return b; });

  // ---------- the pier: 8 timber segments, a ladder on two of them; lamps every 8 u alternating sides ----------
  SET.pier = new THREE.Group(); SET.pier.name = 'Pier'; world.add(SET.pier);
  for (let k = 0; k < 8; k++) place(k === 2 || k === 5 ? 'bt2_pier_seg_ladder' : 'bt2_pier_seg', v3(0, 0, SHORE - 4 * k), 0, 1, null, { parent: SET.pier, shadow: true });
  SET.pierLamps = [[3.62, -7.8], [-3.62, -15.8], [3.62, -23.8], [-3.62, -31.8]].map(([x, z], k) => P('st_lamp_classic', x, z, x > 0 ? -PI / 2 : PI / 2, 1, { y: 1.8, rz: k === 2 ? 0.03 : 0 }));
  const buoyPost = (x, z, ry) => retext(P('fs_lifebuoy_post', x, z, ry, 1, { shadow: true }), 'NoSwimSign', 512, 256, (g, w, h) => {
    const r = rng(41); g.fillStyle = '#ece4d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8221c'; g.fillRect(10, 10, w - 20, 70);
    g.strokeStyle = '#a8221c'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#f4ecdc'; g.font = '900 50px Cap'; g.textAlign = 'center'; g.fillText('HARBOUR', w / 2, 64);
    g.fillStyle = '#141414'; g.font = '900 52px Cap'; g.fillText('NO SWIMMING', w / 2, 140); g.fillStyle = '#a8221c'; g.font = '900 40px Cap'; g.fillText('DEEP WATER', w / 2, 202); // QA_STORY: was NO FISHING FROM THE PIER, read on "Everybody here fishes" (4a)
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(120,100,80,${0.15 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 14, 2 + r() * 8, r() * 3, 0, 2 * PI); g.fill(); }
  });
  buoyPost(-3.55, -11.9, PI / 2); buoyPost(-7.55, -43.2, PI / 2 - 0.1);
  P('st_crates', -2.9, -9.6, 0.4, 0.46); P('st_crates', 2.9, -24.4, -0.3, 0.42);

  // ---------- the pier head, the podium, the corner lamps ----------
  SET.pierHead = place('bt2_pier_head', v3(0, 0, -38), 0, 1, null, { shadow: true });
  spotsOf(SET.pierHead, ['DanielSpot', 'MayorSpot', 'PodiumSpot', 'EdgeSpot', 'SplashSpot', 'NewBoatMoor', 'MoorBollard', 'LampSpotSW', 'LampSpotSE', 'CrowdMin', 'CrowdMax']);
  SET.moorBollard = SET.pierHead.getObjectByName('MoorBollard');
  for (const n of ['LampSpotSW', 'LampSpotSE']) { const p = MAP[n]; P('st_lamp_classic', p.x, p.z, p.x < 0 ? PI / 2 : -PI / 2, 1, { y: p.y }); }
  SET.podium = place('bt2_podium', v3(0, Y, -43.8), 0, 1, null, { shadow: true });
  P('st_crates', -6.7, -44.0, 0.2, 0.5); P('st_crates', 6.9, -39.0, -0.5, 0.4);

  // ---------- the fleet: bt2_trawler x 3 (recoloured), moored either side of the pier; the LAST is act3's "bigger boat" ----------
  LAMP_FX.bt2_trawler = { halo: 1.2 }; LAMP_FX.bt2_boat_old = { halo: 1.0 }; LAMP_FX.bt2_lighthouse = { halo: 5.5 };
  SET.trawlers = [[9.4, -22.5, 0x8a3a2e, 0xe8e0cc, PI / 2 + 0.04], [-6.9, -21.6, 0x4e6e52, 0xece6d4, PI / 2 - 0.03], [-6.9, -32.2, 0x2c3034, 0xe2dac6, PI / 2 + 0.02]]
    .map(([x, z, hc, cc, ry], k) => { const b = place('bt2_trawler', v3(x, 0, z), ry, 1, { HullPaint: hc, CabinPaint: cc }, { clone: true, shadow: true }); b.userData.bob = { ph: 0.9 + k * 2.1, a: 0.04 }; return b; });
  // ---------- SALLY, Dad's old boat (bt2_boat_old): only in line 4 (at SallyMoor) and line 5 (heading for the rocks) ----------
  // A wrapper group shaped like act1's stand-in (bow toward -Z; userData.bow / stern / win) so act1 can take SET.sally as is.
  SET.sally = new THREE.Group(); SET.sally.name = 'Sally'; world.add(SET.sally); SET.sally.position.set(-6.6, 0, -12.5);
  { const m = place('bt2_boat_old', v3(0, 0, 0), PI / 2, 1, null, { parent: SET.sally, shadow: true }); SET.sally.userData = { model: m, bow: new THREE.Group(), stern: new THREE.Group(), win: null };
    m.traverse(n => { if (n.isMesh && n.material && n.material.name === 'Window') SET.sally.userData.win = n.material; }); }
  SET.sally.visible = false;
  // the wreck (bt2_boat_broken): line 5's "broke in half", at the WRECK frame among act1's rocks
  SET.wreck = new THREE.Group(); SET.wreck.name = 'Wreck'; world.add(SET.wreck); SET.wreck.position.copy(FRAMES.WRECK);
  place('bt2_boat_broken', v3(0, 0, 0), PI / 2, 1, null, { parent: SET.wreck, shadow: true }); SET.wreck.visible = false;

  // ---------- the sea: the breakwater (gap x -6..6), the lighthouse on its east tip, the black rocks beyond ----------
  SET.breakwater = new THREE.Group(); SET.breakwater.name = 'Breakwater'; world.add(SET.breakwater);
  for (const x of [-56, -36, -16, 16, 36, 56]) place('bt2_breakwater', v3(x, 0, -100), PI, 1, null, { parent: SET.breakwater, shadow: true });
  SET.lighthouse = place('bt2_lighthouse', v3(8, 2.2, -100), 0, 1, null, { shadow: true });
  { // the rotating beam act3 turns (LH.userData.beam: rotation.y, visible at dusk / night); hidden by reset otherwise
    SET.lighthouse.updateMatrixWorld(true); const ls = SET.lighthouse.getObjectByName('LampSpot');
    const ly = ls ? SET.lighthouse.worldToLocal(ls.getWorldPosition(v3(0, 0, 0))).y : 12.9;
    const bp = new THREE.Group(); bp.position.y = ly; SET.lighthouse.add(bp);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(3.2, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: true }));
    beam.rotation.z = PI / 2; beam.position.set(20, 0, 0); bp.add(beam); SET.lighthouse.userData.beam = bp; bp.visible = false; }
  // rocks where act3's sail-out expects them (REEF 6.6, -112.5 first: the one the boat passes close by in 52a)
  SET.seaRocks = new THREE.Group(); SET.seaRocks.name = 'SeaRocks'; world.add(SET.seaRocks);
  for (const [k, x, z, ry, s] of [['RockM', 6.6, -112.5, 1.7, 0.9], ['RockL', -15, -112, 0.4, 0.7], ['RockL', 16.5, -118, 2.1, 0.8], ['RockM', -3.5, -131, 1.2, 1.0], ['RockS', -17, -126, 3.0, 1.3], ['RockL', 9, -150, 0.9, 0.9]]) {
    const r = place('bt2_sea_rocks', v3(x, 0, z), ry, s, null, { parent: SET.seaRocks, clone: true, shadow: true });
    for (const n of ['RockS', 'RockM', 'RockL']) { const o = r.getObjectByName(n); if (o) { o.visible = n === k; if (n === k) o.position.set(0, 0, 0); } }
  }
  // the monster's jaws (act3 raises them at JAWP and drives JawUpper / JawLower; hidden everywhere else)
  SET.jaws = place('bt2_monster_jaws', v3(7.2, -14, -49.6), 0.7, 1, null, { shadow: true }); SET.jaws.visible = false;
  // hand props the acts pick up (hidden until a shot shows them)
  SET.knife = place('bt2_knife', v3(0, -50, 0), 0, 1.45, null, {}); SET.knife.visible = false;
  // QA_LOOK: bt2_knife carries its leather sheath over the blade, so the knife in Mia's hand (45) showed no blade at all: the
  // sheath (Leather + Stitch) stays on the boat (act3's BOAT.sheath), the knife in the hand is bare steel; 1.45x to read on a phone
  SET.knife.traverse(n => { if (n.isMesh && /^(Leather|Stitch)$/.test(n.material && n.material.name)) n.visible = false; });
  SET.key = place('bt2_boat_key', v3(0, -50, 0), 0, 1, null, {}); SET.key.visible = false;
  // ---------- the boathouse (bt2_boathouse) on the quay east of the pier, doors + slipway to the sea (quay module k 1 is open) ----------
  LAMP_FX.bt2_boathouse = { halo: 1.6, pool: 3.2 };
  SET.boathouse = place('bt2_boathouse', v3(20, Y, -1), PI, 1, null, { shadow: true }); spotsOf(SET.boathouse, ['OfficeSpot', 'SlipwayEnd', 'DoorLamp']);
  // ---------- harbour dressing (bt2_* 4.12): 2-4 pieces on every pier segment (at the kerbs, the walkway stays clear), the quay ----------
  const dress = (n, x, z, ry, o = {}) => { const d = place(n, v3(x, o.y ?? Y, z), ry, o.s || 1, null, { clone: true, shadow: true });
    for (const h of o.hide || []) { const c = d.getObjectByName(h); if (c) c.visible = false; } return d; };
  const crates = (x, z, ry, n = 2) => { for (let k = 0; k < n; k++) dress('bt2_fish_crate', x + 0.03 * k, z - 0.02 * k, ry + 0.12 * k, { y: Y + 0.3 * k }); };
  for (const [x, z, ry] of [[-3.0, -14.2, 0.4], [3.1, -29.5, 2.2], [-6.4, -40.2, 1.1], [3.0, -17.4, 1.3]]) P('bt2_rope_coil', x, z, ry, 1, { y: Y });
  crates(-3.05, -7.6, 0.1); dress('bt2_lobster_pots', 2.75, -12.6, PI / 2 + 0.1); dress('bt2_barrels', -3.0, -16.6, 0.4, { s: 0.9 });
  dress('bt2_net_floats', 0.6, -20.2, 0.05, { hide: ['NetRail'] }); crates(-3.05, -24.2, -0.2, 3); dress('bt2_lobster_pots', -2.7, -28.2, -PI / 2 + 0.05);
  dress('bt2_barrels', 2.9, -32.6, 2.0, { s: 0.9 }); crates(-3.0, -35.8, 0.3, 1); dress('bt2_net_floats', -9.4, -38.9, 0, { hide: ['NetRail'] });
  crates(-9.2, -1.8, 0.2, 2); crates(-16.3, -3.3, -0.4, 1); dress('bt2_lobster_pots', 12.6, -2.4, 0.3); dress('bt2_barrels', 26.0, 0.9, 1.0);
  dress('bt2_buoys', 25.12, -1.2, PI / 2, { y: Y }); dress('bt2_net_floats', -31, -3.6, 0.02); dress('bt2_lobster_pots', -35.4, -4.3, -0.2); dress('bt2_barrels', -40.5, -2.6, 2.4);

  // ---------- Dad's new boat, under its tarp, and its stern line ----------
  const BA = v3(...BOAT_AT);
  SET.boat = SET.boatNew = place('bt2_boat_new', BA, PI / 2, 1, null, { shadow: true });
  SET.tarp = place('bt2_boat_tarp', BA, PI / 2, 1, null, { shadow: true });
  SET.tarp.traverse(n => { if (n.isMesh && n.morphTargetInfluences) MORPHS.push(n); });
  spotsOf(SET.boat, ['CleatBow', 'CleatStern', 'MoorPoint', 'DeckSpot', 'DeckSpot2', 'TillerSpot', 'RailSpotF', 'RailSpotB', 'ClimbSpotF', 'ClimbSpotB', 'BowTip', 'SternTip', 'MastTop', 'KnifeSpot', 'NameCenterF', 'NameCenterB']);
  // the mooring line: a sagging rope from the stern cleat to the bollard (a child of the boat, so it follows a bob)
  {
    const a = MAP.CleatStern.clone(), b = MAP.MoorBollard.clone().add(v3(0, 0.38, 0)), pts = [];
    for (let k = 0; k <= 16; k++) { const u = k / 16, p = a.clone().lerp(b, u); p.y -= 0.55 * 4 * u * (1 - u); pts.push(SET.boat.worldToLocal(p)); }
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 6), new THREE.MeshStandardMaterial({ color: 0xc8b48a, roughness: 0.9 }));
    rope.castShadow = true; rope.name = 'MoorLine'; SET.boat.add(rope); SET.moorLine = rope;
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 14), rope.material); loop.rotation.x = PI / 2; loop.position.copy(b).add(v3(0, -0.14, 0)); world.add(loop); SET.moorLoop = loop;
  }

  // ---------- interiors: the lake's room() kit ----------
  const I = (g, n, x, y, z, ry = 0, s = 1, o = {}) => place(n, v3(x, y, z), ry, s, o.rc || null, { parent: g, ...o });
  // Daniel's bedroom (lines 7-10)
  const b = room(FRAMES.BED, 0x8fb2d6, 0x9a6b42, 1.5); windowIn(b, 1.5); outsideBackdrop(b, 1.5);
  I(b, 'bed', -3.4, 0, -2.4, 0, 1, { rc: { Blanket: 0x2f6fde } });
  I(b, 'nightstand', -1.5, 0, -4.02, 0.03); I(b, 'in_lamp_table', -1.62, 1.0, -4.12, 0.4);
  I(b, 'in_toy_box', -4.6, 0, 1.4, PI / 2 + 0.1); I(b, 'in_poster', -5.44, 3.1, -0.6, PI / 2);
  I(b, 'in_wardrobe', 4.7, 0, -3.4, -PI / 2); I(b, 'in_rug', 0.6, 0, 0.4, 0.12); I(b, 'in_bookshelf_full', -5.12, 0, 3.4, PI / 2); I(b, 'in_lamp_floor', 4.6, 0, 3.8, 0.6);
  SET.curtainL = I(b, 'curtain', 0.8, 2.5, -4.3, 0, 1, { rc: { Curtain: 0x3f5fa0 } }); SET.curtainR = I(b, 'curtain', 2.2, 2.5, -4.3, PI, 1, { rc: { Curtain: 0x3f5fa0 } });
  // the kitchen (lines 11-13): the counter along the back wall, the ceiling lamp; act 1 brings the table, chairs and stove
  const k = room(FRAMES.KIT, 0xe8d8b0, 0x7a5534, 1.8); windowIn(k, 1.8); outsideBackdrop(k, 1.8);
  I(k, 'in_ceiling_lamp', 0.3, 5.85, 0.6, 0); I(k, 'in_plant_pot', 4.6, 0, -3.8, 1.1); I(k, 'in_rug', 0.3, 0, 1.6, 0.05);
  MAP.KitchenTable = v3(KIT[0] + 0.3, KIT[1], KIT[2] + 1.3);
  // the kitchen kit (bt2_kitchen_*): the counter under the window (sink at x 1.8), the table (top 1.25 = act1's TABLE_H),
  // the coat board where act1 had it; Dad's raincoat (DadCoat) is gone from the morning on (line 13: the empty hook)
  I(k, 'bt2_kitchen_counter', 1.6, 0, -4.45, 0, 1, { shadow: true });
  SET.table = I(k, 'bt2_kitchen_table', 0.3, 0, 1.3, 0, 1, { shadow: true }); spotsOf(SET.table, ['PlateSpot']);
  SET.coatHook = I(k, 'bt2_raincoat_hook', -4.4, 0, -4.42, 0, 1, { shadow: true }); SET.dadCoat = SET.coatHook.getObjectByName('DadCoat');

  // ---------- the named spots the acts read (shotlist §0.1; the GLB empties above win) ----------
  const put = (n, x, y, z) => { if (!MAP[n]) MAP[n] = v3(x, y, z); };
  put('PierDeck', 0, Y, -20); put('PlaqueSpot', 2.8, Y, -7); put('BannerSpot', 0, Y, -6.5); put('QuayWork', -2.2, Y, -11);
  put('SallyMoor', -6.6, 0, -12.5); put('OfficeSpot', 16, Y, -2); put('JawsSpot', 8.5, 0, -47.5); put('BreakwaterGap', 0, 0, -100); put('LighthouseSpot', 8, 2.2, -100);
  put('WreckSpot', ...WRECK);
  SET.MAP = MAP;

  // props reset() restores every frame
  for (const o of [SET.boat, SET.tarp, SET.moorLine, SET.moorLoop, SET.podium, ...SET.rowboats, ...SET.trawlers, SET.sally, SET.wreck, SET.jaws, SET.knife, SET.key, SET.lighthouse.userData.beam]) home(o);
  for (const n of ['JawUpper', 'JawLower']) home(SET.jaws.getObjectByName(n));
  SET.boat.traverse(n => { if (n.name && /^(Sail|Boom|Tiller|SailFull|SailSlack|SailFurled|NameF_|NameB_|NamePencil)/.test(n.name)) home(n); });
  SET.tarp.traverse(n => { if (n.name && /^Tie_/.test(n.name)) home(n); });
}

export function cast(E) {
  const { makeChar, crowdAv } = E;
  makeChar('dan', { av: 'av2_daniel', glasses: true });          // Daniel: glasses (on EVERY face: faces/dg_*, src/faces_glasses.py), blue hoodie, the narrator
  makeChar('mia', { av: 'av2_sophie' });                         // Mia, 8 (the lake's Sophie avatar)
  makeChar('mom', { av: 'av2_mom' });
  makeChar('dad', { av: 'av2_dad' });
  makeChar('mayor', { av: 'av2_mayor', fmap: { smile: 'f_c_grin', happy: 'f_c_grin' } });
  makeChar('fish1', { av: 'av_crowd_19' }); makeChar('fish2', { av: 'av_crowd_10' }); makeChar('guard', { av: 'av_crowd_28' });
  for (let i = 0; i < NC; i++) makeChar('c' + i, { av: crowdAv(i) }); // townsfolk c0..c35
  // hats (bt2_beanie / bt2_guard_cap, built for a 0.54-wide R6 head): scaled to the avatar's HeadMesh, attached to it
  const { CH, G, place, THREE, v3, PI } = E;
  const hat = (id, name, col, o = {}) => { const ch = CH[id]; if (!ch || !G[name] || !ch.P || !ch.P.HeadMesh) return null;
    ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh; hm.geometry.computeBoundingBox();
    const bb = hm.geometry.boundingBox.clone().applyMatrix4(hm.matrixWorld), sz = bb.getSize(v3(0, 0, 0)), c = bb.getCenter(v3(0, 0, 0));
    for (const a of [...hm.children]) if (/Accessory/.test(a.name) && !/Glass/i.test(a.name) && new THREE.Box3().setFromObject(a).max.y > bb.max.y - 0.02) a.visible = false; // the hair under the hat
    const h = place(name, v3(c.x, bb.max.y - sz.y * (o.dy ?? 0.3), c.z + (o.dz ?? 0)), PI, Math.max(sz.x, sz.z) / 0.54 * (o.s ?? 1.04), col ? { Knit: col } : null, { clone: true });
    hm.attach(h); return h; };
  hat('fish1', 'bt2_beanie', 0x9a4a2a); hat('fish2', 'bt2_beanie', 0x8a9658); hat('guard', 'bt2_guard_cap', null, { dy: 0.24 });
  // QA_LOOK: Sophie's ponytail hair hangs its bangs over the eyes, so Mia's face (big in 8, 9, 39, 45, 54, 56) never read.
  // Cut a face window out of the hair mesh (head-local: head is +-0.6, the face looks down -Z): drop the triangles in front of
  // the face (centroid z < -0.5, |x| < 0.5) that reach below the brow (min y < 0.3) and above the chin (max y > -0.62).
  // The fringe above the brow, the side locks and the long hair over the shoulders stay.
  const mh = CH.mia && CH.mia.P.HeadMesh && CH.mia.P.HeadMesh.children.find(n => n.isMesh && /Accessory/.test(n.name));
  if (mh) { let g = mh.geometry.clone(); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, keep = [];
    for (let i = 0; i < p.count; i += 3) { let cx = 0, cz = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 3; j++) { cx += p.getX(i + j) / 3; cz += p.getZ(i + j) / 3; y0 = Math.min(y0, p.getY(i + j)); y1 = Math.max(y1, p.getY(i + j)); }
      if (!(cz < -0.5 && y0 < 0.3 && y1 > -0.62 && Math.abs(cx) < 0.5)) keep.push(i); }
    const ng = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) { const n = a.itemSize, arr = new a.array.constructor(keep.length * 3 * n);
      keep.forEach((i, q) => { for (let j = 0; j < 3 * n; j++) arr[q * 3 * n + j] = a.array[i * n + j]; }); ng.setAttribute(k, new THREE.BufferAttribute(arr, n, a.normalized)); }
    ng.computeBoundingSphere(); mh.geometry = ng; }
  // QA_LOOK: the white fender on bt2_boat_new's port hull read as a lit candle in the close shots by the hull (41, 55):
  // a navy fender instead (the shared FenderWhite material is cloned for this one mesh, so the hull's white trim stays white)
  const fen = E.SET.boat && E.SET.boat.getObjectByName('Hull_FenderWhite');
  if (fen && fen.material) { fen.material = fen.material.clone(); fen.material.color.set(0x1c3350); fen.material.roughness = 0.55; }
}

export function reset(E, t, i) {
  const { SET } = E;
  for (const h of HOME) {
    const o = h.o; if (o.parent !== h.parent) h.parent.add(o);
    o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v;
  }
  for (const m of MORPHS) m.morphTargetInfluences.fill(0);
  // the boat: furled sail, no pencil outline; the tarp is on it until it flies off in line 27
  SET.boat.traverse(n => { if (n.name === 'SailFull' || n.name === 'SailSlack' || n.name.startsWith('NamePencil')) n.visible = false; });
  SET.tarp.visible = (i ?? 0) < 27;
  // everything moored bobs on the swell (pure functions of t)
  SET.boat.position.y = 0.035 * Math.sin(t * 1.1); SET.boat.rotation.z = 0.012 * Math.sin(t * 0.8 + 0.6);
  SET.tarp.position.y = SET.boat.position.y; SET.tarp.rotation.z = SET.boat.rotation.z;
  for (const b of SET.rowboats) { const u = b.userData.bob; b.position.y = u.y + u.a * Math.sin(t * 1.3 + u.ph); b.rotation.z = 0.03 * Math.sin(t * 0.9 + u.ph); }
  for (const b of SET.trawlers) { const u = b.userData.bob; b.position.y = u.a * Math.sin(t * 0.9 + u.ph); b.rotation.z = 0.01 * Math.sin(t * 0.7 + u.ph); }
  // SALLY + the wreck (act1 keeps its stand-ins off once these GLBs load): line 4 moored at SallyMoor (still, Dad stands on
  // her foredeck); line 5 heading for the rocks in the fog (act1's stand-in path), then on 'broken' the wreck on the rocks
  const L = i ?? 0, CUR = E.CUR || {}, W = E.FRAMES.WRECK;
  SET.sally.visible = L === 4 || (L === 5 && CUR.tag !== 'broken');
  SET.wreck.visible = L === 5 && CUR.tag === 'broken';
  if (L === 5 && CUR.tag !== 'broken') { const lt = CUR.lt || 0, k = Math.min(1, Math.max(0, lt / (CUR.d || 1)));
    SET.sally.position.set(W.x - 1.5 + k * 1.6, 0.08 * Math.sin(lt * 2.5), W.z + 7 - k * 5); SET.sally.rotation.set(0.1 * Math.sin(lt * 2.5 + 0.6), -0.2, 0.05 * Math.sin(lt * 1.7)); }
  if (L === 5 && CUR.tag === 'broken') { SET.wreck.position.set(W.x + 0.4, 0, W.z - 4.6); SET.wreck.rotation.set(0, 0.6, 0); }
  if (SET.dadCoat) SET.dadCoat.visible = L < 11;
  SET.danGate.userData.hinge && (SET.danGate.userData.hinge.rotation.y = 0);
  SET.curtainL.position.x = 0.8; SET.curtainR.position.x = 2.2;
}

// after the shot: line 5 (before the crash) puts Dad at SALLY's helm, as act1's stand-in did, when the act placed nobody
export function after(E, t, i) {
  const { SET, CH, CUR, S, v3 } = E;
  if (i === 5 && SET.sally && SET.sally.visible && CH.dad && !CH.dad.g.visible && CUR.tag !== 'broken') {
    SET.sally.updateMatrixWorld(true); const p = SET.sally.localToWorld(v3(0, 0.86, -0.3));
    S('dad', p, SET.sally.rotation.y, { t: CUR.lt || 0, face: 'scared', scared: 0.3, calm: true });
  }
}

export function surface(p, E) {
  if (p.x > 250) return 'wood';                                                         // interiors
  if (p.z < SHORE + 0.4) return 'wood';                                                 // the pier, the pier head, the boat
  if (p.z < 9.2) return 'stone';                                                        // the quay, the quay street
  return 'grass';
}
