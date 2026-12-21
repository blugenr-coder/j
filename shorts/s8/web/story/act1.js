// "Mia's Guards" (s8) - ACT 1: lines 0-13 (the rule: black-water floors after sunset, the 3-second float, the neighbour's
// pizza boxes; Daniel trips over everything; Mia, the promise with crossed fingers, the guards planted down the hall).
// Contract: export default (E) => ({ lines: [0, 13], shots: { i: (u, t, d, i) => {...} }, sub: { i: [sub-shots] }, events(H) {...} })
// The cut: docs/shotlist.md act 1 (0-based lines), in the lake grammar with s7's ZOOMED-OUT camera: the same lens as boat2
// (fov 38-44 here, never wider), faces at r 3.9-6 from the head (head ~10-15 % of the frame height), wides for the places,
// no extreme close-up insert in this act (the act's inserts are props / the floor, no face over ~16 %). PULL stays 1.
// Every cut is a WORD (`at:`) and every cue a word / cut (H.W, H.sub, H.at): the voice is a Piper placeholder.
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
    place, G, RBX, AVMETA, world, canvasTex, planks, std, addBox, face2, CUR, tagIs, subT, rng, hash, scene, makeChar, LOOKS,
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
  addLook('a1moonLR', { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x5a72b0, 0x120e14, 0.5], sun: [0xa8bce8, 1.55, Ld(0.35, 1.0, 1)], exp: 1.28, night: true, indoor: true,
    water: 0xb0bccc, waterLook: BLACK, grade: 'saturate(1.08) contrast(1.2) brightness(1.02)', bloom: [0.72, 3.6, 0.75] });
  addLook('a1moonKIT', { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x5a72b0, 0x120e14, 0.55], sun: [0xa8bce8, 1.5, Ld(0.25, 1.0, -1)], exp: 1.28, night: true, indoor: true,
    water: 0xb0bccc, waterLook: BLACK, grade: 'saturate(1.08) contrast(1.2) brightness(1.02)', bloom: [0.72, 3.6, 0.75] });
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
  // bubbles: tiny additive specks rising from a contact patch (under a foot / a sinking thing only)
  const bubMat = new THREE.PointsMaterial({ color: 0xcfe0ff, size: 0.045, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
  const bubGeo = new THREE.BufferGeometry(); bubGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 160), 3));
  const BUB = gate(new THREE.Points(bubGeo, bubMat)); BUB.frustumCulled = false; world.add(BUB);
  // bubbles(list): [[x, y, z, t0, dur, rad]] world, story seconds
  const bubbles = list => { const a = bubGeo.attributes.position.array; let n = 0;
    for (const [x, y, z, t0, dur, rad = 0.14] of list) { const age = E.T - t0; if (age < 0 || age > dur) continue;
      for (let j = 0; j < 18 && n < 160; j++) { const per = 0.5 + 0.4 * hash(j, 3), ph = (age + hash(j, 7) * per) % per, k = ph / per;
        const ang = hash(j, 11) * 2 * PI, rr0 = rad * Math.sqrt(hash(j, 13));
        a[3 * n] = x + Math.cos(ang) * rr0; a[3 * n + 1] = y + 0.01 + k * 0.1; a[3 * n + 2] = z + Math.sin(ang) * rr0; n++; } }
    for (let j = n; j < 160; j++) a[3 * j + 1] = -999; bubGeo.attributes.position.needsUpdate = true; if (n) show(BUB); };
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

  // ---------------------------------------------------------------- the town at sunset (line 0a): s7's aerial ring, no claw props
  ST.town = gate(grp(world, v3(0, 0, 0), 0, 'A1Town'));
  if (SET.ringHouses && SET.ringHouses.length) {
    // sets.js's own aerial ring: give every house its own Window material (kept in the engine's windowMats, so setWindows still
    // drives them) so line 0a can light them house by house
    ST.townWins = []; SET.ringHouses.forEach((h, k) => h && h.traverse(n => { if (!n.isMesh || Array.isArray(n.material) || n.material.name !== 'Window') return;
      const m = n.material.clone(); n.material = m; if (E.windowMats && !E.windowMats.includes(m)) E.windowMats.push(m); ST.townWins.push({ m, k: hash(k, 5) }); }));
  } else { const PAL = [{ Wall: 0xf2e2c4, Shutter: 0x2f5a46, DoorPaint: 0x8a2a24, Roof: 0x6a4a3a }, { Wall: 0xc9dcd8, Shutter: 0x24405c, DoorPaint: 0xd8a030, Roof: 0x4a4a52 },
      { Wall: 0xf0c8b0, Shutter: 0x5a2a2a, DoorPaint: 0x2a5a3a, Roof: 0x5a3a30 }, { Wall: 0xe8e0a8, Shutter: 0x4a6a2a, DoorPaint: 0x2a3a6a, Roof: 0x6a5040 },
      { Wall: 0xd8c8e0, Shutter: 0x3a2a5a, DoorPaint: 0xb04030, Roof: 0x3e3e48 }, { Wall: 0xf4f0e6, Shutter: 0x8a3020, DoorPaint: 0x1f4f6f, Roof: 0x5e4436 }];
    const HM = ['house_a', 'house_c', 'house_b', 'house_d'], face0 = (x, z) => Math.atan2(-x, -z), list = [];
    for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI + 0.3; list.push([a, 27 + (k % 2) * 1.5]); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI + 0.1; list.push([a, 47 + (k % 3) * 2]); }
    for (let k = 0; k < 22; k++) { const a = k / 22 * 2 * PI + 0.05; list.push([a, 70 + (k % 2) * 3]); }
    ST.townHouses = list.map(([a, R], k) => { const x = Math.sin(a) * R, z = Math.cos(a) * R; return PL(HM[k % 4], ST.town, [x, 0, z], face0(x, z), 1, PAL[k % 6], { clone: true, shadow: R < 40 }); }).filter(Boolean);
    for (let k = 0; k < 44; k++) { const a = k / 44 * 2 * PI + 0.11, R = 36 + (k % 5) * 9; const x = Math.sin(a) * R, z = Math.cos(a) * R; PL(['nt_oak', 'nt_pine_tall', 'nt_oak2', 'nt_birch'][k % 4], ST.town, [x, 0, z], k * 1.3, 0.8 + (k % 3) * 0.1, null, { shadow: false }); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + 0.39, x = Math.sin(a) * 18, z = Math.cos(a) * 18; PL('st_lamp_classic', ST.town, [x, 0, z], face0(x, z), 1); }
    PL('cw_clock_tower', ST.town, [-6, 0, -34], 0.3, 1); PL('cw_school', ST.town, [-30, 0, -14], PI / 3, 1);
    const road = M(0x4a4648, { roughness: 0.95 }); for (const [w, d, x, z, ry] of [[160, 5, 0, -2, 0], [5, 160, 4, 0, 0], [5, 120, -38, 10, 0.4]]) B(ST.town, [w, 0.02, d], [x, 0.004, z], road, '', [0, ry, 0]);
    // window lights of the town (each house its own Window material): come on house by house through the shot
    ST.townWins = []; ST.townHouses.forEach((h, k) => h.traverse(n => { if (n.isMesh && n.material.name === 'Window') ST.townWins.push({ m: n.material, k: hash(k, 5) }); })); }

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
  // ---- Mia's duvet hump (line 8: she lies UNDER it, only her eyes above the edge)
  PROP.duvet = (() => { const g = gate(grp(ST.up || world, v3(17.7, 0, 0), 0, 'A1Duvet')), t = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f08ab0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); }
      c.fillStyle = '#fff6b0'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(16 + (k % 3) * 40, 16 + Math.floor(k / 3) * 64, 5, 0, 2 * PI); c.fill(); } });
    const m = mesh(new THREE.SphereGeometry(1, 24, 12, 0, 2 * PI, 0, PI / 2), new THREE.MeshStandardMaterial({ map: RT(t, 3, 2), roughness: 0.95 }), g, [0, 0.9, 0]); m.scale.set(1.35, 0.44, 1.15); return g; })();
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
  PROP.handX = makeHand('dan', 'crossed'); if (E.TRACK) E.TRACK.a1handX = PROP.handX; PROP.handP = makeHand('dan', 'pinky'); PROP.handM = makeHand('mia', 'pinky');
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
  if (RBX.av_crowd_31 && !CH.a1kid) makeChar('a1kid', { av: 'av_crowd_31', fmap: SETS.NOGLASS });   // QA_FINAL: no glasses-look faces
  PROP.slice = has('cw_pizza_slice') ? gate(place('cw_pizza_slice', v3(0, -50, 0), 0, 1.4)) : null;

  // ============================================================================================ 2D cards (CUR.overlay)
  // upper third (0.16-0.30 H), white with a pop spring, clear of the one-word captions (0.60-0.72 H)
  const card = (txt, sub, icon, k, y = 0.2) => (ctx, W, H) => { if (k <= 0.01) return; ctx.save(); const s = Math.min(1.12, k), cx = W / 2, cy = H * y;
    ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.5); const w = W * 0.78, h = H * 0.085;
    ctx.fillStyle = 'rgba(16,20,34,0.78)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.3); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = W * 0.006; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let fs = Math.round(W * 0.062); ctx.font = `900 ${fs}px Cap`; const room = w - (icon ? h * 1.35 : 0) - W * 0.04, tw = ctx.measureText(txt).width; if (tw > room) { fs = Math.floor(fs * room / tw); ctx.font = `900 ${fs}px Cap`; } ctx.fillText(txt, icon ? h * 0.62 : 0, 0); // QA: shrink to fit ("SMALL STUFF = FLOATS" ran under the icon and off the card)
    if (icon) icon(ctx, -w / 2 + h * 0.62, 0, h * 0.42); if (sub) { ctx.font = `700 ${Math.round(W * 0.036)}px Fred`; ctx.fillText(sub, 0, h * 0.75); } ctx.restore(); };
  const iconCheck = (ctx, x, y, r) => { ctx.fillStyle = '#3cc060'; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * PI); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.45, y); ctx.lineTo(x - r * 0.1, y + r * 0.38); ctx.lineTo(x + r * 0.5, y - r * 0.4); ctx.stroke(); };
  const iconWave = (ctx, x, y, r) => { ctx.fillStyle = '#3a8ad8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * PI); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
    for (const dy of [-0.25, 0.2]) { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const xx = x - r * 0.6 + k * r * 0.1; ctx.lineTo(xx, y + dy * r + Math.sin(k * 0.9) * r * 0.12); } ctx.stroke(); } };
  const bigNum = (n, k) => (ctx, W, H) => { if (k <= 0.01) return; ctx.save(); ctx.translate(W / 2, H * 0.22); const s = Math.min(1.15, k); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.4);
    ctx.font = `900 ${Math.round(W * 0.22)}px Cap`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = W * 0.022; ctx.strokeStyle = 'rgba(10,14,30,0.9)'; ctx.strokeText(String(n), 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(String(n), 0, 0); ctx.restore(); };
  const nameCard = (k) => (ctx, W, H) => { if (k <= 0.01) return; ctx.save(); ctx.translate(W / 2, H * 0.19); const s = Math.min(1.12, k); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.4);
    ctx.font = `900 ${Math.round(W * 0.13)}px Cap`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = W * 0.02; ctx.strokeStyle = '#1a3a7a'; ctx.strokeText('DANIEL', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('DANIEL', 0, 0);
    ctx.font = `700 ${Math.round(W * 0.04)}px Fred`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('(me)', 0, W * 0.1); ctx.restore(); };
  const both = (...fs) => (ctx, W, H, t) => fs.forEach(f => f && f(ctx, W, H, t));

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

  // ============================================================================================ SHOTS
  const shots = {}, sub = {};
  const qE = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  // body attitude without touching the Euler order (resetChar zeroes the rotation every frame; the order must stay XYZ):
  const pitch = (id, a, roll = 0) => CH[id].g.quaternion.multiply(qE(a, 0, roll));           // about the body's own X: a < 0 = falls forward
  const lieTo = (id, th) => CH[id].g.quaternion.copy(qE(0, th, 0)).multiply(qE(-PI / 2, 0, 0)).multiply(qE(0, PI, 0)); // on the back, head toward heading th (0 = -Z, -PI/2 = +X)
  const limb = (id, j, x, y = 0, z = 0) => CH[id].P[j].quaternion.premultiply(qE(x, y, z));
  const night = (k = 0.55) => { CUR.fill = k; };
  const coolAt = (p, k = 2.5, d = 9) => { cool.position.copy(p); cool.intensity = k; cool.distance = d; };
  const hideHats = id => { if (CH[id]) CH[id].g.traverse(n => { if (n.isMesh && /hat|satchel|bag|souwest/i.test(n.name)) hideNow(n); }); };

  // ---------------------------------------------------------------- 0 "In this town, after sunset, every floor turns into black water."
  shots[0] = (u, t, d) => {
    if (tagIs('town')) {
      look('a1sunset', v3(0, 0, 0)); show(ST.town);
      // the windows come on house by house through the shot (a pure function of the shot time)
      for (const w of ST.townWins) { const k = clamp((u * 1.6 - 0.15 - w.k * 0.7) / 0.12); w.m.emissive.set(0xffc060); w.m.emissiveIntensity = 1.6 * k; }
    } else {
      // inside the family's living room: the floor turns black from the window wall toward the lens, "floor" -> "water"
      look('a1sunsetLR', LV(0, 0, 1)); livOn();
      const a = wd('floor') - 0.15, b = wd('water') + 0.35, k = clamp((t - a) / (b - a));
      if (ST.livWater) ST.livWater.set({ front: [LIV.x, LIV.z + 6.6, 0.2 + ease(k) * 13.4, 1], fd: [0, -1], glint: 1.4, amp: 0.3 });
      lrSun.position.copy(LV(3.0, 2.6, 4.4)); lrSun.intensity = 2.2; prac.position.copy(LV(3.0, 2.0, -5.6)); prac.intensity = 2.4;
      keyAt(LV(1, 1.5, -1), 1.4, v3(2, 2.6, -2.5), 0xffb070);
    }
    cam();
  };
  sub[0] = [
    { tag: 'town', P: [62, 30, 80], L: [0, 3, 0], push: 0.08, pan: 4, roll: [0, 1.5], fov: 44 },                                        // 0a aerial, into the low sun
    { at: 'every', tag: 'lr', fr: 'A1LIV', P: [5.4, 3.7, -5.0], P1: [5.0, 3.5, -4.4], L: [0.2, 0.1, 2.6], fov: 40 },                   // 0b the LR floor turns black
  ];

  // ---------------------------------------------------------------- 1 "Touch it, and it pulls you under. Nobody comes back up."
  const RING1 = LV(-4.0, 0, 2.4);
  shots[1] = (u, t, d) => {
    look('a1moonLR', LV(-3, 0, 1)); livOn(); night(0.35);
    const tU = E.shotStart(1) + wd('touch') - 0.1;
    if (ST.livWater) ST.livWater.set({ rings: [[RING1.x, RING1.z, tU, 1.3], [RING1.x, RING1.z, tU + 0.35, 0.7]], amp: lerp(0.35, 0.12, seg(u, 0.55, 1)), glint: 2.8 });
    bubbles([[RING1.x, 0.05 + LIV.y, RING1.z, tU, wd('nobody') - wd('touch') + 0.1, 0.18]]);
    coolAt(LV(-3.2, 3.2, 3.6), tagIs('still') ? 4.0 : 2.2, tagIs('still') ? 12 : 9); if (tagIs('still')) night(0.6);
    cam();
  };
  sub[1] = [
    { fr: 'A1LIV', P: [-1.3, 0.95, 4.3], L: [-4.0, 0.06, 2.3], push: 0.08, fov: 38 },                                                // 1a low over the water: a ring, bubbles
    { at: 'nobody', tag: 'still', fr: 'A1LIV', P: [-0.6, 3.2, 6.0], L: [-4.4, 0.6, 1.6], push: -0.1, fov: 40 },                                    // 1b high: it goes still (PULL-OUT)
  ];

  // the path: sets.js's KIT_pizza1..6 (its chair -> fridge line) when it has them, else this act's own kitchen layout
  const BOX = REAL.KIT && MAP.KIT_pizza6 ? [1, 2, 3, 4, 5, 6].map(k => MAP['KIT_pizza' + k].clone()) : [[2.9, 0.2], [1.7, -0.8], [0.3, -1.7], [-1.2, -2.5], [-2.8, -3.3], [-4.4, -4.0]].map(([x, z]) => K(x, 0, z));
  const CHAIR = REAL.KIT && MAP.KIT_chair ? MAP.KIT_chair.clone() : K(4.0, 0, 1.4), SEAT_Y = REAL.KIT && MAP.KIT_seat ? MAP.KIT_seat.y - KIT.y : 0.75, FRIDGE = K(-6.4, 0, -5.4), FFRONT = K(-6.0, 0, -4.15);
  // ---------------------------------------------------------------- 2 "So at sunset, wherever you are, you stay there till morning."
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
      // another house: a kid on a kitchen chair, the black spreading in a ring toward the chair legs
      look('a1sunsetKIT', K(-2, 0, 2.7)); kitOn(); kitWin(0xff9a50, 1.2);
      const KC = CHAIR, KCAM = K(6.8, 1.6, 4.6), chair = SET.kChair || ST.kchair;
      // the black arrives from the window wall (-Z) and runs in under the table and the chair legs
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
    { tag: 'couch', fr: 'A1LIV', L: [0, 1.75, -3.4], a: 0, e: -4, r: 6.2, push: 0.06, fov: 44 },                                          // 2a Mom and Dad yank their feet up
    { at: 'you#1', tag: 'kid', fr: 'A1KIT', P: [6.8, 1.6, 4.6], L: [CHAIR.x - KIT.x, 1.4, CHAIR.z - KIT.z - 0.2], push: 0.08, fov: 40 },                            // 2b a kid freezes on a kitchen chair
  ];

  // ---------------------------------------------------------------- 3 "Furniture is safe, like islands. Small stuff floats."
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
    if (ST.livWater) ST.livWater.set({ glint: 2.8, rings: [[FLOAT.rduck.x, FLOAT.rduck.z, E.shotStart(3) + 0.3, 0.4]] });
    tvFlicker(); couchPair(t, 1, 'worried', 'normal');
    floaters(t); coolAt(LV(0.5, 4.2, 1.5), 3.0, 11);
    const tSafe = wd('safe'), tSm = subT('small');
    CUR.overlay = tagIs('wide') ? card('FURNITURE = SAFE', null, iconCheck, snap(u, (tSafe - 0.05) / d, 6, 0.5)) : card('SMALL STUFF = FLOATS', null, iconWave, snap(u, (tSm + 0.08) / d, 6, 0.5));
    cam();
  };
  sub[3] = [
    { tag: 'wide', fr: 'A1LIV', P: [5.8, 5.0, 5.4], L: [-0.2, 0.5, -1.8], push: 0.06, roll: [0, 1], fov: 44 },                            // 3a the islands
    { at: 'small', tag: 'small', fr: 'A1LIV', P: [3.6, 1.05, 2.4], L: [1.2, 0.15, -0.3], push: 0.08, fov: 40 },                            // 3b the sneaker bobs (duck + remote beyond)
  ];

  // ---------------------------------------------------------------- 4 "You can stand on it for three seconds. Then it sinks."
  const TBL_EDGE = LV(1.0, 0.75, -0.95);
  shots[4] = (u, t, d) => {
    look('a1moonLR', LV(1, 0, -0.4)); livOn(); night(0.45);
    const wy = LIV.y + 0.045, tSt = wd('stand'), t3 = wd('three'), tSe = wd('seconds'), tTh = wd('then'), tSk = wd('sinks'), tA = E.shotStart(4);
    // the tin robot marches along the table to its edge, hops down onto the sneaker on "stand", keeps marching on the spot
    const R = PROP.robot; show(R); const hop = clamp((t - (tSt - 0.25)) / 0.32);
    const sink = clamp((t - tSk + 0.1) / 0.75), dip = (t > tSt + 0.05 ? 0.06 : 0) + 0.06 * clamp((t - t3) / (tSk - t3)) + sink * 0.6;
    show(PROP.sneaker); bob(PROP.sneaker, FLOAT.sneaker.clone().setY(wy - 0.12 - dip), 0.3, t > tSt ? 0.35 : 1, 0.5);
    PROP.sneaker.rotation.z += sink * 0.5; PROP.sneaker.userData.creep.uWY.value = wy; PROP.sneaker.userData.creep.uCreep.value = lerp(-0.02, 0.45, clamp((t - t3) / (tSk + 0.2 - t3)));
    const top = PROP.sneaker.localToWorld(v3(0, 0.6, 0.1));
    if (hop <= 0) R.position.copy(TBL_EDGE).add(v3(-0.6 + 0.6 * clamp(t / (tSt - 0.25)), 0, 0));
    else { R.position.lerpVectors(TBL_EDGE, top, ease(hop)); R.position.y += Math.sin(PI * hop) * 0.3; if (hop >= 1) R.position.copy(top); }
    R.rotation.set(sink * 0.5, PI * 0.35, sink * 0.3 + (hop > 0 && hop < 1 ? -0.4 * Math.sin(PI * hop) : 0));
    const wk = E.T * 9, LG = ['LegL', 'LegR'].map(n => R.getObjectByName(n)), KY = R.getObjectByName('Key');
    LG.forEach((l, k) => { if (l) l.rotation.x = 0.5 * Math.sin(wk + k * PI); }); if (KY) KY.rotation.z = E.T * 4;
    R.userData.creep.uWY.value = wy; R.userData.creep.uCreep.value = lerp(-0.02, 0.3, sink);
    if (ST.livWater) ST.livWater.set({ glint: 2.8, rings: [[FLOAT.sneaker.x, FLOAT.sneaker.z, tA + tSt + 0.05, 1], [FLOAT.sneaker.x, FLOAT.sneaker.z, tA + tSk, 1.2], [FLOAT.sneaker.x, FLOAT.sneaker.z, tA + tSk + 0.4, 0.7]] });
    bubbles([[FLOAT.sneaker.x, wy, FLOAT.sneaker.z, tA + tSt, 0.5, 0.2], [FLOAT.sneaker.x, wy, FLOAT.sneaker.z, tA + t3, d, 0.24]]);
    floaters(t, { noSneaker: true }); tvFlicker(); couchPair(t, 1, 'worried', 'normal');
    coolAt(FLOAT.sneaker.clone().add(v3(0.8, 2.6, 1.4)), 2.4, 7);
    // 1 / 2 / 3 on "three", "seconds", "then"
    if (tagIs('count')) { const n = t >= tTh - 0.04 ? 3 : t >= tSe - 0.04 ? 2 : 1, t0 = n === 3 ? tTh : n === 2 ? tSe : t3; CUR.overlay = bigNum(n, spr(t - t0 + 0.04, 7, 0.45)); }
    cam();
  };
  sub[4] = [
    { fr: 'A1LIV', P: [3.6, 1.45, 1.8], L: [1.1, 0.5, -0.6], push: 0.08, fov: 40 },                                                    // 4a the robot hops onto the sneaker
    { at: 'three', tag: 'count', fr: 'A1LIV', P: [3.1, 0.95, 1.4], L: [1.4, 0.3, -0.35], push: 0.1, fov: 38 },                         // 4b 1, 2, 3 and it sinks
  ];

  // ---------------------------------------------------------------- 5 "My neighbor once hopped to his fridge on pizza boxes, for a snack."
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
    if (ST.kitWater) ST.kitWater.set({ glint: 2.6, rings: rings.slice(-8) });
    if (np.k > 0 && np.k <= 6) bubbles([[BOX[np.k - 1].x, KIT.y + 0.05, BOX[np.k - 1].z, tA + (np.land || t), 0.5, 0.22]]);
    hoodLight.position.copy(K(7.0, 3.4, -1.2)); hoodLight.intensity = 1.8; coolAt(K(-0.6, 4.6, -0.8), 3.6, 13);
    cam();
  };
  sub[5] = [
    { fr: 'A1KIT', trk: [NB, [0, 1.2, 0], 0.7], P: [-1.8, 2.8, 4.2], L: [2.2, 2.2, 2.2], push: 0.06, fov: 44 },                                                    // 5a the man on his chair, the box path to the fridge
    { at: 'fridge', fr: 'A1KIT', trk: [NB, [0, 1.5, 0], 0.85], P: [-5.8, 2.3, 2.9], P1: [-3.8, 2.5, 1.4], L: [0, 1.5, 0], roll: [0, 1.5], fov: 44 }, // 5b box, box, box: tracking with him
  ];

  // ---------------------------------------------------------------- 6 "Every box sank behind him. He slept on the fridge till morning."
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
      if (ST.kitWater) ST.kitWater.set({ glint: 2.6, rings: sinkT.map((s, k) => [BOX[k].x, BOX[k].z, s, 1]).slice(0, 8) });
      bubbles(BOX.map((p, k) => [p.x, KIT.y + 0.05, p.z, sinkT[k], 0.9, 0.3]));
      hoodLight.position.copy(K(7.0, 3.4, -1.2)); hoodLight.intensity = 1.6; coolAt(K(-3.4, 4.6, -2.2), 3.6, 12);
      if (ST.fdoor) { show(ST.fdoor); ST.fdoor.rotation.y = -1.75; }
    } else {
      look('a1sunriseKIT', K(-6.4, 3, -5.4)); kitOn(); kitWin(0xffb080, 1.3);
      // dawn: asleep on top, overhanging, one foot dangling, hugging the jar, under the crocheted blanket; the floor is planks again
      const br = Math.sin(E.T * 2.2);
      // on his side, head toward +X, face toward the room (+Z) and the lens: qZ(-90) . qY(180)
      S(NB, FTOP.clone().add(v3(-1.15, 0.42 + 0.01 * br, -0.05)), 0, { t, lie: true, face: FC('f_snore', 'closed'), calm: true }); CH[NB].g.quaternion.copy(qE(0, 0, -PI / 2)).multiply(qE(0, PI, 0));
      limb(NB, 'LegR', -0.9, 0, 0.15); limb(NB, 'ArmL', 0.4, 0, 0.6);
      if (PROP.jar.parent !== world) world.add(PROP.jar);   // 6a left it in his hand (handOn re-parents); hugged on the fridge top now
      show(PROP.jar); PROP.jar.position.copy(FTOP).add(v3(-0.45, 0.62, 0.32)); PROP.jar.rotation.set(0.2, 0, 1.4); PROP.jar.scale.setScalar(1);
      show(PROP.blanket); PROP.blanket.position.copy(FTOP).add(v3(-0.75, 0.5 + 0.012 * br, 0.0)); PROP.blanket.rotation.set(0, 0, 0);
      keyAt(FTOP, 2.0, v3(3.0, 1.2, 3.2), 0xffb080);
    }
    cam();
  };
  sub[6] = [
    { tag: 'sink', fr: 'A1KIT', P: [1.2, 2.5, 3.6], L: [-3.8, 2.6, -3.2], push: 0.06, fov: 40 },  /* QA: look 0.6 higher, his head was at the top edge */                                       // 6a every box sinks; he makes the fridge
    { at: 'he', tag: 'sleep', fr: 'A1KIT', P: [-4.0, 4.9, 0.0], L: [-5.7, 3.4, -5.2], push: 0.08, fov: 40 },                            // 6b dawn: asleep on the fridge
  ];

  // ---------------------------------------------------------------- 7 "I'm Daniel, and I trip over everything. I'd sink on the first box."
  shots[7] = (u, t, d) => {
    const tD = wd('daniel');
    if (!tagIs('box')) {
      look(LK('day', 'a1day'), U(3, 0, 0)); upOn();
      if (ST.danDoor) ST.danDoor.rotation.y = -PI / 2 * 1.02;
      if (tagIs('walk')) {
        // out of his room toward us, waving on "Daniel"
        const k = clamp(t / subT('trip'));
        walk('dan', U(0.4, 0, 0), U(2.5, 0, 0), k, t, { speed: 7, face: t > tD - 0.1 ? 'happy' : 'normal', act: [[tD - 0.1, 'hello', { upper: 'T' }]], lookAt: 'cam', lookW: 0.6 });
        CUR.overlay = nameCard(spr(t - tD + 0.05, 7, 0.45));
      } else {
        // he trips over NOTHING on the flat runner and faceplants; lifts his head, glasses on (dazed)
        hideSeg('HallWallR_0', 'HallWallR_1', 'HallWallR_0Mesh', 'HallWallR_1Mesh');
        const st = t - subT('trip'), f = clamp((st - 0.2) / 0.32), x = lerp(2.6, 3.6, clamp(st / 0.52));
        if (f <= 0) walk('dan', U(2.6, 0, 0), U(3.6, 0, 0), clamp(st / 0.52), t, { speed: 7, face: 'normal' });
        else { S('dan', U(x, 0.12 * ease(f), 0), -PI / 2, { t, act: [[0, 'whoa']], face: f < 0.6 ? 'shock' : FC('f_dazed', 'shock') }); pitch('dan', -1.42 * ease(f));
          limb('dan', 'ArmL', 2.4 * ease(f)); limb('dan', 'ArmR', 2.4 * ease(f)); limb('dan', 'Head', 0.9 * seg(st, 0.8, 1.1)); }
      }
      keyAt(U(3, 1.6, 0), 1.0, v3(1.5, 2.0, 3.0), 0xfff0d0);
    } else {
      // IMAGINED (memory grade): Daniel on ONE pizza box in the black kitchen, wobbling, the box tipping, black over its edge
      const IB = BOX[2];
      CUR.memory = true; look('a1memoryKIT', IB); kitOn(); kitWin(0x1a2a4a, 0.25); night(0.6);
      const st = CUR.st, wy = KIT.y + 0.045, b = PROP.pizza[2]; show(b); const tip = seg(st, 0.35, 1.3);
      b.position.copy(IB).setY(wy - 0.035 - 0.08 * tip); b.rotation.set(0.3 * tip, 0, -0.16 * Math.sin(st * 9) * (1 - tip * 0.5)); b.userData.creep.uWY.value = wy; b.userData.creep.uCreep.value = 0.05 + 0.3 * tip;
      S('dan', IB.clone().setY(wy + 0.06 - 0.1 * tip), face2(IB, K(0.8, 0, 2.8)) + PI, { t, face: 'f_c_terror', act: [[0, 'whoa']], armsUp: 0.3 + 0.2 * Math.sin(st * 11), lookAt: 'cam', lookW: 0.3 });
      pitch('dan', 0.1 * Math.sin(st * 7) + 0.2 * tip, 0.14 * Math.sin(st * 5.3));
      const tB = E.shotStart(7) + subT('box');
      if (ST.kitWater) ST.kitWater.set({ glint: 2.2, rings: [[b.position.x, b.position.z, tB + 0.1, 1], [b.position.x, b.position.z, tB + 0.7, 1.3]] });
      bubbles([[b.position.x, wy, b.position.z, tB + 0.3, 2.5, 0.3]]);
      coolAt(IB.clone().add(v3(1.8, 3.2, 2.2)), 3.0, 9);
    }
    cam();
  };
  sub[7] = [
    { tag: 'walk', fr: 'A1UP', P: [7.4, 1.35, 1.1], L: [2.2, 1.65, 0], push: 0.06, fov: 40 },                                              // 7a "I'm Daniel": walks out, waves, name card
    { at: 'trip', tag: 'trip', fr: 'A1UP', P: [4.9, 1.1, 6.6], L: [4.6, 0.7, 0], push: 0.05, fov: 40 },                                  // 7b side: he trips over nothing (R_0 hidden)
    { at: "i'd", tag: 'box', fr: 'A1KIT', P: [BOX[2].x - KIT.x + 2.6, 1.9, BOX[2].z - KIT.z + 3.4], L: [BOX[2].x - KIT.x, 1.35, BOX[2].z - KIT.z], push: 0.08, roll: [0, 3], fov: 40 },                 // 7c imagined: the first box
  ];

  // ---------------------------------------------------------------- 8 "My little sister, Mia, is scared of the dark."
  shots[8] = (u, t, d) => {
    look('a1nightMR', U(19, 0, 0)); upOn(); night(0.3);
    if (ST.miaWater) ST.miaWater.set({ glint: 2.4, tint: 0x8a96a8 });
    show(ST.nightlight, ST.clock, PROP.duvet); setClock(9, 0); for (const m of ST.nightGlowM) { m.emissive.set(0xffe08a); m.emissiveIntensity = 0.9; }
    nlLight.position.copy(U(19.5, 1.45, -1.6)); nlLight.intensity = 3.0;
    // Mia sits up against her pillow, the duvet pulled over her lap, hugging herself, eyes wide on the nightlight; a small tremble
    // (an R6 lying flat under a duvet does not read at this distance: sitting up keeps her face on the lens)
    const tr = 0.006 * Math.sin(E.T * 31);
    S('mia', U(19.35, 0.14 + tr, 0.05), PI / 2, { t, sit: true, face: FC('f_peek', 'scared'), calm: true, lookAt: tagIs('high') ? U(16.2, 2.2, 2.2) : U(19.55, 1.25, -1.85), lookW: 0.75 }); // QA: in 8b she peers at the dark doorway (the lens side); looking at the nightlight showed only the back of her head
    PROP.duvet.position.copy(upAt(18.2, 0.06 + (tagIs('high') ? 0.04 * seg(CUR.su, 0.3, 0.8) : 0), 0.05));
    if (ST.slippers) { ST.slippers.position.set(17.2, 0.06 + 0.012 * Math.sin(E.T * 3), 1.9); ST.slippers.rotation.set(0.05 * Math.sin(E.T * 2.4), 0.5, 0.05 * Math.sin(E.T * 2.9)); }
    coolAt(U(18.6, 3.6, 2.6), 1.2, 7);
    cam();
  };
  sub[8] = [
    { fr: 'A1UP', P: [17.6, 2.5, -4.4], L: [19.1, 1.55, 0.0], push: 0.06, fov: 40 },                                                     // 8a past the nightlight: Mia peeks out
    { at: 'scared', tag: 'high', fr: 'A1UP', P: [16.6, 3.6, 4.6], L: [19.4, 0.8, -0.6], push: 0.05, fov: 44 },                           // 8b high: one little light in the dark room
  ];

  // ---------------------------------------------------------------- 9 "She made me promise, "If I ever scream at night, you'll come.""
  let MIA_DOOR = U(15.75, 0, 0.15), DAN_AT = U(14.45, 0, -0.2);
  const pairAt = i => { MIA_DOOR = U(15.75, 0, i === 9 ? 0.15 : -0.15); DAN_AT = U(14.45, 0, i === 9 ? -0.2 : 0.2); };
  const eveningHall = (focus) => { look(LK('evening', 'a1evening'), focus); upOn({ sconce: 1.3 }); prac.position.copy(U(9.4, 3.3, 1.7)); prac.intensity = 1.8; };
  const pair = (t, fM, fD, talkM) => {
    S('mia', MIA_DOOR, face2(MIA_DOOR, DAN_AT) + PI, { t, face: fM, talk: talkM, lookAt: DAN_AT.clone().setY(UP.y + 2.65), lookW: 0.9 });
    S('dan', DAN_AT, face2(DAN_AT, MIA_DOOR) + PI, { t, face: fD, lookAt: MIA_DOOR.clone().setY(UP.y + 1.5), lookW: 0.9 });
    limb('dan', 'Torso', -0.12); };
  shots[9] = (u, t, d) => {
    eveningHall(U(15, 0, 0)); pairAt(9);
    const tE = wd('ever'), quote = t > wd('if') - 0.05;
    pair(t, quote ? 'f_c_talk_open' : 'f_c_tears', t > tE ? 'happy' : 'normal', quote);
    // Mia holds out her pinky (her left hand, toward him)
    const pk = snap(u, 0.08, 5, 0.5); limb('mia', 'ArmL', 1.2 * pk, 0, -0.2 * pk);
    handOn(PROP.handM, 'mia', 'L', 1.0);
    if (tagIs('side')) hideSeg('HallWallR_2', 'HallWallR_2Mesh');
    keyAt(U(15.1, 1.6, 0), 1.6, tagIs('side') ? v3(-1.0, 1.4, 2.4) : v3(-2.6, 1.2, 1.4), 0xffb070);
    cam();
  };
  sub[9] = [
    { tag: 'side', fr: 'A1UP', P: [15.0, 1.35, 5.8], L: [15.1, 1.45, 0], push: 0.06, fov: 40 },                                          // 9a side two-shot (R_2 hidden)
    { at: 'ever', fr: 'A1UP', P: [11.2, 2.15, 2.0], L: [15.75, 1.5, 0.15], push: 0.08, fov: 40 },                                         // 9b OTS over Daniel onto Mia
  ];

  // ---------------------------------------------------------------- 10 "I promised. With my fingers crossed."
  shots[10] = (u, t, d) => {
    eveningHall(U(15, 0, 0)); pairAt(10);
    const hook = snap(u, 0.12, 5, 0.5);
    pair(t, 'happy', 'happy', false);
    // the pinky hook (his right, her left) and, behind his back, his left hand with the fingers crossed
    limb('mia', 'ArmL', 1.2, 0, -0.2); limb('dan', 'ArmR', 1.1 * hook, 0, 0.2 * hook); limb('dan', 'ArmL', -1.0, 0, 0.3);
    handOn(PROP.handM, 'mia', 'L', 1.0); handOn(PROP.handP, 'dan', 'R', 1.0); handOn(PROP.handX, 'dan', 'L', 0.6); PROP.handX.position.add(v3(-1.0, 1.6, -0.8)); // QA_STORY: was scale 0.75 at the wrist point, which sat ~0.35 u off his arm block: a huge loose hand cut by the right edge, the crossed fingers did not read; now smaller, under the arm end, the crossed fingers against his dark trousers
    keyAt(U(14.6, 1.4, 0), 1.6, tagIs('behind') ? v3(-1.6, 1.0, -1.6) : v3(1.4, 1.2, -1.8), 0xffb070);
    cam();
  };
  sub[10] = [
    { fr: 'A1UP', P: [19.6, 1.65, 0.9], L: [14.5, 1.6, 0.15], push: 0.06, fov: 40 },                                                  // 10a OTS over Mia onto Daniel: the promise
    { at: 'fingers', tag: 'behind', fr: 'A1UP', P: [11.1, 1.95, -2.0], P1: [11.25, 1.95, -1.9], L: [14.1, 0.75, -0.06], L1: [14.15, 0.77, -0.02], push: 0.06, roll: [0, 1.5], fov: 40 }, // 10b behind him: crossed fingers (QA_STORY: look 0.2 lower so the crossed hand sits above the caption)
  ];

  // ---------------------------------------------------------------- 11 "Every evening, Mia lined up stuffed animals down the hall, from my door to hers."
  shots[11] = (u, t, d) => {
    eveningHall(U(8, 0, 0));
    if (tagIs('lay')) {
      // she sets the elephant on Spot_5 with both hands; Spot_1..4 already in a row; the rest of the armful waits by her feet
      guardsAt(4); const st = CUR.st, sp = SPOT[4], el = PROP.guards[4], set = seg(st, 0.2, 0.7);
      const mp = U(sp.x + 0.8, 0, sp.z + 0.15); S('mia', mp, face2(mp, U(sp.x, 0, sp.z)) + PI, { t, face: 'happy', hold: 0.8 * (1 - set), reach: 0.7 * set, lookAt: U(sp.x, 0.3, sp.z), lookW: 0.9 });
      limb('mia', 'Torso', -0.35 * set);
      show(el); el.position.copy(U(sp.x + 0.35 * (1 - set), 0.95 * (1 - set), sp.z)); el.rotation.set(0, -PI / 2, 0);
      for (const [k, dx, dz] of [[5, 0.7, 0.9], [6, 1.25, 0.75], [7, 1.0, 1.35], [8, 1.6, 1.2]]) { const gd = PROP.guards[k]; show(gd); gd.position.copy(U(sp.x + dx, 0, sp.z + dz)); gd.rotation.set(0, -PI / 2 + k, 0); }
    } else if (tagIs('row')) {
      guardsAt(8); const st = CUR.st, sp = SPOT[8], pu = PROP.guards[8], set = seg(st, 0.15, 0.6);
      const mp = U(sp.x + 0.55, 0, 0.35); S('mia', mp, face2(mp, U(sp.x, 0, 0)) + PI, { t, face: 'happy', reach: 0.7 * set, lookAt: U(sp.x, 0.3, 0), lookW: 0.9 });
      limb('mia', 'Torso', -0.35 * set);
      show(pu); pu.position.copy(U(sp.x + 0.25 * (1 - set), 0.8 * (1 - set), sp.z)); pu.rotation.set(0, -PI / 2, 0);
    } else {
      guardsAt(9); S('mia', U(15.9, 0, 0.1), PI / 2, { t, face: 'happy', lookAt: 'cam', lookW: 0.6 });
      limb('mia', 'ArmL', 0.3, 0, -0.9); limb('mia', 'ArmR', 0.3, 0, 0.9);   // hands on hips, proud
    }
    keyAt(U(10, 1.6, 0), 1.0, v3(0, 2.0, 1.5), 0xffb070);
    cam();
  };
  sub[11] = [
    { tag: 'lay', fr: 'A1UP', P: [1.7, 1.3, 1.45], L: [8.9, 0.85, -0.1], push: 0.06, fov: 40 },                                          // 11a from his door: she lays them down
    { at: 'stuffed', tag: 'row', fr: 'A1UP', P: [0.6, 0.6, -1.3], L: [9.0, 0.38, 0.2], push: 0.08, fov: 38 },                             // 11b low along the floor: evenly spaced
    { at: 'from', tag: 'line', fr: 'A1UP', P: [0.6, 4.4, 1.6], L: [10.0, 0.0, -0.3], push: 0.05, fov: 44 },                               // 11c high: the whole line, door to door
  ];

  // ---------------------------------------------------------------- 12 ""They're guards," she said. "For the night.""
  shots[12] = (u, t, d) => {
    eveningHall(U(5, 0, 0)); guardsAt(9);
    const bun = PROP.guards[2], sp = SPOT[2], tS = wd('said'), tF = wd('for');
    // she sits the bunny up, salutes it, then turns to the lens on "For the night", chin up
    const up = seg(t, 0.05, 0.45); bun.position.copy(U(sp.x, 0, sp.z)); bun.rotation.set(-0.5 * (1 - up), -PI / 2 + 0.7, 0);
    const turn = snap(u, (tF - 0.1) / d, 4, 0.55), sal = snap(u, (tS - 0.3) / d, 6, 0.45);
    const mp = U(5.3, 0, 0.6); S('mia', mp, lerp(face2(mp, U(sp.x, 0, sp.z)) + PI, PI / 2 + 0.55, turn), { t, face: FC('f_salute', 'happy'), talk: t < tS - 0.1 || t > tF - 0.05,
      lookAt: turn > 0.5 ? 'cam' : U(sp.x, 0.4, sp.z), lookW: 0.9, headX: turn > 0.5 ? -0.12 : 0 });
    limb('mia', 'ArmR', 0.9 * sal, 0, 2.3 * sal);
    keyAt(U(4, 1.6, 0.5), 1.4, v3(-1.6, 1.2, 1.2), 0xffb070);
    cam();
  };
  sub[12] = [
    { fr: 'A1UP', P: [0.5, 1.15, 0.0], L: [5.1, 1.35, 0.5], push: 0.06, roll: [0, 1.5], fov: 40 },                                      // 12a low on Mia, the line behind her
  ];

  // ---------------------------------------------------------------- 13 "Every morning, I tripped over a guard every two steps."
  shots[13] = (u, t, d) => {
    look(LK('sunrise', 'a1sunrise'), U(3, 0, 0)); upOn();
    if (ST.danDoor) ST.danDoor.rotation.y = -PI / 2 * 1.02;
    const tT = wd('tripped'), tG = wd('guard'), tW = wd('two'), tS = wd('steps');
    if (tagIs('out')) {
      guardsAt(9); const k = clamp(t / subT('trip'));
      walk('dan', U(-0.2, 0, 0.35), U(0.7, 0, 0.3), k, t, { speed: 5, sad: true, face: k > 0.5 ? 'f_c_talk_open' : 'blank' });
      limb('dan', 'ArmR', 2.2, 0, -0.3);   // rubbing his eyes under the glasses
    } else {
      // a stumble every two steps, word-relative: duck "tripped", frog "guard", bunny "two", bear "steps"; each topples
      hideSeg('HallWallR_0', 'HallWallR_1', 'HallWallR_0Mesh', 'HallWallR_1Mesh');
      if (SET.danDoor) hideNow(SET.danDoor);   // his open door would stand between the side lens and his first steps
      const hits = [tT, tG, tW, tS];
      guardsAt(9, { each: (gd, k) => { if (k < 4) TOPPLE(gd, k, E.shotStart(13) + hits[k], k % 2 ? 1 : -1); } });
      const st = t, xs = [0.6, ...SPOT.slice(0, 4).map(s => s.x + 0.05)], ts = [subT('trip'), ...hits.map(h => h + 0.05)];
      let j = 0; while (j < ts.length - 1 && st > ts[j + 1]) j++;
      const x = j < ts.length - 1 ? lerp(xs[j], xs[j + 1], clamp((st - ts[j]) / (ts[j + 1] - ts[j]))) : xs[xs.length - 1] + (st - ts[ts.length - 1]) * 0.9;
      let wh = 0; for (const h of hits) { const dt = st - h; if (dt > -0.05 && dt < 0.4) wh = Math.max(wh, Math.sin(PI * clamp((dt + 0.05) / 0.45))); }
      walk('dan', U(x - 0.01, 0, 0.3), U(x, 0, 0.3), 1, t, { speed: 6, face: st > tS ? FC('f_dazed', 'shock') : wh > 0.3 ? 'scared' : 'worried', act: wh > 0.05 ? [[0, 'whoa', { w: wh }]] : undefined });
      CH.dan.g.position.copy(U(x, 0, 0.3)); pitch('dan', -0.35 * wh, 0.1 * wh * Math.sin(st * 13));
    }
    keyAt(U(2, 1.6, 0), 0.8, v3(-1.5, 1.6, 2.0), 0xffc0a0);
    cam();
  };
  sub[13] = [
    { tag: 'out', fr: 'A1UP', P: [5.0, 1.25, -1.35], L: [0.6, 1.62, 0.3], push: 0.06, fov: 40 },                                         // 13a half asleep out of his room
    { at: 'tripped', tag: 'trip', fr: 'A1UP', trk: ['dan', [0.4, 1.0, 0], 1], P: [1.9, 1.45, 6.4], P1: [6.6, 1.45, 6.4], L: [1.6, 1.0, 0.3], roll: [0, 1.5], fov: 40 }, // 13b side track
  ];

  // ============================================================================================ sound
  // web/story/cues.js OWNS THE SOUND (its header: object cues gated on the source being in frame, beats on words; cues an act
  // pushes here are not mixed). This act only stages the sources so they are in frame where cues.js expects them: the black
  // floor (registered in E.WATERS), the TV, the floaters, the robot, the pizza boxes, the fridge, the guards, clock, nightlight.
  const events = () => {};

  return { lines: [0, 13], shots, sub, events };
}
