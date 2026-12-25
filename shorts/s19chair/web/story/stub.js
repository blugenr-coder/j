// s19 ("Never Sit Down", video #19) SETUP STUB: one placeholder shot per line so the project renders end to end with the Piper
// placeholder voice and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (the references:
// /home/user/j/shorts/s18frost/web/story/act*.js (the newest grammar), s15run, s13, s17hark; docs/shotlist_18_ref.md,
// shotlist_15_ref.md, shotlist_13_ref.md, shotlist_17_ref.md).
// Each line: Daniel (and Mia / Dad / Mom on some lines) standing on the stub sidewalk at SET.MAP.Stub (sets.js) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~8 % of the frame height, eased orbit + the default drift).
// Real shots key every camera move / action on W(line, 'word'), never on seconds (the voice will be swapped for the user's
// recording: docs/VOICE_19.md).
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
// the placeholder look of every line (docs/SCRIPT.md beats): fday = the sunny town by day (street / porch / square by day),
// froom = interiors by day (living room 0-1, classroom 4, kitchen 5-7, bakery 8-10, school hallway 11-13, bathroom 14),
// fnight = moonlight blue (20 living room at night, 21-31 the midnight square), fsun = sunrise (32-37 the square at dawn).
export const STUB_TABLE = {
  0: ['froom', 'scared', ''], 1: ['froom', 'worried', ''], 2: ['fday', 'scared', ''], 3: ['fday', 'worried', ''], 4: ['froom', 'normal', ''],
  5: ['froom', 'normal', 'dad'], 6: ['froom', 'happy', 'mia'], 7: ['froom', 'scared', 'mom'], 8: ['froom', 'worried', 'mia'], 9: ['froom', 'scared', 'mia'],
  10: ['froom', 'scared', 'mia'], 11: ['froom', 'worried', ''], 12: ['froom', 'scared', ''], 13: ['froom', 'worried', ''], 14: ['froom', 'scared', ''],
  15: ['fday', 'worried', 'dad'], 16: ['fday', 'scared', 'dad'], 17: ['fday', 'scared', 'mia'], 18: ['fday', 'scared', 'mia'], 19: ['fday', 'scared', ''],
  20: ['fnight', 'worried', 'mia'], 21: ['fnight', 'scared', 'mia'], 22: ['fnight', 'scared', ''], 23: ['fnight', 'scared', 'mia'], 24: ['fnight', 'scared', 'mia'],
  25: ['fnight', 'scared', 'mia'], 26: ['fnight', 'scared', ''], 27: ['fnight', 'brave', ''], 28: ['fnight', 'brave', ''], 29: ['fnight', 'brave', 'mia'],
  30: ['fnight', 'brave', 'mia'], 31: ['fnight', 'brave', ''], 32: ['fsun', 'scared', ''], 33: ['fsun', 'happy', 'dad'], 34: ['fsun', 'happy', 'dad'],
  35: ['fsun', 'happy', 'dad'], 36: ['fsun', 'happy', 'mia'], 37: ['fsun', 'normal', ''],
};
