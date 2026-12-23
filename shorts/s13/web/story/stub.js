// s13 ("Don't Blink", video #13) SETUP STUB: one placeholder shot per line so the project renders end to end with the user's
// voice and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (s12's acts are the reference:
// /home/user/j/shorts/s12/web/story/act*.js, docs/shotlist_12_ref.md). Nothing here is meant to survive.
// Each line: Daniel (and Mia on some lines) standing at SET.MAP.Stub (sets.js's stub ground) under one of the placeholder looks,
// an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + the default drift).
// Table entry: [look, Daniel's face, Mia in shot].
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, mia] = table[i] || ['bnight', 'normal', 0];
    shots[i] = (u, t) => {
      const feet = SET.MAP.Stub.clone();
      look(lk, feet);
      S('dan', feet, Math.PI, { t, face, calm: true });   // rotY 0 faces -Z: PI faces the lens (+Z)
      if (mia) S('mia', feet.clone().add(v3(1.7, 0, -0.5)), Math.PI - 0.3, { t: t + 1, face: 'normal', calm: true });
      cam();
    };
    const st = SET.MAP.Stub;
    sub[i] = [{ tag: 'stub', L: [st.x + (table[i] && table[i][2] ? 0.85 : 0), st.y + 1.3, st.z], a: (i % 2 ? 10 : -10), e: 4, head: 0.09, ease: 'inOut' }];
  }
  return { lines, shots, sub };
}
// the placeholder look of every line (the story's places): town / woods at night, home at night, the kitchen by day, the morning
export const STUB_TABLE = {
  0: ['bnight', 'normal'], 1: ['bwoods', 'blank'], 2: ['bday', 'normal'], 3: ['bwoods', 'blank'], 4: ['bwoods', 'scared'],
  5: ['bhome', 'normal', 1], 6: ['bhome', 'normal', 1], 7: ['bhome', 'normal'], 8: ['bwoods', 'blank'], 9: ['bday', 'normal', 1], 10: ['bday', 'sad', 1],
  ...Object.fromEntries([11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map(i => [i, ['bwoods', i >= 15 && i <= 18 ? 'scared' : 'blank', i >= 19 ? 1 : 0]])),
  24: ['bhome', 'normal', 1], 25: ['bhome', 'normal', 1], 26: ['bhome', 'normal', 1], 27: ['bhome', 'normal', 1], 28: ['bhome', 'normal', 1],
  ...Object.fromEntries([29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39].map(i => [i, ['bwoods', 'blank', i >= 31 ? 1 : 0]])),
  40: ['bdawn', 'happy'], 41: ['bdawn', 'smile', 1], 42: ['bdawn', 'happy', 1],
};
