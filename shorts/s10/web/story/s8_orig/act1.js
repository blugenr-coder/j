// "Mia's Guards" (s8) - ACT 1: lines 0-13 (the rule: black-water floors after sunset, the 3-second float, the neighbour's
// pizza boxes; Daniel trips over everything; Mia, the promise with crossed fingers, the guards planted down the hall).
// Contract: export default (E) => ({ lines: [0, 13], shots: { i: (u, t, d, i) => {...} }, sub: { i: [sub-shots] }, events(H) {...} })
// The cut: docs/shotlist_r8.md S01-S16 (the r8 style, /home/user/j/shorts/refs/r8/STYLE_REF8.md) with the r8 engine API
// (docs/ENGINE_R8.md): the project lens (fov 85), wide most of the time, eased beats on words, shots across lines (`cont`),
// 0.12-0.18 s dissolves inside moves, bounded drift. The hook is one unbroken shot (lines 0-1 to "Nobody") with Daniel in frame 1.
// No 2D graphics of any kind (no cards, counters, name cards, floor diagrams, sparkles): every beat reads from the world.
//
// HOW THIS FILE TALKS TO sets.js (built in parallel by the sets author; docs/shotlist.md §0.1 is the agreed map):
//  * Frames: every sub-shot uses this act's own frames A1UP / A1LIV / A1KIT. They ARE FRAMES.UP / LIV / KIT when the real sets
//    exist (gd_upstairs / gd_living_room loaded, cw_kitchen_room placed by sets.js), else they point at the act-local stand-in
//    sets built below, far from everything else. Local coordinates are the shot list's (hall x 0..16 from Daniel's door to
//    Mia's, z -2.2..2.2, window centre x 7.2 in the -Z wall; LR x -8..8, z -6.5..6.5, couch at z -3.6; NK cw_kitchen_room).
//  * Story looks sunset / moonhall / evening / sunrise / dark are used by name when sets.js defines them (hall shots), else
//    this act's own fallbacks (a1*) with the same intent. The LR, NK and town shots always use this act's looks (their light
//    directions belong to the stand-in rooms' windows).
//  * Props this act animates (guards, the LR floaters, the toy robot, pizza boxes, the nightlight, the clock, the R6 hand
//    overlays, the black floor) come from the agreed GLB name (E.G['gd_plush_duck'] ...) when sets.js loads it, else are built
//    HERE as code stand-ins. Faces not made yet (f_dazed, f_peek, f_salute, f_snore) fall back as the shot list says.
//  * Everything this file builds is FRAME-GATED: drawn only in a frame where one of this act's shots called show(o), so nothing
//    leaks into acts 2-3. Lights added here are gated the same way.
//  * GLBs this act needs that the placeholder sets.js does not load are appended to SETS.ASSETS / SETS.RBX_ASSETS at import
//    time (the engine reads those lists at boot, after every story module is evaluated): only files that exist in assets/.
import * as SETS from './sets.js';

const A1_GLB = ['cw_kitchen_room', 'cw_fridge', 'cw_kitchen_chair', 'bt2_kitchen_table', 'bt2_kitchen_counter', 'cw_pizza_slice',
  'bed', 'nightstand', 'door', 'frame', 'curtain', 'in_bookshelf_full', 'in_lamp_floor', 'in_lamp_table', 'in_ceiling_lamp',
  'in_plant_pot', 'in_rug', 'in_poster', 'in_wardrobe', 'in_toy_box', 'in_window_frame', 'ho_slippers', 'shoe', 'in_coat_rack',
  'house_a', 'house_b', 'house_c', 'house_d', 'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall', 'nt_bush_round', 'st_lamp_classic',
  'st_picket_fence', 'cw_clock_tower', 'cw_school', 'st_hedge',
  // the s8 models (docs/ASSETS.md section 5), loaded here while sets.js does not list them yet
  'gd_upstairs', 'gd_living_room', 'gd_couch', 'gd_coffee_table', 'gd_tv_stand', 'gd_rubber_duck', 'gd_toy_robot', 'gd_remote', 'gd_sneaker',
  'gd_pizza_box', 'gd_pickle_jar', 'gd_blanket_drape', 'gd_robe_skirt', 'gd_nightlight', 'gd_alarm_clock', 'gd_hands',
  'gd_plush_duck', 'gd_plush_frog', 'gd_plush_bunny', 'gd_plush_bear', 'gd_plush_elephant', 'gd_plush_penguin', 'gd_plush_lion', 'gd_plush_unicorn', 'gd_plush_puppy'];
const A1_RBX = ['av_crowd_10', 'av_crowd_31'];   // the neighbour stand-in body (beard, bushy hair) and the kid on the chair (2b)
const HAD = new Set(SETS.ASSETS || []);          // what sets.js itself loads (decides "real set" vs stand-in)
try { for (const n of A1_GLB) if (!SETS.ASSETS.includes(n)) SETS.ASSETS.push(n);
  for (const n of A1_RBX) if (!SETS.RBX_ASSETS.includes(n)) SETS.RBX_ASSETS.push(n); } catch (e) { console.warn('act1: could not extend the asset lists', e); }

export default function act1(E) {
  const { THREE, Reflector, v3, PI, S, walk, look, cam: cam0, CH, SET, wd, snap, pop, spr, clamp, lerp, ease, seg, FRAMES, warm, prac,
    place, G, RBX, AVMETA, holdW, world, canvasTex, planks, std, addBox, face2, CUR, tagIs, subT, rng, hash, scene, makeChar, LOOKS,
    SUN_DUSK, setWindows, windowMats, hookReflector, FACES } = E;
  const V = a => (a && a.isVector3) ? a.clone() : v3(a[0], a[1], a[2]);

  // ============================================================================================ frame gating (as s7's acts)
  const gate = o => { o.userData._t = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._t === E.T; }, set() {} }); return o; };
  const show = (...os) => { for (const o of os) if (o) o.userData._t = E.T; };
  // hideNow(o): hide an object in THIS frame only (a wall segment behind a side lens); its own visibility is kept otherwise
  const hider = o => { if (!o || o.userData._hider) return o; let base = o.visible; o.userData._hider = true; o.userData._hideT = -1;
    Object.defineProperty(o, 'visible', { configurable: true, get() { return base && o.userData._hideT !== E.T; }, set(v) { base = v; } }); return o; };
  const hideNow = (...os) => { for (const o of os) if (o) { hider(o); o.userData._hideT = E.T; } };
  const glight = L => { let v = 0, tt = -1; Object.defineProperty(L, 'intensity', { configurable: true, get: () => (tt === E.T ? v : 0), set: x => { v = x; tt = E.T; } }); scene.add(L); return L; };
  const cam = () => cam0();
  const LK = (name, mine) => (E.LOOKS[name] && REAL.UP ? name : mine);   // a sets.js story look if the real hall exists
  const FC = (n, fb) => (FACES[n] ? n : fb);                               // a face that may not be made yet

  // ============================================================================================ real sets or stand-ins
  const REAL = { UP: !!(HAD.has('gd_upstairs') && FRAMES.UP), LIV: !!(HAD.has('gd_living_room') && FRAMES.LIV), KIT: !!(HAD.has('cw_kitchen_room') && FRAMES.KIT && SET.kitchen) };
  // stand-ins: inside the sky sphere (r 500), x > 250 (sets.js surface(): wood footsteps), the upstairs raised 5 u so its window
  // looks DOWN at the neighbours' roofs (the global grass plane is at y 0)
  FRAMES.A1UP = REAL.UP ? FRAMES.UP : v3(320, 5, -260);
  FRAMES.A1LIV = REAL.LIV ? FRAMES.LIV : v3(320, 0, 250);
  FRAMES.A1KIT = REAL.KIT ? FRAMES.KIT : v3(390, 0, -170);
  const UP = FRAMES.A1UP, LIV = FRAMES.A1LIV, KIT = FRAMES.A1KIT;
  const U = (x, y, z) => v3(UP.x + x, UP.y + y, UP.z + z), LV = (x, y, z) => v3(LIV.x + x, LIV.y + y, LIV.z + z), K = (x, y, z) => v3(KIT.x + x, KIT.y + y, KIT.z + z);
  const MAP = SET.MAP || {};
  const nodeAt = n => { const o = world.getObjectByName(n); if (!o) return null; o.updateWorldMatrix(true, false); return o.getWorldPosition(v3(0, 0, 0)); };
  // the guards' evening spots (docs/shotlist.md §0.1): Spot_1..9 at x = 1.0 + 1.8 k, z 0; a real set's empties win
  const SPOT = [...Array(9)].map((_, k) => { const n = nodeAt('Spot_' + (k + 1)); return REAL.UP && n ? n.sub(UP).setY(0) : v3(1.0 + 1.8 * k, 0, 0); });
  const has = n => !!G[n];
  const HEAD = { dan: 1.81, mia: 1.62 };
  const head = id => { const c = CH[id]; c.g.updateMatrixWorld(true); return c.P.HeadMesh.getWorldPosition(v3(0, 0, 0)); };

  // ============================================================================================ looks (fallbacks)
  // all hemi <= 1.1, crushed blacks: the night floor must stay truly black (docs/shotlist.md §0 item 5)
  const Ld = (x, y, z) => v3(x, y, z).normalize().multiplyScalar(60);
  const BLACK = { deep: 0x010204, shallow: 0x070a10, foam: 0x2a3040, glint: 2.5, fmin: 0.55, fmax: 1.0 };
  const addLook = (n, o) => { if (!LOOKS[n]) LOOKS[n] = o; };
  addLook('a1sunset', { sky: 'dusk', fog: [0x7a4a50, 70, 320], hemi: [0xb0a0e0, 0x5a3020, 0.8], sun: [0xffa060, 2.6, SUN_DUSK], exp: 1.05, night: false, water: 0x7a7080,
    grade: 'saturate(1.3) contrast(1.15) sepia(0.08)', bloom: [0.62, 3.0, 0.65] });
  addLook('a1sunsetLR', { sky: 'dusk', fog: [0x000000, 200, 600], hemi: [0xffc8a0, 0x4a2818, 0.62], sun: [0xff9a50, 3.2, Ld(0.55, 0.22, 1)], exp: 1.08, night: false, indoor: true,
    water: 0x7a7080, grade: 'saturate(1.3) contrast(1.16) sepia(0.1)', bloom: [0.62, 3.0, 0.7] });
  addLook('a1sunsetKIT', { sky: 'dusk', fog: [0x000000, 200, 600], hemi: [0xffc8a0, 0x4a2818, 0.68], sun: [0xff9a50, 3.0, Ld(0.4, 0.25, -1)], exp: 1.08, night: false, indoor: true,
    water: 0x7a7080, grade: 'saturate(1.3) contrast(1.16) sepia(0.1)', bloom: [0.62, 3.0, 0.7] });
  // r8 fix (dark shots): lifted moonlight, less blue (the reference's night reads as a cool but bright room); the water stays black
  addLook('a1moonLR', { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x8a94bc, 0x2a2630, 0.82], sun: [0xc0cce8, 1.9, Ld(0.35, 1.0, 1)], exp: 1.5, night: true, indoor: true,
    water: 0xb0bccc, waterLook: BLACK, grade: 'saturate(1.08) contrast(1.12) brightness(1.08)', bloom: [0.72, 3.6, 0.75] });
  addLook('a1moonKIT', { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x8a94bc, 0x2a2630, 0.85], sun: [0xc0cce8, 1.8, Ld(0.25, 1.0, -1)], exp: 1.5, night: true, indoor: true,
    water: 0xb0bccc, waterLook: BLACK, grade: 'saturate(1.08) contrast(1.12) brightness(1.08)', bloom: [0.72, 3.6, 0.75] });
  addLook('a1sunriseKIT', { sky: 'dawn', fog: [0x000000, 200, 600], hemi: [0xffd8d0, 0x5a3c30, 0.75], sun: [0xffa070, 2.8, Ld(0.6, 0.22, -1)], exp: 1.1, night: false, indoor: true,
    water: 0x8fa3a8, grade: 'saturate(1.28) contrast(1.13) brightness(1.04) sepia(0.12)', bloom: [0.62, 3.2, 0.6] });
  addLook('a1day', { sky: 'day', fog: [0x000000, 200, 600], hemi: [0xfff0dc, 0x5a3c26, 0.9], sun: [0xffe2b0, 2.4, Ld(0.4, 0.75, -1)], exp: 1.05, night: false, indoor: true,
    water: 0x8fa3a8, grade: 'saturate(1.26) contrast(1.13) sepia(0.08)', bloom: [0.62, 3.2, 0.5] });
  addLook('a1memoryKIT', { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x6a7ab0, 0x141018, 0.62], sun: [0xa8bce8, 1.4, Ld(0.25, 1.0, -1)], exp: 1.25, night: true, indoor: true,
    water: 0xb0bccc, waterLook: BLACK, grade: 'saturate(1.0) contrast(1.15) brightness(1.04)', bloom: [0.72, 3.4, 0.6] });
  addLook('a1nightMR', { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x5a6aa8, 0x120e14, 0.5], sun: [0x9ab0e8, 1.1, Ld(1, 1.1, 0.35)], exp: 1.3, night: true, indoor: true,
    water: 0xb0bccc, waterLook: BLACK, grade: 'saturate(1.12) contrast(1.18) brightness(1.04)', bloom: [0.7, 3.4, 0.75] });
  addLook('a1evening', { sky: 'dusk', fog: [0x000000, 200, 600], hemi: [0xffc8a0, 0x4a2c20, 0.78], sun: [0xffa458, 3.0, Ld(0.55, 0.24, -1)], exp: 1.06, night: false, indoor: true,
    water: 0x7a7080, grade: 'saturate(1.3) contrast(1.15) sepia(0.12)', bloom: [0.62, 3.0, 0.65] });
  addLook('a1sunrise', { sky: 'dawn', fog: [0x000000, 200, 600], hemi: [0xffd8d4, 0x5a3c34, 0.8], sun: [0xffa47a, 2.9, Ld(-0.6, 0.2, -1)], exp: 1.08, night: false, indoor: true,
    water: 0x8fa3a8, grade: 'saturate(1.26) contrast(1.12) brightness(1.04) sepia(0.12)', bloom: [0.62, 3.2, 0.62] });

  // ============================================================================================ materials
  const RT = (t, rx, ry) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
  const MT = (t, rx, ry, o = {}) => new THREE.MeshStandardMaterial({ map: RT(t, rx, ry), roughness: 0.85, ...o });
  const noise = (g, w, h, cols, n, sz, seed) => { const r = rng(seed); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.18 + 0.3 * r(); g.beginPath(); g.ellipse(r() * w, r() * h, sz * (0.3 + r()), sz * (0.2 + r() * 0.5), r() * 3, 0, 2 * PI); g.fill(); } g.globalAlpha = 1; };
  const wallpaper = (base, ink, kind, seed) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); noise(g, w, h, ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.06)'], 120, 9, seed); g.fillStyle = ink; g.strokeStyle = ink;
    if (kind === 'damask') for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32; g.globalAlpha = 0.5;
      g.beginPath(); g.ellipse(cx, cy, 7, 14, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(cx - 9, cy + 6, 5, 3, 0.7, 0, 2 * PI); g.ellipse(cx + 9, cy + 6, 5, 3, -0.7, 0, 2 * PI); g.fill(); g.globalAlpha = 1; }
    if (kind === 'stripe') { g.globalAlpha = 0.55; for (let x = 0; x < 8; x++) g.fillRect(x * 32, 0, 14, h); g.globalAlpha = 1; }
    if (kind === 'stars') { g.globalAlpha = 0.7; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const cx = x * 51 + (y % 2) * 25 + 12, cy = y * 51 + 20; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI - PI / 2, r = k % 2 ? 3 : 7; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.fill(); } g.globalAlpha = 1; }
    if (kind === 'sage') { g.globalAlpha = 0.4; for (let x = 0; x < 4; x++) g.fillRect(x * 64, 0, 26, h); g.globalAlpha = 0.25; for (let x = 0; x < 4; x++) g.fillRect(x * 64 + 34, 0, 4, h); g.globalAlpha = 1; }
    if (kind === 'dots') { g.globalAlpha = 0.5; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 8, y * 32 + 10, 4, 0, 2 * PI); g.fill(); } g.globalAlpha = 1; } });
  const wainTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,110,90,0.35)'; g.lineWidth = 4;
    for (let x = 0; x < 2; x++) { g.strokeRect(x * 128 + 14, 16, 100, h - 32); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.strokeRect(x * 128 + 17, 19, 100, h - 32); g.strokeStyle = 'rgba(120,110,90,0.35)'; } });
  const runnerTex = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#9a2a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d8b0'; g.fillRect(8, 0, 8, h); g.fillRect(w - 16, 0, 8, h);
    g.fillStyle = '#1f3a5a'; g.fillRect(22, 0, 4, h); g.fillRect(w - 26, 0, 4, h); g.fillStyle = '#e8d8b0';
    for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(w / 2, y + 8); g.lineTo(w - 36, y + 32); g.lineTo(w / 2, y + 56); g.lineTo(36, y + 32); g.closePath(); g.fill(); g.fillStyle = '#9a2a2a'; g.beginPath(); g.arc(w / 2, y + 32, 9, 0, 2 * PI); g.fill(); g.fillStyle = '#e8d8b0'; }
    noise(g, w, h, ['rgba(0,0,0,0.12)'], 200, 4, 5); });
  const fur = (base, light, seed) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
    for (let i = 0; i < 900; i++) { g.strokeStyle = r() > 0.5 ? light : 'rgba(0,0,0,0.18)'; g.globalAlpha = 0.25 + 0.3 * r(); g.lineWidth = 1.2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 5, y + 3 + r() * 4); g.stroke(); } g.globalAlpha = 1; });
  const FUR = (c, l, seed, o = {}) => new THREE.MeshStandardMaterial({ map: RT(fur(c, l, seed), 2, 2), roughness: 0.95, ...o });
  const floorT = planks(0xa27a4e, 17), floorNight = planks(0x8a6844, 23);
  const sidingTex = canvasTex(128, 128, (g, w, h) => { for (let y = 0; y < 8; y++) { g.fillStyle = y % 2 ? '#eeeae0' : '#f6f2ea'; g.fillRect(0, y * 16, w, 16); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, y * 16 + 14, w, 2); } });
  const WHITE = M(0xf4f1ea, { roughness: 0.45 }), BRASS = M(0xc8a048, { roughness: 0.35, metalness: 0.7 }), DARKW = M(0x5a3a22, { roughness: 0.6 });
  const glowM = (c, k = 1.4) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 });
  const mesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const grp = (parent = world, pos = v3(0, 0, 0), ry = 0, name = '') => { const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; g.name = name; parent.add(g); return g; };
  const B = (parent, size, pos, mat, name = '', rot) => { const m = addBox(parent, size, pos, mat, rot); if (name) m.name = name; return m; };
  const PL = (n, parent, pos, ry = 0, s = 1, rc = null, o = {}) => (G[n] ? place(n, V(pos), ry, s, rc, { parent, ...o }) : null);

  // ============================================================================================ the black floor (code)
  // A Reflector (as the engine's makeWater) with its own shader: near-black body, slow oily ripples (amp / speed), ring ripples
  // (uRings: x, z, t0, strength; rings expand at 0.6 u/s and fade over 2.5 s), the spread front (uFront: origin x, z, distance,
  // mode 0 = radial / 1 = along uFD) beyond which the plank floor still shows, a glossy lip at the front, the moon glint.
  // Everything is a pure function of the frame time (set() each frame by the shot): deterministic.
  const BF_FS = /* glsl */`
    uniform vec3 color; uniform sampler2D tDiffuse;
    uniform float uTime, uAmp, uGlint, uFmin, uFmax;
    uniform vec3 uDeep, uShallow, uLightDir, uLightCol;
    uniform vec4 uRings[8]; uniform vec4 uFront; uniform vec2 uFD;
    varying vec4 vUv; varying vec3 vWorld; varying float vDist;
    #include <common>
    #include <fog_pars_fragment>
    #include <logdepthbuf_pars_fragment>
    vec2 wv(vec2 p, vec2 d, float k, float w, float a) { return d * (a * k * cos(dot(p, d) * k + uTime * w)); }
    float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + 1.0), f.x), f.y); }
    void main() {
      #include <logdepthbuf_fragment>
      vec2 p = vWorld.xz;
      float fr = uFront.w > 0.5 ? dot(p - uFront.xy, uFD) : length(p - uFront.xy);
      if (fr > uFront.z) discard;
      vec2 q = p + 0.6 * vec2(sin(p.y * 0.31 + uTime * 0.2), sin(p.x * 0.27 - uTime * 0.17));
      vec2 g = uAmp * (wv(q, vec2(0.958, 0.287), 0.7, 0.5, 0.05) + wv(q, vec2(-0.371, 0.928), 1.1, -0.6, 0.035) + wv(q, vec2(0.753, -0.659), 1.9, 0.8, 0.018)
             + wv(q, vec2(-0.981, -0.196), 3.3, 1.0, 0.008));
      for (int k = 0; k < 8; k++) { vec4 R = uRings[k]; float a = uTime - R.z; if (R.w <= 0.0 || a < 0.0 || a > 2.6) continue;
        vec2 dv = p - R.xy; float r = length(dv) + 1e-4, rad = 0.06 + 0.6 * a, x = r - rad;
        float env = exp(-x * x / 0.006) * (1.0 - a / 2.6) * R.w; g += (dv / r) * env * 0.55 * sin(x * 60.0); }
      vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
      vec4 uv = vUv; uv.xy += n.xz * 0.06 * uv.w;
      vec3 refl = texture2DProj(tDiffuse, uv).rgb * color;
      vec3 V = normalize(cameraPosition - vWorld);
      float cosT = clamp(dot(V, n), 0.0, 1.0);
      float F = mix(uFmin, uFmax, pow(1.0 - cosT, 3.0));
      vec3 col = mix(uDeep + uShallow * 0.6 * vn(p * 0.6 + uTime * 0.05), refl, F);
      vec3 Hv = normalize(uLightDir + V); float nh = max(dot(n, Hv), 0.0);
      float tw = vn(p * 3.0 + uTime * vec2(0.35, -0.25));
      col += uLightCol * uGlint * (pow(nh, 900.0) * 4.0 + pow(nh, 160.0) * 0.06) * (0.3 + 1.7 * tw * tw);
      float lip = smoothstep(0.18, 0.0, uFront.z - fr) * step(uFront.z, 900.0);
      col += vec3(0.5, 0.55, 0.65) * lip * 0.35;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`;
  const BF_VS = /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vWorld; varying float vDist;
    #include <common>
    #include <fog_pars_vertex>
    #include <logdepthbuf_pars_vertex>
    void main() { vUv = textureMatrix * vec4(position, 1.0); vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vDist = -mvPosition.z; gl_Position = projectionMatrix * mvPosition;
      #include <logdepthbuf_vertex>
      #include <fog_vertex>
    }`;
  const FLOORS = [];
  const blackFloor = (parent, cx, cz, w, d, y = 0.045) => {
    const shader = { name: 'BlackFloor', vertexShader: BF_VS, fragmentShader: BF_FS, uniforms: {
      color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uAmp: { value: 0.35 },
      uGlint: { value: 2.5 }, uFmin: { value: 0.5 }, uFmax: { value: 1 }, uDeep: { value: new THREE.Color(BLACK.deep) }, uShallow: { value: new THREE.Color(BLACK.shallow) },
      uLightDir: { value: v3(0, 1, 0) }, uLightCol: { value: new THREE.Color(0xdfe8ff) }, uFoam: { value: new THREE.Color(BLACK.foam) }, uDistort: { value: 0.02 },
      uRings: { value: [...Array(8)].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uFront: { value: new THREE.Vector4(0, 0, 1e4, 0) }, uFD: { value: new THREE.Vector2(1, 0) },
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) } };
    const r = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: Math.round(E.WIDTH * 0.5), textureHeight: Math.round(E.HEIGHT * 0.5), color: 0x9aa6b8, clipBias: 0.003, shader });
    r.material.fog = true; r.rotation.x = -PI / 2; r.position.set(cx, y, cz); r.name = 'A1BlackFloor'; parent.add(r); hookReflector(r); gate(r);
    r.userData.y = y; FLOORS.push(r);
    // registered as a water body (cues.js measures the black floor through E.WATERS; look() re-tints it, set() re-blacks it)
    r.updateMatrixWorld(true); r.userData.water = { center: r.getWorldPosition(v3(0, 0, 0)), w, d }; if (E.WATERS) E.WATERS.push(r);
    // set(o) every frame it is on screen: { amp, rings: [[x, z, t0, k] world], front: [ox, oz, dist, mode], fd: [dx, dz], glint }
    r.set = (o = {}) => { show(r); const un = r.material.uniforms; un.uTime.value = E.T * 0.6; un.uAmp.value = o.amp ?? 0.35; un.uGlint.value = o.glint ?? 2.5;
      un.uFmin.value = o.fmin ?? 0.5; un.color.value.set(o.tint ?? 0x9aa6b8); un.uDeep.value.set(BLACK.deep); un.uShallow.value.set(BLACK.shallow);
      const L = E.curLook; if (L && L.sun) un.uLightDir.value.copy(L.sun[2]).normalize(); un.uLightCol.value.set(L && L.night ? 0xdfe8ff : (L ? L.sun[0] : 0xffffff));
      un.uRings.value.forEach((v, k) => { const g = o.rings && o.rings[k]; if (g) v.set(g[0], g[1], g[2] * 0.6, g[3] ?? 1); else v.set(0, 0, 0, 0); });
      const f = o.front || [0, 0, 1e4, 0]; un.uFront.value.set(f[0], f[1], f[2], f[3] || 0); if (o.fd) un.uFD.value.set(o.fd[0], o.fd[1]); return r; };
    return r;
  };
  // rings are given in world x / z with t0 in story seconds (uTime runs at 0.6 x the clock: the slow oily look)
  // black creep: materials of a floating thing darken below (water y + creep) in world space (a sinking thing "turns black")
  const creepify = root => { const U0 = { uWY: { value: 0 }, uCreep: { value: -9 } };
    const fix = m0 => { const m = m0.clone();
      m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U0);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vA1Y;').replace('#include <project_vertex>', '#include <project_vertex>\nvA1Y = (modelMatrix * vec4(transformed, 1.0)).y;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA1Y; uniform float uWY, uCreep;')
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.006, 0.008, 0.012), smoothstep(uWY + uCreep + 0.015, uWY + uCreep - 0.015, vA1Y));'); };
      m.customProgramCacheKey = () => 'a1creep'; return m; };
    root.traverse(n => { if (n.isMesh) n.material = Array.isArray(n.material) ? n.material.map(fix) : fix(n.material); });
    root.userData.creep = U0; return U0; };
  // float(o, base, t, k): bob and tip like a pool toy (+-0.02, +-6 deg), own phase
  const bob = (o, base, ph, k = 1, ry = 0) => { const t = E.T; o.position.copy(base); o.position.y += 0.02 * k * Math.sin(t * 3.8 + ph * 6);
    o.rotation.set(0.1 * k * Math.sin(t * 2.3 + ph * 5), ry + 0.15 * Math.sin(t * 0.5 + ph), 0.1 * k * Math.sin(t * 2.9 + ph * 3)); };

  // ============================================================================================ SETS (real, or this act's copies)
  // sets.js's own upstairs / living room when it places them (REAL.*); until then this act places the delivered set GLBs
  // (gd_upstairs, gd_living_room: docs/ASSETS.md 5.1 / 5.7, same layout and node names) at its own frames and dresses them
  // with the furniture of docs/ASSETS.md 5.10 / 5.7, all frame-gated. (act2 / act3 do the same for their own lines.)
  const ST = {};
  const noShadowGlass = root => root.traverse(n => { if (!n.isMesh) return; n.castShadow = n.receiveShadow = true;
    const mn = [].concat(n.material).map(m => (m && m.name) || '').join(' '); if (/Glass|Glow|Drape/i.test(mn)) n.castShadow = false; });
  const byMat = (root, name) => { const out = []; root.traverse(n => { if (n.isMesh) for (const m of [].concat(n.material)) if (m && m.name === name && !out.includes(m)) out.push(m); }); return out; };
  const doorM = M(0xf4f1ea, { roughness: 0.45 }), knobM = BRASS;
  // a door on a hinge group (act2's convention): hinge at (x, 0, 0.9), the slab runs toward -Z when closed; rotation.y opens it
  const hingeDoor = (parent, name, x, ry, col) => { const h = grp(parent, v3(x, 0, 0.9), ry, name); const dm = M(col, { roughness: 0.45 });
    B(h, [0.08, 2.8, 1.5], [0, 1.42, -0.77], dm); for (const s of [-1, 1]) B(h, [0.1, 0.1, 0.1], [0.09 * s, 1.3, -1.36], knobM);
    for (const [y, hh] of [[2.0, 0.9], [0.7, 0.9]]) B(h, [0.1, hh, 1.1], [0, y, -0.77], M(new THREE.Color(col).multiplyScalar(0.92), { roughness: 0.5 })); return h; };
  // ---------------------------------------------------------------- the upstairs (hall x 0..16, Daniel's room x < 0, Mia's x > 16)
  if (!REAL.UP) {
    const g = ST.up = gate(grp(world, UP, 0, 'A1Upstairs'));
    if (has('gd_upstairs')) { ST.upShell = place('gd_upstairs', v3(0, 0, 0), 0, 1, null, { parent: g, shadow: true, clone: true }); noShadowGlass(ST.upShell);
      ST.sconceMats = byMat(ST.upShell, 'GlowSconce'); }
    else B(g, [38, 0.2, 12.4], [8, -0.1, 0], MT(floorT, 12, 4), 'HallFloor');
    // the doors: Daniel's (open by day: swung into the hall), Mia's (folded flat against the hall's end wall)
    ST.danDoor = hingeDoor(g, 'A1DanDoor', 0.12, 0, 0xf4f1ea); ST.miaDoor = hingeDoor(g, 'A1MiaDoor', 15.86, PI, 0xf6e2ea);
    // outside the hall window: the neighbours' roofs below (houses on the real ground, y 0 = local -5), a tree top
    for (const [n, x, z, ry, rc] of [['house_b', 4, -17, 0.1, { Wall: 0xc9dcd8, Roof: 0x4a4a52 }], ['house_c', 16, -20, -0.15, { Wall: 0xf0c8b0, Roof: 0x5a3a30 }], ['house_a', -6, -22, 0.2, { Wall: 0xe8e0a8, Roof: 0x6a5040 }]])
      PL(n, g, [x, -5, z], ry, 1, rc, { clone: true, shadow: false });
    PL('nt_oak', g, [10.5, -5, -10], 0.6, 1.0, null, { shadow: false }); PL('nt_pine_tall', g, [1.5, -5, -9.5], 1.2, 0.9, null, { shadow: false }); PL('nt_birch', g, [13, -5, -30], 0.3, 1.1, null, { shadow: false });
    // Daniel's room: bed (navy plaid) foot at x -0.3 on the door line, nightstand + lamp, shelf, poster, wardrobe, rug, curtains
    ST.danBed = PL('bed', g, [-2.3, 0, 0], PI / 2, 1, { Blanket: 0x2a4470, Sheet: 0xe8eef8, Pillow: 0xf0f4ff, StarYellow: 0x6a8ac8, BedWood: 0x8a5a34 }, { clone: true, shadow: true });
    PL('nightstand', g, [-3.9, 0, -1.95], 0, 1); PL('in_lamp_table', g, [-3.9, 1.0, -1.95], 0, 1);
    PL('in_bookshelf_full', g, [-7.5, 0, -5.75], 0, 1, null, { shadow: true }); PL('in_poster', g, [-2.4, 3.1, -5.88], 0, 1.4); PL('in_wardrobe', g, [-9.6, 0, 4.4], PI / 2, 1, null, { shadow: true });
    PL('in_rug', g, [-5.2, 0.012, 2.2], 0.1, 1); for (const sz of [-1, 1]) PL('curtain', g, [-10.85, 3.0, sz * 1.5], PI / 2, 1, { Curtain: 0x24385c }, { clone: true });
    // Mia's room: pink bed right inside her door (foot x 16.3), nightstand (nightlight + clock), wardrobe, toy box, poster, rug, slippers
    ST.miaBed = PL('bed', g, [18.3, 0, 0], -PI / 2, 1, { Blanket: 0xf08ab0, Sheet: 0xffffff, Pillow: 0xfff0f6, StarYellow: 0xfff2a0, BedWood: 0xf4e8ee }, { clone: true, shadow: true });
    PL('nightstand', g, [19.7, 0, -1.95], 0, 1, { Wood: 0xf6eef2, DarkWood: 0xe8d8e0 }, { clone: true });
    PL('in_wardrobe', g, [25.2, 0, -5.4], 0, 1, null, { shadow: true }); PL('in_toy_box', g, [22.4, 0, -5.2], 0.1, 1);
    PL('in_poster', g, [22.6, 3.2, 5.88], PI, 1.3); PL('in_rug', g, [21.5, 0.012, 2.6], -0.1, 1);
    for (const sz of [-1, 1]) PL('curtain', g, [26.85, 3.0, sz * 1.5], -PI / 2, 1, { Curtain: 0xe88aac }, { clone: true });
    ST.slippers = PL('ho_slippers', g, [17.2, 0, 1.9], 0.5, 1);
    ST.miaWater = blackFloor(g, 21.6, 0, 11.2, 12);
  }
  // Mia's nightlight + clock (gd_nightlight / gd_alarm_clock; in the real set too, if sets.js did not put its own there)
  const upAt = (x, y, z) => (ST.up ? v3(x, y, z) : U(x, y, z)), upPar = ST.up || world;
  ST.nightlight = has('gd_nightlight') ? gate(place('gd_nightlight', upAt(19.55, 1.0, -1.85), 0.35, 1, null, { parent: upPar, clone: true })) : gate(grp(upPar, upAt(19.55, 1.0, -1.85)));
  ST.nightGlowM = byMat(ST.nightlight, 'NightGlow');
  ST.clock = has('gd_alarm_clock') ? gate(place('gd_alarm_clock', upAt(19.95, 1.0, -2.25), -0.35, 1, null, { parent: upPar, clone: true })) : gate(grp(upPar, upAt(19.95, 1.0, -2.25)));
  const setClock = (h, m) => { const H = ST.clock.getObjectByName('HourHand'), Mn = ST.clock.getObjectByName('MinuteHand');
    if (H) H.rotation.z = -((h % 12) + m / 60) / 12 * 2 * PI; if (Mn) Mn.rotation.z = -m / 60 * 2 * PI; };
  const nlLight = glight(new THREE.PointLight(0xffd27a, 0, 5, 1.5));

  // ---------------------------------------------------------------- the living room (x -8..8, z -6.5..6.5, ceiling 5.5)
  if (!REAL.LIV) {
    const g = ST.liv = gate(grp(world, LIV, 0, 'A1Living'));
    if (has('gd_living_room')) { ST.livShell = place('gd_living_room', v3(0, 0, 0), 0, 1, null, { parent: g, shadow: true, clone: true }); noShadowGlass(ST.livShell); }
    else B(g, [16.4, 0.2, 13.4], [0, -0.1, 0], MT(floorT, 6, 5), 'Floor');
    ST.couch = PL('gd_couch', g, [0, 0, -3.6], 0, 1, { CouchFabric: 0xc8962a }, { clone: true, shadow: true });
    ST.ctable = PL('gd_coffee_table', g, [0, 0, -1.3], 0, 1, null, { shadow: true });
    ST.tv = PL('gd_tv_stand', g, [0, 0, 6.05], PI, 1, null, { clone: true, shadow: true }); ST.tvGlow = ST.tv ? byMat(ST.tv, 'GlowScreen') : [];
    PL('in_bookshelf_full', g, [7.55, 0, -2.0], -PI / 2, 1, null, { shadow: true }); ST.lrLamp = PL('in_lamp_floor', g, [3.0, 0, -5.6], 0, 1); PL('in_plant_pot', g, [-5.3, 0, 1.6], 0.4, 1);
    PL('in_rug', g, [0, 0.012, -1.6], 0, 1.4); PL('in_coat_rack', g, [7.3, 0, 5.4], -PI / 2, 1);
    ST.livWater = blackFloor(g, 0, 0, 16, 13);
  }
  const tvLight = glight(new THREE.PointLight(0x7a9aff, 0, 12, 1.4)), lrSun = glight(new THREE.PointLight(0xffa060, 0, 16, 1.4));
  const cool = glight(new THREE.PointLight(0xb8c8ff, 0, 10, 1.6));   // the night face fill (placed per shot)
  const doorFill = glight(new THREE.PointLight(0xffe2c0, 0, 4.5, 1.6)); // r8 fix: lifts Daniel's folded-back door leaf off black (hook, line 13)
  const doorLit = (k = 2.2) => { doorFill.position.copy(U(1.35, 2.3, 0.75)); doorFill.intensity = k; };

  // ---------------------------------------------------------------- the neighbour's kitchen (cw_kitchen_room, x -8.3..8.3, z -6.8..6.8)
  if (!REAL.KIT) {
    const g = ST.kit = gate(grp(world, KIT, 0, 'A1Kitchen'));
    if (has('cw_kitchen_room')) { ST.kroom = place('cw_kitchen_room', v3(0, 0, 0), 0, 1, null, { parent: g, shadow: true, clone: true }); const wf = ST.kroom.getObjectByName('WallFront'); if (wf) wf.visible = false;
      ST.kroom.traverse(n => { if (n.isMesh && n.material.name === 'LitOutside') ST.kWin = n.material; }); }
    else { B(g, [16.6, 0.2, 13.6], [0, -0.1, 0], MT(floorT, 6, 5)); B(g, [16.6, 5.5, 0.2], [0, 2.75, -6.9], M(0xe0d8c0)); B(g, [0.2, 5.5, 13.6], [-8.4, 2.75, 0], M(0xe0d8c0)); B(g, [0.2, 5.5, 13.6], [8.4, 2.75, 0], M(0xe0d8c0)); }
    ST.fridge = PL('cw_fridge', g, [-6.4, 0, -5.4], 0, 1, null, { shadow: true, clone: true });
    if (ST.fridge) ST.fridge.traverse(n => { if (n.isMesh && /^Note_(claw|list)$/.test(n.material.name)) { const t = canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#fff6b0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0392b'; c.font = '700 26px Fred'; c.textAlign = 'center';
      c.fillText(n.material.name === 'Note_claw' ? 'PIZZA' : 'SNACKS', w / 2, 50); c.font = '700 18px Fred'; c.fillStyle = '#334'; c.fillText(n.material.name === 'Note_claw' ? 'TUESDAY!' : 'pickles', w / 2, 92); c.fillText(n.material.name === 'Note_claw' ? '' : 'cheese', w / 2, 120); }); t.flipY = false; n.material = n.material.clone(); n.material.map = t; } });
    ST.ktable = PL('bt2_kitchen_table', g, [1.6, 0, 2.5], 0.1, 1, null, { shadow: true });
    ST.kchair = PL('cw_kitchen_chair', g, [4.0, 0, 1.4], 0.8, 1, null, { shadow: true });              // the neighbour's chair (5a)
    ST.kchair2 = PL('cw_kitchen_chair', g, [-2.0, 0, 2.7], 0.3, 1, null, { shadow: true, clone: true }); // the kid's chair (2b)
    PL('bt2_kitchen_counter', g, [8.0, 0, -1.2], -PI / 2, 1, null, { shadow: true }); PL('in_ceiling_lamp', g, [1.6, 5.5, 2.5], 0, 1);
    ST.kitWater = blackFloor(g, 0, 0, 16.6, 13.6);
  }
  // the fridge "door" (cw_fridge is one mesh, in sets.js's kitchen too): a swinging stand-in panel + the lit inside, shown only
  // while it is open (sets.js's fridge stands at the same KIT (-6.4, 0, -5.4))
  { const g = ST.kit || grp(world, KIT, 0, 'A1KitchenExtras');
    // the fridge "door" (the GLB is one mesh): a swinging stand-in panel + the lit inside, shown only while it is open
    ST.fdoor = grp(g, v3(-7.08, 0.08, -4.66), 0, 'A1FridgeDoor'); gate(ST.fdoor);
    B(ST.fdoor, [1.36, 2.84, 0.1], [0.68, 1.42, 0.05], M(0xf2f0ea, { roughness: 0.3 })); B(ST.fdoor, [0.05, 0.7, 0.08], [1.2, 1.7, 0.14], M(0xc8ccd2, { metalness: 0.8, roughness: 0.3 }));
    ST.finside = gate(B(g, [1.3, 2.7, 0.02], [-6.4, 1.5, -4.64], new THREE.MeshStandardMaterial({ map: canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#fff4d8'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(160,170,180,0.7)'; for (const y of [60, 120, 180]) c.fillRect(0, y, w, 5); c.fillStyle = '#e04030'; c.fillRect(20, 30, 26, 30); c.fillStyle = '#50a040'; c.fillRect(60, 86, 24, 34); c.fillStyle = '#f0e080'; c.fillRect(30, 150, 50, 28); c.fillStyle = '#ffffff'; c.fillRect(86, 140, 18, 40); }),
      emissive: 0xffe8c0, emissiveIntensity: 0.9, roughness: 0.6 })));
  }
  // ---------------------------------------------------------------- sets.js's own pieces behind this act's handles (REAL sets)
  // the black floors: sets.js's FloorWater_* Reflectors through its per-frame API (SET.black / floorFront / ring / floorLook), with
  // the same set(o) this act's own floors take: { amp, glint, rings: [[x, z, t0, k]], front: [ox, oz, dist, mode], fd: [dx, dz], inv }
  const setFloor = room => { const F = SET.floors && SET.floors[room === 'mia' ? 'up' : room]; if (!F || !SET.black) return null;
    return { set: (o = {}) => { SET.black(room, true); SET.floorLook({ amp: o.amp ?? 0.35, glint: o.glint ?? 2.5 });
      for (const r of o.rings || []) SET.ring(r[0], r[1], r[2], r[3] ?? 1);
      if (o.front && SET.floorFront) { const [ox, oz, dist, mode] = o.front, b = F.userData.box, cs = [[b[0], b[2]], [b[1], b[2]], [b[0], b[3]], [b[1], b[3]]];
        let mx; if (mode) { const dl = Math.hypot(o.fd[0], o.fd[1]) || 1; mx = Math.max(...cs.map(c => ((c[0] - ox) * o.fd[0] + (c[1] - oz) * o.fd[1]) / dl)); }
        else mx = Math.max(...cs.map(c => Math.hypot(c[0] - ox, c[1] - oz)));
        SET.floorFront(room, clamp(dist / Math.max(1e-3, mx), 0, 1.2), v3(ox, 0, oz), mode ? o.fd : undefined); } } }; };
  if (!ST.livWater) ST.livWater = setFloor('liv');
  if (!ST.kitWater) ST.kitWater = setFloor('kit');
  if (!ST.miaWater) ST.miaWater = setFloor('mia');
  // Daniel's door: sets.js's hinge (0 closed .. 1 open, the same -90 deg swing) behind this act's rotation.y handle
  if (!ST.danDoor && SET.danDoorOpen) ST.danDoor = { rotation: { set y(v) { SET.danDoorOpen(-v / (PI / 2)); }, get y() { return 0; } } };
  if (!ST.tvGlow && SET.tvScreen) ST.tvGlow = [SET.tvScreen];
  if (!ST.sconceMats && SET.upstairsRoom) ST.sconceMats = byMat(SET.upstairsRoom, 'GlowSconce');
  const fridgeLight = glight(new THREE.PointLight(0xffe0b0, 0, 7, 1.5)), hoodLight = glight(new THREE.PointLight(0xffb060, 0, 9, 1.6));

  // ============================================================================================ PROPS (agreed GLB or code)
  const PROP = {};
  // ---- the guards: 9 plush animals in path order (duck, frog, bunny, bear, elephant, penguin, lion, unicorn, puppy)
  const eyeM = M(0x111111, { roughness: 0.3 }), whiteF = M(0xfafaf4, { roughness: 0.9 });
  const sph = (g, r, mat, pos, sc = [1, 1, 1]) => { const m = mesh(new THREE.SphereGeometry(r, 18, 14), mat, g, pos); m.scale.set(...sc); return m; };
  const eyes = (g, y, z, dx, r = 0.035) => { for (const s of [-1, 1]) sph(g, r, eyeM, [s * dx, y, z]); };
  const plush = {
    duck: g => { const F = FUR('#f6cf3a', 'rgba(255,250,200,0.5)', 21); sph(g, 0.24, F, [0, 0.2, 0], [1, 0.85, 1.15]); sph(g, 0.15, F, [0, 0.44, 0.1]); sph(g, 0.08, M(0xf08a20, { roughness: 0.8 }), [0, 0.42, 0.24], [1.2, 0.45, 1.1]);
      eyes(g, 0.48, 0.21, 0.07); for (const s of [-1, 1]) sph(g, 0.08, M(0xf08a20), [s * 0.09, 0.03, 0.12], [1, 0.35, 1.5]); sph(g, 0.06, M(0xc02828), [0, 0.31, 0.15], [2, 0.6, 0.6]); },
    frog: g => { const F = FUR('#58b04a', 'rgba(220,255,180,0.4)', 22); sph(g, 0.26, F, [0, 0.18, 0], [1.15, 0.7, 1]); sph(g, 0.19, FUR('#f0e890', 'rgba(255,255,255,0.4)', 23), [0, 0.16, 0.1], [1, 0.75, 0.8]);
      for (const s of [-1, 1]) { sph(g, 0.09, F, [s * 0.13, 0.36, 0.06]); sph(g, 0.06, whiteF, [s * 0.13, 0.38, 0.12]); sph(g, 0.03, eyeM, [s * 0.13, 0.38, 0.17]); sph(g, 0.035, M(0xf090a0), [s * 0.2, 0.22, 0.2], [1, 0.6, 0.3]); }
      for (const s of [-1, 1]) sph(g, 0.08, F, [s * 0.2, 0.04, 0.16], [1.3, 0.4, 1]); },
    bunny: g => { const F = FUR('#f2a3c0', 'rgba(255,230,240,0.5)', 24), C = FUR('#fbe8e0', 'rgba(255,255,255,0.5)', 25); sph(g, 0.22, F, [0, 0.22, 0], [1, 1.05, 0.9]); sph(g, 0.15, C, [0, 0.2, 0.08], [1, 1.1, 0.7]);
      sph(g, 0.16, F, [0, 0.5, 0.02]); eyes(g, 0.53, 0.15, 0.06); sph(g, 0.025, M(0xe0507a), [0, 0.49, 0.17]);
      const eL = grp(g, v3(-0.07, 0.62, 0), 0.1); eL.rotation.z = 0.5; sph(eL, 0.06, F, [0, 0.14, 0], [0.7, 2.2, 0.5]); const eR = grp(g, v3(0.07, 0.62, 0), -0.1); eR.rotation.z = -0.15; sph(eR, 0.06, F, [0, 0.15, 0], [0.7, 2.4, 0.5]);
      // the paper GUARD badge + the folded newspaper hat
      const bt = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f6c840'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI - PI / 2, r = k % 2 ? 34 : 62; c.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } c.fill();
        c.fillStyle = '#fffdf0'; c.beginPath(); c.arc(64, 66, 34, 0, 2 * PI); c.fill(); c.fillStyle = '#c0392b'; c.font = '900 22px Cap'; c.textAlign = 'center'; c.fillText('GUARD', 64, 74); });
      mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ map: bt, transparent: true, alphaTest: 0.3, roughness: 0.9, side: THREE.DoubleSide }), g, [0.02, 0.27, 0.23], [0, 0, 0.1], false);
      const hat = mesh(new THREE.ConeGeometry(0.15, 0.2, 3), M(0xf4f2ea, { roughness: 0.95 }), g, [0, 0.71, 0], [0, PI / 2, 0]); hat.scale.set(1.3, 1, 0.35); },
    bear: g => { const F = FUR('#8a5a34', 'rgba(220,170,120,0.45)', 26), T = FUR('#d8b080', 'rgba(255,240,210,0.4)', 27); sph(g, 0.42, F, [0, 0.4, 0], [1, 0.95, 0.9]); sph(g, 0.3, T, [0, 0.38, 0.16], [1, 1.1, 0.7]);
      sph(g, 0.3, F, [0, 0.92, 0.02]); sph(g, 0.13, T, [0, 0.86, 0.26], [1.1, 0.8, 0.8]); sph(g, 0.04, eyeM, [0, 0.9, 0.36]); eyes(g, 1.0, 0.26, 0.11, 0.04);
      for (const s of [-1, 1]) { sph(g, 0.11, F, [s * 0.22, 1.16, 0], [1, 1, 0.5]); sph(g, 0.15, F, [s * 0.36, 0.48, 0.12], [0.8, 1.2, 0.8]); sph(g, 0.17, F, [s * 0.2, 0.1, 0.28], [0.9, 0.7, 1.2]); }
      mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 18), M(0xb02a2a, { roughness: 0.8 }), g, [0, 0.68, 0.06], [PI / 2, 0, 0]); },
    elephant: g => { const F = FUR('#b4aac8', 'rgba(255,255,255,0.35)', 28); sph(g, 0.24, F, [0, 0.24, 0], [1.1, 1, 1]); sph(g, 0.18, F, [0, 0.5, 0.06]); eyes(g, 0.56, 0.2, 0.08);
      for (const s of [-1, 1]) sph(g, 0.15, FUR('#f0b0c8', 'rgba(255,255,255,0.3)', 29), [s * 0.19, 0.52, -0.02], [0.4, 1, 0.9]); const tr = mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.22, 10), F, g, [0, 0.47, 0.25], [1.2, 0, 0]); },
    penguin: g => { const K = FUR('#24262e', 'rgba(255,255,255,0.15)', 30); sph(g, 0.22, K, [0, 0.26, 0], [1, 1.25, 0.95]); sph(g, 0.17, whiteF, [0, 0.24, 0.08], [1, 1.2, 0.75]); sph(g, 0.15, K, [0, 0.56, 0]);
      eyes(g, 0.6, 0.13, 0.06); for (const s of [-1, 1]) sph(g, 0.03, whiteF, [s * 0.06, 0.61, 0.12]); sph(g, 0.05, M(0xf09020), [0, 0.55, 0.16], [1, 0.5, 1.2]);
      mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 16), M(0xd02a2a, { roughness: 0.9 }), g, [0, 0.45, 0], [PI / 2, 0, 0]); for (const s of [-1, 1]) sph(g, 0.06, M(0xf09020), [s * 0.08, 0.02, 0.1], [1, 0.4, 1.4]); },
    lion: g => { const F = FUR('#e0b050', 'rgba(255,240,190,0.4)', 31), Mn = FUR('#d06a20', 'rgba(255,190,120,0.4)', 32); sph(g, 0.23, F, [0, 0.24, 0], [1, 1, 1]);
      for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI; sph(g, 0.08, Mn, [Math.sin(a) * 0.16, 0.55 + Math.cos(a) * 0.16, -0.02]); } sph(g, 0.16, F, [0, 0.55, 0.03]); eyes(g, 0.59, 0.17, 0.06); sph(g, 0.03, M(0x5a3020), [0, 0.54, 0.19]); },
    unicorn: g => { const F = whiteF.clone(); F.map = RT(fur('#f8f6f0', 'rgba(220,220,255,0.4)', 33), 2, 2); sph(g, 0.23, F, [0, 0.24, 0], [1, 1, 1.05]); sph(g, 0.16, F, [0, 0.54, 0.05]); eyes(g, 0.57, 0.19, 0.06);
      mesh(new THREE.ConeGeometry(0.04, 0.2, 10), M(0xf0c040, { roughness: 0.3, metalness: 0.5 }), g, [0, 0.76, 0.08], [0.2, 0, 0]);
      for (let k = 0; k < 5; k++) sph(g, 0.06, M([0xf080a0, 0xf0c040, 0x80d080, 0x80b0f0, 0xb080e0][k]), [-0.02, 0.66 - k * 0.07, -0.1 - k * 0.02]); },
    puppy: g => { const F = FUR('#f0e2c4', 'rgba(255,255,255,0.4)', 34), Bn = FUR('#8a5a34', 'rgba(220,170,120,0.4)', 35); sph(g, 0.22, F, [0, 0.22, 0], [1, 1, 1.05]); sph(g, 0.16, F, [0, 0.5, 0.05]);
      sph(g, 0.07, Bn, [0.06, 0.55, 0.15], [1, 1, 0.5]); eyes(g, 0.54, 0.19, 0.06); sph(g, 0.035, eyeM, [0, 0.47, 0.21]); for (const s of [-1, 1]) sph(g, 0.06, Bn, [s * 0.16, 0.45, 0.02], [0.6, 1.8, 0.6]); },
  };
  const ORDER = ['duck', 'frog', 'bunny', 'bear', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy'];
  PROP.guards = ORDER.map((n, k) => { if (has('gd_plush_' + n)) return gate(place('gd_plush_' + n, v3(0, -50, 0), 0, 1, null, { clone: true }));
    const g = gate(grp(world, v3(0, -50, 0), 0, 'A1Plush_' + n)); plush[n](g); g.traverse(c => { if (c.isMesh) c.castShadow = true; }); return g; });
  PROP.G = n => PROP.guards[ORDER.indexOf(n)];
  // ---- the LR floaters: the sneaker (shoe x1.5, red), the rubber bath duck, the TV remote, the wind-up robot
  PROP.sneaker = (() => { const o = has('gd_sneaker') ? gate(place('gd_sneaker', v3(0, -50, 0), 0, 1, null, { clone: true })) : has('shoe') ? gate(place('shoe', v3(0, -50, 0), 0, 1.5, { ShoeUpper: 0xc8332e, ShoeAccent: 0xffffff }, { clone: true })) : gate(grp()); creepify(o); return o; })();
  PROP.rduck = (() => { if (has('gd_rubber_duck')) return gate(place('gd_rubber_duck', v3(0, -50, 0), 0, 1)); const g = gate(grp(world, v3(0, -50, 0), 0, 'A1RubberDuck')), Y = M(0xffc400, { roughness: 0.18 });
    sph(g, 0.13, Y, [0, 0.1, 0], [1.1, 0.8, 1.3]); sph(g, 0.085, Y, [0, 0.21, 0.08]); sph(g, 0.05, M(0xff6a10, { roughness: 0.2 }), [0, 0.2, 0.16], [1.1, 0.4, 1]); eyes(g, 0.24, 0.14, 0.04, 0.016); sph(g, 0.05, Y, [0, 0.13, -0.14], [0.8, 0.8, 0.5]); return g; })();
  PROP.remote = (() => { if (has('gd_remote')) return gate(place('gd_remote', v3(0, -50, 0), 0, 1)); const g = gate(grp(world, v3(0, -50, 0), 0, 'A1Remote')); B(g, [0.09, 0.04, 0.3], [0, 0.02, 0], M(0x1e1e24, { roughness: 0.4 })); for (let k = 0; k < 6; k++) B(g, [0.02, 0.01, 0.02], [(k % 2 ? 0.02 : -0.02), 0.045, -0.08 + Math.floor(k / 2) * 0.05], M(k ? 0x8a8a90 : 0xd02020)); return g; })();
  PROP.robot = (() => { if (has('gd_toy_robot')) return gate(place('gd_toy_robot', v3(0, -50, 0), 0, 1)); const g = gate(grp(world, v3(0, -50, 0), 0, 'A1Robot')), R = M(0xd02a28, { roughness: 0.3, metalness: 0.4 }), Sl = M(0xc8ccd4, { roughness: 0.25, metalness: 0.8 });
    const body = grp(g, v3(0, 0.12, 0)); B(body, [0.2, 0.18, 0.13], [0, 0.11, 0], R); B(body, [0.15, 0.12, 0.13], [0, 0.29, 0], Sl); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 10), glowM(0xffe060, 1.2), body, [s * 0.035, 0.31, 0.068], [PI / 2, 0, 0]); }
    B(body, [0.08, 0.02, 0.01], [0, 0.26, 0.068], M(0x222)); mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), Sl, body, [0, 0.39, 0]); sph(body, 0.016, R, [0, 0.43, 0]);
    for (const s of [-1, 1]) B(body, [0.04, 0.14, 0.05], [s * 0.125, 0.11, 0], Sl);
    const key = grp(body, v3(0, 0.12, -0.08)); mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), Sl, key, [0, 0, -0.02], [PI / 2, 0, 0]); B(key, [0.09, 0.03, 0.008], [0, 0, -0.05], Sl);
    const legs = [-1, 1].map(s => { const l = grp(g, v3(s * 0.05, 0.12, 0)); B(l, [0.06, 0.12, 0.07], [0, -0.06, 0.01], Sl); return l; });
    g.userData = { ...g.userData, key, legs, body }; return g; })();
  creepify(PROP.robot);
  // ---- pizza boxes (6, the neighbour's path; agreed gd_pizza_box)
  const pizzaLid = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d8b884'; c.fillRect(0, 0, w, h); noise(c, w, h, ['rgba(120,80,40,0.2)'], 60, 12, 41); c.fillStyle = 'rgba(160,110,50,0.35)'; c.beginPath(); c.ellipse(190, 70, 26, 18, 0.4, 0, 2 * PI); c.fill();
    c.fillStyle = '#c0392b'; c.beginPath(); c.arc(128, 120, 64, 0, 2 * PI); c.fill(); c.fillStyle = '#fff4e0'; c.font = '900 36px Cap'; c.textAlign = 'center'; c.fillText('PIZZA', 128, 132);
    c.strokeStyle = '#2a1a12'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(96, 160); c.quadraticCurveTo(112, 150, 128, 162); c.quadraticCurveTo(144, 150, 160, 160); c.stroke(); });
  const boxSide = M(0xc8a06a, { roughness: 0.95 });
  PROP.pizza = [...Array(6)].map((_, k) => { if (has('gd_pizza_box')) { const o = gate(place('gd_pizza_box', v3(0, -50, 0), 0, 1, null, { clone: true })); creepify(o); return o; }
    const g = gate(grp(world, v3(0, -50, 0), 0, 'A1Pizza' + k)); mesh(new THREE.BoxGeometry(0.85, 0.09, 0.85), [boxSide, boxSide, new THREE.MeshStandardMaterial({ map: pizzaLid, roughness: 0.9 }), boxSide, boxSide, boxSide], g, [0, 0.045, 0]); creepify(g); return g; });
  // ---- the pickle jar + the crocheted blanket (line 6)
  PROP.jar = (() => { if (has('gd_pickle_jar')) return gate(place('gd_pickle_jar', v3(0, -50, 0), 0, 1)); const g = gate(grp(world, v3(0, -50, 0), 0, 'A1Jar'));
    mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.34, 18), new THREE.MeshStandardMaterial({ color: 0xc8e8b0, transparent: true, opacity: 0.55, roughness: 0.08, metalness: 0.1 }), g, [0, 0.17, 0], [0, 0, 0], false);
    for (let k = 0; k < 5; k++) mesh(new THREE.CapsuleGeometry(0.035, 0.16, 4, 8), M(0x5a8a2a, { roughness: 0.6 }), g, [Math.sin(k * 1.3) * 0.07, 0.15, Math.cos(k * 1.3) * 0.07], [0.1 * k, 0, 0.15]);
    mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 18), M(0xc0302a, { roughness: 0.4 }), g, [0, 0.37, 0]); return g; })();
  PROP.blanket = (() => { if (has('gd_blanket_drape')) return gate(place('gd_blanket_drape', v3(0, -50, 0), 0, 1, null, { shadow: true })); const t = canvasTex(256, 256, (c, w, h) => { const cols = ['#e05a4a', '#f0c040', '#5aa0d0', '#70b060', '#c070c0', '#f08a30']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = '#2a2a30'; c.fillRect(x * 64, y * 64, 64, 64);
      for (let r = 3; r > 0; r--) { c.fillStyle = cols[(x + y * 2 + r) % cols.length]; c.fillRect(x * 64 + 32 - r * 9, y * 64 + 32 - r * 9, r * 18, r * 18); } c.fillStyle = '#f4efe0'; c.fillRect(x * 64 + 30, y * 64 + 30, 4, 4); } });
    const g = gate(grp(world, v3(0, -50, 0), 0, 'A1Blanket')), mat = new THREE.MeshStandardMaterial({ map: RT(t, 1.5, 1.5), roughness: 0.95, side: THREE.DoubleSide });
    B(g, [1.6, 0.06, 1.45], [0, 0.0, 0], mat); B(g, [1.6, 1.1, 0.05], [0, -0.55, 0.74], mat, '', [0.12, 0, 0]); return g; })();
  // (r8 fix: this act's own pink duvet dome is gone: line 8 uses sets.js's gd_duvet_lap, docs/FIX_NOTES_R8.md)
  // ---- R6 hand overlays (agreed gd_hands: HandCrossed / HandPinky; else code), parented to an arm at its end every frame
  const handMat = (id) => { const m = (CH[id] && AVMETA[CH[id].o.av]) ? AVMETA[CH[id].o.av].skin : [0.9, 0.75, 0.6]; return M(new THREE.Color().setRGB(m[0], m[1], m[2], THREE.SRGBColorSpace), { roughness: 0.6 }); };
  const ink = new THREE.MeshBasicMaterial({ color: 0x1a1010, side: THREE.BackSide });
  const finger = (g, mat, len, pos, rot, r = 0.075) => { const f = grp(g, v3(...pos)); f.rotation.set(...rot); mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat, f, [0, -len / 2, 0]);
    const o = mesh(new THREE.CapsuleGeometry(r * 1.28, len * 1.04, 4, 10), ink, f, [0, -len / 2, 0], [0, 0, 0], false); return f; };
  // gd_hands: HandCrossed / HandOpen / HandPinky groups (origin at the wrist, fingers toward -Y), Skin recoloured per character
  const makeHand = (id, kind) => { const nm = { crossed: 'HandCrossed', pinky: 'HandPinky', open: 'HandOpen' }[kind], g = gate(grp(world, v3(0, -50, 0), 0, 'A1Hand_' + kind + '_' + id));
    if (has('gd_hands')) { const src = G.gd_hands.scene.getObjectByName(nm), h = src.clone(true); h.position.set(0, 0, 0); g.add(h);
      const sk = handMat(id); h.traverse(n => { if (n.isMesh) { n.castShadow = true; n.material = [].concat(n.material).map(m => m.name === 'Skin' ? sk : m); if (n.material.length === 1) n.material = n.material[0]; } }); }
    else { const mat = handMat(id); mesh(new THREE.BoxGeometry(0.34, 0.3, 0.2), mat, g, [0, -0.15, 0]); }
    return g; };
  // r8 fix: NO hand / finger props in this act (the crossed-fingers and pinky overlays are gone: the beats read from faces
  // and bodies in medium shots); makeHand stays for reference only and is never called
  const armEndCache = {};
  const armEnd = (id, side) => { const k = id + side; if (armEndCache[k]) return armEndCache[k]; const j = CH[id].P[side === 'R' ? 'ArmR' : 'ArmL'];
    j.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(j.matrixWorld).invert(), bb = new THREE.Box3(), tb = new THREE.Box3();
    j.traverse(n => { if (n.isMesh && !n.name.startsWith('A1Hand') && !(n.parent && /^A1Hand/.test(n.parent.name))) { if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); tb.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld).applyMatrix4(inv); bb.union(tb); } });
    const ws = j.getWorldScale(v3(0, 0, 0)).x; return armEndCache[k] = { y: bb.isEmpty() ? -2 : bb.min.y, w: bb.isEmpty() ? 1 : (bb.max.x - bb.min.x), ws }; };
  // put hand h at the end of id's arm, its wrist width matched to the arm block (call after S() for that character, same frame)
  const handOn = (h, id, side, s = 1, rot = [0, 0, 0]) => { const j = CH[id].P[side === 'R' ? 'ArmR' : 'ArmL'], e = armEnd(id, side); if (h.parent !== j) j.add(h);
    h.position.set(0, e.y + 0.05 * e.w, 0); h.rotation.set(...rot); h.scale.setScalar(0.6 * s * e.w / 0.38); show(h); };

  // ---- the neighbour (CH.nbr; a stand-in from av_crowd_10 + a robe skirt while the cast has the placeholder body)
  let NB = 'nbr';
  if (CH.nbr && /av_crowd_09/.test(CH.nbr.o.av) && RBX.av_crowd_10) { makeChar('a1nbr', { av: 'av_crowd_10' }); NB = 'a1nbr';
    const T = CH.a1nbr.P.Torso, robe = M(0x7fb2d8, { roughness: 0.95 });
    T.updateMatrixWorld(true); const tws = T.getWorldScale(v3(0, 0, 0)).x;
    if (has('gd_robe_skirt')) { const sk = place('gd_robe_skirt', v3(0, -1.0, 0), 0, 1, null, { parent: T, clone: true }); sk.scale.setScalar(1 / tws); }
    // the robe's colour over the torso and the arms (the avatar's own shirt otherwise): thin shells, not boxes over the blocks
    T.traverse(n => { if (n.isMesh && n.parent === T && !/robe/i.test(n.material.name || '')) { n.material = n.material.clone(); n.material.color.set(0x8fc0e0); n.material.map = null; } });
    for (const a of ['ArmL', 'ArmR']) CH.a1nbr.P[a].traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.color.set(0x8fc0e0); n.material.map = null; } }); }
  // the kid on the kitchen chair (2b)
  if (RBX.av_crowd_31 && !CH.a1kid) makeChar('a1kid', { av: 'av_crowd_31' });   // r8: the original round-eye faces (NOGLASS removed)
  PROP.slice = has('cw_pizza_slice') ? gate(place('cw_pizza_slice', v3(0, -50, 0), 0, 1.4)) : null;

  // ============================================================================================ per-frame helpers
  // the upstairs by day / evening / sunrise: stand-in on, the runner down, the sconces' glow
  const upOn = (o = {}) => { if (ST.up) show(ST.up); for (const m of ST.sconceMats || []) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set(0xffd9a0); m.emissiveIntensity = o.sconce ?? 0; } };
  const hideSeg = (...names) => { const root = ST.up || SET.upstairsRoom || world; for (const n of names) hideNow(root.getObjectByName(n)); };
  const livOn = () => { if (ST.liv) show(ST.liv); }, kitOn = () => { if (ST.kit) show(ST.kit); };
  const kitWin = (col, k) => { if (ST.kWin) { ST.kWin.emissive = ST.kWin.emissive || new THREE.Color(); ST.kWin.color.set(col); ST.kWin.emissive.set(col); ST.kWin.emissiveIntensity = k; } };
  const keyAt = (p, k = 2.4, off = v3(1.2, 1.6, 2.0), col = null) => { warm.position.copy(p).add(off); warm.intensity = k; if (col) warm.color.set(col); };
  const guardsAt = (upto = 9, o = {}) => { for (let k = 0; k < 9; k++) { const gd = PROP.guards[k]; if (k >= upto) continue; show(gd); const sp = SPOT[k];
    gd.position.copy(U(sp.x, 0, sp.z)); gd.rotation.set(0, -PI / 2 + (hash(k, 9) - 0.5) * 0.5, 0); if (o.each) o.each(gd, k); } };
  const TOPPLE = (gd, k, t0, dir = 1) => { const x = clamp((E.T - t0) / 0.35); if (x <= 0) return; const e = spr(E.T - t0, 7, 0.5); gd.rotation.z = dir * 1.45 * Math.min(1, e); gd.position.y += 0.05 * Math.sin(PI * x); };

  // ============================================================================================ SHOTS (docs/shotlist_r8.md S01-S16)
  // The r8 cut: fov 85 (CAM.fov), heads by `head:` / distance, the bounded drift presets, eased beats on words, shots across
  // lines (`cont`), short dissolves during moves. No 2D cards, counters, name cards, floor diagrams or sparkles: every beat reads
  // from the world (the props, the black floor's own ripples, the actors, the camera).
  const shots = {}, sub = {};
  const { B: BT } = E;
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' }, DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  // D1: short shots (< 4 s) with a near L: one-way drift (the wander presets pass through zero speed: 31 % of act 1 measured
  // under 0.1 fw/s with them, the reference 8-17 %); DP: a far L in a big room, push only (no orbit to swing the lens out)
  const D1 = { v: 0.26, yaw: 0.25, pitch: 0.12, push: 0.35 }, DP = { v: 0.22, yaw: 0, pitch: 0.1, push: 0.35 };
  const qE = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  // body attitude without touching the Euler order (resetChar zeroes the rotation every frame; the order must stay XYZ):
  const pitch = (id, a, roll = 0) => CH[id].g.quaternion.multiply(qE(a, 0, roll));           // about the body's own X: a < 0 = falls forward
  const lieTo = (id, th) => CH[id].g.quaternion.copy(qE(0, th, 0)).multiply(qE(-PI / 2, 0, 0)).multiply(qE(0, PI, 0)); // on the back, head toward heading th (0 = -Z, -PI/2 = +X)
  const limb = (id, j, x, y = 0, z = 0) => CH[id].P[j].quaternion.premultiply(qE(x, y, z));
  const night = (k = 0.55) => { CUR.fill = k; };
  const coolAt = (p, k = 2.5, d = 9) => { cool.position.copy(p); cool.intensity = k; cool.distance = d; };
  const hideHats = id => { if (CH[id]) CH[id].g.traverse(n => { if (n.isMesh && /hat|satchel|bag|souwest/i.test(n.name)) hideNow(n); }); };
  const AW = (i, w, fb) => { const x = E.lineWordTime(i, w, E.shotStart(i)); return x === null ? fb : x; };   // absolute word time

  // ---------------------------------------------------------------- 0-1 THE HOOK (S01, 0.00 to "Nobody", one unbroken shot)
  // "In this town, after sunset, every floor turns into black water. Touch it, and it pulls you under."
  // Daniel at the hall window at sunset in frame 1; on "every" he runs for his room ahead of the black, which spreads from the
  // window (the front reaches his bed foot on "black"); he jumps up onto the bed foot. On "Touch" he pokes the black with a
  // yardstick, on "pulls" the water yanks it out of his hand and under, and he jerks back.
  // r8 fix: he stands ON his duvet (top 1.03 at x -3.1..-0.49; the footboard rail is x -0.48..-0.32, top 1.27), not on the
  // footboard line x -0.3 where he hung in the air in front of it
  const DUVET = 1.01, BEDX = -1.15, WIN = U(7.2, 0, -2.2), POKE = U(0.9, SET.WY ?? 0.05, -0.6);
  // Daniel's door folded back flat against the hall's +Z wall (the leaf at -90 deg stood in the hall as a big black slab
  // in the hook and line 13): hinge (0, 0.9), leaf 1.8 long, the wall at z 2.2 -> up to ~133 deg is clear of the wall
  // and, in this act's frames only, the leaf's navy lifted (a gated material getter: an emissive copy of the same navy) so the
  // open leaf reads as his blue door, not a black slab at the frame edge; other acts see sets.js's own material untouched
  let doorT = -1, doorHooked = false;
  const hookDoor = () => { if (doorHooked || !(SET.danDoor && SET.danDoor.isObject3D)) return; doorHooked = true; SET.danDoor.traverse(n => { if (!n.isMesh || !/^Door/.test(n.material.name || '')) return;
    let base = n.material; const lit = base.clone(); lit.emissive = base.color.clone().multiplyScalar(0.42); lit.emissiveIntensity = 1;
    Object.defineProperty(n, 'material', { configurable: true, get: () => (doorT === E.T ? lit : base), set: v => { base = v; } }); }); };
  const danDoorWide = () => { hookDoor(); doorT = E.T; if (SET.danDoorOpen) SET.danDoorOpen(1); if (SET.danDoor && SET.danDoor.isObject3D) SET.danDoor.rotation.y = -PI / 2 - 0.72; else if (ST.danDoor) ST.danDoor.rotation.y = -PI / 2; };
  const stick = (() => { const g = gate(grp(world, v3(0, -50, 0), 0, 'A1Yardstick'));
    const t = canvasTex(32, 512, (c, w, h) => { c.fillStyle = '#e8c45a'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2a14'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, y % 64 ? 8 : 16, 2); });
    mesh(new THREE.BoxGeometry(0.06, 0.018, 1), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), g, [0, 0, 0.5]); return g; })();
  const stickTo = (a, b) => { show(stick); stick.position.copy(a); stick.lookAt(b); stick.scale.set(1, 1, Math.max(0.01, a.distanceTo(b))); };
  const handW = (id, side = 'R') => { const j = CH[id].P[side === 'R' ? 'ArmR' : 'ArmL'], e = armEnd(id, side); j.updateMatrixWorld(true); return j.localToWorld(v3(0, e.y + 0.1 * e.w, 0)); };
  const hook = T => {
    const tSun = AW(0, 'sunset', 1.44), tEv = AW(0, 'every', 2.22), tBl = AW(0, 'black', 3.34), tTo = AW(1, 'touch', 4.3), tPu = AW(1, 'pulls', 4.98), tUn = AW(1, 'under', 5.38);
    look(T < tSun + 0.2 ? 'a1sunset' : 'a1evening', U(7.2, 0, 0)); upOn({ sconce: 1.2 });   // a1 looks: sets.js's window shaft (a flat wedge when the lens stands in it) stays off
    danDoorWide(); doorLit(2.5); noShaft();   // hunt fix: the shaft's hard wedge showed on the first frames (t 0-0.4)
    // the black: from the window, ~6 u/s, it reaches the bed foot (7.8 u) on "black", the whole floor ~2 s later
    const t0 = tEv - 0.25, dist = Math.max(0, (T - t0) * 6.0);
    if (T > t0 && SET.floorFront) SET.floorFront('up', dist / 21.7, WIN);
    // the run: window -> his doorway (x 0.55, floor), then a real jump: crouch take-off, an arc over the footboard rail
    // (feet clear 1.27 + margin at x -0.4), the landing on the duvet with a knee dip; a run stride never leaves the floor
    const tR = tEv - 0.12, tJ = tR + 0.72, tL = tJ + 0.36, tB = tL + 0.18, X0 = 0.55;
    if (T < tR) S('dan', U(7.0, 0, -1.0), -2.5, { t: T, face: 'normal', lookAt: U(7.4, 2.4, -3.0), lookW: 0.4 });
    else if (T < tJ) { const k = clamp((T - tR) / (tJ - tR));
      S('dan', U(lerp(7.0, X0, k * (2 - k) * 0.85 + 0.15 * k), 0, lerp(-1.0, 0, k)), PI / 2, { t: T, walk: T * 15, amp: 1, run: true, face: 'shock' }); }
    else if (T < tL) { const k = clamp((T - tJ) / (tL - tJ)), x = lerp(X0, BEDX, k), y = lerp(0, DUVET, k) + 1.05 * Math.sin(PI * k);
      S('dan', U(x, y, 0), PI / 2, { t: T, face: 'shock', act: [[0, 'jump']] });
      limb('dan', 'LegL', 0.65 * Math.sin(PI * k)); limb('dan', 'LegR', 0.45 * Math.sin(PI * k));          // knees tucked over the rail
      limb('dan', 'ArmL', -0.4 * Math.sin(PI * k), 0, -0.5 * Math.sin(PI * k)); limb('dan', 'ArmR', -0.4 * Math.sin(PI * k), 0, 0.5 * Math.sin(PI * k)); }
    else {
      // on the duvet facing the hall; the landing dip, the poke (one arm, the yardstick in his right hand), the yank, the jerk back
      const poke = holdW(T, tTo - 0.3, tPu + 0.02), jerk = holdW(T, tPu + 0.04), land = Math.max(0, 1 - (T - tL) / 0.3);
      const bp = U(BEDX - 0.12 * jerk, DUVET - 0.05 * Math.sin(PI * Math.min(1, (T - tL) / 0.3)), 0.05);
      S('dan', bp, face2(bp, POKE.clone().setY(bp.y)) + PI, { t: T, face: T < tB + 0.35 ? 'shock' : T > tPu ? (T > tUn + 0.2 ? 'worried' : 'shock') : 'worried',
        point: 0.9 * poke, scared: 0.45 * jerk, calm: true, lookAt: POKE.clone().setY(0.4), lookW: 0.8 * (1 - jerk) });
      if (land > 0) { limb('dan', 'LegL', 0.35 * land); limb('dan', 'LegR', 0.35 * land); }
      pitch('dan', -0.22 * poke + 0.16 * jerk);
      if (T > tB + 0.2) {
        const h = handW('dan', 'R');
        if (T < tPu) { const held = h.clone().add(v3(0.55, -0.5, 0.05)), tip = held.lerp(POKE, ease(poke)); stickTo(h, tip); }
        else { const s = clamp((T - tPu) / 0.32); if (s < 1) { const tip = POKE.clone().add(v3(0, -1.6 * ease(s), 0)), a = h.clone().lerp(POKE, ease(s)); a.y -= 0.9 * s * s; stickTo(a, tip); } }
      }
      SET.ring(POKE.x, POKE.z, tTo - 0.02, 0.7); SET.ring(POKE.x, POKE.z, tPu, 1.4); SET.ring(POKE.x, POKE.z, tPu + 0.4, 0.8);
    }
  };
  shots[0] = () => { hook(CUR.T); cam(); };
  // S02 "Nobody comes back up.": the empty hall over the black, the last ring where the stick went under
  shots[1] = () => {
    if (tagIs('hook')) hook(CUR.T);
    else { look('a1evening', U(7.2, 0, 0)); upOn({ sconce: 1.2 }); if (SET.black) SET.black('up', true); if (SET.danDoorOpen) SET.danDoorOpen(1);
      const tPu = AW(1, 'pulls', 4.98); SET.ring(POKE.x, POKE.z, tPu + 0.4, 0.8); SET.floorLook({ amp: 0.22 }); }
    cam();
  };
  sub[0] = [
    { tag: 'hook', fr: 'A1UP', P: [9.3, 1.55, 1.4], L: [7.3, 2.05, -1.6], drift: { v: 0.3, yaw: 0.15, pitch: 0.08, push: 0.05, mode: 'wander' }, ease: 'out',
      beats: [{ at: 'town', P: [8.55, 1.74, 0.26], dur: 1.1, ease: 'out' },   // push past him to the window (a travel, not a dolly: the dolly factor would carry into every later beat)
        BT.whipTo('every', [1.4, 0.75, 0.1], { dur: 0.55, lead: -0.05 }),                   // down to his doorway as the black arrives on the floor (r8 fix: not the bare black floor)
        { at: 'turns', P: [2.45, 1.55, -0.8], dur: 1.0, ease: 'inOut' },                      // along the hall after him, onto his doorway's line (his folded-back door leaf stays out at the left edge)
        BT.whipTo('black', [-0.75, 1.75, -0.15], { dur: 0.7, ease: 'out' })] },              // onto him standing on his duvet, the black in front of the bed
  ];
  sub[1] = [
    { cont: true, tag: 'hook', beats: [BT.push('touch', 0.88, 1.0, { ease: 'out' }), BT.crane('pulls', -8, { dur: 0.8 })] },
    { at: 'nobody', tag: 'still', fr: 'A1UP', P: [2.4, 0.55, 1.2], L: [9.0, 0.3, -0.9], drift: DR, thump: 0.5 },    // S02 dread 1 (r8 fix: 0.55 high: the drift took a 0.32 lens to 0.07 over the water and the near plane cut it)
  ];

  // the path: sets.js's KIT_pizza1..6 (its chair -> fridge line) when it has them, else this act's own kitchen layout
  const BOX = REAL.KIT && MAP.KIT_pizza6 ? [1, 2, 3, 4, 5, 6].map(k => MAP['KIT_pizza' + k].clone()) : [[2.9, 0.2], [1.7, -0.8], [0.3, -1.7], [-1.2, -2.5], [-2.8, -3.3], [-4.4, -4.0]].map(([x, z]) => K(x, 0, z));
  const CHAIR = REAL.KIT && MAP.KIT_chair ? MAP.KIT_chair.clone() : K(4.0, 0, 1.4), SEAT_Y = REAL.KIT && MAP.KIT_seat ? MAP.KIT_seat.y - KIT.y : 0.75, FRIDGE = K(-6.4, 0, -5.4), FFRONT = K(-6.0, 0, -4.15);
  // ---------------------------------------------------------------- 2 "So at sunset, wherever you are, you stay there till morning." (S03 couch, S04 kid)
  const SEAT = { mom: LV(-0.75, 0, -3.42), dad: LV(0.75, 0, -3.42) };
  const couchPair = (t, up, fM, fD) => {
    S('mom', SEAT.mom, PI, { t, sit: true, face: fM, scared: 0.3 * up, calm: true, lookAt: LV(-0.5, 0, 1.0), lookW: 0.5 * up });
    S('dad', SEAT.dad, PI, { t, sit: true, face: fD, hold: 0.6 * up, calm: true, lookAt: LV(0.6, 0, 1.0), lookW: 0.5 * up });
    for (const id of ['mom', 'dad']) { limb(id, 'LegL', 0.75 * up); limb(id, 'LegR', 0.75 * up); }   // feet pulled up off the floor
    hideHats('dad');
  };
  shots[2] = (u, t, d) => {
    if (tagIs('couch')) {
      look('a1sunsetLR', LV(0, 0, -3)); livOn();
      const tS = wd('sunset'), up = snap(u, (tS - 0.05) / d, 6, 0.45);
      // the black front sweeps in from the windows toward their feet
      if (ST.livWater) ST.livWater.set({ front: [LIV.x, LIV.z + 6.6, lerp(5.0, 9.6, clamp(t / (tS + 0.3))), 1], fd: [0, -1], glint: 1.2, amp: 0.3 });
      couchPair(t, up, t < tS ? 'normal' : t < tS + 0.6 ? 'shock' : 'worried', t < tS ? 'normal' : 'shock');
      lrSun.position.copy(LV(2.5, 2.4, 3.6)); lrSun.intensity = 2.0; prac.position.copy(LV(3.0, 2.0, -5.6)); prac.intensity = 2.6;
      keyAt(LV(0, 1.6, -3.4), 1.6, v3(1.2, 1.4, 3.4), 0xffb070);
    } else {
      // another house: a kid on a kitchen chair, the black spreading toward the chair legs
      look('a1sunsetKIT', K(-2, 0, 2.7)); kitOn(); kitWin(0xff9a50, 1.2);
      const KC = CHAIR, KCAM = K(6.8, 1.6, 4.6), chair = SET.kChair || ST.kchair;
      if (ST.kitWater) ST.kitWater.set({ front: [KIT.x, KIT.z - 6.9, lerp(8.6, 10.6, clamp(CUR.su)), 1], fd: [0, 1], glint: 1.3 });
      const a = face2(KC, KCAM) + PI + 0.35;
      if (chair) chair.rotation.y = a + PI;   // the chair's seat front faces the way its sitter faces
      const toCam = KCAM.clone().sub(KC).setY(0).normalize();
      if (CH.a1kid) { S('a1kid', KC.clone(), a, { t, sit: true, face: 'scared', calm: true, lookAt: KC.clone().addScaledVector(toCam, 2.2).add(v3(0, 0.9, 0)), lookW: 0.45 });
        limb('a1kid', 'LegL', 0.7); limb('a1kid', 'LegR', 0.7); limb('a1kid', 'ArmR', 0.6, 0, 0.15); }
      keyAt(KC.clone().add(v3(0, 1.4, 0)), 2.4, toCam.clone().multiplyScalar(2.4).add(v3(0, 1.4, 0)), 0xffa060); hoodLight.position.copy(K(6.5, 3.6, -1)); hoodLight.intensity = 1.2;
    }
    cam();
  };
  sub[2] = [
    { tag: 'couch', fr: 'A1LIV', P: [1.7, 0.75, 0.6], L: [0.0, 1.55, -3.4], drift: D1,
      beats: [BT.crane('sunset', 9, { dur: 0.6 }), BT.whip('wherever', -38, { dur: 0.6, lead: 0.2 })] },
    { at: 'you#1', tag: 'kid', fr: 'A1KIT', P: [6.0, 1.35, 5.2], L: [3.6, 1.45, 3.3], dis: 0.15, drift: D1,                // S04, dissolved in during the whip
      beats: [BT.whipTo(0, [2.5, 1.35, 2.7], { dur: 0.55, ease: 'out' }), BT.pullOut('stay', 1.4, 15, { dur: 0.8 })] },   // alone on the chair over the black till morning
  ];

  // ---------------------------------------------------------------- 3 "Furniture is safe, like islands. Small stuff floats." (S05)
  const FLOAT = { sneaker: LV(1.45, 0, -0.35), rduck: LV(-0.9, 0, 1.1), remote: LV(2.7, 0, -2.4) };
  const floaters = (t, o = {}) => {
    const wy = LIV.y + 0.045;
    if (!o.noSneaker) { show(PROP.sneaker); bob(PROP.sneaker, FLOAT.sneaker.clone().setY(wy - 0.12), 0.3, 1, 0.5); PROP.sneaker.userData.creep.uWY.value = wy; PROP.sneaker.userData.creep.uCreep.value = -9; }
    show(PROP.rduck); bob(PROP.rduck, FLOAT.rduck.clone().setY(wy - 0.06).add(v3(0.12 * Math.sin(E.T * 0.4), 0, 0.08 * Math.sin(E.T * 0.3))), 0.7, 1.4, 0.8 + E.T * 0.3);
    show(PROP.remote); bob(PROP.remote, FLOAT.remote.clone().setY(wy - 0.01).add(v3(0.2 * Math.sin(E.T * 0.25), 0, 0)), 0.1, 0.8, 1.1);
  };
  const tvFlicker = () => { const f = Math.sin(E.T * 11) * Math.sin(E.T * 3.7); for (const m of ST.tvGlow || []) { m.emissive.set(0x8aa8ff); m.emissiveIntensity = 1.2 + 0.4 * f; }
    tvLight.position.copy(LV(0, 1.6, 5.2)); tvLight.intensity = 2.4 + 0.8 * f; };
  shots[3] = (u, t, d) => {
    look('a1moonLR', LV(0, 0, -1)); livOn(); night(0.45);
    if (ST.livWater) ST.livWater.set({ glint: 2.8, rings: [[FLOAT.rduck.x, FLOAT.rduck.z, E.shotStart(3) + 0.3, 0.4], [FLOAT.sneaker.x, FLOAT.sneaker.z, E.shotStart(3) + wd('floats'), 0.5]] });
    tvFlicker(); couchPair(t, 1, 'worried', 'normal');
    floaters(t); coolAt(LV(0.5, 4.2, 1.5), 3.0, 11);
    cam();
  };
  sub[3] = [
    { tag: 'wide', fr: 'A1LIV', P: [5.9, 3.4, 4.6], L: [-0.5, 1.05, -2.0], drift: DP,                                // r8 fix: aimed up at the islands (the black floor no longer fills the bottom half)
      beats: [BT.orbit('islands', 14, { dur: 0.8 }), { at: 'small', P: [3.6, 0.55, 2.6], dur: 0.9, ease: 'out' },   // down to the floaters at water level
        BT.whipTo('small', [1.2, 0.15, 0.4], { dur: 0.9, ease: 'out' })] },
  ];

  // ---------------------------------------------------------------- 4 "You can stand on it for three seconds. Then it sinks." (S06)
  // the tin robot marches to the table edge, hops onto the floating sneaker on "stand", the sneaker dips a little more each
  // second (the count is in the dip and the black creeping up its sides, no numbers), and on "sinks" both go under.
  const TBL_EDGE = LV(1.0, 0.75, -0.95);
  shots[4] = (u, t, d) => {
    look('a1moonLR', LV(1, 0, -0.4)); livOn(); night(0.45);
    const wy = LIV.y + 0.045, tSt = wd('stand'), t3 = wd('three'), tSe = wd('seconds'), tTh = wd('then'), tSk = wd('sinks'), tA = E.shotStart(4);
    const R = PROP.robot; show(R); const hop = clamp((t - (tSt - 0.25)) / 0.32);
    const sink = clamp((t - tSk + 0.1) / 0.75), tick = k => clamp((t - k) / 0.12);
    const dip = (t > tSt + 0.05 ? 0.05 : 0) + 0.035 * (tick(t3) + tick(tSe) + tick(tTh)) + sink * 0.6;   // one dip per counted second
    show(PROP.sneaker); bob(PROP.sneaker, FLOAT.sneaker.clone().setY(wy - 0.12 - dip), 0.3, t > tSt ? 0.35 : 1, 0.5);
    PROP.sneaker.rotation.z += sink * 0.5; PROP.sneaker.userData.creep.uWY.value = wy; PROP.sneaker.userData.creep.uCreep.value = lerp(-0.02, 0.45, clamp((t - t3) / (tSk + 0.2 - t3)));
    const top = PROP.sneaker.localToWorld(v3(0, 0.6, 0.1));
    if (hop <= 0) R.position.copy(TBL_EDGE).add(v3(-0.6 + 0.6 * clamp(t / (tSt - 0.25)), 0, 0));
    else { R.position.lerpVectors(TBL_EDGE, top, ease(hop)); R.position.y += Math.sin(PI * hop) * 0.3; if (hop >= 1) R.position.copy(top); }
    R.rotation.set(sink * 0.5, PI * 0.35, sink * 0.3 + (hop > 0 && hop < 1 ? -0.4 * Math.sin(PI * hop) : 0));
    const wk = E.T * 9, LG = ['LegL', 'LegR'].map(n => R.getObjectByName(n)), KY = R.getObjectByName('Key');
    LG.forEach((l, k) => { if (l) l.rotation.x = 0.5 * Math.sin(wk + k * PI); }); if (KY) KY.rotation.z = E.T * 4;
    R.userData.creep.uWY.value = wy; R.userData.creep.uCreep.value = lerp(-0.02, 0.3, sink);
    const fx = FLOAT.sneaker.x, fz = FLOAT.sneaker.z;
    if (ST.livWater) ST.livWater.set({ glint: 2.8, rings: [[fx, fz, tA + tSt + 0.05, 1], [fx, fz, tA + t3, 0.45], [fx, fz, tA + tSe, 0.45], [fx, fz, tA + tTh, 0.5], [fx, fz, tA + tSk, 1.2], [fx, fz, tA + tSk + 0.4, 0.7]] });
    floaters(t, { noSneaker: true }); tvFlicker(); couchPair(t, 1, 'worried', 'normal');
    coolAt(FLOAT.sneaker.clone().add(v3(0.8, 2.6, 1.4)), 3.6, 7);
    cam();
  };
  sub[4] = [
    { tag: 'count', fr: 'A1LIV', P: [2.5, 0.42, 2.3], L: [0.95, 0.35, -0.1], dis: 0.15, drift: D1,                     // dissolved in during S05's descent
      beats: [BT.push('three', 0.8, 1.1, { ease: 'in' }), BT.crane('sinks', -18, { dur: 0.6, lead: -0.1 })] },
  ];

  // ---------------------------------------------------------------- 5-6 "My neighbor once hopped to his fridge on pizza boxes, for a snack. Every box sank behind him." (S07)
  const boxes = (sinkFrom = null) => { const wy = KIT.y + 0.045; BOX.forEach((p, k) => { const b = PROP.pizza[k]; show(b); let dy = 0, s = 0;
      if (sinkFrom) { s = clamp((E.T - sinkFrom[k]) / 0.7); dy = s * 0.4; b.userData.creep.uCreep.value = lerp(0.0, 0.2, s); } else b.userData.creep.uCreep.value = 0.0;
      b.userData.creep.uWY.value = wy; bob(b, p.clone().setY(wy - 0.035 - dy), k * 0.37, sinkFrom ? 0.6 : 0.5, k * 0.4); b.rotation.x += 0.35 * s; }); };
  // the neighbour's path: chair -> box 0 on "hopped" -> boxes 1..5 between "fridge" and "snack" -> the fridge front
  const hopTimes = () => { const tH = wd('hopped'), tF = wd('fridge'), tS = wd('snack'); return [tH - 0.1, ...[1, 2, 3, 4, 5].map(k => tF + (tS - 0.35 - tF) * (k - 1) / 4), tS - 0.12]; };
  const nbrPos = t => { const ts = hopTimes(), pts = [CHAIR.clone().setY(KIT.y + SEAT_Y), ...BOX.map(p => p.clone().setY(KIT.y + 0.09)), FFRONT.clone()];
    let k = 0; while (k < ts.length && t >= ts[k]) k++;
    if (k === 0) return { p: pts[0], air: 0, k: 0, dir: face2(pts[0], pts[1]) + PI };
    const h = clamp((t - ts[k - 1]) / (k === 1 ? 0.3 : 0.22)), a = pts[k - 1], b = pts[k], p = a.clone().lerp(b, ease(h)); p.y += Math.sin(PI * h) * (k === 1 ? 1.15 : 0.5);
    return { p, air: h < 1 ? Math.sin(PI * h) : 0, k, land: ts[k - 1] + 0.22, dir: face2(a, b) + PI }; };
  shots[5] = (u, t, d) => {
    look('a1moonKIT', K(-1.5, 0, -1.5)); kitOn(); kitWin(0x1a2a4a, 0.3); night(0.5);
    const tS = wd('snack'), np = nbrPos(t), tA = E.shotStart(5);
    boxes();
    const open = snap(u, (tS - 0.02) / d, 5, 0.5);
    if (ST.fdoor && open > 0.01) { show(ST.fdoor, ST.finside); ST.fdoor.rotation.y = -1.7 * Math.min(1.05, open); fridgeLight.position.copy(K(-6.2, 1.8, -3.7)); fridgeLight.intensity = 3.4 * Math.min(1, open); }
    S(NB, np.p, np.dir, { t, face: t < wd('hopped') - 0.1 ? 'normal' : 'happy', act: np.air > 0.05 ? [[0, 'jump']] : undefined, reach: open * 0.7, lookAt: FRIDGE.clone().setY(KIT.y + 2.0), lookW: 0.6 });
    const ts = hopTimes(), rings = []; for (let k = 1; k <= Math.min(np.k, 6); k++) rings.push([BOX[k - 1].x, BOX[k - 1].z, tA + ts[k - 1] + 0.22, 0.9]);
    if (ST.kitWater) ST.kitWater.set({ glint: 1.0, rings: rings.slice(-8) });   // a low moon glint: the full one is a white blob on the box path
    hoodLight.position.copy(K(7.0, 3.4, -1.2)); hoodLight.intensity = 1.8; coolAt(K(-0.6, 4.6, -0.8), 3.6, 13);
    cam();
  };
  sub[5] = [
    { tag: 'nbr', fr: 'A1KIT', trk: [NB, [0, 1.6, 0], 1], L: [0, 0, 0], a: 48, e: 12, head: 0.055, hm: 0.58, drift: DF,
      beats: [BT.orbit('fridge', -20, { dur: 0.8 }), BT.crane('snack', -8, { dur: 0.5 })] },
  ];

  // ---------------------------------------------------------------- 6 "...He slept on the fridge till morning." (S07 runs on, S08 sunrise)
  const FTOP = K(-6.4, 3.0, -5.4);
  shots[6] = (u, t, d) => {
    const tA = E.shotStart(6);
    if (tagIs('sink')) {
      look('a1moonKIT', K(-3, 0, -3)); kitOn(); kitWin(0x1a2a4a, 0.3); night(0.5);
      const t0 = wd('every'), t1 = wd('him') + 0.1, sinkT = BOX.map((_, k) => tA + t0 + (t1 - t0) * k / 5);
      boxes(sinkT);
      // he scrambles up the fridge front with the pickle jar and rolls on top
      const cl = clamp((t - 0.1) / (subT('sleep') - 0.5));
      if (cl < 0.7) { const k = cl / 0.7; S(NB, FFRONT.clone().add(v3(0, 2.75 * ease(k), -0.12 * k)), PI, { t, climb: 1, face: k < 0.5 ? 'shock' : 'happy' }); }
      else { const k = (cl - 0.7) / 0.3; S(NB, FTOP.clone().add(v3(-0.9, 0.25 * (1 - k), 0.55 * (1 - k))), -PI / 2, { t, face: 'happy', hold: 0.6, lie: k > 0.5 }); if (k > 0.5) lieTo(NB, -PI / 2); }
      show(PROP.jar); handOn(PROP.jar, NB, 'L', 1.0, [PI, 0, 0]);
      if (ST.kitWater) ST.kitWater.set({ amp: 0.12, glint: 0.3, rings: sinkT.map((s, k) => [BOX[k].x, BOX[k].z, s, 1]).slice(0, 8) });   // low glint: the moon lobe was a white cloud on the water
      hoodLight.position.copy(K(7.0, 3.4, -1.2)); hoodLight.intensity = 2.2; coolAt(K(-3.4, 3.8, -1.4), 4.0, 10);
      if (ST.fdoor) { show(ST.fdoor); ST.fdoor.rotation.y = -1.75; }
    } else {
      look('a1sunriseKIT', K(-6.4, 3, -5.4)); kitOn(); kitWin(0xffb080, 1.3);
      // dawn: asleep on top, overhanging, one foot dangling, hugging the jar, under the crocheted blanket; the floor is planks again
      const br = Math.sin(E.T * 2.2);
      // on his side, head toward +X, face toward the room (+Z) and the lens: qZ(-90) . qY(180)
      S(NB, FTOP.clone().add(v3(-1.15, 0.42 + 0.01 * br, -0.05)), 0, { t, lie: true, face: FC('f_snore', 'closed'), calm: true }); CH[NB].g.quaternion.copy(qE(0, 0, -PI / 2)).multiply(qE(0, PI, 0));
      limb(NB, 'LegR', -0.9, 0, 0.15); limb(NB, 'ArmL', 0.4, 0, 0.6);
      if (PROP.jar.parent !== world) world.add(PROP.jar);   // the sink shot left it in his hand (handOn re-parents); hugged on the fridge top now
      show(PROP.jar); PROP.jar.position.copy(FTOP).add(v3(-0.45, 0.62, 0.32)); PROP.jar.rotation.set(0.2, 0, 1.4); PROP.jar.scale.setScalar(1);
      show(PROP.blanket); PROP.blanket.position.copy(FTOP).add(v3(-0.75, 0.5 + 0.012 * br, 0.0)); PROP.blanket.rotation.set(0, 0, 0);
      keyAt(FTOP, 2.0, v3(3.0, 1.2, 3.2), 0xffb080);
    }
    cam();
  };
  sub[6] = [
    { cont: true, tag: 'sink', beats: [BT.whipTo('every', [-5.0, 1.9, -3.7], { dur: 0.65 }), BT.push('behind', 0.85, 0.8)] },   // r8 fix: him on the fridge front AND the last boxes sinking behind him (not the bare black floor)
    { at: 'he', tag: 'sleep', fr: 'A1KIT', P: [-2.9, 3.5, -2.3], L: [-5.6, 3.3, -5.3], drift: D1, beats: [BT.push('fridge', 0.92, 1.0)] },   // S08 sunrise
  ];

  // ---------------------------------------------------------------- 7 "I'm Daniel, and I trip over everything. I'd sink on the first box." (S09 walk + trip, S10 box)
  shots[7] = (u, t, d) => {
    const tD = wd('daniel'), tTr = wd('trip');
    if (!tagIs('box')) {
      look(LK('day', 'a1day'), U(3, 0, 0)); upOn();
      danDoorWide();
      const tW = tTr - 0.25;   // he walks out toward the lens, waves on "Daniel", and trips over NOTHING on "trip"
      if (t < tW) walk('dan', U(0.6, 0, 0), U(1.8, 0, 0), clamp(t / tW), t, { speed: 7, face: t > tD - 0.1 ? 'happy' : 'normal', act: [[tD - 0.1, 'hello', { upper: 'T' }]], lookAt: 'cam', lookW: 0.6 });
      else {
        // the faceplant on the flat runner; lifts his head, glasses on (dazed)
        const st = t - tW, f = clamp((st - 0.2) / 0.32), x = lerp(1.8, 2.15, clamp(st / 0.52));
        if (f <= 0) walk('dan', U(1.8, 0, 0), U(2.15, 0, 0), clamp(st / 0.52), t, { speed: 7, face: 'normal' });
        else { S('dan', U(x, 0.12 * ease(f), 0), -PI / 2, { t, act: [[0, 'whoa']], face: f < 0.6 ? 'shock' : FC('f_dazed', 'shock') }); pitch('dan', -1.42 * ease(f));
          limb('dan', 'ArmL', 2.4 * ease(f)); limb('dan', 'ArmR', 2.4 * ease(f)); limb('dan', 'Head', 0.9 * seg(st, 0.8, 1.1)); }
      }
      keyAt(U(3, 1.6, 0), 1.0, v3(1.5, 2.0, 3.0), 0xfff0d0);
    } else {
      // IMAGINED: Daniel on ONE pizza box in the black kitchen, wobbling, the box tipping, black over its edge
      const IB = BOX[2];
      CUR.memory = true; look('a1memoryKIT', IB); kitOn(); kitWin(0x1a2a4a, 0.25); night(0.6);
      const st = CUR.st, wy = KIT.y + 0.045, b = PROP.pizza[2]; show(b); const tip = seg(st, 0.35, 1.3);
      b.position.copy(IB).setY(wy - 0.035 - 0.08 * tip); b.rotation.set(0.3 * tip, 0, -0.16 * Math.sin(st * 9) * (1 - tip * 0.5)); b.userData.creep.uWY.value = wy; b.userData.creep.uCreep.value = 0.05 + 0.3 * tip;
      S('dan', IB.clone().setY(wy + 0.06 - 0.1 * tip), face2(IB, K(0.8, 0, 2.8)) + PI, { t, face: 'f_c_terror', act: [[0, 'whoa']], armsUp: 1.05 + 0.06 * Math.sin(st * 11), lookAt: 'cam', lookW: 0.3 });
      pitch('dan', 0.1 * Math.sin(st * 7) + 0.2 * tip, 0.14 * Math.sin(st * 5.3));
      const tB = E.shotStart(7) + subT('box');
      if (ST.kitWater) ST.kitWater.set({ glint: 2.2, rings: [[b.position.x, b.position.z, tB + 0.1, 1], [b.position.x, b.position.z, tB + 0.7, 1.3]] });
      coolAt(IB.clone().add(v3(1.8, 3.2, 2.2)), 3.0, 9);
    }
    cam();
  };
  sub[7] = [
    { tag: 'walk', fr: 'A1UP', P: [6.6, 1.15, 1.1], L: [2.2, 1.45, 0], drift: D1,
      beats: [BT.crane('trip', -14, { dur: 0.6 }), { at: 'everything', lookTo: [3.7, 0.45, 0.0], dur: 0.7, ease: 'out' }, { at: 'everything', P: [7.4, 0.5, 0.6], dur: 0.7, ease: 'out' }] },
    { at: "i'd", tag: 'box', fr: 'A1KIT', P: [-0.4, 0.45, 1.6], L: [-1.9, 0.6, -0.8], dis: 0.18, drift: D1,               // S10 imagined, up from the box to his face
      beats: [BT.whipTo(0, [-1.9, 1.6, -0.8], { dur: 0.8, ease: 'out' })] },
  ];

  // ---------------------------------------------------------------- 8 "My little sister, Mia, is scared of the dark." (S11)
  shots[8] = (u, t, d) => {
    look('a1nightMR', U(19, 0, 0)); upOn(); night(0.3);
    if (ST.miaWater) ST.miaWater.set({ glint: 2.4, tint: 0x8a96a8 });
    show(ST.nightlight, ST.clock); setClock(9, 0);
    // r8 fix: sets.js's gd_duvet_lap (folded to her waist, the hump over her legs) replaces this act's pink dome
    if (SET.miaDuvet) SET.miaDuvet('lap'); for (const m of ST.nightGlowM) { m.emissive.set(0xffe08a); m.emissiveIntensity = 0.9; }
    nlLight.position.copy(U(19.5, 1.45, -1.6)); nlLight.intensity = 3.0;
    // Mia sits up against her pillow, the duvet over her lap, hugging herself, eyes wide on the nightlight; a small tremble;
    // on "scared" she sinks a little lower under the duvet as the camera pulls away into the dark room
    const tr = 0.006 * Math.sin(E.T * 31), low = holdW(t, wd('scared'));
    // on the sheet (seat 0.87, hips x 19.15-19.35, legs under the hump): the sit clip keeps the root at standing height, so
    // the root is lowered by the leg length less half its depth (act2's seatY); "sinks lower" on "scared" is 0.04 at most
    const seat = 0.87 + 0.19 * (CH.mia.sc / CH.dan.sc) - 2 * CH.mia.sc;
    S('mia', U(19.25, seat + tr - 0.04 * low, 0.05), PI / 2, { t, sit: true, face: FC('f_peek', 'scared'), calm: true, lookAt: U(19.55, 1.25, -1.85), lookW: 0.75 });
    limb('mia', 'ArmL', -1.05, 0, 0.12); limb('mia', 'ArmR', -1.05, 0, -0.12);   // hands down on the duvet over her lap, not two blocks held out
    if (ST.slippers) { ST.slippers.position.set(17.2, 0.06 + 0.012 * Math.sin(E.T * 3), 1.9); ST.slippers.rotation.set(0.05 * Math.sin(E.T * 2.4), 0.5, 0.05 * Math.sin(E.T * 2.9)); }
    coolAt(U(18.6, 3.6, 2.6), 1.2, 7);
    cam();
  };
  sub[8] = [
    { tag: 'mia', fr: 'A1UP', P: [17.9, 1.7, -2.0], L: [19.2, 1.3, 0.0], dis: 0.15, drift: D1,                             // her face turned to the nightlight
      beats: [BT.pullOut('scared', 2.0, 18, { dur: 0.8 })] },
  ];

  // ---------------------------------------------------------------- 9 "She made me promise, "If I ever scream at night, you'll come."" (S12)
  let MIA_DOOR = U(15.75, 0, 0.15), DAN_AT = U(14.45, 0, -0.2);
  const pairAt = i => { MIA_DOOR = U(15.75, 0, i === 9 ? 0.15 : -0.15); DAN_AT = U(14.45, 0, i === 9 ? -0.2 : 0.2); };
  // r8 fix: sets.js's additive window shaft reads as a hard flat wedge across the frame when the lens is in / near it (lines
  // 11-12, the low lenses down the hall): hidden in those frames only (found once by its signature: additive, renderOrder 6)
  let SHAFT = null; const noShaft = () => { if (SHAFT === null) SHAFT = world.children.find(o => o.isMesh && o.renderOrder === 6 && o.material && o.material.blending === THREE.AdditiveBlending && o.geometry.attributes.color) || false; if (SHAFT) hideNow(SHAFT); };
  // hunt fix: lent to act2 (lines 14 / 16: the same black door slab and the same shaft wedge flashing on the sunset->night change)
  SET.a1DoorLift = () => { hookDoor(); doorT = E.T; }; SET.a1NoShaft = () => noShaft();
  const eveningHall = (focus) => { look(LK('evening', 'a1evening'), focus); upOn({ sconce: 1.3 }); prac.position.copy(U(9.4, 3.3, 1.7)); prac.intensity = 1.8; };
  const pair = (t, fM, fD, danCam = 0) => {
    S('mia', MIA_DOOR, face2(MIA_DOOR, DAN_AT) + PI, { t, face: fM, lookAt: DAN_AT.clone().setY(UP.y + 2.65), lookW: 0.9 });
    S('dan', DAN_AT, face2(DAN_AT, MIA_DOOR) + PI + 0.4 * Math.min(1, danCam), { t, face: fD, lookAt: danCam > 0.5 ? U(13.0, UP.y + 1.75, -1.9) : MIA_DOOR.clone().setY(UP.y + 1.5), lookW: 0.9 });
    limb('dan', 'Torso', -0.12); };
  shots[9] = (u, t, d) => {
    eveningHall(U(15, 0, 0)); pairAt(9);
    const tE = wd('ever'), quote = t > wd('if') - 0.05;
    pair(t, quote ? 'f_c_talk_open' : 'f_c_tears', t > tE ? 'happy' : 'normal');
    // Mia holds her arm out to him for the promise (her left, toward him; no hand prop)
    const pk = holdW(t, 0.25); limb('mia', 'ArmL', 0.95 * pk, 0, -0.12 * pk);
    hideSeg('HallWallR_2', 'HallWallR_2Mesh');   // the lens sits at the +Z wall line
    keyAt(U(15.1, 1.6, 0), 1.6, v3(-1.0, 1.4, 2.4), 0xffb070);
    cam();
  };
  sub[9] = [
    { tag: 'side', fr: 'A1UP', L: [15.15, 1.55, 0.0], a: -48, e: 2, r: 3.2, drift: { ...D0, v: 0.34 },
      beats: [BT.orbit('if', -22, { dur: 0.65 }), BT.push('scream', 0.8, 1.0)] },                                      // to the OTS onto Mia
  ];

  // ---------------------------------------------------------------- 10 "I promised. With my fingers crossed." (S13)
  shots[10] = (u, t, d) => {
    eveningHall(U(15, 0, 0)); pairAt(10);
    const hook2 = holdW(t, 0.05), tC = wd('crossed'), gl = holdW(t, tC - 0.25);
    pair(t, 'happy', gl > 0.3 ? 'grin' : 'happy', gl);
    // the promise: his right arm out to her left (the arm blocks meet, no hand props); his LEFT arm tucked behind his back
    // (the camera's side), and on "crossed" a guilty grin and a glance to the lens. No finger geometry: the words carry it.
    limb('mia', 'ArmL', 0.95, 0, -0.12); limb('dan', 'ArmR', 0.95 * hook2, 0, 0.12 * hook2);
    limb('dan', 'ArmL', -0.32, 0, 0.3);    // back and in: the arm block ends behind his hip

    keyAt(U(14.6, 1.4, 0), 1.6, v3(-1.6, 1.0, -1.6), 0xffb070);
    cam();
  };
  sub[10] = [
    // r8 fix: a medium two-shot in profile from the -Z side (his left side, the tucked arm toward the lens), Daniel's face
    // readable; on "with" a slow push onto him as he grins to the lens. No hand close-up.
    // a medium two-shot from behind his left shoulder (the -Z side): his left arm tucked behind his back toward the lens, Mia
    // beyond facing him; on "with" a slow push as he turns his head back over his shoulder to the lens with a guilty grin
    { tag: 'behind', fr: 'A1UP', P: [12.9, 1.75, -1.9], L: [14.95, 1.5, 0.0], dis: 0.12, drift: D1,                      // dissolved in during S12's push
      beats: [{ at: 'with', lookTo: [14.6, 1.65, 0.1], dolly: 0.94, dur: 0.9, ease: 'inOut' }] },
  ];

  // ---------------------------------------------------------------- 11 "Every evening, Mia lined up stuffed animals down the hall, from my door to hers." (S14 THE PLANT)
  // the line is the twist's evidence: evenly spaced, door to door, read by the camera alone. Six are down; she sets the last three
  // as she works back to her own door (the lion, the unicorn, the puppy at her door).
  const PLANT = [0.3, 1.4, 2.5];
  shots[11] = (u, t, d) => {
    eveningHall(U(8, 0, 0)); noShaft();
    guardsAt(6);
    const st = CUR.st; let j = 0; while (j < 2 && st > PLANT[j] + 0.5) j++;
    const at = q => U(SPOT[6 + q].x + 0.4, 0, 0.95);
    let mp;
    if (j > 0 && st < PLANT[j] - 0.05) { const a = PLANT[j - 1] + 0.5, b = PLANT[j] - 0.05; mp = at(j - 1).lerp(at(j), clamp((st - a) / (b - a)));
      walk('mia', at(j - 1), at(j), clamp((st - a) / (b - a)), t, { speed: 6, face: 'happy', hold: 0.8 }); }
    else { mp = at(j); const set = seg(st, PLANT[j], PLANT[j] + 0.45), sp = SPOT[6 + j];
      S('mia', mp, face2(mp, U(sp.x, 0, sp.z)) + PI, { t, face: 'happy', hold: 0.8 * (1 - set), reach: 0.7 * set, lookAt: U(sp.x, 0.3, sp.z), lookW: 0.9 });
      limb('mia', 'Torso', -0.35 * set); }
    for (let q = 0; q <= j; q++) { const k = 6 + q, gd = PROP.guards[k], sp = SPOT[k], set = seg(st, PLANT[q], PLANT[q] + 0.45), held = mp.clone().add(v3(-0.3, 0.8, 0));
      show(gd); gd.position.lerpVectors(held, U(sp.x, 0, sp.z), ease(set)); gd.rotation.set(0, -PI / 2 + (hash(k, 9) - 0.5) * 0.5 * set, 0); }
    keyAt(U(10, 1.6, 0), 1.0, v3(0, 2.0, 1.5), 0xffb070);
    cam();
  };
  sub[11] = [
    { tag: 'row', fr: 'A1UP', P: [0.35, 0.8, 1.6], L: [9.0, 0.75, -0.55], drift: DF,   // the +Z side: Mia works on the lens side of the line, clear of it
      beats: [BT.track('down', [10.2, 0.75, -0.55], 1.0), { at: 'from', P: [1.6, 3.7, -1.0], dur: 0.9, ease: 'out' }] },  // up the wall: the whole even line, door to door
  ];

  // ---------------------------------------------------------------- 12 ""They're guards," she said. "For the night."" (S15)
  shots[12] = (u, t, d) => {
    eveningHall(U(5, 0, 0)); noShaft(); guardsAt(9);
    const bun = PROP.guards[2], sp = SPOT[2], tS = wd('said'), tF = wd('for');
    // she sits the bunny up, salutes it, then turns to the lens on "For the night", chin up
    const up = seg(t, 0.05, 0.45); bun.position.copy(U(sp.x, 0, sp.z)); bun.rotation.set(-0.5 * (1 - up), -PI / 2 + 0.7, 0);
    const turn = holdW(t, tF - 0.1), sal = ease(clamp((t - tS + 0.3) / 0.3)) * (1 - ease(clamp((t - tF + 0.25) / 0.35)));   // hunt fix: the sprung salute never fully came down (her arm stayed out, half a T)
    const mp = U(5.3, 0, 0.6); S('mia', mp, lerp(face2(mp, U(sp.x, 0, sp.z)) + PI, PI / 2 + 0.55, Math.min(1, turn)), { t, face: FC('f_salute', 'happy'),
      lookAt: turn > 0.5 ? 'cam' : U(sp.x, 0.4, sp.z), lookW: 0.9, headX: turn > 0.5 ? -0.12 : 0 });
    limb('mia', 'ArmR', 0.9 * sal, 0, 2.3 * sal);
    const tin = clamp(Math.min(1, turn)); limb('mia', 'ArmL', -0.9 * tin, 0, 0.1 * tin); limb('mia', 'ArmR', -0.9 * tin, 0, -0.1 * tin);   // hunt fix: arms in at her sides, not splayed
    keyAt(U(4, 1.6, 0.5), 1.4, v3(-1.6, 1.2, 1.2), 0xffb070);
    cam();
  };
  sub[12] = [
    { fr: 'A1UP', P: [2.4, 1.15, 0.3], L: [5.2, 1.3, 0.55], drift: D1, beats: [BT.pullOut('for', 1.45, 10, { dur: 0.75 }), BT.orbit('for', 15)] },   // low; as she turns to the lens the camera backs off: Mia standing guard in her line
  ];

  // ---------------------------------------------------------------- 13 "Every morning, I tripped over a guard every two steps." (S16)
  // half asleep out of his room at sunrise, then a stumble every two steps, word-relative: duck "tripped", frog "guard",
  // bunny "two", bear "steps"; each guard topples
  shots[13] = (u, t, d) => {
    look(LK('sunrise', 'a1sunrise'), U(3, 0, 0)); upOn();
    danDoorWide(); doorLit(2.5);
    const tT = wd('tripped'), hits = [tT, wd('guard'), wd('two'), wd('steps')], t0 = tT - 0.4;
    guardsAt(9, { each: (gd, k) => { if (k < 4) TOPPLE(gd, k, E.shotStart(13) + hits[k], k % 2 ? 1 : -1); } });
    if (t < t0) { walk('dan', U(-0.2, 0, 0.3), U(0.6, 0, 0.3), clamp(t / t0), t, { speed: 5, sad: true, face: 'blank' }); limb('dan', 'ArmR', 2.2, 0, -0.3); limb('dan', 'ArmL', 0, 0, 0.42); }   // rubbing his eyes
    else {
      const xs = [0.6, ...SPOT.slice(0, 4).map(s => s.x + 0.05)], ts = [t0, ...hits.map(h => h + 0.05)];
      let j = 0; while (j < ts.length - 1 && t > ts[j + 1]) j++;
      const x = j < ts.length - 1 ? lerp(xs[j], xs[j + 1], clamp((t - ts[j]) / (ts[j + 1] - ts[j]))) : xs[xs.length - 1] + (t - ts[ts.length - 1]) * 0.9;
      let wh = 0; for (const h of hits) { const dt = t - h; if (dt > -0.05 && dt < 0.4) wh = Math.max(wh, Math.sin(PI * clamp((dt + 0.05) / 0.45))); }
      walk('dan', U(x - 0.01, 0, 0.3), U(x, 0, 0.3), 1, t, { speed: 6, amp: 0.45, face: t > hits[3] ? FC('f_dazed', 'shock') : wh > 0.3 ? 'scared' : 'worried', act: wh > 0.05 ? [[0, 'whoa', { w: wh, only: ['Torso', 'Head'] }]] : undefined });
      // hunt fix: the whoa clip's arms (straight out to the sides, a T) replaced by a short forward catch
      limb('dan', 'ArmL', -0.35 * wh, 0, 0.08 * wh); limb('dan', 'ArmR', -0.3 * wh, 0, -0.08 * wh);   // (back: toward the wide lens a forward arm reads as a T)
      limb('dan', 'ArmL', 0, 0, 0.42); limb('dan', 'ArmR', 0, 0, -0.42);   // hunt fix: the low wide lens made his ~25 deg rest splay read as a T; arms in at his sides
      CH.dan.g.position.copy(U(x, 0, 0.3)); pitch('dan', -0.35 * wh, 0.1 * wh * Math.sin(t * 13));
    }
    keyAt(U(2, 1.6, 0), 0.8, v3(-1.5, 1.6, 2.0), 0xffc0a0);
    cam();
  };
  sub[13] = [
    { tag: 'out', fr: 'A1UP', trk: ['dan', [0, 1.0, 0], 1], L: [0, 0, 0], a: 108, e: 6, head: 0.065, drift: DF,   // the -Z side of the hall: his open door leaf stays at the left edge
      beats: [BT.crane('guard', -10, { dur: 0.45 }), BT.orbit('steps', -14, { dur: 0.6 })] },
  ];

  // ============================================================================================ sound
  // web/story/cues.js OWNS THE SOUND (object cues gated on the source being in frame, beats on words); the engine adds the cut
  // thumps from the cut list. This act only stages the sources where cues.js expects them: the black floor, the TV, the
  // floaters, the robot, the pizza boxes, the fridge, the guards, the clock, the nightlight.
  const events = () => {};

  return { lines: [0, 13], shots, sub, events };
}
