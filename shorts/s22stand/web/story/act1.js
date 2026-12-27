// s22 "We Sleep Standing Up" - ACT 1 (lines 0-11 = docs/shotlist.md S01-S23): THE HOOK (the Long Man's fingers already in a lit
// window, a neighbour strapped asleep on his board), "four houses tall" (he walks up Main Street), the neighbours + our family asleep
// standing up, the gags (the dog's tiny board, babies in hanging backpacks), the carved stone with the crooked white DOWN (CLUE 1),
// the Mayor's stall + his GOLD board, Daniel + Mia's boards, Monday's green fuzzy bread (CLUE 2), the baker pulled out board and all,
// the Mayor's loose-strap lie + TRIPLE STRAPS, Tuesday's rattling board ("I'm not scared": CLUE), Daniel's strap snaps, flat on the floor.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 11], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl22.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): world22 / the Long Man GLB rig are built
// only if missing (guards on SET.T22.rooms / SET.T22.LM.tapArm, as sl22.js).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never seconds:
// the narration is a PIPER PLACEHOLDER and the user's recording replaces it (only build/timing.json changes). Lenses are re-solved
// every frame and written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins) and drift ride on top.
import { world22 } from './m22/world22.js';
import { longMan22GLB } from './m22/longman22.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// QA gate r1 (SCRIPT.md line 4, CLUE 1): the servants' WHITE PAINT BUCKET + brush at the stone (they were missing: shotlist section 4).
// Existing modelled assets (bt_paint_can = an open can of white paint with drips and a bail handle, bt_paint_brush), loaded once.
const PAINT_GLB = await Promise.all(['bt_paint_can', 'bt_paint_brush'].map(n => new GLTFLoader().loadAsync(new URL(`../../assets/${n}.glb`, import.meta.url).href).catch(() => null)));
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #22 world
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  const T22 = SET.T22 && SET.T22.rooms ? SET.T22 : world22(E);
  const LM = T22.LM && T22.LM.tapArm ? T22.LM : longMan22GLB(E); T22.LM = LM;
  const tn = SET.tn, bd = SET.bd, BO = T22.boards, RMF = T22.rooms.fam;
  E.T22 = T22;
  // the paint bucket + brush (L4): one group, shown ONLY when a frame calls SET.stone22({ bucket: 1 }). Every act calls SET.stone22({})
  // in its per-frame reset, so the wrap below hides it on every other frame, whichever act renders it (pure function of t).
  const PAINTG = new THREE.Group(); PAINTG.name = 'paint22'; PAINTG.visible = false; world.add(PAINTG);
  PAINT_GLB.forEach((g, k) => { if (!g) return; const o = g.scene.clone(true); o.name = k ? 'paintBrush22' : 'paintCan22'; o.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); PAINTG.add(o); });
  if (!SET.stone22.paint22) { const f = SET.stone22; SET.stone22 = (o = {}) => { PAINTG.visible = !!o.bucket; return f(o); }; SET.stone22.paint22 = true; }
  // rest a prop flat on the cobbles at (x, z): scale s, yaw ry, extra tilt (rx, rz), its lowest point 1.5 cm above the ground (no z-fight)
  const restOn = (o, x, z, s, ry, rx = 0, rz = 0) => { if (!o) return; o.scale.setScalar(s); o.rotation.set(rx, ry, rz); o.position.set(x, 0, z); o.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o); o.position.y += SET.gy(x, z) + 0.015 - b.min.y; o.updateMatrixWorld(true); o.userData.qaRest = true; };
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
  const ST = i => TM[i].start, EN = i => TM[i].end;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const ramp = (t, t0, d = 0.3) => sm(t0, t0 + Math.max(0.25, d), t);              // every state change eased >= 0.25 s
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const ryTo = (p, X) => Math.atan2(-(X.x - p.x), -(X.z - p.z));
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const mid = ids => ids.filter(i => CH[i]).map(head).reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / Math.max(1, ids.filter(i => CH[i]).length));
  const mv = (P0, L0, P1, L1, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d)), L: X.clone().add(v3(0, dy, 0)) }; };
  const arc = (X, az0, az1, el, d0, d1, dy, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return around(X, lerp(az0, az1, k), el, lerp(d0, d1, k), dy); };
  const hArc = (ids, az0, az1, el, d0, d1, dy, ta, tb) => t => arc(mid(ids), az0, az1, el, d0, d1, dy, ta, tb)(t);
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT1', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const away = id => { if (CH[id]) E.S(id, v3(0, -200, 0), 0, { t: 0 }); };
  const hideCast = (keep = []) => Object.keys(CH).forEach(id => { if (!keep.includes(id)) away(id); });
  const st = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; const q = p.clone(); q.y = SET.gy(q.x, q.z); E.S(id, q, ry, { t, face, calm: true, ...pose }); CH[id].setFace(face); SET.groundFeet(id); SET.qaState22(id, 'feet'); return CH[id]; };
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i]);
  const NIGHT = { look: 'fnight' }, DAY = { look: 'fday' }, DAWN = { look: 'fdawn' }, DUSK = { look: 'fdusk' }, BED = { look: 'fbed', room: 'fam' }, FLY = { look: 'fflight' }, FIRE = { look: 'ffire' };
  const PB = T22.MAT.pillowB, PY = T22.MAT.pillowY;
  // ---- the bedroom (room-local SET.bd): the boards, the floor spots under the sill (STAGING 1c), the window
  const floorM = RMF.room.getObjectByName('room22_floor_fam');
  const FWIN = RMF.win;                                                    // { c (glass centre), right, up, out (-z), w, h }
  const strapKids = (t, o = {}) => { SET.sleepOn22('dan', BO.dan, t, { pillow: PB, face: 'closed', ...(o.dan || {}) }); SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'closed', ...(o.mia || {}) }); };
  const strapParents = t => { SET.sleepOn22('mom', BO.mom, t + 0.3, { face: 'closed' }); SET.sleepOn22('dad', BO.dad, t + 1.1, { face: 'closed' }); };
  const straps = (k, on) => { const b = BO[k]; if (b && b.userData.straps) b.userData.straps.forEach(s => s.visible = on); };
  // ---- the Long Man: the window reach from the road (review22_0 reachHouse), the head at the bedroom glass, walking, tapping
  const reachHouse = (key, side, u, o = {}) => { const Wn = SET.win22(key, side), out = Wn.out.clone(), rt = Wn.right.clone();
    const d0 = o.dist ?? 9.5, p = Wn.win.clone().addScaledVector(out, d0).setY(SET.MAP.Town22.y + 0.02), ry = Math.atan2(out.x, out.z);
    const fp = (a, b) => p.clone().addScaledVector(out, a).addScaledVector(rt, b);
    const base = { p, ry, drop: -2.6, hip: 0.55, spine: 0.4, neck: 0.1, head: [0.5, -0.1], legs: { L: fp(1.2, 1.6), R: fp(-0.6, -1.4) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.5 } } };
    LM.root.visible = true; LM.pose(LM.reachPose({ base, side: 'R', win: { c: Wn.win.clone().add(v3(0, o.dy ?? 0, 0)), n: out, w: Wn.w, h: Wn.h }, depth: o.depth ?? 0.55 }, u)); return Wn; };   // o.dy: the fingers enter lower in the opening (LM.openingMargin measured >= 0.28 m at dy -0.3)
  // "pulled him out. Board and all." (line 8): the hand carries the room board, the baker still strapped on it, up and away from the
  // window. The hold ring closes round the board's top edge (above his head); the board hangs from it, its face along the palm normal.
  // k 0..1 eased: from just outside the window up toward the giant's chest.
  const carryBoard = (key, t, k, o = {}) => { const Wn = SET.win22(key, 'L'), out = Wn.out.clone().setY(0).normalize(), rt = Wn.right.clone();
    const p = Wn.win.clone().addScaledVector(out, o.dist ?? 10).setY(SET.MAP.Town22.y + 0.02), ry = Math.atan2(out.x, out.z);
    const fp = (a, b) => p.clone().addScaledVector(out, a).addScaledVector(rt, b);
    const base = { p, ry, drop: lerp(-2.4, -0.8, k), hip: lerp(0.5, 0.2, k), spine: lerp(0.35, 0.15, k), neck: 0.1, head: [lerp(0.5, 0.3, k), -0.1], legs: { L: fp(1.2, 1.6), R: fp(-0.6, -1.4) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.5 } } };
    const n = out.clone();                                           // the board faces the street (its back on the palm)
    const C = Wn.win.clone().addScaledVector(out, 2.2 + 2.6 * k).add(v3(0, 1.4 + 6.5 * k + 0.12 * Math.sin(t * 2.3), 0));
    const H = LM.holdArm('R', C, n, { close: 1, ringY: 0.2, gap: 0.0, thumbDir: 'down' }); LM.root.visible = true; LM.pose({ ...base, arms: { ...base.arms, R: H } });
    const B = SET.roomBoard22(key, 'L'); const bh = 2.75; B.quaternion.setFromAxisAngle(v3(0, 1, 0), Math.atan2(n.x, n.z)); B.rotateX(0.06 * Math.sin(t * 1.7));
    B.position.copy(C).add(v3(0, -(bh + 0.06), 0)).addScaledVector(n, -0.12); B.updateMatrixWorld(true); B.visible = true;
    return { C, B }; };
  const walkStreet = (t, t0) => { LM.root.visible = true; LM.pose(LM.walkPose(t, { from: tn(0.5, 0.02, 104), ry: PI, t0, steps: 5, T: 1.6, L: 4.5 })); };
  // ---- props
  const holdBread = (grip, on = 1) => { const br = T22.bread; if (!br) return; br.visible = on > 0.5; if (!br.visible) return; br.position.copy(grip.p); br.quaternion.copy(grip.q); br.translateY(-0.12); SET.flies22(br, E.T || 0); };
  // the strapped neighbour in the hook house (line 0), the baker in the bakery room (8), the townsfolk on boards (22)
  const KEYS = T22.keys;
  const LMMAT = (() => { let m = null; LM.root.traverse(n => { if (!m && n.isMesh) m = n.material; }); return m; })();
  // QA gate r1: in the window close-ups (L0 hook, L8 bakery reach) the arm is seen along its length, so the grazing rim (pow 6)
  // lit the whole cylinder: the black hand read as a slate-blue pipe. A low rim there keeps him matte black against the lit window.
  const RIM_CLOSE = 0.03;
  const rimK = k => { const sh = LMMAT && LMMAT.userData.sh; if (sh) sh.uniforms.uRimK.value = k; };

  // ================================================================================================ ACT 1 (lines 0-11)
  // L0 THE HOOK, frame 0 MID-ACTION: low across Main Street, the Long Man (whole height, top 70 %) bent to the z-47 window, the long
  // fingers already inside it, a neighbour strapped to his board in the lit room; "the Long Man": the wide from up the street (all
  // 29 m of him over the roofs), crash-in on 'takes' as the man's eyes snap open.
  // r1 (act1): frame 0 is now the lens just outside the lit window: the sleeper framed in it, the black fingers (each longer than he
  // is tall) already sliding in over the sill toward him; the reach goes 1.7 m deep (toward his face) by 'the'. His eyes snap open on
  // 'takes' (eased 0.25 s: SET.sleepOn22 awake weight).
  const hookU = t => lerp(0.55, 1.0, sm(ST(0), W(0, 'the'), t));
  const hook = (t) => { const k = KEYS.hook; SET.winState22(k, 'L', { lit: 1, open: 1 }); const Bd = SET.roomBoard22(k, 'L'); const aw = ramp(t, W(0, 'takes'), 0.25);
    SET.sleepOn22('dad', Bd, t, { face: aw > 0.5 ? 'scared' : 'closed', awake: aw });
    reachHouse(k, 'L', hookU(t), { depth: 1.7, dy: -0.3 }); };   // dy -0.3: the fingers slide in at his chest, his face stays clear
  LN[0] = { ...NIGHT, stage: (t, tag) => { hideCast(['dad']); hook(t); if (tag === 'hook') rimK(RIM_CLOSE); return {}; }, subs: [
    sp('hook', 0, (A, t) => { const Wn = SET.win22(KEYS.hook, 'L'), w = Wn.win.clone(), o = Wn.out, r = Wn.right, sl = Wn.back.clone().setY(w.y + 0.05);
      return mv(w.clone().addScaledVector(o, 2.25).addScaledVector(r, -0.58).add(v3(0, -0.16, 0)), sl.clone().addScaledVector(o, 0.3).addScaledVector(r, -0.15).add(v3(0, 0.05, 0)), w.clone().addScaledVector(o, 1.85).addScaledVector(r, -0.52).add(v3(0, -0.1, 0)), sl.clone().addScaledVector(o, 0.3).addScaledVector(r, -0.15).add(v3(0, 0.08, 0)), ST(0), W(0, 'the'))(t); }, { drift: DT, wide: 30 }),
    sp('wide', 'the', (A, t) => mv(tn(-1, 9, 88), tn(-9, 10, 47), tn(-2, 8.5, 82), tn(-10, 8, 47), W(0, 'the'), ST(1))(t), { drift: DF, wide: 90, beats: [crash([0, 'takes'], 0.6)] }),
  ] };
  // L1 "He's four houses tall.": he walks up Main Street toward the lens, the house rows for scale (THUD per plant: LM.walkPlants);
  // "His fingers slide through windows": close on the hook window, the fingers sliding in (u 0 -> 1 keyed 'slide' -> 'out').
  LN[1] = { ...NIGHT, stage: (t, tag) => { hideCast(tag === 'fingers' ? ['dad'] : []);
    if (tag === 'walk') walkStreet(t, ST(1) - 1.2);
    else { const k = KEYS.hook; SET.winState22(k, 'L', { lit: 1, open: 1 }); SET.sleepOn22('dad', SET.roomBoard22(k, 'L'), t, { face: 'closed' }); reachHouse(k, 'L', lerp(0.0, 0.9, sm(W(1, 'slide'), W(1, 'out'), t)), { depth: 1.2 }); }   // depth 1.2: the tips end 0.9 m INSIDE the opening (0.55 stopped them at the jamb)
    return {}; }, subs: [
    sp('walk', 0, (A, t) => { const Lq = LM.root.position.clone().add(v3(0, 13, 0)); return mv(tn(-3.5, 1.6, 80), Lq, tn(-3.8, 1.5, 77), Lq, ST(1), W(1, 'his'))(t); }, { drift: DS, wide: 70 }),
    sp('fingers', 'his', (A, t) => { const Wn = SET.win22(KEYS.hook, 'L'); const c = Wn.win.clone(); return mv(c.clone().addScaledVector(Wn.out, 3.4).addScaledVector(Wn.right, 2.6).add(v3(0, 0.05, 0)), c.clone().addScaledVector(Wn.out, 0.3).add(v3(0, 0.4, 0)), c.clone().addScaledVector(Wn.out, 3.0).addScaledVector(Wn.right, 2.3).add(v3(0, 0.1, 0)), c.clone().addScaledVector(Wn.out, 0.15).add(v3(0, 0.42, 0)), W(1, 'his'), ST(2))(t); }, { drift: DD, wide: 40 }),
  ] };
  // L2 "So nobody lies down. Ever.": the neighbours' bedroom, a family of three asleep upright on their boards (Dad snoring);
  // "We sleep standing up": OUR bedroom wide, all four strapped (Mom + Dad on the side wall, the kids by the window).
  LN[2] = { lookOf: () => BED, stage: (t, tag) => {
    if (tag === 'nb') { hideCast(['v3', 'v7', 'k2']); SET.useRoom22('nb'); const NB = T22.rooms.nb.boards; SET.sleepOn22('v3', NB.dad, t, { face: 'snore' }); SET.sleepOn22('v7', NB.mom, t + 0.4, { face: 'closed' }); SET.sleepOn22('k2', NB.kid, t + 0.8, { face: 'closed' }); }
    else { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapKids(t); strapParents(t); }
    return {}; }, subs: [
    // r1 (act1): the vertical frame cannot hold a whole family across a 7.6 m room: an eased PAN from the kid (side wall) + Dad to Dad
    // (snoring) + Mom; then ours from Mom + Dad on the side wall across to Daniel + Mia by the window
    sp('nb', 0, (A, t) => { const at = (x, y, z) => T22.rooms.nb.at(x, y, z); return mv(at(1.5, 1.85, 2.5), at(-2.9, 1.45, -1.0), at(1.1, 1.8, 2.15), at(-2.65, 1.45, -1.35), ST(2), W(2, 'we'))(t); }, { drift: DT, wide: 12 }),
    sp('fam', 'we', (A, t) => mv(bd(1.5, 1.85, 2.4), bd(0.1, 1.35, -2.8), bd(1.7, 1.85, 2.55), bd(-3.2, 1.4, 0.3), W(2, 'we'), ST(3))(t), { drift: DT, wide: 12 }),
  ] };
  // L3 GAGS: the dog strapped on its tiny board (grumpy brows), push-in; "Babies": three babies in hanging backpacks, kicking.
  LN[3] = { lookOf: () => BED, stage: (t, tag) => { hideCast(tag === 'babies' ? ['tod', 'lk1', 'lk2'] : []);
    if (tag === 'dog') { SET.useRoom22('fam'); if (T22.dog && SET.dogGrump22) SET.dogGrump22(T22.dog, 1); }
    else { SET.useRoom22('nur'); SET.packs22(t); SET.packBabies22(t); }
    return {}; }, subs: [
    sp('dog', 0, (A, t) => mv(bd(2.6, 2.15, -1.05), bd(3.35, 1.05, -2.3), bd(2.75, 2.0, -1.4), bd(3.35, 1.05, -2.3), ST(3), W(3, 'babies'))(t), { drift: DT, wide: 12 }),
    sp('babies', 'babies', (A, t) => { const at = (x, y, z) => T22.rooms.nur.at(x, y, z); return mv(at(-2.1, 2.3, 0.5), at(-2.3, 2.2, -2.8), at(-2.3, 2.3, 0.15), at(-2.3, 2.2, -2.8), W(3, 'babies'), ST(4))(t); }, { drift: DT, wide: 12 }),
  ] };
  // L4 THE STONE by day: low on the plinth, a crane up to the whole carving (CLUE 1: the crooked white DOWN, held > 1 s); two of
  // the Mayor's servants "cleaning" it on either side (the white paint bucket is NOT modelled yet: docs section 4).
  LN[4] = { ...DAY, stage: (t) => { hideCast(['v12', 'v13']); SET.stone22({ paint: 1, bucket: 1 });
    { const c = tn(-1.15, 0, -1.9), b = tn(-0.35, 0, -1.65); restOn(PAINTG.children.find(o => o.name === 'paintCan22'), c.x, c.z, 1.7, 0.4);
      const br = PAINTG.children.find(o => o.name === 'paintBrush22'); if (br) { br.rotation.set(0, 0, 0); br.scale.setScalar(1); br.updateMatrixWorld(true); const sz = new THREE.Box3().setFromObject(br).getSize(v3());
        restOn(br, b.x, b.z, 1.7, -0.5, sz.y > Math.max(sz.x, sz.z) ? 0 : 0, sz.y > Math.max(sz.x, sz.z) ? PI / 2 : 0); } }   // the brush lies flat beside the can (its long axis horizontal)
    st('v12', tn(-2.2, 0, -2.3), ryTo(tn(-2.2, 0, -2.3), tn(-1.2, 0, -6)), t, 'normal'); st('v13', tn(2.2, 0, -2.2), ryTo(tn(2.2, 0, -2.2), tn(1.2, 0, -6)), t + 0.5, 'normal'); return {}; }, subs: [
    sp('stone', 0, (A, t) => mv(tn(1.0, 1.4, 3.6), tn(0, 2.2, -6), tn(0.6, 2.2, 2.8), tn(0, 2.65, -6), ST(4), ST(5))(t), { drift: DS, wide: 30 }),
  ] };
  // L5 the Mayor's stall (BOARDS FOR SALE, the plain + triple boards), he gestures; "His own is gold": closer, his palm ON the gold board.
  const goldP = () => T22.goldBoard.getWorldPosition(v3());
  // r1 (act1): the Mayor stands BESIDE the gold board (it on his right, both facing the customers): r1 had him in front of it with the
  // board behind him, so the reach went back + up (arm in the air). His right palm goes ON the board face at chest height (reachW22,
  // eased 0.4 s from 'his'); the left hand stays down.
  const goldF = () => v3(0, 0, 1).applyQuaternion(T22.goldBoard.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
  const mayorAt = () => { const g = goldP(), F = goldF(), Tz = v3(-F.z, 0, F.x); if (Tz.z < 0) Tz.negate(); const p = g.clone().addScaledVector(F, -0.25).addScaledVector(Tz, 0.92); p.y = SET.gy(p.x, p.z); return { g, F, Tz, p }; };
  LN[5] = { ...DAY, stage: (t, tag) => { hideCast(['mayor']); const { g, F, Tz, p } = mayorAt();
    st('mayor', p, ryTo(p, p.clone().addScaledVector(F, 3).addScaledVector(Tz, 0.6)), t, 'happy');
    const w = tag === 'gold' ? ramp(t, W(5, 'his'), 0.4) : 0; if (w > 0) SET.reachW22('mayor', 'ArmR', g.clone().addScaledVector(F, 0.1).addScaledVector(Tz, 0.16).add(v3(0, 1.42, 0)), w);
    return {}; }, subs: [
    sp('stall', 0, (A, t) => { const g = goldP().add(v3(-0.3, 1.3, 0.4)); return arc(g, -118, -106, 8, 7.4, 6.6, 0, ST(5), W(5, 'his'))(t); }, { drift: DS, wide: 30 }),
    sp('gold', 'his', (A, t) => { const { g, p } = mayorAt(); const X = g.clone().lerp(p, 0.5).add(v3(0, 1.45, 0)); return arc(X, -97, -88, 5, 4.1, 3.6, -0.1, W(5, 'his'), ST(6))(t); }, { drift: DD, wide: 20 }),
  ] };
  // L6 "I'm Daniel.": Daniel awake on his board (glasses, blue hoodie), body toward the lens; "My little sister Mia's board": pan right
  // past the window to Mia asleep on hers.
  LN[6] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); strapKids(t, { dan: { awake: true, face: 'friendly', lookAt: bd(-1.2, 1.85, 0.1) } }); return {}; }, subs: [
    sp('dan', 0, (A, t) => mv(bd(-1.4, 1.85, -0.35), bd(-1.72, 1.6, -2.8), bd(-1.55, 1.82, -0.65), bd(-1.72, 1.6, -2.8), ST(6), W(6, 'my'))(t), { drift: DT, wide: 12 }),
    sp('mia', 'my', (A, t) => mv(bd(1.0, 1.6, -0.6), bd(1.6, 1.4, -2.8), bd(0.15, 1.8, 2.3), bd(-0.05, 1.4, -2.8), W(6, 'my'), ST(7))(t), { drift: DT, wide: 12 }),
  ] };
  // L7 Monday dusk at the family's front door: the beaming baker waves the green fuzzy loaf (flies) at Dad, who leans back from it;
  // "Fresh today!": close on the loaf in the baker's raised hand (CLUE 2: held from 'fresh' to the cut, > 1 s with the line's end).
  const porch = () => { const Wn = SET.win22(KEYS.family, 'L'); const g = Wn.win.clone(); g.y = SET.gy(g.x, g.z); return { Wn, base: g, out: Wn.out.clone().setY(0).normalize(), rt: Wn.right.clone().setY(0).normalize() }; };
  const porchPos = () => { const P = porch(); const pb = P.base.clone().addScaledVector(P.out, 4.2).addScaledVector(P.rt, 1.75), pd = P.base.clone().addScaledVector(P.out, 4.2).addScaledVector(P.rt, -0.55); return { P, pb, pd }; };
  LN[7] = { ...DUSK, stage: (t, tag) => { hideCast(['baker', 'dad']); const { P, pb, pd } = porchPos();
    const r = SET.waveLoaf22('baker', pb, ryTo(pb, pd.clone().addScaledVector(P.out, 2.4)), t, {});
    const wF = tag === 'bread' ? ramp(t, W(7, 'fresh') - 0.05, 0.3) : 0;
    if (wF > 0) { CH.baker.g.updateMatrixWorld(true); const Dn = pd.clone().addScaledVector(P.out, 2.4).sub(pb).setY(0).normalize(); const X = CH.baker.P.ArmR.getWorldPosition(v3()).addScaledVector(Dn, 0.62).add(v3(0, 0.1, 0)); SET.reachW22('baker', 'ArmR', X, wF); r.grip = { p: SET.hand('baker', 'ArmR'), q: CH.baker.P.ArmR.getWorldQuaternion(new THREE.Quaternion()) }; }
    holdBread(r.grip, 1);
    st('dad', pd, ryTo(pd, pb.clone().addScaledVector(P.out, 2.4)), t, 'worried');
    return {}; }, subs: [
    sp('baker', 0, (A, t) => { const { P, pb, pd } = porchPos(); const c = pb.clone().lerp(pd, 0.5).add(v3(0, 1.9, 0)); return mv(c.clone().addScaledVector(P.out, 5.0).addScaledVector(P.rt, 0.4).add(v3(0, -0.45, 0)), c.clone().add(v3(0, -0.45, 0)), c.clone().addScaledVector(P.out, 4.4).addScaledVector(P.rt, 0.3).add(v3(0, -0.45, 0)), c.clone().add(v3(0, -0.4, 0)), ST(7), W(7, 'fresh'))(t); }, { drift: DD, wide: 20 }),
    sp('bread', 'fresh', (A, t) => { const b = T22.bread.getWorldPosition(v3()); const P = porch(); const Lb = b.clone().lerp(head('baker'), 0.45).add(v3(0, 0.14, 0)); return mv(b.clone().addScaledVector(P.out, 3.4).addScaledVector(P.rt, 2.6).add(v3(0, 0.3, 0)), Lb, b.clone().addScaledVector(P.out, 3.1).addScaledVector(P.rt, 2.45).add(v3(0, 0.28, 0)), Lb, W(7, 'fresh'), ST(8))(t); }, { drift: DD, wide: 12, beats: [crash([7, 'fresh'], 0.75)] }),
  ] };
  // L8 the bakery at night from the square: the hand slides in the baker's upstairs window, the baker strapped inside; crash 'pulled';
  // "Board and all": the arm drawn back out (u 1 -> 0), the window empty and dark.
  // r1 (act1): the reach is seen from just outside the baker's window at its height (the sleeper inside readable, the hand entering on
  // the far side of the lens, the arm rising out of frame), the fingers 2.2 m deep by 'pulled' (crash-in), his eyes snap open (0.25 s);
  // "Board and all.": the wide, the hand CARRYING the board up and away with the baker still strapped on it (carryBoard), the window dark.
  LN[8] = { ...NIGHT, stage: (t, tag) => { hideCast(['baker']);
    if (tag === 'reach') { SET.winState22('BAK', 'L', { lit: 1, open: 1, board: 1 }); const aw = ramp(t, W(8, 'pulled'), 0.25);
      SET.sleepOn22('baker', SET.roomBoard22('BAK', 'L'), t, { face: aw > 0.5 ? 'fright' : 'closed', awake: aw }); reachHouse('BAK', 'L', lerp(0.35, 1.0, sm(ST(8), W(8, 'pulled'), t)), { dist: 10, depth: 2.2, dy: -0.4 }); rimK(RIM_CLOSE); }
    else { SET.winState22('BAK', 'L', { lit: 0.25, open: 1 }); const r = carryBoard('BAK', t, eio((t - W(8, 'board') + 0.25) / (ST(9) - W(8, 'board') + 0.25)));
      SET.sleepOn22('baker', r.B, t, { face: 'fright', awake: 1, tremble: 1 }); SET.qaState22('baker', 'back', r.B); }
    return {}; }, subs: [
    sp('reach', 0, (A, t) => { const Wn = SET.win22('BAK', 'L'), c = Wn.win.clone(), o = Wn.out, r = Wn.right, hb = head('baker').add(v3(0, -0.3, 0)).addScaledVector(o, 0.15);
      return mv(c.clone().addScaledVector(o, 2.6).addScaledVector(r, -0.95).add(v3(0, -0.25, 0)), hb, c.clone().addScaledVector(o, 2.3).addScaledVector(r, -0.9).add(v3(0, -0.3, 0)), hb, ST(8), W(8, 'board'))(t); }, { drift: DT, wide: 20, beats: [crash([8, 'pulled'], 0.66)] }),
    sp('out', 'board', (A, t) => { const Wn = SET.win22('BAK', 'L'), c = Wn.win.clone(), C = LM.root.visible ? LM.loopCentre('R') : c; return mv(c.clone().addScaledVector(Wn.out, 14).addScaledVector(Wn.right, -5.5).setY(c.y - 1.5), c.clone().lerp(C, 0.8).add(v3(0, -0.9, 0)), c.clone().addScaledVector(Wn.out, 12.5).addScaledVector(Wn.right, -4.8).setY(c.y - 1.0), c.clone().lerp(C, 0.85).add(v3(0, -0.9, 0)), W(8, 'board'), ST(9))(t); }, { drift: DF, wide: 60 }),
  ] };
  // L9 the morning square: the Mayor at his stall, one hand up (the loose strap), shaking his head; "Then sold everyone triple
  // straps": the TRIPLE STRAPS banner unrolls (eased from 'then'), a queue of townsfolk in front of the stall.
  LN[9] = { ...DAY, stage: (t, tag) => { const Q = VX.filter(i => i !== 'v2').slice(0, 6); hideCast(['mayor', ...(tag === 'queue' ? Q : [])]);
    const p = tn(9.1, 0, 5.4); st('mayor', p, ryTo(p, tag === 'queue' ? tn(6, 0, 4.6) : tn(2, 0, 6)), t, tag === 'queue' ? 'happy' : 'worried'); if (tag === 'mayor') { SET.aim('mayor', 'ArmR', 2.35, 0, 0.5); if (CH.mayor.P.Head) CH.mayor.P.Head.rotateY(0.25 * Math.sin(t * 5)); }
    SET.banner22(tag === 'queue' ? sm(W(9, 'then'), W(9, 'then') + 0.6, t) : 0);
    // the first two in frame, a gap, the rest of the queue out of frame right (no head on the frame edge)
    if (tag === 'queue') Q.forEach((id, j) => { const q = j < 2 ? tn(6.9 - j * 1.25, 0, 4.4 + 0.25 * j) : tn(3.4 - (j - 2) * 1.25, 0, 5.0 + 0.25 * (j % 2)); st(id, q, ryTo(q, tn(11, 0, 3)), t + j * 0.6, 'normal'); });
    return {}; }, subs: [
    sp('mayor', 0, (A, t) => { const h = head('mayor'); return arc(h, -60, -48, 4, 3.6, 3.1, -0.3, ST(9), W(9, 'then'))(t); }, { drift: DD, wide: 20 }),
    sp('queue', 'then', (A, t) => mv(tn(1.5, 2.5, -3.0), tn(8.6, 1.8, 4.0), tn(1.65, 2.48, -2.8), tn(8.6, 1.8, 4.0), W(9, 'then'), ST(10))(t), { drift: DS, wide: 30 }),
  ] };
  // L10 Tuesday night, late: Mia on her rattling board, trembling, "I'm not scared, Danny." (CLUE: she shakes as she says it).
  LN[10] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); strapKids(t, { mia: { awake: true, face: 'fake', rattle: 5, tremble: 1, lookAt: bd(-1.2, 1.9, -1.5) }, dan: { awake: true, face: 'scared', lookAt: bd(1.6, 1.4, -2.4) } }); return {}; }, subs: [
    sp('rattle', 0, (A, t) => mv(bd(0.4, 1.6, 0.6), bd(1.5, 1.25, -2.7), bd(0.9, 1.5, 0.1), bd(1.55, 1.25, -2.7), ST(10), W(10, "i'm"))(t), { drift: DT, wide: 12 }),
    sp('scared', "i'm", (A, t) => mv(bd(1.0, 1.5, -0.6), bd(1.6, 1.3, -2.7), bd(1.25, 1.5, -0.95), bd(1.6, 1.3, -2.7), W(10, "i'm"), ST(11))(t), { drift: DT, wide: 12, fov: 75 }),
  ] };
  // L11 "Then my strap snapped.": Daniel's chest strap snaps ON 'snapped', he tips off the board; "I fell flat on the floor":
  // landed flat on his back (strapFall22: SAT vs the footrest, lands +4 mm), eyes wide, seen from his feet end.
  LN[11] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam'); SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'closed' });
    SET.strapFall22('dan', BO.dan, t, W(11, 'snapped'), { floor: floorM, dur: 0.62 }); return {}; }, subs: [
    sp('snap', 0, (A, t) => mv(bd(0.4, 1.5, 0.9), bd(-1.6, 1.2, -2.2), bd(0.2, 1.4, 0.6), bd(-1.6, 1.0, -2.0), ST(11), W(11, 'i'))(t), { drift: DT, wide: 12, beats: [crash([11, 'snapped'], 0.75)] }),
    sp('floor', 'i', (A, t) => mv(bd(-0.9, 2.9, 0.5), bd(-1.7, 0.15, -1.75), bd(-1.0, 2.75, 0.25), bd(-1.7, 0.15, -1.8), W(11, 'i'), ST(12))(t), { drift: DT, wide: 12 }),
  ] };
  // ------------------------------------------------------------------------------------------------ install (as sl22.js)
  const LINES = [0, 11], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      const dry = !window.READY;                                   // the engine's sound dry run (before READY) only needs the lens
      LM.reset(); LM.root.visible = false; rimK(0.55); LM.root.userData.qaHeldBy = null; if (T22.bread) T22.bread.visible = false; if (T22.deskbox) T22.deskbox.visible = false;
      SET.stone22({}); SET.bedroom22({}); if (SET.nightcap22) SET.nightcap22(false); if (SET.awning22) SET.awning22(0);
      let A = {};
      if (!dry) A = ln.stage(t, spec.tag) || {};
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = tn(0, 2, 10); L = tn(0, 2, 0); }
      if (!lk.room) { const g1 = SET.gy(P.x, P.z); if (g1 !== undefined && g1 !== null && P.y < g1 + 0.35) P.y = g1 + 0.35; }
      look(lk.look, L);
      if (lk.look === 'fnight' && (i === 0 || (i === 8 && spec.tag === 'out'))) E.renderer.toneMappingExposure *= (i === 0 ? 1.15 : 1.25);   // night luma >= 60 (the hook frame is mostly black sky)
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (!dry) chk(i + spec.tag, 't', t.toFixed(2), 'P', f3(P), 'L', f3(L));
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act1(E) { return build(E); }
