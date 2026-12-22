// "Mia's Guards" (s8) - ACT 3: lines 28-41 (out of stuff halfway, the last shoe sinking, "THROW THEM!", duck / bunny / frog one
// jump ahead, the bear lands short, the biggest jump, her bed, the twist: a path, one jump apart; no crossed fingers).
// Contract (docs/ENGINE.md + docs/ENGINE_R8.md): export default (E) => ({ lines: [28, 41], shots, sub, events(H) }).
// r8 CUT: docs/shotlist_r8.md S34-S47 (14 shots, fov 85 from sets.js CAM, eased word-timed beats from E.B, bounded wander drift,
// dolly crashes with snap pull-outs, the one shake on "crashed", the 7.8 s ending push with no fade). The camera keys are the ones
// of web/test/sl_r8.js; the staging below follows the shot list's "Required restaging" for act 3:
//   * line 35: Daniel HOLDS on the sinking bear (Land spot 13.0), crouched, until "Not", then leaps over S42's lens onto her bed;
//   * lines 39-41 are one continuous shot (cont): the morning stumble (walls kept), the evening line-up side by side facing the
//     lens (4.7 / 6.5), the pinky at 7.75 / 9.05 with his open hand behind his back; each staging switch happens inside a move;
//   * NO 2D overlay, counter, card, floor diagram (spot outlines, dotted arcs), ghost Daniel, painted moon patch or sparkles.
//     The twist reads from the guards themselves: their even spacing seen low, then from above (S46), then in the ending push.
//     Real water ripples round a landing / sinking thing stay (normal blending, no glow).
//  28 Behind me, everything sank. Halfway there, I ran out of stuff.   29 My last shoe started sinking. One second. Two.
//  30 "MIA! THE GUARDS! THROW THEM!"   31 She threw the duck. It landed right in front of me. Jump.
//  32 Bunny. Jump. Frog. Jump. Each one, exactly one jump ahead.     33 Last, the big bear. Too heavy. It landed short.
//  34 Her bed was two jumps away. The bear was already sinking.       35 Biggest jump of my life. I trip over everything. Not tonight.
//  36 I crashed onto her bed.   37 Mia hugged me. "They're not guards, Danny. They're a path. So you can come when I scream."
//  38 A guard every two steps. Exactly one jump apart.                39 Every morning, I'd been tripping over a path.
//  40 Now we line up the guards together. And I promised her again.   41 No crossed fingers.
//
// EVERY TIME HERE IS WORD- OR LINE-RELATIVE (the voice is a Piper placeholder): sub-shot `at: 'word'`, beats on words, and every
// motion key (the throws, the jumps, the sinking) is computed at boot from build/timing.json words (W(i, 'word')); no seconds typed.
// Acting: poses spring with E.act-like weights (sAbs(.., 3.25, 0.7)); at most one face swap per shot, on its keyword; no talk flaps.
//
// WHAT THIS ACT READS FROM sets.js: FRAMES.UP (gd_upstairs: hall x 0..16 along +X, Daniel's room x < 0, Mia's x > 16), its nodes
//   HallWallR_0/1/2, HallCeiling / DanCeiling / MiaCeiling (hidden for the S46 top-down only), SET.MAP empties Spot_1..9, Throw_*,
//   Land_*; the looks moonhall / dark / sunrise / evening (LOOKS); the GLBs gd_plush_<animal>, gd_pillow, gd_backpack_float, gd_sneaker.
//   FALLBACK (no FRAMES.UP): a stand-in upstairs at FRAMES.A3UP with the same layout and node names, drawn only on lines 28-41.
// WHAT THIS ACT ADDS (gated, lines 28-41 only): the 12 guards, Daniel's pillow / backpack / two sneakers, the floating / dipping /
//   sinking of each (ripples), the throws (ballistic, word-timed), Daniel's jumps (no hands / finger geometry: line 41 is his face and open hands).
// SOUND: cues.js owns it; the props carry the names it looks for. The sub thumps / riser come from the engine's cut list.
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
    const sp = build(inner) || {}; const p = { name, g, inner, h: sp.h || 0.5, top: sp.top || 0.3, draft: sp.draft ?? 0.1, w: sp.w || 0.5, z0: sp.z0 ?? -0.3, z1: sp.z1 ?? 0.3 };
    return (PROPS[name] = p);
  }
  const glbProp = (gname, inner, s = 1, rc = null) => { const ob = place(gname, v3(0, 0, 0), 0, s, rc, { parent: inner, shadow: true }); let b = new THREE.Box3().setFromObject(ob);
    // centred on the prop's x / z (a GLB pivot at the heel put the sneaker beside his feet, not under them)
    ob.position.x -= (b.min.x + b.max.x) / 2 - inner.getWorldPosition(v3(0, 0, 0)).x; ob.position.z -= (b.min.z + b.max.z) / 2 - inner.getWorldPosition(v3(0, 0, 0)).z; ob.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(ob); return { h: b.max.y - b.min.y, w: Math.max(b.max.x - b.min.x, b.max.z - b.min.z), z0: b.min.z, z1: b.max.z }; };
  for (const a of ['duck', 'bunny', 'frog', 'bear', ...Object.keys(SIMPLE)]) prop(a, inner => {
    if (G['gd_plush_' + a]) { const m = glbProp('gd_plush_' + a, inner, a === 'bear' ? 1.3 : 1); return { h: m.h, top: m.h * (a === 'bear' ? 0.6 : 0.72), draft: m.h * 0.2, w: m.w, z0: m.z0, z1: m.z1 }; }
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
    if (G.gd_sneaker) { const m = glbProp('gd_sneaker', inner, 1.6); return { h: m.h, top: m.h * 0.5, draft: 0.06, w: m.w }; }
    if (G.shoe) { const m = glbProp('shoe', inner, 1.5, { ShoeUpper: 0xc8202a, ShoeAccent: 0xffffff, Lace: 0xffffff, ShoeLining: 0x801018 }); return { h: m.h, top: m.h * 0.85, draft: 0.06, w: m.w }; }
    const b = mesh(new RoundedBoxGeometry(0.3, 0.28, 0.75, 3, 0.08), felt(0xc8202a), inner); b.position.y = 0.14; return { h: 0.3, top: 0.28, draft: 0.06, w: 0.75 };
  });
  if (G.ho_slippers) prop('slippers', inner => { const m = glbProp('ho_slippers', inner); return { h: m.h, top: m.h, draft: 0.06, w: m.w }; });

  // ---------------------------------------------------------------------------------------------------------------------
  // the story of every prop, as a pure function of the absolute time T
  // ---------------------------------------------------------------------------------------------------------------------
  const DAN36Z = 0.1;   // he lands on the middle of her bed
  // the pile on Mia's bed (all 12 there from 14; the duck, bunny, frog and bear are on top and leave one by one)
  const PILE = { duck: [17.55, 0.25, 0.5], bunny: [17.75, -0.55, 0.9], frog: [17.4, 0.75, -0.4], bear: [18.5, 0.0, PI], elephant: [17.9, 0.95, 0.4],
    penguin: [18.0, -0.95, -0.6], lion: [18.9, 0.85, 2.6], unicorn: [19.0, -0.85, -2.4], puppy: [19.5, 0.55, 2.0], cat: [19.4, -0.45, -2.9], turtle: [18.3, 0.6, 1.2], owl: [19.8, -0.15, 3.0] };
  // Daniel's own stuff on the water (thrown in 25): pillow 1.2, backpack 3.0, shoe 4.8, shoe 6.6
  const SHOE_Z = 0.22;   // under Daniel's right leg (z 0 .. +0.4)
  const ITEM = { pillow: THROW.pillow, pack: THROW.pack, shoe1: THROW.shoe1, shoe2: THROW.shoe2 };
  // the jumps (absolute times from the words), each from one floater to the next; the last one onto her bed
  const J = [];
  const jump = (t0, d, from, to, x0, x1, h) => J.push({ t0, t1: t0 + d, from, to, x0, x1, h });
  const J_DUCK = W(31, 'jump') - 0.06, J_BUNNY = W(32, 'jump', 0) - 0.06, J_FROG = W(32, 'jump', 1) - 0.06, J_BEAR = W(34, 'bed') - 0.04, J_BIG = W(35, 'not') - 0.04, T_CRASH = W(36, 'crashed');   // r8: he holds on the sinking bear until "Not", then leaps
  jump(J_DUCK, 0.42, 'shoe2', 'duck', ITEM.shoe2, LAND.duck, 0.55);
  jump(J_BUNNY, 0.4, 'duck', 'bunny', LAND.duck, LAND.bunny, 0.55);
  jump(J_FROG, 0.34, 'bunny', 'frog', LAND.bunny, LAND.frog, 0.5);
  jump(J_BEAR, 0.3, 'frog', 'bear', LAND.frog, LAND.bear, 0.3);
  jump(J_BIG, T_CRASH - J_BIG, 'bear', 'BED', LAND.bear, 17.7, 1.25);            // "Not tonight" -> "crashed" (0.9 s, over S42's lens)
  const landT = to => { const j = J.find(o => o.to === to); return j ? j.t1 : 1e9; };
  const leaveT = from => { const j = J.find(o => o.from === from); return j ? j.t0 : 1e9; };
  // Mia's throws: [prop, grab time, release, landing]; she holds each from the grab to the release
  const TH = {
    duck: { grab: W(30, 'throw') + 0.12, rel: W(31, 'threw') - 0.02, land: W(31, 'landed') },
    bunny: { grab: W(31, 'jump') - 0.5, rel: W(32, 'bunny') - 0.62, land: W(32, 'bunny') },
    frog: { grab: W(32, 'bunny') - 0.45, rel: W(32, 'frog') - 0.58, land: W(32, 'frog') },
    bear: { grab: LS(33) + 0.05, rel: W(33, 'too') + 0.12, land: W(33, 'landed') },
  };
  // sinking: [start, duration]: everything sinks about three seconds after it is stood on (the rule, line 4); r8: the duck and the
  // bunny go under only after he leaves them, so the even spacing still reads on "Each one, exactly one jump ahead"
  const SINK = {
    pillow: [LS(28) + 0.05, 0.9], pack: [W(28, 'me') - 0.05, 0.9], shoe1: [W(28, 'everything'), 0.9],
    shoe2: [W(29, 'started'), W(31, 'jump') + 0.45 - W(29, 'started')],
    duck: [leaveT('duck') + 0.3, 2.6], bunny: [leaveT('bunny') + 0.3, 2.6], frog: [leaveT('frog') + 0.3, 2.6], bear: [landT('bear') + 0.1, J_BIG + 1.1 - landT('bear') - 0.1],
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
    if (p.name === 'bear') { const a = landT('bear') + 0.1; return 0.55 * ease(sg(T, a, J_BIG)) + 0.45 * ease(sg(T, J_BIG + 0.05, J_BIG + 1.1)); }   // half under while he holds on it, gone after the leap
    const s = SINK[p.name]; if (!s) return 0; return ease(sg(T, s[0], s[0] + s[1]));
  }
  function placeFloater(p, x, z, T, ry) {
    const k = sinkK(p, T); if (k >= 1) { p.g.visible = false; return; }
    floatAt(p, x, z, T, ry, k); p.g.position.y -= (p.h + 0.1) * k * k * 0.9 + k * 0.1 * p.h; p.g.rotation.z += 0.35 * k; p.g.rotation.x += 0.2 * k;
    p.g.visible = true;
  }
  // the bear lands and floats on its back, belly up (its front is -Z): its depth becomes its height
  function lieBack(p) { p.inner.rotation.set(PI / 2, 0, 0); p.inner.position.set(0, p.z1 - 0.18 * (p.z1 - p.z0), -p.h / 2); }   // (its height runs along +z once on its back: centred on the float spot)
  const lying = (name, T) => name === 'bear' && T >= TH.bear.land;
  const topOf = (p, T) => (lying(p.name, T) ? 0.82 * (p.z1 - p.z0) : p.top);
  const topY = (name, T) => { const p = PROPS[name]; if (!p) return WY; if (!p.g.visible) return WY - 0.3; return Math.max(WY - 0.25, p.g.position.y - O.y + topOf(p, T)); };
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
    for (const [n, x] of Object.entries(ITEM)) placeFloater(PROPS[n], x, n === 'pillow' ? 0.1 : n === 'pack' ? -0.15 : n === 'shoe1' ? 0.12 : SHOE_Z, T, n === 'pack' ? 0.3 : n === 'pillow' ? 0.1 : PI / 2 + (n === 'shoe1' ? 0.3 : -0.06));   // the last sneaker sits under his right foot (he balances on it, the left foot lifted)
    // the pile on her bed (the three room animals and the five path ones stay; the four heroes leave in turn)
    for (const [n, [x, z, ry]] of Object.entries(PILE)) {
      const p = PROPS[n]; if (!p) continue;
      const th = TH[n];
      const bounce = 0.18 * Math.max(0, Math.sin(PI * sg(T, T_CRASH, T_CRASH + 0.45))) * (1 + hash(x, z));
      if (!th || T < th.grab) { const [cx, cz, gone] = clearSpot(x, z, T, i); if (gone) { p.g.visible = false; continue; } p.g.position.copy(U(cx, DUVET - 0.005 + bounce, cz)); /* (FIX_NOTES: plush bases at 1.02-1.04 on the new duvet) */ p.g.rotation.set(0, ry + (n === 'bear' ? 0 : 0), n === 'turtle' ? 0 : 0.12 * Math.sin(x * 7)); p.inner.rotation.set(0, 0, 0); p.g.visible = true; continue; }
      if (T < th.rel) { p.g.position.copy(heldPos(T, n)).add(v3(0, -0.1, 0)); p.g.rotation.set(0, FACE_NX + PI, 0); p.inner.rotation.set(0, 0, 0); p.g.visible = true; continue; }
      if (T < th.land) {   // ballistic: from her hands to its landing spot, tumbling
        const u = (T - th.rel) / (th.land - th.rel), a = heldPos(th.rel, n), b = U(LAND[n], WY - p.draft, n === 'bear' ? 0.08 : 0.03 * (n.length % 3 - 1));
        const hgt = n === 'bear' ? 0.7 : 1.5;
        p.g.position.lerpVectors(a, b, u); p.g.position.y += 4 * hgt * u * (1 - u);
        p.g.rotation.set(0, FACE_NX + PI, 0); p.inner.rotation.set(-u * (n === 'bear' ? 2.6 : 6.6), 0, u * 1.3); p.g.visible = true; continue;
      }
      p.inner.rotation.set(0, 0, 0); p.inner.position.set(0, 0, 0);
      if (n === 'bear') lieBack(p);
      placeFloater(p, LAND[n], n === 'bear' ? 0.08 : 0.03 * (n.length % 3 - 1), T, n === 'bear' ? 0.2 : FACE_NX + PI + 0.25 * (n.length % 2 ? 1 : -1));   // (the bear on its back lies across the hall, clear of the frog)
      // the landing splash-down: it drops in a little and springs back
      const dl = T - th.land; if (dl >= 0 && dl < 0.6) p.g.position.y -= 0.12 * Math.exp(-5 * dl) * Math.cos(12 * dl) * (n === 'bear' ? 1.8 : 1);
    }
  }
  // the pile makes room: from the crash on, a plush that would sit inside Daniel or Mia on her bed is knocked to the side
  // (line 36: flung there in the crash's first 0.25 s; line 37: already there). Bodies as x / z boxes on the duvet.
  function bodiesOn(i) {
    if (i === 36) return [[17.45, 20.1, DAN36Z - 0.55, DAN36Z + 0.55], [16.4, 17.45, -1.3, -0.3]];
    // hunt2: S45 (k 1): the real kneeling extents (his shins reach x 18.9, arms +-0.8 in z) at S45's shifted spots (the elephant,
    // turtle and lion sat inside his left leg / arm there); a plush with no room beside them is out of shot (hidden) in S45
    if (i === 37 && CUR.k === 1) return [[17.6, 18.95, DAN37.z + S45DZ - 0.8, DAN37.z + S45DZ + 0.8], [16.4, 17.8, MIA37.z + S45MZ - 0.7, MIA37.z + S45MZ + 0.7]];
    if (i === 37) return [[17.75, 19.15, DAN37.z - 0.5, DAN37.z + 0.5], [16.4, 17.7, MIA37.z - 0.5, MIA37.z + 0.5]];
    return [];
  }
  function clearSpot(x, z, T, i) {
    const k = i === 36 ? ease(sg(T, T_CRASH - 0.03, T_CRASH + 0.25)) : i === 37 ? 1 : 0; if (!k) return [x, z];
    let nz = z, nx = x; const r = i === 37 && CUR.k === 1 ? 0.38 : 0.3;
    const BS = bodiesOn(i), inAny = (px, pz) => BS.some(([a0, a1, b0, b1]) => px > a0 - r + 1e-3 && px < a1 + r - 1e-3 && pz > b0 - r + 1e-3 && pz < b1 + r - 1e-3);
    for (const [x0, x1, z0, z1] of BS) {
      if (nx < x0 - r || nx > x1 + r || nz < z0 - r || nz > z1 + r) continue;
      const up = z1 + r, dn = z0 - r;
      // (hunt2: a side spot that lands inside the OTHER body is no room either: S45 pushed the elephant out of Mia into Daniel)
      const cand = [up, dn].filter(v => Math.abs(v) <= 1.05 && !inAny(nx, v)).sort((a, b) => Math.abs(a - nz) - Math.abs(b - nz));
      if (cand.length) nz = cand[0]; else if (i === 37 && CUR.k === 1) return [x, z, true]; else nx = x1 + r + 0.05;   // no room beside: past the body's end (towards the pillow); 37: out of shot (hunt2: pushed past his shins they stacked into each other)
    }
    return [lerp(x, nx, k), lerp(z, nz, k)];
  }
  // the rings: every landing and every going-under, at boot
  for (const [n, x] of Object.entries(ITEM)) { const s = SINK[n]; RINGS.push([x, 0, s[0] + s[1] * 0.8, 0.8]); }
  for (const [n, th] of Object.entries(TH)) { RINGS.push([LAND[n], 0, th.land, n === 'bear' ? 1.6 : 1]); const s = SINK[n]; RINGS.push([LAND[n], 0, s[0] + s[1] * 0.85, 0.7]); }
  for (const j of J) if (j.to !== 'BED') RINGS.push([j.x1, 0, j.t1, 0.6]);
  RINGS.push([ITEM.shoe2, 0, SINK.shoe2[0] + 0.05, 0.6], [ITEM.shoe2, 0, J_DUCK + 0.55, 0.9]);
  const ringM = new THREE.MeshBasicMaterial({ color: 0x9aa6bc, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide, fog: false });   // a plain water ripple (no additive glow)
  const RING_POOL = [...Array(10)].map(() => { const m = mesh(new THREE.RingGeometry(0.9, 1, 48), ringM.clone(), A3, false); m.rotation.x = -PI / 2; m.renderOrder = 6; m.userData.noRefl = true; E.tagged.push(m); return m; });
  function stageRings(T) {
    let k = 0;
    for (const [x, z, t0, s] of RINGS) {
      const dt = T - t0; if (dt < 0 || dt > 2.4 || k >= RING_POOL.length) continue;
      for (const lag of [0, 0.35]) { const d = dt - lag; if (d < 0 || k >= RING_POOL.length) continue;
        const m = RING_POOL[k++], r = 0.15 + 0.62 * d * (0.7 + 0.3 * s); m.position.copy(U(x, WY + 0.012, z)); m.scale.setScalar(r); m.material.opacity = 0.3 * Math.min(1, s) * Math.pow(1 - d / 2.4, 1.6); m.visible = true; }
    }
    for (; k < RING_POOL.length; k++) RING_POOL[k].visible = false;
  }
  // r8: no bubbles (they read as sparkles), no dotted jump arcs, no spot outlines: the twist reads from the guards themselves
  function stageBubbles() {}

  // r8 fix: no cartoon hands / finger geometry anywhere in this act (lines 10 / 41 are told with faces and bodies)

  // a cool light inside the act group (only on while it is drawn): Mia's dark room's moon spill, the faces' soft fill
  const cool = new THREE.PointLight(0xc4d0ee, 0, 12, 1.6); A3.add(cool);   // (FIX_NOTES: less blue)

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
    cool.intensity = 0; cool.distance = 12; cool.decay = 1.6; FILLK = night ? 0.5 : 0;   // r8 looks are lifted: half the old face fill (LOOK_R8)
    // Daniel's bedside lamp stays lit all night: the warm practical through his door (shadowed indoors)
    if (night) { warm.position.copy(U(-3.9, 1.55, -1.75)); warm.intensity = 2.6; warm.distance = 16; }
    if (BACKDROP) BACKDROP.material.map = BACKDROP.userData[night ? 'night' : lookName === 'sunrise' ? 'dawn' : lookName === 'office' || lookName === 'morning' ? 'day' : 'eve'];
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
    // 34-35 (S41): crouched on the sinking bear, a half crouch from "The bear", deeper from "I trip", released on the leap
    const crouch = !j && !big && on === 'bear' && T < J_BIG ? clamp(0.5 * sAbs(T, W(34, 'the') - 0.05, 3.25, 0.7) + 0.5 * sAbs(T, W(35, 'i') - 0.05, 3.25, 0.7)) : 0;
    const ch2 = S(id, pos, ry, { t, face: o.face || 'scared', act: o.act || null, lookAt: o.lookAt, lookW: o.lookW, headX: o.headX, headY: o.headY, calm: true });
    if (!j && T < T_CRASH) { // standing on a floater: balancing, arms low and a little out (never a T-pose), a small sway
      const wob = 0.06 * Math.sin(T * 3.1 + 0.7), lw = o.pose === 'yell' ? 0 : 1;
      if (on === 'shoe2') joint(ch2, 'LegL', -0.45, 0, -0.08, 1);   // one foot in the last sneaker, the other lifted behind
      joint(ch2, 'ArmL', 0.05 + wob, 0, -0.14 - 0.5 * wob, lw); joint(ch2, 'ArmR', 0.05 - wob, 0, 0.14 - 0.5 * wob, lw);   // (hunt2: 0.27 read as a T from the low wide lens)
      // the landing: arms swing down from the jump over 0.25 s
      const jl = J.find(q => q.t1 <= T && T < q.t1 + 0.3); if (jl) { const f = 1 - (T - jl.t1) / 0.3; joint(ch2, 'ArmL', 0.02, 0, -0.16, f * f); joint(ch2, 'ArmR', 0.02, 0, 0.16, f * f); }
    }
    if (o.pose === 'yell') { joint(ch2, 'ArmR', 0.12, 0, 0.1, 1); joint(ch2, 'ArmL', 0.12, 0, -0.1, 1); ch2.g.rotateX(-0.12); }   // hunt2: fists down at his sides, leaning into the yell (the cupped hand was a big hand block at the crash-in lens)
    if (j && !big) { // a jump: take-off (arms back), flight (knees tucked, arms swung up forward), landing (legs straight down, arms forward)
      const k = Math.sin(PI * air), sw = air < 0.15 ? -0.4 * (air / 0.15) : lerp(-0.4, 2.7, clamp((air - 0.15) / 0.25)) - 2.3 * ease(clamp((air - 0.82) / 0.18));   // hunt2: up over his head, down only at the landing (held forward they were T-stubs at the lens)
      joint(ch2, 'LegL', 0.95 * k, 0, 0, 1); joint(ch2, 'LegR', 0.6 * k, 0, 0, 1);
      joint(ch2, 'ArmL', sw, 0, -0.18, 1); joint(ch2, 'ArmR', sw, 0, 0.18, 1); ch2.g.rotateX(-0.12 * k);
    }
    if (big) { // the leap: a long-jump dive, leaning into it, arms reaching forward for her bed, legs trailing, head up to see it
      const k = Math.sin(PI * clamp(air)), lean = ease(clamp(air / 0.5));
      ch2.g.rotateX(-0.55 * lean - 0.25 * clamp((air - 0.5) / 0.5));
      joint(ch2, 'ArmL', lerp(-0.6, 2.75, ease(clamp(air / 0.3))), 0, -0.18, 1); joint(ch2, 'ArmR', lerp(-0.6, 2.75, ease(clamp(air / 0.3))), 0, 0.18, 1);
      joint(ch2, 'LegL', 0.45 * k, 0, 0, 1); joint(ch2, 'LegR', -0.45 * k, 0, 0, 1); joint(ch2, 'Head', 0.4 * lean, 0, 0, 1);
    }
    if (crouch > 0) { const c = crouch; joint(ch2, 'LegL', 0.32 * c, 0, 0, 1); joint(ch2, 'LegR', -0.32 * c, 0, 0, 1); ch2.g.position.y -= 0.12 * c; ch2.g.rotateX(-0.2 * c);
      joint(ch2, 'ArmL', -1.1 * c, 0, -0.25 * c, 1); joint(ch2, 'ArmR', -1.1 * c, 0, 0.25 * c, 1); }   // the wind-up: split stance, low, leaning in, arms swung back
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
    const ch = S(id, pos, ry, { t: T - LS(CUR.i), face: (hold || throwW > 0.25) && !o.keepFace ? fc('f_c_angry_open', o.face || 'scared') : o.face || 'scared', hold: hold ? 0.55 : 0, reach: o.reach || 0, act, lookAt: o.lookAt, calm: true });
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
  // THE SHOTS: docs/shotlist_r8.md S34-S47 (the camera keys of web/test/sl_r8.js)
  // =====================================================================================================================
  const { B } = E;
  const M = 0.41;   // Mia's head mesh (hm)
  // drift presets (shotlist_r8 §1): the engine drift orbits round L, so far L / long shots take the bounded wander presets
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' }, DR = { v: 0.1, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  // measured on the act's 360x640 clip (work_camera/flow.py): DF gave 0.03-0.09 fw/s on the far-L holds of this act, so those
  // shots get a stronger, mostly pitch / push wander (radial or vertical: it cannot walk the lens through a hall wall)
  const DFP = { v: 0.32, yaw: 0.07, pitch: 0.12, push: 0.3, mode: 'wander' };
  const NIGHTL = () => (LOOKS.moonhall ? 'moonhall' : 'indoor');
  const wS = (T, t0) => sAbs(T, t0, 3.25, 0.7);   // the acting spring (pose in 4-5 frames, then hold)

  // S34 (line 28): low ahead of him, looking back down the hall at his things going under; snap pull-out + crane on "Halfway"
  shots[28] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 7);
    const half = W(28, 'halfway') - 0.05, back = T < half;
    climax(T, i, { d: { face: back ? 'scared' : fc('f_c_worried_open', 'worried'), lookAt: back ? U(2.6, 0.4, 0.3) : U(14, 1.2, 0), lookW: back ? 0.9 : 0.6 }, m: { face: fc('f_c_terror', 'scared') } });
    // from "Halfway": he balances on one foot (the other lifted behind), arms out
    const wb = wS(T, half - 0.03), ch = CH[DAN()]; if (ch && wb > 0) { joint(ch, 'LegL', -0.5, 0, -0.1, wb); joint(ch, 'ArmL', 0.1, 0, -0.38, wb); joint(ch, 'ArmR', 0.1, 0, 0.38, wb); }   // a wobble on one foot, arms half out
    finish(T);
  };
  sub[28] = [
    // QA_STORY R8: from (9.7, 0.95, 0.55) his body hid the pillow, backpack and shoe sinking straight behind him, so "everything sank"
    // showed nothing sinking: now low from the +Z side, he is at the right and the line of his things goes under past his left;
    // on "Halfway" the lens moves back up the hall to him alone on the last shoe (the old pull-out's end framing)
    sb({ P: [9.2, 1.95, 1.75], L: [3.6, 0.45, -0.75], drift: { v: 0.15, yaw: 0.05, pitch: 0.06, push: 0.1, mode: 'wander' },
      // style QA (docs/QA_STYLE_R8.md): 1.8 s locked before "Halfway" (0.05 fw/s): a settling crane up over the sinking things
      // from the cut (a push crowded him against the frame edge)
      beats: [B.crane('behind', 9, { dur: 1.7, ease: 'out' }), { at: 'halfway', P: [11.6, 2.1, 0.9], lookTo: [4.6, 1.1, -0.2], dur: 0.7, ease: 'out' }] }),
  ];
  // S35 (line 29): DREAD 5, ground level on the last sneaker sinking under his sock; on "One" up his body to his face for "Two."
  shots[29] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 7);
    climax(T, i, { d: { face: T < W(29, 'two') - 0.05 ? 'scared' : fc('f_c_terror', 'scared'), headX: 0.5 }, mia: false });
    src('shoe2', PROPS.shoe2.g.getWorldPosition(v3(0, 0, 0)));
    cool.position.copy(U(7.6, 1.25, 1.2)); cool.intensity = 0.65;   // the moon spill on the sneaker
    finish(T);
  };
  sub[29] = [
    sb({ P: [8.5, 0.5, 1.15], L: [6.6, 0.75, 0], drift: DR, beats: [{ at: 'one', P: [8.9, 1.05, 1.2], lookTo: [6.6, 1.95, 0], dur: 1.0, ease: 'out' }] }),   // (2 u back: the sneaker under both his feet and his legs read; an ECU made his leg a black slab)
  ];
  // S36 (line 30): CRASH 4, he yells down the hall at her: dolly-in on "THROW", snap pull-out before the cut
  shots[30] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 7);
    climax(T, i, { d: { face: fc('f_c_terror', 'shock'), pose: 'yell', lookAt: U(16, 2, 0), lookW: 0.6 }, m: { face: T < TH.duck.grab - 0.1 ? fc('f_c_gasp', 'shock') : fc('f_c_brave', 'normal') } });
    finish(T);
  };
  sub[30] = [
    sb({ L: [6.6, 1.95, 0], a: 90, e: -6, head: 0.06, drift: D0, dof: true,
      beats: [B.crashIn('throw', 0.26, { lead: -0.08, dur: 0.45 }), B.pullOut('them', 2.8, 12, { lead: 0.32, dur: 0.36 })] }),
  ];
  // S37 (line 31): OTS over Mia as she throws; the lens flies out after the duck to where it lands in front of him; "Jump."
  shots[31] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 12);
    climax(T, i, { d: { face: T > W(31, 'jump') - 0.1 ? fc('f_c_brave', 'normal') : 'scared', lookAt: PROPS.duck.g.position, lookW: 0.7 }, m: { face: fc('f_c_brave', 'normal') } });
    src('mia', CH[MIA()] && CH[MIA()].g.position.clone().add(v3(0, 1.2, 0)));
    finish(T);
  };
  sub[31] = [
    sb({ P: [18.5, 3.4, 0.55], L: [8.4, 1.0, 0], drift: DF,   // (z -0.95: the flight after the duck went through Mia's head; z -1.3: her room wall filled 60 % of the frame; y 2.9, z -0.35 flew through her head at x 16.9)
      beats: [{ at: 'duck', P: [11.6, 1.6, 0.9], dur: 1.0, ease: 'inOut' }, B.push('jump', 0.88, 0.6)] }),   // (DFP's push and a 0.8 push put his legs 1 u from the lens as he lands on the duck)
  ];
  // S38 (line 32): bunny, frog, he hops each one toward the lens; whip to the frog; up on "Each one" to see one guard per jump
  shots[32] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 10);
    climax(T, i, { d: { face: fc('f_c_brave', 'normal'), lookAt: U(14, 0.6, 0), lookW: 0.5 }, m: { face: fc('f_c_brave', 'normal') } });
    finish(T);
  };
  sub[32] = [
    sb({ P: [15.2, 1.0, 0.65], L: [8.4, 1.6, 0], drift: { v: 0.2, yaw: 0.1, pitch: 0.04, push: 0, mode: 'wander' },   // (a push / pitch wander carried the lens out through the ceiling on the rise)
      // style QA (docs/QA_STYLE_R8.md): 1.5 s locked before "frog": a settling crane up from the cut (a push crowded his
      // landing on the frog against the top edge; an orbit either way hugged the wall or lined the frog's throw up on his legs)
      beats: [B.crane('bunny', 10, { dur: 1.5, ease: 'out' }), B.whipTo('frog', [10.2, 1.3, 0], { dur: 0.65 }), { at: 'each', P: [15.2, 3.9, 0.9], lookTo: [8.0, 0.2, -0.2], dur: 0.9, ease: 'out' },
        B.push('ahead', 0.88, 0.9, { lead: -0.3 })] }),   // (ceiling 5.5: the rise stops at 3.9)
  ];
  // S39 (line 33): over Daniel on the frog onto Mia heaving the big bear; whip down with it on "heavy"; it lands short
  shots[33] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 14);
    const ts = W(33, 'short'), gasp = sAbs(T, ts - 0.15, 3.25, 0.7);
    climax(T, i, { d: { face: T > ts - 0.05 ? fc('f_c_terror', 'scared') : 'worried', lookAt: PROPS.bear.g.position, lookW: 0.7 }, m: { face: gasp > 0.3 ? fc('f_c_gasp', 'shock') : fc('f_c_brave', 'normal'), gasp } });
    const m = CH[MIA()]; if (m && T > TH.bear.grab && T < TH.bear.rel) m.g.position.x += 0.06 * Math.sin(T * 9);   // the heave
    cool.position.copy(U(14.4, 2.6, -0.5)); cool.intensity = 1.0;   // the bear's landing spot and her face
    if (T > W(33, 'too') + 0.3) { cool.position.copy(U(13.2, 2.5, -0.9)); cool.intensity = 1.5; }   // QA_STORY R8: the reverse from her end (luma 64): light the bear on the water and his face
    src('mia', m && m.g.position.clone().add(v3(0, 1.0, 0)));
    finish(T);
  };
  sub[33] = [
    sb({ P: [9.6, 2.8, -1.25], L: [16.6, 1.7, 0.4], drift: DF,   // high on his -Z side: the bear's short landing reads past him
      // QA_STORY R8: the whip alone kept the bear's landing spot (x 13) straight behind his back, so "It landed short" showed
      // only a brown corner at his hip: from "Too" the lens flies ahead of the bear along the -Z wall (z -1.5: clear of him) and turns
      // back, so it lands on the water right in front of him, far short of her end of the hall, his terrified face beyond it
      beats: [{ at: 'too', P: [14.8, 2.9, -1.55], lookTo: [12.4, 0.85, 0.2], dur: 0.55, ease: 'inOut' }, B.push('short', 0.88, 0.7)] }),   // (a whip to 13.1, 0.3 filled the frame with black floor)
  ];
  // S40 (line 34 to "The"): behind him onto the bear and her bed, snap pull-out + crane on "two jumps away"
  // S41 (line 34 "The bear..." + line 35 to "Not"): DREAD 6, low and near-still on the sinking bear, him crouched on it;
  //      CRASH 5 on "jump" (Biggest jump), pull-out on "everything"
  shots[34] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 13.5);
    climax(T, i, { d: { face: fc('f_c_terror', 'scared'), lookAt: U(16.5, 1.1, 0), lookW: 0.8 }, m: { face: fc('f_c_worried_open', 'worried'), reach: 0.55 } });
    if (CUR.k === 1) { cool.position.copy(U(13.4, 1.6, 2.0)); cool.intensity = 1.0; }   // the sinking bear must not be a dark lump
    src('bear', PROPS.bear.g.getWorldPosition(v3(0, 0, 0)));
    finish(T);
  };
  sub[34] = [
    sb({ L: [13.0, 2.0, 0], a: -112, e: 18, head: 0.09, drift: D0, beats: [B.pullOut('two', 1.15, 4, { dur: 0.7 })] }),   // (1.65 / 20 put the lens at y 5.2 by the pendant lamp and Daniel at 4 %)
    sb({ at: 'the', P: [15.3, 0.6, 1.6], L: [13.3, 1.8, 0], drift: DR, dof: true }),   // low on the bear (in the bottom of the frame), him wound up on it
  ];
  // S42 (line 35 "Not tonight."): the leap over the lens into her room; Mia ducks in her doorway beyond (riser into S43)
  shots[35] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 15);
    const tn = W(35, 'not');
    climax(T, i, { d: { face: T > tn - 0.1 ? fc('f_c_brave', 'normal') : fc('f_c_terror', 'scared'), lookAt: U(17, 1.2, 0), lookW: 0.7 }, m: { face: fc('f_c_worried_open', 'worried'), duck: 0.3 + 0.7 * sAbs(T, tn + 0.2, 3.25, 0.7), dz: -0.75 * sAbs(T, tn - 0.25, 3.25, 0.7) } });   // she ducks aside (to her S43 spot) out of his leap
    if (CUR.k === 0) { cool.position.copy(U(13.4, 1.6, 2.0)); cool.intensity = 1.0; }
    else { cool.position.copy(U(17.5, 3.4, 1.2)); cool.intensity = 0.9; }
    finish(T);
  };
  sub[35] = [
    { cont: true, beats: [B.crashIn('jump', 0.36, { lead: -0.05, dur: 0.45 }), B.pullOut('everything', 2.2, 14, { dur: 0.5 })] },
    sb({ at: 'not', P: [11.5, 1.5, -1.75], L: [0, 0, 0], trk: [DAN(), [0, 1.2, 0], 1], drift: 0 }),   // (under his path the follow saw only his soles and legs)
  ];
  // S43 (line 36): THE SHAKE on "crashed": side of her bed, a hard cut with a riser and a heavy thump; he comes up dazed
  shots[36] = (u, t, d, i) => {
    const T = E.T; begin(T, i, LOOKS.dark ? 'dark' : 'indoor', 17.5);
    climax(T, i, { d: { face: fc('f_dazed', 'shock'), z: DAN36Z }, m: { face: T > T_CRASH ? 'shock' : fc('f_c_worried_open', 'worried'), dz: -0.75, lookAt: T > T_CRASH ? U(18.4, 1.7, 0.35) : undefined } });
    const m = CH[MIA()]; if (m) m.g.position.y += 0.2 * Math.max(0, Math.sin(PI * sg(T, T_CRASH, T_CRASH + 0.35)));
    cool.position.copy(U(18.0, 4.6, 0.6)); cool.intensity = 1.6; cool.distance = 9; cool.decay = 1.2;   // style QA: 1.0 left the cut frames at luma 64
    hide('SlipperL', 'SlipperR');   // her white slippers stood in the black water 2 u from the lens: a blurred white blob under her bed
    SET.floorLook({ glint: 0 });   // the moon glint in the water by the bed read as a white blob 2 u from the lens
    src('bed', U(17.8, 1.1, 0));
    finish(T);
  };
  sub[36] = [
    sb({ L: [18.4, 1.6, 0.2], a: 0, e: 8, head: 0.07, drift: D0, riser: 0.45, thump: 1.4, shakeAt: 'crashed' }),
  ];
  // S44 (line 37 to the second "They're"): the hug, orbit + crane to the OTS over Daniel onto Mia on "They're not guards"
  // S45: THE TWIST, through her doorway onto Daniel; CRASH 6 on "path"; pull-out on "come"
  const DAN37 = v3(18.1, DUVET, 0.1), MIA37 = v3(17.3, DUVET, 0.1), S45DZ = 0.25, S45MZ = -0.78;   // the hug: face to face on one axis, so the arms pass beside the other's body
  shots[37] = (u, t, d, i) => {
    const T = E.T, k = CUR.k; begin(T, i, LOOKS.dark ? 'dark' : 'indoor', 17.6);
    const dId = DAN(), mId = MIA();
    const hug = k === 0 ? sAbs(T, LS(37) + 0.05, 3.25, 0.7) * (1 - sAbs(T, W(37, "they're") - 0.1, 3.25, 0.7) * 0.6) : 0;
    const dFace = k === 0 ? (T > W(37, 'hugged') ? 'happy' : 'shock') : (T > W(37, 'scream') - 0.05 ? 'happy' : 'shock');
    // S45 (k 1) is a hard cut: she sits a little to the -Z side, so the lens through her doorway passes her shoulder (not through her)
    const dz = k === 1 ? S45DZ : 0, mz = k === 1 ? S45MZ : 0;   // 
    const dc = S(dId, U(DAN37.x, DAN37.y, DAN37.z + dz), FACE_NX + (k === 1 ? 0.12 : 0), { t, calm: true, face: dFace, lookAt: U(MIA37.x, MIA37.y + 1.15, MIA37.z + mz), lookW: 0.8 });
    kneel(dc, DUVET);
    // the hug: his arms high, over her shoulders beside her head; hers low, round his middle (they pass beside each other's body)
    if (hug) { joint(dc, 'ArmL', 1.75, 0, -0.3, hug); joint(dc, 'ArmR', 1.75, 0, 0.3, hug); }   // (hunt2: splayed 0.3 so they pass round her hair, not into it)
    else if (k === 1) { joint(dc, 'ArmL', 0.25, 0, -0.12, 1); joint(dc, 'ArmR', 0.25, 0, 0.12, 1); }
    const mFace = k === 0 ? (T > W(37, "they're") - 0.05 ? fc('f_c_talk_open', 'talk') : fc('f_c_tears', 'sad')) : (T > W(37, 'path') - 0.05 ? fc('f_c_cry_smile', 'happy') : fc('f_c_talk_open', 'talk'));
    const mc = S(mId, U(MIA37.x, MIA37.y, MIA37.z + mz), FACE_PX - (k === 1 ? 0.25 : 0), { t, calm: true, face: mFace, lookAt: dc.g.position.clone().add(v3(0, 1.6, 0)), lookW: 0.8 });
    kneel(mc, DUVET);
    if (k === 0) { joint(mc, 'ArmL', 1.3, 0, -0.3, hug); joint(mc, 'ArmR', 1.3, 0, 0.3, hug); mc.g.position.x += 0.08 * hug; }
    else { joint(mc, 'ArmL', 0.05, 0, -0.06, 1); joint(mc, 'ArmR', 0.05, 0, 0.06, 1); }   // (hunt2: forward 0.35 her arm was a big yellow block in the S45 pull-out foreground)
    hide('SlipperL', 'SlipperR');
    if (k === 1) { cool.position.copy(U(16.9, 2.6, 0.35)); cool.intensity = 3.2; cool.distance = 6; cool.decay = 1; } else { cool.position.copy(U(15.0, 3.0, 1.0)); cool.intensity = 1.0; }   // (k 1: the crash CU on his face read at luma 62)
    finish(T);
  };
  sub[37] = [
    sb({ L: [17.8, 2.0, 0.05], a: -30, e: 4, head: 0.09, hm: M, drift: { ...D0, v: 0.35 }, beats: [B.crane("they're", 20, { dur: 0.9 }), B.push('danny', 0.85, 0.8)] }),   // crane up over the hug as she speaks (an orbit of 42-62 to the OTS put his head over her face on "guards, Danny")
    sb({ at: "they're#1", P: [13.9, 1.95, 0.3], L: [18.1, 2.2, 0.25], drift: DF, dof: true,
      beats: [B.crashIn('path', 0.24, { lead: -0.06, dur: 0.48 }), B.pullOut('come', 3.0, 20, { dur: 0.55 })] }),   // (2.0 / 18 ended 0.6 u behind her, her shoulder a yellow block in the lens)
  ];
  // S46 (line 38): the night hall from his bed foot, a guard floating on every spot, nobody in shot; the lens hops one jump per
  // beat down the line, then rises on "Exactly" to the top-down: the even spacing from door to door IS the twist
  const PATH9 = ['duck', 'frog', 'bunny', 'bear', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy'];
  function layPath(T, names, floating) {
    names.forEach((n, k) => { const p = PROPS[n]; if (!p) return;
      if (floating) floatAt(p, SPOT[k], 0, T, FACE_NX + PI + (k % 2 ? 0.2 : -0.2));
      else { p.g.position.copy(U(SPOT[k], 0, 0)); p.g.rotation.set(0, FACE_NX + PI + (k % 2 ? 0.15 : -0.15), 0); }
      p.inner.rotation.set(0, 0, 0); p.g.visible = true; });
  }
  shots[38] = (u, t, d, i) => {
    const T = E.T; begin(T, i, NIGHTL(), 8);
    for (const p of Object.values(PROPS)) p.g.visible = false;
    layPath(T, PATH9, true);
    cool.position.copy(U(8, 4.8, 0)); cool.intensity = 2.8; cool.distance = 16; cool.decay = 1.2;   // the guards must read from above
    if (T > W(38, 'exactly') + 0.28) hide('HallCeiling', 'DanCeiling', 'MiaCeiling');   // QA_STORY R8: from just before the rising lens nears the ceiling and its pendant lamp (hidden later, the lens went through both); the low hops showed night sky over the hall walls
    if (SET.danDoor && SET.danDoor.isObject3D) SET.danDoor.rotation.y = -PI / 2 - 0.72;   // hunt2: the open leaf was a black slab filling 30 % of the first hop
    finish(T);
  };
  const HOP = k => ({ at: 0.12 + 0.5 * k, move: [1.8, 0, 0], dur: 0.46, ease: 'inOut' });
  sub[38] = [
    sb({ tag: 'b', P: [-0.2, 2.75, 0.55], L: [9.0, 0.35, 0], drift: DF,   // (y 2.0: the 4th hop went through the floating bear's head)
      beats: [HOP(0), HOP(1), HOP(2), HOP(3), { at: 'exactly', P: [6.1, 10.6, 0], lookTo: [8.3, 0, 0], dur: 1.0, ease: 'inOut' }] }),   // QA_STORY R8: from 13.5 up the guards were specks and the garden filled the sides; 10.6 still fits door to door (keep the x tilt: straight down flips the frame)
  ];
  // S47 ENDING (lines 39-41, one 7.8 s shot, no fade): a low profile from the -Z wall as he crosses the frame in the remembered
  // mornings, stumbling over a guard every two steps (the walls stay in); on "Now" (inside the move) the evening: the two of them
  // kneel side by side facing the lens, setting guards down, the line receding behind them; on "No" (inside the move) they kneel
  // facing each other further down the line, pinkies linked, his open hand behind his back; the push runs past his open hand down
  // the evenly spaced guards to Mia and ends on the last frame.
  const LINE40 = ['slippers', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy', 'cat', 'turtle', 'owl'];
  const T40 = () => W(40, 'now') + 0.3, T41 = () => W(41, 'no') + 0.15;   // staging switches, mid-move
  function stage39(T, i) {
    begin(T, i, LOOKS.sunrise ? 'sunrise' : 'office', 4, false);
    for (const p of Object.values(PROPS)) p.g.visible = false;
    layPath(T, PATH9, false);
    if (SET.danDoorOpen) SET.danDoorOpen(0.08);   // his open door leaf would be a black slab beside the lens
    const x0 = 0.6, x1 = 5.2, uu = clamp((T - LS(39)) / (LE(39) - LS(39))), x = lerp(x0, x1, uu), tl = T - LS(39);
    const ch = S(DAN(), U(x, 0.08, 0.95), FACE_PX, { t: tl, face: 'worried', walk: tl * 9, dist: (x1 - x0) * uu, amp: 0.75, calm: true });   // (z 0.95: his feet pass beside the guards, never through them)
    // a stumble at each guard he passes: a lurch forward, arms thrown out in front, and the guard he caught rocks
    for (let q = 0; q < 3; q++) { const sx = SPOT[q], tr = Math.exp(-((x - sx - 0.15) ** 2) / 0.06);
      ch.g.rotateX(-0.2 * tr); joint(ch, 'ArmL', 1.0 * tr, 0, -0.25 * tr, tr); joint(ch, 'ArmR', 1.0 * tr, 0, 0.25 * tr, tr);
      const p = PROPS[PATH9[q]], dt = x - sx; if (p && dt > -0.1) p.g.rotation.x += 0.22 * Math.exp(-dt * 2.5) * Math.sin(dt * 9) * (dt < 1.4 ? 1 : 0); }
  }
  // sets.js's additive window shaft (renderOrder 6, vertex colours) is a hard pale wedge across these low evening lenses
  let SHAFT = null;
  const noShaft = () => { if (SHAFT === null) SHAFT = world.children.find(o => o.isMesh && o.renderOrder === 6 && o.material && o.material.blending === THREE.AdditiveBlending && o.geometry.attributes.color) || false; if (SHAFT) hide(SHAFT); };
  function stage40(T, i) {
    begin(T, i, LOOKS.evening ? 'evening' : 'office', 6, false); noShaft();
    for (const p of Object.values(PROPS)) p.g.visible = false;
    const tl = T - LS(40);
    LINE40.forEach((n, q) => { if (q < 4) return; const p = PROPS[n]; if (!p) return; p.g.position.copy(U(SPOT[q], 0, 0)); p.g.rotation.set(0, FACE_NX + PI + (q % 2 ? 0.15 : -0.15), 0); p.g.visible = true; });
    // Daniel at (4.7, 0.75) sets the penguin down on Spot 3 at his right on "guards"; Mia at (6.5, -0.75) the lion on Spot 4 on "together"
    const down = wS(T, W(40, 'guards') - 0.1), dm = wS(T, W(40, 'together') - 0.1), prom = wS(T, W(40, 'promised') - 0.1);
    const dc = S('dan', U(4.7, 0, 0.75), FACE_NX - 0.15 * (1 - prom), { t: tl, calm: true, face: 'happy', lookAt: prom > 0.5 ? U(6.5, 1.25, -0.75) : U(SPOT[2], 0.2, 0), lookW: 0.6 });
    kneel(dc, 0); joint(dc, 'ArmR', 1.1 - 0.5 * down, 0, 0.35, 1 - prom * 0.8); joint(dc, 'ArmL', 0.6, 0, 0, 1 - prom);
    const pp = PROPS.penguin; if (pp) { pp.g.position.copy(U(lerp(4.35, SPOT[2], down), lerp(0.75, 0, down), lerp(0.35, 0, down))); pp.g.rotation.set(0, FACE_NX + PI, 0); pp.g.visible = true; }
    const mc = S('mia', U(6.5, 0, -0.75), FACE_NX + 0.15, { t: tl, calm: true, face: T > W(40, 'again') - 0.05 ? 'happy' : 'normal', lookAt: prom > 0.5 ? dc.g.position.clone().add(v3(0, 1.4, 0)) : U(SPOT[3], 0.2, 0), lookW: 0.6 });
    kneel(mc, 0); joint(mc, 'ArmL', 1.1 - 0.5 * dm, 0, -0.35, 1);
    const lp = PROPS.lion; if (lp) { lp.g.position.copy(U(lerp(6.15, SPOT[3], dm), lerp(0.7, 0, dm), lerp(-0.35, 0, dm))); lp.g.rotation.set(0, FACE_NX + PI, 0); lp.g.visible = true; }
  }
  function stage41(T, i) {
    begin(T, i, LOOKS.evening ? 'evening' : 'office', 8, false); noShaft();
    for (const p of Object.values(PROPS)) p.g.visible = false;
    const tl = T - LS(41);
    LINE40.forEach((n, q) => { const p = PROPS[n]; if (!p) return; p.g.position.copy(U(SPOT[q], 0, 0)); p.g.rotation.set(0, FACE_NX + PI + (q % 2 ? 0.15 : -0.15), 0); p.g.visible = true; });
    // no hands, no fingers: he kneels facing the lens, open hands at his sides, an honest smile; Mia beyond him on the other side of the line
    const dc = S('dan', U(7.0, 0, 0.55), FACE_NX + 0.3, { t: tl, calm: true, face: 'happy', lookAt: camera.position.clone(), lookW: 0.35 });
    kneel(dc, 0); joint(dc, 'ArmL', 0.06, 0, -0.12, 1); joint(dc, 'ArmR', 0.06, 0, 0.12, 1);   // (hunt2: 0.3 forward read as two stubs out at the lens)
    const mc = S('mia', U(8.9, 0, -0.62), FACE_NX - 0.2, { t: tl, calm: true, face: 'happy', lookAt: dc.g.position.clone().add(v3(0, 1.3, 0)), lookW: 0.7 });
    kneel(mc, 0); joint(mc, 'ArmL', 0.45, 0, -0.1, 1); joint(mc, 'ArmR', 0.45, 0, 0.1, 1);
    CUR.fill = 0.4;   // a soft key from the lens side on his back and open hand
  }
  shots[39] = (u, t, d, i) => { stage39(E.T, i); finish(E.T); };
  shots[40] = (u, t, d, i) => { const T = E.T; if (T < T40()) stage39(Math.min(T, LE(39) - 0.01), i); else stage40(T, i); finish(T); };
  shots[41] = (u, t, d, i) => { const T = E.T; if (T < T41()) stage40(T, i); else stage41(T, i); finish(T); };
  sub[39] = [
    sb({ P: [3.4, 0.75, -1.4], L: [1.8, 1.45, 0.3], drift: { v: 0.22, yaw: 0.06, pitch: 0.12, push: 0.15, mode: 'wander' },   // (z -1.75 + the wander's push drifted the lens to z -2.4, inside the -Z wall, before "Now")
      beats: [{ at: "i'd", lead: -0.4, lookTo: [4.4, 1.5, 0.3], dur: 1.5, ease: 'inOut' }] }),   // pan with him past the second and third guard
  ];
  sub[40] = [{ cont: true, beats: [{ at: 'now', P: [2.2, 1.45, -0.2], lookTo: [5.8, 0.9, 0.05], dur: 0.8, ease: 'out' }, B.push('and', 0.85, 1.0, { ease: 'inOut' })] }];
  sub[41] = [{ cont: true, beats: [{ at: 'no', lead: -0.12, P: [3.9, 1.3, 0.05], lookTo: [7.3, 1.35, 0.35], dur: 0.7, ease: 'inOut' }, B.push('fingers', 0.88, 1.3, { ease: 'in' })] }];   // (no hand close-up: his face and open hands, Mia beyond, the line of guards)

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

  return { lines: [L0, L1], shots, sub, events, sfxcaps: [{ at: [31, 'jump', 0.08], dur: 0.5, text: 'SQUEAK' }] };
}
