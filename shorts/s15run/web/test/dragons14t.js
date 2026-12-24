// s14 MODELS CHECK: the two dragons of web/story/dragons14.js (turnarounds, the pose sheet, the catch, the ride, the transformation)
// Run: TEST=dragons14t STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//      clips: TEST=dragons14t T0=<line start> T1=<end> OUT=... node src/render_range.js video 360 640 24  (17 = the transformation,
//      27 = the catch, 37 = the flight with Mia riding)
import { makeDragons } from '../story/dragons14.js';
import { home } from '../story/sets.js';
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const DR = makeDragons(E, { parent: E.scene, home });
  E.DR14 = DR;
  const { dad, dan } = DR;
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const LOG = {}, log = (k, ...a) => { if (!LOG[k]) { LOG[k] = 1; console.warn(k, ...a); } };
  // a clean studio far from the town (floor disc + a soft backdrop ring), so the lenses never land inside a house
  const SX = 420, Z = 420, P0 = v3(SX, 0, Z);
  { const { THREE } = E, g = new THREE.Group(); g.position.set(SX, 0, Z); E.scene.add(g);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x6d7c8a, roughness: 0.9 })); fl.rotation.x = -PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; g.add(fl);
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 40, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x3c4a66, roughness: 1, side: THREE.BackSide })); bd.position.y = 19.9; g.add(bd); }
  const aim = (i, tgt, off) => { T.SUB[i][0].L = tgt.toArray(); T.SUB[i][0].P = tgt.clone().add(off).toArray(); };
  const orbit = (c, r, a, h, ly) => ({ P: [c.x + Math.sin(a) * r, h, c.z + Math.cos(a) * r], L: [c.x, ly, c.z] });
  const views = {
    // ---- turnarounds (front 3/4, side, back 3/4)
    0: { look: 'mnight', ...orbit(P0, 21, 0.5, 6.5, 6.0), fn: t => { show(dad, P0, 0, { t, wing: 0.1 }); log('H', `dad S ${dad.S.toFixed(3)} H ${dad.H} hipY ${dad.hipY.toFixed(2)} | dan S ${dan.S.toFixed(3)} H ${dan.H}`); } },
    1: { look: 'mnight', ...orbit(P0, 22, PI / 2, 6.5, 6.0), fn: t => show(dad, P0, 0, { t, wing: 0.1 }) },
    2: { look: 'mnight', ...orbit(P0, 21, PI * 0.8, 7.5, 6.0), fn: t => show(dad, P0, 0, { t, wing: 0.1 }) },
    3: { look: 'mnight', ...orbit(P0, 9.5, 0.5, 3.0, 2.6), fn: t => show(dan, P0, 0, { t, wing: 0.1, brows: 1 }) },
    4: { look: 'mnight', ...orbit(P0, 10, PI / 2, 3.0, 2.6), fn: t => show(dan, P0, 0, { t, wing: 0.1, brows: 1 }) },
    5: { look: 'mnight', ...orbit(P0, 9.5, PI * 0.8, 3.5, 2.6), fn: t => show(dan, P0, 0, { t, wing: 0.1, brows: 1 }) },
    // ---- the line-up with the R6 cast (scale)
    6: { look: 'mnight', P: [SX + 1.2, 3.6, Z + 17], L: [SX + 0.6, 4.0, Z], fn: t => {
      show(dad, v3(SX - 3.6, 0, Z - 1.5), 0.35, { t, wing: 0.15 }); show(dan, v3(SX + 4.4, 0, Z - 0.5), -0.35, { t, wing: 0.1, brows: 1 });
      S('dad', v3(SX + 0.2, 0, Z + 1.5), PI - 0.1, { t, calm: true }); S('dan', v3(SX + 2.0, 0, Z + 2.2), PI - 0.2, { t, face: 'happy', calm: true });
      S('mia', v3(SX + 1.15, 0, Z + 2.8), PI, { t: t + 1, face: 'happy', calm: true }); } },
    // ---- heads: Dad (no eyebrows, flour) / Daniel (glasses rings, brows)
    7: { look: 'mnight', P: [SX + 3.0, 11.2, Z + 6.4], L: [SX, 10.3, Z], fn: t => { show(dad, P0, 0, { t, look: [0.15, 0.05] }); aim(7, dad.headPt().add(v3(0, -0.8, 0)), v3(2.6, 0.6, 6.0)); } },
    8: { look: 'mnight', P: [SX + 1.4, 4.9, Z + 3.3], L: [SX, 4.4, Z], fn: t => { show(dan, P0, 0, { t, brows: 1, look: [0.12, 0.05] }); aim(8, dan.headPt().add(v3(0, -0.4, 0)), v3(1.2, 0.3, 3.0)); } },
    // ---- actions
    9: { look: 'mnight', ...orbit(P0, 16, 0.9, 8, 8.5), fn: t => show(dad, P0, 0, { t, gulp: 0.45, wing: 0.2 }) },
    10: { look: 'mnight', ...orbit(P0, 20, 0.35, 5, 7), fn: t => show(dad, P0, 0, { t, roar: 1, wing: 0.8 }) },
    11: { look: 'mnight', ...orbit(P0, 18, 0.7, 7, 7.5), fn: t => { show(dad, P0, 0, { t, ...DR.catchOpts(1, t) }); const r = DR.holdMia(dad, 'mia', t); log('CLAW11', JSON.stringify(r.clash)); } },
    12: { look: 'mnight', fn: t => { show(dad, P0, 0, { t, ...DR.catchOpts(1, t), jaw: 0.1 }); const r = DR.holdMia(dad, 'mia', t); log('CLAW12', JSON.stringify(r.clash));
      const p = dad.palm('R').p, c = dad.chestPt(); T.SUB[12][0].L = p.clone().lerp(c, 0.35).toArray(); T.SUB[12][0].P = p.clone().add(v3(4.5, 1.6, 6.5)).toArray(); } },
    13: { look: 'mdawn', fn: t => { const c = v3(0, 42, -3); show(dan, c, PI / 2, { t, fly: 1, wing: 1, flap: t * 5.5 }); const r = DR.rideMia(dan, 'mia', t, { wave: true }); log('RIDE', dan.back().p.toArray().map(x => x.toFixed(2)).join(' '), r.ch.g.position.toArray().map(x => x.toFixed(2)).join(' '), r.ch.g.visible, r.ch.g.scale.x); } , P: [3.2, 46, 6.5], L: [0, 43.5, -3] },
    14: { look: 'mnight', ...orbit(v3(SX, 9, Z), 12, 1.2, 12, 8), fn: t => show(dan, v3(SX, 9, Z), 0.3, { t, fly: 1, dive: 1, wing: 1, flap: 1.2 }) },
    15: { look: 'mnight', P: [SX + 1.9, 4.6, Z + 4.4], L: [SX, 4.1, Z], fn: t => { show(dan, P0, 0, { t, spicy: 0.9, brows: 0, glow: 0.5 }); aim(15, dan.headPt().add(v3(0, -0.5, 0)), v3(1.4, 0.3, 3.3)); } },
    16: { look: 'mnight', ...orbit(P0, 22, 0.4, 8, 8), fn: t => show(dad, v3(SX, 2.5, Z), 0, { t, hover: 1 }) },
    29: { look: 'mnight', ...orbit(P0, 18, 1.1, 5, 4), fn: t => show(dad, P0, 0, { t, dip: 1, gulps: { rate: 0.9 }, wing: 0.4 }) },
    18: { look: 'mnight', ...orbit(P0, 20, 0.2, 4, 7), fn: t => show(dad, P0, 0, { t, roar: 0.7, wing: 0.9, sil: 1 }) },
    // ---- the transformation sheet (k)
    ...Object.fromEntries([0.06, 0.12, 0.25, 0.5, 0.68, 0.76, 0.86, 1.0].map((k, i) => [19 + i, { look: 'mnight', P: [SX + 2.0, 2.6, Z + 5.2], L: [SX, 1.9, Z],
      fn: t => DR.transform(k, { p: P0, ry: PI - 0.35, t }) }])),
    // ---- the riding seat in a 3/4 from behind / Mia's seat close (no hand close-up: the claw at chest height, mid)
    27: { look: 'mnight', P: [SX + 9, 9.5, Z + 15], L: [SX + 0.5, 6.5, Z + 1], fn: (t, u) => { const k = Math.min(1, u * 1.6);
      show(dad, P0, 0, { t, ...DR.catchOpts(1, t) }); const end = DR.holdMia(dad, 'mia', t).ch.g.position.clone();   // where she lands
      show(dad, P0, 0, { t, ...DR.catchOpts(k, t) });
      if (k > 0.55) DR.holdMia(dad, 'mia', t); else { const f = Math.min(1, k / 0.55); S('mia', end.clone().add(v3(0, 4.0 * (1 - f * f), 0)), PI / 2, { t, fall: 1, face: 'scared' }); } } },
    30: { look: 'mnight', fn: t => { show(dad, P0, 0, { t, ...DR.catchOpts(1, t) }); DR.holdMia(dad, 'mia', t); const p = dad.palm('R').p; aim(30, p.clone().add(v3(0, 1, -1)), v3(13, 1.5, 0)); } },
    31: { look: 'mnight', fn: t => { show(dad, P0, 0, { t, ...DR.catchOpts(1, t) }); DR.holdMia(dad, 'mia', t); const p = dad.palm('R').p; aim(31, p.clone().add(v3(0, 0.6, 0)), v3(4.5, 2.6, 3.5)); } },
    32: { look: 'mnight', P: [SX + 3.5, 3.2, Z - 3.5], L: [SX, 1.7, Z], fn: t => DR.transform(0.64, { p: P0, ry: PI - 0.35, t }) },
    28: { look: 'mdawn', P: [-4.5, 45, 4], L: [0, 43, -3], fn: t => { show(dan, v3(0, 42, -3), PI / 2, { t, fly: 1, wing: 1, flap: t * 5.5 }); DR.rideMia(dan, 'mia', t); } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...(T.SUB[i][0].L || [0, 0, 0])); look(v.look, f); v.fn(t, u); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(f).add(v3(3, 4, 6)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P || [0, 5, 10], L: v.L || [0, 0, 0], drift: 0 }];
  }
  // the transformation clip on line 17 (5.0 s): k = u; the catch clip on line 27 (k = u * 1.6)
  T.SHOTS[17] = (u, t) => { const f = v3(SX, 2.0, Z); look('mnight', f); DR.transform(u, { p: P0, ry: PI - 0.35, t }); E.CUR.fill = 0.6; E.warm.position.copy(f).add(v3(3, 4, 6)); E.warm.intensity = 2.5; cam(); };
  T.SUB[17] = [{ tag: 'd', P: [SX + 2.6, 2.9, Z + 8.5], L: [SX, 2.1, Z], drift: 0 }];
}
