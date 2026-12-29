// s14 MODEL REVIEW: cast14 lenses without captions (Dad's flour + burnt brows, townspeople) + a Dad medium shot (slot 40).
import { nocap } from './rv14_nocap.js';
import cast from './cast14.js';
export default function (E, T) {
  nocap(); cast(E, T);
  const { v3, look, cam, S, PI } = E;
  T.SHOTS[40] = (u, t) => { look('mday', v3(0, 1.6, 8)); S('dad', v3(0, 0, 8), PI, { t, face: 'happy', calm: true }); E.CUR.fill = 0.7; E.warm.intensity = 0; cam(); };
  T.SUB[40] = [{ tag: 'd', P: [0.7, 1.9, 11.6], L: [0, 1.45, 8], drift: 0 }];
  T.SHOTS[41] = (u, t) => { look('mday', v3(0, 2.4, 8)); S('dad', v3(0, 0, 8), PI, { t, face: 'normal', calm: true }); E.CUR.fill = 0.7; E.warm.intensity = 0; cam(); };
  T.SUB[41] = [{ tag: 'd', P: [0.35, 2.5, 10.2], L: [0, 2.35, 8], drift: 0 }];
}
