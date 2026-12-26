// s21 ("Never Stop Pushing", video #21) SETUP STUB: one placeholder shot per line so the project renders end to end with the user's
// real voice (build/timing.json) and 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (the references:
// /home/user/j/shorts/s20door/web/story/act*.js + s19chair (the newest grammar), s18frost, s15run, s13; docs/shotlist_20_ref.md,
// shotlist_19_ref.md, shotlist_18_ref.md, shotlist_15_ref.md, shotlist_13_ref.md).
// Each line: Daniel (and Mia / Mom on some lines) standing on the stub sidewalk at SET.MAP.Stub (sets.js) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~8 % of the frame height, eased orbit + the default drift).
// Real shots key every camera move / action on W(line, 'word'), never on seconds (docs/VOICE_21.md).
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
// the placeholder look of every line (docs/SCRIPT.md beats): fdusk = MAIN STREET in permanent dusk (0-4, 10, 18-20, 22-31),
// froom = interiors (5-8 kitchen + classroom, 14 the kitchen at notch one, 21 the cramped kitchen, 34 the sting), fnight = moonlight
// (9 Dad asleep, 11-13 + 15 the night shift / notch one), fstorm = the hailstorm (16-17), fsun = the first sunshine (32-33, 35 opens
// sunny; its pull-out to night and 36 the laced hands are night in the real cut).
const D = 'fdusk', N = 'fnight', R = 'froom';
export const STUB_TABLE = {
  0: [D, 'normal', ''], 1: [D, 'happy', ''], 2: [D, 'worried', ''], 3: [D, 'worried', ''], 4: [D, 'happy', ''], 5: [R, 'happy', ''],
  6: [R, 'normal', 'mom'], 7: [R, 'happy', 'mia'], 8: [R, 'normal', ''], 9: [N, 'happy', ''], 10: [D, 'happy', ''], 11: [N, 'normal', 'mia'],
  12: [N, 'worried', 'mia'], 13: [N, 'scared', ''], 14: [R, 'worried', ''], 15: [N, 'brave', ''], 16: ['fstorm', 'worried', ''], 17: ['fstorm', 'scared', ''],
  18: [D, 'worried', ''], 19: [D, 'worried', ''], 20: [D, 'scared', ''], 21: [R, 'normal', 'mom'], 22: [D, 'sad', 'mia'], 23: [D, 'brave', 'mia'],
  24: [D, 'scared', ''], 25: [D, 'scared', ''], 26: [D, 'worried', ''], 27: [R, 'happy', ''], 28: [D, 'brave', ''], 29: [D, 'brave', 'mom'],
  30: [D, 'scared', ''], 31: [D, 'happy', ''], 32: ['fsun', 'happy', ''], 33: ['fsun', 'happy', ''], 34: [R, 'happy', 'mom'], 35: ['fsun', 'happy', 'mia'],
  36: [N, 'happy', 'mia'],
};
