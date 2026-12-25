// s17 CAST REVIEW 2 (cast + poses on the real #17 sets, from the angles docs/STAGING.md uses). Fixed lenses replacing lines
// 0..N. Run:  TEST=rev17c STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Each shot = one STAGING beat (the line number in the comment). Contact checks print 'RCHK <shot> ...' (console.warn).
export default function (E, T) {
  const { v3, PI, look, S, SET, CH, THREE, cam } = E;
  const st = SET.st, MAP = SET.MAP;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`RCHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? 0).toFixed(3)}`).join(' ') : 'clear';
  const V = (i, lk, fn) => { const SB = { tag: 'r17', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0 };
    T.SHOTS[i] = (u, tt) => { const r = fn(tt, u) || {}; look(lk, v3(...(r.L || SB.L))); SB.P = r.P; SB.L = r.L; delete SB.P1; delete SB.L1; cam(); };
    T.SUB[i] = [SB]; };
  const A = p => p.toArray();
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  // camera at P looking at L (world v3s)
  const lens = (P, L) => ({ P: A(P), L: A(L) });
  const B = (x, y, z) => v3(MAP.Bedroom.x + x, MAP.Bedroom.y + y, MAP.Bedroom.z + z);
  const RY = () => SET.gy(MAP.Bedroom.x - 5, MAP.Bedroom.z);
  const Bf = (x, z) => B(x, 0, z).setY(RY());
  const KF = () => MAP.KitchenFloor.clone();
  const stand = (id, p, ry, t, face, o = {}) => { S(id, p, ry, { t, face, calm: true, ...o }); SET.groundFeet(id, o.gy || SET.gy); return CH[id]; };
  const fwd = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));

  // 0 (line 3) bedroom MS two-shot: Daniel waves at the lens, Mia beside him; the fireplace + beds behind
  V(0, 'kroom', t => { SET.waveBye('dan', Bf(-5.4, -1.2), PI, t); SET.groundFeet('dan', SET.gy); stand('mia', Bf(-6.5, -1.0), PI - 0.15, t, 'happy');
    return lens(B(-5.9, 1.55, 3.4).setY(RY() + 1.55), B(-5.9, 1.05, -1.1).setY(RY() + 1.05)); });
  // 1 (line 4 'Hic') the crash-in on Mia's jerk (peak), Daniel's shoulder in frame
  V(1, 'kroom', t => { SET.hicStand('mia', Bf(-6.5, -1.0), PI - 0.15, t, [t - 0.07]); stand('dan', Bf(-5.4, -1.2), PI + 0.3, t, 'fright');
    const h = head('mia'); return lens(h.clone().add(v3(0.35, 0.05, 2.1)), h.clone().add(v3(0, -0.35, 0))); });
  // 2 (line 11 'caught') kitchen floor lens: the glass on Daniel's sock foot an inch over the tiles
  const kitchenCatch = (t, o = {}) => { const p = KF().add(v3(-0.6, 0, 0)); const r = SET.footCatch('dan', p, PI / 2, 1, t);
    if (o.mia !== false) { if (o.hic) SET.hicStand('mia', p.clone().add(v3(-0.4, 0, -1.3)), PI * 0.8, t, [t - 0.07]); else stand('mia', p.clone().add(v3(-0.4, 0, -1.3)), PI * 0.8, t, 'scared'); }
    if (SET.kitchen && SET.kitchen.glass) SET.kitchen.glass(t, o.K ? o.K(r) : { hand: r.top, slip: t - 1, caught: t - 0.5, foot: r.top, footQ: r.q });
    return { r, p }; };
  V(2, 'kroom', t => { const { r, p } = kitchenCatch(t); chk(2, 'foot top', +(r.top.y - p.y).toFixed(3)); chk(2,'pos',{p:A(p),dan:A(CH.dan.g.position),mia:A(CH.mia.g.position),kf:A(MAP.KitchenFloor),k0:A(MAP.Kitchen)}); return lens(p.clone().add(v3(-2.3, 0.4, 1.9)), p.clone().add(v3(-0.5, 0.45, 0))); });
  // 3 (line 12) the hiccup knocks it off: wide, Mia jerks, the glass in the air
  V(3, 'kroom', t => { const { p } = kitchenCatch(t, { hic: true, K: r => ({ hand: r.top, slip: t - 2, caught: t - 1.5, foot: r.top, footQ: r.q, flip: t - 0.2, smash: t + 0.3 }) });
    return lens(p.clone().add(v3(-3.2, 1.3, 2.4)), p.clone().add(v3(-0.4, 0.8, -0.5))); });
  // 4 (line 13) hold breath: slow push MCU, purple; Daniel counting on his fingers
  V(4, 'kroom', t => { SET.holdBreath('mia', Bf(-6.4, -1.0), PI - 0.1, 0.85, t); SET.countFingers('dan', Bf(-5.3, -1.2), PI + 0.35, t, { n: 3 });
    const h = head('mia'); return lens(h.clone().add(v3(0.55, 0.15, 2.0)), h.clone().add(v3(0.35, -0.3, 0))); });
  // 5 (line 14 'HIC!') the burst crash-in
  V(5, 'kroom', t => { SET.burst('mia', Bf(-6.4, -1.0), PI - 0.1, 0.1, t); const h = head('mia'); return lens(h.clone().add(v3(0.1, 0.0, 2.6)), h.clone().add(v3(0, -0.45, 0))); });
  // 6 (line 15 'jumped') from behind Mia, the wardrobe in frame, Daniel landing in the mask (RAAH)
  V(6, 'kroom', t => { SET.bedroom && SET.bedroom.closet(1); const Cp = MAP.Closet.clone().setY(RY()), Bp = Cp.clone().add(v3(0.4, 0, -1.4));
    SET.maskJump('dan', Cp, Bp, 0.95, t); stand('mia', Bf(-8.3, 1.4), PI + 0.3, t, 'terror');
    return lens(Bf(-7.6, -1.2).add(v3(0, 1.4, 0)), Cp.clone().add(v3(0, 1.1, 0))); });
  // 7 (line 15) the leap mid-air (3/4)
  V(7, 'kroom', t => { SET.bedroom && SET.bedroom.closet(1); const Cp = MAP.Closet.clone().setY(RY()), Bp = Cp.clone().add(v3(0.4, 0, -1.4));
    SET.maskJump('dan', Cp, Bp, 0.4, t); stand('mia', Bf(-8.3, 1.4), 0.3, t, 'scared');
    return lens(Bf(-5.6, 0.4).add(v3(0, 1.5, 0)), Cp.clone().add(v3(0.2, 1.1, -0.7))); });
  // 8 (line 16) giggle behind her hand: push on Mia (MS)
  V(8, 'kroom', t => { const r = SET.giggle('mia', Bf(-6.4, -1.0), PI - 0.1, t, { gigs: [t - 0.1] }); stand('dan', Bf(-5.1, -1.3), PI + 0.5, t, 'happy'); SET.mask('dan', true);
    chk(8, 'giggle err', +r.err.toFixed(3)); const h = head('mia'); return lens(h.clone().add(v3(0.4, 0.1, 2.3)), h.clone().add(v3(0.2, -0.4, 0))); });
  // 9 (line 18 'Hic. THUMP.') Mia jerks, Daniel looks up at the ceiling
  V(9, 'kroom', t => { SET.hicStand('mia', Bf(-6.4, -1.0), PI - 0.1, t, [t - 0.07]); S('dan', Bf(-5.3, -1.2), PI + 0.3, { t, face: 'fright', calm: true, headX: 0.45 }); SET.groundFeet('dan', SET.gy);
    return lens(B(-5.9, 1.2, 2.6).setY(RY() + 1.2), B(-5.9, 1.3, -1.1).setY(RY() + 1.3)); });
  // 10 (line 20) out of the window with Mia piggyback (from outside, over the porch roof)
  const porchGy = (x, z) => { const h = SET.roomPorch; if (!h) return RY(); const rc = new THREE.Raycaster(v3(x, RY() + 6, z), v3(0, -1, 0)); h.updateMatrixWorld(true); const hit = rc.intersectObject(h, true)[0]; return hit ? hit.point.y : RY() - 2; };
  const climbV = k => t => { SET.bedroom && SET.bedroom.window(1); const sill = MAP.BedroomSill.clone(); const c = SET.climbOut('dan', sill, v3(-1, 0, 0), k, t, { rider: 'mia', gyOut: porchGy });
    chk(10 + k, 'climb clash', clashS(SET.clash('dan', 'mia', { tol: 0.01 }))); return lens(sill.clone().add(v3(-3.6, 0.6, 1.6)), sill.clone().add(v3(-0.4, 0.2, 0))); };
  V(10, 'kroom', climbV(0.5)); V(11, 'kroom', climbV(0.9));
  // 12 (line 21) piggyback run east, low tracking lens on the sidewalk, roofs in the upper half
  V(12, 'knight', t => { const p = st(7, 0, -5.3); const r = SET.piggyRun('dan', 'mia', p, -PI / 2, 3 * t * 1.6, t, { check: true, riderFace: 'scared', face: 'fright' }); chk(12, 'piggy', clashS(r.clash));
    return lens(p.clone().add(v3(-1.2, 0.9, 3.4)), p.clone().add(v3(0.4, 1.9, 0))); });
  // 13 (line 21) the same from 3/4 front
  V(13, 'knight', t => { const p = st(7, 0, -5.3); SET.piggyRun('dan', 'mia', p, -PI / 2, 3 * t * 1.6, t, { riderFace: 'scared', face: 'fright' });
    return lens(p.clone().add(v3(3.2, 1.2, 2.2)), p.clone().add(v3(0, 1.5, 0))); });
  // 14 (line 23) pressed under the bus stop, low wide looking up (roof edge in frame)
  V(14, 'knight', t => { const p = st(24.5, 0, -5.0); SET.freeze('dan', p, PI, t, { rider: 'mia' }); chk(14, 'freeze', clashS(SET.clash('dan', 'mia', { tol: 0.01 })));
    return lens(p.clone().add(v3(0.6, 0.6, 3.2)), p.clone().add(v3(0, 2.0, 0))); });
  // 15 (line 24 'glasses') ECU insert: his eyes huge behind the glasses
  V(15, 'knight', t => { const p = st(24.5, 0, -5.0); SET.freeze('dan', p, PI, t, { rider: 'mia' }); const h = head('dan'); return lens(h.clone().add(v3(0.15, 0.05, 1.15)), h); });
  // 16 (line 25) hand over Mia's mouth, sprinting: low tracking 3/4
  V(16, 'knight', t => { const p = st(29.5, 0, -4.0); const r = SET.frontCarry('dan', 'mia', p, -PI / 2 + 0.3, 3 * t * 1.6, t, { mouth: true, check: true, face: 'fright', riderFace: 'huge' });
    chk(16, 'frontCarry', { err: +r.err.toFixed(3), clash: clashS(r.clash) }); return lens(p.clone().add(v3(3.0, 1.0, 1.4)), p.clone().add(v3(0, 1.5, 0))); });
  V(17, 'knight', t => { const p = st(29.5, 0, -4.0); SET.frontCarry('dan', 'mia', p, -PI / 2 + 0.3, 3 * t * 1.6, t, { mouth: true, face: 'fright', riderFace: 'huge' });
    return lens(p.clone().add(v3(1.4, 1.2, 3.2)), p.clone().add(v3(0, 1.5, 0))); });
  // 18 (line 26) unscrewing the lid (Mia piggy): the screw insert / a wide 3/4
  const hub = () => SET.well.screwTop ? SET.well.screwTop() : st(35, 1.3, -1.5);
  V(18, 'knight', t => { if (SET.well.pose) SET.well.pose({ turns: 1.5, open: 0 }); const c = hub(); const r = SET.crank('dan', c, 0, SET.crankA(0, t, 1, 2.4), t, { rider: 'mia', leftOn: null });
    chk(18, 'crank', { err: +r.err.toFixed(3), clash: clashS(SET.clash('dan', 'mia', { tol: 0.01 })) }); return lens(c.clone().add(v3(2.6, 0.7, 0.9)), c.clone().add(v3(0, 0.4, 0.7))); });
  // 19 (line 27 'ear') over Mia's shoulder... here: the reverse, both faces huge at the well (piggy, frozen)
  V(19, 'knight', t => { const p = st(35, 0, -1.5 + 1.6); SET.freeze('dan', p, 0.2, t, { rider: 'mia', face: 'huge', riderFace: 'huge' }); const h = head('mia'), hd = head('dan');
    return lens(h.clone().lerp(hd, 0.5).add(v3(0.2, -0.1, 0)).addScaledVector(fwd(0.2), 1.9), h.clone().lerp(hd, 0.5).add(v3(0, -0.2, 0))); });
  // 20 (line 29) Mia leans over the rim and hiccups down (seen from the far side of the rim, low)
  V(20, 'knight', t => { if (SET.well.pose) SET.well.pose({ turns: 3, open: 1 }); const W0 = st(35, 0, -1.5), p = W0.clone().add(v3(0, 0, 1.25));
    if (SET.leanOver) { const r = SET.leanOver('mia', p, W0.clone().setY(SET.well.lidAt ? SET.well.lidAt.y : 0.85), t, { hics: [t - 0.07] }); chk(20, 'lean', { th: +r.th.toFixed(2), err: +r.err.toFixed(3) }); } else { SET.hicStand('mia', p, 0, t, [t - 0.07]); SET.bend('mia', 0.6); SET.groundFeet('mia', SET.gy); }
    stand('dan', W0.clone().add(v3(1.1, 0, 1.2)), 0.5, t, 'brave');
    return lens(W0.clone().add(v3(-1.5, 1.3, -0.9)), p.clone().add(v3(0, 0.9, 0))); });
  // 21 (line 32 'slammed') the slam crash-in
  const slamV = k => t => { const c = SET.well.lidAt ? SET.well.lidAt.clone() : st(35, 0.85, -1.5); const r = SET.slamLid('dan', { c, R: 0.84 }, 0, k, t);
    const l = SET.well.lid; if (l) { l.parent.updateMatrixWorld(true); const pinv = l.parent.matrixWorld.clone().invert(); l.position.copy(r.p.clone().applyMatrix4(pinv)); l.quaternion.copy(l.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(r.q)); }
    stand('mia', c.clone().add(v3(-1.4, 0, 1.0)).setY(0), 0.6, t, 'scared'); SET.groundFeet('mia', SET.gy);
    return lens(c.clone().add(v3(1.7, 0.9, -2.3)), c.clone().add(v3(0, 0.5, 0.6))); };
  V(21, 'knight', slamV(0.64));
  // 22 (line 33) by the well: Mia grins + signs 'scared', Daniel laughs (two-shot, slow orbit)
  V(22, 'knight', t => { const W0 = st(35, 0, -1.5); SET.sign('mia', W0.clone().add(v3(-0.5, 0, 1.6)), PI + 0.15, 'scared', t, { face: 'giggle', k: 1 }); stand('dan', W0.clone().add(v3(0.6, 0, 1.6)), PI - 0.25, t, 'happy');
    const h = head('mia').lerp(head('dan'), 0.5); return lens(h.clone().add(v3(0.3, -0.1, 2.6)), h.clone().add(v3(0, -0.45, 0))); });
  // 23 (line 6) two neighbours signing under a lamp; Mom 'fine'
  V(23, 'knight', t => { SET.signTalk('v4', st(-12.5, 0, -5.4), -PI / 2 - 0.4, t); SET.signTalk('v9', st(-10.3, 0, -5.4), PI / 2 + 0.4, t + 0.3);
    return lens(st(-11.4, 1.6, -2.4), st(-11.4, 1.5, -5.4)); });
  // 24 (line 6) a family tiptoeing in socks
  V(24, 'knight', t => { const x0 = 2 + 0.7 * t; [['dad', 0], ['mom', -1.3], ['dan', -2.6], ['mia', -3.7]].forEach(([id, dx], j) => SET.tiptoe(id, st(x0 + dx, 0, -5.3 + (j % 2) * 0.35), -PI / 2, 0.7 * t + dx, t + j));
    return lens(st(x0 - 1.6, 1.3, -0.6), st(x0 - 1.6, 1.0, -5.3)); });
  // 25 (line 1) the mailman on his porch at dusk: the wind-up (MCU dolly)
  const mp = () => MAP.MailPorch ? MAP.MailPorch.clone() : st(-46.5, 0.45, 9.9);
  const pgy = () => (x, z) => mp().y;
  V(25, 'kdusk', t => { const p = mp(); SET.bigSneeze('mail', p, 0, -0.3, t, { gy: pgy() }); const h = head('mail'); return lens(h.clone().add(v3(0.6, 0.0, -2.2)), h.clone().add(v3(0, -0.4, 0))); });
  V(26, 'kdusk', t => { const p = mp(); SET.bigSneeze('mail', p, 0, 0.06, t, { gy: pgy() }); const h = head('mail'); return lens(h.clone().add(v3(1.0, 0.1, -2.6)), h.clone().add(v3(0, -0.5, 0))); });
  // 27 (line 8) Dad screws the lid on at sunset (the tiny roof in frame)
  V(27, 'kdusk', t => { if (SET.sunset) SET.sunset(true); if (SET.well.pose) SET.well.pose({ turns: 1, open: 0 }); const c = hub(); SET.crank('dad', c, 0, SET.crankA(0, t, 1, 2.4), t, { leftOn: null, face: 'normal' });
    return lens(c.clone().add(v3(2.4, 1.0, -2.8)), c.clone().add(v3(0, 0.6, 0.4))); });
  // 28 (line 9) Dad slaps the lid on (day flash), little Daniel by the well
  V(28, 'kday', t => { const c = SET.well.lidAt ? SET.well.lidAt.clone() : st(35, 0.85, -1.5); const r = SET.slamLid('dad', { c, R: 0.84 }, 0, 0.66, t);
    const l = SET.well.lid; if (l) { l.parent.updateMatrixWorld(true); const pinv = l.parent.matrixWorld.clone().invert(); l.position.copy(r.p.clone().applyMatrix4(pinv)); l.quaternion.copy(l.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(r.q)); }
    return lens(c.clone().add(v3(2.2, 1.2, -3.0)), c.clone().add(v3(0, 0.7, 0.6))); });
  // 29 line-up at night (faces, socks) on the north sidewalk
  V(29, 'knight', t => { [['dad', 1.3], ['mom', 2.7], ['dan', 4.1], ['mia', 5.2], ['mail', 6.6]].forEach(([id, x]) => stand(id, st(x, 0, -5.3), PI, t + x, 'normal'));
    return lens(st(4.0, 1.5, -1.4), st(4.0, 1.3, -5.3)); });
  // 30 socks close (feet on the walk)
  V(30, 'knight', t => { [['dad', 1.3], ['mom', 2.7], ['dan', 4.1], ['mia', 5.2], ['mail', 6.6]].forEach(([id, x]) => stand(id, st(x, 0, -5.3), PI, t + x, 'normal'));
    return lens(st(4.0, 0.7, -2.4), st(4.0, 0.3, -5.3)); });
  // 32 the glass on the sock foot, side close-up
  V(32, 'kroom', t => { const { r, p } = kitchenCatch(t, { mia: false }); return lens(r.top.clone().add(v3(0.3, 0.25, 1.3)), r.top.clone().add(v3(0, 0.1, 0))); });
  // 33 / 34 (line 25) piggyback + his right hand clamped over her mouth (front 3/4, side)
  const pm = az => t => { const p = st(29.5, 0, -4.0); const r = SET.piggyRun('dan', 'mia', p, -PI / 2 + 0.3, 3 * t * 1.6, t, { mouth: true, check: true, face: 'fright', riderFace: 'huge' });
    chk(33 + az, 'piggyMouth', { err: +r.err.toFixed(3), clash: clashS(r.clash) }); const h = head('dan'); const a = (-PI / 2 + 0.3) + az; return lens(h.clone().add(v3(-Math.sin(a) * 2.6, -0.3, -Math.cos(a) * 2.6)), h.clone().add(v3(0, -0.45, 0))); };
  V(33, 'knight', pm(-0.5)); V(34, 'knight', pm(-1.4));
  // 35 the crank (Mia piggy) from across the well (front)
  V(35, 'knight', t => { if (SET.well.pose) SET.well.pose({ turns: 1.5, open: 0 }); const c = hub(); SET.crank('dan', c, 0, SET.crankA(0, t, 1, 2.4), t, { rider: 'mia', leftOn: null });
    return lens(c.clone().add(v3(1.3, 0.5, -2.6)), c.clone().add(v3(0, 0.4, 0.6))); });
  // 30 (overrides the socks close-up above) (line 29) the lean from inside the shaft, looking up at her face (STAGING)
  V(30, 'knight', t => { if (SET.well.pose) SET.well.pose({ turns: 3, open: 1 }); const W0 = st(35, 0, -1.5), p = W0.clone().add(v3(0, 0, 1.25)); const c = W0.clone().setY(SET.well.lidAt ? SET.well.lidAt.y : 0.85);
    SET.leanOver('mia', p, c, t, { hics: [t - 0.07] }); const h = head('mia'); return lens(c.clone().add(v3(0.15, -0.35, 0.05)), h); });
  // 31 the gorilla mask MCU (3/4) in the bedroom
  V(31, 'kroom', t => { stand('dan', Bf(-5.4, -1.2), PI + 0.4, t, 'normal'); SET.mask('dan', true); const h = head('dan'); return lens(h.clone().add(v3(0.7, 0.0, 1.3)), h.clone().add(v3(0, -0.2, 0))); });
}
