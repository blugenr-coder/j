// s12 HOUSES CHECK (houses part, docs/MODELS_12.md 2.3): fixed close lenses on the tree-house cabins (no drift).
//   TEST=houses12 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8 FRAC=0.5 node src/render.js stills 540 960
// 0 home front 3/4 (night)  1 home E side + pulley (day)  2 home W side + chimney (day)  3 home back braces into T0 (day)
// 4 home roof close (day)  5 cabin c (T5)  6 cabin a (T6)  7 cabin b (T7)  8 home front with the family (day)
export default function (E, T) {
  const { v3, S, look, cam, SET } = E; const M = SET.MAP;
  const V = [];
  const add = (lk, P, L, f) => V.push({ lk, P, L, f });
  const cab = (i, d, h, side = 0) => { const c = SET.cabins[i], f = v3(Math.sin(c.ry), 0, Math.cos(c.ry)), s = v3(f.z, 0, -f.x);
    return [() => c.P.clone().addScaledVector(f, d).addScaledVector(s, side).add(v3(0, h, 0)), () => c.P.clone().add(v3(0, 3.2, 0))]; };
  add('tnight', () => v3(6.5, 64.6, 23.5), () => v3(0, 64.2, 11.5));
  add('tday', () => v3(13.5, 65.5, 18.5), () => v3(4.5, 64.5, 10.5));
  add('tday', () => v3(-13, 65, 19), () => v3(-4, 65, 10.5));
  add('tday', () => v3(15, 66, 3), () => v3(0, 65, 8));
  add('tday', () => v3(3.5, 71, 21), () => v3(0, 67, 11));
  add('tday', ...cab(0, 13, 4, 5)); add('tday', ...cab(1, 13, 4, -5)); add('tday', ...cab(2, 13, 4, 5));
  add('tday', () => v3(2, 65.5, 27), () => v3(0, 64.5, 12), t => { S('dan', M.HomePorch, Math.PI, { t, calm: true }); S('dad', v3(2.2, 62, 15.5), Math.PI, { t, calm: true }); S('mia', v3(-2.6, 62, 15.8), Math.PI, { t, calm: true }); });
  V.forEach((v, i) => { delete T.SUB[i];
    T.SHOTS[i] = (u, t) => { const P = v.P(), L = v.L(); look(v.lk, L); if (v.f) v.f(t); cam(P, P, L, L, u); }; });
}
