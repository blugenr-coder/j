// s12 ("The Fog Below", video #12) SETUP STUB: one placeholder shot per line so the project renders end to end with the Piper
// placeholder voice and 0 page errors. NOT the cut: the design / act authors replace act1-3.js wholesale (s11's acts are kept
// for reference in /home/user/j/shorts/s11/web/story/act*.js; nothing here is meant to survive).
// Each line: Daniel standing on sets.js's stub plank platform (SET.MAP.Stub, world (0, 0, 2.2), facing +Z) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + default drift). The storm
// lines also call SET.rain() (s11's rain streaks) to prove it renders.
// Table entry: [look, face, rain].
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, rain] = table[i] || ['tnight', 'happy', 0];
    shots[i] = (u, t) => {
      const feet = SET.MAP.Stub.clone();
      look(lk, feet);
      S('dan', feet, Math.PI, { t, face, calm: true });
      if (rain && SET.rain) SET.rain({ c: v3(0, -4, 4), r: 12, h: 22, n: 1600, k: rain });
      cam();
    };
    const st = SET.MAP.Stub;   // design: the home porch (kit12.js), was the origin platform
    sub[i] = [{ tag: 'stub', L: [st.x, st.y + 1.3, st.z], a: (i % 2 ? 10 : -10), e: 4, head: 0.09, ease: 'inOut' }];
  }
  return { lines, shots, sub };
}
