// s12 BRIDGES CHECK (bridges part, docs/MODELS_12.md section 5): fixed close lenses on the bridge / deck / ladder / rope /
// dressing models. TEST=bridges12 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9 FRAC=0.5 node src/render.js stills 540 960
// 0 homeSchool bridge close (walker)  1 home deck edge + anchor posts + lantern  2 deck underside braces / brackets (home)
// 3 storm ladder top + hatch  4 storm rope  5 party dressing close  6 shop dressing close  7 school dressing + walker
// 8 storm deck where it meets the trunk (the plank cut)  9 homeFall(0.6) (bridges swinging, anchor posts)
export default function (E, T) {
  const { v3, S, look, cam, SET } = E; const M = SET.MAP;
  const V = [];
  const add = (lk, P, L, f) => V.push({ lk, P, L, f });
  add('tday', () => SET.bridges.homeSchool.at(0.3).add(v3(-2.5, 1.8, 3.2)), () => SET.bridges.homeSchool.at(0.55).add(v3(0, 0.6, 0)), t => { const br = SET.bridges.homeSchool; S('dan', br.at(0.5), Math.atan2(br.dir.x, br.dir.z), { t, calm: true }); });
  add('tnight', () => v3(-3.5, 63.4, 24.5), () => v3(-3.5, 62.3, 19.5), t => { S('dan', M.HomePorch, Math.PI, { t, calm: true }); });
  add('tday', () => v3(9, 52, 24), () => v3(0, 57.5, 12));
  add('tnight', () => v3(-24.5, 51.6, 35.5), () => v3(-26.5, 49.6, 31.2));
  add('tstorm', () => M.StormRope.clone().add(v3(2.8, 4.2, 3.2)), () => M.StormRope.clone().add(v3(0, 3.6, 0)));
  add('tday', () => v3(4, 68.6, -27.5), () => v3(10, 68.2, -34), t => { S('x2', v3(9, 66, -34), Math.PI * 0.8, { t, calm: true }); });
  add('tday', () => v3(-35, 61.0, -1.5), () => v3(-38.5, 60, -9));
  add('tday', () => v3(33, 71.8, 14.5), () => v3(38.5, 71.6, 6), t => { S('dad', v3(38, 70, 8.5), Math.PI, { t, calm: true }); });
  add('tnight', () => v3(-21, 54.5, 33), () => v3(-28.5, 50, 25.5));
  add('tstorm', () => v3(-14, 66, 40), () => v3(0, 58, 14), t => { SET.homeFall(0.6); });
  V.forEach((v, i) => { delete T.SUB[i];
    T.SHOTS[i] = (u, t) => { const P = v.P(), L = v.L(); look(v.lk, L); if (v.f) v.f(t); cam(P, P, L, L, u); }; });
}
