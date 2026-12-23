// s14 ("Never Climb the Mountain", video #14) SETUP STUB: one placeholder shot per line so the project renders end to end with
// the user's voice and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (s12's acts are the reference:
// /home/user/j/shorts/s12/web/story/act*.js, docs/shotlist_12_ref.md). Nothing here is meant to survive.
// Each line: Daniel (and Mia / Dad / Mom on some lines) standing at SET.MAP.Stub (sets.js's stub ground) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + the default drift).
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
// the placeholder look of every line (the story's places): the town at night, home, the path, the crater, sunrise, by day
const R = (a, b, v) => Object.fromEntries(Array.from({ length: b - a + 1 }, (_, k) => [a + k, v(a + k)]));
export const STUB_TABLE = {
  0: ['mnight', 'normal', ''], 1: ['mnight', 'scared', ''], 2: ['mnight', 'blank', ''], 3: ['mnight', 'sad', ''],
  4: ['mhome', 'happy', 'dad'], 5: ['mhome', 'normal', 'mia'], 6: ['mdawn', 'happy', 'dad'], 7: ['mhome', 'smile', 'mia'],
  8: ['mhome', 'normal', 'mia'], 9: ['mhome', 'sad', ''], 10: ['mday', 'normal', ''], 11: ['mday', 'worried', ''], 12: ['mhome', 'shock', ''],
  13: ['mhome', 'scared', ''], 14: ['mpath', 'scared', ''], 15: ['mpath', 'normal', ''], 16: ['mpath', 'scared', ''],
  ...R(17, 26, i => ['mcrater', 'scared', i >= 18 && i <= 21 ? 'mia' : '']),
  ...R(27, 33, i => ['mcrater', i >= 29 ? 'happy' : 'scared', '']),
  34: ['mnight', 'normal', ''], 35: ['mnight', 'smile', ''], 36: ['mdawn', 'happy', 'mia'], 37: ['mdawn', 'grin', 'mom'], 38: ['mhome', 'smile', 'dad'],
  39: ['mnight', 'happy', ''], 40: ['mcrater', 'happy', 'dad'], 41: ['mday', 'smile', 'mia'], 42: ['mday', 'grin', 'mia'],
};
