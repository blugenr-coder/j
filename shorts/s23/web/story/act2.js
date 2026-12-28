// s23 "Never Look Back" - ACT 2 (lines 12-24 = docs/shotlist.md S22-S44): walking home + Mom's voice from behind, Mia spins, CLANG,
// the shoe, the carry to the nest, Grandpa's net + "we need bait", "Me.", sunset on Bakery Street, the count (bakery / mailbox / DON'T
// TURN), the shaking legs, "Daniel! Help!", the squeeze + the turn, the dive, the net falls + GOT IT.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [12, 24], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl23.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): world23 + the creatures are built
// idempotently (guards on SET.T23.houses / SET.PAR23.carry, as sl23.js), nothing else is created at build.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json (the PIPER
// PLACEHOLDER now, the user's recording later), never seconds. Lenses are re-solved every frame and written into the sub-shot's
// P / L before cam(), so the engine's beats (crash-ins) and drift ride on top. NO UI: the copied voices are audio only.
import { world23, LAYOUT23 } from './m23/world23.js';
import { creatures23 } from './m23/creature23.js';
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #23 world + creatures (if no other part built them)
  if (!(SET.T23 && SET.T23.houses && SET.T23.root)) { world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    world23(E); }
  const T23 = SET.T23;
  const CR = SET.PAR23 && SET.PAR23.carry && SET.talonGrab23 ? { PAR: SET.PAR23, WORM: SET.WORM23 } : creatures23(E, T23);
  const PAR = CR.PAR, WORM = CR.WORM, L23 = LAYOUT23;
  const tn = SET.tn, T0 = tn(0, 0, 0);
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.log('ACT2', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const f3 = p => p.clone().sub(T0).toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const SOUTH = PI, NORTH = 0;
  // ground (world y) under a world (x, z): the plateau 4.5 m for the square, the ramp, flat Bakery Street
  const gyW = (x, z) => tn(0, SET.gh23(z - T0.z), 0).y;
  const gp = (x, z) => tn(x, SET.gh23(z), z);                                   // a town point ON the ground
  const roofW = fb => (x, z) => { const y = SET.roofY23(x - T0.x, z - T0.z); return y == null ? fb : tn(0, y, 0).y; };
  const rcG = new THREE.Raycaster();
  const floorY = (x, z, from) => { rcG.set(tn(x, from, z), v3(0, -1, 0)); const h = rcG.intersectObjects(T23.floors.filter(f => f.visible !== false), true)[0]; return h ? h.point.y : gyW(tn(x, 0, z).x, tn(x, 0, z).z); };
  const st = (id, p, ry, t, face = 'normal', o = {}) => { if (!CH[id]) return null; E.S(id, p.clone(), ry, { t, face, calm: true, ...o }); CH[id].setFace(face); SET.groundFeet(id, o.gy || gyW); SET.qaState22 && SET.qaState22(id, 'feet'); return CH[id]; };
  const walkTo = (id, A, Bp, u, t, o = {}) => { const ch = E.walk(id, A, Bp, clamp(u), t, { speed: 9, calm: true, face: o.face || 'normal', ...o }); if (o.face) ch.setFace(o.face); SET.groundFeet(id, o.gy || gyW); return ch; };
  const coverC = z => SET.coverC23(z);
  const PERCH = () => SET.MAP.Perch23;
  const perch = (t, o = {}) => PAR.perch({ p: PERCH(), ry: PI, t, tail: { pitch: 0.85, fan: 0.3 }, ...o });
  const torsoC = id => SET.partBox(id, 'Torso').c.clone();
  const SUN = { look: 'fsunset' }, DUSK = { look: 'fdusk' };
  const SAT0 = {}; for (const k of ['fdusk', 'fsunset', 'fday', 'froom']) if (E.LOOKS[k]) SAT0[k] = E.LOOKS[k].sat;
  const satRestore = () => { for (const k in SAT0) E.LOOKS[k].sat = SAT0[k]; };

  // ================================================================================================ CONTACT SEQUENCES (as sl23.js)
  const grabSeq = (id, standFn, approach, t, tG, o = {}) => {
    standFn(); CH[id].g.updateMatrixWorld(true); const C0 = o.C0 ? o.C0.clone() : torsoC(id);
    const w = ramp(t, tG, 0.3);
    const up = (o.lift ?? 7) * sm(tG + 0.2, tG + (o.liftDur ?? 1.6), t), dz = (o.dz ?? -5) * sm(tG + 0.4, tG + (o.liftDur ?? 1.6) + 0.4, t);
    const C = C0.clone().add(v3(0, 0.25 * w + up, dz));
    if (w <= 0) { PAR.pose(approach); PAR.root.userData.qaHeldBy = null; return { C, w, r: null }; }
    let r = null;
    const grabFn = () => { r = SET.talonGrab23(id, C, o.ry ?? SOUTH, t, { face: o.face ?? 0, kick: o.kick ?? 0.6, mood: o.mood || 'fright', arms: o.arms, close: w, tilt: o.tilt }); };
    SET.mix22([id], w, standFn, grabFn);
    if (r && w < 1) PAR.pose(mixP(approach, r.pose, w)); else if (r) PAR.pose(r.pose);
    return { C, w, r };
  };
  const wrapPI = a => a - 2 * PI * Math.round(a / (2 * PI));
  // (and fills the keys only one side has with PAR.pose's own defaults, so nothing jumps when w reaches 1: flex / sweep / flap / roll
  //  default 0; 'wings' defaults to { L: wing, R: wing })
  const mixP = (A, Bp, w) => { if (w <= 0) return A; if (w >= 1) return Bp;
    const A2 = { ...A }, B2 = { ...Bp }; if (typeof A.ry === 'number' && typeof Bp.ry === 'number') B2.ry = A.ry + wrapPI(Bp.ry - A.ry);
    for (const k of ['flex', 'sweep', 'flap', 'roll']) { if (typeof A2[k] === 'number' && B2[k] === undefined) B2[k] = 0; if (typeof B2[k] === 'number' && A2[k] === undefined) A2[k] = 0; }
    if (B2.wings && !A2.wings) A2.wings = { L: A.wing ?? 0, R: A.wing ?? 0 }; if (A2.wings && !B2.wings) B2.wings = { L: Bp.wing ?? 0, R: Bp.wing ?? 0 };
    return PAR.mix(A2, B2, w); };
  const dive = (to, u, o = {}) => PAR.dive({ from: o.from || PERCH(), to, arc: o.arc ?? 2.0 }, clamp(u, 0, 0.999));

  // ================================================================================================ ACT 2 (lines 12-24)
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  // L12 "Then, walking home, Mia heard Mom behind us. "Mia! Cookies!"": Daniel + Mia walking south (from the front, walking backwards;
  // Mia's head twitches on her name: the L5 gag); 'mia#1': over the kids' shoulders, a longer lens down the street: Mom stands AHEAD at
  // the bakery door with the bread bag (framed between the two kids) while the voice comes from behind them: it reads as "it copies".
  const kidsZ = t => Math.min(55.6, 52.3 + 1.0 * (t - ST(12)));   // (from 52.3: the walk starts past cover 51.8's rim torus)
  // the ground under the L12 walk INCLUDING the drain-cover rims (a torus ~1.1 m round each cover, 0.14 m high): the soles step ON
  // the rim instead of through it (gyW is the flat street). Meshes collected once (low pieces within 2.6 m of covers 51.8 / 57.8).
  let RIMS = null; const rcRim = new THREE.Raycaster();
  const gyRim = (x, z) => { if (!RIMS) { RIMS = []; T23.root.updateMatrixWorld(true); const bb = new THREE.Box3(), c = v3();
      T23.root.traverse(n => { if (!n.isMesh) return; bb.setFromObject(n); bb.getCenter(c); const lz = c.z - T0.z, lx = c.x - T0.x;
        if ((Math.abs(lz - 51.8) < 2.6 || Math.abs(lz - 57.8) < 2.6) && Math.abs(lx) < 2.6 && bb.max.y - T0.y < 0.5 && bb.max.y - bb.min.y < 0.5) RIMS.push(n); }); }
    const g = gyW(x, z); rcRim.set(v3(x, g + 0.6, z), v3(0, -1, 0)); rcRim.far = 0.8; const h = rcRim.intersectObjects(RIMS, false)[0]; return h ? Math.max(g, h.point.y) : g; };
  const kidsWalk = t => { const z = kidsZ(t); walkTo('dan', gp(-1.15, 50.6), gp(-1.15, 56.4), (z - 50.6) / 5.8, t, { speed: 6 }); walkTo('mia', gp(1.1, 50.6), gp(1.1, 56.4), (z - 50.6) / 5.8, t + 0.4, { speed: 6 });
    SET.twitch23('mia', null, null, t, [W(12, 'mia'), W(12, 'mia', 1)], { posed: true }); SET.carry23('mia', 'ArmR', 'bunny'); };
  const MOMP = () => { const x = 8.9, z = 67.6, p = gp(x, z); p.y = floorY(x, z, 3.0); return p; };
  const momDoor = t => { const p = MOMP(); st('mom', p, PI / 2 + 0.3, t, 'happy', { gy: () => p.y }); SET.carry23('mom', 'ArmR', 'breadbag'); };
  const momLens = (back, up, z) => { const M = v3(-0.08, 0, z), Mo = MOMP(), d = v3(Mo.x - T0.x - M.x, 0, Mo.z - T0.z - M.z).normalize(); return { P: tn(M.x - d.x * back, up, M.z - d.z * back), L: Mo.clone().add(v3(0, 1.45, 0)) }; };
  LN[12] = { ...DUSK, stage: (t, tag) => { kidsWalk(t); momDoor(t); PAR.pose(perch(t)); return {}; }, subs: [
    sp('walk', 0, (A, t) => { const z = kidsZ(t); return mv(tn(0.25, 1.85, z + 4.4), tn(-0.05, 1.25, z), tn(0.1, 1.78, z + 3.9), tn(-0.05, 1.3, z), ST(12), W(12, 'mia', 1))(t); }, { drift: DS, wide: 25 }),
    sp('mom', 'mia#1', (A, t) => { const z = kidsZ(t), a = momLens(11.4, 3.6, z), b = momLens(10.6, 3.5, z); a.L.y = b.L.y = T0.y + 0.15; return mv(a.P, a.L, b.P, b.L, W(12, 'mia', 1), ST(13))(t); }, { drift: DS, wide: 30, fov: 32, lmax: 30 }),
  ] };
  // L13 "She spun around. I grabbed her hand. CLANG! Talons.": Mia spins round at z 56.4 TO the lens (high north-east, looking down the
  // street: cover 57.8 ajar one step beyond them), Daniel grabs her LEFT hand in his left (grabHand23, eased 0.3 s from 'grabbed'); the
  // parrot sweeps in; 'clang': the talons slam the cover beyond the kids: sparks + CLANG (ajar -> shut 0.25 s), crash-in.
  const MC = L23.named.mia, MIA13 = gp(0.85, 55.6), DAN13 = gp(-1.05, 55.5);
  const kids13 = t => { SET.turn23('mia', MIA13, SOUTH, NORTH, t, W(13, 'she') + 0.05, { face: 'normal', face1: 'fright', gy: gyW, dur: 0.5 });
    SET.turn23('dan', DAN13, SOUTH, SOUTH, t, 0, { face: 'fright', gy: gyW });
    const k = ramp(t, W(13, 'grabbed') - 0.1, 0.3); if (k > 0) { SET.mix22(['dan', 'mia'], k, () => {}, () => SET.grabHand23('dan', 'ArmL', 'mia', 'ArmL')); }
    SET.carry23('mia', 'ArmR', 'bunny'); };
  const miaStrike = (t, u1) => { const tH = W(13, 'clang'), at = coverC(MC); const u = u1 ?? sm(tH - 0.55, tH, t);
    const sr = SET.talonStrike23(at, NORTH, t, u, { avoid: ['mia', 'dan'], face: 'mia' });
    if (u1 === undefined && t < tH - 0.1) { const dv = dive(sr.pose.p.clone(), sm(ST(13) - 1.1, tH - 0.3, t), { arc: 1.0, from: tn(3.5, 9.0, 72.0) }); PAR.pose(mixP(dv, sr.pose, ramp(t, tH - 0.55, 0.45))); }
    if (t > tH) SET.fx23.sparks(at.clone().add(v3(0, 0.05, 0)), t - tH, 0);
    SET.cover23(MC, 0.1 * (1 - ramp(t, tH - 0.05, 0.25))); return sr; };
  LN[13] = { ...DUSK, stage: (t) => { kids13(t); miaStrike(t); momDoor(t); return {}; }, subs: [
    sp('spin', 0, (A, t) => { const X = mid(['dan', 'mia']); return mv(X.clone().add(v3(2.6, 1.3, -5.0)), X.clone().add(v3(0.4, 1.4, 0.5)), X.clone().add(v3(2.4, 1.3, -4.6)), X.clone().add(v3(0.4, 1.4, 0.5)), ST(13), W(13, 'clang'))(t); }, { drift: DD, wide: 25 }),   // (hunt13: back + up: the parrot's face over the kids, the hand grab; it was a headless red blob)
    sp('clang', 'clang', (A, t) => mv(tn(6.0, 1.0, 49.6), tn(-0.6, 4.4, 57.0), tn(5.6, 1.05, 50.1), tn(-0.6, 4.2, 57.0), W(13, 'clang'), ST(14))(t), { drift: DD, wide: 30, beats: [crash([13, 'clang'], 0.8)] }),   // (hunt13: the whole parrot + talons striking beside Mia)
  ] };
  // L14 "It almost took me too. I kept her shoe. Just her shoe.": Mia in the talons (arms up), Daniel hanging from her LEFT SHOE; the
  // lift is SOLVED from his feet (0.3 m -> 0.95 m off the cobbles by the release), so he is lifted off his feet "for a second"; at
  // 'too' + 0.25 the shoe slips off (HAND-OVER on one frame: the shoe is already at his hands: miaShoe23(1) + carry23 'shoe'), he
  // falls straight down from where he was (1/2 g t^2, feet stopped ON the cobbles) and the hang pose is mixed into the landing crouch
  // (SET.mix22, 0.3 s); Mia is then carried up fast. 'i': in front of him: he stands up and lifts the small yellow shoe to his chest.
  const tRel14 = () => W(14, 'too') + 0.25;
  // (hunt13) the shoe SLIPS: he leaves her sole at 3.8 m/s (a jerk down, then g): from rest, on the first frame after the release the
  // freed shoe in his hand still sat in her LegL and his head in the talons (qa22 prop, 1 frame, 48.07); her kick waits 0.1 s for him; the fall runs one frame ahead (the first frame after tR can fall a hair after it)
  const V14 = 3.8;
  const tG14 = () => W(13, 'talons') + 0.1;
  const FEET14 = t => lerp(0.3, 0.95, sm(ST(14) - 0.2, tRel14() - 0.05, t));          // Daniel's sole height while he hangs
  const miaStand14 = t => () => SET.turn23('mia', MIA13, SOUTH, NORTH, t, W(13, 'she') + 0.05, { face1: 'fright', gy: gyW, dur: 0.5 });
  const miaAt14 = (t, up) => { const sr = SET.talonStrike23(coverC(MC), NORTH, t, 1, { avoid: ['mia', 'dan'], face: 'mia' });
    const tR = tRel14(), eo = k => 1 - (1 - k) * (1 - k), dz = -1.4 * sm(tG14() + 0.4, tR, t) - 6.5 * eo(clamp((t - tR) / 1.9));
    miaStand14(t)(); CH.mia.g.updateMatrixWorld(true); const C = torsoC('mia').add(v3(0, 0.25 + up, dz));
    const r = SET.talonGrab23('mia', C, NORTH, t, { face: 0, kick: t < tR ? 0 : 0.6 * ramp(t, tR + 0.1, 0.4), mood: 'fright', arms: 'up', close: 1 }); PAR.pose(r.pose); return r; };
  const hang14 = (t, X) => { SET.hangFrom23('dan', X, t, { arms: 'R', ry: NORTH + 0.2, below: 0.1, face: 'fright' }); /* his RIGHT hand on her LEFT sole: his head hangs west of her legs; the same hand keeps the shoe */ CH.dan.g.updateMatrixWorld(true); };
  const footY = id => { const lo = ['LegL', 'LegR'].map(k => { const Bx = SET.partBox(id, k); return Bx.c.y - Bx.ax.reduce((m, a, i) => m + Math.abs(a.y) * Bx.h[i], 0); }); return Math.min(...lo); };
  // Mia's lift for frame t: before the release the solved lift (his feet at FEET14), after it the solved lift at the release + the climb
  const up14 = (t) => { const tR = tRel14(), tq = Math.min(t, tR);
    miaAt14(tq, 0); hang14(tq, solePt('mia')); const f0 = footY('dan') - gyW(CH.dan.g.position.x, CH.dan.g.position.z);
    return FEET14(tq) - f0 + (t > tR ? 7.5 * (1 - (1 - clamp((t - tR) / 1.7)) ** 2) : 0); };
  // where he lets go: the hang at the release (his root, his soles' height)
  const rel14 = () => { const tR = tRel14(); const u = up14(tR); miaAt14(tR, u); const X = solePt('mia'); hang14(tR, X); return { X, root: CH.dan.g.position.clone(), feet: footY('dan') - gyW(CH.dan.g.position.x, CH.dan.g.position.z) }; };
  const solePt = id => { const Bx = SET.partBox(id, 'LegL'); return Bx.c.clone().addScaledVector(Bx.ax[1], -Bx.h[1] * (Bx.ax[1].y > 0 ? 1 : -1)); };
  // (a pure function of the timing: solved ONCE, before any stage poses a frame (the install calls it first on lines 14-15), cached)
  let LAND14 = null;
  const land14 = () => { if (LAND14) return LAND14; const R = rel14(), tL = tRel14() - 1 / 30 + (Math.sqrt(V14 * V14 + 2 * 9.8 * Math.max(0.01, R.feet)) - V14) / 9.8; const p = R.root.clone(); p.y = gyW(p.x, p.z); return (LAND14 = { R, tL, p }); };
  const SHOEUP = (t, tL) => ramp(t, tL + 0.55, 0.45);
  const danShoe14 = (t, Lp, tL) => { SET.land23('dan', Lp.p, NORTH + 0.2, t, tL, { face: t < tL + 0.4 ? 'fright' : 'sad', gy: gyW });
    const w = SHOEUP(t, tL); if (w > 0) { const T = SET.torsoFrame22('dan'); const X = T.c.clone().addScaledVector(T.F, T.hd + 0.32).addScaledVector(T.U, 0.25 * T.hh).addScaledVector(T.R, 0.05); SET.reachW22('dan', 'ArmR', X, w); CH.dan.g.updateMatrixWorld(true); } };
  LN[14] = { ...DUSK, stage: (t, tag) => {
    const tR = tRel14(), Lp = land14(), tL = Lp.tL;
    const u = up14(t); miaAt14(t, u); SET.cover23(MC, 0);
    if (t < tR) { hang14(t, solePt('mia')); SET.qaAllow22('dan', 'mia', { parts: ['ArmR'], tol: 0.15 }); }
    else {
      const fallFn = () => { const dt = t - tR + 1 / 30, fall = Math.min(Lp.R.feet, V14 * dt + 0.5 * 9.8 * dt * dt); hang14(t, Lp.R.X.clone().add(v3(0, -fall, 0))); };
      const w = ramp(t, tL - 0.06, 0.3);
      if (w <= 0) fallFn(); else if (w >= 1) danShoe14(t, Lp, tL); else SET.mix22(['dan'], w, fallFn, () => danShoe14(t, Lp, tL));
      if (w < 1) SET.qaState22('dan', 'air');
      SET.miaShoe23(1); SET.carry23('dan', 'ArmR', 'shoe'); }
    return {}; }, subs: [
    sp('lift', 0, (A, t) => mv(tn(4.9, 1.1, 61.0), tn(0.1, 3.0, 55.6), tn(4.5, 1.15, 60.5), tn(0.1, 3.4, 55.2), ST(14), W(14, 'i'))(t), { drift: DS, wide: 35 }),
    sp('shoe', 'i', (A, t) => { const Lp = land14(), F = fwdOf(NORTH + 0.2), c = Lp.p.clone().add(v3(0, 1.25, 0)); return mv(c.clone().addScaledVector(F, 2.7).add(v3(1.3, 1.0, 0)), c.clone().add(v3(-0.2, 0.45, 0)), c.clone().addScaledVector(F, 2.5).add(v3(1.2, 0.95, 0)), c.clone().add(v3(-0.2, 0.4, 0)), W(14, 'i'), ST(15))(t); }, { drift: DD, wide: 15 }),   // (hunt13: off to the side of the drain cover in front of him, whose blurred rim filled the bottom)
  ] };
  // L15 "The parrot carried my little sister up into its nest.": Daniel's POV from where he landed: the parrot carrying Mia up the
  // street to the steeple nest, a slow tilt up.
  LN[15] = { ...DUSK, stage: (t) => { const u = clamp((t - (ST(15) - 0.5)) / (EN(15) - ST(15) + 2.5));
    const C = tn(0, lerp(14, 30.5, u), lerp(24, -36, u)); SET.talonGrab23('mia', C, NORTH, t, { face: 0, arms: 'up', kick: 0.6, mood: 'fright' }); SET.miaShoe23(1); return {}; }, subs: [
    // (hunt13) a TRACKING shot from below-side flying with the carry (Mia's hair, overalls, pink shoe in the talons, the parrot over her): the
    // POV from the street made her a 20 px speck under the belly (fov 60), and a long-lens POV saw only the belly + tail from below
    sp('pov', 0, (A, t) => { CH.mia.g.updateMatrixWorld(true); const M = torsoC('mia'); return { P: M.clone().add(v3(-6.5, -3.0, 4.4)), L: M.clone().add(v3(0, 2.0, 0)) }; }, { drift: DF, wide: 90, fov: 36 }),
  ] };
  // L16 "Grandpa grabbed a fishing net. "At sunset, we catch it. We need bait."": the square's SW house: Grandpa rips the net off the
  // hook rail (seen from the side, his face + the neck brace; the net follows his fists, no jump); 'at': he has turned to the crew
  // with the bundled net held in front of him (wall net c = his fists, fold 0.6), the crew with brooms round him facing him, Daniel
  // among them; push on 'bait'.
  const RAIL = () => T23.rail ? T23.rail.getWorldPosition(v3()) : tn(-30.6, 7.25, -18.49);
  const GP16 = () => { const r = RAIL(); return gp(r.x - T0.x, r.z - T0.z + 1.15); };
  const RIPRY = NORTH - 0.55;   // (hunt13) turned 32 degrees off the wall (the rail point to his front-right): the 'rip' lens sees his face + brace, his arms on the far side
  const net16 = t => { const k = ramp(t, W(16, 'grabbed'), 0.6); const r = SET.ripNet23('gpa', GP16(), RIPRY, k, t, { gy: gyW, at: RAIL().clone().add(v3(0, -0.5, 0.3)) });
    const hm = r.hl.clone().add(r.hr).multiplyScalar(0.5); const c0 = RAIL().clone().add(v3(0, 0.05, 0.25)); SET.wallnet23({ c: c0.lerp(hm.add(v3(0, 0.05, 0.1)), k), fold: 0.6 * k }); return r; };
  // Grandpa facing the crew, holding the bundled net in front of him
  const gpaHold = t => { const g = GP16(); const r = SET.ripNet23('gpa', g, SOUTH, 1, t, { gy: gyW, face: 'brave', at: g.clone().add(v3(0, 1.3, 0.85)) });
    const hm = r.hl.clone().add(r.hr).multiplyScalar(0.5); SET.wallnet23({ c: hm.add(v3(0, 0.05, 0.12)), ry: 0, fold: 0.6 }); return r; };
  const CREW16 = [['v3', -2.1, 1.2], ['k1', -2.1, 2.3], ['v8', 2.5, 2.2], ['v12', 3.0, 3.4]];   // (hunt13: closer round him: the outer two were cut by the frame edges)
  const DAN16 = () => GP16().add(v3(1.0, 0, 2.6));
  const RYD16 = () => { const g = GP16(), d = DAN16(); return Math.atan2(-(g.x - d.x), -(g.z - d.z)); };
  const crew16 = (t) => { const g = GP16(); CREW16.forEach(([id, dx, dz], j) => { if (!CH[id]) return; const p = g.clone().add(v3(dx, 0, dz)); p.y = gyW(p.x, p.z);
    const ry = Math.atan2(-(g.x - p.x), -(g.z - p.z)); SET.broom23(id, p, ry, t + j * 0.4, { gy: gyW, face: 'brave' }); }); };
  LN[16] = { ...DUSK, stage: (t, tag) => { if (tag === 'rip') { net16(t); return {}; }
    gpaHold(t); crew16(t); const d = DAN16(); st('dan', d, RYD16(), t, 'worried'); SET.pocketShoe23(true); return {}; }, subs: [
    // (hunt13) 'rip': wider, from the east along the wall: Grandpa whole + the net tearing off the hook rail in his fists (the old low
    // close lens behind him put his back + an arm block over the frame); 'crew': everyone in (the outer two were cut by the edges)
    sp('rip', 0, (A, t) => { const g = GP16(); return mv(g.clone().add(v3(3.0, 2.7, 1.9)), g.clone().add(v3(-0.2, 1.3, -0.6)), g.clone().add(v3(2.7, 2.6, 1.7)), g.clone().add(v3(-0.2, 1.35, -0.6)), ST(16), W(16, 'at'))(t); }, { drift: DD, wide: 20 }),
    sp('crew', 'at', (A, t) => { const g = GP16(); return mv(g.clone().add(v3(0.2, 3.0, 7.4)), g.clone().add(v3(0.2, 0.2, 1.2)), g.clone().add(v3(0.2, 2.8, 6.6)), g.clone().add(v3(0.1, 0.5, 0.5)), W(16, 'at'), ST(17))(t); }, { drift: DD, wide: 25 }),
  ] };
  // L17 "I said, "Me. If it takes me, I'm going where Mia is."": Daniel steps forward out of the crew toward Grandpa and points at
  // himself (pointSelf23), the yellow shoe in his hoodie pocket (pocketShoe23); a 3/4 front lens; crash-in on 'me'.
  LN[17] = { ...DUSK, stage: (t) => { gpaHold(t); crew16(t);
    const d0 = DAN16(), d1 = d0.clone().lerp(GP16(), 0.33), k = ramp(t, ST(17), 0.6);
    if (t < W(17, 'me') - 0.12) walkTo('dan', d0, d1, k, t, { face: 'brave', speed: 6 });
    else { const p = d0.clone().lerp(d1, k); p.y = gyW(p.x, p.z); const w = ramp(t, W(17, 'me') - 0.12, 0.25);
      if (w < 1) { SET.mix22(['dan'], w, () => walkTo('dan', d0, d1, k, t, { face: 'brave', speed: 6 }), () => SET.pointSelf23('dan', p, RYD16(), t, { gy: gyW })); SET.groundFeet('dan', gyW); } else SET.pointSelf23('dan', p, RYD16(), t, { gy: gyW }); }
    SET.pocketShoe23(true); return {}; }, subs: [
    sp('me', 0, (A, t) => { const g = GP16(), d = DAN16().lerp(g, 0.33), f = g.clone().sub(d).setY(0).normalize(), rr = v3(-f.z, 0, f.x);   // (hunt13: rr unflipped, the lens on his side away from Grandpa's arm)
      const at = (a, b, h) => d.clone().addScaledVector(f, a).addScaledVector(rr, b).add(v3(0, h, 0)); return mv(at(1.15, -1.9, 1.5), at(0, 0.15, 1.15), at(1.2, -1.85, 1.5), at(0, 0.15, 1.17), ST(17), ST(18))(t); }   /* qagate3: less far forward (was at(1.5, -2.0, 1.5)): Grandpa's held net bundle + cane filled the bottom-left as a blurred brown / orange blob (56.6-59.3) */   /* qagate2: lower + forward (was at(1.1, -2.0, 1.9)): a crew member's grey bun sat on top of Daniel's head (56.25-59.3), read as grey hair on him */, { drift: DD, wide: 15, beats: [crash([17, 'me'], 0.78)] }),   // (dolly k = the distance factor)   // (hunt13: 3/4 front from the side away from Grandpa: his face + glasses, the hand at his belly, the shoe in the pocket; the old lens looked across Grandpa's arm + net)
  ] };
  // L18 "Sunset. I walk down Bakery Street alone. The town hides on the rooftops with the net.": SUNSET; high behind Daniel walking
  // alone; 'the': across the street at roof height: the crew flat on the east roof (faces to the street), the net strung beside them.
  // (2.2 m apart: the prone arms reach out ~0.9 m each side). Each lies ON the roof plane (the normal from the roof slope), head down
  // the pitch to the eaves, chin up over the street. cheer = w (0..1, eased by the caller): still prone, fists pumping out flat on
  // the roof + chin higher (standing up on a 35-degree pitch cannot be grounded; act3's L25 cont reuses this: SET.roofCrew23)
  const ROOF = [['gpa', 10.4, 93.3], ['v3', 10.4, 95.5], ['k1', 10.4, 97.7], ['v8', -10.4, 93.3], ['v12', -10.4, 95.5], ['baker', -10.4, 97.7]];
  const ROOFFIX = {}, rcRoof = new THREE.Raycaster();
  const roofGap = id => { CH[id].g.updateMatrixWorld(true); const hs = T23.houses.filter(h => h.position.distanceTo(CH[id].g.position) < 14); let mn = Infinity;
    for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const Bx = SET.partBox(id, k);
      for (let m = 0; m < 8; m++) { const p = Bx.c.clone(); Bx.ax.forEach((a, q) => p.addScaledVector(a, ((m >> q) & 1 ? 1 : -1) * Bx.h[q]));
        rcRoof.set(p.clone().add(v3(0, 0.3, 0)), v3(0, -1, 0)); rcRoof.far = 1.6; const h = rcRoof.intersectObjects(hs, true)[0]; if (h) mn = Math.min(mn, p.y - h.point.y); } }
    return Number.isFinite(mn) ? mn - 0.006 : 0; };
  // (hunt13) THE CHEER SITS UP: prone on the 35-degree pitch the R6 head can only tilt 0.45 rad, so the faces pointed straight DOWN
  // (measured face dir (0.07, -1, 0)): "GOT IT!" showed hair + fists only. w > 0 = sitting up on the pitch facing the street, legs
  // down the slope along the roof (aim PI/2 - pitch), fists pumping (cheer23 arms); the butt + legs ON the roof (raycast, 6 mm),
  // qa 'seat'. The prone -> sit change happens on a CUT (L24 passes w = 0 in the 'net' sub, act3's L25 calls w = 1).
  const ROOFFIX2 = {};
  const roofSit = (id, x, z, sx, t, w, j) => { const ya = SET.roofY23(x, z), yb = SET.roofY23(x + sx * 1.0, z); if (ya == null || yb == null) return;
    const sl = (yb - ya) / (sx * 1.0), N = v3(-sl, 1, 0).normalize(), P = tn(x, ya, z), ry = sx > 0 ? PI / 2 : -PI / 2, pit = Math.atan(Math.abs(sl));
    SET.cheer23(id, P, ry, t + j * 0.37, { gy: () => P.y, hop: 0, face: 'cheer' });
    SET.aim(id, 'LegL', PI / 2 - pit, 0, -0.03); SET.aim(id, 'LegR', PI / 2 - pit, 0, 0.03); CH[id].g.updateMatrixWorld(true);
    const mn = SET.minAlong22(id, P, N); CH[id].g.position.addScaledVector(N, 0.004 - mn); CH[id].g.updateMatrixWorld(true);
    if (ROOFFIX2[id] === undefined) ROOFFIX2[id] = roofGap(id); CH[id].g.position.y -= ROOFFIX2[id]; CH[id].g.updateMatrixWorld(true);
    SET.qaState22 && SET.qaState22(id, 'seat'); };
  // (hunt13: prone 0.9 m up the pitch from the ROOF x, was 0.5; the roof heights CACHED (ROOFY): roofY23's ray hit the dropping net as it
  // passed over them and tilted / sank the prone crew into the slates for 3 frames, qa22 'lie' sink 76.93-77.03)
  const ROOFY = {};
  const roofCrew = (t, w = 0) => { if (typeof w !== 'number') w = w === 'cheer' ? 1 : 0;
    if (w > 0) { ROOF.forEach(([id, x, z], j) => { if (CH[id]) roofSit(id, x + Math.sign(x) * 0.9, z, Math.sign(x), t, w, j); }); return; }
    ROOF.forEach(([id, x, z], j) => { if (!CH[id]) return; const sx = Math.sign(x); x += sx * 0.9; if (!ROOFY[id]) ROOFY[id] = [SET.roofY23(x + sx * 0.2, z), SET.roofY23(x + sx * 1.2, z)]; const [ya, yb] = ROOFY[id]; if (ya == null || yb == null) return;
      const sl = (yb - ya) / (sx * 1.0), y = ya - sl * sx * 0.2, N = v3(-sl, 1, 0).normalize(), D = v3(-sx, -sx * sl, 0).normalize();
      const f = (t + j * 0.37) * 2 * PI * 2.0 + j;
      SET.lieProne23(id, tn(x, y, z), N, D, t + j * 0.3, { surf: 1, chin: 0.42 + w * (0.3 + 0.08 * Math.sin(f)), face: w > 0.5 ? 'cheer' : undefined });
      if (ROOFFIX[id] === undefined) ROOFFIX[id] = roofGap(id); CH[id].g.position.y -= ROOFFIX[id]; CH[id].g.updateMatrixWorld(true);
      if (w > 0) { const a = w * (0.05 + 0.1 * (0.5 + 0.5 * Math.sin(f))), b = w * (0.05 + 0.1 * (0.5 + 0.5 * Math.sin(f + 1.3)));
        SET.aim(id, 'ArmL', PI - 0.25, 0, -0.2 - a); SET.aim(id, 'ArmR', PI - 0.25, 0, 0.2 + b); SET.hands && SET.hands(id, 'fist', 'fist'); CH[id].g.updateMatrixWorld(true); } }); };
  SET.roofCrew23 = roofCrew;
  const danZ18 = t => 64 + 1.3 * (t - ST(18));
  LN[18] = { ...SUN, stage: (t, tag) => { const z = danZ18(t); walkTo('dan', gp(-1.15, 60), gp(-1.15, 80), (z - 60) / 20, t, { face: 'worried', speed: 7 }); SET.pocketShoe23(true); roofCrew(t); PAR.pose(perch(t)); return {}; }, subs: [
    sp('sunset', 0, (A, t) => { const z = danZ18(t); return { P: tn(-1.6, 4.6, z - 7.0), L: tn(0.2, 1.4, z + 9.0) }; }, { drift: DS, wide: 80 }),
    // (hunt13) from the east roof BEHIND the crew: the row lying flat on the pitch, the net strung over the street beside them, the street
    // below (the old lens from the street saw only chins / tops of heads under the eave, the strung net filling the top half)
    sp('roofs', 'the', (A, t) => mv(tn(13.0, 9.6, 100.5), tn(4.0, 4.5, 90.0), tn(12.6, 9.4, 100.0), tn(4.0, 4.4, 90.0), W(18, 'the'), ST(19))(t), { drift: DF, wide: 40 }),
  ] };
  // L19 "Bakery. Mailbox. DON'T TURN sign. Keep walking.": the present-tense count as a montage, one cut per word, each with its own
  // stretch of the walk (time-compressed): the BAKERY front, the red MAILBOX, the DON'T TURN sign (frontal), then low behind his
  // sneakers, the drain covers passing under his feet.
  // (hunt13: his line x -1.15 -> -1.5: the left foot stepped on the rims of the drain covers at x 0 (raised lids), qa22 sink 65.10-65.23)
  const walk19 = (t, z0, t0) => { const z = z0 + 1.3 * (t - t0); walkTo('dan', gp(-1.5, z0 - 3), gp(-1.5, z0 + 12), (z - z0 + 3) / 15, t, { face: 'worried', speed: 7 }); SET.pocketShoe23(true); return z; };
  const Z19 = { bakery: [63.6, () => ST(19)], mailbox: [72.2, () => W(19, 'mailbox')], sign: [80.4, () => W(19, "don't")], keep: [88.6, () => W(19, 'keep')] };
  const z19 = (tag, t) => Z19[tag][0] + 1.3 * (t - Z19[tag][1]());
  LN[19] = { ...SUN, stage: (t, tag) => { roofCrew(t); walk19(t, Z19[tag][0], Z19[tag][1]()); return {}; }, subs: [
    sp('bakery', 0, (A, t) => { const z = z19('bakery', t); return { P: tn(-4.4, 1.6, z - 3.2), L: tn(5.0, 2.2, z + 3.0) }; }, { drift: DS, wide: 30 }),   // (hunt13: Daniel whole, walking past the BAKERY; his head was cut by the right edge)
    sp('mailbox', 'mailbox', (A, t) => { const z = z19('mailbox', t); return { P: tn(-4.3, 1.5, z - 2.9), L: tn(4.0, 1.3, z + 2.5) }; }, { drift: DS, wide: 30 }),   // (hunt13: Daniel walking past the red MAILBOX; he was not in the old frame)
    sp('sign', "don't", (A, t) => { const z = z19('sign', t); return { P: tn(1.0, 1.5, z + 7.0), L: tn(-2.8, 1.9, z + 1.6) }; }, { drift: DS, wide: 30 }),   // (hunt13: Daniel walking toward the lens past the west DON'T TURN sign (-7.2, 82.2), its face to the lens; he was not in the old frame)
    sp('keep', 'keep', (A, t) => { const z = z19('keep', t); return { P: tn(-1.2, 0.5, z - 4.6), L: tn(-2.2, 0.75, z + 1.6) }; }, { drift: DS, wide: 30 }),   // (hunt13: follows his new line x -1.5)
  ] };
  // L20 "My legs shake so hard the street feels like it's shaking.": ground level, his knocking knees, the cobbles TREMBLE round him
  // with grit hopping and dust puffs (PLANT: the worm). Cover 105.8, CLOSED, one step ahead of him in frame.
  const DAN20 = gp(0, 102.6);
  LN[20] = { ...SUN, stage: (t) => { SET.kneeKnock23('dan', DAN20, SOUTH, t, { gy: gyW }); SET.pocketShoe23(true); SET.fx23.pebbles(DAN20.clone().add(v3(0, 0, 1.2)), t, 0.6 + 0.4 * ramp(t, W(20, 'street'), 0.5));
    for (let k = 0; k < 3; k++) { const ta = W(20, 'the') + k * 0.35; if (t > ta) SET.fx23.dust(DAN20.clone().add(v3(-1.1 + 1.1 * k, 0.03, -0.9 - 0.5 * (k % 2))), t - ta, k); } roofCrew(t); return {}; }, subs: [
    // (hunt13) closer + off the drain cover (105.8: its blurred rim filled the bottom 40 %): sneakers + knees big, the face at the top;
    // the dust puffs behind his heels (they were between him and the lens, 1 m polyhedra filling the frame)
    sp('legs', 0, (A, t) => mv(tn(2.1, 1.0, 106.6), tn(0.0, 1.0, 102.6), tn(2.0, 1.0, 106.3), tn(0.0, 1.05, 102.6), ST(20), ST(21))(t), { drift: DD, wide: 15, fov: 46 }),
  ] };
  // L21 "Then, right behind me: "Daniel! Help!" Mia's voice.": Daniel walks the last steps to the turn spot (0, 104) and stops on
  // 'daniel'; 'daniel': up at the steeple behind him: the parrot's head, the beak opening WIDE (Mia's voice, audio only).
  const danWalk21 = t => { const u = sm(ST(21) - 0.8, W(21, 'daniel') + 0.25, t);
    if (u < 1) walkTo('dan', gp(0, 102.6), gp(0, 104.0), u, t, { face: 'worried', speed: 5 }); else st('dan', gp(0, 104.0), SOUTH, t, 'fright'); SET.pocketShoe23(true); };
  const PHEAD = () => tn(0, 35.4, -33.9);
  LN[21] = { ...SUN, stage: (t, tag) => { danWalk21(t); roofCrew(t);
    PAR.pose(PAR.call(t, W(21, 'daniel') - 0.1, W(21, "mia's") - W(21, 'daniel') + 0.1, { base: perch(t, { look: [0.35, 0] }) })); return {}; }, subs: [
    sp('front', 0, (A, t) => { const h = head('dan'); return arc(h, 38, 30, 6, 3.5, 3.1, -0.3, ST(21), W(21, 'daniel'))(t); }, { drift: DD, wide: 20 }),   // (hunt13: azimuth 12 -> 38: the drain cover behind him (105.8) filled the bottom of the frame)
    sp('beak', 'daniel', (A, t) => { const H = PHEAD(); return mv(H.clone().add(v3(3.6, -1.2, 7.4)), H.clone().add(v3(0, -0.6, 0.6)), H.clone().add(v3(3.1, -1.0, 6.5)), H.clone().add(v3(0, -0.5, 0.6)), W(21, 'daniel'), ST(22))(t); }, { drift: DD, wide: 40, fov: 50 }),
  ] };
  // L22 "Everything in me screams don't turn. I turn.": ONE shot: close on his face, eyes squeezed shut (glasses on), a slow push;
  // on 'i' he turns round (turn23 SOUTH -> NORTH, 0.8 s) and the lens whips round with him to his new front (az 0 -> 160), pulling
  // back so the church + steeple come in behind him (face 'brave').
  const DAN = gp(0, 104.0);
  LN[22] = { ...SUN, stage: (t) => { SET.turn23('dan', DAN, SOUTH, NORTH, t, W(22, 'i') + 0.05, { face: 'squeeze', face1: 'brave', gy: gyW }); SET.pocketShoe23(true); roofCrew(t); PAR.pose(perch(t)); return {}; }, subs: [
    sp('squeeze', 0, (A, t) => { const h = DAN.clone().add(v3(0, 1.75, 0)), ti = W(22, 'i'); if (t < ti) return arc(h, -8, -2, 3, 1.95, 1.6, -0.2, ST(22), ti)(t);
      const a = arc(h, -8, -2, 3, 1.95, 1.6, -0.2, ST(22), ti)(ti), k = eio(clamp((t - ti) / 0.85)); const b = { P: tn(1.1, 2.6, 108.2), L: tn(0, 6.5, 80) };
      return { P: a.P.clone().lerp(b.P, k), L: a.L.clone().lerp(b.L, k) }; }, { drift: DD, wide: 15 }),
  ] };
  // L23 "The parrot drops off the steeple, straight at me.": over Daniel's shoulder up the street, the parrot diving at him under the
  // strung net (to the flare point tn(0, 1.6, 95)), growing; crash-in on 'straight'.
  const FLARE = () => tn(0, 1.6, 95.0);
  const DIVEL = () => PERCH().distanceTo(FLARE());
  const STOOP = { pitch: 1.45, wing: 0, bodyY: 1.3, flap: 0, sweep: 0, neck: [-0.1, 0], head: [-0.9, 0, 0], beak: 0.5, tail: { pitch: 1.6, fan: 0.2 } };   // (head up: its face + open beak come AT the lens)
  const dive23 = (t, ph2) => { const tA = ST(23) - 0.1, tB = W(23, 'straight'), tC = W(24, 'net') + 0.1, Lg = DIVEL();
    // (hunt13) the final approach runs UNDER the strung net (y 5.8-7 m): the spread-wing / nose-down dive pose was 10-14 m tall and
    // its wings + tail went through the net. STOOP = level, wings folded on the flanks, head low and forward, talons forward (the dive's
    // legs): measured >= 0.39 m under the net every 0.15 s of L23 'straight'.
    if (ph2) { const d = dive(FLARE(), lerp(1 - 13 / Lg, 1, clamp((t - tB) / (tC - tB))), { arc: 0.0 }); const o = { ...d, ...STOOP }; delete o.wings;
      o.p = d.p.clone(); o.p.y = FLARE().y + (d.p.y - FLARE().y) * 0.15; return o; }   // (a flatter glide: the dive line's last 13 m drop 2.9 m, here 0.45 m)
    // the DROP: it tips off the perch and falls (7 m down, 3 m out toward him, accelerating: <= 14 m/s), pitched along the dive
    const k = clamp((t - tA) / (tB - tA)) ** 2, pz = dive(FLARE(), 0.06 * k, { arc: 0.0 }); return { ...pz, p: PERCH().clone().add(v3(0, -7.0 * k, 3.0 * k)) }; };
  LN[23] = { ...SUN, stage: (t, tag) => { st('dan', DAN, NORTH, t, 'fright'); SET.pocketShoe23(true); roofCrew(t); PAR.pose(dive23(t, tag === 'straight')); return {}; }, subs: [
    sp('dive', 0, (A, t) => mv(tn(0.9, 2.3, 107.6), tn(0, 30.0, -34), tn(0.8, 2.25, 107.2), tn(0, 27.5, -30), ST(23), W(23, 'straight'))(t), { drift: DS, wide: 80, lmax: 150, fov: 24 }),   // (a long lens from behind him: the parrot leaving the steeple, readable)
    sp('straight', 'straight', (A, t) => mv(tn(1.5, 2.3, 108.4), tn(0, 3.4, 94.0), tn(1.2, 2.1, 107.2), tn(0, 2.6, 95.0), W(23, 'straight'), ST(24))(t), { drift: DS, wide: 40, lmax: 14 }),
  ] };
  // L24 "The net falls. CRASH! "GOT IT!"": high behind Daniel: the net drops from the rooftops as ONE rigid piece onto the parrot,
  // pinned on the cobbles at (0, 96.2) facing him (dive -> netThrash mixed over 0.35 s); CRASH = the impact (dust, crash-in); 'got':
  // across the street at roof height, the east-roof crew jumps up cheering (cheer23). (The 'got' lens runs on into L25: act3 cont.)
  const NETC = () => tn(0, 0.05, 96.2);
  const netDrop = (t) => { const tf = W(24, 'falls') - 0.05, k = clamp((t - tf) / 0.45); const e = k * k;
    if (k <= 0) { SET.net23({ sag: 1.2 }); return 0; }
    const c0 = tn(0, L23.net.y, (L23.net.z[0] + L23.net.z[1]) / 2), c = c0.clone().lerp(NETC(), e);
    // (hunt13) the dropped net DRAPES over the parrot (world23 drape: every node lifted over the body under it): with the dome alone the
    // head + beak poked 0.3 m through the net; the footprint eases 19.2 -> 14.6 m wide (the dropped default) instead of snapping
    const W0 = L23.net.x[1] - L23.net.x[0], D0 = L23.net.z[1] - L23.net.z[0], size = [lerp(W0, 14.6, 1 - (1 - Math.min(1, k / 0.4)) ** 2), D0], dr = { target: PAR.root, pad: 0.2, pin: k >= 1 };   // (size: the border pulls IN off the eaves fast (ease-out over 0.4 of the drop) while the net only starts to fall (k^2): dropping first, it went down through the heads of the prone crew peering over the eaves, qa22 'lie' sink; pin: the border rope on the cobbles only once landed: falling, a pinned border cut through the body)
    SET.net23(k < 1 ? { c, sag: 1.2 * (1 - e), dome: 4.6 * e, size, drape: dr } : { c: NETC(), dome: 4.6, drape: dr }); if (k >= 1) SET.netAnchors23(0); return k; };
  const got24 = t => mv(tn(4.6, 7.6, 98.8), tn(10.6, 6.8, 95.5), tn(4.9, 7.65, 98.4), tn(10.6, 6.85, 95.5), W(24, 'got'), W(25, 'but'))(t);   // (hunt13: across at roof height, the crew SITS UP cheering, faces in)
  const pinned = (t, o = {}) => PAR.netThrash(t, { p: NETC(), ry: SOUTH, t0: o.t0 ?? 1e9, fast: 0.3, side: 'R', target: o.target });
  // the pinned parrot as act2 shows it: BOTH legs tucked by FK (netThrash leaves the 'side' leg out = an IK plant under the body, so
  // the dive -> pinned mix popped that leg 0.83 m when w reached 1) + explicit toe 'open' (the dive pose has it). Exported for act3's
  // L25 cont part: SET.pinned23a2(t) (frame-identical at the cut).
  const pinnedP = t => { const b = pinned(t), lg = b.legs || {}, tuck = { pitch: -0.5, bend: 1.5, foot: 0.6, curl: 0.6, open: 0 };
    return { ...b, legs: { L: lg.L && !lg.L.at ? { open: 0, ...lg.L } : tuck, R: lg.R && !lg.R.at ? { open: 0, ...lg.R } : tuck } }; };
  SET.pinned23a2 = pinnedP;
  LN[24] = { ...SUN, stage: (t, tag) => { st('dan', DAN, NORTH, t, 'fright'); SET.pocketShoe23(true);
    const tf = W(24, 'falls'); PAR.pose(mixP(dive23(t, true), pinnedP(t), ramp(t, tf - 0.1, 0.6))); netDrop(t);   // (the parrot first: the net drapes over it)
    if (t > W(24, 'crash')) for (let j = 0; j < 4; j++) SET.fx23.dust(NETC().add(v3(-5 + j * 3.3, 0.05, (j % 2) * 3 - 1.5)), t - W(24, 'crash'), j);
    roofCrew(t, tag === 'got' ? Math.max(0.05, ramp(t, W(24, 'got') - 0.15, 0.35)) : 0); return {}; }, subs: [   // (sitting up from the cut on: roofSit)
    sp('net', 0, (A, t) => mv(tn(4.2, 7.4, 111.0), tn(0, 1.4, 96.6), tn(3.8, 7.0, 110.2), tn(0, 1.2, 96.4), ST(24), W(24, 'got'))(t), { drift: DF, wide: 40, lmax: 16 }),
    sp('got', 'got', (A, t) => got24(t), { drift: DF, wide: 40 }),
  ] };
  // ------------------------------------------------------------------------------------------------ install (as sl23.js)
  const LINES = [12, 24], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.lmax; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag);
      if (!spec) spec = ln.subs[0];
      const SB = (E.CUR.sub && E.CUR.sub.s && E.CUR.sub.s.tag === spec.tag) ? E.CUR.sub.s : sub[i].find(q => q.tag === spec.tag);
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      const dry = !window.READY;
      // per-frame world state (as sl23.js): covers closed, cast hidden, creatures reset; the net on the square's wall hooks until line 16,
      // strung over the street 18-23 (the stage drops it in 24)
      if (T23.root) T23.root.visible = true;   // (act3's unguarded stub-hide loop hides the town group: re-show it, as act1 does)
      satRestore(); SET.worldReset23 && SET.worldReset23(); hideAll(); PAR.reset(); if (WORM) WORM.reset(); PAR.root.userData.qaHeldBy = null;
      if (i < 18) { SET.net23({ visible: false }); SET.netAnchors23(0); }
      if (i > 16) SET.wallnet23({ visible: false });
      let A = {};
      if (!dry) { if (i === 14 || i === 15) { land14(); hideAll(); PAR.reset(); } A = ln.stage(t, spec.tag) || {}; }
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = tn(0, 2, 60); L = tn(0, 2, 50); }
      { const g1 = gyW(P.x, P.z); if (P.y < g1 + 0.3) P.y = g1 + 0.3; }
      // L clamp (docs/shotlist.md 1.1): the engine's drift push / crash dollies move the camera a fraction of |L - P|
      { const dL = L.clone().sub(P), n = dL.length(), lm = spec.lmax ?? 7; if (n > lm) L = P.clone().addScaledVector(dL, lm / n); }
      look(lk.look, L);
      if (A.flash) { const Lk = E.LOOKS[lk.look]; Lk.sat = lerp(SAT0[lk.look] ?? 1, 0.25, A.flash); }
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray(); if (spec.fov) SB.fov = spec.fov;
      cam();
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act2(E) { return build(E); }
