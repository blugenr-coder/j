// s10 "THE LAST STREET" - the world (sets, props, lights, looks, materials). docs/ASSETS.md is the map and the model list,
// docs/STAGING.md the positions. The cast lives in web/story/cast.js (imported below; owned by the cast step).
// Loaded first; the engine calls build(E) once, cast(E) once, reset(E, t, i) every frame BEFORE the shot, after(E, t, i) after
// it, surface(p, E) for footsteps. ASSETS / RBX_ASSETS list every GLB the story uses.
//
// THE WORLD (world coordinates, three.js, Y up; streets run along X, "forward" = +Z toward Last Street, the Gate and the Fog):
//   BOARD   ch_board at the origin: 8 x 8 squares of 12 u, x / z in [-48, 48], top y 0. Files a..h centre x = -42 + 12 f,
//           streets 1..8 centre z = -42 + 12 (r - 1). Brass border, curb, ring road (y -0.12, |x| or |z| 49.2..58.6),
//           sidewalks (y 0, to 61.5), the street numbers painted on the ring road. SET.sq('d2') -> square centre.
//   ON IT   First Street (a1..h1): 8 grown-up houses (house_a..d x0.9, backs at z -47.85, porches to z -39.3) and a lawn strip
//           (top y 0.06, z -39.6 .. -36.05) where the grown-ups stand (z ~ -37.5). The bakery (ho_shop, BAKERY sign, ch_bread_sign
//           on its roof) on e7, ch_school on d5, six cottages (a7 g7 b6 h5 a4 g3), one st_lamp_classic per other square at the
//           square centre + (-4.6, +4.6) (clear of the files, the streets, the kid spots and Kyle's diagonal), the 16 street-sign
//           posts ch_street_sign at x -/+50.4, z = street - 4 (blade text per street, "no going back" disc toward -Z).
//   +Z END  ch_crown_gate at the origin: the dais (x -42..42, z 48.6..57.6, top 0.35, three steps down to the board), the Gate
//           centred (0, 0.35, 53) facing the town, the balustrade along z 58 (x -100..100). cw_clock_tower x1.3 at
//           (34, 0.35, 53.5) with ch_chime_ring on its town face; ch_chess_clock (the lore monument) at (-24, 0.35, 54) facing the
//           town. Beyond the balustrade the Fog's grey board (part of ch_board, top ~ -0.3), the 12 stone pawns in a row at
//           z 66 (x -38.5 .. 38.5), and ch_fog with its front at z 78 (line 36: 90).
//   AROUND  house rows facing the board on -X / +X (x -/+67.4, one per street) and behind First (z -67.4), second rows,
//           trees, ring-road lamps on the sidewalks with New Year's lantern strings between them (never over the board).
//   LIV     (420, 0, 0) gd_living_room (s8's): couch against the back wall (z -5.4) facing +Z (KnitThrow hidden), coffee table
//           (0, 0, -2.8) with the toy knight lying on it, the floor cushion (gd_pillow, mustard) on the rug at (-1.5, 0, 0.5).
//
// HANDLES ON E.SET (all world coordinates; the acts read these):
//   SET.MAP           named spots: 'a1'..'h8' square centres, 'kid_<sq>' kid spots (centre z + 5), Gate, Veil, Medallion_Q/R/B/N,
//                     GateTop, TowerFace (the chime ring centre), ChessClock, Ring_d2, PawnRow_1..12, BakeryRoof, SchoolRoof,
//                     SchoolCupola, Sign_<r>_W / _E, Lamp_<sq>, LIV_* (SitL, SitR, FeetL, FeetR, couch, table, cushion, TableTop)
//   SET.sq(name) / SET.kid(name)       Vector3 of a square centre / its kid spot (y = 0)
//   SET.groundY(x, z)  the walkable height (board 0, lawn 0.06, road -0.12, dais 0.35, steps, fog board -0.3, LR floor 0)
//   SET.chimes(n, o)   light chime bulbs 1..n (o.red12: bulb 12 alone red, line 11; o.pulse 0..1 the DONG flash)  default 0
//   SET.clock(h, m)    the tower hands (all four faces)                                                      default 11:59 by
//                      day, 12:00 at night
//   SET.medal(tag, k)  Gate medallion 'Q' | 'R' | 'B' | 'N' glow 0..2 (0.15 = idle by day)      SET.veil(k) the Gate veil 0..1
//   SET.fogAt(z)       the Fog's front z (78 / 90)    SET.fogEyes(k, open)  eye glow (0.6 default) and openness (1 open .. 0.2)
//   SET.fogRoll(k)     #9: the front rolls toward the town by k * 2 u
//   SET.pawns[k]       the 12 stone pawns (home: their row on the Fog's board, facing the town); SET.pawnFace(k, 'A'|'B'|'C')
//   SET.chess          { o, handTown, handFog, plungerTown, plungerFog } the monument's moving nodes (plunger travel 0.22 u)
//   SET.bakery, SET.school, SET.tower, SET.gate, SET.fog, SET.board, SET.signs[r] = { W, E }, SET.ring (chime ring)
//   SET.couch, SET.coffeeTable, SET.cushion, SET.toyKnight, SET.livingRoom
// LOOKS: day (bright soft desaturated daylight, sun from +X high), greyday (lore lines 8-12: overcast, lifted, the Fog darker than
// the sky), midnight (moon key from -X high, lifted: every lamp, window, the Gate and the tower face lit), sunset (warm, spare),
// evening (the living room, warm lamp + dusk through the front windows), livday (the living room by day). See docs/SETS_10.md.
import { CAST_GLB, CAST_AV, castAll } from './cast.js';   // s10 cast (web/story/cast.js, docs/CAST_NOTES.md)
export * from './cast.js';
export const CAM = { fov: 85, aimDrift: 0.12, aimCap: 0.12 };   // aimDrift: style QA (docs/QA_STYLE.md), the aim wander on the DL / DR shots
export const LIV = [420, 0, 0];
export const UP = [300, 0, 0], KIT = [460, 0, 0];   // (s8 names kept for old helpers; nothing is built there in s10)
export const ASSETS = [
  // the board town
  'ch_board', 'ch_street_sign', 'ch_stone_pawn', 'ch_crown_gate', 'ch_fog', 'ch_chime_ring', 'ch_school', 'ch_bread_sign', 'ch_chess_clock',
  'house_a', 'house_b', 'house_c', 'house_d', 'ho_shop', 'cw_clock_tower', 'st_lamp_classic', 'fs_lantern_string', 'st_hedge',
  'st_bench_park', 'st_picket_fence', 'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall', 'nt_bush_round',
  // the living room
  'gd_living_room', 'gd_couch', 'gd_coffee_table', 'gd_tv_stand', 'gd_pillow', 'in_lamp_floor', 'in_bookshelf_full', 'in_rug', 'in_plant_pot',
  'in_coat_rack', 'in_shoe_rack',
  ...CAST_GLB];                  // s10 cast headwear + the toy knight (src/models/ch_wear.py)
export const RBX_ASSETS = [...CAST_AV];   // s10: the whole cast (web/story/cast.js)

// ===================================================================================================== LOOKS
// r8 look rules (docs/LOOK_R8.md; STYLE_REF8 2.3): bright, soft, desaturated, no vignette; night lifted (mean luma >= 65 on every
// frame). Each look: AgX exposure, a hemisphere fill, an image-based fill (env: [sky, horizon, ground, intensity]), the key (sun:
// colour, intensity, direction toward the light), the 2D grade (sat / con / bri) and the bloom threshold.
const BLOOM_R8 = [0.52, 4.0, 0.28];
const OUT = o => ({ fog: [0xd6dce4, 110, 520], night: false, indoor: false, water: 0x8fa3a8, bloom: BLOOM_R8, sat: 1.0, con: 0.97, bri: 1.02, ...o });
export const LOOKS = {
  day: OUT({ sky: 'chday', hemi: [0xe8f0ff, 0xa89a88, 1.05], sun: [0xfff4e6, 2.9, [0.55, 0.95, -0.35]], exp: 0.98, env: [0xdbe6fa, 0xe8e4de, 0x9a948c, 0.6] }),
  greyday: OUT({ sky: 'chgrey', fog: [0xc4cad2, 90, 420], hemi: [0xdfe4ec, 0x8e8c88, 1.25], sun: [0xf2f2f0, 1.35, [0.2, 1.0, -0.3]], exp: 1.06,
    env: [0xd6dce6, 0xcfd2d6, 0x8a8a88, 0.85], sat: 0.9 }),
  midnight: OUT({ sky: 'chnight', night: true, fog: [0x3c4766, 120, 520], hemi: [0xa6b2d0, 0x56545e, 1.0], sun: [0xd6dcee, 1.9, [-0.6, 1.0, -0.25]],
    exp: 1.0, env: [0xa8b4d2, 0x66708a, 0x34363e, 0.62], sat: 0.95, con: 0.96, bri: 1.04 }),
  sunset: OUT({ sky: 'dusk', fog: [0x9a7276, 90, 420], hemi: [0xc8c0e0, 0x7a6460, 0.95], sun: [0xffd2b0, 2.7, [-0.7, 0.28, 0.5]], exp: 1.12,
    env: [0xc4c4e2, 0xe0b8a8, 0x6a5a56, 0.55], sat: 0.92 }),
  // the living room (front windows +Z): a warm dusk through the windows + the floor lamp; by day soft daylight
  evening: OUT({ sky: 'dusk', fog: [0x000000, 200, 600], indoor: true, hemi: [0xc8d6f0, 0x7e746a, 1.0], sun: [0xffe2c8, 2.6, [0.45, 0.32, 1]], exp: 1.12,
    env: [0xc8d4ec, 0xd8cfc4, 0x6a645c, 0.55], sat: 0.94 }),
  livday: OUT({ sky: 'chday', fog: [0x000000, 200, 600], indoor: true, hemi: [0xe6eeff, 0x9a8e80, 1.0], sun: [0xfff2e2, 2.8, [0.4, 0.75, 1]], exp: 0.98,
    env: [0xdfe8ff, 0xe4e0da, 0x86807a, 0.55] }),
};
LOOKS.night = LOOKS.midnight;   // engine fallback names
LOOKS.indoor = LOOKS.evening;
for (const L of Object.values(LOOKS)) if (Array.isArray(L.sun[2])) L.sun[2] = { x: L.sun[2][0], y: L.sun[2][1], z: L.sun[2][2], isRaw: true };

const HOME = [];                                  // props reset() puts back every frame (pose + visibility)
function home(o, vis) { if (!o) return o; HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; }
let ST = null;

// the board's geometry (ASSETS 1b)
const FILES = 'abcdefgh';
const fx = f => -42 + 12 * f, sz = r => -42 + 12 * (r - 1);
const SQ = n => [fx(FILES.indexOf(n[0])), sz(+n[1])];
const BUILT = new Set(['e7', 'd5', 'a7', 'g7', 'b6', 'h5', 'a4', 'g3', ...[...FILES].map(f => f + '1')]);
const COTTAGES = [['a7', 'house_c', 2], ['g7', 'house_b', 5], ['b6', 'house_a', 1], ['h5', 'house_d', 6], ['a4', 'house_b', 3], ['g3', 'house_c', 4]];
const PAL = [ // house recolours (s7): Wall, Shutter, DoorPaint, Roof
  { Wall: 0xf2e2c4, Shutter: 0x2f5a46, DoorPaint: 0x8a2a24, Roof: 0x6a4a3a }, { Wall: 0xc9dcd8, Shutter: 0x24405c, DoorPaint: 0xd8a030, Roof: 0x4a4a52 },
  { Wall: 0xf0c8b0, Shutter: 0x5a2a2a, DoorPaint: 0x2a5a3a, Roof: 0x5a3a30 }, { Wall: 0xe8e0a8, Shutter: 0x4a6a2a, DoorPaint: 0x2a3a6a, Roof: 0x6a5040 },
  { Wall: 0xd8c8e0, Shutter: 0x3a2a5a, DoorPaint: 0xb04030, Roof: 0x3e3e48 }, { Wall: 0xf4f0e6, Shutter: 0x8a3020, DoorPaint: 0x1f4f6f, Roof: 0x5e4436 },
  { Wall: 0xb8d0b0, Shutter: 0x6a4020, DoorPaint: 0xe0c060, Roof: 0x50463e }];
const HM = ['house_a', 'house_c', 'house_b', 'house_d'];

// walkable height (also the engine ground: E.setGround)
function groundY(x, z) {
  if (x > 300) return 0;                                                     // the living room
  const ax = Math.abs(x), az = Math.abs(z);
  if (z >= 57.6) return z < 58.4 && ax <= 100 ? 0.35 : -0.3;                 // balustrade footing / the Fog's board
  if (ax <= 42 && z >= 48.6) {                                               // the dais and its steps
    if (z >= 50) return 0.35; return Math.min(0.35, 0.1167 * (1 + Math.floor((z - 48.6) / 0.4667)));
  }
  if (ax <= 48.6 && az <= 48.6) return (z > -39.6 && z < -36.05 && ax < 47.9) ? 0.06 : 0;   // the board (+ First Street lawn)
  if (ax <= 49.2 && az <= 49.2) return -0.02;                                // the curb
  if (ax <= 58.6 && az <= 58.6) return -0.12;                                // the ring road
  if (ax <= 61.5 && z >= -61.5) return 0;                                    // sidewalks
  return 0;                                                                  // grass
}

export function build(E) {
  const { THREE, PI, v3, world, place, P, FRAMES, SET, setGround, tex, canvasTex } = E;
  setGround(groundY);
  for (const L of Object.values(LOOKS)) if (L.sun[2].isRaw) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z);
  FRAMES.LIV = v3(...LIV);
  const MAP = SET.MAP = {};
  ST = { E, chimeN: 0, chimeO: {}, medal: {}, veil: 0, fogZ: 78, fogEye: [0.6, 1], fogRoll: 0, clock: null };
  SET.groundY = groundY;
  SET.sq = n => { const [x, z] = SQ(n); return v3(x, 0, z); };
  SET.kid = n => { const [x, z] = SQ(n); return v3(x, groundY(x, z + 5), z + 5); };
  for (const f of FILES) for (let r = 1; r <= 8; r++) { MAP[f + r] = SET.sq(f + r); MAP['kid_' + f + r] = SET.kid(f + r); }
  const grp = (name, pos, parent = world) => { const g = new THREE.Group(); g.name = name; g.position.copy(pos); parent.add(g); return g; };
  const wpos = (o, n) => { const e = o && o.getObjectByName(n); if (!e) return null; e.updateWorldMatrix(true, false); return e.getWorldPosition(v3(0, 0, 0)); };
  const grassM = (rx, ry, c = 0x8aa46a) => new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', rx, ry), color: c, roughness: 1 });
  const flat = (x0, x1, z0, z1, y, m, parent = world) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m); s.rotation.x = -PI / 2;
    s.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); s.receiveShadow = true; parent.add(s); return s; };
  const house = (m, x, z, ry, pk, o = {}) => place(m, v3(x, o.y ?? groundY(x, z), z), ry, o.s ?? 0.9, PAL[pk % 7], { clone: true, shadow: o.shadow ?? true, parent: o.parent || world });

  // ===================================================================================================== THE BOARD TOWN
  const B = SET.board = place('ch_board', v3(0, 0, 0), 0, 1, null, { shadow: false });
  B.traverse(n => { if (!n.isMesh) return; n.receiveShadow = true;
    const nm = n.material.name;
    if (nm === 'RoadPaint') { n.material.polygonOffset = true; n.material.polygonOffsetFactor = -4; n.material.polygonOffsetUnits = -4; n.castShadow = false; }
    if (/^(SquareLight|SquareDark|BoardBrass|BoardCurb)$/.test(nm)) n.castShadow = true;   // the curb's / tiles' small edges
    if (/^FogSquare|FogGround/.test(nm)) { n.material = n.material.clone(); fogFade(n.material); } });
  const bmap = n => wpos(B, n);
  for (const n of ['Gate', 'Tower', 'ChessClock', 'Ring_d2', ...Array.from({ length: 12 }, (_, k) => 'PawnRow_' + (k + 1))]) { const p = bmap(n); if (p) MAP[n] = p; }
  // grass round the board town (never under the board, the ring road or the Fog's board; x / z within +-250)
  { const g = grassM(40, 40);
    flat(-250, -61.5, -250, 57.6, -0.015, g); flat(61.5, 250, -250, 57.6, -0.015, g); flat(-61.5, 61.5, -250, -61.5, -0.015, g);
    flat(-250, -140, 57.6, 250, -0.015, g); flat(140, 250, 57.6, 250, -0.015, g);
    flat(-140, 140, 160, 250, -0.6, new THREE.MeshStandardMaterial({ color: 0x5a5e64, roughness: 1 })); }
  // First Street's lawn strip (top 0.06) in front of the grown-ups' houses
  { const lawn = new THREE.Mesh(new THREE.BoxGeometry(95.8, 0.12, 3.55), [0, 0, grassM(24, 1, 0x86a466), 0, 0, 0].map(m => m || new THREE.MeshStandardMaterial({ color: 0x8a8478, roughness: 0.9 })));
    lawn.position.set(0, 0.0, (-39.6 - 36.05) / 2); lawn.receiveShadow = true; world.add(lawn);
    const edge = new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', 24, 1), color: 0xcfc8bc, roughness: 0.9 });
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(95.8, 0.1, 0.14), edge); kerb.position.set(0, 0.03, -36.12); kerb.receiveShadow = true; kerb.castShadow = true; world.add(kerb); }
  // First Street: 8 grown-up houses, backs at z -47.85, facing the board (+Z)
  SET.firstHouses = [];
  for (let f = 0; f < 8; f++) { const m = HM[(f * 3 + 1) % 4]; const o = house(m, fx(f), -43.93, 0, f + 2); SET.firstHouses.push(o); MAP['House_' + FILES[f] + '1'] = v3(fx(f), 0, -43.93); }
  for (let f = 0; f <= 8; f++) { const x = -48 + 12 * f; if (Math.abs(x) < 48) P('nt_bush_round', x, -39.0, f * 1.7, 0.5, { y: 0.06 }); }
  // the cottages on the board (facing First Street, -Z)
  for (const [sq, m, pk] of COTTAGES) { const [x, z] = SQ(sq); house(m, x, z, PI, pk); MAP['Cottage_' + sq] = v3(x, 0, z); }
  // the bakery on e7 (ho_shop facing -Z; sign BAKERY, warm red paint) + the bread sign on its roof
  { const [x, z] = SQ('e7');
    const sign = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#7a2a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e6c070'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#f6ead2'; g.font = '900 78px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BAKERY', w / 2, h / 2 + 4); });
    sign.flipY = false;
    SET.bakery = place('ho_shop', v3(x, 0, z), PI, 1, { PaintGreen: 0xb0453a, ShopSide: 0xd8c4a0, ShopClapboard: 0xd8c4a0 }, { clone: true, shadow: true });
    { const pl = E.planks('#e2d2b4', 7); pl.wrapS = pl.wrapT = THREE.RepeatWrapping; pl.repeat.set(2, 2);
      SET.bakery.traverse(n => { if (n.isMesh && n.material.name === 'ShopSide') { n.material.map = pl; n.material.color.set(0xffffff); n.material.needsUpdate = true; } }); }
    SET.bakery.traverse(n => { if (n.isMesh && n.material.name === 'ShopSign') { n.material = n.material.clone(); n.material.map = sign; n.material.color.set(0xffffff); n.material.needsUpdate = true; } });
    const bb = new THREE.Box3().setFromObject(SET.bakery);
    SET.breadSign = place('ch_bread_sign', v3(x, 7.05, z + 0.4), 0, 1, null, { shadow: true });
    MAP.BakeryRoof = v3(x, bb.max.y, z); }
  // the school on d5 (front toward First Street)
  { const [x, z] = SQ('d5'); SET.school = place('ch_school', v3(x, 0, z), PI, 1, null, { shadow: true });
    MAP.SchoolRoof = v3(x, 7.76, z); const c = wpos(SET.school, 'CupolaTop'); if (c) MAP.SchoolCupola = c; }
  // one lamp per open square, at the square centre + (-4.6, +4.6)
  for (const f of FILES) for (let r = 2; r <= 8; r++) { const n = f + r; if (BUILT.has(n) || n === 'd8' || n === 'e8') continue; const [x, z] = SQ(n);
    P('st_lamp_classic', x - 4.6, z + 4.6, PI / 4, 1, { shadow: true }); MAP['Lamp_' + n] = v3(x - 4.6, 0, z + 4.6); }
  // street signs at both ends of every street (the blade text per street; read from First Street looking +Z)
  SET.signs = {};
  const ORD = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH', '7TH', '8TH'];
  for (let r = 1; r <= 8; r++) {
    const t = canvasTex(1024, 326, (g, w, h) => { g.fillStyle = '#22603e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4f4ec'; g.lineWidth = 16; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 26); g.stroke();
      g.fillStyle = '#f8f8f0'; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (r < 8) { g.font = '900 190px Cap'; g.fillText(ORD[r - 1] + ' ST', w / 2, h / 2 + 8); }
      else { g.font = '900 150px Cap'; g.fillText('8TH ST', w / 2, h / 2 - 26); g.font = '900 58px Cap'; g.fillText('LAST STREET', w / 2, h - 66); } });
    t.flipY = false;
    const mk = x => { const o = place('ch_street_sign', v3(x, -0.12, sz(r) - 4), 0, 1, null, { clone: true, shadow: true });
      o.traverse(n => { if (n.isMesh && n.material.name === 'SignBlade') { n.material.map = t; n.material.needsUpdate = true; } }); return o; };
    SET.signs[r] = { W: mk(-50.4), E: mk(50.4) }; MAP[`Sign_${r}_W`] = v3(-50.4, -0.12, sz(r) - 4); MAP[`Sign_${r}_E`] = v3(50.4, -0.12, sz(r) - 4); }

  // ===================================================================================================== THE GATE END (+Z)
  SET.gate = place('ch_crown_gate', v3(0, 0, 0), 0, 1, null, { shadow: true });
  ST.medalM = {}; ST.veilO = null;
  SET.gate.traverse(n => { if (!n.isMesh) return; const nm = n.material.name;
    if (/^GateMedal_/.test(nm)) { ST.medalM[nm.slice(-1)] = n.material; n.material.emissive.set(0xffcc6a); }
    if (nm === 'GateVeil') { ST.veilO = n; n.material.transparent = true; n.material.depthWrite = false; n.material.side = THREE.DoubleSide; n.castShadow = false; n.renderOrder = 6; }
    if (nm === 'GateDais' || nm === 'Balustrade') n.receiveShadow = true; });
  for (const n of ['Veil', 'GateTop', 'Medallion_Q', 'Medallion_R', 'Medallion_B', 'Medallion_N']) { const p = wpos(SET.gate, n); if (p) MAP[n] = p; }
  // the clock tower (x1.3) on the dais' right wing, its N face (-Z) toward the town; the chime ring on that face
  SET.tower = place('cw_clock_tower', v3(34, 0.35, 53.5), 0, 1.3, null, { shadow: true });
  SET.tower.traverse(n => { if (n.isMesh && n.material.name === 'ClockFace') { n.material = n.material.clone(); ST.faceM = n.material; } });
  SET.ring = place('ch_chime_ring', v3(0, 14.82, -2.125), PI, 1, null, { parent: SET.tower, shadow: false });
  ST.bulbs = []; SET.ring.traverse(n => { if (n.isMesh && /^ChimeBulb_/.test(n.material.name)) { n.material = n.material.clone(); ST.bulbs[+n.material.name.split('_')[1]] = n.material; } });
  SET.tower.updateMatrixWorld(true); MAP.TowerFace = SET.ring.getWorldPosition(v3(0, 0, 0));
  ST.hands = {}; for (const d of ['N', 'E', 'S', 'W']) ST.hands[d] = { h: SET.tower.getObjectByName('HourHand_' + d), m: SET.tower.getObjectByName('MinuteHand_' + d) };
  for (const d of Object.values(ST.hands)) for (const k of ['h', 'm']) if (d[k]) d[k].userData.q0 = d[k].quaternion.clone();
  // the chess clock monument on the left wing, facing the town
  { const o = place('ch_chess_clock', v3(-24, 0.35, 54), PI, 1, null, { shadow: true });
    SET.chess = { o, handTown: o.getObjectByName('HandTown'), handFog: o.getObjectByName('HandFog'), plungerTown: o.getObjectByName('PlungerTown'), plungerFog: o.getObjectByName('PlungerFog') };
    for (const k of ['handTown', 'handFog', 'plungerTown', 'plungerFog']) home(SET.chess[k]); MAP.ChessClock = wpos(o, 'Plaque') || v3(-24, 0.9, 52.9); MAP.ChessClockTop = v3(-24, 4.0, 54); }
  // the bank's density and its integral along a ray (shared by the patched fog step, the sky box and the eyes)
  //   chFogA: front z, density (0 = off), time (s), scale height    chFogB: lit colour (display), half width
  //   chFogC: deep colour (display), forward glow toward the key    chFogD: direction toward the key, glow at the top
  const FOG_GLSL = `
uniform vec4 chFogA; uniform vec4 chFogB; uniform vec4 chFogC; uniform vec4 chFogD;
float chHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float chNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(chHash(i), chHash(i + vec3(1, 0, 0)), f.x), mix(chHash(i + vec3(0, 1, 0)), chHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(chHash(i + vec3(0, 0, 1)), chHash(i + vec3(1, 0, 1)), f.x), mix(chHash(i + vec3(0, 1, 1)), chHash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float chDen(vec3 p, out float n) {
  float t = chFogA.z, y = max(p.y + 0.3, 0.0), zf = chFogA.x;
  vec3 q = vec3(p.x * 0.04 + t * 0.045, y * 0.07 - t * 0.025, p.z * 0.045 + t * 0.06);    // creeps toward the town, billows up
  float n1 = chNoise(q);
  n = n1 * 0.6 + chNoise(q * 2.7 + vec3(3.1, 7.7 + n1, 1.3) + vec3(-t * 0.1, t * 0.06, t * 0.08)) * 0.4;
  float edge = zf - 6.0 - 10.0 * exp(-y / 2.5) - 10.0 * (n - 0.45);     // the leading edge creeps forward at the ground
  float s = smoothstep(edge - 6.0, edge + 12.0, p.z) * smoothstep(zf - 23.5, zf - 19.0, p.z) * (1.0 - 0.7 * smoothstep(zf + 140.0, zf + 380.0, p.z));
  float h = exp(-y / (chFogA.w * (0.45 + n))) * (1.0 - smoothstep(26.0, 58.0, y));   // thick at the ground, thinning, ragged top
  float side = 1.0 - smoothstep(chFogB.w * 0.7, chFogB.w, abs(p.x));
  float d = s * h * (0.06 + 1.9 * smoothstep(0.25, 0.8, n));
  if (y < 5.0 && p.z < zf + 4.0) {                                          // low tendrils at the front, rolling toward the town
    float nf = chNoise(vec3(p.x * 0.16 + t * 0.08, y * 0.35 - t * 0.08, p.z * 0.16 + t * 0.2 + n1 * 1.5));
    d += 1.4 * smoothstep(0.5, 0.85, nf) * exp(-y / 1.4) * smoothstep(zf - 23.0, zf - 17.0, p.z) * (1.0 - smoothstep(zf - 8.0, zf + 4.0, p.z)); }
  return chFogA.y * d * side;
}
void chSeg(vec3 ro, vec3 rd, float a, float b, bool quad, inout float T, inout vec3 acc) {
  float sp = b - a; if (sp <= 0.0) return;
  for (int i = 0; i < 6; i++) {
    float u = (float(i) + 0.5) / 6.0, tt = quad ? a + sp * u * u : a + sp * u, dt = quad ? sp * 2.0 * u / 6.0 : sp / 6.0;
    vec3 p = ro + rd * tt; float n; float d = chDen(p, n);
    float k = 1.0 - exp(-d * dt);
    acc += T * k * mix(chFogC.rgb, chFogB.rgb, clamp(0.25 + p.y / 20.0 + 0.5 * (n - 0.5), 0.0, 1.0)); T *= 1.0 - k;
    if (T < 0.01) return;
  }
}
vec4 chFogAcc(vec3 ro, vec3 pe) {
  if (chFogA.y <= 0.0) return vec4(0.0);
  vec3 rd = pe - ro; float L = length(rd); rd /= max(L, 1e-4);
  float t0 = 0.0, t1 = L, zmin = chFogA.x - 24.0, zmax = chFogA.x + 420.0, ym = 62.0;
  if (abs(rd.z) > 1e-5) { float a = (zmin - ro.z) / rd.z, b = (zmax - ro.z) / rd.z; t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b)); }
  else if (ro.z < zmin) return vec4(0.0);
  if (abs(rd.y) > 1e-5) { float c = (ym - ro.y) / rd.y; if (rd.y > 0.0) t1 = min(t1, c); else t0 = max(t0, c); }
  else if (ro.y > ym) return vec4(0.0);
  if (abs(rd.x) > 1e-5) { float a = (-chFogB.w - ro.x) / rd.x, b = (chFogB.w - ro.x) / rd.x; t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b)); }
  if (t1 <= t0) return vec4(0.0);
  // two marches: the front zone (to z front + 12, at most 60 u) evenly, then the deep bank with steps growing with distance
  float tA = rd.z > 1e-3 ? clamp((chFogA.x + 12.0 - ro.z) / rd.z, t0, t1) : t1; tA = min(tA, t0 + 60.0);
  float T = 1.0; vec3 acc = vec3(0.0);
  chSeg(ro, rd, t0, tA, false, T, acc);
  if (T >= 0.01) chSeg(ro, rd, tA, t1, true, T, acc);
  float al = 1.0 - T; if (al < 1e-4) return vec4(0.0);
  vec3 col = acc / al;
  float fw = max(dot(rd, normalize(chFogD.xyz)), 0.0);
  col += chFogB.rgb * chFogC.w * pow(fw, 6.0);
  return vec4(min(col, vec3(1.0)), al);
}`;
  const FOG_LOOK = ST.fogLook = {   // per look: density, scale height (u), lit / deep colour (display), forward glow, eye strength
    day: { d: 0.17, h: 9, lit: [0.83, 0.86, 0.90], deep: [0.63, 0.66, 0.72], fw: 0.10, eye: 0.26 },
    greyday: { d: 0.17, h: 9.5, lit: [0.75, 0.77, 0.81], deep: [0.52, 0.55, 0.60], fw: 0.0, eye: 0.28 },
    sunset: { d: 0.17, h: 9, lit: [0.93, 0.80, 0.74], deep: [0.60, 0.52, 0.56], fw: 0.25, eye: 0.26 },
    midnight: { d: 0.17, h: 9, lit: [0.64, 0.70, 0.84], deep: [0.40, 0.45, 0.58], fw: 0.12, eye: 0.35 } };
  FOG_LOOK.night = FOG_LOOK.midnight;
  // ---- THE FOG (R10, docs/FOG_R10.md): a real fog bank, no mesh. A ground-hugging volume (thick at the ground, thinning
  // upward, no silhouette) of slowly drifting 3D noise, integrated along every view ray: (1) every fogged material's fog
  // step (THREE.ShaderChunk fog_fragment, patched once here) fogs the geometry inside / behind it by the bank between the lens
  // and the fragment, so the grey board and the stone pawns sink into it by distance; (2) a back-face box over the bank
  // draws the same integral against the sky. Animated from the frame time only (reproducible). ch_fog.glb = the anchors.
  SET.fog = home(place('ch_fog', v3(0, 0, 78), 0, 1, null, { shadow: false }));
  ST.fogU = { A: { x: 78, y: 0, z: 0, w: 7 }, B: { x: 0.8, y: 0.8, z: 0.8, w: 330 }, C: { x: 0.6, y: 0.6, z: 0.6, w: 0 }, D: { x: 0, y: 1, z: 0, w: 0 } };
  { const U = ST.fogU, uni = { chFogA: { value: U.A }, chFogB: { value: U.B }, chFogC: { value: U.C }, chFogD: { value: U.D } };
    // plain {x,y,z,w} objects (not Vector4): UniformsUtils.clone() passes them by reference, so every material shares them
    Object.assign(THREE.UniformsLib.fog, uni);
    for (const sh of Object.values(THREE.ShaderLib)) if (sh.uniforms && sh.uniforms.fogColor) Object.assign(sh.uniforms, uni);
    const C = THREE.ShaderChunk;
    if (!C.fog_pars_fragment.includes('chFogAcc')) {
      C.fog_pars_vertex += '\n#ifdef USE_FOG\nvarying vec3 vChFogW;\n#endif\n';
      C.fog_vertex += '\n#ifdef USE_FOG\nvChFogW = (mvPosition.xyz - viewMatrix[3].xyz) * mat3(viewMatrix);\n#endif\n';
      C.fog_pars_fragment += '\n#ifdef USE_FOG\nvarying vec3 vChFogW;\n' + FOG_GLSL + '\n#endif\n';
      C.fog_fragment += '\n#ifdef USE_FOG\n{ vec4 fb = chFogAcc(cameraPosition, vChFogW); gl_FragColor.rgb = mix(gl_FragColor.rgb, fb.rgb, fb.a); }\n#endif\n';
    }
    // the sky side: the bank's box (x -/+330, y to 62, z front - 30 .. front + 420; the integral starts at front - 24), back faces, the same integral
    const vol = new THREE.Mesh(new THREE.BoxGeometry(660, 64, 450), new THREE.ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, toneMapped: false,
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: FOG_GLSL + '\nvarying vec3 vW; void main() { gl_FragColor = chFogAcc(cameraPosition, vW); }' }));
    vol.position.set(0, 31.7, 195); vol.renderOrder = 2; vol.frustumCulled = false; vol.name = 'FogVolume'; vol.raycast = () => {}; SET.fog.add(vol);
    // the eyes: two faint warm glows deep in the bank (FogEyeL / R anchors), dimmed by the fog in front of them; billboards
    ST.eyes = []; ST.eyeM = [];
    for (const s of ['L', 'R']) {
      const a = SET.fog.getObjectByName('FogEye' + s), m = new THREE.ShaderMaterial({ uniforms: { ...uni, uK: { value: 0.6 }, uOpen: { value: 1 }, uC: { value: v3(0, 0, 0) } },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: FOG_GLSL + `
          uniform float uK; uniform float uOpen; uniform vec3 uC; varying vec2 vUv;
          void main() { vec2 q = vec2(vUv.x, vUv.y / max(0.12, uOpen));
            float g = exp(-dot(q, q) * 9.0) * 0.8 + exp(-dot(q * vec2(0.55, 1.6), q * vec2(0.55, 1.6)) * 2.2) * 0.35;
            float tr = 1.0 - chFogAcc(cameraPosition, uC).a;
            gl_FragColor = vec4(vec3(1.0, 0.93, 0.78) * g * uK * tr, 1.0); }` });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.9), m); q.renderOrder = 3; q.frustumCulled = false; q.raycast = () => {}; q.name = 'FogEyeGlow' + s; (a || SET.fog).add(q);
      if (!a) q.position.set(s === 'L' ? -7 : 7, 9, 12);
      ST.eyes.push(q); ST.eyeM.push(m); }
    SET.fog.updateMatrixWorld(true);
    for (const [k, s] of [[0, 'L'], [1, 'R']]) MAP['FogEye' + s] = ST.eyes[k].getWorldPosition(v3(0, 0, 0)); }
  // the stone pawns in a row on the Fog's board (facing the town), half in the bank
  SET.pawns = [];
  for (let k = 0; k < 12; k++) { const p = MAP['PawnRow_' + (k + 1)] || v3(-38.5 + 7 * k, -0.3, 66);
    const o = home(place('ch_stone_pawn', v3(p.x, -0.3, p.z), PI, 1, null, { clone: false, shadow: true })); o.name = 'StonePawn' + k; SET.pawns.push(o); }
  SET.pawnFace = (k, f) => { const o = SET.pawns[k]; if (!o) return; for (const c of 'ABC') { const h = o.getObjectByName('PawnHead' + c); if (h) h.visible = c === f; } };
  ST.pawnFaces = SET.pawns.map((o, k) => 'ABC'[k % 3]);
  // the ring (#19-35): 12 pawns on r 3.4 round d2 (-6, -30), facing in; pawn 0 due east (+X), counter-clockwise seen from above
  SET.ringSpot = k => { const c = MAP.Ring_d2 || v3(-6, 0, -30), a = k / 12 * 2 * PI; return v3(c.x + 3.4 * Math.cos(a), 0, c.z - 3.4 * Math.sin(a)); };
  SET.placeRing = () => SET.pawns.forEach((o, k) => { const p = SET.ringSpot(k), c = MAP.Ring_d2 || v3(-6, 0, -30); o.position.copy(p); o.rotation.set(0, Math.atan2(c.x - p.x, c.z - p.z), 0); });

  // ===================================================================================================== AROUND THE BOARD
  // -X / +X rows facing the board (one house per street), second rows behind
  for (let r = 1; r <= 8; r++) {
    house(HM[r % 4], -67.4, sz(r), PI / 2, r + 1); house(HM[(r + 2) % 4], 67.4, sz(r), -PI / 2, r + 4);
    house(HM[(r + 1) % 4], -86, sz(r) + 3, PI / 2, r + 3, { shadow: false }); house(HM[(r + 3) % 4], 86, sz(r) - 3, -PI / 2, r, { shadow: false });
  }
  // behind First Street (-Z): a row facing the board across the ring road, a second row, then trees
  for (let k = 0; k < 12; k++) { const x = -66 + 12 * k; house(HM[(k + 2) % 4], x, -67.4, 0, k + 3); house(HM[k % 4], x + 4, -88, 0, k + 1, { shadow: false }); }
  // trees: between the rows and beyond (instanced; nothing on the board or the ring road)
  { const TREES = { nt_oak: [], nt_oak2: [], nt_birch: [], nt_pine_tall: [] }, TN = Object.keys(TREES);
    const add = (x, z, k, s) => TREES[TN[k % 4]].push([x, z, k * 1.37, s]);
    let k = 0;
    for (let r = 0; r <= 8; r++) { const z = sz(1) - 6 + 12 * r; add(-63.8, z, k++, 0.75); add(63.8, z, k++, 0.75); add(-76, z + 5, k++, 0.9); add(76, z - 5, k++, 0.9); }
    for (let i = 0; i <= 12; i++) { const x = -72 + 12 * i; add(x, -63.8, k++, 0.7); add(x + 6, -78, k++, 0.95); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; const R = 112 + (i % 3) * 14; const x = Math.sin(a) * R, z = Math.cos(a) * R * 0.9; if (z > 50) continue; add(x, z, k++, 1.1 + (i % 2) * 0.2); }
    for (let i = 0; i < 18; i++) { const x = (i % 2 ? 1 : -1) * (66 + (i >> 1) * 8.5); add(x, 53 + (i % 3) * 1.5, k++, 0.95); }   // the +Z corners / beyond the balustrade ends
    for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (104 + (i >> 1) * 6); add(x, 61 + (i % 3) * 3, k++, 1.0); }
    for (const [n, list] of Object.entries(TREES)) if (list.length) E.inst(n, list, { shadow: false }); }
  // ring-road lamps on the sidewalks + New Year's lantern strings between them (outer side; never over the board)
  { const LZ = []; for (let k = 0; k <= 10; k++) LZ.push(-50.5 + 10.1 * k);
    for (const z of LZ) { P('st_lamp_classic', -59.6, z, PI / 2, 1, { shadow: false }); P('st_lamp_classic', 59.6, z, -PI / 2, 1, { shadow: false }); }
    for (const x of LZ) P('st_lamp_classic', x, -59.6, 0, 1, { shadow: false });
    for (let k = 0; k < 10; k++) { const z = (LZ[k] + LZ[k + 1]) / 2;
      P('fs_lantern_string', -59.6, z, PI / 2, 1, { y: 0, shadow: false }); P('fs_lantern_string', 59.6, z, PI / 2, 1, { y: 0, shadow: false });
      P('fs_lantern_string', z, -59.6, 0, 1, { y: 0, shadow: false }); }
    // the dais wings: lamps at the front corners and strings along the wing fronts (z 50.6, never in front of the Gate)
    for (const x of [-41, -30.9, -20.8, 20.8, 30.9, 41]) P('st_lamp_classic', x, 50.6, PI, 1, { y: 0.35, shadow: false });
    for (const x of [-35.95, -25.85, 25.85, 35.95]) P('fs_lantern_string', x, 50.6, 0, 1, { y: 0.35, shadow: false });
    // benches on the dais wings (facing the board)
    for (const x of [-34, -14.5, 14.5, 26]) P('st_bench_park', x, 56.3, PI, 1, { y: 0.35 }); }

  // ===================================================================================================== LIVING ROOM (FRAMES.LIV)
  const LVG = SET.living = grp('Living', FRAMES.LIV);
  const LV = (x, y, z) => v3(LIV[0] + x, LIV[1] + y, LIV[2] + z);
  const at = (n, x, y, z, ry = 0, s = 1, rc = null, o = {}) => (E.G[n] ? home(place(n, v3(x, y, z), ry, s, rc, { parent: LVG, clone: !!rc, shadow: true, ...o })) : null);
  SET.livingRoom = place('gd_living_room', v3(0, 0, 0), 0, 1, null, { parent: LVG, shadow: true });
  for (const n of ['WindowL', 'WindowR', 'DoorFront', 'StairFoot', 'StairTop']) { const p = wpos(SET.livingRoom, n); if (p) MAP['LIV_' + n] = p; }
  SET.couch = at('gd_couch', 0, 0, -5.4, 0, 1);
  if (SET.couch) SET.couch.traverse(n => { if (n.isMesh && /KnitThrow/.test(n.name + (n.material.name || ''))) n.visible = false; });
  if (SET.couch) SET.couch.traverse(n => { if (/KnitThrow/.test(n.name)) n.visible = false; });
  for (const n of ['SitL', 'SitR', 'FeetL', 'FeetR']) { const p = wpos(SET.couch, n); if (p) MAP['LIV_' + n] = p; }
  SET.coffeeTable = at('gd_coffee_table', 0, 0, -2.8, 0, 1);
  SET.tv = at('gd_tv_stand', 0, 0, 6.0, PI, 1);
  at('in_bookshelf_full', 7.6, 0, -2.0, -PI / 2, 1);
  SET.livLamp = at('in_lamp_floor', 2.9, 0, -5.6, 0, 1);
  at('in_plant_pot', 6.3, 0, 5.85, 0.6, 1);
  at('in_rug', 0, 0.004, -0.6, 0, 2.2, { RugWool: 0x8a5a40 });
  at('in_coat_rack', 7.45, 0, 1.9, -PI / 2, 1); at('in_shoe_rack', 7.55, 0, 5.1, -PI / 2, 1);
  SET.cushion = at('gd_pillow', -1.5, 0.045, 0.5, 0.25, 1, { PillowCase: 0xd49a2a, PillowStripe: 0xe8c070 });
  if (SET.cushion) SET.cushion.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.color.set(0xd49a2a); n.material.map = null; n.material.needsUpdate = true; } });
  SET.toyKnight = E.G.ch_toy_knight ? at('ch_toy_knight', 0.45, 0.89 + 0.078, -2.7, 0.35, 1, null, { rz: PI / 2 }) : null;
  MAP.LIV_couch = LV(0, 0, -5.4); MAP.LIV_table = LV(0, 0, -2.8); MAP.LIV_TableTop = LV(0, 0.89, -2.8); MAP.LIV_cushion = LV(-1.5, 0, 0.5);
  {   // outside the front windows: lawn, a fence, the street and the houses across
    const og = grp('LivOutside', FRAMES.LIV);
    const g2 = grassM(26, 17, 0x7a9660), f2 = (w, d, x, y, z, m) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); s.rotation.x = -PI / 2; s.position.set(x, y, z); s.receiveShadow = true; og.add(s); };
    f2(130, 84, 0, -0.16, 6.75 + 42, g2);
    f2(130, 7, 0, -0.1, 22.5, new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 20, 1), color: 0x8a8680, roughness: 0.95 }));
    for (let x = -14; x < 14; x += 3.2) if (x < 1.2 || x > 3.6) place('st_picket_fence', v3(x + 1.6, -0.02, 18.4), 0, 0.5, null, { parent: og, sx: 1 });
    [[-22, 34, 0], [-6, 33, 1], [10, 34.5, 2], [26, 33, 3]].forEach(([x, z, k]) => place(HM[k], v3(x, -0.1, z), PI, 1, PAL[(k + 1) % 7], { clone: true, shadow: false, parent: og }));
    for (const [n, x, z] of [['nt_oak', -11, 14], ['nt_birch', 12, 13], ['nt_oak2', -3, 28], ['nt_pine_tall', 18, 28]]) place(n, v3(x, -0.02, z), x, 1, null, { parent: og, shadow: false });
    place('st_lamp_classic', v3(4.8, -0.1, 19.6), PI, 1, null, { parent: og });
  }
  ST.livLight = new THREE.PointLight(0xffc890, 0, 12, 1.6); ST.livLight.position.copy(LV(2.9, 2.6, -5.4)); world.add(ST.livLight);

  // ===================================================================================================== LIGHTS / SKIES / FILL
  ST.gateLight = new THREE.PointLight(0xffd090, 0, 34, 1.4); ST.gateLight.position.set(0, 6, 47); world.add(ST.gateLight);
  ST.towerLight = new THREE.PointLight(0xffd8a0, 0, 40, 1.4); ST.towerLight.position.copy(MAP.TowerFace).add(v3(0, 0, -3)); world.add(ST.towerLight);
  E.SKIES.chday = E.paintSky({ seed: 12, sunAt: v3(55, 60, -35), below: '#d8dde2', haze: 'rgba(236,238,240,0.9)',
    grad: [[0, '#5f8fcf'], [0.5, '#86abdc'], [0.8, '#aec7e6'], [0.93, '#d4e0ee'], [1, '#eef1f2']],
    glow: [[520, 'rgba(255,246,226,0.35)'], [150, 'rgba(255,250,236,0.6)'], [40, 'rgba(255,255,250,1)']],
    clouds: { n: 34, shade: 'rgba(176,186,206,0.95)', body: 'rgba(255,255,252,0.98)', rim: 'rgba(255,246,226,1)' }, cirrus: [20, 'rgba(255,255,255,0.3)'],
    hills: [['rgba(150,166,170,0.5)', 26, 22, 3], ['rgba(118,138,124,0.7)', 15, 12, 7]] });
  E.SKIES.chgrey = E.paintSky({ seed: 43, below: '#b8bec6', haze: 'rgba(206,212,218,1)',
    grad: [[0, '#8a96a4'], [0.55, '#aab4c0'], [1, '#ccd2d8']],
    clouds: { n: 36, shade: 'rgba(140,148,160,0.7)', body: 'rgba(206,212,220,0.7)', rim: 'rgba(226,230,234,0.5)' },
    hills: [['rgba(150,158,164,0.6)', 24, 22, 3], ['rgba(124,134,138,0.8)', 14, 12, 7]] });
  E.SKIES.chnight = E.paintSky({ seed: 38, sunAt: v3(-200, 220, -120), below: '#3a4664', haze: 'rgba(84,100,140,0.85)', stars: 1400,
    grad: [[0, '#16223e'], [0.45, '#22355c'], [0.8, '#3c5282'], [1, '#5a6e9a']],
    glow: [[380, 'rgba(120,146,206,0.35)'], [110, 'rgba(190,206,246,0.5)']],
    clouds: { n: 18, shade: 'rgba(40,52,84,0.8)', body: 'rgba(64,80,118,0.75)', rim: 'rgba(140,160,206,0.6)', alpha: 0.75 },
    hills: [['rgba(44,56,86,0.85)', 24, 22, 3], ['rgba(30,40,64,0.95)', 14, 12, 7]] });
  // image-based fill per look (PMREM of a soft gradient sphere), made at boot
  ST.pmrem = new THREE.PMREMGenerator(E.renderer); ST.envs = {};
  ST.envOf = (top, mid, bot) => { const key = [top, mid, bot].join(); if (ST.envs[key]) return ST.envs[key];
    const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 48, 24), pos = g.attributes.position, col = [];
    const ct = new THREE.Color(top), cm = new THREE.Color(mid), cb = new THREE.Color(bot), c = new THREE.Color();
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k) / 10; if (y >= 0) c.copy(cm).lerp(ct, Math.pow(y, 0.6)); else c.copy(cm).lerp(cb, Math.pow(-y, 0.45)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const rt = ST.pmrem.fromScene(sc, 0.04); g.dispose(); return (ST.envs[key] = rt.texture); };
  for (const L of Object.values(LOOKS)) if (L.env) ST.envOf(L.env[0], L.env[1], L.env[2]);
  // r8 LOOK: the world's albedo is desaturated (the reference's pastel world, S ~0.25), the cast keeps its colour (it is built
  // after this). Gold, the medallions, the lamps and the bulbs keep more of theirs.
  const DESAT = { GateGold: 0.9, ChimeBrass: 0.9, BoardBrass: 0.85, CrownGold: 1, BreadCrust: 0.85, RoadPaint: 1, SignBlade: 0.85, NoBack: 0.9 }, DESAT_K = 0.74;
  const desat = m => { if (!m || !m.isMeshStandardMaterial || m.userData.r8desat !== undefined || /^(GateMedal_|ChimeBulb_|FogEyeGlow|GateVeil)/.test(m.name)) return;
    const k = DESAT[m.name] ?? DESAT_K; m.userData.r8desat = k; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { float lw = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(lw), diffuseColor.rgb, ${k.toFixed(3)}); }`); };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|r8desat' + k; m.needsUpdate = true; };
  world.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(desat); });

  // ===================================================================================================== API
  SET.chimes = (n, o = {}) => { ST.chimeN = n; ST.chimeO = o; };
  SET.clock = (h, m) => { ST.clock = [h, m]; };
  SET.medal = (tag, k) => { ST.medal[tag] = k; };
  SET.veil = k => { ST.veil = k; };
  SET.fogAt = z => { ST.fogZ = z; };
  SET.fogEyes = (k, open = 1) => { ST.fogEye = [k, open]; };
  SET.fogRoll = k => { ST.fogRoll = k; };
  SET.frameOf = p => (p.x > 395 && p.x < 444 ? 'liv' : 'town');

  // the Fog's board fades into the mist with distance from the balustrade (world z 70 .. 130)
  function fogFade(m) {
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFZ;').replace('#include <project_vertex>', '#include <project_vertex>\nvFZ = (modelMatrix * vec4(transformed, 1.0)).z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFZ;')
        .replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 0.6 + vec3(0.30, 0.31, 0.34) * 0.4, smoothstep(70.0, 130.0, vFZ));\n#include <fog_fragment>'); };   // R10: before the fog step (the bank then covers it)
    m.customProgramCacheKey = () => 'chfogfade';
  }
}

// ===================================================================================================== CAST
export function cast(E) {
  castAll(E);   // s10: every character, headwear, costumes, faces and the pose helpers live in web/story/cast.js (docs/CAST_NOTES.md)
}

// ===================================================================================================== PER FRAME
export function reset(E, t, i) {
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  ST.chimeN = 0; ST.chimeO = {}; ST.medal = {}; ST.veil = 0; ST.fogZ = 78; ST.fogEye = [0.6, 1]; ST.fogRoll = 0; ST.clock = null;
  E.SET.pawns.forEach((o, k) => E.SET.pawnFace(k, ST.pawnFaces[k]));
}

const _v = { x: 0 };
export function after(E, t, i) {
  if (!ST) return;
  const { THREE, camera, sun, SET: S_ } = E, L = E.curLook, name = E.curLookName;
  const night = !!(L && L.night), fr = S_.frameOf(camera.position);
  // ---- image-based fill
  if (L && L.env) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
  // ---- the sun's shadow box grows with the view (the aerials see the whole board with shadows; mediums stay sharp)
  { const d = camera.position.distanceTo(sun.target.position), ext = Math.max(26, Math.min(125, d * 0.85)), sc = sun.shadow.camera;
    if (sc.right !== ext) { sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.far = 80 + ext * 1.6; sc.updateProjectionMatrix(); } }
  // ---- the tower: hands (11:59 by day, 12:00 at night unless a shot sets them), the chime ring, the face glow at night
  const [hh, mm] = ST.clock || (night ? [12, 0] : [11, 59]);
  for (const [d, H] of Object.entries(ST.hands)) for (const [k, a] of [['h', -((hh % 12) + mm / 60) / 12 * 2 * Math.PI], ['m', -mm / 60 * 2 * Math.PI]]) {
    const o = H[k]; if (!o) continue; const ax = d === 'N' ? [0, 0, -1] : d === 'S' ? [0, 0, 1] : d === 'E' ? [1, 0, 0] : [-1, 0, 0];
    o.quaternion.copy(o.userData.q0).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...ax), a)); }
  const pulse = ST.chimeO.pulse || 0;
  ST.bulbs.forEach((m, k) => { if (!m) return; const on = ST.chimeO.red12 ? k === 12 : k <= ST.chimeN;
    m.emissive.set(ST.chimeO.red12 && k === 12 ? 0xff3020 : 0xffc05a); m.emissiveIntensity = on ? (night ? 2.4 : 1.6) * (1 + 0.6 * pulse) : 0;
    m.color.set(on ? 0xfff0d0 : 0xd8d2c4); });
  if (ST.faceM) { ST.faceM.emissive = ST.faceM.emissive || new THREE.Color(); ST.faceM.emissive.set(0xfff0c8); ST.faceM.emissiveIntensity = night ? 0.55 * (1 + 0.6 * pulse) : 0; }
  ST.towerLight.intensity = night ? 3.0 * (1 + 0.6 * pulse) : 0;
  // ---- the Gate: medallions (idle glow by day 0.15, at night 0.5), veil, a warm fill on the gold at night
  for (const [tag, m] of Object.entries(ST.medalM)) { const k = ST.medal[tag] ?? (night ? 0.5 : 0.15); m.emissiveIntensity = k * 1.6; }
  if (ST.veilO) { ST.veilO.visible = ST.veil > 0.01; ST.veilO.material.opacity = 0.45 * ST.veil; ST.veilO.material.emissiveIntensity = 1.2 * ST.veil; }
  ST.gateLight.intensity = night ? 4.0 : 0;
  // ---- the Fog (R10): front position (fogAt / the roll #9), its light per look, the drift (frame time only), the eyes
  S_.fog.position.z = ST.fogZ - 2 * ST.fogRoll;
  { const U = ST.fogU, F = ST.fogLook[name] || ST.fogLook.day, on = S_.fog.visible && !(L && L.indoor);
    U.A.x = S_.fog.position.z; U.A.y = on ? F.d : 0; U.A.z = t; U.A.w = F.h;
    [U.B.x, U.B.y, U.B.z] = F.lit; [U.C.x, U.C.y, U.C.z] = F.deep; U.C.w = F.fw;
    if (L && L.sun) { const d = L.sun[2]; const n = Math.hypot(d.x, d.y, d.z) || 1; U.D.x = d.x / n; U.D.y = d.y / n; U.D.z = d.z / n; }
    const k = ST.fogEye[0], op = ST.fogEye[1];
    ST.eyes.forEach((q, j) => { q.quaternion.copy(camera.quaternion); q.updateMatrixWorld(true);
      const m = ST.eyeM[j]; m.uniforms.uK.value = on ? k * F.eye : 0; m.uniforms.uOpen.value = op; q.getWorldPosition(m.uniforms.uC.value); }); }
  // ---- the living room's floor lamp (evening / night at home)
  ST.livLight.intensity = fr === 'liv' && (name === 'evening' || night) ? 3.0 : 0;
}

export function surface(p, E) {
  if (p.x > 300) return 'wood';
  const ax = Math.abs(p.x), az = Math.abs(p.z);
  if (p.z >= 48.6 && ax <= 42) return 'stone';
  if (ax <= 48.6 && az <= 48.6) return p.z > -39.6 && p.z < -36.05 ? 'grass' : 'stone';
  if (ax <= 58.6 && az <= 58.6) return 'cobble';
  if (ax <= 61.5 && p.z >= -61.5) return 'stone';
  return 'grass';
}
