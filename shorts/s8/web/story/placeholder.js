// FORK PLACEHOLDER (delete once every act has real shots): one ZOOMED-OUT Daniel medium shot per line, so the whole video
// renders end to end with the placeholder voice. Each entry of a table: [look, spot, face].
// Framing (docs/ENGINE.md "Zoomed-out camera", measured in s7 with docs/lake_style/tools/measure.js): the SAME lens as boat2
// (fov 40, never wider), the camera about 50 % farther than boat2's placeholder close-up (r 4.6 vs 3.0), aimed at his chest, so
// his head is ~14 % of the frame height (s7: median 14.2 %, range 13.2-14.9 %), his upper body and the place around him show,
// eyes in the upper third. Slightly low (e -6), a linear 7 % push-in. Every camera is placed by hand so nothing stands between
// it and him: outdoors the 10 m in front of him are open grass; indoors the camera stays inside the room (local z ~ +3.4, the
// open front is z +5).
export const AIM = 1.42;   // look-at height above his feet: his chest/neck, so the head sits in the upper third
export const R = 4.6, FOV = 40, ELEV = -6, PUSH = 0.07;
export const SPOTS = { // p: feet (frame-local when fr is set), ry: facing (0 faces -Z), a: camera yaw (deg, 0 = camera on +Z), r / e override
  town: { p: [0, 0, 0], ry: 0.9, a: 231 },                            // outdoors facing the low dusk sun (-X/-Z), the houses behind him (line 0's aerial stand-in)
  hall: { fr: 'HALL', p: [-0.8, 0, -1.2], ry: Math.PI + 0.12, a: 6 },  // the upstairs hall stand-in: the window behind him to the right
  danr: { fr: 'DANR', p: [0.4, 0, -1.2], ry: Math.PI - 0.1, a: 354 },  // Daniel's room
  miar: { fr: 'MIAR', p: [0.4, 0, -1.2], ry: Math.PI + 0.1, a: 6 },    // Mia's room (Daniel stands in for her shots until the acts are real)
  liv: { fr: 'LIV', p: [0.6, 0, -1.2], ry: Math.PI - 0.12, a: 352 },   // the living room: the window behind him to the left
  kit: { fr: 'KIT', p: [0.2, 0, -1.2], ry: Math.PI + 0.1, a: 8 },      // the neighbour's kitchen
};
export function placeholder(E, table) {
  const { v3, S, look, cam, FRAMES, warm } = E;
  const shots = {}, sub = {};
  for (const [k, [lk, spot, face]] of Object.entries(table)) {
    const i = +k, sp = SPOTS[spot];
    shots[i] = (u, t) => {
      const O = sp.fr ? FRAMES[sp.fr] : v3(0, 0, 0), feet = v3(...sp.p).add(O);
      look(lk, feet);
      if (E.curLook.indoor) { warm.position.copy(feet).add(v3(-1.4, 3.4, 1.6)); warm.intensity = 3; } // the room's own lamp light (the lake's bedroom)
      S('dan', feet, sp.ry, { t, face, calm: true });
      cam();
    };
    sub[i] = [{ fr: sp.fr, L: [sp.p[0], sp.p[1] + AIM, sp.p[2]], a: sp.a + (i % 2 ? 8 : -8), e: sp.e ?? ELEV, r: sp.r ?? R, push: PUSH, fov: FOV }];
  }
  return { shots, sub };
}
