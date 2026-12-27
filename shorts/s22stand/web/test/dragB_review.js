// s14 dragons B: the USER REVIEW views (picky review round), through the story API (SET.dragons = dragons14.js on the B models)
// Run: TEST=dragB_review STILLS=<dir> SHOTS=0,1,... node src/render.js stills 540 960
//   0-3 Dad turnaround (front, 3/4, side, back)   4-7 Dan turnaround   8 Dad face close   9 Dan face close (glasses)
//   10 Dad chest flour OFF   11 flour ON   12 fist hold close   13 Mia rides Dan   14 Dad roar   15 Dad gulp: mouth open, lava in
//   16 Dad gulp: the glow runs down the throat   17 sneeze FIRE jet (side)   18-21 transformation k .3 / .6 / .78 / 1 (rings)
//   22 Dan spicy face   23 Dan dip + gulp close (glasses check)   24 Dan hover front   25 Dan gulp mouth close   26 Mia seat close (clip check)
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, THREE } = E;
  E.CAPCFG.y = 3;
  const DR = SET.dragons, { dad, dan } = DR;
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const SX = 420, Z = 420, P0 = v3(SX, 0, Z);
  { const g = new THREE.Group(); g.position.set(SX, 0, Z); E.scene.add(g);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x5d6470, roughness: 0.9 })); fl.rotation.x = -PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; g.add(fl);
    const lv = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshBasicMaterial({ color: 0xff6a10 })); lv.rotation.x = -PI / 2; lv.position.set(-30, 0.01, 0); g.add(lv);
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 40, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x2c3650, roughness: 1, side: THREE.BackSide })); bd.position.y = 19.9; g.add(bd); }
  const LV = v3(SX - 30, 0, Z);
  const aim = (i, tgt, off) => { T.SUB[i][0].L = tgt.toArray(); T.SUB[i][0].P = tgt.clone().add(off).toArray(); };
  const boy = (p, ry, t, face = 'scared') => S('dan', p, ry, { t, calm: true, face });
  const RYF = PI;
  const snz = (i, k, off) => t => { const ch = boy(P0, RYF, t, 'scared'); ch.P.Head.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-DR.sneezeHead(k), 0, 0)));
    ch.g.updateMatrixWorld(true); DR.sneeze(k, { id: 'dan', fire: true, scale: 2.3, t }); const F = DR.face('dan'); aim(i, F.c.clone().addScaledVector(F.fwd, 1.8), off); };
  const trf = (i, k, off, fpt) => t => { const r = DR.transform(k, { id: 'dan', p: P0, ry: RYF, t, pose: { look: [0, 0.1], brows: 1 } });
    const tg = fpt ? fpt(r) : P0.clone().add(v3(0, 1.7, 0)); aim(i, tg, off); };
  const turn = (i, d, ry, h, dist) => ({ fn: t => { show(d, P0, ry, { t, wing: 0.55 }); aim(i, P0.clone().add(v3(0, h, 0)), v3(0, h * 0.12, dist)); } });
  const views = {
    0: turn(0, dad, 0, 8.5, 30), 1: turn(1, dad, -0.75, 8.5, 30), 2: turn(2, dad, -PI / 2, 8.5, 32), 3: turn(3, dad, PI, 8.5, 30),
    4: turn(4, dan, 0, 2.0, 8.5), 5: turn(5, dan, -0.75, 2.0, 8.5), 6: turn(6, dan, -PI / 2, 2.0, 9.5), 7: turn(7, dan, PI, 2.0, 8.5),
    8: { fn: t => { show(dad, P0, -0.25, { t, wing: 0.3, flour: 1 }); const h = dad.headPt(); aim(8, h.clone().add(v3(0, -0.4, 0.3)), v3(-1.6, 0.4, 5.2)); } },
    9: { fn: t => { show(dan, P0, -0.3, { t, wing: 0.3, brows: 1 }); const h = dan.headPt(); aim(9, h.clone().add(v3(0, -0.15, 0.1)), v3(-1.0, 0.25, 3.2)); } },
    31: { fn: t => { show(dad, P0, -0.35, { t, wing: 0.3, flour: 0 }); const c = dad.chestPt(); aim(31, c.clone().add(v3(0, 1.4, 0)), v3(-6.5, 2.6, 8.5)); } },
    32: { fn: t => { show(dad, P0, -0.35, { t, wing: 0.3, flour: 1 }); const c = dad.chestPt(); aim(32, c.clone().add(v3(0, 1.4, 0)), v3(-6.5, 2.6, 8.5)); } },
    12: { fn: t => { show(dad, P0, 0.2, { t, ...DR.catchOpts(1, t), flour: 1 }); DR.holdMia(dad, 'mia', t, { face: 'scared' }); aim(12, dad.palm('R').p.clone().add(v3(0, 0.5, 0)), v3(-2.2, 0.9, 5.4)); } },
    13: { fn: t => { show(dan, P0.clone().add(v3(0, 3, 0)), -0.6, { t, fly: 1, wing: 1, flap: t * 5.5, brows: 1 }); SET.rideDragon('mia', dan, t, { wave: 1, face: 'laugh' });
      aim(13, P0.clone().add(v3(0, 4.6, 0)), v3(-3.6, 1.6, 7)); } },
    14: { fn: t => { show(dad, P0, 0.3, { t, roar: 1, wing: 0.9, flour: 1 }); aim(14, P0.clone().add(v3(0, 9, 0)), v3(4, 1, 30)); } },
    15: { fn: t => { show(dad, LV, 0.9, { t, dip: 0.6, gulp: 0.09, wing: 0.3 }); aim(15, dad.mouth().add(v3(0, -1.6, 0)), v3(7, 0.8, 7)); } },
    16: { fn: t => { show(dad, LV, 0.9, { t, dip: 0.2, gulp: 0.55, wing: 0.3, glow: 0.4 }); aim(16, LV.clone().add(v3(0, 8.5, 0)), v3(14, 0.5, 20)); } },
    17: { fn: snz(17, 0.62, v3(4.6, 0.6, 2.4)) },
    18: { fn: trf(18, 0.3, v3(2.0, 0.6, 4.4)) }, 19: { fn: trf(19, 0.6, v3(1.4, 1.0, -4.8)) }, 20: { fn: trf(20, 0.78, v3(2.6, 1.0, 6.4)) },
    21: { fn: t => { const r = DR.transform(1, { id: 'dan', p: P0, ry: RYF, t, pose: { look: [0, 0.1], brows: 1 } }); const c = r.rings.c; aim(21, c, r.rings.fwd.clone().multiplyScalar(1.3).add(v3(0.25, 0.05, 0))); } },
    22: { fn: t => { show(dan, P0, 0.3, { t, spicy: 1, glow: 0.6, brows: 1 }); const h = dan.headPt(); aim(22, h.clone().add(v3(0, 0.0, 0.2)), v3(1.2, 0.3, 3.0)); } },
    23: { fn: t => { show(dan, LV, PI / 2, { t, dip: 1, look: [0, 0.35 * (1 - Math.sin(PI * 0.12))], gulp: 0.12, glow: 0.3 + 0.6 * Math.sin(PI * 0.12), wing: 0.4, brows: 0.5 }); aim(23, dan.headPt(), v3(1.5, 0.6, 3.6)); } },
    24: { fn: t => { show(dan, P0.clone().add(v3(0, 1.5, 0)), 0.4, { t, hover: 1, wing: 1, flap: t * 5.2, brows: 0, clawR: { reach: 0.85, up: 0.6, close: 0.25 } }); aim(24, P0.clone().add(v3(0, 3.4, 0)), v3(1.8, 0.4, 5.5)); } },
    25: { fn: t => { show(dan, LV, PI / 2, { t, dip: 1, gulp: 0.12, glow: 0.5, wing: 0.4, brows: 1 }); aim(25, dan.mouth().add(v3(0, -0.2, 0)), v3(2.2, 0.4, 2.2)); } },
    26: { fn: t => { show(dan, P0.clone().add(v3(0, 3, 0)), PI / 2, { t, fly: 1, wing: 1, flap: t * 5.5, brows: 1 }); SET.rideDragon('mia', dan, t, { wave: 0, face: 'laugh' });
      aim(26, P0.clone().add(v3(0, 4.3, 0)), v3(0.3, 0.5, 4.2)); } },
    27: { fn: t => { show(dan, P0.clone().add(v3(0, 3, 0)), PI / 2, { t, fly: 1, wing: 1, flap: PI / 2, brows: 1 }); SET.rideDragon('mia', dan, t, { wave: 0, face: 'laugh' }); aim(27, P0.clone().add(v3(0, 4.3, 0)), v3(0.3, 0.5, 4.2)); } },
    28: { fn: t => { show(dan, P0.clone().add(v3(0, 3, 0)), PI / 2, { t, fly: 1, wing: 1, flap: -PI / 2, brows: 1 }); SET.rideDragon('mia', dan, t, { wave: 0, face: 'laugh' }); aim(28, P0.clone().add(v3(0, 4.3, 0)), v3(0.3, 0.5, 4.2)); } },
    29: { fn: t => { show(dan, P0.clone().add(v3(0, 3, 0)), PI / 2, { t, fly: 1, wing: 1, flap: PI / 2, brows: 1 }); SET.rideDragon('mia', dan, t, { wave: 0, face: 'laugh' }); aim(29, P0.clone().add(v3(0, 4.2, 0)), v3(-4.2, 1.2, 0.01)); } },
    30: { fn: t => { show(dan, P0.clone().add(v3(0, 3, 0)), PI / 2, { t, fly: 1, wing: 1, flap: PI / 2 + 0.5, brows: 1 }); SET.rideDragon('mia', dan, t, { wave: 1, face: 'laugh' }); aim(30, P0.clone().add(v3(0, 4.2, 0)), v3(-3.2, 1.4, 2.6)); } },
    33: { fn: t => { show(dan, P0.clone().add(v3(0, 3, 0)), -0.5, { t, fly: 1, wing: 1, flap: t * 5.5, brows: 1 }); SET.rideDragon('mia', dan, t, { wave: 1, face: 'laugh' }); aim(33, P0.clone().add(v3(0, 4.3, 0)), v3(1.2, 2.4, 6.0)); } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...(T.SUB[i][0].L || [0, 0, 0])); look(v.look || 'mnight', f); v.fn(t, u); E.CUR.fill = v.fill ?? 0.8;
      E.warm.position.copy(f).add(v3(3, 4, 6)); E.warm.intensity = v.warm ?? 2.0; cam(); };
    T.SUB[i] = [{ tag: 'd', P: [SX, 5, Z + 10], L: [SX, 2, Z], drift: 0 }];
  }
}
