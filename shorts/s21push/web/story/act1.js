// s21 "Never Stop Pushing" - ACT 1 (lines 0-11 = docs/shotlist.md S01-S27): the hook (the whole street mid-push into the two
// tipping kings), THE METER, Mr. Gary's pancake + mailbox, the drone pull-back, a pole in every porch, the BOOM demo dip, Daniel
// reading with his back on the family pole, PLANT A (the book open face down = a tiny roof), Mom's "Close it!", Mia's yellow copy,
// Dad's "So we push", the classroom C, the birthday cake, Dad asleep on the wall, Grandma's walker, the wedding couple, the night shift.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 11], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl21.js (the runnable shot list), self-contained (docs/ACT_NOTES.md SHARED INIT): street21 / kings21 /
// world21 are built idempotently (the same guards as sl21.js: SET.kings / SET.K21 / SET.MAP.MailSlot21).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds. Lenses are re-solved every frame and written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins)
// and drift ride on top. THE METER sub-shots use SET.meter21()'s fixed P / L / fov verbatim (identical framing in every act).
import { street21 } from './m21/street21.js';
import { kings21 } from './m21/kings21.js';
import { world21 } from './m21/world21.js';
function build(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ SHARED INIT (guarded, as sl21.js)
  if (!SET.kings) { world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    street21(E, {}); }
  if (!SET.K21) kings21(E);
  if (!SET.MAP.MailSlot21) world21(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const MAP = SET.MAP, mn = SET.mn, K21 = SET.K21, KEY = K21.keys;
  // ------------------------------------------------------------------------------------------------ helpers (sl21.js)
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const gy = (x, z) => SET.gy(x, z);
  const G = (x, z) => { const p = mn(x, 0, z); p.y = gy(p.x, p.z); return p; };            // a street point on the ground
  const M = (x, y, z) => mn(x, y, z);
  const ryTo = (p, X) => Math.atan2(-(X.x - p.x), -(X.z - p.z));                       // R6 ry so that p faces X (PI faces +z)
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const st = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; const q = p.clone(); q.y = gy(q.x, q.z); S(id, q, ry, { t, face, calm: true, ...pose }); SET.groundFeet(id); return CH[id]; };
  const stIn = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; S(id, p.clone(), ry, { t, face, calm: true, ...pose }); SET.groundFeet(id); return CH[id]; };   // rooms
  const mv = (P0, L0, P1, L1, ta, tb) => (t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const mvS = (p0, l0, p1, l1, ta, tb) => mv(M(...p0), M(...l0), M(...p1), M(...l1), ta, tb);   // street-local arrays
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d)), L: X.clone().add(v3(0, dy, 0)) }; };
  const arc = (X, az0, az1, el, d0, d1, dy, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return around(X, lerp(az0, az1, k), el, lerp(d0, d1, k), dy); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const meter = (at, o = {}) => ({ ...SET.meter21({ at }), lens: () => ({ P: MAP.MeterP.clone(), L: MAP.MeterL.clone() }), meter: true, wide: 150, ...o });
  const chk = (k, ...a) => { if (!window.A1LOG || LOG[k]) return; LOG[k] = 1; console.warn('ACT1', k, ...a); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  // ------------------------------------------------------------------------------------------------ the world state per story time
  if (SET.fx21) { SET.fx21.notches = [KEY.demo, KEY.n1, KEY.n2, KEY.n3]; SET.fx21.bonkT = KEY.bonk; }
  const sched = K21.sched;
  const alive = (key, t) => { const ts = sched[key]; return ts === undefined || t < ts; };
  const pole = key => { const l = SET.lots21[key]; return l && l.pole ? SET.pole21(l.pole) : null; };
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i]);
  const crewOn = (key, ids, t, o = {}) => { if (!alive(key, t)) return []; const pl = pole(key); if (!pl) { chk('nopole' + key); return []; } return SET.pushCrew21(pl, ids.filter(i => CH[i]), t, o); };
  const CREWS = [['BARBER', 0, 4], ['GRANDMA', 4, 3], ['SCHOOL', 7, 4], ['house_-14.5_-1', 11, 3], ['house_-40.5_1', 14, 3], ['house_0_1', 17, 3],
    ['house_14.5_1', 20, 3], ['house_14.5_-1', 23, 3], ['house_27.5_1', 26, 3], ['TOWNHALL', 29, 3], ['house_40.5_1', 32, 2], ['house_40.5_-1', 34, 2]];
  const town = (t, o = {}) => { for (const [key, a, n] of CREWS) { if (o.only && !o.only.includes(key)) continue; if (o.skip && o.skip.includes(key)) continue; crewOn(key, VX.slice(a, a + n), t, o.crew || {}); } };
  // what the world shows at story time t (the same routine as sl21.js / act2 / act3: everything a pure function of t)
  const world21At = (t, lk) => {
    SET.leaners21(t);
    const haze = (lk === 'fdusk' || lk === 'fstorm' || lk === 'fnight') ? 1 - sm(W(32, 'settled'), W(32, 'settled') + 1.2, t) : 0;
    if (SET.sky21) SET.sky21({ zen: lk === 'fnight' ? 0x141c34 : lk === 'fsun' ? 0x4f86d8 : lk === 'fstorm' ? 0x4a4f5e : 0x3c3f86, haze: lk === 'fnight' && t > W(32, 'settled') ? 0 : haze });
    if (SET.bakery21) SET.bakery21(t >= KEY.elbowHit ? 'flat' : 'whole');
    if (SET.chimney21 && t >= KEY.jewelHit) SET.chimney21(t - KEY.jewelHit);
    if (SET.flagpole21) { const k = sm(W(18, 'we'), W(18, 'now') - 0.1, t); if (t >= W(18, 'we')) SET.flagpole21(k, { lift: 1 - k }); }
    if (SET.kitchen21) SET.kitchen21({ book: t >= W(21, 'now') && t < W(34, 'and') ? 'sill' : 'table', mia: t >= W(7, 'mia') });
    if (t >= KEY.fall0 && t < KEY.bonk + 1.0 && SET.fall21) SET.fall21(1);
    if (t >= KEY.bonk && t < KEY.bonk + 6 && SET.bonk21) SET.bonk21(t - KEY.bonk);
  };
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const DUSK = { look: 'fdusk' }, NIGHT = { look: 'fnight' }, ROOM = { look: 'froom', room: true };
  // ------------------------------------------------------------------------------------------------ rooms
  const KI = MAP.Kitchen21, KR = (x, y, z) => KI.clone().add(v3(x, y, z));
  const BOOK = () => MAP.Book21.clone();
  const KMOM = () => MAP.Stove21.clone();
  const bookLens = (az, el, d, dy = 0.02, at = BOOK) => around(at().add(v3(0, 0.08, 0)), az, el, d, dy);
  const CL = MAP.Class21;
  const famPl = () => pole('FAMILY');
  // a lens on a pole crew: AHEAD of them along the pole (toward the stone) and out to the street side, looking back at their faces
  const poleCam = (ids, pl, ahead = 3.0, side = 0.8, h = 1.6, lift = 0) => { const vis = ids.filter(i => CH[i] && CH[i].g.visible); if (!vis.length || !pl) return { P: M(0, 2, 10), L: M(0, 2, 0) };
    const hs = vis.map(head), c = hs.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / hs.length); const D = pl.B.clone().sub(pl.A).setY(0).normalize();
    const h0 = hs[0], s0 = h0.clone().sub(pl.A).dot(pl.D), ax = pl.A.clone().addScaledVector(pl.D, s0); let out = h0.clone().sub(ax).setY(0); if (out.lengthSq() < 1e-6) out = v3(-D.z, 0, D.x); out.normalize();
    const P = c.clone().addScaledVector(D, ahead).addScaledVector(out, side); P.y = gy(P.x, P.z) + h; return { P, L: c.clone().add(v3(0, lift, 0)) }; };
  const offMv = (ids, o0, o1, ta, tb, dy = 0, pt = null) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); const hs = ids.map(head); const c = pt ? pt() : hs.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / hs.length);
    return { P: c.clone().add(v3(lerp(o0[0], o1[0], k), lerp(o0[1], o1[1], k), lerp(o0[2], o1[2], k))), L: c.clone().add(v3(0, dy, 0)) }; };
  const hArc = (ids, az0, az1, el, d0, d1, dy, ta, tb) => t => { const vis = ids.filter(i => CH[i] && CH[i].g.visible); const c = vis.length ? vis.map(head).reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / vis.length) : M(0, 2, 0); return arc(c, az0, az1, el, d0, d1, dy, ta, tb)(t); };
  const pcMv = (ids, pl, a0, s0, a1, s1, h, lift, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return poleCam(ids, pl, lerp(a0, a1, k), lerp(s0, s1, k), h, lift); };
  // a lens IN FRONT of a character (its body yaw), azOff deg off its nose, el deg up, d m from the heads' midpoint (faces always read)
  const fwdOf = id => { const f = v3(0, 0, -1).applyQuaternion(CH[id].g.getWorldQuaternion(new THREE.Quaternion())); f.y = 0; return f.normalize(); };
  const fcam = (ids, azOff, el, d, Loff = [0, 0, 0], ref = null) => { const vis = ids.filter(i => CH[i] && CH[i].g.visible); if (!vis.length) return { P: M(0, 2, 10), L: M(0, 2, 0) };
    const c = vis.map(head).reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / vis.length); const f = fwdOf(ref || vis[0]); const a = Math.atan2(f.x, f.z) + azOff * PI / 180;
    const r = around(c, a * 180 / PI, el, d, 0); r.L.add(v3(...Loff)); return r; };
  const fMv = (ids, a0, a1, el0, el1, d0, d1, L0, L1, ta, tb, ref = null) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta));
    return fcam(ids, lerp(a0, a1, k), lerp(el0, el1, k), lerp(d0, d1, k), L0.map((x, j) => lerp(x, L1[j], k)), ref); };
  // the kitchen: the far side of the table (between the table and the window wall), facing the open front (+z) = the lens
  const KFAR = (dx = 0) => { const e = MAP.TableEdge21 || KR(0.6, 0, 2.2), cz = (MAP.Book21 || e).z - 0.05; return v3(e.x + dx, e.y, 2 * cz - e.z); };

  // ================================================================================================ ACT 1 (lines 0-11)
  // L0 THE HOOK. Frame 0 MID-ACTION: low on the cobbles among the crews, every pole straining up into KING A (25 deg, dust
  // trickling off his chin, pebbles in the air), king b's crown at the far right; "Because": THE METER (both crowns, the gap);
  // "the Leaners": low under king a, crash-in on "fall".
  LN[0] = { ...DUSK, stage: (t, tag) => { if (tag !== 'meter') town(t, { only: tag === 'hook' ? ['BARBER', 'GRANDMA', 'SCHOOL', 'house_-14.5_-1', 'house_-40.5_1', 'house_0_1', 'house_14.5_1', 'house_14.5_-1'] : ['BARBER', 'SCHOOL', 'house_-40.5_1'] }); return {}; }, subs: [
    sp('hook', 0, (A, t) => mvS([-9.0, 1.8, -6.5], [-48, 28, -7], [-6.4, 2.2, -7.1], [-48, 28.6, -6.9], 0, W(0, 'because'))(t), { drift: { ...DS, push: 0 }, wide: 140 }),   // hunt: DS's push dollied the crew out of frame: an eased pull-back, no push
    meter('because'),
    sp('face', 'the', (A, t) => mvS([-6, 1.8, 3.5], [-44, 52, -2], [-8, 1.9, 3.0], [-44, 56, -2], W(0, 'the'), TM[1].start)(t), { drift: DF, wide: 100, beats: [crash([0, 'fall'], 0.66)] }),
  ] };
  // L1 Mr. Gary: a low dolly past the PANCAKE, crash on "pancake"; "He": the big blue mailbox, Gary's head + arm out of the slot, waving.
  LN[1] = { ...DUSK, stage: (t, tag) => { if (tag === 'mailbox' && SET.garyMailbox21) { const k = sm(W(1, 'he') - 0.05, W(1, 'lives'), t); if (SET.mailFlap21) SET.mailFlap21(k); SET.garyMailbox21(null, k, t, { wave: 1 }); } return {}; }, subs: [
    sp('pancake', 0, (A, t) => mvS([-56.5, 5.2, 4.5], [-52, 0.4, 16], [-59, 4.0, 6.5], [-51, 0.5, 16], TM[1].start, W(1, 'he'))(t), { drift: DS, wide: 40, beats: [crash([1, 'pancake'], 0.7)] }),
    sp('mailbox', 'he', (A, t) => { const S0 = MAP.MailSlot21 || MAP.Mailbox; return mv(S0.clone().add(v3(1.25, 0.35, -2.7)), S0.clone().add(v3(0, -0.45, 0)), S0.clone().add(v3(1.0, 0.3, -2.3)), S0.clone().add(v3(0, -0.42, 0)), W(1, 'he'), TM[2].start)(t); }, { drift: DD, wide: 20 }),
  ] };
  // L2 the drone pull-back: both kings tipping toward each other over the whole town; "Every": a pan along the north porches.
  LN[2] = { ...DUSK, stage: (t, tag) => { if (tag === 'porches') town(t, { only: ['SCHOOL', 'house_-14.5_-1', 'BARBER', 'GRANDMA'] }); return {}; }, subs: [
    sp('drone', 0, (A, t) => mvS([72, 86, 108], [0, 26, 0], [86, 100, 128], [0, 24, 0], TM[2].start, W(2, 'every'))(t), { drift: DF, wide: 180 }),
    sp('porches', 'every', (A, t) => mvS([-8, 2.2, -1.5], [-18, 4.5, -10], [-17, 2.3, -2.0], [-30, 5.5, -10], W(2, 'every'), TM[3].start)(t), { drift: DS, wide: 50 }),
  ] };
  // L3 THE METER (teaching): the gap; "Every time we slip": one crew slips, BOOM = the demo dip, crash-in, pebble rain;
  // "It gets smaller": the meter again, the gap a touch narrower.
  LN[3] = { ...DUSK, stage: (t, tag) => { if (tag === 'slip' || tag === 'boom') { const sl = sm(W(3, 'slip') - 0.1, W(3, 'boom'), t); crewOn('house_14.5_-1', VX.slice(23, 26), t, { slide: 0.5 * sl, shake: 1 }); crewOn('TOWNHALL', VX.slice(29, 32), t); } return {}; }, subs: [
    meter(0),
    sp('slip', 'every', (A, t) => hArc(VX.slice(23, 26), -12, -20, 12, 5.0, 4.5, -0.2, W(3, 'every'), W(3, 'boom'))(t), { drift: DD, wide: 40 }),
    sp('boom', 'boom', (A, t) => mvS([12, 1.3, 1.5], [45, 55, -1], [13, 1.25, 1.3], [45, 56, -1], W(3, 'boom'), W(3, 'it'))(t), { drift: DS, wide: 80, beats: [crash([3, 'boom'], 0.62)] }),
    meter('it'),
  ] };
  // L4 Daniel: his BACK against the family pole on the porch, feet braced, reading the red book; he glances at the lens on "back".
  LN[4] = { ...DUSK, stage: (t) => { const pl = famPl(); const P = M(-35.0, 2.0, -3.2); SET.backRead21('dan', pl, t, { look: P, lookK: sm(W(4, 'back') - 0.2, W(4, 'back') + 0.1, t) * (1 - sm(W(4, 'so'), W(4, 'can'), t)) }); return {}; }, subs: [
    sp('porch', 0, (A, t) => fMv(['dan'], 28, 14, -2, 0, 3.5, 2.9, [0, -0.35, 0], [0, -0.35, 0], TM[4].start, TM[5].start)(t), { drift: DD, wide: 30 }),
  ] };
  // L5 PLANT A: kitchen; Daniel at the table sets the red book down open face-down; "Like a tiny roof": table-level close, it stands.
  LN[5] = { ...ROOM, stage: (t) => { const p = KFAR(); stIn('dan', p, ryTo(p, BOOK()), t, 'friendly', { reach: 1 - sm(W(5, 'face'), W(5, 'like'), t) }); return {}; }, subs: [
    sp('set', 0, (A, t) => { const b = BOOK(); return mv(b.clone().add(v3(0.3, 0.62, 1.25)), b.clone().add(v3(0, 0.12, -0.12)), b.clone().add(v3(0.15, 0.55, 1.05)), b.clone().add(v3(0, 0.1, -0.1)), TM[5].start, W(5, 'like'))(t); }, { drift: DT, wide: 12 }),
    sp('roof', 'like', (A, t) => { const a = bookLens(-4, 5, 1.2, 0.3), b = bookLens(2, 5, 1.05, 0.26); return mv(a.P, a.L, b.P, b.L, W(5, 'like'), TM[6].start)(t); }, { drift: DT, fov: 45, wide: 8 }),
  ] };
  // L6 "Daniel! You'll break the spine! Close it!": Mom spins from the stove, the spoon pointing at the book;
  // "It stands up by itself, Mom.": Daniel shrugs, taps the book: it stays standing.
  LN[6] = { ...ROOM, stage: (t, tag) => { const pm = KMOM(); const spin = sm(TM[6].start, W(6, "you'll"), t);
    if (CH.mom) { SET.momPoint21('mom', pm, ryTo(pm, BOOK()) + PI * (1 - spin), BOOK().add(v3(0, 0.1, 0)), t, { spin }); if (spin > 0.5) SET.aim('mom', 'ArmL', 0.12, 0, -0.18); }   // hunt: her free arm hung out at 43 deg (T-ish)
    const p = KFAR(); stIn('dan', p, ryTo(p, BOOK()), t, tag === 'shrug' ? 'happy' : 'friendly', tag === 'shrug' ? { reach: sm(W(6, 'up'), W(6, 'by'), t) * (1 - sm(W(6, 'itself'), W(6, 'mom'), t)) } : {}); return {}; }, subs: [
    sp('mom', 0, (A, t) => { const L = KMOM().add(v3(0, 1.5, 0)); return mv(L.clone().add(v3(-1.6, 0.4, 3.4)), L.clone(), L.clone().add(v3(-1.3, 0.3, 2.9)), L.clone(), TM[6].start, W(6, 'it', 1))(t); }, { drift: DD, wide: 12 }),
    sp('shrug', 'it#1', (A, t) => { const b = BOOK().add(v3(0, 0.3, 0)); return arc(b, 14, 4, 14, 1.15, 1.0, -0.2, W(6, 'it', 1), TM[7].start)(t); }, { drift: DT, wide: 12 }),
  ] };
  // L7 "Mia copies me.": Mia sets her yellow book face-down beside his: two tiny roofs; "Dad says": Dad, shoulder in the family pole on
  // the porch; "So we push.": Dad holds to the end of the line.
  LN[7] = { lookOf: tag => (tag === 'dad' ? DUSK : ROOM), stage: (t, tag) => {
    if (tag === 'mia') { const p = KFAR(0.45); stIn('mia', p, ryTo(p, MAP.BookMia21 || BOOK()), t, 'grin', { reach: 1 - sm(W(7, 'copies'), W(7, 'me'), t) }); const q = KFAR(-0.5); stIn('dan', q, ryTo(q, BOOK()), t, 'friendly'); }
    if (tag === 'dad') { const pl = famPl(); SET.shoulderPush21('dad', pl, t, {}); if (CH.dad.P.Head) CH.dad.P.Head.rotateX(0.18 * Math.max(0, Math.sin((t - W(7, 'said')) * 5))); SET.backRead21('dan', pl, t, {}); }
    return {}; }, subs: [
    sp('mia', 0, (A, t) => { const a = bookLens(15, 26, 1.2, -0.02, () => (MAP.BookMia21 || BOOK()).clone().lerp(BOOK(), 0.5)), b = bookLens(5, 24, 1.05, -0.02, () => (MAP.BookMia21 || BOOK()).clone().lerp(BOOK(), 0.5)); return mv(a.P, a.L, b.P, b.L, TM[7].start, W(7, 'dad'))(t); }, { drift: DT, wide: 10 }),
    sp('dad', 'dad', (A, t) => { const h = head('dad'); return arc(h, -40, -24, 6, 4.8, 4.0, -0.6, W(7, 'dad'), TM[8].start)(t); }, { drift: DD, wide: 30 }),
  ] };
  // L8 the classroom: desks face the windows, a pole out through each pane, kids pushing; the teacher holds up the card ("I got a C"
  // crash); "Birthday cake?": the party room, the kid nudges the cake with his forehead, both hands on the pole.
  const CLK = ['v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'b1', 'b2', 'b3'];
  LN[8] = { ...ROOM, stage: (t, tag) => {
    if (tag === 'class' || tag === 'card') { (MAP.ClassPole21 || []).forEach((cp, j) => { const pl = SET.mkPole21(cp.B, cp.C, 0.38, 0.43); SET.pushCrew21(pl, CLK.slice(j * 2, j * 2 + 2).filter(i => CH[i]), t, {}); });
      const pt = CL.clone().add(v3(1.2, 0, 3.4)); pt.y = MAP.ClassTeacher21.y; SET.holdCard21('tchr', pt, ryTo(pt, CL.clone().add(v3(-5, 0, 4.6))), t, { h: 0.55 }); const pd = (MAP.ClassDesks21 && MAP.ClassDesks21[4]) ? MAP.ClassDesks21[4].kid.clone() : CL.clone(); pd.x -= 1.2; stIn('dan', pd, ryTo(pd, pt), t, tag === 'card' ? 'happy' : 'friendly'); }
    if (tag === 'cake') { const C = MAP.Cake21; const top = C.y + 0.23 * 1.6 * 0.5; const k = sm(W(8, 'push'), W(8, 'forehead') + 0.3, t); if (SET.cakeSlide21) SET.cakeSlide21(k);
      const p = C.clone().add(v3(0, top - C.y, 0.38 - 0.6 * k)); const pp = MAP.PartyPole21; SET.cakePush21('bkid', { p, dir: v3(0, 0, -1) }, pp ? SET.mkPole21(pp.B, pp.C, 0.38, 0.43) : null, t, { table: C.y + 0.01, gy: () => MAP.PartyKid21.y, frosting: t > W(8, 'forehead') });
      if (SET.frosting21) SET.frosting21(t > W(8, 'forehead')); }
    return {}; }, subs: [
    sp('class', 0, (A, t) => mv(CL.clone().add(v3(-1.5, 2.8, -4.4)), CL.clone().add(v3(3.0, 1.2, 0.5)), CL.clone().add(v3(-0.8, 2.6, -3.8)), CL.clone().add(v3(3.2, 1.3, 0.4)), TM[8].start, W(8, 'i'))(t), { drift: DS, wide: 20 }),
    sp('card', 'i', (A, t) => { const h = head('tchr'); const d = CL.clone().add(v3(-5, h.y - CL.y, 4.6)).sub(h).normalize(); const a = around(h, -70, 2, 3.3, -0.6), b = around(h, -80, 2, 2.9, -0.55); return mv(a.P, a.L, b.P, b.L, W(8, 'i'), W(8, 'birthday'))(t); }, { drift: DD, wide: 14, beats: [crash([8, 'c'], 0.75)] }),
    sp('cake', 'birthday', (A, t) => { const C = MAP.Cake21.clone(), k = eio((t - W(8, 'birthday')) / (TM[9].start - W(8, 'birthday')));   // hunt: an arc from behind-side (his bent body, the pole) round to his face on the cake
      return { P: C.clone().add(v3(lerp(1.9, 1.5, k), lerp(1.05, 0.62, k), lerp(1.9, -0.4, k))), L: C.clone().add(v3(0, lerp(0.1, 0.15, k), lerp(0.6, 0.35, k))) }; }, { drift: DT, wide: 12 }),
  ] };
  // L9 night: Dad asleep standing against the living-room wall, snoring, feet still churning; "Grandma": Grandma pushing her pole
  // with her walker (tennis balls), moonlit street.
  LN[9] = { lookOf: tag => (tag === 'sleep' ? { look: 'fnight', room: true } : NIGHT), stage: (t, tag) => {
    if (tag === 'sleep') { if (SET.livingNight21) SET.livingNight21(1); const wp = MAP.DadWall21.clone(); SET.asleepWall21('dad', { p: wp, n: v3(0, 0, 1) }, wp.clone().add(v3(0, 0, 0.9)), t, { turn: -0.8 }); }
    if (tag === 'walker') { const pl = pole('GRANDMA'); SET.walkerPush21('gma', pl, SET.poleS21(pl, 0.9), 1, t, {}); crewOn('BARBER', VX.slice(0, 3), t); }
    return {}; }, subs: [
    sp('sleep', 0, (A, t) => { const h = head('dad'); return arc(h, 70, 85, 4, 3.0, 2.7, -0.6, TM[9].start, W(9, 'grandma'))(t); }, { drift: DT, wide: 14 }),
    sp('walker', 'grandma', (A, t) => pcMv(['gma'], pole('GRANDMA'), 3.0, 0.6, 2.6, 0.6, 1.4, -0.2, W(9, 'grandma'), TM[10].start)(t), { drift: DD, wide: 30 }),
  ] };
  // L10 the wedding: bride + groom on one pole (house 0 S) cheek to cheek, guests clapping one-handed on the next pole;
  // "Cheek to cheek": closer, the sideways kiss.
  const wedX = () => { const pl = pole('house_0_1'); return pl.A.clone().addScaledVector(pl.D, SET.poleS21(pl, 1.15)).add(v3(0, 0.45, 0)); };
  const wedLens = { couple: t => arc(wedX(), 66, 60, 32, 5.8, 5.2, -0.75, TM[10].start, W(10, 'cheek'))(t), kiss: t => arc(wedX(), 62, 70, 26, 3.0, 2.7, -0.3, W(10, 'cheek'), TM[11].start)(t) };
  LN[10] = { ...DUSK, stage: (t, tag) => { const pl = pole('house_0_1'); SET.couplePush21('bride', 'groom', pl, SET.poleS21(pl, 1.15), t, { kiss: sm(W(10, 'cheek') - 0.1, W(10, 'cheek', 1), t), look: wedLens[tag](t).P });
    crewOn('house_14.5_1', VX.slice(20, 23), t); ['v12', 'v13', 'v15'].forEach((id, j) => { const p = G(-3.2 - 1.3 * j, 3.6 + 0.8 * j); st(id, p, ryTo(p, G(0, 8)), t + j, 'happy', { clap: 1 }); }); return {}; }, subs: [
    sp('couple', 0, (A, t) => wedLens.couple(t), { drift: DS, wide: 30 }),
    sp('kiss', 'cheek', (A, t) => wedLens.kiss(t), { drift: DD, wide: 20 }),
  ] };
  // (hunt) 'hold' looks from east of the pole (Daniel's face); act2's L12 'nod' looks from the south-west: no jump cut.
  // L11 NIGHT SHIFT: moonlit porch; Dad asleep on the couch (inside, "Dad slept."); "Mia and I held our pole": Daniel back on the
  // family pole, Mia pushing beside him, the lit kitchen window behind.
  LN[11] = { lookOf: tag => (tag === 'couch' ? { look: 'fnight', room: true } : NIGHT), stage: (t, tag) => {
    if (tag === 'couch') { if (SET.livingNight21) SET.livingNight21(1); SET.sleepSit('dad', v3(MAP.Couch21.x, 0.88, MAP.Couch21.z - 0.1), PI, t, {}); CH.dad.setFace('snore'); const ga = [0.6, 0.3, 0.3]; SET.aim('dad', 'ArmL', ga[0], ga[1], ga[2]); SET.aim('dad', 'ArmR', ga[0], -ga[1], -ga[2]); return {}; }
    const pl = famPl(); SET.backRead21('dan', pl, t, { book: false }); SET.aim('dan', 'ArmL', 0.12, 0, -0.1); SET.aim('dan', 'ArmR', 0.12, 0, 0.1); SET.push21('mia', pl, SET.poleS21(pl, 0.95), 1, t, { face: 'brave' }); return {}; }, subs: [
    sp('porch', 0, (A, t) => fMv(['dan'], -8, -2, 12, 10, 4.8, 4.3, [0, -0.4, 0], [0, -0.4, 0], TM[11].start, W(11, 'dad'))(t), { drift: DS, wide: 30 }),
    sp('couch', 'dad', (A, t) => { const c = MAP.Couch21.clone().add(v3(0, 1.0, 0)); return arc(c, 48, 38, 22, 3.4, 3.0, -0.25, W(11, 'dad'), W(11, 'mia'))(t); }, { drift: DT, wide: 14 }),
    sp('hold', 'mia', (A, t) => (() => { const c = head('dan').lerp(head('mia'), 0.5); return arc(c, 40, 30, 8, 3.4, 3.0, -0.3, W(11, 'mia'), TM[12].start)(t); })(), { drift: DD, wide: 20 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl21.js)
  const LINES = [0, 11], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.meter; if (!s.meter) { o.P = [0, 0, 0]; o.L = [0, 0, -1]; } return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      // the sub-shot being shown: by object (CUR.sub.s), else by tag (two METER sub-shots in L3 share the tag)
      let k = E.CUR.sub ? sub[i].indexOf(E.CUR.sub.s) : -1;
      if (k < 0) k = sub[i].findIndex(q => q.tag === E.CUR.tag); if (k < 0) k = 0;
      const spec = ln.subs[k], SB = sub[i][k];
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      const dry = !window.READY;   // the engine's sound dry run (before READY) only needs the lens
      if (!dry) world21At(t, lk.look); else SET.leaners21(t, { fx: false });
      const A = dry ? {} : (ln.stage(t, spec.tag) || {});
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = mn(0, 2, 10); L = mn(0, 2, 0); }
      if (!lk.room && !spec.meter) { const g1 = gy(P.x, P.z) ?? -1e9; if (P.y < g1 + 0.35) P.y = g1 + 0.35; }
      look(lk.look, L);
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (!dry) chk(i + spec.tag + k, 't', t.toFixed(2), 'th', SET.kingAngle21(t).toFixed(1), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','),
        'feet', ['dan', 'mia', 'mom', 'dad', 'mayor', 'gma', 'gary', 'bride', 'groom', 'tchr', 'bkid'].filter(id => CH[id] && CH[id].g.visible).map(id => id + ' ' + (SET.footY(id) - gy(CH[id].g.position.x, CH[id].g.position.z)).toFixed(2)).join(' '));
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act1(E) { return build(E); }
