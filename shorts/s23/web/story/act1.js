// s23 "Never Look Back" - ACT 1 (lines 0-11 = docs/shotlist.md S01-S21): the rule + the hook (Mr. Pike taken), the parrot on the
// steeple, the replay of Pike's turn, the robot walk, the DON'T TURN signs + Grandpa's neck brace, Daniel + Mia's twitch, "parrots
// copy voices", "staring down. Choosing.", Zoe from the window, the beak + "Zoe! Dinner!", the turn + the strike + sparks, the backpack.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 11], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl23.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): world23 + the GLB creatures are built
// idempotently (the same guards as sl23.js: SET.T23.houses / SET.PAR23.carry), nothing else is created at build.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json (the PIPER
// PLACEHOLDER now, the user's recording later), never seconds. Lenses are re-solved every frame and written into the sub-shot's
// P / L before cam(), so the engine's beats (crash-ins) and drift ride on top.
import { world23, LAYOUT23 } from './m23/world23.js';
import { creatures23 } from './m23/creature23.js';
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #23 world + creatures
  if (!(SET.T23 && SET.T23.houses && SET.T23.root)) {
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    world23(E); }
  const T23 = SET.T23;
  const CR = SET.PAR23 && SET.PAR23.carry && SET.talonGrab23 ? { PAR: SET.PAR23, WORM: SET.WORM23 } : creatures23(E, T23);
  const PAR = CR.PAR, WORM = CR.WORM, L23 = LAYOUT23;
  const tn = SET.tn, T0 = tn(0, 0, 0);
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT1', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });   // k = the distance LEFT (0.85 soft, 0.5 hard)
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
  // the walkable surface under a world (x, z): the street profile OR a registered floor (the cover discs + rims stand 2-14 cm proud)
  const gyF = (x, z) => { const g = gyW(x, z); rcG.set(v3(x, g + 1.0, z), v3(0, -1, 0)); rcG.far = 1.3; const h = rcG.intersectObjects(T23.floors.filter(f => f.visible !== false), true)[0]; rcG.far = Infinity; return h ? Math.max(g, h.point.y) : g; };
  // any solid surface under (x, z) from y0 down (the bakery's shop floor is not a registered floor)
  const solidY = (x, z, y0) => { rcG.set(v3(x, y0, z), v3(0, -1, 0)); const h = rcG.intersectObject(T23.root, true).find(q => q.face && q.face.normal.y > 0.5); return h ? h.point.y : gyW(x, z); };
  const st = (id, p, ry, t, face = 'normal', o = {}) => { if (!CH[id]) return null; E.S(id, p.clone(), ry, { t, face, calm: true, ...o }); CH[id].setFace(face); SET.groundFeet(id, o.gy || gyF); SET.qaState22 && SET.qaState22(id, 'feet'); return CH[id]; };
  const walkTo = (id, A, Bp, u, t, o = {}) => { const ch = E.walk(id, A, Bp, clamp(u), t, { speed: 9, calm: true, face: o.face || 'normal', ...o }); if (o.face) ch.setFace(o.face); SET.groundFeet(id, o.gy || gyF); return ch; };
  const coverC = z => SET.coverC23(z);
  // a prop in a hand AFTER the final pose: the world matrices first (a held / lifted body left the stand pose's matrices stale: the case
  // stayed on the cobbles while Pike went up)
  const carry = (id, arm, kind, o) => { CH[id].g.updateMatrixWorld(true); return SET.carry23(id, arm, kind, o); };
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
    const w = ramp(t, tG, o.blend ?? 0.3);
    const tL = o.liftAt ?? tG + 0.2;   // (hunt: o.liftAt: a slow grab blend must CLOSE before the lift: Zoe rose 0.7 m with the toes still 0.75 m off)
    const up = (o.lift ?? 7) * sm(tL, tL - 0.2 + (o.liftDur ?? 1.6), t), dz = o.dzFn ? o.dzFn(t) : (o.dz ?? -5) * sm(tG + 0.4, tG + (o.liftDur ?? 1.6) + 0.4, t);
    const C = C0.clone().add(v3(0, 0.25 * w + up, dz));
    const wp = o.personW ? o.personW(t) : w;
    if (w <= 0 && wp <= 0) { PAR.pose(approach); PAR.root.userData.qaHeldBy = null; return { C, w, r: null }; }
    let r = null;
    // (hunt, o.stable: the grab pose is SOLVED with the toes closed (close 1: talonGrab23's drop scan is then the same every frame) and
    // the toes are opened by the blend afterwards: solved with close = w the first valid drop jumped mid-blend, the claw 0.65 m in a frame)
    const grabFn = () => { r = SET.talonGrab23(id, C, o.ry ?? SOUTH, t, { face: o.face ?? 0, kick: o.kick ?? 0.6, mood: o.mood || 'fright', arms: o.arms, close: o.stable ? 1 : w, tilt: o.tilt, live: o.live });
      // o.closeAt: the toes stay OPEN until the feet are round her, then close (0.3 s): _wrap's branches (closed-is-clear / bisect / open-back)
      // switch discretely while the box comes into range, the toe tips jumped 0.7 m
      if (o.stable && r && r.pose.legs) { const wc = o.closeAt != null ? ramp(t, o.closeAt, 0.3) : w; for (const k of Object.keys(r.pose.legs)) { const l = r.pose.legs[k]; r.pose.legs[k] = { ...l, open: (o.openMax ?? 1) * (1 - wc), grip: l.grip ? { ...l.grip, close: wc, spread: o.spread ? o.spread(t) : 0 } : l.grip }; } } };
    // (hunt, o.personW: the victim reacts on CONTACT, not while the toes are still 1 m off; at 0 the grab is still solved for the parrot)
    if (wp <= 0) { grabFn(); standFn(); } else SET.mix22([id], wp, standFn, grabFn);
    if (w <= 0) { PAR.pose(approach); return { C, w, r }; }   // (he already goes limp, the parrot is still on its approach)
    // mid-blend the victim's joints slerp from standing to the slanted hold: the head swings up toward the belly (qa: 0.12 m into it at
    // w 0.5). The parrot rides o.bump m higher in the middle of the blend (sin, 0 at both ends: no jump)
    if (r && w < 1) {
      // an approach without grip feet (Zoe's strike: level soles on the cover) gets its own level soles written in (the same look):
      // mixPose would take the grab's sole/grip keys at full strength from the first blend frame, the toes turn into the street and
      // the ground guard lifts the whole bird 0.6 m in one frame. What is left (the grip curl differs) is a lift kept continuous:
      // the blend starts at the approach's own height and eases to the grab's (raising only: the ground guard never fights it).
      let ap = approach;
      if (ap.legs && ap.legs.L && !ap.legs.L.sole) { const f = v3(-Math.sin(ap.ry ?? 0), 0, -Math.cos(ap.ry ?? 0)), lv = l => ({ ...l, sole: v3(0, -1, 0), fwd: f.clone() });
        ap = { ...ap, legs: { L: lv(ap.legs.L), R: lv(ap.legs.R) } }; }
      PAR.pose(ap); const ya = PAR.root.position.y;
      const m = PAR.mix(ap, r.pose, w); m.p = m.p.clone().add(v3(0, (o.bump ?? 0.45) * Math.sin(PI * w), 0));
      // (stable: the toes always wrap the CURRENT held box: mixPose swapped the approach's stale box for it at w 0.5)
      if (o.stable && m.legs && r.pose.legs) for (const k of Object.keys(m.legs)) if (r.pose.legs[k] && r.pose.legs[k].grip) m.legs[k] = { ...m.legs[k], grip: r.pose.legs[k].grip };
      PAR.pose(m);
      const d = (ya - PAR.root.position.y) * (1 - w); if (d > 0.001) PAR.pose({ ...m, p: m.p.clone().add(v3(0, d, 0)) }); } else if (r) PAR.pose(r.pose);
    return { C, w, r };
  };
  // the dive from the perch to a world point, u eased 0..1 (P.dive: nose down, wings half-tucked then flared)
  const dive = (to, u, o = {}) => PAR.dive({ from: o.from || PERCH(), to, arc: o.arc ?? 2.0 }, clamp(u, 0, 0.999));

  // ================================================================================================ ACT 1 (lines 0-11)
  // ---- THE HOOK (0) + its replays (30 flash, 34 overhead): Mr. Pike stopped mid-stride, half-turned to the church, the FRONT foot over
  // the AJAR cover 45.8 (the unremarked clue), the parrot already diving at him, his wife (the baker) watching from the bakery window.
  const PIKE = gp(-0.3, 45.2);   // (his raised FRONT sole is then over the cover's dark crescent: front = PIKE + (0.11, 0, 0.3))
  const pikeStand = (t, k = 1, o = {}) => () => { SET.pikeTurn23('pike', o.p || PIKE, SOUTH, k, t, { gy: gyF, dist: o.dist ?? 0, case: false }); };   // (props are pooled per frame: carry23 ONCE, after the final pose)
  // his wife the baker AT THE BAKERY WINDOW: on the sidewalk under the striped awning, in front of the lit shop window, looking up the
  // street toward him (inside the glass she was unreadable at any street distance: shotlist OPEN 3)
  const bakerWin = (t, face = 'fright') => { const p = tn(8.6, 0, 62.2);   // (fix23: 0.6 m out + 2.5 m toward him (was 9.2, 64.7): clear of the lamp post, bigger in the L2 'side' lens; x 8.0 put a foot over the walk edge: qa22 sink 12 cm)
    p.y = solidY(p.x, p.z, T0.y + 1.1); st('baker', p, 0.45, t, face, { gy: () => p.y }); };
  // THE GRAB ON PIKE (0, 2): o.stand (the standing pose fn, default pikeStand(t)), o.u(t) (the dive's u), o.from (the dive start)
  // (qagate2, PW0: he goes limp PW0 s before the talons arrive: blending on contact, his arms swept through the OPEN back toe (ToeR4,
  //  up to 6.5 cm, 3 frames: L0 2.93, L2 9.87, vertex measure); the toes sat still, the arms moved)
  const PW0 = 0.06;   // (0.12 lifted his feet 11-17 cm for 3 frames before the talons touched, qa22 below-threshold float)
  const pikeGrab = (t, tG, o = {}) => {
    const stand = o.stand || pikeStand(t, o.k ?? 1);
    // the open-toed grab pose, solved on the standing victim (talonGrab23 poses him held: stand() re-poses him after)
    const g0 = (() => { stand(); const C0 = torsoC('pike'); const r = SET.talonGrab23('pike', C0.clone().add(v3(0, 0.25, 0)), SOUTH, t, { face: 0, kick: 0.6, close: 1 }); return { C0, pose: r.pose }; })();   /* (hunt: close 1 = the SAME drop as the stable grab pose) */
    const tA = tG - (o.hover ?? 0.45), u = o.u ? o.u(t, tA) : lerp(0.8, 1, sm(ST(0), tA, t));
    // THE DESCENT: the dive ends 1.4 m ABOVE the grab pose (the toes open), blends into that hover pose (0.35 s), then drops straight
    // down onto him over the last 0.45 s: the body is never swept through him (qa22: the plain dive->grab mix put it 0.26 m into his torso)
    // (hunt: the hover's toes are plain OPEN (no grip box): with the box coming into range during the descent _wrap's open-back steps
    // flipped a toe 0.5 m in a frame; the grip only starts with the grab)
    // (fix23, SPREAD: the feet land WIDE (up to 0.27 m out along each grip side) and clamp in as the toes close: his arms swinging limp
    //  sweep where the solved hold puts the feet; a live-obstacle push alone (creature23 _leg) jumped 0.25 m in one frame at contact)
    const SPR = tt => 0.27 * sm(tG - 0.25, tG + 0.02, tt) * (1 - sm(tG + 0.25, tG + 0.6, tt));
    const noGrip = l => { const q = { ...l, open: 0.99 }; q.grip = l.grip && l.grip.out ? { out: l.grip.out, spread: SPR(t) } : undefined; if (!q.grip) delete q.grip; return q; };
    const hov = { ...g0.pose, p: g0.pose.p.clone().add(v3(0, 1.4 * (1 - sm(tA, tG, t)), 0)), legs: Object.fromEntries(Object.entries(g0.pose.legs || {}).map(([k, l]) => [k, noGrip(l)])) };
    const hv0 = g0.pose.p.clone().add(v3(0, 1.4, 0)), from = o.fromRel ? hv0.clone().add(o.fromRel) : o.from;
    const ap = t < tA ? PAR.mix(dive(hv0, u, { arc: o.arc ?? 1.2, from }), hov, ramp(t, tA - 0.35, 0.35)) : hov;
    // (hunt: stable drop; he goes limp on contact (tG .. + 0.25), THEN the toes close (tG + 0.25 .. + 0.55), THEN the lift (tested: closing earlier or while he is still mid-blend sends the toes 10-40 cm into his arms): mid-blend his arms went 14-24 cm into the closing toes)
    PAR.reset(); return grabSeq('pike', stand, ap, t, tG, { C0: g0.C0, lift: o.lift ?? 7.5, dz: o.dz ?? -2, liftDur: o.liftDur ?? 1.5, stable: true, closeAt: tG + 0.25, liftAt: tG + 0.55, personW: tt => ramp(tt, tG - PW0, 0.25), live: true, spread: SPR });   // (fix23: live = his real arms are obstacles for the talons (creature23 _leg / _wrap))   // (qagate2: PW0)
  };
  const PK = L23.named.pike;
  LN[0] = { ...DUSK, stage: (t, tag) => {
    const tG = W(0, 'takes'); bakerWin(t);
    const g = pikeGrab(t, tG);
    // the cover: AJAR (0.1) until the lift, then CLANKS shut (0.25 s) as Pike leaves the ground
    SET.cover23(PK, 0.1 * (1 - ramp(t, tG + 0.35, 0.25)), v3(0.7, 0, 0.7).normalize());
    if (t > tG + 0.35) SET.fx23.dust(coverC(PK).add(v3(0, 0.05, 0)), t - tG - 0.35, 0);
    if (g.w <= 0) SET.qaState22('pike', 'feet'); carry('pike', 'ArmR', 'briefcase');
    return {}; }, subs: [
    // S01 frame 0 MID-ACTION: low on the street south of Pike looking UP the street: the cover ajar in the foreground under his raised
    // front foot, Pike half-turned, the parrot diving at the lens out of the dusk with its head + beak readable, the banner beyond.
    sp('hook', 0, (A, t) => mv(tn(3.4, 1.0, 50.2), tn(0.6, 3.3, 41.0), tn(3.7, 0.8, 51.4), tn(-0.6, 6.6, 42.0), ST(0), W(0, 'the'))(t), { drift: DS, wide: 40 }),
    // S02 'the Parrot takes you': reverse, high over Pike's shoulder looking DOWN the street: the talons close round his torso, he is
    // lifted toward the lens, the cover clanks shut, his wife small in the lit bakery window. Crash-in on 'takes'.
    sp('takes', 'the', (A, t) => mv(tn(6.0, 1.6, 53.5), tn(-0.5, 4.2, 43.5), tn(6.6, 2.4, 54.4), tn(-0.6, 6.5, 43.0), W(0, 'the'), ST(1))(t), { drift: DS, wide: 50, fov: 75, lmax: 3.5, beats: [crash([0, 'takes'], 0.55)] }),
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
  // he walks at 1.25 m/s and STOPS (eased, 0.4 s, with the stride freezing: pikeTurn23 k) at PIKE: the same spot as the hook, his front
  // sole over the cover (the replay of line 0). His position follows the stride: no skating while the pose freezes.
  const pikeStop = () => W(2, 'peter') - 0.15;
  const pikeWalkK = t => ramp(t, pikeStop(), 0.6);   // (0.4 s: the frozen stride swung a leg 0.71 rad in one frame)
  const pikeD = t => { const tS = pikeStop(), u = clamp((t - tS) / 0.6); return 1.25 * (Math.min(t, tS) - ST(2)) + 1.25 * 0.6 * (u - u * u * u + u * u * u * u / 2); };   // v = 1.25 (1 - smoothstep)
  // hunt: he STOPS on 'Peter!' (k) but only TURNS on 'turned' (the body / torso turn eased 0.45 s): the turn is seen in S05
  const pikeTurnA = t => 1.25 * ramp(t, W(2, 'turned') - 0.1, 0.45);
  const pikeP = t => { const dEnd = pikeD(ST(3) + 5); return gp(PIKE.x - T0.x, PIKE.z - T0.z - dEnd + pikeD(t)); };
  LN[2] = { ...DUSK, stage: (t, tag) => {
    const tG = W(2, 'gone') - 0.12; const k = pikeWalkK(t), dist = pikeD(t);
    const stand = () => { SET.pikeTurn23('pike', pikeP(t), SOUTH, k, t, { gy: gyF, dist, case: false, turn: pikeTurnA(t) }); };
    bakerWin(t, 'happy');
    if (tag === 'side') { stand(); carry('pike', 'ArmR', 'briefcase'); SET.qaState22('pike', 'feet'); return {}; }
    // 'he': the replay of the grab: the parrot sweeps in low behind him from up the street (<= ~12 m/s), the descent onto him, the case
    // let go at the grab from its carried transform (no jump) and spinning on the cobbles
    // hunt: the sweep comes from 7 m up-street, 3.5 m higher (screen top-right, never over him before 'gone'), so 'He turned' reads;
    // it starts 0.55 s before 'he' (unseen: S04 looks the other way) so it stays <= ~12 m/s
    const GO = { stand, fromRel: v3(0.3, 3.5, -7.0), arc: 0.5, hover: 0.28, u: (tt, tA) => clamp((tt - W(2, 'he') + 0.55) / (tA - W(2, 'he') + 0.55)), lift: 7, dz: -3, liftDur: 1.6 };
    const g = pikeGrab(t, tG, GO);
    SET.cover23(PK, 0.1 * (1 - ramp(t, tG + 0.3, 0.25)), v3(0.7, 0, 0.7).normalize());
    if (t > tG + 0.3) SET.fx23.dust(coverC(PK).add(v3(0, 0.05, 0)), t - tG - 0.3, 0);
    // the case: carried until tG, then dropped from WHERE IT WAS at tG (his stand pose at tG re-solved for the transform)
    // (qagate2: the case leaves his hand when he starts to go limp (tD = tG - PW0), not at tG: dropped at tG it jumped 0.59 m in a frame)
    const tD = tG - PW0;
    if (t < tD) { carry('pike', 'ArmR', 'briefcase'); if (g.w <= 0) SET.qaState22('pike', 'feet'); }
    else { SET.pikeTurn23('pike', pikeP(tD), SOUTH, pikeWalkK(tD), tD, { gy: gyF, dist: pikeD(tD), case: false, turn: pikeTurnA(tD) }); const c0 = carry('pike', 'ArmR', 'briefcase');
      const P0 = c0.position.clone(), Q0 = c0.quaternion.clone(); c0.visible = false;
      const out = P0.clone().sub(torsoC('pike')).setY(0).normalize();   // flung OUT from his side (straight down it fell through his dangling leg)
      pikeGrab(t, tG, GO);
      SET.drop23('briefcase', P0, Q0, t, tD, { spin: 3, tumble: 2, gy: gyF, v: out.multiplyScalar(3.6).add(v3(0, 1.1, 0)) }); }   /* hunt: 2.8/0.8 -> 3.6/1.1: his limp leg swung through it */
    return {}; }, subs: [
    // hunt: BEHIND Pike (north-west, 3/4 from behind) looking DOWN the street: he walks toward his wife, the baker under the awning
    // ahead (the real person AHEAD, the voice from BEHIND); he stops on 'Peter!'
    sp('side', 0, (A, t) => { const p = pikeP(t); p.y = T0.y; return { P: p.clone().add(v3(-3.6, 2.5, -3.8)), L: p.clone().add(v3(3.1, 1.4, 6.5)) }; }, { drift: DS, wide: 40, fov: 62 }),
    // hunt: from the EAST, in front of his turned face: he turns TO the lens on 'turned', the parrot drops in from up-street (screen
    // right) onto him on 'gone', the case spins on the cobbles
    sp('he', 'he', (A, t) => mv(tn(4.3, 2.4, 48.2), tn(-0.3, 2.3, 45.2), tn(4.9, 2.6, 48.8), tn(-0.3, 3.4, 44.8), W(2, 'he'), ST(3))(t),   /* fix23: lens 1.6 m further down-street (more in front of his face), look kept on him: the tree crown sat right behind his cap on 'turned' (green hair); now his cap is against the white house, the tree well to the right */ { drift: DS, wide: 30, fov: 72,   /* qagate2: lens 0.7 m higher: a green tree sat right behind Peter's head (read as green hair) */ beats: [crash([2, 'gone'], 0.65)] }),
  ] };
  // L3 "So nobody turns around. We walk home like robots." the kids walking home stiff-necked (robotWalk23), Daniel + Mia among them;
  // from the front walking backwards ahead of the group; small crash-in on 'robots'.
  const ROBO = [['dan', -0.9, 50.5], ['mia', 0.7, 50.8], ['k2', -2.6, 48.6], ['k1', 2.5, 48.2], ['k3', -0.2, 46.4], ['k4', 3.4, 45.6], ['k5', -3.6, 45.2]];
  LN[3] = { ...DUSK, stage: (t) => { const tt = t - ST(3); ROBO.forEach(([id, x, z]) => CH[id] && SET.robotWalk23(id, gp(x, z), SOUTH, tt, { gy: gyF })); return {}; }, subs: [
    sp('robots', 0, (A, t) => { const tt = t - ST(3), s = 1.05 * 1.0; return mv(tn(0.4, 1.7, 57.0 + s * tt), tn(0, 1.4, 50.0 + s * tt), tn(0.3, 1.6, 56.2 + s * tt), tn(-0.1, 1.45, 50.6 + s * tt), ST(3), ST(4))(t); }, { drift: DS, wide: 25, beats: [crash([3, 'robots'], 0.75)] }),
  ] };
  // L4 GAGS "Every corner has a DON'T TURN sign. Grandpa wears a neck brace.": push on the red DON'T TURN sign at the bakery-street
  // corner (readable > 0.8 s); Grandpa in the huge neck brace turning his whole body like a tank (turn23 stiff, the head locked).
  const GP4 = gp(2.6, 79.0);
  LN[4] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'sign') { st('v7', gp(3.0, 80.0), SOUTH + 0.15, t, 'stiff', { walk: t * 6, amp: 0.6 }); return {}; }
    SET.turn23('gpa', GP4, SOUTH, SOUTH + PI / 2, t, W(4, 'grandpa') + 0.2, { stiff: true, dur: 1.3, gy: gyF }); SET.stickAt && SET.stickAt('gpa', GP4.clone().add(v3(0.4, 0, 0.4))); return {}; }, subs: [
    sp('sign', 0, (A, t) => mv(tn(2.4, 2.0, 87.0), tn(7.2, 2.3, 82.2), tn(3.6, 2.2, 85.4), tn(7.2, 2.4, 82.2), ST(4), W(4, 'grandpa'))(t), { drift: DD, wide: 20 }),
    sp('tank', 'grandpa', (A, t) => { const h = GP4.clone().add(v3(0, 1.6, 0)); return arc(h, 12, 26, 4, 2.8, 2.5, 0, W(4, 'grandpa'), ST(5))(t); }, { drift: DD, wide: 20 }),   /* hunt: closer (the brace + face ~15 %), nearly frontal: his whole-body tank turn reads against a still lens */
  ] };
  // L5 "I'm Daniel. My sister Mia is seven. Say her name, and her head twitches.": two-shot on the street (Daniel glasses, blue hoodie,
  // Mia with her bunny); 'say': a kid behind calls "Mia?" (to a different Mia), her head twitches, Daniel steadies it with two fingers.
  const MIA5 = gp(2.6, 49.0);
  LN[5] = { ...DUSK, stage: (t, tag) => {
    const times = [W(5, 'name'), W(5, 'twitches') - 0.15];
    SET.twitch23('mia', MIA5, SOUTH - 0.2, t, times, { gy: gyF }); carry('mia', 'ArmL', 'bunny');
    if (tag === 'dan') st('dan', MIA5.clone().add(v3(-1.55, 0, 0.1)), SOUTH + 0.25, t, 'friendly');
    else { SET.steady23('dan', 'mia', t, { side: 1, gy: gyF }); st('k6', gp(6.0, 45.2), SOUTH - 0.5, t, 'normal'); st('k7', gp(6.8, 46.2), SOUTH - 0.9, t, 'happy'); }   /* hunt: off the backdrop behind the two heads (they merged with Mia's head / Daniel's hand) */
    return {}; }, subs: [
    sp('dan', 0, (A, t) => hArc(['dan', 'mia'], 14, 4, 5, 3.0, 2.7, -0.3, ST(5), W(5, 'say'))(t), { drift: DD, wide: 15 }),
    sp('twitch', 'say', (A, t) => arc(head('mia').lerp(head('dan'), 0.5), 44, 36, 4, 2.7, 2.45, -0.3, W(5, 'say'), ST(6))(t), { drift: DD, wide: 15, beats: [crash([5, 'twitches'], 0.85)] }),   /* hunt: closer + more frontal: the twitch read at 5 % */
  ] };
  // L6 "Grandpa says parrots copy voices. This one hears the whole town.": Grandpa finger raised (medium); 'this': the wide from above
  // the town, sound-wave rings flowing up from all over town to the parrot on the steeple (fx23.waves).
  LN[6] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'finger') { SET.fingerUp23('gpa', GP4, SOUTH, t, { gy: gyF, wag: 1 }); return {}; }
    PAR.pose(PAR.tiltDown(t, W(6, 'this'), { p: PERCH(), ry: PI, eye: 'L', tail: { pitch: 0.85, fan: 0.3 } })); SET.fx23.waves(t - W(6, 'this') + 1.2, ramp(t, W(6, 'this'), 0.4)); return {}; }, subs: [
    sp('finger', 0, (A, t) => { const h = head('gpa').add(v3(-0.4, 0, 0)); return arc(h, 20, 10, 4, 3.3, 2.9, -0.4, ST(6), W(6, 'this'))(t); }, { drift: DD, wide: 20 }),
    sp('waves', 'this', (A, t) => mv(tn(26, 32, 40), tn(-1, 15, -12), tn(22, 31, 34), tn(-1, 17, -18), W(6, 'this'), ST(7))(t), { drift: DF, wide: 120 }),
  ] };
  // L7 "It sits on the steeple all day, staring down. Choosing.": the parrot perched on the crown (wide, the steeple + nest); 'staring':
  // the head close, angled DOWN at the street (at the cobbles, not at people: the clue), one eye narrowing on 'choosing'.
  LN[7] = { ...DUSK, stage: (t, tag) => { PAR.pose(tag === 'perch' ? perch(t, { look: [0.3, 0] }) : PAR.tiltDown(t, W(7, 'staring') - 0.2, { p: PERCH(), ry: PI, eye: 'L', tail: { pitch: 0.85, fan: 0.3 } })); return {}; }, subs: [
    sp('perch', 0, (A, t) => mv(tn(9.5, 30.0, -20.0), tn(0, 28.5, -38), tn(8.6, 30.4, -21.5), tn(0, 29.0, -38), ST(7), W(7, 'staring'))(t), { drift: DF, wide: 40 }),
    sp('choose', 'staring', (A, t) => mv(tn(6.6, 34.9, -27.4), tn(0, 35.4, -34.0), tn(6.0, 34.8, -28.0), tn(0, 35.2, -34.0), W(7, 'staring'), ST(8))(t), { drift: DD, wide: 30, fov: 60, beats: [crash([7, 'choosing'], 0.9)] }),
  ] };
  // Zoe walks south at 1.4 m/s and STOPS at ZOE (eased 0.6 s from 'zoe' in line 9: she hears her dad), then stands (the walk -> stand
  // blend 0.4 s: no frozen mid-stride)
  const ZC = L23.named.zoe, ZOE = gp(0.0, 86.0);
  const zoeStopT = () => W(9, 'zoe');
  const zoeD = t => { const tS = zoeStopT(), u = clamp((t - tS) / 0.6); return 1.4 * (Math.min(t, tS) - ST(8)) + 1.4 * 0.6 * (u - u * u * u + u * u * u * u / 2); };
  const ZD = () => zoeD(zoeStopT() + 1), zoeZ = t => ZOE.z - T0.z - ZD() + zoeD(t);
  const zoeWalk = t => { const z0 = ZOE.z - T0.z - ZD(), z = zoeZ(t);
    const walkF = () => walkTo('zoe', gp(0.0, z0), gp(0.0, ZOE.z - T0.z), (z - z0) / ZD(), t, { face: 'normal', speed: 7 });
    const k = ramp(t, zoeStopT() + 0.3, 0.4);
    if (k <= 0) walkF(); else if (k >= 1) st('zoe', ZOE, SOUTH, t, 'normal'); else SET.mix22(['zoe'], k, walkF, () => st('zoe', ZOE, SOUTH, t, 'normal'));
    SET.qaState22('zoe', 'feet'); };
  const danWin = (t, face = 'normal') => { const w = SET.MAP.Win23, b = SET.MAP.Room23; if (T23.homeSash) T23.homeSash.visible = false; const p = v3(w.x - 0.4, b.y + 0.012, w.z + 0.7); st('dan', p, 0.12, t, face, { gy: () => p.y }); };
  // L8 "From my window, I watched my classmate Zoe walk home.": over Daniel's shoulder in his lit bedroom window, straight up Bakery
  // Street; the lens ZOOMS (fov 62 -> 15, a zoom: a dolly went out of the window) onto Zoe walking home (purple hoodie, pink backpack)
  // (qagate1: P rises 0.23 m + 0.15 m east early in the zoom: at fov 15 a sliver of Daniel's hair sat in the bottom-left corner as a black blob)
  LN[8] = { ...ROOM, stage: (t) => { danWin(t); zoeWalk(t); PAR.pose(perch(t)); return {}; }, subs: [
    sp('window', 0, (A, t) => { const w = SET.MAP.Win23, k = eio((t - ST(8)) / (ST(9) - ST(8))), zp = tn(0, 1.2, zoeZ(t));
      const P = w.clone().add(v3(lerp(0.1, 0.25, sm(0.05, 0.45, k)), lerp(0.45, 0.68, sm(0.05, 0.45, k)), lerp(2.95, 2.75, k))), L0 = w.clone().add(v3(0.1, -0.5, -30));
      return { P, L: L0.lerp(zp, sm(0.15, 0.8, k)) }; }, { drift: { v: 0.03, yaw: 0.08, pitch: 0.04, push: 0.05, mode: 'wander' }, wide: 60, fov: 62, fov1: 15, lmax: 3 }),
  ] };
  // L9 "Its beak opened, and her dad's voice came out. "Zoe! Dinner!"": the snap zoom from the window to the steeple (fov 6: the parrot
  // fills half the frame 172 m away): the beak opens WIDE on 'opened' (PAR.call; no bubble: audio only); 'zoe': down in the street,
  // Zoe slows and stops (she hears her dad), the parrot calling small on the steeple up the street.
  LN[9] = { lookOf: tag => (tag === 'beak' ? ROOM : DUSK), stage: (t, tag) => { zoeWalk(t);
    if (tag === 'beak') { PAR.pose(PAR.call(t, W(9, 'opened') - 0.2, W(9, 'dinner') + 0.6 - W(9, 'opened'), { base: perch(t, { look: [0.35, 0.6] }) }));   /* hunt: head 3/4 to the lens: frontal, the upper bill hid the open jaw */ if (T23.homeSash) T23.homeSash.visible = false; return {}; }
    PAR.pose(PAR.call(t, W(9, 'zoe') - 0.1, 1.2, { base: perch(t, { look: [0.35, 0] }) })); return {}; }, subs: [
    sp('beak', 0, (A, t) => { const w = SET.MAP.Win23, Lk = tn(0, 31.6, -42); return mv(w.clone().add(v3(-0.1, 0.1, 1.4)), Lk, w.clone().add(v3(-0.1, 0.12, 1.3)), Lk.clone().add(v3(0, 0.4, 0)), ST(9), W(9, 'zoe'))(t); }, { drift: { v: 0.02, yaw: 0.02, pitch: 0.015, push: 0.04, mode: 'wander' }, wide: 80, fov: 6, lmax: 3 }),
    sp('zoe', 'zoe', (A, t) => { const z = zoeZ(t); return mv(tn(2.6, 1.7, z + 4.8), tn(0.3, 1.6, z), tn(2.4, 1.6, z + 4.2), tn(0.3, 1.55, z), W(9, 'zoe'), ST(10))(t); }, { drift: DS, wide: 30 }),
  ] };
  // L10 "She turned. Wings. Talons. Its claws hit the ground so hard, sparks flew.": Zoe at ZOE turns round to face the church
  // (turn23, 'she'): her frightened face to the lens north of her. 'wings': the parrot sweeps in over the lens and over her (it set off
  // during the cut: the swoop starts 10 m away, <= ~12 m/s), the talons out on 'talons'; it strikes cover 87.8 one step BEHIND her
  // (talonStrike23 face 'zoe', avoid zoe: the body lands beyond the cover facing her) ON 'hit': SPARKS + CLANG ('hit' + 'sparks').
  const zoeTurn = t => SET.turn23('zoe', ZOE, SOUTH, NORTH, t, W(10, 'she'), { face: 'normal', face1: 'fright', gy: gyF });
  const zoeStrike = (t) => { const tH = W(10, 'hit'), at = coverC(ZC), tT = W(10, 'talons'); const u = sm(tT - 0.1, tH, t);
    const sr = SET.talonStrike23(at, SOUTH, t, u, { avoid: ['zoe'], face: 'zoe' });
    if (t < tT + 0.1) { const s0 = SET.talonStrike23(at, SOUTH, t, 0, { avoid: ['zoe'], face: 'zoe' }).pose, A0 = s0.p.clone().add(v3(0, 6.5, -10.0));
      const dv = dive(s0.p.clone().add(v3(0, 1.6, 0)), clamp((t - W(10, 'she')) / (tT - 0.2 - W(10, 'she'))), { from: A0, arc: 0.4 });
      PAR.pose(PAR.mix(dv, sr.pose, ramp(t, tT - 0.3, 0.4))); }
    if (t > tH) SET.fx23.sparks(at.clone().add(v3(0, 0.05, 0)), t - tH, 0);
    // (hunt: the second burst at the PUSH-OFF, while the toes are still on the iron: at 'sparks' - 0.15 the talons had already left)
    const tS2 = Math.min(W(10, 'sparks') - 0.15, W(10, 'flew') + 0.1 - 0.9); if (t > tS2) SET.fx23.sparks(at.clone().add(v3(0.3, 0.05, -0.2)), t - tS2, 1);
    // (qagate3: ON 'sparks' the frame held only 2-3 stray sparks (the bursts had flown out of frame): a third shower off the iron as the
    //  claws rake off the rim, keyed to the word)
    const tS3 = W(10, 'sparks') - 0.12; if (t > tS3) SET.fx23.sparks(at.clone().add(v3(-0.3, 0.05, 0.25)), t - tS3, 2);
    SET.cover23(ZC, 0.1 * (1 - ramp(t, tH - 0.05, 0.25))); return sr; };
  // L10-11 the grab at 'flew' + 0.1 (zoeGrabT): she is taken up and AWAY up the street toward the steeple in one curve: up 8 m (eased
  // 1.4 s), along the street accelerating to 10 m/s (no stop-and-go between the lift and the flight home)
  const zoeGrabT = () => W(10, 'flew') + 0.1;
  const zoeDz = t => { const s = t - zoeGrabT() - 0.9; return s <= 0 ? 0 : -(s < 1 ? 5 * s * s : 10 * s - 5); };
  // the hop from the cover onto her: the strike pose (feet IK targets included) RISES 3.2 m off the cover (tG-0.8 .. tG-0.3: the
  // feet clear her head), then slides over her to the grab pose's spot (tG-0.4 .. tG); grabSeq then closes down onto her (0.6 s).
  // (blending straight from the cover swept the body and the toes through her torso and head: qa22 0.13-0.29 m)
  const zoeHop = (t) => { const tG = zoeGrabT(); zoeTurn(t);
    const sr = SET.talonStrike23(coverC(ZC), SOUTH, t, 1, { avoid: ['zoe'], face: 'zoe' }), s0 = sr.pose;
    zoeTurn(t); CH.zoe.g.updateMatrixWorld(true);
    const g0 = SET.talonGrab23('zoe', torsoC('zoe').add(v3(0, 0.25, 0)), NORTH, t, { face: 0, kick: 0.7, close: 0.01 }).pose; zoeTurn(t);
    const dxz = g0.p.clone().sub(s0.p).setY(0), off = dxz.multiplyScalar(sm(tG - 0.4, tG, t)).add(v3(0, 3.2 * sm(tG - 0.8, tG - 0.3, t), 0));
    const mv3 = q => q.clone().add(off), legs = {};
    for (const k of Object.keys(s0.legs || {})) legs[k] = { ...s0.legs[k], at: mv3(s0.legs[k].at) };
    return { ...s0, p: mv3(s0.p), legs }; };
  const zoeGrab = (t) => { const tG = zoeGrabT(); zoeTurn(t);
    const ap = zoeHop(t);
    const stand = () => zoeTurn(t);
    return grabSeq('zoe', stand, ap, t, tG, { ry: NORTH, face: 0, lift: 8, dzFn: zoeDz, liftDur: 1.6, kick: 0.7, blend: 0.6, bump: 1.2, liftAt: tG + 0.7, stable: true, closeAt: tG + 0.45, personW: tt => ramp(tt, tG + 0.35, 0.35) }); };   // (blend 0.6: the body travels 3 m from beyond the cover over her)
  const TILT10 = 0.35;   // (qagate3: 0.6 -> 0.35, the cover + its last shower stay in the bottom of the frame under the lifting claws)   // (qagate2: how far the 'sparks' lens follows the lifting feet)
  LN[10] = { ...DUSK, stage: (t) => { if (t < zoeGrabT() - 0.8) { zoeTurn(t); const sr = zoeStrike(t); chk('zoeStrike', sr.ry, sr.push, sr.clear); } else { zoeStrike(t); zoeGrab(t); } return {}; }, subs: [
    sp('turn', 0, (A, t) => mv(tn(1.8, 1.55, 80.4), tn(-0.2, 2.6, 87.6), tn(2.3, 1.7, 79.6), tn(0.0, 3.8, 88.2), ST(10), W(10, 'its'))(t), { drift: DS, wide: 40, lmax: 4, beats: [crash([10, 'wings'], 0.62)] }),
    // (qagate2: after the push-off the low lens held an EMPTY cover for ~0.45 s, 'sparks' landing on it: it now tilts up after the
    //  claws as they lift off, the rising feet + the last sparks + Zoe in frame on 'sparks')
    sp('sparks', 'its', (A, t) => { const b = mv(tn(2.7, 0.75, 86.2), tn(0, 0.45, 88.0), tn(2.4, 0.7, 86.4), tn(0, 0.45, 88.0), W(10, 'its'), W(10, 'flew'))(t), k = sm(W(10, 'hard') + 0.1, W(10, 'flew'), t);
      const ft = PAR.foot('L').add(PAR.foot('R')).multiplyScalar(0.5); return { P: b.P.clone().add(v3(0.3 * k, 0.5 * k, 0.4 * k)), L: b.L.clone().lerp(ft, TILT10 * k) }; }, { drift: DD, wide: 30, fov: 62, lmax: 2.5, beats: [crash([10, 'sparks'], 0.7)] }),
    // 'flew': cut wide from the SOUTH behind the parrot (the low sparks lens had the lifting leg sweep through it): Zoe taken up and
    // carried away north up the street, away from the lens
    sp('grab', 'flew', (A, t) => mv(tn(5.6, 1.5, 89.2), tn(0, 2.4, 87.3), tn(6.2, 1.9, 89.9), tn(0, 5.0, 86.3), W(10, 'flew'), ST(11))(t), { drift: DS, wide: 40, fov: 70 })   /* hunt: side-on from the east (from the south the parrot's back hid Zoe, ~5 % of the frame) */   // side-on from the east: the lift sweeps away north, not through the lens,
  ] };
  // L11 "Her backpack hit the street. Nobody ever comes back.": Zoe carried up and away up the street; her pink backpack slips off
  // (released from the WORN pack's world transform: no jump) and lands on 'hit' beside the cover; 'nobody': the pull back, the street
  // wide and EMPTY, the backpack where it fell (the same pure drop), the parrot flying home up the street with her.
  const packT = () => Math.max(W(11, 'hit') - 0.62, zoeGrabT() + 0.5);   // (hunt: released as the talons close, before the lift folds her dangling legs up into it)
  const packDrop = (t) => { const tR = packT();
    // the worn pack's world transform at the release (Zoe posed at tR), then the loose pack falls from exactly there
    zoeGrab(tR); CH.zoe.g.updateMatrixWorld(true); const wp = CH.zoe.g.getObjectByName('zoe_pack23');
    const P0 = wp.getWorldPosition(v3()), Q0 = wp.getWorldQuaternion(new THREE.Quaternion());
    zoeGrab(t); if (t >= tR) { SET.pack23(false); SET.drop23('pack', P0, Q0, t, tR, { tumble: 2, gy: gyF, v: v3(0.5, 0, 0.9) }); } };
  LN[11] = { ...DUSK, stage: (t, tag) => { SET.cover23(ZC, 0); packDrop(t); return {}; }, subs: [
    sp('pack', 0, (A, t) => mv(tn(2.0, 0.8, 89.0), tn(0.0, 1.1, 85.8), tn(1.9, 0.85, 88.7), tn(0.1, 1.2, 85.9), ST(11), W(11, 'nobody'))(t), { drift: DD, wide: 30 }),   /* hunt: closer: the pink pack was a small blob 6 m away */
    sp('empty', 'nobody', (A, t) => mv(tn(1.6, 1.3, 91.6), tn(0.2, 1.8, 85), tn(1.9, 3.4, 96.4), tn(0, 7.0, 50), W(11, 'nobody'), ST(12))(t), { drift: DF, wide: 90 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl23.js)
  const LINES = [0, 11], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.lmax; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag);
      if (!spec) spec = ln.subs[0];
      // the engine's segment holds the sub-shot object it reads P / L from
      const SB = (E.CUR.sub && E.CUR.sub.s && E.CUR.sub.s.tag === spec.tag) ? E.CUR.sub.s : sub[i].find(q => q.tag === spec.tag);
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      // the engine's sound dry run (60 Hz over the whole cut, before READY) only needs the lens: skip the poses there
      const dry = !window.READY;
      if (T23.root) T23.root.visible = true;   // (a later act's stub-hide loop must not take the town away)
      satRestore(); SET.worldReset23 && SET.worldReset23(); hideAll(); PAR.reset(); if (WORM) WORM.reset(); PAR.root.userData.qaHeldBy = null;
      // the net's story state (act1 = lines 0-11): on the square's wall hooks (wallnet23 default), never strung over the street
      SET.net23({ visible: false }); SET.netAnchors23(0);
      let A = {};
      if (!dry) A = ln.stage(t, spec.tag) || {};
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = tn(0, 2, 60); L = tn(0, 2, 50); }
      if (lk.look !== 'froom') { const g1 = gyW(P.x, P.z); if (P.y < g1 + 0.3) P.y = g1 + 0.3; }
      // far look points (the steeple) would let the drift / crash dollies push the lens metres forward: L at most lmax m from P
      { const dL = L.clone().sub(P), n = dL.length(), lm = spec.lmax ?? 7; if (n > lm) L = P.clone().addScaledVector(dL, lm / n); }
      look(lk.look, L);
      if (A.flash) { const Lk = E.LOOKS[lk.look]; Lk.sat = lerp(SAT0[lk.look] ?? 1, 0.25, A.flash); }
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray(); if (spec.fov) SB.fov = spec.fov;
      cam();
      if (!dry) chk(i + spec.tag, 't', t.toFixed(2), 'P', f3(P), 'L', f3(L));
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act1(E) { return build(E); }
