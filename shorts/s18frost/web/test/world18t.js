// s18 WORLD PART set sheet (web/story/m18/world18.js): builds street18 + rooms18 + world18 at test time (sets.js untouched) and
// replaces lines 0..9 with fixed test lenses (a slow drift so a clip shows motion). Run:
//   TEST=world18t STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9 FRAC=0.5 node src/render.js stills 540 960
//   0 the pastel street (our house, hopscotch, bushes, bikes, mailboxes, lamps) + Mia's wagon + balloon
//   1 the crosswalk after the SCOOP: one grocery bag on the stripes, a sprinkles puddle, the orange
//   2 the corner yard: fence A, the sprinkler arcs, the wagon with the bag
//   3 the kitchen: the blender (lid off, pink spray, the ceiling splat + drips), cord + socket, the toaster
//   4 the bathroom FROM THE MIRROR: Dad at the vanity
//   5 the school hallway: the trophy case, "BEST STATUE"
//   6 our lawn: the doghouse, the dog + his seatbelt
//   7 P1: the red cap in a sprinkles puddle beside the bike, sprinkles still falling, a pigeon
//   8 golden hour (fgold) on Main Street
//   9 the props lineup on the walk: balloon, bee, pigeon, orange, cap, bag, wagon
import { world18 } from '../story/m18/world18.js';
import { frosty18 } from '../story/m18/frosty18.js';
const process_drift = { v: 0.1, mode: 'wander' };
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  world18(E, {});
  try { frosty18(E, {}); } catch (e) { console.warn('frosty18 not built: ' + e.message); }
  if (SET.desatWorld) SET.desatWorld();
  const tw = SET.tw, MAP = SET.MAP;
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const stand = (id, p, P, o = {}) => { const yaw = o.yaw ?? face(p, P) + (o.turn || 0);
    S(id, p, yaw, { t: o.t || 0, face: o.face || 'normal', calm: true }); if (SET.groundFeet) SET.groundFeet(id); };
  const LOG = {};
  const views = {
    0: { look: 'fday', P: tw(-7.6, 1.9, -3.0), L: tw(3.0, 1.2, -6.6), run(t) {
        stand('mia', tw(2.4, 0.12, -5.5), tw(-7, 1, -3), { face: 'happy', t });
        stand('dan', tw(5.4, 0.12, -6.1), tw(-7, 1, -3), { t: t + 0.4 });
        const hr = SET.hand ? SET.hand('mia', 'ArmR') : null, hl = SET.hand ? SET.hand('mia', 'ArmL') : null;
        SET.wagon18.pose({ p: tw(3.75, 0.12, -5.0), yaw: -PI / 2 - 0.15, dist: 0, hand: hr, load: 'bag' });
        if (hl) SET.balloon18.pose({ knot: hl.clone().add(v3(0.1, 1.35, 0.05)), hand: hl, t }); } },
    1: { look: 'fday', P: tw(57.5, 3.0, -6.0), L: tw(62.2, 0.2, -0.4), run(t) {
        SET.bag18[0].pose({ p: tw(62.1, 0.015, -0.6), yaw: 0.4, o1: 0, o2: 1 });
        SET.sprinkles(tw(61.4, 0.015, -0.2), 0, 3, { r: 1.0, n: 70 });
        SET.orange18.roll(tw(63.5, 0, 1.2), tw(60.8, 0, 0.9), 0.8);
        if (SET.frosty) SET.frosty.pose({ p: SET.T18.park('P5').p, yaw: 0, eyes: 1, light: { at: tw(61.4, 0.012, -0.2), r: 2.0 } }); } },
    2: { look: 'fday', P: tw(74.8, 1.7, -8.4), L: tw(79.6, 0.9, -13.4), run(t) {
        SET.sprinkler18(t);
        stand('dan', tw(81.2, 0, -12.6), tw(88, 0, -17), { face: 'scared', t });
        stand('mia', tw(78.2, 0, -10.6), tw(88, 0, -17), { face: 'scared', t: t + 0.5 });
        const hr = SET.hand ? SET.hand('mia', 'ArmR') : null, mp = tw(78.2, 0, -10.6), dir = tw(88, 0, -17).sub(mp).setY(0).normalize();
        const wp = mp.clone().addScaledVector(dir, -1.75);
        SET.wagon18.pose({ p: wp, yaw: Math.atan2(dir.x, dir.z), dist: t * 3, hand: hr, load: 'bag' }); } },
    3: { look: 'froom', P: MAP.K18Blender.clone().add(v3(-3.0, 1.2, 4.2)), L: MAP.K18Blender.clone().add(v3(0.5, 1.6, 0.0)), run(t) {
        stand('mom', MAP.K18Mom, MAP.K18Blender.clone().add(v3(3, 0, 5)), { face: 'scared', t });
        stand('mia', MAP.K18Mia.clone().add(v3(0.9, 0, 0.4)), MAP.K18Blender.clone().add(v3(3, 0, 5)), { face: 'grin', t });
        SET.blender18({ t, pull: 1, hand: MAP.K18Mia.clone().add(v3(0.6, 1.0, 0.55)), lid: 1, spray: 0.55, splat: 1, drip: 0.6 });
        SET.toaster18({ pull: 0, pop: 0 }); } },
    4: { look: 'froom', P: MAP.Bath18Cam.clone().add(v3(0.1, 0.0, 0.0)), L: MAP.Bath18Cam.clone().add(v3(-0.05, -0.25, 3)), run(t) {
        stand('dad', MAP.Bath18Dad.clone(), MAP.Bath18Cam, { face: 'shock', t });
        SET.razor18pose(MAP.Bath18Dad.clone().add(v3(0.4, 2.0, -0.35))); } },
    5: { look: 'froom', P: MAP.School18Track.a.clone().lerp(MAP.School18Track.b, 0.35).add(v3(-0.6, 0, 0)), L: MAP.School18Track.look, run(t) {
        stand('dan', MAP.School18Case.clone().add(v3(-1.2, 0, 1.9)), MAP.School18Case, { t }); } },
    6: { look: 'fday', P: MAP.Dog18.clone().add(v3(1.3, 1.05, 3.3)), L: MAP.Dog18.clone().add(v3(-0.1, 0.75, -0.9)), run(t) {
        SET.dog18({ t, click: 1, wag: 1 }); } },
    7: { look: 'fday', P: MAP.PaperBike18.clone().add(v3(-2.4, 1.15, -2.6)), L: MAP.PaperBike18.clone().add(v3(0.6, 0.35, -0.2)), run(t) {
        const p = MAP.PaperBike18.clone().add(v3(0.7, 0, -0.7));
        SET.sprinkles(p, 0, 0.75, { r: 0.8, n: 70, from: p.clone().add(v3(0, 2.6, 0)) });
        SET.cap18.pose({ p: p.clone().add(v3(0.1, 0, 0)), yaw: 2.4 });
        SET.pigeon18.pose({ p: MAP.PaperBike18.clone().add(v3(-1.2, 0, -0.4)), yaw: 1.2, t, peck: 1 }); } },
    8: { look: 'fgold', P: tw(-9.0, 2.6, 3.2), L: tw(4.0, 1.8, -8.0), run(t) {
        stand('mia', MAP.Hop['7'].clone(), tw(-9, 1, 3), { face: 'happy', t });
        stand('dan', tw(5.6, 0.12, -5.9), tw(-9, 1, 3), { face: 'happy', t: t + 0.3 }); } },
    9: { look: 'fday', P: tw(20.6, 1.3, -2.1), L: tw(20.6, 0.75, -5.4), run(t) {
        const y = 0.12;
        SET.balloon18.pose({ knot: tw(18.9, 1.35, -5.5), t, len: 1.2 });
        SET.bee18.pose({ p: tw(19.7, y + 0.55, -5.2), yaw: 0.9, t, fly: 0, s: 2.2 });
        SET.pigeon18.pose({ p: tw(20.4, y, -5.4), yaw: 0.9, t });
        SET.orange18.pose({ p: tw(21.0, y + 0.13, -4.8) });
        SET.cap18.pose({ p: tw(21.6, y, -5.0), yaw: 0.8 });
        SET.bag18[1].pose({ p: tw(22.4, y, -5.6), yaw: -0.3 }); } },
    10: { look: 'fday', P: tw(1.4, 1.3, -2.4), L: tw(3.2, 0.8, -5.6), run(t) {
        stand('mia', tw(2.4, 0.12, -5.5), tw(-2, 1, -5.0), { face: 'happy', t });
        const hr = SET.hand ? SET.hand('mia', 'ArmR') : null, hl = SET.hand ? SET.hand('mia', 'ArmL') : null;
        const r = SET.wagon18.behind(hr, -PI / 2 + 0.5, { load: 'bag' });
        if (hl) SET.balloon18.pose({ knot: hl.clone().add(v3(0.15, 1.3, 0.1)), hand: hl, t });
        if (!LOG.w) { LOG.w = 1; console.warn('W18 wagon grip', r.grip.toArray().map(x => x.toFixed(2)).join(','), 'hand', hr && hr.toArray().map(x => x.toFixed(2)).join(','), 'reach', r.reach.toFixed(3)); } } },
    11: { look: 'froom', P: MAP.School18.clone().add(v3(-2.6, 2.2, 5.5)), L: MAP.School18.clone().add(v3(2.0, 1.4, -2.0)), run(t) {
        stand('dan', MAP.School18.clone().add(v3(0.4, 0, 1.0)), MAP.School18Case, { t }); } },
    12: { look: 'froom', P: MAP.Bath18.clone().add(v3(-1.3, 2.6, 1.45)), L: MAP.Bath18.clone().add(v3(0.3, 1.7, -1.7)), run(t) {
        stand('dad', MAP.Bath18Dad.clone(), MAP.Bath18Dad.clone().add(v3(0, 0, -3)), { face: 'normal', t }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'w', P: v.P.toArray(), L: v.L.toArray(), drift: v.look === 'froom' ? { v: 0.03, mode: 'wander' } : process_drift };
    T.SHOTS[i] = (u, tt) => { look(v.look, v.L); v.run(tt); cam();
      if (!LOG[i]) { LOG[i] = 1; console.warn('W18 VIEW', i, 'cam', v.P.toArray().map(x => x.toFixed(2)).join(',')); } };
    T.SUB[i] = [SB];
  }
}
