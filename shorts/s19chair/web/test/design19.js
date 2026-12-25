// s19 DESIGN PROOF (docs/STAGING.md "3. Design proof"): builds the design block-in (m19/town19.js the town + the square,
// m19/rooms19.js the bakery + the school hallway; sets.js untouched) and replaces lines 0..7 with fixed test lenses. Run:
//   TEST=design19 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9 FRAC=0.5 node src/render.js stills 540 960
//   (a) 0 our porch by day: the porch swing on its chains, Dad on the deck, Daniel + Mia on the path | 1 Main Street toward the
//       square: the Big Chair on the skyline at the end of the street
//   (b) 2 the square at night, wide: the Big Chair (12 studs) + R6s for scale, the stage, the sign, lamps | 3 low hero at night:
//       the kids in front of the Big Chair, its button eyes | 7 night from the stage: Daniel on the squeaky plank
//   (c) 4 the bakery: Mia at the counter, the hero stool (mint) sliding from the window ledge, the red stool, Daniel
//   (d) 5 the school hallway: three chairs sliding after Daniel | 9 three FLIPPED chairs dead still by the far door
//       6 from our steps down Main Street to the square (line 19's skyline) | 8 the layout from above
import { town19 } from '../story/m19/town19.js';
import { rooms19, flipRest } from '../story/m19/rooms19.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, place } = E;
  town19(E, {}); rooms19(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const tw = SET.tw, MAP = SET.MAP, LOG = {};
  const B = (x, y, z) => MAP.Bakery19.clone().add(v3(x, y, z)), H = (x, y, z) => MAP.School19.clone().add(v3(x, y, z));
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;   // rotY 0 faces -Z: turn to look at P
  const stand = (id, p, P, o = {}) => { S(id, p, o.yaw ?? face(p, P), { t: o.t || 0, face: o.face || 'normal', calm: true }); if (SET.groundFeet) SET.groundFeet(id); };
  // hallway chairs (placed here for the proof; the chairs part owns them)
  const hall = [];
  const up = [[-1.6, 0.4, 0.3], [1.8, -0.6, -0.35], [-2.2, -2.6, 0.15]];
  for (const [x, z, ry] of up) hall.push(place('t19_school_chair', H(x, 0, z), PI + ry + PI, 1, null, { shadow: true }));
  const keys = [];
  for (const sx of [-1, 1]) { keys.push([sx * 0.275, 0.85, -0.255], [sx * 0.275, 0.85, 0.255], [sx * 0.26, 1.41, -0.36], [sx * 0.24, 0, 0.24], [sx * 0.24, 0, -0.26]); }
  keys.push([0, 1.41, -0.27]);
  const fr = flipRest(THREE, keys, [0, 0.8, -0.05]);
  for (const [k, z] of [-3.9, -4.75, -7.3].entries()) { const c = place('t19_school_chair', H(2.75, 0, z), -PI / 2 + 0.1 * k, 1, null, { shadow: true }); c.rotation.set(fr.rx, -PI / 2 + 0.12 * (k - 1), 0, 'YXZ'); c.position.y = MAP.School19.y + fr.y; hall.push(c); }
  console.warn('FLIPREST', fr.rx.toFixed(3), fr.y.toFixed(3));
  // the bakery's hero stool mid-slide toward Mia's knees (the red one stays at the ledge)
  const hero = SET.bakeryStools19[1]; hero.position.copy(B(-1.05, 0, 0.15)); hero.rotation.y = 0.35;
  const views = {
    0: { look: 'fday', P: tw(31.4, 2.3, -6.2), L: tw(35.9, 1.85, -12.0), run(t) {
        stand('dad', tw(36.7, 0.585, -11.9), tw(31, 2, -6.3), { face: 'worried', t });
        stand('dan', tw(37.2, 0.0, -9.2), tw(31, 2, -6.3), { face: 'normal', t: t + 0.4 });
        stand('mia', tw(35.9, 0.016, -9.4), tw(31, 2, -6.3), { face: 'happy', t: t + 0.7 }); } },
    1: { look: 'fday', P: tw(24.5, 2.5, 1.8), L: tw(100, 3.4, -1.5), run(t) {
        stand('dan', tw(31.5, 0.12, -4.6), tw(24, 1, 2), { face: 'normal', t });
        stand('mia', tw(30.2, 0.12, -5.3), tw(24, 1, 2), { face: 'happy', t: t + 0.4 }); } },
    2: { look: 'fnight', night: 1, P: tw(87.0, 3.1, 10.5), L: tw(103, 2.6, -2.0), run(t) {
        stand('dan', tw(98.6, 0.02, 1.2), tw(108, 4, 0), { face: 'scared', t });
        stand('mia', tw(97.6, 0.02, 2.0), tw(108, 4, 0), { face: 'scared', t: t + 0.4 });
        stand('dad', tw(95.0, 0.02, -2.4), tw(108, 4, 0), { face: 'normal', t: t + 0.8 }); } },
    3: { look: 'fnight', night: 1, P: tw(97.6, 1.95, 9.2), L: tw(103.6, 3.0, -0.6), run(t) {
        stand('dan', tw(100.9, 0.02, 3.0), tw(101, 2, 10), { face: 'scared', t, turn: 0 });
        stand('mia', tw(99.5, 0.02, 3.9), tw(100, 2, 10), { face: 'scared', t: t + 0.4 }); } },
    4: { look: 'froom', P: B(4.2, 2.35, 0.9), L: B(-2.0, 0.95, 0.6), run(t) {
        stand('mia', MAP.Mia19Bakery.clone(), B(4, 1, 0.6), { face: 'normal', t });
        stand('dan', B(-3.3, 0, 1.0), B(4.2, 1, 0.9), { face: 'worried', t: t + 0.4 }); } },
    5: { look: 'froom', P: H(0.2, 1.85, 6.2), L: H(0.2, 1.0, -3.0), run(t) {      // the three chairs sliding after Daniel
        stand('dan', H(0.2, 0, 2.4), H(0.2, 1, 6.2), { face: 'scared', t }); } },
    9: { look: 'froom', P: H(0.4, 1.6, -1.6), L: H(2.6, 0.5, -5.6), run(t) {     // the three FLIPPED chairs dead still by the door
        stand('dan', H(1.3, 0, -6.6), H(0.4, 1, -1.6), { face: 'worried', t }); } },
    6: { look: 'fday', P: tw(36.6, 2.35, -9.4), L: tw(104, 3.2, 0.0), run(t) {      // line 19: from our steps down Main Street to the square
        stand('mia', tw(39.2, 0.016, -8.4), tw(104, 3, 0), { face: 'worried', t }); } },
    8: { look: 'fday', P: tw(18, 72, 66), L: tw(78, 0, -6), run(t) {
        stand('dan', tw(36, 0.016, -8.9), tw(36, 0, 0), { t }); } },
    7: { look: 'fnight', night: 1, P: tw(89.4, 3.0, -16.7), L: tw(104, 2.6, -3.0), run(t) {
        stand('dan', MAP.Squeak.clone().add(v3(0, 0, 0.4)), tw(108, 4, 0), { face: 'scared', t });
        stand('mia', tw(88.8, 0.02, -10.6), tw(108, 4, 0), { face: 'worried', t: t + 0.4 }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd', P: v.P.toArray(), L: v.L.toArray(), drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      if (SET.night19) SET.night19(v.night || 0);
      v.run(tt);
      cam();
      if (!LOG[i]) { LOG[i] = 1; const h = k => { const c = CH[k]; if (!c) return '-'; const b = new THREE.Box3().setFromObject(c.g); return (b.max.y - b.min.y).toFixed(2) + '@' + b.min.y.toFixed(3); };
        const fy = k => { const c = CH[k]; if (!c || !SET.gy) return '-'; const p = c.g.position; return 'gy ' + SET.gy(p.x, p.z).toFixed(3); };
        console.warn('VIEW', i, 'dan', h('dan'), fy('dan'), 'mia', h('mia'), fy('mia'), 'dad', h('dad'), fy('dad')); }
    };
    T.SUB[i] = [SB];
  }
}
