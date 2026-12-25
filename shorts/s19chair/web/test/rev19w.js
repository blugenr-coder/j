// s19 REVIEW 1 (auto model review: WORLD + THE CHAIRS + THE BIG CHAIR) from the STAGING.md angles.
//   TEST=rev19w STILLS=<dir> SHOTS=0,...,15 FRAC=0.5 node src/render.js stills 540 960
//   0 hook: the red armchair mid-sit (lid 30 deg) | 1 the square by day: an armchair climbing the Big Chair | 2 bakery still 4
//   3 hallway still 5 (3 chairs creeping) | 4 hallway still 9 (3 flipped) | 5 porch still 0 (gold) | 6 from our steps east (gold)
//   7 night square still 2 | 8 stage still 7, eyes open | 9 the trap still 3 | 10 the lean: up into the mouth | 11 the ring (night)
//   12 couches rolling in down Main St (night) | 13 sunrise: the tipped Big Chair + flipped chairs | 14 kitchen: a flipped stool
//   15 the living room at night: chairs creeping round Mia
import { chairs19 } from '../story/m19/chairs19.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  const C = chairs19(E, {}), MAP = SET.MAP, tw = SET.tw, gy = C.ground, BIG = C.big;
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const fl = p => { p = p.clone(); p.y = gy(p.x, p.z); return p; };
  const stand = (id, p, P, o = {}) => { if (!CH[id]) return; p = fl(p); S(id, p, o.yaw ?? face(p, P), { t: o.t || 0, face: o.face || 'normal', calm: true }); if (SET.groundFeet) SET.groundFeet(id); };
  const mk = {}; const get = (kind, n = 0) => (mk[kind + n] ||= C.make(kind, { name: `R19${kind}${n}`, shadow: true }));
  const B = (x, y, z) => MAP.Bakery19.clone().add(v3(x, y, z)), H = (x, y, z) => MAP.School19.clone().add(v3(x, y, z));
  const K = (x, y, z) => MAP.Kitchen19.clone().add(v3(x, y, z)), LV = SET.lv19;
  const put = (kind, n, p, P, o = {}) => get(kind, n).pose({ p: fl(p), yaw: o.yaw ?? C.face(p, P), lid: o.lid || 0, flip: o.flip || 0, rock: o.rock || 0, t: o.t || 0, hang: o.hang ?? 0 });
  const views = {
    0: { look: 'froom', P: MAP.LivArm19.clone().add(v3(2.3, 1.5, 2.9)), L: MAP.LivArm19.clone().add(v3(0, 1.0, 0)), run(t) {
        const o = get('armchair', 0).pose({ p: fl(MAP.LivArm19), yaw: MAP.LivArmYaw19, lid: 0.43, t });
        if (SET.midSit && CH.tman) SET.midSit('tman', o.seat, MAP.LivArmYaw19 + PI, 0.55, t);
        put('stool', 1, LV(1.2, 0, 0.2), MAP.LivArm19, { rock: 0.04 }); } },
    1: { look: 'fday', P: tw(88.5, 2.4, 7.5), L: tw(105, 3.6, 0), run(t) {
        const TT = C.climbTimes(0, 1), c = C.climb(TT.tip + 0.1, { big: BIG, t0: 0, side: 1 }); get('armchair', 2).pose({ p: c.p, yaw: c.yaw, pitch: c.pitch, lid: c.lid });
        BIG.pose({ lid: c.bigLid, t }); put('bench', 3, tw(92, 0, 4), tw(88, 0, 8), { rock: 0.03 });
        stand('dan', tw(94.5, 0, 3.2), tw(105, 3, 0), { t, face: 'fright' }); } },
    2: { look: 'froom', P: B(4.2, 2.35, 0.9), L: B(-2.0, 0.95, 0.6), run(t) {
        const st = SET.bakeryStools19 || []; if (st[1]) { st[1].visible = false; } if (st[0]) st[0].visible = false;
        put('stool', 4, MAP.StoolA19, B(0, 0, 0)); put('hero', 5, B(-1.05, 0, 0.15), MAP.Mia19Bakery, { rock: 0.04 });
        stand('mia', MAP.Mia19Bakery.clone(), B(4, 1, 0.6), { face: 'yawn', t }); stand('dan', B(-3.3, 0, 1.0), B(4.2, 1, 0.9), { face: 'worried', t: t + 0.4 }); } },
    3: { look: 'froom', P: H(0.2, 1.85, 6.2), L: H(0.2, 1.0, -3.0), run(t) {
        stand('dan', H(0.2, 0, 2.4), H(0.2, 1, 6.2), { face: 'scared', t });
        [[-2.0, 0.6], [2.0, -0.4], [1.0, -2.6]].forEach(([x, z], i) => put('school', 6 + i, H(x, 0, z), H(0.2, 0, 2.4), { rock: 0.04 * (i % 2 ? -1 : 1) })); } },
    4: { look: 'froom', P: H(0.4, 1.6, -1.6), L: H(2.6, 0.5, -5.6), run(t) {
        stand('dan', H(1.3, 0, -6.6), H(0.4, 1, -1.6), { face: 'worried', t });
        (MAP.HallFlip19 || [-3.9, -4.75, -7.3].map(z => H(2.75, 0, z))).forEach((q, i) => put('school', 9 + i, q, q.clone().add(v3(-1, 0, 0)), { flip: 1, yaw: -PI / 2 + 0.12 * (i - 1) })); } },
    5: { look: 'fgold', P: tw(31.4, 2.3, -6.2), L: tw(35.9, 1.85, -12.0), run(t) {
        stand('dad', tw(36.0, 0.016, -9.6), tw(31, 2, -6.3), { face: 'closed', t }); stand('dan', tw(37.4, 0.016, -8.8), tw(31, 2, -6.3), { t: t + 0.4 });
        stand('mia', tw(34.6, 0.016, -8.6), tw(31, 2, -6.3), { face: 'happy', t: t + 0.7 }); } },
    6: { look: 'fgold', P: tw(36.6, 2.35, -9.4), L: tw(104, 3.2, 0.0), run(t) { stand('mia', tw(39.2, 0.016, -8.4), tw(104, 3, 0), { face: 'worried', t });
        put('swing', 12, tw(44, 0.12, -6.4), tw(104, 0, -6.4), { rock: 0.05 }); } },
    7: { look: 'fnight', night: 1, P: tw(87.0, 3.1, 10.5), L: tw(103, 2.6, -2.0), run(t) { BIG.pose({ breathe: 1, t });
        stand('dan', tw(96.6, 0, 1.2), tw(108, 4, 0), { face: 'scared', t }); stand('mia', tw(95.6, 0, 2.0), tw(108, 4, 0), { face: 'scared', t: t + 0.4 });
        put('bench', 13, tw(90, 0, -2), tw(96, 0, 1), { rock: 0.03 }); } },
    8: { look: 'fnight', night: 1, P: tw(89.4, 3.0, -16.7), L: tw(104, 2.6, -3.0), run(t) { BIG.pose({ eyes: 1, glint: 0.9, t });
        stand('dan', MAP.Squeak.clone().add(v3(0, 0, 0.4)), tw(108, 4, 0), { face: 'scared', t }); } },
    9: { look: 'fnight', night: 1, P: tw(97.6, 1.95, 9.2), L: tw(103.6, 3.0, -0.6), run(t) { BIG.pose({ eyes: 1, glint: 0.6, t });
        stand('dan', tw(100.9, 0, 3.0), tw(101, 2, 10), { face: 'scared', t }); stand('mia', tw(99.5, 0, 3.9), tw(100, 2, 10), { face: 'scared', t: t + 0.4 }); } },
    10: { look: 'fnight', night: 1, P: tw(98.2, 1.2, 3.4), L: tw(104, 4.6, -0.4), run(t) { BIG.pose({ lean: 1, lid: 1.15, eyes: 1, glint: 0.7, t });
        stand('dan', tw(100.6, 0, 1.6), tw(104, 4, 0), { face: 'huge', t }); stand('mia', tw(100.6, 0, -0.6), tw(104, 4, 0), { face: 'fright', t: t + 0.3 }); } },
    11: { look: 'fnight', night: 1, P: tw(92.5, 7.5, 7.5), L: tw(99, 0.4, 0), run(t) {
        const kinds = ['couch', 'bench', 'dentist', 'highchair', 'armchair', 'stool', 'school', 'kitchen', 'school', 'hero', 'school', 'kitchen', 'bus', 'stool'];
        const slots = C.ringSlots(kinds, { rIn: 1.7, gap: 0.2, a0: 0.3 }); const CEN = fl(tw(99, 0, 0));
        for (const s of slots) get(s.kind, 20 + s.i).pose({ ...C.ringPose(0, s, { center: CEN, keys: [{ t: -1, d: 1.2 }] }), t });
        if (SET.backToBack) SET.backToBack('dan', 'mia', CEN, 0.6, t, { fa: 'huge', fb: 'fright' }); BIG.pose({ eyes: 1, glint: 0.4, t }); } },
    12: { look: 'fnight', night: 1, P: tw(78.5, 2.2, 2.0), L: tw(50, 1.2, 0), run(t) {
        put('couch', 40, tw(66, 0, -1.6), tw(80, 0, 0), { rock: 0.05 }); put('couch', 41, tw(58, 0, 1.8), tw(80, 0, 0), { rock: -0.05 });
        put('armchair', 42, tw(62, 0, 2.6), tw(80, 0, 0), { rock: 0.04 }); put('couch', 43, tw(48, 0, -1.0), tw(80, 0, 0)); } },
    13: { look: 'fsun', P: tw(90.0, 3.6, 10.5), L: tw(105, 2.2, 0), run(t) { BIG.pose({ tip: 1, t });
        ['stool', 'bench', 'kitchen', 'school', 'couch', 'highchair'].forEach((k, i) => put(k, 50 + i, tw(96 + 2.0 * (i % 3), 0, 1.0 + 2.4 * Math.floor(i / 3)), tw(90, 0, 10), { flip: 1 }));
        stand('dan', tw(92.6, 0, 7.4), tw(90, 3, 10), { face: 'happy', t }); } },
    16: { look: 'froom', P: B(1.6, 1.5, 1.9), L: B(-1.6, 0.7, 2.6), run(t) { const st = SET.bakeryStools19 || []; st.forEach(o => o.visible = false);
        put('hero', 80, B(-1.0, 0, 2.6), B(1.6, 0, 1.9), { lid: 1 }); put('stool', 81, B(-2.4, 0, 2.9), B(1.6, 0, 1.9), { flip: 1 }); } },
    19: { look: 'froom', P: B(-2.6, 2.2, 2.4), L: B(3.6, 0.9, 0.2), run(t) { stand('mia', MAP.Mia19Bakery.clone(), B(-2.6, 1, 2.4), { face: 'happy', t }); } },
    17: { look: 'froom', P: MAP.LivArm19.clone().add(v3(1.4, 1.7, 3.2)), L: MAP.LivArm19.clone().add(v3(0, 0.8, 0)), run(t) {
        get('armchair', 82).pose({ p: fl(MAP.LivArm19), yaw: MAP.LivArmYaw19, lid: 1, t }); put('kitchen', 83, LV(1.6, 0, 1.0), MAP.LivArm19, { lid: 0.8 }); } },
    18: { look: 'fday', P: tw(97.5, 3.4, 4.5), L: tw(105.5, 3.0, 0), run(t) { BIG.pose({ lid: 1.1, eyes: 0.5, t });
        put('couch', 84, tw(100.5, 0, -3.2), tw(97, 0, 4), { lid: 0.9 }); put('bench', 85, tw(99.5, 0, 3.2), tw(97, 0, 4), { lid: 0.9 }); } },
    14: { look: 'froom', P: K(2.6, 1.9, 3.6), L: K(0.0, 0.8, 0.6), run(t) {
        put('kitchen', 60, MAP.KStoolA19, MAP.KTable19, { flip: 1 }); if (MAP.KStoolB19) put('kitchen', 61, MAP.KStoolB19, MAP.KTable19, { rock: 0.04 });
        stand('mia', MAP.KMia19, K(2.6, 1, 3.6), { face: 'happy', t }); } },
    15: { look: 'fnightin', nin: 1, P: LV(2.6, 2.4, 5.6), L: LV(-0.8, 0.9, 1.4), run(t) {
        stand('mia', MAP.LivMia19.clone(), LV(2.6, 2, 5.6), { t, face: 'sad' });
        put('armchair', 70, MAP.LivArm19, MAP.LivMia19, { rock: 0.04 }); put('stool', 71, MAP.LivMia19.clone().add(v3(1.4, 0, 0.8)), MAP.LivMia19);
        put('kitchen', 72, MAP.LivMia19.clone().add(v3(-1.2, 0, 1.3)), MAP.LivMia19, { rock: -0.04 }); } },
  };
  const LOG = {};
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      if (SET.night19) SET.night19(v.night || 0);
      if (SET.night19in) SET.night19in(v.nin || 0);
      if (SET.windows19) SET.windows19(v.night ? 1 : 0);
      v.run(tt); cam();
      if (!LOG[i]) { LOG[i] = 1; console.warn('REVVIEW', i); }
    };
    T.SUB[i] = [{ tag: 'r', P: v.P.toArray(), L: v.L.toArray(), drift: 0 }];
  }
}
