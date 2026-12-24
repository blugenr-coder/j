// review16_0 (automatic model review 1: WORLD + ICE + FIREWORKS): the fireworks show over time + the ground close.
// Run: TEST=rv16w STILLS=<dir> SHOTS=0,...,7 FRAC=0.5 node src/render.js stills 540 960
//   0-3 the show (world16 lens 13 framing, every 0.35) at +0 / +0.4 / +0.9 / +1.5 s     4-5 the show at the default rate (hook lens)
//   6 the ground close at the lens height of a kid (snow edges, cobble scale)            7 the same by day
export default function (E, T) {
  const { v3, look, cam, SET } = E;
  const M = () => SET.MAP;
  const clr = () => [[M().Leo.x, M().Leo.z, 1.6], [M().Phone.x, M().Phone.z, 1.3], [M().Sneeze.x, M().Sneeze.z, 1.3], [M().Family.x, M().Family.z, 2.4], [M().Fenn.x, M().Fenn.z, 1.4]];
  const show = (dt, every) => (t, P, L) => { SET.clock(12, 0); SET.fwShow(t + dt, { seed: 5, every }); SET.crowd16(t, { cam: P, look: L, mode: 'look', at: v3(0, 30, -48), clear: clr() }); };
  const views = {
    0: { look: 'hnight', P: [-2.0, 1.7, 6.0], L: [2, 6.0, -20], fn: show(0, 0.35) },
    1: { look: 'hnight', P: [-2.0, 1.7, 6.0], L: [2, 6.0, -20], fn: show(0.4, 0.35) },
    2: { look: 'hnight', P: [-2.0, 1.7, 6.0], L: [2, 6.0, -20], fn: show(0.9, 0.35) },
    3: { look: 'hnight', P: [-2.0, 1.7, 6.0], L: [2, 6.0, -20], fn: show(1.5, 0.35) },
    4: { look: 'hnight', P: [3.6, 2.1, 17.5], L: [0, 10, -24], fn: show(0, undefined) },
    5: { look: 'hnight', P: [3.6, 2.1, 17.5], L: [0, 10, -24], fn: show(0.7, undefined) },
    6: { look: 'hnight', P: [-9.0, 1.1, 12.0], L: [-6.0, 0.4, 7.0], fn: (t, P, L) => { SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr() }); } },
    7: { look: 'hday', P: [-9.0, 1.1, 12.0], L: [-6.0, 0.4, 7.0], fn: () => { SET.clock(10, 25); } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); v.fn(t, v3(...v.P), f);
      E.CUR.fill = 0.6; E.warm.position.copy(v3(...v.P)).add(v3(0.5, 1.5, 0)); E.warm.intensity = 1.2; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
