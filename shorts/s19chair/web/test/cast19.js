// s19 CAST CHECK (cast part): line-ups, faces, dressing and pose sheets for web/story/cast19.js on the s19 square (world19, built
// by sets.js). Fixed lenses replace lines 0..37. Run:  TEST=cast19 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Contact / clash checks print 'CHK <view> ...' (console.warn).
export default function (E, T) {
  const { v3, PI, look, S, SET, CH, THREE, cam } = E;
  const tw = SET.tw;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? 0).toFixed(3)}`).join(' ') : 'clear';
  const feet = ids => ids.map(id => { const c = CH[id]; const p = c.g.position; return id + ' ' + (SET.footY(id) - SET.gy(p.x, p.z)).toFixed(3); }).join(' ');
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 });
  // test-only stand-ins (the chairs part builds the real chairs): seat blocks
  const blocks = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M(0xb0402e)); m.visible = false; E.world.add(m); return m; });
  let nb = 0; const block = (top, w, d, ry = 0, col) => { const m = blocks[nb++]; m.visible = true; const g = SET.gy(top.x, top.z); m.position.set(top.x, g, top.z); m.scale.set(w, top.y - g, d); m.rotation.set(0, ry, 0); if (col) m.material.color.set(col); return m; };
  const V = (i, lk, fn, o = {}) => { const SB = { tag: 'c19', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0 };
    T.SHOTS[i] = (u, tt) => { nb = 0; for (const b of blocks) b.visible = false; if (SET.night19) SET.night19(o.night || 0); const r = fn(tt, u) || {}; look(lk, v3(...(r.L || SB.L)));
      SB.P = r.P; SB.L = r.L; delete SB.P1; delete SB.L1; cam(); };
    T.SUB[i] = [SB]; };
  const arr = p => p.toArray();
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const frameOn = (ids, az = 0, el = 8, fill = 0.62, extra) => { const b = new THREE.Box3(); for (const id of ids) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    if (extra) for (const p of extra) b.expandByPoint(p);
    const c = b.getCenter(v3()), sz = b.getSize(v3()), fv = 85 * PI / 360, fh = Math.atan(Math.tan(fv) * 9 / 16), fl = Math.min(0.95, fill * 1.45);
    const w = Math.hypot(sz.x, sz.z) * 0.8, d = Math.max(sz.y / fl / 2 / Math.tan(fv), w / fl / 2 / Math.tan(fh)) + Math.min(sz.x, sz.z) / 2;
    const a = az * PI / 180, e = el * PI / 180, P = c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
    return { P: arr(P), L: arr(c) }; };
  const faceCam = (ids, az = 0, dist = 1.6) => { const hs = ids.map(head), c = hs.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / hs.length), a = az * PI / 180;
    const spread = hs.length > 1 ? hs[0].distanceTo(hs[hs.length - 1]) : 0; const d = dist + spread * 0.45;
    return { P: arr(c.clone().add(v3(Math.sin(a) * d, 0.05, Math.cos(a) * d))), L: arr(c.clone().add(v3(0, -0.12, 0))) }; };
  // the open cobbles in front of the Big Chair (facing +Z = ry PI = toward the lens at az 0)
  const W = (x, z = 0) => { const p = tw(92 + x, 0, 8 + z); p.y = SET.gy(p.x, p.z); return p; };
  const st = (id, p, ry, t, face = 'normal') => { S(id, p, ry, { t, face, calm: true }); SET.groundFeet(id); };
  const LINE = [['tman', -4.6], ['drv', -3.3], ['tchr', -2.0], ['dad', -0.6], ['mom', 0.7], ['dan', 1.9], ['mia', 2.9]];
  const IDS = LINE.map(l => l[0]);
  const lineup = (t, ry, f = {}) => { for (const [id, x] of LINE) st(id, W(x), ry, t + x, f[id] || 'normal'); };
  // 0..2 line-ups
  V(0, 'fday', t => { SET.miaLook({ hair: 'ribbon' }); SET.dad19({ hat: true }); lineup(t, PI); chk(0, 'heights', IDS.map(id => id + ' ' + SET.bodyH(id).toFixed(2)).join(' ')); chk(0, 'feet', feet(IDS)); return frameOn(IDS, 0, 5, 0.85); });
  V(1, 'fday', t => { SET.miaLook({ hair: 'ribbon' }); SET.dad19({ hat: true }); lineup(t, 0); return frameOn(IDS, 0, 6, 0.85); });
  V(2, 'fday', t => { SET.miaLook({ hair: 'loose', badge: true }); SET.dad19({ hat: false, ribbon: true, lint: true }); lineup(t, PI + 0.6); return frameOn(['dad', 'mom', 'dan', 'mia'], 25, 5, 0.85); });
  // 3 the band + the mailman
  const BAND = [['b1', 'snare', -2.4], ['b2', 'bass', -1.2], ['b3', 'trumpet', 0], ['b4', 'tuba', 1.3], ['b5', 'trumpet', 2.5]];
  V(3, 'fday', t => { for (const [id, k, x] of BAND) SET.bandPlay(id, W(x, -1), PI, k, t + x); st('mail', W(3.8, -0.6), PI - 0.3, t); return frameOn(['b1', 'b2', 'b3', 'b4', 'b5', 'mail'], 0, 5, 0.85); });
  V(4, 'fday', t => { for (const [id, k, x] of BAND.slice(0, 3)) SET.bandPlay(id, W(x, -1), PI + 0.5, k, t + x); return frameOn(['b1', 'b2', 'b3'], 30, 8, 0.7); });
  // 5 pajamas + nightcaps (night)
  const PJ = ['v0', 'v1', 'v2', 'v3', 'v28', 'gma', 'mom', 't1'].filter(id => CH[id]);
  V(5, 'fnight', t => { PJ.forEach((id, k) => { SET.pajamas(id, true); st(id, W(-3.5 + k * 1.0, (k % 2) * 0.6), PI, t + k); }); return frameOn(PJ, 0, 5, 0.85); }, { night: 1 });
  // 6..9 faces
  const pair = (fd, fm, o = {}) => t => { if (o.m) SET.miaLook(o.m); st('dan', W(0.2), PI + 0.2, t, fd); st('mia', W(1.2), PI - 0.25, t + 1, fm); return faceCam(['dan', 'mia'], 0, 1.05); };
  V(6, 'fday', pair('narrow', 'offended', { m: { hair: 'ribbon' } })); V(7, 'fday', pair('flat', 'yawn', { m: { hair: 'loose' } })); V(8, 'fday', pair('pant', 'cheer', { m: { hair: 'loose', badge: true } }));
  V(9, 'fnight', pair('reflect', 'happy', { m: { hair: 'loose' } }), { night: 1 });
  // 10..12 Daniel's hair under gold / night / sunrise (3/4 close)
  const danC = t => { st('dan', W(0), PI + 0.5, t, 'brave'); return faceCam(['dan'], 35, 1.0); };
  V(10, 'fgold', danC); V(11, 'fnight', danC, { night: 1 }); V(12, 'fsun', danC);
  // 13 Dad: hard hat + boots + bags (gold); 14 Dad at the end: ribbon + lint (sunrise)
  V(13, 'fgold', t => { SET.dad19({ hat: true }); SET.carryBags('dad', W(0), PI - 0.4, t, { face: 'tired' }); return frameOn(['dad'], 20, 6, 0.7); });
  V(14, 'fsun', t => { SET.dad19({ hat: false, ribbon: true, lint: true }); st('dad', W(0), PI - 0.5, t, 'happy'); return faceCam(['dad'], 0, 1.45); });
  // 15 THE HOOK: the tired man lowering onto a seat (k 0.85); 16 Mia yawns + Dad asleep standing at the table (face in the plate)
  V(15, 'fday', t => { const seat = W(0, -0.45); seat.y += 0.55; block(seat, 0.9, 0.9); const r = SET.midSit('tman', seat, PI, 0.85, t); chk(15, 'midSit', { gap: +r.gap.toFixed(3), th: +r.th.toFixed(2) }); chk(15, 'feet', feet(['tman'])); return frameOn(['tman'], 70, 6, 0.55); });
  V(16, 'fday', t => { SET.yawn('mia', W(-1.2), PI, 1, t); const plate = W(1.2, 0.75); plate.y += 1.0; block(plate, 1.2, 0.8, 0, 0x8a6a4a); SET.dad19({ hat: true });
    const r = SET.asleepStand('dad', W(1.2, -0.3), PI, 1, t, { plate }); chk(16, 'face-plate', +(r.face.y - plate.y).toFixed(3)); chk(16, 'feet', feet(['mia', 'dad'])); return frameOn(['mia', 'dad'], 60, 8, 0.8); });
  // 17 jelly legs (two times); 18 THE CATCH an inch above the cushion
  V(17, 'fday', t => { SET.jelly('dan', W(-0.6), PI, t); SET.jelly('tman', W(1.0), PI, t + 0.37, { dist: t * 0.8 }); chk(17, 'feet', feet(['dan', 'tman'])); return frameOn(['dan', 'tman'], 15, 5, 0.8); });
  V(18, 'fday', t => { SET.miaLook({ hair: 'ribbon' }); const seat = W(0, -0.3); seat.y += 0.5; block(seat, 0.62, 0.62); const r = SET.catchUnder('dan', 'mia', seat, PI, 1, t, { check: 1 });
    chk(18, 'catch', { gap: +r.gap.toFixed(3), err: +r.err.toFixed(3), clash: clashS(r.clash) }); chk(18, 'feet', feet(['dan', 'mia'])); return frameOn(['dan', 'mia'], 115, 6, 0.6); });
  // 19 Mia's happy flip (mid spin); 20 the 3-person tug of war
  V(19, 'fday', t => { SET.miaLook({ hair: 'loose' }); const c = W(0, 0.7); c.y += 0.5; const r = SET.flipSpin('mia', c, PI, 0.5, t); chk(19, 'flip', { err: +r.err.toFixed(3), lift: +r.lift.toFixed(3), ang: +r.angle.toFixed(2) });
    const m = block(r.pivot.clone().setY(r.pivot.y + 0.12), 0.72, 0.55, PI, 0xb0402e); m.position.y = r.pivot.y - 0.12; m.scale.y = 0.24; m.rotation.set(0, PI, 0); m.rotateX(r.angle * 0.5);
    chk(19, 'feet', feet(['mia'])); return frameOn(['mia'], 55, 8, 0.7, [r.L, r.R]); });
  V(20, 'fgold', t => { SET.dad19({ hat: true }); const r = SET.tug('dad', 'dan', 'mia', W(-1.4), PI / 2, 0.45, t, { check: 1 }); chk(20, 'tug', clashS(r.clash)); chk(20, 'feet', feet(['dad', 'dan', 'mia'])); chk(20, 'pos', [r.pd, r.pm].map(p => p ? p.toArray().map(x => +x.toFixed(2)) : null)); return frameOn(['dad', 'dan', 'mia'], 0, 6, 0.6); });
  // 21 Mia holds the hat (on the floor) + the boot left behind; 22 sneak; 23 back to back
  V(21, 'fnight', t => { SET.miaLook({ hair: 'loose' }); SET.holdHat('mia', W(0), PI, t, { floor: true }); SET.bootProp(W(1.0, 0.4), 0.6, { side: true }); return frameOn(['mia'], 10, 12, 0.7, [W(1.3, 0.6)]); }, { night: 1 });
  V(22, 'fnight', t => { SET.miaLook({ hair: 'loose' }); SET.sneak('dan', W(-0.5), PI / 2, t * 0.6, t); SET.sneak('mia', W(-1.4, 0.4), PI / 2, t * 0.6, t + 0.4); return frameOn(['dan', 'mia'], 10, 6, 0.8); }, { night: 1 });
  V(23, 'fnight', t => { SET.miaLook({ hair: 'loose' }); const r = SET.backToBack('dan', 'mia', W(0), PI / 2, t, { check: 1 }); chk(23, 'b2b', { gap: +r.gap.toFixed(3), clash: clashS(r.clash) }); return frameOn(['dan', 'mia'], 0, 6, 0.75); }, { night: 1 });
  // 24 knees buckle, held up; 25 heave (team on a leg)
  V(24, 'fnight', t => { SET.miaLook({ hair: 'loose' }); const r = SET.buckleHold('dan', 'mia', W(0), PI, 0.8, t, { check: 1 }); chk(24, 'buckle', { err: +r.err.toFixed(3), clash: clashS(r.clash) }); chk(24, 'feet', feet(['dan', 'mia'])); return frameOn(['dan', 'mia'], 60, 6, 0.65); }, { night: 1 });
  V(25, 'fnight', t => { const g = W(0, -1.5); g.y += 0.9; const leg = block(g.clone().setY(g.y + 0.8), 0.9, 0.9, 0, 0x6a4020); const out = [];
    [['dan', -1.6], ['mom', 0], ['v0', 1.6]].forEach(([id, a], k) => { const d = v3(Math.sin(a), 0, Math.cos(a)), gp = g.clone().addScaledVector(d, 0.45).add(v3(0, -0.12 * k, 0)); const r = SET.heave(id, gp, Math.atan2(d.x, d.z), 0.8, t + k, { leg: [gp.clone().setY(g.y - 0.9), gp.clone().setY(g.y + 0.7)] }); out.push(id + ':' + r.err.toFixed(3)); });
    chk(25, 'team', clashS([...SET.clash('dan', 'mom', { tol: 0.01 }), ...SET.clash('mom', 'v0', { tol: 0.01 })]));
    chk(25, 'heave', out.join(' ')); chk(25, 'feet', feet(['dan', 'mom', 'v0'])); return frameOn(['dan', 'mom', 'v0'], 140, 8, 0.6); }, { night: 1 });
  // 26 tumble out (mid-air + sitting up); 27 the group hug
  V(26, 'fsun', t => { const A = W(-1.5, -1.5); A.y += 1.4; SET.tumbleOut('dan', A, W(1.5, 1), 0.4, t); SET.tumbleOut('b1', A, W(-1.0, 1.2), 0.9, t); return frameOn(['dan', 'b1'], 10, 6, 0.8); });
  V(27, 'fsun', t => { SET.miaLook({ hair: 'loose' }); SET.dad19({ ribbon: true, lint: true }); const r = SET.groupHug('dad', 'dan', 'mia', W(0), PI, t, { check: 1 }); chk(27, 'hug', clashS(r.clash)); return frameOn(['dad', 'dan', 'mia'], 110, 8, 0.75); });
  // 28 sitting on flat bottoms + Grandma lying on a flipped couch; 29 Grandma asleep on her broom + the teacher, arms folded
  V(28, 'fsun', t => { const s1 = W(-1.2, 0); s1.y += 0.48; block(s1, 0.8, 0.8); SET.sitFlat('dad', s1, PI, t, { lap: { on: 'mia' } });
    const s2 = W(0.4, 0); s2.y += 0.48; block(s2, 0.7, 0.7); SET.sitFlat('dan', s2, PI, t);
    const c3 = W(2.6, 0); c3.y += 0.42; block(c3, 2.4, 0.9, PI / 2, 0x5a7aa0); SET.lieFlat('gma', c3.clone().add(v3(0, 0.3, 0)), v3(0, 0, 1).applyAxisAngle(v3(0, 1, 0), PI / 2), c3.y, t);
    chk(28, 'clash', clashS(SET.clash('dad', 'mia', { tol: 0.01 }))); return frameOn(['dad', 'dan', 'gma'], 0, 10, 0.85); });
  V(29, 'fday', t => { SET.broomSleep('gma', W(-0.8), PI - 0.3, t); SET.foldArms('tchr', W(0.9), PI + 0.3, t, { sigh: 1 }); chk(29, 'self', 'gma ' + clashS(SET.selfClash('gma')) + ' tchr ' + clashS(SET.selfClash('tchr'))); return frameOn(['gma', 'tchr'], 15, 6, 0.75); });
  // 30 driver standing at a stand-in wheel + Mia reaching up on a stool (badge); 31 one leg + point + knuckles
  V(30, 'fday', t => { const wh = W(-0.9, 0.55); wh.y += 1.15; const r = SET.standDrive('drv', W(-0.9), PI, wh, t); chk(30, 'drive', +r.err.toFixed(3));
    const stl = W(1.0, 0); stl.y += 0.5; block(stl, 0.55, 0.55); SET.miaLook({ hair: 'loose', badge: true }); SET.reachUp('mia', stl, PI, stl.clone().add(v3(0.1, 1.9, 0.35)), t, { gy: () => stl.y, twitch: t - 0.05 });
    return frameOn(['drv', 'mia'], 25, 6, 0.8); });
  V(31, 'fday', t => { SET.oneLeg('dan', W(-1.3), PI, t); SET.point19('tchr', W(0), PI, W(3, 3).add(v3(0, 1.5, 0)), t); SET.knuckles('mia', W(1.2), PI, t); return frameOn(['dan', 'tchr', 'mia'], 0, 6, 0.85); });
  // 32 the props: hat on the floor, tipped hat, boot, a sneaker, the bow, the dog
  V(32, 'fday', t => { SET.hatProp(W(-1, 0.4), 0.3); SET.hatProp(W(-0.3, 0.6), 1.2, { tip: 1.4 }); SET.bootProp(W(0.4, 0.5), -0.4); SET.shoeProp('tman', W(1.0, 0.6), 0.5);
    const b = W(1.6, 0.4); b.y += 0.2; SET.bowProp(b, new THREE.Quaternion()); SET.dog19(W(0.3, -0.6), PI - 0.6, t);
    return { P: arr(W(0.3, 3.0).add(v3(0, 1.4, 0))), L: arr(W(0.3, 0).add(v3(0, 0.2, 0))) }; });
  // 33 hat back on Dad (k 0.6) + coins; 34 Mia's back (bow + pigtails) close; 35 Mia loose hair 3/4 close + side
  V(33, 'fsun', t => { SET.dad19({ ribbon: true, lint: true }); SET.kneel('dad', W(0), PI, 1, t, { face: 'happy' }); st('mia', W(0.2, 0.8), 0, t, 'cheer'); SET.miaLook({ hair: 'loose' }); SET.hatOnto('mia', 'dad', 0.6, t);
    SET.showCoins('mom', W(1.6), PI - 0.4, t); return frameOn(['dad', 'mia', 'mom'], 40, 8, 0.8); });
  V(34, 'fday', t => { SET.miaLook({ hair: 'ribbon' }); st('mia', W(0), 0.4, t, 'happy'); return faceCam(['mia'], 20, 0.9); });
  V(35, 'fday', t => { SET.miaLook({ hair: 'loose' }); st('mia', W(0), PI + 0.9, t, 'happy'); return faceCam(['mia'], 0, 0.9); });
  // 36 the teacher + driver + tired man close; 37 band close faces
  V(36, 'fday', t => { st('tchr', W(-0.6), PI + 0.25, t, 'sigh'); st('drv', W(0.6), PI - 0.25, t + 1, 'doze'); return faceCam(['tchr', 'drv'], 0, 1.4); });
  V(37, 'fday', t => { SET.bandPlay('b3', W(-0.5), PI + 0.3, 'trumpet', t); SET.bandPlay('b1', W(0.6), PI - 0.3, 'snare', t, { dazed: 1 }); return faceCam(['b3', 'b1'], 0, 1.5); });
}
