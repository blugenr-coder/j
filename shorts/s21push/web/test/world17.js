// s17 WORLD PART set sheet (web/story/m17/world17.js + src/models/t17_props.py): fixed lenses on the world, lines 0..15 replaced.
//   TEST=world17 STILLS=<dir> SHOTS=0,1,...,15 FRAC=0.5 node src/render.js stills 540 960
// Each view sets its event times RELATIVE to the frame (ev = E.T - offset) so the still shows that moment of the animation.
// Clip test (the alley crash + the lid + dust): TEST=world17 T0=<line 1 start> T1=<+4> node src/render_range.js video 360 640 24
export default function (E, T) {
  const { v3, PI, look, cam, S, SET } = E;
  const st = SET.st, MAP = SET.MAP;
  const B = (x, y, z) => v3(MAP.Bedroom.x + x, MAP.Bedroom.y + y, MAP.Bedroom.z + z);
  const K = (x, y, z) => v3(MAP.Kitchen.x + x, MAP.Kitchen.y + y, MAP.Kitchen.z + z);
  const LOG = {};
  const kids = (d, m, P, tt) => { const yd = Math.atan2(P.x - d.x, P.z - d.z), ym = Math.atan2(P.x - m.x, P.z - m.z);
    S('dan', d, yd, { t: tt, face: 'scared', calm: true }); S('mia', m, ym, { t: tt + 0.4, face: 'scared', calm: true }); };
  const views = {
    // 0 the north row: smoke from the chimneys, lamps, mailboxes, the church far
    0: { look: 'knight', P: st(-4, 1.6, 6.0), L: st(-14, 7.5, -16), f: (t) => SET.smoke(t) },
    // 1 the alley: the cans + the cat on the lid (1.5 s before the CRASH)
    1: { look: 'knight', P: st(19.2, 1.5, -3.4), L: st(22.0, 0.6, -8.2), f: (t) => SET.trashCrash(t, { at: t + 1.5 }) },
    // 2 the crash: 0.12 s after the can hit, the lid flying, the cat landing
    2: { look: 'knight', P: st(19.2, 1.5, -3.4), L: st(22.0, 0.5, -7.4), f: (t) => SET.trashCrash(t, { at: t - 0.12 }) },
    // 3 the crash +0.8 s: the lid rolling on its rim, the cat bolting
    3: { look: 'knight', P: st(19.2, 1.5, -3.4), L: st(22.2, 0.4, -6.4), f: (t) => SET.trashCrash(t, { at: t - 0.8 }) },
    // 4 the well, lid screwed tight (kids for scale)
    4: { look: 'knight', P: st(38.6, 1.9, 2.6), L: st(35, 1.0, -1.5), f: (t) => SET.well.pose({ turns: 0 }), kids: [st(33.4, 0, 0.3), st(33.1, 0, -0.6)] },
    // 5 the well, unscrewed (3 turns out) + the lid off, leaning at the back of the ring
    5: { look: 'knight', P: st(39.5, 2.4, 2.0), L: st(35, 0.7, -1.8), f: (t) => SET.well.pose({ turns: 3, open: 1 }) },
    // 6 the well, half way through the open swing
    6: { look: 'knight', P: st(39.5, 2.4, 2.0), L: st(35, 0.9, -1.8), f: (t) => SET.well.pose({ turns: 3, open: 0.5 }) },
    // 7 the lid jumping (line 35): a hop at its peak, low lens
    7: { look: 'knight', P: st(37.2, 1.0, 0.6), L: st(35, 0.95, -1.5), f: (t) => SET.well.at(t, { hops: [t - 0.16] }) },
    // 8 dust puffs off the shingles: four feet landing on roof 2, 0.35 s after
    8: { look: 'knight', P: st(-12, 2.0, 4.8), L: st(-17, 7.0, -14), f: (t) => { const r = SET.ROOFS[2];
        const feet = [[-2.4, 1.9], [2.4, 1.9], [-2.4, -1.9], [2.4, -1.9]].map(([dx, dz]) => { const w = st(r.x + dx, 0, r.z + dz); w.y = SET.roofY(w.x, w.z) ?? 0; return w; });
        SET.harkDust(feet, t - 0.35, t); } },
    // 9 the bedroom: the sash up, the closet open, the ceiling raining dust
    9: { look: 'kroom', P: B(-1.5, 3.4, 4.6), L: B(-8.4, 1.4, -2.6), f: (t) => { SET.bedroom.window(1); SET.bedroom.closet(1); SET.ceilingDust(t - 0.6, t); SET.bedroom.pillowPat(t, [t - 0.02]); } },
    // 10 the bedroom window from inside, sash up (the porch roof under the sill)
    10: { look: 'kroom', P: B(-6.0, 2.4, 2.2), L: B(-11, 2.2, -0.2), f: (t) => SET.bedroom.window(1) },
    // 11 the kitchen wide: tiles, table, fridge, counter, the window onto the street
    11: { look: 'kroom', P: K(3.5, 3.0, 6.0), L: K(-1.5, 1.0, -2.0), f: () => {} },
    // 12 the hall wall: the padded front door (ajar) + the sock rack
    12: { look: 'kroom', P: K(-3.0, 1.9, 4.5), L: K(-8.0, 1.1, 1.6), f: () => SET.kitchen.door(0.25) },
    // 13 the smash: 0.25 s after, shards + puddle + drops; the glass caught view is a separate case below
    13: { look: 'kroom', P: K(-1.0, 1.1, 3.4), L: K(-2.4, 0.1, 1.6), f: (t) => SET.kitchen.glass(t, { hand: K(-2.0, 1.4, 1.6), foot: v3(MAP.KitchenFloor.x, MAP.KitchenFloor.y + 0.14, MAP.KitchenFloor.z), slip: t - 2, caught: t - 1.5, flip: t - 1.0, smash: t - 0.25, floor: MAP.KitchenFloor }) },
    // 14 the glass on the floor spot balanced (caught) + the bakery is 15
    14: { look: 'kroom', P: K(-1.5, 0.9, 3.0), L: K(-2.4, 0.25, 1.6), f: (t) => SET.kitchen.glass(t, { hand: K(-2.0, 1.4, 1.6), foot: v3(MAP.KitchenFloor.x, MAP.KitchenFloor.y + 0.14, MAP.KitchenFloor.z), slip: t - 2, caught: t - 1.5 }) },
    // 15 the mailman's porch: the empty socks + cap (kday)
    15: { look: 'kday', P: st(-45.0, 1.7, 6.2), L: st(-46.5, 0.6, 9.3), f: () => { SET.mailSocks.visible = true; } },
    // 16 the bakery front
    16: { look: 'knight', P: st(-27.0, 2.2, 2.4), L: st(-29.5, 3.6, 10.5), f: () => {} },
    // 17 sunset: the well plant (kdusk), Dad's lid on
    // CLIP views (events at fixed times after the line start, so a clip plays them):
    // 18 the alley crash (CRASH at +1.6 s)
    18: { look: 'knight', P: st(19.2, 1.5, -3.4), L: st(22.0, 0.5, -7.4), f: (t) => SET.trashCrash(t, { at: E.shotStart(18) + 1.6 }) },
    // 19 the well: unscrew (+0.3..1.3), lid off (+1.4..2.2), slam (+3.0), screw (+3.2..4.0), hops (+4.4, +4.9)
    19: { look: 'knight', P: st(39.0, 2.1, 2.4), L: st(35, 0.9, -1.5), f: (t) => { const s0 = E.shotStart(19);
        SET.well.at(t, { unscrew: [s0 + 0.2, s0 + 0.9], open: [s0 + 1.0, s0 + 1.6], slam: s0 + 2.2, screw: [s0 + 2.4, s0 + 3.0], hops: [s0 + 3.3, s0 + 3.7] }); } },
    // 20 the kitchen glass: slip +0.4, caught +0.9, flip +2.0, smash +2.45
    20: { look: 'kroom', P: K(-0.6, 1.3, 3.6), L: K(-2.4, 0.4, 1.6), f: (t) => { const s0 = E.shotStart(20), F = MAP.KitchenFloor;
        SET.kitchen.glass(t, { hand: v3(F.x - 0.2, F.y + 1.3, F.z), foot: v3(F.x, F.y + 0.14, F.z), slip: s0 + 0.4, caught: s0 + 0.9, flip: s0 + 2.0, smash: s0 + 2.45 }); } },
    // 21 hark dust on roof 2 at +0.5 and the chimney smoke
    21: { look: 'knight', P: st(-12, 2.0, 4.8), L: st(-17, 7.0, -14), f: (t) => { const r = SET.ROOFS[2]; SET.smoke(t);
        const feet = [[-2.4, 1.9], [2.4, 1.9], [-2.4, -1.9], [2.4, -1.9]].map(([dx, dz]) => { const w = st(r.x + dx, 0, r.z + dz); w.y = SET.roofY(w.x, w.z) ?? 0; return w; });
        SET.harkDust(feet, E.shotStart(21) + 0.5, t); } },
    // 22 the sock rack close + the padded door edge
    22: { look: 'kroom', P: K(-5.6, 1.4, 3.0), L: K(-8.1, 0.7, 2.6), f: () => {} },
    17: { look: 'kdusk', P: st(40.5, 2.2, 5.5), L: st(35, 1.5, -1.5), f: (t) => { SET.sunset(true); SET.well.at(t, { dusk: true, screw: [t - 1, t + 1] }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'w', P: [0, 0, 0], L: [0, 0, -1], drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L); const t = E.T;
      v.f(t);
      if (v.kids) kids(v.kids[0], v.kids[1], v.P, tt);
      SB.P = v.P.toArray(); SB.L = v.L.toArray(); cam();
      if (!LOG[i]) { LOG[i] = 1; console.warn('VIEW', i, 't', t.toFixed(2)); }
    };
    T.SUB[i] = [SB];
  }
}
