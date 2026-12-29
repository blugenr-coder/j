// s14 VILLAGE check (the village decoration part): fixed lenses on the living half, the bakery, the home porch, the landscape.
//   TEST=village14 STILLS=<dir> SHOTS=0,1,2,... FRAC=0.5 node src/render.js stills 540 960
// Each view: { look, P, L, fov?, mode? } (mode = the town-life mode SET.townLife shows: 'evening' | 'day' | 'panic' | 'night' |
// 'dawn'; default by look). No drift, no sub-shots, so before / after are the same lens.
export default function (E, T) {
  const { v3, look, cam, SET } = E;
  const views = {

    0: { look: 'mnight', P: [1.5, 2.2, 22], L: [0, 6, -60], mode: 'evening' },                 // WIDE 1: the evening street up to the mountain
    1: { look: 'mnight', P: [30, 36, 26], L: [-2, 1, -16], mode: 'evening' },                    // WIDE 2: the town from the SE, high
    2: { look: 'mdawn', P: [-2, 15, 52], L: [3, 9, -50], mode: 'dawn' },                        // WIDE 3: dawn, from behind the home (SW), the landscape
    3: { look: 'mday', P: [3.2, 1.9, 9.5], L: [11, 2.0, 15.8], mode: 'day' },                   // the bakery front (day)
    4: { look: 'mday', P: [7.0, 1.7, 13.2], L: [11.2, 1.5, 17.0], mode: 'day', fov: 50 },       // the bakery display window close
    5: { look: 'mnight', P: [2.2, 1.6, 23.6], L: [-0.6, 1.0, 29.0], mode: 'sleep' },               // the porch (night): rocker, mat, pots, lantern
    6: { look: 'mdawn', P: [3.0, 1.6, 24.5], L: [-0.2, 1.2, 29.0], mode: 'dawn' },              // the porch at dawn (neighbours)
    7: { look: 'mnight', P: [3.0, 2.0, 4], L: [11, 2.8, -10], mode: 'sleep', fov: 60 },          // lit windows with curtains (sleepers)
    8: { look: 'mday', P: [-2, 1.6, 2], L: [7, 1.2, -8], mode: 'day' },                          // the square: well, stall, bench, greenery
    9: { look: 'mnight', P: [2, 1.8, 12], L: [0, 2.0, -20], mode: 'panic' },                    // the street, eruption panic
  };
  // the model sheet: the t14_town_* GLBs on a clean lawn far from the town (-300, 0, 300), lit by the day look
  const O = v3(-300, 0, 300);
  [['t14_town_breadbay', 0, 0, 1.0], ['t14_town_breadstall', 4, 0, 0], ['t14_town_chalkboard', -2.2, 0.6, 0], ['t14_town_rocker', -4.5, 0, 0], ['t14_town_lantern', -6, 0.3, 0],
   ['t14_town_pots', 8, 0, 0], ['t14_town_pot', 9.4, 0.4, 0], ['t14_town_signpost', 11.5, 0, 0], ['t14_town_flowerbed', 15, 0, 0], ['t14_town_handlantern', -7.2, 0.3, 1.2]]
    .forEach(([n, x, z, y]) => { if (E.G[n]) E.place(n, v3(O.x + x, y, O.z + z), 0, 1); });
  Object.assign(views, {
    10: { look: 'mday', P: [O.x + 0.2, 1.9, O.z + 3.4], L: [O.x, 1.75, O.z - 0.2], mode: 'none', fov: 50 },        // the bread bay
    11: { look: 'mday', P: [O.x + 4, 2.0, O.z + 3.6], L: [O.x + 4, 1.0, O.z], mode: 'none', fov: 55 },              // the bread stall
    12: { look: 'mday', P: [O.x - 4.2, 2.0, O.z + 5.5], L: [O.x - 4.2, 0.8, O.z], mode: 'none', fov: 62 },          // rocker, lantern, chalkboard
    13: { look: 'mday', P: [O.x + 11.5, 2.2, O.z + 5], L: [O.x + 11.5, 1.2, O.z], mode: 'none', fov: 55 },          // pots, signpost, bed
    14: { look: 'mnight', P: [O.x + 0.2, 1.75, O.z + 2.6], L: [O.x, 1.85, O.z - 0.2], mode: 'none', fov: 50 },      // the bay at night
    15: { look: 'mday', P: [O.x - 0.2, 1.75, O.z + 1.2], L: [O.x - 0.3, 1.25, O.z - 0.2], mode: 'none', fov: 40 },          // loaves close
  });
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); E.CUR.fill = 0.6; E.warm.intensity = 0; E.CUR.townMode = v.mode; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0, ...(v.fov ? { fov: v.fov } : {}) }];
  }
}
