const TL = [[0, 'walk', { dir: Math.PI / 2, wrap: 26 }]];
const lay = { type: 'box', x: -17, z: 3, w: 12, d: 20, heading: Math.PI / 2 };
const cp = [-17, 6, -9], ct = [-17, 0.5, 4];
const c100 = CR.buildCrowd(D, { n: 100, seed: 3, layout: lay }), c60 = CR.buildCrowd(D, { n: 60, seed: 3, layout: lay }), c100i = CR.buildCrowd(D, { n: 100, seed: 3, layout: lay, near: 20 });
const all = [c100, c60, c100i], cfg = { none: null, n60: c60, n100: c100, n100_near20: c100i }, T = {}; for (const k in cfg) T[k] = [];
for (let rep = 0; rep < 5; rep++) for (const k in cfg) { all.forEach(CR.hideCrowd);
  const a = performance.now();
  L.frame(() => { L.look('day'); L.camera.position.set(...cp); L.camera.lookAt(...ct); if (cfg[k]) CR.crowdFrame(cfg[k], 1 + rep * 0.1, TL, L.camera, H); });
  L.bloom(); L.ctx.getImageData(0, 0, 1, 1); T[k].push(performance.now() - a); }
const js = []; for (const t of [2, 6, 10, 20]) { const a = performance.now(); CR.crowdFrame(c100, t, TL, L.camera, H); js.push([t, Math.round(performance.now() - a)]); }
const R = {}; for (const k in T) R[k] = Math.round(T[k].sort((x, y) => x - y)[2]); R.crowdFrameJS_100_by_t = js; return R;
