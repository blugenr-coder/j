// s14 MODEL REVIEW 2 (dragons / transformation / cast): the dragons14.js r2 pair placed IN THE WORLD at the STAGING.md positions
// and lenses (not the studio). Shot index = the STAGING line it checks (t = the line's mid time, FRAC 0.5).
// Run: TEST=review14d STILLS=<dir> SHOTS=1,17,... FRAC=0.5 node src/render.js stills 540 960
//   1 silhouette on the rim (from the street)   3 Dad's head close (brows / flour) under crater light   17 Daniel's shoulder ->
//   Dad gulping in the crater   18 low from the rim: Dad's head + the bulge   19 the catch (claw + Mia + chest, mid-wide)
//   20 "Got you, peanut" two-shot   21 the brows insert   22 the flour insert   26 Dad gulping in the street river
//   27 Daniel sneezes FIRE (street, lava glow)   28 the transformation mid (wings)   29 the reveal (blue dragon, medium full)
//   30 Dad roars at Daniel (both, low)   31 Daniel's dive   32 spicy head   33 Daniel gulping (side)   34 the two in the street
//   35 Dad on the rim, wings spread   36 the flight home at dawn (side)   37 Mia on Daniel's back (3/4)   39 two silhouettes
//   40 the bread on the hot rocks with the dragons behind   12 the human sneeze (smoke)   15 the flashlight
import { makeDragons } from '../story/dragons14.js';
import { home } from '../story/sets.js';
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const DR = SET.dragons;   // (the integrated pair, sets.js)
  E.DRR = DR;
  const { dad, dan } = DR, M = SET.MAP;
  const show = (d, p, ry, o) => { d.g.visible = true; d.g.position.copy(p); d.g.rotation.set(0, ry, 0); d.pose(o); return d; };
  const head = (fr, to) => Math.atan2(to.x - fr.x, to.z - fr.z);        // dragon heading (+Z forward) from fr to to
  const pool = () => M.DragonPool.clone().add(v3(0, -1.5, 0));
  const LOG = {}, log = (k, ...a) => { if (!LOG[k]) { LOG[k] = 1; console.warn(k, ...a); } };
  const V = {};
  // ---------------------------------------------------------------- the rim / crater
  V[1] = { look: 'mnight', fn: t => { const p = SET.onRim(0, 20); show(dad, p, 0, { t, roar: 0.7, wing: 0.9, sil: 1 });
    return { P: v3(4, 6, -40), L: p.clone().add(v3(0, 8, 0)) }; } };
  const crater = (t, o = {}) => { const p = pool(); const ry = head(p, M.Rim) + (o.dry || 0);
    show(dad, p, ry, { t, dip: 0.35, gulps: { rate: 0.8 }, wing: 0.25, smoke: 0.3, ...o.pose });
    S('dan', M.Rim.clone(), Math.atan2(M.Rim.x - p.x, M.Rim.z - p.z), { t, face: 'shock', calm: true, crouch: 0.6 }); return p; };
  V[17] = { look: 'mcrater', fn: t => { const p = crater(t); const r = M.Rim.clone(), back = r.clone().sub(p).setY(0).normalize();
    return { P: r.clone().addScaledVector(back, 3.2).add(v3(1.2, 3.0, 0)), L: p.clone().add(v3(0, 6, 0)) }; } };
  V[18] = { look: 'mcrater', fn: t => { const p = crater(t, { pose: { dip: 0.15, gulp: 0.55, gulps: undefined } }); const hp = dad.headPt();
    const r = M.Rim.clone(), toR = r.clone().sub(p).setY(0).normalize();
    return { P: p.clone().addScaledVector(toR, 15).add(v3(0, 4.5, 0)), L: hp.clone().add(v3(0, -2.5, 0)) }; } };
  // the catch: Dad turned toward the Edge, the claw up with Mia
  const catchAt = (t, k, o = {}) => { const p = pool(), ry = head(p, M.Edge || SET.onRim(-0.5, 16));
    show(dad, p, ry, { t, ...DR.catchOpts(k, t), ...(o.pose || {}) }); const r = DR.holdMia(dad, 'mia', t, { face: o.face || 'scared' }); log('CLASH' + (o.tag || ''), JSON.stringify(r.clash)); return { p, ry }; };
  V[19] = { look: 'mcrater', fn: t => { const { p, ry } = catchAt(t, 1, { tag: 19 }); const pm = dad.palm('R').p, c = dad.chestPt();
    const f = v3(Math.sin(ry), 0, Math.cos(ry)), rt = v3(Math.cos(ry), 0, -Math.sin(ry));
    return { P: pm.clone().addScaledVector(f, 9).addScaledVector(rt, -4).add(v3(0, 1.5, 0)), L: pm.clone().lerp(c, 0.4) }; } };
  V[20] = { look: 'mcrater', fn: t => { const { ry } = catchAt(t, 1, { face: 'happy', pose: { jaw: 0.15, look: [-0.25, 0.35] }, tag: 20 }); const pm = dad.palm('R').p, hp = dad.headPt();
    const f = v3(Math.sin(ry), 0, Math.cos(ry)), rt = v3(Math.cos(ry), 0, -Math.sin(ry));
    return { P: pm.clone().addScaledVector(f, 7).addScaledVector(rt, -3).add(v3(0, -0.6, 0)), L: pm.clone().lerp(hp, 0.5) }; } };
  V[21] = { look: 'mcrater', fn: t => { const { ry } = catchAt(t, 1, { tag: 21 }); const hp = dad.headPt();
    const f = v3(Math.sin(ry), 0, Math.cos(ry)); return { P: hp.clone().addScaledVector(f, 5.5).add(v3(0, 1.2, 0)), L: hp.clone().add(v3(0, 0.5, 0)) }; } };
  V[22] = { look: 'mcrater', fn: t => { const { ry } = catchAt(t, 1, { tag: 22 }); const c = dad.chestPt();
    const f = v3(Math.sin(ry), 0, Math.cos(ry)), rt = v3(Math.cos(ry), 0, -Math.sin(ry)); return { P: c.clone().addScaledVector(f, 5.5).addScaledVector(rt, 2.5).add(v3(0, 0.6, 0)), L: c }; } };
  // 23 / 24: Mia in the claw close (23 from her front, 24 from the dragon's front-right, the staging 19/20 side)
  V[23] = { look: 'mcrater', fn: t => { catchAt(t, 1, { face: 'happy', tag: 23 }); const c = CH.mia.g, mp = c.position.clone().add(v3(0, 0.8, 0));
    const f = v3(0, 0, -1).applyQuaternion(c.quaternion).setY(0).normalize(); log('MIAFWD', f.toArray().map(x => x.toFixed(2)).join(' '));
    return { P: mp.clone().addScaledVector(f, 4.2).add(v3(0, 1.0, 0)), L: mp }; } };
  V[24] = { look: 'mcrater', fn: t => { const { ry } = catchAt(t, 1, { face: 'happy', tag: 24 }); const mp = CH.mia.g.position.clone().add(v3(0, 0.8, 0));
    const f = v3(Math.sin(ry), 0, Math.cos(ry)), rt = v3(Math.cos(ry), 0, -Math.sin(ry));
    return { P: mp.clone().addScaledVector(f, 5).addScaledVector(rt, -2.5).add(v3(0, 0.8, 0)), L: mp }; } };
  // 25: "Got you, peanut" with the claw lifted to the face (clawR.lift 1)
  V[25] = { look: 'mcrater', fn: t => { const p = pool(), ry = head(p, M.Edge || SET.onRim(-0.5, 16)); const co = DR.catchOpts(1, t);
    show(dad, p, ry, { t, ...co, clawR: { ...co.clawR, lift: 1 }, look: [-0.3, 0.45], jaw: 0.15 }); const r = DR.holdMia(dad, 'mia', t, { face: 'happy' }); log('CLASH25', JSON.stringify(r.clash));
    const pm = dad.palm('R').p, hp = dad.headPt(), f = v3(Math.sin(ry), 0, Math.cos(ry)), rt = v3(Math.cos(ry), 0, -Math.sin(ry));
    return { P: pm.clone().lerp(hp, 0.5).addScaledVector(f, 6.5).addScaledVector(rt, -2.5).add(v3(0, -1.0, 0)), L: pm.clone().lerp(hp, 0.5) }; } };
  // ---------------------------------------------------------------- the street (the river)
  const DADST = v3(0, 0, 4), DANST = v3(3.2, 0, 13);
  const street = (t, front = 0.8) => { SET.lavaRiver.set(front); if (SET.lavaT) SET.lavaT(t); };
  V[26] = { look: 'mnight', fn: t => { street(t); show(dad, DADST, PI, { t, dip: 0.8, gulps: { rate: 1.4 }, wing: 0.6, glow: 0.5 });
    return { P: v3(11, 2.2, 6), L: v3(0, 5, 1) }; } };
  V[27] = { look: 'mnight', fn: t => { street(t); show(dad, DADST, PI, { t, dip: 0.8, gulps: { rate: 1.4 }, wing: 0.6, glow: 0.5 });
    S('dan', DANST, 0.2, { t, calm: true, face: 'fright' }); DR.sneeze(0.55, { id: 'dan', fire: true });
    return { P: DANST.clone().add(v3(-1.0, 1.6, -3.6)), L: DANST.clone().add(v3(0, 1.4, 0)) }; } };
  V[28] = { look: 'mnight', fn: t => { street(t); DR.transform(0.6, { p: DANST, ry: 0.2, t });
    return { P: DANST.clone().add(v3(2.6, 0.7, -3.2)), L: DANST.clone().add(v3(0, 1.6, 0)) }; } };
  V[29] = { look: 'mnight', fn: t => { street(t); DR.transform(1.0, { p: DANST, ry: 0.2, t, pose: { look: [0, 0.2] } });
    return { P: DANST.clone().add(v3(1.5, 2.6, -8.5)), L: DANST.clone().add(v3(0, 2.7, 0)) }; } };
  V[41] = { look: 'mnight', fn: t => { street(t); DR.transform(0.86, { p: DANST, ry: 0.2, t });   // the flash frame (reads as the swap?)
    return { P: DANST.clone().add(v3(1.5, 2.6, -8.5)), L: DANST.clone().add(v3(0, 2.7, 0)) }; } };
  V[30] = { look: 'mnight', fn: t => { street(t, 0.82); show(dad, DADST, head(DADST, DANST) - 0.3, { t, roar: 1, wing: 0.8 }); show(dan, DANST, head(DANST, DADST), { t, wing: 0.5, brows: 1 });
    return { P: v3(9, 1.2, 15), L: v3(1.0, 6.5, 6) }; } };
  V[31] = { look: 'mnight', fn: t => { street(t); show(dad, DADST, PI, { t, dip: 0.8, gulps: { rate: 1.4 }, wing: 0.6 }); const p = v3(-3, 7, 0);
    show(dan, p, PI + 0.2, { t, fly: 1, dive: 1, wing: 1, flap: t * 5.5 }); return { P: p.clone().add(v3(6, 3.5, 7)), L: p.clone().add(v3(0, 1.5, 0)) }; } };
  V[33] = { look: 'mnight', fn: t => { street(t); const p = v3(-2.6, 0, 6.5); show(dan, p, PI, { t, dip: 0.7, gulp: (t * 1.1) % 1, wing: 0.4, brows: 0 });
    return { P: p.clone().add(v3(7.5, 1.6, 0.6)), L: p.clone().add(v3(0, 1.8, -1)) }; } };
  V[32] = { look: 'mnight', fn: t => { street(t); const p = v3(-2.6, 0, 6.5); show(dan, p, 0.3, { t, spicy: 0.9, smoke: 0.6, glow: 0.6, brows: 0 }); const hp = dan.headPt();
    return { P: hp.clone().add(v3(1.3, 0.2, 3.4)), L: hp.clone().add(v3(0, -0.3, 0)) }; } };
  V[34] = { look: 'mnight', fn: t => { SET.lavaRiver.set(1.0); if (SET.lavaCool) SET.lavaCool(1, t); show(dad, v3(-2.5, 0, 14), 0.25, { t, wing: 0.2, glow: 0.3 }); show(dan, v3(2.8, 0, 17), -0.2, { t, wing: 0.2, brows: 0 });
    return { P: v3(6.5, 5, 24), L: v3(0, 4.5, 13) }; } };
  V[38] = { look: 'mnight', fn: t => { street(t); DR.transform(0.62, { p: DANST, ry: 0.2, t });   // the wings sprouting, from behind
    return { P: DANST.clone().add(v3(1.2, 1.5, 3.8)), L: DANST.clone().add(v3(0, 1.5, 0)) }; } };
  V[42] = { look: 'mnight', fn: t => { street(t); DR.transform(0.1, { p: DANST, ry: 0.2, t });    // the transformation's fire sneeze, 3/4 front
    return { P: DANST.clone().add(v3(-2.2, 1.6, -3.4)), L: DANST.clone().add(v3(0, 1.4, 0)) }; } };
  V[16] = { look: 'mnight', fn: t => { street(t); const p = v3(-2.6, 0, 6.5); show(dan, p, PI, { t, dip: 1, wing: 0.4, brows: 0 });   // Daniel's dip, side
    return { P: p.clone().add(v3(6.5, 1.8, -0.5)), L: p.clone().add(v3(0, 1.8, 0.5)) }; } };
  // ---------------------------------------------------------------- the rim at night / the flight at dawn
  V[35] = { look: 'mnight', fn: t => { const p = SET.onRim(0.1, 20); show(dad, p, 0, { t, wing: 1, roar: 0.1, sil: 0.6 }); return { P: v3(3, 2, 10), L: p.clone().add(v3(0, 4, 0)) }; } };
  V[39] = { look: 'mnight', fn: t => { const a = SET.onRim(-0.08, 20), b = SET.onRim(0.12, 20); show(dad, a, 0.1, { t, wing: 0.5, sil: 1 }); show(dan, b, 0, { t, wing: 0.5, sil: 1 });
    return { P: v3(2, 3, -30), L: a.clone().lerp(b, 0.5).add(v3(0, 5, 0)) }; } };
  V[36] = { look: 'mdawn', fn: t => { const p = v3(0, 42, -3); show(dan, p, PI / 2, { t, fly: 1, wing: 1, flap: t * 5.5, brows: 0 }); DR.rideMia(dan, 'mia', t, { wave: true });
    show(dad, v3(-14, 46, -12), PI / 2, { t, fly: 1, wing: 1, flap: t * 4 + 1 }); return { P: v3(2, 45, 14), L: v3(-4, 44, -5) }; } };
  V[37] = { look: 'mdawn', fn: t => { const p = v3(0, 42, -3); show(dan, p, PI / 2, { t, fly: 1, wing: 1, flap: t * 5.5, brows: 0 }); DR.rideMia(dan, 'mia', t, { wave: true });
    const b = dan.back().p; return { P: b.clone().add(v3(-3.4, 1.8, 4.2)), L: b.clone().add(v3(0, 0.6, 0)) }; } };
  V[40] = { look: 'mpath', fn: t => { const a = SET.path.at(0.9), b = SET.path.at(0.93); show(dad, b.clone().add(v3(-6, 0, -3)).setY(E.gy(b.x - 6, b.z - 3)), 0.6, { t, wing: 0.2 });
    show(dan, b.clone().add(v3(1.5, 0, -2)).setY(E.gy(b.x + 1.5, b.z - 2)), 0.2, { t, wing: 0.2, brows: 0, clawR: { reach: 0.6, up: 1, close: 0.2 } });
    return { P: a.clone().add(v3(1.5, 1.5, 6)), L: b.clone().add(v3(-1, 3, -2)) }; } };
  // ---------------------------------------------------------------- the humans (12 the sneeze smoke, 15 the flashlight)
  V[12] = { look: 'mhome', fn: t => { const p = v3(0, 0, 10); S('dan', p, PI, { t, calm: true, face: 'shock' }); DR.sneeze(0.6, { id: 'dan' });
    return { P: p.clone().add(v3(0.6, 1.8, 2.4)), L: p.clone().add(v3(0, 1.7, 0)) }; } };
  V[3] = { look: 'mcrater', fn: t => { const { ry } = catchAt(t, 0); const hp = dad.headPt(); const f = v3(Math.sin(ry), 0, Math.cos(ry));
    return { P: hp.clone().addScaledVector(f, 13).add(v3(0, -3, 0)), L: hp.clone().add(v3(0, -4, 0)) }; } };
  // the R6 line-up beside both dragons in the street (scale in the world, lantern light)
  V[0] = { look: 'mnight', fn: t => { show(dad, v3(-3.4, 0, 6), 0.35, { t, wing: 0.15 }); show(dan, v3(4.4, 0, 7), -0.35, { t, wing: 0.1, brows: 1 });
    S('dad', v3(0.2, 0, 9), PI - 0.1, { t, calm: true }); S('dan', v3(2.0, 0, 9.6), PI - 0.2, { t, face: 'happy', calm: true }); S('mia', v3(1.1, 0, 10.2), PI, { t: t + 1, face: 'happy', calm: true });
    return { P: v3(1.2, 3.4, 24), L: v3(0.6, 3.8, 7) }; } };
  for (const [i, v] of Object.entries(V)) {
    T.SUB[i] = [{ tag: 'd', P: [0, 0, 0], L: [0, 0, 1], drift: 0 }];
    T.SHOTS[i] = (u, t) => { look(v.look, v3(0, 5, 0)); const r = v.fn(t); look(v.look, r.L); v.fn(t);
      T.SUB[i][0].P = r.P.toArray(); T.SUB[i][0].L = r.L.toArray(); E.CUR.fill = v.fill ?? 0.6; E.warm.position.copy(r.L).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = v.warm ?? 2.5; cam(); };
  }
}
