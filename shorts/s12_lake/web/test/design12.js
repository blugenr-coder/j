// s12 DESIGN TESTS (TEST=design12): the two NOTES.md risks, blocked with real stills. Not part of the cut; the act authors
// copy the constants (docs/ASSETS.md "Boat block", docs/STAGING.md). Replaces the stub shot + sub-shot of lines 0-11:
//   0-4: risk (a) bt_monster_eye (x2.0) + bt_monster_jaws (x1.3, rx +PI/2: snout toward the boat) beside fs_rowboat (x1.8),
//        Daniel seated, night, lantern light; 0 eye up / 1 wide profile jaws open / 2 low, Daniel standing lantern up /
//        3 high pull-back / 4 close on the eye with the lid squint (the jaw shell fills the foreground: re-frame or lower it)
//   5-11: risk (b) Mia lying face up on the floorboards, feet + legs under the back seat (raised 0.05 local = 9 cm), head toward
//        Daniel, fully inside the hull; 5 Daniel's POV lantern up / 6 low (camera too close) / 7, 11 side + stern views (hidden)
//        / 8 Mia on the back seat facing him (L23) / 9 both standing (L31) / 10 both seated eyes shut (L28)
// Run: TEST=design12 STILLS=<dir> SHOTS=0,1,...,11 node src/render.js stills 540 960   (console MEAS / MEAS2 lines = clearances)
export default function (E, T) {
  const { v3, PI, S, look, SET, place, CH, THREE } = E;
  const LIFT = 0; if (LIFT) { const L = E.LOOKS.lakeNight; L.exp = LIFT; L.hemi = [L.hemi[0], L.hemi[1], 1.45]; }
  const BS = 1.8;                                   // rowboat scale (fs_rowboat 3.64 x 1.41 -> 6.55 x 2.54)
  const BP = v3(0, 0, -40);                         // the boat (bow +X, Daniel faces the stern -X while rowing)
  const ES = 2.0, JS = 1.6;                         // eye / jaws scale
  const EP = v3(0.6, 0, -46.5);                     // the eye's spot (beside the boat, -Z side), facing +Z (the boat)
  const obj = {};
  const glow = o => o.traverse(n => { if (n.isMesh && /^Glow/.test(n.material.name || '')) { n.material = n.material.clone(); n.material.emissive.copy(n.material.color); n.material.emissiveIntensity = 1.4; } });
  const put = (k, name, pos, ry = 0, s = 1, rx = 0) => { if (!obj[k]) { obj[k] = place(name, pos.clone(), ry, s, null, { shadow: true }); glow(obj[k]); }
    const o = obj[k]; o.visible = true; o.position.copy(pos); o.rotation.set(rx, ry, 0); o.scale.setScalar(s); return o; };
  const hideAll = () => { const tl = CH.mia.g.getObjectByName('MiaHairTail'); if (tl) tl.visible = true; for (const o of Object.values(obj)) o.visible = false; };
  const B = (x, y, z) => v3(BP.x + x * BS, BP.y + y * BS, BP.z + z * BS);   // boat-local (unscaled fs_rowboat units) -> world
  const SEAT_MID = B(-0.07, 0.30, 0), SEAT_BACK = B(-1.2, 0.30, 0), FLOOR = B(0, 0.05, 0).y;
  const boat = () => { const b = put('rb', 'fs_rowboat', BP, 0, BS); b.traverse(n => { if (n.isMesh && n.material.name === 'Oar') n.visible = false; }); return b; };
  const dan = (o = {}) => S('dan', v3(BP.x + 0.05, SEAT_MID.y - 0.57, SEAT_MID.z), PI / 2, { t: 1, sit: true, face: 'scared', ...o });
  const lantern = (p, k = 1.6) => { put('lan', 'bt_lantern', p, 0, 1); SET.lantern(0, v3(p.x, p.y + 0.25, p.z), k); };
  const monster = (open = 0.5) => {
    const e = put('eye', 'bt_monster_eye', v3(EP.x, 0.9, EP.z), 0, ES);
    const j = put('jaws', 'bt_monster_jaws', v3(EP.x, -0.2, EP.z + 2.2), 0, JS, -PI / 2);
    const U = j.getObjectByName('JawUpper'), L = j.getObjectByName('JawLower');
    if (U) U.rotation.x = -0.15 - 0.5 * open; if (L) L.rotation.x = 0.15 + 0.5 * open;
    const w = j.getObjectByName('Water'); if (w) w.visible = false;
  };
  // the stern seat raised (runtime vertex edit of fs_rowboat's Thwart sub-mesh: x < -0.9, y > 0.15 -> y + RAISE): Mia fits under it
  const RAISE = 0.05;
  const raiseSeat = b => { if (b.userData.raised) return; b.userData.raised = true;
    b.traverse(n => { if (!n.isMesh || n.material.name !== 'Thwart') return; n.geometry = n.geometry.clone(); const P = n.geometry.attributes.position;
      for (let k = 0; k < P.count; k++) if (P.getX(k) < -0.9 && P.getY(k) > 0.15) P.setY(k, P.getY(k) + RAISE);
      P.needsUpdate = true; n.geometry.computeBoundingBox(); n.geometry.computeBoundingSphere(); }); };
  const boat2 = () => { const b = boat(); raiseSeat(b); return b; };
  const miaUnder = (o = {}) => { const m = S('mia', v3(MIAX + BP.x, MIAY, BP.z), 0, { t: 1, lie: true, face: 'worried', headX: HX, ...o });
    m.g.rotation.order = 'YXZ'; m.g.rotation.set(PI / 2, MIARY, 0); const tl = m.g.getObjectByName('MiaHairTail'); if (tl) tl.visible = false; E.lookPass && 0; return m; };
  let HX = 0.3, MIAX = -3.0, MIAY = 0.28, MIARY = PI / 2;
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const setRot = (id, k, x, y = 0, z = 0, w = 1) => CH[id].P[k].quaternion.slerp(_q.setFromEuler(_e.set(x, y, z)), w);
  const inHand = (ob, id, k, along, tilt = 0) => { const j = CH[id].P[k]; CH[id].g.updateMatrixWorld(true); ob.position.copy(j.localToWorld(v3(0, -along, 0)));
    j.getWorldQuaternion(ob.quaternion); ob.quaternion.multiply(_q.setFromEuler(_e.set(tilt, 0, 0))); ob.updateMatrixWorld(true); };
  // the lantern in Daniel's right hand: hand at the palm (1.9 studs along the arm), the lantern hung from its Grip (0.5 up)
  const lanternUp = (lift = 1) => { setRot('dan', 'ArmR', 2.2 * lift + 0.9 * (1 - lift), 0, 0.15); const L = put('lan', 'bt_lantern', BP, 0, 1);
    const j = CH.dan.P.ArmR; CH.dan.g.updateMatrixWorld(true); const hp = j.localToWorld(v3(0, -1.9, 0)); L.quaternion.identity(); L.position.set(hp.x, hp.y - 0.5, hp.z);
    SET.lantern(0, v3(hp.x, hp.y - 0.3, hp.z), 2.4); return hp; };
  const EP3 = v3(0.4, 0, -50.5);
  const monster3 = (open = 0.5, rise = 1, jawsUp = 1) => {
    put('eye', 'bt_monster_eye', v3(EP3.x, -2.2 + 3.6 * rise, EP3.z), 0, ES);
    const j = put('jaws', 'bt_monster_jaws', v3(EP3.x, -0.55 - 3 * (1 - jawsUp), EP3.z + 3.2), 0, 1.3, PI / 2);
    const U = j.getObjectByName('JawUpper'), L = j.getObjectByName('JawLower');
    U.rotation.x = -0.5 * open; L.rotation.x = 0.2 * open;
    const w = j.getObjectByName('Water'); if (w) w.visible = false;
    SET.lantern(1, v3(EP3.x, 3.0, EP3.z + 7), 2.4);  // fill: the lantern light reaching the monster
  };
  const meas = () => { { const v = v3(); let my = -9, mny = 9; const low = {}; CH.mia.g.updateMatrixWorld(true);
      CH.mia.g.traverse(n => { if (!n.isMesh || !n.visible) return; const P = n.geometry.attributes.position; for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(n.matrixWorld);
        if (v.x > BP.x - 2.55 && v.x < BP.x - 1.75) my = Math.max(my, v.y); if (v.y < 0.09) { const kk = n.name + '|' + n.parent.name; low[kk] = Math.min(low[kk] ?? 9, v.y); } mny = Math.min(mny, v.y); } });
      let sy = 9; obj.rb.updateMatrixWorld(true); obj.rb.traverse(n => { if (!n.isMesh || n.material.name !== 'Thwart') return; const P = n.geometry.attributes.position; for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(n.matrixWorld);
        if (v.x > BP.x - 2.55 && v.x < BP.x - 1.75 && v.y > 0.3) sy = Math.min(sy, v.y); } });
      console.warn('MEAS2 miaTopUnderSeat', my.toFixed(3), 'miaLowest', mny.toFixed(3), 'seatUnderside', sy.toFixed(3), JSON.stringify(low)); } const TH = THREE; const bx = o => { o.updateMatrixWorld(true); const b = new TH.Box3().setFromObject(o); return [b.min.toArray().map(x => +x.toFixed(2)), b.max.toArray().map(x => +x.toFixed(2))]; };
    console.warn('MEAS miaLegL', JSON.stringify(bx(CH.mia.P.LegL)), 'miaLegR', JSON.stringify(bx(CH.mia.P.LegR)), 'miaAll', JSON.stringify(bx(CH.mia.g)), 'danAll', JSON.stringify(bx(CH.dan.g)), 'danLegL', JSON.stringify(bx(CH.dan.P.LegL)));
    obj.rb.traverse(n => { if (n.isMesh && n.material.name === 'Thwart') { n.geometry.computeBoundingBox(); } }); };
  // Daniel standing in the boat (feet on the floorboards, y = FLOOR), Mia sitting on the stern seat / standing
  const SEAT_BACK_TOP = BP.y + (0.30 + RAISE) * BS;
  const danStand = (o = {}) => S('dan', v3(BP.x - 0.2, FLOOR, BP.z + 0.25), PI / 2 + 0.5, { t: 1, face: 'f_c_brave', calm: true, ...o });
  const miaSeat = (o = {}) => { const m = S('mia', v3(BP.x - 2.15, SEAT_BACK_TOP - 0.51, BP.z), -PI / 2, { t: 1, sit: true, face: 'worried', ...o }); return m; };
  const miaStand = (o = {}) => S('mia', v3(BP.x - 1.3, FLOOR, BP.z - 0.35), PI / 2 + 0.5, { t: 1, face: 'f_c_brave', calm: true, ...o });
  const squint = k => { const l = obj.eye && obj.eye.getObjectByName('LidTop'); if (l) { l.userData.r0 = l.userData.r0 || l.quaternion.clone(); l.quaternion.copy(l.userData.r0); l.rotateX(0.55 * k); } };
  const setups = {
    0: { P: [3.4, 2.7, -33.6], L: [0.2, 1.8, -47], f: () => { boat2(); dan({ face: 'scared' }); lanternUp(0.2); monster3(0, 1, 0); } },
    1: { P: [15, 1.3, -40.5], L: [0, 1.6, -45.5], f: () => { boat2(); dan({ face: 'scared' }); lanternUp(0.2); monster3(0.7, 1, 1); } },
    2: { P: [-3.0, 0.9, -36.0], L: [0.2, 2.8, -45], f: () => { boat2(); danStand({ lookAt: v3(0.4, 1.6, -50) }); lanternUp(1); monster3(0.3, 1, 1); } },
    3: { P: [-1.4, 7.5, -33.5], L: [0.2, 0.6, -45], f: () => { boat2(); dan({ face: 'scared' }); miaSeat({ face: 'closed' }); lanternUp(0.2); monster3(0.6, 1, 1); } },
    4: { P: [0.4, 2.2, -42.5], L: [0.4, 1.5, -50.5], f: () => { boat2(); monster3(0.3, 1, 1); squint(1); } },
    5: { P: [0.3, 2.9, -38.4], L: [-1.9, 0.4, -40], f: () => { boat2(); dan({ face: 'shock' }); miaUnder({ lookAt: v3(0.3, 2.9, -38.4) }); lanternUp(1); meas(); } },
    6: { P: [-0.1, 1.9, -39.5], L: [-1.6, 0.5, -40], f: () => { boat2(); dan({ face: 'shock' }); miaUnder({ lookAt: v3(-0.1, 1.9, -39.5), face: 'worried' }); lanternUp(1); } },
    7: { P: [-6.0, 1.0, -35], L: [-1.2, 0.7, -40], f: () => { boat2(); dan(); miaUnder(); lanternUp(0); } },
    8: { P: [-1.2, 2.0, -36.4], L: [-1.0, 1.3, -40], f: () => { boat2(); dan({ face: 'worried' }); miaSeat({ face: 'sad' }); lanternUp(0.5); } },
    9: { P: [-5.2, 1.0, -35.5], L: [-0.8, 2.0, -40], f: () => { boat2(); danStand(); miaStand(); lanternUp(1); } },
    10: { P: [-1.0, 1.9, -36.6], L: [-1.0, 1.2, -40], f: () => { boat2(); dan({ face: 'closed' }); miaSeat({ face: 'closed' }); lanternUp(0); } },
    11: { P: [-9.0, 1.8, -40.0], L: [-1.0, 0.6, -40], f: () => { boat2(); dan(); miaUnder(); lanternUp(0); } },
  };
  for (const [k, st] of Object.entries(setups)) {
    const i = +k;
    T.SHOTS[i] = (u, t) => { look('lakeNight', BP); hideAll(); st.f(u, t); E.cam(); };
    T.SUB[i] = [{ tag: 'test', P: st.P, L: st.L, drift: 0 }];
  }
}
