// s12 CAST TESTS (TEST=cast12): the lineup sheet (front / 3-4 / side / back / close-up; main cast + the 28 townspeople) and the
// pose sheet for the act authors (E.SET.C helpers in web/story/sets.js castKit). Not part of the cut.
// Run: TEST=cast12 STILLS=<dir> SHOTS=0,1,.. FRAC=0.5 node src/render.js stills 540 960
// Every setup: { P: camera, L: look-at, f(t): stage, lk: look }. The props (boat, oar, lantern, kitchen) are lake assets placed here
// only for the test (the sets owner places the real ones); the crayon is a test stand-in.
export default function (E, T) {
  const { v3, PI, S, look, SET, place, CH, THREE } = E, C = SET.C;
  const obj = {};
  const glow = o => o.traverse(n => { if (n.isMesh && /^Glow/.test(n.material.name || '')) { n.material = n.material.clone(); n.material.emissive.copy(n.material.color); n.material.emissiveIntensity = 1.4; } });
  const put = (k, name, pos, ry = 0, s = 1) => { if (!obj[k]) { obj[k] = place(name, pos.clone(), ry, s, null, { shadow: true, clone: true }); glow(obj[k]); }
    const o = obj[k]; o.visible = true; o.position.copy(pos); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; };
  const hideAll = () => { C.hairTail(true); for (const o of Object.values(obj)) o.visible = false; };
  // the boat on the lake (as design12: fs_rowboat x1.8, oar sub-mesh hidden, back seat raised 0.05 local)
  const BT = { p: v3(0, 0, -40), ry: 0, s: 1.8 };
  const boat = () => { const b = put('rb', 'fs_rowboat', BT.p, BT.ry, BT.s);
    b.traverse(n => { if (n.isMesh && n.material.name === 'Oar') n.visible = false; });
    if (!b.userData.raised) { b.userData.raised = true; b.traverse(n => { if (!n.isMesh || n.material.name !== 'Thwart') return; n.geometry = n.geometry.clone(); const P = n.geometry.attributes.position;
      for (let k = 0; k < P.count; k++) if (P.getX(k) < -0.9 && P.getY(k) > 0.15) P.setY(k, P.getY(k) + 0.05); P.needsUpdate = true; n.geometry.computeBoundingBox(); n.geometry.computeBoundingSphere(); }); }
    return b; };
  const B = (x, y, z) => C.boatPt(BT, x, y, z);
  const FLOOR = () => B(0, 0.05, 0);
  const crayon = () => { if (!obj.cr) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 12), new THREE.MeshStandardMaterial({ color: 0x8a3cc8, roughness: 0.6 }));
      m.position.y = -0.13; g.add(m); E.world.add(g); obj.cr = g; } obj.cr.visible = true; return obj.cr; };
  const L = (i, p, k = 1.4) => SET.lantern(i, p, k);
  // MEAS: vertices of one character's parts inside another character's part boxes (R6 parts are boxes; hair counts as A only),
  // plus each visible character's lowest point vs o.floor; and any extra objects (oar, lantern) vs character part boxes
  const _v = new THREE.Vector3(), _m = new THREE.Matrix4();
  const parts = ch => { const r = []; ch.g.updateMatrixWorld(true); ch.g.traverse(n => { if (n.isMesh && n.visible) r.push(n); }); return r; };
  const inside = (A, Bm) => { if (!Bm.geometry.boundingBox) Bm.geometry.computeBoundingBox(); const bb = Bm.geometry.boundingBox.clone(); const sz = bb.getSize(new THREE.Vector3()); bb.expandByVector(sz.multiplyScalar(-0.04));
    _m.copy(Bm.matrixWorld).invert(); let c = 0; const P = A.geometry.attributes.position; const st = Math.max(1, Math.floor(P.count / 400));
    for (let k = 0; k < P.count; k += st) { _v.fromBufferAttribute(P, k).applyMatrix4(A.matrixWorld).applyMatrix4(_m); if (bb.containsPoint(_v)) c++; } return c; };
  const isBox = n => !/Accessory|acc_/i.test(n.name + (n.material && n.material.name || ''));
  const DONE = new Set();
  const meas = (name, extra = []) => { if (DONE.has(name)) return; DONE.add(name); const act = E.allChars.filter(c => c.g.visible && c.g.userData.active); const hits = [];
    for (const a of act) for (const b of act) { if (a === b) continue; for (const pa of parts(a)) for (const pb of parts(b)) { if (!isBox(pb)) continue; const c = inside(pa, pb); if (c) hits.push(`${a.id}.${pa.name.replace(/^.*?_/, '')}>${b.id}.${pb.name.replace(/^.*?_/, '')}:${c}`); } }
    for (const [en, eo] of extra) { eo.updateMatrixWorld(true); const em = []; eo.traverse(n => { if (n.isMesh && n.visible) em.push(n); });
      for (const b of act) for (const pb of parts(b)) { if (!isBox(pb)) continue; for (const m of em) { const c = inside(m, pb); if (c) hits.push(`${en}>${b.id}.${pb.name.replace(/^.*?_/, '')}:${c}`); } } }
    const low = act.map(c => { const b = new THREE.Box3().setFromObject(c.g); return c.id + ':' + b.min.y.toFixed(2); });
    console.warn('MEAS', name, 'low', low.join(' '), 'hits', hits.length ? hits.join(' ') : 'none'); };
  const sq = v3(0, 0, 3.5);   // a clear spot on the cobbles (the table + bowl are at z 13.5)
  // ---------------------------------------------------------------- lineup
  const A = ['dan', 'danNG', 'mia'], Bc = ['mom', 'dad', 'mayor'];
  const row = (ids, c, sp = 1.55, face) => ids.forEach((id, k) => S(id, v3(c.x + (k - (ids.length - 1) / 2) * sp, c.y, c.z), PI, { t: 1, calm: true, face }));
  const around = (c, ang, d, h, lh) => { const a = ang * PI / 180; return { P: [c.x + Math.sin(a) * d, h, c.z + Math.cos(a) * d], L: [c.x, lh, c.z] }; };
  const lit = (c, ang = 0) => { const a = ang * PI / 180; L(0, v3(c.x + Math.sin(a) * 2.2, 3.0, c.z + Math.cos(a) * 2.2), 1.6); L(1, v3(c.x - 2.5, 2.5, c.z + 0.5), 0.8); L(2, v3(c.x + 2.5, 2.5, c.z + 0.5), 0.8); };
  const setups = {};
  const views = [['front', 0], ['3q', 40], ['side', 90], ['back', 180]];
  let n = 0;
  for (const [grp, ids] of [['A', A], ['B', Bc]]) for (const [nm, ang] of views) {
    const c = sq.clone(); setups[n++] = { name: `lineup ${grp} ${nm}`, ...around(c, ang, 6.4, 1.6, 1.35), f: () => { row(ids, c); lit(c, ang); } };
  }
  // close-ups (faces): Daniel, Daniel no glasses, Mia, Mom / Dad / mayor
  const cu = (id, face) => { const hy = C.sz[id].h - 0.32 * CH[id].sc / CH.dan.sc; return { name: `close ${id} ${face}`, P: [0.3, hy + 0.06, sq.z + 1.25], L: [0, hy, sq.z],
    f: () => { S(id, sq, PI, { t: 1, calm: true, face }); lit(sq, 10); } }; };
  setups[n++] = cu('dan', 'normal'); setups[n++] = cu('dan', 'scared'); setups[n++] = cu('dan', 'f_c_brave'); setups[n++] = cu('dan', 'closed');
  setups[n++] = cu('danNG', 'happy'); setups[n++] = cu('danNG', 'normal'); setups[n++] = cu('mia', 'normal'); setups[n++] = cu('mia', 'f_c_scream'); setups[n++] = cu('mia', 'worried');
  setups[n++] = cu('mom', 'normal'); setups[n++] = cu('dad', 'normal'); setups[n++] = cu('mayor', 'normal');
  // crowd: 4 frames of 7
  for (let g = 0; g < 4; g++) { const ids = []; for (let k = 0; k < 7; k++) ids.push('c' + (g * 7 + k)); const c = sq.clone();
    setups[n++] = { name: `crowd ${g * 7}-${g * 7 + 6}`, P: [c.x, 1.5, c.z + 9.5], L: [c.x, 1.35, c.z], f: () => { row(ids, c, 1.45); lit(c); } }; }
  const NLINE = n;
  // ---------------------------------------------------------------- poses
  const seatMid = () => B(-0.07, 0.30, 0), seatBack = () => B(-1.2, 0.35, 0);
  const lan = () => put('lan', 'bt_lantern', BT.p, 0, 1);
  const oar = () => put('oar', 'bt_oar', BT.p, 0, C.OAR_S);
  const P = (name, cP, cL, f, lk) => { setups[n++] = { name, P: cP, L: cL, f, lk }; };
  // 1 sit on the boat seats (Daniel middle thwart, Mia back seat facing him)
  P('sit boat side', [-1.5, 1.6, -34.5], [-1.0, 0.9, -40], () => { boat(); C.sitOn('dan', seatMid(), PI / 2, { face: 'worried' }); C.sitOn('mia', seatBack(), -PI / 2, { face: 'worried' }); L(0, v3(-0.8, 2.2, -38), 1.6); });
  P('sit boat front', [-6.0, 2.4, -40.0], [-0.8, 1.0, -40], () => { boat(); C.sitOn('dan', seatMid(), PI / 2, { face: 'worried' }); C.sitOn('mia', seatBack(), -PI / 2, { face: 'worried' }); L(0, v3(-2.5, 2.2, -40), 1.6); });
  // 2 rowing at 3 phases (side), + from the stern high
  for (const ph of [0, PI / 2, PI, 3 * PI / 2]) P(`row ph ${(ph / PI).toFixed(1)}pi`, [1.0, 1.8, -33.0], [-0.2, 0.9, -40.5], (t) => { boat(); const o = oar(); C.row('dan', o, BT, ph); L(0, v3(0.5, 2.2, -37.5), 1.6); return [['oar', o]]; });
  for (const ph of [0, PI]) P(`row face ${ph ? 'pi' : 0}`, [-4.2, 2.0, -41.2], [-0.1, 1.2, -40.4], () => { boat(); const o = oar(); C.row('dan', o, BT, ph); L(0, v3(-2.0, 2.4, -40.5), 1.6); return [['oar', o]]; });
  P('row right side', [-0.6, 1.9, -46.0], [-0.1, 1.0, -40.8], () => { boat(); const o = oar(); C.row('dan', o, BT, 0.6); L(0, v3(-0.8, 2.4, -42.5), 1.6); return [['oar', o]]; });
  P('row stern high', [-5.5, 3.6, -43.5], [0, 0.8, -40.6], () => { boat(); const o = oar(); C.row('dan', o, BT, 0.6); L(0, v3(-2.5, 2.4, -40.5), 1.6); return [['oar', o]]; });
  // 3 lantern low / high standing (on the square), lap seated (boat)
  P('lantern low', [0.8, 1.5, 7.5], [0, 1.0, 3.5], () => { const l = lan(); S('dan', sq, PI, { t: 1, calm: true, face: 'worried' }); const lp = C.lantern('dan', l, 0); L(0, lp, 1.2); return [['lan', l]]; L(1, v3(0.5, 2.6, 5.5), 0.8); });
  P('lantern high', [0.8, 1.8, 7.5], [0, 1.5, 3.5], () => { const l = lan(); S('dan', sq, PI, { t: 1, calm: true, face: 'f_c_brave' }); const lp = C.lantern('dan', l, 1); L(0, lp, 1.6); L(1, v3(0.5, 2.6, 5.5), 0.6); return [['lan', l]]; });
  P('lantern high side', [3.6, 1.6, 4.0], [0, 1.6, 3.5], () => { const l = lan(); S('dan', sq, PI, { t: 1, calm: true, face: 'f_c_brave' }); const lp = C.lantern('dan', l, 1); L(0, lp, 1.6); L(1, v3(1.5, 2.6, 4.5), 0.6); });
  P('lantern half (seated)', [-1.5, 1.7, -35.8], [-0.4, 1.1, -40], () => { boat(); const l = lan(); C.sitOn('dan', seatMid(), PI / 2, { face: 'shock', headX: 0.3 }); const lp = C.lantern('dan', l, 0.55); L(0, lp, 1.6); return [['lan', l]]; });
  P('lantern lap', [-1.8, 1.6, -36.2], [-0.2, 0.9, -40], () => { boat(); const l = lan(); C.sitOn('dan', seatMid(), PI / 2, { face: 'closed' }); const lp = C.lantern('dan', l, 0, { lap: true }); L(0, v3(-1.0, 2.0, -38.5), 1.4); L(1, lp, 0.6); return [['lan', l]]; });
  // 4 Mia hidden under the back seat (Daniel's POV, lantern up) + side
  P('mia under POV', [0.3, 2.9, -38.4], [-1.9, 0.4, -40], () => { boat(); C.sitOn('dan', seatMid(), PI / 2, { face: 'shock' }); C.miaUnder(BT, { lookAt: v3(0.3, 2.9, -38.4) }); const lp = C.lantern('dan', lan(), 0.8); L(0, lp, 2.2); });
  P('mia under side', [-2.5, 1.2, -35.5], [-2.0, 0.5, -40], () => { boat(); C.miaUnder(BT); L(0, v3(-1.5, 1.8, -38.5), 1.6); });
  // 5 stand up in the boat (k 0.35 / 0.7 / 1)
  for (const k of [0.35, 0.7, 1]) P(`stand up k ${k}`, [-1.6, 1.6, -34.5], [-0.3, 1.0, -40], () => { boat(); C.standUp('dan', seatMid(), FLOOR().setX(BT.p.x - 0.2).setZ(BT.p.z + 0.25), PI / 2 + 0.5 * k, k, { face: 'f_c_brave' }); L(0, v3(-0.4, 2.4, -38), 1.6); });
  // 6 turn in place: a row of 5 townspeople, staggered, from the water side
  P('turn mid', [0, 1.8, 9.0], [0, 1.2, 3.5], (t) => { for (let k = 0; k < 5; k++) C.turn('c' + k, v3(-3.6 + k * 1.8, 0, 3.5), PI, 0, 0.4 + k * 0.12, 0.2, {}); lit(sq); });
  // 7 group hug (front, side, top-ish, back)
  for (const [nm, a, h] of [['front', 0, 1.6], ['3q', 50, 1.8], ['side', 90, 1.5], ['back', 180, 2.2], ['top', 20, 4.6]]) {
    const c = around(sq, a, 4.6, h, 1.2);
    P(`hug ${nm}`, c.P, c.L, () => { C.hug('mom', 'dan', sq, PI + 1.3, { back: 'mia' }); lit(sq, a); });
  }
  // 8 grab (Mom pulls Daniel to her side), w 1, front + 3/4
  P('grab front', [0, 1.6, 7.7], [0.5, 1.3, 3.5], () => { const kp = C.grab('mom', 'dan', sq, PI, 1); lit(sq); if (!globalThis.__g) { globalThis.__g = 1; console.warn('GRABDBG kp', kp.toArray().map(x => x.toFixed(2)), 'momSh', C.shoulder('mom', 'ArmR').toArray().map(x => x.toFixed(2)), 'momPalm', C.palm('mom', 'ArmR').toArray().map(x => x.toFixed(2)), 'danSh', C.shoulder('dan', 'ArmR').toArray().map(x => x.toFixed(2)), 'danL', C.shoulder('dan', 'ArmL').toArray().map(x => x.toFixed(2))); } });
  P('grab 3q', [3.5, 1.7, 6.5], [0.5, 1.3, 3.5], () => { C.grab('mom', 'dan', sq, PI, 1); lit(sq, 40); });
  // 9 writing at a table (the picnic table stand-in for the kitchen: a flat top at 1.15 made of the seat maths) -> use bt_kitchen
  const K = v3(400, 0, 0);
  const kit = () => put('kit', 'bt_kitchen', K, 0, 1);
  const wr = () => { kit(); C.write('dan', v3(400, 0.7, -1.15), PI, v3(400, 1.15, -0.35), 1.2);
    C.write('mia', v3(398.05, 0.7, 0.3), -PI / 2, v3(398.85, 1.15, 0.3), 1.5, { crayon: crayon(), face: 'happy' }); return [['crayon', obj.cr]]; };
  P('write kitchen', [401.6, 2.3, -3.4], [399.4, 1.2, -0.3], () => { const r = wr(); L(0, v3(400.4, 2.6, -2.0), 1.6); return r; }, 'kitNight');
  P('write kitchen front', [400.6, 2.2, 2.6], [399.4, 1.2, -0.4], () => { const r = wr(); L(0, v3(400, 2.6, 1.2), 1.6); return r; }, 'kitNight');
  // 10 run (Mia) two phases
  for (const u of [0.31, 0.34, 0.37]) P(`run u ${u}`, [3.5, 1.4, 7.0], [0, 0.9, 3.5], () => { C.run('mia', v3(-6, 0, 3.5), v3(6, 0, 3.5), u, u * 3); lit(sq); });
  // 11 sizes check: everyone in one row (feet on the cobbles)
  P('sizes', [0, 1.7, 12.6], [0, 1.3, 3.5], () => { row(['dan', 'mia', 'mom', 'dad', 'mayor', 'c0', 'c3', 'c9'], sq, 1.85); lit(sq); });
  const PART = new URLSearchParams(location.search).get('test') === 'cast12p' ? 1 : 0;
  for (const [k, st] of Object.entries(setups)) {
    const i = +k - (PART ? NLINE : 0); if (PART ? +k < NLINE : +k >= NLINE) continue; if (i >= E.TIMING.timing.length) { console.warn('cast12: too many setups', i); continue; }
    T.SHOTS[i] = (u, t) => { hideAll(); look(st.lk || 'lakeNight', v3(...(st.L || [0, 1, 9]))); const ex = st.f(t); E.cam(); if (PART) meas(st.name, ex || []); };
    T.SUB[i] = [{ tag: 'test', P: st.P, L: st.L, drift: 0 }];
  }
  console.warn('CAST12 setups', PART, NLINE, JSON.stringify(Object.fromEntries(Object.entries(setups).map(([k, s]) => [k, s.name]))));
  console.warn('CAST12 sizes', JSON.stringify(Object.fromEntries(Object.entries(C.sz).filter(([k]) => !/^c\d/.test(k) || +k.slice(1) < 4).map(([k, v]) => [k, [+v.h.toFixed(2), +v.thigh.toFixed(3), +v.hip.toFixed(2)]]))));
}
