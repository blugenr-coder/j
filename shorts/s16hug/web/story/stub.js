// s16hug ("Hug Before Midnight", video #16) SETUP STUB: one placeholder shot per line so the project renders end to end with
// the Piper placeholder voice and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (#12 / #13 / #14 acts
// are the reference: /home/user/j/shorts/s12/web/story/act*.js, docs/shotlist_12_ref.md, docs/shotlist_14_ref.md).
// Each line: Daniel (and Mia / Dad / Mom on some lines) standing at SET.MAP.Stub (sets.js's stub square) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + the default drift).
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'dad' | 'mom')].
// The real acts key every action on WORDS (W(line, 'word') from E.TIMING), never on absolute seconds: the voice is swapped later.
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, who] = table[i] || ['hnight', 'normal', ''];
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
// the placeholder look of every line: hnight = the square this year, hflash = last year (lines 7-12, Mia's flashback 15-18),
// hday = the square by day (line 13)
export const STUB_TABLE = {
  0: ['hnight', 'normal', ''], 1: ['hnight', 'scared', ''], 2: ['hnight', 'normal', ''], 3: ['hnight', 'normal', ''], 4: ['hnight', 'sad', ''],
  5: ['hnight', 'happy', 'mia'], 6: ['hflash', 'happy', ''], 7: ['hflash', 'scared', 'mia'], 8: ['hflash', 'scared', ''], 9: ['hflash', 'scared', 'mom'],
  10: ['hflash', 'shock', ''], 11: ['hflash', 'sad', ''], 12: ['hnight', 'sad', ''], 13: ['hday', 'sad', 'mia'],
  14: ['hnight', 'worried', 'mia'], 15: ['hflash', 'normal', 'mia'], 16: ['hflash', 'normal', 'mia'], 17: ['hflash', 'shock', ''], 18: ['hflash', 'shock', 'mia'],
  19: ['hnight', 'sad', 'mia'], 20: ['hnight', 'scared', ''], 21: ['hnight', 'normal', 'dad'], 22: ['hnight', 'scared', ''], 23: ['hnight', 'scared', ''],
  24: ['hnight', 'scared', ''], 25: ['hnight', 'scared', ''], 26: ['hnight', 'scared', ''], 27: ['hnight', 'shock', 'mia'], 28: ['hnight', 'normal', 'mom'],
  29: ['hnight', 'happy', 'mia'], 30: ['hnight', 'happy', ''], 31: ['hnight', 'happy', ''], 32: ['hnight', 'happy', ''], 33: ['hnight', 'smile', ''],
  34: ['hnight', 'happy', 'mia'], 35: ['hnight', 'happy', ''],
};
