// s18 ("Don't Move When The Music Stops", video #18) SETUP STUB: one placeholder shot per line so the project renders end to end
// with the Piper placeholder voice and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (the #15 / #13 /
// #17 acts are the reference: /home/user/j/shorts/s15run/web/story/act*.js, /home/user/j/shorts/s13/web/story/act*.js,
// /home/user/j/shorts/s17hark/web/story/act*.js; docs/shotlist_15_ref.md, shotlist_13_ref.md, shotlist_17_ref.md).
// Each line: Daniel (and Mia / Dad / Mom on some lines) standing on the stub sidewalk at SET.MAP.Stub (sets.js) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + the default drift).
// Real shots key every camera move / action on W(line, 'word'), never on seconds (the voice will be swapped for the user's
// recording: docs/VOICE_18.md).
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'dad' | 'mom')].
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
// the placeholder look of every line (the story's places, docs/SCRIPT.md beats): fday = the sunny street, froom = the house /
// school by day (6 bathroom, 7 trophies, 8 kitchen, 9 living room, 10 kitchen), fgold = golden hour (33-36), fdark = 37's ending.
export const STUB_TABLE = {
  0: ['fday', 'scared', ''], 1: ['fday', 'worried', ''], 2: ['fday', 'scared', ''], 3: ['fday', 'normal', ''], 4: ['fday', 'worried', ''],
  5: ['fday', 'normal', ''], 6: ['froom', 'happy', 'dad'], 7: ['froom', 'happy', ''], 8: ['froom', 'happy', 'mia'], 9: ['froom', 'happy', 'dad'],
  10: ['froom', 'happy', 'mom'], 11: ['fday', 'normal', 'mia'], 12: ['fday', 'scared', 'mia'], 13: ['fday', 'worried', 'mia'], 14: ['fday', 'scared', ''],
  15: ['fday', 'scared', ''], 16: ['fday', 'worried', 'mia'], 17: ['fday', 'scared', 'mia'], 18: ['fday', 'scared', 'dad'], 19: ['fday', 'scared', 'dad'],
  20: ['fday', 'scared', 'mia'], 21: ['fday', 'scared', 'mia'], 22: ['fday', 'scared', 'mia'], 23: ['fday', 'brave', 'mia'], 24: ['fday', 'scared', 'mia'],
  25: ['fday', 'scared', ''], 26: ['fday', 'scared', 'mia'], 27: ['fday', 'brave', ''], 28: ['fday', 'brave', 'mia'], 29: ['fday', 'brave', 'mia'],
  30: ['fday', 'scared', 'mia'], 31: ['fday', 'scared', ''], 32: ['fday', 'scared', ''], 33: ['fgold', 'happy', 'mia'], 34: ['fgold', 'happy', 'dad'],
  35: ['fgold', 'happy', 'dad'], 36: ['fgold', 'happy', 'mia'], 37: ['fday', 'normal', ''],
};
