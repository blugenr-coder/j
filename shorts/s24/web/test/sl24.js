// docs/shotlist.md as runnable sub-shot lists (TEST=sl24): #24 "Get To The Bank" cut on build/timing.json (38 lines, the USER'S
// REAL RECORDING: docs/VOICE_24_INSTALLED.md; never touched). Camera + staging per line on the real #24 pieces: m24/world24 (sets,
// props, looks, fx: SET.door24 / boom24 / awning24 / gate24 / truck24 / fx24 ...), m24/creature24 (the GLB RAM rig: gait, charge,
// hook, buttAt, skid, noseTo, sniffAt, snort, glance, yawnAt, lie) and the cast24 pose helpers (run24, runHand24, tripYank24, wipe24,
// wheel24, gapArm24, haul24, bang24, nook24, phonesOff24, glare24, shove24, tumble24, jumpYank24, cower24, ledgeSit24, paint24), so
// framing, light and blocking can be judged on a still. The acts part copies LN[i] (stage + subs) into act1.js (lines 0-12),
// act2.js (13-25), act3.js (26-37).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never seconds.
// Each sub-shot has a lens fn (A, t) -> { P, L } re-solved every frame and written into the sub-shot's P / L before cam(), so the
// engine's beats (crash-ins) and drift ride on top. NO UI: captions are the engine's one-word captions; in-world text only.
// Run: one still per SHOT: OUT=<dir> FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s24/shotlist/shots24.js
//      clips: TEST=sl24 T0= T1= node src/render_range.js video 360 640 24     QA: TEST=sl24 LINES=a-b STEP=0.0333 node src/qa22.js
import { world24, LAYOUT24, gh24 } from '../story/m24/world24.js';
import { ram24g } from '../story/m24/creature24.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #24 world + the Ram
  const T24 = SET.T24 && SET.T24.truck && SET.door24 ? SET.T24 : world24(E);
  const RAM = SET.RAMG24 || (SET.RAMG24 = ram24g(E, {}));
  const tn = SET.tn, L24 = LAYOUT24, T0 = tn(0, 0, 0);
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl24: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('SL24', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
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
  const H = { vR: 7, vD: 4.0, Th: 3.4, uC: 0.31, uR: 0.76, fly: 2.4, lunge: 2.5, tl: 0.55 };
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
  const doveRun = (id, p, tt) => { E.S(id, p, 0, doveOpt(tt)); armsOver(id, tt); SET.groundFeet(id, gyW); CH[id].g.updateMatrixWorld(true); };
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
      const spin = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), 2 * PI * sm(0.3, 0.8, w));
      E.S(id, v3(0, 0, 0), 0, opt); armsOver(id, t); placeTorso(id, bq.clone().multiply(spin).multiply(qm), Tt.c); }
    return { up: v3(0, 1, 0).applyQuaternion(bq), w }; };
  const clear34 = () => { let m = 9; for (const k of ['Torso', 'Head', 'LegL', 'LegR']) m = Math.min(m, RAM.obbClear(SET.partBox(DOVE, k)).m); return m; };
  let K34 = null;
  const kTable = () => { if (K34) return K34; const tR = tR34(), dt = 1 / 60, n = Math.ceil(H.fly / dt) + 1, raw = [];
    for (let i = 0; i < n; i++) { const tt = tR + i * dt, f = flight34(tt), g = CH[DOVE].g; let k = 0; if (tt < tR + H.fly) for (let it = 0; it < 6; it++) { const m = clear34(); if (m >= 0.05) break; const d = 0.06 - m; k += d; g.position.addScaledVector(f.up, d); g.updateMatrixWorld(true); } raw.push(k); }
    const dil = raw.map((_, i) => { let m = 0; for (let j = Math.max(0, i - 18); j <= Math.min(n - 1, i + 18); j++) m = Math.max(m, raw[j]); return m; });
    let bl = dil; for (let pass = 0; pass < 2; pass++) bl = bl.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - 9); j <= Math.min(n - 1, i + 9); j++) { s += bl[j]; c++; } return s / c; });
    K34 = { tR, dt, k: bl.map((v, i) => Math.max(v, raw[i])) }; chk('kTable', 'max', +Math.max(...K34.k).toFixed(3)); RAM.reset(); return K34; };
  const kAt = t => { const K = kTable(), x = (t - K.tR) / K.dt, i = Math.floor(x), f = x - i; if (i < 0) return 0; if (i >= K.k.length - 1) return K.k[K.k.length - 1]; return K.k[i] * (1 - f) + K.k[i + 1] * f; };
  // the grocery bags: let go at tau -0.35 (they are mid-air at frame 0), ballistic from her sides, land and settle (cast24 fly24)
  const bagsAt = tau => { const t0 = -0.35, A = attach34(); const p = A.p0.clone().add(v3(0, 0, H.vD * (t0 - HC)));
    const Q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0.3, 0));
    SET.fly24('groc', p.clone().add(v3(-0.75, 1.55, 0.5)), Q0, v3(-0.6, 2.4, 3.2), tau, t0, { tumble: 4, spin: 1.5, gy: gyW });
    SET.fly24('groc', p.clone().add(v3(0.8, 1.45, 0.45)), Q0, v3(0.9, 2.9, 2.6), tau, t0 - 0.05, { tumble: -3, spin: -2, gy: gyW });
    [[1.2, -3.2], [-0.9, -4.6], [0.5, -6.1], [1.8, -7.3], [-0.2, -8.4], [0.9, -2.1], [-1.4, -5.6]].forEach(([dx, dz], k) => { const q = p.clone().add(v3(dx, 0, dz + 0.5 * k * 0)); SET.prop24('orange' + k, { p: v3(q.x, gyW(q.x, q.z) + 0.15, q.z + Math.min(1.5, 0.4 * Math.max(0, tau))), rx: k + tau * 3, ry: k * 2 }); }); };
  // the haulers at the door (0-1): two townsfolk on the platform pulling the free edge shut; the door eases 0.11 -> 0.05 open
  const HAUL = ['v3', 'v8'].filter(i => CH[i]);
  const doorHaul = (tau, extra = {}) => { const open = lerp(0.11, 0.05, sm(0, 3.0, tau)); const D = SET.door24({ open, ...DIM, ...extra });
    const nIn = D.disc.localToWorld(v3(0, 0, -1)).sub(D.disc.localToWorld(v3(0, 0, 0))).normalize();
    HAUL.forEach((id, k) => { const a = D.disc.localToWorld(v3(-2.6 + 0.2 * k, -1.2 - 1.0 * k, -0.05)), b = D.disc.localToWorld(v3(-2.3 + 0.2 * k, -1.7 - 1.0 * k, -0.05)); SET.haul24(id, a, b, tau + k * 0.4, { dir: nIn, gy: gyW }); }); return D; };
  // the whole hook beat at story time tau (lines 0-1 and the replays)
  const hookAt = (tau, o = {}) => { const id = DOVE, A = attach34(), tR = tR34(); kTable();
    RAM.root.userData.qaHeldBy = tau >= HC - 0.05 ? id : undefined;
    if (tau < HC) { RAM.pose(ram34(tau)); const p = A.p0.clone().add(v3(0, 0, H.vD * (tau - HC))); p.y = gyW(p.x, p.z); doveRun(id, p, tau); SET.qaState22 && SET.qaState22(id, 'feet'); }
    else if (tau < tR) { hornHold(id, tau); SET.qaState22 && SET.qaState22(id, 'air'); }
    else { const f = flight34(tau); if (tau < tR + H.fly) { const g = CH[id].g; g.position.addScaledVector(f.up, kAt(tau)); g.updateMatrixWorld(true); } SET.qaState22 && SET.qaState22(id, 'air'); }
    if (o.bags !== false) bagsAt(tau);
    const b = SET.boom24(tau - HIT); const ex = { shake: b.shake, dent: b.dent, ...(o.door || {}) };
    if (o.haul !== false && tau < HIT - 0.3) doorHaul(tau, ex); else SET.door24({ open: 0, ...DIM, ...ex });
    if (tau > HIT) SET.fx24.ring(tn(0, PLAT + 0.02, 174.8), tau - HIT, 3);
    return { root: RAM.root.position.clone(), dove: pos(id) }; };

  // ================================================================================================ ACT 1 (lines 0-12)
  const tau1 = t => t;   // lines 0-1 run on the story clock itself
  // the hook lenses (frame 0 + its replays): HOOKLENS high behind the Ram's right shoulder, riding with it, over its back and the
  // lowered horns down to Mrs. Dove, the door being hauled shut and the banner; TAKES the wide from the west plaza edge (the scoop,
  // full size); BOOM the low west three-quarter on the forehead into the door
  const HOOKLENS = t => { const hc = RAM.headC(); return { P: hc.clone().add(v3(-3.4, 2.1, -2.6)), L: hc.clone().add(v3(-0.9, -1.2, 14)) }; };
  const TAKES = [tn(-14, 9.0, 150), tn(-1, 4.0, 167), tn(-13, 8.4, 152), tn(-1, 4.3, 167.5)];
  const BOOM = [tn(14, 3.5, 161), tn(0, 5.5, 174), tn(13, 3.8, 160), tn(0, 5.8, 173)];
  // L0 "In this town, when the Ram comes down the mountain, it takes whoever's outside."
  LN[0] = { ...DUSK, stage: (t) => { hookAt(tau1(t)); return {}; }, subs: [
    // S01 FRAME 0 MID-ACTION: low lens beside the Ram's right foreleg, tracking with it, looking down the plaza at the bank: the
    // lowered head + horns top-left, Mrs. Dove mid-sprint beyond with the bags in the air, the round door being hauled shut, the
    // banner GET TO THE BANK; the tiny dark warped shape in the steel (DIM mirror, never pointed at).
    sp('hook', 0, (A, t) => HOOKLENS(t), { drift: DS, wide: 60, fov: 84, lmax: 30 }),
    // S02 'it takes': high wide from the west over the plaza as the Ram closes; the horn scoops her at 'takes' (crash-in)
    sp('takes', 'it', (A, t) => mv(TAKES[0], TAKES[1], TAKES[2], TAKES[3], W(0, 'it'), ST(1))(t), { drift: DS, wide: 60, lmax: 30, beats: [crash([0, 'takes'], 0.55)] }),
  ] };
  // L1 "It's bigger than a bus. Last week it took Mrs. Dove, ten steps from the bank." the toss + landing seen side-on at full size
  // (people on the platform for scale), then the BOOM: forehead into the door at 'steps' (dent + ring + shudder), the turn on 'bank'
  LN[1] = { ...DUSK, stage: (t) => { hookAt(tau1(t)); return {}; }, subs: [
    sp('bus', 0, (A, t) => mv(tn(-21, 4.5, 170), tn(0, 7.0, 162), tn(-21, 5.0, 168), tn(0, 6.5, 164), ST(1), W(1, 'steps'))(t), { drift: DF, wide: 60, fov: 80, lmax: 30 }),
    sp('boom', 'steps', (A, t) => mv(BOOM[0], BOOM[1], BOOM[2], BOOM[3], W(1, 'steps'), ST(2))(t), { drift: DD, wide: 50, lmax: 20, beats: [crash([1, 'steps'], 0.6)] }),
  ] };
  // L2 "Now the mountain's rumbling again. And my little sister Mia is still at the library." PRESENT DAY: the wide up Main Street
  // from the plaza to the mountain (the rumble shake, pebbles bouncing, townsfolk running down to the bank); 'and': the family on the
  // bank platform, Mom looking round (no Mia), Daniel between them.
  const CROWD2 = VX.slice(0, 8);
  const crowdDown = (t, t0, z0, ids, o = {}) => ids.forEach((id, k) => run(id, tn(-4.6 + (k % 5) * 2.3, 0, z0 + (k >> 1) * 4.5 + (k % 2) * 2.1), SOUTH + 0.04 * ((k % 3) - 1), t - t0 + k * 0.17, { arms: k % 3 ? 'flail' : null, speed: 3.3 + 0.2 * (k % 3) }));
  const FAM = () => { st('dad', tn(-1.9, PLAT, 174.9), NORTH + 0.15, 0, 'scared'); };
  LN[2] = { ...DUSK, stage: (t, tag) => { SET.door24({ open: 1, ...DIMd });
    if (tag === 'rumble') { crowdDown(t, ST(2), 112, CROWD2); SET.fx24.pebbles(gp(-1.5, 140), t, 1, 3.0); SET.fx24.pebbles(gp(2.0, 132), t + 0.6, 1, 3.0); return { shake: 1 }; }
    st('dad', tn(-2.0, PLAT, 175.0), NORTH + 0.2, t, 'scared'); SET.lookAround24('mom', tn(1.9, PLAT, 175.1), NORTH - 0.2, t, { gy: gyW }); st('dan', tn(0.1, PLAT, 174.6), NORTH, t, 'worried');
    crowdDown(t, ST(2), 150, VX.slice(8, 11)); return { shake: 0.5 }; }, subs: [
    sp('rumble', 0, (A, t) => mv(L(-2.5, 3.2, 150), L(0.5, 16, 40), L(-2.4, 3.6, 147.5), L(0.5, 17, 40), ST(2), W(2, 'and'))(t), { drift: DF, wide: 90, fov: 80, lmax: 30 }),
    sp('family', 'and', (A, t) => { const c = tn(0, PLAT + 1.6, 174.9); return arc(c, 200, 185, 6, 7.0, 6.2, -0.1, W(2, 'and'), ST(3))(t); }, { drift: DD, wide: 20 }),
  ] };
  // L3 "I'm Daniel. And I'm running the wrong way." Daniel on the platform facing up the street (glasses, blue hoodie), lens north
  // of him looking back at his face; on 'running' he jumps off the steps and sprints UP the street toward the lens, which trucks back
  const dan3 = t => { const tg = W(3, 'running') - 0.2; return t < tg ? null : t - tg; };
  LN[3] = { ...DUSK, stage: (t) => { SET.door24({ open: 1, ...DIMd }); const r = dan3(t);
    if (r === null) st('dan', tn(0.1, PLAT, 174.6), NORTH, t, 'worried'); else run('dan', tn(0.1, 0, 174.6), NORTH, r, { speed: 3.4, mood: 'brave' });
    st('dad', tn(-2.0, PLAT, 175.0), NORTH + 0.2, t, 'scared'); st('mom', tn(1.9, PLAT, 175.1), NORTH - 0.2, t, 'worried');
    crowdDown(t, ST(3), 156, VX.slice(8, 12)); return {}; }, subs: [
    sp('dan', 0, (A, t) => { const r = dan3(t); if (r === null) return mv(tn(0.9, PLAT + 1.9, 171.0), tn(0.0, PLAT + 1.7, 174.6), tn(0.7, PLAT + 2.0, 170.4), tn(0, PLAT + 1.6, 174.6), ST(3), W(3, 'running') - 0.2)(t);
      const z = 174.6 - 3.4 * r; return { P: tn(0.7, PLAT + 2.0, Math.min(170.4, z - 4.2)), L: tn(0, PLAT + 1.6 - 1.2 * Math.min(1, r / 1.2), z) }; }, { drift: DS, wide: 25 }),
  ] };
  // L4 "Everyone's running down Main Street to the bank. One guy has half a haircut." Daniel running UP the street against the
  // crowd (no contact: 0.8 m+); 'one': GAG, the half-haircut man in the rigid barber cape running past, crash-in on 'haircut'
  const dZ4 = t => 132 - 3.4 * (t - ST(4));
  LN[4] = { ...DUSK, stage: (t, tag) => { run('dan', tn(0.4, 0, 132), NORTH, t - ST(4), { speed: 3.4, mood: 'brave' });
    if (tag === 'crowd') crowdDown(t, ST(4) - 2.2, 96, VX.slice(0, 10).filter(i => i !== 'v19'));
    else { SET.cape24(true); run('half', tn(-2.6, 0, 108), SOUTH, t - W(4, 'one') + 0.2, { arms: 'flail', speed: 3.6 }); crowdDown(t, W(4, 'one') - 3.0, 100, VX.slice(10, 14)); }
    return {}; }, subs: [
    sp('crowd', 0, (A, t) => { const z = dZ4(t); return { P: L(1.4, 2.2, z - 5.8), L: L(0, 1.6, z + 2.0) }; }, { drift: DS, wide: 40 }),
    sp('half', 'one', (A, t) => { const p = pos('half'); return { P: p.clone().add(v3(1.3, 2.6, 2.9)), L: p.clone().add(v3(0, 2.0, 0)) }; }, { drift: DD, wide: 20, fov: 66, beats: [crash([4, 'haircut'], 0.7)] }),
  ] };
  // L5 "The bank's the strongest building in town. Its round door has never broken." low from up the street, past Daniel running
  // toward the lens: the stone bank and its huge round door beyond (DIM mirror); 'its': a slow push on the door, people running in
  LN[5] = { ...DUSK, stage: (t, tag) => { SET.door24({ open: tag === 'push' ? 0.85 : 0.95, ...DIMd }); run('dan', tn(0.6, 0, 122), NORTH, t - ST(5), { speed: 3.4, mood: 'brave' });
    crowdDown(t, ST(5) - 6, 120, VX.slice(14, 20)); return {}; }, subs: [
    sp('over', 0, (A, t) => { const z = 122 - 3.4 * (t - ST(5)); return { P: L(-1.2, 1.1, z - 5.0), L: tn(0.3, 6.0, 176) }; }, { drift: DS, wide: 60, lmax: 12 }),
    sp('door', 'its', (A, t) => mv(tn(1.2, 1.4, 152), tn(0, 5.6, 176), tn(1.0, 1.6, 158.5), tn(0, 5.4, 176), W(5, 'its'), ST(6))(t), { drift: DF, wide: 40, lmax: 12 }),
  ] };
  // L6 "Mr. Platt has the key. He wipes that door for fun. Most boring man alive." GAG: Mr. Platt on the platform (earbuds, keys at
  // the belt), wiping the half-open steel in slow circles (wipe24: the rag flat on the steel), townsfolk rushing in past him;
  // 'most': push in on his bored face (crash-in on 'boring')
  const ray = new THREE.Raycaster();
  const doorPt = (x, y, o = {}) => { SET.door24({ open: 0, ...o }); ray.set(tn(x, y, 168), v3(0, 0, 1)); ray.far = 20; const h = ray.intersectObject(T24.door.disc, true).filter(q => q.object.visible && q.object.isMesh)[0]; if (!h) return null;
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.z > 0) n.negate(); return { p: h.point.clone(), n }; };
  const platt6 = t => { const D = doorPt(-0.6, 3.0, DIM); SET.keys24(true); if (D) SET.wipe24('platt', { c: D.p, n: D.n }, t, { gy: gyW }); };
  LN[6] = { ...DUSK, stage: (t, tag) => { platt6(t); ['v20', 'v21', 'v22'].filter(i => CH[i]).forEach((id, k) => run(id, tn(-4.2 - 1.6 * k, 0, 160 + k * 2.2), SOUTH + 0.25, t - ST(6) + k * 0.3, { arms: 'flail', speed: 3.1 }));
    return {}; }, subs: [
    sp('wipe', 0, (A, t) => mv(tn(-5.2, 3.3, 172.8), tn(-0.8, 2.9, 175.5), tn(-4.6, 3.2, 173.4), tn(-0.8, 2.9, 175.5), ST(6), W(6, 'most'))(t), { drift: DD, wide: 14, fov: 70 }),
    sp('bored', 'most', (A, t) => { const h = head('platt'); return mv(h.clone().add(v3(-2.0, 0.05, 0.45)), h.clone().add(v3(0, -0.15, 0.1)), h.clone().add(v3(-1.4, 0.05, 0.4)), h.clone().add(v3(0, -0.12, 0.1)), W(6, 'most'), ST(7))(t); }, { drift: DD, wide: 10, fov: 60, beats: [crash([6, 'boring'], 0.7)] }),
  ] };
  // L7 "The Ram always grabs the last one outside. Then it slams that door." the rule as a REPLAY of the hook (desaturated half):
  // the scoop on the line-0 lens a beat later; 'then': the BOOM at 'slams' with Mrs. Dove on its back, crash-in on 'slams'
  const off7a = ST(7) - (HC - 0.5), off7b = W(7, 'slams') - HIT;
  LN[7] = { ...DUSK, stage: (t, tag) => { const tau = t - (tag === 'slam' ? off7b : off7a); hookAt(tau); return { flash: 0.45, tau }; }, subs: [
    sp('replay', 0, (A, t) => mv(TAKES[0], TAKES[1], TAKES[2], TAKES[3], ST(7), W(7, 'then'))(t), { drift: DS, wide: 60, lmax: 30 }),
    sp('slam', 'then', (A, t) => mv(BOOM[0], BOOM[1], BOOM[2], BOOM[3], W(7, 'then'), ST(8))(t), { drift: DD, wide: 50, lmax: 20, beats: [crash([7, 'slams'], 0.65)] }),
  ] };
  // L8 "Last spring, everybody made it in. It hit the door until dark." the door's horn dents close (dusk, the plaza empty, the
  // door shut); 'it': NIGHT flash: the Ram butting the closed door again and again (buttLoop, BOOM every 1.5 s), the plaza empty
  LN[8] = { lookOf: tag => (tag === 'night' ? NIGHT : DUSK), stage: (t, tag) => {
    if (tag === 'dents') { SET.door24({ open: 0, ...DIMd }); return {}; }
    SET.door24({ open: 0, ...DIMd }); const Bt = buttRoot(); const r = RAM.buttLoop(t - W(8, 'it') + 0.75, 0.35, { strikeRoot: Bt.root, ry: PI, ground: gyR, period: 1.5 }); RAM.pose({ ...r.pose, lookAt: DOOR() });
    const age = Math.min(...(r.hits || []).map(h => (t - W(8, 'it') + 0.75) - h).filter(a => a >= 0).concat([9])); const b = SET.boom24(age); SET.door24({ open: 0, ...DIMd, shake: b.shake, dent: 1 }); return {}; }, subs: [
    sp('dents', 0, (A, t) => mv(tn(-3.0, PLAT + 2.2, 170.4), tn(-0.6, 4.6, 176), tn(-2.4, PLAT + 2.0, 171.4), tn(-0.4, 4.4, 176), ST(8), W(8, 'it'))(t), { drift: DD, wide: 20, fov: 62 }),
    sp('night', 'it', (A, t) => mv(tn(13, 3.0, 156), tn(0, 4.8, 168), tn(12.2, 3.1, 157.0), tn(0, 4.8, 168.5), W(8, 'it'), ST(9))(t), { drift: DF, wide: 50, fov: 80 }),
  ] };
  // L9 "Dad said, "It's angry it missed us."" NIGHT insert (last spring): Dad's face at the barred bank window, lit from inside
  LN[9] = { ...NIGHT, stage: (t) => { SET.door24({ open: 0, ...DIMd, dent: 1 }); const w = SET.MAP.BankWin24; chk('win', f3(w)); st('dad', v3(w.x, tn(0, PLAT, 0).y, w.z + 0.75), NORTH, t, 'angry'); return {}; }, subs: [
    sp('dad', 0, (A, t) => { const h = head('dad'); return mv(h.clone().add(v3(1.4, 0.35, -4.8)), h.clone().add(v3(0, -0.1, 0)), h.clone().add(v3(1.1, 0.3, -3.8)), h.clone().add(v3(0, -0.1, 0)), ST(9), ST(10))(t); }, { drift: DD, wide: 20, fov: 62 }),
  ] };
  // L10 "I pass the ice-cream truck, crushed flat. The Ram did that last summer." tracking with Daniel running uphill past the
  // crushed truck at the east kerb; the lens slides along the dent to the chrome panel peeking out (truck crush 1)
  LN[10] = { ...DUSK, stage: (t) => { SET.truck24({ crush: 1 }); run('dan', tn(1.0, 0, 106.5), NORTH, t - ST(10), { speed: 3.4, mood: 'brave' }); return {}; }, subs: [
    sp('truck', 0, (A, t) => mv(L(-3.4, 2.4, 104.5), L(3.2, 1.6, 100.5), L(-3.0, 1.7, 99.0), L(3.6, 1.5, 99.6), ST(10), ST(11))(t), { drift: DS, wide: 30, fov: 72 }),
  ] };
  // L11 "Mia says it hates ice cream." GAG insert: Mia glaring at the truck (stiff-armed huff; crossed R6 arms cut the torso)
  LN[11] = { ...DUSK, stage: (t) => { SET.truck24({ crush: 1 }); SET.phones24(true); SET.glare24('mia', gp(-0.6, 97.6), -PI / 2 - 0.45 + PI, t, { gy: gyW }); return {}; }, subs: [
    sp('glare', 0, (A, t) => { const h = head('mia'); return mv(h.clone().add(v3(-2.6, -0.1, -2.4)), h.clone().add(v3(0.6, -0.3, 0.4)), h.clone().add(v3(-2.2, -0.05, -2.0)), h.clone().add(v3(0.6, -0.3, 0.4)), ST(11), ST(12))(t); }, { drift: DD, wide: 15, fov: 65 }),
  ] };
  // L12 "Bakery. Barber. It's the only road off the mountain. Straight to the bank." the count: Daniel passing the BAKERY window
  // (bread), the BARBER pole spinning; "it's": OVERHEAD, the street one ruler-straight line from the mountain gate to the bank
  LN[12] = { ...DUSK, stage: (t, tag) => { const z = tag === 'bakery' ? 73 : tag === 'barber' ? 50 : 60; run('dan', tn(-3.2, 0, z), NORTH, t - ST(12), { speed: 3.4, mood: 'brave' }); return {}; }, subs: [
    sp('bakery', 0, (A, t) => { const B0 = T24.shops.BAKERY; const c = B0.grp.localToWorld(v3(B0.wxC, 1.3, 1.0)); return { P: L(0.6, 2.3, 69.0 - 1.0 * (t - ST(12))), L: c }; }, { drift: DS, wide: 30, fov: 72 }),
    sp('barber', 'barber', (A, t) => { const B0 = T24.shops.BARBER; const c = B0.grp.localToWorld(v3(B0.dx + 1.05, 2.3, -0.45)); return { P: L(-1.6, 2.4, 52.5 - 1.2 * (t - W(12, 'barber'))), L: c }; }, { drift: DS, wide: 30, fov: 70 }),
    sp('overhead', "it's", (A, t) => mv(tn(0.01, 172, 92), tn(0, 0, 92.2), tn(0.01, 168, 84), tn(0, 0, 84.2), W(12, "it's"), ST(13))(t), { drift: DF, wide: 120, fov: 72, lmax: 200 }),
  ] };

  // ================================================================================================ ACT 2 (lines 13-25)
  // the library window: its glass plane (the nook seat behind), Daniel on the walk outside
  // the library (room-local RL: x along the window, y up from the room floor, z INTO the room: glass z 0, the nook cushion z 0.64,
  // the shelves z 3.3, the back wall z 3.6, side walls x +-3.6, ceiling y 4.85): lenses inside stay in x +-3.2, z 1.0..2.9
  const RL = (x, y, z) => { const r = T24.shops.LIBRARY.room; r.updateMatrixWorld(true); return r.localToWorld(v3(x, y, z)); };
  const nook = () => { const n = T24.nook; const seat = n.grp.localToWorld(n.local.clone()); const o = RL(0, 0, -1).sub(RL(0, 0, 0)).normalize();
    const gc = RL(0.7, 0, -0.03), gyO = SET.gyRay24(gc.x + o.x * 0.6, gc.z + o.z * 0.6); gc.y = gyO + 1.5;
    return { seat, nOut: o, ryM: Math.atan2(o.x, o.z) + 0.25, ryIn: Math.atan2(o.x, o.z), glass: gc, outside: v3(gc.x + o.x * 0.75, gyO, gc.z + o.z * 0.75) }; };
  const miaNook = (t, phones = true) => { const N = nook(); SET.nook24('mia', N.seat, N.ryM, t, { phones }); SET.phones24(phones); SET.book24('mia', { arm: 'ArmL' }); return N; };
  // L13 "Library. Mia's at the window, headphones on, reading. She hasn't heard a thing." Daniel runs up the walk to the big library
  // window; "headphones": through the glass: Mia in the nook (big pink headphones, red book, legs swinging), oblivious
  LN[13] = { ...DUSK, stage: (t, tag) => { const N = miaNook(t);
    { const tA = W(13, 'headphones') - 0.3, stop = N.outside.clone().add(v3(0, 0, 0.9)); stop.y = gyW(stop.x, stop.z); const d0 = 3.4 * (tA - ST(13));
      if (t < tA) run('dan', stop.clone().add(v3(0, 0, d0)), NORTH, t - ST(13), { dist: 3.4 * (t - ST(13)), mood: 'brave' }); else st('dan', stop, NORTH - (PI / 2) * ramp(t, tA, 0.4), t, 'scared'); }
    return {}; }, subs: [
    sp('arrive', 0, (A, t) => { const N = nook(); return mv(N.glass.clone().add(v3(5.6, 0.6, 6.5)), N.glass.clone().add(v3(-0.6, -0.4, -0.5)), N.glass.clone().add(v3(5.0, 0.5, 5.2)), N.glass.clone().add(v3(-0.6, -0.4, -0.6)), ST(13), W(13, 'headphones'))(t); }, { drift: DS, wide: 25, fov: 72 }),
    sp('glass', 'headphones', (A, t) => { const N = nook(); return mv(RL(1.9, 2.5, 2.7), N.seat.clone().add(v3(0, 0.95, 0)), RL(1.6, 2.4, 2.35), N.seat.clone().add(v3(0, 0.9, 0)), W(13, 'headphones'), ST(14))(t); }, { drift: DD, wide: 15, fov: 60 }),
  ] };
  // L14 ""MIA! OUT! NOW!"" from the side along the glass: Daniel banging both palms on the window (bang24), Mia inside looking up; she
  // pulls the headphones off on 'now' (phonesOff24, 0.4 s). Crash-in on 'out'.
  LN[14] = { ...DUSK, stage: (t) => { const N = nook(), tOff = W(14, 'now') - 0.1; SET.nook24('mia', N.seat, N.ryM, t, { phones: t < tOff }); if (t >= tOff) SET.phonesOff24('mia', t, tOff); else SET.phones24(true); SET.book24('mia', { arm: 'ArmL' });
    SET.bang24('dan', { c: N.glass, n: N.nOut }, t); return {}; }, subs: [
    sp('bang', 0, (A, t) => { const N = nook(); return mv(RL(-2.7, 3.1, 2.85), N.glass.clone().add(v3(0, 0.3, 0)), RL(-2.4, 3.0, 2.6), N.glass.clone().add(v3(0, 0.3, 0)), ST(14), ST(15))(t); }, { drift: DD, wide: 15, fov: 68, beats: [crash([14, 'out'], 0.7)] }),
  ] };
  // L15 "The ground jumps. At the top of the street, the mountain gate bursts open." inside the library: books fall off the shelves
  // (libBooks24 from 'jumps'), Mia on her feet; 'at': the street up to the gate, the gate BURSTS on 'bursts' (leaves, bar, dust), the
  // Ram galloping through (charge, bleat-roar mixed over the gallop)
  const tGate = W(15, 'bursts');
  const gateRam = t => { const tt = t - (tGate - 0.95); const o = { gait: 'gallop', from: rp(0, -9), ry: PI, s: Math.max(0, tt) * 9.5, s0: 0, ground: gyR };
    const g = RAM.charge(o); const bl = RAM.bleatAt(t, tGate + 0.25, 1.3), w = sm(tGate + 0.15, tGate + 0.45, t) * (1 - sm(tGate + 1.3, tGate + 1.65, t));
    RAM.pose({ ...RAM.mix(g, { ...g, ...bl, legs: g.legs, p: g.p }, w), lookAt: DOOR() }); SET.gateBurst24(t - tGate); };
  LN[15] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'books') { SET.libBooks24(t - W(15, 'jumps') + 0.1); const N = nook(); SET.phones24(false); { const pm = RL(0.2, 0, 1.6), lz = RL(-2.6, 0, 1.2).sub(pm); st('mia', pm, Math.atan2(-lz.x, -lz.z), t, 'scared', { gy: (x, z) => SET.gyRay24(x, z, pm.y + 1.5) }); } st('dan', N.outside.clone(), N.ryIn + PI, t, 'scared'); return { shake: 1 }; }
    gateRam(t); st('dan', gp(-6.8, 22.0), NORTH - 0.2, t, 'scared'); return { shake: 0.7 }; }, subs: [
    sp('books', 0, (A, t) => { const N = nook(), o = N.nOut; return mv(RL(-2.7, 2.7, 1.1), RL(0.9, 1.9, 2.6), RL(-2.4, 2.6, 1.3), RL(0.9, 1.9, 2.6), ST(15), W(15, 'at'))(t); }, { drift: DD, wide: 20, fov: 70 }),
    sp('gate', 'at', (A, t) => mv(L(-5.0, 1.9, 34), L(0, 7.0, 3), L(-4.4, 1.7, 31.5), L(0, 7.2, 3), W(15, 'at'), ST(16))(t), { drift: DF, wide: 60, fov: 80, beats: [crash([15, 'bursts'], 0.55)] }),
  ] };
  // L16 "The Ram. Curled horns. Hooves like boulders." LOW: the Ram through the settling dust at the gate; push up to the curled
  // horns on 'curled', down to a hoof slamming the cobbles on 'hooves' (one continuous crane; eyes on the street ahead, not Daniel)
  const ram16 = t => { const tt = t - (tGate - 0.95); const v = 9.5 * (1 - sm(ST(16) - 0.4, ST(16) + 0.6, t)) + 1.2; // it slows to a stalking trot
    const s = (() => { let s = 0; const n = 40, a = 0, b = Math.max(0, tt); for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + 0.5) / n; const tx = x + (tGate - 0.95); s += (9.5 * (1 - sm(ST(16) - 0.4, ST(16) + 0.6, tx)) + 1.2 * sm(ST(16) - 0.4, ST(16) + 0.6, tx)) * (b - a) / n; } return s; })();
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, -9), ry: PI, s, s0: 0, ground: gyR }), lookAt: DOOR() }); SET.gateBurst24(t - tGate); return v; };
  LN[16] = { ...DUSK, stage: (t) => { ram16(t); return { shake: 0.5 }; }, subs: [
    sp('ram', 0, (A, t) => { const r = RAM.root.position.clone(), hc = RAM.headC(); const z = r.z - T0.z;
      const a = mv(L(-4.2, 1.0, z + 17.0), r.clone().add(v3(0, 6.5, 6)), L(-3.6, 2.4, z + 14.0), hc.clone(), ST(16), W(16, 'hooves'))(t);
      const b = { P: L(-3.4, 0.8, z + 9.5), L: RAM.hoofP('FL').add(v3(0, 0.8, 0)) }; const k = eio((t - W(16, 'hooves') + 0.15) / 0.45); return { P: a.P.lerp(b.P, k), L: a.L.lerp(b.L, k) }; }, { drift: DD, wide: 40, fov: 70, beats: [crash([16, 'curled'], 0.5)] }),
  ] };
  // L17 "I grab Mia's hand, and we run." at the library door: Daniel takes her hand (runHand24: the clasp eased from 'grab'), they
  // run downhill, the Ram small up at the gate behind them
  LN[17] = { ...DUSK, stage: (t) => { SET.gate24(1); const tt = Math.max(0, t - W(17, 'grab') + 0.1); SET.runHand24('dan', 'mia', tn(-4.8, 0, 24.5), SOUTH, tt, { side: 1, gy: gyW }); SET.phones24(false); SET.book24('mia', { arm: 'ArmR' });
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 1), ry: PI, s: 1.2 * (t - ST(17)), s0: 0, ground: gyR }), lookAt: DOOR() }); return {}; }, subs: [
    sp('grab', 0, (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(2.6, 0.4, 6.2)), L: c.clone().add(v3(-0.3, -0.25, -3)) }; }, { drift: DS, wide: 40, fov: 75, lmax: 7 }),
  ] };
  // L18 "Library. Barber. Bakery." the count downhill: one whip per word past each front, the kids hand in hand
  const kids18 = (t, z0) => { SET.runHand24('dan', 'mia', tn(-4.4, 0, z0), SOUTH, t - ST(18), { side: 1, gy: gyW }); SET.phones24(false); SET.book24('mia', { arm: 'ArmR' }); };
  LN[18] = { ...DUSK, stage: (t, tag) => { kids18(t, tag === 'library' ? 26 : tag === 'barber' ? 46 : 68); SET.gate24(1); return {}; }, subs: [
    sp('library', 0, (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(3.8, 0.5, 3.4)), L: c.clone().add(v3(-3.6, 0.2, -1.5)) }; }, { drift: DS, wide: 30, fov: 80 }),
    sp('barber', 'barber', (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(3.6, 0.3, -3.2)), L: c.clone().add(v3(-3.2, 0.3, 1.2)) }; }, { drift: DS, wide: 30, fov: 80 }),
    sp('bakery', 'bakery', (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(3.4, 0.6, 4.0)), L: c.clone().add(v3(-3.6, 0.1, -0.4)) }; }, { drift: DS, wide: 30, fov: 80 }),
  ] };
  // L19 "The hooves get louder. It's coming straight at us." LOW ahead of the kids looking UP the street: the two running at the lens,
  // the Ram behind them head LOWERED, gaining (charge, eyes on the door far behind the lens: "at us" is the line); crash on 'straight'
  const KZ19 = t => 82 + 3.4 * (t - ST(19));
  LN[19] = { ...DUSK, stage: (t) => { SET.runHand24('dan', 'mia', tn(-0.9, 0, 82), SOUTH, t - ST(19), { side: 1, gy: gyW }); SET.book24('mia', { arm: 'ArmR' });
    const rz = KZ19(t) - 26 + 2.4 * (t - ST(19)); RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 40), ry: PI, s: rz - 40, ground: gyR }), lookAt: DOOR() }); return { shake: 0.4 }; }, subs: [
    sp('chase', 0, (A, t) => { const z = KZ19(t); return { P: L(0.9, 0.9, z + 6.5), L: L(-0.3, 3.6, z - 12) }; }, { drift: DS, wide: 60, fov: 80, lmax: 12, beats: [crash([19, 'straight'], 0.5)] }),
  ] };
  // L20 "Mia trips. I yank her up. Her book goes flying." side tracking: she trips on 'trips' (tripYank24), he yanks her up on
  // 'yank'; the red book flies from her hand at the trip (fly24), lands; the Ram's front hoof lands ON it ('her#1'..): squashed flat
  const KZ20 = 92, tTrip = W(20, 'trips') - 0.1, tYank = W(20, 'yank') - 0.1;
  // the stomp: the book lands exactly ON one of the gallop's own planted FR spots (creature24 RAM.plants), the hoof lands on it
  // later with no extra motion; the book flattens over 0.25 s from that landing (cast24 pool book, scale y 1 -> 0.14)
  const v20 = 7.5, ts20 = W(20, 'flying') + 0.15, o20 = { gait: 'gallop', from: rp(0, 40), ry: PI, ground: gyR };
  let BK20 = null;
  const bk20 = () => { if (BK20) return BK20; const p0 = tn(-0.9, 0, KZ20);
    SET.tripYank24('dan', 'mia', p0, SOUTH, tTrip - ST(20) - 0.01, tTrip - ST(20), tYank - ST(20), { side: 1, gy: gyW }); const b = SET.book24('mia', { arm: 'ArmR' });
    const P0 = b.position.clone(), Q0 = b.quaternion.clone(); const bookZ = P0.z - T0.z + 1.4;
    const sT = (bookZ - 3.5) - 40, sOff = sT - v20 * (ts20 - ST(20)); const PL = RAM.plants(o20, 'FR', sT - 2.2, sT + 2.2)[0];
    const tSt = ST(20) + (PL.s0 - sOff) / v20, tgt = PL.p.clone(); tgt.y = gyR(tgt.x, tgt.z);
    const y0 = P0.y - tgt.y, Vy = 2.0, tl = (Vy + Math.sqrt(Vy * Vy + 2 * 9.8 * Math.max(0, y0))) / 9.8; const V = tgt.clone().sub(P0).setY(0).multiplyScalar(1 / tl); V.y = Vy;
    SET.qaReset22(); RAM.reset(); BK20 = { P0, Q0, V, sOff, tSt, tgt }; chk('bk20', f3(P0), f3(tgt), +tSt.toFixed(2), +(tTrip + tl).toFixed(2)); return BK20; };
  LN[20] = { ...DUSK, stage: (t) => { const K = bk20(), p0 = tn(-0.9, 0, KZ20);
    SET.tripYank24('dan', 'mia', p0, SOUTH, t - ST(20), tTrip - ST(20), tYank - ST(20), { side: 1, gy: gyW });
    if (t < tTrip) SET.book24('mia', { arm: 'ArmR' }); else { const o = SET.fly24('book', K.P0, K.Q0, K.V, t, tTrip, { tumble: 6, spin: 2, gy: gyW });
      if (o) { const k = sm(K.tSt - 0.02, K.tSt + 0.25, t); if (k > 0) { const y0 = new THREE.Box3().setFromObject(o).min.y; o.scale.y = 1 - 0.86 * k; o.updateMatrixWorld(true); const y1 = new THREE.Box3().setFromObject(o).min.y; o.position.y += y0 - y1; o.updateMatrixWorld(true); } } }
    RAM.pose({ ...RAM.charge({ ...o20, s: K.sOff + v20 * (t - ST(20)) }), lookAt: DOOR() });
    return { shake: 0.4 }; }, subs: [
    sp('trip', 0, (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(-7.4, 0.4, 4.6)), L: c.clone().add(v3(0.6, -0.7, -2.6)) }; }, { drift: DS, wide: 40, fov: 75 }),
  ] };
  // L21 "Down at the bank, Mr. Platt starts turning the big wheel." from INSIDE the bank, low over his shoulder: Mr. Platt (earbuds,
  // bored) turning the spoked wheel hand over hand (wheel24), the door swinging shut (open 0.55 -> 0.3), the plaza through the gap
  const open21 = t => lerp(0.55, 0.3, sm(W(21, 'starts'), EN(22), t));
  const platt21 = t => { const ang = 0.9 * Math.max(0, t - W(21, 'starts')); const D = SET.door24({ open: open21(t), wheel: ang, ...DIMd });
    const c = D.wheel.getWorldPosition(v3()), n = v3(0, 0, 1).transformDirection(D.wheel.matrixWorld); if (n.z < 0) n.negate();
    SET.wheel24('platt', { c, n, r: 1.15 }, ang, t, { gy: gyW }); SET.keys24(true); };
  LN[21] = { ...DUSK, stage: (t) => { platt21(t); return {}; }, subs: [
    sp('wheel', 0, (A, t) => mv(tn(-1.5, 3.4, 182.0), tn(0.8, 3.3, 174.2), tn(-1.3, 3.4, 181.2), tn(0.8, 3.3, 174.2), ST(21), ST(22))(t), { drift: DD, wide: 14, fov: 70 }),
  ] };
  // L22 ""WAIT!" Dad jams his arm in the gap. "My kids are out there!"" outside on the platform: Dad's arm straight through the gap
  // (gapArm24), the door stopped on it, Mom behind him; 'my': reverse from inside over Dad's shoulder, out through the gap: the
  // street, two tiny kids running, the Ram behind them
  const gap22 = t => { const D = SET.door24({ open: 0.055 + 0.25 * (1 - sm(W(22, 'jams') - 0.3, W(22, 'jams') + 0.3, t)), ...DIMd });
    const yy = -1.2, edge = D.disc.localToWorld(v3(-3.0 * Math.sqrt(1 - (yy / 3) ** 2), yy, 0)), fr = tn(-3.0 * Math.sqrt(1 - (yy / 3) ** 2), 4.3 + yy, 176); const G = edge.clone().lerp(fr, 0.5); G.z = Math.max(G.z, tn(0, 0, 175.9).z);
    if (t < W(22, 'jams') - 0.3) st('dad', tn(-2.6, PLAT, 177.6), PI + 0.4, t, 'shout'); else SET.gapArm24('dad', G, v3(0, 0, -1), t, { depth: 0.2, gy: gyW, wall: { p: tn(0, 0, 176.35), n: v3(0, 0, 1) } });   // the cast24v view-19 call, as proven
    chk('gap22', f3(G), f3(pos('dad')), f3(head('dad')));
    SET.lookAround24('mom', tn(-4.6, 0, 179.4), PI, t, { gy: gyW }); };
  LN[22] = { ...DUSK, stage: (t, tag) => { gap22(t);
    if (false) { SET.runHand24('dan', 'mia', tn(-0.9, 0, 96), SOUTH, t - ST(22), { side: 1, gy: gyW }); RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 40), ry: PI, s: 96 - 20 - 40 + 4 * (t - ST(22)), ground: gyR }), lookAt: DOOR() }); }
    return {}; }, subs: [
    sp('gap', 0, (A, t) => mv(tn(-6.4, 3.0, 170.0), tn(-2.8, 3.0, 175.6), tn(-5.9, 3.0, 170.8), tn(-2.8, 3.0, 175.6), ST(22), ST(23))(t), { drift: DD, wide: 14, fov: 50, beats: [crash([22, 'wait'], 0.45)] }),
  ] };
  // L23 "Ice-cream truck. The door keeps closing. Mia's breathing like a squeaky toy." the truck flashes past (the kids at its
  // side); 'the': low beside Mia running, panting ('pant'), the bank ahead at the bottom of the street, its gap narrowing
  LN[23] = { ...DUSK, stage: (t, tag) => { SET.truck24({ crush: 1 }); const z0 = tag === 'truck' ? 97 : 118; SET.runHand24('dan', 'mia', tn(-0.4, 0, z0), SOUTH, t - ST(23), { side: 1, gy: gyW, pantB: true }); gap22(t); return {}; }, subs: [
    sp('truck', 0, (A, t) => { const c = mid(['dan', 'mia']); return { P: c.clone().add(v3(-3.4, 0.4, 2.6)), L: c.clone().add(v3(3.4, -0.6, 0.6)) }; }, { drift: DS, wide: 30, fov: 80 }),
    sp('pant', 'the', (A, t) => { const h = head('mia'); return { P: h.clone().add(v3(-2.6, 0.1, 2.2)), L: h.clone().add(v3(0.6, -0.3, 0.8)) }; }, { drift: DS, wide: 30, fov: 72, lmax: 7 }),
  ] };
  // L24 "We're the last ones outside. Just like Mrs. Dove." SHOT 0 REPEATED: the same lens beside the Ram's foreleg, the same place
  // and time on the plaza; Daniel + Mia hand in hand where Mrs. Dove ran, the round door nearly shut beyond, Dad's arm in the gap
  // (time-compressed chase, docs/shotlist.md 4: each line has its own stretch of the run; the Ram only ever GAINS on screen)
  const KZ24 = t => 156 + 2.6 * (t - ST(24)), RZ24 = t => KZ24(t) - 13.0;
  LN[24] = { ...DUSK, stage: (t) => { SET.runHand24('dan', 'mia', tn(-0.4, 0, 156), SOUTH, t - ST(24), { side: 1, gy: gyW, pantB: true, speed: 2.6 });
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 120), ry: PI, s: RZ24(t) - 120, ground: gyR }), lookAt: DOOR() });
    SET.door24({ open: 0.05, ...DIMd }); gap22(t); return {}; }, subs: [
    sp('last', 0, (A, t) => HOOKLENS(t), { drift: DS, wide: 60, fov: 84, lmax: 30 }),
  ] };
  // L25 "Its shadow swallows us. It smells like wet wool and rocks." high from the west: the Ram's long shadow sliding over the two
  // kids (for this sub-shot only the dusk sun is put low BEHIND the Ram, up the street: shadow ~30 m); 'it': close on Daniel's
  // glasses + sweat, running, the wool behind him
  const KZ25 = t => 163.4 + 0.8 * (t - ST(25)), RZ25 = t => KZ25(t) - 12.5;
  LN[25] = { ...DUSK, stage: (t, tag) => { SET.runHand24('dan', 'mia', tn(-0.4, 0, 163.4), SOUTH, t - ST(25), { side: 1, gy: gyW, speed: 0.8, pantB: true });
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 120), ry: PI, s: RZ25(t) - 120, ground: gyR }), lookAt: DOOR() }); SET.door24({ open: 0.04, ...DIMd }); return tag === 'shadow' ? { sunDir: v3(-0.12, 0.33, -1) } : {}; }, subs: [
    sp('shadow', 0, (A, t) => { const c = tn(-0.4, 0, KZ25(t)).setY(head('dan').y); return mv(c.clone().add(v3(-7.5, 5.0, 4.0)), c.clone().add(v3(0, 1.2, -3.0)), c.clone().add(v3(-7.0, 4.7, 4.4)), c.clone().add(v3(0, 1.2, -3.2)), ST(25), W(25, 'it'))(t); }, { drift: DF, wide: 50, fov: 78, lmax: 20 }),
    sp('glasses', 'it', (A, t) => { const h = head('dan'); return { P: h.clone().add(v3(-0.9, 0.05, 2.3)), L: h.clone().add(v3(0.15, -0.2, 0)) }; }, { drift: DD, wide: 20, fov: 60 }),
  ] };

  // ================================================================================================ ACT 3 (lines 26-37)
  // 26-29: THE REVEAL in slow motion (a moment of seeing): the kids ten steps from the door (z 166), the Ram right behind on the line
  const KZ26 = 166.2;
  const reveal = (t, slow = 0.15, o = {}) => { const tt = (t - ST(26)) * slow; SET.runHand24('dan', 'mia', tn(-0.4, 0, KZ26), SOUTH, tt, { side: 1, gy: gyW, speed: 0.7 });
    const rz = KZ26 - 12.0 + 0.7 * tt; RAM.pose({ ...RAM.charge({ gait: 'gallop', from: rp(0, 120), ry: PI, s: rz - 120, ground: gyR }), lookAt: DOOR() });
    SET.door24({ open: 0.0, ...CLEARd, ...(o.door || {}) }); };
  // L26 "Ten steps from the door, I see it. The Ram. In the steel." Music cuts. Daniel's POV, close now: in the steel door the whole
  // street and the Ram, big and clear for the first time (refl 0.92, the first glint allowed); 'the#1': slow push on the reflection
  LN[26] = { ...DUSK, stage: (t) => { reveal(t, 0.15, { door: { glint: 0.6, gpos: 0.4 + 0.1 * (t - ST(26)) } }); return {}; }, subs: [
    sp('pov', 0, (A, t) => { const h = head('dan'); return { P: h.clone().add(v3(0.2, 0.1, 0.5)), L: tn(0, 4.2, 176) }; }, { drift: DD, wide: 50, fov: 70, lmax: 9 }),
    sp('steel', 'the#1', (A, t) => mv(tn(0.4, 3.3, 169.5), tn(0, 4.3, 176), tn(0.3, 3.6, 171.2), tn(0, 4.4, 176), W(26, 'the', 1), ST(27))(t), { drift: DD, wide: 40, fov: 62 }),
  ] };
  // L27 "Its head is down. Not at us. At the Ram in the door." close on the reflection: the lowered head + eyes fixed on the door,
  // the two kids small and off to the side in the steel: a second Ram staring back
  LN[27] = { ...DUSK, stage: (t) => { reveal(t, 0.15); return {}; }, subs: [
    sp('refl', 0, (A, t) => mv(tn(0.35, 3.6, 171.0), tn(0.0, 4.4, 176), tn(0.3, 4.0, 172.6), tn(0.0, 4.6, 176), ST(27), ST(28))(t), { drift: DD, wide: 40, fov: 55 }),
  ] };
  // L28 "Rams fight other rams. It's not chasing us. It's chasing the door." FLASH CUTS inside one segment (0.3 s each, keyed to
  // 'rams'): the BOOM after Mrs. Dove (1), the night butt (8), the SHINY truck with a Ram in its chrome, then CRUNCH (10);
  // "it's": side-on low: the Ram's lowered head aimed past the kids at the door (they are just on its line)
  const FL28 = () => { const a = W(28, 'rams'); return [a - 0.05, a + 0.25, a + 0.55, a + 0.85, W(28, "it's")]; };
  const flash28 = t => { const F = FL28(); for (let k = F.length - 2; k >= 0; k--) if (t >= F[k]) return k; return 0; };
  LN[28] = { lookOf: (tag, t) => (tag === 'flash' && flash28(t) === 1 ? NIGHT : DUSK), stage: (t, tag) => {
    if (tag === 'flash') { const k = flash28(t), F = FL28(), u = t - F[k];
      if (k === 0) { hookAt(HIT + 0.05 + u, { bags: false }); return { flash: 0.5, fk: k }; }
      if (k === 1) { const Bt = buttRoot(); const r = RAM.buttLoop(0.35 + 1.5 + u - 0.05, 0.35, { strikeRoot: Bt.root, ry: PI, ground: gyR, period: 1.5 }); RAM.pose({ ...r.pose, lookAt: DOOR() }); SET.door24({ open: 0, ...DIMd, dent: 1 }); return { flash: 0.5, fk: k }; }
      // the truck: shiny, a Ram reflected in its chrome side (mirror), then the CRUNCH from F[3]
      const kc = k === 2 ? 0 : sm(F[3], F[3] + 0.25, t); SET.truck24({ crush: kc, mirror: kc < 0.3 ? 1 : 0 });
      RAM.pose({ p: rp(-9.0, 99.5 - 0.6 * u), ry: -PI / 2, ground: gyR, ...RAM.HEADLOW, lookAt: tn(3, 3, 99.5) }); return { flash: 0.35, fk: k }; }
    reveal(t, 0.15); return {}; }, subs: [
    sp('flash', 0, (A, t) => { const k = A.fk ?? flash28(t); if (k === 0) return { P: L(-7.5, 3.2, 159.5), L: L(0, 5.0, 172) }; if (k === 1) return { P: tn(13, 3.0, 156), L: tn(0, 4.8, 168) };
      return { P: L(-1.2, 2.4, 93.0), L: L(3.0, 2.3, 99.2) }; }, { drift: DD, wide: 50, fov: 75 }),
    sp('line', "it's", (A, t) => mv(tn(-14, 5.0, 146.5), tn(0, 4.5, 168), tn(-13.5, 5.2, 147.5), tn(0, 4.7, 168.5), W(28, "it's"), ST(29))(t), { drift: DF, wide: 50, fov: 80, lmax: 30 }),
  ] };
  // L29 "And Mr. Platt wipes it shiny every morning. We're standing right in between." flash: Mr. Platt's rag circling the steel
  // (now it shines, glint allowed); "we're": the TOP-DOWN diagram: the Ram, Daniel + Mia, the door all on one straight line
  LN[29] = { ...DUSK, stage: (t, tag) => { if (tag === 'rag') { const D = doorPt(-0.6, 3.0, { ...CLEARd, glint: 0.5, gpos: 0.3 + 0.2 * (t - ST(29)) }); SET.keys24(true); if (D) SET.wipe24('platt', { c: D.p, n: D.n }, t, { gy: gyW }); return { flash: 0.45 }; }
    reveal(t, 0.15); SET.chargeLine24(sm(W(29, "we're"), W(29, "we're") + 0.6, t)); return {}; }, subs: [
    sp('rag', 0, (A, t) => mv(tn(-2.6, 3.4, 172.6), tn(-0.7, 3.0, 175.9), tn(-2.2, 3.3, 173.2), tn(-0.7, 3.0, 175.9), ST(29), W(29, "we're"))(t), { drift: DD, wide: 10, fov: 55 }),
    sp('top', "we're", (A, t) => mv(tn(0.01, 46, 163), tn(0, 0, 163.2), tn(0.01, 43, 164), tn(0, 0, 164.2), W(29, "we're"), ST(30))(t), { drift: DF, wide: 60, fov: 60, lmax: 80 }),
  ] };
  // L30 "So I break the rule. I don't run inside." Daniel stops at the foot of the steps, fists closed, decided (face 30 %); Mia
  // pulling at him toward the door
  LN[30] = { ...DUSK, stage: (t) => { SET.door24({ open: 0.04, ...CLEARd }); st('dan', tn(0.6, 0, 169.6), NORTH + 0.25, t, 'decided', { fists: true }); st('mia', tn(-1.0, 0, 170.2), NORTH - 0.6, t, 'pant', { pant: true });
    approach33(t); return {}; }, subs: [
    sp('decide', 0, (A, t) => { const h = head('dan'); return mv(h.clone().add(v3(1.3, -0.1, -3.4)), h.clone().add(v3(-0.25, -0.25, 0)), h.clone().add(v3(1.0, -0.1, -2.6)), h.clone().add(v3(-0.25, -0.25, 0)), ST(30), ST(31))(t); }, { drift: DD, wide: 20, fov: 62 }),
  ] };
  // L32 "It slams flat over the door. The other Ram is gone." THWUMP: the striped panel drops flat over the whole door (awningDrop24
  // from 'slams'-0.4) and Daniel drops under it between canvas and steel (cower24); wide: no steel visible, the Ram arriving
  const tDrop = W(32, 'slams') - 0.35;
  // 30-32: the Ram is the skid's own gallop (11 m/s, from far up the street: out of every lens until 32 'the#1')
  const approach33 = t => { const e = end33(), tS = W(33, 'skids') - 0.15, sk = { endP: e.p, ry: PI, v0: 11, dur: 1.0, ground: gyR }, from = RAM.skidFrom(sk);
    RAM.pose({ ...RAM.charge({ gait: 'gallop', from, ry: PI, s: 11 * (t - tS), ground: gyR }), lookAt: DOOR() }); };
  const canvasPl = () => ({ p: tn(0, 8.6, 175.7), n: v3(0, -Math.sin(0.19), Math.cos(0.19)), clr: 0.06 });
  const COW = () => tn(-1.4, 0, 175.2);
  const cower = t => { const D = doorPt(-1.4, 2.2, CLEAR); const p = COW(); SET.cower24('dan', p, 0, t, { gy: gyW, planes: [canvasPl(), { p: D ? D.p : tn(0, 0, 175.9), n: v3(0, 0, -1), clr: 0.05 }] }); };
  // L31 "I shove Mia into the alley, jump, and yank down the bank's big striped awning." the shove (shove24: his arm flat on her near
  // arm) and her tumble onto the flat box pile (tumble24); 'jump': he jumps to the rope latch on the west column and yanks it
  // (jumpYank24), the latch lets go, the panel starts to swing
  const t31 = W(31, 'shove') - 0.1;
  const box31 = () => { const bt = T24.boxTop(); return bt.clone().setY(SET.gyRay24(bt.x, bt.z, bt.y + 0.3)); };
  const mia31 = t => SET.tumble24('mia', tn(8.4, 0, 172.6), -PI / 2, box31(), t, t31, { head: v3(0, 0, 1), gy: gyW });
  const latchP = () => { const lt0 = T24.latch.getWorldPosition(v3()), tip = SET.awning24(0).tip; return lt0.clone().add(v3(0.15, 0.25, -0.12)).lerp(tip, 0.01); };
  const tJ = W(31, 'jump') - 0.15;
  // the awning: the latch lets go on 'yank' (a 5 % creak), the panel DROPS from tDrop (awningDrop24: 0.4 s + the THWUMP settle)
  const awn = t => { const r = SET.awningDrop24(t - tDrop); SET.awning24(Math.max(r.k, 0.05 * ramp(t, W(31, 'yank'), 0.5)), { bounce: r.bounce }); return r; };
  // Daniel 31-33: the jump + yank on the rope (jumpYank24 from 'jump'), then a dash up the steps to the middle of the door (E.walk,
  // eased in 0.3 s) and the cower under the falling canvas (cower24, eased in 0.35 s)
  const danAwn = t => { const tW0 = W(31, 'awning') - 0.2, tW1 = tDrop + 0.25, J = tn(-4.0, 0, 173.5), C = COW();
    const jump = () => SET.jumpYank24('dan', J, 0.0, latchP(), Math.min(t, tW0), tJ, { gy: gyW });
    const walk = () => { E.walk('dan', gp(J.x - T0.x, J.z - T0.z), gp(C.x - T0.x, C.z - T0.z), sm(tW0, tW1, t), t, { speed: 7, calm: true, face: 'scared' }); SET.groundFeet('dan', gyW); };
    if (t < tW0) jump(); else if (t < tW0 + 0.3) SET.mix22(['dan'], ramp(t, tW0, 0.3), jump, walk); else if (t < tW1) walk(); else if (t < tW1 + 0.35) SET.mix22(['dan'], ramp(t, tW1, 0.35), walk, () => cower(t)); else cower(t);
  };
  LN[31] = { ...DUSK, stage: (t, tag) => { SET.door24({ open: 0.04, ...CLEARd }); mia31(t);
    if (tag === 'shove') { const shv = () => SET.shove24('dan', 'mia', Math.min(t, t31 + 1.0), t31, { gy: gyW, dir: v3(1, 0, 0), herAt: tt => mia31(tt) }); shv(); }
    else { danAwn(t); awn(t); }
    approach33(t); return {}; }, subs: [
    sp('shove', 0, (A, t) => mv(tn(11.8, 2.6, 167.0), tn(10.6, 1.4, 173.6), tn(11.6, 2.4, 167.8), tn(10.8, 1.3, 173.7), ST(31), W(31, 'jump'))(t), { drift: DS, wide: 16, fov: 70 }),
    sp('jump', 'jump', (A, t) => mv(tn(-7.5, 2.6, 167.5), tn(-4.3, 3.6, 173.6), tn(-7.8, 2.8, 168.2), tn(-4.3, 3.8, 173.6), W(31, 'jump'), ST(32))(t), { drift: DS, wide: 16, fov: 70 }),
  ] };
  LN[32] = { ...DUSK, stage: (t) => { SET.door24({ open: 0, ...CLEARd }); awn(t); danAwn(t);
    SET.tumble24('mia', tn(8.4, 0, 172.6), -PI / 2, box31(), t, t31, { head: v3(0, 0, 1), gy: gyW });
    approach33(t); return { shake: t > tDrop + 0.4 && t < tDrop + 0.9 ? 0.6 : 0 }; }, subs: [
    sp('slam', 0, (A, t) => mv(tn(7.5, 3.0, 164.0), tn(0, 4.6, 175), tn(7.0, 2.9, 165.0), tn(0, 4.6, 175), ST(32), W(32, 'the', 1))(t), { drift: DD, wide: 30, fov: 76, lmax: 15, beats: [crash([32, 'slams'], 0.55)] }),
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
  const home33 = t => { const e = end33(), back = 2.8, tB = W(33, 'it') - 0.35, t1 = tB + 1.25; let P; const wb = sm(tB + 0.3, t1, t);
    if (t < t1) { const g = RAM.gait({ gait: 'walk', from: e.p, ry: PI, s: -back * wb, s0: -back, sEnd: 0, ground: gyR, G: { L: 3.0 } }); P = { ...g, neck: [lerp(NOSEP.neck[0], RAM.CALM.neck[0], wb), 0], head: [lerp(e.head, RAM.CALM.head[0], wb), 0, 0], lidAll: lerp(0, RAM.CALM.lidAll, wb), ear: RAM.CALM.ear }; }
    else { const B0 = e.p.clone().add(v3(0, 0, -back)); const path = RAM.arcPath({ from: B0, ry0: PI, r: 6.5, ang: PI }); const x = t - t1, s = 2.2 * (x < 0.7 ? x * x / 1.4 : x - 0.35); P = RAM.walkHome({ path, s, s0: 0, ground: gyR }); }
    RAM.pose(P); };
  LN[33] = { ...DUSK, stage: (t, tag) => { SET.door24({ open: 0, ...CLEARd }); SET.awning24(1); cower(t); SET.tumble24('mia', tn(8.4, 0, 172.6), -PI / 2, box31(), t, t31, { head: v3(0, 0, 1), gy: gyW });
    if (t < W(33, 'it') - 0.35) canvas33(t); else home33(t); return {}; }, subs: [
    sp('skid', 0, (A, t) => mv(tn(9.5, 2.6, 164.5), tn(0, 5.5, 176), tn(9.0, 2.6, 165.5), tn(0, 5.5, 176), ST(33), W(33, 'sniff'))(t), { drift: DS, wide: 45, fov: 76, lmax: 20 }),
    sp('sniff', 'sniff', (A, t) => mv(tn(5.0, 2.4, 172.8), tn(0.3, 6.0, 174.5), tn(7.5, 10.5, 172.0), tn(0, 4.0, 156), W(33, 'sniff'), ST(34))(t), { drift: DF, wide: 45, fov: 76, lmax: 15 }),
  ] };
  // L34 "Then I saw it again. From behind the Ram, the door grows huge. Mrs. Dove was just in the way." THE SECOND LOOK: shot 0
  // replayed from BEHIND the Ram, over its horns (the story clock tau mapped so the scoop lands on 'mrs'): the CLEAR mirror, its
  // own reflection growing huge, head lowered right back at it; 'mrs': Mrs. Dove runs into the middle of the line, scooped by accident
  const off34 = W(34, 'mrs') + 0.1 - HC;
  LN[34] = { ...DUSK, stage: (t) => { const tau = t - off34; hookAt(tau, { door: { ...CLEAR, glint: 0.4, gpos: 0.5 } }); return { flash: 0.35 }; }, subs: [
    sp('behind', 0, (A, t) => { const r = RAM.root.position, hc = RAM.headC(); return { P: r.clone().add(v3(1.6, 10.6, -3.5)), L: tn(0, 4.2, 176) }; }, { drift: DS, wide: 60, fov: 70, lmax: 12 }),
    sp('mrs', 'mrs', (A, t) => mv(TAKES[0], TAKES[1], TAKES[2], TAKES[3], W(34, 'mrs'), ST(35))(t), { drift: DS, wide: 60, lmax: 30 }),
  ] };
  // L35 "Next day, we found her on a mountain ledge, eating a banana. Alive." DAYLIGHT: the family + townsfolk climbing the zig-zag
  // path toward the ledge; 'eating': Mrs. Dove sitting on the ledge (ledgeSit24), munching the banana, annoyed but fine
  let SIT35 = null;
  const ledgeTop = () => SIT35 || (SIT35 = (() => { const c0 = T24.ledge.position.clone().setY(T24.ledgeTop); let best = c0, bs = -1;
    for (let dx = -3; dx <= 3; dx += 0.5) for (let dz = -3; dz <= 3; dz += 0.5) { const c = c0.clone().add(v3(dx, 0, dz)); let ok = 0; for (const ox of [-0.9, 0, 0.9]) for (const oz of [-0.9, 0, 0.9]) { const y = SET.gyRay24(c.x + ox, c.z + oz, c.y + 1.4); if (Math.abs(y - c0.y) < 0.015) ok++; } const sc = ok * 10 - Math.hypot(dx, dz); if (sc > bs) { bs = sc; best = c; } }
    return best; })());
  LN[35] = { ...DAY, stage: (t, tag) => { const top = ledgeTop(); SET.ledgeSit24('dove', top, PI * 0.8, t);
    if (tag === 'climb') { const lp = T24.ledge.position; [['dad', -5.5, 7.5], ['dan', -4.0, 9.0], ['mia', -3.0, 10.2], ['mom', -6.6, 9.4]].forEach(([id, dx, dz], k) => { const p = lp.clone().add(v3(dx, 0, dz)); p.y = SET.gy(p.x, p.z, p.y + 6); st(id, p, PI * 0.82, t + k, k === 2 ? 'happy' : 'surprised', { gy: (x, z) => SET.gy(x, z, p.y + 3) }); }); }
    return {}; }, subs: [
    sp('climb', 0, (A, t) => { const c = mid(['dad', 'dan', 'mia', 'mom']), d = pos('dove').add(v3(0, 1, 0)); return mv(c.clone().add(v3(-5.5, 0.9, 7.5)), c.clone().lerp(d, 0.6), c.clone().add(v3(-5.0, 0.9, 6.8)), c.clone().lerp(d, 0.62), ST(35), W(35, 'eating'))(t); }, { drift: DF, wide: 30, fov: 74, lmax: 12 }),
    sp('banana', 'eating', (A, t) => { const p = pos('dove').add(v3(0, 0.9, 0)); return mv(p.clone().add(v3(-3.6, 0.6, 2.6)), p.clone(), p.clone().add(v3(-3.0, 0.5, 2.1)), p.clone(), W(35, 'eating'), ST(36))(t); }, { drift: DD, wide: 20, fov: 50 }),
  ] };
  // L36 "Mr. Platt painted the door the dullest brown ever. He loves it." DAY: Mr. Platt (earbuds, humming) rolling the round door a
  // flat dull brown (paint24: the roller nap on the door, the band painted down), the awning down beside it; push in to his face
  LN[36] = { ...DAY, stage: (t) => { const band = 0.45 + 0.25 * sm(ST(36), EN(36), t); const D = doorPt(-0.8, 2.75, { band, refl: 0.15 }); SET.door24({ open: 0, band, refl: 0.15 }); SET.awning24(0);
    if (D) SET.paint24('platt', { c: D.p, n: D.n }, t, { gy: gyW }); SET.prop24('tray', { p: tn(-3.4, PLAT + 0.01, 174.6), ry: 0.3 }); return {}; }, subs: [
    sp('paint', 0, (A, t) => { const h = head('platt'); return mv(tn(-5.4, 3.2, 172.8), tn(-0.9, 3.0, 175.5), h.clone().add(v3(-1.8, 0.05, 0.45)), h.clone().add(v3(0, -0.2, 0.1)), ST(36), ST(37))(t); }, { drift: DD, wide: 14, fov: 68 }),
  ] };
  // L37 "Now, in this town, nobody polishes the bank door." DUSK: long lens up the street from the plaza: Daniel + Mia walking up past
  // the bank, far up at the gate the Ram glances down at the brown door, yawns and lies down; 'nobody': the TOWN SIGN, readable;
  // 'door': back up the street, the Ram lying down at the gate, held 1.7 s past the last word
  const ram37 = t => { SET.gate24(1); const p = rp(0, 0.5), base = { p, ry: PI, ground: gyR }; let pose = { ...base, ...RAM.CALM };
    const tg = ST(37) + 0.1, gl = RAM.glance(sm(tg, tg + 0.6, t) * (1 - sm(tg + 1.2, tg + 1.6, t))); pose = { ...pose, neck: [pose.neck[0] + gl.neck[0], 0], head: [pose.head[0] + gl.head[0], 0, 0] };
    const yw = RAM.yawnAt(t, W(37, 'door') - 0.2, 1.5); pose = { ...pose, jaw: yw.jaw, lidAll: Math.max(pose.lidAll, yw.lidAll), neck: [pose.neck[0] + yw.neck[0], 0], head: [pose.head[0] + yw.head[0], 0, yw.head[2]] };
    const lu = sm(W(37, 'door') + 0.9, W(37, 'door') + 2.3, t); if (lu > 0) { const li = RAM.lie(lu, base); pose = { ...pose, bodyY: li.bodyY, legs: li.legs, pitch: li.pitch, lidAll: Math.max(pose.lidAll, li.lidAll), neck: [lerp(pose.neck[0], li.neck[0], lu), 0], head: [lerp(pose.head[0], li.head[0], lu), 0, 0] }; }
    RAM.pose({ ...pose, lookAt: DOOR() }); };
  const kidsZ37 = t => 147 - 1.1 * (t - ST(37));
  const kids37 = t => { const z = kidsZ37(t); E.walk('dan', gp(-1.0, 147), gp(-1.0, 131), (147 - z) / 16, t, { speed: 7, calm: true, face: 'happy' }); SET.groundFeet('dan', gyW); E.walk('mia', gp(0.6, 147.3), gp(0.6, 131.3), (147 - z) / 16, t + 0.3, { speed: 7, calm: true, face: 'happy' }); SET.groundFeet('mia', gyW); };
  LN[37] = { ...DUSK, stage: (t, tag) => { SET.door24({ paint: 1, refl: 0 }); SET.awning24(0); SET.townSign24(1); if (tag !== 'sign') { ram37(t); kids37(t); } return {}; }, subs: [
    sp('walk', 0, (A, t) => mv(tn(0.6, 2.4, 165.0), L(0, 7.0, 0), tn(1.4, 2.3, 164.0), L(0, 7.0, 0), ST(37), W(37, 'nobody'))(t), { drift: DF, wide: 120, fov: 32, lmax: 12 }),
    sp('sign', 'nobody', (A, t) => { const g = T24.townSign, c = g.localToWorld(v3(0, 2.0, 0)); return mv(c.clone().add(v3(1.0, 0.2, -8.6)), c.clone(), c.clone().add(v3(0.8, 0.2, -7.8)), c.clone(), W(37, 'nobody'), W(37, 'door'))(t); }, { drift: DD, wide: 30, fov: 62 }),
    sp('home', 'door', (A, t) => mv(tn(0.5, 2.5, 163.5), L(0, 6.0, 0), tn(0.4, 2.7, 162.5), L(0, 5.0, 0), W(37, 'door'), EN(37) + 1.7)(t), { drift: DF, wide: 120, fov: 30, lmax: 12 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    T.SUB[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.lmax; o.P = o.P || [0, 0, 0]; o.L = o.L || [0, 0, -1]; return o; });
    T.SHOTS[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag && q.lens), SB = spec && T.SUB[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs.find(q => q.lens); SB = T.SUB[i].find(q => q.tag === spec.tag); }
      const t = E.CUR.T ?? tt ?? E.T;
      const dry = !window.READY;
      satRestore(); SET.worldReset24(); hideAll(); RAM.reset(); RAM.root.userData.qaHeldBy = null; SET.phones24(false); SET.keys24(false); SET.cape24(false); SET.truck24({ crush: 1 });
      let A = {};
      if (!dry) { try { A = ln.stage(t, spec.tag) || {}; } catch (e) { chk('ERR' + i + spec.tag, String(e.stack).slice(0, 900)); } }
      const lk = ln.lookOf ? ln.lookOf(spec.tag, t) : ln;
      let P, Lk; try { ({ P, L: Lk } = spec.lens(A, t)); } catch (e) { if (!dry) chk('LENSERR' + i + spec.tag, String(e.stack).slice(0, 400)); P = tn(0, 4, 150); Lk = tn(0, 4, 170); }
      { const g1 = gyW(P.x, P.z); if (P.y < g1 + 0.3) P.y = g1 + 0.3; }
      if (A.shake) P = P.clone().add(SET.rumble24(t, A.shake));
      { const dL = Lk.clone().sub(P), n = dL.length(), lm = spec.lmax ?? 7; if (n > lm) Lk = P.clone().addScaledVector(dL, lm / n); }
      look(lk.look, Lk); if (SET.frame24) SET.frame24(lk.look);
      if (A.sunDir) { E.sun.position.copy(Lk).add(A.sunDir.clone().setLength(80)); E.sun.target.position.copy(Lk); E.sun.target.updateMatrixWorld(); }
      if (A.flash) { const Lq = E.LOOKS[lk.look]; Lq.sat = lerp(SAT0[lk.look] ?? 1, 0.25, A.flash); }
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = Lk.toArray(); if (spec.fov) SB.fov = spec.fov;
      cam();
      if (!dry) chk(i + spec.tag + (t * 2 | 0), 't', t.toFixed(2), 'P', f3(P), 'L', f3(Lk));
    };
  }
}
