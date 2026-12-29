// s24 ("Get To The Bank", video #24) SETUP STUB: one placeholder shot per line so the project renders end to end on the USER'S
// REAL RECORDING (build/timing.json, docs/VOICE_24_INSTALLED.md) with 0 page errors. NOT the cut: the act authors replace
// act1-3.js wholesale (the references: /home/user/j/shorts/s23/web/story/act*.js (the newest grammar, also copied to
// /tmp/claude-0/s/949951425115/scratchpad/s24/setup/s23_story_orig/), s22stand, s15run, s13; docs/shotlist_23_ref.md,
// shotlist_22_ref.md, shotlist_15_ref.md, shotlist_13_ref.md).
// Each line: Daniel (and Mia / Mom / Dad on some lines) standing on the stub sidewalk at SET.MAP.Stub (sets.js) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, eased orbit + the default drift).
// Real shots key every camera move / action on W(line, 'word'), never on seconds.
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'mom' | 'dad')].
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
// the placeholder look of every line (docs/SCRIPT.md beats): fdusk = the orange + purple DUSK on Main Street (most of the film),
// fnight = "It hit the door until dark" (8: the dark cut-in), fday = daylight (35 the ledge, 36 the painting).
const D = 'fdusk', N = 'fnight', Y = 'fday';
export const STUB_TABLE = {
  0: [D, 'scared', ''], 1: [D, 'scared', ''], 2: [D, 'worried', 'mom'], 3: [D, 'brave', ''], 4: [D, 'happy', ''], 5: [D, 'normal', ''],
  6: [D, 'happy', ''], 7: [D, 'worried', ''], 8: [N, 'worried', ''], 9: [D, 'normal', 'dad'], 10: [D, 'scared', ''], 11: [D, 'happy', 'mia'],
  12: [D, 'normal', ''], 13: [D, 'worried', 'mia'], 14: [D, 'scared', 'mia'], 15: [D, 'scared', ''], 16: [D, 'scared', ''], 17: [D, 'brave', 'mia'],
  18: [D, 'brave', 'mia'], 19: [D, 'scared', 'mia'], 20: [D, 'scared', 'mia'], 21: [D, 'worried', ''], 22: [D, 'scared', 'dad'], 23: [D, 'scared', 'mia'],
  24: [D, 'scared', 'mia'], 25: [D, 'scared', 'mia'], 26: [D, 'worried', ''], 27: [D, 'worried', ''], 28: [D, 'worried', ''], 29: [D, 'worried', ''],
  30: [D, 'brave', ''], 31: [D, 'brave', 'mia'], 32: [D, 'scared', ''], 33: [D, 'scared', ''], 34: [D, 'normal', ''], 35: [Y, 'happy', 'mia'],
  36: [Y, 'happy', ''], 37: [D, 'happy', 'mia'],
};
