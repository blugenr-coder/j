// s13 "Don't Blink" - ACT 3: engine lines 29-42 (S42-S64 of docs/shotlist.md): the bell rings the next night, the guards march,
// Mia stops and blinks twice (the signal), the chain of kids blinking back, fifty kids wide awake, the run, Mia's tunnel, the last
// post kicked out, the tower drops into the hole, THE BELL CRACKS (the one shake), the town wakes, the guards flee, the morning
// with no splinters, the last staring contest: Mia blinks first because she is crying.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [29, 42], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// The cut is docs/shotlist.md section 2 (S42-S64) as written in web/test/sl13.js (SUB[29..42]); the staging is that file's on the
// sets (web/story/m13/*) and the cast rigs (cast13.js), with the fixes noted per shot (HUNT: ...).
// Crash-ins here: 5 "twice" (31), 6 "fifty" (33), 7 "bell" (37), 8 "crying" (42). THE ONE SHAKE: "cracked" (37).
// Dissolves: none new here beyond S51 "past" (35, 0.18) and S57 "wake" (37, 0.15).
// Deterministic: every pose / prop / light / face is a pure function of the story time E.CUR.T.
export default function act3(E) {
  const { THREE, B, v3, PI, SET, S, CH, look, clamp } = E;
  const A0 = 29, A1 = 42;
  const M = SET.MAP, TM = E.TIMING.timing, L13 = SET.L13, dep = SET.depth13;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  // drift presets (shotlist 1): D0 near L, DF far L, DR dread creep
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DH = { v: 0.2, yaw: 0.4, pitch: 0.1, push: 0.04, mode: 'wander' };   // HUNT: a far look point: D0's push carried the lens 40 % of the way to L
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
  // the town's column: grown-ups and kids mixed, Daniel and Mia inside it
  const CROWD = []; for (let k = 0; k < 48; k++) { CROWD.push(AD[k]); CROWD.push(KD[k]); } CROWD.push(KD[48], KD[49]);
  const lineIds = (n, ins = {}) => { const out = CROWD.slice(0, n); for (const [id, j] of Object.entries(ins)) out.splice(j, 0, id); return out; };
  // the walk: the street north from z 30 (x 0), then the woods path (L13.pathX) to the ramp top and on down the ramp
  const wp = s => { const z = 30 - s, x = z > -45 ? 0 : L13.pathX(Math.max(z, -142)); return v3(x, dep(x, z), z); };
  const walkPath = s => { const p = wp(s), q = wp(s + 0.4); return { p, dir: q.sub(p).setY(0).normalize() }; };
  const line = (ids, s, T0, o = {}) => SET.sleepLine(ids, walkPath, s, T0, { lanes: 3, gap: 2.0, lane: 1.5, ...o });
  const posOf = (out, id) => (out.find(x => x.id === id) || {}).p;
  // part a column round a standing obstacle (Mia): walkers within R of P are pushed sideways (pure per frame)
  const part = (out, P, R = 1.7) => { for (const w of out) { const g = CH[w.id].g, d = g.position.clone().sub(P).setY(0), r = d.length(); if (r >= R || r < 1e-3) continue;
    const f = fwdOf(w.ry), side = rightOf(w.ry), s = Math.sign(d.dot(side) || 1), push = (R - r) * 1.1;
    g.position.addScaledVector(side, s * push); g.position.y = dep(g.position.x, g.position.z); g.rotation.y += -s * 0.35 * (1 - r / R) * Math.sign(d.dot(f) || 1); g.updateMatrixWorld(true); } };
  // keep a lens corridor clear: walkers ahead of P along dir (0..len) within w of the axis are moved out to the corridor edge
  const clearAhead = (out, P, dir, len = 5, w = 1.4) => { const r = v3(-dir.z, 0, dir.x); for (const o of out) { const g = CH[o.id].g, d = g.position.clone().sub(P).setY(0), al = d.dot(dir), la = d.dot(r);
    if (al < -0.6 || al > len || Math.abs(la) >= w) continue; g.position.addScaledVector(r, (la >= 0 ? w : -w) - la); g.position.y = dep(g.position.x, g.position.z); g.updateMatrixWorld(true); } };
  const guardAt = (id, s, lat, T0, o = {}) => { const q = walkPath(s), p = q.p.clone().addScaledVector(v3(-q.dir.z, 0, q.dir.x), lat); p.y = dep(p.x, p.z);
    return SET.guardWalk(id, p, ryF(q.dir), T0, { dist: s * (o.k ?? 1.8), light: o.light ?? 7, ...o }); };
  // the dig (the diggers on the terraces, as act 1 / 2)
  const SP = SET.digSpots13, nearSpot = (x, z) => SP.reduce((b, s) => (Math.hypot(s.p.x - x, s.p.z - z) < Math.hypot(b.p.x - x, b.p.z - z) ? s : b), SP[0]);
  const DAN = nearSpot(-4, -151), MIAS = nearSpot(-3.6, -148.7);
  const DIGGERS = SP.map((s, k) => s === DAN ? 'dan' : s === MIAS ? 'mia' : (k % 3 === 2 ? KD[k] : AD[k]));
  const digAll = (T0, o = {}) => SP.forEach((s, k) => { const id = DIGGERS[k]; if (o.skip && o.skip.includes(id)) return; if (o.only && !o.only(s, k)) return;
    SET.dig(id, s.p, s.ry, T0, { ph: (k * 0.37) % 1, ...(o.per && o.per[id] || {}) }); });
  // the collapse: the rig's k on story time (kick -> lean -> the fall on "dropped" -> the hit on "hole" -> the crack on "cracked")
  const KDROP = T0 => pw(T0, [[W(36, 'kicked') + 0.15, 0], [W(36, 'post') + 0.1, 0.12], [W(36, 'dropped') + 0.05, 0.5], [W(36, 'hole') + 0.05, 0.7], [W(37, 'cracked') - 0.04, 0.75], [W(37, 'cracked') + 0.2, 0.82], [W(37, 'and') + 0.2, 1.0]]);
  const bell = T0 => { const k = KDROP(T0); if (k <= 0) SET.bellRing(T0); else SET.towerDrop(k); };
  // a safe lens: dist from the target, h above, at the first bearing whose sight line stays clear of the ground
  const safe = (tg, dist, h, a0 = 2.4) => { for (let k = 0; k < 32; k++) { const a = a0 + k * PI / 8, hh = k < 16 ? h : h * 0.5, p = [tg.x + Math.sin(a) * dist, tg.y + hh, tg.z + Math.cos(a) * dist];
      let ok = true; for (let j = 0; j <= 10; j++) { const f = j / 10, x = p[0] + (tg.x - p[0]) * f * 0.8, z = p[2] + (tg.z - p[2]) * f * 0.8, y = p[1] + (tg.y + 1 - p[1]) * f * 0.8; if (dep(x, z) > y - 0.45) { ok = false; break; } }
      if (ok) return p; } return [tg.x, tg.y + h + 4, tg.z + 2]; };
  // the kitchen (by day): the staring contest at the table
  const KT = M.KitchenTable, kp = KT.p;
  const MIAH = v3(kp.x - 1.25, 2.05, kp.z);   // Mia's head (approx.; framing only)
  const kitchen = (T0, lt, fa, fb, o = {}) => { look('bday', kp); if (SET.kitchenPancakes) SET.kitchenPancakes.visible = !!o.pancakes; return SET.stareContest('dan', 'mia', KT, lt, { fa, fb }); };
  // the cart on the north rim, the guards with their sacks held open at the chest
  const CART = M.Cart, GS = [v3(CART.x - 2.2, 0, CART.z + 2.4), v3(CART.x + 0.6, 0, CART.z + 2.6), v3(CART.x + 3.0, 0, CART.z + 2.2)].map(p => G(p.x, p.z));
  const sackGuards = (T0, lt, face = 'greedy') => GS.forEach((p, j) => { const id = 'g' + (4 + j), ry = ryF(v3(0, 0, 1)); S(id, p, ry, { t: lt + j, calm: true, face, nostance: true });
    const f = fwdOf(ry), r = rightOf(ry), c = p.clone().addScaledVector(f, 0.62).add(v3(0, 1.5 * CH[id].sc / 0.45 * 0.45, 0));
    SET.reach2(id, 'ArmL', c.clone().addScaledVector(r, -0.35)); SET.reach2(id, 'ArmR', c.clone().addScaledVector(r, 0.35)); SET.sackChest13(id); lamp(p.clone().add(v3(0, 2.6, 1.2)), 6, 8); });

  const sub = {}, SH = {};

  // ================================================================================================ S42-S43 line 29
  // S42 (93.61-95.15) "The next night, the bell rang." the bell swinging in the tower, close
  // S43 (95.15-96.83) "The whole town walked into the woods." on a grown-up's stare in the street: snap pull-out on "town"
  const TWP = L13.TW;
  sub[29] = [{ tag: 'bell', P: [TWP.x + 1.1, 12.6, TWP.z + 10.0], L: [TWP.x, 14.9, TWP.z], drift: D0, ease: 'out', beats: [B.push('rang', 0.85, 0.6)] },
    { at: 'the#2', tag: 'town', L: [0, 0, 0], trk: ['s1', [0, 2.0, 0], 1], a: 185, e: 4, head: 0.11, drift: D0, ease: 'out', beats: [B.pullOut('town', 4.5, 22, { lead: -0.12, dur: 0.8 })] }];
  SH[29] = (tag, lt, T0) => { bell(T0);
    if (tag === 'bell') { look('bwoods', TWP); E.CUR.fill = 1.2; }
    else { look('bnight', v3(0, 0, -10)); line(lineIds(60, { dan: 9, mia: 4 }), 50 + 0.9 * (T0 - LS(29)), T0); lamp(v3(0.5, 3.2, -12), 6, 12); E.CUR.fill = 0.9; } };

  // ================================================================================================ S44 line 30
  // (96.83-99.40) "And the guards marched behind us, swinging their sacks." low behind the guards on the path, the sacks swinging; on
  // "swinging" the lens swings round beside them
  const S30 = T0 => 118 + 0.9 * (T0 - LS(30));
  sub[30] = [{ tag: 'march', L: [0, 0, 0], trk: ['g1', [0, 1.0, 0], 1], a: 12, e: 15, head: 0.05, hm: 0.5, drift: D0, ease: 'out', beats: [B.orbit('swinging', 24, { dur: 0.9, lead: -0.1 })] }];
  SH[30] = (tag, lt, T0) => { const s = S30(T0); look('bwoods', walkPath(s).p); bell(T0); line(lineIds(30, { dan: 6, mia: 2 }), s, T0);
    [['g1', -0.9], ['g2', 0.9], ['g3', -2.4], ['g6', 2.4]].forEach(([g, lat], j) => guardAt(g, s - 25.5 - (j > 1 ? 2.6 : 0), lat, T0 + j * 0.3, { swing: 0.45, light: j < 2 ? 7 : 0, face: 'greedy' })); E.CUR.fill = 1.0; };

  // ================================================================================================ S45-S47 line 31
  // S45 (99.40-100.79) "Then Mia stopped in the middle of the crowd" high: the column flowing round Mia, stopped dead
  // S46 (100.79-102.10) "and blinked twice." Mia's close-up: CRASH-IN 5 on "twice", both blinks inside it
  // S47 (102.10-104.16) "The signal. The kid next to me blinked back." Daniel with the kid beside him (k10) blinking back
  const S31 = T0 => 128 + 0.9 * (T0 - LS(31)), TMSTOP = W(31, 'stopped'), MB2 = [W(31, 'blinked') + 0.05, W(31, 'blinked') + 0.35];
  const miaStop = () => { const q = walkPath(S31(TMSTOP) - 6); return { p: q.p.clone(), dir: q.dir }; };
  const crowd31 = (T0, lt, o = {}) => { const s = S31(T0); look('bwoods', walkPath(s).p); bell(T0);
    const out = line(lineIds(42, { dan: 13 }), s, T0, { stop: o.stop, faces: o.faces });
    const ms = miaStop(), mp = T0 < TMSTOP ? walkPath(S31(T0) - 6).p : ms.p;
    SET.sleepwalk('mia', mp, ryF(ms.dir), lt, { stop: T0 > TMSTOP ? 1 : 0, face: o.mf ?? bf('wide', MB2), arms: T0 > TMSTOP + 1.0 ? 0.4 : 1 }); part(out, mp, 1.8); if (o.lens) clearAhead(out, mp, ms.dir, 6, 1.6); return out; };
  // the chain (S47 / S48): the kids froze when Mia stopped; the grown-ups sleepwalk on past them
  const KCH = [['k10', W(32, 'blinked') + 0.02], ['k12', W(32, 'another') + 0.02], ['k16', W(32, 'another', 1) + 0.02]];
  const chainFaces = (id) => { const c = KCH.find(x => x[0] === id); if (c) return bf('wide', [c[1]], { after: 'awake' }); if (/^k/.test(id)) return bf('wide', [105.5 + ((+id.slice(1)) % 13) * 0.07], { after: 'awake' }); return 'wide'; };
  const chainStage = (T0, lt) => { const s = S31(T0), ids = lineIds(42, { dan: 13 });
    look('bwoods', walkPath(s).p); bell(T0);
    const KF = ['k16', 'k10', 'dan', 'k12'], sF = S31(TMSTOP + 0.6);
    const out = SET.sleepLine(KF, walkPath, sF, T0, { lanes: 4, gap: 1.6, lane: 1.3, jit: 0.1, stop: () => 1, faces: chainFaces });
    out.push(...SET.sleepLine(ids.filter(id => /^k/.test(id) && !KF.includes(id)), walkPath, sF - 1.7, T0, { lanes: 4, gap: 1.6, lane: 1.3, stop: () => 1, faces: chainFaces }));
    const ad = SET.sleepLine(ids.filter(id => /^s/.test(id)), walkPath, s + 4, T0, { lanes: 2, gap: 2.4, lane: 7.0 });
    const dp = posOf(out, 'dan'), df = fwdOf(CH.dan.g.rotation.y); clearAhead(ad, dp.clone().addScaledVector(df, -1.0), df, 9, 3.2);
    const ms = miaStop(); SET.sleepwalk('mia', ms.p, ryF(ms.dir), lt, { stop: 1, face: 'wide', arms: 0.3 });
    // the chain kids turn to their neighbour once awake
    for (const [id, tb] of KCH) if (T0 > tb + 0.2 && CH[id]) CH[id].P.Head.quaternion.setFromEuler(new THREE.Euler(0, 0.45, 0));
    return out; };
  sub[31] = [{ tag: 'stop', L: [0, 0, 0], trk: ['mia', [0, 1.0, 0], 1], a: 150, e: 38, r: 9.0, drift: DF, ease: 'out', beats: [B.push('crowd', 0.8, 0.8)] },
    { at: 'and', tag: 'twice', L: [0, 0, 0], trk: ['mia', [0, 2.02, 0], 1], a: 172, e: 3, head: 0.1, hm: 0.5, drift: D0, ease: 'out', dof: true, beats: [B.crashIn('twice', 0.5, { lead: -0.32, dur: 0.4 })] },
    { at: 'the', tag: 'signal', L: [0, 0, 0], trk: ['dan', [-0.65, 1.75, 0], 1], a: 185, e: 4, head: 0.1, drift: D0, ease: 'out', beats: [B.push('signal', 0.85, 0.7)] }];
  const signal = (T0, lt) => { const out = chainStage(T0, lt); lamp(posOf(out, 'dan').clone().add(v3(0.3, 2.4, -1.4)), 8, 7); E.CUR.fill = 1.0; };
  SH[31] = (tag, lt, T0) => { if (tag === 'signal') return signal(T0, lt);
    crowd31(T0, lt, { lens: tag === 'twice' }); lamp(miaStop().p.clone().add(v3(0.4, 2.4, -1.6)), 8, 8); E.CUR.fill = 1.0; };

  // ================================================================================================ S48 line 32
  // (104.16-105.97) "And another. And another." from in front of Daniel's head along the column: the kids blink one after another
  sub[32] = [{ cont: true, tag: 'signal' },
    { at: 'and', tag: 'chain', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out', beats: [] }];
  SH[32] = (tag, lt, T0) => { const out = chainStage(T0, lt);
    if (tag === 'signal') { lamp(posOf(out, 'dan').clone().add(v3(0.3, 2.4, -1.4)), 8, 7); }
    else { const kb = headP('k12'), kc = headP('k16'), cam0 = kb.clone().add(v3(0, 0.1, 0)).addScaledVector(fwdOf(CH.k12.g.rotation.y), 2.6);
      // the lens is a pure function of the (stopped) heads: set on this frame's sub-shot before the engine's cam()
      E.CUR.sub.s.P = A(cam0); E.CUR.sub.s.L = A(kb); lamp(kb.clone().lerp(kc, 0.5).add(v3(0.3, 1.2, -1.4)), 8, 7);
      // the whip to kid C on the second "another" (the same constant beat every frame)
      if (!E.CUR.seg.beats.length) E.CUR.seg.beats.push({ T: W(32, 'and', 1) - 0.12, dur: 0.45, ease: 'inOut', lookTo: A(kc), P: A(kc.clone().add(v3(0, 0.1, 0)).addScaledVector(fwdOf(CH.k16.g.rotation.y), 2.4)) }); }
    E.CUR.fill = 1.0; };

  // ================================================================================================ S49 line 33
  // (105.97-108.04) "Fifty kids. Wide awake." CRASH-IN 6 on "Fifty" onto a kid's awake face, then a snap pull-out on "Wide"
  sub[33] = [{ tag: 'fifty', L: [0, 0, 0], trk: ['k14', [0, 1.6, 0], 1], a: 165, e: 6, head: 0.07, drift: D0, ease: 'out',
    beats: [B.crashIn('fifty', 0.5, { lead: -0.06 }), B.pullOut('wide', 6.5, 24, { lead: -0.1, dur: 0.75 })] }];
  SH[33] = (tag, lt, T0) => { const s = S31(T0); look('bwoods', walkPath(s).p); bell(T0);
    const kids = KD.slice(0, 50), sF = S31(TMSTOP + 0.6);
    const o1 = SET.sleepLine(['dan', ...kids.filter(k => k !== 'k14').slice(0, 24)], walkPath, sF, T0, { lanes: 4, gap: 1.5, lane: 1.2, stop: () => 1, faces: () => 'awake' });
    const o2 = SET.sleepLine(kids.slice(25), walkPath, sF - 12, T0, { lanes: 4, gap: 1.5, lane: 1.2, stop: () => 1, faces: () => 'awake' });
    const q = walkPath(sF - 1.2); SET.sleepwalk('k14', q.p.clone().addScaledVector(v3(-q.dir.z, 0, q.dir.x), 2.4), ryF(q.dir) + 0.4, lt, { stop: 1, face: 'awake', arms: 0 });
    const o3 = SET.sleepLine(AD.slice(0, 30), walkPath, s + 2, T0, { lanes: 2, gap: 2.2, lane: 5.2 });
    // HUNT: the lens corridor from k14 back toward the lens (k14 stands still: the corridor is constant)
    { const k14 = CH.k14.g.position.clone(), cv = v3(0.30, 0, -0.95).normalize(); clearAhead([...o1, ...o2, ...o3].filter(o => o.id !== 'k14'), k14.clone().addScaledVector(cv, 0.6), cv, 10, 1.5); part(o3, G(-1.0, -102.6), 2.8); }
    const ms = miaStop(); SET.sleepwalk('mia', ms.p, ryF(ms.dir), lt, { stop: 1, face: 'awake', arms: 0 });
    lamp(q.p.clone().add(v3(1.5, 2.4, -1.5)), 8, 8); E.CUR.fill = 1.1; };

  // ================================================================================================ S50 line 34
  // (108.04-110.65) "We ran for the bell tower, the guards yelling after us." running with Mia and Daniel at the front; on "guards" a
  // whip back to the guards pointing and yelling
  const RA = G(1.5, -127), RB = G(27, -141), RK = T0 => clamp((T0 - LS(34) + 0.4) / 4.2);
  const RP = f => RA.clone().lerp(RB, f), RD = RB.clone().sub(RA).setY(0).normalize(), RR = v3(-RD.z, 0, RD.x);
  const RCAM = RP(0.85).addScaledVector(RR, 3.4); RCAM.y = dep(RCAM.x, RCAM.z) + 2.2;
  sub[34] = [{ tag: 'run', L: [0, 0, 0], trk: ['mia', [0, 1.5, 0], 1], a: 160, e: 10, head: 0.06, hm: 0.5, drift: D0, ease: 'out',
    beats: [B.push('ran', 0.85, 0.8)] },
    { at: 'the#1', tag: 'yell', L: [0, 0, 0], trk: ['g1', [0.6, 1.9, 0], 1], a: 160, e: 5, head: 0.075, drift: D0, ease: 'out', beats: [B.push('yelling', 0.85, 0.6)] }];
  SH[34] = (tag, lt, T0) => { look('bwoods', RA.clone().lerp(RB, 0.4)); bell(T0); digAll(T0, { only: s => s.q < 0.5 });
    const k = RK(T0), dir = RB.clone().sub(RA).setY(0).normalize(), r = v3(-dir.z, 0, dir.x);
    const runner = (id, f, l, ph) => { const a = RA.clone().addScaledVector(dir, -f).addScaledVector(r, l), b = RB.clone().addScaledVector(dir, -f).addScaledVector(r, l);
      const ch = SET.run13(id, a, b, k, lt + ph); ch.g.position.y = dep(ch.g.position.x, ch.g.position.z); ch.g.updateMatrixWorld(true); };
    runner('mia', 0, 0, 0); runner('dan', 1.3, -1.2, 0.3);
    lamp(headP('mia').add(v3(0, 1.2, 0)).addScaledVector(dir, 1.2), 8, 9);
    KD.slice(0, 22).forEach((id, j) => runner(id, 2.4 + Math.floor(j / 4) * 1.5, (j % 4 - 1.5) * 1.2, j * 0.13));
    [['g1', -2.5, -123.5], ['g2', -0.6, -122.2], ['g3', -4.4, -122.8]].forEach(([g, x, z], j) => { const p = G(x, z); S(g, p, ryF(RB.clone().sub(p)), { t: lt + j, calm: true, face: 'yell', act: [[0.2 + j * 0.2, 'point']], nostance: true }); SET.lantern13(g, 'ArmL', { light: j ? 0 : 8 }); });
    E.CUR.fill = 1.1; };

  // ================================================================================================ S51-S53 line 35
  // S51 (110.65-112.73) "For years, while we all dug for gold," the past (dissolve): Mia alone digging the tunnel, a lantern beside her
  // S52 (112.73-114.90) "Mia dug her own tunnel. Right under the tower." the mouth: the lid swings open, the kids pour down
  // S53 (114.90-116.69) "The one place guards never look." the chamber under the tower: the last post
  const MO = M.TunnelMouth, PO = M.TunnelPortal, LP = M.LastPost, TZ = L13.TZ;
  sub[35] = [{ tag: 'past', P: [L13.TXP - 1.3, -1.75, TZ + 0.65], L: [L13.TXP + 1.4, -2.1, TZ - 0.2], dis: 0.18, drift: DR, ease: 'inOut', push: 0.15 },
    { at: 'mia', tag: 'mouth', P: [MO.x + 2.4, 3.9, TZ + 7.0], L: [MO.x - 2.6, -0.8, TZ + 0.4], drift: DH, ease: 'out',
      beats: [B.push('right', 0.93, 1.0, { lead: -0.2 })] },
    { at: 'the#1', tag: 'chamber', P: [LP.x - 3.3, -2.15, TZ + 0.9], L: [LP.x + 1.3, -1.75, TZ + 0.0], drift: DR, ease: 'out', beats: [{ at: 'never', tilt: 6, dur: 0.9 }] }];
  SH[35] = (tag, lt, T0) => { look('bwoods', MO);
    if (tag === 'past') { bell(T0); SET.tunnel13.lid(1); const p = v3(L13.TXP + 1.4, dep(L13.TXP + 1.4, TZ), TZ - 0.2); SET.dig('mia', p, ryF(v3(-1, 0, 0)), T0, { face: 'brave' });
      SET.props13.lanternAt(0, v3(L13.TXP + 2.4, dep(L13.TXP + 2.4, TZ + 0.8), TZ + 0.8), { I: 8 }); lamp(v3(L13.TXP + 2.4, dep(L13.TXP + 2.4, TZ) + 1.2, TZ + 0.8), 9, 9); E.CUR.fill = 1.1; return; }
    if (tag === 'mouth') { const k0 = W(35, 'mia'); SET.tunnel13.lid(sm(k0 - 0.1, k0 + 0.7, T0)); bell(T0);
      { const mp = G(MO.x - 1.2, TZ + 2.0); SET.idle13('mia', mp, ryF(v3(MO.x + 3.2, 0, TZ + 5.2).sub(mp).setY(0)) - 0.5, lt, { face: 'brave', stance: 0 }); SET.aim('mia', 'ArmR', 1.5, 0, 0.15); SET.aim('mia', 'ArmL', 1.3, 0, -0.5); SET.lantern13('mia', 'ArmR', { light: 9 }); }
      const k = clamp((T0 - k0 - 0.4) / 3.0);
      ['dan', ...KD.slice(0, 14)].forEach((id, j) => { const u = clamp(k * 1.6 - j * 0.09), a = G(MO.x + 6 + j * 0.3, TZ + (j % 2 ? 0.6 : -0.6)), b = v3(PO.x - 6, -3.5, TZ + (j % 2 ? 0.5 : -0.5));
        const p = a.clone().lerp(b, u); p.y = p.x > L13.TXP ? dep(p.x, p.z) : -3.45; S(id, p, ryF(v3(-1, 0, 0)), { t: lt + j * 0.2, walk: lt * 12 + j, dist: u * 14, amp: 1, run: true, calm: true, face: 'brave', nostance: true }); });
      E.CUR.fill = 1.0; return; }
    // the chamber
    SET.idle13('mia', v3(LP.x + 1.3, -3.6, TZ + 0.95), ryF(v3(-1, 0, 0)), lt, { face: 'brave', stance: 0 }); SET.aim('mia', 'ArmR', 2.2, 0, 0.3); SET.lantern13('mia', 'ArmR', { light: 9 });
    CH.mia.P.Head.rotateX(0.25);
    SET.idle13('dan', v3(LP.x + 1.5, -3.6, TZ - 0.95), ryF(v3(-1, 0, 0.15)), lt, { face: 'brave', stance: 0 }); CH.dan.P.Head.rotateX(0.3);
    KD.slice(0, 6).forEach((id, j) => SET.idle13(id, v3(LP.x + 2.8 + (j % 3) * 0.9, -3.6, TZ - 1.6 + Math.floor(j / 3) * 2.6), ryF(v3(-1, 0, 0)), lt + j, { face: 'awake', stance: j % 3 }));
    E.CUR.fill = 0.9; };

  // ================================================================================================ S54-S55 line 36
  // S54 (116.69-118.15) "We kicked out the last wooden post," low side-on: Daniel and Mia kick together, the post flies out
  // S55 (118.15-120.06) "and the whole tower dropped into the hole." wide from the west rim: the tower tilts and drops into the hole
  const TK = W(36, 'kicked') - 0.25;
  sub[36] = [{ tag: 'kick', P: [LP.x - 2.9, -2.45, TZ - 1.4], L: [LP.x + 0.6, -2.75, TZ + 0.1], drift: D0, ease: 'out', beats: [B.push('kicked', 0.88, 0.4)] },
    { at: 'and', tag: 'drop', P: [-20, 13, -128], L: [7, 2, -151], drift: DF, ease: 'out', beats: [B.push('dropped', 0.82, 0.9)] }];
  SH[36] = (tag, lt, T0) => { bell(T0);
    if (tag === 'kick') { look('bwoods', LP); const k = clamp((T0 - TK) / 0.9);
      SET.kickPost('dan', v3(LP.x + 0.2, -3.6 + 0.75, TZ - 0.16), v3(-1, 0, 0.5), k, lt, { floor: -3.6 }); SET.kickPost('mia', v3(LP.x + 0.2, -3.6 + 0.85, TZ + 0.17), v3(-1, 0, -0.32), k, lt, { floor: -3.6 }); SET.aim('mia', 'ArmR', -0.25, 0, 0.04); SET.aim('dan', 'ArmL', 0.45, 0, -0.04);   // HUNT: a V (they stood 0.58 apart: her arm crossed his body)
      SET.tunnel13.kick(sm(TK + 0.4, TK + 1.4, T0));
      KD.slice(0, 4).forEach((id, j) => SET.idle13(id, v3(LP.x + 3.0 + j * 0.8, -3.6, TZ + (j % 2 ? 1.6 : -1.7)), ryF(v3(-1, 0, 0)), lt + j, { face: 'gasp', stance: 0 }));
      lamp(v3(LP.x + 1.4, -1.2, TZ + 1.4), 9, 8); E.CUR.fill = 1.0; return; }
    look('bwoods', M.HoleFloor); E.CUR.fill = 1.0; };

  // ================================================================================================ S56-S57 line 37
  // S56 (120.06-122.25) "The bell cracked in half. It stopped ringing." CRASH-IN 7 on "bell"; THE SHAKE on "cracked"
  // S57 (122.25-124.34) "And the whole town woke up." the grown-ups at the clearing's edge blinking awake one after another
  const BR = M.BellRest;
  // HUNT: from above the south rim looking down into the wreck: the two halves and the clapper read; every side lens near the
  // bell was inside the fallen tower's beams (a log across the lens) or below the hole's surface
  sub[37] = [{ tag: 'crack', P: [BR.x, BR.y + 10.1, BR.z + 6.5], L: [BR.x, BR.y + 0.9, BR.z], drift: D0, ease: 'out', shakeAt: 'cracked', beats: [B.crashIn('bell', 0.62, { lead: -0.08 }), B.push('stopped', 0.97, 0.9)] },
    { at: 'and', tag: 'wake', P: A(G(-2.5, -136.8, 2.3)), L: A(G(-0.5, -132.0, 2.0)), dis: 0.15, drift: D0, ease: 'out', beats: [{ at: 'whole', move: [4.6, 0, 0.6], dur: 1.6, ease: 'inOut' }] }];
  const wakeT = j => W(37, 'whole') + 0.1 + j * 0.13;
  SH[37] = (tag, lt, T0) => { bell(T0);
    if (tag === 'crack') { look('bwoods', BR); E.CUR.fill = 1.2; return; }
    look('bwoods', G(0, -130));
    AD.slice(0, 28).forEach((id, j) => { const row = Math.floor(j / 7), col = j % 7, p = G(-4.2 + col * 1.5 + (row % 2) * 0.6, -128.6 - row * 1.7), wt = wakeT(col + row * 0.5);
      SET.sleepwalk(id, p, ryF(v3(0, 0, -1)), lt + j * 0.3, { stop: 1, arms: 1 - sm(wt + 0.2, wt + 0.8, T0), face: bf('wide', [wt], { after: 'awake' }) }); });
    lamp(G(-0.5, -131, 2.4), 9, 10); E.CUR.fill = 1.1; };

  // ================================================================================================ S58-S59 line 38
  // S58 (124.34-126.33) "Hundreds of grown-ups holding shovels..." snap pull-out on "Hundreds" to the crowd round the hole
  // S59 (126.33-128.17) "staring at the guards holding their gold." over the grown-ups' shoulders: the guards at the cart, clutching sacks
  const RIM = []; for (let k = 0; k < 44; k++) { const th = -1.25 + (k % 22) / 21 * 2.5 + (k >= 22 ? 0.06 : 0), q = k >= 22 ? 1.28 : 1.12; const r = L13.Rh(th) * q; RIM.push({ p: G(Math.sin(th) * r, -150 + Math.cos(th) * r), th }); }
  const rimCrowd = (T0, lt, f) => RIM.forEach((o, k) => { const id = AD[k % 48]; SET.holdShovel(id, o.p, ryF(CART.clone().sub(o.p)), lt + k * 0.4, { face: f(k) }); });
  const R0H = RIM[0].p.clone().add(v3(0, 1.95, 0)), R0F = fwdOf(ryF(CART.clone().sub(RIM[0].p).setY(0)));
  sub[38] = [{ tag: 'hundreds', P: A(R0H.clone().addScaledVector(R0F, 2.3).add(v3(0, 0.1, 0))), L: A(R0H), drift: D0, ease: 'out',
    beats: [{ at: 'hundreds', P: [2.2, 12.5, -175.0], dur: 0.9, ease: 'inOut', lead: -0.12 }, B.whipTo('hundreds', [0, -1.5, -144.0], { dur: 0.9, lead: -0.12 })] },
    { at: 'staring', tag: 'stare', P: [CART.x + 1.3, 3.1, CART.z + 9.3], L: [CART.x + 0.4, 1.9, CART.z + 2.4], drift: DH, ease: 'out', push: 0.15 }];
  SH[38] = (tag, lt, T0) => { bell(T0); look('bwoods', M.HoleFloor); rimCrowd(T0, lt, () => T0 > W(38, 'staring') ? 'stare' : 'awake');
    if (tag === 'stare') AD.slice(44, 46).forEach((id, j) => { const p = G(CART.x + [-0.4, 3.2][j], CART.z + 6.3 + j * 0.3); SET.holdShovel(id, p, ryF(CART.clone().sub(p).setY(0)), lt + j, { face: 'stare', side: j ? 1 : -1 }); });
    sackGuards(T0, lt, 'shock'); E.CUR.fill = 1.1;
    };

  // ================================================================================================ S60 line 39
  // (128.17-130.00) "The guards didn't stay long." wide past the cart: the guards drop the sacks and run for the trees, gold spilling
  // HUNT: from the hole's north slope (south-west of the cart): the dropped sacks in front, the guards running off north; the old
  // lens east of the cart had a planted dig-site shovel filling the frame
  sub[39] = [{ tag: 'flee', P: A(G(CART.x - 3.0, CART.z + 8.0, 4.6)), L: A(G(CART.x + 1.0, CART.z - 5.0, 0.8)), drift: DF, ease: 'out', beats: [B.whip('long', -10, { dur: 0.8 })] }];
  SH[39] = (tag, lt, T0) => { bell(T0); look('bwoods', CART); const k = clamp((T0 - LS(39) + 0.2) / 2.0);
    [0, 1, 2, 3].forEach(j => { const a = G(CART.x - 2.2 + j * 1.6, CART.z + 2.4), b = G(CART.x - 1 + j * 2.5, CART.z - 14), id = 'g' + (4 + j % 4); const ch = SET.run13(id, a, b, clamp(k * 1.1 - j * 0.06), lt + j, { face: 'terror' }); ch.g.position.y = dep(ch.g.position.x, ch.g.position.z); });
    [0, 1, 2].forEach(j => { SET.props13.sackAt(j, G(CART.x - 2.0 + j * 1.7, CART.z + 2.9 - j * 0.3), 0.4); for (let n = 0; n < 4; n++) SET.props13.gold(j * 4 + n, G(CART.x - 1.6 + j * 1.7 + n * 0.12, CART.z + 3.3 + (n % 2) * 0.2, 0.05)); });
    ['k1', 'k2', 'k3', 'k4'].forEach((id, j) => SET.idle13(id, G(CART.x - 5.5 + j * 0.9, CART.z + 1.5 - j * 0.6), ryF(v3(1, 0, -0.6)), lt + j, { face: 'happy', act: 'cheer', live: true }));
    rimCrowd(T0, lt, () => 'happy'); E.CUR.fill = 1.1; };

  // ================================================================================================ S61 line 40
  // (130.00-132.68, bdawn) "The next morning, nobody in town had splinters." the street in the warm morning, a crane down; on "nobody"
  // a push onto a grown-up stretching both arms up, clean hands at a medium
  // VERIFY: the opening P moved from [-2.5, 6.5, 24] to [-1.0, 7.0, 15.0]: the push to [-0.6, 2.2, 11.5] flew through the paper-lantern
  // string at z ~17 (a lantern 0.47 m from the lens at 131.3 s); from x -1 / z 15 the path runs between the strings (z ~17.2 and ~6.8)
  sub[40] = [{ tag: 'morning', P: [-1.0, 7.0, 15.0], L: [1.5, 1.4, 6], drift: DF, ease: 'out', beats: [B.crane(0.15, -10, { dur: 0.9 }), { at: 'nobody', P: [-0.6, 2.2, 11.5], dur: 0.9, ease: 'inOut', lead: -0.1 }, B.whipTo('nobody', [1.4, 2.3, 7.5], { dur: 0.9, lead: -0.1 })] }];
  SH[40] = (tag, lt) => { look('bdawn', v3(0, 0, 8));
    [['s7', 2.6, 13], ['s8', -2.6, 10], ['k3', 0.4, 4], ['s9', -2.0, 2.5], ['s10', 3.0, 0], ['k4', -0.8, -3], ['s11', 1.6, -6], ['k5', -2.4, 15]].forEach(([id, x, z], j) => SET.idle13(id, v3(x, 0, z), PI + j * 0.6, lt + j, { face: 'happy', act: ['relief', 'cheer', 'wave', 'laugh'][j % 4], live: true }));
    S('s12', v3(1.4, 0, 7.5), PI + 0.3, { t: lt, calm: true, face: 'happy', nostance: true }); SET.aim('s12', 'ArmL', 2.9, 0, -0.25); SET.aim('s12', 'ArmR', 2.9, 0, 0.25);
    SET.idle13('dan', v3(2.6, 0, 8.2), PI + 0.6, lt, { face: 'happy' }); SET.idle13('mia', v3(3.6, 0, 7.6), PI + 0.9, lt, { face: 'happy' }); };

  // ================================================================================================ S62 line 41
  // (132.68-136.10, bday) "And Mia challenged me to one more staring contest." the kitchen with pancakes: the two-shot; on "staring" a
  // push onto Mia's steady, shining eyes
  sub[41] = [{ tag: 'last', P: A(kp.clone().add(v3(-0.6, 1.1, 5.2))), L: A(kp.clone().add(v3(0, 0.7, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'staring', P: A(kp.clone().add(v3(0.15, 0.85, 0.8))), dur: 0.9, ease: 'inOut', lead: -0.1 }, B.whipTo('staring', A(MIAH), { dur: 0.9, lead: -0.1 })] }];
  SH[41] = (tag, lt, T0) => { kitchen(T0, lt, 'stare', T0 > W(41, 'staring') ? 'stare_wet' : 'stare_smile', { pancakes: true }); };

  // ================================================================================================ S63-S64 line 42
  // S63 (136.10-137.70) "This time, she blinked first." Mia's close-up: her blink, then the tears (cry_closed)
  // S64 (137.70-139.56) "Because she was crying." CRASH-IN 8 on "crying" onto Mia; hold to the end
  const TMB2 = W(42, 'blinked') + 0.01;
  sub[42] = [{ tag: 'first', P: A(kp.clone().add(v3(0.1, 0.82, 0.7))), L: A(MIAH), drift: DR, ease: 'out', push: 0.1, dof: true },
    { at: 'because', tag: 'crying', P: A(MIAH.clone().add(v3(2.0, -0.2, 1.25))), L: A(MIAH.clone().add(v3(0.1, -0.05, 0))), drift: D0, ease: 'out', beats: [B.crashIn('crying', 0.42, { lead: -0.1 })], dof: true }];
  SH[42] = (tag, lt, T0) => { kitchen(T0, lt, T0 > W(42, 'because') ? 'happy' : 'stare', bf('stare_wet', [TMB2], { after: 'cry_closed' }), { pancakes: true }); };

  const shots = {};
  for (let i = A0; i <= A1; i++) shots[i] = (u, lt) => { E.CUR.fill = 0.7; E.warm.intensity = 0; SH[i](E.CUR.tag, lt, E.CUR.T, u); };
  return { lines: [A0, A1], shots, sub };
}
