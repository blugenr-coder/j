// s20 "I Was Too Big For The Door" - ACT 1 (lines 0-12 = docs/shotlist.md S01-S22): the hook (a kid mid-step through the Old
// Door with the RED flash, hard cut to the Stompers rising under the full moon), the flattened house + WELCOME mat, the Door gives
// four bodies (Brick / Stilt / Stretch / Puff, one power each), the Brick kids asleep in the wall (half moon), the carving (the
// fifth panel's giant feet), the bedroom hoodie, the birthday line (Kyle -> Brick), the BONK, Daniel out unchanged.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 12], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl20.js (the runnable shot list), self-contained (docs/ACT_NOTES.md: guarded world20 / roles20 / stompers20
// init, the per-frame world20Reset / look / moon / world20After as sl20.js's install).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds. Lenses are re-solved every frame and written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins,
// pushes, shakes) and drift ride on top.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { world20 } from './m20/world20.js';
import { roles20 } from './m20/roles20.js';
import { stompers20 } from './m20/stompers20.js';
import { home } from './sets.js';
const XG = {};
await Promise.all(['t18_pigeon', 't15_rock'].map(async n => { try { XG[n] = await new GLTFLoader().loadAsync(new URL(`../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('act1: no ' + n); } }));
export default function act1(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  if (!SET.world20Reset) world20(E, {}); if (!SET.role20) roles20(E); if (!SET.stompRig20) stompers20(E);
  if (SET.desatWorld) SET.desatWorld();
  const sq = SET.sq, MAP = SET.MAP, ST = SET.stompers20, gy = (x, z) => SET.gy(x, z);
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
  const WE = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.e ?? x.s + 0.3; throw new Error(`act1: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const UP = v3(0, 1, 0);
  const G = (x, z, dy = 0) => { const p = sq(x, 0, z); p.y = gy(p.x, p.z) + dy; return p; };          // a town point on the ground
  const R = (x, z, dy = 0) => { const p = sq(x, 0, z); p.y = SET.gy20(p.x, p.z) + dy; return p; };     // on the ridge / meadow
  const faceTo = (p, P) => Math.atan2(p.x - P.x, p.z - P.z);                                           // R6 ry so that p faces P
  const yawTo = (p, P) => Math.atan2(P.x - p.x, P.z - p.z);                                           // Stomper yaw (0 = +Z) to P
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT1', k, ...a); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const DOOR = { p: sq(0, 0.32, -12), ry: PI };   // the Old Door, front +Z (out to the square)
  const wallTopAt = x => { let best = null; for (const w of SET.walls20) { const b = new THREE.Box3().setFromObject(w); if (x >= b.min.x - 0.5 && x <= b.max.x + 0.5) best = b; } return best ? v3(x, best.max.y, best.max.z) : sq(x - MAP.Sq.x, 2.4, -28.4); };
  const gapsNear = (x, r = 14) => MAP.WallGaps.filter(p => Math.abs(p.x - sq(x, 0, 0).x) < r);
  const hood = (m, o) => SET.hoodie20(m, o || {});
  // ------------------------------------------------------------------------------------------------ props (detailed: GLB clones)
  const chunkSrc = n => { const g = E.G.t20_chunks; let r = null; if (g) g.scene.traverse(c => { if (!r && c.name === n) r = c; }); return r; };
  const cloneProp = (src, name, s = 1) => { if (!src) return null; const o = src.clone(true); o.name = name; o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); o.scale.multiplyScalar(s); o.visible = false; E.world.add(o); return o; };
  const BOULDER = cloneProp(XG.t15_rock && XG.t15_rock.scene, 'A1Boulder', 1);
  if (BOULDER) BOULDER.traverse(c => { if (c.isMesh && c.material && /dirt/i.test(c.material.name)) c.visible = false; });
  const PIGEON = cloneProp(XG.t18_pigeon && XG.t18_pigeon.scene, 'A1Pigeon', 1);
  const fitTo = (o, size) => { if (!o) return; o.scale.setScalar(1); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), s = b.getSize(v3()); o.scale.setScalar(size / Math.max(s.x, s.y, s.z, 1e-3)); o.userData.s = o.scale.x; };
  fitTo(BOULDER, 1.5); fitTo(PIGEON, 0.42); home(BOULDER, false); home(PIGEON, false);   // sets.js reset() hides them on every other act's frames too
  const pre = () => { for (const o of [BOULDER, PIGEON]) if (o) o.visible = false; for (const A of ARMS) for (const m of A) m.visible = false; if (SET.stompFX20) SET.stompFX20.shakeK = 1; };
  // a Stretch kid's arms to world targets. roles20's chain lives in the arm joint's frame and only extends along the rest axis (no
  // toL / toR), so a long reach is drawn here: per arm 10 segments (purple / dark purple bands, the hand in skin, the roles20
  // colours) laid in WORLD space from the shoulder to the target; the arm itself is aimed at the target (SET.reach2) and its own
  // chain shrunk into the shoulder.
  const ARMM = [new THREE.MeshStandardMaterial({ color: 0x8a4fd0, roughness: 0.75 }), new THREE.MeshStandardMaterial({ color: 0x6a36a8, roughness: 0.75 }), new THREE.MeshStandardMaterial({ color: 0xf2c9a8, roughness: 0.75 })];
  const BOXG = new THREE.BoxGeometry(1, 1, 1);
  const ARMS = [0, 1].map(a => Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(BOXG, ARMM[i === 9 ? 2 : i % 2]); m.castShadow = true; m.visible = false; m.name = `A1StretchArm${a}_${i}`; E.world.add(m); home(m, false); return m; }));
  const stretchTo = (id, toL, toR) => { SET.role20(id, 'stretch', { extL: 0.05, extR: 0.05 });
    [['ArmL', toL], ['ArmR', toR]].forEach(([k, tg], a) => { if (!tg) return; SET.reach2(id, k, tg); const J = CH[id].P[k], sg = k === 'ArmR' ? 1 : -1; CH[id].g.updateMatrixWorld(true);
      const o = J.localToWorld(v3(0.5 * sg, 0, 0)), d = tg.clone().sub(o), L = d.length(), u = d.clone().normalize(), q = new THREE.Quaternion().setFromUnitVectors(UP, u), w = 0.36 * CH[id].sc / 0.407, hl = w * 1.3, sl = Math.max(0.01, L - hl) / 9;
      ARMS[a].forEach((m, i) => { m.visible = true; m.quaternion.copy(q); m.position.copy(o).addScaledVector(u, i === 9 ? L - hl / 2 : sl * (i + 0.5)); m.scale.set(i === 9 ? w * 1.1 : w * 0.85, i === 9 ? hl : sl * 0.97, i === 9 ? w * 1.1 : w * 0.85); m.updateMatrixWorld(true); }); }); };
  // tip an R6 about a pivot (its feet): axis world, angle rad (the bowling pins, the flying Bricks)
  const tip = (id, pivot, axis, ang) => { const g = CH[id].g; const q = new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), ang);
    g.position.sub(pivot).applyQuaternion(q).add(pivot); g.quaternion.premultiply(q); g.updateMatrixWorld(true); };
  // hang an R6 by one hand (arm straight up) from a world grip point
  const hangHand = (id, grip, ry, t, f = 'happy', arm = 'ArmR') => { const ch = S(id, grip, ry, { t, face: f, calm: true, nostance: true });
    SET.aim(id, arm, PI - 0.15, 0, arm === 'ArmR' ? 0.12 : -0.12); SET.aim(id, arm === 'ArmR' ? 'ArmL' : 'ArmR', 0.4 + 0.2 * Math.sin(t * 3), 0, arm === 'ArmR' ? -0.4 : 0.4);
    SET.aim(id, 'LegL', 0.15 * Math.sin(t * 4), 0, 0); SET.aim(id, 'LegR', -0.15 * Math.sin(t * 4), 0, 0);
    ch.g.updateMatrixWorld(true); const h = SET.hand(id, arm); ch.g.position.add(grip.clone().sub(h)); ch.g.updateMatrixWorld(true); return ch; };
  // the night / look switch per line (+ the moon phase); lookOf(tag) overrides per sub-shot
  const NIGHT = (moon, marks) => ({ look: 'fnight', moon, night: 1, marks });
  const DAY = marks => ({ look: 'fday', moon: 0, night: 0, marks });
  // a Stomper's footstep times (action-local) for the walk params, so a step can be put ON a word
  const firstStep = o => { const s = SET.stompSteps20(o, 8); return s.length ? (typeof s[0] === 'number' ? s[0] : s[0].t) : 0.6; };

  // ================================================================================================ ACT 1 (lines 0-12)
  // L0 THE HOOK. Frame 0 MID-ACTION: kid v30 mid-stride through the Old Door (walk k 0.5), the RED flash already up (0.35); he comes
  // out a BRICK kid and throws both fists up on "body"; the dormant Stompers already sit on the ridge behind the Door. "So": HARD
  // CUT to the night crest, FULL moon: three Stompers stand up (crouch 1 -> 0, cracks 0.3 -> 1.6). "the Stompers": closer, the
  // middle one takes its first step down: the foot lands ON "come" (shake + dust).
  const HOOKM = () => SET.S20.MARKS.hook;
  const hookLens = (d, up, L) => { const [mx, mz] = HOOKM()[1]; const a = 21 * PI / 180, lx = mx + Math.sin(a) * d, lz = mz + Math.cos(a) * d, cy = SET.ridgeY(mx, mz);
    return { P: sq(lx, Math.max(cy + up, SET.ridgeY(lx, lz) + 3), lz), L: sq(mx - 4, cy + L, mz) }; };
  const rise0 = t => { SET.marks20('hook', { glow: 1.6 }); HOOKM().forEach(([x, z], k) => { const p = R(x, z); SET.stompRise20(ST[k], { p, yaw: (k - 1) * 0.2, t: t - W(0, 'body') + 0.15 + 0.2 * k, dur: 1.5 }); }); };
  const WK0 = () => { const [x, z] = HOOKM()[1]; return { from: R(x, z), yaw: 0.05, speed: 3.0, step: 4.0 }; };
  LN[0] = { lookOf: tag => (tag === 'hook' ? DAY('day1') : NIGHT(1, null)), stage: (t, tag) => {
    if (tag === 'hook') { SET.marks20('day1');
      const k = clamp(0.5 + t / 2.4); SET.walkThrough20('v30', DOOR, k, t, { face: k < 1 ? 'brave' : 'proud' });
      if (k >= 1) { const p = DOOR.p.clone().add(v3(0, 0, 1.8)); p.y = gy(p.x, p.z); st('v30', p, sq(2.6, 1.5, -6), t, 'proud', { role: 'brick', pose: { armsUp: sm(W(0, 'changes') - 0.15, W(0, 'changes') + 0.25, t) } }); }
      else { SET.role20('v30', t > 0.25 ? 'brick' : null); SET.groundFeet('v30'); }
      SET.roleFlash20(sq(0, 1.5, -11.5), 'brick', 0.35 + t / 1.1);
      ['k1', 'k2', 'k4', 'k5', 'dan'].forEach((id, j) => st(id, G(0.25 * (j % 2 ? 1 : -1), -14.6 - 1.15 * j), sq(0, 1, 0), t + j, j === 4 ? 'wow' : 'happy'));
      return {}; }
    rise0(t);
    if (tag === 'step') { const o = WK0(), f1 = firstStep(o); SET.stompWalk20(ST[1], { ...o, t: t - W(0, 'come', 1) + f1 }); }
    return {}; }, subs: [
    sp('hook', 0, (A, t) => mv(sq(3.4, 1.7, -4.6), sq(0, 2.0, -11.5), sq(2.8, 1.6, -5.6), sq(0, 1.9, -11.5), 0, W(0, 'body'))(t), { drift: DD }),
    sp('rise', 'body', (A, t) => { const a = hookLens(58, 12, 21), b = hookLens(50, 11, 22); return mv(a.P, a.L, b.P, b.L, W(0, 'body'), W(0, 'the', 1))(t); }, { drift: DF }),
    sp('step', 'the#1', (A, t) => { const a = hookLens(40, 5.5, 14), b = hookLens(36, 5.0, 14); return mv(a.P, a.L, b.P, b.L, W(0, 'the', 1), TM[1].start)(t); },
      { drift: DF, beats: [crash([0, 'stompers'], 0.7, { dur: 0.22 })] }),
  ] };
  // L1 "Rock giants. One stepped on a house." (day, the memory): a Stomper in the square STOMPS its three-toed block foot down on
  // the west-row house (it is the flattened slab now); "Only": a slow push down to the WELCOME mat poking out of the slab.
  const STOMP1 = { p: sq(-35, 0.02, -18.5), yaw: PI / 2 };
  LN[1] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1');
    if (tag === 'stomp') SET.stompStomp20(ST[3], { ...STOMP1, t: t - W(1, 'stepped') + 0.9, at: 0.9, side: 'R' });
    return {}; }, subs: [
    sp('stomp', 0, (A, t) => mv(sq(-11.0, 2.5, -9.8), sq(-33, 8.5, -19), sq(-12.3, 2.2, -11.2), sq(-33, 7.2, -19), TM[1].start, W(1, 'only'))(t), { drift: DS, beats: [crash([1, 'stepped'], 0.7)] }),
    sp('mat', 'only', (A, t) => { const M = MAP.WelcomeMat.clone(); return mv(sq(-20.5, 8.6, -13.0), sq(-31, 0.4, -18), sq(-25.2, 2.0, -14.5), M, W(1, 'only'), TM[2].start)(t); }, { drift: DT }),
  ] };
  // L2 "The Door gives you one of four bodies." Four kids step through one after another; each gets its body ON its flash:
  // red (Brick, 'one'), green (Stilt, 'of'), purple (Stretch, 'four'), yellow (Puff, 'bodies'); the ones already out step aside
  // to the fan spots in front of the Door. Wide from the south, the ridge + the dormant Stompers over the arch.
  const ROLE2 = [['v28', 'brick', 'one', [-3.6, -8.4], {}], ['v33', 'stilt', 'of', [-1.5, -9.4], { leg: 8.4 }], ['v34', 'stretch', 'four', [1.8, -8.0], { extL: 1.6, extR: 1.6 }], ['v35', 'puff', 'bodies', [4.2, -8.8], { float: 0.4 }]];
  LN[2] = { ...DAY('day1'), stage: (t) => { SET.marks20('day1');
    for (const [id, role, w, [x, z], ro] of ROLE2) { const tw = W(2, w), k = clamp(0.5 + (t - tw) / 0.8);
      const ro2 = role === 'stilt' ? { ...ro, leg: lerp(0.95, ro.leg, sm(0.74, 1.0, k)) } : ro;
      if (k < 1) { SET.walkThrough20(id, DOOR, k, t, { face: 'brave' }); SET.role20(id, k > 0.62 ? role : null, ro2); SET.groundFeet(id); }
      else { const u = sm(tw + 0.3, tw + 0.85, t), ex = DOOR.p.clone().add(v3(0, 0, 1.8)), p = ex.lerp(G(x, z), u); p.y = gy(p.x, p.z);
        st(id, p, sq(3.2, 2, 0), t, 'proud', { role, ro: { ...ro, bob: 1, t } }); }
      SET.roleFlash20(sq(0, 1.5, -11.4), role, (t - tw + 0.15) / 0.75); }
    return {}; }, subs: [
    sp('door', 0, (A, t) => mv(sq(2.6, 2.9, 1.8), sq(0, 4.6, -10.5), sq(1.9, 2.8, 0.6), sq(0, 4.9, -10.5), TM[2].start, TM[3].start)(t), { drift: DS }),
  ] };
  // L3 "Red is Brick. Boulders bounce off." A Brick kid (v28) proud in the square; "Boulders": a boulder flies in from the left and
  // smashes on his shoulder ON "bounce" (crash-in), crumbling to gravel; he brushes off his shoulder.
  const P3 = () => G(9, -4);
  LN[3] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); const p = P3(), tb = W(3, 'bounce');
    const ch = st('v28', p, sq(14, 1, 0), t, t > tb + 0.35 ? 'proud' : 'brave', { role: 'brick' });
    if (t > tb + 0.3) { SET.reach2('v28', 'ArmL', SET.torsoPt19('v28', 1, 1, -1).add(v3(0, 0.15 * Math.sin(t * 11), 0))); }
    const sh = SET.torsoPt19('v28', 1, 1, 0).add(v3(0, 0.35, 0));
    if (BOULDER && t < tb && t > tb - 0.9) { const u = 1 - (tb - t) / 0.9, A = sh.clone().add(v3(-9, 4, -6)); BOULDER.position.copy(A.lerp(sh, u)); BOULDER.position.y += 2.2 * Math.sin(PI * u);
      BOULDER.rotation.set(u * 5, u * 3, 0); BOULDER.visible = true; }
    if (t >= tb) { SET.debris20(sh, t - tb, { n: 14, kinds: ['ChRock', 'ChGravel', 'ChStone'], speed: 5, up: 3, dir: v3(0.7, 0.35, -1), seed: 3 }); SET.dust20(sh, t - tb, { n: 8, r: 1.2, size: 1.0, rise: 0.8, life: 1.4, seed: 5 }); }
    return { p }; }, subs: [
    sp('bounce', 0, (A, t) => mv(sq(12.9, 2.0, -0.2), sq(8.7, 1.65, -4.1), sq(12.4, 1.95, -0.8), sq(8.7, 1.6, -4.1), TM[3].start, W(3, 'bounce'))(t), { drift: D0, beats: [crash([3, 'bounce'], 0.72)] }),
  ] };
  // L4 "Green is Stilt. You step over houses." The Stilt kid (v33, legs 12 m, the hip at 12 m) in the square 11 m in front of the
  // 2-storey house at (-33, -6) (roof 8.2); "You": he swings his leg up and OVER its roof line (the foot ends at 9 m, above the
  // porch, the whole leg above the roof height: a straight R6 leg cannot really straddle a house). Low from the SE, looking up.
  // (hunt: the old pose at (-26, 7.5) put the raised leg INTO the 3-storey house at (-33, 6), roof 11.95.) The swing keeps the foot
  // out of the house: while the foot is below 8.6 m it stays east of the porch (x > -27.5).
  const P4 = () => G(-15.5, -6.0);
  LN[4] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); const p = P4();
    const u = sm(W(4, 'you') - 0.15, W(4, 'over') + 0.2, t), b = 0.04 * Math.sin(t * 2.4);
    const ch = S('v33', p, -PI / 2, { t, face: u > 0.3 ? 'proud' : 'happy', calm: true, nostance: true }); SET.role20('v33', 'stilt', { leg: 12 });
    SET.aim('v33', 'LegL', -1.3 * u + b * (1 - u), 0, 0); SET.aim('v33', 'LegR', 0.05 * u - b * (1 - u), 0, 0); SET.aim('v33', 'ArmL', 0.6 * u, 0, -0.45); SET.aim('v33', 'ArmR', -0.7 * u, 0, 0.45);   // aim pitch < 0 = forward
    SET.groundFeet('v33'); return { p }; }, subs: [
    sp('over', 0, (A, t) => mv(sq(-9.0, 1.3, 11.4), sq(-23, 7.2, -6.5), sq(-10.4, 1.4, 10.2), sq(-24, 8.2, -6.5), TM[4].start, TM[5].start)(t), { drift: DS }),
  ] };
  // L5 "Purple is Stretch. Rubber arms catch babies." (hunt: restaged near the balcony; from 42 m away the toddler was a speck.)
  // The toddler wobbles on the east balcony, slips off on "Stretch" and falls; the Stretch kid (v34), 8 m away on the cobbles,
  // shoots both arms on "Rubber" and catches him mid-air ON "catch", then reels him in. Profile from the north-west: balcony left, kid right (a lamp post sits south of them).
  const P5 = () => G(22.0, 9.0), TS5 = () => W(5, 'is'), TF5 = () => W(5, 'catch') - 0.6,
    TOD5 = t => { const B5 = MAP.Balcony.clone(), tc = W(5, 'catch'), ts = TS5(), tf = TF5(); if (t < ts) return B5.clone().add(v3(-0.3, 0.05, 0));
      if (t < tf) return B5.clone().add(v3(-0.3 - 0.9 * sm(ts, tf, t), 0.05, 0));
      const tt = Math.min(t, tc) - tf, p = B5.clone().add(v3(-1.2 - 0.9 * tt, 0.05 - 0.5 * 9.8 * 0.85 * tt * tt, 0));
      if (t > tc) { const v = eio((t - tc) / 0.9); p.lerp(P5().add(v3(0.9, 0.75, -0.45)), v); } return p; };
  LN[5] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); const p = P5(), tf = W(5, 'rubber'), tc = W(5, 'catch');
    const tp = TOD5(t); if (CH.tod) { const onB = t < TF5(), ch = S('tod', tp.clone(), -PI / 2, { t, face: t < TS5() ? 'happy' : t < tc ? 'huge' : 'happy', calm: true, nostance: true, pose: {} });
      if (onB) { SET.aim('tod', 'ArmL', 0.6 + 0.5 * Math.sin(t * 9), 0, -0.6); SET.aim('tod', 'ArmR', 0.6 - 0.5 * Math.sin(t * 9), 0, 0.6); const b = tp.clone(); b.y = MAP.Balcony.y - 0.05; ch.g.position.copy(b); SET.groundFeet('tod', () => b.y); }
      else { SET.aim('tod', 'ArmL', 2.6, 0, -0.4); SET.aim('tod', 'ArmR', 2.6, 0, 0.4); } }
    const k = sm(tf + 0.05, tc - 0.05, t);
    st('v34', p, MAP.Balcony, t, t < tf ? 'fright' : 'brave', { role: 'stretch', ro: { extL: 1.3, extR: 1.3 } });
    const sh = chest('v34'), toL = sh.clone().lerp(tp.clone().add(v3(0, 0.45, -0.3)), k), toR = sh.clone().lerp(tp.clone().add(v3(0, 0.45, 0.3)), k);
    if (k > 0.02) stretchTo('v34', toL, toR);   // roles20 / cast20 role20 arms are drawn in act1: aim each arm (reach2) and lay the segments to the target
    return { p, tp }; }, subs: [
    sp('catch', 0, (A, t) => { const tc = W(5, 'catch'), mid = v3(A.p.x + 0.33 * (MAP.Balcony.x - A.p.x), 2.9, A.p.z + 0.33 * (MAP.Balcony.z - A.p.z)), Lk = mid.clone().lerp(A.tp.clone().add(v3(0, 0.3, 0)), 0.25 + 0.25 * sm(tc - 0.3, tc + 0.6, t));
      const P = sq(19.2, 2.2, -1.8).lerp(sq(20.0, 2.4, -0.5), eio((t - TM[5].start) / (TM[6].start - TM[5].start))); return { P, L: Lk }; },
      { drift: DS, beats: [crash([5, 'catch'], 0.88)] }),
  ] };
  // L6 "Yellow is Puff. You float little kids onto roofs." The Puff kid (v35) balloons ON "Puff" (ball 1 -> 2.5); "You": she floats
  // up beside the west-row house (z 6) with the three little kids hanging hand in hand under her, and sets them on the flat roof.
  const ROOF6 = () => { const r = MAP.Roofs.reduce((a, b) => (Math.abs(b.p.z - sq(0, 0, 6).z) + Math.abs(b.p.x - sq(-33, 0, 0).x) < Math.abs(a.p.z - sq(0, 0, 6).z) + Math.abs(a.p.x - sq(-33, 0, 0).x) ? b : a)); return r.p; };
  LN[6] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); const p = G(-22.5, 6.5), tp = W(6, 'puff'), tu = W(6, 'you'), ton = W(6, 'roofs');
    const ball = lerp(1, 2.5, sm(tp - 0.1, tp + 0.4, t)), fl = lerp(0, ROOF6().y - p.y + 1.0, sm(tu, ton, t)), side = lerp(0, -4.2, sm(tu + 0.5, ton + 0.3, t));
    const pp = p.clone().add(v3(side, 0, 0)); pp.y = gy(pp.x, pp.z);
    const ch = st('v35', pp, sq(-14, 4, 13), t, 'happy', { role: 'puff', ro: { ball, float: fl + 0.12 * Math.sin(t * 2.2), bob: 1, t }, noGround: true });
    SET.groundFeet('v35', () => pp.y + fl + 0.12 * Math.sin(t * 2.2));
    const kids = ['lk1', 'lk2', 'lk3'].filter(id => CH[id]); const roofY = ROOF6().y;
    if (t < tu + 0.1) kids.forEach((id, j) => { const q = G(-21.0 + 0.9 * j, 4.4 + 0.3 * j); st(id, q, sq(-14, 1, 13), t + j, 'happy', { pose: { waveR: 1 } }); });
    else if (t < ton + 0.2) { const h = SET.hand('v35', 'ArmR'); let g = h; kids.forEach((id, j) => { const c = hangHand(id, g, PI / 2 + 0.3, t + j, 'happy', 'ArmR'); g = SET.hand(id, 'ArmL'); SET.aim(id, 'ArmL', 0.6, 0, -0.9); g = SET.hand(id, 'ArmL'); }); }
    else kids.forEach((id, j) => { const q = ROOF6().clone().add(v3(3.6 - 1.0 * j, 0, 1.6 + 0.6 * j)); st(id, q, sq(-14, 1, 13), t + j, 'happy', { pose: { cheer: 1 }, noGround: true }); SET.groundFeet(id, () => roofY); });
    return { p }; }, subs: [
    sp('float', 0, (A, t) => mv(sq(-10.5, 2.6, 9.5), sq(-22.5, 3.6, 6.5), sq(-17.5, 14.0, 12.5), sq(-29.5, 12.4, 7.2), TM[6].start, TM[7].start)(t), { drift: DS }),
  ] };
  // L7 "Brick kids are our wall. They sleep standing up." Night (the "always" gag, HALF moon): a slow track along the wall, the
  // Brick kids standing IN its gaps; "They": closer on two, eyes shut, heads nodding, a pigeon on one head.
  const SLEEP7 = ['v28', 'v30', 'v31'];
  const sleepers = t => { const g = gapsNear(-8, 16); g.forEach((p, k) => { const id = SLEEP7[k]; if (!id) return; const ch = st(id, p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'snore', { role: 'brick', ry: PI });
      if (ch) { const n = 0.12 * Math.max(0, Math.sin(t * 1.3 + k * 1.7)); ch.P.Head && ch.P.Head.rotateX(-n); } });
    if (PIGEON && CH[SLEEP7[0]] && g.length) { const h = head(SLEEP7[0]); PIGEON.position.copy(h.add(v3(0, 0.5, 0))); PIGEON.rotation.set(0, 0.6 + 0.2 * Math.sin(t * 1.7), 0); PIGEON.visible = true; }
    return g; };
  LN[7] = { ...NIGHT(0.5, 'night1'), stage: (t) => { SET.marks20('night1'); const g = sleepers(t); chk('gaps7', g.map(p => (p.x - MAP.Sq.x).toFixed(0)).join(',')); return {}; }, subs: [
    sp('snore', 0, (A, t) => { const g = gapsNear(-8, 16), c = g.length ? g[0].clone() : sq(-15, 0, -29); return mv(c.clone().add(v3(4.6, 2.6, 6.4)), c.clone().add(v3(1.2, 1.6, 0)), c.clone().add(v3(1.3, 1.9, 2.9)), c.clone().add(v3(0, 1.75, 0)), TM[7].start, W(7, 'they') + 0.4)(t); }, { drift: DS }),
  ] };
  // L8 PLANT 1, the carving: "Above the Door": tilt up the Door to the lintel, the four bodies; "and": a slow push onto the FIFTH
  // panel (only two giant feet, cut off by the top edge) and HOLD; "The carver": the old woman beside the Door shrugs at the lens.
  const P5C = () => (MAP.DoorCarve ? MAP.DoorCarve[5].clone() : sq(1.72, 4.97, -11.5));
  LN[8] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1');
    if (tag === 'shrug' && CH.gma) { const p = G(-2.4, -9.6); st('gma', p, sq(-0.8, 1.6, -4.2), t, 'happy', { pose: { scared: 0 } }); const s = sm(W(8, 'carver'), W(8, 'carver') + 0.3, t) * (1 - sm(W(8, 'room') + 0.2, W(8, 'room') + 0.6, t));
      SET.aim('gma', 'ArmL', 0.95 * s, 0, -0.38 * s); SET.aim('gma', 'ArmR', 0.95 * s, 0, 0.38 * s); CH.gma.P.Head && CH.gma.P.Head.rotateZ(0.15 * s); }
    return {}; }, subs: [
    sp('tilt', 0, (A, t) => mv(sq(0.6, 1.8, -4.8), sq(0, 2.2, -12), sq(0.5, 3.2, -6.4), sq(0, 4.9, -11.6), TM[8].start, W(8, 'and'))(t), { drift: DT }),
    sp('feet', 'and', (A, t) => { const c = P5C(); return mv(sq(1.1, 4.2, -8.6), c.clone().add(v3(-0.1, 0.05, 0)), sq(1.5, 4.7, -9.9), c.clone().add(v3(0, 0.1, 0)), W(8, 'and'), W(8, 'feet') + 0.2)(t); }, { drift: 0 }),
    sp('shrug', 'the#1', (A, t) => mv(sq(-0.6, 1.7, -3.9), sq(-2.2, 2.0, -9.8), sq(-0.8, 1.72, -4.6), sq(-2.3, 2.0, -9.8), W(8, 'the', 1), TM[9].start)(t), { drift: D0 }),
  ] };
  // L9 PLANT 2, the bedroom (froom): "I'm Daniel": Daniel before the standing mirror, flat face; "Mom": Mom holds the huge hoodie up
  // against him (sleeves a foot past his hands, hem mid-thigh), over the mirror's shoulder: both + their reflection; "You'll":
  // closer, Mom beams on "grow".
  const MR = () => MAP.Mirror20, BF = () => MAP.BedroomFloor20;
  LN[9] = { look: 'froom', moon: 0, night: 0, indoor: true, stage: (t, tag) => { hood('baggy'); const M = MR(); if (!M) return {};
    st('dan', M.dan, M.p, t, 'flat'); SET.momHoodie20('mom', 'dan', t, { face: t > W(9, 'grow') - 0.2 ? 'happy' : 'happy' }); return {}; }, subs: [
    sp('mom', 0, (A, t) => { const M = MR(), f = BF(), Lk = head('dan').lerp(head('mom'), 0.4).add(v3(0, -0.2, 0)); return mv(v3(M.p.x + 0.2, f + 1.6, M.p.z + 0.4), Lk, v3(M.p.x + 0.32, f + 1.6, M.p.z + 0.3), Lk, TM[9].start, W(9, "you'll"))(t); }, { drift: DT }),
    sp('grow', "you'll", (A, t) => { const M = MR(), f = BF(), Lk = head('dan').lerp(head('mom'), 0.45).add(v3(0, -0.08, 0)); return mv(v3(M.p.x + 0.3, f + 1.6, M.p.z + 0.45), Lk, v3(M.p.x + 0.4, f + 1.6, M.p.z + 0.4), Lk, W(9, "you'll"), TM[10].start)(t); }, { drift: DT }),
  ] };
  // L10 the birthday (banners, bunting, a crowd; Mia waving): "On my birthday, Kyle went first": the line from the side, Kyle steps
  // through; "Brick": RED flash, Kyle 3/4 front (crash-in), cracks his brick knuckles with gravel ON "Cracking".
  const LINE10 = ['k1', 'k2', 'k3', 'k6', 'k4', 'dan'];
  const queue = (t, n0 = 0) => LINE10.slice(n0).forEach((id, j) => st(id, G(0.15 * ((j % 2) ? 1 : -1), -14.6 - 1.1 * j), sq(0, 1, -12), t + j, id === 'dan' ? 'normal' : 'happy'));
  const crowd = (t, f = 'happy', o = {}) => { [['v0', -5.5, -3], ['v3', -3.8, -1.6], ['v6', 4.6, -2.4], ['v9', 6.2, -4.5], ['k7', -6.8, -5.5], ['v12', -1.4, 0.6]].forEach(([id, x, z], j) => { if (!CH[id]) return;
      if (o.laugh) SET.laugh20(id, G(x, z), faceTo(G(x, z), G(0, -6.5)), t + j * 0.31); else st(id, G(x, z), sq(0, 1, -10), t + j, f); });
    if (CH.mia && !o.noMia) st('mia', G(-4.6, -8.6), sq(0, 1, -4), t, o.laugh ? 'laugh' : 'grin', { pose: { waveR: o.laugh ? 0 : 1 } }); };
  LN[10] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); SET.banners20On = true; hood('baggy');
    const tk = W(10, 'brick'), k = clamp(0.5 + (t - tk) / 0.8);
    if (k < 1) { SET.walkThrough20('v29', DOOR, k, t, { face: 'smirk' }); SET.role20('v29', k > 0.6 ? 'brick' : null); SET.groundFeet('v29'); }
    else { const p = G(0.9, -8.6); SET.crackKnuckles20('v29', p, faceTo(p, sq(3.8, 1, -3.8)), t, { t0: [W(10, 'cracking'), W(10, 'knuckles')] }); SET.role20('v29', 'brick'); SET.groundFeet('v29'); }
    SET.roleFlash20(sq(0, 1.5, -11.4), 'brick', (t - tk + 0.15) / 0.75);
    queue(t); crowd(t); return {}; }, subs: [
    sp('line', 0, (A, t) => mv(sq(-7.6, 2.4, -17.6), sq(0, 1.6, -14.6), sq(-7.0, 2.3, -16.8), sq(0, 1.6, -14.4), TM[10].start, W(10, 'brick'))(t), { drift: DS }),
    sp('brick', 'brick', (A, t) => mv(sq(3.6, 1.8, -4.2), sq(0.9, 1.7, -8.6), sq(3.2, 1.75, -4.8), sq(0.9, 1.65, -8.6), W(10, 'brick'), TM[11].start)(t), { drift: D0, beats: [crash([10, 'brick'], 0.72)] }),
  ] };
  // L11 PLANT 3 the BONK: "Then me": Daniel last in line, the kids ahead all taller; "Shortest kid in line": side-on, the queue;
  // "I": side-on WIDE, the arch towering 1.4 m over his head... BONK on "bonked" (crash-in): head snaps back, glasses fly, dust.
  const tB = () => W(11, 'bonked'), bonkK = t => clamp(0.5 + (t - tB()) / 3.6);   // hunt: slower, so L12 picks him up in the doorway (he used to walk out twice)
  LN[11] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy');
    if (tag === 'short') { LINE10.slice(0, 5).forEach((id, j) => st(id, G(0.15 * ((j % 2) ? 1 : -1), -14.6 - 1.1 * j + (tag === 'then' ? 0 : 0)), sq(0, 1, -12), t + j, 'happy'));
      const p = G(0.1, -14.6 - 1.1 * 5 - 1.4 + 1.4 * sm(TM[11].start, W(11, 'i'), t));   /* walks up to his place, 1.1 m behind the last kid (was 0.1 m: inside him) */ st('dan', p, sq(0, 1, -12), t, 'normal', { pose: { walk: t * 4, amp: 0.4 } }); return {}; }
    const DB = { p: sq(0, 0.32, -12), ry: PI }; const r = SET.bonk20('dan', DB, bonkK(t), t, { back: 2.0 });
    if (t > tB() && t < tB() + 1.4) SET.dust20(MAP.DoorBonk ? MAP.DoorBonk.clone() : sq(0, 3.9, -12), t - tB(), { n: 10, r: 0.9, size: 0.7, rise: 0.6, life: 1.4, layer: 'wood', seed: 11 });
    ['k1', 'k2', 'k3'].forEach((id, j) => st(id, G(2.6 + 1.2 * j, -8.0 - 0.7 * j), sq(0, 1.5, -12), t + j, 'happy'));
    return { r }; }, subs: [
    sp('short', 0, (A, t) => mv(sq(6.4, 1.6, -15.6), sq(0.1, 1.3, -18.0), sq(6.0, 1.55, -16.2), sq(0.1, 1.3, -18.3), TM[11].start, W(11, 'i'))(t), { drift: DS }),
    sp('bonk', 'i', (A, t) => { const a = mv(sq(-5.6, 2.1, -5.6), sq(0, 2.5, -12.2), sq(-5.2, 2.0, -6.0), sq(0, 2.4, -12.0), W(11, 'i'), TM[12].start)(t);
      if (CH.dan) { const h = head('dan'); h.y = Math.max(2.0, h.y - 0.3); a.L.lerp(h, 0.6 * sm(tB() + 0.35, tB() + 1.1, t)); } return a; }, { drift: DF, beats: [crash([11, 'bonked'], 0.66)] }),
  ] };
  // L12 "I came out... exactly the same. Sleeves flapping." Front, a slow push: Daniel steps out of the arch, NO flash, beige,
  // glasses back on, the crowd silent; "Sleeves": low, the sleeves flapping as he trudges on, the ridge behind the Door.
  LN[12] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy', { flap: 1 });
    const k = clamp(0.35 + (t - TM[12].start) / 5.4); SET.walkThrough20('dan', DOOR, k, t, { face: 'flat', fwd: 5.0 });   // trudges on through the whole line
    crowd(t, 'normal', { noMia: false }); return {}; }, subs: [
    sp('out', 0, (A, t) => mv(sq(1.0, 1.75, -5.0), sq(0, 1.6, -11), sq(0.8, 1.7, -5.8), sq(0, 1.6, -10.6), TM[12].start, W(12, 'sleeves'))(t), { drift: D0 }),
    sp('sleeves', 'sleeves', (A, t) => { const h = head('dan'), u = eio((t - W(12, 'sleeves')) / (TM[13].start - W(12, 'sleeves')));   // hunt: low SIDE view on the sleeves (it was a jump cut from 'out')
      return { P: h.clone().add(v3(3.1 - 0.3 * u, -0.75, 2.8 - 0.2 * u)), L: h.clone().add(v3(0, -0.6, 0)) }; }, { drift: DS }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl20.js / s19 act2)
  const LINES = [0, 12], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++)
    sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, li = i, spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      // the gap before a line's first word: staged + lensed by the act1 line that owns the tag
      if (!spec) { for (let j = i - 1; j >= LINES[0]; j--) { const q = LN[j].subs.find(x => x.tag === tag); if (q) { own = LN[j]; li = j; spec = q; SB = sub[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      SET.world20Reset(t); pre();
      const lk = own.lookOf ? own.lookOf(spec.tag) : own;
      look(lk.look, lk.look === 'froom' && MAP.Bedroom20 ? MAP.Bedroom20 : sq(0, 3, 0));
      SET.night20(lk.night || 0); SET.moon20(lk.moon || 1, lk.look === 'fsun' ? { day: true } : {}); SET.ridgeNight20(lk.look === 'fnight' ? 0.5 : 1); SET.doorLight20(0);
      SET.bunting20On = lk.look !== 'froom';
      const A = own.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      if (lk.look !== 'froom') { const g1 = Math.max(gy(P.x, P.z) ?? -1e9, SET.gy20(P.x, P.z)); if (P.y < g1 + 0.35) P.y = g1 + 0.35; }
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      SET.world20After(t);
      chk(li + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','),
        'feet', ['dan', 'v29', 'mia', 'v28', 'v30', 'v33', 'v34', 'v35', 'gma', 'mom'].filter(id => CH[id] && CH[id].g.visible).map(id => id + ' ' + (SET.footY(id) - (lk.look === 'froom' ? (MAP.BedroomFloor20 ?? 0) : gy(CH[id].g.position.x, CH[id].g.position.z))).toFixed(2)).join(' '));
    };
  }
  return { lines: LINES, shots, sub };
}
