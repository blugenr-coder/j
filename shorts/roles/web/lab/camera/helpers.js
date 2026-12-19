// in-page helpers for tests.js (evaluated once after boot): window.H
window.H = {
  D2R: Math.PI / 180,
  faceAz: a => a * Math.PI / 180 + Math.PI,            // ry that turns a character's front toward azimuth a (deg, the camera.js convention)
  faceTo: (L, p, q) => L.face2(p, q) + Math.PI,         // ry that turns the front from p toward q
  head: (L, id) => { const ch = L.CH[id]; ch.g.updateMatrixWorld(true); const v = ch.P.Head.getWorldPosition(new L.THREE.Vector3()); return [v.x, v.y, v.z]; },
  arr: v => [v.x, v.y, v.z],
};
