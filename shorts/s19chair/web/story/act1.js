// s19 "Never Sit Down" - ACT 1 (lines 0-12 = docs/shotlist.md S01-S25): the hook (the tired man mid-sit on the red armchair, the
// lid teasing open, GULP, one sneaker), Main Street (the bench creeping at the jogger, the bags man), the Big Chair climb + BURP,
// "So we stand." (the bus, the one-leg class photo), Dad asleep standing at dinner face in the potatoes, Daniel + Mia (the kitchen
// stool flip, "They look sad", MIA PUT IT BACK + Mom flips it back), the bakery (the yawn, SCRAPE, the catch, GULP on the ribbon,
// the offended flip, the baker's PUT IT BACK), the school hallway (jelly legs, three chairs, the three flipped ones dead still).
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 12], shots: { i: fn }, sub: { i: [sub-shots] } })
// Self-contained (docs/ACT_NOTES.md "SHARED INIT"): the world (world19) is built by sets.js; the chair rig is SET.chairs19 ||
// chairs19(E, {}) (idempotent); helpers ported from web/test/sl19.js (the runnable shot list).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start from build/timing.json, never seconds: the
// user's voice will replace the Piper placeholder and these keys re-time with it. Lenses are re-solved every frame from the staged
// anchors and written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins, pushes) and the drift ride on top.
import { chairs19 } from './m19/chairs19.js';
import { home } from './sets.js';
export default function act1(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  E.CAM.cutOffset = 0.03;
  const C = SET.chairs19 || chairs19(E, {}), BIG = C.big, gy = C.ground || SET.gy;
  const MAP = SET.MAP, tw = SET.tw;
  // ------------------------------------------------------------------------------------------------ looks (guarded: act1 owns fflash)
  const mkLook = (name, base, o) => { if (E.LOOKS[name]) return; const L = E.LOOKS[name] = { ...E.LOOKS[base], ...o }; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); };
  mkLook('fflash', 'froom', { exp: 1.55, bri: 1.12, sat: 0.85 });   // 4: the class-photo flash frame (in-world flash: the room blown out)
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
  const WE = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.e ?? x.s + 0.3; throw new Error(`act1: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const UP = v3(0, 1, 0);
  const G = (p, dx = 0, dz = 0, dy = 0) => { const q = p.clone().add(v3(dx, 0, dz)); q.y = gy(q.x, q.z) + dy; return q; };
  const T3 = (x, z, dy = 0) => G(tw(x, 0, z), 0, 0, dy);                                   // a town point on the ground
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
  // an eased move between two lenses over [ta, tb] (word times)
  const mv = (P0, L0, P1, L1, ta, tb) => (t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.log("ACT1", k, ...a); };
  // chairs: cached rig instances (hidden every frame unless posed: chairs19 home()s them)
  const MK = {}; const R = (kind, n = 0) => (MK[kind + n] ||= C.make(kind, { name: `A1${kind}${n}` }));
  const chair = (kind, n, p, yaw, o = {}) => { const r = R(kind, n); if (!r) return null; const q = p.clone(); q.y = o.y ?? gy(q.x, q.z); return r.pose({ p: q, yaw, t: o.t || 0, ...o, p: q }); };
  const topOf = (kind, n) => { const r = R(kind, n); r.G.updateMatrixWorld(true); return new THREE.Box3().setFromObject(r.G).max.y; };
  // a chair CREEPING (the SCRAPE: shove - pause - shove, front turning toward `at`) from a to b over [t0, t1]
  const creep = (kind, n, a, b, t0, t1, at, t, o = {}) => { const cr = C.creep(t, { path: [a, b], t0, t1, at, ...o }); return chair(kind, n, cr.p, cr.yaw, { ...cr, ...o.pose, t, y: o.y }); };
  // ------------------------------------------------------------------------------------------------ every frame: props to defaults
  const NODE = (ob, n) => ob && ob.getObjectByName(n);
  const plank = NODE(SET.stage19, 'Squeak'), plankY = plank ? plank.position.y : 0;
  const pre = (t, i) => {
    if (SET.bakeryStools19) for (const s of SET.bakeryStools19) s.visible = false;      // the stools are rig instances in every shot
    if (SET.swing19) SET.swing19.visible = false;                                         // the porch swing too
    if (SET.night19) SET.night19(0); if (SET.night19in) SET.night19in(0);
    if (SET.classFront19) SET.classFront19(1); if (SET.potato19) SET.potato19(0);
    if (SET.toilet19) SET.toilet19({ lid: 0, seat: 0, t, chatter: 0 });
    if (SET.sign19) SET.sign19.traverse(n => { if (n.name === 'SignResting') n.visible = i >= 35; if (n.name === 'SignHungry') n.visible = i < 35; });
    if (plank) plank.position.y = plankY;
  };
  const TRAP = G(MAP.Trap);
  const LV = SET.lv19, K = (x, y, z) => MAP.Kitchen19.clone().add(v3(x, y, z)), BK = (x, y, z) => MAP.Bakery19.clone().add(v3(x, y, z));
  const H = (x, y, z) => MAP.School19.clone().add(v3(x, y, z)), CL = (x, y, z) => MAP.Class19.clone().add(v3(x, y, z)), BA = (x, y, z) => MAP.Bath19.clone().add(v3(x, y, z));
  const U = (x, y, z) => MAP.Bus19.clone().add(v3(x, y, z));
  // the classroom's two front desk rows (z < 0.5 local), registered with sets.js home(ob, true): visible again every frame
  const DESKS = SET.a1Desks19c || (SET.a1Desks19c = (() => { const out = []; E.world.traverse(n => { if (out.includes(n) || !n.name || n.name !== 'StandingDesk') return;
    const p = n.getWorldPosition(v3()); const lz = p.z - MAP.Class19.z, lx = p.x - MAP.Class19.x; if (Math.abs(lx) < 4.2 && lz > -2.0 && lz < 1.9) out.push(n); });
    for (const d of out) home(d, true); return out; })());

  // ================================================================================================ ACT 1 (lines 0-12)
  // L0 THE HOOK, frame 0 MID-ACTION: the tired man in socks already MID-SIT over the red armchair on the rug, knees bent, the
  // cushion lid cracked ~30 deg open under him (the mouth); he sinks on "Because"; the lid can only tease while he is above it
  // (GULP rule); the frame his butt touches (W(1,'gulp') - 0.2) he is gone and the mouth gapes empty, the snap lands ON "GULP".
  // A kitchen stool creeps toward him across the floorboards behind (the SCRAPE).
  const L0A = MAP.LivArm19, LYA = MAP.LivArmYaw19 ?? 0, FWA = v3(Math.sin(LYA), 0, Math.cos(LYA)), RTA = v3(Math.cos(LYA), 0, -Math.sin(LYA));
  const tGulp1 = () => W(1, 'gulp'), tTouch1 = () => W(1, 'gulp') - 0.2;
  const armchairHook = t => { const g = C.gulp(t, tGulp1(), { touch: tTouch1(), tease: 0.1 });
    const tease = t < tTouch1() ? lerp(0.85, 0.4, sm(W(0, 'because'), tTouch1() - 0.15, t)) * (1 + 0.06 * Math.sin(2 * PI * 3 * t)) : g.lid;
    const cr = t > tGulp1() + 0.6 ? C.creep(t, { path: [L0A.clone(), G(L0A, 0, 0).lerp(MAP.LivDoor19, 0.22)], t0: W(1, 'shoe') - 0.2, t1: W(1, 'shoe') + 3.0, at: MAP.LivDoor19 }) : null;
    const o = chair('armchair', 0, cr ? cr.p : L0A, cr ? cr.yaw : LYA, { ...(cr || {}), lid: tease, squash: g.squash, hop: (cr ? cr.hop : 0) + g.hop, t });
    return { o, g }; };
  const shoe1 = C.shoe('sneaker');
  // (hunt1 r2) the ONE SHOE left must be HIS shoe: the GLB sneaker is pink, the sitter (v7) wears yellow sneakers -> own tinted copy of
  // the pink upper (materials cloned: act2 / act3 shoes keep theirs)
  shoe1.ob.traverse(n => { if (!n.isMesh) return; const ms = Array.isArray(n.material) ? n.material : [n.material];
    const out = ms.map(m => { const c = m && m.color; if (!c || !(c.r > 0.55 && c.g < 0.8 * c.r && c.b < 0.9 * c.r)) return m; const q = m.clone(); q.color.setRGB(0.95, 0.76, 0.22); return q; });
    n.material = Array.isArray(n.material) ? out : out[0]; });
  // (hunt1) the cold-open sitter: v7 (short orange hair, cardigan, eyes shut: his dozing face reads in profile; NO glasses, NO cap).
  // tman (round glasses + a blue top) read as Daniel; v18's cap brim + long curls hid his face from every angle (hunt1 r2)
  const HOOKER = CH.v7 ? 'v7' : CH.v18 ? 'v18' : 'tman';
  LN[0] = { look: 'froom', stage: (t) => {
    const { o, g } = armchairHook(t);
    if (!g.gone) { const k = lerp(0.55, 0.86, sm(0, W(0, 'chair', 1), t)) + 0.14 * sm(W(0, 'chair', 1) - 0.2, tTouch1(), t); SET.midSit(HOOKER, o.seat.clone().add(v3(0, 0.04, 0)), LYA + PI, k, t, { face: t > W(0, 'because') ? 'yawn' : 'doze', fwd: 0.8 * (1 - Math.min(1, k)) }); }   // (hunt1 r2) fwd: a gap between his butt and the open lid (the jaw reads behind him); 0 at the touch
    creep('stool', 1, LV(2.3, 0, 2.9), LV(1.0, 0, 2.2), -1, W(0, 'eats') + 0.8, L0A, t);   // (hunt1) in the hook's background
    return { o }; }, subs: [
    // (hunt1) the hook from the chair's LEFT side: the lid (opened ~60 deg at frame 0) stands up behind his butt like a jaw
    sp('hook', 0, (A, t) => mv(L0A.clone().addScaledVector(RTA, -3.5).addScaledVector(FWA, 1.4).add(v3(0, 1.9, 0)), L0A.clone().addScaledVector(FWA, 0.5).add(v3(0, 0.9, 0)),
      L0A.clone().addScaledVector(RTA, -3.2).addScaledVector(FWA, 1.5).add(v3(0, 1.85, 0)), L0A.clone().addScaledVector(FWA, 0.45).add(v3(0, 0.95, 0)), 0, W(0, 'because'))(t), { drift: DD }),   // (hunt1 r2) a touch in front of the side: his face + the lid behind him
    sp('sink', 'because', (A, t) => mv(L0A.clone().addScaledVector(RTA, -3.4).addScaledVector(FWA, 2.6).add(v3(0, 1.45, 0)), L0A.clone().addScaledVector(FWA, 0.15).add(v3(0, 0.95, 0)),
      L0A.clone().addScaledVector(RTA, -3.3).addScaledVector(FWA, 2.5).add(v3(0, 1.45, 0)), L0A.clone().addScaledVector(FWA, 0.15).add(v3(0, 1.05, 0)), W(0, 'because'), tTouch1())(t),
      { drift: DD, beats: [B.push('eats', 0.9, 0.6)] }),
  ] };
  // L1 GULP (crash-in, the array form: first word of the line): the lid SNAPS, the chair squashes, the man is gone; "All": low on
  // the floor: ONE SNEAKER pops out of the seam, arcs, rolls to rest on the rug; behind it the full armchair shoves toward the door
  LN[1] = { look: 'froom', stage: (t) => { const { o } = armchairHook(t);
    const from = G(L0A).addScaledVector(FWA, 0.62); from.y += 0.42; const to = G(L0A).addScaledVector(FWA, 1.25).add(v3(0.35, 0, 0)); to.y = gy(to.x, to.z);
    shoe1.pose(C.drop(t, tGulp1() + 0.1, { from, to, yaw: LYA + 0.9 })); return { o, to }; }, subs: [
    sp('gulp', 0, (A) => ({ P: L0A.clone().add(v3(3.0, 1.4, 3.0)), L: L0A.clone().add(v3(0, 0.62, 0.3)) }), { drift: DD, beats: [B.crashIn([1, 'gulp'], 0.62, { lead: -0.03, dur: 0.22 })] }),
    sp('shoe', 'all', (A, t) => { const s = G(L0A).addScaledVector(FWA, 1.25).add(v3(0.35, 0, 0)); return mv(s.clone().add(v3(1.5, 0.95, 1.7)), s.clone().add(v3(-0.5, 0.35, -0.7)), s.clone().add(v3(1.3, 0.85, 1.5)), s.clone().add(v3(-0.6, 0.4, -0.8)), W(1, 'all'), TM[2].start)(t); }, { drift: DD }),
  ] };
  // L2 Main Street montage (fday). "Every": a park bench shoves along the north walk at a jogger who has stopped, hands on knees,
  // panting (shaking knees); "They": the old man with two heavy bags shuffles along the south walk by the bakery; a red cafe stool
  // slides out from the bakery path behind him and a bench inches after him; a cashier yawns in the bakery doorway
  LN[2] = { look: 'fday', stage: (t, tag) => {
    if (tag === 'bags') { const p = T3(46.0 + 0.25 * (t - W(2, 'they')), 7.2); const r = SET.carryBags('gpa', p, -PI / 2 + 0.12, t, { face: 'tired', shake: 0.45 }); if (r && r.place) r.place();
      creep('stool', 2, T3(48.6, 9.6), T3(47.4, 7.9), W(2, 'they') - 0.3, W(2, 'tired') + 0.6, p, t);
      creep('bench', 1, T3(40.6, 6.2), T3(42.6, 6.4), W(2, 'they') - 0.6, W(2, 'tired') + 0.6, p, t);
      SET.yawn('v5', T3(49.6, 8.4), face(T3(49.6, 8.4), T3(45, 3)), 0.6 + 0.4 * sm(W(2, 'they'), W(2, 'toward'), t), t); return { p }; }
    const p = T3(6.0, -5.9); SET.jelly('jog', p, face(p, T3(9, -2)), t, { k: 0.8, face: 'pant' });
    creep('bench', 0, T3(1.2, -5.5), T3(3.7, -5.6), W(2, 'every') - 0.5, W(2, 'they'), p, t); return { p }; }, subs: [
    sp('jog', 'every', (A, t) => mv(T3(9.4, -2.6, 1.75), T3(4.6, -6.8, 0.95), T3(9.0, -2.9, 1.7), T3(4.2, -6.9, 0.95), W(2, 'every'), W(2, 'they'))(t), { drift: DS }),
    sp('bags', 'they', (A, t) => mv(T3(49.8, 4.9, 1.8), T3(46.2, 7.4, 1.1), T3(49.4, 5.1, 1.75), T3(46.4, 7.4, 1.1), W(2, 'they'), TM[3].start)(t), { drift: DS }),
  ] };
  // L3 THE SQUARE by day: the full red armchair is already halfway up the Big Chair (on its front foot -> the arm), shuffles back,
  // turns, TIPS its mouth into the giant cushion (the Big Chair's lid gapes), rights itself, the lid snaps; "It": the BURP (lid pop,
  // a lump runs under the cushion), the sign in the foreground; the armchair climbing back down
  const climb3 = () => { const t1 = W(3, 'then'), tb = W(3, 'burps'), k = (tb - 0.3 - t1) / (3.79 - 1.0); return { t0: t1 - 1.0 * k, k }; };
  const bigClimb = (t, kind, n, cl, o = {}) => { const c = C.climb(t, { big: BIG, t0: cl.t0, side: o.side ?? 1, k: cl.k }); chair(kind, n, c.p, c.yaw, { pitch: c.pitch, lid: c.lid, t, y: c.p.y, hang: 0 }); return c; };
  LN[3] = { look: 'fday', stage: (t) => { const c = bigClimb(t, 'armchair', 3, climb3()); const bu = BIG.burp(t, W(3, 'burps'));
    BIG.pose({ lid: Math.max(c.bigLid, bu.lid), lump: bu.lump, t }); return {}; }, subs: [
    // (hunt1) from the north-west, low, past the sign: the small red armchair on the Big Chair's arm reads against the sky (it read
    // red-on-red from the front)
    // (hunt1 r2) further out, side on: the whole Big Chair + the small armchair up on its seat tipping in, against the sky (the r1 lens
    // was under the Big Chair: the climb was a red shape at the top edge)
    sp('climb', 'then', (A, t) => mv(T3(109.6, 13.6, 2.6), T3(106.0, 1.5, 4.4), T3(109.2, 12.9, 2.6), T3(106.0, 1.5, 4.4), W(3, 'then'), W(3, 'it'))(t), { drift: DF }),
    sp('burp', 'it', (A, t) => mv(T3(97.4, 5.6, 1.6), T3(106.0, 0.2, 3.6), T3(97.8, 5.3, 1.55), T3(106.0, 0.2, 3.9), W(3, 'it'), TM[4].start)(t), { drift: DF, beats: [B.push('burps', 0.85, 0.7)] }),
  ] };
  // L4 "So we stand.": THE BUS, the driver drives STANDING at the wheel, kids standing in the aisle holding the straps, the seats
  // CHAINED to the floor (one rattles against its chain); "Our": the standing-desk classroom, the class photo from the
  // photographer: EVERYONE ON ONE LEG, arms out, D in the middle, Mia in front; the flash on "leg"; a school chair creeps past the door
  LN[4] = { look: 'froom', lookOf: () => 'froom'   /* (hunt1) the derived fflash look rendered the room DARKER (luma 148 -> 125: a derived look loses the
    room's interior lights), so the photo flash is plain froom */, stage: (t, tag) => {
    if (tag === 'bus') { if (SET.bus19) SET.bus19({ t }); if (MAP.BusDriver19 && MAP.BusWheel19) SET.standDrive('drv', MAP.BusDriver19, 0, MAP.BusWheel19, t);
      const A3 = MAP.BusAisle19; SET.miaLook({ hair: 'ribbon' });
      const BC = U(0.75, 1.9, 1.6); st('dan', G(A3[0], 0.12, 0), face(A3[0], BC) - 0.2, t, 'tired', { waveL: 0 }); st('mia', A3[1], face(A3[1], BC), t + 0.4, 'normal');   // (hunt1) square to the aisle (her arm was in the seat) st('v30', A3[3], 0.1, t + 0.8, 'tired');
      chair('bus', 0, G(A3[2], 0.9, 0.3), -PI / 2, { chains: true, rock: 0.04 * Math.sin(t * 17), t }); return {}; }
    // (act1) the class = kid-sized extras only (sl19 had adults in the photo), two rows; the two front desk rows are lifted out of the
    // photo (hidden for this sub-shot only; home()d, so every other frame shows them) so the lens behind row 3 sees every leg
    for (const d of DESKS) d.visible = false;
    const L = CL(0, 0, -1.9); const row = [['v28', -2.25, 0], ['dan', -0.75, 0], ['mia', 0.75, 0.6], ['v31', 2.25, 0]];
    SET.miaLook({ hair: 'ribbon' }); for (const [id, x, z] of row) if (CH[id]) SET.oneLeg(id, G(L, x, z), PI, t, { wob: 0.5, face: id === 'dan' ? 'brave' : 'happy' });
    creep('school', 0, G(MAP.ClassDoorOut19, 0, -0.9), G(MAP.ClassDoorOut19, 0, 0.6), TM[4].start, TM[5].start, MAP.ClassDoorIn19, t);
    creep('school', 1, CL(3.7, 0, 0.9), CL(3.3, 0, -0.5), TM[4].start - 0.5, TM[5].start, CL(1.4, 0, -1.0), t);
    return {}; }, subs: [
    // (hunt1) aimed past the kids at the driver STANDING at the wheel (he was hidden behind Daniel)
    // (hunt1 r2) 2 m behind Mia (the kids were 5 % of the frame): Mia, Daniel and the driver standing at the wheel, the chained seats
    sp('bus', 0, (A, t) => mv(U(0.3, 2.05, 1.9), U(-0.4, 1.25, -3.5), U(0.25, 2.0, 1.6), U(-0.4, 1.25, -3.5), TM[4].start, W(4, 'our'))(t), { drift: DT }),
    sp('photo', 'our', (A, t) => mv(CL(0.35, 1.95, 2.1), CL(0.0, 1.0, -1.6), CL(0.2, 1.9, 1.9), CL(0, 1.0, -1.6), W(4, 'our'), W(4, 'everyone'))(t), { drift: DT }),
    sp('flash', 'everyone', (A, t) => ({ P: CL(0.15, 1.9, 1.85), L: CL(0, 1.0, -1.6) }), { drift: 0, beats: [B.push('leg', 0.9, 0.5)] }),
  ] };
  // L5 dinner, all STANDING at the tall table: Dad asleep standing, swaying, his face lands in the mashed potatoes on "Face"
  // (SPLAT, crash-in), Grandma asleep on her broom by the fridge, a kitchen stool turning toward Dad behind him
  LN[5] = { look: 'froom', stage: (t) => { SET.dad19({ hat: false }); SET.miaLook({ hair: 'ribbon' });
    const tf = W(5, 'face'), k = sm(tf - 0.3, tf + 0.02, t), plate = MAP.KDadPlate19.clone().add(v3(0, 0.08, 0));
    SET.asleepStand('dad', MAP.KDad19, 0, k, t, { plate }); if (SET.potato19) SET.potato19(t > tf ? 1 : 0);
    SET.broomSleep('gma', MAP.KGma19, face(MAP.KGma19, K(3, 0, 4)), t);
    for (const [id, f] of [['dan', 'huge'], ['mom', 'gasp'], ['mia', 'wow']]) { const p = id === 'mia' ? K(2.3, 0, -0.5) : MAP['K' + id[0].toUpperCase() + id.slice(1) + '19']; if (p) st(id, p, face(p, MAP.KTable19.clone().setY(p.y)), t, t > tf ? f : 'normal'); }
    creep('kitchen', 0, MAP.KStoolA19.clone(), MAP.KStoolA19.clone().lerp(MAP.KDad19, 0.25), TM[5].start - 0.5, TM[6].start, MAP.KDad19, t);
    return {}; }, subs: [
    // (hunt1 r2) high behind his left shoulder: Dad STANDING at the table, boots on the floor, his head drops into the potatoes, Mom
    // gasping across the table, the creeping stool in the foreground. Every lens that sees his face looks south through the kitchen's
    // open side (the painted backdrop); the r1 lens was straight down on the top of his head (the standing did not read)
    sp('dinner', 0, (A, t) => { const D = MAP.KDad19;
      return mv(D.clone().add(v3(-2.8, 3.0, 0.5)), D.clone().add(v3(0.6, 0.85, -1.0)), D.clone().add(v3(-2.6, 2.9, 0.3)), D.clone().add(v3(0.5, 0.8, -0.9)), TM[5].start, W(5, 'face'))(t); },
      { drift: D0, beats: [B.crashIn('face', 0.78, { lead: 0.05, dur: 0.25 })] }),
  ] };
  // L6 the kitchen: Daniel (glasses, blue hoodie) waves at the lens on "I'm"; "And": the lens pans right to Mia (red ribbon), who
  // grabs a kitchen stool two-handed and spins it UPSIDE DOWN on "flips"; PLANT 1: it goes LIMP (legs still, lid sagging); nobody looks
  const SPK = () => MAP.KStoolB19, SYK = () => cface(MAP.KStoolB19, MAP.KDan19) + 0.4;
  const flip6 = () => ({ a: W(6, 'flips') - 0.35, b: W(6, 'down') + 0.05 });
  const kStool = (t, o = {}) => { const sp_ = G(SPK()), sy = SYK(), f6 = flip6();
    if (o.back !== undefined) { const fl = C.flip(t, -10, { back: o.back }); return chair('kitchen', 1, sp_, sy, { flip: fl.flip, shiver: fl.shiver, lift: fl.lift, t }); }
    if (t < f6.a) return chair('kitchen', 1, sp_, sy, { t });
    if (t < f6.b) { const seat = R('kitchen', 1).seatW({ p: sp_, yaw: sy }); const mp = G(sp_, 0, 0.8), f = SET.flipSpin('mia', seat, face(mp, sp_), sm(f6.a, f6.b, t), t); chair('kitchen', 1, sp_, sy, { about: { pivot: f.pivot, axis: f.axis, angle: f.angle }, t }); return null; }
    return chair('kitchen', 1, sp_, sy, { flip: 1, lid: 0, squash: t < f6.b + 0.35 ? 0.12 * Math.sin(PI * (t - f6.b) / 0.35) : 0, t }); };
  LN[6] = { look: 'froom', stage: (t) => { SET.miaLook({ hair: 'ribbon' });
    const pd = G(SPK(), 1.55, -0.6); SET.waveBye('dan', pd, face(pd, G(SPK(), 4.0, 2.2)), t); SET.groundFeet('dan');
    kStool(t); const f6 = flip6(); if (t >= f6.b || t < f6.a) { const mp = G(SPK(), 0, 0.85); st('mia', mp, face(mp, SPK()) + (t > f6.b + 0.3 ? 0.5 : 0), t, t > f6.b ? 'happy' : 'grin'); }
    creep('stool', 3, K(-2.0, 0, -2.6), K(-1.4, 0, -1.9), TM[6].start, TM[7].start, pd, t);
    return { pd }; }, subs: [
    sp('wave', 0, (A, t) => { const s = SPK(); const a = { P: s.clone().add(v3(2.7, 1.75, 2.1)), L: s.clone().add(v3(1.3, 1.35, -0.6)) }, b = { P: s.clone().add(v3(2.6, 1.6, 2.0)), L: s.clone().add(v3(0.35, 0.9, 0.0)) }   /* (hunt1) the end lens sat ON the kitchen's east wall (x 336.4): pulled 0.6 m inside */;
      const k = eio((t - W(6, 'and') + 0.1) / 0.55); return { P: a.P.lerp(b.P, k), L: a.L.lerp(b.L, k) }; }, { drift: D0 }),
  ] };
  // L7 "They look sad": Mia crouches and pats the upside-down stool's leg, pouting (low angle); "MIA": Mom in the hall door, Dad and
  // Daniel shout it together (crash-in on "put"); THEN Mom flips it back upright on "back" and it SHIVERS awake
  const tBack7 = () => W(7, 'back') + 0.15;
  LN[7] = { look: 'froom', stage: (t, tag) => { SET.miaLook({ hair: 'ribbon' });
    kStool(t, { back: tBack7() });
    const mp = tag === 'sad' ? G(SPK(), -0.95, 0.5) : G(SPK(), 0.15, 0.8); st('mia', mp, tag === 'sad' ? face(mp, G(SPK(), 0.9, 3.4)) : face(mp, SPK()), t, tag === 'sad' ? 'lip' : 'offended');   // (hunt1) 'sad': beside the stool, her face to the lens if (tag === 'sad') SET.reachTo('mia', 'ArmR', G(SPK(), 0, 0.15, 0.55));
    const pm = tag === 'sad' ? G(SPK(), -2.6, 1.0) : G(SPK(), -0.95, -0.55); if (t < tBack7() - 0.1) SET.shout('mom', pm, face(pm, mp), t); else { st('mom', pm, face(pm, SPK()), t, 'scream'); SET.reachTo('mom', 'ArmR', G(SPK(), 0, 0, 0.55)); }
    if (tag === 'shout') { const pd = G(SPK(), 0.3, -1.05); SET.shout('dan', pd, face(pd, mp) + 0.6, t + 0.3); SET.dad19({ hat: false }); const pdd = G(SPK(), -0.8, -2.3); SET.shout('dad', pdd, face(pdd, mp), t + 0.6); }   // (hunt1) spread: Dad's arms were through Daniel; Daniel turned 3/4 to the lens (in profile his glasses vanish)
    creep('stool', 3, K(-1.4, 0, -1.9), K(-0.9, 0, -1.3), TM[7].start, TM[8].start, mp, t);
    return { mp }; }, subs: [
    // (hunt1) from the open (+Z) side looking in: Mia beside the upside-down stool, facing the lens, patting it; the old lens looked +Z
    // through the kitchen's open side (the backdrop sky filled the frame) with the stool legs across her body
    sp('sad', 0, (A, t) => { const s = SPK(); return mv(s.clone().add(v3(0.75, 1.3, 3.3)), s.clone().add(v3(-0.25, 0.78, 0.2)), s.clone().add(v3(0.65, 1.25, 3.0)), s.clone().add(v3(-0.25, 0.78, 0.2)), TM[7].start, W(7, 'mia'))(t); }, { drift: DD }),
    sp('shout', 'mia', (A, t) => { const s = SPK(); return { P: s.clone().add(v3(4.2, 2.1, 2.0)), L: s.clone().add(v3(-0.3, 1.1, -0.6)) }; },   // (hunt1 r2) Mia (her back + ribbon) in the frame, not cut by the left edge
      { drift: D0, beats: [B.crashIn('put', 0.88, { lead: -0.03, dur: 0.22 }), B.push('back', 0.94, 0.5)] }),
  ] };
  // L8 THE BAKERY (act1 restage: sl19 had Mia facing the counter = her back in every lens): Mia stands in front of the display counter
  // turned OUT to the shop (facing +Z, the shop window side, where the lens is), Daniel beside her (east), the baker behind the glass
  // counter; she yawns hugely on "yawned"; "SCRAPE" (crash-in): the MINT hero stool slides out from the counter's west end and stops
  // right behind her knees (between her and the counter); her knees bend on "knees". The red stool creeps along the counter front.
  const RYM = PI, MB = () => BK(-1.0, 0, -0.3), HSEAT = () => G(MB(), 0, -0.47);
  const tSlide8 = () => W(8, 'scrape') - 0.05;
  const heroStool8 = (t) => { const s = C.slide(t, { from: BK(-3.1, 0, -1.2), to: HSEAT(), t0: tSlide8(), dur: 0.5, at: MB() }); return chair('hero', 0, s.p, s.yaw, { ...s, t }); };
  const redStool = (t) => creep('stool', 4, BK(2.2, 0, -1.15), BK(0.9, 0, -1.05), TM[8].start, TM[11].start - 0.5, MB(), t, { step: 0.5 });
  const baker = (t, f = 'normal') => st('baker', BK(-0.5, 0, -2.9), PI + 0.15, t, f);
  LN[8] = { look: 'froom', stage: (t, tag) => { SET.miaLook({ hair: 'ribbon' }); const m = G(MB());
    if (t < W(8, 'a') - 0.1) SET.yawn('mia', m, RYM, sm(W(8, 'yawned') - 0.25, W(8, 'yawned') + 0.2, t) * (1 - sm(W(8, 'scrape'), W(8, 'scrape') + 0.4, t)), t, { face: 'doze' });
    else SET.midSit('mia', HSEAT().setY(R('hero', 0).seatW({ p: HSEAT(), yaw: cface(HSEAT(), m) }).y), RYM, 0.28 * sm(W(8, 'knees') - 0.3, W(8, 'knees') + 0.1, t), t, { face: 'scared' });
    const pd = G(m, 1.25, -0.1); st('dan', pd, face(pd, G(m, 0.2, 3.0)), t, t > W(8, 'scrape') ? 'huge' : 'normal'); baker(t, 'happy');
    heroStool8(t); redStool(t);
    return { m }; }, subs: [
    sp('yawn', 'at', (A, t) => mv(BK(-0.4, 2.0, 3.5), BK(-0.6, 1.1, -0.6), BK(-0.6, 1.9, 3.1), BK(-0.6, 1.05, -0.6), TM[8].start, W(8, 'scrape'))(t), { drift: D0 }),
    sp('scrape', 'scrape', (A, t) => mv(BK(-4.4, 1.5, 0.9), BK(-1.2, 0.85, -0.6), BK(-4.2, 1.45, 0.85), BK(-1.1, 0.85, -0.6), W(8, 'scrape'), TM[9].start)(t),   // (hunt1) from the west, side on: the mint stool slides in behind her knees (it was hidden behind her)
      { drift: DD, beats: [B.crashIn([8, 'scrape'], 0.65, { lead: -0.02, dur: 0.22 })] }),
  ] };
  // L9 THE CATCH: Daniel in front of her grabs Mia by both hands one inch above the cushion; he heaves her up a hand's width as the
  // lid gapes and SNAPS ON "GULP" (crash-in) on her trailing red ribbon; "It": the ribbon tail sticking out of the seam, Mia's hair
  // loose (cast19 swaps it on "gulp"), her hand on her head, Daniel beside her
  const tG9 = () => W(9, 'gulp');
  LN[9] = { look: 'froom', stage: (t, tag) => { const m = G(MB()); const seat = HSEAT(), sy = cface(seat, m);
    const g = C.gulp(t, tG9(), { touch: tG9() - 0.32, tease: 0.08 }); const o = chair('hero', 0, seat, sy, { lid: g.lid, squash: g.squash, hop: g.hop, t });
    const gap = 0.025 + 0.14 * sm(tG9() - 0.5, tG9() - 0.3, t);
    if (tag === 'ate') { const pm = G(m, 0.15, 0.35); st('mia', pm, face(pm, G(m, 1.4, 3.2)), t, 'tears'); SET.reachTo('mia', 'ArmR', head('mia').add(v3(0, 0.3, 0.05)));
      const pd = G(m, 1.35, -0.2); st('dan', pd, face(pd, G(m, 0.0, 2.2)), t, 'huge'); }   // (hunt1 r2) 3/4 to the lens (his back was to it)
    else SET.catchUnder('dan', 'mia', o.seat, RYM, sm(W(9, 'i') - 0.4, W(9, 'above'), t), t, { gap });
    if (t > tG9() - 0.02) { const P = o.lidEdge.clone().add(v3(0, -0.01, 0.02)); SET.bowProp(P, new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, sy, 0.3)), { s: 1 }); }
    baker(t, t > tG9() ? 'scream' : 'normal'); redStool(t);
    return { o }; }, subs: [
    // (hunt1 r2) from the west, a little high: the mint stool, the gap under her, the lid + the ribbon going in (the r1 lens from the east
    // put Daniel's back over the stool: the gulp did not read)
    sp('catch', 0, (A, t) => mv(BK(-4.1, 1.95, 0.5), BK(-0.95, 0.85, -0.45), BK(-3.85, 1.9, 0.4), BK(-0.95, 0.8, -0.5), TM[9].start, tG9())(t), { drift: DD, beats: [B.crashIn('gulp', 0.9, { lead: -0.02, dur: 0.2 })] }),
    sp('ate', 'it', (A, t) => mv(BK(-0.3, 1.7, 3.3), BK(-0.7, 0.95, -0.6), BK(-0.45, 1.6, 3.0), BK(-0.8, 0.9, -0.6), W(9, 'it'), TM[10].start)(t), { drift: DD }),
  ] };
  // L10 Mia, offended (loose hair), steps round to the stool's west side and FLIPS it; PLANT 2: it stops dead, mouth up; "offended": a
  // half-second insert: Daniel's eyes NARROW on the limp stool (no line); "MIA" (2nd): the baker, round the counter, shouts it
  // (crash-in) and flips it back upright on "back": it SHIVERS awake
  const flip10 = () => ({ a: W(10, 'flipped') - 0.3, b: W(10, 'offended') - 0.05 }), tBack10 = () => W(10, 'back') + 0.12;
  const MP10 = () => G(HSEAT(), -0.12, -0.7);
  const heroFlip10 = t => { const sp_ = HSEAT(), sy = cface(sp_, G(MB())), f = flip10();
    if (t < f.a) return chair('hero', 0, sp_, sy, { t });
    if (t < f.b) { const seat = R('hero', 0).seatW({ p: sp_, yaw: sy }), mp = MP10(), r = SET.flipSpin('mia', seat, face(mp, sp_), sm(f.a, f.b, t), t, { face: 'offended' });
      chair('hero', 0, sp_, sy, { about: { pivot: r.pivot, axis: r.axis, angle: r.angle }, t }); return 'held'; }
    const fl = C.flip(t, -10, { back: tBack10() }); return chair('hero', 0, sp_, sy, { flip: fl.flip, shiver: fl.shiver, lift: fl.lift, squash: t < f.b + 0.35 ? 0.12 * Math.sin(PI * (t - f.b) / 0.35) : 0, t }); };
  LN[10] = { look: 'froom', stage: (t, tag) => { SET.miaLook({ hair: 'loose' }); const r = heroFlip10(t), sp_ = HSEAT();
    const pm = G(sp_, -1.1, 0.35); if (r !== 'held') SET.foldArms('mia', pm, face(pm, G(sp_, 1.2, 3.2)), t, { face: 'offended' });
    const pd = tag === 'back' ? G(sp_, 1.4, 0.1) : G(sp_, 1.65, 0.45); st('dan', pd, face(pd, sp_), t, t > W(10, 'offended') - 0.1 ? 'narrow' : 'normal');
    const pb = G(sp_, 0.45, -0.72); if (tag === 'back' && t > tBack10() - 0.1) { st('baker', pb, face(pb, sp_), t, 'scream'); SET.reachTo('baker', 'ArmR', sp_.clone().add(v3(0, 0.6, 0))); }
    else if (tag === 'back') SET.shout('baker', pb, face(pb, pm), t); else baker(t, 'normal');
    redStool(t);
    return {}; }, subs: [
    sp('flip', 0, (A, t) => mv(BK(-3.6, 1.85, 2.8), BK(-0.75, 0.9, -0.75), BK(-3.4, 1.8, 2.6), BK(-0.8, 0.88, -0.8), TM[10].start, W(10, 'offended'))(t), { drift: D0 }),   // (hunt1 r2) wider: Daniel's head was cut by the right edge
    sp('narrow', 'offended', (A, t) => faceL('dan', 0.13, 25, 0.04), { drift: DD }),
    // (hunt1 r2) Daniel a step in (the 'back' tag only) + the lens back + a softer crash (0.62 -> 0.78): Daniel and Mia were cut by
    // the frame edges at the crash-in
    sp('back', 'mia#1', (A, t) => ({ P: BK(-0.1, 2.05, 3.95), L: BK(-0.8, 1.1, -0.8) }),   // (z 4.5 looked through the shop window glass: washed out)
      { drift: D0, beats: [B.crashIn('put', 0.78, { lead: -0.03, dur: 0.22 })] }),
  ] };
  // L11 THE HALLWAY: Daniel out of gym on JELLY LEGS toward the lens (knees knocking), the lens pulling back; "Three": three school
  // chairs slide out of the classroom door behind him, after him (SCRAPE SCRAPE)
  const dan11 = t => H(0.1, 0, lerp(-1.4, 2.4, clamp((t - TM[11].start) / (TM[12].start - TM[11].start))));
  const hall3 = (t, dz) => { const t0 = W(11, 'three') - 1.1; for   /* (hunt1) out of the door by 'three' (they were still behind the lockers) */ (const [k, x, z] of [[0, -1.9, 0.9], [1, 1.7, 0.2], [2, 0.6, -0.8]]) {
      const end = H(x, 0, -2.2 + z + dz); creep('school', 4 + k, H(2.5, 0, -6.6 + 0.55 * k), end, t0 + 0.12 * k, t0 + 2.0 + 0.12 * k, H(0.1, 0, 3), t, { step: 0.38 }); } };
  LN[11] = { look: 'froom', stage: (t) => { const p = dan11(t); SET.jelly('dan', p, PI, t, { dist: (t - TM[11].start) * 1.1 }); hall3(t, 0); return { p }; }, subs: [
    sp('jelly', 0, (A, t) => { const p = dan11(t); return { P: p.clone().add(v3(-1.2, 1.75, 3.4)), L: p.clone().add(v3(0.5, 0.85, -2.6)) }; }, { drift: DF, beats: [B.push('three', 0.85, 0.9)] }),   // (hunt1) lower + DF: D0's crane took the lens into the ceiling at the end
  ] };
  // L12 PLANT 3: Daniel walks backwards on jelly legs; every chair in the hall creeps after him (six now) EXCEPT the three
  // upside-down ones by the far classroom door, dead still (Mia flipped them that morning); "except": the lens pushes onto them;
  // "The" (2nd): Daniel points at them, shouting
  const dan12 = t => H(0.0, 0, lerp(2.4, 3.3, sm(TM[12].start, W(12, 'the', 1), t)));
  const hallFlipped = t => { MAP.HallFlip19.forEach((p, k) => chair('school', 10 + k, p, PI / 2 + 0.3 * (k - 1), { flip: 1, lid: 0, t })); };
  const hall6 = t => { const t0 = TM[12].start - 0.4; for (const [k, x, z] of [[0, -1.9, 0.9], [1, 1.7, 0.2], [2, 0.6, -0.8], [3, -1.0, 1.0], [4, 1.2, 0.4], [5, -0.2, -0.3]]) {
      const a = k < 3 ? H(x, 0, -2.2 + z) : H(x, 0, -4.0 + z), b = a.clone().add(v3(0, 0, 1.6)); creep('school', 4 + k, a, b, t0 + 0.1 * k, TM[13].start + 0.3, H(0, 0, 4), t, { step: 0.45 }); } };
  LN[12] = { look: 'froom', stage: (t, tag) => { const p = dan12(t); hallFlipped(t); hall6(t);
    if (tag === 'point') SET.point19('dan', p, PI * 0 + 0.35, H(2.75, 0.4, -4.9), t, { face: 'scream' }); else SET.jelly('dan', p, 0, t, { dist: (t - TM[12].start) * 0.7, back: true }); return { p }; }, subs: [
    sp('every', 0, (A, t) => { const a = { P: H(-2.4, 2.3, -4.8), L: H(0.3, 0.95, 2.6) }, b = { P: H(-1.1, 1.4, -6.0), L: H(2.6, 0.45, -5.3) }; const k = eio((t - W(12, 'except') + 0.1) / 0.9); return { P: a.P.lerp(b.P, k), L: a.L.lerp(b.L, k) }; }, { drift: DF }),
    // (hunt1) in front of him, clear of the creeping chairs' end spots (one ran into the old lens at H(-2.4, 1.8, 0.2)): his face +
    // glasses, the arm pointing back past the lens at the three flipped chairs (just seen in S24)
    sp('point', 'the#1', (A, t) => ({ P: H(-0.75, 1.6, 0.55), L: H(0.45, 1.1, 3.1) }), { drift: DF, beats: [B.push('move', 0.88, 0.6)] }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  const LINES = [0, 12], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    sub[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, li = i, spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      // a tag of an earlier act1 line (a continued segment): stage + lens it with the line that owns it
      if (!spec) { for (let j = i - 1; j >= LINES[0]; j--) { const q = LN[j].subs.find(x => x.tag === tag); if (q) { own = LN[j]; li = j; spec = q; SB = sub[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? E.T;
      pre(t, li);
      const A = own.stage(t, spec.tag) || {};
      let { P, L } = spec.lens(A, t);
      { const gp = gy(P.x, P.z); if (gp !== null && gp !== undefined && P.y < gp + 0.3) P.y = gp + 0.3; }
      look(own.lookOf ? own.lookOf(spec.tag) : own.look, L);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      // the drift orbits / cranes around L: never let it take the lens into the floor
      { const Cm = E.camera.position, g2 = gy(Cm.x, Cm.z); if (g2 !== null && g2 !== undefined && Cm.y < g2 + 0.3) { Cm.y = g2 + 0.3; E.camera.updateMatrixWorld(true); } }
      if (globalThis.CAMLOG) globalThis.CAMLOG.push([t.toFixed(2), i, spec.tag, E.camera.position.toArray().map(x => x.toFixed(2)).join(','), P.toArray().map(x => x.toFixed(2)).join(',')]);
    };
  }
  return { lines: LINES, shots, sub };
}
