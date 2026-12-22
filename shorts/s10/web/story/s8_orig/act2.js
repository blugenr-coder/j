// "Mia's Guards" (s8) - ACT 2: lines 14-27 (the duck faceplant, every guard thrown on her bed, "No! They have to stay in the
// hall!", sunset, 11:00 the nightlight dies, "DANNY!", his bed by the door, the moonlit black hall, the bed edge, "MIA, STOP!",
// Mom and Dad stuck downstairs, the guards all on her bed, his own stuff out the door, the jumps, Mia freezes).
// Contract: export default (E) => ({ lines: [14, 27], shots, sub, events(H) })   (docs/ENGINE.md; the cut is docs/shotlist.md)
//  14 One evening, her duck sent me flat on my face. I threw every guard onto her bed.   15 Mia screamed, "No! They have to stay in the hall!"
//  16 The sun went down. I was on my bed. She was on hers.   17 At eleven, her nightlight died.   18 "DANNY! It's too dark! I'm coming to you!"
//  19 My bed is right by my door. I leaned over and opened it.   20 Moonlight lit the black hall. Mia was crawling to the edge of her bed.
//  21 She couldn't see where her bed ended.   22 I yelled, "MIA, STOP!" She was screaming too loud to hear.
//  23 Mom and Dad were stuck downstairs. It was me or nobody.   24 And every guard was on her bed, where I'd thrown them.
//  25 I threw my own stuff out the door. Pillow. Backpack. Two shoes.   26 I jumped. Pillow. Backpack. Shoe. Shoe.   27 Mia saw me coming. She stopped screaming and froze.
//
// THE CAMERA (r8, docs/shotlist_r8.md S17-S33, refs/r8/STYLE_REF8.md): the project lens (fov 85), wide most of the time (head
// ~6-9 %), three dolly crash-ins ("No!", "DANNY!", "STOP!") each left by a snap pull-out, eased beats keyed on words, always-on
// bounded drift, two short dissolves inside moves (S24, S29), near-still dread beats (S21, S24, S33). No 2D cards, counters,
// floor diagrams or sparkles: only in-world props (the water ripples under a landing thing stay). Every cut and beat is a WORD.
//
// WORLD CONTRACT (every piece has a fallback, so a frame never breaks while sets.js / the models are being built):
//   FRAMES.UP (gd_upstairs: hall x 0..16 along +X, DR x -11..0, MR x 16..27)  -> else FRAMES.HALL's origin (300, 0, 0)
//   nodes HallWallL_0/1/2, HallWallR_0/1/2, HallCeiling, DanDoor (or SET.danDoor: hinge group; SET.danDoorOpen(k) if given)
//   SET.MAP / nodes Spot_1..9, Throw_Pillow/Pack/Shoe1/Shoe2, MiaBedEdge             -> else the §0.1 numbers
//   LOOKS evening / sunset / moonhall / dark (sets.js)                                 -> else office / indoor + this act's own lights
//   SET.guards { duck, frog, ... } (12 plush groups) | G.gd_plush_<n>                  -> else code plushies (A2_guard_<n>)
//   G.gd_pillow, G.gd_backpack_float, G.gd_sneaker | G.shoe (x1.5, red)                -> else code props
//   nodes MinuteHand / HourHand (gd_alarm_clock), SET.nightlight(k) | node NightGlow   -> else a code clock / nightlight
//   SET.ring(x, z, t0, k) / SET.float(o, t) (the black floor's shader rings / bob)     -> else sprite rings + this act's bob
//   pajama characters CH.danPJ / dan_pj / danpj, CH.miaPJ / mia_pj / miapj (16-27)      -> else dan / mia
//   faces f_dazed (ASSETS 5.12)                                                        -> else shock (never a blank face)
// If gd_upstairs is not in the world yet (no HallWallL_1), this act builds a PROXY of the §0.1 map (walls in the named segments,
// both doorways, both beds, the hall window, the black floor as one Reflector over the hall), visible only in lines 14-27, and
// hides the placeholder room at FRAMES.HALL in those frames. The proxy goes away by itself once the real set is loaded.
// Sound: cues.js owns it (object cues gated on its own dry run); this act publishes its props as E.SET handles for it (§9).

import * as SETS from './sets.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// GLBs this act places itself when sets.js does not list them (only files that exist in assets/), act3's pattern. The real
// gd_upstairs / gd_living_room shells are used for this act's own stand-in frames A2UP / A2LIV until sets.js places them.
const HAVE2 = new Set(SETS.ASSETS || []);
const REAL_UP2 = HAVE2.has('gd_upstairs'), REAL_LIV2 = HAVE2.has('gd_living_room');
const PRE2 = {};
{
  const want = ['gd_pillow', 'gd_backpack_float', 'gd_sneaker', 'gd_alarm_clock', 'gd_nightlight',
    ...['duck', 'bunny', 'frog', 'bear', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy', 'cat', 'turtle', 'owl'].map(a => 'gd_plush_' + a),
    ...(REAL_UP2 ? [] : ['gd_upstairs', 'bed', 'nightstand', 'in_lamp_table', 'door', 'in_wardrobe', 'in_bookshelf_full', 'in_rug', 'in_toy_box', 'in_poster']),
    ...(REAL_LIV2 ? [] : ['gd_living_room', 'gd_couch', 'gd_coffee_table', 'in_lamp_floor'])];
  const ld = new GLTFLoader();
  await Promise.all(want.filter(n => !HAVE2.has(n)).map(async n => { try { PRE2[n] = await ld.loadAsync(`../assets/${n}.glb`); } catch (e) { console.warn('act2: no', n); } }));
}

export default function act2(E) {
  const { THREE, v3, PI, S, look, cam: cam0, CH, SET, wd, snap, spr, pop, clamp, lerp, ease, FRAMES, TRACK, warm, prac, hemi, sun,
    G, world, canvasTex, std, CUR, tagIs, subT, hash, LOOKS, FACES, makeWater, face2, planks, place } = E;
  for (const [n, g] of Object.entries(PRE2)) if (!G[n]) G[n] = g;
  const DEG = 180 / PI, A0 = 14, A1 = 27;
  const ACT = () => CUR.i >= A0 && CUR.i <= A1;

  // ------------------------------------------------------------------------------------------------ frame gating (s7's)
  const gate = (o, f) => { o.userData._t = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._t === E.T && (!f || f()); }, set() {} }); return o; };
  const show = (...os) => { for (const o of os) if (o) o.userData._t = E.T; };
  const hider = o => { if (!o || o.userData._hider) return o; let base = o.visible; o.userData._hider = true; o.userData._hideT = -1;
    Object.defineProperty(o, 'visible', { configurable: true, get() { return base && o.userData._hideT !== E.T; }, set(v) { base = v; } }); return o; };
  const hideNow = (...os) => { for (const o of os) if (o) { hider(o); o.userData._hideT = E.T; } };
  const glight = L => { let v = 0, tt = -1; Object.defineProperty(L, 'intensity', { configurable: true, get: () => (tt === E.T ? v : 0), set: x => { v = x; tt = E.T; } }); return L; };
  const when = (o, f) => { Object.defineProperty(o, 'visible', { configurable: true, get: f, set() {} }); return o; }; // visible while f() (no show() needed)
  const OWN = new THREE.Group(); OWN.name = 'act2_props'; world.add(OWN);

  // ------------------------------------------------------------------------------------------------ 0. the world, by name
  // This act's own frames (never FRAMES.UP itself: act1 / act3 read FRAMES.UP to decide whether the real set is placed).
  // Stand-in upstairs raised 5 u (as act1's) so its windows look down over the town and no grass plane meets its floors.
  const REAL = !!(REAL_UP2 && FRAMES.UP), REAL_LIV = !!(REAL_LIV2 && FRAMES.LIV);
  FRAMES.A2UP = REAL ? FRAMES.UP : v3(258, 5, 380);
  FRAMES.A2LIV = REAL_LIV ? FRAMES.LIV : v3(205, 0.05, 380);
  const O = FRAMES.A2UP, U = (x, y, z) => v3(x, y, z).add(O), Ua = a => U(a[0], a[1], a[2]);
  const PROXY = new THREE.Group(); PROXY.name = 'A2_upstairs'; PROXY.position.copy(O); world.add(PROXY);
  const PROXY_LIV = new THREE.Group(); PROXY_LIV.name = 'A2_living'; PROXY_LIV.position.copy(FRAMES.A2LIV); world.add(PROXY_LIV);
  // a named node of THIS act's upstairs (other acts build stand-ins with the same node names elsewhere): own group first,
  // else (real set) the copy nearest FRAMES.UP
  const byName = n => { const own = PROXY.getObjectByName(n); if (own) return own; if (!REAL) return null;
    let best = null, bd = 60; world.traverse(o => { if (o.name === n) { const d = o.getWorldPosition(v3(0, 0, 0)).distanceTo(O); if (d < bd) { bd = d; best = o; } } }); return best; };
  const local = (n, fb) => { // a named spot in A2UP coordinates (SET.MAP holds world vectors, as in s7; only used with the real set)
    const s = REAL && SET.MAP && SET.MAP[n]; if (s && s.isVector3) return s.clone().sub(O);
    const o = byName(n); if (o) return o.getWorldPosition(v3(0, 0, 0)).sub(O);
    return v3(fb[0], fb[1], fb[2]);
  };
  const SPOT = Array.from({ length: 9 }, (_, k) => local('Spot_' + (k + 1), [1.0 + 1.8 * k, 0, 0]).setY(0));
  const THROW = ['Throw_Pillow', 'Throw_Pack', 'Throw_Shoe1', 'Throw_Shoe2'].map((n, k) => local(n, [[1.2, 3.0, 4.8, 6.6][k], 0, 0]).setY(0));
  const WY = 0.05;                                                       // the black floor's surface (shotlist: Reflector at y 0.05)
  const DUVET = 1.03;                                                    // bed: duvet top (ASSETS 1a)

  // ---------- story looks: the sets' when they exist, else an engine look + this act's own lights ----------
  const FB = { evening: 'office', sunset: 'office', moonhall: 'indoor', dark: 'indoor' };
  const has = n => !!LOOKS[n];
  // the act's own lights (gated: on only in the frame that set them)
  const MOONL = glight(new THREE.SpotLight(0xa8bce8, 0, 34, 0.42, 0.65, 1.0)); world.add(MOONL, MOONL.target);
  const EVEL = glight(new THREE.SpotLight(0xffa060, 0, 40, 0.5, 0.7, 1.0)); world.add(EVEL, EVEL.target);
  const LAMPD = glight(new THREE.PointLight(0xffb070, 0, 9, 1.6)); world.add(LAMPD);          // Daniel's bedside lamp (lit 16-27)
  const NIGHT = glight(new THREE.PointLight(0xffc878, 0, 3.6, 1.6)); world.add(NIGHT);        // Mia's crescent nightlight
  const SPILL = glight(new THREE.SpotLight(0x9fb4e8, 0, 14, 0.5, 0.8, 1.2)); world.add(SPILL, SPILL.target); // moon spill through her door
  const DOORB = glight(new THREE.SpotLight(0xa8bce8, 0, 10, 0.32, 0.6, 1.2)); world.add(DOORB, DOORB.target); // the blade through his door (19b)
  const KEYL = glight(new THREE.SpotLight(0xb8c8f0, 0, 16, 0.45, 0.7, 1.0)); world.add(KEYL, KEYL.target); // a soft moon key on the subject
  for (const L of [MOONL, EVEL, SPILL, DOORB, KEYL]) L.castShadow = false;
  const key = (p, t, k = 20) => { KEYL.position.copy(Ua(p)); KEYL.target.position.copy(Ua(t)); KEYL.intensity = k; };
  let STORY = '';
  function lookAs(n, focus) {
    STORY = n;
    look(has(n) ? n : FB[n], focus);
    if (has(n)) return;
    // fallback grade of the story looks on the engine's office / indoor (no shadows from these: SwiftShader)
    if (n === 'evening' || n === 'sunset') {
      hemi.color.set(0xffd2a8); hemi.groundColor.set(0x5a3020); hemi.intensity = n === 'sunset' ? 0.55 : 0.7;
      sun.color.set(0xffa868); sun.intensity = n === 'sunset' ? 1.4 : 1.6; sun.position.copy(U(9.5, 6, -40)); sun.target.position.copy(U(7, 0, 0));
      EVEL.position.copy(U(9.8, 3.6, -7.5)); EVEL.target.position.copy(U(6.0, 0.4, 1.4)); EVEL.intensity = n === 'sunset' ? 70 : 55;
      EVEL.color.set(n === 'sunset' ? 0xff8a48 : 0xffa868);
    } else {
      hemi.color.set(0x6a80bc); hemi.groundColor.set(0x101420); hemi.intensity = n === 'dark' ? 0.45 : 0.62;
      sun.color.set(0x9ab4ff); sun.intensity = 0.35; sun.position.copy(U(6, 40, -30)); sun.target.position.copy(U(7, 0, 0));
      MOONL.position.copy(U(7.4, 7.2, -7.0)); MOONL.target.position.copy(U(7.4, 0, 0.6)); MOONL.intensity = 160; CUR.fill = 0.45;
    }
  }

  // ------------------------------------------------------------------------------------------------ 1. the PROXY set
  const PX = {}; // the set's handles this act drives (walls to hide, the runner, the doors, lamps, the clock, the black floor)
  const box = (parent, size, pos, mat, name, rot) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat); m.position.set(...pos); if (rot) m.rotation.set(...rot);
    m.castShadow = m.receiveShadow = true; if (name) m.name = name; parent.add(m); return m; };
  const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
  if (REAL) findReal(); else if (G.gd_upstairs) buildShell(); else buildProxy();
  buildCommon();
  if (!REAL_LIV) { if (G.gd_living_room) buildLivingShell(); else buildProxyLiving(); }
  when(PROXY, () => ACT()); when(PROXY_LIV, () => ACT());
  function paper(base, ink, kind) {
    return canvasTex(256, 256, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); g.fillStyle = ink;
      if (kind === 'stripe') { for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, w); }
      else for (let y = 16; y < w; y += 48) for (let x = (y / 48 % 2) * 24 + 12; x < w; x += 48) { g.beginPath();
        if (kind === 'star') { for (let k = 0; k < 10; k++) { const a = k * PI / 5 - PI / 2, r = k % 2 ? 4 : 9; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } }
        else { g.moveTo(x, y - 9); g.lineTo(x + 7, y); g.lineTo(x, y + 9); g.lineTo(x - 7, y); }
        g.closePath(); g.fill(); } });
  }
  function buildProxy() {
    const P = PROXY;
    const hallPaper = new THREE.MeshStandardMaterial({ map: rep(paper('#8aa0bc', 'rgba(255,255,255,0.18)', 'diamond'), 6, 3), roughness: 0.85 });
    const danPaper = new THREE.MeshStandardMaterial({ map: rep(paper('#33507e', 'rgba(240,244,255,0.5)', 'stripe'), 8, 3), roughness: 0.85 });
    const miaPaper = new THREE.MeshStandardMaterial({ map: rep(paper('#e6a6c0', 'rgba(255,255,255,0.6)', 'star'), 8, 3), roughness: 0.85 });
    const white = std(0xf2efe6, { roughness: 0.45 }), ceil = std(0xece8e0, { roughness: 0.95 });
    const oak = new THREE.MeshStandardMaterial({ map: rep(planks(0x9a6a40, 17), 4, 1), roughness: 0.62 });
    // floors (planks: by day; at night the black floor lies over them)
    box(P, [16.6, 0.1, 4.4], [8, -0.05, 0], oak, 'HallFloor');
    box(P, [11, 0.1, 12], [-5.5, -0.05, 0], oak, 'DanFloor'); box(P, [11, 0.1, 12], [21.5, -0.05, 0], oak, 'MiaFloor');
    const runT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#9a2a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe2c4'; g.fillRect(0, 6, w, 5); g.fillRect(0, h - 11, w, 5);
      for (let x = 10; x < w; x += 40) { g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 12, h / 2 - 12); g.lineTo(x + 24, h / 2); g.lineTo(x + 12, h / 2 + 12); g.fill(); } });
    PX.runner = box(P, [15, 0.02, 1.6], [8, 0.012, 0], new THREE.MeshStandardMaterial({ map: rep(runT, 6, 1), roughness: 0.95 }), 'HallRunner');
    // hall side walls in the named segments (wallpaper over a white wainscot, baseboard, chair rail), both faces dressed
    const seg = (name, z, x0, x1, holes = []) => {
      const g = new THREE.Group(); g.name = name; P.add(g); const s = z < 0 ? 1 : -1, cx = (x0 + x1) / 2, L = x1 - x0;
      const wall = (xa, xb, ya, yb) => { box(g, [xb - xa, yb - ya, 0.2], [(xa + xb) / 2, (ya + yb) / 2, z - 0.1 * -s], hallPaper); };
      if (!holes.length) wall(x0, x1, 0, 5.5);
      else for (const [hx0, hx1, hy0, hy1] of holes) { wall(x0, hx0, 0, 5.5); wall(hx1, x1, 0, 5.5); wall(hx0, hx1, 0, hy0); wall(hx0, hx1, hy1, 5.5); }
      box(g, [L, 1.2, 0.05], [cx, 0.6, z + s * 0.025], white); box(g, [L, 0.25, 0.08], [cx, 0.125, z + s * 0.04], white);
      box(g, [L, 0.07, 0.09], [cx, 1.22, z + s * 0.045], white); box(g, [L, 0.16, 0.12], [cx, 5.42, z + s * 0.06], white);
      return g;
    };
    PX.L = [seg('HallWallL_0', -2.2, 0, 5.3), seg('HallWallL_1', -2.2, 5.3, 10.7, [[5.9, 8.5, 1.4, 4.3]]), seg('HallWallL_2', -2.2, 10.7, 16)];
    PX.R = [seg('HallWallR_0', 2.2, 0, 5.3), seg('HallWallR_1', 2.2, 5.3, 10.7), seg('HallWallR_2', 2.2, 10.7, 16)];
    PX.ceil = box(P, [16.4, 0.2, 4.6], [8, 5.6, 0], ceil, 'HallCeiling');
    // the hall window (x 5.9-8.5, y 1.4-4.3) with its sky card outside (night / evening, switched per look)
    const skyNight = canvasTex(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1430'); gr.addColorStop(1, '#22365e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f2f0e0'; g.beginPath(); g.arc(w * 0.66, h * 0.24, 22, 0, 2 * PI); g.fill(); const hl = g.createRadialGradient(w * 0.66, h * 0.24, 20, w * 0.66, h * 0.24, 80); hl.addColorStop(0, 'rgba(200,215,255,0.5)'); hl.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = hl; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.6 * hash(k, 2)) + ')'; g.fillRect(hash(k, 3) * w, hash(k, 4) * h * 0.6, 2, 2); }
      g.fillStyle = '#060a14'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.72); g.lineTo(w * 0.22, h * 0.6); g.lineTo(w * 0.44, h * 0.72); g.lineTo(w * 0.44, h * 0.68); g.lineTo(w * 0.5, h * 0.68); g.lineTo(w * 0.5, h * 0.76); g.lineTo(w * 0.72, h * 0.64); g.lineTo(w, h * 0.74); g.lineTo(w, h); g.fill();
      g.fillStyle = '#ffc870'; g.fillRect(w * 0.12, h * 0.76, 14, 12); g.fillRect(w * 0.8, h * 0.8, 12, 12); });
    const skyEve = canvasTex(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a6aa8'); gr.addColorStop(0.5, '#f0a060'); gr.addColorStop(0.75, '#ffd080'); gr.addColorStop(1, '#ff9a50'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(w * 0.4, h * 0.74, 26, 0, 2 * PI); g.fill();
      g.fillStyle = '#3a2430'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.72); g.lineTo(w * 0.22, h * 0.6); g.lineTo(w * 0.44, h * 0.72); g.lineTo(w * 0.44, h * 0.68); g.lineTo(w * 0.5, h * 0.68); g.lineTo(w * 0.5, h * 0.76); g.lineTo(w * 0.72, h * 0.64); g.lineTo(w, h * 0.74); g.lineTo(w, h); g.fill(); });
    PX.skyMat = new THREE.MeshBasicMaterial({ map: skyNight, fog: false }); PX.skyNight = skyNight; PX.skyEve = skyEve;
    const card = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.4), PX.skyMat); card.position.set(7.2, 2.9, -3.6); P.add(card);
    const fr = new THREE.Group(); fr.name = 'HallWindow'; P.add(fr);
    for (const [s, p] of [[[2.84, 0.16, 0.34], [7.2, 1.36, -2.2]], [[2.84, 0.14, 0.24], [7.2, 4.36, -2.2]], [[0.14, 3.0, 0.24], [5.86, 2.85, -2.2]], [[0.14, 3.0, 0.24], [8.54, 2.85, -2.2]], [[2.6, 0.08, 0.1], [7.2, 2.85, -2.25]], [[0.08, 2.9, 0.1], [7.2, 2.85, -2.25]]]) box(fr, s, p, white);
    box(fr, [3.1, 0.1, 0.5], [7.2, 1.3, -2.0], white);                                                   // deep sill
    const curt = std(0x3f5f8a, { roughness: 0.9 }); box(fr, [0.5, 3.4, 0.16], [5.45, 2.9, -2.02], curt); box(fr, [0.5, 3.4, 0.16], [8.95, 2.9, -2.02], curt);
    // end walls with the doorways (1.8 x 3.0, centred z 0), white casings
    const endWall = (x, matIn, matOut) => { const g = new THREE.Group(); P.add(g);
      for (const [z0, z1] of [[-6, -0.9], [0.9, 6]]) { box(g, [0.2, 5.5, z1 - z0], [x, 2.75, (z0 + z1) / 2], matIn); }
      box(g, [0.2, 2.5, 1.8], [x, 4.25, 0], matIn);
      for (const z of [-0.96, 0.96]) box(g, [0.3, 3.12, 0.12], [x, 1.56, z], white); box(g, [0.3, 0.12, 2.04], [x, 3.06, 0], white);
      return g; };
    endWall(0, hallPaper); endWall(16, hallPaper);
    // the bedrooms (shells: side walls, back wall with a window, ceiling)
    const roomShell = (x0, x1, mat, pre) => { const cx = (x0 + x1) / 2, L = x1 - x0, back = x0 < 0 ? x0 : x1, s = x0 < 0 ? 1 : -1;
      PX[pre + 'Front'] = box(P, [L, 5.5, 0.2], [cx, 2.75, 6.1], mat, pre + 'WallFront'); box(P, [L, 5.5, 0.2], [cx, 2.75, -6.1], mat, pre + 'WallBack');
      for (const [z0, z1] of [[-6, -1.2], [1.2, 6]]) box(P, [0.2, 5.5, z1 - z0], [back - s * 0.1, 2.75, (z0 + z1) / 2], mat);
      box(P, [0.2, 1.6, 2.4], [back - s * 0.1, 0.8, 0], mat); box(P, [0.2, 1.7, 2.4], [back - s * 0.1, 4.65, 0], mat);
      const wc = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.4), new THREE.MeshBasicMaterial({ map: skyNight, fog: false })); wc.position.set(back - s * 0.6, 2.7, 0); wc.rotation.y = s * PI / 2; P.add(wc); PX[pre + 'Win'] = wc;
      box(P, [L, 0.2, 12.4], [cx, 5.6, 0], ceil, pre + 'Ceiling');
      box(P, [L, 0.25, 0.08], [cx, 0.125, 5.96], white); box(P, [L, 0.25, 0.08], [cx, 0.125, -5.96], white);
    };
    roomShell(-11, 0, danPaper, 'Dan'); roomShell(16, 27, miaPaper, 'Mia');
    // doors: Daniel's (hinge on the hall side at z +0.9, swings OUT into the hall), Mia's (open, folded on the end wall)
    const doorM = std(0xf4f1ea, { roughness: 0.5 }), knobM = std(0xc8a050, { metalness: 0.7, roughness: 0.3 });
    const door = (name, x, ry) => { const h = new THREE.Group(); h.name = name; h.position.set(x, 0, 0.9); P.add(h);
      box(h, [0.08, 2.8, 1.5], [0, 1.42, -0.77], doorM); for (const s of [-1, 1]) box(h, [0.1, 0.1, 0.1], [0.09 * s, 1.3, -1.36], knobM);
      for (const [y, hh] of [[2.0, 0.9], [0.7, 0.9]]) box(h, [0.1, hh, 1.1], [0, y, -0.77], std(0xe8e4da, { roughness: 0.5 })); h.rotation.y = ry; return h; };
    PX.danDoor = door('DanDoor', 0.12, 0); PX.miaDoor = door('MiaDoor', 15.86, PI);
    // closed side doors (go with their wall segments)
    const sideDoor = (g, x, z) => { const s = z < 0 ? 1 : -1; box(g, [1.5, 2.8, 0.08], [x, 1.42, z + s * 0.05], doorM); box(g, [1.74, 3.0, 0.06], [x, 1.5, z + s * 0.02], std(0xffffff, { roughness: 0.4 }));
      box(g, [0.1, 0.1, 0.12], [x + 0.6, 1.3, z + s * 0.12], knobM); };
    sideDoor(PX.R[0], 3.4, 2.2); sideDoor(PX.R[2], 11.8, 2.2); sideDoor(PX.L[2], 13.4, -2.2);
    // wall dressing: family photos, sconces, the pendant, the height chart on Mia's casing
    const photo = (g, x, z, seed) => { const s = z < 0 ? 1 : -1; box(g, [1.3, 1.0, 0.06], [x, 2.9, z + s * 0.05], std(0x6a4a2a, { roughness: 0.5 }));
      const pt = canvasTex(128, 96, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ec4e8'); gr.addColorStop(1, '#4a7a50'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        for (let k = 0; k < 3; k++) { c.fillStyle = ['#2a6ad8', '#f2c230', '#c06090'][(k + seed) % 3]; c.fillRect(24 + k * 30, 46, 18, 34); c.fillStyle = '#f0c8a0'; c.fillRect(26 + k * 30, 30, 14, 14); } });
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.4 })); pm.position.set(x, 2.9, z + s * 0.085); if (s < 0) pm.rotation.y = PI; g.add(pm); };
    photo(PX.L[0], 2.5, -2.2, 0); photo(PX.L[2], 11, -2.2, 1); photo(PX.R[1], 7, 2.2, 2);
    PX.sconce = [];
    for (const [g, x, z] of [[PX.L[0], 4.2, -2.2], [PX.L[2], 12.0, -2.2]]) { const s = z < 0 ? 1 : -1; box(g, [0.3, 0.5, 0.18], [x, 3.4, z + s * 0.1], knobM);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffc070, emissiveIntensity: 0, name: 'A2SconceGlow' })); gl.position.set(x, 3.75, z + s * 0.22); g.add(gl); PX.sconce.push(gl); }
    box(P, [0.06, 0.9, 0.06], [8, 5.05, 0], knobM); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.5, 0.42, 16, 1, true), std(0xf4ead8, { side: THREE.DoubleSide })); shade.position.set(8, 4.42, 0); P.add(shade);
    const chart = canvasTex(32, 256, (g, w, h) => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c03050'; for (let y = 8; y < h; y += 16) g.fillRect(0, y, y % 64 === 8 ? 20 : 10, 2); });
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 2.2), new THREE.MeshStandardMaterial({ map: chart, roughness: 0.7 })); ch.position.set(15.84, 1.4, -1.06); ch.rotation.y = -PI / 2; P.add(ch);
    // the beds (code stand-ins of `bed`: frame, mattress 0.85, duvet 1.03, pillow, headboard; long axis along X, head away from the hall)
    const bed = (xFoot, dir, duvetCol) => { const g = new THREE.Group(); g.position.set(xFoot + dir * 2.0, 0, 0); P.add(g);
      const wood = std(0x8a5a36, { roughness: 0.6 });
      box(g, [4.0, 0.3, 2.57], [0, 0.42, 0], wood); for (const sx of [-1.9, 1.9]) for (const sz of [-1.2, 1.2]) box(g, [0.14, 0.3, 0.14], [sx, 0.15, sz], wood);
      box(g, [3.9, 0.3, 2.45], [0, 0.71, 0], std(0xf4f2ee, { roughness: 0.9 }));
      const duT = canvasTex(128, 128, (c, w) => { c.fillStyle = duvetCol[0]; c.fillRect(0, 0, w, w); c.fillStyle = duvetCol[1]; for (let k = 0; k < w; k += 32) { c.fillRect(k, 0, 10, w); c.fillRect(0, k, w, 10); } });
      box(g, [3.0, 0.2, 2.6], [-dir * 0.45, 0.93, 0], new THREE.MeshStandardMaterial({ map: rep(duT, 3, 3), roughness: 0.95 }));
      const pil = box(g, [0.7, 0.28, 1.7], [dir * 1.55, 1.0, 0], std(0xf8f6f0, { roughness: 0.9 }));
      box(g, [0.14, 2.33, 2.57], [dir * 2.0, 1.17, 0], wood);
      return { g, pil }; };
    PX.danBed = bed(-0.3, -1, ['#2a3e66', 'rgba(120,170,120,0.55)']); PX.miaBed = bed(16.3, 1, ['#e88ab0', 'rgba(255,255,255,0.5)']);
    // nightstands, Daniel's lamp, Mia's nightlight and clock
    const ns = (x, z) => { box(P, [1.2, 1.0, 0.88], [x, 0.5, z], std(0xa87a4e, { roughness: 0.6 })); };
    ns(-4.9, -2.0); ns(19.7, -2.0);
    box(P, [0.3, 0.5, 0.3], [-4.9, 1.25, -2.0], std(0x3a4a6a)); PX.lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffb060, emissiveIntensity: 0, name: 'A2LampGlow' }));
    PX.lampShade.position.set(-4.9, 1.7, -2.0); P.add(PX.lampShade);
    PX.nightGlow = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 10, 20, PI * 1.25), new THREE.MeshStandardMaterial({ color: 0xfff2b8, emissive: 0xffc860, emissiveIntensity: 1.6, name: 'NightGlow' }));
    PX.nightGlow.position.set(19.6, 1.2, -2.0); PX.nightGlow.rotation.set(0, PI / 2, 0.9); P.add(PX.nightGlow);
    box(P, [0.24, 0.05, 0.24], [19.6, 1.025, -2.0], std(0xf0e8d8));
    // the clock: a mint twin-bell with a canvas face and two hands
    const clk = new THREE.Group(); clk.position.set(19.9, 1.0, -1.85); clk.rotation.y = -PI / 2 + 0.5; P.add(clk); PX.clock = clk;
    const cfT = canvasTex(128, 128, (g, w) => { g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(64, 64, 62, 0, 2 * PI); g.fill(); g.fillStyle = '#334'; g.font = '700 20px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let k = 1; k <= 12; k++) { const a = k / 12 * 2 * PI - PI / 2; g.fillText(String(k), 64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); } });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 24), std(0x8ad8c0, { roughness: 0.35 })); body.rotation.x = PI / 2; body.position.y = 0.2; clk.add(body);
    const faceM = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), new THREE.MeshStandardMaterial({ map: cfT, roughness: 0.5, emissive: 0x223322, emissiveIntensity: 0.3 })); faceM.position.set(0, 0.2, -0.052); faceM.rotation.y = PI; clk.add(faceM);
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6, 0, 2 * PI, 0, PI / 2), std(0x8ad8c0, { metalness: 0.4, roughness: 0.3 })); b.position.set(0.09 * s, 0.33, 0); clk.add(b); }
    const hand = (len, w) => { const p = new THREE.Group(); p.position.set(0, 0.2, -0.06); clk.add(p); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.01), new THREE.MeshStandardMaterial({ color: 0x223, emissive: 0x6a8a60, emissiveIntensity: 0.4, name: 'GlowHands' })); m.position.y = len / 2; p.add(m); return p; };
    PX.hourH = hand(0.07, 0.016); PX.minH = hand(0.105, 0.011);
    // room dressing (blocks of colour with a little detail: a proxy, not the look)
    box(P, [1.48, 2.2, 0.5], [-10.6, 1.1, 3.4], std(0x7a5232), 'A2Shelf', [0, PI / 2, 0]);
    for (let k = 0; k < 12; k++) box(P, [0.12, 0.42, 0.34], [-10.45, 0.55 + 0.7 * (k % 3), 2.9 + 0.12 * Math.floor(k / 3) * 3], std([0xc03030, 0x3060c0, 0xe0b030, 0x40a050][k % 4]));
    box(P, [1.76, 2.6, 0.81], [-7.6, 1.3, -5.5], std(0x6a8ab0)); box(P, [1.76, 2.6, 0.81], [24.5, 1.3, -5.5], std(0xf4dce6));
    box(P, [1.44, 1.03, 1.21], [22.5, 0.52, 4.6], std(0xd85a7a));
    const pst = (x, z, ry, art) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.36), new THREE.MeshStandardMaterial({ map: canvasTex(100, 136, art), roughness: 0.8 })); m.position.set(x, 3.0, z); m.rotation.y = ry; P.add(m); };
    pst(-6.0, -5.98, 0, (g, w, h) => { g.fillStyle = '#0c1430'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '900 18px Cap'; g.textAlign = 'center'; g.fillText('SPACE', w / 2, 24); g.fillStyle = '#e04a2a'; g.beginPath(); g.moveTo(50, 40); g.lineTo(64, 100); g.lineTo(36, 100); g.fill(); });
    pst(22.0, -5.98, 0, (g, w, h) => { const c = ['#e04040', '#f09030', '#f0d040', '#50b050', '#4080e0', '#9050c0']; c.forEach((k, j) => { g.strokeStyle = k; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, h * 0.7, 44 - j * 7, PI, 2 * PI); g.stroke(); }); });
  }

  // ---------- the real gd_upstairs shell (this act's own copy at A2UP) + its furniture from the GLB library ----------
  function bedTop(o) { const b = new THREE.Box3().setFromObject(o); return b.max.y; }
  function buildShell() {
    const P = PROXY;
    const up = place('gd_upstairs', v3(0, 0, 0), 0, 1, null, { parent: P, shadow: true, clone: true });
    up.traverse(n => { if (!n.isMesh) return; n.castShadow = n.receiveShadow = true;
      const mn = [].concat(n.material).map(m => (m && m.name) || '').join(' ');
      if (/Glass|Glow/i.test(mn + ' ' + n.name)) n.castShadow = false; });
    const nd = n => P.getObjectByName(n);
    PX.L = [0, 1, 2].map(k => nd('HallWallL_' + k)); PX.R = [0, 1, 2].map(k => nd('HallWallR_' + k)); PX.ceil = nd('HallCeiling');
    PX.runner = nd('HallRunner') || new THREE.Object3D();
    PX.sconce = []; up.traverse(n => { if (n.isMesh && /Sconce/i.test(n.material.name || '')) PX.sconce.push(n); });
    const I = (n, x, y, z, ry = 0, sc = 1, rc = null, o = {}) => (G[n] ? place(n, v3(x, y, z), ry, sc, rc, { parent: P, ...o }) : null);
    // beds as act3 places them (foot at the doors: Daniel's -0.3, Mia's 16.3)
    const db = I('bed', -2.3, 0, 0, PI / 2, 1, { Blanket: 0x2a3e78, Sheet: 0xe8ecf4 }), mb = I('bed', 18.3, 0, 0, -PI / 2, 1, { Blanket: 0xf08ab0, Sheet: 0xfff0f4 });
    PX.danBed = { g: db }; PX.miaBed = { g: mb };
    I('nightstand', -3.9, 0, -2.0, 0); PX.lamp = I('in_lamp_table', -3.9, 1.0, -2.0, 0); I('nightstand', 19.7, 0, -2.0, 0);
    I('in_wardrobe', -8.6, 0, -5.55, 0); I('in_bookshelf_full', -6.0, 0, 5.6, PI); I('in_rug', -6.5, 0, 1.5, 0.1); I('in_poster', -5.2, 3.0, -5.95, 0);
    I('in_wardrobe', 24.6, 0, -5.55, 0, 1, { WardrobeWood: 0xf4eef0 }); I('in_toy_box', 22.8, 0, 5.4, PI); I('in_rug', 22.5, 0, 1.4, -0.1, 1, { RugWool: 0xe0a0c0 }); I('in_poster', 22.0, 3.0, -5.95, 0);
    // Mia's nightlight and clock (story-driven: NightGlow, HourHand / MinuteHand)
    const nl = I('gd_nightlight', 19.45, 1.0, -2.1, -0.5, 1, null, { clone: true });
    if (nl) { PX.nightLight = nl; nl.traverse(n => { if (n.isMesh && /NightGlow/.test(n.material.name || '')) PX.nightGlow = n; }); }
    const ck = I('gd_alarm_clock', 19.95, 1.0, -1.72, -0.25, 1, null, { clone: true });
    if (ck) { PX.clock = ck; PX.hourH = ck.getObjectByName('HourHand'); PX.minH = ck.getObjectByName('MinuteHand'); }
    // doors: Daniel's on a hinge at the hall side of his doorway (closed 17 .. 19b, swung back against the end wall from "opened");
    // Mia's folded open against the end wall (as act3)
    PX.danDoor = new THREE.Group(); PX.danDoor.name = 'DanDoor'; PX.danDoor.position.set(0.04, 0, 0.9); P.add(PX.danDoor);
    if (G.door) { const d = place('door', v3(0, 1.42, -0.8), PI / 2, 1, { Door: 0xf4f0e8 }, { parent: PX.danDoor }); d.traverse(n => { if (n.isMesh) n.castShadow = true; }); }
    I('door', 15.92, 1.42, 1.6, PI / 2, 0.92, { Door: 0xf4f0e8 });
  }
  function findReal() { // sets.js placed gd_upstairs at FRAMES.UP: only find its handles (it dresses the rooms)
    PX.L = [0, 1, 2].map(k => byName('HallWallL_' + k)); PX.R = [0, 1, 2].map(k => byName('HallWallR_' + k)); PX.ceil = byName('HallCeiling');
    PX.runner = byName('HallRunner') || new THREE.Object3D(); PX.sconce = [];
    PX.danDoor = SET.danDoor || byName('DanDoor'); PX.minH = byName('MinuteHand'); PX.hourH = byName('HourHand');
    PX.nightGlow = null; world.traverse(n => { if (!PX.nightGlow && n.isMesh && /NightGlow/.test(n.material.name || '') && n.getWorldPosition(v3(0, 0, 0)).distanceTo(O) < 40) PX.nightGlow = n; });
  }
  // ---------- both stand-ins: the window cards, the black floor, the moon patch ----------
  function buildCommon() {
    const P = PROXY;
    if (!REAL && !PX.skyMat) {
      // the night (or evening) outside the hall window and both bedroom windows: painted cards, swapped per look
      const card = kind => canvasTex(1024, 512, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h), cols = { night: ['#040a1e', '#1a2c54'], eve: ['#5a4a8a', '#ffa060'] }[kind];
        gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        if (kind === 'night') { for (let k = 0; k < 120; k++) { c.fillStyle = `rgba(230,236,255,${0.3 + 0.7 * ((k * 37) % 10) / 10})`; c.fillRect((k * 263) % w, (k * 131) % (h * 0.6), 2, 2); }
          const rg = c.createRadialGradient(560, 120, 10, 560, 120, 140); rg.addColorStop(0, 'rgba(255,255,240,1)'); rg.addColorStop(0.25, 'rgba(220,230,255,0.5)'); rg.addColorStop(1, 'rgba(120,150,220,0)'); c.fillStyle = rg; c.fillRect(0, 0, w, h);
          c.fillStyle = '#fbf8e8'; c.beginPath(); c.arc(560, 120, 34, 0, 2 * PI); c.fill(); }
        else { c.fillStyle = '#ffe0a0'; c.beginPath(); c.arc(420, 330, 46, 0, 2 * PI); c.fill(); }
        const roof = kind === 'night' ? '#0a1020' : '#3a2430', wall = kind === 'night' ? '#141c30' : '#5a3a40';
        c.fillStyle = wall; c.fillRect(80, 330, 360, 200); c.fillRect(620, 350, 320, 200); c.fillStyle = roof;
        c.beginPath(); c.moveTo(40, 340); c.lineTo(260, 220); c.lineTo(480, 340); c.fill(); c.beginPath(); c.moveTo(580, 360); c.lineTo(780, 250); c.lineTo(980, 360); c.fill();
        c.fillRect(380, 230, 34, 80); c.fillStyle = '#ffcf70'; c.fillRect(160, 390, 50, 60); c.fillRect(720, 400, 50, 56);
        c.fillStyle = kind === 'night' ? '#060a14' : '#2e2a2a'; c.beginPath(); c.ellipse(520, 420, 120, 150, 0, 0, 2 * PI); c.fill(); });
      PX.skyNight = card('night'); PX.skyEve = card('eve');
      PX.skyMat = new THREE.MeshBasicMaterial({ map: PX.skyNight, fog: false });
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), PX.skyMat); bd.position.set(7.2, 3.2, -9); P.add(bd);
      for (const [x, ry] of [[-15, PI / 2], [31, -PI / 2]]) { const c2 = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), PX.skyMat); c2.position.set(x, 3.0, 0); c2.rotation.y = ry; P.add(c2); }
    }
    // the black floor: ONE Reflector over the hall and both rooms (drawn only in this act's night frames; spreads in 16a)
    if (!REAL) PX.water = makeWater({ name: 'A2_floor', center: U(8, 0, 0), w: 38, d: 12, y: O.y + WY, foam: 0, res: 0.5 });
    if (PX.water) { PX.water.material.uniforms.uDistort.value = 0.03; PX.water.userData.on = 0; when(PX.water, () => ACT() && PX.water.userData.on > 0.001); }
    // moon patch on the hall water under the window + a faint shaft card (fallback of the moonhall look's spot)
    const patT = canvasTex(128, 128, (g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); rg.addColorStop(0, 'rgba(190,210,255,0.85)'); rg.addColorStop(0.6, 'rgba(160,185,240,0.4)'); rg.addColorStop(1, 'rgba(150,170,230,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); });
    PX.patch = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.6), new THREE.MeshBasicMaterial({ map: patT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    PX.patch.name = 'A2MoonPatch'; PX.patch.rotation.x = -PI / 2; PX.patch.position.set(7.3, WY + 0.012, -0.4); PX.patch.userData.noRefl = true; P.add(PX.patch); E.tagged.push(PX.patch);
    const shT = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(170,195,255,0.22)'); gr.addColorStop(1, 'rgba(170,195,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    PX.shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    PX.shaft.name = 'A2MoonShaft'; PX.shaft.position.set(7.2, 2.4, -0.9); PX.shaft.rotation.set(-0.72, 0, 0); P.add(PX.shaft);
    // hunt2: on lines 21-27 the painted additive patch is off (sets.js's glint patch and shaft light the hall already): seen from the
    // high fly-back of line 25 it was a blown white pool over the bottom third of the frame (lines 14-20: the other half's call)
    when(PX.patch, () => ACT() && PX.moon && !(REAL && CUR.i >= 21)); when(PX.shaft, () => ACT() && PX.moon);
    PX.night = false; PX.moon = false;
  }
  // ---------- the real gd_living_room shell at A2LIV (23a): couch island, table, lamp, the black stairs ----------
  function buildLivingShell() {
    const g = PROXY_LIV, I = (n, x, y, z, ry = 0, sc = 1, rc = null, o = {}) => (G[n] ? place(n, v3(x, y, z), ry, sc, rc, { parent: g, ...o }) : null);
    const lr = I('gd_living_room', 0, 0, 0, 0, 1, null, { shadow: true, clone: true });
    PX.treads = []; lr.traverse(n => { if (n.isMesh && /StairTread/.test((n.material.name || '') + n.name)) { n.material = new THREE.MeshStandardMaterial({ color: 0x020306, roughness: 0.06, metalness: 0.85, name: 'StairTreadWet' }); PX.treads.push(n); } });
    const wf = lr.getObjectByName('WallFront'); if (wf) PX.livFront = wf;
    PX.couch = I('gd_couch', 0, 0, -3.6, 0) || null; I('gd_coffee_table', 0, 0, -1.4, 0); I('in_lamp_floor', 2.9, 0, -4.6, 0);
    if (!PX.couch) buildProxyLiving();
    PX.livWater = makeWater({ name: 'A2_floor_liv', center: FRAMES.A2LIV.clone(), w: 16, d: 13, y: FRAMES.A2LIV.y + WY, foam: 0, res: 0.5 });
    PX.livWater.material.uniforms.uDistort.value = 0.03; when(PX.livWater, () => ACT() && tagIs('liv'));
  }
  function buildProxyLiving() {
    const g = PROXY_LIV, fab = std(0x3a8a8a, { roughness: 0.95 }), wood = std(0x7a5232, { roughness: 0.6 });
    box(g, [4.6, 0.5, 1.8], [0, 0.6, -3.6], fab, 'A2Couch'); box(g, [4.6, 1.1, 0.4], [0, 1.35, -4.35], fab); for (const s of [-1, 1]) box(g, [0.4, 0.95, 1.8], [2.3 * s, 0.82, -3.6], fab);
    for (const s of [-1, 0, 1]) box(g, [1.4, 0.2, 1.5], [1.45 * s, 0.95, -3.5], std(0x429898, { roughness: 1 }));
    box(g, [2.2, 0.12, 1.2], [0, 0.72, -1.4], wood); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, [0.1, 0.7, 0.1], [sx * 1.0, 0.35, -1.4 + sz * 0.5], wood);
    // the stairs along the left wall, rising to the back (treads black water at night)
    PX.treads = [];
    for (let k = 0; k < 9; k++) { box(g, [1.6, 0.42 * (k + 1), 0.6], [-4.7, 0.21 * (k + 1), 1.5 - k * 0.6], std(0xf0ece2)); PX.treads.push(box(g, [1.62, 0.03, 0.62], [-4.7, 0.42 * (k + 1) + 0.015, 1.5 - k * 0.6], new THREE.MeshStandardMaterial({ color: 0x020306, roughness: 0.06, metalness: 0.85 }))); }
    box(g, [0.1, 3.8, 5.6], [-3.86, 2.6, -1.0], std(0xf4f0e8)); // the stair side panel
    const lw = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), new THREE.MeshStandardMaterial({ color: 0x020306, roughness: 0.06, metalness: 0.85 })); lw.rotation.x = -PI / 2; lw.position.set(0, WY - 0.01, 0); g.add(lw);
  }

  // ------------------------------------------------------------------------------------------------ 2. the guards (12 plushies)
  const NAMES = ['duck', 'frog', 'bunny', 'bear', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy', 'cat', 'turtle', 'owl'];
  const furT = canvasTex(128, 128, (g, w) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, w); for (let k = 0; k < 2600; k++) { const v = 170 + 85 * hash(k, 1); g.fillStyle = `rgba(${v},${v},${v},0.5)`; g.fillRect(hash(k, 2) * w, hash(k, 3) * w, 1.5, 3); } });
  rep(furT, 2, 2);
  const fur = c => new THREE.MeshStandardMaterial({ color: c, map: furT, roughness: 1 });
  const ell = (g, m, r, p, s = [1, 1, 1]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); o.position.set(...p); o.scale.set(...s); o.castShadow = true; g.add(o); return o; };
  const eyeM = std(0x101014, { roughness: 0.25 });
  function plush(n) {
    const g = new THREE.Group(); g.name = 'A2_guard_' + n; let top = 0.5;
    const eyes = (y, z, x = 0.06, r = 0.028) => { for (const s of [-1, 1]) ell(g, eyeM, r, [x * s, y, z]); };
    if (n === 'duck') { const m = fur(0xf6cf3a); ell(g, m, 0.26, [0, 0.2, 0.04], [1, 0.78, 1.15]); ell(g, m, 0.15, [0, 0.42, -0.14]); ell(g, fur(0xf08a20), 0.07, [0, 0.4, -0.3], [1.3, 0.5, 1.4]); eyes(0.47, -0.26); ell(g, std(0x2a3a8a), 0.05, [0, 0.3, -0.18], [2.2, 0.6, 0.6]); top = 0.55; }
    if (n === 'frog') { const m = fur(0x58b04a); ell(g, m, 0.28, [0, 0.16, 0], [1, 0.58, 0.95]); ell(g, fur(0xf0f0a0), 0.18, [0, 0.12, -0.12], [1.2, 0.5, 0.8]); for (const s of [-1, 1]) { ell(g, m, 0.09, [0.12 * s, 0.31, -0.12]); ell(g, std(0xffffff), 0.06, [0.12 * s, 0.33, -0.18]); ell(g, eyeM, 0.03, [0.12 * s, 0.33, -0.235]); } top = 0.42; }
    if (n === 'bunny') { const m = fur(0xf2a3c0), cr = fur(0xfbe8de); ell(g, m, 0.2, [0, 0.24, 0], [1, 1.2, 0.95]); ell(g, cr, 0.13, [0, 0.22, -0.11], [1, 1.2, 0.6]); ell(g, m, 0.16, [0, 0.56, -0.02]);
      for (const s of [-1, 1]) { const e = ell(g, m, 0.055, [0.07 * s, 0.82, 0], [1, 3.6, 0.6]); e.rotation.z = -0.15 * s + (s > 0 ? 0.5 : 0); } eyes(0.6, -0.16, 0.06, 0.025);
      const bT = canvasTex(96, 96, (c, w) => { c.fillStyle = '#d8a830'; c.beginPath(); c.arc(48, 48, 46, 0, 2 * PI); c.fill(); c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(48, 48, 40, 0, 2 * PI); c.fill(); c.fillStyle = '#d02828'; c.font = '900 22px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GUARD', 48, 50); });
      const b = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), new THREE.MeshStandardMaterial({ map: bT, roughness: 0.8 })); b.position.set(0, 0.3, -0.2); b.rotation.y = PI; g.add(b);
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.16, 4), std(0xf4f2ea, { roughness: 0.9 })); hat.position.set(0, 0.73, -0.02); hat.rotation.y = PI / 4; g.add(hat); top = 0.8; }
    if (n === 'bear') { const m = fur(0x8a5a34), tn = fur(0xd8b080); ell(g, m, 0.4, [0, 0.42, 0], [1, 1.05, 0.85]); ell(g, tn, 0.24, [0, 0.4, -0.22], [1, 1.1, 0.5]); ell(g, m, 0.27, [0, 0.95, -0.04]);
      ell(g, tn, 0.1, [0, 0.9, -0.28], [1.2, 0.9, 0.8]); ell(g, eyeM, 0.04, [0, 0.93, -0.36]); eyes(1.02, -0.27, 0.1, 0.035); for (const s of [-1, 1]) { ell(g, m, 0.1, [0.2 * s, 1.17, 0], [1, 1, 0.6]); ell(g, m, 0.12, [0.3 * s, 0.1, -0.22], [1, 0.8, 1.4]); ell(g, m, 0.11, [0.38 * s, 0.5, -0.1], [0.9, 1.6, 0.9]); }
      ell(g, std(0xb02828, { roughness: 0.8 }), 0.09, [0, 0.72, -0.2], [2.4, 0.8, 0.8]); top = 1.15; }
    if (n === 'elephant') { const m = fur(0xa49cb8); ell(g, m, 0.25, [0, 0.26, 0.04], [1, 0.95, 1.1]); ell(g, m, 0.17, [0, 0.5, -0.12]); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.26, 8), m); tr.position.set(0, 0.42, -0.3); tr.rotation.x = -0.9; g.add(tr);
      for (const s of [-1, 1]) ell(g, fur(0xe8a8c0), 0.13, [0.17 * s, 0.52, -0.08], [0.25, 1, 1]); eyes(0.56, -0.25, 0.07); top = 0.62; }
    if (n === 'penguin') { ell(g, fur(0x26282e), 0.2, [0, 0.27, 0], [1, 1.35, 0.9]); ell(g, fur(0xf4f4f0), 0.15, [0, 0.25, -0.07], [1, 1.4, 0.8]); ell(g, std(0xf09020), 0.05, [0, 0.42, -0.2], [1, 0.6, 1.4]); eyes(0.47, -0.16, 0.06, 0.022);
      const sc = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 6, 16), fur(0xc02828)); sc.rotation.x = PI / 2; sc.position.y = 0.38; g.add(sc); top = 0.55; }
    if (n === 'lion') { const m = fur(0xe0b050); ell(g, m, 0.24, [0, 0.24, 0.04], [1, 0.95, 1.1]); const mane = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.08, 8, 18), fur(0xd9782a)); mane.position.set(0, 0.48, -0.08); g.add(mane); ell(g, m, 0.15, [0, 0.48, -0.1]); eyes(0.52, -0.23); top = 0.6; }
    if (n === 'unicorn') { const m = fur(0xf6f2f6); ell(g, m, 0.24, [0, 0.24, 0.04], [1, 0.95, 1.1]); ell(g, m, 0.15, [0, 0.5, -0.12]); const h = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 8), std(0xe8c040, { metalness: 0.5, roughness: 0.3 })); h.position.set(0, 0.7, -0.16); h.rotation.x = -0.3; g.add(h);
      ['#ff7aa8', '#ffd060', '#7ad0ff'].forEach((c, k) => ell(g, fur(new THREE.Color(c)), 0.06, [0, 0.6 - k * 0.08, 0.02 + k * 0.05], [0.6, 1, 1])); eyes(0.53, -0.25); top = 0.65; }
    if (n === 'puppy') { const m = fur(0xeadcc0); ell(g, m, 0.22, [0, 0.22, 0.04], [1, 0.95, 1.1]); ell(g, m, 0.16, [0, 0.45, -0.1]); for (const s of [-1, 1]) ell(g, fur(0x7a4a2a), 0.06, [0.15 * s, 0.4, -0.06], [0.6, 2, 1]); ell(g, fur(0x7a4a2a), 0.05, [0.06, 0.5, -0.24], [1, 1, 0.4]); eyes(0.49, -0.24); top = 0.55; }
    if (n === 'cat') { const m = fur(0x8a8a92); ell(g, m, 0.2, [0, 0.21, 0.03], [1, 1, 1.1]); ell(g, m, 0.15, [0, 0.42, -0.09]); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), m); e.position.set(0.08 * s, 0.56, -0.09); g.add(e); } eyes(0.45, -0.22); top = 0.5; }
    if (n === 'turtle') { ell(g, fur(0x4a8a3a), 0.3, [0, 0.06, 0], [1, 0.6, 1]); ell(g, fur(0xb8d070), 0.1, [0, 0.12, -0.34]); eyes(0.16, -0.42, 0.04, 0.02); top = 0.32; }
    if (n === 'owl') { const m = fur(0x8a5a3a); ell(g, m, 0.22, [0, 0.26, 0], [1, 1.15, 0.95]); for (const s of [-1, 1]) { ell(g, std(0xfff4d8), 0.08, [0.08 * s, 0.38, -0.17]); ell(g, eyeM, 0.04, [0.08 * s, 0.38, -0.235]); } ell(g, std(0xf09020), 0.03, [0, 0.31, -0.21]); top = 0.5; }
    g.userData.top = top; return g;
  }
  const GUARD = {}; // name -> { o (group), top }
  for (const n of NAMES) {
    let o = null, top = null;
    const sg = SET.guards && (SET.guards[n] || (Array.isArray(SET.guards) && SET.guards.find(q => q && q.name && q.name.includes(n))));
    if (sg) { o = sg; }
    else if (G['gd_plush_' + n]) { o = G['gd_plush_' + n].scene.clone(true); o.name = 'A2_guard_' + n; OWN.add(o); gate(o); }
    else { o = plush(n); OWN.add(o); gate(o); top = o.userData.top; }
    o.traverse(m => { if (m.isMesh) m.castShadow = true; });
    if (top === null) { const t = o.getObjectByName('Top'); if (t) { o.updateMatrixWorld(true); top = t.getWorldPosition(v3(0, 0, 0)).y - o.getWorldPosition(v3(0, 0, 0)).y; } else { const b = new THREE.Box3().setFromObject(o); top = b.max.y - b.min.y; } }
    GUARD[n] = { o, top, own: !sg, fz: !!(sg || G['gd_plush_' + n]) };
  }
  // a guard this frame: local position, yaw, tilt (x, z), squash (y scale)
  function guard(n, p, ry = PI / 2, o = {}) { const G0 = GUARD[n]; if (!G0) return; const ob = G0.o; ob.position.copy(Ua(p)); ob.rotation.set(o.rx || 0, ry + (G0.fz ? PI : 0), o.rz || 0); const s = o.s ?? 1;
    ob.scale.set(s * (o.sx ?? 1), s * (o.sy ?? 1), s * (o.sx ?? 1)); if (G0.own) show(ob); else ob.visible = true; }
  // the path line: guard k on Spot_(k+1), facing Daniel's door (-X)
  const PATH = NAMES.slice(0, 9);
  // Mia's bed pile (local; the -Z half of her bed so every lens to her face stays clear; duck / bunny / frog / bear on top)
  const PILE = {
    elephant: [17.3, DUVET, -0.6, 0.4, 0.15, 0], penguin: [17.8, DUVET, -1.0, -0.9, 0, 0.35], lion: [18.3, DUVET, -0.5, 2.2, -0.2, 0], unicorn: [18.5, DUVET, -1.05, 0.8, 0, -0.3],
    puppy: [18.95, DUVET, -0.35, -0.3, 0.2, 0.1], cat: [17.0, DUVET, -1.05, 1.4, 0, 0], turtle: [18.0, DUVET, -0.2, 3.0, 0, 0.1], owl: [19.05, DUVET, -0.84, -0.6, 0, 0],
    bear: [18.55, DUVET + 0.05, -0.8, -PI / 2 + 0.35, -0.15, 0.05], duck: [17.55, DUVET + 0.42, -0.75, 0.9, 0.3, 0.2], bunny: [18.05, DUVET + 0.38, -0.55, -0.9, 0, -0.35], frog: [17.25, DUVET + 0.36, -0.55, 2.5, 0.2, 0],
  };
  const pileAt = n => { const q = PILE[n]; return { p: [q[0], q[1], q[2]], ry: q[3], rx: q[4], rz: q[5] }; };
  const showPile = (except = []) => { for (const n of NAMES) if (!except.includes(n)) { const q = pileAt(n); guard(n, q.p, q.ry, { rx: q.rx, rz: q.rz }); } };
  const showLine = (upto = 9) => PATH.slice(0, upto).forEach((n, k) => guard(n, [SPOT[k].x, 0, SPOT[k].z], PI / 2 + 0.25 * (hash(k, 5) - 0.5)));

  // ------------------------------------------------------------------------------------------------ 3. Daniel's throw kit
  const kitM = { stripe: canvasTex(64, 64, (g, w) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, w); g.fillStyle = '#2a3e6a'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 7, w); }) };
  function mkKit(n) {
    const g = new THREE.Group(); g.name = 'A2_' + n; let top = 0.2;
    const real = n === 'pillow' ? G.gd_pillow : n === 'pack' ? G.gd_backpack_float : (G.gd_sneaker || G.shoe);
    if (real) { const o = real.scene.clone(true); if (!G.gd_sneaker && n.startsWith('shoe')) { o.scale.setScalar(1.5); o.traverse(m => { if (m.isMesh && /ShoeUpper/.test(m.material.name)) { m.material = m.material.clone(); m.material.color.set(0xc8332e); } else if (m.isMesh && /ShoeAccent/.test(m.material.name)) { m.material = m.material.clone(); m.material.color.set(0xffffff); } }); }
      g.add(o); const b = new THREE.Box3().setFromObject(o); top = b.max.y; }
    else if (n === 'pillow') { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 0.75), new THREE.MeshStandardMaterial({ map: rep(kitM.stripe, 3, 2), roughness: 0.9 })); m.position.y = 0.06; m.scale.set(1, 1, 1); g.add(m); top = 0.18; }
    else if (n === 'pack') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.9), std(0xd0482a, { roughness: 0.8 })); m.position.y = 0.1; g.add(m); const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.4), std(0x2a2a30)); p.position.set(0, 0.3, 0.2); g.add(p);
      for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.7), std(0x2a2a30)); st.position.set(0.2 * s, 0.29, -0.05); g.add(st); } top = 0.3; }
    else { const red = std(0xc8332e, { roughness: 0.7 }), wh = std(0xf8f8f4, { roughness: 0.5 }); const sole = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.78), wh); sole.position.y = 0.0; g.add(sole);
      const up = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.6), red); up.position.set(0, 0.15, 0.06); g.add(up); const toe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8, 0, 2 * PI, 0, PI / 2), wh); toe.scale.set(1, 0.6, 1); toe.position.set(0, 0.04, -0.24); g.add(toe);
      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.3), wh); lace.position.set(0, 0.27, -0.02); g.add(lace); top = 0.27; }
    g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.top = top; OWN.add(g); gate(g); return g;
  }
  const KIT = { pillow: mkKit('pillow'), pack: mkKit('pack'), shoe1: mkKit('shoe1'), shoe2: mkKit('shoe2') };
  const KITN = ['pillow', 'pack', 'shoe1', 'shoe2'];
  // at night before 25 they rest on furniture: pillow on his bed head, backpack on the bedpost, sneakers on the nightstand
  // r8 fix: all four lie ON his duvet within his reach (they hovered at fixed heights, and the throws started from the doorway)
  const KIT_XZ = { pillow: [-1.8, -0.78, PI / 2], pack: [-1.55, 0.8, 0.3], shoe1: [-2.2, 0.66, 0.2], shoe2: [-2.5, 0.42, -0.1] };
  const kitHome = n => { const q = KIT_XZ[n]; return [[q[0], topAt(q[0], q[1]), q[1]], q[2]]; };
  const KIT_HOME = new Proxy({}, { get: (_, n) => kitHome(n) });
  function kit(n, p, ry = 0, o = {}) { const g = KIT[n]; g.position.copy(Ua(p)); g.rotation.set(o.rx || 0, ry, o.rz || 0); show(g); }

  // ------------------------------------------------------------------------------------------------ 4. the black water's effects
  // ring ripples (sprite decals; the sets' shader rings when SET.ring exists) and bubbles under a foot / a sinking thing
  const ringT = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(200,215,255,0)'); r.addColorStop(0.62, 'rgba(200,215,255,0.55)'); r.addColorStop(0.78, 'rgba(160,180,230,0.25)'); r.addColorStop(1, 'rgba(150,170,220,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const RINGS = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.rotation.x = -PI / 2; m.userData.noRefl = true; E.tagged.push(m); OWN.add(m); gate(m); return m; });
  const bubT = canvasTex(32, 32, (g, w) => { g.strokeStyle = 'rgba(220,235,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 3, 0, 2 * PI); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(w * 0.35, w * 0.3, 4, 4); });
  const bubM = new THREE.SpriteMaterial({ map: bubT, transparent: true, depthWrite: false, fog: false });
  const BUBS = Array.from({ length: 24 }, () => { const s = new THREE.Sprite(bubM); s.userData.noRefl = true; E.tagged.push(s); OWN.add(s); gate(s); return s; });
  let ringN = 0, bubN = 0;
  function ring(x, z, t0, k = 1) { // a ring at local (x, z) that started at shot-local... no: absolute time t0
    const dt = E.T - t0; if (dt < 0 || dt > 2.5) return;
    if (fn('ring')) { fn('ring')(U(x, 0, z).x, U(x, 0, z).z, t0, k); return; }
    const m = RINGS[ringN++ % RINGS.length]; m.position.copy(U(x, WY + 0.01, z)); m.scale.setScalar(k * (0.5 + 1.5 * dt)); m.material.opacity = (1 - dt / 2.5) * 0.9; show(m);
  }
  function bubbles(x, z, t0, dur = 0.8, n = 6, r = 0.25) {
    const dt = E.T - t0; if (dt < 0 || dt > dur + 0.4) return;
    if (fn('bubbles')) { const w = U(x, 0, z); fn('bubbles')(w.x, w.z, t0, dur, r); return; }
    for (let k = 0; k < n; k++) { const s = BUBS[bubN++ % BUBS.length], ph = hash(k, 7) * 0.4, life = 0.35 + 0.2 * hash(k, 8), cyc = ((dt + ph) % life) / life;
      if (dt + ph > dur + 0.2) continue; const a = hash(k, 9) * 2 * PI, rr = r * (0.4 + 0.6 * hash(k, 10));
      s.position.copy(U(x + Math.cos(a) * rr, WY + 0.02 + 0.06 * cyc, z + Math.sin(a) * rr)); s.scale.setScalar(0.04 + 0.03 * hash(k, 11)); s.material.opacity = 1; show(s); }
  }
  // pool-toy bob: y +-0.02 at 0.6 Hz and a +-6 deg tip, each thing its own phase (SET.float when the sets have it)
  const bob = (ph, t = E.T) => ({ y: 0.02 * Math.sin(2 * PI * 0.6 * t + ph * 6), rx: 0.1 * Math.sin(2 * PI * 0.45 * t + ph * 4), rz: 0.1 * Math.sin(2 * PI * 0.52 * t + ph * 9 + 1) });

  // ------------------------------------------------------------------------------------------------ 5. characters
  const pick = (...ids) => ids.find(id => CH[id]) || ids[ids.length - 1];
  const DANPJ = pick('danPJ', 'dan_pj', 'danpj', 'dan'), MIAPJ = pick('miaPJ', 'mia_pj', 'miapj', 'mia');
  const D = () => (CUR.i >= 16 ? DANPJ : 'dan'), M = () => (CUR.i >= 16 ? MIAPJ : 'mia');
  const HY = {}, LEG = {};
  {
    const b = new THREE.Box3();
    for (const id of new Set(['dan', 'mia', 'mom', 'dad', DANPJ, MIAPJ])) {
      const ch = CH[id]; if (!ch) continue; E.resetChar(ch); ch.g.position.set(0, 0, 0); ch.g.updateMatrixWorld(true);
      const hm = ch.P.HeadMesh; if (!hm.geometry.boundingBox) hm.geometry.computeBoundingBox();
      b.copy(hm.geometry.boundingBox).applyMatrix4(hm.matrixWorld); HY[id] = +b.getCenter(v3(0, 0, 0)).y.toFixed(3); LEG[id] = 2 * ch.sc; E.resetChar(ch);
    }
  }
  const F = (k, fb) => (FACES[k] || FACES['dg_' + k.replace(/^f_/, '')]) ? k : fb; // never a blank face
  const FDAZED = F('f_dazed', 'shock');
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const addRot = (ch, k, x, y = 0, z = 0) => ch.P[k].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z)));
  const fwd = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const RYX = PI / 2, RYPX = -PI / 2;                                     // ry facing -X, facing +X
  // kneel (sitting on the heels on a mattress): legs swung back, lowered (s7's)
  const kneel = (id, k = 1) => { const ch = CH[id]; addRot(ch, 'LegL', -1.5 * k, 0, -0.05); addRot(ch, 'LegR', -1.5 * k, 0, 0.05); ch.g.position.y -= 0.62 * k * (ch.sc / CH.dan.sc); };
  // on hands and knees: the body tilted forward ~83 deg about the feet, legs and arms swung down, head up; `p` = where the knees are
  function crawl(id, p, ry, k = 1, o = {}) {
    const ch = CH[id], a = 1.45 * k, Lg = LEG[id] || 0.77, f = fwd(ry), y = topAt(p[0], p[2], p[1]);
    ch.g.position.copy(U(p[0], y, p[2])).addScaledVector(f, -Lg * Math.sin(a) * 0.5).add(v3(0, Lg * (1 - Math.cos(a)) * 0.92, 0));
    ch.g.rotateX(-a); ch.g.userData.noRefl = true;                     // on the bed: no mirrored body under it
    addRot(ch, 'LegL', a * 0.95, 0, -0.06); addRot(ch, 'LegR', a * 0.95, 0, 0.06);
    addRot(ch, 'Head', a * 0.78 + (o.headUp || 0), o.headY || 0, 0);
    // r8 fix: the hands are planted ON the duvet (a step swaps which one is ahead), not swung by a fixed angle
    const sw = o.step ? 0.12 * Math.sin(o.step) : 0, side = v3(Math.cos(ry), 0, -Math.sin(ry));
    ch.g.updateMatrixWorld(true);
    for (const [arm, s, d] of [['ArmL', -1, sw], ['ArmR', 1, -sw]]) {
      const sh = ch.P[arm].getWorldPosition(v3(0, 0, 0)).sub(O), ex = arm === 'ArmR' ? (o.reachR || 0) : (o.reachL || 0);
      const hx = sh.x + f.x * (0.1 + d + 0.25 * ex), hz = sh.z + side.z * 0.04 * s;
      reachTo(ch, arm, U(hx, topAt(hx, hz, y) + 0.04, hz));
    }
  }
  // flat on the floor face down (the faceplant), k 0 standing .. 1 down
  function prone(id, k, lift = 0.2) { const ch = CH[id]; ch.g.rotateX(-PI / 2 * k); ch.g.position.y += lift * k; }
  // lying on the back along +X (head toward +X, the pillow), face up
  function lieX(id, p, lift = 0) { const ch = CH[id]; ch.g.position.copy(Ua(p)); ch.g.quaternion.setFromEuler(_e.set(0, PI / 2, 0)).multiply(_q.setFromEuler(_e.set(PI / 2, 0, 0))); ch.g.position.y += lift; }
  // sitting on a surface at height h (the sit clip keeps the root at standing height: lower by the leg length less half its depth)
  const seatY = (id, h) => h + 0.19 * (CH[id].sc / CH.dan.sc) - (LEG[id] || 0.77);
  // ---------- r8 fix pass: contacts (nobody floats over a bed or hangs in a T-pose; hands land ON something) ----------
  // the soft top of a bed (duvet / mattress / pillow) at local (x, z): a ray straight down onto the bed group, so the act follows
  // whatever duvet sets.js builds (cached per frame: the duvet may be re-draped per shot)
  const _ray = new THREE.Raycaster(), _down = v3(0, -1, 0); let _hcT = -1, SOFT = null; const _hc = new Map();
  const bedOf = x => (x < 8 ? (SET.danBed || (PX.danBed && PX.danBed.g)) : (SET.miaBed || (PX.miaBed && PX.miaBed.g)));
  const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function topAt(x, z, fb = DUVET) {
    if (_hcT !== E.T) { _hc.clear(); _hcT = E.T; }
    const key = x.toFixed(2) + ',' + z.toFixed(2); if (_hc.has(key)) return _hc.get(key);
    const b = bedOf(x); let y = fb;
    if (!SOFT) { SOFT = []; const re = /duvet|blanket|quilt|comforter|sheet|pillow|mattress/i; // the bed groups + any soft bedding sets.js built outside them
      world.traverse(n => { if (n.isMesh && (re.test(n.name) || re.test([].concat(n.material).map(m => (m && m.name) || '').join(' '))) && n.getWorldPosition(v3(0, 0, 0)).distanceTo(O) < 40) SOFT.push(n); }); }
    if (b) { b.updateMatrixWorld(true); _ray.set(U(x, 3.2, z), _down); _ray.far = 3.0;
      const near = SOFT.filter(n => shown(n) && Math.abs(n.getWorldPosition(v3(0, 0, 0)).x - U(x, 0, 0).x) < 6);
      const h = _ray.intersectObjects([b, ...near], true).find(q => q.object.isMesh && shown(q.object) && !/Finial|Post|Rail|Panel|Bead|Slat|Arch|Star|Cap|^Guard/.test(q.object.name));
      if (h) y = h.point.y - O.y; }
    _hc.set(key, y); return y;
  }
  // the footboard's top rail of a bed (local y, x of its centre)
  const RAIL = {};
  function railOf(x) { const k = x < 8 ? 'd' : 'm'; if (RAIL[k]) return RAIL[k]; const b = bedOf(x); let r = { y: 1.27, x: k === 'd' ? -0.4 : 16.4 };
    if (b) { const m = b.getObjectByName('FootRailTop'); if (m) { b.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m); r = { y: bb.max.y - O.y, x: (bb.min.x + bb.max.x) / 2 - O.x }; } }
    return (RAIL[k] = r); }
  // a limb's length (joint pivot to its far end, in the joint's own units), measured once from its mesh
  const LIMB = {};
  function limbLen(ch, k) { const key = ch.id + k; if (LIMB[key]) return LIMB[key]; const j = ch.P[k]; let lo = 0;
    j.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(j.matrixWorld).invert(), bb = new THREE.Box3();
    j.traverse(n => { if (n.isMesh && n !== ch.P.HeadMesh) { if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); bb.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld).applyMatrix4(inv); lo = Math.min(lo, bb.min.y); } });
    return (LIMB[key] = -lo || 1.9); }
  // point limb k (its rest direction is local -Y) at world point `p`; w blends from the clip's pose; returns the reach deficit
  // (world units: > 0 when the target is out of reach)
  const _qa = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _dl = v3(0, 0, 0), _NY = v3(0, -1, 0);
  function reachTo(ch, k, p, w = 1) {
    const j = ch.P[k]; ch.g.updateMatrixWorld(true);
    const pw = j.getWorldPosition(v3(0, 0, 0)); _dl.copy(p).sub(pw); const dist = _dl.length();
    _m4.copy(j.parent.matrixWorld).invert(); _dl.transformDirection(_m4);
    _qa.setFromUnitVectors(_NY, _dl); j.quaternion.slerp(_qa, w); j.updateMatrixWorld(true);
    const ws = v3(0, 0, 0); j.getWorldScale(ws); return dist - limbLen(ch, k) * ws.y;
  }
  // kneeling up on a bed (sitting back on the shins, torso upright, leaning `lean` over the footboard), hands on its top rail
  // unless o.handL / o.handR give other world points (null leaves that arm to the clip). Never a reflection: on a bed over the
  // black floor the mirrored body read as someone under the bed.
  function kneelUp(id, x, z, ry, o = {}) {
    const back = -Math.sin(ry) > 0 ? -1 : 1;                              // facing +X (-PI/2): the shins lie toward -X
    const y = Math.min(topAt(x + back * 0.35, z), topAt(x + back * 0.7, z));
    const ch = S(id, U(x, y, z), ry, { t: o.t, face: o.face, lookAt: o.lookAt, lookW: o.lookW, headX: o.headX, headY: o.headY, calm: true, noRefl: true });
    kneel(id, 1); if (o.yaw) ch.g.rotateY(o.yaw);
    if (o.lean) { addRot(ch, 'Torso', -o.lean, 0, 0); addRot(ch, 'LegL', o.lean, 0, 0); addRot(ch, 'LegR', o.lean, 0, 0); } // the upper body leans, the shins stay flat
    // the shins rest ON the duvet: measure the legs' lowest point and lift / drop the body onto the surface
    ch.g.updateMatrixWorld(true); const lb = new THREE.Box3().setFromObject(ch.P.LegL).union(new THREE.Box3().setFromObject(ch.P.LegR));
    ch.g.position.y += (O.y + y + 0.01) - lb.min.y;
    const r = railOf(x), side = v3(Math.cos(ry), 0, -Math.sin(ry)), f = fwd(ry);   // the body's right / forward in world
    const sw = Math.abs(ch.P.ArmR.getWorldPosition(v3(0, 0, 0)).sub(ch.g.position).dot(side)) || 0.42;  // shoulder half-width: hands straight ahead, not splayed
    const hand = s => U(r.x, r.y + 0.035, z).addScaledVector(side, sw * s);
    // a rigid R6 arm cannot bend: if the rail is closer than an arm's length, sit back until the hands land on its top
    for (let it = 0; it < 3; it++) {
      let def = 0;
      if (o.handL !== null) def = Math.min(def, reachTo(ch, 'ArmL', o.handL || hand(-1), o.wL ?? 1) * (o.handL ? 0 : 1));
      if (o.handR !== null) def = Math.min(def, reachTo(ch, 'ArmR', o.handR || hand(1), o.wR ?? 1) * (o.handR ? 0 : 1));
      if (def > -0.02 || o.fixed) break;
      ch.g.position.addScaledVector(f, def * 1.1);
    }
    return ch;
  }
  // Mia up on her knees at her bed foot, hands on the footboard rail (lines 20-27)
  const miaEdge = (t, o = {}) => kneelUp(M(), MKX, MKZ, RYX, { t, lean: 0.18, lookAt: 'cam', lookW: 0.25, ...o });
  // hunt2 fix (lines 21-27): her hands down by her knees on the duvet, not both arms straight at the lens over the rail (two blocks)
  const MHL = () => U(MKX - 0.38, DUVET - 0.25, MKZ + 0.3), MHR = () => U(MKX - 0.38, DUVET - 0.25, MKZ - 0.3);   // (facing -X her right is -Z)
  // a pose blend: run two pose functions, keep the joint / root transforms of each, slerp between them by w
  const JN = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  function blendPose(id, fa, fb, w) {
    const ch = CH[id], snapP = () => ({ gp: ch.g.position.clone(), gq: ch.g.quaternion.clone(), j: JN.map(k => [ch.P[k].quaternion.clone(), ch.P[k].position.clone()]) });
    if (w <= 0) return fa(); if (w >= 1) return fb();
    fa(); const A = snapP(); fb(); const Bp = snapP();
    ch.g.position.lerpVectors(A.gp, Bp.gp, w); ch.g.quaternion.slerpQuaternions(A.gq, Bp.gq, w);
    JN.forEach((k, i) => { ch.P[k].quaternion.slerpQuaternions(A.j[i][0], Bp.j[i][0], w); ch.P[k].position.lerpVectors(A.j[i][1], Bp.j[i][1], w); });
    return ch;
  }
  // the head-tracking look targets for sub-shots (trk: ['a2dan', [0, dy, 0]])
  TRACK.a2dan = new THREE.Object3D(); TRACK.a2mia = new THREE.Object3D(); TRACK.a2body = new THREE.Object3D(); TRACK.a2hand = new THREE.Object3D();
  const headW = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(ch.P.HeadMesh); return b.getCenter(v3(0, 0, 0)); };
  const tracks = () => { if (CH[D()] && CH[D()].g.userData.active) TRACK.a2dan.position.copy(headW(D())); if (CH[M()] && CH[M()].g.userData.active) { TRACK.a2mia.position.copy(headW(M())); CH[M()].P.ArmR.updateMatrixWorld(true); TRACK.a2hand.position.copy(CH[M()].P.ArmR.localToWorld(v3(0, -1.9, 0))); } };

  // ------------------------------------------------------------------------------------------------ 6. per-frame set state
  const W = (w, n = 0, fb = 0.5) => wd(w, n, fb);                          // local word time in the current line
  const fn = k => (typeof SET[k] === 'function' ? SET[k] : null);       // a sets.js hook (SET.x may also be a published prop)
  const danDoor = () => PX.danDoor || null;
  function setDoor(k) { // 0 closed .. 1 open: swung out through the hall and back against the end wall (hall side)
    if (fn('danDoorOpen')) { fn('danDoorOpen')(k); return; }
    const d = danDoor(); if (d && !REAL) d.rotation.y = -0.95 * PI * clamp(k, 0, 1);
  }
  const wallNode = n => ({ HallWallL_0: PX.L && PX.L[0], HallWallL_1: PX.L && PX.L[1], HallWallL_2: PX.L && PX.L[2], HallWallR_0: PX.R && PX.R[0], HallWallR_1: PX.R && PX.R[1], HallWallR_2: PX.R && PX.R[2], HallCeiling: PX.ceil }[n] || null);
  const hideWalls = (...ns) => { for (const n of ns) { const o = wallNode(n); if (o) hideNow(o); if (n === 'HallWallR_0') { const d = danDoor(); if (d) hideNow(d); } } };
  const glow = (m, k) => { if (!m) return; const mats = [].concat(m.material); mats.forEach(q => { if (q && q.emissive) { if (k > 0 && q.emissive.getHex() === 0) q.emissive.set(0xffc860); q.emissiveIntensity = k; } }); };
  // the frame's state: day / night, the floor, the lamps; called first by every shot
  function setState(o) {
    PX.night = !!o.night; PX.moon = !!o.moon;
    if (o.moon) { MOONL.position.copy(U(7.4, 7.2, -7.0)); MOONL.target.position.copy(U(7.4, 0, 0.6)); MOONL.intensity = 140; }
    if (!REAL) {
      const k = o.night ? (o.front ?? 1) : 0;
      PX.water.userData.on = k; PX.water.scale.set(Math.max(0.001, k), 1, 1); PX.water.position.x = U(lerp(7.2, 8, k), 0, 0).x;
      PX.runner.visible = !o.night;
      if (PX.skyMat) { PX.skyMat.map = o.night ? PX.skyNight : PX.skyEve; PX.skyMat.needsUpdate = true; }
      PX.sconce.forEach(s => glow(s, o.night ? 0 : 1.4));
      if (PX.lampShade) glow(PX.lampShade, o.night ? 1.8 : 0);
      // the floor takes the black-floor palette whatever the look (ASSETS 5.2): glossy black, slow ripples, a moon glint
      const u = PX.water.material.uniforms; u.uDeep.value.set(0x010204); u.uShallow.value.set(0x070a10); u.uGlint.value = 2.5; u.uFmin.value = 0.55; u.uFmax.value = 1.0; u.uFoamK.value = 0; u.color.value.set(0x8a98b8);
    }
    if (PX.livWater) { const u = PX.livWater.material.uniforms; u.uDeep.value.set(0x010204); u.uShallow.value.set(0x070a10); u.uGlint.value = 2.5; u.uFmin.value = 0.55; u.uFmax.value = 1.0; u.uFoamK.value = 0; u.color.value.set(0x8a98b8); }
    // the lamps the story needs whatever set is loaded (the sets' own lamp light, if any, adds to these)
    if (o.night && !REAL) { LAMPD.position.copy(U(-3.9, 1.75, -1.6)); LAMPD.intensity = 5; }
    const nl = o.nightlight ?? 0;
    if (fn('nightlight')) fn('nightlight')(nl);
    else { glow(PX.nightGlow, 1.8 * nl); if (nl > 0) { NIGHT.position.copy(U(19.4, 1.45, -1.7)); NIGHT.intensity = 3.2 * nl; } }
    setDoor(o.door ?? 1);
  }
  function setClock(h, m) { // 11:00
    if (fn('setClock')) { fn('setClock')(h, m); return; }
    const mh = PX.minH, hh = PX.hourH;
    if (mh) mh.rotation.z = -m / 60 * 2 * PI; if (hh) hh.rotation.z = -((h % 12) + m / 60) / 12 * 2 * PI;
  }
  const cam = () => { tracks(); cam0(); };

  // ------------------------------------------------------------------------------------------------ 7. the shots
  // line 14: the duck faceplant, then every guard thrown onto her bed
  const shots = {};
  const DANH = () => HY[D()] || 1.81, MIAH = () => HY[M()] || 1.6;
  const DKX = -0.8, MKX = 17.0, MKZ = 0.2;
  // Mia's duvet (sets.js FIX r8: 'made' by default; 'lap' = folded to her waist, she sits on the sheet at 0.87): 'lap' while she is
  // in bed (17, 18); 'made' (the default) for the kneeling / crawling at the foot (FIX_NOTES_R8 'for act2' 3)
  const lapDuvet = () => { if (fn('miaDuvet')) fn('miaDuvet')('lap'); }, MSEAT = () => (fn('miaDuvet') ? 0.87 : topAt(18.95, 0.12));                                 // r8 fix: where they kneel up behind their footboards
  shots[14] = (u, t, d) => {
    lookAs('evening', U(6, 0, 0)); setState({ night: false, door: 1, nightlight: 1 });
    if (SET.a1DoorLift) SET.a1DoorLift();   // hunt fix: his open door leaf read as a black slab down the left third
    const tDuck = W('duck'), tSent = W('sent'), tFlat = W('flat'), tFace = W('face'), tThrew = W('threw'), tBed = W('bed'), tI = W('i');
    if (t < tI - 0.02) {
      // the evening line on Spot_1..9; the duck squashes under his sneaker on "duck"
      const sq = t > tDuck - 0.05 ? 1 - 0.42 * Math.exp(-(t - tDuck) * 6) * (t < tSent + 0.3 ? 1 : 0) : 1;
      showLine(9);
      const kd = clamp((t - tSent) / 0.45); // the faceplant: frog and bunny knocked about when he lands
      guard('duck', [SPOT[0].x + 0.05 * kd, 0, SPOT[0].z + 0.25 * kd], PI / 2 + 0.8 * kd, { sy: sq, rz: 0.9 * kd });
      const hit = clamp((t - tFlat) / 0.25), bnc = t > tFlat ? Math.abs(Math.sin((t - tFlat) * 9)) * Math.exp(-(t - tFlat) * 4) : 0;
      guard('frog', [SPOT[1].x + 0.3 * hit, 0.12 * bnc, SPOT[1].z - 0.7 * hit], PI / 2 + 1.2 * hit, { rz: 1.4 * hit });
      guard('bunny', [SPOT[2].x + 0.1 * hit, 0.08 * bnc, SPOT[2].z - 0.25 * hit], PI / 2 - 0.5 * hit, { rx: 0.5 * hit });
      if (t < tSent) {
        // he walks out of his door straight onto the duck
        const a = U(-0.6, 0, 0.12), b = U(SPOT[0].x - 0.05, 0, 0.12); E.walk('dan', a, b, clamp(t / Math.max(0.1, tDuck)), t, { face: 'normal' });
      } else {
        const k = clamp((t - tSent) / Math.max(0.2, tFlat - tSent)), kk = k * k; // falling: accelerating, a small bounce on the floor
        const ch = S('dan', U(SPOT[0].x + 0.15, 0, 0.12), RYPX, { t, fall: 0.6 * (1 - kk), face: t > tFace ? (t > tFace + 0.45 ? F('f_c_angry_open', 'worried') : FDAZED) : 'shock' });
        prone('dan', Math.min(1, kk) + (t > tFlat ? 0.03 * Math.sin((t - tFlat) * 14) * Math.exp(-(t - tFlat) * 6) : 0), 0.21);
        addRot(ch, 'ArmL', 2.6 * kk, 0, -0.2); addRot(ch, 'ArmR', 2.6 * kk, 0, 0.2);
        if (t > tFace) addRot(ch, 'Head', 0.85 * snap(u, (tFace + 0.05) / d, 5, 0.5), 0, 0);
      }
    } else {
      // in her doorway, arms full: guards arc from his arms onto her bed, the last on "bed"; then he turns away
      const turn = snap(u, (tBed + 0.35) / d, 4, 0.6), ry = lerp(RYPX, RYPX + PI * 0.8, clamp(turn));
      const order = ['puppy', 'unicorn', 'lion', 'penguin', 'elephant', 'bear', 'frog', 'bunny', 'duck'];
      const tk = k => lerp(tThrew + 0.05, tBed - 0.32, k / (order.length - 1));
      let swing = 0, side = 1;
      const chest = U(15.2 + 0.45, 1.45, 0);
      order.forEach((n, k) => {
        const t0 = tk(k), dt = t - t0, q = pileAt(n), dst = Ua(q.p);
        if (dt < 0) { // still in his arms: a heap in front of his chest (only the next few)
          if (k - order.findIndex((_, j) => t < tk(j)) < 4) { const j = k % 4; guard(n, [15.2 + 0.55, 1.05 + 0.22 * (j % 2) + 0.1 * Math.floor(j / 2), -0.25 + 0.5 * ((j * 0.37) % 1)], RYPX + j, { rz: 0.3 * j }); }
          return;
        }
        if (dt < 0.42) { const f = dt / 0.42, p = chest.clone().lerp(dst, f); p.y += 0.7 * Math.sin(PI * f); guard(n, [p.x - O.x, p.y - O.y, p.z - O.z], q.ry + 6 * f, { rx: 4 * f });
          if (dt < 0.22) { swing = Math.max(swing, 1 - dt / 0.22); side = k % 2 ? -1 : 1; } return; }
        const bn = Math.exp(-(dt - 0.42) * 7) * Math.abs(Math.sin((dt - 0.42) * 14)) * 0.12;
        guard(n, [q.p[0], q.p[1] + bn, q.p[2]], q.ry, { rx: q.rx, rz: q.rz });
      });
      for (const n of ['cat', 'turtle', 'owl']) { const q = pileAt(n); guard(n, q.p, q.ry, { rx: q.rx, rz: q.rz }); }
      const ch = S('dan', U(15.2, 0, 0), ry, { t, face: F('f_c_angry_open', 'worried'), hold: t < tBed ? 0.7 : 0 });
      if (swing > 0) addRot(ch, side > 0 ? 'ArmR' : 'ArmL', 1.6 * swing, 0, 0);
    }
    cam();
  };
  // line 15: Mia screams at him from her doorway; on "No!" the crash, she points at the EMPTY runner
  shots[15] = (u, t, d) => {
    lookAs('evening', U(14, 0, 0)); setState({ night: false, door: 1, nightlight: 1 });
    showPile();
    const tNo = W('no'), tThey = W('they');
    if (tagIs('ots')) S('dan', U(12.2, 0, -0.3), RYPX, { t, face: 'worried', lookAt: Ua([15.8, 1.7, 0]) });
    const st = snap(u, (tNo - 0.05) / d, 6, 0.4);
    const ch = S('mia', U(15.75, 0, 0), RYX, { t, face: F('f_c_scream', 'scared'), point: t > tThey ? snap(u, tThey / d, 5, 0.45) : 0,
      lookAt: t > tThey ? Ua([12.5, 0.2, 0]) : Ua([12.2, 1.8, -0.3]) });
    if (t < tNo) { addRot(ch, 'ArmL', 0.35, 0, -0.25); addRot(ch, 'ArmR', 0.35, 0, 0.25); }  // fists clenched at her sides
    // r8 fix: the point goes down and out to her right, at the empty runner beside her (pointed at the hall it came straight
    // at the lens, one big arm block)
    if (t > tThey) reachTo(ch, 'ArmR', U(14.9, 0.35, -1.15), clamp(snap(u, tThey / d, 5, 0.45)));
    if (t > tNo && t < tNo + 0.3) ch.g.position.y += 0.05 * Math.sin((t - tNo) / 0.3 * PI) * (1 - st * 0.2);      // the stamp
    cam();
  };
  // line 16: sunset -> the floor turns black on "down"; Daniel on his bed; the long lens down the hall to Mia on hers
  shots[16] = (u, t, d) => {
    const tDown = W('down'), dn = clamp((t - tDown) / 1.0), night = t > tDown;
    lookAs(t < tDown + 0.5 ? 'sunset' : 'moonhall', tagIs('win') ? U(7.2, 0, 0) : U(2, 0, 0));
    if (!has('sunset') && t < tDown + 0.5) { EVEL.intensity = 70 * (1 - clamp((t - tDown + 0.3) / 0.8)); hemi.intensity = lerp(0.55, 0.42, dn); }
    setState({ night, front: dn, moon: dn > 0.3, door: 1, nightlight: 1 });
    if (dn > 0.3) MOONL.intensity = 140 * ease(clamp((dn - 0.3) / 0.6));   // hunt fix: the moon (and its glint on the black) snapped on in one frame at dn 0.6
    if (fn('floorFront')) fn('floorFront')('hall', dn, U(7.2, 0, 0));
    if (SET.a1DoorLift) SET.a1DoorLift(); if (SET.a1NoShaft) SET.a1NoShaft();   // hunt fix: black door slab; the shaft wedge flashed for one frame at the look change
    if (night) { key([2.6, 3.4, 1.6], [-0.9, 2.0, 0], 15); /* QA: lower and softer: at 22 from y 4.2 it blew his ceiling out white */ SPILL.position.copy(U(13.8, 3.0, 0)); SPILL.target.position.copy(U(17.4, 1.2, 0.2)); SPILL.intensity = 30; CUR.fill = 0.55; }
    showPile();
    for (const n of KITN) { const h = KIT_HOME[n]; kit(n, h[0], h[1]); }
    // r8 fix: Daniel kneels up on his bed foot, hands on the footboard (he stood on the duvet, arms hanging, and read as floating)
    kneelUp(D(), DKX, 0, RYPX, { t, face: 'worried', lookAt: t > W('she') - 0.2 ? Ua([16.8, 2.0, 0.2]) : 'cam', lookW: 0.8, lean: 0.12 });
    // Mia kneeling on her bed foot the same way, the pile beside her
    kneelUp(M(), MKX, MKZ, RYX, { t, face: 'scared', lookAt: Ua([-0.9, 2.4, 0]), lean: 0.1 });
    cam();
  };
  // line 17: 11:00 on the clock; the nightlight flickers and dies on "died"
  shots[17] = (u, t, d) => {
    lapDuvet();
    const tN = W('nightlight'), tD = W('died'), dead = t > tD;
    const fl = t < tN ? 1 : t < tD ? (0.55 + 0.45 * Math.sign(Math.sin((t - tN) * 46)) * (hash(Math.floor((t - tN) * 20), 3) > 0.35 ? 1 : 0.2)) : 0;
    lookAs(dead ? 'dark' : 'moonhall', U(19, 0, -1));
    if (!has('dark')) { hemi.intensity = dead ? 0.22 : 0.3; MOONL.intensity = 0; }
    setState({ night: true, door: 0, nightlight: fl, moon: false });
    showPile();
    setClock(11, Math.min(0, -2 + 2 * clamp((t - W('eleven')) / 0.12)) + 0);
    // QA: lying flat she read as two huge leg blocks with the hair over her face; now she sits up against the pillow (as act1's 8a
    // and 18a), eyes on the nightlight; on "died" she jerks, eyes wide (f_c_terror), and looks to the lens
    const jerk = t > tD ? snap(u, (tD + 0.04) / d, 6, 0.45) : 0;
    const ch17 = S(M(), U(19.2, seatY(M(), MSEAT()), 0.12), RYX - 0.5, { t, sit: true, face: t > tD + 0.04 ? F('f_c_terror', 'scared') : 'worried', calm: true,
      lookAt: t > tD ? 'cam' : Ua([19.55, 1.15, -2.05]), lookW: t > tD ? 0.8 : 0.6 });
    ch17.g.rotateX(0.12 * (1 - clamp(jerk))); ch17.g.userData.noRefl = true;
    addRot(ch17, 'ArmL', -1.3, 0, -0.1); addRot(ch17, 'ArmR', -1.3, 0, 0.1);   // r8: hands in her lap (the sit clip's raised arms hid her face from the S21 lens)
    key([17.6, 3.6, -3.8], [19.3, 1.6, 0.0], dead ? 5 : 9);
    if (dead) { SPILL.position.copy(U(13.8, 3.0, 0)); SPILL.target.position.copy(U(18.8, 1.0, 0)); SPILL.intensity = 22; CUR.fill = 0.35; }
    cam();
  };
  // line 18: "DANNY!" sitting up in the dark (crash); then she starts crawling down the bed toward the door
  shots[18] = (u, t, d) => {
    lapDuvet();
    lookAs('dark', U(18, 0, 0)); if (!has('dark')) hemi.intensity = 0.24;
    setState({ night: true, door: 0, nightlight: 0 });
    SPILL.position.copy(U(13.8, 3.0, 0)); SPILL.target.position.copy(U(18.8, 1.0, 0)); SPILL.intensity = 26; CUR.fill = 0.55;
    showPile();
    const tIm = W("i'm");
    // r8 fix: sitting up -> onto all fours is a 0.35 s blend that starts with the lens' rise on "I'm" (the pose popped forward
    // into the lens), and she only starts to crawl once the lens is above her
    const sitP = () => {
      const up = snap(u, 0.02, 7, 0.45);
      // no hands-up-at-the-lens (two huge arm blocks in the crash CU): she pushes up on both hands, planted on the duvet
      const ch = S(M(), U(19.2, seatY(M(), MSEAT()), 0.12), RYX, { t, sit: true, face: F('f_c_scream', 'scared'), lookAt: 'cam', lookW: 0.6, noRefl: true });
      ch.g.rotateX(lerp(0.9, 0, clamp(up)));                              // bolting upright from the pillow
      for (const [arm, s] of [['ArmL', 1], ['ArmR', -1]]) reachTo(ch, arm, U(19.15, topAt(19.15, 0.12 + 0.34 * s) + 0.03, 0.12 + 0.34 * s));   // hunt fix: hands in closer (0.5 splayed them into two corner blocks)
      return ch; };
    const crawlP = () => { const k = clamp((t - tIm - 0.3) / Math.max(0.3, d - tIm - 0.3)), x = lerp(19.15, 17.8, k);
      S(M(), U(0, 0, 0), RYX, { t, face: F('f_c_wail', 'scared'), noRefl: true }); crawl(M(), [x, DUVET, 0.2], RYX, 1, { step: Math.max(0, t - tIm - 0.3) * 9, headUp: 0.1 }); };
    blendPose(M(), sitP, crawlP, ease(clamp((t - tIm + 0.02) / 0.35)));
    cam();
  };
  // line 19: his bed foot at the door; he leans over and opens it from the duvet (it swings OUT into the hall)
  shots[19] = (u, t, d) => {
    lookAs('moonhall', U(-1, 0, 0));
    const tOp = W('opened'), dk = t < tOp - 0.25 ? 0 : clamp((t - tOp + 0.25) / 0.5), door = ease(dk); // QA: 0.7 -> 0.5 s, the slab clears the lens sooner
    setState({ night: true, door, nightlight: 0 });
    for (const n of KITN) { const h = KIT_HOME[n]; kit(n, h[0], h[1]); }
    if (!has('moonhall') && door > 0.02) { DOORB.position.copy(U(3.6, 3.4, 0.6)); DOORB.target.position.copy(U(-1.2, 1.4, 0)); DOORB.intensity = 30 * door; }
    CUR.fill = 0.3;
    // r8 fix: kneeling up on the bed foot (hands on the footboard); on "leaned" he leans out and his right hand takes the knob,
    // follows it as the door swings out, and lets go back onto the rail
    const lean = clamp(snap(u, (W('leaned') - 0.05) / d, 4, 0.55)), hd = danDoor();
    let knob = null; if (hd) { hd.updateMatrixWorld(true); knob = hd.localToWorld(v3(-0.16, 1.32, -1.55)); }
    const onKnob = knob && t > W('leaned') && door < 0.55 ? clamp((t - W('leaned')) / 0.3) : 0;
    kneelUp(D(), DKX + 0.1 * lean, 0, RYPX, { t, face: door > 0.5 ? F('f_c_brave', 'worried') : (lean > 0.3 ? 'worried' : 'scared'), lean: 0.1 + 0.32 * lean,
      handR: onKnob > 0 ? knob : undefined, wR: 1, lookAt: door > 0.4 ? Ua([8, 1.6, 0]) : (t < W('leaned') - 0.2 ? 'cam' : knob || Ua([0.2, 1.3, -0.5])), lookW: t < W('leaned') - 0.2 ? 0.7 : 1 });
    key([3.4, 4.0, -1.5], [-0.6, 2.0, 0], 20); CUR.fill = 0.5;
    cam();
  };
  // line 20: the POV down the moonlit black hall; then the long lens to Mia crawling to the edge of her bed
  shots[20] = (u, t, d) => {
    lookAs('moonhall', U(8, 0, 0)); setState({ night: true, door: 1, moon: true });
    showPile();
    // r8 fix: she crawls on all fours (hands planted on the duvet) to the foot, and on "edge" comes up onto her knees behind the
    // footboard, hands on its rail (head-on, the all-fours pose was a flat slab with two arm blocks over the footboard)
    const tM = W('mia'), tE = W('edge'), k = clamp((t - tM) / Math.max(0.3, tE - tM)), x = lerp(17.9, MKX + 0.35, k);
    blendPose(M(), () => { S(M(), U(0, 0, 0), RYX, { t, face: F('f_c_wail', 'scared'), noRefl: true }); crawl(M(), [x, DUVET, MKZ], RYX, 1, { step: t * 8, headUp: 0.15 }); },
      () => miaEdge(t, { face: F('f_c_wail', 'scared') }), clamp((t - tE + 0.1) / 0.35));
    SPILL.position.copy(U(13.8, 3.0, 0)); SPILL.target.position.copy(U(18.8, 1.0, 0)); SPILL.intensity = 26;
    cam();
  };
  // line 21: ECU insert 1 of 3: her hand pats toward the edge; black water an inch below
  shots[21] = (u, t, d) => {
    lookAs('moonhall', U(8, 0, 0)); setState({ night: true, door: 1, moon: true });
    SPILL.position.copy(U(13.8, 3.0, 0)); SPILL.target.position.copy(U(18.8, 1.0, 0)); SPILL.intensity = 26;
    showPile();
    // her right hand pats over the footboard, feeling for where the bed ends; the left grips the rail
    const pat = Math.max(0, Math.sin(t * 7)), r = railOf(MKX);
    miaEdge(t, { face: F('f_c_wail', 'scared'), lean: 0.3, handL: MHL(), handR: U(r.x - 0.32 - 0.08 * Math.sin(t * 2.3), r.y - 0.12 + 0.1 * pat, MKZ - 0.35) });
    cam();
  };
  // line 22: "MIA, STOP!" (crash on STOP); then Mia at the very edge, eyes shut, screaming, one hand out over the water
  shots[22] = (u, t, d) => {
    const isDan = tagIs('dan');
    lookAs(isDan ? 'moonhall' : 'dark', isDan ? U(0, 0, 0) : U(16.5, 0, 0));
    setState({ night: true, door: 1, moon: isDan });
    showPile();
    if (isDan) {
      // r8 fix: kneeling up on the bed foot, both hands gripping the footboard rail, leaning out over it to yell (no cupped hands:
      // the crash-in made them two huge blocks at the lens, and the pose read as a floating T)
      const tStop = W('stop'), jolt = t > tStop ? Math.exp(-(t - tStop) * 6) * Math.sin(clamp((t - tStop) / 0.25) * PI) : 0;
      kneelUp(D(), DKX, 0, RYPX, { t, face: F('f_c_scream', 'shock'), lookAt: Ua([16, 2.0, 0]), lean: 0.22 + 0.12 * jolt });
      CUR.fill = 0.4;
    } else {
      SPILL.position.copy(U(13.8, 3.0, 0)); SPILL.target.position.copy(U(17.8, 1.0, 0)); SPILL.intensity = 26; CUR.fill = 0.55;
      miaEdge(t, { face: F('f_c_wail', 'scared'), lean: 0.22, headX: -0.12, handL: MHL(), handR: MHR() });
    }
    if (isDan) key([4.0, 4.2, -1.0], [-0.3, 2.2, 0], 22); else key([13.6, 3.6, 1.2], [16.2, 1.7, 0.2], 18);
    cam();
  };
  // line 23: Mom and Dad on the couch island downstairs, the black stairs; then Daniel: "me or nobody"
  shots[23] = (u, t, d) => {
    if (tagIs('liv')) {
      lookAs('moonhall', FRAMES.A2LIV.clone()); setState({ night: true, door: 1 });
      const L = (x, y, z) => v3(x, y, z).add(FRAMES.A2LIV);
      if (!has('moonhall')) { MOONL.position.copy(L(3.5, 7, 7)); MOONL.target.position.copy(L(-0.5, 1, -3)); MOONL.intensity = 70; }
      KEYL.position.copy(L(1.5, 4.5, 2.5)); KEYL.target.position.copy(L(0, 2.0, -3.5)); KEYL.intensity = 22;
      CUR.fill = 0.45;
      const tStuck = W('stuck'), rise = t > tStuck ? Math.sin(clamp((t - tStuck) / 0.9) * PI) : 0;
      for (const [id, x, ry] of [['mom', -1.0, PI - 0.15], ['dad', 1.0, PI + 0.12]]) {
        if (!CH[id]) continue;
        const r = id === 'dad' ? rise : 0;
        const ch = S(id, L(x, seatY(id, 0.85) + 0.25 * r, -3.45), ry, { t, sit: true, face: id === 'mom' ? 'worried' : (t > tStuck + 0.7 ? 'sad' : 'worried'), lookAt: L(-4.6, 2.2, 0.4), lookW: 0.9 });
        addRot(ch, 'LegL', 0.55 * (1 - r), 0, -0.05); addRot(ch, 'LegR', 0.55 * (1 - r), 0, 0.05);       // knees hugged up on the cushions
        // r8 fix: hands on the hugged-up knees (Mom's arms went up over her head, Dad's out in front)
        ch.g.updateMatrixWorld(true);
        for (const [arm, leg] of [['ArmL', 'LegL'], ['ArmR', 'LegR']]) {
          const kn = ch.P[leg].localToWorld(v3(0, -limbLen(ch, leg) * 0.8, 0)); kn.y += 0.06; reachTo(ch, arm, kn, id === 'dad' ? 1 - 0.6 * r : 1); }
      }
    } else {
      lookAs('moonhall', U(0, 0, 0)); setState({ night: true, door: 1, moon: true });
      const tMe = W('me');
      kneelUp(D(), DKX, 0, RYPX, { t, face: t > tMe ? F('f_c_brave', 'worried') : 'worried', headX: t < W('or') - 0.6 ? 0.35 * snap(u, 0.08, 4, 0.6) : 0, lookAt: t > W('it') + 0.4 ? Ua([10, 1.8, 0]) : undefined, lean: 0.15 });
      CUR.fill = 0.4;
    }
    if (!tagIs('liv')) key([3.8, 4.2, -1.6], [-0.3, 2.2, 0], 22);
    cam();
  };
  // line 24: the empty black hall door to door; then the pile on her bed, Mia from behind, his warm doorway far off
  shots[24] = (u, t, d) => {
    lookAs('moonhall', U(8, 0, 0)); setState({ night: true, door: 1, moon: true });
    showPile();
    miaEdge(t, { face: F('f_c_wail', 'scared'), lean: 0.22, lookAt: Ua([0, 2, 0]), lookW: 0.6, handL: MHL(), handR: MHR() });
    kneelUp(D(), DKX, 0, RYPX, { t, face: 'worried', lookAt: Ua([16, 2, 0]), lean: 0.15 });
    if (tagIs('pile')) { SPILL.position.copy(U(13.8, 3.0, 0)); SPILL.target.position.copy(U(18.0, 1.0, -0.5)); SPILL.intensity = 28; CUR.fill = 0.3; }
    CUR.fill = Math.max(CUR.fill || 0, 0.5);
    cam();
  };
  // line 25: he throws his own stuff out the door; each lands on its word and floats in a line toward the window
  const LAND = ['pillow', 'backpack', 'two', 'shoes'];
  // the throws: each thing is picked up off his duvet (grab), held up beside his head (wind-up), thrown from his hand out the door
  // (release 0.34 s before its word) and lands on its word on the water, then bobs with a ring
  const THR = () => KITN.map((n, k) => { const tl = W(LAND[k]), t0 = tl - 0.34, arm = n === 'shoe2' ? 'ArmL' : 'ArmR';
    const tg = n === 'pillow' ? t0 - 0.5 : n === 'shoe2' ? W(LAND[2]) - 0.34 - 0.36 : t0 - 0.36; return { n, k, tl, t0, tg, arm }; });
  function armGoal(arm, t) { // the world point this arm reaches for at t (null: back on the rail)
    const s = arm === 'ArmR' ? 1 : -1, home = q => Ua(kitHome(q.n)[0]).add(v3(0, 0.12, 0));
    for (const q of THR()) { if (q.arm !== arm) continue;
      if (t >= q.tg - 0.22 && t < q.tg) return home(q);
      if (t >= q.tg && t < q.t0 - 0.1) return home(q).lerp(U(DKX - 0.35, 2.35, 0.55 * s), ease(clamp((t - q.tg) / Math.max(0.1, q.t0 - 0.1 - q.tg))));
      if (t >= q.t0 - 0.1 && t < q.t0 + 0.28) return U(DKX - 0.35, 2.35, 0.55 * s).lerp(U(0.6, 1.55, 0.3 * s), ease(clamp((t - q.t0 + 0.1) / 0.3))); }
    return null;
  }
  function kitThrow(t, ch) {
    const out = {};
    for (const q of THR()) { const { n, k, tl, t0, tg, arm } = q, dst = THROW[k].clone();
      if (t < tg) { const h = kitHome(n); kit(n, h[0], h[1]); continue; }
      if (t < t0) { const hp = ch.P[arm].localToWorld(v3(0, -limbLen(ch, arm), 0)).sub(O); kit(n, [hp.x, hp.y - 0.14, hp.z], kitHome(n)[1] + 2 * clamp((t - tg) / 0.4)); continue; }
      if (t < tl) { const f = (t - t0) / 0.34, a = U(-0.2, 1.95, arm === 'ArmR' ? 0.35 : -0.35).sub(O), p = a.lerp(v3(dst.x, WY, dst.z), f); p.y += 0.7 * Math.sin(PI * f); kit(n, [p.x, p.y, p.z], 4 * f, { rx: 3 * f }); out.flying = true; continue; }
      const b = bob(k * 0.37), dip = 0.08 * Math.exp(-(t - tl) * 5);
      kit(n, [dst.x, WY - 0.04 + b.y - dip, dst.z], [0.2, -0.3, 0.15, -0.1][k], { rx: b.rx, rz: b.rz }); ring(dst.x, dst.z, E.T - (t - tl), 0.9); }
    return out;
  }
  shots[25] = (u, t, d) => {
    lookAs('moonhall', U(1.5, 0, 0)); setState({ night: true, door: 1, moon: true });
    const gR = armGoal('ArmR', t), gL = armGoal('ArmL', t), busy = gR || gL;
    const ch = kneelUp(D(), DKX, 0, RYPX, { t, face: F('f_c_brave', 'worried'), lookAt: gR && t < W('pillow') - 0.4 ? gR : Ua([4, 0.3, 0]), lookW: 0.8,
      lean: busy ? 0.24 : 0.16, yaw: gR ? 0.25 * Math.sin(PI * clamp((t - W('own')) / 1.2)) : 0, handR: gR || undefined, handL: gL || undefined });
    kitThrow(t, ch);
    CUR.fill = 0.35;
    key([3.5, 4.0, -1.0], [-0.4, 2.0, 0], 22); CUR.fill = 0.5;
    cam();
  };
  // line 26: the jumps: bed foot -> pillow -> backpack -> shoe -> shoe, each landing on its word; dips, ring, bubbles under his foot
  shots[26] = (u, t, d) => {
    lookAs('moonhall', U(3.4, 0, 0)); setState({ night: true, door: 1, moon: true });
    hideWalls('HallWallR_0', 'HallWallR_1');
    const LW = ['pillow', 'backpack', 'shoe', 'shoe#1'], TL = LW.map(w => (w.includes('#') ? W('shoe', 1) : W(w)));
    const tJ = W('jumped');
    // where his feet are: on the bed foot, then each item; the take-off is just after the previous landing (pure function of the words)
    const stops = [v3(DKX, topAt(DKX, 0), 0)].concat(THROW.map((p, k) => v3(p.x, WY + KIT[KITN[k]].userData.top - 0.06, p.z)));
    const tland = [-1, ...TL], toff = k => (k === 0 ? Math.max(tJ, TL[0] - 0.5) : Math.max(TL[k - 1] + 0.06, TL[k] - 0.42));
    let seg = 0; for (let k = 0; k < 4; k++) if (t >= toff(k)) seg = k + 1;
    let p, air = 0, legs = 0;
    if (seg === 0) { p = stops[0].clone(); legs = 0.6 * snap(u, Math.max(0, toff(0) - 0.3) / d, 5, 0.5); }
    else {
      const k = seg - 1, a = stops[k], b = stops[k + 1], t0 = toff(k), t1 = TL[k];
      if (t < t1) { const f = clamp((t - t0) / Math.max(0.08, t1 - t0)); p = a.clone().lerp(b, f); p.y += (0.9 + 0.3 * (k === 0 ? 0 : 1)) * Math.sin(PI * f); air = Math.sin(PI * f); }
      else p = b.clone();
    }
    // each item: bob; dip 0.06-0.12 under him when he lands; bubbles only under his foot
    KITN.forEach((n, k) => {
      const dst = THROW[k], tl = TL[k], on = t >= tl && (k === 3 || t < toff(k + 1)), b = bob(k * 0.37);
      const dip = t >= tl ? 0.1 * Math.exp(-(t - tl) * 4) + (on ? 0.04 : 0) : 0;
      kit(n, [dst.x, WY - 0.04 + b.y - dip, dst.z], [0.2, -0.3, 0.15, -0.1][k], { rx: b.rx * (on ? 0.4 : 1), rz: b.rz * (on ? 0.4 : 1) });
      if (t >= tl) ring(dst.x, dst.z, E.T - (t - tl), 1.0);
      if (on) bubbles(dst.x, dst.z, E.T - (t - tl), 0.8, 7, 0.3);
    });
    if (seg > 0 && t >= TL[seg - 1]) p.y -= 0.1 * Math.exp(-(t - TL[seg - 1]) * 4) + 0.04;
    const ch = S(D(), U(p.x, p.y, p.z), RYPX, { t, face: seg >= 3 ? 'scared' : F('f_c_brave', 'worried'), lookAt: Ua([p.x + 3, 0.4, 0]) });
    // r8 fix: arms swing forward-up through each jump and come down on the landing (they were held straight out, a T)
    // hunt2 fix: in the air the arms go UP over his head (raised forward or swung back they are foreshortened stubs at the
    // shoulders from this frontal lens: a T-pose); on the bed foot a small swing back for the take-off
    const up = 2.75 * Math.min(1, air * 1.7);
    addRot(ch, 'ArmL', up - 0.35 * legs, 0, -0.12); addRot(ch, 'ArmR', up - 0.35 * legs, 0, 0.12);
    if (seg === 0) ch.g.userData.noRefl = true;                               // still on his bed
    addRot(ch, 'LegL', 0.9 * air + legs, 0, 0); addRot(ch, 'LegR', -0.4 * air + legs * 0.6, 0, 0);
    if (seg === 0) ch.g.position.y -= 0.12 * legs;
    TRACK.a2body.position.copy(U(p.x, 0.55 * p.y, p.z)); // QA: the lens follows x fully, the jump height only half
    key([p.x + 1.5, 4.6, 3.2], [p.x, 1.6, 0], 28); CUR.fill = 0.6;
    cam();
  };
  // line 27: Mia sees him coming (OTS down the hall); she stops screaming and freezes, her hand pulled back
  shots[27] = (u, t, d) => {
    const isOts = tagIs('ots');
    lookAs(isOts ? 'moonhall' : 'dark', U(12, 0, 0)); setState({ night: true, door: 1, moon: true });
    SPILL.position.copy(U(13.8, 3.0, 0)); SPILL.target.position.copy(U(17.8, 1.0, 0)); SPILL.intensity = 26; if (!isOts) CUR.fill = 0.55;
    showPile();
    // his things on the water (the pillow starts to sink: three seconds after he stood on it)
    KITN.forEach((n, k) => { const dst = THROW[k], b = bob(k * 0.37), sink = k === 0 ? clamp((E.T - (E.shotStart(26) + 0.4) - 3.0) / 1.5) * 0.12 : 0;
      kit(n, [dst.x, WY - 0.04 + b.y - sink - (k === 3 ? 0.05 : 0), dst.z], [0.2, -0.3, 0.15, -0.1][k], { rx: b.rx, rz: b.rz }); });
    const wob = Math.sin(t * 5.5) * 0.12;
    const dch = S(D(), U(THROW[3].x, WY + KIT.shoe2.userData.top - 0.1, 0), RYPX, { t, face: 'scared', lookAt: Ua([16.5, 2.0, 0]) });
    addRot(dch, 'ArmL', 0.1, 0, -0.3 + 0.5 * wob); addRot(dch, 'ArmR', 0.1, 0, 0.3 + 0.5 * wob); addRot(dch, 'LegR', 0.5, 0, 0.1); dch.g.rotateZ(wob * 0.25); // r8 fix: arms half out for balance (were straight out, a T)
    const tStop = W('stopped'), fz = snap(u, (tStop + 0.05) / d, 6, 0.5);
    // r8 fix: up on her knees at the footboard (was the flat all-fours slab); she freezes: leans back off the rail, hands still on it
    miaEdge(t, { face: isOts ? F('f_c_wail', 'scared') : (t < W('froze') - 0.04 ? F('f_c_scream', 'scared') : F('f_c_gasp', 'shock')), lean: lerp(0.24, 0.08, clamp(fz)),
      lookAt: Ua([6, 1.8, 0]), lookW: 0.9, handL: MHL(), handR: MHR() });
    if (isOts) key([9.0, 4.5, 2.0], [6.6, 2.0, 0], 26); else key([13.6, 3.6, 1.2], [16.2, 1.7, 0.2], 18);
    cam();
  };

  // ------------------------------------------------------------------------------------------------ 8. the cut (sub-shots)
  // docs/shotlist_r8.md S17-S33 (the r8 cut; runnable form web/test/sl_r8.js SUB[14..27]). fr 'UP' = FRAMES.UP (hall x 0..16,
  // z +-2.2; Daniel's room x < 0, Mia's x > 16.2). The project lens (CAM.fov 85) everywhere: no fov / crash / roll / talk here.
  // Zoom is a dolly (B.crashIn / B.pullOut), every move a beat keyed on its word. The drift is always one of three bounded wanders
  // (the engine drift orbits round L, so a far L would walk the lens through the walls): D0 near L, DF far L, DR dread creep.
  const { B } = E;
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  // a steady one-way drift (no zero crossings: the wander presets measured 0.08-0.14 fw/s median on the 360 clip, under the
  // reference's 0.2-0.34) for the shots whose lens has room to travel ~0.5 u
  // the wander's push scales the lens-to-L distance, and its phase comes from the GLOBAL segment index (it changes when another
  // act adds a cut): with a far L (or a far lookTo) keep its push near 0, or the lens lands a metre or more off its key
  const DFF = { v: 0.2, yaw: 0.12, pitch: 0.1, push: 0.03, mode: 'wander' };
  const DD = (yaw = 0.3, pitch = 0.1, push = 0.15, v = 0.22) => ({ v, yaw, pitch, push });
  const HM = 0.41;                                                                            // Mia's head mesh (head: framing)
  const sub = {
    14: [
      // S17 ground level at the duck: he walks out onto it, the squeak, flat on his face toward the lens; rise on "sent"
      { fr: 'UP', P: [3.3, 0.4, -1.0], L: [1.0, 0.45, 0.0], drift: D0,   // the frog (Spot_2) sits at the right edge, not over him
        beats: [{ at: 'sent', P: [4.2, 0.9, -0.6], lookTo: [2.4, 0.7, 0.0], dur: 0.7, ease: 'out' }] },
      // S18 past her headboard: the guards land on her bed in the foreground, Daniel throwing in her doorway
      { at: 'i', tag: 'throw', fr: 'UP', P: [20.7, 3.1, 1.45], L: [16.2, 1.45, 0.0], drift: DD(0.6, 0.15, 0.2, 0.3), beats: [B.crane('guard', -8, { dur: 0.6 })] },
    ],
    // S19 CRASH 1: Mia in her doorway; dolly crash on "No!", snap pull-out + crane on "They"
    15: [
      { tag: 'ots', fr: 'UP', trk: ['mia', [0, 1.5, 0], 1], L: [0, 0, 0], a: -75, e: 6, head: 0.06, hm: HM, drift: D0, dof: true,
        beats: [B.crashIn('no', 0.26, { lead: -0.06, dur: 0.42 }), B.pullOut('they', 3.0, 12, { dur: 0.55 })] },
    ],
    // S20 from the window: the sun goes, whip down to the black floor, whip to his bed, whip to hers, push on "hers"
    16: [
      // r8 fix: on "I" the lens travels up the hall to him (he was a 4 % speck in a dark doorway, his mirror image under the
      // bed), on "she" it travels down the hall to her; both stay in W (~5 %), the push on "hers" lands as before
      { tag: 'win', fr: 'UP', P: [7.5, 1.0, 1.1], L: [7.2, 2.7, -2.2], drift: { v: 0.15, yaw: 0.05, pitch: 0.06, push: 0.03, mode: 'wander' },
        beats: [B.whipTo('down', [5.4, 0.55, 0.3], { dur: 0.6, ease: 'out' }),   /* hunt fix: aimed at y 0 the frame was 60 % black floor (luma 60) */ { at: 'i', P: [4.3, 2.05, 0.75], lookTo: [-0.9, 2.1, 0.0], dur: 0.6, ease: 'inOut' },
          { at: 'she', P: [11.6, 2.05, -0.55], lookTo: [17.0, 2.0, 0.2], dur: 0.5, ease: 'inOut' }, B.push('hers', 0.75, 0.8, { ease: 'out' })] },
    ],
    // S21 DREAD 2: the clock and the nightlight in the foreground, Mia beyond; near-still; it dies on "died"
    17: [
      { fr: 'UP', P: [20.45, 1.3, -3.05], L: [19.3, 1.7, 0.1], drift: DR },
    ],
    // S22 CRASH 2: opens moving into "DANNY!"; on "I'm" a snap up and round to her -Z side as she crawls for the door
    // (crawl() places the model, so L stays explicit: no trk on 'mia')
    18: [
      { fr: 'UP', L: [19.2, 2.1, 0.1], a: -90, e: 5, head: 0.085, hm: HM, drift: { v: 0.18, yaw: 0.25, pitch: 0.1, push: 0.12, mode: 'wander' }, dof: true,
        // on "I'm": a snap up and back over her +Z shoulder, she crawls away toward her door and the black hall beyond it
        beats: [B.crashIn(0, 0.34, { dur: 0.42, ease: 'out' }), B.pullOut("it's", 1.5, 0, { dur: 0.6 }), { at: "i'm", P: [18.7, 3.5, 1.35], lookTo: [16.4, 1.1, 0.1], dur: 0.7, ease: 'out' }] },
    ],
    // S23 (line 19 + line 20 to "Mia"): his bed at his door, orbit as he leans, travel through the doorway as it opens, then
    // forward and down over the moonlit black hall
    19: [
      { fr: 'UP', P: [-3.5, 2.5, 3.6], L: [-0.8, 1.9, 0.1], drift: { v: 0.1, yaw: 0.1, pitch: 0.05, push: 0.05, mode: 'wander' },   // low: more swung his open door slab across the hall view
        // r8 fix: the travel to the doorway rises behind him first (straight, it flew through his head and back now that he
        // kneels at the footboard, and past the open door's hinge edge), then goes over his left shoulder and down through the
        // doorway's centre on "it"
        // style QA (docs/QA_STYLE_R8.md): the shot opened with a 1.8 s locked frame (0.01 fw/s, the reference never stops):
        // a short settling push toward him from the cut fills it
        beats: [B.push('my', 0.8, 1.8, { ease: 'out' }), B.orbit('leaned', -40, { dur: 0.8 }), { at: 'opened', P: [-2.4, 3.6, -0.45], dur: 0.5, ease: 'inOut' },
          B.whipTo('opened', [9.0, 0.6, -0.4], { dur: 0.6 }), { at: 'it', lead: 0.1, P: [1.1, 1.75, 0.0], dur: 0.7, ease: 'inOut' }] },
    ],
    20: [
      { cont: true, tag: 'pov', beats: [{ at: 'black', P: [2.4, 1.0, 0.0], lookTo: [9.0, 0.3, -0.2], dur: 0.8, ease: 'out' }] },
      // S24 DREAD 3 (line 20 "Mia..." + line 21): low over the black water at her doorway, dissolved in during S23's descent; creep
      { at: 'mia', fr: 'UP', P: [13.35, 0.45, 0.95], L: [16.0, 1.6, 0.2], dis: 0.12, drift: DR,
        beats: [B.push('crawling', 0.72, 2.4, { ease: 'inOut' })] },
    ],
    21: [{ cont: true }],
    // S25 CRASH 3: Daniel at his doorway, dolly crash on "STOP!", snap pull-out before the cut;  S26 Mia at the edge, orbit on "loud"
    22: [
      { tag: 'dan', fr: 'UP', L: [-0.1, 2.1, 0.0], a: 90, e: -8, head: 0.07, drift: D0, dof: true,
        beats: [B.crashIn('stop', 0.3, { lead: -0.1, dur: 0.45 }), B.pullOut('stop', 2.6, 10, { lead: 0.42, dur: 0.38 })] },
      { at: 'she', tag: 'mia', fr: 'UP', L: [15.95, 1.9, 0.3], a: -95, e: -6, head: 0.09, hm: HM, drift: DD(-0.5, 0.3, 0.2, 0.3),   // drifts back against the orbit (with it, her doorjamb cut her face)
        beats: [B.orbit('loud', 20, { dur: 0.6 })] },
    ],
    // S27 downstairs, high on the couch island and the black stairs;  S28 "me or nobody": snap pull-out + crane, alone in the hall
    23: [
      { tag: 'liv', fr: 'LIV', P: [4.4, 3.2, 3.0], L: [-1.6, 1.4, -2.8], drift: DFF, beats: [B.crane('stuck', -12, { dur: 0.7 }), B.push('stuck', 0.8, 0.8)] },
      { at: 'it', tag: 'dan', fr: 'UP', L: [-0.3, 2.1, 0.0], a: 92, e: -6, head: 0.15, drift: DD(0.2, 0.2, 0.1, 0.3),
        beats: [B.pullOut('nobody', 3.3, 28, { dur: 0.6, lead: -0.05 })] },
    ],
    // S29 over her pillow: the pile, Mia's back; whip down the hall to his warm doorway on "where" (dissolved in mid pull-out)
    24: [
      { tag: 'pile', fr: 'UP', P: [20.6, 3.3, -1.05], L: [17.1, 1.3, 0.0], dis: 0.15, drift: 0,   // far lookTo: any orbit drift round it travels the lens metres; the push and the whip carry the shot
        beats: [B.push('every', 0.85, 1.1), { at: 'where', P: [18.6, 3.0, -0.6], lookTo: [1.0, 2.0, 0.0], dur: 0.6, ease: 'inOut' }, { at: 'thrown', P: [18.0, 2.95, -0.55], dur: 0.8, ease: 'out' }] },   // r8 fix: higher and to her left (she kneels up now: at 2.65 the lens sat in her hair)   // over her head (it is in her doorway) and under the door head
    ],
    // S30 from the hall at his door: he throws; on "door" the lens flies back and up as the four things land in a line
    25: [
      { tag: 'line', fr: 'UP', P: [4.2, 1.6, -1.25], L: [0.0, 1.9, 0.0], drift: DD(0.3, 0.15, 0.1, 0.3),
        // r8 fix: back to the shotlist's (9.6, 3.2, 1.0) / (3.6, 0.3, 0): at 7.8 the last shoe landed a metre under the lens (a white slab)
        beats: [{ at: 'door', P: [9.6, 3.2, 1.0], dur: 1.3, ease: 'inOut' }, B.whipTo('door', [3.6, 0.3, 0.0], { dur: 1.3 }),
          B.crane('two', -6, { dur: 0.5 })] },
    ],
    // S31 3/4 leading track: he hops pillow -> backpack -> shoe -> shoe toward the lens
    26: [
      { fr: 'UP', trk: ['dan', [0, 1.2, 0], 0.75], L: [3.2, 1.2, 0], a: 74, e: 4, head: 0.055, drift: DF,
        beats: [B.orbit('backpack', 10, { dur: 0.6 }), B.crane('shoe', 8, { dur: 0.5 })] },
    ],
    // S32 OTS over Mia down the hall to him coming;  S33 DREAD 4: she stops screaming and freezes
    27: [
      { tag: 'ots', fr: 'UP', P: [18.3, 2.8, 0.85], L: [6.6, 1.9, 0.0], drift: DFF, beats: [B.push('coming', 0.9, 0.7)] },
      { at: 'she', tag: 'mia', fr: 'UP', L: [16.0, 1.9, 0.25], a: -100, e: -4, head: 0.1, hm: HM, drift: DR,
        beats: [B.push('stopped', 0.78, 1.3, { ease: 'inOut' })] },                                    // the dread creep in as she freezes
    ],
  };

  // ------------------------------------------------------------------------------------------------ 9. sound
  // cues.js owns every cue (object cues gated on what its dry run sees in frame; act cues pushed here would be ignored), so
  // this act only publishes its props as the E.SET handles cues.js' SRC table looks for, where sets.js has not set them.
  SET.A2 = { PROXY, PROXY_LIV, PX, GUARD, KIT, REAL, O, HY }; // debug / QA handle (read only)
  const pub = (k, v) => { if (v && SET[k] === undefined) SET[k] = v; };
  pub('guards', NAMES.map(n => GUARD[n].o)); for (const n of ['duck', 'bunny', 'frog', 'bear']) pub(n, GUARD[n].o);
  pub('pillow', KIT.pillow); pub('backpack', KIT.pack); pub('shoes', [KIT.shoe1, KIT.shoe2]); pub('shoe1', KIT.shoe1); pub('shoe2', KIT.shoe2);
  if (!REAL) { pub('clock', PX.clock); pub('nightlight', PX.nightLight || PX.nightGlow); pub('danDoor', PX.danDoor); pub('danBed', PX.danBed && PX.danBed.g); pub('miaBed', PX.miaBed && PX.miaBed.g); }

  return { lines: [A0, A1], shots, sub, events() {} };
}
