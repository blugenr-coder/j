// s15 "Never Stop Running": the SHARED rig of the three acts (docs/ACT_NOTES.md). This is web/test/sl15.js (the runnable shot
// list) minus its line table: the world / cloud / murk / snow / puffs / dark shape / convoy, the #15 skies + looks, the lens and
// staging helpers and the per-frame install loop. Built ONCE per page (memoised on E.R15): every act calls rig15(E) and gets
// the same object, so there is one road, one convoy and one cloud. Names and semantics are exactly sl15.js's.
// Act usage:  const R15 = rig15(E); const { R, RY, faceL, sp, ... } = R15; const LN = { 28: {...}, ... };
//             return R15.install(LN, [28, 41], 'act3');
import * as MO from './m15/motion15.js';
import { buildWorld15 } from './m15/world15.js';
import { buildCloud, buildMurk, buildSnow, buildPuffs, puffEmitters, makeShape, skyTurn, skyTurnReset, skyK } from './m15/cloud15.js';
import { buildConvoy } from './m15/convoy15.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const XTRA = ['ho_tophat', 't14_town_handlantern'];
const LOADED = {};
await Promise.all(XTRA.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(`../assets/${n}.glb`); } catch (e) { console.warn('rig15: no ' + n); } }));

export function rig15(E) {
  if (E.R15) return E.R15;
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
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`rig15: no word ${w} in line ${i}`); };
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
  const danRun = t => { const s = sT(t) + DAN.o; return run('dan', s, DAN.x, t, { face: 'scared', back: 0 }) && s; };
  // ------------------------------------------------------------------------------------------------ install (sl15.js's loop)
  // install(LN, [a, b], name) -> the act contract { lines, shots, sub }. LN[i] = { look, cloud (1 | 0 | 'in'), night, town: opts | false,
  // stage(t, tag) -> anchors, subs: [sp(...)], skip, keep, lookOf, cloudOf, tshift, turn, turnOf, snow, puffs, settled, shape,
  // flashAt, cloudNight, cloudK }. Extra per line: post(T0, tag, A) runs after cam() (act-specific overlays).
  const LOG = {};
  const install = (LN, lines, name = 'act') => {
    const shots = {}, sub = {};
    for (let i = lines[0]; i <= lines[1]; i++) {
      const ln = LN[i]; if (!ln) continue;
      const SUBL = sub[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
      shots[i] = (u, lt) => {
        const tag = E.CUR.tag || ln.subs[0].tag, spec = ln.subs.find(q => q.tag === tag) || ln.subs[0], SB = SUBL.find(q => q.tag === spec.tag) || SUBL[0];
        const T0 = E.CUR.T;
        const tw = spec.twarp ? spec.twarp(T0) : T0 + (spec.tshift ?? ln.tshift ?? 0);
        skyTurnReset(); if (hat) hat.visible = false; if (lamp) lamp.visible = false; SET.gpaBag && SET.gpaBag(0);
        if (SET.darkShape) SET.darkShape('gpa', 0);
        const lk = ln.lookOf ? ln.lookOf(spec.tag) : (spec.look || ln.look), cloud = ln.cloudOf ? ln.cloudOf(spec.tag) : ln.cloud;
        const twn = cloud === 'in' ? false : (ln.townOf ? ln.townOf(spec.tag) : ln.town === undefined ? {} : ln.town);
        Wd.update(tw, { settled: ln.settled ? 1 : 0 });
        if (twn !== false) town(tw, { ...twn, skip: [...(ln.skip || []), ...(twn.skip || [])], settled: ln.settled });
        const A = ln.stage(T0, spec.tag) || {};
        let { P, L } = spec.lens(A, T0);
        const gp = gy(P.x, P.z); if (P.y < gp + 0.3) P.y = gp + 0.3;
        if (twn !== false) { const spots = ['dan', 'mia', 'gpa', 'dad'].filter(id => CH[id].g.visible).map(id => [CH[id].g.position, spec.spotR ?? ln.spotR ?? 1.1]); declutter(P, L, spots, { keep: ln.keep, r: spec.clearR ?? ln.clearR, w: spec.clearW ?? ln.clearW }); }
        look(lk, L);
        E.CUR.fill = cloud === 'in' ? 0.9 : ln.night ? 0.9 : 0.55;
        const night = !!ln.night, inside = cloud === 'in';
        CL.group && (CL.group.visible = !!cloud && !inside);
        CL.update(tw, sC(tw), { cam: { position: P }, hide: !cloud || inside, sink: ln.sinkK ? Math.max(MOT.sinkK(tw), ln.sinkK(tw, T0, spec.tag)) : MOT.sinkK(tw), sun: E.LOOKS[lk].sun[2], night: night || ln.cloudNight ? 1 : 0, ...(ln.cloudK ? { k: ln.cloudK } : {}),
          lamp: night ? { p: Wd.cart.g.position.clone().add(v3(0, 2.4, 0)), i: 1.6 } : null });
        if (night && E.warm) { E.warm.position.copy(Wd.cart.g.position).add(v3(0, 2.6, 0)); E.warm.intensity = 3.0; }
        if (spec.shape || ln.shape) SHP.set('gpa', 1, tw, { position: P }, { haze: inside ? 0 : 0.3 });
        if (ln.turn) skyTurn(E, skyK(tw, K), { cam: P });
        if (ln.turnOf && ln.turnOf(spec.tag)) ln.turnK ? skyTurn(E, ln.turnK(T0, spec.tag), { cam: P }) : skyTurn(E, 1, { cam: P });
        SB.P = P.toArray(); SB.L = L.toArray();
        cam();
        if (inside) { const th = MU.update(tw, camera, true); let f = th * 0.6; if (ln.flashAt) f = Math.max(f, 0.7 * Math.exp(-Math.abs(T0 - ln.flashAt() - 0.1) * 3)); if (f) SET.flash(f); } else MU.update(tw, camera, false);
        PU.update(tw, camera, EM, ln.puffs ? (+ln.puffs || 1) : (inside || ln.settled ? 0 : 0.3));
        SN.update(tw, camera, ln.snow ? MOT.snowK(tw) + 0.3 : 0);
        if (ST.landU) ST.landU.uRed.value = ln.snow ? 0.35 * MOT.snowK(tw) : 0;
        if (ln.post) ln.post(T0, spec.tag, A);
        const key = i + spec.tag; if (!LOG[key]) { LOG[key] = 1; const pr = id => CH[id].g.visible ? (() => { camera.updateMatrixWorld(true); const q = head(id).project(camera); return id + '@' + q.x.toFixed(2) + ',' + q.y.toFixed(2) + ',' + q.z.toFixed(3); })() : id + '-'; console.warn('R15', name, i, spec.tag, ['dan', 'mia', 'gpa', 'dad'].map(pr).join(' '), 't', T0.toFixed(2), 'tw', tw.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(',')); }
      };
    }
    return { lines, shots, sub };
  };
  E.R15 = { MO, MOT, K, ST, Wd, CL, MU, SN, PU, SHP, CV, EM, hat, lamp, skyTurn, skyTurnReset, skyK, TM, norm, W, sm, lerp, UP, R, RY, RYd, TAN, RT, gy, hinfo, head, fwd,
    faceL, pairL, rel, tiltUp, D0, DF, DD, sT, sC, DAN, sTrip, PIG, sFall, sMiaLand, sMiaEnd, miaRoll, sRunIn, sIn, sGpa, sOut0, LAD, sTail,
    bakerPush, NAMED, town, declutter, dadGrip, dadPush, sp, run, danRun, install };
  return E.R15;
}
