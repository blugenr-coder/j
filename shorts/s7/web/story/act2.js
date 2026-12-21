// "THE CLAW" (s7) — act 2: lines 17-33 (the coat, the pact, Claw Day: try one, try two, the last try, grabbed by the hood).
// Contract: export default (E) => ({ lines: [17, 33], shots, sub, events(H) })   (docs/ENGINE.md; the cut is docs/shotlist.md)
//  17 I zipped her into it. She squirted out of my hands like soap.   18 I just wore my blue hoodie.
//  19 I held her slippery hand. "Stay next to me, and nothing grabs you."   20 At noon, we all waited by the fountain. The sky went dark.
//  21 Then, from the clouds: CLINK. Like a quarter going into a claw machine.   22 Try one.   23 It grabbed Kyle by his backpack.
//  24 Twelve hot dogs, and it lifted him like a hamster.   25 Then it wobbled and dropped him. Too heavy! SPLASH, right in the fountain.
//  26 CLINK. Try two.   27 It came straight down at Mia.   28 It squeezed her raincoat and slid right off. The butter worked.
//  29 Mia didn't scream. She just watched that claw go up.   30 CLINK. Last try.
//  31 Its shadow slid across the square, past Kyle, past Mia, and stopped. On me.   32 The only kid in the square with no butter.
//  33 The claw grabbed me by my hood.
//
// The lake grammar as boat2 rebuilt it (docs/LAKE_STYLE.md), with THE ONE CHANGE the user asked for: every camera is about 50 %
// farther from its subject than boat2, with the SAME lens (fov 36-48 here; never wider). Distances are AUTHORED below
// (r 3.8-5.2 on faces, head ~13-15 % of the frame; PULL stays 1). Every camera stands by hand where nothing is between it and
// the subject (docs/shotlist.md §0.1: station B inside the fountain basin over the water, the NW / N aisles, the SE steps).
// Every cut is a WORD (sub-shot `at`), every timing inside a shot is word-relative (wd()): the voice is a Piper placeholder.
//
// WORLD CONTRACT (read from sets.js; every piece has a fallback, so a frame never breaks):
//   SET.spots[name] or a node of that name: DanSpot MiaSpot MomSpot KyleRim KyleSit CableExit CoinSlot   (fallbacks: shotlist §0.1)
//   sets.js FOUNTAIN { r, top, water } (or SET.FOUNTAIN)      LOOKS claw / arcade (fallbacks dusk / indoor)
//   the sky claw: SET.claw | SET.skyClaw | G.cw_sky_claw (nodes ProngA/B/C, GrabBag)  -> else a code claw (fallback)
//   the cloud: SET.cloud | G.cw_storm_cloud | a node GlowSlot  -> else a code lid + funnel + coin-slot glow (fallback)
//   coats: SET.coat(id, on) when the sets provide it -> else code shells (yellow, glossy) on Mia and the crowd kids
//   Daniel's hood, Kyle's backpack + hot dog, the square clock, the porch, a coin slot, a coat rack: code fallbacks, built only
//   when the world has nothing there. All of this act's own objects are invisible outside lines 17-33 (a visibility getter).
// Sound: none pushed here. cues.js (the sound author) reads every object cue off the screen; this act names its fallback
// objects the way cues.js looks for them (SkyClaw / ClawHub / Prong_0..2, Funnel / GlowSlot / GlowRing / CableExit, CoinSlot).
import * as SETS from './sets.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function act2(E) {
  const { THREE, v3, PI, S, look, cam, CH, SET, wd, spr, pop, clamp, lerp, ease, seg, world, warm, prac, red, hemi, sun, CUR, face2, tagIs, subT,
    G, place, canvasTex, std, FRAMES, LOOKS, hash, scene, renderer } = E;
  const DEG = 180 / PI, A = p => [p.x, p.y, p.z];
  const ACT = () => CUR.i >= 17 && CUR.i <= 33;
  const gate = (o, f) => { Object.defineProperty(o, 'visible', { get: () => ACT() && (!f || f()), set() {}, configurable: true }); return o; };
  const OWN = gate(new THREE.Group()); OWN.name = 'act2_props'; world.add(OWN);
  const LK = n => (LOOKS[n] ? n : ({ claw: 'dusk', arcade: 'indoor', cloud_in: 'fog' }[n] || 'day'));

  // ======================================================================================= 0. the world, by name
  world.updateMatrixWorld(true);
  const NAMED = {}; world.traverse(o => { if (o.name && !NAMED[o.name]) NAMED[o.name] = o; });
  const byName = n => NAMED[n] || null;
  const spot = (names, fb) => {
    for (const n of [].concat(names)) {
      const s = SET.spots && SET.spots[n]; if (s) return s.isVector3 ? s.clone() : v3(s[0], s[1], s[2]);
      const o = byName(n); if (o) return o.getWorldPosition(v3(0, 0, 0));
    }
    return v3(fb[0], fb[1], fb[2]);
  };
  // is anything of the world (not characters, not this act) standing in this box? (decides whether a fallback is built)
  const occupied = (cx, cz, hx, hz, y0 = 0.6, y1 = 6) => {
    const q = new THREE.Box3(v3(cx - hx, y0, cz - hz), v3(cx + hx, y1, cz + hz)), b = new THREE.Box3();
    let hit = false; const skip = new Set([OWN, ...Object.values(CH).map(c => c.g)]);
    world.traverse(o => {
      if (hit || !o.isMesh || o.isReflector) return;
      for (let p = o; p; p = p.parent) if (skip.has(p)) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      const s = b.getSize(v3(0, 0, 0)); if (s.x > 120 || s.z > 120) return; // the ground / the sky
      if (b.intersectsBox(q)) hit = true;
    });
    return hit;
  };

  // ---------- layout (docs/shotlist.md §0.1; the sets' nodes win when they exist) ----------
  const FT = SET.FOUNTAIN || SETS.FOUNTAIN || {};
  const FR = FT.r ?? 4.6, FTOP = FT.top ?? 0.75;
  const FW = (byName('Water') ? byName('Water').getWorldPosition(v3(0, 0, 0)).y : null) ?? FT.water ?? 0.55;
  const O = v3(0, 0, 0);                                                   // the fountain centre
  const DAN = SET.MAP && SET.MAP.danSpot ? SET.MAP.danSpot.clone() : spot('DanSpot', [-5.2, 0, -3.6]);
  const MIA = SET.MAP && SET.MAP.miaSpot ? SET.MAP.miaSpot.clone() : spot('MiaSpot', [-3.9, 0, -4.9]);
  const MOM = SET.MAP && SET.MAP.momSpot ? SET.MAP.momSpot.clone() : spot('MomSpot', [-6.0, 0, -5.6]);
  const MP = SET.MAP || {};
  const KRIM = MP.kyleRim ? MP.kyleRim.clone() : spot(['KyleRim', 'KyleOnRim'], [0.4, FTOP, -(FR - 0.3)]);
  const KSIT = MP.kyleSit ? MP.kyleSit.clone() : spot('KyleSit', [0.2, FW, -Math.min(2.8, FR - 1.0)]);
  const FUN = SET.MAP && SET.MAP.cableExit ? SET.MAP.cableExit.clone() : spot(['CableExit', 'Funnel'], [0, 32, 0]);
  const faceTo = (a, b) => face2(a, b) + PI;                               // ry that turns a character at a toward b
  const RYD = faceTo(DAN, O), RYM = faceTo(MIA, O);
  // head centre above the feet, measured on the avatars at boot (fallbacks: ENGINE.md)
  const HY = { dan: 1.81, mia: 1.6, mom: 2.05, kyle: 1.9 };
  {
    const b = new THREE.Box3();
    for (const id of Object.keys(HY)) {
      const ch = CH[id]; if (!ch) continue; E.resetChar(ch); ch.g.position.set(0, 0, 0); ch.g.updateMatrixWorld(true);
      const hm = ch.P.HeadMesh; if (!hm.geometry.boundingBox) hm.geometry.computeBoundingBox();
      b.copy(hm.geometry.boundingBox).applyMatrix4(hm.matrixWorld); HY[id] = +b.getCenter(v3(0, 0, 0)).y.toFixed(3); E.resetChar(ch);
    }
  }
  const head = (id, feet, dy = 0) => v3(feet.x, feet.y + HY[id] + dy, feet.z);
  // orbit spec around a target: arel = yaw relative to the subject's facing ry (0 = in front of the face, + = toward their left)
  const orb = (tgt, ry, arel, e, r, o = {}) => ({ L: A(tgt), a: ry * DEG + 180 + arel, e, r, ...o });
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const addRot = (ch, k, x, y = 0, z = 0) => ch.P[k].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z)));
  // R6 kneel: both legs swung straight back, the body lowered so they lie on the floor (Roblox style)
  const kneel = (id, k = 1) => { const ch = CH[id]; addRot(ch, 'LegL', -1.5 * k, 0, -0.05); addRot(ch, 'LegR', -1.5 * k, 0, 0.05); ch.g.position.y -= 0.62 * k * (ch.sc / CH.dan.sc); };
  // sitting on the FLOOR (the sit clip sits on a chair): lowered by the hip height
  const floorSit = (id) => { const ch = CH[id]; ch.g.position.y -= 0.58 * (ch.sc / CH.dan.sc); };

  // ======================================================================================= 1. this act's own props
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd6d9df, metalness: 0.55, roughness: 0.24 });
  const gun = new THREE.MeshStandardMaterial({ color: 0x4a4e56, metalness: 0.5, roughness: 0.4 });
  const capRed = new THREE.MeshStandardMaterial({ color: 0xb8322c, roughness: 0.35, metalness: 0.15 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.8 });
  const glowM = (c, i = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4, name: 'Glow' });

  // ---------- the sky claw: sets.js's SET.claw (cw_sky_claw: origin = the hub / cable eye, GrabBag 4.81 below; hidden by default and
  // put back by reset() every frame; SET.clawOpen(k) 0 shut .. 1 open 38 deg; the cable follows it in after()) -> else a code claw
  const SC = SET.claw && SET.clawOpen ? SET.claw : null;
  let CLAW = SC, PRONGS = [], GRAB = 4.81, clawOn = false, CLAW_FB = !SC;
  if (SC) { SC.updateMatrixWorld(true); const gb = SET.clawNode && SET.clawNode('GrabBag'); if (gb) GRAB = +(SC.getWorldPosition(v3(0, 0, 0)).y - gb.getWorldPosition(v3(0, 0, 0)).y).toFixed(3); }
  else { CLAW = buildClaw(); OWN.add(CLAW); gate(CLAW, () => clawOn); }
  // the code claw's cable (only with the code claw: the sets' cable follows SET.claw)
  const cableT = canvasTex(32, 128, (g, w, h) => { g.fillStyle = '#9aa0a8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,44,50,0.7)'; g.lineWidth = 3; for (let y = -w; y < h + w; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * 0.8); g.stroke(); } });
  cableT.wrapS = cableT.wrapT = THREE.RepeatWrapping;
  const CABLE = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 8, 1, true), new THREE.MeshStandardMaterial({ map: cableT, metalness: 0.4, roughness: 0.35 }));
  CABLE.name = 'ClawCable'; OWN.add(CABLE); gate(CABLE, () => clawOn && CLAW_FB);
  // pose the claw: hub (cable eye) at p, open 0 (shut) .. 1 (open), tilt tx / tz radians, flop = loose prongs
  function claw(p, open = 1, o = {}) {
    clawOn = true; const fl = o.flop || 0, t = CUR.T;
    if (SC) {
      SC.visible = true; SC.position.copy(p); SC.rotation.set(o.tx || 0, o.ry ?? 0.4, o.tz || 0);
      SET.clawOpen(clamp(open, -0.05, 1.1), fl ? [0, 1, 2].map(k => 0.35 * fl * Math.sin(t * 12.6 + k * 1.7) - 0.1 * fl) : 0);
      if (fl) SET.clawProngs.forEach((q, k) => q.rotateX(0.12 * fl * Math.sin(t * 13 + k * 2.1)));
      if (SET.setCable) SET.setCable(FUN, null, -p.y * 0.4);
      return;
    }
    CLAW.position.copy(p); CLAW.rotation.set(o.tx || 0, o.ry ?? 0.4, o.tz || 0);
    PRONGS.forEach((pr, k) => { pr.o.rotation.z = lerp(-0.02, 0.66, open) + fl * 0.22 * Math.sin(t * 9 + k * 2.1); });
    const top = FUN.clone(), bot = p.clone(), len = top.distanceTo(bot);
    CABLE.position.copy(top).lerp(bot, 0.5); CABLE.scale.set(1, Math.max(0.01, len), 1);
    CABLE.quaternion.setFromUnitVectors(v3(0, 1, 0), top.clone().sub(bot).normalize());
    cableT.repeat.set(1, len * 2); cableT.offset.y = -p.y * 2;
  }
  const grabTo = (pt) => v3(pt.x, pt.y + GRAB, pt.z); // hub position that puts the shut tips on point pt

  // ---------- the cloud: the sets' (SET.clink(k, red) pulses the slot / ring and lights the billows) or a code lid + funnel ----------
  const HAVE_CLOUD = !!(SET.cloud || G.cw_storm_cloud);
  const CL = HAVE_CLOUD ? null : buildCloud();
  const PL = new THREE.PointLight(0xd8c8ff, 0, 70, 1.2); PL.position.set(FUN.x, 14, FUN.z); world.add(PL);
  Object.defineProperty(PL, 'intensity', { get: () => (ACT() && !SET.clink ? PL.userData.k || 0 : 0), set(v) { PL.userData.k = v; }, configurable: true });
  function glow(k, isRed = 0) { // the funnel: violet-white CLINK pulse, red for the last try
    if (SET.clink) { SET.clink(clamp(k), isRed); return; }
    const c = isRed ? new THREE.Color(0xff3030) : new THREE.Color(0xe6dcff);
    if (CL) { CL.slot.material.emissive.copy(c); CL.slot.material.emissiveIntensity = 0.3 + 4 * k + 1.2 * isRed; CL.ring.material.emissive.copy(isRed ? c : new THREE.Color(0xb8a0ff)); CL.ring.material.emissiveIntensity = 0.3 + 2.5 * k + 1.6 * isRed;
      CL.funnel.rotation.y = CUR.T * 0.25; CL.swirl.rotation.y = -CUR.T * 0.12; }
    PL.color.copy(isRed ? new THREE.Color(0xff4030) : new THREE.Color(0xd8c8ff)); PL.intensity = 9 * k;
  }
  const clinkK = (t, tw) => (t >= tw - 0.02 ? Math.exp(-(t - tw) * 3.2) : 0);

  // ---------- the claw's shadow on the square (a crisp decal: the sun's shadow box cannot reach) ----------
  const shT = canvasTex(256, 256, (g, w) => {
    const c = w / 2; g.translate(c, c);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, c); rg.addColorStop(0, 'rgba(10,6,20,0.85)'); rg.addColorStop(0.55, 'rgba(10,6,20,0.7)'); rg.addColorStop(1, 'rgba(10,6,20,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, c * 0.42, 0, 2 * PI); g.fill();
    for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * 2 * PI / 3 + 0.3); g.fillStyle = 'rgba(10,6,20,0.78)'; g.beginPath(); g.moveTo(-14, -c * 0.3); g.quadraticCurveTo(-30, -c * 0.8, 10, -c * 0.95); g.lineTo(18, -c * 0.88); g.quadraticCurveTo(-6, -c * 0.7, 14, -c * 0.3); g.closePath(); g.fill(); g.restore(); }
  });
  const SHADOW = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  SHADOW.rotation.x = -PI / 2; SHADOW.renderOrder = 3; OWN.add(SHADOW); let shOn = false; gate(SHADOW, () => shOn);
  if (E.TRACK) { E.TRACK.a2shadow = SHADOW; E.TRACK.a2claw = CLAW; } // 31b: the lens follows the shadow (sub-shot trk)
  // QA_STORY: on the dark plaza of the last try the shadow decal did not read (dark on dark): in 31-32 it slides inside a red
  // pool of the funnel's light (an additive ground decal, POOL), so the claw shape reads wherever it is (stones, water, people)
  const poolT = canvasTex(256, 256, (g, w) => { const c = w / 2, rg = g.createRadialGradient(c, c, 0, c, c, c);
    rg.addColorStop(0, 'rgba(255,90,60,0.6)'); rg.addColorStop(0.45, 'rgba(255,70,50,0.45)'); rg.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); });
  const POOL = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 }));
  POOL.rotation.x = -PI / 2; POOL.renderOrder = 2; OWN.add(POOL); let poolOn = false; gate(POOL, () => poolOn && shOn);
  function shadowAt(p, size, pool = 0) { shOn = true; const inBasin = Math.hypot(p.x - O.x, p.z - O.z) < FR - 0.5; SHADOW.position.set(p.x, inBasin ? FW + 0.03 : 0.05, p.z); SHADOW.scale.set(size, size, 1);
    poolOn = pool > 0; if (poolOn) { POOL.position.set(p.x, SHADOW.position.y - 0.01, p.z); POOL.scale.set(size * pool, size * pool, 1); } }

  // ---------- coats (sets' or code shells), Daniel's hood, Kyle's backpack + hot dog ----------
  const KIDS = new Set(['mia']);
  const coatShells = {};
  function partMesh(ch, k) { return ch.P[k].children.find(n => n.isMesh) || null; }
  const coatM = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.17, metalness: 0.05, name: 'Oilskin' });
  const coatHem = new THREE.MeshStandardMaterial({ color: 0xd8a820, roughness: 0.25 });
  const toggleM = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.5 });
  function makeCoat(id) {
    const ch = CH[id]; if (!ch || coatShells[id]) return; const list = [];
    const add = (k, geo, pos, mat = coatM, rot) => { const m = partMesh(ch, k); if (!m) return; const s = new THREE.Mesh(geo, mat); s.position.set(...pos); if (rot) s.rotation.set(...rot); s.castShadow = true; s.name = 'CoatShell'; m.add(s); list.push(s); gate(s, () => coatOn(id)); };
    add('Torso', new RoundedBoxGeometry(2.22, 2.5, 1.2, 3, 0.18), [0, -0.22, 0]);                 // body + flared hem below the belt
    add('Torso', new RoundedBoxGeometry(2.3, 0.18, 1.26, 2, 0.06), [0, -1.42, 0], coatHem);         // the hem band
    add('Torso', new RoundedBoxGeometry(1.5, 0.42, 0.5, 2, 0.15), [0, 0.98, 0.42]);                 // the hood, down on the back
    add('Torso', new RoundedBoxGeometry(1.25, 0.28, 0.25, 2, 0.1), [0, 0.95, -0.55]);               // the collar
    for (const y of [0.45, -0.05, -0.55]) add('Torso', new RoundedBoxGeometry(0.32, 0.12, 0.08, 1, 0.04), [0.08, y, -0.62], toggleM); // toggles
    for (const k of ['ArmL', 'ArmR']) { add(k, new RoundedBoxGeometry(1.14, 1.55, 1.14, 2, 0.14), [0, 0.22, 0]); add(k, new RoundedBoxGeometry(1.2, 0.22, 1.2, 2, 0.08), [0, -0.5, 0], coatHem); }
    coatShells[id] = list;
  }
  const coatOn = id => KIDS.has(id) && (id === 'mia' ? CUR.i >= 17 : CUR.i >= 20) && !(id === 'mia' && CUR.i === 19 && false);
  const SETS_COAT = typeof SET.coat === 'function' ? SET.coat : null;
  // Daniel's hood (cw_hood_dan when the sets bring it: not wired yet; the code hood otherwise): HoodDown on the torso, HoodUp on the head
  const HOOD = { up: 0, stretch: 0 };
  const hoodM = new THREE.MeshStandardMaterial({ color: 0x1f63d8, roughness: 0.85 });
  const strM = new THREE.MeshStandardMaterial({ color: 0xd9d9d9, roughness: 0.8 });
  let HOOD_DOWN = null, HOOD_UP = null;
  {
    const ch = CH.dan, tm = partMesh(ch, 'Torso'), hm = ch.P.HeadMesh;
    if (tm && hm) {
      HOOD_DOWN = new THREE.Group(); HOOD_DOWN.name = 'HoodDown'; tm.add(HOOD_DOWN);
      const bunch = new THREE.Mesh(new RoundedBoxGeometry(1.55, 0.62, 0.62, 3, 0.25), hoodM); bunch.position.set(0, 0.86, 0.58); bunch.rotation.x = -0.35; bunch.castShadow = true; HOOD_DOWN.add(bunch);
      const lip = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.2, 0.3, 2, 0.08), hoodM); lip.position.set(0, 1.08, 0.4); HOOD_DOWN.add(lip);
      for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.75, 0.05), strM); d.position.set(0.28 * s, 0.55, -0.53); HOOD_DOWN.add(d); const tip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.08), strM); tip.position.set(0.28 * s, 0.13, -0.54); HOOD_DOWN.add(tip); }
      gate(HOOD_DOWN, () => HOOD.up < 0.5);
      HOOD_UP = new THREE.Group(); HOOD_UP.name = 'HoodUp'; hm.add(HOOD_UP);
      if (!hm.geometry.boundingBox) hm.geometry.computeBoundingBox();
      const hb = hm.geometry.boundingBox, hc = hb.getCenter(v3(0, 0, 0)), hs = hb.getSize(v3(0, 0, 0));
      // a soft shell round the back and top of the head, open at the face (the sphere's seam at -Z), a rolled rim round the opening
      const rx = hs.x * 0.5 + 0.2, ry = hs.y * 0.5 + 0.22, rz = hs.z * 0.5 + 0.2, open = 0.62 * PI;
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18, PI / 2 + open / 2 - PI, 2 * PI - open, 0, PI * 0.72), new THREE.MeshStandardMaterial({ color: 0x1f63d8, roughness: 0.85, side: THREE.DoubleSide }));
      shell.scale.set(rx, ry, rz); shell.position.set(hc.x, hc.y + 0.06, hc.z + 0.06); shell.castShadow = true; HOOD_UP.add(shell);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.11, 8, 28, PI * 1.25), hoodM);
      rim.scale.set(rx * 0.84, ry * 0.82, 1); rim.rotation.set(0, 0, -PI * 0.125); rim.position.set(hc.x, hc.y + 0.02, hc.z - rz * 0.62); HOOD_UP.add(rim);
      for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.9, 0.05), strM); d.position.set(hc.x + 0.28 * sx, hc.y - ry * 0.95 - 0.2, hc.z - rz * 0.55); HOOD_UP.add(d); }
      gate(HOOD_UP, () => HOOD.up >= 0.5);
    }
  }
  // Kyle's backpack (red and black, a big top loop) and his hot dog
  let BAG = null, BAG_LOOP = null, DOG = null;
  if (CH.kyle) {
    const tm = partMesh(CH.kyle, 'Torso'), am = partMesh(CH.kyle, 'ArmR');
    if (tm) {
      BAG = new THREE.Group(); BAG.name = 'Backpack'; tm.add(BAG);
      const bm = new THREE.MeshStandardMaterial({ color: 0xb02424, roughness: 0.75 }), km = new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.7 });
      const body = new THREE.Mesh(new RoundedBoxGeometry(1.55, 1.75, 0.8, 3, 0.22), bm); body.position.set(0, -0.05, 0.92); body.castShadow = true; BAG.add(body);
      const pocket = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.7, 0.3, 2, 0.12), km); pocket.position.set(0, -0.45, 1.36); BAG.add(pocket);
      for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.0, 0.08), km); st.position.set(0.5 * s, 0.05, -0.53); BAG.add(st); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 1.2), km); sh.position.set(0.5 * s, 1.02, 0.1); BAG.add(sh); }
      BAG_LOOP = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 20), km); BAG_LOOP.name = 'GrabLoop'; BAG_LOOP.position.set(0, 1.12, 0.9); BAG.add(BAG_LOOP);
      gate(BAG);
    }
    if (am) {
      DOG = new THREE.Group(); DOG.name = 'HotDog'; am.add(DOG);
      const bun = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.32, 1.1, 2, 0.14), new THREE.MeshStandardMaterial({ color: 0xd99a52, roughness: 0.7 })); DOG.add(bun);
      const dog = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.3, 10), new THREE.MeshStandardMaterial({ color: 0xa4402a, roughness: 0.5 })); dog.rotation.x = PI / 2; dog.position.y = 0.14; DOG.add(dog);
      const ket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 1.05), new THREE.MeshStandardMaterial({ color: 0xe0c020, roughness: 0.4 })); ket.position.y = 0.28; DOG.add(ket);
      DOG.position.set(0, -1.05, -0.35); let dogOn = false; DOG.userData.on = v => (dogOn = v); gate(DOG, () => dogOn);
    }
  }
  const dogOn = v => DOG && DOG.userData.on(v);

  // ---------- the splash (boat2's sprite splash, ported) ----------
  const dropT = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(240,250,255,0.85)'); r.addColorStop(1, 'rgba(220,240,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const sheetT = canvasTex(128, 256, (g, w, h) => { for (let k = 0; k < 60; k++) { const x = w / 2 + (hash(k, 1) - 0.5) * w * 0.7 * (1 - hash(k, 2) * 0.4), y = h * (0.15 + 0.85 * hash(k, 3)), r = 6 + 16 * hash(k, 4) * (y / h); const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(1, 'rgba(230,245,255,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const ringT = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, w * 0.28, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,0.9)'); r.addColorStop(0.75, 'rgba(240,248,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 90; k++) { const a = hash(k, 7) * 2 * PI, d = w * (0.3 + 0.2 * hash(k, 8)); g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, 3 + 7 * hash(k, 9), 0, 2 * PI); g.fill(); } });
  const SPL = (() => {
    const g = new THREE.Group(), dm = new THREE.SpriteMaterial({ map: dropT, transparent: true, depthWrite: false, fog: true });
    g.userData.drops = []; for (let k = 0; k < 60; k++) { const s = new THREE.Sprite(dm); g.add(s); g.userData.drops.push(s); }
    const col = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sheetT, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true }));
    const col2 = col.clone(); col2.rotation.y = PI / 2; g.add(col, col2); g.userData.cols = [col, col2];
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -3 }));
    ring.rotation.x = -PI / 2; ring.position.y = 0.04; g.add(ring); g.userData.ring = ring; g.userData.noRefl = true; E.tagged.push(g);
    OWN.add(g); g.userData.on = false; gate(g, () => g.userData.on); return g;
  })();
  function splash(pos, dt, size = 1) {
    SPL.userData.on = dt >= 0 && dt <= 2.6; if (!SPL.userData.on) return;
    SPL.position.set(pos.x, FW, pos.z);
    SPL.userData.drops.forEach((s, k) => { const a = hash(k, 11) * 2 * PI, vv = (2.2 + 3.2 * hash(k, 12)) * size, up = (3.0 + 4.5 * hash(k, 13)) * size, t0 = hash(k, 14) * 0.12, tt = dt - t0;
      const y = up * tt - 4.9 * tt * tt; if (tt < 0 || y < -0.05) { s.visible = false; return; }
      s.visible = true; const sp = vv * 0.32 * tt * (0.6 + 0.4 * hash(k, 15)); s.position.set(Math.cos(a) * (0.25 * size + sp), y, Math.sin(a) * (0.25 * size + sp)); s.scale.setScalar((0.06 + 0.12 * hash(k, 16)) * size * (1 - 0.4 * clamp(tt))); });
    const h = size * 2.6 * Math.sin(PI * clamp(dt / 0.9)) * (dt < 0.9 ? 1 : 0);
    SPL.userData.cols.forEach(c => { c.visible = h > 0.05; c.scale.set(size * (0.9 + 0.5 * clamp(dt / 0.9)), Math.max(0.01, h), 1); c.position.y = h / 2; c.material.opacity = 1 - clamp((dt - 0.5) / 0.4); });
    const r = SPL.userData.ring; r.scale.setScalar(size * (0.8 + 2.6 * Math.sqrt(clamp(dt / 2.4)))); r.material.opacity = 0.9 * (1 - clamp(dt / 2.6));
  }

  // ---------- fallbacks for places the world may not have yet ----------
  // the square clock (cl_square_clock at (-6.5, 0, -8.5) facing the fountain: shotlist §0.1)
  const CLOCK_P = spot('SquareClock', [-6.5, 0, -8.5]);
  let CLOCK = null, CLOCK_FACE = null;
  if (SET.clock && SET.setClock) { const mh = SET.clock.getObjectByName('MinuteHand'); SET.clock.updateMatrixWorld(true);
    CLOCK = { face: mh ? mh.getWorldPosition(v3(0, 0, 0)) : CLOCK_P.clone().setY(8.3), set: (hrs, sp) => SET.setClock(11, hrs >= 12 ? lerp(59, 60, sp) : 59) }; }
  if (!CLOCK) { CLOCK = buildClock(CLOCK_P); }
  CLOCK_FACE = CLOCK.face;
  // Daniel's porch (house_d on main street, deck y 0.9: shotlist §0.1) and the street around it
  const PORCH_Y = MP.porchDeckY ?? 0.9, DKNEEL = MP.porchDan ? MP.porchDan.clone() : v3(-6.2, PORCH_Y, 51.2), MSTAND = MP.porchMia ? MP.porchMia.clone() : v3(-6.2, PORCH_Y, 50.0);
  if (!SET.danHouse && !occupied(-5.6, 51, 1.2, 4, 0.4, 3)) buildPorch();
  // the coat rack by the hall door (kitchen) and a coin slot (arcade) for the inserts
  const KIT = FRAMES.KIT || v3(300, 0, 0), ARC = FRAMES.ARC || v3(340, 0, 0);
  const KP = (x, y, z) => v3(x, y, z).add(KIT);
  if (!byName('in_coat_rack') && !G.in_coat_rack) buildCoatRack(KP(-5.0, 0, -0.9));
  // the coin slot for the 21b match cut: the arcade's claw machine (cw_claw_machine, the same machine as act 1) -> else our coin door
  const MSLOT = SET.machine && SET.machine.getObjectByName('CoinSlot');
  if (MSLOT) SET.machine.updateMatrixWorld(true);
  const COIN_FB = MSLOT ? null : buildCoinPanel(v3(2.6, 0, -0.6).add(ARC)); // (named CoinSlot: cues.js reads it)
  const COIN = MSLOT ? MSLOT.getWorldPosition(v3(0, 0, 0)) : COIN_FB.slot, COIN_RY = MSLOT ? SET.machine.rotation.y : COIN_FB.ry;
  const QUARTER = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.016, 24), new THREE.MeshStandardMaterial({ color: 0xe6e8ec, metalness: 0.25, roughness: 0.3, emissive: 0x3a3a40 })); // QA: was metalness 0.6 with no env map: read dull grey-brown
  QUARTER.name = 'Quarter'; OWN.add(QUARTER); let qOn = false; gate(QUARTER, () => qOn);
  world.updateMatrixWorld(true);

  // ======================================================================================= 2. the crowd on Claw Day
  // ~24 townsfolk round the north-west half of the fountain (the south-east is the lens side). Two aisles stay clear: north of
  // Kyle's rim spot (x -1..2) and north-west behind Daniel and Mia (to (-9.5, -6.5)). Kids (yellow buttered coats) in front.
  // kid bodies: sets.js's kids (SET.KIDS, c24.., already scaled to kid height); else adults scaled 0.86. Adults: c0..
  const KID_POOL = (SET.KIDS && SET.KIDS.length ? SET.KIDS : ['c3', 'c10', 'c13', 'c17', 'c21', 'c0', 'c1', 'c2', 'c5', 'c7', 'c11', 'c22']).filter(id => CH[id]);
  const KID_REAL = !!(SET.KIDS && SET.KIDS.length);
  const ADULT_POOL = (SET.ADULTS || Array.from({ length: 24 }, (_, i) => 'c' + i)).filter(id => CH[id] && !KID_POOL.includes(id));
  const SLOTS = [
    // front row r ~6.6: kids (yellow raincoats)
    ['k', -6.6, 0.9], ['k', -6.4, -1.6], ['k', -2.3, -6.3], ['k', 2.6, -6.1], ['k', 4.5, -4.8], ['k', 5.9, -2.9], ['k', 6.6, -0.5], ['k', -6.2, 2.9],
    // second row r ~8.3
    ['a', -8.2, 1.6], ['k', -8.1, -1.4], ['a', -3.4, -7.7], ['k', 3.6, -7.6], ['a', 5.8, -6.1], ['a', 7.4, -3.6], ['k', 8.2, -0.8],
    // back row r ~10
    ['a', -9.9, -0.6], ['a', -10.0, 3.2], ['a', -4.8, -9.1], ['a', 4.2, -9.3], ['a', 7.0, -7.5], ['a', 9.0, -4.6], ['a', -8.6, 5.3],
    // the south-east steps (thin: the lens side)
    ['k', 1.8, 7.3], ['a', 4.6, 6.0],
  ];
  let nk = 0, na = 0;
  const CROWD = SLOTS.map(([kind, x, z]) => { const id = kind === 'k' ? KID_POOL[nk++] : ADULT_POOL[na++]; return id ? { id, x, z, kid: kind === 'k' } : null; })
    .filter(Boolean).map((c, k) => ({ id: c.id, p: v3(c.x, 0, c.z), kid: c.kid, s: c.kid && !KID_REAL ? 0.86 : 1, k }));
  for (const c of CROWD) if (c.kid) KIDS.add(c.id);
  if (!SETS_COAT) for (const id of KIDS) makeCoat(id);
  function crowd(t, o = {}) {
    for (const c of CROWD) {
      if (o.skip && o.skip(c)) continue;
      const lt = typeof o.lookAt === 'function' ? o.lookAt(c) : (o.lookAt || v3(0, 12, 0));
      const ry = faceTo(c.p, O) + (hash(c.k, 3) - 0.5) * 0.6;
      const f = typeof o.face === 'function' ? o.face(c) : (o.face || 'normal');
      const ex = typeof o.extra === 'function' ? o.extra(c) : {};
      S(c.id, c.p, ry, { t: t + c.k * 0.37, face: f, lookAt: lt, lookW: 0.85, ...ex });
      if (c.s !== 1) CH[c.id].g.scale.setScalar(c.s);
      if (SETS_COAT && c.kid) SETS_COAT(c.id, true);
    }
  }
  const cFace = (...f) => c => f[c.k % f.length];

  // the cast on the square (lines 20-33): Daniel and Mia side by side, Mom behind them, Kyle on the rim or in the water
  function cast(t, o = {}) {
    const look = o.look || v3(0, 14, 0);
    if (!o.noDan) S('dan', o.danAt || DAN, (o.danAt ? faceTo(o.danAt, o.danTo || O) : RYD) + (o.danTurn || 0), { t, face: o.dan || 'worried', lookAt: o.danLook || look, lookW: 0.9, calm: true, ...(o.danP || {}) });
    if (!o.noMia) S('mia', MIA, RYM + (o.miaTurn || 0), { t, face: o.mia || 'normal', lookAt: o.miaLook || look, lookW: 0.9, calm: true, ...(o.miaP || {}) });
    if (SETS_COAT) SETS_COAT('mia', true);
    if (!o.noMom && CH.mom) S('mom', MOM, faceTo(MOM, O) + 0.15, { t, face: o.mom || 'worried', lookAt: o.momLook || look, lookW: 0.8, calm: true, ...(o.momP || {}) });
  }
  // Kyle, sitting soaked in the fountain (after 25)
  function kyleSit(t, o = {}) { S('kyle', KSIT, faceTo(KSIT, KFACE), { t, sit: 1, face: o.face || 'blank', lookAt: o.lookAt || v3(0, 12, 0), lookW: 0.7, headX: o.headX ?? -0.2, calm: true }); floorSit('kyle'); } // headX: chin up, the new Kyle's fringe hides his eyes at eye level

  // ======================================================================================= 3. light, cards, per-frame reset
  const card = (text, t0, isRed) => {
    CUR.overlay = (ctx, W, H) => {
      const dt = CUR.lt - t0; if (dt < 0) return;
      const s = 0.82 + 0.18 * spr(dt, 7, 0.38), y = H * 0.22, fs = Math.round(W * 0.16 * s);
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${fs}px Cap`;
      ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.14; ctx.strokeStyle = 'rgba(10,6,14,0.85)';
      if (isRed) { ctx.shadowColor = 'rgba(255,40,30,0.95)'; ctx.shadowBlur = fs * 0.5; }
      ctx.strokeText(text, W / 2, y); ctx.fillStyle = isRed ? '#ff4a3a' : '#ffffff'; ctx.fillText(text, W / 2, y);
      ctx.shadowBlur = 0; ctx.fillText(text, W / 2, y); ctx.restore();
    };
  };
  // the look, plus this act's light: the CLINK glow, the red, a warm bounce on the faces (the lake's practical by the faces)
  function light(name, focus, o = {}) {
    look(LK(name), focus);
    glow(o.pulse || 0, o.red || 0);
    if (o.red) { red.position.set(FUN.x * 0.1 - 2, 9, -2); red.intensity = 2.2 * o.red; }
    if (o.warm) { warm.position.copy(o.warm[0]); warm.intensity = o.warm[1]; }
  }
  function frameReset() { clawOn = false; shOn = false; qOn = false; dogOn(false); HOOD.up = 0; SPL.userData.on = false; PL.intensity = 0; }

  // ======================================================================================= 4. the shots
  // kitchen layout (FRAMES.KIT, room-local; fits the lake room 12 x 10 and the 16 x 13 kitchen alike): the pair by the table
  const K_MIA = KP(0.2, 0, 1.6), K_DAN = KP(-1.0, 0, 1.9);         // 17a: Daniel kneels, facing her, both turned to the lens (+Z)
  const K_SKID0 = K_MIA, K_SKID1 = KP(-2.4, 0, 3.4), KCAM17b = KP(-4.8, 0.55, 6.2); // 17b: she skids at the low lens
  const H_DAN = KP(-5.6, 0, 1.3);                                  // 18a: by the hall doorway, the coat rack (-7.4, 1.6) behind him
  const KCAM18 = KP(-2.5, 1.5, 5.9);
  const d18 = KCAM18.clone().sub(head('dan', H_DAN)).setY(0).normalize(), r18 = v3(d18.z, 0, -d18.x); // toward the lens; screen-right
  const H_MIA = H_DAN.clone().addScaledVector(d18, 0.35).addScaledVector(r18, 0.8);
  // the Kyle lift: where he hangs (feet) through 23-25
  const KH0 = v3(KRIM.x, KRIM.y, KRIM.z), KH1 = v3(0.4, 2.7, -4.0), KH2 = v3(0.35, 3.6, -3.6), KOVER = v3(KSIT.x, 3.7, KSIT.z);
  const hangHub = (feet, ry = 0) => v3(feet.x + 0.4 * Math.sin(ry), feet.y + HY.kyle - 0.3 + GRAB, feet.z + 0.4 * Math.cos(ry)); // the loop on his upper back
  const KRY = -2.45;                                                // dangling, he swings round to face the south-east lenses
  const kRy = (t) => lerp(0.0, KRY, ease(clamp((t - 0.1) / 1.0)));   // (line 24: the turn as he goes up)
  const KFACE = v3(-3.6, 0, -0.4);                                  // Kyle sits soaked facing the west basin lens (25b, 31b)
  // Daniel runs to Mia when it comes down at her (27-29): behind her, screen-right of her in the basin lens (29a)
  const DMIA = v3(-3.9, 0, -6.3);
  // the claw turned so the gap between two prongs faces the basin lens (prong A is the cw_sky_claw's local +Z)
  const gapRy = (tgt, camP) => Math.atan2(camP.x - tgt.x, camP.z - tgt.z) + PI;
  const RY_MIA = gapRy(MIA, v3(-2.6, 0, -1.0)) + 0.52, RY_DAN = gapRy(DAN, v3(-3.2, 0, 0.5)) + 0.52, RY_HOOD = gapRy(DAN, DAN.clone().add(v3(-2.0, 0, -1.5)));
  const dan = CH.dan;
  const sh = {
    // 17 "I zipped her into it. She squirted out of my hands like soap."  (kitchen, the cloud's violet in the window, the lamp on)
    17: (u, t) => {
      light('office', K_DAN, { warm: [KP(0.2, 4.3, 1.6), 2.4] }); sun.color.set(0xb7a6dc); sun.intensity *= 0.75;
      const tz = wd('zipped'), tsq = wd('squirted'), ts = wd('she');
      if (tagIs('zip')) {
        const zip = spr(t - tz, 4, 0.6);
        S('mia', K_MIA, faceTo(K_MIA, K_DAN) + 0.5, { t, face: 'happy', lookAt: head('dan', K_DAN, -0.62), headY: 0.12 * Math.sin(t * 9), act: [[0, 'laugh', { upper: true, w: 0.5 }]] });
        S('dan', K_DAN, faceTo(K_DAN, K_MIA) - 0.85, { t, face: 'normal', hold: 0.9, headX: 0.15, lookAt: K_MIA.clone().add(v3(0, 1.0 + 0.45 * zip, 0)), lookW: 0.55, calm: true });
        addRot(dan, 'ArmR', 0.15 + 0.55 * zip, 0, 0); addRot(dan, 'ArmL', 0.15 + 0.45 * zip, 0, 0); kneel('dan');
      } else {
        const k = ease(clamp((t - tsq + 0.05) / 0.95)), p = K_SKID0.clone().lerp(K_SKID1, k), cp = KCAM17b;
        S('mia', p, faceTo(p, cp) + 0.25, { t, sit: 1, face: 'happy', armsUp: 0.55 * spr(t - tsq, 5, 0.45), lookAt: 'cam', lookW: 0.6 });
        floorSit('mia'); CH.mia.g.rotation.z = 0.08 * Math.sin(t * 11) * (1 - k);
        S('dan', K_DAN, faceTo(K_DAN, K_MIA) - 0.45, { t, face: 'shock', reach: 0.8, lookAt: p.clone().setY(0.8), calm: true }); kneel('dan');
      }
      if (SETS_COAT) SETS_COAT('mia', true);
      cam();
    },
    // 18 "I just wore my blue hoodie."  hood up on "blue" (CRASH), a shrug; Mia gleaming in the lower right
    18: (u, t) => {
      light('office', H_DAN, { warm: [KP(-2.6, 4.2, 2.4), 2.6] }); sun.color.set(0xb7a6dc); sun.intensity *= 0.7;
      const tb = wd('blue'), hu = pop(t - tb + 0.06, 6, 0.4), shrug = spr(t - wd('hoodie') - 0.05, 6, 0.4) * (1 - spr(t - wd('hoodie') - 0.55, 4, 0.6));
      HOOD.up = t > tb - 0.02 ? 1 : 0;
      S('dan', H_DAN, faceTo(H_DAN, KCAM18) - 0.25, { t, face: 'normal', lookAt: KCAM18.clone().add(v3(1.2, 0, 0)), lookW: 0.5, calm: true, headX: -0.08 * shrug });
      if (t < tb + 0.25) { addRot(dan, 'ArmR', 2.5 * clamp(hu) * (1 - spr(t - tb - 0.1, 7, 0.5)), 0, 0.35 * hu); addRot(dan, 'ArmL', 2.5 * clamp(hu) * (1 - spr(t - tb - 0.1, 7, 0.5)), 0, -0.35 * hu); }
      addRot(dan, 'ArmR', 0, 0, 0.32 * shrug); addRot(dan, 'ArmL', 0, 0, -0.32 * shrug); addRot(dan, 'Torso', 0, 0, 0); dan.P.Head.position.y += 0;
      S('mia', H_MIA, faceTo(H_MIA, KCAM18) - 0.25, { t, face: 'happy', lookAt: head('dan', H_DAN), lookW: 0.45 });
      if (SETS_COAT) SETS_COAT('mia', true);
      cam();
    },
    // 19 "I held her slippery hand. "Stay next to me, and nothing grabs you.""  the porch, storm gold, the cloud up the street
    19: (u, t) => {
      light('claw', DKNEEL); sun.intensity *= 1.25; if (!LOOKS.claw) sun.color.set(0xffb070);
      const tg = wd('nothing'), nod = spr(t - tg - 0.25, 5, 0.5) * (1 - spr(t - tg - 0.7, 5, 0.5));
      const slip = Math.max(0, Math.sin((t - wd('slippery')) * 6)) * (t > wd('slippery') && t < wd('slippery') + 0.6 ? 1 : 0);
      S('dan', DKNEEL, 0, { t, face: tagIs('stay') ? 'normal' : 'normal', talk: tagIs('stay') ? 1 : 0, hold: 0.55, /* QA: was 0.85 (his arm boxes rose across the frame and her face) */ headX: tagIs('hand') ? 0.12 : -0.05, lookAt: head('mia', MSTAND), lookW: 0.9, calm: true });
      kneel('dan'); addRot(dan, 'ArmR', 0.2 + 0.15 * slip, 0, 0.1); addRot(dan, 'ArmL', 0.2, 0, -0.1);
      S('mia', MSTAND, PI, { t, face: tagIs('nod') ? 'normal' : 'happy', hold: 0.32, /* QA: was 0.6: her coat-sleeve box hid her face in 19a-c; his hand is low (he kneels) */ headX: 0.25 * nod + 0.1, lookAt: head('dan', DKNEEL, -0.62), lookW: 0.9, calm: true });
      if (SETS_COAT) SETS_COAT('mia', true);
      cam();
    },
    // 20 "At noon, we all waited by the fountain. The sky went dark."  the clock at 12:00, the crowd, the sky turning
    20: (u, t) => {
      const tn = wd('noon'), tdk = wd('dark');
      if (tagIs('sky') && t > tdk - 0.05) { // day -> claw on "dark": the light drains in 0.6 s
        const k = ease(clamp((t - tdk + 0.05) / 0.6)), D = LOOKS.day, C = LOOKS[LK('claw')];
        light('claw', DAN);
        hemi.intensity = lerp(D.hemi[2], C.hemi[2], k); sun.intensity = lerp(D.sun[1], C.sun[1], k); sun.color.set(D.sun[0]).lerp(new THREE.Color(C.sun[0]), k);
        hemi.color.set(D.hemi[0]).lerp(new THREE.Color(C.hemi[0]), k); scene.fog.color.set(D.fog[0]).lerp(new THREE.Color(C.fog[0]), k);
        renderer.toneMappingExposure = lerp(D.exp, C.exp, k);
      } else light('day', tagIs('clock') ? CLOCK_P : DAN);
      if (CLOCK.set) CLOCK.set(t < tn - 0.02 ? 11 + 59 / 60 : 12, spr(t - tn + 0.02, 9, 0.35));
      cast(t, { dan: 'normal', mia: 'normal', mom: 'normal', look: v3(-1, 14, -2), danP: { look: 0.25 }, miaP: { headX: -0.35 } });
      S('kyle', KRIM, 0, { t, face: 'normal', lookAt: v3(0.4, 14, -8), calm: true }); dogOn(true);
      crowd(t, { face: cFace('normal', 'worried', 'normal', 'happy'), lookAt: c => v3(c.p.x * 0.3, 16, c.p.z * 0.3), extra: c => (c.k === 4 ? { hold: 0.6 } : {}) });
      cam();
    },
    // 21 "Then, from the clouds: CLINK. Like a quarter going into a claw machine."  the coin slot in the sky = the coin slot
    21: (u, t) => {
      const tc = wd('clink'), k = clinkK(t, tc);
      if (tagIs('coin')) { // the arcade insert (match cut)
        light('arcade', COIN, { warm: [COIN.clone().add(v3(-0.5, 0.9, 1.0)), 5] });
        const dq = t - subT('coin');
        // the quarter, on edge, slides from the lens side into the slot; the slot flashes violet-white as it goes in
        const qa = ease(clamp(dq / 0.3)); qOn = dq < 0.32;
        QUARTER.position.copy(COIN).add(v3(0.0, 0.08 * (1 - qa), 0.03 + 0.24 * (1 - qa)).applyAxisAngle(v3(0, 1, 0), COIN_RY)); QUARTER.rotation.set(0, COIN_RY, PI / 2); // edge-on: the disc stands in the plane of the vertical slot
        if (COIN_FB) { COIN_FB.glow.material.emissiveIntensity = 0.4 + 5 * (dq > 0.3 ? Math.exp(-(dq - 0.3) * 4) : 0); }
      } else {
        light('claw', DAN, { pulse: k });
        cast(t, { dan: t > wd('claw') ? 'scared' : 'worried', mia: 'normal', mom: 'worried', look: v3(0, 20, 0), miaP: { headX: -0.4 }, danP: { reach: tagIs('faces') ? 0.25 * spr(t - wd('claw'), 5, 0.5) : 0 } });
        kyleOnRim(t, { look: v3(0, 20, -1) });
        crowd(t, { face: c => (t > wd('claw') ? cFace('scared', 'worried', 'shock')(c) : cFace('normal', 'worried')(c)), lookAt: v3(0, 22, 0), extra: c => (c.k % 5 === 2 ? { headX: -0.4 } : {}) });
      }
      cam();
    },
    // 22 "Try one."  the claw drops out of the funnel at the lens, card TRY 1
    22: (u, t) => {
      light('claw', DAN, { pulse: 0.15 });
      const k = clamp(t / (CUR.d + 0.9)), y = lerp(FUN.y - 1, 14, k * k);
      claw(v3(lerp(0.2, KRIM.x, k), y, lerp(-0.5, KRIM.z + 0.1, k)), 1, { flop: 0.25 });
      cast(t, { dan: 'scared', mia: 'normal', mom: 'scared', look: v3(0, y, -2) });
      kyleOnRim(t, { look: v3(0.4, y, -4) });
      crowd(t, { face: cFace('scared', 'shock', 'worried'), lookAt: v3(0, y, -2) });
      card('TRY 1', wd('try') - 0.02);
      cam();
    },
    // 23 "It grabbed Kyle by his backpack."  the prong hooks the loop on "backpack" and yanks him off the rim
    23: (u, t) => {
      light('claw', KRIM, { warm: [KRIM.clone().add(v3(0.5, 2.6, -1.8)), 12] });
      const tk = wd('kyle'), tb = wd('backpack'), lift = clamp((t - tb - 0.12) / 0.55);
      const feet = KH0.clone().lerp(KH1, ease(lift) * 0.35);
      const hubHang = hangHub(feet), hub = v3(hubHang.x, lerp(14, hubHang.y, ease(clamp(t / (tb - 0.04)))), hubHang.z);
      if (t > tb - 0.04) hub.copy(hubHang);
      claw(hub, t < tb - 0.08 ? 1 : lerp(1, 0.08, spr(t - tb + 0.08, 9, 0.5)), { flop: 0.15, ry: -0.1 });
      S('kyle', feet, 0, { t, face: t < tk ? 'f_puff' : 'f_c_terror', lookAt: feet.clone().add(v3(0.3, 4.5, -4.5)), lookW: 0.6, headX: -0.12, kick: lift > 0 ? t * 3 : undefined, scared: lift > 0 ? 0 : 0.0 });
      if (lift > 0) { addRot(CH.kyle, 'LegL', 0.5 * Math.sin(t * 13), 0, 0); addRot(CH.kyle, 'LegR', -0.5 * Math.sin(t * 13), 0, 0); addRot(CH.kyle, 'ArmL', 0.6, 0, -0.5); addRot(CH.kyle, 'ArmR', 0.6, 0, 0.5); }
      dogOn(true);
      cast(t, { dan: 'scared', mia: 'normal', mom: 'shock', look: head('kyle', feet) });
      crowd(t, { face: cFace('shock', 'scared', 'f_c_terror'), lookAt: head('kyle', feet), skip: c => c.id === 'c17' && false });
      cam();
    },
    // 24 "Twelve hot dogs, and it lifted him like a hamster."  dangling by the backpack, legs kicking, cheeks puffed
    24: (u, t) => {
      light('claw', KH1);
      const tl = wd('lifted'), k = ease(clamp((t - tl + 0.2) / 1.2));
      const feet = KH1.clone().lerp(KH2, k), sw = Math.sin(t * 2.6) * (tagIs('ham') ? 0.22 : 0.1);
      feet.x += sw; const ry = kRy(t), hub = hangHub(feet, ry); hub.x -= sw * 0.4;
      claw(hub, 0.08, { flop: 0.12, tz: -sw * 0.08, ry: ry - 0.1 });
      S('kyle', feet, ry, { t, face: 'f_puff', lookAt: 'cam', lookW: 0.6, headX: 0.1, kick: t * 3 });
      CH.kyle.g.rotation.z = sw * 0.35; addRot(CH.kyle, 'LegL', 0.55 * Math.sin(t * 11), 0, 0); addRot(CH.kyle, 'LegR', -0.55 * Math.sin(t * 11), 0, 0);
      addRot(CH.kyle, 'ArmL', 0.0, 0, -0.8); addRot(CH.kyle, 'ArmR', -0.2, 0, 0.9); dogOn(true);
      cast(t, { dan: 'shock', mia: 'normal', mom: 'scared', look: head('kyle', feet) });
      crowd(t, { face: cFace('shock', 'happy', 'scared', 'normal'), lookAt: head('kyle', feet) });
      cam();
    },
    // 25 "Then it wobbled and dropped him. Too heavy! SPLASH, right in the fountain."
    25: (u, t) => {
      light('claw', KSIT, { warm: [KSIT.clone().add(v3(-1.5, 1.9, 1.0)), 14] });
      const tw = wd('wobbled'), tsp = wd('splash'), tf0 = Math.max(wd('dropped'), tsp - 0.72), wob = clamp((t - tw + 0.1) / 0.3) * (1 - clamp((t - tf0 - 0.3) / 0.6));
      const hang = KH2.clone().lerp(KOVER, ease(clamp(t / (tf0 + 0.01)))), sh6 = Math.sin(t * 2 * PI * 6) * wob;
      const hub = hangHub(hang, KRY); hub.x += 0.12 * sh6;
      if (t < tf0) { // still hanging, the claw shaking hard
        claw(hub, 0.08 + 0.08 * Math.abs(sh6), { flop: 0.3 * wob, tz: 0.06 * sh6, tx: 0.04 * Math.sin(t * 31) * wob, ry: KRY - 0.1 });
        S('kyle', hang.clone().add(v3(0.12 * sh6, 0, 0)), KRY, { t, face: 'f_c_terror', kick: t * 3, lookAt: 'cam', lookW: 0.6, headX: 0.1 }); CH.kyle.g.rotation.z = 0.1 * sh6;
        addRot(CH.kyle, 'LegL', 0.6 * Math.sin(t * 13), 0, 0); addRot(CH.kyle, 'LegR', -0.6 * Math.sin(t * 13), 0, 0); dogOn(true);
      } else if (t < tsp) { // falling (the loop slipped)
        const f = clamp((t - tf0) / (tsp - tf0)), y = lerp(hang.y, KSIT.y - 0.3, f * f);
        claw(v3(hub.x, hub.y + 3 * f, hub.z), lerp(0.08, 1, spr(t - tf0, 8, 0.5)), { flop: 0.3, ry: KRY - 0.1 });
        S('kyle', v3(KOVER.x, y, KOVER.z), KRY, { t, face: 'f_c_terror', fall: 1, armsUp: 0.6 }); dogOn(true);
      } else { // in the water: splash, then he sits up soaked
        const ds = t - tsp; splash(KSIT, ds, 1.0);
        claw(v3(KOVER.x, Math.min(FUN.y, hub.y + 3 + 9 * ds), KOVER.z), 1, { flop: 0.2 });
        if (ds > 0.25) kyleSit(t, { face: 'f_c_terror', lookAt: 'cam' }); // f_soaked's features sit under the new Kyle's fringe and read blank here
      }
      const cheer = t > wd('fountain') - 0.1;
      cast(t, { dan: t > tsp ? 'shock' : 'scared', mia: 'normal', mom: cheer ? 'happy' : 'scared', look: KSIT.clone().setY(2) });
      crowd(t, { face: c => (cheer ? cFace('happy', 'happy', 'shock')(c) : cFace('shock', 'scared', 'f_c_terror')(c)), lookAt: KSIT.clone().setY(2),
        extra: c => (cheer && c.k % 3 !== 2 ? { cheer: 1 } : (t < tsp && t > tf0 && c.k % 4 === 0 ? { scared: 0.5 } : {})) });
      cam();
    },
    // 26 "CLINK. Try two."  the funnel glows; card TRY 2; the claw drops out faster
    26: (u, t) => {
      const tc = wd('clink'), t2 = wd('two'), k = clinkK(t, tc);
      light('claw', DAN, { pulse: k });
      const d = clamp((t - wd('try') + 0.1) / 0.55); if (d > 0) claw(v3(-1.0, FUN.y - 1 - 16 * d * d, -1.6), 1, { flop: 0.2 });
      card('TRY 2', wd('try') - 0.02);
      cast(t, { dan: 'scared', mia: 'normal', look: v3(0, 25, 0) }); kyleSit(t, { face: 'f_soaked', lookAt: v3(0, 20, 0) });
      crowd(t, { face: cFace('scared', 'worried'), lookAt: v3(0, 25, 0) });
      cam();
    },
    // 27 "It came straight down at Mia."  top-down plunge, then CRASH on Mia: she looks straight up, calm
    27: (u, t) => {
      light('claw', MIA);
      // QA_FINAL: the claw used the whole line to come down (k = t / d), so in 27a it hung above the frame until the cut;
      // now it plunges in from the top and is over her just before the cut on "Mia" (word-relative)
      const tm = wd('mia'), k = clamp(t / Math.max(0.4, tm - 0.05)), hy = lerp(17, HY.mia + 1.5 + GRAB, ease(k));
      claw(v3(MIA.x + 0.05, hy, MIA.z + 0.05), 1, { flop: 0.12, ry: RY_MIA });
      const scat = spr(t - 0.15, 3, 0.7);
      const run = ease(clamp((t - 0.25) / 0.85)), dp = DAN.clone().lerp(DMIA, run);
      cast(t, { dan: 'f_c_terror', mia: 'normal', mom: 'f_c_scream', look: v3(MIA.x, hy, MIA.z), miaP: { headX: -0.55 }, danP: { reach: 0.4 }, danAt: dp, danTo: run < 0.5 ? DMIA.clone().add(DMIA.clone().sub(DAN)) : MIA.clone().add(v3(0.6, 0, 1.5)) });
      kyleSit(t, { face: 'f_soaked', lookAt: v3(MIA.x, hy, MIA.z) });
      crowd(t, { face: cFace('f_c_terror', 'scared', 'shock'), lookAt: v3(MIA.x, hy, MIA.z), extra: c => ({ scared: 0.7 }) });
      for (const c of CROWD) { const ch = CH[c.id]; if (!ch.g.visible) continue; const away = c.p.clone().sub(MIA).setY(0); if (away.length() < 7) ch.g.position.addScaledVector(away.normalize(), 1.6 * scat); }
      cam();
    },
    // 28 "It squeezed her raincoat and slid right off. The butter worked."
    28: (u, t) => {
      light('claw', MIA);
      const tq = wd('squeezed'), tsl = wd('slid'), tb = wd('butter');
      const grabH = v3(MIA.x, MIA.y + HY.mia - 0.55, MIA.z), base = grabTo(grabH);
      const sq = spr(t - tq, 7, 0.5), up = ease(clamp((t - tsl + 0.05) / 0.7));
      const hub = base.clone().add(v3(0, 1.0 * (1 - clamp(t / (tq + 0.05))) + 1.5 * up, 0));
      const open = t < tq ? lerp(1, 0.55, clamp(t / tq)) : t < tsl ? lerp(0.55, 0.3, sq) : lerp(0.3, 0.0, spr(t - tb + 0.15, 9, 0.5));
      claw(hub, open, { flop: 0.05, ry: RY_MIA });
      cast(t, { dan: 'f_c_terror', mia: t > tb ? 'normal' : (t > tq ? 'closed' : 'normal'), mom: 'f_c_scream', look: hub, miaP: { headX: t > tb ? -0.45 : -0.1 }, danP: { reach: 0.45 }, danAt: DMIA, danTo: MIA.clone().add(v3(0.6, 0, 1.5)) });
      if (t > tq && t < tsl + 0.2) CH.mia.g.scale.set(1 - 0.08 * sq * (1 - up), 1 + 0.03 * sq, 1 - 0.08 * sq * (1 - up)); // the coat squashes
      kyleSit(t, { face: 'f_soaked', lookAt: head('mia', MIA) });
      crowd(t, { face: cFace('f_c_terror', 'scared', 'shock'), lookAt: head('mia', MIA), extra: () => ({ scared: 0.4 }) });
      for (const c of CROWD) { const ch = CH[c.id]; const away = c.p.clone().sub(MIA).setY(0); if (away.length() < 7) ch.g.position.addScaledVector(away.normalize(), 1.6); }
      cam();
    },
    // 29 "Mia didn't scream. She just watched that claw go up."  (CLUE) Mia calm, Daniel panicking behind; OTS up at the claw
    29: (u, t) => {
      light('claw', MIA);
      const hy = lerp(HY.mia + 3.0 + GRAB, FUN.y - 2, ease(clamp((t - 0.2) / (CUR.d + 0.6)))), wob = Math.sin(t * 7) * 0.08;
      const hub = v3(MIA.x + 0.4 * ease(u), hy, MIA.z + 0.3 * ease(u));
      claw(hub, 0.05, { flop: 0.2, tz: wob, ry: RY_MIA });
      cast(t, { dan: 'scared', mia: 'normal', mom: 'worried', look: hub, miaLook: hub, miaP: { headX: -0.4 }, danP: { scared: 0.65, look: 0.5 }, danAt: DMIA, danTo: MIA.clone().add(v3(0.6, 0, 1.5)) });
      kyleSit(t, { face: 'f_soaked', lookAt: hub });
      crowd(t, { face: cFace('worried', 'normal', 'happy'), lookAt: hub });
      cam();
    },
    // 30 "CLINK. Last try."  the wall of faces under the red funnel, card LAST TRY
    30: (u, t) => {
      const tc = wd('clink'), k = clinkK(t, tc), rd = clamp((t - tc + 0.05) / 0.2);
      light('claw', DAN, { pulse: k, red: rd });
      card('LAST TRY', wd('last') - 0.02, true);
      const back = ease(clamp((t - 0.05) / 0.75));
      cast(t, { dan: 'shock', mia: 'normal', mom: 'shock', look: v3(0, 26, 0), danAt: back < 1 ? DMIA.clone().lerp(DAN, back) : null, danTo: back < 0.7 ? DAN.clone().add(DAN.clone().sub(DMIA)) : O, danP: back < 1 ? { headY: 0.05 * Math.sin(t * 18) } : {} });
      kyleSit(t, { face: 'f_c_terror', lookAt: v3(0, 26, 0) });
      crowd(t, { face: c => (t > wd('last') - 0.05 ? cFace('shock', 'f_c_terror', 'scared')(c) : 'worried'), lookAt: v3(0, 26, 0) });
      cam();
    },
    // 31 "Its shadow slid across the square, past Kyle, past Mia, and stopped. On me."
    31: (u, t) => {
      light('claw', DAN, { red: 1 });
      const tp0 = wd('past'), tp1 = wd('past', 1), ts = wd('stopped');
      const P0 = v3(9, 0, 9), PK = v3(KSIT.x, 0, KSIT.z), PM = v3(MIA.x, 0, MIA.z), PD = v3(DAN.x, 0, DAN.z);
      const sp = t < tp0 ? P0.clone().lerp(PK, t / tp0) : t < tp1 ? PK.clone().lerp(PM, (t - tp0) / (tp1 - tp0)) : PM.clone().lerp(PD, ease(clamp((t - tp1) / (ts - tp1 + 0.1))));
      shadowAt(sp, 5.6, 1.8); // QA_STORY: inside the red pool
      const onDan = clamp(1 - sp.distanceTo(PD) / 2.2); if (onDan > 0) { sun.intensity *= 1 - 0.6 * onDan; hemi.intensity *= 1 - 0.3 * onDan; }
      const near = (p) => clamp(1 - sp.distanceTo(p) / 2.6);
      cast(t, { dan: t > wd('me') - 0.04 ? 'scared' : (t > ts ? 'worried' : 'worried'), mia: 'normal', mom: 'worried', look: v3(sp.x, 12, sp.z), danLook: t > ts ? v3(DAN.x + 2.2, 9, DAN.z + 2.6) : v3(sp.x, 1.5, sp.z), miaLook: v3(sp.x, 3.5, sp.z), miaP: { headX: 0.05 }, danP: { headX: -0.1 } });
      kyleSit(t, { face: near(PK) > 0.3 ? 'f_c_terror' : 'f_soaked', lookAt: v3(sp.x, 8, sp.z) });
      crowd(t, { face: cFace('scared', 'worried', 'f_c_terror'), lookAt: v3(sp.x, 0.5, sp.z) });
      cam();
    },
    // 32 "The only kid in the square with no butter."  from high above: one blue hoodie in a sea of yellow, the open claw over him
    32: (u, t) => {
      light('claw', DAN, { red: 1, warm: [DAN.clone().add(v3(1.2, 3.0, 1.4)), 8] }); sun.intensity *= 0.85;
      shadowAt(v3(DAN.x, 0, DAN.z), 5.2, 1.9); // QA_STORY: inside the red pool
      claw(v3(DAN.x + 0.1, lerp(10.5, 9.4, u) + GRAB - 4.45, DAN.z + 0.1), 1, { flop: 0.1, ry: RY_DAN });
      cast(t, { dan: 'scared', mia: 'normal', mom: 'f_c_scream', look: v3(DAN.x, 10, DAN.z), danLook: v3(DAN.x + 3.2, 12, DAN.z + 3.6), danP: { headX: -0.35 }, momP: { reach: 0.6 } });
      kyleSit(t, { face: 'f_soaked', lookAt: head('dan', DAN) });
      crowd(t, { face: cFace('shock', 'scared', 'worried'), lookAt: head('dan', DAN) });
      for (const c of CROWD) { const ch = CH[c.id]; const away = c.p.clone().sub(DAN).setY(0); if (away.length() < 5) ch.g.position.addScaledVector(away.normalize(), 1.2); }
      cam();
    },
    // 33 "The claw grabbed me by my hood."  (KEY SHOT) it drops on him; ECU: the tips close on the hood and jerk up
    33: (u, t) => {
      light('claw', DAN, { red: 1, warm: tagIs('hood') ? [DAN.clone().add(v3(-1.3, 3.3, -1.1)), 14] : [DAN.clone().add(v3(1.4, 2.4, 1.6)), 8] }); sun.intensity *= 0.7;
      const tby = wd('by'), th = wd('hood'), hoodP = head('dan', DAN, -0.42).add(v3(0.32 * Math.sin(RYD), 0, 0.32 * Math.cos(RYD)));
      const jerk = spr(t - th - 0.05, 7, 0.45);
      const hub = grabTo(hoodP).add(v3(0, lerp(6.5, 0.0, ease(clamp(t / (tby + 0.05)))) + 0.35 * jerk, 0));
      claw(hub, t < th - 0.05 ? 1 - 0.3 * clamp((t - tby) / 0.3) : lerp(0.7, 0.04, spr(t - th + 0.05, 10, 0.5)), { flop: 0.08, ry: tagIs('hood') ? RY_HOOD : RY_DAN });
      shadowAt(v3(DAN.x, 0, DAN.z), 5.2);
      cast(t, { dan: 'f_c_terror', mia: 'normal', mom: 'f_c_scream', look: hub, danP: { headX: -0.25, armsUp: 0.45 * spr(t - 0.1, 5, 0.5) }, danLook: hub.clone().add(v3(2.0, -2.5, 2.4)), momP: { reach: 0.7 } });
      if (jerk > 0) { CH.dan.g.position.y += 0.12 * jerk; }
      kyleSit(t, { face: 'f_c_terror', lookAt: head('dan', DAN) });
      crowd(t, { face: cFace('f_c_terror', 'shock', 'scared'), lookAt: head('dan', DAN), extra: () => ({ scared: 0.4 }) });
      for (const c of CROWD) { const ch = CH[c.id]; const away = c.p.clone().sub(DAN).setY(0); if (away.length() < 5) ch.g.position.addScaledVector(away.normalize(), 1.2); }
      cam();
    },
  };
  function kyleOnRim(t, o = {}) { S('kyle', KRIM, 0, { t, face: 'f_puff', lookAt: o.look || v3(0, 16, -4), calm: true, act: [[0, 'eat', { upper: true, w: 0.8 }]] }); dogOn(true); }
  const shots = {};
  for (const [k, fn] of Object.entries(sh)) shots[k] = (u, t, d, i) => { frameReset(); fn(u, t, d, i); };

  // ======================================================================================= 5. the cut (sub-shots on words)
  // Distances: r from the look point; head % at mid-shot = h_mesh / (2 r tan(fov/2)) (Daniel 0.46, Mia 0.41, Kyle ~0.5).
  const dH = head('dan', DAN), mH = head('mia', MIA), kRimH = head('kyle', KRIM), kSitH = v3(KSIT.x, KSIT.y + 1.05, KSIT.z);
  const mid = (a, b) => a.clone().lerp(b, 0.5);
  const K17 = mid(head('dan', K_DAN, -0.62), head('mia', K_MIA));
  // Stations on the square (the real cw_fountain: the carved centre, its bowl and the water curtain fill r < 2.1 up to y 4.1, so
  // no lens stands there or looks through it): W basin (-3.0, 1.35, 0.8) for Daniel; SW basin (-2.0..-2.3, 1.3, -1.6) for Mia;
  // the north aisle (x -1..2) for Kyle on the rim; the east steps for the wobble; the south steps for the sky.
  const DMIAH = head('dan', DMIA), kSitHead = v3(KSIT.x, KSIT.y + 1.05, KSIT.z);
  const sub = {
    17: [
      // 17a MS two-shot from the open side of the kitchen: he zips her in (Daniel kneeling, Mia standing, both 3/4 to the lens) · head ~14 %
      { tag: 'zip', L: A(K17.clone().add(v3(0, -0.12, 0))), P: A(KP(-0.2, 1.3, 7.4)), fov: 38, push: 0.08 },
      // 17b FS low on the floor: she skids at us on her bottom; tracking · head mia ~10 -> 14 %
      // QA: the lens moved 3.4 m to the right: from KCAM17b her skid started straight behind Daniel's back (she was hidden for 40 %)
      { at: 'she', tag: 'skid', P: A(KCAM17b.clone().add(v3(3.37, 0.05, 0.43))), L: A(K_SKID0.clone().setY(1.0)), trk: ['mia', [0, 0.95, 0], 1], fov: 44, push: 0.06, roll: [0, -1.5] },
    ],
    18: [
      // 18a MS two-shot: Daniel by the hall doorway (the coat rack behind), Mia gleaming beside him; hood up on "blue" (CRASH 0.20) · head ~13 %
      { L: A(head('dan', H_DAN, -0.3).addScaledVector(r18, 0.42)), P: A(KCAM18), fov: 36, push: 0.04, crash: 0.2, crashAt: 'blue' },
    ],
    19: [
      // 19a MS two-shot side-on, low, from the front walk: he holds her slippery hand · head ~11 %
      // QA: was side-on from (-1.6, 1.55, 49.9): Mia's head bows to him and her near coat sleeve hid her whole face. Now 3/4 behind
      // his right shoulder: her face (11 %) over the held hands, his hood and hair in the foreground (17 %)
      { tag: 'hand', P: [-3.6, 3.0, 55.0], /* QA r2: was y 1.9 (level with her face: the puffy coat-sleeve boxes and collar hid her mouth); higher, looking down over them */ L: A(DKNEEL.clone().lerp(MSTAND, 0.55).setY(1.45)), fov: 40, push: 0.08 },
      // 19b OTS (Mia, foreground) -> Daniel says it, from the lawn past the porch end · head ~15 %
      { at: 'stay', tag: 'stay', P: [-2.0, 2.1, 47.2], // QA: 1.3 m farther (was 18.8 %, his reaching arm box over a third of the frame) -> 14 %
        L: A(head('dan', DKNEEL, -0.62)), fov: 40, push: 0.06 },
      // 19c OTS (Daniel, foreground) -> Mia nods; the street behind her · head ~12 %
      // QA: was 4.2 m behind him at fov 34 (back of his head 23 %, the blue shoulder box over the lower half): 1.6 m farther back
      { at: 'nothing', tag: 'nod', P: [-3.8, 3.4, 56.2] /* QA r2: was y 2.1, same coat-collar problem as 19a */, L: A(head('mia', MSTAND, -0.07).add(v3(-0.1, 0, 0))), fov: 34, push: 0.06 },
    ],
    20: [
      // 20a insert: the square clock clicks to 12:00 (low, face-on from the fountain side)
      { tag: 'clock', L: A(CLOCK_FACE), a: face2(CLOCK_FACE, O) * DEG, e: -14, r: 4.4, fov: 36, push: 0.1 },
      // 20b WS from the south-west basin: the whole town waits by the fountain, Daniel the only kid in blue · head dan ~7 %
      { at: 'we', tag: 'wait', P: [-0.6, 1.3, 3.6], L: [-5.4, 2.0, -3.8], fov: 48, push: 0.06 },
      // 20c WS low, looking up: the sky goes dark
      { at: 'the#1', tag: 'sky', P: [-2.0, 0.75, 3.4], L: [-4, 10, -12], fov: 44, push: 0.06, roll: [0, 1.5] },
    ],
    21: [
      // 21a the funnel, low from the south: CRASH 0.35 on "CLINK" (the coin slot in the sky)
      { tag: 'sky', P: [3.0, 1.6, 7.2], L: A(FUN.clone().add(v3(0, -5, 0))), fov: 44, push: 0.06, crash: 0.35, crashAt: 'clink' },
      // 21b insert (match cut): the arcade coin slot, a quarter drops in
      { at: 'quarter', tag: 'coin', L: A(COIN.clone().add(v3(0.05, 0.02, 0))), a: COIN_RY * DEG - 48, e: 10, r: 1.0, fov: 36, push: 0.1 },
      // 21c MS wall of faces from the west basin, Daniel in it · head ~13 %
      { at: 'claw', tag: 'faces', P: [-3.0, 1.4, 0.8], L: A(dH.clone().add(v3(0.25, -0.25, 0))), fov: 40, push: 0.08 },
    ],
    22: [
      // 22a the claw drops at the lens, low from the south steps; TRY 1
      { tag: 'drop', P: [1.5, 0.8, 5.0], L: [0.2, 18, -1.5], fov: 44, push: 0.15 },
    ],
    23: [
      // 23a MS (Kyle on the rim, facing north) from the north aisle; CRASH 0.25 on "backpack" · head ~12 %
      { tag: 'grab', P: [0.9, 1.9, -9.3], L: A(kRimH.clone().add(v3(0, 0.35, 0))), fov: 44, push: 0.06 },
      // 23b QA_STORY: "by his backpack" was said over his front (the pack is on his back, never in sight). Now 3/4 behind him from
      // the east plaza: the red backpack, the prongs closing on it and the lift, Daniel watching across the square · Kyle ~16 %
      { at: 'his', tag: 'pack', P: [6.0, 2.8, -3.4], L: [0.4, 2.5, -3.9], fov: 40, push: 0.05, crash: 0.25, crashAt: 'backpack' },
    ],
    24: [
      // 24a MS (Kyle dangling), low from the south-east basin; he swings round to us · head ~12 %
      { tag: 'dang', P: [3.6, 2.2, 0.4], L: A(head('kyle', KH1)), L1: A(head('kyle', KH1.clone().lerp(KH2, 0.4))), fov: 44, push: 0.08 },
      // 24b FS: Kyle small under the giant claw, like a hamster · head ~7 %
      { at: 'lifted', tag: 'ham', P: [5.6, 1.6, 4.2], L: [0.4, 5.8, -3.8], fov: 44, push: 0.06, roll: [0, -1.5] },
    ],
    25: [
      // 25a FS from the east steps, over the crowd: the wobble and the drop · head ~8 %
      { tag: 'wob', P: [6.0, 2.6, 1.2], L: [0.3, 3.4, -3.4], fov: 44, push: 0.06, roll: [0, 2] },
      // 25b MS low over the west basin: SPLASH, Kyle sits up soaked, the crowd behind him cheering · head ~14 %
      { at: 'splash', tag: 'wet', P: [-3.4, 0.95, -0.6], L: A(kSitHead), fov: 44, push: 0.06 },
    ],
    26: [
      // 26a the funnel + the claw dropping, from the basin (tighter than 21a); CRASH 0.25 on "two"
      { tag: 'fun', P: [-2.6, 1.3, -1.0], L: A(FUN.clone().add(v3(0, -4, 0))), fov: 40, push: 0.1, crash: 0.25, crashAt: 'two' },
    ],
    27: [
      // 27a TOP-DOWN: the open claw plunging at tiny Mia (the cable leaves frame top-right, clear of the lens) · head mia ~4 %
      // QA_FINAL: the lens was 23 m straight above her, so the claw's hub (between the lens and Mia) covered her and the dark
      // square read as nothing. Now high and to the side, from over the basin (15 m up, 6 m out): the open claw at the frame top drops
      // onto Mia (frame bottom) in her yellow raincoat, the scattering crowd round her · head mia ~5 %
      { tag: 'top', P: [MIA.x + 3.7, 15, MIA.z + 4.7], L: [MIA.x, 7.6, MIA.z], L1: [MIA.x, 6.4, MIA.z], fov: 40, push: 0.06 },
      // 27b MCU (Mia), low from the south-west basin: CRASH 0.25 on the cut · head ~15 % -> ~18 %
      { at: 'mia', tag: 'mia', P: [-2.6, 1.3, -1.0], L: A(mH.clone().add(v3(0, -0.1, 0))), fov: 44, crash: 0.25 },
    ],
    28: [
      // 28a MS (Mia inside the closing prongs), low · head ~13 %
      { tag: 'sq', P: [-2.4, 1.5, -1.2], L: A(mH.clone().add(v3(0, 0.3, 0))), fov: 46, push: 0.08 },
      // 28b MS chest-up: the tips slide off the shiny coat and clack shut on air · head ~14 %
      { at: 'slid', tag: 'slide', P: [-2.7, 1.35, -1.1], L: A(mH.clone().add(v3(0, 0.1, 0))), fov: 44, push: 0.06 },
    ],
    29: [
      // 29a MCU (Mia) + Daniel behind her, panicking (soft, screen right) · head mia ~15 %, dan ~13 %
      { tag: 'calm', P: [-2.6, 1.35, -0.9], L: A(mH.clone().lerp(DMIAH, 0.25).add(v3(0, -0.1, 0))), fov: 44, push: 0.05 },
      // 29b OTS low behind her right shoulder (her glossy hood in the lower-left) -> the empty claw going up
      // 29b the empty claw going up into the funnel, low from the west basin (the lens follows it)
      { at: 'watched', tag: 'up', P: [-3.5, 1.0, -0.6], L: [-3.5, 12, -4.5], trk: ['a2claw', [0, -2.2, 0], 0.8], fov: 44 },
    ],
    30: [
      // 30a WS low from the south-west basin: the wall of faces under the red funnel, LAST TRY · head crowd ~7 %
      { tag: 'wall', P: [-2.6, 1.2, 1.2], L: [-6, 5, -6.5], fov: 44, push: 0.1 },
    ],
    31: [
      // 31a TOP-DOWN: the claw's shadow glides across the square
      { tag: 'top', P: [-1.0, 26, 1.0], L: [-1.5, 0, -1.8], fov: 44, push: 0.04 },
      // 31b MS pan: Kyle in the water -> Mia on the plaza, from the west basin · heads ~12 %
      // QA_STORY: was a low pan from the west basin (Kyle hidden behind the rim at "Kyle", a yellow coat in his place; the shadow
      // on the ground never in sight). Now the claw's view comes down closer: the shadow slides over Kyle in the water (bottom),
      // then over Mia on the plaza, toward the one blue hoodie (top)
      { at: 'past', tag: 'pan', P: [-0.6, 13, -3.3], L: [-2.6, 0, -3.5], fov: 44, push: 0.05 },
      // 31c MCU Daniel in the shadow, from the west basin: CRASH 0.30 on "me" · head ~14 % -> ~18 %
      { at: 'stopped', tag: 'me', P: [-2.9, 1.35, 0.7], L: A(dH.clone().add(v3(0, -0.15, 0))), fov: 40, crash: 0.3, crashAt: 'me' },
    ],
    32: [
      // 32a high, 50 deg down: tight on Daniel, then PULL-OUT to the sea of yellow coats (fov 34 -> 44)
      // QA_STORY: the pull-out ran from the fountain side toward the empty north-west plaza: only Mom, Daniel and Mia were ever
      // in it, so "the only kid with no butter" had no yellow crowd to stand out from. Now from the south, over the crowd: tight on
      // Daniel and Mia, out to the ring of yellow coats round the one blue hoodie, the open claw above · dan ~11 % -> ~4.5 %
      { tag: 'high', P: [-3.2, 9.4, -8.7], P1: [-1.6, 15.7, -12.9], L: A(DAN.clone().add(v3(0, 0.8, 0))), L1: [-5.5, 0.5, -2.8], fov: 34, fov1: 46 },
    ],
    33: [
      // 33a MS (Daniel), low from the west basin, the claw dropping on him · head ~14 %
      { tag: 'drop', P: [-3.2, 1.3, 0.5], L: A(dH.clone().add(v3(0, 0.1, 0))), fov: 40, push: 0.1 },
      // 33b ECU insert 2 of 3: the tips close on his HOOD (from behind and above his back); CRASH 0.30 on "hood" · ~27 % -> ~34 %
      // QA: was 2.9 m off (the back of his head 35-46 % of the frame, only the hair read); now 4.2 m up and behind: hair ~25 %,
      // the three prong tips closing round his hood and the cable above read in the insert
      // QA_STORY: swung 25 deg round to his left (was DAN + (-2.4, 5.4, -2.8)): Mom stood on the old line and her reaching arm (a
      // pink block) filled the lower third of the key shot; now the rubber tips closing on the hood read with her arm out of the way
      { at: 'by', tag: 'hood', P: A(DAN.clone().add(v3(-3.55, 5.45, -1.42))), L: A(head('dan', DAN, -0.17)), fov: 36, crash: 0.3, crashAt: 'hood' },
    ],
  };

  // ======================================================================================= 6. sound
  // None pushed here: cues.js reads every object cue off the screen (docs/shotlist.md sound lines) and the stings / zooms.
  function events(H) {}

  // ======================================================================================= 7. builders (fallbacks)
  function buildClaw() { // a giant silver ARCADE claw: hub + red cap with lights, three hinged prongs with hooked rubber tips
    const g = new THREE.Group(); g.name = 'SkyClaw';
    const hub = new THREE.Group(); hub.name = 'ClawHub'; g.add(hub);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.86, 1.15, 28), chrome); body.position.y = -0.85; body.castShadow = true; hub.add(body);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.08, 8, 28), gun); band.rotation.x = PI / 2; band.position.y = -1.36; hub.add(band);
    const band2 = band.clone(); band2.position.y = -0.36; band2.scale.setScalar(1.06); hub.add(band2);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 12, 0, 2 * PI, 0, PI / 2), capRed); cap.scale.y = 0.42; cap.position.y = -0.3; cap.castShadow = true; hub.add(cap);
    const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 12), gun); eye.position.y = 0.12; hub.add(eye);
    for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI, l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), glowM(0xffd080, 1.4)); l.name = 'GlowCap'; l.position.set(Math.cos(a) * 0.84, -0.24, Math.sin(a) * 0.84); hub.add(l); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI, b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 6), gun); b.rotation.z = PI / 2; b.rotation.y = -a; b.position.set(Math.cos(a) * 0.97, -0.62, Math.sin(a) * 0.97); hub.add(b); }
    for (let k = 0; k < 3; k++) {
      const a = k / 3 * 2 * PI + PI / 6, arm = new THREE.Group(); arm.rotation.y = -a; arm.position.set(Math.cos(a) * 0.82, -1.36, Math.sin(a) * 0.82); g.add(arm);
      const pv = new THREE.Group(); pv.name = 'Prong_' + k; arm.add(pv);
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 12), gun); hinge.rotation.x = PI / 2; pv.add(hinge);
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 2.4, 10), chrome); up.position.y = -1.2; up.castShadow = true; pv.add(up);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.34), chrome); fin.position.set(0.1, -1.15, 0); pv.add(fin);
      const kn = new THREE.Group(); kn.position.y = -2.4; kn.rotation.z = -0.72; pv.add(kn);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), gun); kn.add(ball);
      const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 1.25, 10), chrome); lo.position.y = -0.62; lo.castShadow = true; kn.add(lo);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), rubber); tip.scale.set(1, 1.3, 1); tip.position.y = -1.28; kn.add(tip);
      PRONGS.push({ o: pv, fb: true });
    }
    const gb = new THREE.Object3D(); gb.name = 'GrabBag'; gb.position.y = -GRAB; g.add(gb);
    return g;
  }
  function buildCloud() { // the lid of the storm cloud over the square, the turning funnel, the coin-slot glow (fallback for cw_storm_cloud)
    const g = new THREE.Group(); g.name = 'CloudFallback'; OWN.add(g);
    const lidT = canvasTex(512, 512, (c, w) => { const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(40,34,58,1)'); r.addColorStop(0.7, 'rgba(70,62,92,0.95)'); r.addColorStop(1, 'rgba(90,80,110,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w);
      for (let k = 0; k < 260; k++) { const x = hash(k, 1) * w, y = hash(k, 2) * w, rr = 10 + 40 * hash(k, 3), d = Math.hypot(x - w / 2, y - w / 2) / (w / 2); if (d > 0.95) continue; const q = c.createRadialGradient(x, y, 0, x, y, rr); const l = hash(k, 4) > 0.5; q.addColorStop(0, l ? 'rgba(120,108,140,0.35)' : 'rgba(20,16,30,0.35)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); } });
    const lid = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshBasicMaterial({ map: lidT, transparent: true, side: THREE.DoubleSide, fog: false, depthWrite: false }));
    lid.rotation.x = PI / 2; lid.position.set(FUN.x, FUN.y + 1.5, FUN.z); g.add(lid);
    const swirl = new THREE.Mesh(new THREE.RingGeometry(6, 22, 48, 1), new THREE.MeshBasicMaterial({ map: lidT, transparent: true, opacity: 0.8, side: THREE.DoubleSide, fog: false, depthWrite: false }));
    swirl.name = 'CloudSwirl'; swirl.rotation.x = PI / 2; swirl.position.set(FUN.x, FUN.y + 0.6, FUN.z); g.add(swirl);
    const funnel = new THREE.Mesh(new THREE.ConeGeometry(6, 6, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x3a3450, roughness: 1, side: THREE.DoubleSide }));
    funnel.name = 'Funnel'; funnel.position.set(FUN.x, FUN.y + 3, FUN.z); g.add(funnel);
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.8), glowM(0xe6dcff, 0.4)); slot.name = 'GlowSlot'; slot.material.side = THREE.DoubleSide; slot.rotation.x = PI / 2; slot.position.set(FUN.x, FUN.y + 0.4, FUN.z); g.add(slot);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.28, 8, 40), glowM(0xb8a0ff, 0.4)); ring.name = 'GlowRing'; ring.rotation.x = PI / 2; ring.position.set(FUN.x, FUN.y + 0.2, FUN.z); g.add(ring);
    const ex = new THREE.Object3D(); ex.name = 'CableExit'; ex.position.copy(FUN); g.add(ex);
    return { g, slot, ring, funnel, swirl };
  }
  function buildClock(p) { // a post clock with a canvas face and spring hands (fallback for cl_square_clock)
    const g = new THREE.Group(); g.name = 'SquareClockFB'; g.position.copy(p); g.rotation.y = face2(p, O); OWN.add(g);
    const iron = std(0x1e2a24, { roughness: 0.45, metalness: 0.4 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 7.6, 12), iron); post.position.y = 3.8; post.castShadow = true; g.add(post);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.6, 12), iron); base.position.y = 0.3; g.add(base);
    const box = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.5, 32), iron); box.rotation.x = PI / 2; box.position.y = 8.6; box.castShadow = true; g.add(box);
    const faceT = canvasTex(256, 256, (c, w) => { c.fillStyle = '#f3ead2'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 2 * PI); c.fill(); c.fillStyle = '#1c1712'; c.font = '700 30px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let k = 1; k <= 12; k++) { const a = k / 12 * 2 * PI; c.fillText(String(k), w / 2 + Math.sin(a) * w * 0.38, w / 2 - Math.cos(a) * w * 0.38); }
      for (let k = 0; k < 60; k++) { const a = k / 60 * 2 * PI, r0 = k % 5 ? 0.46 : 0.44; c.fillRect(w / 2 + Math.sin(a) * w * r0 - 1, w / 2 - Math.cos(a) * w * r0 - 1, 2, 2); } });
    const fc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), new THREE.MeshStandardMaterial({ map: faceT, roughness: 0.6, emissive: 0x302820, emissiveIntensity: 0.3 })); fc.position.set(0, 8.6, 0.26); g.add(fc);
    const hand = (len, wdt) => { const h = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(wdt, len, 0.03), std(0x111111)); m.position.y = len / 2 - 0.08; h.add(m); h.position.set(0, 8.6, 0.3); g.add(h); return h; };
    const hh = hand(0.55, 0.09), mh = hand(0.85, 0.06);
    const set = (hrs, sp) => { const m = (hrs % 1) * 60, mm = m === 0 ? lerp(59, 60, sp) : m; mh.rotation.z = -mm / 60 * 2 * PI; hh.rotation.z = -((Math.floor(hrs) % 12) + mm / 60) / 12 * 2 * PI; };
    set(11 + 59 / 60, 0);
    g.updateMatrixWorld(true);
    return { set, face: fc.getWorldPosition(v3(0, 0, 0)), minute: mh, hour: hh };
  }
  function buildPorch() { // Daniel's porch on main street (fallback): house_d facing +X, a deck at y 0.9, rail, posts, steps; the street
    const g = new THREE.Group(); g.name = 'PorchFB'; OWN.add(g);
    if (G.house_d) place('house_d', v3(-11.6, 0, 51), PI / 2, 1, null, { parent: g, clone: true, shadow: true });
    const deckM = new THREE.MeshStandardMaterial({ map: E.planks(0x8a6a4a, 3), roughness: 0.8 }); deckM.map.wrapS = deckM.map.wrapT = THREE.RepeatWrapping; deckM.map.repeat.set(1, 3);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 10.5), deckM); deck.position.set(-5.85, PORCH_Y - 0.1, 51); deck.castShadow = deck.receiveShadow = true; g.add(deck);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.6, PORCH_Y - 0.2, 10.5), std(0xe8e0d0, { roughness: 0.8 })); skirt.position.set(-5.85, (PORCH_Y - 0.2) / 2, 51); g.add(skirt);
    const white = std(0xf2ede2, { roughness: 0.6 });
    for (const z of [46.0, 49.4, 53.0, 56.0]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.4, 0.22), white); p.position.set(-4.7, PORCH_Y + 1.7, z); p.castShadow = true; g.add(p); }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.2, 10.9), std(0x6a4a3a)); roof.position.set(-5.85, PORCH_Y + 3.45, 51); roof.castShadow = true; g.add(roof);
    const rail = (z0, z1) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, z1 - z0), white); r.position.set(-4.7, PORCH_Y + 0.95, (z0 + z1) / 2); g.add(r); for (let z = z0 + 0.25; z < z1; z += 0.32) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), white); b.position.set(-4.7, PORCH_Y + 0.45, z); g.add(b); } };
    rail(46.0, 52.2); rail(53.4, 56.0);
    for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3 * (k + 1), 1.2), std(0xd8d0c0)); s.position.set(-4.35 + 0.4 * (2 - k), 0.15 * (k + 1), 52.8); g.add(s); }
    const mat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 1.1), std(0x7a3a2a, { roughness: 0.95 })); mat.position.set(-6.5, PORCH_Y + 0.01, 51.2); g.add(mat);
    for (const [n, x, z, ry] of [['in_plant_pot', -6.6, 46.6, 0], ['in_plant_pot', -6.6, 55.4, 0], ['st_planter', -3.6, 47.0, 0], ['st_lamp_classic', -1.2, 46.0, PI / 2], ['st_lamp_classic', 1.4, 60, -PI / 2], ['st_trashcan', -2.4, 56.5, 0.4], ['nt_oak', -2.6, 59.5, 1.1], ['nt_bush_round', -3.6, 49.0, 0.5]])
      if (G[n]) place(n, v3(x, 0, z), ry, 1, null, { parent: g, clone: true, shadow: true });
    if (G.st_picket_fence) for (let z = 44; z < 58; z += 2.2) if (z < 51.6 || z > 54) place('st_picket_fence', v3(-2.2, 0, z), PI / 2, 1, null, { parent: g, clone: true });
    // the houses across the street and further up toward the square
    for (const [n, x, z, ry] of [['house_b', 13.5, 50, -PI / 2], ['house_a', 13.0, 36, -PI / 2], ['house_c', -12.0, 37, PI / 2], ['house_a', -12, 66, PI / 2], ['house_c', 13, 65, -PI / 2]])
      if (G[n] && !occupied(x, z, 4, 4, 1, 8)) place(n, v3(x, 0, z), ry, 1, null, { parent: g, clone: true, shadow: true });
    // the lawn
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 14), std(0x5f8a3a, { roughness: 1 })); lawn.rotation.x = -PI / 2; lawn.position.set(-2.4, 0.01, 51); lawn.receiveShadow = true; g.add(lawn);
  }
  function buildCoatRack(p) { // a hall coat rack with Mom's coat and an umbrella (fallback)
    const g = new THREE.Group(); g.name = 'CoatRackFB'; g.position.copy(p); OWN.add(g);
    const wood = std(0x5a3a22, { roughness: 0.6 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.4, 10), wood); pole.position.y = 1.7; pole.castShadow = true; g.add(pole);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 14), wood); foot.position.y = 0.06; g.add(foot);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.4, h = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), wood); h.position.set(Math.cos(a) * 0.15, 3.2, Math.sin(a) * 0.15); h.rotation.z = 0.8; h.rotation.y = -a; g.add(h); }
    const coat = new THREE.Mesh(new RoundedBoxGeometry(0.85, 1.6, 0.4, 2, 0.15), std(0x9a7bb8, { roughness: 0.9 })); coat.position.set(0.3, 2.3, 0.12); coat.rotation.z = -0.08; coat.castShadow = true; g.add(coat);
    const um = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.18, 1.4, 8), std(0x283a6a)); um.position.set(-0.35, 0.75, 0.2); um.rotation.z = 0.15; g.add(um);
  }
  function buildCoinPanel(p) { // the coin door of a claw machine (red cabinet, chrome plate, 25c, a slot that glows) for the insert
    const g = new THREE.Group(); g.name = 'CoinPanelFB'; g.position.copy(p); const ry = 0; g.rotation.y = ry; OWN.add(g); g.userData.on = false; gate(g, () => CUR.i === 21);
    const cab = new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.15, 1.0, 2, 0.06), std(0xc8282c, { roughness: 0.32 })); cab.position.y = 0.575; cab.castShadow = true; g.add(cab);
    const deck = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.12, 1.15, 2, 0.04), std(0xe8e0d0, { roughness: 0.4 })); deck.position.y = 1.2; g.add(deck);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.2, 0.95), new THREE.MeshStandardMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.18, roughness: 0.05, name: 'GlassBox' })); glass.position.y = 1.86; g.add(glass);
    const neon = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.05), glowM(0x30e0d0, 1.6)); neon.name = 'NeonTeal'; neon.position.set(0, 1.27, 0.55); g.add(neon);
    const plateT = canvasTex(128, 192, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e8ebef'); gr.addColorStop(0.5, '#a9afb8'); gr.addColorStop(1, '#dfe3e8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#16181c'; c.fillRect(w / 2 - 6, 40, 12, 56); c.font = '900 40px Cap'; c.textAlign = 'center'; c.fillText('25¢', w / 2, 150); });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.63), new THREE.MeshStandardMaterial({ map: plateT, metalness: 0.4, roughness: 0.3 })); plate.position.set(0.25, 0.8, 0.505); g.add(plate);
    const glowS = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.17), glowM(0xe6dcff, 0.4)); glowS.position.set(0.25, 0.88, 0.51); glowS.name = 'GlowCoin'; g.add(glowS);
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 16), glowM(0xff3030, 0.8)); btn.rotation.x = PI / 2; btn.position.set(-0.3, 0.98, 0.52); g.add(btn);
    const slot = new THREE.Object3D(); slot.name = 'CoinSlot'; slot.position.set(0.25, 0.88, 0.52); g.add(slot);
    g.updateMatrixWorld(true);
    return { slot: slot.getWorldPosition(v3(0, 0, 0)), glow: glowS, ry };
  }

  return { lines: [17, 33], shots, sub, events };
}
