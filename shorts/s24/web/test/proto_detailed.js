// s14 PROTOTYPE B "detailed" CHECK: the Blender-built dragons of web/story/proto/detailed/dragonsB.js (nothing in the story uses them)
// Run: TEST=proto_detailed STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//   0-3  Dad turnaround (front, 3/4, side, back)        4-7  Daniel turnaround
//   8    line-up on the summit with R6 Dad, Daniel, Mia (23: the same under the plain night look; 21 claw side check; 22 Daniel face front)  9 Dad face (no eyebrows)   10 Dad chest flour   11 Daniel face (glasses rings)
//   12   Dad's claw holding Mia (medium)   13 the claw close   14 Mia riding Daniel   15 Dad ROAR + wings spread
//   16   Daniel wings spread + mouth open   17 Dad gulping lava (throat glow)   18 Mia on Daniel close   19 Dad hero low 3/4
import { build } from '../story/proto/detailed/dragonsB.js';
export default function (E, T) {
  const { v3, PI, look, cam, S, SET } = E;
  E.CAPCFG.y = 3;   // captions off-frame
  const DR = build(E, { parent: E.scene }); E.PROTO_B = DR;
  const { dad, dan } = DR;
  const LOG = {}, log = (k, ...a) => { if (!LOG[k]) { LOG[k] = 1; console.warn(k, ...a); } };
  const show = (d, p, ry, t, o = {}) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(t, o); return d; };
  // a clean studio far from the town
  const SX = 420, Z = 420, P0 = v3(SX, 0, Z);
  { const { THREE } = E, g = new THREE.Group(); g.position.set(SX, 0, Z); E.scene.add(g);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x6d7c8a, roughness: 0.9 })); fl.rotation.x = -PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; g.add(fl);
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 40, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x3c4a66, roughness: 1, side: THREE.BackSide })); bd.position.y = 19.9; g.add(bd); }
  const orbit = (c, r, a, h, ly) => ({ P: [c.x + Math.sin(a) * r, h, c.z + Math.cos(a) * r], L: [c.x, ly, c.z] });
  const aim = (i, tgt, off) => { T.SUB[i][0].L = tgt.toArray(); T.SUB[i][0].P = tgt.clone().add(off).toArray(); };
  // the summit: on the crater crest by MAP.Rim, the lava pool behind
  const M = SET.MAP, gy = (x, z) => SET.mtnY ? SET.mtnY(x, z) : 0;
  const POOL = M.DragonPool ? M.DragonPool.clone() : v3(0, 131, -238);
  const RIM0 = M.Rim ? M.Rim.clone() : v3(0, 138, -218); const toR = RIM0.clone().sub(POOL).setY(0).normalize(), side = v3(toR.z, 0, -toR.x);
  const onG = (x, z) => v3(x, gy(x, z), z);
  const RIM = onG(RIM0.x - toR.x * 1.3, RIM0.z - toR.z * 1.3);
  const at = (a, b) => { const p = RIM.clone().addScaledVector(toR, a).addScaledVector(side, b); return onG(p.x, p.z); };
  const hdg = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);   // dragon heading (0 = +Z) from p toward q
  const camLine = RIM.clone().addScaledVector(toR, 16);
  // the crater's rubble (instanced dodecahedra): hidden for the line-up only (it stood between the lens and the crest)
  const RUB = []; E.scene.traverse(o => { if (o.isInstancedMesh && o.geometry && o.geometry.type === 'DodecahedronGeometry') RUB.push(o); });
  const rubble = on => RUB.forEach(o => { o.visible = on; });
  // (review) the hold: the arm further out from the chest, the palm up, the fingers curled up round Mia's back
  const HOLD = t => { const o = DR.catchOpts(1, t); o.claw = { ...o.claw, ...(E.HOLDC || { reach: 1, up: 1, close: 0.95, lift: 0.55 }) }; return o; };
  // (review) the summit look with the red-sky veil turned down for the line-up (it washed every character pale pink)
  if (!E.LOOKS.mcraterT) E.LOOKS.mcraterT = { ...E.LOOKS.mcrater, redSky: 0.45, exp: 0.95, bloomK: 0.2 };
  const views = {
    0: { look: 'mnight', ...orbit(P0, 23, 0.0, 7, 7.2), fn: t => show(dad, P0, 0, t, { wings: 0.15 }) },
    1: { look: 'mnight', ...orbit(P0, 23, 0.75, 7, 7.2), fn: t => show(dad, P0, 0, t, { wings: 0.15 }) },
    2: { look: 'mnight', ...orbit(P0, 24, PI / 2, 7, 7.2), fn: t => show(dad, P0, 0, t, { wings: 0.15 }) },
    3: { look: 'mnight', ...orbit(P0, 23, PI * 0.82, 8, 7.2), fn: t => show(dad, P0, 0, t, { wings: 0.15 }) },
    4: { look: 'mnight', ...orbit(P0, 6.5, 0.0, 2.0, 1.55), fn: t => show(dan, P0, 0, t, { wings: 0.1 }) },
    5: { look: 'mnight', ...orbit(P0, 6.5, 0.75, 2.2, 1.55), fn: t => show(dan, P0, 0, t, { wings: 0.1 }) },
    6: { look: 'mnight', ...orbit(P0, 7.0, PI / 2, 2.0, 1.45), fn: t => show(dan, P0, 0, t, { wings: 0.1 }) },
    7: { look: 'mnight', ...orbit(P0, 6.5, PI * 0.82, 2.4, 1.45), fn: t => show(dan, P0, 0, t, { wings: 0.1 }) },
    // ---- the line-up on the summit crest
    8: { look: 'mcraterT', warm: 0.0, fill: 0.2, fn: t => {
      const camP = RIM.clone().addScaledVector(toR, -(E.LUD ?? 17.5)).addScaledVector(side, 0.6).add(v3(0, E.LUH ?? 3.4, 0)); rubble(false);
      const P = b => at(-0.5, b), face = p => hdg(p, camP), ryR6 = p => Math.atan2(-(camP.x - p.x), -(camP.z - p.z));
      const pd = P(-4.2), pn = P(3.4), a1 = P(-0.6), a2 = P(0.5), a3 = P(1.4);
      show(dad, pd, face(pd) + 0.2, t, { wings: 0.15 }); show(dan, pn, face(pn) - 0.35, t, { wings: 0.1 });
      S('dad', a1, ryR6(a1), { t, calm: true, face: 'happy' }); S('dan', a2, ryR6(a2), { t, calm: true, face: 'happy' }); S('mia', a3, ryR6(a3), { t: t + 1, calm: true, face: 'happy' });
      T.SUB[8][0].P = camP.toArray(); T.SUB[8][0].L = P(-0.6).add(v3(0, E.LUL ?? 6.6, 0)).toArray();
      log('H', `dad H ${dad.H.toFixed(2)} dan H ${dan.H.toFixed(2)} ground ${[pd, a1, a2, a3, pn].map(p => p.y.toFixed(2)).join(' ')}`); } },
    // (review) the same line-up under the neutral night look: the summit's current haze (world files, not the models) washes shot 8
    23: { look: 'mnight', warm: 0.0, fill: 0.5, fn: t => {
      const camP = RIM.clone().addScaledVector(toR, -(E.LUD ?? 17.5)).addScaledVector(side, 0.6).add(v3(0, E.LUH ?? 3.4, 0)); rubble(false);
      const P = b => at(-0.5, b), face = p => hdg(p, camP), ryR6 = p => Math.atan2(-(camP.x - p.x), -(camP.z - p.z));
      const pd = P(-4.2), pn = P(3.4), a1 = P(-0.6), a2 = P(0.5), a3 = P(1.4);
      show(dad, pd, face(pd) + 0.2, t, { wings: 0.15 }); show(dan, pn, face(pn) - 0.35, t, { wings: 0.1 });
      S('dad', a1, ryR6(a1), { t, calm: true, face: 'happy' }); S('dan', a2, ryR6(a2), { t, calm: true, face: 'happy' }); S('mia', a3, ryR6(a3), { t: t + 1, calm: true, face: 'happy' });
      T.SUB[23][0].P = camP.toArray(); T.SUB[23][0].L = P(-0.6).add(v3(0, E.LUL ?? 6.6, 0)).toArray();
      log('H', `dad H ${dad.H.toFixed(2)} dan H ${dan.H.toFixed(2)} ground ${[pd, a1, a2, a3, pn].map(p => p.y.toFixed(2)).join(' ')}`); } },
    // ---- faces / flour
    9: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { look: [0.0, 0.05] }); const h = dad.headPt(); aim(9, h.clone().add(v3(0, -0.3, 0.8)), v3(2.2, 0.6, 5.2)); } },
    10: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { look: [0.2, -0.1] }); const c = dad.chestPt(); aim(10, c.clone().add(v3(0, -0.8, 0)), v3(1.6, 0.5, 6.5)); } },
    11: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { look: [0, 0.05] }); const h = dan.headPt(); aim(11, h.clone().add(v3(0, -0.1, 0.3)), v3(0.75, 0.15, 1.9)); } },
    // ---- the claw holding Mia
    12: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { ...HOLD(t), wings: 0.15 }); const r = DR.holdMia(dad, 'mia', t); const p = dad.palm('R').p;
      aim(12, p.clone().lerp(dad.headPt(), 0.4), v3(-6.5, 1.0, 10.5)); clip('CLAW12', r.ch); } },
    13: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { ...HOLD(t), wings: 0.15 }); const r = DR.holdMia(dad, 'mia', t); const p = dad.palm('R').p;
      aim(13, p.clone().lerp(dad.headPt(), 0.3), v3(-4.6, 0.6, 7.6)); clip('CLAW13', r.ch); } },
    // ---- Mia riding Daniel
    14: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { wings: 0.55, look: [0.25, 0] }); const r14 = DR.rideMia(dan, 'mia', t, { wave: true }); clip('SEAT14', r14.ch, dan, SEATB); aim(14, P0.clone().add(v3(0, 1.7, 0.2)), v3(4.6, 1.4, 4.2)); } },
    15: { look: 'mnight', ...orbit(P0, 22, 0.45, 11, 10.5), fn: t => show(dad, P0, 0, t, { roar: 1, wings: 1 }) },
    16: { look: 'mnight', ...orbit(P0, 6.5, 0.5, 2.0, 1.9), fn: t => show(dan, P0, 0, t, { wings: 1, mouth: 0.8, neck: 0.5 }) },
    17: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { gulp: 0.42, neck: -0.3, mouth: 0.2, wings: 0.2 }); aim(17, dad.headPt().lerp(dad.chestPt(), 0.45), v3(-11, 0.5, 8)); } },
    18: { look: 'mnight', fn: t => { show(dan, P0, -0.5, t, { wings: 0.2, look: [-0.2, 0.05] }); const r18 = DR.rideMia(dan, 'mia', t); clip('SEAT18', r18.ch, dan, SEATB); const b = dan.back().p; aim(18, b.clone().add(v3(0, 0.55, 0)), v3(-2.0, 0.6, 2.4)); } },
    21: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { ...HOLD(t), wings: 0.15 }); DR.holdMia(dad, 'mia', t); const p = dad.palm('R').p; aim(21, p.clone().add(v3(0, 0.5, 0)), v3(-6.0, 1.2, 1.2)); } },
    22: { look: 'mnight', fn: t => { show(dan, P0, 0, t, { look: [0, 0.05] }); const h = dan.headPt(); aim(22, h.clone().add(v3(0, -0.1, 0.3)), v3(0, 0.1, 2.3)); } },
    20: { look: 'mnight', fn: t => { show(dad, P0, 0, t, { gulp: 0.25, mouth: 0.3 }); aim(20, dad.headPt().lerp(dad.chestPt(), 0.45), v3(-11, 0.5, 8)); } },
    19: { look: 'mnight', ...orbit(P0, 22, -0.6, 2.2, 8.5), fn: t => show(dad, P0, 0, t, { wings: 0.55, look: [0.15, 0.1] }) },
  };
  // contact check: Mia's R6 part boxes vs the claw's skinned finger / palm vertices
  const SEATB = ['pelvis', 'spine', 'chest', 'neck0', 'wingUp_L', 'wingUp_R', 'tail0'];
  function clip(tag, ch, d = dad, nm = null) {
    if (!SET.partBox) return; const names = nm || ['hand_R', 'fing0a_R', 'fing0b_R', 'fing1a_R', 'fing1b_R', 'fing2a_R', 'fing2b_R', 'thumba_R', 'thumbb_R'];
    const vs = [].concat(...Object.keys(d.meshes).map(k => DR.sampleVerts(d, k, names, 2))); const rep = {};
    for (const k of ['Torso', 'Head', 'LegL', 'LegR', 'ArmL', 'ArmR']) { let B; try { B = SET.partBox('mia', k); } catch (e) { continue; } if (!B) continue;
      let n = 0, deep = 0; for (const p of vs) { const d = p.clone().sub(B.c); let inside = true, m = 1e9;
        for (let a = 0; a < 3; a++) { const x = Math.abs(d.dot(B.ax[a])); if (x > B.h[a]) { inside = false; break; } m = Math.min(m, B.h[a] - x); }
        if (inside) { n++; deep = Math.max(deep, m); } }
      rep[k] = n ? `${n} verts, ${deep.toFixed(3)} deep` : 0; }
    log(tag, JSON.stringify(rep), 'verts', vs.length);
  }
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...(T.SUB[i][0].L || [0, 0, 0])); look(v.look, f); dad.g.visible = dan.g.visible = false; rubble(true); v.fn(t, u); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(f).add(v3(3, 4, 6)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P || [0, 5, 10], L: v.L || [0, 0, 0], drift: 0 }];
  }
}
