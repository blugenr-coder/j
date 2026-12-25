// s15 CAST CHECK (cast part): lineup, faces and pose sheets for web/story/cast15.js. Fixed lenses replacing lines 0..41.
// Run: TEST=cast15 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Contact checks print 'CHK <view> ...' (console.warn). The flat stub ground (y 0) stands in for the road: gy = 0.
export default function (E, T) {
  const { v3, PI, look, S, SET, CH, THREE, camera } = E;
  const gy = () => 0, Z0 = 22;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? c.depth ?? 0).toFixed ? (c.d ?? c.depth ?? 0).toFixed(3) : ''}`).join(' ') : 'clear';
  // test props: a push bar (two posts + a rail), a ladder + a little roof, a seat
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
  const TG = new THREE.Group(); E.world.add(TG); TG.visible = false;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 12), M(0x6a4a2a)); bar.rotation.z = PI / 2; bar.position.set(0, 1.32, Z0 - 1.2); TG.add(bar);
  for (const x of [-1.5, 1.5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.32, 0.12), M(0x5a3a1a)); p.position.set(x, 0.66, Z0 - 1.2); TG.add(p); }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 3), M(0x8a4a3a)); roof.position.set(0, 3.0 - 0.125, Z0 - 2.0); TG.add(roof);
  const props = on => { TG.visible = on; };
  const SB = {};
  const V = (i, lk, P, L, fn, o = {}) => {
    T.SHOTS[i] = (u, tt) => { props(!!o.props); look(lk, v3(...(L || [0, 1.5, Z0]))); let r = fn(tt, u) || {};
      if (o.frame) r = frameOn(o.frame); const cs = (E.CUR.sub && E.CUR.sub.s) || SB[i]; cs.P = (r.P || P || cs.P); cs.L = (r.L || L || cs.L); delete cs.P1; delete cs.L1; if (o.after) o.after(); E.cam();
      if (!LOG['lum' + i]) LOG['lum' + i] = 1; };
    SB[i] = { tag: 'c15', P: P || [0, 1.6, Z0 + 3], L: L || [0, 1.5, Z0], drift: 0 }; T.SUB[i] = [SB[i]]; };
  // auto lens: the union box of the given characters, seen from azimuth az (deg, 0 = from +Z, 90 = from +X), elevation el,
  // filling `fill` of the frame height (vertical fov 85)
  const frameOn = f => { const b = new THREE.Box3(); for (const id of f.ids) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    const c = b.getCenter(v3()), sz = b.getSize(v3()), fv = (E.camera.fov || 50) * PI / 360, fh = Math.atan(Math.tan(fv) * 9 / 16), fl = Math.min(0.95, (f.fill ?? 0.62) * 1.45);
    const w = Math.hypot(sz.x, sz.z) * 0.8, d = Math.max(sz.y / fl / 2 / Math.tan(fv), w / fl / 2 / Math.tan(fh)) + Math.min(sz.x, sz.z) / 2;
    const a = (f.az ?? 30) * PI / 180, e = (f.el ?? 8) * PI / 180, P = c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
    if (!LOG['fr' + f.ids]) { LOG['fr' + f.ids] = 1; console.warn('FRAME', f.ids.join(','), 'sz', sz.toArray().map(x => x.toFixed(2)).join(','), 'd', d.toFixed(2), 'P', P.toArray().map(x => x.toFixed(2)).join(','), 'c', c.toArray().map(x => x.toFixed(2)).join(',')); }
    return { P: P.toArray(), L: c.toArray() }; };
  const MAIN = ['dan', 'mia', 'dad', 'gpa', 'baker'];
  const line = (t, ry, f = {}) => { const xs = [-2.6, -1.25, 0.15, 1.75, 3.25]; MAIN.forEach((id, k) => { S(id, v3(xs[k], 0, Z0), ry, { t: t + k, face: f[id] || 'normal', calm: true }); }); };
  // 0-2 lineup: front / 3-4 / back
  V(0, 'rday', [0.3, 1.7, Z0 + 8.4], [0.3, 1.3, Z0], t => { line(t, PI); chk(0, 'heights', Object.fromEntries(MAIN.map(id => [id, +SET.bodyH(id).toFixed(2)]))); });
  V(1, 'rday', [-4.6, 1.8, Z0 + 6.6], [0.3, 1.3, Z0], t => line(t, PI, { dan: 'happy', mia: 'happy', gpa: 'happy' }));
  V(2, 'rday', [0.3, 1.7, Z0 - 8.4], [0.3, 1.3, Z0], t => line(t, PI));
  // 3-16 faces (close: head ~25 % of the frame)
  const close = (i, id, face, o = {}) => V(i, o.look || 'rday', null, null, t => { const ch = S(id, v3(0, 0, Z0), PI, { t, face, calm: true }); if (o.fn) o.fn(t);
    ch.g.updateMatrixWorld(true); const h = ch.P.HeadMesh.getWorldPosition(v3()); return { P: [h.x + 0.3, h.y + 0.02, h.z + 1.3], L: [h.x, h.y - 0.12, h.z] }; });
  close(3, 'dan', 'fright'); close(4, 'dan', 'scream'); close(5, 'dan', 'brave'); close(6, 'dan', 'cry_smile', { fn: () => SET.lens(0) });
  close(7, 'mia', 'scared'); close(8, 'mia', 'happy'); close(9, 'dad', 'sad'); close(10, 'dad', 'shock'); close(11, 'dad', 'happy');
  close(12, 'gpa', 'tired'); close(13, 'gpa', 'happy'); close(14, 'gpa', 'talk'); close(15, 'baker', 'worried'); close(16, 'gpa', 'tired', { look: 'rcloud', fn: () => SET.darkShape('gpa', 1) });
  // 17 RUN: Daniel, Mia, Dad, Grandpa(limp), extras running across, side lens tracking (the run-cycle clip view)
  const RUNNERS = [['dan', 0, 0, {}], ['mia', -1.4, 1.3, { face: 'scared' }], ['dad', 1.6, -1.4, { face: 'worried' }], ['t4', -3.0, -0.6, { back: 1, face: 'scared' }], ['v3', 2.8, 1.5, { bread: 'ArmR' }], ['v30', -4.2, 1.8, {}], ['v7', 4.0, -1.2, { sleep: 1 }]];
  const runAt = (t, sp = 5.5) => { const z = Z0 + 30 - sp * t; for (const [id, dz, x, o] of RUNNERS) SET.run(id, v3(x, 0, z + dz), 0, sp * t + dz, t, { gy, face: o.face ?? 'normal', ...o }); return z; };
  V(17, 'rday', [9, 1.3, Z0], [0, 1.0, Z0], t => { const z = runAt(t); return { P: [8.5, 1.2, z], L: [0, 0.95, z] }; });
  const F = (ids, az, el, fill) => ({ frame: { ids, az, el, fill } });
  // 18-19 PUSH: Dad (long bar) + two pushers on a test rail (y 1.32, z Z0 - 1.2), pushing toward -Z; side + from behind
  const push3 = t => { const f = v3(0, 0, -1);
    const a = SET.pushBar('dad', v3(0, 1.32, Z0 - 1.2), f, t, { dist: 5 * t, gy }), b = SET.pushBar('v5', v3(-1.05, 1.32, Z0 - 1.2), f, t + 0.4, { dist: 5 * t + 0.4, gy }), c = SET.pushBar('v9', v3(1.05, 1.32, Z0 - 1.2), f, t + 0.8, { dist: 5 * t + 0.8, gy });
    chk(18, 'push err', [a.err, b.err, c.err].map(x => +x.toFixed(3))); };
  V(18, 'rday', null, null, push3, { props: true, ...F(['dad', 'v5', 'v9'], 80, 8, 0.7) });
  V(19, 'rday', null, null, push3, { props: true, ...F(['dad', 'v5', 'v9'], 200, 14, 0.7) });
  // 20 eat + sleep running (3/4 front), 21 carried asleep
  V(20, 'rday', null, null, t => { SET.eatRun('v3', v3(-0.9, 0, Z0), 0, 5 * t, t, { gy }); SET.run('v7', v3(1.0, 0, Z0 + 0.6), 0, 5 * t + 1, t, { gy, sleep: 1 }); }, F(['v3', 'v7'], 150, 6, 0.75));
  V(21, 'rday', null, null, t => { const r = SET.carrySleep('v2', 'v31', v3(0, 0, Z0), 0, 4.5 * t, t, { gy }); chk(21, 'carry lift', +r.lift.toFixed(2) + ' ' + clashS(SET.clash('v2', 'v31', { tol: 0.005 }))); }, F(['v2', 'v31'], 130, 10, 0.7));
  // 22-23 piggyback running (side / 3-4 front)
  V(22, 'rday', null, null, t => { const r = SET.piggyRun('dan', 'mia', v3(0, 0, Z0), 0, 4 * t, t, { gy, check: true }); chk(22, 'piggy', clashS(r.clash)); }, F(['dan', 'mia'], 90, 6, 0.7));
  V(23, 'rday', null, null, t => { SET.piggyRun('dan', 'mia', v3(0, 0, Z0), 0, 4 * t, t, { gy }); }, F(['dan', 'mia'], 145, 10, 0.7));
  // 24 trip: fallen on hands (side) + halfway, 25 Mia rolling, 26 flying off
  V(24, 'rday', null, null, t => { SET.fallen('dan', v3(0, 0, Z0), 0, 1, t, { gy }); SET.fallen('t4', v3(-1.8, 0, Z0 - 0.6), 0, 0.5, t, { gy }); }, F(['dan', 't4'], 75, 10, 0.6));
  V(25, 'rday', null, null, t => { SET.rollDown('mia', v3(-0.8, 0, Z0), v3(0, 0, 1), 1.5, t, { gy }); SET.rollDown('t5', v3(1.2, 0, Z0 - 0.5), v3(0, 0, 1), 3.4, t, { gy }); }, F(['mia', 't5'], 80, 12, 0.5));
  V(26, 'rday', null, null, t => { SET.fallen('dan', v3(0, 0, Z0 - 1.2), 0, 0.55, t, { gy }); SET.flyOff('mia', v3(0, 1.6, Z0 + 1.3), t, { ry: 0 }); }, F(['dan', 'mia'], 80, 6, 0.75));
  // 27 whistle (front 3/4 close), 28 Grandpa limping with the stick holding Mia's hand (side), 29 (3/4 front)
  V(27, 'rcloud', null, null, t => { SET.whistle('dan', v3(0, 0, Z0), PI, t, { gy }); }, F(['dan'], 35, 4, 0.8));
  const limpPair = t => { const z = Z0 + 3 - 1.1 * t; const r = SET.limp('gpa', v3(0, 0, z), 0, 1.1 * t, t, { gy }); S('mia', v3(-1.0, 0, z + 0.2), 0, { t, walk: 0, dist: 1.1 * t, amp: 0.45, face: 'happy', calm: true }); SET.groundFeet('mia', gy);
    const M2 = SET.handInHand('gpa', 'ArmL', 'mia', 'ArmR'); chk(28, 'limp tip', r.tip.toArray().map(x => +x.toFixed(2)) + ' grip ' + (r.grip ? r.grip.toArray().map(x => +x.toFixed(2)) : '-') + ' hands ' + M2.toArray().map(x => +x.toFixed(2))); return z; };
  V(28, 'rday', null, null, limpPair, F(['gpa', 'mia'], 90, 6, 0.7));
  V(29, 'rday', null, null, limpPair, F(['gpa', 'mia'], 160, 6, 0.7));
  // 30 the DARK SHAPE in the murk (3/4 front, a little low), 31 the same in profile
  V(30, 'rcloud', null, null, t => { SET.limp('gpa', v3(0, 0, Z0), 0, 1.1 * t, t, { gy }); SET.darkShape('gpa', 1); }, F(['gpa'], 160, 2, 0.6));
  V(31, 'rday', null, null, t => { SET.limp('gpa', v3(0, 0, Z0), 0, 1.1 * t, t, { gy }); SET.darkShape('gpa', 1); }, F(['gpa'], 90, 4, 0.7));
  // 32 climb (the rail's posts stand in for a ladder line), 33 mantle onto the test roof, 34 leap
  V(32, 'rday', null, null, t => { SET.climb('dan', v3(0, 0, Z0 - 0.5), v3(0, 1.4, Z0 - 0.5), 0, 0.5, t); }, { props: true, ...F(['dan'], 120, 10, 0.6) });
  V(33, 'rday', null, null, t => { SET.mantle('dan', v3(-0.8, 3.0, Z0 - 0.5), v3(0, 0, -1), 0.45, t); SET.mantle('t4', v3(1.0, 3.0, Z0 - 0.5), v3(0, 0, -1), 0.9, t); }, { props: true, ...F(['dan', 't4'], 70, 10, 0.6) });
  V(34, 'rday', null, null, t => { SET.leap('dan', v3(0, 1.5, Z0 + 2), v3(0, 0, Z0 - 2), 0.45, t); SET.leap('t4', v3(-1.5, 1.5, Z0 + 2), v3(-1.5, 0, Z0 - 2), 0.95, t); }, F(['dan', 't4'], 80, 6, 0.55));
  // 35 STOP: Daniel arms out facing Dad stopping (over Daniel's shoulder onto Dad), 36 the reverse
  V(35, 'rday', [0.9, 1.9, Z0 + 3.4], [0, 1.5, Z0], t => { SET.armsOut('dan', v3(0, 0, Z0 + 0.6), 0, t, { gy }); SET.stopDead('dad', v3(0, 0, Z0 - 1.6), PI, 0.3, t, { gy }); });
  V(36, 'rday', [-1.6, 1.7, Z0 - 4.6], [0, 1.3, Z0], t => { SET.armsOut('dan', v3(0, 0, Z0 + 0.6), 0, t, { gy }); SET.stopDead('dad', v3(0, 0, Z0 - 1.6), PI, 0.3, t, { gy }); });
  // 37 kneel + hug Mia, 38 two grown-ups hugging, 39 baker's throw + loaf in flight, 40 Grandpa catches bread, 41 sleep sitting + whistle
  V(37, 'rblue', null, null, t => { const r = SET.hugKneel('dad', 'mia', v3(0, 0, Z0), 0, t, { check: true, gy, bf: 'happy' }); chk(37, 'hugKneel', clashS(r.clash)); }, F(['dad', 'mia'], 115, 8, 0.6));
  V(38, 'rblue', null, null, t => { const r = SET.hugAdults('dad', 'gpa', v3(0, 0, Z0), 0, t, { check: true, gy }); chk(38, 'hugAdults', clashS(r.clash)); }, F(['dad', 'gpa'], 100, 8, 0.65));
  V(39, 'rnight', null, null, t => { const r = SET.throwBread('baker', v3(0, 0, Z0), 0, 0.5, t, { gy }); SET.throwBread('v12', v3(-1.8, 0, Z0 + 0.8), 0, 0.2, t, { gy });
    SET.throwBread('v26', v3(1.8, 0, Z0 + 0.8), 0, 0.8, t, { gy }); for (const dt of [0.15, 0.3, 0.45]) SET.flyingLoaf(r.release, r.vel, dt); }, F(['baker', 'v12', 'v26'], 100, 6, 0.6));
  V(40, 'rcloud', null, null, t => { SET.catchBread('gpa', v3(0, 0, Z0), PI, 1, t, { gy }); }, F(['gpa'], 25, 4, 0.7));
  V(41, 'rday', null, null, t => { SET.kneel('dad', v3(-1.2, 0, Z0), PI, 1, t, { gy, arms: 'open', face: 'happy' }); SET.whistle('gpa', v3(1.2, 0, Z0), PI, t, { gy }); }, F(['dad', 'gpa'], 15, 5, 0.6));
}
