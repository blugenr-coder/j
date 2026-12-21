// "THE CLAW" (s7) - ACT 3: lines 34-51 (up, holding on, ARMS UP, the slip, SPLASH, the payoff, the hoodie).
// Contract (docs/ENGINE.md): export default (E) => ({ lines: [34, 51], shots, sub, events(H) }).
// Follows docs/shotlist.md act 3 in the lake grammar (low angles, OTS, cuts on words, linear push-ins, crash zooms only on
// story words) at the ZOOMED-OUT distances the user chose (option B: ~50 % farther than boat2, the SAME lenses 34-48, PULL 1):
// Daniel's head ~12-17 % of the frame, one ECU insert (40a, the bear: the arcade's 12b again), wides for places.
//  34 My feet left the ground.                       35 Straight up, over the fountain. Mom was screaming my name.
//  36 Careful kids don't jump from up high. So I hugged that claw tight.   37 It wobbled, trying to drop me. But I held on, so up I went.
//  38 Past the rooftops. The dark cloud was getting closer.   39 Then I heard Mia, louder than anyone. "Daniel! Let go! ARMS UP!"
//  40 Arms up. Like the bears.                       41 So I let go, and threw my arms straight up.
//  42 I slid right out of my hoodie.                 43 SPLASH. Right back in the fountain, next to Kyle.
//  44 The claw went up into the clouds holding one empty blue hoodie.   45 Three tries. No kid. The sky turned blue again.
//  46 Mia never wanted to win a bear. She wanted to see how they got away.   47 All year. With my lunch money.
//  48 She climbed into the fountain and took my hand.  49 "Stay next to me," she said. "Nothing grabs you."
//  50 In this town, the claw comes for one kid every year.   51 This year, it got a hoodie.
//
// EVERY TIME HERE IS WORD- OR LINE-RELATIVE (the voice is a Piper placeholder): sub-shot `at: 'word'`, and the motion keys
// (Daniel's rise, the slip, the fall, the claw going up) are computed at boot from build/timing.json words (W(i, 'word')),
// so the user's recording re-times the whole act when it drops in. No seconds are typed.
//
// WHAT THIS ACT DRIVES FROM sets.js (each handle is reset by sets.reset() every frame, so nothing leaks into acts 1-2):
//   SET.claw (+ clawOpen / clawTips / clawGlow / clawNode('GrabHood') / setCable), SET.cloud (+ clink, cloudBreak),
//   SET.cloudInside (51), the arcade (SET.machine, setMini, SET.bear / bearArms / bearHoodie: 40a), MAP spots
//   (danSpot miaSpot momSpot danSplash kyleSit kyleRim miaRim miaEdge pizza cableExit), FOUNTAIN.
//   Each has a code fallback here (procedural claw + cable, a cloud lid, a Pizza Pete's facade like act 1's).
// WHAT THIS ACT ADDS (group A3 / characters, drawn only on lines 34-51): Daniel's hood bunched on his back (act 2's HoodDown,
//   rebuilt), the EMPTY hoodie (Daniel's own avatar with only the hoodie parts shown + the hood: char 'a3hood'), Daniel in a
//   white T-shirt after the slip (his avatar with the hoodie blue repainted: char 'a3tee'), splashes, drips, the day-sky blend
//   (45), Pizza Pete's facade (the act-1 design, if sets.js has no cw_pizza_petes).
// CAMERAS: the real cw_fountain has a 4.1 u centre piece (r ~2.0) that the shot list's basin stations go through, so every
//   water-level camera here was placed by hand: on the north / north-west plaza looking in (43b 48 49b), tangential in the
//   annulus (45a 46a 47 49a), or high (43a 50a). Measured with a ray from the lens to each face (no blocker), see the report.
// SOUND: cues.js owns every object cue (gated on the screen); events() below adds nothing (it would be held back anyway).
import * as SETS from './sets.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function act3(E) {
  const { THREE, PI, v3, clamp, lerp, ease, spr, pop, rng, hash, S, look, cam, CH, SET, TRACK, FRAMES, CUR, world,
    canvasTex, glowTex, std, G, RBX, AVMETA, LOOKS, SKIES, paintSky, face2, TIMING, makeChar, warm, red, hemi, sun, tagIs } = E;
  const L0 = 34, L1 = 51;
  const ACT = () => CUR.i >= L0 && CUR.i <= L1;
  const gate = (o, f = () => true) => { Object.defineProperty(o, 'visible', { get: () => ACT() && f(), set() {}, configurable: true }); return o; };
  const A3 = gate(new THREE.Group()); A3.name = 'act3_props'; world.add(A3);
  const faceTo = (a, b) => face2(a, b) + PI;                 // ry that turns a character at a to face b
  const deg = x => x * PI / 180;

  // ---------------------------------------------------------------------------------------------------------------------
  // timing helpers (absolute seconds, read from build/timing.json at boot: word-relative, never typed)
  // ---------------------------------------------------------------------------------------------------------------------
  const TM = TIMING.timing, N = TM.length, TOT = TIMING.total + 1.6;
  const key = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const LS = i => (i === 0 ? 0 : TM[i].start - 0.05);
  const LE = i => (i + 1 < N ? LS(i + 1) : TOT);
  const W = (i, w, n = 0, fb = 0.5) => { const h = (TM[i].words || []).filter(o => key(o.w) === key(w)); return h[n] ? h[n].s : LS(i) + (LE(i) - LS(i)) * fb; };

  // ---------------------------------------------------------------------------------------------------------------------
  // the map: the fountain and the spots (sets.js MAP, docs/shotlist.md §0.1 as the fallback)
  // ---------------------------------------------------------------------------------------------------------------------
  const FD = SET.FOUNTAIN || SETS.FOUNTAIN || {};
  const MAP = SET.MAP || {};
  const C = MAP.fountain && MAP.fountain.isVector3 ? MAP.fountain.clone().setY(0) : v3(FD.x || 0, 0, FD.z || 0);
  const FR = FD.r ?? 4.6, FTOP = FD.top ?? 0.75, FWAT = FD.water ?? 0.55, FFLOOR = 0.1;
  const spot = (n, fb) => (MAP[n] && MAP[n].isVector3 ? MAP[n].clone() : v3(C.x + fb[0], fb[1], C.z + fb[2]));
  const rimP = (x, z, inset = 0.22) => { const d = v3(x, 0, z).normalize(); return v3(C.x + d.x * (FR - inset), FTOP, C.z + d.z * (FR - inset)); };
  const plaza = (x, z) => v3(C.x + x, 0, C.z + z);
  const SP = {
    dan: spot('danSpot', [-5.2, 0, -3.6]).setY(0),
    mia: spot('miaSpot', [-3.9, 0, -4.9]).setY(0),
    mom: spot('momSpot', [-6.0, 0, -5.6]).setY(0),
    miaRim: spot('miaRim', [-3.2, FTOP, -3.0]),
    miaEdge: rimP(-3.2, -3.0, 0.25),                            // 46-48: she sits down on the rim where she stood to yell (MAP.miaEdge's line to the sign crosses the centre piece)
    kyle: spot('kyleSit', [0.2, FWAT, -2.8]).setY(FWAT),        // sitting in the water (act 2 leaves him here)
    kyleRim: rimP(4.2, 0.9, 0.25),                              // he climbs out onto the east rim once the sky is blue (46-50), off every lens line
    splash: spot('danSplash', [-0.8, FWAT, -2.4]).setY(FWAT),  // where Daniel lands and sits
  };
  SP.momFront = SP.dan.clone().lerp(SP.mom, 0.35);                               // Mom pushes to the front (35)
  SP.miaIn = SP.splash.clone().add(v3(-1.0, 0, 0.45));                           // Mia in the water beside him (48-50)
  SP.miaWade = SP.miaEdge.clone().add(C.clone().sub(SP.miaEdge).setY(0).normalize().multiplyScalar(0.7)).setY(FFLOOR); // her first step in
  SP.momRim = plaza(-4.9, 2.2);                                                   // Mom at the west rim, outside, south of Mia (46-48)
  SP.momWade = v3(SP.miaIn.x - 0.35, FFLOOR, SP.miaIn.z + 0.75);                 // Mom behind the two of them, clear of the centre piece (49-50)
  SP.rimBase = (() => { const d = v3(SP.miaRim.x - C.x, 0, SP.miaRim.z - C.z).normalize(); return v3(C.x + d.x * (FR + 0.5), 0, C.z + d.z * (FR + 0.5)); })();
  const funnel = MAP.cableExit && MAP.cableExit.isVector3 ? MAP.cableExit.clone() : v3(C.x, 36, C.z); // the coin slot / CableExit
  const PIZZA = MAP.pizza && MAP.pizza.isVector3 ? MAP.pizza.clone() : plaza(-26, -1);
  const PIZZA_SIGN = PIZZA.clone().add(v3(4.65, 7.4, 0));                       // the sign on its east face (act 1's facade)

  // ---------------------------------------------------------------------------------------------------------------------
  // looks: sets.js owns claw / arcade / cloud_in; fallbacks only if it has none (same fields)
  // ---------------------------------------------------------------------------------------------------------------------
  const SUN_CLAW = v3(40, 12, 30);
  if (!LOOKS.claw) {
    if (!SKIES.a3claw) SKIES.a3claw = paintSky({ seed: 61, sunAt: SUN_CLAW, below: '#5a4658', haze: 'rgba(240,150,90,0.85)',
      grad: [[0, '#16121f'], [0.45, '#2c2438'], [0.75, '#4c3e58'], [0.9, '#9a6a6a'], [0.97, '#e09a62'], [1, '#ffbc78']],
      glow: [[620, 'rgba(255,150,70,0.45)'], [200, 'rgba(255,190,110,0.7)'], [40, 'rgba(255,240,200,1)']],
      clouds: { n: 56, pow: 0.7, shade: 'rgba(24,20,34,0.96)', body: 'rgba(60,52,76,0.94)', rim: 'rgba(240,160,110,0.8)' },
      hills: [['rgba(60,44,60,0.75)', 26, 22, 3], ['rgba(30,22,34,0.9)', 15, 12, 7]] });
    LOOKS.claw = { sky: 'a3claw', fog: [0x584a66, 40, 230], hemi: [0x9a8ec4, 0x4a3438, 0.95], sun: [0xffae6a, 3.2, SUN_CLAW], exp: 1.08, night: false, water: 0x6a6078,
      amb: 'dusk', grade: 'saturate(1.22) contrast(1.18) brightness(1.0)', bloom: [0.62, 3.1, 0.62] };
  }
  if (!LOOKS.cloud_in) LOOKS.cloud_in = { ...LOOKS.claw, fog: [0x3e3258, 3, 30], hemi: [0xa494d8, 0x2a2038, 1.05], sun: [0xc8a8ff, 1.1, v3(10, -30, 20)], exp: 1.15 };
  const LK = n => (LOOKS[n] ? n : n === 'arcade' ? 'indoor' : 'day');

  // ---------------------------------------------------------------------------------------------------------------------
  // small helpers
  // ---------------------------------------------------------------------------------------------------------------------
  const mesh = (geo, mat, parent = A3, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const partMesh = (ch, k) => (ch && ch.P[k] ? ch.P[k].children.find(n => n.isMesh) || null : null);
  const has = id => !!CH[id];
  // a character sitting on a surface at its pos.y (rim top, water line): the sit pose puts the seat 0.58 (Daniel-scaled) up
  const seat = (ch, extra = 0) => { if (ch && CH.dan) ch.g.position.y -= (0.58 + extra) * ((ch.sc || 1) / (CH.dan.sc || 1)); };
  // post-pose arm overrides (S() writes the pose; we bend arms on top, the R6 way: straight arms from the shoulder)
  const _aq = new THREE.Quaternion(), _ae = new THREE.Euler();
  const arm = (ch, k, x, y, z, w = 1) => { if (!ch || w <= 0) return; _aq.setFromEuler(_ae.set(x, y, z)); ch.P[k].quaternion.slerp(_aq, Math.min(1, w)); };
  const snapAbs = (T, t0, f = 1) => (T < t0 ? 0 : spr(T - t0, 6, 0.45) * f);

  // ---------------------------------------------------------------------------------------------------------------------
  // THE SKY CLAW: sets.js's SET.claw (cw_sky_claw, chrome env map; origin 0.25 under CableTop, GrabHood 4.76 under the origin).
  // CLAW = { g, drop, setOpen(rad), flop(k, rad), glow(k) } ; fallback: a procedural claw of the same design (ASSETS §5.1).
  // ---------------------------------------------------------------------------------------------------------------------
  const chromeM = new THREE.MeshStandardMaterial({ color: 0xd8dce2, metalness: 0.55, roughness: 0.24, emissive: 0x15161a });
  const gunM = std(0x4c5058, { metalness: 0.5, roughness: 0.42 });
  function procClaw() {
    const g = new THREE.Group(); A3.add(g);
    const cap = mesh(new THREE.SphereGeometry(0.82, 28, 12, 0, 2 * PI, 0, PI / 2), std(0xb8322c, { roughness: 0.32 }), g); cap.scale.y = 0.5; cap.position.y = -0.47;
    mesh(new THREE.CylinderGeometry(1.0, 0.94, 1.05, 32), chromeM, g).position.y = -1.0;
    const curve = new THREE.CatmullRomCurve3([v3(0, 0, 0), v3(0, -0.55, 0.38), v3(0, -1.7, 0.62), v3(0, -2.8, 0.42), v3(0, -3.3, 0.0), v3(0, -3.45, -0.78)]);
    const pg = new THREE.TubeGeometry(curve, 44, 0.14, 10, false), prongs = [];
    for (let k = 0; k < 3; k++) { const az = k / 3 * 2 * PI, piv = new THREE.Group(); piv.position.set(Math.sin(az) * 0.85, -1.55, Math.cos(az) * 0.85); piv.rotation.y = az; g.add(piv);
      const hinge = new THREE.Group(); piv.add(hinge); mesh(pg, chromeM, hinge); prongs.push(hinge); }
    return { g, drop: 5.0, setOpen: a => prongs.forEach(p => { p.rotation.x = -a; }), flop: (k, a) => { prongs[k].rotation.x -= a; }, glow: () => {} };
  }
  const CLAW = (() => {
    if (!SET.claw || !SET.clawOpen) return procClaw();
    const g = SET.claw; g.updateMatrixWorld(true); const gh = SET.clawNode && SET.clawNode('GrabHood');
    const drop = gh ? g.position.y - gh.getWorldPosition(v3(0, 0, 0)).y + 0.12 : 4.88;
    return { g, drop, setOpen: a => SET.clawOpen(a / 0.66), flop: (k, a) => { if (SET.clawTips && SET.clawTips[k]) SET.clawTips[k].rotateX(-a); }, glow: k => SET.clawGlow && SET.clawGlow(k) };
  })();
  TRACK.a3claw = CLAW.g;
  // the cable: sets.js's SET.setCable (from the funnel to the claw's CableTop), else ours
  const CABLE = SET.setCable ? null : mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 10, 1, true), gunM);
  const _up = v3(0, 1, 0), _d = v3(0, 0, 0);
  function cable(top) {
    if (SET.setCable) { SET.setCable(funnel); return; }
    _d.subVectors(funnel, top); const l = _d.length(); CABLE.position.copy(top).addScaledVector(_d, 0.5); CABLE.quaternion.setFromUnitVectors(_up, _d.normalize()); CABLE.scale.set(1, l, 1); CABLE.visible = true;
  }
  const tipOf = () => { CLAW.g.updateMatrixWorld(true); const gh = SET.clawNode && CLAW.g === SET.claw ? SET.clawNode('GrabHood') : null; return gh ? gh.getWorldPosition(v3(0, 0, 0)) : CLAW.g.localToWorld(v3(0, -(CLAW.drop - 0.12), 0)); };

  // ---------------------------------------------------------------------------------------------------------------------
  // the cloud: SET.cloud (clink = the funnel glow, cloudBreak = 45); else a fallback lid (lines 34-45)
  // ---------------------------------------------------------------------------------------------------------------------
  let FB = null;
  if (!SET.cloud) {
    FB = gate(new THREE.Group(), () => CUR.i <= 45); world.add(FB);
    const r = rng(77), geo = new THREE.SphereGeometry(1, 18, 12), cm = new THREE.MeshStandardMaterial({ color: 0x4a4460, roughness: 1, emissive: 0x0c0a14 });
    for (let k = 0; k < 90; k++) { const a = r() * 2 * PI, d = 9 + Math.sqrt(r()) * 62, rad = Math.min(5 + r() * 13, d - 6.5);
      const m = mesh(geo, cm, FB, false); m.scale.set(rad, rad * 0.42, rad); m.position.set(C.x + Math.sin(a) * d, 32 + rad * 0.34 + r() * 2, C.z + Math.cos(a) * d); m.userData.a = a; m.userData.home = m.position.clone(); }
    FB.userData.ring = mesh(new THREE.TorusGeometry(5.4, 0.45, 10, 48), new THREE.MeshStandardMaterial({ color: 0x8a70c0, emissive: new THREE.Color(0xa080ff), emissiveIntensity: 0.6 }), FB, false);
    FB.userData.ring.rotation.x = PI / 2; FB.userData.ring.position.set(C.x, 32.4, C.z);
  }
  const clink = (k, isRed = 0) => { if (SET.clink) SET.clink(k, isRed); else if (FB) { const m = FB.userData.ring.material; m.emissive.set(isRed ? 0xff2a20 : 0xa080ff); m.emissiveIntensity = 0.6 + 2 * k; } };
  const cloudBreak = k => { if (SET.cloudBreak) SET.cloudBreak(k); else if (FB) FB.children.forEach(m => { if (!m.userData.home) return; m.position.copy(m.userData.home); m.position.x += Math.sin(m.userData.a) * k * 46; m.position.z += Math.cos(m.userData.a) * k * 46; m.position.y += k * 6; }); };
  // the day sky fading in over the claw sky on 45 (the engine switches skies whole; this is a second sphere inside it)
  const SKYX = new THREE.Mesh(new THREE.SphereGeometry(490, 48, 24), new THREE.MeshBasicMaterial({ map: SKIES.day, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, opacity: 0 }));
  SKYX.renderOrder = -0.5; SKYX.userData.noRefl = true; A3.add(SKYX); SKYX.visible = false;
  function skyBlend(k) { // call after look('claw'): k 0 = claw .. 1 = day (sky, hemi, sun, fog, exposure)
    if (k <= 0) return; const D = LOOKS.day; SKYX.visible = true; SKYX.material.opacity = clamp(k);
    hemi.color.lerp(new THREE.Color(D.hemi[0]), k); hemi.groundColor.lerp(new THREE.Color(D.hemi[1]), k); hemi.intensity = lerp(hemi.intensity, D.hemi[2], k);
    sun.color.lerp(new THREE.Color(D.sun[0]), k); sun.intensity = lerp(sun.intensity, D.sun[1], k);
    if (E.scene && E.scene.fog) { E.scene.fog.color.lerp(new THREE.Color(D.fog[0]), k); E.scene.fog.near = lerp(E.scene.fog.near, D.fog[1], k); E.scene.fog.far = lerp(E.scene.fog.far, D.fog[2], k); }
    if (E.renderer) E.renderer.toneMappingExposure = lerp(E.renderer.toneMappingExposure, D.exp, k);
  }

  // ---------------------------------------------------------------------------------------------------------------------
  // Daniel's hoodie. The hood bunched on his back (act 2's HoodDown, rebuilt in torso-part units), and the EMPTY hoodie that
  // stays in the claw: Daniel's own avatar (same atlas, same blue) with only the torso + arms shown, plus that hood.
  // ---------------------------------------------------------------------------------------------------------------------
  const hoodM = new THREE.MeshStandardMaterial({ color: 0x1f63d8, roughness: 0.85 }), strM = std(0xd9d9d9, { roughness: 0.8 });
  function hoodBunch(ch, f) {
    const tm = partMesh(ch, 'Torso'); if (!tm) return null;
    const g = new THREE.Group(); g.name = 'HoodDown'; tm.add(g);
    const b = new THREE.Mesh(new RoundedBoxGeometry(1.55, 0.62, 0.62, 3, 0.25), hoodM); b.position.set(0, 0.86, 0.58); b.rotation.x = -0.35; b.castShadow = true; g.add(b);
    const lip = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.2, 0.3, 2, 0.08), hoodM); lip.position.set(0, 1.08, 0.4); g.add(lip);
    for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.75, 0.05), strM); d.position.set(0.28 * s, 0.55, -0.53); g.add(d); const tip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.08), strM); tip.position.set(0.28 * s, 0.13, -0.54); g.add(tip); }
    return gate(g, f);
  }
  hoodBunch(CH.dan, () => CUR.i <= 42);
  let HOODIE = null;                                   // { ch } (avatar) or { g, sl } (code fallback)
  if (RBX.av2_daniel) {
    const ch = makeChar('a3hood', { av: 'av2_daniel', glasses: true });
    ch.g.traverse(n => { if (n.isMesh && !/(Torso|Arm)$/.test(n.name)) n.visible = false; });
    hoodBunch(ch, () => true); HOODIE = { ch };
    if (!SET.hoodieEmpty) SET.hoodieEmpty = ch.g;      // cues.js 'hoodie' source (42: the swish when it flips up)
  } else {
    const g = new THREE.Group(), s = 0.383; A3.add(g); g.visible = false;
    const tor = mesh(new THREE.BoxGeometry(2.08 * s, 2.0 * s, 1.08 * s), hoodM, g); tor.position.set(0, -1.32 * s, 0);
    const sl = []; for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * 1.05 * s, -0.42 * s, 0); g.add(p); mesh(new THREE.BoxGeometry(0.98 * s, 2.0 * s, 0.98 * s), hoodM, p).position.set(sx * 0.5 * s, -1.0 * s, 0); sl.push({ p, sx }); }
    HOODIE = { g, sl };
  }
  const NECK = 1.55, HOODB = 0.2;                       // the hood: back of his neck, 1.55 above his feet, 0.2 behind
  // the empty hoodie hanging from the grab point `tip` (ry like Daniel's), sleeves up (1) .. hanging (0), swinging
  let HOOD_DEEP = 1;                                    // QA_FINAL: hoodie body depth factor for the next hoodieAt (1 = as modelled)
  function hoodieAt(tip, ry, up, swing, t, rx = 0, rz = 0) {
    const back = v3(Math.sin(ry), 0, Math.cos(ry)), feet = tip.clone().sub(v3(0, NECK, 0)).addScaledVector(back, -HOODB);
    if (HOODIE.ch) {
      const ch = S('a3hood', feet, ry, { t, calm: true, face: 'blank' }); ch.g.rotation.x = rx; ch.g.rotation.z = rz;
      if (!HOODIE.torso) ch.g.traverse(n => { if (n.isMesh && /Torso$/.test(n.name)) HOODIE.torso = n; });
      if (HOODIE.torso) { const m = HOODIE.torso; if (m.userData.sz0 === undefined) m.userData.sz0 = m.scale.z; m.scale.z = m.userData.sz0 * HOOD_DEEP; HOOD_DEEP = 1; } // QA_FINAL (see world3)
      const a = PI * 0.95 * up + 0.1 + swing; arm(ch, 'ArmL', 0, 0, -a, 1); arm(ch, 'ArmR', 0, 0, a, 1); return ch;
    }
    HOODIE.g.visible = true; HOODIE.g.position.copy(tip); HOODIE.g.rotation.set(rx, ry, rz);
    HOODIE.sl.forEach(({ p, sx }) => { p.rotation.z = sx * (PI * 0.92 * up + 0.08 + swing); }); return null;
  }

  // ---------------------------------------------------------------------------------------------------------------------
  // Daniel in his white T-shirt after the slip: av7_daniel_tee if it exists, else av2_daniel with the hoodie's blue repainted
  // white on the torso and arm parts (same hair, glasses, jeans, shoes). Always glasses: true.
  // ---------------------------------------------------------------------------------------------------------------------
  let TEE = Object.values(CH).find(c => c.o && c.o.av === 'av7_daniel_tee');
  if (!TEE) {
    if (RBX.av7_daniel_tee) { if (!AVMETA.av7_daniel_tee && AVMETA.av2_daniel) AVMETA.av7_daniel_tee = AVMETA.av2_daniel; TEE = makeChar('a3tee', { av: 'av7_daniel_tee', glasses: true }); }
    else if (RBX.av2_daniel) {
      TEE = makeChar('a3tee', { av: 'av2_daniel', glasses: true });
      const cache = new Map();
      TEE.g.traverse(n => {
        if (!n.isMesh || !/(Torso|Arm)$/.test(n.name) || !n.material.map || !n.material.map.image) return;
        const src = n.material.map; let tx = cache.get(src);
        if (!tx) {
          const im = src.image, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
          const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data;
          for (let k = 0; k < p.length; k += 4) { const r = p[k], gg = p[k + 1], b = p[k + 2]; if (b > 110 && b > r * 1.35 && b > gg * 1.12) { const l = Math.min(255, 150 + (b - 110) * 0.75); p[k] = l; p[k + 1] = l * 0.985; p[k + 2] = l * 0.96; } }
          g.putImageData(d, 0, 0); tx = new THREE.CanvasTexture(cv); tx.flipY = src.flipY; tx.colorSpace = src.colorSpace; tx.wrapS = src.wrapS; tx.wrapT = src.wrapT; tx.anisotropy = 4; cache.set(src, tx);
        }
        n.material.map = tx; n.material.needsUpdate = true;
      });
    }
  }
  const TEE_ID = TEE ? TEE.id : 'dan';
  // after the splash: wet (a little darker, shinier). Applied per frame on our lines only.
  const wet = (ch, on) => { if (!ch) return; ch.g.traverse(n => { if (n.isMesh && n.material && n !== ch.P.HeadMesh && n.material.color) { if (n.userData.dry === undefined) n.userData.dry = [n.material.color.getHex(), n.material.roughness]; const [c0, r0] = n.userData.dry; n.material.color.setHex(c0); if (on) n.material.color.multiplyScalar(0.8); n.material.roughness = on ? 0.32 : r0; } }); };

  // ---------------------------------------------------------------------------------------------------------------------
  // splashes (boat2's sprite splash, at the fountain water level) and drips
  // ---------------------------------------------------------------------------------------------------------------------
  const dropT = glowTex([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(240,250,255,0.85)'], [1, 'rgba(220,240,255,0)']]);
  const sheetT = canvasTex(128, 256, (g, w, h) => { for (let k = 0; k < 60; k++) { const x = w / 2 + (hash(k, 1) - 0.5) * w * 0.7 * (1 - hash(k, 2) * 0.4), y = h * (0.15 + 0.85 * hash(k, 3)), r = 6 + 16 * hash(k, 4) * (y / h); const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(1, 'rgba(230,245,255,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const ringT = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, w * 0.28, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,0.9)'); r.addColorStop(0.75, 'rgba(240,248,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const mkSplash = n => {
    const g = new THREE.Group(), dm = new THREE.SpriteMaterial({ map: dropT, transparent: true, depthWrite: false, fog: true });
    g.userData.drops = []; for (let k = 0; k < n; k++) { const s = new THREE.Sprite(dm); g.add(s); g.userData.drops.push(s); }
    const col = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sheetT, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true }));
    const col2 = col.clone(); col2.rotation.y = PI / 2; g.add(col, col2); g.userData.cols = [col, col2];
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -3 }));
    ring.rotation.x = -PI / 2; ring.position.y = 0.03; g.add(ring); g.userData.ring = ring; g.userData.noRefl = true; E.tagged.push(g);
    A3.add(g); g.visible = false; return g;
  };
  const SPL = mkSplash(70), SPL2 = mkSplash(24);
  function splash(g, pos, dt, size = 1) {
    if (dt < 0 || dt > 2.6) { g.visible = false; return; }
    g.visible = true; g.position.set(pos.x, FWAT, pos.z);
    g.userData.drops.forEach((s, k) => { const a = hash(k, 11) * 2 * PI, v = (2.2 + 3.2 * hash(k, 12)) * size, up = (3.0 + 4.5 * hash(k, 13)) * size, t0 = hash(k, 14) * 0.12, tt = dt - t0;
      const y = up * tt - 4.9 * tt * tt; if (tt < 0 || y < -0.05) { s.visible = false; return; } s.visible = true; const sp = v * 0.32 * tt * (0.6 + 0.4 * hash(k, 15));
      s.position.set(Math.cos(a) * (0.25 * size + sp), y, Math.sin(a) * (0.25 * size + sp)); s.scale.setScalar((0.06 + 0.12 * hash(k, 16)) * size * (1 - 0.4 * clamp(tt))); });
    const h = size * 2.6 * Math.sin(PI * clamp(dt / 0.9)) * (dt < 0.9 ? 1 : 0);
    g.userData.cols.forEach(c => { c.visible = h > 0.05; c.scale.set(size * (0.9 + 0.5 * clamp(dt / 0.9)), Math.max(0.01, h), 1); c.position.y = h / 2; c.material.opacity = 1 - clamp((dt - 0.5) / 0.4); });
    const r = g.userData.ring; r.scale.setScalar(size * (0.8 + 2.6 * Math.sqrt(clamp(dt / 2.4)))); r.material.opacity = 0.9 * (1 - clamp(dt / 2.6));
  }
  const DRIPS = []; { const dm = new THREE.SpriteMaterial({ map: dropT, transparent: true, depthWrite: false, opacity: 0.85 }); for (let k = 0; k < 6; k++) { const s = new THREE.Sprite(dm); s.visible = false; A3.add(s); DRIPS.push(s); } }
  function drips(ch, t, on) { DRIPS.forEach((s, k) => { if (!on || !ch) { s.visible = false; return; } ch.P.HeadMesh.updateWorldMatrix(true, false); const h = ch.P.HeadMesh.getWorldPosition(v3(0, 0, 0)); const per = 0.7 + 0.4 * hash(k, 1), x = ((t + hash(k, 2) * per) % per) / per;
    s.visible = true; s.position.set(h.x + (hash(k, 3) - 0.5) * 0.5, h.y - 0.18 - x * x * 1.2, h.z + (hash(k, 4) - 0.5) * 0.5); s.scale.setScalar(0.05 + 0.03 * hash(k, 5)); }); }

  // ---------------------------------------------------------------------------------------------------------------------
  // Pizza Pete's facade (46b): the act-1 design, only if sets.js has no cw_pizza_petes; front (+X) faces the square
  // ---------------------------------------------------------------------------------------------------------------------
  if (!G.cw_pizza_petes && !SET.pizza && !SET.pizzaPetes) {
    const g = new THREE.Group(); A3.add(g); g.position.copy(PIZZA); g.rotation.y = PI / 2;
    const at = (m, p, r) => { m.position.set(...p); if (r) m.rotation.set(...r); return m; };
    const brick = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7e2e26'; c.fillRect(0, 0, w, h); const r = rng(8);
      for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { c.fillStyle = `rgb(${120 + r() * 40},${44 + r() * 16},${36 + r() * 12})`; c.fillRect(x + 1, y + 1, 30, 14); } }), roughness: 0.9 });
    brick.map.wrapS = brick.map.wrapT = THREE.RepeatWrapping; brick.map.repeat.set(3, 1.4);
    at(mesh(new THREE.BoxGeometry(12, 4.6, 9), brick, g), [0, 2.3, 0]);
    at(mesh(new THREE.BoxGeometry(12, 4.9, 9), std(0xe8dcc0, { roughness: 0.8 }), g), [0, 7.05, 0]);
    at(mesh(new THREE.BoxGeometry(12.4, 0.35, 9.4), std(0x6a4a3a), g), [0, 9.6, 0]);
    const win = new THREE.MeshStandardMaterial({ map: canvasTex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#5a1a6a'); gr.addColorStop(0.5, '#1a6a7a'); gr.addColorStop(1, '#7a1a4a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 5; k++) { c.fillStyle = ['#ff4fb8', '#3ff0e0', '#ffd23f', '#ff4fb8', '#3ff0e0'][k]; c.fillRect(20 + k * 46, 50, 26, 40); } }), emissive: 0xffffff, roughness: 0.2 });
    win.emissiveMap = win.map; win.emissiveIntensity = 0.9;
    at(mesh(new THREE.BoxGeometry(4.2, 2.6, 0.1), win, g), [-3.3, 1.9, 4.52]); at(mesh(new THREE.BoxGeometry(4.2, 2.6, 0.1), win, g), [3.3, 1.9, 4.52]);
    at(mesh(new THREE.BoxGeometry(1.6, 3.0, 0.12), std(0x2a4a3a), g), [0, 1.5, 4.53]);
    const aw = new THREE.MeshStandardMaterial({ map: canvasTex(256, 32, (c, w, h) => { for (let k = 0; k < 16; k++) { c.fillStyle = ['#2c8a3c', '#f4f0e4', '#c83030'][k % 3]; c.fillRect(k * 16, 0, 16, h); } }), roughness: 0.8, side: THREE.DoubleSide });
    at(mesh(new THREE.BoxGeometry(11.6, 0.12, 1.6), aw, g), [0, 3.55, 5.2], [0.35, 0, 0]);
    for (const x of [-3.6, 0, 3.6]) at(mesh(new THREE.BoxGeometry(1.6, 1.8, 0.1), new THREE.MeshStandardMaterial({ color: 0x2a3448, emissive: 0xffc070, emissiveIntensity: 0.3, roughness: 0.2 }), g), [x, 6.0, 4.52]);
    const signT = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#1a1420'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
      c.textAlign = 'center'; c.fillStyle = '#ff4fb8'; c.shadowColor = '#ff4fb8'; c.shadowBlur = 16; c.font = '900 72px Cap'; c.fillText("PIZZA PETE'S", w / 2 + 30, 78);
      c.fillStyle = '#3ff0e0'; c.shadowColor = '#3ff0e0'; c.font = '900 46px Cap'; c.fillText('ARCADE', w / 2 + 30, 136);
      c.strokeStyle = '#ffd23f'; c.shadowColor = '#ffd23f'; c.lineWidth = 7; c.beginPath(); c.moveTo(56, 22); c.lineTo(56, 60); c.moveTo(56, 60); c.lineTo(30, 110); c.moveTo(56, 60); c.lineTo(82, 110); c.moveTo(40, 60); c.lineTo(72, 60); c.stroke(); });
    const sign = new THREE.MeshStandardMaterial({ map: signT, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 1.0, roughness: 0.5 });
    at(mesh(new THREE.BoxGeometry(6.4, 2.0, 0.2), sign, g), [0, 7.4, 4.65]);
  }

  // ---------------------------------------------------------------------------------------------------------------------
  // where Daniel and the claw are at time T (absolute): keyed to words, so the real voice re-times it
  // ---------------------------------------------------------------------------------------------------------------------
  const DY = deg(225);                                                  // in the air he faces south-east (the key side, the lens side)
  const FWD = v3(-Math.sin(DY), 0, -Math.cos(DY)), BACK = FWD.clone().negate();
  const skyP = SP.splash.clone().setY(0).add(v3(-1.2, 0, -0.4));        // straight over the water, above where he will land
  const tLift = W(34, 'left'), tSlid = W(42, 'slid'), tOut = W(42, 'out'), tSplash = W(43, 'splash');
  const KF = [[LS(34), SP.dan, 0], [tLift, SP.dan, 0], [LS(35), SP.dan, 1.25], [LS(36), skyP, 6.6], [LS(37), skyP, 8.8], [LS(38), skyP, 10.6], [LS(39), skyP, 11.6], [tSlid, skyP, 12.2]];
  function danFeet(T) { // feet while on the claw (T <= tSlid)
    if (T <= KF[0][0]) return KF[0][1].clone().setY(0);
    for (let k = 0; k < KF.length - 1; k++) { const [a, pa, ya] = KF[k], [b, pb, yb] = KF[k + 1]; if (T <= b) { let u = clamp((T - a) / Math.max(0.01, b - a)); if (k === 1) u = u * u; const p = pa.clone().lerp(pb, k === 2 ? ease(u) : u); p.y = lerp(ya, yb, u); return p; } }
    const [b, pb, yb] = KF[KF.length - 1]; return pb.clone().setY(yb + 0.4 * (T - b));
  }
  const FEET_SLIP = danFeet(tSlid);
  function teeFeet(T) { // after the slip: slides down out of the hoodie, then falls straight into the fountain
    if (T < tOut) return FEET_SLIP.clone().setY(FEET_SLIP.y - 0.65 * ease(clamp((T - tSlid) / Math.max(0.05, tOut - tSlid))));
    const u = clamp((T - tOut) / Math.max(0.1, tSplash - tOut)), y0 = FEET_SLIP.y - 0.65;
    if (u >= 1) return SP.splash.clone();
    const p = FEET_SLIP.clone().lerp(SP.splash, u); p.y = lerp(y0, FWAT - 0.6, u * u); return p;
  }
  const hoodOf = feet => feet.clone().add(v3(0, NECK, 0)).addScaledVector(BACK, HOODB);
  const CT_SLIP = hoodOf(FEET_SLIP).add(v3(0, CLAW.drop - 0.12, 0));
  function clawTop(T) { // the claw's origin on lines 34-44
    if (T < tSlid) return hoodOf(danFeet(T)).add(v3(0, CLAW.drop - 0.12, 0));
    if (T < LS(44)) return CT_SLIP.clone().add(v3(0, 0.5 * (T - tSlid), 0));
    const a = CT_SLIP.clone().add(v3(0, 0.5 * (LS(44) - tSlid), 0)), u = clamp((T - LS(44)) / (LE(44) - LS(44) - 0.15));
    return a.clone().lerp(funnel.clone().add(v3(0, 1.5, 0)), Math.pow(u, 2.2));
  }
  const DANP = new THREE.Object3D(); TRACK.a3dan = DANP;           // a tracking proxy for the camera: wherever Daniel is (feet)
  const danHeadAt = T => (T < tSlid ? danFeet(T).add(v3(0, 1.82, 0)) : T < tSplash ? teeFeet(T).add(v3(0, 1.82, 0)) : SP.splash.clone().setY(1.25));

  // ---------------------------------------------------------------------------------------------------------------------
  // CAMERA STATIONS on the square (by hand, clear of the 4.1 u centre piece r ~2.0, of the cast, and of the crowd, which keeps
  // a corridor open from each station to its subject). Head % = h / (2 r tan(fov/2)): Daniel 0.46, Mia 0.41, Mom 0.535.
  // ---------------------------------------------------------------------------------------------------------------------
  const DH = SP.splash.clone().setY(1.25), KH = SP.kyle.clone().setY(1.3), MIH = SP.miaIn.clone().setY(1.2);   // heads, sitting in the water
  const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);
  const awayN = (a, b) => { const d = b.clone().sub(a).setY(0), p = v3(d.z, 0, -d.x).normalize(); if (p.dot(mid(a, b).sub(C).setY(0)) < 0) p.negate(); return p; }; // perpendicular to a-b, away from the centre
  const ST = {};
  // QA_FINAL: was 0.87 fwd / 0.5 right at 2.8 m, y 0.38: that put the lens at r 4.6, inside the basin rim below its top, and the
  // cream fountain step (y 0.30) hid his sneakers for the whole of "My feet left the ground". Now mostly from his right, on the
  // plaza (2.1 m, r ~6.2, outside the steps r 5.9), low, below his hands, so the stones and the sneakers lifting off them are in the frame.
  ST.a34 = (() => { const f = v3(-Math.sin(DY), 0, -Math.cos(DY)), rt = v3(-f.z, 0, f.x), d = f.clone().multiplyScalar(0.4).addScaledVector(rt, 0.9).normalize(); return SP.dan.clone().addScaledVector(d, 2.1).setY(0.4); })(); // front-right, on the plaza
  ST.a35 = plaza(-3.0, 0.6).setY(1.2);                                        // the west annulus, looking north-west up at him
  ST.b35 = plaza(-2.2, 1.6).setY(1.4);                                        // Mom, from the south-west annulus (3/4 front, r ~6.8)
  ST.a43 = plaza(1.6, -9.2).setY(2.4);                                        // the north aisle, high: the whole splash
  { const m = mid(SP.kyle, SP.splash); ST.b43 = m.clone().addScaledVector(awayN(SP.kyle, SP.splash), 4.4).setY(1.45); ST.b43L = m.setY(1.25); }
  ST.a45 = plaza(1.6, -4.2).setY(1.9);                                        // the north-east rim: Mia 3/4 front on the rim, the west crowd behind her
  ST.a46 = SP.miaEdge.clone().addScaledVector(SP.miaEdge.clone().sub(PIZZA_SIGN).setY(0).normalize(), 3.9).setY(1.9); // in the water, on the line sign -> Mia (Daniel below the frame)
  ST.b46 = ST.a46.clone().add(v3(0, 0.35, -1.0));                              // a step north, higher: a clear line west to the sign, Mia out of the long lens
  ST.a47 = plaza(-4.7, -1.65).setY(1.35);                                     // just outside the west rim, 25 deg off his line to Mia (3/4 front)
  { const m = mid(SP.splash, SP.miaIn); ST.a48 = m.clone().addScaledVector(awayN(SP.splash, SP.miaIn), 4.8).setY(1.55); ST.a48L = m.setY(1.3); }
  { const d = SP.splash.clone().sub(SP.miaIn).setY(0).normalize(), s = v3(-d.z, 0, d.x); ST.a49 = SP.splash.clone().addScaledVector(d, 3.0).addScaledVector(s, -2.0).setY(2.3).add(v3(-0.43, 0.4, -0.24)); /* QA: 0.4 higher and a little back: his raised R6 arm block covered her chin; now it sits below her face */ } // OTS: behind his right shoulder, on the north plaza (Mia is only 1.1 u behind him: his head sits at the frame edge, ~8 deg off her)
  ST.b49L = mid(SP.splash, SP.momWade).setY(1.35); ST.b49 = ST.b49L.clone().add(v3(-0.26 * 5.6, 0.15, -0.97 * 5.6)); // the north plaza: the three of them
  const CORRIDORS = [[ST.a49, SP.miaIn], [ST.b46, PIZZA_SIGN], [ST.a43, SP.splash], [ST.b43, SP.splash], [ST.b43, SP.kyle], [ST.a48, SP.miaEdge], [ST.a48, SP.splash], [ST.b49, SP.splash], [ST.b49, SP.momWade], [ST.b49, SP.miaIn], [ST.a46, PIZZA_SIGN], [ST.a45, SP.miaRim], [ST.a34, SP.dan]];

  // ---------------------------------------------------------------------------------------------------------------------
  // the crowd (townsfolk c0.., the kids in raincoats among them): a ring on the plaza west -> north -> east of the fountain,
  // the lens side (south-east) thin, the shot list's aisles clear, a corridor from every camera station to its subject
  // ---------------------------------------------------------------------------------------------------------------------
  const CIDS = Object.keys(CH).filter(k => /^c\d+$/.test(k)).sort((a, b) => +a.slice(1) - +b.slice(1));
  const CROWD = [];
  {
    const r = rng(3401), segD = (p, a, b) => { const ab = b.clone().sub(a).setY(0), t = clamp(p.clone().sub(a).setY(0).dot(ab) / ab.lengthSq()); return p.clone().setY(0).distanceTo(a.clone().setY(0).addScaledVector(ab, t)); };
    const nwA = plaza(-4.6, -4.3), nwB = plaza(-10.5, -7.2), clear = [SP.dan, SP.mia, SP.mom, SP.momFront, SP.rimBase, plaza(-3.2, -6.4), SP.momRim];
    for (let k = 0; k < 600 && CROWD.length < CIDS.length; k++) {
      const ring = k % 3, R = FR + 2.6 + ring * 1.35 + r() * 0.6, ang = deg(-20 + r() * 300);          // ang from +X toward -Z (north) ... back to +Z
      const p = v3(C.x + Math.cos(ang) * R, 0, C.z - Math.sin(ang) * R);
      const lx = p.x - C.x, lz = p.z - C.z;
      if (lx > 0.5 && lz > 0.5 && r() > 0.12) continue;                                                   // the south-east (lens side) stays thin
      if (lx > -1.3 && lx < 2.3 && lz < -FR) continue;                                                      // aisle north of the rim
      if (segD(p, nwA, nwB) < 1.5) continue;                                                                // aisle north-west behind Daniel and Mia
      if (clear.some(q => q.distanceTo(p) < 1.35)) continue;
      if (CORRIDORS.some(([a, b]) => segD(p, a, b) < 1.3 || a.clone().setY(0).distanceTo(p) < 1.8)) continue;
      if (CROWD.some(o => o.p.distanceTo(p) < 1.25)) continue;
      CROWD.push({ id: CIDS[CROWD.length], p, ry: faceTo(p, C) + (r() - 0.5) * 0.5, ph: r() });
    }
  }
  function crowd(t, mode, T) {
    const tgt = mode === 'up' ? danHeadAt(T) : mode === 'claw' ? clawTop(T) : null;
    CROWD.forEach(o => {
      const q = { t, calm: true };
      if (mode === 'up' || mode === 'claw') { q.lookAt = tgt; q.scared = 0.25 + 0.45 * o.ph; q.face = o.ph > 0.6 ? 'shock' : 'scared'; }
      else if (mode === 'cheer') { q.cheer = o.ph > 0.35 ? 1 : 0; q.waveR = o.ph <= 0.35 ? 1 : 0; q.face = 'happy'; q.lookAt = 'near'; }
      else if (mode === 'wave') { q.waveR = o.ph > 0.5 ? 1 : 0; q.face = 'happy'; q.lookAt = o.ph > 0.5 ? v3(C.x, 30, C.z) : C.clone().setY(1); }
      else { q.face = o.ph > 0.5 ? 'happy' : 'normal'; q.clap = o.ph > 0.82 ? 1 : 0; q.lookAt = C.clone().setY(1.2); }
      S(o.id, o.p, o.ry, q);
    });
  }

  // ---------------------------------------------------------------------------------------------------------------------
  // one function places the whole act-3 world at absolute time T (continuity across cuts); shots add lights and per-cut bits
  // ---------------------------------------------------------------------------------------------------------------------
  function world3(i, t, T, o = {}) {
    SPL.visible = false; SPL2.visible = false; SKYX.visible = false; drips(null, 0, false); if (CABLE) CABLE.visible = false;
    if (TEE && TEE.id !== 'dan') wet(TEE, i >= 43);
    const onClaw = T < tSlid && i <= 42;
    if (i <= 44) {
      // the claw (wobbles in 37, shakes when he lets go in 41); it hangs from the cable out of the funnel
      const top = clawTop(T); let rz = 0, rx = 0, open = 0.05;
      if (i === 37) { const k = Math.sin(clamp((T - LS(37)) / (LE(37) - LS(37))) * PI); rz = 0.12 * k * Math.sin(T * 9); rx = 0.06 * k * Math.sin(T * 7 + 1); }
      if (i === 36 || i === 38 || i === 39 || i === 40) { rz = 0.025 * Math.sin(T * 2.3); rx = 0.02 * Math.sin(T * 1.7); }
      if (i === 41) { rz = 0.04 * Math.sin(T * 6) * clamp((T - W(41, 'go')) * 2); }
      if (i === 34) open = lerp(0.12, 0.05, clamp((T - LS(34)) / 0.3));
      if (!o.noClaw) {
        CLAW.g.visible = true; CLAW.g.position.copy(top); CLAW.g.rotation.set(rx, DY + deg(240), rz); CLAW.setOpen(open);
        if (i === 37) { CLAW.flop(0, 0.08 * Math.sin(T * 11)); CLAW.flop(1, 0.08 * Math.sin(T * 13 + 2)); }
        CLAW.glow(2.4 + 0.8 * Math.sin(T * 5)); CLAW.g.updateMatrixWorld(true); cable(top);
      }
      const tip = tipOf();
      if (onClaw && !o.noDan && has('dan')) { // Daniel hanging from his hood at the tips
        const f = danFeet(T), off = tip.clone().sub(hoodOf(f)); f.add(off);
        const q = { t, face: o.danFace || 'f_c_terror', headX: o.headX || 0, lookAt: o.danLook };
        const ch = S('dan', f, DY, q);
        ch.g.rotation.x = rx * 0.6; ch.g.rotation.z = rz * 0.6;
        if (i === 34) { const k = clamp((T - tLift) / 0.5); arm(ch, 'ArmL', 0.6, 0, -0.5, k); arm(ch, 'ArmR', 0.6, 0, 0.5, k); }
        if (o.hug) { const w = o.hug; arm(ch, 'ArmL', 2.75, 0, -0.42, w); arm(ch, 'ArmR', 2.75, 0, 0.42, w); }
        if (o.wide) { arm(ch, 'ArmL', 0.2, 0, -1.55, o.wide); arm(ch, 'ArmR', 0.2, 0, 1.55, o.wide); }
        if (o.up) { arm(ch, 'ArmL', 0, 0, -2.7, o.up); arm(ch, 'ArmR', 0, 0, 2.7, o.up); } // a V, so the raised arms read beside the hood
        DANP.position.copy(f);
      }
      // the empty hoodie in the claw, from the slip
      // QA_FINAL: while his head slides down through the empty hoodie (slid .. out) the R6 head (deeper than the torso box) poked
      // out of its front, so his face read as printed on the hoodie chest (42 at 0.1-0.3). The hoodie body is deeper only then.
      HOOD_DEEP = T >= tSlid - 0.05 && T < tOut + 0.12 ? 1.5 : 1;
      if (T >= tSlid && !o.noClaw) { const u = clamp((T - tOut) / 0.6); hoodieAt(tip, DY + rz, 1 - ease(u), Math.sin(T * 5) * 0.25 * u * (1 - clamp((T - tOut - 0.6) / 1.5)), t, rx, rz); }
    }
    // ---- Daniel in his T-shirt: slides out (42), falls (42-43), sits in the water (43-50)
    if (i >= 42 && i <= 50 && T >= tSlid && !o.noDan) {
      if (T < tSplash) { // sliding out and falling, arms straight up
        const f = teeFeet(T), ch = S(TEE_ID, f, DY, { t, face: T < tOut ? 'f_c_brave' : 'shock', float: 0.001 });
        arm(ch, 'ArmL', 0, 0, -2.7, 1); arm(ch, 'ArmR', 0, 0, 2.7, 1); DANP.position.copy(f);
      } else {
        const f = SP.splash.clone(), ry = o.danRy ?? faceTo(f, SP.miaIn);
        const ch = S(TEE_ID, f, ry, { t, sit: true, face: o.danFace || 'shock', lookAt: o.danLook, talk: o.danTalk }); seat(ch, 0.35);
        if (o.danHand) arm(ch, 'ArmR', 1.25, 0, 0.1, o.danHand);
        if (o.hugMia) { arm(ch, 'ArmL', 1.5, 0, 0.5, o.hugMia); arm(ch, 'ArmR', 1.5, 0, -0.5, o.hugMia); }
        drips(ch, t, i <= 47); DANP.position.copy(f);
      }
    }
    // ---- the splash (43) and the small splashes (48: Mia climbs in, 49: Mom steps in)
    splash(SPL, SP.splash, T - tSplash, 1.15);
    if (i === 48) splash(SPL2, SP.miaWade, T - W(48, 'fountain'), 0.45);
    if (i === 49) splash(SPL2, SP.momWade, T - W(49, 'grabs'), 0.5);
    // ---- Kyle: soaked in the fountain (34-45), then up on the north rim, dripping, watching (46-50)
    if (has('kyle') && i <= 50 && !o.noKyle) {
      if (i <= 45) { const ch = S('kyle', SP.kyle, o.kyleRy ?? faceTo(SP.kyle, plaza(-3.6, -0.4)), { t, sit: true, face: i >= 44 ? 'happy' : 'blank', lookAt: o.kyleLook || danHeadAt(T), lookW: 0.8, calm: true }); seat(ch, 0.35); }
      else { const ch = S('kyle', SP.kyleRim, faceTo(SP.kyleRim, C), { t, sit: true, face: 'happy', lookAt: DH, calm: true }); seat(ch); }
    }
    // ---- Mia
    if (has('mia') && i <= 50 && !o.noMia) {
      let p = SP.mia, ry = faceTo(SP.mia, C), q = { t, face: 'normal', lookAt: danHeadAt(T) }, sit = false;
      if (i >= 34 && i <= 38) { q.face = i <= 35 ? 'f_c_scream' : 'worried'; q.reach = i === 34 ? 0.5 * clamp((T - tLift) * 2) : 0; }
      if (i === 39) {
        const tA = W(39, 'anyone') - 0.2, u = clamp((T - LS(39)) / Math.max(0.1, tA - LS(39)));
        if (T < tA) { p = SP.mia.clone().lerp(SP.rimBase, u); ry = faceTo(SP.mia, SP.rimBase); q.walk = t * 11; q.run = true; q.face = 'f_c_scream'; }
        else { const k = clamp((T - tA) / 0.25); p = SP.rimBase.clone().lerp(SP.miaRim, k); p.y = lerp(0, FTOP, k) + 0.35 * Math.sin(PI * k); ry = faceTo(SP.miaRim, danHeadAt(T).setY(0)); q.face = 'f_c_scream'; q.talk = true; }
      }
      if (i >= 40 && i <= 45) { p = SP.miaRim; ry = faceTo(SP.miaRim, i === 45 ? SP.splash.clone().lerp(ST.a45, 0.5) : i >= 43 ? SP.splash : danHeadAt(T).setY(0)); q.face = i >= 43 ? 'happy' : 'f_c_scream'; if (i === 43) q.cheer = clamp((T - tSplash - 0.3) * 3); }
      if (i === 46 || i === 47) { p = SP.miaEdge; ry = faceTo(SP.miaEdge, SP.splash); sit = true; q.face = 'happy'; q.lookAt = DH; }
      if (i === 48) { // slides off the rim into the water ("fountain"), wades to him, sits beside him, takes his hand on "took"
        const t1 = W(48, 'fountain'), t2 = W(48, 'took') - 0.25;
        if (T < t1 - 0.25) { p = SP.miaEdge; ry = faceTo(SP.miaEdge, SP.splash); sit = true; q.face = 'happy'; }
        else if (T < t2) { const k = ease(clamp((T - t1 + 0.25) / (t2 - t1 + 0.25))); p = SP.miaWade.clone().lerp(SP.miaIn.clone().setY(FFLOOR), k); ry = faceTo(SP.miaWade, SP.miaIn); q.walk = t * 9; q.face = 'happy'; }
        else { p = SP.miaIn; ry = faceTo(SP.miaIn, SP.splash); sit = true; q.hold = snapAbs(T, t2, 1); q.face = 'happy'; }
        q.lookAt = DH;
      }
      if (i >= 49) { p = SP.miaIn; ry = faceTo(SP.miaIn, SP.splash); sit = true; q.face = i === 49 && T < W(49, 'nothing') ? 'normal' : 'happy'; q.talk = i === 49 && T < W(49, 'nothing') + 0.4; q.hold = i === 49 && T < W(49, 'nothing') ? 1 : 0; q.lookAt = i === 49 && T >= W(49, 'nothing') ? DH.clone().lerp(ST.b49, 0.55) : DH; }
      if (sit) q.sit = true;
      const ch = S('mia', p, ry, q); if (sit) seat(ch, p.y < FTOP - 0.05 ? 0.35 : 0);
      if (i === 39 && T >= W(39, 'anyone') - 0.2) { // cupped hands round her mouth, then BOTH ARMS UP on "ARMS"
        const tArms = W(39, 'arms'), up = pop(T - tArms), cup = 1 - clamp(up);
        arm(ch, 'ArmL', 2.35, 0, 0.42, cup); arm(ch, 'ArmR', 2.35, 0, -0.42, cup);
        arm(ch, 'ArmL', 0, 0, -2.5, up); arm(ch, 'ArmR', 0, 0, 2.5, up); // QA: a wider V (was 2.95: the coat sleeves closed over her eyes)
      }
      if (i === 40 || i === 41) { arm(ch, 'ArmL', 0, 0, -2.95, 1); arm(ch, 'ArmR', 0, 0, 2.95, 1); }
      if (i === 44 || i === 45) { const b = 0.12 * Math.sin(T * 9); arm(ch, 'ArmL', 0.15, 0, -2.8 - b, 1); arm(ch, 'ArmR', 0.15, 0, 2.8 + b, 1); } // ARMS UP again: she cheers (her face clear)
      if ((i === 46 || i === 47 || (i === 48 && T < W(48, 'fountain') - 0.25)) && sit) { arm(ch, 'ArmL', 0.45, 0, -0.12, 1); arm(ch, 'ArmR', 0.45, 0, 0.12, 1); }
      if (i >= 49 && T >= W(49, 'nothing')) { const w = i === 50 ? 1 : snapAbs(T, W(49, 'nothing'), 1); arm(ch, 'ArmL', 1.5, 0, 0.5, w); arm(ch, 'ArmR', 1.5, 0, -0.5, w); }
    }
    // ---- Mom
    if (has('mom') && i <= 50 && !o.noMom) {
      let p = i === 34 ? SP.mom : SP.momFront, ry = faceTo(p, C), q = { t, face: 'f_c_scream', lookAt: danHeadAt(T) };
      if (i === 35) { const k = clamp((T - LS(35)) / 0.7); p = SP.mom.clone().lerp(SP.momFront, ease(k)); if (k < 1) q.walk = t * 10; q.reach = k >= 1 ? 1 : 0.4; }
      if (i >= 36 && i <= 42) { q.reach = 0.6; q.face = i <= 38 ? 'f_c_scream' : 'worried'; }
      if (i === 43 || i === 44) { q.face = T > tSplash + 0.4 ? 'happy' : 'f_c_scream'; q.reach = 0.3; q.lookAt = DH; }
      if (i === 45) { const k = clamp((T - LS(45)) / (LE(45) - LS(45))); p = SP.momFront.clone().lerp(SP.momRim, ease(k)); ry = faceTo(SP.momFront, SP.momRim); if (k < 1) { q.walk = t * 13; q.run = true; } q.face = 'happy'; q.lookAt = DH; }
      if (i >= 46 && i <= 48) { p = SP.momRim; ry = faceTo(SP.momRim, SP.splash); q.face = 'happy'; q.lookAt = DH; q.clap = i === 46 ? 1 : 0; }
      if (i === 49) { const tg = W(49, 'grabs') - 0.55, k = clamp((T - tg) / 0.65); p = SP.momRim.clone().lerp(SP.momWade, ease(k)); p.y = lerp(0, FFLOOR, k) + 0.25 * Math.sin(PI * clamp(k * 1.6)); ry = faceTo(SP.momRim, SP.momWade); if (k > 0 && k < 1) q.walk = t * 9; if (k >= 1) ry = faceTo(SP.momWade, mid(SP.splash, SP.miaIn)); q.face = k >= 1 ? 'closed' : 'happy'; q.lookAt = DH; }
      if (i === 50) { p = SP.momWade; ry = faceTo(SP.momWade, mid(SP.splash, SP.miaIn)); q.face = 'happy'; q.lookAt = DH; }
      const ch = S('mom', p, ry, q);
      if ((i === 49 && T > W(49, 'grabs')) || i === 50) { const w = i === 50 ? 1 : snapAbs(T, W(49, 'grabs'), 1); arm(ch, 'ArmL', 1.15, 0, 0.55, w); arm(ch, 'ArmR', 1.15, 0, -0.55, w); }
    }
    // ---- the crowd
    if (i <= 50 && !o.noCrowd) crowd(t, i <= 42 ? 'up' : i === 43 ? (T > tSplash + 0.35 ? 'cheer' : 'up') : i === 44 ? 'claw' : i === 45 ? 'cheer' : i === 50 ? 'wave' : 'calm', T);
  }

  // per-shot light helpers (variants of the looks, not new looks)
  const cold = () => { hemi.color.lerp(new THREE.Color(0x7f90e0), 0.55); hemi.intensity = Math.min(1.1, hemi.intensity * 1.02); sun.intensity *= 0.8; };
  const redFunnel = (k = 1) => { red.position.copy(funnel).add(v3(0, -16, 0)); red.intensity = 2.2 * k; clink(0.15 * k, 1); };
  const keyWarm = (p, k = 3, col = 0xffb060) => { warm.position.copy(p); warm.intensity = k; warm.color.set(col); };

  // =====================================================================================================================
  // SHOTS
  // =====================================================================================================================
  const shots = {};
  const sh = (i, fn) => { shots[i] = (u, t, d) => { const T = LS(i) + t; fn(u, t, d, T); cam(); }; };

  // 34 My feet left the ground.
  sh(34, (u, t, d, T) => { look(LK('claw'), SP.dan); redFunnel(1); keyWarm(SP.dan.clone().lerp(ST.a34, 0.6).setY(0.55), 6.0, 0xffc890); /* QA_FINAL: lower and a little stronger: the sneakers lift in the light */ world3(34, t, T, { danFace: 'f_c_terror' }); });
  // 35 Straight up, over the fountain. Mom was screaming my name.
  sh(35, (u, t, d, T) => { look(LK('claw'), danFeet(T)); redFunnel(1); world3(35, t, T, { danFace: 'f_c_terror' });
    if (tagIs('mom')) keyWarm(SP.momFront.clone().add(v3(2.5, 2.4, 2.0)), 3.2); else keyWarm(ST.a35.clone().add(v3(0, 2, 0)), 2.0, 0xffc890); });
  // 36 Careful kids don't jump from up high. So I hugged that claw tight.
  sh(36, (u, t, d, T) => { look(LK('claw'), danFeet(T)); cold(); clink(0.1);
    const hug = snapAbs(T, W(36, 'hugged') - 0.15), down = T < W(36, 'so');
    world3(36, t, T, { danFace: down ? 'f_c_terror' : 'f_c_wail', headX: down ? 0.45 : 0, hug, danLook: down ? C.clone() : undefined });
    keyWarm(danFeet(T).add(v3(2.4, 1.2, 2.4)), 1.6, 0xffc890); });
  // 37 It wobbled, trying to drop me. But I held on, so up I went.
  sh(37, (u, t, d, T) => { look(LK('claw'), danFeet(T)); cold(); clink(0.15);
    world3(37, t, T, { danFace: 'f_c_wail', hug: 1 + 0.15 * pop(T - W(37, 'held')) });
    keyWarm(danFeet(T).add(v3(2.4, 1.2, 2.4)), 1.6, 0xffc890); });
  // 38 Past the rooftops. The dark cloud was getting closer.
  sh(38, (u, t, d, T) => { look(LK('claw'), danFeet(T)); cold(); clink(0.2 + 0.3 * clamp((T - W(38, 'dark')) * 2));
    world3(38, t, T, { danFace: tagIs('up') ? 'f_c_terror' : 'f_c_wail', hug: 1, danLook: tagIs('up') ? funnel : undefined });
    keyWarm(danFeet(T).add(v3(2.4, 1.2, 2.4)), 1.4, 0xffc890); });
  // 39 Then I heard Mia, louder than anyone. "Daniel! Let go! ARMS UP!"
  sh(39, (u, t, d, T) => { look(LK('claw'), tagIs('mia') ? SP.miaRim : danFeet(T)); redFunnel(0.5);
    world3(39, t, T, { danFace: 'f_c_wail', hug: 1, noDan: tagIs('pov') });
    if (tagIs('mia')) keyWarm(SP.miaRim.clone().add(v3(1.6, 3.0, 1.8)), 3.4, 0xffb070); });
  // 40 Arms up. Like the bears.  40a: the arcade memory, exactly act 1's 12b (the bear slides out of its tiny hoodie)
  const ARC_OK = !!(SET.setMini && SET.bear && SET.mini && SET.mini.grab && FRAMES.ARC);
  const AM = MAP.aMachine && MAP.aMachine.isVector3 ? MAP.aMachine.clone() : v3(-4.0, 0, -3.6);   // machine, arcade-frame coords
  let HG = null;                                                                                      // the bear's hood loop, bear-local
  if (ARC_OK) { const hg = SET.bear.getObjectByName('HoodGrab'); if (hg) { SET.bear.updateMatrixWorld(true); HG = SET.bear.worldToLocal(hg.getWorldPosition(v3(0, 0, 0))); } else HG = v3(0, 0.27, -0.06); }
  sh(40, (u, t, d, T) => {
    if (tagIs('bear') && ARC_OK) {
      const O = FRAMES.ARC.clone().add(AM); look(LK('arcade'), O); CUR.memory = true;
      world3(40, t, T, { noDan: true, noClaw: true, noMia: true, noMom: true, noKyle: true, noCrowd: true });
      // QA_STORY: the insert is only ~0.4 s (cut on "like"); the arms used act 1's opposite sign (cw_bear armSign 1: ArmL +z, ArmR -z)
      // so they folded into the body, and the body never left the hood (red hood over its face = no "arms up"). Now: faster,
      // the body drops 0.32 under the hoodie that stays on the tips, arms straight up as in 12
      const k = 0.55 + 0.45 * ease(clamp(t / 0.3)), wob = 0.1 * Math.sin(t * 7) * (1 - k * 0.5);
      SET.setMini(0.05, 0.22, 0.05, 0.06, 0.05 * Math.sin(t * 9)); SET.machine.updateMatrixWorld(true);
      const g = SET.mini.grab.getWorldPosition(v3(0, 0, 0));
      SET.bear.visible = true; SET.bear.rotation.set(0, 0.1, wob * 0.6); SET.bear.position.copy(g).sub(HG).add(v3(0, -0.3 * k, 0.1 * k)); // down and out in front of the pile
      if (SET.bearHoodie) { SET.bearHoodie.position.y += 0.3 * k; SET.bearHoodie.position.z -= 0.1 * k; }                                    // the hoodie stays on the tips
      if (SET.bearArms) { SET.bearArms[0].rotation.z = 2.6 * k; SET.bearArms[1].rotation.z = -2.6 * k; }
      keyWarm(g.clone().add(v3(0.4, 0.6, 1.4)), 1.6, 0xffc0e0);
      return;
    }
    look(LK('claw'), danFeet(T)); cold(); clink(0.3);
    const tl = W(40, 'like'); world3(40, t, T, { danFace: T < tl + 0.12 ? 'f_c_wail' : 'shock', hug: 1 });
    keyWarm(danFeet(T).add(v3(2.0, 1.4, 2.2)), 1.8, 0xffc890); });
  // 41 So I let go, and threw my arms straight up.
  sh(41, (u, t, d, T) => { look(LK('claw'), danFeet(T)); cold(); clink(0.3);
    const tg = W(41, 'go'), tt = W(41, 'threw'), wide = snapAbs(T, tg - 0.1), up = pop(T - tt);
    world3(41, t, T, { danFace: 'f_c_brave', hug: 1 - clamp(wide), wide: clamp(wide) * (1 - clamp(up)), up: clamp(up) });
    keyWarm(danFeet(T).add(v3(2.2, 0.6, 2.2)), 2.4 + 2.0 * clamp((T - tg) * 2), 0xffc070); }); // the brave gold light comes in
  // 42 I slid right out of my hoodie.
  sh(42, (u, t, d, T) => { look(LK('claw'), FEET_SLIP); cold(); clink(0.3);
    world3(42, t, T, { danFace: 'f_c_brave', up: 1 });
    keyWarm(FEET_SLIP.clone().add(v3(2.2, 0.6, 2.2)), 3.2, 0xffc070); });
  // 43 SPLASH. Right back in the fountain, next to Kyle.
  sh(43, (u, t, d, T) => { look(LK('claw'), SP.splash); hemi.intensity = Math.min(1.15, hemi.intensity * 1.1); clink(0.1);
    world3(43, t, T, { danFace: 'shock', danRy: faceTo(SP.splash, SP.kyle.clone().lerp(ST.b43, 0.7)), danLook: KH.clone().lerp(ST.b43, 0.5), kyleLook: DH.clone().lerp(ST.b43, 0.4), kyleRy: faceTo(SP.kyle, SP.splash.clone().lerp(ST.b43, 0.75)) });
    keyWarm(ST.b43.clone().add(v3(0.5, 2.2, 0)), 3.0, 0xffc080); });
  // 44 The claw went up into the clouds holding one empty blue hoodie.
  sh(44, (u, t, d, T) => { look(LK('claw'), SP.splash); clink(0.3 + 0.5 * clamp((T - W(44, 'clouds')) * 1.5));
    world3(44, t, T, { noDan: true, kyleLook: clawTop(T) });
    keyWarm(clawTop(T).add(v3(2.5, -5.4, 2.0)), 3.5, 0xffc890); hemi.intensity *= 1.15; });
  // 45 Three tries. No kid. The sky turned blue again.  (the claw look fades to day over "the sky turned blue")
  sh(45, (u, t, d, T) => { const t0 = W(45, 'sky') - 0.1, t1 = W(45, 'blue') + 0.25, k = ease(clamp((T - t0) / Math.max(0.3, t1 - t0)));
    if (k < 1) look(LK('claw'), C); else look('day', C);
    world3(45, t, T, { danFace: 'happy', danLook: SP.miaRim.clone().setY(1.6) });
    cloudBreak(k); if (k < 1) skyBlend(k);
    if (tagIs('wall')) keyWarm(ST.a45.clone().add(v3(0.5, 1.8, 0)), 2.6, 0xffc080); });
  // 46 Mia never wanted to win a bear. She wanted to see how they got away.
  sh(46, (u, t, d, T) => { look('day', SP.miaEdge); world3(46, t, T, { danFace: 'normal', danLook: SP.miaEdge.clone().setY(1.5) }); cloudBreak(1);
    keyWarm(ST.a46.clone().add(v3(0, 1.6, 0)), 1.6, 0xffd0a0); });
  // 47 All year. With my lunch money.
  sh(47, (u, t, d, T) => { look('day', SP.splash); world3(47, t, T, { danFace: T < W(47, 'money') ? 'shock' : 'happy', danLook: SP.miaEdge.clone().setY(1.5), danRy: faceTo(SP.splash, SP.miaEdge) }); cloudBreak(1);
    keyWarm(ST.a47.clone().add(v3(0, 1.6, 0)), 2.0, 0xffd0a0); });
  // 48 She climbed into the fountain and took my hand.
  sh(48, (u, t, d, T) => { look('day', SP.splash); world3(48, t, T, { danFace: 'normal', danLook: MIH, danHand: snapAbs(T, W(48, 'took') - 0.15) }); cloudBreak(1);
    keyWarm(ST.a48.clone().add(v3(0, 2.0, 0)), 2.4, 0xffd0a0); });
  // 49 "Stay next to me," she said. "Nothing grabs you."
  sh(49, (u, t, d, T) => { look('day', SP.splash); cloudBreak(1);
    world3(49, t, T, { danFace: T < W(49, 'nothing') ? 'normal' : 'happy', danHand: T < W(49, 'nothing') ? 1 : 0, hugMia: snapAbs(T, W(49, 'nothing')), danLook: T < W(49, 'nothing') ? MIH : MIH.clone().lerp(ST.b49, 0.4) });
    keyWarm((tagIs('mia') ? ST.a49 : ST.b49).clone().add(v3(0, 1.6, 0)), 2.2, 0xffd0a0); });
  // 50 In this town, the claw comes for one kid every year.
  sh(50, (u, t, d, T) => { look('day', C); world3(50, t, T, { danFace: 'happy', hugMia: 1 }); cloudBreak(1); });
  // 51 This year, it got a hoodie.  (inside the cloud: SET.cloudInside at FRAMES.CLOUD, the claw and the empty hoodie)
  if (!FRAMES.CLOUD) FRAMES.CLOUD = v3(0, 60, 0);
  if (!SET.cloudInside) { // fallback billows round the chamber
    const CI = gate(new THREE.Group(), () => CUR.i === 51); CI.position.copy(FRAMES.CLOUD); world.add(CI);
    const r = rng(515), geo = new THREE.SphereGeometry(1, 16, 12), m = new THREE.MeshStandardMaterial({ color: 0x6a5a8e, roughness: 1, emissive: 0x1c142c });
    for (let k = 0; k < 70; k++) { const a = r() * 2 * PI, el = (r() - 0.5) * PI * 0.9, dd = 12 + r() * 9, s = 3 + r() * 5; const b = mesh(geo, m, CI, false); b.scale.set(s, s * 0.7, s); b.position.set(Math.cos(el) * Math.sin(a) * dd, Math.sin(el) * dd, Math.cos(el) * Math.cos(a) * dd); }
  }
  sh(51, (u, t, d, T) => { const O = FRAMES.CLOUD; look(LK('cloud_in'), O); if (SET.cloud) SET.cloud.visible = false;
    const sw = Math.sin(T * 1.3) * 0.05, top = O.clone().add(v3(0, 3.2, 0)), ry = 0.6 + T * 0.04;
    CLAW.g.visible = true; CLAW.g.position.copy(top); CLAW.g.rotation.set(sw * 0.4, ry + deg(240), sw); CLAW.setOpen(0.05); CLAW.glow(2.0); CLAW.g.updateMatrixWorld(true);
    if (SET.setCable) SET.setCable(top.clone().add(v3(0, 30, 0)));
    hoodieAt(tipOf(), ry + sw, 0, Math.sin(T * 1.7) * 0.07, t, sw * 0.4, sw);
    world3(51, t, T, { noDan: true, noClaw: true });
    keyWarm(O.clone().add(v3(3.5, 0.5, 4.5)), 4.5, 0xd8c0ff); hemi.intensity *= 1.25; });

  // =====================================================================================================================
  // SUB-SHOTS (the edit). Cuts on words; distances AUTHORED for the zoom-out (same lens). Every station above / below.
  // =====================================================================================================================
  const A = p => [p.x, p.y, p.z];
  const add = (p, x, y, z) => [p.x + x, p.y + y, p.z + z];
  const sub = {};
  const fAir = [0, 1.4, 0];                                            // look at his chest: head in the upper third
  // 34: low insert on his sneakers lifting off the stones, from his right side (Mia on his left, out of the lens)
  sub[34] = [{ P: A(ST.a34), L: add(SP.dan, 0, 0.26, 0), L1: add(SP.dan, 0, 0.72, 0), push: 0.08, fov: 40 }]; // QA_FINAL: look lower (the sneakers and the stones)
  // 35a: FS rising over the fountain from the west annulus (tilt up with him); 35b @ mom: MS Mom screaming
  sub[35] = [
    { P: A(ST.a35), L: A(SP.dan), trk: ['a3dan', [0, 1.3, 0], 1], push: 0.04, fov: 40 },
    { at: 'mom', tag: 'mom', P: A(ST.b35), L: add(SP.momFront, 0, 1.75, 0), push: 0.08, fov: 44 },
  ];
  // 36a: from above and in front (key side): he looks DOWN at the drop; 36b @ so: low 3/4, hugging the prong
  sub[36] = [
    { L: A(skyP), trk: ['a3dan', fAir, 1], a: 35, e: 26, r: 5.6, push: 0.08, fov: 40 },
    { at: 'so', L: A(skyP), trk: ['a3dan', fAir, 1], a: 72, e: -10, r: 4.4, push: 0.08, roll: [0, 1.5], fov: 40 },
  ];
  // 37a: low, the claw rattling; 37b @ but: MCU slightly above, rising with him (the roofs slide down behind him)
  sub[37] = [
    { L: A(skyP), trk: ['a3dan', fAir, 1], a: 22, e: -8, r: 4.5, push: 0.06, roll: [0, 2.5], fov: 40 },
    { at: 'but', L: A(skyP), trk: ['a3dan', [0, 1.5, 0], 1], a: 70, e: 8, r: 4.9, push: 0.08, fov: 38 },
  ];
  // 38a: high 3/4 from above and outboard: the fountain and the roofs below him; 38b @ the#1: from under him up to the cloud
  { const f = danFeet(W(38, 'the', 1) + 0.5), P = v3(f.x + 1.98, f.y - 2.4, f.z + 1.98), Ld = v3(-0.707 * Math.cos(deg(62)), Math.sin(deg(62)), -0.707 * Math.cos(deg(62)));
    sub[38] = [
      { L: A(skyP), trk: ['a3dan', [0, 1.2, 0], 1], a: 45, e: 40, r: 6.6, push: 0.06, fov: 44 },
      { at: 'the#1', tag: 'up', P: A(P), L: A(P.clone().addScaledVector(Ld, 10)), push: 0.1, fov: 44 },
    ]; }
  // 39a: his POV straight down on the square, Mia running to the rim; 39b @ anyone: Mia on the rim, from above the water
  { const fe = danFeet(LS(39) + 0.3), eye = fe.clone().add(v3(0, 1.85, 0)).addScaledVector(FWD, 0.5), mh = SP.miaRim.clone().add(v3(0, 1.45, 0)), inw = C.clone().sub(SP.miaRim).setY(0).normalize();
    sub[39] = [
      { tag: 'pov', P: A(eye), L: A(v3(lerp(SP.mia.x, SP.miaRim.x, 0.5), 0, lerp(SP.mia.z, SP.miaRim.z, 0.5))), push: 0.08, fov: 40 },
      // QA: was 2.1 m in and 3.7 m above her (looking straight down: her raised arms came at the lens and hid her face, washed out
      // in the sting): now in front of her up-turned face, 4.2 m out over the basin and 1 m above it: she yells up at him, the crowd behind
      { at: 'anyone', tag: 'mia', P: A(mh.clone().addScaledVector(inw, 3.9).addScaledVector(v3(-inw.z, 0, inw.x), -0.9).add(v3(0, 1.05, 0))), L: A(mh.clone().add(v3(0, 0.05, 0))), push: 0.06, crash: 0.3, crashAt: 'arms', fov: 40 },
    ]; }
  // 40a: ECU insert, the bear (act 1's 12b framing: in front of the machine glass); 40b @ like: MCU, his eyes snap open
  sub[40] = [
    ARC_OK ? { tag: 'bear', fr: 'ARC', L: [AM.x + 0.05, 1.42, AM.z + 0.22], a: 10, e: 8, r: 1.3, push: 0.06, fov: 34 }
      : { tag: 'nobear', L: A(skyP), trk: ['a3dan', [0, 1.5, 0], 1], a: 40, e: -4, r: 4.2, push: 0.06, fov: 40 },
    { at: 'like', L: A(skyP), trk: ['a3dan', [0, 1.5, 0], 1], a: 55, e: -6, r: 4.6, push: 0.1, fov: 40 },
  ];
  // 41a: he lets go (arms open); 41b @ threw: KEY, low from below and in front, the claw and the cloud behind him
  sub[41] = [
    { L: A(skyP), trk: ['a3dan', fAir, 1], a: 30, e: -8, r: 4.5, push: 0.08, fov: 40 },
    { at: 'threw', L: A(skyP), trk: ['a3dan', [0, 1.75, 0], 1], a: 45, e: -12, r: 5.2, push: 0.06, fov: 44 },
  ];
  // 42a: the frame HOLDS on the claw: he slides out of the hoodie and drops out of the bottom of the frame
  { const c = FEET_SLIP.clone().add(v3(0, 1.6, 0)), dir = v3(Math.sin(deg(62)), 0, Math.cos(deg(62)));
    sub[42] = [{ L: A(c), P: A(c.clone().addScaledVector(dir, 5.0).add(v3(0, -1.0, 0))), push: 0.06, fov: 44 }]; }
  // 43a: WS high from the north aisle: SPLASH in the fountain; 43b @ in: MS two-shot in the water, from the north plaza
  sub[43] = [
    { P: A(ST.a43), L: A(SP.splash.clone().setY(1.6)), push: 0.06, fov: 44 },
    { at: 'in', tag: 'two', P: A(ST.b43), L: A(ST.b43L), push: 0.06, fov: 44 },
  ];
  // 44a: from the water by Daniel, looking up: the claw rising with the empty hoodie; 44b @ empty: long lens on the hoodie
  sub[44] = [ // the claw's x/z stay over skyP: both lenses sit off to the side, low-ish, looking up at ~35-45 deg
    { P: A(skyP.clone().add(v3(7.5, 11, 6.5))), L: A(skyP.clone().setY(18)), trk: ['a3claw', [0, -4.6, 0], 1], push: 0.08, fov: 40 },
    { at: 'empty', P: A(skyP.clone().add(v3(9, 15, -4))), L: A(skyP.clone().setY(24)), trk: ['a3claw', [0, -(CLAW.drop + 0.6), 0], 1], push: 0.06, crash: 0.2, crashAt: 'hoodie', fov: 36 },
  ];
  // 45a: WS the wall of faces cheering, Mia on the rim in front, from the west annulus; 45b @ the#0: low wide from the south step
  sub[45] = [
    { tag: 'wall', P: A(ST.a45), L: add(C, -6.0, 2.3, -3.2), push: 0.06, fov: 48 },
    { at: 'the#0', P: add(C, 3.6, 0.8, 4.6), L: add(C, -4, 18, -16), push: 0.06, fov: 48 },
  ];
  // 46a: MS Mia on the west rim, from the annulus; 46b @ how: Pizza Pete's sign across the square, long lens
  sub[46] = [
    { P: A(ST.a46), L: A(SP.miaEdge.clone().setY(2.0)), push: 0.06, fov: 44 },
    { at: 'how', P: A(ST.b46), L: A(PIZZA_SIGN), push: 0.08, fov: 30 },
  ];
  // 47a: MS Daniel in the water, from Mia's side of the annulus; he laughs on "money"
  sub[47] = [{ P: A(ST.a47), L: A(DH.clone().add(v3(0, -0.1, 0))), push: 0.08, fov: 44 }];
  // 48a: side-on two-shot from the north-west plaza; the lens pans with Mia from the rim to his side
  // QA: the side-on station ST.a48 saw the back of Mia's head (her ponytail hid her profile) all through the line; the lens is
  // now OTS behind Daniel's right shoulder on the north-west plaza: her face to us as she climbs in and takes his hand
  sub[48] = [{ P: A(SP.splash.clone().add(v3(1.09, 0, -3.59)).setY(1.9)), L: A(SP.miaEdge.clone().setY(1.5).lerp(ST.a48L, 0.1)), L1: A(ST.a48L), push: 0.08, fov: 44 }];
  // 49a: OTS high over Daniel's shoulder onto Mia saying it back; 49b @ nothing: the three of them, from the north-west
  sub[49] = [
    { tag: 'mia', P: A(ST.a49), L: A(MIH.clone().add(v3(0, 0.05, 0))), push: 0.06, fov: 42 },
    { at: 'nothing', P: A(ST.b49), L: A(ST.b49L), push: 0.06, fov: 46 },
  ];
  // 50a: crane up and back off the fountain (from the north); 50b @ comes: the aerial (mirror of 0a), sunny
  sub[50] = [
    { P: add(C, -1.5, 6.5, -7.5), P1: add(C, -4, 22, -17), L: A(SP.splash.clone().setY(0.6)), fov: 44 },
    { at: 'comes', P: add(C, 75, 26, 95), L: add(C, 0, 4, 0), push: -0.06, roll: [1.5, 0], fov: 44 },
  ];
  // 51a: inside the cloud, the claw and the hoodie swing in the fog; 51b @ got: the empty hoodie, CRASH on "hoodie"
  sub[51] = [
    { fr: 'CLOUD', P: [5.1, -0.6, 5.1], L: [0, -0.7, 0], push: 0.1, fov: 48 },
    { at: 'got', fr: 'CLOUD', L: [0, 3.2 - CLAW.drop - 0.8, 0], a: 25, e: -6, r: 5.0, crash: 0.25, crashAt: 'hoodie', fov: 40 },
  ];

  // SOUND: cues.js owns every object cue on these lines (OBJ entries 34-51, gated on the screen) and the beds; nothing here.
  function events() {}

  return { lines: [L0, L1], shots, sub, events };
}
