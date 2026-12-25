// s18 "Don't Move When The Music Stops" - ACT 2 (lines 13-25 = docs/shotlist.md S23-S44): the light sweeps past the hopscotch,
// the bee on the glasses + SCOOP an inch from the nose, Mia's balloon SCOOP + the lip, Dad on the crosswalk (the orange SCOOP, the
// light settles, the smile, the arm drops, SCOOP), the happy jingle drives off with Dad, the chase (fences, sprinklers, the wagon),
// the mid-sprint freeze at C1, the scoop sniffs Daniel's glasses, music, run.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [13, 25], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Self-contained (docs/ACT_NOTES.md): the helpers are ported from web/test/sl18.js (the runnable shot list); the world + the ONE
// truck come from the shared idempotent init (SET.W18 / SET.F18 / SET.F18N, docs/ACT_NOTES.md "SHARED INIT").
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence), never seconds: the user's voice will replace the Piper
// placeholder. Lenses are re-solved every frame from the staged anchors and written into the sub-shot's P / L before cam(), so the
// engine's beats (crash-ins, pushes) and the drift ride on top. THE MUSIC-CUT BEAT (settle): the lens moves at a constant speed,
// stops DEAD on the cut (drift 0) for 0.3 s, then a slow eased push-in while the red circle sweeps.
import { world18 } from './m18/world18.js';
import { truck18 } from './m18/truck18.js';
import { home } from './sets.js';
export default function act2(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ shared init (docs/ACT_NOTES.md)
  if (!SET.W18) world18(E, {});
  const F = SET.F18 || (SET.F18 = truck18(E, {}));
  if (!SET.F18N) { SET.F18N = truck18(E, {}, { variant: 'new' });
    SET.F18N.G.traverse(n => { if (n.isMesh && n.material && n.material.name === 'FrostyFreeSign' && n.material.map && !n.material.userData.flipU) {
      const m = n.material.map; m.wrapS = THREE.RepeatWrapping; m.repeat.x = -1; m.offset.x = 1; m.needsUpdate = true; n.material.userData.flipU = 1; } });
    if (SET.desatWorld) SET.desatWorld(); }
  SET.frosty = F;
  // ------------------------------------------------------------------------------------------------ helpers (sl18.js)
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const UP = v3(0, 1, 0);
  const tw = SET.tw, MAP = SET.MAP, PK = k => SET.T18.park(k);
  const G = (x, z, dy = 0) => { const p = tw(x, 0, z); p.y = SET.gy(p.x, p.z) + dy; return p; };
  const at = (spot, x, y, z) => { const g = new THREE.Object3D(); g.position.copy(spot.p); g.rotation.y = spot.yaw || 0; g.updateMatrixWorld(true); return g.localToWorld(v3(x, y, z)); };
  const onG = p => { p.y = SET.gy(p.x, p.z); return p; };
  const fwdRy = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;        // R6 ry so that p faces P (ry 0 faces -Z)
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const stand = (id, p, ry, t, f = 'normal', o = {}) => { S(id, p, ry, { t, face: f, calm: true, ...o }); SET.groundFeet(id); return CH[id]; };
  // frame a group by its box: ry = the group's facing, rel = azimuth (deg) from the front, el (deg), fill = height share
  const frOn = (ids, ry, rel = 0, el = 8, fill = 0.55, extra) => { const b = new THREE.Box3(); for (const id of ids) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    if (extra) for (const q of extra) b.expandByPoint(q);
    const c = b.getCenter(v3()), sz = b.getSize(v3()), fv = 85 * PI / 360, fh = Math.atan(Math.tan(fv) * 9 / 16), fl = Math.min(0.95, fill * 1.45);
    const w = Math.hypot(sz.x, sz.z) * 0.8, d = Math.max(sz.y / fl / 2 / Math.tan(fv), w / fl / 2 / Math.tan(fh)) + Math.min(sz.x, sz.z) / 2;
    const a = ry + PI + rel * PI / 180, e = el * PI / 180, P = c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
    return { P, L: c }; };
  // faceL: the head fills fr of the frame height (fov 85: frame h = 1.833 d) from az (deg, 0 in front), eyes kept in the top third
  const faceL = (id, fr, az = 30, el = 0.05, o = {}) => { const p = head(id), hh = 0.42 * CH[id].sc / 0.407, d = hh / (fr * 1.833);
    const nd = SET.nose(id).dir.setY(0).normalize(), dir = nd.applyAxisAngle(UP, az * PI / 180), P = p.clone().addScaledVector(dir, d); P.y += el * d;
    const L = (o.at ? o.at.clone() : p.clone()); L.y -= (o.drop ?? 0.22) * d; return { P, L }; };
  // THE MUSIC-CUT BEAT on a lens: constant move `vel` (m/s) that stops dead at tS, holds 0.3 s, then pushes `push` toward L over dur
  const settle = (A, t, tS, vel, push = 0.07, dur = 1.8) => { const P = A.P.clone();
    if (t < tS) P.addScaledVector(vel, t - tS); else if (t > tS + 0.3) P.lerp(A.L, push * eio((t - tS - 0.3) / dur)); return { P, L: A.L }; };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT2', k, ...a); };
  const P2 = PK('P2'), P3 = PK('P3'), P4 = PK('P4'), C1 = PK('C1');
  // the crosswalk stop: 3.4 m east of STAGING's P5 (the front bumper on the zebra's south lane, beside Dad): from P5 the arm (its base on
  // the roof's rear) could not reach Dad (8.7 m, reach ~6.8) nor the orange: the scoop stopped short in mid-air (docs/ACT_NOTES.md)
  const P5 = (() => { const k = PK('P5'); return { ...k, p: k.p.clone().add(v3(3.4, 0, 0)) }; })();
  // ------------------------------------------------------------------------------------------------ hunt: Mia's ice cream cone (SCRIPT 16)
  // "Mia holding an ice cream cone and a red balloon": a waffle cone (lathe profile, a crosshatch waffle canvas texture, a rolled
  // rim), a lumpy strawberry scoop with a drip skirt, rainbow sprinkles (instanced), built once; hidden every frame (home) unless posed
  const CONE = SET.miaCone18 || (SET.miaCone18 = (() => { const g = new THREE.Group(); g.name = 'MiaCone18';
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
    c.fillStyle = '#d9a35c'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#a8692c'; c.lineWidth = 7;
    for (let k = -128; k < 256; k += 26) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 128, 128); c.stroke(); c.beginPath(); c.moveTo(k + 128, 0); c.lineTo(k, 128); c.stroke(); }
    c.fillStyle = 'rgba(255,230,170,0.35)'; for (let k = 0; k < 40; k++) c.fillRect((k * 53) % 128, (k * 29) % 128, 3, 3);
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 2); tex.colorSpace = THREE.SRGBColorSpace;
    const prof = []; for (let k = 0; k <= 10; k++) { const u = k / 10; prof.push(new THREE.Vector2(0.004 + 0.056 * u, -0.2 + 0.2 * u)); }
    const cone = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide, name: 'MiaConeWaffle18' }));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.011, 8, 24), new THREE.MeshStandardMaterial({ color: 0xc98a45, roughness: 0.8 })); rim.rotation.x = PI / 2;
    const sg = new THREE.SphereGeometry(0.068, 24, 16), pa = sg.attributes.position;
    for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k); const a = Math.atan2(z, x);
      const f = 1 + 0.06 * Math.sin(a * 5 + y * 40) + 0.04 * Math.sin(a * 9 - y * 25) - (y < -0.03 ? 0.12 * (-0.03 - y) / 0.04 : 0); pa.setXYZ(k, x * f, y * (y > 0 ? 1.05 : 0.8), z * f); }
    sg.computeVertexNormals();
    const pink = new THREE.MeshStandardMaterial({ color: 0xf59ab8, roughness: 0.55, name: 'MiaConeScoop18' });
    const scoop = new THREE.Mesh(sg, pink); scoop.position.y = 0.052;
    const dg = new THREE.TorusGeometry(0.062, 0.016, 8, 30), da = dg.attributes.position;
    for (let k = 0; k < da.count; k++) { const x = da.getX(k), y = da.getY(k), z = da.getZ(k), a = Math.atan2(y, x); da.setZ(k, z - Math.max(0, Math.sin(a * 6)) * 0.018); }
    dg.computeVertexNormals(); const drip = new THREE.Mesh(dg, pink); drip.rotation.x = PI / 2; drip.position.y = 0.022;
    const N = 26, sp = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0035, 0.012, 2, 6), new THREE.MeshStandardMaterial({ roughness: 0.5 }), N);
    const cols = [0xff5a5a, 0xffd23f, 0x4fc3f7, 0x7ddc6f, 0xffffff, 0xb388ff], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let k = 0; k < N; k++) { const th = k * 2.39996, ph = Math.acos(1 - (k + 0.5) / N * 1.2), r = 0.07;
      const p = v3(r * Math.sin(ph) * Math.cos(th), 0.052 + r * Math.cos(ph) * 1.02, r * Math.sin(ph) * Math.sin(th));
      e.set(th * 1.7, th, ph * 2.1); q.setFromEuler(e); m4.compose(p, q, v3(1, 1, 1)); sp.setMatrixAt(k, m4); sp.setColorAt(k, new THREE.Color(cols[k % cols.length])); }
    for (const m of [cone, rim, scoop, drip, sp]) { m.castShadow = true; g.add(m); }
    E.world.add(g); g.visible = false; home(g, false);
    return { g, pose(hand, ry, t) { g.visible = true; g.position.copy(hand).add(v3(0, 0.1, 0)).addScaledVector(fwdRy(ry), 0.05); g.rotation.set(0.12, ry, 0.05 * Math.sin(t * 1.1)); g.updateMatrixWorld(true); } }; })());
  // ------------------------------------------------------------------------------------------------ the trucks (pure in t)
  const AWAY = v3(0, -60, 0);
  const hideTrucks = () => { for (const X of [SET.F18, SET.F18N]) if (X) { X.pose({ p: AWAY }); X.G.visible = false; X.cone({ visible: false }); } };
  const truck = (base, o = {}) => F.pose({ ...base, t: o.t ?? 0, eyes: 1, idle: 1, ...o });
  const sweep = (t, keys, o = {}) => { if (t < keys[0][0] - (o.pre ?? 0)) return null; const r = F.aim(t, keys.map(([tt, p]) => ({ t: tt, at: p })), { r: o.r ?? 2.3 });
    r.k = (o.k ?? 1) * sm(keys[0][0] - (o.pre ?? 0), keys[0][0] - (o.pre ?? 0) + 0.15, t) * (o.off ? 1 - sm(o.off, o.off + 0.2, t) : 1); return r.k > 0.01 ? r : null; };
  const parkAt = (spot, t, tPark, o = {}) => { const D = F.park(spot, t, tPark, { d: o.d ?? 8, v: o.v ?? 6 }); return { ...D, t, idle: t > tPark ? 1 : 0, eyes: F.eyes(t, tPark + 0.3) }; };
  const scoopAt = (t, p, tSnap, o = {}) => F.scoop(t, { at: p, tSnap, tUp: o.tUp ?? tSnap - 2.0, hover: o.hover ?? 1.3, ...o });
  // the SNAP reads: the shut scoop HOLDS where it bit for `dur` s (F.scoop lifts it away in 0.13 s), then folds back over 1.2 s
  const holdSnap = (sc, t, tS, p, dur = 0.45) => { if (t < tS + 0.02 || t > tS + dur + 1.2) return sc;
    const hold = F.ik(p.clone().add(v3(0, 0.05, 0)), { pitch3: -1.05, lid: 1 }); hold.lid = 1;
    const arm = t < tS + dur ? hold : F.armMix(hold, F.armFold(), eio((t - tS - dur) / 1.2)); arm.lid = 1; return { ...sc, arm }; };
  // every frame: props to their defaults (as sl18.js pre)
  const pre = t => { hideTrucks(); if (SET.sprinkler18) SET.sprinkler18(t, 1); if (SET.dog18) SET.dog18({ t, click: 1, wag: 1 });
    if (SET.tvOn18) SET.tvOn18(1); if (SET.livPlug) SET.livPlug.pull(0); if (SET.blender18) SET.blender18({ t, pull: 0 }); if (SET.toaster18) SET.toaster18({ pull: 0, pop: 0 });
    if (KNOB === undefined) KNOB = E.world.getObjectByName('MusicKnob18') || null; if (KNOB) KNOB.visible = false; };   // act3's knob (35-36)
  let KNOB;
  // ================================================================================================ L13 continuity with act1's L12 (the same keys)
  const tCut12 = () => W(12, 'the');
  const hopSet = (t, k, o = {}) => { const p7 = MAP.Hop['7'].clone(), pd = p7.clone().add(v3(1.3, 0, 0.35)); pd.y = SET.gy(pd.x, pd.z);
    if (o.danFree) stand('dan', pd, PI, t, 'happy'); else SET.freeze('dan', pd, PI, t, { face: o.dface || 'huge' });
    const r = SET.hopTip('mia', 'dan', p7, PI, k, t, { wob: o.wob ?? 0, face: o.mface }); return { r, p7, pd }; };
  const hopLight = t => sweep(t, [[tCut12() + 0.25, at(P2, 0.5, 0, -3.0)], [W(12, 'swung') - 0.1, at(P2, -1.5, 0, -4.4)], [W(12, 'she', 1), G(3.2, -2.6)], [W(12, 'stopped', 1) - 0.1, G(4.2, -2.85)],
    [W(13, 'swept'), G(4.6, -5.3)], [W(13, 'past') + 0.25, G(8.6, -5.4)]], { off: W(13, 'music') - 0.15 });
  const hopArm = t => (F.pose({ ...P2 }), scoopAt(t, G(4.2, -2.85, 1.2), 999, { tUp: W(12, 'light'), hover: 1.6, miss: true, retract: W(13, 'music') }));
  // ================================================================================================ ACT 2 (lines 13-25)
  // L13 the red circle slides OVER both (faces lit red, total stillness) and away on "swept"; "music" (the jingle returns): the
  // light goes out, the arm folds back, the camera starts moving again (pull back + orbit); both exhale on "breathed"
  LN[13] = { look: 'fday', stage: (t, tag) => { const sc = hopArm(t); truck(P2, { t, eyes: 1 - sm(W(13, 'music'), W(13, 'music') + 0.3, t), light: hopLight(t), arm: sc.arm, shadow: { ...sc.shadow, at: G(4.2, -2.85) } });
    const k = 1 - sm(W(13, 'we'), W(13, 'breathed') + 0.35, t); hopSet(t, k, { mface: t > W(13, 'breathed') ? 'exhale' : 'huge', dface: t > W(13, 'breathed') ? 'exhale' : 'huge' }); return {}; }, subs: [
    sp('over', 0, (A, t) => { const c = MAP.Hop['7'].clone().add(v3(0.65, 0, 0.18)); const P = c.clone().add(v3(0.4, 1.55, 3.4)), L = c.clone().add(v3(0, 1.45, 0));
      P.lerp(L, 0.04 * sm(W(13, 'the'), W(13, 'music'), t)); const u = eio((t - W(13, 'music')) / 1.4); P.add(v3(-1.0 * u, 0.25 * u, 1.2 * u)); return { P, L }; }, { drift: 0 }),
  ] };
  // L14 P3: the truck PARKS on "stop" (show the park), the music cuts, the settle; Daniel on the walk, a bee lands on his glasses
  // on "sat" and sits still (wings folded); crash on "glasses"; "The": close, the light hits his face (red) on "hit" (runs on into
  // line 15: "My eye watered": the static tear)
  const DAN3 = () => G(27, -5.2);
  const tPark14 = () => W(14, 'stop'), tSnap15 = () => W(15, 'scoop') + 0.03;
  const RYD3 = () => face(DAN3(), at(P3, 0.5, 0, 0)) - 0.25;   // frozen facing the truck (it parked in front of him), a little to its front
  // a point on Daniel's face in head-local units (the nose tip is (0, -0.08, -0.62)): the bee sits on the glasses' bridge
  const headPt = (id, x, y, z) => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.localToWorld(v3(x, y, z)); };
  const beeStage = (t, o = {}) => { const pd = DAN3(); SET.freeze('dan', pd, RYD3(), t, { face: t > W(15, 'watered') - 0.1 ? 'tear' : 'huge' });
    const n = SET.nose('dan'), glass = headPt('dan', 0, 0.16, -0.8), bowl = n.p.clone().addScaledVector(n.dir, 0.62).add(v3(0, 0.08, 0));
    const tL = W(14, 'sat'), tF = W(15, 'flew');
    let bp, fly = 1; if (t < tL) { const u = eio((t - (tL - 1.2)) / 1.2); bp = glass.clone().add(v3(1.4 * (1 - u), 0.6 * (1 - u) + 0.15 * Math.sin(t * 9) * (1 - u), -1.2 * (1 - u))); }
    else if (t < tF) { bp = glass.clone(); fly = 0; } else { const u = clamp((t - tF) / (tSnap15() - tF)); bp = glass.clone().lerp(bowl, eio(u)).add(v3(0, 0.08 * Math.sin(u * 9), 0)); }
    const D = parkAt(P3, t, tPark14(), { d: 3.2, v: 9 }); F.pose(D);   /* hunt: a hard short stop (the park shot starts 0.16 s before it: the roll + the dip read) */ const sc = scoopAt(t, bowl, tSnap15(), { tUp: W(14, 'hit') - 0.3, hover: 0.9 });
    { const tH = W(15, 'nose') + 0.45; if (t >= tSnap15() + 0.02) { const hold = F.ik(bowl.clone().add(v3(0, 0.05, 0)), { pitch3: -1.05, lid: 1 }); hold.lid = 1;
      sc.arm = t < tH ? hold : F.armMix(hold, F.armFold(), eio((t - tH) / 1.2)); sc.arm.lid = 1; } }
    const light = sweep(t, [[tPark14() + 0.45, at(P3, 0, 0, -3.2)], [W(14, 'hit'), pd.clone()]]);
    const r = truck(P3, { ...D, light, arm: sc.arm, shadow: { ...sc.shadow, at: pd } });
    if (t < tSnap15()) SET.bee18.pose({ p: bp, yaw: Math.atan2(n.dir.x, n.dir.z) + PI / 2, t, fly, s: 0.6 });   // ~0.2 m: a bee, readable on the glasses
    else SET.sprinkles(pd.clone().addScaledVector(n.dir, 0.35), tSnap15(), t, { r: 0.45, n: 40, from: r.head });
    return { pd, n }; };
  LN[14] = { look: 'fday', stage: (t, tag) => beeStage(t), subs: [
    // over Daniel's shoulder (north walk) to the truck pulling in to P3: it PARKS on "stop", the settle
    sp('park', 0, (A, t) => settle({ P: tw(29.0, 2.0, -7.75), L: tw(25.4, 1.5, 0.6) }, t, tPark14() + 0.3, v3(0.6, 0, 0), 0.06, 1.2), { drift: 0 }),
    sp('bee', 'sat', (A) => faceL('dan', 0.17, -38, 0.1), { drift: DD, beats: [B.crashIn('glasses', 0.84, { lead: -0.05, dur: 0.3 })] }),
    sp('face', 'the', (A) => faceL('dan', 0.16, 35, 0.05), { drift: DD, beats: [B.push('hit', 0.92, 0.6)] }),
  ] };
  // L15 (the 'face' lens runs on to "The"): push on "eye"; "The": profile 2-shot Daniel + the scoop head; the bee lifts off on
  // "flew" INSIDE the light: SCOOP (crash) snaps shut an inch from his nose; sprinkles patter down; push to the nose on "nose"
  LN[15] = { look: 'fday', stage: (t, tag) => beeStage(t), subs: [
    sp('face', 0, null, { cont: true, beats: [B.push('eye', 0.85, 0.7)] }),
    sp('scoop', 'the', (A) => { const h = head('dan'), nd = SET.nose('dan').dir.setY(0).normalize(), sd = v3(-nd.z, 0, nd.x); return { P: h.clone().addScaledVector(nd, 0.22).addScaledVector(sd, 3.2).add(v3(0, 0.2, 0)), L: h.clone().addScaledVector(nd, 0.6).add(v3(0, -0.35, 0)) }; }, { drift: DD, beats: [B.crashIn('scoop', 0.72, { lead: -0.03, dur: 0.3 }), B.push('nose', 0.85, 0.6)] }),
  ] };
  // L16 P4 (PARK on "stop"): Mia on the walk with an ice cream cone + her red balloon, the truck behind; the string slips on
  // "slipped"; the balloon floats up into the red light on "floated" (the lens tilts up with it)
  const MIA4 = () => G(43.0, -5.3),   // 2 m WEST of the walk lamp at x 45 (it stood between every north lens and her)
   tPark16 = () => W(16, 'stop'), tSnap17 = () => W(17, 'scoop') + 0.03;
  const balK = t => { const ts = W(16, 'slipped') + 0.05; return clamp((t - ts) / 1.0); };
  const knotOf = (h0, tt) => { const u = tt - (W(16, 'slipped') + 0.05); return u <= 0 ? h0.clone() : h0.clone().add(v3(-0.15 * u, 0.36 * u + 0.05 * u * u, 0.5 * u)); };   // up + south into the light
  const CAM4 = () => tw(44.8, 1.5, -7.25),   // (z -7.7 had the front-yard picket tips in the lens)
    RYM4 = () => face(MIA4(), CAM4()) + 0.35;   // Mia faces the walk lens; the truck parks behind her
  const balStage = (t, o = {}) => { const pm = MIA4(); const slip = sm(W(16, 'slipped') - 0.1, W(16, 'slipped') + 0.15, t);
    const r = SET.balloon('mia', pm, RYM4(), t, { slip, face: t > tPark16() + 0.35 ? 'huge' : 'happy' }); CONE.pose(r.cone, RYM4(), t);
    if (o.lip) { CH.mia.setFace(SET.lipFace(t)); SET.tremble('mia', 0.02, t); }
    const h0 = r.string.clone().add(v3(0, 1.0, 0.05)), u = t - (W(16, 'slipped') + 0.05);
    const knot = knotOf(h0, t);   // up + south, into the light over the truck side
    const D = parkAt(P4, t, tPark16()); F.pose(D); let sc = scoopAt(t, knot.clone().add(v3(0, 0.5, 0)), tSnap17(), { tUp: W(16, 'floated'), hover: 1.0 });
    if (t >= tSnap17()) sc = holdSnap(sc, t, tSnap17(), knotOf(h0, tSnap17()).add(v3(0, 0.5, 0)));
    const light = sweep(t, [[tPark16() + 0.45, at(P4, 0, 0, -3.2)], [W(16, 'floated'), G(43.5, -3.0)]]);
    const rr = truck(P4, { ...D, light, arm: sc.arm, shadow: { ...sc.shadow, at: G(43.4, -3.4) } });
    if (t < tSnap17()) SET.balloon18.pose(u <= 0 ? { knot, hand: r.string, t } : { knot, t, len: 0.9 });
    else SET.sprinkles(pm.clone().add(v3(0.2, 0, 0.35)), tSnap17(), t, { r: 0.55, n: 50, from: rr.head });
    return { pm, knot, r, head: rr.head }; };
  LN[16] = { look: 'fday', stage: (t) => balStage(t), subs: [
    sp('bal', 0, (A, t) => { const a = settle({ P: CAM4(), L: MIA4().lerp(at(P4, 0, 0, 0), 0.2).add(v3(-1.2, 1.55, 0)) }, t, tPark16() + 0.3, v3(0.5, 0, 0), 0.05, 1.0);
      a.L.add(v3(0.6, 1.1 * eio((t - W(16, 'floated') + 0.1) / 0.8), 0)); return a; }, { drift: 0 }),
  ] };
  // L17 SCOOP on "SCOOP" just above her pigtails (the balloon gone, a puff of sprinkles over her); "Her": Mia close (planned
  // tight), the trembling lip, eyes full, slow push
  LN[17] = { look: 'fday', stage: (t, tag) => balStage(t, { lip: tag === 'lip' }), subs: [
    // low on Mia, looking up past her pigtails: the scoop snaps shut on the balloon just above her (a fixed frame: Mia + the snap point)
    // (inside the front-yard fence line, 1.95 m in front of her: her face at ~49 % (clear of the caption), the snap at the top edge)
    sp('snap', 0, (A) => { const m = MIA4(); return { P: m.clone().add(v3(0.7, 1.0, -1.95)), L: m.clone().add(v3(-0.1, 1.7, 1.5)) }; }, { drift: DD, beats: [B.crashIn([17, 'scoop'], 0.86, { lead: -0.05, dur: 0.3 })] }),
    sp('lip', 'her', (A) => faceL('mia', 0.18, 15, 0.05), { drift: DD, beats: [B.push('cry', 0.85, 1.0)] }),
  ] };
  // L18 P5 the crosswalk: Dad mid-road on the zebra with two heavy grocery bags, the truck pulls up beside the crosswalk and PARKS
  // on "parked" (dip + bounce), the music cuts: the settle on the wide from the north-walk corner (the kids in the foreground)
  const DADX = () => G(62, -0.6), KIDS5 = () => [G(62.75, -5.35), G(64.25, -5.05)];   // hunt: 1.5 m apart (0.9 hid Mia behind Daniel in every lens from behind)
  const tPark18 = () => W(18, 'parked') + 0.1, tSnap19 = () => W(19, 'scoop') + 0.03, tSnap21 = () => W(21, 'scoop') + 0.03;
  const orangeU = t => clamp((t - (W(19, 'rolled') - 0.25)) / (tSnap19() - W(19, 'rolled') + 0.25));
  const ORA = () => [G(61.65, -0.3, 0.1), G(60.75, 0.3, 0.1)];   // out of Dad's bag, a metre toward the truck (beside him)
  const xStage = (t, o = {}) => { const pd = DADX(), kidsF = KIDS5(); const dry = face(pd, kidsF[0]);
    const D = o.D || parkAt(P5, t, tPark18()), gone = t >= tSnap21(); F.pose(D);   // the arm IK solves in the posed truck's frame
    const light = o.light !== undefined ? o.light : sweep(t, [[tPark18() + 0.45, at(P5, 1.5, 0, -3.0)], [W(19, 'rolled'), ORA()[1]], [W(19, 'settled'), pd.clone()]]);
    let sc = { arm: undefined, shadow: undefined };
    if (t < tSnap19() + 1.7) sc = holdSnap(scoopAt(t, ORA()[1].clone(), tSnap19(), { tUp: W(19, 'orange'), hover: 1.0 }), t, tSnap19(), ORA()[1].clone());
    else if (t > W(20, 'smiled')) sc = holdSnap(scoopAt(t, pd.clone().add(v3(0, 1.5, 0)), tSnap21(), { tUp: W(20, 'smiled') + 0.1, hover: 1.6 }), t, tSnap21(), pd.clone().add(v3(0, 1.5, 0)));
    const r = truck(P5, { ...D, light, arm: sc.arm, shadow: sc.shadow ? { ...sc.shadow, at: t < tSnap19() + 1.7 ? ORA()[1] : pd } : undefined });
    if (!gone) { const fc = t < W(20, 'looked') ? 'huge' : (t < W(20, 'smiled') ? 'sideR' : 'soft');
      const rb = SET.carryBags('dad', pd, dry, t, { shake: o.shake ?? sm(W(19, 'his') - 0.3, W(19, 'shook') + 0.3, t), drop: sm(W(21, 'dropped') - 0.1, W(21, 'dropped') + 0.12, t), face: fc }); rb.place(); }
    else { const ub = clamp((t - tSnap21()) / 0.35); SET.bag18[0].pose({ p: G(62.05, -0.55, 0.6 * (1 - ub * ub)), yaw: dry + 0.3, o1: 0, o2: 1 });   // hunt: it FALLS from under the shut scoop (it popped to the ground)
      SET.sprinkles(G(61.75, -0.3), tSnap21(), t, { r: 1.0, n: 70, from: r.head }); }
    if (t < tSnap19() && t > W(19, 'rolled') - 0.25) SET.orange18.roll(ORA()[0], ORA()[1], orangeU(t));
    if (t >= tSnap19()) SET.sprinkles(ORA()[1], tSnap19(), t, { r: 0.4, n: 30, from: r.head });
    if (o.kids !== false) { const fk = t < W(20, 'dad') ? 'sideL' : 'huge'; SET.freeze('dan', kidsF[0], face(kidsF[0], pd), t, { face: o.dface || fk }); SET.freeze('mia', kidsF[1], face(kidsF[1], pd), t, { face: o.mface || fk }); }
    return { pd, r }; };
  LN[18] = { look: 'fday', stage: (t) => xStage(t), subs: [
    // behind + above the kids on the north-walk corner (their backs in the foreground), Dad mid-road on the zebra, the truck pulling up
    sp('xwalk', 0, (A, t) => settle({ P: tw(60.2, 3.2, -10.8), L: tw(63.0, 1.0, 1.2) }, t, tPark18() + 0.3, v3(-0.5, 0, 0), 0.07, 1.3), { drift: 0 }),
  ] };
  // L19 low on the zebra stripes: an orange rolls out of the top of a bag, bump bump, toward the truck INTO the light: SCOOP
  // (crash); "The": the circle slides onto Dad and stays (settled); his arms tremble under the bags (growing) on "shook": push
  LN[19] = { look: 'fday', stage: (t) => xStage(t), subs: [
    // low on the stripes by the orange's stop point: it rolls in from Dad's bag, the scoop comes down on it (the frame holds 1.8 m above it)
    sp('orange', 0, (A) => { const o = ORA()[1]; return { P: o.clone().add(v3(-1.1, 0.9, -0.8)), L: o.clone().add(v3(0.25, 0.15, 0.15)) }; }, { drift: DD, beats: [B.crashIn('scoop', 0.86, { lead: -0.05, dur: 0.3 })] }),
    sp('dad', 'the', (A) => frOn(['dad'], face(DADX(), KIDS5()[0]), 25, 10, 0.5), { drift: D0, beats: [B.push('shook', 0.82, 1.0)] }),
  ] };
  // L20 over the kids' shoulders to Dad in the red: frozen on the walk, eyes only moving ("frozen"); "Dad": Dad's face (30 %),
  // his eyes slide to them on "looked", the small soft smile on "smiled", slow push
  LN[20] = { look: 'fday', stage: (t) => xStage(t), subs: [
    // over the kids' shoulders (high enough that Dad's head clears theirs, offset so neither kid covers him)
    sp('kids', 0, (A) => { const k = KIDS5(); const c = k[0].clone().lerp(k[1], 0.5); return { P: c.clone().add(v3(-2.7, 2.1, -2.2)), L: DADX().add(v3(0.15, 1.3, 0)) };   /* hunt: closer (Dad was 2 % of the frame), west of Daniel's shoulder (the gap lens had a walk lamp crossing the middle) */ }, { drift: DF }),
    sp('smile', 'dad', (A) => faceL('dad', 0.18, 10, 0.08, { drop: 0.12 }), { drift: DD, beats: [B.push('smiled', 0.85, 0.9)] }),
  ] };
  // L21 his arm drops on "dropped" (a bag slides down), the huge scoop shadow on him; SCOOP (crash); "Just": the high wide of the
  // empty crosswalk: one grocery bag standing on the stripes, a puddle of sprinkles, the truck parked beside; push down
  LN[21] = { look: 'fday', stage: (t) => xStage(t), subs: [
    // a FIXED frame on Dad's spot + the scoop over him (Dad is gone after the snap: never frame his box)
    sp('drop', 0, (A) => { const d = DADX(); return frOn([], face(d, KIDS5()[0]), 35, 14, 0.55, [d.clone().add(v3(-0.6, 0, -0.6)), d.clone().add(v3(0.6, 0, 0.6)), d.clone().add(v3(0, 3.6, 0))], ); }, { drift: DD, beats: [B.crashIn('scoop', 0.75, { lead: -0.05, dur: 0.3 })] }),
    sp('empty', 'just', (A) => ({ P: tw(65.8, 5.2, -2.6), L: tw(61.6, 0.2, -0.1) }), { drift: DS, beats: [B.push('sprinkles', 0.85, 1.0)] }),
  ] };
  // L22 the jingle comes back bright on "jingle" (cruel): eyes off, light off, the arm folded; the truck pulls away east on "drove";
  // Daniel and Mia alone on the kerb from behind, the bag and the sprinkles on the stripes, the lens rising slowly
  LN[22] = { look: 'fday', stage: (t) => { const tGo = W(22, 'drove') - 0.25; const D = t < tGo ? { ...P5, t } : { ...F.leave(P5, t, tGo, { acc: 2.6, v: 8 }), t };
    D.eyes = 1 - sm(W(22, 'jingle'), W(22, 'jingle') + 0.25, t); D.idle = 1; return xStage(t, { D, light: null, dface: 'scared', mface: 'tears' }); }, subs: [
    sp('alone', 0, (A, t) => { const P = tw(62.1, 2.3, -8.9), L = tw(62.5, 1.0, -1.2); P.y += 0.6 * sm(W(22, 'the'), W(23, 'so'), t); L.lerp(tw(68.5, 1.6, 2.0), 0.18 * sm(W(22, 'drove'), W(23, 'so'), t)); return { P, L }; }, { drift: DS }),
  ] };
  // L23 CHASE MONTAGE (the route STAGING 1): run + vault FENCE A on "Over" (Mia behind with the red wagon, the leftover bag in it);
  // "Through": the corner yard, through the sprinkler arcs; "Mia": a dolly with Mia dragging her wagon across the lawn
  const RUN_A = [G(68.8, -5.4), G(74.6, -5.4)], YARD = [G(75.3, -9.6), G(79.5, -12.5), G(86.5, -15.5)];
  LN[23] = { look: 'fday', stage: (t, tag) => {
    if (tag === 'vault') { const tv0 = W(23, 'over') - 0.35, tv1 = W(23, 'fences') + 0.45; const A = tw(74.6, 0, -5.4), Bp = tw(75.3, 0, -9.6); onG(A); onG(Bp);
      if (t < tv0) SET.chase('dan', RUN_A, 5.8 * (1 - (tv0 - t) / (tv0 - W(23, 'so'))), t);
      else { const FA = MAP.FenceA; SET.vault('dan', A, Bp, { p: FA.vault.clone(), top: SET.gy(FA.vault.x, FA.vault.z + 0.4) + FA.h }, clamp((t - tv0) / (tv1 - tv0)), t); }
      const s = 4.0 * clamp((t - W(23, 'so')) / (W(23, 'through') - W(23, 'so'))); const r = SET.pullWagon('mia', G(67.2 + s, -5.5), -PI / 2, s + 2, t, {});
      SET.wagon18.behind(r.hand, -PI / 2 + PI, { dist: s + 2, load: 'bag' }); return {}; }
    if (tag === 'yard') { const u = clamp((t - W(23, 'through') + 0.2) / (W(23, 'mia') - W(23, 'through') + 0.2));
      SET.chase('dan', YARD, 2.4 + 5.2 * u, t); const m = SET.pathAt(YARD, 0.6 + 4.6 * u); const r = SET.pullWagon('mia', m.p, m.ry, 0.6 + 4.6 * u, t, {}); SET.wagon18.behind(r.hand, m.ry + PI, { dist: 4.6 * u, load: 'bag' }); return {}; }
    const u = clamp((t - W(23, 'mia') + 0.1) / (W(24, 'every') - W(23, 'mia') + 0.1)); const m = SET.pathAt(YARD, 5.4 + 3.4 * u);
    const r = SET.pullWagon('mia', m.p, m.ry, 5.4 + 3.4 * u, t, {}); SET.wagon18.behind(r.hand, m.ry + PI, { dist: 3.4 * u + 5, load: 'bag' });
    SET.chase('dan', YARD, 7.4 + 3.4 * u, t); return { m }; }, subs: [
    // side-on along the walk, eye height: the run, the hop over FENCE A (the fence top in frame under him), Mia + the wagon behind
    sp('vault', 0, (A) => ({ P: tw(80.2, 1.8, -4.7), L: tw(74.4, 1.5, -7.3) }), { drift: DF }),
    sp('yard', 'through', (A) => ({ P: tw(84.6, 2.3, -9.0), L: tw(79.2, 0.9, -12.9) }), { drift: DS }),
    // a dolly alongside Mia (front 3/4, her side): she drags the wagon behind her, Daniel runs ahead
    sp('mia', 'mia', (A) => { const p = A.m.p, f = fwdRy(A.m.ry), sd = v3(-f.z, 0, f.x); return { P: p.clone().addScaledVector(sd, 4.4).addScaledVector(f, 1.4).add(v3(0, 1.7, 0)), L: p.clone().addScaledVector(f, 0.8).add(v3(0, 0.8, 0)) };   /* hunt: the far side (the -sd lens stood in the sprinkler's arcs); verify: aim 0.5 m back (f 1.3 -> 0.8): the wagon she drags was cut at the left edge on "wagon" */ }, { drift: DF }),
  ] };
  // L24 C1 on Maple Ave: the truck ahead PARKS on "stop" (dip + bounce), the cut: the settle from behind the running kids; they
  // freeze mid-sprint on "froze"; "Me": side-on wide of the frozen sprint: Daniel on ONE foot (the hopscotch callback), Mia mid-
  // stride with her TONGUE out; her wagon still rolling... it stops by itself just short of the red edge; push to Mia on "Mia's"
  const DANC = () => G(92.6, -14.4), MIAC = () => G(93.5, -12.8),   // Mia a stride behind him (south-east, deeper than him from the L25 lens): the scoop sniffs IN FRONT of him, clear of her
   tPark24 = () => W(24, 'stop'), tFrz24 = () => W(24, 'froze');
  const wagC = t => { const u = clamp((t - tFrz24()) / (W(24, 'out') + 0.1 - tFrz24())); return G(94.5, -15.3 - 1.7 * (1 - (1 - u) * (1 - u))); };
  const c1Light = t => sweep(t, [[tPark24() + 0.45, at(C1, -2.0, 0, -2.6)], [W(24, 'me'), G(94.0, -19.6)], [W(25, 'the'), G(93.6, -16.4)], [W(25, 'sniffed'), DANC()]], { off: W(25, 'music') - 0.1 });
  const c1Stage = (t, o = {}) => { const D = o.D || parkAt(C1, t, tPark24());
    const sc = o.arm || { arm: undefined, shadow: undefined };
    truck(C1, { ...D, light: o.light !== undefined ? o.light : c1Light(t), arm: sc.arm, shadow: sc.shadow ? { ...sc.shadow, at: DANC() } : undefined });
    const tf = tFrz24();
    if (t < tf) { const k = (tf - t) * 6.2; SET.run('dan', DANC().add(v3(0, 0, k)), 0, 9 + 6.2 * t, t, { face: 'brave' }); SET.pullWagon('mia', MIAC().add(v3(0, 0, k)), 0, 6.2 * t, t, {});
      const h = SET.hand('mia', 'ArmR'); SET.wagon18.behind(h, PI, { dist: 6.2 * t, load: 'bag' }); }
    else { // she lets go on the freeze: the wagon (right behind her, where it was at tf) rolls 0.35 m on its own and stops, the handle drooping
      SET.pullWagon('mia', MIAC(), 0, 6.2 * tf, tf, {}); SET.wagon18.behind(SET.hand('mia', 'ArmR'), PI, { dist: 6.2 * tf }); const p0 = SET.wagon18.ob.position.clone();
      const u = 1 - Math.pow(1 - clamp((t - tf) / 0.9), 2); SET.wagon18.pose({ p: onG(p0.clone().add(v3(0, 0, -0.35 * u))), yaw: PI, dist: 6.2 * tf + 0.35 * u, lift: 0.5 - 0.42 * u, load: 'bag' });
      SET.sprintFreeze('dan', DANC(), 0, t, { oneFoot: true, wob: 0.6, face: o.dface || 'huge' }); SET.sprintFreeze('mia', MIAC(), 0, t, { face: 'tongue' }); }
    return { D }; };
  LN[24] = { look: 'fday', stage: (t) => c1Stage(t), subs: [
    sp('park', 0, (A, t) => settle({ P: tw(89.8, 1.8, -7.6), L: tw(95.6, 1.9, -17.5) }, t, tPark24() + 0.3, v3(0, 0, -1.2), 0.07, 1.2), { drift: 0 }),
    // side-front from the west: both faces (Daniel on ONE foot, Mia's tongue out), the parked truck behind them, the wagon rolling to a stop
    // on "Mia's" the lens slides + pushes onto Mia (her tongue) instead of a centre dolly (that pushed Daniel's arm across the frame)
    sp('side', 'me', (A, t) => { const a = frOn(['dan', 'mia'], 0, 72, 6, 0.62), u = eio((t - W(24, "mia's") + 0.05) / 0.75);
      if (u > 0) { const hm = head('mia'); hm.y -= 0.1; const L = a.L.clone().lerp(hm, 0.3 * u), P = a.P.clone(); return { P, L };   /* hunt: a pan onto Mia, no push (any push swelled Daniel's arm across the frame) */ } return a; }, { drift: D0 }),
  ] };
  // L25 C1 (same stop): the scoop swings back and hovers, SNIFFING side to side inches from Daniel's glasses (one foot, big shadow
  // on his face); crash on "glasses"; "Music": the jingle, the scoop retracts, eyes off, the truck drives off north, they run again
  const tGo25 = () => W(25, 'we') - 0.1;
  LN[25] = { look: 'fday', stage: (t) => { const pd = DANC(); SET.sprintFreeze('dan', pd, 0, t, { oneFoot: true, wob: 0 }); const n = SET.nose('dan');
    const tgt = n.p.clone().addScaledVector(n.dir, 0.78).add(v3(0, 0.12, 0));
    const D = t < tGo25() ? { ...C1, t, idle: 1, eyes: 1 - sm(W(25, 'music'), W(25, 'music') + 0.25, t) } : { ...F.leave(C1, t, tGo25(), { acc: 2.4 }), t, eyes: 0 }; F.pose(D);
    const sc = F.scoop(t, { at: tgt.clone().add(v3(0, -0.05, 0)), tSnap: 999, tUp: W(25, 'the') - 0.9, hover: 0.05, miss: true, retract: W(25, 'music'), sniff: [W(25, 'sniffed') - 0.15, W(25, 'music')] });
    const out = c1Stage(t, { D, arm: sc, dface: 'huge' });
    if (t > W(25, 'ran') - 0.1) { const s = 5.8 * (t - W(25, 'ran') + 0.1); SET.run('dan', pd.clone().add(v3(0, 0, -s)), 0, 20 + s, t, { face: 'brave' }); SET.pullWagon('mia', MIAC().add(v3(0, 0, -s)), 0, s, t, {});
      const h = SET.hand('mia', 'ArmR'); SET.wagon18.behind(h, PI, { dist: 6.2 * tFrz24() + 0.35 + s, load: 'bag' }); }
    return { tgt }; }, subs: [
    // profile from the west: Daniel's glasses + the scoop head sniffing inches in front of them; on "music" the lens backs off
    sp('sniff', 0, (A, t) => { const h = DANC().add(v3(0, 1.75, 0)); const P = h.clone().add(v3(-2.7, -0.1, -1.25)), L = h.clone().add(v3(0.1, -0.1, -0.35));   /* hunt: low + north: the speaker horn off his head */ const u = eio((t - W(25, 'music')) / 1.0); P.add(v3(-1.2 * u, 0.4 * u, 0));
      const s = Math.max(0, 5.8 * (t - W(25, 'ran') + 0.1)); P.z -= 0.75 * s; L.z -= 0.85 * s; return { P, L }; },
      { drift: DD, beats: [B.crashIn('glasses', 0.8, { lead: -0.05, dur: 0.3 })] }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  const LINES = [13, 25], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    sub[i] = ln.subs.map(s => { if (s.cont) return { cont: true, tag: s.tag, beats: s.beats || [] }; const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  }
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, spec = ln.subs.find(q => q.tag === tag && !q.cont), SB = spec && sub[i].find(q => q.tag === spec.tag);
      // a continued segment (cont) or a tag of an earlier act2 line: stage + lens it with the line that owns it
      if (!spec) { for (let j = i - 1; j >= LINES[0]; j--) { const q = LN[j].subs.find(x => x.tag === tag && !x.cont); if (q) { own = LN[j]; spec = q; SB = sub[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs.find(q => !q.cont) || ln.subs[0]; SB = sub[i].find(q => q.tag === spec.tag); }
      const t = E.CUR.T ?? E.T;
      pre(t);
      const A = (ln.stage(t, spec.tag)) || {};   // the stage of THIS line (time-continuous), the lens of the owning sub-shot
      const { P, L } = spec.lens(A, t);
      { const gp = SET.gy(P.x, P.z); if (gp !== null && gp !== undefined && P.y < gp + 0.35) P.y = gp + 0.35; }
      look(own.lookOf ? own.lookOf(spec.tag) : own.look, L);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      { const C = E.camera.position, gy = SET.gy(C.x, C.z); if (gy !== null && gy !== undefined && C.y < gy + 0.35) { C.y = gy + 0.35; E.camera.updateMatrixWorld(true); } }
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','));
    };
  }
  return { lines: LINES, shots, sub };
}
