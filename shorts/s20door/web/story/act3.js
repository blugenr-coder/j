// s20 "I Was Too Big For The Door" - ACT 3 (lines 26-37 = docs/shotlist.md S50-S77): the grab, "DOOR BOY, RUN!", the white-hot
// Door + the giant shadow, Kyle's POV of the carving (feet onto feet), "THE FIFTH ONE DIDN'T FIT!" + the knuckle throw, the Door
// explodes + the light column, THE GROW (1x -> 25x, hoodie short -> fit -> crop), the pluck + the Stomper thrown over the mountain,
// the four run, the trace + the grin, the morning (Daniel is the wall, Kyle on his shoulder), the new door, Mia, the creak + PING,
// a 1 s hold, black.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [26, 37], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl20.js (the runnable shot list), SELF-CONTAINED (docs/ACT_NOTES.md): it builds world20 / roles20 /
// stompers20 if no other act did (idempotent guards), owns its props (the knuckle chunk 'A3Knuckle', the end card 'A3Black',
// both registered with sets.js home(o, false)) and runs, every frame, the same per-frame world switches as sl20's install
// (world20Reset, look, night20, moon20, ridgeNight20, doorLight20, bunting, world20After).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds. Lenses are re-solved every frame and written into the sub-shot's P / L before cam(), so the engine's beats
// (crash-ins, shakes) and drift ride on top.
import { world20 } from './m20/world20.js';
import { roles20 } from './m20/roles20.js';
import { stompers20 } from './m20/stompers20.js';
import { home } from './sets.js';
export default function act3(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  if (!SET.world20Reset) world20(E, {}); if (!SET.role20) roles20(E); if (!SET.stompRig20) stompers20(E);
  const sq = SET.sq, MAP = SET.MAP, ST = SET.stompers20, gy = (x, z) => SET.gy(x, z);
  // ------------------------------------------------------------------------------------------------ helpers (sl20.js)
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const WE = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.e ?? x.s + 0.3; throw new Error(`act3: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const UP = v3(0, 1, 0);
  const G = (x, z, dy = 0) => { const p = sq(x, 0, z); p.y = gy(p.x, p.z) + dy; return p; };          // a town point on the ground
  const R = (x, z, dy = 0) => { const p = sq(x, 0, z); p.y = SET.gy20(p.x, p.z) + dy; return p; };     // on the ridge / meadow
  const faceTo = (p, P) => Math.atan2(p.x - P.x, p.z - P.z);                                           // R6 ry so that p faces P
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const chest = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.Torso.getWorldPosition(v3()); };
  const st = (id, p, P, t, f = 'normal', o = {}) => { if (!CH[id]) return null; const ch = S(id, p, o.ry ?? faceTo(p, P), { t, face: f, calm: true, ...(o.pose || {}) });
    SET.role20(id, o.role || null, o.ro || {}); if (!o.noGround) SET.groundFeet(id); return ch; };
  const mv = (P0, L0, P1, L1, ta, tb) => (t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const fix = (P, L) => () => ({ P: P.clone(), L: L.clone() });
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT3', k, ...a); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const hood = (m, o) => SET.hoodie20(m, o || {});
  const P5C = () => (MAP.DoorCarve ? MAP.DoorCarve[5].clone() : sq(1.72, 4.97, -11.5));
  // ------------------------------------------------------------------------------------------------ props (act3's own: GLB clones)
  const chunkSrc = n => { const g = E.G.t20_chunks; let r = null; if (g) g.scene.traverse(c => { if (!r && c.name === n) r = c; }); return r; };
  const cloneProp = (src, name, s = 1) => { if (!src) return null; const o = src.clone(true); o.name = name; o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); o.scale.multiplyScalar(s); o.visible = false; E.world.add(o); return o; };
  const fitTo = (o, size) => { if (!o) return; o.scale.setScalar(1); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), s = b.getSize(v3()); o.scale.setScalar(size / Math.max(s.x, s.y, s.z, 1e-3)); o.userData.s = o.scale.x; };
  const BRICKC = cloneProp(chunkSrc('ChBrick'), 'A3Knuckle', 1);
  fitTo(BRICKC, 0.5); home(BRICKC, false);
  // ------------------------------------------------------------------------------------------------ the black (end card: in-world)
  const BLACK = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 1, depthTest: false, depthWrite: false, fog: false, toneMapped: false, name: 'A3Black' }));
  BLACK.renderOrder = 10000; BLACK.frustumCulled = false; BLACK.visible = false; BLACK.name = 'A3Black'; E.world.add(BLACK); home(BLACK, false);
  // the shared sandbag stack (line 21 moves its bags): back at rest in act3's frames
  const BAGS = (() => { const sb = MAP.Sandbags[1]; if (!sb || !sb.o) return []; const L = []; sb.o.updateMatrixWorld(true);
    sb.o.traverse(n => { if (/^Bag\d\d$/.test(n.name)) L.push({ n, p0: n.position.clone(), q0: n.quaternion.clone() }); }); return L; })();
  // the other acts' props (A1* / A2* clones on the world root) never show in act3's frames
  let OTHER = null; const others = () => (OTHER ||= E.world.children.filter(o => /^A[12][A-Z]/.test(o.name || '')));
  const pre = () => { BLACK.visible = false; if (BRICKC) BRICKC.visible = false; for (const o of others()) o.visible = false;
    for (const b of BAGS) { b.n.position.copy(b.p0); b.n.quaternion.copy(b.q0); } if (SET.stompFX20) SET.stompFX20.shakeK = 1; };
  // hang an R6 by one hand (arm straight up) from a world grip point
  const hangHand = (id, grip, ry, t, f = 'happy', arm = 'ArmR') => { const ch = S(id, grip, ry, { t, face: f, calm: true, nostance: true });
    SET.aim(id, arm, PI - 0.15, 0, arm === 'ArmR' ? 0.12 : -0.12); SET.aim(id, arm === 'ArmR' ? 'ArmL' : 'ArmR', 0.4 + 0.2 * Math.sin(t * 3), 0, arm === 'ArmR' ? -0.4 : 0.4);
    SET.aim(id, 'LegL', 0.15 * Math.sin(t * 4), 0, 0); SET.aim(id, 'LegR', -0.15 * Math.sin(t * 4), 0, 0);
    ch.g.updateMatrixWorld(true); const h = SET.hand(id, arm); ch.g.position.add(grip.clone().sub(h)); ch.g.updateMatrixWorld(true); return ch; };
  const NIGHT = (moon, marks) => ({ look: 'fnight', moon, night: 1, marks });

  // ================================================================================================ ACT 3 (lines 26-37)
  // THE GRAB STOMPER (26-33): east of the fountain at (21.5, 6) facing WEST (its feet on open cobbles); Kyle in its right fist.
  const GS = () => sq(21.5, 0.02, 6), GSY = -PI / 2, KYLE26 = () => G(12.6, 6);
  const others26 = t => { SET.marks20('night3', { walk: false }); [[1, -16, -8, 0.3], [2, -6, -40, 0.1], [3, 26, -40, -0.3]].forEach(([k, x, z, y]) => SET.stompStand20(ST[k], { p: sq(x, 0.02, z), yaw: y, t: t + k, glow: 1.4 })); };
  const holdKyle = (t, wrist) => { const r = SET.stompHoldAt20(ST[0], { p: GS(), yaw: GSY, t, wrist, kid: 'v29' }); SET.role20('v29', 'brick'); return r; };
  // L26 "A Stomper grabbed Kyle.": low under the arm: the fist closes round Kyle ON "grabbed" (crash-in, head + one arm out);
  // "Lifted him toward its glowing mouth.": tilt up with the lift, the mouth crack brightening.
  LN[26] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); hood('short'); const tg = W(26, 'grabbed');
    if (t < tg - 1.1 + 1.1) { st('v29', KYLE26(), sq(4, 1, 14), t, 'fright', { role: 'brick' }); }
    const r = SET.stompGrab20(ST[0], { p: GS(), yaw: GSY, t: t - tg + 1.1, kid: 'v29', kidAt: KYLE26() }); SET.role20('v29', 'brick');
    st('dan', G(4.5, 13.5), GS(), t, 'fright'); return { C: r && r.C }; }, subs: [
    sp('grab', 0, (A, t) => mv(sq(7.4, 2.4, 10.4), sq(12.6, 2.6, 6.0), sq(8.1, 2.8, 9.3), sq(12.6, 3.2, 6.0), TM[26].start, W(26, 'grabbed') + 0.3)(t), { drift: D0, beats: [crash([26, 'grabbed'], 0.8)] }),   // (hunt3) closer, Kyle's side: his face + arm out of the fist (the low SW lens saw the back of the fist)
    sp('lift', 'lifted', (A, t) => { const C = A.C || sq(15, 12, 6); const a = mv(C.clone().add(v3(-6.5, 0.5, 6.5)), C.clone().add(v3(0.5, 1.0, 0)), C.clone().add(v3(-6.5, 1.5, 6.5)), C.clone().add(v3(0.5, 2.0, 0)), W(26, 'lifted'), TM[27].start)(t); return a; }, { drift: D0 }),
  ] };
  // L27 'Everyone screamed, "DOOR BOY, RUN!"': from behind the crowd hiding at the fountain (crash-in ON "RUN"), Daniel facing them;
  // "So I ran.": Daniel looks back at them, a beat, turns; "At it.": low front: he sprints AT the Stomper, the mop dropped.
  const KH27 = t => holdKyle(t, sq(16, 15.5, 4));
  const hide27 = t => { const c = MAP.Fountain; ['k1', 'k2', 'v0', 'v3', 'mia', 'mayor'].forEach((id, k) => { if (!CH[id]) return; const a = PI + 0.25 * (k - 2.5), p = c.clone().add(v3(Math.sin(a) * 5.3, 0, -Math.cos(a) * 5.3)); p.y = gy(p.x, p.z);
    SET.hideFountain20(id, p, faceTo(p, c), t + k, { rim: MAP.FountainRimY, peek: 0.8, face: 'fright' }); }); };
  LN[27] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); hood('short', { flap: 1 }); KH27(t); hide27(t);
    if (tag === 'run' && t > W(27, 'at') - 0.3) { const u = sm(W(27, 'at') - 0.3, TM[28].start + 0.4, t), p = G(lerp(2.0, 6.0, u), lerp(-3.0, 1.5, u)); SET.sprint20('dan', p, faceTo(p, GS()), t * 4.2, t);
      if (t < W(27, 'at') + 0.1) { const h = SET.hand('dan', 'ArmR'); SET.mop20(h.clone().add(v3(0, 0.55, 0)), new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -0.7)); }
      else { const m = G(1.6, -3.4, 0.08); SET.mop20(m, new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), PI / 2)); } return { p }; }
    const p = G(2.0, -3.0); st('dan', p, tag === 'scream' || t < W(27, 'so') + 0.35 ? MAP.Fountain : GS(), t, tag === 'scream' ? 'fright' : 'brave');
    const h = SET.hand('dan', 'ArmR'); SET.mop20(h.clone().add(v3(0, 0.55, 0)), new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -0.4)); return { p }; }, subs: [
    sp('scream', 0, (A, t) => { const c = MAP.Fountain; return mv(c.clone().add(v3(3.5, 2.1, 0.9)), c.clone().add(v3(-0.6, 1.1, 5.2)), c.clone().add(v3(3.0, 2.1, 1.5)), c.clone().add(v3(-0.6, 1.1, 5.2)), TM[27].start, W(27, 'so'))(t); }, { drift: D0, beats: [crash([27, 'run'], 0.75)] }),   // (hunt3) over the basin, on their faces (the flank lens showed backs)
    sp('run', 'so', (A, t) => ({ P: A.p.clone().add(v3(4.6, 0, 1.4)).setY(gy(A.p.x, A.p.z) + 1.4), L: A.p.clone().add(v3(0, 1.3, 0)) }), { drift: D0 }),
  ] };
  // L28 "Behind me, the Door blazed.": the Door WHITE-HOT, light rays, Daniel running away from it into the square; "My shadow
  // stretched across the square... huge.": THE SHADOW SHOT (STAGING 1d): low behind the Door, looking SSE: his shadow runs across
  // the cobbles and CLIMBS the south-row house fronts, GIANT-shaped; crash-in ON "huge". No ridge (it looks south).
  const runP28 = t => { const u = sm(TM[28].start - 0.6, TM[29].start, t); return G(lerp(2.0, 3.4, u), lerp(-6.4, -2.6, u)); };
  const runS28 = t => { const u = sm(W(28, 'my') - 0.2, TM[29].start, t); return G(lerp(5.8, 9.6, u), lerp(-9.8, -9.1, u)); };
  const hot28 = t => SET.doorRig20(t, { bulge: 1, hot: lerp(0.4, 1.2, sm(TM[28].start, W(28, 'blazed') + 0.3, t)), leak: lerp(1.5, 4, sm(TM[28].start, W(28, 'blazed'), t)), rays: sm(W(28, 'door') - 0.1, W(28, 'blazed') + 0.2, t), gone: [2, 7, 11, 16] });
  LN[28] = { ...NIGHT(1, 'night3'), lookOf: tag => (tag === 'shadow' ? { look: 'fnight', moon: 1, night: 0.3 } : NIGHT(1, null)), stage: (t, tag) => { others26(t); hood('short', { flap: 1 }); hot28(t);
    const p = tag === 'shadow' ? runS28(t) : runP28(t); SET.sprint20('dan', p, faceTo(p, tag === 'shadow' ? sq(27, 0, -6.5) : sq(13.7, 0, 29.5)), t * 4.2, t);
    SET.stompHoldAt20(ST[0], { p: GS(), yaw: GSY, t, wrist: sq(15, 14, 3), kid: 'v29' }); SET.role20('v29', 'brick');
    if (tag === 'shadow') { SET.bunting20On = false; SET.giantShadow20(1, { aim: sq(27, 6, -6), power: 40, ambient: 0.2, angle: 0.4 }); }   // (hunt3) power 10 cast no visible shadow; a narrow cone keeps the Stomper out
    return { p }; }, subs: [
    sp('blaze', 0, (A, t) => mv(sq(-3.5, 1.6, 1.5), sq(1.6, 2.2, -8.5), sq(-3.0, 1.6, 0.6), sq(1.6, 2.2, -8.5), TM[28].start, W(28, 'my'))(t), { drift: DS }),
    sp('shadow', 'my', (A, t) => mv(sq(-3, 9, -20), sq(20, 2, -7), sq(-2.5, 9.4, -19), sq(21, 2.5, -7), W(28, 'my'), TM[29].start)(t), { drift: DF, beats: [crash([28, 'huge'], 0.86)] }),   // (hunt3) high behind the Door (the old lens sat on the lintel at 'huge')
  ] };
  // L29 Kyle's POV from the fist: "From that fist, Kyle saw the carving.": the Door's lintel from above the square (the five panels as
  // one band, the ridge + the full moon beyond); "Two giant feet.": push onto panel 5; "Then my shadow... matching them.": DISSOLVE
  // (0.3 s) feet onto feet: down to Daniel's shadow feet on the cobbles framed where the carved feet were.
  const W29 = () => sq(10.5, 12.5, 1.5);
  LN[29] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); hood('short', { flap: 1 }); SET.doorRig20(t, { bulge: 1, hot: 1.2, leak: 4, rays: 1, gone: [2, 7, 11, 16] });
    const p = G(3.6, -1.8); SET.sprint20('dan', p, faceTo(p, GS()), t * 4.2, t); SET.giantShadow20(1, { aim: sq(16, 5, 30) });
    const r = holdKyle(t, W29()); if (CH.v29.setFace) CH.v29.setFace('fright'); const K = head('v29'); return { K, p }; }, subs: [
    sp('carve', 0, (A, t) => { const K = A.K, L = sq(0, 4.9, -11.6), P = K.clone().lerp(L, 0.45); return mv(P, L, K.clone().lerp(L, 0.55), L, TM[29].start, W(29, 'two'))(t); }, { drift: DT }),
    sp('feet', 'two', (A, t) => { const K = A.K, L = P5C(); return mv(K.clone().lerp(L, 0.65), L, K.clone().lerp(L, 0.83), L, W(29, 'two'), W(29, 'then'))(t); }, { drift: 0 }),
    sp('match', 'then', (A, t) => { const f = A.p.clone(); return mv(f.clone().add(v3(1.6, 4.2, 6.0)), f.clone().add(v3(0.2, 0.2, 1.2)), f.clone().add(v3(1.3, 3.4, 5.0)), f.clone().add(v3(0.2, 0.2, 1.4)), W(29, 'then'), TM[30].start)(t); }, { drift: DT, dis: 0.3 }),
  ] };
  // L30 '"THE FIFTH ONE DIDN'T FIT!"': Kyle in the fist yelling, from beside the Stomper's head (crash-in ON "FIFTH"); "He snapped off
  // a brick knuckle": he snaps it off his free fist (crack, gravel); "and threw it at the Door": wide, the brick chunk arcs down
  // across the square into the white-hot frame.
  const thr30 = (t, A, Bp) => { const t0 = W(30, 'threw') + 0.12, t1 = W(30, 'door') + 0.25; if (!BRICKC || t < t0) return; const u = clamp((t - t0) / (t1 - t0)); const p = A.clone().lerp(Bp, u); p.y += 4.5 * Math.sin(PI * u);
    BRICKC.position.copy(p); BRICKC.rotation.set(u * 9, u * 5, 0); BRICKC.visible = u < 1; };
  LN[30] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); SET.doorRig20(t, { bulge: 1, hot: 1.2, leak: 4, rays: 1, gone: [2, 7, 11, 16] });
    const p = G(4.0, -1.0); SET.sprint20('dan', p, faceTo(p, GS()), t * 4.2, t);
    const r = holdKyle(t, sq(11, 12.5, 2)); if (CH.v29.setFace) CH.v29.setFace('yell'); const K = head('v29');
    if (tag !== 'yell') { const k = sm(W(30, 'threw') - 0.25, W(30, 'threw') + 0.3, t); SET.throw20('v29', null, null, k, t, { armOnly: true });
      if (t > W(30, 'snapped')) SET.gravel20(SET.hand('v29', 'ArmR'), W(30, 'snapped'), t, { n: 9, seed: 13 }); }
    thr30(t, SET.hand('v29', 'ArmR'), sq(0.2, 2.2, -11.3)); return { K, Cc: BRICKC && BRICKC.visible ? BRICKC.position.clone() : null }; }, subs: [
    sp('yell', 0, (A, t) => ({ P: A.K.clone().add(v3(-4.5, 1.6, 3.0)), L: A.K.clone().add(v3(0, -0.3, 0)) }), { drift: DD, beats: [crash([30, 'fifth'], 0.7)] }),
    sp('throw', 'he', (A, t) => { const K = A.K; return mv(K.clone().add(v3(-4.5, 1.3, 3.5)), K.clone().add(v3(0, -0.4, 0)), K.clone().add(v3(-3.9, 1.1, 3.0)), K.clone().add(v3(0, -0.3, 0)), W(30, 'he'), W(30, 'threw'))(t); }, { drift: DS }),
    // (hunt3) the arc as its own cut on 'threw': a smooth wide onto the white-hot Door, the chunk coming down into it (the old single
    // shot whipped from Kyle to the Door in 0.2 s, past the Stomper's body)
    sp('arc', 'threw', (A, t) => mv(sq(-7.5, 4.2, 7.8), sq(2.5, 4.0, -7.5), sq(-7.0, 3.8, 6.6), sq(0.2, 2.6, -11.3), W(30, 'threw'), TM[31].start)(t), { drift: DF }),
  ] };
  // L31 "The Door exploded.": wide low from the side: the frame bursts into planks ON "exploded" (crash-in), dust, the lintel
  // stands; "White light hit my chest.": the light column bends across the square into Daniel's chest; he rises onto his toes.
  const PD31 = () => G(7.0, -5.5);
  LN[31] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); hood('short'); const te = W(31, 'exploded'); SET.wall20('shattered');
    SET.doorRig20(t, t < te ? { bulge: 1, hot: 1.3, leak: 4, rays: 1, gone: [2, 7, 11, 16] } : { explode: te, hot: 1.2, gone: [2, 7, 11, 16] });
    if (t > te) SET.dust20(sq(0, 0.6, -11), t - te, { n: 18, r: 4, size: 2.4, rise: 1.6, life: 2.4, layer: 'wood', seed: 4 });
    holdKyle(t, sq(15, 14, 3)); const toe = sm(W(31, 'hit') - 0.1, W(31, 'chest') + 0.2, t);
    st('dan', PD31(), sq(0, 2, -12), t, toe > 0.1 ? 'huge' : 'fright', { pose: { armsUp: 0.4 * toe } });
    if (toe > 0.01) { CH.dan.g.position.y += 0.18 * toe; SET.column20(1, MAP.DoorLight, chest('dan'), t, { bend: 1.5 }); }
    return {}; }, subs: [
    sp('boom', 0, (A, t) => mv(sq(10.5, 2.6, 3.5), sq(3.6, 2.7, -9), sq(10.0, 2.7, 2.8), sq(3.4, 2.7, -9), TM[31].start, W(31, 'white'))(t), { drift: DS, beats: [crash([31, 'exploded'], 0.7)] }),   // (hunt3) over Daniel's shoulder onto the Door (the crash-in used to slide the lens past him: a cut-off sleeve at the frame edge)
    sp('beam', 'white', (A, t) => mv(sq(1.9, 2.4, 0.2), sq(6.0, 2.2, -6.6), sq(2.7, 2.2, -0.8), sq(6.2, 2.1, -6.6), W(31, 'white'), TM[32].start)(t), { drift: DS }),   // (hunt3) side-on, closer: the old lens sat in the fountain basin, Daniel ~5 % of frame
  ] };
  // L32 THE GROW (1x -> 25x, cast20 grow20: tiptoe, hoodie short -> fit -> CROP, glasses scale): "And I grew.": low, tilting up as
  // he rises; "Past the roofs.": the roofline at his waist; "Past the Stompers.": wide from the south, his head clears the
  // grab Stomper's head (the size beat, BEFORE the joke); "My hoodie became a crop top.": the crop top + belly (crash-in on "crop").
  const WR33 = () => sq(17, 21, 0);   // the fist raised into giant Daniel's LEFT-hand reach (shoulder ~ (22.6, 39, -6), arm ~19.5 m)
  const PG = () => G(8.0, -6.0), gK = t => sm(W(32, 'and') - 0.05, W(32, 'stompers') + 0.25, t);
  LN[32] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); SET.wall20('shattered'); SET.bunting20On = false; SET.doorRig20(t, { explode: W(31, 'exploded'), hot: 1.2, gone: [2, 7, 11, 16] });
    holdKyle(t, sq(15, 14, 3).lerp(WR33(), sm(W(32, 'past', 1), TM[33].start, t))); if (CH.v29.setFace) CH.v29.setFace('amazed');
    const k = gK(t); const r = SET.grow20('dan', PG(), faceTo(PG(), sq(4, 1, 40)), k, t, { face: k > 0.9 ? 'sheepish' : undefined }); hood(k < 0.18 ? 'short' : t < W(32, 'crop') - 0.05 ? 'fit' : 'crop', { rig: false });
    chk('grow' + tag, 'k', k.toFixed(2), 's', r && r.s && r.s.toFixed(1), 'box', (() => { const b = new THREE.Box3().setFromObject(CH.dan.g); return [b.min.x - MAP.Sq.x, b.max.x - MAP.Sq.x, b.min.z - MAP.Sq.z, b.max.z - MAP.Sq.z, b.max.y].map(x => x.toFixed(1)).join(','); })());
    return { H: head('dan') }; }, subs: [
    sp('grew', 0, (A, t) => { const r = mv(sq(-15, 1.8, 15), sq(8, 5, -6), sq(-16, 2.4, 16.5), sq(8, 5, -6), TM[32].start, W(32, 'past', 1))(t); if (A.H) r.L.y = Math.max(r.L.y, 0.72 * A.H.y + 0.5); return r; }, { drift: D0 }),   // (hunt3) the tilt follows his head up   // (hunt3) off the west row: the drift carried the old lens into a house footprint (the clamp put it on the roof)
    sp('stompers', 'past#1', (A, t) => mv(sq(-10, 3, 22), sq(13, 31, 0), sq(-9.5, 3.4, 21), sq(13, 33, 0), W(32, 'past', 1), W(32, 'my'))(t), { drift: DF }),   // (hunt3) off the south row (a roof overhang slid into the top of frame)
    sp('crop', 'my', (A, t) => mv(sq(2, 22, 26), sq(8, 36, -6), sq(1.5, 23, 24.5), sq(8, 36.5, -6), W(32, 'my'), TM[33].start)(t), { drift: DF, beats: [crash([32, 'crop'], 0.86)] }),
  ] };
  // L33 "I plucked Kyle out with two fingers.": the giant's right hand at the fist, Kyle pinched out (hanging from the fingertips);
  // "Threw that Stomper over the mountain.": wide from the south-west: the Stomper tumbles over the ridge, a dust plume beyond.
  const GIANT = (t, o = {}) => { const r = SET.grow20('dan', PG(), faceTo(PG(), sq(4, 1, 40)), 1, t, { face: o.face || 'brave' }); return r; };
  LN[33] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); SET.wall20('shattered'); SET.bunting20On = false; SET.doorRig20(t, { explode: W(31, 'exploded'), hot: 1.2, gone: [2, 7, 11, 16] });
    GIANT(t);
    if (tag === 'pluck') { const tp = W(33, 'fingers'); const wr = WR33(); SET.stompHoldAt20(ST[0], { p: GS(), yaw: GSY, t, wrist: wr, kid: t < tp ? 'v29' : null, open: sm(tp - 0.2, tp + 0.1, t) });
      const cv = SET.stompCavity20(ST[0], 'R'); const X = t < tp ? cv.p.clone().add(v3(-1.0, 3.0 + 6 * (1 - sm(TM[33].start, W(33, 'kyle'), t)), -0.3)) : cv.p.clone().add(v3(-1.0, 3.0, -0.3).lerp(v3(-2.5, 6.0, 4), sm(tp, tp + 0.6, t))); SET.reach2('dan', 'ArmL', X);   // his LEFT hand (the Stomper side) CH.dan.setFace && CH.dan.setFace('brave');
      if (t >= tp) { const h = SET.hand('dan', 'ArmL'); hangHand('v29', h.clone().add(v3(0, -0.4, 0)), PI / 2, t, 'amazed', 'ArmR'); SET.role20('v29', 'brick'); }
      else { SET.role20('v29', 'brick'); if (CH.v29.setFace) CH.v29.setFace('amazed'); }
      return { cv: cv.p.clone(), K: head('v29') }; }
    const tt = W(33, 'threw'); SET.stompThrown20(ST[0], { t: t - tt, from: sq(14, 26, -2), to: sq(10, SET.ridgeY(10, -330), -330), dur: 2.6, apex: 70 });
    SET.throw20('dan', null, null, sm(tt - 0.3, tt + 0.4, t), t, { armOnly: true });
    st('v29', G(-6, 10), sq(-1, 10, -4), t, 'amazed', { role: 'brick' }); return {}; }, subs: [
    sp('pluck', 0, (A, t) => { const c = A.cv || sq(17, 20, 3.5);   // (hunt3) wide (his face + hand + the fist) pushing in to Kyle pulled out on 'fingers'
      const k = eio((t - TM[33].start) / Math.max(0.1, W(33, 'fingers') + 0.25 - TM[33].start));
      return { P: c.clone().add(v3(-4, -4, 38)).lerp(c.clone().add(v3(-3, 4, 13)), k), L: c.clone().add(v3(0, 4, 0)).lerp(c.clone().add(v3(0, 2.5, 0)), k) }; }, { drift: DF }),
    sp('throw', 'threw', (A, t) => mv(sq(-6, 25, 55), sq(6, 30, -60), sq(-5, 26, 52), sq(6, 40, -120), W(33, 'threw'), TM[34].start)(t), { drift: DF }),   // (hunt3) high + far over the south row: the whole giant + the Stomper's arc (his head was cut by the top edge)
  ] };
  // L34 "The other four looked at me. At each other. And ran.": the four on the meadow look UP at the giant, at each other, turn and
  // RUN up the mountain arms pumping (the comedy run). Wide past the giant (screen right), the ridge + the full moon.
  const RUN34 = [[-30, -60], [-10, -66], [12, -62], [32, -58]];
  const run34 = t => { ST.forEach(s => (s.visible = false)); RUN34.forEach(([x, z], k) => SET.stompLookRun20(ST[k + 1 > 4 ? k : k + 1], { p: R(x, z), yaw: 0, t: t - W(34, 'the') + 0.1 + k * 0.17, up: head('dan'), other: sq(x + (k % 2 ? -20 : 20), 22, z), tOther: W(34, 'at', 1) - W(34, 'the') + 0.1, tTurn: W(34, 'and') - W(34, 'the') - 0.3 })); };
  LN[34] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { SET.marks20('night3', { walk: false }); SET.wall20('shattered'); SET.bunting20On = false; SET.doorRig20(t, { explode: W(31, 'exploded'), hot: 1.2, gone: [2, 7, 11, 16] });
    GIANT(t); run34(t); st('v29', G(-6, 10), sq(-1, 10, -4), t, 'amazed', { role: 'brick' }); return {}; }, subs: [
    sp('look', 0, (A, t) => mv(sq(-27, 22, 36), sq(7, 17, -44), sq(-26, 22.5, 34), sq(7, 17.5, -44), TM[34].start, W(34, 'and'))(t), { drift: DF }),   // (hunt3) the giant (screen right, his face in) + the four on the meadow; the low lens showed only his hand
    sp('run', 'and', (A, t) => mv(sq(-26, 23, 34), sq(9, 24, -50), sq(-27, 24, 37), sq(11, 26, -60), W(34, 'and'), TM[35].start)(t), { drift: DF }),
  ] };
  // L35 "I didn't get nothing.": wide under the full moon: the 12-year-old giant in glasses + crop top where the wall used to be;
  // "My role was too big for the door.": the carving insert: the light traces the fifth figure up past the stone into a full GIANT;
  // "Mom was right. I grew into it.": back on him: sheepish grin, tugging the crop top down.
  const PW35 = () => G(0, -31);
  // the GiantTrace line drawing in warm gold (white read like a debug box): its cloned TraceGlow materials, set per frame
  const TRM = []; if (SET.door20) SET.door20.traverse(c => { if (c.isMesh && c.material && /TraceGlow/.test(c.material.name || '')) TRM.push(c.material); });
  const TR0 = TRM.map(m => ({ c: m.color && m.color.clone(), e: m.emissive && m.emissive.clone() }));
  const traceGold = on => TRM.forEach((m, k) => { if (on) { if (m.color) m.color.setHex(0xffc65a); if (m.emissive) m.emissive.setHex(0xffa830); }
    else { if (TR0[k].c) m.color.copy(TR0[k].c); if (TR0[k].e) m.emissive.copy(TR0[k].e); } });
  LN[35] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false)); SET.wall20('shattered'); SET.bunting20On = false;
    SET.doorRig20(t, { explode: W(31, 'exploded'), hot: 1.2, gone: [2, 7, 11, 16], trace: tag === 'trace' ? sm(W(35, 'my'), W(35, 'door') + 0.2, t) : tag === 'grin' ? 1 : 0 });
    traceGold(tag === 'trace' || tag === 'grin');
    const r = SET.grow20('dan', PW35(), PI, 1, t, { face: 'sheepish' });
    if (tag === 'grin') { const tg = sm(W(35, 'grew') - 0.3, W(35, 'grew') + 0.2, t); const hip = SET.torsoPt19('dan', 0, -0.75, -1.15); SET.reach2('dan', 'ArmR', hip.clone().add(v3(-4, 0, 0)).lerp(hip, tg * 0.6 + 0.4)); SET.reach2('dan', 'ArmL', hip.clone().add(v3(4, -2 * tg, 0))); }
    st('v29', G(-4, -6), sq(0, 30, -31), t, 'amazed', { role: 'brick' }); st('mia', G(-6.5, -4.5), sq(0, 30, -31), t, 'grin');
    return {}; }, subs: [
    sp('giant', 0, (A, t) => mv(sq(1.5, 2.4, 40), sq(0, 26, -29), sq(1.8, 2.6, 38), sq(0, 27, -29), TM[35].start, W(35, 'my'))(t), { drift: DF }),
    sp('trace', 'my', (A, t) => mv(sq(1.8, 2.0, 4.6), sq(0.5, 8.0, -12), sq(1.2, 2.4, 3.6), sq(0.5, 11.0, -12), W(35, 'my'), W(35, 'mom'))(t), { drift: DT }),   // (hunt3) front-on from the square: the traced GIANT outline rises off panel 5 in front of the real giant (the side lens read as skewed debug boxes)
    sp('grin', 'mom', (A, t) => mv(sq(8, 36, 12), sq(0, 42, -31), sq(7.5, 36.5, 10), sq(0, 42, -31), W(35, 'mom'), TM[36].start)(t), { drift: DT }),
  ] };
  // L36 MORNING (fsun, the pale full day moon): "Now I'm the wall.": wide from the square looking N: giant Daniel sitting cross-legged
  // just north of the wall line; "Kyle rides my shoulder.": closer: Kyle on his shoulder, offering him a tiny thermos.
  const PS36 = () => G(0, -40);
  LN[36] = { look: 'fsun', moon: 1, day: true, night: 0, stage: (t, tag) => { SET.marks20('morning'); SET.morning20(true); SET.bunting20On = false;
    hood('crop'); SET.sitCross20('dan', PS36(), PI, t, { s: 25 }); SET.role20('v29', 'brick'); SET.shoulderRide20('v29', 'dan', t, { offer: lerp(0.3, 0.8, sm(W(36, 'rides'), W(36, 'shoulder') + 0.3, t)) });
    return { K: head('v29') }; }, subs: [
    sp('wall', 0, (A, t) => mv(sq(-20, 3, 4), sq(0, 16, -40), sq(-19, 3.4, 2.5), sq(0, 17, -40), TM[36].start, W(36, 'kyle'))(t), { drift: DF }),
    sp('ride', 'kyle', (A, t) => mv(A.K.clone().add(v3(-9, 0.4, 11.5)), A.K.clone().add(v3(4.8, -0.4, 0)), A.K.clone().add(v3(-7.5, 0.3, 9.5)), A.K.clone().add(v3(4.3, -0.2, 0)), W(36, 'kyle'), TM[37].start)(t), { drift: DT }),   // (hunt3) close on Kyle: he read as a dot. (verify) the lens 6 m in front of Kyle sat against the giant's cheek (the frame was a beige slab of face + hair): now 3/4 front from his right side, Kyle on the shoulder (~9 % of the frame height) + the giant's face with glasses, slow push (any lens nearer Kyle frames only the cheek)
  ] };
  // L37 the NEW door, twice as big (fsun): "They built a new door.": from the south, the new door on the step; "Twice as big.": tilt
  // up its height (crowd at its foot for scale); "Last week, my little sister Mia...": Mia skips through it, no flash; "and it started
  // creaking": it CREAKS, a nail pops (PING) and spins onto the cobbles; HOLD 1 s on Mia's grin after the last word; then BLACK.
  const tC = () => W(37, 'creaking');
  LN[37] = { look: 'fsun', moon: 1, day: true, night: 0, stage: (t, tag) => { SET.marks20('morning'); SET.morning20(true);
    SET.newDoorRig20(t, { creak: sm(W(37, 'and') - 0.1, W(37, 'and') + 0.2, t) * (1 - sm(tC() + 0.6, tC() + 1.0, t)), pops: [{ k: 7, t0: tC() + 0.25, to: G(2.2, -6.5, 0.02), h: 1.2 }] });
    const ts = W(37, 'last'), u = sm(ts - 0.2, W(37, 'try') + 0.2, t); const p = G(0.1, lerp(-16.5, -7.6, u));
    if (t < W(37, 'try') + 0.2 && t > ts - 0.4) SET.skip20('mia', p, PI, 0, t); else st('mia', p, sq(1.2, 1.2, -2.6), t, 'grin');
    if (t > tC() + 0.2 && CH.mia) { const s = sm(tC() + 0.2, tC() + 0.5, t); CH.mia.P.Head && CH.mia.P.Head.rotateY(-0.5 * s); }
    [['v0', -5, -6], ['v3', 5.6, -9.2], ['mayor', -4.6, -8.0]].forEach(([id, x, z], j) => st(id, G(x, z), sq(0, 3, -12), t + j, 'happy'));
    return { p }; }, subs: [
    sp('new', 0, (A, t) => mv(sq(5.5, 2.2, -1.0), sq(0, 4.5, -12), sq(-2.6, 1.5, -2.6), sq(0, 8.5, -12), TM[37].start, W(37, 'last'))(t), { drift: DS }),
    sp('mia', 'last', (A, t) => { const p = A.p.clone().setY(G(0.1, -3).y), r = mv(p.clone().add(v3(0.5, 1.2, 4.6)), p.clone().add(v3(0, 1.0, -0.5)), p.clone().add(v3(0.9, 1.1, 4.0)), p.clone().add(v3(0, 1.0, 0)), W(37, 'last'), W(37, 'and'))(t);
      const zf = sq(0, 0, -4.8).z; if (r.P.z < zf) { const c = clamp((zf - r.P.z) / 3); r.P.y += 0.9 * c; r.L.y += 0.3 * c; r.P.z = zf; } return r; }, { drift: D0 }),   // (hunt3) lens on Mia's xz only (her y stepping onto the step popped the lens 1 frame); clamp south of the step (z -4.8, was -9 = ON the step: it filled half the frame)
    sp('ping', 'and', (A, t) => { const p = A.p; return mv(p.clone().add(v3(1.4, 1.35, 3.4)), p.clone().add(v3(0, 1.3, -0.6)), p.clone().add(v3(1.1, 1.3, 2.8)), p.clone().add(v3(0, 1.3, -0.6)), W(37, 'and'), tC() + 1.0)(t); }, { drift: DT }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl20.js)
  const LINES = [26, 37], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++)
    sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, li = i, spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      // the gap before a line's first word: staged + lensed by the act3 line that owns the tag
      if (!spec) { for (let j = i - 1; j >= LINES[0]; j--) { const q = LN[j].subs.find(x => x.tag === tag); if (q) { own = LN[j]; li = j; spec = q; SB = sub[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      SET.world20Reset(t); pre();
      const lk = own.lookOf ? own.lookOf(spec.tag) : own;
      look(lk.look, sq(0, 3, 0));
      SET.night20(lk.night || 0); SET.moon20(lk.moon || 1, lk.look === 'fsun' ? { day: true } : {}); SET.ridgeNight20(lk.look === 'fnight' ? 0.5 : 1); SET.doorLight20(0);
      SET.bunting20On = true;
      const A = own.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      { const g1 = Math.max(gy(P.x, P.z) ?? -1e9, SET.gy20(P.x, P.z)); if (P.y < g1 + 0.35) P.y = g1 + 0.35; }
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      SET.world20After(t);
      // THE END: 1 s hold on Mia's grin after "creaking", then black (in-world: a black card on the lens)
      if (li === 37 && t > TM[37].end + 1.0) { const Cm = E.camera; Cm.updateMatrixWorld(true); const f = v3(0, 0, -1).applyQuaternion(Cm.quaternion); BLACK.position.copy(Cm.position).addScaledVector(f, 0.3); BLACK.quaternion.copy(Cm.quaternion); BLACK.visible = true; BLACK.updateMatrixWorld(true); }
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','),
        'feet', ['dan', 'v29', 'mia'].filter(id => CH[id] && CH[id].g.visible).map(id => id + ' ' + (SET.footY(id) - gy(CH[id].g.position.x, CH[id].g.position.z)).toFixed(2)).join(' '));
    };
  }
  return { lines: LINES, shots, sub };
}
