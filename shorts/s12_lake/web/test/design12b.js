// s12 DESIGN TESTS part 2 (TEST=design12b): the land sets with lake assets (kitchen, bedroom, square + bowl, dock + crowd).
// Uses the stub world of sets.js (square at SQ, dock.glb at z -11) + bt_kitchen / bt_bedroom placed at the reserved frames.
export default function (E, T) {
  const { v3, PI, S, look, SET, place, CH, THREE, FRAMES } = E;
  const obj = {};
  const put = (k, name, pos, ry = 0, s = 1) => { if (!obj[k]) obj[k] = place(name, pos.clone(), ry, s, null, { shadow: true });
    const o = obj[k]; o.visible = true; o.position.copy(pos); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; };
  const K = v3(400, 0, 0), R = v3(460, 0, 0);
  const node = (o, n) => { o.updateMatrixWorld(true); const x = o.getObjectByName(n); return x ? x.getWorldPosition(v3()) : null; };
  const kit = () => put('kit', 'bt_kitchen', K, 0, 1), bed = () => put('bed', 'bt_bedroom', R, 0, 1);
  const setups = {
    0: { look: 'kitNight', P: [400.0, 2.3, -3.6], L: [399.2, 1.2, 0.0], f: () => { const k = kit();
        const sd = node(k, 'SeatDaniel'), sm = node(k, 'SeatMia');
        S('dan', v3(sd.x, sd.y - 0.57, sd.z), PI, { t: 1, sit: true, face: 'f_c_brave', headX: 0.35 });
        S('mia', v3(sm.x, sm.y - 0.51, sm.z), -PI / 2, { t: 1, sit: true, face: 'happy', headX: 0.35 });
        const lp = node(k, 'LampSpot'); SET.lantern(0, v3(lp.x, lp.y - 1.2, lp.z), 1.6); SET.lantern(1, v3(400, 2.2, -2.4), 1.2); } },
    1: { look: 'kitNight', P: [403.5, 2.6, 3.4], L: [399.6, 1.2, -0.5], f: () => { const k = kit();
        const sd = node(k, 'SeatDaniel'), sm = node(k, 'SeatMia');
        S('dan', v3(sd.x, sd.y - 0.57, sd.z), PI, { t: 1, sit: true, face: 'f_c_brave', headX: 0.35 });
        S('mia', v3(sm.x, sm.y - 0.51, sm.z), -PI / 2, { t: 1, sit: true, face: 'happy', headX: 0.35 });
        const lp = node(k, 'LampSpot'); SET.lantern(0, v3(lp.x, lp.y - 1.2, lp.z), 1.6); } },
    2: { look: 'bedNight', P: [458.0, 2.2, 2.2], L: [458.0, 1.3, -1.6], f: () => { const b = bed();
        const e = node(b, 'BedDanielEdge'); S('dan', v3(e.x + 0.4, 0, e.z + 1.2), PI + 0.3, { t: 1, face: 'f_c_brave', point: 0.0, emote: 'point', et: -0.6, eo: { hold: 0.6 } });
        const lp = node(b, 'LampSpot'); SET.lantern(0, v3(lp.x, lp.y + 0.6, lp.z + 0.8), 1.6); } },
    3: { look: 'lakeNight', P: [3.5, 2.4, 4.5], L: [0, 1.6, 13.5], f: () => {
        S('mayor', v3(0, 0, 15.0), PI, { t: 1, face: 'normal', hold: 0.8 });
        for (let k = 0; k < 6; k++) S('c' + k, v3(-5 + k * 2, 0, 8.5 + (k % 2) * 1.2), 0.0 + (k - 2.5) * 0.1, { t: 1 + k });
        S('dan', v3(1.6, 0, 9.5), 0.2, { t: 1, face: 'worried' }); S('mom', v3(2.6, 0, 9.0), 0.1, { t: 1, face: 'worried' }); S('dad', v3(3.8, 0, 9.4), 0.0, { t: 1, face: 'worried' }); S('mia', v3(0.7, 0, 9.0), 0.2, { t: 1, face: 'worried' });
        SET.lantern(0, v3(0, 2.8, 12.5), 2.0); SET.lantern(1, v3(2.5, 2.6, 7.5), 1.6); } },
    4: { look: 'lakeNight', P: [0.0, 2.6, -24.0], L: [0, 1.6, -9.5], f: () => {   // from the water: the town on the shore, backs to the lake
        for (let k = 0; k < 8; k++) S('c' + k, v3(-7 + k * 2, 0, -7.6 + (k % 2) * 0.4), PI, { t: 1 + k });
        S('mom', v3(-0.6, 0.45, -10.6), PI, { t: 1 }); S('dad', v3(0.7, 0.45, -10.3), PI, { t: 1 }); S('mayor', v3(0.2, 0.45, -9.2), PI, { t: 1 });
        SET.lantern(0, v3(0, 2.5, -12.5), 2.2); } },
    5: { look: 'lakeNight', P: [2.6, 1.9, -16.4], L: [0, 1.3, -12.0], f: () => {    // on the dock: the mayor, Daniel, Mom; the boat waiting
        S('dan', v3(0.0, 0.45, -13.2), -0.3, { t: 1, face: 'scared' }); S('mayor', v3(0.5, 0.45, -11.8), PI - 0.4, { t: 1, face: 'normal' });
        S('mom', v3(-0.6, 0.45, -12.0), PI - 0.2, { t: 1, face: 'worried' });
        SET.lantern(0, v3(1.2, 2.4, -14.5), 2.2); } },
    6: { look: 'lakeDay', P: [0, 1.6, -9.5], L: [0, 1.2, 0], f: () => lineup(0.5, 0) },
    7: { look: 'lakeDay', P: [0, 1.6, -9.5], L: [0, 1.2, 0], f: () => lineup(1.2, 0) },
    8: { look: 'lakeDay', P: [0, 1.6, -9.5], L: [0, 1.2, 0], f: () => lineup(0.5, 7) },
    9: { look: 'lakeDay', P: [0, 1.6, -9.5], L: [0, 1.2, 0], f: () => lineup(1.2, 7) },
  };
  const CL = ['point', 'confused', 'hold', 'takel', 'look', 'whoa', 'relief', 'eat', 'drink', 'cheer', 'hello', 'crouch', 'clap'];
  const IDS = ['dan', 'mia', 'mom', 'dad', 'mayor', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];
  function lineup(et, k0) { IDS.forEach((id, k) => { if (k < k0 || k >= k0 + 7) return; S(id, v3(-4.2 + (k - k0) * 1.4, 0, 0), 0, { t: 1, calm: true, emote: CL[k], et: -et, eo: { hold: 9 } }); }); }
  for (const [k, st] of Object.entries(setups)) {
    const i = +k;
    T.SHOTS[i] = (u, t) => { look(st.look, v3(...st.L)); for (const o of Object.values(obj)) o.visible = false; st.f(u, t); E.cam(); };
    T.SUB[i] = [{ tag: 'test', P: st.P, L: st.L, drift: 0 }];
  }
}
