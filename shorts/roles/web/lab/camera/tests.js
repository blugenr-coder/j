// camera.js test shots, staged on the town street (road along +X at z ~ 4). Each body runs in the page: (L = window.LAB, f, t).
// Rendered by run.js at 270x480, 30 fps; measured with the reference method (measure.py + summ.py).
const T = [];
const add = (name, n, body) => T.push({ name, n, body });

// 1. the default shot: linear push +13%, 1.2 s (target: +11..+15%, thirds 0.35/0.64, ~11 %/s)
add('push', 36, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; L.S('dan', v(20, 0.16, 4.2), H.faceAz(-70), { t, face: 'f_neutral' });
  L.S('mom', v(23, 0.16, 2.6), H.faceAz(-100), { t: t + 2 });
  const hd = H.head(L, 'dan'); C.applyCam(L.camera, C.shotCam({ L: [20, hd[1] - 0.5, 4.2], a: -70, e: 4, r: 6, fov: 46 }, t, 36 / 30, { t }));
  return hd;
});
// 2. a big linear dolly on a reveal word: +45% in 1.2 s (v1 +45%/1.5 s, v3 +51%/1.23 s)
add('dolly', 36, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; L.S('dan', v(20, 0.16, 4.2), H.faceAz(-70), { t, face: 'f_shock' });
  const hd = H.head(L, 'dan'); C.applyCam(L.camera, C.shotCam({ mv: 'dolly', L: hd, a: -70, e: 2, r: 6, fov: 46 }, t, 36 / 30, { t }));
});
// 3. crane-up pull on "alone": -73% in 0.87 s, front-loaded (v3 155.0 s)
add('crane', 26, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; L.S('dan', v(20, 0.16, 4.2), H.faceAz(-70), { t, sad: 1, face: 'f_sad' });
  C.applyCam(L.camera, C.shotCam({ mv: 'crane', L: [20, 1.4, 4.2], a: -70, e: 8, r: 4, de: 50, fov: 46 }, t, 26 / 30, { t }));
});
// 4. height reveal of a giant: tilt up from its legs to its face, snap curve (v4 2.1 s: 825 px in 0.97 s, +35%)
add('reveal', 30, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; const g = L.S('c9', v(26, 0.16, 4.0), H.faceAz(-90), { t, calm: 1, face: 'f_c_smug' }); g.g.scale.setScalar(6);
  L.S('dan', v(19, 0.16, 4.4), H.faceAz(90), { t, scared: 1 });
  const hd = H.head(L, 'c9'); C.applyCam(L.camera, C.shotCam({ mv: 'reveal', L: [26, 3, 4.0], L1: [26, hd[1], 4.0], a: -90, e: 4, r: 12, fov: 50 }, t, 30 / 30, { t }));
  return hd;
});
// 5. scale shot: the giant fills the top 40%, the kid small at the bottom, a -40% pull on "huge" (v2 floodlight tower)
add('scale', 40, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; const g = L.S('c9', v(29, 0.16, 4.0), H.faceAz(-90), { t, calm: 1, face: 'f_c_smug' }); g.g.scale.setScalar(6);
  L.S('dan', v(22, 0.16, 4.0), H.faceAz(-60), { t, scared: 1, face: 'f_terror' });
  const hd = H.head(L, 'c9'); C.applyCam(L.camera, C.shotCam({ mv: 'scale', kid: [22, 0.16, 4.0], top: [29, hd[1] + 4, 4.0], az: 20, push: -0.55 }, t, 40 / 30, { t }));
  return hd;
});
// 6. follow-cam on a runner: Daniel sprints down the road at 16 studs/s, the camera rides ahead at 3/4 front with lag
add('follow', 45, function (L, f, t) {
  const C = L.CAMV2, v = L.v3, a = v(-6, 0.16, 4.2), b = v(26, 0.16, 4.2), T0 = 0, T1 = 2.0;
  const p = C.linPath([a.x, a.y, a.z], [b.x, b.y, b.z], T0, T1), q = p(t);
  L.walk('dan', a, b, t / T1, t, { speed: 16, face: 'f_worried' });
  L.walk('c17', v(-10, 0.16, 5.6), v(22, 0.16, 5.6), t / 2.3, t + 0.4, { speed: 16 });
  C.applyCam(L.camera, C.shotCam({ mv: 'follow', path: p, a: 35, e: 6, r: 7.5, off: [0, 2.0, 0], r: 6, fov: 46 }, t, 45 / 30, { t }));
});
// 7. truck along walking legs: low, side-on, travelling with the walkers (v3 1.0 s, ~270 px/s on 494 px)
add('truck', 36, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; const ids = ['dan', 'c31', 'c24', 'c1', 'c7', 'c33'];
  ids.forEach((id, k) => { const z = 3.4 + (k % 3) * 0.9, x0 = 8 + k * 1.7 - (k % 2) * 0.6; L.walk(id, v(x0, 0.16, z), v(x0 + 9, 0.16, z), t / 1.8, t + k * 0.13, { speed: 9 }); });
  const p = C.linPath([8, 0.16, 3.4], [17, 0.16, 3.4], 0, 1.8);
  C.applyCam(L.camera, C.shotCam({ mv: 'truck', path: p, a: 90, e: 0, r: 3.6, off: [0.6, 0.45, 0], fov: 56 }, t, 36 / 30, { t }));
});
// 8. follow-pan from a fixed spot: a runner crosses the street, the frame pans after him (v2 15.1 s: ~100% width in 1 s)
add('panf', 36, function (L, f, t) {
  const C = L.CAMV2, v = L.v3, a = v(15, 0.16, 4.4), b = v(27, 0.16, 4.4);
  const p = C.linPath([a.x, a.y, a.z], [b.x, b.y, b.z], 0, 1.2);
  L.walk('dan', a, b, t / 1.2, t, { speed: 16 });
  C.applyCam(L.camera, C.shotCam({ mv: 'panf', path: p, P: [21, 1.8, -4.0], off: [0, 1.6, 0], fov: 46 }, t, 36 / 30, { t }));
});
// 9. over-the-shoulder dialogue: Mom's shoulder at the frame edge, Daniel talking, +7% linear (v4 porch OTS)
add('ots', 45, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; const dp = v(20, 0.16, 4.2), mp = v(22.4, 0.16, 3.0);
  L.S('dan', dp, H.faceTo(L, dp, mp), { t, talk: 1, face: (Math.floor(t * 9) % 2) ? 'f_talk' : 'f_neutral' });
  L.S('mom', mp, H.faceTo(L, mp, dp), { t: t + 1 });
  C.applyCam(L.camera, C.shotCam({ mv: 'ots', fg: H.head(L, 'mom'), L: H.head(L, 'dan') }, t, 45 / 30, { t }));
});
// 10. top-down turntable over a crowd: e 84, yaw 18 deg while pushing (v2 inserts)
add('orbit', 36, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; const ids = ['dan', 'c31', 'c24', 'c1', 'c7', 'c33', 'c0', 'c3', 'c5'];
  ids.forEach((id, k) => { const x = 18 + (k % 3) * 1.8, z = 2.4 + Math.floor(k / 3) * 1.8; L.S(id, v(x, 0.16, z), k * 0.7, { t: t + k, cheer: id === 'dan' ? 0 : 1 }); });
  C.applyCam(L.camera, C.shotCam({ mv: 'orbit', L: [19.8, 0, 4.2], a: -70, r: 16, fov: 46 }, t, 36 / 30, { t }));
});
// 11. peril shake (v1 91.9 s "our chain was rattling": push +19%, ~7.5 Hz, jitter 7 px RMS vertical on 270x390)
add('shake', 32, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; L.S('dan', v(20, 0.16, 4.2), H.faceAz(-70), { t, scared: 1, face: 'f_terror' });
  C.applyCam(L.camera, C.shotCam({ L: [20, 1.8, 4.2], a: -70, e: 10, r: 5, push: 0.25, shake: 1, fov: 46 }, t, 32 / 30, { t }));
});
// 12. fly-through to the goal (v1 27.1 s: +266% log-scale in 1.0 s, the measured fly curve). The one eased move per video.
add('fly', 30, function (L, f, t) {
  const C = L.CAMV2, v = L.v3; L.S('dan', v(40, 0.16, 4.2), H.faceAz(-90), { t, waveR: 1, face: 'f_happy' });
  C.applyCam(L.camera, C.shotCam({ mv: 'fly', L: [40, 2.0, 4.2], a: -90, e: 6, r: 30, push: 4, fov: 46 }, t, 30 / 30, { t }));
});
// 6b. overhead whip-track on a runner (v3 93.1 s "faster than anyone")
add('followo', 36, function (L, f, t) {
  const C = L.CAMV2, v = L.v3, a = v(4, 0.16, 4.2), b = v(30, 0.16, 4.2);
  const p = C.linPath([a.x, a.y, a.z], [b.x, b.y, b.z], 0, 1.7);
  L.walk('dan', a, b, t / 1.7, t, { speed: 16, face: 'f_terror' });
  ['c31', 'c24', 'c1', 'c7'].forEach((id, k) => L.walk(id, v(14 + k * 3, 0.16, 2.6 + (k % 2) * 3), v(18 + k * 3, 0.16, 2.6 + (k % 2) * 3), t / 1.2, t + k, { speed: 9 }));
  C.applyCam(L.camera, C.shotCam({ mv: 'follow', path: p, a: 200, e: 78, r: 9, off: [0, 0.5, 0], fov: 46 }, t, 36 / 30, { t }));
});
module.exports = T;
