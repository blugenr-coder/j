// s19 "Never Sit Down" - ACT 3 (lines 26-37 = docs/shotlist.md S50-S79): the Big Chair leans down wide open (Dad's waving hand
// inside, its button eye in Daniel's glasses), the bakery stool upright in the ring + the two memories (the limp kitchen stool, the
// still hallway chairs), a chair's mouth is its cushion (the sky bite), "Mia... flip it." (the 0.6 s stillness), the flip montage,
// the Big Chair too big to flip, the town grabs a leg each, THOOM (the film's one shake), the cough-up (trumpet, shoe, boot,
// mailbag, coins), sunrise: the band, the 1987 mailman, Dad in Mia's ribbon, "like a couch keeps coins", the whole town sits on the
// flat bottoms, the CHAIR FLIPPER badge + the twitch, the whisper, black.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [26, 37], shots: { i: fn }, sub: { i: [sub-shots] } }).
// SELF-CONTAINED (docs/ACT_NOTES.md): the helpers + the ring are ported from web/test/sl19.js (the runnable shot list); the world,
// the chair rigs and THE BIG CHAIR come from the shared idempotent builders (sets.js world19, SET.chairs19 || chairs19()). The
// act3 chair rig instances are named A3<kind><n>; act3 owns the end card (A3Black) and the coin rain (Coin19), both home()d.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds: the user's own recorded voice replaces the Piper placeholder and these keys re-time with it. Lenses are re-solved every
// frame from the staged anchors and written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins, pushes) and
// the drift ride on top.
import { chairs19 } from './m19/chairs19.js';
import { home } from './sets.js';
export default function act3(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  E.CAM.cutOffset = 0.03;
  const C = SET.chairs19 || chairs19(E, {}), BIG = C.big, gy = C.ground || SET.gy;
  const MAP = SET.MAP, tw = SET.tw;
  // ------------------------------------------------------------------------------------------------ looks
  const mkLook = (name, base, o) => { if (E.LOOKS[name]) return; const L = E.LOOKS[name] = { ...E.LOOKS[base], ...o }; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); };
  mkLook('fmem', 'froom', { sat: 0.35, con: 1.03, bri: 1.06 });     // 27: the memory inserts (kitchen, hallway), desaturated
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const WE = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.e ?? x.s + 0.3; throw new Error(`act3: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT3', k, ...a); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? 0).toFixed(3)}`).join(' ') : 'clear';
  // chairs: cached rig instances (hidden every frame unless posed: chairs19 home()s them)
  const MK = {}; const R = (kind, n = 0) => (MK[kind + n] ||= C.make(kind, { name: `A3${kind}${n}` }));
  const chair = (kind, n, p, yaw, o = {}) => { const r = R(kind, n); if (!r) return null; const q = p.clone(); q.y = o.y ?? gy(q.x, q.z); return r.pose({ p: q, yaw, t: o.t || 0, ...o, p: q }); };
  // hunt3: the limp lid of a FLIPPED kitchen / school chair opens downward = into the floor (-0.14 / -0.10 m): flipped = lid shut
  const limpF = () => ({});
  const topOf = (kind, n) => { const r = R(kind, n); r.G.updateMatrixWorld(true); return new THREE.Box3().setFromObject(r.G).max.y; };
  // a chair CREEPING (the SCRAPE: shove - pause - shove, front turning toward `at`) from a to b over [t0, t1]
  const creep = (kind, n, a, b, t0, t1, at, t, o = {}) => { const cr = C.creep(t, { path: [a, b], t0, t1, at, ...o }); return chair(kind, n, cr.p, cr.yaw, { ...cr, ...o.pose, t, y: o.y }); };
  // ------------------------------------------------------------------------------------------------ the black (end card: in-world)
  const BLACK = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x000000, depthTest: false, depthWrite: false, name: 'A3Black' }));
  BLACK.renderOrder = 10000; BLACK.frustumCulled = false; BLACK.visible = false; E.world.add(BLACK); home(BLACK, false);
  // ------------------------------------------------------------------------------------------------ coins (detailed three.js prop)
  const COINS = (() => { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(new THREE.Vector2(u < 0.85 ? 0.11 * u / 0.85 : 0.11 + 0.012 * Math.sin(PI * (u - 0.85) / 0.15), u < 0.85 ? 0.018 : 0.018 + 0.006 * (u - 0.85) / 0.15)); }
      const prof = [new THREE.Vector2(0, -0.012), new THREE.Vector2(0.104, -0.012), new THREE.Vector2(0.11, -0.008), new THREE.Vector2(0.112, 0.008), new THREE.Vector2(0.104, 0.012), new THREE.Vector2(0.09, 0.011), new THREE.Vector2(0.088, 0.009), new THREE.Vector2(0, 0.009)];
      const g = new THREE.LatheGeometry(prof, 28); const m = new THREE.MeshStandardMaterial({ color: 0xe0b44a, metalness: 0.85, roughness: 0.32, name: 'Coin19' });
      const im = new THREE.InstancedMesh(g, m, 90); im.castShadow = true; im.frustumCulled = false; im.visible = false; E.world.add(im); home(im, false); return im; })();
  const hsh = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  // the coin rain / pile: n coins from `from` arcing to a scatter round `c` (radius r), each from t0 + hash spread; after landing they lie flat
  const coinsAt = (t, t0, from, c, r, o = {}) => { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = v3(1, 1, 1); let n = 0;
    for (let i = 0; i < COINS.count; i++) { const ti = t0 + hsh(i, 1) * (o.spread ?? 0.9), a = hsh(i, 2) * 2 * PI, rr = r * Math.sqrt(hsh(i, 3));
      const to = v3(c.x + Math.cos(a) * rr, 0, c.z + Math.sin(a) * rr); to.y = gy(to.x, to.z) + 0.012;
      let p, ang;
      if (t < ti) { if (!o.pile) continue; p = to; ang = 0; }
      else { const u = clamp((t - ti) / 0.8); p = from.clone().lerp(to, u); p.y += 2.6 * Math.sin(PI * u) * (1 - u * 0.2); ang = u < 1 ? u * 9 + i : 0; }
      q.setFromEuler(new THREE.Euler(ang ? ang : 0.08 * (hsh(i, 4) - 0.5), hsh(i, 5) * 6, 0)); M.compose(p, q, s); COINS.setMatrixAt(n++, M); }
    COINS.count = COINS.count; COINS.instanceMatrix.needsUpdate = true; COINS.visible = n > 0; COINS.userData.n = n;
    for (let i = n; i < 90; i++) { M.compose(v3(0, -50, 0), q, s); COINS.setMatrixAt(i, M); } };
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
    BLACK.visible = false; COINS.visible = false; };
  const TRAP = G(MAP.Trap);
  const LV = SET.lv19, K = (x, y, z) => MAP.Kitchen19.clone().add(v3(x, y, z)), BK = (x, y, z) => MAP.Bakery19.clone().add(v3(x, y, z));
  const H = (x, y, z) => MAP.School19.clone().add(v3(x, y, z)), CL = (x, y, z) => MAP.Class19.clone().add(v3(x, y, z)), BA = (x, y, z) => MAP.Bath19.clone().add(v3(x, y, z));
  const U = (x, y, z) => MAP.Bus19.clone().add(v3(x, y, z));

  // the kitchen stool of L6 (PLANT 1), for the L27 memory insert (sl19 L6)
  const SPK = () => MAP.KStoolB19, SYK = () => cface(MAP.KStoolB19, MAP.KDan19) + 0.4;
  const flip6 = () => ({ a: W(6, 'flips') - 0.35, b: W(6, 'down') + 0.05 });
  const kStool = (t, o = {}) => { const sp_ = G(SPK()), sy = SYK(), f6 = flip6();
    if (o.back !== undefined) { const fl = C.flip(t, -10, { back: o.back }); return chair('kitchen', 1, sp_, sy, { flip: fl.flip, shiver: fl.shiver, lift: fl.lift, ...(t < o.back ? limpF() : {}), t }); }
    if (t < f6.a) return chair('kitchen', 1, sp_, sy, { t });
    if (t < f6.b) { const seat = R('kitchen', 1).seatW({ p: sp_, yaw: sy }); const mp = G(sp_, 0, 0.8), f = SET.flipSpin('mia', seat, face(mp, sp_), sm(f6.a, f6.b, t), t); chair('kitchen', 1, sp_, sy, { about: { pivot: f.pivot, axis: f.axis, angle: f.angle }, t }); return null; }
    return chair('kitchen', 1, sp_, sy, { flip: 1, ...limpF(), squash: t < f6.b + 0.35 ? 0.12 * Math.sin(PI * (t - f6.b) / 0.35) : 0, t }); };
  // the hallway of L12 (PLANT 3), for the L27 memory insert (sl19 L12)
  const hallFlipped = t => { MAP.HallFlip19.forEach((p, k) => chair('school', 10 + k, p, PI / 2 + 0.3 * (k - 1), { flip: 1, ...limpF(), t })); };
  const hall6 = t => { const t0 = TM[12].start - 0.4; for (const [k, x, z] of [[0, -0.8, 0.9], [1, 0.9, 0.2], [2, 0.05, -0.8], [3, -1.6, -2.4], [4, 1.5, -2.9], [5, -0.4, -4.2]]) {
      const a = k < 3 ? H(x, 0, -2.2 + z) : H(x, 0, -4.0 + z), b = a.clone().add(v3(0, 0, 1.6)); creep('school', 4 + k, a, b, t0 + 0.1 * k, TM[13].start + 0.3, H(0, 0, 4), t, { step: 0.45 }); } };
  // THE RING (23-31): every chair in town rolls in from its street and stops on a ring round the trap; ringSlots in angle order
  // a = 0 south (+Z), PI/2 east (+X, the Big Chair: clamped clear of its front), PI north, 3PI/2 west (Main Street)
  const RK = ['highchair', 'kitchen', 'highchair', 'kitchen', 'dentist', 'bus', 'bus', 'bench', 'school', 'bench', 'stool', 'couch', 'hero', 'couch', 'armchair', 'stool',
    'school', 'kitchen', 'highchair', 'bench', 'couch', 'school', 'stool', 'kitchen'];
  const SLOTS = C.ringSlots(RK, { rIn: 1.75, gap: 0.22, a0: -0.35 });
  // hunt3: slot 12 (outer ring, boxed in) was the hero: Mia could only reach it from inside a couch. Same slot positions (act2's RK),
  // only the kinds of slots 3 and 12 swap: the hero sits in the inner ring, in front of the Big Chair
  SLOTS.find(q => q.i === 3).kind = 'hero'; SLOTS.find(q => q.i === 12).kind = 'stool';
  const HERO = SLOTS.find(s => s.kind === 'hero');
  const streetOf = s => { const sx = Math.sin(s.a), cz = Math.cos(s.a); if (sx < -0.6) return 'main'; if (sx > 0.6) return 'east'; return cz < 0 ? 'north' : 'south'; };
  const ringP = (t, s, keys) => { const r = C.ringPose(t, s, { center: TRAP, keys }); const xmax = 104.6 - 1.0; if (r.p.x > tw(xmax, 0, 0).x) { const dx = r.p.x - tw(xmax, 0, 0).x; r.p.x -= dx; r.p.z += Math.sign(Math.cos(s.a) || 1) * dx * 0.6; r.p.y = gy(r.p.x, r.p.z); } return r; };
  const RANK = {}; for (const s of SLOTS) { const st_ = streetOf(s); RANK[st_] = RANK[st_] || 0; s.street = st_; s.rank = RANK[st_]++; }
  const D23 = 6.5;   // the ring's first stop (line 24 start)
  const RING_KEYS = () => [{ t: -1, d: D23 }, { t: W(24, 'scrape'), d: 3.4 }, { t: W(24, 'scrape', 1), d: 2.0 }, { t: W(24, 'closer'), d: 0.9 }, { t: W(24, 'touched') - 0.1, d: 0 }];
  // flips in 30: the hero stool on "Flip", a bench on "Flip" (2), a high chair on "Flip" (3), then everything else staggered to "limp"
  const BENCH30 = SLOTS.find(s => s.kind === 'bench' && s.street === 'north') || SLOTS.find(s => s.kind === 'bench'), HIGH30 = SLOTS.find(s => s.kind === 'highchair'), COUCH30 = SLOTS.find(s => s.kind === 'couch' && s.street === 'main');
  const HANDF = [HERO, BENCH30, HIGH30, COUCH30];
  const flipTime = s => { if (s === HERO) return W(30, 'flip'); if (s === BENCH30) return W(30, 'flip', 1); if (s === HIGH30) return W(30, 'flip', 2); if (s === COUCH30) return W(30, 'every') + 0.1;
    const rest = SLOTS.filter(x => ![HERO, BENCH30, HIGH30, COUCH30].includes(x)), j = rest.indexOf(s); return lerp(W(30, 'stool') - 0.1, W(30, 'limp') - 0.2, j / Math.max(1, rest.length - 1)); };
  const ring = (t, o = {}) => { const keys = RING_KEYS();
    for (const s of SLOTS) { if (o.skip && o.skip(s)) continue; const r = ringP(t, s, keys); const tf = flipTime(s); let f = { flip: 0 };
      const hand = HANDF.includes(s);
      if (hand && s === o.held && t > tf - 0.1 && t < tf + 0.45) continue;   // in someone's hands right now: posed by the shot
      if (hand) { if (t >= tf + 0.45) f = { flip: 1, ...limpF() }; else if (t > tf - 0.1) f = C.flip(t, tf - 0.1, { dur: 0.55 }); }
      else if (t > tf) f = { ...C.flip(t, tf, { dur: 0.45 }), ...limpF() };
      if (f.flip > 0) r.p = r.p.clone().add(outw(r.p).multiplyScalar(dOf(s) * f.flip));   // hunt3: keep the flipped footprint where it stood
      R(s.kind, 30 + s.i).pose({ ...r, ...f, t }); } };

  // ================================================================================================ ACT 3 (lines 26-37)
  // L26 THE BIG CHAIR LEANS DOWN over the ring, wide open (dark red inside) (low, behind the kids, looking up); "Inside": up into the
  // mouth: Dad's hand, waving, deep in the pit; "Waving": SIGNATURE: close on Daniel's face, a button eye reflected in his glasses
  const leanT0 = () => W(26, 'leaned') - 0.35;
  const bigLean = (t, k = 1) => { const l = BIG.leanT(t, leanT0(), 1.5); return BIG.pose({ lean: l.lean * k, lid: l.lid * (0.4 + 0.6 * k), eyes: 1, glint: 0.35 + 0.3 * Math.sin(t * 2), t }); };
  const dadHand = (t, mouth) => { const p = mouth.clone().add(v3(0.3, -2.6, 0)); SET.dad19({ hat: false }); const ch = S('dad', p, PI / 2, { t, face: 'scream', calm: true, waveR: 1, nostance: true }); return ch; };
  LN[26] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); const o = bigLean(t);
    const ry = face(TRAP, T3(106, 0)); st('dan', G(TRAP, 0.3, 0.45), ry, t, t > W(26, 'waving') - 0.2 ? 'reflect' : 'huge'); st('mia', G(TRAP, 0.2, -0.5), ry, t + 0.3, 'huge');
    if (t > W(26, 'inside') - 0.3) dadHand(t, o.mouth); ring(t); return { o }; }, subs: [
    sp('lean', 0, (A, t) => ({ P: G(TRAP, -4.2, 2.4, 3.1), L: T3(102.6, 0, 2.0) }), { drift: DF, beats: [B.push('open', 0.86, 0.8)] }),
    sp('inside', 'inside', (A, t) => { const m = A.o.mouth; return { P: G(TRAP, 0.2, 2.4, 1.6), L: m.clone().add(v3(0, -0.6, 0)) }; }, { drift: DD, beats: [B.push('hand', 0.85, 0.6)] }),
    sp('eye', 'waving', (A, t) => faceL('dan', 0.13, -20, 0.04, { drop: 0.0 }), { drift: DD }),   // hunt3: was 0.16 / drop 0.1 (his hair cut by the top)
  ] };
  // L27 "Then I saw...": Daniel's eyes dart, the lens racks off him to the MINT bakery stool in the ring, UPRIGHT again; "And":
  // MEMORY (fmem): the kitchen stool limp upside down (PLANT 1); "Every": MEMORY: the hallway, the three flipped chairs dead still
  // while the others creep (PLANT 3)
  LN[27] = { look: 'fnight', lookOf: tag => tag === 'mem6' || tag === 'mem12' ? 'fmem' : 'fnight', stage: (t, tag) => {
    if (tag === 'mem6') { SET.miaLook({ hair: 'ribbon' }); const tt = W(6, 'down') + 1.2; kStool(tt); const mp = G(SPK(), 0, 1.3); st('mia', mp, face(mp, SPK()) + 0.5, tt, 'happy'); return {}; }
    if (tag === 'mem12') { const tt = W(12, 'except') + 0.6; hallFlipped(tt); hall6(lerp(W(12, 'except'), W(12, 'the', 1), clamp((t - W(27, 'every')) / 1.5))); return {}; }
    SET.night19(1); SET.miaLook({ hair: 'loose' }); bigLean(t); const ry = face(TRAP, T3(106, 0)); st('dan', G(TRAP, 0.3, 0.45), ry + (t > W(27, 'saw') ? 0.9 : 0), t, t > W(27, 'saw') ? 'narrow' : 'huge'); st('mia', G(TRAP, 0.2, -0.5), ry, t + 0.3, 'huge');
    ring(t); return {}; }, subs: [
    sp('saw', 0, (A, t) => { const hp = ringP(t, HERO, RING_KEYS()).p, h = head('dan'), d = hp.clone().sub(h).setY(0).normalize(), pr = v3(d.z, 0, -d.x);
      const a = faceL('dan', 0.15, 25, 0.05), b = { P: hp.clone().addScaledVector(d, -1.6).addScaledVector(pr, 0.9).add(v3(0, 1.0, 0)), L: hp.clone().add(v3(0, 0.35, 0)) };
      const k = eio((t - W(27, 'bakery') + 0.2) / 0.6); return { P: a.P.lerp(b.P, k), L: a.L.lerp(b.L, k) }; }, { drift: DD }),
    sp('mem6', 'and', (A, t) => { const s = SPK(); return { P: s.clone().add(v3(-2.0, 1.35, -1.6)), L: s.clone().add(v3(0.05, 0.6, 0.65)) }; }, { drift: DT, beats: [B.push('remembered', 0.88, 0.8)] }),
    sp('mem12', 'every', (A, t) => ({ P: H(0.3, 1.8, 1.8), L: H(2.6, 0.4, -5.0) }),   // hunt3: closer (the three flipped chairs were specks)
    { drift: DT, beats: [B.push('still', 0.86, 0.7)] }),
  ] };
  // L28 the clean insert (the stars behind, low): a stool's cushion lid opens and shuts = its mouth, on "mouth"; "Upside": it flips
  // over on its own (the same spin), its mouth now faces the SKY and bites at nothing (lidFixed: the frame opens about the hinge)
  const INS = () => G(TRAP, -4.6, -3.4);
  LN[28] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); const p = INS(), y = cface(p, G(TRAP, -1, 2));
    if (t < W(28, 'upside') - 0.05) { const lid = 0.8 * Math.pow(Math.sin(PI * clamp((t - W(28, 'mouth') + 0.1) / 0.5)), 2) + 0.8 * Math.pow(Math.sin(PI * clamp((t - W(28, 'cushion') + 0.1) / 0.5)), 2); chair('stool', 8, p, y, { lid, t }); }
    else { const f = C.flip(t, W(28, 'upside') - 0.05, { dur: 0.45 }), b = C.skyBite(t, W(28, 'bite') - 0.1, { n: 3, period: 0.42 }); chair('stool', 8, p, y, { ...f, ...(t > W(28, 'upside') + 0.45 ? b : {}), t }); }
    ring(t); bigLean(t); return {}; }, subs: [
    sp('mouth', 0, (A, t) => { const p = INS(); return mv(p.clone().add(v3(-1.35, 0.6, -1.25)), p.clone().add(v3(0, 0.75, 0)), p.clone().add(v3(-1.15, 0.55, -1.05)), p.clone().add(v3(0, 0.75, 0)), TM[28].start, W(28, 'upside'))(t); }, { drift: DD }),
    sp('sky', 'upside', (A, t) => { const p = INS(); return { P: p.clone().add(v3(-1.35, 0.42, -1.2)), L: p.clone().add(v3(0.1, 1.15, 0.15)) }; }, { drift: DD, beats: [B.push('sky', 0.88, 0.6)] }),
  ] };
  // L29 "Mia... flip it." QUIET: Daniel turns to Mia and whispers; her grin comes back (first since Dad), she cracks her knuckles.
  // The lens drifts in, then STOPS for 0.6 s of stillness after "it" (drift 0, no beat) before the montage hits
  const STILL29 = () => WE(29, 'it') + 0.6;
  LN[29] = { look: 'fnight', stage: (t) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); const p = G(TRAP, 0, -0.4), my = face(p, G(TRAP, -1.3, 0.6));
    if (t > WE(29, 'it') + 0.1) SET.knuckles('mia', p, my, t); else st('mia', p, my, t, 'tears');
    const dp = G(TRAP, 0.1, 0.55); st('dan', dp, face(dp, G(TRAP, -0.7, -0.3)), t, 'whisper'); ring(t); bigLean(t); return {}; }, subs: [
    sp('flipit', 0, (A, t) => { const a = { P: G(TRAP, -2.6, 0.4, 1.95), L: G(TRAP, 0.05, 0.05, 1.0) };   /* hunt3: both heads were cut by the top */ const k = 0.06 * eio((Math.min(t, WE(29, 'it')) - TM[29].start) / (WE(29, 'it') - TM[29].start)); a.P.lerp(a.L, k); return a; }, { drift: 0 }),
  ] };
  // L30 THE FLIP MONTAGE: "Flip": Mia's two-handed spin on the MINT bakery stool (the first), it goes limp; "Flip" (2): a bench;
  // "Flip" (3): a high chair; "Stool": wide, the ring flipping one after another all round her, the circle breaking; "Every":
  // Daniel heaves a couch over; every one limp
  // where the flipper stands: in front of the chair (its trap side), or for the two chairs jammed against the Big Chair (the hero
  // stool, Daniel's couch) BESIDE it along the ring (SIDE: +1 / -1), so the lens can see the flipper's face and the spin side-on
  const SIDE = new Map();   // hunt3: no side flips any more (both side spots were inside a neighbour chair)
  const outw = p => p.clone().sub(TRAP).setY(0).normalize();
  const flipSpot = (s, r, dist) => { const sd = SIDE.get(s), o = outw(r.p), dir = sd ? v3(o.z, 0, -o.x).multiplyScalar(sd) : v3(Math.sin(r.yaw), 0, Math.cos(r.yaw)); const mp = r.p.clone().addScaledVector(dir, sd ? dist + (s.kind === 'couch' ? 0.55 : 0.15) : dist); mp.y = gy(mp.x, mp.z); return mp; };
  // hunt3: a ring chair flips about its seat, so its BACKREST lands on the trap side (the flipped bench reached 1.4 m in: the kids
  // stood inside the flipped chairs from L30 to L32). Every flipped ring chair slides OUT by dOf(s) = how much further in its flipped
  // footprint reaches than the upright one (measured once on the closed ring, vertex-exact), so the flipped chair covers the ground
  // it stood on. A hand flip slides out during the spin (Daniel's couch: he heaves it over away from him).
  const DOF = new Map(), vtmp = v3();
  const reachIn = (G0, c, o) => { let m = -1e9; G0.updateMatrixWorld(true); G0.traverseVisible(ms => { if (!ms.isMesh) return; const pa = ms.geometry.attributes.position; for (let j = 0; j < pa.count; j++) { vtmp.fromBufferAttribute(pa, j).applyMatrix4(ms.matrixWorld); const d = -((vtmp.x - c.x) * o.x + (vtmp.z - c.z) * o.z); if (d > m) m = d; } }); return m; };
  const dOf = s => { if (DOF.has(s)) return DOF.get(s); const tq = W(24, 'touched') + 2, r = ringP(tq, s, RING_KEYS()), o = outw(r.p), rig = R(s.kind, 30 + s.i);
    rig.pose({ ...r, flip: 0, t: tq }); const a = reachIn(rig.G, r.p, o); rig.pose({ ...r, flip: 1, t: tq }); const b = reachIn(rig.G, r.p, o);
    const d = Math.max(0, b - a); DOF.set(s, d); return d; };
  const push = (t, s, r) => outw(r.p).multiplyScalar(dOf(s) * sm(flipTime(s) - 0.1, flipTime(s) + 0.45, t));
  const miaFlip = (t, s, tf, o = {}) => { const r = ringP(t, s, RING_KEYS()); const sy = r.yaw, a = tf - 0.1, b = tf + 0.45;
    if (t < a || t > b) return false; const sh = push(t, s, r), sp_ = r.p.clone().add(sh), seat = R(s.kind, 30 + s.i).seatW({ p: sp_, yaw: sy }), mp = flipSpot(s, r, 0.8);
    const endOn = SIDE.get(s) && s.kind === 'couch';   // the couch from its end: stand clear of it, grips across its depth
    const f = SET.flipSpin(o.who || 'mia', seat, face(mp, r.p), sm(a, b, t), t, endOn ? { w: 0.35, dist: 1.3 } : { w: o.w, dist: (o.dist ?? (0.62 + (o.w ?? 0.36) * 0.2) * (CH[o.who || 'mia'].sc / 0.407)) + sh.length(), dir: o.dir }); R(s.kind, 30 + s.i).pose({ ...r, p: sp_, about: { pivot: f.pivot, axis: f.axis, angle: f.angle }, t }); return true; };
  const flipper30 = (t, s, tf, who = 'mia', o = {}) => { if (miaFlip(t, s, tf, { who, ...o })) return; const r = ringP(t, s, RING_KEYS());
    let mp = flipSpot(s, r, 0.95);
    if (s === COUCH30) { const seat0 = R(s.kind, 30 + s.i).seatW({ p: r.p, yaw: r.yaw }); mp = seat0.addScaledVector(outw(r.p), -CDIST); mp.y = gy(mp.x, mp.z); }   // where he stood for the heave
    st(who, mp, face(mp, r.p) + (t > tf + 0.45 && s !== COUCH30 ? 0.4 : 0), t, who === 'mia' ? 'grin' : 'brave'); };
  // the flip lens: beside the chair just outside the ring (tg along the ring, out = outward), on the flipper (who stands on its trap side)
  const flipLens = (s, tg, out, up = 1.6) => (A, t) => { const r = ringP(t, s, RING_KEYS()), o = outw(r.p), tn = v3(o.z, 0, -o.x), mp = flipSpot(s, r, 0.8);
    return { P: r.p.clone().addScaledVector(o, out).addScaledVector(tn, tg).add(v3(0, up, 0)), L: r.p.clone().lerp(mp, 0.5).add(v3(0, 0.6, 0)) }; };
  // the Big Chair REARS BACK as the flipping starts (half its lean): the hero stool + the couch are right under its seat lip
  let CDIST = 1.15, CDIR = 1;   // hunt3: Daniel's couch flip (from its front, in the gap between the two rings)
  const REAR = 0.5, rear = t => 1 - (1 - REAR) * sm(TM[30].start - 0.25, W(30, 'flip') + 0.15, t);
  LN[30] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); bigLean(t, rear(t));
    const cur = t < W(30, 'flip', 1) - 0.1 ? HERO : t < W(30, 'flip', 2) - 0.1 ? BENCH30 : t < W(30, 'stool') - 0.1 ? HIGH30 : null;
    ring(t, { held: tag === 'every' ? COUCH30 : cur });
    if (cur) flipper30(t, cur, flipTime(cur), 'mia', { w: cur.kind === 'bench' ? 0.55 : undefined });
    else { const rest = SLOTS.filter(x => ![HERO, BENCH30, HIGH30, COUCH30].includes(x)); const s = rest.find(x => flipTime(x) > t - 0.05) || rest[rest.length - 1]; st('mia', G(TRAP, -0.6, 0.6), face(G(TRAP, -0.6, 0.6), ringP(t, s, RING_KEYS()).p), t, 'grin'); }
    if (tag === 'every') { if (!miaFlip(t, COUCH30, flipTime(COUCH30), { who: 'dan', w: 0.7, dist: CDIST, dir: CDIR })) flipper30(t, COUCH30, flipTime(COUCH30), 'dan'); }
    else st('dan', G(TRAP, 0.7, -0.4), face(G(TRAP, 0.7, -0.4), G(TRAP, -1, 0.5)), t, 'wow');
    return {}; }, subs: [
    sp('stool', 0, flipLens(HERO, -0.9, 1.6, 2.1), { drift: D0 }),
    sp('bench', 'flip#1', flipLens(BENCH30, 1.9, 1.2, 2.3), { drift: D0 }),   // hunt3: from the side (Mia was hidden behind the bench)
    sp('highc', 'flip#2', flipLens(HIGH30, 0.7, 2.1, 2.4), { drift: D0 }),
    sp('wide', 'stool', (A, t) => mv(G(TRAP, -6.5, 6.5, 5.0), G(TRAP, 0, 0, 0.4), G(TRAP, -6.0, 6.0, 4.6), G(TRAP, 0, 0, 0.4), W(30, 'stool'), W(30, 'every'))(t), { drift: DF }),
    sp('every', 'every', (A, t) => { const r = ringP(t, COUCH30, RING_KEYS()), o = outw(r.p), tn = v3(o.z, 0, -o.x); return { P: r.p.clone().addScaledVector(o, 3.0).addScaledVector(tn, 0.6).add(v3(0, 2.7, 0)), L: r.p.clone().addScaledVector(o, -0.55).add(v3(0, 0.75, 0)) }; }, { drift: D0, beats: [B.push('limp', 0.88, 0.6)] }),
  ] };
  // L31 "The Big Chair?": it rises back up from its lean, too big to flip (low wide, the limp ring at its feet); "The town" (the#1):
  // windows light up, the whole town runs in from the four streets in pajamas, nightcaps and slippers; "Everyone!": Daniel on the
  // stage pointing (over his shoulder), the teams grab the four giant legs and pull ("Grab a leg!": the tip begins its creak)
  const unlean = t => { const u = 1 - eio((t - W(31, 'the') - 0.1) / 1.4); return { lean: REAR * u, lid: 1.15 * (0.4 + 0.6 * REAR) * u }; };
  const TOWN = ['v0', 'v1', 'v2', 'v3', 'v6', 'v9', 'v28', 'gma', 'mom', 't1', 't2', 'v4', 'v7', 'v10', 'v11', 't3'].filter(id => CH[id]);
  const TEAM = [['mom', 'FL', 0], ['v0', 'FL', 1], ['v1', 'FR', 0], ['v2', 'FR', 1], ['v3', 'BL', 0], ['v6', 'BL', 1], ['v9', 'BR', 0], ['v28', 'BR', 1]];
  const heaveTeams = (t, o, k) => { for (const [id, leg, j] of TEAM) { if (!CH[id]) continue; SET.pajamas(id, true); const L = o.feet[leg], sx = leg[0] === 'F' ? -1 : 1, sz = leg[1] === 'L' ? -1 : 1;
      const d = (j ? v3(0.25 * sx, 0, sz) : v3(sx, 0, 0.3 * sz)).normalize(); const gp = L.clone().addScaledVector(d, 0.5);
      SET.heave(id, gp, Math.atan2(d.x, d.z), k, t + j, { leg: [L.clone().setY(gy(L.x, L.z) + 0.05), L.clone().setY(L.y + 0.5)] }); } };
  const runIn = (t, t0) => { TOWN.forEach((id, k) => { if (TEAM.find(x => x[0] === id)) return; SET.pajamas(id, true); const st_ = ['main', 'north', 'south', 'main'][k % 4];
      const a = st_ === 'main' ? T3(78 - 1.5 * k, -2 + (k % 3) * 2) : st_ === 'north' ? T3(98 + (k % 3) * 2, -28 - k) : T3(98 + (k % 3) * 2, 28 + k), b = st_ === 'main' ? T3(86 + (k % 3), -3 + (k % 5) * 1.6) : st_ === 'north' ? T3(95 + (k % 4) * 1.8, -9 - (k % 2) * 1.5) : T3(95 + (k % 4) * 1.8, 9 + (k % 2) * 1.5);
      const u = clamp((t - t0 - 0.1 * k) / 3.2), p = a.clone().lerp(b, u); p.y = gy(p.x, p.z); const dist = (t - t0) * 4;
      if (u < 1) SET.run(id, p, face(p, b), dist + k, t + k); else st(id, p, face(p, TRAP), t + k, 'scream'); SET.groundFeet(id); }); };
  LN[31] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' });
    const tt = BIG.tipT(t, W(31, 'grab'), W(32, 'thoom')); const ul = unlean(t); const o = BIG.pose({ ...ul, tip: tt.tip, shake: tt.shake, eyes: 1, t });
    if (SET.windows19) SET.windows19(sm(W(31, 'the', 1) - 0.3, W(31, 'everyone'), t));
    ring(t); runIn(t, W(31, 'the', 1) - 0.4);
    if (tag === 'point') { SET.point19('dan', MAP.Squeak.clone(), face(MAP.Squeak, T3(106, 0)), T3(106, 0, 1.2), t); SET.groundFeet('dan', () => MAP.Squeak.y); heaveTeams(t, o, sm(W(31, 'grab') - 0.2, W(31, 'leg'), t)); }
    else { st('dan', G(TRAP, -0.9, 0.9), face(G(TRAP, -0.9, 0.9), T3(106, 0)), t, 'huge'); st('mia', G(TRAP, -1.1, 0.25), face(G(TRAP, -1.1, 0.25), T3(106, 0)), t, 'wow'); }   // hunt3: was (-1.5, 0.2), inside the flipped bench
    return { o }; }, subs: [
    sp('looms', 0, (A, t) => ({ P: G(TRAP, -7.5, 4.5, 2.6), L: T3(106, 0, 4.5) }), { drift: DF, beats: [B.push('big', 0.88, 0.8)] }),
    sp('town', 'the#1', (A, t) => mv(T3(72.5, 4.2, 1.7), T3(62, -1.2, 1.2), T3(72.0, 4.0, 1.65), T3(63.5, -1.0, 1.2), W(31, 'the', 1), W(31, 'everyone'))(t), { drift: DF }),
    // hunt3: framed on Daniel + the TIPPING chair (its feet centre): he was cut by the right edge, the chair by the left
    sp('point', 'everyone', (A, t) => { const s = MAP.Squeak.clone(), fc = Object.values(A.o.feet).reduce((a, b) => a.add(b), v3()).multiplyScalar(0.25), f = fc.clone().sub(s).setY(0).normalize(), r = v3(f.z, 0, -f.x); const L = head('dan').lerp(fc, 0.45); L.y = s.y + 1.3; return { P: s.clone().addScaledVector(f, -4.2).addScaledVector(r, 1.2).add(v3(0, 2.6, 0)), L }; }, { drift: DF }),
  ] };
  // L32 THOOM (crash-in + the film's ONE shake): the Big Chair lands upside down, dust; "Upside": wide, it COUGHS (the cushion flaps
  // open downward) and things fly out on arcs like a pinata: the trumpet, the seam shoe + boot, the mailbag, a rain of coins
  const PROPS32 = ['Trumpet', 'SeamShoe', 'SeamBoot', 'Mailbag'].map(n => [n, null]);
  const big32 = t => { const tt = BIG.tipT(t, W(31, 'grab'), W(32, 'thoom')), tc = W(32, 'coughed') - 0.15, co = BIG.cough(t, tc, { n: 3, period: 0.42 });
    const hide = PROPS32.filter(([n], j) => t > tc + 0.1 + 0.42 * j).map(([n]) => n);
    const o = BIG.pose({ tip: tt.tip, shake: Math.max(tt.shake, co.shake), lid: co.lid, hide, t });
    PROPS32.forEach((pp, j) => { const t0 = tc + 0.1 + 0.42 * j; if (t < t0) return; pp[1] ||= BIG.prop(pp[0]); if (!pp[1]) return;
      const to = T3(99.5 - 0.9 * j, 0.5 + 1.6 * j, pp[0] === 'Trumpet' ? 0.35 : 0.2);
      const a = C.arc(t, t0, { from: o.mouth, to, h: 3.2, dur: 0.9, spin: 1.2 }); pp[1].pose({ p: a.p, ang: a.ang, axis: v3(0.3, 0.2, 1).normalize() }); });
    if (t > tc) coinsAt(t, tc + 0.1, o.mouth, G(TRAP, 2.5, 0.5), 3.2, { spread: 1.2 });
    if (SET.dust19 && t > W(32, 'thoom') - 0.05) SET.dust19(T3(106, 0), W(32, 'thoom') - 0.05, t, { r: 6 }); return o; };
  const crowdBack = t => { TOWN.forEach((id, k) => { SET.pajamas(id, true); const a = (k / TOWN.length) * PI * 1.1 + PI * 0.45, p = G(TRAP, -3.5 + Math.cos(a) * 4.6 - 2, Math.sin(a) * 5.4); st(id, p, face(p, T3(106, 0)), t + k, k % 3 ? 'wow' : 'scream'); }); };
  LN[32] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); if (SET.windows19) SET.windows19(1); const o = big32(t); ring(t);
    crowdBack(t); st('dan', G(TRAP, -0.9, 0.9), face(G(TRAP, -0.9, 0.9), T3(106, 0)), t, 'huge'); st('mia', G(TRAP, -1.1, 0.25), face(G(TRAP, -1.1, 0.25), T3(106, 0)), t, 'wow'); return { o }; }, subs: [   // hunt3: dan/mia were inside the ring chairs
    sp('thoom', 0, (A, t) => ({ P: G(TRAP, -5, 13, 7), L: T3(105, 0, 2.4) }), { drift: DF, beats: [B.crashIn([32, 'thoom'], 0.72, { lead: -0.02, dur: 0.25 }), B.shake([32, 'thoom'], 1.3)] }),
    sp('cough', 'upside', (A, t) => { const m = A.o.mouth, P = m.clone().add(v3(-6.0, 0, 5.0)), L = m.clone().add(v3(-2.2, 0, 1.2)); P.y = gy(P.x, P.z) + 2.3; L.y = gy(L.x, L.z) + 1.6; return { P, L }; }, { drift: DF }),
  ] };
  // L33 SUNRISE (fsun): out of the upside-down Big Chair: "A marching band" staggers out still playing (1925 uniforms); "The
  // mailman": the mailman from 1987 holding up his letters; "And Dad": Dad tumbles out last, crumbs + lint, still holding a grocery
  // bag, MIA'S RIBBON tied on his head; Mia runs to him: the group hug on "ribbon"
  const BAND = [['b1', 'snare', -2.4], ['b2', 'bass', -1.2], ['b3', 'trumpet', 0], ['b4', 'tuba', 1.3], ['b5', 'trumpet', 2.5]];
  const sunPile = (t, o = {}) => { BIG.pose({ tip: 1, t }); ring(t); coinsAt(t, -10, TRAP, G(TRAP, 2.5, 0.5), 3.2, { pile: true });
    for (const [n, x, z] of [['Trumpet', 0, 0], ['SeamShoe', 1, 0], ['SeamBoot', 2, 0], ['Mailbag', 3, 0]]) { const pp = PROPS32.find(q => q[0] === n); pp[1] ||= BIG.prop(n); if (pp[1]) pp[1].pose({ p: T3(99.5 - 0.9 * x, 0.5 + 1.6 * x, n === 'Trumpet' ? 0.35 : 0.2), ang: 1.2 + x, axis: v3(0.3, 0.2, 1).normalize() }); }
    BIG.pose({ tip: 1, t, hide: ['Trumpet', 'SeamShoe', 'SeamBoot', 'Mailbag'] }); };
  LN[33] = { look: 'fsun', stage: (t, tag) => { sunPile(t); SET.miaLook({ hair: 'loose' });
    for (const [id, k, x] of BAND) SET.bandPlay(id, G(TRAP, -1.8 + x * 0.3 - 0.5 * (t - TM[33].start), x * 0.9 + 1.0), PI / 2 + 0.25, k, t + x, { dist: t * 0.7 + x, dazed: 1 });
    if (CH.mail) SET.mailman19('mail', G(TRAP, -2.4, 4.2), face(G(TRAP, -2.4, 4.2), T3(92.5, 6.0)), t);
    const dA = BIG.pose({ tip: 1, t, hide: ['Trumpet', 'SeamShoe', 'SeamBoot', 'Mailbag'] }).mouth, dB = G(TRAP, 0.4, -1.8);
    SET.dad19({ ribbon: true, lint: true, hat: false });
    if (t < W(33, 'ribbon')) { SET.tumbleOut('dad', dA, dB, sm(W(33, 'and') - 0.2, W(33, 'wearing'), t), t); const pm = G(TRAP, -2.0, -0.4).lerp(dB, 0.5 * sm(W(33, 'and'), W(33, 'ribbon'), t)); SET.run('mia', pm, face(pm, dB), t * 3, t); SET.groundFeet('mia'); st('dan', G(TRAP, -2.6, 0.6), face(G(TRAP, -2.6, 0.6), dB), t, 'wow'); }
    else SET.groupHug('dad', 'dan', 'mia', dB, face(dB, T3(92, 2)), t);
    return { dB }; }, subs: [
    sp('band', 0, (A, t) => mv(T3(92.5, 6.2, 1.95), T3(98.2, 1.6, 1.25), T3(93.0, 5.7, 1.9), T3(98.0, 1.6, 1.25), TM[33].start, W(33, 'the'))(t), { drift: D0 }),
    sp('mail', 'the', (A, t) => ({ P: G(TRAP, -6.2, 8.4, 1.9), L: G(TRAP, -2.4, 4.2, 1.2) }), { drift: D0, beats: [B.push('1987', 0.86, 0.7)] }),
    sp('dad', 'and', (A, t) => { const d = A.dB, f = T3(92, 2).sub(d).setY(0).normalize(), r = v3(f.z, 0, -f.x); return mv(d.clone().addScaledVector(f, 4.2).addScaledVector(r, 2.3).add(v3(0, 2.75, 0)), d.clone().add(v3(0, 1.35, 0)), d.clone().addScaledVector(f, 3.8).addScaledVector(r, 2.0).add(v3(0, 2.6, 0)), d.clone().add(v3(0, 1.4, 0)), W(33, 'and'), W(33, 'ribbon'))(t); } /* s19 verify: was 2.5-2.9 out / 0.7-0.9 side / 3.1-3.3 up -> the hug read top-down (Dad's face up, Daniel's head cut by the edge, the kids' backs filling the frame): now a 3/4 view from further out */, { drift: D0, beats: [B.push('ribbon', 0.88, 0.6)] }),
  ] };
  // L34 "It wasn't eating people.": dazed townspeople + the band sitting up in the pile of coins by the upside-down Big Chair; "Like a
  // couch keeps coins": Daniel holds out a palm of loose coins, looking at the Big Chair (a rack onto him)
  const DAZED = [['b2', 0.6, 0.4], ['v4', -0.4, -1.6], ['v7', 1.6, 1.8], ['v10', 2.4, -0.8], ['b5', 0.2, 2.6]];
  LN[34] = { look: 'fsun', stage: (t, tag) => { sunPile(t); SET.miaLook({ hair: 'loose' }); SET.dad19({ ribbon: true, lint: true, hat: true });
    const top = BIG.pose({ tip: 1, t, hide: ['Trumpet', 'SeamShoe', 'SeamBoot', 'Mailbag'] }).mouth;
    for (const [id, x, z] of DAZED) if (CH[id]) SET.tumbleOut(id, top, G(TRAP, x + 1.4, z), 1, t + x);
    const pd = G(TRAP, -1.8, 1.8); SET.showCoins('dan', pd, face(pd, T3(105, 0)) + 0.5, t);
    const pD = G(TRAP, -3.2, 0.2); st('dad', pD, face(pD, pd), t, 'dazed'); st('mia', G(TRAP, -3.6, 1.1), face(G(TRAP, -3.6, 1.1), pd), t, 'happy');
    return { pd }; }, subs: [
    sp('pile', 0, (A, t) => mv(G(TRAP, -1.2, 4.8, 3.3), G(TRAP, 1.8, 0.3, 0.4), G(TRAP, -1.0, 4.4, 3.1), G(TRAP, 1.8, 0.3, 0.45), TM[34].start, W(34, 'like'))(t), { drift: D0 }),
    sp('coins', 'like', (A, t) => faceL('dan', 0.11, 15, 0.12, { drop: 0.22 }),   // hunt3: drop 0.4 cut his hair at the push
    { drift: DD, beats: [B.push('coins', 0.88, 0.6)] }),
  ] };
  // L35 SUNRISE, every chair upside down, the whole town SITS on the flat bottoms (big wide, a slow crane up): Dad with Mia on his lap
  // on a flipped couch, Daniel on a flipped armchair, Grandma lying on a flipped couch; "First": the sign, now RESTING SINCE TODAY,
  // people sitting behind it
  const SIT35 = [['v0', 'stool', 0], ['v1', 'school', 1], ['v2', 'kitchen', 2], ['v3', 'bench', 3], ['v6', 'stool', 4], ['v9', 'school', 5], ['t1', 'kitchen', 6], ['t2', 'bench', 7]];
  const town35 = t => { BIG.pose({ tip: 1, t, hide: ['Trumpet', 'SeamShoe', 'SeamBoot', 'Mailbag'] }); coinsAt(t, -10, TRAP, G(TRAP, 2.5, 0.5), 3.2, { pile: true });
    SET.dad19({ ribbon: true, lint: true, hat: true }); SET.miaLook({ hair: 'loose', badge: false }); const cam = T3(90.5, 8.5);
    const pc = G(TRAP, -3.2, 2.0), yc = cface(pc, cam) + PI; chair('couch', 1, pc, yc, { flip: 1, t }); SET.sitFlat('dad', pc.clone().setY(topOf('couch', 1)), face(pc, cam), t, { lap: { on: 'mia' } });
    const ps = G(TRAP, -1.2, 3.2), ya = cface(ps, cam) + PI; chair('armchair', 3, ps, ya, { flip: 1, t }); SET.sitFlat('dan', ps.clone().setY(topOf('armchair', 3)), face(ps, cam), t);
    const pg = G(TRAP, -5.0, 4.6), yg = 0.9; chair('couch', 2, pg, yg, { flip: 1, t }); const tg = topOf('couch', 2); SET.lieFlat('gma', pg.clone().setY(tg + 0.3), v3(Math.cos(yg), 0, -Math.sin(yg)), tg, t);
    SIT35.forEach(([id, kind, k]) => { if (!CH[id]) return; const a = 0.4 + k * 0.62, p = G(TRAP, -1.0 + Math.cos(a) * 6.0, Math.sin(a) * 6.0 - 1.0), y = cface(p, TRAP) + 0.3; chair(kind, 50 + k, p, y, { flip: 1, t }); SET.sitFlat(id, p.clone().setY(topOf(kind, 50 + k)), face(p, cam) + 0.25 * (k % 3 - 1), t + k); });
    ring(t, { skip: s => { const p = ringP(t, s, RING_KEYS()).p; return p.distanceTo(pc) < 2.2 || p.distanceTo(ps) < 1.6 || p.distanceTo(pg) < 2.2; } }); };
  LN[35] = { look: 'fsun', stage: (t) => { town35(t); return {}; }, subs: [
    sp('sit', 0, (A, t) => mv(G(TRAP, -9.5, 9.0, 2.2), G(TRAP, -1.5, 1.5, 1.0), G(TRAP, -10.5, 10.0, 4.4), G(TRAP, -1.0, 1.0, 0.8), TM[35].start, W(35, 'first'))(t), { drift: DF }),
    sp('sign', 'first', (A, t) => ({ P: T3(98.3, 6.45, 2.1), L: T3(100.5, 7.6, 1.95) }), { drift: D0 }),   // hunt3: the lens drifted INTO the sitter v2 (striped pajamas filled the frame)
  ] };
  // L36 THE BAKERY: Mia, the official CHAIR FLIPPER (badge on her bib), proud; "She": too short for the top shelf, she stands on an
  // UPSIDE-DOWN stool and reaches; on "twitched" the stool TWITCHES (a leg jerk + a tiny hop) and her face goes 'huge': hold
  const SP36 = () => BK(-1.4, 0, -3.0);
  LN[36] = { look: 'froom', stage: (t, tag) => { SET.miaLook({ hair: 'loose', badge: true }); const tw_ = W(36, 'twitched'), d = t - tw_;
    const jolt = d > 0 && d < 0.35 ? Math.sin(PI * d / 0.35) : 0;
    chair('hero', 0, SP36(), 0, { flip: 1, hop: 0.025 * jolt, rock: 0.06 * jolt, t }); const top = topOf('hero', 0);
    if (tag === 'badge') { const p = BK(-1.0, 0, -0.6); st('mia', p, face(p, BK(2.4, 0, 1.6)), t, 'cheer'); }
    else { const p = SP36().clone().setY(top); SET.reachUp('mia', p, 1.0, BK(-1.3, 2.75, -3.6), t, { gy: () => top, twitch: tw_ }); }
    st('dan', BK(-3.0, 0, -1.3), face(BK(-3.0, 0, -1.3), SP36()), t, 'wow'); st('baker', BK(1.6, 0, -0.9), face(BK(1.6, 0, -0.9), SP36()), t, 'happy');
    chair('stool', 4, G(MAP.StoolA19), 0.2, { flip: 1, t }); return {}; }, subs: [
    sp('badge', 0, (A, t) => { const p = BK(-1.0, 0, -0.6); return mv(p.clone().add(v3(1.6, 1.35, 1.9)), p.clone().add(v3(0, 0.95, 0)), p.clone().add(v3(1.3, 1.25, 1.6)), p.clone().add(v3(0, 0.9, 0)), TM[36].start, W(36, 'she'))(t); }, { drift: D0 }),
    sp('reach', 'she', (A, t) => ({ P: BK(-3.4, 2.0, -2.8), L: head('mia').add(v3(0, -0.7, 0)) }), { drift: D0, beats: [B.push('twitched', 0.86, 0.5)] }),
  ] };
  // L37 SUNRISE square: Daniel walks toward the lens through the upside-down chairs; "So": he stops and looks INTO the lens (face
  // ~30 %, never tighter), glancing down toward the viewer's chair on "sitting"; after "up?" CUT TO BLACK (in-world black card) for
  // the rest of the film (the 1 s SCRAPE over black is the sound part's)
  LN[37] = { look: 'fsun', stage: (t, tag) => { town35(t);
    const pd = G(TRAP, -3.4 - 2.2 * sm(TM[37].start, W(37, 'so'), t), 6.4 + 1.6 * sm(TM[37].start, W(37, 'so'), t)), cam = T3(88.6, 9.6);
    if (t < W(37, 'so') - 0.1) { SET.run('dan', pd, face(pd, cam), t * 1.5, t, { walk: 1, face: 'normal' }); SET.groundFeet('dan'); }
    else { st('dan', pd, face(pd, cam), t, t > W(37, 'which') - 0.1 ? 'whisper' : 'normal'); if (t > W(37, 'sitting') - 0.2 && t < W(37, 'now', 1) + 0.2) CH.dan.P.Head && CH.dan.P.Head.rotateX(-0.18); }
    return { pd }; }, subs: [
    sp('walk', 0, (A, t) => { const p = A.pd; return { P: p.clone().add(v3(-1.9, 1.7, 1.9)), L: p.clone().add(v3(0.2, 1.3, -0.2)) }; }, { drift: D0 }),
    sp('lens', 'so', (A, t) => { const L = faceL('dan', lerp(0.12, 0.16, sm(W(37, 'so'), W(37, 'which'), t)), 0, 0.06, { drop: 0.15 }); return L; }, { drift: DT }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (the act contract)
  const shots = {}, sub = {};
  for (let i = 26; i <= 37; i++) {
    const ln = LN[i];
    sub[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let k = ln.subs.findIndex(q => q.tag === tag); if (k < 0) k = 0;
      const spec = ln.subs[k], SB = sub[i][k], t = E.CUR.T ?? E.T;
      pre(t, i);
      const A = ln.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      { const gp = gy(P.x, P.z); if (gp !== null && gp !== undefined && P.y < gp + 0.3) P.y = gp + 0.3; }
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln.look;
      look(lk, L);
      if (lk === 'fnight' && SET.night19) SET.night19(1);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      // the drift orbits / cranes around L: never let it take the lens into the ground
      { const Cm = E.camera.position, g2 = gy(Cm.x, Cm.z); if (g2 !== null && g2 !== undefined && Cm.y < g2 + 0.3) { Cm.y = g2 + 0.3; E.camera.updateMatrixWorld(true); } }
      // THE END: black after the last word ("up?") of the film (in-world: a black card on the lens)
      if (i === 37 && t > TM[37].end + 0.04) { const Cm = E.camera; Cm.updateMatrixWorld(true); const f = v3(0, 0, -1).applyQuaternion(Cm.quaternion); BLACK.position.copy(Cm.position).addScaledVector(f, 0.3); BLACK.quaternion.copy(Cm.quaternion); BLACK.visible = true; BLACK.updateMatrixWorld(true); }
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','));
    };
  }
  return { lines: [26, 37], shots, sub };
}