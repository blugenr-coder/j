// s20 CAST CHECK (cast part): line-ups, faces, dressing and pose sheets for web/story/cast20.js on the #20 square (m20/square20.js;
// built here if the sets part has not wired it into sets.js yet). Fixed lenses replace lines 0..N. Run:
//   TEST=cast20 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Contact / clash checks print 'CHK <view> ...' (console.warn).
import { square20 } from '../story/m20/square20.js';
import { roles20 } from '../story/m20/roles20.js';
export default function (E, T) {
  const { v3, PI, look, S, SET, CH, THREE, cam } = E;
  if (!SET.S20) { square20(E, {}); if (SET.desatWorld) SET.desatWorld(); }
  if (!SET.role20) roles20(E);
  const sq = SET.sq;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const feet = ids => ids.map(id => { const c = CH[id]; const p = c.g.position; return id + ' ' + (SET.footY(id) - SET.gy(p.x, p.z)).toFixed(3); }).join(' ');
  const V = (i, lk, fn, o = {}) => { const SB = { tag: 'c20', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0 };
    T.SHOTS[i] = (u, tt) => { if (SET.night20) SET.night20(o.night || 0); if (SET.moon20) SET.moon20(o.moon ?? 1); if (SET.marks20) SET.marks20(o.marks || 'day1');
      if (SET.doorState20) SET.doorState20({});
      const r = fn(tt, u) || {}; look(lk, v3(...(r.L || SB.L))); SB.P = r.P; SB.L = r.L; delete SB.P1; delete SB.L1; cam(); };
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
  // the open cobbles south of the fountain (facing +Z = ry PI toward a lens at az 0)
  const W = (x, z = 0) => { const p = sq(x, 0, 16 + z); p.y = SET.gy(p.x, p.z); return p; };
  const st = (id, p, ry, t, face = 'normal', o = {}) => { S(id, p, ry, { t, face, calm: true, ...o }); if (SET.role20) SET.role20(id, null); SET.groundFeet(id); };
  const row = (L, t, ry, f = {}) => { for (const [id, x, z] of L) if (CH[id]) st(id, W(x, z || 0), ry, t + x, f[id] || 'normal'); };
  const MAIN = [['mayor', -3.6], ['mom', -2.2], ['dan', -0.9], ['v29', 0.4], ['mia', 1.6], ['v0', 2.8]];
  const KIDS = [['k1', -4.2], ['k2', -3.1], ['k3', -2.0], ['k4', -0.9], ['k5', 0.2], ['k6', 1.3], ['k7', 2.4], ['k8', 3.5], ['tod', 4.4], ['lk1', -5.2], ['lk2', 5.3], ['lk3', 6.1]];
  const F = () => SET.sq;
  const DOOR = { p: sq(0, 0.32, -12), ry: PI };   // the Old Door's threshold (on the step), facing out (+Z, toward the square)
  V(0, 'fday', t => { SET.hoodie20('baggy'); row(MAIN, t, PI); const ids = MAIN.map(m => m[0]).filter(i => CH[i]); chk(0, 'heights', ids.map(id => id + ' ' + SET.bodyH(id).toFixed(2)).join(' ')); chk(0, 'feet', feet(ids)); return frameOn(ids, 0, 5, 1.4); });
  V(1, 'fday', t => { SET.hoodie20('baggy'); row(MAIN, t, 0); const ids = MAIN.map(m => m[0]).filter(i => CH[i]); return frameOn(ids, 0, 6, 1.4); });
  V(2, 'fday', t => { row([['dan', -0.5], ...KIDS], t, PI); const ids = ['dan', ...KIDS.map(m => m[0])].filter(i => CH[i]); chk(2, 'heights', ids.map(id => id + ' ' + SET.bodyH(id).toFixed(2)).join(' ')); return frameOn(ids, 0, 5, 0.95); });
  V(3, 'fday', t => { st('v28', W(-4.4), PI, t, 'proud'); SET.role20('v28', 'brick'); SET.groundFeet('v28');
    st('v33', W(-1.5), PI, t + 0.5, 'happy'); SET.role20('v33', 'stilt', { leg: 5.0 }); SET.groundFeet('v33');
    st('v34', W(1.5), PI, t + 1, 'happy'); SET.role20('v34', 'stretch', { toR: W(3.5, 1.5).add(v3(0, 2.6, 0)), extL: 1 }); SET.groundFeet('v34');
    st('v35', W(4.6), PI, t + 1.5, 'happy'); SET.role20('v35', 'puff', { float: 0.7, bob: 1, t });
    SET.roleFlash20(W(-4.4).add(v3(0, 1.2, 0)), 'brick', 0.25); SET.roleFlash20(W(4.6).add(v3(0, 1.6, 0)), 'puff', 0.5); return frameOn(['v28', 'v33', 'v34', 'v35'], 0, 6, 0.9); });
  V(4, 'fday', t => { SET.hoodie20('crop'); st('dan', W(-0.5), PI + 0.3, t, 'sheepish'); st('v29', W(0.6), PI - 0.3, t, 'smirk'); return faceCam(['dan', 'v29'], 0, 1.25); });
  V(5, 'fnight', t => { st('dan', W(-0.5), PI + 0.3, t, 'fright'); st('v29', W(0.6), PI - 0.3, t, 'amazed'); st('mayor', W(1.8, -0.5), PI - 0.3, t, 'laugh'); return faceCam(['dan', 'v29', 'mayor'], 0, 1.4); }, { night: 1, marks: 'night1', moon: 0.5 });
  const danFit = (mode, f, az, fn) => t => { SET.hoodie20(mode); if (fn) fn(t); else st('dan', W(0), PI + 0.4, t, f); return frameOn(['dan'], az, 8, 0.75); };
  V(6, 'fday', danFit('baggy', 'flat', 30)); V(7, 'fday', danFit('short', 'narrow', 20, t => SET.lookSleeves20('dan', W(0), PI + 0.3, t)));
  V(8, 'fday', danFit('fit', 'happy', -30)); V(9, 'fday', danFit('crop', 'sheepish', 20));
  V(10, 'fday', t => { st('v29', W(0), PI, t, 'smirk'); SET.crackKnuckles20('v29', W(0), PI - 0.3, t * 0.5 + 0.6, { t0: [0.4, 0.8] }); SET.role20('v29', 'brick'); SET.groundFeet('v29'); SET.kyle20({ knuckle: 'missing' }); return frameOn(['v29'], 15, 6, 0.55, [W(0.6, 0.8)]); });
  V(11, 'fday', t => { SET.hoodie20('baggy'); st('dan', W(0.2), PI / 2, t, 'sad'); st('mayor', W(1.55), -PI / 2, t, 'laugh'); SET.laugh20('mayor', W(1.55), -PI / 2, t); SET.patMop20('mayor', 'dan', 0.3, t);
    SET.laugh20('k1', W(-1.2, -1.2), PI * 0.8, t); SET.laugh20('k2', W(-0.4, -1.8), PI * 0.9, t + 0.3); SET.laugh20('v0', W(2.6, -1.6), PI * 1.15, t + 0.6); return frameOn(['dan', 'mayor', 'k1', 'k2', 'v0'], 10, 8, 1.3); });
  V(12, 'fday', t => { SET.hoodie20('baggy'); st('dan', W(0), PI, t, 'sad'); st('k3', W(0, 0.85), 0, t, 'laugh'); SET.drawForehead20('k3', 'dan', 0.6, t); return faceCam(['dan', 'k3'], -80, 1.5); });
  V(13, 'fday', t => { SET.hoodie20('baggy'); SET.foreheadDoor20(1); const r = SET.hoodCarry20('v35', 'dan', W(0), PI + 0.3, t, { float: 2.2, pat: 1 }); chk(13, 'hood feet', feet(['dan', 'v35'])); return frameOn(['v35', 'dan'], 70, 6, 0.8); });
  V(14, 'fday', t => { SET.hoodie20('baggy'); SET.foreheadDoor20(1); const B = sq(2.2, 0.57, 9.8); SET.splash20('dan', B.clone().add(v3(0, 3, 0)), B, 0.8, t, { ry: PI }); chk(14, 'splash feet', feet(['dan'])); return frameOn(['dan'], 10, 18, 0.5, [sq(0.5, 0.6, 9), sq(3.5, 0.6, 11.5)]); });
  V(15, 'fday', t => { SET.hoodie20('baggy'); SET.doorState20({ bulge: 0.8, leak: 2 }); SET.mopping20('dan', sq(1.5, 0.02, -8.5), PI + 0.4, t); return frameOn(['dan'], 25, 10, 0.7, [sq(-1.5, 3.5, -12)]); });
  V(16, 'fday', t => { SET.hoodie20('baggy'); SET.doorState20({ bulge: 0.8, leak: 2 }); SET.palmOn20('dan', sq(0.3, 0.32, -11.55), PI, sq(0.4, 1.35, -12.05), v3(0, 0, 1), t); return frameOn(['dan'], 60, 8, 0.6, [sq(0.3, 2.2, -12)]); });
  V(17, 'fnight', t => { SET.hoodie20('short'); SET.digOut20('dan', W(0), PI, 0.45, t); return frameOn(['dan'], 25, 8, 0.55); }, { night: 1, moon: 0.75, marks: 'night2' });
  V(18, 'fnight', t => { SET.hoodie20('short'); SET.sprint20('dan', W(0, -2), PI, t * 3, t); return frameOn(['dan'], 70, 6, 0.6); }, { night: 1, marks: 'night3' });
  V(19, 'fnight', t => { const c = sq(0, 0.02, 7); const ids = ['k1', 'k2', 'v0', 'v3', 'mia']; ids.forEach((id, k) => { const a = 0.15 + 0.22 * (k - 2), p = c.clone().add(v3(Math.sin(a) * 5.4, 0, -Math.cos(a) * 5.4)); p.y = SET.gy(p.x, p.z);
      SET.hideFountain20(id, p, Math.atan2(-(c.x - p.x), -(c.z - p.z)) + PI, t + k, { rim: 0.77, peek: 0.6 }); }); return frameOn(ids, 180, 10, 0.85); }, { night: 1, marks: 'night3' });
  V(20, 'fday', t => { SET.throw20('v29', W(0), PI + 0.5, 0.48, t); SET.role20('v29', 'brick'); SET.groundFeet('v29'); return frameOn(['v29'], 80, 8, 0.6); });
  V(21, 'fsun', t => { SET.hoodie20('crop'); SET.sitCross20('dan', W(0, -3), PI, t, { s: 4 }); const rr = SET.shoulderRide20('v29', 'dan', t, { offer: 0.7 }); chk(21, 'ride', { vis: CH.v29.g.visible, kyle: CH.v29.g.position.toArray().map(x => +x.toFixed(2)), head: CH.dan.P.HeadMesh.getWorldPosition(v3()).toArray().map(x => +x.toFixed(2)), s: CH.dan.g.scale.x }); return frameOn(['dan', 'v29'], 35, 15, 0.9); }, { moon: 1 });
  V(22, 'fday', t => { SET.skip20('mia', W(0), PI + 0.4, t, t); return frameOn(['mia'], 30, 6, 0.55); });
  V(23, 'fnight', t => { SET.grow20('dan', W(0), PI, 0.12, t); return frameOn(['dan'], 15, 8, 0.6); }, { night: 1, marks: 'night3' });
  V(24, 'fnight', t => { const r = SET.grow20('dan', sq(0, 0.02, 0), PI, 1, t); chk(24, 'grow', { s: r.s, h: +(SET.bodyH('dan') * r.s).toFixed(1) }); return { P: sq(6, 4, 60).toArray(), L: sq(0, 26, 0).toArray() }; }, { night: 1, marks: 'night3' });
  V(25, 'fday', t => { SET.hoodie20('baggy'); const r = SET.bonk20('dan', DOOR, 0.6, t); return frameOn(['dan'], 35, 8, 0.6, [sq(0, 3.9, -12), sq(0, 0.3, -10.5)]); });
  V(26, 'fday', t => { SET.hoodie20('baggy'); st('dan', W(-1.6), PI / 2, t, 'sad'); SET.role20('v29', null); SET.pointLaugh20('v29', W(0.6), -PI / 2 + 0.3, CH.dan.P.HeadMesh.getWorldPosition(v3()), t); SET.role20('v29', 'brick'); SET.groundFeet('v29'); return frameOn(['dan', 'v29'], 15, 6, 0.75); });
  V(27, 'fday', t => { SET.hoodie20('baggy'); SET.foreheadDoor20(1); SET.wet20('dan', 1); st('dan', W(0), PI + 0.3, t, 'flat'); return faceCam(['dan'], 15, 1.25); });
  const danHair = t => { SET.hoodie20('baggy'); st('dan', W(0), PI + 0.5, t, 'brave'); return faceCam(['dan'], 35, 1.1); };
  V(28, 'fnight', danHair, { night: 1, moon: 0.5, marks: 'night1' }); V(29, 'fsun', danHair, { moon: 1, marks: 'morning' }); V(30, 'froom', t => { SET.hoodie20('baggy'); st('dan', W(0), PI + 0.5, t, 'flat'); return faceCam(['dan'], 35, 1.1); });
}
