// s21 "Never Stop Pushing" - MAIN STREET + THE LEANERS + THE POLES (web/story/m21/street21.js). DESIGN part block-in at the FINAL
// coordinates (docs/STAGING.md "1. Layout"). Not wired into sets.js yet (the sets part: import { street21 } from './m21/street21.js'
// and call street21(E, ST) in cast() after the cast, then remove the STUB set; web/test/design21.js calls it itself).
//
// FRAME: street-local coords round SET.MAP.Main = S0 = world (0, 0, -1000); SET.mn(x, y, z) -> world v3. x EAST, y up, z SOUTH.
// Main Street runs W-E along x, centred on x 0 (THE MIDDLE: the crowns meet over it). The NORTH row faces +z (south, onto the
// street), the SOUTH row faces -z.
//   THE LEANERS: king a (bearded, t21_king_a) at the WEST end, king b (clean-shaven, t21_king_b) at the EAST end, each standing
//     on Main Street's axis (z 0) and tipping toward the other about its PIVOT = the front bottom edge of its hem: a at
//     x -X0, b at x +X0, X0 = 66.82 (= the crown front points' reach at 50 deg: they meet exactly over x 0, y 56.3).
//     Notch angles from vertical (both kings the same): 25 (start) / 30 (notch one) / 35 (notch two) / 40 (notch three) /
//     50 (THE MEET, crown tip on crown tip). SET.kings21({ a, b, t }) sets them (deg); SET.notch21(t) = the story table of
//     angles as a pure function of story time with the 0.3 s drop + hard stop (the act part keys the BOOM words; see NOTCH21).
//     Crown-gap (front point to front point): 25: 60.1 m / 30: 46.6 / 35: 33.7 / 40: 21.6 / 45: 10.3 / 50: 0.
//     Crown top heights: 84.7 / 82.5 / 79.7 / 76.3 / 67.7 m; the crown's lowest gold/jewel: 68.9 / 65.7 / 62.0 / 57.9 / 48.4 m
//     (roof ridges <= 13 m, the church steeple 22.4 m: the crowns stay > 35 m above every roof at every notch).
//   ROBE CLEARANCE (the scrape): the robe front is a flat plane 0.6 behind the pivot: at height y it stands at
//     x_robe(y) = -X0 + y tan(th) - 0.6 / cos(th) (king a; mirror for b). y 10: 25 -> -62.8, 30 -> -61.7, 35 -> -60.5,
//     40 -> -59.2. The end houses' king-side walls are at x -59.25 / +59.25 (wall), their roofs reach y 12.3:
//     clear at 25 + 30, the robe touches the roof tops at 35 ("our roofs scraped stone robes": the props part tears shingles
//     off the end-house roofs, the ROOF never shows through the stone), at 40 the end-house roofs are dented (props part: the
//     crushed-roof swap) = the cramped kitchen of line 21.
//   STREET: cobblestone road z -5 .. 5 (cobble_col, y 0.02), concrete sidewalks z +-5 .. +-7.5 (y 0.12, kerbs), grass front yards
//     to the houses; the cobbled KING PLAZAS round each king base (x -112 .. -60 / 60 .. 112, z -34 .. 34); grass beyond; tree
//     belts behind the rows; low hills on the horizon (haze).
//   LOTS (house x 1.3, lot pitch 13 m): x -53.5, -40.5, -27.5, -14.5, 0, 14.5, 27.5, 40.5, 53.5. NORTH row centre z -17.5 (front
//     porch edge z -9.5), SOUTH row z +17.5. Named lots (LAYOUT21.lots): see the table below + docs/STAGING.md.
//   POLES: one per house (+ the specials): the BUTT on a wooden chock in the front yard at z +-8.6 (y 0.02), the TIP on the king's
//     robe front with an iron cap; the contact height u (m up the body) solved per lot so the pole rises at ~36 deg; contacts
//     sorted so no two poles touch (min clearance logged by the test). The pole tip is fixed on the stone (moves with the king),
//     the butt stays in its chock: the shaft length is recomputed every frame (a few cm per notch at most... see SET.poles21).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const T21_OWN = ['t21_king_a', 't21_king_b', 't21_pole_cap', 't21_pole_butt', 't21_swing', 't21_swing_crushed', 't21_book_red', 't21_book_yellow',
  't17_house_a', 't17_house_b', 't17_house_c', 't17_house_d', 't17_house_e', 't17_bakery', 't17_church', 'townhall', 't12_school', 't12_shop',
  'st_lamp_classic', 'st_postbox', 'st_picket_fence', 'nt_oak', 'nt_oak2', 'nt_pine_tall', 'nt_birch', 'nt_bush_round', 'st_hydrant', 't17_car_a', 't17_car_b'];
const LOADED = {};
await Promise.all(T21_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('street21: no ' + n); } }));

export const HS = 1.3;
export const X0 = 66.82;                      // the kings' pivots (front hem edges) at x -X0 (a) / +X0 (b)
export const NOTCH = { start: 25, one: 30, two: 35, three: 40, meet: 50 };
export const LAYOUT21 = {
  S0: [0, 0, -1000], X0, road: [-5, 5], walk: 2.5, rowN: -17.5, rowS: 17.5, buttZ: 8.6,
  // lot table: x, row (-1 N / +1 S), model, role
  lots: [
    [-53.5, -1, null, 'GARDEN'], [-40.5, -1, 't17_house_e', 'FAMILY'], [-27.5, -1, 't12_school', 'SCHOOL'], [-14.5, -1, 't17_house_c', 'house'],
    [0, -1, 't17_church', 'CHURCH'], [14.5, -1, 't17_house_d', 'house'], [27.5, -1, 'townhall', 'TOWNHALL'], [40.5, -1, 't17_house_b', 'house'], [53.5, -1, 't17_house_a', 'POLEBARN'],
    [-53.5, 1, null, 'GARY'], [-40.5, 1, 't17_house_d', 'house'], [-27.5, 1, 't12_shop', 'BARBER'], [-14.5, 1, 't17_house_a', 'GRANDMA'],
    [0, 1, 't17_house_c', 'house'], [14.5, 1, 't17_house_e', 'house'], [27.5, 1, 't17_house_a', 'house'], [40.5, 1, 't17_house_c', 'house'], [51.5, 1, 't17_bakery', 'BAKERY']],
  // the END LOTS (the robe zone): A-N = the family GARDEN (open: the swing set), A-S = Mr. GARY's pancake (flat), B-S = the BAKERY
  // (flattened by the elbow at notch two, line 17), B-N = THE POLE BARN (the town's spare-pole store: its roof scrapes the robe at
  // notch two, dents at notch three, its top floor is crushed under the hem at the meet; nobody is in it). Every other lot is clear
  // of the robes and hands at every angle up to the meet (STAGING "1. Layout": the clearance table).
  backyard: { x: -52.8, z: -24.9 },           // the family backyard swing set (king a's TipL3 falls here at notch one: x -52.79, z -24.80, from y 18.4)
  meter: { P: [0, 1.5, 3.0], pitch: 67, yaw: 0, fov: 95 },   // THE LOCKED METER CAMERA (see SET.meter21)
};
// the notch story table (deg): [story time of the drop (s), angle after it]. PLACEHOLDER times = the BOOM word onsets in
// build/timing.json (3: 18.6, 13: 51.3, 17: 65.4, 20: 77.2); the act part re-keys them on W(line, 'BOOM'). Line 3's BOOM is the
// teaching DEMO ("Every time we slip... BOOM. It gets smaller."): a small 25 -> 26.5 dip; 25..29: the fall to the meet in slow
// motion from W(25,'fall') to W(30,'BONK').
export const NOTCH21 = [[0, 25], [18.6, 26.5], [51.3, 30], [65.4, 35], [77.2, 40]];
export const FALL21 = { t0: 99.4, t1: 120.0 };    // "Both kings began to FALL" -> "BONK": 40 -> 50 (eased, slow motion)

export function street21(E, ST = {}) {
  const { THREE, PI, v3, world, SET, place } = E;
  Object.assign(E.G, LOADED);
  const MAP = SET.MAP = SET.MAP || {}, L = LAYOUT21, S0 = MAP.Main = v3(...L.S0);
  const mn = SET.mn = (x, y, z) => v3(S0.x + x, S0.y + y, S0.z + z);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
  const tx = (f, r) => E.tex('../textures/' + f, r, r);
  const G = new THREE.Group(); G.name = 'Main21'; G.position.copy(S0); world.add(G); G.updateMatrixWorld(true);
  const hash = E.hash || ((a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); });
  const regFloor = m => { m.updateMatrixWorld(true); if (SET.addFloor) SET.addFloor(m); else (SET.FLOORS = SET.FLOORS || []).push({ m, box: new THREE.Box3().setFromObject(m) }); return m; };
  const P = (n, x, y, z, ry = 0, s = 1, o = {}) => (E.G[n] ? place(n, mn(x, y, z), ry, s, null, o) : null);
  const plane = (x0, x1, z0, z1, y, mat, name = 'g') => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), g = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w / 4)), Math.max(1, Math.ceil(d / 4)));
    g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    { const Pp = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, Pp.getX(i), -Pp.getZ(i)); U.needsUpdate = true; }
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = name; G.add(m); return m; };
  // ------------------------------------------------------------------------------------------- ground (no overlaps)
  const grass = M(0x8fb86a, { map: tx('grass_col.jpg', 1 / 4), name: 'M21Grass' });
  // review21: a large-scale (world xz) light/dark + hue mottling on the lawns so the far fields never read as one flat green when
  // the 4 m texture mips out (the meet wide / the meter / the drone look over 100+ m of lawn). Pure function of position.
  grass.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGW21;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGW21 = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vGW21;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n21(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ float m = 0.55 * n21(vGW21 / 23.0) + 0.3 * n21(vGW21 / 7.0 + 13.1) + 0.15 * n21(vGW21 / 2.3 + 5.7);
  diffuseColor.rgb *= mix(vec3(0.80, 0.84, 0.74), vec3(1.10, 1.07, 0.95), m); }`); };
  grass.customProgramCacheKey = () => 'M21Grass_mottle';
  const cobble = M(0xd0c6ba, { map: tx('cobble_col.jpg', 1 / 2.2), name: 'M21Cobble', roughness: 0.85 });
  const conc = M(0xd8d2c8, { map: tx('concrete_col.jpg', 1 / 2.6), name: 'M21Walk' });
  const kerbM = M(0xc4beb4, { map: tx('concrete_col.jpg', 1 / 1.3), name: 'M21Kerb', side: THREE.DoubleSide });
  const PZ = { x0: 60, x1: 112, z: 34 };
  // grass in four pieces round the street + plazas (the cobbles / walks never overlap it)
  regFloor(plane(-400, 400, -400, -PZ.z, 0, grass, 'grassN')); regFloor(plane(-400, 400, PZ.z, 400, 0, grass, 'grassS'));
  regFloor(plane(-400, -PZ.x1, -PZ.z, PZ.z, 0, grass, 'grassW')); regFloor(plane(PZ.x1, 400, -PZ.z, PZ.z, 0, grass, 'grassE'));
  regFloor(plane(-PZ.x0, PZ.x0, -PZ.z, -7.5, 0, grass, 'yardsN')); regFloor(plane(-PZ.x0, PZ.x0, 7.5, PZ.z, 0, grass, 'yardsS'));
  regFloor(plane(-PZ.x0, PZ.x0, -5, 5, 0.02, cobble, 'mainSt'));
  for (const s of [-1, 1]) regFloor(plane(s > 0 ? PZ.x0 : -PZ.x1, s > 0 ? PZ.x1 : -PZ.x0, -PZ.z, PZ.z, 0.02, cobble, 'plaza' + (s > 0 ? 'E' : 'W')));
  const WALK_Y = 0.12;
  const walk = (x0, x1, z0, z1, faces, name) => { const top = plane(x0, x1, z0, z1, WALK_Y, conc, name);
    for (const f of faces) { let g;
      if (f === 'n' || f === 's') { g = new THREE.PlaneGeometry(x1 - x0, WALK_Y); g.translate((x0 + x1) / 2, WALK_Y / 2, f === 'n' ? z0 : z1); }
      else { g = new THREE.PlaneGeometry(z1 - z0, WALK_Y); g.rotateY(PI / 2); g.translate(f === 'w' ? x0 : x1, WALK_Y / 2, (z0 + z1) / 2); }
      const m = new THREE.Mesh(g, kerbM); m.receiveShadow = true; G.add(m); }
    return regFloor(top); };
  walk(-PZ.x0, PZ.x0, -7.5, -5, ['s', 'n'], 'walkN'); walk(-PZ.x0, PZ.x0, 5, 7.5, ['n', 's'], 'walkS');
  // a dark sett border round each king plaza + a sett ring where the hem stands (the base dust rises from it)
  { const sett = M(0x857d72, { map: tx('cobble_col.jpg', 1 / 1.1), name: 'M21Setts', polygonOffset: true, polygonOffsetFactor: -2 });
    const band = (x0, x1, z0, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, sett); m.position.set((x0 + x1) / 2, 0.022, (z0 + z1) / 2); m.receiveShadow = true; G.add(m); };
    for (const s of [-1, 1]) { const a = s * PZ.x0, b = s * PZ.x1, lo = Math.min(a, b), hi = Math.max(a, b);
      band(lo, hi, -PZ.z, -PZ.z + 0.8); band(lo, hi, PZ.z - 0.8, PZ.z); band(s > 0 ? hi - 0.8 : lo, s > 0 ? hi : lo + 0.8, -PZ.z, PZ.z);
      const hx = s * X0; band(Math.min(hx, hx + s * 32) - 0.8, Math.max(hx, hx + s * 32) + 0.8, -28, -27.2); band(Math.min(hx, hx + s * 32) - 0.8, Math.max(hx, hx + s * 32) + 0.8, 27.2, 28); } }
  // front paths (concrete) from the walks to each door
  const path = (x, z0, z1) => regFloor(plane(x - 0.75, x + 0.75, Math.min(z0, z1), Math.max(z0, z1), 0.016, conc, 'path'));
  // ------------------------------------------------------------------------------------------- houses (pastel, x 1.3)
  const PASTEL = [0xf9c9da, 0xc5ecd8, 0xc4dcf6, 0xf8ecb4, 0xdccdf2, 0xfad6b8, 0xb9e6ec, 0xf4c2c2];
  const ROOF = [0xffffff, 0xd8e4f2, 0xf2d6cc, 0xe2f0dc, 0xf0e2f4];
  const pastel = (ob, k) => { if (!ob) return ob; ob.traverse(n => { if (!n.isMesh) return; const nm = n.material.name;
      if (nm === 'Wall') { n.material = n.material.clone(); n.material.color.setHex(PASTEL[k % PASTEL.length]); }
      if (nm === 'Roof') { n.material = n.material.clone(); n.material.color.setHex(ROOF[(k * 3) % ROOF.length]); } }); return ob; };
  const FRONT = { t17: 6.13, t17_bakery: 4.86, t17_church: 12.45, townhall: 3.18, t12_school: 4.70, t12_shop: 4.01 };   // model front (+z) extents at scale 1
  const SCALE = { t17_church: 1.0, t12_school: 1.0, t12_shop: 1.15, townhall: 1.3 };
  SET.lots21 = {}; SET.houses21 = [];
  for (const [k, [x, row, model, role]] of L.lots.entries()) {
    const key = role === 'house' ? `house_${x}_${row}` : role;
    const s = SCALE[model] ?? HS, fr = (FRONT[model] ?? FRONT.t17) * s;
    const zc = row * (9.5 + fr);                         // the front edge (porch / steps) at z +-9.5
    const ry = row < 0 ? 0 : PI;
    let ob = null;
    if (model) { ob = P(model, x, 0, zc, ry, s, { shadow: true }); if (/^t17_house/.test(model)) pastel(ob, k); }
    if (ob) { ob.name = 'Lot21_' + key; SET.houses21.push(ob); }
    SET.lots21[key] = { x, row, z: zc, front: row * 9.5, ob, role, model };
    path(x + (model === 't17_house_e' ? 2.0 : 0) * (row < 0 ? 1 : -1), row * 7.5, row * 9.5);
    // picket fences along the front yards (gap at the path)
    const zf = row * 9.0, px = x + (model === 't17_house_e' ? 2.0 : 0) * (row < 0 ? 1 : -1);
    for (const [a, b] of [[x - 6.2, px - 1.0], [px + 1.0, x + 6.2]]) { const n = Math.max(1, Math.round((b - a) / 4)); for (let j = 0; j < n; j++) P('st_picket_fence', a + (b - a) * (j + 0.5) / n, 0, zf, 0, 1, { sx: (b - a) / n / 4.1 }); }
  }
  MAP.Family = mn(-40.5, 0, -17.5); MAP.FamilyDoor = mn(-38.5, 0.585, -12.95); MAP.FamilySteps = mn(-38.5, 0.02, -9.6); MAP.FamilyPoleButt = mn(-38.5, 0.12, -9.0);
  MAP.Backyard = mn(L.backyard.x, 0, L.backyard.z); MAP.Grandma = mn(-14.5, 0, 17.5); MAP.Bakery = mn(51.5, 0, 17.5);
  MAP.Church = mn(0, 0, -9.5 - 12.45); MAP.TownHall = mn(27.5, 0, -9.5 - 3.18 * 1.3); MAP.Crate = mn(27.5, 0.12, -6.4); MAP.Gary = mn(-53.5, 0, 17.5);
  MAP.Mailbox = mn(-51.0, 0.12, 6.6); MAP.OldTip = mn(-59.0, 0.0, 13.0); MAP.PoleBarn = mn(53.5, 0, -17.5); MAP.Middle = mn(0, 0.02, 0);
  // THE BACKYARD (behind the family house): fence round the lawn z -23.5 .. -33, the swing set (intact / crushed)
  { const B = L.backyard;   // THE FAMILY GARDEN = the end lot west of the house: lawn, a picket fence round it, the swing set, a shed, an oak
    for (const [a, b, z] of [[-59.5, -46.6, -33], [-59.5, -46.6, -9.0]]) { const n = 3; for (let j = 0; j < n; j++) { if (z > -10 && j === 2) continue; P('st_picket_fence', a + (b - a) * (j + 0.5) / n, 0, z, 0, 1, { sx: (b - a) / n / 4.1 }); } }
    for (const xx of [-59.5]) { const n = 6; for (let j = 0; j < n; j++) P('st_picket_fence', xx, 0, -9.0 + (-33 + 9.0) * (j + 0.5) / n, PI / 2, 1, { sx: 24 / n / 4.1 }); }
    SET.swing21 = P('t21_swing', B.x, 0, B.z, 0, 1, { shadow: true }); SET.swingCrushed21 = P('t21_swing_crushed', B.x, 0, B.z, 0, 1, { shadow: true });
    if (SET.swingCrushed21) SET.swingCrushed21.visible = false;
    P('nt_oak2', -57.0, 0, -12.5, 1.2, 0.9); P('nt_bush_round', -48.5, 0, -31.0, 0, 1); P('nt_bush_round', -57.6, 0, -31.0, 0.7, 0.9); }
  // MR. GARY's lot (south row x -53.5, king a's end): the pancaked house is NEW (props part: t21_pancake, + king a's old fallen
  // fingertip TipR3 lying beside it at MAP.OldTip); here: the BIG BLUE MAILBOX (x 1.7) at the front of his lot
  { const mb = SET.mailbox21 = P('st_postbox', -51.0, 0.12, 6.6, PI, 1.7, { shadow: true, clone: true });
    if (mb) mb.traverse(n => { if (n.isMesh && n.material && n.material.color) { const c = n.material.color; if (c.r > c.b + 0.1) { n.material = n.material.clone(); n.material.color.setHex(0x2f5fc8); } } }); }
  // lamp posts along both walks (lit at dusk: the engine's lamp fx follow look.night; dusk adds SET.dusk21 pools)
  SET.lamps21 = [];
  for (let x = -52; x <= 52; x += 13) { SET.lamps21.push(P('st_lamp_classic', x + 6.5, WALK_Y, -7.0, 0, 1)); SET.lamps21.push(P('st_lamp_classic', x, WALK_Y, 7.0, PI, 1)); }
  for (const [v, x, z, ry] of [['a', -34, -3.6, PI / 2], ['b', 20.5, 3.6, -PI / 2]]) P('t17_car_' + v, x, 0.02, z, ry, 1);
  for (const [x, z] of [[-21, -7.0], [34, 7.0]]) P('st_hydrant', x, WALK_Y, z, 0, 1);
  // tree belts behind the rows + round the plazas (no bare grass to the horizon)
  { const belt = (x0, z0, x1, z1, n, seed) => { for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, h1 = hash(k, seed), h2 = hash(k, seed + 1);
        P(h1 > 0.62 ? 'nt_pine_tall' : (h1 > 0.3 ? 'nt_oak' : 'nt_oak2'), x0 + (x1 - x0) * u + (h2 - 0.5) * 4, 0, z0 + (z1 - z0) * u + (hash(k, seed + 2) - 0.5) * 4, h2 * 6, 1.0 + 0.5 * hash(k, seed + 3)); } };
    belt(-46, -38, 60, -38, 16, 41); belt(-60, 38, 60, 38, 18, 43); belt(-60, -48, 60, -48, 14, 45); belt(-60, 50, 60, 50, 14, 47);
    belt(-140, -60, 140, -60, 26, 49); belt(-140, 64, 140, 64, 26, 51); belt(-130, -40, -130, 40, 8, 53); belt(130, -40, 130, 40, 8, 55); }
  // far hills (a ring of low green-grey mounds in the haze) so no lens sees a flat horizon
  { const hm = M(0x7f9a78, { name: 'M21Hill', roughness: 1, map: tx('grass_col.jpg', 1 / 30) });
    for (let k = 0; k < 18; k++) { const a = k / 18 * 2 * PI, r = 330 + 60 * hash(k, 3), h = 26 + 30 * hash(k, 4), w = 90 + 60 * hash(k, 5);
      const g = new THREE.SphereGeometry(1, 24, 12, 0, 2 * PI, 0, PI / 2); const m = new THREE.Mesh(g, hm); m.scale.set(w, h, w * 0.7); m.position.set(Math.cos(a) * r, -2, Math.sin(a) * r); m.rotation.y = -a; G.add(m); } }

  // =============================================================================================== THE LEANERS
  const kings = SET.kings = {};
  for (const [id, sgn] of [['a', -1], ['b', 1]]) {
    const piv = new THREE.Group(); piv.name = 'King21_' + id; piv.position.set(sgn * X0, 0, 0); G.add(piv);
    const src = E.G['t21_king_' + id]; if (!src) continue;
    const m = src.scene.clone(true); m.rotation.y = -sgn * PI / 2;       // the model faces +Z: a turns to face +X, b to face -X
    m.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); piv.add(m);
    const nodes = {}; m.traverse(n => { if (n.name) nodes[n.name] = n; });
    for (const n of Object.values(nodes)) if (n.isMesh || n.isObject3D) n.userData.rest = { p: n.position.clone(), q: n.quaternion.clone(), v: n.visible, par: n.parent };
    kings[id] = { piv, m, nodes, sgn, th: 25 };
  }
  // the marble: a slightly brighter + bluer polished look under the dusk (the env map gives the gloss)
  for (const k of Object.values(kings)) k.m.traverse(n => { if (n.isMesh && /KingMarble/.test(n.material.name)) { n.material.roughness = 0.32; n.material.envMapIntensity = 1.2; } });
  // th (deg) from vertical, toward the other king. a: rotation about -z (tips +x); b about +z.
  SET.kings21 = (o = {}) => { for (const [id, k] of Object.entries(kings)) { const th = o[id] ?? o.th ?? 25; k.th = th; k.piv.rotation.set(0, 0, k.sgn * th * PI / 180); k.piv.updateMatrixWorld(true); } };
  // (a: sgn -1 -> rotation.z = -th: +y tips toward +x. b: sgn +1 -> +th: +y tips toward -x.)
  SET.kingReset21 = () => { for (const k of Object.values(kings)) for (const n of Object.values(k.nodes)) { const r = n.userData.rest; if (!r) continue; if (r.par && n.parent !== r.par) r.par.add(n); n.position.copy(r.p); n.quaternion.copy(r.q); n.visible = r.v; } };
  // the story table (pure in t): the angle at story time t with the notch drop: 0.3 s ease-in fall + a hard stop with a 2 % bounce
  SET.notchAngle21 = (t, lead = 0) => { let th = NOTCH21[0][1];
    for (let i = 1; i < NOTCH21.length; i++) { const [t0, a1] = NOTCH21[i], a0 = NOTCH21[i - 1][1], u = (t - t0 - lead) / 0.3;
      if (u <= 0) break; th = u >= 1 ? a1 - (a1 - a0) * 0.04 * Math.exp(-(u - 1) * 3) * Math.cos((u - 1) * 9) : a0 + (a1 - a0) * u * u; }
    if (t > FALL21.t0) { const u = Math.min(1, (t - FALL21.t0) / (FALL21.t1 - FALL21.t0)); th = 40 + 10 * (u * u * (3 - 2 * u)); }   // PLACEHOLDER fall curve (act part)
    return th; };
  // body point (king-local three coords: x = the king's LEFT, y up, z FORWARD; the robe front plane z -0.6) -> world
  SET.kingPt21 = (id, x, y, z, out = v3()) => { const k = kings[id]; k.m.updateMatrixWorld(true); return k.m.localToWorld(out.set(x, y, z)); };
  // where the robe front stands at height y (street-local x), king a / b at angle th
  SET.robeX21 = (id, y, th) => { const r = th * PI / 180, s = id === 'a' ? -1 : 1; return s * X0 - s * (y * Math.tan(r) - 0.6 / Math.cos(r)); };

  // =============================================================================================== THE POLES
  // one timber shaft (tapered cylinder, wood grain along its length) + an iron cap shoe on the stone + a butt band + chock.
  const woodT = E.tex('../textures/t21_wood_col.png', 1, 1);
  const shaftG = new THREE.CylinderGeometry(0.38, 0.43, 1, 20, 1, false); shaftG.translate(0, 0.5, 0);   // y 0 .. 1 (scaled to the length)
  const poles = SET.poles21 = [];
  const capSrc = E.G.t21_pole_cap, buttSrc = E.G.t21_pole_butt;
  const mkPole = (lotKey, butt, king, contact) => {
    const mat = new THREE.MeshStandardMaterial({ map: woodT.clone(), roughness: 0.82, name: 'M21Pole', color: 0xe0c8a8 });
    mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping; mat.map.needsUpdate = true;
    const shaft = new THREE.Mesh(shaftG, mat); shaft.castShadow = shaft.receiveShadow = true; shaft.name = 'Pole21_' + lotKey; G.add(shaft);
    const cap = capSrc ? capSrc.scene.clone(true) : new THREE.Group(); cap.traverse(n => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); G.add(cap);
    const bt = buttSrc ? buttSrc.scene.clone(true) : new THREE.Group(); bt.traverse(n => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); G.add(bt);
    const band = bt.getObjectByName('PoleBand'), chock = bt.getObjectByName('Chock');
    const p = { key: lotKey, butt: butt.clone(), king, contact: contact.clone(), shaft, cap, bt, band, chock, mat, on: true };
    poles.push(p); return p; };
  const _a = v3(), _b = v3(), _n = v3(), _q = new THREE.Quaternion(), UP = v3(0, 1, 0);
  // per frame: aim every pole from its butt (street-local) to its contact (king-local) on the king's CURRENT pose
  SET.aimPoles21 = () => { for (const p of poles) { if (!p.on) { p.shaft.visible = p.cap.visible = p.bt.visible = false; continue; }
      p.shaft.visible = p.cap.visible = p.bt.visible = true;
      const k = kings[p.king]; k.m.updateMatrixWorld(true);
      const C = k.m.localToWorld(_a.copy(p.contact)); G.worldToLocal(C);                    // the contact (street-local)
      const B = _b.copy(p.butt).add(v3(0, 0.62, 0));                                         // the butt axis point (on the chock notch)
      const d = C.clone().sub(B), len = d.length(); d.normalize();
      // the cap: its plate (local z 0 face, normal +Z blender = +Y three) flush on the robe: normal = the robe's front normal
      const nW = v3(0, 0, 1).applyQuaternion(k.m.getWorldQuaternion(_q)).normalize();       // the robe front normal (world == local dirs: G unrotated)
      // the cap model: blender +Z = the pole axis toward the stone -> three +Y; align +Y with the pole direction, then sit the
      // plate's centre on the contact (plate depth 0.14 + 0.28 collar: the shaft ends 1.64 short of the contact)
      p.cap.quaternion.setFromUnitVectors(UP, d); p.cap.position.copy(C);
      // keep the plate's leading edge out of the stone: with the pole at angle a to the normal, pull the cap back by 0.75 tan(a)
      const ca = Math.max(0.2, Math.abs(d.dot(nW))), back = 0.75 * Math.sqrt(1 - ca * ca) / ca; p.cap.position.addScaledVector(d, -back);
      p.shaft.position.copy(B); p.shaft.quaternion.setFromUnitVectors(UP, d); p.shaft.scale.set(1, Math.max(0.1, len - back - 0.6), 1);
      p.mat.map.repeat.set(1, Math.max(1, (len - 1.6) / 3.2));
      p.bt.position.copy(p.butt); p.bt.quaternion.identity();
      if (p.band) { p.band.quaternion.setFromUnitVectors(UP, d); p.band.position.set(0, 0.62, 0).addScaledVector(d, -0.45); }
      if (p.chock) { const yaw = Math.atan2(d.x, d.z); p.chock.rotation.set(0, yaw, 0); }
      p.len = len; p.C = C.clone(); p.B = B.clone(); } };
  // ---------------------------------------------------------------------------- contact assignment (pure, at the START angle 25)
  SET.kings21({ th: 25 });
  const ELEV = 36 * PI / 180;
  const solveU = (id, butt, s) => {   // the body height u on the robe front at lateral s so the pole rises at ELEV (bisection)
    let lo = 6, hi = 52;
    for (let n = 0; n < 30; n++) { const u = (lo + hi) / 2, C = SET.kingPt21(id, s, u, -0.6); G.worldToLocal(C); const dx = C.x - butt.x, dz = C.z - butt.z, e = Math.atan2(C.y - butt.y - 0.62, Math.hypot(dx, dz));
      if (e > ELEV) hi = u; else lo = u; }
    return (lo + hi) / 2; };
  for (const [key, lot] of Object.entries(SET.lots21)) {
    const id = lot.x < 0 ? 'a' : 'b'; if (key === 'CHURCH' || key === 'GARY' || key === 'GARDEN') continue;   // the church gets its FLAGPOLE (line 18, props part); Mr. Gary's pole lies broken on his pancake (props part)
    if (key === 'FAMILY') {   // THE FAMILY POLE: a steep PROP from the front walk at the porch steps up into king a's LEFT SHOULDER
      // (the mantle front, u 56, 12 m left of his centre line): ~79 deg; Daniel leans his back on it, Dad puts a shoulder into it
      lot.pole = mkPole(key, v3(-38.5, 0.12, -9.0), 'a', v3(12.0, 56.0, -0.2)); lot.pole.u = 56; continue; }
    const sideZ = lot.row * L.buttZ, bx = lot.x + (lot.x < 0 ? -1 : 1) * 2.5;                 // the butt in the front yard, a bit toward its king
    const butt = v3(bx, 0.02, sideZ);
    // lateral contact s (king-local x = the king's LEFT): north (row -1) -> a: left (+x local = -z world) ; b: right (-x local = -z world)
    const dist = Math.abs(lot.x - (id === 'a' ? -X0 : X0));
    // near lots toward the axis (under the far lots' poles); king a's NORTH row stays within 6 m of his centre line so its poles pass
    // >= 3 m south of the family's steep shoulder prop (z -9 .. -12)
    const sAbs = id === 'a' && lot.row < 0 ? 2.5 + 0.05 * dist : Math.max(3.0, Math.min(12.5, 3.0 + 0.14 * dist));
    const sLocal = (id === 'a' ? 1 : -1) * (lot.row < 0 ? 1 : -1) * sAbs;
    const u = solveU(id, butt, sLocal);
    lot.pole = mkPole(key, butt, id, v3(sLocal, u, -0.6)); lot.pole.u = u; }
  SET.aimPoles21();
  // min clearance between any two poles (logged by the test)
  SET.poleClear21 = () => { let best = 1e9, pair = ''; const segD = (p1, q1, p2, q2) => { const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2);
      const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), c = d1.dot(r), b = d1.dot(d2), den = a * e - b * b; let s = den > 1e-9 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0, t = (b * s + f) / e;
      if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); }
      return p1.clone().addScaledVector(d1, s).distanceTo(p2.clone().addScaledVector(d2, t)); };
    for (let i = 0; i < poles.length; i++) for (let j = i + 1; j < poles.length; j++) { const A = poles[i], B = poles[j]; if (!A.on || !B.on) continue; const d = segD(A.B, A.C, B.B, B.C) - 0.86; if (d < best) { best = d; pair = A.key + ' / ' + B.key; } }
    // + every pole against the houses: 5 rays along the shaft (axis + 4 at its surface) cast against every house mesh
    let hb = 1e9, hp = ''; const rc = new THREE.Raycaster(); const hs = SET.houses21.filter(h => h.visible);
    for (const p of poles) { if (!p.on) continue; const d = p.C.clone().sub(p.B), len = d.length(); d.normalize();
      const u = v3(0, 1, 0).cross(d).normalize(), w = d.clone().cross(u).normalize();
      for (const [a, b] of [[0, 0], [0.42, 0], [-0.42, 0], [0, 0.42], [0, -0.42]]) { const o = mn(0, 0, 0).add(p.B).addScaledVector(u, a).addScaledVector(w, b);
        rc.set(o, d); rc.far = len - 1.0; const hit = rc.intersectObjects(hs, true)[0]; if (hit && hit.distance < hb) { hb = hit.distance; let n = hit.object; while (n.parent && !/^Lot21_/.test(n.name)) n = n.parent; hp = p.key + ' x ' + n.name + ' at ' + hit.distance.toFixed(1); } } }
    if (hb === 1e9) hb = -1;
    return { best, pair, house: hb, hpair: hp }; };

  // =============================================================================================== THE ZENITH CAP + THE DUST HAZE
  // The engine's painted sky pinches at the zenith (an equirect pole: a swirl) and the meter shot looks straight at it, so a soft
  // gradient CAP (radius 470, inside the engine's 500 dome, follows the lens, no fog) covers the top 75 deg: the look's zenith colour
  // in the middle fading out to nothing at 15 deg above the horizon. THE DUST HAZE (SCRIPT: "a thin grey haze hangs over the whole
  // town", the reason they never saw the sun): a soft noise sheet at y 108 over the whole town (above the crowns, 87 max) + its
  // colour in the fog; SET.sky21({ zen, haze }) per frame: haze 1 = every shot until line 32's "The dust settled", 0 after.
  { const capG = new THREE.SphereGeometry(470, 48, 16, 0, 2 * PI, 0, 75 * PI / 180), Pc = capG.attributes.position, al = [];
    for (let i = 0; i < Pc.count; i++) { const y = Pc.getY(i) / 470, el = Math.asin(Math.min(1, y)) * 180 / PI; al.push(Math.min(1, Math.max(0, (el - 15) / 40))); }
    capG.setAttribute('alpha', new THREE.Float32BufferAttribute(al, 1));
    const capM = new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color(0x3c3f86) }, k: { value: 1 } }, transparent: true, depthWrite: false, depthTest: true, side: THREE.BackSide, fog: false,
      vertexShader: 'attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 col; uniform float k; varying float vA;\nvoid main(){ gl_FragColor = vec4(col, vA * k);\n#include <colorspace_fragment>\n}' });
    const cap = new THREE.Mesh(capG, capM); cap.name = 'ZenithCap21'; cap.renderOrder = -5; cap.frustumCulled = false;
    cap.onBeforeRender = (r, sc, c) => { cap.position.copy(c.position); cap.updateMatrixWorld(true); };
    E.scene.add(cap);
    const hazeT = E.canvasTex(512, 512, (g, w, h) => { const R = E.rng ? E.rng(2121) : Math.random; g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h);
      for (let n = 0; n < 900; n++) { const x = R() * w, y = R() * h, r = 18 + R() * 70, a = 0.035 + R() * 0.05;
        for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } } });
    hazeT.wrapS = hazeT.wrapT = THREE.RepeatWrapping; hazeT.repeat.set(5, 5);
    const hazeM = new THREE.MeshBasicMaterial({ map: hazeT, color: 0xc4b6b8, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const haze = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(PI / 2), hazeM); haze.position.y = 108; haze.name = 'DustHaze21'; haze.renderOrder = 2; G.add(haze);
    const haze2 = haze.clone(); haze2.material = hazeM.clone(); haze2.material.map = hazeT.clone(); haze2.material.map.repeat.set(3, 3); haze2.material.map.offset.set(0.37, 0.61); haze2.position.y = 126; G.add(haze2);
    SET.sky21 = (o = {}) => { capM.uniforms.col.value.set(o.zen ?? 0x3c3f86); capM.uniforms.k.value = o.cap ?? 1; const hk = o.haze ?? 1;
      haze.visible = haze2.visible = hk > 0.001; hazeM.opacity = 0.75 * hk; haze2.material.opacity = 0.6 * hk; if (o.hazeCol !== undefined) { hazeM.color.set(o.hazeCol); haze2.material.color.set(o.hazeCol); } };
    SET.sky21({}); }

  // =============================================================================================== THE LOCKED METER CAMERA
  // centre of Main Street, 1.5 m up, 3 m south of the axis, looking NORTH (-z) pitched up 70 deg: the zenith over the street
  // axis (where the gap is) sits on the frame's vertical centre line at ~70 % height; the crowns left (a) / right (b) of it;
  // the church steeple + flagpole + the north-row roofs + the poles across the bottom third. FOV 85 (the film's lens).
  { const Mt = L.meter, pos = mn(...Mt.P), pr = Mt.pitch * PI / 180;
    const dir = v3(0, Math.sin(pr), -Math.cos(pr)); MAP.MeterP = pos; MAP.MeterL = pos.clone().addScaledVector(dir, 60); }
  SET.S21 = { S0, L: LAYOUT21, HS, X0, NOTCH };
  G.updateMatrixWorld(true);
  return G;
}
