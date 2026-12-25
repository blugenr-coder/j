// s18 AUTOMATIC MODEL REVIEW 1 (world + truck): the final town (m18/world18.js on m18/street18.js) + the bpy MR. FROSTY rig
// (m18/truck18.js) from the docs/STAGING.md angles. Test only (sets.js untouched). Run:
//   TEST=rev18_0 STILLS=<dir> SHOTS=0,1,...,15 FRAC=0.5 node src/render.js stills 540 960
//   0 hook wide (P0, line 0)       1 P1 paperboy wide (1)         2 low hero front-left wheel (2/31)   3 the PLUG hero (3)
//   4 tracking alongside (4)       5 P2 hopscotch wide (11)       6 P5 crosswalk wide (18)            7 crosswalk high after (21)
//   8 corner yard chase (23)       9 C1 Maple side-on (24)        10 C3 plug by Mia's hand (26)       11 Maple high wide (30)
//   12 the SNIFF profile (25)      13 golden hour cone at C3 (33)  14 kerb side 3/4 (awning)          15 G1 new truck (35)
import { world18 } from '../story/m18/world18.js';
import { truck18 } from '../story/m18/truck18.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, camera } = E;
  world18(E, {});
  const F = truck18(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const tw = SET.tw, MAP = SET.MAP, PK = k => SET.T18.park(k);
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const stand = (id, p, P, o = {}) => { const yaw = o.yaw ?? face(p, P);
    if (SET.freeze && o.freeze) SET.freeze(id, p, yaw, o.t || 0, { face: o.face || 'huge' }); else S(id, p, yaw, { t: o.t || 0, face: o.face || 'normal', calm: true });
    if (SET.groundFeet) SET.groundFeet(id); };
  const at = (spot, x, y, z) => { const g = new THREE.Object3D(); g.position.copy(spot.p); g.rotation.y = spot.yaw; g.updateMatrixWorld(true); return g.localToWorld(v3(x, y, z)); };
  const lens = (P, L, fov = 85) => { camera.position.copy(P); camera.lookAt(L); camera.fov = fov; camera.updateProjectionMatrix(); };
  const P0 = PK('P0'), P1 = PK('P1'), P2 = PK('P2'), P5 = PK('P5'), C1 = PK('C1'), C2 = PK('C2'), C3 = PK('C3'), G1 = PK('G1');
  const LOG = {};
  const views = {
    0: { P: tw(-34, 2.6, -6.2), L: tw(-22, 1.4, -1.5), run(t) { F.pose({ ...P0, eyes: 1, light: { at: tw(-25.5, 0.12, -5.2), r: 2.3 } });
        stand('dan', tw(-27.6, 0.12, -6.0), tw(-22, 1, 2), { freeze: true, t }); stand('mia', tw(-28.4, 0.12, -5.3), tw(-22, 1, 2), { freeze: true, t }); } },
    1: { P: tw(-49, 2.2, -2.6), L: tw(-38.5, 1.6, 4.0), run(t) { F.pose({ ...P1, eyes: 1, light: { at: tw(-37.6, 0.12, 4.9), r: 2.2 } }); } },
    2: { P: at(P2, 7.0, 0.55, -2.6), L: at(P2, 1.5, 3.4, 0), fov: 80, run(t) { F.pose({ ...P2, eyes: 1, light: { at: at(P2, 6, 0, -7.5), r: 2.2 } }); } },
    3: { P: at(P2, -0.6, 1.5, -4.6), L: at(P2, -1.5, 1.5, -1.3), fov: 70, run(t) { F.pose({ ...P2, eyes: 1 }); } },
    4: { P: tw(-27, 1.5, -5.4), L: tw(-25, 1.9, 2), run(t) { F.pose({ ...P0, p: tw(-25, 0.012, 2.0), eyes: 0, wheel: 3 }); } },
    5: { P: tw(-3.0, 1.1, -5.0), L: tw(5.5, 1.5, -2.5), run(t) { F.pose({ ...P2, eyes: 1 });
        stand('mia', MAP.Hop['7'].clone(), tw(-3, 1, -5), { freeze: true, t }); stand('dan', tw(5.4, 0.12, -6.0), tw(-3, 1, -5), { freeze: true, t }); } },
    6: { P: tw(66.5, 1.9, -6.2), L: tw(59.5, 1.3, 0.6), run(t) { F.pose({ ...P5, eyes: 1, light: { at: tw(62, 0.012, -0.6), r: 2.2 } });
        stand('dad', tw(62, 0.012, -0.6), tw(62, 0, -8), { freeze: true, t }); } },
    7: { P: tw(57.0, 5.5, -7.5), L: tw(62.0, 0.2, -0.6), run(t) { F.pose({ ...P5, p: tw(70, 0.012, 2.0), eyes: 0 });
        SET.bag18[0].pose({ p: tw(62.1, 0.015, -0.6), yaw: 0.4, o1: 0, o2: 1 }); SET.sprinkles(tw(61.6, 0.015, -0.3), 0, 3, { r: 1.0, n: 70 });
        if (!LOG.p) { LOG.p = 1; const q = tw(61.6, 0, -0.3); const L = []; E.world.traverse(n => { if (n.isMesh && n.material && n.material.name === 'SprinklePuddle18') L.push([n.visible, n.position.y.toFixed(3), n.scale.x.toFixed(2)].join('/')); }); console.warn('PUD gy', SET.gy(q.x, q.z), L.join(' ')); } } },
    8: { P: tw(73.5, 1.6, -5.4), L: tw(81, 1.0, -13.5), run(t) { SET.sprinkler18(t); } },
    9: { P: tw(90.0, 1.6, -9.5), L: tw(95.5, 1.3, -17.0), run(t) { F.pose({ ...C1, eyes: 1, light: { at: tw(94.5, 0.012, -14.5), r: 2.3 } });
        stand('dan', tw(93.0, 0.012, -12.5), tw(97, 0, -30), { freeze: true, t }); stand('mia', tw(92.0, 0.012, -11.8), tw(97, 0, -30), { freeze: true, t }); } },
    10: { P: at(C3, -0.5, 1.6, -5.8), L: at(C3, -0.6, 1.2, -1.3), run(t) { F.pose({ ...C3, eyes: 1, light: { at: at(C3, -0.5, 0, -2.5), r: 2.2 } });
        stand('mia', at(C3, -1.45, 0.012, -2.2), at(C3, -1.45, 1, -8), { freeze: true, t }); stand('dan', at(C3, 0.4, 0.012, -2.4), at(C3, 0.4, 1, -8), { freeze: true, t }); } },
    11: { P: tw(87.5, 12, -48), L: tw(96.5, 0, -66), run(t) { F.pose({ ...C3, eyes: 1, light: { at: tw(94, 0.12, -60), r: 2.3 } }); } },
    12: { P: at(C2, -1.8, 2.0, -7.6), L: at(C2, 2.6, 1.9, -3.6), run(t) { const tgt = at(C2, 2.6, 1.55, -3.8);
        F.pose({ ...C2, eyes: 1 }); const sc = F.scoop(10, { at: tgt, tSnap: 10.3, tUp: 7, hover: 0.5, miss: true });
        F.pose({ ...C2, eyes: 1, light: { at: at(C2, 2.6, 0, -3.8), r: 2.2 }, arm: sc.arm, shadow: { ...sc.shadow, at: at(C2, 2.6, 0, -3.8) } });
        stand('dan', at(C2, 2.6, 0.012, -3.8), at(C2, -1, 1, -8), { freeze: true, t }); } },
    13: { gold: 1, P: at(C3, 5.2, 0.8, -3.2), L: at(C3, 6.5, 0.25, -1.6), fov: 60, run(t) { F.pose({ ...C3, fold: 1 });
        F.cone({ p: at(C3, 6.5, 0.012, -1.6), yaw: 0.5, lie: 1, crack: 0.6, glow: 0, ground: true }); } },
    14: { P: at(P2, -8.5, 1.8, 6.6), L: at(P2, -0.5, 2.0, 0.5), run(t) { F.pose({ ...P2, eyes: 1 }); } },
    16: { P: tw(95, 1.7, -50), L: tw(82, 3, -60), run(t) {} },
    17: { P: tw(96, 1.7, -30), L: tw(96, 2, -110), run(t) {} },
    18: { P: tw(60.0, 1.4, -2.2), L: tw(61.6, 0, -0.3), run(t) { SET.sprinkles(tw(61.6, 0.015, -0.3), 0, 3, { r: 1.0, n: 70 }); SET.sprinkles(tw(60.0, 0.12, -5.0), 0, 3, { r: 0.8, n: 40 }); } },
    19: { P: tw(80.5, 1.7, -13.5), L: tw(84, 1.0, -21), run(t) {} },
    20: { P: tw(71.0, 1.7, -13.0), L: tw(74.5, 1.2, -20.5), run(t) {} },
    15: { gold: 1, P: tw(16, 1.6, -5.4), L: tw(6.0, 2.0, 0.5), run(t) { F.pose({ ...G1, eyes: 0 }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, tt) => { look(v.gold ? 'fgold' : 'fday', v.L); v.run(tt); cam(); lens(v.P, v.L, v.fov || 85);
      if (!LOG[i]) { LOG[i] = 1; console.warn('REV18 VIEW', i); } };
    T.SUB[i] = [{ tag: 'r', P: v.P.toArray(), L: v.L.toArray(), drift: 0 }];
  }
}
