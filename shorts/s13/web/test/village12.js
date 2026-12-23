// s12 VILLAGE + FOG CHECK (the village part, docs/MODELS_12.md 5): fixed lenses on the lower village props, the fog ceiling
// from below, the fog sea from above, the fall through it and the storm look. Lines 0-15 (FRAC 0.5):
//   TEST=village12 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15 FRAC=0.5 node src/render.js stills 540 960
// 0 village wide from a roof  1 the well  2 a market stall  3 a lane + gardens  4 the cart + benches  5 trunk lanterns
// 6 the ceiling straight up from the square  7 the ceiling between trunks (low, long lens)  8 the fog sea from above
// 9 trunks into the fog sea (close)  10 inside the fog (the fall, y 24)  11 just under the fog (y 13, looking down)
// 12 storm: Daniel hangs (rain)  13 storm: the house falls  14 storm + lightning flash  15 the catch square with the crowd
export default function (E, T) {
  const { v3, S, look, cam, SET, PI } = E; const M = SET.MAP;
  const V = [], FU = { u: 0.5 };   // FU.u: the shot's progress (view 10 falls through the fog)
  const add = (lk, P, L, f) => V.push({ lk, P, L, f });
  const C = () => M.Catch, c = (x, y, z) => C().clone().add(v3(x, y, z));
  const near = (o, dx, dy, dz) => (o ? o.position.clone().add(v3(dx, dy, dz)) : c(10, 2, 10));
  const pol = (deg, r, y) => c(Math.sin(deg * PI / 180) * r, y, Math.cos(deg * PI / 180) * r);
  add('below', () => pol(-40, 44, 12), () => c(0, 2, 0));
  add('below', () => { const w = SET.villageWell ? SET.villageWell.position : pol(150, 17.5, 0), d = w.clone().sub(C()).setY(0).normalize(); return w.clone().addScaledVector(d, -6).add(v3(1.5, 2.4, 0)); }, () => near(SET.villageWell, 0, 1.4, 0));
  add('below', () => pol(-78, 9, 2.2), () => pol(-78, 16.5, 1.3));
  add('below', () => pol(-30, 16, 2.4), () => pol(-15, 26, 2.5));
  add('below', () => pol(70, 8.5, 2.0), () => pol(66, 15, 0.8));
  add('below', () => { const T = SET.T.T1; return v3(T.x, 3, T.z).add(C().clone().sub(v3(T.x, 0, T.z)).setY(0).setLength(T.r + 14)); }, () => { const T = SET.T.T1; return v3(T.x, 10, T.z); });
  add('below', () => c(0.5, 1.7, 3), () => c(0.6, 40, -1));
  add('below', () => pol(30, 12, 1.6), () => pol(170, 30, 15));
  add('tnight', () => c(10, 44, 60), () => c(-6, 26, 0));
  add('tnight', () => { const T = SET.T.T1; return v3(T.x + 14, 36, T.z + 16); }, () => { const T = SET.T.T1; return v3(T.x, 29, T.z); });
  add('tstorm', () => c(1.5, 33 - 22 * FU.u, 2.5), () => c(0, 27 - 22 * FU.u, 0), t => { S('dan', c(0, 27.4 - 22 * FU.u, 0), 0.5 + t * 0.6, { t, fall: 1, face: 'f_c_terror' }); });
  add('below', () => c(4, 13, 10), () => c(0, 2, -4));
  add('tstorm', () => M.Storm.clone().add(v3(5.5, 1.2, 5.5)), () => M.Storm.clone().add(v3(0, -0.5, 0)), t => { SET.hang(t, {}); SET.rain({ c: M.Storm.clone().setY(30), r: 14, h: 26, n: 1600, k: 1 }); SET.wind(1, {}); });
  add('tstorm', () => v3(-14, 66, 40), () => v3(0, 58, 14), t => { SET.homeFall(1.15); SET.rain({ c: v3(-6, 50, 26), r: 16, h: 26, n: 1600, k: 1 }); });
  add('tstorm', () => v3(-8, 56, 40), () => v3(-20, 50, 26), t => { S('dan', SET.bridges.homeStorm.at(0.45), 0, { t, calm: true }); SET.rain({ c: v3(-14, 40, 30), r: 16, h: 30, n: 1800, k: 1 }); if (SET.lightning) SET.lightning(1); else SET.flash(1); });
  add('below', () => c(5, 3.2, 14), () => c(0, 3, 0), t => { ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'].forEach((id, k) => { const a = k / 8 * 2 * PI + 0.3, r = 3.5 + (k % 2); S(id, c(Math.sin(a) * r, 0, Math.cos(a) * r), a + PI, { t: t + k, armsUp: 1, calm: true }); }); });
  V.forEach((v, i) => { delete T.SUB[i];
    T.SHOTS[i] = (u, t) => { FU.u = u; const P = v.P(), L = v.L(); look(v.lk, L); if (v.f) v.f(t); cam(P, P, L, L, u); }; });
}
