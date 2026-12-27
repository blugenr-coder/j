// docs/shotlist.md as runnable sub-shot lists (TEST=sl20): #20 "I Was Too Big For The Door" cut on build/timing.json (38 lines,
// the user's real recording, 138.4 s). Camera + staging per line on the REAL #20 world (m20/world20 -> square20: the square, the
// Old Door rig, the fountain, the wall, the ridge, the moon), the Stompers' rig (m20/stompers20), the role bodies (cast20 role20)
// and the #20 cast (cast20), so every shot's framing, light and blocking can be judged on a still.
// The acts part copies LN[i] (stage + subs) into act1.js (lines 0-12), act2.js (13-25), act3.js (26-37); docs/STAGING.md is the
// pose authority, docs/shotlist.md says where this file differs.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds. Lenses are re-solved every frame: each sub-shot has a lens fn (A, t) -> { P, L } on the staged anchors A, written into
// the sub-shot's P / L before cam(), so the engine's beats (crash-ins, pushes, shakes) and drift ride on top.
// Run: one still per SHOT: OUT=<dir> SEGS=1,5 FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s20door/shotlist/shots20.js
//      clips: TEST=sl20 T0= T1= node src/render_range.js video 360 640 24
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { world20 } from '../story/m20/world20.js';
import { roles20 } from '../story/m20/roles20.js';
import { stompers20 } from '../story/m20/stompers20.js';
const XG = {};
await Promise.all(['t18_pigeon', 't15_rock'].map(async n => { try { XG[n] = await new GLTFLoader().loadAsync(new URL(`../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('sl20: no ' + n); } }));
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  if (!SET.world20Reset) world20(E, {}); if (!SET.role20) roles20(E); if (!SET.stompRig20) stompers20(E);
  if (SET.desatWorld) SET.desatWorld();
  const sq = SET.sq, MAP = SET.MAP, ST = SET.stompers20, gy = (x, z) => SET.gy(x, z);
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl20: no word ${w} in line ${i}`); };
  const WE = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.e ?? x.s + 0.3; throw new Error(`sl20: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('SL20', k, ...a); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const DOOR = { p: sq(0, 0.32, -12), ry: PI };   // the Old Door, front +Z (out to the square)
  const wallTopAt = x => { let best = null; for (const w of SET.walls20) { const b = new THREE.Box3().setFromObject(w); if (x >= b.min.x - 0.5 && x <= b.max.x + 0.5) best = b; } return best ? v3(x, best.max.y, best.max.z) : sq(x - MAP.Sq.x, 2.4, -28.4); };
  const gapsNear = (x, r = 14) => MAP.WallGaps.filter(p => Math.abs(p.x - sq(x, 0, 0).x) < r);
  const hood = (m, o) => SET.hoodie20(m, o || {});
  // ------------------------------------------------------------------------------------------------ props (detailed: GLB clones)
  const chunkSrc = n => { const g = E.G.t20_chunks; let r = null; if (g) g.scene.traverse(c => { if (!r && c.name === n) r = c; }); return r; };
  const cloneProp = (src, name, s = 1) => { if (!src) return null; const o = src.clone(true); o.name = name; o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); o.scale.multiplyScalar(s); o.visible = false; E.world.add(o); return o; };
  const BOULDER = cloneProp(XG.t15_rock && XG.t15_rock.scene, 'SL20Boulder', 1);
  const BRICKC = cloneProp(chunkSrc('ChBrick'), 'SL20Knuckle', 1);
  const PIGEON = cloneProp(XG.t18_pigeon && XG.t18_pigeon.scene, 'SL20Pigeon', 1);
  const fitTo = (o, size) => { if (!o) return; o.scale.setScalar(1); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), s = b.getSize(v3()); o.scale.setScalar(size / Math.max(s.x, s.y, s.z, 1e-3)); o.userData.s = o.scale.x; };
  fitTo(BOULDER, 1.5); fitTo(BRICKC, 0.32); fitTo(PIGEON, 0.42);
  // the sandbag stack at MAP.Sandbags[1] (15 separate bags) for line 21
  const BAGS = (() => { const sb = MAP.Sandbags[1]; if (!sb || !sb.o) return []; const L = []; sb.o.updateMatrixWorld(true);
    sb.o.traverse(n => { if (/^Bag\d\d$/.test(n.name)) L.push({ n, p0: n.position.clone(), q0: n.quaternion.clone(), w0: n.getWorldPosition(v3()) }); }); return L; })();
  // ------------------------------------------------------------------------------------------------ the black (end card: in-world)
  const BLACK = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x000000, depthTest: false, depthWrite: false, name: 'SL20Black' }));
  BLACK.renderOrder = 10000; BLACK.frustumCulled = false; BLACK.visible = false; E.world.add(BLACK);
  const pre = () => { BLACK.visible = false; for (const o of [BOULDER, BRICKC, PIGEON]) if (o) o.visible = false;
    for (const b of BAGS) { b.n.position.copy(b.p0); b.n.quaternion.copy(b.q0); } if (SET.stompFX20) SET.stompFX20.shakeK = 1; };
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
  const rise0 = t => { SET.marks20('hook', { glow: 1.6 }); HOOKM().forEach(([x, z], k) => { const p = R(x, z); SET.stompRise20(ST[k], { p, yaw: (k - 1) * 0.2, t: t - W(0, 'so') + 0.15 + 0.2 * k, dur: 1.2 }); }); };
  const WK0 = () => { const [x, z] = HOOKM()[1]; return { from: R(x, z), yaw: 0.05, speed: 3.0, step: 4.0 }; };
  LN[0] = { lookOf: tag => (tag === 'hook' ? DAY('day1') : NIGHT(1, null)), stage: (t, tag) => {
    if (tag === 'hook') { SET.marks20('day1');
      const k = clamp(0.5 + t / 2.4); SET.walkThrough20('v30', DOOR, k, t, { face: k < 1 ? 'brave' : 'proud' });
      if (k >= 1) { const p = DOOR.p.clone().add(v3(0, 0, 1.8)); p.y = gy(p.x, p.z); st('v30', p, sq(2.6, 1.5, -6), t, 'proud', { role: 'brick', pose: { armsUp: sm(W(0, 'body') - 0.25, W(0, 'body') + 0.1, t) } }); }
      else { SET.role20('v30', t > 0.25 ? 'brick' : null); SET.groundFeet('v30'); }
      SET.roleFlash20(sq(0, 1.5, -11.5), 'brick', 0.35 + t / 1.1);
      ['k1', 'k2', 'k4', 'k5', 'dan'].forEach((id, j) => st(id, G(0.25 * (j % 2 ? 1 : -1), -14.6 - 1.15 * j), sq(0, 1, 0), t + j, j === 4 ? 'wow' : 'happy'));
      return {}; }
    rise0(t);
    if (tag === 'step') { const o = WK0(), f1 = firstStep(o); SET.stompWalk20(ST[1], { ...o, t: t - W(0, 'come', 1) + f1 }); }
    return {}; }, subs: [
    sp('hook', 0, (A, t) => mv(sq(3.4, 1.7, -4.6), sq(0, 2.0, -11.5), sq(2.8, 1.6, -5.6), sq(0, 1.9, -11.5), 0, W(0, 'so'))(t), { drift: DD }),
    sp('rise', 'so', (A, t) => { const a = hookLens(58, 12, 21), b = hookLens(50, 11, 22); return mv(a.P, a.L, b.P, b.L, W(0, 'so'), W(0, 'the', 1))(t); }, { drift: DF }),
    sp('step', 'the#1', (A, t) => { const a = hookLens(50, 8, 16), b = hookLens(46, 7.5, 16); return mv(a.P, a.L, b.P, b.L, W(0, 'the', 1), TM[1].start)(t); },
      { drift: DF, beats: [crash([0, 'stompers'], 0.7, { dur: 0.22 })] }),
  ] };
  // L1 "Rock giants. One stepped on a house." (day, the memory): a Stomper in the square STOMPS its three-toed block foot down on
  // the west-row house (it is the flattened slab now); "Only": a slow push down to the WELCOME mat poking out of the slab.
  const STOMP1 = { p: sq(-35, 0.02, -18.5), yaw: PI / 2 };
  LN[1] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1');
    if (tag === 'stomp') SET.stompStomp20(ST[3], { ...STOMP1, t: t - W(1, 'stepped') + 0.9, at: 0.9, side: 'R' });
    return {}; }, subs: [
    sp('stomp', 0, (A, t) => mv(sq(-2, 2.0, 12), sq(-32, 11, -18), sq(-3, 2.0, 10.5), sq(-32, 10, -18), TM[1].start, W(1, 'only'))(t), { drift: DS, beats: [crash([1, 'stepped'], 0.7)] }),
    sp('mat', 'only', (A, t) => { const M = MAP.WelcomeMat.clone(); return mv(sq(-22.5, 4.6, -13.8), M, sq(-24.2, 2.6, -14.6), M, W(1, 'only'), TM[2].start)(t); }, { drift: DT }),
  ] };
  // L2 "The Door gives you one of four bodies." Four kids step through one after another; each gets its body ON its flash:
  // red (Brick, 'one'), green (Stilt, 'of'), purple (Stretch, 'four'), yellow (Puff, 'bodies'); the ones already out step aside
  // to the fan spots in front of the Door. Wide from the south, the ridge + the dormant Stompers over the arch.
  const ROLE2 = [['v28', 'brick', 'one', [-3.6, -8.4], {}], ['v33', 'stilt', 'of', [-1.4, -7.0], { leg: 8.4 }], ['v34', 'stretch', 'four', [1.8, -8.0], { extL: 1.6, extR: 1.6 }], ['v35', 'puff', 'bodies', [4.2, -8.8], { float: 0.4 }]];
  LN[2] = { ...DAY('day1'), stage: (t) => { SET.marks20('day1');
    for (const [id, role, w, [x, z], ro] of ROLE2) { const tw = W(2, w), k = clamp(0.5 + (t - tw) / 0.8);
      if (k < 1) { SET.walkThrough20(id, DOOR, k, t, { face: 'brave' }); SET.role20(id, k > 0.62 ? role : null, ro); SET.groundFeet(id); }
      else { const u = sm(tw + 0.3, tw + 0.85, t), ex = DOOR.p.clone().add(v3(0, 0, 1.8)), p = ex.lerp(G(x, z), u); p.y = gy(p.x, p.z);
        st(id, p, sq(3.2, 2, 0), t, 'proud', { role, ro: { ...ro, bob: 1, t } }); }
      SET.roleFlash20(sq(0, 1.5, -11.4), role, (t - tw + 0.15) / 0.75); }
    return {}; }, subs: [
    sp('door', 0, (A, t) => mv(sq(4.6, 2.6, 2.4), sq(0, 3.4, -11), sq(3.4, 2.5, 1.2), sq(0, 3.3, -11), TM[2].start, TM[3].start)(t), { drift: DS }),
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
    if (t >= tb) { SET.debris20(sh, t - tb, { n: 14, kinds: ['ChRock', 'ChGravel', 'ChStone'], speed: 5, up: 3, dir: v3(1, 0.3, 0.6), seed: 3 }); SET.dust20(sh, t - tb, { n: 8, r: 1.2, size: 1.0, rise: 0.8, life: 1.4, seed: 5 }); }
    return { p }; }, subs: [
    sp('bounce', 0, (A, t) => mv(sq(14.6, 1.8, 1.6), sq(8.6, 1.5, -4.2), sq(14.0, 1.75, 0.8), sq(8.6, 1.5, -4.2), TM[3].start, W(3, 'bounce'))(t), { drift: D0, beats: [crash([3, 'bounce'], 0.72)] }),
  ] };
  // L4 "Green is Stilt. You step over houses." The Stilt kid (v33, legs 12 m) beside the west-row house (z 6); "You": low on the
  // lane, he swings one leg high OVER the roof (the planted foot on the lane), the ridge behind.
  const P4 = () => G(-26.0, 7.5);
  LN[4] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); const p = P4();
    const u = sm(W(4, 'you') - 0.1, W(4, 'over') + 0.25, t);
    const ch = S('v33', p, -PI / 2, { t, face: 'happy', calm: true, nostance: true }); SET.role20('v33', 'stilt', { leg: 12 });
    SET.aim('v33', 'LegL', 1.32 * u, 0, 0); SET.aim('v33', 'LegR', -0.08 * u, 0, 0); SET.aim('v33', 'ArmL', -0.5 * u, 0, -0.5); SET.aim('v33', 'ArmR', 0.6 * u, 0, 0.5);
    SET.groundFeet('v33'); return { p }; }, subs: [
    sp('over', 0, (A, t) => mv(sq(-15.0, 1.3, -2.0), sq(-29, 8.0, 7.0), sq(-15.8, 1.4, -1.0), sq(-30, 9.5, 7.0), TM[4].start, TM[5].start)(t), { drift: DS }),
  ] };
  // L5 "Purple is Stretch. Rubber arms catch babies." The Stretch kid (v34) at (-14, 4); "Rubber": the toddler slips off the east
  // balcony; both arms SHOOT 45 m across the square (whip with them) and catch him ON "catch".
  const P5 = () => G(-14, 4), TOD5 = t => { const B5 = MAP.Balcony.clone(), tf = W(5, 'rubber'), tc = W(5, 'catch'); if (t < tf) return B5.clone().add(v3(-0.3, 0.05, 0));
    const u = clamp((t - tf) / (tc - tf)); const p = B5.clone().add(v3(-1.2 * u, -0.5 * 9.8 * Math.pow(Math.min(t, tc) - tf, 2) * 0.55, 0)); if (t > tc) { const v = clamp((t - tc) / 0.9); p.lerp(SET.torsoPt19 ? P5().clone().add(v3(1.2, 1.3, 0)) : p, eio(v)); } return p; };
  LN[5] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); const p = P5(), tf = W(5, 'rubber'), tc = W(5, 'catch');
    const tp = TOD5(t); if (CH.tod) { const ch = S('tod', tp.clone().add(v3(0, -0.6, 0)), -PI / 2, { t, face: t < tc ? 'huge' : 'happy', calm: true, nostance: true, pose: {} }); SET.aim('tod', 'ArmL', 2.6, 0, -0.4); SET.aim('tod', 'ArmR', 2.6, 0, 0.4);
      if (t < tf) { const b = MAP.Balcony.clone().add(v3(-0.3, 0, 0)); b.y = MAP.Balcony.y - 0.05; ch.g.position.copy(b); SET.groundFeet('tod', () => b.y); } }
    const k = sm(tf + 0.05, tc - 0.05, t), sh = G(-14, 4, 3.0), toL = sh.clone().lerp(tp.clone().add(v3(0, 0.2, -0.35)), k), toR = sh.clone().lerp(tp.clone().add(v3(0, 0.2, 0.35)), k);
    st('v34', p, MAP.Balcony, t, t < tf ? 'happy' : 'brave', { role: 'stretch', ro: k > 0.02 ? { toL, toR } : { extL: 1.3, extR: 1.3 } });
    return { p, tp }; }, subs: [
    sp('catch', 0, (A, t) => { const a = mv(sq(-19.0, 2.6, 8.4), sq(-12, 2.2, 4), sq(-19.5, 2.8, 8.0), sq(10, 4.2, 5), TM[5].start, W(5, 'rubber') + 0.1)(t); return t < W(5, 'rubber') + 0.1 ? a : mv(sq(-19.5, 2.8, 8.0), sq(10, 4.2, 5), sq(-19.0, 2.7, 7.2), sq(16, 3.6, 5.5), W(5, 'rubber') + 0.1, W(5, 'catch') + 0.2)(t); }, { drift: DS }),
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
    if (t < tu + 0.1) kids.forEach((id, j) => { const q = G(-19.5 + 0.9 * j, 8.0 + 0.4 * j); st(id, q, sq(-14, 1, 13), t + j, 'happy', { pose: { waveR: 1 } }); });
    else if (t < ton + 0.2) { const h = SET.hand('v35', 'ArmR'); let g = h; kids.forEach((id, j) => { const c = hangHand(id, g, PI / 2 + 0.3, t + j, 'happy', 'ArmR'); g = SET.hand(id, 'ArmL'); SET.aim(id, 'ArmL', 0.6, 0, -0.9); g = SET.hand(id, 'ArmL'); }); }
    else kids.forEach((id, j) => { const q = ROOF6().clone().add(v3(3.6 - 1.0 * j, 0, 1.6 + 0.6 * j)); st(id, q, sq(-14, 1, 13), t + j, 'happy', { pose: { cheer: 1 }, noGround: true }); SET.groundFeet(id, () => roofY); });
    return { p }; }, subs: [
    sp('float', 0, (A, t) => mv(sq(-14.5, 2.4, 14.5), sq(-23, 3.5, 6.5), sq(-14.0, 7.5, 15.5), sq(-25, 9.5, 6.5), TM[6].start, TM[7].start)(t), { drift: DS }),
  ] };
  // L7 "Brick kids are our wall. They sleep standing up." Night (the "always" gag, HALF moon): a slow track along the wall, the
  // Brick kids standing IN its gaps; "They": closer on two, eyes shut, heads nodding, a pigeon on one head.
  const SLEEP7 = ['v28', 'v30', 'v31'];
  const sleepers = t => { const g = gapsNear(-8, 16); g.forEach((p, k) => { const id = SLEEP7[k]; if (!id) return; const ch = st(id, p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'snore', { role: 'brick', ry: PI });
      if (ch) { const n = 0.12 * Math.max(0, Math.sin(t * 1.3 + k * 1.7)); ch.P.Head && ch.P.Head.rotateX(-n); } });
    if (PIGEON && CH.v30 && g.length > 1) { const h = head('v30'); PIGEON.position.copy(h.add(v3(0, 0.5, 0))); PIGEON.rotation.set(0, 0.6 + 0.2 * Math.sin(t * 1.7), 0); PIGEON.visible = true; }
    return g; };
  LN[7] = { ...NIGHT(0.5, 'night1'), stage: (t) => { SET.marks20('night1'); const g = sleepers(t); chk('gaps7', g.map(p => (p.x - MAP.Sq.x).toFixed(0)).join(',')); return {}; }, subs: [
    sp('snore', 0, (A, t) => { const g = gapsNear(-8, 16), c = g.length ? g[0].clone() : sq(-15, 0, -29); return mv(c.clone().add(v3(6.5, 2.0, 7.5)), c.clone().add(v3(1.5, 1.5, 0)), c.clone().add(v3(2.8, 1.8, 5.0)), c.clone().add(v3(0, 1.6, 0)), TM[7].start, TM[8].start)(t); }, { drift: DS }),
  ] };
  // L8 PLANT 1, the carving: "Above the Door": tilt up the Door to the lintel, the four bodies; "and": a slow push onto the FIFTH
  // panel (only two giant feet, cut off by the top edge) and HOLD; "The carver": the old woman beside the Door shrugs at the lens.
  const P5C = () => (MAP.DoorCarve ? MAP.DoorCarve[5].clone() : sq(1.72, 4.97, -11.5));
  LN[8] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1');
    if (tag === 'shrug' && CH.gma) { const p = G(-2.4, -9.6); st('gma', p, sq(-0.8, 1.6, -4.2), t, 'happy', { pose: { scared: 0 } }); const s = sm(W(8, 'carver'), W(8, 'carver') + 0.3, t) * (1 - sm(W(8, 'room') + 0.2, W(8, 'room') + 0.6, t));
      SET.aim('gma', 'ArmL', 0.5 * s, 0, -0.9 * s); SET.aim('gma', 'ArmR', 0.5 * s, 0, 0.9 * s); CH.gma.P.Head && CH.gma.P.Head.rotateZ(0.15 * s); }
    return {}; }, subs: [
    sp('tilt', 0, (A, t) => mv(sq(0.6, 1.8, -4.8), sq(0, 2.2, -12), sq(0.5, 3.2, -6.4), sq(0, 4.9, -11.6), TM[8].start, W(8, 'and'))(t), { drift: DT }),
    sp('feet', 'and', (A, t) => { const c = P5C(); return mv(sq(1.1, 4.2, -8.6), c.clone().add(v3(-0.1, 0.05, 0)), sq(1.5, 4.7, -9.9), c.clone().add(v3(0, 0.1, 0)), W(8, 'and'), W(8, 'feet') + 0.2)(t); }, { drift: 0 }),
    sp('shrug', 'the#1', (A, t) => mv(sq(-0.4, 1.7, -4.6), sq(-1.6, 1.9, -10.4), sq(-0.6, 1.75, -5.2), sq(-1.6, 1.9, -10.4), W(8, 'the', 1), TM[9].start)(t), { drift: D0 }),
  ] };
  // L9 PLANT 2, the bedroom (froom): "I'm Daniel": Daniel before the standing mirror, flat face; "Mom": Mom holds the huge hoodie up
  // against him (sleeves a foot past his hands, hem mid-thigh), over the mirror's shoulder: both + their reflection; "You'll":
  // closer, Mom beams on "grow".
  const MR = () => MAP.Mirror20, BF = () => MAP.BedroomFloor20;
  LN[9] = { look: 'froom', moon: 0, night: 0, indoor: true, stage: (t, tag) => { hood('baggy'); const M = MR(); if (!M) return {};
    st('dan', M.dan, M.p, t, 'flat'); SET.momHoodie20('mom', 'dan', t, { face: t > W(9, 'grow') - 0.2 ? 'happy' : 'happy' }); return {}; }, subs: [
    sp('mom', 0, (A, t) => { const M = MR(), f = BF(); return mv(v3(M.p.x + 1.5, f + 1.8, M.p.z + 3.0), v3(M.p.x + 0.8, f + 1.3, M.p.z - 0.3), v3(M.p.x + 1.3, f + 1.75, M.p.z + 2.7), v3(M.p.x + 0.8, f + 1.3, M.p.z - 0.3), TM[9].start, W(9, "you'll"))(t); }, { drift: DT }),
    sp('grow', "you'll", (A, t) => { const M = MR(), f = BF(); return mv(v3(M.p.x + 0.55, f + 1.75, M.p.z + 1.5), v3(M.dan.x + 0.1, f + 1.6, M.dan.z - 0.1), v3(M.p.x + 0.5, f + 1.75, M.p.z + 1.35), v3(M.dan.x + 0.1, f + 1.6, M.dan.z - 0.1), W(9, "you'll"), TM[10].start)(t); }, { drift: DT }),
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
    sp('line', 0, (A, t) => mv(sq(-7.2, 2.0, -4.0), sq(0, 1.6, -13), sq(-6.4, 2.0, -5.0), sq(0, 1.6, -13), TM[10].start, W(10, 'brick'))(t), { drift: DS }),
    sp('brick', 'brick', (A, t) => mv(sq(3.6, 1.8, -4.2), sq(0.9, 1.7, -8.6), sq(3.2, 1.75, -4.8), sq(0.9, 1.65, -8.6), W(10, 'brick'), TM[11].start)(t), { drift: D0, beats: [crash([10, 'brick'], 0.72)] }),
  ] };
  // L11 PLANT 3 the BONK: "Then me": Daniel last in line, the kids ahead all taller; "Shortest kid in line": side-on, the queue;
  // "I": side-on WIDE, the arch towering 1.4 m over his head... BONK on "bonked" (crash-in): head snaps back, glasses fly, dust.
  const tB = () => W(11, 'bonked'), bonkK = t => clamp(0.5 + (t - tB()) / 2.1);
  LN[11] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy');
    if (tag === 'short') { LINE10.slice(0, 5).forEach((id, j) => st(id, G(0.15 * ((j % 2) ? 1 : -1), -14.6 - 1.1 * j + (tag === 'then' ? 0 : 0)), sq(0, 1, -12), t + j, 'happy'));
      const p = G(0.1, -14.6 - 1.1 * 5 + 1.0 * sm(TM[11].start, W(11, 'i'), t)); st('dan', p, sq(0, 1, -12), t, 'normal', { pose: { walk: t * 4, amp: 0.4 } }); return {}; }
    const DB = { p: sq(0, 0.32, -12), ry: PI }; const r = SET.bonk20('dan', DB, bonkK(t), t, { back: 2.0 });
    if (t > tB() && t < tB() + 1.4) SET.dust20(MAP.DoorBonk ? MAP.DoorBonk.clone() : sq(0, 3.9, -12), t - tB(), { n: 10, r: 0.9, size: 0.7, rise: 0.6, life: 1.4, layer: 'wood', seed: 11 });
    ['k1', 'k2', 'k3'].forEach((id, j) => st(id, G(-1.6 - 1.2 * j, -6.6 - 0.7 * j), sq(0, 1.5, -12), t + j, 'happy'));
    return { r }; }, subs: [
    sp('short', 0, (A, t) => mv(sq(-6.8, 1.6, -17.0), sq(0.2, 1.4, -17.4), sq(-6.4, 1.55, -17.6), sq(0.2, 1.4, -17.4), TM[11].start, W(11, 'i'))(t), { drift: DS }),
    sp('bonk', 'i', (A, t) => mv(sq(-4.6, 2.1, -6.0), sq(0, 2.5, -12.2), sq(-4.2, 2.05, -6.6), sq(0, 2.5, -12.2), W(11, 'i'), TM[12].start)(t), { drift: DF, beats: [crash([11, 'bonked'], 0.66)] }),
  ] };
  // L12 "I came out... exactly the same. Sleeves flapping." Front, a slow push: Daniel steps out of the arch, NO flash, beige,
  // glasses back on, the crowd silent; "Sleeves": low, the sleeves flapping as he trudges on, the ridge behind the Door.
  LN[12] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy', { flap: 1 });
    const k = clamp(0.5 + (t - TM[12].start) / 3.0); SET.walkThrough20('dan', DOOR, k, t, { face: 'flat', fwd: 3.4 });
    crowd(t, 'normal', { noMia: false }); return {}; }, subs: [
    sp('out', 0, (A, t) => mv(sq(1.0, 1.75, -5.0), sq(0, 1.6, -11), sq(0.8, 1.7, -5.8), sq(0, 1.6, -10.6), TM[12].start, W(12, 'sleeves'))(t), { drift: D0 }),
    sp('sleeves', 'sleeves', (A, t) => mv(sq(2.6, 1.0, -5.4), sq(0, 1.6, -10.0), sq(2.2, 1.0, -6.0), sq(0, 1.7, -10.0), W(12, 'sleeves'), TM[13].start)(t), { drift: DS }),
  ] };

  // ================================================================================================ ACT 2 (lines 13-25)
  // L13 "Kyle yelled, 'He got DOOR!'": Kyle (Brick) points at Daniel, laughing; crash-in ON "DOOR"; "His power is walking through
  // doors": Kyle mimes it (marching on the spot, palms pushing an invisible door), the kids laugh.
  const PD13 = () => G(-1.2, -5.8), PK13 = () => G(1.6, -4.4);
  LN[13] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy');
    st('dan', PD13(), PK13(), t, 'sad'); const X = head('dan');
    SET.pointLaugh20('v29', PK13(), faceTo(PK13(), tag === 'mime' ? sq(4.5, 1, -1.5) : PD13()), X, t, { mime: tag === 'mime' }); SET.role20('v29', 'brick'); SET.groundFeet('v29');
    crowd(t, 'happy', { laugh: tag === 'mime' }); return {}; }, subs: [
    sp('door', 0, (A, t) => mv(sq(-0.6, 1.85, -0.4), sq(1.0, 1.7, -4.8), sq(-0.3, 1.85, -1.0), sq(1.0, 1.7, -4.8), TM[13].start, W(13, 'his'))(t), { drift: D0, beats: [crash([13, 'door'], 0.66)] }),
    sp('mime', 'his', (A, t) => mv(sq(4.6, 1.7, 0.2), sq(1.3, 1.5, -4.5), sq(4.2, 1.7, -0.4), sq(1.3, 1.5, -4.5), W(13, 'his'), TM[14].start)(t), { drift: D0 }),
  ] };
  // L14 "The square cracked up. Even the Mayor. He handed me a mop." Wide over the laughing crowd (all bouncing); "Even": the Mayor
  // laughs hardest and pats Daniel's head; "He": he hands him the MOP.
  const PD14 = () => G(-0.6, -6.4), PM14 = () => G(0.9, -6.9);
  LN[14] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy');
    st('dan', PD14(), sq(1.2, 1, -1.8), t, 'sad', { ry: PI / 2 + 0.5 }); SET.laugh20('mayor', PM14(), faceTo(PM14(), PD14()), t);
    const k = tag === 'mop' ? (t < W(14, 'he') ? 0.3 : lerp(0.6, 1, sm(W(14, 'handed'), W(14, 'mop') + 0.2, t))) : 0.2; if (tag !== 'laugh') SET.patMop20('mayor', 'dan', k, t);
    crowd(t, 'happy', { laugh: true }); SET.laugh20('v29', G(2.8, -9.0), faceTo(G(2.8, -9), PD14()), t + 0.2); SET.role20('v29', 'brick'); SET.groundFeet('v29');
    ['k1', 'k2', 'k3'].forEach((id, j) => SET.laugh20(id, G(-3.2 + 1.4 * j, -9.6 - 0.4 * j), faceTo(G(-3.2 + 1.4 * j, -9.6), PD14()), t + 0.13 * j));
    return {}; }, subs: [
    sp('laugh', 0, (A, t) => mv(sq(6.0, 3.0, 0.2), sq(0, 1.5, -7.0), sq(5.2, 2.8, -0.8), sq(0, 1.5, -7.0), TM[14].start, W(14, 'even'))(t), { drift: DS }),
    sp('mop', 'even', (A, t) => mv(sq(1.8, 1.9, -2.2), sq(0.2, 1.75, -6.6), sq(1.4, 1.85, -2.8), sq(0.2, 1.7, -6.6), W(14, 'even'), TM[15].start)(t), { drift: D0 }),
  ] };
  // L15 "Somebody drew a little door on my forehead." A kid draws the door with a marker (2-shot, faces ~30 %); "forehead": Daniel
  // alone, the marker door on his forehead, his lip trembling. CUT.
  const PD15 = () => G(0, -6);
  LN[15] = { ...DAY('day1'), stage: (t, tag) => { SET.marks20('day1'); hood('baggy'); const ch = st('dan', PD15(), sq(2, 1, -2.8), t, tag === 'lip' ? 'lip' : 'sad');
    const pd = CH.dan.g.position, f = v3(-Math.sin(CH.dan.g.rotation.y), 0, -Math.cos(CH.dan.g.rotation.y)); const kp = pd.clone().addScaledVector(f, 0.95).add(v3(-0.6, 0, 0)); kp.y = gy(kp.x, kp.z);
    if (tag === 'lip') { const q = G(-1.8, -4.0); st('k3', q, pd, t, 'laugh'); SET.foreheadDoor20(1, { draw: 1 }); } else { st('k3', kp, pd, t, 'laugh'); SET.drawForehead20('k3', 'dan', sm(W(15, 'drew'), W(15, 'forehead'), t), t); }
    if (tag === 'lip' && ch && ch.P.Head) ch.P.Head.rotateZ(0.02 * Math.sin(t * 40)); return {}; }, subs: [
    sp('draw', 0, (A, t) => mv(sq(2.9, 1.85, -7.9), sq(0.1, 1.75, -5.4), sq(2.6, 1.85, -7.6), sq(0.1, 1.75, -5.4), TM[15].start, W(15, 'forehead'))(t), { drift: DD }),
    sp('lip', 'forehead', (A, t) => mv(sq(1.6, 1.85, -3.4), sq(0.1, 1.8, -6.0), sq(1.4, 1.85, -3.8), sq(0.1, 1.8, -6.0), W(15, 'forehead'), TM[16].start)(t), { drift: DT }),
  ] };
  // L16 NIGHT 1, the HALF moon: "Half moon.": wide on the wall, the half moon upper left, a Stomper looming behind it; "A Stomper
  // reached over the wall": its block arm comes over, the Brick kids in the gaps shove it back; "I ran to help": low front,
  // Daniel sprinting to the wall, sleeves flapping, the mop in his hand.
  const REACH16 = t => { const s = ST[2], top = wallTopAt(sq(12, 0, 0).x); SET.stompReach20(s, { p: sq(13, 0, -36.5), yaw: -0.1, t: t - W(16, 'reached') + 1.2, wallTop: top, target: top.clone().add(v3(-1, 4.0, 3.5)), glow: 1 });
    gapsNear(12, 14).forEach((p, k) => st(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'brave', { role: 'brick', ry: PI, pose: { armsUp: sm(W(16, 'reached') + 0.2, W(16, 'wall'), t) * 0.8 } })); };
  LN[16] = { ...NIGHT(0.5, 'night1'), stage: (t, tag) => { SET.marks20('night1'); hood('baggy', { flap: 1 }); REACH16(t);
    if (tag === 'run') { const p = G(11.5, -13.5 - 3.5 * sm(W(16, 'i'), TM[17].start, t)); SET.sprint20('dan', p, 0, t * 4, t, { face: 'brave' }); const h = SET.hand('dan', 'ArmR'); SET.mop20(h.clone().add(v3(0, 0.55, 0)), new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -0.7)); return { p }; }
    st('dan', G(9, -15), sq(12, 4, -30), t, 'fright'); return {}; }, subs: [
    sp('reach', 0, (A, t) => mv(sq(5.0, 2.6, -6.0), sq(9, 10, -36), sq(7.0, 2.4, -12.5), sq(12, 8.0, -32), TM[16].start, W(16, 'i'))(t), { drift: DS }),
    sp('run', 'i', (A, t) => ({ P: A.p.clone().add(v3(0.8, 0.0, -4.8)).setY(gy(A.p.x, A.p.z) + 1.3), L: A.p.clone().add(v3(-0.2, 1.4, 0)) }), { drift: D0 }),
  ] };
  // L17 "A Puff kid thought I was a lost toddler. Floated me off... into the fountain." The Puff girl (v35) scoops him up by the
  // hood (he dangles, kicking); "Floated": she floats off with him, patting his head; "into": she drops him; SPLASH into the
  // fountain on "fountain", the forehead door dripping.
  const C17 = () => MAP.Fountain.clone();
  LN[17] = { ...NIGHT(0.5, 'night1'), stage: (t, tag) => { SET.marks20('night1'); hood('baggy');
    if (tag === 'splash') { const A = C17().add(v3(1.6, 4.8, -1.2)), Bp = C17().add(v3(1.0, 0, -0.6)); Bp.y = MAP.FountainWaterY ?? Bp.y + 0.57; const tf = W(17, 'fountain');
      const k = clamp(0.35 + (t - tf) / 1.4); SET.splash20('dan', A, Bp, k, t, { ry: PI + 0.6 }); if (t > tf) SET.splash20(Bp.clone(), t - tf, 1);
      const pp = C17().add(v3(2.8, 0, -2.6)); pp.y = gy(pp.x, pp.z); st('v35', pp, C17(), t, 'happy', { role: 'puff', ro: { float: 4.6 + 0.1 * Math.sin(t * 2), bob: 1, t }, noGround: true }); SET.groundFeet('v35', () => pp.y + 4.6);
      SET.foreheadDoor20(1, { drip: 1 }); return {}; }
    const u = sm(W(17, 'floated'), W(17, 'into'), t), p = G(1.5 + 0.2 * u, 3.5 + 2.0 * u);
    SET.hoodCarry20('v35', 'dan', p, PI + 0.3, t, { float: 2.2 + 1.6 * u, lift: 0.6 + 2.0 * u, pat: t > W(17, 'floated') }); return { p }; }, subs: [
    sp('float', 0, (A, t) => mv(sq(6.4, 2.8, 9.4), sq(1.5, 3.0, 3.6), sq(5.6, 4.0, 9.6), sq(1.6, 5.0, 4.6), TM[17].start, W(17, 'into'))(t), { drift: D0 }),
    sp('splash', 'into', (A, t) => mv(sq(6.5, 6.5, 13.0), sq(1.0, 0.6, 6.4), sq(6.0, 6.2, 12.4), sq(1.0, 0.6, 6.4), W(17, 'into'), TM[18].start)(t), { drift: DF }),
  ] };
  // L18 "The Door creaked. A nail popped. Ping. The Mayor said, 'Old wood.'" From the fountain (Daniel dripping, foreground left)
  // to the Door behind: it CREAKS (the planks shudder); "A nail": closer on the Door: a nail pops out ON "Ping" (crash-in) and
  // arcs to the Mayor's feet; "The Mayor": he glances down and shrugs.
  const PM18 = () => G(-2.4, -8.8), NAIL18 = () => PM18().clone().add(v3(-0.5, 0.02, 0.45));
  const door18 = t => SET.doorRig20(t, { creak: sm(W(18, 'creaked') - 0.2, W(18, 'creaked'), t) * (1 - sm(W(18, 'a') - 0.1, W(18, 'a') + 0.3, t)), pops: [{ k: 7, t0: W(18, 'ping') - 0.05, to: NAIL18(), h: 1.1 }] });
  LN[18] = { ...NIGHT(0.5, 'night1'), stage: (t, tag) => { SET.marks20('night1'); hood('baggy'); door18(t); SET.wet20('dan', 1); SET.foreheadDoor20(1, { drip: 1 });
    st('dan', G(-1.2, -1.6), sq(-2, 1, 2), t, 'flat');
    const ch = st('mayor', PM18(), tag === 'wood' ? sq(0.4, 1.6, -4.6) : sq(0, 1, -12), t, 'normal'); if (tag === 'wood') { const s = sm(W(18, 'old') - 0.3, W(18, 'old'), t); SET.aim('mayor', 'ArmL', 0.5 * s, 0, -0.9 * s); SET.aim('mayor', 'ArmR', 0.5 * s, 0, 0.9 * s); }
    return {}; }, subs: [
    sp('creak', 0, (A, t) => mv(sq(-2.6, 1.7, 0.8), sq(0, 2.2, -8), sq(-2.4, 1.7, 0.2), sq(0, 2.3, -8.5), TM[18].start, W(18, 'a'))(t), { drift: D0 }),
    sp('ping', 'a', (A, t) => mv(sq(2.6, 2.0, -5.2), sq(0.2, 2.3, -11.6), sq(2.4, 2.0, -5.7), sq(0.2, 2.2, -11.6), W(18, 'a'), W(18, 'the', 1))(t), { drift: DD, beats: [crash([18, 'ping'], 0.68)] }),
    sp('wood', 'the#1', (A, t) => mv(sq(0.4, 1.85, -4.6), sq(-2.2, 1.5, -8.8), sq(0.2, 1.8, -5.0), sq(-2.2, 1.5, -8.8), W(18, 'the', 1), TM[19].start)(t), { drift: D0 }),
  ] };
  // L19 DAY 2 "Next day, the Door was bulging. Light leaking through.": low over the bucket toward the Door, Daniel mopping, the
  // planks bowed out (bulge 0 -> 1), the Stompers lower on the ridge; "Light": closer on the planks, white light in the gaps.
  const door19 = t => SET.doorRig20(t, { bulge: sm(TM[19].start, W(19, 'bulging') + 0.4, t), leak: 0.9 * sm(W(19, 'bulging'), W(19, 'light') + 0.2, t), gone: [7] });
  LN[19] = { ...DAY('day2'), stage: (t, tag) => { SET.marks20('day2'); hood('baggy'); door19(t);
    SET.mopping20('dan', G(2.2, -8.0), PI + 0.5, t); return {}; }, subs: [
    sp('mop', 0, (A, t) => mv(sq(4.8, 1.05, -3.2), sq(0, 3.2, -12), sq(3.2, 1.6, -6.0), sq(0, 2.6, -12), TM[19].start, TM[20].start)(t), { drift: DS }),
  ] };
  // L20 "Warm. Humming.": Daniel's palm on the bulging planks, a warm glow on his hand (DD drift, wide enough to read him + the
  // Door); "A Stilt kid stepped over me.": low wide: a Stilt kid's giant leg steps over him and the bucket without noticing.
  LN[20] = { ...DAY('day2'), stage: (t, tag) => { SET.marks20('day2'); hood('baggy'); SET.doorRig20(t, { bulge: 1, leak: 0.9 + 0.4 * Math.sin(t * 6) ** 2, gone: [7] });
    SET.palmOn20('dan', sq(0.3, 0.32, -11.25), PI, sq(0.35, 1.35, -11.95), v3(0, 0, 1), t);
    if (tag === 'stilt') { const u = sm(W(20, 'stepped') - 0.4, W(20, 'over') + 0.5, t), x = lerp(-6.5, 6.5, u); const p = G(x, -9.6);
      const ch = S('v33', p, -PI / 2, { t, face: 'happy', calm: true, nostance: true, walk: u * 3.0, amp: 0.9 }); SET.role20('v33', 'stilt', { leg: 8.4 }); SET.groundFeet('v33'); }
    return {}; }, subs: [
    sp('palm', 0, (A, t) => mv(sq(1.9, 1.75, -8.4), sq(0.3, 1.45, -11.6), sq(1.7, 1.7, -8.8), sq(0.3, 1.45, -11.6), TM[20].start, W(20, 'a'))(t), { drift: DD }),
    sp('stilt', 'a', (A, t) => mv(sq(2.4, 0.9, -3.0), sq(0, 4.5, -11), sq(2.0, 0.9, -3.6), sq(0, 5.0, -11), W(20, 'a'), TM[21].start)(t), { drift: DS }),
  ] };
  // L21 NIGHT 2, THREE-QUARTER moon: "Three-quarter moon.": wide from behind the sandbags looking N, the 3/4 moon; "Two Stompers":
  // two pound the wall; "Bricks cracking": the Brick kids in the gaps crack; "One footstep": BOOM, the stack falls on Daniel
  // (crash-in on "buried"): only his head + glasses poke out of the bags.
  const SB21 = () => MAP.Sandbags[1].p.clone(), PD21 = () => SB21().clone().add(v3(-1.3, 0, 1.9));
  const pound21 = t => { const top = wallTopAt(sq(-10, 0, 0).x); SET.stompPound20(ST[1], { p: sq(-10, 0, -41), yaw: 0, t: t - TM[21].start + 0.2, target: top, hits: [0.8, 1.9, 3.0, 4.1] });
    const top2 = wallTopAt(sq(20, 0, 0).x); SET.stompPound20(ST[2], { p: sq(20, 0, -42), yaw: -0.1, t: t - TM[21].start + 0.75, target: top2, hits: [0.8, 1.9, 3.0, 4.1] });
    gapsNear(-8, 14).forEach((p, k) => st(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'fright', { role: 'brick', ro: { crack: sm(W(21, 'bricks') - 0.3, W(21, 'cracking') + 0.3, t) }, ry: PI })); };
  const bury21 = t => { const tb = W(21, 'buried'), u = sm(tb - 0.35, tb + 0.05, t), c = PD21(); BAGS.forEach((b, j) => { if (!u) return; const ring = j < 6 ? 0 : j < 11 ? 1 : 2, a = (ring === 2 ? (j - 11) * 1.6 - 1.0 : j * 1.05 + ring * 0.5), r = [0.62, 0.5, 0.3][ring], hgt = [0.25, 0.7, 1.15][ring];
      const to = c.clone().add(v3(Math.cos(a) * r, hgt, Math.sin(a) * r)); const w = b.w0.clone().lerp(to, eio(u)); w.y += 0.8 * Math.sin(PI * u);
      b.n.parent.updateMatrixWorld(true); b.n.position.copy(b.n.parent.worldToLocal(w)); b.n.rotation.set(0.3 * j, j * 0.9, 0.2 * u); }); };
  LN[21] = { ...NIGHT(0.75, 'night2'), stage: (t, tag) => { SET.marks20('night2'); hood('baggy'); pound21(t);
    if (t > W(21, 'buried') - 0.1) { const c = PD21(); const ch = SET.kneel('dan', c.clone(), faceTo(c, sq(4, 1, -12)), 1, t, { face: 'fright' }); SET.groundFeet('dan'); bury21(t); }
    else st('dan', PD21(), sq(9, 1, -40), t, 'fright', { pose: { armsUp: 0.3 } });
    if (tag === 'buried') SET.stompImpact20(t - W(21, 'footstep'), sq(-4, 0.02, -36), { amp: 1.4, cobbles: false });
    return {}; }, subs: [
    sp('pound', 0, (A, t) => mv(sq(4, 2.4, -10), sq(2, 10, -38), sq(1.0, 2.2, -13.5), sq(-5, 8.5, -36), TM[21].start, W(21, 'bricks'))(t), { drift: DS }),
    sp('crack', 'bricks', (A, t) => { const g = gapsNear(-8, 14), c = g.length ? g[0].clone() : sq(-15, 0, -29); return mv(c.clone().add(v3(3.0, 1.8, 6.0)), c.clone().add(v3(0, 1.7, 0)), c.clone().add(v3(2.5, 1.75, 5.2)), c.clone().add(v3(0, 1.7, 0)), W(21, 'bricks'), W(21, 'one'))(t); }, { drift: DD }),
    sp('buried', 'one', (A, t) => { const c = PD21(); return mv(c.clone().add(v3(2.6, 2.0, 4.4)), c.clone().add(v3(0, 1.0, 0)), c.clone().add(v3(2.3, 1.9, 4.0)), c.clone().add(v3(0, 0.9, 0)), W(21, 'one'), TM[22].start)(t); }, { drift: D0, beats: [crash([21, 'buried'], 0.7)] }),
  ] };
  // L22 "The Door spat three nails.": over Daniel's buried head toward the Door: three nails fire out ON "three" / "nails" (one
  // sticks in a lamp post); "Its light pulsed with the footsteps": the leak light pulses with each Stomper BOOM; "and my
  // heartbeat": closer, the pulse locks onto the heartbeat.
  const LAMP22 = () => { const l = SET.lamps20 && SET.lamps20.find(o => Math.abs(o.position.x - sq(6, 0, 0).x) < 0.5 && Math.abs(o.position.z - sq(0, 0, -12.5).z) < 0.5); return l ? l.position.clone().add(v3(0, 2.0, 0)) : sq(6, 2.0, -12.5); };
  const beat22 = t => { const tf = W(22, 'footsteps'), th = W(22, 'heartbeat'); if (t < tf) return 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.6)) ** 4;
    const hb = (t - th) % 0.86, h = Math.exp(-hb * 14) + 0.6 * Math.exp(-Math.max(0, hb - 0.18) * 14) * (hb > 0.18 ? 1 : 0); const fs = Math.max(0, Math.sin((t - tf) * 2.9)) ** 6; return t < th ? fs : lerp(fs, h, sm(th - 0.2, th + 0.5, t)); };
  const door22 = t => SET.doorRig20(t, { bulge: 1, leak: 0.5 + 2.2 * beat22(t), gone: [7], pops: [{ k: 2, t0: W(22, 'three'), to: G(2.6, -4.0, 0.02), h: 0.9 }, { k: 11, t0: W(22, 'three') + 0.18, to: LAMP22(), h: 0.4, stick: true }, { k: 16, t0: W(22, 'nails'), to: G(-2.4, -5.0, 0.02), h: 1.0 }] });
  LN[22] = { ...NIGHT(0.75, 'night2'), stage: (t, tag) => { SET.marks20('night2'); hood('baggy'); door22(t); pound21(t);
    const c = PD21(); SET.kneel('dan', c.clone(), faceTo(c, sq(4, 1, -12)), 1, t, { face: 'wow' }); SET.groundFeet('dan'); bury21(Math.max(t, W(21, 'buried') + 1));
    return {}; }, subs: [
    sp('spat', 0, (A, t) => { const c = PD21(); return mv(c.clone().add(v3(-0.6, 1.7, 2.6)), sq(0.5, 2.2, -12), c.clone().add(v3(-0.8, 1.6, 2.2)), sq(0.5, 2.2, -12), TM[22].start, W(22, 'its'))(t); }, { drift: DD }),
    sp('pulse', 'its', (A, t) => mv(sq(3.8, 1.6, -4.5), sq(0, 2.4, -12), sq(1.4, 2.0, -7.4), sq(0, 2.1, -12), W(22, 'its'), TM[23].start)(t), { drift: DS }),
  ] };
  // L23 "And my sleeves... looked shorter." Daniel digs out of the bags, looks at his arms: the sleeves end at his WRISTS now (the
  // rig x 1.05, the rewatch tell); he frowns. Medium, his face ~25 %.
  LN[23] = { ...NIGHT(0.75, 'night2'), stage: (t) => { SET.marks20('night2'); hood('short'); pound21(t); SET.doorRig20(t, { bulge: 1, leak: 0.5 + 0.8 * Math.max(0, Math.sin(t * 7.3)) ** 6, gone: [2, 7, 11, 16] });
    const c = PD21(), ry = faceTo(c, sq(4, 1, -12) .clone().lerp(sq(9.6, 1, -21), 0.5)); bury21(W(21, 'buried') + 1);
    if (t < W(23, 'looked') - 0.1) SET.digOut20('dan', c.clone().add(v3(0.6, 0, 0.5)), ry, sm(TM[23].start - 0.1, W(23, 'looked') - 0.15, t), t);
    else SET.lookSleeves20('dan', c.clone().add(v3(0.6, 0, 0.5)), ry, t); return {}; }, subs: [
    sp('sleeves', 0, (A, t) => { const c = PD21().add(v3(0.6, 0, 0.5)); return mv(c.clone().add(v3(1.4, 1.75, 3.0)), c.clone().add(v3(0, 1.35, 0)), c.clone().add(v3(1.2, 1.7, 2.6)), c.clone().add(v3(0, 1.35, 0)), TM[23].start, TM[24].start)(t); }, { drift: DD }),
  ] };
  // L24 NIGHT 3, the FULL moon: "Full moon.": wide, the full moon over the ridge; "Five Stompers.": low in the square, tilted up: all
  // five come down the meadow at once, cracks blazing; four hard footstep shakes.
  const N3 = [[-40, -100], [-18, -92], [6, -86], [28, -95], [48, -108]];
  const five24 = t => { N3.forEach(([x, z], k) => SET.stompWalk20(ST[k], { from: R(x, z - 24), yaw: (k - 2) * -0.06, t: t - TM[24].start + 3.2 + 0.31 * k, speed: 3.4, step: 4.4, glow: 1.6 })); };
  LN[24] = { ...NIGHT(1, 'night3'), stage: (t) => { five24(t); return {}; }, subs: [
    sp('five', 0, (A, t) => mv(sq(2, 9, -14), sq(-2, 26, -100), sq(2, 12, -24), sq(2, 20, -100), TM[24].start, TM[25].start)(t), { drift: DF, beats: [crash([24, 'five'], 0.75, { dur: 0.25 })] }),
  ] };
  // L25 four hard cuts, one per clause (crash-in on each verb): "The wall shattered.": blocks + Bricks + Kyle fly; "Stilts fell like
  // bowling pins.": three Stilt kids topple; "Stretches got knotted.": a Stomper ties two Stretch kids' arms; "Puffs got popped.":
  // a flat-hand swat, the Puff shrinks (ball 2.5 -> 1) and drops into the hay cart.
  const FLY25 = [['v28', -6, 0], ['v29', 2, 0.6], ['v30', 10, 1.3]];
  LN[25] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { SET.marks20('night3', { walk: false }); const ts = W(25, 'shattered');
    if (tag === 'wall') { SET.wall20(t > ts - 0.05 ? 'shattered' : 'built'); SET.stompWalk20(ST[0], { from: sq(2, 0.02, -44), yaw: 0, t: 2.0, speed: 3.4, step: 4.4 });
      if (t > ts - 0.05) { SET.debris20(sq(2, 1.6, -29), t - ts, { n: 20, kinds: ['ChStone', 'ChBrick', 'ChCoping'], speed: 9, up: 6, dir: v3(0, 0.4, 1), seed: 9 }); SET.dust20(sq(2, 1, -28), t - ts, { n: 14, r: 5, size: 3, rise: 2, life: 2.4, seed: 2 });
        FLY25.forEach(([id, x, d], k) => { const u = clamp((t - ts) / 1.1), p = sq(x, 0, -28 + 14 * u); p.y = 0.02 + 6 * Math.sin(PI * u * 0.9) + 0.3; const ch = S(id, p, PI + k, { t, face: 'fright', calm: true, nostance: true, pose: { fall: 1 } }); SET.role20(id, 'brick'); tip(id, p, v3(1, 0, 0.3 * k), 3.5 * u + d); }); }
      else gapsNear(2, 14).forEach((p, k) => st(['v28', 'v29', 'v30'][k], p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'fright', { role: 'brick', ry: PI }));
      return {}; }
    if (tag === 'pins') { const tb = W(25, 'bowling'); SET.stompWalk20(ST[1], { from: sq(-14, 0.02, -24), yaw: 0.25, t: 1.3, speed: 3.4, step: 4.4 });
      [['v33', -8, -6], ['k5', -4.5, -4], ['k6', -1, -6.5]].forEach(([id, x, z], k) => { const p = G(x, z); st(id, p, sq(-10, 2, -20), t + k, 'fright', { role: 'stilt', ro: { leg: 7.5 } });
        const a = sm(tb - 0.35 + 0.12 * k, tb + 0.35 + 0.12 * k, t) * 1.45; tip(id, p, v3(1, 0, 0.25 - 0.25 * k), a); }); return {}; }
    if (tag === 'knot') { st('v34', G(-14, 5), sq(6, 4, 21), t, 'fright', { role: 'stretch', ro: { extR: 6 } }); st('v31', G(-3, 5), sq(6, 4, 21), t, 'fright', { role: 'stretch', ro: { extL: 6 } });
      const r = SET.stompKnot20(ST[1], { p: sq(-8.5, 0.02, -7), yaw: 0.15, t: t - W(25, 'stretches') + 0.4, kids: ['v34', 'v31'] }); return {}; }
    // pop: the swat at "popped"; the ball 2.5 -> 1 and she drops into the hay cart
    const tp = W(25, 'popped'), u = sm(tp - 0.05, tp + 0.2, t), hay = MAP.HaySpot ? MAP.HaySpot.clone() : G(-16, 16, 1.6), air = G(-12, 11, 0);
    SET.stompSwat20(ST[2], { p: sq(-20, 0.02, -2), yaw: 0.55, t: t - tp + 0.8, target: air.clone().add(v3(0, 5.5, 0)), at: 0.8, side: 'L' });
    const pp = air.clone().lerp(hay, sm(tp + 0.05, tp + 0.6, t)); const fl = lerp(5.0, 0, sm(tp + 0.05, tp + 0.6, t));
    st('v35', pp, sq(-4, 2, 22), t, 'fright', { role: 'puff', ro: { ball: lerp(2.5, 1, u), float: fl, bob: 0, t }, noGround: true }); SET.groundFeet('v35', () => (t > tp + 0.6 ? hay.y : pp.y + fl));
    return {}; }, subs: [
    sp('wall', 0, (A, t) => fix(sq(8, 3.5, -3), sq(2, 6, -32))(), { drift: D0, beats: [crash([25, 'shattered'], 0.72)] }),
    sp('pins', 'stilts', (A, t) => fix(sq(10, 2.6, -1), sq(-5, 4.5, -6))(), { drift: D0, beats: [crash([25, 'bowling'], 0.72)] }),
    sp('knot', 'stretches', (A, t) => fix(sq(-2, 3, 19), sq(-8, 8, 0))(), { drift: D0, beats: [crash([25, 'knotted'], 0.72)] }),
    sp('pop', 'puffs', (A, t) => fix(sq(-4, 3.5, 24), sq(-13, 4.5, 12))(), { drift: D0, beats: [crash([25, 'popped'], 0.72)] }),
  ] };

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
    sp('grab', 0, (A, t) => mv(sq(2, 2.0, 22), sq(14, 6, 6), sq(2.4, 2.0, 21), sq(14, 6.5, 6), TM[26].start, W(26, 'lifted'))(t), { drift: D0, beats: [crash([26, 'grabbed'], 0.72)] }),
    sp('lift', 'lifted', (A, t) => { const C = A.C || sq(15, 12, 6); return mv(C.clone().add(v3(-11, -6, 13)), C.clone().add(v3(0, -2, 0)), C.clone().add(v3(-10, -3, 12)), C.clone().add(v3(0, 0.5, 0)), W(26, 'lifted'), TM[27].start)(t); }, { drift: D0 }),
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
    sp('scream', 0, (A, t) => mv(sq(-5, 3.4, 19.5), sq(1, 1.2, 0), sq(-4.4, 3.2, 18.5), sq(1, 1.2, 0), TM[27].start, W(27, 'so'))(t), { drift: D0, beats: [crash([27, 'run'], 0.7)] }),
    sp('run', 'so', (A, t) => ({ P: A.p.clone().add(v3(2.0, 0, 4.2)).setY(gy(A.p.x, A.p.z) + 1.3), L: A.p.clone().add(v3(0, 1.5, 0)) }), { drift: D0 }),
  ] };
  // L28 "Behind me, the Door blazed.": the Door WHITE-HOT, light rays, Daniel running away from it into the square; "My shadow
  // stretched across the square... huge.": THE SHADOW SHOT (STAGING 1d): low behind the Door, looking SSE: his shadow runs across
  // the cobbles and CLIMBS the south-row house fronts, GIANT-shaped; crash-in ON "huge". No ridge (it looks south).
  const runP28 = t => { const u = sm(TM[28].start - 0.6, TM[29].start, t); return G(lerp(2.0, 3.4, u), lerp(-6.4, -2.6, u)); };
  const hot28 = t => SET.doorRig20(t, { bulge: 1, hot: lerp(0.4, 1.2, sm(TM[28].start, W(28, 'blazed') + 0.3, t)), leak: lerp(1.5, 4, sm(TM[28].start, W(28, 'blazed'), t)), rays: sm(W(28, 'door') - 0.1, W(28, 'blazed') + 0.2, t), gone: [2, 7, 11, 16] });
  LN[28] = { ...NIGHT(1, 'night3'), lookOf: tag => (tag === 'shadow' ? { look: 'fnight', moon: 1, night: 0.3 } : NIGHT(1, null)), stage: (t, tag) => { others26(t); hood('short', { flap: 1 }); hot28(t);
    const p = runP28(t); SET.sprint20('dan', p, faceTo(p, sq(13.7, 0, 29.5)), t * 4.2, t);
    SET.stompHoldAt20(ST[0], { p: GS(), yaw: GSY, t, wrist: sq(15, 14, 3), kid: 'v29' }); SET.role20('v29', 'brick');
    if (tag === 'shadow') { SET.bunting20On = false; SET.giantShadow20(1, { aim: sq(16, 5, 30) }); }
    return { p }; }, subs: [
    sp('blaze', 0, (A, t) => mv(sq(-3.5, 1.6, 1.5), sq(1.6, 2.2, -8.5), sq(-3.0, 1.6, 0.6), sq(1.6, 2.2, -8.5), TM[28].start, W(28, 'my'))(t), { drift: DS }),
    sp('shadow', 'my', (A, t) => mv(sq(-6.0, 5.5, -9.0), sq(10, 3.5, 26), sq(-5.4, 5.2, -8.0), sq(10.5, 4.0, 26), W(28, 'my'), TM[29].start)(t), { drift: DF, beats: [crash([28, 'huge'], 0.72)] }),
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
    thr30(t, SET.hand('v29', 'ArmR'), sq(0.2, 2.2, -11.3)); return { K }; }, subs: [
    sp('yell', 0, (A, t) => ({ P: A.K.clone().add(v3(-4.5, 1.6, 3.0)), L: A.K.clone().add(v3(0, -0.3, 0)) }), { drift: DD, beats: [crash([30, 'fifth'], 0.7)] }),
    sp('throw', 'he', (A, t) => mv(sq(-8, 4.5, 6), sq(6, 8, -2), sq(-8.6, 3.2, 7.2), sq(1.5, 3.5, -9), W(30, 'he'), TM[31].start)(t), { drift: DS }),
  ] };
  // L31 "The Door exploded.": wide low from the side: the frame bursts into planks ON "exploded" (crash-in), dust, the lintel
  // stands; "White light hit my chest.": the light column bends across the square into Daniel's chest; he rises onto his toes.
  const PD31 = () => G(3.0, -3.0);
  LN[31] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); hood('short'); const te = W(31, 'exploded'); SET.wall20('shattered');
    SET.doorRig20(t, t < te ? { bulge: 1, hot: 1.3, leak: 4, rays: 1, gone: [2, 7, 11, 16] } : { explode: te, hot: 1.2, gone: [2, 7, 11, 16] });
    if (t > te) SET.dust20(sq(0, 0.6, -11), t - te, { n: 18, r: 4, size: 2.4, rise: 1.6, life: 2.4, layer: 'wood', seed: 4 });
    holdKyle(t, sq(15, 14, 3)); const toe = sm(W(31, 'hit') - 0.1, W(31, 'chest') + 0.2, t);
    st('dan', PD31(), sq(0, 2, -12), t, toe > 0.1 ? 'huge' : 'fright', { pose: { armsUp: 0.4 * toe } });
    if (toe > 0.01) { CH.dan.g.position.y += 0.18 * toe; SET.column20(1, MAP.DoorLight, chest('dan'), t, { bend: 1.5 }); }
    return {}; }, subs: [
    sp('boom', 0, (A, t) => mv(sq(-10, 2.2, 0), sq(-0.5, 3.0, -11), sq(-9.4, 2.1, -1), sq(-0.5, 3.0, -11), TM[31].start, W(31, 'white'))(t), { drift: DS, beats: [crash([31, 'exploded'], 0.7)] }),
    sp('beam', 'white', (A, t) => mv(sq(-4.5, 2.6, 4.5), sq(2.0, 2.4, -5.5), sq(-4.0, 2.6, 3.8), sq(2.2, 2.6, -5.0), W(31, 'white'), TM[32].start)(t), { drift: DS }),
  ] };
  // L32 THE GROW (1x -> 25x, cast20 grow20: tiptoe, hoodie short -> fit -> CROP, glasses scale): "And I grew.": low, tilting up as
  // he rises; "Past the roofs.": the roofline at his waist; "Past the Stompers.": wide from the south, his head clears the
  // grab Stomper's head (the size beat, BEFORE the joke); "My hoodie became a crop top.": the crop top + belly (crash-in on "crop").
  const PG = () => G(1.0, -4.0), gK = t => sm(W(32, 'and') - 0.05, W(32, 'stompers') + 0.25, t);
  LN[32] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); SET.wall20('shattered'); SET.bunting20On = false; SET.doorRig20(t, { explode: W(31, 'exploded'), hot: 1.2, gone: [2, 7, 11, 16] });
    holdKyle(t, sq(15, 14, 3)); if (CH.v29.setFace) CH.v29.setFace('amazed');
    const k = gK(t); const r = SET.grow20('dan', PG(), faceTo(PG(), sq(4, 1, 40)), k, t, { face: k > 0.9 ? 'sheepish' : undefined }); hood(k < 0.18 ? 'short' : t < W(32, 'crop') - 0.05 ? 'fit' : 'crop', { rig: false });
    chk('grow' + tag, 'k', k.toFixed(2), 's', r && r.s && r.s.toFixed(1), 'box', (() => { const b = new THREE.Box3().setFromObject(CH.dan.g); return [b.min.x - MAP.Sq.x, b.max.x - MAP.Sq.x, b.min.z - MAP.Sq.z, b.max.z - MAP.Sq.z, b.max.y].map(x => x.toFixed(1)).join(','); })());
    return {}; }, subs: [
    sp('grew', 0, (A, t) => mv(sq(-6, 1.2, 14), sq(1.0, 3, -4), sq(-9, 2.0, 20), sq(1.0, 15, -4), TM[32].start, W(32, 'past', 1))(t), { drift: D0 }),
    sp('stompers', 'past#1', (A, t) => mv(sq(6, 2.4, 44), sq(4, 26, -6), sq(6, 2.6, 42), sq(4, 28, -6), W(32, 'past', 1), W(32, 'my'))(t), { drift: DF }),
    sp('crop', 'my', (A, t) => mv(sq(10, 22, 36), sq(1, 27, -4), sq(9.5, 23, 34), sq(1, 27.5, -4), W(32, 'my'), TM[33].start)(t), { drift: DF, beats: [crash([32, 'crop'], 0.78)] }),
  ] };
  // L33 "I plucked Kyle out with two fingers.": the giant's right hand at the fist, Kyle pinched out (hanging from the fingertips);
  // "Threw that Stomper over the mountain.": wide from the south-west: the Stomper tumbles over the ridge, a dust plume beyond.
  const GIANT = (t, o = {}) => { const r = SET.grow20('dan', PG(), faceTo(PG(), sq(4, 1, 40)), 1, t, { face: o.face || 'brave' }); return r; };
  LN[33] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { others26(t); SET.wall20('shattered'); SET.bunting20On = false; SET.doorRig20(t, { explode: W(31, 'exploded'), hot: 1.2, gone: [2, 7, 11, 16] });
    GIANT(t);
    if (tag === 'pluck') { const tp = W(33, 'fingers'); const wr = sq(15, 14, 3); SET.stompHoldAt20(ST[0], { p: GS(), yaw: GSY, t, wrist: wr, kid: t < tp ? 'v29' : null, open: sm(tp - 0.2, tp + 0.1, t) });
      const cv = SET.stompCavity20(ST[0], 'R'); const X = t < tp ? cv.p.clone().add(v3(-1.5, 1.6, 0)) : cv.p.clone().add(v3(-6, 4 + 2 * sm(tp, tp + 0.6, t), 2)); SET.reach2('dan', 'ArmR', X); CH.dan.setFace && CH.dan.setFace('brave');
      if (t >= tp) { const h = SET.hand('dan', 'ArmR'); hangHand('v29', h.clone().add(v3(0, -0.4, 0)), PI / 2, t, 'amazed', 'ArmR'); SET.role20('v29', 'brick'); }
      else { SET.role20('v29', 'brick'); if (CH.v29.setFace) CH.v29.setFace('amazed'); }
      return {}; }
    const tt = W(33, 'threw'); SET.stompThrown20(ST[0], { t: t - tt, from: sq(8, 30, -8), to: sq(10, SET.ridgeY(10, -330), -330), dur: 2.6, apex: 70 });
    SET.throw20('dan', null, null, sm(tt - 0.3, tt + 0.4, t), t, { armOnly: true });
    st('v29', G(-6, 10), sq(-1, 10, -4), t, 'amazed', { role: 'brick' }); return {}; }, subs: [
    sp('pluck', 0, (A, t) => mv(sq(1, 8, 26), sq(12, 16, 3), sq(1.5, 8.5, 25), sq(12, 16.5, 3), TM[33].start, W(33, 'threw'))(t), { drift: DF }),
    sp('throw', 'threw', (A, t) => mv(sq(1.5, 3, 64), sq(4, 40, -100), sq(1.5, 3.5, 62), sq(4, 48, -160), W(33, 'threw'), TM[34].start)(t), { drift: DF }),
  ] };
  // L34 "The other four looked at me. At each other. And ran.": the four on the meadow look UP at the giant, at each other, turn and
  // RUN up the mountain arms pumping (the comedy run). Wide past the giant (screen right), the ridge + the full moon.
  const RUN34 = [[-30, -60], [-10, -66], [12, -62], [32, -58]];
  const run34 = t => { ST.forEach(s => (s.visible = false)); RUN34.forEach(([x, z], k) => SET.stompLookRun20(ST[k + 1 > 4 ? k : k + 1], { p: R(x, z), yaw: 0, t: t - W(34, 'the') + 0.1 + k * 0.17, up: head('dan'), other: sq(x + (k % 2 ? -20 : 20), 22, z), tOther: W(34, 'at', 1) - W(34, 'the') + 0.1, tTurn: W(34, 'and') - W(34, 'the') - 0.3 })); };
  LN[34] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { SET.marks20('night3', { walk: false }); SET.wall20('shattered'); SET.bunting20On = false; SET.doorRig20(t, { explode: W(31, 'exploded'), hot: 1.2, gone: [2, 7, 11, 16] });
    GIANT(t); run34(t); st('v29', G(-6, 10), sq(-1, 10, -4), t, 'amazed', { role: 'brick' }); return {}; }, subs: [
    sp('look', 0, (A, t) => mv(sq(-16, 4, -10), sq(-4, 20, -66), sq(-19, 6, -24), sq(-8, 16, -64), TM[34].start, W(34, 'and'))(t), { drift: DF }),
    sp('run', 'and', (A, t) => mv(sq(-14, 9, -18), sq(-2, 22, -90), sq(-13, 10, -20), sq(-2, 26, -110), W(34, 'and'), TM[35].start)(t), { drift: DF }),
  ] };
  // L35 "I didn't get nothing.": wide under the full moon: the 12-year-old giant in glasses + crop top where the wall used to be;
  // "My role was too big for the door.": the carving insert: the light traces the fifth figure up past the stone into a full GIANT;
  // "Mom was right. I grew into it.": back on him: sheepish grin, tugging the crop top down.
  const PW35 = () => G(0, -31);
  LN[35] = { ...NIGHT(1, 'night3'), stage: (t, tag) => { SET.marks20('night3', { walk: false }); ST.forEach(s => (s.visible = false)); SET.wall20('shattered'); SET.bunting20On = false;
    SET.doorRig20(t, { explode: W(31, 'exploded'), hot: 1.2, gone: [2, 7, 11, 16], trace: tag === 'trace' ? sm(W(35, 'my'), W(35, 'door') + 0.2, t) : tag === 'grin' ? 1 : 0 });
    const r = SET.grow20('dan', PW35(), PI, 1, t, { face: 'sheepish' });
    if (tag === 'grin') { const tg = sm(W(35, 'grew') - 0.3, W(35, 'grew') + 0.2, t); const hip = SET.torsoPt19('dan', 0, -0.75, -1.15); SET.reach2('dan', 'ArmR', hip.clone().add(v3(-4, 0, 0)).lerp(hip, tg * 0.6 + 0.4)); SET.reach2('dan', 'ArmL', hip.clone().add(v3(4, -2 * tg, 0))); }
    st('v29', G(-4, -6), sq(0, 30, -31), t, 'amazed', { role: 'brick' }); st('mia', G(-6.5, -4.5), sq(0, 30, -31), t, 'grin');
    return {}; }, subs: [
    sp('giant', 0, (A, t) => mv(sq(1.5, 2.4, 40), sq(0, 26, -29), sq(1.8, 2.6, 38), sq(0, 27, -29), TM[35].start, W(35, 'my'))(t), { drift: DF }),
    sp('trace', 'my', (A, t) => mv(sq(3.5, 1.8, 2), sq(1.6, 9.5, -12), sq(3.2, 1.8, 1.0), sq(1.6, 11.5, -12), W(35, 'my'), W(35, 'mom'))(t), { drift: DT }),
    sp('grin', 'mom', (A, t) => mv(sq(8, 36, 12), sq(0, 42, -31), sq(7.5, 36.5, 10), sq(0, 42, -31), W(35, 'mom'), TM[36].start)(t), { drift: DT }),
  ] };
  // L36 MORNING (fsun, the pale full day moon): "Now I'm the wall.": wide from the square looking N: giant Daniel sitting cross-legged
  // just north of the wall line; "Kyle rides my shoulder.": closer: Kyle on his shoulder, offering him a tiny thermos.
  const PS36 = () => G(0, -40);
  LN[36] = { look: 'fsun', moon: 1, day: true, night: 0, stage: (t, tag) => { SET.marks20('morning'); SET.morning20(true); SET.bunting20On = false;
    hood('crop'); SET.sitCross20('dan', PS36(), PI, t, { s: 25 }); SET.role20('v29', 'brick'); SET.shoulderRide20('v29', 'dan', t, { offer: lerp(0.3, 0.8, sm(W(36, 'rides'), W(36, 'shoulder') + 0.3, t)) });
    return { K: head('v29') }; }, subs: [
    sp('wall', 0, (A, t) => mv(sq(6, 3.0, 18), sq(0, 22, -40), sq(5.5, 3.2, 16), sq(0, 23, -40), TM[36].start, W(36, 'kyle'))(t), { drift: DF }),
    sp('ride', 'kyle', (A, t) => ({ P: A.K.clone().add(v3(26, 6, 40)), L: A.K.clone().add(v3(-4, -3, 0)) }), { drift: DD }),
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
    [['v0', -5, -6], ['v3', 4.8, -5.2], ['mayor', -4.6, -8.0]].forEach(([id, x, z], j) => st(id, G(x, z), sq(0, 3, -12), t + j, 'happy'));
    return { p }; }, subs: [
    sp('new', 0, (A, t) => mv(sq(5.5, 2.2, -1.0), sq(0, 4.5, -12), sq(-2.6, 1.5, -2.6), sq(0, 8.5, -12), TM[37].start, W(37, 'last'))(t), { drift: DS }),
    sp('mia', 'last', (A, t) => mv(sq(1.6, 1.6, -1.6), sq(0, 1.6, -10), sq(1.4, 1.5, -2.4), sq(0, 1.4, -8.8), W(37, 'last'), W(37, 'and'))(t), { drift: D0 }),
    sp('ping', 'and', (A, t) => { const p = A.p; return mv(p.clone().add(v3(1.4, 1.35, 3.4)), p.clone().add(v3(0, 1.3, -0.6)), p.clone().add(v3(1.1, 1.3, 2.8)), p.clone().add(v3(0, 1.3, -0.6)), W(37, 'and'), tC() + 1.0)(t); }, { drift: DT }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    T.SUB[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    T.SHOTS[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, li = i, spec = ln.subs.find(q => q.tag === tag), SB = spec && T.SUB[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs[0]; SB = T.SUB[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      SET.world20Reset(t); pre();
      const lk = own.lookOf ? own.lookOf(spec.tag) : own;
      look(lk.look, lk.look === 'froom' && MAP.Bedroom20 ? MAP.Bedroom20 : sq(0, 3, 0));
      SET.night20(lk.night || 0); SET.moon20(lk.moon || 1, lk.look === 'fsun' ? { day: true } : {}); SET.ridgeNight20(lk.look === 'fnight' ? 0.5 : 1); SET.doorLight20(0);
      SET.bunting20On = lk.look !== 'froom';
      const A = own.stage(t, spec.tag) || {};
      let { P, L } = spec.lens(A, t);
      if (lk.look !== 'froom') { const g1 = Math.max(gy(P.x, P.z) ?? -1e9, SET.gy20(P.x, P.z)); if (P.y < g1 + 0.35) P.y = g1 + 0.35; }
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      SET.world20After(t);
      // THE END: 1 s hold on Mia's grin after "creaking", then black (in-world: a black card on the lens)
      if (li === 37 && t > TM[37].end + 1.0) { const Cm = E.camera; Cm.updateMatrixWorld(true); const f = v3(0, 0, -1).applyQuaternion(Cm.quaternion); BLACK.position.copy(Cm.position).addScaledVector(f, 0.3); BLACK.quaternion.copy(Cm.quaternion); BLACK.visible = true; BLACK.updateMatrixWorld(true); }
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => (x).toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','),
        'feet', ['dan', 'v29', 'mia', 'v28', 'v33', 'v35'].filter(id => CH[id] && CH[id].g.visible).map(id => id + ' ' + (SET.footY(id) - gy(CH[id].g.position.x, CH[id].g.position.z)).toFixed(2)).join(' '));
    };
  }
}
