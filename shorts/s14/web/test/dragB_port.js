// s14 dragons B PORT check: the STORY dragons (SET.dragons = dragons14.js on the B models) through the OLD API the acts use
// Run: TEST=dragB_port STILLS=<dir> SHOTS=0,1,... node src/render.js stills 540 960
//   0 Dad fly (side)  1 Dan fly + Mia riding (SET.rideDragon)  2 Dad hover  3 Dan hover, claw out  4 Dad dip+gulp 0.07 (lava rises)
//   5 Dad gulp 0.2 (sucked in)  6 Dad roar  7 Dan dip+gulp 0.12  8 sneeze smoke k .5  9 smoke k .75  10 sneeze FIRE k .62 side
//   11 fire 3/4 front  12 transform k .3 hands  13 k .4 claws close  14 k .6 wings (back)  15 k .7  16 k .78 (cover)  17 k .84
//   18 k .92  19 k 1 rings close-up  20 Dad sil  21 Dan spicy + steam  22 Dad nostril smoke  23 catch: fist + Mia  24 Dad dip 0.8 street
//   25 Dan dive  26 Dan fly front  27 sneeze fire k .45 front
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, THREE } = E;
  E.CAPCFG.y = 3;
  const DR = SET.dragons, { dad, dan } = DR;
  const LOG = {}, log = (k, ...a) => { if (!LOG[k]) { LOG[k] = 1; console.warn(k, ...a); } };
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const SX = 420, Z = 420, P0 = v3(SX, 0, Z);
  { const g = new THREE.Group(); g.position.set(SX, 0, Z); E.scene.add(g);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x5d6470, roughness: 0.9 })); fl.rotation.x = -PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; g.add(fl);
    const lv = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshBasicMaterial({ color: 0xff6a10 })); lv.rotation.x = -PI / 2; lv.position.set(-30, 0.01, 0); g.add(lv);   // a lava disc (the gulp views stand at x -30)
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 40, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x2c3650, roughness: 1, side: THREE.BackSide })); bd.position.y = 19.9; g.add(bd); }
  const LV = v3(SX - 30, 0, Z);
  const aim = (i, tgt, off) => { T.SUB[i][0].L = tgt.toArray(); T.SUB[i][0].P = tgt.clone().add(off).toArray(); };
  const boy = (p, ry, t, face = 'scared') => S('dan', p, ry, { t, calm: true, face });
  const RYF = PI;   // R6 facing +Z
  const snz = (i, k, fire, off) => t => { const ch = boy(P0, RYF, t, 'scared'); ch.P.Head.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-DR.sneezeHead(k), 0, 0)));
    ch.g.updateMatrixWorld(true); DR.sneeze(k, { id: 'dan', fire, scale: fire ? 2.3 : 1.6, t }); const F = DR.face('dan'); aim(i, F.c.clone().addScaledVector(F.fwd, fire ? 1.8 : 0.5), off); };
  const trf = (i, k, off, fpt) => t => { const r = DR.transform(k, { id: 'dan', p: P0, ry: RYF, t, pose: { look: [0, 0.1], brows: 1 } });
    const tg = fpt ? fpt(r) : P0.clone().add(v3(0, 1.7, 0)); aim(i, tg, off); if (r.rings) log('RINGS' + i, r.rings.c.toArray().map(x => x.toFixed(2)).join(','), r.rings.fwd.toArray().map(x => x.toFixed(2)).join(',')); };
  const views = {
    0: { fn: t => { show(dad, P0.clone().add(v3(0, 12, 0)), PI / 2, { t, fly: 1, wing: 1, flap: t * 4 }); aim(0, P0.clone().add(v3(0, 16, 0)), v3(0, 3, 36)); } },
    1: { fn: t => { show(dan, P0.clone().add(v3(0, 4, 0)), PI / 2, { t, fly: 1, wing: 1, flap: t * 5.5, brows: 0 }); const r = SET.rideDragon('mia', dan, t, { wave: 1, face: 'laugh' }); log('RIDE', JSON.stringify(Object.keys(r || {})));
      aim(1, P0.clone().add(v3(0, 5.8, 0)), v3(-1.5, 2.2, 9)); } },
    2: { fn: t => { show(dad, P0.clone().add(v3(0, 3, 0)), 0.4, { t, hover: 1, wing: 1, flap: t * 3.6 + 1, glow: 0.3 }); aim(2, P0.clone().add(v3(0, 10, 0)), v3(6, 1, 30)); } },
    3: { fn: t => { show(dan, P0.clone().add(v3(0, 1.5, 0)), 0.4, { t, hover: 1, wing: 1, flap: t * 5.2, brows: 0, clawR: { reach: 0.85, up: 0.6, close: 0.25 } }); aim(3, P0.clone().add(v3(0, 3.6, 0)), v3(3, 0.6, 9)); } },
    4: { fn: t => { show(dad, LV, PI / 2, { t, dip: 0.6, gulp: 0.07, wing: 0.3 }); aim(4, LV.clone().add(v3(3, 7, 0)), v3(4, 1, 22)); } },
    5: { fn: t => { show(dad, LV, PI / 2, { t, dip: 0.6, gulp: 0.2, wing: 0.3 }); aim(5, LV.clone().add(v3(3, 7, 0)), v3(4, 1, 22)); } },
    6: { fn: t => { show(dad, P0, 0.3, { t, roar: 1, wing: 0.8 }); aim(6, P0.clone().add(v3(0, 9, 0)), v3(4, 1, 30)); } },
    7: { fn: t => { show(dan, LV, PI / 2, { t, dip: 1, gulp: 0.12, wing: 0.4, glow: 0.4, brows: 0.5 }); aim(7, LV.clone().add(v3(1, 1.6, 0)), v3(1.5, 0.5, 6.5)); } },
    8: { fn: snz(8, 0.5, false, v3(2.2, 0.2, 2.6)) }, 9: { fn: snz(9, 0.75, false, v3(2.2, 0.2, 2.6)) },
    10: { fn: snz(10, 0.62, true, v3(0.3, 0.6, -6.8)) }, 11: { fn: snz(11, 0.62, true, v3(4.2, 0.6, 3.2)) },
    12: { fn: trf(12, 0.3, v3(2.0, 0.6, 4.4)) }, 13: { fn: t => { trf(13, 0.4, v3(0.8, 0.2, 2.2), () => E.SET.hand('dan', 'ArmR'))(t); const g = DR.paws[1]; log('PAW', g.visible, g.scale.x.toFixed(3), g.position.toArray().map(x => x.toFixed(2)).join(','), g.parent && g.parent.visible, g.children.length); } },
    14: { fn: trf(14, 0.6, v3(1.4, 1.0, -4.8)) }, 15: { fn: trf(15, 0.7, v3(2.6, 1.0, 5.4)) }, 16: { fn: trf(16, 0.78, v3(2.6, 1.0, 6.4)) },
    17: { fn: trf(17, 0.84, v3(2.6, 1.0, 6.4)) }, 18: { fn: trf(18, 0.92, v3(2.6, 1.0, 6.4)) },
    19: { fn: t => { const r = DR.transform(1, { id: 'dan', p: P0, ry: RYF, t, pose: { look: [0, 0.1], brows: 1 } }); const c = r.rings.c; aim(19, c, r.rings.fwd.clone().multiplyScalar(1.3).add(v3(0.25, 0.05, 0))); } },
    30: { fn: t => { show(dad, LV, PI / 2, { t, dip: 0.6, gulp: 0.08, wing: 0.3 }); aim(30, dad.mouth().add(v3(0, -2, 0)), v3(-2, 0.5, 9)); } },
    31: { fn: t => { show(dad, LV, PI / 2, { t, dip: 0.6, gulp: 0.19, wing: 0.3 }); aim(31, dad.mouth().add(v3(0, -2, 0)), v3(-2, 0.5, 9)); } },
    28: { fn: t => { trf(28, 0.58, v3(1.4, 1.0, -4.8))(t); const m = DR.mini; log('MINI', m.g.visible, m.g.parent && m.g.parent.type, m.g.position.toArray().map(x => x.toFixed(2)).join(','), m.g.scale.x.toFixed(2), m.bones.wingF1_L.getWorldPosition(v3()).toArray().map(x => x.toFixed(2)).join(','), Object.entries(m.meshes).map(([n, q]) => n + ':' + q.visible).join(' ')); } }, 29: { fn: trf(29, 0.66, v3(-3.0, 0.8, -3.6)) },
    20: { fn: t => { show(dad, P0, 0.2, { t, roar: 0.7, wing: 0.9, sil: 0.5 }); aim(20, P0.clone().add(v3(0, 9, 0)), v3(4, 1, 30)); } },
    21: { fn: t => { show(dan, P0, 0.3, { t, spicy: 1, smoke: 0.6, glow: 0.6, brows: 0 }); const h = dan.headPt(); aim(21, h.clone().add(v3(0, 0.1, 0.2)), v3(1.2, 0.3, 3.0)); } },
    22: { fn: t => { show(dad, P0, 0.3, { t, smoke: 0.6, wing: 0.25 }); const h = dad.headPt(); aim(22, h.clone().add(v3(0, 0.6, 1.0)), v3(3, 1.0, 9)); } },
    23: { fn: t => { show(dad, P0, 0.2, { t, ...DR.catchOpts(1, t) }); const r = DR.holdMia(dad, 'mia', t, { face: 'scared' }); log('HOLD', JSON.stringify(r.angles)); aim(23, dad.palm('R').p.clone().add(v3(0, 0.6, 0)), v3(-4, 1.5, 11)); } },
    24: { fn: t => { show(dad, LV, PI, { t, dip: 0.8, gulps: { rate: 1.4 }, wing: 0.6, glow: 0.5 }); aim(24, LV.clone().add(v3(0, 7, 0)), v3(14, 1, 18)); } },
    25: { fn: t => { show(dan, P0.clone().add(v3(0, 4, 0)), PI / 2, { t, fly: 1, dive: 0.5, wing: 1, flap: t * 5.5, brows: 1 }); aim(25, P0.clone().add(v3(0, 5, 0)), v3(0, 1, 10)); } },
    26: { fn: t => { show(dan, P0.clone().add(v3(0, 4, 0)), 0, { t, fly: 1, wing: 1, flap: t * 5.5, brows: 0 }); SET.rideDragon('mia', dan, t, { wave: 0, face: 'laugh' }); aim(26, P0.clone().add(v3(0, 5.5, 0)), v3(2.5, 2.5, 8)); } },
    27: { fn: snz(27, 0.45, true, v3(1.2, 0.5, 6.2)) },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...(T.SUB[i][0].L || [0, 0, 0])); look(v.look || 'mnight', f); v.fn(t, u); E.CUR.fill = v.fill ?? 0.8;
      E.warm.position.copy(f).add(v3(3, 4, 6)); E.warm.intensity = v.warm ?? 2.0; cam(); };
    T.SUB[i] = [{ tag: 'd', P: [SX, 5, Z + 10], L: [SX, 2, Z], drift: 0 }];
  }
}
