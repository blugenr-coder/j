// s15 FX proof, part b (stills): the umbrella states + the coat with Daniel's head out + the age stage contact points.
//   27  the umbrella lineup on the wet street: furled / half / open / inside out (u.at) + one held (u.hold)
//   31  the coat, Daniel's head OUT from under the front edge ('out'), Mia 22 under it
//   32  the contact points: a shimmer on every part of Daniel (face, cheek, head, neck, ArmR, back) at once
// Run: TEST=fx15b STILLS=<dir> SHOTS=27,31,32 FRAC=0.5 node src/render.js stills 540 960
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const HZ = SET.HZ, R = SET.rain15, FX = SET.fx15;
  const shot = (i, lk, L, fn, sub) => { T.SHOTS[i] = (u, t) => { look(lk, v3(...L)); fn(E.T, t); cam(); }; T.SUB[i] = sub; };
  shot(27, 'rnight', [0, 1.3, HZ], (T0, t) => { R.draw({ k: 'drizzle' });
    [[0, 0], [0.5, 0], [1, 0], [1, 1]].forEach(([op, inv], i) => { const U = FX.umbrella('lu' + i, { r: 0.9 });
      U.at(v3(-2.4 + i * 1.6, 0.6, HZ), v3(0, 1, 0), op, { inv, spin: i }); });
    S('dan', v3(2.6, 0, HZ + 1.2), PI + 0.4, { t, face: 'normal', calm: true }); SET.aim('dan', 'ArmR', 1.5, 0, 0.1);
    FX.umbrella('dh', { r: 0.9, c: 0x8a1e22 }).hold('dan', 'ArmR', 1);
  }, [{ tag: 'ul', P: [0.3, 1.6, HZ + 5.2], L: [0.2, 1.3, HZ], drift: 0 }]);
  const coatOut = (T0, t) => { R.draw({ k: 'storm' });
    const pa = v3(-1.6, 0, HZ + 0.36), pb = v3(-1.85, 0, HZ - 0.38);
    S('mia', pa, PI / 2 + 0.25, { t, face: 'scared', calm: true }); SET.age15('mia', 22);
    S('dan', pb, PI / 2 - 0.1, { t: t + 1, face: 'brave', calm: true }); SET.age15('dan', 14);
    SET.aim('mia', 'ArmL', 2.95, 0, -0.3); SET.aim('mia', 'ArmR', 2.95, 0, 0.6);
    const r = FX.coat({ in: ['mia', 'dan'], out: ['dan'], front: v3(-8, 0, HZ - 0.3), mf: 0.0 });
    if (r.clear < 0.02) console.warn('COATOUT clear ' + r.clear.toFixed(3)); };
  shot(31, 'rnight', [-1.7, 1.9, HZ], coatOut, [{ tag: 'co', P: [-4.7, 1.7, HZ - 1.6], L: [-1.7, 1.95, HZ], drift: 0 }]);
  shot(32, 'rnight', [0, 1.5, HZ], (T0, t) => { R.draw({ k: 'drizzle' });
    S('dan', v3(0, 0, HZ), PI + 0.7, { t, face: 'normal', calm: true }); SET.aim('dan', 'ArmR', 0.6, 0, 0.3);
    ['face', 'cheek', 'head', 'neck', 'ArmR', 'back'].forEach((p, i) => FX.hit('dan', 0.12 + 0.0 * i, p, { s: 0.35 })); },
    [{ tag: 'cp', P: [1.4, 1.75, HZ + 2.4], L: [0, 1.4, HZ], drift: 0 }]);
}
