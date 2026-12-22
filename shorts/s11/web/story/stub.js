// s11 ("Rainy Mia", video #11) FORK STUB (setup): one placeholder shot per line so the project renders end to end with the
// Piper placeholder voice and 0 page errors. NOT the cut: the design / act authors replace act1-3.js wholesale (the s8 acts
// are kept for reference in s8/web/story/act*.js; nothing here is meant to survive).
// Each line: Daniel standing in one of s8's existing sets (the town square: open cobbles at (0, 0, 15); the living room FRAMES.LIV) under an r8
// look, an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + default drift).
// Table entry: [look, where, camera yaw deg, face]. where: 'town' (the square, world (0, 0, 15)) | 'liv' (FRAMES.LIV).
export const WHERE = {
  town: { fr: null, p: [0, 0, 15], ry: Math.PI },               // the cobbled square's south edge, facing the street (+Z)
  liv: { fr: 'LIV', p: [0.8, 0, 1.6], ry: Math.PI - 0.12 },    // in front of the coffee table, facing the front windows (+Z)
};
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, FRAMES } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, where, a, face] = table[i] || ['day', 'town', 0, 'smile'], w = WHERE[where];
    shots[i] = (u, t) => {
      const O = w.fr ? FRAMES[w.fr] : v3(0, 0, 0), feet = v3(...w.p).add(O);
      look(lk, feet);
      S('dan', feet, w.ry, { t, face, calm: true });
      cam();
    };
    const s = { tag: 'stub', L: [w.p[0], w.p[1] + 1.3, w.p[2]], a: a + (i % 2 ? 10 : -10), e: 4, head: 0.09, ease: 'inOut' };
    if (w.fr) s.fr = w.fr;
    sub[i] = [s];
  }
  return { lines, shots, sub };
}
