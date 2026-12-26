// s20 ("I Was Too Big For The Door", video #20) SETUP STUB: one placeholder shot per line so the project renders end to end with
// the user's real voice (build/timing.json) and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (the references:
// /home/user/j/shorts/s19chair/web/story/act*.js (the newest grammar), s18frost, s15run, s13; docs/shotlist_19_ref.md,
// shotlist_18_ref.md, shotlist_15_ref.md, shotlist_13_ref.md).
// Each line: Daniel (and Mia / Mom on some lines) standing on the stub sidewalk at SET.MAP.Stub (sets.js) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~8 % of the frame height, eased orbit + the default drift).
// Real shots key every camera move / action on W(line, 'word'), never on seconds (the voice will be swapped for the user's
// recording: docs/VOICE_20.md).
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'mom')].
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, who] = table[i] || ['fday', 'normal', ''];
    shots[i] = (u, t) => {
      const feet = SET.MAP.Stub.clone();
      look(lk, feet);
      S('dan', feet, Math.PI, { t, face, calm: true });   // rotY 0 faces -Z: PI faces the lens (+Z)
      if (SET.groundFeet) SET.groundFeet('dan', () => feet.y);
      if (who) { const p = feet.clone().add(v3(1.7, 0, -0.5)); S(who, p, Math.PI - 0.3, { t: t + 1, face: 'normal', calm: true }); if (SET.groundFeet) SET.groundFeet(who, () => p.y); }
      cam();
    };
    const st = SET.MAP.Stub;
    sub[i] = [{ tag: 'stub', L: [st.x + (table[i] && table[i][2] ? 0.85 : 0), st.y + 1.3, st.z], a: (i % 2 ? 12 : -12), e: 6, head: 0.08, ease: 'inOut' }];
  }
  return { lines, shots, sub };
}
// the placeholder look of every line (docs/SCRIPT.md beats): fday = the square by day (the Door, the line of kids, the roles: 0-6,
// 8, 10-15, 19-20), fnight = moonlight (7 the wall asleep, 16-18 night 1 half moon, 21-23 night 2 three-quarter, 24-35 night 3
// full), froom = Daniel's bedroom (9, the hoodie + Mom), fsun = the morning (36-37). Line 0 is day THEN night in the real cut.
const D = 'fday', N = 'fnight';
export const STUB_TABLE = {
  0: [D, 'happy', ''], 1: [D, 'scared', ''], 2: [D, 'normal', ''], 3: [D, 'happy', ''], 4: [D, 'happy', ''], 5: [D, 'happy', ''],
  6: [D, 'happy', 'mia'], 7: [N, 'normal', ''], 8: [D, 'normal', ''], 9: ['froom', 'normal', 'mom'], 10: [D, 'happy', 'mia'],
  11: [D, 'worried', ''], 12: [D, 'worried', ''], 13: [D, 'sad', ''], 14: [D, 'sad', ''], 15: [D, 'sad', ''], 16: [N, 'brave', ''],
  17: [N, 'scared', ''], 18: [N, 'worried', ''], 19: [D, 'normal', ''], 20: [D, 'normal', ''], 21: [N, 'scared', ''], 22: [N, 'worried', ''],
  23: [N, 'worried', ''], 24: [N, 'scared', ''], 25: [N, 'scared', ''], 26: [N, 'scared', ''], 27: [N, 'brave', ''], 28: [N, 'brave', ''],
  29: [N, 'brave', ''], 30: [N, 'brave', ''], 31: [N, 'scared', ''], 32: [N, 'happy', ''], 33: [N, 'brave', ''], 34: [N, 'happy', ''],
  35: [N, 'happy', 'mom'], 36: ['fsun', 'happy', ''], 37: ['fsun', 'happy', 'mia'],
};
