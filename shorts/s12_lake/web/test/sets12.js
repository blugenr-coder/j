// s12 SET SHEET (TEST=sets12): every set of web/story/sets.js from the fov-85 lens at the angles docs/STAGING.md needs.
// Run: TEST=sets12 STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
// Not part of the cut. Characters are only stand-ins to check light on faces / scale (the cast owner poses them for real).
export default function (E, T) {
  const { v3, PI, S, look, SET, CH } = E;
  const M = SET.MAP, BP = M.BP, EP = M.EP, B = (x, y, z) => SET.B(x, y, z);
  const seatDan = () => { const p = B(-0.07 + 0.07, SET.BOAT.MID, 0); S('dan', v3(p.x, p.y - 0.57, p.z), PI / 2, { t: 1, sit: true, face: 'scared', calm: true }); };
  const lanternLow = () => { const L = SET.prop.lantern0; L.visible = true; L.position.copy(B(-0.6 / 1.8, SET.BOAT.FLOOR, 0.3 / 1.8)); L.quaternion.identity();
    const p = L.position; SET.lantern(0, v3(p.x, p.y + 0.5, p.z), 2.0); SET.pool(0, p.x, p.z, 4.5, 0.8); };
  const lanternUp = () => { if (!CH.dan) return; const _e = new E.THREE.Euler(2.2, 0, 0.15); CH.dan.P.ArmR.quaternion.setFromEuler(_e);
    const hp = SET.hold(SET.prop.lantern0, 'dan', 'ArmR'); SET.lantern(0, v3(hp.x, hp.y - 0.3, hp.z), 2.4); SET.pool(0, hp.x, hp.z, 4, 0.8); };
  const crowdSquare = () => { for (let k = 0; k < 10; k++) if (CH['c' + k]) S('c' + k, v3(-5.5 + (k % 5) * 2.6 + (k > 4 ? 1.2 : 0), 0, 7.8 - (k > 4 ? 1.6 : 0)), 0.0 + ((k * 37) % 7 - 3) * 0.05 + PI, { t: 1 + k, calm: true }); };
  const shoreRow = (ry = PI) => { for (let k = 0; k < 14; k++) if (CH['c' + k]) S('c' + k, v3(-13 + k * 2.0, 0, -7.6 + (k % 2) * 0.5), ry, { t: 1 + k, calm: true }); };
  const arm = (id, k, x, y = 0, z = 0) => { if (CH[id]) CH[id].P[k].quaternion.setFromEuler(new E.THREE.Euler(x, y, z)); };
  const st = {
    // A: the square
    0: { lk: 'lakeNight', P: [1.5, 2.2, 2.0], L: [0, 2.6, 16], f: () => { crowdSquare(); S('mayor', v3(0, 0, 15.0), 0, { t: 1 }); S('dan', v3(1.2, 0, 7.2), PI + 0.1, { t: 1, face: 'worried', calm: true }); SET.lantern(0, v3(0.8, 2.6, 5.4), 1.6); SET.lantern(1, v3(0, 2.8, 13), 1.8); } },
    1: { lk: 'lakeNight', P: [6, 14, -6], L: [0, 2, 14], f: () => { crowdSquare(); S('mayor', v3(0, 0, 15.0), 0, { t: 1 }); } },
    2: { lk: 'lakeNight', P: [0.6, 1.9, 10.6], L: [0, 1.7, 14.2], f: () => { S('mayor', v3(0, 0, 14.6), 0, { t: 1, face: 'normal' }); SET.slipText('Daniel'); const s = SET.prop.slip; s.visible = true; s.position.set(0.1, 2.05, 13.9); s.rotation.set(PI / 2, 0, 0); SET.lantern(0, v3(0.4, 2.6, 12.4), 1.8); } },
    3: { lk: 'lakeNight', P: [5.0, 6.4, 13.0], L: [7.4, 8.2, 15.2], f: () => { SET.clockAt(12, 0); } },
    4: { lk: 'lakeDay', P: [1.5, 2.0, 4.5], L: [0, 1.4, 14], f: () => { S('dan', v3(-0.6, 0, 12.4), 0.1, { t: 1, face: 'happy' }); S('mia', v3(0.8, 0, 12.2), -0.2, { t: 1, face: 'happy' }); SET.pile(18, 0.0, M.table.y, 12.7); } },
    // B / C: kitchen, bedroom
    5: { lk: 'kitNight', P: [403.6, 2.5, 3.3], L: [399.6, 1.3, -0.6], f: () => { SET.birthday(true);  const sd = M.kit.SeatDaniel, sm = M.kit.SeatMia;
        S('dan', v3(sd.x + 0.3, 0, sd.z + 0.4), PI - 0.3, { t: 1, face: 'happy', calm: true }); S('mia', v3(sm.x, sm.y - 0.51, sm.z), -PI / 2, { t: 1, sit: true, face: 'happy' }); } },
    6: { lk: 'kitNight', P: [400.6, 2.2, -3.4], L: [399.6, 1.2, 0.0], f: () => { const sd = M.kit.SeatDaniel, sm = M.kit.SeatMia, tc = M.kit.TableCentre;
        S('dan', v3(sd.x, sd.y - 0.57, sd.z), PI, { t: 1, sit: true, face: 'f_c_brave', headX: 0.35 }); S('mia', v3(sm.x, sm.y - 0.51, sm.z), -PI / 2, { t: 1, sit: true, face: 'happy', headX: 0.35 });
        SET.pile(30, tc.x - 0.2, tc.y, tc.z - 0.6); const c = SET.prop.crayon; c.visible = true; c.position.set(tc.x - 1.2, tc.y + 0.04, tc.z + 0.1); c.rotation.set(0, 1.1, 0); } },
    7: { lk: 'bedNight', P: [458.4, 2.2, 2.4], L: [458.0, 1.3, -1.6], f: () => { const e = M.bed.BedDanielEdge; S('dan', v3(e.x + 0.4, 0, e.z + 1.2), PI + 0.3, { t: 1, face: 'f_c_brave' }); } },
    // D: the dock
    8: { lk: 'lakeNight', P: [2.8, 2.0, -6.4], L: [0, 1.0, -14.5], f: () => { S('dan', v3(0, 0.45, -13.2), PI - 0.3, { t: 1, face: 'scared' }); S('mayor', v3(0.6, 0.45, -11.7), PI + 0.4, { t: 1 }); S('mom', v3(-0.6, 0.45, -12.0), PI - 0.2, { t: 1, face: 'worried' });
        SET.boatAt(M.boatDock, 0); SET.lantern(0, v3(1.0, 2.4, -11.0), 2.0); } },
    9: { lk: 'lakeNight', P: [0.0, 2.6, -26.0], L: [0, 1.6, -9.5], f: () => { shoreRow(PI); S('mom', v3(-0.5, 0.45, -13.4), PI, { t: 1 }); S('dad', v3(0.5, 0.45, -12.8), PI, { t: 1 }); SET.boatAt(M.boatDock, 0); } },
    // E: the lake
    10: { lk: 'lakeNight', P: [7.5, 3.2, -30.5], L: [0, 0.4, -41.5], f: () => { seatDan(); lanternLow(); SET.churn(BP.x, BP.z, E.T - 1.0, 3, 4.5); } },
    11: { lk: 'lakeNight', P: [3.4, 2.7, -33.6], L: [0.2, 1.8, -47], f: () => { seatDan(); lanternLow(); SET.monster({ rise: 1 }); } },
    12: { lk: 'lakeNight', P: [15, 1.6, -40.5], L: [0, 1.6, -45.5], f: () => { seatDan(); lanternLow(); SET.monster({ rise: 1, jaws: 1, open: 0.6 }); } },
    13: { lk: 'lakeNight', P: [-1.4, 7.5, -31.5], L: [0.2, 0.6, -45], f: () => { seatDan(); lanternLow(); SET.monster({ rise: 1, jaws: 1, open: 0.3 }); } },
    14: { lk: 'lakeNight', P: [-3.0, 1.6, -35.5], L: [0.2, 2.8, -45], f: () => { S('dan', v3(BP.x - 0.2, B(0, SET.BOAT.FLOOR, 0).y, BP.z + 0.25), PI / 2 + 0.5, { t: 1, face: 'f_c_brave', calm: true }); lanternUp(); SET.monster({ rise: 1, jaws: 1, open: 0 }); } },
    15: { lk: 'lakeNight', P: [0.4, 3.4, -42.0], L: [0.4, 1.6, -50.5], f: () => { SET.monster({ rise: 1, jaws: 0, open: 0, squint: 1 }); } },
    16: { lk: 'lakeNight', P: [6.0, 3.0, -34.0], L: [0.4, 1.4, -49], f: () => { seatDan(); lanternLow(); SET.monster({ rise: 1, jaws: 1, open: 0.6, slide: 1 }); SET.townLight(1); } },
    17: { lk: 'lakeNight', P: [6.0, 4.5, -6.0], L: [-2, 0.5, -40], f: () => { SET.lakeLanterns(1); SET.boatAt(M.boatDock, 0); } },
    18: { lk: 'lakeNight', P: [BP.x - 2.2, 1.5, BP.z + 0.6], L: [BP.x - 0.2, 0.2, BP.z + 0.05], f: () => { seatDan(); lanternLow(); const c = SET.prop.crayon; c.visible = true; c.position.copy(B(-0.25, SET.BOAT.FLOOR + 0.025, 0.08)); c.rotation.set(0, 0.4, 0); } },
    19: { lk: 'lakeNight', P: [-6, 1.8, -1.2], L: [-24, 1.2, -3.5], f: () => {} },
    20: { lk: 'lakeNight', P: [0, 18, -14], L: [0, 2, 12], f: () => { crowdSquare(); } },
    21: { lk: 'lakeNight', P: [0.6, 2.2, -36.5], L: [0, 2.2, -8], f: () => { shoreRow(PI); S('mom', v3(-0.5, 0.45, -13.4), PI, { t: 1 }); SET.boatAt(v3(0, 0, -40), 0); } },
    22: { lk: 'lakeNight', P: [0.5, 1.7, -9.0], L: [0, 1.0, -25], f: () => { SET.boatAt(M.boatDock, 0); } },
    23: { lk: 'kitNight', P: [396.6, 2.3, 3.2], L: [401, 1.4, -2.0], f: () => { SET.birthday(true); } },
    24: { lk: 'lakeNight', P: [0.4, 3.4, 19.5], L: [0, 1.2, 4], f: () => { crowdSquare(); S('mayor', v3(0, 0, 15.0), 0, { t: 1 }); } },
    25: { lk: 'lakeNight', P: [3.0, 1.7, -19.5], L: [0, 0.9, -14], f: () => { SET.boatAt(M.boatDock, 0); S('dan', v3(0.2, 0.45, -13.6), PI, { t: 1, face: 'scared' }); SET.lantern(0, v3(0.9, 2.2, -14.8), 1.8); } },
    26: { lk: 'lakeNight', P: [2.5, 0.9, -37.5], L: [0.4, 1.6, -50.5], f: () => { seatDan(); lanternLow(); SET.monster({ rise: 1, jaws: 1, open: 0.3 }); } },
    27: { lk: 'lakeNight', P: [-4, 2.2, -10.5], L: [0, 0.5, -30], f: () => { SET.lakeLanterns(1); SET.boatAt(M.boatDock, 0); } },
    28: { lk: 'lakeNight', P: [4.0, 2.4, -36.0], L: [0.4, 0.6, -48], f: () => { SET.monster({ rise: 1, jaws: 1, open: 0.2, sink: 0.5, blink: 1 }); SET.churn(0.4, -49, E.T - 0.6, 2, 3); } },
    29: { lk: 'bedNight', P: [461.2, 2.0, 2.6], L: [459, 1.5, -3.8], f: () => {} },
    30: { lk: 'lakeNight', P: [0.3, 2.1, 11.4], L: [0, 1.9, 14.6], f: () => { S('mayor', v3(0, 0, 14.8), 0, { t: 1, face: 'normal', calm: true }); arm('mayor', 'ArmR', 1.5, 0, -0.25); const hp = CH.mayor.P.ArmR.localToWorld(v3(0, -1.9, 0)); SET.slipAt(v3(hp.x, hp.y + 0.12, hp.z - 0.06), v3(0.3, 2.1, 11.4), 'Daniel'); SET.lantern(0, v3(0.3, 2.6, 12.6), 1.8); } },
    31: { lk: 'lakeNight', P: [0.9, 1.5, 9.4], L: [0, 1.2, 7.0], f: () => { S('mia', v3(0, 0, 7.0), PI - 0.2, { t: 1, face: 'sad', calm: true }); arm('mia', 'ArmR', 1.1, 0, 0.1); SET.hold(SET.prop.crayon2, 'mia', 'ArmR', 1.9, PI / 2); SET.lantern(0, v3(0.6, 2.2, 8.4), 1.4); } },
    32: { lk: 'kitNight', P: [401.0, 2.6, 1.6], L: [400, 1.15, 0.1], f: () => { const tc = M.kit.TableCentre; SET.pile(30, tc.x - 0.2, tc.y, tc.z - 0.6); const c = SET.prop.crayon; c.visible = true; c.position.set(tc.x + 0.5, tc.y + 0.04, tc.z - 0.1); c.rotation.set(0, 1.1, 0); } },
    33: { lk: 'lakeNight', P: [0.5, 2.3, 12.4], L: [0, 1.1, 13.5], f: () => { SET.bowlFill(false); SET.slipText('Nobody'); const sl = SET.prop.slip; sl.visible = true; sl.scale.setScalar(1.0); sl.position.set(0.02, M.bowl.y + 0.16, 13.5); sl.rotation.set(0, 0.5, 0); SET.lantern(0, v3(0.4, 2.4, 12.2), 1.5); } },
    34: { lk: 'lakeNight', P: [1.6, 1.6, -11.2], L: [0, 0.5, -13.0], f: () => { const g = SET.prop.glasses; g.visible = true; g.position.set(0.25, 0.45, -13.0); g.rotation.set(0, 0.6, 0); const L = SET.prop.lantern1; L.visible = true; L.position.set(-0.5, 0.45, -13.4); } },
    35: { lk: 'lakeNight', P: [1.4, 1.7, -11.0], L: [0, 1.3, -13.4], f: () => { S('dan', v3(0, 0.45, -13.4), PI - 0.3, { t: 1, face: 'worried', calm: true }); arm('dan', 'ArmR', 0.9, 0, 0.1); SET.hold(SET.prop.lantern0, 'dan', 'ArmR'); arm('dan', 'ArmL', 0.5, 0, -0.1); const o = SET.prop.oar; SET.hold(o, 'dan', 'ArmL', 1.9, 0.0, v3(0, 1.0, 0)); SET.lantern(0, v3(0.6, 2.2, -12.4), 1.6); } },
    36: { lk: 'lakeNight', P: [0.4, 14, -15.0], L: [0.4, 0, -15.3], f: () => { SET.boatAt(M.boatDock, 0); } },
    37: { lk: 'lakeNight', P: [0.4, 22, -45.0], L: [0.4, 0, -45.1], f: () => { seatDan(); SET.monster({ rise: 1, jaws: 1, open: 1, slide: 1 }); } },
    38: { lk: 'lakeNight', P: [9.0, 0.6, -44.5], L: [0.4, 0.6, -45.5], f: () => { seatDan(); SET.monster({ rise: 1, jaws: 1, open: 1, slide: 1 }); } },
  };
  for (const [k, s] of Object.entries(st)) {
    const i = +k;
    T.SHOTS[i] = (u, t) => { look(s.lk, v3(...s.L)); s.f(u, t); E.cam(); };
    T.SUB[i] = [{ tag: 'test', P: s.P, L: s.L, drift: 0 }];
  }
}
