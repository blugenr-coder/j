// s14 SETS check (sets part): fixed lenses on the sets + lava. Run:
//   TEST=sets14 STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
// The views table maps a still slot (line index) to { look, P, L, fn(t, tl) } (tl = seconds since the line started).
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = () => SET.MAP;
  const LOG = {};
  const views = {
    // the town: burned half, bakery, home
    0: { look: 'mnight', P: [-3.2, 1.8, -4], L: [-13, 2.0, -14], fn: () => {} },                 // burned half + melted swing
    1: { look: 'mnight', P: [14, 22, 30], L: [-10, 2, -12], fn: () => {} },                      // the town wide from the SE
    2: { look: 'mday', P: [4.5, 1.9, 13.0], L: [11, 2.2, 15.4], fn: () => {} },                 // the bakery door, OVEN BROKEN
    3: { look: 'mday', P: [2.0, 2.4, 6], L: [12, 3.2, 17], fn: () => {} },                       // the bakery front
    4: { look: 'mnight', P: [3.5, 2.2, 20], L: [0, 2.6, 30], fn: () => {} },                     // the home front
    // the interiors
    5: { look: 'mhome', P: null, L: null, fn: () => { SET.bedClock.set('11:59'); }, room: [-1.6, 2.6, 4.5, -7.0, 1.6, -3.5] },   // bedroom: beds + clock 11:59
    22: { look: 'mmorning', P: null, L: null, fn: () => { SET.bedClock.set('6:00'); SET.miaBedEmpty(true); }, room: [-5.0, 2.4, -2.6, -6.2, 3.0, -6] },   // clock 6:00 + Mia's empty bed
    6: { look: 'mhome', P: null, L: null, fn: () => {}, room: [-6.0, 2.0, 0.6, -11, 3.1, 0] },     // bedroom window -> the mountain
    7: { look: 'mmorning', P: [330 - 0.6 + 3.5, 2.6, 0.6 + 5], L: [330 - 0.6, 1.2, 0.6], fn: () => {} }, // kitchen bread
    8: { look: 'mnight', P: null, L: null, fn: () => { SET.momGlow(0.8); }, mom: 1 },          // Mom's window
    // the path + crater
    9: { look: 'mnight', P: [4.6, 1.1, -56.5], L: [7.0, 0.1, -62], fn: () => {} },                    // footprints past TURN BACK
    10: { look: 'mpath', P: null, L: null, fn: () => {}, rocks: 1 },                                // hot rocks + bread
    11: { look: 'mcrater', P: null, L: null, fn: () => { SET.edgeCrack(0.25); }, edge: 1 },         // Mia's ledge cracking
    20: { look: 'mcrater', P: null, L: null, fn: () => { SET.edgeCrack(0.25); }, edge: 2 },
    21: { look: 'mcrater', P: null, L: null, fn: () => { SET.edgeCrack(0.8); }, edge: 2 },
    // the eruption
    12: { look: 'mcrater', P: null, L: [0, 132, -240], fn: (t) => { SET.eruptPool(1); }, crater: 1 }, // the pool boiling up
    13: { look: 'mnight', P: [6, 5, -10], L: [0, 140, -230], fn: (t) => { SET.eruptBlast(0.45, { t: E.CUR.T }); } },  // the blast
    14: { look: 'mnight', P: [6, 5, -10], L: [0, 140, -230], fn: (t) => { SET.eruptBlast(2.2, { t: E.CUR.T }); } },
    15: { look: 'mnight', P: [40, 34, -20], L: [0, 30, -110], fn: (t) => { SET.lavaRiver.set(0.45); } },
    16: { look: 'mnight', P: [6, 9, -4], L: [0, 0, -40], fn: (t) => { SET.lavaRiver.set(0.82); } },
    17: { look: 'mnight', P: [3.6, 1.3, 23.0], L: [-0.4, 0.5, 28.4], fn: (t) => { SET.lavaRiver.set(1.0); SET.lavaCool(0.35, E.CUR.T); } },   // one step from the door
    18: { look: 'mnight', P: [44, 30, 30], L: [-14, 3, -16], fn: (t) => { SET.oldRiver.set(0.97); } },  // flashback river
    19: { look: 'mdawn', P: [8, 12, 40], L: [0, 20, -100], fn: () => {} },                          // sunrise over the town
  };
  for (const [i, v] of Object.entries(views)) {
    if (v.room) { v.P = SET.bedroomToWorld(v.room[0], v.room[2], v.room[1]).toArray(); v.L = SET.bedroomToWorld(v.room[3], v.room[5], v.room[4]).toArray(); }
    if (v.mom) { const w = M().MomWindow; v.P = [w.x - 0.5, 2.3, w.z - 2.6]; v.L = [w.x + 0.3, 1.5, w.z + 2.0]; }
    if (v.rocks) { const c = M().HotRocks, o = c.clone().sub(M().Mtn).setY(0).normalize(), sd = E.v3(o.z, 0, -o.x); v.P = [c.x - o.x * 4.5 + sd.x * 2, c.y + 3.0, c.z - o.z * 4.5 + sd.z * 2]; v.L = [c.x + o.x * 1.5, c.y + 0.6, c.z + o.z * 1.5]; }
    if (v.edge === 2) { const e = M().EdgeTop, c = M().DragonPool; const p = c.clone().lerp(e, 0.3); v.P = [p.x + 5, c.y + 7, p.z + 5]; v.L = [e.x, e.y - 1.5, e.z]; }
    else if (v.edge) { const e = M().EdgeTop, c = M().DragonPool; const p = c.clone().lerp(e, 0.6); v.P = [p.x + 2, c.y + 1.6, p.z + 2]; v.L = [e.x, e.y + 0.6, e.z]; }
    if (v.crater) { const r = SET.onRim(0.9, 21); v.P = [r.x, r.y + 9, r.z]; }
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); v.fn(t); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(f).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = v.warm ?? 0; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
