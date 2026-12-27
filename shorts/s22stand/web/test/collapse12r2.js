// s12 r2 COLLAPSE + RAIN CHECK (r2-collapse-rain part, docs/MODELS_12.md 13): fixed lenses on the house rig (support-rope
// lashing, cut faces, close-lens light), the homeStorm home end, the bridge netting and the near-lens rain.
// STILLS (line i = view i at its fixed rig time; FRAC is ignored):
//   TEST=collapse12r2 STILLS=<dir> SHOTS=0,...,15 FRAC=0.5 node src/render.js stills 540 960
// CLIPS (absolute time cut into 8 s segments: segment k = CLIP[k], its rig starts 0.6 s in):
//   TEST=collapse12r2c T0=<8k> T1=<8k+8> OUT=<dir>/seg<k> node src/render_range.js video 360 640 24
// views: 0 house wide t2.5  1 house E t2.9  2 house close t2.3  3 homeStorm end (W) t4.5  4 homeStorm end (E) t4.5
// 5 homeShop NW t1.9  6 models12 15 (rain near the lens)  7 porch / hook (sets12 0, rest)  8 home wide (rest)
// 9 lashing close (rest)  10 house close t1.6  11 house close t3.0  12 town wide (models12 1, nets far)
// 13 homeStorm (models12 8, rest)  14 neighbours (models12 9, homeT5 net far, day)  15 wall panel close t2.6
// 16 / 17 / 18 homeStorm porch end close t1.7 / 2.4 / 4.5  19 house close t2.0  20 / 21 the family on homeStorm u 0.2-0.3 t2.1 / 4.0
export default function (E, T, clips = false) {
  const { v3, look, cam, SET, S } = E;
  const house = t => SET.fx.house(t), shop = t => SET.fx.bridge('homeShop', t);
  // line 11 staging (STAGING.md): D, M, Da on homeStorm at u 0.2-0.3 looking back at the house
  const fam = t => { const b = SET.bridges.homeStorm, yaw = Math.atan2(b.A.x - b.B.x, b.A.z - b.B.z);
    S('dan', b.at(0.2), yaw, { t, face: 'f_c_terror' }); S('mom', b.at(0.25), yaw, { t, face: 'f_c_terror' }); S('dad', b.at(0.3), yaw, { t, face: 'f_c_terror' }); };
  const rain = c => SET.rain({ c, r: 18, h: 30, n: 1400, k: 1 });
  const V = [
    { lk: 'tstorm', t: 2.5, P: v3(-22, 64, 48), L: v3(0, 52, 14), f: house, rain: v3(-6, 40, 26) },
    { lk: 'tstorm', t: 2.9, P: v3(30, 62, 34), L: v3(0, 54, 12), f: house, rain: v3(12, 40, 22) },
    { lk: 'tstorm', t: 2.3, P: v3(4, 66, 30), L: v3(0, 61, 12), f: house, rain: v3(2, 50, 24) },
    { lk: 'tstorm', t: 4.5, P: v3(-24, 61, 40), L: v3(-5, 57, 19), f: house, rain: v3(-12, 40, 30) },
    { lk: 'tstorm', t: 4.5, P: v3(12, 62, 38), L: v3(-5, 57, 19), f: house, rain: v3(2, 40, 30) },
    { lk: 'tstorm', t: 1.9, P: v3(-43, 58, 12), L: v3(-18, 52, 2), f: shop, rain: v3(-28, 40, 14) },
    { lk: 'tstorm', t: 1.15, P: v3(-14, 66, 40), L: v3(0, 58, 14), f: () => { SET.homeFall(1.15); SET.rain({ c: v3(-6, 50, 26), r: 16, h: 26, n: 1600, k: 1 }); } },
    { lk: 'tnight', t: -1, P: v3(1.6, 63.6, 21.6), L: v3(0, 63.5, 16.5), f: () => {} },
    { lk: 'tnight', t: -1, P: v3(-22, 66, 46), L: v3(0, 64, 10), f: () => {} },
    { lk: 'tnight', t: -1, P: v3(-9, 71, 22), L: v3(0, 69.5, 5), f: () => {} },
    { lk: 'tstorm', t: 1.6, P: v3(4, 66, 30), L: v3(0, 61, 12), f: house, rain: v3(2, 50, 24) },
    { lk: 'tstorm', t: 3.0, P: v3(4, 66, 30), L: v3(0, 61, 12), f: house, rain: v3(2, 50, 24) },
    { lk: 'tnight', t: -1, P: v3(30, 84, 75), L: v3(-5, 58, 0), f: () => {} },
    { lk: 'tnight', t: -1, P: v3(-8, 56, 40), L: v3(-20, 50, 26), f: () => {} },
    { lk: 'tday', t: -1, P: v3(28, 64, 62), L: v3(46, 55, 40), f: () => {} },
    { lk: 'tstorm', t: 2.6, P: v3(-6, 60, 28), L: v3(-2, 58, 14), f: house, rain: v3(-4, 45, 24) },
    { lk: 'tstorm', t: 1.7, P: v3(-22, 59, 12.5), L: v3(-7, 57.5, 20.5), f: house, rain: v3(-10, 45, 26) },
    { lk: 'tstorm', t: 2.4, P: v3(-22, 59, 12.5), L: v3(-7, 57.5, 20.5), f: house, rain: v3(-10, 45, 26) },
    { lk: 'tstorm', t: 4.5, P: v3(-22, 59, 12.5), L: v3(-7, 57.5, 20.5), f: house, rain: v3(-10, 45, 26) },
    { lk: 'tstorm', t: 2.0, P: v3(4, 66, 30), L: v3(0, 61, 12), f: house, rain: v3(2, 50, 24) },
    { lk: 'tstorm', t: 2.1, P: v3(-15, 62.5, 29), L: v3(-7, 60, 21), f: t => { house(t); fam(t); }, rain: v3(-10, 45, 26) },
    { lk: 'tstorm', t: 4.0, P: v3(-15, 62.5, 29), L: v3(-7, 60, 21), f: t => { house(t); fam(t); }, rain: v3(-10, 45, 26) },
  ];
  const CLIP = [
    { ...V[0] }, { ...V[1] }, { ...V[2] }, { ...V[16] }, { ...V[4] }, { ...V[5] },
    { lk: 'tstorm', P: v3(-4.5, 67, 19), L: v3(-24, 50, -4), f: shop, rain: v3(-12, 45, 6) },
  ];
  const SEG = 8, T0 = 0.6;
  for (let i = 0; i < E.TIMING.timing.length; i++) { delete T.SUB[i];
    T.SHOTS[i] = () => { let v, t;
      if (clips) { const k = Math.floor(E.T / SEG) % CLIP.length; v = CLIP[k]; t = E.T - k * SEG - T0; } else { v = V[i % V.length]; t = v.t; }
      look(v.lk, v.L); if (v.rain && SET.rain) rain(v.rain);
      if (t >= 0 || (v.f !== house && v.f !== shop)) v.f(t);
      cam(v.P, v.P, v.L, v.L, 0); };
  }
}
