// s18 DESIGN PROOF (docs/STAGING.md "Design proof"): builds the design block-in (m18/street18.js the pastel town, m18/frosty18.js
// the MR. FROSTY block-out + rig contract, m18/rooms18.js the living room) and replaces lines 0..6 with fixed test lenses. Run:
//   TEST=design18 STILLS=<dir> SHOTS=0,1,2,3,4,5,6 FRAC=0.5 node src/render.js stills 540 960
//   (a) 0 the sunny pastel street: our house, the hopscotch, Daniel + Mia | 1 the crosswalk, Dad mid-crossing
//   (b) 2 the truck parked at P2 by the hopscotch, the red light circle on the sidewalk, frozen kids + extras + a car for scale
//       3 the truck's street side from our sidewalk: the brass speaker, the coiled cable, the big yellow plug, the arm unfolding
//   (c) 4 the living room: the TV (game on), its cord + the big wall socket + plug, Mia at the socket, Dad
//   (d) 5 the corner yard: fence A in front, the spinning sprinkler + water arcs, fence B onto Maple Ave, the kids mid-run
//       6 the layout from above (Main Street, the hopscotch, the crosswalk, the corner yard, Maple Ave, the truck at P5)
import { street18 } from '../story/m18/street18.js';
import { frosty18 } from '../story/m18/frosty18.js';
import { rooms18 } from '../story/m18/rooms18.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  street18(E, {}); frosty18(E, {}); rooms18(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const tw = SET.tw, lv = SET.lv, F = SET.frosty, MAP = SET.MAP;
  const LOG = {};
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;   // turn a character to look at point P (rotY 0 faces -Z)
  const stand = (id, p, P, o = {}) => { const yaw = o.yaw ?? face(p, P) + (o.turn || 0);
    if (SET.freeze && o.freeze) SET.freeze(id, p, yaw, o.t || 0, { face: o.face || 'huge' }); else S(id, p, yaw, { t: o.t || 0, face: o.face || 'normal', calm: true });
    if (SET.groundFeet) SET.groundFeet(id); };
  const truck = (k, o = {}) => { const pk = SET.T18.park(k); const arm = o.reach ? F.reach(o.reach, { ...o.ro, p: pk.p, yaw: pk.yaw }) : o.arm; return F.pose({ p: pk.p, yaw: pk.yaw, eyes: o.eyes ?? 1, light: o.light, arm }); };
  const views = {
    0: { look: 'fday', P: tw(-3.6, 2.3, -3.9), L: tw(4.2, 1.0, -7.6), run(t) {
        stand('mia', MAP.Hop['7'].clone(), tw(-3.6, 1, -3.9), { face: 'happy', t });
        stand('dan', tw(6.4, 0.12, -6.0), tw(-3.6, 1, -3.9), { face: 'normal', t: t + 0.4 }); } },
    1: { look: 'fday', P: tw(53.5, 2.4, -5.4), L: tw(63.5, 1.6, 0.5), run(t) {
        stand('dad', tw(62, 0.012, -0.6), tw(62, 0, -8), { face: 'normal', t });
        stand('dan', tw(64.6, 0.12, -5.3), tw(53, 1, -5), { face: 'normal', t: t + 0.3 }); stand('mia', tw(65.6, 0.12, -5.0), tw(53, 1, -5), { face: 'normal', t: t + 0.6 });
        truck('P5', { eyes: 0 }); } },
    2: { look: 'fday', P: tw(-5.2, 2.5, -5.6), L: tw(5.5, 1.7, -2.2), run(t) {
        const r = truck('P2', { light: { at: tw(1.2, 0.12, -4.6), r: 2.0 }, reach: tw(3.4, 3.4, -3.2), ro: { headDown: 0.7, lid: 0 } });
        stand('mia', MAP.Hop['7'].clone(), tw(-5, 1, -5), { freeze: true, face: 'huge', t });
        stand('dan', tw(4.6, 0.12, -6.2), tw(-5, 1, -5), { freeze: true, face: 'huge', t });
        stand('v3', tw(-1.6, 0.12, 5.4), tw(6, 1, 2), { freeze: true, face: 'huge', t });
        stand('v30', tw(12.5, 0.12, 5.6), tw(6, 1, 2), { freeze: true, face: 'huge', t });
        if (!LOG.c) { LOG.c = 1; console.warn('TRUCK cherry', r.cherry.toArray().map(x => x.toFixed(2)).join(','), 'head', r.head.toArray().map(x => x.toFixed(2)).join(',')); } } },
    3: { look: 'fday', P: tw(10.5, 1.8, -6.2), L: tw(5.0, 1.8, 1.6), run(t) {
        truck('P2', { light: { at: tw(-1.0, 0.012, -1.8), r: 2.0 }, arm: { base: 0.5, a1: 0.9, a2: -1.2, a3: -0.9, head: 0, lid: 0.3 } });
        stand('dan', tw(3.4, 0.12, -4.9), tw(6.5, 1, 2), { freeze: true, face: 'huge', t }); } },
    4: { look: 'froom', P: lv(4.4, 2.3, -0.6), L: lv(0.4, 0.95, 5.8), run(t) {
        SET.livPlug.pull(0); SET.tvOn18(1);
        stand('mia', lv(0.95, 0, 5.2), lv(4.4, 1, -0.6), { face: 'happy', t });
        stand('dad', lv(-2.9, 0, 0.9), lv(0, 1, 6), { face: 'normal', t }); } },
    5: { look: 'fday', P: tw(71.0, 2.3, -5.4), L: tw(80, 0.7, -14.5), run(t) {
        SET.sprinkler18(t);
        stand('dan', tw(78, 0, -11.2), tw(88, 0, -17), { face: 'scared', t });
        stand('mia', tw(76.2, 0, -10.4), tw(88, 0, -17), { face: 'scared', t: t + 0.5 }); } },
    6: { look: 'fday', P: tw(18, 58, 46), L: tw(52, 0, -18), run(t) {
        truck('P5', { light: { at: tw(62, 0.012, -0.6), r: 2.0 } }); SET.sprinkler18(t);
        stand('dad', tw(62, 0.012, -0.6), tw(62, 0, -8), { t }); } },
    7: { look: 'fday', P: tw(13.2, 0.9, -1.4), L: tw(7.5, 3.0, 2.0), run(t) {
        truck('P2', { light: { at: tw(12.0, 0.012, -2.2), r: 2.0 }, arm: { base: 0.3, a1: 1.15, a2: -1.5, a3: -0.7, head: 0, lid: 0.2 } });
        stand('v30', tw(12.6, 0.12, -5.6), tw(6, 1, 2), { freeze: true, face: 'huge', t }); } },
    8: { look: 'fday', P: tw(-34, 3.4, -6.1), L: tw(-20, 1.5, 0.0), run(t) {
        truck('P0', { light: { at: tw(-17.0, 0.12, -5.2), r: 2.2 }, arm: { base: 0.9, a1: 0.75, a2: -0.9, a3: -0.6, head: 0, lid: 0.1 } });
        stand('v3', tw(-17.6, 0.12, -5.6), tw(-27, 1, 6), { freeze: true, face: 'huge', t });
        stand('v30', tw(-14.4, 0.12, -5.0), tw(-27, 1, 6), { freeze: true, face: 'huge', t });
        stand('v5', tw(-24.0, 0.12, 5.2), tw(-34, 1, -6), { freeze: true, face: 'huge', t });
        stand('t1', tw(-13.0, 0.12, 5.4), tw(-34, 1, -6), { freeze: true, face: 'huge', t }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd', P: v.P.toArray(), L: v.L.toArray(), drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      v.run(tt);
      cam();
      if (!LOG[i]) { LOG[i] = 1; const h = k => { const c = CH[k]; if (!c) return '-'; const b = new THREE.Box3().setFromObject(c.g); return (b.max.y - b.min.y).toFixed(2) + '@' + b.min.y.toFixed(2); };
        const fy = k => { const c = CH[k]; if (!c || !SET.gy) return '-'; const p = c.g.position; return 'gy ' + SET.gy(p.x, p.z).toFixed(3) + ' feet ' + (()=>{ let m = 9; c.g.traverse(n => { if (n.isMesh && n.visible && /Leg/.test(n.name)) { const b = new THREE.Box3().setFromObject(n); m = Math.min(m, b.min.y); } }); return m.toFixed(3); })(); };
        console.warn('VIEW', i, 'dan', h('dan'), fy('dan'), 'mia', fy('mia'), 'dad', fy('dad')); }
    };
    T.SUB[i] = [SB];
  }
}
