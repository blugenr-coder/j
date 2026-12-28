// docs/shotlist.md as runnable sub-shot lists (TEST=sl23): #23 "Never Look Back" cut on build/timing.json (37 lines, the PIPER
// PLACEHOLDER now, the user's recording later). Camera + staging per line on the real #23 pieces: m23/world23 (sets, props, looks,
// fx), m23/creature23 (the GLB parrot PAR + worm WORM rigs), m23/contact23 (talonGrab23 / talonStrike23 / hangClaw23) and the cast23
// pose helpers, so framing, light and blocking can be judged on a still. The acts part copies LN[i] (stage + subs) into act1.js
// (lines 0-11), act2.js (12-24), act3.js (25-36).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never seconds.
// Each sub-shot has a lens fn (A, t) -> { P, L } re-solved every frame and written into the sub-shot's P / L before cam(), so the
// engine's beats (crash-ins) and drift ride on top. NO UI: the copied voices are audio only (the beak opens), captions are the engine's.
// Run: one still per SHOT: OUT=<dir> SEGS=1,5 FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s23/shotlist/shots23.js
//      clips: TEST=sl23 T0= T1= node src/render_range.js video 360 640 24     QA: TEST=sl23 LINES=a-b STEP=0.0333 node src/qa22.js
import { world23, LAYOUT23 } from '../story/m23/world23.js';
import { creatures23 } from '../story/m23/creature23.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #23 world + creatures
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T23 = SET.T23 && SET.T23.houses && SET.PAR23 && SET.PAR23.carry ? SET.T23 : world23(E);
  const CR = SET.PAR23 && SET.PAR23.carry && SET.talonGrab23 ? { PAR: SET.PAR23, WORM: SET.WORM23 } : creatures23(E, T23);
  const PAR = CR.PAR, WORM = CR.WORM, L23 = LAYOUT23;
  const tn = SET.tn, T0 = tn(0, 0, 0);
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl23: no word ${w} in line ${i}`); };
  const ST = i => TM[i].start, EN = i => TM[i].end;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const ramp = (t, t0, d = 0.3) => sm(t0, t0 + Math.max(0.25, d), t);              // every state change eased >= 0.25 s
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const mid = ids => ids.map(head).reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / ids.length);
  const mv = (P0, L0, P1, L1, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d)), L: X.clone().add(v3(0, dy, 0)) }; };
  const arc = (X, az0, az1, el, d0, d1, dy, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return around(X, lerp(az0, az1, k), el, lerp(d0, d1, k), dy); };
  const hArc = (ids, az0, az1, el, d0, d1, dy, ta, tb) => t => arc(mid(ids), az0, az1, el, d0, d1, dy, ta, tb)(t);
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('SL23', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const f3 = p => p.clone().sub(T0).toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const SOUTH = PI, NORTH = 0;
  // ground (world y) under a world (x, z): the plateau 4.5 m for the square, the ramp, flat Bakery Street
  const gyW = (x, z) => tn(0, SET.gh23(z - T0.z), 0).y;
  const gp = (x, z) => tn(x, SET.gh23(z), z);                                   // a town point ON the ground
  const roofW = fb => (x, z) => { const y = SET.roofY23(x - T0.x, z - T0.z); return y == null ? fb : tn(0, y, 0).y; };
  // the registered floors (the bakery step, the nest lining, the bedroom): raycast down onto T23.floors
  const rcG = new THREE.Raycaster();
  const floorY = (x, z, from) => { rcG.set(tn(x, from, z), v3(0, -1, 0)); const h = rcG.intersectObjects(T23.floors.filter(f => f.visible !== false), true)[0]; return h ? h.point.y : gyW(tn(x, 0, z).x, tn(x, 0, z).z); };
  const st = (id, p, ry, t, face = 'normal', o = {}) => { if (!CH[id]) return null; E.S(id, p.clone(), ry, { t, face, calm: true, ...o }); CH[id].setFace(face); SET.groundFeet(id, o.gy || gyW); SET.qaState22 && SET.qaState22(id, 'feet'); return CH[id]; };
  const walkTo = (id, A, Bp, u, t, o = {}) => { const ch = E.walk(id, A, Bp, clamp(u), t, { speed: 9, calm: true, face: o.face || 'normal', ...o }); if (o.face) ch.setFace(o.face); SET.groundFeet(id, o.gy || gyW); return ch; };
  const coverC = z => SET.coverC23(z);
  const PERCH = () => SET.MAP.Perch23;
  const perch = (t, o = {}) => PAR.perch({ p: PERCH(), ry: PI, t, tail: { pitch: 0.85, fan: 0.3 }, ...o });
  const torsoC = id => SET.partBox(id, 'Torso').c.clone();
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i]);
  const KX = Array.from({ length: 8 }, (_, k) => 'k' + (k + 1)).filter(i => CH[i]);
  const DUSK = { look: 'fdusk' }, SUN = { look: 'fsunset' }, DAY = { look: 'fday' }, ROOM = { look: 'froom' };
  // flashbacks (28, 30): the look's 2D grade desaturated for that frame only (restored at the top of every frame)
  const SAT0 = {}; for (const k of ['fdusk', 'fsunset', 'fday', 'froom']) if (E.LOOKS[k]) SAT0[k] = E.LOOKS[k].sat;
  const satRestore = () => { for (const k in SAT0) E.LOOKS[k].sat = SAT0[k]; };

  // ================================================================================================ CONTACT SEQUENCES
  // THE GRAB (0, 10-11, 13-15, 34): standFn() poses the victim on the ground; at tG the talons close round the torso. Pose blends:
  //   person  : SET.mix22([id], w, standFn, grabFn), w = ramp(t, tG, 0.3)   (joint slerp, 0.3 s)
  //   parrot  : PAR.mix(approach, grab.pose, w)                              (the same 0.3 s; grab = SET.talonGrab23's solved pose)
  //   close   : talonGrab23 o.close = ramp(t, tG, 0.3)   (toes open -> wrapped)
  //   lift    : the torso centre C rises from tG + 0.2 (lift(t) metres up, dz metres along the street toward the steeple)
  // The approach pose (dive / strike) is passed in; qaHeldBy is set by talonGrab23.
  const grabSeq = (id, standFn, approach, t, tG, o = {}) => {
    standFn(); CH[id].g.updateMatrixWorld(true); const C0 = o.C0 ? o.C0.clone() : torsoC(id);
    const w = ramp(t, tG, 0.3);
    const up = (o.lift ?? 7) * sm(tG + 0.2, tG + (o.liftDur ?? 1.6), t), dz = (o.dz ?? -5) * sm(tG + 0.4, tG + (o.liftDur ?? 1.6) + 0.4, t);
    const C = C0.clone().add(v3(0, 0.25 * w + up, dz));
    if (w <= 0) { PAR.pose(approach); PAR.root.userData.qaHeldBy = null; return { C, w, r: null }; }
    let r = null;
    const grabFn = () => { r = SET.talonGrab23(id, C, o.ry ?? SOUTH, t, { face: o.face ?? 0, kick: o.kick ?? 0.6, mood: o.mood || 'fright', arms: o.arms, close: w, tilt: o.tilt }); };
    SET.mix22([id], w, standFn, grabFn);
    if (r && w < 1) PAR.pose(PAR.mix(approach, r.pose, w)); else if (r) PAR.pose(r.pose);
    return { C, w, r };
  };
  // the dive from the perch to a world point, u eased 0..1 (P.dive: nose down, wings half-tucked then flared)
  const dive = (to, u, o = {}) => PAR.dive({ from: o.from || PERCH(), to, arc: o.arc ?? 2.0 }, clamp(u, 0, 0.999));

  // ================================================================================================ ACT 1 (lines 0-11)
  // ---- THE HOOK (0) + its replays (30 flash, 34 overhead): Mr. Pike stopped mid-stride, half-turned to the church, the FRONT foot over
  // the AJAR cover 45.8 (the unremarked clue), the parrot already diving at him, his wife (the baker) watching from the bakery window.
  const PIKE = gp(0.35, 44.2);
  const pikeStand = (t, k = 1, o = {}) => () => { SET.pikeTurn23('pike', o.p || PIKE, SOUTH, k, t, { gy: gyW, dist: o.dist ?? 0 }); };   // (props are pooled per frame: carry23 ONCE, after the final pose)
  const bakerWin = (t, face = 'fright') => { const pane = T23.shopPane ? new THREE.Box3().setFromObject(T23.shopPane).getCenter(v3()) : tn(10.2, 2.4, 64.9);
    const p = pane.clone().add(v3(1.1, 0, 0)); p.y = floorY(p.x - T0.x, p.z - T0.z, 3.0); st('baker', p, PI / 2, t, face, { gy: () => p.y }); };
  const pikeGrab = (t, tG, o = {}) => {
    const kS = o.k ?? 1; let grabP = null;
    // the approach: dive from the perch to the grab pose's root (solved once on the first grab frame so the dive ends where the grab starts)
    const g0 = (() => { pikeStand(t, kS)(); const C0 = torsoC('pike'); const r = SET.talonGrab23('pike', C0.clone().add(v3(0, 0.25, 0)), SOUTH, t, { face: 0, kick: 0.6, close: 0.01 }); return { C0, p: r.pose.p.clone() }; })();
    grabP = g0.p; const u = o.u ? o.u(t) : lerp(0.8, 1, sm(ST(0), tG, t));
    const ap = dive(grabP, u, { arc: 1.2 });
    PAR.reset(); return grabSeq('pike', pikeStand(t, kS), ap, t, tG, { C0: g0.C0, lift: o.lift ?? 7.5, dz: o.dz ?? -2, liftDur: 1.5 });
  };
  const PK = L23.named.pike;
  LN[0] = { ...DUSK, stage: (t, tag) => {
    const tG = W(0, 'takes'); bakerWin(t);
    const g = pikeGrab(t, tG);
    // the cover: AJAR (0.1) until the lift, then CLANKS shut (0.25 s) as Pike leaves the ground
    SET.cover23(PK, 0.1 * (1 - ramp(t, tG + 0.35, 0.25)), v3(0.7, 0, 0.7).normalize());
    if (t > tG + 0.35) SET.fx23.dust(coverC(PK).add(v3(0, 0.05, 0)), t - tG - 0.35, 0);
    if (g.w <= 0) SET.qaState22('pike', 'feet'); SET.carry23('pike', 'ArmR', 'briefcase');
    return {}; }, subs: [
    // S01 frame 0 MID-ACTION: low on the street south of Pike looking UP the street: the cover ajar in the foreground under his raised
    // front foot, Pike half-turned, the parrot diving at the lens out of the dusk with its head + beak readable, the banner beyond.
    sp('hook', 0, (A, t) => mv(tn(-2.2, 1.05, 50.0), tn(0.3, 3.6, 40.0), tn(-1.9, 1.1, 49.2), tn(0.3, 3.5, 40.6), ST(0), W(0, 'the'))(t), { drift: DS, wide: 40 }),
    // S02 'the Parrot takes you': reverse, high over Pike's shoulder looking DOWN the street: the talons close round his torso, he is
    // lifted toward the lens, the cover clanks shut, his wife small in the lit bakery window. Crash-in on 'takes'.
    sp('takes', 'the', (A, t) => mv(tn(-5.6, 5.4, 35.2), tn(1.6, 3.4, 46.5), tn(-5.2, 5.6, 35.8), tn(1.8, 4.0, 46.5), W(0, 'the'), ST(1))(t), { drift: DS, wide: 50, lmax: 12, beats: [crash([0, 'takes'], 0.55)] }),
  ] };
  // L1 "It's bigger than a bus. It lives on the church steeple.": low from the square, the parrot lands on the tower crown beside the
  // nest (PAR.land eased 'it's' -> 'lives'), townsfolk in the square for scale, a slow tilt up.
  const SQF = [['v3', -4.5, -31.5], ['k1', -2.6, -32.6], ['v5', 2.0, -33.0], ['k2', 3.6, -31.0]];
  LN[1] = { ...DUSK, stage: (t) => {
    const u = sm(ST(1), W(1, 'lives'), t); PAR.pose(u < 1 ? PAR.land({ p: PERCH(), ry: PI, h: 4.5, t }, u) : perch(t));
    SQF.forEach(([id, x, z], j) => st(id, gp(x, z), PI - 0.3 + j * 0.2, t + j, 'awe', { headX: -0.4 })); return {}; }, subs: [
    sp('land', 0, (A, t) => mv(tn(5.0, 5.6, -17.5), tn(0.5, 18, -36), tn(4.4, 5.4, -18.6), tn(0, 26, -40), ST(1), ST(2))(t), { drift: DF, wide: 60 }),
  ] };
  // L2 "Mr. Pike heard his wife behind him. "Peter!" He turned. Gone." FAST REPLAY from the side: Pike walking down to his spot, the
  // call from behind (audio only), he stops and turns; whoosh: the wing passes, he is gone, the briefcase spins on the cobbles.
  const PZ0 = 40.4;
  const pikeWalkK = t => ramp(t, W(2, 'peter') - 0.15, 0.4);
  const pikeP = t => { const zz = Math.min(PIKE.z - T0.z, PZ0 + 1.25 * (t - ST(2))); return gp(0.35, zz); };
  LN[2] = { ...DUSK, stage: (t, tag) => {
    const tG = W(2, 'gone') - 0.12; const k = pikeWalkK(t), dist = 1.25 * (t - ST(2));
    const stand = () => { SET.pikeTurn23('pike', pikeP(t), SOUTH, k, t, { gy: gyW, dist }); };
    if (tag === 'side') { stand(); SET.carry23('pike', 'ArmR', 'briefcase'); PAR.pose(perch(t)); PAR.root.visible = false; return {}; }
    // 'he': the grab (the replay: the parrot sweeps in low behind him), the case let go at the grab (world matrix kept) and spinning
    const C0 = (() => { stand(); return torsoC('pike'); })();
    const r0 = SET.talonGrab23('pike', C0.clone().add(v3(0, 0.25, 0)), SOUTH, t, { face: 0, close: 0.01 });
    const ap = dive(r0.pose.p.clone(), lerp(0.55, 1, sm(W(2, 'he'), tG, t)), { from: tn(0, 14, 20), arc: 0.8 });
    grabSeq('pike', stand, ap, t, tG, { C0, lift: 9, dz: -8, liftDur: 1.2 });
    SET.cover23(PK, 0.1 * (1 - ramp(t, tG + 0.3, 0.25)), v3(0.7, 0, 0.7).normalize());
    SET.drop23('briefcase', PIKE.clone().add(v3(0.55, 1.25, 0.15)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4, 0)), t, tG, { spin: 3, tumble: 2, gy: gyW });
    return {}; }, subs: [
    sp('side', 0, (A, t) => { const p = pikeP(t); return { P: p.clone().add(v3(-6.4, 2.4, -4.6)), L: p.clone().add(v3(2.6, 1.6, 6.0)) }; }, { drift: DS, wide: 40 }),
    sp('he', 'he', (A, t) => mv(tn(-5.6, 1.4, 49.8), tn(0.3, 2.4, 43.6), tn(-5.0, 1.3, 49.2), tn(0.3, 2.0, 44.4), W(2, 'he'), ST(3))(t), { drift: DS, wide: 30, beats: [crash([2, 'gone'], 0.65)] }),
  ] };
  // L3 "So nobody turns around. We walk home like robots." the kids walking home stiff-necked (robotWalk23), Daniel + Mia among them;
  // from the front walking backwards ahead of the group; small crash-in on 'robots'.
  const ROBO = [['dan', -0.9, 50.5], ['mia', 0.7, 50.8], ['k2', -2.6, 48.6], ['k1', 2.5, 48.2], ['k3', -0.2, 46.4], ['k4', 3.4, 45.6], ['k5', -3.6, 45.2]];
  LN[3] = { ...DUSK, stage: (t) => { const tt = t - ST(3); ROBO.forEach(([id, x, z]) => CH[id] && SET.robotWalk23(id, gp(x, z), SOUTH, tt, { gy: gyW })); return {}; }, subs: [
    sp('robots', 0, (A, t) => { const tt = t - ST(3), s = 1.05 * 1.0; return mv(tn(0.4, 1.7, 57.0 + s * tt), tn(0, 1.4, 50.0 + s * tt), tn(0.3, 1.6, 56.2 + s * tt), tn(-0.1, 1.45, 50.6 + s * tt), ST(3), ST(4))(t); }, { drift: DS, wide: 25, beats: [crash([3, 'robots'], 0.75)] }),
  ] };
  // L4 GAGS "Every corner has a DON'T TURN sign. Grandpa wears a neck brace.": push on the red DON'T TURN sign at the bakery-street
  // corner (readable > 0.8 s); Grandpa in the huge neck brace turning his whole body like a tank (turn23 stiff, the head locked).
  const GP4 = gp(2.6, 79.0);
  LN[4] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'sign') { st('v7', gp(3.0, 80.0), SOUTH + 0.15, t, 'stiff', { walk: t * 6, amp: 0.6 }); return {}; }
    SET.turn23('gpa', GP4, SOUTH, SOUTH + PI / 2, t, W(4, 'grandpa') + 0.2, { stiff: true, dur: 1.3, gy: gyW }); SET.stickAt && SET.stickAt('gpa', GP4.clone().add(v3(0.4, 0, 0.4))); return {}; }, subs: [
    sp('sign', 0, (A, t) => mv(tn(2.4, 2.0, 87.0), tn(7.2, 2.3, 82.2), tn(3.6, 2.2, 85.4), tn(7.2, 2.4, 82.2), ST(4), W(4, 'grandpa'))(t), { drift: DD, wide: 20 }),
    sp('tank', 'grandpa', (A, t) => { const h = GP4.clone().add(v3(0, 2.2, 0)); return arc(h, 25, -10, 4, 4.6, 4.1, -0.4, W(4, 'grandpa'), ST(5))(t); }, { drift: DD, wide: 20 }),
  ] };
  // L5 "I'm Daniel. My sister Mia is seven. Say her name, and her head twitches.": two-shot on the street (Daniel glasses, blue hoodie,
  // Mia with her bunny); 'say': a kid behind calls "Mia?" (to a different Mia), her head twitches, Daniel steadies it with two fingers.
  const MIA5 = gp(2.6, 49.0);
  LN[5] = { ...DUSK, stage: (t, tag) => {
    const times = [W(5, 'name'), W(5, 'twitches') - 0.15];
    SET.twitch23('mia', MIA5, SOUTH - 0.2, t, times, { gy: gyW }); SET.carry23('mia', 'ArmL', 'bunny');
    if (tag === 'dan') st('dan', MIA5.clone().add(v3(-1.15, 0, 0.1)), SOUTH + 0.25, t, 'friendly');
    else { SET.steady23('dan', 'mia', t, { side: 1, gy: gyW }); st('k6', gp(0.2, 45.4), SOUTH + 0.3, t, 'normal'); st('k7', gp(-1.0, 45.8), SOUTH - 0.6, t, 'happy'); }
    return {}; }, subs: [
    sp('dan', 0, (A, t) => hArc(['dan', 'mia'], 14, 4, 5, 3.6, 3.2, -0.35, ST(5), W(5, 'say'))(t), { drift: DD, wide: 15 }),
    sp('twitch', 'say', (A, t) => hArc(['dan', 'mia'], 48, 38, 5, 3.4, 3.0, -0.35, W(5, 'say'), ST(6))(t), { drift: DD, wide: 15, beats: [crash([5, 'twitches'], 0.7)] }),
  ] };
  // L6 "Grandpa says parrots copy voices. This one hears the whole town.": Grandpa finger raised (medium); 'this': the wide from above
  // the town, sound-wave rings flowing up from all over town to the parrot on the steeple (fx23.waves).
  LN[6] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'finger') { SET.fingerUp23('gpa', GP4, SOUTH, t, { gy: gyW, wag: 1 }); return {}; }
    PAR.pose(PAR.tiltDown(t, W(6, 'this'), { p: PERCH(), ry: PI, eye: 'L', tail: { pitch: 0.85, fan: 0.3 } })); SET.fx23.waves(t - W(6, 'this') + 1.2, ramp(t, W(6, 'this'), 0.4)); return {}; }, subs: [
    sp('finger', 0, (A, t) => { const h = head('gpa').add(v3(-0.4, 0, 0)); return arc(h, 20, 10, 4, 4.4, 3.9, -0.4, ST(6), W(6, 'this'))(t); }, { drift: DD, wide: 20 }),
    sp('waves', 'this', (A, t) => mv(tn(26, 32, 40), tn(-1, 15, -12), tn(22, 31, 34), tn(-1, 17, -18), W(6, 'this'), ST(7))(t), { drift: DF, wide: 120 }),
  ] };
  // L7 "It sits on the steeple all day, staring down. Choosing.": the parrot perched on the crown (wide, the steeple + nest); 'staring':
  // the head close, angled DOWN at the street (at the cobbles, not at people: the clue), one eye narrowing on 'choosing'.
  LN[7] = { ...DUSK, stage: (t, tag) => { PAR.pose(tag === 'perch' ? perch(t, { look: [0.3, 0] }) : PAR.tiltDown(t, W(7, 'staring') - 0.2, { p: PERCH(), ry: PI, eye: 'L', tail: { pitch: 0.85, fan: 0.3 } })); return {}; }, subs: [
    sp('perch', 0, (A, t) => mv(tn(9.5, 30.0, -20.0), tn(0, 28.5, -38), tn(8.6, 30.4, -21.5), tn(0, 29.0, -38), ST(7), W(7, 'staring'))(t), { drift: DF, wide: 40 }),
    sp('choose', 'staring', (A, t) => mv(tn(5.6, 34.6, -28.8), tn(0, 35.4, -34.0), tn(5.0, 34.5, -29.4), tn(0, 35.2, -34.0), W(7, 'staring'), ST(8))(t), { drift: DD, wide: 30, fov: 60, beats: [crash([7, 'choosing'], 0.8)] }),
  ] };
  // L8 "From my window, I watched my classmate Zoe walk home.": over Daniel's shoulder in his bedroom window (room lit), straight up
  // Bakery Street to the steeple; crash-in down the street to Zoe (purple hoodie, pink backpack) on 'zoe'.
  const zoeZ = t => Math.min(86.0, 78.0 + 1.4 * (t - ST(8)));
  const zoeWalk = t => { const z = zoeZ(t), z0 = 78.0; walkTo('zoe', gp(0.3, z0), gp(0.3, 86.0), (z - z0) / 8.0, t, { face: 'normal', speed: 7 }); };
  const danWin = (t, face = 'normal') => { const w = SET.MAP.Win23, b = SET.MAP.Room23; if (T23.homeSash) T23.homeSash.visible = false; const p = v3(w.x - 0.4, b.y + 0.012, w.z + 0.7); st('dan', p, 0.12, t, face, { gy: () => p.y }); };
  LN[8] = { ...ROOM, stage: (t) => { danWin(t); zoeWalk(t); PAR.pose(perch(t)); return {}; }, subs: [
    sp('window', 0, (A, t) => { const w = SET.MAP.Win23; return mv(w.clone().add(v3(0.1, 0.45, 2.95)), w.clone().add(v3(0.1, -0.5, -30)), w.clone().add(v3(0.0, 0.42, 2.7)), w.clone().add(v3(0.15, -0.6, -30)), ST(8), ST(9))(t); }, { drift: DD, wide: 60, fov: 62, fov1: 34, lmax: 3 }),
  ] };
  // L9 "Its beak opened, and her dad's voice came out. "Zoe! Dinner!"": the snap zoom from the window to the steeple (fov 16): the beak
  // opens WIDE on 'opened' (PAR.call, no bubble: audio only); 'zoe': down in the street, Zoe slows (she hears her dad).
  LN[9] = { lookOf: tag => (tag === 'beak' ? ROOM : DUSK), stage: (t, tag) => { zoeWalk(t);
    if (tag === 'beak') { PAR.pose(PAR.call(t, W(9, 'opened') - 0.2, W(9, 'dinner') + 0.6 - W(9, 'opened'), { base: perch(t, { look: [0.35, 0] }) })); if (T23.homeSash) T23.homeSash.visible = false; return {}; }
    PAR.pose(PAR.call(t, W(9, 'zoe') - 0.1, 1.2, { base: perch(t, { look: [0.35, 0] }) })); return {}; }, subs: [
    sp('beak', 0, (A, t) => { const w = SET.MAP.Win23, Lk = tn(0, 31.0, -36); return mv(w.clone().add(v3(-0.1, 0.1, 1.4)), Lk, w.clone().add(v3(-0.1, 0.12, 1.3)), Lk.clone().add(v3(0, 0.3, 0)), ST(9), W(9, 'zoe'))(t); }, { drift: DD, wide: 80, fov: 16 }),
    sp('zoe', 'zoe', (A, t) => { const z = zoeZ(t); return mv(tn(2.6, 1.7, z + 4.8), tn(0.3, 1.6, z), tn(2.4, 1.6, z + 4.2), tn(0.3, 1.55, z), W(9, 'zoe'), ST(10))(t); }, { drift: DS, wide: 30 }),
  ] };
  // L10 "She turned. Wings. Talons. Its claws hit the ground so hard, sparks flew.": Zoe at z 86.0 turns round to the church (turn23);
  // the parrot dives in ('wings', crash), the talons strike cover 87.8 one step BEHIND her (talonStrike23 face 'zoe', avoid zoe: the
  // body lands beyond the cover facing her) ON 'hit': SPARKS + CLANG (two bursts: 'hit' + 'sparks'); 'its': low close on the disc.
  const ZC = L23.named.zoe, ZOE = gp(0.0, 86.0);
  const zoeTurn = t => SET.turn23('zoe', ZOE, SOUTH, NORTH, t, W(10, 'she'), { face: 'normal', face1: 'fright', gy: gyW });
  const zoeStrike = (t) => { const tH = W(10, 'hit'), at = coverC(ZC); const u = sm(W(10, 'wings') - 0.2, tH, t);
    const sr = SET.talonStrike23(at, SOUTH, t, u, { avoid: ['zoe'], face: 'zoe' });
    const preT = W(10, 'wings') - 0.2;
    if (t < preT + 0.3) { const dv = dive(sr.pose.p.clone(), sm(W(9, 'dinner') + 0.4, preT + 0.3, t), { arc: 1.0 }); PAR.pose(PAR.mix(dv, sr.pose, ramp(t, preT, 0.3))); }
    if (t > tH) SET.fx23.sparks(at.clone().add(v3(0, 0.05, 0)), t - tH, 0);
    if (t > W(10, 'sparks') - 0.15) SET.fx23.sparks(at.clone().add(v3(0.3, 0.05, -0.2)), t - W(10, 'sparks') + 0.15, 1);
    SET.cover23(ZC, 0.1 * (1 - ramp(t, tH - 0.05, 0.25))); return sr; };
  LN[10] = { ...DUSK, stage: (t) => { zoeTurn(t); const sr = zoeStrike(t); chk('zoeStrike', sr.ry, sr.push, sr.clear); return {}; }, subs: [
    sp('turn', 0, (A, t) => mv(tn(3.8, 1.5, 91.6), tn(0, 2.4, 85.6), tn(4.6, 1.6, 92.4), tn(0, 3.4, 86.2), ST(10), W(10, 'its'))(t), { drift: DS, wide: 40, beats: [crash([10, 'wings'], 0.62)] }),
    sp('sparks', 'its', (A, t) => mv(tn(2.8, 0.7, 90.2), tn(0, 0.45, 87.8), tn(2.4, 0.65, 89.9), tn(0, 0.4, 87.8), W(10, 'its'), ST(11))(t), { drift: DD, wide: 30, fov: 62, beats: [crash([10, 'sparks'], 0.7)] }),
  ] };
  // L11 "Her backpack hit the street. Nobody ever comes back.": the grab at the end of line 10 ('flew'), Zoe lifted out of the top of
  // frame, her pink backpack let go at the lift (world matrix kept: drop23 from the worn pack) lands flat beside the cover; 'nobody':
  // the pull back, the street wide and EMPTY, the steeple far up the street (the parrot flying home small).
  const zoeGrabT = () => W(10, 'flew') + 0.1;
  const zoeGrab = (t) => { const tG = zoeGrabT();
    const sr = SET.talonStrike23(coverC(ZC), SOUTH, t, 1, { avoid: ['zoe'], face: 'zoe' }); const ap = sr.pose;
    const stand = () => zoeTurn(t);
    return grabSeq('zoe', stand, ap, t, tG, { ry: NORTH, face: 0, lift: 9, dz: -7, liftDur: 1.4, kick: 0.7 }); };
  LN[11] = { ...DUSK, stage: (t, tag) => {
    const tG = zoeGrabT(); SET.cover23(ZC, 0);
    if (tag === 'pack') { const g = zoeGrab(t); if (t > tG + 0.25) { SET.pack23(false); SET.drop23('pack', g.C.clone().add(v3(0, -0.3, 0.6)), new THREE.Quaternion(), t, tG + 0.25, { tumble: 2, gy: gyW }); } return {}; }
    SET.propAt23('pack', gp(0.6, 87.0).add(v3(0, 0.25, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5, PI / 2)));
    const u = sm(W(11, 'nobody') - 0.6, EN(11) + 1, t); PAR.pose(PAR.carry({ p: tn(0, lerp(14, 26, u), lerp(70, 10, u)), ry: NORTH, t, pitch: 0.85 })); return {}; }, subs: [
    sp('pack', 0, (A, t) => mv(tn(2.6, 0.9, 90.6), tn(0.0, 1.2, 86.6), tn(2.4, 0.95, 90.2), tn(0.0, 1.5, 86.6), ST(11), W(11, 'nobody'))(t), { drift: DD, wide: 20 }),
    sp('empty', 'nobody', (A, t) => mv(tn(1.2, 1.4, 90.2), tn(0.2, 1.6, 85), tn(1.6, 3.6, 96.0), tn(0, 8.0, 40), W(11, 'nobody'), ST(12))(t), { drift: DF, wide: 90 }),
  ] };

  // ================================================================================================ ACT 2 (lines 12-24)
  // L12 "Then, walking home, Mia heard Mom behind us. "Mia! Cookies!"": Daniel + Mia walking south past z 50 (from the front, walking
  // backwards); 'mia#1': from behind the kids looking DOWN the street: Mom stands AHEAD at the bakery door with the bread bag while the
  // voice comes from behind (the steeple): it reads as "it copies".
  const kidsZ = t => Math.min(56.4, 50.6 + 1.25 * (t - ST(12)));
  const kidsWalk = t => { const z = kidsZ(t); walkTo('dan', gp(-0.6, 50.6), gp(-0.6, 56.4), (z - 50.6) / 5.8, t, { speed: 7 }); walkTo('mia', gp(0.45, 50.6), gp(0.45, 56.4), (z - 50.6) / 5.8, t + 0.4, { speed: 7 }); SET.carry23('mia', 'ArmR', 'bunny'); };
  const momDoor = t => { const x = 8.9, z = 67.6, p = gp(x, z); p.y = floorY(x, z, 3.0); st('mom', p, PI / 2 + 0.3, t, 'happy', { gy: () => p.y }); SET.carry23('mom', 'ArmR', 'breadbag'); chk('mom', f3(CH.mom.g.position), CH.mom.g.visible); };
  LN[12] = { ...DUSK, stage: (t, tag) => { kidsWalk(t); momDoor(t); PAR.pose(perch(t)); return {}; }, subs: [
    sp('walk', 0, (A, t) => { const z = kidsZ(t); return mv(tn(0.8, 2.3, z + 4.6), tn(0, 1.2, z), tn(0.6, 2.2, z + 4.1), tn(0, 1.2, z), ST(12), W(12, 'mia', 1))(t); }, { drift: DS, wide: 25 }),
    sp('mom', 'mia#1', (A, t) => { const z = kidsZ(t); return mv(tn(-2.4, 2.6, z - 3.4), tn(4.0, 1.6, z + 9.0), tn(-2.2, 2.5, z - 3.0), tn(4.4, 1.6, z + 9.0), W(12, 'mia', 1), ST(13))(t); }, { drift: DS, wide: 30 }),
  ] };
  // L13 "She spun around. I grabbed her hand. CLANG! Talons.": Mia spins round at z 56.4 (cover 57.8 ajar one step ahead), Daniel
  // grabs her LEFT hand in his left (grabHand23, eased 0.3 s from 'grabbed'); the talons slam the cover beyond them: CLANG (ajar -> shut
  // 0.25 s), sparks, crash-in. Strike: talonStrike23 face 'mia', avoid both (>= 3 cm clear).
  const MC = L23.named.mia, MIA13 = gp(0.45, 56.4), DAN13 = gp(-0.6, 56.3);
  const kids13 = t => { SET.turn23('mia', MIA13, SOUTH, NORTH, t, W(13, 'she') + 0.05, { face: 'normal', face1: 'fright', gy: gyW, dur: 0.5 });
    SET.turn23('dan', DAN13, SOUTH, SOUTH, t, 0, { face: 'fright', gy: gyW });
    const k = ramp(t, W(13, 'grabbed') - 0.1, 0.3); if (k > 0) SET.mix22(['dan', 'mia'], k, () => {}, () => SET.grabHand23('dan', 'ArmL', 'mia', 'ArmL'));
    SET.carry23('mia', 'ArmR', 'bunny'); };
  const miaStrike = (t, u1) => { const tH = W(13, 'clang'), at = coverC(MC); const u = u1 ?? sm(tH - 0.55, tH, t);
    const sr = SET.talonStrike23(at, SOUTH, t, u, { avoid: ['mia', 'dan'], face: 'mia' });
    if (u1 === undefined && t < tH - 0.3) { const dv = dive(sr.pose.p.clone(), sm(W(12, 'cookies'), tH - 0.3, t), { arc: 1.0 }); PAR.pose(PAR.mix(dv, sr.pose, ramp(t, tH - 0.55, 0.25))); }
    if (t > tH) SET.fx23.sparks(at.clone().add(v3(0, 0.05, 0)), t - tH, 0);
    SET.cover23(MC, 0.1 * (1 - ramp(t, tH - 0.05, 0.25))); return sr; };
  LN[13] = { ...DUSK, stage: (t) => { kids13(t); const sr = miaStrike(t); chk('miaStrike', sr.ry, sr.push, sr.clear); momDoor(t); return {}; }, subs: [
    sp('spin', 0, (A, t) => hArc(['dan', 'mia'], -55, -40, 8, 4.6, 4.0, -0.3, ST(13), W(13, 'clang'))(t), { drift: DD, wide: 25 }),
    sp('clang', 'clang', (A, t) => mv(tn(4.6, 1.5, 53.4), tn(0, 1.2, 57.4), tn(4.2, 1.45, 53.8), tn(0, 1.1, 57.6), W(13, 'clang'), ST(14))(t), { drift: DD, wide: 30, beats: [crash([13, 'clang'], 0.65)] }),
  ] };
  // L14 "It almost took me too. I kept her shoe. Just her shoe.": Mia in the talons (talonGrab23, arms 'up'), Daniel hanging from her
  // LEFT SHOE below the toes (hangFrom23 at her sole, both hands) lifted ~1 m; the shoe slips off (HAND-OVER: Mia's foot -> Daniel's
  // right hand on ONE frame, the shoe already at his hands: miaShoe23(1) + carry23('dan', 'ArmR', 'shoe')), he drops (0.42 s fall)
  // and lands (land23 from tLand) holding the small yellow shoe; 'i': close on the shoe in his hand, the parrot climbing away.
  const tRel14 = () => W(14, 'too') + 0.25, tLand14 = () => tRel14() + 0.42;
  const miaUp = (t) => { const tG = W(13, 'talons') + 0.1;
    const sr = SET.talonStrike23(coverC(MC), SOUTH, t, 1, { avoid: ['mia', 'dan'], face: 'mia' });
    return grabSeq('mia', () => SET.turn23('mia', MIA13, SOUTH, NORTH, t, W(13, 'she') + 0.05, { face1: 'fright', gy: gyW, dur: 0.5 }), sr.pose, t, tG, { ry: NORTH, face: 0, arms: 'up', lift: 7, dz: -6, liftDur: 1.9, kick: 0.6 }); };
  const solePt = id => { const Bx = SET.partBox(id, 'LegL'); return Bx.c.clone().addScaledVector(Bx.ax[1], -Bx.h[1] * (Bx.ax[1].y > 0 ? 1 : -1)); };
  LN[14] = { ...DUSK, stage: (t, tag) => {
    const g = miaUp(t); SET.cover23(MC, 0); const tR = tRel14(), tL = tLand14();
    if (t < tR) { const X = solePt('mia'); SET.hangFrom23('dan', X, t, { arms: 'both', ry: NORTH + 0.2, below: 0.06, face: 'fright' }); SET.qaAllow22('dan', 'mia', { parts: ['ArmL', 'ArmR', 'LegL', 'LegR'], tol: 0.1 }); }
    else if (t < tL) { const X = solePt('mia'); const fall = 0.5 * 9.8 * (t - tR) * (t - tR); SET.hangFrom23('dan', X.clone().add(v3(0, -fall, 0)), t, { arms: 'both', ry: NORTH + 0.2, below: 0.06, face: 'fright' }); SET.miaShoe23(1); SET.carry23('dan', 'ArmR', 'shoe'); }
    else { SET.land23('dan', DAN13.clone().add(v3(0.5, 0, 0.6)), NORTH + 0.2, t, tL, { face: 'fright', gy: gyW }); SET.miaShoe23(1); SET.carry23('dan', 'ArmR', 'shoe'); }
    return {}; }, subs: [
    sp('lift', 0, (A, t) => mv(tn(-6.4, 2.4, 51.4), tn(0.2, 3.6, 56.8), tn(-6.0, 2.6, 52.0), tn(0.2, 4.2, 56.6), ST(14), W(14, 'i'))(t), { drift: DS, wide: 35 }),
    sp('shoe', 'i', (A, t) => { const h = head('dan'); return arc(h, 200, 190, 6, 2.9, 2.5, -0.55, W(14, 'i'), ST(15))(t); }, { drift: DD, wide: 15 }),
  ] };
  // L15 "The parrot carried my little sister up into its nest.": Daniel's POV (his eye height at z 58) up the street: the parrot
  // carrying Mia (talonGrab23 along the flight path) up to the steeple nest; a slow tilt up.
  LN[15] = { ...DUSK, stage: (t) => { const u = sm(ST(15) - 0.6, EN(15) + 0.6, t);
    const C = tn(0, lerp(9, 30.5, u), lerp(46, -36, u)); SET.talonGrab23('mia', C, NORTH, t, { face: 0, arms: 'up', kick: 0.6, mood: 'fright' }); SET.miaShoe23(1); return {}; }, subs: [
    sp('pov', 0, (A, t) => mv(tn(-0.3, 2.0, 58.2), tn(0, 9, 30), tn(-0.3, 2.0, 58.2), tn(0, 22, -20), ST(15), ST(16))(t), { drift: DF, wide: 90, fov: 70 }),
  ] };
  // L16 "Grandpa grabbed a fishing net. "At sunset, we catch it. We need bait."": the square's SW corner: Grandpa rips the net off the
  // hook rail (ripNet23 k eased 0.6 s from 'grabbed'; HAND-OVER: SET.wallnet23 c = the midpoint of his fists, fold 0 -> 0.6 with k: the
  // net leaves the rail and follows the hands, no jump); 'at': the group with brooms round him; push on 'bait'.
  const RAIL = () => T23.rail ? T23.rail.getWorldPosition(v3()) : tn(-30.6, 7.25, -17.95);
  const GP16 = () => { const r = RAIL(); return gp(r.x - T0.x, r.z - T0.z + 1.15); };
  const net16 = t => { const k = ramp(t, W(16, 'grabbed'), 0.6); const r = SET.ripNet23('gpa', GP16(), NORTH, k, t, { gy: gyW, at: RAIL().clone().add(v3(0, -0.5, 0.3)) });
    const hm = r.hl.clone().add(r.hr).multiplyScalar(0.5); const c0 = RAIL().clone().add(v3(0, 0.05, 0.25)); SET.wallnet23({ c: c0.lerp(hm.add(v3(0, 0.05, 0.1)), k), fold: 0.6 * k }); return r; };
  const CREW16 = [['v3', -2.6, 1.4, -2.2], ['v8', 2.6, 1.2, 2.2], ['k1', -1.8, 2.6, -2.6], ['v12', 3.4, 2.4, 2.4], ['dan', 0.9, 3.0, PI]];
  const crew16 = (t, extra = []) => { const g = GP16(); CREW16.concat(extra).forEach(([id, dx, dz, a], j) => { if (!CH[id]) return; const p = g.clone().add(v3(dx, 0, dz)); p.y = gyW(p.x, p.z);
    if (id === 'dan') st('dan', p, NORTH + a, t, 'worried'); else SET.broom23(id, p, NORTH + a, t + j * 0.4, { gy: gyW, face: 'brave' }); }); };
  LN[16] = { ...DUSK, stage: (t, tag) => { net16(t); if (tag === 'crew') crew16(t); return {}; }, subs: [
    sp('rip', 0, (A, t) => { const h = head('gpa'); return arc(h, 62, 50, 6, 4.4, 3.9, -0.4, ST(16), W(16, 'at'))(t); }, { drift: DD, wide: 20 }),
    sp('crew', 'at', (A, t) => { const h = head('gpa'); return arc(h, 28, 16, 12, 7.6, 6.4, -0.7, W(16, 'at'), ST(17))(t); }, { drift: DD, wide: 25 }),
  ] };
  // L17 "I said, "Me. If it takes me, I'm going where Mia is."": Daniel steps forward from the group and points at himself (pointSelf23,
  // the 3/4 lens on his LEFT where the pose reads), the yellow shoe in his hoodie pocket (pocketShoe23); crash-in on 'me'.
  LN[17] = { ...DUSK, stage: (t) => { const g = GP16(); net16(W(16, 'bait') + 0.5); crew16(t, []); CH.dan.g.visible = false;
    const p = g.clone().add(v3(0.4, 0, 3.2 - 0.9 * ramp(t, ST(17), 0.6))); p.y = gyW(p.x, p.z);
    if (t < W(17, 'me') - 0.1) { walkTo('dan', g.clone().add(v3(0.4, 0, 3.2)), g.clone().add(v3(0.4, 0, 2.3)), ramp(t, ST(17), 0.6), t, { face: 'brave', speed: 6 }); }
    else SET.pointSelf23('dan', p, SOUTH, t, { gy: gyW }); SET.pocketShoe23(true); return {}; }, subs: [
    sp('me', 0, (A, t) => { const h = head('dan'); return arc(h, -24, -34, 4, 3.4, 2.9, -0.35, ST(17), ST(18))(t); }, { drift: DD, wide: 15, beats: [crash([17, 'me'], 0.7)] }),
  ] };
  // L18 "Sunset. I walk down Bakery Street alone. The town hides on the rooftops with the net.": SUNSET; wide high behind Daniel walking
  // down the middle of the street (cover 105.8 CLOSED in frame far ahead); 'the': up to the two rooftops at z 96: the crew flat on the
  // roofs (lieProne23 on SET.roofY23), the net strung between them.
  const ROOF = [['gpa', 10.4, 93.6], ['v3', 10.4, 95.4], ['k1', 10.4, 97.2], ['v8', -10.4, 94.2], ['v12', -10.4, 96.2], ['baker', -10.4, 98.0]];
  const roofCrew = (t, mode = 'lie') => ROOF.forEach(([id, x, z], j) => { if (!CH[id]) return; const y = SET.roofY23(x, z); if (y == null) return; const sx = Math.sign(x);
    chk('roof' + id, y); if (mode === 'lie') SET.lieProne23(id, tn(x, y, z), v3(0, 1, 0), v3(-sx, 0, 0), t + j * 0.3, { surf: 1 });
    else { const p = tn(x - sx * 0.2, y, z); SET.cheer23(id, p, sx > 0 ? -PI / 2 : PI / 2, t + j * 0.37, { gy: roofW(p.y), hop: 0.05 }); } });
  const danZ18 = t => 64 + 1.3 * (t - ST(18));
  LN[18] = { ...SUN, stage: (t, tag) => { const z = danZ18(t); walkTo('dan', gp(0, 60), gp(0, 80), (z - 60) / 20, t, { face: 'worried', speed: 7 }); SET.pocketShoe23(true); roofCrew(t); PAR.pose(perch(t)); return {}; }, subs: [
    sp('sunset', 0, (A, t) => { const z = danZ18(t); return { P: tn(-1.6, 4.6, z - 7.0), L: tn(0.2, 1.4, z + 9.0) }; }, { drift: DS, wide: 80 }),
    sp('roofs', 'the', (A, t) => mv(tn(3.6, 10.6, 87.4), tn(10.4, 6.4, 95.6), tn(3.2, 11.0, 88.0), tn(10.4, 6.5, 95.6), W(18, 'the'), ST(19))(t), { drift: DF, wide: 40 }),
  ] };
  // L19 "Bakery. Mailbox. DON'T TURN sign. Keep walking.": the present-tense count, each cut on its word (time-compressed: each shot
  // has its own stretch of the walk): past the bakery, past the mailbox + the DON'T TURN sign; 'keep': low behind his sneakers, the
  // drain covers passing under his feet.
  const walk19 = (t, z0, t0) => { const z = z0 + 1.3 * (t - t0); walkTo('dan', gp(0.2, z0 - 3), gp(0.2, z0 + 12), (z - z0 + 3) / 15, t, { face: 'worried', speed: 7 }); SET.pocketShoe23(true); return z; };
  LN[19] = { ...SUN, stage: (t, tag) => { roofCrew(t);
    if (tag === 'bakery') walk19(t, 63.0, ST(19)); else if (tag === 'sign') walk19(t, 78.4, W(19, "don't")); else walk19(t, 90.0, W(19, 'keep')); return {}; }, subs: [
    sp('bakery', 0, (A, t) => { const z = 63 + 1.3 * (t - ST(19)); return { P: tn(-3.6, 2.0, z + 4.6), L: tn(3.0, 1.6, z - 1.0) }; }, { drift: DS, wide: 30 }),
    sp('sign', "don't", (A, t) => { const z = 78.4 + 1.3 * (t - W(19, "don't")); return { P: tn(-2.2, 1.6, z + 3.6), L: tn(2.4, 1.8, z - 1.8) }; }, { drift: DS, wide: 30 }),
    sp('keep', 'keep', (A, t) => { const z = 90 + 1.3 * (t - W(19, 'keep')); return { P: tn(0.7, 0.55, z - 3.6), L: tn(0.2, 0.3, z + 1.0) }; }, { drift: DS, wide: 30 }),
  ] };
  // L20 "My legs shake so hard the street feels like it's shaking.": ground level, his sneakers + knocking knees (kneeKnock23), the
  // cobbles TREMBLE round him with grit hopping (fx23.pebbles) and dust puffs: it reads as fear (PLANT: the worm). Cover 105.8, CLOSED,
  // one step ahead of him in frame.
  const DAN20 = gp(0, 102.6);
  LN[20] = { ...SUN, stage: (t) => { SET.kneeKnock23('dan', DAN20, SOUTH, t, { gy: gyW }); SET.pocketShoe23(true); SET.fx23.pebbles(DAN20.clone().add(v3(0, 0, 1.2)), t, 0.6 + 0.4 * ramp(t, W(20, 'street'), 0.5));
    for (let k = 0; k < 3; k++) { const ta = W(20, 'the') + k * 0.35; if (t > ta) SET.fx23.dust(DAN20.clone().add(v3(-0.9 + 0.9 * k, 0.03, 1.3 + 0.6 * (k % 2))), t - ta, k); } roofCrew(t); return {}; }, subs: [
    sp('legs', 0, (A, t) => mv(tn(1.0, 0.4, 106.8), tn(0.0, 0.55, 102.6), tn(0.85, 0.42, 106.3), tn(0.0, 0.65, 102.6), ST(20), ST(21))(t), { drift: DD, wide: 15, fov: 62 }),
  ] };
  // L21 "Then, right behind me: "Daniel! Help!" Mia's voice.": Daniel walking the last steps to the turn spot (0, 0, 104) and stopping
  // on 'daniel' (eased 0.4 s); 'daniel': the cut-in behind him, up the street at the steeple: the beak opens wide (Mia's voice, audio).
  const danWalk21 = t => { const u = sm(ST(21) - 0.8, W(21, 'daniel') + 0.25, t), z = lerp(102.6, 104.0, u);
    if (u < 1) walkTo('dan', gp(0, 102.6), gp(0, 104.0), u, t, { face: 'worried', speed: 5 }); else st('dan', gp(0, 104.0), SOUTH, t, 'fright'); SET.pocketShoe23(true); };
  LN[21] = { lookOf: () => SUN, stage: (t, tag) => { danWalk21(t); roofCrew(t);
    PAR.pose(PAR.call(t, W(21, 'daniel') - 0.1, W(21, "mia's") - W(21, 'daniel') + 0.1, { base: perch(t, { look: [0.35, 0] }) })); return {}; }, subs: [
    sp('front', 0, (A, t) => { const h = head('dan'); return arc(h, 12, 6, 4, 3.4, 3.0, -0.35, ST(21), W(21, 'daniel'))(t); }, { drift: DD, wide: 20 }),
    sp('beak', 'daniel', (A, t) => mv(tn(5.8, 33.4, -24.0), tn(0, 31.0, -36), tn(5.4, 33.2, -25.2), tn(0, 31.2, -36), W(21, 'daniel'), ST(22))(t), { drift: DD, wide: 40, fov: 50 }),
  ] };
  // L22 "Everything in me screams don't turn. I turn.": close on his face, eyes squeezed shut ('squeeze', glasses on); 'i': the orbit
  // with the turn (turn23 SOUTH -> NORTH over 0.8 s from 'i', the feet step round; face 'brave' after).
  const DAN = gp(0, 104.0);
  LN[22] = { ...SUN, stage: (t) => { SET.turn23('dan', DAN, SOUTH, NORTH, t, W(22, 'i') + 0.05, { face: 'squeeze', face1: 'brave', gy: gyW }); SET.pocketShoe23(true); roofCrew(t); PAR.pose(perch(t)); return {}; }, subs: [
    sp('squeeze', 0, (A, t) => { const h = head('dan'); return arc(h, -6, 2, 4, 2.6, 2.3, -0.3, ST(22), W(22, 'i'))(t); }, { drift: DD, wide: 15 }),
    sp('turn', 'i', (A, t) => { const h = head('dan'); return arc(h, 30, 150, 6, 3.6, 3.4, -0.4, W(22, 'i'), ST(23))(t); }, { drift: DD, wide: 20 }),
  ] };
  // L23 "The parrot drops off the steeple, straight at me.": over Daniel's shoulder looking UP the street as the parrot drops off the
  // tower and dives down the street at him, growing; crash-in on 'straight'. (It comes in LOW under the strung net: dive to the flare
  // point tn(0, 1.6, 95) north of him.)
  const FLARE = () => tn(0, 1.6, 95.0);
  const dive23 = t => dive(FLARE(), sm(ST(23) - 0.1, W(24, 'net') + 0.1, t), { arc: 0.0 });
  LN[23] = { ...SUN, stage: (t) => { st('dan', DAN, NORTH, t, 'fright'); SET.pocketShoe23(true); roofCrew(t); PAR.pose(dive23(t)); return {}; }, subs: [
    sp('dive', 0, (A, t) => mv(tn(1.2, 2.5, 107.4), tn(0, 8.0, 70), tn(1.0, 2.4, 106.8), tn(0, 5.0, 80), ST(23), ST(24))(t), { drift: DS, wide: 80, beats: [crash([23, 'straight'], 0.62)] }),
  ] };
  // L24 "The net falls. CRASH! "GOT IT!"": the net drops from the rooftops as ONE rigid piece (c y 7 -> 0.05, sag 1.2 -> dome 4.6, eased
  // in (gravity) over 0.45 s from 'falls') onto the parrot, which is pinned on the cobbles at (0, 0, 96.2) between Daniel and the
  // church (dive -> netThrash mixed over 0.35 s); CRASH = the impact (crash-in); 'got': the rooftop crew jumps up cheering (cheer23).
  const NETC = () => tn(0, 0.05, 96.2);
  const netDrop = (t) => { const tf = W(24, 'falls') - 0.05, k = clamp((t - tf) / 0.45); const e = k * k;
    if (k <= 0) { SET.net23({ sag: 1.2 }); return 0; }
    const c0 = tn(0, L23.net.y, (L23.net.z[0] + L23.net.z[1]) / 2), c = c0.clone().lerp(NETC(), e);
    SET.net23(k < 1 ? { c, sag: 1.2 * (1 - e), dome: 4.6 * e } : { c: NETC(), dome: 4.6 }); if (k >= 1) SET.netAnchors23(0); return k; };
  const got24 = t => mv(tn(1.6, 8.6, 88.0), tn(10.4, 8.4, 95.6), tn(1.4, 9.0, 88.6), tn(10.4, 8.6, 95.6), W(24, 'got'), W(25, 'but'))(t);
  const pinned = (t, o = {}) => PAR.netThrash(t, { p: NETC(), ry: SOUTH, t0: o.t0 ?? 1e9, fast: 0.3, side: 'R', target: o.target });
  LN[24] = { ...SUN, stage: (t, tag) => { st('dan', DAN, NORTH, t, 'fright'); SET.pocketShoe23(true);
    const k = netDrop(t), tf = W(24, 'falls'); PAR.pose(PAR.mix(dive23(t), pinned(t), ramp(t, tf - 0.1, 0.35)));
    if (t > W(24, 'crash')) for (let j = 0; j < 4; j++) SET.fx23.dust(NETC().add(v3(-5 + j * 3.3, 0.05, (j % 2) * 3 - 1.5)), t - W(24, 'crash'), j);
    roofCrew(t, t > W(24, 'got') - 0.1 ? 'cheer' : 'lie'); return {}; }, subs: [
    sp('net', 0, (A, t) => mv(tn(-9.0, 9.8, 103.6), tn(0, 1.5, 95.5), tn(-8.4, 9.6, 103.0), tn(0, 1.0, 95.8), ST(24), W(24, 'got'))(t), { drift: DF, wide: 40, beats: [crash([24, 'crash'], 0.62)] }),
    sp('got', 'got', (A, t) => got24(t), { drift: DF, wide: 40 }),
  ] };

  // ================================================================================================ ACT 3 (lines 25-36)
  // L25 "Everyone cheers. But it's still clawing through the net, reaching for me.": (the 'got' shot runs on through "Everyone cheers"
  // as a cont); 'but': low behind the netted parrot's claw: one claw shoving through a net cell at Daniel's chest, FAST (0.3 s from
  // 'clawing'), Daniel stumbles back toward cover 105.8 (stumbleBack23 0.9 m from 'clawing', heels stop before the rim). Must read as an
  // ATTACK: screech beak, thrashing.
  const DAN25 = gp(0, 102.6);
  const claw25 = t => { const r = SET.stumbleBack23('dan', DAN25, NORTH, t, W(25, 'clawing'), { dist: 0.9, gy: gyW }); CH.dan.g.updateMatrixWorld(true);
    const chest = torsoC('dan').add(v3(0, 0, -1.0)); PAR.pose(pinned(t, { t0: W(25, 'clawing') - 0.05, target: chest })); SET.net23({ c: NETC(), dome: 4.6 }); SET.netAnchors23(0); SET.pocketShoe23(true); return r; };
  LN[25] = { ...SUN, stage: (t, tag) => { if (tag === 'claw') { claw25(t); } else { st('dan', DAN, NORTH, t, 'fright'); PAR.pose(pinned(t)); SET.net23({ c: NETC(), dome: 4.6 }); SET.netAnchors23(0); }
    roofCrew(t, 'cheer'); return {}; }, subs: [
    sp('got', 0, (A, t) => got24(t), { cont: true, drift: DF, wide: 40 }),
    sp('claw', 'but', (A, t) => mv(tn(7.6, 2.0, 103.4), tn(0, 1.8, 100.6), tn(8.2, 2.1, 103.8), tn(0, 1.8, 100.9), W(25, 'but'), ST(26))(t), { drift: DS, wide: 30, beats: [crash([25, 'reaching'], 0.7)] }),
  ] };
  // L26 "Then, right behind my heels, a drain cover slides open.": the music cuts; cobble level behind Daniel's heels (he faces the
  // parrot, his back to the cover): cover 105.8 slides aside (cover23 0 -> 1 eased over 0.9 s from 'slides') as ONE block; dark hole.
  const DANH = () => gp(0, 102.6 + 0.9);
  LN[26] = { ...SUN, stage: (t) => { st('dan', DANH(), NORTH, t, 'fright'); SET.pocketShoe23(true); PAR.pose(pinned(t)); SET.net23({ c: NETC(), dome: 4.6 }); SET.netAnchors23(0);
    SET.cover23(L23.named.dan, ramp(t, W(26, 'slides') - 0.1, 0.9), v3(1, 0, 0)); return {}; }, subs: [
    sp('heels', 0, (A, t) => mv(tn(1.7, 0.5, 108.4), tn(0, 0.2, 104.8), tn(1.4, 0.45, 107.9), tn(0, 0.15, 105.0), ST(26), ST(27))(t), { drift: DD, wide: 15, fov: 62 }),
  ] };
  // L27 THE REVEAL "A giant white worm rises out. All mouth. Bigger than the parrot.": the worm rises straight up out of the hole
  // (WORM.riseOut over 1.6 s from 'giant'), towering over Daniel + the netted parrot, tilt up with the rise; 'all': the round toothy
  // mouth opens (riseOut mouthAt 'mouth'), the wide with the parrot in frame for the comparison.
  const HOLE = () => coverC(L23.named.dan);
  const worm27 = t => WORM && WORM.pose(WORM.riseOut(t, W(27, 'giant') - 0.2, { base: HOLE(), dur: 1.6, mouthAt: W(27, 'mouth') - 0.3, lean: v3(0, 0, -1.2), mouth0: 0.15 }));
  LN[27] = { ...SUN, stage: (t) => { st('dan', DANH(), NORTH, t, t > W(27, 'worm') ? 'fright' : 'normal'); SET.pocketShoe23(true); PAR.pose(pinned(t)); SET.net23({ c: NETC(), dome: 4.6 }); SET.netAnchors23(0);
    SET.cover23(L23.named.dan, 1, v3(1, 0, 0)); worm27(t); return {}; }, subs: [
    sp('rise', 0, (A, t) => mv(tn(5.6, 1.3, 111.4), tn(-0.4, 2.6, 103.0), tn(6.4, 1.3, 112.0), tn(-0.4, 8.0, 101.0), ST(27), W(27, 'all'))(t), { drift: DS, wide: 50 }),
    sp('bigger', 'all', (A, t) => mv(tn(5.2, 2.0, 118.0), tn(-0.6, 6.4, 100.0), tn(5.6, 2.1, 118.8), tn(-0.6, 6.0, 99.0), W(27, 'all'), ST(28))(t), { drift: DF, wide: 60, lmax: 12, beats: [crash([27, 'mouth'], 0.45)] }),
  ] };
  // L28 "The street WAS shaking. If it hadn't called me, I'd have stepped in.": a 0.5 s FLASHBACK (desaturated) of the shaking sneakers
  // (the line-20 lens); 'was': top-down on the open hole + the worm's body rising out of it, one step from Daniel's heels.
  LN[28] = { ...SUN, stage: (t, tag) => {
    if (tag === 'flash') { SET.kneeKnock23('dan', DAN20, SOUTH, t, { gy: gyW }); SET.fx23.pebbles(DAN20.clone().add(v3(0, 0, 1.2)), t, 1); SET.pocketShoe23(true); return { flash: 1 }; }
    st('dan', DANH(), NORTH, t, 'fright'); SET.pocketShoe23(true); PAR.pose(pinned(t)); SET.net23({ c: NETC(), dome: 4.6 }); SET.netAnchors23(0); SET.cover23(L23.named.dan, 1, v3(1, 0, 0));
    WORM && WORM.pose({ base: HOLE(), rise: 1, mouth: 0.6, lean: v3(0, 0, -1.2), sway: 0.3 * Math.sin(t * 0.9) }); return {}; }, subs: [
    sp('flash', 0, (A, t) => mv(tn(1.2, 0.5, 108.2), tn(0.0, 0.85, 103.0), tn(1.1, 0.52, 107.9), tn(0.0, 0.9, 103.0), ST(28), W(28, 'was'))(t), { drift: DD, wide: 15, fov: 62 }),
    sp('hole', 'was', (A, t) => mv(tn(3.2, 4.6, 101.0), tn(0, 0.3, 104.6), tn(2.8, 4.4, 101.4), tn(0, 0.4, 104.6), W(28, 'was'), ST(29))(t), { drift: DD, wide: 30 }),
  ] };
  // L29 "The parrot isn't reaching to grab me. It's reaching to save me.": close on the parrot's claw, OPEN, reaching through the net,
  // not grabbing (PAR.reachOpen at his chest); "it's": Daniel close, eyes wide behind his glasses ('realise'), the worm above him.
  // the SAVE reach (29, 31): calmer than the thrash (it is not attacking): body pitched back (0.92), neck + head held, so the beak
  // never swings into Daniel standing at the net edge (measured with PAR.obbClear per part; netThrash's pitch 1.05 + head yaw did)
  const calm = (q, t) => { q.pitch = 0.92; q.neck = [0.0, 0.08 * Math.sin(t * 1.7)]; q.head = [0.1, 0.12 * Math.sin(t * 1.3), 0]; q.beak = 0.25; return q; };
  const reach29 = t => { st('dan', DANH(), NORTH, t, 'realise'); CH.dan.g.updateMatrixWorld(true); const chest = torsoC('dan').add(v3(0, 0.1, -1.2));
    PAR.pose(calm(PAR.reachOpen(t, { p: NETC(), ry: SOUTH, side: 'R', target: chest, sole: v3(0, -0.3, 1).normalize() }), t)); SET.net23({ c: NETC(), dome: 4.6 }); SET.netAnchors23(0); SET.pocketShoe23(true);
    SET.cover23(L23.named.dan, 1, v3(1, 0, 0)); WORM && WORM.pose({ base: HOLE(), rise: 1, mouth: 0.7, lean: v3(0, 0, -1.2), sway: 0.3 * Math.sin(t * 0.9) }); };
  LN[29] = { ...SUN, stage: (t) => { reach29(t); return {}; }, subs: [
    sp('claw', 0, (A, t) => mv(tn(3.0, 2.0, 106.6), tn(-0.2, 1.8, 102.2), tn(2.7, 1.95, 106.2), tn(-0.2, 1.8, 102.2), ST(29), W(29, "it's"))(t), { drift: DD, wide: 20, fov: 62 }),
    sp('eyes', "it's", (A, t) => { const h = head('dan'); return arc(h, 150, 160, 6, 2.6, 2.2, -0.25, W(29, "it's"), ST(30))(t); }, { drift: DD, wide: 15, beats: [crash([29, 'save'], 0.75)] }),
  ] };
  // L30 "It only calls people one step from that worm. Your name stops you. Then it lifts you out.": DESATURATED flash-backs keyed to
  // the clauses: 'it': Pike's raised front foot over the AJAR cover (the hook lens, held, a slow push to the crescent); 'your': the
  // sparks off Zoe's iron disc; 'then': the CLANG at Mia's feet (the talons slammed on the cover).
  LN[30] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'pike') { pikeStand(t, 1)(); SET.carry23('pike', 'ArmR', 'briefcase'); SET.cover23(PK, 0.1, v3(0.7, 0, 0.7).normalize()); PAR.pose(dive(tn(0.3, 0, 41.6), 0.78, { arc: 1.2 })); bakerWin(t); return { flash: 1 }; }
    if (tag === 'sparks') { const tt = W(10, 'hit') + 0.12 + 0.3 * (t - W(30, 'your')); zoeTurn(W(10, 'hit') + 0.3); zoeStrike(tt); SET.fx23.sparks(coverC(ZC).add(v3(0, 0.05, 0)), 0.12 + 0.3 * (t - W(30, 'your')), 0); return { flash: 1 }; }
    const tt = W(13, 'clang') + 0.1 + 0.3 * (t - W(30, 'then')); kids13(W(13, 'clang') + 0.1); miaStrike(tt, 1); SET.fx23.sparks(coverC(MC).add(v3(0, 0.05, 0)), 0.1 + 0.3 * (t - W(30, 'then')), 0); return { flash: 1 }; }, subs: [
    sp('pike', 0, (A, t) => mv(tn(-2.4, 1.3, 50.4), tn(0.3, 1.2, 45.2), tn(-2.0, 1.2, 49.8), tn(0.3, 1.0, 45.4), ST(30), W(30, 'your'))(t), { drift: DD, wide: 20, fov: 70 }),
    sp('sparks', 'your', (A, t) => mv(tn(2.6, 0.75, 91.0), tn(0, 0.6, 87.4), tn(2.3, 0.7, 90.6), tn(0, 0.5, 87.6), W(30, 'your'), W(30, 'then'))(t), { drift: DD, wide: 30 }),
    sp('clang', 'then', (A, t) => mv(tn(-3.6, 1.0, 54.6), tn(0.1, 0.5, 57.4), tn(-3.3, 0.95, 55.0), tn(0.1, 0.45, 57.6), W(30, 'then'), ST(31))(t), { drift: DD, wide: 30 }),
  ] };
  // L31 "The worm lunges. I don't run. I yank up the net and grab that claw.": the worm curls down at Daniel (WORM.lunge 0.6 s from
  // 'worm', mouth wide; crash-in); 'i': Daniel runs TOWARD the parrot (eased 0.5 s, z 103.5 -> 103.3), lifts the net's south edge with
  // both fists (liftNet23 at z 102.45; net23 lift 0 -> 0.6 eased 0.4 s from 'yank') and GRABS the open claw on 'grab' (reachOpen at
  // his fists; HAND-OVER of Daniel: world -> the parrot's foot on 'grab' via hangClaw23 in line 32).
  const lunge31 = t => WORM && WORM.pose(WORM.lunge(t, W(31, 'worm') - 0.05, { base: HOLE(), rise: 1, lean: v3(0, 0, -1.2), target: torsoC('dan'), reach: 2.2, dur: 0.6 }));
  LN[31] = { ...SUN, stage: (t, tag) => { SET.cover23(L23.named.dan, 1, v3(1, 0, 0)); SET.netAnchors23(0); SET.pocketShoe23(true);
    const kl = ramp(t, W(31, 'yank') - 0.05, 0.4);
    // the run (eased 0.5 s from 'i') blends into the net lift (SET.mix22 0.3 s from 'yank' - 0.3): hands take the net's south edge at
    // y 0.8 and raise it to 1.2 (net23 lift 0 -> 0.6 eased 0.4 s); no pose jumps
    const run = () => { const u = ramp(t, W(31, 'i') + 0.1, 0.5); walkTo('dan', DANH(), gp(0.0, 102.6), u, t, { face: 'brave', speed: 10, amp: 0.95 }); };
    const lift = () => { const A = tn(-0.5, 0.8 + 0.4 * kl, 101.7), B2 = tn(0.5, 0.8 + 0.4 * kl, 101.7); SET.liftNet23('dan', A, B2, t, { dir: v3(0, 0, -1), gy: gyW }); };
    const wl = ramp(t, W(31, 'yank') - 0.3, 0.3); SET.net23({ c: NETC(), dome: 4.6, lift: 0.6 * kl });
    if (wl <= 0) run(); else if (wl >= 1) lift(); else SET.mix22(['dan'], wl, run, lift);
    CH.dan.g.updateMatrixWorld(true); const tgt = tn(0.3, 2.3, 100.8).lerp(tn(0.0, 1.5, 102.15), ramp(t, W(31, 'grab') - 0.45, 0.35));   // the open claw held up clear of his crouch, then eased (0.35 s) down into his fists
    PAR.pose(calm(PAR.reachOpen(t, { p: NETC(), ry: SOUTH, side: 'R', target: tgt, sole: v3(0, -0.3, 1).normalize() }), t)); lunge31(t); return {}; }, subs: [
    sp('lunge', 0, (A, t) => mv(tn(8.4, 2.0, 112.6), tn(-0.4, 6.0, 101.0), tn(7.8, 2.0, 112.0), tn(-0.4, 4.0, 102.0), ST(31), W(31, 'i'))(t), { drift: DS, wide: 50, beats: [crash([31, 'worm'], 0.62)] }),
    sp('grab', 'i', (A, t) => mv(tn(4.6, 2.0, 106.6), tn(0, 1.6, 102.4), tn(3.6, 1.8, 105.4), tn(0.1, 1.5, 102.4), W(31, 'i'), ST(32))(t), { drift: DD, wide: 25, beats: [crash([31, 'grab'], 0.7)] }),
  ] };
  // L32 "WHOOSH. We fly up. The worm bites the air under my sneakers.": the parrot bursts out from under the net (the net slides off,
  // hidden once clear) and climbs with Daniel hanging from the claw (hangClaw23; burst lifted so his soles are ~1 m up before the snap);
  // 'the': close under his sneakers: the worm's mouth SNAPS shut on air (WORM.snap at 'bites', gap >= 0.3 m), then it sinks.
  const burst32 = t => { const t0 = W(32, 'whoosh') - 0.1; let bt = PAR.burst(t, t0, { p: tn(0.6, 0, 104.4), ry: SOUTH + 0.1, h: 9, dur: 2.6 }); let hr = SET.hangClaw23('dan', bt.pose, t, { ry: NORTH });
    const G0 = gyW(0, T0.z + 104); const lift = Math.max(0, (G0 + 1.1) - hr.feet) * (1 - sm(t0, t0 + 1.2, t)) + Math.max(0, (G0 + 1.1) - hr.feet) * sm(t0, t0 + 1.2, t);
    bt = PAR.burst(t, t0, { p: tn(0.6, 0, 104.4).add(v3(0, lift, 0)), ry: SOUTH + 0.1, h: 9, dur: 2.6 }); hr = SET.hangClaw23('dan', bt.pose, t, { ry: NORTH }); SET.pocketShoe23(true); return hr; };
  LN[32] = { ...SUN, stage: (t, tag) => { SET.cover23(L23.named.dan, 1, v3(1, 0, 0)); SET.netAnchors23(0);
    const nk = ramp(t, W(32, 'whoosh'), 0.6); SET.net23({ c: NETC().add(v3(0, 0, -2.0 * nk)), dome: 4.6 * (1 - 0.6 * nk), lift: 0.6 * (1 - nk) });
    const hr = burst32(t); const feet = hr.feet, hole = HOLE();
    if (WORM) { const tS = W(32, 'bites') + 0.15, ts = tS + 0.35; const rise = Math.max(-0.35, (feet - 1.1 - hole.y) / 12.9);
      const base = { base: hole, rise: t < ts ? Math.min(1, rise) : lerp(Math.min(1, rise), -0.35, sm(ts, ts + 1.4, t)), lean: v3(CH.dan.g.position.x - hole.x, 0, CH.dan.g.position.z - hole.z), mouth: 1 };
      WORM.pose({ ...base, ...WORM.snap(t, tS) }); chk('snap', 'gap', +(feet - WORM.mouthC().y).toFixed(2)); } return {}; }, subs: [
    sp('whoosh', 0, (A, t) => mv(tn(7.0, 1.6, 113.0), tn(0, 4.0, 103.0), tn(7.4, 1.8, 113.6), tn(0, 7.0, 103.6), ST(32), W(32, 'the'))(t), { drift: DS, wide: 50 }),
    sp('bites', 'the', (A, t) => mv(tn(3.6, 1.0, 109.4), tn(0.2, 3.6, 104.8), tn(3.2, 1.1, 109.0), tn(0.2, 4.2, 104.8), W(32, 'the'), ST(33))(t), { drift: DD, wide: 30, beats: [crash([32, 'bites'], 0.7)] }),
  ] };
  // L33 "Up in the nest: Mia! Zoe! Mr. Pike! All alive. It's a bird. It couldn't get us down.": the nest on the tower: high over the
  // rim, then Mia jumps up (jumpUp23 from 'mia'), Zoe beside her; 'mr': Mr. Pike (flat cap) + two townsfolk on the blanket blocks
  // among the loaves, all alive; "it's": the wide with the parrot at the back of the nest, Daniel among them.
  const NF = L23.nest.floor, nfy = () => tn(0, NF, 0).y;
  const NEST = [['mia', -0.4, -40.6, PI + 0.5], ['zoe', 1.4, -41.2, PI + 0.8], ['pike', -2.0, -42.6, PI + 0.4], ['v3', 0.6, -43.4, PI + 0.3], ['k1', -1.0, -44.0, PI + 0.1], ['dan', 2.3, -39.4, -0.9]];
  const nest33 = (t) => { SET.nestInside23(1); SET.net23({ visible: false }); SET.netAnchors23(0); const gN = () => nfy();
    for (const [id, x, z, ry] of NEST) { if (!CH[id]) continue; const p = tn(x, NF, z); if (id === 'mia') SET.jumpUp23('mia', p, ry, t, W(33, 'mia') - 0.05, { gy: gN }); else st(id, p, ry, t, id === 'k1' ? 'gasp' : 'happy', { gy: gN }); }
    SET.miaShoe23(1); SET.pocketShoe23(true); PAR.pose(PAR.perch({ p: tn(0.4, NF, -45.4), ry: PI + 0.3, t, pitch: 0.45, floorY: NF, tail: { pitch: 0.5, fan: 0.3 } })); };
  LN[33] = { ...DUSK, stage: (t) => { nest33(t); return {}; }, subs: [
    sp('nest', 0, (A, t) => mv(tn(5.2, NF + 6.0, -33.0), tn(-0.2, NF + 0.8, -41.4), tn(4.6, NF + 4.8, -34.2), tn(-0.2, NF + 1.0, -41.2), ST(33), W(33, 'mr'))(t), { drift: DF, wide: 30 }),
    sp('pike', 'mr', (A, t) => mv(tn(-1.6, NF + 5.0, -37.0), tn(-1.8, NF + 1.2, -42.6), tn(-1.6, NF + 4.6, -37.6), tn(-1.8, NF + 1.3, -42.6), W(33, 'mr'), W(33, "it's"))(t), { drift: DD, wide: 30 }),
    sp('bird', "it's", (A, t) => mv(tn(6.0, NF + 5.4, -31.6), tn(0, NF + 2.6, -43.0), tn(6.8, NF + 6.4, -30.4), tn(0, NF + 2.8, -43.0), W(33, "it's"), ST(34))(t), { drift: DF, wide: 40 }),
  ] };
  // L34 "Then I saw it again. The first night: Mr. Pike's next step, over an open drain.": THE SECOND LOOK: shot 0 replayed from
  // OVERHEAD (the steeple's view, desaturated a little): Pike walking; the cover slides open ONE STEP AHEAD (0 -> 1 over 0.8 s); the
  // worm's mouth rising in the hole; the parrot calls, Pike stops; 'next': the push to the drain: the talons lift him, the worm snaps on
  // air, the cover clanks down.
  const R34 = () => ({ tS: W(34, 'next') - 0.1 });
  LN[34] = { ...DUSK, stage: (t, tag) => { const { tS } = R34(); const tO = ST(34) + 0.2, tG = tS + 0.15;
    const k = ramp(t, tS - 0.7, 0.5), dist = 1.25 * Math.min(t - ST(34), tS - 0.6 - ST(34));
    const zz = Math.min(PIKE.z - T0.z, 41.2 + 1.25 * (t - ST(34)) * (1 - k)); const pp = gp(0.35, Math.min(44.2, 41.2 + 1.25 * Math.max(0, Math.min(t, tS - 0.5) - ST(34))));
    const stand = () => SET.pikeTurn23('pike', pp, SOUTH, k, t, { gy: gyW, dist });
    const open = t < tG + 0.6 ? ramp(t, tO, 0.8) : 1 - ramp(t, tG + 0.9, 0.25); SET.cover23(PK, open, v3(1, 0, 0));
    const C0 = (() => { stand(); return torsoC('pike'); })(); const r0 = SET.talonGrab23('pike', C0.clone().add(v3(0, 0.25, 0)), SOUTH, t, { face: 0, close: 0.01 });
    const ap = PAR.mix(PAR.call(t, tO + 0.4, 1.0, { base: perch(t) }), dive(r0.pose.p.clone(), sm(tS - 1.0, tG, t), { arc: 1.2 }), ramp(t, tS - 1.0, 0.3));
    grabSeq('pike', stand, ap, t, tG, { C0, lift: 7.5, dz: -6, liftDur: 1.5 });
    if (WORM) { const hole = coverC(PK), up = t < tG + 0.4 ? sm(tO + 0.4, tG, t) : 1 - sm(tG + 0.4, tG + 1.0, t); WORM.pose({ base: hole, rise: lerp(-0.35, 0.18, up), mouth: 1 - sm(tG + 0.2, tG + 0.45, t), lean: v3(0, 0, 0) }); }
    return { flash: 0.5 }; }, subs: [
    sp('over', 0, (A, t) => mv(tn(1.0, 15, 48.2), tn(0.2, 0, 45.0), tn(0.9, 13, 47.6), tn(0.2, 0, 45.0), ST(34), W(34, 'next'))(t), { drift: DF, wide: 30, fov: 60 }),
    sp('next', 'next', (A, t) => mv(tn(0.9, 12.0, 48.6), tn(0.2, 1.6, 44.4), tn(0.7, 8.5, 47.6), tn(0.2, 2.4, 44.2), W(34, 'next'), ST(35))(t), { drift: DD, wide: 30, fov: 70 }),
  ] };
  // L35 "Now the drains are bolted, and the baker saves the Parrot the best bread.": DAYLIGHT; low on a cover with the iron bars bolted
  // over it (bars23); 'and': the parrot standing on the cobbles in front of the bakery, leaning down (PAR.bread depth 2), the baker
  // side-on holding up the biggest loaf to it (holdUp23; the beak stops above the loaf, measured parClear23 >= 0), Mr. Pike beside her.
  const bread35 = t => { SET.bars23(1); SET.net23({ visible: false }); SET.netAnchors23(0);
    const pp = gp(-1.5, 65.0); PAR.pose(PAR.bread(t, { p: pp, ry: -PI / 2, t0: W(35, 'and'), t1: 99, depth: 0.9 })); PAR.root.updateMatrixWorld(true);
    const bk = PAR.beakTip(); const bp = gp(bk.x - T0.x + 2.6, bk.z - T0.z + 0.2); SET.holdUp23('baker', bp, PI / 2 + 0.25, t, { gy: gyW });
    st('pike', gp(5.6, 63.0), PI / 2 + 0.5, t, 'happy'); chk('bread', 'clear', SET.parClear23('baker')); };
  LN[35] = { ...DAY, stage: (t, tag) => { bread35(t); return {}; }, subs: [
    sp('bars', 0, (A, t) => mv(tn(1.6, 0.9, 54.4), tn(0, 0.1, 51.8), tn(1.4, 1.2, 54.8), tn(0, 0.3, 51.4), ST(35), W(35, 'and'))(t), { drift: DD, wide: 20 }),
    sp('bread', 'and', (A, t) => mv(tn(2.6, 2.4, 56.4), tn(2.4, 2.8, 65.0), tn(2.4, 2.5, 57.2), tn(2.4, 2.9, 65.0), W(35, 'and'), ST(36))(t), { drift: DS, wide: 40 }),
  ] };
  // L36 "Now, in this town, when the Parrot calls your name, you turn around and wave.": DUSK; behind Daniel + Mia walking home down
  // the street; 'when': the painted TOWN SIGN (townSign23) 1.2 s, readable; 'you': the kids turn round (turn23, 0.6 s) and wave up at
  // the steeple (wave23), faces to the lens; 'wave': the reverse low behind them up the street: the two waving, the parrot on the
  // steeple calling (beak open), held 1.7 s past the last word.
  const kids36Z = t => 46 + 1.2 * (t - ST(36));
  const kids36 = (t) => { const tT = W(36, 'you') - 0.1, z = Math.min(kids36Z(t), kids36Z(tT));
    if (t < tT) { walkTo('dan', gp(-0.7, 46), gp(-0.7, 56), (z - 46) / 10, t, { face: 'happy', speed: 7 }); walkTo('mia', gp(0.7, 46.2), gp(0.7, 56.2), (z - 46) / 10, t + 0.3, { face: 'happy', speed: 7 }); }
    else { const k = ramp(t, tT, 0.6); for (const [id, x] of [['dan', -0.7], ['mia', 0.7]]) { const p = gp(x, z + (id === 'mia' ? 0.2 : 0)); if (k < 1) SET.mix22([id], k, () => SET.turn23(id, p, SOUTH, NORTH, t, tT, { gy: gyW, dur: 0.6, face1: 'happy' }), () => SET.wave23(id, p, NORTH, t + (id === 'mia' ? 0.3 : 0), { gy: gyW })); else SET.wave23(id, p, NORTH, t + (id === 'mia' ? 0.3 : 0), { gy: gyW }); } }
    SET.miaShoe23(2); SET.carry23('mia', 'ArmL', 'bunny'); chk('kids36' + (t > W(36, 'wave') ? 'w' : ''), z, f3(CH.dan.g.position), CH.dan.g.visible); return z; };
  LN[36] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'sign') { SET.townSign23(1); return {}; }
    kids36(t); PAR.pose(PAR.call(t, W(36, 'calls') - 0.1, 1.4, { base: perch(t, { look: [0.35, 0] }) })); return {}; }, subs: [
    sp('walk', 0, (A, t) => { const z = kids36Z(t); return mv(tn(0.6, 2.2, z - 4.6), tn(0, 1.4, z + 4), tn(0.4, 2.1, z - 4.2), tn(0, 1.4, z + 4), ST(36), W(36, 'when'))(t); }, { drift: DS, wide: 25 }),
    sp('sign', 'when', (A, t) => { const g = T23.townSign, c = g ? g.localToWorld(v3(0, 2.9, 0)) : tn(-11, 7.4, -15.6), n = g ? v3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)) : v3(0.5, 0, 0.85); return mv(c.clone().addScaledVector(n, 7.4).add(v3(0, -0.2, 0)), c, c.clone().addScaledVector(n, 6.6).add(v3(0, -0.2, 0)), c, W(36, 'when'), W(36, 'you'))(t); }, { drift: DD, wide: 30, fov: 60 }),
    sp('turn', 'you', (A, t) => { const z = kids36Z(W(36, 'you') - 0.1); return mv(tn(0.4, 2.6, z - 4.4), tn(0, 1.8, z), tn(0.3, 2.8, z - 4.0), tn(0, 2.0, z), W(36, 'you'), W(36, 'wave'))(t); }, { drift: DD, wide: 25 }),
    sp('wave', 'wave', (A, t) => { const z = kids36Z(W(36, 'you') - 0.1); return mv(tn(0.8, 1.6, z + 7.0), tn(0, 12.0, -20), tn(0.7, 1.5, z + 7.8), tn(0, 15.0, -30), W(36, 'wave'), EN(36) + 1.7)(t); }, { drift: DF, wide: 90, fov: 60 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    T.SUB[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.lmax; o.P = o.P || [0, 0, 0]; o.L = o.L || [0, 0, -1]; return o; });
    T.SHOTS[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag && q.lens), SB = spec && T.SUB[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs.find(q => q.lens); SB = T.SUB[i].find(q => q.tag === spec.tag); }
      if (spec.cont && i > 0 && T.SUB[i - 1]) SB = T.SUB[i - 1][T.SUB[i - 1].length - 1];   // a cont runs on the previous line's segment object
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      const dry = !window.READY;
      satRestore(); SET.worldReset23 && SET.worldReset23(); hideAll(); PAR.reset(); if (WORM) WORM.reset(); PAR.root.userData.qaHeldBy = null;
      // the net's story state: on the square's wall hooks until line 16 (ripped there), strung over the street 18-23 (the stage
      // drops it in 24), gone from 33 on
      if (i < 18 || i >= 33) { SET.net23({ visible: false }); SET.netAnchors23(0); }
      if (i > 16) SET.wallnet23({ visible: false });
      let A = {};
      if (!dry) { try { A = ln.stage(t, spec.tag) || {}; } catch (e) { chk('ERR' + i + spec.tag, String(e.stack).slice(0, 700)); } }
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) chk('LENSERR' + i + spec.tag, String(e.stack).slice(0, 400)); P = tn(0, 2, 60); L = tn(0, 2, 50); }
      if (lk.look !== 'froom') { const g1 = gyW(P.x, P.z); if (P.y < g1 + 0.3) P.y = g1 + 0.3; }
      // the engine's drift push and crash-in dollies move the camera a FRACTION of |L - P|: a far look point (the steeple, 70 m) would
      // dolly the camera metres forward (out of the bedroom window, past the kids). Keep the direction, put L at most LMAX m away.
      { const dL = L.clone().sub(P), n = dL.length(), lm = spec.lmax ?? 7; if (n > lm) L = P.clone().addScaledVector(dL, lm / n); }
      look(lk.look, L);
      if (A.flash) { const Lk = E.LOOKS[lk.look]; Lk.sat = lerp(SAT0[lk.look] ?? 1, 0.25, A.flash); }
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray(); if (spec.fov) SB.fov = spec.fov;
      cam();
      if (!dry) chk(i + spec.tag, 't', t.toFixed(2), 'P', f3(P), 'L', f3(L));
      if (!dry && i >= 26 && i <= 32 && CH.dan.g.visible) { const cl = []; for (const pt of ['Torso', 'Head', 'LegL', 'LegR', 'ArmL', 'ArmR']) { const Bx = SET.partBox('dan', pt); if (WORM && WORM.root && WORM.root.visible !== false) cl.push(['w' + pt, WORM.obbClear(Bx).m]); cl.push(['p' + pt, PAR.obbClear(Bx).m]); }
        const mw = Math.min(...cl.filter(c => c[0][0] === 'w').map(c => c[1]).concat([9])), mp = Math.min(...cl.filter(c => c[0][0] === 'p').map(c => c[1]));
        const pa = cl.filter(c => c[0][0] === 'p').sort((x, y) => x[1] - y[1]).slice(0, 2); chk('CLR' + i + spec.tag + (t * 4 | 0), 't', t.toFixed(2), 'worm', mw, 'parrot', mp, pa); }
    };
  }
}
