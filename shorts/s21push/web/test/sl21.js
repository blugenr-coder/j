// docs/shotlist.md as runnable sub-shot lists (TEST=sl21): #21 "Never Stop Pushing" cut on build/timing.json (37 lines, the user's
// real recording, 147.1 s). Camera + staging per line on the REAL #21 world: m21/street21 (Main Street, the Leaners, the poles),
// m21/kings21 (the notch rig: SET.leaners21(T) every frame, the locked meter lens SET.meter21), m21/world21 (props, rooms, FX) and
// the #21 cast pose helpers (cast21.js), so every shot's framing, light and blocking can be judged on a still.
// The acts part copies LN[i] (stage + subs) into act1.js (lines 0-11), act2.js (12-24), act3.js (25-36).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never seconds.
// Each sub-shot has a lens fn (A, t) -> { P, L } (street-local via SET.mn, or room-local), re-solved every frame and written into the
// sub-shot's P / L before cam(), so the engine's beats (crash-ins) and drift ride on top. THE METER sub-shots use SET.meter21()'s
// fixed P / L / fov verbatim (identical framing in lines 0, 3, 15, 18, 20, 25, 30, 32).
// Run: one still per SHOT: OUT=<dir> SEGS=1,5 FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s21push/shotlist/shots21.js
//      clips: TEST=sl21 T0= T1= node src/render_range.js video 360 640 24
import { street21 } from '../story/m21/street21.js';
import { kings21 } from '../story/m21/kings21.js';
import { world21 } from '../story/m21/world21.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #21 world (if the sets part has not built it)
  if (!SET.kings) { world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    street21(E, {}); }
  if (!SET.K21) kings21(E);
  if (!SET.MAP.MailSlot21) world21(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const MAP = SET.MAP, mn = SET.mn, K21 = SET.K21, KEY = K21.keys;
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl21: no word ${w} in line ${i}`); };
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
  const METER = SET.meter21();
  const meter = (at, o = {}) => ({ ...SET.meter21({ at }), lens: () => ({ P: MAP.MeterP.clone(), L: MAP.MeterL.clone() }), meter: true, wide: 150, ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('SL21', k, ...a); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  // ------------------------------------------------------------------------------------------------ the world state per story time
  if (SET.fx21) { SET.fx21.notches = [KEY.demo, KEY.n1, KEY.n2, KEY.n3]; SET.fx21.bonkT = KEY.bonk; }
  const sched = K21.sched;
  const alive = (key, t) => { const ts = sched[key]; return ts === undefined || t < ts; };
  const pole = key => { const l = SET.lots21[key]; return l && l.pole ? SET.pole21(l.pole) : null; };
  // line 19 "More poles": two extra poles jammed in beside the town hall's (appear on 'more', split on 'split')
  const TH = SET.poles21.find(p => p.key === 'TOWNHALL');
  const EXTRA = [];
  if (TH && SET.extraPole21) [[-2.2, -3.0, 0], [2.2, 3.0, 0.18]].forEach(([dx, cx, ds], j) => {
    const p = SET.extraPole21('MORE' + j, TH.butt.clone().add(v3(dx, 0, 0)), TH.king, TH.contact.clone().add(v3(cx, 0, 0)), { from: W(19, 'more'), split: W(19, 'split') + ds });
    if (p) EXTRA.push(p); });
  const extraPl = j => EXTRA[j] ? SET.pole21(EXTRA[j]) : null;
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i]);
  const crewOn = (key, ids, t, o = {}) => { if (!alive(key, t)) return []; const pl = pole(key); if (!pl) { chk('nopole' + key); return []; } return SET.pushCrew21(pl, ids.filter(i => CH[i]), t, o); };
  // the street crews (the pole lots of the shot's half of the town); o.skip: lots not to dress
  const CREWS = [['BARBER', 0, 4], ['GRANDMA', 4, 3], ['SCHOOL', 7, 4], ['house_-14.5_-1', 11, 3], ['house_-40.5_1', 14, 3], ['house_0_1', 17, 3],
    ['house_14.5_1', 20, 3], ['house_14.5_-1', 23, 3], ['house_27.5_1', 26, 3], ['TOWNHALL', 29, 3], ['house_40.5_1', 32, 2], ['house_40.5_-1', 34, 2]];
  const town = (t, o = {}) => { for (const [key, a, n] of CREWS) { if (o.only && !o.only.includes(key)) continue; if (o.skip && o.skip.includes(key)) continue; crewOn(key, VX.slice(a, a + n), t, o.crew || {}); } };
  // what the world shows at story time t (the shot can override with o)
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
  const DUSK = { look: 'fdusk' }, NIGHT = { look: 'fnight' }, ROOM = { look: 'froom', room: true }, STORM = { look: 'fstorm' }, SUN = { look: 'fsun' };
  // ------------------------------------------------------------------------------------------------ rooms
  const KI = MAP.Kitchen21, KR = (x, y, z) => KI.clone().add(v3(x, y, z));
  const BOOK = () => MAP.Book21.clone(), SILL = () => MAP.Sill21.clone();
  const KDAN = () => MAP.KDan21.clone(), KMOM = () => MAP.Stove21.clone();
  const kitchenLens = (dx = 0) => ({ P: KR(0.8 + dx, 2.0, 5.0), L: KR(0.5 + dx, 1.3, -4.0) });
  const bookLens = (az, el, d, dy = 0.02, at = BOOK) => around(at().add(v3(0, 0.08, 0)), az, el, d, dy);
  const CL = MAP.Class21, PA = MAP.Party21, LV = MAP.Living21;
  const famPl = () => pole('FAMILY');
  // a lens on a pole crew: AHEAD of them along the pole (toward the stone) and out to the street side, looking back at their faces
  const poleCam = (ids, pl, ahead = 3.0, side = 0.8, h = 1.6, lift = 0) => { const vis = ids.filter(i => CH[i] && CH[i].g.visible); if (!vis.length || !pl) return { P: M(0, 2, 10), L: M(0, 2, 0) };
    const hs = vis.map(head), c = hs.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / hs.length); const D = pl.B.clone().sub(pl.A).setY(0).normalize();
    const h0 = hs[0], s0 = h0.clone().sub(pl.A).dot(pl.D), ax = pl.A.clone().addScaledVector(pl.D, s0); let out = h0.clone().sub(ax).setY(0); if (out.lengthSq() < 1e-6) out = v3(-D.z, 0, D.x); out.normalize();
    const P = c.clone().addScaledVector(D, ahead).addScaledVector(out, side); P.y = gy(P.x, P.z) + h; return { P, L: c.clone().add(v3(0, lift, 0)) }; };
  // a lens at an offset (street axes) from a head / two heads' midpoint, eased o0 -> o1
  const offMv = (ids, o0, o1, ta, tb, dy = 0, pt = null) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); const hs = ids.map(head); const c = pt ? pt() : hs.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / hs.length);
    return { P: c.clone().add(v3(lerp(o0[0], o1[0], k), lerp(o0[1], o1[1], k), lerp(o0[2], o1[2], k))), L: c.clone().add(v3(0, dy, 0)) }; };
  // an eased arc around the heads' midpoint (azimuths picked from a 360-degree sweep of each shot: faces clear of the poles)
  const hArc = (ids, az0, az1, el, d0, d1, dy, ta, tb) => t => { const vis = ids.filter(i => CH[i] && CH[i].g.visible); const c = vis.length ? vis.map(head).reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / vis.length) : M(0, 2, 0); return arc(c, az0, az1, el, d0, d1, dy, ta, tb)(t); };
  const pcMv = (ids, pl, a0, s0, a1, s1, h, lift, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return poleCam(ids, pl, lerp(a0, a1, k), lerp(s0, s1, k), h, lift); };
  // the kitchen: the far side of the table (between the table and the window wall), facing the open front (+z) = the lens
  const KFAR = (dx = 0) => { const e = MAP.TableEdge21 || KR(0.6, 0, 2.2), cz = (MAP.Book21 || e).z - 0.05; return v3(e.x + dx, e.y, 2 * cz - e.z); };
  const profile = (c, n, side, back, h = 0) => { const sd = v3(0, 1, 0).cross(n).normalize(); return { P: c.clone().addScaledVector(sd, side).addScaledVector(n, back).add(v3(0, h, 0)), L: c.clone() }; };

  // ================================================================================================ ACT 1 (lines 0-11)
  // L0 THE HOOK. Frame 0 MID-ACTION: low on the cobbles among the crews, every pole straining up into KING A (25 deg, dust
  // trickling off his chin, pebbles in the air), king b's crown at the far right; "Because": THE METER (both crowns, the gap);
  // "the Leaners": low under king a, crash-in on "fall".
  LN[0] = { ...DUSK, stage: (t, tag) => { if (tag !== 'meter') town(t, { only: tag === 'hook' ? ['BARBER', 'GRANDMA', 'SCHOOL', 'house_-14.5_-1', 'house_-40.5_1', 'house_0_1'] : ['BARBER', 'SCHOOL', 'house_-40.5_1'] }); return {}; }, subs: [
    sp('hook', 0, (A, t) => mvS([-7.5, 1.5, -2.6], [-60, 26, 1], [-9.5, 1.6, -2.9], [-60, 29, 1], 0, W(0, 'because'))(t), { drift: DS, wide: 140 }),
    meter('because'),
    sp('face', 'the', (A, t) => mvS([-6, 1.8, 3.5], [-44, 52, -2], [-8, 1.9, 3.0], [-44, 56, -2], W(0, 'the'), TM[1].start)(t), { drift: DF, wide: 100, beats: [crash([0, 'fall'], 0.66)] }),
  ] };
  // L1 Mr. Gary: a low dolly past the PANCAKE (the old fingertip beside it), crash on "pancake"; "He": the big blue mailbox, Gary's
  // head + arm out of the slot, waving.
  LN[1] = { ...DUSK, stage: (t, tag) => { if (tag === 'mailbox' && SET.garyMailbox21) { const k = sm(W(1, 'he') - 0.05, W(1, 'lives'), t); if (SET.mailFlap21) SET.mailFlap21(k); SET.garyMailbox21(null, k, t, { wave: 1 }); } return {}; }, subs: [
    sp('pancake', 0, (A, t) => mvS([-42, 4.2, 2.0], [-56, 0.5, 14], [-45, 3.6, 2.5], [-56, 0.8, 14], TM[1].start, W(1, 'he'))(t), { drift: DS, wide: 40, beats: [crash([1, 'pancake'], 0.7)] }),
    sp('mailbox', 'he', (A, t) => { const S0 = MAP.MailSlot21 || MAP.Mailbox; return mv(S0.clone().add(v3(1.9, 0.6, -4.2)), S0.clone().add(v3(0, -0.2, 0)), S0.clone().add(v3(1.5, 0.5, -3.6)), S0.clone().add(v3(0, -0.15, 0)), W(1, 'he'), TM[2].start)(t); }, { drift: DD, wide: 20 }),
  ] };
  // L2 the drone pull-back: both kings tipping toward each other over the whole town; "Every": a quick pan along the north porches,
  // a pole in every yard up into king a.
  LN[2] = { ...DUSK, stage: (t, tag) => { if (tag === 'porches') town(t, { only: ['SCHOOL', 'house_-14.5_-1', 'BARBER', 'GRANDMA'] }); return {}; }, subs: [
    sp('drone', 0, (A, t) => mvS([0, 70, 160], [0, 26, 0], [0, 78, 176], [0, 24, 0], TM[2].start, W(2, 'every'))(t), { drift: DF, wide: 180 }),
    sp('porches', 'every', (A, t) => mvS([-8, 2.2, -1.5], [-18, 4.5, -10], [-17, 2.3, -2.0], [-30, 5.5, -10], W(2, 'every'), TM[3].start)(t), { drift: DS, wide: 50 }),
  ] };
  // L3 THE METER (teaching): the gap; "Every time we slip": one crew (house 14.5 N) slips, BOOM = the 1.5 deg demo dip, crash-in,
  // pebble rain; "It gets smaller": the meter again, the gap a touch narrower.
  LN[3] = { ...DUSK, stage: (t, tag) => { if (tag === 'slip') { const sl = sm(W(3, 'slip') - 0.1, W(3, 'boom'), t); crewOn('house_14.5_-1', VX.slice(23, 26), t, { slide: 0.5 * sl, shake: 1 }); crewOn('TOWNHALL', VX.slice(29, 32), t); } return {}; }, subs: [
    meter(0),
    sp('slip', 'every', (A, t) => hArc(VX.slice(23, 26), 214, 234, 6, 4.2, 3.9, -0.2, W(3, 'every'), W(3, 'it'))(t), { drift: DS, wide: 60, beats: [crash([3, 'boom'], 0.62)] }),
    meter('it'),
  ] };
  // L4 Daniel: his BACK against the family pole on the porch, feet braced, reading the red book; he glances at the lens on "back".
  LN[4] = { ...DUSK, stage: (t) => { const pl = famPl(); const P = M(-35.0, 2.0, -3.2); SET.backRead21('dan', pl, t, { look: P, lookK: sm(W(4, 'back') - 0.2, W(4, 'back') + 0.1, t) * (1 - sm(W(4, 'so'), W(4, 'can'), t)) }); return {}; }, subs: [
    sp('porch', 0, (A, t) => { const h = head('dan'); return arc(h, 32, 22, 6, 4.6, 4.0, -0.5, TM[4].start, TM[5].start)(t); }, { drift: DD, wide: 30 }),
  ] };
  // L5 PLANT A: kitchen; Daniel at the table sets the red book down open face-down; "Like a tiny roof": table-level close, it stands.
  LN[5] = { ...ROOM, stage: (t) => { const p = KFAR(); stIn('dan', p, ryTo(p, BOOK()), t, 'friendly', { reach: 1 - sm(W(5, 'face'), W(5, 'like'), t) }); return {}; }, subs: [
    sp('set', 0, (A, t) => { const b = BOOK(); return mv(b.clone().add(v3(0.9, 1.0, 2.6)), b.clone().add(v3(0, 0.55, -0.4)), b.clone().add(v3(0.7, 0.8, 2.1)), b.clone().add(v3(0, 0.45, -0.3)), TM[5].start, W(5, 'like'))(t); }, { drift: DT, wide: 12 }),
    sp('roof', 'like', (A, t) => { const a = bookLens(28, 9, 1.0), b = bookLens(22, 8, 0.75); return mv(a.P, a.L, b.P, b.L, W(5, 'like'), TM[6].start)(t); }, { drift: DT, fov: 45, wide: 8 }),
  ] };
  // L6 "Daniel! You'll break the spine! Close it!": Mom spins from the stove, the spoon pointing at the book (over the table);
  // "It stands up by itself, Mom.": Daniel shrugs, taps the book: it stays standing.
  LN[6] = { ...ROOM, stage: (t, tag) => { const pm = KMOM(); const spin = sm(TM[6].start, W(6, "you'll"), t);
    if (CH.mom) { SET.momPoint21('mom', pm, ryTo(pm, BOOK()) + PI * (1 - spin), BOOK().add(v3(0, 0.1, 0)), t, { spin }); }
    const p = KFAR(); stIn('dan', p, ryTo(p, BOOK()), t, tag === 'shrug' ? 'happy' : 'friendly', tag === 'shrug' ? { reach: sm(W(6, 'up'), W(6, 'by'), t) * (1 - sm(W(6, 'itself'), W(6, 'mom'), t)) } : {}); return {}; }, subs: [
    sp('mom', 0, (A, t) => { const L = KMOM().add(v3(0, 1.5, 0)); return mv(L.clone().add(v3(-1.6, 0.4, 3.4)), L.clone(), L.clone().add(v3(-1.3, 0.3, 2.9)), L.clone(), TM[6].start, W(6, 'it'))(t); }, { drift: DD, wide: 12 }),
    sp('shrug', 'it', (A, t) => { const h = head('dan'); return arc(h.clone().lerp(BOOK(), 0.35), 10, 0, 14, 2.6, 2.3, -0.2, W(6, 'it'), TM[7].start)(t); }, { drift: DT, wide: 12 }),
  ] };
  // L7 "Mia copies me.": Mia sets her yellow book face-down beside his: two tiny roofs; "Dad says": Dad, shoulder in the family pole on
  // the porch, nods; "So we push.": Dad holds to the end of the line (the portrait insert was dropped: it read as an empty frame).
  LN[7] = { lookOf: tag => (tag === 'dad' ? DUSK : ROOM), stage: (t, tag) => {
    if (tag === 'mia') { const p = KFAR(0.45); stIn('mia', p, ryTo(p, MAP.BookMia21 || BOOK()), t, 'grin', { reach: 1 - sm(W(7, 'copies'), W(7, 'me'), t) }); const q = KFAR(-0.5); stIn('dan', q, ryTo(q, BOOK()), t, 'friendly'); }
    if (tag === 'dad') { const pl = famPl(); SET.shoulderPush21('dad', pl, t, {}); if (CH.dad.P.Head) CH.dad.P.Head.rotateX(0.18 * Math.max(0, Math.sin((t - W(7, 'said')) * 5))); SET.backRead21('dan', pl, t, {}); }
    return {}; }, subs: [
    sp('mia', 0, (A, t) => { const a = bookLens(15, 20, 2.2, 0.35, () => (MAP.BookMia21 || BOOK()).clone().lerp(BOOK(), 0.5)), b = bookLens(5, 18, 1.9, 0.35, () => (MAP.BookMia21 || BOOK()).clone().lerp(BOOK(), 0.5)); return mv(a.P, a.L, b.P, b.L, TM[7].start, W(7, 'dad'))(t); }, { drift: DT, wide: 10 }),
    sp('dad', 'dad', (A, t) => { const h = head('dad'); return arc(h, -40, -24, 6, 4.8, 4.0, -0.6, W(7, 'dad'), TM[8].start)(t); }, { drift: DD, wide: 30 }),
    // (the ancestor portrait insert is dropped: the portrait reads as an empty brown frame at 540x960)
  ] };
  // L8 the classroom: desks face the windows, a pole out through each pane, kids pushing; the teacher holds up the card ("I got a C"
  // crash); "Birthday cake?": the party room, the kid nudges the cake with his forehead, both hands on the pole, the trophy case.
  const CLK = ['v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'b1', 'b2', 'b3'];
  LN[8] = { ...ROOM, stage: (t, tag) => {
    if (tag === 'class' || tag === 'card') { (MAP.ClassPole21 || []).forEach((cp, j) => { const pl = SET.mkPole21(cp.B, cp.C, 0.38, 0.43); SET.pushCrew21(pl, CLK.slice(j * 2, j * 2 + 2).filter(i => CH[i]), t, {}); });
      const pt = CL.clone().add(v3(1.2, 0, 3.4)); pt.y = MAP.ClassTeacher21.y; SET.holdCard21('tchr', pt, ryTo(pt, CL.clone().add(v3(-5, 0, 4.6))), t, {}); const pd = (MAP.ClassDesks21 && MAP.ClassDesks21[4]) ? MAP.ClassDesks21[4].kid.clone() : CL.clone(); pd.x -= 1.2; stIn('dan', pd, ryTo(pd, pt), t, tag === 'card' ? 'happy' : 'friendly'); }
    if (tag === 'cake') { const C = MAP.Cake21; const top = C.y + 0.23 * 1.6 * 0.5; const k = sm(W(8, 'push'), W(8, 'forehead') + 0.3, t); if (SET.cakeSlide21) SET.cakeSlide21(k);
      const p = C.clone().add(v3(0, top - C.y, 0.38 - 0.6 * k)); const pp = MAP.PartyPole21; SET.cakePush21('bkid', { p, dir: v3(0, 0, -1) }, pp ? SET.mkPole21(pp.B, pp.C, 0.38, 0.43) : null, t, { table: C.y + 0.01, gy: () => MAP.PartyKid21.y, frosting: t > W(8, 'forehead') });
      if (SET.frosting21) SET.frosting21(t > W(8, 'forehead')); }
    return {}; }, subs: [
    sp('class', 0, (A, t) => mv(CL.clone().add(v3(-5.0, 2.4, 4.6)), CL.clone().add(v3(3.5, 1.6, -0.5)), CL.clone().add(v3(-4.2, 2.3, 4.0)), CL.clone().add(v3(3.5, 1.7, -0.6)), TM[8].start, W(8, 'i'))(t), { drift: DS, wide: 20 }),
    sp('card', 'i', (A, t) => { const h = head('tchr'); const d = CL.clone().add(v3(-5, h.y - CL.y, 4.6)).sub(h).normalize(); return mv(h.clone().addScaledVector(d, 3.2), h.clone().add(v3(0, -0.35, 0)), h.clone().addScaledVector(d, 2.6), h.clone().add(v3(0, -0.3, 0)), W(8, 'i'), W(8, 'birthday'))(t); }, { drift: DD, wide: 14, beats: [crash([8, 'c'], 0.75)] }),
    sp('cake', 'birthday', (A, t) => { const C = MAP.Cake21.clone(); return mv(C.clone().add(v3(1.9, 0.9, -1.9)), C.clone().add(v3(0, 0.35, 0.5)), C.clone().add(v3(1.5, 0.8, -1.6)), C.clone().add(v3(0, 0.35, 0.5)), W(8, 'birthday'), TM[9].start)(t); }, { drift: DT, wide: 12 }),
  ] };
  // L9 night: Dad asleep standing against the living-room wall, snoring, feet still churning; "Grandma": Grandma pushing her pole
  // with her walker (tennis balls), moonlit street.
  LN[9] = { lookOf: tag => (tag === 'sleep' ? { look: 'fnight', room: true } : NIGHT), stage: (t, tag) => {
    if (tag === 'sleep') { if (SET.livingNight21) SET.livingNight21(1); const wp = MAP.DadWall21.clone(); SET.asleepWall21('dad', { p: wp, n: v3(0, 0, 1) }, wp.clone().add(v3(0, 0, 0.9)), t, {}); }
    if (tag === 'walker') { const pl = pole('GRANDMA'); SET.walkerPush21('gma', pl, SET.poleS21(pl, 0.9), 1, t, {}); crewOn('BARBER', VX.slice(0, 3), t); }
    return {}; }, subs: [
    sp('sleep', 0, (A, t) => { const h = head('dad'); return arc(h, 82, 72, 4, 3.0, 2.7, -0.7, TM[9].start, W(9, 'grandma'))(t); }, { drift: DT, wide: 14 }),
    sp('walker', 'grandma', (A, t) => pcMv(['gma'], pole('GRANDMA'), 3.0, 0.6, 2.6, 0.6, 1.4, -0.2, W(9, 'grandma'), TM[10].start)(t), { drift: DD, wide: 30 }),
  ] };
  // L10 the wedding: bride + groom on one pole (house 0 S) cheek to cheek, guests clapping one-handed on the next pole;
  // "Cheek to cheek": closer, the sideways kiss.
  LN[10] = { ...DUSK, stage: (t, tag) => { const pl = pole('house_0_1'); SET.couplePush21('bride', 'groom', pl, SET.poleS21(pl, 1.15), t, { kiss: sm(W(10, 'cheek') - 0.1, W(10, 'cheek', 1), t) });
    crewOn('house_14.5_1', VX.slice(20, 23), t); ['v12', 'v13', 'v15'].forEach((id, j) => { const p = G(-3.2 - 1.3 * j, 3.6 + 0.8 * j); st(id, p, ryTo(p, G(0, 8)), t + j, 'happy', { clap: 1 }); }); return {}; }, subs: [
    sp('couple', 0, (A, t) => hArc(['bride', 'groom'], 75, 90, 6, 4.4, 4.2, -0.2, TM[10].start, W(10, 'cheek'))(t), { drift: DS, wide: 30 }),
    sp('kiss', 'cheek', (A, t) => hArc(['bride', 'groom'], 0, 12, 6, 2.6, 2.6, -0.1, W(10, 'cheek'), TM[11].start)(t), { drift: DD, wide: 20 }),
  ] };
  // L11 NIGHT SHIFT: moonlit porch; Dad asleep on the couch (inside, "Dad slept."); "Mia and I held our pole": Daniel back on the
  // family pole, Mia pushing beside him, the lit kitchen window behind.
  LN[11] = { lookOf: tag => (tag === 'couch' ? { look: 'fnight', room: true } : NIGHT), stage: (t, tag) => {
    if (tag === 'couch') { if (SET.livingNight21) SET.livingNight21(1); stIn('dad', MAP.Couch21.clone(), PI, t, 'snore', { sit: 1 }); return {}; }
    const pl = famPl(); SET.backRead21('dan', pl, t, { book: false }); SET.push21('mia', pl, SET.poleS21(pl, 0.95), 1, t, { face: 'brave' }); return {}; }, subs: [
    sp('porch', 0, (A, t) => mvS([-43.5, 3.0, -1.0], [-38.6, 2.6, -10], [-43.0, 2.8, -2.0], [-38.6, 2.4, -10], TM[11].start, W(11, 'dad'))(t), { drift: DS, wide: 30 }),
    sp('couch', 'dad', (A, t) => { const c = MAP.Couch21.clone().add(v3(0, 1.0, 0)); return arc(c, 20, 10, 12, 3.8, 3.3, 0, W(11, 'dad'), W(11, 'mia'))(t); }, { drift: DT, wide: 14 }),
    sp('hold', 'mia', (A, t) => offMv(['dan', 'mia'], [3.8, 0.1, 0.8], [3.3, 0.1, 0.6], W(11, 'mia'), TM[12].start, -0.3)(t), { drift: DD, wide: 20 }),
  ] };

  // ================================================================================================ ACT 2 (lines 12-24)
  // L12 Mia nods off, standing up (k 0 -> 1 on "nodded off"); "The pole slipped.": low on her hands sliding down the shaft.
  LN[12] = { ...NIGHT, stage: (t, tag) => { const pl = famPl(); const k = sm(W(12, 'nodded'), W(12, 'up'), t), sl = sm(W(12, 'pole'), W(12, 'slipped') + 0.3, t);
    SET.nodOff21('mia', pl, SET.poleS21(pl, 0.95), 1, k, t, { slide: sl }); SET.backRead21('dan', pl, t, { book: false }); return {}; }, subs: [
    sp('nod', 0, (A, t) => hArc(['mia', 'dan'], 75, 90, 6, 2.8, 2.5, -0.2, TM[12].start, W(12, 'the'))(t), { drift: DD, wide: 14 }),
    sp('slip', 'the', (A, t) => hArc(['mia'], 10, 28, 6, 2.1, 1.9, -0.3, W(12, 'the'), TM[13].start)(t), { drift: DD, wide: 14 }),
  ] };
  // L13 NOTCH ONE (25 -> 30 ON "BOOM"): low on the night street under king a, the drop + crash-in + pebble rain; "A stone
  // fingertip": the garden from the south-west, the fingertip falling out of the hand, the swing set crushed ON "crushed".
  LN[13] = { ...NIGHT, stage: (t, tag) => { if (tag === 'boom') { const pl = famPl(); SET.backRead21('dan', pl, t, { book: false }); SET.push21('mia', pl, SET.poleS21(pl, 0.95), 1, t, { face: 'fright' }); } return {}; }, subs: [
    sp('boom', 0, (A, t) => mvS([6, 1.8, 5.0], [-50, 38, -4], [5, 1.8, 4.6], [-50, 40, -4], TM[13].start, W(13, 'a'))(t), { drift: DS, wide: 100, beats: [crash([13, 'boom'], 0.62), crash([13, 'notch'], 0.72)] }),
    sp('tip', 'a', (A, t) => mvS([-60.0, 2.2, -36.0], [-51.5, 6.5, -23.5], [-59.2, 1.9, -34.5], [-51.5, 3.5, -23.5], W(13, 'a'), TM[14].start)(t), { drift: DS, wide: 40, beats: [crash([13, 'crushed'], 0.7)] }),
  ] };
  // L14 PLANT B, kitchen, slow motion: cups, plates, the jug, the fruit bowl topple, an apple rolls off; "Only my book": hold on the
  // red book still standing in the middle of the mess. (The topple is played at 0.6x: tSince scaled.)
  const topK = t => (t - W(14, 'cups')) * 0.6;
  LN[14] = { ...ROOM, stage: (t) => { if (SET.topple21) SET.topple21(Math.max(0, topK(t))); return {}; }, subs: [
    sp('topple', 0, (A, t) => { const a = bookLens(40, 26, 2.2, -0.05), b = bookLens(30, 22, 1.8, -0.05); return mv(a.P, a.L, b.P, b.L, TM[14].start, W(14, 'only'))(t); }, { drift: DT, wide: 10, fov: 60 }),
    sp('book', 'only', (A, t) => { const a = bookLens(15, 8, 0.95), b = bookLens(10, 7, 0.72); return mv(a.P, a.L, b.P, b.L, W(14, 'only'), TM[15].start)(t); }, { drift: DT, fov: 45, wide: 8 }),
  ] };
  // L15 "I shoved the pole back.": Daniel throws his back into the family pole (shoulder in), Mia awake again; "But the gap was
  // smaller.": THE METER at 30.
  LN[15] = { lookOf: tag => (tag === 'meter' ? DUSK : NIGHT), stage: (t, tag) => { if (tag === 'shove') { const pl = famPl(); SET.shoulderPush21('dan', pl, t, { face: 'brave' }); SET.push21('mia', pl, SET.poleS21(pl, 0.95), 1, t, { face: 'strain' }); } return {}; }, subs: [
    sp('shove', 0, (A, t) => hArc(['dan', 'mia'], 5, 30, 6, 3.6, 3.2, -0.3, TM[15].start, W(15, 'but'))(t), { drift: DD, wide: 20 }),
    meter('but'),
  ] };
  // L16 THE HAILSTORM (fstorm): hail bouncing on the roofs and cobbles, crews' hands sliding on the wet poles (east end, king b);
  // "Slippery hands.": close on hands on a wet shaft; "The bakery's pole snapped.": the bakery pole splits (kings21 schedule).
  LN[16] = { ...STORM, stage: (t, tag) => { if (SET.hail21) SET.hail21(1); if (SET.wet21) SET.wet21(1);
    crewOn('house_40.5_1', VX.slice(24, 28), t, { shake: 0.8, slide: tag === 'slippery' ? 0.4 * sm(W(16, 'slippery'), W(16, 'hands') + 0.2, t) : 0 }); crewOn('house_27.5_1', VX.slice(28, 31), t, { shake: 0.6 });
    crewOn('BAKERY', ['baker', 'v32', 'v33'], t, { shake: 1 }); return {}; }, subs: [
    sp('hail', 0, (A, t) => mvS([25, 2.2, 1.5], [46, 10, 12], [27, 2.1, 1.0], [48, 12, 12], TM[16].start, W(16, 'slippery'))(t), { drift: DS, wide: 50 }),
    sp('slippery', 'slippery', (A, t) => hArc(VX.slice(24, 26), 208, 222, 6, 2.9, 2.6, -0.3, W(16, 'slippery'), W(16, 'the'))(t), { drift: DD, wide: 20 }),
    sp('snap', 'the', (A, t) => mvS([36, 2.0, 1.0], [50, 7, 12], [37, 2.0, 0.5], [50, 6, 12], W(16, 'the'), TM[17].start)(t), { drift: DS, wide: 40, beats: [crash([16, 'snapped'], 0.66)] }),
  ] };
  // L17 NOTCH TWO (30 -> 35 ON "BOOM"): low under king b in the hail, crash-in; "A stone elbow": the bakery from across the
  // street, the elbow cap dropping in from the top of frame, the bakery crunched flat ON "flattened"; the baker clings to his oven.
  LN[17] = { ...STORM, stage: (t, tag) => { if (SET.hail21) SET.hail21(1); if (SET.wet21) SET.wet21(1);
    if (tag === 'boom') { crewOn('house_40.5_1', VX.slice(24, 28), t, { shake: 1 }); crewOn('house_27.5_1', VX.slice(28, 31), t, { shake: 1 }); }
    if (tag === 'elbow') { const o = MAP.Oven21 ? MAP.Oven21.clone() : G(45, 12); st('baker', o, ryTo(o, G(48, 18)), t, t > KEY.elbowHit ? 'fright' : 'huge', { cower: t > KEY.elbowHit ? 1 : 0, reach: 1 }); }
    return {}; }, subs: [
    sp('boom', 0, (A, t) => mvS([-6, 1.8, -5.0], [50, 38, 3], [-5, 1.8, -4.6], [50, 40, 3], TM[17].start, W(17, 'a'))(t), { drift: DS, wide: 100, beats: [crash([17, 'boom'], 0.62)] }),
    sp('elbow', 'a', (A, t) => mvS([41, 4.0, -3.0], [53, 8, 15], [42, 3.4, -2.0], [53, 4.5, 15], W(17, 'a'), TM[18].start)(t), { drift: DS, wide: 40, beats: [crash([17, 'flattened'], 0.7)] }),
  ] };
  // L18 "We jammed in the church flagpole": the crowd heaves the flagpole into king a (k 0 -> 1, flag flapping, bell rope round
  // the join); "Now our roofs scraped stone robes": the pole barn's roof under king b's robe hem, shingles flying; METER at 35.
  LN[18] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'flag') { const g0 = SET.flagGrip21 ? SET.flagGrip21(1.0) : null, g1 = SET.flagGrip21 ? SET.flagGrip21(12.0) : null;
      if (g0 && g1) { const pl = SET.mkPole21(g0, g1, 0.2, 0.18); SET.pushCrew21(pl, VX.slice(0, 6), t, { shake: 0.6 }); } town(t, { only: ['SCHOOL', 'house_-40.5_1'] }); }
    return {}; }, subs: [
    sp('flag', 0, (A, t) => mvS([6, 2.4, 6.0], [-8, 5, -4], [4, 2.5, 5.0], [-12, 7, -4], TM[18].start, W(18, 'now'))(t), { drift: DS, wide: 60 }),
    sp('scrape', 'now', (A, t) => mvS([47, 15, -32], [57, 9, -17], [49, 15.5, -33], [57, 8, -17], W(18, 'now'), W(18, 'stone'))(t), { drift: DS, wide: 40 }),
    meter('stone'),
  ] };
  // L19 the Mayor on his crate, megaphone up: "PUSH HARDER!" (crash-in); "More poles. More weight.": two extra poles jammed in
  // beside the town hall's, more people on each; "They split.": they bow and split one after another.
  LN[19] = { ...DUSK, stage: (t, tag) => { const top = MAP.CrateTop21 || MAP.Crate;
    SET.megaphonePose21('mayor', top.clone(), ryTo(top, M(27.5, 0, 4)), t, { gy: () => top.y });
    crewOn('TOWNHALL', VX.slice(29, 32), t, { shake: 0.8 });
    if (tag !== 'mayor') { EXTRA.forEach((p, j) => { if (t < W(19, 'more') || t >= sched[p.key]) return; const pl = extraPl(j); if (pl) SET.pushCrew21(pl, VX.slice(j * 3, j * 3 + 3), t, { shake: 1 }); });
      crewOn('house_14.5_-1', VX.slice(23, 26), t); }
    return {}; }, subs: [
    sp('mayor', 0, (A, t) => { const h = head('mayor'); return arc(h, 20, 10, -8, 5.6, 4.6, -0.6, TM[19].start, W(19, 'more'))(t); }, { drift: DD, wide: 20, beats: [crash([19, 'harder'], 0.7)] }),
    sp('poles', 'more', (A, t) => mvS([17, 2.2, 1.5], [29, 6, -10], [19, 2.4, 1.0], [30, 7, -10], W(19, 'more'), TM[20].start)(t), { drift: DS, wide: 40, beats: [crash([19, 'split'], 0.7)] }),
  ] };
  // L20 NOTCH THREE (35 -> 40 ON "BOOM"): low wide under king a, crash-in; "A crown jewel": Grandma's yard, the jewel flung in, the
  // chimney knocked off ON "knocked", bricks tumbling, Grandma ducking with her walker; "chimney": METER at 40, a sliver.
  LN[20] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'boom') town(t, { only: ['BARBER', 'SCHOOL', 'house_-14.5_-1', 'GRANDMA', 'house_-40.5_1'], crew: { shake: 1 } });
    if (tag === 'jewel') { const p = G(-15.5, 11.2); st('gma', p, ryTo(p, G(-14.5, 0)), t, t > KEY.jewelHit ? 'fright' : 'normal', { cower: t > KEY.jewelHit - 0.1 ? 1 : 0 }); if (SET.walkerAt21) SET.walkerAt21(p.clone().add(v3(0, 0, -0.55)), ryTo(p, G(-14.5, 0))); }
    return {}; }, subs: [
    sp('boom', 0, (A, t) => mvS([-4, 1.8, 5.0], [-44, 40, -2], [-5, 1.8, 4.6], [-44, 43, -2], TM[20].start, W(20, 'a'))(t), { drift: DS, wide: 100, beats: [crash([20, 'boom'], 0.62)] }),
    sp('jewel', 'a', (A, t) => mvS([-7.5, 3.0, -2.0], [-14.5, 8, 12], [-8.5, 2.6, -1.0], [-14.5, 6, 12], W(20, 'a'), W(20, 'chimney'))(t), { drift: DS, wide: 30, beats: [crash([20, 'knocked'], 0.7)] }),
    meter('chimney'),
  ] };
  // L21 "Now we walked bent in half.": the street under king a's robe at 40, the family + Gary walking bent double; "Mom still
  // yelled": the cramped kitchen, Mom bent double pointing the spoon at the book on the WINDOWSILL; Daniel ignores her.
  LN[21] = { lookOf: tag => (tag === 'kitchen' ? ROOM : DUSK), stage: (t, tag) => {
    if (tag === 'bent') { const p0 = M(-30, 0, 6.2); const d = (t - TM[21].start) * 1.1; SET.bentWalk21('dad', p0.clone().add(v3(-2.2 - d, 0, 0.6)), -PI / 2, d, t + 0.3, {}); SET.bentWalk21('gary', p0.clone().add(v3(2.4 - d, 0, -0.5)), -PI / 2, d, t + 0.6, {}); SET.bentWalk21('v9', p0.clone().add(v3(-5.5 - d, 0, -1.2)), -PI / 2, d, t + 0.9, {}); SET.bentWalk21('mom', p0.clone().add(v3(-d, 0, 0)), -PI / 2, d, t, {}); }
    if (tag === 'kitchen') { const pm = SILL().add(v3(1.6, 0, 1.4)); pm.y = MAP.KitchenFloorY21 ?? KI.y; SET.bentWalk21('mom', pm, ryTo(pm, SILL()), 0, t, { still: true, point: SILL().add(v3(0, 0.1, 0)), spoon: true }); const p = KFAR(-0.3); stIn('dan', p, PI - 0.5, t, 'normal'); }
    return {}; }, subs: [
    sp('bent', 0, (A, t) => mvS([-25.5, 1.3, 2.4], [-31, 2.6, 6.0], [-27, 1.3, 2.2], [-33, 2.8, 6.0], TM[21].start, W(21, 'mom'))(t), { drift: DS, wide: 40 }),
    sp('kitchen', 'mom', (A, t) => { const a = kitchenLens(0), b = kitchenLens(0.3); return mv(a.P, a.L, b.P.clone().add(v3(0, -0.1, -0.5)), b.L, W(21, 'mom'), TM[22].start)(t); }, { drift: DT, wide: 12 }),
  ] };
  // L22 close on Mia at the family pole: arms trembling, lip shaking, eyes wet ('straint'), the pole sliding; she whispers "I can't."
  LN[22] = { ...DUSK, stage: (t) => { const pl = famPl(); SET.push21('mia', pl, SET.poleS21(pl, 0.95), 1, t, { face: 'straint', shake: 1, slide: 0.25 * sm(W(22, 'i'), TM[22].end, t) }); return {}; }, subs: [
    sp('mia', 0, (A, t) => hArc(['mia'], 208, 222, 6, 2.6, 2.3, -0.2, TM[22].start, TM[23].start)(t), { drift: DD, wide: 14 }),
  ] };
  // L23 "So I put my back against hers.": Daniel turns and leans his back on Mia's back (arc); "Back to back, we pushed.": wider
  // arc, the pole holds; "It held.": quiet.
  LN[23] = { ...DUSK, stage: (t) => { const pl = famPl(); SET.backPush21('mia', 'dan', pl, SET.poleS21(pl, 0.95), 1, t, {}); return {}; }, subs: [
    sp('turn', 0, (A, t) => hArc(['dan', 'mia'], 205, 222, 6, 3.3, 3.0, -0.25, TM[23].start, W(23, 'back', 1))(t), { drift: DD, wide: 14 }),
    sp('b2b', 'back#1', (A, t) => hArc(['dan', 'mia'], 212, 235, 8, 3.6, 4.2, -0.2, W(23, 'back', 1), TM[24].start)(t), { drift: DT, wide: 20 }),
  ] };
  // L24 "Then... CRACK. CRACK. CRACK.": long lens down the street, the three middle poles split one after another (crash-in on each
  // CRACK); "Pole after pole, down Main Street.": the high street wide, the chain of splits running out to both ends.
  LN[24] = { ...DUSK, stage: (t) => { town(t, { crew: { shake: 1 } }); return {}; }, subs: [
    sp('crack', 0, (A, t) => mvS([31, 2.4, 0.5], [-6, 5, 0], [29.5, 2.4, 0.3], [-6, 5.5, 0], TM[24].start, W(24, 'pole'))(t), { drift: DS, wide: 50, fov: 60, beats: [crash('crack', 0.7), crash('crack#1', 0.7), crash('crack#2', 0.7)] }),
    sp('chain', 'pole', (A, t) => mvS([44, 11, 4], [-10, 5, 0], [46, 12, 4.5], [-10, 5, 0], W(24, 'pole'), TM[25].start)(t), { drift: DF, wide: 90, fov: 70 }),
  ] };
  // ================================================================================================ ACT 3 (lines 25-36)
  // L25 "We pushed with bare hands.": townsfolk with their palms on king a's robe hem, sliding; "The last pole snapped.": the town
  // hall pole splits in the Mayor's hands, he stares at the stub (crash-in); "Both kings began to fall.": THE METER, closing.
  const robePlane = (id, y) => { const A0 = SET.kingPt21(id, 0, y, -0.6), B0 = SET.kingPt21(id, 0, y, 0.4); const n = A0.clone().sub(B0).setY(0).normalize();
    const rc = new THREE.Raycaster(A0.clone().addScaledVector(n, 12), n.clone().negate()); const hit = rc.intersectObject(SET.kings[id].m, true)[0]; return { p: hit ? hit.point.clone() : A0, n }; };
  LN[25] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'hands') { const pl = robePlane('a', 1.6); const P0 = pl.p.clone().addScaledVector(pl.n, 1.2); P0.y = gy(P0.x, P0.z);
      ['dan', 'v5', 'v6', 'dad'].forEach((id, j) => SET.palmPush21(id, pl, P0.clone().add(v3(0, 0, (j - 1.5) * 1.5)), t + j, { shake: 0.7, slide: 0.15 * sm(TM[25].start, W(25, 'the'), t), face: 'strain' })); }
    if (tag === 'mayor') { const pl = pole('TOWNHALL'); if (t < sched.TOWNHALL) SET.push21('mayor', pl, SET.poleS21(pl, 1.3), 1, t, { face: 'strain', shake: 1 });
      else { const p = G(27.5 + 1.2, -7.8); st('mayor', p, ryTo(p, G(40, -3)), t, 'fright', { hold: 1 }); } }
    return {}; }, subs: [
    sp('hands', 0, (A, t) => { const h = head('dan').lerp(head('dad'), 0.5); const pl = robePlane('a', 1.6); const r = profile(h, pl.n, 5.5, 1.8, 0.2); r.L.y += 0.8; return r; }, { drift: DD, wide: 30 }),
    sp('mayor', 'the', (A, t) => { const h = head('mayor'); return arc(h, 140, 150, 4, 3.6, 3.0, -0.3, W(25, 'the'), W(25, 'both'))(t); }, { drift: DD, wide: 30, beats: [crash([25, 'snapped'], 0.72)] }),
    meter('both'),
  ] };
  // L26 "I looked up at the kings...": Daniel in the middle of the street looking UP (the falling kings over him); "then at my
  // book.": the red book on the kitchen windowsill, two halves; "Leaning.": low wide, the two kings leaning over the town;
  // "Standing.": the 0.5 s FLASHBACK insert: the book alone standing in the line-14 kitchen mess.
  LN[26] = { lookOf: tag => (tag === 'sill' || tag === 'flash' ? ROOM : DUSK), stage: (t, tag) => {
    if (tag === 'up') { const p = G(-2, 2.0); SET.awe21('dan', p, PI + 0.3, t, { up: 0.6 }); ['v6', 'v7', 'v8'].forEach((id, j) => { const q = G(-5 + 2.4 * j, -2.2 - 0.6 * j); SET.awe21(id, q, ryTo(q, G(-2, 30)), t + j); }); }
    if (tag === 'flash') { if (SET.kitchen21) SET.kitchen21({ book: 'table', mia: false }); if (SET.topple21) SET.topple21(4.0); }
    return {}; }, subs: [
    sp('up', 0, (A, t) => { const h = head('dan'); return arc(h, 10, 0, -10, 2.6, 2.1, 0.5, TM[26].start, W(26, 'then'))(t); }, { drift: DD, wide: 30 }),
    sp('sill', 'then', (A, t) => { const a = bookLens(0, 8, 1.2, 0.02, SILL), b = bookLens(0, 6, 0.8, 0.02, SILL); return mv(a.P, a.L, b.P, b.L, W(26, 'then'), W(26, 'leaning'))(t); }, { drift: DT, fov: 45, wide: 8 }),
    sp('lean', 'leaning', (A, t) => mvS([0, 10, 80], [0, 34, 0], [0, 11, 76], [0, 35, 0], W(26, 'leaning'), W(26, 'standing'))(t), { drift: DF, wide: 150 }),
    sp('flash', 'standing', (A, t) => { const a = bookLens(15, 8, 0.85), b = bookLens(12, 8, 0.75); return mv(a.P, a.L, b.P, b.L, W(26, 'standing'), TM[27].start)(t); }, { drift: DT, fov: 45, wide: 8 }),
  ] };
  // L27 "A book stands up...": the book close on the sill, two halves leaning together; "because both sides lean on each other.":
  // Daniel's face, eyes wide ('realise').
  LN[27] = { lookOf: tag => (tag === 'book' ? ROOM : DUSK), stage: (t, tag) => { if (tag === 'eyes') { const p = G(-2, 2.0); st('dan', p, PI + 0.3, t, 'realise'); } return {}; }, subs: [
    sp('book', 0, (A, t) => { const a = bookLens(-12, 6, 0.7, 0.02, SILL), b = bookLens(-6, 5, 0.55, 0.02, SILL); return mv(a.P, a.L, b.P, b.L, TM[27].start, W(27, 'because'))(t); }, { drift: DT, fov: 40, wide: 8 }),
    sp('eyes', 'because', (A, t) => { const h = head('dan'); return arc(h, -15, -5, 2, 1.9, 1.6, -0.1, W(27, 'because'), TM[28].start)(t); }, { drift: DD, wide: 20 }),
  ] };
  // L28 "I ran under the crowns.": Daniel sprints along the street to the middle, arms up (tracking low); "STOP PUSHING!": under the
  // gap, head back, arms spread, crash-in, the crowns falling above; "onto EACH OTHER!": the crowd stares at him like he's crazy.
  const RUN0 = -16;
  LN[28] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'run') { const u = sm(TM[28].start, W(28, 'stop') - 0.1, t), x = lerp(RUN0, 0, u); SET.runWave21('dan', G(x, 0.8), -PI / 2, (t - TM[28].start) * 6, t, {}); }
    else SET.shoutUp21('dan', G(0, 0.8), PI, t, {});
    const crowd = [['v6', -3.5, 4.5], ['v7', 3.2, 4.2], ['v8', -6, 5.5], ['v10', 5.8, 5.2], ['mayor', 1.2, 6.0], ['gary', -1.6, 6.4]];
    crowd.forEach(([id, x, z], j) => { const p = G(x, z); st(id, p, ryTo(p, G(0, 0.8)), t + j, j % 2 ? 'fright' : 'awe'); }); return {}; }, subs: [
    sp('run', 0, (A, t) => { const h = head('dan'); return { P: h.clone().add(v3(4.2, -0.3, 2.6)), L: h.clone().add(v3(-0.6, -0.1, 0)) }; }, { drift: DD, wide: 30 }),
    sp('stop', 'stop', (A, t) => mvS([0.6, 0.7, 6.0], [0, 3.8, -2], [0.5, 0.6, 5.2], [0, 4.6, -2], W(28, 'stop'), W(28, 'onto'))(t), { drift: DD, wide: 60, beats: [crash([28, 'stop'], 0.66)] }),
    sp('crowd', 'onto', (A, t) => mvS([-1.5, 2.2, -2.5], [0, 1.6, 5], [-1.2, 2.1, -2.0], [0, 1.6, 5], W(28, 'onto'), TM[29].start)(t), { drift: DD, wide: 30 }),
  ] };
  // L29 "Crazy? Maybe.": Dad looks at Daniel (a beat); "Dad looked at me... and pulled Mom and Mia back": he pulls them onto the walk;
  // "Everyone let go.": the town steps back off the stone, arms over their heads.
  LN[29] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'dad') { const p = G(-4, 4.5); st('dad', p, ryTo(p, G(0, 0.8)), t, 'brave'); st('dan', G(0, 0.8), PI + 0.6, t, 'shout'); }
    if (tag === 'pull') { SET.pullBack21('dad', 'mom', 'mia', G(-4, 3.0), PI, sm(W(29, 'pulled'), W(29, 'back') + 0.3, t), t, {}); }
    if (tag === 'letgo') { const pl = robePlane('a', 1.6); for (let j = 0; j < 6; j++) { const id = VX[j]; const P0 = pl.p.clone().addScaledVector(pl.n, 1.2 + 2.2 * sm(W(29, 'let'), W(29, 'go') + 0.3, t + 0.05 * j)); P0.y = gy(P0.x, P0.z); P0.add(v3(0, 0, (j - 2.5) * 1.6));
      const away = sm(W(29, 'let'), W(29, 'go') + 0.3, t + 0.05 * j) > 0.35; st(id, P0, ryTo(P0, away ? P0.clone().add(pl.n) : P0.clone().sub(pl.n)), t + j, 'fright', { cower: sm(W(29, 'go'), W(29, 'go') + 0.4, t) }); } }
    return {}; }, subs: [
    sp('dad', 0, (A, t) => { const h = head('dad'); return arc(h, 120, 135, 4, 3.0, 2.6, -0.3, TM[29].start, W(29, 'dad'))(t); }, { drift: DD, wide: 20 }),
    sp('pull', 'dad', (A, t) => { const h = head('dad'); return arc(h, 20, 10, 8, 6.5, 6.0, -0.6, W(29, 'dad'), W(29, 'everyone'))(t); }, { drift: DD, wide: 20 }),
    sp('letgo', 'everyone', (A, t) => { const pl = robePlane('a', 1.6); const c = pl.p.clone().addScaledVector(pl.n, 2.5).add(v3(0, 1.4, 0)); const r = profile(c, pl.n, 2.5, 9.5, -0.6); r.L.y += 0.6; return r; }, { drift: DS, wide: 40 }),
  ] };
  // L30 "The kings fell...": the last stretch of the fall, slow (the meet wide from the south); "and their crowns met": THE METER:
  // the crowns close and touch ON "BONK" (the giant shake + the dust ring), then dead still (the 0.8 s silence).
  LN[30] = { ...DUSK, stage: () => ({}), subs: [
    sp('fall', 0, (A, t) => mvS([0, 10, 96], [0, 32, 0], [0, 11, 90], [0, 33, 0], TM[30].start, W(30, 'and'))(t), { drift: DF, wide: 150 }),
    meter('and'),
  ] };
  // L31 "Forehead to forehead.": the stone A-frame over the whole town (meet wide); "A stone roof over the whole town.": under it,
  // from the street, looking up at the touching crowns; "Exactly like my book.": MATCH CUT to the red book face-down on the WINDOWSILL
  // (same A silhouette, centred the same).
  LN[31] = { lookOf: tag => (tag === 'book' ? ROOM : DUSK), stage: () => ({}), subs: [
    sp('aframe', 0, (A, t) => mvS([0, 12, 92], [0, 32, 0], [0, 11.5, 86], [0, 32, 0], TM[31].start, W(31, 'a'))(t), { drift: DF, wide: 150 }),
    sp('under', 'a', (A, t) => mvS([2, 4, 30], [0, 36, 0], [1.5, 4, 26], [0, 38, 0], W(31, 'a'), W(31, 'exactly'))(t), { drift: DF, wide: 100 }),
    sp('book', 'exactly', (A, t) => { const a = bookLens(0, 5, 0.85, 0.02, SILL), b = bookLens(0, 5, 0.72, 0.02, SILL); return mv(a.P, a.L, b.P, b.L, W(31, 'exactly'), TM[32].start)(t); }, { drift: DT, fov: 45, wide: 8 }),
  ] };
  // L32 "One pebble dropped on the Mayor.": the Mayor in the street, the pebble bonks his top hat; "The dust settled.": THE METER,
  // the haze thinning to clear sky (the same frame); "Then... our first sunshine. Ever.": golden beams slanting in under the A-frame,
  // townsfolk shading their eyes.
  LN[32] = { lookOf: tag => (tag === 'sun' ? SUN : DUSK), stage: (t, tag) => {
    if (tag === 'pebble') { const p = G(3, 2); st('mayor', p, ryTo(p, G(6, 8)), t, 'normal'); const tb = W(32, 'mayor') - 0.05; if (SET.hatBonk21) SET.hatBonk21('mayor', tb, t); if (SET.pebble21) SET.pebble21(head('mayor').add(v3(0, 0.45, 0)), t - tb + 1.1); st('v6', G(0.5, 3.2), ryTo(G(0.5, 3.2), p), t, 'awe'); }
    if (tag === 'sun') { if (SET.sun21) SET.sun21(sm(W(32, 'then') - 0.2, W(32, 'sunshine'), t)); const L = [['dan', -2, 2], ['mia', -0.8, 2.2], ['mom', -3.4, 1.4], ['v6', 1.2, 1.0], ['v7', 2.6, 2.2]];
      L.forEach(([id, x, z], j) => SET.squint21(id, G(x, z), PI - 0.15 + 0.1 * j, t + j, {})); }
    return {}; }, subs: [
    sp('pebble', 0, (A, t) => { const h = head('mayor'); return arc(h, 30, 42, 6, 3.4, 3.0, 0.1, TM[32].start, W(32, 'the', 1))(t); }, { drift: DD, wide: 20 }),
    meter('the#1'),
    sp('sun', 'then', (A, t) => mvS([-1, 1.9, 9.0], [-1, 4.0, -6], [-1, 2.4, 8.0], [-1, 6.0, -6], W(32, 'then'), TM[33].start)(t), { drift: DS, wide: 60 }),
  ] };
  // L33 "For a hundred years we pushed them apart.": sunlit street, townsfolk leaning on king a's robe hem and on each other,
  // smiling; "The only thing holding them up... was each other.": Mr. Gary climbs out of his mailbox into the sun, waving.
  LN[33] = { ...SUN, stage: (t, tag) => { if (SET.sun21) SET.sun21(1);
    if (tag === 'lean') { [['v6', 'v7', -46.5, 3.0], ['dad', 'mom', -44.2, 4.6], ['v9', 'v10', -48.2, 5.2]].forEach(([a, b, x, z], j) => {
      const pa = G(x - 0.29, z), pb = G(x + 0.29, z); st(a, pa, ryTo(pa, G(x - 5, z)), t + j, 'happy'); st(b, pb, ryTo(pb, G(x + 5, z)), t + j + 0.5, 'happy'); }); }
    if (tag === 'gary' && SET.garyMailbox21) { if (SET.mailFlap21) SET.mailFlap21(1); SET.garyMailbox21(null, 1, t, { wave: 1 }); }
    return {}; }, subs: [
    sp('lean', 0, (A, t) => mvS([-40.0, 1.8, 9.6], [-46.5, 2.4, 4.0], [-40.8, 1.9, 9.2], [-46.5, 2.8, 4.0], TM[33].start, W(33, 'the'))(t), { drift: DS, wide: 40 }),
    sp('gary', 'the', (A, t) => { const S0 = MAP.MailSlot21 || MAP.Mailbox; return mv(S0.clone().add(v3(1.9, 0.6, -4.0)), S0.clone().add(v3(0, -0.1, 0)), S0.clone().add(v3(1.5, 0.5, -3.4)), S0.clone().add(v3(0, -0.1, 0)), W(33, 'the'), TM[34].start)(t); }, { drift: DD, wide: 20 }),
  ] };
  // L34 STING: the kitchen in sunlight: Mom picks up Daniel's red book and sets it face-down on the table herself; "She leaves my
  // book open herself.": closer, Mom's smile, Daniel grinning beside her.
  LN[34] = { ...ROOM, stage: (t, tag) => { const pm = KFAR(-0.55); stIn('mom', pm, ryTo(pm, BOOK()), t, 'happy', { reach: 1 - sm(W(34, 'she'), W(34, 'open'), t) });
    const p = KFAR(0.6); stIn('dan', p, PI - 0.35, t, 'grin'); return {}; }, subs: [
    sp('mom', 0, (A, t) => { const a = kitchenLens(-0.3), b = kitchenLens(0); return mv(a.P, a.L, b.P.clone().add(v3(0, -0.2, -0.8)), b.L, TM[34].start, W(34, 'she'))(t); }, { drift: DT, wide: 12 }),
    sp('smile', 'she', (A, t) => { const m = head('mom').lerp(BOOK(), 0.4); return arc(m, 8, -4, 10, 2.4, 2.1, 0, W(34, 'she'), TM[35].start)(t); }, { drift: DT, wide: 12 }),
  ] };
  // L35 "Now, in this town, we never stop leaning.": Daniel + Mia back to back in the sunny street (3/4 from the west); "And some nights, I
  // swear... the kings hold hands.": pull wide + up: NIGHT, the stone A-frame over the lit town, the hands drifting together.
  LN[35] = { lookOf: tag => (tag === 'night' ? NIGHT : SUN), stage: (t, tag) => {
    if (tag === 'b2b') { if (SET.sun21) SET.sun21(1); const a = G(-20.24, 3.0), b = G(-19.8, 3.0); st('dan', a, ryTo(a, G(-30, 3)), t, 'happy'); st('mia', b, ryTo(b, G(-10, 3)), t, 'grin'); }
    if (tag === 'night' && SET.night21) SET.night21(1);
    return {}; }, subs: [
    sp('b2b', 0, (A, t) => mvS([-23.2, 1.7, 4.6], [-20, 2.2, 3], [-23.8, 1.9, 5.2], [-20, 2.5, 3], TM[35].start, W(35, 'and'))(t), { drift: DD, wide: 20 }),
    sp('night', 'and', (A, t) => mvS([0, 12, 70], [0, 31, 0], [0, 12, 63], [0, 33, 0], W(35, 'and'), TM[36].start)(t), { drift: DF, wide: 150 }),
  ] };
  // L36 "So who holds YOU up? Tag them.": a slow push toward the hands over the lit town; the fingers lace ON "Tag"; hold 1.5 s.
  LN[36] = { ...NIGHT, stage: () => { if (SET.night21) SET.night21(1); return {}; }, subs: [
    sp('hands', 0, (A, t) => mvS([0, 14, 52], [0, 33, 0], [0, 17, 42], [0, 34, 0], TM[36].start, TM[36].end + 1.5)(t), { drift: DT, wide: 120 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    T.SUB[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.meter; if (!o.meter) { o.P = o.P || [0, 0, 0]; o.L = o.L || [0, 0, -1]; } return o; });
    T.SHOTS[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag), SB = spec && T.SUB[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs[0]; SB = T.SUB[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      // the engine's sound dry run (60 Hz over the whole cut, before READY) only needs the lens: skip the poses there (test speed)
      const dry = !window.READY;
      if (!dry) world21At(t, lk.look); else SET.leaners21(t, { fx: false });
      const A = dry ? {} : (ln.stage(t, spec.tag) || {});
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = mn(0, 2, 10); L = mn(0, 2, 0); }
      if (!lk.room && !spec.meter) { const g1 = gy(P.x, P.z) ?? -1e9; if (P.y < g1 + 0.35) P.y = g1 + 0.35; }
      look(lk.look, L);
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (!dry) chk(i + spec.tag, 't', t.toFixed(2), 'th', SET.kingAngle21(t).toFixed(1), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','),
        'feet', ['dan', 'mia', 'mom', 'dad', 'mayor', 'gma', 'gary'].filter(id => CH[id] && CH[id].g.visible).map(id => id + ' ' + (SET.footY(id) - gy(CH[id].g.position.x, CH[id].g.position.z)).toFixed(2)).join(' '));
    };
  }
  console.warn('SL21 sched', JSON.stringify(Object.fromEntries(Object.entries(sched).map(([k, v]) => [k, +v.toFixed(2)]))));
}
