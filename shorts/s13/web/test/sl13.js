// docs/shotlist.md as runnable sub-shot lists (TEST=sl13): the #13 "Don't Blink" cut, 65 shots (S01-S65, engine segment order)
// keyed on the USER'S recording (build/timing.json, src 'user', 139.56 s). Camera AND a minimal staging per line on the real
// sets (web/story/m13/*) and cast (web/story/cast13.js), so every shot's framing, light, faces and blocking can be judged on a
// still. The act authors copy the sub-shot lists (SUB[i]) into act1-3.js; the staging here is the minimum each shot needs
// (docs/STAGING.md is the pose authority; where this file differs, docs/shotlist.md says so).
// Run: TEST=sl13 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960
//      one still per SHOT: the scratch tool shots13.js renders each segment at FRAC of it (writes segs.json)
// Deterministic: every pose / prop / light is a pure function of the story time E.CUR.T (nothing carried frame to frame; the
// test's own dirt clods are hidden at the top of every frame).
export default function (E, T) {
  const { THREE, B, v3, PI, SET, S, CH, look, clamp, lerp } = E;
  E.CAM.cutOffset = 0.03;                                    // the r8 reference: cuts land 1 frame after the first word
  const SUB = T.SUB, M = SET.MAP, TM = E.TIMING.timing, L13 = SET.L13, dep = SET.depth13;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl13: no word ${w} in line ${i}`); };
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
  // ---- the test's own dirt clods (line 15): a few small lumps flicked into Daniel's face; hidden every frame first
  const clodM = new THREE.MeshStandardMaterial({ color: 0x5a3f28, roughness: 1 });
  const clods = Array.from({ length: 14 }, (_, k) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.035 + 0.025 * E.hash(k, 3), 0), clodM); m.visible = false; E.world.add(m); return m; });
  const hideClods = () => clods.forEach(m => { m.visible = false; });
  // a safe lens: dist from the target, h above, at the first bearing whose sight line stays >= 0.8 over the ground (sets13 test)
  const safe = (tg, dist, h, a0 = 2.4) => { for (let k = 0; k < 32; k++) { const a = a0 + k * PI / 8, hh = k < 16 ? h : h * 0.5, p = [tg.x + Math.sin(a) * dist, tg.y + hh, tg.z + Math.cos(a) * dist];
      let ok = true; for (let j = 0; j <= 10; j++) { const f = j / 10, x = p[0] + (tg.x - p[0]) * f * 0.8, z = p[2] + (tg.z - p[2]) * f * 0.8, y = p[1] + (tg.y + 1 - p[1]) * f * 0.8; if (dep(x, z) > y - 0.45) { ok = false; break; } }
      if (ok) return p; } return [tg.x, tg.y + h + 4, tg.z + 2]; };

  // =================================================================================================================== SHOTS
  const SH = {}; const shot = (i, fn) => { SH[i] = fn; };
  for (let i = 0; i < TM.length; i++) T.SHOTS[i] = (u, lt) => { hideClods(); E.CUR.fill = 0.7; E.warm.intensity = 0; SH[i](E.CUR.tag, lt, E.CUR.T, u); };

  // ------------------------------------------------------------------------------------------------ ACT 1 (lines 0-14)
  // S01 HOOK 0.00-5.38 (line 0, one unbroken shot): Daniel at his front door in frame 1; on "bell" the lens rises over the street
  // and whips north to the tower over the woods; on "everyone" it comes back down to the street where everyone stiffens
  const door = M.HomeDoor.clone(), dRy = ryF(v3(-1, 0, 0));
  const TASLEEP = W(0, 'asleep');
  const townsfolk = [['s0', -2.2, 6], ['s1', 1.8, 3.5], ['k0', -0.6, 1.5], ['s2', 2.6, -2], ['s3', -2.8, -1], ['k1', 0.4, -4], ['s4', -1.2, -7.5], ['s5', 2.0, -10], ['k2', -2.4, -12], ['s6', 0.8, 9.5]];
  SUB[0] = [{ tag: 'hook', P: [5.0, 1.95, 10.3], L: A(door.clone().add(v3(0, 1.75, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'bell', P: [1.0, 7.5, 16.5], dur: 0.9, ease: 'inOut', lead: -0.2 }, B.whipTo('woods', [9, 9, -150], { dur: 0.7, lead: -0.25 }),
      { at: 'everyone', P: [1.2, 3.6, 13.0], dur: 0.8, ease: 'inOut', lead: -0.15 }, B.whipTo('everyone', [0, 1.4, -1], { dur: 0.8, lead: -0.15 })] }];
  shot(0, (tag, lt, T0) => { look('bnight', door); bell(T0);
    const k = sm(TASLEEP - 0.05, TASLEEP + 0.25, T0);
    if (k <= 0) SET.idle13('dan', door, dRy, lt, { face: 'normal' }); else SET.sleepwalk('dan', door, dRy, lt, { stop: 1, arms: k, face: 'wide' });
    townsfolk.forEach(([id, x, z], j) => { const p = v3(x, 0, z); if (k <= 0) SET.idle13(id, p, (j * 1.3) % (2 * PI), lt + j, { face: 'normal' }); else SET.sleepwalk(id, p, 0, lt + j, { stop: 1, arms: k, face: 'wide' }); });
    warm(door, 2.6, v3(-2.2, 2.4, 1.2)); lamp(door.clone().add(v3(-0.6, 2.4, 0.8)), 6, 8); });
  // S02 line 1 (5.38-7.20) "As long as it rings, we sleep." the column walking up the street at a low lens
  // S03 (7.20-10.04) "And we sleepwalk into the woods, with our eyes wide open." on Daniel's stare at the edge of the woods; snap
  // pull-out on "woods" to the column entering the trees; a push back onto his eyes on "eyes" (dissolve in, mid-move)
  SUB[1] = [{ tag: 'street', P: [1.6, 0.75, -13.5], L: [0, 1.9, -2], drift: D0, ease: 'out', beats: [B.crane('sleep', 8, { dur: 0.8 })] },
    { at: 'and', tag: 'edge', L: [0, 0, 0], trk: ['dan', [0, 1.75, 0], 1], a: 200, e: 4, head: 0.13, dis: 0.12, drift: D0, ease: 'out',
      beats: [B.pullOut('woods', 3.4, 14, { lead: -0.15, dur: 0.7 }), B.push('eyes', 0.42, 0.7, { lead: -0.1 })] }];
  shot(1, (tag, lt, T0) => { bell(T0);
    if (tag === 'street') { look('bnight', v3(0, 0, -5)); line(lineIds(27, { dan: 7, mia: 13 }), 34 + 0.9 * (T0 - LS(1)), T0); lamp(v3(0.5, 3.2, -9), 6, 12); }
    else { look('bwoods', v3(0, 0, -44)); line(lineIds(30, { dan: 1, mia: 6 }), 72.5 + 0.9 * (T0 - W(1, 'and')), T0); lamp(G(0, -47, 2.6), 6, 9); }
    E.CUR.fill = 0.9; });
  // S04 line 2 (10.04-13.75, bday) "In the morning, nobody remembers anything. Just splinters in our hands." the street by day: people
  // stretching, confused; eased push; on "Just" a push onto a grown-up looking at his palm, Daniel beside him looking at his own
  const DY = v3(-1.2, 0, 13.0);
  SUB[2] = [{ tag: 'morning', P: [-3.4, 2.8, 22.5], L: [0.5, 1.6, 9.5], drift: DF, ease: 'out',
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
    { at: 'checking', tag: 'check', L: [0, 0, 0], trk: ['s14', [0, 1.95, 0], 1], a: 140, e: 6, head: 0.1, drift: D0, ease: 'out', beats: [B.push(1.2, 0.92, 0.8)] }];
  SUB[4] = [{ cont: true, tag: 'check' },
    // S07 (18.26-19.73) "If you blink, you're awake." faces in a row, CRASH-IN 1 on "blink" onto the one who blinks
    { at: 'if', tag: 'blinker', L: [0, 0, 0], trk: ['s16', [0, 2.0, 0], 1], a: 190, e: 3, head: 0.075, drift: D0, ease: 'out', beats: [B.crashIn('blink', 0.42, { lead: -0.12 })], dof: true },
    // S08 (19.73-21.25) "And you never come home." wide: two guards walk him off the path into the dark, the column walks on
    { at: 'and', tag: 'takeaway', L: [0, 0, 0], trk: ['s16', [0, 1.2, 0], 1], a: 205, e: 16, r: 7.5, drift: DF, ease: 'out', beats: [B.orbit('home', -14, { dur: 0.9 })] }];
  const TBL = W(4, 'blink', 1) + 0.02;   // the sleeper's blink (the 2nd "blink" of line 4, 18.48)
  const pathScene = (T0, o = {}) => { const ids = lineIds(o.n ?? 30, o.ins ?? { dan: 10 }), out = line(ids, o.s, T0, { skip: o.skip, faces: o.faces, stop: o.stop }); return out; };
  shot(3, (tag, lt, T0) => { look('bwoods', walkPath(S3(T0)).p); bell(T0);
    const out = pathScene(T0, { s: S3(T0), n: 30, ins: { dan: 12 }, skip: new Set(tag === 'check' ? ['s14'] : []) });
    if (tag === 'guards') { guardAt('g1', S3(T0) - 8 + 1.0 * (T0 - LS(3)), 2.5, T0); guardAt('g2', S3(T0) - 20, -2.6, T0 + 1); }
    else checkStage(T0, lt);
    E.CUR.fill = 1.0; });
  // the check: s14 stands still (the column passes him), the guard g1 holds his lantern up beside his face
  const checkStage = (T0, lt) => { const s0 = S3(W(3, 'checking')), q = walkPath(s0 - 4), p = q.p.clone().addScaledVector(v3(-q.dir.z, 0, q.dir.x), 2.5);
    SET.sleepwalk('s14', p, ryF(q.dir), lt, { stop: 1, face: 'wide' }); SET.lanternToFace('g1', 's14', T0, { k: sm(W(3, 'checking') - 0.3, W(3, 'checking') + 0.5, T0), side: -1, lean: 0.4 }); };
  shot(4, (tag, lt, T0) => { bell(T0);
    if (tag === 'check') { look('bwoods', walkPath(S3(T0)).p); pathScene(T0, { s: S3(T0), n: 30, ins: { dan: 12 }, skip: new Set(['s14']) }); checkStage(T0, lt); E.CUR.fill = 1.0; return; }
    // the blinker: s16 in the front rank of the column; he stops on his blink, the guard's lantern snaps to him; then two guards walk him off
    const s4 = S3(T0), out = pathScene(T0, { s: s4, n: 30, ins: { dan: 12 }, skip: new Set(['s16']) });
    look('bwoods', walkPath(s4).p);
    const sb = s4 - 2.0 + 0.9 * Math.min(0, TBL + 0.2 - T0) + 0.9 * 0.2, q = walkPath(Math.min(sb, s4 - 2.0)), bp = q.p.clone().addScaledVector(v3(-q.dir.z, 0, q.dir.x), 0.4);
    const away = v3(1, 0, 0.15).normalize(), tw = Math.max(0, T0 - W(4, 'and') - 0.1), dp = bp.clone().addScaledVector(away, 1.0 * tw); dp.y = dep(dp.x, dp.z);
    if (tag === 'blinker') { SET.sleepwalk('s16', bp, ryF(q.dir), lt, { stop: T0 > TBL ? 1 : 0, face: bf('wide', [TBL], { after: 'gasp' }) });
      SET.lanternToFace('g3', 's16', T0, { k: sm(TBL + 0.05, TBL + 0.4, T0), side: 1, lean: 0.3, face: T0 > TBL + 0.1 ? 'yell' : 'sus' }); }
    else { const ch = S('s16', dp, ryF(away), { t: lt, walk: tw * 2.2, dist: tw, amp: 0.6, calm: true, face: 'gasp', nostance: true });
      const r = rightOf(ryF(away));
      for (const [g, s] of [['g3', 1], ['g4', -1]]) { const gp = dp.clone().addScaledVector(r, s * 0.95).addScaledVector(away, -0.35); gp.y = dep(gp.x, gp.z);
        SET.guardWalk(g, gp, ryF(away), lt, { dist: tw, light: 6, sack: false, lantern: s < 0 });
        SET.reach2(g, s > 0 ? 'ArmL' : 'ArmR', headP('s16').clone().add(v3(0, -0.55, 0)).addScaledVector(r, s * 0.35)); } }
    E.CUR.fill = 1.0; });
  // S09 line 5 (21.25-24.95) "I'm Daniel. And I've never slept through the bell. Not once." + line 6 "I don't know why." the bedroom at
  // night: Daniel in bed, eyes open (glasses, wax), Mia in hers; on "Not" a whip to the window: the far tower ringing
  const BD = M.BedDan, BM = M.BedMia, WIN = M.BedroomWindow;
  SUB[5] = [{ tag: 'bed', P: A(BD.head.clone().add(v3(0.95, 1.25, 1.05))), L: A(BD.head.clone().add(v3(0, 0.3, 0.15))), drift: D0, ease: 'out',
    beats: [B.whipTo('not', [WIN.x, WIN.y + 0.4, WIN.z - 0.3], { dur: 0.7, lead: -0.12 })] }];
  SUB[6] = [{ cont: true, tag: 'bed' },
    // S10 (24.95-27.20) "Every night, my big sister Mia tucks me in" from the foot of the bed: Mia pulls the duvet up
    { at: 'every', tag: 'tuck', P: A(BD.p.clone().add(v3(-1.7, 1.75, 1.5))), L: A(BD.p.clone().add(v3(0.6, 0.75, -0.5))), drift: D0, ease: 'out', beats: [B.push('mia', 0.8, 0.8)] },
    // S11 (27.20-29.16) "and squishes my ears "for luck."" a medium over the bed: her hands on his ears
    { at: 'and', tag: 'squish', P: A(BD.p.clone().add(v3(-1.55, 1.45, 0.35))), L: A(BD.p.clone().add(v3(0.2, 0.65, -0.8))), drift: D0, ease: 'out', beats: [B.push('luck', 0.85, 0.6)] },
    // S12 (29.16-31.11) "Then the bell rings, and... nothing." the window (the tower ringing) -> on "nothing" down onto his open eyes
    { at: 'then', tag: 'nothing', P: A(BD.head.clone().add(v3(-0.9, 1.25, 1.6))), L: [WIN.x, WIN.y + 0.4, WIN.z - 0.3], drift: D0, ease: 'out',
      beats: [{ at: 'nothing', P: A(BD.head.clone().add(v3(0.25, 1.75, 0.75))), dur: 0.8, ease: 'inOut', lead: -0.3 }, B.whipTo('nothing', A(BD.head.clone().add(v3(0, 0.2, 0.3))), { dur: 0.8, lead: -0.3 })] }];
  const bedroom = (T0) => { look('bhome', BD.p); SET.bellRing(T0); };
  shot(5, (tag, lt, T0) => { bedroom(T0); SET.lieIn('dan', BD, lt, { face: T0 > W(5, 'never') ? 'worried' : 'normal' }); SET.lieIn('mia', BM, lt, { face: 'closed' }); warm(BD.head, 1.6, v3(-1.0, 1.6, 0.6)); });
  shot(6, (tag, lt, T0) => { bedroom(T0);
    if (tag === 'bed') { SET.lieIn('dan', BD, lt, { face: 'worried' }); SET.lieIn('mia', BM, lt, { face: 'closed' }); }
    else if (tag === 'tuck') SET.tuckIn('mia', 'dan', BD, sm(W(6, 'tucks') - 0.4, W(6, 'tucks') + 0.7, T0), lt, { df: 'normal', side: 1 });
    else if (tag === 'squish') SET.squishEars('mia', 'dan', BD, sm(W(6, 'squishes') - 0.1, W(6, 'squishes') + 0.35, T0) * (1 - sm(W(6, 'luck') + 0.35, W(6, 'luck') + 0.7, T0)), lt, { df: 'normal', side: 1 });
    else { SET.lieIn('dan', BD, lt, { face: 'normal' }); SET.lieIn('mia', BM, lt, { face: 'closed' }); }
    warm(BD.head, 1.6, v3(-1.0, 1.6, 0.6)); });
  // S13 line 7 (31.11-32.84) "So every night, I fake it." the street at night: Daniel comes down his garden path into the passing column;
  // the stare snaps on at "fake" (his arms come up)
  const TFAKE = W(7, 'fake');
  SUB[7] = [{ tag: 'fake', L: [0, 0, 0], trk: ['dan', [0, 1.7, 0], 1], a: -62, e: 3, head: 0.085, drift: D0, ease: 'out', beats: [B.push('fake', 0.82, 0.5, { lead: -0.05 })] }];
  shot(7, (tag, lt, T0) => { look('bnight', door); bell(T0);
    const u = clamp((T0 - LS(7) + 0.3) / 2.2), a = door.clone().add(v3(-1.0, 0, 0)), b = v3(1.9, 0, 7.6), p = a.clone().lerp(b, u);
    SET.sleepwalk('dan', p, ryF(b.clone().sub(a)), lt, { dist: 0.9 * lt, arms: sm(TFAKE - 0.1, TFAKE + 0.25, T0), face: T0 > TFAKE ? 'wide' : 'normal' });
    line(lineIds(22), 21 + 0.9 * (T0 - LS(7)), T0); warm(p, 2.0, v3(-2, 2.2, 1.5)); lamp(door.clone().add(v3(-0.6, 2.4, 0.8)), 6, 9); });
  // S14 line 8 (32.84-35.94) "I walk with the others. I stare straight ahead. And I don't blink." Daniel in the column on the woods
  // path, in profile; on "stare" the lens swings round to the front and pushes onto his face; a guard's lantern sweeps across it
  const S8 = T0 => 92 + 0.9 * (T0 - LS(8));
  SUB[8] = [{ tag: 'walk', L: [0, 0, 0], trk: ['dan', [0, 1.7, 0], 1], a: 115, e: 3, head: 0.085, drift: D0, ease: 'out',
    beats: [B.orbit('stare', 55, { dur: 0.9, lead: -0.1 }), B.push('stare', 0.6, 0.9, { lead: -0.1 })] }];
  shot(8, (tag, lt, T0) => { const s = S8(T0); look('bwoods', walkPath(s).p); bell(T0);
    const out = line(lineIds(30, { dan: 11 }), s, T0), dp = posOf(out, 'dan');
    // the guard walks back down the column on Daniel's right: level with him on "don't" (35.26)
    const q = walkPath(s), r = v3(-q.dir.z, 0, q.dir.x), gp = dp.clone().addScaledVector(r, -1.35).addScaledVector(q.dir, 1.6 * (W(8, "don't") - T0) + 0.4); gp.y = dep(gp.x, gp.z);
    SET.guardWalk('g2', gp, ryF(q.dir.clone().negate()), T0, { light: 9 }); E.CUR.fill = 0.9; });
  // S15 line 9 (35.94-39.15, bday) "I learned that from Mia. Every day, she makes me do staring contests." the kitchen: Mia's stare in
  // the sun, close; on "Every" the lens slides out to the profile two-shot across the table
  const KT = M.KitchenTable, kp = KT.p;
  const MIAH = v3(kp.x - 1.25, 2.05, kp.z), DANH = v3(kp.x + 1.25, 1.95, kp.z);   // heads (approx.; framing only)
  SUB[9] = [{ tag: 'miaface', P: A(kp.clone().add(v3(0.15, 0.85, 0.75))), L: A(MIAH), drift: D0, ease: 'out',
    beats: [{ at: 'every', P: A(kp.clone().add(v3(0.0, 1.1, 5.3))), dur: 0.9, ease: 'inOut', lead: -0.1 }, B.whipTo('every', A(kp.clone().add(v3(0, 0.6, 0))), { dur: 0.9, lead: -0.1 })] }];
  const kitchen = (T0, lt, fa, fb, o = {}) => { look('bday', kp); if (SET.kitchenPancakes) SET.kitchenPancakes.visible = !!o.pancakes; return SET.stareContest('dan', 'mia', KT, lt, { fa, fb }); };
  shot(9, (tag, lt, T0) => { kitchen(T0, lt, 'stare', 'stare'); });
  // S16 line 10 (39.15-40.41) "She always insists." over Mia's shoulder onto Daniel straining
  // S17 (40.41-42.02) "And she always wins." Daniel's close-up: he blinks on "wins"; a whip to Mia's smirk
  const TDB = W(10, 'wins') + 0.02;
  SUB[10] = [{ tag: 'ots', P: A(kp.clone().add(v3(-2.2, 1.45, 1.35))), L: A(DANH), drift: D0, ease: 'out', beats: [B.push('insists', 0.85, 0.6)] },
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
  SUB[12] = [{ tag: 'dig', P: A(DANP.clone().addScaledVector(dR, -2.6).addScaledVector(dF, 1.1).add(v3(0, 1.55, 0))), L: A(DANP.clone().addScaledVector(dF, 0.25).add(v3(0, 1.2, 0))), drift: D0, ease: 'out',
      beats: [{ at: 'giant', P: [-21, 18.5, -127], dur: 1.0, ease: 'inOut', lead: -0.15 }, B.whipTo('giant', [5, -1, -151], { dur: 1.0, lead: -0.15 })] },
    { at: 'with', tag: 'terrace', P: A(ter(TH0, 0.76, 1.5)), L: A(ter(TH0 + 0.6, 0.86, 0.9)), drift: D0, ease: 'out', beats: [B.orbit(0.6, 10, { dur: 0.8 })] }];
  // S21 line 13 (47.91-49.29) "That's where the splinters come from." low on a digger, waist up: the rough shaft crossing frame
  const SPL = SP.find(s => s.q > 0.75 && Math.abs(Math.atan2(Math.sin(Math.atan2(s.p.x, s.p.z + 150) - (TH0 + 0.4)), Math.cos(Math.atan2(s.p.x, s.p.z + 150) - (TH0 + 0.4)))) < 0.25) || SP[10];
  const splId = DIGGERS[SP.indexOf(SPL)];
  SUB[13] = [{ tag: 'splinters', P: A(SPL.p.clone().addScaledVector(fwdOf(SPL.ry), 1.05).addScaledVector(rightOf(SPL.ry), 1.35).add(v3(0, 1.15, 0))), L: A(SPL.p.clone().addScaledVector(fwdOf(SPL.ry), 0.35).add(v3(0, 1.25, 0))), drift: D0, ease: 'out', beats: [B.push('splinters', 0.85, 0.6)] }];
  // S22 line 14 (49.29-52.84) "And the guards fill their sacks with what we dig up. Gold." the cart on the north rim: guards hold sacks open,
  // a digger tips his shovel in; snap pull-out on "Gold" to the sack pile and the whole site
  const CART = M.Cart, GS = [v3(CART.x - 2.2, 0, CART.z + 2.4), v3(CART.x + 0.6, 0, CART.z + 2.6), v3(CART.x + 3.0, 0, CART.z + 2.2)].map(p => G(p.x, p.z));
  SUB[14] = [{ tag: 'gold', P: A(G(CART.x + 1.3, CART.z + 6.4, 2.0)), L: A(G(CART.x + 0.3, CART.z + 2.4, 1.4)), drift: D0, ease: 'out', beats: [B.pullOut('gold', 3.4, 22, { lead: -0.12, dur: 0.75 })] }];
  const digSite = (T0, o = {}) => { look('bwoods', o.focus || M.HoleFloor); bell(T0); digAll(T0, o); E.CUR.fill = 1.0; };
  const sackGuards = (T0, lt, face = 'greedy') => GS.forEach((p, j) => { const id = 'g' + (4 + j), ry = ryF(v3(0, 0, 1)); S(id, p, ry, { t: lt + j, calm: true, face, nostance: true });
    const f = fwdOf(ry), r = rightOf(ry), c = p.clone().addScaledVector(f, 0.62).add(v3(0, 1.5 * CH[id].sc / 0.45 * 0.45, 0));
    SET.reach2(id, 'ArmL', c.clone().addScaledVector(r, -0.35)); SET.reach2(id, 'ArmR', c.clone().addScaledVector(r, 0.35)); SET.sackChest13(id); lamp(p.clone().add(v3(0, 2.6, 1.2)), 6, 8); });
  shot(12, (tag, lt, T0) => { digSite(T0); warm(DANP, 2.2, v3(-2, 2.2, 2)); });
  shot(13, (tag, lt, T0) => { digSite(T0); lamp(SPL.p.clone().add(v3(0, 2.4, 0)).addScaledVector(fwdOf(SPL.ry), 1.4), 7, 8); });
  shot(14, (tag, lt, T0) => { digSite(T0, { focus: CART }); sackGuards(T0, lt);
    // two diggers come up from the rim with full shovels, tipping them into the guards' sacks
    GS.slice(0, 2).forEach((p, j) => { const id = ['s30', 'k31'][j], dp = p.clone().add(v3(0.5, 0, 1.45)); dp.y = dep(dp.x, dp.z); SET.dig(id, dp, ryF(v3(-0.3, 0, -1)), lt + j * 0.5, { calm: 0.8, face: 'wide' }); }); });

  // ------------------------------------------------------------------------------------------------ ACT 2 (lines 15-28)
  // S23 line 15 + 16 to "My" (52.87-55.98) "Then, one night, dirt flew into my eye. It burned." Daniel digging (medium); on "dirt" the next
  // digger's toss flicks dirt into his face (the test's clods): a fast push onto his face, the eye starts to water
  const TDIRT = W(15, 'dirt'), NB = DANP.clone().addScaledVector(dR, -1.5).addScaledVector(dF, -0.35);   // the neighbour (on his left)
  SUB[15] = [{ tag: 'dirt', P: A(DANP.clone().addScaledVector(dF, 2.6).addScaledVector(dR, 0.9).add(v3(0, 1.75, 0))), L: A(DANP.clone().add(v3(0, 1.45, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'dirt', dolly: 0.5, dur: 0.45, ease: 'inOut', lead: -0.05 }, { at: 'dirt', lookTo: A(DANP.clone().addScaledVector(dF, 0.15).add(v3(0, 1.8, 0))), dur: 0.45, lead: -0.05 }] }];
  SUB[16] = [{ cont: true, tag: 'dirt' },
    // S24 (55.98-58.45) "My eye watered. I needed to blink so bad." extreme close-up: the watering eye, the tear; dread creep
    { at: 'my', tag: 'water', P: A(DANP.clone().addScaledVector(dF, 1.05).addScaledVector(dR, 0.35).add(v3(0, 1.85, 0))), L: A(DANP.clone().addScaledVector(dF, 0.1).add(v3(0, 1.82, 0))), drift: DR, ease: 'inOut', push: 0.12, dof: true,
      beats: [{ at: 'needed', tilt: -4, orbit: 6, dur: 0.9, ease: 'inOut' }] }];
  const danDig = (T0, lt, o = {}) => SET.dig('dan', DANP, DAN.ry, T0, { ph: 0, ...o });
  shot(15, (tag, lt, T0) => { digSite(T0, { skip: ['dan'], only: s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > 1.0 });
    danDig(T0, lt, { calm: T0 > TDIRT + 0.3 ? 0.3 : undefined, face: T0 > W(15, 'eye') ? 'water' : 'wide' });
    // the clods: from the neighbour's blade toward Daniel's face, TDIRT .. TDIRT + 0.45, then falling
    const hp = DH(), src = NB.clone().addScaledVector(dF, 0.9).add(v3(0, 1.4, 0));
    clods.forEach((m, k) => { const t = T0 - (TDIRT - 0.12) - k * 0.018; if (t < 0 || t > 1.4) return; m.visible = true; const u = clamp(t / 0.42),
      tgt = hp.clone().addScaledVector(dF, 0.18).add(v3((E.hash(k, 7) - 0.5) * 0.3, (E.hash(k, 8) - 0.5) * 0.25, (E.hash(k, 9) - 0.5) * 0.3));
      m.position.copy(src).lerp(tgt, u); m.position.y += Math.sin(u * PI) * 0.25; if (t > 0.42) { const f = t - 0.42; m.position.y -= 4.9 * f * f; m.position.addScaledVector(dF, 0.3 * f); }
      if (m.position.y < dep(m.position.x, m.position.z) + 0.03) m.position.y = dep(m.position.x, m.position.z) + 0.03; m.rotation.set(t * 9 + k, t * 7, 0); });
    warm(DANP, 2.6, dF.clone().multiplyScalar(2.2).add(v3(0, 2.0, 0))); lamp(DANP.clone().addScaledVector(dF, 1.6).add(v3(0.4, 2.3, 0)), 7, 7); });
  shot(16, (tag, lt, T0) => { digSite(T0, { skip: ['dan'], only: s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > 1.0 });
    danDig(T0, lt, { calm: 0.3, face: 'water' });
    warm(DANP, 2.6, dF.clone().multiplyScalar(2.2).add(v3(0, 2.0, 0))); lamp(DANP.clone().addScaledVector(dF, 1.6).add(v3(0.4, 2.3, 0)), 7, 7); });
  // S25 line 17 (58.45-61.72) "And a guard stopped right in front of me. He lifted his lantern to my face." over Daniel's shoulder: the
  // guard walks in and stops at his side; on "He lifted" the lens swings round to Daniel's face as the lantern rises into frame
  const TSTOP = W(17, 'stopped') + 0.25, TLIFT = W(17, 'lifted');
  SUB[17] = [{ tag: 'guard', P: A(DANP.clone().addScaledVector(dF, -1.5).addScaledVector(dR, -0.9).add(v3(0, 2.15, 0))), L: A(DANP.clone().addScaledVector(dF, 1.4).add(v3(0, 1.55, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'he', P: A(DANP.clone().addScaledVector(dF, 1.45).addScaledVector(dR, -0.45).add(v3(0, 1.95, 0))), dur: 0.9, ease: 'inOut', lead: -0.1 },
      B.whipTo('he', A(DANP.clone().addScaledVector(dF, 0.15).add(v3(0, 1.85, 0))), { dur: 0.9, lead: -0.1 })] }];
  // S26-S28 line 18 (61.72-64.10) "One second. Two. Three." three cuts on the counts: Daniel's eyes / the guard's face / Daniel closer
  SUB[18] = [{ tag: 'c1', P: A(DANP.clone().addScaledVector(dF, 1.15).addScaledVector(dR, 0.2).add(v3(0, 1.88, 0))), L: A(DANP.clone().addScaledVector(dF, 0.1).add(v3(0, 1.84, 0))), drift: DR, ease: 'out', push: 0.08, dof: true },
    { at: 'two', tag: 'c2', P: [0, 0, 0], L: [0, 0, 0], drift: DR, ease: 'out', push: 0.1 },
    { at: 'three', tag: 'c3', P: A(DANP.clone().addScaledVector(dF, 0.85).addScaledVector(dR, -0.15).add(v3(0, 1.86, 0))), L: A(DANP.clone().addScaledVector(dF, 0.1).add(v3(0, 1.83, 0))), drift: DR, ease: 'out', push: 0.12, dof: true }];
  const guardCheck = (T0, lt, o = {}) => { // g0 beside Daniel, lantern at his face (k / lean on story time); before TSTOP he walks in
    const k = o.k ?? sm(TLIFT - 0.05, TLIFT + 0.7, T0), lean = o.lean ?? 0;
    const g = SET.lanternToFace('g0', 'dan', T0, { k, side: -1, lean, face: 'sus' });
    if (T0 < TSTOP) { const fin = g.g.position.clone(), from = fin.clone().addScaledVector(dF, 3.2).addScaledVector(dR, -2.0), u = clamp((T0 - (TSTOP - 2.4)) / 2.4), p = from.lerp(fin, u * (2 - u)); p.y = dep(p.x, p.z);
      SET.guardWalk('g0', p, ryF(fin.clone().sub(from.clone())), T0, { dist: 1.6 * u * 2.4, light: 7, face: 'sus' }); }
    return g; };
  shot(17, (tag, lt, T0) => { digSite(T0, { skip: ['dan'], only: s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > 2.5 }); danDig(T0, lt, { calm: 0.3, face: 'wide_tear' }); guardCheck(T0, lt);
    warm(DANP, 1.6, dF.clone().multiplyScalar(2.0).add(v3(0, 2.0, 0))); });
  shot(18, (tag, lt, T0) => { digSite(T0, { skip: ['dan'], only: s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > 2.5 }); danDig(T0, lt, { calm: 0.3, face: 'wide_tear' });
    const g = guardCheck(T0, lt, { k: 1, lean: sm(LS(18), W(18, 'three') + 0.4, T0) });
    if (tag === 'c2') { // the guard's face: helmet, earmuffs, the lantern; from beside Daniel's head
      const gh = headP('g0'), dh = DH(), toG = gh.clone().sub(dh).setY(0).normalize();
      const cp = dh.clone().addScaledVector(dF, 1.3).add(v3(0, 0.15, 0)); E.CUR.sub.s.P = A(gh.clone().add(cp.sub(gh).setLength(1.55))); E.CUR.sub.s.L = A(gh.clone().add(v3(0, 0.05, 0))); }
    warm(DANP, 1.6, dF.clone().multiplyScalar(2.0).add(v3(0, 2.0, 0))); });
  // S29 line 19 (64.10-66.06) "Then someone crashed into him. Mia." wide: Mia walks out of the dark straight into the guard (he stumbles,
  // the lantern swings); CRASH-IN 2 on "Mia" onto her blank stare as she walks on toward the lens
  const TCR = W(19, 'into'), CRD = 2.6, GP0 = { p: null };
  const crashK = T0 => 0.5 + (T0 - TCR) / CRD;
  const crashStage = (T0, lt) => { danDig(T0, lt, { calm: 0.3, face: 'wide_tear' });
    // the guard's place at the end of line 18 (solved once per frame from the check pose, then re-posed by crashInto)
    const g = SET.lanternToFace('g0', 'dan', T0, { k: 1, side: -1, lean: 1 }), P = g.g.position.clone();
    const dir = v3(0.25, 0, 1).normalize(); return SET.crashInto('mia', 'g0', P, dir, clamp(crashK(T0)), lt, { dur: CRD, side: -1, mf: 'wide' }); };
  SUB[19] = [{ tag: 'crash', L: [0, 0, 0], trk: ['mia', [0, 1.8, 0], 1], a: 62, e: 8, head: 0.06, hm: 0.5, drift: D0, ease: 'out', beats: [B.crashIn('mia', 0.4, { lead: -0.08 })] }];
  shot(19, (tag, lt, T0) => { digSite(T0, { skip: ['dan', 'mia'], only: s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > 3.0 }); crashStage(T0, lt); warm(DANP, 1.8, v3(0.5, 2.4, 3)); });
  // S30 line 20 (66.06-68.82) "She just kept walking, eyes open, like a sleepwalker." tracking with Mia at head height, the guard behind
  // her out of focus (dissolve in, mid-move)
  const miaWalk = T0 => { const P0 = DANP.clone().add(v3(1.2, 0, -1.6)), dir = v3(0.25, 0, 1).normalize(), p = P0.addScaledVector(dir, 0.9 * (T0 - TCR)).add(v3(-0.95, 0, 0)); p.y = dep(p.x, p.z); return { p, dir }; };
  SUB[20] = [{ tag: 'mia', L: [0, 0, 0], trk: ['mia', [0, 2.0, 0], 1], a: 18, e: 2, head: 0.1, hm: 0.5, dis: 0.12, drift: D0, ease: 'out', dof: true, beats: [B.orbit('open', -20, { dur: 0.9 })] }];
  shot(20, (tag, lt, T0) => { digSite(T0, { skip: ['dan', 'mia'], only: s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > 3.0 });
    danDig(T0, lt, { calm: 0.3, face: 'wide_tear' });
    const g = SET.lanternToFace('g0', 'dan', T0, { k: 0, side: -1 }); const gp = g.g.position.clone().addScaledVector(v3(0.25, 0, 1).normalize(), 0.65);
    S('g0', gp, ryF(v3(0.4, 0, 1)), { t: lt, calm: true, face: 'shock', nostance: true }); SET.aim('g0', 'ArmR', 0.9, 0, 0.2); SET.lantern13('g0', 'ArmR', { light: 7 });
    const m = miaWalk(T0); SET.sleepwalk('mia', m.p, ryF(m.dir), lt, { face: 'wide' }); lamp(m.p.clone().add(v3(0.8, 2.4, 1.4)), 6, 7); });
  // S31 line 21 (68.82-70.65) "But sleepwalkers walk around guards." high on the column parting round a guard standing on the path
  // S32 (70.65-72.0) "They don't crash into them." Daniel's face at his spot, the thought
  const S21 = T0 => 120 + 0.9 * (T0 - LS(21)), GST = walkPath(120 - 3);
  SUB[21] = [{ tag: 'rule', P: A(GST.p.clone().add(v3(6.5, 8.5, -6.5))), L: A(GST.p.clone().add(v3(0, 0.6, 1.0))), drift: DF, ease: 'out', beats: [B.crane('around', -8, { dur: 0.8 })] },
    { at: 'they', tag: 'think', P: A(DANP.clone().addScaledVector(dF, 1.5).addScaledVector(dR, 0.5).add(v3(0, 1.9, 0))), L: A(DANP.clone().addScaledVector(dF, 0.1).add(v3(0, 1.8, 0))), drift: DR, ease: 'out', push: 0.14, dof: true }];
  shot(21, (tag, lt, T0) => { bell(T0);
    if (tag === 'rule') { look('bwoods', GST.p); const out = line(lineIds(36), S21(T0), T0); const gp = GST.p.clone(); SET.guardWalk('g5', gp, ryF(GST.dir.clone().negate()), lt, { stand: true, light: 9 }); part(out, gp, 1.9); E.CUR.fill = 1.0; }
    else { digSite(T0, { skip: ['dan'] }); danDig(T0, lt, { calm: 0.3, face: 'wide' }); warm(DANP, 2.2, dF.clone().multiplyScalar(2.0).add(v3(0, 2.0, 0))); lamp(DANP.clone().addScaledVector(dF, 1.6).add(v3(0.4, 2.3, 0)), 7, 7); } });
  // S33 line 22 (72.0-75.15) "As she passed me, she blinked. Just once. At me." over Daniel's shoulder: Mia walks past between him and
  // the wall, turns her head to him; a push onto her face before the blink (73.15, the knowing blink); "At me" holds
  const TMB = W(22, 'blinked') + 0.04;
  const miaPass = T0 => { const z0 = DANP.clone().addScaledVector(dF, 1.25), p = z0.clone().addScaledVector(dR, 0.9 * (TMB - T0) + 0.2); p.y = dep(p.x, p.z); return { p, dir: dR.clone().negate() }; };
  SUB[22] = [{ tag: 'pass', P: A(DANP.clone().addScaledVector(dF, -0.6).addScaledVector(dR, -0.55).add(v3(0, 2.25, 0))), L: [0, 0, 0], trk: ['mia', [0, 2.0, 0], 1], drift: D0, ease: 'out',
    beats: [{ at: 'she#1', dolly: 0.55, dur: 0.55, ease: 'inOut', lead: -0.2 }, B.push('at', 0.9, 0.5)], dof: true }];
  shot(22, (tag, lt, T0) => { digSite(T0, { skip: ['dan', 'mia'], only: s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > 2.5 }); danDig(T0, lt, { calm: 0.3, face: 'wide' });
    const m = miaPass(T0), turn = sm(W(22, 'she', 1) - 0.4, W(22, 'she', 1), T0);
    SET.sleepwalk('mia', m.p, ryF(m.dir), lt, { face: bf('wide', [TMB], { smile: true }), headY: 0.75 * turn, stop: T0 > TMB - 0.6 ? 0.6 : 0 });
    lamp(m.p.clone().addScaledVector(dF, -0.8).add(v3(0, 2.3, 0)), 7, 6); warm(m.p, 1.4, dF.clone().multiplyScalar(-1.5).add(v3(0, 2.2, 0))); });
  // S34 line 23 (75.15-76.48) "Mia was awake." over her shoulder as she walks on, a glance back; CRASH-IN 3 on "awake"
  SUB[23] = [{ tag: 'awake', L: [0, 0, 0], trk: ['mia', [0, 2.0, 0], 1], a: 0, e: 4, head: 0.08, hm: 0.5, drift: D0, ease: 'out', beats: [B.crashIn('awake', 0.45, { lead: -0.1 })], dof: true }];
  shot(23, (tag, lt, T0) => { digSite(T0, { skip: ['dan', 'mia'], only: s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > 2.5 }); danDig(T0, lt, { calm: 0.3, face: 'wide' });
    const m = miaPass(T0); SET.sleepwalk('mia', m.p, ryF(m.dir), lt, { face: 'wide', headY: 1.1 });
    // the lens is set by orbit (a) round her: put it behind her right shoulder toward Daniel (computed from her walk direction)
    { const dd = dF.clone().multiplyScalar(-0.75).addScaledVector(dR, 0.65); E.CUR.sub.s.a = Math.atan2(dd.x, dd.z) * 180 / PI; }
    lamp(m.p.clone().addScaledVector(dF, -1.2).add(v3(0, 2.3, 0)), 7, 6); warm(m.p, 1.6, dF.clone().multiplyScalar(-1.5).add(v3(0, 2.2, 0))); });
  // S35 line 24 (76.48-78.61, bhome) "Back home, she finally told me everything." both on Mia's bed (lamp light), slow push
  const sitB = (id, dz) => BM.p.clone().add(v3(BM.w / 2 - 0.2, 0, dz)), sitRy = ryF(v3(1, 0, 0));
  const onBed = (lt, fm = 'brave', fd = 'gasp', o = {}) => { SET.sitOn('mia', sitB('mia', -0.65), sitRy, lt, { face: fm, headY: o.my ?? 0.55, headX: 0.05 });
    SET.sitOn('dan', sitB('dan', 0.6), sitRy, lt + 0.4, { face: fd, headY: o.dy ?? -0.35 }); };
  SUB[24] = [{ tag: 'told', P: A(BM.p.clone().add(v3(3.4, 1.35, 0.4))), L: A(BM.p.clone().add(v3(0.8, 1.0, 0))), drift: D0, ease: 'out', push: 0.15 }];
  shot(24, (tag, lt, T0) => { look('bhome', BM.p); SET.bellRing(T0, { amp: 0 }); onBed(lt); warm(BM.p, 2.0, v3(1.8, 1.6, 0.6)); });
  // S36 line 25 (78.61-81.63) "The ear squish was wax. She plugs her own ears too." CRASH-IN 4 on "wax" onto Daniel's ear (the wax);
  // on "plugs" across to Mia, her head turned, her own wax
  SUB[25] = [{ tag: 'wax', P: A(sitB('dan', 0.6).add(v3(0.35, 1.25, 1.85))), L: A(sitB('dan', 0.6).add(v3(0.1, 1.2, 0))), drift: D0, ease: 'out',
      beats: [B.crashIn('wax', 0.5, { lead: -0.1 }), { at: 'plugs', P: A(sitB('mia', -0.65).add(v3(1.9, 1.35, -0.2))), dur: 0.7, ease: 'inOut', lead: -0.2 }, B.whipTo('plugs', A(sitB('mia', -0.65).add(v3(0.15, 1.35, 0))), { dur: 0.7, lead: -0.2 })] },
    // S37 (81.63-82.53) "Wax blocks the bell." the window: the far tower ringing, silent in here
    { at: 'wax#1', tag: 'window', P: A(BM.p.clone().add(v3(0.6, 1.6, 2.6))), L: [WIN.x, WIN.y + 0.4, WIN.z - 0.3], drift: D0, ease: 'out', push: 0.12 }];
  shot(25, (tag, lt, T0) => { look('bhome', BM.p); SET.bellRing(T0); onBed(lt, 'brave', T0 > W(25, 'she') ? 'normal' : 'gasp', { my: T0 > W(25, 'plugs') - 0.3 ? -1.25 : 0.55, dy: -0.35 }); warm(BM.p, 2.0, v3(1.8, 1.6, 0.6)); });
  // S38 line 26 (82.53-85.73, bday) "And the staring contests weren't a game. She was training me." the kitchen: lateral push on the
  // two-shot, then on "She was" a push onto Mia's set face
  SUB[26] = [{ tag: 'game', P: A(kp.clone().add(v3(0.4, 1.1, 5.2))), L: A(kp.clone().add(v3(0, 0.65, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'she', P: A(kp.clone().add(v3(0.1, 0.85, 0.85))), dur: 0.8, ease: 'inOut', lead: -0.1 }, B.whipTo('she', A(MIAH), { dur: 0.8, lead: -0.1 })] }];
  shot(26, (tag, lt, T0) => { kitchen(T0, lt, 'stare', 'stare'); });
  // S39 line 27 (85.73-89.19, bday) "Not just me. Every kid in town has lost a staring contest to Mia." the square by day: Mia faces a ring of
  // kids; each kid blinks and loses in turn (86.2 / 87.0 / 87.7 / 88.4), the lens whips from face to face over Mia's shoulder
  // S40 (89.19-90.75) "And every one of them got wax." night, the column on the path: the kids' ears in profile, the wax in every one
  const SQ = v3(0, 0, -27), KR = ['k5', 'k6', 'k8', 'k9'], KBL = [86.2, W(27, 'kid') + 0.2, W(27, 'lost') + 0.2, W(27, 'contest') + 0.3];
  const kidAt = j => { const a = -0.6 + j * 0.4; return SQ.clone().add(v3(Math.sin(a) * 2.3, 0, -Math.cos(a) * 2.3)); };
  SUB[27] = [{ tag: 'kids', P: A(SQ.clone().add(v3(0.45, 1.55, -0.35))), L: A(kidAt(0).add(v3(0, 1.55, 0))), drift: D0, ease: 'out',
      beats: KR.slice(1).map((k, j) => B.whipTo(KBL[j + 1] - 0.3 - LS(27) - 0.03, A(kidAt(j + 1).add(v3(0, 1.55, 0))), { dur: 0.45 })) },
    { at: 'and', tag: 'waxline', L: [0, 0, 0], trk: ['k20', [0, 1.6, 0], 1], a: -88, e: 10, head: 0.06, drift: D0, ease: 'out' }];
  shot(27, (tag, lt, T0) => {
    if (tag === 'kids') { look('bday', SQ); SET.idle13('mia', SQ.clone(), PI, lt, { face: 'stare_smile', stance: 0 });
      KR.forEach((id, j) => { const p = kidAt(j); SET.idle13(id, p, ryF(SQ.clone().sub(p)), lt + j, { face: bf('stare', [KBL[j]], { after: 'worried' }), stance: 0 }); });
      ['s20', 's21', 'k12'].forEach((id, j) => SET.idle13(id, SQ.clone().add(v3(-3 + j * 3, 0, -4.5 - j)), PI * 0.1 * j, lt + j, { face: 'happy', act: 'clap', live: true })); }
    else { const s = 100 + 0.9 * (T0 - W(27, 'and')); look('bwoods', walkPath(s).p); bell(T0);
      const ids = KD.slice(16, 34); SET.sleepLine(ids, walkPath, s, T0, { lanes: 2, gap: 1.6, lane: 1.1 }); E.CUR.fill = 1.1;
      { const dd = walkPath(s).dir; E.CUR.sub.s.a = Math.atan2(dd.z, -dd.x) * 180 / PI + 210 + 15 * clamp((T0 - W(27, 'and')) / 1.5); } } });
  // S41 line 28 (90.75-93.61) ""Tomorrow night," she said, "we stop the bell."" Mia at the bedroom window in profile; on "we" the lens
  // pushes past her onto the far tower in the window
  const MW = v3(WIN.x + 0.95, 0, WIN.z + 0.35);
  SUB[28] = [{ tag: 'plan', P: A(MW.clone().add(v3(-0.35, 2.15, 1.9))), L: A(MW.clone().add(v3(0, 1.95, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'we', P: A(MW.clone().add(v3(0.9, 2.3, 0.9))), dur: 0.9, ease: 'inOut', lead: -0.1 }, B.whipTo('we', [WIN.x - 2, WIN.y + 0.8, WIN.z - 0.4], { dur: 0.9, lead: -0.1 })] }];
  shot(28, (tag, lt, T0) => { look('bhome', MW); SET.bellRing(T0); SET.idle13('mia', MW.clone().setY(0), ryF(v3(-1, 0, 0.15)), lt, { face: 'brave', stance: 0 });
    SET.sitOn('dan', BM.p.clone().add(v3(BM.w / 2 - 0.2, 0, 1.0)), ryF(v3(-0.4, 0, 1)), lt, { face: 'brave' }); warm(MW, 1.8, v3(1.2, 2.0, 1.2)); });

  // ------------------------------------------------------------------------------------------------ ACT 3 (lines 29-42)
  // S42 line 29 (93.61-95.22) "The next night, the bell rang." the bell swinging in the tower, close
  // S43 (95.22-96.83) "The whole town walked into the woods." on a grown-up's stare in the street: snap pull-out on "town": the column
  // walking up the street into the trees
  const TWP = L13.TW;
  SUB[29] = [{ tag: 'bell', P: [TWP.x - 6.0, 15.4, TWP.z + 5.6], L: [TWP.x, 14.4, TWP.z], drift: D0, ease: 'out', beats: [B.push('rang', 0.85, 0.6)] },
    { at: 'the#2', tag: 'town', L: [0, 0, 0], trk: ['s1', [0, 2.0, 0], 1], a: 185, e: 4, head: 0.11, drift: D0, ease: 'out', beats: [B.pullOut('town', 4.5, 22, { lead: -0.12, dur: 0.8 })] }];
  shot(29, (tag, lt, T0) => { bell(T0);
    if (tag === 'bell') { look('bwoods', TWP); E.CUR.fill = 1.0; }
    else { look('bnight', v3(0, 0, -10)); line(lineIds(60, { dan: 9, mia: 4 }), 50 + 0.9 * (T0 - LS(29)), T0); lamp(v3(0.5, 3.2, -12), 6, 12); E.CUR.fill = 0.9; } });
  // S44 line 30 (96.83-99.43) "And the guards marched behind us, swinging their sacks." low behind the guards' boots on the path, the sacks
  // swinging into frame; on "swinging" the lens swings round beside them
  const S30 = T0 => 118 + 0.9 * (T0 - LS(30));
  SUB[30] = [{ tag: 'march', L: [0, 0, 0], trk: ['g1', [0, 1.0, 0], 1], a: 12, e: -2, head: 0.05, hm: 0.5, drift: D0, ease: 'out', beats: [B.orbit('swinging', 62, { dur: 0.9, lead: -0.1 })] }];
  shot(30, (tag, lt, T0) => { const s = S30(T0); look('bwoods', walkPath(s).p); bell(T0); line(lineIds(30, { dan: 6, mia: 2 }), s, T0);
    [['g1', -0.9], ['g2', 0.9], ['g3', -2.4], ['g6', 2.4]].forEach(([g, lat], j) => guardAt(g, s - 18.5 - (j > 1 ? 2.6 : 0), lat, T0 + j * 0.3, { swing: 0.45, light: j < 2 ? 7 : 0, face: 'greedy' })); E.CUR.fill = 1.0; });
  // S45 line 31 (99.43-100.86) "Then Mia stopped in the middle of the crowd" high: the column flowing round Mia, stopped dead
  // S46 (100.86-102.17) "and blinked twice." Mia's close-up: CRASH-IN 5 on "twice", both blinks inside it (101.20 / 101.50)
  const S31 = T0 => 128 + 0.9 * (T0 - LS(31)), TMSTOP = W(31, 'stopped'), MB2 = [W(31, 'blinked') + 0.05, W(31, 'blinked') + 0.35];
  const miaStop = () => { const q = walkPath(S31(TMSTOP) - 6); return { p: q.p.clone(), dir: q.dir }; };
  const crowd31 = (T0, lt, o = {}) => { const s = S31(T0); look('bwoods', walkPath(s).p); bell(T0);
    const out = line(lineIds(42, { dan: 13 }), s, T0, { skip: new Set(o.stopKids ? [] : []), stop: o.stop, faces: o.faces });
    const ms = miaStop(), mp = T0 < TMSTOP ? walkPath(S31(T0) - 6).p : ms.p;
    SET.sleepwalk('mia', mp, ryF(ms.dir), lt, { stop: T0 > TMSTOP ? 1 : 0, face: o.mf ?? bf('wide', MB2), arms: T0 > TMSTOP + 1.0 ? 0.4 : 1 }); part(out, mp, 1.8); return out; };
  SUB[31] = [{ tag: 'stop', L: [0, 0, 0], trk: ['mia', [0, 1.0, 0], 1], a: 150, e: 38, r: 9.0, drift: DF, ease: 'out', beats: [B.push('crowd', 0.8, 0.8)] },
    { at: 'and', tag: 'twice', L: [0, 0, 0], trk: ['mia', [0, 2.02, 0], 1], a: 172, e: 3, head: 0.1, hm: 0.5, drift: D0, ease: 'out', dof: true, beats: [B.crashIn('twice', 0.5, { lead: -0.32, dur: 0.4 })] }];
  shot(31, (tag, lt, T0) => { crowd31(T0, lt); lamp(miaStop().p.clone().add(v3(0.4, 2.4, -1.6)), 8, 8); E.CUR.fill = 1.0; });
  // S47 line 31-32 (102.17-104.23) "The signal. The kid next to me blinked back." Daniel's face with the kid beside him (k10): the kid blinks
  // on "blinked" (103.74) and turns his head to Daniel
  // S48 (104.23-105.97) "And another. And another." whips from kid to kid down the column (104.68 / 105.40), blinks rippling behind
  const KCH = [['k10', W(32, 'blinked') + 0.02], ['k12', W(32, 'another') + 0.02], ['k16', W(32, 'another', 1) + 0.02]];
  const kidStop = (id, T0) => { const j = CROWD.indexOf(id); return T0 > LS(31) ? 1 : 0; };
  const chainFaces = (id, j) => { const c = KCH.find(x => x[0] === id); if (c) return bf('wide', [c[1]], { after: 'awake' }); if (/^k/.test(id)) return bf('wide', [105.5 + ((+id.slice(1)) % 13) * 0.07], { after: 'awake' }); return 'wide'; };
  SUB[32] = [{ cont: true, tag: 'signal' },
    { at: 'and', tag: 'chain', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out', beats: [] }];
  const chainStage = (T0, lt) => { const s = S31(T0), ids = lineIds(42, { dan: 13 });
    look('bwoods', walkPath(s).p); bell(T0);
    // the column froze when Mia stopped; the kids stop, the grown-ups walk on past them
    const KF = ['k10', 'dan', 'k12', 'k16'], sF = S31(TMSTOP + 0.6), out = SET.sleepLine([...KF, ...ids.filter(id => /^k/.test(id) && !KF.includes(id))], walkPath, sF, T0, { lanes: 3, gap: 1.6, lane: 1.3, stop: () => 1, faces: chainFaces });
    SET.sleepLine(ids.filter(id => /^s/.test(id)), walkPath, s + 4, T0, { lanes: 2, gap: 2.4, lane: 3.4 });
    const ms = miaStop(); SET.sleepwalk('mia', ms.p, ryF(ms.dir), lt, { stop: 1, face: 'wide', arms: 0.3 });
    // the chain kids turn to their neighbour once awake
    for (const [id, tb] of KCH) if (T0 > tb + 0.2 && CH[id]) CH[id].P.Head.quaternion.setFromEuler(new THREE.Euler(0, 0.45, 0));
    return out; };
  shot(32, (tag, lt, T0) => { const out = chainStage(T0, lt); const dp = posOf(out, 'dan');
    if (tag === 'signal') { lamp(dp.clone().add(v3(0.3, 2.4, -1.4)), 8, 7); }
    else { const kb = headP('k12'), kc = headP('k16'), cam0 = headP('dan').add(v3(0, 0.25, 0)).addScaledVector(walkPath(S31(TMSTOP)).dir, 2.4);
      E.CUR.sub.s.P = A(cam0); E.CUR.sub.s.L = A(kb); lamp(kb.clone().lerp(kc, 0.5).add(v3(0.3, 1.2, -1.4)), 8, 7);
      // the whip to kid C on the second "another"
      E.CUR.seg.beats.length || E.CUR.seg.beats.push({ T: W(32, 'and', 1) - 0.12, dur: 0.45, ease: 'inOut', lookTo: A(kc) }); }
    E.CUR.fill = 1.0; });
  // S47 is line 31's tail: the 'signal' entry starts on "The" (102.14)
  SUB[31].push({ at: 'the', tag: 'signal', L: [0, 0, 0], trk: ['dan', [-0.5, 1.7, 0], 1], a: 192, e: 6, head: 0.065, drift: D0, ease: 'out', beats: [B.push('signal', 0.85, 0.7)] });
  const sh31 = SH[31]; SH[31] = (tag, lt, T0, u) => { if (tag !== 'signal') return sh31(tag, lt, T0, u); const out = chainStage(T0, lt); lamp(posOf(out, 'dan').clone().add(v3(0.3, 2.4, -1.4)), 8, 7); E.CUR.fill = 1.0; };
  // S49 line 33 (105.97-108.04) "Fifty kids. Wide awake." CRASH-IN 6 on "Fifty" onto a kid's awake face, then a snap pull-out on "Wide":
  // fifty kids standing still, the grown-ups sleepwalking on past them
  SUB[33] = [{ tag: 'fifty', L: [0, 0, 0], trk: ['k14', [0, 1.6, 0], 1], a: 165, e: 6, head: 0.07, drift: D0, ease: 'out',
    beats: [B.crashIn('fifty', 0.5, { lead: -0.06 }), B.pullOut('wide', 6.5, 24, { lead: -0.1, dur: 0.75 })] }];
  shot(33, (tag, lt, T0) => { const s = S31(T0); look('bwoods', walkPath(s).p); bell(T0);
    const kids = KD.slice(0, 50), sF = S31(TMSTOP + 0.6);
    SET.sleepLine(['dan', ...kids.filter(k => k !== 'k14').slice(0, 24)], walkPath, sF, T0, { lanes: 4, gap: 1.5, lane: 1.2, stop: () => 1, faces: () => 'awake' });
    SET.sleepLine(kids.slice(25), walkPath, sF - 12, T0, { lanes: 4, gap: 1.5, lane: 1.2, stop: () => 1, faces: () => 'awake' });
    const q = walkPath(sF - 1.2); SET.sleepwalk('k14', q.p.clone().addScaledVector(v3(-q.dir.z, 0, q.dir.x), 2.4), ryF(q.dir) + 0.4, lt, { stop: 1, face: 'awake', arms: 0 });
    SET.sleepLine(AD.slice(0, 30), walkPath, s + 2, T0, { lanes: 2, gap: 2.2, lane: 5.2 });
    const ms = miaStop(); SET.sleepwalk('mia', ms.p, ryF(ms.dir), lt, { stop: 1, face: 'awake', arms: 0 });
    lamp(q.p.clone().add(v3(1.5, 2.4, -1.5)), 8, 8); E.CUR.fill = 1.1; });
  // S50 line 34 (108.04-110.65) "We ran for the bell tower, the guards yelling after us." running with Mia and Daniel at the front, low;
  // on "the guards" a whip back to the guards pointing and yelling at the edge of the clearing, the tower ahead
  const RA = G(1.5, -127), RB = G(27, -141), RK = T0 => clamp((T0 - LS(34) + 0.4) / 4.2);
  SUB[34] = [{ tag: 'run', L: [0, 0, 0], trk: ['mia', [0, 1.6, 0], 1], a: 115, e: 3, head: 0.06, hm: 0.5, drift: D0, ease: 'out',
    beats: [B.whipTo('guards', A(G(-2.5, -123.5, 1.8)), { dur: 0.6, lead: -0.12 })] }];
  shot(34, (tag, lt, T0) => { look('bwoods', RA.clone().lerp(RB, 0.4)); bell(T0); digAll(T0, { only: s => s.q < 0.5 });
    const k = RK(T0), dir = RB.clone().sub(RA).setY(0).normalize(), r = v3(-dir.z, 0, dir.x);
    const runner = (id, f, l, ph) => { const a = RA.clone().addScaledVector(dir, -f).addScaledVector(r, l), b = RB.clone().addScaledVector(dir, -f).addScaledVector(r, l);
      const ch = SET.run13(id, a, b, k, lt + ph); ch.g.position.y = dep(ch.g.position.x, ch.g.position.z); ch.g.updateMatrixWorld(true); };
    runner('mia', 0, 0, 0); runner('dan', 1.3, -1.2, 0.3); KD.slice(0, 22).forEach((id, j) => runner(id, 2.4 + Math.floor(j / 4) * 1.5, (j % 4 - 1.5) * 1.2, j * 0.13));
    [['g1', -2.5, -123.5], ['g2', -0.6, -122.2], ['g3', -4.4, -122.8]].forEach(([g, x, z], j) => { const p = G(x, z); S(g, p, ryF(RB.clone().sub(p)), { t: lt + j, calm: true, face: 'yell', act: [[0.2 + j * 0.2, 'point']], nostance: true }); SET.lantern13(g, 'ArmL', { light: j ? 0 : 8 }); });
    E.CUR.fill = 1.1; });
  // S51 line 35 (110.65-112.80) "For years, while we all dug for gold," the past (dissolve): Mia alone in the trench by night, digging
  // with a lantern beside her, the sack pile hiding the cut
  // S52 (112.80-114.97) "Mia dug her own tunnel. Right under the tower." the mouth: Mia swings the plank lid open, the kids pour down; on
  // "Right" the lens follows them down the ramp into the corridor
  // S53 (114.97-116.69) "The one place guards never look." the chamber under the tower: the last post, the ridge beam, the planks above
  const MO = M.TunnelMouth, PO = M.TunnelPortal, CHB = M.Chamber, LP = M.LastPost, TZ = L13.TZ;
  SUB[35] = [{ tag: 'past', P: [L13.TXP - 0.7, -1.85, TZ + 0.45], L: [L13.TXP + 1.4, -2.0, TZ - 0.1], dis: 0.18, drift: DR, ease: 'inOut', push: 0.15 },
    { at: 'mia', tag: 'mouth', P: [MO.x + 4.0, 2.3, TZ + 2.6], L: [MO.x - 2.0, -0.4, TZ], drift: D0, ease: 'out',
      beats: [{ at: 'right', moveTo: [PO.x - 2.5, PO.y + 1.5, TZ], dur: 1.1, ease: 'inOut', lead: -0.2 }] },
    { at: 'the#1', tag: 'chamber', P: [LP.x - 3.0, -2.6, TZ + 2.4], L: [LP.x + 1.2, -1.6, TZ - 0.2], drift: DR, ease: 'out', beats: [{ at: 'never', tilt: 6, dur: 0.9 }] }];
  shot(35, (tag, lt, T0) => { look('bwoods', MO);
    if (tag === 'past') { bell(T0); SET.tunnel13.lid(1); const p = v3(L13.TXP + 1.4, dep(L13.TXP + 1.4, TZ), TZ - 0.2); SET.dig('mia', p, ryF(v3(-1, 0, 0)), T0, { face: 'brave' });
      SET.props13.lanternAt(0, v3(L13.TXP + 2.4, dep(L13.TXP + 2.4, TZ + 0.8), TZ + 0.8), { I: 8 }); lamp(v3(L13.TXP + 2.4, dep(L13.TXP + 2.4, TZ) + 1.2, TZ + 0.8), 9, 9); E.CUR.fill = 1.1; return; }
    if (tag === 'mouth') { const k0 = W(35, 'mia'); SET.tunnel13.lid(sm(k0 - 0.1, k0 + 0.7, T0)); bell(T0);
      SET.idle13('mia', G(MO.x + 0.6, TZ - 1.9), ryF(v3(0, 0, 1)), lt, { face: 'brave', stance: 0 }); SET.lantern13('mia', 'ArmR', { light: 8 }); SET.aim('mia', 'ArmL', 1.6, 0, -0.3);
      const k = clamp((T0 - k0 - 0.4) / 3.0);
      ['dan', ...KD.slice(0, 14)].forEach((id, j) => { const u = clamp(k * 1.6 - j * 0.09), a = G(MO.x + 6 + j * 0.3, TZ + (j % 2 ? 0.6 : -0.6)), b = v3(PO.x - 6, -3.5, TZ + (j % 2 ? 0.5 : -0.5));
        const p = a.clone().lerp(b, u); p.y = p.x > L13.TXP ? dep(p.x, p.z) : -3.45; const ch = S(id, p, ryF(v3(-1, 0, 0)), { t: lt + j * 0.2, walk: lt * 12 + j, dist: u * 14, amp: 1, run: true, calm: true, face: 'brave', nostance: true }); });
      E.CUR.fill = 1.0; return; }
    // the chamber
    SET.idle13('mia', v3(LP.x + 1.2, -3.6, TZ + 0.9), ryF(v3(-1, 0, -0.5)), lt, { face: 'brave', stance: 0 }); SET.lantern13('mia', 'ArmR', { light: 9 }); SET.aim('mia', 'ArmR', 1.2, 0, 0.1);
    SET.idle13('dan', v3(LP.x + 1.9, -3.6, TZ - 0.6), ryF(v3(-1, 0, 0.3)), lt, { face: 'brave', stance: 0 });
    KD.slice(0, 6).forEach((id, j) => SET.idle13(id, v3(LP.x + 2.8 + (j % 3) * 0.9, -3.6, TZ - 1.6 + Math.floor(j / 3) * 2.6), ryF(v3(-1, 0, 0)), lt + j, { face: 'awake', stance: j % 3 }));
    E.CUR.fill = 0.9; });
  // S54 line 36 (116.69-118.22) "We kicked out the last wooden post," low side-on: Daniel and Mia kick together, the post flies out
  // S55 (118.22-120.06) "and the whole tower dropped into the hole." wide from the west rim: the tower tilts and drops into the hole
  const TK = W(36, 'kicked') - 0.25;
  SUB[36] = [{ tag: 'kick', P: [LP.x - 2.6, -2.35, TZ + 1.3], L: [LP.x + 0.6, -2.75, TZ], drift: D0, ease: 'out', beats: [B.push('kicked', 0.88, 0.4)] },
    { at: 'and', tag: 'drop', P: [-20, 13, -128], L: [7, 2, -151], drift: DF, ease: 'out', beats: [B.push('dropped', 0.82, 0.9)] }];
  shot(36, (tag, lt, T0) => { bell(T0);
    if (tag === 'kick') { look('bwoods', LP); const k = clamp((T0 - TK) / 0.9);
      SET.kickPost('dan', v3(LP.x + 0.22, -3.6 + 0.75, TZ - 0.28), v3(-1, 0, 0), k, lt, { floor: -3.6 }); SET.kickPost('mia', v3(LP.x + 0.22, -3.6 + 0.85, TZ + 0.3), v3(-1, 0, 0), k, lt, { floor: -3.6 });
      SET.tunnel13.kick(sm(TK + 0.4, TK + 1.4, T0));
      KD.slice(0, 4).forEach((id, j) => SET.idle13(id, v3(LP.x + 3.0 + j * 0.8, -3.6, TZ + (j % 2 ? 1.6 : -1.7)), ryF(v3(-1, 0, 0)), lt + j, { face: 'gasp', stance: 0 }));
      lamp(v3(LP.x + 1.4, -1.2, TZ + 1.4), 9, 8); E.CUR.fill = 1.0; return; }
    look('bwoods', M.HoleFloor); E.CUR.fill = 1.0; });
  // S56 line 37 (120.06-122.32) "The bell cracked in half. It stopped ringing." CRASH-IN 7 on "bell" onto the bell landing on the hole floor;
  // THE SHAKE on "cracked" (the halves fall apart); then the halves lying still, a slow push in the dust
  // S57 (122.32-124.34) "And the whole town woke up." the grown-ups at the clearing's edge, blinking awake one after another; a track
  const BR = M.BellRest, BSAFE = safe(BR, 8.5, 1.8);
  SUB[37] = [{ tag: 'crack', P: BSAFE, L: [BR.x, BR.y + 1.3, BR.z], drift: D0, ease: 'out', shakeAt: 'cracked', beats: [B.crashIn('bell', 0.55, { lead: -0.08 }), B.push('stopped', 0.85, 0.9)] },
    { at: 'and', tag: 'wake', P: A(G(-2.5, -136.8, 2.3)), L: A(G(-0.5, -132.0, 2.0)), dis: 0.15, drift: D0, ease: 'out', beats: [{ at: 'whole', move: [4.6, 0, 0.6], dur: 1.6, ease: 'inOut' }] }];
  const wakeT = (j) => W(37, 'whole') + 0.1 + j * 0.13;
  shot(37, (tag, lt, T0) => { bell(T0);
    if (tag === 'crack') { look('bwoods', BR); E.CUR.fill = 1.2; return; }
    look('bwoods', G(0, -130)); const ids = AD.slice(0, 28);
    ids.forEach((id, j) => { const row = Math.floor(j / 7), col = j % 7, p = G(-4.2 + col * 1.5 + (row % 2) * 0.6, -128.6 - row * 1.7); const wt = wakeT(col + row * 0.5);
      SET.sleepwalk(id, p, ryF(v3(0, 0, -1)), lt + j * 0.3, { stop: 1, arms: 1 - sm(wt + 0.2, wt + 0.8, T0), face: bf('wide', [wt], { after: 'awake' }) }); });
    lamp(G(-0.5, -131, 2.4), 9, 10); E.CUR.fill = 1.1; });
  // S58 line 38 (124.34-126.40) "Hundreds of grown-ups holding shovels..." snap pull-out on "Hundreds" from a grown-up's face to the
  // crowd round the hole, every one holding a shovel
  // S59 (126.40-128.17) "staring at the guards holding their gold." over the grown-ups' shoulders and shovels: the guards at the cart
  // clutching their sacks; a slow push
  const RIM = []; for (let k = 0; k < 44; k++) { const th = -1.25 + (k % 22) / 21 * 2.5 + (k >= 22 ? 0.06 : 0), q = k >= 22 ? 1.28 : 1.12; const r = L13.Rh(th) * q; RIM.push({ p: G(Math.sin(th) * r, -150 + Math.cos(th) * r), th }); }
  const rimCrowd = (T0, lt, f) => RIM.forEach((o, k) => { const id = AD[k % 48]; SET.holdShovel(id, o.p, ryF(CART.clone().sub(o.p)), lt + k * 0.4, { face: f(k) }); });
  SUB[38] = [{ tag: 'hundreds', L: [0, 0, 0], trk: ['s0', [0, 2.0, 0], 1], a: 0, e: 4, head: 0.11, drift: D0, ease: 'out', beats: [B.pullOut('hundreds', 6.0, 26, { lead: -0.12, dur: 0.85 })] },
    { at: 'staring', tag: 'stare', P: A(G(-17.5, -158.5, 2.7)), L: A(G(CART.x - 0.5, CART.z + 2.3, 1.4)), drift: D0, ease: 'out', push: 0.25 }];
  shot(38, (tag, lt, T0) => { bell(T0); look('bwoods', M.HoleFloor); rimCrowd(T0, lt, k => T0 > W(38, 'staring') ? 'stare' : 'awake'); if (tag === 'stare') AD.slice(44, 48).forEach((id, j) => { const p = G(-15.0 + j * 1.5, -159.4 - j * 0.9); SET.holdShovel(id, p, ryF(CART.clone().sub(p)), lt + j, { face: 'stare' }); }); sackGuards(T0, lt, 'shock'); E.CUR.fill = 1.1;
    if (tag === 'hundreds') { const o = RIM[0]; E.CUR.sub.s.a = Math.atan2(CART.x - o.p.x, CART.z - o.p.z) * 180 / PI; } });
  // S60 line 39 (128.17-130.00) "The guards didn't stay long." wide past the cart: the guards drop the sacks and run for the trees, gold
  // spilling; kids cheering at the frame edge
  SUB[39] = [{ tag: 'flee', P: A(G(CART.x - 9, CART.z + 9, 3.2)), L: A(G(CART.x + 2, CART.z - 4, 1.2)), drift: DF, ease: 'out', beats: [B.whip('long', -10, { dur: 0.8 })] }];
  shot(39, (tag, lt, T0) => { bell(T0); look('bwoods', CART); const k = clamp((T0 - LS(39) + 0.2) / 2.0);
    [0, 1, 2, 3].forEach(j => { const a = G(CART.x - 2.2 + j * 1.6, CART.z + 2.4), b = G(CART.x - 1 + j * 2.5, CART.z - 14), id = 'g' + (4 + j % 4); const ch = SET.run13(id, a, b, clamp(k * 1.1 - j * 0.06), lt + j, { face: 'terror' }); ch.g.position.y = dep(ch.g.position.x, ch.g.position.z); });
    [0, 1, 2].forEach(j => { SET.props13.sackAt(j, G(CART.x - 2.0 + j * 1.7, CART.z + 2.9 - j * 0.3), 0.4); for (let n = 0; n < 4; n++) SET.props13.gold(j * 4 + n, G(CART.x - 1.6 + j * 1.7 + n * 0.12, CART.z + 3.3 + (n % 2) * 0.2, 0.05)); });
    ['k1', 'k2', 'k3', 'k4'].forEach((id, j) => SET.idle13(id, G(CART.x - 6.2 + j * 0.9, CART.z + 6.5 - j * 0.4), ryF(v3(1, 0, -1)), lt + j, { face: 'happy', act: 'cheer', live: true }));
    rimCrowd(T0, lt, () => 'happy'); E.CUR.fill = 1.1; });
  // S61 line 40 (130.00-132.68, bdawn) "The next morning, nobody in town had splinters." the street in the warm morning, a crane down; on
  // "nobody" a push onto a grown-up stretching both arms up, clean hands at a medium
  SUB[40] = [{ tag: 'morning', P: [-2.5, 6.5, 24], L: [1.5, 1.4, 6], drift: DF, ease: 'out', beats: [B.crane(0.15, -10, { dur: 0.9 }), { at: 'nobody', P: [-0.6, 2.2, 11.5], dur: 0.9, ease: 'inOut', lead: -0.1 }, B.whipTo('nobody', [1.4, 2.3, 7.5], { dur: 0.9, lead: -0.1 })] }];
  shot(40, (tag, lt, T0) => { look('bdawn', v3(0, 0, 8));
    [['s7', 2.6, 13], ['s8', -2.6, 10], ['k3', 0.4, 4], ['s9', -2.0, 2.5], ['s10', 3.0, 0], ['k4', -0.8, -3], ['s11', 1.6, -6], ['k5', -2.4, 15]].forEach(([id, x, z], j) => SET.idle13(id, v3(x, 0, z), PI + j * 0.6, lt + j, { face: 'happy', act: ['relief', 'cheer', 'wave', 'laugh'][j % 4], live: true }));
    S('s12', v3(1.4, 0, 7.5), PI + 0.3, { t: lt, calm: true, face: 'happy', nostance: true }); SET.aim('s12', 'ArmL', 2.9, 0, -0.25); SET.aim('s12', 'ArmR', 2.9, 0, 0.25);
    SET.idle13('dan', v3(2.6, 0, 8.2), PI + 0.6, lt, { face: 'happy' }); SET.idle13('mia', v3(3.6, 0, 7.6), PI + 0.9, lt, { face: 'happy' }); });
  // S62 line 41 (132.68-136.13, bday) "And Mia challenged me to one more staring contest." the kitchen with pancakes: the two-shot, a
  // lateral move; on "staring" a push onto Mia's steady, shining eyes
  SUB[41] = [{ tag: 'last', P: A(kp.clone().add(v3(-0.6, 1.1, 5.2))), L: A(kp.clone().add(v3(0, 0.7, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'staring', P: A(kp.clone().add(v3(0.15, 0.85, 0.8))), dur: 0.9, ease: 'inOut', lead: -0.1 }, B.whipTo('staring', A(MIAH), { dur: 0.9, lead: -0.1 })] }];
  shot(41, (tag, lt, T0) => { kitchen(T0, lt, 'stare', T0 > W(41, 'staring') ? 'stare_wet' : 'stare_smile', { pancakes: true }); });
  // S63 line 42 (136.13-137.77) "This time, she blinked first." Mia's close-up: her blink (136.90) and the tears come (cry_closed)
  // S64 (137.77-139.56) "Because she was crying." Daniel's smile in the two-shot, CRASH-IN 8 on "crying" onto Mia; hold to the end
  const TMB2 = W(42, 'blinked') + 0.01;
  SUB[42] = [{ tag: 'first', P: A(kp.clone().add(v3(0.1, 0.82, 0.7))), L: A(MIAH), drift: DR, ease: 'out', push: 0.1, dof: true },
    { at: 'because', tag: 'crying', P: A(kp.clone().add(v3(0.9, 0.95, 2.5))), L: A(MIAH.clone().add(v3(0.1, -0.05, 0))), drift: D0, ease: 'out', beats: [B.crashIn('crying', 0.42, { lead: -0.1 })], dof: true }];
  shot(42, (tag, lt, T0) => { kitchen(T0, lt, T0 > W(42, 'because') ? 'happy' : 'stare', bf('stare_wet', [TMB2], { after: 'cry_closed' }), { pancakes: true }); });

  // the faces in the shot functions are set explicitly per frame (SET.blinkFace on story time): no face timelines are needed
  console.warn('sl13 spots', JSON.stringify({ DAN: A(DANP), danRy: +DAN.ry.toFixed(2), MIAS: A(MIAS.p), SPL: A(SPL.p), splId, BSAFE }));
}
