// s16 WORLD part proof lenses (web/story/m16/world16.js): the new props, the day / flashback variants, the skid + smoke, breath,
// chime numbers, the fireworks show. Fixed lenses with a slow drift (a clip shows the motion).
// Run: TEST=world16 STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//   0 the hook wide (crowd hugging, braziers, show)    1 the restroom kiosk (door ajar, lit inside)   2 the banner from the square
//   3 brazier + snowman + sled (cosy corner)           4 the New Year tree + gifts                   5 the DAY variant (lens 0)
//   6 last year: the skidding firework (shell, sparks)  7 the ground burst + smoke billowing (scatter) 8 the smoke bank (outside)
//   9 the smoke clearing                               10 inside the smoke at Mia's eye height (hmia tint + haze)
//   11 breath fog on Daniel + chime "7"                12 the clock 11:59:40 + bell swinging + BONG "12"
//   13 the fireworks show lighting the square           14 top view (prop layout)
export default function (E, T) {
  const { v3, PI, look, cam, S, SET } = E;
  const M = () => SET.MAP;
  const clr = () => [[M().Leo.x, M().Leo.z, 1.6], [M().Phone.x, M().Phone.z, 1.3], [M().Sneeze.x, M().Sneeze.z, 1.3], [M().Family.x, M().Family.z, 2.4], [M().Fenn.x, M().Fenn.z, 1.4]];
  const D = M().RestroomDoor, F = M().RestroomFace;
  const views = {
    0: { look: 'hnight', P: [3.6, 2.1, 17.5], L: [0, 10, -24], fn: (t, P, L) => { SET.clock(11, 59); SET.fwShow(t, { seed: 3 });
      SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr() }); } },
    1: { look: 'hnight', P: [D.x + F.x * 6.5 + 2.2, 2.0, D.z + F.z * 6.5 - 1.2], L: [D.x, 1.6, D.z], fn: (t, P, L) => { SET.restroomDoor(0.6);
      SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr() }); } },
    2: { look: 'hnight', P: [1.5, 1.9, 11.5], L: [0, 5.0, 23], fn: (t, P, L) => { SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr() }); } },
    3: { look: 'hnight', P: [-15.2, 1.8, 10.2], L: [-11.5, 1.2, 14.8], fn: (t, P, L) => { SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr() }); } },
    4: { look: 'hnight', P: [12.0, 2.0, -5.0], L: [17.5, 2.6, -12.5], fn: (t, P, L) => { SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr() }); } },
    5: { look: 'hday', P: [3.6, 2.1, 17.5], L: [0, 10, -24], fn: (t, P, L) => { SET.clock(10, 25); } },
    6: { look: 'hflash', P: [0.2, 1.3, 4.6], L: [5.5, 0.5, -3.2], fn: (t, P, L) => { SET.clock(11, 59); SET.skid(t, { T0: 0.1, T1: 1.7 });
      SET.crowd16(t, { cam: P, look: L, mode: 'look', at: v3(0, 30, -48), clear: clr() }); } },
    7: { look: 'hflash', P: [-6.0, 1.7, 12.5], L: [2.5, 1.8, 0.5], fn: (t, P, L) => { SET.skid(t, { T0: 0.2, T1: 2.0 }); SET.smoke(t, { T0: 2.0 });
      SET.crowd16(t, { cam: P, look: L, mode: 'scatter', from: M().Firework, clear: clr() }); } },
    8: { look: 'hflash', P: [-8.0, 2.0, 14.0], L: [2.5, 2.0, 0.5], fn: (t, P, L) => { SET.smoke(t, { T0: -3 });
      SET.crowd16(t, { cam: P, look: L, mode: 'scatter', from: M().Firework, clear: [...clr(), [2.5, 0.5, 6]] }); } },
    9: { look: 'hflash', P: [-6.0, 1.8, 11.0], L: [6.0, 1.8, -4.5], fn: (t, P, L) => { SET.smoke(t, { T0: -8, Tclear: 1.1 }); } },
    10: { look: 'hflash', P: [1.0, 1.1, 2.0], L: [5.0, 1.0, -3.0], tint: 'mia', fn: (t, P, L) => { SET.smoke(t, { T0: -4, haze: 0.8 }); } },
    11: { look: 'hnight', P: [-2.6, 1.85, 9.9], L: [-5.0, 1.75, 8.0], fn: (t, P, L) => { S('dan', v3(-5, 0, 8), PI + 0.2, { t, face: 'scared', calm: true });
      SET.breath('dan', t, { k: 1.3 }); SET.chimes(t, [[0.3, 5], [1.6, 6], [3.4, 7], [5.0, 8]]);
      SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: [...clr(), [-5, 8, 2.4]] }); } },
    12: { look: 'hnight', P: [1.6, 15.2, -13.0], L: [0, 19.6, -24], fn: (t, P, L) => { SET.clock(11, 59 + 40 / 60); SET.bellAt(t, [1.35]); SET.chimes(t, [[1.77, 12]]); } },
    13: { look: 'hnight', P: [-2.0, 1.7, 6.0], L: [2, 6.0, -20], fn: (t, P, L) => { SET.clock(12, 0); SET.fwShow(t, { seed: 5, every: 0.35 });
      SET.crowd16(t, { cam: P, look: L, mode: 'look', at: v3(0, 30, -48), clear: clr() }); } },
    14: { look: 'hnight', P: [0, 62, 30], L: [0, 0, -2], fn: () => { } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); v.fn(t, v3(...v.P), f); if (v.tint) SET.flashTint(v.tint);
      E.CUR.fill = v.fill ?? 0.6; E.warm.position.copy(v3(...v.P)).add(v3(0.5, 1.5, 0)); E.warm.intensity = v.warm ?? 1.2; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
