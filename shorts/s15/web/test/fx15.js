// s15 RAIN + AGING FX proof (web/story/rain15.js = SET.fx15 on top of m15/rain15.js + m15/age15.js). Replaces the shots of a
// few lines with FX lenses, everything keyed on WORDS (words.js) so the clips are the real story moments:
//   1  storm street: drizzle -> storm on 'storm', gusting wind, lightning on 'storm' + 'gone', a slow track down the street
//   14 the bedroom window: storm drops on the glass + lightning on 'thousands' / 'window', a slow push
//   17-18 the drop hits Mia's arm on 'hit': the falling bead, the shimmer, the pulse, 17 -> 18 (SET.fx15.aging)
//   28 the umbrella: Mia holds it open over both on the way to the shelter, on 'flew' it turns inside out and flies away
//   29 the coat thrown over both heads on 'threw', four drops on her neck: 18 -> 22
//   33 Daniel's count: one drop per number on his face, 12 -> 17
// Clips: TEST=fx15 T0=.. T1=.. OUT=<dir>/x node src/render_range.js video 360 640 24
// Stills: TEST=fx15 STILLS=<dir> SHOTS=1,14,17,28,29,33 FRAC=0.5 node src/render.js stills 540 960
import { words } from '../story/words.js';
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH, B } = E;
  const M = SET.MAP, HZ = SET.HZ, R = SET.rain15, FX = SET.fx15;
  const { W, WE, LS, LE } = words(E, 'fx15test');
  const sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const toCam = (p, c) => E.face2(p, c) + PI;
  const FR = +(E.Q.get('frac') || 0.6), near = (i, T0) => Math.abs(T0 - (LS(i) + (LS(i + 1) - LS(i)) * FR)) < 0.009;
  const shot = (i, lk, L, fn, sub) => { T.SHOTS[i] = (u, t) => { const T0 = E.T; look(lk, v3(...L)); fn(T0, t); cam(); }; T.SUB[i] = sub; };

  // ---- 1: the storm street
  const st = W(1, 'storm');
  shot(1, 'rnight', [5.6, 1.4, HZ - 3], (T0, t) => {
    const k = 0.35 + 0.65 * sm(st - 0.1, st + 0.5, T0); R.draw({ k });
    FX.flashAt([[st + 0.05, 1, 0.3], [W(1, 'gone') - 0.05, 2, -0.4]], T0);
    const pd = v3(5.0, 0, HZ + 1.2); S('dan', pd, PI / 2 + 0.55, { t, face: T0 > st ? 'scared' : 'worried', calm: true });
  }, [{ tag: 'st', P: [0.4, 1.5, HZ + 4.8], L: [3.4, 1.6, HZ - 4], P1: [0.7, 1.6, HZ + 3.6], L1: [3.2, 1.8, HZ - 6], ease: 'inOut' }]);

  // ---- 14: the window
  let pane = null; const WIN = { c: v3(M.BedroomWindow.x - 0.04, 2.25, M.BedroomWindow.z), w: 1.9, h: 1.9 };
  shot(14, 'rhome', [WIN.c.x, 2.1, WIN.c.z], (T0) => {
    if (!pane) pane = R.glass({ c: WIN.c, n: v3(-1, 0, 0), w: WIN.w, h: WIN.h, seed: 3 });
    FX.flashAt([[W(14, 'thousands'), 2, -0.2], [W(14, 'window') + 0.1, 0, 0.15]], T0);
    const k = 0.6 + 0.4 * sm(W(14, 'thousands') - 0.3, W(14, 'thousands') + 0.3, T0); pane.set(k); R.draw({ k: 0.3 + 0.2 * k });
  }, [{ tag: 'win', P: [WIN.c.x + 2.1, 1.9, WIN.c.z + 0.6], L: [WIN.c.x, 2.05, WIN.c.z], P1: [WIN.c.x + 1.35, 1.95, WIN.c.z + 0.3], ease: 'inOut', drift: 0.1 }]);

  // ---- 17 + 18: the drop hits Mia's arm (standing at the arcade edge for the FX proof; the act has her over Daniel in bed)
  const pm = v3(4.95, 0, HZ - 4.2), pdn = v3(5.9, 0, HZ - 3.3), c17 = v3(2.6, 1.7, HZ - 5.6);
  const miaHit = (T0, t) => { R.draw({ k: 'drizzle' });
    S('mia', pm, PI / 2 - 0.25, { t, face: T0 > W(17, 'hit') ? 'shock' : 'worried', calm: true });
    SET.aim('mia', 'ArmR', 1.35, 0, 0.12);                 // the arm out into the rain (the drop's target)
    FX.aging('mia', T0, { s: 1.0 });
    S('dan', pdn, toCam(pdn, c17) - 0.3, { t: t + 1, face: T0 > W(17, 'hit') ? 'shock' : 'worried', calm: true }); };
  shot(17, 'rnight', [4.9, 1.75, HZ - 4.3], miaHit, [{ tag: 'h', P: [2.5, 1.8, HZ - 6.9], L: [4.6, 1.75, HZ - 4.3], ease: 'inOut', beats: [B.crashIn('hit', 0.7, { lead: -0.25 })] }]);
  shot(18, 'rnight', [4.9, 1.75, HZ - 4.3], miaHit, [{ tag: 'h2', P: [2.4, 1.6, HZ - 6.3], L: [4.7, 1.85, HZ - 4.2], ease: 'inOut' }]);

  // ---- 28: the umbrella flies away three steps from the shelter door
  const P3 = v3(-1.6, 0, HZ - 0.2), fl = W(28, 'flew') - 0.06;
  const walkTo = (T0, id, end, dz) => { const s = sm(LS(28) - 0.6, W(28, 'door') + 0.2, T0), x = end.x + 3.2 * (1 - s); return { p: v3(x, 0, end.z + dz), d: 3.2 * s, moving: s > 0 && s < 1 }; };
  const umb = (T0, t) => { R.draw({ k: 'storm' }); FX.flashAt([[W(28, 'away') + 0.1, 3, 0.5]], T0);
    const U = FX.umbrella('mom', { r: 1.08 });
    const a = walkTo(T0, 'mia', P3, 0.36), b = walkTo(T0, 'dan', P3, -0.36);
    const after = T0 > fl;
    S('mia', a.p, PI / 2, a.moving ? { t, walk: 0, dist: a.d, face: 'scared' } : { t, face: after ? 'shock' : 'scared', calm: true });
    S('dan', b.p, PI / 2, b.moving ? { t: t + 1, walk: 0, dist: b.d + 0.4, face: 'scared' } : { t: t + 1, face: after ? 'shock' : 'scared', calm: true });
    // Mia's right arm up and in over Daniel (her right = -Z when facing -X)
    const yank = sm(fl, fl + 0.2, T0);
    SET.aim('mia', 'ArmR', 2.55, 0, 0.4);
    const h0 = U.hold('mia', 'ArmR', 1, { tilt: 0.18 });  // the grip at release (the arm before the yank)
    if (near(28, T0)) console.warn('UMB ' + JSON.stringify({ T0: +T0.toFixed(2), grip: h0.grip.toArray().map(x => +x.toFixed(2)), rim: +h0.rim.toFixed(2), r: +h0.r.toFixed(2), c: h0.rimC.toArray().map(x => +x.toFixed(2)), heads: ['mia', 'dan'].map(id => { const b = FX.visBox(CH[id].P.Head); return [b.max.y, b.getCenter(v3(0,0,0)).distanceTo(v3(h0.rimC.x, b.getCenter(v3(0,0,0)).y, h0.rimC.z))].map(x => +x.toFixed(2)); }) }));
    if (T0 >= fl) { SET.aim('mia', 'ArmR', 2.55 + 0.3 * yank, 0, 0.4 + 0.15 * yank); U.fly(T0 - fl, h0); }
  };
  shot(28, 'rnight', [-4.2, 1.9, HZ - 0.3], umb, [{ tag: 'u', P: [-4.9, 1.3, HZ - 1.6], L: [-1.6, 2.0, HZ - 0.2], ease: 'inOut',
    beats: [{ at: 'flew', dur: 0.9, ease: 'out', lookTo: [-1.5, 3.8, HZ - 1.0] }] }]);

  // ---- 29: the coat over both heads, four drops on Mia's neck (18 -> 22)
  const coatShot = (T0, t) => { R.draw({ k: 'storm' });
    const pa = v3(-1.6, 0, HZ + 0.36), pb = v3(-1.6, 0, HZ - 0.38);
    S('mia', pa, PI / 2 + 0.25, { t, face: 'scared', calm: true }); FX.aging('mia', T0, { s: 0.8 });
    S('dan', pb, PI / 2 - 0.1, { t: t + 1, face: 'scared', calm: true }); FX.aging('dan', T0);
    SET.aim('mia', 'ArmL', 2.95, 0, -0.3); SET.aim('mia', 'ArmR', 2.95, 0, 0.6);
    const k = sm(W(29, 'threw'), W(29, 'us'), T0);
    const r = FX.coat({ in: ['mia', 'dan'], front: v3(-8, 0, HZ - 0.3), k });
    if (near(29, T0) || near(30, T0) || near(31, T0)) console.warn('COAT ' + T0.toFixed(2) + ' clear ' + r.clear.toFixed(3) + ' top ' + r.top.toFixed(2));
  };
  shot(30, 'rnight', [-1.6, 1.9, HZ], coatShot, [{ tag: 'c2', P: [-4.6, 1.6, HZ - 1.9], L: [-1.6, 1.9, HZ], drift: 0.05 }]);
  shot(31, 'rnight', [-1.6, 1.9, HZ], coatShot, [{ tag: 'c3', P: [-1.7, 3.2, HZ + 3.2], L: [-1.6, 1.8, HZ], drift: 0.05 }]);
  shot(29, 'rnight', [-4.3, 1.9, HZ - 0.3], coatShot, [{ tag: 'c', P: [-4.9, 1.75, HZ + 2.0], L: [-1.6, 1.95, HZ], P1: [-4.6, 1.85, HZ + 1.6], ease: 'inOut' }]);

  // ---- 33: Daniel's count, a drop on his face on every number (12 -> 17)
  const cnt = (T0, t) => { R.draw({ k: 'storm' });
    const pd = v3(-4.2, 0, HZ - 0.4); S('dan', pd, PI / 2 + 0.6, { t, face: 'brave', calm: true }); FX.aging('dan', T0, { s: 0.8 }); };
  shot(33, 'rnight', [-4.2, 1.7, HZ - 0.4], cnt, [{ tag: 'n', P: [-6.0, 1.75, HZ + 1.3], L: [-4.25, 1.75, HZ - 0.4], P1: [-6.1, 1.95, HZ + 1.6], L1: [-4.25, 1.95, HZ - 0.4], ease: 'inOut' }]);
}
