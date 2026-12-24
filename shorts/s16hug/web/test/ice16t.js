// s16 ICE part proof (web/story/m16/ice16.js): turnarounds of the statues, frost climb, warmth, frost fall, crack, shatter, melt.
// Run: TEST=ice16t STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
//      clip: TEST=ice16t T0=111.2 T1=121.3 OUT=<...> node src/render_range.js video 360 640 24   (lines 29-31: warmth -> frost fall -> CRACK -> shards)
//  0-2 Leo statue (front 3/4, his left side, from behind toward the fireworks)   3 the fist close: small pink blob   4 the full mitten (18+)
//  5 phone statue   6 sneeze statue   7 Mr. Fenn + toilet paper   8 frost lineup 0 / .25 / .5 / .75 / 1   9 Daniel frost 0.6 close
//  10 warmth at Daniel   11 warmth into ice Leo   12 frost falling off Daniel   13 Leo cracking 0.75   14-16 shards +0.12 / +0.45 / +2.2 s
//  17 melt k 0.45 (phone)   18 melt k 0.8 (sneeze)   19 all statues among the crowd, wide
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = () => SET.MAP;
  const fw = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), sd = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) + PI;
  const rel = (b, ry, s, f, y = 0) => b.clone().addScaledVector(sd(ry), s).addScaledVector(fw(ry), f).setY(b.y + y);
  const orb = (b, ry, a, R, y) => rel(b, ry, Math.sin(a) * R, Math.cos(a) * R, y);
  const W = (i, w, fb = 0.5) => { const x = E.lineWordTime(i, w, 0); if (x === null) { console.warn('ice16t word missing', i, w); const L = E.TIMING.timing[i]; return L.start + (L.end - L.start) * fb; } return x; };
  const LRY = 0.535, FENNRY = -2.356;
  const mit = {};
  const mittens = id => { for (const arm of ['ArmL', 'ArmR']) { const key = id + arm; if (!mit[key]) mit[key] = E.G.t16_mitten.scene.clone(true);
    SET.statueHold(id, mit[key], arm, { at: [0, 0.72, 0], rot: [0, 0, 0], sv: [6.2, 2.7, 10.8] }); mit[key].visible = true; } };
  const LEO = o => SET.statue16('leo', M().Leo, LRY, o || {});
  const STATUES = (o = {}) => { SET.statue16('phone', M().Phone, 0.5, o); SET.statue16('sneeze', M().Sneeze, 0.3, o); SET.statue16('fenn', M().Fenn, FENNRY, o); };
  // Daniel hugging Leo from Leo's left side (searched once, cached), Mia hugging Daniel's back
  let HUG = null;
  const danHug = t => { const L0 = M().Leo; CH.leo.g.updateMatrixWorld(true); const ty = CH.leo.P.Torso.getWorldPosition(v3()).y - L0.y + 0.12;
    const put = (s0, f0, span) => { const dp = rel(L0, LRY, s0, f0); S('dan', dp, faceTo(dp, rel(L0, LRY, 0, f0)), { t, face: 'scared', calm: true, nostance: true, headY: -0.5 });
      const A = rel(L0, LRY, -0.25, span, ty), B = rel(L0, LRY, -0.25, -span, ty);
      CH.dan.g.updateMatrixWorld(true); const sR = CH.dan.P.ArmR.getWorldPosition(v3()), rF = sR.distanceTo(A) < sR.distanceTo(B);
      SET.reach('dan', 'ArmR', rF ? A : B); SET.reach('dan', 'ArmL', rF ? B : A); };
    if (!HUG) { let best = null;
      for (const s0 of [-1.05, -1.12, -1.2, -1.28]) for (const f0 of [-0.05, 0.05, 0.15]) for (const span of [0.5, 0.58]) { put(s0, f0, span);
        const c = [...SET.clash('dan', 'leo', { tol: 0.01 }), ...SET.selfClash('dan')], sum = c.reduce((q, x) => q + x.d, 0) + c.length * 0.05;
        if (!best || sum < best.sum) best = { s0, f0, span, sum, n: c.length }; }
      HUG = best; console.warn('ICE16T dan-leo hug', JSON.stringify(best)); }
    put(HUG.s0, HUG.f0, HUG.span); };
  const miaBack = t => { const D = CH.dan.g, dry = D.rotation.y; const dp = D.position.clone();
    const mp = dp.clone().addScaledVector(fw(dry), -0.62); S('mia', mp, dry, { t, face: 'happy', calm: true, nostance: true, headY: 0.35 });
    CH.dan.g.updateMatrixWorld(true); const ty = CH.dan.P.Torso.getWorldPosition(v3()).y - 0.15;
    SET.reach('mia', 'ArmR', rel(dp, dry, 0.42, -0.05).setY(ty)); SET.reach('mia', 'ArmL', rel(dp, dry, -0.42, -0.05).setY(ty)); mittens('mia'); };
  const clr = [[M().Leo.x, M().Leo.z, 2.6], [M().Phone.x, M().Phone.z, 1.3], [M().Sneeze.x, M().Sneeze.z, 1.3], [M().Fenn.x, M().Fenn.z, 1.6]];
  const L0 = () => M().Leo, fist = () => rel(M().Leo, LRY, -0.6, 0.13, 0.9);
  const views = {
    0: { P: () => orb(L0(), LRY, 0.55, 4.0, 1.7), L: () => L0().clone().add(v3(0, 1.75, 0)), fn: (t, P, L) => { LEO(); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr }); } },
    1: { P: () => orb(L0(), LRY, -1.57, 4.3, 1.6), L: () => rel(L0(), LRY, 0, 0.6, 2.0), fn: (t, P, L) => { LEO(); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr }); } },
    2: { P: () => orb(L0(), LRY, 2.7, 3.6, 1.35), L: () => rel(L0(), LRY, 0, 6, 5.5), fn: (t, P, L) => { LEO(); SET.clock(11, 59);
      SET.fireworks(t, [{ t0: t - 0.3, p: [-4, 32, -50], col: 0xff4878, col2: 0xffc0d0, kind: 'peony', r: 15 }, { t0: t - 1.0, p: [8, 28, -46], col: 0x50c8ff, kind: 'ring', r: 12 }]);
      SET.crowd16(t, { cam: P, look: L, mode: 'look', at: v3(0, 30, -48), clear: clr }); } },
    3: { P: () => fist().add(rel(v3(0, 0, 0), LRY, -1.25, 1.15, 0.45)), L: () => fist().add(v3(0, 0.12, 0)), fn: t => LEO() },
    4: { P: () => fist().add(rel(v3(0, 0, 0), LRY, -1.25, 1.15, 0.45)), L: () => fist().add(v3(0, 0.12, 0)), fn: t => LEO({ mitten: 'full' }) },
    5: { P: () => orb(M().Phone, 0.5, 0.55, 2.4, 1.85), L: () => M().Phone.clone().add(v3(0, 1.6, 0)), fn: (t, P, L) => { STATUES(); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr }); } },
    6: { P: () => orb(M().Sneeze, 0.3, -0.35, 3.0, 1.75), L: () => M().Sneeze.clone().add(v3(0, 1.6, 0)), fn: (t, P, L) => { STATUES(); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr }); } },
    7: { P: () => orb(M().Fenn, FENNRY, 0.6, 3.6, 1.6), L: () => M().Fenn.clone().add(v3(0, 1.6, 0)), fn: (t, P, L) => { STATUES(); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr }); } },
    8: { P: () => v3(-4.0, 1.6, 13.4), L: () => v3(-4.0, 1.25, 7.0), fn: t => { const ks = [0, 0.25, 0.5, 0.75, 1];
      ['v4', 'v5', 'v6', 'v7', 'v8'].forEach((id, j) => { S(id, v3(-7.2 + j * 1.6, 0, 7.1), PI, { t: t + j, face: j > 2 ? 'shock' : 'scared', calm: true }); SET.frost(id, ks[j]); }); } },
    9: { P: () => v3(-4.6, 1.75, 9.9), L: () => v3(-4.0, 1.35, 7.0), fn: t => { S('dan', v3(-4.0, 0, 7.0), PI - 0.2, { t, face: 'scared', calm: true }); SET.frost('dan', 0.62); } },
    10: { P: () => orb(L0(), LRY, -0.75, 3.6, 1.75), L: () => rel(L0(), LRY, -1.1, 0.0, 1.35), fn: (t, P, L) => { const ts = [t - 1.6, t - 0.5, t + 0.6, t + 1.6];
      LEO(); danHug(t); miaBack(t); SET.frost('dan', 0.6); SET.warmth(['mia', 'dan', 'leo'], ts, t); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: [[L0().x, L0().z, 4.5]] }); } },
    11: { P: () => orb(L0(), LRY, -0.45, 3.4, 1.75), L: () => rel(L0(), LRY, -0.6, 0.0, 1.45), fn: (t, P, L) => { const ts = [t - 2.6, t - 1.6, t - 0.5, t + 0.7];
      LEO(); danHug(t); miaBack(t); SET.frost('dan', 0.4); SET.warmth(['mia', 'dan', 'leo'], ts, t); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: [[L0().x, L0().z, 4.5]] }); } },
    12: { P: () => orb(L0(), LRY, -0.95, 3.0, 1.5), L: () => rel(L0(), LRY, -1.1, 0.0, 1.1), fn: (t, P, L) => {
      LEO(); danHug(t); miaBack(t); SET.frostFall('dan', t, t - 0.9, t + 0.6, { from: 0.7 }); SET.warmth(['mia', 'dan', 'leo'], [t - 4, t - 3, t - 2, t - 1], t); } },
    13: { P: () => orb(L0(), LRY, 0.25, 2.6, 1.85), L: () => L0().clone().add(v3(0, 1.6, 0)), fn: (t, P, L) => { LEO(); SET.crack('leo', 0.75); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr }); } },
    14: { P: () => orb(L0(), LRY, 0.25, 3.6, 1.6), L: () => L0().clone().add(v3(0, 1.4, 0)), fn: (t, P, L) => { LEO({ ice: 0 }); SET.shatter('leo', t, t - 0.12); S('leo', L0(), LRY, { t, face: 'shock', calm: true }); } },
    15: { P: () => orb(L0(), LRY, 0.25, 3.8, 1.6), L: () => L0().clone().add(v3(0, 1.4, 0)), fn: (t, P, L) => { LEO({ ice: 0 }); SET.shatter('leo', t, t - 0.45); S('leo', L0(), LRY, { t, face: 'shock', calm: true }); } },
    16: { P: () => orb(L0(), LRY, 0.25, 3.6, 1.9), L: () => L0().clone().add(v3(0, 0.9, 0)), fn: (t, P, L) => { LEO({ ice: 0 }); SET.shatter('leo', t, t - 2.2); S('leo', L0(), LRY, { t, face: 'happy', calm: true }); } },
    17: { P: () => orb(M().Phone, 0.5, 0.45, 3.0, 1.7), L: () => M().Phone.clone().add(v3(0, 1.4, 0)), fn: t => { STATUES(); SET.melt('s_phone', 0.45, { snow: 0.6 }); } },
    18: { P: () => orb(M().Sneeze, 0.3, -0.3, 3.0, 1.7), L: () => M().Sneeze.clone().add(v3(0, 1.4, 0)), fn: t => { STATUES(); SET.melt('s_sneeze', 0.8, { snow: 0.6 }); } },
    20: { P: () => orb(M().Fenn, FENNRY, 1.3, 3.0, 2.2), L: () => M().Fenn.clone().add(v3(0, 1.9, 0)), fn: t => STATUES() },
    21: { P: () => orb(M().Phone, 0.5, -0.4, 2.2, 1.7), L: () => M().Phone.clone().add(v3(0, 1.55, 0)), fn: t => STATUES() },
    19: { P: () => v3(-4.5, 2.6, 3.5), L: () => v3(-11, 1.0, -9), fn: (t, P, L) => { STATUES(); LEO(); SET.crowd16(t, { cam: P, look: L, mode: 'hug', clear: clr }); } },
  };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v.L(); look('hnight', f); Object.values(mit).forEach(m => { if (m && m.isObject3D) m.visible = false; });
      v.fn(t, v.P(), f); E.CUR.fill = 0.6; E.warm.position.copy(v.P()).add(v3(0.5, 1.5, 0)); E.warm.intensity = 1.2; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P().toArray(), L: v.L().toArray(), drift: 0 }];
  }
  // ---- the clip: lines 29-31 as one sequence keyed to the words (warmth -> frost falls -> cracks -> CRACK! -> Leo out)
  const seq = (u, lt) => { const t = E.CUR.T;   // the shot gets the LOCAL time; the sequence runs on story time
    const f = rel(L0(), LRY, -1.0, 0.0, 1.3); look('hnight', f); Object.values(mit).forEach(m => { if (m && m.isObject3D) m.visible = false; });
    const tsW = [W(29, 'Mia'), W(29, 'I'), W(29, 'into'), W(30, 'My')], f0 = W(30, 'My'), f1 = W(30, 'then...'), c0 = W(30, 'And'), cb = W(30, 'CRACK!');
    LEO(t < cb ? {} : { ice: 0 }); danHug(t); miaBack(t);   // Leo in the statue pose, the huggers round him
    if (t < cb) SET.crack('leo', E.clamp((t - c0) / Math.max(0.2, cb - c0), 0, 1) * (t > c0 ? 1 : 0));
    else { const q = E.CUR.i - 29, Pc = orb(L0(), LRY, -0.7 + q * 0.35, 3.7 - q * 0.3, 1.7); SET.shatter('leo', t, cb, { avoidPts: [[Pc.x, Pc.y, Pc.z, 1.0]] }); S('leo', L0(), LRY, { t, face: t > W(31, 'Did') ? 'shock' : 'happy', calm: true }); }
    if (t < f0) SET.frost('dan', 0.85 - 0.45 * E.clamp((t - tsW[1]) / (tsW[3] - tsW[1]), 0, 1)); else SET.frostFall('dan', t, f0, f1, { from: 0.4 });
    SET.warmth(['mia', 'dan', 'leo'], tsW, t, { k: 1 - E.clamp((t - cb) / 1.5, 0, 1) * 0.6 });
    const P = orb(L0(), LRY, -0.7, 3.7, 1.7);
    SET.crowd16(t, { cam: P, look: f, mode: 'hug', clear: [[L0().x, L0().z, 4.5]] });
    E.CUR.fill = 0.6; E.warm.position.copy(P).add(v3(0.5, 1.5, 0)); E.warm.intensity = 1.2; cam(); };
  for (const i of [29, 30, 31]) { T.SHOTS[i] = seq; const P = orb(L0(), LRY, -0.7 + (i - 29) * 0.35, 3.7 - (i - 29) * 0.3, 1.7), L = rel(L0(), LRY, -0.9 + (i - 29) * 0.4, 0.0, 1.3);
    T.SUB[i] = [{ tag: 'q' + i, P: P.toArray(), L: L.toArray(), drift: 0.15 }]; }
}
