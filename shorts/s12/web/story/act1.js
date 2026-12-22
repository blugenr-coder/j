// s12 "The Fog Below" - ACT 1: engine lines 0-15 (S01-S26 of docs/shotlist.md): the tree town, the fog that chants names, the
// rule, the town by day, the bridge that breaks, Mom's fall + the yellow bracelet, the three of them, Dad always saving Daniel,
// the storm, THE TREE HOUSE FALLS (the one shake), Dad carrying Mia + pulling Daniel, the hang (three nights, shaking arms, his
// eyes closing), "the fog was louder than ever".
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 15], shots: { i: fn }, sub: { i: [sub-shots] } })
// Camera: docs/shotlist.md (the sub-shot lists are web/test/sl12.js SUB[0..15], re-checked here shot by shot on 540x960 stills
// at 0.15 / 0.5 / 0.85 and 360x640 clips of every move); staging on kit12.js / m12/* / cast12.js (docs/STAGING.md poses).
// The r8 grammar: fov 85, drift on every shot, eased snaps ~every 2 s, crash-ins on "never" (S04) and "mom" (S11), the hook
// S01 unbroken to "And" (6.2 s, Daniel in frame 1), dissolves into S02 / S08 / S26, THE ONE SHAKE on "fell" (S19).
// DIFFERS FROM docs/shotlist.md (each checked on stills, act1 scratch: /tmp/claude-0/s/949951425115/scratchpad/s12t/act1/):
//   S01 "ground" whips to the fog sea SW (the old target was a blank fog frame); S05 looks out over the homeT5 bridge planks to
//   the fog sea (straight down the trunk showed its fog-faded bottom as a rounded tip); S08 is now TWO shots: the shop (vendor
//   x3 + Daniel, 0.55 s) and a hard cut on "birthday" to the party deck (the whip left the party 55 u away, tiny); S09 lens
//   from the SW, high (the collapse reads); S10 "A lot." = the second breakable branch SET.crackBranch2 snapping (snap just
//   after "lot"); S11 over Daniel's shoulder onto Mom's face, CRASH-IN moved from "mom" to "snapped" (on "mom" she is already
//   gone and the lens crashed into Daniel's lunge arm) + crane down on "mom"; S12 from under the stub up at Mom's face (her
//   back was to every lens above); S13 Mom falls on her back (tilt +1.25), face + bracelet up; S14 wider, all three + the
//   empty place stay in frame; S15 lens to the side so Dad reads; S19 house rig timed so its break (rig 1.5) lands just after
//   "fell"; S20 elevated profile (Mia on Dad's back reads); S21 framed for Dad + Mia AND Daniel above, brighter; S23 profile
//   along the branch side (from below it was dark and unreadable); S24 toward the tip; S25 off Daniel's arm; S26 over the
//   hang side down onto Daniel's dangling legs over the fog (the old lens pushed through him into an empty frame).
export default function act1(E) {
  const { B, v3, PI, SET, S, CH, look, clamp, lerp } = E;
  const A0 = 0, A1 = 15;
  E.CAM.cutOffset = 0.03;                                  // docs/shotlist.md 1: cuts land 1 frame after the first word (r8 reference)
  const M = SET.MAP, TM = E.TIMING.timing;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; console.warn(`act1: no word ${w} in line ${i}`); return TM[i].start; };
  const LS = i => TM[i].start;
  // drift presets (sl_r8): bounded wander; D0 near L, DF far L, DR dread creep
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const faceTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z) + PI;      // ry that makes a character at p look at q
  // frames (docs/shotlist.md "Coordinates")
  const sb = SET.storm, sd = sb.dir, sside = v3(-sd.z, 0, sd.x);
  const st = (a, b, h, u = 0.5) => sb.at(u).addScaledVector(sside, a).addScaledVector(sd, b).add(v3(0, h, 0));
  const cb = SET.crackBranch, cside = v3(-cb.dir.z, 0, cb.dir.x);
  const cbp = (u, a, h) => cb.at(u).addScaledVector(cside, a).add(v3(0, h, 0));
  const wb = SET.walkBranch, wside = v3(-wb.dir.z, 0, wb.dir.x);
  const wbp = (u, a, h) => wb.at(u).addScaledVector(wside, a).add(v3(0, h, 0));
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const rainStorm = (cp, k = 1) => { SET.wind(k, { still: ['homeStorm'] }); SET.rain({ c: cp.clone().setY(Math.max(cp.y - 8, 30)), r: 18, h: 26, n: 2000, k, wind: [0.25, 0.08] }); };

  const SUB = {}, SH = {}, shots = {};
  const shot = (i, fn) => { SH[i] = fn; shots[i] = (u, lt) => { E.CUR.fill = 0.7; SH[i](E.CUR.tag, lt, E.CUR.T, u); }; };

  // ------------------------------------------------------------------------------------------------ S01 HOOK + S02 (lines 0-1)
  // Daniel on the porch in frame 1, pull-out to the town on "trees", whip down to the fog sea on "ground"; S02 dissolves in
  // on "And": grazing over the fog top at night
  const porch = M.HomePorch;
  SUB[0] = [{ tag: 'hook', P: A(porch.clone().add(v3(0.9, 1.7, 3.3))), L: A(porch.clone().add(v3(0, 1.75, 0))), drift: D0, ease: 'out',
    beats: [B.pullOut('trees', 7.5, 14, { dur: 0.85, lead: -0.15 }), B.whipTo('ground', [-34, 30, 78], { dur: 0.8, lead: -0.2 })] }];
  SUB[1] = [{ cont: true, tag: 'hook', beats: [B.push('fog', 0.75, 0.9, { ease: 'out' })] },
    { at: 'and', tag: 'fogsea', P: [16, 36.5, 46], P1: [8, 35.2, 36], L: [-12, 31, 6], dis: 0.15, drift: DF, ease: 'inOut' }];
  const hookStage = (lt, T0) => { S('dan', porch, PI + 0.15, { t: lt, face: T0 > W(0, 'nobody') ? 'worried' : 'normal', act: T0 > W(0, 'ever') ? [[W(0, 'ever') - LS(0), 'look']] : undefined });
    S('dad', v3(3.2, 62, 15.2), PI - 0.25, { t: lt + 3, face: 'normal' }); S('mia', v3(-2.8, 62, 15.6), PI + 0.35, { t: lt + 5, face: 'happy' });
    S('x1', v3(7.0, 62, 18.2), PI + 0.6, { t: lt + 2, face: 'happy' }); warm(porch, 3, v3(1.2, 2.2, 3)); };
  shot(0, (tag, lt, T0) => { look('tnight', porch); hookStage(lt, T0); });
  shot(1, (tag, lt, T0) => { look('tnight', tag === 'hook' ? porch : v3(-6, 31, 20)); hookStage(lt + LS(1) - LS(0), T0); E.CUR.fill = 0.6; });

  // ------------------------------------------------------------------------------------------------ S03 (line 2) "Daniel... Daniel..."
  const rail = v3(-0.8, 62, 18.7);   // hunt: was (0.4, 62, 19.0): a bridge hand-rope ran through his legs (S03/S04)
  SUB[2] = [{ tag: 'rail', P: A(rail.clone().add(v3(1.1, 0.9, 2.6))), L: A(rail.clone().add(v3(0, 1.75, 0))), drift: DR, ease: 'inOut', push: 0.12 }];
  shot(2, (tag, lt) => { look('tnight', rail); S('dan', rail, PI, { t: lt, face: 'worried_open', headX: 0.45, act: [[0.2, 'look']] }); warm(rail, 3.2, v3(1, 1.4, 2.6)); });

  // ------------------------------------------------------------------------------------------------ S04 + S05 (line 3)
  // "The rule: never fall." CRASH-IN 1 on "never", snap pull-out on "fall"; "If you fall, you never come back." down the trunk
  SUB[3] = [{ tag: 'rule', P: A(rail.clone().add(v3(-1.6, 1.5, 3.4))), L: A(rail.clone().add(v3(0, 1.7, 0))), drift: D0, ease: 'out',
      beats: [B.crashIn('never', 0.42, { lead: -0.12, dur: 0.3 }), B.pullOut('fall', 1.9, 0, { dur: 0.45, lead: 0.2 })] },
    { at: 'if', tag: 'down', P: [4.5, 63.5, 22.5], L: [22, 31, 58], drift: DF, ease: 'in', beats: [B.crane('never', -14, { dur: 0.8 }), B.push('back', 0.78, 0.7)] }];
  shot(3, (tag, lt) => { look('tnight', rail); S('dan', rail, PI, { t: lt, face: 'sad' }); warm(rail, 3.2, v3(-1, 1.4, 2.6)); if (tag === 'down') E.CUR.fill = 0.6; });

  // ------------------------------------------------------------------------------------------------ S06-S08 (line 4, tday)
  const lad = SET.ladderStorm, lp = lad.at(0.5), SHOPC = M.Shop.clone().add(v3(2.6, 1.4, 2.4));
  SUB[4] = [{ tag: 'climb', P: A(lp.clone().add(v3(4.6, -0.6, 3.6))), L: A(lp.clone().add(v3(0, 0.6, 0.4))), drift: D0, ease: 'out', beats: [B.crane('climbing', 12, { dur: 0.8 })] },
    { at: 'school', tag: 'school', P: [17, 74, 21], L: [33, 69.5, 4], drift: DF, ease: 'out', beats: [B.push(0, 0.85, 0.8)] },
    { at: 'groceries', tag: 'shop', P: A(M.Shop.clone().add(v3(0.4, 3.0, 8.4))), L: A(SHOPC), dis: 0.12, drift: D0, ease: 'out', beats: [B.push(0, 0.82, 0.55)] },
    { at: 'birthday', tag: 'party', P: A(M.Party.clone().add(v3(1.2, 2.6, 11.5))), L: A(M.Party.clone().add(v3(-0.8, 1.4, 4))), drift: D0, ease: 'out', beats: [B.orbit(0, 10, { dur: 0.9 }), B.push(0.1, 0.85, 0.8)] }];
  shot(4, (tag, lt, T0) => {
    if (tag === 'climb') { look('tday', lp); SET.climbOn('dan', lad, 0.45 - 0.12 * clamp(lt / 1.8), lt, { face: 'happy' }); SET.climbOn('mia', lad, 0.82 - 0.1 * clamp(lt / 1.8), lt + 0.5, { face: 'happy' }); warm(lp, 1.5); }
    else if (tag === 'school') { look('tday', M.School); S('x1', M.School.clone().add(v3(-3, 0, -2)), PI * 0.5, { t: lt, act: [[0, 'wave']], face: 'happy' });
      const br = SET.bridges.homeSchool; SET.walkOn('x2', br.at(0.62), br.at(0.92), clamp(0.2 + lt * 0.25), lt, { path: br, u0: 0.62, u1: 0.92, face: 'happy' });
      SET.walkOn('x4', br.at(0.52), br.at(0.82), clamp(0.2 + lt * 0.25), lt + 0.3, { path: br, u0: 0.52, u1: 0.82, face: 'happy' });
      SET.walkOn('dan', br.at(0.42), br.at(0.72), clamp(0.2 + lt * 0.25), lt + 0.6, { path: br, u0: 0.42, u1: 0.72, face: 'happy' }); }
    else if (tag === 'shop') { look('tday', M.Shop); const vp = M.Shop.clone().add(v3(1.5, 0, 1.6)), dp = M.Shop.clone().add(v3(3.6, 0, 3.0));
      S('x3', vp, faceTo(vp, dp), { t: lt, face: 'happy', act: [[0, 'point']] });
      S('dan', dp, faceTo(dp, vp), { t: lt, face: 'happy' }); warm(SHOPC, 2.5, v3(3, 2.5, 3)); }
    else { look('tday', M.Party);
      ['x5', 'x6', 'x7', 'x8'].forEach((id, k) => S(id, M.Party.clone().add(v3(-3 + k * 2, 0, 3 + (k % 2))), PI + (k - 1.5) * 0.3, { t: lt + k, face: 'happy', act: [[0, ['cheer', 'clap', 'dance', 'cheer'][k]]] }));
      S('mia', M.Party.clone().add(v3(-4.5, 0, 5.5)), PI, { t: lt, face: 'happy', act: [[0, 'cheer']] }); } });

  // ------------------------------------------------------------------------------------------------ S09 + S10 (line 5, tday)
  const TBR = W(5, 'branches');
  SUB[5] = [{ tag: 'bridge', P: [-36, 66, 16], L: [-20, 60, 2], drift: DF, ease: 'out', beats: [B.push('break', 0.82, 0.7, { lead: -0.1 })] },
    { at: 'a', tag: 'branch2', P: [51.5, 63.6, -6.5], L: [52.5, 60.5, -16], drift: D0, ease: 'out', beats: [B.crane(0.05, -10, { dur: 0.6 })] }];
  const TB2 = W(5, 'lot') + 0.12 - 0.55;                      // crackBranch2's snap (rig 0.55) just after "lot"
  shot(5, (tag, lt, T0) => { if (tag === 'branch2') { look('tday', v3(52, 60, -16)); SET.fx.branch(SET.crackBranch2, T0 - TB2); E.CUR.fill = 0.8; return; }
    look('tday', v3(-19, 56, 3)); SET.fx.bridge('homeShop', T0 - TBR);
    S('x4', v3(-5.0, 62, 16.0), faceTo(v3(-5, 62, 16), v3(-12, 58, 9)), { t: lt, face: 'scared', act: [[W(5, 'break') - LS(5), 'whoa']] });
    S('x2', v3(-3.6, 62, 17.3), faceTo(v3(-3.6, 62, 17.3), v3(-12, 58, 9)), { t: lt + 1, face: 'shock' }); });

  // ------------------------------------------------------------------------------------------------ S11 (line 6, tdusk) Mom's branch
  const TSN = W(6, 'snapped') - 0.55;                       // rig 0.55 = the snap
  SUB[6] = [{ tag: 'snap', P: A(cbp(0.24, 3.0, 2.8)), L: A(cbp(0.6, 0, 1.6)), drift: D0, ease: 'out',   // hunt: no mom track / crane: both dragged the lens into the stub's bark on "mom"
    beats: [B.crashIn('snapped', 0.4, { lead: -0.06 })] }];
  let M0inv = null;
  const onBranch = (id, Mx) => { if (!Mx) return; if (!M0inv) { const r = SET.fx.branch(cb, 0); M0inv = r.M.clone().invert(); SET.fx.branch(cb, -1); }
    const g = CH[id].g; g.updateMatrix(); const rel = Mx.clone().multiply(M0inv); g.matrix.premultiply(rel); g.matrix.decompose(g.position, g.quaternion, g.scale); g.updateMatrixWorld(true); };
  shot(6, (tag, lt, T0) => { look('tdusk', cb.at(0.5)); const r = SET.fx.branch(cb, T0 - TSN);
    const mp = cb.at(0.64), dp = cb.at(0.36), sn = W(6, 'snapped');
    S('mom', mp, faceTo(mp, dp), { t: lt, face: T0 > sn ? 'terror' : 'happy', act: T0 > sn ? [[sn - LS(6), 'whoa']] : undefined }); SET.bracelet('mom');
    if (r && r.M) onBranch('mom', r.M);
    S('dan', dp, faceTo(dp, mp), { t: lt, face: T0 > sn ? 'terror' : 'happy', act: [[sn - LS(6) + 0.05, 'lunge']], reach: T0 > sn ? 1 : 0 });
    warm(cb.at(0.5), 2.2, v3(2, 2.5, 4)); });

  // ------------------------------------------------------------------------------------------------ S12 + S13 (line 7, tdusk)
  const cbHang = (holder, hanger, u, t, o = {}) => {       // a holder prone on the crack-branch stub, the hanger below holding his hand
    const br = cb, dir = br.dir, up = v3(0, 1, 0), HW = br.w / 2, top = br.top, p = br.at(u);
    S(holder, v3(0, 0, 0), 0, { t, face: o.hf || 'terror', calm: true });
    const hd = CH[holder]; const right = v3(1, 0, 0).applyQuaternion(new E.THREE.Quaternion().setFromAxisAngle(up, Math.atan2(dir.x, dir.z) + PI));
    SET.prone(holder, p.clone().addScaledVector(right, 0.22), dir, top);
    SET.aim(holder, 'LegL', 0, 0, -0.04); SET.aim(holder, 'LegR', 0, 0, 0.04); SET.aim(holder, 'ArmL', 2.95, 0, 0.06);
    hd.g.updateMatrixWorld(true);
    const J = hd.P.ArmR.getWorldPosition(v3(0, 0, 0)), reachU = 1.58 * hd.sc * 0.98, want = HW + 0.19 + 0.16, sOff = J.clone().sub(p).dot(right);
    const dx = Math.min(reachU * 0.85, Math.max(0.2, want - sOff)), dy = Math.sqrt(Math.max(0.01, reachU * reachU - dx * dx));
    const Hd = SET.reach(holder, 'ArmR', J.clone().addScaledVector(right, dx).addScaledVector(up, -dy));
    const arm = o.arm || 'ArmR';
    S(hanger, v3(0, 0, 0), Math.atan2(right.x, right.z), { t, face: o.nf || 'terror', calm: true });
    SET.aim(hanger, arm, 3.05, 0, arm === 'ArmR' ? -0.06 : 0.06); SET.aim(hanger, 'LegL', 0.18 + 0.1 * Math.sin(t * 1.3)); SET.aim(hanger, 'LegR', -0.12 - 0.1 * Math.sin(t * 1.3));
    const g = CH[hanger].g; g.updateMatrixWorld(true); const hn = SET.hand(hanger, arm);
    g.position.add(Hd.clone().sub(hn)).addScaledVector(up, 0.28 - (o.drop || 0)).addScaledVector(dir, arm === 'ArmR' ? 0.43 : -0.43); g.updateMatrixWorld(true);
    return { H: Hd, right };
  };
  const MF0 = W(7, 'the'), MF1 = LS(8), mfU = T0 => clamp((T0 - MF0) / (MF1 - MF0)), MFC0 = cbp(0.47, 3.2, -1.6), MFC1 = cbp(0.47, 3.6, -22.6);
  const momCam = T0 => { const u = mfU(T0), e = u * u * (3 - 2 * u); return lerp(MFC0.y, MFC1.y, e) - 3.4 - 30 * Math.pow(Math.max(0, (u - 0.45) / 0.55), 1.6); };
  const MTILT = 1.25, TFALL0 = W(7, 'slipped') + 0.3, momY = T0 => 55.2 - 3.1 * Math.pow(Math.max(0, T0 - TFALL0), 2);
  SUB[7] = [{ tag: 'slip', P: A(cbp(0.34, 1.7, 3.0)), L: A(cbp(0.46, 1.2, -1.4)), drift: D0, ease: 'out', beats: [B.push('slipped', 1.25, 0.6)] },
    { at: 'the', tag: 'mfall', P: A(MFC0), P1: A(MFC1), L: [0, 0, 0], trk: ['mom', [0, 1.0, 0], 1], drift: 0.1, ease: 'smooth' }];
  shot(7, (tag, lt, T0) => { look('tdusk', cb.at(0.45)); SET.fx.branch(cb, 4.4);
    const { right } = cbHang('dan', 'mom', 0.44, lt, { arm: 'ArmL', hf: 'terror', nf: 'terror' });
    if (T0 >= TFALL0) { const y = tag === 'mfall' ? momCam(T0) : momY(T0), p = cbp(0.44, 1.35, 0).setY(y);
      SET.tumble('mom', p, lt, { ry: Math.atan2(cside.x, cside.z), spin: tag === 'mfall' ? 0.12 : 0.25, tilt: tag === 'mfall' ? MTILT : 0.15, reach: 0.25, face: 'terror' }); }
    else CH.mom.P.Head.rotateX(1.0);                         // hunt: hanging, she looks up at Daniel (her face reads from the lens above)
    SET.bracelet('mom'); warm(CH.mom.g.position, 3.2, v3(2.4, 1.2, 1.5)); });

  // ------------------------------------------------------------------------------------------------ S14 (line 8, tnight) the three
  SUB[8] = [{ tag: 'three', P: A(porch.clone().add(v3(0.9, 2.3, 8.2))), L: A(porch.clone().add(v3(-0.4, 1.25, 0.6))), drift: D0, ease: 'inOut', beats: [{ at: 'dad', move: [-0.6, 0, 0], dur: 1.4, ease: 'inOut' }] }];
  shot(8, (tag, lt) => { look('tnight', porch); const p = porch.clone().add(v3(0, 0, 0.6));
    S('dad', p.clone().add(v3(1.6, 0, 0)), PI + 0.1, { t: lt, face: 'sad', sad: 1 }); S('dan', p.clone().add(v3(-2.6, 0, 0.2)), PI - 0.15, { t: lt + 1, face: 'sad', sad: 1 });
    S('mia', p.clone().add(v3(0.4, 0, 0.3)), PI + 0.05, { t: lt + 2, face: 'sad', sad: 1 }); warm(p, 3, v3(0.5, 2.4, 3.5)); });

  // ------------------------------------------------------------------------------------------------ S15 (line 9) "I'm Daniel."
  SUB[9] = [{ tag: 'walk', P: A(wbp(0.5, 2.1, 1.9)), L: A(wbp(0.3, 0, 1.6)), drift: D0, ease: 'out', beats: [B.push('dad', 1.35, 0.8, { ease: 'out' })] }];
  shot(9, (tag, lt) => { look('tnight', wb.at(0.3)); S('dan', wb.at(0.3), faceTo(wb.at(0.3), wbp(0.5, 1.2, 0)), { t: lt, face: 'normal' });
    S('dad', wb.at(0.17), faceTo(wb.at(0.17), wb.at(0.3)), { t: lt + 1, face: 'worried', hold: 0.25 }); warm(wb.at(0.3), 3, v3(-2, 2.2, 1.5)); });

  // ------------------------------------------------------------------------------------------------ S16 + S17 (line 10)
  const TSLIP = W(10, 'slip');
  SUB[10] = [{ tag: 'slip', P: A(wbp(0.75, 4.8, -0.8)), L: A(wbp(0.56, 1.4, -1.2)), drift: D0, ease: 'out', beats: [B.crane('grabs', -10, { dur: 0.6 })] },
    { at: 'when#1', tag: 'crack', P: A(cbp(0.42, 5.6, 1.1)), L: A(cbp(0.47, 0, 0.9)), drift: D0, ease: 'out', beats: [B.push('already', 0.8, 0.7)] }];
  shot(10, (tag, lt, T0) => {
    if (tag === 'slip') { look('tnight', wb.at(0.55)); const k = T0 < TSLIP ? 0 : clamp((T0 - TSLIP) / 0.55);
      SET.slipGrab(k, lt, { nf: 'terror', df: 'scared' }); warm(wb.at(0.55), 3, v3(2, 1.5, 3)); }
    else { look('tnight', cb.at(0.45)); SET.fx.branch(cb, Math.min(0.45, Math.max(-1, T0 - W(10, 'cracks') + 0.08)));
      const dp = cb.at(0.47), fp = cb.at(0.33); S('dan', dp, faceTo(dp, cbp(0.47, 3, 0)), { t: lt, face: 'scared', scared: 0.5 });
      S('dad', fp.clone().addScaledVector(cside, 0.15), faceTo(fp, cbp(0.4, 3, 0)), { t: lt, face: 'worried' });
      SET.reach('dad', 'ArmL', CH.dan.P.ArmR.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.05, 0)).addScaledVector(cb.dir, -0.32)); warm(dp, 3, v3(2, 2, 3)); } });

  // ------------------------------------------------------------------------------------------------ S18 + S19 (line 11, tstorm)
  // the storm wide, lightning on "storm"; THE TREE HOUSE COLLAPSE (fx.house from "our"), THE ONE SHAKE on "fell"
  const THO = W(11, 'fell') + 0.12 - 1.5;                   // fx.house break (rig 1.5) just after "fell"
  const HOUSE_O = { bridges: ['homeSchool', 'homeShop', 'homeT5', 'homeStorm'] };   // the house rig bakes `o` on its first call: same o everywhere
  SUB[11] = [{ tag: 'storm', P: [26, 71, 54], L: [0, 58, 12], drift: DF, ease: 'out', beats: [B.push('came', 0.8, 0.9)] },
    { at: 'and', tag: 'house', P: [-15, 63.5, 39], L: [0, 57, 14], drift: DF, ease: 'out', shakeAt: 'fell', thump: 1.4, riser: 0.45, beats: [B.push('cracked', 0.82, 0.8)] }];
  shot(11, (tag, lt, T0) => { look('tstorm', v3(0, 56, 12)); rainStorm(v3(0, 56, 24)); SET.fx.house(T0 - THO, HOUSE_O);
    SET.lightning(SET.lightningK(T0 - W(11, 'storm')) + SET.lightningK(T0 - W(11, 'fell') + 0.05), { seed: 1 }); E.CUR.fill = 0.6; });

  // ------------------------------------------------------------------------------------------------ S20 + S21 (line 12, tstorm)
  const PA = v3(-23.6, 50, 27.2), PB = v3(-24.2, 50, 31.0);
  SUB[12] = [{ tag: 'pull', P: [-29.8, 54.2, 29.8], L: [-24.0, 51.1, 29.2], drift: D0, ease: 'out', beats: [B.push('pulled', 0.85, 0.7)] },
    { at: 'branch', tag: 'ladder', P: A(lp.clone().add(v3(5.2, 1.9, 5.4))), L: A(lp.clone().add(v3(0, 0.9, 0.3))), drift: D0, ease: 'out', beats: [B.crane(0.2, -10, { dur: 0.6 })] }];
  shot(12, (tag, lt, T0) => { look('tstorm', PA); rainStorm(PA); SET.fx.house(T0 - THO, HOUSE_O);
    if (tag === 'pull') { SET.pullArm('dad', 'dan', PA, PB, clamp(lt / 2.6) * 0.95, lt, { rider: 'mia', lf: 'worried', ff: 'scared', rf: 'sad' }); warm(PA, 4.5, v3(-3, 2.5, 4)); E.CUR.fill = 0.9; }
    else { SET.climbOn('dad', lad, 0.55 + 0.1 * clamp((lt - 2.4) / 1), lt, { rider: 'mia', riderFace: 'sad', face: 'worried' }); SET.climbOn('dan', lad, 0.12 + 0.1 * clamp((lt - 2.4) / 1), lt + 0.4, { face: 'scared' }); warm(lp.clone().add(v3(0, 0.8, 0)), 7.5, v3(3.5, 1.2, 3.5)); E.CUR.fill = 2.0; } });

  // ------------------------------------------------------------------------------------------------ THE HANG (13-15)
  const hangStage = (lt, T0, o = {}) => { const r = SET.hang(lt, o); if (o.turn !== 0) CH.dad.P.Head.rotateY(o.turn ?? -0.9);
    const p = st(1, 0, 0); look('tstorm', p); rainStorm(p, o.rain ?? 1); E.CUR.fill = 1.15; warm(p, o.warm ?? 4.2, o.wo || v3(-2.5, 1.5, 3)); return r; };
  // S22 + S23 (line 13)
  SUB[13] = [{ tag: 'wide', P: A(st(9.5, -6, 1.5)), L: A(st(1.2, 0, -1.2)), drift: DF, ease: 'out', beats: [B.push('slept', 0.85, 1.0)] },
    { at: 'if', tag: 'below', P: A(st(2.6, 3.4, -1.6)), L: A(st(1.0, 0.2, -1.2)), drift: D0, ease: 'out', beats: [B.crane('fall', 8, { dur: 0.6 })] }];
  shot(13, (tag, lt, T0) => hangStage(lt, T0, { df: 'tired', nf: 'scared', mf: 'sad', rain: tag === 'wide' ? 0.7 : 1 }));
  // S24 + S25 (line 14)
  SUB[14] = [{ tag: 'shake', P: A(st(3.2, 3.6, 0.3)), L: A(st(0.9, 0.3, -0.8)), drift: D0, ease: 'out', beats: [B.push('shaking', 0.85, 0.6)] },
    { at: 'his#1', tag: 'eyes', P: A(st(3.0, 1.3, 0.9)), L: A(st(0.3, 1.0, 0.2)), drift: DR, ease: 'inOut', push: 0.2 }];
  shot(14, (tag, lt, T0) => hangStage(lt, T0, { turn: tag === 'eyes' ? -1.3 : -0.9, shake: 1, df: tag === 'eyes' ? SET.tiredFace(lt + 2, 1) : 'tired', nf: 'scared', mf: 'sad', wo: v3(-1, 2, 3) }));
  // S26 (line 15) dissolve: over Daniel's legs down into the fog
  SUB[15] = [{ tag: 'fogdown', P: A(st(3.8, -2.4, 1.8)), L: A(st(1.1, 0.7, -3.2)), dis: 0.15, drift: DR, ease: 'in', beats: [B.push('louder', 0.85, 1.0)] }];
  shot(15, (tag, lt, T0) => hangStage(lt, T0, { shake: 1, df: 'tired', nf: 'worried_open' }));

  return { lines: [A0, A1], shots, sub: SUB };
}
