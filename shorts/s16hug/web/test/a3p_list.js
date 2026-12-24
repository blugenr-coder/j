// act3 lens probes: [line, tag, T, P, L, A3O overrides]
export default function (E) {
  const { W, rel, LEO, LRY } = E.ACT3, A = p => p.toArray(), L = (s, f, y) => A(rel(LEO, LRY, s, f, y));
  return [
    [24, 'legs', W(24, 'eight') + 0.2, L(-0.4, 2.6, 1.25), L(-0.9, 0, 1.75)],
    [25, 'back', W(25, 'back'), L(-0.3, 2.8, 1.8), L(-0.8, 0, 1.4)],
    [26, 'pale', W(26, 'eleven'), L(0.0, 1.9, 1.8), L(-0.8, 0, 1.7)],
    [27, 'slam', W(27, 'slammed') + 0.15, L(-0.1, 3.0, 2.0), L(-1.4, 0, 1.4)],
    [27, 'glasses', W(27, 'glasses') + 0.5, L(0.0, 2.1, 1.95), L(-0.9, 0.1, 1.75)],
    [27, 'glasses', W(27, 'glasses') + 0.5, L(0.0, 1.6, 1.9), L(-0.9, 0.1, 1.75)],
    [30, 'fall', W(30, 'off'), L(-0.4, 2.4, 1.85), L(-0.9, 0, 1.5)],
  ];
}
