// docs/shotlist.md as runnable sub-shot lists (TEST=sl_10): the #10 "The Last Street" cut, 50 shots, every camera key of the
// shot list, laid over a STAND-IN staging (simple positions and poses from docs/STAGING.md, enough to aim and judge the lens).
// The act authors copy the SUB lists into act1-3 (docs/shotlist.md is the authority) and replace the stand-in staging with the
// real one (jump arcs, the ring roll-in, the freeze, the flash...). Tags here are free names; the acts may rename them.
// Run: TEST=sl_10 STILLS=<dir> SHOTS=<list> FRAC=0.5 node src/render.js stills 540 960
export default function (E, T) {
  const { B, v3, PI, S, look, cam, clamp, lerp } = E;
  const SET = E.SET, SUB = T.SUB, SH = T.SHOTS, C = () => SET.cast;
  E.CAM.cutOffset = 0.03;                                   // the reference cut (shotlist §1): one frame after the first word
  const M = 0.36, KY = 0.5, MOM = 0.54, DAD = 0.56;       // head-mesh heights (Mia x0.88, Kyle x1.08, Mom, Dad)
  // drift presets (bounded wander; s8 shotlist_r8 §1): D0 near L, DF far L / long travel, DR near-still dread
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DL = { v: 0.05, yaw: 0.2, pitch: 0.1, push: 0.15, mode: 'wander' };   // far L (> ~12 u) or a far lookTo: the drift orbits round L, so it must be tiny there
  const wt = (i, w) => { const x = E.lineWordTime(i, w, 0); return x === null ? 0 : x; };
  const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const g = (x, z) => SET.groundY(x, z);
  const P3 = (x, z, dy = 0) => v3(x, g(x, z) + dy, z);
  const at = (i, w) => wt(i, w);                            // absolute word time
  const KIDSQ = ['b2', 'f2', 'h2', 'c3', 'e3', 'h3', 'b4', 'e4', 'g4', 'c5', 'f5', 'a6', 'd6', 'g6', 'c7', 'd7', 'h7'];
  const KIDS = ['p1', 'p2', 'p3', 'p6', 'p9', 'p10', 'p11', 'p12', 'p13', 'p15', 'p16', 'p17', 'p0', 'p4', 'p5', 'p8', 'p14'];
  const kids = (o = {}, dz = 0, skip = []) => KIDS.forEach((id, k) => { if (skip.includes(id)) return; const p = SET.kid(KIDSQ[k]); p.x += (k % 3 - 1) * 1.2; p.z += dz;
    S(id, P3(p.x, p.z), PI + (k % 5 - 2) * 0.12, { t: E.T, calm: true, ...o }); });
  const adults = (night) => ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'].forEach((id, f) => { if (f === 3 || f === 4) return;   // d1 / e1 = Mom / Dad
    const x = -42 + 12 * f + (f % 2 ? 1.6 : -1.4); S(id, P3(x, -37.5), PI + (f % 3 - 1) * 0.3, night
      ? { t: E.T, calm: true, frozenPose: ['wave', 'chat', 'chin'][f % 3], frost: 1, face: 'frozen' } : { t: E.T, calm: true, face: 'happy' }); });
  const parents = (night, thaw = 0) => { const fr = night && !thaw;
    S('mom', P3(-6, -37.5), PI, fr ? { t: E.T, calm: true, frozenPose: 'wave', frost: 1, face: 'frozen' } : { t: E.T, calm: true, face: 'happy' });
    S('dad', P3(6, -37.5), PI - 0.3, fr ? { t: E.T, calm: true, frozenPose: 'chat', frost: 1, face: 'frozen' } : { t: E.T, calm: true, face: 'happy' }); };
  // chimes lit at absolute time t (each DONG word of lines 17..34)
  const DONGS = []; for (const tm of E.TIMING.timing) for (const w of tm.words || []) if (/^dong/i.test(w.w)) DONGS.push(w.s);
  const chimes = t => SET.chimes(DONGS.filter(s => s <= t + 0.02).length);
  const ring = (r = 3.4) => { const c = v3(-6, 0, -30); SET.pawns.forEach((o, k) => { const a = k / 12 * 2 * PI; o.position.set(c.x + r * Math.cos(a), 0, c.z - r * Math.sin(a)); o.rotation.set(0, Math.atan2(c.x - o.position.x, c.z - o.position.z), 0); }); };
  // a jump along an L (plan: straight leg to `corner`, then the hook to `land`), apex h, airborne t0..t1, crouch before / after
  const jump = (id, a, corner, land, t0, t1, h, ry0, ry1, o = {}, pig = false) => {
    const t = E.T; let pos, ry, pose = {};
    if (t < t0) { pos = a.clone(); ry = ry0; pose = { crouch: sm((t - (t0 - 0.3)) / 0.25) }; }
    else if (t > t1) { pos = land.clone(); ry = ry1; pose = { crouch: 1 - sm((t - t1 - 0.15) / 0.3) }; }
    else { const u = (t - t0) / (t1 - t0), L1 = a.distanceTo(corner), L2 = corner.distanceTo(land), s = u * (L1 + L2);
      pos = s < L1 ? a.clone().lerp(corner, s / L1) : corner.clone().lerp(land, (s - L1) / L2); ry = lerp(ry0, ry1, sm((s - L1 * 0.8) / (L2 + L1 * 0.2)));
      pose = { leap: 1, air: 4 * h * u * (1 - u) }; }
    pos.y = 0;
    if (pig) C().piggy(pos, ry, { dan: { hat: 'knight', face: 'c_brave', ...pose }, mia: { face: 'laugh', rideSwing: pose.leap ? 1 : 0 } });
    else S(id, pos, ry, { t, hat: 'knight', face: 'c_brave', ...pose, ...o });
  };
  const pig = (p, ry, d = {}, m = {}) => C().piggy(p, ry, { dan: { hat: 'knight', ...d }, mia: { ...m } });
  const LIV = v => v3(420 + v[0], v[1], v[2]);

  // ================================================================== STAND-IN STAGING (per line; E.T = absolute time)
  // 0 HOOK: Daniel on f7's kid spot facing -Z (up at the lens), kids on rows 2-7, grown-ups on First (day)
  SH[0] = () => { look('day', v3(18, 1.6, 35)); S('dan', P3(18, 35), 0, { t: E.T, calm: true, face: 'happy' }); kids({}, 0, ['p12', 'p13']);
    S('p12', P3(13.6, 35.4), PI + 0.2, { t: E.T, calm: true }); S('p13', P3(22.6, 34.8), PI - 0.15, { t: E.T, calm: true }); adults(false); parents(false); cam(); };
  // 1 First Street; the six-year-old hops d1 lawn -> d2 on "start"
  SH[1] = () => { look('day', v3(-8, 1.6, -36)); adults(false); parents(false); kids({}, 0, ['p1']);
    const t0 = at(1, 'start'), u = clamp((E.T - t0) / 0.4); S('six', P3(-6, lerp(-36.6, -34.4, u)), PI, { t: E.T, calm: true, face: 'happy', ...(u > 0 && u < 1 ? { leap: 1, air: 1.6 * u * (1 - u) } : {}) }); cam(); };
  // 2 midnight: grown-ups frozen; every kid steps one street forward on "steps"
  SH[2] = () => { look('midnight', v3(0, 1, -10)); SET.chimes(12); adults(true); parents(true); const u = sm((E.T - at(2, 'steps')) / 0.5);
    kids({}, 2.6 * u); S('p7', P3(-47.6, -27 + 2.6 * clamp((E.T - at(2, 'never')) / 0.8)), PI, { t: E.T, calm: true }); cam(); };
  // 3 the Gate: p7 walks from e8 up the steps into the veil (flash on "any"), out in a queen crown
  SH[3] = () => { look('day', v3(0, 2, 50)); const ta = at(3, 'any'), t = E.T;
    const a = v3(6, 0, 44), b = v3(0, 0.35, 52.6), u = clamp((t - (14.8)) / (ta - 0.2 - 14.8));
    if (t < ta) { const p = a.clone().lerp(b, u); p.y = g(p.x, p.z); E.walk('p7', a, b, u, t, { hat: 'pawn' }); }
    else S('p7', P3(0, 51.2 - 1.2 * clamp((t - ta - 0.4) / 0.8)), 0, { t, calm: true, hat: 'crown', face: 'grin' });
    SET.veil(t > ta - 0.15 && t < ta + 0.5 ? 1 : 0.2); cam(); };
  // 4 queens: four crowned kids on the dais front, zoom down files c d e f from "Queens"
  SH[4] = () => { look('day', v3(0, 1, 40)); const tq = at(4, 'queens'), t = E.T;
    ['r0', 'r1', 'r2', 'r3'].forEach((id, k) => { const x = [-18, -6, 6, 18][k], z = 49.2 - Math.max(0, t - tq - k * 0.12) * 24;
      S(id, P3(x, z), 0, { t, calm: true, face: 'grin', ...(t > tq ? { glide: 1 } : { pump: 0.6 }) }); }); cam(); };
  // 5 Daniel on f7 (faces the lens, -Z), Kyle glides in from +X and stops beside him; "Tonight": Daniel turns to face +Z
  SH[5] = () => { look('day', v3(18, 1.6, 35)); const t = E.T, tk = at(5, 'kyle'), tn = at(5, 'tonight');
    S('dan', P3(18, 35), t > tn - 0.1 ? PI : 0.15, { t, calm: true, face: t > tn ? 'c_brave' : 'happy' });
    const u = clamp((t - (tk - 0.9)) / 1.4), ue = 1 - (1 - u) * (1 - u), p = v3(52, 0, 37.5).lerp(v3(20.4, 0, 35.8), ue); p.y = 0;
    S('kyle', p, -PI / 2 + 0.25, { t, calm: true, face: 'grin', glide: u < 1 ? 1 : 0 }); kids({}, 0, ['p12', 'p13', 'p15', 'p16', 'p17']); cam(); };
  // 6 the crown gag: Mom, then Dad, then Kyle offer a crown; after Kyle's "crown" Daniel hugs the stack of three
  SH[6] = () => { look('day', v3(18, 1.6, 35)); const t = E.T, td = at(6, 'dad'), tk = at(6, 'kyle'), tc = E.wordAbs('crown#2', E.TIMING.timing[6].start);
    const giver = t < td - 0.04 ? 'mom' : t < tk - 0.04 ? 'dad' : 'kyle', n = t < td ? 0 : t < tk ? 1 : 2;
    if (t < tc + 0.15) { S('dan', P3(18, 35), 0, { t, calm: true, face: 'happy', ...(n ? { hold3: 1, stack: n } : {}) }); S(giver, P3(18, 33.1), PI, { t, calm: true, offer: 1, face: 'happy' }); }
    else { S('dan', P3(18, 35), 0, { t, calm: true, face: 'puff', hold3: 1, stack: 3 }); S('kyle', P3(16.0, 33.4), PI + 0.7, { t, calm: true, face: 'grin' }); }
    cam(); };
  // 7-8 lore (greyday): nobody; 8: the Fog rolls on "moves"
  SH[7] = () => { look('greyday', v3(-12, 4, 70)); cam(); };
  SH[8] = () => { look('greyday', v3(-24, 3, 56)); const u = clamp((E.T - at(8, 'moves')) / 0.6); SET.fogRoll(u); cam(); };
  // 9 the pawn row (greyday), then Mia on d2 waving, Mom behind (day)
  SH[9] = () => { const t = E.T, tm = at(9, 'this') - 0.05; if (t < tm) look('greyday', v3(0, 1.6, 66));
    else { look('day', v3(-6, 1.3, -30)); S('mia', P3(-6, -30), PI, { t, calm: true, face: 'happy', waveR: 1 }); S('mom', P3(-6, -37.5), PI, { t, calm: true, face: 'happy' }); }
    cam(); };
  // 10 the tower face, bulb 12 red (greyday); then one pawn's sleepy face
  SH[10] = () => { look('greyday', v3(34, 18, 51)); SET.chimes(0, { red12: true }); SET.clock(11, 59); cam(); };
  SH[11] = () => { look('greyday', v3(3.5, 1.5, 66)); cam(); };
  // 12 LR: Horsey: Daniel carrying Mia hops over the floor cushion on "jump"
  SH[12] = () => { look('evening', LIV([0, 1.2, 0])); const t = E.T, tj = at(12, 'jump'), u = clamp((t - (tj - 0.25)) / 0.6);
    const x = lerp(-4.2, -2.4, clamp((t - 53) / 1.8)) + u * 2.4; C().piggy(LIV([x, 0, 0.55]), -PI / 2, { dan: { face: 'laugh', hat: 'pawn', ...(u > 0 && u < 1 ? { leap: 1, air: 0.75 * 4 * u * (1 - u) } : {}) }, mia: { face: 'laugh' } }); cam(); };
  // 13 LR: piggyback standing on the rug, both laughing
  SH[13] = () => { look('evening', LIV([0, 1.6, 1.6])); C().piggy(LIV([-0.5, 0, 1.6]), PI - 0.25, { dan: { face: 'laugh', hat: 'pawn' }, mia: { face: 'laugh' } }); cam(); };
  // 14 LR: Daniel flopped on the couch (SitL); Mia on the rug, arms up on "Again"
  SH[14] = () => { look('evening', LIV([0, 1, -3])); const t = E.T, ta = at(14, 'again');
    S('dan', LIV([-0.75, 0.86, -5.4]).add(v3(0, -0.86, 0)), PI, { t, sit: 1, seat: 0.86, face: 'happy', calm: true });
    S('mia', LIV([1.2, 0, -3.6]), PI + 0.6, { t, calm: true, face: t > ta ? 'laugh' : 'happy', ...(t > ta ? { armsUp: 0.6 } : {}) }); cam(); };
  // 15 LR: both on the couch; Mia taps his hat ball on "pawns"
  SH[15] = () => { look('evening', LIV([0, 1.6, -5])); const t = E.T;
    S('dan', LIV([-0.75, 0, -5.4]), PI + 0.25, { t, sit: 1, seat: 0.86, face: 'happy', calm: true });
    S('mia', LIV([0.75, 0, -5.4]), PI - 0.35, { t, sit: 1, seat: 0.86, face: 'happy', calm: true }); cam(); };
  // 16 midnight: Mia alone on d2, Mom frozen behind her on d1's lawn, Dad on e1
  SH[16] = () => { look('midnight', v3(-6, 1.3, -30)); SET.clock(12, 0); S('mia', P3(-6, -30), PI, { t: E.T, calm: true, face: 'worried' }); parents(true); adults(true); cam(); };
  // 17 DONG one: Daniel steps from f7's kid spot over the line onto Eighth on "stepped"
  SH[17] = () => { look('midnight', v3(18, 2, 37)); chimes(E.T); const t = E.T, u = clamp((t - at(17, 'stepped')) / 0.45);
    if (u > 0 && u < 1) E.walk('dan', P3(18, 35), P3(18, 37.4), u, t, {}); else S('dan', P3(18, u >= 1 ? 37.4 : 35), PI, { t, calm: true, face: 'c_brave' });
    kids({}, 2.6 * u, ['p12', 'p13', 'p14', 'p15', 'p16', 'p17']); cam(); };
  // 18 the stone pawns roll in along Second and ring Mia on "ringed"
  SH[18] = () => { look('midnight', v3(-6, 1, -30)); chimes(E.T); const t = E.T, tr = at(18, 'ringed');
    if (t >= tr) ring(); else SET.pawns.forEach((o, k) => { o.position.set(-56 + 11 * (t - 72.6) - k * 3.0, 0, -30 + (k % 2 ? 0.7 : -0.7)); o.rotation.set(0, PI / 2, 0); });
    S('mia', P3(-6, -30), PI, { t, calm: true, face: 'c_scream' }); parents(true); cam(); };
  // 19 Kyle zooms the diagonal from the +X ring road (54, 30) toward the ring's north-east pawn (hit on "hit", line 20)
  const kyleRun = t => { const t0 = at(19, 'dong') + 0.1, t1 = at(20, 'hit'), u = clamp((t - t0) / (t1 - t0)); return v3(54, 0, 30).lerp(v3(-2.6, 0, -26.6), u); };
  SH[19] = () => { look('midnight', v3(30, 1, 6)); chimes(E.T); ring(); const t = E.T; S('kyle', kyleRun(t), PI / 4 + PI, { t, calm: true, glide: 1, face: 'grin' }); S('mia', P3(-6, -30), PI, { t, calm: true, face: 'worried' }); parents(true); cam(); };
  // 20 the hit: Kyle bounces back along his path and lands on his back on e3
  SH[20] = () => { look('midnight', v3(0, 1, -24)); chimes(E.T); ring(); const t = E.T, th = at(20, 'hit'), u = clamp((t - th) / 0.55);
    if (t < th) S('kyle', kyleRun(t), PI / 4 + PI, { t, calm: true, glide: 1, face: 'grin' });
    else if (u < 1) { const p = v3(-2.6, 0, -26.6).lerp(v3(5.5, 0, -16.5), u); S('kyle', p, PI / 4 + PI, { t, leap: 0.5, air: 4 * 1.0 * u * (1 - u), face: 'dazed' }); }
    else S('kyle', P3(5.5, -16.5), PI / 4 + PI, { t, lie: 1, face: 'dazed' });
    S('mia', P3(-6, -30), PI, { t, calm: true, face: 'worried' }); parents(true); cam(); };
  // 21 Kyle sits up on e3 rubbing his head, crown crooked; the ring and Mia beyond
  SH[21] = () => { look('midnight', v3(5.5, 1, -16.5)); chimes(E.T); ring(); S('kyle', P3(5.5, -16.5), PI / 4 + PI - PI, { t: E.T, sitGround: 1, rub: 1, crownTilt: 0.21, face: 'dazed' });
    S('mia', P3(-6, -30), PI, { t: E.T, calm: true, face: 'worried' }); parents(true); cam(); };
  // 22-25 at the Gate: Daniel at (3, 0, 46.5) holding the crown stack; medallions light on each name (22); kids chant (23)
  const gateKids = (o) => [['p1', -0.6, 44.6], ['p2', -2.6, 46.4], ['p3', -4.6, 44.4], ['p6', -0.4, 47.9], ['p9', -3.8, 48.3], ['p10', -6.4, 46.6]].forEach(([id, x, z], k) =>
    S(id, P3(x, z), -PI / 2 + (k % 3 - 1) * 0.25, { t: E.T, calm: true, ...o(k) }));
  SH[22] = () => { look('midnight', v3(0, 6, 50)); chimes(E.T); ring(); const t = E.T;
    for (const [m, w] of [['Q', 'queen'], ['R', 'rook'], ['B', 'bishop'], ['N', 'knight']]) SET.medal(m, t > at(22, w) - 0.05 ? (m === 'N' ? 1.4 : 1.8) : (t > at(22, 'lit') ? 0.4 : 0.15));
    S('dan', P3(3, 46.5), PI, { t, calm: true, hold3: 1, stack: 3, face: 'happy' }); cam(); };
  SH[23] = () => { look('midnight', v3(0, 2, 46)); chimes(E.T); for (const m of 'QRBN') SET.medal(m, 0.8); const t = E.T;
    S('dan', P3(3, 46.5), -PI / 2 - 0.2, { t, calm: true, hold3: 1, stack: 3, face: 'worried' }); gateKids(k => ({ pump: 1, face: 'grin' })); cam(); };
  SH[24] = () => { const t = E.T, tt = at(24, 'then') - 0.05, tdn = at(24, 'danny') - 0.05; look('midnight', t < tt ? v3(34, 19, 51) : v3(-6, 1, -30)); chimes(t); ring(); for (const m of 'QRBN') SET.medal(m, 0.8);
    S('dan', P3(3, 46.5), t < tt ? PI : 0, { t, calm: true, hold3: 1, stack: 3, face: 'worried' }); gateKids(k => ({ pump: t < tt ? 1 : 0, face: 'happy' }));
    S('mia', P3(-6, -30), PI, { t, calm: true, face: 'worried', headX: -0.35 }); parents(true); cam(); };
  SH[25] = () => { look('midnight', v3(3, 1.8, 46.5)); chimes(E.T); for (const m of 'QRBN') SET.medal(m, 0.8);
    const tb = at(25, 'stuff'); if (E.T < tb) S('dan', P3(3, 46.5), 0, { t: E.T, calm: true, hold3: 1, stack: 3, face: 'c_brave' }); else { S('dan', P3(3, 46.5), 0, { t: E.T, bend: 1, face: 'c_brave' }); stackAt(v3(3, 0, 45.9)); }
    gateKids(k => ({ face: 'happy' })); cam(); };
  // 26 DONG seven: he sets the stack down (bend, facing -Z), then turns to the Gate and points at the Knight on "knight"
  let stack = null;
  const stackAt = (p) => { if (!stack) { stack = SET.cast.crownStack(3); E.scene.add(stack); } stack.visible = true; stack.position.copy(p); };
  SH[26] = () => { look('midnight', v3(3, 2, 47)); chimes(E.T); const t = E.T, tk = at(26, 'knight'); for (const m of 'QRB') SET.medal(m, 0.5); SET.medal('N', t > tk ? 2.0 : 0.6);
    if (t < tk - 0.3) { S('dan', P3(3, 46.5), 0, { t, bend: 1 - sm((t - at(26, 'seven')) / 0.4), face: 'c_brave' }); stackAt(v3(3, 0, 45.9)); }
    else { S('dan', P3(3, 46.5), PI, { t, pointAt: v3(-2.97, 10.5, 52.03), face: 'c_brave' }); stackAt(v3(3, 0, 45.9)); }
    gateKids(k => ({ face: 'happy' })); cam(); };
  // 27 the reveal on "became"; then the kids stop mid-cheer (gasp)
  SH[27] = () => { look('midnight', v3(3, 2, 47)); chimes(E.T); SET.medal('N', 1.2); stackAt(v3(3, 0, 45.9)); const t = E.T, tb = at(27, 'became');
    S('dan', P3(3, 46.5), PI, { t, calm: true, hat: t > tb ? 'knight' : 'pawn', face: t > tb ? 'grin' : 'c_brave' }); gateKids(k => ({ gasp: 1, face: 'f_c_gasp' })); cam(); };
  // 28 Daniel at e8's spot facing -Z, crouched ready
  SH[28] = () => { look('midnight', v3(6, 1, 30)); chimes(E.T); stackAt(v3(3, 0, 45.9)); ring(); S('dan', P3(6, 44), 0, { t: E.T, hat: 'knight', face: 'c_brave', crouch: 0.6 }); cam(); };
  // 29-31 the three L-jumps (stand-in arcs, docs/ASSETS.md 6.2)
  SH[29] = () => { look('midnight', v3(6, 6, 30)); chimes(E.T); ring(); jump('dan', v3(6, 0, 44), v3(6, 0, 21), v3(-6, 0, 18), at(29, 'back') - 0.1, at(29, 'bakery') + 0.15, 13, 0, PI / 2 - 0.2 + PI); cam(); };
  SH[30] = () => { look('midnight', v3(-6, 6, 6)); chimes(E.T); ring(); jump('dan', v3(-6, 0, 18), v3(-6, 0, -3), v3(6, 0, -6), at(30, 'back') - 0.1, at(30, 'school') + 0.15, 13.5, 0, -PI / 2 + 0.2); cam(); };
  SH[31] = () => { look('midnight', v3(0, 1, -20)); chimes(E.T); ring(); const t = E.T;
    jump('dan', v3(6, 0, -6), v3(6, 0, -27), v3(-5.1, 0, -30), at(31, 'over') - 0.05, at(31, 'ring') - 0.05, 10, 0, -PI / 2);
    S('kyle', P3(5.5, -16.5), PI / 4, { t, lie: 1, duck: 1, face: 'dazed' }); S('mia', P3(-6, -30), PI, { t, calm: true, face: 'worried' }); parents(true); cam(); };
  // 32 inside the ring: Mia climbs on (stand-in: piggy from "climbed" + 0.8 s)
  SH[32] = () => { look('midnight', v3(-6, 1, -30)); chimes(E.T); ring(); const t = E.T, tc = at(32, 'climbed');
    if (t < tc + 0.6) { S('dan', P3(-5.1, -30), PI, { t, hat: 'knight', crouch: 0.6, face: 'c_brave' }); S('mia', P3(-6, -31.0), PI, { t, calm: true, face: 'happy' }); }
    else pig(P3(-5.6, -30), PI, { face: 'happy' }, { face: 'happy' });
    S('kyle', P3(5.5, -16.5), PI / 4, { t, sitGround: 1, face: 'dazed' }); parents(true); cam(); };
  // 33 the escape: d2 -> over the north pawns -> d4 -> hook west -> c4, Mia on his back
  SH[33] = () => { look('midnight', v3(-10, 4, -18)); chimes(E.T); ring(); const t = E.T;
    jump('dan', v3(-5.6, 0, -30), v3(-6, 0, -9), v3(-18, 0, -6), at(33, 'jump') - 0.05, at(33, 'stone') + 0.35, 10, PI, PI / 2 + PI, {}, true);
    parents(true); S('kyle', P3(5.5, -16.5), PI / 4, { t: E.T, sitGround: 1, face: 'dazed' }); cam(); };
  // 34 DONG twelve: all bulbs; the ring slams to r 2.55 on "closed"
  SH[34] = () => { look('midnight', v3(-10, 2, -20)); chimes(E.T); const t = E.T; ring(t > at(34, 'closed') ? 2.55 : 3.4); pig(P3(-18, -6), PI - 0.6, { face: 'c_brave' }, { face: 'worried' }); parents(true); cam(); };
  // 35 the Fog slides back on "slid"; grown-ups thaw; Mom runs to c4
  SH[35] = () => { look('midnight', v3(0, 6, 40)); chimes(E.T); ring(2.55); const t = E.T, u = clamp((t - at(35, 'slid')) / 1.3); SET.fogAt(78 + 12 * sm(u)); SET.fogEyes(lerp(0.6, 0.25, u), lerp(1, 0.4, u));
    pig(P3(-18, -6), PI - 0.6, { face: 'happy' }, { face: 'happy' }); const um = clamp((t - 124.6) / 3.2); E.walk('mom', P3(-6, -37.5), P3(-16.6, -7.8), um, t, { speed: 13 }); S('dad', P3(6, -37.5), PI, { t, calm: true, face: 'happy' }); adults(false); cam(); };
  // 36-38 on c4 under the fireworks: Mia pats the horse head (36), Daniel turns to her (37), the crane-up (38)
  SH[36] = () => { look('midnight', v3(-18, 2, -6)); chimes(E.T); ring(2.55); SET.fogAt(90); pig(P3(-18, -6), 0.6, { face: 'happy' }, { face: 'laugh' }); S('mom', P3(-16.4, -8.2), PI - 0.6, { t: E.T, calm: true, face: 'happy' }); cam(); };
  SH[37] = () => { look('midnight', v3(-18, 2, -6)); chimes(E.T); ring(2.55); SET.fogAt(90); pig(P3(-18, -6), 0.6, { face: 'grin', headY: 0.5 }, { face: 'happy' }); S('mom', P3(-16.4, -8.2), PI - 0.6, { t: E.T, calm: true, face: 'happy' }); cam(); };
  SH[38] = () => { look('midnight', v3(-10, 1, 0)); chimes(E.T); ring(2.55); SET.fogAt(90); pig(P3(-18, -6), 0.6, { face: 'happy' }, { face: 'happy' }); S('mom', P3(-16.4, -8.2), PI - 0.6, { t: E.T, calm: true, face: 'happy' });
    S('dad', P3(-14.8, -9.4), PI - 0.9, { t: E.T, calm: true, face: 'happy' }); S('kyle', P3(-12.5, -10.5), -PI / 2 - 0.4, { t: E.T, calm: true, face: 'grin', crownTilt: 0.21 }); cam(); };

  // ================================================================== THE CUT (50 shots; docs/shotlist.md is the authority)
  // ---------------------------------------------------------------- ACT 1 (lines 0-12): S01-S20
  // S01 HOOK 0.00-5.77 unbroken: Daniel on f7 in frame 1, up and back to the high board, down onto Seventh's kids, push on "hat"
  SUB[0] = [{ tag: 'hook', P: [18.3, 2.85, 32.6], L: [18, 1.95, 35], drift: DL,
    beats: [{ at: 'town', P: [21, 40, 66], lookTo: [6, 0, 6], dur: 1.15, ease: 'inOut' },
      { at: 'chessboard', P: [19, 36, 63], dur: 0.8, ease: 'out' },
      { at: 'every', P: [16.4, 3.6, 27.5], lookTo: [17.6, 1.5, 36], dur: 0.9, ease: 'inOut' },
      B.push('hat', 0.72, 0.7, { ease: 'out' })] }];
  // S02 First Street grown-ups, then the six-year-old hops onto Second ("You")
  SUB[1] = [{ tag: 'first', P: [-0.5, 2.1, -29.0], L: [-9, 1.9, -38.4], drift: DL,
    beats: [B.orbit('back', 10, { dur: 0.7 }), { at: 'you', P: [-2.2, 1.35, -30.2], lookTo: [-6, 0.9, -35.2], dur: 0.7, ease: 'out' }] }];
  // S03 midnight: low on First's lawn looking down the board to the lit tower; "and": crane up and back for the step forward
  // S04 "Never back.": the no-going-back disc on the 3RD ST post, a kid steps past it
  SUB[2] = [{ tag: 'freeze', P: [-0.6, 1.5, -33.4], L: [-6.8, 1.9, -37.6], drift: DL,
      beats: [{ at: 'freeze', lookTo: [-2, 3, 10], dur: 0.7, ease: 'inOut' }, { at: 'and', P: [-1, 30, -36.5], lookTo: [0, 0, 4], dur: 1.0, ease: 'inOut' }] },
    { at: 'never', tag: 'sign', P: [-42.0, 2.0, -24.2], L: [-50.4, 2.7, -21.6], drift: DL, beats: [B.push('back', 0.8, 0.5)] }];
  // S05 the Gate whole; push on "Crown", crane on the flash ("any")
  SUB[3] = [{ tag: 'gate', P: [-2, 2.8, 34], L: [0, 5.5, 53], drift: DL,
    beats: [B.push('crown', 0.78, 1.0), B.crane('any', 6, { dur: 0.6 })] }];
  // S06 the queens on the dais (dissolve in during the S05 crane), "Queens": up and back behind the Gate: four straight lines
  SUB[4] = [{ tag: 'queens', P: [0, 5, 31.5], L: [0, 1.8, 49], dis: 0.15, drift: DL,
    beats: [B.push('picks', 0.85, 0.6), { at: 'queens', P: [0, 26, 66], lookTo: [0, 0, 14], dur: 1.1, ease: 'inOut' }] }];
  // S07 "I'm Daniel": medium on him (faces the lens), Kyle glides in from the right, orbit to the two-shot
  SUB[5] = [{ tag: 'dan', L: [19.0, 1.6, 35.4], a: 192, e: 4, head: 0.09, drift: D0,
      beats: [B.orbit('kyle', -26, { dur: 0.8 }), B.push('year', 0.85, 0.6)] },
    // S08 "Tonight": behind him looking +Z, f8 a step ahead, the Gate far; dissolve in during the orbit
    { at: 'tonight', tag: 'ahead', P: [20.2, 2.4, 31.6], L: [9, 3.5, 50], dis: 0.15, drift: DL, beats: [{ at: 'reach', P: [20.7, 2.9, 30.6], dur: 0.9, ease: 'out' }] }];
  // S09-S11 the crown gag: three quick mediums (Mom / Dad / Kyle offer, Daniel's face in each), S11 ends on a snap pull-out to the stack
  SUB[6] = [{ tag: 'mom', L: [18, 1.75, 34.1], a: 128, e: 4, head: 0.075, drift: D0, beats: [B.push('crown', 0.85, 0.5)] },
    { at: 'dad', tag: 'dad', L: [18, 1.85, 34.3], a: -100, e: 2, head: 0.075, drift: D0, beats: [B.push('crown', 0.85, 0.5)] },
    { at: 'kyle', tag: 'kyle', L: [18, 1.8, 34.4], a: 142, e: 8, head: 0.085, drift: D0, beats: [B.pullOut('crown', 1.7, 6, { lead: 0.12, dur: 0.45 })] }];
  // S12 lore: the chess clock plaque, crane up to the high wide (town, balustrade, grey board, the Fog's eyes)
  SUB[7] = [{ tag: 'lore', P: [-22.6, 2.3, 47.6], L: [-24, 2.6, 54], drift: DL,
    beats: [{ at: 'town', P: [-21, 7, 42], lookTo: [-14, 4, 72], dur: 1.0, ease: 'inOut' }, { at: 'grey', P: [-20, 13, 35], lookTo: [-10, 7, 76], dur: 1.0, ease: 'out' }] }];
  // S13 the chess clock with the Fog behind (dissolve in during the crane), near-still; the plunger and the Fog's roll on "moves"
  SUB[8] = [{ tag: 'clock', P: [-16, 4.5, 54], L: [-24, 2.6, 54.5], dis: 0.15, drift: DL,
    beats: [B.push('fog', 0.86, 0.8)] }];
  // S14 low along the stone pawn row; S15 Mia on d2 waving, Mom behind: CRASH 1 on "Mia"
  SUB[9] = [{ tag: 'row', P: [-14, 1.4, 62.5], L: [-3, 1.2, 66.2], drift: DL, beats: [B.track('ring', [6, 1.2, 66.2], 1.2)] },
    { at: 'this', tag: 'mia', L: [-6, 1.05, -30.8], a: 12, e: 6, r: 5.2, drift: D0,
      beats: [B.crashIn('mia', 0.45, { lead: -0.1 }), B.pullOut('six', 1.6, 8, { dur: 0.5 })] }];
  // S16 the tower face: bulb 12 red; S17 (dissolve in) one pawn's carved face, near-still, then down the row of faces (line 11)
  SUB[10] = [{ tag: 'tower', P: [28.6, 13, 37], L: [34, 19.4, 50.7], drift: DL, beats: [B.push('twelfth', 0.7, 0.8)] },
    { at: 'she', tag: 'face', P: [2.6, 1.6, 62.9], L: [3.5, 1.45, 66], dis: 0.15, drift: DR }];
  SUB[11] = [{ cont: true, tag: 'face', beats: [{ at: 'those', P: [-7, 1.5, 61.8], lookTo: [16, 1.3, 66.2], dur: 0.9, ease: 'inOut' }] },
    // S18 "Nothing gets through stone": the ball off a pawn (side, low)
    { at: 'nothing', tag: 'ball', P: [12.7, 1.15, 62.9], L: [10.5, 1.2, 66], drift: D0, beats: [B.crane('stone', 6, { dur: 0.5 })] }];
  // S19-S20 LR: the room wide; S20 low on the hop over the cushion on "jump"
  SUB[12] = [{ tag: 'liv', fr: 'LIV', P: [0.4, 3.0, 5.6], L: [-3.0, 1.1, -0.8], drift: DF, beats: [B.push('horsey', 0.85, 0.7)] },
    { at: 'she', tag: 'hop', fr: 'LIV', P: [0.6, 0.75, 4.2], L: [-1.2, 1.2, 0.5], drift: D0, beats: [B.whipTo('jump', [-0.2, 1.4, 0.5], { dur: 0.5 })] }];

  // ---------------------------------------------------------------- ACT 2 (lines 13-25): S21-S35
  // S21 KEY PLANT: piggyback medium, side 3/4
  SUB[13] = [{ tag: 'plant', fr: 'LIV', L: [-0.5, 1.75, 1.6], a: -55, e: 4, head: 0.1, drift: D0, beats: [B.push('danny', 0.85, 0.7)] }];
  // S22 the toy knight on its side in the foreground, Daniel flopped on the couch beyond (dissolve in during S21's push); "Again": up to Mia
  SUB[14] = [{ tag: 'knight', fr: 'LIV', P: [1.05, 1.22, -1.7], L: [0.3, 1.1, -4.4], dis: 0.15, drift: D0,
    beats: [B.push('baby', 0.85, 0.6), { at: 'again', lookTo: [1.1, 1.2, -3.6], P: [1.7, 1.6, -0.9], dur: 0.6, ease: 'out' }] }];
  // S23 the pact on the couch: medium on Daniel, "You": orbit to Mia
  SUB[15] = [{ tag: 'pact', fr: 'LIV', L: [0, 1.75, -5.1], a: 24, e: 4, head: 0.08, drift: D0,
    beats: [B.push('always', 0.88, 0.8), B.orbit('you', -40, { dur: 0.85 })] }];
  // S24 midnight: Mia alone on Second, Mom frozen behind: near-still, then a push on "Mom"
  SUB[16] = [{ tag: 'midnight', L: [-6, 1.25, -31.2], a: 26, e: 10, r: 9.0, drift: DR, beats: [B.push('mom', 0.7, 1.0, { ease: 'inOut' })] }];
  // S25 DONG one: low behind Daniel, the tower beyond; down to the step on "stepped", up to the Gate on "last"
  SUB[17] = [{ tag: 'step', P: [15.4, 1.2, 31.2], L: [22, 7.5, 46], drift: DL,
    beats: [B.whipTo('stepped', [18.2, 0.8, 36.6], { dur: 0.45, lead: -0.1 }), { at: 'last', P: [16.6, 1.5, 32.4], lookTo: [10, 5, 50], dur: 0.7, ease: 'out' }] }];
  // S26 high on Second, the pawns roll in: CRASH 2 on "ringed"
  SUB[18] = [{ tag: 'ring', P: [1.5, 7.5, -39.5], L: [-7, 0.6, -30], drift: D0, beats: [B.crashIn('ringed', 0.5, { lead: -0.12 })] }];
  // S27 Kyle zooms the diagonal: tracked from his right side, high
  SUB[19] = [{ tag: 'kyle', trk: ['kyle', [0, 1.2, 0], 1], L: [0, 0, 0], a: 128, e: 16, r: 9, drift: DF,
    beats: [B.orbit('kyle', -18, { dur: 0.8 })] }];
  // S28 the hit: CRASH 3 onto the impact on "hit", snap pull-out to see him land
  SUB[20] = [{ tag: 'hit', P: [6.5, 3.2, -36.5], L: [-3.0, 1.4, -27.0], drift: DL,
    beats: [B.crashIn('hit', 0.5, { lead: -0.1, dur: 0.42 }), { at: 'bird', dolly: 2.2, lookTo: [0.6, 1.0, -21.5], dur: 0.6, ease: 'out' }] }];
  // S29 Kyle sitting up, rubbing his head; "Just": orbit so the ring and Mia are behind him
  SUB[21] = [{ tag: 'groan', L: [5.5, 0.95, -16.5], a: -160, e: 6, head: 0.085, hm: KY, drift: D0,
    beats: [B.push('groaned', 0.88, 0.7), { at: 'just', P: [0.5, 2.6, -24.0], lookTo: [-6, 0.8, -30], dur: 0.8, ease: 'inOut' }] }];
  // S30 DONG three: from behind Daniel, the tower face first, then the Gate; a push per name, the last onto the Knight
  SUB[22] = [{ tag: 'gatelit', P: [6.2, 2.0, 36.6], L: [30, 18, 51], drift: DL,
    beats: [B.whipTo('gate', [0, 8.5, 53], { dur: 0.6 }), B.push('queen', 0.9, 0.45), B.push('bishop', 0.9, 0.45),
      { at: 'knight', lookTo: [-2.97, 10.5, 52], dolly: 0.8, dur: 0.4, ease: 'out' }] }];
  // S31 the chant: behind the kids onto Daniel and his stack; a snap per QUEEN
  SUB[23] = [{ tag: 'chant', P: [5.6, 2.4, 43.6], L: [-2.5, 1.5, 46.2], drift: D0,
    beats: [B.push('queen', 0.9, 0.35), B.orbit('queen#1', 8, { dur: 0.35 }), B.push('queen#2', 0.85, 0.4)] }];
  // S32 DONG four, five, six: the tower face, an eased snap on each DONG
  SUB[24] = [{ tag: 'dongs', P: [26.5, 9.5, 40], L: [34, 18.8, 50.7], drift: DL,
      beats: [B.push(0.0, 0.9, 0.35), B.orbit('dong', -10, { dur: 0.4 }), B.push('dong#1', 0.85, 0.4)] },
    // S33 "Then, tiny:": over his shoulder down the whole board, near-still
    { at: 'then', tag: 'listen', L: [3, 1.8, 46.5], a: 100, e: 4, head: 0.075, drift: DR, beats: [B.push('tiny', 0.88, 0.9)] },
    // S34 "Danny?": Mia in the ring looking up, high
    { at: 'danny', tag: 'tiny', P: [-6.2, 3.9, -25.6], L: [-6, 1.35, -30.2], drift: DR }];
  // S35 "Horses jump over stuff.": Daniel's face, CRASH 4 on "jump"
  SUB[25] = [{ tag: 'horses', L: [3, 1.85, 46.5], a: 142, e: 2, head: 0.075, drift: D0, dof: true,
    beats: [B.crashIn('jump', 0.5, { lead: -0.15, dur: 0.42 })] }];

  // ---------------------------------------------------------------- ACT 3 (lines 26-38): S36-S50
  // S36 DONG seven: low beside him as he sets the crowns down; "Knight": low past his raised arm to the Knight medallion
  SUB[26] = [{ tag: 'seven', P: [6.4, 0.9, 43.6], L: [3, 0.9, 46], drift: DL,
    beats: [{ at: 'knight', P: [5.6, 1.0, 42.6], lookTo: [1.6, 3.6, 49.5], dur: 0.7, ease: 'out' }, B.push('baby', 0.9, 0.6)] }];
  // S37 the reveal: CRASH 5 on "horse"; S38 the kids stopped: near-still
  SUB[27] = [{ tag: 'reveal', L: [3, 2.0, 46.5], a: 8, e: 6, head: 0.07, drift: D0, dof: true,
      beats: [B.crashIn('horse', 0.45, { lead: -0.2, dur: 0.45 })] },
    { at: 'the', tag: 'silent', P: [0.2, 2.1, 50.0], L: [-5.4, 1.5, 45.6], drift: DR }];
  // S39 the L: low behind him crouched at e8 down the e-file to the bakery; "Two": up to the high top-down (e8, e7, e6, d6)
  SUB[28] = [{ tag: 'L', P: [9.8, 1.7, 48.8], L: [5.4, 1.4, 41.5], drift: DL,
    beats: [{ at: 'two', P: [3, 46, 22], lookTo: [1, 0, 31], dur: 1.0, ease: 'inOut' }] }];
  // S40 DONG eight, jump 1 over the bakery: side-on from f7, pan with him
  SUB[29] = [{ tag: 'bakery', trk: ['dan', [0, 0.6, 0], 0.9], L: [6, 0, 36], a: 78, e: 10, r: 7, drift: DF, beats: [B.orbit('bakery', -14, { dur: 0.7 })] }];
  // S41 jump 2 over the school: low on c5, the roof edge, him above it (dissolve in during the pan)
  SUB[30] = [{ tag: 'school', trk: ['dan', [0, 0.6, 0], 0.9], L: [-6, 0, 10], a: -96, e: 10, r: 7, dis: 0.15, drift: DF, beats: [B.orbit('school', 14, { dur: 0.7 })] }];
  // S42 jump 3: high 3/4 from the south-east: e4, Kyle, the ring, Mia, the landing
  SUB[31] = [{ tag: 'jump3', P: [10.5, 8.0, -35.5], L: [-1.5, 1.2, -24], drift: DL,
    beats: [B.push('over', 0.85, 0.8), { at: 'ring', dolly: 0.7, lookTo: [-5.5, 1.2, -29.5], dur: 0.6, ease: 'out' }] }];
  // S43 WIDE: inside the ring, Mia climbs on; S44 "Horsey?" medium, side 3/4, above the pawns
  SUB[32] = [{ tag: 'climb', P: [-3.0, 7.2, -22.4], L: [-6, 0.9, -30.2], drift: D0, beats: [B.crane('back', -6, { dur: 0.6 })] },
    { at: 'horsey', tag: 'horsey', P: [-8.9, 3.0, -27.7], L: [-5.7, 1.9, -30], drift: D0, beats: [B.push('horsey#1', 0.9, 0.5)] }];
  // S45 KEY: the escape, wide side-on from the west: near-still crouch, CRASH 6 at the apex ("over"), snap out for the landing ("stone")
  SUB[33] = [{ tag: 'escape', trk: ['dan', [0, 1.0, 0], 1], L: [0, 0, 0], a: -88, e: 9, r: 9.5, drift: DR, dof: true,
    beats: [B.crashIn('over', 0.55, { lead: -0.25, dur: 0.4 }), B.pullOut('stone', 1.9, 6, { dur: 0.6 })] }];
  // S46 DONG twelve: low on the tower, all twelve lit; S47 the ring slams on "closed": THE SHAKE
  SUB[34] = [{ tag: 'twelve', P: [22, 1.8, 38.5], L: [34, 18, 51.5], drift: DL, beats: [B.push('twelve', 0.8, 0.6)] },
    { at: 'the', tag: 'closed', P: [-1.5, 6.5, -23.5], L: [-6, 0.6, -30.4], drift: DL, shakeAt: 'closed', thump: 1.4,
      beats: [B.crane('nothing', 16, { dur: 0.6 })] }];
  // S48 the Fog slides back: high wide toward +Z (dissolve in during S47's pull-out)
  SUB[35] = [{ tag: 'fog', P: [-12, 26, -34], L: [-2, 4, 30], dis: 0.15, drift: DL,
    beats: [B.push('fog', 0.85, 1.0), { at: 'slid', P: [-6, 22, 8], lookTo: [0, 14, 84], dur: 1.0, ease: 'inOut' }] }];
  // S49 Mia laughing on his back: medium, side 3/4; "You": orbit to the front
  SUB[36] = [{ tag: 'laugh', L: [-18, 1.9, -6], a: -82, e: 4, head: 0.085, drift: D0, beats: [B.orbit('you', 16, { dur: 0.8 })] }];
  // S50 "I came back, didn't I?": Daniel, CRASH 7 on "didn't"
  SUB[37] = [{ tag: 'came', L: [-18, 2.0, -6], a: -100, e: 2, head: 0.08, drift: D0, dof: true, beats: [B.crashIn("didn't", 0.55, { lead: -0.15, dur: 0.42 })] }];
  // S51 ENDING: behind them low, crane up and back, then the whole lit board on "Horses"
  SUB[38] = [{ tag: 'end', L: [-18, 1.7, -6], a: 205, e: 8, r: 6, drift: DL,
    beats: [{ at: 'town', P: [-22, 14, -22], dur: 1.2, ease: 'inOut' }, { at: 'horses', P: [-12, 52, -50], lookTo: [-4, 0, 12], dur: 1.4, ease: 'inOut' }] }];
}
