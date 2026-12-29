// s24 "Get To The Bank" - ACT 1 (lines 0-12 = docs/shotlist.md S01-S23): the hook (Mrs. Dove taken, the BOOM), the rumble,
// Daniel runs UP Main Street against the crowd, the rules + gags (half haircut, Mr. Platt wiping, the dented door, the night butting,
// Dad at the window, the crushed ice-cream truck, Mia's glare), the count + the one straight road (overhead).
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 12], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl24.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): world24 + the GLB Ram are built
// idempotently (the same guards as sl24.js: SET.T24.truck / SET.door24, SET.RAMG24), nothing else is created at build.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json (the USER'S
// REAL RECORDING: docs/VOICE_24_INSTALLED.md, never touched), never seconds. Lenses are re-solved every frame and written into the
// sub-shot's P / L before cam(), so the engine's beats (crash-ins) and drift ride on top. NO UI: one-word captions only.
import { world24, LAYOUT24, gh24 } from './m24/world24.js';
import { ram24g } from './m24/creature24.js';
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #24 world + the Ram
  const T24 = SET.T24 && SET.T24.truck && SET.door24 ? SET.T24 : world24(E);
  const RAM = SET.RAMG24 || (SET.RAMG24 = ram24g(E, {}));
  const tn = SET.tn, L24 = LAYOUT24, T0 = tn(0, 0, 0);
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
  const ST = i => TM[i].start, EN = i => TM[i].end, NX = i => (i + 1 < TM.length ? TM[i + 1].start : TM[i].end + 1.8);
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const ramp = (t, t0, d = 0.3) => sm(t0, t0 + Math.max(0.25, d), t);              // every state change eased >= 0.25 s
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const pos = id => CH[id].g.position.clone();
  const mid = ids => ids.map(head).reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / ids.length);
  const mv = (P0, L0, P1, L1, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  // a lens round a subject point: az 0 = from the SOUTH (+z, the bank side), 90 = from the east (+x); el up; d metres
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d)), L: X.clone().add(v3(0, dy, 0)) }; };
  const arc = (X, az0, az1, el, d0, d1, dy, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return around(X, lerp(az0, az1, k), el, lerp(d0, d1, k), dy); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.log('ACT1', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const f3 = p => p.clone().sub(T0).toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const SOUTH = PI, NORTH = 0, EAST = -PI / 2, WEST = PI / 2;   // R6 ry: 0 faces -z (north, uphill), PI faces the bank
  // the GROUND: people stand on the raycast top of the static world (cast24 SET.gyRay24: cobbles, walks, the bank steps + platform,
  // the box pile, the ledge); the Ram's hooves on the analytic profile (street grade + walks + the four steps), as its proof page
  const gyW = (x, z) => SET.gyRay24(x, z);
  const gp = (x, z) => { const w = tn(x, 0, z); return v3(w.x, gyW(w.x, w.z), w.z); };
  const gyR = (x, z) => { const zl = z - T0.z, xl = x - T0.x; if (zl >= 171 && zl < 176.5 && Math.abs(xl) < 9.8) return T0.y + 0.3 * Math.min(4, Math.floor(zl - 171) + 1); return T0.y + gh24(zl) + (zl < 140 && Math.abs(xl) > 6 ? 0.15 : 0); };
  const rp = (x, z) => tn(x, gyR(tn(x, 0, z).x, tn(x, 0, z).z) - T0.y, z);         // a Ram ground point
  const hy = (z, h) => tn(0, gh24(z) + h, 0).y - T0.y;                              // a lens height h over the street at z (town y)
  const L = (x, h, z) => tn(x, hy(z, h), z);                                         // a town point h over the street (lenses)
  const PLAT = L24.bank.platY;
  const DOOR = () => SET.doorC24();
  const st = (id, p, ry, t, mood = 'calm', o = {}) => { if (!CH[id]) return null; return SET.stand24(id, p.clone(), ry, t, mood, { gy: gyW, ...o }); };
  const run = (id, p0, ry, t, o = {}) => CH[id] ? SET.run24(id, p0, ry, t, { gy: gyW, ...o }) : null;
  const torsoC = id => CH[id].P.Torso.getWorldPosition(v3());
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i] && i !== 'v19');
  const DUSK = { look: 'fdusk' }, NIGHT = { look: 'fnight' }, DAY = { look: 'fday' };
  // flashbacks (7, 28, 29, 34 half): the look's 2D grade desaturated for that frame only (restored at the top of every frame)
  const SAT0 = {}; for (const k of ['fdusk', 'fnight', 'fday']) if (E.LOOKS[k]) SAT0[k] = E.LOOKS[k].sat;
  const satRestore = () => { for (const k in SAT0) E.LOOKS[k].sat = SAT0[k]; };
  // the door mirror: SUBTLE before 26 (a dark warped shape only), CLEAR from 26 (STAGING.md A)
  const DIM = { refl: 0.3, warp: 0.6, blur: 0.5 }, CLEAR = { refl: 0.92, warp: 0.25, blur: 0.0 };
  const DIMd = { ...DIM, dent: 1 }, CLEARd = { ...CLEAR, dent: 1 };   // the dent from line 1 stays from line 2 on
  const lineOf = id => (CH[id] ? id : null);

  // ================================================================================================ THE RAM: shared motions
  // the strike root: where, in the butt pose, the FRONT of its head meets the door's front face (the creature proof's buttRoot)
  let BR = null;
  const buttRoot = () => { if (BR) return BR; const doorZ = 176 - 0.32; let R0 = rp(0, 164);
    for (let it = 0; it < 3; it++) { RAM.pose({ ...RAM.gait({ gait: 'gallop', from: R0, ry: PI, s: 0, sEnd: 0, ground: gyR }), ...RAM.butt(1) }); const hz = new THREE.Box3().setFromObject(RAM.N.Head).max.z - T0.z; R0 = R0.clone().add(v3(0, 0, doorZ - hz)); }
    RAM.reset(); BR = { root: R0, doorZ }; chk('buttRoot', f3(R0)); return BR; };
  // the head of a butt laid over any gait pose: forehead to the door AT tHit, the recoil after
  const buttOver = (pose, t, tHit) => { const b = RAM.buttAt(t, tHit); const w = 1 - RAM.ramp(t, tHit + 0.5, 0.8), k = sm(tHit - 0.5, tHit - 0.2, t);
    const P = { ...pose, neck: [lerp(pose.neck[0], b.neck[0], k), 0], head: [lerp(pose.head[0], b.head[0], k), 0, 0], pitch: (pose.pitch || 0) + (b.pitch || 0) * w };
    if (t > tHit) { const rc = -0.7 * sm(tHit, tHit + 0.3, t); P.p = P.p.clone().add(v3(0, 0, rc)); P.neck = [lerp(b.neck[0], 0.2, sm(tHit + 0.4, tHit + 1.1, t)), 0]; P.head = [lerp(b.head[0], 0.3, sm(tHit + 0.4, tHit + 1.1, t)), 0, 0]; }
    return P; };

  // ================================================================================================ THE HOOK SEQUENCE (0-1; replays 7, 28, 34)
  // One story clock tau (= t in lines 0-1; the replays map t -> tau). Mrs. Dove sprints downhill across the plaza looking back, the
  // grocery bags already let go (flying at frame 0); the Ram gallops behind her head LOWERED. tau HC = W(0,'takes'): the RIGHT HORN
  // scoops her from behind under the arms (creature24 hook recipe: RAM.hook(u) u = (tau - HC) / 3.4 + 0.31, rigid in the horn frame until
  // u 0.76, then RAM.toss over 2.4 s: one back flip onto its back, the lift table keeps her clear); the Ram brakes to a stand on the
  // plaza (no slide: the gait is a function of distance), then at tau HIT = W(1,'steps') lunges 2.5 m and BUTTS THE DOOR (BOOM + the
  // new dent), recoils, and from W(1,'bank') turns (an arc r 5, a half turn) and bounds home with her clinging on its back.
  const H = { vR: 5, vD: 4.0, Th: 3.4, uC: 0.31, uR: 0.76, fly: 2.4, lunge: 5.0, tl: 0.8 };   // (fix24) lunge 2.5 -> 5.0 m over tl 0.55 -> 0.8 s: the Ram stops 2.5 m further up the plaza, so the scoop + lift happen in open air north of the banner (z 170.2) and the awning (she was lifted INTO the banner plane, hidden behind it, the pole and the awning)   // (QA gate r3) vR 7 -> 5: the Ram ~4 m behind her at frame 0 (was 11 m); doveRun below faces her DOWNHILL (ry PI, she ran backwards)
  const HC = W(0, 'takes'), HIT = W(1, 'steps'), TURN = W(1, 'bank') - 0.1;
  const tStop = HC + 1.7, tLun = HIT - H.tl;
  const stopP = () => buttRoot().root.clone().add(v3(0, 0, -H.lunge));
  // the approach distance (<= 0, 0 = the stop point): 7 m/s until HC + 0.3, then braking linearly to 0 at tStop
  const sApp = tt => { const d1 = tStop - (HC + 0.3); if (tt >= tStop) return 0; if (tt >= HC + 0.3) return -H.vR * (tStop - tt) ** 2 / (2 * d1); return -H.vR * d1 / 2 - H.vR * (HC + 0.3 - tt); };
  const ramBase = tt => { const g0 = stopP();
    let g;
    if (tt < tLun) g = RAM.charge({ gait: 'gallop', from: g0, ry: PI, s: sApp(tt), sEnd: 0, ground: gyR });
    else { const u = clamp((tt - tLun) / H.tl); g = RAM.charge({ gait: 'gallop', from: g0, ry: PI, s: H.lunge * u * u, s0: 0, sEnd: H.lunge, ground: gyR }); }
    // braking: the head comes up a little while it stands (calmer), lowered again into the lunge
    const kS = sm(tStop - 0.4, tStop + 0.3, tt) * (1 - sm(tLun - 0.5, tLun, tt));
    g = { ...g, neck: [lerp(g.neck[0], 0.75, kS), 0], head: [lerp(g.head[0], 0.7, kS), 0, 0] };
    if (tt > HIT - 0.6) g = buttOver(g, tt, HIT);
    if (tt > TURN) { const B0 = buttRoot().root.clone().add(v3(0, 0, -0.7)); const x = Math.max(0, tt - TURN), s = x < 10 / 3.6 ? 0.5 * 3.6 * x * x : 0.5 * 3.6 * (10 / 3.6) ** 2 + 10 * (x - 10 / 3.6);
      const b = RAM.boundHome({ path: RAM.arcPath({ from: B0, ry0: PI, r: 5.0, ang: PI }), s, s0: 0, ground: gyR }); g = RAM.mix(g, b, ramp(tt, TURN, 0.45)); g.legs = b.legs; g.p = b.p; g.ry = b.ry; }
    return g; };
  const ram34 = tt => { const g = ramBase(tt); const u = (tt - HC) / H.Th + H.uC;
    const lk = tt > TURN ? undefined : DOOR();
    if (u <= 0 || u >= 1) return { ...g, lookAt: lk }; const h = RAM.hook(u), hb = (g._hb || 0) * (1 - sm(0, 0.12, u) * (1 - sm(0.88, 1, u)));
    return { ...g, neck: [h.neck[0] + 0.5 * hb, 0], head: [h.head[0] - 0.4 * hb, 0, 0], pitch: (g.pitch || 0) + h.dPitch, lift: (g.lift || 0) + h.dLift, ear: h.ear, flare: h.flare, lookAt: lk }; };
  const DOVE = 'dove';
  const Yax = v3(0, 1, 0);
  const tR34 = () => HC + (H.uR - H.uC) * H.Th, tL34 = () => tR34() + H.fly;
  const armsOver = (id, tt) => { const ch = CH[id], tl = tL34(), w = 1 - sm(tl - 0.9, tl - 0.25, tt), up = sm(HC, HC + 0.6, tt) * (1 - sm(tl - 1.7, tl - 0.95, tt)), sw = Math.sin(tt * 8 * (CH[id].rate || 1));
    if (w <= 0) return; for (const [k, sg] of [['ArmL', 1], ['ArmR', -1]]) { const P = ch.P[k], q0 = P.quaternion.clone(), p0 = P.position.clone();
      SET.aim(id, k, lerp(0.5 * sw * sg, -2.7, up), 0, -sg * lerp(0.42, 0.3, up)); P.quaternion.copy(q0.slerp(P.quaternion.clone(), w)); P.position.copy(p0.lerp(P.position.clone(), w)); } ch.g.updateMatrixWorld(true); };
  const doveOpt = (tt, extra = {}) => { const tl = tL34(), act = [[tl - 0.8, 'sit', { w: sm(tl - 0.8, tl - 0.1, tt) }]]; const am = 1.3 * (1 - sm(HC - 0.3, HC + 0.15, tt));
    return tt < HC ? { t: tt, walk: tt * 8, amp: am, run: am > 0.05 ? 1 : 0, face: 'scared', calm: true, ...extra } : { t: tt, walk: tt * 8, amp: am, run: 0, face: 'scared', calm: true, act, ...extra }; };
  const doveRun = (id, p, tt) => { E.S(id, p, PI * (1 - sm(HC - 0.6, HC - 0.12, tt)), doveOpt(tt, { headY: -0.42 * (1 - sm(HC - 1.0, HC - 0.6, tt)) }));   /* (QA gate r3) she runs DOWNHILL (ry PI; she ran backwards, ry 0, all through the hook), glancing back, and spins round to face the Ram just before the scoop (the hold / toss are solved for that facing) */ armsOver(id, tt); SET.groundFeet(id, gyW); CH[id].g.updateMatrixWorld(true); };
  let A34 = null;
  const attach34 = () => { if (A34) return A34; const id = DOVE, tC = HC; RAM.pose(ram34(tC)); const hp = RAM.hookP('R'), hz = hp.z;
    const put = d => { let m = 9; for (let tt = tC - 0.6; tt <= tC + 1e-6; tt += 0.05) { RAM.pose(ram34(tt)); const p = v3(hp.x, 0, hz + d + H.vD * (tt - tC)); p.y = gyW(p.x, p.z);
        doveRun(id, p, tt); for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) m = Math.min(m, RAM.obbClear(SET.partBox(id, k)).m); }
      RAM.pose(ram34(tC)); return m; };
    let lo = -1.0, hi = 3.0; for (let it = 0; it < 16; it++) { const m = (lo + hi) / 2; if (put(m) > 0.02) hi = m; else lo = m; } const d = hi; put(d); { const p = v3(hp.x, 0, hz + d); p.y = gyW(p.x, p.z); doveRun(id, p, tC); }
    const g = CH[id].g, horn = RAM.N.horns.R; horn.updateMatrixWorld(true);
    A34 = { d, p0: g.position.clone(), off: horn.worldToLocal(torsoC(id)), qrel: horn.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(g.quaternion.clone()) };
    chk('attach34', { d: +d.toFixed(3), p0: f3(A34.p0), root: f3(RAM.root.position) }); return A34; };
  const placeTorso = (id, q, c) => { const g = CH[id].g; g.quaternion.copy(q); g.updateMatrixWorld(true); const tc = torsoC(id); g.position.add(c.clone().sub(tc)); g.updateMatrixWorld(true); };
  const hornHold = (id, tt) => { const A = attach34(); RAM.pose(ram34(tt)); const horn = RAM.N.horns.R; horn.updateMatrixWorld(true);
    E.S(id, v3(0, 0, 0), 0, doveOpt(tt)); armsOver(id, tt); placeTorso(id, horn.getWorldQuaternion(new THREE.Quaternion()).multiply(A.qrel), horn.localToWorld(A.off.clone()));
    return { q: CH[id].g.quaternion.clone(), c: torsoC(id) }; };
  const seatSolve = (id, tt, opt) => { const S = RAM.seatFrame(); E.S(id, v3(0, 0, 0), 0, opt); armsOver(id, tt); const q = S.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Yax, PI)); placeTorso(id, q, S.c.clone().add(v3(0, 1.0, 1.3).applyQuaternion(S.q)));
    const g = CH[id].g; for (let it = 0; it < 6; it++) { let m = 9; for (const k of ['Torso', 'LegL', 'LegR', 'Head']) m = Math.min(m, RAM.obbClear(SET.partBox(id, k)).m); if (m > 0.1 && m < 0.16) break; g.position.y += (0.13 - m); g.updateMatrixWorld(true); }
    return { q, c: torsoC(id) }; };
  const flight34 = t => { const id = DOVE, tR = tR34();
    const R = hornHold(id, tR); const RB = RAM.N.Body.getWorldQuaternion(new THREE.Quaternion()), c0L = RAM.N.Body.worldToLocal(R.c.clone());
    RAM.pose(ram34(t)); const bq = RAM.N.Body.getWorldQuaternion(new THREE.Quaternion()), opt = doveOpt(t);
    const S = seatSolve(id, t, opt), w = sm(0, 1, (t - tR) / H.fly);
    if (w < 1) { const bl = RAM.N.Body; const c1l = bl.worldToLocal(S.c.clone()), seatL = bl.worldToLocal(RAM.seat());
      const Tt = RAM.toss(w, { c0L, seatOff: c1l.sub(seatL), apex: 3.2, out: 2.8 });
      const qa = RB.clone().invert().multiply(R.q), qb = bq.clone().invert().multiply(S.q); const qm = qa.clone().slerp(qb, sm(0.25, 1, w));
      const spin = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), 0.55 * Math.sin(PI * sm(0.15, 0.9, w)));   // (act1 audit) a tumble, not the full 2pi flip: the flip swung her root 0.75 m / frame (qa22 snap x9)
      E.S(id, v3(0, 0, 0), 0, opt); armsOver(id, t); placeTorso(id, bq.clone().multiply(spin).multiply(qm), Tt.c); }
    return { up: v3(0, 1, 0).applyQuaternion(bq), w }; };
  // (QA gate r3) + the qa22 prop measure (SET.clashWorld: her part MESH boxes vs the Ram's visible meshes): partBox cleared 5 cm
  // while her leg / torso meshes were still 16-26 cm in the wool after the scoop
  const clear34 = () => { let m = 9; for (const k of ['Torso', 'Head', 'LegL', 'LegR']) m = Math.min(m, RAM.obbClear(SET.partBox(DOVE, k)).m);
    const ms = []; RAM.root.traverseVisible(n => { if (n.isMesh) ms.push(n); }); for (const c of SET.clashWorld(DOVE, ms, { tol: -0.05, parts: ['Torso', 'Head', 'LegL', 'LegR'] })) m = Math.min(m, -c.d); return m; };
  let K34 = null;
  // (QA gate r3) the lift table starts at the scoop (HC), not at the toss (tR): with the Ram at 5 m/s and her facing downhill the
  // horn hold put her head / legs 8-27 cm into the horn + wool, and the lift starting at tR jumped her 0.95-1.7 m in one frame (qa22)
  const bodyUp = () => v3(0, 1, 0).applyQuaternion(RAM.N.Body.getWorldQuaternion(new THREE.Quaternion()));
  const kTable = () => { if (K34) return K34; const tR = tR34(), t0 = HC, dt = 1 / 60, n = Math.ceil((tR + H.fly - t0) / dt) + 1, raw = [];
    for (let i = 0; i < n; i++) { const tt = t0 + i * dt; let up; if (tt < tR) { hornHold(DOVE, tt); up = bodyUp(); } else up = flight34(tt).up; const g = CH[DOVE].g; let k = 0; if (tt < tR + H.fly) for (let it = 0; it < 6; it++) { const m = clear34(); if (m >= 0.05) break; const d = 0.06 - m; k += d; g.position.addScaledVector(up, d); g.updateMatrixWorld(true); } raw.push(k); }
    const dil = raw.map((_, i) => { let m = 0; for (let j = Math.max(0, i - 18); j <= Math.min(n - 1, i + 18); j++) m = Math.max(m, raw[j]); return m; });
    let bl = dil; for (let pass = 0; pass < 2; pass++) bl = bl.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - 9); j <= Math.min(n - 1, i + 9); j++) { s += bl[j]; c++; } return s / c; });
    K34 = { tR: t0, dt, k: bl.map((v, i) => Math.max(v, raw[i])) }; chk('kTable', 'max', +Math.max(...K34.k).toFixed(3)); RAM.reset(); return K34; };
  const kAt = t => { const K = kTable(), x = (t - K.tR) / K.dt, i = Math.floor(x), f = x - i; if (i < 0) return 0; if (i >= K.k.length - 1) return K.k[K.k.length - 1]; return K.k[i] * (1 - f) + K.k[i + 1] * f; };
  // the grocery bags: let go at tau -0.35 (they are mid-air at frame 0), ballistic from her sides, land and settle (cast24 fly24)
  const bagsAt = tau => { const t0 = -0.35, A = attach34(); const p = A.p0.clone().add(v3(0, 0, H.vD * (t0 - HC)));
    const Q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0.3, 0));
    SET.fly24('groc', p.clone().add(v3(-0.95, 1.55, 0.5)), Q0, v3(-1.0, 2.4, 3.2), tau, t0, { tumble: 1.6, spin: 0.8, gy: gyR });   // (act1 audit) gyR: the raycast ground caught her / the other bag
    SET.fly24('groc', p.clone().add(v3(1.0, 1.45, 0.45)), Q0, v3(1.2, 2.9, 2.6), tau, t0 - 0.05, { tumble: -1.4, spin: -1.0, gy: gyR });
    [[1.2, -3.2], [-0.9, -4.6], [0.5, -6.1], [1.8, -7.3], [-0.2, -8.4], [0.9, -2.1], [-1.4, -5.6]].forEach(([dx, dz], k) => { const q = p.clone().add(v3(dx, 0, dz + 0.5 * k * 0)); SET.prop24('orange' + k, { p: v3(q.x, gyR(q.x, q.z) + 0.15, q.z + Math.min(1.5, 0.4 * Math.max(0, tau))), rx: k + tau * 3, ry: k * 2 }); }); };
  // the door (0-1): open 0.3 at frame 0 (a gap at the free west edge, the steel still facing up the street, so the dark warped
  // shape stays in it), held while the last two townsfolk RUN IN through the gap (the act1 audit: the old haulers stood OUTSIDE the
  // door, in the horns' path, and were deleted in one frame at HIT - 0.3; from any lens north of the bank the inner face is hidden),
  // then hauled shut from inside: eased 0.3 -> 0 over 1.8 s .. HIT - 1.0, no step.
  const openAt = tau => 0.3 * (1 - sm(1.8, HIT - 1.0, tau));
  // a runner on a town polyline (pts [x, z]), distance s; the heading eased round each corner over +-0.45 m (no ry snap)
  const poly = (pts, s) => { let acc = 0; const seg = []; for (let i = 0; i + 1 < pts.length; i++) { const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz); seg.push({ a: pts[i], dx, dz, l, ry: Math.atan2(-dx, -dz), s0: acc }); acc += l; }
    let k = 0; while (k < seg.length - 1 && s > seg[k].s0 + seg[k].l) k++; const g = seg[k], u = clamp((s - g.s0) / g.l, 0, 1.5);
    let ry = g.ry; const blend = (r0, r1, w) => { let d = r1 - r0; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return r0 + d * w; };
    if (k > 0 && s - g.s0 < 0.45) ry = blend(seg[k - 1].ry, g.ry, sm(-0.45, 0.45, s - g.s0));
    else if (k < seg.length - 1 && g.s0 + g.l - s < 0.45) ry = blend(g.ry, seg[k + 1].ry, sm(-0.45, 0.45, s - g.s0 - g.l));
    return { x: g.a[0] + g.dx * u, z: g.a[1] + g.dz * u, ry, end: s >= acc }; };
  const RUNIN = [['v3', 5.6], ['v8', 1.2]].filter(r => CH[r[0]]);   // [id, s at tau 0 (m along the path)]
  // the path keeps 0.75 m+ off the open disc (open 0.3: free edge at (-2.2, 173.0)), stays north of the door-ring moulding (it
  // stands out to z ~175.3, 2.5 m up at x -2.5: the old path ran through it) and enters the ROUND hole near its bottom (x -0.6); the raycast ground is right on this path (the old one hit the ring)
  const RUNPATH = [[-6.2, 169.6], [-3.4, 172.6], [-1.6, 174.6], [-0.6, 175.6], [-0.5, 186.0]];
  const gyIn = (x, z) => gyW(x, z);
  const runIn = tau => RUNIN.forEach(([id, s0]) => { const s = s0 + 4.6 * (tau + 0.0); if (s < 0) return; const q = poly(RUNPATH, s); if (q.z > 185.5) return;   // hidden deep in the hall
    run(id, tn(q.x, 0, q.z), q.ry, tau, { dist: 0, dist0: s, speed: 4.6, arms: id === 'v8' ? 'flail' : null, gy: gyIn });
    if (q.z > 170.6 && q.z < 176.2) SET.qaState22 && SET.qaState22(id, 'air'); });   // bounding up the steps two at a time (the 1.25 m treads: one foot over the lower step)
  const doorHaul = (tau, extra = {}) => { const D = SET.door24({ open: openAt(tau), ...DIM, ...extra }); runIn(tau); return D; };
  // the whole hook beat at story time tau (lines 0-1 and the replays)
  const hookAt = (tau, o = {}) => { const id = DOVE, A = attach34(), tR = tR34(); kTable();
    RAM.root.userData.qaHeldBy = tau >= HC - 0.05 ? id : undefined;
    if (tau < HC) { RAM.pose(ram34(tau)); const p = A.p0.clone().add(v3(0, 0, H.vD * (tau - HC))); p.y = gyW(p.x, p.z); doveRun(id, p, tau); SET.qaState22 && SET.qaState22(id, 'feet'); }
    else if (tau < tR) { hornHold(id, tau); const g = CH[id].g; g.position.addScaledVector(bodyUp(), kAt(tau) * sm(HC, HC + 0.15, tau)); g.updateMatrixWorld(true); SET.qaState22 && SET.qaState22(id, 'air'); }
    else { const f = flight34(tau); if (tau < tR + H.fly) { const g = CH[id].g; g.position.addScaledVector(f.up, kAt(tau)); g.updateMatrixWorld(true); } SET.qaState22 && SET.qaState22(id, 'air'); }
    if (o.bags !== false) bagsAt(tau);
    const b = SET.boom24(tau - HIT); const ex = { shake: b.shake, dent: b.dent, ...(o.door || {}) };
    if (o.haul !== false) doorHaul(tau, ex); else SET.door24({ open: openAt(tau), ...DIM, ...ex });
    if (tau > HIT) SET.fx24.ring(tn(0, PLAT + 0.02, 174.8), tau - HIT, 3);
    return { root: RAM.root.position.clone(), dove: pos(id) }; };

  // ================================================================================================ ACT 1 (lines 0-12)
  const tau1 = t => t;   // lines 0-1 run on the story clock itself
  // the hook lenses (frame 0 + its replays). (superseded by the QA gate r3 lens below) HOOKLENS (S01, act1 audit): a three-quarter rear lens off the Ram's RIGHT (east) side at
  // its head height, trucking down the plaza at 5.5 m/s (a little slower than the Ram, so its lowered head and horns come INTO the
  // frame toward her): the horn curl + the yellow eye at the right edge, Mrs. Dove mid-frame with the bags in the air, the round door
  // (still facing up the street: the dark warped shape in the steel), the last two townsfolk running in, the banner GET TO THE BANK
  // whole. (The old lens rode the Ram's head: a horn filled the frame, the Ram did not read; the camera went into the wool at 2.2 s.)
  // (QA gate r3) HOOKLENS: low off the Ram's RIGHT (west) shoulder, 3 m ahead of its root, riding 1 m/s slower than it (her pace), rising 0.6 m/s (her feet stay in frame as the drift push brings it in) and easing
  // out west (its lowering head and the horn swing came INTO the old line): the Ram's face, yellow eye and right horn loom at the top
  // left, Mrs. Dove (running away from it, glancing back) mid-frame ~13-15 % of the height (was ~5 %: the old lens rode 17 m behind
  // her), the round door + banner behind her. The Ram now gallops 5 m/s (was 7), so it is ~4 m behind her at frame 0 (was 11 m).
  const HOOKLENS = t => { const z = RAM.root.position.z - T0.z - 1.0 * t; return { P: tn(-4.5 - 0.9 * t, 3.5 + 0.6 * t, z + 3.0), L: tn(2.4, 5.6 - 0.6 * t, z + 17) }; };

  // S02 TAKES: low from the north-west plaza, panning with the head + Mrs. Dove (their mid point): the horn scoops her at 'takes'
  // (crash-in, held inside lmax 6), the bank, the awning and the banner behind; the lift starts. (The old high wide saw only wool.)
  const XD = () => RAM.headC().add(torsoC(DOVE)).multiplyScalar(0.5);
  const TAKESL = (t, t0) => { const k = eio((t - t0) / 2.0); return { P: tn(-11.6 - 3.6 * k, 2.2 + 3.0 * k, 157.0 + 4.5 * k), L: XD().add(v3(0, 0.3, 0)) }; };   // the drift WEST keeps the banner + its pole off her lift (and ends 1.7 m clear of the plaza lamp at (-16, z 160))
  // (fix24) SCOOPL: the hook's scoop + lift + toss read CLOSE (verify: on the old TAKESL she was ~5-8 % of the frame, lifted behind the
  // banner, its west pole and the awning). Lens 5-7 m north-west of her, a little below her torso, riding up with it (0.8 of her
  // height) and easing 0.5 m in: her face, the horn under her arms and the Ram's eye beside her, the banner + bank behind her (the
  // Ram now stops 2.5 m further up the plaza: H.lunge 5). Keyed on W(0,'it') .. W(1,'bus') (L1 runs on with cont).
  const SCOOPL = t => { const k = eio((t - W(0, 'it')) / (W(1, 'bus') - W(0, 'it'))), c = torsoC(DOVE), h = RAM.headC();
    return { P: tn(-7.6 + 0.6 * k, 0, 162.9 + 0.3 * k).setY(Math.max(T0.y + 2.0, 0.8 * c.y + 0.2 * T0.y + 1.0) + 2.0), L: c.clone().lerp(h, 0.22).add(v3(0, 0.35, 0)) }; };   // (QA gate fix24) +2.0 m: at the old height the awning's front rail ran exactly into the Ram's eye (3.9-4.6 s, L7 29.0, L34 114.3-114.9: a pole skewering the eye)
  const TAKES = [tn(-14, 9.0, 150), tn(-1, 4.0, 167), tn(-13, 8.4, 152), tn(-1, 4.3, 167.5)];
  // S04 BOOM: low from the north-east between the columns: the forehead INTO the door at 'steps' (the dust ring, the shudder), the
  // recoil and the turn on 'bank'. (The old low east lens saw the wool + legs; from the west the portico columns block it.)
  const BOOM = [tn(8.0, 2.4, 163.0), tn(0.2, 5.6, 175.4), tn(7.4, 2.8, 164.0), tn(0.2, 5.8, 175.0)];
  // L0 "In this town, when the Ram comes down the mountain, it takes whoever's outside."
  LN[0] = { ...DUSK, stage: (t) => { hookAt(tau1(t)); return {}; }, subs: [
    sp('hook', 0, (A, t) => HOOKLENS(t), { drift: DS, wide: 60, fov: 80, lmax: 30 }),
    sp('takes', 'it', (A, t) => SCOOPL(t), { drift: DF, wide: 60, fov: 60, lmax: 12 }),   // (fix24) close on her from the north-west, riding up with her: the scoop, the lift, the toss (runs on into L1 until 'bus')
  ] };
  // L1 "It's bigger than a bus. Last week it took Mrs. Dove, ten steps from the bank." 'bus': side-on from the WEST plaza at full size
  // (bigger than a bus), Mrs. Dove flipping high over it; 'last': close on its back as she lands and clings on; 'steps': the BOOM
  // (forehead into the door, dent + ring + shudder), the turn on 'bank'
  LN[1] = { ...DUSK, stage: (t) => { hookAt(tau1(t)); return {}; }, subs: [
    { ...sp('takes', 0, (A, t) => SCOOPL(t), { drift: DF, wide: 60, fov: 60, lmax: 12 }), cont: true },   // (fix24) SCOOPL runs on through the line start: she flips up over the head toward the lens; the cut comes on 'bus'
    sp('bus', 'bus', (A, t) => mv(tn(-9.4, 2.4, 173.2), tn(0, 6.5, 166), tn(-9.0, 2.7, 172.8), tn(0, 6.5, 166), ST(1), W(1, 'last'))(t), { drift: DF, wide: 60, fov: 84, lmax: 30 }),   // (QA gate fix24) z -1.4 m: the lens stood 0.4-0.6 m from the bank's west portico column (a blurred grey slab down the right edge on 'bus', 5.1-5.4 s)   // (hunt1) LOW from the west end of the steps, south of the west banner pole: the Ram huge over the lens, its face + horn + yellow eye on 'bus' with the pole beside it (from z 163.5 the pole + awning hid its head), Mrs. Dove flipping over its back. (x < -10.2, z > 171 is inside the Bank24 west block: qa22 cam-inside)
    sp('took', 'last', (A, t) => { const S = RAM.seat(), k = eio((t - W(1, 'last')) / (W(1, 'steps') - W(1, 'last'))); return { P: S.clone().add(v3(8.5 - 1.0 * k, 5.2, -5.0 + 1.0 * k)), L: S.clone().add(v3(0, 0.9, 0.5)) }; }, { drift: DD, wide: 40, fov: 62, lmax: 12 }),
    sp('boom', 'steps', (A, t) => mv(BOOM[0], BOOM[1], BOOM[2], BOOM[3], W(1, 'steps'), ST(2))(t), { drift: DD, wide: 50, fov: 70, lmax: 7, beats: [crash([1, 'steps'], 0.6)] }),
  ] };
  // L2 "Now the mountain's rumbling again. And my little sister Mia is still at the library." PRESENT DAY: the wide up Main Street
  // from the plaza to the mountain (the rumble shake, pebbles bouncing, townsfolk running down to the bank); 'and': the family on the
  // bank platform, Mom looking round (no Mia), Daniel between them.
  const CROWD2 = VX.slice(0, 8);
  const LANES = [-5.2, 3.2, -3.0, 5.2, -4.2, 4.2];   // (act1 audit) lanes clear of Daniel's lane and of the lenses up the middle (x -1.8 .. 2.4), all on the road (|x| < 5.5: the
  // kerb edge sank / floated them), no heading drift (it walked lane -5 onto the kerb and lane 7 into the bank's east wall)
  const crowdDown = (t, t0, z0, ids, o = {}) => ids.forEach((id, k) => run(id, tn(LANES[k % 6], 0, z0 + (k >> 1) * 4.5 + (k % 2) * 2.1), SOUTH, t - t0 + k * 0.17, { arms: k % 3 ? 'flail' : null, speed: 3.3 + 0.2 * (k % 3) }));   // (raycast ground: the lanes are all on the road now, off the benches / planters of the sidewalks)
  const FAM = () => { st('dad', tn(-1.9, PLAT, 174.9), NORTH + 0.15, 0, 'scared'); };
  LN[2] = { ...DUSK, stage: (t, tag) => { SET.door24({ open: 1, ...DIMd });
    if (tag === 'rumble') { crowdDown(t, ST(2), 112, CROWD2); SET.fx24.pebbles(gp(-1.5, 140), t, 1, 3.0); SET.fx24.pebbles(gp(2.0, 132), t + 0.6, 1, 3.0); return { shake: 1 }; }
    st('dad', tn(-2.0, PLAT, 175.0), NORTH + 0.2, t, 'scared'); SET.lookAround24('mom', tn(1.9, PLAT, 175.1), NORTH - 0.2, t, { gy: gyW }); st('dan', tn(0.1, PLAT, 174.6), NORTH, t, 'worried');
    return { shake: 0.5 }; }, subs: [
    sp('rumble', 0, (A, t) => mv(L(-2.5, 3.2, 150), L(0.5, 16, 40), L(-2.4, 3.6, 147.5), L(0.5, 17, 40), ST(2), W(2, 'and'))(t), { drift: DF, wide: 90, fov: 80, lmax: 30 }),
    sp('family', 'and', (A, t) => { const c = tn(-0.3, PLAT + 1.6, 174.9); return arc(c, 196, 188, 2, 6.8, 6.2, -0.4, W(2, 'and'), ST(3))(t); }, { drift: DD, wide: 20, fov: 74 }),   // (hunt1) closer + lower: the three faces bigger, eyes ~43 % from the top (they were at 47 % over empty steps), Dad whole
  ] };
  // L3 "I'm Daniel. And I'm running the wrong way." Daniel on the platform facing up the street (glasses, blue hoodie), lens north
  // of him looking back at his face; on 'running' he jumps off the steps and sprints UP the street toward the lens, which trucks back
  const dan3 = t => { const tg = W(3, 'running') - 0.2; return t < tg ? null : t - tg; };
  LN[3] = { ...DUSK, stage: (t) => { SET.door24({ open: 1, ...DIMd }); const r = dan3(t);
    // (act1 audit) the stand -> run switch was one frame (ArmR 1.17 rad): eased over 0.3 s; and he HOPS off the steps (shotlist: he
    // jumps off), a 0.45 m arc over the step edges r 0.35 .. 0.8 (the run's feet floated 0.19 over the edges)
    if (r === null) st('dan', tn(0.1, PLAT, 174.6), NORTH, t, 'worried');
    else { SET.mix22('dan', SET.ramp22(r, 0, 0.3), () => st('dan', tn(0.1, PLAT, 174.6), NORTH, t, 'worried'), () => run('dan', tn(0.1, 0, 174.6), NORTH, r, { speed: 3.4, mood: 'brave' })); SET.groundFeet('dan', gyW);
      const u = (r - 0.35) / 0.45; if (u > 0 && u < 1) { const g = CH.dan.g; g.position.y += 0.45 * Math.sin(PI * u); g.updateMatrixWorld(true); SET.qaState22 && SET.qaState22('dan', 'air'); } }
    st('dad', tn(-2.0, PLAT, 175.0), NORTH + 0.2, t, 'scared'); st('mom', tn(1.9, PLAT, 175.1), NORTH - 0.2, t, 'worried');
    crowdDown(t, ST(3), 156, VX.slice(8, 12)); return {}; }, subs: [
    sp('dan', 0, (A, t) => { const r = dan3(t); if (r === null) return mv(tn(0.15, PLAT + 1.8, 170.9), tn(0.1, PLAT + 1.35, 174.6), tn(0.15, PLAT + 1.85, 170.5), tn(0.1, PLAT + 1.2, 174.6), ST(3), W(3, 'running') - 0.2)(t);   // (qa2) 2-3 m nearer: 'I'm Daniel' is HIS shot (his face ~25 % of the frame); from 169.2 it repeated L2's family framing: a jump cut
      const z = 174.6 - 3.4 * r; return { P: tn(0.15, PLAT + 1.85, Math.min(170.5, z - 4.2)), L: tn(0.1, PLAT + 1.2 - 1.05 * Math.min(1, r / 1.2), z) }; }, { drift: DS, wide: 25, lmax: 8, fov: 62 }),   // (QA gate r3) centred on him, fov 62: Mom's and Dad's heads were HALF CUT by the frame's side edges (13.0-14.6); now they stand just outside it   // (act1 audit) back 1.7 m + aimed lower: Mom + Dad whole, his eyes in the top 40 %
  ] };
  // L4 "Everyone's running down Main Street to the bank. One guy has half a haircut." Daniel running UP the street against the
  // crowd (no contact: 0.8 m+); 'one': GAG, the half-haircut man in the rigid barber cape running past, crash-in on 'haircut'
  const dZ4 = t => 132 - 3.4 * (t - ST(4));
  LN[4] = { ...DUSK, stage: (t, tag) => { run('dan', tn(0.4, 0, 132), NORTH, t - ST(4), { speed: 3.4, mood: 'brave' });
    if (tag === 'crowd') crowdDown(t, ST(4) - 2.2, 96, VX.slice(0, 10).filter(i => i !== 'v19'));
    else { SET.cape24(true); run('half', tn(-2.6, 0, 108), SOUTH, t - W(4, 'one') + 0.2, { arms: 'flail', speed: 3.6 }); crowdDown(t, W(4, 'one') - 3.0, 100, VX.slice(10, 14)); }
    return {}; }, subs: [
    sp('crowd', 0, (A, t) => { const z = dZ4(t); return { P: L(1.3, 1.85, z - 4.4), L: L(0, 0.25, z + 2.0) }; }, { drift: DS, wide: 40 }),   // (hunt1) closer + aimed lower: Daniel bigger, his eyes nearer the top 40 %
    sp('half', 'one', (A, t) => { const p = pos('half'); return { P: p.clone().add(v3(1.1, 2.05, 4.2)), L: p.clone().add(v3(0, 1.55, 0)) }; }, { drift: DD, wide: 20, fov: 60, beats: [crash([4, 'haircut'], 0.7)] }),   // (hunt1) level + further: his face at 45 % (it sat at 58 % under a high lens), the cape + both halves of the head, the street + gate behind
  ] };
  // L5 "The bank's the strongest building in town. Its round door has never broken." low from up the street, past Daniel running
  // toward the lens: the stone bank and its huge round door beyond (DIM mirror); 'its': a slow push on the door, people running in
  LN[5] = { ...DUSK, stage: (t, tag) => { SET.door24({ open: tag === 'push' ? 0.85 : 0.95, ...DIMd }); run('dan', tn(0.6, 0, 122), NORTH, t - ST(5), { speed: 3.4, mood: 'brave' });
    crowdDown(t, ST(5) - 6, 116, VX.slice(14, 20)); return {}; }, subs: [   // (act1 audit) z0 116: the runners are mostly AHEAD of the push (z0 120 matched its speed beside the lens: heads cut) and stop short of the steps (z0 129 ran them into the bank front)
    sp('over', 0, (A, t) => { const z = 122 - 3.4 * (t - ST(5)); return { P: L(-0.1, 1.5, z - 9.5), L: tn(0.3, 5.0, 176) }; }, { drift: DS, wide: 60, fov: 40, lmax: 14 }),   // (hunt1) a long lens (fov 40) 9.5 m ahead of him: the stone bank + the round door big behind him ('the strongest building': at fov 85 it was a speck)
    sp('door', 'its', (A, t) => mv(tn(1.2, 1.4, 152), tn(0, 5.6, 176), tn(1.0, 1.6, 158.5), tn(0, 5.4, 176), W(5, 'its'), ST(6))(t), { drift: DF, wide: 40, lmax: 12 }),
  ] };
  // L6 "Mr. Platt has the key. He wipes that door for fun. Most boring man alive." GAG: Mr. Platt on the platform (earbuds, keys at
  // the belt), wiping the half-open steel in slow circles (wipe24: the rag flat on the steel), townsfolk rushing in past him;
  // 'most': push in on his bored face (crash-in on 'boring')
  const ray = new THREE.Raycaster();
  const doorPt = (x, y, o = {}) => { SET.door24({ open: 0, ...o }); ray.set(tn(x, y, 168), v3(0, 0, 1)); ray.far = 20; const h = ray.intersectObject(T24.door.disc, true).filter(q => q.object.visible && q.object.isMesh)[0]; if (!h) return null;
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.z > 0) n.negate(); return { p: h.point.clone(), n }; };
  // (hunt1) wiping (the rag circles r 0.34 so they read) until W(6,'most') - 0.25, then he TURNS from the door to the lens (eased 0.6 s,
  // SET.mix22; the one rag slides from the steel into his fist): an R6 face pressed to the steel never reads from any lens (the old
  // 'bored' crash-in pushed on the back of his head)
  const PLATT_BRY = -0.55;
  const PLATT_LOOK = { twist: 0.35, headYaw: 0.6 };   // (fix24) he wipes WITHOUT looking at the steel: torso + head turned east to the side lens (his face never read from behind / side-on)
  const platt6 = t => { const D = doorPt(-0.75, 3.0, DIM); SET.keys24(true); if (!D) return; const w = SET.ramp22(t, W(6, 'most') - 0.25, 0.6); let rA = null, rB = null, pA = null, oA = null, oB = null;
    const fA = () => { const r = SET.wipe24('platt', { c: D.p, n: D.n }, t, { gy: gyW, r: 0.34, ...PLATT_LOOK }); rA = r.rag; pA = CH.platt.g.position.clone(); if (rA) oA = rA.position.clone().sub(SET.hand('platt', 'ArmR')); };
    const fB = () => { SET.stand24('platt', pA || CH.platt.g.position.clone(), PLATT_BRY, t, 'bored', { gy: gyW }); rB = SET.rag24('platt', 'ArmR'); if (rB) oB = rB.position.clone().sub(SET.hand('platt', 'ArmR')); };
    if (w <= 0) fA(); else if (w >= 1) { fA(); if (rA) rA.visible = false; fB(); }
    else { SET.mix22('platt', w, fA, fB); if (rA && rB) { rA.position.copy(SET.hand('platt', 'ArmR').add(oA.clone().lerp(oB, w))); rA.quaternion.slerp(rB.quaternion, w); rA.updateMatrixWorld(true); rB.visible = false; } } };   // the rag rides the blended HAND (a straight lerp went through his chest: qa22 prop)
  LN[6] = { ...DUSK, stage: (t, tag) => { platt6(t); ['v20', 'v21', 'v22'].filter(i => CH[i]).forEach((id, k) => run(id, tn(-5.2 - 1.6 * k, 0, 150.5 + k * 2.2), SOUTH + 0.25, t - ST(6) + k * 0.3, { arms: 'flail', speed: 3.1 }));   // (act1 audit) from z 150: they reached the steps (snaps) and ran through Platt at 27 s
    return {}; }, subs: [
    sp('wipe', 0, (A, t) => { const k = eio((t - ST(6)) / (W(6, 'most') - ST(6))); return { P: tn(2.05 - 0.25 * k, PLAT + 2.15, 175.4 + 0.05 * k), L: tn(-0.55, PLAT + 1.95, 175.3) }; }, { drift: DD, wide: 14, fov: 58, lmax: 6 }),   // (QA gate fix24) L.z 175.5 -> 175.3: late in the shot (24.4-25.5) his face touched / was cut by the right frame edge   // (fix24) from his LEFT (east), in front of the steel: his face (turned to the lens, PLATT_LOOK), the arm out to the door and the rag circling on it (the hunt1 lens from his right saw the back of his head)   // (hunt1) from his right, over the shoulder line: his profile (eye), the arm out to the steel and the grey rag circling ON it (the old lens behind him hid the rag under the hand)   // (act1 audit) side-on from his left, 0.6 m off the shut steel (inside the rim circle, clear of the rim): his profile + the rag on the steel (the old lens sat 1.2 m off the west column, behind the awning rope coil, and saw his back)
    sp('bored', 'most', (A, t) => { const h = head('platt'), k = eio((t - W(6, 'most')) / (ST(7) - W(6, 'most'))); return { P: h.clone().add(v3(1.7 - 0.2 * k, 0.12, -3.0 + 0.4 * k)), L: h.clone().add(v3(0, -0.45, 0.05)) }; }, { drift: DD, wide: 10, fov: 58, beats: [crash([6, 'boring'], 0.82)] }),   // (hunt1) FRONT 3/4 from the north-east: he has turned from the door (PLATT_BRY), the bored face, the earbuds, the tie, the key ring   // (act1 audit) crashIn k is the distance KEPT: 0.82 = an 18 % push, the head whole (the old 0.7 + a 1.4 m lens put the lens in his shoulder)
  ] };
  // L7 "The Ram always grabs the last one outside. Then it slams that door." the rule as a REPLAY of the hook (desaturated half):
  // the scoop on the line-0 lens a beat later; 'then': the BOOM at 'slams' with Mrs. Dove on its back, crash-in on 'slams'
  const off7a = W(7, 'grabs') - HC + 0.05, off7b = W(7, 'slams') - HIT;   // (act1 audit) the scoop lands ON 'grabs' (it was 0.85 s early: she was already behind the awning on the word)
  LN[7] = { ...DUSK, stage: (t, tag) => { const tau = t - (tag === 'slam' ? off7b : off7a); hookAt(tau); return { flash: 0.45, tau }; }, subs: [
    sp('replay', 0, (A, t) => SCOOPL(A.tau ?? t), { drift: DF, wide: 60, fov: 60, lmax: 12, beats: [crash([7, 'grabs'], 0.85)] }),   // (fix24) the hook's new close scoop lens on the replay clock (TAKESL lifted her behind the banner)   // (hunt1) crash-in on 'grabs' (as S02 on 'takes'): Mrs. Dove + the horn were ~5 % of the frame
    sp('slam', 'then', (A, t) => mv(BOOM[0], BOOM[1], BOOM[2], BOOM[3], W(7, 'then'), ST(8))(t), { drift: DD, wide: 50, fov: 70, lmax: 7, beats: [crash([7, 'slams'], 0.65)] }),
  ] };
  // L8 "Last spring, everybody made it in. It hit the door until dark." the door's horn dents close (dusk, the plaza empty, the
  // door shut); 'it': NIGHT flash: the Ram butting the closed door again and again (buttLoop, BOOM every 1.5 s), the plaza empty
  LN[8] = { lookOf: tag => (tag === 'night' ? NIGHT : DUSK), stage: (t, tag) => {
    if (tag === 'dents') { SET.door24({ open: 0, ...DIMd, refl: 0.14 }); return {}; }   // the mirror down: the dark crescents read
    SET.door24({ open: 0, ...DIMd }); const Bt = buttRoot(); const r = RAM.buttLoop(t - W(8, 'it') + 0.75, 0.35, { strikeRoot: Bt.root, ry: PI, ground: gyR, period: 1.5 }); RAM.pose({ ...r.pose, lookAt: DOOR() });
    const age = Math.min(...(r.hits || []).map(h => (t - W(8, 'it') + 0.75) - h).filter(a => a >= 0).concat([9])); const b = SET.boom24(age); SET.door24({ open: 0, ...DIMd, shake: b.shake, dent: 1 }); return {}; }, subs: [
    sp('dents', 0, (A, t) => mv(tn(-2.2, PLAT + 2.6, 167.6), tn(0, 4.3, 176), tn(-1.8, PLAT + 2.4, 168.6), tn(0, 4.3, 176), ST(8), W(8, 'it'))(t), { drift: DD, wide: 20, fov: 66 }),
    sp('night', 'it', (A, t) => mv(tn(14.5, 2.6, 166.4), tn(0, 4.8, 171.4), tn(13.8, 2.8, 166.9), tn(0, 4.8, 171.6), W(8, 'it'), ST(9))(t), { drift: DF, wide: 50, fov: 80 }),   // (act1 audit) side-on: the head + horns INTO the door (from the north-east the body hid it)
  ] };
  // L9 "Dad said, "It's angry it missed us."" NIGHT insert (last spring): Dad's face at the barred bank window, lit from inside
  LN[9] = { ...NIGHT, stage: (t) => { SET.door24({ open: 0, ...DIMd, dent: 1 }); const w = SET.MAP.BankWin24; chk('win', f3(w)); st('dad', v3(w.x, tn(0, PLAT, 0).y, w.z + 0.75), NORTH, t, 'worried_open'); return {}; }, subs: [
    sp('dad', 0, (A, t) => { const h = head('dad'); return mv(h.clone().add(v3(-0.4, 0.4, -4.1)), h.clone().add(v3(0, -0.4, 0)), h.clone().add(v3(-0.35, 0.35, -3.6)), h.clone().add(v3(0, -0.4, 0)), ST(9), ST(10))(t); }, { drift: DD, wide: 20, fov: 58, lmax: 5 }),   // (fix24) 1.4 m wider: the window frame, the bars, his plaid shoulders over the sill (the head alone filled the frame: a giant floating head)   // (act1 audit) Dad was tiny behind the bars + a column
  ] };
  // L10 "I pass the ice-cream truck, crushed flat. The Ram did that last summer." tracking with Daniel running uphill past the
  // crushed truck at the east kerb; the lens slides along the dent to the chrome panel peeking out (truck crush 1)
  LN[10] = { ...DUSK, stage: (t) => { SET.truck24({ crush: 1 }); run('dan', tn(1.0, 0, 106.5), NORTH, t - ST(10), { speed: 3.4, mood: 'brave' }); return {}; }, subs: [
    sp('truck', 0, (A, t) => mv(L(-3.4, 2.4, 104.5), L(3.2, 1.6, 100.5), L(-3.0, 1.7, 99.0), L(3.6, 1.5, 99.6), ST(10), ST(11))(t), { drift: DS, wide: 30, fov: 72 }),
    sp('crushed', 'crushed', (A, t) => mv(L(-3.5, 4.1, 94.0), L(4.0, 0.7, 100.3), L(-3.0, 3.7, 94.8), L(4.0, 0.7, 100.3), W(10, 'crushed'), ST(11))(t), { drift: DF, wide: 30, fov: 60, lmax: 12 }),   // (fix24) on 'crushed': high from the north-west, the whole truck with its roof caved in, Daniel running up past it toward the lens (behind him the truck read as a pale blur)
  ] };
  // L11 "Mia says it hates ice cream." GAG insert: Mia glaring at the truck (stiff-armed huff; crossed R6 arms cut the torso)
  LN[11] = { ...DUSK, stage: (t) => { SET.truck24({ crush: 1 }); SET.phones24(true); SET.glare24('mia', gp(-0.6, 97.6), -PI / 2 - 0.45 + PI, t, { gy: gyW }); return {}; }, subs: [
    sp('glare', 0, (A, t) => { const h = head('mia'); return mv(h.clone().add(v3(-2.6, -0.1, -2.4)), h.clone().add(v3(0.6, -0.3, 0.4)), h.clone().add(v3(-2.2, -0.05, -2.0)), h.clone().add(v3(0.6, -0.3, 0.4)), ST(11), ST(12))(t); }, { drift: DD, wide: 15, fov: 65 }),
  ] };
  // L12 "Bakery. Barber. It's the only road off the mountain. Straight to the bank." the count: Daniel passing the BAKERY window
  // (bread), the BARBER pole spinning; "it's": OVERHEAD, the street one ruler-straight line from the mountain gate to the bank
  LN[12] = { ...DUSK, stage: (t, tag) => { const z = tag === 'bakery' ? 70.6 : tag === 'barber' ? 55.0 : 60; /* (act1 audit) he passes THROUGH each window frame (73 / 50 ran him outside both) */ run('dan', tn(tag === 'barber' ? -5.4 : -3.2, 0, z), NORTH, t - ST(12), { speed: 3.4, mood: 'brave' }); return {}; }, subs: [
    sp('bakery', 0, (A, t) => { const B0 = T24.shops.BAKERY; const c = B0.grp.localToWorld(v3(B0.wxC, 1.3, 1.0)); return { P: L(0.6, 2.3, 69.0 - 1.0 * (t - ST(12))), L: c }; }, { drift: DS, wide: 30, fov: 72 }),
    sp('barber', 'barber', (A, t) => { const B0 = T24.shops.BARBER; const c = B0.grp.localToWorld(v3(B0.dx + 1.05, 2.3, -0.45)); return { P: L(0.8, 2.6, 52.5 - 1.2 * (t - W(12, 'barber'))), L: c }; }, { drift: DS, wide: 30, fov: 70 }),
    sp('overhead', "it's", (A, t) => mv(tn(0.01, 70, 228), tn(0, 0, 95), tn(0.01, 66, 222), tn(0, 0, 92), W(12, "it's"), ST(13))(t), { drift: DF, wide: 120, fov: 72, lmax: 300 }),   // (act1 audit) a HIGH OBLIQUE from above + behind the bank: the one straight road from the gate + the mountain down to the bank (the old top-down read as a map)
  ] };
  // ------------------------------------------------------------------------------------------------ install (as sl24.js)
  const LINES = [0, 12], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.lmax; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag);
      if (!spec) spec = ln.subs[0];
      const SB = (E.CUR.sub && E.CUR.sub.s && E.CUR.sub.s.tag === spec.tag) ? E.CUR.sub.s : sub[i].find(q => q.tag === spec.tag);
      const t = E.CUR.T ?? tt ?? E.T;
      const dry = !window.READY;
      if (T24.root) T24.root.visible = true;
      satRestore(); SET.worldReset24(); hideAll(); RAM.reset(); RAM.root.userData.qaHeldBy = null; SET.phones24(false); SET.keys24(false); SET.cape24(false); SET.truck24({ crush: 1 });
      let A = {};
      if (!dry) A = ln.stage(t, spec.tag) || {};
      const lk = ln.lookOf ? ln.lookOf(spec.tag, t) : ln;
      let P, Lk; try { ({ P, L: Lk } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = tn(0, 4, 150); Lk = tn(0, 4, 170); }
      { const g1 = gyW(P.x, P.z); if (P.y < g1 + 0.3) P.y = g1 + 0.3; }
      if (A.shake) P = P.clone().add(SET.rumble24(t, A.shake));
      { const dL = Lk.clone().sub(P), n = dL.length(), lm = spec.lmax ?? 7; if (n > lm) Lk = P.clone().addScaledVector(dL, lm / n); }
      look(lk.look, Lk); if (SET.frame24) SET.frame24(lk.look);
      if (A.sunDir) { E.sun.position.copy(Lk).add(A.sunDir.clone().setLength(80)); E.sun.target.position.copy(Lk); E.sun.target.updateMatrixWorld(); }
      if (A.flash) { const Lq = E.LOOKS[lk.look]; Lq.sat = lerp(SAT0[lk.look] ?? 1, 0.25, A.flash); }
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = Lk.toArray(); if (spec.fov) SB.fov = spec.fov;
      cam();
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act1(E) { return build(E); }
