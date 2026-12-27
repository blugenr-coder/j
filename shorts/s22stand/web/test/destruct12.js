// s12 DESTRUCTION CHECK (destruction part, docs/MODELS_12.md 7): fixed lenses on the three rigs. The whole timeline is cut into
// 8 s segments (absolute time): segment k = VIEWS[k], its rig starts 0.6 s into the segment. Clips:
//   TEST=destruct12 T0=<8k> T1=<8k+8> OUT=<dir>/seg<k> node src/render_range.js video 360 640 24
// 0 house wide (storm deck side)  1 house E side  2 bridge homeShop side  3 bridge homeShop from the home deck
// 4 Mom's branch (crackBranch) side  5 crackBranch from below  6 crackBranch2 (T2, line 5, day)  7 house close (porch angle)
// ?legacy (TEST=destruct12 with SET.fx missing): the old homeFall / snap for the before clips.
export default function (E, T, legacy = false) {
  const { v3, look, cam, SET } = E;
  if (legacy && SET.homeFallLegacy) SET.homeFall = SET.homeFallLegacy;
  const SEG = 8, T0 = 0.6;
  const fx = () => (legacy ? null : SET.fx);
  const V = [
    { lk: 'tstorm', P: v3(-22, 64, 48), L: v3(0, 52, 14), f: t => fx() ? fx().house(t) : SET.homeFall(t < 1.5 ? t / 1.5 : 1 + (t - 1.5)), rain: v3(-6, 40, 26) },
    { lk: 'tstorm', P: v3(30, 62, 34), L: v3(0, 54, 12), f: t => fx() ? fx().house(t) : SET.homeFall(t < 1.5 ? t / 1.5 : 1 + (t - 1.5)), rain: v3(12, 40, 22) },
    { lk: 'tstorm', P: v3(-43, 58, 12), L: v3(-18, 52, 2), f: t => fx() && fx().bridge('homeShop', t), rain: v3(-28, 40, 14) },
    { lk: 'tstorm', P: v3(-4.5, 67, 19), L: v3(-24, 50, -4), f: t => fx() && fx().bridge('homeShop', t), rain: v3(-12, 45, 6) },
    { lk: 'tnight', P: () => SET.crackBranch.at(0.55).add(v3(4.8, 2, 13.2)), L: () => SET.crackBranch.at(0.55).add(v3(0, -3, 0)), f: t => fx() ? fx().branch(SET.crackBranch, t) : SET.crackBranch.snap(t < 0 ? 0 : t < 0.55 ? 0.3 * t / 0.55 : 0.3 + (t - 0.55) * 1.2) },
    { lk: 'tnight', P: () => SET.crackBranch.at(0.55).add(v3(-4.1, -4, -11.3)), L: () => SET.crackBranch.at(0.55).add(v3(0, -1.5, 0)), f: t => fx() ? fx().branch(SET.crackBranch, t) : SET.crackBranch.snap(t < 0 ? 0 : t < 0.55 ? 0.3 * t / 0.55 : 0.3 + (t - 0.55) * 1.2) },
    { lk: 'tday', P: () => (SET.crackBranch2 || SET.crackBranch).at(0.58).add(v3(0, 1.5, 15)), L: () => (SET.crackBranch2 || SET.crackBranch).at(0.58).add(v3(0, -3.5, 0)), f: t => fx() && fx().branch(SET.crackBranch2, t) },
    { lk: 'tstorm', P: v3(4, 66, 30), L: v3(0, 61, 12), f: t => fx() ? fx().house(t) : SET.homeFall(t < 1.5 ? t / 1.5 : 1 + (t - 1.5)), rain: v3(2, 50, 24) },
  ];
  const val = x => (typeof x === 'function' ? x() : x);
  for (let i = 0; i < E.TIMING.timing.length; i++) { delete T.SUB[i];
    T.SHOTS[i] = () => { const k = Math.floor(E.T / SEG) % V.length, v = V[k], t = E.T - k * SEG - T0, P = val(v.P), L = val(v.L);
      look(v.lk, L); if (v.rain && SET.rain) SET.rain({ c: v.rain, r: 18, h: 30, n: 1400, k: 1 });
      v.f(t); cam(P, P, L, L, 0); }; }
}
