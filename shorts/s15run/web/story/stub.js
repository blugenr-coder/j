// s15 ("Never Stop Running", video #15) SETUP STUB: one placeholder shot per line so the project renders end to end with the
// user's voice and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (#12 / #13 acts are the reference:
// /home/user/j/shorts/s12/web/story/act*.js, /home/user/j/shorts/s13/web/story/act*.js, docs/shotlist_12_ref.md,
// docs/shotlist_14_ref.md). Nothing here is meant to survive.
// Each line: Daniel (and Mia / Dad on some lines) standing at SET.MAP.Stub (sets.js's stub ground) under one of the placeholder
// looks, an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + the default drift).
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'dad' | 'mom')].
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, who] = table[i] || ['mnight', 'normal', ''];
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
// the placeholder look of every line (the story's places): the running town by day (rday), the night run + the baker (rnight),
// inside the cloud (rcloud, lines 20-29), the cloud fallen / blue sky (rblue, lines 36-41)
const R = (a, b, v) => Object.fromEntries(Array.from({ length: b - a + 1 }, (_, k) => [a + k, v(a + k)]));
export const STUB_TABLE = {
  0: ['rday', 'normal', ''], 1: ['rday', 'normal', ''], 2: ['rday', 'scared', ''], 3: ['rday', 'scared', ''], 4: ['rday', 'worried', ''],
  5: ['rday', 'normal', ''], 6: ['rday', 'normal', 'mia'], 7: ['rday', 'normal', 'dad'], 8: ['rday', 'normal', 'dad'], 9: ['rday', 'sad', ''],
  10: ['rday', 'sad', ''], 11: ['rday', 'sad', 'dad'], 12: ['rnight', 'normal', ''], 13: ['rday', 'normal', 'mia'], 14: ['rday', 'scared', 'mia'],
  15: ['rday', 'scared', ''], 16: ['rday', 'shock', ''], 17: ['rday', 'scared', ''], 18: ['rday', 'worried', ''], 19: ['rday', 'scared', ''],
  ...R(20, 29, i => ['rcloud', i >= 24 ? 'happy' : 'scared', i >= 23 ? 'mia' : '']),
  30: ['rday', 'normal', ''], 31: ['rday', 'normal', ''], 32: ['rday', 'normal', ''], 33: ['rday', 'shock', 'dad'], 34: ['rday', 'normal', 'dad'],
  35: ['rday', 'normal', ''], 36: ['rblue', 'happy', ''], 37: ['rblue', 'normal', ''], 38: ['rblue', 'normal', ''], 39: ['rblue', 'smile', ''],
  40: ['rblue', 'happy', 'dad'], 41: ['rblue', 'grin', 'mia'],
};
