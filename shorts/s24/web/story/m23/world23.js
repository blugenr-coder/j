// s23 "Never Look Back" - THE WORLD + PROPS (web/story/m23/world23.js, world part). Supersedes the design block-in's world pieces
// (m23/town23.js: SAME LAYOUT23, same coordinates, same SET.* names for what it had) and adds the modelled #23 sets + props
// (src/models/t23_world.py -> assets/t23_*.glb). It does NOT build the creatures (m23/parrot23.js, m23/worm23.js: models part) or
// dress the cast (cast part).
//
// WIRING (sets part): in sets.js cast(), after the cast layers: `import { world23 } from './m23/world23.js'; const W23 = world23(E);`
// then build the creatures (parrot23(E), worm23(E)) and hide / remove the STUB set. world23 wraps SET.qaReset22 so its per-frame
// defaults (SET.worldReset23: props home + hidden, covers closed, bars off, net strung, nest interior + town sign hidden, fx off) run
// every frame before the shot. The looks are installed into E.LOOKS by looks23(E) (called by world23). Set sheet: web/test/world23.js.
//
// FRAME: town-local SET.tn(x, y, z) round SET.MAP.Town23 = world (0, 0, -3000); x EAST, y up, z SOUTH (downhill). See LAYOUT23 +
// docs/STAGING.md B. Ground y = gh23(z): the 4.5 m plateau (square + church) for z < -16, a smooth ramp, flat Bakery Street z >= 28.
//   THE SQUARE      cobbles x -26..26, z -48..-14; benches, planters, lamps, a well; DON'T TURN signs on its corners.
//   THE CHURCH      t23_church (bpy): the TOWER centred at (0, 4.5, -42) facing south down the street: door, clock faces, belfry +
//                   bell, lantern stage, the corbelled CROWN (top y 26.9 = LAYOUT23.towerTop); the NAVE + apse run north behind it.
//   THE NEST        on the crown: a mud + straw shell, ~1700 bark twigs (outer bowl, inner wall, loose ends), a straw LINING floor
//                   (registered floor, y 27.7 = LAYOUT23.nest.floor, r 5.3), the rim ~1.4 m above the floor; a few parrot feathers.
//                   NEST INTERIOR (33): blanket BLOCKS + pillows + loaves (SET.nestInside23(1)); no eggs, no rocks.
//   BAKERY STREET   cobbles (2 m tiles), walks, kerbs; t22 open houses both sides (warm lit windows at dusk); THE BAKERY (east lot 66,
//                   striped awning, lit shop window) + a FRESH BREAD chalkboard; the red MAILBOX (7, 0.12, 74); lamps every 20 m;
//                   the NEVER LOOK BACK banner at z 30; round iron DRAIN COVERS (t23_cover) every 6 m z 33.8..117.8 (real holes + pits).
//   NET HOUSES      the two houses at lots z 96 face each other: the net is strung between posts clamped on their front roof edges.
//   DANIEL'S HOUSE  (0, 0, 130) facing north; his BEDROOM = the upstairs left room (SET.MAP.Win23 / Room23), dressed: bed along the
//                   back wall, nightstand + lamp, desk + chair, posters, shelf with books, rug; the ceiling lamp + its cord hidden.
//
// API (every function is a pure function of its arguments; SET.worldReset23() puts the defaults back each frame):
//   SET.cover23(z, state, dir)   a hero cover: 0 closed .. 0.1 AJAR (0.22 m dark crescent) .. 1 OPEN (slid 2.4 m aside as one block).
//                                SET.coverC23(z) = its centre (world). Named covers: LAYOUT23.named { pike 45.8, mia 57.8, zoe 87.8, dan 105.8 }
//   SET.bars23(on)               the iron bars bolted over every cover (35)
//   SET.net23(o)                 THE NET (one rigid rope block): { c, ry, sag, dome, lift, visible } (as town23). SET.netAnchors23(on)
//                                shows the rooftop posts + tie ropes (default on; hide them once the net has dropped).
//   SET.wallnet23(o)             the fishing net hanging on its hook rail in the square (16): { visible, fold 0..1 (bunched up),
//                                c (world centre of the top edge), ry } ; default = on the rail. T23.rail = the hook rail.
//   SET.prop23(name, o)          a prop this frame: o = { p (world v3), ry, rx, rz, s, visible (default true), parent }. Names:
//                                briefcase, backpack, shoe, breadbag, bigloaf, loaf, brace, broom0..broom5. Returns the Object3D.
//                                Grips (world) via SET.grip23(name) (the 'Grip' / 'Loop' empty, else the centre).
//   SET.nestInside23(on)         the nest interior (blankets, pillows, loaves) ; SET.townSign23(on) the TOWN SIGN (36)
//   SET.fx23.sparks(p, age, k)   a spark burst at p (world), age s since the strike (0..0.8), k = slot 0..2 (bursts at once)
//   SET.fx23.dust(p, age, k)     a dust puff ring at p (age 0..1.2), slot k 0..5
//   SET.fx23.pebbles(c, t, amp)  the cobble TREMBLE (20): 40 grit chips hopping round c (pure in t), amp 0..1
//   SET.fx23.waves(t, amp)       the sound-wave rings flowing UP to the steeple from all over town (6), pure in t
//   SET.roofY23(x, z)            the roof surface height under (x, z) (town-local; raycast on the street houses), or null
//   SET.worldReset23()           the per-frame defaults (wrapped into SET.qaReset22)
//   LOOKS (looks23, installed in E.LOOKS, same objects as sets.js LOOKS): fdusk (ORANGE + PURPLE dusk, sky 'dusk23', windows lit),
//   fsunset (a distinct gold SUNSET, low sun up the street, sky 'sunset23', long shadows), fday (35), froom (bedroom 8-9).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const W23_OWN = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d', 't22_house_open_a', 't22_house_open_b', 't22_house_open_c',
  't22_house_open_d', 't22_house_open_e', 't22_bakery', 'st_lamp_classic', 'st_postbox', 'nt_oak', 'nt_oak2', 'nt_pine_tall', 'nt_bush_round',
  'nightstand', 'in_lamp_table', 'in_poster', 'in_rug', 'gd_plush_bear', 'bed', 'st_bench_park', 't17_well',
  't23_church', 't23_cover', 't23_bars', 't23_briefcase', 't23_backpack', 't23_shoe', 't23_breadbag', 't23_broom', 't23_loaf', 't23_bigloaf',
  't23_neckbrace', 't23_hookrail', 't14_prop_boule'];
const LOADED = {};
await Promise.all(W23_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('world23: no ' + n); } }));

export const LAYOUT23 = {   // == town23.js LAYOUT23 (the design block-in): keep them in step (square z extended under the church front)
  T0: [0, 0, -3000], HS: 4.5, ramp: [-16, 28],
  square: { x: [-26, 26], z: [-48, -14] }, church: { p: [0, 4.5, -42] }, towerTop: [0, 26.9, -42], nest: { r: 7.0, rIn: 5.0, floor: 27.7, rim: 29.1 },
  street: { road: [-5, 5], hill: [-14, 28], hero: [28, 122], rowX: 13.7, lotsW: [36, 46, 56, 66, 76, 96, 106, 116], lotsE: [36, 46, 56, 76, 96, 106, 116], hillLots: [-6, 6, 18], lane: [80, 92] },
  bakery: { p: [13.9, 0, 66], s: 1.25 }, mailbox: [7.0, 0.12, 74], banner: { z: 30, y: 7.2 }, townSign: [-11.0, 0, -15.6],
  covers: [33.8, 39.8, 45.8, 51.8, 57.8, 63.8, 69.8, 75.8, 81.8, 87.8, 93.8, 99.8, 105.8, 111.8, 117.8], cover: { hole: 1.1, disc: 1.15, frame: 1.32, depth: 4 },
  named: { pike: 45.8, mia: 57.8, zoe: 87.8, dan: 105.8 }, turn: [0, 0, 104.0], net: { x: [-9.6, 9.6], z: [90, 102], y: 7.0 },
  home: { p: [0, 0, 130], room: 'L' }, wallnet: { house: 'SW-22' },
  parrot: { length: 15.0, height: 8.6, span: 24 }, worm: { height: 12.9, r: 0.95 },
};
const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const gh23 = z => LAYOUT23.HS * (1 - sstep(LAYOUT23.ramp[0], LAYOUT23.ramp[1], z));

// ===================================================================================================== LOOKS (world part)
// r8 fields (sets.js WARM / DAY): exp, hemi, sun [colour, intensity, dir toward the light], fog, env, grade. Dusk / sunset mean luma
// >= 60 with the faces lit; day >= 80. The objects are mutated IN PLACE (sets.js keeps them in its MINE set: the env fill applies).
export const GLOW23 = { fdusk: 1.0, fsunset: 0.45, fday: 0, froom: 0.5, fnight: 1.2, fdawn: 0.6 };
export function looks23(E) {
  const { v3, LOOKS, SKIES, paintSky } = E;
  const dir = a => (a.isVector3 ? a.clone() : Array.isArray(a) ? v3(a[0], a[1], a[2]) : v3(a.x, a.y, a.z)).normalize();
  const DUSK = [-0.72, 0.17, -0.67], SUNSET = [0.22, 0.12, -0.97];
  if (SKIES && paintSky && !SKIES.dusk23) {
    // THE DUSK: the sun just down in the west-north-west: deep indigo overhead, purple, mauve, a hot coral + orange band low in the
    // west, purple clouds with orange rims (the SCRIPT's orange + purple sky)
    SKIES.dusk23 = paintSky({ seed: 231, sunAt: v3(...DUSK).multiplyScalar(60), below: '#7a4a62', haze: 'rgba(255,140,96,0.8)',
      grad: [[0, '#1c1a48'], [0.32, '#3c2f78'], [0.58, '#7a4a92'], [0.78, '#c25e86'], [0.9, '#f07c5c'], [0.965, '#ff9e58'], [1, '#ffbe6a']],
      glow: [[700, 'rgba(255,110,80,0.42)'], [240, 'rgba(255,160,96,0.6)'], [60, 'rgba(255,214,150,0.8)']],
      clouds: { n: 42, shade: 'rgba(70,46,96,0.92)', body: 'rgba(150,96,150,0.9)', rim: 'rgba(255,150,96,0.95)', pow: 1.3 },
      cirrus: [34, 'rgba(0,0,0,0)'],   // (REVIEW 0: the cirrus streaks read as rings in every look-up lens: painted clear, same random sequence)
      hills: [['rgba(76,50,88,0.72)', 26, 22, 3], ['rgba(42,28,56,0.9)', 15, 12, 7]] });
    // THE SUNSET (the crossing, 18-32): a big gold sun low UP the street (north), warm peach + gold sky, gold-lit clouds
    SKIES.sunset23 = paintSky({ seed: 233, sunAt: v3(...SUNSET).multiplyScalar(60), below: '#c07a58', haze: 'rgba(255,186,110,0.9)',
      grad: [[0, '#2e3f86'], [0.38, '#5e5c9e'], [0.62, '#b87090'], [0.8, '#f2905c'], [0.92, '#ffb45a'], [0.975, '#ffd27a'], [1, '#ffe29a']],
      glow: [[820, 'rgba(255,150,70,0.55)'], [300, 'rgba(255,196,110,0.8)'], [70, 'rgba(255,236,170,1)'], [34, 'rgba(255,252,230,1)']],
      clouds: { n: 34, shade: 'rgba(150,90,110,0.9)', body: 'rgba(255,170,120,0.92)', rim: 'rgba(255,230,140,1)', pow: 1.5 },
      cirrus: [40, 'rgba(0,0,0,0)'],   // (REVIEW 0: the cirrus streaks read as rings in every look-up lens: painted clear, same random sequence)
      hills: [['rgba(150,96,96,0.6)', 26, 22, 3], ['rgba(96,60,70,0.85)', 15, 12, 7]] });
  }
  // REVIEW 0 fix: the equirect sky pinches every cirrus streak / high cloud into rings round the zenith (a dark swirl at the top of
  // every look-up lens: lines 1, 6, 7, 16). Repaint the top band (elevation > ~45 deg) with the plain zenith gradient, faded out
  // downward, so nothing but the smooth gradient is left where the pole pinches. Done once per sky canvas.
  const cleanTop = (tx, grad) => { if (!tx || !tx.image || tx.userData?.clean23) return; const c = tx.image, g = c.getContext('2d'); if (!g) return;
    const W = c.width, HZ = c.height / 2, band = HZ * 0.68;   // (REVIEW 0 round 2: 0.52 left stretched cloud arcs at 35-50 deg in the line-16 lens)
    const o = document.createElement('canvas'); o.width = W; o.height = Math.ceil(band); const og = o.getContext('2d');
    const gr = og.createLinearGradient(0, 0, 0, HZ); grad.forEach(([s, col]) => gr.addColorStop(s, col)); og.fillStyle = gr; og.fillRect(0, 0, W, band);
    og.globalCompositeOperation = 'destination-in'; const m = og.createLinearGradient(0, 0, 0, band); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.62, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    og.fillStyle = m; og.fillRect(0, 0, W, band); g.drawImage(o, 0, 0); tx.needsUpdate = true; tx.userData = { ...(tx.userData || {}), clean23: 1 }; };
  if (SKIES) {
    cleanTop(SKIES.dusk23, [[0, '#1c1a48'], [0.32, '#3c2f78'], [0.58, '#7a4a92'], [0.78, '#c25e86'], [0.9, '#f07c5c'], [0.965, '#ff9e58'], [1, '#ffbe6a']]);
    cleanTop(SKIES.sunset23, [[0, '#2e3f86'], [0.38, '#5e5c9e'], [0.62, '#b87090'], [0.8, '#f2905c'], [0.92, '#ffb45a'], [0.975, '#ffd27a'], [1, '#ffe29a']]);
    cleanTop(SKIES.day, [[0, '#1f5bbd'], [0.5, '#3f83d8'], [0.8, '#64a2e4'], [0.92, '#a9c8e4'], [0.975, '#ffdcae'], [1, '#ffc88a']]);
  }
  const set = (name, o) => { const L = LOOKS[name] || (LOOKS[name] = {}); Object.assign(L, o); if (L.sun) L.sun[2] = dir(L.sun[2]); return L; };
  // DUSK: the purple sky fill from above, a low warm key from the west-north-west (rims + one cheek), lit windows do the rest
  set('fdusk', { sky: SKIES && SKIES.dusk23 ? 'dusk23' : 'dusk', exp: 1.2, fog: [0x9a7690, 140, 1100], sun: [0xffa47c, 2.5, DUSK],
    hemi: [0xb8b4ec, 0x6e5a66, 1.42], env: [0xa8a8e0, 0xe0a090, 0x5e4c58, 0.66], sat: 1.04, con: 1.0, bri: 1.05 });
  // SUNSET: hot gold key LOW from the north (up the street: behind the church), long shadows down the street; peach fill
  set('fsunset', { sky: SKIES && SKIES.sunset23 ? 'sunset23' : 'dusk', exp: 1.16, fog: [0xe0a47a, 140, 1150], sun: [0xffb060, 3.5, SUNSET],
    hemi: [0xe0c4d8, 0x8a6650, 1.32], env: [0xd0b8dc, 0xffb882, 0x705444, 0.66], sat: 1.12, con: 1.02, bri: 1.05 });
  set('fday', { exp: 1.08, fog: [0xcfe2f4, 160, 1100], sun: [0xfff1dc, 3.1, [0.38, 0.78, 0.5]], hemi: [0xdfeaff, 0xa89c88, 1.15],
    env: [0xd8e6ff, 0xe6e0d6, 0x8a8478, 0.6], sat: 1.12, con: 1.0, bri: 1.04 });
  // THE BEDROOM (8-9): a warm room (table lamp) seen from inside, the dusk street outside; key from the window side + lens
  set('froom', { sky: SKIES && SKIES.dusk23 ? 'dusk23' : 'dusk', exp: 1.18, fog: [0x9a7690, 80, 640], sun: [0xffc8a0, 2.2, [-0.35, 0.55, 0.75]],
    hemi: [0xe8dcf0, 0x8a7a70, 1.3], env: [0xd8d0ec, 0xe8c8b0, 0x7a6a60, 0.62], sat: 1.06, con: 1.0, bri: 1.04 });
  return LOOKS;
}

export function world23(E, opt = {}) {
  const { THREE, v3, PI, SET } = E;
  looks23(E);
  const L = LAYOUT23, T0 = v3(...L.T0), HS = L.HS;
  const ROOT = new THREE.Group(); ROOT.name = 'world23'; E.world.add(ROOT); const world = ROOT;
  SET.MAP = SET.MAP || {}; SET.MAP.Town23 = T0;
  const tn = SET.tn = (x, y, z) => v3(T0.x + x, T0.y + y, T0.z + z);
  SET.gh23 = gh23;
  const T23 = SET.T23 = { L, root: ROOT, houses: [], H: {}, floors: [], covers: {}, winMats: [], paneMats: [], lampMats: [], roomMats: [], signs: [], props: {}, bars: [] };
  const HOME = [], RESET = [];
  const home = (o, vis) => { if (o) HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; };
  const TL = new THREE.TextureLoader();
  const tex = (f, rx, ry) => { const t = TL.load(new URL(`../../../textures/${f}`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  let seed = 23; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const rb = (w, h, d, m, r = 0.05, seg = 2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), m); o.castShadow = true; o.receiveShadow = true; return o; };
  const floor = m => { T23.floors.push(m); if (SET.addFloor) SET.addFloor(m); return m; };
  const put = (name, p, ry = 0, s = 1, o = {}) => { const g = LOADED[name]; if (!g) return null; const ob = g.scene.clone(true);
    ob.position.copy(p); ob.rotation.y = ry; ob.scale.setScalar(s); ob.name = o.name || name;
    ob.traverse(n => { if (!n.isMesh) return; n.castShadow = o.shadow ?? true; n.receiveShadow = true;
      const mn = n.material.name;
      if (o.recolor && o.recolor[mn] !== undefined) { n.material = n.material.clone(); n.material.color.set(o.recolor[mn]); }
      if (mn === 'Window') { n.material = n.material.clone(); T23.winMats.push(n.material); }
      if (mn === 'LampGlass') { n.material = n.material.clone(); T23.lampMats.push(n.material); }
      if (mn === 'Pane22') { n.material = n.material.clone(); n.material.depthWrite = false; n.castShadow = false; n.renderOrder = 2; T23.paneMats.push(n.material); }
      if (/^RoomPaper22/.test(mn)) { n.material = n.material.clone(); T23.roomMats.push(n.material); }
      if (/^Room|^Shop/.test(mn)) n.castShadow = false;
      if (mn === 'Stained23') { n.material = n.material.clone(); n.material.emissiveMap = n.material.map; n.material.emissive = new THREE.Color(0xffffff); T23.glassMats = (T23.glassMats || []).concat(n.material); } });
    (o.parent || world).add(ob); return ob; };
  const nodeW = (ob, name) => { const n = ob && ob.getObjectByName(name); if (!n) return null; ob.updateMatrixWorld(true); return n.getWorldPosition(v3()); };
  const stoneTex = (base, mortar, seedS, rep) => ctex(256, 256, (g, w, h) => { g.fillStyle = mortar; g.fillRect(0, 0, w, h); let s = seedS; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * 64 + (j % 2) * 32 + 3, y = j * 32 + 3, c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.12);
      g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.roundRect(x, y, 58, 26, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 4, y + 3, 50, 4); } }, rep);
  const quilt = (a, b) => ctex(128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32);
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.setLineDash([5, 4]); g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  const COB = 2.0;   // one cobble texture tile = 2 m (stones ~0.3 m: R6 scale)

  // ================================================================================================ GROUND (all textured)
  { // grass: one displaced plane following h(z); under the hero road it drops to -6 (the drain pits show through their holes)
    const g = new THREE.PlaneGeometry(260, 460, 130, 230); g.rotateX(-PI / 2); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) + 40; P.setZ(i, z);
      let y = gh23(z) - 0.004; if (Math.abs(x) < 4.9 && z > L.street.hero[0] + 0.5 && z < L.street.hero[1] - 0.5) y = -6; P.setY(i, y); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M(0xdde8d0, { map: tex('grass_col.jpg', 110, 190) })); m.position.copy(T0); m.receiveShadow = true; m.name = 'town23_grass'; world.add(m); floor(m);
    const sq = L.square, sqm = new THREE.Mesh(new THREE.PlaneGeometry(sq.x[1] - sq.x[0], sq.z[1] - sq.z[0]), M(0xffffff, { map: tex('cobble_col.jpg', (sq.x[1] - sq.x[0]) / COB, (sq.z[1] - sq.z[0]) / COB) }));
    sqm.rotation.x = -PI / 2; sqm.position.copy(tn(0, HS + 0.02, (sq.z[0] + sq.z[1]) / 2)); sqm.receiveShadow = true; sqm.name = 'town23_cobble_square'; world.add(sqm); floor(sqm);
    const strip = (name, x0, x1, z0, z1, dy, map, nz = 40) => { const sg = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, nz); sg.rotateX(-PI / 2); const Q = sg.attributes.position;
      for (let i = 0; i < Q.count; i++) { const z = Q.getZ(i) + (z0 + z1) / 2; Q.setZ(i, z); Q.setX(i, Q.getX(i) + (x0 + x1) / 2); Q.setY(i, gh23(z) + dy); } sg.computeVertexNormals();
      const sm = new THREE.Mesh(sg, M(0xffffff, { map })); sm.position.copy(T0); sm.receiveShadow = true; sm.name = name; world.add(sm); return floor(sm); };
    const hz = L.street.hill;
    strip('town23_cobble_hill', -5, 5, hz[0], hz[1], 0.02, tex('cobble_col.jpg', 10 / COB, (hz[1] - hz[0]) / COB));
    for (const sx of [-1, 1]) { strip('town23_walk_hill' + sx, sx > 0 ? 5 : -7.5, sx > 0 ? 7.5 : -5, hz[0], L.street.hero[1], 0.12, tex('concrete_col.jpg', 1, (L.street.hero[1] - hz[0]) / 2.5), 120);
      const kg = new THREE.PlaneGeometry(L.street.hero[1] - hz[0], 0.12, 120, 1); const K = kg.attributes.position;
      for (let i = 0; i < K.count; i++) { const z = K.getX(i) + (hz[0] + L.street.hero[1]) / 2; K.setXYZ(i, 0, gh23(z) + 0.06 + K.getY(i), z); } kg.computeVertexNormals();
      const km = new THREE.Mesh(kg, M(0xb4b0a8, { map: tex('concrete_col.jpg', 40, 0.1), side: THREE.DoubleSide })); km.position.copy(tn(sx * 5.0, 0, 0)); km.name = 'town23_kerb'; world.add(km); }
    // the HERO road: one flat surface with a round HOLE under every cover (ShapeGeometry: shape y = -z; UVs in metres)
    const hr = L.street.hero, shp = new THREE.Shape(); shp.moveTo(-5, -hr[0]); shp.lineTo(5, -hr[0]); shp.lineTo(5, -hr[1]); shp.lineTo(-5, -hr[1]); shp.lineTo(-5, -hr[0]);
    for (const z of L.covers) { const hp = new THREE.Path(); hp.absarc(0, -z, L.cover.hole, 0, 2 * PI, true); shp.holes.push(hp); }
    const rg = new THREE.ShapeGeometry(shp, 48); rg.rotateX(-PI / 2);
    const rm = new THREE.Mesh(rg, M(0xffffff, { map: tex('cobble_col.jpg', 1 / COB, 1 / COB) })); rm.position.copy(tn(0, 0.02, 0)); rm.receiveShadow = true; rm.name = 'town23_cobble_road'; world.add(rm); floor(rm);
    for (const sx of [-1, 1]) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(22, 6), M(0xffffff, { map: tex('cobble_col.jpg', 22 / COB, 6 / COB) })); ln.rotation.x = -PI / 2; ln.position.copy(tn(sx * 18.5, 0.025, 86)); ln.receiveShadow = true; ln.name = 'town23_lane'; world.add(ln); floor(ln); }
    const tc = new THREE.Mesh(new THREE.CircleGeometry(7.5, 40), M(0xffffff, { map: tex('cobble_col.jpg', 15 / COB, 15 / COB) })); tc.rotation.x = -PI / 2; tc.position.copy(tn(0, 0.021, 121)); tc.name = 'town23_circle'; world.add(tc); floor(tc);
    const wallM = M(0xffffff, { map: stoneTex('#8e8478', '#5a544c', 11, [6, 1]) });
    for (const sx of [-1, 1]) { const wg = new THREE.PlaneGeometry(30, 1, 30, 1); const Wp = wg.attributes.position;
      for (let i = 0; i < Wp.count; i++) { const z = Wp.getX(i) + 1; const top = Wp.getY(i) > 0; Wp.setXYZ(i, 0, top ? gh23(z) + 1.2 : gh23(z) - 0.3, z); } wg.computeVertexNormals();
      const wm = new THREE.Mesh(wg, wallM); wm.material.side = THREE.DoubleSide; wm.position.copy(tn(sx * 8.4, 0, 0)); wm.name = 'town23_wall'; world.add(wm); }
    { const far = new THREE.Mesh(new THREE.RingGeometry(120, 1500, 64, 4), M(0xc8d4b8, { map: tex('grass_col.jpg', 300, 300) })); far.rotation.x = -PI / 2; far.position.copy(tn(0, -0.35, 40)); far.receiveShadow = true; far.name = 'town23_fargrass'; world.add(far); }
    for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI, r = 640 + 40 * Math.sin(k * 2.7); const h = 46 + 22 * Math.sin(k * 1.9 + 1);
      const m2 = new THREE.Mesh(new THREE.SphereGeometry(130, 20, 10, 0, 2 * PI, 0, PI / 2), M(0x3d5440, { map: tex('grass_col.jpg', 20, 6) }));
      m2.scale.set(1.4, h * 0.45 / 130, 0.6); m2.position.copy(tn(Math.sin(a) * r, -1, 40 + Math.cos(a) * r)); m2.rotation.y = a; world.add(m2); }
  }

  // ================================================================================================ HOUSES
  const PAL = [{ Wall: 0xd8c8a8 }, { Wall: 0xb8c8d8 }, { Wall: 0xd8b8b0 }, { Wall: 0xc8d4b0 }, { Wall: 0xe0d0b8 }, { Wall: 0xb0b8c8 }];
  const KINDS = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d'], OPEN = ['a', 'b', 'c', 'd'];
  const plinthM = M(0xffffff, { map: stoneTex('#9a8e80', '#62594f', 5, [3, 1]) });
  const house = (key, x, z, ry, kind, k) => {
    const hi = Math.max(gh23(z - 4.2), gh23(z + 4.2)), lo = Math.min(gh23(z - 4.2), gh23(z + 4.2));
    const h = put(kind, tn(x, hi, z), ry, 1, { recolor: /open_e/.test(kind) ? null : PAL[k % PAL.length] });
    if (!h) return null; h.name = 'house23_' + key; T23.houses.push(h); T23.H[key] = h;
    if (hi - lo > 0.05) { const pl = rb(10.6, hi - lo + 0.5, 8.4, plinthM, 0.05); pl.position.copy(tn(x, lo - 0.3 + (hi - lo + 0.5) / 2, z)); pl.rotation.y = ry + PI / 2; pl.name = 'house23_plinth'; world.add(pl); }
    return h; };
  const st = L.street;
  st.lotsW.forEach((z, k) => house('W' + z, -st.rowX, z, PI / 2, 't22_house_open_' + OPEN[(k + 1) % 4], k + 2));
  st.lotsE.forEach((z, k) => house('E' + z, st.rowX, z, -PI / 2, 't22_house_open_' + OPEN[(k + 3) % 4], k + 4));
  st.hillLots.forEach((z, k) => { house('HW' + z, -st.rowX, z, PI / 2, KINDS[(k + 2) % 4], k + 1); house('HE' + z, st.rowX, z, -PI / 2, KINDS[k % 4], k + 3); });
  [...st.lotsW, ...st.hillLots].forEach((z, k) => { house('BW' + z, -32, z + 5, PI / 2, KINDS[(k + 1) % 4], k + 5); house('BE' + z, 32, z - 4, -PI / 2, KINDS[(k + 3) % 4], k + 1); });
  for (const z of [41, 51, 61, 101, 111]) { put('nt_oak2', tn(-st.rowX + 1.5, 0, z), z, 0.9); put('nt_pine_tall', tn(st.rowX - 0.5, 0, z + 1), z, 0.9); }
  for (const [z, k] of [[-34, 0], [-22, 1]]) { house('SW' + z, -31, z, PI / 2, KINDS[(k + 1) % 4], k + 2); house('SE' + z, 31, z, -PI / 2, KINDS[(k + 2) % 4], k + 4); }
  for (let k = 0; k < 6; k++) { const x = -30 + k * 12; if (Math.abs(x) < 9) continue; house('NN' + k, x, -78, 0, KINDS[k % 4], k); }
  T23.home = house('HOME', L.home.p[0], L.home.p[2], PI, 't22_house_open_e', 0);
  for (const sx of [-1, 1]) house('HB' + sx, sx * 14, 132, PI, KINDS[sx > 0 ? 1 : 3], 3);
  // the roof height under a town-local (x, z): raycast down onto the street houses (net posts, rooftop crews)
  const roofRC = new THREE.Raycaster();
  // REVIEW 0: SET.streetRoof23(x, z) = a CONTINUOUS roof line over the street sides (town-local, m above the frame origin), for the
  // parrot's wing guard (creature23), from the measured roofY23 envelope: the porch roofs (4.6 m at |x| 8.2..9.4), the eaves 5.6 m at
  // |x| 9.8 rising 1 / m to the ridges 9.5 m at |x| 13.7, down again to |x| 17.8; the bakery block (east, z 58..74) to 11.3 m, blended
  // over 2 m at its ends.
  // Gaps between houses count as houses (conservative, and no step in time as a wing passes a gap). -Infinity = nothing there.
  SET.streetRoof23 = (x, z) => { const ax = Math.abs(x); if (z < -20 || z > 130 || ax < 6.6 || ax > 21.8) return -Infinity;
    // (round 2: CONTINUOUS everywhere a wing can reach, so the guard's raise never jumps: ramps from 1 m under the street at |x| 6.6
    // up to the porch line at 8.2, down again past 17.8, and in / out over 4 m at the street's two ends)
    const ramp = sstep(6.6, 8.2, ax) * (1 - sstep(17.8, 21.8, ax)) * sstep(-20, -16, z) * (1 - sstep(126, 130, z));
    if (ramp < 1) { const yr = SET.streetRoof23(Math.sign(x || 1) * Math.min(17.8, Math.max(8.2, ax)), Math.min(126, Math.max(-16, z))); return gh23(z) - 1 + ramp * (yr - gh23(z) + 1); }
    let y = ax < 9.4 ? 4.6 : ax < 9.8 ? 4.6 + (ax - 9.4) * 2.5 : ax <= 13.7 ? 5.6 + (ax - 9.8) * 1.0 : 9.5 - (ax - 13.7) * 1.0;   // (measured envelope: porch roofs 4.54, eaves, ridges up to 9.47)
    if (x > 0) { const b = sstep(56, 58, z) * (1 - sstep(74, 76, z)); if (b > 0) y = Math.max(y, b * (ax < 9.4 ? 4.6 : Math.min(11.3, 4.6 + (ax - 9.4) * 4))); }   // the bakery: 10.22 roof, 11.15 at its back
    return y + gh23(z); };
  // (REVIEW 0: the bakery counts as a roof too: the parrot's street guard in creature23 tests its wings against roofY23)
  SET.roofY23 = (x, z) => { const hs = T23.houses.filter(h => Math.abs(h.position.x - T0.x - x) < 6 && Math.abs(h.position.z - T0.z - z) < 8);
    if (T23.bakery && Math.abs(T23.bakery.position.x - T0.x - x) < 8 && Math.abs(T23.bakery.position.z - T0.z - z) < 9) hs.push(T23.bakery); if (!hs.length) return null;
    for (const h of hs) h.updateMatrixWorld(true); roofRC.set(tn(x, 40, z), v3(0, -1, 0)); const hit = roofRC.intersectObjects(hs, true)[0]; return hit ? hit.point.y - T0.y : null; };

  // ================================================================================================ THE BAKERY + street furniture
  { const P = L.bakery; const b = put('t22_bakery', tn(...P.p), -PI / 2, P.s); T23.bakery = b; if (b) { b.name = 'bakery23'; b.updateMatrixWorld(true); }
    // REVIEW 0: the parrot's BREAD PERCH (35) on the bakery's ridge, x 12.6 (clear of the chimney at x 15.4..16.2 that its back toe
    // and tail cut into at the ridge centre): PAR.bread(t, { p: SET.MAP.BakeryPerch23, ry: PI / 2, loaf, ... })
    if (b) { const rcB = new THREE.Raycaster(tn(12.6, 40, 66), v3(0, -1, 0)); const h = rcB.intersectObject(b, true)[0]; SET.MAP = SET.MAP || {}; SET.MAP.BakeryPerch23 = h ? h.point.clone() : tn(12.6, 10.22, 66); }
    if (b) b.traverse(n => { if (n.isMesh && n.material.name === 'ShopBack22') { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffd29a); n.material.emissiveIntensity = 0.6; T23.shopMat = n.material; } });
    T23.shopPane = b && b.getObjectByName('ShopPane');
    // a FRESH BREAD chalkboard (A-frame) on the walk by the door
    const cb = ctex(256, 320, (g, w, h) => { g.fillStyle = '#26302a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a44'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#f4f0e4'; g.font = 'bold 58px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.fillText('FRESH', w / 2, 100); g.fillText('BREAD', w / 2, 168);
      g.fillStyle = '#f2c86a'; g.beginPath(); g.ellipse(w / 2, 238, 70, 30, 0, 0, 2 * PI); g.fill(); g.strokeStyle = '#26302a'; g.lineWidth = 5; for (const dx of [-34, 0, 34]) { g.beginPath(); g.moveTo(w / 2 + dx - 14, 226); g.lineTo(w / 2 + dx + 14, 250); g.stroke(); } });
    const ab = new THREE.Group(); ab.name = 'chalkboard23'; ab.position.copy(tn(7.0, 0.12, 62.6)); ab.rotation.y = -PI / 2 + 0.25; world.add(ab);
    const woodM = M(0xffffff, { map: tex('t21_wood_col.png', 1, 1) }), cbM = M(0xffffff, { map: cb, roughness: 0.95 });
    for (const s of [-1, 1]) { const pnl = new THREE.Group(); pnl.position.set(0, 0, 0); pnl.rotation.x = s * 0.2; ab.add(pnl);
      const fr = rb(0.8, 1.1, 0.05, woodM, 0.02); fr.position.set(0, 0.56, s * 0.0); pnl.add(fr);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.9), cbM); face.position.set(0, 0.58, s * 0.027); if (s < 0) face.rotation.y = PI; pnl.add(face);
      pnl.position.z = s * 0.12; }
  }
  T23.mailbox = put('st_postbox', tn(...L.mailbox), -PI / 2, 1.25, { recolor: { PostBlue: 0xc4161c, PostRed: 0xc4161c } });
  for (let z = -8; z <= 118; z += 20) for (const sx of [-1, 1]) { let zz = z + (sx > 0 ? 10 : 0); if (zz > 79 && zz < 93) zz = sx > 0 ? 77.0 : 94.5; if (zz < -6) zz = -4; if (zz > 86 && zz < 108) continue;   // REVIEW 0: no lamp under the net zone (z 90..102 + the dropped net / the parrot's wings)   // (clear of the lane-corner + hill-top signs)
    put('st_lamp_classic', tn(sx * 6.9, gh23(zz) + 0.12, zz), sx > 0 ? -PI / 2 : PI / 2, 1); }

  // ================================================================================================ THE SQUARE (dressing)
  { const y = HS + 0.02;
    for (const [x, z] of [[-19, -40], [19, -40], [-19, -20], [19, -20]]) put('st_lamp_classic', tn(x, y, z), x < 0 ? PI / 2 : -PI / 2, 1);
    for (const [x, z, r] of [[-12, -31, PI / 2], [12, -31, -PI / 2], [-12, -24, PI / 2], [12, -24, -PI / 2]]) put('st_bench_park', tn(x, y, z), r, 1.15);
    put('t17_well', tn(-17, y, -28), 0.4, 1.0);
    const planterM = M(0xffffff, { map: stoneTex('#a89c8a', '#6a6258', 17, [2, 0.5]) }), soilM = M(0x4a3626), leafM = M(0x5a8a48, { roughness: 0.8 }), flowerMs = [M(0xe84a5a), M(0xf2c03a), M(0xb070d0), M(0xfff4f0)];
    for (const [x, z] of [[-7.5, -16], [7.5, -16], [-7.5, -36], [7.5, -36], [17, -34], [-17, -14.8]]) { const g = new THREE.Group(); g.position.copy(tn(x, y, z)); world.add(g);
      const p = rb(1.6, 0.7, 1.6, planterM, 0.06); p.position.y = 0.35; g.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 16), soilM); s.position.y = 0.69; g.add(s);
      for (let k = 0; k < 9; k++) { const a = k / 9 * 2 * PI + x, r = k ? 0.45 : 0; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), leafM); b.position.set(Math.cos(a) * r, 0.9 + (k ? 0 : 0.15), Math.sin(a) * r); b.castShadow = true; g.add(b);
        const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), flowerMs[k % 4]); f.position.set(Math.cos(a) * (r + 0.12), 1.12 + (k ? 0 : 0.15), Math.sin(a) * (r + 0.12)); g.add(f); } }
    for (const [x, z] of [[-23, -45], [23, -45], [24, -16]]) put('nt_oak', tn(x, HS, z), x, 0.85);
  }

  // ================================================================================================ THE CHURCH + THE NEST
  { const C = L.church; const ch = put('t23_church', tn(C.p[0], C.p[1] + 0.005, C.p[2]), 0, 1); T23.church = ch;
    const tt = tn(...L.towerTop), FL = L.nest.floor, RIM = L.nest.rim;
    const nest = new THREE.Group(); nest.name = 'nest23'; nest.position.copy(tt); world.add(nest); T23.nest = nest;
    const yF = FL - L.towerTop[1], yR = RIM - L.towerTop[1];                   // floor + rim heights above the crown top (0.8 / 2.2)
    const barkM = M(0xffffff, { map: tex('t12_bark_col.png', 1, 3) }), barkM2 = M(0xc8a888, { map: tex('t12_bark_col.png', 1, 2) }), barkM3 = M(0x9a8a78, { map: tex('t12_bark_col.png', 1, 2) });
    // the shell: one lathe (outer bowl from the crown edge up to the rim, the inner wall down to the lining) in mud + straw
    const prof = [[3.75, -0.55], [4.6, -0.2], [5.6, 0.45], [6.4, 1.2], [6.95, 1.85], [7.0, yR], [6.6, yR + 0.12], [6.0, yR - 0.1], [5.55, yF + 0.6], [5.25, yF + 0.05], [4.8, yF - 0.05]].map(([r, y]) => new THREE.Vector2(r, y));
    const shell = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), M(0x6a5038, { map: tex('t12_bark_col.png', 8, 2), side: THREE.DoubleSide })); shell.name = 'nest23_shell'; shell.castShadow = shell.receiveShadow = true; nest.add(shell);
    const outer = r => { // y of the outer bowl at radius r (piecewise from prof, outer part)
      for (let i = 0; i < 5; i++) { const a = prof[i], b = prof[i + 1]; if (r >= a.x && r <= b.x) return a.y + (b.y - a.y) * (r - a.x) / (b.x - a.x); } return yR; };
    const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), sc = v3(1, 1, 1);
    // REVIEW 0: a real BRANCH, not a straight hex log: a thick butt, a kink, a thinner bent tip and a side fork (one merged geometry,
    // still 3.0 / 2.2 m long along y, centred), and the instances get their own thickness (0.55..1.35) below
    const branch = (L, r0, r1, sd) => { const parts = [], seg = (ra, rb, len, ax, az, oy, ox = 0) => { const g = new THREE.CylinderGeometry(rb, ra, len, 7, 1); g.translate(0, len / 2, 0); g.rotateZ(az); g.rotateX(ax); g.translate(ox, oy, 0); parts.push(g); };
      seg(r0, r0 * 0.8, L * 0.52, 0, 0, -L / 2);                                       // the butt
      seg(r0 * 0.8, r1, L * 0.5, 0.05 * sd, 0.22 * sd, -L / 2 + L * 0.5);                // the bent tip (a kink at the middle)
      seg(r0 * 0.55, r1 * 0.5, L * 0.3, -0.2, -0.75 * sd, -L / 2 + L * 0.3);             // the side fork
      const g = mergeGeometries(parts.map(x => x.toNonIndexed())); g.computeVertexNormals(); return g; };
    const twigG = branch(3.0, 0.13, 0.06, 1), twigG2 = branch(2.2, 0.085, 0.035, -1);
    const NO = 1150, NI = 320, NL = 260;
    const imO = new THREE.InstancedMesh(twigG, barkM, NO), imI = new THREE.InstancedMesh(twigG, barkM3, NI), imL = new THREE.InstancedMesh(twigG2, barkM2, NL);
    for (const im of [imO, imI, imL]) { im.castShadow = true; im.receiveShadow = true; nest.add(im); }
    imO.name = 'nest23_twigs'; imI.name = 'nest23_twigs_in'; imL.name = 'nest23_twigs_loose';
    // outer bowl: twigs lying ON the shell, roughly tangent (around the bowl), crossing at random angles, a little outside it
    for (let i = 0; i < NO; i++) { const a = rnd() * 2 * PI, r = 3.9 + rnd() * 3.1, y = outer(r) + 0.06 + rnd() * 0.08;
      const tilt = Math.atan2(outer(Math.min(7, r + 0.2)) - outer(Math.max(3.75, r - 0.2)), 0.4);   // the bowl's slope here
      e.set((rnd() - 0.5) * 0.6, a + PI / 2 + (rnd() - 0.5) * 1.1, PI / 2 + (rnd() - 0.5) * 0.5 - tilt * 0.6, 'YXZ'); qq.setFromEuler(e); { const th = 0.55 + rnd() * 0.8; sc.set(th, 0.6 + rnd() * 0.7, th); }
      const rr = r + 0.12; m4.compose(v3(Math.sin(a) * rr, y, Math.cos(a) * rr), qq, sc); imO.setMatrixAt(i, m4); }
    // inner wall: twigs round the inside from the lining up to the rim
    for (let i = 0; i < NI; i++) { const a = rnd() * 2 * PI, u = rnd(), r = 5.3 + u * 1.0 - 0.15, y = yF + 0.1 + u * (yR - yF - 0.1);
      e.set((rnd() - 0.5) * 0.4, a + PI / 2 + (rnd() - 0.5) * 0.8, PI / 2 + (rnd() - 0.5) * 0.4, 'YXZ'); qq.setFromEuler(e); { const th = 0.5 + rnd() * 0.6; sc.set(th, 0.5 + rnd() * 0.6, th); }
      m4.compose(v3(Math.sin(a) * r, y, Math.cos(a) * r), qq, sc); imI.setMatrixAt(i, m4); }
    // the rim: loose ends sticking out up + out (the nest's ragged silhouette)
    for (let i = 0; i < NL; i++) { const a = rnd() * 2 * PI, r = 6.4 + rnd() * 0.8, y = yR - 0.5 + rnd() * 0.6;
      e.set(-(0.4 + rnd() * 0.8), a, (rnd() - 0.5) * 0.8, 'YXZ'); qq.setFromEuler(e);
      { const th = 0.6 + rnd() * 0.8; m4.compose(v3(Math.sin(a) * r, y, Math.cos(a) * r), qq, v3(th, 0.7 + rnd() * 0.6, th)); } imL.setMatrixAt(i, m4); }
    // the straw LINING (the walkable floor, registered)
    const strawT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#c8a668'; g.fillRect(0, 0, w, h); let s = 77; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      for (let k = 0; k < 900; k++) { const x = r() * w, y = r() * h, a = r() * PI, l = 10 + r() * 26; g.strokeStyle = `rgba(${150 + 90 * r() | 0},${115 + 70 * r() | 0},${50 + 40 * r() | 0},0.8)`; g.lineWidth = 1.5 + r() * 1.5;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, [3, 3]);
    const lining = new THREE.Mesh(new THREE.CylinderGeometry(5.32, 5.0, 0.5, 40), M(0xffffff, { map: strawT })); lining.position.y = yF - 0.25; lining.name = 'nest23_floor'; lining.receiveShadow = true; nest.add(lining); floor(lining);
    // a few red / green / yellow parrot feathers on the lining (flat blocks)
    const featherMs = [M(0xc8261e, { roughness: 0.7 }), M(0x2f9a3a, { roughness: 0.7 }), M(0xf2c21e, { roughness: 0.7 }), M(0x2a6ac8, { roughness: 0.7 })];
    for (let k = 0; k < 9; k++) { const a = k * 2.1 + 0.4, r = 1.2 + (k % 4) * 0.9; const f = rb(0.22, 0.03, 0.9, featherMs[k % 4], 0.012); f.position.set(Math.sin(a) * r, yF + 0.016, Math.cos(a) * r); f.rotation.y = a * 1.7; f.castShadow = false; nest.add(f); }
    // the INTERIOR (33): blanket blocks (quilted, thick, a little rumpled), pillows, loaves; hidden before 33
    const ins = new THREE.Group(); ins.name = 'nest23_inside'; nest.add(ins); T23.nestInside = ins;
    const blankets = [['#d84a4a', '#f2d0a0', -2.3, -1.1, 0.4], ['#3a74c8', '#cfe0f4', 1.9, -1.7, -0.3], ['#e8b830', '#fff0b8', 0.2, 2.3, 1.2], ['#58a858', '#d8f0c8', -2.2, 2.0, -0.9], ['#a060c0', '#ecd8f4', 2.7, 1.4, 0.7]];
    for (const [a, b, x, z, ry] of blankets) { const bm = M(0xffffff, { map: quilt(a, b) });
      const bl = rb(2.4, 0.3, 1.8, bm, 0.13, 3); bl.position.set(x, yF + 0.155, z); bl.rotation.y = ry; ins.add(bl); bl.name = 'nest23_blanket'; floor(bl);   // (REVIEW 0: a registered floor: feet stand ON the 0.3 m quilt, not in it)
      const fold = rb(2.4, 0.18, 0.5, bm, 0.08, 3); fold.position.set(x - Math.sin(ry) * 0.62, yF + 0.39, z - Math.cos(ry) * 0.62); fold.rotation.y = ry; ins.add(fold);
      const pil = rb(0.8, 0.24, 0.5, M(0xf4f0e8), 0.11, 3); pil.position.set(x + Math.cos(ry) * 0.72, yF + 0.42, z - Math.sin(ry) * 0.72); pil.rotation.y = ry + 0.15; ins.add(pil); }
    for (const [n, x, z, ry, s] of [['t23_loaf', 0.6, -0.2, 0.3, 1.0], ['t23_loaf', -0.5, 0.7, 1.4, 1.0], ['t23_loaf', 0.9, 0.9, 2.2, 0.9], ['t14_prop_boule', -0.8, -0.6, 0, 1.8]]) put(n, v3(x, yF + 0.006, z), ry, s, { parent: ins });
    ins.visible = false; home(ins, false);
    SET.nestInside23 = (on = 1) => { ins.visible = !!on; };
    SET.MAP.Nest23 = tn(0, FL, -42);
    // REVIEW 0: the PERCH on the nest's south RIM (feet on the rim twigs, facing down the street): perched on the lining floor the
    // parrot is hidden by the 7 m bowl from the square + the street (line 1 lens); on the rim it stands out against the sky and
    // stares down Bakery Street (1, 6, 7, 9, 21, 36). PAR.perch({ p: SET.MAP.Perch23, ry: PI }).
    SET.MAP.Perch23 = tn(0, RIM + 0.12, -42 + 6.45);
  }

  // ================================================================================================ DON'T TURN SIGNS + THE BANNER + THE TOWN SIGN
  const drawParrotSil = (g, cx, cy, s, col) => { g.fillStyle = col; g.save(); g.translate(cx, cy); g.scale(s, s);
    g.beginPath(); g.ellipse(0, 0, 34, 46, -0.35, 0, 2 * PI); g.fill();
    g.beginPath(); g.arc(18, -50, 24, 0, 2 * PI); g.fill();
    g.beginPath(); g.moveTo(36, -58); g.quadraticCurveTo(64, -54, 52, -30); g.lineTo(40, -40); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-20, 30); g.lineTo(-62, 110); g.lineTo(-40, 112); g.lineTo(2, 40); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-10, -20); g.quadraticCurveTo(-70, -10, -56, 40); g.quadraticCurveTo(-20, 20, 8, 10); g.closePath(); g.fill();
    g.fillRect(-6, 40, 6, 22); g.fillRect(8, 40, 6, 22); g.restore(); };
  const signTex = ctex(512, 640, (g, w, h) => { g.fillStyle = '#c81e1e'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 18; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 30); g.stroke();
    drawParrotSil(g, 250, 260, 1.75, '#ffffff');
    g.strokeStyle = '#ffffff'; g.lineWidth = 26; g.beginPath(); g.arc(256, 250, 170, 0, 2 * PI); g.stroke();
    g.beginPath(); g.moveTo(256 - 120, 250 - 120); g.lineTo(256 + 120, 250 + 120); g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 92px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("DON'T", 256, 495); g.fillText('TURN', 256, 580); });
  const backM = M(0x8a8e94, { metalness: 0.6, roughness: 0.45 }), poleM = M(0x4a4c50, { metalness: 0.7, roughness: 0.4 });
  const signFaceM = M(0xffffff, { map: signTex, roughness: 0.55 }); signFaceM.name = 'DontTurn23'; if (SET.desat) SET.desat.DontTurn23 = 1;
  const sign = (x, z, ry, y0 = null) => { const g = new THREE.Group(); g.name = 'dontturn23'; const y = y0 ?? gh23(z) + 0.12; g.position.copy(tn(x, y, z)); g.rotation.y = ry; world.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 3.4, 10), poleM); pole.position.y = 1.7; pole.castShadow = true; g.add(pole);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6), poleM); cap.position.y = 3.42; g.add(cap);
    const board = rb(1.0, 1.25, 0.05, backM, 0.08); board.position.set(0, 2.65, 0.06); g.add(board);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.2), signFaceM); face.position.set(0, 2.65, 0.0885); g.add(face);
    for (const yy of [2.25, 3.05]) { const cl = rb(0.22, 0.08, 0.1, poleM, 0.02); cl.position.set(0, yy, 0.02); g.add(cl); }
    T23.signs.push(g); return g; };
  for (const sx of [-1, 1]) {
    sign(sx * 7.2, 82.2, sx > 0 ? -PI / 2 + 0.6 : PI / 2 - 0.6); sign(sx * 7.2, 89.8, sx > 0 ? -PI / 2 - 0.6 : PI / 2 + 0.6);
    sign(sx * 7.3, 31.2, sx > 0 ? -0.5 : 0.5); sign(sx * 7.4, 120.0, sx > 0 ? PI - 0.4 : PI + 0.4);
    sign(sx * 7.4, -12.6, sx > 0 ? -0.4 : 0.4); sign(sx * 25.4, -15.4, sx > 0 ? -0.6 : 0.6, HS + 0.02); sign(sx * 25.4, -46.6, sx > 0 ? -PI / 2 : PI / 2, HS + 0.02); }
  { const z = L.banner.z, y = L.banner.y, bt = ctex(1024, 192, (g, w, h) => { g.fillStyle = '#a8141a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4d24a'; g.fillRect(0, 10, w, 8); g.fillRect(0, h - 18, w, 8);
      g.fillStyle = '#fff8e8'; g.font = 'bold 118px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NEVER LOOK BACK', w / 2, h / 2 + 4, w - 60); });
    const bg = new THREE.PlaneGeometry(13.6, 2.4, 24, 1); const Bp = bg.attributes.position; for (let i = 0; i < Bp.count; i++) { const u = Bp.getX(i) / 6.8; Bp.setY(i, Bp.getY(i) - 0.35 * (1 - u * u)); } bg.computeVertexNormals();
    const bmat = M(0xffffff, { map: bt, roughness: 0.85 }); bmat.name = 'Banner23'; if (SET.desat) SET.desat.Banner23 = 1;
    // (user, ending L35-36: the town changed its rule, so the banner now reads TURN AROUND AND WAVE; SET.banner23(1); reset every frame)
    const bt2 = ctex(1024, 192, (g, w, h) => { g.fillStyle = '#1f7a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4d24a'; g.fillRect(0, 10, w, 8); g.fillRect(0, h - 18, w, 8);
      g.fillStyle = '#fff8e8'; g.font = 'bold 96px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TURN AROUND AND WAVE', w / 2, h / 2 + 4, w - 60); });
    SET.banner23 = (on = 1) => { const m = on ? bt2 : bt; if (bmat.map !== m) { bmat.map = m; bmat.needsUpdate = true; } };
    const bm = new THREE.Group(); bm.position.copy(tn(0, y, z)); bm.name = 'banner23'; world.add(bm); T23.banner = bm;
    for (const r of [0, PI]) { const f = new THREE.Mesh(bg, bmat); f.rotation.y = r; f.position.z = r ? -0.01 : 0.01; f.castShadow = true; bm.add(f); }
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 9.2, 10), poleM); p.position.copy(tn(sx * 7.3, 4.6, z)); p.castShadow = true; world.add(p);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), M(0xd8c8a0)); rope.rotation.z = PI / 2; rope.position.copy(tn(sx * 7.0, y + 1.05, z)); world.add(rope); } }
  { const p = L.townSign, y = gh23(p[2]) + 0.12, g = new THREE.Group(); g.name = 'townsign23'; g.position.copy(tn(p[0], y, p[2])); g.rotation.y = 0.55; world.add(g); T23.townSign = g;
    const woodM = M(0xffffff, { map: tex('t21_wood_col.png', 1, 1) });
    const ts = ctex(1024, 576, (c, w, h) => { c.fillStyle = '#f2e6c8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2e6a3a'; c.lineWidth = 22; c.strokeRect(14, 14, w - 28, h - 28);
      c.fillStyle = '#2a2a2a'; c.font = 'bold 74px "DejaVu Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      const lines = ['WHEN THE PARROT', 'CALLS YOUR NAME,', 'TURN AROUND', 'AND WAVE']; lines.forEach((s, k) => { c.fillStyle = k >= 2 ? '#b0161c' : '#2a2a2a'; c.fillText(s, 60, 110 + k * 112, 700); });
      c.save(); c.translate(860, 300); c.fillStyle = '#d0261e'; c.beginPath(); c.ellipse(0, 20, 62, 90, -0.2, 0, 2 * PI); c.fill(); c.beginPath(); c.arc(16, -80, 46, 0, 2 * PI); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(36, -80, 20, 26, 0, 0, 2 * PI); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(38, -84, 8, 0, 2 * PI); c.fill();
      c.beginPath(); c.moveTo(56, -94); c.quadraticCurveTo(96, -86, 78, -50); c.lineTo(58, -64); c.closePath(); c.fill();
      c.fillStyle = '#2f9a3a'; c.beginPath(); c.moveTo(-30, -10); c.quadraticCurveTo(-110, -150, -60, -190); c.quadraticCurveTo(-20, -90, 10, -20); c.closePath(); c.fill();
      c.fillStyle = '#f2c21e'; c.beginPath(); c.moveTo(-30, 90); c.lineTo(-70, 230); c.lineTo(-30, 232); c.lineTo(10, 100); c.closePath(); c.fill(); c.restore(); });
    const bd = rb(5.0, 2.9, 0.16, woodM, 0.05); bd.position.y = 2.9; g.add(bd);
    const fm = M(0xffffff, { map: ts, roughness: 0.7 }); fm.name = 'TownSign23'; if (SET.desat) SET.desat.TownSign23 = 1;
    const fc = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.7), fm); fc.position.set(0, 2.9, 0.083); g.add(fc);
    for (const sx of [-1, 1]) { const po = rb(0.24, 4.6, 0.24, woodM, 0.04); po.position.set(sx * 2.1, 2.3, -0.12); g.add(po); }
    const roof = rb(5.5, 0.14, 0.9, M(0x7a3a2a), 0.03); roof.position.set(0, 4.45, 0.15); roof.rotation.x = 0.25; g.add(roof);
    g.visible = false; home(g, false); SET.townSign23 = (on = 1) => { g.visible = !!on; }; }

  // ================================================================================================ DRAIN COVERS (t23_cover: closed / ajar / open) + BARS
  const C = L.cover;
  const pitM = M(0xffffff, { map: stoneTex('#3a3634', '#151312', 9, [5, 2]), side: THREE.BackSide, roughness: 1 }), lipM = M(0x46484c, { metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide });
  const coverG = LOADED.t23_cover && LOADED.t23_cover.scene, barsG = LOADED.t23_bars && LOADED.t23_bars.scene;
  const mkCover = (key, z, hole) => { const y = gh23(z) + 0.02, g = new THREE.Group(); g.name = 'cover23_' + key; g.position.copy(tn(0, y, z)); world.add(g);
    g.rotation.x = Math.atan2(gh23(z - 0.5) - gh23(z + 0.5), 1);
    const lid = new THREE.Group(); lid.name = 'Lid'; g.add(lid);
    if (coverG) { const lm = coverG.getObjectByName('Lid').clone(true), fm = coverG.getObjectByName('Frame').clone(true);
      lm.position.set(0, 0.008, 0); lid.add(lm); fm.position.set(0, -0.006, 0); g.add(fm);
      for (const o of [lm, fm]) o.traverse(n => { if (n.isMesh) { n.castShadow = n !== fm; n.receiveShadow = true; n.material = n.material.clone(); n.material.polygonOffset = true; n.material.polygonOffsetFactor = -2; n.material.polygonOffsetUnits = -2; } }); }
    if (hole) { const pit = new THREE.Mesh(new THREE.CylinderGeometry(C.hole, C.hole, C.depth, 28, 1, true), pitM); pit.position.y = -C.depth / 2 - 0.1; g.add(pit);
      const bot = new THREE.Mesh(new THREE.CircleGeometry(C.hole, 28), M(0x080808)); bot.rotation.x = -PI / 2; bot.position.y = -C.depth + 0.02; g.add(bot);
      const lip = new THREE.Mesh(new THREE.CylinderGeometry(C.hole + 0.005, C.hole + 0.005, 0.12, 28, 1, true), lipM); lip.position.y = -0.17; g.add(lip); }
    let bars = null; if (hole && barsG) { bars = barsG.clone(true); bars.position.set(0, 0.0, 0); bars.rotation.y = (z * 7.3) % 0.6 - 0.3; bars.visible = false; g.add(bars); T23.bars.push(bars); home(bars, false);
      bars.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); }
    const rec = { key, z, g, lid, hole, bars, state: 0 };
    T23.covers[key] = rec; if (hole) lid.traverse(n => { if (n.isMesh) floor(n); }); home(lid); return rec; };
  L.covers.forEach(z => mkCover('z' + z, z, true));
  for (const z of [-10, -2, 6, 14, 22]) mkCover('h' + z, z, false);
  SET.cover23 = (z, s = 0, dir = v3(1, 0, 0)) => { const r = T23.covers['z' + z] || T23.covers[z]; if (!r) return null; const u = Math.max(0, Math.min(1, s));
    const d = u <= 0.1 ? u / 0.1 * 0.22 : 0.22 + (u - 0.1) / 0.9 * (2 * C.disc + 0.1 - 0.22);
    r.lid.position.set(dir.x * d, u > 0.1 ? 0.05 * Math.min(1, (u - 0.1) / 0.3) : 0, dir.z * d); r.state = u; return r; };
  SET.coverC23 = z => { const r = T23.covers['z' + z]; return r ? r.g.getWorldPosition(v3()) : null; };
  SET.bars23 = (on = 1) => { for (const b of T23.bars) b.visible = !!on; };

  // ================================================================================================ NETS (one rigid rope block each)
  const ropeM = M(0x5e6a44, { roughness: 0.95, map: ctex(64, 64, (g, w, h) => { g.fillStyle = '#c8c0a0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a7458'; g.lineWidth = 6; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 32, h); g.stroke(); } }, [1, 6]) });
  const knotM = M(0x4a5236), edgeM = M(0x6a5a3a), floatM = M(0xd85a2a, { roughness: 0.6 });
  const makeNet = (NX, NZ, name, ropeR = 0.03, edgeR = 0.075) => {
    const segG = new THREE.CylinderGeometry(ropeR, ropeR, 1, 5, 1); segG.translate(0, 0.5, 0);
    const seg = new THREE.InstancedMesh(segG, ropeM, (NX + 1) * NZ + (NZ + 1) * NX); seg.castShadow = true;
    const knot = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(ropeR * 1.85, 0), knotM, (NX + 1) * (NZ + 1));
    const edgeG = new THREE.CylinderGeometry(edgeR, edgeR, 1, 8); edgeG.translate(0, 0.5, 0); const edge = new THREE.InstancedMesh(edgeG, edgeM, 2 * (NX + NZ));
    const floats = new THREE.InstancedMesh(new RoundedBoxGeometry(edgeR * 4.5, edgeR * 3, edgeR * 3, 2, edgeR), floatM, 2 * (NX + NZ));
    const net = new THREE.Group(); net.name = name; world.add(net); net.add(seg, knot, edge, floats);
    for (const im of [seg, knot, edge, floats]) im.frustumCulled = false;
    const nodes = []; for (let j = 0; j <= NZ; j++) { nodes.push([]); for (let i = 0; i <= NX; i++) nodes[j].push(v3()); }
    const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), UP = v3(0, 1, 0), _d = v3(), _s = v3();
    const setSeg = (im, k, a, b) => { _d.copy(b).sub(a); const l = _d.length(); _q.setFromUnitVectors(UP, _d.normalize()); _m.compose(a, _q, _s.set(1, l || 1e-4, 1)); im.setMatrixAt(k, _m); };
    let GY = -1e9;   // the street height under a dropped net (floats + edge rest ON it, not in it); -1e9 = strung (hanging)
    const update = (gy = -1e9) => { GY = gy; let k = 0; for (let j = 0; j <= NZ; j++) for (let i = 0; i < NX; i++) setSeg(seg, k++, nodes[j][i], nodes[j][i + 1]);
      for (let i = 0; i <= NX; i++) for (let j = 0; j < NZ; j++) setSeg(seg, k++, nodes[j][i], nodes[j + 1][i]);
      let q = 0; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { _m.makeTranslation(nodes[j][i].x, nodes[j][i].y, nodes[j][i].z); knot.setMatrixAt(q++, _m); }
      let e2 = 0, f2 = 0; const ring = []; for (let i = 0; i < NX; i++) ring.push([nodes[0][i], nodes[0][i + 1]]); for (let j = 0; j < NZ; j++) ring.push([nodes[j][NX], nodes[j + 1][NX]]);
      for (let i = NX; i > 0; i--) ring.push([nodes[NZ][i], nodes[NZ][i - 1]]); for (let j = NZ; j > 0; j--) ring.push([nodes[j][0], nodes[j - 1][0]]);
      for (const [a, b] of ring) { setSeg(edge, e2++, a, b); _m.makeTranslation((a.x + b.x) / 2, Math.max((a.y + b.y) / 2 - edgeR, GY + edgeR * 1.5 + 0.004), (a.z + b.z) / 2); if (f2 % 3) _m.scale(_s.set(0.001, 0.001, 0.001)); floats.setMatrixAt(f2++, _m); }
      for (const im of [seg, knot, edge, floats]) { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere && im.computeBoundingSphere(); } };
    return { net, nodes, update, NX, NZ };
  };
  { // THE BIG NET (street): 44 x 28 cells over 19.2 x 12 m
    const N = makeNet(44, 28, 'net23'), W = L.net.x[1] - L.net.x[0], D = L.net.z[1] - L.net.z[0]; T23.net = N.net;
    // REVIEW 0 fixes: (1) DROPPED (dome > 0 or drape) the net's footprint defaults to 14.6 x 12 m (x +-7.3: inside the walks, clear of
    // the retaining walls, fences and lamp posts; it was 19.2 wide = through the front yards); o.size = [w, d] sets it. (2) o.drape =
    // { target (Object3D: the parrot root), skip [Object3D] (meshes the net must NOT ride over: the claw pushing through a cell),
    // pad (m, 0.2), slope (2.2), pin (true: the border rope on the cobbles) }: every node is lifted over the target's vertices under it
    // (+ pad), dilated + a steep fall-off so the net hangs
    // down off the body to the cobbles instead of cutting through it (the dome alone left the head + a wing through the net). The
    // edge rope + floats rest ON the street when dropped. SET.netFit23(box3, margin) -> { c, size } covers a box (the parrot's).
    const NX1 = N.NX + 1, HF = new Float32Array(NX1 * (N.NZ + 1)), HF2 = new Float32Array(HF.length), _pv = v3();
    const drapeField = (dr, c, cs, sn, Wd, Dd) => { HF.fill(-1e9); const pad = dr.pad ?? 0.2, skip = new Set(); for (const s of dr.skip || []) if (s) s.traverse(n => skip.add(n));
      const tg = dr.target; tg.updateMatrixWorld(true);
      tg.traverse(n => { if (!n.isMesh || skip.has(n) || !n.geometry || !n.geometry.attributes.position) return; let vis = true; for (let a = n; a; a = a.parent) if (!a.visible) { vis = false; break; } if (!vis) return;
        const pa = n.geometry.attributes.position, mw = n.matrixWorld, st = pa.count > 6000 ? 2 : 1;
        for (let k = 0; k < pa.count; k += st) { _pv.fromBufferAttribute(pa, k).applyMatrix4(mw); const dx = _pv.x - c.x, dz = _pv.z - c.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
          const i = Math.round((lx / (Wd / 2) + 1) / 2 * N.NX), j = Math.round((lz / (Dd / 2) + 1) / 2 * N.NZ); if (i < 0 || j < 0 || i > N.NX || j > N.NZ) continue;
          const h = _pv.y - c.y + pad, q = j * NX1 + i; if (h > HF[q]) HF[q] = h; } });
      // dilate 1 cell (a rope between two nodes never dips into the body), then the fall-off (a cone of slope 0.9 round each lifted node)
      for (let j = 0; j <= N.NZ; j++) for (let i = 0; i <= N.NX; i++) { let m = -1e9; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii > N.NX || jj > N.NZ) continue; m = Math.max(m, HF[jj * NX1 + ii]); } HF2[j * NX1 + i] = m; }
      const sl = dr.slope ?? 2.2, cx = Wd / N.NX * sl, cz = Dd / N.NZ * sl;   // a net hangs steeply off a body (slope 2.2 m per m)
      for (let it = 0; it < 14; it++) for (let j = 0; j <= N.NZ; j++) for (let i = 0; i <= N.NX; i++) { const q = j * NX1 + i; let m = HF2[q];
        if (i > 0) m = Math.max(m, HF2[q - 1] - cx); if (i < N.NX) m = Math.max(m, HF2[q + 1] - cx); if (j > 0) m = Math.max(m, HF2[q - NX1] - cz); if (j < N.NZ) m = Math.max(m, HF2[q + NX1] - cz); HF2[q] = m; }
      return HF2; };
    SET.netFit23 = (box, margin = 2.4) => { const c = box.getCenter(v3()), s = box.getSize(v3()); c.y = tn(0, gh23(c.z - T0.z), 0).y + 0.05; return { c, size: [s.x + 2 * margin, s.z + 2 * margin] }; };
    SET.net23 = (o = {}) => { N.net.visible = o.visible ?? true; const c = o.c || tn(0, L.net.y, (L.net.z[0] + L.net.z[1]) / 2), ry = o.ry ?? 0, cs = Math.cos(ry), sn = Math.sin(ry);
      const sag = o.sag ?? 0, dome = o.dome ?? 0, lift = o.lift ?? 0, dropped = dome > 0 || !!o.drape;
      const Wd = o.size ? o.size[0] : dropped ? 14.6 : W, Dd = o.size ? o.size[1] : D;
      const gy = dropped ? tn(0, gh23(c.z - T0.z), 0).y : -1e9, HD = o.drape && o.drape.target ? drapeField(o.drape, c, cs, sn, Wd, Dd) : null;
      for (let j = 0; j <= N.NZ; j++) for (let i = 0; i <= N.NX; i++) { const u = i / N.NX * 2 - 1, w = j / N.NZ * 2 - 1;
        const bell = (1 - u * u) * (1 - w * w); let y = -sag * bell + dome * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.2)) * Math.max(0, 1 - Math.pow(Math.abs(w), 2.2)), 0.6);
        if (dome > 0) y += dome * 0.08 * (Math.sin(u * 7.3 + w * 3.1) * Math.cos(w * 5.7 - u * 2.2)) * bell;
        if (HD) { const border = i === 0 || j === 0 || i === N.NX || j === N.NZ; y = (border && o.drape.pin !== false && !(lift > 0 && w > 0)) ? 0 : Math.max(y, HD[j * NX1 + i]); }   // the edge rope lies on the cobbles
        if (lift > 0 && w > 0) y += lift * 2.4 * Math.pow(w, 2.0) * (1 - 0.35 * u * u);
        if (dropped) y = Math.max(y, gy - c.y + 0.075);   // never under the cobbles (the edge rope r 0.075 rests on them)
        const lx = u * Wd / 2, lz = w * Dd / 2; N.nodes[j][i].set(c.x + lx * cs + lz * sn, c.y + y, c.z - lx * sn + lz * cs); }
      N.update(gy); T23.netNodes = N.nodes; return N.nodes; };
    SET.net23({ sag: 1.2 });
    RESET.push(() => SET.net23({ sag: 1.2 }));
    // the rooftop ANCHORS: a post clamped on each net house's front roof edge (on the roof surface: raycast), a tie rope to the corner
    const anchors = new THREE.Group(); anchors.name = 'net23_anchors'; world.add(anchors); T23.netAnchors = anchors;
    const postM = M(0xffffff, { map: tex('t21_wood_col.png', 1, 2) }), tieM = M(0x8a7a52);
    // (the houses are 8.1 m wide along z (z 92..100): the posts stand on the roof slope just inside the gable ends, z 92.6 / 99.4)
    for (const sx of [-1, 1]) for (const [z, zc] of [[92.6, L.net.z[0]], [99.4, L.net.z[1]]]) {
      const x = sx * 10.4, ry0 = SET.roofY23(x, z), yb = ry0 == null ? L.net.y - 1.0 : ry0 - 0.04;
      const ph = Math.max(0.9, L.net.y + 0.6 - yb), post = rb(0.2, ph, 0.2, postM, 0.03); post.position.copy(tn(x, yb + ph / 2 - 0.05, z)); anchors.add(post);
      const clamp = rb(0.5, 0.12, 0.5, M(0x3a3a3e, { metalness: 0.6, roughness: 0.5 }), 0.03); clamp.position.copy(tn(x, yb + 0.02, z)); anchors.add(clamp);
      const a = tn(x, yb + ph - 0.15, z), b = tn(sx * 9.6, L.net.y, zc), d = b.clone().sub(a), tie = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, d.length(), 6), tieM);
      tie.position.copy(a).add(b).multiplyScalar(0.5); tie.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); anchors.add(tie);
      T23.anchorLog = (T23.anchorLog || []).concat([[x, z, +yb.toFixed(2)]]); }
    home(anchors); SET.netAnchors23 = (on = 1) => { anchors.visible = !!on; };
  }
  { // THE WALL NET (16): a smaller net hanging from the hook rail on the front wall of the square's west house (SW-22)
    const N = makeNet(14, 12, 'wallnet23', 0.022, 0.05), h = T23.H['SW-22'];
    // (on the house's SOUTH side wall, the gable end facing the square's corner: the front wall has no room beside the porch)
    let railZ = -17.95; if (h) { h.updateMatrixWorld(true); const rc = new THREE.Raycaster(tn(-30.6, HS + 2.75, -8), v3(0, 0, -1)); const hit = rc.intersectObject(h, true)[0]; if (hit) railZ = hit.point.z - T0.z; }
    const railP = tn(-30.6, HS + 2.75, railZ + 0.005), railRy = 0; T23.railX = railZ;
    T23.rail = put('t23_hookrail', railP, railRy, 1, { name: 'hookrail23' });
    const W = 2.4, H = 2.3;
    SET.wallnet23 = (o = {}) => { N.net.visible = o.visible ?? true; const c = o.c || railP.clone().add(v3(0, 0.05, 0.25)), ry = o.ry ?? railRy, fold = o.fold ?? 0;
      const cs = Math.cos(ry), sn = Math.sin(ry);
      for (let j = 0; j <= N.NZ; j++) for (let i = 0; i <= N.NX; i++) { const u = i / N.NX * 2 - 1, v = j / N.NZ;
        const hookSag = 0.18 * Math.abs(Math.sin(u * PI * 1.0)) * (1 - v);   // scallops between the three hooks along the top
        let lx = u * W / 2 * (1 - 0.55 * fold), ly = -v * H * (1 - 0.7 * fold) - hookSag, lz = 0.06 + 0.12 * Math.sin(v * PI) * (1 - fold) + 0.04 * Math.sin(u * 5 + v * 7);
        if (fold > 0) { lz += fold * 0.25 * Math.sin(v * PI * 3 + u); }
        N.nodes[j][i].set(c.x + lx * cs + lz * sn, c.y + ly, c.z - lx * sn + lz * cs); }
      N.update(); return N.nodes; };
    SET.wallnet23({}); RESET.push(() => SET.wallnet23({})); T23.wallnet = N.net;
  }

  // ================================================================================================ PROPS (hidden by default; SET.prop23 shows one this frame)
  { const defs = { briefcase: ['t23_briefcase', 1], backpack: ['t23_backpack', 1], shoe: ['t23_shoe', 1], breadbag: ['t23_breadbag', 1], bigloaf: ['t23_bigloaf', 1],
      loaf: ['t23_loaf', 1], brace: ['t23_neckbrace', 1] };
    for (let k = 0; k < 6; k++) defs['broom' + k] = ['t23_broom', 1];
    for (const [k, [g, s]] of Object.entries(defs)) { const o = put(g, tn(0, -50, 0), 0, s, { name: 'prop23_' + k }); if (!o) continue; o.visible = false; T23.props[k] = o; home(o, false); }
    SET.prop23 = (name, o = {}) => { const ob = T23.props[name]; if (!ob) return null; if (o.parent && ob.parent !== o.parent) o.parent.add(ob);
      if (o.p) ob.position.copy(o.p); ob.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ'); if (o.s) ob.scale.setScalar(o.s); ob.visible = o.visible ?? true; return ob; };
    SET.grip23 = name => { const ob = T23.props[name]; if (!ob) return null; ob.updateMatrixWorld(true); const g = ob.getObjectByName('Grip') || ob.getObjectByName('Loop');
      return g ? g.getWorldPosition(v3()) : new THREE.Box3().setFromObject(ob).getCenter(v3()); };
  }

  // ================================================================================================ DANIEL'S BEDROOM (8-9)
  { const h = T23.home; if (h) { const room = h.getObjectByName('RoomL'), sash = h.getObjectByName('SashL'); T23.homeSash = sash; if (sash) home(sash);
      const win = nodeW(h, 'WinL'), back = nodeW(h, 'RoomL_back'); T23.homeWin = win; T23.homeBack = back; SET.MAP.Win23 = win; SET.MAP.Room23 = back;
      if (win && back) { // the room spans world x win.x - 1.45 .. win.x + 1.6, z from the window wall (win.z) to the back wall (back.z > win.z)
        const fl = back.y + 0.012, zb = back.z, zw = win.z, X = dx => win.x + dx, zm = (zb + zw) / 2;
        const R = new THREE.Group(); R.name = 'bedroom23'; world.add(R); T23.bedroom = R;
        const pp = (n, p, ry, s) => put(n, p, ry, s, { parent: R });
        pp('in_rug', v3(X(0.05), fl, zm - 0.1), 0, 0.62);
        const bed = pp('bed', v3(X(0.1), fl, zb - 0.72), PI / 2, 0.55);   // along the back wall, headboard at the west wall
        pp('nightstand', v3(X(1.33), fl, zb - 0.32), PI, 0.6); pp('in_lamp_table', v3(X(1.33), fl + 0.6, zb - 0.32), 0, 0.55);
        pp('in_poster', v3(X(1.585), fl + 1.8, zm - 0.1), -PI / 2, 0.8); pp('in_poster', v3(X(-1.43), fl + 1.85, zm - 0.2), PI / 2, 0.75);
        pp('gd_plush_bear', v3(X(-0.75), fl + 0.62, zb - 0.55), PI + 0.3, 0.42);
        const wood = M(0xffffff, { map: tex('t21_wood_col.png', 1, 1) });
        const shelf = rb(1.1, 0.06, 0.28, wood, 0.01); shelf.position.set(X(-1.3), fl + 1.45, zw + 0.75); shelf.rotation.y = PI / 2; R.add(shelf);
        const bookCols = [0xc84a3a, 0x3a6ac8, 0xe8b830, 0x4a9a58, 0x8a5ab0, 0xe07a30];
        for (let k = 0; k < 9; k++) { const b = rb(0.05 + (k % 3) * 0.015, 0.26 + (k % 4) * 0.03, 0.2, M(bookCols[k % 6], { roughness: 0.7 }), 0.008); b.position.set(X(-1.3), fl + 1.48 + b.geometry.parameters.height / 2, zw + 0.36 + k * 0.085); R.add(b); }
        // a small desk + chair in the front-right corner (clear of the 1.0 m strip in front of the window where Daniel stands)
        const desk = rb(0.9, 0.05, 0.55, wood, 0.01); desk.position.set(X(1.25), fl + 0.78, zw + 1.05); R.add(desk);
        for (const [dx, dz] of [[-0.4, -0.23], [0.4, -0.23], [-0.4, 0.23], [0.4, 0.23]]) { const lg = rb(0.05, 0.76, 0.05, wood, 0.01); lg.position.set(X(1.25) + dx, fl + 0.38, zw + 1.05 + dz); R.add(lg); }
        const lamp = rb(0.18, 0.04, 0.18, M(0x3a6ac8), 0.01); lamp.position.set(X(1.45), fl + 0.83, zw + 0.95); R.add(lamp);
        const pencil = rb(0.12, 0.14, 0.12, M(0xe8b830), 0.02); pencil.position.set(X(1.05), fl + 0.88, zw + 1.0); R.add(pencil);
        // ceiling beams (REVIEW 0: the wood is repeated along the 3 m beam, it was one stretched blur; the beam that hung 0.85 m in
        // front of the over-the-shoulder lens (top third of the frame) moved to the back wall, behind that lens)
        const beamM = M(0xffffff, { map: tex('t21_wood_col.png', 5, 1) });
        for (const zz of [zw + 0.9, zb - 0.32]) { const bm = rb(3.0, 0.14, 0.16, beamM, 0.02); bm.position.set(X(0.07), fl + 2.86, zz); R.add(bm); }
        T23.roomBox = new THREE.Box3(v3(X(-1.45), fl, zw), v3(X(1.6), fl + 2.9, zb));
        R.traverse(n => { if (n.isMesh) n.castShadow = false; });
        T23.bedPos = bed ? bed.position.clone() : null; }
      // the room's ceiling lamp + its iron cord are taken out (they hung in front of the over-the-shoulder lens)
      if (room) room.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); if (/^RoomLamp|^RoomIron/.test(n.material.name)) n.visible = false; } }); } }

  // ================================================================================================ EFFECTS (deterministic: pure functions of age / t)
  { const FX = SET.fx23 = {}; const fxG = new THREE.Group(); fxG.name = 'fx23'; world.add(fxG);
    const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = v3(), _s = v3(), UP = v3(0, 1, 0);
    // SPARKS: 3 slots x 36 streaks (emissive), ballistic from the strike point, fading by shrinking
    const NS = 36, sparkM = new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false, fog: false });
    const sparkIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1, 0.035).translate(0, 0.5, 0), sparkM, NS * 3); sparkIM.frustumCulled = false; sparkIM.name = 'fx23_sparks'; fxG.add(sparkIM);
    const hideAll = im => { _m.makeScale(0, 0, 0); for (let i = 0; i < im.count; i++) im.setMatrixAt(i, _m); im.instanceMatrix.needsUpdate = true; };
    FX.sparks = (p, age, k = 0) => { if (age < 0 || age > 0.9) return; for (let j = 0; j < NS; j++) { const a = hash(j, k + 1) * 2 * PI, el = 0.25 + 0.9 * hash(j + 50, k), sp = 4 + 7 * hash(j + 90, k);
        const vx = Math.cos(a) * Math.cos(el) * sp, vy = Math.sin(el) * sp, vz = Math.sin(a) * Math.cos(el) * sp, t = age;
        const x = p.x + vx * t, y = Math.max(p.y + 0.02, p.y + vy * t - 4.9 * t * t), z = p.z + vz * t;
        const life = 0.35 + 0.5 * hash(j + 130, k), f = Math.max(0, 1 - t / life);
        _v.set(vx, vy - 9.8 * t, vz); const len = Math.min(0.7, 0.06 * _v.length()) * f; _q.setFromUnitVectors(UP, _v.clone().negate().normalize());
        _m.compose(_s.set(x, y, z), _q, v3(f > 0 ? 1 : 0, Math.max(1e-3, len), f > 0 ? 1 : 0)); sparkIM.setMatrixAt(k * NS + j, _m); }
      sparkIM.instanceMatrix.needsUpdate = true; };
    // DUST PUFFS: 6 slots x 10 soft grey-brown balls rolling out low over the cobbles
    const NDu = 10, dustM = new THREE.MeshStandardMaterial({ color: 0xb8a48a, roughness: 1, transparent: true, opacity: 0.55, depthWrite: false });
    const dustIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 1), dustM, NDu * 6); dustIM.frustumCulled = false; dustIM.name = 'fx23_dust'; fxG.add(dustIM);
    FX.dust = (p, age, k = 0) => { if (age < 0 || age > 1.3) return; for (let j = 0; j < NDu; j++) { const a = j / NDu * 2 * PI + hash(j, k) * 0.6, r = 0.15 + 1.1 * (1 - Math.exp(-3 * age)) * (0.6 + 0.6 * hash(j + 7, k));
        const s = (0.4 + 1.4 * age) * (age < 0.9 ? 1 : Math.max(0, 1 - (age - 0.9) / 0.4)) * (0.6 + 0.5 * hash(j + 3, k));
        _m.compose(_s.set(p.x + Math.cos(a) * r, p.y + 0.12 + 0.35 * age * hash(j + 11, k), p.z + Math.sin(a) * r), _q.identity(), v3(s, s * 0.75, s)); dustIM.setMatrixAt(k * NDu + j, _m); }
      dustIM.instanceMatrix.needsUpdate = true; };
    // (fix23) DIRT: 2 slots x 26 dark wet clods flung up and out from a hole's rim (the worm breaking out: 27, 32), ballistic, they
    // land on the street (p.y) and shrink away; pure in age
    const NDi = 26, dirtIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.065, 0), new THREE.MeshStandardMaterial({ color: 0x3a2a1f, roughness: 0.85 }), NDi * 2); dirtIM.frustumCulled = false; dirtIM.castShadow = true; dirtIM.name = 'fx23_dirt'; fxG.add(dirtIM);
    FX.dirt = (p, age, k = 0, o = {}) => { if (age < 0 || age > 1.6) return; const R0 = o.r ?? 0.95;
      for (let j = 0; j < NDi; j++) { const a = (j / NDi) * 2 * PI + hash(j, k + 20) * 0.5, vo = (o.out ?? 1.6) * (0.8 + 0.8 * hash(j + 31, k)), vu = (o.up ?? 3.6) * (0.55 + 0.6 * hash(j + 47, k)), t = age;
        const r = R0 + vo * t, yb = p.y + 0.05 + vu * t - 4.9 * t * t, inHole = r < (o.hole ?? 1.15), y = inHole ? yb : Math.max(p.y + 0.04, yb), tl = (vu + Math.sqrt(vu * vu + 0.4)) / 9.8, f = inHole ? (yb > p.y - 1.5 ? 1 : 0) : (t < tl ? 1 : Math.max(0, 1 - (t - tl) / 0.5));   // (a clod still over the hole when it comes down falls back in)
        const sc = (0.6 + 0.9 * hash(j + 61, k)) * f;
        _m.compose(_s.set(p.x + Math.cos(a) * r, y, p.z + Math.sin(a) * r), _q.setFromEuler(new THREE.Euler(t * 9 + j, j * 1.3, t * 5)), v3(sc, sc * 0.8, sc)); dirtIM.setMatrixAt(k * NDi + j, _m); }
      dirtIM.instanceMatrix.needsUpdate = true; };
    // PEBBLES: the cobble TREMBLE (20): grit chips hopping on the cobbles round c (pure in t)
    const NP = 40, pebIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.045, 0), M(0x8a7e70), NP); pebIM.frustumCulled = false; pebIM.castShadow = true; pebIM.name = 'fx23_pebbles'; fxG.add(pebIM);
    FX.pebbles = (c, t, amp = 1) => { for (let j = 0; j < NP; j++) { const a = hash(j, 3) * 2 * PI, r = 0.25 + 1.6 * Math.sqrt(hash(j, 4)), f = 7 + 6 * hash(j, 5), ph = hash(j, 6) * 6.28;
        const hop = amp * 0.07 * Math.max(0, Math.sin(t * f + ph)) ** 2 * (0.5 + hash(j, 8)), jit = amp * 0.01 * Math.sin(t * 23 + j);
        _m.compose(_s.set(c.x + Math.cos(a) * r + jit, c.y + 0.045 + hop, c.z + Math.sin(a) * r), _q.setFromEuler(new THREE.Euler(t * f * 0.7 * amp + j, j, 0)), v3(1, 1, 1).multiplyScalar(0.7 + 0.8 * hash(j, 9))); pebIM.setMatrixAt(j, _m); }
      pebIM.instanceMatrix.needsUpdate = true; };
    // SOUND WAVES (6): rings flowing along curves from all over town UP to the tower top; each ring faces along its curve
    const sources = [[-20, 2, 60], [18, 2, 70], [-14, 2, 100], [16, 2, 112], [-26, 6, -28], [26, 6, -20], [-4, 2, 40], [6, 2, 90], [-32, 4, 20], [32, 4, 30]];
    const top = tn(0, L.towerTop[1] + 3.5, -42), curves = sources.map(([x, y, z]) => { const a = tn(x, y + (z < 0 ? HS : 0), z); const mid = a.clone().lerp(top, 0.5); mid.y += 8; return new THREE.QuadraticBezierCurve3(a, mid, top); });
    const NR = 7, waveM = new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.9, toneMapped: false, fog: false, side: THREE.DoubleSide, depthWrite: false });
    const waveIM = new THREE.InstancedMesh(new THREE.TorusGeometry(1.5, 0.14, 6, 32, PI * 1.25).rotateZ(-PI * 0.12), waveM, NR * curves.length); waveIM.frustumCulled = false; waveIM.name = 'fx23_waves'; fxG.add(waveIM);
    FX.waves = (t, amp = 1) => { let i = 0; for (const [ci, cv] of curves.entries()) for (let j = 0; j < NR; j++) { const u = ((t * 0.32 + j / NR + ci * 0.137) % 1 + 1) % 1;
        const p = cv.getPoint(u), tg = cv.getTangent(u), s = amp * (1.4 - 0.9 * u) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 10);
        _q.setFromUnitVectors(v3(0, 0, 1), tg); _m.compose(p, _q, v3(s, s, s)); waveIM.setMatrixAt(i++, _m); }
      waveIM.instanceMatrix.needsUpdate = true; };
    FX.reset = () => { hideAll(sparkIM); hideAll(dustIM); hideAll(pebIM); hideAll(waveIM); hideAll(dirtIM); };
    FX.reset(); RESET.push(FX.reset);
  }

  // ================================================================================================ WARM WINDOWS by look (a proxy in E.windowMats:
  // look() calls setWindows(k) on every frame's look, AFTER curLookName is set: the proxy lights the street by GLOW23[look])
  const applyGlow = name => { const k = GLOW23[name] ?? 0;
    for (const m of T23.winMats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set(0xffc27a); m.emissiveIntensity = 1.1 * k; }
    for (const m of T23.paneMats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set(0xffb468); m.emissiveIntensity = 0.32 * k; }
    for (const m of T23.roomMats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set(0xffb070); m.emissiveIntensity = 0.22 * k; }
    for (const m of T23.lampMats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set(0xffd08a); m.emissiveIntensity = 1.6 * k; }
    for (const m of T23.glassMats || []) m.emissiveIntensity = 0.15 + 0.85 * k;
    if (T23.shopMat) T23.shopMat.emissiveIntensity = 0.35 + 0.55 * k; };
  if (E.windowMats) E.windowMats.push({ emissive: { set() {} }, set emissiveIntensity(v) { applyGlow(E.curLookName); }, get emissiveIntensity() { return 0; } });
  SET.frame23 = name => applyGlow(name || E.curLookName);   // (kept from town23: an explicit call is harmless)
  applyGlow('fdusk');

  // ================================================================================================ PER-FRAME DEFAULTS
  SET.worldReset23 = () => { SET.banner23 && SET.banner23(0); for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
    for (const z of L.covers) SET.cover23(z, 0); for (const f of RESET) f(); };
  { const prev = SET.qaReset22; SET.qaReset22 = (...a) => { if (prev) prev(...a); SET.worldReset23(); }; }
  if (SET.groundSafe22) SET.groundSafe22(T23.floors.filter(f => /grass|cobble|walk|lane|circle/.test(f.name)), []);
  if (SET.desatWorld) { const skip = new Set(E.world.children.filter(c => c !== ROOT)); SET.desatWorld(skip); }
  SET.worldReset23();
  return T23;
}
