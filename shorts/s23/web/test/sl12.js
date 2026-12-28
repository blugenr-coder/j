// docs/shotlist.md as runnable sub-shot lists (TEST=sl12): the #12 cut, 60 shots (S01-S60, engine segment order) keyed on the USER'S recording
// (build/timing.json, src 'user', 122.75 s). Camera AND a minimal staging per line on the current sets / cast / rigs
// (kit12.js, m12/*, cast12.js, m12/destruct.js), so every shot's framing, light and blocking can be judged on a still.
// The act authors copy the sub-shot lists (SUB[i]) into act1-3.js; the staging here is the minimum each shot needs (the
// authority for poses is docs/STAGING.md + this file's notes; where this file differs from STAGING it says so in shotlist.md).
// Run: TEST=sl12 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960
//      (one still per SHOT: scratch tool shots.js renders each sub-shot at its middle)
export default function (E, T) {
  const { B, v3, PI, SET, S, CH, look, clamp, lerp } = E;
  window.E12 = E;
  E.CAM.cutOffset = 0.03;                                 // the r8 reference: cuts land 1 frame after the first word
  const SUB = T.SUB, M = SET.MAP, TM = E.TIMING.timing;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl12: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;                              // line start (absolute)
  // drift presets (sl_r8): bounded wander; D0 near L, DF far L, DR dread creep
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const faceTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z) + PI;      // ry that makes a character at p look at q
  // frames
  const sb = SET.storm, sd = sb.dir, sside = v3(-sd.z, 0, sd.x);       // storm branch: side +1 = Daniel's hang side
  const st = (a, b, h, u = 0.5) => sb.at(u).addScaledVector(sside, a).addScaledVector(sd, b).add(v3(0, h, 0));
  const cb = SET.crackBranch, cside = v3(-cb.dir.z, 0, cb.dir.x);
  const cbp = (u, a, h) => cb.at(u).addScaledVector(cside, a).add(v3(0, h, 0));
  const wb = SET.walkBranch, wside = v3(-wb.dir.z, 0, wb.dir.x);
  const wbp = (u, a, h) => wb.at(u).addScaledVector(wside, a).add(v3(0, h, 0));
  const C = M.Catch, c = (dx, dy, dz) => v3(C.x + dx, dy, C.z + dz);
  const pol = (deg, r, y) => v3(C.x + Math.sin(deg * PI / 180) * r, y, C.z + Math.cos(deg * PI / 180) * r);
  // light helper: the warm key near the subject (the lake's faces-lit rule)
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const rainStorm = (cp, k = 1) => { SET.wind(k, { still: ['homeStorm'] }); SET.rain({ c: cp.clone().setY(Math.max(cp.y - 8, 30)), r: 18, h: 26, n: 2000, k, wind: [0.25, 0.08] }); };
  // ---- the climb-down ladder off the storm branch tip (lines 33-36 only; STAGING 33 "kit.ladder(SET.storm.at(1.0), 6)")
  const tipLad = SET.kit.ladder(sb.at(0.985), 6.5, Math.atan2(sd.x, sd.z));
  // ---- the villagers
  const VIL = Array.from({ length: 38 }, (_, k) => 'v' + (k + 1)).filter(id => CH[id]);
  const CATCHERS = ['v3', 'v4', 'v6', 'v8', 'v11', 'v14', 'v13', 'v15'];
  const ring = (t, o = {}) => { const ids = (o.ids || VIL).slice(0, o.n || 24), n = ids.length;
    ids.forEach((id, k) => { const a = (o.a0 ?? 0.3) + k / n * 2 * PI * (o.arc ?? 1), r = (o.r ?? 4.2) + (k % 3) * 1.25, p = v3(C.x + Math.sin(a) * r, 0, C.z + Math.cos(a) * r);
      if ((o.skip || []).includes(id)) return;
      const ry = o.ryF ? o.ryF(p) : faceTo(p, o.lookAt || C);
      if (o.up) SET.handsUp(id, p, ry, t + k * 0.37, { face: o.face || 'call', k: typeof o.up === 'number' ? o.up : 1 });
      else S(id, p, ry, { t: t + k, face: o.face || 'happy', calm: true, headX: o.headX, act: o.act ? [[0, o.act[k % o.act.length], { hold: o.hold }]] : undefined }); }); };
  // ---- Mom on the crack branch (rides the outer part's matrix while it hinges / falls)
  let M0inv = null;
  const onBranch = (id, M) => { if (!M) return; if (!M0inv) { const r = SET.fx.branch(cb, 0); M0inv = r.M.clone().invert(); SET.fx.branch(cb, -1); }
    const g = CH[id].g; g.updateMatrix(); const rel = M.clone().multiply(M0inv); g.matrix.premultiply(rel); g.matrix.decompose(g.position, g.quaternion, g.scale); g.updateMatrixWorld(true); };
  // ---- a holder prone on a branch, a hanger below its side holding the holder's hand (SET.hang's maths, any branch / arm)
  const hangFrom = (holder, hanger, br, u, t, o = {}) => {
    const dir = br.dir, up = v3(0, 1, 0), HW = br.w / 2, top = br.top, p = br.at(u);
    S(holder, v3(0, 0, 0), 0, { t, face: o.hf || 'terror', calm: true });
    const hd = CH[holder]; const right = v3(1, 0, 0).applyQuaternion(new E.THREE.Quaternion().setFromAxisAngle(up, Math.atan2(dir.x, dir.z) + PI));
    SET.prone(holder, p.clone().addScaledVector(right, 0.22), dir, top);
    SET.aim(holder, 'LegL', 0, 0, -0.04); SET.aim(holder, 'LegR', 0, 0, 0.04); SET.aim(holder, 'ArmL', 2.95, 0, 0.06);
    hd.g.updateMatrixWorld(true);
    const J = hd.P.ArmR.getWorldPosition(v3(0, 0, 0)), reachU = 1.58 * hd.sc * 0.98, want = HW + 0.19 + 0.16, sOff = J.clone().sub(p).dot(right);
    const dx = Math.min(reachU * 0.85, Math.max(0.2, want - sOff)), dy = Math.sqrt(Math.max(0.01, reachU * reachU - dx * dx));
    const H = SET.reach(holder, 'ArmR', J.clone().addScaledVector(right, dx).addScaledVector(up, -dy));
    const arm = o.arm || 'ArmR';
    S(hanger, v3(0, 0, 0), Math.atan2(right.x, right.z), { t, face: o.nf || 'terror', calm: true });
    SET.aim(hanger, arm, 3.05, 0, arm === 'ArmR' ? -0.06 : 0.06); SET.aim(hanger, 'LegL', 0.18 + 0.1 * Math.sin(t * 1.3)); SET.aim(hanger, 'LegR', -0.12 - 0.1 * Math.sin(t * 1.3));
    const g = CH[hanger].g; g.updateMatrixWorld(true); const hn = SET.hand(hanger, arm);
    g.position.add(H.clone().sub(hn)).addScaledVector(up, 0.28 - (o.drop || 0)).addScaledVector(dir, arm === 'ArmR' ? 0.43 : -0.43); g.updateMatrixWorld(true);
    return { H, right };
  };
  // ---- Daniel's fall (20-21): from his hang point; y(tau) eased so he leaves fast and lands in the catchers' arms at 70.37
  const hang0 = { p: null };
  const TGO = W(20, 'go'), TCATCH = LS(22);
  const fallY = T0 => { const x = clamp((T0 - TGO) / (TCATCH - TGO)); return 37.2 - (37.2 - 3.4) * Math.pow(x, 1.4); };
  // =================================================================================================================== SHOTS
  const SH = {}; const shot = (i, fn) => { SH[i] = fn; };
  for (let i = 0; i < TM.length; i++) T.SHOTS[i] = (u, lt, d) => { tipLad.g.visible = i >= 33 && i <= 36; E.CUR.fill = 0.7; SH[i](E.CUR.tag, lt, E.CUR.T, u); };
  const tg = (tag, ...a) => a.includes(tag);

  // ---------------------------------------------------------------- ACT 1 (lines 0-15)
  // S01 HOOK 0.00-6.20 (lines 0-1 to "And"): Daniel on the porch in frame 1, pull-out to the town, whip down to the fog sea
  const porch = M.HomePorch;
  SUB[0] = [{ tag: 'hook', P: A(porch.clone().add(v3(0.9, 1.7, 3.3))), L: A(porch.clone().add(v3(0, 1.75, 0))), drift: D0, ease: 'out',
    beats: [B.pullOut('trees', 7.5, 14, { dur: 0.85, lead: -0.15 }), B.whipTo('ground', [-8, 31, 46], { dur: 0.8, lead: -0.2 })] }];
  SUB[1] = [{ cont: true, tag: 'hook', beats: [B.push('fog', 0.75, 0.9, { ease: 'out' })] },
    { at: 'and', tag: 'fogsea', P: [16, 36.5, 46], P1: [8, 35.2, 36], L: [-12, 31, 6], dis: 0.15, drift: DF, ease: 'inOut' }];       // S02
  const hookStage = (lt, T0) => { S('dan', porch, PI + 0.15, { t: lt, face: T0 > W(0, 'nobody') ? 'worried' : 'normal', act: T0 > W(0, 'ever') ? [[W(0, 'ever') - LS(0), 'look']] : undefined });
    S('dad', v3(3.2, 62, 15.2), PI - 0.25, { t: lt + 3, face: 'normal' }); S('mia', v3(-2.8, 62, 15.6), PI + 0.35, { t: lt + 5, face: 'happy' });
    S('x1', v3(7.0, 62, 18.2), PI + 0.6, { t: lt + 2, face: 'happy' }); warm(porch, 3, v3(1.2, 2.2, 3)); };
  shot(0, (tag, lt, T0) => { look('tnight', porch); hookStage(lt, T0); });
  shot(1, (tag, lt, T0) => { look('tnight', tag === 'hook' ? porch : v3(-6, 31, 20)); hookStage(lt + LS(1) - LS(0), T0); E.CUR.fill = 0.6; });
  // S03 line 2 (8.44-10.70): Daniel at the rail looking down, from outside the rail below him (dread creep)
  const rail = v3(0.4, 62, 19.0);
  SUB[2] = [{ tag: 'rail', P: A(rail.clone().add(v3(1.1, 0.9, 2.6))), L: A(rail.clone().add(v3(0, 1.75, 0))), drift: DR, ease: 'inOut', push: 0.12 }];
  shot(2, (tag, lt) => { look('tnight', rail); S('dan', rail, PI, { t: lt, face: 'worried_open', headX: 0.45, act: [[0.2, 'look']] }); warm(rail, 3.2, v3(1, 1.4, 2.6)); });
  // S04 line 3 (10.70-12.49): "The rule: never fall." Daniel at the rail, CRASH-IN 1 on "never"
  // S05 line 3 (12.49-14.58): "If you fall, you never come back." straight down the trunk into the fog, crane down
  SUB[3] = [{ tag: 'rule', P: A(rail.clone().add(v3(-1.6, 1.5, 3.4))), L: A(rail.clone().add(v3(0, 1.7, 0))), drift: D0, ease: 'out',
      beats: [B.crashIn('never', 0.42, { lead: -0.06 }), B.pullOut('fall', 1.9, 0, { dur: 0.5 })] },
    { at: 'if', tag: 'down', P: [10.5, 58.5, 8.5], L: [5.5, 31, 5.5], drift: DF, ease: 'in', beats: [B.crane('never', -14, { dur: 0.8 }), B.push('back', 0.78, 0.7)] }];
  shot(3, (tag, lt) => { look('tnight', rail); S('dan', rail, PI, { t: lt, face: 'sad' }); warm(rail, 3.2, v3(-1, 1.4, 2.6)); if (tag === 'down') { E.CUR.fill = 0.6; } });
  // S06 line 4 (14.58-16.39, tday) "So we do everything by climbing." Daniel climbing the storm ladder, Mia below him; crane up
  const lad = SET.ladderStorm, lp = lad.at(0.5), ln = v3(Math.sin(lad.g.rotation.y), 0, Math.cos(lad.g.rotation.y));
  SUB[4] = [{ tag: 'climb', P: A(lp.clone().add(v3(4.6, -0.6, 3.6))), L: A(lp.clone().add(v3(0, 0.6, 0.4))), drift: D0, ease: 'out', beats: [B.crane('climbing', 12, { dur: 0.8 })] },
    // S07 "School." the school deck by day, kids crossing the homeSchool bridge
    { at: 'school', tag: 'school', P: [17, 74, 21], L: [33, 69.5, 4], drift: DF, ease: 'out', beats: [B.push(0, 0.85, 0.8)] },
    // S08 "Groceries. Even birthday parties." the shop stall, whip to the party deck (dissolve in mid-move)
    { at: 'groceries', tag: 'shop', P: [-26, 62.5, 2.5], L: [-38, 59.3, -5.5], dis: 0.12, drift: DF, ease: 'out', beats: [B.whipTo('birthday', [6, 67, -32], { dur: 0.6, lead: -0.12 })] }];
  shot(4, (tag, lt, T0) => {
    if (tag === 'climb') { look('tday', lp); SET.climbOn('dan', lad, 0.45 - 0.12 * clamp(lt / 1.8), lt, { face: 'happy' }); SET.climbOn('mia', lad, 0.82 - 0.1 * clamp(lt / 1.8), lt + 0.5, { face: 'happy' }); warm(lp, 1.5); }
    else if (tag === 'school') { look('tday', M.School); S('x1', M.School.clone().add(v3(-3, 0, -2)), PI * 0.5, { t: lt, act: [[0, 'wave']], face: 'happy' });
      const br = SET.bridges.homeSchool; SET.walkOn('x2', br.at(0.62), br.at(0.92), clamp(0.2 + lt * 0.25), lt, { path: br, u0: 0.62, u1: 0.92, face: 'happy' });
      SET.walkOn('x4', br.at(0.52), br.at(0.82), clamp(0.2 + lt * 0.25), lt + 0.3, { path: br, u0: 0.52, u1: 0.82, face: 'happy' });
      SET.walkOn('dan', br.at(0.42), br.at(0.72), clamp(0.2 + lt * 0.25), lt + 0.6, { path: br, u0: 0.42, u1: 0.72, face: 'happy' }); }
    else { look('tday', M.Shop); S('x3', M.Shop.clone().add(v3(1.5, 0, 1.6)), PI * 0.25, { t: lt, hold: 0.8, face: 'happy' });
      S('dan', M.Shop.clone().add(v3(4.2, 0, 2.8)), PI * 0.6, { t: lt, face: 'happy' });
      ['x5', 'x6', 'x7', 'x8'].forEach((id, k) => S(id, M.Party.clone().add(v3(-3 + k * 2, 0, 3 + (k % 2))), PI + (k - 1.5) * 0.3, { t: lt + k, face: 'happy', act: [[0, ['cheer', 'clap', 'dance', 'cheer'][k]]] }));
      S('mia', M.Party.clone().add(v3(-4.5, 0, 5.5)), PI, { t: lt, face: 'happy', act: [[0, 'cheer']] }); } });
  // S09 line 5 (18.73-20.27, tday) "And the branches here break." the homeShop rope bridge collapses (rig from "branches")
  // S10 "A lot." (20.27-21.04) the same collapse from the home deck end: planks tumbling into the fog
  const TBR = W(5, 'branches');
  SUB[5] = [{ tag: 'bridge', P: [-43, 58.5, 12], L: [-19, 54, 2], drift: DF, ease: 'out', beats: [B.push('break', 0.82, 0.7, { lead: -0.1 })] },
    { at: 'a', tag: 'planks', P: [-5.6, 66.4, 18.6], L: [-22, 46, -2], drift: DF, ease: 'out', beats: [B.crane(0.1, -10, { dur: 0.6 })] }];
  shot(5, (tag, lt, T0) => { look('tday', v3(-19, 56, 3)); SET.fx.bridge('homeShop', T0 - TBR);
    S('x4', v3(-5.0, 62, 16.0), faceTo(v3(-5, 62, 16), v3(-12, 58, 9)), { t: lt, face: 'scared', act: [[W(5, 'break') - LS(5), 'whoa']] });
    S('x2', v3(-3.6, 62, 17.3), faceTo(v3(-3.6, 62, 17.3), v3(-12, 58, 9)), { t: lt + 1, face: 'shock' }); });
  // S11 line 6 (21.04-23.41, tdusk) "Last spring, a branch snapped under my mom." Mom on the crack branch, it snaps on "snapped"; CRASH-IN 2 on "mom"
  const TSN = W(6, 'snapped') - 0.55;                       // rig 0.55 = the snap
  SUB[6] = [{ tag: 'snap', P: A(cbp(0.5, 6.2, 2.4)), L: A(cbp(0.56, 0, 1.4)), trk: ['mom', [0, 1.6, 0], 0.6], drift: D0, ease: 'out',
    beats: [B.crashIn('mom', 0.45, { lead: -0.08 })] }];
  shot(6, (tag, lt, T0) => { look('tdusk', cb.at(0.5)); const r = SET.fx.branch(cb, T0 - TSN);
    const mp = cb.at(0.64), dp = cb.at(0.36);
    S('mom', mp, faceTo(mp, dp), { t: lt, face: T0 > W(6, 'snapped') ? 'terror' : 'happy', act: T0 > W(6, 'snapped') ? [[W(6, 'snapped') - LS(6), 'whoa']] : undefined }); SET.bracelet('mom');
    if (r && r.M) onBranch('mom', r.M);
    S('dan', dp, faceTo(dp, mp), { t: lt, face: T0 > W(6, 'snapped') ? 'terror' : 'happy', act: [[W(6, 'snapped') - LS(6) + 0.05, 'lunge']], reach: T0 > W(6, 'snapped') ? 1 : 0 });
    warm(cb.at(0.5), 2.2, v3(2, 2.5, 4)); });
  // S12 line 7 (23.41-24.94) "Her hand slipped out of mine." Daniel prone on the stub, Mom hanging from his hand, the hands part
  // S13 (24.94-28.33) "The yellow bracelet my sister Mia made her... gone into the fog." Mom falls, the lens falls with her (bracelet big)
  const MF0 = W(7, 'the'), MF1 = LS(8), mfU = T0 => clamp((T0 - MF0) / (MF1 - MF0)), MFC0 = cbp(0.47, 3.2, -1.6), MFC1 = cbp(0.47, 3.6, -22.6);
  const momCam = T0 => { const u = mfU(T0), e = u * u * (3 - 2 * u); return lerp(MFC0.y, MFC1.y, e) - 3.4 - 30 * Math.pow(Math.max(0, (u - 0.45) / 0.55), 1.6); };
  const TSL = W(7, 'slipped') + 0.3, TFALL0 = TSL, momY = T0 => 55.2 - 3.1 * Math.pow(Math.max(0, T0 - TFALL0), 2);
  SUB[7] = [{ tag: 'slip', P: A(cbp(0.3, 4.6, -0.6)), L: A(cbp(0.45, 0.9, -1.0)), drift: D0, ease: 'out', beats: [B.push('slipped', 1.25, 0.6)] },
    { at: 'the', tag: 'mfall', P: A(MFC0), P1: A(MFC1), L: [0, 0, 0], trk: ['mom', [0, 1.0, 0], 1], drift: 0.1, ease: 'smooth' }];
  shot(7, (tag, lt, T0) => { look('tdusk', cb.at(0.45)); SET.fx.branch(cb, 4.4);
    if (T0 < TFALL0) { hangFrom('dan', 'mom', cb, 0.44, lt, { arm: 'ArmL', hf: 'terror', nf: 'terror' }); }
    else { const { right } = hangFrom('dan', 'mom', cb, 0.44, lt, { arm: 'ArmL', hf: 'terror', nf: 'terror' });
      const y = tag === 'mfall' ? momCam(T0) : momY(T0), p = cbp(0.44, 1.35, 0).setY(y); SET.tumble('mom', p, lt, { ry: Math.atan2(cside.x, cside.z), spin: 0.25, tilt: 0.15, reach: 0.25, face: 'terror' }); }
    SET.bracelet('mom'); warm(CH.mom.g.position, 3.2, v3(2.4, 1.2, 1.5)); });
  // S14 line 8 (28.33-31.52, tnight) "Since then, it's just Dad, me, and Mia." the three on the home deck, an empty place; slow truck
  SUB[8] = [{ tag: 'three', P: A(porch.clone().add(v3(3.4, 1.6, 6.6))), L: A(porch.clone().add(v3(-0.6, 1.3, 0.6))), drift: D0, ease: 'inOut', beats: [{ at: 'dad', move: [-2.2, 0, 0], dur: 1.4, ease: 'inOut' }] }];
  shot(8, (tag, lt) => { look('tnight', porch); const p = porch.clone().add(v3(0, 0, 0.6));
    S('dad', p.clone().add(v3(1.6, 0, 0)), PI + 0.1, { t: lt, face: 'sad', sad: 1 }); S('dan', p.clone().add(v3(-2.6, 0, 0.2)), PI - 0.15, { t: lt + 1, face: 'sad', sad: 1 });
    S('mia', p.clone().add(v3(0.4, 0, 0.3)), PI + 0.05, { t: lt + 2, face: 'sad', sad: 1 }); warm(p, 3, v3(0.5, 2.4, 3.5)); });
  // S15 line 9 (31.52-33.77) "I'm Daniel. And Dad is always saving me." the walk branch, Daniel to the lens, Dad behind him
  SUB[9] = [{ tag: 'walk', P: A(wbp(0.5, 1.2, 1.9)), L: A(wbp(0.3, 0, 1.6)), drift: D0, ease: 'out', beats: [B.push('dad', 1.35, 0.8, { ease: 'out' })] }];
  shot(9, (tag, lt) => { look('tnight', wb.at(0.3)); S('dan', wb.at(0.3), faceTo(wb.at(0.3), wbp(0.5, 1.2, 0)), { t: lt, face: 'normal' });
    S('dad', wb.at(0.17), faceTo(wb.at(0.17), wb.at(0.3)), { t: lt + 1, face: 'worried', hold: 0.25 }); warm(wb.at(0.3), 3, v3(-2, 2.2, 1.5)); });
  // S16 line 10 (33.77-35.21) "When I slip, he grabs me." slipGrab; S17 (35.21-37.37) "When a branch cracks, he's already there." the crack branch cracks under him, Dad beside him
  const TSLIP = W(10, 'slip');
  SUB[10] = [{ tag: 'slip', P: A(wbp(0.75, 4.8, -0.8)), L: A(wbp(0.56, 1.4, -1.2)), drift: D0, ease: 'out', beats: [B.crane('grabs', -10, { dur: 0.6 })] },
    { at: 'when#1', tag: 'crack', P: A(cbp(0.42, 5.6, 1.1)), L: A(cbp(0.47, 0, 0.9)), drift: D0, ease: 'out', beats: [B.push('already', 0.8, 0.7)] }];
  shot(10, (tag, lt, T0) => {
    if (tag === 'slip') { look('tnight', wb.at(0.55)); const k = T0 < TSLIP ? 0 : T0 < W(10, 'me') ? clamp((T0 - TSLIP) / 0.55) : 1 - clamp((T0 - W(10, 'me') - 0.15) / 0.35) * 0.0;
      SET.slipGrab(k, lt, { nf: 'terror', df: 'scared' }); warm(wb.at(0.55), 3, v3(2, 1.5, 3)); }
    else { look('tnight', cb.at(0.45)); SET.fx.branch(cb, Math.min(0.45, Math.max(-1, T0 - W(10, 'cracks') + 0.08)));
      const dp = cb.at(0.47), fp = cb.at(0.33); S('dan', dp, faceTo(dp, cbp(0.47, 3, 0)), { t: lt, face: 'scared', scared: 0.5 });
      S('dad', fp.clone().addScaledVector(cside, 0.15), faceTo(fp, cbp(0.4, 3, 0)), { t: lt, face: 'worried' });
      SET.reach('dad', 'ArmL', CH.dan.P.ArmR.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.05, 0)).addScaledVector(cb.dir, -0.32)); warm(dp, 3, v3(2, 2, 3)); } });

  // S18 line 11 (37.37-38.68, tstorm) "Then the big storm came," the town wide in the rain, lightning on "storm"
  // S19 (38.68-40.27) "and our tree house cracked and fell." THE TREE HOUSE COLLAPSE (fx.house from "our"), THE ONE SHAKE on "fell"
  const THO = W(11, 'our') - 0.05;
  SUB[11] = [{ tag: 'storm', P: [26, 71, 54], L: [0, 58, 12], drift: DF, ease: 'out', beats: [B.push('came', 0.8, 0.9)] },
    { at: 'and', tag: 'house', P: [-15, 63.5, 39], L: [0, 57, 14], drift: DF, ease: 'out', shakeAt: 'fell', beats: [B.push('cracked', 0.82, 0.8)] }];
  const HOUSE_O = { bridges: ['homeSchool', 'homeShop', 'homeT5', 'homeStorm'] };
  shot(11, (tag, lt, T0) => { look('tstorm', v3(0, 56, 12)); rainStorm(v3(0, 56, 24)); SET.fx.house(T0 - THO, HOUSE_O);
    SET.lightning(SET.lightningK(T0 - W(11, 'storm')) + SET.lightningK(T0 - W(11, 'fell') + 0.05), { seed: 1 }); E.CUR.fill = 0.6; });
  // S20 line 12 (40.27-42.68) "Dad carried Mia on his back and pulled me by the arm," on the storm deck, the house still breaking up behind
  // S21 (42.68-43.59) "branch to branch." Dad (Mia on his back) climbing down the storm ladder, Daniel above him
  const PA = v3(-23.6, 50, 27.2), PB = v3(-24.2, 50, 31.0);
  SUB[12] = [{ tag: 'pull', P: [-31.5, 52.8, 35.5], L: [-14, 55.5, 20], drift: DF, ease: 'out', beats: [B.whipTo('pulled', [-24.4, 51.2, 29.4], { dur: 0.7 })] },
    { at: 'branch', tag: 'ladder', P: A(lp.clone().add(v3(4.2, 1.6, 4.4))), L: A(lp.clone().add(v3(0, -0.2, 0.3))), drift: D0, ease: 'out', beats: [B.crane(0.2, -10, { dur: 0.6 })] }];
  shot(12, (tag, lt, T0) => { look('tstorm', PA); rainStorm(PA); SET.fx.house(T0 - THO, HOUSE_O);
    if (tag === 'pull') { SET.pullArm('dad', 'dan', PA, PB, clamp(lt / 2.6) * 0.95, lt, { rider: 'mia', lf: 'worried', ff: 'scared', rf: 'sad' }); warm(PA, 4.5, v3(-3, 2.5, 4)); E.CUR.fill = 0.9; }
    else { SET.climbOn('dad', lad, 0.55 + 0.1 * clamp((lt - 2.4) / 1), lt, { rider: 'mia', riderFace: 'sad', face: 'worried' }); SET.climbOn('dan', lad, 0.12 + 0.1 * clamp((lt - 2.4) / 1), lt + 0.4, { face: 'scared' }); warm(lp, 4.5, v3(3, 1, 3)); E.CUR.fill = 1.25; } });
  // ---- THE HANG (13-20)
  const hangStage = (lt, T0, o = {}) => { const r = SET.hang(lt, o); if (o.turn !== 0) { CH.dad.P.Head.rotateY(o.turn ?? -0.9); } const p = st(1, 0, 0); look('tstorm', p); rainStorm(p, o.rain ?? 1); E.CUR.fill = 1.15; warm(p, o.warm ?? 4.2, o.wo || v3(-2.5, 1.5, 3)); hang0.p = CH.dan.g.position.clone(); return r; };
  // S22 line 13 (43.59-45.39) "For three nights, he never slept." the hang wide; S23 (45.39-46.91) "If he let go, we'd fall." from below
  SUB[13] = [{ tag: 'wide', P: A(st(9.5, -6, 1.5)), L: A(st(1.2, 0, -1.2)), drift: DF, ease: 'out', beats: [B.push('slept', 0.85, 1.0)] },
    { at: 'if', tag: 'below', P: A(st(3.2, -3.2, -4.8)), L: A(st(0.8, -0.4, -0.6)), drift: D0, ease: 'out', beats: [B.crane('fall', 8, { dur: 0.6 })] }];
  shot(13, (tag, lt, T0) => hangStage(lt, T0, { df: 'tired', nf: 'scared', mf: 'sad', rain: tag === 'wide' ? 0.7 : 1 }));
  // S24 line 14 (46.91-48.85) "On the third night, his arms were shaking." Dad + Daniel medium (tremble); S25 (48.85-50.14) "His eyes kept closing." Dad close
  SUB[14] = [{ tag: 'shake', P: A(st(3.6, 2.6, 0.9)), L: A(st(0.9, 0.3, -0.4)), drift: D0, ease: 'out', beats: [B.push('shaking', 0.85, 0.6)] },
    { at: 'his#1', tag: 'eyes', P: A(st(2.4, 1.6, 0.45)), L: A(st(0.4, 0.9, 0.5)), drift: DR, ease: 'inOut', push: 0.2 }];
  shot(14, (tag, lt, T0) => hangStage(lt, T0, { shake: 1, df: tag === 'eyes' ? SET.tiredFace(lt + 2, 1) : 'tired', nf: 'scared', mf: 'sad', wo: v3(-1, 2, 3) }));
  // S26 line 15 (50.14-52.17) "And the fog was louder than ever." dissolve: over Daniel's legs down into the fog, crane down
  SUB[15] = [{ tag: 'fogdown', P: A(st(2.6, -1.0, 1.2)), L: A(st(2.6, 1.5, -12)), dis: 0.15, drift: DR, ease: 'in', beats: [B.push('louder', 0.7, 1.0)] }];
  shot(15, (tag, lt, T0) => hangStage(lt, T0, { shake: 1, df: 'tired', nf: 'worried_open' }));
  // S27 line 16 (52.17-54.81) "Daniel. Daniel. Jump." Daniel's face from under the branch, CRASH-IN 3 on "Jump"
  SUB[16] = [{ tag: 'dface', P: A(st(3.0, -2.6, -2.2)), L: A(st(1.1, 0.25, -1.2)), drift: DR, ease: 'out', beats: [B.crashIn('jump', 0.5, { lead: -0.06 })], dof: true }];
  shot(16, (tag, lt, T0) => { hangStage(lt, T0, { shake: 0.6, df: 'tired', nf: T0 > W(16, 'jump') ? 'shock' : 'worried_open' }); SET.hands(T0 > W(16, 'daniel', 1) ? 0.15 : 0); });
  // S28 line 17 (54.81-57.39) "I looked down. Hands were reaching up out of the fog." over Daniel's feet down to the fog, the hands rise
  // S29 (57.39-58.17) "Hundreds of them." high wide over the hands field
  SUB[17] = [{ tag: 'look', P: A(st(-0.6, -3.8, 4.2)), L: A(st(2.4, 4.0, -9.5)), drift: D0, ease: 'out', beats: [B.crane('hands', -10, { dur: 0.7 }), B.push('fog', 0.85, 0.7)] },
    { at: 'hundreds', tag: 'field', P: A(st(14, -14, 14)), L: A(c(0, 27.5, 0)), drift: DF, ease: 'out', beats: [B.pullOut(0.05, 1.25, 6, { dur: 0.7 })] }];
  shot(17, (tag, lt, T0) => { hangStage(lt, T0, { shake: 0.6, df: 'tired', nf: 'terror', rain: 0.6 }); SET.hands(T0 < W(17, 'hands') ? 0.25 : 1, T0 > W(17, 'hundreds') ? 0.4 : 0); E.CUR.fill = 0.6; });
  // S30 line 18 (58.17-59.92) "Dad couldn't carry both of us anymore." Dad's tears, Mia on his back, Daniel below; from the tip side
  SUB[18] = [{ tag: 'dad', P: A(st(1.8, 4.2, 1.3)), L: A(st(0.5, 0.4, 0.2)), drift: D0, ease: 'out', beats: [B.push('carry', 0.85, 0.8)] }];
  shot(18, (tag, lt, T0) => hangStage(lt, T0, { shake: 1, df: 'tears', nf: 'sad', mf: 'sad', wo: v3(1, 2, 4) }));
  // S31 line 19 (59.92-63.80) "If I let go, he could hold Mia with both arms. He could finally rest." Daniel looks up (medium from
  // below), whip up to Dad on "He#1" (his face, eyes closing)
  SUB[19] = [{ tag: 'decide', P: A(st(3.0, -2.4, -2.4)), L: A(st(1.1, 0.2, -1.3)), drift: D0, ease: 'out', beats: [B.whipTo('he#1', A(st(0.3, 0.6, 0.5)), { dur: 0.8 }), B.push('rest', 0.85, 0.8)] }];
  shot(19, (tag, lt, T0) => hangStage(lt, T0, { shake: 1, df: T0 > W(19, 'he', 1) ? SET.tiredFace(lt, 1) : 'tired', nf: T0 > W(19, 'rest') - 0.1 ? 'brave' : 'sad', mf: 'sad' }));
  // S32 line 20 (63.80-65.83) "So I told him, "Close your eyes, Dad."" Daniel's brave face, under the branch
  // S33 (65.83-67.12) "And I let go." from above over Dad's arm: CRASH-IN 4 on "let", he drops away into the fog on "go"
  SUB[20] = [{ tag: 'tell', P: A(st(0.95, 2.9, -0.9)), L: A(st(1.1, 0.35, -0.8)), drift: DR, ease: 'out', beats: [B.push('eyes', 0.8, 0.8)] },
    { at: 'and', tag: 'letgo', P: A(st(0.2, -2.0, 2.3)), L: A(st(1.3, 0.3, -1.6)), drift: D0, ease: 'out', beats: [B.crashIn('let', 0.5, { lead: -0.06 }), B.pullOut('go', 2.2, 10, { dur: 0.6, lead: 0.1 })] }];
  shot(20, (tag, lt, T0) => { hangStage(lt, T0, { shake: 0.5, df: T0 > W(20, 'close') ? 'closed' : 'tired', nf: 'brave', mf: 'sad' });
    if (T0 > TGO) { const p = hang0.p.clone(); const y = fallY(T0); SET.tumble('dan', v3(p.x, y, p.z), lt, { ry: Math.atan2(sside.x, sside.z), spin: 0.5, face: 'brave', reach: 0.6 }); } });
  // S34 line 21 (67.12-70.37) "I fell through the fog. Cold. Loud. Blind." THE FALL: the lens falls with him, through the fog (white-out)
  // and out of its underside over the village (the look switches to 'below' when the lens is under the fog bottom)
  const FP0 = c(-1.8, 41.5, 3.2), FP1 = c(-2.4, 8.5, 4.6), camY = T0 => lerp(FP0.y, FP1.y, E.ease ? Math.pow(clamp((T0 - LS(21) - 0.03) / (LS(22) - LS(21))), 1.15) : 0);
  SUB[21] = [{ tag: 'fall', P: A(FP0), P1: A(FP1), L: [0, 0, 0], trk: ['dan', [0, -1.6, 0], 1], drift: 0.08, ease: 'lin' }];
  shot(21, (tag, lt, T0, u) => { const cy = lerp(FP0.y, FP1.y, u), p = hang0.p || c(-1.35, 37, 0);
    look(cy > 15.5 ? 'tstorm' : 'below', v3(p.x, fallY(T0), p.z)); if (cy > 28) rainStorm(v3(p.x, 40, p.z), 0.8);
    SET.tumble('dan', v3(p.x, fallY(T0), p.z), lt + 3, { ry: 0.4, spin: 0.9, face: 'terror' });
    if (cy < 16) ring(lt, { up: 1, n: 20, r: 3.4 }); E.CUR.fill = 0.6; warm(v3(p.x, fallY(T0), p.z), 2.5, v3(-1.5, -2, 3)); });

  // ---------------------------------------------------------------- ACT 3 (lines 22-42, below the fog unless noted)
  const vlook = (p, k = 2.5, off) => { look('below', p); warm(p, k, off || v3(-1.5, 2.5, -3)); };
  const catchDir = v3(1, 0, 0);
  const doCatch = (id, lt, lift, o = {}) => { const r = SET.catchBy(id, C, catchDir, o.catchers || CATCHERS, lt, { lift, face: o.face || 'shock' });
    ring(lt, { up: 1, n: o.n || 22, r: 4.4, skip: o.catchers || CATCHERS, ids: VIL.filter(v => !(o.catchers || CATCHERS).includes(v)), face: 'call' }); return r; };
  // S35 line 22 (70.37-72.31) "Then hands caught me. Dozens of them." the catch from low, the ring round it, the ceiling above
  SUB[22] = [{ tag: 'catch', P: A(c(-0.8, 3.9, -4.0)), L: A(c(0, 1.8, 0)), drift: D0, ease: 'out', beats: [B.pullOut('dozens', 1.4, 8, { dur: 0.7 })] }];
  shot(22, (tag, lt, T0) => { vlook(c(0, 2, 0)); doCatch('dan', lt, clamp((T0 - LS(22)) / 0.35), { face: 'terror' }); });
  // S36 line 23 (72.31-74.79) "Soft. Warm. Real." close on Daniel in their arms, faces round him
  SUB[23] = [{ tag: 'arms', P: A(c(-2.0, 4.4, -1.6)), L: A(c(0, 2.2, 0)), drift: D0, ease: 'inOut', push: 0.15 }];
  shot(23, (tag, lt, T0) => { vlook(c(0, 2, 0), 3, v3(-2.5, 2.5, -1.5)); doCatch('dan', lt + 2, 1, { face: T0 > W(23, 'real') ? 'gasp' : 'shock' }); });
  // S37 line 24 (74.79-77.09) "Under the fog, there was a village." THE MONEY SHOT: from Daniel looking up, the snap pull-out + crane up on
  // "fog" opens the square, the village and the glowing ceiling
  // S38 (77.09-78.67) "Lights. Houses. People." dissolve: low along the lanes, whips onto the houses and the people
  SUB[24] = [{ tag: 'money', P: A(pol(25, 3.4, 1.3)), L: A(c(0, 2.4, 0)), drift: DF, ease: 'out', beats: [B.pullOut('fog', 6.5, 16, { dur: 0.85, lead: -0.12 }), B.crane('village', 6, { dur: 0.7 })] },
    { at: 'lights', tag: 'lanes', P: A(pol(-35, 18.5, 1.7)), L: A(pol(-35, -6, 8.5)), dis: 0.15, drift: DF, ease: 'out',
      beats: [B.whip('houses', 26, { dur: 0.55 }), B.whip('people', -40, { dur: 0.55 })] }];
  shot(24, (tag, lt, T0) => { vlook(c(0, 2, 0)); S('dan', C, faceTo(C, pol(25, 5, 0)), { t: lt, face: 'shock', headX: -0.4 }); ring(lt, { n: 30, r: 6.0, face: 'happy' }); E.CUR.fill = 0.65; });
  // S39 line 25 (78.67-81.08) "Everyone who ever fell. Alive." the villagers turn to him, waving; orbit
  SUB[25] = [{ tag: 'alive', P: A(c(1.6, 1.7, -4.4)), L: A(c(-0.6, 1.6, 2.4)), drift: D0, ease: 'out', beats: [B.orbit('alive', -14, { dur: 0.8 })] }];
  shot(25, (tag, lt) => { vlook(c(0, 1.5, 0)); S('dan', C, faceTo(C, c(0, 0, 4)), { t: lt, face: 'shock' });
    ring(lt, { n: 24, r: 3.4, arc: 0.55, a0: -0.9, face: 'happy', act: ['wave', 'hello', 'relief', 'idle', 'wave', 'cheer'] }); });
  // S40 + S41 line 26 (81.08-84.74) "The fog wasn't below us. It was above them, and they couldn't climb back through it." the storm trunk rising
  // into the ceiling (tilt up), then on "it#0" down to a villager at the root flare, hand on the bark, looking up
  const T1 = SET.T.T1, rootP = v3(T1.x + 7.2, 0, T1.z + 3.6);
  SUB[26] = [{ tag: 'ceiling', P: A(c(8, 1.6, 6)), L: [T1.x, 10, T1.z], drift: DF, ease: 'inOut', beats: [{ at: 'wasn\'t', tilt: 18, dur: 1.0, ease: 'inOut' }] },
    { at: 'it', tag: 'root', P: A(rootP.clone().add(v3(3.4, 1.3, 2.6))), L: A(rootP.clone().add(v3(-0.4, 3.2, -0.6))), drift: D0, ease: 'out', beats: [B.crane('climb', 14, { dur: 0.8 })] }];
  shot(26, (tag, lt) => { vlook(rootP.clone().add(v3(0, 1.5, 0))); const rp = rootP; S('v3', rp, faceTo(rp, v3(T1.x, 0, T1.z)), { t: lt, face: 'sad', headX: -0.6 });
    SET.reach('v3', 'ArmR', v3(T1.x, 2.3, T1.z).sub(rp).setY(0).setLength(-1).add(v3(T1.x, 2.4, T1.z)));
    ring(lt, { n: 16, r: 5.2, face: 'sad', headX: -0.5, skip: ['v3'] }); S('dan', C, faceTo(C, rootP), { t: lt, face: 'sad', headX: -0.5 }); });
  // S42 line 27 (84.74-86.93) "So every night, they called our names and reached up," everyone's arms up, calling, low wide on the ceiling
  // S43 (86.93-88.67) "to tell us it was safe to jump." dissolve: Daniel among them, his face from sad to happy
  SUB[27] = [{ tag: 'call', P: A(pol(160, 13, 1.3)), L: A(pol(160, -4, 7.5)), drift: DF, ease: 'out', beats: [B.crane('reached', 10, { dur: 0.8 })] },
    { at: 'to', tag: 'dan', P: A(c(-0.8, 1.9, -3.0)), L: A(c(0, 1.7, 0)), dis: 0.15, drift: D0, ease: 'out', push: 0.1 }];
  shot(27, (tag, lt, T0) => { vlook(c(0, 2, 0)); ring(lt, { up: T0 > W(27, 'reached') - 0.2 ? 1 : 0.4, n: 30, r: 3.6, face: 'call' });
    S('dan', C, 0.15, { t: lt, face: T0 > W(27, 'safe') ? 'happy' : 'sad' }); });
  // ---- Mom + Daniel hand in hand (28) / the bracelet (29) / "Mom?" (30) / the hug (31)
  const MOMP = c(0, 0, 1.7), DANP = C.clone();
  const handInHand = (lt, o = {}) => { S('mom', MOMP, faceTo(MOMP, DANP) + (o.turn || 0), { t: lt, face: o.mf || 'cry_smile', calm: true }); SET.bracelet('mom');
    S('dan', DANP, faceTo(DANP, MOMP), { t: lt, face: o.df || 'shock', calm: true });
    const a = CH.mom.P.ArmL.getWorldPosition(v3(0, 0, 0)), b = CH.dan.P.ArmR.getWorldPosition(v3(0, 0, 0)), mid = a.clone().lerp(b, 0.5); mid.y = Math.min(a.y, b.y) - 0.55;
    const hd = SET.reach2 ? SET.reach2('dan', 'ArmR', mid.clone().add(v3(0, -0.07, 0))) : SET.reach('dan', 'ArmR', mid);
    (SET.reach2 || SET.reach)('mom', 'ArmL', hd.clone().add(v3(0, 0.5 * CH.dan.sc + 0.5 * CH.mom.sc + 0.03, 0))); };
  // S44 line 28 (88.67-90.79) "Then one hand held mine longer than the rest." over Mom's shoulder (her face not shown), the others' hands drop away
  SUB[28] = [{ tag: 'hold', P: A(c(1.2, 2.6, 4.4)), L: A(c(0, 1.5, 0.6)), drift: D0, ease: 'out', beats: [B.push('longer', 0.82, 0.8)] }];
  shot(28, (tag, lt, T0) => { vlook(c(0, 1.5, 1), 3, v3(1.5, 2.5, -2.5)); handInHand(lt, { df: 'shock' }); ring(lt, { up: 1 - clamp((T0 - W(28, 'held')) / 0.8), n: 22, r: 3.8, a0: 0.9, arc: 0.7, face: 'happy' }); });
  // S45 line 29 (90.79-92.30) "It had a yellow bracelet." Mom's forearm raised toward Daniel in a MEDIUM, CRASH-IN 5 on "bracelet"
  SUB[29] = [{ tag: 'brace', P: A(c(-1.6, 2.6, -1.9)), L: A(c(0.05, 2.15, 1.05)), drift: D0, ease: 'out', beats: [B.crashIn('bracelet', 0.6, { lead: -0.06 })] }];
  shot(29, (tag, lt) => { vlook(c(0, 2, 1), 3, v3(-1.5, 2.2, -2.2)); S('mom', MOMP, faceTo(MOMP, DANP), { t: lt, face: 'cry_smile', calm: true }); SET.aim('mom', 'ArmL', 1.35, 0, 0.05); SET.bracelet('mom');
    S('dan', DANP, faceTo(DANP, MOMP), { t: lt, face: 'gasp', calm: true }); });
  // S46 line 30 (92.30-93.51) "Mom?" over Mom's shoulder onto Daniel's face (gasp -> tears)
  SUB[30] = [{ tag: 'mom', P: A(c(1.5, 2.4, 3.5)), L: A(c(-0.25, 1.75, 0)), drift: DR, ease: 'out', push: 0.12 }];
  shot(30, (tag, lt, T0) => { vlook(c(0, 1.8, 0), 3, v3(0.5, 2, -2.5)); handInHand(lt, { df: T0 > W(30, 'mom') + 0.25 ? 'tears' : 'gasp', mf: 'cry_smile' }); });
  // S47 line 31 (93.51-95.95) "She'd been calling my name every single night." the hug, dissolve-free (cut on the sentence), slow orbit
  SUB[31] = [{ tag: 'hug', P: A(c(-2.6, 1.8, -1.0)), L: A(c(0, 1.55, 0.2)), drift: D0, ease: 'inOut', beats: [B.orbit('every', 16, { dur: 1.0 })] }];
  shot(31, (tag, lt) => { vlook(c(0, 1.6, 0), 3, v3(-2, 2.5, -2)); SET.hug('mom', 'dan', C, 0, lt); SET.bracelet('mom'); ring(lt, { n: 20, r: 4.8, face: 'happy' }); });
  // S48 line 32 (95.95-98.17, tstorm, ABOVE) "Then I heard Dad above us, screaming my name." Dad kneeling on the storm branch, Mia on his back
  const dadK = sb.at(0.62), sideRy = Math.atan2(sside.x, sside.z) + PI;
  SUB[32] = [{ tag: 'scream', P: A(st(4.2, 1.6, 0.9, 0.62)), L: A(st(0.4, 0, 1.2, 0.62)), drift: D0, ease: 'out', beats: [B.push('screaming', 0.8, 0.7)] }];
  shot(32, (tag, lt) => { look('tstorm', dadK); rainStorm(dadK); S('dad', dadK.clone().addScaledVector(sside, 0.15), sideRy, { t: lt, face: 'scream', act: [[0, 'crouch', { hold: 0.7 }]], headX: 0.35 });
    SET.ridePiggy('dad', 'mia', lt, { face: 'terror' }); warm(dadK, 6, v3(2.5, 1.8, 1.2)); E.CUR.fill = 1.25; });
  // S49 line 33 (98.17-101.65) "He thought I was gone. He was climbing down after me, still holding Mia." Dad climbs down the
  // tip ladder toward the fog, Mia on his back; crane down with him
  const tl = u => tipLad.at(u);
  SUB[33] = [{ tag: 'climbdown', P: A(tl(0.25).clone().addScaledVector(sside, 4.2).addScaledVector(sd, 2.6).add(v3(0, 0.6, 0))), L: A(tl(0.3)), trk: ['dad', [0, 1.3, 0], 0.7], drift: D0, ease: 'inOut',
    beats: [B.crane('climbing', -12, { dur: 0.9 })] }];
  shot(33, (tag, lt) => { look('tstorm', tl(0.4)); rainStorm(tl(0.4)); SET.climbOn('dad', tipLad, 0.12 + 0.45 * clamp((lt - 0.5) / 2.8), lt, { rider: 'mia', riderFace: 'sad', face: 'scream' }); warm(tl(0.4), 3.2, v3(3, 1, 2.5)); });
  // S50 line 34 (101.65-103.40) "So I yelled up through the fog," Daniel shouting up, low, the ceiling over him, Mom + villagers behind
  // S51 (103.40-104.35) ""DAD! JUMP!"" CRASH-IN 6 on "JUMP" onto his face
  SUB[34] = [{ tag: 'yell', P: A(c(1.4, 0.7, -4.6)), L: A(c(0, 4.0, 0)), drift: D0, ease: 'out', beats: [B.crane('fog', 6, { dur: 0.7 })] },
    { at: 'dad', tag: 'jump', P: A(c(0.6, 1.4, -2.6)), L: A(c(0, 2.05, 0)), drift: D0, ease: 'out', beats: [B.crashIn('jump', 0.5, { lead: -0.06 })], dof: true }];
  shot(34, (tag, lt) => { vlook(c(0, 2, 0), 3.2, v3(0.8, 1.5, -3)); SET.yellUp('dan', C, 0, lt); S('mom', c(-1.4, 0, 2.2), 0.3, { t: lt, face: 'worried', headX: -0.5 }); SET.bracelet('mom');
    ring(lt, { n: 18, r: 5.2, a0: 2.2, arc: 0.5, face: 'worried', headX: -0.5 }); });
  // S52 line 35 (104.35-106.50, ABOVE) "He couldn't see us. He only heard my voice." Dad on the lowest rungs, looking down into the fog
  SUB[35] = [{ tag: 'rungs', P: A(tl(0.85).clone().addScaledVector(sside, 3.4).addScaledVector(sd, 1.8).add(v3(0, -0.6, 0))), L: A(tl(0.8).clone().add(v3(0, 0.6, 0))), drift: DR, ease: 'out', beats: [B.push('voice', 0.85, 0.7)] }];
  shot(35, (tag, lt) => { look('tstorm', tl(0.8)); rainStorm(tl(0.8), 0.7); SET.climbOn('dad', tipLad, 0.8, lt, { rider: 'mia', riderFace: 'sad', face: 'worried', still: true, headX: 0.5 }); warm(tl(0.8), 3.2, v3(3, 0.5, 2.5)); });
  // S53 line 36 (106.50-107.54, ABOVE) "And he jumped." from above: Dad lets go and drops into the fog with Mia
  const TJ = W(36, 'jumped');
  SUB[36] = [{ tag: 'jump', P: A(tl(0.55).clone().addScaledVector(sside, 2.4).addScaledVector(sd, 1.6).add(v3(0, 1.8, 0))), L: A(tl(1.0).clone().add(v3(0, -2.2, 0))), drift: D0, ease: 'out', beats: [B.pullOut(0.05, 1.6, 0, { dur: 0.5 })] }];
  shot(36, (tag, lt, T0) => { look('tstorm', tl(0.9)); rainStorm(tl(0.9), 0.7); const dy = T0 < TJ ? 0 : 6.5 * Math.pow(T0 - TJ, 2);
    SET.climbOn('dad', tipLad, 0.8, lt, { rider: 'mia', riderFace: 'terror', face: 'brave', still: true });
    for (const id of ['dad', 'mia']) { CH[id].g.position.y -= dy; CH[id].g.position.addScaledVector(sd, Math.min(0.8, dy * 0.3)); CH[id].g.updateMatrixWorld(true); }
    warm(tl(0.9), 3, v3(2.5, 1.5, 2.5)); });
  // S54 line 37 (107.54-108.39) "We caught him." Dad in the catchers' arms; S55 (108.39-109.45) "Mom caught Mia." Mom lifts Mia into a hug
  const TALL = ['v4', 'v6', 'v8', 'v11', 'v14', 'v3', 'v13', 'v15'];
  SUB[37] = [{ tag: 'dadcatch', P: A(c(-0.8, 3.9, -4.2)), L: A(c(0, 2.0, 0)), drift: D0, ease: 'out', beats: [B.push('caught', 0.85, 0.6)] },
    { at: 'mom', tag: 'mia', P: A(c(-1.5, 2.3, 1.5)), L: A(c(-2.9, 1.7, 3.6)), drift: D0, ease: 'out', push: 0.1 }];
  shot(37, (tag, lt, T0) => { vlook(c(0, 2, 0));
    doCatch('dad', lt, clamp((T0 - LS(37)) / 0.3), { catchers: TALL, face: 'tired' });
    const mp = c(-3.2, 0, 4.0); SET.hug('mom', 'mia', mp, faceTo(mp, c(0, 0, 0)), lt, { lift: true }); SET.bracelet('mom');
    S('dan', c(-0.3, 0, 3.7), faceTo(c(-0.3, 0, 3.7), c(0, 0, 0)), { t: lt, face: 'happy' }); });
  // S56 line 38 (109.45-111.97) "That night, Dad finally slept." dissolve: Dad asleep on the grass by the picnic table, Mia + Mom kneeling by him
  const PIC = M.Picnic, sleepP = PIC.clone().add(v3(2.6, 0, -1.4));
  SUB[38] = [{ tag: 'sleep', P: A(sleepP.clone().add(v3(1.6, 2.6, -3.0))), L: A(sleepP.clone().add(v3(0, 0.4, 0))), dis: 0.18, drift: DR, ease: 'inOut', push: 0.15 }];
  shot(38, (tag, lt) => { vlook(sleepP, 3, v3(1.2, 2.2, -2)); SET.lieAlong('dad', sleepP.clone().setY(0.5 * CH.dad.sc + 0.02), v3(1, 0, 0), lt, { face: 'closed' });
    S('mia', sleepP.clone().add(v3(0.2, 0, -1.2)), faceTo(sleepP.clone().add(v3(0.2, 0, -1.2)), sleepP), { t: lt, face: 'happy', act: [[0, 'crouch', { hold: 0.7 }]] });
    S('mom', sleepP.clone().add(v3(-0.9, 0, -1.5)), faceTo(sleepP.clone().add(v3(-0.9, 0, -1.5)), sleepP), { t: lt, face: 'happy', act: [[0, 'crouch', { hold: 0.7 }]] }); SET.bracelet('mom');
    S('dan', sleepP.clone().add(v3(1.9, 0, 1.4)), faceTo(sleepP.clone().add(v3(1.9, 0, 1.4)), sleepP), { t: lt, face: 'happy' }); });
  // S57 line 39 (111.97-114.54) "Now Mia and Dad live down here with Mom. Forever." the four in front of a village house; pull-out on "Forever"
  const VH = M.VillageHome, vhOut = C.clone().sub(VH).setY(0).normalize(), vhSide = v3(-vhOut.z, 0, vhOut.x), fam = k => VH.clone().addScaledVector(vhOut, 2.4).addScaledVector(vhSide, k);
  SUB[39] = [{ tag: 'family', P: A(fam(0.2).addScaledVector(vhOut, 6.2).add(v3(0, 1.8, 0))), L: A(fam(0.2).add(v3(0, 1.6, 0))), drift: D0, ease: 'out', beats: [B.pullOut('forever', 1.8, 8, { dur: 0.8 })] }];
  shot(39, (tag, lt) => { vlook(fam(0), 3, vhOut.clone().multiplyScalar(3).add(v3(0, 2.5, 0))); const ry = faceTo(fam(0), fam(0).addScaledVector(vhOut, 5));
    S('dad', fam(-1.9), ry, { t: lt, face: 'happy' }); S('mia', fam(-0.6), ry, { t: lt + 1, face: 'happy', act: [[0, 'hello']] });
    S('mom', fam(0.75), ry, { t: lt + 2, face: 'happy' }); SET.bracelet('mom'); S('dan', fam(2.1), ry, { t: lt + 3, face: 'happy' }); });
  // S58 line 40 (114.54-117.64) "And me? Every night, I stand under the fog with my hands up." dissolve: Daniel alone in the square at
  // night, the arms come up on "hands", crane up to the ceiling
  SUB[40] = [{ tag: 'alone', P: A(c(-1.0, 1.5, -4.6)), L: A(c(0, 1.9, 0)), dis: 0.15, drift: D0, ease: 'out', beats: [B.pullOut('stand', 2.2, 12, { dur: 0.8 }), { at: 'fog', tilt: 14, dur: 0.8, ease: 'inOut' }] }];
  shot(40, (tag, lt, T0) => { vlook(c(0, 2, 0), 3, v3(-1, 2.2, -3)); SET.handsUp('dan', C, 0, lt, { k: clamp((T0 - W(40, 'hands') + 0.1) / 0.4), face: 'brave' }); });
  // S59 line 41 (117.64-120.69, tnight ABOVE) "Because somewhere up there, a kid is holding on too tight." a kid clinging under the storm branch
  SUB[41] = [{ tag: 'kid', P: A(st(3.6, 0.2, -1.6, 0.7)), L: A(st(0, 0, -1.6, 0.7)), drift: D0, ease: 'out', beats: [B.push('tight', 0.82, 0.8)] }];
  shot(41, (tag, lt) => { const p = sb.at(0.7); look('tnight', p); SET.cling('x4', sb, 0.7, lt); warm(p, 3, v3(3, -0.5, 1.5)); });
  // S60 line 42 (120.69-123.85) "Jump. I'll catch you." Daniel under the ceiling, arms up, looking into the lens; CRASH-IN 7 on "catch"
  SUB[42] = [{ tag: 'end', P: A(c(0.2, 1.3, -4.4)), L: A(c(0, 2.2, 0)), drift: D0, ease: 'out', beats: [B.crashIn('catch', 0.55, { lead: -0.06 })] }];
  shot(42, (tag, lt) => { vlook(c(0, 2, 0), 3.2, v3(0.4, 2, -3)); SET.handsUp('dan', C, 0, lt, { face: 'happy', look: 'cam' }); });
}
