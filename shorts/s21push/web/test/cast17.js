// s17 CAST CHECK (cast part): line-ups, faces, dressing and pose sheets for web/story/cast17.js on the real #17 sets (the street
// SET.st, the well SET.well, the bedroom MAP.Bedroom). Fixed lenses replacing lines 0..35. Run:
//   TEST=cast17 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Contact checks print 'CHK <view> ...' (console.warn).
export default function (E, T) {
  const { v3, PI, look, S, SET, CH, THREE, cam } = E;
  const st = SET.st, MAP = SET.MAP;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? 0).toFixed(3)}`).join(' ') : 'clear';
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 });
  // test-only props: a water glass (lathe) and a window sill (box) on the sidewalk
  const glass = (() => { const pts = [[0, 0], [0.07, 0], [0.075, 0.01], [0.085, 0.2], [0.08, 0.2], [0.07, 0.012], [0, 0.012]].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), new THREE.MeshStandardMaterial({ color: 0xd8ecff, roughness: 0.1, transparent: true, opacity: 0.6 }));
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.065, 0.14, 20), new THREE.MeshStandardMaterial({ color: 0x7ab8f0, transparent: true, opacity: 0.55 })); w.position.y = 0.083; g.add(w);
    const o = new THREE.Group(); o.add(g); o.visible = false; E.world.add(o); return o; })();
  const sillBox = (() => { const g = new THREE.Group(); const wall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 0.3), M(0xc8b89a)); wall.position.y = 0.5; g.add(wall);
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.42), M(0xf0ece0)); s.position.y = 1.03; g.add(s); g.visible = false; E.world.add(g); return g; })();
  const props = {};
  const V = (i, lk, fn) => { const SB = { tag: 'c17', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0 };
    T.SHOTS[i] = (u, tt) => { glass.visible = false; sillBox.visible = false; const r = fn(tt, u) || {}; look(lk, v3(...(r.L || SB.L)));
      SB.P = r.P; SB.L = r.L; delete SB.P1; delete SB.L1; cam(); };
    T.SUB[i] = [SB]; };
  const arr = p => p.toArray();
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  // auto lens: the union box of the given characters, seen from azimuth az (deg, 0 = from +Z (the street side), 90 = from +X),
  // elevation el, filling `fill` of the frame height (vertical fov 85)
  const frameOn = (ids, az = 0, el = 8, fill = 0.62, extra) => { const b = new THREE.Box3(); for (const id of ids) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    if (extra) for (const p of extra) b.expandByPoint(p);
    const c = b.getCenter(v3()), sz = b.getSize(v3()), fv = 85 * PI / 360, fh = Math.atan(Math.tan(fv) * 9 / 16), fl = Math.min(0.95, fill * 1.45);
    const w = Math.hypot(sz.x, sz.z) * 0.8, d = Math.max(sz.y / fl / 2 / Math.tan(fv), w / fl / 2 / Math.tan(fh)) + Math.min(sz.x, sz.z) / 2;
    const a = az * PI / 180, e = el * PI / 180, P = c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
    return { P: arr(P), L: arr(c) }; };
  const faceCam = (ids, az = 0, dist = 1.6) => { const hs = ids.map(head), c = hs.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / hs.length), a = az * PI / 180;
    const spread = hs.length > 1 ? hs[0].distanceTo(hs[hs.length - 1]) : 0; const d = dist + spread * 0.9;
    return { P: arr(c.clone().add(v3(Math.sin(a) * d, 0.05, Math.cos(a) * d))), L: arr(c.clone().add(v3(0, -0.12, 0))) }; };
  // the line-up on the north sidewalk in front of our house / E1 (facing the road, +Z)
  const Z = -5.3, LINE = [['v14', -0.4], ['dad', 1.3], ['mom', 3.0], ['dan', 4.6], ['mia', 5.9], ['mail', 7.4], ['v3', 9.1], ['t4', 10.5]];
  const lineup = (t, ry, f = {}) => { for (const [id, x] of LINE) { const p = st(x, 0, Z); S(id, p, ry, { t: t + x, face: f[id] || 'normal', calm: true }); SET.groundFeet(id, SET.gy); } };
  const LX = 5.0;
  const IDS = LINE.map(l => l[0]);
  V(0, 'kday', t => { lineup(t, PI); chk(0, 'heights', ['dan', 'mia', 'dad', 'mom', 'mail'].map(id => id + ' ' + SET.bodyH(id).toFixed(2)).join(' '));
    chk(0, 'gy', [SET.gy(st(4.6, 0, Z).x, st(4.6, 0, Z).z), SET.gy(st(4.6, 0, 0).x, st(4.6, 0, 0).z), SET.gy(st(35, 0, 2).x, st(35, 0, 2).z), K17().roomY].map(x => +x.toFixed(3)));
    return frameOn(IDS.slice(1, 6), 0, 6, 0.5); });
  V(1, 'knight', t => { lineup(t, PI); return frameOn(IDS.slice(1, 6), 0, 6, 0.5); });
  V(2, 'kday', t => { lineup(t, PI * 0.75); return frameOn(IDS.slice(1, 6), 35, 8, 0.5); });
  V(3, 'kday', t => { LINE.forEach(([id, x]) => { S(id, st(33 + x * 0.8, 0, 7.5), 0, { t: t + x, calm: true }); SET.groundFeet(id, SET.gy); }); SET.shoes('mom', true); return frameOn(IDS.slice(1, 6), 0, 10, 0.55); });
  // faces: Daniel + Mia side by side close (Mia on a step so the heads are near level)
  const pair = (t, fd, fm, o = {}) => { const pd = st(4.6, 0, Z), pm = st(5.55, 0.42, Z); S('dan', pd, PI + 0.15, { t, face: fd, calm: true }); SET.groundFeet('dan', SET.gy);
    S('mia', pm, PI - 0.2, { t: t + 1, face: fm, calm: true }); SET.groundFeet('mia', SET.gy); if (o.mia) o.mia(t); return faceCam(['dan', 'mia'], 0, 1.05); };
  V(4, 'kday', t => pair(t, 'fright', 'hic'));
  V(5, 'kday', t => pair(t, 'whisper', 'huge'));
  V(6, 'kday', t => pair(t, 'relief', 'puff', { mia: () => SET.tint('mia', 0.5) }));
  V(7, 'kday', t => pair(t, 'huge', 'puff', { mia: () => SET.tint('mia', 1) }));
  V(8, 'kday', t => pair(t, 'brave', 'giggle'));
  V(9, 'knight', t => { S('dad', st(3.6, 0, Z), PI - 0.25, { t, face: 'happy', calm: true }); S('mom', st(4.9, 0, Z), PI + 0.1, { t, face: 'happy', calm: true }); S('mail', st(6.3, 0, Z), PI + 0.3, { t, face: 'presneeze', calm: true });
    for (const id of ['dad', 'mom', 'mail']) SET.groundFeet(id, SET.gy); return faceCam(['dad', 'mom', 'mail'], 0, 1.3); });
  // the gorilla mask on Daniel: front + 3/4
  V(10, 'kroom', t => { const p = B(-5, 0, 1); S('dan', p, 0, { t, calm: true }); SET.mask('dan', true); SET.groundFeet('dan', SET.gy); return faceCam(['dan'], 180, 1.5); });
  V(11, 'kroom', t => { const p = B(-5, 0, 1); S('dan', p, 0, { t, calm: true }); SET.mask('dan', true); SET.groundFeet('dan', SET.gy); return faceCam(['dan'], 235, 1.5); });
  // bedroom: the closet jump (mid-air, then the RAAH) with Mia in front
  const B = (x, y, z) => v3(MAP.Bedroom.x + x, MAP.Bedroom.y + y, MAP.Bedroom.z + z);
  const closet = () => MAP.Closet ? MAP.Closet.clone() : B(-9, 0, 4.6);
  V(12, 'kroom', t => { const A = closet(), Bp = A.clone().add(v3(0.4, 0, -1.6)); A.y = Bp.y = K17().roomY; SET.maskJump('dan', A, Bp, 0.4, t); S('mia', B(-8.0, 0, 1.2).setY(K17().roomY), PI * 0.8, { t, face: 'scared', calm: true });
    return frameOn(['dan', 'mia'], 160, 6, 0.6); });
  V(13, 'kroom', t => { const A = closet(), Bp = A.clone().add(v3(0.4, 0, -1.6)); A.y = Bp.y = K17().roomY; SET.maskJump('dan', A, Bp, 1.0, t); SET.giggle('mia', B(-8.0, 0, 0.6).setY(K17().roomY), 0.5, t, { gigs: [t - 0.05] });
    return frameOn(['dan', 'mia'], 205, 8, 0.6); });
  // hiccup jerk (peak) vs rest, burst
  V(14, 'kroom', t => { SET.hicStand('mia', B(-5.2, 0, 1).setY(K17().roomY), 0.3, t, [t - 0.07]); S('dan', B(-4.0, 0, 1.2).setY(K17().roomY), -0.4, { t, face: 'fright', calm: true }); SET.groundFeet('dan', SET.gy);
    return frameOn(['dan', 'mia'], 190, 6, 0.55); });
  V(15, 'kroom', t => { SET.burst('mia', B(-5.2, 0, 1).setY(K17().roomY), 0.3, 0.11, t); return frameOn(['mia'], 195, 6, 0.55); });
  V(16, 'kroom', t => { SET.holdBreath('mia', B(-5.2, 0, 1).setY(K17().roomY), 0.3, 0.85, t); const d = S('dan', B(-4.0, 0, 1.2).setY(K17().roomY), -0.6, { t, face: 'brave', calm: true }); SET.groundFeet('dan', SET.gy);
    SET.aim('dan', 'ArmR', 1.6, 0, -0.25); SET.hands('dan', null, 'L', { wR: [0, PI / 2, 0] }); return frameOn(['dan', 'mia'], 200, 6, 0.55); });
  V(17, 'kroom', t => { const r = SET.gulp('mia', B(-5.2, 0, 1).setY(K17().roomY), 0.4, 1, t, { glass }); glass.visible = true; S('dan', B(-4.1, 0, 1.3).setY(K17().roomY), -0.5, { t, face: 'normal', calm: true }); SET.groundFeet('dan', SET.gy);
    return frameOn(['mia'], 220, 4, 0.5); });
  // the foot catch (side + 3/4 front) with the glass on the sock toe
  const catchV = (az) => t => { const r = SET.footCatch('dan', B(-5, 0, 1).setY(K17().roomY), 0, 1, t); glass.visible = true; glass.position.copy(r.top); glass.quaternion.setFromUnitVectors(v3(0, 1, 0), r.up);
    chk(18, 'footCatch', { th: +r.th.toFixed(3), top: r.top.y - K17().roomY }); return frameOn(['dan'], az, 4, 0.6); };
  V(18, 'kroom', catchV(270)); V(19, 'kroom', catchV(210));
  V(20, 'kroom', t => { const r = SET.giggle('mia', B(-5.2, 0, 1).setY(K17().roomY), 0.2, t, { gigs: [t - 0.1] }); chk(20, 'giggle err', +r.err.toFixed(3)); return faceCam(['mia'], 215, 1.4); });
  // carrying: piggyback run (side), front carry + hand over the mouth (side, 3/4)
  V(21, 'knight', t => { const r = SET.piggyRun('dan', 'mia', st(6, 0, Z), -PI / 2, 4 * t, t, { check: true }); chk(21, 'piggy', clashS(r.clash)); return frameOn(['dan', 'mia'], 0, 6, 0.6); });
  const fc = az => t => { const r = SET.frontCarry('dan', 'mia', st(6, 0, Z), -PI / 2, 4 * t, t, { mouth: true, check: true }); chk(22 + az, 'frontCarry', { err: +r.err.toFixed(3), gap: +r.gap.toFixed(3), seat: r.seat.map(x => +x.toFixed(2)), clash: clashS(r.clash) }); return frameOn(['dan', 'mia'], az, 6, 0.6); };
  V(22, 'knight', fc(0)); V(23, 'knight', fc(-50));
  // the window climb on a test sill (wall 1.0 high, the sill top at 1.06) on the sidewalk: k 0.2 / 0.5 / 0.85, Mia piggyback
  const sillAt = st(6, 0, -5.6); const climbV = k => t => { sillBox.visible = true; sillBox.position.copy(sillAt); sillBox.rotation.set(0, 0, 0);
    const c = SET.climbOut('dan', sillAt.clone().add(v3(0, 1.06, 0)), v3(0, 0, 1), k, t, { rider: 'mia' }); return frameOn(['dan', 'mia'], 80, 8, 0.6, [sillAt]); };
  V(24, 'knight', climbV(0.2)); V(25, 'knight', climbV(0.5)); V(26, 'knight', climbV(0.85));
  V(27, 'knight', t => { SET.freeze('dan', st(24.2, 0, -5.0), PI, t, { rider: 'mia' }); const r = SET.clash('dan', 'mia', { tol: 0.01 }); chk(27, 'freeze', clashS(r)); return faceCam(['dan', 'mia'], 10, 1.6); });
  // the well: crank the screw handle (Mia piggy), slam the lid
  const hub = () => { const s = SET.well && SET.well.screw; if (!s) return st(35, 1.1, -1.5); s.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(s); return v3((b.min.x + b.max.x) / 2, b.max.y - 0.03, (b.min.z + b.max.z) / 2); };
  V(28, 'knight', t => { const c = hub(); const r = SET.crank('dan', c, 0, SET.crankA(0, t, 1, 2.4), t, { rider: 'mia', leftOn: null }); chk(28, 'crank', { hub: c.toArray().map(x => +x.toFixed(2)), bend: +r.bend.toFixed(2), err: +r.err.toFixed(3) }); return frameOn(['dan', 'mia'], 60, 12, 0.6, [c]); });
  const lidC = () => { const l = SET.well && SET.well.lid; if (!l) return st(35, 0.85, -1.5); l.updateMatrixWorld(true); return l.getWorldPosition(v3()); };
  const slamV = k => t => { const c = lidC(); const r = SET.slamLid('dan', { c, R: 0.84 }, 0, k, t); if (SET.well && SET.well.lid) { const l = SET.well.lid; l.parent.updateMatrixWorld(true);
      const pinv = l.parent.matrixWorld.clone().invert(); l.position.copy(r.p.clone().applyMatrix4(pinv)); l.quaternion.copy(l.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(r.q)); }
    chk(29 + k, 'slam', { bend: +r.bend.toFixed(2) }); return frameOn(['dan'], 70, 12, 0.6, [c]); };
  V(29, 'knight', slamV(0.3)); V(30, 'knight', slamV(0.75));
  // sign language: two neighbours talking under a lamp + Mom's 'fine'; shush
  V(31, 'knight', t => { SET.signTalk('v4', st(-12, 0, -5.4), -PI / 2, t); SET.signTalk('v9', st(-10.6, 0, -5.4), PI / 2, t + 0.3); SET.sign('mom', st(-11.3, 0, -4.6), PI, 'fine', t, { face: 'happy' });
    return frameOn(['v4', 'v9', 'mom'], 20, 8, 0.6); });
  V(32, 'knight', t => { const r = SET.shush('dan', st(4.6, 0, Z), PI + 0.2, t); S('mia', st(5.6, 0, Z), PI - 0.3, { t, face: 'scared', calm: true }); SET.groundFeet('mia', SET.gy); chk(32, 'shush err', +r.err.toFixed(3)); return faceCam(['dan', 'mia'], 15, 1.6); });
  // the mailman's sneeze (wind-up, ACHOO) on a south-row path, his pile
  V(33, 'kday', t => { SET.bigSneeze('mail', st(-4, 0, 6.0), PI, -0.3, t); return frameOn(['mail'], 30, 6, 0.6); });
  V(34, 'kday', t => { const r = SET.bigSneeze('mail', st(-4, 0, 6.0), PI, 0.06, t); SET.mailPile(st(-2.6, 0.02, 6.4), 0.4); return frameOn(['mail'], 30, 6, 0.6, [st(-2.6, 0, 6.4)]); });
  // the tiptoeing family (in socks), the sock pile close
  V(35, 'knight', t => { const x0 = 2 + 0.7 * t; [['dad', 0], ['mom', -1.3], ['dan', -2.6], ['mia', -3.7]].forEach(([id, dx], j) => SET.tiptoe(id, st(x0 + dx, 0, Z + (j % 2) * 0.35), -PI / 2, 0.7 * t + dx, t + j));
    SET.mailPile(st(x0 + 1.6, 0.02, Z + 0.4), 0.2); return frameOn(['dad', 'mom', 'dan', 'mia'], 25, 10, 0.55); });
  const K17 = () => ({ roomY: SET.gy(MAP.Bedroom.x - 5, MAP.Bedroom.z) });
}
