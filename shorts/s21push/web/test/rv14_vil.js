// s14 MODEL REVIEW: village14 lenses without captions + reframed / extra review lenses (slots 20+).
//   TEST=rv14_vil STILLS=<dir> SHOTS=... FRAC=0.5 node src/render.js stills 540 960
import { nocap } from './rv14_nocap.js';
import village from './village14.js';
export default function (E, T) {
  nocap(); village(E, T);
  const { v3, look, cam } = E;
  const views = {
    20: { look: 'mdawn', P: [-6, 28, 62], L: [2, 4, -20], mode: 'dawn' },            // dawn wide, higher (the home roof out of the foreground)
    21: { look: 'mdawn', P: [14, 22, 50], L: [0, 6, -40], mode: 'dawn' },
    22: { look: 'mday', P: [1.8, 1.8, 19], L: [-0.5, 2.6, -30], mode: 'day' },        // the street at eye level, by day (townspeople)
    23: { look: 'mday', P: [-3.5, 2.2, 6], L: [6, 1.4, -6], mode: 'day', fov: 55 },    // the square, wider
    24: { look: 'mday', P: [30, 36, 26], L: [-2, 1, -16], mode: 'day' },               // the town from the SE by day (village14 1's lens)
    25: { look: 'mnight', P: [4.5, 1.7, 22.5], L: [-0.8, 1.2, 28.6], mode: 'sleep', fov: 55 },   // the porch, a step back
    26: { look: 'mnight', P: [1.5, 1.9, 22], L: [0, 12, -60], mode: 'evening' },      // the evening street, tilted up (less cobble)
    27: { look: 'mday', P: [1.8, 1.8, 19], L: [-0.5, 9, -30], mode: 'day' },
    28: { look: 'mnight', P: [0.5, 3.2, 15.5], L: [7.6, 1.2, 24.5], mode: 'panic', fov: 60 },  // crowd: panic on the bakery side
    29: { look: 'mnight', P: [0, 5, 14], L: [0, 0.8, 25], mode: 'watch', fov: 72 },          // crowd: watching the mountain (faces)
    30: { look: 'mdawn', P: [0, 5, 14], L: [0, 0.8, 25], mode: 'dawn', fov: 72 },            // crowd: dawn, waving up
    31: { look: 'mday', P: [9.5, 3.4, 25.5], L: [6.0, 1.2, 21.2], mode: 'day', fov: 55 },    // crowd: the bread stall customers
    32: { look: 'mnight', P: [-1.5, 3.2, 15.5], L: [-7.6, 1.2, 24.5], mode: 'watch', fov: 60 },
    33: { look: 'mday', P: [1.5, 3.0, 2.5], L: [6.5, 1.0, -5.5], mode: 'day', fov: 60 },     // crowd: the square by day
    34: { look: 'mnight', P: [0.5, 2.0, -2], L: [10, 2.8, -12], mode: 'sleep', fov: 50 },   // night windows (east), clear of the lamp post
    35: { look: 'mnight', P: [-0.5, 2.4, 8], L: [-10, 3, 2], mode: 'sleep', fov: 50 },      // night windows (west)
    36: { look: 'mnight', P: [1.0, 2.2, -14], L: [10, 3.0, -22], mode: 'sleep', fov: 55 },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = () => { look(v.look, v3(...v.L)); E.CUR.fill = 0.6; E.warm.intensity = 0; E.CUR.townMode = v.mode; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0, ...(v.fov ? { fov: v.fov } : {}) }];
  }
}
