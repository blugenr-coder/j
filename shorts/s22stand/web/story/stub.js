// s22 ("We Sleep Standing Up", video #22) SETUP STUB: one placeholder shot per line so the project renders end to end on the
// Piper placeholder voice (build/timing.json) with 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (the
// references: /home/user/j/shorts/s21push/web/story/act*.js + s20door (the newest grammar), s19chair, s18frost, s15run, s13;
// docs/shotlist_21_ref.md, shotlist_20_ref.md, shotlist_19_ref.md, shotlist_15_ref.md, shotlist_13_ref.md).
// Each line: Daniel (and Mia / Mom / Dad / the Mayor on some lines) standing on the stub sidewalk at SET.MAP.Stub (sets.js) under
// one of the placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~8 % of the frame height, eased orbit + the default drift).
// Real shots key every camera move / action on W(line, 'word'), never on seconds: the voice is a PIPER PLACEHOLDER and the user's
// recording replaces it later (docs/VOICE_22.md).
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'mom' | 'dad' | 'mayor')].
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, who] = table[i] || ['fnight', 'normal', ''];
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
// the placeholder look of every line (docs/SCRIPT.md beats): fnight = MOONLIGHT (most of the film: the hook, the bedroom, the
// bakery grab, Tuesday-Thursday nights, the flight, the ending), fdawn = the pre-dawn / sunrise beats (12 sunrise, 31 before
// sunrise), fday = the daytime square (4-5 the stone + the stall, 9 the morning square, 16 Thursday), fdusk = Monday dusk at the
// family's door (7), froom = a lit interior (2 the family asleep, 3 the gags: the night bedroom look comes from the design part).
const N = 'fnight', Y = 'fday', R = 'froom';
export const STUB_TABLE = {
  0: [N, 'scared', ''], 1: [N, 'scared', ''], 2: [R, 'normal', 'dad'], 3: [R, 'happy', ''], 4: [Y, 'normal', ''], 5: [Y, 'normal', 'mayor'],
  6: [N, 'normal', 'mia'], 7: ['fdusk', 'happy', 'dad'], 8: [N, 'scared', ''], 9: [Y, 'worried', 'mayor'], 10: [N, 'worried', 'mia'], 11: [N, 'scared', ''],
  12: ['fdawn', 'scared', 'mia'], 13: [N, 'brave', ''], 14: [N, 'normal', ''], 15: [N, 'scared', ''], 16: [Y, 'worried', 'mayor'], 17: [N, 'brave', 'mia'],
  18: [N, 'scared', 'mia'], 19: [N, 'worried', 'mia'], 20: [N, 'scared', 'mia'], 21: [N, 'scared', 'mia'], 22: [N, 'scared', ''], 23: [N, 'worried', 'mia'],
  24: [N, 'scared', 'mia'], 25: [N, 'worried', ''], 26: [N, 'worried', ''], 27: [N, 'worried', ''], 28: [N, 'scared', 'mia'], 29: [N, 'sad', 'mia'],
  30: [N, 'scared', 'mia'], 31: ['fdawn', 'brave', ''], 32: ['fdawn', 'normal', 'mayor'], 33: ['fdawn', 'happy', 'mayor'], 34: [N, 'happy', 'mia'], 35: [N, 'happy', 'mia'],
  36: [N, 'happy', 'mia'],
};
