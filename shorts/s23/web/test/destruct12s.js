// s12 destruction BEFORE / AFTER stills (destruction part): line i = a fixed lens + a fixed rig time (FRAC is ignored).
//   STILLS=<dir> SHOTS=0,1,2,3,4,5 FRAC=0.5 TEST=destruct12s node src/render.js stills 540 960     (after)
//   ... TEST=destruct12sb ...                                                                       (before: legacy homeFall / snap)
// 0 house wide t 2.5   1 house E side t 2.9   2 bridge homeShop NW t 1.9   3 Mom's branch t 1.3   4 house close t 2.3   5 crackBranch2 t 1.5
export default function (E, T, legacy = false) {
  const { v3, look, cam, SET } = E;
  const fx = () => (legacy ? null : SET.fx), legacyK = t => (t < 1.5 ? t / 1.5 : 1 + (t - 1.5));
  if (legacy && SET.homeFallLegacy) SET.homeFall = SET.homeFallLegacy;
  const house = t => (fx() ? fx().house(t) : SET.homeFall(legacyK(t))), snap = t => (t < 0.55 ? 0.3 * t / 0.55 : 0.3 + (t - 0.55) * 1.2);
  const V = [
    { lk: 'tstorm', t: 2.5, P: v3(-22, 64, 48), L: v3(0, 52, 14), f: house, rain: v3(-6, 40, 26) },
    { lk: 'tstorm', t: 2.9, P: v3(30, 62, 34), L: v3(0, 54, 12), f: house, rain: v3(12, 40, 22) },
    { lk: 'tstorm', t: 1.9, P: v3(-43, 58, 12), L: v3(-18, 52, 2), f: t => (fx() ? fx().bridge('homeShop', t) : SET.homeFall(legacyK(t))), rain: v3(-28, 40, 14) },
    { lk: 'tnight', t: 1.3, P: () => SET.crackBranch.at(0.55).add(v3(4.8, 2, 13.2)), L: () => SET.crackBranch.at(0.55).add(v3(0, -3, 0)), f: t => (fx() ? fx().branch(SET.crackBranch, t) : SET.crackBranch.snap(snap(t))) },
    { lk: 'tstorm', t: 2.3, P: v3(4, 66, 30), L: v3(0, 61, 12), f: house, rain: v3(2, 50, 24) },
    { lk: 'tday', t: 1.5, P: () => (SET.crackBranch2 || SET.crackBranch).at(0.58).add(v3(0, 1.5, 15)), L: () => (SET.crackBranch2 || SET.crackBranch).at(0.58).add(v3(0, -3.5, 0)), f: t => (fx() ? fx().branch(SET.crackBranch2, t) : null) },
  ];
  const val = x => (typeof x === 'function' ? x() : x);
  for (let i = 0; i < E.TIMING.timing.length; i++) { delete T.SUB[i];
    const v = V[i % V.length];
    T.SHOTS[i] = () => { const P = val(v.P), L = val(v.L); look(v.lk, L); if (v.rain && SET.rain) SET.rain({ c: v.rain, r: 18, h: 30, n: 1400, k: 1 }); v.f(v.t); cam(P, P, L, L, 0); }; }
}
