// s14 dragons B "detailed": the FINISH check (web/story/proto/detailed/dragonsB.js; nothing in the story uses it yet)
// Run: TEST=dragB_finish STILLS=<dir> SHOTS=0,1,... node src/render.js stills 540 960
//   0 Dad full 3/4   1 Dad belly side close   2 Dad face   3 Dan glasses 3/4   4 Dan glasses far side   5 Dan glasses front
//   6 Mia on Dan's back (close)   7 Dad fist hold (medium)   8 fist close   9 fist from the side   10 fist from the back / above
//   11-13 one gulp (k 0.12, 0.45, 0.8)   14-17 both dragons under mcrater / mnight / mdawn / mhome   18 flour 0   19 flour 1
//   20 Dan spicy front   21 Dan spicy 3/4   22 summit line-up (mcrater, the real crest)   23 the catch (claw open, reaching)
//   24 Dan full 3/4   25 Mia on Dan (wide)   26 Dad full under mcrater (the summit lights)   27 Dan singed brows (end)
import { build } from '../story/proto/detailed/dragonsB.js';
export default function (E, T) {
  const { v3, PI, look, cam, S, SET } = E;
  E.CAPCFG.y = 3;
  const DR = build(E, { parent: E.scene });
  const { dad, dan } = DR;
  const LOG = {}, log = (k, ...a) => { if (!LOG[k]) { LOG[k] = 1; console.warn(k, ...a); } };
  const show = (d, p, ry, t, o = {}) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(t, o); return d; };
  const SX = 420, Z = 420, P0 = v3(SX, 0, Z);
  { const { THREE } = E, g = new THREE.Group(); g.position.set(SX, 0, Z); E.scene.add(g);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x6d7c8a, roughness: 0.9 })); fl.rotation.x = -PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; g.add(fl);
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 40, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x3c4a66, roughness: 1, side: THREE.BackSide })); bd.position.y = 19.9; g.add(bd); }
  const orbit = (c, r, a, h, ly) => ({ P: [c.x + Math.sin(a) * r, h, c.z + Math.cos(a) * r], L: [c.x, ly, c.z] });
  const aim = (i, tgt, off) => { T.SUB[i][0].L = tgt.toArray(); T.SUB[i][0].P = tgt.clone().add(off).toArray(); };
  // the summit crest (as in proto_detailed.js)
  const M = SET.MAP, gy = (x, z) => SET.mtnY ? SET.mtnY(x, z) : 0;
  const POOL = M.DragonPool ? M.DragonPool.clone() : v3(0, 131, -238);
  const RIM0 = M.Rim ? M.Rim.clone() : v3(0, 138, -218); const toR = RIM0.clone().sub(POOL).setY(0).normalize(), side = v3(toR.z, 0, -toR.x);
  const onG = (x, z) => v3(x, gy(x, z), z);
  const RIM = onG(RIM0.x - toR.x * 1.3, RIM0.z - toR.z * 1.3);
  const at = (a, b) => { const p = RIM.clone().addScaledVector(toR, a).addScaledVector(side, b); return onG(p.x, p.z); };
  const hdg = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
  const RUB = []; E.scene.traverse(o => { if (o.isInstancedMesh && o.geometry && o.geometry.type === 'DodecahedronGeometry') RUB.push(o); });
  const rubble = on => RUB.forEach(o => { o.visible = on; });
  // contact checks (Mia's R6 part boxes vs skinned dragon vertices)
  const HANDB = ['hand_R', 'fing0a_R', 'fing0b_R', 'fing1a_R', 'fing1b_R', 'fing2a_R', 'fing2b_R', 'thumba_R', 'thumbb_R', 'forearm_R'];
  const SEATB = ['pelvis', 'spine', 'chest', 'neck0', 'neck1', 'wingUp_L', 'wingUp_R', 'tail0', 'thigh_L', 'thigh_R', 'upperarm_L', 'upperarm_R'];
  function clip(tag, d, names, every = 1) {
    if (!SET.partBox) return; const vs = [].concat(...Object.keys(d.meshes).map(k => DR.sampleVerts(d, k, names, every))); const rep = {};
    for (const k of ['Torso', 'Head', 'LegL', 'LegR', 'ArmL', 'ArmR']) { let B; try { B = SET.partBox('mia', k); } catch (e) { continue; } if (!B) continue;
      let n = 0, deep = 0, near = 1e9; for (const p of vs) { const q = p.clone().sub(B.c); let inside = true, m = 1e9, out = 0;
        for (let a = 0; a < 3; a++) { const x = Math.abs(q.dot(B.ax[a])); if (x > B.h[a]) { inside = false; out = Math.max(out, x - B.h[a]); } m = Math.min(m, B.h[a] - x); }
        if (inside) { n++; deep = Math.max(deep, m); } else near = Math.min(near, out); }
      rep[k] = n ? `${n} IN ${deep.toFixed(3)}` : `0 (gap ${near.toFixed(3)})`; }
    log(tag, JSON.stringify(rep), 'verts', vs.length);
  }
  const FIST = (t, o = {}) => ({ claw: { side: 'R', reach: 1, close: 1, ...(o.claw || {}) }, look: [-0.3, 0.25], neck: { lift: -0.2, yaw: -0.25 }, wings: 0.15, ...o.extra });
  const holdShot = (i, off, k = 1) => t => { show(dad, P0, 0, t, FIST(t, { claw: { close: k } })); const r = DR.holdMia(dad, 'mia', t, { close: k }); const p = dad.palm('R').p;
    aim(i, p.clone().add(v3(0, 0.4, 0)), off); clip('FIST' + i, dad, HANDB); log('ANG' + i, JSON.stringify(r.angles));
    for (const bn of HANDB) clip('FIST' + i + ' ' + bn, dad, [bn]); };
  const lineup = (i, lk) => ({ look: lk, warm: 0.0, fill: 0.2, fn: t => {
    const camP = RIM.clone().addScaledVector(toR, -17.5).addScaledVector(side, 0.6).add(v3(0, 3.4, 0)); rubble(false);
    const P = b => at(-0.5, b), face = p => hdg(p, camP), ryR6 = p => Math.atan2(-(camP.x - p.x), -(camP.z - p.z));
    const pd = P(-4.2), pn = P(3.4), a1 = P(-0.6), a2 = P(0.5), a3 = P(1.4);
    show(dad, pd, face(pd) + 0.2, t, { wings: 0.15 }); show(dan, pn, face(pn) - 0.35, t, { wings: 0.1 });
    S('dad', a1, ryR6(a1), { t, calm: true, face: 'happy' }); S('dan', a2, ryR6(a2), { t, calm: true, face: 'happy' }); S('mia', a3, ryR6(a3), { t: t + 1, calm: true, face: 'happy' });
    T.SUB[i][0].P = camP.toArray(); T.SUB[i][0].L = P(-0.6).add(v3(0, 6.6, 0)).toArray(); } });
  const pair = lk => ({ look: lk, warm: 0, fill: 0.4, P: [SX + 3, 6.5, Z + 26], L: [SX + 1.5, 5.5, Z],
    fn: t => { show(dad, P0.clone().add(v3(-2.5, 0, 0)), 0.35, t, { wings: 0.15 }); show(dan, P0.clone().add(v3(6.5, 0, 3)), -0.4, t, { wings: 0.1 }); } });
  const views = {
    0: { look: 'mnight', ...orbit(P0, 23, 0.6, 7, 7.2), fn: t => show(dad, P0, 0, t, { wings: 0.15 }) },
    1: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { wings: 0.15 }); aim(1, P0.clone().add(v3(1.2, 6.2, 0.8)), v3(7.5, 0.6, 3.2)); } },
    2: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { look: [0.0, 0.05] }); const h = dad.headPt(); aim(2, h.clone().add(v3(0, -0.3, 0.8)), v3(2.6, 0.6, 5.0)); } },
    3: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { look: [0, 0.05] }); const h = dan.headPt(); aim(3, h.clone().add(v3(0, -0.1, 0.3)), v3(1.1, 0.2, 1.6)); } },
    4: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { look: [0, 0.05] }); const h = dan.headPt(); aim(4, h.clone().add(v3(0, -0.1, 0.3)), v3(1.9, 0.15, 0.5)); } },
    5: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { look: [0, 0.05] }); const h = dan.headPt(); aim(5, h.clone().add(v3(0, -0.1, 0.3)), v3(0, 0.25, 2.0)); } },
    6: { look: 'mnight', fn: t => { show(dan, P0, -0.5, t, { wings: 0.2, look: [-0.2, 0.05] }); DR.rideMia(dan, 'mia', t); clip('SEAT6', dan, SEATB); const b = dan.back().p; aim(6, b.clone().add(v3(0, 0.5, 0)), v3(-3.2, 1.6, 0.6)); } },
    7: { look: 'mnight', fn: holdShot(7, v3(-5.5, 1.2, 11.5)) },
    8: { look: 'mnight', fn: holdShot(8, v3(-2.6, 0.5, 4.6)) },
    9: { look: 'mnight', fn: holdShot(9, v3(-5.2, 0.6, 0.4)) },
    10: { look: 'mnight', fn: holdShot(10, v3(-2.5, 4.5, 3.0)) },
    11: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { gulp: 0.12, neck: -0.2, wings: 0.2 }); aim(11, dad.headPt().lerp(dad.chestPt(), 0.4), v3(-11, 0.5, 8)); } },
    12: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { gulp: 0.45, neck: -0.2, wings: 0.2 }); aim(12, dad.headPt().lerp(dad.chestPt(), 0.4), v3(-11, 0.5, 8)); } },
    13: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { gulp: 0.8, neck: -0.2, wings: 0.2 }); aim(13, dad.headPt().lerp(dad.chestPt(), 0.4), v3(-11, 0.5, 8)); } },
    14: pair('mcrater'), 15: pair('mnight'), 16: pair('mdawn'), 17: pair('mhome'),
    18: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { look: [0.2, -0.1], flour: 0 }); const c = dad.chestPt(); aim(18, c.clone().add(v3(0, -0.8, 0)), v3(1.6, 0.5, 6.5)); } },
    19: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { look: [0.2, -0.1], flour: 1 }); const c = dad.chestPt(); aim(19, c.clone().add(v3(0, -0.8, 0)), v3(1.6, 0.5, 6.5)); } },
    20: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { spicy: 1 }); const h = dan.headPt(); aim(20, h.clone().add(v3(0, -0.25, 0.3)), v3(0, 0.1, 2.4)); } },
    21: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { spicy: 1 }); const h = dan.headPt(); aim(21, h.clone().add(v3(0, -0.3, 0.3)), v3(1.5, 0.0, 1.9)); } },
    22: lineup(22, 'mcrater'),
    23: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { claw: { side: 'R', reach: 0.8, close: 0 }, look: [-0.3, 0.25], neck: { lift: -0.2, yaw: -0.25 }, wings: 0.15 }); const p = dad.palm('R').p; aim(23, p.clone().add(v3(0, 0.6, 0)), v3(-5.0, 1.0, 9.5)); } },
    24: { look: 'mnight', ...orbit(P0, 6.8, 0.65, 2.1, 1.5), fn: t => show(dan, P0, 0, t, { wings: 0.1 }) },
    25: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { wings: 0.55, look: [0.25, 0] }); DR.rideMia(dan, 'mia', t, { wave: true }); clip('SEAT25', dan, SEATB); aim(25, P0.clone().add(v3(0, 1.7, 0.2)), v3(4.6, 1.4, 4.2)); } },
    26: { look: 'mcrater', warm: 0, ...orbit(P0, 23, 0.6, 7, 7.2), fn: t => show(dad, P0, 0, t, { wings: 0.15 }) },
    27: { look: 'mdawn', fn: t => { show(dan, P0, 0, t, { singe: 1, look: [0, 0.05] }); const h = dan.headPt(); aim(27, h.clone().add(v3(0, -0.1, 0.3)), v3(1.1, 0.3, 1.7)); } },
    28: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { spicy: 1 }); const e = v3(...dan.meta.eyes.L.c).applyMatrix4(dan.g.matrixWorld); aim(28, e.clone().add(v3(0, -0.15, 0)), v3(0.9, -0.05, 1.0)); } },
    29: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { gulp: 0.12, neck: -0.2, wings: 0.2 }); aim(29, dad.mouth(), v3(-4.0, 1.2, 4.0)); } },
    30: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { singe: 1, look: [0, 0.05] }); const h = dan.headPt(); aim(30, h.clone().add(v3(0, -0.1, 0.3)), v3(1.1, 0.3, 1.7)); } },
  };
  const DEF = [dad, dan].map(d => ({ d, k: d.U.uKnee.value, r: d.U.uRoll.value, h: d.U.uHold.value, s: d.U.uSpecK.value, a: d.U.uAgX.value, p: d.U.uPtK.value }));
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...(T.SUB[i][0].L || [0, 0, 0])); look(v.look, f); dad.g.visible = dan.g.visible = false; rubble(true); for (const o of DEF) { o.d.U.uKnee.value = o.k; o.d.U.uRoll.value = o.r; o.d.U.uHold.value = o.h; o.d.U.uSpecK.value = o.s; o.d.U.uAgX.value = o.a; o.d.U.uPtK.value = o.p; } if (v.pre) v.pre(); E.scene.traverse(o => { if (o.isPointLight && o.userData._i !== undefined) { o.intensity = o.userData._i; delete o.userData._i; } }); v.fn(t, u); E.CUR.fill = v.fill ?? 0.6; if (v.post) v.post();
      E.warm.position.copy(f).add(v3(3, 4, 6)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P || [0, 5, 10], L: v.L || [0, 0, 0], drift: 0 }];
  }
}
