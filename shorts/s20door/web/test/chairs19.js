// s19 CHAIRS PROOF (chairs part): the living chairs + the Big Chair rig (story/m19/chairs19.js) on fixed test lenses.
//   TEST=chairs19 STILLS=<dir> SHOTS=2,3,4,5,6,7,8,9,10,11,12,13,14 FRAC=0.5 node src/render.js stills 540 960
//   stills: 2-5 turnarounds (lid shut / open, front / three-quarter back) | 6 dentist, bus seat, swing, the shoe + boot |
//   7 the flipped rests | 8 Big Chair eyes + glint at night | 9 the lean | 10 mid-tip | 11 tipped + coughing | 12 the climb |
//   13 the porch swing unhooking (15: down on the boards) | 14 the Big Chair's lump + snore
//   clips (keyed to the words): lines 0-1 the creep-and-GULP + the one shoe  (T0=2.4 T1=6.7)
//                               lines 23-24 the circle closing           (T0=78.0 T1=87.2)
//                               lines 31-32 the tip-over + cough-up      (T0=114.6 T1=119.4)
import { chairs19 } from '../story/m19/chairs19.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  const C = chairs19(E, {}), MAP = SET.MAP, tw = SET.tw, gy = C.ground, BIG = C.big;
  const A = (w, line) => E.wordAbs(w, E.shotStart(line)) ?? 0;   // story time of a narration word in that line (or after it)
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;   // an R6 (rotY 0 faces -Z) turned to look at P
  const stand = (id, p, P, o = {}) => { if (!CH[id]) return; p = p.clone(); p.y = gy(p.x, p.z); S(id, p, o.yaw ?? face(p, P), { t: o.t || 0, face: o.face || 'normal', calm: true }); if (SET.groundFeet) SET.groundFeet(id); };
  const G0 = tw(95, 0, 9);                                  // the lineup spot: the square's south side
  const at = (x, z) => { const p = G0.clone().add(v3(x, 0, z)); p.y = gy(p.x, p.z); return p; };
  const mk = {}; const get = (kind, n = 0) => (mk[kind + n] ||= C.make(kind, { name: `T19${kind}${n}` }));
  const grid = (kinds, o = {}) => kinds.forEach((k, i) => { const R = get(k, o.set || 0); if (!R) return;
    R.pose({ p: at((i % 2) * (o.dx ?? 2.4) - 1.2, Math.floor(i / 2) * -(o.dz ?? 2.6)), yaw: o.yaw ?? 0, lid: o.lid || 0, flip: o.flip || 0, hang: 0, t: E.T }); });
  const L0 = MAP.LivArm19 || tw(60, 0, 20), LY = MAP.LivArmYaw19 ?? 0;
  const views = {
    2: { look: 'fday', P: at(0.2, 6.2).add(v3(0, 2.2, 0)), L: at(0, -1.3).add(v3(0, 0.7, 0)), run(t) { grid(['stool', 'hero', 'school', 'kitchen']); stand('dan', at(2.6, -1.2), at(0, 6)); } },
    3: { look: 'fday', P: at(-4.8, -6.4).add(v3(0, 2.3, 0)), L: at(0, -1.3).add(v3(0, 0.7, 0)), run(t) { grid(['stool', 'hero', 'school', 'kitchen'], { lid: 1, yaw: 0.6 }); stand('mia', at(2.6, -1.2), at(-5, -6)); } },
    4: { look: 'fday', P: at(0.4, 7.4).add(v3(0, 2.6, 0)), L: at(0, -1.4).add(v3(0, 0.7, 0)), run(t) { grid(['armchair', 'couch', 'bench', 'highchair'], { dx: 3.4, dz: 3.0 }); stand('dan', at(3.6, -1.2), at(0, 7)); } },
    5: { look: 'fday', P: at(5.2, 6.6).add(v3(0, 2.8, 0)), L: at(0.4, -1.4).add(v3(0, 0.6, 0)), run(t) { grid(['armchair', 'couch', 'bench', 'highchair'], { dx: 3.4, dz: 3.0, lid: 1, yaw: -0.5 }); } },
    6: { look: 'fday', P: at(0.6, 7.6).add(v3(0, 2.6, 0)), L: at(0.2, -1.5).add(v3(0, 0.8, 0)), run(t) { grid(['dentist', 'bus', 'swing'], { dx: 3.2, dz: 3.2, lid: 0.4, yaw: 0.35 });
        const s = C.shoe('sneaker'), b = C.shoe('boot'); s.pose({ p: at(1.7, -3.1), yaw: 0.6 }); b.pose({ p: at(2.5, -3.6), yaw: -0.4 }); stand('mia', at(3.6, -2.4), at(0, 7)); } },
    7: { look: 'fday', P: at(0.6, 6.6).add(v3(0, 3.0, 0)), L: at(0.2, -2.6).add(v3(0, 0.3, 0)), run(t) {
        grid(['stool', 'school', 'kitchen', 'highchair', 'armchair', 'bench'], { dx: 2.8, dz: 2.6, flip: 1, set: 1 }); stand('mia', at(2.4, 0.6), at(0, 6), { face: 'cheer' }); } },
    8: { look: 'fnight', night: 1, P: tw(97.8, 1.8, 6.6), L: tw(105, 4.4, 0), run(t) { BIG.pose({ eyes: 1, glint: 0.85, lid: 0.25, t }); stand('dan', tw(100.4, 0, 1.6), tw(108, 4, 0), { face: 'fright' }); stand('mia', tw(99.6, 0, 2.6), tw(108, 4, 0), { face: 'fright' }); } },
    9: { look: 'fday', P: tw(94.0, 2.6, 8.5), L: tw(104, 3.6, 0), run(t) { BIG.pose({ lean: 1, lid: 1.15, eyes: 1, t }); stand('dan', tw(99, 0, 2.2), tw(104, 4, 0), { face: 'huge' }); } },
    10: { look: 'fday', P: tw(96.0, 3.0, 13.5), L: tw(107, 4.0, 0), run(t) { BIG.pose({ tip: 0.42, shake: 0.4, t }); } },
    11: { look: 'fday', P: tw(95.0, 3.2, 12.0), L: tw(106, 2.4, 0), run(t) { const o = BIG.pose({ tip: 1, lid: 0.4, hide: ['Trumpet'], t });
        tp ||= BIG.prop('Trumpet'); if (tp) tp.pose({ p: o.mouth.clone().add(v3(-2.2, 1.0, 1.6)), ang: 1.3, axis: v3(0, 0, 1) }); stand('dan', tw(99, 0, 3.6), tw(106, 2, 0), { face: 'huge' }); } },
    12: { look: 'fday', P: tw(102.6, 6.4, 10.4), L: tw(107.5, 4.0, 1.4), run(t) { const T0 = 0, k = 1, TT = C.climbTimes(T0, k), tc = TT.tip + 0.15;
        const c = C.climb(tc, { big: BIG, t0: T0, side: 1 }); get('kitchen', 2).pose({ p: c.p, yaw: c.yaw, pitch: c.pitch, lid: c.lid }); BIG.pose({ lid: c.bigLid, eyes: 0.6, t }); } },
    13: { look: 'fday', P: MAP.Swing ? MAP.Swing.clone().add(v3(-3.4, 1.4, 4.4)) : tw(30, 2, -6), L: MAP.Swing ? MAP.Swing.clone().add(v3(0, 0.3, 0)) : tw(33, 0.6, -12), run(t) {
        if (SET.swing19) SET.swing19.visible = false; const sw = get('swing', 3), p = MAP.Swing.clone(); p.y = 0.585;
        sw.pose({ p, yaw: SET.swing19 ? SET.swing19.rotation.y : 0, ...C.swingDrop(0.3, 0) }); } },
    15: { look: 'fday', P: MAP.Swing.clone().add(v3(-3.4, 1.4, 4.4)), L: MAP.Swing.clone().add(v3(0, 0.3, 0)), run(t) {   // down on the boards
        if (SET.swing19) SET.swing19.visible = false; const sw = get('swing', 3), p = MAP.Swing.clone(); p.y = 0.585;
        sw.pose({ p, yaw: SET.swing19 ? SET.swing19.rotation.y : 0, ...C.swingDrop(1.5, 0) }); } },
    14: { look: 'fnight', night: 1, P: tw(100.0, 4.6, 4.4), L: tw(106.5, 2.6, 0), run(t) { BIG.pose({ breathe: 1, lump: { x: 0.2, z: 0.1, h: 0.25 }, t: 0.85 }); } },
  };
  let tp = null; const LOG = {};
  // ---- CLIP A: lines 0-1 the tired man sits back into the red armchair ... GULP. one shoe.
  const gulp = { look: 'froom', P: L0.clone().add(v3(2.6, 1.45, 3.6)), L: L0.clone().add(v3(0, 0.75, 0.3)), run() {
      const t = E.T, tS = A('GULP.', 1), R = get('armchair', 4), tSit0 = A('chair...', 0), touch = tS - 0.45;
      const cr = C.creep(t, { path: [L0.clone().add(v3(0.5, 0, -0.6)), L0.clone()], t0: A('Because', 0), t1: A('Because', 0) + 0.9, yaw: LY });
      const g = C.gulp(t, tS, { touch });
      const o = R.pose({ ...cr, ...g, t });
      const f = v3(Math.sin(LY), 0, Math.cos(LY));
      if (!g.gone && CH.tman) { const k = THREE.MathUtils.clamp((t - tSit0) / (touch - tSit0), 0, 1);
        if (SET.midSit) SET.midSit('tman', o.seat, LY + PI, k, t); else stand('tman', o.seat.clone().addScaledVector(f, 0.4), o.seat.clone().addScaledVector(f, 3)); }
      shoe ||= C.shoe('sneaker');
      const from = o.seat.clone().addScaledVector(f, 0.35); from.y -= 0.25; const to = L0.clone().addScaledVector(f, 1.05).add(v3(0.25, 0, 0)); to.y = gy(to.x, to.z);
      shoe.pose(C.drop(t, tS + 0.12, { from, to, yaw: LY + 0.9 })); } };
  let shoe = null;
  // ---- CLIP B: lines 23-24 every chair rolls in; SCRAPE. SCRAPE. closer; until our backs touched.
  const ringKinds = ['couch', 'bench', 'dentist', 'highchair', 'armchair', 'stool', 'school', 'kitchen', 'school', 'hero', 'school', 'kitchen', 'bus', 'stool'];
  const slots = C.ringSlots(ringKinds, { rIn: 1.7, gap: 0.2, a0: 0.3 });
  const CEN = tw(99, 0, 0); CEN.y = gy(CEN.x, CEN.z);
  const ring = { look: 'fday', P: CEN.clone().add(v3(-6.5, 9.5, 7.5)), L: CEN.clone().add(v3(0, 0.3, 0)), run() {
      const t = E.T, keys = [{ t: -1, d: 9 }, { t: A('rolled', 23), d: 5.5 }, { t: A('SCRAPE.', 24), d: 3.2 }, { t: A('SCRAPE.#1', 24), d: 2.0 }, { t: A('Closer.', 24), d: 1.0 }, { t: A('touched.', 24), d: 0 }];
      for (const s of slots) { const R = get(s.kind, 10 + s.i); R.pose({ ...C.ringPose(t, s, { center: CEN, keys }), t }); }
      const k = THREE.MathUtils.clamp((t - A('Until', 24)) / 0.6, 0, 1);
      if (SET.backToBack) SET.backToBack('dan', 'mia', CEN, 0.6, t, { fa: 'huge', fb: 'fright' });
      else { stand('dan', CEN.clone().add(v3(0.5 - 0.1 * k, 0, 0)), CEN.clone().add(v3(5, 0, 0))); stand('mia', CEN.clone().add(v3(-0.5 + 0.1 * k, 0, 0)), CEN.clone().add(v3(-5, 0, 0))); } } };
  // ---- CLIP C: lines 31-32 "Grab a leg!" ... THOOM. upside down, it coughed up a hundred years.
  const props = ['Trumpet', 'SeamShoe', 'SeamBoot', 'Mailbag'].map(n => [n, null]);
  const tip = { look: 'fday', P: tw(95.5, 2.4, 9.5), L: tw(104.0, 2.8, 0.5), run() {
      const t = E.T, tTh = A('THOOM.', 32), tg = A('Grab', 31), tc = A('coughed', 32);
      const tt = BIG.tipT(t, tg, tTh), co = BIG.cough(t, tc, { n: 3, period: 0.42 });
      const hide = props.filter(([n], j) => t > tc + 0.1 + 0.42 * j).map(([n]) => n);
      const o = BIG.pose({ tip: tt.tip, shake: Math.max(tt.shake, co.shake), lid: co.lid, hide, t });
      props.forEach((pp, j) => { const t0 = tc + 0.1 + 0.42 * j; if (t < t0) return; pp[1] ||= BIG.prop(pp[0]); if (!pp[1]) return;
        const to = tw(99.5 - 0.9 * j, 0, 0.5 + 1.6 * j); to.y = gy(to.x, to.z) + (pp[0] === 'Trumpet' ? 0.35 : 0.2);
        const a = C.arc(t, t0, { from: o.mouth, to, h: 3.2, dur: 0.9, spin: 1.2 }); pp[1].pose({ p: a.p, ang: a.ang, axis: v3(0.3, 0.2, 1).normalize() }); });
      if (SET.dust19 && t > tTh) SET.dust19(tw(106, 0, 0), tTh, t); } };
  for (const i of [0, 1]) views[i] = gulp; for (const i of [23, 24]) views[i] = ring; for (const i of [31, 32]) views[i] = tip;
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'c', P: v.P.toArray(), L: v.L.toArray(), drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      if (SET.night19) SET.night19(v.night || 0);
      v.run(tt);
      cam();
      if (!LOG[i]) { LOG[i] = 1; console.warn('CHAIRVIEW', i, 'T', E.T.toFixed(2)); }
    };
    T.SUB[i] = [SB];
  }
}
