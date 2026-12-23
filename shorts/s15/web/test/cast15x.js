// exploration: the candidate avatars (hair donors for Mia 22, Mr. Hobbs, townspeople)
export default function (E, T) {
  const { v3, PI, look, cam, S, CH } = E;
  const A = ['av_crowd_15', 'av_crowd_20', 'av_crowd_10', 'av_crowd_02', 'av_crowd_28', 'av_crowd_13', 'av_crowd_44', 'av_crowd_27', 'av_crowd_11', 'av_crowd_23', 'av_crowd_05', 'av_crowd_16', 'av_crowd_40', 'av_crowd_34', 'av_crowd_21'];
  A.forEach((a, k) => { if (!CH['q' + k]) E.makeChar('q' + k, { av: a }); });
  const row = (ids, t) => ids.forEach((id, k) => { const p = v3((k - (ids.length - 1) / 2) * 1.5, 0, -4); S(id, p, PI + 0.0, { t, face: 'normal', calm: true }); });
  T.SHOTS[0] = (u, t) => { look('rgrey', v3(0, 1, -4)); row(['mia', 'q0', 'q1', 'q2', 'q3'], t); cam(); };
  T.SHOTS[1] = (u, t) => { look('rgrey', v3(0, 1, -4)); row(['q4', 'q5', 'q6', 'q7', 'q8'], t); cam(); };
  T.SHOTS[2] = (u, t) => { look('rgrey', v3(0, 1, -4)); row(['q9', 'q10', 'q11', 'q12', 'q13', 'q14'], t); cam(); };
  for (const i of [0, 1, 2]) T.SUB[i] = [{ tag: 'd', P: [0, 1.6, 4.2], L: [0, 1.4, -4], drift: 0 }];
}
