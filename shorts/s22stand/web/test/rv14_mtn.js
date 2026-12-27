// s14 MODEL REVIEW: mtn14 lenses without captions + review lenses (slots 20+: the crater, Mia on her ledge).
import { nocap } from './rv14_nocap.js';
import mtn from './mtn14.js';
export default function (E, T) {
  nocap(); mtn(E, T);
  const { v3, look, cam, SET, S } = E;
  const M = () => SET.MAP;
  const L = {
    20: { look: 'mcrater', P: () => { const r = SET.onRim(0.55, 22); return [r.x, r.y + 12, r.z]; }, L: () => { const p = M().DragonPool; return [p.x, p.y, p.z]; } },
    21: { look: 'mcrater', P: () => { const r = SET.onRim(0.2, 23); return [r.x, r.y + 18, r.z]; }, L: () => { const p = M().DragonPool; return [p.x, p.y - 2, p.z]; } },
    22: { look: 'mcrater', mia: 1, P: () => { const e = M().EdgeTop; return [e.x + 0.479 * 5 + 0.878 * 2.5, e.y + 1.6, e.z - 0.878 * 5 + 0.479 * 2.5]; }, L: () => { const e = M().EdgeTop; return [e.x, e.y + 0.4, e.z]; } },
    23: { look: 'mnight', P: [10, 9, -2], L: [0, 0, -22], front: 0.7 },
    24: { look: 'mnight', P: [8, 4, 4], L: [0, 1, -14], front: 0.85 },
  };
  const val = f => (typeof f === 'function' ? f() : f);
  for (const [i, v] of Object.entries(L)) {
    T.SHOTS[i] = (u, t) => { look(v.look, v3(0, 0, -100)); if (v.front !== undefined) SET.lavaRiver.set(v.front);
      if (v.mia) { const e = M().EdgeTop, c = M().Mtn; S('mia', e.clone(), Math.atan2(e.x - c.x, e.z - c.z), { t, face: 'scared', calm: true }); }
      E.CUR.fill = 0.6; cam(); };
    T.SUB[i] = [{ tag: 'v' + i, P: val(v.P), L: val(v.L), drift: 0 }];
  }
}
