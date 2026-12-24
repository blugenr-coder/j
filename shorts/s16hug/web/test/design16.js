// s16 DESIGN PROOF r2 (docs/STAGING.md "Design proof"): fixed lenses on the new square, the ice, the frost and the fireworks.
// Run: TEST=design16 STILLS=<dir> SHOTS=0,1,2,... FRAC=0.5 node src/render.js stills 540 960
//  (a) 0  the hook lens: the clock tower at 11:59 over the square, the crowd pairing into hugs, a lone man freezing (frost 0.65)
//      1  the crowd close: families hugging under the string lights, a stall behind
//      7  the layout from above (the plan for STAGING.md)
//  (b) 2  ice Leo (arm out at the sky, the small pink blob in his other fist) next to a normal Daniel (glasses) + Mia (pink mittens)
//      3  the man-on-phone statue and the lady mid-sneeze next to a normal R6 passer-by     10 Leo's fist close (the pink blob)
//  (c) 4  frost 0 / 0.5 / 1 on three R6 side by side      5  Daniel hugging ice Leo at frost 0.55 (pale face, frost on the legs)
//  (d) 6  a firework burst over the tower, the crowd looking up        11 the reverse: the crowd's faces lit by a burst
//      8  the clock face close (readability, 11:59) + the bell          9 the hand props sheet (mitten, phone, toilet paper)
//      12 hug clash check (adult + adult, adult + kid), logged
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = () => SET.MAP;
  // R6: rotY 0 FACES -Z. fw = the facing direction, sd = the right-hand side
  const fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), sd = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) + PI;
  const rel = (b, ry, s, f, y = 0) => b.clone().addScaledVector(sd(ry), s).addScaledVector(fw(ry), f).setY(b.y + y);
  const LRY = 0.535;   // Leo faces NNW: toward where Dad stood last year (MAP.DadLY) and the fireworks over the tower
  const mit = {};
  const mittens = (id) => { for (const arm of ['ArmL', 'ArmR']) { const key = id + arm;
      if (!mit[key]) mit[key] = E.G.t16_mitten.scene.clone(true);
      SET.statueHold(id, mit[key], arm, { at: [0, 0.72, 0], rot: [0, 0, 0], sv: [6.2, 2.7, 10.8] }); mit[key].visible = true; } };
  const pinkBlob = () => { if (!mit.leo) mit.leo = E.G.t16_mitten.scene.clone(true);
    SET.statueHold('leo', mit.leo, 'ArmL', { at: [0.05, 0.36, 0.05], rot: [0.25, 0.6, 0.2], sv: [3.4, 1.75, 5.2] }); mit.leo.visible = true; };
  const LEO = () => { S('leo', M().Leo, LRY, { t: 3, face: 'happy', calm: true, nostance: true });
    SET.aim('leo', 'ArmR', 2.02, 0, 0.1); SET.aim('leo', 'ArmL', 0.22, 0, -0.04); pinkBlob(); SET.ice('leo', 1, { snow: 0.7 }); };
  const STATUES = () => {
    S('s_phone', M().Phone, 0.5, { t: 3, face: 'talk', calm: true, nostance: true }); SET.aim('s_phone', 'ArmR', 2.75, 0, -0.55);
    if (!mit.phone) mit.phone = SET.iceProp(E.G.t16_phone.scene.clone(true));
    SET.statueHold('s_phone', mit.phone, 'ArmR', { at: [-0.1, 0.25, -0.2], rot: [0, 0, 0.3], s: 1.4 }); mit.phone.visible = true;
    SET.ice('s_phone', 1, { snow: 0.6 });
    S('s_sneeze', M().Sneeze, 0.3, { t: 3, face: 'sneeze', calm: true, nostance: true, headX: -0.35 }); SET.aim('s_sneeze', 'ArmR', 2.2, 0, -0.35); SET.aim('s_sneeze', 'ArmL', 2.2, 0, 0.35);
    SET.ice('s_sneeze', 1, { snow: 0.6 }); };
  const clr = [[M().Leo.x, M().Leo.z, 1.6], [M().Phone.x, M().Phone.z, 1.3], [M().Sneeze.x, M().Sneeze.z, 1.3], [M().Family.x, M().Family.z, 2.4]];
  const views = {
    0: { look: 'hnight', P: [3.6, 2.1, 17.5], L: [0, 10, -24], fn: (t, P, L) => {
      SET.clock(11, 59); LEO(); STATUES();
      S('s_lone', v3(5.2, 0, 11.2), PI - 0.45, { t: 2, face: 'shock', calm: true, scared: 0.6 }); SET.frost('s_lone', 0.65);
      SET.crowd16(t, { cam: P, look: L, mode: 'pair', k: 0.85, clear: [...clr, [5.2, 11.2, 1.4]] }); } },
    1: { look: 'hnight', P: [-5.5, 1.85, 13.5], L: [-11.5, 1.6, 4.5], fn: (t, P, L) => { SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr }); } },
    2: { look: 'hnight', fn: (t, P, L) => { LEO(); const L0 = M().Leo;
      // Daniel at the statue's left (the fist side), body 3/4 to the lens, head turned up to Leo; Mia beside him, mittens on
      const dp = rel(L0, LRY, -1.55, 0.55); S('dan', dp, LRY - 0.5, { t, face: 'sad', calm: true, lookAt: rel(L0, LRY, 0, 0, 2.0) });
      const mp = rel(L0, LRY, -2.45, 1.05); S('mia', mp, LRY - 0.3, { t: t + 1, face: 'normal', calm: true, lookAt: rel(L0, LRY, 0, 0, 1.9) }); mittens('mia');
      SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: [[L0.x, L0.z, 3.6]] }); } },
    3: { look: 'hnight', P: [-7.4, 1.85, 3.6], L: [-10.2, 1.7, -3.2], fn: (t, P, L) => { STATUES();
      S('v3', v3(-9.4, 0, 0.2), 1.2, { t, walk: t * 4, face: 'happy' });
      SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: [...clr, [-9.4, 0.2, 1.5]], far: 30 }); } },
    4: { look: 'hnight', P: [-4.0, 1.75, 12.6], L: [-4.0, 1.35, 7.0], fn: t => {
      S('v4', v3(-6.0, 0, 7.2), PI + 0.15, { t, face: 'happy', calm: true });
      S('v5', v3(-4.0, 0, 7.0), PI, { t, face: 'scared', calm: true }); SET.frost('v5', 0.5);
      S('v6', v3(-2.0, 0, 7.2), PI - 0.15, { t, face: 'shock', calm: true }); SET.frost('v6', 1.0); } },
    5: { look: 'hnight', fn: t => { LEO(); const L0 = M().Leo;
      // Daniel hugs ice Leo from Leo's LEFT side (outside Leo's hanging left arm; his arms go round Leo's torso AND that arm,
      // along Leo's front and back), head turned to the lens: searched for zero clashes, logged
      CH.leo.g.updateMatrixWorld(true); const ty = CH.leo.P.Torso.getWorldPosition(v3()).y - L0.y + 0.12;
      let best = null;
      for (const s0 of [-1.05, -1.12, -1.2, -1.28]) for (const f0 of [-0.05, 0.05, 0.15]) for (const span of [0.5, 0.58]) {
        const dp = rel(L0, LRY, s0, f0); S('dan', dp, faceTo(dp, rel(L0, LRY, 0, f0)), { t, face: 'scared', calm: true, nostance: true, headY: -0.5 });
        const A = rel(L0, LRY, -0.25, span, ty), B = rel(L0, LRY, -0.25, -span, ty);
        CH.dan.g.updateMatrixWorld(true); const sR = CH.dan.P.ArmR.getWorldPosition(v3()), rF = sR.distanceTo(A) < sR.distanceTo(B);
        SET.reach('dan', 'ArmR', rF ? A : B); SET.reach('dan', 'ArmL', rF ? B : A);
        const c = [...SET.clash('dan', 'leo', { tol: 0.01 }), ...SET.selfClash('dan')], sum = c.reduce((q, x) => q + x.d, 0) + c.length * 0.05;
        if (!best || sum < best.sum) best = { s0, f0, span, sum, c }; }
      { const { s0, f0, span } = best; const dp = rel(L0, LRY, s0, f0); S('dan', dp, faceTo(dp, rel(L0, LRY, 0, f0)), { t, face: 'scared', calm: true, nostance: true, headY: -0.5 });
        const A = rel(L0, LRY, -0.25, span, ty), B = rel(L0, LRY, -0.25, -span, ty);
        CH.dan.g.updateMatrixWorld(true); const sR = CH.dan.P.ArmR.getWorldPosition(v3()), rF = sR.distanceTo(A) < sR.distanceTo(B);
        SET.reach('dan', 'ArmR', rF ? A : B); SET.reach('dan', 'ArmL', rF ? B : A); }
      SET.frost('dan', 0.55);
      if (!mit.log5) { mit.log5 = 1; console.warn('DAN-LEO best', JSON.stringify(best)); } } },
    6: { look: 'hnight', P: [1.5, 1.45, 14.5], L: [0, 13.5, -20], fn: (t, P, L) => {
      SET.clock(12, 0); const T0 = t - 0.25;
      SET.fireworks(t, [{ t0: T0, p: [-9, 30, -46], col: 0xff4060, col2: 0xffb0c0, kind: 'peony', r: 15 }, { t0: T0 - 0.6, p: [13, 26, -42], col: 0x40c0ff, col2: 0xe0f4ff, kind: 'ring', r: 12 },
        { t0: T0 - 1.3, p: [2, 36, -56], col: 0xffd040, col2: 0xff8020, kind: 'willow', r: 16 }, { t0: T0 + 0.6, p: [-18, 24, -40], from: [-20, -45], col: 0x60ff90, kind: 'peony' }]);
      LEO(); SET.crowd16(t, { cam: P, look: L, mode: 'look', at: v3(0, 30, -48), clear: clr }); } },
    7: { look: 'hnight', P: [0, 70, 34], L: [0, 0, -4], fn: t => { LEO(); STATUES(); } },
    8: { look: 'hnight', P: [1.2, 16.0, -14.0], L: [0, 19.2, -24], fn: t => { SET.clock(11, 59); SET.bell(t, t - 0.4); } },
    9: { look: 'hnight', P: [100, 1.4, 101.4], L: [100, 1.1, 100], fn: t => {
      if (!mit.sheet) { mit.sheet = [E.place('t16_mitten', v3(99.4, 1.5, 100), 0, 1), E.place('t16_phone', v3(100, 1.2, 100), 0, 1), E.place('t16_tp_roll', v3(100.6, 1.6, 100), 0, 1)]; } } },
    10: { look: 'hnight', fn: t => { LEO(); } },
    11: { look: 'hnight', P: [0.5, 1.6, -9.5], L: [0, 2.4, 2], fn: (t, P, L) => {
      const T0 = t - 0.15; SET.fireworks(t, [{ t0: T0, p: [-4, 32, -50], col: 0xff4878, col2: 0xffc0d0, kind: 'peony', r: 16 }, { t0: T0 - 0.9, p: [10, 27, -44], col: 0x50c8ff, kind: 'ring', r: 12 }]);
      SET.crowd16(t, { cam: P, look: L, mode: 'look', at: v3(0, 30, -48), clear: clr, cone: 0.6 }); } },
    12: { look: 'hnight', P: [0.2, 1.8, 20.5], L: [0, 1.4, 14.5], fn: t => {
      const q1 = SET.hugAA('v0', 'v1', v3(-1.4, 0, 14.2), PI / 2, t), r1 = { clash: [...SET.clash('v0', 'v1', { tol: 0.01 }), ...SET.selfClash('v0'), ...SET.selfClash('v1')], q: q1 };
      const r2 = SET.hug('v2', 'v28', v3(1.6, 0, 16.6), -PI / 2, t, { bf: 'happy', sf: 'happy', check: true });
      const q3 = SET.hugAA('t1', 't2', v3(-1.2, 0, 11.0), PI / 2 + 0.3, t), r3 = { clash: [...SET.clash('t1', 't2', { tol: 0.01 }), ...SET.selfClash('t1'), ...SET.selfClash('t2')], q: q3 };
      if (!mit.log) { mit.log = 1; console.warn('HUG CLASH aa', JSON.stringify(r1), '| ak', JSON.stringify(r2.clash), '| aa2', JSON.stringify(r3.clash)); } } },
  };
  // lenses relative to Leo
  const V = views, L0 = () => M().Leo;
  V[2].P = rel(L0(), LRY, -2.6, 4.4, 1.95).toArray(); V[2].L = rel(L0(), LRY, -1.0, 0.4, 1.8).toArray();
  V[5].P = rel(L0(), LRY, -2.9, 2.9, 1.9).toArray(); V[5].L = rel(L0(), LRY, -0.6, 0.0, 1.55).toArray();
  V[10].P = rel(L0(), LRY, -1.7, 1.5, 1.15).toArray(); V[10].L = rel(L0(), LRY, -0.55, 0.1, 0.8).toArray();
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); Object.values(mit).forEach(m => { if (m && m.isObject3D) m.visible = false; });
      v.fn(t, v3(...v.P), f); E.CUR.fill = v.fill ?? 0.6;
      E.warm.position.copy(v3(...v.P)).add(v3(0.5, 1.5, 0)); E.warm.intensity = v.warm ?? 1.2; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
