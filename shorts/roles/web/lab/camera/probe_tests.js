module.exports = [{ name: 'probe', n: 1, body: function (L, f, t) {
  const C = L.CAMV2; const c = C.shotCam({ L: [16, 1.6, 7.2], a: -100, e: 6, r: 12, mv: 'static' }, 0, 1, {}); C.applyCam(L.camera, c);
  return { ch: Object.keys(L.CH).join(' ') };
} }];
