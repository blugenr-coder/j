// lens probes for docs/shotlist.md (TEST=sl16p): view j on engine line j, staged by sl16.js's own shot function of `line` at story time T
import sl16 from './sl16.js';
export default function (E, T) {
  sl16(E, T, { probe: (E, H) => { const { v3, rel, orb, at, LEO, LRY, H35, C35, PI } = { ...H, PI: Math.PI };
    const L = (s, f, y) => rel(LEO, LRY, s, f, y);
    const raw = window.PROBE16 || [];
    return raw.map(([line, tag, Tt, P, Lk]) => ({ line, tag, T: Tt, P: v3(...P), L: v3(...Lk) })).concat(window.PROBE16 ? [] : [
      ...[-1.3, -0.7, 0.7, 1.3].map(a => ({ line: 34, tag: 'hug', T: 129.6, P: orb(H35, Math.PI - 0.35, a, 2.4, 1.75), L: at(H35, 1.6) })),
      ...[-0.7, 0.7].map(a => ({ line: 35, tag: 'catch', T: 132.8, P: orb(H35, Math.PI - 0.35, a, 3.2, 1.8), L: at(H35.clone().lerp(H35.clone().set(H35.x + 1.7, 0, H35.z - 0.3), 0.5), 1.6) })),
      { line: 29, tag: 'warm', T: 112.6, P: L(0.2, 3.2, 2.4), L: L(-1.1, 0, 1.45) },
      { line: 29, tag: 'flow', T: 114.4, P: L(0.5, 2.6, 2.1), L: L(-0.6, 0, 1.5) },
    ]); } });
}
