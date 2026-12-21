// "Mia's Guards" (s8) - ACT 3: lines 28-41 (out of stuff halfway, the last shoe sinking, "THROW THEM!", duck / bunny / frog one
// jump ahead, the bear lands short, the biggest jump, her bed, the twist: a path, one jump apart; no crossed fingers).
// Contract (docs/ENGINE.md): export default (E) => ({ lines: [28, 41], shots, sub, events(H) }).
// Follows docs/shotlist.md act 3 (31 sub-shots) in the lake grammar at the ZOOMED-OUT distances (same lenses 36-44, PULL 1).
//  28 Behind me, everything sank. Halfway there, I ran out of stuff.   29 My last shoe started sinking. One second. Two.
//  30 "MIA! THE GUARDS! THROW THEM!"   31 She threw the duck. It landed right in front of me. Jump.
//  32 Bunny. Jump. Frog. Jump. Each one, exactly one jump ahead.     33 Last, the big bear. Too heavy. It landed short.
//  34 Her bed was two jumps away. The bear was already sinking.       35 Biggest jump of my life. I trip over everything. Not tonight.
//  36 I crashed onto her bed.   37 Mia hugged me. "They're not guards, Danny. They're a path. So you can come when I scream."
//  38 A guard every two steps. Exactly one jump apart.                39 Every morning, I'd been tripping over a path.
//  40 Now we line up the guards together. And I promised her again.   41 No crossed fingers.
//
// EVERY TIME HERE IS WORD- OR LINE-RELATIVE (the voice is a Piper placeholder): sub-shot `at: 'word'`, and every motion key (the
// throws, the jumps, the sinking) is computed at boot from build/timing.json words (W(i, 'word')); no seconds are typed.
//
// WHAT THIS ACT READS FROM sets.js (agreed names, docs/shotlist.md §0.1 / docs/ASSETS.md 5.1), each with a fallback here:
//   FRAMES.UP (the one-piece gd_upstairs: hall x 0..16 along +X, Daniel's room x < 0, Mia's x > 16), its nodes HallWallR_0/1/2,
//   HallCeiling (hidden per shot), SET.MAP / gd_upstairs empties Spot_1..9, Throw_*, Land_*; the looks moonhall / dark / sunrise /
//   evening / sunset (LOOKS); the GLBs gd_plush_<animal>, gd_pillow, gd_backpack_float, gd_sneaker (E.G, if sets.js lists them).
//   FALLBACK (until sets.js has FRAMES.UP): this act builds its own stand-in upstairs at FRAMES.A3UP with the same layout and node
//   names (hall 16 x 4.4, both bedrooms, the moon window, one black Reflector floor), plush guards made of primitives, and the
//   looks above. All of it is drawn only on lines 28-41 (visibility gated on CUR.i), so it never shows in acts 1-2.
// WHAT THIS ACT ADDS (gated, lines 28-41 only): the 12 guards, Daniel's pillow / backpack / two sneakers, the floating / dipping /
//   sinking of each (ring ripples, bubbles under a foot or a sinking thing), the throws (ballistic, word-timed), Daniel's jumps,
//   the dotted jump arcs (32c, 38b), the spot outlines (38, 39), ghost Daniel (38b), cartoon hands (HandPinky / HandOpen: 40b-41b).
// SOUND: events() places the object cues on words and keeps each one only if its source was inside the camera frustum at that
//   moment in the dry run (recorded by the shots below: the user's rule). plop / glug are new ids (audio.py must add them).
import * as SETS from './sets.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// optional GLBs this act places itself (only ones that exist in assets/: no 404s), loaded unless sets.js already lists them
const HAVE = new Set(SETS.ASSETS || []);
const REAL_UP = HAVE.has('gd_upstairs');
const PRE = {};
{
  const want = ['shoe', 'ho_slippers', 'gd_pillow', 'gd_backpack_float', 'gd_sneaker',
    ...['duck', 'bunny', 'frog', 'bear', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy', 'cat', 'turtle', 'owl'].map(a => 'gd_plush_' + a),
    ...(REAL_UP ? [] : ['gd_upstairs', 'bed', 'nightstand', 'in_lamp_table', 'door', 'frame', 'curtain', 'in_ceiling_lamp',
    'in_toy_box', 'in_wardrobe', 'in_rug', 'in_poster', 'in_bookshelf_full'])];
  const ld = new GLTFLoader();
  await Promise.all(want.filter(n => !HAVE.has(n)).map(async n => { try { PRE[n] = await ld.loadAsync(`../assets/${n}.glb`); } catch (e) { console.warn('act3: no', n); } }));
}

export default function act3(E) {
  const { THREE, PI, v3, clamp, lerp, ease, spr, hash, S, look, cam, CH, SET, TRACK, FRAMES, CUR, world, scene, camera,
    canvasTex, std, G, LOOKS, WATER_LOOKS, face2, TIMING, subT, makeChar, warm, prac, hemi, sun, FACES, AVMETA, setOpacity, place, planks, makeWater } = E;
  for (const [n, g] of Object.entries(PRE)) if (!G[n]) G[n] = g;
  const L0 = 28, L1 = 41;
  const ACT = () => CUR.i >= L0 && CUR.i <= L1;
  const gate = (o, f) => { Object.defineProperty(o, 'visible', { get: () => ACT() && (!f || f()), set() {}, configurable: true }); return o; };
  const A3 = gate(new THREE.Group()); A3.name = 'act3_props'; world.add(A3);
  const FACE_PX = -PI / 2, FACE_NX = PI / 2;                 // ry that faces +X (toward Mia's door) / -X (toward Daniel's)
  const fc = (k, fb = 'normal') => (FACES[k] || FACES[k.replace(/^f_/, '')] ? k : fb); // a face only if its PNG is loaded (no blank canvas faces)

  // ---------------------------------------------------------------------------------------------------------------------
  // timing (absolute seconds from build/timing.json: word-relative, never typed)
  // ---------------------------------------------------------------------------------------------------------------------
  const TM = TIMING.timing, N = TM.length, TOT = TIMING.total + 1.6;
  const key = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const LS = i => (i === 0 ? 0 : TM[i].start - 0.05);
  const LE = i => (i + 1 < N ? LS(i + 1) : TOT);
  const W = (i, w, n = 0, fb = 0.5) => { const h = (TM[i].words || []).filter(o => key(o.w) === key(w)); return h[n] ? h[n].s : LS(i) + (LE(i) - LS(i)) * fb; };
  const WE = (i, w, n = 0) => { const h = (TM[i].words || []).filter(o => key(o.w) === key(w)); return h[n] ? Math.max(h[n].e, h[n].s + 0.12) : W(i, w, n); };

  // ---------------------------------------------------------------------------------------------------------------------
  // the map (local to the upstairs frame: hall x 0..16, z -2.2..2.2; docs/shotlist.md §0.1)
  // ---------------------------------------------------------------------------------------------------------------------
  const MAP = SET.MAP || {};
  const mx = (n, fb) => { const p = MAP[n]; return p && p.isVector3 ? p.x - (FRAMES.UP ? FRAMES.UP.x : 0) : p && typeof p.x === 'number' ? p.x : fb; };
  const SPOT = [...Array(9)].map((_, k) => mx('Spot_' + (k + 1), 1.0 + 1.8 * k));
  const THROW = { pillow: mx('Throw_Pillow', 1.2), pack: mx('Throw_Pack', 3.0), shoe1: mx('Throw_Shoe1', 4.8), shoe2: mx('Throw_Shoe2', 6.6) };
  const LAND = { duck: mx('Land_Duck', 8.4), bunny: mx('Land_Bunny', 10.2), frog: mx('Land_Frog', 12.0), bear: mx('Land_Bear', 13.0) };
  const MIA_EDGE = mx('MiaBedEdge', 16.3), WIN_X = 7.2, WY = 0.05; // the water surface
  const DUVET = 1.03, MATT = 0.85;

  // ---------------------------------------------------------------------------------------------------------------------
  // looks (sets.js owns them; these are the fallbacks, same fields: docs/shotlist.md §0.2)
  // ---------------------------------------------------------------------------------------------------------------------
  const MOON_DIR = v3(0.12, 1.25, -1);        // through the hall window (-Z wall), steep: the moon patch lands at x 6-9
  WATER_LOOKS.a3black = WATER_LOOKS.a3black || { deep: 0x010204, shallow: 0x070a10, foam: 0x2a3040, glint: 2.5, fmin: 0.55, fmax: 1.0 };
  const BLACK = WATER_LOOKS.blackfloor || WATER_LOOKS.a3black;
  const lk = (n, o) => { if (!LOOKS[n]) LOOKS[n] = o; return n; };
  lk('moonhall', { sky: 'night', fog: [0x02040a, 30, 90], hemi: [0x5a6c96, 0x161219, 1.0], sun: [0xa8bce8, 3.2, MOON_DIR], exp: 1.32, night: true, indoor: true,
    water: 0x7a8aa8, waterLook: BLACK, amb: 'room_night', grade: 'saturate(1.08) contrast(1.2) brightness(1.03)', bloom: [0.7, 3.4, 0.7] });
  lk('dark', { sky: 'night', fog: [0x02040a, 30, 90], hemi: [0x4e5e8c, 0x120e14, 0.85], sun: [0x9fb4e6, 1.8, v3(1, 1.1, -0.3)], exp: 1.35, night: true, indoor: true,
    water: 0x6a7898, waterLook: BLACK, amb: 'room_night', grade: 'saturate(1.04) contrast(1.18) brightness(1.04)', bloom: [0.7, 3.4, 0.7] });
  lk('sunrise', { sky: 'dawn', fog: [0x000000, 200, 600], hemi: [0xf2d8e8, 0x6a4430, 0.75], sun: [0xffb486, 3.2, v3(-0.7, 0.42, -1)], exp: 1.08, night: false, indoor: true,
    water: 0x9fb0b4, amb: 'room_day', grade: 'saturate(1.3) contrast(1.12) brightness(1.04) sepia(0.12)' });
  lk('evening', { sky: 'dusk', fog: [0x000000, 200, 600], hemi: [0xe8c8a8, 0x5a3420, 0.7], sun: [0xffa060, 2.8, v3(0.75, 0.38, -1)], exp: 1.05, night: false, indoor: true,
    water: 0x9fb0b4, amb: 'room_day', grade: 'saturate(1.3) contrast(1.14) sepia(0.1)' });
  lk('sunset', { sky: 'dusk', fog: [0x000000, 200, 600], hemi: [0xd8a8a0, 0x4a2418, 0.62], sun: [0xff8a4a, 2.6, v3(0.55, 0.24, -1)], exp: 1.05, night: false, indoor: true,
    water: 0x7a7080, amb: 'room_day', grade: 'saturate(1.32) contrast(1.16) sepia(0.08)' });

  // ---------------------------------------------------------------------------------------------------------------------
  // the upstairs: sets.js's FRAMES.UP (gd_upstairs), else the stand-in built here with the same layout and node names
  // ---------------------------------------------------------------------------------------------------------------------
  const FRN = FRAMES.UP ? 'UP' : 'A3UP';
  let UPG = null, WATER = null, BACKDROP = null;
  const STAND = !FRAMES.UP;
  const NIGHT = { on: false, front: 1 }; // black floor on this frame; front = how far the black has spread (41c)
  if (STAND) {
    FRAMES.A3UP = v3(600, 0, 0);
    UPG = buildStandIn(FRAMES.A3UP);
  }
  const O = FRAMES[FRN];
  const U = (x, y, z) => v3(x, y, z).add(O);
  // a named node of the set (gd_upstairs or the stand-in), cached
  const NODE = {};
  const node = n => { if (typeof n !== 'string') return n; if (n in NODE) return NODE[n]; let r = null; (UPG || SET.upstairs || world).traverse(o => { if (!r && o.name === n) r = o; }); return (NODE[n] = r); };
  // walls / ceiling hidden for this frame only (applied just before every render; restored on every other line)
  const HIDE = new Set(), HIDDEN = new Set();
  const hide = (...ns) => ns.forEach(n => { if (!n) return; HIDE.add(n); if (n === 'HallCeiling' && SET.pendant) HIDE.add(SET.pendant); if (typeof n === 'string' && /^HallWall/.test(n)) HIDE.add('A3Door_' + n); });   // (names or objects; the ceiling takes the pendant lamp with it)
  const prevBR = scene.onBeforeRender;
  scene.onBeforeRender = function (...a) {
    if (prevBR) prevBR.apply(this, a);
    const want = ACT() ? HIDE : new Set();
    for (const n of HIDDEN) if (!want.has(n)) { const o = node(n); if (o) o.visible = true; HIDDEN.delete(n); }
    for (const n of want) { const o = node(n); if (o && o.visible) { o.visible = false; HIDDEN.add(n); } }
  };

  // ---------------------------------------------------------------------------------------------------------------------
  // small helpers
  // ---------------------------------------------------------------------------------------------------------------------
  const mesh = (geo, mat, parent = A3, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const _aq = new THREE.Quaternion(), _ae = new THREE.Euler();
  const joint = (ch, k, x, y = 0, z = 0, w = 1) => { if (!ch || w <= 0) return; _aq.setFromEuler(_ae.set(x, y, z)); ch.P[k].quaternion.slerp(_aq, Math.min(1, w)); };
  const sAbs = (T, t0, f = 6, z = 0.45) => (T < t0 ? 0 : spr(T - t0, f, z));
  const sg = (T, a, b) => clamp((T - a) / Math.max(1e-4, b - a));
  // kneel (the Roblox kneel: both legs folded back flat, the body lowered onto the knees) on a surface at height y
  const kneel = (ch, y, w = 1) => { joint(ch, 'LegL', -PI / 2, 0, 0, w); joint(ch, 'LegR', -PI / 2, 0, 0, w); ch.g.position.y = lerp(ch.g.position.y, y - 1.45 * ch.sc, w); };
  const who = (base, alts) => { for (const a of alts) if (CH[a]) return a; return base; };
  const DAN = () => who('dan', ['danPJ', 'dan_pj', 'danpj']);   // the night version (pajama bottoms) once sets.js has it
  const MIA = () => who('mia', ['miaPJ', 'mia_pj', 'miapj']);

  // ---------------------------------------------------------------------------------------------------------------------
  // the props: GLB if sets.js loads it (gd_*), else made here (procedural plush in fuzzy felt, a pillow, a backpack, the sneakers)
  // ---------------------------------------------------------------------------------------------------------------------
  const TEX = {};
  const furTex = (hex, seed = 1) => TEX['f' + hex] || (TEX['f' + hex] = (() => {
    const t = canvasTex(128, 128, (g, w, h) => { const c = new THREE.Color(hex); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, h);
      let s = seed * 9301 + 49297; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 2200; i++) { const k = r() < 0.5 ? 1.12 : 0.86, cc = c.clone().multiplyScalar(k); g.fillStyle = `rgba(${cc.r * 255 | 0},${cc.g * 255 | 0},${cc.b * 255 | 0},0.55)`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })());
  const MAT = {};
  const fur = hex => MAT['f' + hex] || (MAT['f' + hex] = new THREE.MeshStandardMaterial({ color: 0xffffff, map: furTex(hex, hex % 97), roughness: 0.95 }));
  const felt = hex => MAT['p' + hex] || (MAT['p' + hex] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85 }));
  const gloss = hex => MAT['g' + hex] || (MAT['g' + hex] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.25 }));
  const SPH = new THREE.SphereGeometry(1, 20, 14);
  // a blob: sphere scaled (sx, sy, sz) at (x, y, z) in the plush's frame (origin bottom centre, front -Z)
  const blob = (g, m, x, y, z, sx, sy = sx, sz = sx, rx = 0, rz = 0) => { const o = mesh(SPH, m, g); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, 0, rz); return o; };
  const eyes = (g, y, z, dx, r = 0.035) => { blob(g, gloss(0x111111), -dx, y, z, r); blob(g, gloss(0x111111), dx, y, z, r); blob(g, gloss(0xffffff), -dx + 0.01, y + 0.012, z - r * 0.8, r * 0.3); blob(g, gloss(0xffffff), dx + 0.01, y + 0.012, z - r * 0.8, r * 0.3); };
  const badgeTex = () => TEX.badge || (TEX.badge = canvasTex(128, 128, (g) => {
    g.fillStyle = '#d8a020'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI - PI / 2, r = k % 2 ? 30 : 62; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill();
    g.fillStyle = '#fffaf0'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI - PI / 2, r = k % 2 ? 25 : 54; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill();
    g.fillStyle = '#d02020'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('GUARD', 64, 74); }));
  const PLUSH = {
    duck(g) { const Y = fur(0xf6cf3a); blob(g, Y, 0, 0.2, 0.03, 0.22, 0.19, 0.27); blob(g, Y, 0, 0.43, -0.12, 0.15); blob(g, Y, 0, 0.27, 0.27, 0.08, 0.07, 0.08, -0.6);
      const B = felt(0xf08a20); blob(g, B, 0, 0.41, -0.27, 0.075, 0.03, 0.08); blob(g, B, -0.09, 0.02, -0.1, 0.07, 0.025, 0.09); blob(g, B, 0.09, 0.02, -0.1, 0.07, 0.025, 0.09);
      blob(g, Y, -0.21, 0.22, 0.04, 0.05, 0.11, 0.15, 0, 0.3); blob(g, Y, 0.21, 0.22, 0.04, 0.05, 0.11, 0.15, 0, -0.3);
      eyes(g, 0.47, -0.25, 0.07, 0.028); blob(g, felt(0x2050c0), 0, 0.31, -0.13, 0.11, 0.035, 0.06); return { h: 0.58, top: 0.42, draft: 0.12, w: 0.5 }; },
    bunny(g) { const Pk = fur(0xf2a3c0), C = fur(0xfbeee0); blob(g, Pk, 0, 0.24, 0, 0.24, 0.24, 0.22); blob(g, C, 0, 0.22, -0.13, 0.15, 0.17, 0.1); blob(g, Pk, 0, 0.58, -0.02, 0.18, 0.17, 0.17);
      const e1 = blob(g, Pk, -0.08, 0.86, 0.0, 0.05, 0.17, 0.035, 0, 0.12), e2 = blob(g, Pk, 0.1, 0.8, 0.02, 0.05, 0.16, 0.035, 0.5, -0.5);
      blob(g, felt(0xf7c4d6), -0.08, 0.86, -0.03, 0.03, 0.13, 0.01, 0, 0.12); void e1; void e2;
      eyes(g, 0.62, -0.16, 0.065, 0.026); blob(g, felt(0xe0507a), 0, 0.56, -0.18, 0.025, 0.02, 0.02);
      blob(g, Pk, -0.13, 0.05, -0.1, 0.08, 0.06, 0.11); blob(g, Pk, 0.13, 0.05, -0.1, 0.08, 0.06, 0.11);
      const bd = mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ map: badgeTex(), transparent: true, roughness: 0.8, side: THREE.DoubleSide }), g, false);
      bd.position.set(0.06, 0.3, -0.235); bd.rotation.y = PI + 0.15;
      return { h: 0.8, top: 0.46, draft: 0.12, w: 0.48 }; },
    frog(g) { const Gr = fur(0x58b04a); blob(g, Gr, 0, 0.17, 0, 0.29, 0.17, 0.26); blob(g, fur(0xeee68a), 0, 0.14, -0.13, 0.2, 0.11, 0.12);
      blob(g, Gr, -0.13, 0.34, -0.1, 0.09); blob(g, Gr, 0.13, 0.34, -0.1, 0.09); blob(g, gloss(0xffffff), -0.13, 0.36, -0.17, 0.055); blob(g, gloss(0xffffff), 0.13, 0.36, -0.17, 0.055);
      blob(g, gloss(0x111111), -0.13, 0.36, -0.215, 0.03); blob(g, gloss(0x111111), 0.13, 0.36, -0.215, 0.03);
      blob(g, felt(0xf08aa0), -0.19, 0.22, -0.2, 0.035, 0.025, 0.01); blob(g, felt(0xf08aa0), 0.19, 0.22, -0.2, 0.035, 0.025, 0.01);
      blob(g, felt(0x1e3a18), 0, 0.2, -0.255, 0.1, 0.012, 0.01);
      blob(g, Gr, -0.27, 0.04, -0.12, 0.1, 0.04, 0.12); blob(g, Gr, 0.27, 0.04, -0.12, 0.1, 0.04, 0.12); return { h: 0.45, top: 0.32, draft: 0.1, w: 0.58 }; },
    bear(g) { const Br = fur(0x8a5a34), T = fur(0xd2a878); blob(g, Br, 0, 0.36, 0, 0.36, 0.36, 0.32); blob(g, T, 0, 0.33, -0.2, 0.22, 0.24, 0.15); blob(g, Br, 0, 0.84, -0.02, 0.27, 0.25, 0.25);
      blob(g, Br, -0.21, 1.04, 0, 0.09, 0.09, 0.05); blob(g, Br, 0.21, 1.04, 0, 0.09, 0.09, 0.05); blob(g, T, -0.21, 1.04, -0.03, 0.05, 0.05, 0.03); blob(g, fur(0x6a4428), 0.21, 1.06, -0.03, 0.05, 0.05, 0.03);
      blob(g, T, 0, 0.78, -0.23, 0.12, 0.09, 0.08); blob(g, gloss(0x1a1010), 0, 0.82, -0.31, 0.04, 0.03, 0.03); eyes(g, 0.9, -0.22, 0.1, 0.03);
      blob(g, Br, -0.35, 0.45, -0.08, 0.11, 0.2, 0.11, 0.3, 0.4); blob(g, Br, 0.35, 0.45, -0.08, 0.11, 0.2, 0.11, 0.3, -0.4);
      blob(g, Br, -0.18, 0.1, -0.28, 0.13, 0.11, 0.17); blob(g, Br, 0.18, 0.1, -0.28, 0.13, 0.11, 0.17); blob(g, T, -0.18, 0.1, -0.44, 0.08, 0.08, 0.02); blob(g, T, 0.18, 0.1, -0.44, 0.08, 0.08, 0.02);
      blob(g, felt(0xb02020), 0, 0.62, -0.05, 0.25, 0.05, 0.25); blob(g, felt(0xc02828), 0.12, 0.62, -0.27, 0.07, 0.05, 0.03);
      return { h: 1.15, top: 0.7, draft: 0.18, w: 0.85 }; },
  };
  // the other eight: a body, a head, two ears and the animal's mark, in their ASSETS 5.3 colours
  const SIMPLE = { elephant: [0xa8a0c0, 0xf0b0c8, 'trunk'], penguin: [0x26262e, 0xffffff, 'penguin'], lion: [0xe0a840, 0xd86a20, 'mane'], unicorn: [0xfaf6f0, 0xf0c060, 'horn'],
    puppy: [0xf2e4c8, 0x8a5a34, 'longears'], cat: [0x9a9aa2, 0xf0a0b0, 'cat'], turtle: [0x6aa040, 0x3a7030, 'shell'], owl: [0x9a6a3c, 0xf0a040, 'owl'] };
  function simplePlush(g, [c1, c2, mark]) {
    const A = fur(c1), B = fur(c2);
    if (mark === 'shell') { blob(g, B, 0, 0.17, 0.02, 0.28, 0.15, 0.3); blob(g, A, 0, 0.16, -0.32, 0.1); for (const [x, z] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.2], [0.2, 0.2]]) blob(g, A, x, 0.05, z, 0.08, 0.05, 0.08);
      eyes(g, 0.19, -0.4, 0.05, 0.022); return { h: 0.35, top: 0.3, draft: 0.08, w: 0.6 }; }
    blob(g, A, 0, 0.22, 0, 0.22, 0.22, 0.2); blob(g, A, 0, 0.5, -0.02, 0.17);
    if (mark === 'penguin' || mark === 'owl') blob(g, mark === 'owl' ? fur(0xe8c890) : B, 0, 0.24, -0.11, 0.15, 0.17, 0.1);
    if (mark === 'trunk') { blob(g, A, 0, 0.47, -0.2, 0.05, 0.05, 0.12, -0.5); blob(g, A, -0.17, 0.53, 0, 0.12, 0.13, 0.03); blob(g, A, 0.17, 0.53, 0, 0.12, 0.13, 0.03); blob(g, B, -0.17, 0.53, -0.02, 0.08, 0.09, 0.02); blob(g, B, 0.17, 0.53, -0.02, 0.08, 0.09, 0.02); }
    if (mark === 'mane') { blob(g, B, 0, 0.5, 0.04, 0.24, 0.24, 0.16); blob(g, A, 0, 0.5, -0.07, 0.15); blob(g, fur(0xf0d090), 0, 0.46, -0.2, 0.08, 0.06, 0.05); }
    if (mark === 'horn') { const h = mesh(new THREE.ConeGeometry(0.04, 0.2, 12), gloss(c2), g); h.position.set(0, 0.72, -0.08); h.rotation.x = -0.3; blob(g, fur(0xc0a0e0), 0, 0.56, 0.12, 0.06, 0.12, 0.1); }
    if (mark === 'longears') { blob(g, B, -0.17, 0.43, 0, 0.05, 0.14, 0.07, 0, 0.2); blob(g, A, 0.17, 0.43, 0, 0.05, 0.14, 0.07, 0, -0.2); blob(g, B, 0.06, 0.55, -0.13, 0.06, 0.06, 0.03); blob(g, gloss(0x1a1010), 0, 0.47, -0.17, 0.03); }
    if (mark === 'cat') { for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.06, 0.11, 4), A, g); e.position.set(s * 0.1, 0.66, -0.01); } blob(g, B, 0, 0.48, -0.17, 0.02); }
    if (mark === 'penguin') { blob(g, B, 0, 0.5, -0.11, 0.11, 0.1, 0.07); blob(g, felt(0xf08a20), 0, 0.47, -0.19, 0.04, 0.025, 0.04); blob(g, felt(0xc02020), 0, 0.37, 0, 0.18, 0.04, 0.18); blob(g, felt(0xf08a20), -0.08, 0.02, -0.1, 0.06, 0.02, 0.07); blob(g, felt(0xf08a20), 0.08, 0.02, -0.1, 0.06, 0.02, 0.07); }
    if (mark === 'owl') { blob(g, gloss(0xffffff), -0.07, 0.52, -0.14, 0.055); blob(g, gloss(0xffffff), 0.07, 0.52, -0.14, 0.055); blob(g, B, 0, 0.46, -0.18, 0.025, 0.035, 0.025); blob(g, A, -0.12, 0.66, 0, 0.04, 0.07, 0.03, 0, 0.4); blob(g, A, 0.12, 0.66, 0, 0.04, 0.07, 0.03, 0, -0.4); }
    if (mark !== 'owl') eyes(g, 0.53, -0.15, 0.065, 0.024); else { blob(g, gloss(0x111111), -0.07, 0.52, -0.19, 0.03); blob(g, gloss(0x111111), 0.07, 0.52, -0.19, 0.03); }
    return { h: mark === 'horn' ? 0.65 : 0.6, top: 0.42, draft: 0.1, w: 0.46 };
  }
  // a prop record: { g (outer group: position / floating), inner (tumble), h, top, draft, w }
  const PROPS = {};
  function prop(name, build) {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); A3.add(g); g.name = 'a3_' + name;
    const sp = build(inner) || {}; const p = { name, g, inner, h: sp.h || 0.5, top: sp.top || 0.3, draft: sp.draft ?? 0.1, w: sp.w || 0.5 };
    return (PROPS[name] = p);
  }
  const glbProp = (gname, inner, s = 1, rc = null) => { const ob = place(gname, v3(0, 0, 0), 0, s, rc, { parent: inner, shadow: true }); const b = new THREE.Box3().setFromObject(ob); return { h: b.max.y - b.min.y, w: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) }; };
  for (const a of ['duck', 'bunny', 'frog', 'bear', ...Object.keys(SIMPLE)]) prop(a, inner => {
    if (G['gd_plush_' + a]) { const m = glbProp('gd_plush_' + a, inner); return { h: m.h, top: m.h * (a === 'bear' ? 0.6 : 0.72), draft: m.h * 0.2, w: m.w }; }
    return PLUSH[a] ? PLUSH[a](inner) : simplePlush(inner, SIMPLE[a]);
  });
  prop('pillow', inner => {
    if (G.gd_pillow) { const m = glbProp('gd_pillow', inner); return { h: m.h, top: m.h, draft: 0.08, w: m.w }; }
    const t = canvasTex(256, 128, (g, w, h) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#f4f4f8' : '#22305a'; g.fillRect(k * w / 16, 0, w / 16, h); } });
    const m = mesh(new RoundedBoxGeometry(1.2, 0.26, 0.75, 4, 0.12), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), inner); m.position.y = 0.13; return { h: 0.26, top: 0.24, draft: 0.08, w: 1.2 };
  });
  prop('pack', inner => {
    if (G.gd_backpack_float) { const m = glbProp('gd_backpack_float', inner); return { h: m.h, top: m.h, draft: 0.1, w: m.w }; }
    const R = new THREE.MeshStandardMaterial({ color: 0xd8482a, map: furTex(0xffffff, 5), roughness: 0.8 }), Cc = felt(0x2e3036);
    const b = mesh(new RoundedBoxGeometry(0.7, 0.34, 0.9, 4, 0.1), R, inner); b.position.y = 0.17;
    const pk = mesh(new RoundedBoxGeometry(0.5, 0.12, 0.4, 3, 0.05), Cc, inner); pk.position.set(0, 0.36, 0.18);
    for (const s of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(0.08, 0.03, 0.75), Cc, inner); st.position.set(s * 0.2, 0.355, -0.06); }
    return { h: 0.38, top: 0.36, draft: 0.1, w: 0.9 };
  });
  for (const nm of ['shoe1', 'shoe2']) prop(nm, inner => {
    if (G.gd_sneaker) { const m = glbProp('gd_sneaker', inner); return { h: m.h, top: m.h * 0.9, draft: 0.06, w: m.w }; }
    if (G.shoe) { const m = glbProp('shoe', inner, 1.5, { ShoeUpper: 0xc8202a, ShoeAccent: 0xffffff, Lace: 0xffffff, ShoeLining: 0x801018 }); return { h: m.h, top: m.h * 0.85, draft: 0.06, w: m.w }; }
    const b = mesh(new RoundedBoxGeometry(0.3, 0.28, 0.75, 3, 0.08), felt(0xc8202a), inner); b.position.y = 0.14; return { h: 0.3, top: 0.28, draft: 0.06, w: 0.75 };
  });
  if (G.ho_slippers) prop('slippers', inner => { const m = glbProp('ho_slippers', inner); return { h: m.h, top: m.h, draft: 0.06, w: m.w }; });

  // ---------------------------------------------------------------------------------------------------------------------
  // the story of every prop, as a pure function of the absolute time T
  // ---------------------------------------------------------------------------------------------------------------------
  // the pile on Mia's bed (all 12 there from 14; the duck, bunny, frog and bear are on top and leave one by one)
  const PILE = { duck: [17.55, 0.25, 0.5], bunny: [17.75, -0.55, 0.9], frog: [17.4, 0.75, -0.4], bear: [18.5, 0.0, PI], elephant: [17.9, 0.95, 0.4],
    penguin: [18.0, -0.95, -0.6], lion: [18.9, 0.85, 2.6], unicorn: [19.0, -0.85, -2.4], puppy: [19.5, 0.55, 2.0], cat: [19.4, -0.45, -2.9], turtle: [18.3, 0.6, 1.2], owl: [19.8, -0.15, 3.0] };
  // Daniel's own stuff on the water (thrown in 25): pillow 1.2, backpack 3.0, shoe 4.8, shoe 6.6
  const ITEM = { pillow: THROW.pillow, pack: THROW.pack, shoe1: THROW.shoe1, shoe2: THROW.shoe2 };
  // the jumps (absolute times from the words), each from one floater to the next; the last one onto her bed
  const J = [];
  const jump = (t0, d, from, to, x0, x1, h) => J.push({ t0, t1: t0 + d, from, to, x0, x1, h });
  const J_DUCK = W(31, 'jump') - 0.06, J_BUNNY = W(32, 'jump', 0) - 0.06, J_FROG = W(32, 'jump', 1) - 0.06, J_BEAR = W(34, 'bed') - 0.04, J_BIG = W(35, 'jump') + 0.05, T_CRASH = W(36, 'crashed');
  jump(J_DUCK, 0.42, 'shoe2', 'duck', ITEM.shoe2, LAND.duck, 0.55);
  jump(J_BUNNY, 0.4, 'duck', 'bunny', LAND.duck, LAND.bunny, 0.55);
  jump(J_FROG, 0.34, 'bunny', 'frog', LAND.bunny, LAND.frog, 0.5);
  jump(J_BEAR, 0.3, 'frog', 'bear', LAND.frog, LAND.bear, 0.3);
  jump(J_BIG, T_CRASH - J_BIG, 'bear', 'BED', LAND.bear, 17.7, 1.25);            // slow motion: stretched over 35 to "crashed"
  const landT = to => { const j = J.find(o => o.to === to); return j ? j.t1 : 1e9; };
  const leaveT = from => { const j = J.find(o => o.from === from); return j ? j.t0 : 1e9; };
  // Mia's throws: [prop, grab time, release, landing]; she holds each from the grab to the release
  const TH = {
    duck: { grab: W(30, 'throw') + 0.12, rel: W(31, 'threw') - 0.02, land: W(31, 'landed') },
    bunny: { grab: W(31, 'jump') - 0.5, rel: W(32, 'bunny') - 0.62, land: W(32, 'bunny') },
    frog: { grab: W(32, 'bunny') - 0.45, rel: W(32, 'frog') - 0.58, land: W(32, 'frog') },
    bear: { grab: LS(33) + 0.05, rel: W(33, 'too') + 0.12, land: W(33, 'landed') },
  };
  // sinking: [start, duration]: everything sinks about three seconds after it is stood on (the rule, line 4)
  const SINK = {
    pillow: [LS(28) + 0.05, 0.9], pack: [W(28, 'me') - 0.05, 0.9], shoe1: [W(28, 'everything'), 0.9],
    shoe2: [W(29, 'started'), W(31, 'jump') + 0.45 - W(29, 'started')],
    duck: [landT('duck') + 0.15, 2.1], bunny: [landT('bunny') + 0.2, 2.2], frog: [landT('frog') + 1.6, 2.6], bear: [landT('bear') + 0.1, T_CRASH - landT('bear') - 0.2],
  };
  // shoe 2 sinks in steps: a little on "started", more on "One", "Two", half gone by line 30, under on "Jump"
  const shoeSink = T => { const a = SINK.shoe2[0]; const k = 0.28 * sAbs(T, a, 3, 0.7) + 0.2 * sAbs(T, W(29, 'one'), 3, 0.7) + 0.2 * sAbs(T, W(29, 'two'), 3, 0.7) + 0.12 * sAbs(T, LS(30), 2, 0.8); return T > J_DUCK + 0.1 ? Math.max(k, 0.8) + 1.2 * sg(T, J_DUCK + 0.1, J_DUCK + 0.6) : k; };
  const RINGS = [];   // [x, z, t0, strength]: a toy lands, a foot lands, something goes under
  const _p = v3(0, 0, 0);
  // a floater on the black water at local x (z), from time t0 (landing), with its own bob phase; dip when stood on
  function floatAt(p, x, z, T, ry, k0 = 0) {
    const ph = hash(p.name.length, x) * 6.28, bob = 0.02 * Math.sin(T * 3.8 + ph) * (1 - k0), tip = 0.1 * (1 - k0);
    const on = danOn(T) === p.name, dip = on ? 0.06 + 0.05 * Math.exp(-6 * Math.max(0, T - landT(p.name))) * Math.cos(14 * Math.max(0, T - landT(p.name))) : 0;
    p.g.position.copy(U(x, WY - p.draft + bob - dip, z));
    p.g.rotation.set(tip * Math.sin(T * 2.3 + ph), ry, tip * Math.sin(T * 1.9 + ph * 1.7));
  }
  // sink: k = 0 floating .. 1 gone (down by its height + 0.1, tilting)
  function sinkK(p, T) {
    if (p.name === 'shoe2') return clamp(shoeSink(T) / 1.4);
    const s = SINK[p.name]; if (!s) return 0; return ease(sg(T, s[0], s[0] + s[1]));
  }
  function placeFloater(p, x, z, T, ry) {
    const k = sinkK(p, T); if (k >= 1) { p.g.visible = false; return; }
    floatAt(p, x, z, T, ry, k); p.g.position.y -= (p.h + 0.1) * k * k * 0.9 + k * 0.1 * p.h; p.g.rotation.z += 0.35 * k; p.g.rotation.x += 0.2 * k;
    p.g.visible = true;
  }
  const topY = (name, T) => { const p = PROPS[name]; if (!p) return WY; if (!p.g.visible) return WY - 0.3; return Math.max(WY - 0.25, p.g.position.y - O.y + p.top); };
  // which floater Daniel stands on at T (null in the air)
  function danOn(T) {
    let on = 'shoe2';
    for (const j of J) { if (T < j.t0) return on; if (T < j.t1) return null; on = j.to; }
    return on;
  }
  // Mia's hands (world): where a held plush sits
  const MIA_SPOT = v3(16.85, 0, -0.05);   // kneeling at her bed foot, facing -X down the hall
  function heldPos(T, name) {   // from her spot, not her (stageProps runs before miaAt places her this frame)
    const up = name === 'bear' ? 0.12 * sAbs(T, TH.bear.rel - 0.3, 4, 0.6) : 0.55 * sAbs(T, TH[name].rel - 0.35, 4, 0.6);   // the wind-up: lifted over her head
    return name === 'bear' ? U(MIA_SPOT.x - 0.55, DUVET + 0.2 + up, MIA_SPOT.z + 0.42)    // the big bear: hugged low at her side, her face clear
      : U(MIA_SPOT.x - 0.45, DUVET + 0.3 + up, MIA_SPOT.z + 0.22);   // held at her chest, below her face
  }
  // place every guard / item for time T (visibility, position); called by every shot of the climax (28-37)
  function stageProps(T, i) {
    for (const p of Object.values(PROPS)) p.g.visible = false;
    if (i > 37) return;
    // Daniel's things on the water
    for (const [n, x] of Object.entries(ITEM)) placeFloater(PROPS[n], x, n === 'pillow' ? 0.1 : n === 'pack' ? -0.15 : n === 'shoe1' ? 0.12 : -0.05, T, n === 'pack' ? 0.3 : n === 'pillow' ? 0.1 : PI / 2 + (n === 'shoe1' ? 0.3 : -0.1));
    // the pile on her bed (the three room animals and the five path ones stay; the four heroes leave in turn)
    for (const [n, [x, z, ry]] of Object.entries(PILE)) {
      const p = PROPS[n]; if (!p) continue;
      const th = TH[n];
      const bounce = 0.18 * Math.max(0, Math.sin(PI * sg(T, T_CRASH, T_CRASH + 0.45))) * (1 + hash(x, z));
      if (!th || T < th.grab) { p.g.position.copy(U(x, DUVET - 0.04 + bounce, z)); p.g.rotation.set(0, ry + (n === 'bear' ? 0 : 0), n === 'turtle' ? 0 : 0.12 * Math.sin(x * 7)); p.inner.rotation.set(0, 0, 0); p.g.visible = true; continue; }
      if (T < th.rel) { p.g.position.copy(heldPos(T, n)).add(v3(0, -0.1, 0)); p.g.rotation.set(0, FACE_NX + PI, 0); p.inner.rotation.set(0, 0, 0); p.g.visible = true; continue; }
      if (T < th.land) {   // ballistic: from her hands to its landing spot, tumbling
        const u = (T - th.rel) / (th.land - th.rel), a = heldPos(th.rel, n), b = U(LAND[n], WY - p.draft, n === 'bear' ? 0.08 : 0.03 * (n.length % 3 - 1));
        const hgt = n === 'bear' ? 0.7 : 1.5;
        p.g.position.lerpVectors(a, b, u); p.g.position.y += 4 * hgt * u * (1 - u);
        p.g.rotation.set(0, FACE_NX + PI, 0); p.inner.rotation.set(-u * (n === 'bear' ? 2.6 : 6.6), 0, u * 1.3); p.g.visible = true; continue;
      }
      p.inner.rotation.set(0, 0, 0);
      placeFloater(p, LAND[n], n === 'bear' ? 0.08 : 0.03 * (n.length % 3 - 1), T, FACE_NX + PI + 0.25 * (n.length % 2 ? 1 : -1));
      // the landing splash-down: it drops in a little and springs back
      const dl = T - th.land; if (dl >= 0 && dl < 0.6) p.g.position.y -= 0.12 * Math.exp(-5 * dl) * Math.cos(12 * dl) * (n === 'bear' ? 1.8 : 1);
    }
  }
  // the rings: every landing and every going-under, at boot
  for (const [n, x] of Object.entries(ITEM)) { const s = SINK[n]; RINGS.push([x, 0, s[0] + s[1] * 0.8, 0.8]); }
  for (const [n, th] of Object.entries(TH)) { RINGS.push([LAND[n], 0, th.land, n === 'bear' ? 1.6 : 1]); const s = SINK[n]; RINGS.push([LAND[n], 0, s[0] + s[1] * 0.85, 0.7]); }
  for (const j of J) if (j.to !== 'BED') RINGS.push([j.x1, 0, j.t1, 0.6]);
  RINGS.push([ITEM.shoe2, 0, SINK.shoe2[0] + 0.05, 0.6], [ITEM.shoe2, 0, J_DUCK + 0.55, 0.9]);
  const ringM = new THREE.MeshBasicMaterial({ color: 0xb8c8ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const RING_POOL = [...Array(10)].map(() => { const m = mesh(new THREE.RingGeometry(0.9, 1, 48), ringM.clone(), A3, false); m.rotation.x = -PI / 2; m.renderOrder = 6; m.userData.noRefl = true; E.tagged.push(m); return m; });
  function stageRings(T) {
    let k = 0;
    for (const [x, z, t0, s] of RINGS) {
      const dt = T - t0; if (dt < 0 || dt > 2.4 || k >= RING_POOL.length) continue;
      for (const lag of [0, 0.35]) { const d = dt - lag; if (d < 0 || k >= RING_POOL.length) continue;
        const m = RING_POOL[k++], r = 0.15 + 0.62 * d * (0.7 + 0.3 * s); m.position.copy(U(x, WY + 0.012, z)); m.scale.setScalar(r); m.material.opacity = 0.42 * s * Math.pow(1 - d / 2.4, 1.6); m.visible = true; }
    }
    for (; k < RING_POOL.length; k++) RING_POOL[k].visible = false;
  }
  // bubbles: only under a foot or a sinking thing (emitters set per frame)
  const DOTTEX = canvasTex(32, 32, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }); // round points, not squares
  const BUB_N = 48, bubG = new THREE.BufferGeometry(), bubP = new Float32Array(BUB_N * 3);
  bubG.setAttribute('position', new THREE.BufferAttribute(bubP, 3));
  const BUB = new THREE.Points(bubG, new THREE.PointsMaterial({ map: DOTTEX, alphaTest: 0.02, color: 0xcfe0ff, size: 0.04, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  BUB.frustumCulled = false; A3.add(BUB); BUB.renderOrder = 7;
  function stageBubbles(T, em) { // em: [[x, z, radius, strength]]
    let k = 0;
    for (const [x, z, r, s] of em) for (let q = 0; q < 16 * s && k < BUB_N; q++, k++) {
      const ph = hash(q, x * 3.1), f = (T * (1.1 + ph) + ph * 7) % 1, a = hash(q + 9, x) * 6.28, rr = r * (0.5 + 0.5 * hash(q + 3, z));
      const w = U(x + Math.cos(a) * rr, WY + 0.01 + f * 0.09, z + Math.sin(a) * rr); bubP[k * 3] = w.x; bubP[k * 3 + 1] = w.y; bubP[k * 3 + 2] = w.z;
    }
    for (; k < BUB_N; k++) { bubP[k * 3 + 1] = -99; }
    bubG.attributes.position.needsUpdate = true; BUB.visible = em.length > 0;
  }
  // dotted jump arcs (32c, 38b): k arcs between consecutive x stations
  const DOT_N = 400, dotG = new THREE.BufferGeometry(), dotP = new Float32Array(DOT_N * 3);
  dotG.setAttribute('position', new THREE.BufferAttribute(dotP, 3));
  const DOTS = new THREE.Points(dotG, new THREE.PointsMaterial({ map: DOTTEX, alphaTest: 0.02, color: 0xffffff, size: 0.085, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  DOTS.frustumCulled = false; A3.add(DOTS); DOTS.renderOrder = 8;
  function stageArcs(xs, upto, y0 = 0.45, h = 1.1) { // upto: number of arcs shown (fractional = the last one drawing)
    let k = 0;
    for (let a = 0; a + 1 < xs.length && a < upto; a++) {
      const f = clamp(upto - a), n = 22;
      for (let q = 0; q <= n * f && k < DOT_N; q++, k++) { const u = q / n, w = U(lerp(xs[a], xs[a + 1], u), y0 + 4 * h * u * (1 - u), 0); dotP[k * 3] = w.x; dotP[k * 3 + 1] = w.y; dotP[k * 3 + 2] = w.z; }
    }
    for (; k < DOT_N; k++) dotP[k * 3 + 1] = -99;
    dotG.attributes.position.needsUpdate = true; DOTS.visible = true;
  }
  // spot outlines (38, 39): soft cyan-white rings on the floor, each with its own brightness
  const outT = canvasTex(128, 128, (g, w) => { const rg = g.createRadialGradient(64, 64, 34, 64, 64, 62); rg.addColorStop(0, 'rgba(160,240,255,0)'); rg.addColorStop(0.55, 'rgba(200,250,255,1)'); rg.addColorStop(1, 'rgba(120,220,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); });
  const OUTL = SPOT.map(x => { const m = mesh(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshBasicMaterial({ map: outT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }), A3, false);
    m.rotation.x = -PI / 2; m.position.copy(U(x, WY + 0.03, 0)); m.renderOrder = 6; return m; });
  const stageOutlines = f => OUTL.forEach((m, k) => { const a = typeof f === 'function' ? f(k) : f; m.material.opacity = a; m.visible = a > 0.01; });

  // hands (R6 arms end in blocks; a cartoon hand caps the arm for the pinky and the open palm: ASSETS 5.6 gd_hands, else made here)
  const skinM = c => new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(...c, THREE.SRGBColorSpace), roughness: 0.6 });
  const DSK = skinM((AVMETA.av2_daniel && AVMETA.av2_daniel.skin) || [0.96, 0.8, 0.69]), MSK = skinM((AVMETA.av2_sophie && AVMETA.av2_sophie.skin) || [0.96, 0.8, 0.69]);
  const CAPS = new THREE.CapsuleGeometry(1, 1, 4, 10);
  function makeHand(kind, skin, s = 1) {   // origin at the wrist, fingers along -Y (down the arm), palm facing -Z
    const g = new THREE.Group(); A3.add(g); g.visible = false;
    const palm = mesh(new RoundedBoxGeometry(0.36, 0.3, 0.16, 3, 0.06), skin, g); palm.position.y = -0.15;
    const fing = (x, len, rz = 0, curl = 0) => { const f = mesh(CAPS, skin, g); f.scale.set(0.045, len / 2, 0.045); f.position.set(x, -0.3 - len / 2 * Math.cos(curl), -Math.sin(curl) * len / 2); f.rotation.set(-curl, 0, rz); return f; };
    if (kind === 'open') { fing(-0.14, 0.24, 0.3); fing(-0.05, 0.28, 0.1); fing(0.05, 0.28, -0.08); fing(0.14, 0.23, -0.28); const th = mesh(CAPS, skin, g); th.scale.set(0.05, 0.08, 0.05); th.position.set(0.21, -0.17, -0.02); th.rotation.z = -0.9; }
    else { for (const x of [-0.045, 0.045, 0.13]) fing(x, 0.12, 0, 1.4); fing(-0.135, 0.17, 0.25); } // a fist, the pinky out
    g.scale.setScalar(s); return g;
  }
  const HAND = { danOpen: makeHand('open', DSK), danPinky: makeHand('pinky', DSK), miaPinky: makeHand('pinky', MSK, 0.88) };
  if (G.gd_hands) for (const [k, nm] of [['danOpen', 'HandOpen'], ['danPinky', 'HandPinky'], ['miaPinky', 'HandPinky']]) {
    const src = G.gd_hands.scene.getObjectByName(nm); if (!src) continue; const g = new THREE.Group(), c = src.clone(true), inner = new THREE.Group();
    c.position.set(0, 0, 0); inner.rotation.y = -PI / 2; inner.add(c); g.add(inner); A3.add(g); g.visible = false; HAND[k] = g;   // (the GLB groups sit 0.6 apart; palm -X -> this act's -Z)
    if (k === 'miaPinky') c.traverse(n => { if (n.isMesh && n.material && n.material.name === 'Skin') { n.material = n.material.clone(); n.material.color.copy(MSK.color); } });
  }
  const _hv = v3(0, 0, 0);
  function handOn(h, ch, armK) { // put a hand at the end of an R6 arm (the arm part's bottom face), oriented with it
    const pm = ch.P[armK] && ch.P[armK].children.find(n => n.isMesh); if (!pm) return;
    ch.g.updateMatrixWorld(true); if (!pm.geometry.boundingBox) pm.geometry.computeBoundingBox();
    const bb = pm.geometry.boundingBox; _hv.set((bb.min.x + bb.max.x) / 2, bb.min.y + 0.02, (bb.min.z + bb.max.z) / 2); pm.localToWorld(_hv);
    h.position.copy(_hv); pm.getWorldQuaternion(h.quaternion); h.scale.setScalar(ch.sc / 0.383 * (h.userData.s || 1)); h.visible = true; h.updateMatrixWorld(true);
  }
  HAND.miaPinky.userData.s = 0.88;
  TRACK.a3hand = HAND.danOpen; TRACK.a3pinky = HAND.danPinky;

  // ghost Daniel for the twist (38b): his own avatar, pale and see-through
  const GHOST = CH.dan ? makeChar('a3ghost', { av: CH.dan.o.av, glasses: true, pale: true }) : null;

  // a cool light inside the act group (only on while it is drawn): Mia's dark room's moon spill, the faces' soft fill
  const cool = new THREE.PointLight(0xa8c0ff, 0, 12, 1.6); A3.add(cool);

  // the moon patch: the Reflector floor takes no light, so the window's moon on the black water is painted: a soft additive pane
  // pattern where the shaft lands (x 6.3-8.9, z -1.1..1.25, the MOON_DIR geometry through the window) + a faint shaft card
  const MOONP = (() => {
    const tx = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const rg = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.62); rg.addColorStop(0, 'rgba(190,210,255,1)'); rg.addColorStop(0.55, 'rgba(150,175,240,0.75)'); rg.addColorStop(1, 'rgba(80,100,180,0)');
      c.fillStyle = rg; c.fillRect(0, 0, w, h); c.fillStyle = '#000'; // the window bars
      for (const x of [w * 0.36, w * 0.64]) c.fillRect(x - 4, 0, 8, h); for (const y of [h * 0.3, h * 0.55, h * 0.8]) c.fillRect(0, y - 4, w, 8); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.5), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    m.rotation.x = -PI / 2; m.position.copy(U(7.55, WY + 0.012, 0.08)); m.renderOrder = 2; A3.add(m);
    const st = canvasTex(64, 256, (c, w, h) => { const lg = c.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, 'rgba(170,190,255,0.9)'); lg.addColorStop(1, 'rgba(170,190,255,0)'); c.fillStyle = lg; c.fillRect(0, 0, w, h); });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    sh.position.copy(U(7.4, 2.35, -0.55)); sh.rotation.x = -0.68; sh.renderOrder = 2; A3.add(sh);
    return { m, sh, set(k) { m.visible = sh.visible = k > 0; m.material.opacity = 0.4 * k; sh.material.opacity = 0.1 * k; } };
  })();

  // ---------------------------------------------------------------------------------------------------------------------
  // per frame: begin (light, floor, hidden walls, props) and the sound-source check
  // ---------------------------------------------------------------------------------------------------------------------
  const SEEN = {};   // source name -> Set of 60 Hz frame indices when it was inside the camera frustum (dry run)
  const FR = new THREE.Frustum(), PM = new THREE.Matrix4();
  let SRC = {};
  const src = (n, p) => { SRC[n] = p; };
  function begin(T, i, lookName, focusX, night = true) {
    HIDE.clear(); SRC = {}; CUR.a3 = true;
    look(lookName, U(focusX, 0, 0));
    NIGHT.on = night; NIGHT.front = 1;
    MOONP.set(night && /moonhall/.test(lookName) ? 1 : 0);
    cool.intensity = 0; cool.distance = 12; cool.decay = 1.6; FILLK = night ? 1.1 : 0;
    // Daniel's bedside lamp stays lit all night: the warm practical through his door (shadowed indoors)
    if (night) { warm.position.copy(U(-3.9, 1.55, -1.75)); warm.intensity = 2.6; warm.distance = 16; }
    if (BACKDROP) BACKDROP.material.map = BACKDROP.userData[night ? 'night' : lookName === 'sunrise' ? 'dawn' : lookName === 'office' || lookName === 'morning' ? 'day' : 'eve'];
    for (const h of Object.values(HAND)) h.visible = false;
    DOTS.visible = false; stageOutlines(0); BUB.visible = false;
    if (GHOST) GHOST.g.visible = false;
    stageProps(T, i); stageRings(night ? T : -9);
  }
  // the face fill: at night the moon keys from the -Z window and the faces that look at the lens stay black; unless a shot placed
  // `cool` itself, a soft cool point light rides above and beside the lens, sized so the nearest character's face reads
  let FILLK = 0;
  const _fh = v3(0, 0, 0);
  function faceFill() {
    if (!FILLK || cool.intensity > 0) return;
    let best = null, bd = 1e9;
    for (const id of [DAN(), MIA()]) { const ch = CH[id]; if (!ch || !ch.g.visible || !ch.g.userData.active) continue; ch.P.Head.getWorldPosition(_fh); if (!FR.containsPoint(_fh)) continue; const d = _fh.distanceTo(camera.position); if (d < bd) { bd = d; best = _fh.clone(); } }
    if (!best) return;
    const right = v3(1, 0, 0).applyQuaternion(camera.quaternion), up = v3(0, 1, 0).applyQuaternion(camera.quaternion);
    cool.position.copy(camera.position).lerp(best, 0.25).addScaledVector(up, 0.25 * bd + 0.3).addScaledVector(right, -0.15 * bd);
    const dl = cool.position.distanceTo(best);
    cool.distance = dl * 2.2; cool.decay = 1.6; cool.intensity = FILLK * Math.pow(dl, 1.6);
  }
  function finish(T) {
    cam(); camera.updateMatrixWorld(true);
    PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); FR.setFromProjectionMatrix(PM);
    faceFill();   // (lights the nearest face that is in frame)
    const f = Math.round(T * 60);
    for (const [n, p] of Object.entries(SRC)) if (p && FR.containsPoint(p)) (SEEN[n] || (SEEN[n] = new Set())).add(f);
    // sources that are plain props: seen when their group is visible and in the frustum
    for (const p of Object.values(PROPS)) if (p.g.visible) { p.g.getWorldPosition(_p); _p.y += p.h * 0.5; if (FR.containsPoint(_p)) (SEEN[p.name] || (SEEN[p.name] = new Set())).add(f); }
  }
  const seenAt = (n, t, slack = 2) => { const s = SEEN[n]; if (!s) return false; const f = Math.round(t * 60); for (let d = -slack; d <= slack; d++) if (s.has(f + d)) return true; return false; };

  // ---------------------------------------------------------------------------------------------------------------------
  // Daniel through the climax (28-36): standing on a floater (balancing), in the air (a jump), the big dive, the crash
  // ---------------------------------------------------------------------------------------------------------------------
  function danAt(T, o = {}) {
    const id = DAN(), ch = CH[id]; if (!ch) return null;
    const on = danOn(T), j = J.find(q => T >= q.t0 && T < q.t1);
    let x, y, ry = o.ry ?? FACE_PX, air = 0, big = false;
    if (j) {
      const u = (T - j.t0) / (j.t1 - j.t0); big = j.to === 'BED';
      const y0 = topY(j.from, j.t0), y1 = j.to === 'BED' ? DUVET + 0.05 : topY(j.to, T);
      const ue = big ? u : u;
      x = lerp(j.x0, j.x1, ue); y = lerp(y0, y1, ue) + 4 * j.h * ue * (1 - ue); air = u;
    } else if (T >= T_CRASH) { x = 17.7; y = DUVET; }
    else { x = on === 'shoe2' ? ITEM.shoe2 : LAND[on]; y = topY(on, T); }
    const t = T - LS(CUR.i);
    const pos = U(x, y, o.z ?? 0);
    const crouch = !j && !big && T > J_BIG - 1.6 && T < J_BIG ? sg(T, LS(35), J_BIG - 0.1) : 0;   // 35a: he crouches, then springs
    const ch2 = S(id, pos, ry, { t, face: o.face || 'scared', act: o.act || (j ? null : [[0, 'whoa', { upper: true, s: 0.55, off: 0.4 }]]), lookAt: o.lookAt, lookW: o.lookW, headX: o.headX, headY: o.headY, calm: true });
    if (j && !big) { // a jump: knees tucked, arms up and out
      const k = Math.sin(PI * air); joint(ch2, 'LegL', 0.9 * k, 0, 0, 1); joint(ch2, 'LegR', 0.5 * k, 0, 0, 1);
      joint(ch2, 'ArmL', -0.4, 0, -1.6 * k - 0.3, 1); joint(ch2, 'ArmR', -0.4, 0, 1.6 * k + 0.3, 1);
    }
    if (big) { // the dive: leaning forward into it, arms windmilling forward, legs trailing, head up to see her bed
      const k = Math.sin(PI * clamp(air * 1.05)), wm = T * 9;
      ch2.g.rotateX(-0.75 * k);
      joint(ch2, 'ArmL', 2.2 + 0.8 * Math.sin(wm), 0, -0.25, 1); joint(ch2, 'ArmR', 2.2 + 0.8 * Math.sin(wm + PI), 0, 0.25, 1);
      joint(ch2, 'LegL', -0.35 * k, 0, 0, 1); joint(ch2, 'LegR', 0.2 * k, 0, 0, 1); joint(ch2, 'Head', 0.55 * k, 0, 0, 1);
    }
    if (crouch > 0) { const c = Math.sin(PI / 2 * clamp(crouch * 1.4)); joint(ch2, 'LegL', 0.85 * c, 0, 0, 1); joint(ch2, 'LegR', 0.85 * c, 0, 0, 1); ch2.g.position.y -= 0.32 * c; ch2.g.rotateX(-0.25 * c);
      joint(ch2, 'ArmL', -0.7 * c, 0, -0.4, c); joint(ch2, 'ArmR', -0.7 * c, 0, 0.4, c); }
    if (T >= T_CRASH && T < T_CRASH + 2.2) { // the crash: face down onto her bed, then pushing himself up onto his knees
      const k = 1 - ease(sg(T, T_CRASH + 0.7, T_CRASH + 1.5));
      if (k < 0.5) kneel(ch2, DUVET);   // up onto his knees on her bed (as in 37)
      ch2.g.rotateX(-1.35 * k); ch2.g.position.y += 0.22 * k - 0.12; joint(ch2, 'ArmL', 2.6 * k, 0, -0.5, k); joint(ch2, 'ArmR', 2.6 * k, 0, 0.5, k);
    }
    // bubbles under his foot while he stands on a sinking floater
    if (on && !j && T < T_CRASH) o.em && o.em.push([x, 0, 0.32, 1]);
    return ch2;
  }
  // Mia at her bed foot through the climax: frozen (28), the grab (30b), the throws (31-33), the reach (34), ducking (35)
  function miaAt(T, o = {}) {
    const id = MIA(), m = CH[id]; if (!m) return null;
    let ry = FACE_NX, act = null;
    // 30b: she spins to the pile and back with the duck
    const g0 = TH.duck.grab - 0.25, turn = sg(T, g0, g0 + 0.18) - sg(T, TH.duck.grab + 0.05, TH.duck.grab + 0.25);
    ry += PI * clamp(turn);
    const hold = ['duck', 'bunny', 'frog', 'bear'].some(n => T >= TH[n].grab && T < TH[n].rel);
    const throwW = ['duck', 'bunny', 'frog', 'bear'].reduce((a, n) => Math.max(a, Math.exp(-6 * Math.max(0, T - TH[n].rel)) * (T >= TH[n].rel ? 1 : 0)), 0);
    const pos = U(MIA_SPOT.x, DUVET, MIA_SPOT.z + (o.dz || 0));
    const ch = S(id, pos, ry, { t: T - LS(CUR.i), face: (hold || throwW > 0.25) && !o.keepFace ? fc('f_c_angry_open', o.face || 'scared') : o.face || 'scared', hold: hold ? 0.55 : 0, reach: o.reach || 0, act, lookAt: o.lookAt, calm: true, talk: o.talk });
    kneel(ch, DUVET);
    if (hold) { const wind = sAbs(T, ['duck', 'bunny', 'frog'].map(n => TH[n].rel - 0.3).find(t => T >= t && T < t + 0.3) ?? 1e9, 4, 0.6);
      if (wind) { joint(ch, 'ArmL', 2.9, 0, 0, wind); joint(ch, 'ArmR', 2.9, 0, 0, wind); } }
    if (throwW > 0.01) { joint(ch, 'ArmL', 1.3, 0, -0.15, throwW); joint(ch, 'ArmR', 1.3, 0, 0.15, throwW); ch.g.rotateX(-0.25 * throwW); }
    if (o.duck) { ch.g.position.y -= 0.35 * o.duck; ch.g.rotateX(-0.5 * o.duck); }
    if (o.gasp) { joint(ch, 'ArmL', 2.4, 0, 0.5, o.gasp); joint(ch, 'ArmR', 2.4, 0, -0.5, o.gasp); }
    return ch;
  }
  // camera helpers: a sub-shot in this act's frame
  const sb = o => ({ fr: FRN, ...o });
  const shots = {}, sub = {};
  const EM = [];   // bubble emitters of the frame
  const sinkEm = (T, em) => { for (const n of ['pillow', 'pack', 'shoe1', 'shoe2', 'duck', 'bunny', 'frog', 'bear']) { const p = PROPS[n]; if (!p || !p.g.visible) continue; const k = sinkK(p, T); if (k > 0.02 && k < 0.99) em.push([p.g.position.x - O.x, p.g.position.z - O.z, p.w * 0.4, 0.8]); } };
  // a floor-level glance at the climax: props, rings, bubbles, Daniel, Mia (most of 28-35)
  function climax(T, i, o = {}) {
    EM.length = 0; sinkEm(T, EM);
    const d = o.dan === false ? null : danAt(T, { ...(o.d || {}), em: EM });
    const m = o.mia === false ? null : miaAt(T, o.m || {});
    stageBubbles(T, EM);
    return { d, m };
  }

  // =====================================================================================================================
  // THE SHOTS (docs/shotlist.md act 3)
  // =====================================================================================================================
  // 28 "Behind me, everything sank. Halfway there, I ran out of stuff."
  shots[28] = (u, t, d, i) => {
    const T = E.T; begin(T, i, LOOKS.moonhall ? 'moonhall' : 'indoor', 7);
    const look28 = CUR.k === 0 ? U(3.0, 0.4, 0.4) : null;   // 28a: turned right round, watching his things go under
    climax(T, i, { d: { ry: CUR.k === 0 ? FACE_NX - 0.35 : undefined, face: CUR.k === 0 ? 'scared' : fc('f_c_worried_open', 'worried'), lookAt: look28 || undefined, lookW: 0.9, headX: CUR.k === 1 && T > W(28, 'stuff') - 0.1 ? 0.45 : 0 }, m: { face: fc('f_c_terror', 'scared') } });
    // 28b: he balances on one foot (the other lifted behind), arms out
    if (CUR.k === 0) CUR.fill = 0.6;   // the tilt starts on the dark water by his door: a soft key from the lens
    if (CUR.k === 1) { const ch = CH[DAN()]; joint(ch, 'LegL', -0.55, 0, -0.12, 1); joint(ch, 'ArmL', 0.1, 0, -1.35, 1); joint(ch, 'ArmR', 0.1, 0, 1.35, 1); }
    finish(T);
  };
  sub[28] = [
    sb({ P: [0.9, 2.2, 1.4], L: [4.8, 1.55, 0.05], L1: [6.4, 2.0, -0.1], push: 0.03, fov: 40 }),                                   // 28a: by his doorway, a tilt up from his things going under (pillow, pack, shoe) to his face as he looks back at them (QA: started on black water, ended with his head cut by the top: tilt starts higher, ends on his face)
    sb({ at: 'halfway', P: [3.4, 3.0, -1.7], L: [11.5, 1.0, 0.3], push: 0.06, fov: 40 }),                    // 28b: past his shoulder (frame right): the empty black half ahead, Mia lit in her doorway (QA: was square behind him, his dark back hid the hall and her)
  ];
  // 29 "My last shoe started sinking. One second. Two."
  shots[29] = (u, t, d, i) => {
    const T = E.T; begin(T, i, LOOKS.moonhall ? 'moonhall' : 'indoor', 7);
    climax(T, i, { d: { face: CUR.k === 0 ? 'scared' : fc('f_c_terror', 'scared'), headX: 0.5 }, mia: false });
    src('shoe2', PROPS.shoe2.g.getWorldPosition(v3(0, 0, 0)));
    const t1 = W(29, 'one'), t2 = W(29, 'two');
    CUR.overlay = (ctx, Wd, Hd, tt) => { const txt = tt >= t2 ? '2...' : tt >= t1 ? '1...' : null; if (!txt) return; const s = spr(tt - (tt >= t2 ? t2 : t1), 7, 0.45);
      ctx.save(); ctx.translate(Wd / 2, Hd * 0.22); ctx.scale(s, s); ctx.font = `900 ${Math.round(Wd * 0.16)}px Cap`; ctx.textAlign = 'center'; ctx.lineWidth = Wd * 0.018; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = '#ffffff'; ctx.fillText(txt, 0, 0); ctx.restore(); };
    if (CUR.k === 0) { cool.position.copy(U(7.6, 1.25, 1.2)); cool.intensity = 1.3; } // the ECU: the moon spill on the sneaker
    finish(T);
  };
  sub[29] = [
    sb({ P: [7.75, 0.62, 1.15], L: [6.6, 0.22, 0], push: 0.1, fov: 36 }),                                     // 29a ECU insert 2/3: the last sneaker going down under his sock
    sb({ at: 'two', P: [12.2, 1.8, 0.9], L: [6.6, 1.95, 0], crash: 0.2, push: 0.03, fov: 40 }),               // 29b CRASH: two seconds left
  ];
  // 30 "MIA! THE GUARDS! THROW THEM!"
  shots[30] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, k === 0 ? (LOOKS.moonhall ? 'moonhall' : 'indoor') : (LOOKS.dark ? 'dark' : 'indoor'), k === 0 ? 7 : 16.5);
    const tg = W(30, 'guards'); const fA = T < tg ? fc('f_c_scream', 'shock') : fc('f_c_angry_open', 'shock');
    climax(T, i, { d: { face: fA, talk: true, act: [[0, 'whoa', { upper: true, s: 1, off: 0.2 }]], lookAt: U(16, 2, 0), lookW: 0.6 }, m: { face: T < TH.duck.grab - 0.1 ? fc('f_c_gasp', 'shock') : fc('f_c_brave', 'normal') } });
    if (k === 1) { cool.position.copy(U(14.5, 2.6, 0.4)); cool.intensity = 2.2; CUR.fill = 0.5; }
    finish(T);
  };
  sub[30] = [
    sb({ P: [12.0, 1.65, -0.65], L: [6.6, 1.75, 0], crash: 0.25, crashAt: 'guards', push: 0.03, fov: 36 }),     // 30a: he yells down the hall
    sb({ at: 'throw', P: [12.6, 1.75, -0.6], L: [16.9, 1.7, 0.1], push: 0.08, fov: 40 }),                     // 30b: through her door: she grabs the duck
  ];
  // 31 "She threw the duck. It landed right in front of me. Jump."
  shots[31] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, k === 0 ? (LOOKS.dark ? 'dark' : 'indoor') : (LOOKS.moonhall ? 'moonhall' : 'indoor'), k === 0 ? 14 : 8);
    climax(T, i, { d: { face: T > W(31, 'jump') - 0.3 ? fc('f_c_brave', 'normal') : 'scared', lookAt: PROPS.duck.g.position, lookW: 0.7 }, m: { face: fc('f_c_brave', 'normal') } });
    src('mia', CH[MIA()] && CH[MIA()].g.position.clone().add(v3(0, 1.2, 0)));
    if (k === 0) CUR.fill = 0.45;
    finish(T);
  };
  sub[31] = [
    sb({ P: [12.4, 1.5, 0.75], L: [16.6, 1.75, -0.1], push: 0.05, fov: 40 }),                                     // 31a: low in the hall at her door: she throws, the duck flies at (and past) the lens
    sb({ at: 'it', P: [12.7, 1.5, 0.95], L: [7.5, 1.35, 0], push: 0.08, fov: 40 }),                             // 31b: it lands one jump in front of him: jump
  ];
  // 32 "Bunny. Jump. Frog. Jump. Each one, exactly one jump ahead."
  shots[32] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, LOOKS.moonhall ? 'moonhall' : 'indoor', 10);
    climax(T, i, { d: { face: fc('f_c_brave', 'normal'), lookAt: U(14, 0.6, 0), lookW: 0.5 }, m: { face: fc('f_c_brave', 'normal') } });
    if (k === 2) { hide('HallCeiling'); stageArcs([ITEM.shoe2, LAND.duck, LAND.bunny, LAND.frog], 3 * clamp(CUR.su * 1.6 + 0.2), 0.45, 0.6); }
    if (CUR.k === 1) CUR.fill = 0.7;   // 32b: low by the frog, his foot and the plop must read
    finish(T);
  };
  sub[32] = [
    sb({ P: [15.4, 1.9, -1.55], L: [10.0, 1.6, 0], push: 0.06, fov: 40 }),                                     // 32a: the bunny lands, he hops on
    sb({ at: 'frog', P: [15.9, 2.6, 1.7], L: [11.0, 1.5, 0], push: 0.08, fov: 40 }),                          // 32b: the frog plops down one jump ahead of him on the bunny, he jumps (QA_STORY: was P 14.0,1.7,1.7 -> L 11.7,0.95,0: his head cut by the top, his legs a black block over the frog; now the duck behind, him on the bunny, the frog in front, whole body, head 12-17 %)
    sb({ at: 'each', P: [4.2, 11.0, 0.9], L: [10.0, 0.0, 0.0], push: 0.06, fov: 40 }),                           // 32c: high, down the hall: the arcs, all the same length
  ];
  // 33 "Last, the big bear. Too heavy. It landed short."
  shots[33] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, k === 0 ? (LOOKS.dark ? 'dark' : 'indoor') : (LOOKS.moonhall ? 'moonhall' : 'indoor'), k === 0 ? 16.5 : 13);
    const gasp = k === 1 ? sAbs(T, W(33, 'short') - 0.15, 5, 0.5) : 0;
    climax(T, i, { d: { face: T > W(33, 'short') ? fc('f_c_terror', 'scared') : 'worried', lookAt: PROPS.bear.g.position, lookW: 0.7 }, m: { face: k === 0 ? fc('f_c_brave', 'normal') : gasp > 0.3 ? fc('f_c_gasp', 'shock') : fc('f_c_brave', 'normal'), gasp } });
    if (k === 0) { cool.position.copy(U(14.6, 2.6, -0.4)); cool.intensity = 2.2; CUR.fill = 0.5; const m = CH[MIA()]; if (m && T < TH.bear.rel) m.g.position.x += 0.06 * Math.sin(T * 9); }
    if (k === 1) { cool.position.copy(U(14.2, 2.6, -0.7)); cool.intensity = 1.8; CUR.fill = 0.55; }   // QA: a cool key on the bear's landing spot and his face
    src('mia', CH[MIA()] && CH[MIA()].g.position.clone().add(v3(0, 1.0, 0)));
    finish(T);
  };
  sub[33] = [
    sb({ P: [13.45, 1.75, -0.9], L: [17.0, 1.7, 0], push: 0.06, fov: 40 }),                                    // 33a: she heaves the big bear
    sb({ at: 'too', P: [17.4, 2.2, -0.85], L: [12.6, 1.2, 0.05], push: 0.05, fov: 40 }),                         // 33b (QA: from behind him the bear landed hidden behind his body, in the dark): over her shoulder from her bed, the bear flops down short in front of him, his face
  ];
  // 34 "Her bed was two jumps away. The bear was already sinking."
  shots[34] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, LOOKS.moonhall ? 'moonhall' : 'indoor', 13.5);
    climax(T, i, { d: { face: k === 1 && T > W(34, 'sinking') ? fc('f_c_brave', 'normal') : fc('f_c_terror', 'scared'), lookAt: U(16.5, 1.1, 0), lookW: 0.8, headX: k === 1 ? 0.25 : 0 }, m: { face: fc('f_c_worried_open', 'worried'), reach: 0.55 } });
    if (k === 0) hide('HallCeiling'); else hide('HallWallR_2');
    if (k === 1) { const ch = CH[DAN()]; joint(ch, 'LegL', 0.6, 0, 0, 1); joint(ch, 'LegR', 0.6, 0, 0, 1); ch.g.position.y -= 0.22; cool.position.copy(U(13.4, 1.6, 3.0)); cool.intensity = 2.0; CUR.fill = 0.5; }   // QA: light the sinking bear (it was a dark lump)
    src('bear', PROPS.bear.g.getWorldPosition(v3(0, 0, 0)));
    finish(T);
  };
  sub[34] = [
    sb({ P: [11.3, 7.6, 0.6], L: [15.0, 0.5, 0], push: 0.06, fov: 40 }),                                       // 34a: high over him: two jumps of black water to her bed
    sb({ at: 'the', P: [13.6, 1.15, 5.4], L: [13.0, 1.3, 0], push: 0.1, fov: 40 }),                              // 34b: side, the bear sinking under him (HallWallR_2 hidden)
  ];
  // 35 "Biggest jump of my life. I trip over everything. Not tonight."
  shots[35] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, LOOKS.moonhall ? 'moonhall' : 'indoor', 15);
    const brave = T > W(35, 'not') - 0.1;
    climax(T, i, { d: { face: brave ? fc('f_c_brave', 'normal') : fc('f_c_terror', 'scared'), lookAt: k === 1 ? 'cam' : U(17, 1.2, 0), lookW: 0.7 }, m: { face: fc('f_c_worried_open', 'worried'), duck: k === 1 ? 1 : 0.3 } });
    if (k === 0) hide('HallWallR_2');
    if (k === 1) { cool.position.copy(U(17.5, 3.4, 1.2)); cool.intensity = 1.8; CUR.fill = 0.5; }
    finish(T);
  };
  sub[35] = [
    sb({ P: [14.4, 2.2, 6.8], L: [14.0, 1.7, 0], trk: [DAN(), [0, 1.3, 0], 0.85], push: 0.04, roll: [0, 1.5], fov: 44 }),   // 35a: side, slow motion: the launch over the gap
    sb({ at: 'i', P: [21.2, 3.0, 0.7], L: [15.5, 2.4, 0], trk: [DAN(), [0, 1.7, 0], 0.9], push: 0.03, fov: 40 }),        // 35b: from her bed: he flies at the lens
  ];
  // 36 "I crashed onto her bed."
  shots[36] = (u, t, d, i) => {
    const T = E.T; begin(T, i, LOOKS.dark ? 'dark' : 'indoor', 17.5);
    climax(T, i, { d: { face: fc('f_dazed', 'shock'), z: 0.35 }, m: { face: T > T_CRASH ? 'shock' : fc('f_c_worried_open', 'worried'), dz: -0.75, lookAt: T > T_CRASH ? U(18.4, 1.7, 0.35) : undefined } });   // QA: she turns to him after the crash
    const m = CH[MIA()]; if (m) m.g.position.y += 0.2 * Math.max(0, Math.sin(PI * sg(T, T_CRASH, T_CRASH + 0.35)));
    cool.position.copy(U(15.2, 2.8, 2.0)); cool.intensity = 2.0; CUR.fill = 0.6;
    src('bed', U(17.8, 1.1, 0));
    finish(T);
  };
  sub[36] = [sb({ P: [23.3, 3.9, 2.95], L: [17.5, 1.4, -0.1], push: 0.06, fov: 40 })];   // QA_FINAL: lens 0.4 higher (was y 3.5): the bedpost finial no longer sits on his mouth/chin as he comes up                            // 36a (QA: was from the hall, both of them backs to the lens): from the head of her bed, the black hall through the door behind: he crashes in, comes up dazed
  // 37 "Mia hugged me. "They're not guards, Danny. They're a path. So you can come when I scream.""
  const DAN37 = v3(18.1, DUVET, 0.3), MIA37 = v3(17.3, DUVET, -0.15);
  shots[37] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, LOOKS.dark ? 'dark' : 'indoor', 17.6);
    stageBubbles(T, []);
    const dId = DAN(), mId = MIA();
    const hug = k === 0 ? sAbs(T, LS(37) + 0.05, 4, 0.6) : 0;
    const dc = S(dId, U(DAN37.x, DAN37.y, DAN37.z), FACE_NX + 0.1, { t, calm: true, face: k === 0 ? (T > W(37, 'me') ? 'happy' : 'shock') : k === 1 ? 'shock' : T > W(37, 'scream') - 0.05 ? 'happy' : T > W(37, 'come') ? 'sad' : 'shock', lookAt: k === 2 ? U(10, 1.2, 0) : U(MIA37.x, MIA37.y + 1.15, MIA37.z), lookW: 0.8 });   // (her place, not CH: she is staged after him)
    kneel(dc, DUVET);
    if (hug) { joint(dc, 'ArmL', 1.3, 0, 0.35, hug); joint(dc, 'ArmR', 1.3, 0, -0.35, hug); }
    const mc = S(mId, U(MIA37.x, MIA37.y, MIA37.z), FACE_PX - 0.1, { t, calm: true, talk: k >= 1 || T > W(37, "they're") ? 0.8 : 0, face: k === 0 ? (T > W(37, "they're") ? fc('f_c_talk_open', 'talk') : fc('f_c_tears', 'sad')) : T > W(37, 'path') ? fc('f_c_cry_smile', 'happy') : fc('f_c_talk_open', 'talk'),
      point: k === 1 && T > W(37, 'path') - 0.2 ? 0.7 : 0, lookAt: k === 1 ? U(19.9, 2.05, -1.05) : dc.g.position.clone().add(v3(0, 1.6, 0)), lookW: 0.8 });   // QA_FINAL: in 37b she looks past his shoulder toward the lens side, so her face reads on 'They're a path' (was profile, half behind her hair)
    kneel(mc, DUVET);
    if (k === 0) { joint(mc, 'ArmL', 1.45, 0, 0.55, hug); joint(mc, 'ArmR', 1.45, 0, -0.55, hug); mc.g.position.x += 0.12 * hug; }
    cool.position.copy(U(15.0, 3.0, 1.0)); cool.intensity = 2.0; CUR.fill = 0.7;
    finish(T);
  };
  sub[37] = [
    sb({ P: [17.3, 1.75, 4.6], L: [17.7, 1.85, 0], push: 0.06, fov: 40 }),                                     // 37a: the hug
    sb({ at: 'danny', P: [21.7, 2.75, -1.85], L: [17.3, 1.8, -0.15], push: 0.05, fov: 40 }),                   // 37b: OTS over Daniel onto Mia: "a path"
    sb({ at: 'so', P: [13.2, 1.95, -0.4], L: [18.1, 1.95, 0.3], push: 0.06, fov: 40 }),                          // 37c: through her door onto him: he understands
  ];
  // 38 "A guard every two steps. Exactly one jump apart."   (the twist: the night hall as a diagram, the guards on their spots)
  const PATH9 = ['duck', 'frog', 'bunny', 'bear', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy'];
  function layPath(T, names, floating) {
    names.forEach((n, k) => { const p = PROPS[n]; if (!p) return;
      if (floating) floatAt(p, SPOT[k], 0, T, FACE_NX + PI + (k % 2 ? 0.2 : -0.2));
      else { p.g.position.copy(U(SPOT[k], 0, 0)); p.g.rotation.set(0, FACE_NX + PI + (k % 2 ? 0.15 : -0.15), 0); }
      p.inner.rotation.set(0, 0, 0); p.g.visible = true; });
  }
  shots[38] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, LOOKS.moonhall ? 'moonhall' : 'indoor', 8);
    for (const p of Object.values(PROPS)) p.g.visible = false;
    layPath(T, PATH9, true);
    cool.position.copy(U(8, 4.8, 0)); cool.intensity = 5.5; cool.distance = 16; cool.decay = 1.2;   // the guards must read: a cool top light over the path
    hide('HallCeiling');
    // the outlines light one by one from his door to hers, "guard" -> "steps"
    const a = W(38, 'guard'), b = WE(38, 'steps');
    stageOutlines(q => 0.95 * clamp((T - lerp(a, b, q / 8)) / 0.18));
    if (k === 1 && GHOST) { // ghost Daniel hops the spots: one jump each, the arcs drawn as he goes
      const xs = [-0.3, ...SPOT, MIA_EDGE + 0.4], s0 = LS(38) + subT('b'), s1 = LE(38), f = clamp((T - s0) / (s1 - s0)) * (xs.length - 1);
      const a0 = Math.min(xs.length - 2, Math.floor(f)), uu = f - a0, x = lerp(xs[a0], xs[a0 + 1], uu), y = (a0 === 0 ? DUVET : WY + 0.4) + 4 * 0.8 * uu * (1 - uu);
      const g = S('a3ghost', U(x, y, 0), FACE_PX, { t, calm: true, face: fc('f_c_brave', 'normal') }); setOpacity(GHOST, 0.42);
      joint(g, 'LegL', 0.8 * Math.sin(PI * uu), 0, 0, 1); joint(g, 'LegR', 0.4 * Math.sin(PI * uu), 0, 0, 1); joint(g, 'ArmL', -0.3, 0, -1.2, 1); joint(g, 'ArmR', -0.3, 0, 1.2, 1);
      stageArcs(xs, f + 0.0001, WY + 0.4, 0.8);
    }
    finish(T);
  };
  sub[38] = [
    sb({ P: [6.2, 25.0, 0], L: [8.0, 0, 0], push: 0.06, fov: 40 }),                                            // 38a TOP-DOWN: the whole night hall, a guard on every spot
    sb({ at: 'exactly', tag: 'b', P: [0.6, 4.6, 1.2], L: [9.0, 0.2, 0], push: 0.06, fov: 44 }),                 // 38b: high along the hall: the ghost hops them, one jump each
  ];
  // 39 "Every morning, I'd been tripping over a path."
  shots[39] = (u, t, d, i) => {
    const T = E.T, k = CUR.k;
    if (k === 0) {   // 39a: the remembered mornings (13b replayed): he stumbles over duck, frog, bunny, bear, outlines under each
      begin(T, i, LOOKS.sunrise ? 'sunrise' : 'morning', 4, false); CUR.memory = true;
      for (const p of Object.values(PROPS)) p.g.visible = false;
      layPath(T, PATH9, false); stageOutlines(0.55);
      hide('HallWallR_0', 'HallWallR_1');
      if (SET.danDoorOpen) SET.danDoorOpen(0.08);   // QA: his open door leaf (along x 0..1.8) was a black slab over the first 0.4 s of the side track
      const x0 = 0.6, x1 = 5.6, uu = CUR.su, x = lerp(x0, x1, uu), ch = S(DAN(), U(x, 0, 0.45), FACE_PX, { t, face: 'worried', walk: t * 9, dist: (x1 - x0) * uu, amp: 0.75, calm: true });
      // a stumble at each guard he passes (spring forward and back)
      for (const sx of SPOT.slice(0, 3)) { const tr = Math.exp(-((x - sx - 0.1) ** 2) / 0.05); ch.g.rotateX(-0.35 * tr); joint(ch, 'ArmL', 1.2 * tr, 0, -0.6 * tr, tr); joint(ch, 'ArmR', 1.2 * tr, 0, 0.6 * tr, tr); }
    } else {          // 39b: this morning: the bare hall, the outlines fading on the planks; he pushes his glasses up
      begin(T, i, 'office', 3, false);
      for (const p of Object.values(PROPS)) p.g.visible = false;
      if (SET.danDoorOpen) SET.danDoorOpen(0.08); CUR.fill = 0.6;   // his door is pulled to behind him (open, it was a black slab between the lens and him)
      stageOutlines(q => 1.0 * (1 - CUR.su * 0.6) * (1 - q * 0.05));   // QA: 0.5 -> 1.0: at 0.5 the additive rings vanished on the lit runner
      const ch = S(DAN(), U(2.0, 0, 0), FACE_PX + 0.25, { t, calm: true, face: T > W(39, 'path') - 0.1 ? 'happy' : 'sad', lookAt: U(12, 0.4, 0), lookW: 0.6 });
      const g = sAbs(T, W(39, 'tripping') + 0.05, 4, 0.55) * (1 - sAbs(T, W(39, 'a') - 0.05, 4, 0.6));
      joint(ch, 'ArmR', 2.55, -0.55, 0.2, g);
    }
    finish(T);
  };
  sub[39] = [
    sb({ P: [1.2, 1.45, 6.0], L: [2.6, 1.0, 0], trk: [DAN(), [0, 1.0, 0], 1], push: 0.03, roll: [0, 1.5], fov: 40 }),  // 39a: side track (memory)
    sb({ at: 'tripping', P: [8.4, 3.4, -1.1], L: [2.6, 0.6, 0], push: 0.04, fov: 40 }),                                  // 39b: Daniel now, the fading outlines on the planks between us (QA: higher, more runner: three rings between us)
  ];
  // 40 "Now we line up the guards together. And I promised her again."
  const LINE40 = ['slippers', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy', 'cat', 'turtle', 'owl'];
  shots[40] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, LOOKS.evening ? 'evening' : 'office', 7, false);
    for (const p of Object.values(PROPS)) p.g.visible = false;
    const dId = 'dan', mId = 'mia';
    if (k === 0) {   // 40a: kneeling side by side, setting them down two steps apart (penguin by him on Spot_3, lion by her on Spot_4)
      const placed = LINE40.map((n, q) => q !== 0 && (q > 3 || q === 1));
      LINE40.forEach((n, q) => { if (!placed[q]) return; const p = PROPS[n]; if (!p) return; p.g.position.copy(U(SPOT[q], 0, 0)); p.g.rotation.set(0, FACE_NX + PI, 0); p.g.visible = true; });
      const down = sAbs(T, W(40, 'guards') - 0.1, 4, 0.6);
      const dc = S(dId, U(SPOT[2] + 0.1, 0, 0.75), FACE_NX + 0.5, { t, calm: true, face: 'happy', lookAt: U(SPOT[3] + 0.1, 1.2, -0.75), lookW: 0.4 });
      kneel(dc, 0); joint(dc, 'ArmR', 1.3 - 0.5 * down, 0, 0, 1); joint(dc, 'ArmL', 1.3 - 0.5 * down, 0, 0, 1);
      const pp = PROPS.penguin; pp.g.position.copy(U(lerp(SPOT[2] + 0.1, SPOT[2], down), lerp(0.75, 0, down), lerp(0.25, 0, down))); pp.g.rotation.set(0, FACE_NX + PI, 0); pp.g.visible = true;
      const mc = S(mId, U(SPOT[3] + 0.1, 0, -0.75), FACE_NX - 0.5, { t, calm: true, face: 'happy', act: [[0, 'laugh', { upper: true, s: 0.6 }]], lookAt: dc.g.position.clone().add(v3(0, 1.6, 0)), lookW: 0.5 });
      kneel(mc, 0); const dm = sAbs(T, W(40, 'together') - 0.1, 4, 0.6);
      const lp = PROPS.lion; lp.g.position.copy(U(lerp(SPOT[3] + 0.1, SPOT[3], dm), lerp(0.7, 0, dm), lerp(-0.25, 0, dm))); lp.g.rotation.set(0, FACE_NX + PI, 0); lp.g.visible = true;
    } else {          // 40b: he holds out his pinky now (the mirror of 9a)
      LINE40.forEach((n, q) => { if (q === 0) return; const p = PROPS[n]; if (!p) return; p.g.position.copy(U(SPOT[q], 0, 0)); p.g.rotation.set(0, FACE_NX + PI + (q % 2 ? 0.15 : -0.15), 0); p.g.visible = true; });
      hide('HallWallR_1');
      const dc = S(dId, U(7.75, 0, 0.15), FACE_PX, { t, calm: true, face: 'happy', lookAt: U(9.35, 1.2, -0.1), lookW: 0.8 });
      kneel(dc, 0);
      const pk = sAbs(T, W(40, 'promised') - 0.15, 4, 0.55);
      joint(dc, 'ArmR', 1.45, 0, 0.12, pk); handOn(HAND.danPinky, dc, 'ArmR'); if (pk < 0.2) HAND.danPinky.visible = false;
      const lookP = T < W(40, 'her') ? HAND.danPinky.getWorldPosition(v3(0, 0, 0)) : dc.g.position.clone().add(v3(0, 1.6, 0));
      const mc = S(mId, U(9.35, 0, -0.1), FACE_NX, { t, calm: true, face: T > W(40, 'again') ? 'happy' : 'normal', lookAt: lookP, lookW: 0.9 });
      kneel(mc, 0);
    }
    finish(T);
  };
  sub[40] = [
    sb({ P: [0.6, 1.9, 1.8], L: [8.0, 0.85, 0], push: 0.06, fov: 44 }),                                         // 40a: low from his door: both of them setting guards down
    sb({ at: 'and', P: [10.2, 1.55, 6.7], L: [8.55, 1.05, 0], push: 0.06, fov: 40 }),                              // 40b: side two-shot (HallWallR_1 hidden): the pinky
  ];
  // 41 "No crossed fingers."
  shots[41] = (u, t, d, i) => {
    const T = E.T, k = CUR.k;
    if (k < 2) {
      begin(T, i, LOOKS.sunset ? 'sunset' : 'dusk', 8, false);
      for (const p of Object.values(PROPS)) p.g.visible = false;
      LINE40.forEach((n, q) => { const p = PROPS[n]; if (!p) return; p.g.position.copy(U(SPOT[q], 0, 0)); p.g.rotation.set(0, FACE_NX + PI + (q % 2 ? 0.15 : -0.15), 0); p.g.visible = true; });
      const dc = S('dan', U(7.75, 0, 0.15), FACE_PX, { t, calm: true, face: 'happy', lookAt: U(9.05, 1.2, 0.05), lookW: 0.6 });
      kneel(dc, 0);
      joint(dc, 'ArmR', 1.45, 0, 0.12, 1); handOn(HAND.danPinky, dc, 'ArmR');
      // his other hand behind his back, open, palm to the lens behind him
      joint(dc, 'ArmL', -1.2, 0, 0.3, 1); handOn(HAND.danOpen, dc, 'ArmL');
      HAND.danOpen.rotation.set(0.25, PI / 2, 0); HAND.danOpen.updateMatrixWorld(true);   // palm square to the lens behind him (-X), fingers down and spread
      const mc = S('mia', U(9.05, 0, 0.05), FACE_NX, { t, calm: true, face: 'happy', lookAt: dc.g.position.clone().add(v3(0, 1.6, 0)), lookW: 0.8 });
      kneel(mc, 0); joint(mc, 'ArmR', 1.45, 0, -0.1, 1); handOn(HAND.miaPinky, mc, 'ArmR');
      cool.intensity = 0; CUR.fill = k === 1 ? 0.9 : 0.8;   // sunset from the window only: a soft key from the lens side (41b: the open hand)
    } else {          // 41c: the ending: the sun sets in the window, the black spreads from under it both ways, the guards lift and float
      const T0 = LS(41) + subT('c'), f = clamp((T - T0) / (LE(41) - T0)), night = f > 0.3;
      begin(T, i, night ? (LOOKS.moonhall ? 'moonhall' : 'indoor') : (LOOKS.sunset ? 'sunset' : 'dusk'), 7, night);
      NIGHT.front = ease(sg(f, 0.3, 0.75));
      CUR.fill = 0.45;   // the two of them must still read at the ends of the dark hall
      if (SET.floorFront && night) SET.floorFront('up', NIGHT.front, U(WIN_X, 0, -2.2));   // sets.js's black floor spreads from under the window
      if (!night) { sun.intensity *= 1 - f / 0.3 * 0.7; }
      else { const g = sg(f, 0.3, 0.55); sun.intensity *= g; hemi.intensity *= 0.6 + 0.4 * g; }
      for (const p of Object.values(PROPS)) p.g.visible = false;
      LINE40.forEach((n, q) => { const p = PROPS[n]; if (!p) return; const reach = Math.abs(SPOT[q] - WIN_X) < 9.6 * NIGHT.front + 0.01 && night;
        if (reach) floatAt(p, SPOT[q], 0, T, FACE_NX + PI + (q % 2 ? 0.2 : -0.2)); else { p.g.position.copy(U(SPOT[q], 0, 0)); p.g.rotation.set(0, FACE_NX + PI, 0); } p.inner.rotation.set(0, 0, 0); p.g.visible = true; });
      const dc = S(DAN(), U(-0.55, DUVET, 0.05), FACE_PX, { t, calm: true, face: 'happy', lookAt: U(16, 1.6, 0), lookW: 0.5 });
      kneel(dc, DUVET);
      const mc = S(MIA(), U(16.75, DUVET, 0), FACE_NX, { t, calm: true, face: 'happy', lookAt: U(0, 1.8, 0), lookW: 0.6 });
      kneel(mc, DUVET);
    }
    finish(T);
  };
  sub[41] = [
    sb({ L: [8.3, 1.25, 0.05], trk: ['a3pinky', [0, 0.3, 0], 0.4], a: 250, e: 6, r: 5.0, pan: 20, push: 0.05, roll: [0, -1.5], fov: 40 }),     // 41a: from behind him (the mirror of 10b)
    sb({ at: 'fingers', L: [8.0, 1.0, 0], trk: ['a3hand', [0, -0.22, 0], 1], a: 258, e: 6, r: 2.2, push: 0.06, fov: 36 }),                   // 41b ECU insert 3/3: his open hand
    sb({ at: 0.41, tag: 'c', P: [0.6, 4.4, 1.6], L: [10.0, 0.0, -0.3], push: 0.04, fov: 44 }),                                                  // 41c: the path on the black water (QA: was from deep in his room, his back filled the doorway and hid the guards; now 11c's high door-to-door frame, the callback)
  ];

  // ---------------------------------------------------------------------------------------------------------------------
  // the black floor of the stand-in: visible only on a night frame of this act; the spread front in 41c (scaled from the window)
  // ---------------------------------------------------------------------------------------------------------------------
  if (WATER) {
    gate(WATER, () => NIGHT.on);
    const base = WATER.position.clone();
    const prevW = WATER.onBeforeRender;
    WATER.onBeforeRender = function (...a) { // (runs before the reflection pass of this frame)
      const f = Math.max(0.001, NIGHT.front); WATER.scale.set(f, 1, 1); WATER.position.set(lerp(O.x + WIN_X, base.x, f), base.y, base.z); WATER.updateMatrixWorld(true);
      return prevW.apply(this, a);
    };
  }

  // ---------------------------------------------------------------------------------------------------------------------
  // sound: cues.js OWNS the sound (every object cue gated on the frame there; an act's own events(H) cues are not mixed), so
  // this act pushes none. Its props carry the names cues.js looks for (a3_duck ... a3_pillow, a3_pack, a3_shoe1/2), the
  // characters are CH ids, and the crash zooms (29b, 30a) are sub-shot crashes it reads for its 'zoom' rushes.
  // ---------------------------------------------------------------------------------------------------------------------
  function events() { /* see cues.js */ }
  const SUBS_OF = i => E.SUBS[i] || [];

  // =====================================================================================================================
  // THE STAND-IN UPSTAIRS (only if sets.js has no FRAMES.UP): docs/shotlist.md §0.1's layout and node names
  // =====================================================================================================================
  function buildStandIn(org) {
    const g = new THREE.Group(); g.position.copy(org); world.add(g); g.name = 'a3_upstairs';
    gate(g);
    const box = (name, size, pos, mat, parent = g) => { const m = E.addBox(parent, size, pos, mat); if (name) m.name = name; return m; };
    const SHELL = !G.gd_upstairs;   // the real gd_upstairs model if it loaded (same layout and node names), else boxes
    if (!SHELL) { const up = place('gd_upstairs', v3(0, 0, 0), 0, 1, null, { parent: g, shadow: true }); up.traverse(n => { if (!n.isMesh) return; n.castShadow = n.receiveShadow = true;
      // the window glass and the sconce glow must not stop the moon: no shadow from them
      const mn = [].concat(n.material).map(m => (m && m.name) || '').join(' ');
      if (/Glass|Glow/i.test(mn + ' ' + n.name)) n.castShadow = false; }); }
    function node2(n) { let r = null; g.traverse(o => { if (!r && o.name === n) r = o; }); return r || g; }
    if (SHELL) {
    const rep = (t, x, y) => { t = t.clone ? t : t; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.needsUpdate = true; return t; };
    const paper = (bg, fg, kind) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg;
      if (kind === 'stripe') for (let k = 0; k < 8; k++) c.fillRect(k * 32, 0, 12, h);
      else if (kind === 'star') for (let k = 0; k < 14; k++) { const x = (k * 73) % w, y = (k * 151) % h; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q / 10 * 2 * PI, r = q % 2 ? 5 : 11; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }
      else for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 16; x < w; x += 32) { c.beginPath(); c.ellipse(x, y, 5, 8, 0, 0, 2 * PI); c.fill(); } });
    const hallM = new THREE.MeshStandardMaterial({ map: rep(paper('#7d8ea8', '#8d9eb8', 'dot'), 4, 3), roughness: 0.85 });
    const danM = new THREE.MeshStandardMaterial({ map: rep(paper('#2c3e6c', '#e8ecf4', 'stripe'), 4, 3), roughness: 0.85 });
    const miaM = new THREE.MeshStandardMaterial({ map: rep(paper('#e8a8c0', '#fff2c0', 'star'), 4, 3), roughness: 0.85 });
    const white = std(0xf2efe8, { roughness: 0.5 }), ceilM = std(0xeae6de, { roughness: 0.9 });
    const fl = planks(0x9a7048, 31); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(10, 3);
    const floorM = new THREE.MeshStandardMaterial({ map: fl, roughness: 0.65 });
    // floors: the hall and both rooms
    box('HallFloor', [16.4, 0.2, 4.4], [8, -0.1, 0], floorM); box('DanFloor', [11, 0.2, 12], [-5.5, -0.1, 0], floorM); box('MiaFloor', [11, 0.2, 12], [21.5, -0.1, 0], floorM);
    // runner (by day; under the black water at night)
    const runT = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#9a2a2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0e2c0'; c.fillRect(0, 6, w, 5); c.fillRect(0, h - 11, w, 5); for (let x = 0; x < w; x += 32) c.fillRect(x + 10, 24, 12, 16); });
    box('HallRunner', [15, 0.02, 1.6], [8, 0.011, 0], new THREE.MeshStandardMaterial({ map: runT, roughness: 0.95 }));
    // the hall's side walls in three segments each (hideable), the window in HallWallL_1
    const WT = 0.2, HH = 5.5;
    const seg3 = [[0, 5.3], [5.3, 10.7], [10.7, 16]];
    seg3.forEach(([a, b], k) => {
      box('HallWallR_' + k, [b - a, HH, WT], [(a + b) / 2, HH / 2, 2.2 + WT / 2], hallM);
      if (k !== 1) box('HallWallL_' + k, [b - a, HH, WT], [(a + b) / 2, HH / 2, -2.2 - WT / 2], hallM);
      else { const L = new THREE.Group(); L.name = 'HallWallL_1'; g.add(L);
        box(null, [5.9 - a, HH, WT], [(a + 5.9) / 2, HH / 2, -2.3], hallM, L); box(null, [b - 8.5, HH, WT], [(8.5 + b) / 2, HH / 2, -2.3], hallM, L);
        box(null, [2.6, 1.4, WT], [7.2, 0.7, -2.3], hallM, L); box(null, [2.6, HH - 4.3, WT], [7.2, (HH + 4.3) / 2, -2.3], hallM, L); }
    });
    // wainscot, chair rail, baseboard (both sides, per segment so they hide with their wall)
    seg3.forEach(([a, b], k) => { for (const s of [-1, 1]) { const w = node2(s > 0 ? 'HallWallR_' + k : 'HallWallL_' + k); const z = s * (2.2 - 0.03);
      box(null, [b - a, 1.2, 0.05], [(a + b) / 2, 0.6, z], white, w); box(null, [b - a, 0.08, 0.1], [(a + b) / 2, 1.22, z - s * 0.02], white, w); box(null, [b - a, 0.25, 0.08], [(a + b) / 2, 0.125, z - s * 0.03], white, w); } });
    // the window: frame bars, sash, deep sill, tied curtains
    const win = node2('HallWallL_1');
    box(null, [2.9, 0.16, 0.45], [7.2, 1.36, -2.2], white, win); box(null, [2.8, 0.16, 0.3], [7.2, 4.34, -2.25], white, win);
    box(null, [0.14, 3.0, 0.3], [5.88, 2.85, -2.25], white, win); box(null, [0.14, 3.0, 0.3], [8.52, 2.85, -2.25], white, win);
    box(null, [2.6, 0.08, 0.08], [7.2, 2.85, -2.3], white, win); box(null, [0.08, 2.9, 0.08], [7.2, 2.85, -2.3], white, win);
    if (G.curtain) for (const s of [-1, 1]) place('curtain', v3(7.2 + s * 1.55, 2.95, -2.05), 0, 0.9, { Curtain: 0x7a8ab8 }, { parent: win, rz: s * 0.08 });
    // the ceiling (hideable) and the pendant
    box('HallCeiling', [16.4, 0.2, 4.8], [8, HH + 0.1, 0], ceilM);
    if (G.in_ceiling_lamp) place('in_ceiling_lamp', v3(8, HH, 0), 0, 1, null, { parent: node2('HallCeiling') });
    // the end walls with the doorways (1.8 x 3.0, centred z 0)
    for (const [x, m1, m2, nm] of [[0, hallM, danM, 'DanDoorWall'], [16, hallM, miaM, 'MiaDoorWall']]) {
      const w = new THREE.Group(); w.name = nm; g.add(w); const sx = x === 0 ? -1 : 1;
      for (const [za, zb] of [[-6, -0.9], [0.9, 6]]) { box(null, [WT, HH, zb - za], [x + sx * WT / 2, HH / 2, (za + zb) / 2], Math.abs(za) < 3 || Math.abs(zb) < 3 ? m1 : m1, w); }
      box(null, [WT, HH - 3.0, 1.8], [x + sx * WT / 2, (HH + 3.0) / 2, 0], m1, w);
      // casings
      box(null, [0.32, 3.12, 0.12], [x, 1.56, -0.96], white, w); box(null, [0.32, 3.12, 0.12], [x, 1.56, 0.96], white, w); box(null, [0.32, 0.12, 2.04], [x, 3.06, 0], white, w);
      // the room side of the wall in the room paper
      box(null, [0.02, HH, 12], [x + sx * (WT + 0.01), HH / 2, 0], m2, w).visible = true;
    }
    // re-cut the doorway hole in the room-side paper (a thin plane with a hole is simpler as three strips)
    for (const nm of ['DanDoorWall', 'MiaDoorWall']) { const w = node2(nm); const pl = w.children[w.children.length - 1]; w.remove(pl); const x = nm[0] === 'D' ? -0.21 : 16.21, m2 = nm[0] === 'D' ? danM : miaM;
      box(null, [0.02, HH, 5.1], [x, HH / 2, -3.45], m2, w); box(null, [0.02, HH, 5.1], [x, HH / 2, 3.45], m2, w); box(null, [0.02, HH - 3, 1.8], [x, (HH + 3) / 2, 0], m2, w); }
    // the bedrooms: walls (front z +6 and back z -6, the far side wall with a window), ceilings
    for (const [x0, x1, m, P] of [[-11, -0.2, danM, 'Dan'], [16.2, 27, miaM, 'Mia']]) {
      const cx = (x0 + x1) / 2, w = x1 - x0;
      box(P + 'WallFront', [w, HH, WT], [cx, HH / 2, 6 + WT / 2], m); box(P + 'WallBack', [w, HH, WT], [cx, HH / 2, -6 - WT / 2], m);
      const sxw = P === 'Dan' ? x0 - WT / 2 : x1 + WT / 2, side = new THREE.Group(); side.name = P + 'WallSide'; g.add(side);
      box(null, [WT, HH, 4.8], [sxw, HH / 2, -3.6], m, side); box(null, [WT, HH, 4.8], [sxw, HH / 2, 3.6], m, side);
      box(null, [WT, 1.4, 2.4], [sxw, 0.7, 0], m, side); box(null, [WT, HH - 3.6, 2.4], [sxw, (HH + 3.6) / 2, 0], m, side);
      box(P + 'Ceiling', [w, 0.2, 12.4], [cx, HH + 0.1, 0], ceilM);
      for (const z of [-1.3, 1.3]) if (G.curtain) place('curtain', v3(sxw + (P === 'Dan' ? 0.15 : -0.15), 2.6, z), PI / 2, 0.95, { Curtain: P === 'Dan' ? 0x2a3a6a : 0xf090b0 }, { parent: g });
    }
    }
    // furniture
    const I = (n, x, y, z, ry = 0, s = 1, rc = null) => (G[n] ? place(n, v3(x, y, z), ry, s, rc, { parent: g }) : null);
    I('bed', -2.3, 0, 0, PI / 2, 1, { Blanket: 0x2a3e78, Sheet: 0xe8ecf4 }); I('bed', 18.3, 0, 0, -PI / 2, 1, { Blanket: 0xf08ab0, Sheet: 0xfff0f4 });
    I('nightstand', -3.9, 0, -2.0, 0); I('in_lamp_table', -3.9, 1.0, -2.0, 0); I('nightstand', 19.7, 0, -2.0, 0);
    I('in_wardrobe', -8.6, 0, -5.55, 0); I('in_bookshelf_full', -6.0, 0, 5.6, PI); I('in_rug', -6.5, 0, 1.5, 0.1); I('in_poster', -5.2, 3.0, -5.95, 0);
    I('in_wardrobe', 24.6, 0, -5.55, 0, 1, { WardrobeWood: 0xf4eef0 }); I('in_toy_box', 22.8, 0, 5.4, PI); I('in_rug', 22.5, 0, 1.4, -0.1, 1, { RugWool: 0xe0a0c0 }); I('in_poster', 22.0, 3.0, -5.95, 0);
    I('frame', 2.5, 2.9, -2.17, 0, 0.8); I('frame', 11.2, 2.9, -2.17, 0, 0.8); I('frame', 7.0, 2.9, 2.17, PI, 0.8);
    // doors: Daniel's open against the +Z hall wall (from 19 on), Mia's folded against the end wall; closed side doors
    I('door', 0.82, 1.42, 2.06, 0, 1, { Door: 0xf4f0e8 }); I('door', 15.92, 1.42, 1.6, PI / 2, 0.92, { Door: 0xf4f0e8 });
    if (SHELL) for (const [x, z, ry, nm] of [[3.4, 2.17, PI, 'A3Door_HallWallR_0'], [11.8, 2.17, PI, 'A3Door_HallWallR_2'], [13.4, -2.17, 0, 'A3Door_HallWallL_2']]) {
      const d = I('door', x, 1.42, z, ry, 1, { Door: 0xf4f0e8 }); if (d) d.name = nm; } // named so a hidden wall takes its closet door with it
    // the night outside the hall window: a painted card (moon, two roofs, a tree top), swapped by day
    const card = kind => canvasTex(1024, 512, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h), cols = { night: ['#040a1e', '#16284e'], dawn: ['#6a8ed0', '#ffc48a'], eve: ['#5a4a8a', '#ffa060'], day: ['#5a98e0', '#cfe4f4'] }[kind];
      gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      if (kind === 'night') { for (let k = 0; k < 120; k++) { c.fillStyle = `rgba(230,236,255,${0.3 + 0.7 * ((k * 37) % 10) / 10})`; c.fillRect((k * 263) % w, (k * 131) % (h * 0.6), 2, 2); }
        const rg = c.createRadialGradient(560, 120, 10, 560, 120, 140); rg.addColorStop(0, 'rgba(255,255,240,1)'); rg.addColorStop(0.25, 'rgba(220,230,255,0.5)'); rg.addColorStop(1, 'rgba(120,150,220,0)'); c.fillStyle = rg; c.fillRect(0, 0, w, h);
        c.fillStyle = '#fbf8e8'; c.beginPath(); c.arc(560, 120, 34, 0, 2 * PI); c.fill(); }
      const roof = kind === 'night' ? '#0a1020' : kind === 'day' ? '#7a4a3a' : '#3a2430', wall = kind === 'night' ? '#141c30' : kind === 'day' ? '#e8dcc8' : '#5a3a40';
      c.fillStyle = wall; c.fillRect(80, 330, 360, 200); c.fillRect(620, 350, 320, 200); c.fillStyle = roof;
      c.beginPath(); c.moveTo(40, 340); c.lineTo(260, 220); c.lineTo(480, 340); c.fill(); c.beginPath(); c.moveTo(580, 360); c.lineTo(780, 250); c.lineTo(980, 360); c.fill();
      c.fillRect(380, 230, 34, 80); c.fillStyle = kind === 'night' ? '#ffcf70' : '#fff4e0'; c.fillRect(160, 390, 50, 60); c.fillRect(720, 400, 50, 56);
      c.fillStyle = kind === 'night' ? '#060a14' : '#2e5a2a'; c.beginPath(); c.ellipse(520, 420, 120, 150, 0, 0, 2 * PI); c.fill(); });
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: card('night'), fog: false }));
    bd.position.set(7.2, 3.2, -9); g.add(bd); bd.userData = { night: bd.material.map, dawn: card('dawn'), eve: card('eve'), day: card('day') }; BACKDROP = bd;
    // the black floor: one Reflector over the hall and both rooms (only drawn on night frames of this act)
    WATER = makeWater({ center: v3(org.x + 8, 0, org.z), w: 38, d: 12, foam: 0, y: WY, name: 'a3_floor' });
    WATER.material.uniforms.uDistort.value = 0.03;
    return g;
  }

  return { lines: [L0, L1], shots, sub, events };
}
