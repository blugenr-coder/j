// s21 "Never Stop Pushing" - ACT 2 (lines 12-24 = docs/shotlist.md S28-S55): the night shift (Mia nods off, the pole slips),
// NOTCH ONE (BOOM, the fingertip crushes the swing set), the kitchen mess (only the red book still standing), the shove + the meter
// at 30; THE HAILSTORM (slippery hands, the bakery pole snaps), NOTCH TWO (BOOM, the elbow flattens the bakery); the church flagpole,
// roofs scraping the robes, the meter at 35; the Mayor's PUSH HARDER, more poles, they split; NOTCH THREE (BOOM, the crown jewel
// knocks Grandma's chimney off, the meter at 40); bent in half, Mom yelling at the book on the sill; Mia's "I can't", back to back;
// CRACK CRACK CRACK, pole after pole down Main Street.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [12, 24], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl21.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): street21 / kings21 / world21 are built
// idempotently (guards on SET.kings / SET.K21 / SET.MAP.MailSlot21, as sl21.js), the two extra L19 poles once (guard on their key).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds. Lenses are re-solved every frame and written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins)
// and drift ride on top. THE METER sub-shots use SET.meter21()'s fixed P / L / fov verbatim (the identical locked framing).
import { street21 } from './m21/street21.js';
import { kings21 } from './m21/kings21.js';
import { world21 } from './m21/world21.js';
function build(E) {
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
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT2', k, ...a); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  // ------------------------------------------------------------------------------------------------ the world state per story time
  if (SET.fx21) { SET.fx21.notches = [KEY.demo, KEY.n1, KEY.n2, KEY.n3]; SET.fx21.bonkT = KEY.bonk; }
  const sched = K21.sched;
  const alive = (key, t) => { const ts = sched[key]; return ts === undefined || t < ts; };
  const pole = key => { const l = SET.lots21[key]; return l && l.pole ? SET.pole21(l.pole) : null; };
  // line 19 "More poles": two extra poles jammed in beside the town hall's (appear on 'more', split on 'split')
  const TH = SET.poles21.find(p => p.key === 'TOWNHALL');
  const EXTRA = SET.poles21.filter(p => /^MORE\d$/.test(p.key));
  if (TH && SET.extraPole21 && !EXTRA.length) [[-2.2, -3.0, 0], [2.2, 3.0, 0.18]].forEach(([dx, cx, ds], j) => {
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
    // HUNT2: the flagpole is heaved in from just before L18 and lands home on 'jammed' (was 'we' -> 'now': the whole of S41 was the
    // lift, the pole near-vertical at the cut and the crew bunched at its butt); the L17 elbow shot looks east, away from the church
    if (SET.flagpole21) { const f0 = W(18, 'we') - 1.5, k = sm(f0, W(18, 'jammed') + 0.3, t); if (t >= f0) SET.flagpole21(k, { lift: 1 - k }); }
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
  // ================================================================================================ ACT 2 (lines 12-24)
  // Mia's station on the family pole: side 1 (the west face) at 26.5-30 deg (L12-L15: her 3/4 back + hands read, Daniel's face
  // front), side -1 at 40 deg (L22-L23: the pole leans further east there and her face turns out to the street side).
  const MS1 = 1, MS2 = -1;
  // a low wide under a king (the BOOM shots): the lens on the street, aimed up at the king's chest / crown (L = king-local point)
  const boomLens = (id, P0, P1, y0, y1, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); const L = SET.kingPt21(id, 0, lerp(y0, y1, k), 0);
    return { P: M(...P0).lerp(M(...P1), k), L }; };
  // L12 "Mia nodded off. Standing up.": Daniel reading against the family pole (face front), Mia beside him at the shaft, her head
  // drooping (nodOff21 k 0 -> 1 on "nodded off"); "The pole slipped.": low on her hands sliding down the shaft.
  LN[12] = { ...NIGHT, stage: (t, tag) => { const pl = famPl(); const k = sm(W(12, 'nodded'), W(12, 'up'), t), sl = sm(W(12, 'pole'), W(12, 'slipped') + 0.3, t);
    SET.nodOff21('mia', pl, SET.poleS21(pl, 0.95), MS1, k, t, { slide: sl }); SET.backRead21('dan', pl, t, { book: false }); return {}; }, subs: [
    sp('nod', 0, (A, t) => hArc(['mia', 'dan'], -12, 8, 10, 3.4, 3.0, -0.3, TM[12].start, W(12, 'the'))(t), { drift: DD, wide: 14 }),
    sp('slip', 'the', (A, t) => hArc(['mia'], 262, 278, 8, 2.3, 2.0, -0.45, W(12, 'the'), TM[13].start)(t), { drift: DD, wide: 14 }),
  ] };
  // L13 NOTCH ONE (25 -> 30 ON "BOOM"): low on the night street, the crews' poles straining up into king a, his whole crowned
  // head in frame; the drop + crash-in + pebble rain; "A stone fingertip": the garden from the south-west, the fingertip falling
  // out of the hand, the swing set crushed ON "crushed".
  LN[13] = { ...NIGHT, stage: (t, tag) => { if (tag === 'boom') town(t, { only: ['SCHOOL', 'house_-14.5_-1', 'house_0_1', 'GRANDMA', 'BARBER'], crew: { shake: 1 } }); return {}; }, subs: [
    sp('boom', 0, (A, t) => boomLens('a', [14, 1.8, 7.5], [12.5, 1.8, 7.0], 44, 47, TM[13].start, W(13, 'a'))(t), { drift: DS, wide: 100, beats: [crash([13, 'boom'], 0.84), crash([13, 'notch'], 0.92)] }),
    sp('tip', 'a', (A, t) => mvS([-60.0, 2.2, -36.0], [-51.5, 6.5, -23.5], [-59.2, 1.9, -34.5], [-51.5, 3.5, -23.5], W(13, 'a'), TM[14].start)(t), { drift: DS, wide: 40, beats: [crash([13, 'crushed'], 0.74)] }),
  ] };
  // L14 PLANT B, kitchen, slow motion: cups, plates, the jug, the fruit bowl topple, an apple rolls off; "Only my book": hold on the
  // red book still standing in the middle of the mess. (The topple is played at 0.6x: tSince scaled.)
  const topK = t => (t - W(14, 'plates') + 0.15) * 0.6;   // the mess starts falling just after the cut (frame 0: still standing)
  LN[14] = { ...ROOM, stage: (t) => { if (SET.topple21) SET.topple21(Math.max(0, topK(t))); return {}; }, subs: [
    sp('topple', 0, (A, t) => { const a = bookLens(40, 26, 2.2, -0.05), b = bookLens(30, 22, 1.8, -0.05); return mv(a.P, a.L, b.P, b.L, TM[14].start, W(14, 'only'))(t); }, { drift: DT, wide: 10, fov: 60 }),
    sp('book', 'only', (A, t) => { const a = bookLens(15, 8, 0.95), b = bookLens(10, 7, 0.72); return mv(a.P, a.L, b.P, b.L, W(14, 'only'), TM[15].start)(t); }, { drift: DT, fov: 45, wide: 8 }),
  ] };
  // L15 "I shoved the pole back.": Daniel throws his shoulder into the family pole (his face to the lens from the west), Mia awake
  // again on the far side; "But the gap was smaller.": THE METER at 30.
  LN[15] = { lookOf: tag => (tag === 'meter' ? DUSK : NIGHT), stage: (t, tag) => { if (tag === 'shove') { const pl = famPl(); SET.shoulderPush21('dan', pl, t, { face: 'brave' }); SET.push21('mia', pl, SET.poleS21(pl, 0.95), MS1, t, { face: 'strain' }); } return {}; }, subs: [
    sp('shove', 0, (A, t) => hArc(['dan', 'mia'], 336, 352, 12, 4.2, 3.8, -0.4, TM[15].start, W(15, 'but'))(t), { drift: DD, wide: 20 }),   // HUNT2: was 300->322 (Daniel read as standing apart from the pole, his shoulder hidden behind it)
    meter('but'),
  ] };
  // L16 THE HAILSTORM (fstorm): a crew (house 27.5 S) heaving under king b, hail bouncing on the walk; "Slippery hands.": close on
  // hands on a wet shaft (house 40.5 S), sliding; "The bakery's pole snapped.": the bakery pole splits (kings21 schedule).
  LN[16] = { ...STORM, stage: (t, tag) => { if (SET.hail21) SET.hail21(1); if (SET.wet21) SET.wet21(1);
    crewOn('house_40.5_1', VX.slice(24, 28), t, { shake: 0.8, slide: tag === 'slippery' ? 0.4 * sm(W(16, 'slippery'), W(16, 'hands') + 0.2, t) : 0 }); crewOn('house_27.5_1', VX.slice(28, 31), t, { shake: 0.6 });
    crewOn('BAKERY', ['baker', 'v32', 'v33'], t, { shake: 1 }); return {}; }, subs: [
    sp('hail', 0, (A, t) => hArc(VX.slice(28, 31), 232, 248, 12, 6.4, 5.6, 0.6, TM[16].start, W(16, 'slippery'))(t), { drift: DS, wide: 40 }),
    sp('slippery', 'slippery', (A, t) => hArc(VX.slice(24, 28), 112, 128, 14, 4.8, 4.3, -0.1, W(16, 'slippery'), W(16, 'the'))(t), { drift: DD, wide: 20 }),   // HUNT2: was 120->134 at 3.8->3.4 m (a tight crop, heads at the frame edge)
    sp('snap', 'the', (A, t) => mvS([46.5, 2.3, 1.2], [56.5, 3.2, 8.2], [47.2, 2.2, 1.6], [56.5, 2.8, 8.2], W(16, 'the'), TM[17].start)(t), { drift: DS, wide: 40, beats: [crash([16, 'snapped'], 0.8)] }),
  ] };
  // HUNT2: the L17 / L20 BOOM lenses moved off the sidewalk into the road (z -7.5 -> -2 / 7.5 -> 2.5): the first frames before the
  // crash-in had the church's standing flagpole (L17) / a pole, a lamp post over the king and an extra cut by the frame edge (L20).
  // L17 NOTCH TWO (30 -> 35 ON "BOOM"): low under king b in the hail, the east crews straining, crash-in; "A stone elbow": the
  // bakery from across the street, the elbow dropping in from the top of frame, the bakery crunched flat ON "flattened".
  LN[17] = { ...STORM, stage: (t, tag) => { if (SET.hail21) SET.hail21(1); if (SET.wet21) SET.wet21(1);
    if (tag === 'boom') { crewOn('house_40.5_1', VX.slice(24, 28), t, { shake: 1 }); crewOn('house_27.5_1', VX.slice(28, 31), t, { shake: 1 }); crewOn('TOWNHALL', VX.slice(29, 32), t, { shake: 1 }); crewOn('house_14.5_1', VX.slice(20, 23), t, { shake: 1 }); }
    if (tag === 'elbow') { const o = MAP.Oven21 ? MAP.Oven21.clone() : G(45, 12); st('baker', o, ryTo(o, G(48, 18)), t, t > KEY.elbowHit ? 'fright' : 'huge', { cower: t > KEY.elbowHit ? 1 : 0, reach: 1 }); }
    return {}; }, subs: [
    sp('boom', 0, (A, t) => boomLens('b', [-14, 1.8, -2.0], [-12.5, 1.8, -1.8], 44, 47, TM[17].start, W(17, 'a'))(t), { drift: DS, wide: 100, beats: [crash([17, 'boom'], 0.84), crash([17, 'notch'], 0.92)] }),
    sp('elbow', 'a', (A, t) => mvS([41, 4.0, -3.0], [53, 8, 15], [42, 3.4, -2.0], [53, 4.5, 15], W(17, 'a'), TM[18].start)(t), { drift: DS, wide: 40, beats: [crash([17, 'flattened'], 0.74)] }),
  ] };
  // L18 "We jammed in the church flagpole": the crowd heaves the flagpole into king a (k 0 -> 1, flag flapping, bell rope round
  // the join); "Now our roofs scraped stone robes": the pole barn's roof under king b's robe hem, shingles flying; METER at 35.
  const FLAGC = VX.slice(0, 2);   // HUNT2: two, one each side at different heights (was 6 via pushCrew21: on the steep, thin flagpole the stations stacked at its butt, the 6 stood inside each other, 1-17 part clashes per pair)
  LN[18] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'flag') { if (SET.W21 && SET.W21.flagFrame) SET.W21.flagFrame(SET.W21.fx.T);   // HUNT2: pose the flagpole for THIS frame before reading its grips (it was posed after the stage: the crew pushed last frame's / the standing pole)
      const g0 = SET.flagGrip21 ? SET.flagGrip21(1.0) : null, g1 = SET.flagGrip21 ? SET.flagGrip21(12.0) : null;
      if (g0 && g1) { const pl = SET.mkPole21(g0, g1, 0.2, 0.18); SET.push21(FLAGC[0], pl, SET.poleS21(pl, 1.15), -1, t, { face: 'strain', shake: 0.6 }); SET.push21(FLAGC[1], pl, SET.poleS21(pl, 1.15), 1, t + 0.4, { face: 'brave', shake: 0.6 }); } town(t, { only: ['SCHOOL', 'house_-40.5_1', 'house_-14.5_-1'] }); }
    return {}; }, subs: [
    sp('flag', 0, (A, t) => hArc(FLAGC, 100, 118, 12, 9.0, 8.2, 2.4, TM[18].start, W(18, 'now'))(t), { drift: DS, wide: 60 }),   // HUNT2: was 80->96 (a lamp post in front of the crew)
    sp('scrape', 'now', (A, t) => mvS([47, 15, -32], [57, 9, -17], [49, 15.5, -33], [57, 8, -17], W(18, 'now'), W(18, 'stone'))(t), { drift: DS, wide: 40 }),
    meter('stone'),
  ] };
  // L19 the Mayor on his crate, megaphone up: "PUSH HARDER!" (crash-in); "More poles. More weight.": two extra poles jammed in
  // beside the town hall's, more people on each (the town hall behind them); "They split.": they bow and split one after another.
  LN[19] = { ...DUSK, stage: (t, tag) => { const top = MAP.CrateTop21 || MAP.Crate;
    SET.megaphonePose21('mayor', top.clone(), ryTo(top, M(27.5, 0, 4)), t, { gy: () => top.y });
    crewOn('TOWNHALL', VX.slice(29, 32), t, { shake: 0.8 });
    if (tag !== 'mayor') { EXTRA.forEach((p, j) => { if (t < W(19, 'more')) return; const ids = VX.slice(j * 3, j * 3 + 3);
        if (t < sched[p.key]) { const pl = extraPl(j); if (pl) SET.pushCrew21(pl, ids, t, { shake: 1 }); return; }
        // split: the crew stumbles back off the stub onto the walk, staring up at the stone (no one vanishes)
        const b = p.butt, k = sm(sched[p.key], sched[p.key] + 0.35, t); ids.forEach((id, n) => { const q = G(b.x + (n - 1) * 1.15, b.z + 1.4 + 0.5 * k + 0.3 * n);
          st(id, q, ryTo(q, G(b.x + 3, b.z + 12)), t + n, 'fright', { cower: k }); }); });
      crewOn('house_14.5_-1', VX.slice(23, 26), t); }
    return {}; }, subs: [
    sp('mayor', 0, (A, t) => { const h = head('mayor'); return arc(h, 20, 10, -8, 5.6, 4.6, -0.6, TM[19].start, W(19, 'more'))(t); }, { drift: DD, wide: 20, beats: [crash([19, 'harder'], 0.72)] }),
    sp('poles', 'more', (A, t) => { const c = EXTRA.length ? EXTRA[0].butt.clone().lerp(EXTRA[EXTRA.length - 1].butt, 0.5) : v3(30, 0, -8.6); return arc(G(c.x, c.z + 0.6).add(v3(0, 2.0, 0)), 332, 350, 15, 11.6, 10.6, 1.6, W(19, 'more'), TM[20].start)(t); }, { drift: DS, wide: 40, beats: [crash([19, 'split'], 0.93)] }),
  ] };
  // L20 NOTCH THREE (35 -> 40 ON "BOOM"): low wide under king a, crash-in; "A crown jewel": Grandma's yard, the jewel flung in, the
  // chimney knocked off ON "knocked", bricks tumbling, Grandma ducking with her walker; "chimney": METER at 40, a sliver.
  LN[20] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'boom') town(t, { only: ['BARBER', 'SCHOOL', 'house_-14.5_-1', 'GRANDMA', 'house_0_1'], crew: { shake: 1 } });
    if (tag === 'jewel') { const p = G(-15.5, 11.2); st('gma', p, ryTo(p, G(-14.5, 0)), t, t > KEY.jewelHit ? 'fright' : 'normal', { cower: t > KEY.jewelHit - 0.1 ? 1 : 0 }); if (SET.walkerAt21) SET.walkerAt21(p.clone().add(v3(0, 0, -0.55)), ryTo(p, G(-14.5, 0))); }
    return {}; }, subs: [
    sp('boom', 0, (A, t) => boomLens('a', [16, 1.8, 2.5], [14.5, 1.8, 2.2], 42, 45, TM[20].start, W(20, 'a'))(t), { drift: DS, wide: 100, beats: [crash([20, 'boom'], 0.84), crash([20, 'notch'], 0.92)] }),
    sp('jewel', 'a', (A, t) => mvS([-9.4, 3.0, -2.0], [-14.5, 8, 12], [-10.0, 2.6, -1.0], [-14.5, 6, 12], W(20, 'a'), W(20, 'chimney'))   /* HUNT2: x -7.5/-8.5 -> -9.4/-10.0: the lamp post stood in front of Grandma (further west the bouncing jewel fills the lens before the cut) */(t), { drift: DS, wide: 30, beats: [crash([20, 'knocked'], 0.74)] }),
    meter('chimney'),
  ] };
  // L21 "Now we walked bent in half.": the street under king a's robe at 40, the family + Gary walking bent double; "Mom still
  // yelled": the cramped kitchen, Mom bent double pointing the spoon at the book on the WINDOWSILL; Daniel ignores her.
  LN[21] = { lookOf: tag => (tag === 'kitchen' ? ROOM : DUSK), stage: (t, tag) => {
    if (tag === 'bent') { const p0 = M(-30, 0, 6.2); const d = (t - TM[21].start) * 1.1, W0 = PI / 2;   // ry PI/2 faces -x: they walk WEST, the way they move
      SET.bentWalk21('dad', p0.clone().add(v3(-2.2 - d, 0, 0.6)), W0, d, t + 0.3, {}); SET.bentWalk21('gary', p0.clone().add(v3(2.4 - d, 0, -0.5)), W0, d, t + 0.6, {}); SET.bentWalk21('v9', p0.clone().add(v3(4.8 - d, 0, -1.2)), W0, d, t + 0.9, {}); SET.bentWalk21('mom', p0.clone().add(v3(-d, 0, 0)), W0, d, t, {}); }
    if (tag === 'kitchen') { const pm = SILL().add(v3(1.05, 0, 1.15)); pm.y = MAP.KitchenFloorY21 ?? KI.y; const p = KFAR(-0.3); SET.bentWalk21('mom', pm, ryTo(pm, p), 0, t, { still: true, point: SILL().add(v3(0, 0.1, 0)), spoon: true });   /* she yells AT Daniel, the spoon on the book */ stIn('dan', p, PI - 0.5, t, 'normal'); }
    return {}; }, subs: [
    sp('bent', 0, (A, t) => mvS([-40.5, 1.4, 3.4], [-31, 2.6, 6.0], [-39.6, 1.4, 3.6], [-32.5, 2.9, 6.0], TM[21].start, W(21, 'mom'))(t), { drift: DS, wide: 40 }),
    // HUNT2: Mom + the spoon ON the book (the old lens framed Mom alone against the floor, the book out of frame): from Daniel's
    // side of the room, the book on the sill at the spoon tip camera-left, Mom's face 3/4 to the lens, eased push-in
    sp('kitchen', 'mom', (A, t) => { const s = SILL(); return mv(s.clone().add(v3(-1.98, -0.1, 5.13)), s.clone().add(v3(-0.05, -1.1, 0.83)), s.clone().add(v3(-1.63, -0.15, 4.43)), s.clone().add(v3(-0.03, -1.12, 0.83)), W(21, 'mom'), TM[22].start)(t); }, { drift: DT, wide: 12 }),
  ] };
  // L22 close on Mia at the family pole: arms trembling, lip shaking, eyes wet ('straint'), the pole sliding; she whispers "I can't."
  LN[22] = { ...DUSK, stage: (t) => { const pl = famPl(); SET.push21('mia', pl, SET.poleS21(pl, 0.95), MS2, t, { face: 'straint', shake: 1, slide: 0.25 * sm(W(22, 'i'), TM[22].end, t) }); return {}; }, subs: [
    sp('mia', 0, (A, t) => hArc(['mia'], 128, 146, 16, 2.6, 2.3, -0.1, TM[22].start, TM[23].start)(t), { drift: DD, wide: 14 }),   // HUNT2: was 118->134 at el 20 (on "can't" her sliding arm covered her whole face)
  ] };
  // L23 "So I put my back against hers.": Daniel's back on Mia's back (his face to the lens, her pigtails behind him); "Back to back,
  // we pushed.": the profile two-shot (both faces), the pole holds; "It held.": quiet.
  LN[23] = { ...DUSK, stage: (t) => { const pl = famPl(); SET.backPush21('mia', 'dan', pl, SET.poleS21(pl, 0.95), MS2, t, {}); return {}; }, subs: [
    sp('turn', 0, (A, t) => hArc(['dan', 'mia'], 98, 82, 6, 3.7, 3.3, -0.25, TM[23].start, W(23, 'back', 1))(t), { drift: DD, wide: 14 }),   // HUNT2: was 48->64, cut into 'b2b' at 56: a jump cut; now the profile (he puts his back to hers) ...
    sp('b2b', 'back#1', (A, t) => hArc(['dan', 'mia'], 38, 54, 8, 3.4, 3.1, -0.25, W(23, 'back', 1), TM[24].start)(t), { drift: DT, wide: 20 }),   // HUNT2: ... then his face 3/4 front, Mia's pigtails at his back (was 56->70)
  ] };
  // L24 "Then... CRACK. CRACK. CRACK.": long lens down the street, the three middle poles split one after another (crash-in on each
  // CRACK); "Pole after pole, down Main Street.": high and wide from the south-east, the street on the diagonal, the chain of splits
  // running out to both ends.
  LN[24] = { ...DUSK, stage: (t) => { town(t, { crew: { shake: 1 } }); return {}; }, subs: [
    sp('crack', 0, (A, t) => mvS([31, 2.4, 0.5], [-6, 5, 0], [29.5, 2.4, 0.3], [-6, 5.5, 0], TM[24].start, W(24, 'pole'))(t), { drift: DS, wide: 50, fov: 60, beats: [crash('crack', 0.8), crash('crack#1', 0.85), crash('crack#2', 0.85)] }),
    sp('chain', 'pole', (A, t) => mvS([29, 25, 29], [-20, 2, -2], [33, 27.5, 32], [-22, 2, -2], W(24, 'pole'), TM[25].start)(t), { drift: DF, wide: 90 }),   // HUNT2: was straight down the street axis from (8..12, 15..17.5, 2.5): a near-twin of the 'crack' frame = a jump cut; now the high diagonal from the south-east
  ] };
  // ------------------------------------------------------------------------------------------------ install (as sl21.js)
  const LINES = [12, 24], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; const m = o.meter; delete o.meter; if (!m) { o.P = [0, 0, 0]; o.L = [0, 0, -1]; } return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      // the engine's sound dry run (60 Hz over the whole cut, before READY) only needs the lens: skip the poses there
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
        'feet', ['dan', 'mia', 'mom', 'dad', 'mayor', 'gma', 'gary', 'baker'].filter(id => CH[id] && CH[id].g.visible).map(id => id + ' ' + (SET.footY(id) - gy(CH[id].g.position.x, CH[id].g.position.z)).toFixed(2)).join(' '));
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act2(E) { return build(E); }
