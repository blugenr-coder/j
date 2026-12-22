// s12 ("You Go, I Go", video #12) SETUP STUB: one placeholder shot per line so the project renders end to end with the Piper
// placeholder voice and 0 page errors. NOT the cut: the design / act authors replace act1-3.js wholesale (s11's acts are kept
// for reference in /home/user/j/shorts/s11/web/story/ and /tmp/claude-0/s/949951425115/scratchpad/s12/setup/s11_story_orig/).
// Each line: Daniel standing in the placeholder lake world of sets.js (the square or the dock) under a lake look, an r8
// sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + default drift). At night a warm lantern light
// (SET.lantern) lights his face from the camera side, as the real acts must.
// Table entry: [look, where, camera yaw deg, face]. where: 'sq' (the square, facing the town hall side +Z) | 'dock' (the dock
// deck, facing the shore +Z, the lake behind him).
export const WHERE = {
  sq: { p: [0, 0, 7.5], ry: Math.PI },
  dock: { p: [0, 0.45, -12.6], ry: Math.PI },
};
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, where, a, face] = table[i] || ['lakeNight', 'sq', 0, 'normal'], w = WHERE[where];
    shots[i] = (u, t) => {
      const feet = v3(...w.p);
      look(lk, feet);
      S('dan', feet, w.ry, { t, face, calm: true });
      if (E.LOOKS[lk].night && SET.lantern) SET.lantern(0, v3(w.p[0] + Math.sin(a * Math.PI / 180) * 1.4, w.p[1] + 2.2, w.p[2] + Math.cos(a * Math.PI / 180) * 1.4), 1);
      cam();
    };
    sub[i] = [{ tag: 'stub', L: [w.p[0], w.p[1] + 1.3, w.p[2]], a: a + (i % 2 ? 10 : -10), e: 4, head: 0.09, ease: 'inOut' }];
  }
  return { lines, shots, sub };
}
