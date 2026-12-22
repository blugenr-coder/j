// s10 SETUP STUB (delete when the real acts exist). One plain shot per line so the fork renders end to end with the
// placeholder voice and 0 page errors. Nothing here is design: Daniel stands on the s8 town square cobbles (still s8's
// sets.js), bright day look, the project lens (CAM.fov 85), head ~8 % of the frame, default r8 drift, alternating angles.
// stubAct(E, [first, last]) -> the act contract { lines, shots, sub } (docs/ENGINE_R8.md).
export const SPOT = { p: [3, 0, 14.5], ry: Math.PI };   // feet (world), facing +Z (ry 0 faces -Z): open cobbles, the oak behind the camera's view axis
export function stubAct(E, [f0, f1]) {
  const { v3, S, look, cam } = E;
  const shots = {}, sub = {};
  for (let i = f0; i <= f1; i++) {
    shots[i] = (u, t) => {
      const feet = v3(...SPOT.p);
      look('day', feet);
      S('dan', feet, SPOT.ry, { t, face: 'normal', calm: true });
      cam();
    };
    sub[i] = [{ tag: 'stub', L: [SPOT.p[0], 1.35, SPOT.p[2]], a: (i % 2 ? 18 : -18), e: 4, head: 0.085 }];
  }
  return { lines: [f0, f1], shots, sub };
}
