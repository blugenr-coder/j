// hunt2 probes: [line, tag, T, P, L, extra]
export default function (E, A) {
  const { W, rel, orb, LEO, LRY, F, M15, RYM15 } = A, v3 = E.v3, out = [], Ar = p => p.toArray();
  const ML = M15.clone().setY(0.95);
  for (const t of [W(15, 'leo#1') + 0.05, W(15, 'me') + 0.2]) for (const [a, R, y] of [[0.3, 3.3, 1.55], [-0.2, 3.3, 1.55], [0.45, 3.0, 1.3]]) out.push([15, 'found', t, Ar(orb(M15, RYM15, a, R, y)), Ar(ML)]);
  return out;
}
