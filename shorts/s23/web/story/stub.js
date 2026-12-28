// s23 ("Never Look Back", video #23) SETUP STUB: one placeholder shot per line so the project renders end to end on the
// Piper placeholder voice (build/timing.json) with 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (the
// references: /home/user/j/shorts/s22stand/web/story/act*.js + s21push (the newest grammar), s15run, s13; docs/shotlist_22_ref.md,
// shotlist_21_ref.md, shotlist_15_ref.md, shotlist_13_ref.md).
// Each line: Daniel (and Mia / Mom / Grandpa / the baker on some lines) standing on the stub sidewalk at SET.MAP.Stub (sets.js)
// under one of the placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, eased orbit + the default drift).
// Real shots key every camera move / action on W(line, 'word'), never on seconds: the voice is a PIPER PLACEHOLDER and the user's
// recording replaces it later (docs/VOICE_23.md).
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'mom' | 'gpa' | 'baker' | 'dad')].
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, who] = table[i] || ['fdusk', 'normal', ''];
    shots[i] = (u, t) => {
      const feet = SET.MAP.Stub.clone();
      look(lk, feet);
      S('dan', feet, Math.PI, { t, face, calm: true });   // rotY 0 faces -Z: PI faces the lens (+Z)
      if (SET.groundFeet) SET.groundFeet('dan', () => feet.y);
      if (who && E.CH[who]) { const p = feet.clone().add(v3(1.7, 0, -0.5)); S(who, p, Math.PI - 0.3, { t: t + 1, face: 'normal', calm: true }); if (SET.groundFeet) SET.groundFeet(who, () => p.y); }
      cam();
    };
    const st = SET.MAP.Stub;
    sub[i] = [{ tag: 'stub', L: [st.x + (table[i] && table[i][2] ? 0.85 : 0), st.y + 1.3, st.z], a: (i % 2 ? 12 : -12), e: 6, head: 0.08, ease: 'inOut' }];
  }
  return { lines, shots, sub };
}
// the placeholder look of every line (docs/SCRIPT.md beats): fdusk = the orange + purple DUSK on Bakery Street (0-17, 34, 36),
// froom = Daniel's bedroom window (8-9), fsunset = the crossing at SUNSET (18-33: the net, the worm, the flight, the nest),
// fday = daylight (35: the bolted covers, the baker's best bread).
const D = 'fdusk', U = 'fsunset', R = 'froom';
export const STUB_TABLE = {
  0: [D, 'scared', ''], 1: [D, 'scared', ''], 2: [D, 'normal', 'baker'], 3: [D, 'normal', 'mia'], 4: [D, 'happy', 'gpa'], 5: [D, 'happy', 'mia'],
  6: [D, 'normal', 'gpa'], 7: [D, 'worried', ''], 8: [R, 'normal', ''], 9: [R, 'scared', ''], 10: [D, 'scared', ''], 11: [D, 'sad', ''],
  12: [D, 'normal', 'mia'], 13: [D, 'scared', 'mia'], 14: [D, 'sad', ''], 15: [D, 'sad', ''], 16: [D, 'normal', 'gpa'], 17: [D, 'brave', 'gpa'],
  18: [U, 'brave', ''], 19: [U, 'worried', ''], 20: [U, 'scared', ''], 21: [U, 'scared', ''], 22: [U, 'scared', ''], 23: [U, 'scared', ''],
  24: [U, 'scared', 'gpa'], 25: [U, 'scared', ''], 26: [U, 'worried', ''], 27: [U, 'scared', ''], 28: [U, 'worried', ''], 29: [U, 'worried', ''],
  30: [U, 'worried', ''], 31: [U, 'brave', ''], 32: [U, 'scared', ''], 33: [U, 'happy', 'mia'], 34: [D, 'normal', ''], 35: ['fday', 'happy', 'baker'],
  36: [D, 'happy', 'mia'],
};
