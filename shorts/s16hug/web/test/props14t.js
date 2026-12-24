// s14 PROPS check (props redo): fixed lenses on the modelled props. Run:
//   TEST=props14t STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
export default function (E, T) {
  const { v3, look, cam, SET } = E;
  const M = () => SET.MAP;
  const views = {
    0: { look: 'mday', P: [-4.0, 2.6, -29], L: [-14, 2.0, -37] },             // the burned houses from the street (day)
    1: { look: 'mday', P: [-4.0, 2.8, -6.5], L: [-13, 1.2, -13.5] },             // the melted swing set by day
    2: { look: 'mnight', P: [-6.5, 1.7, -10.5], L: [-13, 1.3, -13.8] },         // the melted swing + plaque, night
    3: { look: 'mhome', room: [-1.6, 2.6, 4.5, -7.0, 1.6, -3.5] },               // bedroom: both beds
    4: { look: 'mhome', room: [-5.2, 2.0, 2.2, -9.6, 1.6, -4.5] },               // Mia's side: bunting, rug, dollhouse
    5: { look: 'mmorning', P: [330 + 3.5, 2.7, 6.4], L: [330 - 2.5, 1.2, -2.5] },  // the kitchen wide
    6: { look: 'mmorning', P: [330 - 3.4, 1.9, 2.6], L: [330 - 7.4, 1.0, -2.6] },  // the oven + flour sacks
    7: { look: 'mmorning', P: [330 + 2.4, 2.1, 1.6], L: [330 + 7.0, 1.0, -3.6] },  // the bread rack + bench
    8: { look: 'mnight', P: [4.6, 1.1, -56.5], L: [7.0, 0.1, -62] },             // footprints past TURN BACK
    9: { look: 'mpath', rocks: 1 },                                              // hot rocks + bread
    10: { look: 'mmorning', P: [330 - 0.6 + 1.3, 1.9, 0.6 + 1.6], L: [330 - 0.6, 0.9, 0.5] },   // the bread bowl + burnt loaf
  };
  for (const [i, v] of Object.entries(views)) {
    if (v.room) { v.P = SET.bedroomToWorld(v.room[0], v.room[2], v.room[1]).toArray(); v.L = SET.bedroomToWorld(v.room[3], v.room[5], v.room[4]).toArray(); }
    if (v.rocks) { const c = M().HotRocks, o = c.clone().sub(M().Mtn).setY(0).normalize(), sd = E.v3(o.z, 0, -o.x); v.P = [c.x - o.x * 3.2 + sd.x * 1.4, c.y + 2.0, c.z - o.z * 3.2 + sd.z * 1.4]; v.L = [c.x + o.x * 1.0, c.y + 0.4, c.z + o.z * 1.0]; }
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); E.CUR.fill = 0.6; E.warm.position.copy(f).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = 0; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
