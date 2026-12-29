// s24 "Get To The Bank" - ACT 3 (lines 26-37 = docs/shotlist.md S43-S64): the REFLECTION (26-27), the flash-cut montage + the
// top-down line (28-29), the decision + the awning (30-33), the Second Look (34), the ledge (35), the brown door (36), the sign (37).
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [26, 37], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl24.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): world24 + the GLB Ram are built
// idempotently (guards on SET.T24.truck / SET.door24 and SET.RAMG24, as sl24.js), nothing else is created at build. The hook
// sequence (hookAt: lines 0-1) is COPIED here for the replays in 28 (flash 1) and 34 (the Second Look + the scoop).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json (the USER'S
// REAL RECORDING: docs/VOICE_24_INSTALLED.md, never touched), never seconds. Lenses are re-solved every frame and written into the
// sub-shot's P / L before cam(), so the engine's beats (crash-ins) and drift ride on top. NO UI: only the engine's one-word captions.
import { world24, LAYOUT24, gh24 } from '../story/m24/world24.js';
import { ram24g } from '../story/m24/creature24.js';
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
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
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
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DN = { v: 0, yaw: 0, pitch: 0, push: 0, mode: 'wander' };   // no drift: the 33 lens sits in the pocket under the canvas, 0.3 m off the door
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.log('ACT3', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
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
  const DIM = { refl: 0.3, warp: 0.6, blur: 0.5 }, CLEAR = { refl: 0.92, warp: 0.12, blur: 0.0, con: 1.2 };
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
  const H = { vR: 5, vD: 4.0, Th: 3.4, uC: 0.31, uR: 0.76, fly: 2.4, lunge: 5.0, tl: 0.8 };   // (fix24) lunge 2.5 -> 5.0 m over tl 0.55 -> 0.8 s: the Ram stops 2.5 m further up the plaza, so the scoop + lift happen in open air north of the banner (z 170.2) and the awning (she was lifted INTO the banner plane, hidden behind it, the pole and the awning)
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
  // (hunt3: re-copied from act1.js 23:40 UTC: bags, openAt 0.3, RUNPATH + qaState, poly blend; keep the two copies the same)
  // (QA gate r3: act1 + this copy: H.vR 7 -> 5 (the Ram ~4 m behind her at frame 0, was 11 m) and doveRun faces her DOWNHILL (ry PI,
  // a glance back by headY): she ran backwards (ry 0 = facing the Ram) all through the hook)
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
  const HOOKLENS = t => { const hc = RAM.headC(); return { P: hc.clone().add(v3(-3.4, 2.1, -2.6)), L: hc.clone().add(v3(-0.9, -1.2, 14)) }; };
  const TAKES = [tn(-14, 9.0, 150), tn(-1, 4.0, 167), tn(-13, 8.4, 152), tn(-1, 4.3, 167.5)];
  const BOOM = [tn(8.0, 2.4, 163.0), tn(0.2, 5.6, 175.4), tn(7.4, 2.8, 164.0), tn(0.2, 5.8, 175.0)];   // (hunt3) act1's S04 lens: the forehead INTO the door
  const ray = new THREE.Raycaster();
  const doorPt = (x, y, o = {}) => { SET.door24({ open: 0, ...o }); ray.set(tn(x, y, 168), v3(0, 0, 1)); ray.far = 20; const h = ray.intersectObject(T24.door.disc, true).filter(q => q.object.visible && q.object.isMesh)[0]; if (!h) return null;
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.z > 0) n.negate(); return { p: h.point.clone(), n }; };
  // ================================================================================================ ACT 3 (lines 26-37)
  // 26-29: THE REVEAL in slow motion (a moment of seeing): the kids ten steps from the door (z 166), the Ram right behind on the line
  const KZ26 = 166.2;
  const reveal = (t, slow = 0.15, o = {}) => { const tt = (t - ST(26)) * slow; SET.runHand24('dan', 'mia', tn(-0.4, 0, KZ26), SOUTH, tt, { side: 1, gy: gyW, speed: 0.7 });
    { const qz = new THREE.Quaternion(); CH.dan.P.LegL.quaternion.premultiply(qz.setFromAxisAngle(v3(0, 0, 1), -0.05)); CH.dan.P.LegR.quaternion.premultiply(qz.setFromAxisAngle(v3(0, 0, 1), 0.05)); CH.dan.g.updateMatrixWorld(true); }   /* (hunt3) 3 deg out: the slow-mo stride brushed his knees (qa22 limb LegL|LegR 91.27, d 0.03) */
    const rz = KZ26 - 12.0 + 0.7 * tt; RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 120), ry: PI, s: rz - 120, ground: gyR }), lookAt: DOOR() });
    SET.door24({ open: 0.0, ...CLEARd, ...(o.door || {}) }); };
  // L26 "Ten steps from the door, I see it. The Ram. In the steel." Music cuts. Daniel's POV, close now: in the steel door the whole
  // street and the Ram, big and clear for the first time (refl 0.92, the first glint allowed); 'the#1': slow push on the reflection
  LN[26] = { ...DUSK, stage: (t) => { reveal(t, 0.15, { door: { glint: 0.22, gpos: 0.25 + 0.08 * (t - ST(26)) } }); return {}; }, subs: [
    sp('pov', 0, (A, t) => { const h = head('dan'); return { P: h.clone().add(v3(0.2, 0.1, 0.5)), L: tn(0, 4.2, 176) }; }, { drift: DD, wide: 50, fov: 70, lmax: 9 }),
    sp('steel', 'the#1', (A, t) => mv(tn(0.4, 3.3, 169.5), tn(0, 4.3, 176), tn(0.3, 3.6, 171.2), tn(0, 4.4, 176), W(26, 'the', 1), ST(27))(t), { drift: DD, wide: 40, fov: 62 }),
  ] };
  // L27 "Its head is down. Not at us. At the Ram in the door." close on the reflection: the lowered head + eyes fixed on the door,
  // the two kids small and off to the side in the steel: a second Ram staring back
  LN[27] = { ...DUSK, stage: (t) => { reveal(t, 0.15); return {}; }, subs: [
    sp('refl', 0, (A, t) => mv(tn(0.35, 3.6, 171.0), tn(0.0, 4.3, 176), tn(0.3, 3.8, 172.4), tn(0.0, 4.25, 176), ST(27), ST(28))(t), { drift: DD, wide: 40, fov: 55 }),
  ] };
  // L28 "Rams fight other rams. It's not chasing us. It's chasing the door." FLASH CUTS inside one segment (0.3 s each, keyed to
  // 'rams'): the BOOM after Mrs. Dove (1), the night butt (8), the SHINY truck with a Ram in its chrome, then CRUNCH (10);
  // "it's": side-on low: the Ram's lowered head aimed past the kids at the door (they are just on its line)
  // the four flash cuts are real sub-shots keyed on 'Rams' / 'fight' / 'other' / 'rams.' (cut one frame before each word)
  const FL28 = () => [W(28, 'rams') - 0.05, W(28, 'fight') - 0.04, W(28, 'other') - 0.04, W(28, 'rams', 1) - 0.04, W(28, "it's")];
  const flash28 = t => { const F = FL28(); for (let k = F.length - 2; k >= 0; k--) if (t >= F[k]) return k; return 0; };
  const FLASHLENS = (A, t) => { const k = A.fk ?? flash28(t); if (k === 0) return mv(BOOM[0], BOOM[1], BOOM[2], BOOM[3], FL28()[0], FL28()[1] + 0.6)(t); if (k === 1) return { P: tn(12.5, 5.2, 158.5), L: tn(0, 4.6, 172.5) };
      return { P: L(-5.0, 4.6, 89.5), L: L(1.0, 4.4, 99.5) }; };   // (hunt3) flash 3 + 4: back + up: the shiny truck AND the Ram's lowered head at its chrome side (the old lens saw the truck only)
  LN[28] = { lookOf: (tag, t) => (tag === 'flash' && flash28(t) === 1 ? NIGHT : DUSK), stage: (t, tag) => {
    if (tag === 'flash') { const k = flash28(t), F = FL28(), u = t - F[k];
      if (k === 0) { hookAt(HIT + 0.05 + u, { bags: false }); return { flash: 0.5, fk: k }; }
      if (k === 1) { const Bt = buttRoot(); const r = RAM.buttLoop(0.35 + 1.5 + u - 0.05, 0.35, { strikeRoot: Bt.root, ry: PI, ground: gyR, period: 1.5 }); RAM.pose({ ...r.pose, lookAt: DOOR() }); SET.door24({ open: 0, ...DIMd, dent: 1 }); return { flash: 0.5, fk: k }; }
      // the truck: shiny, a Ram reflected in its chrome side (mirror), then the CRUNCH from F[3]
      const kc = k === 2 ? 0 : sm(F[3], F[3] + 0.25, t); SET.truck24({ crush: kc, mirror: 0 });   // (hunt3) no Reflector: from any lens that sees the Ram it mirrored the shop signs (CAFE backwards); the chrome stays shiny
      RAM.pose({ p: rp(-9.0, 100.2 - 0.6 * u), ry: -PI / 2, ground: gyR, ...RAM.HEADLOW, lookAt: tn(3, 3, 99.5) }); return { flash: 0.35, fk: k }; }
    reveal(t, 0.15); return {}; }, subs: [
    sp('flash', 0, FLASHLENS, { drift: DD, wide: 50, fov: 75 }),
    sp('flash', 'fight', FLASHLENS, { drift: DD, wide: 50, fov: 75 }),
    sp('flash', 'other', FLASHLENS, { drift: DD, wide: 50, fov: 75 }),
    sp('flash', 'rams#1', FLASHLENS, { drift: DD, wide: 50, fov: 75 }),
    sp('line', "it's", (A, t) => mv(tn(-10.4, 3.2, 163.6), tn(0, 4.7, 165.8), tn(-10.9, 3.5, 164.4), tn(0, 4.9, 166.2), W(28, "it's"), ST(29))(t), { drift: DF, wide: 40, fov: 76, lmax: 12 }),
  ] };
  // L29 "And Mr. Platt wipes it shiny every morning. We're standing right in between." flash: Mr. Platt's rag circling the steel
  // (now it shines, glint allowed); "we're": the TOP-DOWN diagram: the Ram, Daniel + Mia, the door all on one straight line
  LN[29] = { ...DUSK, stage: (t, tag) => { if (tag === 'rag') { const D = doorPt(-0.6, 3.0, { ...CLEARd, glint: 0.5, gpos: 0.3 + 0.2 * (t - ST(29)) }); SET.keys24(true); if (D) SET.wipe24('platt', { c: D.p, n: D.n }, t, { gy: gyW, twist: 0.35, headYaw: 0.6 }); return { flash: 0.45 }; }
    reveal(t, 0.15); SET.chargeLine24(sm(W(29, "we're"), W(29, "we're") + 0.6, t)); T24.chargeLine.scale.x = 3.5; return {}; }, subs: [
    sp('rag', 0, (A, t) => mv(tn(2.1, 3.4, 175.35), tn(-0.4, 3.15, 175.3), tn(1.9, 3.35, 175.4), tn(-0.4, 3.15, 175.3), ST(29), W(29, "we're"))(t), { drift: DD, wide: 10, fov: 58, lmax: 6 }),   // (QA gate fix24) L.z 175.55 -> 175.3, P 0.15-0.2 m farther east: his face was cut by the right frame edge (92.6-94.4)   // (fix24) from his LEFT (east), in front of the steel: his bored face turned to the lens (wipe24 twist / headYaw), the rag circling on the shiny steel (the old lens from behind showed his face only in the reflection)
    sp('top', "we're", (A, t) => mv(tn(0, 25, 163.0), tn(0, 0, 165.8), tn(0, 21.5, 163.4), tn(0, 0, 166.0), W(29, "we're"), ST(30))(t), { drift: DF, wide: 40, fov: 70, lmax: 40 }),
  ] };
  // L30 "So I break the rule. I don't run inside." Daniel stops at the foot of the steps, fists closed, decided (face 30 %); Mia
  // pulling at him toward the door
  LN[30] = { ...DUSK, stage: (t) => { SET.door24({ open: 0.04, ...CLEARd }); st('dan', tn(7.0, 0, 172.6), 0.15, t, 'decided', { fists: true }); st('mia', tn(8.4, 0, 172.6), WEST, t, 'pant', { pant: true }); groundStair('dan'); groundStair('mia');   // (hunt3) at the L31 shove spots (east steps, by the alley): they stood at the door centre and were 7 m east one frame later
    approach33(t); return {}; }, subs: [
    sp('decide', 0, (A, t) => { const h = head('dan'); return mv(h.clone().add(v3(-1.2, -0.1, -3.8)), h.clone().add(v3(0.6, -0.35, 0.4)), h.clone().add(v3(-1.0, -0.1, -3.2)), h.clone().add(v3(0.6, -0.35, 0.4)), ST(30), ST(31))(t); }, { drift: DD, wide: 20, fov: 62 }),   // (hunt3) west of the banner pole (7.8, 170.2): it stood in the lens
  ] };
  // L32 "It slams flat over the door. The other Ram is gone." THWUMP: the striped panel drops flat over the whole door (awningDrop24
  // from 'slams'-0.4) and Daniel drops under it between canvas and steel (cower24); wide: no steel visible, the Ram arriving
  const tDrop = W(32, 'slams') - 0.35;
  // 30-32: the Ram is the skid's own gallop (11 m/s, from far up the street: out of every lens until 32 'the#1')
  const approach33 = t => { const e = end33(), tS = W(33, 'skids') - 0.15, sk = { endP: e.p, ry: PI, v0: 11, dur: 1.0, ground: gyR }, from = RAM.skidFrom(sk);
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from, ry: PI, s: 11 * (t - tS), ground: gyR }), lookAt: DOOR() }); };
  const canvasPl = () => ({ p: tn(0, 8.6, 175.7), n: v3(0, -Math.sin(0.19), Math.cos(0.19)), clr: 0.06 });
  const COW = () => tn(-1.4, 0, 175.2);
  let PROF31 = null;   /* (hunt3) the ground profile of the dash from the latch to the door (cached once) */
  const cower = t => { const D = doorPt(-1.4, 2.2, CLEAR); const p = COW(); SET.cower24('dan', p, -PI / 2, t, { gy: gyW, planes: [canvasPl(), { p: D ? D.p : tn(0, 0, 175.9), n: v3(0, 0, -1), clr: 0.05 }] }); };
  // L31 "I shove Mia into the alley, jump, and yank down the bank's big striped awning." the shove (shove24: his arm flat on her near
  // arm) and her tumble onto the flat box pile (tumble24); 'jump': he jumps to the rope latch on the west column and yanks it
  // (jumpYank24), the latch lets go, the panel starts to swing
  const t31 = W(31, 'shove') - 0.1;
  const box31 = () => { const bt = T24.boxTop(); return bt.clone().setY(SET.gyRay24(bt.x, bt.z, bt.y + 0.3) + 0.015); };   // +1.5 cm: her lying body sank 3.1 cm (tolerance 3) into the crate lids
  const mia31 = t => SET.tumble24('mia', tn(8.4, 0, 172.6), -PI / 2, box31(), t, t31, { head: v3(0, 0, 1), gy: gyW, up: 0, upDur: 0.5 });   // (fix24) up 0 / upDur 0.5: she sits up as she lands (from the plaza lens she lay feet-first: only her shoe soles read on 'alley')
  const latchP = () => { const lt0 = T24.latch.getWorldPosition(v3()), tip = SET.awning24(0).tip; return lt0.clone().add(v3(0.15, 0.25, -0.12)).lerp(tip, 0.01); };
  // (hunt3) the jump spot J (the latch, WEST column) is 11.5 m from the shove spot (east, by the alley): he stood at the shove spot
  // to the cut and jumped at J one frame later. Now he turns and RUNS west after the shove (out of the 'shove' lens by the cut), is
  // seen running in to J in the 'jump' lens (an ellipsis across the cut, never on screen twice) and jumps from 'jump' + 0.15 (the
  // grab lands on 'yank'). cues.js: the jump swish moved with it (['jump', 0.15]).
  const tJ = W(31, 'jump') + 0.15, VR31 = 4.2, SHV31 = tn(7.45, 0, 172.65), J31 = tn(-4.0, 0, 173.5), RY31 = Math.atan2(-(J31.x - SHV31.x), -(J31.z - SHV31.z));
  const run31 = (p0, d, ry = RY31) => { run('dan', p0, ry, 0, { dist: d, dist0: 0, speed: VR31, amp: 0.8, mood: 'brave' }); groundStair('dan'); };
  // the awning: the latch lets go on 'yank' (a 5 % creak), the panel DROPS from tDrop (awningDrop24: 0.4 s + the THWUMP settle)
  const awn = t => { const r = SET.awningDrop24(t - tDrop); SET.awning24(Math.max(r.k, 0.05 * ramp(t, W(31, 'yank'), 0.5)), { bounce: r.bounce }); return r; };
  // Daniel 31-33: the jump + yank on the rope (jumpYank24 from 'jump'), then a dash up the steps to the middle of the door (E.walk,
  // eased in 0.3 s) and the cower under the falling canvas (cower24, eased in 0.35 s)
  // the dash up the steps: groundFeet's toe probe met the next riser (he hovered 0.44 m, qa22 float). Ground on the lowest leg corner
  // over the tread under IT: one sole always on its tread, no corner of either leg under the stone.
  const groundStair = (id, liftOnly = false) => { const gr = gyW(CH[id].g.position.x, CH[id].g.position.z); let g = Infinity; for (const k of ['LegL', 'LegR']) { const Bx = SET.partBox(id, k); for (let i = 0; i < 8; i++) { const c = Bx.c.clone(); Bx.ax.forEach((x, j) => c.addScaledVector(x, (i >> j & 1 ? 1 : -1) * Bx.h[j])); const gc = gyW(c.x, c.z); if (gc - gr < 0.36) g = Math.min(g, c.y - gc); } }   // one riser (0.3 m) counts; the column plinth next to the jump spot (0.5 m up) does not (it lifted him 0.78 m in a frame)
    if (isFinite(g) && (!liftOnly || g < 0)) { CH[id].g.position.y -= g; CH[id].g.updateMatrixWorld(true); } };
  /* (hunt3) lower-only grounding over the tread he stands on: corners over a HIGHER tread (a toe over the next riser) are ignored */
  const groundLow = id => { const gr = gyW(CH[id].g.position.x, CH[id].g.position.z); let g = Infinity; for (const k of ['LegL', 'LegR']) { const Bx = SET.partBox(id, k); for (let i = 0; i < 8; i++) { const c = Bx.c.clone(); Bx.ax.forEach((x, j) => c.addScaledVector(x, (i >> j & 1 ? 1 : -1) * Bx.h[j])); const gc = gyW(c.x, c.z); if (gc <= gr + 0.05) g = Math.min(g, c.y - gc); } }
    if (isFinite(g) && g > 0) { CH[id].g.position.y -= g; CH[id].g.updateMatrixWorld(true); } };
  /* (hunt3) grounding the way qa22 measures it: each leg's LOWEST corner against the ground right under it, the lower leg wins
     (groundStair takes the min over all corners, so a toe over the next riser lifted him off the step: float on the dash up the steps) */
  const groundQA = id => { const gr = gyW(CH[id].g.position.x, CH[id].g.position.z); let g = Infinity; for (const k of ['LegL', 'LegR']) { const Bx = SET.partBox(id, k); let lo = null; for (let i = 0; i < 8; i++) { const c = Bx.c.clone(); Bx.ax.forEach((x, j) => c.addScaledVector(x, (i >> j & 1 ? 1 : -1) * Bx.h[j])); if (!lo || c.y < lo.y) lo = c; } const gc = gyW(lo.x, lo.z); if (gc - gr < 0.36) g = Math.min(g, lo.y - gc); }
    if (isFinite(g)) { CH[id].g.position.y -= g; CH[id].g.updateMatrixWorld(true); } };
  const danAwn = t => { const tW0 = W(31, 'awning') - 0.2, tW1 = tDrop + 0.25, J = tn(-4.0, 0, 173.5), C = COW();
    // jumpYank24's rope reach swings the arm ~1.5 rad in its 0.12 s ramp and lets go in one frame at ta + 0.05 (qa22 snaps 0.87 /
    // 0.79 rad + the arm through his head). Here the arms are slerped instead: FK -> the grab pose (reach at the apex ta) over
    // 0.33 s, held on the rope to ta + 0.05, then back to FK over 0.35 s. (He faces the latch, west: the arm reaches forward-left.)
    const jy = tt => SET.jumpYank24('dan', J, PI / 2, latchP(), tt, tJ, { gy: gyW });
    // + the raised rope arm still grazed his head / torso and cast22's arm net toggled on and off (snaps): the rope arm (ArmL
    // here) is swung further OUT, away from his torso, in the plane of the arm and its shoulder's outward side (so it is 'out'
    // whether the arm hangs or is raised; a fixed-axis roll is out for one and IN for the other): 0.6 rad for the jump + 0.3 on
    // the grab, eased in before tJ (inside the shove sub-shot, which does not use this pose; the cast24 arm raise from tJ + 0.05
    // is 2.8 rad in 0.2 s and nothing is added to it), eased out as the yank brings the arm down (ta + 0.1 .. ta + 0.6).
    const abduct = (k, ang) => { const ch = CH.dan, J = ch.P[k]; if (Math.abs(ang) < 1e-4) return; ch.g.updateMatrixWorld(true);
      const S = J.getWorldPosition(v3()), Tq = ch.P.Torso.getWorldQuaternion(new THREE.Quaternion()), qW = J.getWorldQuaternion(new THREE.Quaternion());
      const d = v3(0, -1, 0).applyQuaternion(qW).normalize(), up = v3(0, 1, 0).applyQuaternion(Tq), o = S.sub(ch.P.Torso.getWorldPosition(v3()));
      o.addScaledVector(up, -o.dot(up)).normalize(); const ax = d.clone().cross(o); if (ax.lengthSq() < 1e-6) return; ax.normalize();
      const pW = J.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); J.quaternion.copy(pW.multiply(new THREE.Quaternion().setFromAxisAngle(ax, ang)).multiply(qW)); ch.g.updateMatrixWorld(true); };
    const jump = () => { const tt = Math.min(t, tW0), r = jy(tt), TA = Math.max(0.3, 2 * Math.sqrt(2 * r.H / 9.8)), ta = tJ + 0.15 + TA / 2;
      const a = ta - 0.33, c = ta + 0.05, d = ta + 0.4, out = (w = 0) => abduct('ArmL', 0.6 * sm(tJ - 0.35, tJ + 0.05, tt) * (1 - sm(ta + 0.1, ta + 0.6, tt)) + 0.3 * w);
      if (tt <= a || tt >= d) { out(); return; }
      const AR = ['ArmL', 'ArmR'], grab = () => AR.map(k => CH.dan.P[k].quaternion.clone());
      let base = grab(); jy(ta); const Qr = grab();
      if (tt >= ta - 0.125 && tt < c) { jy(ta - 0.125); base = grab(); }
      jy(tt); const w = tt < ta ? sm(a, ta, tt) : tt < c ? 1 : 1 - sm(c, d, tt);
      AR.forEach((k, i) => CH.dan.P[k].quaternion.copy(base[i]).slerp(Qr[i], w)); out(w); };
    const walkAt = tt => { E.walk('dan', gp(J.x - T0.x, J.z - T0.z), gp(C.x - T0.x, C.z - T0.z), sm(tW0, tW1, tt), tt, { speed: 7, calm: true, face: 'scared' }); groundQA('dan'); return CH.dan.g.position.y; };
    /* (hunt3) up the steps: per-frame grounding popped him a riser (0.28 m) in ONE frame whenever the lower leg changed tread. The body
       now rides a smooth profile along the path (the highest tread within 0.5 m, eased over 0.5 m) and he bounds up each riser:
       feet never below a tread; while he is above the per-leg ground (the bound) qa22 is told 'air' */
    const Lp = Math.hypot(C.x - J.x, C.z - J.z), gAt = s => { const f = Math.min(1, Math.max(0, s / Lp)); return gyW(J.x + (C.x - J.x) * f, J.z + (C.z - J.z) * f); };
    if (!PROF31) { PROF31 = []; for (let s = -1.0; s <= Lp + 1.0001; s += 0.05) PROF31.push(gAt(s)); }
    const prof = s => PROF31[Math.min(PROF31.length - 1, Math.max(0, Math.round((s + 1.0) / 0.05)))];
    const mx = s => { let m = -Infinity; for (let k = -10; k <= 10; k++) m = Math.max(m, prof(s + k * 0.05)); return m; };
    const yb = s => { let a2 = 0; for (let k = -5; k <= 5; k++) a2 += mx(s + k * 0.05); return a2 / 11; };
    const walk = () => { walkAt(t); const yQA = CH.dan.g.position.y, y = Math.max(yQA, yb(Lp * sm(tW0, tW1, t)) + 0.02); CH.dan.g.position.y = y; CH.dan.g.updateMatrixWorld(true); if (y - yQA > 0.03) SET.qaState22('dan', 'air'); };
    if (t < tJ) { const rin = () => run31(J31, -VR31 * (tJ - t)); if (t < tJ - 0.25) rin(); else { SET.mix22(['dan'], ramp(t, tJ - 0.25, 0.25), rin, jump); groundStair('dan'); } }
    else if (t < tW0) jump(); else if (t < tW0 + 0.3) { SET.mix22(['dan'], ramp(t, tW0, 0.3), jump, walk); { const y0 = CH.dan.g.position.y, y = Math.max(y0, yb(Lp * sm(tW0, tW1, t)) + 0.02); CH.dan.g.position.y = y; CH.dan.g.updateMatrixWorld(true); if (y - y0 > 0.03) SET.qaState22('dan', 'air'); } }   /* the same stair profile floor in the blend (a re-ground popped him a riser) */ else if (t < tW1) walk(); else if (t < tW1 + 0.35) { SET.mix22(['dan'], ramp(t, tW1, 0.35), walk, () => cower(t)); groundStair('dan', true); } else cower(t);
  };
  LN[31] = { ...DUSK, stage: (t, tag) => { SET.door24({ open: 0.04, ...CLEARd }); mia31(t);
    if (tag === 'shove') { const shv = () => SET.shove24('dan', 'mia', Math.min(t, t31 + 1.0), t31, { gy: gyW, dir: v3(1, 0, 0), herAt: tt => mia31(tt) });
      const tR0 = t31 + 0.45, x = t - tR0, d = x < 0.3 ? 0.5 * (VR31 / 0.3) * x * x : VR31 * (x - 0.15);   // off west after the shove (0.3 s to full speed)
      if (t < tR0) shv(); else if (t >= tR0 + 0.3) { run31(SHV31, d, PI / 2); groundStair('dan'); } else { SET.mix22(['dan'], ramp(t, tR0, 0.3), shv, () => run31(SHV31, d, PI / 2)); groundLow('dan'); } }   /* no re-ground in the mix: the shove lunge has a toe over the next riser and groundStair lifted him 0.28 m (qa22 float); both ends are grounded */   /* due west along the 0.6 m tread (z 172.0-173.0): a diagonal crossed the riser mid-stride, one foot over the lower step (qa22 float) */
    else { danAwn(t); awn(t); }
    approach33(t); return {}; }, subs: [
    sp('shove', 0, (A, t) => mv(tn(12.6, 3.3, 167.4), tn(9.0, 1.5, 173.2), tn(10.4, 3.5, 170.7), tn(11.2, 1.45, 173.8), W(31, 'shove'), W(31, 'jump'))(t), { drift: DS, wide: 16, fov: 62 }),   // (fix24) the lens follows her flight into the alley and ends high in front of the pile: she lands and sits up dazed ON the flat boxes, face to the lens (it drifted east to the alley's corner wall: only her soles read)
    sp('jump', 'jump', (A, t) => mv(tn(-7.5, 2.6, 167.5), tn(-4.3, 3.6, 173.6), tn(-7.8, 2.8, 168.2), tn(-4.3, 3.8, 173.6), W(31, 'jump'), ST(32))(t), { drift: DS, wide: 16, fov: 70 }),
  ] };
  LN[32] = { ...DUSK, stage: (t) => { SET.door24({ open: 0, ...CLEARd }); awn(t); danAwn(t);
    SET.tumble24('mia', tn(8.4, 0, 172.6), -PI / 2, box31(), t, t31, { head: v3(0, 0, 1), gy: gyW, up: 0, upDur: 0.5 });
    approach33(t); return { shake: t > tDrop + 0.4 && t < tDrop + 0.9 ? 0.6 : 0 }; }, subs: [
    sp('slam', 0, (A, t) => mv(tn(9.0, 3.6, 159.5), tn(0, 5.0, 175), tn(8.6, 3.5, 160.5), tn(0, 5.0, 175), ST(32), W(32, 'the', 1))(t), { drift: DD, wide: 30, fov: 72, lmax: 10, beats: [crash([32, 'slams'], 0.3)] }),
    sp('gone', 'the#1', (A, t) => mv(tn(9.0, 4.0, 150.0), tn(0, 4.6, 172), tn(8.2, 4.2, 152.0), tn(0, 4.8, 172), W(32, 'the', 1), ST(33))(t), { drift: DF, wide: 50, fov: 80 }),
  ] };
  // L33 "The Ram skids to a stop, nose on the canvas. Sniff. Snort. It walks home." the skid with hoof sparks (RAM.skid / sparks),
  // the nose ON the canvas (noseSolve 0.015 m) inches above Daniel cowering under it; 'sniff': sniff, snort, then it backs off,
  // turns and walks calmly home (walkHome)
  const canvasPlane = () => { SET.awning24(1); const awn = T24.awning; awn.updateMatrixWorld(true); const n = v3(0, 0, -1).transformDirection(awn.matrixWorld).normalize();
    const hy0 = awn.getWorldPosition(v3()).y, a = awn.rotation.x; return { n, P0: awn.localToWorld(v3(0, -3, -0.12)), at: y => awn.localToWorld(v3(0, -(hy0 - y) / Math.cos(a), -0.12)) }; };
  const distTo = (C, p) => C.n.dot(p.clone().sub(C.P0));
  const NOSEP = { neck: [0.5, 0], head: [-0.05, 0, 0], ear: 0.3, flare: 0.5 };
  let E33 = null;
  const end33 = () => { if (E33) return E33; const C = canvasPlane(); const tgt = C.at(6.0 + T0.y); tgt.y = 6.0 + T0.y; let P = { p: rp(0, 166), ry: PI, ground: gyR, ...NOSEP }; P = RAM.noseTo(P, tgt); RAM.pose(P);
    E33 = { p: P.p.clone(), head: P.head[0], tgt }; chk('end33', f3(E33.p)); RAM.reset(); return E33; };
  const noseSolve = (P, C, clr) => { let lo = P.head[0] - 0.6, hi = P.head[0] + 0.6; const f = h => { RAM.pose({ ...P, head: [h, P.head[1] || 0, P.head[2] || 0] }); return distTo(C, RAM.noseTip()) - clr; };
    let flo = f(lo), fhi = f(hi); if (flo * fhi > 0) { const h = flo > fhi ? lo : hi; f(h); return h; }
    for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2, fm = f(m); if (fm * flo > 0) { lo = m; flo = fm; } else hi = m; } f(hi); return hi; };
  const canvas33 = t => { const C = canvasPlane(), e = end33();
    const tS = W(33, 'skids') - 0.15, D = 1.0, v0 = 11, tN = W(33, 'nose') + 0.1, tSn = W(33, 'sniff'), tSt = W(33, 'snort');
    const sk = { endP: e.p, ry: PI, v0, dur: D, ground: gyR }; const from = RAM.skidFrom(sk);
    const g = RAM.charge({ gait: 'gallop', from, ry: PI, s: v0 * (t - tS), ground: gyR }), k = RAM.skid(t, tS, sk), w = sm(tS, tS + 0.3, t);
    let P = t < tS ? g : RAM.mix(g, k, w); P = { ...P, p: (t < tS ? g.p : w < 1 ? g.p.clone().lerp(k.p, w) : k.p), ground: gyR };
    const wN = sm(tN - 0.45, tN, t); P.neck = [lerp(P.neck[0], NOSEP.neck[0], wN), 0]; P.head = [lerp(P.head[0], e.head, wN), 0, 0];
    const sn = RAM.sniffAt(t, tSn, 0.36), so = RAM.snort(t, tSt); P.flare = Math.max(P.flare || 0, (sn.flare || 0) * sm(tSn, tSn + 0.25, t), so.flare); P.ear = Math.max(P.ear || 0, so.ear, 0.3);
    P.lookAt = e.tgt; if (RAM.sparks) RAM.sparks(t, tS, { ...sk, from });
    const clr = 0.015 + (1 - wN) * 2.5 + 0.32 * (so.flare / 1.3);
    if (wN > 0) noseSolve(P, C, clr); else RAM.pose(P); };
  const home33 = t => { const e = end33(), back = 2.8, tB = W(33, 'it') - 0.35, t1 = tB + 0.95; /* (hunt3) t1 + 1.25 -> 0.95: it turns for home on 'walks' */ let P; const wb = sm(tB + 0.3, t1, t);
    if (t < t1) { const g = RAM.gait({ gait: 'walk', from: e.p, ry: PI, s: -back * wb, s0: -back, sEnd: 0, ground: gyR, G: { L: 3.0 } }); P = { ...g, neck: [lerp(NOSEP.neck[0], RAM.CALM.neck[0], wb), 0], head: [lerp(e.head, RAM.CALM.head[0], wb), 0, 0], lidAll: lerp(0, RAM.CALM.lidAll, wb), ear: RAM.CALM.ear }; }
    else { const B0 = e.p.clone().add(v3(0, 0, -back)); const path = RAM.arcPath({ from: B0, ry0: PI, r: 6.5, ang: PI }); const x = t - t1, s = 2.2 * (x < 0.7 ? x * x / 1.4 : x - 0.35); P = RAM.walkHome({ path, s, s0: 0, ground: gyR }); }
    RAM.pose(P); };
  LN[33] = { ...DUSK, stage: (t, tag) => { SET.door24({ open: 0, ...CLEARd }); SET.awning24(1); cower(t); SET.tumble24('mia', tn(8.4, 0, 172.6), -PI / 2, box31(), t, t31, { head: v3(0, 0, 1), gy: gyW, up: 0, upDur: 0.5 });
    if (t < W(33, 'it') - 0.35) canvas33(t); else home33(t); return {}; }, subs: [
    sp('skid', 0, (A, t) => mv(tn(9.5, 2.6, 164.5), tn(0, 5.5, 176), tn(9.0, 2.6, 165.5), tn(0, 5.5, 176), ST(33), W(33, 'sniff'))(t), { drift: DS, wide: 45, fov: 76, lmax: 20 }),
    sp('under', 'sniff', (A, t) => mv(tn(3.2, 2.65, 175.5), tn(-1.4, 2.0, 175.1), tn(3.15, 2.6, 175.5), tn(-1.4, 1.95, 175.1), W(33, 'sniff'), W(33, 'it'))(t), { drift: DN, wide: 14, fov: 52 }),   // in the pocket's open east end, over his head: the -x ray leaves the pocket (qa22 boxed-in)
    sp('snort', 'snort', (A, t) => { const h = RAM.headC(); return { P: h.clone().add(v3(6.2, -0.9, 0.2)), L: h.clone().add(v3(0, -0.7, 1.3)) }; }, { drift: DF, wide: 20, fov: 58, lmax: 8 }),   // (hunt3) the snort itself: the nose flaring on the canvas (it was heard only, from under it)
    sp('home', 'it', (A, t) => { const r = RAM.root.position.clone().add(v3(0, 4.5, 0)), k = eio((t - W(33, 'it')) / (ST(34) - W(33, 'it'))); return { P: tn(10.0 - 1.0 * k, 7.0 + 0.5 * k, 142.0 + 1.0 * k), L: tn(0, 5.0, 166.0) }; }, { drift: DF, wide: 45, fov: 62, lmax: 40 }),   // (hunt3) a wide from up the street (north-east): the whole Ram backing off the canvas and turning for home (the old lens cut its head; any lens at the bank was inside its wool)
  ] };
  // L34 "Then I saw it again. From behind the Ram, the door grows huge. Mrs. Dove was just in the way." THE SECOND LOOK: shot 0
  // replayed from BEHIND the Ram, over its horns (the story clock tau mapped so the scoop lands on 'mrs'): the CLEAR mirror, its
  // own reflection growing huge, head lowered right back at it; 'mrs': Mrs. Dove runs into the middle of the line, scooped by accident
  const off34 = W(34, 'mrs') + 0.1 - HC;
  // the 34 replay starts at tau -0.74 (before act1's frame 0): no bags (bagsAt hangs them in the air before tau -0.35 and one fell
  // 0.7 m in a frame through her arm) and no run-in townsfolk (their RUNPATH corner (-3.4, 173.4) is on the column plinth: v3 / v8
  // jumped 0.7-1.4 m up onto it in one frame, qa22). The door gap (openAt) is kept.
  // (fix24) COPY of act1's SCOOPL (the hook's close scoop lens: 5-7 m north-west of her, riding up with her torso); keep in step with act1
  const SCOOPL = t => { const k = eio((t - W(0, 'it')) / (W(1, 'bus') - W(0, 'it'))), c = torsoC(DOVE), h = RAM.headC();
    return { P: tn(-7.6 + 0.6 * k, 0, 162.9 + 0.3 * k).setY(Math.max(T0.y + 2.0, 0.8 * c.y + 0.2 * T0.y + 1.0) + 2.0), L: c.clone().lerp(h, 0.22).add(v3(0, 0.35, 0)) }; };   // (QA gate fix24) +2.0 m: at the old height the awning's front rail ran exactly into the Ram's eye (3.9-4.6 s, L7 29.0, L34 114.3-114.9: a pole skewering the eye)
  LN[34] = { ...DUSK, stage: (t) => { const tau = t - off34; hookAt(tau, { bags: false, haul: false, door: { ...CLEAR, glint: 0.4, gpos: 0.5, open: 0.03 } }); return { flash: 0.35 }; }   /* (QA gate r1) the hook's openAt (0.3 ajar until HIT - 1) turned the steel ~26 deg away from the street, so the Second Look's door mirrored the plaza houses and never the Ram: here the door is held shut (a hair open, constant over the line: no step), and the Ram's own reflection fills it on 'huge' */, subs: [
    sp('behind', 0, (A, t) => { const hc = RAM.headC(); return { P: hc.clone().add(v3(3.4, 1.5, -4.6)), L: tn(2.2, 5.0, 176) }; },   /* (QA gate r3) aimed 2.2 m east: with the Ram now 4 m behind her (vR 5) Mrs. Dove was a cut lilac arm in the bottom-right corner (109.8-110.3); she now stays out of frame below the horns until the 'mrs' sub, seen only in the door's reflection */ { drift: DS, wide: 60, fov: 70, fov1: 42, ease: 'inout', lmax: 12 }),   // (hunt3) beside the right horn at eye height, fov 70 -> 42: the door (its reflection) grows huge
    sp('mrs', 'mrs', (A, t) => SCOOPL(t - off34), { drift: DF, wide: 60, fov: 60, lmax: 12, beats: [crash([34, 'dove'], 0.85)] }),   // (fix24) act1's new SCOOPL on the replay clock (the old TAKES lens lifted her behind the horn + the banner pole)   // (hunt3) act1's TAKES lens on the replay clock: she was 10 m away and tiny
  ] };
  // L35 "Next day, we found her on a mountain ledge, eating a banana. Alive." DAYLIGHT: the family + townsfolk climbing the zig-zag
  // path toward the ledge; 'eating': Mrs. Dove sitting on the ledge (ledgeSit24), munching the banana, annoyed but fine
  let SIT35 = null;
  const ledgeTop = () => SIT35 || (SIT35 = (() => { const c0 = T24.ledge.position.clone().setY(T24.ledgeTop); let best = c0, bs = -1;
    for (let dx = -3; dx <= 3; dx += 0.5) for (let dz = -3; dz <= 3; dz += 0.5) { const c = c0.clone().add(v3(dx, 0, dz)); let ok = 0; for (const ox of [-0.9, 0, 0.9]) for (const oz of [-0.9, 0, 0.9]) { const y = SET.gyRay24(c.x + ox, c.z + oz, c.y + 1.4); if (Math.abs(y - c0.y) < 0.015) ok++; } const sc = ok * 10 - Math.hypot(dx, dz); if (sc > bs) { bs = sc; best = c; } }
    return best; })());
  LN[35] = { ...DAY, stage: (t, tag) => { const top = ledgeTop(); SET.ledgeSit24('dove', top, PI * 0.8, t);
    if (tag === 'climb') { const dv = pos('dove'); [['dad', 23.6, -148.0], ['dan', 24.9, -147.9], ['mia', 27.2, -147.9], ['mom', 28.4, -148.0]].forEach(([id, x, z], k) => { const p = tn(x, 0, z); p.y = SET.gy(p.x, p.z, T24.ledgeTop + 3); const d = dv.clone().sub(p); st(id, p, Math.atan2(-d.x, -d.z), t + k, 'happy', { gy: (x, z) => SET.gy(x, z, T24.ledgeTop + 3) }); }); }
    return {}; }, subs: [
    sp('climb', 0, (A, t) => mv(tn(25, 131, -141.5), tn(26, 128.3, -149.2), tn(25.2, 130.8, -142.3), tn(26, 128.3, -149.2), ST(35), W(35, 'eating'))(t), { drift: DF, wide: 20, fov: 72, lmax: 10 }),   // from the open air south of the ledge (the old lens was inside the mountain: qa22)
    sp('banana', 'eating', (A, t) => { const p = pos('dove').add(v3(0, 0.9, 0)), ry = CH.dove.g.rotation.y, af = Math.atan2(-Math.sin(ry), -Math.cos(ry)) * 180 / PI, k = eio((t - W(35, 'eating')) / (ST(36) - W(35, 'eating'))); return around(p, af - 62, 12, lerp(3.6, 3.2, k), 0.15); }, { drift: DD, wide: 20, fov: 50 }),
  ] };
  // L36 "Mr. Platt painted the door the dullest brown ever. He loves it." DAY: Mr. Platt (earbuds, humming) rolling the round door a
  // flat dull brown (paint24: the roller nap on the door, the band painted down), the awning down beside it; push in to his face
  // (hunt3) "He loves it": he was seen only from behind (the push ended on the back of his head). From 'he' - 0.35 he steps back off
  // the door and turns to the lens (SET.mix22 over 0.5 s), the roller kept in his right fist (its grip offset in the arm frame eased
  // from the painting one to a fixed upright hold), happy 'hum' face; the door 0.6 -> 0.95 brown ("the dullest brown ever").
  const yaw36 = () => { const f = v3(0, 0, -1).applyQuaternion(CH.platt.g.quaternion); return Math.atan2(-f.x, -f.z); };   /* yaw from his facing (rotation.y flips near PI after a quaternion slerp) */
  const platt36 = t => { const band = 0.6 + 0.35 * sm(ST(36), W(36, 'he'), t); const D = doorPt(-0.8, 2.75, { band, refl: 0.15 }); SET.door24({ open: 0, band, refl: 0.15 }); SET.awning24(0);
    const tT = W(36, 'he') - 0.5, w = ramp(t, tT, 0.8); let rA = null;
    const fA = () => { if (!D) return; const r = SET.paint24('platt', { c: D.p, n: D.n }, t, { gy: gyW }); if (r.roller) { const q = CH.platt.P.ArmR.getWorldQuaternion(new THREE.Quaternion()), h = SET.hand('platt', 'ArmR');
        rA = { o: r.roller, qW: r.roller.quaternion.clone(), ry0: yaw36(), rel: q.clone().invert().multiply(r.roller.quaternion), off: r.roller.position.clone().sub(h).applyQuaternion(q.clone().invert()) }; } };
    const fB = () => { st('platt', tn(-1.1, 0, 174.0), PI / 4, t, 'happy'); SET.aim('platt', 'ArmR', 0.15, 0, 0.3); SET.aim('platt', 'ArmL', 0.1, 0, -0.12); rotJ36(); SET.hands('platt', null, 'fist'); };
    const rotJ36 = () => { CH.platt.g.updateMatrixWorld(true); };
    if (w <= 0) { fA(); return; }
    if (w >= 1) { fA(); fB(); } else SET.mix22(['platt'], w, fA, fB);   // (w 1: fA only takes the pooled roller, fB re-poses him)
    const q = CH.platt.P.ArmR.getWorldQuaternion(new THREE.Quaternion()), h = SET.hand('platt', 'ArmR');
    // B: carried at his side: the handle (local -z) DOWN from the fist, the nap (local x) out to his right, at knee height
    const ryN = yaw36(), Rt = v3(Math.cos(ryN), 0, -Math.sin(ryN)), Up = v3(0, 1, 0), Yb = v3().crossVectors(Up, Rt).normalize();   // right-handed: Rt x Yb = Up
    const QB = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Rt, Yb, Up));
    if (!rA) return; const QA = rA.qW.clone(), offW = rA.off.clone().applyQuaternion(q).multiplyScalar(1 - w);
    // via the handle pointing OUT to his right (nap upright): the straight slerp swung the nap through his torso + right leg (qa22 prop, 120.30)
    const QM = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Up, v3().crossVectors(Up, Rt).normalize(), Rt.clone().negate()));
    /* (hunt3) the NAP is steered, not the frame: its direction from the grip goes forward-up (painting) -> forward-right-low (clear of
       his chest) -> right-down at his side, and the last 20 % twists into QB about it. Basis slerps swept the nap across his torso */
    const offR = rA.off.clone().applyQuaternion(rA.rel.clone().invert()), nd = Qx => offR.clone().applyQuaternion(Qx).normalize();
    /* in HIS frame (he turns ~135 deg in the mix): the painting hold is carried round with his body, then the nap is steered */
    const qT = new THREE.Quaternion().setFromAxisAngle(Up, ryN - rA.ry0), QA1 = qT.clone().multiply(QA), toW = dl => dl.clone().applyAxisAngle(Up, ryN);
    const d0 = nd(QA1), d1 = nd(QB), dF = toW(v3(0.7, -0.25, -0.8).normalize());
    const sd = (a, b, f) => a.clone().applyQuaternion(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(a, b), f));
    const u = Math.min(1, Math.max(0, (w - 0.05) / 0.85)), dir = u < 0.5 ? sd(d0, dF, u * 2) : sd(dF, d1, u * 2 - 1);
    const Qa = new THREE.Quaternion().setFromUnitVectors(d0, dir).multiply(QA1), Qb = new THREE.Quaternion().setFromUnitVectors(d1, dir).multiply(QB);
    const Q = Qa.slerp(Qb, sm(0.1, 0.9, u));   /* both put the nap on dir: they differ only by a twist about it */
    const P = h.clone().add(offR.clone().applyQuaternion(Q));   /* turned ABOUT THE GRIP: the handle stays in his fist (an offset blend let it float 0.5 m off the hand) */
    rA.o.position.copy(P); rA.o.quaternion.copy(Q); rA.o.updateMatrixWorld(true); };
  LN[36] = { ...DAY, stage: (t) => { platt36(t); return {}; }, subs: [
    sp('paint', 0, (A, t) => { const h = head('platt'); return mv(tn(-4.0, 3.1, 171.6), tn(-0.9, 3.0, 175.5),   /* (qa2) start east of the west column: from (-5.4, 172.8) its rope ring + the awning rope crossed the right edge 1.5 m from the lens (a brown 'horn' in frame) */ h.clone().add(v3(-3.2, 0.2, -1.4)), h.clone().add(v3(0.6, -0.6, 0.8)), ST(36), W(36, 'he'))(t); }, { drift: DD, wide: 14, fov: 68 }),
    sp('loves', 'he', (A, t) => { const h = head('platt'), k = eio((t - W(36, 'he')) / (ST(37) - W(36, 'he'))); return { P: h.clone().add(v3(-2.4 + 0.5 * k, -0.4, -2.6 + 0.6 * k)), L: h.clone().add(v3(0.3, -0.25, 0.4)) }; }, { drift: DD, wide: 14, fov: 62, beats: [crash([36, 'loves'], 0.8)] }),   // (hunt3) his happy face, the brown door behind him
  ] };
  // L37 "Now, in this town, nobody polishes the bank door." DUSK: long lens up the street from the plaza: Daniel + Mia walking up past
  // the bank, far up at the gate the Ram glances down at the brown door, yawns and lies down; 'nobody': the TOWN SIGN, readable;
  // 'door': back up the street, the Ram lying down at the gate, held 1.7 s past the last word
  const ram37 = t => { SET.gate24(1); const p = rp(0, 0.5), base = { p, ry: PI, ground: gyR }; let pose = { ...base, ...RAM.CALM };
    const tg = ST(37) + 0.1, gl = RAM.glance(sm(tg, tg + 0.6, t) * (1 - sm(tg + 1.2, tg + 1.6, t))); pose = { ...pose, neck: [pose.neck[0] + gl.neck[0], 0], head: [pose.head[0] + gl.head[0], 0, 0] };
    const yw = RAM.yawnAt(t, W(37, 'door') - 0.2, 1.5); pose = { ...pose, jaw: yw.jaw, lidAll: Math.max(pose.lidAll, yw.lidAll), neck: [pose.neck[0] + yw.neck[0], 0], head: [pose.head[0] + yw.head[0], 0, yw.head[2]] };
    const lu = sm(W(37, 'door') + 0.2, W(37, 'door') + 1.4, t); /* (hunt3) was +0.9 .. +2.3: still half up at the film's end */ if (lu > 0) { const li = RAM.lie(lu, base); pose = { ...pose, bodyY: li.bodyY, legs: li.legs, pitch: li.pitch, lidAll: Math.max(pose.lidAll, li.lidAll), neck: [lerp(pose.neck[0], li.neck[0], lu), 0], head: [lerp(pose.head[0], li.head[0], lu), 0, 0] }; }
    RAM.pose({ ...pose, lookAt: DOOR() }); };
  const kidsZ37 = t => 147 - 1.1 * (t - ST(37));
  const kids37 = t => { const z = kidsZ37(t); E.walk('dan', gp(-1.0, 147), gp(-1.0, 131), (147 - z) / 16, t, { speed: 7, calm: true, face: 'happy' }); SET.groundFeet('dan', gyW); E.walk('mia', gp(0.6, 147.3), gp(0.6, 131.3), (147 - z) / 16, t + 0.3, { speed: 7, calm: true, face: 'happy' }); SET.groundFeet('mia', gyW); };
  // the sign face is 4.9 m wide between posts whose inner edges are at +-2.05 m: the posts covered the N and S. Fit the face between them.
  const signFit = () => { const f = T24.townSign.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry'); if (f) f.scale.set(0.84, 0.92, 1); };
  LN[37] = { ...DUSK, stage: (t, tag) => { SET.door24({ paint: 1, refl: 0 }); SET.awning24(0); SET.townSign24(1); signFit(); if (tag !== 'sign') { ram37(t); kids37(t); } return {}; }, subs: [
    sp('walk', 0, (A, t) => mv(tn(0.4, 2.4, 165.0), L(0, 7.0, 0), tn(0.7, 2.3, 164.0), L(0, 7.0, 0), ST(37), W(37, 'nobody'))(t), { drift: DF, wide: 120, fov: 32, lmax: 12 }),   // (QA gate r3) the truck east ended at x 1.4: Daniel's side was cut by the left frame edge (122.6-122.9)
    sp('sign', 'nobody', (A, t) => { const g = T24.townSign, c = g.localToWorld(v3(0, 2.0, 0)); return mv(c.clone().add(v3(1.0, 0.2, -8.6)), c.clone(), c.clone().add(v3(0.8, 0.2, -7.8)), c.clone(), W(37, 'nobody'), W(37, 'door'))(t); }, { drift: DD, wide: 30, fov: 62 }),
    sp('home', 'door', (A, t) => mv(tn(1.5, 15.5, 52), tn(0, 16.5, 2), tn(1.3, 15.4, 47), tn(0, 16.2, 2), W(37, 'door'), EN(37) + 1.7)(t), { drift: DF, wide: 60, fov: 36, lmax: 60 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl24.js)
  const LINES = [26, 37], shots = {}, sub = {};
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
      satRestore(); SET.worldReset24(); hideAll(); RAM.reset(); RAM.root.userData.qaHeldBy = null; SET.phones24(false); SET.keys24(false); SET.cape24(false); SET.truck24({ crush: 1 }); T24.chargeLine.scale.x = 1;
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
      SB.P = P.toArray(); SB.L = Lk.toArray(); if (spec.fov) SB.fov = spec.fov; if (spec.fov1 !== undefined) SB.fov1 = spec.fov1;
      cam();
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act3(E) { return build(E); }
