// s18 TRUCK PROOF (truck part): the bpy MR. FROSTY (assets/t18_truck.glb) + its rig (web/story/m18/truck18.js) on the design
// town (m18/street18.js). Run:
//   turnaround stills:  TEST=truck18t STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9 FRAC=0.5 node src/render.js stills 540 960
//   park-and-scoop clip: TEST=truck18t T0=37.19 T1=41.28 node src/render_range.js video 360 640 24   (line 12: pulls in, parks,
//                        eyes on, the cherry spins, sweeps to the target, the arm unfolds, shadow, SCOOP, retract)
//   self-scoop clip:     TEST=truck18t T0=95.66 T1=104.65 node src/render_range.js video 360 640 24  (lines 30-32: rolling, the
//                        light settles on its own hood, the head turns, eyes wide, curl, CRUNCH, fold, the cone plops)
//   cone prop clip:      TEST=truck18t T0=105.21 T1=109.1 ... (line 33: the cone cracks open)
import { street18 } from '../story/m18/street18.js';
import { truck18 } from '../story/m18/truck18.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, camera } = E;
  street18(E, {});
  const F = truck18(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const tw = SET.tw, MAP = SET.MAP, PK = k => SET.T18.park(k);
  const LOG = {};
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const stand = (id, p, P, o = {}) => { const yaw = o.yaw ?? face(p, P);
    S(id, p, yaw, { t: o.t || 0, face: o.face || 'normal', calm: true });
    if (SET.groundFeet) SET.groundFeet(id); };
  const P2 = PK('P2'), C3 = PK('C3');
  const at = (spot, x, y, z) => { const g = new THREE.Object3D(); g.position.copy(spot.p); g.rotation.y = spot.yaw; g.updateMatrixWorld(true); return g.localToWorld(v3(x, y, z)); };
  const lens = (P, L, fov = 60) => { camera.position.copy(P); camera.lookAt(L); camera.fov = fov; camera.updateProjectionMatrix(); };
  const views = {
    // turnaround (P2, parked, eyes lit, the light down on the north walk)
    0: { P: at(P2, 9.5, 2.2, -8.5), L: at(P2, 0, 2.4, 0), fov: 62, run(t) { F.pose({ ...P2, eyes: 1, light: { at: at(P2, -3, 0, -6.5), r: 2.2 } });
        stand('dan', at(P2, 1.5, 0.12, -6.4), at(P2, 9, 2, -8), { freeze: true, t }); } },          // front 3/4, street side
    1: { P: at(P2, -9.0, 2.2, 4.2), L: at(P2, -1.0, 2.0, 0), fov: 62, run(t) { F.pose({ ...P2, eyes: 0 }); } },                     // rear 3/4, kerb side
    2: { P: at(P2, -1.2, 1.35, -4.2), L: at(P2, -1.6, 1.35, -1.4), fov: 50, run(t) { F.pose({ ...P2, eyes: 0 }); } },                 // THE PLUG close-up
    3: { P: at(P2, -1.0, 2.6, -13.5), L: at(P2, -0.6, 2.4, 0), fov: 62, run(t) { F.pose({ ...P2, eyes: 0 }); } },                    // street side wide (car for scale)
    4: { P: at(P2, -9.0, 10.5, -6.0), L: at(P2, -0.8, 3.4, 0), fov: 55, run(t) { F.pose({ ...P2, eyes: 0 }); } },                     // high: the folded arm + cone
    5: { P: at(P2, 7.8, 0.7, -1.6), L: at(P2, 2.5, 2.6, 0), fov: 70, run(t) { F.pose({ ...P2, eyes: 1, light: { at: at(P2, 9, 0, -2.5), r: 2.0 } }); } },   // low front hero
    6: { P: at(P2, 5.5, 2.0, -11.0), L: at(P2, 1.5, 2.2, -5.5), fov: 62, run(t) {                                                       // the scoop hovering + shadow
        F.pose({ ...P2, eyes: 1 }); const tgt = at(P2, 2.0, 0.12, -6.3);
        const sc = F.scoop(10, { at: tgt.clone().add(v3(0, 1.0, 0)), tSnap: 10.3, tUp: 7 });
        const r = F.pose({ ...P2, eyes: 1, light: { at: tgt, r: 2.0 }, arm: sc.arm, shadow: { ...sc.shadow, at: tgt } });
        stand('dan', tgt, at(P2, -6.5, 1, -12.5), { freeze: true, t });
        if (!LOG.h) { LOG.h = 1; console.warn('HEAD', r.head.toArray().map(x => x.toFixed(2)).join(','), 'cherry', r.cherry.toArray().map(x => x.toFixed(2)).join(',')); } } },
    7: { P: at(P2, 4.0, 0.9, -7.2), L: at(P2, 4.0, 0.15, -5.6), fov: 50, run(t) { F.pose({ ...P2, eyes: 0, fold: 1 });                // the cone prop (cracked a bit)
        F.cone({ p: at(P2, 4.0, 0.12, -5.6), yaw: 0.6, lie: 1, crack: 0.45, glow: 0.3, ground: true }); } },
    8: { P: at(P2, -3.5, 1.9, -6.5), L: at(P2, -1.0, 1.4, -2.0), fov: 60, run(t) {                                                    // the plug out in a hand, the cable on the speaker
        const hand = at(P2, -1.3, 1.5, -2.9); F.pose({ ...P2, eyes: 1, plug: { k: 1, at: hand, cable: 'speaker' } }); } },
    10: { P: at(P2, -2.0, 6.5, -15.0), L: at(P2, 0.5, 0.5, -5.0), fov: 62, run(t) { F.pose({ ...P2, eyes: 1, light: { at: at(P2, -0.5, 0.12, -5.6), r: 2.2 } });
        stand('dan', at(P2, 0.0, 0.12, -6.0), at(P2, -2, 1, -15), { t }); stand('mia', at(P2, 3.4, 0.12, -6.1), at(P2, -2, 1, -15), { t }); } },
    11: { P: at(P2, 4.6, 3.4, -9.6), L: at(P2, 4.4, 3.0, -6.0), fov: 50, run(t) { const tgt = at(P2, 4.4, 1.5, -6.0);        // scoop head close (lid open)
        F.pose({ ...P2, eyes: 1 }); const sc = F.scoop(10, { at: tgt, tSnap: 10.3, tUp: 7, hover: 1.4 }); F.pose({ ...P2, eyes: 1, arm: sc.arm }); } },
    ...Object.fromEntries([100.9, 101.5, 101.75, 102.0, 102.4, 102.8].map((tt, k) => [12 + k, { P: at(P2, 1.5, 4.2, -12.5), L: at(P2, -0.4, 2.8, 0), fov: 62, run(t) {
        const P = F.selfPose(tt, { tLand: 97.6, tTurn: 99.4, tCrunch: 101.6, tCone: 103.2 }, { ...P2 }); F.pose({ ...P, eyes: 1 }); F.cone({ visible: false }); } }])),
    9: { P: at(P2, 2.0, 7.5, -12.0), L: at(P2, -0.5, 4.2, -1.0), fov: 60, run(t) {                                                   // the arm curled over the roof (self-scoop curl)
        const base = { ...P2 }; const P = F.selfPose(101.0, { tLand: 97.6, tTurn: 99.4, tCrunch: 101.6, tCone: 103.2 }, base); F.pose({ ...P, eyes: 1 }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, tt) => { look('fday', v.L); v.run(tt); cam(); lens(v.P, v.L, v.fov); };
    T.SUB[i] = [{ tag: 'd', P: v.P.toArray(), L: v.L.toArray(), drift: 0 }];
  }
  // ---------------------------------------------------------------- CLIP A (line 12, 37.19 .. 41.28): park + scoop
  {
    const i = 12, t0 = 37.19;
    T.SHOTS[i] = (u, lt) => {
      const t = t0 + lt, tPark = t0 + 0.9, tCut = tPark + 0.35, tSnap = t0 + 3.4;
      const tgt = at(P2, 1.6, 0.12, -6.4);
      let D = F.park(P2, t, tPark, { d: 7, v: 6 });
      const lightK = F.spin(t, tCut + 0.05, { w: 6, pitch: 0.95 });
      let light = lightK;
      if (t > tCut + 1.0) light = F.aim(t, [{ t: tCut + 1.0, at: at(P2, 0, 0.01, -5.2) }, { t: tCut + 1.7, at: tgt }], { r: 2.0 });
      if (t < tCut) light = null;
      const sc = F.scoop(t, { at: tgt.clone().add(v3(0, 0.25, 0)), tSnap, tUp: tCut + 0.4, hover: 1.5 });
      F.pose({ ...D, t, idle: t > tPark ? 1 : 0, eyes: F.eyes(t, tCut), light, arm: sc.arm, shadow: { ...sc.shadow, at: tgt } });
      look('fday', at(P2, 0, 2, -2)); cam();
      // a slow eased dolly: stops 0.3 s at the cut, then a slow push while the light sweeps
      const pu = THREE.MathUtils.smoothstep(t, tCut + 0.3, t0 + 4.1);
      lens(at(P2, 10.5 - 1.5 * pu, 1.7, -7.2 + 0.4 * pu), at(P2, 0.0, 2.6, -2.0), 66);
    };
    T.SUB[i] = [{ tag: 'd', P: [0, 3, 10], L: [0, 1, 0], drift: 0 }];
  }
  // ---------------------------------------------------------------- CLIP B (lines 29-32, 93.4 .. 104.65): yank + rolling + self-scoop
  {
    const t29 = 93.4, tYank = 94.2, tLand = 97.6, tTurn = 99.4, tCrunch = 101.6, tCone = 103.2;
    const route = F.route([at(C3, -1.0, 0, 0), at(C3, 40, 0, 0)]);
    const mot = F.motion([{ t: 90.4, s: 0, v: 0 }, { t: 94.0, s: 2.0, v: 1.3 }, { t: 100.5, s: 9.5, v: 1.1 }, { t: 103.0, s: 11.2, v: 0.0 }]);
    const shot = (u, lt, d, i) => {
      const t = E.T;
      const D = F.drive(route, mot, t, { y: 0.012 });
      const mia = at(C3, -1.45, 0.012, -2.4);
      const hand = at(C3, -1.45, 1.35, -2.55);
      const plug = t < tYank ? undefined : (t < tCone ? { k: THREE.MathUtils.smoothstep(t, tYank, tYank + 0.25), at: hand, cable: t < tYank + 0.12 ? 'speaker' : 'loose', t: t - tYank } : { ground: { p: at(C3, 1.2, 0, -2.6), yaw: 0.4 } });
      let P = { ...D, t, idle: 1, eyes: 1, plug };
      if (t > tYank) P.light = F.spin(t, tYank, { w: 9, pitch: 1.1, r: 2.2 });
      if (t > tLand - 2.6) P = F.selfPose(t, { tLand, tTurn, tCrunch, tCone, lightFrom: at(C3, 4, 0.012, -6) }, P);
      if (t > tLand - 2.6 && t < tLand - 2.2) P.light = F.spin(t, tYank, { w: 9, pitch: 1.1, r: 2.2 });
      P.plug = plug;
      const r = F.pose(P);
      // the cone prop: appears at the scoop when the fold completes, plops onto the road
      if (t >= tCone - 0.05) { const from = r.head.clone(), to = D.p.clone().add(v3(0, 0, 0)); const pl = F.plop(t, tCone, from, at(C3, 3.0 + 9.5 * 0 + D.s - 9.0, 0.012, -1.6));
        F.cone({ p: pl.p, yaw: 0.5, lie: pl.lie, glow: 1 - THREE.MathUtils.smoothstep(t, tCone + 0.6, tCone + 1.3), ground: pl.ground, s: 1 }); }
      else F.cone({ visible: false });
      stand('mia', mia, at(C3, -1.45, 1, 3), { freeze: true, t });
      stand('dan', at(C3, 0.2, 0.012, -2.9), at(C3, 3, 1, 1), { freeze: true, t });
      look('fday', at(C3, 0, 2, 0)); cam();
      const pu = (t - t29) / (104.65 - t29);
      lens(at(C3, -12 + 6 * pu, 4.5 - 1.5 * pu, -11.5 + 2 * pu), at(C3, 2 + 6 * pu, 2.4, -1.0), 66);
    };
    for (const i of [29, 30, 31, 32]) { T.SHOTS[i] = shot; T.SUB[i] = [{ tag: 'd', P: [0, 3, 10], L: [0, 1, 0], drift: 0 }]; }
  }
  // ---------------------------------------------------------------- CLIP C (line 33): the cone cracks open (golden hour)
  {
    const t33 = 105.21;
    T.SHOTS[33] = (u, lt) => { const t = t33 + lt;
      F.pose({ ...C3, fold: 1 });
      const p = at(C3, 6.5, 0.012, -1.6);
      F.cone({ p, yaw: 0.5, lie: 1, crack: THREE.MathUtils.smoothstep(t, t33 + 0.8, t33 + 1.6), glow: 0, ground: true });
      look('fgold', p); cam(); lens(at(C3, 6.5 - 2.2, 0.9, -1.6 - 2.6), p.clone().add(v3(0, 0.15, 0)), 50); };
    T.SUB[33] = [{ tag: 'd', P: [0, 3, 10], L: [0, 1, 0], drift: 0 }];
  }
}
