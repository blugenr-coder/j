// s20 "I Was Too Big For The Door" - THE WORLD (web/story/m20/world20.js). WORLD part (2026-12-26), on top of the design part's
// block-in (m20/square20.js: the square, the Door, the fountain, the houses, the wall, the ridge, the moon, the Stomper block-outs).
// world20(E, ST) builds square20 (if not built yet) and then FINISHES the world:
//   - the MOUNTAIN made jagged: rock spires (t20_crag_a/b/c, bpy) along the crest, away from the Stomper saddle.
//   - THE FOUNTAIN water: falling curtains of droplets from both bowls + a bubbling top jet + ripple rings on the basin
//     (all pure functions of t) and SET.splash20(p, age, k) (line 17: Daniel dropped in: a crown of droplets + rings + mist).
//   - BUNTING: three pennant strings across the square (parapet to parapet, the four ROLE colours + white), waving with t.
//   - festival BANNERS (line 10: the birthday): vertical role-colour banners with a door emblem on the Door-path lamp posts.
//   - THE HAY CART (t20_haycart, bpy) replaces the #15 wagon at (-16, 0.02, 16): MAP.HaySpot (the hay top, line 25).
//   - THE OLD DOOR RIG (all 7 states, pure functions of t): SET.doorRig20(t, o) (and SET.newDoorRig20 for the new door).
//   - THE LIGHT COLUMN (line 31): SET.column20(k, from, to, t).
//   - THE WALL states: SET.wall20('built' | 'shattered' | 'cleared').
//   - DUST + DEBRIS helpers: SET.dust20, SET.debris20, SET.gravel20 (pure functions of the age since the event).
//   - THE MOON halo (night) + SET.moon20 kept (the design part's phases).
//   - DANIEL'S BEDROOM with the standing MIRROR (t20_mirror, bpy; the glass is a real three.js Reflector) at MAP.Bedroom20.
//   - the NEW door switch SET.newDoorOn20(on) (the step floor follows) + the morning SET.morning20(on) (rubble cleared).
// Per frame (sets.js reset(), BEFORE the shot): SET.world20Reset(t) (puts everything back + runs the fountain / bunting at t).
// Then the shot calls what it needs (doorRig20 / column20 / dust20 / debris20 / splash20 / wall20 / morning20 / newDoorOn20).
//
// API (town-local coords = SET.sq(x, y, z); x EAST, y up, z SOUTH; world points are THREE.Vector3)
//   SET.doorRig20(t, o)   o: { bulge 0..1, leak (emissive, 0 off .. 4 white), hot 0..1.5 (white-hot oak), rays 0..1 (light rays +
//                         the blazing opening), creak 0..1 (the planks shudder), gone: [nail k, ...] (missing, never drawn),
//                         pops: [{ k, t0, to: worldV3 landing, dur 0.7, h 0.8 (arc height), stick: false (stops at `to`, shank
//                         along the flight: the nail in the lamp post) }], explode: t0 (the frame bursts into its 26 planks /
//                         straps: they fly + land + lie on the cobbles; Planks / Leak / nails hidden), trace: 0..1 (the GiantTrace
//                         line drawing climbs from the fifth panel's feet: line 35) }. Nails (Nail00..18; the design part's picks):
//                         line 18 pops Nail07, line 22 fires 02 / 11 / 16. MAP.Nails20[k] = the nail head's world point at rest.
//   SET.newDoorRig20(t, o) the same for the NEW door (line 37: pops: [{ k: 7, t0: W(37,'creaking') + .., to }]).
//   SET.newDoorOn20(on)   line 37: the new door x 2 shown, the old one hidden; the step floor moves to the new step top (0.62).
//   SET.column20(k, from, to, t, o)  the white light column (additive tubes) from `from` (default MAP.DoorLight) bending to `to`
//                         (Daniel's chest); o.bend (m, sideways sag of the curve, default 3), o.r (radius 0.55); k 0 = off.
//   SET.wall20(state)     'built' (default) | 'shattered' (line 25 on: the wall runs x -30..30 gone, rubble + scattered blocks +
//                         toppled sandbags) | 'cleared' (morning: the broken runs gone, two neat stacks of salvaged blocks).
//   SET.morning20(on)     the morning square: wall20('cleared'), no loose rubble, the new door on.
//   SET.dust20(p, age, o) a dust puff burst at world p, `age` s after the event (nothing before 0 or after o.life): o.n (12),
//                         o.r (spread radius 2.5), o.size (1.6), o.rise (1.2), o.life (2.2), o.seed, o.ring (true: a ground ring
//                         blast, the footsteps), o.layer ('dust' | 'mist' | 'wood').
//   SET.debris20(p, age, o) chunks thrown from p: o.n (10), o.kinds (['ChStone', 'ChBrick']), o.speed (6), o.up (5), o.dir
//                         (worldV3 bias, null = all round), o.spread (1), o.scale (1), o.seed, o.ground (world y; default the
//                         square / step / grass under it). They land and lie still (no bounce popping). Kinds: ChStone, ChBrick,
//                         ChCoping, ChGravel, ChCobble, ChRock (grey + orange crack: the Stomper's rock), ChSplinter.
//   SET.gravel20(p, age, o)   = debris20 with ChGravel (Kyle's knuckle crack, line 10 / 30; the boulder hit, line 3).
//   SET.splash20(p, age, k)   the fountain splash at p (line 17): crown droplets, rings, mist.
//   SET.fountain20On / SET.bunting20On / SET.banners20On (booleans, reset each frame to true / true / false): hide them in lenses
//                         they would block (the giant / Stomper lenses: bunting off), banners on for line 10.
//   MAP.Bedroom20 (= MAP.Bedroom, SET.upstairs: the cast's floor logic reads them), MAP.Mirror20 = { p (glass centre), n (the way
//   the glass faces), dan (Daniel's feet 1.7 m in front of the glass, facing it), mom (Mom's feet behind his right shoulder) },
//   MAP.BedroomWin20 (the window), MAP.HaySpot, MAP.Nails20, MAP.Crags20 (their world boxes, for lens checks).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { square20 } from './square20.js';
export const T20W_OWN = ['t20_crag_a', 't20_crag_b', 't20_crag_c', 't20_mirror', 't20_haycart', 't20_chunks',
  'gd_upstairs', 'bed', 'gd_pillow', 'in_wardrobe', 'in_bookshelf_full', 'in_rug', 'in_lamp_table', 'in_toy_box', 'in_poster', 't14_prop_kid_desk', 'in_plant_pot'];
const LOADED = {};
await Promise.all(T20W_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('world20: no ' + n); } }));

export function world20(E, ST = {}) {
  const { THREE, PI, v3, world, SET, place, scene } = E;
  for (const [n, g] of Object.entries(LOADED)) if (!E.G[n]) E.G[n] = g;
  if (!SET.S20) square20(E, ST);
  const MAP = SET.MAP, sq = SET.sq, S0 = MAP.Sq, L = SET.S20.L, SQY = L.square.y;
  const H = (a, b) => E.hash(a, b);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const node = (o, n) => { let r = null; o && o.traverse(c => { if (!r && c.name === n) r = c; }); return r; };
  const P = (n, p, ry = 0, s = 1, o = {}) => (E.G[n] ? place(n, p, ry, s, null, o) : null);
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = v3(), _p = v3(), _c = new THREE.Color();
  const W = { resets: [] };                          // everything world20Reset() puts back
  const onReset = f => W.resets.push(f);
  E.renderer.localClippingEnabled = true;
  // the ground under a town-local point (debris rest height): the Door step, the cobbles, the grass
  const groundL = (x, z) => { if (SET.doorStepTop20 && Math.abs(x - L.door.x) < 2.45 * SET.doorStepTop20.s && Math.abs(z - L.door.z) < 1.05 * SET.doorStepTop20.s) return SET.doorStepTop20.y;
    const Q = L.square; if (x > Q.x0 && x < Q.x1 && z > Q.z0 && z < Q.z1) return SQY; if (Math.abs(x) < 5 && z > Q.z1 && z < 96) return SQY; return 0; };
  const groundW = p => S0.y + groundL(p.x - S0.x, p.z - S0.z);
  SET.ground20 = groundW;
  SET.doorStepTop20 = { y: 0.32, s: 1 };

  // ================================================================================================ 1 THE JAGGED CREST (rock spires)
  MAP.Crags20 = [];
  { const kinds = ['t20_crag_a', 't20_crag_b', 't20_crag_c'];
    for (let k = 0; k < 30; k++) {
      const x = -560 + k * 38 + (H(k, 41) - 0.5) * 16;
      if (Math.abs(x - 4) < 82) continue;                       // the saddle: where the Stompers stand (hook / day1 / morning marks)
      const z = SET.crestZ20(x) + (H(k, 42) - 0.5) * 16, y = SET.ridgeY(x, z);
      const s = 0.75 + 0.7 * H(k, 43) * sm(80, 200, Math.abs(x));
      const o = P(kinds[k % 3], sq(x, y - 2.5 * s, z), H(k, 44) * 6.28, s, { shadow: false });
      if (o) { o.traverse(c => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = true; } }); MAP.Crags20.push(new THREE.Box3().setFromObject(o)); } }
    // a few smaller teeth just behind the saddle, low enough that the Stompers stand clear in front of them (z -300 .. -330)
    for (const [x, z, s, k] of [[-74, -318, 0.55, 2], [70, -322, 0.6, 1], [-112, -300, 0.7, 0], [116, -306, 0.65, 2]]) {
      const y = SET.ridgeY(x, z); P(kinds[k], sq(x, y - 2, z), H(x, 7) * 6, s, { shadow: false }); }
  }


  // the mountain surface: a drawn ROCK texture (blotches, strata cracks, scree speckle; seamless) on the ridge heightfield in place of
  // the concrete map, so the slopes read as rock + grass up close (the hook crane is ~18 m over the slope)
  if (SET.ridge20) { const rt = E.canvasTex(512, 512, (g, w) => { g.fillStyle = '#d4d4d4'; g.fillRect(0, 0, w, w);
      const wrap = (f) => { for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) f(ox, oy); };
      for (let k = 0; k < 260; k++) { const x = H(k, 151) * w, y = H(k, 152) * w, r = 6 + 46 * H(k, 153) ** 2, l = 175 + 70 * H(k, 154);
        g.fillStyle = `rgba(${l},${l},${Math.min(255, l + 4)},${0.3 + 0.3 * H(k, 155)})`; wrap((ox, oy) => { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * (0.5 + 0.5 * H(k, 156)), H(k, 157) * 3, 0, PI * 2); g.fill(); }); }
      g.lineCap = 'round';
      for (let k = 0; k < 70; k++) { let x = H(k, 161) * w, y = H(k, 162) * w; const a0 = (H(k, 163) - 0.5) * 0.9; g.strokeStyle = `rgba(70,70,78,${0.25 + 0.25 * H(k, 164)})`; g.lineWidth = 1 + 2.5 * H(k, 165);
        const pts = [[x, y]]; for (let j = 0; j < 6; j++) { x += Math.cos(a0 + (H(k, j) - 0.5)) * 14; y += Math.sin(a0 + (H(k, j) - 0.5)) * 14; pts.push([x, y]); }
        wrap((ox, oy) => { g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px + ox, py + oy) : g.moveTo(px + ox, py + oy))); g.stroke(); }); }
      for (let k = 0; k < 2600; k++) { const x = H(k, 171) * w, y = H(k, 172) * w, l = H(k, 173) > 0.5 ? 250 : 120; g.fillStyle = `rgba(${l},${l},${l},0.3)`; g.fillRect(x, y, 2, 2); } });
    rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(1, 1); rt.anisotropy = 8;
    const rm = SET.ridge20.material; rm.map = rt; rm.needsUpdate = true; }
  // the upper slopes: scattered boulders (the ChStone chunk scaled up: 2-6 m blocks) + small rock teeth (crag_b / crag_c at 0.2-0.4),
  // clear of every Stomper mark (r 14) and of the walk-down corridor (|x| < 62 below z -165); flanking teeth either side of the
  // saddle inside the hook framing (x +-50 .. 68)
  { const ch = E.G.t20_chunks, st = ch && node(ch.scene, 'ChStone');
    const marks = Object.values(SET.S20.MARKS).flat();
    const ok = (x, z, r) => !marks.some(([mx, mz]) => Math.hypot(x - mx, z - mz) < r) && !(Math.abs(x) < 62 && z > -165);
    if (st) { const ms = []; st.traverse(c => { if (c.isMesh) ms.push(c); });
      const pts = [];
      for (let k = 0; pts.length < 420 && k < 3000; k++) { const x = -300 + 600 * H(k, 141), z = -110 - 210 * H(k, 142);
        if (SET.ridgeY(x, z) < 14) continue;
        if (!ok(x, z, 14)) continue;
        pts.push([x, z, 2 + 6 * H(k, 143) ** 2, H(k, 144)]); }
      for (const m of ms) { const im = new THREE.InstancedMesh(m.geometry, m.material, pts.length); im.name = 'Boulders20'; im.castShadow = false; im.receiveShadow = true;
        pts.forEach(([x, z, sc, r], i) => { const y = SET.ridgeY(x, z); _q.setFromEuler(_e.set((r - 0.5) * 0.5, r * 6.28, (H(i, 145) - 0.5) * 0.5));
          im.setMatrixAt(i, _m4.compose(sq(x, y + 0.05 * sc, z), _q, _s.set(sc, sc * (0.7 + 0.5 * H(i, 146)), sc))); });
        im.instanceMatrix.needsUpdate = true; world.add(im); } }
    for (let k = 0, n = 0; n < 34 && k < 400; k++) { const x = -260 + 520 * H(k, 181), z = -150 - 150 * H(k, 182);
      if (SET.ridgeY(x, z) < 22 || !ok(x, z, 22)) continue; n++;
      const o = P(H(k, 183) > 0.5 ? 't20_crag_b' : 't20_crag_c', sq(x, SET.ridgeY(x, z) - 1.2, z), H(k, 184) * 6.28, 0.18 + 0.22 * H(k, 185), { shadow: false });
      if (o) o.traverse(c => { if (c.isMesh) c.castShadow = false; }); }
    for (const [x, s2, k] of [[-50, 0.42, 1], [52, 0.45, 2], [-64, 0.55, 0], [68, 0.5, 1]]) { const z = SET.crestZ20(x) + 6, y = SET.ridgeY(x, z);
      if (marks.some(([mx, mz]) => Math.hypot(x - mx, z - mz) < 18)) continue;
      const o = P(['t20_crag_a', 't20_crag_b', 't20_crag_c'][k], sq(x, y - 1.5, z), H(x, 9) * 6, s2, { shadow: false }); if (o) MAP.Crags20.push(new THREE.Box3().setFromObject(o)); }
    // the night mountain: darker than square20's 0.5 multiplier alone (the moonlit hemi fill made the slopes read as snow)
    const rn = SET.ridgeNight20; SET.ridgeNight20 = (k = 1) => rn(k < 1 ? k * 0.72 : k); }

  // ================================================================================================ 2 THE FOUNTAIN WATER
  // cw_fountain (town-local (0, 0.02, 7)): basin water 0.57; the lower bowl rim r 1.3 at 2.6; the upper bowl rim r 0.62 at 3.52; the
  // finial 4.1. Droplets: one InstancedMesh (tear-drop spheres, a clear blue-white water material, a touch of emissive so they read
  // at night); every drop's place is a pure function of t (a phase per drop).
  const F0 = sq(L.fountain.x, SQY, L.fountain.z);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0xa8d4ec, roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.62, emissive: 0x4a6e86, emissiveIntensity: 0.3, depthWrite: false, name: 'W20Drop' });
  const dropG = new THREE.SphereGeometry(1, 8, 6); dropG.scale(1, 1.8, 1);
  const MAXD = 1400, DROPS = new THREE.InstancedMesh(dropG, waterMat, MAXD); DROPS.frustumCulled = false; DROPS.name = 'FountainDrops20'; DROPS.castShadow = false; world.add(DROPS);
  const ringTex = E.canvasTex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); const c = w / 2;
    for (const [r, a, lw] of [[0.46, 0.9, 5], [0.36, 0.45, 3], [0.27, 0.25, 2]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = lw; g.beginPath(); g.arc(c, c, r * w, 0, PI * 2); g.stroke(); } });
  const ringMat = new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, opacity: 0.5, color: 0xe8f4ff, name: 'W20Ripple', polygonOffset: true, polygonOffsetFactor: -4 });
  const ringG = new THREE.PlaneGeometry(1, 1); ringG.rotateX(-PI / 2);
  const RINGS = new THREE.InstancedMesh(ringG, ringMat, 160); RINGS.frustumCulled = false; RINGS.name = 'FountainRipples20'; RINGS.renderOrder = 2; world.add(RINGS);
  let nD = 0, nR = 0;
  const drop = (x, y, z, r, vx = 0, vy = -1, vz = 0) => { if (nD >= MAXD) return; _p.set(x, y, z);
    const sp = Math.hypot(vx, vy, vz) || 1; _q.setFromUnitVectors(v3(0, 1, 0), v3(vx / sp, vy / sp, vz / sp)); _s.set(r * 0.8, r * (1 + Math.min(3.2, sp * 0.45)), r * 0.8);
    DROPS.setMatrixAt(nD++, _m4.compose(_p, _q, _s)); };
  const ripple = (x, y, z, r, a) => { if (nR >= 160 || a <= 0.01) return; _p.set(x, y, z); _q.identity(); _s.set(r * 2, 1, r * 2);
    RINGS.setMatrixAt(nR, _m4.compose(_p, _q, _s)); RINGS.setColorAt(nR, _c.setRGB(a, a, a)); nR++; };
  const WY = MAP.FountainWaterY ?? SQY + 0.55;
  const fountain = t => {
    const g = 9.8;
    // the falling curtain off the lower bowl rim (r 1.32, y 2.58 -> the basin water): 64 streams round the rim, 8 drops each
    for (let s = 0; s < 64; s++) { const a = 2 * PI * s / 64 + 0.03 * Math.sin(s * 3.1), ca = Math.cos(a), sa = Math.sin(a), v0 = 0.55 + 0.25 * H(s, 3);
      const y0 = 2.6, fall = y0 - (WY - SQY), T = (v0 * 0 + Math.sqrt(2 * fall / g));
      for (let j = 0; j < 9; j++) { const u = ((t * 1.3 + j / 9 + 0.3 * H(s, j)) % 1), tt = u * T, r0 = 1.34 + v0 * tt;
        drop(F0.x + ca * r0, SQY + y0 - 0.5 * g * tt * tt, F0.z + sa * r0, 0.028 + 0.012 * H(s, j + 9), ca * v0, -g * tt, sa * v0); }
      if (s % 2 === 0) { const ph = (t * 0.9 + H(s, 21)) % 1; ripple(F0.x + ca * (1.34 + v0 * T), WY + 0.012, F0.z + sa * (1.34 + v0 * T), 0.15 + 0.5 * ph, 0.55 * (1 - ph)); } }
    // the upper bowl rim (r 0.64, y 3.52 -> the lower bowl water 2.5): 32 streams
    for (let s = 0; s < 32; s++) { const a = 2 * PI * (s + 0.5) / 32, ca = Math.cos(a), sa = Math.sin(a), v0 = 0.35 + 0.2 * H(s, 33);
      const fall = 3.52 - 2.5, T = Math.sqrt(2 * fall / g);
      for (let j = 0; j < 5; j++) { const u = ((t * 1.5 + j / 5 + H(s, j + 40)) % 1), tt = u * T, r0 = 0.66 + v0 * tt;
        drop(F0.x + ca * r0, SQY + 3.52 - 0.5 * g * tt * tt, F0.z + sa * r0, 0.022, ca * v0, -g * tt, sa * v0); } }
    // the top jet: a bubbling plume out of the finial (y 4.1, up 0.7) falling back into the upper bowl
    for (let j = 0; j < 46; j++) { const u = (t * 0.9 + H(j, 51)) % 1, a = 2 * PI * H(j, 52), vr = 0.35 + 0.35 * H(j, 53), vy = 3.4 + 0.6 * H(j, 54);
      const T = (vy + Math.sqrt(vy * vy + 2 * g * 0.55)) / g, tt = u * T;
      drop(F0.x + Math.cos(a) * vr * tt, SQY + 4.1 + vy * tt - 0.5 * g * tt * tt, F0.z + Math.sin(a) * vr * tt, 0.03, Math.cos(a) * vr, vy - g * tt, Math.sin(a) * vr); }
  };
  const castSplash20 = SET.splash20;   // (review 0) cast20's SET.splash20(id, A, B, k, t, o) (Daniel dropped in): dispatched by the first argument
  const splashFx = (p, age, k = 1) => {
    if (age < 0 || age > 2.6) return; const g = 9.8, y0 = WY;
    for (let j = 0; j < 90; j++) { const a = 2 * PI * H(j, 61), v = (2.2 + 2.6 * H(j, 62)) * k, vy = (3.5 + 3.5 * H(j, 63)) * k, tt = age - 0.04 * H(j, 64);
      if (tt < 0) continue; const y = y0 + vy * tt - 0.5 * g * tt * tt; if (y < y0) continue;
      drop(p.x + Math.cos(a) * v * tt * 0.5, y, p.z + Math.sin(a) * v * tt * 0.5, 0.045 + 0.03 * H(j, 65), Math.cos(a) * v, vy - g * tt, Math.sin(a) * v); }
    for (let j = 0; j < 4; j++) { const u = (age - j * 0.22) / 1.6; if (u < 0 || u > 1) continue; ripple(p.x, y0 + 0.014, p.z, 0.4 + 2.6 * u * k, 0.8 * (1 - u)); }
    SET.dust20(v3(p.x, y0 + 0.2, p.z), age, { n: 10, r: 1.0, size: 1.3, rise: 0.8, life: 1.4, layer: 'mist', seed: 7 }); };
  SET.splash20 = (a, ...r) => (typeof a === 'string' && castSplash20 ? castSplash20(a, ...r) : splashFx(a, ...r));

  // ================================================================================================ 3 BUNTING (pennant strings)
  // three strings across the square, parapet (W row) to parapet (E row), sagging 3.5 m; pennants in the four ROLE colours + white.
  const PEN = ['#d8402e', '#3fae4a', '#8a4fd0', '#f2c230', '#f7f3ea'];
  const penTex = E.canvasTex(64, 96, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, h); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 3; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(5, 6); g.lineTo(w - 5, 6); g.lineTo(w / 2, h - 10); g.closePath(); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, w, 7); });
  const penG = new THREE.BufferGeometry();
  penG.setAttribute('position', new THREE.Float32BufferAttribute([-0.28, 0, 0, 0.28, 0, 0, 0, -0.72, 0], 3)); penG.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2)); penG.computeVertexNormals();
  const penM = new THREE.MeshStandardMaterial({ map: penTex, side: THREE.DoubleSide, roughness: 0.85, name: 'W20Pennant' });
  const ropeM = M(0x6e6458, { name: 'W20Rope' });
  const STRINGS = [];
  { const spans = [[-8, 8.75], [4, 8.75], [16, 8.75]];
    let total = 0; const segs = [];
    for (const [z, y] of spans) { const a = sq(L.rowW + 4.52, y, z), b = sq(L.rowE - 4.52, y, z + 1.5), sag = 3.6;   // tied to the facades (x +-28.45) under the parapets
      const at = u => v3(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - sag * 4 * u * (1 - u), a.z + (b.z - a.z) * u);
      const curve = new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, k) => at(k / 16)));
      const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.025, 5, false), ropeM); rope.name = 'BuntingRope20'; rope.castShadow = false; world.add(rope);
      const n = Math.floor(curve.getLength() / 0.78); segs.push({ curve, n, rope }); total += n; }
    const IM = new THREE.InstancedMesh(penG, penM, total); IM.name = 'Bunting20'; IM.castShadow = false; IM.frustumCulled = false; world.add(IM);
    let i = 0; for (const s of segs) for (let k = 0; k < s.n; k++) { IM.setColorAt(i, new THREE.Color(PEN[(k + STRINGS.length) % 5])); i++; }
    IM.instanceColor.needsUpdate = true;
    STRINGS.push(...segs); SET.bunting20 = { IM, segs }; }
  const bunting = t => { const { IM, segs } = SET.bunting20; let i = 0;
    for (const [j, s] of segs.entries()) for (let k = 0; k < s.n; k++) { const u = (k + 0.5) / s.n, p = s.curve.getPointAt(u), tg = s.curve.getTangentAt(u);
      const sw = 0.28 * Math.sin(t * 2.1 + k * 0.55 + j) + 0.12 * Math.sin(t * 3.7 + k * 1.3);
      _q.setFromUnitVectors(v3(1, 0, 0), tg); const q2 = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), sw); _q.multiply(q2);
      IM.setMatrixAt(i++, _m4.compose(p, _q, _s.set(1, 1, 1))); }
    IM.instanceMatrix.needsUpdate = true; };

  // ================================================================================================ 4 FESTIVAL BANNERS (line 10)
  // vertical cloth banners hung from the four Door-path lamp posts: a role colour each, a gold hem + fringe, a white DOOR emblem
  // (an arch outline, no text). SET.banners20On = true shows them (the birthday line 10; off by default).
  const BAN = [];
  { const cols = ['#c8372a', '#2f9a43', '#7a43c2', '#e2b020'];
    const banTex = c => E.canvasTex(128, 320, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h);
      const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, 'rgba(0,0,0,0.18)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.08)'); sh.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e8c45a'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 40, w, 10);
      for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(k * w / 9, h - 30); g.lineTo((k + 0.5) * w / 9, h); g.lineTo((k + 1) * w / 9, h - 30); g.fill(); }
      g.strokeStyle = '#fff6e0'; g.lineWidth = 9; const cx = w / 2, top = 70, bw = 34, bh = 120; g.beginPath(); g.moveTo(cx - bw, top + bh); g.lineTo(cx - bw, top + bw); g.arc(cx, top + bw, bw, PI, 0); g.lineTo(cx + bw, top + bh); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.moveTo(cx - bw - 14, top + bh + 6); g.lineTo(cx + bw + 14, top + bh + 6); g.stroke();
      g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(cx + 14, top + 92, 5, 0, PI * 2); g.fill(); });
    const bg = new THREE.PlaneGeometry(1.0, 2.5, 4, 10); bg.translate(0, -1.25, 0);
    { const Pp = bg.attributes.position; for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), y = Pp.getY(i); Pp.setZ(i, 0.04 * Math.sin(x * 5 + 1) * (-y / 2.5)); } bg.computeVertexNormals(); }
    const lampsDoor = [[-6, -12.5], [6, -12.5], [-6, 2], [6, 2]];
    lampsDoor.forEach(([x, z], k) => { const m = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: banTex(cols[k]), side: THREE.DoubleSide, roughness: 0.85, name: 'W20Banner' }));
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 8).rotateZ(PI / 2), M(0x3a3430, { metalness: 0.6, roughness: 0.4 }));
      const g = new THREE.Group(); g.add(m); pole.position.y = 0.02; g.add(pole);
      for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), M(0xd8b04a, { metalness: 0.7, roughness: 0.35 })); b.position.set(s * 0.64, 0.02, 0); g.add(b); }
      g.position.copy(sq(x + (x < 0 ? 0.68 : -0.68), 3.55, z + 0.02)); g.visible = false; g.name = 'Banner20'; world.add(g); BAN.push(g); }); }

  // ================================================================================================ 5 THE HAY CART (line 25)
  { if (SET.hayCart20) SET.hayCart20.visible = false;
    const hc = SET.hayCart20 = P('t20_haycart', sq(-16, SQY, 16), 0.4, 1, { shadow: true });
    if (hc) { const hs = node(hc, 'HaySpot'); hc.updateMatrixWorld(true); MAP.HaySpot = hs ? hs.getWorldPosition(v3()) : sq(-16, 2.0, 16); } }

  // ================================================================================================ 6 THE DOOR RIG (all states)
  const GAP0 = new THREE.Color(0x1c140e), GAP1 = new THREE.Color(0xfff6e6);
  const mkRig = (door, s) => {
    if (!door) return null;
    door.updateMatrixWorld(true);
    const planks = node(door, 'Planks'), leak = node(door, 'Leak'), deb = node(door, 'Debris'), trace = node(door, 'GiantTrace');
    const nails = []; door.traverse(c => { if (/^Nail\d\d$/.test(c.name)) nails.push(c); }); nails.sort((a, b) => a.name.localeCompare(b.name));
    const n0 = nails.map(n => ({ p: n.position.clone(), q: n.quaternion.clone(), parent: n.parent }));
    const pieces = []; if (deb) deb.traverse(c => { if (c !== deb && /^Deb\d\d$/.test(c.name)) pieces.push(c); });
    pieces.sort((a, b) => a.name.localeCompare(b.name));
    const p0 = pieces.map(c => { const g = (c.isMesh ? c : c.children.find(m => m.isMesh)); const bb = new THREE.Box3(); if (g) { g.geometry.computeBoundingBox(); bb.copy(g.geometry.boundingBox); }
      const d = bb.getSize(v3()); return { p: c.position.clone(), q: c.quaternion.clone(), d }; });
    const mats = { leak: [], oak: [], iron: [], trace: [] };
    door.traverse(c => { if (!c.isMesh || !c.material) return; const nm = c.material.name;
      if (/DoorLeak/.test(nm)) { if (!mats.leak.includes(c.material)) mats.leak.push(c.material); }
      else if (/DoorOak/.test(nm)) { if (!c.material.userData.w20) { c.material = c.material.clone(); c.material.userData.w20 = 1; } mats.oak.push(c.material); }
      else if (/TraceGlow/.test(nm)) { c.material = c.material.clone(); mats.trace.push(c.material); } });
    // the GiantTrace climb: a world clipping plane on its material (y below the moving edge is drawn)
    let trY0 = 0, trY1 = 1; if (trace) { trace.visible = true; const b = new THREE.Box3().setFromObject(trace); trY0 = b.min.y; trY1 = b.max.y; trace.visible = false; }
    const clip = new THREE.Plane(v3(0, -1, 0), 0); for (const m of mats.trace) { m.clippingPlanes = [clip]; m.toneMapped = false; }
    // the blazing opening (rays + the white arch): an arch-shaped additive plane front + back, and a fan of light rays
    const glowT = E.glowTex([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,248,230,0.85)'], [0.7, 'rgba(255,236,200,0.3)'], [1, 'rgba(255,230,190,0)']]);
    const add = o => new THREE.MeshBasicMaterial({ color: 0xfff4e4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, ...o });
    const shp = new THREE.Shape(); { const OW = 1.1, ZS = 0.3 + 2.5, CR = 1.1; shp.moveTo(-OW, 0.3); shp.lineTo(OW, 0.3); shp.lineTo(OW, ZS); shp.absarc(0, ZS, CR, 0, PI, false); shp.lineTo(-OW, 0.3); }
    const openG = new THREE.ShapeGeometry(shp, 24); { const Pp = openG.attributes.position, U = []; for (let i = 0; i < Pp.count; i++) U.push(0.5 + Pp.getX(i) / 2.6, (Pp.getY(i) - 0.3) / 3.7); openG.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); }
    const openM = add({ map: E.glowTex([[0, 'rgba(255,255,255,1)'], [0.6, 'rgba(255,250,235,0.95)'], [1, 'rgba(255,240,210,0.55)']]), side: THREE.DoubleSide, opacity: 0 });
    const open = new THREE.Mesh(openG, openM); open.name = 'DoorOpenGlow20'; open.renderOrder = 5; door.add(open);
    const rayTex = E.canvasTex(32, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,250,235,0.95)'); gr.addColorStop(0.4, 'rgba(255,240,210,0.35)'); gr.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const sx = g.createLinearGradient(0, 0, w, 0); sx.addColorStop(0, 'rgba(0,0,0,1)'); sx.addColorStop(0.5, 'rgba(0,0,0,0)'); sx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sx; g.fillRect(0, 0, w, h); });
    const rayM = add({ map: rayTex, side: THREE.DoubleSide, opacity: 0 });
    const rays = new THREE.Group(); rays.name = 'DoorRays20'; rays.position.set(0, 2.2, 0); door.add(rays);
    for (let k = 0; k < 14; k++) { const g = new THREE.PlaneGeometry(0.5 + 0.5 * H(k, 71), 6 + 5 * H(k, 72)); g.translate(0, (6 + 5 * H(k, 72)) / 2 + 1.0, 0);
      const m = new THREE.Mesh(g, rayM); m.rotation.z = -PI / 2 + PI * (k + 0.5) / 14 * 1.0 + (k % 2 ? 0.08 : -0.06) - PI / 2 + PI / 2; m.userData.a = (k / 14) * 2 * PI; m.userData.ph = H(k, 73) * 6.28; rays.add(m); }
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: 0xfff6ea, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false, fog: false }));
    flare.position.set(0, 2.0, 0.4); flare.scale.setScalar(9); door.add(flare);
    const hum = new THREE.PointLight(0xffe6c0, 0, 9, 1.6); hum.position.set(0, 2.0, 0.9); door.add(hum);
    const RIG = { door, s, nails, pieces, open, rays, flare, hum };
    const nailW = k => { const n = nails[k]; if (!n) return null; n.parent.updateMatrixWorld(true); return n.parent.localToWorld(n0[k].p.clone()); };
    RIG.nailW = nailW;
    RIG.apply = (t, o = {}) => {
      const bul = o.bulge || 0, cr = o.creak || 0;
      for (const m of [planks, leak]) if (m) { m.visible = true; m.traverse(c => { if (c.morphTargetInfluences) c.morphTargetInfluences[0] = bul; });
        // the creak: the planks shudder about the base (a tiny lean + a fast tremble)
        m.rotation.set(0.004 * cr * Math.sin(t * 31), 0, 0.003 * cr * Math.sin(t * 23 + 1)); }
      const lk = o.leak || 0, ex = o.explode != null && t >= o.explode, cool = ex ? Math.max(0, 1 - (t - o.explode) / 0.7) : 1;
      // the gaps: dark shadow lines at rest (state a), the light shows through them as the leak rises
      for (const m of mats.leak) { m.color.copy(GAP0).lerp(GAP1, cl(lk / 0.6)); m.emissive.set(0xfff4e0); m.emissiveIntensity = lk; m.toneMapped = lk < 1.5; }
      for (const m of mats.oak) { m.emissive.set(0xfff6e8); m.emissiveIntensity = (o.hot || 0) * cool; }   // the flying planks cool from white to oak
      // the warm hum (19-22): a light at the Door front + a faint glow that rises with the leak
      hum.intensity = ex ? 0 : Math.min(40, 5 * lk + 25 * (o.hot || 0)) * s; hum.visible = hum.intensity > 0;
      const gone = new Set(o.gone || []);
      // nails at rest (riding the bulge), popped nails in flight / on the ground
      nails.forEach((n, k) => { n.position.copy(n0[k].p); n.quaternion.copy(n0[k].q); n.position.z += (n.userData.bulge || 0) * bul; n.visible = !gone.has(k) && !ex; });
      for (const pp of o.pops || []) { const n = nails[pp.k]; if (!n || ex) continue; if (t < pp.t0) continue;
        door.updateMatrixWorld(true); const dur = pp.dur ?? 0.7, u = cl((t - pp.t0) / dur), a = n0[pp.k].parent.localToWorld(n0[pp.k].p.clone()), b = pp.to ? pp.to.clone() : a.clone().add(v3(0.8, -a.y + groundW(a) + 0.03 * s, 2.4).applyQuaternion(door.quaternion));
        let w;
        if (pp.stick) { w = a.clone().lerp(b, u); }                                                        // fired: a straight fast line
        else { w = a.clone().lerp(b, u); w.y += (pp.h ?? 0.8) * s * 4 * u * (1 - u); }                     // popped: an arc
        n.visible = true; n.position.copy(n.parent.worldToLocal(w.clone()));
        const dir = b.clone().sub(a).normalize();
        if (pp.stick) { const qw = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), dir.clone().negate()); n.quaternion.copy(door.quaternion.clone().invert().multiply(qw)); }
        else if (u < 1) { _e.set((t - pp.t0) * 21, (t - pp.t0) * 7, 0); n.quaternion.setFromEuler(_e); }
        else { const yaw = Math.atan2(dir.x, dir.z) + 0.6, lie = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2 - 0.25, 0, 0)));
          n.quaternion.copy(door.quaternion.clone().invert().multiply(lie)); n.position.copy(n.parent.worldToLocal(b.clone().add(v3(0, 0.035 * s, 0)))); } }
      // the explosion: Planks / Leak / nails gone, the 26 pieces fly out, land and lie flat
      if (deb) deb.visible = ex;
      if (ex) { for (const m of [planks, leak]) if (m) m.visible = false;
        const age = t - o.explode, g = 9.8 / s;
        pieces.forEach((c, k) => { const r = p0[k], side = Math.sign(r.p.x || (H(k, 81) - 0.5)), fwd = H(k, 82) < 0.72 ? 1 : -1;
          const v = v3(side * (1.5 + 5.5 * H(k, 83)), 1.5 + 3.0 * H(k, 84), fwd * (3 + 7 * H(k, 85))).multiplyScalar(1 / Math.sqrt(s));   // peak < 4.9 m: under the bunting's sag
          const yRest = (groundL(0, 0) * 0 + 0.0) + Math.min(r.d.x, r.d.y, r.d.z) / 2 + 0.01;   // door-local ground (the cobbles) + half thickness
          // landing time: y0 + vy t - g t^2 / 2 = yRest
          const A = 0.5 * g, Bq = -v.y, Cq = yRest - r.p.y, tl = (-Bq + Math.sqrt(Bq * Bq - 4 * A * Cq)) / (2 * A);
          const ta = Math.min(age, tl), drag = 1 - 0.18 * ta;
          const pos = v3(r.p.x + v.x * ta * drag, r.p.y + v.y * ta - 0.5 * g * ta * ta, r.p.z + v.z * ta * drag);
          const w = v3(H(k, 86) - 0.5, H(k, 87) - 0.5, H(k, 88) - 0.5).normalize(), spin = 6 + 8 * H(k, 89);
          const qFly = r.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(w, spin * ta));
          // the rest pose: the thinnest axis up (lying flat), a yaw of its own
          const dims = [r.d.x, r.d.y, r.d.z], th = dims.indexOf(Math.min(...dims));
          const up = th === 0 ? new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, PI / 2)) : th === 2 ? new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)) : new THREE.Quaternion();
          const qRest = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, H(k, 90) * 6.28, 0)).multiply(up);
          if (age > tl) { const u2 = cl((age - tl) / 0.45), e2 = u2 * u2 * (3 - 2 * u2); pos.y = yRest + 0.25 * Math.sin(PI * u2) * (1 - u2) / s;
            pos.x += v.x * 0.06 * e2; pos.z += v.z * 0.06 * e2; c.quaternion.copy(qFly).slerp(qRest, e2); }
          else c.quaternion.copy(qFly);
          c.position.copy(pos); }); }
      // white-hot: the blazing opening, the rays, the flare
      const rk = cl(o.rays || 0, 0, 2);
      open.visible = rk > 0 && !ex; openM.opacity = cl(rk, 0, 1);
      rays.visible = rk > 0; rayM.opacity = 0.55 * cl(rk, 0, 1.5);
      rays.children.forEach(m => { m.rotation.set(0, 0, m.userData.a + 0.12 * Math.sin(t * 1.3 + m.userData.ph)); m.scale.set(1, 0.8 + 0.35 * Math.sin(t * 2.2 + m.userData.ph) * 0.5 + 0.2 * rk, 1); });
      const fk = Math.max(rk, ex ? 0 : cl((lk - 0.4) / 6, 0, 0.35));
      flare.visible = fk > 0; flare.material.opacity = 0.85 * cl(fk, 0, 1.2); flare.scale.setScalar((7 + 3 * Math.sin(t * 5)) * (0.6 + 0.4 * fk));
      // the GiantTrace climb (line 35)
      const tk = o.trace || 0; if (trace) { trace.visible = tk > 0; clip.constant = trY0 + (trY1 - trY0) * cl(tk) + 0.05; for (const m of mats.trace) m.emissiveIntensity = 3 + 2 * Math.sin(t * 4) * 0.25; }
    };
    RIG.apply(0, {});
    return RIG; };
  const RIG = SET.doorRig20obj = mkRig(SET.door20, 1);
  const RIGN = mkRig(SET.newDoor20, 2);
  MAP.Nails20 = RIG ? RIG.nails.map((n, k) => RIG.nailW(k)) : [];
  SET.doorRig20 = (t, o) => RIG && RIG.apply(t, o);
  SET.newDoorRig20 = (t, o) => RIGN && RIGN.apply(t, o);
  SET.doorState20 = o => SET.doorRig20(E.T || 0, o);      // the design part's switch (bulge / leak / hot / gone) kept as a rig call
  // the step floor for the old / new door (registered by square20 as 'doorStep', top 0.32; the new door's step x 2 = 0.62)
  const stepF = (SET.FLOORS || []).find(f => f.m.name === 'doorStep');
  SET.newDoorOn20 = (on = true) => { if (SET.door20) SET.door20.visible = !on; if (SET.newDoor20) SET.newDoor20.visible = !!on;
    SET.doorStepTop20 = { y: on ? 0.62 : 0.32, s: on ? 2 : 1 };
    if (stepF) { stepF.m.position.y = SQY + (on ? 0.6 : 0.3); stepF.m.scale.setScalar(on ? 2 : 1); stepF.m.updateMatrixWorld(true); stepF.box.setFromObject(stepF.m); } };

  // ================================================================================================ 7 THE LIGHT COLUMN (line 31)
  const colTex = E.canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 26; k++) { const x = (k * 37) % w; g.fillStyle = `rgba(0,0,0,${0.15 + 0.25 * ((k * 7) % 5) / 5})`; g.fillRect(x, 0, 6 + (k % 4) * 4, h); } });
  colTex.wrapS = THREE.RepeatWrapping;
  const colMat = new THREE.MeshBasicMaterial({ map: colTex, color: 0xfffaf0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide, name: 'W20Column' });
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xffeed0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, opacity: 0.25, side: THREE.BackSide, name: 'W20ColumnHalo' });
  const COL = new THREE.Group(); COL.name = 'LightColumn20'; COL.visible = false; world.add(COL);
  const colCore = new THREE.Mesh(new THREE.BufferGeometry(), colMat), colHalo = new THREE.Mesh(new THREE.BufferGeometry(), haloMat); colCore.renderOrder = 6; colHalo.renderOrder = 5; COL.add(colHalo, colCore);
  const colLight = new THREE.PointLight(0xfff4e0, 0, 30, 1.5); world.add(colLight);
  let colKey = '';
  SET.column20 = (k, from, to, t = 0, o = {}) => { if (!k || !to) { COL.visible = false; colLight.intensity = 0; return; }
    const a = (from || MAP.DoorLight || sq(0, 2, -11)).clone(), b = to.clone(), r = o.r ?? 0.55, bend = o.bend ?? 3;
    const key = a.toArray().map(x => x.toFixed(2)).join() + b.toArray().map(x => x.toFixed(2)).join() + r + bend;
    if (key !== colKey) { colKey = key; const mid = a.clone().lerp(b, 0.5); const side = v3(b.z - a.z, 0, a.x - b.x).normalize();
      mid.addScaledVector(side, bend).y += 1.4 + bend * 0.4;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      colCore.geometry.dispose(); colHalo.geometry.dispose();
      colCore.geometry = new THREE.TubeGeometry(curve, 48, r, 12, false); colHalo.geometry = new THREE.TubeGeometry(curve, 48, r * 2.4, 12, false);
      { const g = colCore.geometry, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 6, U.getY(i)); } }
    COL.visible = true; colMat.opacity = cl(k, 0, 1); haloMat.opacity = 0.28 * cl(k, 0, 1); colTex.offset.x = -t * 2.2;
    colLight.position.copy(b); colLight.intensity = 60 * cl(k, 0, 1.5); };

  // ================================================================================================ 8 THE WALL states
  const WALLS = SET.walls20 || [], SANDS = (MAP.Sandbags || []).map(s => s.o);
  const rubbleCl = [], loose = [];
  { // shattered: rubble piles + scattered blocks where the runs x -30..30 stood (pre-placed, hidden)
    for (let k = 0; k < 11; k++) { const x = -30 + k * 6 + (H(k, 91) - 0.5) * 2, z = L.wallZ + (H(k, 92) - 0.5) * 2.4;
      const o = P('t20_rubble', sq(x, 0, z), H(k, 93) * 6, 1.1 + 0.5 * H(k, 94)); if (o) { o.visible = false; rubbleCl.push(o); } }
    // the footing stubs that stay (low stone courses along the gone runs): clones of the intact run scaled down in height
    for (let k = 0; k < 10; k++) { const x = -27 + k * 6; const o = P('t20_wall_a', sq(x, 0, L.wallZ), 0, 1, { shadow: true }); if (o) { o.scale.set(1, 0.24 + 0.12 * H(k, 95), 1); o.visible = false; rubbleCl.push(o); } }
    // salvaged block stacks (morning)
    for (const [x, z] of [[-40, -25.5], [40, -25.5]]) { const g = new THREE.Group(); g.name = 'BlockStack20'; g.position.copy(sq(x, 0, z)); g.visible = false; world.add(g); loose.push(g);
      const ch = E.G.t20_chunks; const st = ch && node(ch.scene, 'ChStone');
      if (st) for (let k = 0; k < 18; k++) { const c = st.clone(); const row = Math.floor(k / 6), col = k % 6; c.position.set((col - 2.5) * 0.6 + (row % 2) * 0.3, 0.17 + row * 0.34, (H(k, x) - 0.5) * 0.1); c.rotation.y = (H(k, 97) - 0.5) * 0.2; c.castShadow = true; g.add(c); } } }
  let wallState = 'built';
  SET.wall20 = (st = 'built') => { wallState = st;
    const inGone = w => { const x = w.position.x - S0.x; return st === 'shattered' ? Math.abs(x) < 31 : st === 'cleared' ? Math.abs(x) < 46 : false; };
    for (const w of WALLS) w.visible = !inGone(w);
    rubbleCl.forEach((o, k) => { o.visible = st === 'shattered' || (st === 'cleared' && k >= 11); });
    loose.forEach(g => (g.visible = st === 'cleared'));
    SANDS.forEach(s => { if (s) s.visible = st !== 'cleared'; });
    if (st === 'shattered') { SET.bunting20On = false; for (const l of SET.lanterns20 || []) l.visible = false; }   // night 3: torn down (the Stompers + giant Daniel stand in the square)
  };
  SET.morning20 = (on = true) => { SET.wall20(on ? 'cleared' : 'built'); SET.newDoorOn20(on);
    for (const o of SET.rubble20 || []) o.visible = !on; };
  // the design part's rubble piles (in front of the wall): collect them so the morning can clear them
  SET.rubble20 = []; { const WZ = L.wallZ, at = [[-21, WZ + 1.6], [2.5, WZ + 1.4], [21, WZ + 1.8], [-50, WZ + 1.2], [44, WZ + 1.5]];
    for (const o of world.children) if (at.some(([x, z]) => Math.abs(o.position.x - S0.x - x) < 0.01 && Math.abs(o.position.z - S0.z - z) < 0.01)) SET.rubble20.push(o); }

  // ================================================================================================ 9 DUST + DEBRIS
  const LAY = SET.billboards ? { dust: SET.billboards('Dust20', 700, { col: 0xcfc2ac, near: 1.4, ground: 0.05, auto: false }), mist: SET.billboards('Mist20', 300, { col: 0xeef6ff, near: 1.0, ground: 0.05, auto: false }),
    wood: SET.billboards('WoodDust20', 300, { col: 0xb89a74, near: 1.0, ground: 0.05, auto: false }) } : {};
  SET.dust20 = (p, age, o = {}) => { const lay = LAY[o.layer || 'dust']; if (!lay || age < 0) return; const life = o.life ?? 2.2; if (age > life) return;
    const n = o.n ?? 12, R = o.r ?? 2.5, sz = o.size ?? 1.6, rise = o.rise ?? 1.2, sd = o.seed ?? 1, u = age / life;
    for (let k = 0; k < n; k++) { const a = 2 * PI * (k / n + 0.3 * H(k, sd)), rr = R * (o.ring === false ? H(k, sd + 1) : 0.55 + 0.45 * H(k, sd + 1)) * (1 - Math.exp(-age * 3.2));
      const x = p.x + Math.cos(a) * rr, z = p.z + Math.sin(a) * rr, y = p.y + 0.2 + rise * (1 - Math.exp(-age * 1.4)) * (0.5 + H(k, sd + 2));
      const s = sz * (0.6 + 0.8 * H(k, sd + 3)) * (0.5 + 1.1 * Math.sqrt(u)), al = (o.alpha ?? 0.8) * Math.min(1, age * 8) * (1 - u) ** 1.4;
      lay.add(x, y, z, s, H(k, sd + 4) * 6.28 + age * 0.3, al, 0.5 + 0.5 * H(k, sd + 5)); } };
  const DEB = {};
  { const ch = E.G.t20_chunks;
    if (ch) for (const nm of ['ChStone', 'ChBrick', 'ChCoping', 'ChGravel', 'ChCobble', 'ChRock', 'ChSplinter']) { const nd = node(ch.scene, nm); if (!nd) continue;
      const meshes = []; nd.traverse(c => { if (c.isMesh) meshes.push(c); });
      DEB[nm] = meshes.map(m => { const im = new THREE.InstancedMesh(m.geometry, m.material, 260); im.count = 0; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.name = 'Debris20_' + nm; world.add(im); return im; }); } }
  const debAdd = (nm, pos, q, s) => { const L2 = DEB[nm]; if (!L2) return; for (const im of L2) { if (im.count >= 260) return; im.setMatrixAt(im.count++, _m4.compose(pos, q, _s.set(s, s, s))); im.instanceMatrix.needsUpdate = true; } };
  SET.debris20 = (p, age, o = {}) => { if (age < 0) return; const n = o.n ?? 10, kinds = o.kinds || ['ChStone', 'ChBrick'], sd = o.seed ?? 3, g = 9.8;
    for (let k = 0; k < n; k++) { const nm = kinds[k % kinds.length], s = (o.scale ?? 1) * (0.7 + 0.6 * H(k, sd + 11));
      const a = 2 * PI * H(k, sd + 12), sp = (o.speed ?? 6) * (0.4 + 0.6 * H(k, sd + 13)), vy = (o.up ?? 5) * (0.5 + 0.5 * H(k, sd + 14));
      let vx = Math.cos(a) * sp, vz = Math.sin(a) * sp;
      if (o.dir) { const d = o.dir.clone().normalize(), f = o.spread ?? 1; vx = d.x * (o.speed ?? 6) * (0.6 + 0.6 * H(k, sd + 15)) + vx * 0.35 * f; vz = d.z * (o.speed ?? 6) * (0.6 + 0.6 * H(k, sd + 15)) + vz * 0.35 * f; }
      const gy = (o.ground ?? groundW(p)) + 0.08 * s;
      const A = 0.5 * g, Bq = -vy, Cq = gy - p.y, tl = (-Bq + Math.sqrt(Math.max(0, Bq * Bq - 4 * A * Cq))) / (2 * A), ta = Math.min(age, tl);
      const pos = v3(p.x + vx * ta, p.y + vy * ta - 0.5 * g * ta * ta, p.z + vz * ta);
      const w = v3(H(k, sd + 16) - 0.5, H(k, sd + 17) - 0.5, H(k, sd + 18) - 0.5).normalize(), q = new THREE.Quaternion().setFromAxisAngle(w, (5 + 9 * H(k, sd + 19)) * ta);
      if (age > tl) { const u = cl((age - tl) / 0.35); pos.y = gy; pos.x += vx * 0.05 * u; pos.z += vz * 0.05 * u;
        const flatQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, H(k, sd + 20) * 6.28, 0)); q.slerp(flatQ, u * u * (3 - 2 * u)); }
      debAdd(nm, pos, q, s); } };
  const castGravel20 = SET.gravel20;   // (review 0) cast20's SET.gravel20(P, t0, t, o) (the knuckle crack): dispatched by the argument count
  SET.gravel20 = (p, age, o = {}, o2) => (castGravel20 && typeof o === 'number' ? castGravel20(p, age, o, o2) : SET.debris20(p, age, { n: 14, kinds: ['ChGravel'], speed: 2.4, up: 2.5, scale: 0.8, ...o }));

  // ================================================================================================ 10 THE MOON halo
  if (E.moon) { const halo = new THREE.Mesh(new THREE.CircleGeometry(13 * 2.6, 48), new THREE.MeshBasicMaterial({ map: E.glowTex([[0, 'rgba(255,250,230,0.55)'], [0.3, 'rgba(220,230,255,0.22)'], [0.6, 'rgba(160,180,230,0.07)'], [1, 'rgba(120,140,200,0)']]),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
    halo.position.z = -0.5; halo.renderOrder = -1; halo.name = 'MoonHalo20'; E.moon.add(halo); SET.moonHalo20 = halo; }
  const moon0 = SET.moon20; SET.moon20 = (k = 1, o = {}) => { moon0(k, o); if (SET.moonHalo20) { SET.moonHalo20.visible = !o.day; } };

  // ================================================================================================ 11 DANIEL'S BEDROOM + THE MIRROR
  // gd_upstairs (as #13 / #17: Daniel's room = local x -11 .. -0.2, z -6 .. 6, the window in the end wall x -11) at (600, 0, 600):
  // the bed on the back wall, a desk + poster, the wardrobe, a bookshelf, a rug; the STANDING MIRROR in the middle of the room near
  // the window end, facing +X (into the room): Daniel + Mom stand in front of it (MAP.Mirror20.dan / .mom).
  { const B0 = MAP.Bedroom20 = MAP.Bedroom = v3(600, 0, 600), B = (x, z, y = 0) => v3(B0.x + x, B0.y + y, B0.z + z);
    const up = P('gd_upstairs', B0.clone(), 0, 1, { shadow: true }); SET.upstairs = up;
    let fy = B0.y; if (up) { up.updateMatrixWorld(true); const rc = new THREE.Raycaster(B(-5.6, 2.5, 2.2), v3(0, -1, 0)); rc.far = 6; const h = rc.intersectObject(up, true)[0]; if (h && h.point.y < B0.y + 0.6) fy = h.point.y; }
    MAP.BedroomFloor20 = fy; const fl = fy - B0.y;
    { const g = new THREE.PlaneGeometry(10.6, 11.8); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B(-5.6, 0, fl)); m.name = 'bedroomFloor20'; world.add(m); if (SET.addFloor) SET.addFloor(m); }
    const lb = ob => { ob.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ob); };
    const bed = P('bed', B(-3.4, -6 + 0.05, fl), 0, 0.8); if (bed) { const b = lb(bed); bed.position.z += (B0.z - 6 + 0.06) - b.min.z; }
    if (bed) { const b = lb(bed); P('gd_pillow', v3((b.min.x + b.max.x) / 2, b.max.y - 0.12, b.min.z + 0.6), 0, 0.85); }
    P('in_wardrobe', B(-1.6, 6 - 0.45, fl), PI, 1.0);
    P('in_bookshelf_full', B(-4.4, 6 - 0.3, fl), PI, 0.95);
    P('t14_prop_kid_desk', B(-7.0, 6 - 0.6, fl), PI, 1.0);
    P('in_poster', B(-7.0, 6 - 0.04, fl + 2.6), PI, 1.0);
    P('in_rug', B(-6.0, 0.6, fl + 0.01), 0, 1.25);
    P('in_lamp_table', B(-1.4, -5.3, fl), 0.3, 1.0);
    P('in_toy_box', B(-9.6, -5.2, fl), 0, 0.85);
    P('in_plant_pot', B(-10.3, 5.2, fl), 0, 1.0);
    // THE MIRROR: at (-8.2, 0.6), facing +X (rotation -PI/2: its front -Y blender = +Z three turns to +X)
    const mr = P('t20_mirror', B(-8.2, 0.6, fl), PI / 2, 1.08, { shadow: true }); SET.mirror20 = mr;
    if (mr) { mr.updateMatrixWorld(true); const gc = node(mr, 'GlassC'), gl = node(mr, 'Glass');
      const ex = (gc && gc.userData) || {}; const rx = (ex.rx || 0.36) * 1.08, rz = (ex.rz || 0.72) * 1.08, tilt = ex.tilt || 0.07;
      const c = gc ? gc.getWorldPosition(v3()) : B(-8.2, 0.6, fl + 1.2);
      if (gl) gl.visible = false;
      const eg = new THREE.CircleGeometry(1, 64); eg.scale(rx, rz, 1);
      const R = new E.Reflector(eg, { textureWidth: 512, textureHeight: 1024, color: 0xc8d2da, clipBias: 0.003 }); R.name = 'Mirror20';
      R.position.copy(c).add(v3(0.006, 0, 0)); R.rotation.set(0, PI / 2, 0); R.rotateX(-tilt); world.add(R); SET.mirrorGlass20 = R;
      if (E.hookReflector) E.hookReflector(R);
      const n = v3(1, 0, 0); MAP.Mirror20 = { p: c, n, dan: v3(c.x + 1.7, fy, c.z + 0.05), mom: v3(c.x + 2.35, fy, c.z - 0.75), cam: v3(c.x + 4.6, fy + 1.7, c.z + 1.6) }; }
    MAP.BedroomWin20 = B(-11, 0, fl + 2.4);
    // outside the window: the town (grass, two pastel flat-roof houses, a lamp, the mountain far off is the sky's)
    { const pl = (w, d, x, z, y, m) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.position.copy(B(x, z, y)); o.receiveShadow = true; world.add(o); return o; };
      pl(90, 90, -50, 0, -3.2, M(0x86b464, { map: E.tex('../textures/grass_col.jpg', 18, 18) }));
      pl(8, 90, -22, 0, -3.18, M(0xd2c8bc, { map: E.tex('../textures/cobble_col.jpg', 3.6, 40) }));
      for (const [z, v] of [[-12, 'a'], [0, 'c'], [12, 'b']]) P('t20_house_' + v, B(-34, z, -3.2), PI / 2, 1.3, { shadow: false });
      P('st_lamp_classic', B(-17.5, -5, -3.2), 0, 1); } }

  // ================================================================================================ per frame
  SET.fountain20On = true; SET.bunting20On = true; SET.banners20On = false;
  SET.world20Reset = (t = 0) => {
    nD = 0; nR = 0;
    for (const L2 of Object.values(LAY)) L2.clear();
    for (const L2 of Object.values(DEB)) for (const im of L2) im.count = 0;
    if (RIG) RIG.apply(t, {}); if (RIGN) RIGN.apply(t, {});
    SET.column20(0);
    for (const f of W.resets) f(t);
    SET.fountain20On = true; SET.bunting20On = true; SET.banners20On = false;
    for (const l of SET.lanterns20 || []) l.visible = true;
    SET.wall20('built'); SET.morning20(false);
  };
  // the time-driven layers are drawn in after() (sets.js) or by SET.world20After(t) after the shot (so a shot can switch them off)
  SET.world20After = (t = 0) => {
    if (SET.fountain20On) fountain(t);
    DROPS.count = nD; DROPS.instanceMatrix.needsUpdate = true; DROPS.visible = nD > 0;
    RINGS.count = nR; RINGS.instanceMatrix.needsUpdate = true; if (RINGS.instanceColor) RINGS.instanceColor.needsUpdate = true; RINGS.visible = nR > 0;
    const bo = SET.bunting20On; SET.bunting20.IM.visible = bo; for (const s of SET.bunting20.segs) s.rope.visible = bo; if (bo) bunting(t);
    for (const g of BAN) { g.visible = SET.banners20On; if (SET.banners20On) g.children[0].rotation.x = 0.05 * Math.sin(t * 1.7 + g.position.x); }
  };
  SET.wall20('built');
  if (SET.desatWorld) SET.desatWorld(new Set([DROPS, RINGS, COL]));
  return W;
}
