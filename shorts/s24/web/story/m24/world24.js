// s24 "Get To The Bank" - THE WORLD + PROPS (web/story/m24/world24.js, world part). Supersedes the design block-in
// (m24/town24.js: SAME LAYOUT24, same coordinates, same SET.* names for everything it had) and adds the finished sets, the modelled
// props (src/models/t24_world.py -> assets/t24_*.glb), the effects and the looks. It does NOT build THE RAM (m24/ram24.js: creature
// part) or dress the cast (cast part).
//
// WIRING (acts / sets part): `import { world24 } from './m24/world24.js'; const W = world24(E);` once (after the cast), then build the
// Ram. world24 hides the setup STUB set (the stub_* meshes + groups), wraps SET.qaReset22 so its per-frame defaults
// (SET.worldReset24) run every frame BEFORE the shot, and installs the looks into E.LOOKS (looks24). Set sheet: web/test/world24.js.
//
// FRAME: town-local coords round T0 = world (0, 0, -4000); SET.tn(x, y, z) -> world v3. x EAST, y up, z SOUTH (= DOWNHILL).
//   GROUND h(z) = SET.gh24(z): 12.0 at the MOUNTAIN GATE (z <= 4), one constant grade (8.45 %) down to 0 at z 146, flat beyond
//   (the bank plaza). MAIN STREET is ruler-straight along the z axis: road x -6..6 (cobbles), walks x +-6..+-9.6 (+0.15).
//   MOUNTAIN GATE   wall across z 0 (x -70..70, 9 m above h), towers at x +-9.5, a wooden double gate x -7..7, 10.5 m tall; leaves
//                   hinge at x +-7 and burst open SOUTH (into town). Behind it the zig-zag DIRT PATH climbs the MOUNTAIN.
//   SHOPS (fronts on x +-9.6, 12 m deep, two storeys + parapet). WEST row (fronts face east), from the top: LIBRARY z 10..30
//                   (big window + reading nook), HATS, BARBER z 42..54 (spinning pole at the door), TOYS, BAKERY z 66..78 (bread in
//                   the window), GROCER, POST OFFICE, CAFE, TAILOR, BOOKS. EAST row: INN .. BANK ST. The crushed ICE-CREAM TRUCK at
//                   the east kerb, centre (4.1, h, 100), nose south.
//   PLAZA           z 140..171 flat, x -22..22, cobbles; the banner GET TO THE BANK at z 170.2 (y 8.9, centre x 2.2).
//   THE BANK        faces NORTH straight up the street: front wall z 176 (x -9..9), four steps z 171..176 (rise 0.3, platform y
//                   1.2), columns x +-4.6 / +-8.1 at z 174.6, BANK on the entablature. TWO REAL BARRED WINDOWS (x +-6.35: holes
//                   through the wall, glass, iron bars, an inside sill; Dad stands behind the west one for 9: SET.MAP.BankWin24).
//                   THE ROUND STEEL DOOR centre (0, 4.3, 176), r 3.0, hinge EAST edge; THE AWNING (hinge y 8.6, rope latch on the
//                   west inner column); THE ALLEY east x 9.2..13.2 with the modelled FLAT BOX PILE (t24_boxes, top = a floor).
//   TOWN SIGN (37)  (-13.2, 0, 166.5), facing north: "NOBODY POLISHES / THE BANK DOOR" (SET.townSign24(1)).
//   THE LEDGE (35)  t24_ledge (plain granite shelf + cliff + boulders + grass) on the mountain at LAYOUT24.ledge, top = a floor.
//
// API (pure functions of their arguments; SET.worldReset24() puts the defaults back every frame):
//   SET.door24(o)            o.open 0..1, o.wheel (rad), o.refl / warp / blur / con / shade (the mirror; wides before 26: the
//                            defaults = a dark warped shape only), o.paint 0..1 (dull brown all over) or o.band 0..1 (36: brown
//                            painted from the top down to that fraction, a wet edge), o.dent 0..1 (the NEW dent of shot 0 / 34: 0 =
//                            not there yet), o.glint 0..1 (a moving highlight: ONLY from 26), o.shake (m: the BOOM shudder offset).
//   SET.boom24(age)          the BOOM as a function of the age (s) since the hit: { shake (m), dent 0..1 } -> pass into door24.
//   SET.awning24(k, o)       0 propped .. 1 down flat; SET.awningDrop24(age) -> { k, bounce } (the THWUMP drop + settle, 0.4 s).
//   SET.gate24(k) / SET.gateBurst24(age)   the gate leaves (0 shut .. 1 burst open) / the whole burst: leaves + the flying bar +
//                            splinters + the dust burst, from the age since the hit (pure).
//   SET.truck24(o)           o.crush 0..1 (0 = the SHINY pre-crush truck of 28), o.mirror (the chrome panel becomes a mirror: the
//                            Ram's reflection in its side), o.k (crunch progress). T24.truck.crush(k) as before.
//   SET.prop24(name, o)      a prop this frame: o = { p (world v3), ry, rx, rz, s, visible (default true), parent }. Names:
//                            bagA (banana), bagB, banana, peel, rag, keys, budL, budR, roller, tray, book (Mia's red book),
//                            orange0..6, baguette. Returns the Object3D. SET.grip24(name) = its grip point (world).
//   SET.bookFlat24(k)        the red book stomped flat (k 0..1, eased by the caller over >= 0.25 s).
//   SET.libBooks24(age)      the library books falling off the shelves (15), pure in age (s since 'jumps').
//   SET.fx24.sparks(p, age, k) / dust(p, age, k, s) / pebbles(c, t, amp, r) / splinters(p, age) / ring(p, age)   (as fx23)
//   SET.rumble24(t, amp)     a deterministic camera shake offset (v3, metres) for the mountain rumble (the act adds it to P).
//   SET.barber24(t)          the barber pole stripes spin (the reset spins it by E.T by default).
//   SET.townSign24(k), SET.frame24(look) (kept), SET.chargeLine24(k) (29: the faint chalk line of the top-down diagram, off).
//   LOOKS (looks24, in E.LOOKS, the same objects sets.js uses): fdusk (orange + purple dusk sky 'dusk24' over the mountain, windows
//   lit), fnight (8, 28: moonlit, windows bright), fday (35, 36: daylight).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const T24_OWN = ['st_lamp_classic', 't21_barber_pole', 'in_bookshelf_full', 'in_rug', 'in_lamp_table', 'in_plant_pot', 'gd_pillow',
  't14_prop_boule', 't14_prop_baguette', 't22_bread', 't14_prop_bread_rack', 't14_mtn_ledge', 't14_mtn_rocks', 'nt_pine_tall', 'nt_bush_round', 'nt_oak2',
  'st_bench_park', 't21_book_red', 't21_book_yellow', 't19_armchair', 'st_trashcan', 'st_planter', 't18_grocery', 't19_bus', 't18_orange',
  't17_house_a', 't17_house_b', 't17_house_c', 't17_house_d', 'st_postbox', 'st_hydrant',
  't24_ledge', 't24_grocery', 't24_bag2', 't24_banana', 't24_banana_peel', 't24_rag', 't24_keys', 't24_earbuds', 't24_roller', 't24_tray', 't24_boxes', 't24_truck'];
const LOADED = {};
await Promise.all(T24_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('world24: no ' + n); } }));

export const LAYOUT24 = {
  T0: [0, 0, -4000], HG: 12.0, ramp: [4, 146],
  road: [-6, 6], walk: 9.5, front: 9.6, depth: 12,
  gate: { z: 0, open: [-7, 7], h: 10.5, towerX: 9.5, wallH: 9 },
  shopsW: [[10, 30, 'library', 'LIBRARY'], [30, 42, 'shop', 'HATS'], [42, 54, 'barber', 'BARBER'], [54, 66, 'shop', 'TOYS'], [66, 78, 'bakery', 'BAKERY'],
    [78, 90, 'shop', 'GROCER'], [90, 102, 'shop', 'POST OFFICE'], [102, 114, 'shop', 'CAFE'], [114, 126, 'shop', 'TAILOR'], [126, 140, 'shop', 'BOOKS']],
  shopsE: [[10, 22, 'shop', 'INN'], [22, 34, 'shop', 'FLOWERS'], [34, 46, 'shop', 'CLOCKS'], [46, 58, 'shop', 'SHOES'], [58, 70, 'shop', 'HARDWARE'],
    [70, 82, 'shop', 'CANDY'], [82, 94, 'shop', 'FABRIC'], [94, 106, 'shop', 'BOOTS'], [106, 118, 'shop', 'MARKET'], [118, 130, 'shop', 'HOTEL'], [130, 140, 'shop', 'BANK ST']],
  truck: { p: [4.1, 0, 100], ry: 0 },
  plaza: { z: [140, 171], x: [-22, 22] }, banner: { z: 170.2, y: 8.9, poleX: 5.6, cx: 2.2 },
  bank: { front: 176, w: 9, back: 194, steps: [171, 176], rise: 0.3, platY: 1.2, colX: [-8.1, -4.6, 4.6, 8.1], colZ: 174.6, entab: [11.2, 12.6] },
  door: { c: [0, 4.3, 176], r: 3.0, thick: 0.6, hingeX: 3.0 },
  awning: { hingeY: 8.6, z: 175.7, w: 7.2, len: 7.35, prop: 2.094, latch: [-4.6, 3.9, 174.0] },
  alley: { x: [9.2, 13.2], boxes: [11.2, 0, 173.8] },
  townSign: [-13.2, 0, 166.5],
  mountain: { c: [0, 0, -300], r: 300, peak: 360 },
  ledge: [26, 0, -150],
  library: { win: [-9.6, 0, 20], seat: [-10.35, 0, 20] },
  ram: { length: 14.2, shoulder: 6.3, headTop: 8.9, width: 5.2 },
};
const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const clamp01 = x => Math.min(1, Math.max(0, x));
// Main Street ground: one constant grade from the gate to the plaza (ruler-straight from above, a straight line in profile)
export const gh24 = z => LAYOUT24.HG * (1 - clamp01((z - LAYOUT24.ramp[0]) / (LAYOUT24.ramp[1] - LAYOUT24.ramp[0])));
// the mountain surface (north of the gate wall): rises from the gate ground (12) to the peak; smooth noise bumps for the rock face
export const mtnH = (x, z) => { const M = LAYOUT24.mountain, dx = x - M.c[0], dz = (z - M.c[2]) * 1.15, r = Math.hypot(dx, dz) / M.r;
  const base = M.peak * Math.pow(Math.max(0, 1 - r), 1.35);
  const n = 6 * Math.sin(x * 0.07 + z * 0.05) + 4 * Math.sin(x * 0.13 - z * 0.11 + 1.3) + 2.5 * Math.sin(x * 0.29 + z * 0.23);
  return LAYOUT24.HG + base + n * clamp01(r < 1 ? (1 - r) * 3 : 0); };

// ===================================================================================================== LOOKS (world part)
// r8 fields (sets.js WARM / DAY / NIGHT): exp, hemi, sun [colour, intensity, dir toward the light], fog, env, grade. The objects are
// mutated IN PLACE (sets.js keeps them in its MINE set, so the env fill applies). Dusk / night mean luma >= 60 with faces lit; day >= 80.
export function looks24(E) {
  const { v3, LOOKS, SKIES, paintSky } = E;
  const dir = a => (a.isVector3 ? a.clone() : Array.isArray(a) ? v3(a[0], a[1], a[2]) : v3(a.x, a.y, a.z)).normalize();
  // the sun just down in the WEST-north-west, to the left of the mountain as you look up Main Street: a hot orange band low in the
  // west, coral + mauve above, deep purple overhead, purple clouds with orange rims (SCRIPT: an orange-purple dusk over the mountain)
  const DUSK = [-0.8, 0.16, -0.58];
  const GRAD = [[0, '#221c52'], [0.3, '#3e2f7e'], [0.55, '#76479a'], [0.75, '#c05a8c'], [0.88, '#f2785e'], [0.96, '#ffa05a'], [1, '#ffc272']];
  if (SKIES && paintSky && !SKIES.dusk24) {
    SKIES.dusk24 = paintSky({ seed: 241, sunAt: v3(...DUSK).multiplyScalar(60), below: '#9a7890', haze: 'rgba(255,140,96,0.8)', grad: GRAD,
      glow: [[720, 'rgba(255,112,80,0.45)'], [250, 'rgba(255,164,96,0.62)'], [60, 'rgba(255,216,150,0.85)']],
      clouds: { n: 40, shade: 'rgba(72,46,98,0.92)', body: 'rgba(152,98,152,0.9)', rim: 'rgba(255,152,96,0.95)', pow: 1.3 },
      cirrus: [30, 'rgba(0,0,0,0)'], hills: [['rgba(76,50,88,0.72)', 26, 22, 3], ['rgba(42,28,56,0.9)', 15, 12, 7]] });
  }
  // (world24) DAY: the engine's day sky with the ground half painted the FOG colour: the camera's far plane is 900 m, so from the ledge
  // (35, 130 m up) the meadow's clipped edge meets the sky; fog fully closed at 900 m + below = fog colour makes that seam invisible
  const DAYSUN = [-0.3, 0.78, 0.55], DAYFOG = '#d4e0ea';
  if (SKIES && paintSky && !SKIES.day24) SKIES.day24 = paintSky({ seed: 11, sunAt: v3(...DAYSUN).normalize().multiplyScalar(60), below: DAYFOG, haze: 'rgba(236,232,224,0.85)',
    grad: [[0, '#1f5bbd'], [0.5, '#3f83d8'], [0.8, '#64a2e4'], [0.92, '#a9c8e4'], [0.975, '#d8e2ea'], [1, DAYFOG]],
    glow: [[620, 'rgba(255,236,200,0.35)'], [210, 'rgba(255,240,210,0.6)'], [46, 'rgba(255,250,232,1)'], [26, 'rgba(255,255,250,1)']],
    clouds: { n: 34, shade: 'rgba(150,164,190,0.95)', body: 'rgba(255,252,248,0.98)', rim: 'rgba(255,240,214,1)' },
    cirrus: [26, 'rgba(255,246,236,0.35)'],
    hills: [['rgba(150,150,150,0.0)', 1, 64, 1], ['rgba(150,170,178,0.55)', 26, 22, 3], ['rgba(120,146,140,0.7)', 15, 12, 7]] });
  // the equirect sky pinches high clouds into rings at the zenith: repaint the top band with the plain gradient (as world23)
  const cleanTop = (tx, grad) => { if (!tx || !tx.image || tx.userData?.clean24) return; const c = tx.image, g = c.getContext && c.getContext('2d'); if (!g) return;
    const W = c.width, HZ = c.height / 2, band = HZ * 0.68, o = document.createElement('canvas'); o.width = W; o.height = Math.ceil(band); const og = o.getContext('2d');
    const gr = og.createLinearGradient(0, 0, 0, HZ); grad.forEach(([q, col]) => gr.addColorStop(q, col)); og.fillStyle = gr; og.fillRect(0, 0, W, band);
    og.globalCompositeOperation = 'destination-in'; const m = og.createLinearGradient(0, 0, 0, band); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.62, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    og.fillStyle = m; og.fillRect(0, 0, W, band); g.drawImage(o, 0, 0); tx.needsUpdate = true; tx.userData = { ...(tx.userData || {}), clean24: 1 }; };
  if (SKIES) cleanTop(SKIES.dusk24, GRAD);
  const set = (name, o) => { const L = LOOKS[name] || (LOOKS[name] = {}); Object.assign(L, o); if (L.sun) L.sun[2] = dir(L.sun[2]); return L; };
  // DUSK: purple sky fill from above, a low warm key from the west-north-west (rims + one cheek, the long Ram shadow down the street),
  // the lit shop windows do the rest
  set('fdusk', { sky: SKIES && SKIES.dusk24 ? 'dusk24' : 'dusk', exp: 1.2, fog: [0x9a7890, 150, 900], sun: [0xffa47c, 2.7, DUSK],
    hemi: [0xbcb6ec, 0x705c66, 1.42], env: [0xaaa8e0, 0xe0a090, 0x5e4c58, 0.66], sat: 1.04, con: 1.0, bri: 1.05 });
  // NIGHT (8 "until dark", the 28 flash): moonlight from the south-east, the bank's windows + lamps warm
  set('fnight', { sky: 'night', exp: 1.5, fog: [0x1c2840, 150, 900], sun: [0xc4d4f4, 3.2, [0.35, 0.8, 0.5]], hemi: [0x9cb0d8, 0x3e4458, 1.5],
    env: [0x8a9cc4, 0x50607e, 0x24283a, 0.7], sat: 0.98, con: 1.0, bri: 1.06 });
  // DAY (35 the ledge, 36 the painting): high clear sun from the south-west (faces toward the town lit), cool sky fill
  set('fday', { sky: SKIES && SKIES.day24 ? 'day24' : 'day', exp: 1.08, fog: [0xd4e0ea, 160, 900], sun: [0xfff1dc, 3.1, DAYSUN], hemi: [0xdfeaff, 0xa89c88, 1.15],
    env: [0xd8e6ff, 0xe6e0d6, 0x8a8478, 0.6], sat: 1.12, con: 1.0, bri: 1.04 });
  return LOOKS;
}

export function world24(E, opt = {}) {
  const { THREE, v3, PI, SET } = E;
  looks24(E);
  // the setup STUB set goes (its meshes are named stub_*; its groups sit round the origin): hidden, never rendered
  E.world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...E.world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar && !Object.values(E.CH || {}).some(ch => ch.g === c)) c.visible = false; } }
  const ROOT = new THREE.Group(); ROOT.name = 'world24'; E.world.add(ROOT); const world = ROOT;
  const L = LAYOUT24, T0 = v3(...L.T0);
  SET.MAP = SET.MAP || {}; SET.MAP.Town24 = T0;
  const tn = SET.tn = (x, y, z) => v3(T0.x + x, T0.y + y, T0.z + z);
  SET.gh24 = gh24; SET.mtnH24 = mtnH;
  const T24 = SET.T24 = { L, root: ROOT, floors: [], winMats: [], shops: {}, signs: [], props: {}, noRefl: [] };
  const HOME = [], RESET = [];
  const home = (o, vis) => { if (o) HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; };
  T24.put = (...a) => put(...a);
  const TL = new THREE.TextureLoader();
  const tex = (f, rx, ry) => { const t = TL.load(new URL(`../../../textures/${f}`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  let seed = 24; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const rb = (w, h, d, m, r = 0.05, seg = 2) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), m); o.castShadow = true; o.receiveShadow = true; return o; };
  const add = (o, p, parent = world) => { if (p) o.position.copy(p); parent.add(o); return o; };
  const floor = m => { T24.floors.push(m); if (SET.addFloor) SET.addFloor(m); return m; };
  const put = (name, p, ry = 0, s = 1, o = {}) => { const g = LOADED[name]; if (!g) return null; let ob = g.scene.clone(true);
    if (o.node) { const n = ob.getObjectByName(o.node); if (n) { n.parent.remove(n); n.position.set(0, 0, 0); ob = new THREE.Group().add(n); } }
    ob.position.copy(p); ob.rotation.y = ry; ob.scale.setScalar(s);
    ob.traverse(n => { if (!n.isMesh) return; n.castShadow = o.shadow ?? true; n.receiveShadow = true;
      if (o.recolor && o.recolor[n.material.name] !== undefined) { n.material = n.material.clone(); n.material.color.set(o.recolor[n.material.name]); } });
    (o.parent || world).add(ob); return ob; };
  const FONT = '"DejaVu Sans", "Liberation Sans", Arial, sans-serif';

  // ================================================================================================ textures drawn here
  const blocks = (base, mortar, seedS, rep, bw = 58, bh = 26) => ctex(256, 256, (g, w, h) => { g.fillStyle = mortar; g.fillRect(0, 0, w, h); let s = seedS; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const rows = Math.round(256 / (bh + 6)), cols = Math.round(256 / (bw + 6));
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const x = i * (256 / cols) + (j % 2) * (128 / cols) + 3, y = j * (256 / rows) + 3, c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.1);
      g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.roundRect(x, y, 256 / cols - 6, 256 / rows - 6, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x + 3, y + 2, 256 / cols - 12, 3);
      g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(x + 3, y + 256 / rows - 11, 256 / cols - 12, 3); } }, rep);
  const plaster = (base, seedS, rep) => ctex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); let s = seedS; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 900; k++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.045)'; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); }
    g.fillStyle = 'rgba(0,0,0,0.07)'; for (let j = 0; j < 8; j++) g.fillRect(0, j * 32 + 30, w, 2); }, rep);
  const wood = (base, seedS, rep, vertical = true) => ctex(256, 256, (g, w, h) => { let s = seedS; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 8; i++) { const c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.1); g.fillStyle = '#' + c.getHexString();
      if (vertical) g.fillRect(i * 32, 0, 32, h); else g.fillRect(0, i * 32, w, 32);
      g.fillStyle = 'rgba(0,0,0,0.35)'; if (vertical) g.fillRect(i * 32, 0, 3, h); else g.fillRect(0, i * 32, w, 3);
      for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(0,0,0,0.08)'; if (vertical) g.fillRect(i * 32 + 6 + r() * 22, 0, 1.5, h); else g.fillRect(0, i * 32 + 6 + r() * 22, w, 1.5); }
      g.fillStyle = 'rgba(40,20,10,0.5)'; g.beginPath(); g.ellipse((vertical ? i * 32 + 16 : r() * w), (vertical ? r() * h : i * 32 + 16), 3, 5, 0, 0, 2 * PI); g.fill(); } }, rep);
  const stripes = (a, b, n, rep) => ctex(256, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / n, 0, w / n + 1, h); }
    g.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < n; i++) g.fillRect(i * w / n, 0, 2, h); for (let k = 0; k < 220; k++) { g.fillStyle = 'rgba(0,0,0,0.04)'; g.fillRect(Math.random() * 0 + (k * 37) % w, (k * 13) % h, 3, 1); } }, rep);
  const rockTex = (a, b, seedS, rep) => ctex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); let s = seedS; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 70; k++) { const x = r() * w, y = r() * h, rw = 14 + r() * 40, rh = 8 + r() * 22; const c = new THREE.Color(r() > 0.5 ? a : b).offsetHSL(0, 0, (r() - 0.5) * 0.12);
      g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rw, y + rh * 0.2); g.lineTo(x + rw * 0.8, y + rh); g.lineTo(x - rw * 0.15, y + rh * 0.8); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + rw - 3, y + rh * 0.22); g.stroke(); } }, rep);
  const dirtTex = rep => ctex(256, 256, (g, w, h) => { g.fillStyle = '#9a7a58'; g.fillRect(0, 0, w, h); let s = 5; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 1400; k++) { g.fillStyle = r() > 0.5 ? 'rgba(70,48,30,0.25)' : 'rgba(210,180,140,0.22)'; const q = 1 + r() * 4; g.fillRect(r() * w, r() * h, q, q); }
    for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(120,110,100,0.8)'; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, 2 * PI); g.fill(); } }, rep);
  const signTex = (text, o = {}) => ctex(o.w || 1024, o.h || 192, (g, w, h) => {
    g.fillStyle = o.bg || '#2c3e5a'; g.fillRect(0, 0, w, h); g.strokeStyle = o.rim || '#e8d8a8'; g.lineWidth = Math.max(6, h * 0.05); g.strokeRect(g.lineWidth, g.lineWidth, w - 2 * g.lineWidth, h - 2 * g.lineWidth);
    if (o.grain) for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, i * h / 9, w, 3); }
    const lines = String(text).split('\n'); let fs = o.fs || h * 0.62 / lines.length; g.font = `bold ${fs}px ${FONT}`;
    for (const t of lines) { while (g.measureText(t).width > w * 0.9) { fs *= 0.94; g.font = `bold ${fs}px ${FONT}`; } }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((t, k) => { const y = h / 2 + (k - (lines.length - 1) / 2) * fs * 1.12;
      if (o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(t, w / 2 + fs * 0.04, y + fs * 0.05); }
      g.fillStyle = o.fg || '#f6e6b8'; g.fillText(t, w / 2, y); }); });

  // ================================================================================================ GROUND (all textured)
  const HG = L.HG;
  const cobble = (rx, ry) => M(0xffffff, { map: tex('cobble_col.jpg', rx, ry) });
  { // the town grass (behind the shop rows) follows h(z)
    const g = new THREE.PlaneGeometry(260, 230, 52, 92); g.rotateX(-PI / 2); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const z = P.getZ(i) + 105; P.setZ(i, z); P.setY(i, gh24(z) - 0.05); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M(0xd8e4c8, { map: tex('grass_col.jpg', 90, 80) })); m.position.copy(T0); m.receiveShadow = true; m.name = 'town24_grass'; world.add(m); floor(m);
    // MAIN STREET road (cobbles) + the two walks (+0.15), strips following h(z), z 0..146, then the flat plaza
    const strip = (name, x0, x1, z0, z1, dy, mat, nz = 80) => { const sg = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, nz); sg.rotateX(-PI / 2); const Q = sg.attributes.position;
      for (let i = 0; i < Q.count; i++) { const z = Q.getZ(i) + (z0 + z1) / 2; Q.setZ(i, z); Q.setX(i, Q.getX(i) + (x0 + x1) / 2); Q.setY(i, gh24(z) + dy); } sg.computeVertexNormals();
      const sm = new THREE.Mesh(sg, mat); sm.position.copy(T0); sm.receiveShadow = true; sm.name = name; world.add(sm); return floor(sm); };
    strip('town24_road', L.road[0], L.road[1], 0, 146.5, 0.02, cobble(5, 146 / 2.4));
    for (const sx of [-1, 1]) { strip('town24_walk' + sx, sx > 0 ? 6 : -9.6, sx > 0 ? 9.6 : -6, 0, 140, 0.15, M(0xc6bcb2, { map: tex('concrete_col.jpg', 1.4, 140 / 2.6) }));
      const kg = new THREE.PlaneGeometry(140, 0.13, 70, 1); const K = kg.attributes.position;
      for (let i = 0; i < K.count; i++) { const z = K.getX(i) + 70; K.setXYZ(i, 0, gh24(z) + 0.085 + K.getY(i), z); } kg.computeVertexNormals();
      const km = new THREE.Mesh(kg, M(0xb4b0a8, { map: tex('concrete_col.jpg', 50, 0.1), side: THREE.DoubleSide })); km.position.copy(tn(sx * 6.0, 0, 0)); km.name = 'town24_kerb'; world.add(km); }
    // the gate apron (flat y 12 for z -6..4) and the plaza (flat y 0)
    const pz = L.plaza, plz = new THREE.Mesh(new THREE.PlaneGeometry(pz.x[1] - pz.x[0], 40), cobble(18, 16.5)); plz.rotation.x = -PI / 2;
    plz.position.copy(tn(0, 0.025, 146 + 20)); plz.receiveShadow = true; plz.name = 'town24_plaza'; world.add(plz); floor(plz);
    // (world24) a granite sett band where the street meets the plaza (z 146): two courses of long dressed setts + a drain line, flat
    // (1 cm proud, polygon-offset): hides the road/plaza cobble seam + their overlap
    { const bm = M(0xffffff, { map: blocks('#a8a098', '#6e6860', 21, [9, 1]), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const band = new THREE.Mesh(new THREE.PlaneGeometry(pz.x[1] - pz.x[0], 1.1), bm); band.rotation.x = -PI / 2; band.position.copy(tn(0, 0.036, 146.2)); band.receiveShadow = true; band.name = 'town24_band'; world.add(band); floor(band);
      const dr = new THREE.Mesh(new THREE.PlaneGeometry(L.road[1] - L.road[0], 0.12), M(0x3a3632, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); dr.rotation.x = -PI / 2; dr.position.copy(tn(0, 0.037, 146.2)); dr.name = 'town24_drain'; world.add(dr); }
    const ap = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), cobble(7.5, 2)); ap.rotation.x = -PI / 2; ap.position.copy(tn(0, HG + 0.03, -2)); ap.name = 'town24_apron'; world.add(ap); floor(ap);
  }

  // ================================================================================================ THE MOUNTAIN + the zig-zag path
  { const Mt = L.mountain, N = 120, R = Mt.r * 1.25, g = new THREE.PlaneGeometry(2 * R, 2 * R, N, N); g.rotateX(-PI / 2); const P = g.attributes.position, col = [];
    const cGrass = new THREE.Color(0x6f8a56), cRock = new THREE.Color(0x8e7f78), cHigh = new THREE.Color(0xb8aab0), cSnow = new THREE.Color(0xf4f0f6), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) + Mt.c[0], z = P.getZ(i) + Mt.c[2]; P.setX(i, x); P.setZ(i, z);
      let y = mtnH(x, z); if (z > -2) y = Math.min(y, gh24(z) - 0.3 - (z - -2) * 0.5);   // never in front of the wall (the town side is the street)
      P.setY(i, y); const k = (y - HG) / Mt.peak;
      if (k < 0.12) c.copy(cGrass).lerp(cRock, k / 0.12); else if (k < 0.62) c.copy(cRock).lerp(cHigh, (k - 0.12) / 0.5); else c.copy(cHigh).lerp(cSnow, Math.min(1, (k - 0.62) / 0.12));
      col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    // (world24) a mountain-rock texture that holds up close (35: the ledge): mottled granite (soft overlapping blotches at three
    // scales), grit, hairline cracks, lichen + grass flecks; tiled every ~3 m
    const mtnTex = ctex(512, 512, (g, w, h) => { g.fillStyle = '#968c84'; g.fillRect(0, 0, w, h); let s0 = 11; const r = () => (s0 = (s0 * 9301 + 49297) % 233280) / 233280;
      const blot = (n, rmin, rmax, cols, al) => { for (let k = 0; k < n; k++) { const x = r() * w, y = r() * h, rr = rmin + r() * (rmax - rmin), c = cols[Math.floor(r() * cols.length)];
        for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rr); gr.addColorStop(0, `rgba(${c},${al})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + ox - rr, y + oy - rr, 2 * rr, 2 * rr); } } };
      blot(40, 60, 140, ['120,110,104', '170,160,150', '140,128,118'], 0.45); blot(160, 14, 40, ['110,100,94', '180,170,160', '150,138,126', '96,104,82'], 0.4);
      for (let k = 0; k < 6000; k++) { const v = r(); g.fillStyle = v > 0.5 ? 'rgba(60,54,50,0.35)' : 'rgba(225,215,205,0.3)'; const q = 1 + r() * 2.2; g.fillRect(r() * w, r() * h, q, q); }
      g.lineCap = 'round'; for (let k = 0; k < 46; k++) { let x = r() * w, y = r() * h; g.strokeStyle = 'rgba(50,44,40,0.5)'; g.lineWidth = 1 + r() * 1.4; g.beginPath(); g.moveTo(x, y);
        for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 40; y += (r() - 0.3) * 26; g.lineTo(x, y); } g.stroke(); }
      for (let k = 0; k < 220; k++) { g.fillStyle = r() > 0.4 ? 'rgba(110,130,70,0.55)' : 'rgba(190,190,120,0.5)'; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 5, 1 + r() * 3, r() * 3, 0, 2 * PI); g.fill(); } }, [2 * R / 3.2, 2 * R / 3.2]);
    const m = new THREE.Mesh(g, M(0xffffff, { vertexColors: true, map: mtnTex })); m.position.copy(T0); m.receiveShadow = true; m.castShadow = false; m.name = 'town24_mountain'; world.add(m); floor(m);
    T24.mountain = m;
    // the dirt path: a ribbon on the surface, zig-zagging up from the gate
    const pts = [[0, 0], [0, -14], [38, -40], [-30, -70], [40, -104], [-26, -140], [30, -172], [-18, -206], [16, -236], [0, -262]];
    const path = []; for (let k = 0; k < pts.length - 1; k++) { const [x0, z0] = pts[k], [x1, z1] = pts[k + 1]; const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2);
      for (let j = 0; j < n; j++) { const u = j / n; path.push([x0 + (x1 - x0) * u, z0 + (z1 - z0) * u]); } } path.push(pts[pts.length - 1]);
    T24.path = path;
    const pv = [], pu = [], pi = [], W2 = 2.4; let acc = 0;
    for (let k = 0; k < path.length; k++) { const a = path[Math.max(0, k - 1)], b = path[Math.min(path.length - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      const [x, z] = path[k]; if (k) acc += Math.hypot(x - path[k - 1][0], z - path[k - 1][1]);
      for (const s of [-1, 1]) { const px = x + nx * W2 * s, pz = z + nz * W2 * s; pv.push(px, (z > -3 ? HG + 0.04 : mtnH(px, pz) + 0.12), pz); pu.push(s > 0 ? 1 : 0, acc / 5); }
      if (k) { const q = 2 * k; pi.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pv, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(pu, 2)); pg.setIndex(pi); pg.computeVertexNormals();
    const pm = new THREE.Mesh(pg, M(0xffffff, { map: dirtTex(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide })); pm.position.copy(T0); pm.receiveShadow = true; pm.name = 'town24_path'; world.add(pm); floor(pm);
    // pines + boulders scattered on the lower slopes (never on the path)
    const nearPath = (x, z) => path.some(([px, pz]) => Math.hypot(px - x, pz - z) < 6) || Math.hypot(x - L.ledge[0], z - L.ledge[2]) < 16;   // (world24) + the ledge
    for (let k = 0; k < 90; k++) { const x = (rnd() - 0.5) * 300, z = -12 - rnd() * 200; if (nearPath(x, z) || Math.abs(x) < 12 && z > -20) continue; const y = mtnH(x, z); if (y - HG > 140) continue;
      if (rnd() < 0.6) put('nt_pine_tall', tn(x, y - 0.3, z), rnd() * 6, 1.2 + rnd() * 1.2); else put('t14_mtn_rocks', tn(x, y - 0.4, z), rnd() * 6, 2.0 + rnd() * 3.0, { node: ['rock_a', 'rock_b', 'rock_c', 'rock_d', 'rock_e', 'rock_f', 'rock_g', 'crag_a', 'crag_b', 'crag_c'][k % 10] }); }
    // far ranges (dusk silhouettes)
    for (let k = 0; k < 9; k++) { const a = -1.3 + k * 0.33, r = 760 + 60 * Math.sin(k * 2.1), h = 160 + 70 * Math.sin(k * 1.7 + 1);
      const m2 = new THREE.Mesh(new THREE.ConeGeometry(220, h, 7), M(0x7a7088, { flatShading: true })); m2.position.copy(tn(Math.sin(a) * r, h / 2 - 5, -200 - Math.cos(a) * r)); m2.rotation.y = k; m2.name = 'town24_far'; world.add(m2); }
    // low hills round the town (south / sides)
    for (let k = 0; k < 10; k++) { const a = PI * 0.25 + k / 10 * PI * 1.5, r = 520;
      const m2 = new THREE.Mesh(new THREE.SphereGeometry(130, 18, 8, 0, 2 * PI, 0, PI / 2), M(0x56704c, { map: tex('grass_col.jpg', 18, 6) }));
      m2.scale.set(1.4, 0.32, 0.7); m2.position.copy(tn(Math.sin(a) * r, -2, 90 + Math.cos(a) * r)); m2.rotation.y = a; world.add(m2); }
    // (world24) THE COUNTRYSIDE round the town (seen from the ledge, 35, and in every high wide): a big textured meadow (gentle swells,
    // field patches by vertex colour) + forest clumps of instanced pines + oaks, deterministic, clear of the town and the mountain
    { const R = 1150, g = new THREE.CircleGeometry(R, 120, 0, 2 * PI); g.rotateX(-PI / 2); const P = g.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color();
      const sw = (x, z) => 3.0 * Math.sin(x * 0.011 + 1.3) * Math.sin(z * 0.009 + 0.4) + 1.6 * Math.sin(x * 0.023 - z * 0.017);
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) + 60, d = Math.max(Math.abs(x) - 125, z - 220, -12 - z > 0 ? 0 : -1e9); P.setZ(i, z);
        const far = Math.min(1, Math.max(0, (Math.hypot(x, z - 60) - 150) / 120)); P.setY(i, -0.7 + far * sw(x, z));
        const f = Math.floor(x / 90 + 50) * 7 + Math.floor(z / 70 + 50) * 13, k = (Math.sin(f * 12.9898) * 43758.5) % 1; const kk = Math.abs(k);
        c.setHex(kk < 0.18 ? 0xc8c27a : kk < 0.32 ? 0x8fa860 : kk < 0.4 ? 0x9a8a62 : 0xb6c89a); c.lerp(new THREE.Color(0xb6c89a), 1 - far); col.set([c.r, c.g, c.b], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
      const mm = new THREE.Mesh(g, M(0xffffff, { map: tex('grass_col.jpg', 230, 230), vertexColors: true })); mm.position.copy(T0); mm.receiveShadow = true; mm.name = 'Meadow24'; world.add(mm);
      // forests: N clumps of 30 trees (cone pines + round oaks), avoiding the town rectangle and the mountain
      const pineG = new THREE.ConeGeometry(2.6, 9, 7).translate(0, 6.5, 0), trunkG = new THREE.CylinderGeometry(0.35, 0.45, 2.4, 6).translate(0, 1.2, 0), oakG = new THREE.IcosahedronGeometry(3.4, 1).translate(0, 5.2, 0);
      const pineM = M(0x3e6a44, { flatShading: true }), oakM = M(0x5c7e3e, { flatShading: true }), trM = M(0x5a4332);
      const N = 1400, pi = new THREE.InstancedMesh(pineG, pineM, N), oi = new THREE.InstancedMesh(oakG, oakM, N), ti = new THREE.InstancedMesh(trunkG, trM, 2 * N);
      const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let np = 0, no = 0, nt = 0;
      for (let cI = 0; cI < 70 && (np < N - 30 && no < N - 30); cI++) { const a = h(cI, 1) * 2 * PI, r = 170 + 700 * Math.sqrt(h(cI, 2)), cx = Math.sin(a) * r, cz = 60 + Math.cos(a) * r;
        for (let j = 0; j < 30; j++) { const x = cx + (h(cI, j + 3) - 0.5) * 70, z = cz + (h(j, cI + 7) - 0.5) * 60;
          if (Math.abs(x) < 140 && z > -30 && z < 240) continue; if (mtnH(x, z) > 0.5 || Math.hypot(x - LAYOUT24.mountain.c[0], (z - LAYOUT24.mountain.c[2]) * 1.15) < LAYOUT24.mountain.r * 1.05) continue;
          const far = Math.min(1, Math.max(0, (Math.hypot(x, z - 60) - 150) / 120)), y = -0.7 + far * (3.0 * Math.sin(x * 0.011 + 1.3) * Math.sin(z * 0.009 + 0.4) + 1.6 * Math.sin(x * 0.023 - z * 0.017)) - 0.2;
          const s0 = 0.8 + 0.7 * h(j, cI); q.setFromAxisAngle(v3(0, 1, 0), h(j + 9, cI) * 6.28); m4.compose(tn(x, y, z), q, v3(s0, s0 * (0.9 + 0.4 * h(j, cI + 3)), s0));
          if (h(j + 5, cI) < 0.65) pi.setMatrixAt(np++, m4); else oi.setMatrixAt(no++, m4); ti.setMatrixAt(nt++, m4); } }
      pi.count = np; oi.count = no; ti.count = nt; for (const im of [pi, oi, ti]) { im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.name = 'Forest24'; world.add(im); }
    }
  }

  // ================================================================================================ THE MOUNTAIN GATE
  { const G = L.gate, gy = HG, wallM = M(0xffffff, { map: blocks('#8c8278', '#5a524a', 7, [8, 2]) }), capM = M(0xffffff, { map: blocks('#9c9288', '#6a6258', 9, [8, 1]) });
    const grp = new THREE.Group(); grp.name = 'Gate24'; grp.position.copy(tn(0, gy, G.z)); world.add(grp); T24.gate = grp;
    for (const sx of [-1, 1]) { // wall runs from the towers out to x +-70, crenellated; towers either side of the opening
      const wl = rb(58, G.wallH, 3.0, wallM, 0.1); wl.position.set(sx * (G.towerX + 2.4 + 29), G.wallH / 2 - 0.5, 0); grp.add(wl);
      for (let k = 0; k < 14; k++) { const c = rb(2.0, 1.2, 3.2, capM, 0.08); c.position.set(sx * (G.towerX + 4 + k * 4.1), G.wallH - 0.5 + 0.6, 0); grp.add(c); }
      const tw = rb(5.4, 15, 5.4, wallM, 0.12); tw.position.set(sx * G.towerX, 7.0, 0); grp.add(tw);
      for (let k = 0; k < 4; k++) { const c = rb(1.4, 1.4, 1.4, capM, 0.08); const a = k * PI / 2; c.position.set(sx * G.towerX + 2.0 * Math.cos(a) * 1.0, 15.0, 2.0 * Math.sin(a)); grp.add(c); }
      const cap = rb(6.0, 0.6, 6.0, capM, 0.1); cap.position.set(sx * G.towerX, 14.5, 0); grp.add(cap);
      // a lantern bracket on each tower (town side)
      put('st_lamp_classic', v3(sx * (G.towerX + 3.8), 0, 3.4), 0, 1.1, { parent: grp }); }   // (world24) outside the leaves' swing
    // the lintel beam over the opening
    const lint = rb(15.5, 1.4, 3.4, M(0xffffff, { map: wood('#6a4a30', 3, [4, 1], false) }), 0.1); lint.position.set(0, G.h + 0.7, 0); grp.add(lint);
    const lsign = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.0), M(0xffffff, { map: signTex('MOUNTAIN GATE', { bg: '#5a3c26', fg: '#f2dca8', w: 1024, h: 120, grain: true }) })); lsign.position.set(0, G.h + 0.7, 1.72); grp.add(lsign); (T24.noRefl = T24.noRefl || []).push(lsign);
    // the two leaves: planks + iron straps + studs + a big crossbar bracket; each hinges at its outer edge (x +-7) and swings SOUTH
    const plankM = M(0xffffff, { map: wood('#7a5636', 11, [2, 1]) }), ironM = M(0x2e2c2c, { roughness: 0.55, metalness: 0.6 });
    T24.leaves = [];
    for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 7.0, 0, 0.9); grp.add(piv); piv.name = 'GateLeaf' + (sx < 0 ? 'W' : 'E');
      const leaf = rb(7.0, G.h, 0.5, plankM, 0.06); leaf.position.set(-sx * 3.5, G.h / 2, 0); piv.add(leaf);
      for (const y of [1.6, 5.2, 8.8]) { const s = rb(6.6, 0.42, 0.12, ironM, 0.03); s.position.set(-sx * 3.5, y, 0.3); piv.add(s);
        for (let k = 0; k < 7; k++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), ironM); st.position.set(-sx * (0.5 + k * 1.0), y, 0.38); piv.add(st); } }
      const br = rb(0.5, 0.9, 0.35, ironM, 0.05); br.position.set(-sx * 6.7, 5.0, 0.4); piv.add(br);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 8, 18), ironM); ring.position.set(-sx * 5.9, 4.0, 0.42); piv.add(ring);
      T24.leaves.push(piv); }
    const bar = rb(13.6, 0.55, 0.45, M(0xffffff, { map: wood('#5a3c24', 5, [4, 1], false) }), 0.05); bar.name = 'GateBar'; bar.position.set(0, 5.0, 1.45); grp.add(bar); T24.gateBar = bar;
    // the town side of the gate is dark mountain path behind: a dirt floor in the opening
    // (world24) the leaves swing SOUTH, into town (the Ram bursts down from the mountain): W leaf -a, E leaf +a
    SET.gate24 = (k = 0) => { // k 0 shut .. 1 burst wide open (leaves 100 deg); the bar is off once k > 0.05 (gateBurst24 flies it)
      const a = Math.min(1.75, k * 1.75); T24.leaves[0].rotation.y = -a; T24.leaves[1].rotation.y = a; bar.visible = k < 0.05; bar.position.set(0, 5.0, 1.45); bar.rotation.set(0, 0, 0); };
    // the BURST (15) from the age (s) since the hit: the leaves slam open in 0.32 s, rebound off the walls (ease, 0.5 s settle), the
    // crossbar flies south spinning and lands on the cobbles (stays there), wood splinters + a big dust burst. Pure in age.
    const barFly = rb(13.6, 0.55, 0.45, bar.material, 0.05); barFly.name = 'GateBarFly'; barFly.visible = false; grp.add(barFly); T24.gateBarFly = barFly;
    SET.gateBurst24 = (age = 0) => { if (age < 0) { SET.gate24(0); barFly.visible = false; return 0; }
      const u = Math.min(1, age / 0.32), k = age < 0.32 ? 1 - (1 - u) * (1 - u) * (1 - u) : 1 - 0.12 * Math.sin(Math.min(1, (age - 0.32) / 0.55) * PI) * Math.exp(-(age - 0.32) * 2);
      SET.gate24(Math.max(0.06, k));
      // the bar: launched at 9 m/s south + 4 up, spinning; lands where the ground is (local: the street drops 0.0845 per m)
      const v = [0, 4.0, 9.0], g = 9.8, gz = z => gh24(z) - HG;
      let t = age, x = 0, y = 5.0 + v[1] * t - 0.5 * g * t * t, z = 1.45 + v[2] * t;
      const hitT = (() => { for (let q = 0; q < 3; q += 0.005) { const yy = 5.0 + v[1] * q - 0.5 * g * q * q, zz = 1.45 + v[2] * q; if (yy <= gz(zz) + 0.28) return q; } return 3; })();
      if (t >= hitT) { t = hitT; z = 1.45 + v[2] * t; const slide = Math.min(1.6, (age - hitT) * 3.0) * (1 - Math.min(1, (age - hitT) / 0.6) * 0.5); z += slide; y = gz(z) + 0.28; }
      barFly.visible = true; barFly.position.set(x + 0.6 * Math.min(age, hitT), y, z);
      const spin = Math.min(age, hitT) * 5.5, rest = Math.round(spin / (PI / 2)) * (PI / 2), w = Math.min(1, Math.max(0, (age - hitT) / 0.25));
      barFly.rotation.set(spin * (1 - w) + rest * w, 0.35 * Math.min(age, hitT), 0);
      const C = tn(0, HG + 0.2, 2.2); if (SET.fx24) { SET.fx24.splinters(tn(0, HG + 5.0, 1.6), age); for (let j = 0; j < 4; j++) SET.fx24.dust(tn(-4.5 + j * 3.0, HG + 0.1, 2.4 + (j % 2)), age - j * 0.04, j, 3.2); }
      return k; };
    SET.gate24(0);
  }

  // ================================================================================================ SHOPS (two storeys, flat parapet fronts)
  const PALW = ['#d8c4a0', '#c9d6dc', '#e0b8a8', '#cfdab8', '#e6d2b0', '#bcc4d8', '#dcc8d8', '#d0bca4'];
  const SIGNC = [['#2c3e5a', '#f6e6b8'], ['#6a2a2a', '#f8e0b0'], ['#2e5a3a', '#f2ecd0'], ['#4a3a6a', '#f6e8c8'], ['#5a4026', '#f6e2b0']];
  const glassM = M(0x9cb8c8, { roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 0.5 });   // (review 0) was 0.32 x two faces: a milky haze over the nook / bread
  const winGlow = c => { const m = M(c, { emissive: new THREE.Color(0xffc070), emissiveIntensity: 0.0, roughness: 0.4 }); T24.winMats.push(m); return m; };
  const trimM = M(0xf2ece2, { roughness: 0.7 });
  const shop = (side, z0, z1, kind, label, k) => {
    const sx = side, fx = sx * L.front, len = z1 - z0, zc = (z0 + z1) / 2, yTop = gh24(z0) + 0.15, yLow = gh24(z1) + 0.15;
    const grp = new THREE.Group(); grp.name = 'shop24_' + label.replace(/ /g, '_'); grp.position.copy(tn(fx, yTop, zc)); grp.rotation.y = sx > 0 ? PI / 2 : -PI / 2; world.add(grp);
    // local frame: x along the street (front width), -z = out of the front toward the street, y up from the shop floor
    const lib = kind === 'library', H1 = lib ? 5.0 : 4.2, H2 = lib ? 4.4 : 3.8 + (k % 3) * 0.35, PH = 1.1, Wd = len, D = L.depth;
    const wall = M(0xffffff, { map: lib ? blocks('#b9a690', '#857565', 13 + k, [len / 4, 3]) : (k % 2 ? plaster(PALW[k % PALW.length], k, [len / 6, 2]) : blocks(PALW[k % PALW.length], '#8a7e70', k * 3 + 1, [len / 3, 3], 58, 22)) });
    const body = rb(Wd - 0.1, H1 + H2 + PH, D, wall, 0.08); body.position.set(0, (H1 + H2 + PH) / 2, D / 2); grp.add(body);
    // plinth down to the low end of the walk (shops sit on a level floor; the walk slopes)
    const drop = yTop - yLow + 0.3, pl = rb(Wd - 0.05, drop + 0.4, D + 0.3, M(0xffffff, { map: blocks('#8e857a', '#5e564e', 3 + k, [len / 3, 1]) }), 0.05); pl.position.set(0, -drop / 2 + 0.05, D / 2 - 0.1); grp.add(pl);
    // cornice + parapet cap + a band between storeys
    const corn = rb(Wd + 0.3, 0.5, 0.6, trimM, 0.08); corn.position.set(0, H1 + H2 + PH - 0.1, -0.1); grp.add(corn);
    const band = rb(Wd + 0.1, 0.35, 0.35, trimM, 0.05); band.position.set(0, H1 + 0.1, -0.05); grp.add(band);
    // the signboard over the shop window
    const [sb, sf] = SIGNC[k % SIGNC.length]; const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(Wd - 1.4, 9), 0.95), M(0xffffff, { map: signTex(label, { bg: sb, fg: sf, w: 1024, h: 110 }) }));
    sign.position.set(0, H1 - 0.55, -0.32); sign.rotation.y = PI; grp.add(sign);   // (review 0) faces the street (-z): it faced the wall (blank boards) const sbk = rb(Math.min(Wd - 1.2, 9.2), 1.1, 0.25, trimM, 0.04); sbk.position.set(0, H1 - 0.55, -0.18); grp.add(sbk);
    T24.signs.push(sign); (T24.noRefl = T24.noRefl || []).push(sign);
    // shop window (glass + frame) and the display room behind it (lit at dusk)
    const ww = lib ? 6.0 : Math.min(5.0, Wd * 0.42), wh = lib ? 3.2 : 2.5, wy = lib ? 0.6 : 0.75, wxC = lib ? -1.6 : -Wd * 0.17;
    const room = new THREE.Group(); room.position.set(wxC, 0, 0); grp.add(room);
    const inner = M(0xffffff, { map: plaster(lib ? '#e8d6b8' : '#f0e4cc', 40 + k, [2, 1]) });
    const back = rb(ww + 1.2, H1 - 0.2, 0.2, inner, 0.02); back.position.set(0, (H1 - 0.2) / 2, 3.6); room.add(back);
    const flo = rb(ww + 1.2, 0.1, 3.6, M(0xffffff, { map: wood('#8a6a4a', 2 + k, [2, 2], false) }), 0.02); flo.position.set(0, 0.05, 1.8); room.add(flo);
    for (const s of [-1, 1]) { const sw = rb(0.2, H1 - 0.2, 3.6, inner, 0.02); sw.position.set(s * (ww / 2 + 0.6), (H1 - 0.2) / 2, 1.8); room.add(sw); }
    const ceil = rb(ww + 1.2, 0.15, 3.6, inner, 0.02); ceil.position.set(0, H1 - 0.15, 1.8); room.add(ceil);
    const lampG = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), winGlow(0xfff0d0)); lampG.position.set(0, H1 - 0.55, 1.8); room.add(lampG);
    const pl2 = new THREE.PointLight(0xffc888, 0, 7, 1.6); pl2.position.set(0, H1 - 0.8, 1.6); room.add(pl2); (T24.shopLights = T24.shopLights || []).push(pl2);
    // cut the front wall: the body box is solid, so the window is a recess: a dark-free inset = the room's open front. Use a
    // frame on the facade and push the body's front face back with a facade shell (front panels around the window)
    body.scale.z = 1; body.position.z = D / 2 + 0.0; body.geometry.dispose(); body.geometry = new RoundedBoxGeometry(Wd - 0.1, H1 + H2 + PH, D - 3.8, 2, 0.08); body.position.z = 3.8 + (D - 3.8) / 2;
    // facade shell (ground floor) around the window + the door, then the upper storey front
    const fac = (w, h, x, y) => { const p = rb(w, h, 0.3, wall, 0.03); p.position.set(x, y, 0.15); grp.add(p); return p; };
    const wl = wxC - ww / 2, wr = wxC + ww / 2;
    fac(wl + Wd / 2, H1, (-Wd / 2 + wl) / 2, H1 / 2);                          // left of the window
    const dw = 1.5, dx = Math.min(Wd / 2 - 1.3, wr + 1.6);                      // the door right of the window
    fac(dx - dw / 2 - wr, H1, (wr + dx - dw / 2) / 2, H1 / 2);
    fac(Wd / 2 - dx - dw / 2, H1, (dx + dw / 2 + Wd / 2) / 2, H1 / 2);
    fac(ww, wy, wxC, wy / 2); fac(ww, H1 - wy - wh, wxC, wy + wh + (H1 - wy - wh) / 2);
    fac(dw, H1 - 2.6, dx, 2.6 + (H1 - 2.6) / 2);
    const upper = rb(Wd - 0.1, H2 + PH, 0.3, wall, 0.03); upper.position.set(0, H1 + (H2 + PH) / 2, 0.15); grp.add(upper);
    // (review 0) the ROOF (seen in the overhead 12 / top-down 29 / every high wide): a parapet ring, a gravel deck, a brick chimney
    // stack with pots, a roof hatch + vent pipe (was the bare top of the wall box)
    { const TY = H1 + H2 + PH; T24._roofD = T24._roofD || [M(0xffffff, { map: plaster('#6e6862', 5, [3, 3]) }), M(0xffffff, { map: plaster('#4e4c50', 6, [3, 3]) }), M(0xffffff, { map: plaster('#8a7a62', 7, [3, 3]) })]; T24._roofM = T24._roofM || [T24._roofD[0], M(0xffffff, { map: blocks('#9a5442', '#5e3a30', 77, [1, 1]) }), M(0x8a8680, { roughness: 0.8 }), M(0x5a5450, { roughness: 0.6, metalness: 0.3 })];
      const [deckM, brickM, capM, ventM] = T24._roofM;
      const deck = rb(Wd - 0.7, 0.1, D - 0.6, T24._roofD[k % 3], 0.02); deck.position.set(0, TY + 0.05, D / 2 + 0.05); grp.add(deck);
      for (const zz of [0.12, D - 0.12]) { const pw = rb(Wd - 0.1, 0.55, 0.24, wall, 0.03); pw.position.set(0, TY + 0.27, zz); grp.add(pw); }
      for (const xx of [-1, 1]) { const pw = rb(0.24, 0.55, D - 0.4, wall, 0.03); pw.position.set(xx * (Wd / 2 - 0.17), TY + 0.27, D / 2); grp.add(pw); }
      const cx = ((k % 2) ? 0.28 : -0.3) * Wd, cz = D * (0.58 + 0.1 * (k % 3));
      const ch = rb(1.4, 2.2, 1.2, brickM, 0.03); ch.position.set(cx, TY + 0.95, cz); grp.add(ch);
      const cc = rb(1.3, 0.16, 1.1, capM, 0.02); cc.position.set(cx, TY + 1.95, cz); grp.add(cc);
      for (const px of [-0.25, 0.25]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.45, 10), M(0xb0664a, { roughness: 0.8 })); pot.position.set(cx + px, TY + 2.25, cz); pot.castShadow = true; grp.add(pot); }
      const hx = -cx * 0.9, hz = D * 0.42; const hatch = rb(1.2, 0.35, 1.2, capM, 0.04); hatch.position.set(hx, TY + 0.27, hz); grp.add(hatch);
      const lid = rb(1.0, 0.08, 1.0, ventM, 0.02); lid.position.set(hx, TY + 0.48, hz); grp.add(lid);
      const vp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 10), ventM); vp.position.set(hx + 1.3, TY + 0.5, hz + 1.6); vp.castShadow = true; grp.add(vp);
      const vc = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 10), ventM); vc.position.set(hx + 1.3, TY + 1.05, hz + 1.6); grp.add(vc); }
    // side walls of the ground floor box (the room's sides are inside), back fill between room and body
    for (const s of [-1, 1]) { const sw = rb(0.3, H1, 3.8, wall, 0.03); sw.position.set(s * (Wd / 2 - 0.2), H1 / 2, 1.9); grp.add(sw); }
    const midFill = rb(Wd - 0.4, H1, 0.2, inner, 0.02); midFill.position.set(0, H1 / 2, 3.75); grp.add(midFill);
    const ceilAll = rb(Wd - 0.4, 0.3, 3.8, inner, 0.02); ceilAll.position.set(0, H1 - 0.05, 1.9); grp.add(ceilAll);
    // the window frame + glass + mullions
    const fr = (w, h, x, y) => { const b = rb(w, h, 0.22, trimM, 0.03); b.position.set(x, y, -0.02); grp.add(b); };
    fr(ww + 0.3, 0.22, wxC, wy); fr(ww + 0.3, 0.22, wxC, wy + wh); fr(0.22, wh, wl, wy + wh / 2); fr(0.22, wh, wr, wy + wh / 2);
    if (!lib) fr(0.12, wh, wxC, wy + wh / 2); else { fr(0.12, wh, wxC - ww / 6, wy + wh / 2); fr(0.12, wh, wxC + ww / 6, wy + wh / 2); fr(ww, 0.1, wxC, wy + wh * 0.72); }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassM); gl.position.set(wxC, wy + wh / 2, 0.06); gl.rotation.y = PI; gl.renderOrder = 2; grp.add(gl);
    const gl2 = gl.clone(); gl2.rotation.y = 0; gl2.material = glassM.clone(); gl2.material.opacity = 0.06; grp.add(gl2);
    // the door (panelled, a brass knob, a lit transom)
    const door = rb(dw - 0.1, 2.5, 0.12, M(0xffffff, { map: wood(['#3a5a7a', '#7a3a3a', '#3a6a4a', '#6a5a3a'][k % 4], k, [1, 1]) }), 0.03); door.position.set(dx, 1.27, 0.3); grp.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M(0xd8b048, { metalness: 0.8, roughness: 0.3 })); knob.position.set(dx + (dw / 2 - 0.3), 1.2, 0.22); grp.add(knob);
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.2, 0.35), winGlow(0xf0d8a0)); tr.position.set(dx, 2.6 + 0.28, 0.0); tr.rotation.y = PI; grp.add(tr);
    const stp = rb(dw + 0.6, 0.25, 0.7, M(0xffffff, { map: blocks('#9a9288', '#666058', 2, [1, 1]) }), 0.03); stp.position.set(dx, -0.1, -0.35); grp.add(stp);
    // upstairs windows (lit or dark, curtains, sills, shutters)
    const nU = Math.max(2, Math.floor(Wd / 3.6)), uy = H1 + 0.9;
    for (let i = 0; i < nU; i++) { const x = -Wd / 2 + (i + 0.5) * Wd / nU, lit = rnd() > 0.35;
      const wm = lit ? winGlow(0xf6e2b8) : M(0x2a3448, { roughness: 0.3 }); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.0), wm); w.position.set(x, uy + 1.0, -0.02); w.rotation.y = PI; grp.add(w);
      fr(1.55, 0.14, x, uy); fr(1.55, 0.14, x, uy + 2.0); fr(0.12, 2.0, x - 0.72, uy + 1.0); fr(0.12, 2.0, x + 0.72, uy + 1.0); fr(0.08, 2.0, x, uy + 1.0);
      const sill = rb(1.8, 0.14, 0.4, trimM, 0.03); sill.position.set(x, uy - 0.12, -0.15); grp.add(sill);
      if (lit) { const cu = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.9), M(['#c05a5a', '#5a7ac0', '#e0c070', '#6aa070'][(i + k) % 4])); cu.position.set(x - 0.38, uy + 1.0, 0.05); cu.rotation.y = PI; grp.add(cu); }
      for (const s of [-1, 1]) { const sh = rb(0.55, 2.1, 0.08, M(['#3a6a5a', '#7a4a3a', '#4a5a7a', '#6a6a3a'][k % 4]), 0.02); sh.position.set(x + s * 1.1, uy + 1.0, -0.06); grp.add(sh); } }
    // window glow material for the display window (warm interior seen through the glass): the back wall glows a little at dusk
    back.material = inner.clone(); back.material.emissive = new THREE.Color(0xffb870); back.material.emissiveIntensity = 0; T24.winMats.push(back.material);
    // side-wall return so the gap between a high shop and a lower one reads as stepped stone
    const info = { grp, sx, z0, z1, zc, yTop, H1, H2, room, ww, wh, wy, wxC, dx, D, kind, label };
    T24.shops[label] = info; return info; };
  L.shopsW.forEach(([a, b, kind, label], k) => shop(-1, a, b, kind, label, k));
  L.shopsE.forEach(([a, b, kind, label], k) => shop(1, a, b, kind, label, k + 3));
  // back rows behind the shops: (world24) the #17 lake-town HOUSES (t17_house_a..d, modelled: porches, shutters, chimneys, roofs),
  // backs to the shops, fronts out to the back lanes; + oaks. They read in the overhead (12) and every high wide.
  { const HS = ['t17_house_a', 't17_house_b', 't17_house_c', 't17_house_d'];
    for (const sx of [-1, 1]) for (let z = 10, k = 0; z < 136; z += 11, k++) { const zc = z + 5.0, s = 1.0 + 0.1 * ((k * 7 + (sx > 0 ? 3 : 0)) % 3) / 2;
      const y = gh24(zc + 4.1 * s) - 0.08, h = put(HS[(k + (sx > 0 ? 2 : 0)) % 4], tn(sx * 29.5, y, zc), sx > 0 ? PI / 2 : -PI / 2, s);
      if (h) h.name = 'backHouse24';
      if ((k + (sx > 0 ? 1 : 0)) % 2 === 0) put('nt_oak2', tn(sx * (38 + (k % 3) * 2.5), gh24(zc + 3), zc + 3), k * 1.3, 1.05 + 0.1 * (k % 3)); } }

  // ------------------------------------------------------------------ shop dressing: LIBRARY nook, BARBER pole + chair, BAKERY bread
  { const Lb = T24.shops.LIBRARY, r = Lb.room, ww = Lb.ww;
    // window seat (the reading nook) right behind the glass: a padded bench, cushions, bookshelves either side, a rug, a lamp
    const seat = rb(ww - 0.2, 0.55, 1.0, M(0xffffff, { map: wood('#7a5636', 4, [2, 1], false) }), 0.04); seat.position.set(0, Lb.wy - 0.0 - 0.27 + 0.02, 0.62); r.add(seat);
    const cush = rb(ww - 0.4, 0.2, 0.9, M(0xc8506a, { roughness: 0.95 }), 0.08, 3); cush.position.set(0, Lb.wy + 0.1, 0.64); r.add(cush);
    T24.nookSeatY = Lb.yTop + Lb.wy + 0.2; T24.nook = { grp: cush, local: v3(0, 0.1, 0) };   // (world24) the cushion's TOP (the old grp-local point sat 22 cm under it)
    cush.name = 'NookCushion24'; T24.nookCushion = cush;
    for (const [x, ry] of [[-ww / 2 + 0.6, 0.0], [ww / 2 - 0.6, 0.0]]) put('gd_pillow', v3(x, Lb.wy + 0.2, 0.95), ry, 1.0, { parent: r });
    for (const x of [-2.4, -0.8, 0.8, 2.4]) put('in_bookshelf_full', v3(x, 0.1, 3.3), PI, 1.25, { parent: r });
    put('in_rug', v3(0, 0.11, 2.2), 0, 1.3, { parent: r }); put('in_lamp_table', v3(ww / 2 + 0.2, 0.1, 1.3), 0, 1.1, { parent: r }); put('in_plant_pot', v3(-ww / 2 - 0.2, 0.1, 1.3), 0, 1.0, { parent: r });
    // the stack of books on the seat (falling books in 15: SET.T24.libBooks)
    T24.libBooks = []; for (let k = 0; k < 12; k++) { const b = put(k % 2 ? 't21_book_red' : 't21_book_yellow', v3((k < 6 ? -2.4 : 0.8) + (k % 3) * 0.8, 1.0 + ((k % 6) > 2 ? 0.9 : 0.4), 3.05), 0, 1.6, { parent: r }); if (b) T24.libBooks.push(b); }
    const Br = T24.shops.BARBER; put('t21_barber_pole', v3(Br.dx + 1.05, 1.9, -0.02), PI, 1.25, { parent: Br.grp }); T24.barberPole = Br.grp.children[Br.grp.children.length - 1];
    // (review 0) the GLB's node +z points from the wall mount OUT to the pole (ry PI: it was mounted backwards, the glass in the
    // wall) and the striped Core's mesh sits 0.38 off its node origin (spinning it about y swung it out of its glass): re-centred
    { const core = T24.barberPole && T24.barberPole.getObjectByName('Core'); T24.barberCore = core;
      if (core && core.geometry) { core.geometry = core.geometry.clone(); core.geometry.computeBoundingBox(); const bc = core.geometry.boundingBox.getCenter(v3()); core.geometry.translate(-bc.x, 0, -bc.z); core.position.x += bc.x; core.position.z += bc.z; }   // (world24) the stripes SPIN
      SET.barber24 = (t = 0) => { if (core) core.rotation.y = -t * 2.6; }; }
    put('t19_armchair', v3(0, 0.1, 2.0), PI, 0.8, { parent: Br.room, recolor: { Fabric: 0xb02a2a } });
    const mir = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), M(0xcfd8e0, { metalness: 0.9, roughness: 0.15 })); mir.position.set(0, 2.2, 3.48); mir.rotation.y = PI; Br.room.add(mir);
    const Bk = T24.shops.BAKERY; put('t14_prop_bread_rack', v3(-1.2, 0.1, 3.1), PI, 1.0, { parent: Bk.room }); put('t14_prop_bread_rack', v3(1.2, 0.1, 3.1), PI, 1.0, { parent: Bk.room });
    const shelf = rb(Bk.ww - 0.2, 0.12, 0.8, M(0xffffff, { map: wood('#8a6a44', 6, [2, 1], false) }), 0.03); shelf.position.set(0, Bk.wy + 0.05, 0.6); Bk.room.add(shelf);
    for (let k = 0; k < 7; k++) put(k % 3 === 0 ? 't14_prop_baguette' : 't14_prop_boule', v3(-Bk.ww / 2 + 0.5 + k * (Bk.ww - 1) / 6, Bk.wy + 0.11, 0.55 + (k % 2) * 0.15), k * 0.7, k % 3 === 0 ? 0.9 : 1.1, { parent: Bk.room });
  }
  // street lamps every 16 m both sides, benches, planters
  for (let z = 14; z < 140; z += 16) for (const sx of [-1, 1]) { put('st_lamp_classic', tn(sx * 6.7, gh24(z) + 0.15, z), sx > 0 ? -PI / 2 : PI / 2, 1.15); }
  for (const z of [36, 84, 120]) { put('st_bench_park', tn(-8.2, gh24(z) + 0.15, z), PI / 2, 1.0); put('st_planter', tn(8.4, gh24(z + 6) + 0.15, z + 6), 0, 1.0); }

  // ================================================================================================ THE ICE-CREAM TRUCK (crushed + shiny variant)
  T24.truck = truck24(E, { M, rb, ctex, signTex, FONT, LOADED });
  { const t = T24.truck, p = L.truck.p; t.root.position.copy(tn(p[0], gh24(p[2]) + 0.02, p[2])); t.root.rotation.x = Math.atan(L.HG / (L.ramp[1] - L.ramp[0])); t.root.rotation.y = L.truck.ry; world.add(t.root); }

  // ================================================================================================ THE BANK
  { const B = L.bank, Dd = L.door, stoneM = M(0xffffff, { map: blocks('#a8a6a2', '#77746f', 17, [4, 4], 58, 26) }), stoneL = M(0xffffff, { map: blocks('#b8b6b0', '#87847e', 19, [3, 1]) });
    const grp = new THREE.Group(); grp.name = 'Bank24'; world.add(grp);   // children are placed in world coords (tn) T24.bank = grp;
    // four steps (rise 0.3) from z 171 up to the platform y 1.2 at z 175..176 + side plinths
    for (let k = 0; k < 4; k++) { const z0 = B.steps[0] + k * 1.0, st = rb(19.6 - k * 0.0, B.rise * (k + 1), B.front - z0 + 0.5, stoneL, 0.04); st.position.copy(tn(0, B.rise * (k + 1) / 2, (z0 + B.front + 0.5) / 2)); st.name = 'bank24_step' + k; grp.add(st); floor(st); }
    const plat = rb(19.6, B.platY, 1.6, stoneL, 0.04); plat.position.copy(tn(0, B.platY / 2, B.front - 0.2)); grp.add(plat);
    // the front wall with the ROUND doorway (a shape with a hole, extruded 1.0 m)
    const fw = new THREE.Shape(); const H = 17.5; fw.moveTo(-B.w, 0); fw.lineTo(B.w, 0); fw.lineTo(B.w, H); fw.lineTo(-B.w, H); fw.lineTo(-B.w, 0);
    const hole = new THREE.Path(); hole.absarc(0, Dd.c[1], Dd.r + 0.06, 0, 2 * PI, true); fw.holes.push(hole);
    // (world24) the two barred WINDOWS are real holes through the wall (Dad looks out of the west one in 9)
    const WIN = { x: 6.35, w: 1.8, y0: B.platY + 1.7, y1: B.platY + 5.1 };
    for (const sx of [-1, 1]) { const wh = new THREE.Path(), x0 = sx * WIN.x - WIN.w / 2, x1 = sx * WIN.x + WIN.w / 2; wh.moveTo(x0, WIN.y0); wh.lineTo(x0, WIN.y1); wh.lineTo(x1, WIN.y1); wh.lineTo(x1, WIN.y0); wh.lineTo(x0, WIN.y0); fw.holes.push(wh); }
    const fg = new THREE.ExtrudeGeometry(fw, { depth: 1.0, bevelEnabled: false, curveSegments: 64 });
    const uvA = fg.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getX(i) / 4.5, uvA.getY(i) / 4.5);
    const front = new THREE.Mesh(fg, stoneM); front.position.copy(tn(0, 0, B.front)); front.castShadow = front.receiveShadow = true; front.name = 'bank24_front'; grp.add(front);
    // the door frame ring (a stone surround with a keystone) + the dark tunnel through the wall
    const ring = new THREE.Mesh(new THREE.TorusGeometry(Dd.r + 0.28, 0.32, 10, 64), stoneL); ring.position.copy(tn(0, Dd.c[1], B.front - 0.12)); grp.add(ring);
    const key = rb(1.0, 1.3, 0.6, stoneL, 0.06); key.position.copy(tn(0, Dd.c[1] + Dd.r + 0.55, B.front - 0.25)); grp.add(key);
    const tun = new THREE.Mesh(new THREE.CylinderGeometry(Dd.r + 0.06, Dd.r + 0.06, 1.0, 48, 1, true), M(0x6c6a66, { side: THREE.BackSide, map: blocks('#7a7874', '#55524e', 5, [6, 1]) })); tun.rotation.x = PI / 2; tun.position.copy(tn(0, Dd.c[1], B.front + 0.5)); grp.add(tun);
    // body: side walls, back, roof
    for (const sx of [-1, 1]) { const sw = rb(0.9, H, B.back - B.front, stoneM, 0.05); sw.position.copy(tn(sx * (B.w - 0.45), H / 2, (B.front + B.back) / 2 + 0.5)); grp.add(sw); }
    const bk = rb(2 * B.w, H, 0.9, stoneM, 0.05); bk.position.copy(tn(0, H / 2, B.back)); grp.add(bk);
    const roof = rb(2 * B.w + 0.6, 0.6, B.back - B.front + 1.4, stoneL, 0.08); roof.position.copy(tn(0, H + 0.3, (B.front + B.back) / 2)); grp.add(roof);
    // columns (base, fluted shaft, capital) + the entablature with BANK + a pediment
    const shaftG = new THREE.CylinderGeometry(0.62, 0.7, B.entab[0] - B.platY - 1.0, 20, 1); { const P = shaftG.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), f = 1 - 0.05 * Math.max(0, Math.cos(a * 10)); P.setX(i, x * f); P.setZ(i, z * f); } shaftG.computeVertexNormals(); }
    T24.columns = [];
    for (const x of B.colX) { const c = new THREE.Group(); c.position.copy(tn(x, B.platY, B.colZ)); grp.add(c);
      const base = rb(1.8, 0.5, 1.8, stoneL, 0.06); base.position.y = 0.25; c.add(base);
      const sh = new THREE.Mesh(shaftG, stoneL); sh.position.y = 0.5 + (B.entab[0] - B.platY - 1.0) / 2; sh.castShadow = sh.receiveShadow = true; c.add(sh);
      const cap = rb(1.9, 0.5, 1.9, stoneL, 0.06); cap.position.y = B.entab[0] - B.platY - 0.25; c.add(cap); T24.columns.push(c); }
    const ent = rb(2 * B.w + 0.4, B.entab[1] - B.entab[0], B.front - B.colZ + 1.6, stoneL, 0.06); ent.position.copy(tn(0, (B.entab[0] + B.entab[1]) / 2, (B.colZ + B.front) / 2 - 0.2)); grp.add(ent);
    const bankSign = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1.1), M(0xffffff, { map: signTex('BANK', { bg: '#b0aea8', fg: '#3c3a38', rim: '#8a8884', w: 1024, h: 150, shadow: false, fs: 120 }) }));
    bankSign.position.copy(tn(0, (B.entab[0] + B.entab[1]) / 2, B.colZ - 1.0 - 0.02)); bankSign.rotation.y = PI; grp.add(bankSign);
    const pedS = new THREE.Shape(); pedS.moveTo(-B.w - 0.2, 0); pedS.lineTo(B.w + 0.2, 0); pedS.lineTo(0, 3.6); pedS.lineTo(-B.w - 0.2, 0);
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(pedS, { depth: B.front - B.colZ + 1.6, bevelEnabled: false }), stoneL); ped.position.copy(tn(0, B.entab[1], B.colZ - 1.0 - 0.2)); ped.castShadow = true; grp.add(ped);
    // two tall barred windows in the facade (Dad's window insert, 9): real openings (WIN above), a stone sill + lintel + side
    // trims outside, an inner sill, 5 iron bars + a cross bar set 0.2 m into the reveal, a faint glass pane mid-wall. The lit hall
    // shows through. SET.MAP.BankWin24 = the west window centre on the wall face; stand Dad at its x, z 177.55 (on the hall floor).
    T24.bankWins = []; const ironW = M(0x2a2a2c, { metalness: 0.7, roughness: 0.4 }), paneM = M(0xd8e4ec, { roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.12, depthWrite: false });
    for (const sx of [-1, 1]) { const x = sx * WIN.x, yc = (WIN.y0 + WIN.y1) / 2, hh = WIN.y1 - WIN.y0;
      const sill = rb(WIN.w + 0.7, 0.3, 0.55, stoneL, 0.04); sill.position.copy(tn(x, WIN.y0 - 0.15, B.front - 0.12)); grp.add(sill);
      const lin = rb(WIN.w + 0.7, 0.42, 0.4, stoneL, 0.04); lin.position.copy(tn(x, WIN.y1 + 0.21, B.front - 0.08)); grp.add(lin);
      const kst = rb(0.5, 0.6, 0.45, stoneL, 0.04); kst.position.copy(tn(x, WIN.y1 + 0.3, B.front - 0.12)); grp.add(kst);
      for (const e of [-1, 1]) { const tr = rb(0.24, hh, 0.2, stoneL, 0.03); tr.position.copy(tn(x + e * (WIN.w / 2 + 0.12), yc, B.front - 0.06)); grp.add(tr); }
      const isill = rb(WIN.w + 0.2, 0.16, 0.4, stoneL, 0.03); isill.position.copy(tn(x, WIN.y0 - 0.08, B.front + 1.1)); grp.add(isill);
      for (let k = 0; k < 5; k++) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, hh, 8), ironW); bar.position.copy(tn(x - 0.72 + k * 0.36, yc, B.front + 0.2)); bar.castShadow = true; grp.add(bar); }
      const cb = rb(WIN.w, 0.1, 0.08, ironW, 0.02); cb.position.copy(tn(x, WIN.y0 + hh * 0.62, B.front + 0.2)); grp.add(cb);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, hh), paneM); pane.position.copy(tn(x, yc, B.front + 0.55)); pane.renderOrder = 2; grp.add(pane);
      T24.bankWins.push(tn(x, yc, B.front)); }
    SET.MAP.BankWin24 = T24.bankWins[0].clone(); T24.WIN = WIN;
    // the interior hall behind the door (lit): marble floor, counter with a grille, a clock, lamps
    const hall = new THREE.Group(); hall.name = 'BankHall'; grp.add(hall);
    const hf = rb(2 * B.w - 1.8, 0.2, B.back - B.front - 1.6, M(0xffffff, { map: blocks('#e2ddd2', '#b8b2a6', 4, [4, 4], 60, 60) }), 0.02); hf.position.copy(tn(0, B.platY - 0.1, (B.front + B.back) / 2 + 0.3)); hall.add(hf); floor(hf);
    const hm = M(0xffffff, { map: plaster('#e6d8bc', 9, [3, 2]) }); hm.emissive = new THREE.Color(0xffc080); hm.emissiveIntensity = 0; T24.winMats.push(hm);
    const hb = rb(2 * B.w - 1.8, 10, 0.3, hm, 0.02); hb.position.copy(tn(0, B.platY + 5, B.back - 1.2)); hall.add(hb);
    const ctr = rb(10, 1.3, 1.2, M(0xffffff, { map: wood('#6a4428', 8, [3, 1], false) }), 0.05); ctr.position.copy(tn(0, B.platY + 0.65, B.back - 4.5)); hall.add(ctr);
    for (let k = 0; k < 9; k++) { const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), M(0xc8a040, { metalness: 0.8, roughness: 0.3 })); gb.position.copy(tn(-4.6 + k * 1.15, B.platY + 2.0, B.back - 4.5)); hall.add(gb); }
    const hl = new THREE.PointLight(0xffd0a0, 0, 26, 1.4); hl.position.copy(tn(0, B.platY + 6.5, B.front + 6)); hall.add(hl); T24.hallLight = hl;
    const lampH = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), winGlow(0xfff0d0)); lampH.position.copy(tn(0, B.platY + 7.5, B.front + 6)); hall.add(lampH);
    // (QA gate r1) the hall seen through the round door was a bare glowing wall + the counter (the comment's clock was never built):
    // a brass stem + canopy for the hanging lamp, a wainscot + rail on the back wall, a big wall clock above the counter, two framed
    // mountain paintings, a brass top rail on the teller grille and two potted plants at the counter ends. No text (nothing to misspell).
    { const brass = M(0xc8a040, { metalness: 0.8, roughness: 0.3 }), darkW = M(0xffffff, { map: wood('#4a2e1a', 31, [4, 1], false) }), zW = B.back - 1.2 - 0.15;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 8), brass); stem.position.copy(tn(0, B.platY + 7.5 + 0.48 + 0.95, B.front + 6)); hall.add(stem);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.16, 16), brass); cap.position.copy(tn(0, B.platY + 7.5 + 0.5, B.front + 6)); hall.add(cap);
      const wain = rb(2 * B.w - 1.9, 2.3, 0.14, darkW, 0.03); wain.position.copy(tn(0, B.platY + 1.15, zW - 0.07)); hall.add(wain);
      const rail = rb(2 * B.w - 1.9, 0.14, 0.24, darkW, 0.04); rail.position.copy(tn(0, B.platY + 2.35, zW - 0.12)); hall.add(rail);
      const clockFace = ctex(256, 256, (g, w, h) => { g.fillStyle = '#f6f0e2'; g.beginPath(); g.arc(128, 128, 126, 0, 2 * PI); g.fill();
        g.strokeStyle = '#2a2622'; for (let k = 0; k < 60; k++) { const a = k * PI / 30, l = k % 5 ? 8 : 22; g.lineWidth = k % 5 ? 2 : 7;
          g.beginPath(); g.moveTo(128 + Math.sin(a) * 118, 128 - Math.cos(a) * 118); g.lineTo(128 + Math.sin(a) * (118 - l), 128 - Math.cos(a) * (118 - l)); g.stroke(); } });
      const clk = new THREE.Group(); clk.position.copy(tn(0, B.platY + 5.7, zW - 0.02)); clk.rotation.y = PI; hall.add(clk);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), M(0xffffff, { map: clockFace, roughness: 0.6 })); face.position.z = 0.1; clk.add(face);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.1, 10, 48), brass); rim.position.z = 0.1; clk.add(rim);
      const back = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 40), darkW); back.rotation.x = PI / 2; back.position.z = 0.05; clk.add(back);
      for (const [len, wid, ang] of [[0.5, 0.07, -0.9], [0.75, 0.045, 1.9]]) { const hnd = rb(wid, len, 0.02, M(0x1e1c1a), 0.01); hnd.geometry.translate(0, len / 2 - 0.08, 0); hnd.position.z = 0.13; hnd.rotation.z = ang; clk.add(hnd); }
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 12), brass); pin.rotation.x = PI / 2; pin.position.z = 0.15; clk.add(pin);
      const paint = (sd) => ctex(256, 192, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2b27a'); gr.addColorStop(0.55, '#b98aa8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = '#6e5a6a'; g.beginPath(); g.moveTo(-10, h * 0.78); g.lineTo(w * (0.35 + sd * 0.2), h * 0.18); g.lineTo(w + 10, h * 0.8); g.fill();
        g.fillStyle = '#efe6ea'; g.beginPath(); g.moveTo(w * (0.35 + sd * 0.2) - 22, h * 0.3); g.lineTo(w * (0.35 + sd * 0.2), h * 0.18); g.lineTo(w * (0.35 + sd * 0.2) + 24, h * 0.31); g.fill();
        g.fillStyle = '#5e7a46'; g.fillRect(0, h * 0.78, w, h * 0.22); g.fillStyle = '#3e5a30'; for (let k = 0; k < 9; k++) { const x = (k * 37 + sd * 50) % w; g.beginPath(); g.moveTo(x, h * 0.86); g.lineTo(x + 7, h * 0.7); g.lineTo(x + 14, h * 0.86); g.fill(); } });
      for (const sx of [-1, 1]) { const fr = rb(2.2, 1.6, 0.1, M(0xb08a3a, { metalness: 0.5, roughness: 0.4 }), 0.03); fr.position.copy(tn(sx * 3.9, B.platY + 4.9, zW - 0.05)); hall.add(fr);
        const cv = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), M(0xffffff, { map: paint(sx > 0 ? 1 : 0), roughness: 0.8 })); cv.rotation.y = PI; cv.position.copy(tn(sx * 3.9, B.platY + 4.9, zW - 0.11)); hall.add(cv); }
      const top = rb(10.4, 0.09, 0.09, brass, 0.03); top.position.copy(tn(0, B.platY + 2.72, B.back - 4.5)); hall.add(top);
      const potM = M(0xffffff, { map: blocks('#a0522d', '#7a3a1e', 41, [2, 1], 40, 20) }), leafM = M(0x3f7a34, { roughness: 0.8 }), soilM = M(0x3a2a1c);
      for (const sx of [-1, 1]) { const pg = new THREE.Group(); pg.position.copy(tn(sx * 6.6, B.platY, B.back - 4.3)); hall.add(pg);
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.8, 16), potM); pot.position.y = 0.4; pot.castShadow = true; pg.add(pot);
        const soil = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), soilM); soil.rotation.x = -PI / 2; soil.position.y = 0.76; pg.add(soil);
        for (let k = 0; k < 9; k++) { const a = k * 2.4 + sx, lf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.3, 6), leafM); lf.geometry.translate(0, 0.65, 0);
          lf.position.set(Math.cos(a) * 0.1, 0.74, Math.sin(a) * 0.1); lf.rotation.set(Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45); lf.castShadow = true; pg.add(lf); } } }
    // ---- THE ROUND STEEL DOOR (pivot on the east edge)
    T24.door = door24(E, { M, rb, ctex }, grp);
    // ---- THE STRIPED AWNING (rigid panel on a hinge bar, rope to the latch on the WEST inner column)
    const Aw = L.awning, awn = new THREE.Group(); awn.name = 'Awning24'; awn.position.copy(tn(0, Aw.hingeY, Aw.z)); grp.add(awn); T24.awning = awn;
    const ironM = M(0x34383c, { metalness: 0.6, roughness: 0.45 });
    const hbar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, Aw.w + 0.8, 12), ironM); hbar.rotation.z = PI / 2; hbar.position.copy(tn(0, Aw.hingeY, Aw.z + 0.05)); grp.add(hbar);
    for (const sx of [-1, 1]) { const brk = rb(0.25, 0.5, 0.45, ironM, 0.04); brk.position.copy(tn(sx * (Aw.w / 2 + 0.25), Aw.hingeY, Aw.z + 0.15)); grp.add(brk); }
    const canvasM = M(0xffffff, { map: stripes('#c8302c', '#f4efe6', 10), roughness: 0.95, side: THREE.DoubleSide });
    const panel = rb(Aw.w, Aw.len, 0.12, canvasM, 0.04); panel.position.set(0, -Aw.len / 2, -0.06); awn.add(panel); panel.name = 'AwningPanel';
    // the metal frame round the panel + a scalloped valance at its free edge
    for (const sx of [-1, 1]) { const f = rb(0.12, Aw.len, 0.16, ironM, 0.03); f.position.set(sx * (Aw.w / 2 - 0.06), -Aw.len / 2, -0.06); awn.add(f); }
    const fb = rb(Aw.w, 0.14, 0.18, ironM, 0.03); fb.position.set(0, -Aw.len + 0.07, -0.06); awn.add(fb);
    for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16, 0, PI), M(k % 2 ? 0xf4efe6 : 0xc8302c, { side: THREE.DoubleSide })); s.rotation.z = PI; s.position.set(-Aw.w / 2 + 0.36 + k * (Aw.w - 0.72) / 9, -Aw.len + 0.02, -0.14); awn.add(s); }
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), ironM); ringA.position.set(-Aw.w / 2 + 0.35, -Aw.len + 0.25, -0.2); awn.add(ringA); T24.awnRing = ringA;
    // the latch: an iron cleat on the west inner column + a rope coil; the rope runs from the cleat to the panel's free corner
    const lt = Aw.latch, cleat = rb(0.6, 0.18, 0.22, ironM, 0.05); cleat.position.copy(tn(lt[0] + 0.0, lt[1], lt[2])); grp.add(cleat); T24.latch = cleat;
    const ropeM = M(0xd8c090, { map: stripes('#c8ac78', '#a88c58', 16, [6, 1]), roughness: 1 });
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 6, 1), ropeM); rope.name = 'AwningRope'; grp.add(rope); T24.rope = rope;
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 18), ropeM); coil.position.copy(tn(lt[0] + 0.0, lt[1] - 0.35, lt[2] - 0.12)); coil.rotation.x = 0.2; grp.add(coil);
    SET.awning24 = (k = 0, o = {}) => { // k 0 propped (120 deg out) .. 1 down flat over the door; o.bounce adds the THWUMP settle
      const a = Aw.prop * (1 - k) + 0.19 * k + (o.bounce || 0); awn.rotation.x = a;   // down = 11 deg out from the wall: room for the two kids between canvas and door awn.updateMatrixWorld(true);
      const tip = ringA.getWorldPosition(v3()), c0 = cleat.getWorldPosition(v3()).add(v3(0.15, 0.1, -0.12));
      rope.visible = k < 0.02; if (rope.visible) { const mid = tip.clone().add(c0).multiplyScalar(0.5), d = tip.clone().sub(c0); rope.position.copy(mid); rope.scale.set(1, d.length(), 1); rope.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); }
      coil.visible = k < 0.02; return { tip }; };
    // the THWUMP (32) from the age (s) since the latch lets go: gravity-like fall (0.4 s, ease-in), a small rebound off the frame
    // (<= 3 deg, settles by 0.9 s). Pure in age. -> SET.awning24(r.k, { bounce: r.bounce })
    SET.awningDrop24 = age => { if (age <= 0) return { k: 0, bounce: 0 }; const u = Math.min(1, age / 0.4), k = u * u * (0.6 + 0.4 * u);
      const b = age > 0.4 ? 0.05 * Math.sin(Math.min(1, (age - 0.4) / 0.5) * PI) * Math.exp(-(age - 0.4) * 3) : 0; return { k, bounce: b }; };
    SET.awning24(0);
    // the ALLEY (east): a narrow cobbled lane between the bank and the next building, the flat cardboard box pile at its mouth
    const al = L.alley, alm = new THREE.Mesh(new THREE.PlaneGeometry(al.x[1] - al.x[0], 30), cobble(1.2, 8)); alm.rotation.x = -PI / 2; alm.position.copy(tn((al.x[0] + al.x[1]) / 2, 0.03, 188)); alm.name = 'town24_alley'; grp.add(alm); floor(alm);
    const nb = rb(16, 13, 30, M(0xffffff, { map: blocks('#c8a890', '#8a7060', 21, [5, 4]) }), 0.1); nb.position.copy(tn(al.x[1] + 8, 6.5, 186)); grp.add(nb);
    const wb = rb(16, 12, 30, M(0xffffff, { map: blocks('#b8b0c0', '#807888', 23, [5, 4]) }), 0.1); wb.position.copy(tn(-B.w - 1.2 - 8, 6, 186)); grp.add(wb);
    const boxM = [M(0xffffff, { map: ctex(128, 128, (g, w, h) => { g.fillStyle = '#b88a58'; g.fillRect(0, 0, w, h); g.fillStyle = '#a07448'; g.fillRect(0, h * 0.45, w, h * 0.1); g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = 'rgba(60,40,20,0.55)'; g.font = `bold 18px ${FONT}`; g.fillText('THIS SIDE UP', 10, 30); }) })];
    // (world24) the modelled FLAT BOX PILE (t24_boxes: 9 flattened boxes, flaps, tape, print; two standing boxes deeper in the alley)
    T24.boxes = []; const pile = put('t24_boxes', tn(al.boxes[0], 0.035, al.boxes[2]), PI + 0.12, 1.0, { parent: grp });
    if (pile) { pile.name = 'BoxPile24'; pile.updateMatrixWorld(true); pile.traverse(n => { if (n.isMesh && /BoxTop24/.test(n.material.name)) floor(n); }); T24.boxes.push(pile);
      const bb = new THREE.Box3(); pile.traverse(n => { if (n.isMesh && n.name !== 'Box' && !/^Box\./.test(n.name)) bb.expandByObject(n); }); T24.boxBox = bb; }
    const crate = rb(1.1, 1.0, 1.1, boxM[0], 0.04); crate.position.copy(tn(al.boxes[0] + 1.0, 0.53, al.boxes[2] + 3.6)); grp.add(crate);
    put('st_trashcan', tn(al.x[1] - 0.6, 0.02, 180), 0, 1.0, { parent: grp });
    T24.boxTop = () => tn(al.boxes[0], 0.035 + 1.01, al.boxes[2]);
  }
  // the banner GET TO THE BANK across the plaza entrance (in-world title, line 0), two-sided, never mirrored
  { const Bn = L.banner, poleM = M(0x3a3a3e, { metalness: 0.5, roughness: 0.5 });
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, Bn.y + 1.6, 10), poleM); p.position.copy(tn(Bn.cx + sx * Bn.poleX, (Bn.y + 1.6) / 2, Bn.z)); p.castShadow = true; world.add(p);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), M(0xd8b048, { metalness: 0.8, roughness: 0.3 })); ball.position.copy(tn(Bn.cx + sx * Bn.poleX, Bn.y + 1.7, Bn.z)); world.add(ball); }
    const bt = signTex('GET TO THE BANK', { bg: '#b82c26', fg: '#fff4dc', rim: '#ffe6a0', w: 1536, h: 220 });
    for (const [ry, dz] of [[PI, -0.03], [0, 0.03]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2 * Bn.poleX - 1.0, (2 * Bn.poleX - 1.0) / 7), M(0xffffff, { map: bt })); b.position.copy(tn(Bn.cx, Bn.y, Bn.z + dz)); b.rotation.y = ry; b.name = 'banner24'; world.add(b); T24.noRefl.push(b); }
    for (const y of [Bn.y + 1.12, Bn.y - 1.12]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2 * Bn.poleX, 5), M(0xd8c090)); r.rotation.z = PI / 2; r.position.copy(tn(Bn.cx, y, Bn.z)); world.add(r); } }
  // plaza dressing: lamps, benches, planters, a fountain-less centre (the charge line stays clear)
  for (const [x, z] of [[-16, 146], [16, 146], [-16, 160], [16, 160]]) put('st_lamp_classic', tn(x, 0.02, z), 0, 1.15);
  put('st_bench_park', tn(-18, 0.02, 153), PI / 2, 1.0); put('st_bench_park', tn(18, 0.02, 153), -PI / 2, 1.0);
  for (const [x, z] of [[-12.5, 170], [12.5, 168]]) put('st_planter', tn(x, 0.02, z), 0, 1.2);
  // plaza side buildings (x +-22..) so the plaza is enclosed
  for (const sx of [-1, 1]) for (const z of [146, 160]) { const b = rb(12, 11, 13, M(0xffffff, { map: plaster(PALW[(z + sx * 3) % PALW.length | 0], z + sx, [3, 2]) }), 0.1); b.position.copy(tn(sx * 29, 5.5, z + 6)); world.add(b); }

  // ================================================================================================ TOWN SIGN (37): NOBODY POLISHES THE BANK DOOR
  { const p = L.townSign, g = new THREE.Group(); g.name = 'TownSign24'; g.position.copy(tn(p[0], p[1], p[2])); g.rotation.y = 0; world.add(g); T24.townSign = g;
    const postM = M(0xffffff, { map: wood('#6a4a30', 31, [1, 2]) });
    for (const sx of [-1, 1]) { const pst = rb(0.3, 3.6, 0.3, postM, 0.04); pst.position.set(sx * 2.2, 1.8, 0); g.add(pst); }
    const bd = rb(5.2, 2.0, 0.18, postM, 0.05); bd.position.set(0, 2.55, 0); g.add(bd);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.75), M(0xffffff, { map: signTex('NOBODY POLISHES\nTHE BANK DOOR', { bg: '#efe2c4', fg: '#3a2a1e', rim: '#8a5a3a', w: 1024, h: 368, shadow: false, grain: true }) }));
    face.position.set(0, 2.55, -0.1); face.rotation.y = PI; g.add(face); T24.noRefl.push(face);
    g.visible = false; }
  SET.townSign24 = (k = 1) => { T24.townSign.visible = k > 0; };
  SET.truck24 = (o = {}) => T24.truck.set(o);   // { crush: 0 (shiny, 28 flash) .. 1 (crushed, default), mirror: the chrome side reflects (crush < 0.3) }

  // ================================================================================================ THE LEDGE (35, daylight)
  // (world24) t24_ledge: a plain granite shelf (flat walkable top 'LedgeTop24' at the group origin's y), a stepped cliff behind,
  // boulders + loose stones + grass tufts; the front lip faces SOUTH (down over the town). Seat empty = Mrs. Dove's spot.
  // The mountain under it is cut back (mtnH is lower than the top in a disc round it: see the mountain build) so nothing pokes up.
  { const p = L.ledge; let y = mtnH(p[0], p[2]);
    { // the shelf top clears the mountain MESH everywhere over its footprint (+0.25): raycast the built surface on a grid
      const rc = new THREE.Raycaster(), M0 = T24.mountain; M0.updateMatrixWorld(true); let top = -1e9; const hs = [];
      for (let ix = -5; ix <= 5; ix++) for (let iz = -3; iz <= 4; iz++) { const q = tn(p[0] + ix * 0.95, 400, p[2] + iz * 0.95); rc.set(q, v3(0, -1, 0)); const h = rc.intersectObject(M0, false)[0]; if (h) { top = Math.max(top, h.point.y - T0.y); hs.push(h.point.y - T0.y); } (T24.ledgeGrid = T24.ledgeGrid || []).push(h ? +(h.point.y - T0.y).toFixed(1) : null); }
      if (hs.length) { hs.sort((a, b) => a - b); y = hs[Math.floor(hs.length * 0.6)] + 0.2; } }
    T24.ledgeY = y; const g = new THREE.Group(); g.name = 'Ledge24'; g.position.copy(tn(p[0], y, p[2])); world.add(g); T24.ledge = g;
    const lg = put('t24_ledge', v3(0, 0, 0), 0, 1.0, { parent: g });
    put('nt_pine_tall', v3(-7.2, -0.8, -3.5), 0.6, 1.25, { parent: g }); put('nt_pine_tall', v3(8.0, -1.2, -2.0), 2.1, 1.05, { parent: g });
    put('nt_bush_round', v3(-5.6, -0.3, 1.4), 0, 0.9, { parent: g });
    // crags + scree tucked under the lip and round the sides: the shelf grows out of the slope, it never reads as a floating slab
    [[-2.8, 3.6, 'crag_a', 3.6], [1.4, 4.0, 'crag_b', 4.2], [4.4, 3.2, 'crag_c', 3.2], [-5.6, 1.6, 'rock_d', 2.4], [6.2, 0.8, 'rock_b', 2.2], [-0.6, 5.6, 'rock_e', 2.6], [3.2, 6.0, 'rock_g', 1.8]].forEach(([dx, dz, nd, sc], k) => {
      const yy = mtnH(p[0] + dx, p[2] + dz) - y - 0.6, rk = put('t14_mtn_rocks', v3(dx, yy, dz), k * 1.7, 1, { parent: g, node: nd }); if (!rk) return;
      g.updateMatrixWorld(true); const sz = new THREE.Box3().setFromObject(rk).getSize(v3()); rk.scale.multiplyScalar(sc / Math.max(0.1, Math.max(sz.x, sz.z))); });
    // (review 0) the slope round the ledge was a bare brown cone face behind it in every 35 lens: dress it (pines, bushes, boulders,
    // all ON the mountain surface, none on the shelf or in the lens corridor south of it)
    { const sp = [[-14, -9, 'p', 1.3], [-9, -14, 'p', 1.1], [-3, -17, 'p', 1.45], [5, -15, 'p', 1.2], [12, -11, 'p', 1.35], [17, -5, 'p', 1.0], [-18, -2, 'p', 1.15],
        [9, -20, 'p', 1.3], [-11, -22, 'p', 1.25], [1, -24, 'p', 1.4], [15, 3, 'p', 0.95], [-16, 5, 'p', 1.05],
        [-6, -9, 'b', 1.0], [3.5, -10, 'b', 0.9], [10, -6, 'b', 1.1], [-12, -5, 'b', 0.8], [7, -13, 'b', 1.0],
        [-8, -6, 'r', 2.8], [6.5, -8, 'r', 2.2], [-2, -12, 'r', 3.2], [13, -16, 'r', 2.6], [-15, -14, 'r', 3.0], [11, 0.5, 'r', 1.8]];
      sp.forEach(([dx, dz, kind, sc], k) => { const yy = mtnH(p[0] + dx, p[2] + dz) - y;
        if (kind === 'p') put('nt_pine_tall', v3(dx, yy - 0.3, dz), k * 0.9, sc, { parent: g });
        else if (kind === 'b') put('nt_bush_round', v3(dx, yy - 0.15, dz), k * 1.3, sc, { parent: g });
        else { const rk = put('t14_mtn_rocks', v3(dx, yy - 0.5, dz), k * 1.1, 1, { parent: g, node: ['rock_b', 'rock_d', 'rock_e', 'rock_g', 'crag_a', 'crag_b'][k % 6] }); if (rk) { g.updateMatrixWorld(true); const sz = new THREE.Box3().setFromObject(rk).getSize(v3()); rk.scale.multiplyScalar(sc / Math.max(0.1, Math.max(sz.x, sz.z))); } } }); }
    g.updateMatrixWorld(true); T24.ledgeTop = g.position.y; T24.ledgeBox = lg ? new THREE.Box3().setFromObject(lg) : null;
    const seat = lg && lg.getObjectByName('Seat'); T24.ledgeSeat = seat ? seat.getWorldPosition(v3()) : tn(p[0] + 0.6, y, p[2] + 0.6);
    if (lg) lg.traverse(n => { if (n.isMesh && /LedgeTop24/.test(n.material.name)) floor(n); }); }

  // ================================================================================================ PROPS (modelled; hidden until a frame calls SET.prop24)
  // every prop = a WRAP group (world position + the stomp flatten, scale.y) holding the model (rotation YXZ + scale). Reset each frame.
  { const PROPS = T24.props, PARK = tn(0, -60, 0);
    const def = { bagA: ['t24_grocery', 1.0], bagB: ['t24_bag2', 1.0], banana: ['t24_banana', 1.0], peel: ['t24_banana_peel', 1.0], rag: ['t24_rag', 1.0],
      keys: ['t24_keys', 1.0], budL: ['t24_earbuds', 1.0, 'BudL'], budR: ['t24_earbuds', 1.0, 'BudR'], roller: ['t24_roller', 1.0], tray: ['t24_tray', 1.0],
      book: ['t21_book_red', 1.7], baguette: ['t14_prop_baguette', 1.3] };
    for (let k = 0; k < 7; k++) def['orange' + k] = ['t18_orange', 1.8];
    for (const [name, [asset, s0, node]] of Object.entries(def)) { const wrap = new THREE.Group(); wrap.name = 'prop24_' + name; wrap.position.copy(PARK); world.add(wrap);
      const m = put(asset, v3(0, 0, 0), 0, s0, { parent: wrap, node }); if (!m) continue; m.rotation.order = 'YXZ';
      wrap.visible = false; PROPS[name] = { wrap, m, s0 }; home(wrap, false); home(m); }
    SET.prop24 = (name, o = {}) => { const P = PROPS[name]; if (!P) return null; const { wrap, m, s0 } = P;
      if (o.parent && wrap.parent !== o.parent) o.parent.add(wrap);
      if (o.p) wrap.position.copy(o.p); wrap.scale.set(1, o.flat ?? 1, 1); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); m.scale.setScalar(s0 * (o.s ?? 1));
      wrap.visible = o.visible ?? true; wrap.updateMatrixWorld(true); return wrap; };
    SET.grip24 = name => { const P = PROPS[name]; if (!P) return null; P.wrap.updateMatrixWorld(true); const g = P.m.getObjectByName('Grip'); return g ? g.getWorldPosition(v3()) : new THREE.Box3().setFromObject(P.m).getCenter(v3()); };
    // Mia's red book stomped flat (20): call after SET.prop24('book', ...) of this frame; k 0..1 (the caller eases it >= 0.25 s)
    SET.bookFlat24 = (k = 1) => { const P = PROPS.book; if (!P) return; const b0 = new THREE.Box3().setFromObject(P.m); P.wrap.scale.y = 1 - 0.86 * Math.min(1, Math.max(0, k));
      P.wrap.updateMatrixWorld(true); const b1 = new THREE.Box3().setFromObject(P.m); P.wrap.position.y += b0.min.y - b1.min.y; P.wrap.updateMatrixWorld(true); };
    // the library books falling off the shelves (15): age = s since the ground jumps; book k waits 0.06 k, tips out (toward the
    // window), falls with g and lands flat on the floor (stays). Pure in age. home() restores them on every frame.
    const LB = (T24.libBooks || []).map((b, k) => ({ b, p0: b.position.clone(), r0: b.rotation.clone() }));
    LB.forEach(o => home(o.b));
    SET.libBooks24 = age => { LB.forEach((o, k) => { const t = age - 0.06 * k - (k % 3) * 0.03; if (t <= 0) return;
        const vz = -1.1 - 0.25 * (k % 3), vy = 0.6, y0 = o.p0.y, yLand = 0.12 + 0.17, tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * (y0 - yLand))) / 9.8, tt = Math.min(t, tl);
        const y = y0 + vy * tt - 4.9 * tt * tt, z = o.p0.z + vz * tt, w = Math.min(1, tt / tl);
        o.b.position.set(o.p0.x + 0.15 * Math.sin(k * 2.1) * tt, Math.max(yLand, y), z);
        o.b.rotation.set(o.r0.x + (PI / 2) * w * (k % 2 ? 1 : -1), o.r0.y + 0.6 * Math.sin(k) * w, 0); }); };
  }

  // ================================================================================================ EFFECTS (deterministic: pure functions of age / t)
  { const FX = SET.fx24 = {}; const fxG = new THREE.Group(); fxG.name = 'fx24'; world.add(fxG);
    const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = v3(), _v = v3(), UP = v3(0, 1, 0), ONE = v3(1, 1, 1);
    const hideAll = im => { _m.makeScale(0, 0, 0); for (let i = 0; i < im.count; i++) im.setMatrixAt(i, _m); im.instanceMatrix.needsUpdate = true; };
    // HOOF SPARKS (33 skid, 16 the hoof slam): 4 slots x 40 hot streaks, ballistic from the strike point, low over the cobbles
    const NS = 40, sparkIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 1, 0.04).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false, fog: false }), NS * 4);
    sparkIM.frustumCulled = false; sparkIM.name = 'fx24_sparks'; fxG.add(sparkIM);
    FX.sparks = (p, age, k = 0, dir = null) => { if (age < 0 || age > 0.9) return; for (let j = 0; j < NS; j++) { let a = hash(j, k + 1) * 2 * PI; if (dir) a = Math.atan2(dir.z, dir.x) + (hash(j, k + 1) - 0.5) * 1.6;
        const el = 0.15 + 0.7 * hash(j + 50, k), sp = 4 + 8 * hash(j + 90, k), vx = Math.cos(a) * Math.cos(el) * sp, vy = Math.sin(el) * sp, vz = Math.sin(a) * Math.cos(el) * sp, t = age;
        const x = p.x + vx * t, y = Math.max(p.y + 0.02, p.y + vy * t - 4.9 * t * t), z = p.z + vz * t, life = 0.3 + 0.5 * hash(j + 130, k), f = Math.max(0, 1 - t / life);
        _v.set(vx, vy - 9.8 * t, vz); const len = Math.min(0.8, 0.07 * _v.length()) * f; _q.setFromUnitVectors(UP, _v.clone().negate().normalize());
        _m.compose(_s.set(x, y, z), _q, v3(f > 0 ? 1 : 0, Math.max(1e-3, len), f > 0 ? 1 : 0)); sparkIM.setMatrixAt(k * NS + j, _m); } sparkIM.instanceMatrix.needsUpdate = true; };
    // DUST: 8 slots x 12 soft puffs rolling out over the ground; s = size (1 a hoof, 3 the gate burst)
    const NDu = 22, dustM = new THREE.MeshStandardMaterial({ color: 0xb8a48a, roughness: 1, transparent: true, opacity: 0.55, depthWrite: false });
    const dustIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 1), dustM, NDu * 8); dustIM.frustumCulled = false; dustIM.name = 'fx24_dust'; fxG.add(dustIM);
    FX.dust = (p, age, k = 0, sz = 1) => { if (age < 0 || age > 1.6 || k > 7) return; for (let j = 0; j < NDu; j++) { const a = j / NDu * 2 * PI + hash(j, k) * 0.6, r = sz * (0.15 + 1.2 * (1 - Math.exp(-3 * age)) * (0.6 + 0.6 * hash(j + 7, k)));
        const sc = sz * (0.4 + 1.5 * age) * (age < 1.1 ? 1 : Math.max(0, 1 - (age - 1.1) / 0.5)) * (0.6 + 0.5 * hash(j + 3, k));
        _m.compose(_s.set(p.x + Math.cos(a) * r, p.y + 0.12 * sz + 0.5 * sz * age * hash(j + 11, k), p.z + Math.sin(a) * r), _q.identity(), v3(sc, sc * 0.75, sc)); dustIM.setMatrixAt(k * NDu + j, _m); }
      dustIM.instanceMatrix.needsUpdate = true; };
    // PEBBLES: the rumble (2, 15): grit + pebbles hopping on the cobbles round c in radius r (pure in t)
    const NP = 70, pebIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.06, 0), M(0x8a7e70), NP); pebIM.frustumCulled = false; pebIM.castShadow = true; pebIM.name = 'fx24_pebbles'; fxG.add(pebIM);
    FX.pebbles = (c, t, amp = 1, R = 2.2) => { for (let j = 0; j < NP; j++) { const a = hash(j, 3) * 2 * PI, r = 0.3 + R * Math.sqrt(hash(j, 4)), f = 7 + 6 * hash(j, 5), ph = hash(j, 6) * 6.28;
        const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, gy = T0.y + gh24(z - T0.z) + (Math.abs(x - T0.x) > 6 && z - T0.z < 140 ? 0.15 : 0.02);
        const hop = amp * 0.12 * Math.max(0, Math.sin(t * f + ph)) ** 2 * (0.5 + hash(j, 8)), jit = amp * 0.012 * Math.sin(t * 23 + j);
        _m.compose(_s.set(x + jit, gy + 0.05 + hop, z), _q.setFromEuler(new THREE.Euler(t * f * 0.7 * amp + j, j, 0)), ONE.clone().multiplyScalar(0.6 + 0.9 * hash(j, 9))); pebIM.setMatrixAt(j, _m); }
      pebIM.instanceMatrix.needsUpdate = true; };
    // SPLINTERS: the gate burst (15): 30 wood shards flung south out of the opening, tumbling, landing on the street
    const NW = 30, splIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.05, 0.6), M(0x7a5636), NW); splIM.frustumCulled = false; splIM.castShadow = true; splIM.name = 'fx24_splinters'; fxG.add(splIM);
    FX.splinters = (p, age) => { if (age < 0) return; for (let j = 0; j < NW; j++) { const vx = (hash(j, 21) - 0.5) * 10, vy = 2 + 5 * hash(j, 22), vz = 5 + 9 * hash(j, 23);
        const zl = p.z + vz * 2, gyz = z => T0.y + gh24(z - T0.z) + 0.04;
        let t = age, y = p.y + vy * t - 4.9 * t * t, z = p.z + vz * t; const land = y <= gyz(z); if (land) { for (let q = 0; q < 2.5; q += 0.01) { const yy = p.y + vy * q - 4.9 * q * q, zz = p.z + vz * q; if (yy <= gyz(zz)) { t = q; break; } } z = p.z + vz * t; y = gyz(z); }
        const sc = 0.6 + 0.9 * hash(j, 24); _m.compose(_s.set(p.x + vx * t, y, z), _q.setFromEuler(new THREE.Euler(land ? PI / 2 : t * 9 + j, j * 1.7, land ? 0 : t * 6)), v3(sc, sc, sc)); splIM.setMatrixAt(j, _m); }
      splIM.instanceMatrix.needsUpdate = true; };
    // RING: a low dust shock ring off the BOOM / a hoof slam (age 0..0.8): one torus of puffs expanding over the ground
    const NR = 24, ringIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 1), dustM, NR); ringIM.frustumCulled = false; ringIM.name = 'fx24_ring'; fxG.add(ringIM);
    FX.ring = (p, age, R = 3) => { if (age < 0 || age > 0.9) return; for (let j = 0; j < NR; j++) { const a = j / NR * 2 * PI, r = R * (0.3 + 1.2 * (1 - Math.exp(-4 * age))), sc = (0.7 + 1.6 * age) * Math.max(0, 1 - age / 0.9);
        _m.compose(_s.set(p.x + Math.cos(a) * r, p.y + 0.2, p.z + Math.sin(a) * r), _q.identity(), v3(sc, sc * 0.6, sc)); ringIM.setMatrixAt(j, _m); } ringIM.instanceMatrix.needsUpdate = true; };
    FX.reset = () => { hideAll(sparkIM); hideAll(dustIM); hideAll(pebIM); hideAll(splIM); hideAll(ringIM); };
    FX.reset(); RESET.push(FX.reset); }
  // the mountain RUMBLE as a camera offset (metres; the act adds it to its lens P): two incommensurate shakes, pure in t
  SET.rumble24 = (t, amp = 1) => v3(amp * 0.035 * (Math.sin(t * 31.0) + 0.6 * Math.sin(t * 53.0 + 1.3)), amp * 0.025 * (Math.sin(t * 41.0 + 0.4) + 0.5 * Math.sin(t * 67.0)), amp * 0.02 * Math.sin(t * 37.0 + 2.1));
  // (29) an optional faint chalk CHARGE LINE on the cobbles along x 0 from the gate to the door (off by default: the act decides)
  { const g = new THREE.PlaneGeometry(0.35, 1, 1, 1); g.rotateX(-PI / 2); const N = 88, im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xfff2d0, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), N);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let k = 0; k < N; k++) { const z = 2 + k * 2.0, y = (z < 146 ? gh24(z) + 0.05 : 0.05) + (z > 171 ? L.bank.platY : 0), sl = z < 146 ? Math.atan(L.HG / (L.ramp[1] - L.ramp[0])) : 0;
      q.setFromAxisAngle(v3(1, 0, 0), sl); m4.compose(tn(0, y, z), q, v3(1, 1, 1.2)); im.setMatrixAt(k, m4); }
    im.frustumCulled = false; im.name = 'ChargeLine24'; im.visible = false; world.add(im); T24.chargeLine = im;
    SET.chargeLine24 = (k = 0) => { im.visible = k > 0; im.material.opacity = 0.55 * Math.min(1, k); }; }

  // ================================================================================================ WARM WINDOWS by look (a proxy in E.windowMats:
  // look() calls setWindows(k) on every frame's look AFTER curLookName is set: the proxy lights the town by GLOW24[look])
  const GLOW24 = { fdusk: 0.85, fnight: 1.1, fday: 0.0, fdawn: 0.5, fsunset: 0.5, fgold: 0.4, froom: 0.6 };
  const applyGlow = name => { const look = name || 'fdusk', k = GLOW24[look] ?? 0;
    for (const m of T24.winMats) m.emissiveIntensity = k * (m.userData.k || 1.2);
    for (const l of T24.shopLights || []) l.intensity = k * 6; if (T24.hallLight) T24.hallLight.intensity = 30 * (look === 'fday' ? 0.4 : 1); };
  if (E.windowMats) E.windowMats.push({ emissive: { set() {} }, set emissiveIntensity(v) { applyGlow(E.curLookName); }, get emissiveIntensity() { return 0; } });
  SET.frame24 = look => applyGlow(look || E.curLookName);   // (kept from town24: an explicit call is harmless)
  applyGlow('fdusk');

  // ================================================================================================ PER-FRAME DEFAULTS
  SET.worldReset24 = () => { for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
    SET.door24({}); SET.awning24(0); SET.gate24(0); if (T24.gateBarFly) T24.gateBarFly.visible = false; SET.townSign24(0); T24.truck.set({ crush: 1 }); SET.chargeLine24(0);
    if (SET.barber24) SET.barber24(E.T || 0); for (const f of RESET) f(); };
  { const prev = SET.qaReset22; SET.qaReset22 = (...a) => { if (prev) prev(...a); SET.worldReset24(); }; }
  // (world24) THE GROUND for feet (SET.gy, cast17's raycast takes the FIRST floor box holding (x, z) from 0.5 m over its top with an
  // 8 m reach: on this 12 m slope that misses or lands on the grass under the street). Inside the town: the HIGHEST world24 floor
  // under (x, z) (at or below y0 + 0.5 when y0 is given), raycast over the whole height; elsewhere the previous SET.gy.
  { const prevGy = SET.gy, rc = new THREE.Raycaster(), DN = v3(0, -1, 0), o = v3(), FL = T24.floors;
    SET.gy = (x, z, y0) => { const lx = x - T0.x, lz = z - T0.z;
      if (Math.abs(lx) < 320 && lz > -330 && lz < 260) { rc.set(o.set(x, y0 !== undefined ? y0 + 0.5 : T0.y + 420, z), DN); rc.far = 900;
        const h = rc.intersectObjects(FL, false).find(q => q.object.visible !== false && q.face && q.face.normal.y > -0.2); if (h) return h.point.y; }
      return prevGy ? prevGy(x, z, y0) : T0.y; };
    SET.gy24 = SET.gy; }
  if (SET.groundSafe22) SET.groundSafe22(T24.floors.filter(f => /grass|road|walk|plaza|apron|alley/.test(f.name)), []);
  if (SET.desatWorld) { const skip = new Set(E.world.children.filter(c => c !== ROOT)); SET.desatWorld(skip); }
  SET.worldReset24();
  return T24;
}

// ================================================================================================================== THE DOOR
// A Reflector disc (the steel's mirror face) + a steel drum (rim, 28 bolts, horn dents as darker crescents + warp in the shader),
// the spoked WHEEL on the inner face. SET.door24(o): o.open 0..1 (0 shut .. 1 = 100 deg open), o.refl 0..1 (mirror strength;
// design: 0.30 in the wides before 26, 0.92 in 26-27), o.warp (dent warp of the reflection, 0..1), o.blur (0..1),
// o.paint 0..1 (the dull brown paint of 36-37: kills the mirror), o.dents n (how many dents show: 5 old + the new one of shot 0).
function door24(E, H, bankGrp) {
  const { THREE, v3, PI, SET, Reflector, WIDTH, HEIGHT } = E;
  const { M, rb, ctex } = H; const L = LAYOUT24, Dd = L.door, tn = SET.tn;
  const piv = new THREE.Group(); piv.name = 'BankDoor24'; piv.position.copy(tn(Dd.c[0] + Dd.hingeX, Dd.c[1], L.bank.front - 0.02)); bankGrp.add(piv);
  const disc = new THREE.Group(); disc.position.set(-Dd.hingeX, 0, 0); piv.add(disc);
  // the dent map (height, 0.5 = flat): 6 horn-shaped crescent dents (two side by side = one butt), shared by the shader + decal
  const DENTS = [[-0.95, 0.45, 0.9, 0.3], [0.85, 0.5, 0.8, -0.2], [-0.2, -0.85, 0.85, 0.1], [1.25, -0.6, 0.7, 0.6], [-1.45, -0.35, 0.65, -0.5], [0.2, 0.15, 1.0, 0.0]];
  // (world24) R = the 5 OLD dents, G = the NEW dent (the centre one, shot 0 / 34: faded in by o.dent), B = 128
  const dentDraw = list => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), w = 512, h = 512; g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, w, h);
    list.forEach(([x, y, s, a]) => { const cx = w / 2 + x / (Dd.r * 2) * w, cy = h / 2 - y / (Dd.r * 2) * h, R = s / (Dd.r * 2) * w * 0.55;
      for (const off of [-0.55, 0.55]) { const gr = g.createRadialGradient(cx + off * R * Math.cos(a), cy + off * R * Math.sin(a), 0, cx + off * R * Math.cos(a), cy + off * R * Math.sin(a), R);
        gr.addColorStop(0, 'rgba(40,40,40,0.85)'); gr.addColorStop(0.7, 'rgba(90,90,90,0.4)'); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr;
        g.beginPath(); g.ellipse(cx + off * R * Math.cos(a), cy + off * R * Math.sin(a), R * 0.8, R * 1.15, a + off, 0, 2 * PI); g.fill(); } }); return g.getImageData(0, 0, w, h).data; };
  const dOld = dentDraw(DENTS.slice(0, 5)), dNew = dentDraw(DENTS.slice(5));
  const dentTex = ctex(512, 512, (g, w, h) => { const id = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { id.data[4 * i] = dOld[4 * i]; id.data[4 * i + 1] = dNew[4 * i]; id.data[4 * i + 2] = 128; id.data[4 * i + 3] = 255; } g.putImageData(id, 0, 0); });
  dentTex.colorSpace = THREE.NoColorSpace; dentTex.wrapS = dentTex.wrapT = THREE.ClampToEdgeWrapping;
  const steelTex = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b8bcc0'); gr.addColorStop(1, '#8e9296'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 520; k++) { g.strokeStyle = k % 3 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; g.lineWidth = 1; const r = 40 + (k * 7) % 220; g.beginPath(); g.arc(w / 2, h / 2, r, (k * 0.37) % 6, (k * 0.37) % 6 + 0.8); g.stroke(); } });
  const brownTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#6e5038'; g.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.03)'; g.fillRect((k * 53) % w, 0, 3, h); } });
  const shader = {
    name: 'BankSteel24',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
      uK: { value: 0.3 }, uWarp: { value: 0.5 }, uBlur: { value: 0.4 }, uPaint: { value: 0 }, uBand: { value: 0 }, uNew: { value: 1 }, uGlint: { value: 0 }, uGPos: { value: 0 }, uShade: { value: 1.0 }, uSteel: { value: steelTex }, uDent: { value: dentTex }, uBrown: { value: brownTex },
      uTint: { value: new THREE.Color(0xc8ccd2) }, uCon: { value: 1.0 }, uR: { value: Dd.r - 0.1 }, ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) },
    vertexShader: /* glsl */`
      uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vL;
      #include <common>
      #include <fog_pars_vertex>
      void main() { vUv = textureMatrix * vec4(position, 1.0); vL = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tDiffuse, uSteel, uDent, uBrown; uniform float uK, uWarp, uBlur, uPaint, uShade, uCon, uBand, uNew, uGlint, uGPos; uniform vec3 uTint;
      varying vec4 vUv; varying vec2 vL;
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        float e = 1.0 / 512.0; vec2 dk = vec2(1.0, uNew);
        float hC = 0.5 + dot(texture2D(uDent, vL).rg - 0.5, dk);
        vec2 gr = vec2(dot(texture2D(uDent, vL + vec2(e * 3.0, 0.0)).rg - texture2D(uDent, vL - vec2(e * 3.0, 0.0)).rg, dk), dot(texture2D(uDent, vL + vec2(0.0, e * 3.0)).rg - texture2D(uDent, vL - vec2(0.0, e * 3.0)).rg, dk));
        // a gentle all-over bulge (the door is a slightly domed, hand-beaten disc) + the dents: both warp the reflection
        vec2 c = vL - 0.5; vec2 bulge = c * dot(c, c) * 0.9;
        vec4 p = vUv; p.xy += (gr * 2.2 + bulge) * uWarp * p.w;
        float b = uBlur * 0.012 * p.w;
        vec3 r = texture2DProj(tDiffuse, p).rgb * 0.4 + texture2DProj(tDiffuse, p + vec4(b, 0., 0., 0.)).rgb * 0.15 + texture2DProj(tDiffuse, p - vec4(b, 0., 0., 0.)).rgb * 0.15
               + texture2DProj(tDiffuse, p + vec4(0., b, 0., 0.)).rgb * 0.15 + texture2DProj(tDiffuse, p - vec4(0., b, 0., 0.)).rgb * 0.15;
        r = max(vec3(0.0), (r - 0.18) * uCon + 0.18);
        vec3 steel = texture2D(uSteel, vL).rgb * uShade * 0.42;
        float dent = clamp((0.5 - hC) * 2.0, 0.0, 1.0);
        float lit = clamp(dot(gr, vec2(-1.0, 1.0)) * 3.0, -0.35, 0.35);
        vec3 col = mix(steel, r * uTint, uK) * (1.0 - dent * 0.42) * (1.0 + lit);
        // a moving highlight (26+ only: uGlint 0 before): a soft diagonal band sliding across the disc
        float gd = (vL.x + vL.y) * 0.7071 - uGPos; col += vec3(1.0, 0.97, 0.9) * uGlint * 0.55 * exp(-gd * gd * 90.0);
        // the dull brown paint: all over (uPaint) or painted from the top down to the fraction uBand (36: the roller's wet edge)
        float edge = 1.0 - uBand; float bandK = uBand > 0.0 ? smoothstep(edge - 0.012, edge + 0.012, vL.y) : 0.0; float pk = max(uPaint, bandK);
        vec3 brown = texture2D(uBrown, vL * 3.0).rgb * uShade * (1.0 - dent * 0.25);
        float wet = uBand > 0.0 && uBand < 1.0 ? exp(-pow((vL.y - edge - 0.02) * 40.0, 2.0)) : 0.0; brown = brown * (1.0 - 0.25 * wet) + vec3(0.12, 0.08, 0.05) * wet * 0.3;
        col = mix(col, brown, pk);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` };
  const mir = new Reflector(new THREE.CircleGeometry(Dd.r - 0.1, 72), { textureWidth: Math.round((WIDTH || 540) * 0.75), textureHeight: Math.round((HEIGHT || 960) * 0.75), clipBias: 0.003, shader });
  mir.material.fog = true; mir.name = 'BankDoorMirror'; mir.rotation.y = PI; mir.position.set(0, 0, -0.012); disc.add(mir); if (E.hookReflector) E.hookReflector(mir);
  // in-world TEXT never shows mirrored in the steel (banner, shop signs, the town sign): hidden for the mirror's own render only
  { const NR = SET.T24.noRefl = SET.T24.noRefl || [], prev = mir.onBeforeRender; mir.onBeforeRender = function (...a) { const was = NR.map(o => o.visible); NR.forEach(o => { o.visible = false; }); prev.apply(this, a); NR.forEach((o, i) => { o.visible = was[i]; }); }; }
  // steel drum (thickness), rim ring + bolts, inner face + the spoked wheel
  const steelM = M(0x9ea2a8, { metalness: 0.75, roughness: 0.38 }), darkM = M(0x5a5e62, { metalness: 0.7, roughness: 0.45 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(Dd.r, Dd.r, Dd.thick, 72, 1, true), steelM); drum.rotation.x = PI / 2; drum.position.z = Dd.thick / 2; disc.add(drum);
  const back = new THREE.Mesh(new THREE.CircleGeometry(Dd.r, 72), darkM); back.position.z = Dd.thick; disc.add(back);
  const rim = new THREE.Mesh(new THREE.RingGeometry(Dd.r - 0.12, Dd.r + 0.02, 72, 1), steelM); rim.rotation.y = PI; rim.position.z = -0.02; disc.add(rim);
  const rimT = new THREE.Mesh(new THREE.TorusGeometry(Dd.r - 0.06, 0.09, 8, 72), steelM); rimT.position.z = -0.03; disc.add(rimT);
  const boltG = new THREE.SphereGeometry(0.13, 10, 6, 0, 2 * PI, 0, PI / 2); const bolts = new THREE.InstancedMesh(boltG, darkM, 28); const mm = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -PI / 2);
  for (let k = 0; k < 28; k++) { const a = k / 28 * 2 * PI; mm.compose(v3(Math.cos(a) * (Dd.r - 0.32), Math.sin(a) * (Dd.r - 0.32), -0.02), q, v3(1, 1, 1)); bolts.setMatrixAt(k, mm); } bolts.castShadow = true; disc.add(bolts);
  // the hinge knuckles on the east edge
  for (const y of [-1.8, 0, 1.8]) { const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 14), darkM); kn.position.set(Dd.hingeX + 0.05, y, 0.1); disc.add(kn); }
  // the WHEEL (inner face): rim torus, 6 spokes with knobs, a hub; a locking bar
  const wheel = new THREE.Group(); wheel.name = 'DoorWheel'; wheel.position.set(0, -0.6, Dd.thick + 0.35); disc.add(wheel);   // (QA gate r1) 0.6 m below the disc centre: at the centre (4.3 m up) Mr. Platt's grips on the lower rim (cast24 wheel24) were a whole arm from his shoulders in the wheel's plane, so the solve stood him IN that plane, his head among the spokes under the hub (L21)
  const wr = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 10, 48), steelM); wheel.add(wr);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8), steelM); sp.position.set(Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0); sp.rotation.z = a - PI / 2; wheel.add(sp);
    const kb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), darkM); kb.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0); wheel.add(kb); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16), darkM); hub.rotation.x = PI / 2; hub.position.z = -0.3; wheel.add(hub);   // (QA gate r1) set back 0.15 (its face just behind the spokes): Mr. Platt's face is ~0.12 m in front of them in L21
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 10), darkM); axle.rotation.x = PI / 2; axle.position.set(0, -0.6, Dd.thick + 0.15); disc.add(axle);
  const D = { piv, disc, mir, wheel, u: mir.material.uniforms };
  const piv0 = piv.position.clone();
  SET.door24 = (o = {}) => { piv.rotation.y = -(o.open ?? 0) * 1.75; wheel.rotation.z = o.wheel ?? 0;
    const sh = o.shake || 0; piv.position.set(piv0.x + sh * 0.35, piv0.y + sh * 0.2, piv0.z + Math.abs(sh) * 0.5);   // the BOOM shudder (pushed in)
    const u = D.u; u.uK.value = o.refl ?? 0.3; u.uWarp.value = o.warp ?? 0.5; u.uBlur.value = o.blur ?? 0.4; u.uPaint.value = o.paint ?? 0; u.uShade.value = o.shade ?? 1.0; u.uCon.value = o.con ?? 1.0;
    u.uBand.value = o.band ?? 0; u.uNew.value = o.dent ?? 1; u.uGlint.value = o.glint ?? 0; u.uGPos.value = o.gpos ?? 0.7;
    mir.visible = o.mirror !== false; piv.updateMatrixWorld(true); return D; };
  SET.doorC24 = () => mir.getWorldPosition(v3());
  // the BOOM from the age (s) since the forehead hit: a fast decaying shudder (<= 6 cm, gone in ~0.5 s) + the new dent pressing in
  // over the first 0.08 s (the hit frame itself reads; before the hit pass dent 0 for shot 0's new dent)
  SET.boom24 = age => age < 0 ? { shake: 0, dent: 0 } : { shake: 0.06 * Math.exp(-age * 7) * Math.sin(age * 55), dent: Math.min(1, age / 0.08) };
  SET.door24({});
  return D;
}

// ================================================================================================================ THE TRUCK
// A pastel ice-cream truck (cab + serving box, a cone sign on the roof, a serving window + awning, wheels, a CHROME side panel on
// the street side) with one huge HORN-SHAPED DENT crushing its middle. truck.crush(k) 0 = the shiny pre-crush truck (28's flash),
// 1 = crushed flat (as parked). Local: origin on the ground mid-axles, FORWARD +z (nose), RIGHT -x = the kerb side.
function truck24(E, H) {
  // (review 0) the MODELLED truck: assets/t24_truck.glb (src/models/t24_truck.py): a rounded van body with wheel arches, cab windows,
  // chrome bumpers / grille / headlights / mirrors, a serving hatch + striped flap + menu board, tread tyres with hubcaps, the roof
  // cone sign, the street-side CHROME PANEL, the ICE CREAM sign; ONE body mesh with a glTF MORPH 'Crush' (the horn-shaped dent:
  // a ridged spiral imprint over a bowl on the street side, the roof caved, the kerb side bulging). crush(k) = the morph weight;
  // the dent's paint darkens with k (vertex colours from the morph delta). Falls back to nothing if the GLB is missing.
  const { THREE, v3, PI } = E; const { LOADED } = H;
  const root = new THREE.Group(); root.name = 'Truck24';
  const g = LOADED.t24_truck; const body = new THREE.Group(); body.name = 'Truck24BodyG'; root.add(body);
  const T = { root, body, chrome: null, crush: null, k: -1, morphs: [] };
  if (!g) { console.warn('world24: no t24_truck'); T.crush = () => {}; T.set = () => {}; T.mirror = { visible: false }; return T; }
  const sc = g.scene.clone(true); body.add(sc);
  let cone = null, chromeE = null;
  sc.traverse(n => { if (n.name === 'Cone24') cone = n; if (n.name === 'Chrome24') chromeE = n;
    if (!n.isMesh) return; n.castShadow = true; n.receiveShadow = true; n.material = n.material.clone();
    if (/chrome/.test(n.material.name)) { T.chrome = n; n.material.envMapIntensity = 1.2; }
    if (n.morphTargetInfluences && n.geometry.morphAttributes.position) {
      const P = n.geometry.attributes.position, D = n.geometry.morphAttributes.position[0], rel = n.geometry.morphTargetsRelative;
      const mag = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const dx = D.getX(i) - (rel ? 0 : P.getX(i)); mag[i] = P.getX(i) < 0 ? Math.max(0, dx) : 0; }   // the street-side DENT depth (not the squash)
      // the morph NORMALS are rebuilt here from the two shapes (the exported ones were garbage on some undeformed vertices: black
      // streaks on the skirt mid-crunch): base normals + (crushed normals - base normals) as a relative morph normal
      { const gq = n.geometry; gq.computeVertexNormals(); const N0 = gq.attributes.normal.array.slice(); const tmp = gq.clone(); const TP = tmp.attributes.position;
        for (let i = 0; i < TP.count; i++) TP.setXYZ(i, P.getX(i) + (D.getX(i) - (rel ? 0 : P.getX(i))), P.getY(i) + (D.getY(i) - (rel ? 0 : P.getY(i))), P.getZ(i) + (D.getZ(i) - (rel ? 0 : P.getZ(i))));
        tmp.morphAttributes = {}; tmp.computeVertexNormals(); const N1 = tmp.attributes.normal.array; const dn = new Float32Array(N0.length); for (let i = 0; i < dn.length; i++) dn[i] = N1[i] - N0[i];
        gq.morphAttributes.normal = [new THREE.BufferAttribute(dn, 3)]; if (!rel) { gq.morphTargetsRelative = true; const dp = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { dp[3 * i] = D.getX(i) - P.getX(i); dp[3 * i + 1] = D.getY(i) - P.getY(i); dp[3 * i + 2] = D.getZ(i) - P.getZ(i); } gq.morphAttributes.position = [new THREE.BufferAttribute(dp, 3)]; } tmp.dispose(); }
      n.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.count * 3).fill(1), 3)); n.material.vertexColors = true; n.material.needsUpdate = true;
      T.morphs.push({ n, mag }); } });
  const cone0 = cone ? cone.position.clone() : null;
  T.crush = (k = 1) => { k = Math.max(0, Math.min(1, k)); if (T.k === k) return;
    for (const { n, mag } of T.morphs) { n.morphTargetInfluences[0] = k; const C = n.geometry.attributes.color;
      for (let i = 0; i < mag.length; i++) { const d = Math.min(1, mag[i] / 0.6), sh = 1 - k * (0.5 * d + 0.1 * d * d * Math.sin(i * 12.9898) ** 2); C.setXYZ(i, sh, sh * 0.97, sh * 0.95); }
      C.needsUpdate = true; }
    // the roof cone sign: knocked over onto the caved roof (tipped toward the kerb, its foot on the dropped roof)
    if (cone) { cone.position.set(cone0.x + 0.55 * k, cone0.y - 0.95 * k, cone0.z); cone.rotation.set(0.2 * k, 0, -1.12 * k); }   // (three space: -z rotation tips it toward +x = the kerb)
    if (T.chrome) { T.chrome.material.roughness = 0.12 + 0.4 * k; T.chrome.material.metalness = 1 - 0.25 * k; }
    T.k = k; };
  // the shiny truck's chrome side as a MIRROR (28: "a Ram in its side"): a Reflector on the panel's street face, off unless asked
  { const { Reflector, WIDTH, HEIGHT } = E; const rf = new Reflector(new THREE.PlaneGeometry(3.25, 1.36), { textureWidth: Math.round((WIDTH || 540) * 0.5), textureHeight: Math.round((HEIGHT || 960) * 0.5), color: 0xd8dde4, clipBias: 0.003 });
    sc.updateMatrixWorld(true); const cp = chromeE ? chromeE.getWorldPosition(v3()) : v3(-1.31, 2.42, -1.1); root.worldToLocal(cp);
    rf.position.set(cp.x - 0.008, cp.y, cp.z); rf.rotation.y = -PI / 2; rf.name = 'TruckMirror24'; rf.visible = false; body.add(rf); if (E.hookReflector) E.hookReflector(rf); T.mirror = rf; }
  T.set = (o = {}) => { T.crush(o.crush ?? 1); T.mirror.visible = !!o.mirror && (o.crush ?? 1) < 0.02; };
  T.crush(1);
  return T;
}
