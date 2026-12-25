// s14 MODEL REVIEW: props14t lenses without captions + reframed lenses (slots 20+), the town extras off where they block.
import { nocap } from './rv14_nocap.js';
import props from './props14t.js';
export default function (E, T) {
  nocap(); props(E, T);
  const { v3, look, cam } = E;
  const views = {
    20: { look: 'mday', P: [-5.5, 3.2, -25], L: [-15, 1.6, -37] },     // the burned houses (clear of the lamp post)
    21: { look: 'mday', P: [-2.5, 5, -22], L: [-16, 1.0, -36] },
    22: { look: 'mday', P: [-5.0, 2.4, -8.0], L: [-13, 1.0, -13.6] },  // the melted swing (no extras)
    23: { look: 'mnight', P: [6.0, 1.5, -56.6], L: [7.8, 0.0, -61.2], fov: 50 },  // the footprints past TURN BACK
    24: { look: 'mnight', P: [5.2, 2.6, -55.0], L: [8.0, 0.2, -62.5] },
    25: { look: 'mday', P: [-4.0, 3.6, -13.5], L: [-15, 1.0, -30] },    // the burned half wide (swing + houses)
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = () => { look(v.look, v3(...v.L)); E.CUR.fill = 0.6; E.warm.intensity = 0; E.CUR.townMode = 'none'; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0, ...(v.fov ? { fov: v.fov } : {}) }];
  }
  // the footprints: along SET.path.at(0.03 .. 0.09), a low lens looking up the path
  { const PA = u => E.SET.path.at(u); const pr = [[26, 0.025, 0.07, 1.1, 1.3], [27, 0.04, 0.085, 0.6, 0.9], [28, 0.045, 0.055, 0.5, 1.7], [29, 0.07, 0.08, -0.6, 1.4]];
    for (const [i, a, b, side, h] of pr) { const A = PA(a), B = PA(b), d = B.clone().sub(A).setY(0).normalize(), sd = v3(d.z, 0, -d.x);
      const P = A.clone().addScaledVector(sd, side); P.y = E.gy(P.x, P.z) + h; const L = B.clone(); L.y = E.gy(L.x, L.z) + 0.1;
      T.SHOTS[i] = () => { look('mnight', L); E.CUR.fill = 0.7; E.warm.intensity = 0; E.CUR.townMode = 'none'; cam(); };
      T.SUB[i] = [{ tag: 'd', P: P.toArray(), L: L.toArray(), drift: 0, fov: 55 }]; } }
  const sh1 = T.SHOTS[1], sh2 = T.SHOTS[2]; T.SHOTS[1] = (u, t) => { sh1(u, t); E.CUR.townMode = 'none'; }; T.SHOTS[2] = (u, t) => { sh2(u, t); E.CUR.townMode = 'none'; };
}
