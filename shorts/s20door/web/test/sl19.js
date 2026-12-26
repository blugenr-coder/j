// docs/shotlist.md as runnable sub-shot lists (TEST=sl19): #19 "Never Sit Down" cut on build/timing.json (38 lines, Piper
// placeholder). Camera + staging per line on the REAL #19 world (m19/world19 = town19 + rooms19 + the rooms), the living chairs +
// THE BIG CHAIR rig (m19/chairs19) and the cast (cast19), so every shot's framing, light and blocking can be judged on a still.
// The acts part copies LN[i] (stage + subs) into act1.js (lines 0-12), act2.js (13-25), act3.js (26-37); docs/STAGING.md is the
// pose authority, docs/shotlist.md says where this file differs.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds: the user's own recorded voice replaces the placeholder and these keys re-time with it. Lenses are re-solved every
// frame: each sub-shot has a lens fn (A, t) -> { P, L } on the staged anchors A, written into the sub-shot's P / L before cam(),
// so the engine's beats (crash-ins, pushes) and drift ride on top.
// Run: TEST=sl19 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960              (one still per LINE)
//      one still per SHOT: OUT=<dir> SEGS=1,5 FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s19chair/shotlist/shots19.js
import { chairs19 } from '../story/m19/chairs19.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  E.CAM.cutOffset = 0.03;
  const C = SET.chairs19 || chairs19(E, {}), BIG = C.big, gy = C.ground || SET.gy;
  const MAP = SET.MAP, tw = SET.tw;
  // ------------------------------------------------------------------------------------------------ looks
  const mkLook = (name, base, o) => { const L = E.LOOKS[name] = { ...E.LOOKS[base], ...o }; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); };
  mkLook('fmem', 'froom', { sat: 0.35, con: 1.03, bri: 1.06 });     // 27: the memory inserts (kitchen, hallway), desaturated
  mkLook('fflash', 'froom', { exp: 1.55, bri: 1.12, sat: 0.85 });   // 4: the class-photo flash frame (in-world flash: the room blown out)
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl19: no word ${w} in line ${i}`); };
  const WE = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.e ?? x.s + 0.3; throw new Error(`sl19: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('SL19', k, ...a); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? 0).toFixed(3)}`).join(' ') : 'clear';
  // chairs: cached rig instances (hidden every frame unless posed: chairs19 home()s them)
  const MK = {}; const R = (kind, n = 0) => (MK[kind + n] ||= C.make(kind, { name: `SL19${kind}${n}` }));
  const chair = (kind, n, p, yaw, o = {}) => { const r = R(kind, n); if (!r) return null; const q = p.clone(); q.y = o.y ?? gy(q.x, q.z); return r.pose({ p: q, yaw, t: o.t || 0, ...o, p: q }); };
  const topOf = (kind, n) => { const r = R(kind, n); r.G.updateMatrixWorld(true); return new THREE.Box3().setFromObject(r.G).max.y; };
  // a chair CREEPING (the SCRAPE: shove - pause - shove, front turning toward `at`) from a to b over [t0, t1]
  const creep = (kind, n, a, b, t0, t1, at, t, o = {}) => { const cr = C.creep(t, { path: [a, b], t0, t1, at, ...o }); return chair(kind, n, cr.p, cr.yaw, { ...cr, ...o.pose, t, y: o.y }); };
  // ------------------------------------------------------------------------------------------------ the black (end card: in-world)
  const BLACK = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x000000, depthTest: false, depthWrite: false, name: 'SL19Black' }));
  BLACK.renderOrder = 10000; BLACK.frustumCulled = false; BLACK.visible = false; E.world.add(BLACK);
  // ------------------------------------------------------------------------------------------------ coins (detailed three.js prop)
  const COINS = (() => { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(new THREE.Vector2(u < 0.85 ? 0.11 * u / 0.85 : 0.11 + 0.012 * Math.sin(PI * (u - 0.85) / 0.15), u < 0.85 ? 0.018 : 0.018 + 0.006 * (u - 0.85) / 0.15)); }
      const prof = [new THREE.Vector2(0, -0.012), new THREE.Vector2(0.104, -0.012), new THREE.Vector2(0.11, -0.008), new THREE.Vector2(0.112, 0.008), new THREE.Vector2(0.104, 0.012), new THREE.Vector2(0.09, 0.011), new THREE.Vector2(0.088, 0.009), new THREE.Vector2(0, 0.009)];
      const g = new THREE.LatheGeometry(prof, 28); const m = new THREE.MeshStandardMaterial({ color: 0xe0b44a, metalness: 0.85, roughness: 0.32, name: 'Coin19' });
      const im = new THREE.InstancedMesh(g, m, 90); im.castShadow = true; im.frustumCulled = false; im.visible = false; E.world.add(im); return im; })();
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

  // ================================================================================================ ACT 1 (lines 0-12)
  // L0 THE HOOK, frame 0 MID-ACTION: the tired man in socks already MID-SIT over the red armchair on the rug, knees bent, the
  // cushion lid cracked ~30 deg open under him (the mouth); he sinks on "Because"; the lid can only tease while he is above it
  // (GULP rule); the frame his butt touches (W(1,'gulp') - 0.2) he is gone and the mouth gapes empty, the snap lands ON "GULP".
  // A kitchen stool creeps toward him across the floorboards behind (the SCRAPE).
  const L0A = MAP.LivArm19, LYA = MAP.LivArmYaw19 ?? 0, FWA = v3(Math.sin(LYA), 0, Math.cos(LYA));
  const tGulp1 = () => W(1, 'gulp'), tTouch1 = () => W(1, 'gulp') - 0.2;
  const armchairHook = t => { const g = C.gulp(t, tGulp1(), { touch: tTouch1(), tease: 0.1 });
    const tease = t < tTouch1() ? lerp(0.43, 0.2, sm(W(0, 'because'), tTouch1() - 0.15, t)) * (1 + 0.06 * Math.sin(2 * PI * 3 * t)) : g.lid;
    const cr = t > tGulp1() + 0.6 ? C.creep(t, { path: [L0A.clone(), G(L0A, 0, 0).lerp(MAP.LivDoor19, 0.22)], t0: W(1, 'shoe') - 0.2, t1: W(1, 'shoe') + 3.0, at: MAP.LivDoor19 }) : null;
    const o = chair('armchair', 0, cr ? cr.p : L0A, cr ? cr.yaw : LYA, { ...(cr || {}), lid: tease, squash: g.squash, hop: (cr ? cr.hop : 0) + g.hop, t });
    return { o, g }; };
  const shoe1 = C.shoe('sneaker');
  LN[0] = { look: 'froom', stage: (t) => {
    const { o, g } = armchairHook(t);
    if (!g.gone) { const k = lerp(0.62, 0.86, sm(0, W(0, 'sit'), t)) + 0.14 * sm(W(0, 'chair', 1) - 0.2, tTouch1(), t); SET.midSit('tman', o.seat.clone().add(v3(0, 0.04, 0)), LYA + PI, k, t); }
    creep('stool', 1, LV(2.9, 0, -1.0), LV(1.6, 0, 0.2), -1, W(0, 'eats') + 0.8, L0A, t);
    return { o }; }, subs: [
    sp('hook', 0, (A, t) => mv(L0A.clone().add(v3(3.9, 1.45, 3.0)), L0A.clone().add(v3(0, 0.9, 0.3)), L0A.clone().add(v3(3.3, 1.3, 2.6)), L0A.clone().add(v3(0, 0.85, 0.3)), 0, W(0, 'because'))(t), { drift: DD }),
    sp('sink', 'because', (A, t) => mv(L0A.clone().add(v3(-2.3, 1.15, 3.6)), L0A.clone().add(v3(0.1, 0.85, 0.2)), L0A.clone().add(v3(-1.9, 1.05, 3.1)), L0A.clone().add(v3(0.05, 0.8, 0.25)), W(0, 'because'), tTouch1())(t),
      { drift: DD, beats: [B.push('eats', 0.82, 0.6)] }),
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
    sp('bags', 'they', (A, t) => mv(T3(42.6, 3.9, 1.75), T3(46.6, 7.6, 1.05), T3(43.0, 4.1, 1.7), T3(46.8, 7.6, 1.05), W(2, 'they'), TM[3].start)(t), { drift: DS }),
  ] };
  // L3 THE SQUARE by day: the full red armchair is already halfway up the Big Chair (on its front foot -> the arm), shuffles back,
  // turns, TIPS its mouth into the giant cushion (the Big Chair's lid gapes), rights itself, the lid snaps; "It": the BURP (lid pop,
  // a lump runs under the cushion), the sign in the foreground; the armchair climbing back down
  const climb3 = () => { const t1 = W(3, 'then'), tb = W(3, 'burps'), k = (tb - 0.3 - t1) / (3.79 - 1.0); return { t0: t1 - 1.0 * k, k }; };
  const bigClimb = (t, kind, n, cl, o = {}) => { const c = C.climb(t, { big: BIG, t0: cl.t0, side: o.side ?? 1, k: cl.k }); chair(kind, n, c.p, c.yaw, { pitch: c.pitch, lid: c.lid, t, y: c.p.y, hang: 0 }); return c; };
  LN[3] = { look: 'fday', stage: (t) => { const c = bigClimb(t, 'armchair', 3, climb3()); const bu = BIG.burp(t, W(3, 'burps'));
    BIG.pose({ lid: Math.max(c.bigLid, bu.lid), lump: bu.lump, t }); return {}; }, subs: [
    sp('climb', 'then', (A, t) => mv(T3(97.6, 8.6, 2.4), T3(105.6, 1.6, 3.0), T3(98.2, 8.2, 2.3), T3(105.6, 1.6, 3.3), W(3, 'then'), W(3, 'it'))(t), { drift: DF }),
    sp('burp', 'it', (A, t) => mv(T3(98.6, 7.6, 1.5), T3(106.0, 0.5, 3.6), T3(99.0, 7.3, 1.45), T3(106.0, 0.5, 3.9), W(3, 'it'), TM[4].start)(t), { drift: DF, beats: [B.push('burps', 0.85, 0.7)] }),
  ] };
  // L4 "So we stand.": THE BUS, the driver drives STANDING at the wheel, kids standing in the aisle holding the straps, the seats
  // CHAINED to the floor (one rattles against its chain); "Our": the standing-desk classroom, the class photo from the
  // photographer: EVERYONE ON ONE LEG, arms out, D in the middle, Mia in front; the flash on "leg"; a school chair creeps past the door
  LN[4] = { look: 'froom', lookOf: tag => tag === 'flash' ? 'fflash' : 'froom', stage: (t, tag) => {
    if (tag === 'bus') { if (SET.bus19) SET.bus19({ t }); if (MAP.BusDriver19 && MAP.BusWheel19) SET.standDrive('drv', MAP.BusDriver19, 0, MAP.BusWheel19, t);
      const A3 = MAP.BusAisle19; SET.miaLook({ hair: 'ribbon' });
      st('dan', A3[1], PI * 0 + 0.15, t, 'tired', { waveL: 0 }); st('mia', A3[2], -0.2, t + 0.4, 'normal'); st('v12', A3[0], 0.1, t + 0.8, 'tired');
      chair('bus', 0, G(A3[2], 0.9, 0.3), -PI / 2, { chains: true, rock: 0.04 * Math.sin(t * 17), t }); return {}; }
    const L = MAP.ClassLineup19; const row = [['v1', -2.4, 0], ['t1', -1.2, 0], ['dan', 0, 0], ['v5', 1.2, 0], ['v8', 2.4, 0], ['mia', 0.2, 1.0], ['v12', -1.4, 1.0], ['v14', 1.6, 1.0]];
    SET.miaLook({ hair: 'ribbon' }); for (const [id, x, z] of row) if (CH[id]) SET.oneLeg(id, G(L, x, z), PI, t, { wob: 0.5, face: id === 'dan' ? 'brave' : 'happy' });
    creep('school', 0, G(MAP.ClassDoorOut19, 0, -0.9), G(MAP.ClassDoorOut19, 0, 0.6), TM[4].start, TM[5].start, MAP.ClassDoorIn19, t);
    return {}; }, subs: [
    sp('bus', 0, (A, t) => { const a = MAP.BusAisle19; const d = MAP.BusDriver19; return mv(G(d, 1.75, -0.35, 2.0), G(a[2], -0.4, 0, 1.25), G(d, 1.7, -0.15, 1.95), G(a[2], -0.4, 0.2, 1.25), TM[4].start, W(4, 'our'))(t); }, { drift: DT }),
    sp('photo', 'our', (A, t) => { const L = MAP.ClassLineup19; return { P: L.clone().add(v3(0.3, 2.3, 5.0)), L: L.clone().add(v3(0, 1.1, 0.4)) }; }, { drift: DT }),
    sp('flash', 'everyone', (A, t) => { const L = MAP.ClassLineup19; return { P: L.clone().add(v3(0.3, 2.25, 4.6)), L: L.clone().add(v3(0, 1.1, 0.4)) }; }, { drift: 0, beats: [B.push('leg', 0.9, 0.5)] }),
  ] };
  // L5 dinner, all STANDING at the tall table: Dad asleep standing, swaying, his face lands in the mashed potatoes on "Face"
  // (SPLAT, crash-in), Grandma asleep on her broom by the fridge, a kitchen stool turning toward Dad behind him
  LN[5] = { look: 'froom', stage: (t) => { SET.dad19({ hat: false }); SET.miaLook({ hair: 'ribbon' });
    const tf = W(5, 'face'), k = sm(tf - 0.3, tf + 0.02, t), plate = MAP.KDadPlate19.clone().add(v3(0, 0.08, 0));
    SET.asleepStand('dad', MAP.KDad19, 0, k, t, { plate }); if (SET.potato19) SET.potato19(t > tf ? 1 : 0);
    SET.broomSleep('gma', MAP.KGma19, face(MAP.KGma19, K(3, 0, 4)), t);
    for (const [id, f] of [['dan', 'huge'], ['mom', 'gasp'], ['mia', 'wow']]) { const p = MAP['K' + id[0].toUpperCase() + id.slice(1) + '19']; if (p) st(id, p, face(p, MAP.KTable19.clone().setY(p.y)), t, t > tf ? f : 'normal'); }
    creep('kitchen', 0, MAP.KStoolA19.clone(), MAP.KStoolA19.clone().lerp(MAP.KDad19, 0.25), TM[5].start - 0.5, TM[6].start, MAP.KDad19, t);
    return {}; }, subs: [
    sp('dinner', 0, (A, t) => { const c = MAP.KTable19.clone().setY(MAP.KDad19.y), d = MAP.KDad19.clone().sub(c).setY(0).normalize(), pr = v3(d.z, 0, -d.x);
      return { P: c.clone().addScaledVector(pr, 3.9).addScaledVector(d, 1.0).add(v3(0, 2.0, 0)), L: c.clone().addScaledVector(d, 0.45).add(v3(0, 1.15, 0)) }; }, { drift: D0, beats: [B.crashIn('face', 0.6, { lead: 0.05, dur: 0.25 })] }),
  ] };
  // L6 the kitchen: Daniel (glasses, blue hoodie) waves at the lens on "I'm"; "And": the lens pans right to Mia (red ribbon), who
  // grabs a kitchen stool two-handed and spins it UPSIDE DOWN on "flips"; PLANT 1: it goes LIMP (legs still, lid sagging); nobody looks
  const SPK = () => MAP.KStoolB19, SYK = () => cface(MAP.KStoolB19, MAP.KDan19) + 0.4;
  const flip6 = () => ({ a: W(6, 'flips') - 0.35, b: W(6, 'down') + 0.05 });
  const kStool = (t, o = {}) => { const sp_ = G(SPK()), sy = SYK(), f6 = flip6();
    if (o.back !== undefined) { const fl = C.flip(t, -10, { back: o.back }); return chair('kitchen', 1, sp_, sy, { flip: fl.flip, shiver: fl.shiver, lift: fl.lift, ...(t < o.back ? C.limp(t, f6.b, 'kitchen') : {}), t }); }
    if (t < f6.a) return chair('kitchen', 1, sp_, sy, { t });
    if (t < f6.b) { const seat = R('kitchen', 1).seatW({ p: sp_, yaw: sy }); const mp = G(sp_, 0, 0.8), f = SET.flipSpin('mia', seat, face(mp, sp_), sm(f6.a, f6.b, t), t); chair('kitchen', 1, sp_, sy, { about: { pivot: f.pivot, axis: f.axis, angle: f.angle }, t }); return null; }
    return chair('kitchen', 1, sp_, sy, { flip: 1, ...C.limp(t, f6.b, 'kitchen'), squash: t < f6.b + 0.35 ? 0.12 * Math.sin(PI * (t - f6.b) / 0.35) : 0, t }); };
  LN[6] = { look: 'froom', stage: (t) => { SET.miaLook({ hair: 'ribbon' });
    const pd = G(SPK(), 1.55, -0.6); SET.waveBye('dan', pd, face(pd, G(SPK(), 4.0, 2.2)), t); SET.groundFeet('dan');
    kStool(t); const f6 = flip6(); if (t >= f6.b || t < f6.a) { const mp = G(SPK(), 0, 0.85); st('mia', mp, face(mp, SPK()) + (t > f6.b + 0.3 ? 0.5 : 0), t, t > f6.b ? 'happy' : 'grin'); }
    creep('stool', 3, K(-2.0, 0, -2.6), K(-1.4, 0, -1.9), TM[6].start, TM[7].start, pd, t);
    return { pd }; }, subs: [
    sp('wave', 0, (A, t) => { const s = SPK(); const a = { P: s.clone().add(v3(3.9, 1.75, 1.6)), L: s.clone().add(v3(1.5, 1.35, -0.6)) }, b = { P: s.clone().add(v3(3.2, 1.6, 1.9)), L: s.clone().add(v3(0.35, 0.9, 0.2)) };
      const k = eio((t - W(6, 'and') + 0.1) / 0.55); return { P: a.P.lerp(b.P, k), L: a.L.lerp(b.L, k) }; }, { drift: D0 }),
  ] };
  // L7 "They look sad": Mia crouches and pats the upside-down stool's leg, pouting (low angle); "MIA": Mom in the hall door, Dad and
  // Daniel shout it together (crash-in on "put"); THEN Mom flips it back upright on "back" and it SHIVERS awake
  const tBack7 = () => W(7, 'back') + 0.15;
  LN[7] = { look: 'froom', stage: (t, tag) => { SET.miaLook({ hair: 'ribbon' });
    kStool(t, { back: tBack7() });
    const mp = G(SPK(), 0.15, 0.8); st('mia', mp, face(mp, SPK()), t, tag === 'sad' ? 'lip' : 'offended'); if (tag === 'sad') SET.reachTo('mia', 'ArmR', G(SPK(), 0, 0.15, 0.55));
    const pm = G(SPK(), -0.95, -0.55); if (t < tBack7() - 0.1) SET.shout('mom', pm, face(pm, mp), t); else { st('mom', pm, face(pm, SPK()), t, 'scream'); SET.reachTo('mom', 'ArmR', G(SPK(), 0, 0, 0.55)); }
    if (tag === 'shout') { const pd = G(SPK(), 0.55, -1.35); SET.shout('dan', pd, face(pd, mp), t + 0.3); SET.dad19({ hat: false }); const pdd = G(SPK(), 0.9, -1.6); SET.shout('dad', pdd, face(pdd, mp), t + 0.6); }
    creep('stool', 3, K(-1.4, 0, -1.9), K(-0.9, 0, -1.3), TM[7].start, TM[8].start, mp, t);
    return { mp }; }, subs: [
    sp('sad', 0, (A, t) => { const s = SPK(); return mv(s.clone().add(v3(1.9, 0.85, 1.3)), s.clone().add(v3(0.0, 0.65, 0.2)), s.clone().add(v3(1.65, 0.8, 1.15)), s.clone().add(v3(0.0, 0.68, 0.25)), TM[7].start, W(7, 'mia'))(t); }, { drift: DD }),
    sp('shout', 'mia', (A, t) => { const s = SPK(); return { P: s.clone().add(v3(3.3, 1.75, 0.3)), L: s.clone().add(v3(-0.2, 1.05, -0.35)) }; }, { drift: D0, beats: [B.crashIn('put', 0.62, { lead: -0.03, dur: 0.22 }), B.push('back', 0.9, 0.5)] }),
  ] };
  // L8 THE BAKERY: Mia at the counter, Daniel beside her, the baker behind it; she yawns hugely on "yawned"; "SCRAPE" (crash-in): the
  // MINT hero stool slides out from the window ledge and stops right behind her knees; her knees bend on "knees"
  const MB = () => MAP.Mia19Bakery, HSEAT = () => G(MB(), 0, 0.45);
  const tSlide8 = () => W(8, 'scrape') - 0.05;
  const heroStool8 = (t) => { const s = C.slide(t, { from: G(MAP.StoolB19), to: HSEAT(), t0: tSlide8(), dur: 0.5, at: MB() }); return chair('hero', 0, s.p, s.yaw, { ...s, t }); };
  LN[8] = { look: 'froom', stage: (t, tag) => { SET.miaLook({ hair: 'ribbon' }); const m = G(MB());
    if (t < W(8, 'a') - 0.1) SET.yawn('mia', m, 0, sm(W(8, 'yawned') - 0.25, W(8, 'yawned') + 0.2, t) * (1 - sm(W(8, 'scrape'), W(8, 'scrape') + 0.4, t)), t);
    else SET.midSit('mia', HSEAT().setY(R('hero', 0).seatW({ p: HSEAT(), yaw: 0 }).y), 0, 0.28 * sm(W(8, 'knees') - 0.3, W(8, 'knees') + 0.1, t), t);
    st('dan', G(m, -0.95, -0.1), 0.4, t, 'normal'); st('baker', MAP.Baker19, 0, t, 'happy');
    heroStool8(t); chair('stool', 4, G(MAP.StoolA19), 0, { t, rock: 0.03 * Math.sin(t * 2.3) });
    return { m }; }, subs: [
    sp('yawn', 'at', (A, t) => { const m = MB(); return mv(G(m, 3.5, -0.45, 1.65), G(m, -0.4, 0.35, 1.0), G(m, 3.2, -0.35, 1.55), G(m, -0.3, 0.4, 0.95), TM[8].start, W(8, 'scrape'))(t); }, { drift: D0 }),
    sp('scrape', 'scrape', (A, t) => { const m = MB(); return { P: G(m, 2.8, 0.15, 1.15), L: G(m, 0, 0.3, 0.6) }; }, { drift: DD, beats: [B.crashIn([8, 'scrape'], 0.65, { lead: -0.02, dur: 0.22 })] }),
  ] };
  // L9 THE CATCH: Daniel in front of her grabs Mia by both hands one inch above the cushion; he heaves her up a hand's width as the
  // lid gapes and SNAPS ON "GULP" (crash-in) on her trailing red ribbon; "It": low on the stool: the ribbon tail sticking out of the
  // seam, Mia's hair loose (cast19 swaps it on "gulp"), her hand on her head
  const tG9 = () => W(9, 'gulp');
  LN[9] = { look: 'froom', stage: (t, tag) => { const m = G(MB()); const seat = HSEAT();
    const g = C.gulp(t, tG9(), { touch: tG9() - 0.32, tease: 0.08 }); const o = chair('hero', 0, seat, 0, { lid: g.lid, squash: g.squash, hop: g.hop, t });
    const gap = 0.025 + 0.32 * sm(tG9() - 0.5, tG9() - 0.3, t);
    if (tag === 'ate') { st('mia', G(m, 0.05, -0.55), 0.25, t, 'tears'); SET.reachTo('mia', 'ArmR', head('mia').add(v3(0, 0.3, 0.05))); st('dan', G(m, -1.0, -0.6), 0.6, t, 'huge'); }
    else SET.catchUnder('dan', 'mia', o.seat, 0, sm(W(9, 'i') - 0.4, W(9, 'above'), t), t, { gap });
    if (t > tG9() - 0.02) { const P = o.lidEdge.clone().add(v3(0, -0.01, 0.02)); SET.bowProp(P, new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0, 0.3)), { s: 1 }); }
    chair('stool', 4, G(MAP.StoolA19), 0.1, { t, rock: 0.03 * Math.sin(t * 2.3) });
    return { o }; }, subs: [
    sp('catch', 0, (A, t) => { const m = MB(); return mv(G(m, 3.2, 0.1, 1.35), G(m, -0.2, 0.0, 0.95), G(m, 2.8, 0.15, 1.25), G(m, -0.2, 0.05, 0.9), TM[9].start, tG9())(t); }, { drift: DD, beats: [B.crashIn('gulp', 0.62, { lead: -0.02, dur: 0.2 })] }),
    sp('ate', 'it', (A, t) => { const s = HSEAT(); return mv(s.clone().add(v3(1.85, 0.95, 1.05)), s.clone().add(v3(-0.2, 0.75, -0.55)), s.clone().add(v3(1.6, 0.85, 0.9)), s.clone().add(v3(-0.2, 0.7, -0.5)), W(9, 'it'), TM[10].start)(t); }, { drift: DD }),
  ] };
  // L10 Mia, offended (loose hair), grabs the hero stool and FLIPS it; PLANT 2: it stops dead, mouth up; "offended": a half-second
  // insert: Daniel's eyes NARROW on the limp stool (no line); "MIA" (2nd): the baker, round the counter, shouts it (crash-in) and
  // flips it back upright on "back": it SHIVERS awake
  const flip10 = () => ({ a: W(10, 'flipped') - 0.3, b: W(10, 'offended') - 0.05 }), tBack10 = () => W(10, 'back') + 0.12;
  const heroFlip10 = t => { const sp_ = HSEAT(), f = flip10();
    if (t < f.a) return chair('hero', 0, sp_, 0, { t });
    if (t < f.b) { const seat = R('hero', 0).seatW({ p: sp_, yaw: 0 }), mp = G(sp_, 0, -0.75), r = SET.flipSpin('mia', seat, face(mp, sp_), sm(f.a, f.b, t), t, { face: 'offended' });
      chair('hero', 0, sp_, 0, { about: { pivot: r.pivot, axis: r.axis, angle: r.angle }, t }); return 'held'; }
    const fl = C.flip(t, -10, { back: tBack10() }); return chair('hero', 0, sp_, 0, { flip: fl.flip, shiver: fl.shiver, lift: fl.lift, squash: t < f.b + 0.35 ? 0.12 * Math.sin(PI * (t - f.b) / 0.35) : 0, t }); };
  LN[10] = { look: 'froom', stage: (t, tag) => { SET.miaLook({ hair: 'loose' }); const r = heroFlip10(t), sp_ = HSEAT();
    if (r !== 'held') SET.foldArms('mia', G(sp_, -0.35, -0.75), face(G(sp_, -0.35, -0.75), sp_) + 0.5, t, { face: 'offended' });
    st('dan', G(sp_, -1.25, -1.05), face(G(sp_, -1.25, -1.05), sp_), t, t > W(10, 'offended') - 0.1 ? 'narrow' : 'normal');
    const pb = G(sp_, 0.9, -0.95); if (tag === 'back' && t > tBack10() - 0.1) { st('baker', pb, face(pb, sp_), t, 'scream'); SET.reachTo('baker', 'ArmR', sp_.clone().add(v3(0, 0.6, 0))); }
    else if (tag === 'back') SET.shout('baker', pb, face(pb, G(sp_, -0.35, -0.75)), t); else st('baker', MAP.Baker19, 0.2, t, 'normal');
    chair('stool', 4, G(MAP.StoolA19), 0.2, { t, rock: 0.03 * Math.sin(t * 2.3) });
    return {}; }, subs: [
    sp('flip', 0, (A, t) => { const s = HSEAT(); return mv(s.clone().add(v3(2.7, 1.45, 1.6)), s.clone().add(v3(-0.2, 0.75, -0.4)), s.clone().add(v3(2.4, 1.35, 1.45)), s.clone().add(v3(-0.15, 0.72, -0.4)), TM[10].start, W(10, 'offended'))(t); }, { drift: D0 }),
    sp('narrow', 'offended', (A, t) => faceL('dan', 0.13, -35, 0.04), { drift: DD }),
    sp('back', 'mia#1', (A, t) => { const s = HSEAT(); return { P: s.clone().add(v3(-0.7, 1.6, 2.7)), L: s.clone().add(v3(0.3, 1.0, -0.5)) }; }, { drift: D0, beats: [B.crashIn('put', 0.62, { lead: -0.03, dur: 0.22 })] }),
  ] };
  // L11 THE HALLWAY: Daniel out of gym on JELLY LEGS toward the lens (knees knocking), the lens pulling back; "Three": three school
  // chairs slide out of the classroom door behind him, after him (SCRAPE SCRAPE)
  const dan11 = t => H(0.1, 0, lerp(-1.4, 2.4, clamp((t - TM[11].start) / (TM[12].start - TM[11].start))));
  const hall3 = (t, dz) => { const t0 = W(11, 'three') - 0.6; for (const [k, x, z] of [[0, -0.8, 0.9], [1, 0.9, 0.2], [2, 0.05, -0.8]]) {
      const end = H(x, 0, -2.2 + z + dz); creep('school', 4 + k, H(2.6, 0, -4.4 + 0.5 * k), end, t0 + 0.12 * k, t0 + 2.4 + 0.12 * k, H(0.1, 0, 3), t, { step: 0.38 }); } };
  LN[11] = { look: 'froom', stage: (t) => { const p = dan11(t); SET.jelly('dan', p, PI, t, { dist: (t - TM[11].start) * 1.1 }); hall3(t, 0); return { p }; }, subs: [
    sp('jelly', 0, (A, t) => { const p = dan11(t); return { P: p.clone().add(v3(-1.3, 1.45, 3.3)), L: p.clone().add(v3(0.6, 0.85, -2.2)) }; }, { drift: D0, beats: [B.push('three', 0.85, 0.9)] }),
  ] };
  // L12 PLANT 3: Daniel walks backwards on jelly legs; every chair in the hall creeps after him (six now) EXCEPT the three
  // upside-down ones by the far classroom door, dead still (Mia flipped them that morning); "except": the lens pushes onto them;
  // "The" (2nd): Daniel points at them, shouting
  const dan12 = t => H(0.0, 0, lerp(2.4, 3.3, sm(TM[12].start, W(12, 'the', 1), t)));
  const hallFlipped = t => { MAP.HallFlip19.forEach((p, k) => chair('school', 10 + k, p, PI / 2 + 0.3 * (k - 1), { flip: 1, ...C.limp(t, -5, 'school'), t })); };
  const hall6 = t => { const t0 = TM[12].start - 0.4; for (const [k, x, z] of [[0, -0.8, 0.9], [1, 0.9, 0.2], [2, 0.05, -0.8], [3, -1.6, -2.4], [4, 1.5, -2.9], [5, -0.4, -4.2]]) {
      const a = k < 3 ? H(x, 0, -2.2 + z) : H(x, 0, -4.0 + z), b = a.clone().add(v3(0, 0, 1.6)); creep('school', 4 + k, a, b, t0 + 0.1 * k, TM[13].start + 0.3, H(0, 0, 4), t, { step: 0.45 }); } };
  LN[12] = { look: 'froom', stage: (t, tag) => { const p = dan12(t); hallFlipped(t); hall6(t);
    if (tag === 'point') SET.point19('dan', p, PI * 0 + 0.35, H(2.75, 0.4, -4.9), t, { face: 'scream' }); else SET.jelly('dan', p, 0, t, { dist: (t - TM[12].start) * 0.7, back: true }); return { p }; }, subs: [
    sp('every', 0, (A, t) => { const a = { P: H(-2.7, 2.1, 6.4), L: H(0.9, 0.5, -2.6) }, b = { P: H(-1.6, 1.8, 4.6), L: H(2.3, 0.45, -4.6) }; const k = eio((t - W(12, 'except') + 0.1) / 0.9); return { P: a.P.lerp(b.P, k), L: a.L.lerp(b.L, k) }; }, { drift: DF }),
    sp('point', 'the#1', (A, t) => ({ P: H(-0.6, 1.65, 4.4), L: H(2.2, 1.0, -1.2) }), { drift: D0, beats: [B.push('move', 0.88, 0.6)] }),
  ] };

  // ================================================================================================ ACT 2 (lines 13-25)
  // L13 the teacher at her standing desk, arms folded, sighs on "sighed" (head drops); "Daniel": she waves it off; behind her a
  // school chair creeps a stud closer
  LN[13] = { look: 'froom', stage: (t) => { const p = MAP.ClassTeacher19; SET.foldArms('tchr', p, face(p, CL(0, 0, 3)), t, { sigh: sm(W(13, 'sighed') - 0.2, W(13, 'sighed') + 0.3, t), wave: t > W(13, 'chairs') ? 1 : 0 });
    creep('school', 1, G(p, 1.6, -1.6), G(p, 1.05, -1.05), TM[13].start, TM[14].start, p, t);
    st('dan', G(p, 2.4, 2.2), face(G(p, 2.4, 2.2), p), t, 'worried'); return {}; }, subs: [
    sp('tchr', 0, (A, t) => { const p = MAP.ClassTeacher19; return mv(G(p, 2.2, 3.4, 1.8), G(p, 0.4, 0, 1.45), G(p, 1.8, 3.0, 1.75), G(p, 0.4, -0.2, 1.4), TM[13].start, TM[14].start)(t); }, { drift: D0, beats: [B.push('chairs', 0.88, 0.9)] }),
  ] };
  // L14 THE BATHROOM: Daniel bursts in and leans on the sink, panting; "The": the toilet seat LIFTS by itself like a mouth; "Nope":
  // his flat stare at it
  LN[14] = { look: 'froom', stage: (t, tag) => { const u = sm(W(14, 'the') + 0.1, W(14, 'lifted') + 0.45, t); if (SET.toilet19) SET.toilet19({ lid: u, seat: 0.8 * u, t, chatter: u > 0.05 && u < 0.99 ? 1 : 0 });
    if (tag === 'nope') { const p = BA(0.05, 0, -0.35); st('dan', p, face(p, MAP.BathToilet19), t, 'flat'); } else SET.leanSink('dan', MAP.BathSink19, 0, 0.92, t);
    return {}; }, subs: [
    sp('sink', 0, (A, t) => mv(BA(1.35, 2.15, 1.5), BA(-0.55, 1.0, -0.95), BA(1.2, 2.0, 1.3), BA(-0.7, 0.85, -1.05), TM[14].start, W(14, 'nope'))(t), { drift: DT }),
    sp('nope', 'nope', (A, t) => ({ P: BA(-1.45, 1.75, 1.05), L: BA(-0.2, 1.2, -0.75) }), { drift: DT }),
  ] };
  // L15 OUR PORCH at golden hour (design still 0): Dad trudges up the path after a 12-hour shift: hard hat, work boots, two heavy
  // grocery bags, swaying, eyes half shut; Daniel + Mia on the path; the porch swing on its chains to frame left, swinging a little;
  // "Swaying": closer, he reaches the steps
  const dadPath = t => T3(36.0, lerp(-8.4, -10.0, sm(TM[15].start, TM[16].start, t)));
  const swingHung = (t, o = {}) => { const p = MAP.Swing.clone(); p.y = MAP.PorchDeckY ?? 0.585; return chair('swing', 0, p, MAP.SwingYaw19 ?? 0, { y: p.y, hang: 1, chainA: 0.06 * Math.sin(t * 1.3) + (o.a || 0), t }); };
  LN[15] = { look: 'fgold', stage: (t) => { SET.dad19({ hat: true }); swingHung(t, { a: 0.05 * sm(W(15, 'swaying'), TM[16].start, t) });
    const p = dadPath(t); const r = SET.carryBags('dad', p, face(p, T3(36, -14)) + 0.12 * Math.sin(t * 1.6), t, { face: 'tired', shake: 0.35 }); if (r && r.place) r.place();
    st('dan', T3(34.4, -8.2), face(T3(34.4, -8.2), p), t, 'worried'); st('mia', T3(37.7, -8.3), face(T3(37.7, -8.3), p), t + 0.5, 'worried'); return { p }; }, subs: [
    sp('home', 0, (A, t) => mv(T3(32.4, -5.6, 2.0), T3(35.6, -10.2, 1.4), T3(32.9, -6.0, 1.95), T3(35.7, -10.6, 1.4), TM[15].start, W(15, 'swaying'))(t), { drift: DS }),
    sp('sway', 'swaying', (A, t) => { const p = dadPath(t); return { P: p.clone().add(v3(1.2, 1.85, 3.6)), L: p.clone().add(v3(0.0, 1.4, -0.6)) }; }, { drift: D0, beats: [B.push('groceries', 0.88, 0.8)] }),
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
    sp('swing', 0, (A, t) => ({ P: tw(37.6, DK() + 0.75, -10.1), L: tw(34.4, DK() + 0.85, -12.5) }), { drift: DD, beats: [B.crashIn([16, 'scrape'], 0.62, { lead: -0.02, dur: 0.22 })] }),
  ] };
  // L17 THE TUG OF WAR (side wide, the swing behind): Daniel grabs Dad's arm and pulls, Mia grabs Daniel's hoodie and pulls, all three
  // leaning; "His": Dad's knees give out
  const swingBehind = (t, o = {}) => chair('swing', 0, tw(34.2, DK(), -12.3), cface(tw(34.2, 0, -12.3), DAD16()), { y: DK(), hang: 0, unhookL: 1, unhookR: 1, hop: -0.56, rock: 0.04 * Math.sin(t * 3), t, ...o });
  LN[17] = { look: 'fgold', stage: (t) => { SET.dad19({ hat: true }); SET.miaLook({ hair: 'loose' }); swingBehind(t);
    const r = SET.tug('dad', 'dan', 'mia', DAD16(), -PI / 2, 0.55 * sm(W(17, 'his') - 0.1, W(17, 'out') + 0.3, t), t, { gy: () => DK() }); return {}; }, subs: [
    sp('tug', 0, (A, t) => mv(tw(36.0, 2.0, -7.7), tw(35.9, 1.35, -12.2), tw(35.9, 1.95, -8.1), tw(35.8, 1.3, -12.2), TM[17].start, TM[18].start)(t), { drift: D0, beats: [B.push('his', 0.86, 0.9)] }),
  ] };
  // L18 the swing slides in under Dad's buckling knees; the frame his butt meets the cushion he is GONE, the mouth gapes, SNAPS on
  // "GULP" (crash-in); "Just": low on the boards: his hard hat rolls to a stop; "And": ONE WORK BOOT pops out of the seam
  const tG18 = () => W(18, 'gulp'), tT18 = () => W(18, 'gulp') - 0.3;
  const swing18 = t => { const sl = C.slide(t, { from: tw(34.2, DK(), -12.3), to: tw(34.75, DK(), -12.2), t0: W(18, 'the') + 0.05, dur: 0.45, at: DAD16() }); sl.p.y = DK();
    const g = C.gulp(t, tG18(), { touch: tT18(), tease: 0.1 }); return chair('swing', 0, sl.p, cface(sl.p, DAD16()), { y: DK(), hang: 0, unhookL: 1, unhookR: 1, hop: -0.56 + g.hop, lid: g.lid, squash: g.squash, t }); };
  const boot18 = C.shoe('boot');
  LN[18] = { look: 'fgold', stage: (t, tag) => { SET.miaLook({ hair: 'loose' }); const o = swing18(t);
    if (t < tT18()) { SET.dad19({ hat: true }); SET.midSit('dad', o.seat, -PI / 2, sm(W(18, 'the'), tT18(), t), t, { gy: () => DK(), face: 'tired2' }); }
    else { SET.dad19({ hat: false }); const hp = tw(35.7, DK(), -11.75); const u = sm(tT18(), tT18() + 0.5, t); SET.hatProp(hp.clone().add(v3(-0.5 * (1 - u), 0.35 * Math.sin(PI * u), 0)), 0.6 + 2 * u, { tip: 1.3 }); }
    const from = o.seat.clone().add(v3(0.25, -0.1, 0.4)); boot18.pose(C.drop(t, W(18, 'and') - 0.12, { from, to: tw(36.2, DK(), -11.55), yaw: -0.5, h: 0.45 }));
    st('dan', tw(37.0, DK(), -12.3), face(tw(37.0, 0, -12.3), o.seat), t, t > tT18() ? 'huge' : 'brave', { y: DK() }); st('mia', tw(37.8, DK(), -12.0), face(tw(37.8, 0, -12.0), o.seat), t + 0.4, t > tT18() ? 'fright' : 'worried', { y: DK() });
    return { o }; }, subs: [
    sp('slide', 0, (A, t) => ({ P: tw(36.7, 1.85, -8.0), L: tw(35.2, 1.05, -12.1) }), { drift: D0, beats: [B.crashIn('gulp', 0.62, { lead: -0.02, dur: 0.2 })] }),
    sp('hat', 'just', (A, t) => mv(tw(37.9, DK() + 1.15, -9.4), tw(35.6, DK() + 0.3, -12.0), tw(37.6, DK() + 1.05, -9.7), tw(35.7, DK() + 0.25, -11.9), W(18, 'just'), TM[19].start)(t), { drift: DD }),
  ] };
  // L19 the swing waddles off the porch, down the path and EAST along the north walk (chains clinking), the Big Chair on the skyline
  // at the end of Main Street (design still 6); "The" (2nd): the square, the swing climbs the Big Chair and tips in: BURP, the
  // trumpet in its seam toots
  const climb19 = () => { const t1 = W(19, 'the', 1), tb = W(19, 'burped'), k = (tb - 0.3 - t1) / (3.79 - 1.3); return { t0: t1 - 1.3 * k, k }; };
  LN[19] = { look: 'fgold', stage: (t, tag) => {
    if (tag === 'burp') { const c = bigClimb(t, 'swing', 1, climb19(), { side: -1 }); const bu = BIG.burp(t, W(19, 'burped')); BIG.pose({ lid: Math.max(c.bigLid, bu.lid), lump: bu.lump, toot: sm(W(19, 'burped'), W(19, 'burped') + 0.2, t) * (1 - sm(TM[19].end + 0.3, TM[19].end + 0.6, t)), t }); return {}; }
    const t0 = W(18, 'and') + 0.9, path = [tw(34.75, DK(), -12.2), T3(36, -10.2), T3(36, -7.0), T3(70, -6.6)];
    const cr = C.waddle(t, { path, t0, t1: t0 + 14 }); chair('swing', 0, cr.p, cr.yaw, { ...cr, hang: 0, unhookL: 1, unhookR: 1, hop: -0.56 + cr.hop * 3, t }); return {}; }, subs: [
    sp('roll', 0, (A, t) => ({ P: T3(33.4, -7.9, 2.2), L: T3(104, 0, 3.2) }), { drift: DS }),
    sp('burp', 'the#1', (A, t) => ({ P: T3(98.8, -8.6, 2.5), L: T3(106.0, -1.6, 3.4) }), { drift: DF, beats: [B.push('burped', 0.86, 0.7)] }),
  ] };
  // L20 NIGHT, the living room: Mia on the floor holding Dad's hard hat to her chest; all round her the chairs creep, upright; she
  // does not flip one; a quiet beat (the slowest push of the film)
  LN[20] = { look: 'fnightin', stage: (t) => { if (SET.night19in) SET.night19in(1); SET.miaLook({ hair: 'loose' }); const p = MAP.LivMia19; const h = SET.holdHat('mia', p, face(p, LV(2.6, 0, 5.6)), t, { floor: true }); if (h && h.P) SET.hatAt(h.P, h.Q);
    const t0 = TM[20].start - 0.5, t1 = TM[21].start;
    creep('armchair', 0, LV(-3.0, 0, 1.0), LV(-2.3, 0, 1.6), t0, t1, p, t); creep('stool', 1, LV(1.8, 0, 1.0), LV(1.2, 0, 1.5), t0 + 0.3, t1, p, t); creep('kitchen', 1, LV(-1.9, 0, 4.2), LV(-1.4, 0, 3.7), t0 + 0.15, t1, p, t);
    return { p }; }, subs: [
    sp('hat', 0, (A, t) => { const p = MAP.LivMia19; return mv(p.clone().add(v3(2.4, 1.85, 3.6)), p.clone().add(v3(0, 0.6, 0)), p.clone().add(v3(2.0, 1.7, 3.1)), p.clone().add(v3(0, 0.55, 0)), TM[20].start, TM[21].start)(t); }, { drift: DT }),
  ] };
  // L21 MIDNIGHT, the moonlit square (design still 2): Daniel + Mia tiptoe in from Main Street; a bench at the edge of the square
  // twitches toward them; "The" (2nd): the Big Chair SNORES, its cushion rising and falling (the kids small in front)
  const kids21 = t => { const d = (t - TM[21].start) * 0.55; SET.sneak('dan', T3(91.5 + d, 3.6), -PI / 2, d, t); SET.sneak('mia', T3(90.4 + d, 4.2), -PI / 2, d, t + 0.4); };
  LN[21] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); kids21(t); BIG.pose({ breathe: 1, t });
    chair('bench', 2, T3(86.5, 9.8), cface(T3(86.5, 9.8), T3(92, 4)) + 0.12 * Math.sin(PI * sm(W(21, 'square') - 0.1, W(21, 'square') + 0.25, t)), { rock: 0.05 * Math.sin(PI * 2 * sm(W(21, 'square') - 0.1, W(21, 'square') + 0.35, t)), t });
    return {}; }, subs: [
    sp('sneak', 0, (A, t) => mv(T3(86.6, 10.8, 3.1), T3(100, -0.5, 2.0), T3(87.4, 10.2, 3.0), T3(100, -0.5, 2.1), TM[21].start, W(21, 'the', 1))(t), { drift: DF }),
    sp('snore', 'the#1', (A, t) => ({ P: T3(96.5, 6.8, 1.55), L: T3(106.0, 0, 3.0) }), { drift: DF, beats: [B.push('snored', 0.88, 0.8)] }),
  ] };
  // L22 the stage (design still 7): Daniel steps onto the odd-coloured plank, it SQUEAKS (dips); "Two": crash-in on the Big Chair's
  // BUTTON EYES popping open with a glint on "opened"
  LN[22] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' });
    if (plank && t > W(22, 'squeaky') - 0.1) plank.position.y = plankY - 0.018;
    const p = MAP.Squeak.clone(); SET.tiptoe('dan', p, -PI / 2 + 0.6, 0.3, t, { face: t > W(22, 'board') ? 'huge' : 'whisper' }); SET.groundFeet('dan');
    st('mia', tw(90.6, 0.82, -15.4), -PI / 2 + 0.7, t + 0.3, 'fright', { y: MAP.Squeak.y });
    const e = BIG.eyes(t, W(22, 'opened') - 0.08); BIG.pose({ ...e, breathe: t < W(22, 'opened') ? 1 : 0, t }); return {}; }, subs: [
    sp('step', 0, (A, t) => ({ P: tw(88.6, 2.9, -17.4), L: tw(98, 2.0, -6.5) }), { drift: D0 }),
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
  const STREET = { main: (s, k) => T3(60 - 7 * k, Math.cos(s.a) * 2.2), east: (s, k) => T3(140 + 6 * k, Math.sign(Math.cos(s.a) || 1) * 2.4), north: (s, k) => T3(100 + Math.sin(s.a) * 2.2, -60 - 6 * k), south: (s, k) => T3(100 + Math.sin(s.a) * 2.2, 60 + 6 * k) };
  const MOUTH = { main: s => T3(78, Math.cos(s.a) * 3.0), east: s => T3(112, Math.sign(Math.cos(s.a) || 1) * 6.5), north: s => T3(100 + Math.sin(s.a) * 3, -26), south: s => T3(100 + Math.sin(s.a) * 3, 26) };
  const RANK = {}; for (const s of SLOTS) { const st_ = streetOf(s); RANK[st_] = RANK[st_] || 0; s.street = st_; s.rank = RANK[st_]++; }
  const D23 = 6.5;   // the ring's first stop (line 24 start)
  const ringIn = (t, o = {}) => { const t0 = TM[23].start - 2.0, t1 = TM[24].start - 0.2;
    for (const s of SLOTS) { const end = ringP(-1, s, [{ t: -1, d: D23 }]).p; const st_ = s.street, a = STREET[st_](s, s.rank), m = MOUTH[st_](s);
      const kind = s.kind, u0 = t0 + 0.35 * s.rank + 0.11 * s.i;
      const cr = C.waddle(t, { path: [a, m, end], t0: u0, t1: t1 + 0.12 * s.i, at: o.atEnd ? TRAP : undefined });
      R(kind, 30 + s.i).pose({ ...cr, t, yaw: t > t1 + 0.12 * s.i ? cface(cr.p, TRAP) : cr.yaw }); } };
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
  // L23 every chair in town rolls in (night): "Every": the high wide from over the stage: columns waddling in from all four
  // streets; "Couches": Main Street from the square's west edge; "Benches": North Street; "The dentist chair": East Street past the
  // Big Chair; "High chairs": South Street
  LN[23] = { look: 'fnight', stage: (t) => { SET.night19(1); ringIn(t); BIG.pose({ eyes: 1, t }); return {}; }, subs: [
    sp('every', 0, (A, t) => mv(T3(84, -16, 9.5), T3(99, 2, 0), T3(85, -15, 8.8), T3(99, 2, 0), TM[23].start, W(23, 'couches'))(t), { drift: DF }),
    sp('couch', 'couches', (A, t) => ({ P: T3(81.5, 6.5, 1.9), L: T3(66, -1.0, 1.1) }), { drift: DS }),
    sp('bench', 'benches', (A, t) => ({ P: T3(106.5, -22.5, 1.9), L: T3(100, -40, 1.1) }), { drift: DS }),
    sp('dentist', 'the', (A, t) => ({ P: T3(110.5, 9.5, 2.3), L: T3(122, 2, 1.0) }), { drift: DS }),
    sp('high', 'high', (A, t) => ({ P: T3(94.0, 22.5, 1.8), L: T3(100, 40, 1.0) }), { drift: DS }),
  ] };
  // L24 SCRAPE (crash-in): the ring closes (r ~ 8 -> 5.5 -> 3.8 -> 2.6 -> 1.75) shove by shove on "SCRAPE", "SCRAPE", "Closer",
  // "touched"; "Until": the 2-shot, Daniel + Mia back to back, the ring of chair fronts all round, the Big Chair's eyes behind
  const kidsRing = (t, o = {}) => SET.backToBack('dan', 'mia', TRAP, 0.6, t, { fa: 'huge', fb: 'fright', ...o });
  LN[24] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); ring(t);
    if (tag === 'b2b') kidsRing(t); else { SET.miaLook({ hair: 'loose' }); kidsRing(t); } BIG.pose({ eyes: 1, t }); return {}; }, subs: [
    sp('ring', 0, (A, t) => mv(G(TRAP, -8.5, 9.0, 8.0), G(TRAP, 0.6, 0, 0.3), G(TRAP, -6.4, 6.8, 5.6), G(TRAP, 0.4, 0, 0.6), TM[24].start, W(24, 'until'))(t), { drift: DF, beats: [B.crashIn([24, 'scrape'], 0.7, { lead: 0.0, dur: 0.25 })] }),
    sp('b2b', 'until', (A, t) => ({ P: G(TRAP, -3.2, 3.7, 2.5), L: G(TRAP, 0, 0, 1.1) }), { drift: DD, beats: [B.push('touched', 0.88, 0.6)] }),
  ] };
  // L25 Mia's knees BUCKLE; Daniel right behind her holds her up by the shoulders, his own legs shaking (jelly); the Big Chair
  // looms behind with its eyes open (design still 3); a bench at the front of the ring slides an inch closer
  LN[25] = { look: 'fnight', stage: (t) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); const p = G(TRAP, -0.25, 0.55), ry = face(p, T3(97.6 - 2, 9.2));
    SET.buckleHold('dan', 'mia', p, ry, sm(W(25, 'mia\'s') - 0.1, W(25, 'buckled') + 0.25, t), t); ring(t); BIG.pose({ eyes: 1, t }); return {}; }, subs: [
    sp('buckle', 0, (A, t) => mv(G(TRAP, -2.3, 4.4, 1.75), G(TRAP, 1.6, -1.4, 1.75), G(TRAP, -2.0, 3.9, 1.7), G(TRAP, 1.6, -1.4, 1.75), TM[25].start, TM[26].start)(t), { drift: D0, beats: [B.push('shook', 0.9, 0.6)] }),
  ] };

  // ================================================================================================ ACT 3 (lines 26-37)
  // L26 THE BIG CHAIR LEANS DOWN over the ring, wide open (dark red inside) (low, behind the kids, looking up); "Inside": up into the
  // mouth: Dad's hand, waving, deep in the pit; "Waving": SIGNATURE: close on Daniel's face, a button eye reflected in his glasses
  const leanT0 = () => W(26, 'leaned') - 0.35;
  const bigLean = t => { const l = BIG.leanT(t, leanT0(), 1.5); return BIG.pose({ lean: l.lean, lid: l.lid, eyes: 1, glint: 0.35 + 0.3 * Math.sin(t * 2), t }); };
  const dadHand = (t, mouth) => { const p = mouth.clone().add(v3(0.3, -2.6, 0)); SET.dad19({ hat: false }); const ch = S('dad', p, PI / 2, { t, face: 'scream', calm: true, waveR: 1, nostance: true }); return ch; };
  LN[26] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); const o = bigLean(t);
    const ry = face(TRAP, T3(106, 0)); st('dan', G(TRAP, 0.3, 0.45), ry, t, t > W(26, 'waving') - 0.2 ? 'reflect' : 'huge'); st('mia', G(TRAP, 0.2, -0.5), ry, t + 0.3, 'huge');
    if (t > W(26, 'inside') - 0.3) dadHand(t, o.mouth); ring(t); return { o }; }, subs: [
    sp('lean', 0, (A, t) => ({ P: G(TRAP, -3.6, 2.2, 1.15), L: T3(105.0, 0.0, 4.2) }), { drift: DF, beats: [B.push('open', 0.86, 0.8)] }),
    sp('inside', 'inside', (A, t) => { const m = A.o.mouth; return { P: G(TRAP, 0.2, 2.4, 1.6), L: m.clone().add(v3(0, -0.6, 0)) }; }, { drift: DD, beats: [B.push('hand', 0.85, 0.6)] }),
    sp('eye', 'waving', (A, t) => faceL('dan', 0.2, -20, 0.04), { drift: DD }),
  ] };
  // L27 "Then I saw...": Daniel's eyes dart, the lens racks off him to the MINT bakery stool in the ring, UPRIGHT again; "And":
  // MEMORY (fmem): the kitchen stool limp upside down (PLANT 1); "Every": MEMORY: the hallway, the three flipped chairs dead still
  // while the others creep (PLANT 3)
  LN[27] = { look: 'fnight', lookOf: tag => tag === 'mem6' || tag === 'mem12' ? 'fmem' : 'fnight', stage: (t, tag) => {
    if (tag === 'mem6') { SET.miaLook({ hair: 'ribbon' }); const tt = W(6, 'down') + 1.2; kStool(tt); const mp = G(SPK(), 0, 0.85); st('mia', mp, face(mp, SPK()) + 0.5, tt, 'happy'); return {}; }
    if (tag === 'mem12') { const tt = W(12, 'except') + 0.6; hallFlipped(tt); hall6(lerp(W(12, 'except'), W(12, 'the', 1), clamp((t - W(27, 'every')) / 1.5))); return {}; }
    SET.night19(1); SET.miaLook({ hair: 'loose' }); bigLean(t); const ry = face(TRAP, T3(106, 0)); st('dan', G(TRAP, 0.3, 0.45), ry + (t > W(27, 'saw') ? 0.9 : 0), t, t > W(27, 'saw') ? 'narrow' : 'huge'); st('mia', G(TRAP, 0.2, -0.5), ry, t + 0.3, 'huge');
    ring(t); return {}; }, subs: [
    sp('saw', 0, (A, t) => { const hp = ringP(t, HERO, RING_KEYS()).p; const a = { P: G(TRAP, -2.2, 2.4, 1.85), L: head('dan').add(v3(0, -0.25, 0)) }, b = { P: G(TRAP, -1.2, 1.4, 1.5), L: hp.clone().add(v3(0, 0.55, 0)) };
      const k = eio((t - W(27, 'bakery') + 0.2) / 0.6); return { P: a.P.lerp(b.P, k), L: a.L.lerp(b.L, k) }; }, { drift: DD }),
    sp('mem6', 'and', (A, t) => { const s = SPK(); return { P: s.clone().add(v3(2.2, 1.4, 1.6)), L: s.clone().add(v3(0.0, 0.6, 0.2)) }; }, { drift: DT, beats: [B.push('remembered', 0.88, 0.8)] }),
    sp('mem12', 'every', (A, t) => ({ P: H(0.2, 1.9, 4.6), L: H(2.4, 0.45, -4.9) }), { drift: DT, beats: [B.push('still', 0.86, 0.7)] }),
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
  LN[29] = { look: 'fnight', stage: (t) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); const p = G(TRAP, 0, -0.4);
    if (t > WE(29, 'it') + 0.1) SET.knuckles('mia', p, face(p, T3(96, 1.5)), t); else st('mia', p, face(p, T3(96, 1.5)), t, 'tears');
    st('dan', G(TRAP, 0.1, 0.55), face(G(TRAP, 0.1, 0.55), G(TRAP, 0, -0.4)), t, 'whisper'); ring(t); bigLean(t); return {}; }, subs: [
    sp('flipit', 0, (A, t) => { const a = { P: G(TRAP, -2.3, 0.7, 1.55), L: G(TRAP, 0.05, 0.05, 1.15) }; const k = 0.06 * eio((Math.min(t, WE(29, 'it')) - TM[29].start) / (WE(29, 'it') - TM[29].start)); a.P.lerp(a.L, k); return a; }, { drift: 0 }),
  ] };
  // L30 THE FLIP MONTAGE: "Flip": Mia's two-handed spin on the MINT bakery stool (the first), it goes limp; "Flip" (2): a bench;
  // "Flip" (3): a high chair; "Stool": wide, the ring flipping one after another all round her, the circle breaking; "Every":
  // Daniel heaves a couch over; every one limp
  const miaFlip = (t, s, tf, o = {}) => { const r = ringP(t, s, RING_KEYS()); const sp_ = r.p, sy = r.yaw, a = tf - 0.55, b = tf + 0.1;
    if (t < a || t > b) return false; const seat = R(s.kind, 30 + s.i).seatW({ p: sp_, yaw: sy }), fwd = v3(Math.sin(sy), 0, Math.cos(sy)), mp = sp_.clone().addScaledVector(fwd, 0.8); mp.y = gy(mp.x, mp.z);
    const f = SET.flipSpin(o.who || 'mia', seat, face(mp, sp_), sm(a, b, t), t, { w: o.w }); R(s.kind, 30 + s.i).pose({ ...r, about: { pivot: f.pivot, axis: f.axis, angle: f.angle }, t }); return true; };
  const flipper30 = (t, s, tf, who = 'mia', o = {}) => { if (miaFlip(t, s, tf, { who, ...o })) return; const r = ringP(t, s, RING_KEYS()); const fwd = v3(Math.sin(r.yaw), 0, Math.cos(r.yaw)), mp = r.p.clone().addScaledVector(fwd, 0.95); mp.y = gy(mp.x, mp.z);
    st(who, mp, face(mp, r.p) + (t > tf + 0.1 ? 0.4 : 0), t, who === 'mia' ? 'grin' : 'brave'); };
  LN[30] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' }); bigLean(t);
    const cur = t < W(30, 'flip', 1) - 0.55 ? HERO : t < W(30, 'flip', 2) - 0.55 ? BENCH30 : t < W(30, 'stool') - 0.3 ? HIGH30 : null;
    ring(t, { held: tag === 'every' ? COUCH30 : cur });
    if (cur) flipper30(t, cur, flipTime(cur), 'mia', { w: cur.kind === 'bench' ? 0.55 : undefined });
    else { const rest = SLOTS.filter(x => ![HERO, BENCH30, HIGH30, COUCH30].includes(x)); const s = rest.find(x => flipTime(x) > t - 0.05) || rest[rest.length - 1]; st('mia', G(TRAP, -0.6, 0.6), face(G(TRAP, -0.6, 0.6), ringP(t, s, RING_KEYS()).p), t, 'grin'); }
    if (tag === 'every') { if (!miaFlip(t, COUCH30, flipTime(COUCH30), { who: 'dan', w: 0.7 })) flipper30(t, COUCH30, flipTime(COUCH30), 'dan'); }
    else st('dan', G(TRAP, 0.7, -0.4), face(G(TRAP, 0.7, -0.4), G(TRAP, -1, 0.5)), t, 'wow');
    return {}; }, subs: [
    sp('stool', 0, (A, t) => { const p = ringP(t, HERO, RING_KEYS()).p; return { P: p.clone().lerp(TRAP, 0.0).add(v3(0, 0, 0)).add(TRAP.clone().sub(p).setY(0).normalize().multiplyScalar(3.4)).add(v3(1.4, 1.5, 0.9)), L: p.clone().lerp(TRAP, 0.35).add(v3(0, 0.75, 0)) }; }, { drift: D0 }),
    sp('bench', 'flip#1', (A, t) => { const p = ringP(t, BENCH30, RING_KEYS()).p; return { P: p.clone().add(TRAP.clone().sub(p).setY(0).normalize().multiplyScalar(3.6)).add(v3(-1.2, 1.5, 0.8)), L: p.clone().lerp(TRAP, 0.35).add(v3(0, 0.75, 0)) }; }, { drift: D0 }),
    sp('highc', 'flip#2', (A, t) => { const p = ringP(t, HIGH30, RING_KEYS()).p; return { P: p.clone().add(TRAP.clone().sub(p).setY(0).normalize().multiplyScalar(3.4)).add(v3(1.3, 1.5, -0.6)), L: p.clone().lerp(TRAP, 0.35).add(v3(0, 0.8, 0)) }; }, { drift: D0 }),
    sp('wide', 'stool', (A, t) => mv(G(TRAP, -6.5, 6.5, 5.0), G(TRAP, 0, 0, 0.4), G(TRAP, -6.0, 6.0, 4.6), G(TRAP, 0, 0, 0.4), W(30, 'stool'), W(30, 'every'))(t), { drift: DF }),
    sp('every', 'every', (A, t) => { const p = ringP(t, COUCH30, RING_KEYS()).p; return { P: p.clone().add(TRAP.clone().sub(p).setY(0).normalize().multiplyScalar(4.6)).add(v3(1.5, 1.9, 1.2)), L: p.clone().lerp(TRAP, 0.3).add(v3(0, 0.85, 0)) }; }, { drift: D0, beats: [B.push('limp', 0.88, 0.6)] }),
  ] };
  // L31 "The Big Chair?": it rises back up from its lean, too big to flip (low wide, the limp ring at its feet); "The town" (the#1):
  // windows light up, the whole town runs in from the four streets in pajamas, nightcaps and slippers; "Everyone!": Daniel on the
  // stage pointing (over his shoulder), the teams grab the four giant legs and pull ("Grab a leg!": the tip begins its creak)
  const unlean = t => { const u = 1 - eio((t - W(31, 'the') - 0.1) / 1.4); return { lean: u, lid: 1.15 * u }; };
  const TOWN = ['v0', 'v1', 'v2', 'v3', 'v6', 'v9', 'v28', 'gma', 'mom', 't1', 't2', 'v4', 'v7', 'v10', 'v11', 't3'].filter(id => CH[id]);
  const TEAM = [['mom', 'FL', 0], ['v0', 'FL', 1], ['v1', 'FR', 0], ['v2', 'FR', 1], ['v3', 'BL', 0], ['v6', 'BL', 1], ['v9', 'BR', 0], ['v28', 'BR', 1]];
  const heaveTeams = (t, o, k) => { for (const [id, leg, j] of TEAM) { if (!CH[id]) continue; SET.pajamas(id, true); const L = o.feet[leg], sx = leg[0] === 'F' ? -1 : 1, sz = leg[1] === 'L' ? -1 : 1;
      const d = (j ? v3(0.25 * sx, 0, sz) : v3(sx, 0, 0.3 * sz)).normalize(); const gp = L.clone().addScaledVector(d, 0.5);
      SET.heave(id, gp, Math.atan2(d.x, d.z), k, t + j, { leg: [L.clone().setY(gy(L.x, L.z) + 0.05), L.clone().setY(L.y + 0.5)] }); } };
  const runIn = (t, t0) => { TOWN.forEach((id, k) => { if (TEAM.find(x => x[0] === id)) return; SET.pajamas(id, true); const st_ = ['main', 'north', 'south', 'main'][k % 4];
      const a = st_ === 'main' ? T3(70 - 2 * k, -2 + (k % 3) * 2) : st_ === 'north' ? T3(98 + (k % 3) * 2, -40 - k) : T3(98 + (k % 3) * 2, 40 + k), b = st_ === 'main' ? T3(86 + (k % 3), -3 + (k % 5) * 1.6) : st_ === 'north' ? T3(95 + (k % 4) * 1.8, -9 - (k % 2) * 1.5) : T3(95 + (k % 4) * 1.8, 9 + (k % 2) * 1.5);
      const u = clamp((t - t0 - 0.1 * k) / 4.5), p = a.clone().lerp(b, u); p.y = gy(p.x, p.z); const dist = (t - t0) * 4;
      if (u < 1) SET.run(id, p, face(p, b), dist + k, t + k); else st(id, p, face(p, TRAP), t + k, 'scream'); SET.groundFeet(id); }); };
  LN[31] = { look: 'fnight', stage: (t, tag) => { SET.night19(1); SET.miaLook({ hair: 'loose' });
    const tt = BIG.tipT(t, W(31, 'grab'), W(32, 'thoom')); const ul = unlean(t); const o = BIG.pose({ ...ul, tip: tt.tip, shake: tt.shake, eyes: 1, t });
    if (SET.windows19) SET.windows19(sm(W(31, 'the', 1) - 0.3, W(31, 'everyone'), t));
    ring(t); runIn(t, W(31, 'the', 1) - 0.4);
    if (tag === 'point') { SET.point19('dan', MAP.Squeak.clone(), face(MAP.Squeak, T3(106, 0)), T3(106, 0, 1.2), t); SET.groundFeet('dan', () => MAP.Squeak.y); heaveTeams(t, o, sm(W(31, 'grab') - 0.2, W(31, 'leg'), t)); }
    else { st('dan', G(TRAP, -0.9, 0.9), face(G(TRAP, -0.9, 0.9), T3(106, 0)), t, 'huge'); st('mia', G(TRAP, -1.5, 0.2), face(G(TRAP, -1.5, 0.2), T3(106, 0)), t, 'wow'); }
    return { o }; }, subs: [
    sp('looms', 0, (A, t) => ({ P: G(TRAP, -6.8, 5.2, 1.3), L: T3(106, 0, 4.0) }), { drift: DF, beats: [B.push('big', 0.88, 0.8)] }),
    sp('town', 'the#1', (A, t) => mv(T3(87.5, 9.5, 3.4), T3(97, -2, 1.0), T3(88.0, 9.0, 3.2), T3(97, -2, 1.0), W(31, 'the', 1), W(31, 'everyone'))(t), { drift: DF }),
    sp('point', 'everyone', (A, t) => ({ P: tw(90.0, 2.5, -16.4), L: tw(104, 1.8, -1.5) }), { drift: D0 }),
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
    crowdBack(t); st('dan', G(TRAP, -1.6, 1.4), face(G(TRAP, -1.6, 1.4), T3(106, 0)), t, 'huge'); st('mia', G(TRAP, -2.3, 0.6), face(G(TRAP, -2.3, 0.6), T3(106, 0)), t, 'wow'); return { o }; }, subs: [
    sp('thoom', 0, (A, t) => ({ P: G(TRAP, -12.0, 9.5, 6.2), L: T3(105, 0, 2.4) }), { drift: DF, beats: [B.crashIn([32, 'thoom'], 0.72, { lead: -0.02, dur: 0.25 }), B.shake([32, 'thoom'], 1.3)] }),
    sp('cough', 'upside', (A, t) => ({ P: G(TRAP, -10.5, 10.0, 3.6), L: T3(103, 1.5, 2.2) }), { drift: DF }),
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
    sp('mail', 'the', (A, t) => ({ P: G(TRAP, -5.4, 7.4, 1.8), L: G(TRAP, -2.4, 4.2, 1.35) }), { drift: D0, beats: [B.push('1987', 0.86, 0.7)] }),
    sp('dad', 'and', (A, t) => { const d = A.dB; return mv(d.clone().add(v3(-4.4, 1.9, 2.4)), d.clone().add(v3(0.6, 1.2, 0)), d.clone().add(v3(-3.4, 1.65, 1.5)), d.clone().add(v3(0, 1.0, 0)), W(33, 'and'), W(33, 'ribbon'))(t); }, { drift: D0, beats: [B.push('ribbon', 0.88, 0.6)] }),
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
    sp('pile', 0, (A, t) => mv(G(TRAP, -3.5, 6.4, 1.4), G(TRAP, 2.0, 0.4, 0.6), G(TRAP, -3.1, 6.0, 1.35), G(TRAP, 2.0, 0.4, 0.7), TM[34].start, W(34, 'like'))(t), { drift: D0 }),
    sp('coins', 'like', (A, t) => { const a = { P: G(TRAP, -4.2, 4.6, 1.7), L: G(TRAP, -1.5, 1.6, 1.1) }; a.P.lerp(a.L, 0.08 * eio((t - W(34, 'like')) / 1.6)); return a; }, { drift: DD, beats: [B.push('coins', 0.88, 0.6)] }),
  ] };
  // L35 SUNRISE, every chair upside down, the whole town SITS on the flat bottoms (big wide, a slow crane up): Dad with Mia on his lap
  // on a flipped couch, Daniel on a flipped armchair, Grandma lying on a flipped couch; "First": the sign, now RESTING SINCE TODAY,
  // people sitting behind it
  const SIT35 = [['v0', 'stool', 0], ['v1', 'school', 1], ['v2', 'kitchen', 2], ['v3', 'bench', 3], ['v6', 'stool', 4], ['v9', 'school', 5], ['t1', 'kitchen', 6], ['t2', 'bench', 7]];
  const town35 = t => { BIG.pose({ tip: 1, t, hide: ['Trumpet', 'SeamShoe', 'SeamBoot', 'Mailbag'] }); coinsAt(t, -10, TRAP, G(TRAP, 2.5, 0.5), 3.2, { pile: true });
    SET.dad19({ ribbon: true, lint: true, hat: true }); SET.miaLook({ hair: 'loose', badge: false }); const cam = T3(90.5, 8.5);
    const pc = G(TRAP, -3.2, 2.0), yc = cface(pc, cam) + PI; chair('couch', 1, pc, yc, { flip: 1, t }); SET.sitFlat('dad', pc.clone().setY(topOf('couch', 1)), yc + PI, t, { lap: { on: 'mia' } });
    const ps = G(TRAP, -1.2, 3.2), ya = cface(ps, cam) + PI; chair('armchair', 3, ps, ya, { flip: 1, t }); SET.sitFlat('dan', ps.clone().setY(topOf('armchair', 3)), ya + PI, t);
    const pg = G(TRAP, -5.0, 4.6), yg = 0.9; chair('couch', 2, pg, yg, { flip: 1, t }); const tg = topOf('couch', 2); SET.lieFlat('gma', pg.clone().setY(tg + 0.3), v3(Math.cos(yg), 0, -Math.sin(yg)), tg, t);
    SIT35.forEach(([id, kind, k]) => { if (!CH[id]) return; const a = 0.4 + k * 0.62, p = G(TRAP, -1.0 + Math.cos(a) * 6.0, Math.sin(a) * 6.0 - 1.0), y = cface(p, TRAP) + 0.3; chair(kind, 50 + k, p, y, { flip: 1, t }); SET.sitFlat(id, p.clone().setY(topOf(kind, 50 + k)), y + PI, t + k); });
    ring(t, { skip: s => { const p = ringP(t, s, RING_KEYS()).p; return p.distanceTo(pc) < 2.2 || p.distanceTo(ps) < 1.6 || p.distanceTo(pg) < 2.2; } }); };
  LN[35] = { look: 'fsun', stage: (t) => { town35(t); return {}; }, subs: [
    sp('sit', 0, (A, t) => mv(G(TRAP, -9.5, 9.0, 2.2), G(TRAP, -1.5, 1.5, 1.0), G(TRAP, -10.5, 10.0, 4.4), G(TRAP, -1.0, 1.0, 0.8), TM[35].start, W(35, 'first'))(t), { drift: DF }),
    sp('sign', 'first', (A, t) => ({ P: T3(97.7, 5.9, 2.0), L: T3(100.5, 7.6, 2.05) }), { drift: D0 }),
  ] };
  // L36 THE BAKERY: Mia, the official CHAIR FLIPPER (badge on her bib), proud; "She": too short for the top shelf, she stands on an
  // UPSIDE-DOWN stool and reaches; on "twitched" the stool TWITCHES (a leg jerk + a tiny hop) and her face goes 'huge': hold
  const SP36 = () => BK(-1.4, 0, -3.0);
  LN[36] = { look: 'froom', stage: (t, tag) => { SET.miaLook({ hair: 'loose', badge: true }); const tw_ = W(36, 'twitched'), d = t - tw_;
    const jolt = d > 0 && d < 0.35 ? Math.sin(PI * d / 0.35) : 0;
    chair('hero', 0, SP36(), 0, { flip: 1, hop: 0.025 * jolt, rock: 0.06 * jolt, t }); const top = topOf('hero', 0);
    if (tag === 'badge') { const p = BK(-1.0, 0, -0.6); st('mia', p, face(p, BK(2.4, 0, 1.6)), t, 'cheer'); }
    else { const p = SP36().clone().setY(top); SET.reachUp('mia', p, 0, BK(-1.3, 2.75, -3.6), t, { gy: () => top, twitch: tw_ }); }
    st('dan', BK(-3.0, 0, -1.3), face(BK(-3.0, 0, -1.3), SP36()), t, 'wow'); st('baker', BK(1.6, 0, -0.9), face(BK(1.6, 0, -0.9), SP36()), t, 'happy');
    chair('stool', 4, G(MAP.StoolA19), 0.2, { flip: 1, t }); return {}; }, subs: [
    sp('badge', 0, (A, t) => { const p = BK(-1.0, 0, -0.6); return mv(p.clone().add(v3(1.6, 1.35, 1.9)), p.clone().add(v3(0, 0.95, 0)), p.clone().add(v3(1.3, 1.25, 1.6)), p.clone().add(v3(0, 0.9, 0)), TM[36].start, W(36, 'she'))(t); }, { drift: D0 }),
    sp('reach', 'she', (A, t) => ({ P: BK(2.6, 1.6, -3.6), L: BK(-1.0, 1.9, -3.0) }), { drift: D0, beats: [B.push('twitched', 0.86, 0.5)] }),
  ] };
  // L37 SUNRISE square: Daniel walks toward the lens through the upside-down chairs; "So": he stops and looks INTO the lens (face
  // ~30 %, never tighter), glancing down toward the viewer's chair on "sitting"; after "up?" CUT TO BLACK (in-world black card) for
  // the rest of the film (the 1 s SCRAPE over black is the sound part's)
  LN[37] = { look: 'fsun', stage: (t, tag) => { town35(t);
    const pd = G(TRAP, -6.2 + 1.6 * sm(TM[37].start, W(37, 'so'), t), 6.6 - 1.2 * sm(TM[37].start, W(37, 'so'), t)), cam = T3(88.6, 9.6);
    if (t < W(37, 'so') - 0.1) { SET.run('dan', pd, face(pd, cam), t * 1.5, t, { walk: 1, face: 'normal' }); SET.groundFeet('dan'); }
    else { st('dan', pd, face(pd, cam), t, t > W(37, 'which') - 0.1 ? 'whisper' : 'normal'); if (t > W(37, 'sitting') - 0.2 && t < W(37, 'now', 1) + 0.2) CH.dan.P.Head && CH.dan.P.Head.rotateX(-0.18); }
    return { pd }; }, subs: [
    sp('walk', 0, (A, t) => { const p = A.pd; return { P: p.clone().add(v3(-1.9, 1.7, 1.9)), L: p.clone().add(v3(0.2, 1.3, -0.2)) }; }, { drift: D0 }),
    sp('lens', 'so', (A, t) => { const L = faceL('dan', lerp(0.12, 0.16, sm(W(37, 'so'), W(37, 'which'), t)), 0, 0.06); return L; }, { drift: DT }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    T.SUB[i] = ln.subs.map(s => { if (s.cont) return { cont: true, tag: s.tag, beats: s.beats || [] }; const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    T.SHOTS[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, li = i, spec = ln.subs.find(q => q.tag === tag), SB = spec && T.SUB[i].find(q => q.tag === spec.tag);
      if (!spec) { for (let j = i - 1; j >= 0; j--) { const q = LN[j] && LN[j].subs.find(x => x.tag === tag && !x.cont); if (q) { own = LN[j]; li = j; spec = q; SB = T.SUB[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = T.SUB[i][0]; }
      const t = E.CUR.T ?? E.T;
      pre(t, li);
      const A = own.stage(t, spec.tag) || {};
      let { P, L } = spec.lens(A, t);
      { const gp = gy(P.x, P.z); if (gp !== null && gp !== undefined && P.y < gp + 0.3) P.y = gp + 0.3; }
      const lk = own.lookOf ? own.lookOf(spec.tag) : own.look;
      look(lk, L);
      if (lk === 'fnight' && SET.night19) SET.night19(1);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      { const Cm = E.camera.position, g2 = gy(Cm.x, Cm.z); if (g2 !== null && g2 !== undefined && Cm.y < g2 + 0.3) { Cm.y = g2 + 0.3; E.camera.updateMatrixWorld(true); } }
      // THE END: black after the last word ("up?") of the film (in-world: a black card on the lens)
      if (li === 37 && t > TM[37].end + 0.04) { const Cm = E.camera; Cm.updateMatrixWorld(true); const f = v3(0, 0, -1).applyQuaternion(Cm.quaternion); BLACK.position.copy(Cm.position).addScaledVector(f, 0.3); BLACK.quaternion.copy(Cm.quaternion); BLACK.visible = true; BLACK.updateMatrixWorld(true); }
      if (globalThis.CAMLOG) globalThis.CAMLOG.push([t.toFixed(2), i, spec.tag, E.camera.position.toArray().map(x => x.toFixed(2)).join(','), P.toArray().map(x => x.toFixed(2)).join(',')]);
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','));
    };
  }
  chk('slots', SLOTS.map(s => `${s.kind}:${s.street}:${s.a.toFixed(2)}:L${s.layer}`).join(' '));
}
