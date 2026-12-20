// FORK PLACEHOLDER (delete once every act has real shots): one lake-framed Daniel close-up per line, so the whole video
// renders end to end. Each entry: [look, spot, face]. The camera orbits his head from slightly below (a low angle, e -8),
// 2.9 away at fov 40 (head and shoulders, his head about 20-25 % of the frame height, eyes in the upper third), with a
// linear 8 % push-in: the lake's close-up. The camera sits on the key-light side, so his face is lit.
import { SHORE, DOCK } from './sets.js';
export const HEAD = 1.78; // Daniel's eye line above his feet (measured: his head mesh spans 1.48-2.15 with the hair)
export const SPOTS = { // p: feet (frame-local when fr is set), ry: facing (0 faces -Z), a: camera yaw (deg, 0 = camera on +Z)
  dock: { p: [DOCK.x + 0.2, DOCK.top, -11.2], ry: Math.PI, a: 10 },        // on the dock, the sea behind him
  street: { p: [8, 0.16, 6.5], ry: 0.1, a: 190 },                          // on the sidewalk outside his house, the houses behind him
  beach: { p: [4, 0, SHORE + 1.6], ry: Math.PI - 0.3, a: 345 },            // on the beach, the sea and the dock behind him
  dockdusk: { p: [DOCK.x + 0.2, DOCK.top, -11.2], ry: 0.9, a: 232 },     // on the dock at sunset, facing the low sun (lit), the town behind him
  bed: { fr: 'BED', p: [0.6, 0, -1.4], ry: Math.PI - 0.2, a: 8 },          // in his bedroom, the night window behind him
  kit: { fr: 'KIT', p: [0.4, 0, 1.2], ry: Math.PI + 0.2, a: 352 },         // in the kitchen, the counter and window behind him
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
    sub[i] = [{ fr: sp.fr, L: [sp.p[0], sp.p[1] + HEAD - 0.3, sp.p[2]], a: sp.a + (i % 2 ? 12 : -12), e: -7, r: 3.0, push: 0.08, fov: 40 }];
  }
  return { shots, sub };
}
