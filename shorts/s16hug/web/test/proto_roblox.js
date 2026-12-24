// s14 PROTOTYPE direction A "Roblox-built" dragons (web/story/proto/roblox/dragons_rbx.js): the model sheet lenses.
// Run: TEST=proto_roblox STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//   0-3 Dad turnaround (front, 3/4, side, back)   4-7 Daniel turnaround   8 line-up (studio)   9 line-up (summit rim, mcrater)
//   10 Dad face (no eyebrows)   11 Dad chest (flour)   12 Daniel face (glasses rings)   13 claw holding Mia   14 claw close
//   15 Mia riding Daniel (flight, mdawn)   16 riding, side   17 Dad roar + wings spread   18 Daniel roar + wings   19 the gulp
//   20 Dad roar on the summit (mcrater)   21 Daniel face 3/4 (brows off: 'there go your eyebrows')
import { makeDragons } from '../story/proto/roblox/dragons_rbx.js';
import { home } from '../story/sets.js';
export default function (E, T) {
  const { v3, PI, look, cam, S, SET } = E;
  const DR = makeDragons(E, { parent: E.scene, home });
  if (E.SFXCAPS && !false) E.SFXCAPS.push({ s: -1, e: 1e9, txt: ' ' });   // no word captions on the model sheet
  const { dad, dan } = DR;
  // the old dragons (dragons14.js) live in the world: keep them hidden in these lenses
  const hideOld = () => { if (SET.dragons) for (const k of ['dad', 'dan']) if (SET.dragons[k]) SET.dragons[k].g.visible = false; if (SET.dragons && SET.dragons.fx) SET.dragons.fx.visible = false; };
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const LOG = {}, log = (k, ...a) => { if (!LOG[k]) { LOG[k] = 1; console.warn(k, ...a); } };
  const SX = 420, Z = 420, P0 = v3(SX, 0, Z);
  { const { THREE } = E, g = new THREE.Group(); g.position.set(SX, 0, Z); E.scene.add(g);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x6d7c8a, roughness: 0.9 })); fl.rotation.x = -PI / 2; fl.position.y = 0.002; fl.receiveShadow = true; g.add(fl);
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 40, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x3c4a66, roughness: 1, side: THREE.BackSide })); bd.position.y = 19.9; g.add(bd); }
  const aim = (i, tgt, off) => { T.SUB[i][0].L = tgt.toArray(); T.SUB[i][0].P = tgt.clone().add(off).toArray(); };
  const orbit = (c, r, a, h, ly) => ({ P: [c.x + Math.sin(a) * r, h, c.z + Math.cos(a) * r], L: [c.x, ly, c.z] });
  // the summit: the rim where the path tops out, facing the pool
  const M = SET.MAP || {}, RIM = M.Rim ? M.Rim.clone() : v3(0, 0, 0), POOL = M.DragonPool ? M.DragonPool.clone() : v3(0, 0, -10);
  const toPool = POOL.clone().sub(RIM).setY(0).normalize(), side = v3(toPool.z, 0, -toPool.x);
  const gnd = p => { p.y = SET.mtnY ? SET.mtnY(p.x, p.z) : p.y; return p; };
  const ryD = dir => Math.atan2(dir.x, dir.z), ryC = dir => Math.atan2(-dir.x, -dir.z);   // dragon heading / R6 heading toward dir
  const lineup = (c, fwd, t, o = {}) => { const sd = v3(fwd.z, 0, -fwd.x), at = o.at || (k => gnd(c.clone().addScaledVector(sd, k)));
    show(dad, at(-5.2).addScaledVector(fwd, -1.5), ryD(fwd) + 0.25, { t, wing: 0.15, look: [-0.25, -0.2] });
    S('dad', at(-0.6), ryC(fwd) + 0.1, { t, calm: true });
    S('dan', at(1.2), ryC(fwd) - 0.1, { t, face: 'happy', calm: true });
    S('mia', at(2.6), ryC(fwd), { t: t + 1, face: 'happy', calm: true });
    show(dan, at(4.6).addScaledVector(fwd, -0.4), ryD(fwd) - 0.35, { t, wing: 0.2, look: [0.2, -0.1] }); };
  const views = {
    0: { ...orbit(P0, 16, 0.0, 7.5, 7.6), fn: t => { show(dad, P0, 0, { t, wing: 0.12 }); log('H', `dad S ${dad.S.toFixed(3)} parts ${dad.parts.length} | dan S ${dan.S.toFixed(3)} parts ${dan.parts.length}`); } },
    1: { ...orbit(P0, 16, 0.75, 7.5, 7.6), fn: t => show(dad, P0, 0, { t, wing: 0.12 }) },
    2: { ...orbit(P0, 16.5, PI / 2, 7.5, 7.6), fn: t => show(dad, P0, 0, { t, wing: 0.12 }) },
    3: { ...orbit(P0, 16, PI * 0.85, 8.5, 7.6), fn: t => show(dad, P0, 0, { t, wing: 0.12 }) },
    4: { ...orbit(P0, 4.2, 0.0, 1.9, 1.75), fn: t => show(dan, P0, 0, { t, wing: 0.12 }) },
    5: { ...orbit(P0, 4.2, 0.75, 1.9, 1.75), fn: t => show(dan, P0, 0, { t, wing: 0.12 }) },
    6: { ...orbit(P0, 4.4, PI / 2, 1.9, 1.75), fn: t => show(dan, P0, 0, { t, wing: 0.12 }) },
    7: { ...orbit(P0, 4.2, PI * 0.85, 2.3, 1.75), fn: t => show(dan, P0, 0, { t, wing: 0.12 }) },
    8: { P: [SX - 0.8, 6.0, Z + 21], L: [SX - 0.8, 6.2, Z], fn: t => lineup(P0.clone(), v3(0, 0, 1), t) },
    9: { look: 'mcrater', fn: t => { const sd = side.clone(), crest = RIM.clone().addScaledVector(toPool, 1.3), at = k => gnd(crest.clone().addScaledVector(sd, k));
      // the story staging (act2 line 17's lens): the R6 family + the blue dragon on the crest, Dad the red dragon in the lava pool
      const dp = POOL.clone().addScaledVector(toPool, -4.5); dp.y = POOL.y - 1.5;
      show(dad, dp, ryD(toPool.clone().negate()) - 0.15, { t, wing: 0.3, look: [0.15, -0.35] });
      const fc = toPool.clone();
      S('dad', at(-1.0), ryC(fc), { t, calm: true }); S('dan', at(0.4), ryC(fc), { t, face: 'happy', calm: true });
      S('mia', at(1.4), ryC(fc), { t: t + 1, face: 'happy', calm: true });
      show(dan, at(3.0), ryD(fc) - 0.3, { t, wing: 0.2 });
      T.SUB[9][0].L = dp.clone().lerp(crest, 0.35).add(v3(0, 4.2, 0)).toArray();
      T.SUB[9][0].P = crest.clone().addScaledVector(toPool, -9.0).addScaledVector(sd, 2.0).add(v3(0, 9.0, 0)).toArray(); } },
    10: { fn: t => { show(dad, P0, 0, { t, look: [0.18, -0.05], wing: 0.12 }); aim(10, dad.headPt().add(v3(0, 0.1, 0)), v3(1.5, 1.4, 5.4)); } },
    11: { fn: t => { show(dad, P0, 0, { t, look: [0.1, 0], wing: 0.12 }); aim(11, dad.chestPt().add(v3(0, -0.6, 0)), v3(2.2, 0.8, 6.8)); } },
    12: { fn: t => { show(dan, P0, 0, { t, look: [0.15, -0.05], wing: 0.12, brows: 1 }); aim(12, dan.headPt().add(v3(0, -0.15, 0)), v3(0.5, 0.15, 1.9)); } },
    13: { ...orbit(P0, 15, -0.75, 7.5, 7.5), fn: t => { show(dad, P0, 0, { t, ...DR.catchOpts(1, t) }); const r = DR.holdMia(dad, 'mia', t); log('CLAW13', JSON.stringify(r.clash)); } },
    14: { fn: t => { show(dad, P0, 0, { t, ...DR.catchOpts(1, t), jaw: 0.15 }); const r = DR.holdMia(dad, 'mia', t); log('CLAW14', JSON.stringify(r.clash));
      const p = dad.palm('R').p; aim(14, p.clone().add(v3(0.6, 1.6, 0)), v3(-6.0, 1.2, 3.2)); } },
    15: { look: 'mdawn', P: [3.4, 45.2, 0.6], L: [0.4, 42.0, -3], fn: t => { show(dan, v3(0, 41, -3), PI / 2, { t, fly: 1, wing: 1, flap: 1.2 }); const r = DR.rideMia(dan, 'mia', t, { wave: true });
      log('RIDE', dan.back().p.toArray().map(x => x.toFixed(2)).join(' '), JSON.stringify(SET.clashWorld ? SET.clashWorld('mia', dan.parts.filter(m => m.name !== 'membrane' && m.name !== 'lump' && m.visible).slice(0, 40), { tol: 0.03 }) : -1)); } },
    16: { look: 'mdawn', P: [-0.6, 42.9, 1.8], L: [0.2, 42.0, -3], fn: t => { show(dan, v3(0, 41, -3), PI / 2, { t, fly: 1, wing: 1, flap: 0.3 }); DR.rideMia(dan, 'mia', t); } },
    17: { ...orbit(P0, 18, 0.25, 9.0, 8.8), fn: t => show(dad, P0, 0, { t, roar: 1, wing: 1 }) },
    18: { ...orbit(P0, 5.2, 0.3, 1.6, 2.0), fn: t => show(dan, P0, 0, { t, roar: 1, wing: 1 }) },
    19: { ...orbit(P0, 14, 0.9, 9, 10.5), fn: t => show(dad, P0, 0, { t, gulp: 0.42, glow: 0.35, wing: 0.2, look: [0.1, 0.15] }) },
    20: { look: 'mcrater', fn: t => { const p = POOL.clone().add(v3(0, -1.5, 0)); show(dad, p, ryD(toPool.clone().negate()), { t, roar: 1, wing: 1, glow: 0.6 });
      const f = p.clone().add(v3(0, 9, 0)); T.SUB[20][0].L = f.toArray(); T.SUB[20][0].P = gnd(RIM.clone()).add(v3(0, 3.2, 0)).toArray(); } },
    // clips (360x640): 22 the gulp in the crater pool (dip + repeated swallows), 23 the roar build-up + wings opening
    22: { look: 'mcrater', fn: (t, u) => { const p = POOL.clone().add(v3(0, -1.5, 0)); show(dad, p, ryD(toPool.clone().negate()) + 0.5, { t, dip: 0.55 * (1 - Math.min(1, u * 1.2)) + 0.2, gulps: { rate: 0.7 }, glow: 0.25, wing: 0.3 });
      const f = p.clone().add(v3(0, 9, 0)); T.SUB[22][0].L = f.toArray(); T.SUB[22][0].P = gnd(RIM.clone()).add(v3(0, 4.2, 0)).toArray(); } },
    23: { ...orbit(P0, 18, 0.25, 9.0, 8.8), fn: (t, u) => { const k = Math.min(1, Math.max(0, (u - 0.15) / 0.45)); show(dad, P0, 0, { t, roar: k * k * (3 - 2 * k), wing: 0.12 + 0.88 * k, flap: k > 0.9 ? t * 4 : undefined, flapAmp: 0.25 }); } },
    21: { fn: t => { show(dan, P0, 0, { t, look: [-0.3, 0], wing: 0.12, brows: 0, jaw: 0.35 }); aim(21, dan.headPt().add(v3(0, -0.2, 0)), v3(-1.5, 0.2, 1.6)); } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...(T.SUB[i][0].L || [0, 0, 0])); hideOld(); v.fn(t, u); look(v.look || 'mday', v3(...T.SUB[i][0].L)); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(v3(...T.SUB[i][0].L)).add(v3(3, 4, 6)); E.warm.intensity = v.warm ?? 2.5; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P || [0, 5, 10], L: v.L || [0, 0, 0], drift: 0 }];
  }
}
