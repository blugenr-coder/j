// s14 FACE FLIP CHECK: Daniel / Dad / Mia close-ups with many face keys (slots 40-45), no captions
import { nocap } from './rv14_nocap.js';
import cast from './cast14.js';
export default function (E, T) {
  nocap(); cast(E, T);
  const { v3, look, cam, S, PI } = E;
  const FACES = [['happy', 'talk', 'sad', 'scared', 'laugh', 'spicy'], ['proud', 'sneeze', 'chew', 'fright', 'kiss', 'normal']];
  const mk = (slot, id, row) => { T.SHOTS[slot] = (u, t) => { look('mday', v3(0, 1.8, 8));
      FACES[row].forEach((f, k) => S(k === 0 ? id : ['t1', 't2', 't3', 't4', 't5'][k - 1], v3(-3.1 + k * 1.25, 0, 8), PI, { t, face: f, calm: true }));
      E.CUR.fill = 0.7; E.warm.intensity = 0; cam(); };
    T.SUB[slot] = [{ tag: 'd', P: [0, 2.0, 14.5], L: [0, 1.7, 8], drift: 0 }]; };
  mk(40, 'dan', 0); mk(41, 'dan', 1); mk(42, 'dad', 0); mk(43, 'mia', 0);
  // Daniel alone, each face, close
  ['happy', 'talk', 'laugh', 'spicy', 'sneeze', 'scared', 'proud', 'sad'].forEach((f, k) => { const s = 30 + k;
    T.SHOTS[s] = (u, t) => { look('mday', v3(0, 1.9, 8)); S('dan', v3(0, 0, 8), PI, { t, face: f, calm: true }); E.CUR.fill = 0.7; E.warm.intensity = 0; cam(); };
    T.SUB[s] = [{ tag: 'd', P: [0.2, 2.0, 9.8], L: [0, 1.95, 8], drift: 0 }]; });
}
