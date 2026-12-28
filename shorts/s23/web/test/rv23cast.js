// s23 MODEL REVIEW 2 (cast + poses + contact beats with the creatures) on the REAL town (world23 + creatures23), at the
// docs/STAGING.md lenses. Read-only on the project: builds the world + creatures itself (like web/test/world23.js).
//   TEST=rv23cast STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//   TEST=rv23cast LINES=a-b STEP=0.0333 node src/qa22.js
// Each view's local time t = u * DUR (DUR 3 s); 'at' pins a still moment. Measures print 'RV ...'.
import { world23, LAYOUT23 } from '../story/m23/world23.js';
import { creatures23 } from '../story/m23/creature23.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, SET, CH, world } = E;
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T23 = world23(E); const { PAR, WORM } = creatures23(E, T23);
  const tn = SET.tn, L = LAYOUT23, LOG = {};
  const once = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('RV', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const smt = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const hideAll = () => { for (const id of Object.keys(CH)) CH[id].g.visible = false; };
  const G = tn(0, 0, 0).y, gy = (x, z) => tn(0, SET.gh23(z), 0).y;
  const S = (id, p, ry, t, face = 'normal', o = {}) => { if (!CH[id]) return null; E.S(id, p.clone(), ry, { t, face, calm: true, ...o }); CH[id].setFace(face); SET.groundFeet(id, () => p.y); return CH[id]; };
  const Fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));     // forward of a character / the parrot at ry (ry 0 faces -z = north)
  const SOUTH = PI, NORTH = 0;
  const coverC = z => (SET.coverC23 ? SET.coverC23(z) : tn(0, 0, z));
  // the talon grab of a person: torso at C, the parrot above (facing ry), toes round the torso + arms
  const grab = (id, C, ry, t, o = {}) => { SET.held23(id, C, ry + (o.face ?? 0), t, { arms: o.arms ?? 'up', kick: o.kick ?? 0.5, face: o.mood });
    const K = { ry, pitch: o.pitch ?? 0.85, bodyY: 2.0, drop: o.drop ?? 2.35, ahead: o.ahead ?? 0.15 };
    PAR.root.userData.qaHeldBy = id; const B = PAR.heldBox(id);
    PAR.pose(PAR.carry({ ...K, p: PAR.carryP(C, K), t, box: B, close: o.close ?? 1, avoid: [PAR.heldBox(id, ['Head'])] }));
    return { gl: +PAR.gripClear('L', B).toFixed(3), gr: +PAR.gripClear('R', B).toFixed(3) }; };
  const clearOf = (id, parts = ['Head', 'Torso', 'LegL', 'LegR', 'ArmL', 'ArmR']) => { const r = {}; for (const k of parts) r[k] = PAR.obbClear(SET.partBox(id, k)).m; return r; };
  const DUR = 3;
  const views = {
    // 0 HOOK frame 0 (STAGING 0): Pike half-turned, front foot over the AJAR cover 45.8, the parrot diving from the north, the baker in the window
    0: { look: 'fdusk', wide: 50, fov: 72, P: () => tn(-6.6, 8, 31), L: () => tn(1.2, 2.4, 48.5), run(t) {
        SET.cover23(L.named.pike, 0.1); const r = SET.pikeTurn23('pike', tn(0.35, 0, 44.2), SOUTH, 1, t, { gy: () => G });
        PAR.pose(PAR.dive({ from: tn(0, 20, 6), to: tn(0.3, 0, 41.6) }, 0.86));
        const pane = T23.shopPane ? new THREE.Box3().setFromObject(T23.shopPane).getCenter(v3()) : tn(10.2, 2.4, 64.9);
        S('baker', pane.clone().add(v3(1.1, -2.0, 0)).setY(pane.y - 1.75), PI / 2, t, 'fright');
        once('hook', 'front', f3(r.front.clone().sub(tn(0, 0, 0))), 'pane', f3(pane.clone().sub(tn(0, 0, 0))), 'bakerFeet', +(SET.footY('baker') - G).toFixed(2)); } },
    // 1 L0 'takes': the talons closed round Pike's torso, lifting (crash-in)
    1: { look: 'fdusk', wide: 30, fov: 60, P: () => tn(-5.0, 3.6, 38.5), L: () => tn(0.3, 3.9, 44.2), run(t) {
        const r = SET.talonGrab23('pike', tn(0.35, 3.2 + 0.4 * t, 44.2), SOUTH, t, { face: 0, mood: 'fright' }); delete r.pose; SET.cover23(L.named.pike, 0.1 * (1 - smt(1.2, 1.45, t)));
        SET.carry23('pike', 'ArmR', 'briefcase'); once('grabPike' + Math.round(t), r, clearOf('pike'), 'feetUp', +(SET.footY('pike') - G).toFixed(2)); } },
    // 2 L2 'Gone': the briefcase spinning down on the cobbles at cover 45.8
    2: { look: 'fdusk', wide: 15, fov: 55, P: () => tn(2.2, 1.0, 48.6), L: () => tn(0.2, 0.3, 45.0), run(t) {
        SET.drop23('briefcase', tn(0.5, 1.2, 44.4), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4, 0)), t, 0.6, { spin: 3, tumble: 2, gy: () => G }); } },
    // 3 L3 robot walk: from the front walking backwards ahead of the group
    3: { look: 'fdusk', wide: 20, fov: 85, P: t => tn(0.2, 1.5, 58 + 1.05 * t), L: t => tn(0, 1.2, 52 + 1.05 * t), run(t) {
        SET.robotWalk23('dan', tn(-0.9, 0, 50.5), SOUTH, t, { gy: () => G }); SET.robotWalk23('mia', tn(0.7, 0, 50.8), SOUTH, t, { gy: () => G });
        SET.robotWalk23('k2', tn(-2.6, 0, 48.6), SOUTH, t, { gy: () => G }); SET.robotWalk23('k1', tn(2.5, 0, 48.2), SOUTH, t, { gy: () => G }); } },
    // 4 L4 Grandpa: neck brace, turns his whole body like a tank (orbit)
    4: { look: 'fdusk', wide: 15, fov: 70, P: t => tn(3.4 - t * 0.5, 1.9, 84.0), L: () => tn(0.4, 1.55, 80.0), run(t) {
        SET.turn23('gpa', tn(0.4, 0, 80.0), SOUTH, SOUTH + PI / 2, t, 0.3, { stiff: true, dur: 2.0, gy: () => G }); SET.stickAt && SET.stickAt('gpa', tn(0.4, 0, 80).add(v3(0.4, 0, 0.4))); } },
    // 5 L5 two-shot: Daniel steadies Mia's twitching head with two fingers
    5: { look: 'fdusk', wide: 15, fov: 62, P: () => tn(1.4, 1.6, 54.4), L: () => tn(0.1, 1.35, 50.6), run(t) {
        SET.twitch23('mia', tn(0.4, 0, 50.4), SOUTH - 0.2, t, [0.4, 1.2], { gy: () => G }); SET.carry23('mia', 'ArmL', 'bunny');
        const r = SET.steady23('dan', 'mia', t, { side: 1, gy: () => G }); once('steady', r.gap); } },
    // 6 L6 Grandpa's raised finger (medium)
    6: { look: 'fdusk', wide: 15, fov: 62, P: () => tn(0.6, 1.9, 83.6), L: () => tn(0.2, 1.7, 80.0), run(t) { SET.fingerUp23('gpa', tn(0.2, 0, 80.0), SOUTH, t, { gy: () => G }); } },
    // 7 L10 'Talons': Zoe turned toward the church, the talons hit the cover 87.8 (one step behind her), sparks
    7: { look: 'fdusk', wide: 30, fov: 70, P: () => tn(5.2, 1.6, 92.0), L: () => tn(0, 2.4, 87.0), run(t) {
        S('zoe', tn(0, 0, 86.0), NORTH, t, 'fright'); SET.cover23(L.named.zoe, 0.1 * (1 - smt(0.0, 0.25, t - 1.2)));
        const at = coverC(L.named.zoe); const sr = SET.talonStrike23(at, SOUTH, t, smt(0.6, 1.2, t), { avoid: ['zoe'], face: 'zoe' }); once('strikeZoeH', sr.ry, sr.push, sr.up, sr.clear, SET.parClear23('zoe'));
        if (SET.fx23 && t > 1.2) SET.fx23.sparks(at.clone().add(v3(0, 0.05, 0)), t - 1.2, 0);
        once('strikeZoe', clearOf('zoe')); } },
    // 8 L10/11 Zoe carried off, the backpack dropping
    8: { look: 'fdusk', wide: 30, fov: 70, P: () => tn(5.0, 2.0, 93.5), L: () => tn(0, 3.6, 86.8), run(t) {
        if (0) { LOG.dbgZ = 1; const out = []; for (const d of [2.35, 2.6, 2.9, 3.2, 3.5]) for (const ah of [0.15]) { const q = SET.talonGrab23('zoe', tn(0, 4.0, 86.6), SOUTH, 1.5, { face: PI, kick: 0.7, drop: d, ahead: ah, headGap: -9 });
          out.push([d, ah, q.gl, SET.parClear23('zoe', ['Head']), SET.parClear23('zoe', ['Torso'])]); } once('dbgGrab', out); }
        if (0) { LOG.dbgZ2 = 1; const q = SET.talonGrab23('zoe', tn(0, 4.0, 86.6), SOUTH, 1.5, { face: PI, kick: 0.7 }); delete q.pose; once('dbgSolved', q, SET.parClear23('zoe')); }
        const r = SET.talonGrab23('zoe', tn(0, 2.2 + 1.2 * t, 86.6), SOUTH, t, { face: PI, kick: 0.7 }); delete r.pose; SET.pack23(false);
        SET.drop23('pack', tn(0.9, 1.0, 87.4), new THREE.Quaternion(), t, 0.3, { tumble: 2, gy: () => G });   /* (harness: the act starts it at the worn pack's world matrix) */ once('grabZoe' + Math.round(t), r, clearOf('zoe')); } },
    // 9 L13 'grabbed': Mia spun round, Daniel holds her hand, the talons slam the cover 57.8
    9: { look: 'fdusk', wide: 25, fov: 62, P: () => tn(-4.2, 1.7, 52.6), L: () => tn(0.2, 1.4, 56.6), run(t) {
        S('mia', tn(0.45, 0, 56.4), NORTH, t, 'fright'); S('dan', tn(-0.6, 0, 56.3), SOUTH, t, 'fright');
        const g = SET.grabHand23('dan', 'ArmL', 'mia', 'ArmL'); SET.carry23('mia', 'ArmR', 'bunny');
        const at = coverC(L.named.mia); const sr = SET.talonStrike23(at, SOUTH, t, smt(0.3, 0.9, t), { avoid: ['mia', 'dan'], face: 'mia' }); once('strikeMiaH', sr.ry, sr.push, sr.clear);
        once('handMia', g.gap, 'mia', clearOf('mia'), 'dan', clearOf('dan')); } },
    // 10 L14 'It almost took me too': Mia in the talons, Daniel lifted off his feet holding her hand
    10: { look: 'fdusk', wide: 30, fov: 70, P: () => tn(-6.2, 2.2, 52.0), L: () => tn(0.3, 2.8, 57.0), run(t) {
        const r = SET.talonGrab23('mia', tn(0.3, 3.4, 57.4), SOUTH, t, { face: PI, arms: 'reach', kick: 0.5, tilt: 0.45 }); delete r.pose; SET.miaShoe23(1);
        const hm = SET.hand('mia', 'ArmL'); SET.hangFrom23('dan', hm, t, { arms: 'L', ry: NORTH + 0.2, below: 0.15 });
        SET.qaAllow22('dan', 'mia', { parts: ['ArmL', 'ArmR', 'LegL', 'LegR'], tol: 0.15 });
        once('lift' + Math.round(t), r, 'danFeet', +(SET.footY('dan') - G).toFixed(2), 'dan', clearOf('dan')); } },
    // 11 L14 'kept': the shoe in Daniel's hand (close)
    11: { look: 'fdusk', wide: 12, fov: 55, P: () => tn(1.0, 1.4, 60.2), L: () => tn(0, 1.1, 57.6), run(t) {
        SET.land23('dan', tn(0, 0, 57.4), SOUTH, t, 0.0, { face: 'fright', gy: () => G }); SET.carry23('dan', 'ArmR', 'shoe'); } },
    // 12 L17 'Me.': Daniel points at himself, the shoe in his pocket
    12: { look: 'fdusk', wide: 12, fov: 62, P: () => tn(0.2, 1.6, 54.0), L: () => tn(0, 1.4, 50.4), run(t) {
        const r = SET.pointSelf23('dan', tn(0, 0, 50.4), SOUTH, t, { gy: () => G }); SET.pocketShoe23(true); once('me', r.tipFront, r.hand); } },
    // 13 L20 legs shaking (ground level) + L22 squeeze face
    13: { look: 'fsunset', wide: 12, fov: 60, P: () => tn(0.9, 0.45, 106.2), L: () => tn(0, 0.55, 103.4), run(t) {
        SET.kneeKnock23('dan', tn(0, 0, 103.0), NORTH, t, { gy: () => G }); SET.fx23 && SET.fx23.pebbles(tn(0, G, 103.0), t, 1); } },
    14: { look: 'fsunset', wide: 12, fov: 60, P: () => tn(0.3, 2.0, 101.6), L: () => tn(0, 1.85, 104.0), run(t) {
        SET.turn23('dan', tn(0, 0, 104.0), SOUTH, NORTH, t, 1.0, { face: 'squeeze', face1: 'brave', gy: () => G }); } },
    // 15 L25 the netted parrot, one claw shoving through the net at Daniel's chest; he stumbles back toward cover 105.8
    15: { look: 'fsunset', wide: 30, fov: 70, P: () => tn(6.5, 2.2, 104.5), L: () => tn(0, 2.0, 100.5), run(t) {
        const r = SET.stumbleBack23('dan', tn(0, 0, 102.6), NORTH, t, 1.0, { dist: 0.9, gy: () => G }); CH.dan.g.updateMatrixWorld(true);
        const chest = SET.partBox('dan', 'Torso').c.clone().add(v3(0, 0, -1.0));
        PAR.pose(PAR.netThrash(t, { p: tn(0, 0, 96.2), ry: SOUTH, t0: 0.85, fast: 0.3, side: 'R', target: chest }));
        SET.net23({ c: tn(0, 0.05, 96.2), dome: 4.6 }); SET.netAnchors23 && SET.netAnchors23(0);
        const heel = SET.partBox('dan', 'LegL'); once('net', 'danZ', +(CH.dan.g.position.z - tn(0, 0, 0).z).toFixed(2), 'dan', clearOf('dan')); } },
    // 16 L29 the open claw reaching (not grabbing) + Daniel close
    16: { look: 'fsunset', wide: 20, fov: 55, P: () => tn(3.2, 2.0, 105.6), L: () => tn(0, 1.9, 101.6), run(t) {
        S('dan', tn(0, 0, 103.6), NORTH, t, 'realise'); CH.dan.g.updateMatrixWorld(true);
        const chest = SET.partBox('dan', 'Torso').c.clone().add(v3(0, 0.1, -1.2));
        PAR.pose(PAR.reachOpen(t, { p: tn(0, 0, 96.2), ry: SOUTH, side: 'R', target: chest, sole: v3(0, -0.3, 1).normalize() }));
        SET.net23({ c: tn(0, 0.05, 96.2), dome: 4.6 }); SET.netAnchors23 && SET.netAnchors23(0); once('reach', clearOf('dan')); } },
    // 17 L31 'grab': Daniel lifts the net edge with both fists and grabs the claw
    17: { look: 'fsunset', wide: 20, fov: 60, P: () => tn(4.6, 2.0, 106.4), L: () => tn(0, 1.5, 102.6), run(t) {
        SET.net23({ c: tn(0, 0.05, 96.2), dome: 4.6, lift: 0.6 }); SET.netAnchors23 && SET.netAnchors23(0);
        const A = tn(-0.5, 1.2, 102.45), B2 = tn(0.5, 1.2, 102.45); const r = SET.liftNet23('dan', A, B2, t, { dir: v3(0, 0, -1), gy: () => G });
        PAR.pose(PAR.reachOpen(t, { p: tn(0, 0, 96.2), ry: SOUTH, side: 'R', target: tn(0.35, 1.7, 102.2), sole: v3(0, -0.3, 1).normalize() }));
        const nb = T23.net ? new THREE.Box3().setFromObject(T23.net) : null; const pb = PAR.box(); once('liftNet', r.errL, r.errR, clearOf('dan'), 'netBox', nb ? [f3(nb.min.clone().sub(tn(0,0,0))), f3(nb.max.clone().sub(tn(0,0,0)))] : null, 'parBox', [f3(pb.min.clone().sub(tn(0,0,0))), f3(pb.max.clone().sub(tn(0,0,0)))]); } },
    // 18 L32 'bites': Daniel hangs from the claw, the parrot climbing, the worm's mouth snapping shut under his sneakers
    18: { look: 'fsunset', wide: 40, fov: 70, P: () => tn(7.0, 2.0, 111.5), L: () => tn(0, 5.0, 104.0), run(t) {
        let bt = PAR.burst(1.2, 0.5, { p: tn(0.6, 0, 104.4), ry: SOUTH + 0.1, h: 9, dur: 2.6 }); let hr = SET.hangClaw23('dan', bt.pose, t, { ry: NORTH });
        const lift = (G + 1.1) - hr.feet; bt = PAR.burst(1.2, 0.5, { p: tn(0.6, 0, 104.4).add(v3(0, lift, 0)), ry: SOUTH + 0.1, h: 9, dur: 2.6 }); hr = SET.hangClaw23('dan', bt.pose, t, { ry: NORTH }); once('hang', hr);
        SET.cover23(L.named.dan, 1); const feet = SET.footY('dan'), hole = coverC(L.named.dan);
        if (WORM) { WORM.pose({ base: hole, rise: Math.max(-0.35, (feet - 1.1 - hole.y) / 12.9), mouth: 0.05, lean: v3(CH.dan.g.position.x - hole.x, 0, CH.dan.g.position.z - hole.z) }); once('snap', 'gap', +(feet - WORM.mouthC().y).toFixed(2), 'feetUp', +(feet - G).toFixed(2), 'wormTorso', WORM.obbClear(SET.partBox('dan', 'LegL'))); }
        SET.net23({ c: tn(0, 0.05, 96.2), dome: 4.6, lift: 1 }); SET.netAnchors23 && SET.netAnchors23(0); } },
    // 19 L33 the nest: Mia jumps up, Zoe, Mr. Pike, two townsfolk, on the lining floor among blankets
    19: { look: 'fdusk', wide: 30, fov: 72, P: () => tn(4.6, L.nest.floor + 4.4, -35.0), L: () => tn(-0.3, L.nest.floor + 0.9, -42.4), run(t) {
        SET.nestInside23 && SET.nestInside23(1); const F0 = tn(0, L.nest.floor, 0).y, gN = () => F0;
        SET.jumpUp23('mia', tn(-0.4, L.nest.floor, -40.6), 0.6, t, 1.0, { gy: gN }); S('zoe', tn(1.4, L.nest.floor, -41.2), 0.9, t, 'happy');
        S('pike', tn(-2.0, L.nest.floor, -42.6), 0.4, t, 'happy'); SET.cap23(true); S('v3', tn(0.6, L.nest.floor, -43.4), 0.2, t, 'happy'); S('k1', tn(-1.0, L.nest.floor, -44.0), 0.1, t, 'gasp');
        once('nest', ['mia', 'zoe', 'pike'].map(id => +(SET.footY(id) - F0).toFixed(3))); } },
    // 20 L35 the baker holds up the biggest loaf to the parrot on the bakery roof (day, bars)
    20: { look: 'fday', wide: 40, fov: 75, P: () => tn(3.6, 2.1, 60.6), L: () => tn(0.6, 2.2, 65.0), run(t) {
        SET.bars23 && SET.bars23(1); SET.net23({ visible: false }); SET.netAnchors23 && SET.netAnchors23(0);
        const ryF = -PI / 2; const pp = tn(-1.5, 0, 65.0); const dl = [1, 1.5, 2, 2.5, 3].map(d => { PAR.pose(PAR.bread(3, { p: pp, ry: ryF, t0: 0.4, t1: 9, depth: d })); PAR.root.updateMatrixWorld(true); return [d, +(PAR.beakTip().y - G).toFixed(2)]; }); once('breadDepth', dl);
        PAR.pose(PAR.bread(t, { p: pp, ry: ryF, t0: 0.4, t1: 2.6, depth: 2.0 })); const roof = null; PAR.root.updateMatrixWorld(true);
        const bk = PAR.beakTip(), p0 = tn(bk.x - tn(0, 0, 0).x + 1.0, 0, bk.z - tn(0, 0, 0).z); let r = SET.holdUp23('baker', p0, PI / 2, t, { gy: () => G });
        if (r.loaf) { const off = r.loaf.position.clone().sub(CH.baker.g.position); const p1 = bk.clone().sub(off).add(v3(0.12, 0, 0)); p1.y = G; r = SET.holdUp23('baker', p1, PI / 2, t, { gy: () => G }); }
        once('breadT' + Math.round(t), 'beakToLoaf', r.loaf ? +bk.distanceTo(r.loaf.position).toFixed(2) : null, SET.parClear23('baker'));
        S('pike', tn(5.6, 0.12, 63.4), PI / 2 + 0.5, t, 'happy'); once('breadClear', clearOf('baker'));
        once('bread' + Math.round(t), 'roofY', roof, 'beak', f3(bk.clone().sub(tn(0, 0, 0))), 'loaf', r.loaf ? f3(r.loaf.position.clone().sub(tn(0, 0, 0))) : null, 'beakToLoaf', r.loaf ? +bk.distanceTo(r.loaf.position).toFixed(2) : null); } },
    // 21 L36 'wave': Daniel + Mia turned round, waving up at the steeple
    21: { look: 'fdusk', wide: 20, fov: 70, P: () => tn(0.4, 1.5, 54.5), L: () => tn(0, 2.2, 49.0), run(t) {
        SET.wave23('dan', tn(-0.7, 0, 51.0), NORTH, t, { gy: () => G }); SET.wave23('mia', tn(0.7, 0, 51.2), NORTH, t + 0.3, { gy: () => G }); } },
    // 22 L18/24 rooftop crew lying flat with the net (sunset)
    22: { look: 'fsunset', wide: 40, fov: 70, P: () => tn(2.0, 9.0, 91.0), L: () => tn(10.4, 6.2, 95.5), run(t) {
        const ids = ['gpa', 'v3', 'k1', 'baker']; ids.forEach((id, j) => { const x = 10.4 + 0.0, z = 93.4 + j * 1.6; const y = SET.roofY23 ? SET.roofY23(x, z) : 7;
          once('roof' + j, y); if (y == null) return; SET.lieProne23(id, tn(x, y, z), v3(0, 1, 0), v3(-1, 0, 0), t, { surf: 1 }); once('roofC' + j, f3(CH[id].g.position.clone().sub(tn(0, 0, 0))), CH[id].g.visible); }); } },
    23: { look: 'fdusk', wide: 12, fov: 62, P: () => tn(-1.6, 1.7, 53.6), L: () => tn(0, 1.4, 50.4), run(t) { const r = SET.pointSelf23('dan', tn(0, 0, 50.4), SOUTH, t, { gy: () => G }); SET.pocketShoe23(true); } },
    24: { look: 'fdusk', wide: 12, fov: 50, P: () => tn(0.8, 2.2, 83.4), L: () => tn(0.2, 2.0, 80.0), run(t) { S('gpa', tn(0.2, 0, 80.0), SOUTH, t, 'normal'); } },
  };
  [-1.2, -0.7, 0.7, 1.2].forEach((tl, j) => { views[25 + j] = { look: 'fdusk', wide: 30, fov: 62, P: () => tn(5.5, 3.0, 91.0), L: () => tn(0, 3.6, 86.6), run(t) {
    const r = SET.talonGrab23('zoe', tn(0, 3.4, 86.6), SOUTH, t, { face: PI, kick: 0.6, tilt: tl }); delete r.pose; once('tilt' + tl, r, SET.parClear23('zoe')); } }; });
  [-1.2, 1.2].forEach((tl, j) => { views[29 + j] = { look: 'fdusk', wide: 30, fov: 62, P: () => tn(-4.5, 4.0, 39.0), L: () => tn(0.35, 3.6, 44.2), run(t) {
    const r = SET.talonGrab23('pike', tn(0.35, 3.6, 44.2), SOUTH, t, { face: 0, kick: 0.6, tilt: tl }); delete r.pose; SET.carry23('pike', 'ArmR', 'briefcase'); once('tiltP' + tl, r, SET.parClear23('pike')); } }; });
  [[1.1, 0], [1.5, 0]].forEach(([tl, fc], j) => { views[31 + j] = { look: 'fdusk', wide: 30, fov: 70, P: () => tn(-6.2, 2.2, 52.0), L: () => tn(0.3, 2.8, 57.0), run(t) {
    const r = SET.talonGrab23('mia', tn(0.3, 3.4, 57.4), SOUTH, t, { face: fc, arms: 'reach', kick: 0.5, tilt: tl }); delete r.pose; SET.miaShoe23(1);
    const hm = SET.hand('mia', 'ArmL'); SET.hangFrom23('dan', hm, t, { arms: 'L', ry: NORTH + 0.2, below: 0.15 });
    SET.qaAllow22('dan', 'mia', { parts: ['ArmL', 'ArmR', 'LegL', 'LegR'], tol: 0.15 }); once('liftV' + j + Math.round(t), r, 'danFeet', +(SET.footY('dan') - G).toFixed(2), SET.parClear23('dan')); } }; });
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'rv23_' + i, P: [0, 2, 0], L: [0, 1, -5], drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      SET.worldReset23 && SET.worldReset23(); hideAll(); PAR.reset(); if (WORM) WORM.reset(); PAR.root.userData.qaHeldBy = undefined;
      const t = v.at ?? (u ?? 0.5) * DUR;
      try { v.run(t); } catch (e) { once('ERR' + i, String(e.stack).slice(0, 700)); }
      const P = v.P(t), Lk = v.L(t); SB.P = P.toArray(); SB.L = Lk.toArray();
      look(v.look, Lk); shadowWide(v.wide || 26); cam();
    };
    T.SUB[i] = [SB];
  }
}
