// FORK PLACEHOLDER (delete once every act has real shots): one ZOOMED-OUT Daniel medium shot per line, so the whole video
// renders end to end with the placeholder voice. Each entry: [look, spot, face].
// Framing (docs/ENGINE.md "Zoomed-out camera"): the SAME lens as boat2 (fov 40, never wider), the camera about 50 % farther than
// boat2's placeholder close-up (r 4.6 vs 3.0) and aimed at his chest, so his head is ~14 % of the frame height (measured with
// docs/lake_style/tools/measure.js: r 4.6 -> median 14.2 %, range 13.2-14.9 %; r 6.25 gave 10.3 %, too small), his upper
// body and the place around him show, eyes in the upper third. Slightly low (e -6), a linear 7 % push-in, the camera on the
// sun / lamp side so his face is lit. Every camera is placed by hand so nothing stands between it and him: outdoors the square
// is open for 20 m round the fountain; indoors the camera stays inside the room (local z ~ +3.4, the open front is z +5).
import { FOUNTAIN } from './sets.js';
export const HEAD = 1.78;  // Daniel's eye line above his feet (his head mesh spans 1.48-2.15 with the hair)
export const AIM = 1.42;   // look-at height above his feet: his chest/neck, so the head sits in the upper third
export const R = 4.6, FOV = 40, ELEV = -6, PUSH = 0.07;
export const SPOTS = { // p: feet (frame-local when fr is set), ry: facing (0 faces -Z), a: camera yaw (deg, 0 = camera on +Z), r / e override
  square: { p: [1.2, 0, FOUNTAIN.r + 2.6], ry: Math.PI - 0.15, a: 14 },        // by the fountain, the fountain + townhall behind him
  porch: { p: [-9.5, 0, 9.0], ry: Math.PI * 0.75, a: 312 },                    // across the square by the benches, houses behind him
  sky: { p: [0.6, 13.5, 0.4], ry: Math.PI - 0.2, a: 18, e: 24, r: 5.0 },      // dangling over the fountain: seen from a little above, the square below
  kit: { fr: 'KIT', p: [0.6, 0, -1.2], ry: Math.PI + 0.15, a: 6 },            // in the kitchen, the counter and window behind him (camera z ~ +3.4 local)
  arc: { fr: 'ARC', p: [0.0, 0, -1.2], ry: Math.PI - 0.1, a: 354 },           // in Pizza Pete's, the claw machines behind him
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
