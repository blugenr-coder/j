// s14 "Never Climb the Mountain" - THE VILLAGE (web/story/m14/town14v.js). The village-decoration part of the redo (docs/audit14/
// REDO_PLAN.md V11, the user's "decorate the village more, add more details"). Called by town14.js at its end (after the blockout
// town, the burned half, the living half and the bakery are placed). It does not move any anchor (SET.MAP.*) or house.
//
//   GROUND      the plain green plate gets the photo grass texture (grass_col.jpg); stone-paver SIDEWALKS (x +-4..6.4) on both sides of
//               the cobbled street (the west one soot-stained), t12_kerb kerb stones, cobble paths from the east sidewalk to every
//               living house and from the street end to the family's stoop, grass tufts / clover on the lawns.
//   GREENERY    oaks / birches / pines in the back gardens and round the home, hedges between the east houses, round bushes, flower
//               bushes, raised flower beds (t14_town_flowerbed), potted plants (t14_town_pot / pots).
//   STREET      st_lamp_classic street lamps (halo + light pool at night), paper-lantern strings and a pennant bunting run, benches,
//               a post box, a hydrant, a trash can, a bicycle, barrels, crates, the cart, a wash line, a finger-post at the path gate
//               (t14_town_signpost), chimney SMOKE (deterministic sprites, not from the cold bakery chimney).
//   BAKERY      t14_town_breadbay on the shop window (three tiers of sculpted loaves, the back panel glows at night), the
//               t14_town_chalkboard on the sidewalk, potted geraniums at the door, the t14_town_breadstall market stall at the
//               square end (z 21). The OVEN BROKEN card (town14.js) is untouched; the door corridor (L10 push-in) stays clear.
//   PORCH       the family home: t14_town_rocker (left of the stoop), a side table with the hurricane lantern (t14_town_lantern, glows),
//               a pot cluster (right), a geranium pot, a picket fence each side of the front garden, a mailbox post.
//   LANDSCAPE   rolling hills all round the valley (a height field outside r ~100 of the town, kept clear of the mountain's foot),
//               tree lines on them (instanced pines / oaks), a wood along the mountain's east / west / north foot.
//   TOWNSFOLK   36 extras v0..v35 (VILLAGERS; adult + kid crowd avatars as #13). SET.townAfter(E, t, i) (sets.js after()) poses
//               them every frame for the town's mode, a pure function of story time:
//                 evening (L0-1)  out on the sidewalks / porches / at the well and the bread stall, some with lanterns, all
//                                 looking up at the mountain, a flinch on "roars"
//                 day (mday)      walkers along both sidewalks, shoppers at the stall and the bakery window, kids at the well
//                 panic (L23-28)  running south down the sidewalks, pointing from the porches
//                 watch (L29-33)  a crowd at the south end either side of the home, lanterns, scared -> cheering after "stopped"
//                 sleep (other mnight lines) the street empty, two night owls with lanterns on porches, half the windows dark
//                 dawn (mdawn)    neighbours on porches and in yards waving up at the sky
//               An act can force a mode with E.CUR.townMode = 'panic' | ... | 'none' (cleared every frame) and keep spots clear
//               with E.CUR.townClear = [[x, z, r], ...]. An extra is hidden when it would stand within 1.3 of a main character
//               (any active non-v character), cover one from the camera, stand within 2 of the camera, or under a visible dragon.

export const TOWN_ASSETS = ['t14_town_breadbay', 't14_town_chalkboard', 't14_town_breadstall', 't14_town_rocker', 't14_town_pots', 't14_town_pot',
  't14_town_lantern', 't14_town_handlantern', 't14_town_signpost', 't14_town_flowerbed',
  'st_lamp_classic', 'st_hedge', 'st_postbox', 'st_trashcan', 'st_bicycle', 'st_hydrant', 'st_gate', 'fs_picnic_table'];
// the townspeople (avatars as #13's ADULT_AV / KID_AV: no astronaut suits, no bearded kid, no fringe over the eyes)
const ADULT = ['av_crowd_02', 'av_crowd_05', 'av_crowd_06', 'av_crowd_08', 'av_crowd_13', 'av_crowd_26', 'av_crowd_27', 'av_crowd_28', 'av_crowd_29',
  'av_crowd_34', 'av_crowd_40', 'av_crowd_44', 'av_doctor', 'av_fogg', 'av_gary', 'av_grandma', 'av_lunchlady', 'av_mayor', 'av_crowd_19', 'av_crowd_10',
  'av_crowd_45', 'av_crowd_15', 'av_crowd_04', 'av_crowd_42', 'av_crowd_20', 'av_teacher', 'av_pizza_guy', 'av_rosa'];
const KID = ['av_crowd_01', 'av_crowd_14', 'av_crowd_16', 'av_crowd_18', 'av_crowd_21', 'av_crowd_23', 'av_crowd_30', 'av_crowd_31'];
const NA = 28, NK = 8;
export const VILLAGERS = [...Array.from({ length: NA }, (_, k) => ['v' + k, ADULT[k % ADULT.length]]), ...Array.from({ length: NK }, (_, k) => ['v' + (NA + k), KID[k % KID.length]])];

export function townVillage(E, ST) {
  const { THREE, PI, v3, world, SET, place } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b), gy = (x, z) => SET.mtnY(x, z);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
  const W = new THREE.Group(); W.name = 'town14v'; world.add(W);
  const has = n => !!E.G[n];
  const P = (n, x, z, ry = 0, s = 1, o = {}) => has(n) ? place(n, v3(x, o.y ?? gy(x, z), z), ry, s, null, o) : null;
  const houses = (SET.townHouses || []).filter(h => h.side === 'E');
  const boxOf = o => { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); };
  houses.forEach(h => { const b = boxOf(h.o); h.front = b.min.x; h.box = b; });
  const occ = [];   // [x, z, r]: placed props (trees / bushes keep clear of them)
  const free = (x, z, r) => !occ.some(([a, b, c]) => Math.hypot(x - a, z - b) < c + r);
  const claim = (x, z, r) => occ.push([x, z, r]);
  // never on the street / sidewalks / the lava's end at the home / the L10 bakery door corridor / the stoop
  const keepOut = (x, z, r) => (Math.abs(x) < 6.6 + r && z > -60 && z < 27) || (Math.abs(x) < 4.5 + r && z > 20 && z < 29.4) ||
    (x > 4 - r && x < 11.3 + r && z > 12.4 - r && z < 16.6 + r) || houses.some(h => x > h.box.min.x - r - 0.3 && x < h.box.max.x + r + 0.3 && z > h.box.min.z - r - 0.3 && z < h.box.max.z + r + 0.3) ||
    (SET.bakery && (() => { const b = boxOf(SET.bakery); return x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r; })()) ||
    (Math.abs(x) < 9 + r && z > 28.4 - r && z < 36.5 + r);

  // ============================================================================================ GROUND
  // the plate: the photo grass (the flat 0x3c4630 read as felt); tint keeps the night luma where it was
  { const gt = E.tex('../textures/grass_col.jpg', 150, 150); gt.anisotropy = 8;
    world.traverse(n => { if (n.isMesh && n.geometry && n.geometry.parameters && n.geometry.parameters.width === 900) { n.material = M(0x93a86e, { map: gt, roughness: 1 }); n.name = 'Ground14'; } }); }
  // stone-paver sidewalks + kerbs; the west one soot-stained toward the burned half
  const paverT = (soot) => E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = soot ? '#3a3634' : '#5e5850'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const k = r * 2 + c, l = (soot ? 0.55 : 0.85) + 0.22 * H(k, soot ? 2 : 1);
      const v = (soot ? 100 : 150) * l; g.fillStyle = `rgb(${v | 0},${(v * 0.96) | 0},${(v * 0.9) | 0})`; g.fillRect(c * 128 + (r % 2) * 64 % 128 + 3, r * 64 + 3, 122, 58);
      if ((r % 2) && c === 1) g.fillRect(3, r * 64 + 3, 58, 58);
      for (let q = 0; q < 40; q++) { g.fillStyle = `rgba(${H(k * 50 + q, 3) < 0.5 ? '40,38,36' : '235,230,220'},0.18)`; g.fillRect(c * 128 + H(k * 50 + q, 4) * 120, r * 64 + H(k * 50 + q, 5) * 58, 2 + 3 * H(q, 6), 2 + 3 * H(q, 7)); } }
    if (soot) for (let q = 0; q < 26; q++) { g.fillStyle = 'rgba(16,14,13,0.35)'; g.beginPath(); g.ellipse(H(q, 8) * w, H(q, 9) * h, 10 + 30 * H(q, 10), 6 + 20 * H(q, 11), H(q, 12) * 3, 0, 2 * PI); g.fill(); } });
  for (const s of [1, -1]) { const t = paverT(s < 0); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.2, 84 / 2.0);
    const g = new THREE.PlaneGeometry(2.4, 84); g.rotateX(-PI / 2); g.translate(s * 5.2, 0.022, -16);
    const m = new THREE.Mesh(g, M(0xffffff, { map: t, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.name = 'Sidewalk14' + (s > 0 ? 'E' : 'W'); W.add(m); }
  if (has('t12_kerb')) { const list = []; for (const s of [-1, 1]) for (let z = 25.6; z > -57.6; z -= 0.66) list.push([s * 4.05, z, PI / 2 + (H(z * 3, s) - 0.5) * 0.06, 1]); const kg = E.inst('t12_kerb', list, { shadow: false }); kg.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.color.multiplyScalar(0.48); } }); }
  // cobble paths: east sidewalk -> each living house's door; the street end -> the stoop
  const cob = (x0, x1, z0, z1, rot = false) => { const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, 0.026, (z0 + z1) / 2);
    const t = E.tex('../textures/cobble_col.jpg', w / 2.6, d / 2.6); const m = new THREE.Mesh(g, M(0xb8ae9e, { map: t, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; W.add(m); return m; };
  houses.forEach(h => cob(6.4, h.front + 0.2, h.z - 0.75, h.z + 0.75));
  cob(-1.1, 1.1, 26, 28.6);
  cob(6.4, 11.2, 12.9, 19.6);   // the bakery's paved apron (the shop front, the chalkboard, the display)
  // grass tufts / clover on the lawns (instanced), off the paths
  if (has('nt_grass_tuft')) { const list = []; for (let k = 0; k < 900 && list.length < 340; k++) { const x = (H(k, 31) < 0.5 ? -1 : 1) * (6.8 + H(k, 32) * 30), z = -56 + H(k, 33) * 100;
      if (x < -6 && z < 24) continue;   // (the burned half: ash, no grass)
      if (keepOut(x, z, 0.2) || houses.some(h => Math.abs(z - h.z) < 0.9 && x < h.front + 0.4 && x > 6)) continue; list.push([x, z, H(k, 34) * 6, 1.0 + H(k, 35) * 0.8]); }
    E.inst('nt_grass_tuft', list, { shadow: false }); }

  // ============================================================================================ THE BAKERY FRONT
  { const door = MAP.BakeryDoor || v3(10.6, 0, 14.62);
    P('t14_town_breadbay', 11.13, 17.23, -PI / 2, 1.0, { y: 1.06 });
    P('t14_town_chalkboard', 9.15, 12.55, -PI / 2 - 0.35, 1.0); claim(9.15, 12.55, 0.6);
    P('t14_town_pot', 10.75, 13.5, 0.4, 0.9); P('t14_town_pot', 10.8, 15.75, 1.4, 0.85);
    P('t14_town_breadstall', 7.55, 21.3, -PI / 2, 1.0); claim(7.55, 21.3, 2.0);
    MAP.BreadStall = v3(6.2, 0, 21.3); MAP.BakeryWindow = v3(10.4, 0, 17.2); }

  // ============================================================================================ THE PORCH (the family home)
  { P('t14_town_rocker', -2.55, 28.15, PI - 0.4, 1.0); claim(-2.55, 28.15, 0.8);
    P('t14_town_lantern', -3.6, 28.6, PI, 1.0); claim(-3.6, 28.6, 0.5);
    P('t14_town_pots', 2.4, 28.55, PI + 0.2, 1.0); claim(2.4, 28.55, 0.8);
    P('t14_town_pot', -1.72, 28.3, 0.7, 0.85); P('t14_town_pot', 1.68, 28.25, 2.1, 0.75);
    if (has('st_picket_fence')) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) P('st_picket_fence', s * (6.6 + k * 2.1), 26.6, 0, 1);
    P('st_postbox', 4.9, 25.4, PI, 0.9); MAP.Rocker = v3(-2.55, 0, 28.15); }

  // ============================================================================================ STREET DRESSING
  // street lamps (the engine adds the halo + the pool at night), zig-zag down both sides, clear of the lantern posts
  const LAMPS = [[4.75, -47], [4.75, -29.5], [4.75, -9], [4.75, 7.2], [4.75, 23.6], [-4.75, -45], [-4.75, -20], [-4.75, -1.5], [-4.75, 16]];
  if (has('st_lamp_classic')) for (const [x, z] of LAMPS) { P('st_lamp_classic', x, z, x > 0 ? -PI / 2 : PI / 2, 1); claim(x, z, 0.5); }
  MAP.StreetLamps = LAMPS.map(([x, z]) => v3(x, 0, z));
  // paper-lantern strings across the street between the lamp heads (sagging), group SET.townStrings (an act may hide it)
  SET.townStrings = new THREE.Group(); SET.townStrings.name = 'TownStrings'; world.add(SET.townStrings);
  // (own strings, not the #12 kit's shared pool, so the whole group can be hidden when a dragon is in the street)
  { const rope = M(0x3a3028), paper = [];
    if (has('t12_paper_lantern')) { const src = E.G.t12_paper_lantern.scene; src.traverse(n => { if (n.isMesh && /Paper/i.test(n.material.name) && !paper.includes(n.material)) paper.push(n.material); }); }
    const tints = [0xfff0d8, 0xffc8a8, 0xffe6a0];
    const mats = tints.map(c => paper.map(m => { const q = m.clone(); q.color.multiply(new THREE.Color(c)); E.windowMats.push(q); return q; }));
    for (const [[ax, az], [bx, bz], c0] of [[[4.75, -29.5], [-4.75, -20], 1], [[4.75, -9], [-4.75, -1.5], 4], [[4.75, 7.2], [-4.75, 16], 2]]) {
      const A = v3(ax, 4.15, az), B = v3(bx, 4.15, bz), at = u => A.clone().lerp(B, u).add(v3(0, -0.9 * Math.sin(PI * u), 0));
      const pts = []; for (let k = 0; k <= 20; k++) pts.push(at(k / 20));
      SET.townStrings.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.025, 5), rope));
      for (let k = 0; k < 7; k++) { const q = at((k + 0.5) / 7); const o = P('t12_paper_lantern', q.x, q.z, H(k, az) * PI, 0.9 + 0.2 * H(k, bz), { y: q.y, parent: SET.townStrings });
        if (o) { const set = mats[(k + c0) % 3]; o.traverse(n => { if (n.isMesh) { const j = paper.indexOf(n.material); if (j >= 0) n.material = set[j]; } }); } } } }
  // a pennant bunting run along the living side (lamp to lamp, 3.7 high), triangular flags in five colours
  { const cols = [0xd8453c, 0xf2c14e, 0x4a90c8, 0x5fae5a, 0xf4ede0], fm = cols.map(c => M(c, { side: THREE.DoubleSide, roughness: 0.85 }));
    const flagG = new THREE.BufferGeometry(); flagG.setAttribute('position', new THREE.Float32BufferAttribute([-0.17, 0, 0, 0.17, 0, 0, 0, -0.34, 0], 3)); flagG.computeVertexNormals();
    const rope = M(0x6a5a44);
    for (const [z0, z1] of [[-29.5, -9], [-9, 7.2], [7.2, 23.6]]) { const A = v3(4.95, 3.7, z0), B = v3(4.95, 3.7, z1), L = A.distanceTo(B), n = Math.floor(L / 0.55);
      const at = u => A.clone().lerp(B, u).add(v3(0, -0.7 * Math.sin(PI * u), 0));
      const pts = []; for (let k = 0; k <= 20; k++) pts.push(at(k / 20));
      const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 4), rope); SET.townStrings.add(tb);
      for (let k = 1; k < n; k++) { const u = k / n, p = at(u), f = new THREE.Mesh(flagG, fm[(k + Math.abs(Math.round(z0))) % 5]);
        f.position.copy(p); f.rotation.y = PI / 2 + (H(k, z0) - 0.5) * 0.3; f.rotation.x = (H(k, z1) - 0.5) * 0.25; SET.townStrings.add(f); } } }
  // benches, post box, hydrant, trash can, a bicycle, barrels, crates, a picnic table, the finger-post at the path gate
  for (const [n, x, z, ry, s] of [['st_bench_park', 6.1, 18.6, -PI / 2, 1], ['st_bench_park', 6.1, -18.5, -PI / 2, 1], ['st_bench_park', -6.1, -26, PI / 2, 1],
    ['st_postbox', 5.6, 3.4, -PI / 2, 1], ['st_hydrant', 4.7, -3.2, 0.3, 1], ['st_trashcan', 5.7, -14.2, 0.5, 1], ['st_trashcan', -5.6, 9.5, 1.1, 1],
    ['st_bicycle', 6.95, -0.3, 0.12, 1], ['bt2_barrels', 6.3, 24.6, 0.8, 0.85], ['st_crates', 9.1, 23.8, 0.3, 0.8], ['fs_picnic_table', 18.5, 21.5, 0.4, 1],
    ['t14_town_signpost', 5.4, -53, -0.4, 1], ['t14_town_signpost', 6.0, -11.0, -1.7, 0.85]]) { if (P(n, x, z, ry, s)) claim(x, z, 0.7); }
  if (has('t12_washline')) P('t12_washline', 19, -19.2, 0.1, 1.1);
  // raised flower beds + potted plants in the east front gardens (between the fence and the porch), alternating
  houses.forEach((h, i) => { const fx = (7.9 + h.front) / 2; if (h.z > 11 && h.z < 19) return;
    if (i % 2 === 0) { if (P('t14_town_flowerbed', fx + 0.4, h.z + 2.7, PI / 2, 0.9)) claim(fx + 0.4, h.z + 2.7, 1.2); }
    else { if (P('t14_town_pots', fx + 0.6, h.z - 2.6, -PI / 2, 0.9)) claim(fx + 0.6, h.z - 2.6, 0.8); }
    P('t14_town_pot', h.front - 0.35, h.z + 1.05, H(i, 3) * 6, 0.8); });

  // ============================================================================================ GREENERY
  // back-garden trees behind the east row, a tree line behind the home, trees in the gaps; hedges + bushes in the gaps
  const tree = (n, x, z, s) => { if (!has(n) || keepOut(x, z, 1.2) || !free(x, z, 1.4 * s)) return false; place(n, v3(x, gy(x, z) - 0.05, z), H(x, z) * 6, s); claim(x, z, 1.4 * s); return true; };
  for (let k = 0; k < 34; k++) { const x = 21 + H(k, 41) * 16, z = -54 + k * 2.6 + H(k, 42) * 1.5; tree(['nt_oak', 'nt_birch', 'nt_oak2', 'nt_pine_tall'][k % 4], x, z, 0.75 + H(k, 43) * 0.45); }
  for (let k = 0; k < 22; k++) { const x = -26 + k * 2.4 + H(k, 44), z = 41 + H(k, 45) * 10; tree(k % 3 ? 'nt_oak' : 'nt_pine_tall', x, z, 0.8 + H(k, 46) * 0.4); }
  for (const [x, z] of [[-11, 26], [-14, 31], [11, 27.5], [14.5, 32], [12.5, 23], [17.5, 12], [17, 0.8], [17.5, -10.5]]) tree(H(x, z) < 0.5 ? 'nt_oak' : 'nt_birch', x, z, 0.8 + 0.25 * H(z, x));
  houses.forEach((h, i) => { const gz = h.z + 5.75; if (gz > 11 && gz < 20) return;
    if (has('st_hedge')) for (let k = 0; k < 2; k++) { const x = 9.2 + k * 2.0; if (!keepOut(x, gz, 0.3)) P('st_hedge', x, gz, PI / 2, 1); }
    for (let k = 0; k < 3; k++) { const x = h.front + 0.6 + k * 0.9, z = h.z + (k % 2 ? 3.4 : -3.5) + (H(i, k) - 0.5) * 0.4; if (!keepOut(x, z, 0.5) && free(x, z, 0.5)) { P(k % 2 ? 'nt_bush_flower' : 'nt_bush_round', x, z, H(k, i) * 6, 0.75 + 0.2 * H(i, k + 9)); claim(x, z, 0.5); } } });
  for (const [x, z] of [[-6.8, 25.5], [-8.2, 27.8], [7.0, 27.4], [8.6, 26.0], [-4.6, 29.5], [4.4, 29.8]]) if (free(x, z, 0.6)) { P(H(x, z) < 0.5 ? 'nt_bush_flower' : 'nt_bush_round', x, z, H(x, z) * 6, 0.9); claim(x, z, 0.6); }

  // ============================================================================================ CHIMNEY SMOKE (deterministic)
  const smokeT = E.glowTex([[0, 'rgba(236,236,240,0.7)'], [0.45, 'rgba(210,212,220,0.35)'], [1, 'rgba(190,192,200,0)']]);
  const smokeM = new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, fog: true });
  const chims = [];
  [...houses.map(h => h.o), SET.homeHouse].forEach(o => { if (!o) return; o.updateMatrixWorld(true);
    o.traverse(n => { if (n.isMesh && n.material && n.material.name === 'ChimneyPot') { const b = new THREE.Box3().setFromObject(n); const c = b.getCenter(v3()); c.y = b.max.y + 0.1;
      if (!chims.some(q => q.distanceTo(c) < 0.6)) chims.push(c); } }); });
  const puffs = [];
  chims.forEach((c, j) => { for (let k = 0; k < 7; k++) { const s = new THREE.Sprite(smokeM.clone()); s.renderOrder = 2; W.add(s); puffs.push({ s, c, ph: (k + H(j, k)) / 7, j }); } });
  SET.chimneys = chims;
  const smokeAt = (t, night) => { for (const p of puffs) { const u = (t * 0.09 + p.ph) % 1; p.s.visible = true;
    p.s.position.set(p.c.x + u * 2.6 + Math.sin(t * 0.7 + p.j + u * 4) * 0.25, p.c.y + u * 5.0, p.c.z - u * 1.2);
    const sc = 0.5 + u * 2.4; p.s.scale.set(sc, sc, 1); p.s.material.opacity = (night ? 0.3 : 0.5) * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 - u * 0.5);
    p.s.material.color.setScalar(night ? 0.7 : 1); } };
  const smokeOff = () => { for (const p of puffs) p.s.visible = false; };

  // ============================================================================================ THE LANDSCAPE
  // rolling hills round the valley: zero in the town (r < ~100) and at the mountain's foot, up to ~45 high, with tree lines
  { const MC = MAP.Mtn, hillH = (x, z) => { const rT = Math.hypot(x, z - 10), rM = Math.hypot(x - MC.x, z - MC.z);
      const k = sm(90, 150, rT) * sm(182, 232, rM);
      if (k <= 0) return 0;
      const n = 0.5 + 0.22 * Math.sin(x * 0.018 + 1.3) * Math.cos(z * 0.021 - 0.4) + 0.16 * Math.sin(x * 0.041 + z * 0.033 + 2.1) + 0.1 * Math.sin(x * 0.09 - z * 0.07) + 0.05 * Math.sin(x * 0.2 + z * 0.17);
      return k * (10 + 42 * n) * sm(470, 380, Math.hypot(x, z + 100)); };
    SET.hillH = hillH;
    const NAg = 200, rings = []; for (let r = 80; r <= 480; r += r < 200 ? 6 : 12) rings.push(r);
    const pos = [], col = [], uv = [], idx = [], c = new THREE.Color(), cN = new THREE.Color(0x6f8f4a), cF = new THREE.Color(0x4f6a48), cD = new THREE.Color(0x3c5236), cY = new THREE.Color(0x9a9a52);
    const O = v3(0, 0, -100);
    rings.forEach((r, ri) => { for (let k = 0; k <= NAg; k++) { const a = k / NAg * 2 * PI, x = O.x + Math.sin(a) * r, z = O.z + Math.cos(a) * r, y = hillH(x, z) - 0.06;
      pos.push(x, y, z); uv.push(x / 6, z / 6); const f = sm(120, 420, Math.hypot(x, z));
      // (review14: the hills read as one smooth lime dome) big soft meadow patches: darker rough grass, dry yellow-green swathes
      const pn = 0.5 + 0.3 * Math.sin(x * 0.045 + 0.7) * Math.cos(z * 0.052 + 1.9) + 0.2 * Math.sin(x * 0.11 - z * 0.093 + 2.6), sh = (0.92 + 0.12 * H(ri * 211 + k, 51)) * (0.74 + 0.44 * pn);
      c.copy(cN).lerp(cF, f).lerp(cD, 0.35 * sm(0.0, 1.0, (y / 50))).lerp(cY, 0.4 * sm(0.62, 0.85, pn) * (1 - f)).multiplyScalar(sh); col.push(c.r, c.g, c.b); } });
    for (let ri = 0; ri < rings.length - 1; ri++) for (let k = 0; k < NAg; k++) { const a = ri * (NAg + 1) + k, b = a + NAg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const gt = E.tex('../textures/grass_col.jpg', 1, 1); gt.anisotropy = 4;
    const hm = new THREE.Mesh(g, M(0xffffff, { map: gt, vertexColors: true, roughness: 1 })); hm.material.color.setScalar(1.7); hm.receiveShadow = true; hm.name = 'Hills14';
    // (final pass) the meadow runs under the interior sets (bedrooms / hall x 293.8-306.2 z -27.2..11.2, kitchen x 321.7-338.3
    // z -6.8..6.8) and its photo grass came up THROUGH their wood floors (the 'floor turns to grass' frames in L6 / L8 / L12 / L38-42).
    // Its fragments inside those footprints are discarded; outside them (what the windows see) nothing changes.
    hm.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvHW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHW;')
        .replace('void main() {', 'void main() {\n  if ((vHW.x > 293.6 && vHW.x < 306.4 && vHW.z > -27.4 && vHW.z < 11.4) || (vHW.x > 321.5 && vHW.x < 338.5 && vHW.z > -7.0 && vHW.z < 7.0)) discard;'); };
    hm.material.customProgramCacheKey = () => 'hills14_interiors'; W.add(hm); SET.hills = hm;
    // tree lines on the hills (instanced) + the wood along the mountain's foot (east, west, north; never the town face)
    const pines = [], oaks = [], birch = [];
    for (let k = 0; k < 2600 && pines.length + oaks.length < 950; k++) { const a = H(k, 61) * 2 * PI, r = 105 + Math.pow(H(k, 62), 0.8) * 330, x = O.x + Math.sin(a) * r, z = O.z + Math.cos(a) * r;
      const y = hillH(x, z); if (y < 3 && Math.hypot(x, z) > 60) continue;
      // clumps: keep a point only where a slow noise is high (tree lines and copses, open meadows between)
      const clump = 0.5 + 0.5 * Math.sin(x * 0.05 + 3 * Math.sin(z * 0.03)) * Math.cos(z * 0.045 + 1.7); if (clump < 0.45) continue;
      const s = 1.8 + 1.6 * H(k, 63); (H(k, 64) < 0.62 ? pines : oaks).push([x, z, H(k, 65) * 6, s, y - 0.2]); }
    for (let k = 0; k < 1200 && birch.length + pines.length < 1350; k++) { const a = (H(k, 71) - 0.5) * 2 * PI, rM = 158 + H(k, 72) * 40;
      if (Math.abs(a) < 0.62) continue;   // (the town face of the mountain stays open: the path, the lava gully, the old flow)
      const x = MC.x + Math.sin(a) * rM, z = MC.z + Math.cos(a) * rM; if (Math.abs(x) < 40 && z > -120) continue;
      const y = Math.max(SET.slopeY(x, z), hillH(x, z)); const s = 1.6 + 1.4 * H(k, 73);
      (H(k, 74) < 0.7 ? pines : birch).push([x, z, H(k, 75) * 6, s, y - 0.2]); }
    if (has('nt_pine_tall')) E.inst('nt_pine_tall', pines, { shadow: false });
    if (has('nt_oak')) E.inst('nt_oak', oaks, { shadow: false });
    if (has('nt_birch')) E.inst('nt_birch', birch, { shadow: false });
    SET.hillTrees = pines.length + oaks.length + birch.length; }

  // ============================================================================================ TOWNSFOLK
  const IDS = VILLAGERS.map(r => r[0]), KIDS = new Set(IDS.slice(NA));
  const lanterns = []; for (let k = 0; k < 12; k++) { const o = has('t14_town_handlantern') ? place('t14_town_handlantern', v3(0, -50, 0), 0, 1) : null; if (o) { o.visible = false; lanterns.push(o); } }
  const winMats = houses.map(h => { const ms = []; h.o.traverse(n => { if (n.isMesh && n.material && n.material.name === 'Window') ms.push(n.material); }); return ms; });
  let scaled = false;
  const scaleAll = () => { scaled = true; const CH = E.CH; const DH = SET.bodyH ? SET.bodyH('dan') : 2.0;
    for (const id of IDS) { const ch = CH[id]; if (!ch) continue; const inner = ch.g.children[0], k = +id.slice(1), h0 = SET.bodyH ? SET.bodyH(id) : 2.0;
      const tgt = DH * (KIDS.has(id) ? 0.86 + 0.1 * H(k, 951) : 1.1 + 0.16 * H(k, 952)); inner.scale.multiplyScalar(tgt / h0); ch.sc = inner.scale.x; } };
  const MT = v3(0, 70, -240);
  const ryTo = (x, z, q) => Math.atan2(-(q.x - x), -(q.z - z));
  const words = i => (E.TIMING.timing[i] && E.TIMING.timing[i].words) || [];
  const wordT = (i, w) => { const x = words(i).find(o => o.w.toLowerCase().replace(/[^a-z]/g, '') === w); return x ? x.s : null; };
  const T_ROAR = wordT(0, 'roars') ?? 3.0, T_STOP = wordT(33, 'stopped') ?? 105;
  // a ping-pong walk along x = const lines: returns [x, z, ry, dist]
  const pace = (x, z0, z1, sp, ph, T) => { const L = Math.abs(z1 - z0), d = (T * sp + ph * 2 * L) % (2 * L), fw = d < L, u = fw ? d / L : 2 - d / L;
    return [x, z0 + (z1 - z0) * u, (fw ? (z1 > z0) : (z1 < z0)) ? PI : 0, T * sp]; };
  // one-way run (south): wraps at the far north end
  const run = (x, z0, z1, sp, ph, T) => { const L = z1 - z0, d = (T * sp + ph * L) % L; return [x, z0 + d, PI, T * sp]; };
  // the spot lists per mode: [id, x, z, ry | 'mtn' | [x, z] (face that point), opts]
  const Mtn = 'mtn';
  const SPOTS = {
    evening: [['v0', 5.6, -2.2, Mtn, { lantern: 1 }], ['v1', 6.05, -3.3, [5.6, -2.2], { talk: 1 }], ['v2', 9.6, -12.4, Mtn, { lantern: 1 }],
      ['v5', 8.7, -25.6, Mtn, {}], ['v6', 5.5, -27.3, Mtn, { lantern: 1 }], ['v7', 6.1, -36.5, Mtn, {}], ['v8', 6.25, 20.7, [7.6, 20.7], {}], ['v9', 6.3, 22.0, [7.6, 21.8], {}],
      ['v10', 7.9, -5.4, Mtn, {}], ['v11', -5.4, -12.2, Mtn, { lantern: 1 }], ['v12', -5.7, 2.6, [-12, 2.6], { sad: 1 }], ['v13', -5.2, 11.2, Mtn, {}],
      ['v28', 2.7, -6.2, [3.3, -7.6], { cheer: 1 }], ['v29', 3.3, -7.6, [2.7, -6.2], {}], ['v16', 9.7, -1.0, Mtn, { lantern: 1 }], ['v17', 8.6, 17.9, [11, 17.2], {}],
      ['v18', 6.2, 6.1, Mtn, {}], ['v19', 6.6, 5.2, Mtn, {}], ['v30', 5.8, -18.0, Mtn, {}], ['v14', -6.0, -26.8, Mtn, {}],
      ['v20', 5.4, 12.6, Mtn, { lantern: 1 }], ['v21', -4.9, 14.2, [-5.6, 13.4], {}], ['v22', -5.6, 13.4, [-4.9, 14.2], { talk: 1 }], ['v31', 2.9, 8.6, Mtn, {}], ['v23', 7.4, 10.4, Mtn, {}],
      ['v3', 'pace', 5.1, -44, 4, 1.1, 0.1, {}], ['v4', 'pace', 5.75, -44, 4, 1.1, 0.1, {}], ['v15', 'pace', -5.3, -40, 12, 1.0, 0.6, { lantern: 1 }]],
    day: [['v0', 'pace', 5.2, -40, 22, 1.25, 0.05, {}], ['v1', 'pace', 5.85, -40, 22, 1.05, 0.4, {}], ['v2', 'pace', -5.2, -38, 14, 1.15, 0.7, {}], ['v3', 'pace', -5.8, -30, 18, 0.95, 0.25, {}],
      ['v4', 'pace', 5.5, -20, 10, 1.2, 0.85, {}], ['v31', 'pace', 6.0, -12, 11, 1.6, 0.5, { run: 0 }],
      ['v5', 6.25, 20.6, [7.6, 20.6], {}], ['v6', 6.3, 21.9, [7.6, 21.9], { talk: 1 }], ['v32', 6.0, 21.25, [7.6, 21.2], {}], ['v7', 9.1, 17.7, [11, 17.3], {}], ['v8', 8.7, 18.6, [11, 17.3], { talk: 1 }],
      ['v9', 6.0, -2.4, [6.9, -3.1], { talk: 1 }], ['v10', 6.9, -3.1, [6.0, -2.4], {}], ['v11', -5.6, -8.0, [-5.2, -9.0], { talk: 1 }], ['v12', -5.2, -9.0, [-5.6, -8.0], {}],
      ['v28', 8.6, -6.0, [7.2, -6.5], { cheer: 1 }], ['v29', 6.3, -7.6, [7.2, -6.5], {}], ['v30', 7.9, -8.1, [7.2, -6.5], {}],
      ['v13', 9.4, -24.5, [12, -24.5], {}], ['v14', 6.4, 9.0, [5.6, 10.6], {}], ['v16', 10.2, 1.0, [4, 1], {}]],
    panic: [['v0', 'run', 5.2, -46, 25, 4.2, 0.0, {}], ['v1', 'run', 5.9, -46, 25, 3.8, 0.33, {}], ['v2', 'run', -5.4, -46, 25, 4.0, 0.15, {}], ['v3', 'run', -6.0, -46, 25, 3.6, 0.6, {}],
      ['v4', 'run', 5.5, -46, 25, 4.4, 0.75, {}], ['v28', 'run', 6.1, -46, 25, 4.6, 0.48, {}], ['v29', 'run', -5.6, -46, 25, 4.5, 0.85, {}], ['v5', 'run', 5.0, -46, 25, 3.9, 0.92, {}],
      ['v6', 9.7, -12.4, Mtn, { point: 1, scared: 0 }], ['v7', 9.6, -1.0, Mtn, { scared: 1 }], ['v8', 8.6, 22.2, Mtn, { point: 1 }], ['v9', 9.4, 24.2, Mtn, { scared: 1 }],
      ['v10', 7.4, 25.6, Mtn, { point: 1 }], ['v30', 6.7, 26.0, Mtn, { scared: 1 }], ['v11', -7.4, 24.8, Mtn, { scared: 1 }], ['v12', -8.6, 25.6, Mtn, { point: 1 }]],
    watch: [['v0', 6.2, 22.6, Mtn, { lantern: 1 }], ['v1', 7.2, 23.4, Mtn, {}], ['v2', 8.3, 22.4, Mtn, { lantern: 1 }], ['v3', 6.6, 24.9, Mtn, {}], ['v4', 8.0, 25.2, Mtn, {}],
      ['v5', 9.4, 23.7, Mtn, {}], ['v28', 5.8, 26.2, Mtn, {}], ['v29', 7.3, 26.6, Mtn, {}], ['v6', -6.2, 22.8, Mtn, { lantern: 1 }], ['v7', -7.4, 23.6, Mtn, {}],
      ['v8', -8.6, 22.6, Mtn, {}], ['v9', -6.7, 25.2, Mtn, {}], ['v30', -5.9, 26.4, Mtn, {}], ['v10', -8.1, 25.6, Mtn, { lantern: 1 }], ['v11', -9.5, 24.4, Mtn, {}], ['v31', -7.3, 27.0, Mtn, {}]],
    sleep: [['v16', 9.7, -1.0, Mtn, { lantern: 1, calm: true }], ['v2', 9.6, -24.0, Mtn, { lantern: 1, calm: true }]],
    dawn: [['v0', 9.7, -1.0, 'up', {}], ['v1', 9.6, -12.4, 'up', { wave: 1 }], ['v2', 8.6, -24.6, 'up', {}], ['v3', 6.2, 22.4, 'up', { wave: 1 }], ['v4', 7.4, 23.4, 'up', {}],
      ['v5', 8.6, 22.6, 'up', { cheer: 1 }], ['v28', 6.6, 25.2, 'up', { cheer: 1 }], ['v6', -6.4, 22.8, 'up', { wave: 1 }], ['v7', -7.6, 23.8, 'up', {}], ['v29', -6.6, 25.6, 'up', { cheer: 1 }],
      ['v8', 6.3, 6.0, 'up', {}], ['v9', 6.0, -7.6, 'up', { wave: 1 }], ['v10', 6.2, 20.6, [7.6, 20.6], {}], ['v30', 2.8, -8.0, 'up', { cheer: 1 }], ['v11', -5.4, -12.0, 'up', {}]],
  };
  const NIGHT_LOOKS = new Set(['mnight']);
  const modeFor = (i, ln) => { if (ln === 'mday') return 'day'; if (ln === 'mdawn') return 'dawn';
    if (!NIGHT_LOOKS.has(ln)) return 'none'; if (i <= 1) return 'evening'; if (i >= 23 && i <= 28) return 'panic'; if (i >= 29 && i <= 33) return 'watch'; return 'sleep'; };
  const _c = v3(), _h = v3(), _s = v3();
  SET.townLife = { modeFor, SPOTS, VILLAGERS };
  SET.townAfter = (E2, t, i) => {
    const CUR = E.CUR, ln = E.curLookName, forced = CUR.townMode, clear = CUR.townClear || [];
    CUR.townMode = undefined; CUR.townClear = undefined;
    for (const l of lanterns) l.visible = false; SET.townStrings.visible = true;
    const mode = forced || modeFor(i, ln), T = E.T;
    if (mode === 'none' || !SPOTS[mode]) { smokeOff(); return; }
    if (!scaled) scaleAll();
    smokeAt(T, ln === 'mnight');
    // the windows: asleep = every other living house dark (deterministic), the windows of the bakery bay stay lit
    if (mode === 'sleep') winMats.forEach((ms, k) => { if (H(k, 7) < 0.5) for (const m of ms) m.emissiveIntensity *= 0.12; });
    // who is the story's cast on screen (non-villager characters that the shot placed)
    const main = []; for (const ch of E.allChars) if (ch.g.userData.active && !/^v\d/.test(ch.id)) main.push(ch);
    const cam = E.camera.position, drag = [];
    if (SET.dragons) for (const d of [SET.dragons.dad, SET.dragons.dan]) if (d && d.g && d.g.visible) drag.push([d.g.position, d === SET.dragons.dad ? 9 : 3.5]);
    SET.townStrings.visible = !drag.some(([p]) => Math.abs(p.x) < 24 && p.z > -64 && p.z < 40);
    let li = 0;
    for (const sp of SPOTS[mode]) {
      const id = sp[0], ch = E.CH[id]; if (!ch) continue;
      let x, z, ry, o, wk = null;
      if (sp[1] === 'pace' || sp[1] === 'run') { const [, kind, lx, z0, z1, spd, ph, oo] = sp; const r = (kind === 'pace' ? pace : run)(lx, z0, z1, spd, ph, T); [x, z, ry] = r; wk = r[3]; o = { ...oo, run: kind === 'run' }; }
      else { [, x, z, ry, o] = sp; o = { ...o }; }
      // keep clear: the cast, the camera, the act's clear spots, the dragons, the line of sight to the cast
      if (cam.distanceTo(_c.set(x, 1.2, z)) < 2.0) continue;
      if (clear.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue;
      if (drag.some(([p, r]) => Math.hypot(x - p.x, z - p.z) < r)) continue;
      let hide = false;
      for (const m of main) { const mp = m.g.position; if (Math.hypot(x - mp.x, z - mp.z) < 1.3) { hide = true; break; }
        // covering the cast, or a head poking out right beside a cast member's head (in the frame): hidden
        _h.set(mp.x, mp.y + 1.5, mp.z); const dM = cam.distanceTo(_h); _c.set(x, gy(x, z) + 1.5, z); const dV = cam.distanceTo(_c);
        if (dV > dM + 14) continue;
        const ang = _s.subVectors(_h, cam).normalize().angleTo(_c.clone().sub(cam).normalize());
        if (ang < Math.atan2(dV < dM ? 1.2 : 1.05, dM)) { hide = true; break; } }
      if (hide) continue;
      const k = +id.slice(1), lt = T + 7 * H(k, 3);
      if (ry === Mtn) ry = ryTo(x, z, MT) + (H(k, 5) - 0.5) * 0.5;
      else if (ry === 'up') ry = ryTo(x, z, v3(0, 0, 0)) + (H(k, 5) - 0.5) * 0.9;
      else if (Array.isArray(ry)) ry = ryTo(x, z, v3(ry[0], 0, ry[1]));
      const p = { t: lt, calm: o.calm };
      if (wk !== null) { p.walk = lt * 9; p.dist = wk; if (o.run) { p.run = 1; p.amp = 1.2; p.face = 'fright'; } }
      if (o.talk) p.talk = 1;
      if (o.sad) p.face = 'sad';
      // the moods: looking up at the mountain (evening / watch / panic), up at the sky (dawn)
      if (mode === 'evening') { const fl = T > T_ROAR - 0.1 && T < T_ROAR + 1.4; p.lookAt = MT; if (fl && H(k, 9) < 0.6) { p.scared = 1; p.face = 'fright'; } else if (o.cheer && !fl) p.cheer = 0.6; }
      if (mode === 'panic' && wk === null) { p.lookAt = MT; p.face = 'fright'; if (o.point) p.point = 1; if (o.scared) p.scared = 1; }
      if (mode === 'watch') { p.lookAt = MT; const after = T > T_STOP + 0.4; p.face = after ? 'happy' : 'worried'; if (after && H(k, 11) < 0.55) p.cheer = 1; else if (!after && H(k, 12) < 0.4) p.scared = 0.6; }
      if (mode === 'dawn') { p.lookAt = v3(0, 40, 0); p.face = 'happy'; if (o.wave) p.waveR = 1; if (o.cheer) p.cheer = 1; }
      if (mode === 'day') { p.face = o.cheer ? 'happy' : (H(k, 13) < 0.5 ? 'smile' : 'normal'); if (o.cheer) p.cheer = 0.5; }
      if (mode === 'sleep') p.lookAt = MT;
      E.S(id, v3(x, gy(x, z), z), ry, p);
      if (o.lantern && li < lanterns.length && !p.cheer && !p.scared && !p.point) { SET.aim(id, 'ArmR', 0.42, 0, 0.12); const hp = SET.hand(id, 'ArmR'); const L = lanterns[li++]; L.visible = true; L.position.copy(hp); L.rotation.set(0, ry, 0); }
    }
  };
  return W;
}
