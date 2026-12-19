// Lean test harness for lib/moves.js: the R6 rig code is copied verbatim from web/scene.js (loadClips, clip, rot, aim,
// spr, makeChar essentials), plus a checker ground so locomotion reads. Tests are chosen with ?test=<name>.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as M from '../../lib/moves.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 270), H = +(Q.get('h') || 480), TEST = Q.get('test') || 'run';
const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
function spr(x, f = 6, z = 0.45) {
  if (x <= 0) return 0; const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + z * w / wd * Math.sin(wd * x));
}
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('out'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9cc8f0); scene.fog = new THREE.Fog(0x9cc8f0, 30, 80);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 300);
scene.add(new THREE.HemisphereLight(0xffffff, 0x556655, 1.3));
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(8, 14, 6); sun.castShadow = true;
sun.shadow.camera.left = sun.shadow.camera.bottom = -12; sun.shadow.camera.right = sun.shadow.camera.top = 12; sun.shadow.mapSize.set(1024, 1024); scene.add(sun); scene.add(sun.target);
{ // checker ground + a wall block for the fall test
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#6fae5a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#62a050'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); gr.rotation.x = -PI / 2; gr.receiveShadow = true; scene.add(gr);
}
const PROPS = {};
// ---- rig code copied from scene.js ----
const AV_SCALE = 0.407, JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'], CLIPS = {};
const _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _e = new THREE.Euler(), _p = v3(0, 0, 0);
function loadClips(data) {
  const TR = { Torso: 'Torso', Head: 'Head', 'Left Arm': 'ArmL', 'Right Arm': 'ArmR', 'Left Leg': 'LegL', 'Right Leg': 'LegR' };
  const RJ = [-1, 0, 0, 0, 0, 1, 0, 1, 0], RS = [0, 0, 1, 0, 1, 0, -1, 0, 0], LS = [0, 0, -1, 0, 1, 0, 1, 0, 0];
  const C0 = { Torso: RJ, Head: RJ, ArmR: RS, LegR: RS, ArmL: LS, LegL: LS };
  const HIP = { LegR: v3(0.5, 0, 0), LegL: v3(-0.5, 0, 0) };
  const Mx = new THREE.Matrix4(), Mi = new THREE.Matrix4(), T = new THREE.Matrix4(), sc = v3(1, 1, 1);
  for (const [name, a] of Object.entries(data)) {
    const c = { len: a.length, loop: a.loop, times: a.times, tr: {} };
    for (const [tn, keys] of Object.entries(a.tracks)) {
      const k = TR[tn]; if (!k) continue; const r = C0[k];
      Mx.set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1); Mi.copy(Mx).transpose();
      c.tr[k] = keys.map(f => {
        T.set(f[3], f[4], f[5], f[0], f[6], f[7], f[8], f[1], f[9], f[10], f[11], f[2], 0, 0, 0, 1);
        const J = Mx.clone().multiply(T).multiply(Mi), p = v3(0, 0, 0), q = new THREE.Quaternion(); J.decompose(p, q, sc);
        if (HIP[k]) p.add(HIP[k]).sub(HIP[k].clone().applyQuaternion(q));
        return { p, q };
      });
    }
    if (c.tr.LegL) {
      let lo = 1e9, hi = -1e9; const f = v3(0, 0, 0);
      for (const k of ['LegL', 'LegR']) for (const key of c.tr[k]) { f.set(0, -2, 0).applyQuaternion(key.q).add(key.p); lo = Math.min(lo, f.z); hi = Math.max(hi, f.z); }
      c.stride = 2 * (hi - lo);
    }
    CLIPS[name] = c;
  }
}
function clip(B, name, time, w = 1, s = 1, only = null) {
  const c = CLIPS[name]; if (!c || w <= 0) return;
  const ts = c.times, n = ts.length, x = c.loop ? ((time % c.len) + c.len) % c.len : clamp(time, 0, c.len);
  let i = 0; while (i < n - 2 && ts[i + 1] <= x) i++;
  const j = Math.min(i + 1, n - 1), f = ts[j] > ts[i] ? clamp((x - ts[i]) / (ts[j] - ts[i])) : 0;
  for (const k in c.tr) {
    if (only && !only.includes(k)) continue;
    const a = c.tr[k][i], b = c.tr[k][j];
    _q.slerpQuaternions(a.q, b.q, f); _p.lerpVectors(a.p, b.p, f);
    if (s !== 1) { _q.copy(_qi.identity().slerp(_q, s)); _p.multiplyScalar(s); }
    if (w >= 1) { B[k].q.copy(_q); B[k].p.copy(_p); } else { B[k].q.slerp(_q, w); B[k].p.lerp(_p, w); }
  }
}
function rot(B, k, x, y = 0, z = 0) { if (x || y || z) { _q.setFromEuler(_e.set(x, y, z)); B[k].q.premultiply(_q); } }
function aim(B, k, x, y, z, w = 1) {
  if (w <= 0) return; const ww = Math.min(w, 1);
  _q.setFromEuler(_e.set(x, y, z)); B[k].q.slerp(_q, ww); B[k].p.multiplyScalar(1 - ww);
  if (z && (k === 'ArmR' || k === 'ArmL')) {
    const sx = k === 'ArmR' ? 0.3 : -0.3, sy = 0.1, c = Math.cos(z), s = Math.sin(z);
    B[k].p.x += (sx - (sx * c - sy * s)) * ww; B[k].p.y += (sy - (sx * s + sy * c)) * ww;
  }
}
const FACEIMG = {}; const FACE_PNG = { normal: 'neutral', neutral: 'neutral', scared: 'terror', sad: 'sad', closed: 'sleep', worried: 'worried', grin: 'grin', happy: 'happy', talk: 'talk', shock: 'shock' };
const H_ = { THREE, clip, rot, aim, spr, CLIPS };
const CH = {};
function makeChar(id, av, skin, ph = 0) {
  const inner = RBX[av].scene.clone(true), m = AVMETA[av] || { skin: [0.9, 0.75, 0.6], height: 1 };
  inner.scale.setScalar(AV_SCALE * (m.height || 1));
  const g = new THREE.Group(); g.add(inner); scene.add(g);
  const find = sfx => { let r = null; inner.traverse(n => { if (!r && n.name.endsWith(sfx)) r = n; }); return r; };
  const P = { Torso: find('_Torso_joint'), Head: find('_Head_joint'), ArmL: find('_Left_Arm_joint'), ArmR: find('_Right_Arm_joint'), LegL: find('_Left_Leg_joint'), LegR: find('_Right_Leg_joint'), HeadMesh: find('_Head') };
  inner.traverse(n => { if (n.isMesh) { n.castShadow = true; n.material = n.material.clone(); } });
  const sk = '#' + new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace);
  P.HeadMesh.material = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const ch = { id, g, P, sc: AV_SCALE * (m.height || 1), ph, base: {}, B: {}, face: null };
  for (const k of JK) { ch.base[k] = P[k].position.clone(); ch.B[k] = { q: new THREE.Quaternion(), p: v3(0, 0, 0) }; }
  const cache = {};
  ch.setFace = k => { if (ch.face === k) return; ch.face = k; if (!cache[k]) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = sk; x.fillRect(0, 0, 256, 256); const im = FACEIMG[FACE_PNG[k] || k]; if (im) x.drawImage(im, 0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; cache[k] = t; } P.HeadMesh.material.map = cache[k]; P.HeadMesh.material.needsUpdate = true; };
  ch.setFace('neutral'); CH[id] = ch; return ch;
}
function begin(ch) { for (const k of JK) { ch.B[k].q.identity(); ch.B[k].p.set(0, 0, 0); } ch.g.position.set(0, 0, 0); ch.g.quaternion.identity(); }
function write(ch) { for (const k of JK) { ch.P[k].quaternion.copy(ch.B[k].q); ch.P[k].position.copy(ch.base[k]).add(ch.B[k].p); } }
const RBX = {}, AVMETA = {};
// ---- tests: each returns { chars, frame(t) } ----
const box = (w, h, d, x, y, z, col = 0xb8b0a0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
function camLook(px, py, pz, lx, ly, lz, fov = 40) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(px, py, pz); camera.lookAt(lx, ly, lz); }
// the standard per-character step: reset, apply a move (with an optional base move), write the bones
function apply(ch, m, root) { M.applyMove(ch.B, ch.g, m, H_, 1, root); }
const TESTS = {
  run(t) { // sprint at 7 u/s, side-on, camera tracking
    const b = CH.a; begin(b);
    apply(b, M.sprint({ dist: t * 7, sc: b.sc, ph: 0.3 }), { x: t * 7, z: 0, ry: -PI / 2 });
    write(b); const cx = t * 7; camLook(cx, 1.2, 5.5, cx, 0.95, 0, 40);
  },
  jog(t) { // jog (amp 0.6) at 4.2 u/s, 3/4 front view
    const b = CH.a; begin(b);
    apply(b, M.sprint({ dist: t * 4.2, sc: b.sc, ph: 0.3, amp: 0.6 }), { x: t * 4.2, z: 0, ry: -PI / 2 });
    write(b); const cx = t * 4.2; camLook(cx + 3.5, 1.3, 4.5, cx, 0.95, 0, 40);
  },
  // a path: an L with a smoothed corner, stride locked, start and stop (top-down-ish)
  path(t) {
    const a = CH.a; begin(a);
    const pth = M.pathWalk(PATH, t, { speed: 2.4, round: 1.2, t0: 0.2 });
    apply(a, M.walkCycle({ dist: pth.dist, sc: a.sc, ph: 0, clips: CLIPS, w: pth.moving, t }), { x: pth.x, z: pth.z, ry: pth.ry });
    write(a); camLook(2.5, 10, 4.5, 2.5, 0, -2.2, 50);
  },
  jump(t) {
    const a = CH.a; begin(a); const m = M.jump(t, { t0: 0.4, h: 0.9, fwd: 1.4 });
    apply(a, m, { x: -0.7, z: 0, ry: -PI / 2 }); write(a); camLook(0, 1.3, 5.6, 0, 1.2, 0, 40);
  },
  fall(t) { // off a 2.4-high wall, 1 flip, landing on the back
    const a = CH.a; begin(a); const m = M.fall(t, { t0: 0.35, y0: 2.4, fwd: -1.6, spin: 1, land: 'back', sc: a.sc });
    apply(a, m, { x: -0.5, z: 0, y: 2.4, ry: PI / 2 }); a.setFace(m.face || 'neutral'); write(a); camLook(0.6, 2.2, 9.5, 0.6, 1.5, 0, 42);
  },
  stumble(t) {
    const a = CH.a; begin(a); const m = M.stumble(t, { t0: 0.5, speed: 2.2, ph: 0, sc: a.sc, clips: CLIPS });
    apply(a, m, { x: -1.5, z: 0, ry: -PI / 2 }); a.setFace(m.face || 'neutral'); write(a); const cx = -1.5 + m.fwd; camLook(cx, 1.2, 5, cx, 0.9, 0, 40);
  },
  crawl(t) {
    const a = CH.a; begin(a);
    apply(a, M.crawl(t, { dist: t * 0.9, sc: a.sc }), { x: -0.6 + t * 0.9, z: 0, ry: -PI / 2 });
    write(a); const cx = -0.6 + t * 0.9; camLook(cx + 2.2, 1.7, 4.6, cx, 0.4, 0, 40);
  },
  belly(t) {
    const a = CH.a; begin(a);
    apply(a, M.crawl(t, { dist: t * 0.6, sc: a.sc, belly: 1 }), { x: -0.6 + t * 0.6, z: 0, ry: -PI / 2 });
    write(a); const cx = -0.6 + t * 0.6; camLook(cx + 2.2, 1.7, 4.6, cx, 0.3, 0, 40);
  },
  kneel(t) { // kneel at 0.2, then a deep bow at 0.6 (3/4 side view)
    const a = CH.a; begin(a);
    apply(a, M.kneel(t, { t0: 0.2, bow: 1, deep: 1, bowT: 0.7 }), { x: 0, z: 0, ry: -PI / 2 - 0.5 });
    write(a); camLook(0.4, 1.3, 4.2, 0, 0.7, 0, 40);
  },
  bow(t) { // standing bow (kneel 0)
    const a = CH.a; begin(a);
    apply(a, M.kneel(t, { t0: 0.2, kneel: 0, bow: 1, deep: 0 }), { x: 0, z: 0, ry: -PI / 2 - 0.5 });
    write(a); camLook(0.4, 1.3, 4.2, 0, 0.9, 0, 40);
  },
  slump(t) {
    const a = CH.a; begin(a); const m = M.slump(t, { t0: 0.3 });
    apply(a, m, { x: 0, z: 0, ry: PI - 0.6 }); a.setFace(m.face || 'neutral'); write(a); camLook(0.3, 1.2, 4.0, 0, 0.6, 0, 40);
  },
  slumpside(t) {
    const a = CH.a; begin(a); const m = M.slump(t, { t0: 0.3, side: 0.6 });
    apply(a, m, { x: 0, z: 0, ry: 0.5 }); a.setFace(m.face || 'neutral'); write(a); camLook(0.3, 1.2, -4.0, 0, 0.6, 0, 40);
  },
  recoil(t) {
    const a = CH.a; begin(a); const m = M.recoil(t, { t0: 0.4 });
    apply(a, m, { x: 0.3, z: 0, ry: PI - 0.7 }); a.setFace(m.face || 'neutral');
    write(a); camLook(0.5, 1.3, 5.0, 0.6, 1.0, 0, 40);
  },
  point(t) {
    const a = CH.a; begin(a); const m = M.pointShout(t, { t0: 0.3, dir: [-0.6, 0.25, 1], hz: 4.5 });
    apply(a, m, { x: 0, z: 0, ry: PI - 0.5 }); a.setFace(m.face || 'neutral');
    write(a); camLook(-1.6, 1.5, 3.6, -0.5, 1.1, 0, 40);
  },
  cheer(t) {
    for (const [k, c] of Object.entries(CH)) { begin(c); const m = M.cheer(t, { t0: 0.1, ph: c.ph, jump: 1 }); apply(c, m, { x: k === 'a' ? -0.7 : 0.7, z: 0, ry: PI + (k === 'a' ? 0.2 : -0.2) }); c.setFace(m.face || 'happy'); write(c); }
    camLook(0, 1.4, 5, 0, 1.1, 0, 40);
  },
  look(t) {
    const a = CH.a; begin(a); const m = M.lookAround(t, { seed: 3, base: M.idleBase(t) });
    apply(a, m, { x: 0, z: 0, ry: PI }); a.setFace(m.face || 'worried'); write(a); camLook(0, 1.7, 2.6, 0, 1.45, 0, 40);
  },
};
const PATH = [[0, 0], [5, 0], [5, -5]];
const SETUP = { fall: () => { box(2.0, 2.4, 2, -1.2, 1.2, 0, 0xa8a8b0); }, path: () => { for (const [x, z] of PATH) box(0.2, 0.05, 0.2, x, 0.02, z, 0xff3030); } };
async function init() {
  const L = new GLTFLoader(), base = '../../../';
  for (const [f, p] of [['meta_crowd', 'av_'], ['meta_cast_v2', 'av2_']]) { const d = await (await fetch(base + 'assets/rbx/' + f + '.json')).json(); for (const [k, v] of Object.entries(d)) AVMETA[p + k] = v; }
  loadClips(await (await fetch(base + 'anims/r6.json')).json());
  for (const n of ['av2_daniel', 'av_crowd_07']) RBX[n] = await L.loadAsync(base + 'assets/rbx/' + n + '.glb');
  for (const f of ['neutral', 'terror', 'shock', 'happy', 'talk', 'worried', 'sad', 'sleep', 'grin']) { const im = new Image(); im.src = base + 'faces/' + f + '.png'; await im.decode(); FACEIMG[f] = im; }
  makeChar('a', 'av2_daniel', null, 0); makeChar('b', 'av_crowd_07', null, 0.37);
  (SETUP[TEST] || (() => { }))();
  if (!['cheer'].includes(TEST)) CH.b.g.visible = false;
  window.renderFrame = t => { TESTS[TEST](t); sun.position.set(camera.position.x + 8, 14, 6); sun.target.position.set(camera.position.x, 0, 0); renderer.render(scene, camera); };
  window.DUMP = () => { const o = []; RBX.av2_daniel.scene.traverse(n => o.push(n.name + ' p=' + n.position.toArray().map(x => x.toFixed(2)) + ' parent=' + (n.parent && n.parent.name))); return o.join('\n'); };
  window.READY = true;
}
init().catch(e => { console.error(e); window.ERR = String(e.stack || e); });
