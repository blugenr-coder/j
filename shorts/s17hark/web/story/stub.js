// s17 ("Silent After Dark", video #17) SETUP STUB: one placeholder shot per line so the project renders end to end with the
// Piper placeholder voice and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (the #15 / #13 / #12 acts
// are the reference: /home/user/j/shorts/s15run/web/story/act*.js, /home/user/j/shorts/s13/web/story/act*.js,
// docs/shotlist_15_ref.md, docs/shotlist_13_ref.md, docs/shotlist_12_ref.md). Nothing here is meant to survive.
// Each line: Daniel (and Mia / Dad on some lines) standing at SET.MAP.Stub (sets.js's stub street) under one of the placeholder
// looks, an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + the default drift). Real shots key every
// camera move / action on W(line, 'word'), never on seconds (the voice will be swapped for the user's recording).
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'dad' | 'mom')].
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, who] = table[i] || ['knight', 'normal', ''];
    shots[i] = (u, t) => {
      const feet = SET.MAP.Stub.clone();
      look(lk, feet);
      S('dan', feet, Math.PI, { t, face, calm: true });   // rotY 0 faces -Z: PI faces the lens (+Z)
      if (who) S(who, feet.clone().add(v3(1.7, 0, -0.5)), Math.PI - 0.3, { t: t + 1, face: 'normal', calm: true });
      cam();
    };
    const st = SET.MAP.Stub;
    sub[i] = [{ tag: 'stub', L: [st.x + (table[i] && table[i][2] ? 0.85 : 0), st.y + 1.3, st.z], a: (i % 2 ? 10 : -10), e: 4, head: 0.09, ease: 'inOut' }];
  }
  return { lines, shots, sub };
}
// the placeholder look of every line (the story's places): the night street (knight), the bedroom / kitchen at night (kroom),
// the sunset well plant (kdusk, line 8), the daytime flashes (kday: the mailman 1, the well echo 9)
export const STUB_TABLE = {
  0: ['knight', 'scared', ''], 1: ['kday', 'worried', ''], 2: ['knight', 'scared', ''], 3: ['kroom', 'happy', 'mia'], 4: ['knight', 'scared', 'mia'],
  5: ['knight', 'scared', ''], 6: ['knight', 'normal', ''], 7: ['knight', 'normal', ''], 8: ['kdusk', 'normal', 'dad'], 9: ['kday', 'happy', 'dad'],
  10: ['kroom', 'normal', 'mia'], 11: ['kroom', 'scared', 'mia'], 12: ['kroom', 'scared', 'mia'], 13: ['kroom', 'worried', 'mia'], 14: ['kroom', 'scared', 'mia'],
  15: ['kroom', 'happy', ''], 16: ['kroom', 'worried', 'mia'], 17: ['knight', 'scared', ''], 18: ['kroom', 'scared', 'mia'], 19: ['kroom', 'scared', 'mia'],
  20: ['knight', 'scared', 'mia'], 21: ['knight', 'scared', 'mia'], 22: ['knight', 'scared', 'mia'], 23: ['knight', 'scared', 'mia'], 24: ['knight', 'scared', ''],
  25: ['knight', 'scared', 'mia'], 26: ['knight', 'scared', 'mia'], 27: ['knight', 'scared', 'mia'], 28: ['knight', 'worried', 'mia'], 29: ['knight', 'brave', 'mia'],
  30: ['knight', 'shock', 'mia'], 31: ['knight', 'shock', ''], 32: ['knight', 'brave', ''], 33: ['knight', 'happy', 'mia'], 34: ['knight', 'happy', ''],
  35: ['knight', 'normal', ''],
};
