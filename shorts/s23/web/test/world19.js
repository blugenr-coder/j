// s19 WORLD PROOF (world part): fixed test lenses on every set world19 builds (sets.js build() already called world19).
//   TEST=world19 STILLS=<dir> SHOTS=0,1,...,13 FRAC=0.5 node src/render.js stills 540 960
//   0 living room by day (rug, couch, the dog's spot, the armchair's spot) | 1 the living room at NIGHT (fnightin + night19in)
//   2 kitchen: the tall standing table, the family at their places | 3 Dad's plate: the SPLAT | 4 bathroom: toilet lid up, D at the sink
//   5 classroom from the photographer | 6 classroom: the door window + the class photo | 7 the bus from the back | 8 a chained seat
//   9 our porch at gold hour (the swing, 3 steps) | 10 the square at night: windows half lit + the THOOM dust | 11 the square at sunrise
//   12 the square at night, wide, all windows lit | 13 the bus: the driver standing at the wheel
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  const MAP = SET.MAP, tw = SET.tw, LOG = {};
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const stand = (id, p, P, o = {}) => { if (!CH[id]) return; S(id, p, o.yaw ?? face(p, P), { t: o.t || 0, face: o.face || 'normal', calm: true }); if (SET.groundFeet) SET.groundFeet(id); };
  const LV = SET.lv19, K = (x, y, z) => MAP.Kitchen19.clone().add(v3(x, y, z)), B = (x, y, z) => MAP.Bath19.clone().add(v3(x, y, z));
  const C = (x, y, z) => MAP.Class19.clone().add(v3(x, y, z)), U = (x, y, z) => MAP.Bus19.clone().add(v3(x, y, z));
  const views = {
    0: { look: 'froom', P: LV(3.2, 2.6, 5.4), L: LV(-1.2, 1.0, 0.6), run(t) {
        stand('dan', MAP.LivMia19.clone().add(v3(1.2, 0, 0.6)), LV(3.2, 2, 5.4), { t });
        stand('mia', MAP.LivArm19.clone(), LV(3.2, 2, 5.4), { t: t + 0.4, face: 'happy' }); } },
    1: { look: 'fnightin', nin: 1, P: LV(2.6, 2.4, 5.6), L: LV(-0.8, 0.9, 1.4), run(t) {
        stand('mia', MAP.LivMia19.clone(), LV(2.6, 2, 5.6), { t, face: 'sad' }); } },
    2: { look: 'froom', P: K(4.6, 2.5, 5.0), L: K(0.4, 1.3, 0.2), run(t) {
        stand('dad', MAP.KDad19, MAP.KDadPlate19, { t, face: 'closed' }); stand('dan', MAP.KDan19, MAP.KDanPlate19, { t: t + 0.3 });
        stand('mom', MAP.KMom19, MAP.KMomPlate19, { t: t + 0.6 }); stand('mia', MAP.KMia19, MAP.KMiaPlate19, { t: t + 0.9, face: 'happy' }); } },
    3: { look: 'froom', splat: 1, P: K(-0.15, 2.3, 1.35), L: MAP.KDadPlate19.clone(), run(t) {
        stand('dan', MAP.KDan19, MAP.KDanPlate19, { t: t + 0.3 }); } },
    4: { look: 'froom', toilet: 0.65, P: B(1.25, 2.2, 1.35), L: B(-0.7, 1.0, -1.2), run(t) {
        stand('dan', MAP.BathSink19, B(0.05, 1, -1.7), { t, face: 'worried' }); } },
    5: { look: 'froom', front: 0, P: MAP.ClassPhotoCam19.clone().add(v3(0.4, 0.6, 0.6)), L: C(0, 1.3, -3.0), run(t) {
        const ds = SET.classDesks19; ['dan', 'mia', 'mom'].forEach((id, k) => {}); stand('dan', ds[7].kid, C(0, 1.5, -4.5), { yaw: 0, t });
        stand('mia', ds[2].kid, C(0, 1.5, -4.5), { yaw: 0, t: t + 0.5 }); stand('mom', MAP.ClassTeacher19, C(0, 1, 3), { t: t + 0.2 }); } },
    6: { look: 'froom', front: 0, P: C(1.6, 2.3, 1.2), L: C(-4.6, 1.7, 0.6), run(t) {
        stand('dan', C(-3.0, 0, 1.7), C(1.6, 2, 1.2), { t }); } },
    7: { look: 'froom', P: U(0.0, 2.2, 5.4), L: U(0, 1.2, -3.0), run(t) {
        stand('dad', MAP.BusDriver19, U(-0.85, 1, -8), { yaw: 0, t }); stand('dan', MAP.BusAisle19[1], U(0, 1, 5), { t: t + 0.4 }); stand('mia', MAP.BusAisle19[2], U(0, 1, 5), { t: t + 0.8, face: 'happy' }); } },
    8: { look: 'froom', P: U(0.3, 1.3, -0.4), L: U(-1.0, 0.35, -1.6), run(t) { } },
    13: { look: 'froom', P: U(0.8, 2.1, -2.0), L: U(-0.8, 1.5, -5.0), run(t) {
        stand('dad', MAP.BusDriver19, U(-0.85, 1, -8), { yaw: 0, t }); } },
    9: { look: 'fgold', P: tw(38.4, 2.1, -6.0), L: tw(34.6, 1.6, -12.4), run(t) {
        stand('dad', tw(36.0, 0.016, -9.4), tw(38, 2, -6), { t, face: 'closed' }); } },
    10: { look: 'fnight', night: 1, win: 0.5, dust: 1, P: tw(88.0, 3.2, 12.0), L: tw(104, 2.4, -1.0), run(t) {
        stand('dan', tw(97.2, 0.02, 3.6), tw(108, 3, 0), { t, face: 'scared' }); stand('mia', tw(96.2, 0.02, 4.4), tw(108, 3, 0), { t: t + 0.4, face: 'scared' }); } },
    11: { look: 'fsun', P: tw(86.0, 3.4, 13.0), L: tw(104, 2.6, -1.0), run(t) {
        stand('dan', tw(96.8, 0.02, 5.0), tw(86, 3, 13), { t, face: 'happy' }); stand('dad', tw(99.0, 0.02, 3.0), tw(86, 3, 13), { t: t + 0.3, face: 'happy' }); } },
    12: { look: 'fnight', night: 1, win: 1, P: tw(78.5, 6.0, 20.0), L: tw(104, 1.6, -6.0), run(t) {
        stand('dan', tw(97.2, 0.02, 3.6), tw(80, 3, 20), { t, face: 'scared' }); } },
    14: { look: 'froom', P: LV(0.8, 2.0, 1.6), L: MAP.LivDog19.clone().add(v3(0, 0.4, 0)), run(t) {
        stand('mia', MAP.LivDog19.clone().add(v3(-1.6, -0.2, -0.6)), LV(0.8, 2, 1.6), { t, face: 'happy' }); } },
    15: { look: 'froom', toilet: 1, P: B(1.3, 2.4, 1.45), L: B(-0.9, 0.9, -1.4), run(t) {
        stand('dan', MAP.BathDoor19.clone().add(v3(0.5, 0, -0.2)), B(-1.4, 1, -1.5), { t, face: 'blank' }); } },
    16: { look: 'froom', P: K(2.2, 2.3, 4.4), L: K(0.2, 1.4, 0.4), run(t) {
        stand('dad', MAP.KDad19, MAP.KDadPlate19, { t, face: 'closed' }); stand('dan', MAP.KDan19, MAP.KDanPlate19, { t: t + 0.3 });
        stand('mom', MAP.KMom19, MAP.KMomPlate19, { t: t + 0.6 }); stand('mia', MAP.KMia19, MAP.KMiaPlate19, { t: t + 0.9, face: 'happy' }); } },
    18: { look: 'froom', P: MAP.LivDog19.clone().add(v3(-1.6, 1.2, -1.4)), L: MAP.LivDog19.clone().add(v3(0, 0.3, 0)), run(t) { } },
    19: { look: 'fsun', P: tw(97.0, 2.0, 8.6), L: tw(98.6, 1.7, 4.4), run(t) { stand('dan', tw(98.6, 0.02, 4.4), tw(97, 2, 8.6), { t, face: 'happy' }); stand('mia', tw(97.4, 0.02, 4.8), tw(97, 2, 8.6), { t: t + 0.3, face: 'happy' }); } },
    20: { look: 'fnight', night: 1, P: tw(97.0, 2.0, 8.6), L: tw(98.6, 1.7, 4.4), run(t) { stand('dan', tw(98.6, 0.02, 4.4), tw(97, 2, 8.6), { t, face: 'scared' }); stand('mia', tw(97.4, 0.02, 4.8), tw(97, 2, 8.6), { t: t + 0.3, face: 'scared' }); } },
    21: { look: 'fgold', P: tw(37.4, 2.0, -6.2), L: tw(36.2, 1.7, -9.6), run(t) { stand('dan', tw(36.2, 0.016, -9.6), tw(37.4, 2, -6.2), { t }); stand('dad', tw(35.2, 0.016, -10.4), tw(37.4, 2, -6.2), { t: t + 0.3, face: 'closed' }); } },
    22: { look: 'fnightin', nin: 1, P: LV(1.2, 2.0, 5.2), L: LV(-0.4, 1.4, 2.0), run(t) { stand('dan', LV(-0.4, 0, 2.0), LV(1.2, 2, 5.2), { t, face: 'sad' }); stand('mia', LV(0.6, 0, 2.4), LV(1.2, 2, 5.2), { t: t + 0.3, face: 'sad' }); } },
    17: { look: 'froom', front: 0, P: C(-2.4, 2.1, -1.0), L: MAP.ClassPhoto19.clone(), run(t) { } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      if (SET.night19) SET.night19(v.night || 0);
      if (SET.night19in) SET.night19in(v.nin || 0);
      if (v.win !== undefined && SET.windows19) SET.windows19(v.win);
      if (SET.potato19) SET.potato19(v.splat || 0);
      if (SET.toilet19) SET.toilet19({ lid: v.toilet || 0, seat: (v.toilet || 0) * 0.6, t: tt, chatter: 1 });
      if (SET.classFront19) SET.classFront19(v.front ?? 1);
      if (SET.bus19) SET.bus19({ t: tt });
      if (v.dust && SET.dust19) SET.dust19(tw(106, 0.02, 0), 0.2, tt, { r: 6, n: 60 });
      v.run(tt);
      cam();
      if (!LOG[i]) { LOG[i] = 1; const h = k => { const c = CH[k]; if (!c || !c.g.visible) return '-'; const b = new THREE.Box3().setFromObject(c.g); return (b.max.y - b.min.y).toFixed(2) + '@' + b.min.y.toFixed(3); };
        console.warn('VIEW', i, 'dan', h('dan'), 'mia', h('mia'), 'dad', h('dad'), 'mom', h('mom')); }
    };
    T.SUB[i] = [{ tag: 'w', P: v.P.toArray(), L: v.L.toArray(), drift: 0 }];
  }
}
