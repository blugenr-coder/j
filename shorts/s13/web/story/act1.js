// s13 "Don't Blink" - ACT 1: engine lines 0-14 (S01-S22 of docs/shotlist.md): the bell at nine, the sleepwalk, the guards' rule
// and the blinker, Daniel in bed + Mia's tuck-in and ear squish, faking it, the staring contests (Daniel blinks on "wins"),
// the dig, the wooden shovels, the splinters, the gold.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 14], shots: { i: fn }, sub: { i: [sub-shots] } })
// The cut is docs/shotlist.md section 2 (S01-S22) as written in web/test/sl13.js (SUB[0..14]); the staging is that file's on the
// cast13 rigs, with the fixes noted per shot. Crash-in here: 1 "blink" (line 4). No shake (THE ONE SHAKE is S56, act3).
// Deterministic: every pose / prop / light / face is a pure function of story time (E.CUR.T); nothing is carried frame to frame.
export default function act1(E) {
  const { THREE, B, v3, PI, SET, S, CH, look, clamp, lerp } = E;
  const A0 = 0, A1 = 14;
  const SUB = {}, shots = {};
  E.CAM.cutOffset = 0.03;                                    // the r8 reference: cuts land 1 frame after the first word
  const M = SET.MAP, TM = E.TIMING.timing, L13 = SET.L13, dep = SET.depth13;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const G = (x, z, h = 0) => v3(x, dep(x, z) + h, z);        // a point on the outdoor ground (+ h)
  const fwdOf = SET.fwdOf, rightOf = SET.rightOf, ryF = SET.ryFacing;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const pw = (T0, knots) => { if (T0 <= knots[0][0]) return knots[0][1]; for (let k = 1; k < knots.length; k++) if (T0 <= knots[k][0]) { const [a, x] = knots[k - 1], [b, y] = knots[k]; return x + (y - x) * (T0 - a) / (b - a); } return knots[knots.length - 1][1]; };
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const lamp = (p, I = 8, d = 11) => SET.light13(p, { I, d, pri: 2 });   // a practical (lantern) light for this frame
  const bf = SET.blinkFace;
  const headP = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const AD = Array.from({ length: 48 }, (_, k) => 's' + k), KD = Array.from({ length: 50 }, (_, k) => 'k' + k);
  // the town's column: grown-ups and kids mixed (2 : 1 near the front), Daniel and Mia inside it
  const CROWD = []; for (let k = 0; k < 48; k++) { CROWD.push(AD[k]); CROWD.push(KD[k]); } CROWD.push(KD[48], KD[49]);
  const lineIds = (n, ins = {}) => { const out = CROWD.slice(0, n); for (const [id, j] of Object.entries(ins)) out.splice(j, 0, id); return out; };
  // the walk: the street north from z 30 (x 0), then the woods path (L13.pathX) to the ramp top (s 166.5) and on down the ramp
  const wp = s => { const z = 30 - s, x = z > -45 ? 0 : L13.pathX(Math.max(z, -142)); return v3(x, dep(x, z), z); };
  const walkPath = s => { const p = wp(s), q = wp(s + 0.4); return { p, dir: q.sub(p).setY(0).normalize() }; };
  const line = (ids, s, T0, o = {}) => SET.sleepLine(ids, walkPath, s, T0, { lanes: 3, gap: 2.0, lane: 1.5, ...o });
  const posOf = (out, id) => (out.find(x => x.id === id) || {}).p;
  // part a column round a standing obstacle (a guard / Mia): walkers within R of P are pushed sideways (pure per frame)
  const part = (out, P, R = 1.7) => { for (const w of out) { const g = CH[w.id].g, d = g.position.clone().sub(P).setY(0), r = d.length(); if (r >= R || r < 1e-3) continue;
    const f = fwdOf(w.ry), side = rightOf(w.ry), s = Math.sign(d.dot(side) || 1), push = (R - r) * 1.1;
    g.position.addScaledVector(side, s * push); g.position.y = dep(g.position.x, g.position.z); g.rotation.y += -s * 0.35 * (1 - r / R) * Math.sign(d.dot(f) || 1); g.updateMatrixWorld(true); } };
  // guards
  const guardAt = (id, s, lat, T0, o = {}) => { const q = walkPath(s), p = q.p.clone().addScaledVector(v3(-q.dir.z, 0, q.dir.x), lat); p.y = dep(p.x, p.z);
    return SET.guardWalk(id, p, ryF(q.dir), T0, { dist: s * (o.k ?? 1.8), light: o.light ?? 7, ...o }); };
  // the dig: Daniel's spot (the hole floor, facing the west wall: the tower is behind him from the lens in front), Mia's next to him
  const SP = SET.digSpots13, nearSpot = (x, z) => SP.reduce((b, s) => (Math.hypot(s.p.x - x, s.p.z - z) < Math.hypot(b.p.x - x, b.p.z - z) ? s : b), SP[0]);
  const DAN = nearSpot(-4, -151), MIAS = nearSpot(-3.6, -148.7), dF = fwdOf(DAN.ry), dR = rightOf(DAN.ry);
  const DIGGERS = SP.map((s, k) => s === DAN ? 'dan' : s === MIAS ? 'mia' : (k % 3 === 2 ? KD[k] : AD[k]));
  const digAll = (T0, o = {}) => SP.forEach((s, k) => { const id = DIGGERS[k]; if (o.skip && o.skip.includes(id)) return; if (o.only && !o.only(s, k)) return;
    SET.dig(id, s.p, s.ry, T0, { ph: (k * 0.37) % 1, ...(o.per && o.per[id] || {}) }); });
  const DH = () => headP('dan');
  // the collapse: the rig's k on story time (kick 116.8 -> lean -> the fall on "dropped" -> the hit on "hole" -> the crack on "cracked")
  const KDROP = T0 => pw(T0, [[W(36, 'kicked') + 0.15, 0], [W(36, 'post') + 0.1, 0.12], [W(36, 'dropped') + 0.05, 0.5], [W(36, 'hole') + 0.05, 0.7], [W(37, 'cracked') - 0.04, 0.75], [W(37, 'cracked') + 0.2, 0.82], [W(37, 'and') + 0.2, 1.0]]);
  const bell = T0 => { const k = KDROP(T0); if (k <= 0) SET.bellRing(T0); else SET.towerDrop(k); };

  // =================================================================================================================== SHOTS
  // CLEAR VIEW: after the staging, solve the lens now (E.cam) and hide any extra whose body stands in the sight line from the lens
  // to the subject's head (a walker of the column passing the lens, a neighbour's shoulder in a close-up). Pure per frame: the
  // lens and every body are functions of story time. keep: ids never hidden (the subject, the people the shot is about).
  const _ray = new THREE.Vector3(), _d = new THREE.Vector3();
  const clearView = (subj, keep = [], o = {}) => { if (!E.CUR.sub) return; E.cam(); const C = E.camera.position, tgt = typeof subj === 'string' ? headP(subj) : subj;
    if (o.only) { for (const ch of E.allChars) if (ch.g.visible && ch.g.userData.active && !keep.includes(ch.id) && !/^g\d/.test(ch.id)) for (const k of ['HeadMesh', 'Torso']) if (ch.P[k] && ch.P[k].getWorldPosition(_d).distanceTo(C) < o.only) { ch.g.visible = false; break; } return; }
    _ray.copy(tgt).sub(C); const L = _ray.length(); _ray.normalize(); const ks = new Set([...(typeof subj === 'string' ? [subj] : []), ...keep]);
    for (const ch of E.allChars) { if (!ch.g.visible || !ch.g.userData.active || ks.has(ch.id) || (!o.guards && /^g\d/.test(ch.id))) continue;   // guards carry pooled props: never hidden
      for (const k of ['Head', 'Torso']) { const m = ch.P[k === 'Head' ? 'HeadMesh' : 'Torso']; if (!m) continue; const p = m.getWorldPosition(_d), s = p.clone().sub(C).dot(_ray);
        if (s < 0.05 || s > L - (o.margin ?? 0.45)) continue; const perp = p.clone().sub(C).addScaledVector(_ray, -s).length();
        if (perp < (o.r ?? 0.75) * (k === 'Head' ? 0.8 : 1) || p.distanceTo(C) < (o.near ?? 1.4)) { ch.g.visible = false; break; } } } };
  const SH = {}; const shot = (i, fn) => { SH[i] = fn; shots[i] = (u, lt) => { E.CUR.fill = 0.7; E.warm.intensity = 0; SH[i](E.CUR.tag, lt, E.CUR.T, u); }; };

  // ------------------------------------------------------------------------------------------------ ACT 1 (lines 0-14)
  // S01 HOOK 0.00-5.38 (line 0, one unbroken shot): Daniel at his front door in frame 1; on "bell" the lens rises over the street
  // and whips north to the tower over the woods; on "everyone" it comes back down to the street where everyone stiffens
  const door = M.HomeDoor.clone(), dRy = ryF(v3(-1, 0, 0));
  const TASLEEP = W(0, 'asleep');
  // the neighbours out on the street and the sidewalks round Daniel's front garden (in the 'everyone' lens with him)
  const townsfolk = [['s0', -2.0, 5.0], ['s1', 1.2, 7.0], ['k0', -1.0, 0.5], ['s2', 1.6, 4.0], ['s3', -0.8, 9.6], ['k1', 0.2, 6.6], ['s4', -1.6, 2.6], ['s5', -0.4, 10.4], ['k2', -2.4, 8.0], ['s6', 2.6, -1.5], ['s8', -2.6, -7.0], ['k3', 1.4, -5]];
  SUB[0] = [{ tag: 'hook', P: [5.0, 1.95, 10.3], L: A(door.clone().add(v3(0, 1.75, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'bell', P: [4.8, 4.5, 11.2], dur: 1.0, ease: 'inOut', lead: -0.15 }, B.whipTo('bell', [2, 2.5, -12], { dur: 1.0, lead: -0.15 }),
      { at: 'everyone', P: [1.2, 3.5, 23.6], dur: 0.85, ease: 'inOut', lead: -0.15 }, B.whipTo('everyone', [3.9, 1.3, 7.4], { dur: 0.85, lead: -0.15 })] }];
  shot(0, (tag, lt, T0) => { look('bnight', door); bell(T0);
    const k = sm(TASLEEP - 0.05, TASLEEP + 0.25, T0);
    if (k <= 0) SET.idle13('dan', door, dRy, lt, { face: 'normal' }); else SET.sleepwalk('dan', door, dRy, lt, { stop: 1, arms: k, face: 'wide' });
    townsfolk.forEach(([id, x, z], j) => { const p = v3(x, 0, z); if (k <= 0) SET.idle13(id, p, (j * 1.3) % (2 * PI), lt + j, { face: 'normal' }); else SET.sleepwalk(id, p, 0, lt + j, { stop: 1, arms: k, face: 'wide' }); });
    warm(door, 2.6, v3(-2.2, 2.4, 1.2)); lamp(door.clone().add(v3(-0.6, 2.4, 0.8)), 6, 8); clearView('dan', [], { only: 1.6 }); });
  // S02 line 1 (5.38-7.20) "As long as it rings, we sleep." the column walking up the street at a low lens
  // S03 (7.20-10.04) "And we sleepwalk into the woods, with our eyes wide open." on Daniel's stare at the edge of the woods; snap
  // pull-out on "woods" to the column entering the trees; a push back onto his eyes on "eyes" (dissolve in, mid-move)
  SUB[1] = [{ tag: 'street', P: [1.5, 1.5, -11.8], L: [0, 2.0, -2], drift: D0, ease: 'out', beats: [B.crane('sleep', 8, { dur: 0.8 })] },
    { at: 'and', tag: 'edge', L: [0, 0, 0], trk: ['dan', [0, 1.75, 0], 1], a: 200, e: 4, head: 0.13, dis: 0.12, drift: D0, ease: 'out',
      beats: [B.pullOut('woods', 3.4, 14, { lead: -0.15, dur: 0.7 }), B.push('eyes', 0.26, 0.7, { lead: -0.1 })] }];
  shot(1, (tag, lt, T0) => { bell(T0);
    if (tag === 'street') { look('bnight', v3(0, 0, -5)); line(lineIds(27, { dan: 7, mia: 13 }), 34 + 0.9 * (T0 - LS(1)), T0); lamp(v3(0.5, 3.2, -9), 6, 12); }
    else { look('bwoods', v3(0, 0, -44)); line(lineIds(30, { dan: 1, mia: 6 }), 72.5 + 0.9 * (T0 - W(1, 'and')), T0); lamp(G(0, -47, 2.6), 6, 9); }
    E.CUR.fill = 0.9; if (tag === 'edge') clearView('dan', [], { near: 2.0 }); });
  // S04 line 2 (10.04-13.75, bday) "In the morning, nobody remembers anything. Just splinters in our hands." the street by day: people
  // stretching, confused; eased push; on "Just" a push onto a grown-up looking at his palm, Daniel beside him looking at his own
  const DY = v3(-1.2, 0, 13.0);
  SUB[2] = [{ tag: 'morning', P: [-2.8, 2.3, 19.8], L: [0.3, 1.7, 9.0], drift: DF, ease: 'out',
    beats: [{ at: 'just', P: [-2.3, 1.9, 16.2], dur: 0.8, ease: 'inOut', lead: -0.1 }, B.whipTo('just', A(DY.clone().add(v3(0.4, 1.4, 0))), { dur: 0.8, lead: -0.1 })] }];
  shot(2, (tag, lt, T0) => { look('bday', v3(0, 0, 10));
    const ppl = [['s7', 2.5, 7, 'relief'], ['s8', -2.8, 5.5, 'confused'], ['k3', 1.2, 3.5, 'look'], ['s9', -0.4, 1, 'relief'], ['s10', 3.0, -2, 'confused'], ['k4', -2.2, -4, 'look'], ['s11', 0.8, -7, 'relief']];
    ppl.forEach(([id, x, z, a], j) => SET.idle13(id, v3(x, 0, z), PI * 0.9 + j * 0.5, lt + j * 0.7, { act: a, face: j % 2 ? 'worried' : 'normal', live: true }));
    // the palm: the grown-up and Daniel look down at their right palms (forearm up, the head bowed; a medium, not a hand close-up)
    const gp = DY.clone(), dp = DY.clone().add(v3(1.25, 0, 0.35)), ry = ryF(v3(-0.6, 0, 1));
    for (const [id, p, f] of [['s12', gp, 'worried'], ['dan', dp, 'worried']]) { const ch = S(id, p, ry, { t: lt, calm: true, face: f, nostance: true });
      SET.aim(id, 'ArmR', 1.15, 0, 0.35); ch.P.Head.quaternion.setFromEuler(new THREE.Euler(0.42, 0.15, 0)); } });
  // S05 line 3 (13.75-15.82) "And all night, the guards walk the line," the column on the woods path, a guard overtaking it with his
  // lantern lighting the faces one by one; the lens tracks with him, ahead of the column (dissolve in)
  // S06 (15.82-18.26) "checking every face. Sleepers never blink." over the guard's shoulder: his lantern at a sleeper's stare
  const S3 = s => 108 + 0.9 * (s - LS(3));
  SUB[3] = [{ tag: 'guards', L: [0, 0, 0], trk: ['g1', [0, 1.5, 0], 1], a: 175, e: 12, head: 0.045, hm: 0.5, dis: 0.12, drift: D0, ease: 'out', beats: [B.orbit('line', -18, { dur: 0.9 })] },
    { at: 'checking', tag: 'check', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out', beats: [B.push(1.0, 0.85, 1.0)] }];
  { const q = walkPath(S3(W(3, 'checking')) - 4), r = v3(-q.dir.z, 0, q.dir.x), p = q.p.clone().addScaledVector(r, 2.5); p.y = dep(p.x, p.z);
    Object.assign(SUB[3][1], { P: A(p.clone().addScaledVector(q.dir, 3.1).addScaledVector(r, 1.3).add(v3(0, 2.5, 0))), L: A(p.clone().addScaledVector(r, -0.6).add(v3(0, 1.95, 0))) }); }
  SUB[4] = [{ cont: true, tag: 'check' },
    // S07 (18.26-19.73) "If you blink, you're awake." faces in a row, CRASH-IN 1 on "blink" onto the one who blinks
    { at: 'if', tag: 'blinker', L: [0, 0, 0], trk: ['s16', [0, 2.0, 0], 1], a: 190, e: 3, head: 0.075, drift: D0, ease: 'out', beats: [B.crashIn('blink', 0.42, { lead: -0.12 })], dof: true },
    // S08 (19.73-21.25) "And you never come home." wide: two guards walk him off the path into the dark, the column walks on
    { at: 'and', tag: 'takeaway', L: [0, 0, 0], trk: ['s16', [0, 1.2, 0], 1], a: 205, e: 16, r: 7.5, drift: DF, ease: 'out', beats: [B.orbit('home', -14, { dur: 0.9 })] }];
  const TBL = W(4, 'blink', 1) + 0.02;   // the sleeper's blink (the 2nd "blink" of line 4, 18.48)
  // the blinker's base: walking in the front rank (2.0 behind the column head) until his blink, then standing where he stopped
  const blinkBase = T0 => { const q = walkPath(S3(Math.min(T0, TBL)) - 2.0); return { p: q.p.clone().addScaledVector(v3(-q.dir.z, 0, q.dir.x), 0.4), dir: q.dir }; };
  const AWAY = v3(1, 0, 0.15).normalize(), TAW = W(4, 'and') + 0.1;
  const BB = blinkBase(TBL), BF = BB.dir;
  // S08 lens: in front of the column, left of the line, the three walking off to the right toward the dark trees
  SUB[4][2] = { at: 'and', tag: 'takeaway', P: A(BB.p.clone().addScaledVector(AWAY, 5.4).addScaledVector(BF, 2.6).add(v3(0, 2.3, 0))), L: A(BB.p.clone().addScaledVector(AWAY, 1.0).add(v3(0, 1.4, 0))),
    drift: DF, ease: 'out', beats: [B.whipTo('home', A(BB.p.clone().addScaledVector(AWAY, 1.8).addScaledVector(BF, 0.6).add(v3(0, 1.3, 0))), { dur: 0.9, lead: -0.2 })] };
  const pathScene = (T0, o = {}) => { const ids = lineIds(o.n ?? 30, o.ins ?? { dan: 10 }), out = line(ids, o.s, T0, { skip: o.skip, faces: o.faces, stop: o.stop }); return out; };
  shot(3, (tag, lt, T0) => { look('bwoods', walkPath(S3(T0)).p); bell(T0);
    const out = pathScene(T0, { s: S3(T0), n: 30, ins: { dan: 12 }, skip: new Set(tag === 'check' ? ['s13'] : []) });
    if (tag === 'guards') { guardAt('g1', S3(T0) - 8 + 1.0 * (T0 - LS(3)), 2.5, T0); guardAt('g2', S3(T0) - 20, -2.6, T0 + 1); }
    else checkStage(T0, lt);
    E.CUR.fill = 1.0; if (tag === 'check') clearView('s13'); });
  // the check: s14 stands still (the column passes him), the guard g1 holds his lantern up beside his face
  const LA = 'ArmL', LO = 'ArmR';   // the guard's lantern arm (the one on the sleeper's side) / the sack arm
  const checkStage = (T0, lt) => { const s0 = S3(W(3, 'checking')), q = walkPath(s0 - 4), p = q.p.clone().addScaledVector(v3(-q.dir.z, 0, q.dir.x), 2.5);
    p.y = dep(p.x, p.z); SET.sleepwalk('s13', p, ryF(q.dir), lt, { stop: 1, face: 'wide' });
    // the guard at his side (not between him and the lens: lanternToFace put him in front, his own helmet hid the lantern),
    // turned to him, the lantern held out in front of the stare at eye height (rising on "checking")
    const f = q.dir, r = v3(-f.z, 0, f.x), hp = headP('s13'), gp = p.clone().addScaledVector(r, -1.05).addScaledVector(f, 0.5); gp.y = dep(gp.x, gp.z);
    const k = sm(W(3, 'checking') - 0.3, W(3, 'checking') + 0.5, T0);
    S('g1', gp, ryF(hp.clone().sub(gp).setY(0)) - 0.2, { t: lt, calm: true, face: 'sus', nostance: true }); CH.g1.P.Head.quaternion.setFromEuler(new THREE.Euler(-0.08, -0.3, 0));
    const LX = hp.clone().addScaledVector(f, 0.5).addScaledVector(r, -0.32).add(v3(0, 0.3 - 1.0 * (1 - k), 0)); SET.reach2('g1', LA, LX);
    SET.lantern13('g1', LA, { light: 7, dist: 6, pri: 3, swing: 0.03 * Math.sin(T0 * 2.3) });
    SET.aim('g1', LO, 0.1, 0, LO === 'ArmL' ? -0.12 : 0.12); SET.sack13('g1', LO, { swingZ: LO === 'ArmL' ? -0.12 : 0.12 }); };
  shot(4, (tag, lt, T0) => { bell(T0);
    if (tag === 'check') { look('bwoods', walkPath(S3(T0)).p); pathScene(T0, { s: S3(T0), n: 30, ins: { dan: 12 }, skip: new Set(['s13']) }); checkStage(T0, lt); E.CUR.fill = 1.0; clearView('s13'); return; }
    // the blinker: s16 in the front rank of the column; he stops on his blink, the guard's lantern snaps to him; then two guards walk him off
    const s4 = S3(T0), out = pathScene(T0, { s: s4, n: 30, ins: { dan: 12 }, skip: new Set(['s16']) });
    look('bwoods', walkPath(s4).p);
    const q = blinkBase(T0), bp = q.p, away = AWAY, tw = Math.max(0, T0 - TAW), dp = bp.clone().addScaledVector(away, 1.0 * tw); dp.y = dep(dp.x, dp.z); bp.y = dep(bp.x, bp.z);
    // the column parts round him once he stands (no walker through him / the guards)
    if (T0 > TBL) part(out, tag === 'blinker' ? bp : dp, tag === 'blinker' ? 1.3 : 2.2);
    if (tag === 'blinker') { SET.sleepwalk('s16', bp, ryF(q.dir), lt, { stop: T0 > TBL ? 1 : 0, face: bf('wide', [TBL], { after: 'gasp' }) });
      SET.lanternToFace('g3', 's16', T0, { k: sm(TBL + 0.05, TBL + 0.4, T0), side: 1, lean: 0.3, face: T0 > TBL + 0.1 ? 'yell' : 'sus' }); }
    else { const ch = S('s16', dp, ryF(away), { t: lt, walk: tw * 2.2, dist: tw, amp: 0.6, calm: true, face: 'gasp', nostance: true });
      const r = rightOf(ryF(away));
      for (const [g, s] of [['g3', 1], ['g4', -1]]) { const gp = dp.clone().addScaledVector(r, s * 0.95).addScaledVector(away, -0.35); gp.y = dep(gp.x, gp.z);
        SET.guardWalk(g, gp, ryF(away), lt, { dist: tw, light: 6, sack: false, lantern: s < 0 });
        SET.reach2(g, s > 0 ? 'ArmL' : 'ArmR', headP('s16').clone().add(v3(0, -0.55, 0)).addScaledVector(r, s * 0.35)); } }
    E.CUR.fill = 1.0; clearView('s16', [], { near: tag === 'takeaway' ? 2.4 : 1.4 }); });
  // S09 line 5 (21.25-24.95) "I'm Daniel. And I've never slept through the bell. Not once." + line 6 "I don't know why." the bedroom at
  // night: Daniel in bed, eyes open (glasses, wax), Mia in hers; on "Not" a whip to the window: the far tower ringing
  const BD = M.BedDan, BM = M.BedMia, WIN = M.BedroomWindow;
  SUB[5] = [{ tag: 'bed', P: A(BD.head.clone().add(v3(0.95, 1.25, 1.05))), L: A(BD.head.clone().add(v3(0, 0.3, 0.15))), drift: D0, ease: 'out',
    beats: [B.push('never', 0.85, 1.0), B.push('not', 0.7, 0.9, { lead: -0.1 })] }];
  SUB[6] = [{ cont: true, tag: 'bed' },
    // S10 (24.95-27.20) "Every night, my big sister Mia tucks me in" from the foot of the bed: Mia pulls the duvet up
    { at: 'every', tag: 'tuck', P: A(BD.head.clone().add(v3(-0.4, 1.95, 2.4))), L: A(BD.head.clone().add(v3(0.9, 0.5, 0.3))), drift: D0, ease: 'out', beats: [B.push('mia', 0.8, 0.8)] },
    // S11 (27.20-29.16) "and squishes my ears "for luck."" a medium over the bed: her hands on his ears
    { at: 'and', tag: 'squish', P: A(BD.head.clone().add(v3(-0.6, 2.5, 1.45))), L: A(BD.head.clone().add(v3(0.25, 0.38, 0.12))), drift: D0, ease: 'out', beats: [B.push('luck', 0.85, 0.6)] },
    // S12 (29.16-31.11) "Then the bell rings, and... nothing." the window (the tower ringing) -> on "nothing" down onto his open eyes
    { at: 'then', tag: 'nothing', P: A(BD.head.clone().add(v3(-0.9, 1.25, 1.6))), L: [WIN.x, WIN.y + 0.4, WIN.z - 0.3], drift: D0, ease: 'out',
      beats: [{ at: 'nothing', P: A(BD.head.clone().add(v3(0.25, 1.75, 0.75))), dur: 0.8, ease: 'inOut', lead: -0.3 }, B.whipTo('nothing', A(BD.head.clone().add(v3(0, 0.2, 0.3))), { dur: 0.8, lead: -0.3 })] }];
  // Mia's face to the lens: the rigs bow her head over him (her face into the duvet, unreadable); lift it (x > 0 looks up)
  const miaLook = (x, y) => { CH.mia.P.Head.rotateX(x); if (y) CH.mia.P.Head.rotateY(y); };
  const bedroom = (T0) => { look('bhome', BD.p); SET.bellRing(T0); };
  shot(5, (tag, lt, T0) => { bedroom(T0); SET.lieIn('dan', BD, lt, { face: T0 > W(5, 'never') ? 'worried' : 'normal' }); SET.lieIn('mia', BM, lt, { face: 'closed' }); warm(BD.head, 1.6, v3(-1.0, 1.6, 0.6)); });
  shot(6, (tag, lt, T0) => { bedroom(T0);
    if (tag === 'bed') { SET.lieIn('dan', BD, lt, { face: 'worried' }); SET.lieIn('mia', BM, lt, { face: 'closed' }); }
    else if (tag === 'tuck') { SET.tuckIn('mia', 'dan', BD, sm(W(6, 'tucks') - 0.4, W(6, 'tucks') + 0.7, T0), lt, { df: 'normal', side: 1, face: 'happy' });
      miaLook(0.62, 0.0); }
    else if (tag === 'squish') { SET.squishEars('mia', 'dan', BD, sm(W(6, 'squishes') - 0.1, W(6, 'squishes') + 0.35, T0) * (1 - sm(W(6, 'luck') + 0.35, W(6, 'luck') + 0.7, T0)), lt, { df: 'normal', side: 1, face: 'happy' });
      miaLook(0.85, 0.0); }
    else { SET.lieIn('dan', BD, lt, { face: 'normal' }); SET.lieIn('mia', BM, lt, { face: 'closed' }); }
    warm(BD.head, 1.6, v3(-1.0, 1.6, 0.6)); });
  // S13 line 7 (31.11-32.84) "So every night, I fake it." the street at night: Daniel comes down his garden path into the passing column;
  // the stare snaps on at "fake" (his arms come up)
  const TFAKE = W(7, 'fake');
  SUB[7] = [{ tag: 'fake', L: [0, 0, 0], trk: ['dan', [0, 1.7, 0], 1], a: -62, e: 3, head: 0.085, drift: D0, ease: 'out', beats: [B.push('fake', 0.82, 0.5, { lead: -0.05 })] }];
  shot(7, (tag, lt, T0) => { look('bnight', door); bell(T0);
    const u = clamp((T0 - LS(7) + 0.3) / 2.2), a = door.clone().add(v3(-1.0, 0, 0)), b = v3(1.9, 0, 7.6), p = a.clone().lerp(b, u);
    SET.sleepwalk('dan', p, ryF(b.clone().sub(a)), lt, { dist: 0.9 * lt, arms: sm(TFAKE - 0.1, TFAKE + 0.25, T0), face: T0 > TFAKE ? 'wide' : 'normal' });
    line(lineIds(22), 21 + 0.9 * (T0 - LS(7)), T0); warm(p, 2.0, v3(-2, 2.2, 1.5)); lamp(door.clone().add(v3(-0.6, 2.4, 0.8)), 6, 9); clearView('dan', [], { near: 2.2 }); });
  // S14 line 8 (32.84-35.94) "I walk with the others. I stare straight ahead. And I don't blink." Daniel in the column on the woods
  // path, in profile; on "stare" the lens swings round to the front and pushes onto his face; a guard's lantern sweeps across it
  const S8 = T0 => 92 + 0.9 * (T0 - LS(8));
  SUB[8] = [{ tag: 'walk', L: [0, 0, 0], trk: ['dan', [0, 1.7, 0], 1], a: 115, e: 3, head: 0.085, drift: D0, ease: 'out',
    beats: [B.orbit('stare', 55, { dur: 0.9, lead: -0.1 }), B.push('stare', 0.6, 0.9, { lead: -0.1 })] }];
  shot(8, (tag, lt, T0) => { const s = S8(T0); look('bwoods', walkPath(s).p); bell(T0);
    const out = line(lineIds(30, { dan: 11 }), s, T0), dp = posOf(out, 'dan');
    // the guard walks back down the column on Daniel's right: level with him on "don't" (35.26)
    const q = walkPath(s), r = v3(-q.dir.z, 0, q.dir.x), gp = dp.clone().addScaledVector(r, -1.35).addScaledVector(q.dir, 1.6 * (W(8, "don't") - T0) + 0.4); gp.y = dep(gp.x, gp.z);
    SET.guardWalk('g2', gp, ryF(q.dir.clone().negate()), T0, { light: 9 }); E.CUR.fill = 0.9; clearView('dan'); });
  // S15 line 9 (35.94-39.15, bday) "I learned that from Mia. Every day, she makes me do staring contests." the kitchen: Mia's stare in
  // the sun, close; on "Every" the lens slides out to the profile two-shot across the table
  const KT = M.KitchenTable, kp = KT.p;
  const MIAH = v3(kp.x - 1.25, 2.05, kp.z), DANH = v3(kp.x + 1.25, 1.95, kp.z);   // heads (approx.; framing only)
  SUB[9] = [{ tag: 'miaface', P: A(kp.clone().add(v3(0.15, 0.85, 0.75))), L: A(MIAH), drift: D0, ease: 'out',
    beats: [{ at: 'every', P: A(kp.clone().add(v3(0.0, 1.15, 4.4))), dur: 0.9, ease: 'inOut', lead: -0.1 }, B.whipTo('every', A(kp.clone().add(v3(0, 0.6, 0))), { dur: 0.9, lead: -0.1 })] }];
  const kitchen = (T0, lt, fa, fb, o = {}) => { look('bday', kp); if (SET.kitchenPancakes) SET.kitchenPancakes.visible = !!o.pancakes; const r = SET.stareContest('dan', 'mia', KT, lt, { fa, fb });
    CH.dan.P.Head.rotateX(0.14); CH.mia.P.Head.rotateX(0.14); return r; };   // eyes level across the table (the lean bowed them to the tabletop)
  shot(9, (tag, lt, T0) => { kitchen(T0, lt, 'stare', 'stare'); });
  // S16 line 10 (39.15-40.41) "She always insists." over Mia's shoulder onto Daniel straining
  // S17 (40.41-42.02) "And she always wins." Daniel's close-up: he blinks on "wins"; a whip to Mia's smirk
  const TDB = W(10, 'wins') + 0.02;
  SUB[10] = [{ tag: 'ots', P: A(kp.clone().add(v3(-2.0, 1.55, 0.8))), L: A(DANH), drift: D0, ease: 'out', beats: [B.push('insists', 0.85, 0.6)] },
    { at: 'and', tag: 'danblink', P: A(kp.clone().add(v3(0.25, 0.75, 0.55))), L: A(DANH), drift: D0, ease: 'out', dof: true,
      beats: [B.whipTo(TDB - W(10, 'and') + 0.35, A(MIAH), { dur: 0.45 })] }];
  shot(10, (tag, lt, T0) => { kitchen(T0, lt, bf('stare', [TDB], { after: 'worried' }), T0 > TDB + 0.1 ? 'stare_smile' : 'stare'); });
  // S18 line 11 (42.02-43.76) "So I see what we really do at night." over Daniel's shoulder as the column crests the ramp top; crane up:
  // the hole opens below, the tower on the far rim (dissolve in)
  const S11 = T0 => 163.5 + 0.9 * (T0 - LS(11));
  SUB[11] = [{ tag: 'crest', L: [0, 0, 0], trk: ['dan', [0, 1.5, -3.0], 1], a: 8, e: 14, head: 0.06, dis: 0.15, drift: D0, ease: 'out', beats: [B.crane('see', 16, { dur: 0.9 }), B.pullOut('really', 1.5, 0, { dur: 0.8 })] }];
  shot(11, (tag, lt, T0) => { look('bwoods', M.RampTop); bell(T0); line(lineIds(24, { dan: 4, mia: 2 }), S11(T0), T0); digAll(T0, { only: s => s.q < 0.7 }); E.CUR.fill = 1.0; });
  // S19 line 12 (43.76-46.34) "We dig. A giant hole next to the bell tower," Daniel digging (side-on medium), then up and back to the
  // high wide: the hole, fifty diggers, the tower on the east rim ringing
  // S20 (46.34-47.91) "with old wooden shovels." low along the upper terrace: the blades rising and falling in the foreground
  const DANP = DAN.p, TH0 = -1.9, ter = (th, q, h) => { const r = L13.Rh(th) * q, x = Math.sin(th) * r, z = -150 + Math.cos(th) * r; return G(x, z, h); };
  SUB[12] = [{ tag: 'dig', P: [-13.5, 6.5, -133.5], L: [-3, -2.5, -149], drift: DF, ease: 'out',
      beats: [{ at: 'giant', P: [-21, 18.5, -127], dur: 1.1, ease: 'inOut', lead: -0.15 }, B.whipTo('giant', [5, -1, -151], { dur: 1.1, lead: -0.15 })] },
    { at: 'with', tag: 'terrace', P: A(ter(-1.83, 0.885, 2.3)), L: A(ter(-1.25, 0.8, 1.0)), drift: D0, ease: 'out', beats: [B.orbit(0.6, -8, { dur: 0.8 })] }];   // the lens in the gap between two diggers (-1.969 / -1.688)
  // S21 line 13 (47.91-49.29) "That's where the splinters come from." low on a digger, waist up: the rough shaft crossing frame
  const SPL = SP.find(s => s.q > 0.75 && Math.abs(Math.atan2(Math.sin(Math.atan2(s.p.x, s.p.z + 150) - (TH0 + 0.4)), Math.cos(Math.atan2(s.p.x, s.p.z + 150) - (TH0 + 0.4)))) < 0.25) || SP[10];
  const splId = DIGGERS[SP.indexOf(SPL)];
  SUB[13] = [{ tag: 'splinters', P: A(SPL.p.clone().addScaledVector(fwdOf(SPL.ry), 0.85).addScaledVector(rightOf(SPL.ry), 2.0).add(v3(0, 1.4, 0))), L: A(SPL.p.clone().addScaledVector(fwdOf(SPL.ry), 0.35).add(v3(0, 1.25, 0))), drift: D0, ease: 'out', beats: [B.push('splinters', 0.9, 0.6)] }];
  // S22 line 14 (49.29-52.84) "And the guards fill their sacks with what we dig up. Gold." the cart on the north rim: guards hold sacks open,
  // a digger tips his shovel in; snap pull-out on "Gold" to the sack pile and the whole site
  const CART = M.Cart, GS = [v3(CART.x - 2.2, 0, CART.z + 2.4), v3(CART.x + 0.6, 0, CART.z + 2.6), v3(CART.x + 3.0, 0, CART.z + 2.2)].map(p => G(p.x, p.z));
  SUB[14] = [{ tag: 'gold', P: A(G(CART.x + 1.3, CART.z + 6.4, 2.0)), L: A(G(CART.x + 0.3, CART.z + 2.4, 1.4)), drift: D0, ease: 'out', beats: [B.pullOut('gold', 2.7, 32, { lead: -0.12, dur: 0.75 })] }];
  const digSite = (T0, o = {}) => { look('bwoods', o.focus || M.HoleFloor); bell(T0); digAll(T0, o); E.CUR.fill = 1.0; };
  const sackGuards = (T0, lt, face = 'greedy') => GS.forEach((p, j) => { const id = 'g' + (4 + j), ry = ryF(v3(0, 0, 1)); S(id, p, ry, { t: lt + j, calm: true, face, nostance: true });
    const f = fwdOf(ry), r = rightOf(ry), c = p.clone().addScaledVector(f, 0.62).add(v3(0, 1.5 * CH[id].sc / 0.45 * 0.45, 0));
    SET.reach2(id, 'ArmL', c.clone().addScaledVector(r, -0.35)); SET.reach2(id, 'ArmR', c.clone().addScaledVector(r, 0.35)); SET.sackChest13(id); lamp(p.clone().add(v3(0, 2.6, 1.2)), 6, 8); });
  shot(12, (tag, lt, T0) => { digSite(T0); warm(DANP, 2.2, v3(-2, 2.2, 2)); });
  shot(13, (tag, lt, T0) => { digSite(T0); lamp(SPL.p.clone().add(v3(0, 2.4, 0)).addScaledVector(fwdOf(SPL.ry), 1.4), 7, 8); });
  shot(14, (tag, lt, T0) => { digSite(T0, { focus: CART }); sackGuards(T0, lt);
    // two diggers come up from the rim with full shovels, tipping them into the guards' sacks
    GS.slice(0, 2).forEach((p, j) => { const id = ['k30', 'k31'][j], dp = p.clone().add(v3(1.25, 0, 0.8)); dp.y = dep(dp.x, dp.z); SET.dig(id, dp, ryF(p.clone().sub(dp).setY(0)), lt + j * 0.5, { calm: 0.8, face: 'wide' }); }); });


  return { lines: [A0, A1], shots, sub: SUB };
}
