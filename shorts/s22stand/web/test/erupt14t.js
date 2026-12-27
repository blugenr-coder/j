// s14 ERUPTION clip check (sets part): lines 22-26 + 33 replaced by fixed moving lenses on SET.eruptAt(story time).
//   TEST=erupt14t T0=69.9 T1=85.2 OUT=<dir>/erupt node src/render_range.js video 360 640 24
export default function (E, T) {
  const { v3, look, cam, SET } = E;
  const M = () => SET.MAP;
  const L = {
    22: { look: 'mcrater', sub: () => { const r = SET.onRim(0.9, 21); return [{ tag: 'a', P: [r.x, r.y + 7, r.z], P1: [r.x * 0.9, r.y + 6, r.z + 1.5], L: [0, 132, -240], drift: 0 }]; } },
    23: { look: 'mnight', sub: () => [{ tag: 'b', P: [6, 5, -10], P1: [5, 6, -14], L: [0, 150, -230], drift: 0 }] },
    24: { look: 'mnight', sub: () => [{ tag: 'c', P: [44, 30, 30], P1: [36, 26, 22], L: [-14, 3, -16], drift: 0 }], old: 1 },
    25: { look: 'mnight', sub: () => [{ tag: 'd', P: [40, 34, -20], P1: [24, 22, 0], L: [0, 30, -110], L1: [0, 2, -30], drift: 0 }] },
    26: { look: 'mnight', sub: () => [{ tag: 'e', P: [7, 10, -2], P1: [5, 7, 10], L: [0, 0, -30], L1: [0, 0, 20], drift: 0 }] },
  };
  for (const [i, v] of Object.entries(L)) {
    T.SHOTS[i] = (u, lt) => { const t = E.CUR.T; look(v.look, v3(0, 0, -100)); SET.eruptAt(t);
      if (v.old) { SET.oldRiver.set(Math.min(1, (t - 76.0) / 2.6)); }
      E.CUR.fill = 0.6; cam(); };
    T.SUB[i] = v.sub();
  }
}
