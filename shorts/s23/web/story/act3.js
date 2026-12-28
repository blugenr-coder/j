// s23 "Never Look Back" - ACT 3 (lines 25-36 = docs/shotlist.md S45-S70): the claw through the net, the cover sliding open behind
// his heels, THE WORM, the flash-backs (the clue paid), the save reach, the yank + the claw, WHOOSH, the nest, the SECOND LOOK (the
// overhead replay of shot 0), the bolted drains + the best bread, the wave.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [25, 36], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl23.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): world23 + the creatures are built
// idempotently (the same guards as sl23.js), the act1 / act2 helpers act3 replays (pikeStand, zoeStrike, kids13, miaStrike, the net,
// the roof crew) are copied here, nothing shared is edited.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json (the PIPER
// PLACEHOLDER now, the user's recording later), never seconds. Lenses are re-solved every frame and written into the segment's
// P / L before cam(), so the engine's beats (crash-ins) and drift ride on top.
import { world23, LAYOUT23 } from './m23/world23.js';
import { creatures23 } from './m23/creature23.js';
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #23 world + creatures
  // act2's guard (docs/ACT_NOTES.md, act1 01:20): the stub-hide loop + world23 only when no act built the town yet (act3 is built
  // last: an unconditional loop would hide world23's ROOT)
  const BUILT = !!(SET.T23 && SET.T23.houses && SET.T23.root);
  if (!BUILT) world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  if (!BUILT) for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T23 = BUILT ? SET.T23 : world23(E);
  const CR = SET.PAR23 && SET.PAR23.carry && SET.talonGrab23 ? { PAR: SET.PAR23, WORM: SET.WORM23 } : creatures23(E, T23);
  const PAR = CR.PAR, WORM = CR.WORM, L23 = LAYOUT23;
  const tn = SET.tn, T0 = tn(0, 0, 0);
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT3', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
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
  const gyF = (x, z) => { const g = gyW(x, z); rcG.set(v3(x, g + 1.0, z), v3(0, -1, 0)); rcG.far = 1.3; const h = rcG.intersectObjects(T23.floors.filter(f => f.visible !== false), true)[0]; rcG.far = Infinity; return h ? Math.max(g, h.point.y) : g; };
  const solidY = (x, z, y0) => { rcG.set(v3(x, y0, z), v3(0, -1, 0)); const h = rcG.intersectObject(T23.root, true).find(q => q.face && q.face.normal.y > 0.5); return h ? h.point.y : gyW(x, z); };
  const st = (id, p, ry, t, face = 'normal', o = {}) => { if (!CH[id]) return null; E.S(id, p.clone(), ry, { t, face, calm: true, ...o }); CH[id].setFace(face); SET.groundFeet(id, o.gy || gyF); SET.qaState22 && SET.qaState22(id, 'feet'); return CH[id]; };
  const walkTo = (id, A, Bp, u, t, o = {}) => { const ch = E.walk(id, A, Bp, clamp(u), t, { speed: 9, calm: true, face: o.face || 'normal', ...o }); if (o.face) ch.setFace(o.face); SET.groundFeet(id, o.gy || gyF); return ch; };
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
  const carry = (id, arm, kind, o) => { CH[id].g.updateMatrixWorld(true); return SET.carry23(id, arm, kind, o); };
  // (qagate2: grabSeq + pikeGrab RE-SYNCED with act1.js (hunt1's stable grab + qagate2's PW0): the old copies put the open toes
  //  up to 9.6 cm into Pike's arms in the L34 replay, 114.27-114.37 s)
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


  // ================================================================================================ act1 / act2 helpers replayed in act3
  const PIKE = gp(-0.3, 45.2);   // (his raised FRONT sole is then over the cover's dark crescent: front = PIKE + (0.11, 0, 0.3))
  const pikeStand = (t, k = 1, o = {}) => () => { SET.pikeTurn23('pike', o.p || PIKE, SOUTH, k, t, { gy: gyF, dist: o.dist ?? 0, case: false }); };   // (props are pooled per frame: carry23 ONCE, after the final pose)
  const bakerWin = (t, face = 'fright') => { const p = tn(9.2, 0, 64.7); p.y = solidY(p.x, p.z, T0.y + 1.1); st('baker', p, 0.45, t, face, { gy: () => p.y }); };
  // THE GRAB ON PIKE (= act1.js pikeGrab)
  // (qagate2, PW0: he goes limp PW0 s before the talons arrive: blending on contact, his arms swept through the OPEN back toe (ToeR4,
  //  up to 6.5 cm, 3 frames: L0 2.93, L2 9.87, vertex measure); the toes sat still, the arms moved)
  const PW0 = 0.06;   // (= act1.js)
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
  const ZC = L23.named.zoe, ZOE = gp(0.0, 86.0);
  const zoeTurn = t => SET.turn23('zoe', ZOE, SOUTH, NORTH, t, W(10, 'she'), { face: 'normal', face1: 'fright', gy: gyW });
  const zoeStrike = (t) => { const tH = W(10, 'hit'), at = coverC(ZC); const u = sm(W(10, 'wings') - 0.2, tH, t);
    const sr = SET.talonStrike23(at, SOUTH, t, u, { avoid: ['zoe'], face: 'zoe' });
    const preT = W(10, 'wings') - 0.2;
    if (t < preT + 0.3) { const dv = dive(sr.pose.p.clone(), sm(W(9, 'dinner') + 0.4, preT + 0.3, t), { arc: 1.0 }); PAR.pose(PAR.mix(dv, sr.pose, ramp(t, preT, 0.3))); }
    if (t > tH) SET.fx23.sparks(at.clone().add(v3(0, 0.05, 0)), t - tH, 0);
    if (t > W(10, 'sparks') - 0.15) SET.fx23.sparks(at.clone().add(v3(0.3, 0.05, -0.2)), t - W(10, 'sparks') + 0.15, 1);
    SET.cover23(ZC, 0.1 * (1 - ramp(t, tH - 0.05, 0.25))); return sr; };
  const MC = L23.named.mia, MIA13 = gp(0.5, 55.6), DAN13 = gp(-0.7, 55.5);
  // (L30 clang flash-back: the left-hand-to-left-hand clasp (facing each other) measures 0.28 m between the two ArmL boxes at any
  //  spacing (grabHand23 brings the hands together): whitelisted there as the intended hand-hold, qaAllow22 tol 0.3, declared FIRST)
  const kids13 = (t, dx = 0) => { SET.turn23('mia', MIA13.clone().add(v3(dx, 0, 0)), SOUTH, NORTH, t, W(13, 'she') + 0.05, { face: 'normal', face1: 'fright', gy: gyW, dur: 0.5 });
    SET.turn23('dan', DAN13.clone().add(v3(-dx, 0, 0)), SOUTH, SOUTH, t, 0, { face: 'fright', gy: gyW });
    const k = ramp(t, W(13, 'grabbed') - 0.1, 0.3); if (k > 0) SET.mix22(['dan', 'mia'], k, () => {}, () => SET.grabHand23('dan', 'ArmL', 'mia', 'ArmL'));
    SET.carry23('mia', 'ArmR', 'bunny'); };
  const miaStrike = (t, u1) => { const tH = W(13, 'clang'), at = coverC(MC); const u = u1 ?? sm(tH - 0.55, tH, t);
    const sr = SET.talonStrike23(at, NORTH, t, u, { avoid: ['mia', 'dan'], face: 'mia' });
    if (u1 === undefined && t < tH - 0.1) { const dv = dive(sr.pose.p.clone(), sm(ST(13) - 0.6, tH - 0.3, t), { arc: 1.0, from: tn(3.5, 9.0, 72.0) }); PAR.pose(PAR.mix(dv, sr.pose, ramp(t, tH - 0.55, 0.45))); }
    if (t > tH) SET.fx23.sparks(at.clone().add(v3(0, 0.05, 0)), t - tH, 0);
    SET.cover23(MC, 0.1 * (1 - ramp(t, tH - 0.05, 0.25))); return sr; };
  const ROOF = [['gpa', 10.4, 93.6], ['v3', 10.4, 95.4], ['k1', 10.4, 97.2], ['v8', -10.4, 94.2], ['v12', -10.4, 96.2], ['baker', -10.4, 98.0]];
  // ROOFW: the crew 2.3 m apart (qa22: at act2's 1.8 m the cheering arms of neighbours overlap 8-21 cm): used from L25 'claw' on
  // (a cut); the L25 cont part keeps act2's ROOF so nothing jumps inside act2's segment (docs/ACT_NOTES.md: asked act2 to adopt it)
  const ROOFW = [['gpa', 10.4, 93.1], ['v3', 10.4, 95.4], ['k1', 10.4, 97.7], ['v8', -10.4, 93.9], ['v12', -10.4, 96.2], ['baker', -10.4, 98.5]];
  const roofCrew = (t, mode = 'lie', R = ROOF) => R.forEach(([id, x, z], j) => { if (!CH[id]) return; const y = SET.roofY23(x, z); if (y == null) return; const sx = Math.sign(x);
    chk('roof' + id, y); if (mode === 'lie') SET.lieProne23(id, tn(x, y, z), v3(0, 1, 0), v3(-sx, 0, 0), t + j * 0.3, { surf: 1 });
    else { const p = tn(x - sx * 0.2, y, z); SET.cheer23(id, p, sx > 0 ? -PI / 2 : PI / 2, t + j * 0.37, { gy: roofW(p.y), hop: 0.05 }); } });
  const DAN20 = gp(0, 102.6);
  const DAN = gp(0, 104.0);
  const NETC = () => tn(0, 0.05, 96.2);
  // = act2.js got24 (CONT CONTRACT L24 -> L25, docs/ACT_NOTES.md): keep identical
  const got24 = t => mv(tn(4.6, 7.6, 98.8), tn(10.6, 6.8, 95.5), tn(4.9, 7.65, 98.4), tn(10.6, 6.85, 95.5), W(24, 'got'), W(25, 'but'))(t);   // (hunt13: across at roof height, the crew SITS UP cheering, faces in)
  const pinned = (t, o = {}) => PAR.netThrash(t, { p: NETC(), ry: SOUTH, t0: o.t0 ?? 1e9, fast: 0.3, side: 'R', target: o.target });

  // ================================================================================================ ACT 3 (lines 25-36)
  // L25 "Everyone cheers. But it's still clawing through the net, reaching for me.": (the 'got' shot runs on through "Everyone cheers"
  // as a cont); 'but': low behind the netted parrot's claw: one claw shoving through a net cell at Daniel's chest, FAST (0.3 s from
  // 'clawing'), Daniel stumbles back toward cover 105.8 (stumbleBack23 0.9 m from 'clawing', heels stop before the rim). Must read as an
  // ATTACK: screech beak, thrashing.
  const DAN25 = gp(0, 102.75);   // (hunt13: 0.15 m further from the lunging parrot (its beak touched his ArmL, 80.47), the stumble 0.75 m: he still ends at L26's 103.5)
  const claw25 = t => { const r = SET.stumbleBack23('dan', DAN25, NORTH, t, W(25, 'clawing'), { dist: 0.75, gy: gyW }); CH.dan.g.updateMatrixWorld(true);
    // (hunt13) the net DRAPED: the head poked up through the plain dome; the reaching leg skipped = the claw through the mesh
    const chest = torsoC('dan').add(v3(0, 0, -1.0)); PAR.pose(pinned(t, { t0: W(25, 'clawing') - 0.05, target: chest })); SET.net23({ c: NETC(), dome: 4.6, drape: { target: PAR.root, skip: [PAR.N.LegR && PAR.N.LegR.leg], pad: 0.2 } }); SET.netAnchors23(0); SET.pocketShoe23(true); return r; };
  LN[25] = { ...SUN, stage: (t, tag) => { if (tag === 'claw') { claw25(t); } else { st('dan', DAN, NORTH, t, 'fright'); SET.pocketShoe23(true); PAR.pose(SET.pinned23a2 ? SET.pinned23a2(t) : pinned(t)); SET.net23({ c: NETC(), dome: 4.6, drape: { target: PAR.root, pad: 0.2 } }); SET.netAnchors23(0);   // (hunt13: = act2's L24 end frame: pinned23a2 + the draped net)
      for (let j = 0; j < 4; j++) SET.fx23.dust(NETC().add(v3(-5 + j * 3.3, 0.05, (j % 2) * 3 - 1.5)), t - W(24, 'crash'), j); }
    // act2's crew (ACT_NOTES 02:00: w = 1 at the cut); from 'claw' on (a cut) the baker 0.15 m further south: at w = 1 her pumping
    // ArmL touches v12's ArmR (qa22 0.074 m, periodic)
    if (SET.roofCrew23) { SET.roofCrew23(t, 1); if (tag === 'claw' && CH.baker && CH.baker.g.visible) { CH.baker.g.position.z += 0.15; CH.baker.g.updateMatrixWorld(true); } } else roofCrew(t, 'cheer', ROOFW);
    return {}; }, subs: [
    sp('got', 0, (A, t) => got24(t), { cont: true, drift: DF, wide: 40 }),
    sp('claw', 'but', (A, t) => mv(tn(4.6, 1.3, 106.6), tn(-0.1, 1.7, 100.4), tn(4.3, 1.3, 106.2), tn(-0.1, 1.65, 100.4), W(25, 'but'), ST(26))(t),   // (hunt13: low, front 3/4 outside the net: the claw through the mesh + Daniel stumbling back; from behind him the head hid the claw)
      { drift: DS, wide: 30, beats: [crash([25, 'reaching'], 0.9)] }),
  ] };
  // L26 "Then, right behind my heels, a drain cover slides open.": the music cuts; cobble level behind Daniel's heels (he faces the
  // parrot, his back to the cover): cover 105.8 slides aside (cover23 0 -> 1 eased over 0.9 s from 'slides') as ONE block; dark hole.
  const DANH = () => gp(0, 102.6 + 0.9);
  LN[26] = { ...SUN, stage: (t) => { st('dan', DANH(), NORTH, t, 'fright'); SET.pocketShoe23(true); PAR.pose(pinned(t)); SET.net23({ c: NETC(), dome: 4.6, drape: { target: PAR.root, pad: 0.2 } });   /* qagate1: draped (the plain dome let the head poke out, L26-28) */ SET.netAnchors23(0);
    SET.cover23(L23.named.dan, ramp(t, W(26, 'slides') - 0.1, 0.9), v3(1, 0, 0)); return {}; }, subs: [
    sp('heels', 0, (A, t) => mv(tn(1.3, 0.55, 108.7), tn(0, 1.15, 104.4), tn(1.1, 0.5, 108.2), tn(0, 1.05, 104.6), ST(26), ST(27))(t), { drift: DD, wide: 15, fov: 70 }),
  ] };
  // L27 THE REVEAL "A giant white worm rises out. All mouth. Bigger than the parrot.": the worm rises straight up out of the hole
  // (WORM.riseOut over 1.6 s from 'giant'), towering over Daniel + the netted parrot, tilt up with the rise; 'all': the round toothy
  // mouth opens (riseOut mouthAt 'mouth'), the wide with the parrot in frame for the comparison.
  const HOLE = () => coverC(L23.named.dan);
  const worm27 = t => WORM && WORM.pose(WORM.riseOut(t, W(27, 'giant') - 0.2, { base: HOLE(), dur: 1.6, mouthAt: W(27, 'mouth') - 0.3, lean: v3(0, 0, -1.2), mouth0: 0, burst: true }));   // (fix23: mouth0 0.15 -> 0: shut on the way out, the tapered snout + clenched fangs lead (the open stub read as a cake))
  // (fix23) the dirt puff when the snout breaks out of the hole (2 dust slots, ~0.06 s before the tip clears the street)
  const holePuff = (t, tE) => { if (t > tE) { const c = HOLE().add(v3(0, 0.02, 0)); SET.fx23.dirt(c, t - tE, 0, { r: 0.75, out: 2.6, up: 3.0 }); SET.fx23.dirt(c, (t - tE) * 0.9, 1, { r: 0.6, up: 3.8, out: 2.0 }); } };   // (dark wet clods flung off the rim, fast outward: they clear the pale body in a few frames; no dust balls: in the dark hole they read as white beads)
  LN[27] = { ...SUN, stage: (t) => { st('dan', DANH(), NORTH, t, t > W(27, 'worm') ? 'fright' : 'normal'); SET.pocketShoe23(true); PAR.pose(pinned(t)); SET.net23({ c: NETC(), dome: 4.6, drape: { target: PAR.root, pad: 0.2 } });   /* qagate1: draped (the plain dome let the head poke out, L26-28) */ SET.netAnchors23(0);
    SET.cover23(L23.named.dan, 1, v3(1, 0, 0)); worm27(t); holePuff(t, W(27, 'giant') - 0.08); return {}; }, subs: [
    sp('rise', 0, (A, t) => mv(tn(5.6, 1.3, 111.4), tn(-0.4, 2.6, 103.0), tn(6.4, 1.3, 112.0), tn(-0.4, 8.0, 101.0), ST(27), W(27, 'all'))(t), { drift: DS, wide: 50 }),
    // (hunt3: from the street the open mouth was only a crown seen edge-on: "All mouth" did not read. 'all' = up at the head, a little
    //  above the rim, tracking WORM.mouthC(): the ring of fangs + the dark red throat, the netted parrot + Daniel tiny below; 'bigger' =
    //  the size wide from the street (the old east lens cut the parrot's head at the frame edge))
    sp('all', 'all', (A, t) => { const M = WORM.mouthC(), k = 1 - 0.12 * eio((t - W(27, 'all')) / 0.9); return { P: M.clone().add(v3(3.4 * k, 2.4 * k, 1.0 * k)), L: M.clone().add(v3(0, -0.3, 0)) }; }, { drift: DF, wide: 40, beats: [crash([27, 'mouth'], 0.8)] }),
    sp('bigger', 'bigger', (A, t) => mv(tn(-6.2, 1.6, 109.8), tn(0, 5.5, 100.6), tn(-6.3, 1.7, 110.8), tn(0, 6.5, 100.6), W(27, 'bigger'), ST(28))(t), { drift: DF, wide: 60, lmax: 12 }),
  ] };
  // L28 "The street WAS shaking. If it hadn't called me, I'd have stepped in.": a 0.5 s FLASHBACK (desaturated) of the shaking sneakers
  // (the line-20 lens); 'was': top-down on the open hole + the worm's body rising out of it, one step from Daniel's heels.
  LN[28] = { ...SUN, stage: (t, tag) => {
    if (tag === 'flash') { SET.kneeKnock23('dan', DAN20, SOUTH, t, { gy: gyW }); SET.fx23.pebbles(DAN20.clone().add(v3(0, 0, 1.2)), t, 1); SET.pocketShoe23(true); return { flash: 1 }; }
    st('dan', DANH(), NORTH, t, 'fright'); SET.pocketShoe23(true); PAR.pose(pinned(t)); SET.net23({ c: NETC(), dome: 4.6, drape: { target: PAR.root, pad: 0.2 } });   /* qagate1: draped (the plain dome let the head poke out, L26-28) */ SET.netAnchors23(0); SET.cover23(L23.named.dan, 1, v3(1, 0, 0));
    WORM && WORM.pose({ base: HOLE(), rise: 1, mouth: 0.6, lean: v3(0, 0, -1.2), sway: 0.3 * Math.sin(t * 0.9) }); return {}; }, subs: [
    sp('flash', 0, (A, t) => mv(tn(1.2, 0.5, 108.2), tn(0.0, 0.85, 103.0), tn(1.1, 0.52, 107.9), tn(0.0, 0.9, 103.0), ST(28), W(28, 'was'))(t), { drift: DD, wide: 15, fov: 62 }),
    // (hunt3: the old lens hung 0.65 m over the net dome: thick blurred ropes filled the lower third. Now from outside the net, south-east:
    //  the open hole, the worm's body out of it, Daniel one step away, the netted parrot)
    sp('hole', 'was', (A, t) => mv(tn(5.4, 3.6, 107.8), tn(0, 0.9, 104.3), tn(5.0, 3.3, 107.3), tn(0, 0.9, 104.3), W(28, 'was'), ST(29))(t), { drift: DD, wide: 30 }),
  ] };
  // L29 "The parrot isn't reaching to grab me. It's reaching to save me.": close on the parrot's claw, OPEN, reaching through the net,
  // not grabbing (PAR.reachOpen at his chest); "it's": Daniel close, eyes wide behind his glasses ('realise'), the worm above him.
  // the SAVE reach (29, 31): calmer than the thrash (it is not attacking): body pitched back (0.92), neck + head held, so the beak
  // never swings into Daniel standing at the net edge (measured with PAR.obbClear per part; netThrash's pitch 1.05 + head yaw did)
  const calm = (q, t) => { q.pitch = 0.92; q.neck = [0.0, 0.08 * Math.sin(t * 1.7)]; q.head = [0.1, 0.12 * Math.sin(t * 1.3), 0]; q.beak = 0.25; return q; };
  // (hunt3: pinned at NETC the leg is at full stretch UNDER the chest (hang z 98.9, 4.6 m short of him): no claw was visible from any
  //  lens. Now the parrot STRAINS forward under the net (L31's surge, 0.6 of it, eased 0.6 s from the cut; the net is L31's drape from
  //  here on), so the open toes come out in front of the chest at his chest height (hang z ~101.2, beak >= 2 m from him); it eases back
  //  after "it's" (the face close-up, parrot off-frame) so L31 starts from the pinned spot again)
  const ks29 = t => 0.6 * ramp(t, ST(29) + 0.05, 0.6) * (1 - ramp(t, W(29, "it's") + 0.2, 0.8));
  const reach29 = t => { const ks = ks29(t); st('dan', DANH(), NORTH, t, 'realise'); CH.dan.g.updateMatrixWorld(true);
    const q = calm(PAR.reachOpen(t, { p: NETC().add(v3(0, 0, DZ * ks)), ry: SOUTH, side: 'R', target: tn(0.1, 1.5, 100.3 + ks / 0.6 * 2.0), sole: v3(0.2, -0.2, 1).normalize() }), t);
    q.pitch = lerp(0.92, 0.55, ks / 0.6); q.neck = [lerp(0, -0.45, ks), q.neck[1]]; PAR.pose(q); netDrape(); SET.netAnchors23(0); SET.pocketShoe23(true);
    SET.cover23(L23.named.dan, 1, v3(1, 0, 0)); WORM && WORM.pose({ base: HOLE(), rise: 1, mouth: 0.7, lean: v3(0, 0, -1.2), sway: 0.3 * Math.sin(t * 0.9) }); };
  LN[29] = { ...SUN, stage: (t) => { reach29(t); return {}; }, subs: [
    sp('claw', 0, (A, t) => mv(tn(1.6, 0.9, 104.7), tn(-0.1, 2.5, 101.0), tn(1.85, 0.75, 103.3), tn(-0.25, 1.8, 100.9), ST(29), W(29, "it's"))(t), { drift: DD, wide: 20 }),
    sp('eyes', "it's", (A, t) => { const h = head('dan'); return arc(h, 125, 135, 6, 1.5, 1.3, -0.15, W(29, "it's"), ST(30))(t); }, { drift: DD, wide: 15, beats: [crash([29, 'save'], 0.75)] }),
  ] };
  // L30 "It only calls people one step from that worm. Your name stops you. Then it lifts you out.": DESATURATED flash-backs keyed to
  // the clauses: 'it': Pike's raised front foot over the AJAR cover (the hook lens, held, a slow push to the crescent); 'your': the
  // sparks off Zoe's iron disc; 'then': the CLANG at Mia's feet (the talons slammed on the cover).
  LN[30] = { ...DUSK, stage: (t, tag) => {
    // (hunt3: the hook itself replayed at 0.3x (act1 LN[0] staging: pikeGrab before the grab, the cover ajar): the old static
    //  pikeStand + a fixed dive pose, seen from low behind, showed his coat as a headless grey slab)
    if (tag === 'pike') { const th = ST(0) + 0.3 * (t - ST(30)); bakerWin(th); const g = pikeGrab(th, W(0, 'takes')); SET.cover23(PK, 0.1, v3(0.7, 0, 0.7).normalize()); if (g.w <= 0) SET.qaState22('pike', 'feet'); carry('pike', 'ArmR', 'briefcase'); return { flash: 1 }; }
    if (tag === 'sparks') { const tt = W(10, 'hit') + 0.12 + 0.3 * (t - W(30, 'your')); zoeTurn(W(10, 'hit') + 0.3); zoeStrike(tt); SET.fx23.sparks(coverC(ZC).add(v3(0, 0.05, 0)), 0.12 + 0.3 * (t - W(30, 'your')), 0); return { flash: 1 }; }
    const tt = W(13, 'clang') + 0.1 + 0.3 * (t - W(30, 'then')); SET.qaAllow22('dan', 'mia', { parts: ['ArmL'], tol: 0.3 }); kids13(W(13, 'clang') + 0.1); miaStrike(tt, 1); SET.fx23.sparks(coverC(MC).add(v3(0, 0.05, 0)), 0.1 + 0.3 * (t - W(30, 'then')), 0); return { flash: 1 }; }, subs: [
    sp('pike', 0, (A, t) => mv(tn(2.4, 1.7, 49.6), tn(-0.1, 1.3, 45.2), tn(2.05, 1.5, 48.95), tn(0, 0.95, 45.35), ST(30), W(30, 'your'))(t), { drift: DD, wide: 20, fov: 70 }),
    sp('sparks', 'your', (A, t) => mv(tn(3.7, 1.05, 87.3), tn(0, 0.95, 87.0), tn(3.4, 1.0, 87.2), tn(0, 0.9, 87.1), W(30, 'your'), W(30, 'then'))(t), { drift: DD, wide: 30 }),
    sp('clang', 'then', (A, t) => mv(tn(-2.8, 1.45, 52.0), tn(0, 1.2, 57.0), tn(-2.5, 1.4, 52.5), tn(0, 1.15, 57.0), W(30, 'then'), ST(31))(t), { drift: DD, wide: 30 }),
  ] };
  // L31 "The worm lunges. I don't run. I yank up the net and grab that claw.": the worm curls down at Daniel (WORM.lunge 0.6 s from
  // 'worm', mouth wide; crash-in); 'i': Daniel runs TOWARD the parrot (eased 0.5 s, z 103.5 -> 103.3), lifts the net's south edge with
  // both fists (liftNet23 at z 102.45; net23 lift 0 -> 0.6 eased 0.4 s from 'yank') and GRABS the open claw on 'grab' (reachOpen at
  // his fists; HAND-OVER of Daniel: world -> the parrot's foot on 'grab' via hangClaw23 in line 32).
  // ---- THE GRAB + THE FLIGHT (31-32; docs/shotlist.md OPEN 1 fixed): ONE contact chain, nothing jumps at the cut.
  //   Measured (act3 probe p3): the parrot's leg reaches only ~3 m out from its root, and with Daniel's arms straight up its chest
  //   meets his head. So: when he yanks the net edge up, the parrot SURGES 3.4 m forward under the lifted edge (eased 0.7 s), rising
  //   upright (pitch 0.92 -> 0.42, neck up), the net draped over its back (net23 drape, the reaching leg skipped); Daniel reaches both
  //   fists forward-up (arm 2.2 rad, SET.mix22 0.35 s from 'grab' - 0.3); the foot is IK-solved every frame so its hang point sits ON
  //   his fists ('grab' - 0.45 .. - 0.1), the toes close round them from 'grab' (0.3 s). Clearances at the grab: chest vs his head
  //   0.41 m, err 0. Line 32 starts from exactly that state: the fists point rises, the root eases from the surge spot up over the
  //   fists (0.9 s), the arms swing up into the hang (0.5 s), the foot stays solved ON the fists; the net sinks off the rising body to
  //   the cobbles (drape pad lowered with the rise + 5 m over 0.6 s).
  //   The worm (31): lunges at the spot he ran FROM (he runs toward the parrot: it bites behind him), then from 'yank' coils back down
  //   to the READY pose in the hole (0.8 s): the pose line 32 starts from (mouth 1.1 m under his soles, leaning at him).
  const A_GRAB = 2.2, DZ = 3.8, DGRAB = gp(0.0, 102.72), SOLE0 = v3(0, -0.3, 1).normalize(), SOLE1 = v3(0, -1, 0.25).normalize(), SOLEG = v3(0, -0.8, 0.6).normalize();
  const REACHUP = () => tn(0.3, 2.3, 100.8);
  // Daniel holding the claw: arms at angle a (2.2 forward-up .. PI - 0.05 straight up), hands mid ON X; o.ground: the soles never under
  // the cobbles; o.swing / o.kick 0..1 (the hang)
  const danHold = (t, X, a, o = {}) => { const face = o.face || 'brave', ch = E.S('dan', v3(0, 0, 0), NORTH, { t, face, calm: true }); ch.setFace(face);
    SET.aim('dan', 'ArmL', a, 0, -0.15); SET.aim('dan', 'ArmR', a, 0, 0.15);
    const k = o.kick ?? 0, f = t * 2 * PI * 1.7; if (k > 0) { SET.aim('dan', 'LegL', 0.1 * k + 0.25 * k * Math.sin(f), 0, -0.04); SET.aim('dan', 'LegR', 0.1 * k + 0.25 * k * Math.sin(f + PI), 0, 0.04); }
    const sw = (o.swing ?? 0) * 0.08 * Math.sin(t * 2 * PI * 0.9 + 1.3); ch.g.quaternion.setFromEuler(new THREE.Euler(sw, NORTH, 0.04 * sw, 'YXZ')); ch.g.updateMatrixWorld(true);
    const H = SET.hand('dan', 'ArmL').add(SET.hand('dan', 'ArmR')).multiplyScalar(0.5); ch.g.position.add(X.clone().sub(H)); ch.g.updateMatrixWorld(true);
    if (o.ground !== false) { const g = gyW(ch.g.position.x, ch.g.position.z), fy = SET.footY('dan'); if (fy < g) { ch.g.position.y += g - fy; ch.g.updateMatrixWorld(true); } }
    SET.hands('dan', 'fist', 'fist'); SET.qaState22('dan', o.air ? 'air' : 'feet'); return ch; };
  let XG = null;
  const gripX = () => { if (XG) return XG; E.S('dan', DGRAB.clone(), NORTH, { t: 0, face: 'brave', calm: true }); SET.aim('dan', 'ArmL', A_GRAB, 0, -0.15); SET.aim('dan', 'ArmR', A_GRAB, 0, 0.15);
    CH.dan.g.updateMatrixWorld(true); SET.groundFeet('dan', gyW); XG = SET.hand('dan', 'ArmL').add(SET.hand('dan', 'ArmR')).multiplyScalar(0.5).add(v3(0, 0.003, 0)); return XG; };
  const handsMid = () => SET.hand('dan', 'ArmL').add(SET.hand('dan', 'ArmR')).multiplyScalar(0.5);
  // the claw ON X: the foot target moved until its hang point is on X (5 passes)
  const clawOn = (pose, X, sole, grip) => { let T = X.clone().addScaledVector(sole, -0.62); const op = grip ? 1 - grip.close : 1;
    for (let it = 0; it < 5; it++) { pose.legs = { ...(pose.legs || {}), R: { at: T, open: op, curl: 0, sole } }; PAR.pose(pose); const hp = PAR.hangPoint('R'); T = T.clone().add(X.clone().sub(hp)); }
    pose.legs.R = { at: T, open: op, curl: 0, sole, grip }; PAR.pose(pose); return +X.distanceTo(PAR.hangPoint('R')).toFixed(3); };
  // the box the toes close round: the two FISTS only (centred on the hand ends, his torso axes, 0.11 m round them): a box from the
  // shoulders (heldBox of the arms) put the toes on his shoulders / head when the arms point forward-up
  const handsBox = () => { const T = SET.partBox('dan', 'Torso'), hl = SET.hand('dan', 'ArmL'), hr = SET.hand('dan', 'ArmR'), c = hl.clone().add(hr).multiplyScalar(0.5);
    return { c, ax: T.ax.map(a => a.clone()), h: [0, 1, 2].map(i => Math.abs(hl.clone().sub(hr).dot(T.ax[i])) / 2 + 0.11) }; };
  const avoidBoxes = () => [PAR.heldBox('dan', ['Head']), SET.partBox('dan', 'Torso'), SET.partBox('dan', 'LegL'), SET.partBox('dan', 'LegR')];
  const surgeK = t => ramp(t, W(31, 'yank') - 0.1, 0.7);
  const surgeBody = (t, ks) => { const q = calm(PAR.reachOpen(t, { p: NETC().add(v3(0, 0, DZ * ks)), ry: SOUTH, side: 'R', target: REACHUP(), sole: SOLE0 }), t);
    q.pitch = lerp(0.92, 0.42, ks); q.neck = [lerp(0, -0.45, ks), q.neck[1]]; return q; };
  const netDrape = (o = {}) => SET.net23({ c: NETC(), drape: { target: PAR.root, skip: [PAR.N.LegR && PAR.N.LegR.leg], pad: o.pad ?? 0.2 }, lift: o.lift ?? 0 });
  const LUNGE_T = () => tn(0, gyW(0, T0.z + 103.5) - T0.y + 1.2, 103.5);
  const wormReady = (feet, p) => { const hole = HOLE(); return { base: hole, rise: Math.max(-0.35, Math.min(1, (feet - 1.1 - hole.y) / 12.9)), lean: v3(p.x - hole.x, 0, p.z - hole.z), aim: LUNGE_T(), bend: 0, reach: 0, mouth: 1, sway: 0 }; };
  // (hunt3: WORM.lunge keeps rise 1 and the bend clamp (RMIN 3 m) cancels most of the curl: the head only nodded 12.9 m up, no lunge
  //  read. Now the whole body is thrown forward OVER him in 0.5 s (rise 1 -> 0.75, lean -1.2 -> -3.6 m toward the parrot, head aimed
  //  down at him, mouth wide): an arch looming over his head; measured worm vs his head >= 0.27 m)
  const lunge31 = t => { const u = sm(W(31, 'worm') - 0.05, W(31, 'worm') + 0.5, t);
    return { base: HOLE(), rise: lerp(1, 0.75, u), lean: v3(0, 0, lerp(-1.2, -3.6, u)), aim: tn(0, 1.0, 103.0), bend: u, reach: 1.5 * u, mouth: 1, sway: 0 }; };
  const worm31 = t => { if (!WORM) return; const L = lunge31(t);
    // (qagate2: after the lunge it DUCKS BACK down the hole (rise -0.35, hidden), accelerating (ease-in): mixed to the hole-level ready
    //  pose it ended as a crown of lip lobes standing in the hole for ~0.7 s, read as a cupcake on the street)
    const kl = clamp((t - (W(31, 'yank') - 0.1)) / 0.8, 0, 1), kr = kl * kl; WORM.pose(kr > 0 ? WORM.mix(L, { ...wormReady(gyW(DGRAB.x, DGRAB.z), CH.dan.g.position), rise: -0.35 }, kr) : L); };
  LN[31] = { ...SUN, stage: (t, tag) => { SET.cover23(L23.named.dan, 1, v3(1, 0, 0)); SET.netAnchors23(0); SET.pocketShoe23(true);
    const X = gripX(), tg = W(31, 'grab'), kl = ramp(t, W(31, 'yank') - 0.05, 0.4), ks = surgeK(t);
    // the run (eased 0.5 s from 'i') blends into the net lift (SET.mix22 0.3 s from 'yank' - 0.3), then into the grip on the claw
    const run = () => { const u = ramp(t, W(31, 'i') + 0.1, 0.5); walkTo('dan', DANH(), DGRAB, u, t, { face: 'brave', speed: 7, amp: 0.5 }); };   // (two quick steps: amp 0.95 strode a foot 0.6 m past DGRAB onto the net's edge rope, qa22 sink)
    const lift = () => { const A = tn(-0.5, 0.8 + 0.4 * kl, 102.25), B2 = tn(0.5, 0.8 + 0.4 * kl, 102.25);   // (the net's south edge rope: z 102.2; at 101.7 his stance foot stood on the rope, qa22 sink)
    SET.liftNet23('dan', A, B2, t, { dir: v3(0, 0, -1), gy: gyW }); };
    const hold = () => danHold(t, X, A_GRAB);
    const wl = ramp(t, W(31, 'yank') - 0.3, 0.3), wu = ramp(t, tg - 0.3, 0.35);
    if (wu > 0) { if (wu >= 1) hold(); else SET.mix22(['dan'], wu, lift, hold); }
    else if (wl <= 0) run(); else if (wl >= 1) lift(); else { SET.mix22(['dan'], wl, run, lift); CH.dan.g.updateMatrixWorld(true); SET.groundFeet('dan', gyF); }   // (the blended root sank 0.23 m: qa22)
    CH.dan.g.updateMatrixWorld(true); const H = handsMid();
    // the claw: held up clear, carried forward with the surge to above his fists, eased (0.35 s) down ONTO them, the toes close from 'grab'
    const kd = ramp(t, tg - 0.45, 0.35), cl = ramp(t, tg, 0.3), body = surgeBody(t, ks);
    const above = REACHUP().addScaledVector(SOLE0, 0.62).lerp(X.clone().add(v3(0, 1.0, -0.4)), ks), Xc = above.lerp(H, kd);
    const err = clawOn(body, Xc, SOLE0.clone().lerp(SOLEG, kd).normalize(), cl > 0 ? { box: handsBox(), close: cl, avoid: avoidBoxes() } : null);
    if (cl > 0) PAR.root.userData.qaHeldBy = 'dan';
    netDrape({ lift: 0.6 * kl - 0.1 * wu });
    worm31(t);
    return {}; }, subs: [
    sp('lunge', 0, (A, t) => mv(tn(8.4, 2.0, 112.6), tn(-0.4, 6.0, 101.0), tn(7.8, 2.0, 112.0), tn(-0.4, 4.0, 102.0), ST(31), W(31, 'i'))(t), { drift: DS, wide: 50, beats: [crash([31, 'worm'], 0.62)] }),
    // from the east, wide enough for the whole upright parrot over him: the run, the net edge going up, the surge, fists up, the claw closing
    sp('grab', 'i', (A, t) => mv(tn(6.8, 1.8, 108.4), tn(0, 2.6, 102.0), tn(6.2, 1.9, 107.4), tn(0, 3.0, 101.8), W(31, 'i'), ST(32))(t), { drift: DD, wide: 25, beats: [crash([31, 'grab'], 0.8)] }),
  ] };
  // L32 "WHOOSH. We fly up. The worm bites the air under my sneakers.": the flight from the grab state (see above); 'the': close under
  // his sneakers: the worm's mouth SNAPS shut on air (WORM.snap at 'bites' + 0.15), then it sinks.
  const T32 = () => W(32, 'whoosh') - 0.1;
  const rise32 = t => { const u = sm(T32(), T32() + 2.6, t); return 9.0 * u * u * (1.6 - 0.6 * u); };
  const handsAt32 = t => { const u = sm(T32(), T32() + 2.6, t); return gripX().clone().add(v3(0.3 * u, rise32(t), 1.4 * u)); };
  LN[32] = { ...SUN, stage: (t, tag) => { SET.cover23(L23.named.dan, 1, v3(1, 0, 0)); SET.netAnchors23(0); SET.pocketShoe23(true);
    const t0 = T32(), X = handsAt32(t), w = ramp(t, t0, 0.9), wa = ramp(t, t0 + 0.1, 0.5), ew = ramp(t, t0 + 0.2, 0.5);
    danHold(t, X, lerp(A_GRAB, PI - 0.05, wa), { swing: ew, kick: 0.6 * ew, air: rise32(t) > 0.02, face: t > W(32, 'bites') ? 'fright' : 'brave' });
    const H = handsMid(), fc = PAR.flapCycle(t, 1.6, 1);
    // the burst body (wings out, beating), its root over the fists; mixed from the surge body (identical at the cut)
    const B = { p: H.clone().add(v3(0, 0.15, -1.15)), ry: SOUTH + 0.1, bodyY: 2.2, pitch: 0.75, roll: 0, wings: { L: 1, R: 1 }, flap: fc.flap, flex: fc.flex, sweep: 0.1, neck: [-0.1, 0], head: [0.3, 0, 0], beak: 0.4, tail: { pitch: 1.05, fan: 0.9 },
      legs: { L: { pitch: 0.4, bend: 0.8, curl: 0.5 } } };
    const body = PAR.mix(surgeBody(t, 1), B, w); delete body.wing;
    const err = clawOn(body, H, SOLEG.clone().lerp(SOLE1, w).normalize(), { box: handsBox(), close: 1, avoid: avoidBoxes() }); PAR.root.userData.qaHeldBy = 'dan';
    // the net sinks off the rising body to the cobbles
    // (hunt3: then far down (-40 from t0 + 0.55): the drape lifts the net over any parrot vertex in its footprint, and the climbing wingtips
    //  kept a 3 m ridge of net standing in the empty street after the parrot had gone (from ~103.6 s on). Now it settles flat by t0 + 1.0)
    netDrape({ pad: 0.2 - rise32(t) - 5 * sm(t0 + 0.15, t0 + 0.75, t) - 40 * sm(t0 + 0.55, t0 + 1.0, t), lift: 0.5 * (1 - ramp(t, t0, 0.6)) });
    const feet = SET.footY('dan'), hole = HOLE();
    if (WORM) { const tS = W(32, 'air'), ts = tS + 0.35,   // (hunt3: shut ON 'air' (was 'bites' + 0.15: closed before 'bites' was heard, the open fangs on screen ~0.15 s)
      R = wormReady(feet - 0.5 * ramp(t, t0 + 0.3, 0.8), CH.dan.g.position);   // (hunt3: +0.5 m of air under his soles, eased in after the cut: with the snap on 'air' the closing teeth reached 6.7 cm into his dangling legs, qa22 104.67)
      // (qagate2: hidden down the hole until 'The', then it BURSTS up (ease-out, 0.5 s) to just under his soles and snaps on 'air': the
      //  stub that followed his feet up from the hole read as a cupcake through the whole 'whoosh' shot)
      const tB = W(32, 'the') - 0.05, lb = clamp((t - tB) / 0.4, 0, 1), ub = 1 - Math.pow(1 - lb, 3), rB = lerp(-0.35, R.rise, ub);
      const base = { ...R, rise: t < ts ? rB : lerp(rB, -0.35, sm(ts, ts + 1.4, t)) };
      // (fix23: the burst comes up SHUT (the snout + clenched fangs lead: the open ring of fangs at the hole read as a cake with candles),
      //  the maw opens over the last of the burst (tB + 0.15 .. + 0.35, by 'bites') and snaps on 'air'; a dirt puff at the hole)
      WORM.pose({ ...base, mouth: WORM.snap(t, tS).mouth * sm(tB + 0.15, tB + 0.35, t) }); holePuff(t, tB + 0.02); } return {}; }, subs: [
    sp('whoosh', 0, (A, t) => mv(tn(5.4, 1.6, 113.0), tn(0, 4.0, 103.0), tn(5.8, 1.8, 113.6), tn(0, 7.0, 103.6), ST(32), W(32, 'the'))(t), { drift: DS, wide: 50 }),
    // (hunt3: the old lens sat 1 m up looking at the worm's flank: the mouth (7 m up) and the snap never showed. Now a crane that rides up
    //  with his sneakers (hunt3: aimed 0.8 m over the soles from 7 m out: him whole, head never cut, + the mouth under him; eased cap at 10.5 m), a little above the rim from the side: the open fangs under his
    //  sneakers, then shut on 'air')
    sp('bites', 'the', (A, t) => { CH.dan.g.updateMatrixWorld(true); const a = SET.footY('dan') + 0.8 - T0.y, cap = 10.5, k = cap - 0.8, y = a < k ? a : k + 0.8 * (1 - Math.exp(-(a - k) / 0.8));
      const L = tn(0.15, y, 104.0); return { P: L.clone().add(v3(7.0, 0.0, 2.1)), L }; }, { drift: DD, wide: 30, beats: [crash([32, 'bites'], 0.7)] }),
  ] };
  // L33 "Up in the nest: Mia! Zoe! Mr. Pike! All alive. It's a bird. It couldn't get us down.": the nest on the tower: high over the
  // rim, then Mia jumps up (jumpUp23 from 'mia'), Zoe beside her; 'mr': Mr. Pike (flat cap) + two townsfolk on the blanket blocks
  // among the loaves, all alive; "it's": the wide with the parrot at the back of the nest, Daniel among them.
  const NF = L23.nest.floor, nfy = () => tn(0, NF, 0).y;
  // every foot fully ON one surface (a height map of the nest's visible surfaces: blankets stand 0.31 m, loaves 0.48: half on a blanket
  // edge = qa22 float/sink as the idle weight shifts): Pike + v3 on blankets, the rest on the straw; v3 + k1 clear of the perch body
  const NEST = [['mia', 0.0, -41.8, PI + 0.3], ['zoe', 1.6, -42.0, PI + 0.6], ['pike', -2.6, -42.8, PI + 0.4], ['v3', -2.6, -40.1, PI + 0.9], ['k1', 0.9, -42.7, PI], ['dan', -1.2, -38.5, 0.2]];
  // a mesh qa22 counts as a surface (web/qa22probe.js skip(): no back-side / see-through / additive / fog-like / qaNoSurf meshes)
  const surfOK = m => { const mt = [].concat(m.material)[0]; if (!mt || !m.isMesh || m.isSkinnedMesh) return false; if (mt.side === THREE.BackSide) return false; if (mt.transparent && (mt.opacity < 0.6 || mt.depthWrite === false)) return false;
    if (mt.blending === THREE.AdditiveBlending) return false; if (/fog|puff|glow|beam|mist|smoke|shadowblob|halo|ray/i.test(m.name)) return false; return !m.userData.qaNoSurf; };
  const nest33 = (t) => { SET.nestInside23(1); SET.net23({ visible: false }); SET.netAnchors23(0); const gN = (x, z) => { rcG.set(v3(x, nfy() + 0.75, z), v3(0, -1, 0)); rcG.far = 1.5; const h = rcG.intersectObject(T23.nest, true).find(q => { for (let n = q.object; n; n = n.parent) if (!n.visible) return false; return surfOK(q.object); }); rcG.far = Infinity; return h ? h.point.y : nfy(); };   // the first VISIBLE nest surface under the feet (lining / blankets / straw: what qa22 sees)
    for (const [id, x, z, ry] of NEST) { if (!CH[id]) continue; const p = tn(x, NF, z); if (id === 'mia') SET.jumpUp23('mia', p, ry, t, W(33, 'mia') - 0.05, { gy: gN }); else st(id, p, ry, t, id === 'k1' ? 'gasp' : 'happy', { gy: gN }); }
    SET.miaShoe23(1); SET.pocketShoe23(true); PAR.pose(PAR.perch({ p: tn(0.4, NF, -45.4), ry: PI + 0.3, t, pitch: 0.45, floorY: NF, tail: { pitch: 0.5, fan: 0.3 } })); };
  LN[33] = { ...DUSK, stage: (t) => { nest33(t); return {}; }, subs: [
    // (hunt3: Mia + Zoe were ~5 % of the frame width from the rim lens: unreadable on a phone. Now a push from the rim onto the two of
    //  them, landing by 'zoe' (faces ~12 % of the width, Mia's jump whole))
    sp('nest', 0, (A, t) => mv(tn(1.9, NF + 2.6, -37.4), tn(0.6, NF + 1.0, -41.8), tn(1.35, NF + 1.8, -39.3), tn(0.8, NF + 1.05, -41.9), ST(33), W(33, 'zoe'))(t), { drift: DF, wide: 30 }),
    sp('pike', 'mr', (A, t) => mv(tn(-0.2, NF + 2.5, -38.6), tn(-1.40, NF + 1.2, -42.70), tn(-0.3, NF + 2.3, -39.0), tn(-1.17, NF + 1.2, -42.67), W(33, 'mr'), W(33, "it's"))(t), { drift: DD, wide: 30 }),   // (fix23: the look turned 4-8 deg right (solved on the head boxes): Mia's face was half out of the right edge; now Pike's face x 0.16-0.26, Mia's 0.82 (right edge <= 0.9), the kid behind her (k1) wholly out right, Zoe out)
    sp('bird', "it's", (A, t) => mv(tn(6.0, NF + 5.4, -31.6), tn(0, NF + 2.6, -43.0), tn(6.8, NF + 6.4, -30.4), tn(0, NF + 2.8, -43.0), W(33, "it's"), ST(34))(t), { drift: DF, wide: 40 }),
  ] };
  // L34 "Then I saw it again. The first night: Mr. Pike's next step, over an open drain.": THE SECOND LOOK: shot 0 replayed from
  // OVERHEAD (the steeple's view, desaturated a little): Pike walking; the cover slides open ONE STEP AHEAD (0 -> 1 over 0.8 s); the
  // worm's mouth rising in the hole; the parrot calls, Pike stops; 'next': the push to the drain: the talons lift him, the worm snaps on
  // air, the cover clanks down.
  const R34 = () => ({ tS: W(34, 'next') - 0.1 });
  LN[34] = { ...DUSK, stage: (t, tag) => { const { tS } = R34(); const tO = ST(34) + 0.2, tG = tS + 0.15;
    // Pike walks (1.25 m/s) down to 1.0 m short of PIKE (z 44.2: the cover opens FULLY here, hole r 1.1 from z 44.7: one step short of
    // the hole, never over it; the worm (r 0.95) rises 0.35 m clear of his front foot: qa22) and stops (stride frozen, 0.6 s, act1's pikeD)
    const tStop = tS - 0.7, d = tt => { const u = clamp((tt - tStop) / 0.6); return 1.25 * (Math.min(tt, tStop) - ST(34)) + 1.25 * 0.6 * (u - u * u * u + u * u * u * u / 2); };
    const pP = tt => gp(PIKE.x - T0.x, PIKE.z - T0.z - 1.0 - d(tS + 5) + d(tt)), wk = tt => ramp(tt, tStop, 0.6);
    const stand = () => { SET.pikeTurn23('pike', pP(t), SOUTH, wk(t), t, { gy: gyF, dist: d(t), case: false }); };
    // (qagate2: the re-synced pikeGrab lifts at tG + 0.55 (was tG + 0.2): the worm / cover beats below key to tL = the lift, the same
    //  offsets as before; on the old timing the surging worm went up to 30 cm into his legs, 114.60-114.77)
    const tL = tG + 0.55;
    const open = t < tL + 0.4 ? ramp(t, tO, 0.8) : 1 - ramp(t, tL + 0.7, 0.25); SET.cover23(PK, open, v3(1, 0, 0));
    // the parrot: in from up the street (14 m out, 6 m up; <= ~10 m/s: qa22 snap), the hover over him, the drop, the lift (act1 pikeGrab)
    const t1 = Math.max(ST(34), tS - 2.2);
    const g = pikeGrab(t, tG, { stand, fromRel: v3(0.4, 6.0, -13.0), arc: 0.6, hover: 0.45, u: (tt, tA) => clamp((tt - t1) / (tA - t1)), lift: 7.5, dz: -6, liftDur: 1.5 });
    if (g.w <= 0) SET.qaState22('pike', 'feet'); carry('pike', 'ArmR', 'briefcase');
    // the worm: its mouth rises in the hole under his raised foot, snaps on air under his soles as he goes up, sinks
    // (qa22: the open mouth's petals flare past the hole rim: while he stands it stays low and half open (rise <= -0.15, mouth 0.6);
    //  it surges up wide as he is lifted away (from tG + 0.2) and snaps shut on air at tG + 0.75, then sinks)
    if (WORM) { const hole = coverC(PK), a = sm(tO + 0.4, tG, t), b = sm(tL, tL + 0.35, t), dn = sm(tL + 0.7, tL + 1.3, t);
      WORM.pose({ base: hole, rise: lerp(lerp(-0.35, -0.15, a), 0.02, b) * (1 - dn) + -0.35 * dn, mouth: (0.6 * a + 0.4 * b) * (1 - sm(tL + 0.3, tL + 0.55, t)), lean: v3(0, 0, 0) }); }
    return { flash: 0.5 }; }, subs: [
    sp('over', 0, (A, t) => mv(tn(6.5, 9.5, 52.0), tn(0.3, 1.0, 44.4), tn(6.0, 9.0, 51.2), tn(0.3, 1.2, 44.4), ST(34), W(34, 'next'))(t), { drift: DF, wide: 30, fov: 62 }),
    sp('next', 'next', (A, t) => mv(tn(1.6, 16.0, 61.0), tn(0.3, 2.0, 43.4), tn(1.4, 15.0, 60.0), tn(0.3, 4.0, 42.0), W(34, 'next'), ST(35))(t), { drift: DD, wide: 30, fov: 70 }),
  ] };
  // L35 "Now the drains are bolted, and the baker saves the Parrot the best bread.": DAYLIGHT; low on a cover with the iron bars bolted
  // over it (bars23); 'and': the parrot standing on the cobbles in front of the bakery, leaning down (PAR.bread depth 2), the baker
  // side-on holding up the biggest loaf to it (holdUp23; the beak stops above the loaf, measured parClear23 >= 0), Mr. Pike beside her.
  const bread35 = t => { SET.bars23(1); SET.net23({ visible: false }); SET.netAnchors23(0);
    const pp = gp(-1.5, 65.0); PAR.pose(PAR.bread(t, { p: pp, ry: -PI / 2, t0: W(35, 'and'), t1: 99, depth: 0.9 })); PAR.root.updateMatrixWorld(true);
    const bk = PAR.beakTip(); const bp = gp(bk.x - T0.x + 2.6, bk.z - T0.z + 0.2); SET.holdUp23('baker', bp, PI / 2 + 0.25, t, { gy: gyW, armUp: 2.1, armIn: 0.1 });   // (qagate1: arms up-forward: at 2.55 the loaf sat ON her head like a hat, over her toque)
    st('pike', gp(4.3, 62.7), PI / 2 + 0.5, t, 'happy'); chk('bread', 'clear', SET.parClear23('baker')); };
  LN[35] = { ...DAY, stage: (t, tag) => { bread35(t); return {}; }, subs: [
    sp('bars', 0, (A, t) => mv(tn(1.6, 0.9, 54.4), tn(0, 0.1, 51.8), tn(1.4, 1.2, 54.8), tn(0, 0.3, 51.4), ST(35), W(35, 'and'))(t), { drift: DD, wide: 20 }),
    // (hunt3: the baker faces WEST (to the parrot): the old lens from the east showed her back, the loaf a blob. Now low from the south-west,
    //  between the bird and her: her smiling face, the loaf held up under the bowing beak, Pike beside her; all whole in frame)
    sp('bread', 'and', (A, t) => mv(tn(0.9, 1.0, 68.4), tn(3.4, 2.2, 64.6), tn(1.2, 1.05, 67.9), tn(3.4, 2.3, 64.6), W(35, 'and'), ST(36))(t), { drift: DS, wide: 40 }),
  ] };
  // L36 "Now, in this town, when the Parrot calls your name, you turn around and wave.": DUSK; behind Daniel + Mia walking home down
  // the street; 'when': the painted TOWN SIGN (townSign23) 1.2 s, readable; 'you': the kids turn round (turn23, 0.6 s) and wave up at
  // the steeple (wave23), faces to the lens; 'wave': the reverse low behind them up the street: the two waving, the parrot on the
  // steeple calling (beak open), held 1.7 s past the last word.
  const kids36Z = t => 46 + 1.2 * (t - ST(36));
  // (Mia's bunny arm held forward-out through the turn: hanging straight the bunny touched her thigh at the turn's start, qa22)
  // (both wave with the LEFT arm: Daniel's outer arm, Mia's bunny arm: his right arm swung through her bunny, qa22; 2.0 m apart (hunt3:
  //  at 1.7 m her bunny still went 11.8 cm into his right arm for 2 frames in the turn -> wave mix, qa22 121.97))
  const kids36 = (t) => { const tT = W(36, 'you') - 0.1, z = Math.min(kids36Z(t), kids36Z(tT));
    if (t < tT) { walkTo('dan', gp(-1.0, 46), gp(-1.0, 56), (z - 46) / 10, t, { face: 'happy', speed: 7 }); walkTo('mia', gp(1.0, 46.2), gp(1.0, 56.2), (z - 46) / 10, t + 0.3, { face: 'happy', speed: 7 }); }
    else { const k = ramp(t, tT, 0.6); for (const [id, x] of [['dan', -1.0], ['mia', 1.0]]) { const wo = { gy: gyW, arm: 'ArmL' }; const p = gp(x, z + (id === 'mia' ? 0.2 : 0)); if (k < 1) SET.mix22([id], k, () => { SET.turn23(id, p, SOUTH, NORTH, t, tT, { gy: gyW, dur: 0.6, face1: 'happy' }); if (id === 'mia') SET.aim('mia', 'ArmL', 0.3, 0, -0.22); }, () => SET.wave23(id, p, NORTH, t + (id === 'mia' ? 0.3 : 0), wo)); else SET.wave23(id, p, NORTH, t + (id === 'mia' ? 0.3 : 0), wo); } }
    SET.miaShoe23(2); SET.carry23('mia', 'ArmL', 'bunny'); return z; };
  LN[36] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'sign') { SET.townSign23(1); return {}; }
    kids36(t); PAR.pose(PAR.call(t, W(36, 'calls') - 0.1, 1.4, { base: perch(t, { look: [0.35, 0] }) })); return {}; }, subs: [
    sp('walk', 0, (A, t) => { const z = kids36Z(t); return mv(tn(0.6, 2.2, z - 4.6), tn(0, 1.4, z + 4), tn(0.4, 2.1, z - 4.2), tn(0, 1.4, z + 4), ST(36), W(36, 'when'))(t); }, { drift: DS, wide: 25 }),
    sp('sign', 'when', (A, t) => { const g = T23.townSign, c = g ? g.localToWorld(v3(0, 2.9, 0)) : tn(-11, 7.4, -15.6), n = g ? v3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)) : v3(0.5, 0, 0.85); const Lc = c.clone().add(v3(0, -0.6, 0)); return mv(c.clone().addScaledVector(n, 8.4).add(v3(0, -0.2, 0)), Lc, c.clone().addScaledVector(n, 7.6).add(v3(0, -0.2, 0)), Lc, W(36, 'when'), W(36, 'you'))(t); }, { drift: DD, wide: 30, fov: 60 }),
    // (hunt3: 3.3 m instead of 4.4 m: the two faces turning to the lens were ~8 % of the width; now ~15 %)
    sp('turn', 'you', (A, t) => { const z = kids36Z(W(36, 'you') - 0.1); return mv(tn(-0.2, 1.9, z - 3.9), tn(-0.45, 1.4, z), tn(-0.2, 2.0, z - 3.6), tn(-0.45, 1.5, z), W(36, 'you'), W(36, 'wave'))(t); }, { drift: DD, wide: 25 }),   // (hunt3: 2.0 m apart now: wider, both heads inside the frame)
    sp('wave', 'wave', (A, t) => { const z = kids36Z(W(36, 'you') - 0.1); return mv(tn(0.0, 1.6, z + 7.0), tn(0, 12.0, -20), tn(-0.1, 1.5, z + 7.8), tn(0, 15.0, -30), W(36, 'wave'), EN(36) + 1.7)(t); }, { drift: DF, wide: 90, fov: 60 }),   // (qagate2: centred (x was 0.8 / 0.7): Daniel was half out of the left edge, his waving arm cut)
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl23.js)
  const LINES = [25, 36], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.lmax; o.P = o.P || [0, 0, 0]; o.L = o.L || [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag && q.lens);
      if (!spec) spec = ln.subs.find(q => q.lens);
      // the segment object the engine reads: a cont entry runs on the previous line's segment (E.CUR.seg.s)
      const SB = (E.CUR.seg && E.CUR.seg.s) || sub[i].find(q => q.tag === spec.tag);
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      const dry = !window.READY;
      satRestore(); SET.worldReset23 && SET.worldReset23(); hideAll(); PAR.reset(); if (WORM) WORM.reset(); PAR.root.userData.qaHeldBy = null;
      if (i >= 33) { SET.net23({ visible: false }); SET.netAnchors23(0); }
      if (i >= 35 && SET.banner23) SET.banner23(1);
      SET.wallnet23({ visible: false });
      let A = {};
      if (!dry) A = ln.stage(t, spec.tag) || {};
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = tn(0, 2, 60); L = tn(0, 2, 50); }
      if (lk.look !== 'froom') { const g1 = gyW(P.x, P.z); if (P.y < g1 + 0.3) P.y = g1 + 0.3; }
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
export default function act3(E) { return build(E); }