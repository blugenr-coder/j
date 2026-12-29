// s24 "Get To The Bank" - DESIGN BLOCK-IN of the sets (web/story/m24/town24.js). docs/ASSETS.md + docs/STAGING.md "B. Layout".
// All sets at their FINAL coordinates. NOT wired into sets.js yet: the sets part imports it and calls town24(E) in cast() after the
// cast (then removes the STUB set); web/test/design24.js calls it itself.
//
// FRAME: town-local coords round T0 = world (0, 0, -4000); SET.tn(x, y, z) -> world v3. x EAST, y up, z SOUTH (= DOWNHILL).
//   GROUND h(z) = SET.gh24(z): 12.0 at the MOUNTAIN GATE (z <= 4), one constant grade (8.45 %) down to 0 at z 146, flat beyond
//   (the bank plaza). MAIN STREET is ruler-straight along the z axis: road x -6..6 (cobbles), walks x +-6..+-9.5 (+0.15).
//   MOUNTAIN GATE   wall across z 0 (x -70..70, 9 m above h), towers at x +-9.5, a wooden double gate x -7..7, 10.5 m tall; leaves
//                   hinge at x +-7 and burst open SOUTH (into town). Behind it the zig-zag DIRT PATH climbs the MOUNTAIN (peak
//                   ~(0, 300, -340)); THE LEDGE (35) on a switchback at about (34, 118, -128).
//   SHOPS (fronts on x +-9.6, 12 m deep, two storeys + parapet). WEST row (fronts face east), from the top: LIBRARY z 10..30
//                   (big window + reading nook), HATS, BARBER z 42..54 (pole at the door), TOYS, BAKERY z 66..78 (bread in the
//                   window), GROCER, POST OFFICE, CAFE, TAILOR (z 126..140). EAST row: INN, FLOWERS, CLOCKS, SHOES, HARDWARE,
//                   CANDY, FABRIC, BOOTS, MARKET. The crushed ICE-CREAM TRUCK at the east kerb, centre (4.1, h, 100), nose south.
//   PLAZA           z 140..171 flat, x -22..22, cobbles; the banner GET TO THE BANK across at z 170.2 (y 8.9, centre x 2.2, poles x -3.4 / 7.8) on two poles.
//   THE BANK        faces NORTH straight up the street. Front wall plane z 176 (x -9..9), body to z 194, four steps z 171..176
//                   (rise 0.3 each, platform y 1.2), four columns (x +-4.6, +-8.1, z 174.6), entablature y 11.2..12.6 with BANK.
//                   THE ROUND STEEL DOOR: centre (0, 4.3, 176), r 3.0, 0.6 thick, hinge on its EAST edge (x 3.0): open(a) swings
//                   the free (west) edge out to the north. Front = a planar mirror (Reflector) whose strength / warp is per shot:
//                   SET.door24({ open, refl, warp, blur, paint }). The STRIPED AWNING: hinge y 8.6 at z 175.7, panel 7.2 x 7.35,
//                   propped at 120 deg (tip ~(0, 12.3, 169.4)) by a ROPE to a latch cleat on the WEST inner column (x -4.6, y 3.9).
//                   SET.awning24(k) k 0 propped .. 1 down flat over the door. THE ALLEY east of the bank x 9.2..13.2, the flat
//                   CARDBOARD BOX PILE at (11.2, 0, 173.8). Interior hall z 176.6..193 (lit), people inside.
//   TOWN SIGN (37)  (-13.2, 0, 166.5), facing north: "NOBODY POLISHES / THE BANK DOOR" (hidden by default; SET.townSign24(1)).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const T24_OWN = ['st_lamp_classic', 't21_barber_pole', 'in_bookshelf_full', 'in_rug', 'in_lamp_table', 'in_plant_pot', 'gd_pillow',
  't14_prop_boule', 't14_prop_baguette', 't22_bread', 't14_prop_bread_rack', 't14_mtn_ledge', 't14_mtn_rocks', 'nt_pine_tall', 'nt_bush_round', 'nt_oak2',
  'st_bench_park', 't21_book_red', 't21_book_yellow', 't19_armchair', 'st_trashcan', 'st_planter', 't18_grocery', 't19_bus', 't18_orange'];
const LOADED = {};
await Promise.all(T24_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('town24: no ' + n); } }));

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

export function town24(E) {
  const { THREE, v3, PI, world, SET } = E;
  const L = LAYOUT24, T0 = v3(...L.T0);
  SET.MAP = SET.MAP || {}; SET.MAP.Town24 = T0;
  const tn = SET.tn = (x, y, z) => v3(T0.x + x, T0.y + y, T0.z + z);
  SET.gh24 = gh24; SET.mtnH24 = mtnH;
  const T24 = SET.T24 = { L, floors: [], winMats: [], shops: {}, signs: [] };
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
    strip('town24_road', L.road[0], L.road[1], 0, 146.5, 0.02, cobble(3, 146 / 4));
    for (const sx of [-1, 1]) { strip('town24_walk' + sx, sx > 0 ? 6 : -9.6, sx > 0 ? 9.6 : -6, 0, 140, 0.15, M(0xffffff, { map: tex('concrete_col.jpg', 1.4, 140 / 2.6) }));
      const kg = new THREE.PlaneGeometry(140, 0.13, 70, 1); const K = kg.attributes.position;
      for (let i = 0; i < K.count; i++) { const z = K.getX(i) + 70; K.setXYZ(i, 0, gh24(z) + 0.085 + K.getY(i), z); } kg.computeVertexNormals();
      const km = new THREE.Mesh(kg, M(0xb4b0a8, { map: tex('concrete_col.jpg', 50, 0.1), side: THREE.DoubleSide })); km.position.copy(tn(sx * 6.0, 0, 0)); km.name = 'town24_kerb'; world.add(km); }
    // the gate apron (flat y 12 for z -6..4) and the plaza (flat y 0)
    const pz = L.plaza, plz = new THREE.Mesh(new THREE.PlaneGeometry(pz.x[1] - pz.x[0], 40), cobble(11, 10)); plz.rotation.x = -PI / 2;
    plz.position.copy(tn(0, 0.025, 146 + 20)); plz.receiveShadow = true; plz.name = 'town24_plaza'; world.add(plz); floor(plz);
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
    const m = new THREE.Mesh(g, M(0xffffff, { vertexColors: true, map: rockTex('#a49a92', '#7e746e', 3, [90, 90]) })); m.position.copy(T0); m.receiveShadow = true; m.castShadow = false; m.name = 'town24_mountain'; world.add(m); floor(m);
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
    const nearPath = (x, z) => path.some(([px, pz]) => Math.hypot(px - x, pz - z) < 6);
    for (let k = 0; k < 90; k++) { const x = (rnd() - 0.5) * 300, z = -12 - rnd() * 200; if (nearPath(x, z) || Math.abs(x) < 12 && z > -20) continue; const y = mtnH(x, z); if (y - HG > 140) continue;
      if (rnd() < 0.6) put('nt_pine_tall', tn(x, y - 0.3, z), rnd() * 6, 1.2 + rnd() * 1.2); else put('t14_mtn_rocks', tn(x, y - 0.4, z), rnd() * 6, 2.0 + rnd() * 3.0, { node: ['rock_a', 'rock_b', 'rock_c', 'rock_d', 'rock_e', 'rock_f', 'rock_g', 'crag_a', 'crag_b', 'crag_c'][k % 10] }); }
    // far ranges (dusk silhouettes)
    for (let k = 0; k < 9; k++) { const a = -1.3 + k * 0.33, r = 760 + 60 * Math.sin(k * 2.1), h = 160 + 70 * Math.sin(k * 1.7 + 1);
      const m2 = new THREE.Mesh(new THREE.ConeGeometry(220, h, 7), M(0x7a7088, { flatShading: true })); m2.position.copy(tn(Math.sin(a) * r, h / 2 - 5, -200 - Math.cos(a) * r)); m2.rotation.y = k; m2.name = 'town24_far'; world.add(m2); }
    // low hills round the town (south / sides)
    for (let k = 0; k < 10; k++) { const a = PI * 0.25 + k / 10 * PI * 1.5, r = 520;
      const m2 = new THREE.Mesh(new THREE.SphereGeometry(130, 18, 8, 0, 2 * PI, 0, PI / 2), M(0x56704c, { map: tex('grass_col.jpg', 18, 6) }));
      m2.scale.set(1.4, 0.32, 0.7); m2.position.copy(tn(Math.sin(a) * r, -2, 90 + Math.cos(a) * r)); m2.rotation.y = a; world.add(m2); }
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
      put('st_lamp_classic', v3(sx * (G.towerX - 3.6), 0, 3.4), 0, 1.1, { parent: grp }); }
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
    SET.gate24 = (k = 0) => { // k 0 shut .. 1 burst wide open (leaves 100 deg); the bar flies off with k
      const a = Math.min(1.75, k * 1.75); T24.leaves[0].rotation.y = a; T24.leaves[1].rotation.y = -a; bar.visible = k < 0.05; };
    SET.gate24(0);
  }

  // ================================================================================================ SHOPS (two storeys, flat parapet fronts)
  const PALW = ['#d8c4a0', '#c9d6dc', '#e0b8a8', '#cfdab8', '#e6d2b0', '#bcc4d8', '#dcc8d8', '#d0bca4'];
  const SIGNC = [['#2c3e5a', '#f6e6b8'], ['#6a2a2a', '#f8e0b0'], ['#2e5a3a', '#f2ecd0'], ['#4a3a6a', '#f6e8c8'], ['#5a4026', '#f6e2b0']];
  const glassM = M(0x9cb8c8, { roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.32, depthWrite: false });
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
    sign.position.set(0, H1 - 0.55, -0.32); grp.add(sign); const sbk = rb(Math.min(Wd - 1.2, 9.2), 1.1, 0.25, trimM, 0.04); sbk.position.set(0, H1 - 0.55, -0.18); grp.add(sbk);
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
    // side walls of the ground floor box (the room's sides are inside), back fill between room and body
    for (const s of [-1, 1]) { const sw = rb(0.3, H1, 3.8, wall, 0.03); sw.position.set(s * (Wd / 2 - 0.2), H1 / 2, 1.9); grp.add(sw); }
    const midFill = rb(Wd - 0.4, H1, 0.2, inner, 0.02); midFill.position.set(0, H1 / 2, 3.75); grp.add(midFill);
    const ceilAll = rb(Wd - 0.4, 0.3, 3.8, inner, 0.02); ceilAll.position.set(0, H1 - 0.05, 1.9); grp.add(ceilAll);
    // the window frame + glass + mullions
    const fr = (w, h, x, y) => { const b = rb(w, h, 0.22, trimM, 0.03); b.position.set(x, y, -0.02); grp.add(b); };
    fr(ww + 0.3, 0.22, wxC, wy); fr(ww + 0.3, 0.22, wxC, wy + wh); fr(0.22, wh, wl, wy + wh / 2); fr(0.22, wh, wr, wy + wh / 2);
    if (!lib) fr(0.12, wh, wxC, wy + wh / 2); else { fr(0.12, wh, wxC - ww / 6, wy + wh / 2); fr(0.12, wh, wxC + ww / 6, wy + wh / 2); fr(ww, 0.1, wxC, wy + wh * 0.72); }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassM); gl.position.set(wxC, wy + wh / 2, 0.06); gl.rotation.y = PI; gl.renderOrder = 2; grp.add(gl);
    const gl2 = gl.clone(); gl2.rotation.y = 0; grp.add(gl2);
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
  // back rows behind the shops (roofs for the overhead wide of 12) + trees
  for (const sx of [-1, 1]) for (let z = 8; z < 140; z += 14) { const y = gh24(z + 7) - 0.4, h = 7 + rnd() * 4;
    const b = rb(11, h, 12, M(0xffffff, { map: plaster(PALW[(z / 14 | 0) % PALW.length], z, [2, 1]) }), 0.1); b.position.copy(tn(sx * 28, y + h / 2, z + 7)); world.add(b);
    const rf = rb(11.6, 0.5, 12.6, M(['#7a5a4a', '#5a5a6a', '#6a4a3a'][(z / 14 | 0) % 3]), 0.1); rf.position.copy(tn(sx * 28, y + h + 0.2, z + 7)); world.add(rf);
    if (rnd() > 0.4) put('nt_oak2', tn(sx * (36 + rnd() * 6), gh24(z), z + 4), rnd() * 6, 1.1); }

  // ------------------------------------------------------------------ shop dressing: LIBRARY nook, BARBER pole + chair, BAKERY bread
  { const Lb = T24.shops.LIBRARY, r = Lb.room, ww = Lb.ww;
    // window seat (the reading nook) right behind the glass: a padded bench, cushions, bookshelves either side, a rug, a lamp
    const seat = rb(ww - 0.2, 0.55, 1.0, M(0xffffff, { map: wood('#7a5636', 4, [2, 1], false) }), 0.04); seat.position.set(0, Lb.wy - 0.0 - 0.27 + 0.02, 0.62); r.add(seat);
    const cush = rb(ww - 0.4, 0.2, 0.9, M(0xc8506a, { roughness: 0.95 }), 0.08, 3); cush.position.set(0, Lb.wy + 0.1, 0.64); r.add(cush);
    T24.nookSeatY = Lb.yTop + Lb.wy + 0.2; T24.nook = { grp: Lb.grp, local: v3(Lb.wxC, Lb.wy + 0.2, 0.64) };
    for (const [x, ry] of [[-ww / 2 + 0.6, 0.0], [ww / 2 - 0.6, 0.0]]) put('gd_pillow', v3(x, Lb.wy + 0.2, 0.95), ry, 1.0, { parent: r });
    for (const x of [-2.4, -0.8, 0.8, 2.4]) put('in_bookshelf_full', v3(x, 0.1, 3.3), PI, 1.25, { parent: r });
    put('in_rug', v3(0, 0.11, 2.2), 0, 1.3, { parent: r }); put('in_lamp_table', v3(ww / 2 + 0.2, 0.1, 1.3), 0, 1.1, { parent: r }); put('in_plant_pot', v3(-ww / 2 - 0.2, 0.1, 1.3), 0, 1.0, { parent: r });
    // the stack of books on the seat (falling books in 15: SET.T24.libBooks)
    T24.libBooks = []; for (let k = 0; k < 6; k++) { const b = put(k % 2 ? 't21_book_red' : 't21_book_yellow', v3(-2.4 + (k % 3) * 0.8 + 0.0, 1.0 + (k > 2 ? 0.9 : 0.4), 3.05), 0, 1.6, { parent: r }); if (b) T24.libBooks.push(b); }
    const Br = T24.shops.BARBER; put('t21_barber_pole', v3(Br.dx + 1.05, 1.9, -0.45), 0, 1.25, { parent: Br.grp }); T24.barberPole = Br.grp.children[Br.grp.children.length - 1];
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
  T24.truck = truck24(E, { M, rb, ctex, signTex, FONT });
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
    // two tall barred windows in the facade (Dad's window insert, 9): x +-6.4 between the column pairs
    T24.bankWins = [];
    for (const sx of [-1, 1]) { const x = sx * 6.35, w = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.4), winGlow(0xf2d8a8)); w.position.copy(tn(x, B.platY + 3.4, B.front - 0.03)); w.rotation.y = PI; grp.add(w);
      const fr = rb(2.2, 3.8, 0.3, stoneL, 0.04); fr.position.copy(tn(x, B.platY + 3.4, B.front - 0.0)); fr.scale.z = 1; grp.add(fr); fr.position.z -= 0.18; fr.material = stoneL;
      fr.geometry = new RoundedBoxGeometry(2.3, 0.3, 0.4, 2, 0.04); fr.position.copy(tn(x, B.platY + 1.55, B.front - 0.15));
      const top = fr.clone(); top.position.y += 3.75; grp.add(top);
      for (let k = 0; k < 4; k++) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 6), M(0x2a2a2c, { metalness: 0.7, roughness: 0.4 })); bar.position.copy(tn(x - 0.6 + k * 0.4, B.platY + 3.4, B.front - 0.12)); grp.add(bar); }
      T24.bankWins.push(tn(x, B.platY + 3.4, B.front)); }
    // the interior hall behind the door (lit): marble floor, counter with a grille, a clock, lamps
    const hall = new THREE.Group(); hall.name = 'BankHall'; grp.add(hall);
    const hf = rb(2 * B.w - 1.8, 0.2, B.back - B.front - 1.6, M(0xffffff, { map: blocks('#e2ddd2', '#b8b2a6', 4, [4, 4], 60, 60) }), 0.02); hf.position.copy(tn(0, B.platY - 0.1, (B.front + B.back) / 2 + 0.3)); hall.add(hf); floor(hf);
    const hm = M(0xffffff, { map: plaster('#e6d8bc', 9, [3, 2]) }); hm.emissive = new THREE.Color(0xffc080); hm.emissiveIntensity = 0; T24.winMats.push(hm);
    const hb = rb(2 * B.w - 1.8, 10, 0.3, hm, 0.02); hb.position.copy(tn(0, B.platY + 5, B.back - 1.2)); hall.add(hb);
    const ctr = rb(10, 1.3, 1.2, M(0xffffff, { map: wood('#6a4428', 8, [3, 1], false) }), 0.05); ctr.position.copy(tn(0, B.platY + 0.65, B.back - 4.5)); hall.add(ctr);
    for (let k = 0; k < 9; k++) { const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), M(0xc8a040, { metalness: 0.8, roughness: 0.3 })); gb.position.copy(tn(-4.6 + k * 1.15, B.platY + 2.0, B.back - 4.5)); hall.add(gb); }
    const hl = new THREE.PointLight(0xffd0a0, 0, 26, 1.4); hl.position.copy(tn(0, B.platY + 6.5, B.front + 6)); hall.add(hl); T24.hallLight = hl;
    const lampH = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), winGlow(0xfff0d0)); lampH.position.copy(tn(0, B.platY + 7.5, B.front + 6)); hall.add(lampH);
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
    SET.awning24(0);
    // the ALLEY (east): a narrow cobbled lane between the bank and the next building, the flat cardboard box pile at its mouth
    const al = L.alley, alm = new THREE.Mesh(new THREE.PlaneGeometry(al.x[1] - al.x[0], 30), cobble(1.2, 8)); alm.rotation.x = -PI / 2; alm.position.copy(tn((al.x[0] + al.x[1]) / 2, 0.03, 188)); alm.name = 'town24_alley'; grp.add(alm); floor(alm);
    const nb = rb(16, 13, 30, M(0xffffff, { map: blocks('#c8a890', '#8a7060', 21, [5, 4]) }), 0.1); nb.position.copy(tn(al.x[1] + 8, 6.5, 186)); grp.add(nb);
    const wb = rb(16, 12, 30, M(0xffffff, { map: blocks('#b8b0c0', '#807888', 23, [5, 4]) }), 0.1); wb.position.copy(tn(-B.w - 1.2 - 8, 6, 186)); grp.add(wb);
    const boxM = [M(0xffffff, { map: ctex(128, 128, (g, w, h) => { g.fillStyle = '#b88a58'; g.fillRect(0, 0, w, h); g.fillStyle = '#a07448'; g.fillRect(0, h * 0.45, w, h * 0.1); g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = 'rgba(60,40,20,0.55)'; g.font = `bold 18px ${FONT}`; g.fillText('THIS SIDE UP', 10, 30); }) })];
    T24.boxes = []; for (let k = 0; k < 9; k++) { const b = rb(1.6 + rnd() * 0.5, 0.12, 1.2 + rnd() * 0.4, boxM[0], 0.02); b.position.copy(tn(al.boxes[0] + (rnd() - 0.5) * 0.5, 0.07 + k * 0.13, al.boxes[2] + (rnd() - 0.5) * 0.5)); b.rotation.y = (rnd() - 0.5) * 0.8; grp.add(b); T24.boxes.push(b); }
    const crate = rb(1.1, 1.0, 1.1, boxM[0], 0.04); crate.position.copy(tn(al.boxes[0] + 0.9, 0.5, al.boxes[2] + 2.0)); grp.add(crate);
    put('st_trashcan', tn(al.x[1] - 0.6, 0.02, 178), 0, 1.0, { parent: grp });
    T24.boxTop = () => tn(al.boxes[0], 0.07 + 9 * 0.13, al.boxes[2]);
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

  // ================================================================================================ THE LEDGE (35, daylight)
  { const p = L.ledge, y = mtnH(p[0], p[2]); const g = new THREE.Group(); g.name = 'Ledge24'; g.position.copy(tn(p[0], y, p[2])); world.add(g); T24.ledge = g;
    const lg = put('t14_mtn_ledge', v3(0, -0.4, 0), 0.4, 2.2, { parent: g });
    put('t14_mtn_rocks', v3(-3.5, -0.5, -4.5), 1.2, 1.8, { parent: g, node: 'crag_a' }); put('t14_mtn_rocks', v3(4.2, -0.5, -3.8), 2.2, 1.5, { parent: g, node: 'rock_c' });
    put('nt_pine_tall', v3(-6, -0.6, -7), 0, 1.4, { parent: g });
    g.updateMatrixWorld(true); const bb = lg ? new THREE.Box3().setFromObject(lg) : null; T24.ledgeTop = bb ? bb.max.y : y + 2.5; T24.ledgeBox = bb;
    if (lg) lg.traverse(n => { if (n.isMesh && /LedgeTop/.test(n.material.name)) floor(n); }); }

  // ================================================================================================ per-look switches
  SET.frame24 = look => { const k = look === 'fnight' ? 1.0 : look === 'fdusk' ? 0.75 : 0.0;
    for (const m of T24.winMats) m.emissiveIntensity = k * (m.userData.k || 1.2);
    for (const l of T24.shopLights || []) l.intensity = k * 6; if (T24.hallLight) T24.hallLight.intensity = 30 * (look === 'fday' ? 0.4 : 1); };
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
  const dentTex = ctex(512, 512, (g, w, h) => { g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, w, h);
    DENTS.forEach(([x, y, s, a], k) => { const cx = w / 2 + x / (Dd.r * 2) * w, cy = h / 2 - y / (Dd.r * 2) * h, R = s / (Dd.r * 2) * w * 0.55;
      for (const off of [-0.55, 0.55]) { const gr = g.createRadialGradient(cx + off * R * Math.cos(a), cy + off * R * Math.sin(a), 0, cx + off * R * Math.cos(a), cy + off * R * Math.sin(a), R);
        gr.addColorStop(0, 'rgba(40,40,40,0.85)'); gr.addColorStop(0.7, 'rgba(90,90,90,0.4)'); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr;
        g.beginPath(); g.ellipse(cx + off * R * Math.cos(a), cy + off * R * Math.sin(a), R * 0.8, R * 1.15, a + off, 0, 2 * PI); g.fill(); } }); });
  dentTex.colorSpace = THREE.NoColorSpace; dentTex.wrapS = dentTex.wrapT = THREE.ClampToEdgeWrapping;
  const steelTex = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b8bcc0'); gr.addColorStop(1, '#8e9296'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 520; k++) { g.strokeStyle = k % 3 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; g.lineWidth = 1; const r = 40 + (k * 7) % 220; g.beginPath(); g.arc(w / 2, h / 2, r, (k * 0.37) % 6, (k * 0.37) % 6 + 0.8); g.stroke(); } });
  const brownTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#6e5038'; g.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.03)'; g.fillRect((k * 53) % w, 0, 3, h); } });
  const shader = {
    name: 'BankSteel24',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
      uK: { value: 0.3 }, uWarp: { value: 0.5 }, uBlur: { value: 0.4 }, uPaint: { value: 0 }, uShade: { value: 1.0 }, uSteel: { value: steelTex }, uDent: { value: dentTex }, uBrown: { value: brownTex },
      uTint: { value: new THREE.Color(0xc8ccd2) }, uCon: { value: 1.0 }, uR: { value: Dd.r - 0.1 }, ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) },
    vertexShader: /* glsl */`
      uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vL;
      #include <common>
      #include <fog_pars_vertex>
      void main() { vUv = textureMatrix * vec4(position, 1.0); vL = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tDiffuse, uSteel, uDent, uBrown; uniform float uK, uWarp, uBlur, uPaint, uShade, uCon; uniform vec3 uTint;
      varying vec4 vUv; varying vec2 vL;
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        float e = 1.0 / 512.0; float hC = texture2D(uDent, vL).r;
        vec2 gr = vec2(texture2D(uDent, vL + vec2(e * 3.0, 0.0)).r - texture2D(uDent, vL - vec2(e * 3.0, 0.0)).r, texture2D(uDent, vL + vec2(0.0, e * 3.0)).r - texture2D(uDent, vL - vec2(0.0, e * 3.0)).r);
        // a gentle all-over bulge (the door is a slightly domed, hand-beaten disc) + the dents: both warp the reflection
        vec2 c = vL - 0.5; vec2 bulge = c * dot(c, c) * 0.9;
        vec4 p = vUv; p.xy += (gr * 2.2 + bulge) * uWarp * p.w;
        float b = uBlur * 0.012 * p.w;
        vec3 r = texture2DProj(tDiffuse, p).rgb * 0.4 + texture2DProj(tDiffuse, p + vec4(b, 0., 0., 0.)).rgb * 0.15 + texture2DProj(tDiffuse, p - vec4(b, 0., 0., 0.)).rgb * 0.15
               + texture2DProj(tDiffuse, p + vec4(0., b, 0., 0.)).rgb * 0.15 + texture2DProj(tDiffuse, p - vec4(0., b, 0., 0.)).rgb * 0.15;
        r = max(vec3(0.0), (r - 0.18) * uCon + 0.18);
        vec3 steel = texture2D(uSteel, vL).rgb * uShade;
        float dent = clamp((0.5 - hC) * 2.0, 0.0, 1.0);
        vec3 col = mix(steel, r * uTint, uK) * (1.0 - dent * 0.35);
        col = mix(col, texture2D(uBrown, vL * 3.0).rgb * uShade * (1.0 - dent * 0.25), uPaint);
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
  const wheel = new THREE.Group(); wheel.name = 'DoorWheel'; wheel.position.z = Dd.thick + 0.35; disc.add(wheel);
  const wr = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 10, 48), steelM); wheel.add(wr);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8), steelM); sp.position.set(Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0); sp.rotation.z = a - PI / 2; wheel.add(sp);
    const kb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), darkM); kb.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0); wheel.add(kb); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16), darkM); hub.rotation.x = PI / 2; hub.position.z = -0.15; wheel.add(hub);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 10), darkM); axle.rotation.x = PI / 2; axle.position.z = Dd.thick + 0.15; disc.add(axle);
  const D = { piv, disc, mir, wheel, u: mir.material.uniforms };
  SET.door24 = (o = {}) => { piv.rotation.y = -(o.open ?? 0) * 1.75; wheel.rotation.z = o.wheel ?? 0;
    const u = D.u; u.uK.value = o.refl ?? 0.3; u.uWarp.value = o.warp ?? 0.5; u.uBlur.value = o.blur ?? 0.4; u.uPaint.value = o.paint ?? 0; u.uShade.value = o.shade ?? 1.0; u.uCon.value = o.con ?? 1.0;
    mir.visible = o.mirror !== false; piv.updateMatrixWorld(true); return D; };
  SET.doorC24 = () => mir.getWorldPosition(v3());
  SET.door24({});
  return D;
}

// ================================================================================================================ THE TRUCK
// A pastel ice-cream truck (cab + serving box, a cone sign on the roof, a serving window + awning, wheels, a CHROME side panel on
// the street side) with one huge HORN-SHAPED DENT crushing its middle. truck.crush(k) 0 = the shiny pre-crush truck (28's flash),
// 1 = crushed flat (as parked). Local: origin on the ground mid-axles, FORWARD +z (nose), RIGHT -x = the kerb side.
function truck24(E, H) {
  const { THREE, v3, PI } = E; const { M, rb, ctex, signTex, FONT } = H;
  const root = new THREE.Group(); root.name = 'Truck24';
  const body = new THREE.Group(); root.add(body);
  const pink = M(0xf4b8c8, { roughness: 0.6 }), mint = M(0xb8e8d0, { roughness: 0.6 }), cream = M(0xfaf2e0, { roughness: 0.6 }), chromeM = M(0xe8ecf0, { metalness: 1.0, roughness: 0.12 });
  const tyre = M(0x222222, { roughness: 0.85 }), glass = M(0x5a7890, { roughness: 0.15, metalness: 0.3 });
  const parts = [];
  const P = (m, p) => { m.position.copy(p); body.add(m); parts.push(m); return m; };
  P(rb(2.5, 2.6, 4.4, pink, 0.25, 3), v3(0, 2.05, -1.0));                      // the serving box
  P(rb(2.5, 0.3, 4.5, mint, 0.12), v3(0, 3.4, -1.0));                           // roof trim
  P(rb(2.4, 1.9, 1.9, mint, 0.3, 3), v3(0, 1.7, 2.2));                         // cab
  P(rb(2.2, 0.8, 0.1, glass, 0.05), v3(0, 2.15, 3.16));                         // windscreen
  P(rb(2.6, 0.5, 6.9, cream, 0.1), v3(0, 0.75, -0.1));                          // chassis skirt
  P(rb(2.7, 0.35, 0.3, chromeM, 0.1), v3(0, 0.75, 3.3)); P(rb(2.7, 0.35, 0.3, chromeM, 0.1), v3(0, 0.75, -3.5));   // bumpers
  for (const sx of [-1, 1]) P(new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), M(0xfff6c8, { emissive: 0xfff0b0, emissiveIntensity: 0.2 })), v3(sx * 0.8, 1.25, 3.19));
  const chrome = P(rb(0.06, 1.5, 3.4, chromeM, 0.03), v3(1.28, 2.1, -1.1)); chrome.name = 'TruckChrome';   // the street side (+x)
  const win = P(rb(0.06, 1.0, 1.8, M(0x3a3040), 0.03), v3(-1.27, 2.4, -0.6));  // serving window (kerb side, -x)
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7), M(0xffffff, { map: signTex('ICE CREAM', { bg: '#fff0f4', fg: '#d0457a', rim: '#7ac8b0', w: 1024, h: 220 }) })); sign.position.set(1.31, 1.05, -1.0); sign.rotation.y = PI / 2; body.add(sign); parts.push(sign);
  const cone = new THREE.Group(); cone.position.set(0, 3.55, -1.4); body.add(cone); parts.push(cone);
  const cm = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.3, 12), M(0xd8a058, { map: ctex(64, 64, (g, w, h) => { g.fillStyle = '#d8a058'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a87030'; g.lineWidth = 3; for (let i = -64; i < 128; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, h); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, h); g.stroke(); } }) }));
  cm.rotation.x = PI; cm.position.y = 0.65; cone.add(cm);
  const sc = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), M(0xf8c8d8)); sc.position.y = 1.4; cone.add(sc);
  const wheels = []; for (const z of [2.1, -2.3]) for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.4, 20), tyre); w.rotation.z = PI / 2; w.position.set(sx * 1.2, 0.52, z); root.add(w); wheels.push(w);
    const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.42, 14), chromeM); hc.rotation.z = PI / 2; hc.position.copy(w.position); root.add(hc); }
  // the crush: every mesh of the body is bent by a horn-shaped dent (two curled lobes) pressing down in the middle
  const orig = new Map(); body.updateMatrixWorld(true);
  const T = { root, body, chrome, crush: null };
  T.crush = (k = 1) => { body.updateMatrixWorld(true);
    body.traverse(n => { if (!n.isMesh || !n.geometry.attributes.position) return; if (!orig.has(n)) { n.geometry = n.geometry.clone(); orig.set(n, n.geometry.attributes.position.array.slice()); }
      const A = n.geometry.attributes.position, o = orig.get(n), mw = new THREE.Matrix4().copy(body.matrixWorld).invert().multiply(n.matrixWorld), inv = new THREE.Matrix4().copy(mw).invert(), p = v3();
      for (let i = 0; i < A.count; i++) { p.set(o[3 * i], o[3 * i + 1], o[3 * i + 2]).applyMatrix4(mw);
        const dz = p.z + 0.9, curl = Math.exp(-(dz * dz) / 1.6) * (0.75 + 0.25 * Math.cos(p.x * 1.4)), top = Math.max(0, (p.y - 0.9) / 2.6);
        p.y -= k * 1.45 * curl * top; p.x *= 1 + k * 0.12 * curl * top; p.z += k * 0.25 * Math.sign(dz) * curl * top; p.applyMatrix4(inv); A.setXYZ(i, p.x, p.y, p.z); }
      A.needsUpdate = true; n.geometry.computeVertexNormals(); });
    chrome.material.roughness = k > 0.5 ? 0.35 : 0.08; T.k = k; };
  T.crush(1);
  return T;
}
