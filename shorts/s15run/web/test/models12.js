// s12 MODELS CHECK (models audit, docs/MODELS_12.md): one FIXED lens per model / set (no drift, no sub-shots), the same 20
// views for every model agent's before.jpg / after.jpg. Lines 0-19 (FRAC 0.5). Run:
//   TEST=models12 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19 FRAC=0.5 node src/render.js stills 540 960
// 0 porch  1 town wide  2 fog sea  3 storm hang  4 school  5 shop  6 party  7 walk branch  8 homeStorm bridge  9 neighbours
// 10 village money shot  11 square  12 lanes  13 fog ceiling  14 hands field  15 the house falling (homeFall 1.15)
// 16 crack branch snapping (snap 0.7)  17 Mom + bracelet  18 village trunk / roots  19 storm ladder + deck
export default function (E, T) {
  const { v3, S, look, cam, SET } = E; const M = SET.MAP;
  const V = [];
  const add = (lk, P, L, f) => V.push({ lk, P, L, f });
  const C = () => M.Catch;
  // 0 home porch (hook)
  add('tnight', () => v3(2, 65.5, 27), () => v3(0, 64, 12), t => { S('dan', M.HomePorch, Math.PI, { t, calm: true }); S('dad', v3(2.2, 62, 15.5), Math.PI, { t, calm: true }); S('mia', v3(-2.6, 62, 15.8), Math.PI, { t, calm: true }); });
  // 1 town wide
  add('tnight', () => v3(30, 84, 75), () => v3(-5, 58, 0));
  // 2 fog sea from above, trunks into fog
  add('tnight', () => v3(-6, 46, 62), () => v3(-30, 26, 0));
  // 3 storm branch + hang
  add('tstorm', () => M.Storm.clone().add(v3(5.5, 1.2, 5.5)), () => M.Storm.clone().add(v3(0, -0.5, 0)), t => { SET.hang(t, {}); SET.rain({ c: M.Storm.clone().setY(30), r: 14, h: 26, n: 1600, k: 1 }); SET.wind(1, {}); });
  // 4 school deck
  add('tday', () => v3(30, 74.5, 22), () => v3(38, 71.5, 0));
  // 5 shop deck
  add('tday', () => v3(-30, 62.5, 6), () => v3(-41, 59, -12));
  // 6 party deck
  add('tday', () => v3(18, 70.5, -22), () => v3(7, 67, -38));
  // 7 walk branch + crack branch (home tree sides)
  add('tnight', () => v3(-13, 61.5, 13), () => SET.walkBranch.at(0.55), t => { S('dan', SET.walkBranch.at(0.3), -Math.PI / 2, { t, calm: true }); });
  // 8 homeStorm bridge, storm deck, ladder
  add('tnight', () => v3(-8, 56, 40), () => v3(-20, 50, 26), t => { S('dan', SET.bridges.homeStorm.at(0.45), 0, { t, calm: true }); });
  // 9 neighbour houses + homeT5 bridge
  add('tday', () => v3(28, 64, 62), () => v3(46, 55, 40));
  // 10 village money shot (fog ceiling above, village below)
  add('below', () => C().clone().add(v3(4, 3.5, 30)), () => C().clone().add(v3(0, 9, 0)));
  // 11 village square eye level
  add('below', () => C().clone().add(v3(-6, 1.7, 9)), () => C().clone().add(v3(6, 2.5, -12)), t => { S('dan', C().clone().add(v3(-3, 0, 3)), 2.5, { t, calm: true }); });
  // 12 village lanes / houses
  add('below', () => C().clone().add(v3(34, 5, 22)), () => C().clone().add(v3(-4, 3, 0)));
  // 13 fog ceiling from below
  add('below', () => C().clone().add(v3(0, 2, 18)), () => C().clone().add(v3(0, 20, -10)));
  // 14 hands field from above
  add('tstorm', () => M.Storm.clone().add(v3(6, 7, 10)), () => C().clone().setY(27), t => { SET.hang(t, {}); SET.hands(1); });
  // 15 the house falling
  add('tstorm', () => v3(-14, 66, 40), () => v3(0, 58, 14), t => { SET.homeFall(1.15); SET.rain({ c: v3(-6, 50, 26), r: 16, h: 26, n: 1600, k: 1 }); });
  // 16 crack branch snapping
  add('tdusk', () => v3(14, 60, 14), () => SET.crackBranch.at(0.55), t => { SET.crackBranch.snap(0.7); });
  // 17 mom + bracelet medium
  add('tnight', () => v3(1.2, 63.6, 19.5), () => v3(0, 63.2, 15.5), t => { S('mom', v3(0, 62, 15.5), 0, { t, calm: true }); SET.bracelet('mom'); });
  // 18 trunk / roots in the village
  add('below', () => C().clone().add(v3(9, 4, 6)), () => v3(-30, 5, 22));
  // 19 ladder + storm deck close
  add('tnight', () => v3(-22, 50, 37), () => v3(-26.5, 46, 31.4));
  V.forEach((v, i) => { delete T.SUB[i];
    T.SHOTS[i] = (u, t) => { const P = v.P(), L = v.L(); look(v.lk, L); if (v.f) v.f(t); cam(P, P, L, L, u); }; });
}
