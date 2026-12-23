// s15 SETS SHEET (sets part): fixed lenses on every #15 set piece (web/story/m15/sets15.js, roof15.js, shelter15.js, world15.js).
// Run: TEST=sets15 STILLS=<dir> SHOTS=0,1,...,19 FRAC=0.5 node src/render.js stills 540 960
// Roof clip: TEST=sets15 OUT=<dir>/roof T0=84.2 T1=88.2 node src/render_range.js video 360 640 12   (lines 26-28 = the roof rig,
//   rig time u = T - 84.4, one wide lens from the street)
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = SET.MAP, HZ = SET.HZ, R = SET.rain15;
  const toCam = (p, c) => E.face2(p, c) + PI;
  const storm = (k = 'storm') => R.draw({ k });
  const B = M.Bedroom, BD = M.BedDan, L0 = M.Living, SI = M.ShelterIn;
  const T26 = 84.4;
  const views = {
    // ---- the town
    0: { look: 'rnight', P: [1.2, 1.7, HZ - 3.2], L: [6.2, 1.5, HZ - 8.5], fn: t => { storm(); pair(t, v3(5.9, 0, HZ - 6.6)); } },            // the east arcade: umbrellas on posts, stands
    1: { look: 'rnight', P: [1.9, 0.7, -10.9], L: [0.5, 0.12, -12.75], fn: t => { storm(); SET.hat15(0.62, { k: 1 }); } },                    // Mr. Hobbs' hat on the cobbles
    2: { look: 'rnight', P: [0.62, 1.55, -12.25], L: [0.5, 0.2, -12.78], fn: t => { storm(0.7); SET.hat15(0.85, { k: 1 }); } },               // overhead into the hat
    3: { look: 'rnight', P: [6.0, 1.7, HZ - 1.6], L: [10.2, 1.6, HZ - 0.6], fn: t => { storm(); mom(t); } },                                 // the home's door / porch
    // ---- the roof rig (wide from the street, the west sidewalk)
    4: { look: 'rnight', P: [-1.5, 4.4, HZ - 6.5], L: [12.6, 4.6, HZ + 0.5], fn: t => { storm(); SET.roof15(0.3); } },
    5: { look: 'rnight', P: [-1.5, 4.4, HZ - 6.5], L: [12.6, 4.6, HZ + 0.5], fn: t => { storm(); SET.roof15(0.9); } },
    6: { look: 'rnight', P: [-1.5, 4.4, HZ - 6.5], L: [12.6, 4.6, HZ + 0.5], fn: t => { storm(); SET.roof15(1.8); } },
    7: { look: 'rnight', P: [3.0, 11, HZ - 4], L: [12.6, 3.5, HZ + 0.5], fn: t => { storm(); SET.roof15(3.2); } },                        // after: the attic open (from high)
    // ---- the bedroom: the crack, the fat drop, the ceiling ripped open
    8: { look: 'rhome', P: [BD.head.x + 1.9, 1.35, BD.head.z + 2.6], L: [BD.head.x, 5.2, BD.head.z + 0.4], fn: t => { bedDan(t); SET.crack15(1.4); } },
    9: { look: 'rhome', P: [BD.head.x + 2.3, 1.75, BD.head.z + 1.0], L: [BD.head.x, 2.2, BD.head.z + 0.45], fn: t => { bedDan(t); SET.crack15(4); SET.fatDrop15(0.62); } },
    10: { look: 'rhome', P: [B.x - 3.0, 1.6, B.z + 4.6], L: [B.x - 5.4, 5.6, B.z - 2.2], fn: t => { bedDan(t); storm(); SET.roofIn15(0.35); } },
    11: { look: 'rhome', P: [B.x - 3.0, 1.6, B.z + 4.6], L: [B.x - 5.4, 5.6, B.z - 2.2], fn: t => { bedDan(t); storm(); SET.roofIn15(1.6); R.lightning(0.05, { az: 0.3, seed: 4 }); } },
    // ---- the living room
    12: { look: 'rhome', P: [L0.x + 0.3, 1.6, L0.z + 2.6], L: [L0.x, 1.9, L0.z - 4.7], fn: t => { SET.radio15(0.9, { talk: 1 }); fam(t); } },
    13: { look: 'rhome', P: [L0.x + 0.05, 2.38, L0.z - 3.5], L: [L0.x, 2.38, L0.z - 4.8], fn: t => { if (!window._ph15) { window._ph15 = 1; SET.photos15.tex.forEach((x, i) => { const im = x.image; console.warn('PH15IMG' + i + ' ' + (im && im.toDataURL ? im.toDataURL('image/jpeg', 0.8) : String(im && im.constructor && im.constructor.name))); }); } } },                                       // push into the middle photo
    14: { look: 'rhome', P: [L0.x + 1.8, 1.5, L0.z - 3.3], L: [L0.x + 1.0, 1.3, L0.z - 4.5], fn: t => SET.radio15(1, { talk: 1 }) },        // the radio
    // ---- the shelter
    15: { look: 'rnight', P: [-1.4, 1.75, HZ + 4.6], L: [-7.4, 1.6, HZ - 0.4], fn: t => { storm(); SET.shelterDoor15(1); } },                 // outside, door open
    16: { look: 'rshelter', P: [-13.9, 1.75, HZ + 1.0], L: [-6.9, 1.4, HZ - 0.2], fn: t => { SET.shelterDoor15(0.85); SET.shelterPane15('storm'); storm(); twins(t, v3(-11.0, 0.04, HZ - 1.4)); } },   // inside, looking out
    17: { look: 'rshelter', P: [-7.9, 1.8, HZ + 1.6], L: [-14.6, 1.3, HZ - 0.6], fn: t => { SET.shelterPane15('storm'); twins(t, v3(-11.4, 0.04, HZ - 0.3)); } },                          // inside, the room
    // ---- the flashback yard (day, desaturated), the kitchen radio, the layout
    18: { look: 'rflash', P: [M.FlashYard.x - 3.6, 0.9, M.FlashYard.z + 2.6], L: [M.FlashYard.x + 0.5, 0.4, M.FlashYard.z + 0.6], fn: t => { SET.flashYard15(true); R.draw({ k: 0.4 }); } },
    19: { look: 'rnight', P: [-6.5, 13, HZ + 16], L: [2.0, 0.5, HZ - 2], fn: t => storm() },
    21: { look: 'rhome', P: [L0.x - 1.62, 2.3, L0.z - 3.6], L: [L0.x - 1.62, 2.3, L0.z - 4.8], fn: t => {} },
    22: { look: 'rhome', P: [L0.x + 1.62, 2.3, L0.z - 3.6], L: [L0.x + 1.62, 2.3, L0.z - 4.8], fn: t => {} },
    20: { look: 'rhome', P: [M.Kitchen.x + 1.0, 1.9, M.Kitchen.z - 2.5], L: [M.Kitchen.x + 1.6, 1.5, M.Kitchen.z - 6.0], fn: t => SET.radio15(1) },
  };
  // the roof clip (lines 26-28): one lens, u = T - T26
  for (const i of [26, 27, 28]) views[i] = { look: 'rnight', P: [-1.5, 4.4, HZ - 6.5], L: [12.6, 4.6, HZ + 0.5], fn: t => { storm(); const u = E.T - T26; SET.roof15(u); if (u >= 0 && u < 0.9) R.lightning(u, { az: 0.6, seed: 3 }); } };
  const pair = (t, p) => { const c = v3(-1.6, 1.7, HZ - 2.5); S('dan', p, toCam(p, c) + 0.4, { t, face: 'worried', calm: true }); const pm = p.clone().add(v3(-0.7, 0, 0.9)); S('mia', pm, toCam(pm, c) + 0.3, { t: t + 1, calm: true }); };
  const mom = t => { const p = v3(9.95, 0.3, HZ - 0.9), c = v3(6.0, 1.7, HZ - 1.6); S('mom', p, toCam(p, c) + 0.6, { t, face: 'worried', calm: true }); };
  const bedDan = t => { const ch = S('dan', BD.p.clone(), BD.ry, { t, lie: 1, face: 'wide', calm: true }); };
  const fam = t => { const p = v3(L0.x - 1.2, 0, L0.z - 2.6); S('dan', p, PI, { t, calm: true, headX: -0.2 }); const pm = v3(L0.x + 1.6, 0, L0.z - 2.2); S('mom', pm, PI - 0.3, { t: t + 1, calm: true }); };
  const twins = (t, c) => { const a = c.clone().add(v3(-0.6, 0, 0)), b = c.clone().add(v3(0.6, 0, 0));
    S('dan', a, -PI / 2, { t, face: 'happy', calm: true }); SET.age15('dan', 22); S('mia', b, PI / 2, { t: t + 1, face: 'happy', calm: true }); SET.age15('mia', 22); };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { look(v.look, v3(...v.L)); v.fn(t); cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
