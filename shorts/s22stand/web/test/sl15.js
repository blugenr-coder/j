// docs/shotlist.md as runnable sub-shot lists (TEST=sl15): the #15 "Never Stop Running" cut, keyed on the USER'S recording
// (build/timing.json, 42 lines, 141.13 s). Camera AND a minimal staging per line on the real world (m15/world15 + road15),
// convoy (m15/convoy15), cloud (m15/cloud15: wall, murk, snow, puffs, the dark shape, the sky turn) and cast (cast15.js), so
// every shot's framing, light and blocking can be judged on a still. The act authors copy SUB[i] + the lens / staging of each
// shot into act1.js (lines 0-13), act2.js (14-27), act3.js (28-41); docs/STAGING.md is the pose authority, docs/shotlist.md
// says where this file differs.
// Lenses are RE-SOLVED EVERY FRAME (the town moves): each sub-shot has a lens fn (A, t) -> { P, L } on the staged anchors A;
// the result is written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins, pushes, orbits) and drift
// ride on top of a tracking camera.
// Run: TEST=sl15 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960        (one still per LINE)
//      one still per SHOT: node /tmp/claude-0/s/949951425115/scratchpad/s15run/shotlist/shots15.js (OUT=<dir> SEGS=1,5 FRAC=0.5)
import * as MO from '../story/m15/motion15.js';
import { buildWorld15 } from '../story/m15/world15.js';
import { buildCloud, buildMurk, buildSnow, buildPuffs, puffEmitters, makeShape, skyTurn, skyTurnReset, skyK } from '../story/m15/cloud15.js';
import { buildConvoy } from '../story/m15/convoy15.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const XTRA = ['ho_tophat', 't14_town_handlantern'];
const LOADED = {};
await Promise.all(XTRA.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(`../assets/${n}.glb`); } catch (e) { console.warn('sl15: no ' + n); } }));

export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, world, scene, camera, B, clamp } = E;
  Object.assign(E.G, LOADED);
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the world (stub hidden)
  const chars = new Set(Object.values(CH).map(c => c.g));
  for (const c of world.children) if (!chars.has(c)) c.visible = false;
  const ST = {}, MOT = MO.makeMotion(E.TIMING), K = MOT.K;
  const Wd = buildWorld15(E, ST, MOT), CL = buildCloud(E, ST), MU = buildMurk(E, ST), SN = buildSnow(E, ST), PU = buildPuffs(E, ST), SHP = makeShape(E);
  const CV = buildConvoy(E, ST, MOT), EM = puffEmitters(CV, MOT);
  const hat = E.G.ho_tophat ? E.place('ho_tophat', v3(0, 0, 0), 0, 1, null, { shadow: true }) : null;
  const lamp = E.G.t14_town_handlantern ? E.place('t14_town_handlantern', v3(0, 0, 0), 0, 1, null, { shadow: false }) : null;
  // ------------------------------------------------------------------------------------------------ skies + looks (cloud15t's, + the flashbacks)
  E.SKIES.dust15 = E.paintSky({ seed: 71, sunAt: v3(28, 34, -40), below: '#c89478', haze: 'rgba(236,170,128,0.9)',
    grad: [[0, '#9c7a78'], [0.45, '#c89a88'], [0.8, '#e6b49a'], [0.93, '#f2c4a4'], [1, '#f4c8a6']],
    glow: [[600, 'rgba(255,196,150,0.45)'], [180, 'rgba(255,226,190,0.6)'], [40, 'rgba(255,246,228,0.95)']],
    clouds: { n: 18, shade: 'rgba(170,120,110,0.6)', body: 'rgba(240,200,180,0.55)', rim: 'rgba(255,220,190,0.6)' }, hills: [['rgba(150,120,110,0.0)', 1, 64, 1]] });
  E.SKIES.blue15 = E.paintSky({ seed: 73, sunAt: v3(28, 34, -40), below: '#cfe0e8', haze: 'rgba(220,236,246,0.85)',
    grad: [[0, '#2a64c4'], [0.5, '#4a8edc'], [0.82, '#7cb4ea'], [0.94, '#b4d6f0'], [1, '#d6e8f4']],
    glow: [[520, 'rgba(255,240,210,0.35)'], [140, 'rgba(255,248,230,0.6)'], [36, 'rgba(255,255,250,1)']],
    clouds: { n: 26, shade: 'rgba(160,176,200,0.9)', body: 'rgba(255,255,255,0.97)', rim: 'rgba(255,246,226,1)' }, hills: [['rgba(150,150,150,0.0)', 1, 64, 1]] });
  E.SKIES.murk15 = E.paintSky({ seed: 75, below: '#6a2418', haze: 'rgba(150,56,40,1)', grad: [[0, '#a2483a'], [0.6, '#8e3628'], [1, '#7e2e22']], hills: [['rgba(0,0,0,0)', 1, 64, 1]] });
  E.SKIES.storm15 = E.paintSky({ seed: 77, sunAt: v3(28, 34, -40), below: '#8a929c', haze: 'rgba(170,180,192,0.9)',
    grad: [[0, '#4a525e'], [0.5, '#6a7380'], [0.85, '#9aa2ac'], [1, '#b4bac2']],
    clouds: { n: 30, shade: 'rgba(60,66,78,0.95)', body: 'rgba(120,128,140,0.9)', rim: 'rgba(170,176,186,0.8)' }, hills: [['rgba(0,0,0,0)', 1, 64, 1]] });
  const day = E.LOOKS.rday;
  E.LOOKS.d15day = { ...day, sky: 'dust15', fog: [0xd8a68a, 60, 520], sun: [0xffdcc0, 2.9, v3(0.35, 0.7, -1)], hemi: [0xf4d4c4, 0x8a6a58, 1.05], exp: 1.0 };
  E.LOOKS.d15night = { ...E.LOOKS.rnight, exp: 1.75 };
  E.LOOKS.d15cloud = { ...E.LOOKS.rcloud, sky: 'murk15', fog: [0x7c2a20, 3, 40], sun: [0xff8a68, 1.4, v3(0.1, 1, -0.3)], hemi: [0xff9a80, 0x5a2018, 1.25], exp: 1.15,
    env: [0xd08070, 0x9a4436, 0x3a1612, 0.7] };
  E.LOOKS.d15blue = { ...E.LOOKS.rblue, sky: 'blue15', fog: [0xd6e2ea, 90, 600], sun: [0xfff4e4, 2.9, v3(0.35, 0.7, -1)] };
  // flashbacks: last year (lines 9-10, warm + desaturated) / "Grandma's grandma" (7) and the real storm long ago (37, grey-blue)
  E.LOOKS.d15flash = { ...E.LOOKS.d15day, sat: 0.5, con: 1.03, bri: 1.06, exp: 1.04, fog: [0xd2b294, 60, 460] };
  E.LOOKS.d15storm = { ...E.LOOKS.d15day, sky: 'storm15', sat: 0.4, exp: 1.6, fog: [0x9aa2ac, 50, 420], sun: [0xdfe6f0, 2.2, v3(0.35, 0.7, -1)], hemi: [0xc8d2e0, 0x6a6e74, 1.15], env: [0xc0ccdc, 0xa4acb8, 0x5a5e64, 0.55] };
  E.LOOKS.d15sepia = { ...E.LOOKS.d15day, sat: 0.18, con: 1.05, bri: 1.08, exp: 1.08, fog: [0xc8b090, 50, 380] };
  E.LOOKS.d15hill = { ...E.LOOKS.d15day, exp: 1.14, hemi: [0xf4d4c4, 0x9a7a66, 1.2] };   // the bare hillside (lines 14-16: the grass reads darker)
  const MINE = ['d15hill', 'd15day', 'd15night', 'd15cloud', 'd15blue', 'd15flash', 'd15storm', 'd15sepia'];
  for (const n of MINE) { const L = E.LOOKS[n]; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); }
  const sky = scene.children.find(n => n.isMesh && n.geometry && n.geometry.type === 'SphereGeometry' && n.material && n.material.side === THREE.BackSide);
  const prev = scene.onBeforeRender; scene.onBeforeRender = (...a) => { if (prev) prev(...a); if (sky) { sky.position.copy(camera.position); sky.updateMatrixWorld(true); } };
  SET.desatWorld && SET.desatWorld();
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl15: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const UP = v3(0, 1, 0);
  const R = (s, x = 0, y = 0) => { const r = MO.roadAt(s, x); return v3(r.x, r.y + y, r.z); };
  const RY = s => MO.roadAt(s, 0).ry + PI;          // R6 ry facing up the road (the town's travel)
  const RYd = s => MO.roadAt(s, 0).ry;              // facing down the road (toward the cloud)
  const TAN = s => { const r = MO.roadAt(s, 0); return v3(r.tx, 0, r.tz); };
  const RT = s => { const r = MO.roadAt(s, 0); return v3(r.rx, 0, r.rz); };
  const gy = (x, z) => MO.ground(x, z);
  const hinfo = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(ch.P.HeadMesh); return { p: b.getCenter(v3()), h: b.max.y - b.min.y }; };
  const head = id => hinfo(id).p;
  const fwd = id => v3(0, 0, -1).applyQuaternion(CH[id].g.quaternion).setY(0).normalize();
  // a lens on a face: the head fills `fr` of the frame height (fov 85: frame height = 1.833 d), from azimuth az (deg, 0 = in front,
  // + = toward the character's LEFT), raised el (fraction of d); L below the head so the eyes sit near 38 % from the top
  const faceL = (id, fr, az = 30, el = 0.05, o = {}) => { const { p, h } = hinfo(id), d = (o.hh ?? h) / (fr * 1.833 * 1.7);
    const dir = fwd(id).applyAxisAngle(UP, az * PI / 180), P = p.clone().addScaledVector(dir, d); P.y += el * d;
    const L = (o.at ? o.at.clone() : p.clone()); L.y -= (o.drop ?? 0.22) * d * (1 + el * 0.5); return { P, L }; };
  // a two-shot: both heads, the lens on the bisector side az of the pair, distance from the separation
  const pairL = (a, b, az = 0, k = 1.25, el = 0.1, o = {}) => { const pa = head(a), pb = head(b), m = pa.clone().lerp(pb, o.w ?? 0.5), sep = Math.max(0.9, pa.distanceTo(pb));
    const n = pb.clone().sub(pa).setY(0).normalize(), side = v3(-n.z, 0, n.x); if (o.flip) side.negate();
    const dir = side.applyAxisAngle(UP, az * PI / 180), d = sep * k + (o.add ?? 1.2), P = m.clone().addScaledVector(dir, d); P.y += el * d;
    const L = m.clone(); L.y -= 0.2 * d; return { P, L }; };
  // a lens in the road frame at s: from the subject point Q, P = Q + a TAN + b RT + c UP, L = Q + la TAN + lb RT + lc UP
  const rel = (Q, s, a, b, c, la = 0, lb = 0, lc = 0) => ({ P: Q.clone().addScaledVector(TAN(s), a).addScaledVector(RT(s), b).add(v3(0, c, 0)), L: Q.clone().addScaledVector(TAN(s), la).addScaledVector(RT(s), lb).add(v3(0, lc, 0)) });
  const tiltUp = (o, k, L2) => { o.L.lerp(L2, k); return o; };
  // drift presets (sl12 / sl14): D0 near L, DF far L, DD slow inserts + faces
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  // ------------------------------------------------------------------------------------------------ the named cast's paths (pure in t)
  const sT = t => MOT.sTown(t), sC = t => MOT.sCloud(t);
  const DAN = { o: -9.5, x: -10.2 };                 // Daniel's running slot (left verge beside A2's front): lines 0-5
  const sTrip = sT(K.trip) - 20;                      // Daniel + Mia beside A3's front on the left road edge, the rock at his foot
  Wd.placeRock(sTrip + 0.45, -9.4);
  const PIG = t => t < K.trip ? sT(t) - 20 : sTrip;   // the piggyback slot (lines 13-14), stays where he fell
  const sFall = sTrip + 0.8;                          // where Daniel lies / kneels / stands (lines 14-18)
  const sMiaLand = sTrip - 2.8, sMiaEnd = t => sC(K.rollEnd) + 13;   // Mia: lands 2.8 back, rolls into the base dust
  const miaRoll = t => { const k = sm(K.land, K.rollEnd, t) * 0.4 + 0.6 * clamp((t - K.land) / (K.rollEnd - K.land)); return lerp(sMiaLand, sMiaEnd(t), clamp(k)); };
  const sRunIn = t => sFall - 8 * Math.max(0, t - K.runIn);   // line 19: Daniel runs down into the dust
  const sIn = sC(K.inside) - 6;                       // INSIDE (lines 20-29): a fixed spot deep in the dust (the town + the wall moved on)
  const sGpa = t => t < K.grandpa ? lerp(sIn - 14, sIn - 2.2, sm(K.shape - 1.2, K.grandpa, t)) : t < TM[26].start - 0.2 ? sIn - 2.2 : sIn - 1.35;
  const sOut0 = sC(K.out) + 17, LAD = () => { const h = Wd.houses.find(q => q.id === 'A3'); h.g.updateMatrixWorld(true); return { foot: h.g.localToWorld(h.lad.foot.clone()), top: h.g.localToWorld(h.lad.top.clone()) }; };
  const sTail = t => sT(t) - 36;                      // the town's tail after the stop: Dad + Daniel walk back here (lines 35-40)
  // the baker pushes his bread cart (both hands on the push handles) unless a shot stages him
  const bakerPush = t => { const hs = Wd.cart.handles(t); const g = hs[0].clone().lerp(hs[1], 0.5), F = Wd.frameAt(Wd.cart.s, Wd.CART15.x, 1.3, 1.06);
    if (SET.pushBar) SET.pushBar('baker', g, F.Z.clone(), t, { dist: Wd.cart.s, still: MOT.vTown(t) < 0.05, axis: F.X.clone().negate(), spread: 1.2 / (CH.baker.sc / 0.407), face: 'worried', lean: 0.3 }); };
  // the crowd for this frame. o: { skip: [], noBack, scream: o-threshold, hide, settled }
  const NAMED = ['dan', 'mia', 'gpa', 'baker', 'mom'];
  const town = (t, o = {}) => {
    const R0 = CV.runners.map(q => [q.back, q.face]);
    if (o.noBack) for (const q of CV.runners) q.back = false;
    if (o.scream !== undefined) for (const q of CV.runners) if (q.o < o.scream) { q.back = true; q.face = 'scream'; }
    if (o.allBack) for (const q of CV.runners) q.back = true;
    CV.update(t, { cam: R(sT(t) + 900, 0, 0), skip: [...NAMED, ...(o.skip || [])], hideCrowd: !!o.hide, settled: o.settled ? 1 : 0, rock: o.rock });
    CV.runners.forEach((q, k) => { q.back = R0[k][0]; q.face = R0[k][1]; });
    if (!o.hide && !o.settled && !o.noBaker) bakerPush(t);
  };
  // declutter: every extra within r of the lens, or standing in the sight line between the lens and L (closer than L by 1 u, within
  // 0.75 u of the line), or within `keep` r of a named spot, is hidden
  const declutter = (P, L, spots = [], o = {}) => { const dL = P.distanceTo(L), ab = L.clone().sub(P).normalize();
    for (const ch of Object.values(CH)) { if (!ch.g.visible || NAMED.includes(ch.id) || ch.id === 'dad' || (o.keep || []).includes(ch.id)) continue; const c = ch.g.position.clone(); c.y += 1.2;
      const along = c.clone().sub(P).dot(ab), perp = c.clone().sub(P).addScaledVector(ab, -along).length();
      if (Math.hypot(c.x - P.x, c.z - P.z) < (o.r ?? 2.6) || (along > 0 && along < dL - 1.0 && perp < (o.w ?? 0.8))) { ch.g.visible = false; continue; }
      for (const [q, r] of spots) if (Math.hypot(c.x - q.x, c.z - q.z) < r) { ch.g.visible = false; break; } } };
  const dadGrip = t => { const F = CV.houseFrame('A1', t), back = MO.HOUSE.L / 2 + MO.HOUSE.dadBar; return { F, bar: F.pos.clone().addScaledVector(F.Z, -back).addScaledVector(F.Y, 1.32) }; };
  const dadPush = (t, o = {}) => { const { F, bar } = dadGrip(t); return SET.pushBar('dad', bar, F.Z.clone(), t, { dist: sT(t), still: o.still ?? MOT.vTown(t) < 0.05, axis: F.X.clone().negate(), spread: 1.18 / (CH.dad.sc / 0.407), face: o.face ?? 'worried', strain: o.strain }); };
  // ------------------------------------------------------------------------------------------------ the shot table
  // LN[i] = { look, cloud (1 wall / 0 none / 'in' inside), night, town: opts | false, stage(t, tag) -> anchors, subs: [spec] }
  // spec: { tag, at, lens(A, t) -> { P, L }, drift, ease, beats, push, minY }
  const LN = {}, LOGH = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const run = (id, s, x, t, o = {}) => SET.run(id, R(s, x), RY(s), s, t, o);

  // ============================================================================================ ACT 1 (lines 0-13)
  // L0 HOOK: Daniel running at the front-left verge toward a low lens, the town (wheeled houses, pushers) pouring after him, the
  // wall towering behind; CRASH "running" onto his face (red lenses); "Even" a low side lens on A2's turning front wheel
  const danRun = t => { const s = sT(t) + DAN.o; return run('dan', s, DAN.x, t, { face: 'scared', back: 0 }) && s; };
  LN[0] = { look: 'd15day', cloud: 1, stage: (t, tag) => { const s = danRun(t); return { s }; }, subs: [
    sp('hook', 0, (A, t) => rel(head('dan'), A.s, 3.6, -0.3, -0.35, -4, -0.5, -0.9),
      { beats: [B.crashIn('running', 0.52, { lead: -0.1, dur: 0.55 })], drift: D0 }),
    sp('wheel', 'even', (A, t) => { const F = CV.houseFrame('A1', t), w = F.pos.clone().addScaledVector(F.Z, 2.55).addScaledVector(F.X, MO.HOUSE.W / 2 + 0.42); w.y += 1.2;
      return { P: w.clone().addScaledVector(F.X, 3.6).addScaledVector(F.Z, 2.0).add(v3(0, -0.6, 0)), L: w.clone().addScaledVector(F.Z, -0.8).add(v3(0, 0.4, 0)) }; }, { beats: [B.push('wheels', 0.8, 0.6)] }),
  ] };
  // L1 the three gags: an eater (+ a sleeper beside him), a man carrying his sleeping kid, the pushers at A2's bar
  LN[1] = { look: 'd15day', cloud: 1, stage: (t, tag) => { const s = sT(t) + 3.5;
    SET.eatRun('v3', R(s, 10.4), RY(s), s, t, { face: 'happy' }); SET.run('v7', R(s - 1.4, 12.0), RY(s), s - 1.4, t, { sleep: 1 });
    const s2 = sT(t) - 6.5; SET.carrySleep('v12', 'v28', R(s2, 10.6), RY(s2), s2, t, {}); danRun(t);
    return { s, s2 }; }, skip: ['v3', 'v7', 'v12', 'v28'], keep: ['v3', 'v7', 'v12', 'v28'], subs: [
    sp('eat', 'we', (A, t) => faceL('v3', 0.15, -28, 0.02, { at: head('v3').lerp(head('v7'), 0.3) })),
    sp('sleep', 'we#1', (A, t) => faceL('v12', 0.13, -30, 0.05)),
    sp('push', 'the', (A, t) => ({ P: R(sT(t) - 20.6, -9.9, 1.9), L: R(sT(t) - 18.2, -4.6, 1.6) }), { beats: [B.push('houses', 0.85, 0.6)] }),
  ] };
  // L2 the reveal of the wall: from ahead of the town looking back over it, tilt up on "big as the sky"; CRASH "monster" into the folds
  LN[2] = { look: 'd15day', cloud: 1, stage: (t) => ({ s: sT(t) }), subs: [
    sp('cloud', 'because', (A, t) => tiltUp({ P: R(A.s + 14, -10.5, 3.0), L: R(A.s - 20, 0, 6) }, sm(W(2, 'big') - 0.1, W(2, 'sky') + 0.4, t), R(A.s - 60, 0, 120)), { drift: DF }),
    sp('monster', 'and', (A, t) => ({ P: R(A.s - 27, 12.5, 1.7), L: R(sC(t) + 6, -1, 9) }), { drift: DF, beats: [B.crashIn('monster', 0.72, { lead: -0.08, dur: 0.5 })] }),
  ] };
  // L3 the dark shape at the edge of the base dust (Grandpa in black, cloak, swirl; > 18 u away: no face), then the crowd's spurt
  LN[3] = { look: 'd15day', cloud: 1, stage: (t, tag) => { if (tag === 'shape') { const g = R(sC(t) + 18, -2, 0), g2 = R(sC(t) + 19, -2, 0); SET.limp('gpa', g, RY(sC(t) + 18), sC(t) + 18, t, {});
      SET.darkShape && SET.darkShape('gpa', 1); }
    danRun(t); return { s: sT(t) }; }, town: { allBack: 1 }, subs: [
    sp('shape', 'sometimes', (A, t) => ({ P: R(sT(t) - 40, 13, 2.2), L: R(sC(t) + 18.5, -2, 1.5) }), { drift: DF, push: 0.12, shape: 'gpa' }),
    sp('faster', 'then', (A, t) => ({ P: R(A.s + 2, 12.8, 1.7), L: R(A.s - 8, 6, 2.0) }), { beats: [B.push('faster', 0.8, 0.5)] }),
  ] };
  // L4 the rule: high wide from above-front over the whole town, push in; "If you stop": a top hat dropped on the road, the base
  // dust rolling over it (tail runners leaping past)
  const hatS = t => sT(W(4, 'if')) - 41;
  LN[4] = { look: 'd15day', cloud: 1, stage: (t, tag) => { if (hat) { const r = MO.roadAt(hatS(t), 0.3); hat.visible = true; hat.position.set(r.x, MO.ground(r.x, r.z) + 0.02, r.z); hat.rotation.set(0.0, 0.7, 1.45); if (!LOGH.h) { LOGH.h = 1; hat.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(hat); console.warn('SL15 HAT', bb.min.toArray().map(x => x.toFixed(2)), bb.max.toArray().map(x => x.toFixed(2)), hat.parent && hat.parent.name); } }
    danRun(t); return { s: sT(t) }; }, subs: [
    sp('rule', 'the', (A, t) => ({ P: R(A.s + 20, -14, 16), L: R(A.s - 12, 1, 0) }), { drift: DF, beats: [B.push('never#1', 0.85, 1.2)] }),
    sp('hat', 'if', (A, t) => { const h = R(hatS(t), 0.3, 0.3); return rel(h, hatS(t), -2.4, 1.0, 0.75, 4, -0.3, 0.7); }, { drift: DD }),
  ] };
  // L5 Daniel close, running (3/4 front, chest up), the red lenses; push on "red"
  LN[5] = { look: 'd15day', cloud: 1, stage: (t) => ({ s: danRun(t) }), subs: [
    sp('dan', "i'm", (A, t) => faceL('dan', 0.2, 32, 0.0), { beats: [B.push('red', 0.75, 0.6)], drift: DD }),
  ] };
  // NIGHT (6-7): Mia runs beside Dad at A1's long bar, looking up at him; Dad answers without looking down
  const miaDad = (t, o = {}) => { const { F, bar } = dadGrip(t); const p = bar.clone().addScaledVector(F.Z, -0.9).addScaledVector(F.X, 1.55); p.y = gy(p.x, p.z); const s = sT(t) - 7.0;
    SET.run('mia', p, RY(s), s, t, { face: o.face ?? 'worried', headX: -0.35, headY: -0.5, lean: 0.08 }); return { s, F }; };
  LN[6] = { look: 'd15night', cloud: 1, night: 1, stage: (t) => { dadPush(t, { face: 'worried' }); return miaDad(t); }, skip: ['dad'], subs: [
    sp('mia', 'my', (A, t) => { const m = head('mia').lerp(head('dad'), 0.5); return { P: m.clone().addScaledVector(A.F.Z, 2.6).addScaledVector(A.F.X, 2.2).add(v3(0, -0.1, 0)), L: m.clone().add(v3(0, -0.55, 0)) }; }),
    sp('why', 'why', (A, t) => faceL('mia', 0.17, 35, -0.05), { drift: DD }),
  ] };
  LN[7] = { look: 'd15night', cloud: 1, night: 1, stage: (t, tag) => { if (tag === 'gg') return { s: sT(t - 40), flash: 1 };
    dadPush(t, { face: 'sad' }); SET.rasp && 0; return miaDad(t); }, skip: ['dad'], lookOf: tag => tag === 'gg' ? 'd15sepia' : 'd15night', subs: [
    sp('dad', 'dad', (A, t) => faceL('dad', 0.2, 40, 0.05), { drift: DD }),
    sp('gg', "grandma's", (A, t) => ({ P: R(A.s + 3, 13.5, 3.2), L: R(A.s - 7, 2, 1.8) }), { drift: DF, tshift: -40 }),
    sp('dad2', 'so', (A, t) => faceL('dad', 0.24, -38, 0.08), { beats: [B.push('rule', 0.85, 0.6)], drift: DD }),
  ] };
  // L8 day: the whole convoy from the side, Dad alone at the front; "He has never stopped": low at Dad's driving boots
  LN[8] = { look: 'd15day', cloud: 1, stage: (t) => { danRun(t); return { s: sT(t) }; }, subs: [
    sp('side', 'dad', (A, t) => ({ P: R(A.s - 2, -24, 6), L: R(A.s - 6, -2, 2.4) }), { drift: DF, beats: [B.push('first', 0.85, 1.0)] }),
    sp('boots', 'he', (A, t) => { const { F } = dadGrip(t), f = CH.dad.g.position.clone(); f.y = gy(f.x, f.z);
      return { P: f.clone().addScaledVector(F.Z, 1.3).addScaledVector(F.X, 2.3).add(v3(0, 0.3, 0)), L: f.clone().addScaledVector(F.Z, 0.1).add(v3(0, 0.9, 0)) }; }, { drift: DD }),
  ] };
  // FLASHBACK (9-10, last year, warm desaturated): Grandpa (face SEEN: he is known; the reveal is that he is the shape) running
  // with his stick at the tail, the knee gives, he limps, the town pulls away, the base dust swallows him
  const FB = 30;   // the flashback town = the motion 30 s earlier (the flat first rise)
  const gpaFB = t => { const tf = t - FB, k = sm(W(9, 'gave'), W(9, 'behind') + 0.6, t);
    const s = sT(tf) - 33 - 9 * sm(W(9, 'he'), W(9, 'him'), t) - 3 * k; return { s, tf, k }; };
  LN[9] = { look: 'd15flash', cloud: 1, tshift: -FB, stage: (t, tag) => { const G = gpaFB(t);
    if (G.k < 0.25) SET.run('gpa', R(G.s, -1.2), RY(G.s), G.s, G.tf, { face: 'tired', amp: 0.7 });
    else SET.limp('gpa', R(G.s, -1.2), RY(G.s), G.s, G.tf, { face: t > W(9, 'he') ? 'scared' : 'tired' });
    return { s: G.s, tf: G.tf }; }, subs: [
    sp('knee', 'last', (A, t) => faceL('gpa', 0.17, 38, -0.05), { drift: DD }),
    sp('behind', 'he', (A, t) => ({ P: R(A.s + 3.4, -4.6, 1.5), L: R(A.s - 0.3, -1.2, 1.2) }), { drift: DF }),
    sp('swallow', 'the', (A, t) => ({ P: R(A.s + 7, -6, 2.6), L: R(A.s - 1.5, -1.2, 1.2) }), { drift: DF, push: 0.1 }),
  ] };
  // L10 flashback: running side by side on the left verge (last year, the town around them), Grandpa teaches Daniel the whistle
  // (two short, one long: 3 cuts). whistleRun: the run cycle + the right hand's fingertips at the lips, cheeks puffed
  const whistleRun = (id, s, x, t, blow, o = {}) => { const ch = SET.run(id, R(s, x), RY(s), s, t, { amp: 0.7, lean: 0.06, face: o.face, headY: o.headY });
    if (blow) { ch.g.updateMatrixWorld(true); SET.reach(id, 'ArmR', ch.P.HeadMesh.localToWorld(v3(0.62, -0.42, -0.66))); ch.setFace('f_puff'); } return ch; };
  LN[10] = { look: 'd15flash', cloud: 1, tshift: -FB, stage: (t, tag) => { const tf = t - FB, s = sT(tf) - 10.5, cp = tag === 'copy';
    whistleRun('gpa', s, -10.0, tf, !cp, { face: cp ? 'happy' : undefined, headY: cp ? 0.5 : 0 });
    whistleRun('dan', s - 0.2, -11.4, tf + 0.3, cp, { face: cp ? undefined : 'happy', headY: cp ? 0 : -0.6 });
    return { s, tf }; }, subs: [
    sp('teach', "grandpa's", (A, t) => rel(head('gpa').lerp(head('dan'), 0.5), A.s, 3.6, 0.6, 0.0, 0, 0, -0.6), { drift: DD }),
    sp('two', 'two', (A, t) => faceL('gpa', 0.22, 25, 0.02), { drift: DD, beats: [B.push('one', 0.88, 0.4)] }),
    sp('copy', 'if', (A, t) => faceL('dan', 0.18, 35, 0.04), { drift: DD }),
  ] };
  // L11 present: Dad's tired face at the bar, a slow push
  LN[11] = { look: 'd15day', cloud: 1, stage: (t) => { dadPush(t, { face: 'sad' }); danRun(t); return { s: sT(t) }; }, skip: ['dad'], subs: [
    sp('dad', 'dad', (A, t) => faceL('dad', 0.24, 34, 0.04), { drift: DD, beats: [B.push('since', 0.85, 0.8)] }),
  ] };
  // L12 NIGHT: the baker at the very back of the town throws a loaf from his cart into the red-black wall (his lantern on it)
  const THROW = 1.7;
  const bakerThrow = t => { const F = Wd.frameAt(Wd.cart.s, Wd.CART15.x, 1.3, 1.06); Wd.update(t); const back = Wd.cart.g.localToWorld(v3(0.0, 0, -3.3)); back.y = gy(back.x, back.z);
    const ry = RYd(Wd.cart.s), ph = ((t - 44.0) % THROW) / THROW, t0 = t - ph * THROW;
    const rel = SET.throwBread('baker', back, ry, 0.55, t0 + 0.55 * THROW, { face: 'worried' }), dt = (ph - 0.55) * THROW;
    SET.throwBread('baker', back, ry, ph, t, { face: 'worried' });
    if (dt > 0 && rel) SET.flyingLoaf(rel.release, rel.vel, dt); if (dt > -0.6 && rel) SET.flyingLoaf(rel.release, rel.vel, dt + THROW);
    if (lamp) { const lp = Wd.cart.g.localToWorld(v3(0.7, 1.75, -2.2)); lamp.visible = true; lamp.position.copy(lp); }
    return { p: back, ry }; };
  LN[12] = { look: 'd15night', cloud: 1, night: 1, stage: (t) => { const b = bakerThrow(t); danRun(t); return { s: sT(t), b }; }, town: { noBaker: 1 }, subs: [
    sp('throw', 'every', (A, t) => rel(A.b.p, Wd.cart.s, 2.0, 2.4, 2.2, -4, -0.6, 1.8), { drift: DF }),
    sp('baker', 'to', (A, t) => faceL('baker', 0.2, 35, 0.05), { drift: DD }),
  ] };
  // L13 the steepest hill from the side (the slope reads), then Daniel + Mia piggyback 3/4 front
  LN[13] = { look: 'd15day', cloud: 1, stage: (t, tag) => { const s = PIG(t); SET.piggyRun('dan', 'mia', R(s, -9.4), RY(s), s, t, { face: 'tired', riderFace: 'happy' }); return { s }; }, subs: [
    sp('hill', 'then', (A, t) => ({ P: R(sT(t) - 12, -34, 8), L: R(sT(t) - 8, 0, 5) }), { drift: DF }),
    sp('piggy', 'mia', (A, t) => faceL('dan', 0.15, -55, 0.15, { at: head('dan').lerp(head('mia'), 0.5) }), { drift: DD }),
  ] };

  // ============================================================================================ ACT 2 (lines 14-27)
  // L14 the foot hits the rock (low insert), Mia flies off his back (side)
  const tripStage = t => { const ry = RY(sTrip);
    if (t < K.fly) SET.piggyRun('dan', 'mia', R(PIG(t), -9.4), ry, PIG(t), t, { face: t < K.trip ? 'tired' : 'shock', riderFace: t < K.trip ? 'happy' : 'terror' });
    else { SET.trip('dan', R(sTrip, -9.4), ry, t - K.trip, t, { dist: sTrip });
      if (t < K.land) { const k = (t - K.fly) / (K.land - K.fly), c = R(lerp(sTrip - 0.2, sMiaLand, k), lerp(-9.4, -10.4, k), 1.6 + 1.6 * Math.sin(PI * k) - 0.8 * k); SET.flyOff('mia', c, t, { ry: RYd(sTrip) }); }
      else { const s = miaRoll(t), d = TAN(s).negate(); SET.rollDown('mia', R(s, -10.4, 0.45), d, (sMiaLand - s) / 0.45, t, {}); } } };
  LN[14] = { look: 'd15hill', cloud: 1, stage: (t) => { tripStage(t); return { s: sTrip }; }, subs: [
    sp('foot', 'my', (A, t) => ({ P: R(sTrip + 0.3, -12.0, 0.4), L: R(sTrip + 0.3, -9.4, 0.35) }), { drift: DD }),
    sp('fly', 'mia', (A, t) => ({ P: R(sTrip - 1.0, -12.6, 1.8), L: R(sTrip - 1.2, -9.8, 1.6) }), { drift: D0 }),
  ] };
  // L15 Mia tumbles down the hill: high lens down the slope, then the base dust closes over her
  LN[15] = { look: 'd15day', cloud: 1, stage: (t) => { tripStage(t); return { s: miaRoll(t) }; }, subs: [
    sp('roll', 'she', (A, t) => ({ P: R(A.s + 5.5, -12.5, 2.8), L: R(A.s, -10.4, 0.5) }), { drift: DF }),
    sp('into', 'right', (A, t) => ({ P: R(A.s + 5, -12.6, 1.3), L: R(A.s - 2, -10.4, 0.8) }), { drift: DF }),
  ] };
  // L16 "MIA!": Daniel on his knees facing down the hill, shouting: CRASH into his face
  const danKneel = (t, face = 'scream') => SET.kneel('dan', R(sFall, -9.4), RYd(sFall), 1, t, { face, arms: 'down' });
  LN[16] = { look: 'd15hill', cloud: 1, stage: (t) => { danKneel(t); return { s: sFall }; }, subs: [
    sp('mia', 'mia', (A, t) => faceL('dan', 0.13, 50, 0.38), { beats: [B.crashIn('mia', 0.6, { lead: -0.12, dur: 0.42 })], drift: DD, air: false }),
  ] };
  // L17 from behind Daniel: the town's backs crawling up the hill, nobody looks back; reverse: the wall coming down on him
  LN[17] = { look: 'd15day', cloud: 1, town: { noBack: 1 }, stage: (t, tag) => { E.S('dan', R(sFall, -9.4), RY(sFall), { t, face: 'tears', calm: true }); SET.groundFeet('dan'); return { s: sFall }; }, subs: [
    sp('backs', 'nobody', (A, t) => ({ P: R(sFall - 3.0, -10.6, 2.1), L: R(sFall + 8, -8.2, 2.3) }), { drift: D0 }),
    sp('wall', 'because', (A, t) => ({ P: R(sFall + 4.0, -10.8, 2.0), L: R(sFall - 12, -8.4, 5.0) }), { drift: DF }),
  ] };
  // L18 Daniel's face (thinking, brave), then he TURNS AROUND to the cloud: the lens swings round with him (orbit + crash)
  LN[18] = { look: 'd15day', cloud: 1, town: { noBack: 1 }, stage: (t) => { const k = sm(K.turn - 0.1, K.turn + 0.55, t), ry = lerp(RY(sFall), RY(sFall) + PI, k);
    E.S('dan', R(sFall, -9.4), ry, { t, face: k > 0.5 ? 'brave' : 'scared', calm: true }); SET.groundFeet('dan'); return { s: sFall }; }, subs: [
    sp('think', 'so', (A, t) => faceL('dan', 0.2, -30, 0.02), { drift: DD }),
    sp('turn', 'i#1', (A, t) => rel(head('dan'), sFall, -3.2, -0.8, 0.4, 3, -0.2, -0.5),
      { drift: DD, beats: [B.crashIn('turned', 0.75, { lead: -0.06, dur: 0.5 })] }),
  ] };
  // L19 the tail runners look back and SCREAM; from behind Daniel as he runs down into the base dust
  LN[19] = { look: 'd15day', cloud: 1, town: { scream: -20 }, stage: (t) => { const s = sRunIn(t); if (t < K.runIn) { E.S('dan', R(sFall, -9.4), RYd(sFall), { t, face: 'brave', calm: true }); SET.groundFeet('dan'); }
    else SET.run('dan', R(s, -9.4), RYd(s), -s, t, { face: 'brave', lean: 0.2 }); return { s }; }, subs: [
    sp('scream', 'the', (A, t) => ({ P: R(sT(t) - 35, -12, 2.2), L: R(sT(t) - 29, -2, 2.0) }), { drift: D0 }),
    sp('runin', 'as', (A, t) => rel(head('dan'), A.s, -1.6, 0.5, 0.25, 3, 0, -0.2), { drift: D0 }),
  ] };
  // INSIDE (20-29): the murk (cloud lobes hidden, motes / curtains / thunder), Daniel facing deeper down the slope
  const IN = { look: 'd15cloud', cloud: 'in', town: false };
  const danIn = (t, o = {}) => { const p = R(sIn, -0.8); if (o.whistle) return SET.whistle('dan', p, RYd(sIn) + (o.dy || 0), t, { blow: o.blow ?? 1 });
    if (o.walk) return E.walk('dan', R(sIn + 0.6, -0.8), p, sm(65.8, 68.8, t), t, { speed: 0.9 }) || 0;
    E.S('dan', p, RYd(sIn) + (o.dy || 0), { t, face: o.face ?? 'scared', calm: true, headY: o.headY }); SET.groundFeet('dan'); };
  LN[20] = { ...IN, stage: (t, tag) => { E.S('dan', R(sIn, -0.8), RYd(sIn), { t, face: 'scared', calm: true }); SET.groundFeet('dan');
    for (const a of ['ArmL', 'ArmR']) SET.aim('dan', a, 1.25, 0, a === 'ArmL' ? -0.15 : 0.15); return { s: sIn }; }, subs: [
    sp('dark', 'inside', (A, t) => faceL('dan', 0.17, 25, 0.05), { drift: DD }),
    sp('thunder', 'thundering', (A, t) => ({ P: R(sIn - 3.2, 2.6, 2.4), L: R(sIn, -0.8, 1.2) }), { drift: D0 }),
    sp('see', 'i', (A, t) => faceL('dan', 0.22, -28, 0.0), { drift: DD }),
  ] };
  LN[21] = { ...IN, stage: (t, tag) => { danIn(t, { whistle: 1, blow: (tag === 'two' ? 1 : tag === 'one' ? 1 : 0.8) }); return { s: sIn }; }, subs: [
    sp('so', 'so', (A, t) => faceL('dan', 0.18, 50, 0.04), { drift: DD }),
    sp('two', 'two', (A, t) => faceL('dan', 0.22, 5, 0.02), { drift: DD }),
    sp('one', 'one', (A, t) => faceL('dan', 0.2, 55, 0.08), { drift: DD }),
  ] };
  LN[22] = { ...IN, stage: (t) => { danIn(t, { face: 'gasp', headY: -0.5 * sm(W(22, 'whistled'), W(22, 'back'), t) }); return { s: sIn }; }, subs: [
    sp('back', 'and', (A, t) => faceL('dan', 0.2, 30, 0.03), { drift: DD, beats: [B.push('back', 0.8, 0.6)] }),
  ] };
  // L23 the dark shape grows out of the murk (silhouette: NO face), the stick insert, the hands insert (Mia lit, the shape black)
  const gpaIn = (t, o = {}) => { const s = sGpa(t), ry = RY(s), p = R(s, -0.2);
    if (o.kneel) { SET.kneel('gpa', p, ry, 1, t, { face: o.face ?? 'happy', arms: 'down' }); SET.stickAt && SET.stickAt('gpa', R(s + 0.3, 0.55)); }
    else { const L = SET.limp('gpa', p, ry, s, t, { face: o.face ?? 'tired' });
      const m = R(s + 0.12, -1.3); S('mia', m, ry, { t, walk: 0, dist: s, amp: 0.45, face: o.mface ?? 'scared', calm: true }); SET.groundFeet('mia'); SET.handInHand('gpa', 'ArmL', 'mia', 'ArmR'); }
    if (o.dark) { SET.darkShape && SET.darkShape('gpa', 1); }
    return { s, p }; };
  LN[23] = { ...IN, stage: (t, tag) => { danIn(t, { face: 'scared' }); const G = gpaIn(t, { dark: 1 }); return { s: sIn, g: G }; }, shape: 'gpa', subs: [
    sp('emerge', 'out', (A, t) => { const h = head('dan'); return { P: h.clone().add(TAN(sIn).multiplyScalar(1.9)).addScaledVector(RT(sIn), -1.25).add(v3(0, 0.3, 0)), L: R(A.g.s, 0.2, 1.4) }; }, { drift: DD, push: 0.15 }),
    sp('stick', 'limping', (A, t) => { const f = R(A.g.s, 0.3, 0.3); return { P: f.clone().add(TAN(A.g.s).multiplyScalar(2.2)).addScaledVector(RT(A.g.s), 1.4).add(v3(0, 0.25, 0)), L: f.clone().add(v3(0, 0.55, 0)) }; }, { drift: DD }),
    sp('hands', 'holding', (A, t) => { const m = R(A.g.s + 0.06, -0.8, 1.1); return rel(m, A.g.s, 1.5, -1.5, 0.35, 0, 0, 0); }, { drift: DD }),
  ] };
  // L24 "Grandpa.": the veil lifts, a thunder flash lights his face: CRASH
  LN[24] = { ...IN, flashAt: () => K.grandpa, stage: (t) => { danIn(t, { face: 'gasp' }); const G = gpaIn(t, { face: 'happy', mface: 'happy' }); return { s: sIn, g: G }; }, subs: [
    sp('gpa', 'grandpa', (A, t) => faceL('gpa', 0.12, 22, 0.04), { drift: DD, beats: [B.crashIn('grandpa', 0.62, { lead: -0.1, dur: 0.45 })], air: false }),
  ] };
  // L25 the catch (insert, as last nights): a loaf out of the red into his hands; Grandpa with his bread bag + Mia
  LN[25] = { ...IN, stage: (t, tag) => { if (tag === 'catch') { const p = R(sIn - 8, 0.5), ry = RY(sIn - 8), k = sm(W(25, "he'd"), W(25, 'bread') + 0.3, t);
      SET.catchBread('gpa', p, ry, k, t, { face: 'happy' }); if (k < 1) { const f = fwdOf(ry); const L0 = p.clone().addScaledVector(f, 5).add(v3(0, 3.2, 0)); const h = p.clone().add(v3(0, 2.2, 0)).addScaledVector(f, 0.45); const l = SET.flyingLoaf(L0.lerp(h, k), v3(0, 0, 0), 0); }
      SET.gpaBag && SET.gpaBag(1); return { s: sIn - 8, p }; }
    danIn(t, { face: 'happy' }); SET.gpaBag && SET.gpaBag(1); const G = gpaIn(t, { face: 'happy', mface: 'happy' }); return { s: sIn, g: G }; }, subs: [
    sp('catch', "he'd", (A, t) => { const h = head('gpa'); const f = fwd('gpa'); return { P: h.clone().addScaledVector(f, 2.6).addScaledVector(v3(-f.z, 0, f.x), 1.2).add(v3(0, -0.3, 0)), L: h.clone().addScaledVector(f, 0.8).add(v3(0, -0.1, 0)) }; }, { drift: DD }),
    sp('bag', "that's", (A, t) => pairL('gpa', 'mia', 25, 1.3, 0.05, { add: 1.8, w: 0.35 }), { drift: DD }),
  ] };
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  // L26 Grandpa kneels to Daniel ("No monster, Danny"), rasping; then his face ("Just me.")
  LN[26] = { ...IN, stage: (t) => { danIn(t, { face: 'tears' }); const G = gpaIn(t, { kneel: 1, face: 'happy' }); SET.rasp && SET.rasp('gpa', t, { base: 'happy' });
    const m = R(sGpa(t) - 0.6, -1.9); E.S('mia', m, RY(sGpa(t)) + 0.3, { t, face: 'happy', calm: true }); SET.groundFeet('mia'); return { s: sIn, g: G }; }, subs: [
    sp('two', 'no', (A, t) => rel(head('dan').lerp(head('gpa'), 0.5), sIn, -0.2, 3.6, 0.3, 0, 0, -0.6), { drift: DD }),
    sp('me', 'just', (A, t) => faceL('gpa', 0.19, -30, 0.05), { drift: DD }),
  ] };
  // L27 Grandpa close, a hand to his throat; then the three small under the rumbling murk
  LN[27] = { ...IN, stage: (t) => { danIn(t, { face: 'sad' }); const G = gpaIn(t, { kneel: 1, face: 'sad' }); SET.rasp && SET.rasp('gpa', t, { base: 'sad' });
    const m = R(sGpa(t) - 0.6, -1.9); E.S('mia', m, RY(sGpa(t)) + 0.3, { t, face: 'sad', calm: true }); SET.groundFeet('mia'); return { s: sIn, g: G }; }, subs: [
    sp('voice', 'i', (A, t) => faceL('gpa', 0.24, 32, 0.03), { drift: DD }),
    sp('over', 'and', (A, t) => ({ P: R(sIn - 1, 4.5, 0.7), L: R(sIn - 1, -0.8, 3.2) }), { drift: D0 }),
  ] };

  // ============================================================================================ ACT 3 (lines 28-41)
  // L28 the line-3 lens matched (now we know it is him), then Grandpa's sad face
  LN[28] = { look: 'd15day', cloud: 1, lookOf: tag => tag === 'face' ? 'd15cloud' : 'd15day', cloudOf: tag => tag === 'face' ? 'in' : 1,
    stage: (t, tag) => { if (tag === 'face') { danIn(t, { face: 'sad' }); const G = gpaIn(t, { kneel: 1, face: 'sad' }); SET.rasp && SET.rasp('gpa', t, { base: 'sad' }); return { s: sIn, g: G }; }
      const tf = 13.6 + (t - 88.57) * 0.6, g = R(sC(tf) + 18, -2, 0); SET.limp('gpa', g, RY(sC(tf) + 18), sC(tf) + 18, tf, {}); SET.darkShape && SET.darkShape('gpa', 1); return { s: sT(tf), tf }; },
    tshiftOf: tag => tag === 'face' ? 0 : null, subs: [
    sp('edge', 'every', (A, t) => ({ P: R(sT(A.tf) - 40, 13, 2.2), L: R(sC(A.tf) + 18.5, -2, 1.5) }), { drift: DF, shape: 'gpa', twarp: t => 13.6 + (t - 88.57) * 0.6 }),
    sp('face', 'you', (A, t) => faceL('gpa', 0.24, -28, 0.04), { drift: DD }),
  ] };
  // L29 "Go": Grandpa points up the hill, Mia at his side; Daniel's face (brave); Daniel leaves the frame
  LN[29] = { ...IN, stage: (t, tag) => { const s = sGpa(t), ry = RY(s), p = R(s, -0.2); E.S('gpa', p, ry, { t, face: 'happy', calm: true }); SET.groundFeet('gpa'); SET.stickAt && SET.stickAt('gpa', R(s + 0.35, 0.45));
    if (tag !== 'make') SET.aim('gpa', 'ArmL', 1.45, 0, -0.1); SET.rasp && SET.rasp('gpa', t, { base: 'happy' });
    const m = R(s + 0.1, -1.3); E.S('mia', m, ry, { t, face: 'happy', calm: true }); SET.groundFeet('mia');
    if (tag === 'bye') { const k = sm(W(29, "we'll"), W(29, 'you') + 0.4, t), sd = sIn + 4 * k; SET.run('dan', R(sd, -0.8), RY(sd), sd, t, { face: 'brave' }); }
    else { E.S('dan', R(sIn, -0.8), RYd(sIn), { t, face: 'brave', calm: true }); SET.groundFeet('dan'); }
    return { s: sIn }; }, subs: [
    sp('go', 'go', (A, t) => pairL('gpa', 'mia', 30, 1.3, 0.05, { add: 1.9, w: 0.35 }), { drift: DD }),
    sp('make', 'make', (A, t) => faceL('dan', 0.22, 30, 0.02), { drift: DD }),
    sp('bye', "we'll", (A, t) => pairL('gpa', 'mia', -15, 1.3, 0.05, { add: 2.2, w: 0.4 }), { drift: DD }),
  ] };
  // L30 Daniel bursts out of the base dust into the daylight and sprints up the hill (low from ahead, the wall behind him)
  const sOutD = t => lerp(sOut0, sT(K.climb) - 23.8 - MO.HOUSE.L / 2 - 1.0, clamp((t - K.out) / (K.climb - K.out)));
  LN[30] = { look: 'd15day', cloud: 1, stage: (t) => { const s = sOutD(t); SET.run('dan', R(s, -3.9), RY(s), s, t, { face: 'brave', lean: 0.22 }); return { s }; }, subs: [
    sp('out', 'i', (A, t) => rel(head('dan'), A.s, 3.4, 0.2, -0.5, -4, 0.0, -0.2), { drift: D0 }),
  ] };
  // L31 wide from behind the tail up the slope (Daniel small coming up), then the pushers straining at A3's bar
  LN[31] = { look: 'd15day', cloud: 1, stage: (t) => { const s = sOutD(t); SET.run('dan', R(s, -3.9), RY(s), s, t, { face: 'brave', lean: 0.22 }); return { s }; }, subs: [
    sp('slope', 'the', (A, t) => ({ P: R(A.s + 2, 14, 2.6), L: R(A.s + 4.5, -3, 3.0) }), { drift: DF }),
    sp('strain', 'uphill', (A, t) => { const F = CV.houseFrame('A3', t), bar = F.pos.clone().addScaledVector(F.Z, -(MO.HOUSE.L / 2 + MO.HOUSE.bar)); bar.y += 1.8;
      return { P: bar.clone().addScaledVector(F.X, 6.5).addScaledVector(F.Z, -1.0).add(v3(0, -0.4, 0)), L: bar.clone().addScaledVector(F.Z, -0.8).add(v3(0, -0.3, 0)) }; }, { drift: DD }),
  ] };
  // L32 up A3's back ladder, then along the ridges (the gap leap over A2's pushers)
  const roofRun = t => { const A3 = Wd.houses.find(q => q.id === 'A3'), A2 = Wd.houses.find(q => q.id === 'A2'), r3 = A3.ridge || { z0: -3, z1: 3 }, r2 = A2.ridge || { z0: -3, z1: 3 };
    const t1 = K.roofs, t2 = t1 + 0.85, t3 = t2 + 0.45, t4 = K.jump;
    if (t < K.climb + 0.05) { const s = sOutD(t); SET.run('dan', R(s, -3.9), RY(s), s, t, { face: 'brave' }); return 'run'; }
    if (t < t1) { const L = LAD(), u = clamp((t - K.climb) / (t1 - K.climb)); SET.climb('dan', L.foot, L.top, RY(sT(t) - 23.8), u, t, {}); return 'climb'; }
    if (t < t2) { const z = lerp(r3.z0, r3.z1, (t - t1) / (t2 - t1)), p = Wd.roofPoint('A3', t, z, 0); SET.run('dan', p, RY(sT(t)), z * 3, t, { face: 'brave', gy: () => p.y }); return 'roofA3'; }
    if (t < t3) { const A = Wd.roofPoint('A3', t, r3.z1, 0), Bp = Wd.roofPoint('A2', t, r2.z0, 0); SET.leap('dan', A, Bp, (t - t2) / (t3 - t2), t, { h: 1.0 }); return 'leap'; }
    const z = lerp(r2.z0, r2.z1, clamp((t - t3) / (t4 - t3))), p = Wd.roofPoint('A2', t, z, 0); SET.run('dan', p, RY(sT(t)), z * 3, t, { face: 'brave', gy: () => p.y }); return 'roofA2'; };
  LN[32] = { look: 'd15day', cloud: 1, stage: (t) => { const ph = roofRun(t); Wd.update(t); return { s: sT(t) - 18, ph }; }, subs: [
    sp('ladder', 'so', (A, t) => { const L = LAD(), F = CV.houseFrame('A3', t); return { P: L.foot.clone().addScaledVector(F.Z, -3.6).addScaledVector(F.X, -2.8).add(v3(0, 1.6, 0)), L: L.foot.clone().lerp(L.top, 0.55) }; }, { drift: D0 }),
    sp('roofs', 'ran', (A, t) => rel(head('dan'), A.s, -1.0, -4.2, -0.8, 1.5, 0, -0.4), { drift: D0 }),
  ] };
  // L33 the leap down in front of Dad (into the slot between his crossbar and A1's back wall), arms out: "STOP!" CRASH
  const slotP = t => { const { F, bar } = dadGrip(t); const p = bar.clone().addScaledVector(F.Z, 1.0); p.y = gy(p.x, p.z); return { p, F }; };
  LN[33] = { look: 'd15day', cloud: 1, skip: ['dad'], stage: (t, tag) => { dadPush(t, { face: t > K.stopYell ? 'shock' : 'worried', still: t > K.stopYell + 0.5 });
    const { p, F } = slotP(t), ry = Math.atan2(F.Z.x, F.Z.z);
    if (t < K.land2) { const A = Wd.roofPoint('A2', K.jump, (Wd.houses.find(q => q.id === 'A2').ridge || { z1: 3 }).z1, 0); SET.leap('dan', A, slotP(K.land2).p, clamp((t - K.jump) / (K.land2 - K.jump)), t, { h: 0.8 }); }
    else SET.armsOut('dan', p, ry, t, { k: sm(K.arms - 0.1, K.arms + 0.3, t), face: t > K.stopYell - 0.1 ? 'scream' : 'brave' });
    return { p, F }; }, subs: [
    sp('jump', 'i', (A, t) => ({ P: A.p.clone().addScaledVector(A.F.Z, -2.6).addScaledVector(A.F.X, 3.4).add(v3(0, 1.4, 0)), L: A.p.clone().addScaledVector(A.F.Z, 0.2).add(v3(0, 1.7, 0)) }), { drift: D0 }),
    sp('stop', 'arms', (A, t) => { const hn = head('dan'), hd = head('dad'); return { P: hn.clone().addScaledVector(A.F.Z, 1.6).addScaledVector(A.F.X, -0.95).add(v3(0, 0.45, 0)), L: hd.clone().add(v3(0, -0.4, 0)) }; },
      { drift: DD, beats: [B.crashIn('stop', 0.62, { lead: -0.1, dur: 0.4 })] }),
  ] };
  // L34 Dad's face (shock: the first time he stands still), A1's wheel stopping, the whole town still (high wide)
  LN[34] = { look: 'd15day', cloud: 1, skip: ['dad'], stage: (t) => { dadPush(t, { face: 'shock', still: t > K.stopped - 0.4 }); const { p, F } = slotP(t);
    SET.armsOut('dan', p, Math.atan2(F.Z.x, F.Z.z), t, { k: 1 - sm(K.stopped, K.town, t) * 0.7, face: 'brave' }); return { s: sT(t), F }; }, subs: [
    sp('dad', 'for', (A, t) => faceL('dad', 0.17, -40, 0.1), { drift: DD }),
    sp('wheel', 'dad', (A, t) => { const F = CV.houseFrame('A1', t), w = F.pos.clone().addScaledVector(F.Z, -2.55).addScaledVector(F.X, MO.HOUSE.W / 2 + 0.42); w.y += 1.2;
      return { P: w.clone().addScaledVector(F.X, 2.6).addScaledVector(F.Z, -2.0).add(v3(0, -0.3, 0)), L: w.clone().addScaledVector(F.Z, 1.0).add(v3(0, 0.2, 0)) }; }, { drift: DD }),
    sp('still', 'and', (A, t) => ({ P: R(A.s + 14, 13, 18), L: R(A.s - 14, -2, 0) }), { drift: DF }),
  ] };
  // AFTER THE STOP (35-41): nothing moves along the road; Dad + Daniel walk back to the tail (they stand there from line 35)
  const tailPair = (t, o = {}) => { const s = sTail(t); E.S('dan', R(s + 0.2, -3.0), o.danRy ?? RYd(s), { t, face: o.dface ?? 'normal', calm: true, headX: o.up ? -0.5 : 0 }); SET.groundFeet('dan');
    if (!o.noDad) { E.S('dad', R(s + 0.5, -4.6), RYd(s) + 0.15, { t, face: o.face ?? 'worried', calm: true, headX: o.up ? -0.5 : 0 }); SET.groundFeet('dad'); } return { s }; };
  LN[35] = { look: 'd15day', cloud: 1, skip: ['dad'], stage: (t, tag) => tailPair(t, { dface: 'worried' }), subs: [
    sp('quiet', 'and', (A, t) => ({ P: R(sT(t) - 20, -24, 12), L: R(sT(t) - 30, 2, 4) }), { drift: DF }),
    sp('listen', 'it', (A, t) => pairL('dan', 'dad', 20, 1.4, 0.05, { add: 1.4, flip: true }), { drift: DD }),
    sp('feet', 'it#1', (A, t) => ({ P: R(A.s + 3.2, -2.2, 0.35), L: R(A.s + 0.3, -3.8, 0.3) }), { drift: DD }),
  ] };
  // L36 the wall sinks (wide from the town looking back), red snow on Daniel's glasses, tilt up to the blue sky
  LN[36] = { look: 'd15day', cloud: 1, snow: 1, turn: 1, skip: ['dad'], stage: (t, tag) => tailPair(t, { up: tag === 'blue', dface: tag === 'blue' ? 'happy' : 'gasp' }), subs: [
    sp('sink', 'slowly', (A, t) => ({ P: R(A.s + 4, -6.5, 2.4), L: R(A.s - 40, -2, 18) }), { drift: DF }),
    sp('snow', 'it', (A, t) => faceL('dan', 0.22, 25, 0.0), { drift: DD }),
    sp('blue', 'and', (A, t) => tiltUp({ P: R(A.s - 3, -5.5, 1.5), L: R(A.s + 0.5, -3.6, 2.4) }, sm(W(36, 'sky') - 0.1, W(36, 'blue') + 0.5, t) * 0.55, R(A.s + 6, -3.6, 30)), { drift: DF }),
  ] };
  // L37 flashback (grey-blue): the real storm chased the ancestors; it ended (the sky clears); they kept running
  LN[37] = { look: 'd15storm', cloud: 1, cloudNight: 1, cloudK: 1.8, tshift: -95, stage: (t, tag) => ({ s: sT(t - 95) }), turnOf: tag => tag === 'ended' ? 1 : 0, subs: [
    sp('storm', 'long', (A, t) => ({ P: R(A.s + 16, 10, 3.0), L: R(A.s - 20, -2, 14) }), { drift: DF }),
    sp('ended', 'it', (A, t) => ({ P: R(A.s + 10, -12, 3.0), L: R(A.s - 30, 2, 9) }), { drift: DF }),
    sp('kept', 'but', (A, t) => ({ P: R(A.s + 4, -12.5, 2.2), L: R(A.s - 6, -4, 2.0) }), { drift: D0 }),
  ] };
  // L38 THE TRUTH (first time shown): running feet kick up red dust that rises and joins the wall
  const footRunner = CV.runners.filter(q => q.x < -8.6 && q.o < -1 && q.o > -16 && !q.kid).sort((a, b) => a.x - b.x)[0];
  LN[38] = { look: 'd15day', cloud: 1, puffs: 1, tshift: -95, keep: footRunner ? [footRunner.id] : [], stage: (t) => ({ s: sT(t - 95), foot: footRunner ? footRunner.id : 'v0' }), subs: [
    sp('feet', 'our', (A, t) => { const q = CH[A.foot].g.position; return { P: q.clone().addScaledVector(TAN(A.s), -2.4).addScaledVector(RT(A.s), 1.0).add(v3(0, 0.25, 0)), L: q.clone().add(v3(0, 0.2, 0)) }; }, { drift: DD }),
    sp('dust', 'our#1', (A, t) => ({ P: R(A.s - 30, 11.5, 0.9), L: R(A.s - 60, 0, 16) }), { drift: DF }),
  ] };
  // L39 Daniel close: the lenses go CLEAR on "glasses" (the wipe)
  LN[39] = { look: 'd15blue', cloud: 0, skip: ['dad'], stage: (t) => { tailPair(t, { dface: 'happy', danRy: RY(sTail(t)) }); return { s: sTail(t) }; }, subs: [
    sp('wipe', "that's", (A, t) => faceL('dan', 0.24, 28, 0.03), { drift: DD, beats: [B.push('red', 0.88, 0.5)] }),
  ] };
  // L40 Grandpa + Mia walk up the hill; Dad drops to his knees; CRASH "smiled" on Dad's face (the first smile)
  const gm = t => { const s = sTail(t) - 18 + 1.2 * (t - 130); SET.limp('gpa', R(s, -1.0), RY(s), s, t, { face: 'happy' });
    S('mia', R(s + 0.15, -2.1), RY(s), { t, walk: 0, dist: s, amp: 0.45, face: 'happy', calm: true }); SET.groundFeet('mia'); SET.handInHand('gpa', 'ArmL', 'mia', 'ArmR'); return s; };
  LN[40] = { look: 'd15blue', cloud: 0, skip: ['dad'], stage: (t, tag) => { const g = gm(t), s = sTail(t);
    E.S('dan', R(s + 0.2, -3.0), RYd(s), { t, face: 'cry_smile', calm: true }); SET.groundFeet('dan');
    const k = sm(K.knees - 0.1, K.knees + 0.6, t); if (k > 0) SET.kneel('dad', R(s - 0.6, -4.6), RYd(s), k, t, { face: t > K.smiled - 0.05 ? 'happy' : 'cry_smile', arms: 'down' });
    else { E.S('dad', R(s + 0.5, -4.6), RYd(s), { t, face: 'shock', calm: true }); SET.groundFeet('dad'); }
    return { s, g }; }, subs: [
    sp('come', 'then', (A, t) => ({ P: R(A.g + 6.5, -5.2, 2.1), L: R(A.g, -1.6, 1.4) }), { drift: DF }),
    sp('knees', 'dad', (A, t) => faceL('dad', 0.13, 35, 0.2), { drift: D0 }),
    sp('smile', 'and', (A, t) => faceL('dad', 0.18, 30, 0.05), { drift: DD, beats: [B.crashIn('smiled', 0.62, { lead: -0.1, dur: 0.45 })] }),
  ] };
  // L41 later: the settled village on the crest meadow (houses on footings, no wheels); people running TOWARD each other; the
  // family hugs (Dad + Grandpa, Daniel + Mia)
  const vs = MO.sOfU(393);
  const PAIRS = [['v0', 'v1', 0], ['v4', 'v5', 6], ['v8', 'v9', -7], ['v10', 'v11', 12], ['v13', 'v14', -13]];
  const villageLife = (t, tag) => { let n = 0;
    for (const [a, b, ds] of PAIRS) { const s = vs + ds, x0 = (n++ % 2 ? 3.5 : -3.5), k = sm(135.6, 139.9, t), gap = lerp(7, 0, k);
      if (gap > 0.9) { SET.run(a, R(s + gap / 2, x0), RYd(s), s, t, { face: 'happy', amp: 0.8 }); SET.run(b, R(s - gap / 2, x0 + 0.3), RY(s), s, t + 0.3, { face: 'happy', amp: 0.8 }); }
      else SET.hugAdults(a, b, R(s + 0.35, x0), RYd(s), t, {}); }
    for (const [id, ds, x] of [['v28', 3, 7.5], ['v29', 4.5, 8.2], ['v16', -3, -8], ['v20', 9, -6.5], ['v22', -10, 7]]) { const p = R(vs + ds, x); E.S(id, p, RY(vs) + (x > 0 ? 1.3 : -1.3), { t, face: 'happy', calm: true }); SET.groundFeet(id); }
    const fs = vs - 1; SET.hugAdults('dad', 'gpa', R(fs, -1.0), RY(fs) + PI / 2, t, {}); SET.hugKneel('dan', 'mia', R(fs + 2.6, 1.6), RY(fs) - PI / 2, t, {});
    E.S('baker', R(vs + 6, 9.0), RY(vs) - 1.4, { t, face: 'happy', calm: true }); SET.groundFeet('baker');
    return { s: fs }; };
  LN[41] = { look: 'd15blue', cloud: 0, settled: 1, town: { hide: 1 }, stage: (t, tag) => villageLife(t, tag), subs: [
    sp('village', 'now', (A, t) => ({ P: R(vs - 22, -2, 7.5), L: R(vs + 6, 0, 2.5) }), { drift: DF }),
    sp('toward', 'in', (A, t) => ({ P: R(vs + 2, 13, 2.6), L: R(vs + 2, -2, 1.8) }), { drift: D0 }),
    sp('hugs', 'but', (A, t) => ({ P: R(A.s + 1.3, 8.5, 2.2), L: R(A.s + 1.3, 0.3, 1.3) }), { drift: DD }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  const LOG = {};
  // pacing pass (r3 stills: 91 shots, median 1.49 s, too choppy for the 2-2.3 s grammar): these sub-shots are dropped; the shot
  // before them holds over their words and takes their beats. Kept here (not deleted) so the alternates stay documented.
  const DROP = new Set(['1:sleep', '3:faster', '6:why', '9:behind', '10:two', '15:into', '17:wall', '20:thunder', '21:two',
    '23:stick', '25:bag', '26:me', '29:make', '31:strain', '34:wheel', '35:listen', '37:kept', '40:knees', '41:toward']);
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    if (ln.subs.some(q => DROP.has(i + ':' + q.tag))) { const keep = [];
      for (const q of ln.subs) { if (DROP.has(i + ':' + q.tag) && keep.length) { const pv = keep[keep.length - 1]; pv.beats = [...(pv.beats || []), ...(q.beats || [])]; } else keep.push({ ...q }); }
      ln.subs = keep; }
    T.SUB[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    T.SHOTS[i] = (u, lt) => {
      const tag = E.CUR.tag || ln.subs[0].tag, spec = ln.subs.find(q => q.tag === tag) || ln.subs[0], SB = T.SUB[i].find(q => q.tag === spec.tag) || T.SUB[i][0];
      const T0 = E.CUR.T;
      const tw = spec.twarp ? spec.twarp(T0) : T0 + (spec.tshift ?? ln.tshift ?? 0);   // the staged story time (flashbacks run the town at another time)
      skyTurnReset(); if (hat) hat.visible = false; if (lamp) lamp.visible = false; SET.gpaBag && SET.gpaBag(0);
      if (SET.darkShape) SET.darkShape('gpa', 0);
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : (spec.look || ln.look), cloud = ln.cloudOf ? ln.cloudOf(spec.tag) : ln.cloud;
      const twn = cloud === 'in' ? false : (ln.town === undefined ? {} : ln.town);
      Wd.update(tw, { settled: ln.settled ? 1 : 0 });
      if (twn !== false) town(tw, { ...twn, skip: [...(ln.skip || []), ...(twn.skip || [])], settled: ln.settled });
      const A = ln.stage(T0, spec.tag) || {};
      let { P, L } = spec.lens(A, T0);
      const gp = gy(P.x, P.z); if (P.y < gp + 0.3) P.y = gp + 0.3;
      if (twn !== false) { const spots = ['dan', 'mia', 'gpa', 'dad'].filter(id => CH[id].g.visible).map(id => [CH[id].g.position, 1.1]); declutter(P, L, spots, { keep: ln.keep }); }
      look(lk, L);
      E.CUR.fill = cloud === 'in' ? 0.9 : ln.night ? 0.9 : 0.55;
      const night = !!ln.night, inside = cloud === 'in';
      CL.group && (CL.group.visible = !!cloud && !inside);
      CL.update(tw, sC(tw), { cam: { position: P }, hide: !cloud || inside, sink: MOT.sinkK(tw), sun: E.LOOKS[lk].sun[2], night: night || ln.cloudNight ? 1 : 0, ...(ln.cloudK ? { k: ln.cloudK } : {}),
        lamp: night ? { p: Wd.cart.g.position.clone().add(v3(0, 2.4, 0)), i: 1.6 } : null });
      if (night && E.warm) { E.warm.position.copy(Wd.cart.g.position).add(v3(0, 2.6, 0)); E.warm.intensity = 3.0; }
      // dark shape (lines 3, 23, 28): the black figure + swirl
      if (spec.shape || ln.shape) SHP.set('gpa', 1, tw, { position: P }, { haze: inside ? 0 : 0.3 });
      if (ln.turn) skyTurn(E, skyK(tw, K), { cam: P });
      if (ln.turnOf && ln.turnOf(spec.tag)) skyTurn(E, sm(W(37, 'it'), W(37, 'ended') + 0.8, T0), { cam: P });
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (inside) { const th = MU.update(tw, camera, true); let f = th * 0.6; if (ln.flashAt) f = Math.max(f, 0.7 * Math.exp(-Math.abs(T0 - ln.flashAt() - 0.1) * 3)); if (f) SET.flash(f); } else MU.update(tw, camera, false);
      PU.update(tw, camera, EM, ln.puffs ? 1 : (inside || ln.settled ? 0 : 0.3));
      SN.update(tw, camera, ln.snow ? MOT.snowK(tw) + 0.3 : 0);
      if (ST.landU) ST.landU.uRed.value = ln.snow ? 0.35 * MOT.snowK(tw) : 0;
      const key = i + spec.tag; if (!LOG[key]) { LOG[key] = 1; const pr = id => CH[id].g.visible ? (() => { camera.updateMatrixWorld(true); const q = head(id).project(camera); return id + '@' + q.x.toFixed(2) + ',' + q.y.toFixed(2) + ',' + q.z.toFixed(3); })() : id + '-'; console.warn('SL15', i, spec.tag, ['dan', 'mia', 'gpa', 'dad'].map(pr).join(' '), 't', T0.toFixed(2), 'tw', tw.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(',')); }
    };
  }
}
