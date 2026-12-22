// s10 "The Last Street" - ACT 1: lines 0-12, shots S01-S20 of docs/shotlist.md (the authority for every camera key; the
// staging is docs/STAGING.md). The chessboard town by day, the rule (the midnight step, never back), the Crown Gate, the
// queens, Daniel and Kyle, the crown gag, the lore of the Fog (greyday), its stone pawns, Mia on Second, the twelfth chime,
// the ball off the stone, Horsey at home.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 12], shots: { i: fn }, sub: { i: [...] } }).
// Rules kept here: feet on SET.groundY() always (never p.float), every jump has a crouch before, an arc with the leap pose and a
// crouch after; nobody slides (steps are E.walk strides); no T-poses (idle / mid-gesture poses only); no 2D graphics.
// The one code-built prop of this act is the ball of S18 (frame-gated: drawn only in a frame where this act's shot shows it).

export default function act1(E) {
  const { THREE, B, v3, PI, S, look, cam, clamp, lerp, CH, scene } = E;
  const SET = E.SET, C = () => SET.cast;
  E.CAM.cutOffset = 0.03;                                    // the reference cut (shotlist §1): one frame after the first word
  // drift presets (shotlist §1)
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DL = { v: 0.05, yaw: 0.2, pitch: 0.1, push: 0.15, mode: 'wander' };
  const at = (i, w) => { const x = E.lineWordTime(i, w, 0); return x === null ? E.TIMING.timing[i].start : x; };
  const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const g = (x, z) => SET.groundY(x, z);
  const P3 = (x, z, dy = 0) => v3(x, g(x, z) + dy, z);
  const LIV = (x, y, z) => v3(420 + x, y, z);
  const T = () => E.T;

  // ------------------------------------------------------------------ helpers
  // the pawn kids on their kid spots (rows 2-7), facing +Z; `step` 0..1 = the midnight stride one street forward (line 2)
  const KIDSQ = ['b2', 'f2', 'h2', 'c3', 'e3', 'h3', 'b4', 'e4', 'g4', 'c5', 'f5', 'a6', 'd6', 'g6', 'c7', 'd7', 'h7'];
  const KIDS = ['p1', 'p2', 'p3', 'p6', 'p9', 'p10', 'p11', 'p12', 'p13', 'p15', 'p16', 'p17', 'p0', 'p4', 'p5', 'p8', 'p14'];
  const STRIDE = 2.6;
  const kids = (o = {}, skip = [], step = null) => KIDS.forEach((id, k) => {
    if (skip.includes(id)) return;
    const p = SET.kid(KIDSQ[k]); p.x += (k % 3 - 1) * 1.2; const ry = PI + (k % 5 - 2) * 0.12;
    if (step) { const u = step(k); const a = P3(p.x, p.z), b = P3(p.x, p.z + STRIDE);
      if (u > 0 && u < 1) { const ch = E.walk(id, a, b, u, T(), { speed: 7, ...o }); ch.g.rotation.y = PI; return; }
      S(id, u >= 1 ? b : a, PI, { t: T(), calm: true, ...o }); return; }
    S(id, P3(p.x, p.z), ry, { t: T(), calm: true, ...o });
  });
  // the grown-ups on the First Street lawns (Mom on d1, Dad on e1); night = frozen mid-gesture with frost
  const FROZE = ['wave', 'chat', 'chin'];
  const adults = (night) => ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'].forEach((id, f) => { if (f === 3 || f === 4) return;
    const x = -42 + 12 * f + (f % 2 ? 1.6 : -1.4);
    S(id, P3(x, -37.5), PI + (f % 3 - 1) * 0.3, night ? { t: T(), calm: true, frozenPose: FROZE[f % 3], frost: 1, face: 'frozen' } : { t: T(), calm: true, face: 'happy' }); });
  const parents = (night) => {
    S('mom', P3(-6, -37.5), PI, night ? { t: T(), calm: true, frozenPose: 'wave', frost: 1, face: 'frozen' } : { t: T(), calm: true, face: 'happy' });
    S('dad', P3(6, -37.5), PI - 0.3, night ? { t: T(), calm: true, frozenPose: 'chat', frost: 1, face: 'frozen' } : { t: T(), calm: true, face: 'happy' }); };
  // one hop a -> b (ground to ground): crouch 0.25 s before t0, airborne t0..t0+dur (apex h), crouch 0.3 s after landing
  const hop = (t, a, b, t0, dur, h) => {
    if (t < t0) return { pos: a.clone(), o: { crouch: sm((t - (t0 - 0.25)) / 0.22) } };
    if (t > t0 + dur) return { pos: b.clone(), o: { crouch: 1 - sm((t - t0 - dur) / 0.3) } };
    const u = (t - t0) / dur, pos = a.clone().lerp(b, u);
    return { pos, o: { leap: Math.min(1, Math.sin(PI * u) * 1.6), air: 4 * h * u * (1 - u) } };
  };
  // walk a -> b over [t0, t1] and keep the feet on the real ground (the dais steps)
  const walkOn = (id, a, b, t0, t1, o = {}) => { const t = T(), u = clamp((t - t0) / (t1 - t0));
    if (u <= 0 || u >= 1) return S(id, u <= 0 ? a : b, E.face2(a, b) + PI, { t, calm: true, ...o });
    const ch = E.walk(id, a, b, u, t, o); ch.g.position.y = g(ch.g.position.x, ch.g.position.z); return ch; };

  // ------------------------------------------------------------------ the ball (S18): a kid's red / white panel ball, r 0.34
  const BALL_R = 0.34;
  const ball = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#f4efe6'; x.fillRect(0, 0, 256, 128);
    x.fillStyle = '#d2463c'; for (let k = 0; k < 4; k++) x.fillRect(k * 64, 0, 32, 128);
    x.fillStyle = '#2f6fb3'; x.fillRect(0, 56, 256, 16);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 32, 20), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55 }));
    m.castShadow = true; m.receiveShadow = true; m.name = 'A1Ball';
    m.userData._t = -1; Object.defineProperty(m, 'visible', { configurable: true, get() { return m.userData._t === E.T; }, set() {} });
    scene.add(m); return m;
  })();
  // the roll: in from frame left, square across the lens's view (from the east) at pawn 8 (10.5, 66), CLONK on "through" (contact: the
  // ball's surface on the pawn's base, radius 0.65), then back out toward the lens with one small hop, slowing down
  const PAWN = v3(10.5, 0, 66), DIR = v3(0.85, 0, 0.53).normalize(), HIT = PAWN.clone().addScaledVector(DIR, 0.65 + BALL_R);
  const ballAt = t => {
    const th = at(11, 'through') + 0.06, VIN = 6.0;
    let d, y = 0;                                         // d = distance from the contact point along DIR
    if (t < th) d = (th - t) * VIN;
    else { const s = Math.min(t - th, 1.4); d = 3.2 * s - 1.1 * s * s; y = Math.max(0, 2.2 * s - 4.9 * s * s); }
    const p = HIT.clone().addScaledVector(DIR, d);
    ball.position.set(p.x, g(p.x, p.z) + BALL_R + y, p.z);
    ball.rotation.set(-DIR.z * d / BALL_R, 0, DIR.x * d / BALL_R);   // rolls (spin follows the distance covered)
    ball.userData._t = E.T;
  };

  const shots = {};
  // 0 HOOK (day): Daniel on f7's kid spot facing -Z (up at the lens), the kids on rows 2-7, the grown-ups on First
  shots[0] = () => { look('day', v3(18, 1.6, 35)); const t = T();
    S('dan', P3(18, 35), 0, { t, calm: true, face: 'happy' }); kids({}, ['p12', 'p13']);
    S('p12', P3(13.6, 35.4), PI + 0.2, { t, calm: true }); S('p13', P3(22.6, 34.8), PI - 0.15, { t, calm: true });
    adults(false); parents(false); cam(); };
  // 1 First Street; the six-year-old hops off d1's lawn onto d2 on "start"
  shots[1] = () => { look('day', v3(-8, 1.6, -36)); const t = T(); adults(false); parents(false); kids({}, ['p1']);
    const h = hop(t, P3(-6, -36.4), P3(-6, -34.0), at(1, 'start') - 0.05, 0.42, 0.55);
    S('six', h.pos, PI, { t, calm: true, face: 'happy', ...h.o }); cam(); };
  // 2 midnight: the grown-ups frozen; every kid takes one stride forward together on "steps"; p7 walks up to the 3RD ST post
  shots[2] = () => { look('midnight', v3(0, 1, -10)); SET.chimes(12); const t = T(); adults(true); parents(true);
    const ts = at(2, 'steps') - 0.05; kids({}, [], k => clamp((t - ts - (k % 4) * 0.03) / 0.55));
    const tn = at(2, 'never') - 0.35; walkOn('p7', P3(-47.6, -26.4), P3(-47.6, -23.6), tn, tn + 0.75, { speed: 7 }); cam(); };
  // 3 the Crown Gate (day): p7 walks from e8 up the dais steps into the veil; the flash on "any"; out in a queen crown
  shots[3] = () => { look('day', v3(0, 2, 50)); const t = T(), ta = at(3, 'any');
    if (t < ta) walkOn('p7', P3(6, 44), P3(0.4, 52.4), 14.85, ta - 0.15, { hat: 'pawn', speed: 8 });
    else { const u = clamp((t - ta - 0.45) / 0.9);
      if (u > 0 && u < 1) { const ch = E.walk('p7', P3(0, 52.4), P3(0, 50.6), u, t, { hat: 'crown', face: 'grin', speed: 7 }); ch.g.position.y = g(0, ch.g.position.z); }
      else S('p7', P3(0, u >= 1 ? 50.6 : 52.4), 0, { t, calm: true, hat: 'crown', face: 'grin' }); }
    SET.veil(t > ta - 0.15 && t < ta + 0.5 ? 1 - 0.8 * sm((t - ta - 0.1) / 0.4) : 0.2); cam(); };
  // 4 queens: four crowned kids on the dais front pump their fists ("picks Queen"), then glide down files a c f h on "Queens"
  shots[4] = () => { look('day', v3(0, 1, 40)); const tq = at(4, 'queens'), t = T();
    ['r0', 'r1', 'r2', 'r3'].forEach((id, k) => { const x = [-9, -3, 3, 9][k], d = Math.max(0, t - tq - k * 0.12), z = 49.6 - d * 14 * Math.min(1, d / 0.25 + 0.3);
      S(id, P3(x, z), 0, { t, calm: true, face: 'grin', ...(t > tq + k * 0.12 ? { glide: 1 } : { pump: t > at(4, 'picks') ? 0.7 : 0 }) }); }); cam(); };
  // 5 Daniel on f7 facing the lens; Kyle glides in from +X along Seventh and stops beside him; "Tonight": Daniel turns to the Gate
  shots[5] = () => { look('day', v3(18, 1.6, 35)); const t = T(), tk = at(5, 'kyle'), tn = at(5, 'tonight');
    const turn = sm((t - (tn - 0.12)) / 0.35);
    S('dan', P3(18, 35), lerp(0.15, PI, turn), { t, calm: true, face: t > tn ? 'c_brave' : 'happy' });
    const u = clamp((t - (tk - 0.9)) / 1.4), ue = 1 - (1 - u) * (1 - u), p = v3(52, 0, 37.5).lerp(v3(20.6, 0, 35.9), ue); p.y = g(p.x, p.z);
    S('kyle', p, -PI / 2 + 0.25 * sm(u * 1.5 - 0.5), { t, calm: true, face: 'grin', glide: u < 1 ? 1 - sm((u - 0.8) / 0.2) : 0 });
    kids({}, ['p12', 'p13', 'p15', 'p16', 'p17']); cam(); };
  // 6 the crown gag: Mom, then Dad, then Kyle hold a crown out to him; he hugs the growing stack; Kyle steps aside at the end
  shots[6] = () => { look('day', v3(18, 1.6, 35)); const t = T(), td = at(6, 'dad'), tk = at(6, 'kyle'), tc = E.wordAbs('crown#2', E.TIMING.timing[6].start);
    const giver = t < td - 0.04 ? 'mom' : t < tk - 0.04 ? 'dad' : 'kyle', n = t < td - 0.04 ? 0 : t < tk - 0.04 ? 1 : 2;
    const dan = (face, o) => S('dan', P3(18, 35), 0, { t, calm: true, face, ...o });
    if (t < tc + 0.12) { dan(n ? 'puff' : 'happy', n ? { hold3: 1, stack: n } : {}); S(giver, P3(18, 33.1), PI, { t, calm: true, offer: 1, face: 'happy' }); }
    else { dan('puff', { hold3: 1, stack: 3 }); walkOn('kyle', P3(18, 33.1), P3(16.0, 33.4), tc + 0.12, tc + 0.62, { face: 'grin', speed: 7 });
      if (t >= tc + 0.62) S('kyle', P3(16.0, 33.4), PI + 0.7, { t, calm: true, face: 'grin' }); }
    // the other two givers stand by behind him (every lens of S09-S11 is on the -Z side), watching
    if (giver !== 'mom') S('mom', P3(20.8, 37.2), -0.5, { t, calm: true, face: 'happy' });
    if (giver === 'kyle' || t >= tc + 0.12) S('dad', P3(15.4, 37.4), 0.5, { t, calm: true, face: 'happy' });
    cam(); };
  // 7 lore (greyday): the chess clock monument, the town, the grey board and the Fog: nobody
  const clockState = (u) => { const ch = SET.chess; if (!ch) return; if (ch.plungerFog) ch.plungerFog.position.y -= 0.22 * u; if (ch.plungerTown) ch.plungerTown.position.y += 0.22 * u;
    if (ch.handFog) ch.handFog.rotation.z -= 0.35 * u; };
  // (QA_STORY: the eyes up (1.3) so "the Fog" reads as someone across the board, not as weather)
  shots[7] = () => { look('greyday', v3(-12, 4, 70)); clockState(0); SET.fogEyes(1.3, 1); cam(); };
  // 8 the clock: the Fog's plunger clacks down on "moves" (the town's pops up), the Fog rolls toward the town
  shots[8] = () => { look('greyday', v3(-24, 3, 56)); const t = T(), tm = at(8, 'moves') - 0.04;
    clockState(clamp((t - tm) / 0.1)); SET.fogRoll(3 * sm((t - tm) / 0.9)); SET.fogEyes(1.3, 1); cam(); };   // QA_STORY: roll 2 u -> 6 u, eyes up
  // 9 the stone pawn row in the Fog (greyday); then (day) Mia on d2 waving at the lens, Mom smiling behind her
  shots[9] = () => { const t = T(), tm = at(9, 'this') - 0.05;
    if (t < tm) { look('greyday', v3(0, 1.6, 66)); cam(); return; }
    look('day', v3(-6, 1.3, -30));
    S('mia', P3(-6, -30), PI + 0.15, { t, calm: true, face: 'happy', waveR: sm((t - at(9, 'mia') + 0.1) / 0.3) });
    S('mom', P3(-6.4, -37.4), PI - 0.1, { t, calm: true, face: 'happy' }); S('dad', P3(-2.6, -37.6), PI - 0.4, { t, calm: true, face: 'happy' });
    adults(false); cam(); };
  // 10 the tower face (greyday): bulb 12 red, one soft pulse on "twelfth"; then (S17) one pawn's sleeping child face
  shots[10] = () => { look('greyday', v3(34, 18, 51)); const t = T(), tw = at(10, 'twelfth');
    SET.chimes(0, { red12: true, pulse: Math.max(0, 1 - Math.abs(t - tw - 0.15) / 0.35) }); SET.clock(11, 59); cam(); };
  // 11 the row of faces, then the ball rolls in and bounces back off the stone ("Nothing gets through stone")
  shots[11] = () => { look('greyday', v3(3.5, 1.5, 66)); if (T() > at(11, 'nothing') - 0.2) ballAt(T()); cam(); };
  // 12 the living room (evening): Horsey: Daniel carries Mia across the rug and hops over the floor cushion on "jump"
  shots[12] = () => { look('evening', LIV(0, 1.2, 0)); const t = T(), tj = at(12, 'jump') - 0.1;
    if (E.curLook.indoor && E.warm) { E.warm.position.copy(LIV(-1.4, 3.4, 1.6)); E.warm.intensity = 2.4; }
    // he stands on the rug facing -X (his back, and Mia on it, to the lenses), bouncing like a horse (knees only, grounded); the
    // hop over the cushion: crouch, airborne 0.55 s (apex 0.85, feet clear the cushion top 0.29 by > 0.5), crouch on landing
    const xa = 0.4, xb = -2.6, z = 0.55;
    let pos, o = {};
    if (t < tj - 0.3) { pos = LIV(xa, 0, z); o = { crouch: 0.22 * (0.5 - 0.5 * Math.cos((t - 51.9) * 2 * PI * 1.7)) }; }
    else { const h = hop(t, LIV(xa, 0, z), LIV(xb, 0, z), tj, 0.55, 0.85); pos = h.pos; o = h.o; }
    C().piggy(pos, PI / 2, { dan: { t, face: 'laugh', hat: 'pawn', ...o }, mia: { t, face: 'laugh', rideSwing: o.leap ? 1 : 0 } }); cam(); };

  // ------------------------------------------------------------------ THE CUT (docs/shotlist.md §2, act 1)
  const sub = {};
  // S01 HOOK 0.00-5.77 unbroken: Daniel on f7 in frame 1, up and back to the high board, down onto Seventh's kids, push on "hat"
  sub[0] = [{ tag: 'hook', P: [18.3, 2.85, 32.6], L: [18, 1.95, 35], drift: DL,
    beats: [{ at: 'town', P: [21, 40, 66], lookTo: [6, 0, 6], dur: 1.15, ease: 'inOut' },
      { at: 'chessboard', P: [19, 36, 63], dur: 0.8, ease: 'out' },
      { at: 'every', P: [16.4, 3.6, 27.5], lookTo: [17.6, 1.5, 36], dur: 0.9, ease: 'inOut' },
      B.push('hat', 0.72, 0.7, { ease: 'out' })] }];
  // S02 First Street grown-ups, then the six-year-old hops onto Second ("You")
  sub[1] = [{ tag: 'first', P: [-0.5, 2.1, -29.0], L: [-9, 1.9, -38.4], drift: DL,
    beats: [B.orbit('back', 10, { dur: 0.7 }), { at: 'you', P: [-2.2, 1.35, -30.2], lookTo: [-6, 0.9, -35.2], dur: 0.7, ease: 'out' }] }];
  // S03 midnight low on First's lawn, crane up and back on "and" for the step; S04 "Never back": the 3RD ST post
  sub[2] = [{ tag: 'freeze', P: [-0.6, 1.5, -33.4], L: [-6.8, 1.9, -37.6], drift: DL,
      beats: [B.push('freeze', 0.8, 0.7, { ease: 'inOut' }), { at: 'and', P: [4, 17, -39], lookTo: [6, 0, -8], dur: 1.0, ease: 'inOut' }] },   // QA_STORY: crane to y 17 over rows 2-5 (was (-1, 30, -36.5): the kids' one step was specks)
    { at: 'never', tag: 'sign', P: [-42.0, 2.0, -24.2], L: [-50.4, 2.4, -22.9], drift: DL, beats: [B.push('back', 0.8, 0.5)] }];
  // S05 the Gate whole; push on "Crown", crane on the flash ("any")
  sub[3] = [{ tag: 'gate', P: [-2, 2.8, 34], L: [0, 5.5, 53], drift: DL, beats: [B.push('crown', 0.78, 1.0), B.crane('any', 6, { dur: 0.6 })] }];
  // S06 the queens on the dais (dissolve in during the S05 crane); "Queens": up and back behind the Gate, four straight lines
  sub[4] = [{ tag: 'queens', P: [0, 5, 29], L: [0, 2.0, 49], dis: 0.15, drift: DL,
    beats: [B.push('picks', 0.85, 0.6)] },
    // (QA_STORY: was a ground lens at (0.6, 2.8, 33) facing the dais: the queens came straight at it and passed it in ~0.9 s, so
    // "zoom in straight lines" showed an empty dais; now high over the dais front looking down the board: they shoot out under the lens and the four lanes recede side by side)
    { at: 'queens', tag: 'zoom', P: [-3, 13, 49.5], L: [-3, 0, 28], drift: DL, beats: [B.push('straight', 0.92, 0.7)] }];
  // S07 "I'm Daniel": medium on him, Kyle glides in, orbit to the two-shot; S08 "Tonight": behind him onto the Gate (dissolve)
  sub[5] = [{ tag: 'dan', L: [18.7, 1.6, 35.3], a: 192, e: 4, head: 0.09, drift: D0, beats: [B.orbit('kyle', -26, { dur: 0.8 }), B.push('year', 0.85, 0.6)] },
    { at: 'tonight', tag: 'ahead', P: [20.2, 2.4, 31.6], L: [9, 3.5, 50], dis: 0.15, drift: DL, beats: [{ at: 'reach', P: [20.7, 2.9, 30.6], dur: 0.9, ease: 'out' }] }];
  // S09-S11 the crown gag: three quick mediums, S11 ends on a snap pull-out to the stack
  sub[6] = [{ tag: 'mom', L: [18, 1.75, 34.1], a: 128, e: 4, head: 0.075, drift: D0, beats: [B.push('crown', 0.85, 0.5)] },
    { at: 'dad', tag: 'dad', L: [18, 1.85, 34.3], a: -100, e: 2, head: 0.075, drift: D0, beats: [B.push('crown', 0.85, 0.5)] },
    { at: 'kyle', tag: 'kyle', L: [18, 1.8, 34.4], a: 142, e: 8, head: 0.085, drift: D0, beats: [B.pullOut('crown', 1.7, 6, { lead: 0.12, dur: 0.45 })] }];
  // S12 lore: the chess clock, up to the high wide (town, balustrade, grey board, the Fog)
  sub[7] = [{ tag: 'lore', P: [-22.6, 2.3, 47.6], L: [-24, 2.6, 54], drift: DL,
    // (QA_STORY: "grey" lookTo (-22, 5, 72) -> (-11, 6, 78): the old aim had the bank as a flat grey sky with the eyes off the right edge)
    beats: [{ at: 'town', P: [-26, 5.5, 44.5], lookTo: [-24, 3, 56], dur: 1.0, ease: 'inOut' }, { at: 'grey', P: [-25.5, 9, 40], lookTo: [-11, 6, 78], dur: 1.0, ease: 'out' }] }];
  // S13 the chess clock with the Fog behind (dissolve in during the crane); the plunger and the Fog's roll on "moves"
  // (QA_STORY: on "Every" up and back over the clock to the bank, so the Fog's roll toward the town on "moves" is on screen; the
  // old close kept the clock filling the frame and the roll happened behind it)
  sub[8] = [{ tag: 'clock', P: [-25.5, 1.9, 48.6], L: [-24, 2.5, 54.3], dis: 0.15, drift: DL,
    beats: [{ at: 'every', P: [-27, 5.5, 43], lookTo: [-12, 5, 78], dur: 0.9, ease: 'inOut' }, { at: 'moves', P: [-26.4, 5.2, 44.4], dur: 0.8, ease: 'out' }] }];
  // S14 low along the stone pawn row; S15 Mia on d2 waving, Mom behind: CRASH 1 on "Mia"
  sub[9] = [{ tag: 'row', P: [-6.8, 1.35, 63.3], L: [-3.5, 1.1, 66], drift: DL, beats: [B.track('ring', [3.5, 1.1, 66], 1.2)] },
    { at: 'this', tag: 'mia', L: [-6, 1.05, -30.8], a: 12, e: 6, r: 5.2, drift: D0, beats: [B.crashIn('mia', 0.45, { lead: -0.1 }), B.pullOut('six', 1.6, 8, { dur: 0.5 })] }];
  // S16 the tower face, bulb 12 red; S17 (dissolve) one pawn's face, near-still, then down the row of faces (line 11)
  sub[10] = [{ tag: 'tower', P: [28.6, 13, 37], L: [34, 19.4, 50.7], drift: DL, beats: [B.push('twelfth', 0.7, 0.8)] },
    { at: 'she', tag: 'face', P: [2.6, 1.6, 62.9], L: [3.5, 1.45, 66], dis: 0.15, drift: DR }];
  sub[11] = [{ cont: true, tag: 'face', beats: [{ at: 'those', P: [-7, 1.5, 61.8], lookTo: [16, 1.3, 66.2], dur: 0.9, ease: 'inOut' }] },
    // S18 "Nothing gets through stone": the ball off a pawn (side, low)
    { at: 'nothing', tag: 'ball', P: [12.7, 1.15, 62.9], L: [10.5, 1.2, 66], drift: D0, beats: [B.crane('stone', 6, { dur: 0.5 })] }];
  // S19 the room wide; S20 low on the hop over the cushion on "jump"
  sub[12] = [{ tag: 'liv', fr: 'LIV', P: [-3.6, 2.0, 3.9], L: [-0.2, 1.25, 0.5], drift: DF, beats: [B.push('horsey', 0.85, 0.7)] },
    { at: 'she', tag: 'hop', fr: 'LIV', P: [-4.4, 0.9, 3.4], L: [-0.6, 1.2, 0.5], drift: D0, beats: [B.whipTo('jump', [-2.1, 1.2, 0.5], { dur: 0.6, lead: 0.05 })] }];

  return { lines: [0, 12], shots, sub };
}
