// s19 "Never Sit Down" - ACT 2 (lines 13-25 = docs/shotlist.md S26-S49): the teacher waves it off (a school chair creeps behind
// her), the bathroom (the toilet seat lifts: "Nope"), Dad home on the golden porch (the swing unhooks + SCRAPE, the tug of war,
// GULP: his hat + one boot), the swing waddles to the square and the Big Chair burps, night: Mia holds the hat, the midnight
// square (snore, the squeaky plank, the BUTTON EYES), every chair in town rolls in, the ring closes (SCRAPE), Mia's knees buckle.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [13, 25], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl19.js (the runnable shot list), self-contained (docs/ACT_NOTES.md SHARED INIT): SET.chairs19 (idempotent
// chairs19()), its own chair instances 'A2<kind><n>' (the same kind / n numbering as sl19.js), the ring (as act3's: same slots).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds: the user's voice replaces the Piper placeholder. Lenses are re-solved every frame and written into the sub-shot's P / L
// before cam(), so the engine's beats (crash-ins, pushes) and drift ride on top.
import { chairs19 } from './m19/chairs19.js';
export default function act2(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  E.CAM.cutOffset = 0.03;
  const C = SET.chairs19 || chairs19(E, {}), BIG = C.big, gy = C.ground || SET.gy;
  const MAP = SET.MAP, tw = SET.tw;
  // ------------------------------------------------------------------------------------------------ helpers (sl19.js)
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const WE = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.e ?? x.s + 0.3; throw new Error(`act2: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const UP = v3(0, 1, 0);
  const G = (p, dx = 0, dz = 0, dy = 0) => { const q = p.clone().add(v3(dx, 0, dz)); q.y = gy(q.x, q.z) + dy; return q; };
  const T3 = (x, z, dy = 0) => G(tw(x, 0, z), 0, 0, dy);
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;        // R6 ry so that p faces P (ry 0 faces -Z)
  const cface = (p, P) => C.face(p, P);                                // a chair's yaw so its front faces P
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const st = (id, p, ry, t, f = 'normal', o = {}) => { const q = p.clone(); if (o.y === undefined) q.y = gy(q.x, q.z); else q.y = o.y; S(id, q, ry, { t, face: f, calm: true, ...o }); SET.groundFeet(id, o.y !== undefined ? () => o.y : undefined); return CH[id]; };
  const frOn = (ids, ry, rel = 0, el = 8, fill = 0.55, extra) => { const b = new THREE.Box3(); for (const id of ids) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    if (extra) for (const q of extra) b.expandByPoint(q);
    const c = b.getCenter(v3()), sz = b.getSize(v3()), fv = 85 * PI / 360, fh = Math.atan(Math.tan(fv) * 9 / 16), fl = Math.min(0.95, fill * 1.45);
    const w = Math.hypot(sz.x, sz.z) * 0.8, d = Math.max(sz.y / fl / 2 / Math.tan(fv), w / fl / 2 / Math.tan(fh)) + Math.min(sz.x, sz.z) / 2;
    const a = ry + PI + rel * PI / 180, e = el * PI / 180, P = c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
    return { P, L: c }; };
  const faceL = (id, fr, az = 30, el = 0.05, o = {}) => { const p = head(id), hh = 0.42 * CH[id].sc / 0.407, d = hh / (fr * 1.833);
    const nd = SET.nose(id).dir.setY(0).normalize(), dir = nd.applyAxisAngle(UP, az * PI / 180), P = p.clone().addScaledVector(dir, d); P.y += el * d;
    const L = (o.at ? o.at.clone() : p.clone()); L.y -= (o.drop ?? 0.22) * d; return { P, L }; };
  const mv = (P0, L0, P1, L1, ta, tb) => (t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT2', k, ...a); };
  // chairs: act2's OWN rig instances ('A2<kind><n>', docs/ACT_NOTES.md SHARED INIT), hidden every frame unless posed (home)
  const MK = {}; const R = (kind, n = 0) => (MK[kind + n] ||= C.make(kind, { name: `A2${kind}${n}` }));
  const chair = (kind, n, p, yaw, o = {}) => { const r = R(kind, n); if (!r) return null; const q = p.clone(); q.y = o.y ?? gy(q.x, q.z); return r.pose({ p: q, yaw, t: o.t || 0, ...o, p: q }); };
  const creep = (kind, n, a, b, t0, t1, at, t, o = {}) => { const cr = C.creep(t, { path: [a, b], t0, t1, at, ...o }); return chair(kind, n, cr.p, cr.yaw, { ...cr, ...o.pose, t, y: o.y }); };
  // ------------------------------------------------------------------------------------------------ every frame: props to defaults
  const NODE = (ob, n) => ob && ob.getObjectByName(n);
  const plank = NODE(SET.stage19, 'Squeak'), plankY = plank ? (plank.userData.y0 ??= plank.position.y) : 0   /* the build-time rest height, shared with the other acts' pre() */;
  const pre = (t, i) => {
    if (SET.bakeryStools19) for (const s of SET.bakeryStools19) s.visible = false;
    if (SET.swing19) SET.swing19.visible = false;
    if (SET.night19) SET.night19(0); if (SET.night19in) SET.night19in(0);
    if (SET.classFront19) SET.classFront19(1); if (SET.potato19) SET.potato19(0);
    if (SET.toilet19) SET.toilet19({ lid: 0, seat: 0, t, chatter: 0 });
    if (SET.sign19) SET.sign19.traverse(n => { if (n.name === 'SignResting') n.visible = i >= 35; if (n.name === 'SignHungry') n.visible = i < 35; });
    if (plank) plank.position.y = plankY; };
  const TRAP = G(MAP.Trap);
  const LV = SET.lv19, CL = (x, y, z) => MAP.Class19.clone().add(v3(x, y, z)), BA = (x, y, z) => MAP.Bath19.clone().add(v3(x, y, z));
  const bigClimb = (t, kind, n, cl, o = {}) => { const c = C.climb(t, { big: BIG, t0: cl.t0, side: o.side ?? 1, k: cl.k }); chair(kind, n, c.p, c.yaw, { pitch: c.pitch, lid: c.lid, t, y: c.p.y, hang: 0 }); return c; };

  // L13 Daniel's POV: the teacher at her standing desk, arms folded, sighs on "sighed" (head drops); "Daniel": she waves it off;
  // at her elbow a school chair creeps a stud closer
  LN[13] = { look: 'froom', stage: (t) => { const p = MAP.ClassTeacher19; SET.foldArms('tchr', p, face(p, CL(0, 0, 3)), t, { sigh: sm(W(13, 'sighed') - 0.2, W(13, 'sighed') + 0.3, t), wave: t > W(13, 'chairs') ? 1 : 0 });
    creep('school', 1, G(p, 1.75, -0.55), G(p, 1.3, -0.35), TM[13].start - 0.3, TM[14].start, p, t);   // at her elbow, between her and Daniel in the lens (behind the desk it was hidden)
    const d = G(p, 4.5, 4.1); st('dan', d, face(d, p), t, 'worried'); return {}; }, subs: [   // just behind the lens: his POV (in frame he hid the creeping chair or was cut by the edge)
    sp('tchr', 0, (A, t) => { const p = MAP.ClassTeacher19; return mv(G(p, 2.75, 2.4, 1.95), G(p, 0.75, -0.4, 1.35), G(p, 2.6, 2.15, 1.9), G(p, 0.7, -0.45, 1.33), TM[13].start, TM[14].start)(t); }   /* hunt: closer + higher (her face was 8 % of the frame, half behind the folded arms) */, { drift: D0, beats: [B.push('chairs', 0.88, 0.9)] }),
  ] };
  // L14 THE BATHROOM: Daniel bursts in and leans on the sink, panting; "The": the toilet seat LIFTS by itself like a mouth; "Nope":
  // his flat stare at it
  LN[14] = { look: 'froom', stage: (t, tag) => { const u = sm(W(14, 'the') + 0.1, W(14, 'lifted') + 0.45, t); if (SET.toilet19) SET.toilet19({ lid: u, seat: 0.8 * u, t, chatter: u > 0.05 && u < 0.99 ? 1 : 0 });
    if (tag === 'nope') { const p = BA(-0.4, 0, -0.55); st('dan', p, face(p, MAP.BathToilet19), t, 'flat'); /* a step toward it: his profile + the seat in one lens */ } else SET.leanSink('dan', MAP.BathSink19, 0, 0.92, t);
    return {}; }, subs: [
    sp('sink', 0, (A, t) => mv(BA(1.35, 2.15, 1.5), BA(-0.55, 1.0, -0.95), BA(1.2, 2.0, 1.3), BA(-0.7, 0.85, -1.05), TM[14].start, W(14, 'nope'))(t), { drift: DT }),
    sp('nope', 'nope', (A, t) => ({ P: BA(-1.85, 1.5, 0.55), L: BA(-0.8, 0.95, -0.8) }), { drift: DT }),   // hunt: from beside the toilet: his flat stare (glasses) + the open seat (was the back of his head)   // by the door: his flat 3/4 stare + the open toilet seat
  ] };
  // L15 OUR PORCH at golden hour (design still 0): Dad trudges up the path after a 12-hour shift: hard hat, work boots, two heavy
  // grocery bags, swaying, eyes half shut (front 3/4 from the lawn, a street bench creeping after him); Daniel + Mia wait by the
  // steps; "Swaying": from the porch (the swing hangs beside the lens), he sways up to the steps
  const dadPath = t => T3(36.0, lerp(-8.4, -10.0, sm(TM[15].start, TM[16].start, t)));
  const swingHung = (t, o = {}) => { const p = MAP.Swing.clone(); p.y = MAP.PorchDeckY ?? 0.585; return chair('swing', 0, p, MAP.SwingYaw19 ?? 0, { y: p.y, hang: 1, chainA: 0.06 * Math.sin(t * 1.3) + (o.a || 0), t }); };
  LN[15] = { look: 'fgold', stage: (t) => { SET.dad19({ hat: true }); swingHung(t, { a: 0.05 * sm(W(15, 'swaying'), TM[16].start, t) });
    const p = dadPath(t); const r = SET.carryBags('dad', p, face(p, T3(36, -14)) + 0.12 * Math.sin(t * 1.6), t, { face: 'tired', shake: 0.35 }); if (r && r.place) r.place();
    const ka = T3(34.3, -9.0), kb = T3(34.9, -10.0); st('dan', ka, face(ka, p), t, 'worried'); st('mia', kb, face(kb, p), t + 0.5, 'worried');   // by the steps, waiting
    creep('bench', 5, T3(31.2, -5.0), T3(32.5, -6.3), TM[15].start - 0.5, TM[16].start, p, t); return { p }; }, subs: [   // a street bench creeps after the most tired one
    sp('home', 0, (A, t) => mv(T3(39.6, -11.0, 1.8), T3(35.6, -8.6, 1.25), T3(39.2, -11.2, 1.75), T3(35.7, -9.2, 1.25), TM[15].start, W(15, 'swaying'))(t), { drift: DS }),   // front 3/4 from the lawn: his face
    sp('sway', 'swaying', (A, t) => { const p = dadPath(t); return { P: p.clone().add(v3(0.9, 1.95, -3.0)), L: p.clone().add(v3(0, 1.3, 0.3)) }; }, { drift: D0, beats: [B.push('groceries', 0.88, 0.8)] }),   // from the porch: he sways toward us
  ] };
  // L16 low on the deck boards: the porch swing UNHOOKS its left chain, then the right, lands on the boards, and CREEPS across them
  // behind Dad (he is on the deck now, facing the door, swaying); "SCRAPE": crash-in, the swing right behind his knees
  const DAD16 = () => tw(35.25, MAP.PorchDeckY ?? 0.585, -12.2), DK = () => MAP.PorchDeckY ?? 0.585;
  const swingFree = (t) => { const t0 = W(16, 'behind') + 0.1, p0 = MAP.Swing.clone(); p0.y = DK();
    if (t < t0 + 0.8) return chair('swing', 0, p0, MAP.SwingYaw19 ?? 0, { y: DK(), ...C.swingDrop(t, t0), t });
    const p1 = tw(34.2, DK(), -12.3), cr = C.creep(t, { path: [p0, p1], t0: t0 + 0.8, t1: W(16, 'scrape') + 0.2, at: DAD16(), keepY: true });
    return chair('swing', 0, cr.p, cr.yaw, { ...cr, y: DK(), hang: 0, unhookL: 1, unhookR: 1, hop: -0.56 + cr.hop, t }); };
  LN[16] = { look: 'fgold', stage: (t) => { SET.dad19({ hat: true }); swingFree(t); const p = DAD16(); const r = SET.carryBags('dad', p, -PI / 2 + 0.1 * Math.sin(t * 1.6), t, { face: 'tired', shake: 0.45, gy: () => DK() }); if (r && r.place) r.place();
    st('dan', tw(38.2, DK(), -12.7), face(tw(38.2, 0, -12.7), p), t, 'worried', { y: DK() }); return {}; }, subs: [
    sp('swing', 0, (A, t) => ({ P: tw(35.8, 2.6, -9.2), L: tw(34.7, 1.0, -12.3) }),   /* hunt: Dad's face + the swing on the boards behind him (his hat + bags were cut by the edge) */ { drift: DD, beats: [B.crashIn([16, 'scrape'], 0.88, { lead: -0.02, dur: 0.22 })] }),   // over the rail: Dad + the swing on the boards behind his knees
  ] };
  // L17 THE TUG OF WAR (side wide, the swing behind): Daniel grabs Dad's arm and pulls, Mia grabs Daniel's hoodie and pulls, all three
  // leaning; "His": Dad's knees give out
  const swingBehind = (t, o = {}) => chair('swing', 0, tw(34.2, DK(), -12.3), cface(tw(34.2, 0, -12.3), DAD16()), { y: DK(), hang: 0, unhookL: 1, unhookR: 1, hop: -0.56, rock: 0.04 * Math.sin(t * 3), t, ...o });
  LN[17] = { look: 'fgold', stage: (t) => { SET.dad19({ hat: true }); SET.miaLook({ hair: 'loose' }); swingBehind(t);
    const r = SET.tug('dad', 'dan', 'mia', DAD16(), -PI / 2, 0.55 * sm(W(17, 'his') - 0.1, W(17, 'out') + 0.3, t), t, { gy: () => DK() }); return {}; }, subs: [
    sp('tug', 0, (A, t) => mv(tw(37.0, 2.7, -7.4), tw(36.5, 1.2, -12.2), tw(36.9, 2.6, -7.8), tw(36.45, 1.2, -12.2), TM[17].start, TM[18].start)(t)   /* hunt: wider (Mia was cut by the edge, Daniel's head at the top) */, { drift: D0, beats: [B.push('his', 0.86, 0.9)] }),
  ] };
  // L18 the swing slides in under Dad's buckling knees; the frame his butt meets the cushion he is GONE, the mouth gapes, SNAPS on
  // "GULP" (crash-in); "Just": low on the boards: his hard hat rolls to a stop; "And": ONE WORK BOOT pops out of the seam
  const tG18 = () => W(18, 'gulp'), tT18 = () => W(18, 'gulp') - 0.3;
  const swing18 = t => { const sl = C.slide(t, { from: tw(34.2, DK(), -12.3), to: tw(34.75, DK(), -12.2), t0: W(18, 'the') + 0.05, dur: 0.45, at: DAD16() }); sl.p.y = DK();
    const g = C.gulp(t, tG18(), { touch: tT18(), tease: 0.1 }); return chair('swing', 0, sl.p, cface(sl.p, DAD16()), { y: DK(), hang: 0, unhookL: 1, unhookR: 1, hop: -0.56 + g.hop, lid: g.lid, squash: g.squash, t }); };
  const boot18 = C.shoe('boot');
  LN[18] = { look: 'fgold', stage: (t, tag) => { SET.miaLook({ hair: 'loose' }); const o = swing18(t);
    if (t < tT18()) { SET.dad19({ hat: true }); SET.midSit('dad', o.seat, -PI / 2, sm(W(18, 'slid'), tT18(), t), t, { gy: () => DK(), face: 'tired2' }); }
    else { SET.dad19({ hat: false }); const h0 = tw(35.0, DK() + 1.55, -12.2), h1 = tw(35.65, DK(), -12.95), u = sm(tT18(), tT18() + 0.5, t), hp = h0.clone().lerp(h1, u); hp.y += 0.45 * Math.sin(PI * u); SET.hatProp(hp, 0.6 + 2 * u, { tip: 1.3 * u }); }   // hunt: pops off where his head was, lands beside the swing (it hid the gulp)
    const from = o.seat.clone().add(v3(0.25, -0.1, 0.4)); boot18.pose(C.drop(t, W(18, 'and') - 0.12, { from, to: tw(36.2, DK(), -11.55), yaw: -0.5, h: 0.45 }));
    st('dan', tw(36.35, DK(), -12.85), face(tw(36.35, 0, -12.85), o.seat), t, t > tT18() ? 'huge' : 'brave', { y: DK() }); st('mia', tw(37.45, DK(), -12.3), face(tw(37.45, 0, -12.3), o.seat), t + 0.4,   /* hunt: a step in (a blue sliver of Daniel at the edge of the gulp; Mia behind the post) */ t > tT18() ? 'fright' : 'worried', { y: DK() });
    return { o }; }, subs: [
    sp('slide', 0, (A, t) => mv(tw(37.2, 2.35, -10.1), tw(35.0, 1.1, -12.2), tw(37.4, 2.6, -10.6), tw(34.8, 0.9, -12.2), TM[18].start, tG18())(t),   /* hunt: from the front of the swing, high: the open mouth reads (the post hid it) */ { drift: D0, beats: [B.crashIn('gulp', 0.62, { lead: -0.02, dur: 0.2 })] }),
    sp('hat', 'just', (A, t) => mv(tw(35.4, DK() + 1.3, -8.9), tw(36.4, DK() + 0.55, -12.0), tw(35.5, DK() + 1.2, -9.2), tw(36.4, DK() + 0.5, -12.0), W(18, 'just'), TM[19].start)(t), { drift: DD }),   // hat + boot + both kids whole (Daniel was cut by the edge)
  ] };
  // L19 the swing waddles off the porch, down the path and EAST along the north walk (chains clinking), the Big Chair on the skyline
  // at the end of Main Street (design still 6); "The" (2nd): the square, the swing climbs the Big Chair and tips in: BURP, the
  // trumpet in its seam toots
  const climb19 = () => { const t1 = W(19, 'the', 1), tb = W(19, 'burped'), k = (tb - 0.3 - t1) / (3.79 - 1.3); return { t0: t1 - 1.3 * k, k }; };
  LN[19] = { look: 'fgold', stage: (t, tag) => {
    if (tag === 'burp') { const c = bigClimb(t, 'swing', 1, climb19(), { side: -1 }); const bu = BIG.burp(t, W(19, 'burped')); BIG.pose({ lid: Math.max(c.bigLid, bu.lid), lump: bu.lump, toot: sm(W(19, 'burped'), W(19, 'burped') + 0.2, t) * (1 - sm(TM[19].end + 0.3, TM[19].end + 0.6, t)), t }); return {}; }
    const t0 = W(18, 'and') + 0.9, path = [tw(34.75, DK(), -12.2), T3(36, -10.2), T3(36, -7.0), T3(70, -6.6)];
    const cr = C.waddle(t, { path, t0, t1: t0 + 14 }); chair('swing', 0, cr.p, cr.yaw, { ...cr, hang: 0, unhookL: 1, unhookR: 1, hop: -0.56 + cr.hop * 3, t }); return {}; }, subs: [
    sp('roll', 0, (A, t) => ({ P: T3(37.8, -6.2, 1.8), L: T3(36.0, -9.8, 0.7) }), { drift: DS }),   // hunt: the swing waddling down the steps (it was cut by the bottom edge)
    sp('burp', 'the#1', (A, t) => ({ P: T3(98.8, -8.6, 2.5), L: T3(106.0, -1.6, 3.4) }), { drift: DF, beats: [B.push('burped', 0.86, 0.7)] }),
  ] };
  // L20 NIGHT, the living room: Mia on the floor holding Dad's hard hat to her chest; all round her the chairs creep, upright; she
  // does not flip one; a quiet beat (the slowest push of the film)
  LN[20] = { look: 'fnightin', stage: (t) => { if (SET.night19in) SET.night19in(1); SET.miaLook({ hair: 'loose' }); const p = MAP.LivMia19; const h = SET.holdHat('mia', p, face(p, LV(2.6, 0, 5.6)), t, { floor: true }); if (h && h.P) SET.hatAt(h.P, h.Q);
    const t0 = TM[20].start - 0.5, t1 = TM[21].start;
    creep('armchair', 0, LV(-3.0, 0, 1.0), LV(-2.3, 0, 1.6), t0, t1, p, t); creep('stool', 1, LV(1.8, 0, 1.0), LV(1.2, 0, 1.5), t0 + 0.3, t1, p, t); creep('kitchen', 1, LV(-1.9, 0, 4.2), LV(-1.4, 0, 3.7), t0 + 0.15, t1, p, t);
    return { p }; }, subs: [
    sp('hat', 0, (A, t) => { const p = MAP.LivMia19; return mv(p.clone().add(v3(1.45, 1.6, 2.15)), p.clone().add(v3(0, 0.75, 0)), p.clone().add(v3(1.25, 1.5, 1.85)), p.clone().add(v3(0, 0.72, 0)), TM[20].start, TM[21].start)(t); }, { drift: DT }),   // low: her face over the hat
  ] };
  // L21 MIDNIGHT, the moonlit square (design still 2): Daniel + Mia tiptoe in from Main Street; a bench at the edge of the square
  // twitches toward them; "The" (2nd): the Big Chair SNORES, its cushion rising and falling (the kids small in front)
  const kids21 = t => { const d = (t - TM[21].start) * 0.55; SET.sneak('dan', T3(91.5 + d, 3.6), -PI / 2, d, t); SET.sneak('mia', T3(90.4 + d, 4.2), -PI / 2, d, t + 0.4); };
  LN[21] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); kids21(t); BIG.pose({ breathe: 1, t });
    chair('bench', 2, T3(86.5, 9.8), cface(T3(86.5, 9.8), T3(92, 4)) + 0.12 * Math.sin(PI * sm(W(21, 'square') - 0.1, W(21, 'square') + 0.25, t)), { rock: 0.05 * Math.sin(PI * 2 * sm(W(21, 'square') - 0.1, W(21, 'square') + 0.35, t)), t });
    return {}; }, subs: [
    sp('sneak', 0, (A, t) => mv(T3(95.3, 6.3, 1.65), T3(92.0, 3.9, 1.0), T3(95.0, 6.0, 1.6), T3(92.5, 3.9, 1.0), TM[21].start, W(21, 'the', 1))(t), { drift: DF }),   // hunt: from in front (was their backs, 5 % of the frame)
    sp('snore', 'the#1', (A, t) => ({ P: T3(96.5, 6.8, 1.55), L: T3(106.0, 0, 3.0) }), { drift: DF, beats: [B.push('snored', 0.88, 0.8)] }),
  ] };
  // L22 the stage (design still 7): Daniel steps onto the odd-coloured plank, it SQUEAKS (dips); "Two": crash-in on the Big Chair's
  // BUTTON EYES popping open with a glint on "opened"
  LN[22] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' });
    if (plank && t > W(22, 'squeaky') - 0.1) plank.position.y = plankY - 0.018;
    const p = MAP.Squeak.clone(); SET.tiptoe('dan', p, -PI / 2 + 0.6, 0.3, t, { face: t > W(22, 'board') ? 'huge' : 'whisper' }); SET.groundFeet('dan');
    st('mia', tw(90.6, 0.82, -15.4), -PI / 2 + 0.7, t + 0.3, 'fright', { y: MAP.Squeak.y });
    const e = BIG.eyes(t, W(22, 'opened') - 0.08); BIG.pose({ ...e, breathe: t < W(22, 'opened') ? 1 : 0, t }); return {}; }, subs: [
    sp('step', 0, (A, t) => ({ P: tw(95.5, 2.3, -13.5), L: tw(92.0, 1.6, -15.0) }), { drift: D0 }),   // hunt: in front of them (was their backs)
    sp('eyes', 'two', (A, t) => ({ P: tw(98.6, 3.6, 3.4), L: tw(107.2, 4.4, 0) }), { drift: DD, beats: [B.crashIn([22, 'two'], 0.55, { lead: 0.25, dur: 0.22 })] }),
  ] };
  // THE RING (23-31): every chair in town rolls in from its street and stops on a ring round the trap; ringSlots in angle order
  // a = 0 south (+Z), PI/2 east (+X, the Big Chair: clamped clear of its front), PI north, 3PI/2 west (Main Street)
  const RK = ['highchair', 'kitchen', 'highchair', 'kitchen', 'dentist', 'bus', 'bus', 'bench', 'school', 'bench', 'stool', 'couch', 'hero', 'couch', 'armchair', 'stool',
    'school', 'kitchen', 'highchair', 'bench', 'couch', 'school', 'stool', 'kitchen'];
  const SLOTS = C.ringSlots(RK, { rIn: 1.75, gap: 0.22, a0: -0.35 });
  const HERO = SLOTS.find(s => s.kind === 'hero');
  const streetOf = s => { const sx = Math.sin(s.a), cz = Math.cos(s.a); if (sx < -0.6) return 'main'; if (sx > 0.6) return 'east'; return cz < 0 ? 'north' : 'south'; };
  const ringP = (t, s, keys) => { const r = C.ringPose(t, s, { center: TRAP, keys }); const xmax = 104.6 - 1.0; if (r.p.x > tw(xmax, 0, 0).x) { const dx = r.p.x - tw(xmax, 0, 0).x; r.p.x -= dx; r.p.z += Math.sign(Math.cos(s.a) || 1) * dx * 0.6; r.p.y = gy(r.p.x, r.p.z); } return r; };
  const MOUTH = { main: s => T3(78, Math.cos(s.a) * 3.0), east: s => T3(112, Math.sign(Math.cos(s.a) || 1) * 6.5), north: s => T3(100 + Math.sin(s.a) * 3, -26), south: s => T3(100 + Math.sin(s.a) * 3, 26) };
  for (const s of SLOTS) s.street = streetOf(s);
  const D23 = 6.5;   // the ring's first stop (line 24 start)
  // L23 (act2 only): every column at ONE speed (no catching up / no overlap), close-packed (1.8 m), starting just up its street; the
  // kinds the narration names LEAD their column (couches / dentist east, benches main, high chairs south) so each insert finds them
  const LEAD = { east: ['couch', 'dentist', 'couch'], main: ['bench'], south: ['highchair', 'bench'], north: [] }, R23 = new Map(), BY = {};
  for (const s of SLOTS) (BY[s.street] ||= []).push(s);
  for (const k in BY) { const ld = LEAD[k].slice(), out = [];
    for (const kd of ld) { const j = BY[k].findIndex(s => s.kind === kd && !out.includes(s)); if (j >= 0) out.push(BY[k][j]); }
    for (const s of BY[k]) if (!out.includes(s)) out.push(s); BY[k] = out; out.forEach((s, r) => R23.set(s, r)); }
  const SPC = 1.8, V23 = 3.0;
  const ST23 = { main: (s, k) => T3(77 - SPC * k, Math.cos(s.a) * 1.6), east: (s, k) => T3(117 + SPC * k, Math.sign(Math.cos(s.a) || 1) * 2.4), north: (s, k) => T3(100 + Math.sin(s.a) * 1.6, -29 - SPC * k), south: (s, k) => T3(100 + Math.sin(s.a) * 1.6, 29 + SPC * k) };
  const pos23 = (s, t) => { const u0 = TM[23].start - 1.0, end = ringP(-1, s, [{ t: -1, d: D23 }]).p, a = ST23[s.street](s, R23.get(s)), m = MOUTH[s.street](s);
    const u1 = u0 + (a.distanceTo(m) + m.distanceTo(end)) / V23, cr = C.waddle(t, { path: [a, m, end], t0: u0, t1: u1 }); if (t > u1) cr.yaw = cface(cr.p, TRAP); return cr; };
  const ringIn = (t) => { for (const s of SLOTS) R(s.kind, 30 + s.i).pose({ ...pos23(s, t), t }); };
  // an insert lens on the lead `kinds` chair of `street` (solved once from word times: deterministic): side-on, low, 2.8-5 m off its path,
  // the spot with clearance from every chair (at ta / mid / tb) and a clear line of sight; a slow 0.5 m pull back along its path
  const segD = (q, a, b) => { const ab = b.clone().sub(a).setY(0), aq = q.clone().sub(a).setY(0); const u = clamp(aq.dot(ab) / ab.lengthSq()); return aq.sub(ab.multiplyScalar(u)).length(); };
  const INS = {};
  const ins23 = (street, kind, ta, tb) => { const key = street + kind; let K = INS[key]; if (!K || K.ta !== ta) { const tm = (ta + tb) / 2, s0 = BY[street].find(s => s.kind === kind) || BY[street][0];
      const c = pos23(s0, tm).p.clone(); let d = pos23(s0, tm + 0.4).p.clone().sub(pos23(s0, tm - 0.4).p).setY(0); if (d.length() < 0.05) d = TRAP.clone().sub(c).setY(0); d.normalize();
      const sd = v3(-d.z, 0, d.x), BC = MAP.BigChair; let best = null;
      for (const sg of [1, -1]) for (const dist of [2.8, 3.4, 4.2, 5.0]) for (const ah of [1.4, 2.6, -0.4]) { const P = c.clone().addScaledVector(sd, sg * dist).addScaledVector(d, ah); let md = 1e9, los = 1e9;
        for (const s of SLOTS) for (const tt of [ta, tm, tb]) { const q = pos23(s, tt).p; md = Math.min(md, Math.hypot(q.x - P.x, q.z - P.z)); if (s !== s0) los = Math.min(los, segD(q, P, pos23(s0, tt).p)); }
        md = Math.min(md, Math.hypot(BC.x - P.x, BC.z - P.z) - 5.5); const sc = (md > 1.7 && los > 1.1 ? 100 : 0) - 3 * dist + Math.min(md, 1.6 * los, 3); if (!best || sc > best.sc) best = { P, sc, dist }; }
      const P = best.P; P.y = gy(P.x, P.z) + 1.3 + 0.12 * (best.dist - 2.8); const Lk = c.clone().addScaledVector(d, -0.6); Lk.y = gy(Lk.x, Lk.z) + 0.5; K = INS[key] = { ta, P, L: Lk, d }; }
    return (t) => ({ P: K.P.clone().addScaledVector(K.d, -0.5 * eio((t - ta) / (tb - ta))), L: K.L.clone() }); };
  const RING_KEYS = () => [{ t: -1, d: D23 }, { t: W(24, 'scrape'), d: 3.4 }, { t: W(24, 'scrape', 1), d: 2.0 }, { t: W(24, 'closer'), d: 0.9 }, { t: W(24, 'touched') - 0.1, d: 0 }];
  // flips in 30: the hero stool on "Flip", a bench on "Flip" (2), a high chair on "Flip" (3), then everything else staggered to "limp"
  const BENCH30 = SLOTS.find(s => s.kind === 'bench' && s.street === 'north') || SLOTS.find(s => s.kind === 'bench'), HIGH30 = SLOTS.find(s => s.kind === 'highchair'), COUCH30 = SLOTS.find(s => s.kind === 'couch');
  const HANDF = [HERO, BENCH30, HIGH30, COUCH30];
  const flipTime = s => { if (s === HERO) return W(30, 'flip'); if (s === BENCH30) return W(30, 'flip', 1); if (s === HIGH30) return W(30, 'flip', 2); if (s === COUCH30) return W(30, 'every') + 0.1;
    const rest = SLOTS.filter(x => ![HERO, BENCH30, HIGH30, COUCH30].includes(x)), j = rest.indexOf(s); return lerp(W(30, 'stool') - 0.1, W(30, 'limp') - 0.2, j / Math.max(1, rest.length - 1)); };
  const ring = (t, o = {}) => { const keys = RING_KEYS();
    for (const s of SLOTS) { if (o.skip && o.skip(s)) continue; const r = ringP(t, s, keys); const tf = flipTime(s); let f = { flip: 0 };
      const hand = HANDF.includes(s);
      if (hand && s === o.held && t > tf - 0.55 && t < tf + 0.1) continue;   // in someone's hands right now: posed by the shot
      if (hand) { if (t >= tf + 0.1) f = { flip: 1, ...C.limp(t, tf + 0.1, s.kind) }; else if (t > tf - 0.55) f = C.flip(t, tf - 0.55, { dur: 0.65 }); }
      else if (t > tf) f = { ...C.flip(t, tf, { dur: 0.45 }), ...C.limp(t, tf + 0.45, s.kind) };
      R(s.kind, 30 + s.i).pose({ ...r, ...f, t }); } };
  // L23 every chair in town rolls in (night): "Every": high behind the Main Street column, the square filling, the Big Chair (eyes
  // open) beyond; then one low side-on insert per named kind as it waddles across the cobbles: "Couches" (east), "Benches" (Main
  // Street), "The dentist chair" (east, beside the Big Chair), "High chairs" (south)
  LN[23] = { look: 'fnight', stage: (t) => { SET.night19(1); ringIn(t); BIG.pose({ eyes: 1, t }); return {}; }, subs: [
    sp('every', 0, (A, t) => mv(T3(71, 5.0, 6.0), T3(90, 0.5, -0.6), T3(72, 4.6, 5.6), T3(91, 0.3, -0.4), TM[23].start, W(23, 'couches'))(t), { drift: DF }),   // hunt: higher (the lower half was asphalt + a bare sidewalk)   // behind the Main Street column, high: the square filling, the Big Chair
    sp('couch', 'couches', (A, t) => ins23('east', 'couch', W(23, 'couches'), W(23, 'benches'))(t), { drift: DS }),
    sp('bench', 'benches', (A, t) => ins23('main', 'bench', W(23, 'benches'), W(23, 'the'))(t), { drift: DS }),
    sp('dentist', 'the', (A, t) => ins23('east', 'dentist', W(23, 'the'), W(23, 'high'))(t), { drift: DS }),
    sp('high', 'high', (A, t) => ins23('south', 'highchair', W(23, 'high'), TM[24].start)(t), { drift: DS }),
  ] };
  // L24 SCRAPE (crash-in): the ring closes (r ~ 8 -> 5.5 -> 3.8 -> 2.6 -> 1.75) shove by shove on "SCRAPE", "SCRAPE", "Closer",
  // "touched"; "Until": the 2-shot, Daniel + Mia back to back, the ring of chair fronts all round, the Big Chair's eyes behind
  const kidsRing = (t, o = {}) => SET.backToBack('dan', 'mia', TRAP, 0.6, t, { fa: 'huge', fb: 'fright', ...o });
  LN[24] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); ring(t);
    if (tag === 'b2b') kidsRing(t); else { SET.miaLook({ hair: 'loose' }); kidsRing(t); } BIG.pose({ eyes: 1, t }); return {}; }, subs: [
    sp('ring', 0, (A, t) => mv(G(TRAP, -8.5, 9.0, 8.0), G(TRAP, 0.6, 0, 0.3), G(TRAP, -6.4, 6.8, 5.6), G(TRAP, 0.4, 0, 0.6), TM[24].start, W(24, 'until'))(t), { drift: DF, beats: [B.crashIn([24, 'scrape'], 0.7, { lead: 0.0, dur: 0.25 })] }),
    sp('b2b', 'until', (A, t) => ({ P: G(TRAP, -2.3, 2.7, 2.6), L: G(TRAP, 0, 0, 1.05) }), { drift: DD, beats: [B.push('touched', 0.88, 0.6)] }),
  ] };
  // L25 Mia's knees BUCKLE; Daniel right behind her holds her up by the shoulders, his own legs shaking (jelly); the Big Chair
  // looms behind with its eyes open (design still 3); a bench at the front of the ring slides an inch closer
  LN[25] = { look: 'fnight', stage: (t) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); const p = G(TRAP, -0.25, 0.55), ry = face(p, T3(97.6 - 2, 9.2));
    SET.buckleHold('dan', 'mia', p, ry, sm(W(25, 'mia\'s') - 0.1, W(25, 'buckled') + 0.25, t), t); ring(t); BIG.pose({ eyes: 1, t }); return {}; }, subs: [
    sp('buckle', 0, (A, t) => mv(G(TRAP, -2.4, 3.0, 2.8), G(TRAP, -0.1, 0.4, 1.35), G(TRAP, -2.1, 2.6, 2.65), G(TRAP, -0.1, 0.4, 1.35), TM[25].start, TM[26].start)(t), { drift: D0, beats: [B.push('shook', 0.9, 0.6)] }),   // over the ring, onto their faces
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl19.js / s18 act2)
  const LINES = [13, 25], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++)
    sub[i] = LN[i].subs.map(s => { if (s.cont) return { cont: true, tag: s.tag, beats: s.beats || [] }; const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, li = i, spec = ln.subs.find(q => q.tag === tag && !q.cont), SB = spec && sub[i].find(q => q.tag === spec.tag);
      // the gap before a line's first word: staged + lensed by the act2 line that owns the tag
      if (!spec) { for (let j = i - 1; j >= LINES[0]; j--) { const q = LN[j].subs.find(x => x.tag === tag && !x.cont); if (q) { own = LN[j]; li = j; spec = q; SB = sub[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs.find(q => !q.cont) || ln.subs[0]; SB = sub[i].find(q => q.tag === spec.tag); }
      const t = E.CUR.T ?? E.T;
      pre(t, li);
      const A = own.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      { const gp = gy(P.x, P.z); if (gp !== null && gp !== undefined && P.y < gp + 0.3) P.y = gp + 0.3; }
      const lk = own.lookOf ? own.lookOf(spec.tag) : own.look;
      look(lk, L);
      if (lk === 'fnight' && SET.night19) SET.night19(1);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      { const Cm = E.camera.position, g2 = gy(Cm.x, Cm.z); if (g2 !== null && g2 !== undefined && Cm.y < g2 + 0.3) { Cm.y = g2 + 0.3; E.camera.updateMatrixWorld(true); } }
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','));
    };
  }
  return { lines: LINES, shots, sub };
}
