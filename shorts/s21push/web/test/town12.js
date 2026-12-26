// s12 TOWN BUILDINGS CHECK (r2-buildings part, docs/MODELS_12.md 13): fixed close lenses on the school / shop / party gazebo.
//   TEST=town12 STILLS=<dir> SHOTS=0,1,...,15 FRAC=0.5 node src/render.js stills 540 960
// 0 school front 3/4  1 school E: play tower, slide, swing  2 school back: braces into T2  3 bell cupola  4 school front + Dad / kids
// 5 shop front  6 shop E: hoist  7 shop back: braces into T3  8 fruit crates close  9 gazebo front  10 cake table
// 11 gazebo back: lantern strings to the poles  12 party at night  13 school at night  14 shop at night  15 kid on the slide run-out
export default function (E, T) {
  const { v3, S, look, cam, SET } = E; const M = SET.MAP;
  const V = [];
  const add = (lk, P, L, f) => V.push({ lk, P: () => P, L: () => L, f });
  add('tday', v3(45, 73.5, 13), v3(38, 72.5, 0));
  add('tday', v3(53, 73, 5), v3(45.5, 71.5, -2));
  add('tday', v3(47.5, 74, -9.5), v3(38, 73.5, -5.5));
  add('tday', v3(42.5, 80, 5.5), v3(38, 78.6, -1));
  add('tday', v3(33, 72.6, 15), v3(38, 72, 4), t => { S('dad', M.School, Math.PI * 0.9, { t, calm: true }); S('x2', v3(35.5, 70, 6.5), 2.6, { t, calm: true }); S('x4', v3(45.6, 70, 5.4), Math.PI, { t, calm: true }); });
  add('tday', v3(-39.5, 60.6, -3.5), v3(-42.5, 59.6, -12));
  add('tday', v3(-33.5, 61, -10.5), v3(-38.8, 60.2, -14));
  add('tday', v3(-33, 63.5, -16.5), v3(-42, 63, -19.5));
  add('tday', v3(-41.6, 59.9, -7.8), v3(-42, 58.7, -11));
  add('tday', v3(8, 69, -30.5), v3(8, 67.6, -40.6));
  add('tday', v3(9.8, 68.8, -36.6), v3(8, 67.2, -40.6));
  add('tday', v3(21, 71, -35), v3(8, 68.5, -43));
  add('tnight', v3(15, 69.5, -29.5), v3(8, 67.5, -40));
  add('tnight', v3(45, 73.5, 13), v3(38, 72.5, 0));
  add('tnight', v3(-39.5, 60.6, -3.5), v3(-42.5, 59.6, -12));
  add('tday', v3(49, 71.6, 8), v3(45.7, 70.6, 3), t => { S('x4', v3(45.7, 70, 4.8), Math.PI, { t, calm: true }); });
  V.forEach((v, i) => { delete T.SUB[i];
    T.SHOTS[i] = (u, t) => { const P = v.P(), L = v.L(); look(v.lk, L); if (v.f) v.f(t); cam(P, P, L, L, u); }; });
}
