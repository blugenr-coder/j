// "In this town, never look at the lake after dark" — three.js animation engine.
// Every frame is computed statelessly from time t, so rendering is deterministic.
// Assets come from Blender (assets/*.glb). Timing comes from build/timing.json (narration).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920);
const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);
const seg = (u, a, b) => clamp((u - a) / (b - a)); // 0..1 inside [a,b]
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
// damped spring step response, 0 -> 1 with overshoot (6 Hz, zeta 0.45: ~15% overshoot, still after ~0.2 s)
function spr(x, f = 6, z = 0.45) {
  if (x <= 0) return 0; const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + z * w / wd * Math.sin(wd * x));
}
const CUR = { i: 0, lt: 0, d: 1 };
const snap = (u, a, f, z) => spr((u - a) * CUR.d, f, z);
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------- renderer ----------
const glCanvas = document.createElement('canvas');
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const out = document.getElementById('out'); out.width = W; out.height = H;
const ctx = out.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 900);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x445544, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 160 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const warm = new THREE.PointLight(0xffb060, 0, 18, 1.6); scene.add(warm);
const red = new THREE.PointLight(0xff2020, 0, 30, 1.2); scene.add(red);

// ---------- sky ----------
function paintSky(top, mid, hor, cloud, n, seed) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(0.7, mid); gr.addColorStop(1, hor);
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024); g.fillStyle = hor; g.fillRect(0, 512, 2048, 512);
  const r = rng(seed);
  for (let i = 0; i < n; i++) { // soft cumulus: clusters of blurred puffs, lit from below
    const cx = r() * 2048, cy = 180 + r() * 300, w = 80 + r() * 220;
    for (let k = 0; k < 9; k++) {
      const x = cx + (r() - 0.5) * w * 1.6, y = cy + (r() - 0.5) * w * 0.35, rad = w * (0.25 + r() * 0.3);
      const rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, cloud[0]); rg.addColorStop(0.6, cloud[1]); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, rad, rad * 0.55, 0, 0, 2 * PI); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SKIES = {
  day: paintSky('#5d8fd0', '#9cc0e8', '#f7cf98', ['rgba(255,244,228,0.95)', 'rgba(255,214,170,0.55)'], 46, 1),
  dusk: paintSky('#2d2a5a', '#b0607a', '#f6a25c', ['rgba(255,190,150,0.8)', 'rgba(200,110,120,0.4)'], 36, 2),
  night: paintSky('#03060f', '#0c1630', '#1e2c4e', ['rgba(60,75,110,0.5)', 'rgba(30,40,70,0.25)'], 24, 3),
  fog: paintSky('#8e98a2', '#b4bec6', '#c8cfd4', ['rgba(220,226,230,0.6)', 'rgba(200,206,210,0.3)'], 30, 4),
};
const skyMat = new THREE.MeshBasicMaterial({ map: SKIES.day, side: THREE.BackSide, depthWrite: false, fog: false });
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), skyMat); scene.add(sky);
const stars = (() => {
  const r = rng(7), pts = [];
  for (let i = 0; i < 900; i++) { const a = r() * PI * 2, b = r() * 0.5 * PI; pts.push(Math.cos(a) * Math.cos(b) * 450, Math.sin(b) * 450 + 10, Math.sin(a) * Math.cos(b) * 450); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false }));
})(); scene.add(stars);
const moon = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf4f1dc, fog: false }));
moon.position.set(-120, 170, -380); scene.add(moon);

const LOOKS = {
  day: { sky: 'day', fog: [0xf2d2a8, 70, 300], hemi: [0xffeedd, 0x6a5a40, 1.25], sun: [0xffd6a8, 3.2, v3(40, 32, 30)], exp: 1.0, night: false, water: 0x9fb0b4 },
  night: { sky: 'night', fog: [0x18243e, 35, 170], hemi: [0x7090d0, 0x202030, 1.15], sun: [0xa8c0ff, 1.7, v3(-30, 50, -40)], exp: 1.25, night: true, water: 0xb0bccc },
  dusk: { sky: 'dusk', fog: [0x6b4a5a, 40, 200], hemi: [0xffd0b0, 0x302030, 0.8], sun: [0xffa070, 1.6, v3(-50, 18, -40)], exp: 1.0, night: false, water: 0x7a7080 },
  fog: { sky: 'fog', fog: [0xb0bac0, 6, 55], hemi: [0xdde4ea, 0x667066, 1.1], sun: [0xffffff, 0.6, v3(20, 40, 20)], exp: 1.0, night: false, water: 0x8a9498 },
  indoor: { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x90a0d0, 0x302418, 1.0], sun: [0x9ab4ff, 0.8, v3(-10, 40, 30)], exp: 1.3, night: true, water: 0xb0bccc },
  office: { sky: 'day', fog: [0x000000, 200, 600], hemi: [0xfff0dc, 0x503828, 1.15], sun: [0xffd6a8, 1.4, v3(20, 40, 30)], exp: 1.0, night: false, water: 0x8fa3a8 },
};
let curLook = null;
function look(name, focus = v3(0, 0, 0)) {
  const L = LOOKS[name]; curLook = L;
  skyMat.map = SKIES[L.sky]; skyMat.needsUpdate = true;
  scene.fog = new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]);
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
  sun.color.set(L.sun[0]); sun.intensity = L.sun[1];
  sun.position.copy(focus).add(L.sun[2]); sun.target.position.copy(focus);
  renderer.toneMappingExposure = L.exp; stars.visible = moon.visible = L.night;
  water.material.uniforms.color.value.set(L.water);
  setWindows(L.night ? 1 : 0);
  warm.intensity = 0; red.intensity = 0;
}

// ---------- textures drawn in code ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const TL = new THREE.TextureLoader();
function tex(file, rx, ry, tint) {
  const t = TL.load(file); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function planks(base, seed) { // procedural wood floor
  return canvasTex(512, 512, (g, w, h) => { const r = rng(seed); for (let i = 0; i < 8; i++) { const c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.08); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, i * 64, w, 64);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, i * 64, w, 3); const off = r() * w; g.fillRect(off, i * 64, 3, 64);
    for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, i * 64 + 10 + r() * 44, w, 2); } } });
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
const FACES = {};
const FACE_PNG = { normal: 'neutral', blank: 'blank', scared: 'terror', sad: 'sad', closed: 'sleep', smile: 'evil', worried: 'worried', grin: 'grin', happy: 'happy', talk: 'talk', shock: 'shock' };
async function loadFaces() {
  const L = new THREE.TextureLoader();
  await Promise.all(Object.entries(FACE_PNG).map(async ([k, f]) => { const t = await L.loadAsync(`../faces/${f}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; FACES[k] = t; }));
}
function face(kind) {
  if (FACES[kind]) return FACES[kind];
  return FACES[kind] = canvasTex(256, 256, (g) => {
    g.fillStyle = '#111'; g.strokeStyle = '#111'; g.lineCap = 'round'; g.lineWidth = 12;
    const eyes = (h = 46, w = 26) => { rr(g, 70, 96 - h / 2, w, h, 13); rr(g, 160, 96 - h / 2, w, h, 13); };
    if (kind === 'normal') { eyes(); g.beginPath(); g.arc(128, 150, 40, 0.15 * PI, 0.85 * PI); g.stroke(); }
    if (kind === 'blank') { eyes(); g.beginPath(); g.moveTo(98, 175); g.lineTo(158, 175); g.stroke(); }
    if (kind === 'scared') { eyes(56, 30); g.fillStyle = '#fff'; g.fillRect(76, 80, 9, 9); g.fillRect(166, 80, 9, 9); g.fillStyle = '#111'; g.beginPath(); g.ellipse(128, 180, 20, 26, 0, 0, 2 * PI); g.fill(); g.lineWidth = 8; g.beginPath(); g.moveTo(60, 50); g.lineTo(100, 62); g.moveTo(196, 50); g.lineTo(156, 62); g.stroke(); }
    if (kind === 'sad') { eyes(40, 24); g.beginPath(); g.arc(128, 200, 34, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'closed') { g.beginPath(); g.moveTo(66, 100); g.lineTo(100, 100); g.moveTo(156, 100); g.lineTo(190, 100); g.stroke(); g.beginPath(); g.arc(128, 160, 22, 0.2 * PI, 0.8 * PI); g.stroke(); }
    if (kind === 'smile') { eyes(40, 26); g.beginPath(); g.moveTo(54, 140); g.quadraticCurveTo(128, 236, 202, 140); g.quadraticCurveTo(128, 180, 54, 140); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) g.fillRect(74 + i * 16, 150 + Math.sin(i / 6 * PI) * 14, 10, 14); }
    if (kind === 'black') { g.beginPath(); g.ellipse(84, 100, 30, 40, 0, 0, 2 * PI); g.ellipse(172, 100, 30, 40, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.moveTo(54, 160); g.quadraticCurveTo(128, 230, 202, 160); g.stroke(); }
    if (kind === 'hollow') { g.beginPath(); g.ellipse(84, 100, 26, 36, 0, 0, 2 * PI); g.ellipse(172, 100, 26, 36, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(128, 182, 16, 24, 0, 0, 2 * PI); g.fill(); }
  });
}

// ---------- world ----------
const G = {}; // loaded GLBs
const world = new THREE.Group(); scene.add(world);
const LAKE = v3(0, 0, -22), LR = 16;
let water;
const windowMats = [];
function setWindows(k) { windowMats.forEach(m => { m.emissive.set(0xffc060); m.emissiveIntensity = k * 1.6; }); }
function std(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o }); }
function addBox(parent, size, pos, mat, rot = [0, 0, 0]) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat); m.position.set(...pos); m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
function place(name, pos, ry = 0, s = 1, recolor = null) {
  const o = (G[name] || RBX[name]).scene.clone(true);
  if (name === 'm_pine') o.traverse(n => { if (n.isMesh) { const c = n.material.color; if (c.r > 0.75 && c.g > 0.75 && c.b > 0.75) { n.material = n.material.clone(); n.material.color.setHex(0x3f7a3a); } } }); o.position.copy(pos); o.rotation.y = ry; o.scale.setScalar(s);
  o.traverse(n => {
    if (!n.isMesh) return; n.castShadow = n.receiveShadow = true; n.material = n.material.clone();
    if (recolor && recolor[n.material.name]) n.material.color.set(recolor[n.material.name]);
    if (n.material.name === 'Window' || n.material.name === 'LampGlass' || /glass|neon/i.test(n.material.name) || /_glass|_neon/.test(n.name)) windowMats.push(n.material);
  });
  world.add(o); return o;
}

function buildOutdoor() {
  // ground with a hole for the lake
  const sh = new THREE.Shape(); sh.moveTo(-200, -200); sh.lineTo(200, -200); sh.lineTo(200, 200); sh.lineTo(-200, 200);
  const hole = new THREE.Path(); hole.absarc(LAKE.x, -LAKE.z, LR + 0.6, 0, 2 * PI, true); sh.holes.push(hole);
  const gtex = tex('../textures/grass_col.jpg', 0.12, 0.12);
  const ground = new THREE.Mesh(new THREE.ShapeGeometry(sh, 64), new THREE.MeshStandardMaterial({ map: gtex, color: 0x9fbf78, roughness: 1 }));
  ground.rotation.x = -PI / 2; ground.receiveShadow = true; world.add(ground);
  const sand = new THREE.Mesh(new THREE.RingGeometry(LR - 0.2, LR + 1.8, 96), std(0xd8c690, { roughness: 1 }));
  sand.rotation.x = -PI / 2; sand.position.set(LAKE.x, 0.015, LAKE.z); sand.receiveShadow = true; world.add(sand);
  water = new Reflector(new THREE.CircleGeometry(LR + 0.3, 96), { textureWidth: W / 2, textureHeight: H / 2, color: 0x8fa3a8, clipBias: 0.003 });
  water.rotation.x = -PI / 2; water.position.set(LAKE.x, 0.03, LAKE.z); world.add(water);
  hookReflector(water);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(160, 4), new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 40, 1), color: 0x9a9690, roughness: 1 }));
  road.rotation.x = -PI / 2; road.position.set(0, 0.02, 4); road.receiveShadow = true; world.add(road);
  for (const z of [1.3, 6.7]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(160, 0.16, 1.5), new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', 60, 0.6), color: 0xd8d2c8, roughness: 1 })); sw.position.set(0, 0.08, z); sw.receiveShadow = true; world.add(sw); }
  // houses: Roblox Creator Store free model "Small House", fronts facing the lake
  const HX = [-44, -31, -5, 8, 21, 34, 47];
  HX.forEach((x, i) => { place('m_house_small', v3(x, 0, 13), 0, 0.36); });
  [-24, -10, 4, 18, 32].forEach(x => place('m_house_small', v3(x, 0, 30), 0, 0.36));
  place('townhall', v3(-17, 0, 15), PI, 1.6);
  place('m_house_small', v3(14.5, 0, -1.2), PI * 0.02, 0.24); // inspector's office
  HX.forEach((x, i) => {
    place('m_fence', v3(x - 4.2, 0, 8.6), 0, 0.3); place('m_fence', v3(x + 4.2, 0, 8.6), 0, 0.3);
    place(i % 2 ? 'm_bush' : 'm_flower_bush', v3(x - 5.4, 0, 10.2), i, 0.32);
    place('m_mailbox', v3(x + 2.0, 0, 8.4), PI, 0.36);
  });
  // dock in front of the office
  const dock = new THREE.Group(); world.add(dock);
  addBox(dock, [1.8, 0.2, 7], [13, 0.35, -7.5], std(0x7a5534));
  for (const z of [-5, -8, -10.8]) for (const x of [12.2, 13.8]) addBox(dock, [0.25, 1.2, 0.25], [x, -0.1, z], std(0x5a3d22));
  place('bridge', v3(-6, 0, -13), 0, 1);
  for (let x = -40; x <= 40; x += 10) place('m_lamp', v3(x, 0, 1.0), PI / 2, 0.28);
  for (const x of [-12, 10]) place('m_bench', v3(x, 0, -4.4), PI, 0.36);
  place('m_trash', v3(-9, 0, -4.2), 0, 0.36); place('m_picnic', v3(20, 0, -6), 0.4, 0.34);
  const r = rng(3);
  for (let i = 0; i < 60; i++) {
    const a = r() * PI * 2, d = LR + 4 + r() * 22; const p = v3(LAKE.x + Math.cos(a) * d, 0, LAKE.z + Math.sin(a) * d);
    if (p.z > -9 && Math.abs(p.x) < 30) continue; // keep the town shore open
    place('m_pine', p, r() * PI, 0.2 + r() * 0.1);
  }
  for (let i = 0; i < 18; i++) { const x = -60 + i * 7 + r() * 3; if (Math.abs(x) < 46) continue; place('m_pine', v3(x, 0, 8 + r() * 25), r() * 3, 0.22 + r() * 0.1); }
  for (let i = 0; i < 10; i++) { const a = PI * 0.2 + r() * PI * 0.6; place('rock', v3(LAKE.x + Math.cos(a) * (LR + 1), 0, LAKE.z - Math.sin(a) * (LR + 1)), r() * 3, 0.6 + r() * 0.8); }
  // shoes on the shore (Sophie)
  shoes = new THREE.Group(); world.add(shoes);
  addBox(shoes, [0.28, 0.18, 0.5], [2.6, 0.12, -6.4], std(0xff6fae), [0, 0.3, 0]);
  addBox(shoes, [0.28, 0.18, 0.5], [3.1, 0.12, -6.3], std(0xff6fae), [0, -0.2, 0]);
  // festival banners, hidden until the festival
  banners = new THREE.Group(); world.add(banners);
  for (let i = 0; i < 14; i++) addBox(banners, [0.6, 0.8, 0.05], [-26 + i * 4, 4.2 - Math.sin(i / 13 * PI) * 0.6, 2.2], std([0xe23b3b, 0xffd23f, 0x3b8de2][i % 3], { emissive: 0x221100 }));
  // the note the father holds under the water (drawn upside-down: it reads right way up in the reflection)
  note = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide, map: canvasTex(512, 280, (g, w, h) => {
      g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2); g.rotate(PI); g.fillStyle = '#7a0a0a';
      g.font = '900 58px Cap'; g.textAlign = 'center'; g.fillText("DON'T LET THEM", 0, -18); g.fillText('RING THE BELL', 0, 56);
    })
  }));
  note.userData = { reflOnly: true, active: false }; note.visible = false; world.add(note); tagged.push(note);
}
let shoes, banners, note;

// ---------- interiors (far away from the town) ----------
const BED = v3(300, 0, 0), HALL = v3(340, 0, 0), OFF = v3(380, 0, 0);
let porchLight, curtainL, curtainR, hallCurtL, hallCurtR, frontDoor, handbell, mirror, mirrorWet, photo1Mat, photo2Mat, calendar, bellTower;
function room(o, wallCol, floorCol, wx) {
  const g = new THREE.Group(); g.position.copy(o); world.add(g);
  addBox(g, [12, 0.2, 10], [0, -0.1, 0], new THREE.MeshStandardMaterial({ map: planks(floorCol, floorCol % 97), roughness: 0.7 }));
  const ww = 2.4, wy0 = 1.4, wy1 = 3.6;
  if (wx === undefined) addBox(g, [12, 6, 0.3], [0, 3, -4.6], std(wallCol));
  else {
    const m = std(wallCol), l = wx - ww / 2 + 6, r = 6 - (wx + ww / 2);
    addBox(g, [l, 6, 0.3], [-6 + l / 2, 3, -4.6], m); addBox(g, [r, 6, 0.3], [6 - r / 2, 3, -4.6], m);
    addBox(g, [ww, wy0, 0.3], [wx, wy0 / 2, -4.6], m); addBox(g, [ww, 6 - wy1, 0.3], [wx, (6 + wy1) / 2, -4.6], m);
  }
  addBox(g, [0.3, 6, 10], [-5.6, 3, 0], std(wallCol));
  addBox(g, [0.3, 6, 10], [5.6, 3, 0], std(wallCol));
  addBox(g, [12, 0.3, 10], [0, 6, 0], std(0xf0ece4));
  return g;
}
function windowIn(g, x, y, w, h) { // frame bars around the opening (2.4 x 2.2, centre y 2.5)
  const m = std(0xf4f4f4);
  addBox(g, [2.7, 0.18, 0.4], [x, 1.35, -4.55], m); addBox(g, [2.7, 0.18, 0.4], [x, 3.65, -4.55], m);
  addBox(g, [0.16, 2.4, 0.4], [x - 1.27, 2.5, -4.55], m); addBox(g, [0.16, 2.4, 0.4], [x + 1.27, 2.5, -4.55], m);
}
function outsideBackdrop(g, x) { // night garden seen through a window
  addBox(g, [16, 0.2, 10], [x, 0.6, -10], std(0x2f5a30));
  addBox(g, [40, 20, 0.3], [x, 6, -16], new THREE.MeshBasicMaterial({ color: 0x0f1c3a }));
  const moonL = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshBasicMaterial({ color: 0xf4f1dc })); moonL.position.set(x + 4, 7, -15.8); g.add(moonL);
}
function buildInteriors() {
  // bedroom
  const b = room(BED, 0x8fb2d6, 0x9a6b42, 1.5);
  windowIn(b, 1.5); outsideBackdrop(b, 1.5);
  place('m_bookshelf', v3(BED.x - 5.0, 0, 2.6), PI / 2, 0.33); place('m_clock', v3(BED.x - 5.4, 3.6, -1), PI / 2, 0.4);
  curtainL = addBox(b, [1.4, 2.6, 0.12], [0.8, 2.5, -4.3], std(0x3f5fa0));
  curtainR = addBox(b, [1.4, 2.6, 0.12], [2.2, 2.5, -4.3], std(0x3f5fa0));
  addBox(b, [2.6, 0.7, 4], [-3.4, 0.35, -2.4], std(0x6b4a2b));
  addBox(b, [2.4, 0.3, 3.2], [-3.4, 0.85, -2.0], std(0x2f6fde)); // blanket
  addBox(b, [1.6, 0.35, 0.8], [-3.4, 0.9, -3.9], std(0xffffff)); // pillow
  addBox(b, [0.1, 2.9, 1.9], [5.42, 2.4, 1.2], std(0x4a3020)); // mirror frame
  mirror = new Reflector(new THREE.PlaneGeometry(1.6, 2.6), { textureWidth: 512, textureHeight: 832, color: 0xb8c4cc, clipBias: 0.003 });
  mirror.position.set(BED.x + 5.36, 2.4, 1.2); mirror.rotation.y = -PI / 2; world.add(mirror); hookReflector(mirror);
  mirrorWet = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshStandardMaterial({
    transparent: true, roughness: 0.05, metalness: 0.2, map: canvasTex(256, 416, (g, w, h) => {
      const r = rng(11); g.fillStyle = 'rgba(40,90,140,0.25)'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const x = r() * w, l = 40 + r() * 300; g.fillStyle = 'rgba(150,200,255,0.55)'; g.fillRect(x, 0, 4 + r() * 6, l); g.beginPath(); g.arc(x + 4, l, 7, 0, 2 * PI); g.fill(); }
    })
  }));
  mirrorWet.position.set(BED.x + 5.33, 2.4, 1.2); mirrorWet.rotation.y = -PI / 2; world.add(mirrorWet);
  // hallway with the front door
  const h = room(HALL, 0xd9c7a6, 0x7a5534, 2.2);
  frontDoor = addBox(h, [1.5, 2.8, 0.2], [-1, 1.4, -4.4], std(0x5a321a));
  addBox(frontDoor, [0.15, 0.15, 0.15], [0.5, 0, 0.15], std(0xd8b040, { metalness: 0.8, roughness: 0.3 }));
  windowIn(h, 2.2);
  hallCurtL = addBox(h, [1.4, 2.6, 0.1], [1.5, 2.5, -4.25], std(0x8a2b2b));
  hallCurtR = addBox(h, [1.4, 2.6, 0.1], [2.9, 2.5, -4.25], std(0x8a2b2b));
  addBox(h, [1.2, 1.0, 0.8], [-4.2, 0.5, -3.6], std(0x6b4a2b)); // side table
  handbell = place('handbell', v3(HALL.x - 4.2, 1.0, -3.6), 0, 1.0);
  for (let i = 0; i < 8; i++) addBox(h, [2, 0.35, 0.7], [-4.4, 0.18 + i * 0.35, 1 + i * 0.6 - 4.2 + 3.5], std(0x8a6a4a));
  // the porch outside the hall window (Sophie stands here)
  const p = new THREE.Group(); p.position.copy(HALL); world.add(p);
  addBox(p, [14, 0.2, 8], [0, -0.1, -9], std(0x3f7a3a));
  addBox(p, [6, 0.3, 3], [0.5, 0.05, -6.3], std(0x8a7a6a));
  addBox(p, [30, 14, 0.3], [0, 4, -14], new THREE.MeshBasicMaterial({ color: 0x0f1c3a }));
  porchLight = new THREE.PointLight(0x9ab4ff, 0, 9, 1.2); porchLight.position.set(HALL.x + 2.2, 3.5, -5.2); world.add(porchLight);
  // mayor's office
  const o = room(OFF, 0xc9b48a, 0x6b4a2b);
  addBox(o, [3.6, 1.1, 1.6], [0, 0.55, -2.2], std(0x5a3a1e));
  place('m_bookshelf', v3(OFF.x - 4.6, 0, -3.9), 0, 0.33); place('m_clock', v3(OFF.x, 4.6, -4.4), -PI / 2, 0.45);
  const f1 = place('frame', v3(OFF.x - 2.2, 3.0, -4.38), 0, 1.25), f2 = place('frame', v3(OFF.x + 2.2, 3.0, -4.38), 0, 1.25);
  f1.traverse(n => { if (n.isMesh && n.material.name === 'Photo') { photo1Mat = n.material = new THREE.MeshBasicMaterial(); } });
  f2.traverse(n => { if (n.isMesh && n.material.name === 'Photo') { photo2Mat = n.material = new THREE.MeshBasicMaterial(); } });
  // glTF planes face +Y in Blender -> rotate handled by export; ensure photo faces the room
  calendar = addBox(o, [1.4, 1.8, 0.05], [4.2, 2.8, -4.42], new THREE.MeshBasicMaterial({
    map: canvasTex(280, 360, (g, w, hh) => {
      g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, hh); g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 60);
      g.fillStyle = '#fff'; g.font = '900 34px Cap'; g.textAlign = 'center'; g.fillText('OCTOBER', w / 2, 44);
      g.fillStyle = '#333'; g.font = '700 20px Cap';
      for (let i = 0; i < 31; i++) g.fillText(String(i + 1), 26 + (i % 7) * 38, 100 + Math.floor(i / 7) * 52);
      g.strokeStyle = '#d00'; g.lineWidth = 5; g.beginPath(); g.arc(26 + 3 * 38, 100 + 3 * 52 - 7, 22, 0, 2 * PI); g.stroke();
      g.fillStyle = '#d00'; g.font = '900 22px Cap'; g.fillText('LAKE FESTIVAL', w / 2, 345);
    })
  }));
}

// reflections: objects tagged reflOnly appear only in mirrors/water, noRefl never do
const tagged = [];
function hookReflector(r) {
  const orig = r.onBeforeRender;
  r.onBeforeRender = function (...a) {
    const saved = tagged.map(o => o.visible);
    tagged.forEach(o => { if (o.userData.reflOnly) o.visible = o.userData.active; else if (o.userData.noRefl) o.visible = false; });
    orig.apply(this, a);
    tagged.forEach((o, i) => o.visible = saved[i]);
  };
}

// ---------- characters ----------
const CH = {}; const allChars = [];
const RBX = {}; let RMETA = {};
const AV_SCALE = 0.407; // studs -> scene units
const HEADS = {};
function headTex(skin, kind) {
  const key = skin + kind; if (HEADS[key]) return HEADS[key];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = skin; g.fillRect(0, 0, 256, 256); g.drawImage(face(kind).image, 0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return HEADS[key] = t;
}
function makeChar(id, o) {
  const inner = RBX['av_' + o.av].scene.clone(true);
  const m = RMETA[o.av] || { skin: [0.9, 0.75, 0.6], height: 1 }; inner.scale.setScalar(AV_SCALE * (m.height || 1));
  const g = new THREE.Group(); g.add(inner);
  const find = sfx => { let r = null; inner.traverse(n => { if (!r && n.name.endsWith(sfx)) r = n; }); return r; };
  const P = { Torso: find('_Torso_joint'), Head: find('_Head_joint'), ArmL: find('_Left_Arm_joint'), ArmR: find('_Right_Arm_joint'), LegL: find('_Left_Leg_joint'), LegR: find('_Right_Leg_joint'), HeadMesh: find('_Head') };
  const skin = '#' + new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace);
  inner.traverse(n => {
    if (!n.isMesh) return; n.castShadow = n.receiveShadow = true; n.material = n.material.clone();
    if (o.pale) { n.material.color = new THREE.Color(0xaabccc); n.material.emissive = new THREE.Color(0x1c2a38); }
  });
  P.HeadMesh.material = new THREE.MeshStandardMaterial({ roughness: 0.6, color: o.pale ? 0xb8c6d2 : 0xffffff, emissive: o.pale ? 0x1c2a38 : 0x000000 });
  const ch = { id, g, P, o, face: null };
  ch.setFace = k => { if (ch.face !== k) { P.HeadMesh.material.map = headTex(o.pale ? '#c8d4de' : skin, k); P.HeadMesh.material.needsUpdate = true; ch.face = k; } };
  ch.setFace(o.face || 'normal');
  g.visible = false; g.userData = { active: false }; world.add(g); tagged.push(g); allChars.push(ch);
  if (o.reflOnly) g.userData.reflOnly = true;
  CH[id] = ch; return ch;
}
function resetChar(ch) {
  const P = ch.P; ch.g.visible = false; ch.g.userData.active = false; ch.g.userData.noRefl = false;
  ch.g.position.set(0, 0, 0); ch.g.rotation.set(0, 0, 0); ch.g.scale.setScalar(1);
  for (const k of ['LegL', 'LegR', 'ArmL', 'ArmR', 'Head', 'Torso']) P[k].rotation.set(0, 0, 0);
  ch.setFace(ch.o.face || 'normal'); setOpacity(ch, 1);
}
function setOpacity(ch, a) {
  if (ch._op === a) return; ch._op = a;
  ch.g.traverse(n => { if (n.isMesh) { n.material.transparent = a < 1; n.material.opacity = a; n.material.depthWrite = a >= 1; } });
}
// show a character: pos, facing angle, pose options
function S(id, pos, ry = 0, p = {}) {
  const ch = CH[id]; ch.g.visible = !ch.o.reflOnly; ch.g.userData.active = true;
  ch.g.position.copy(pos); ch.g.rotation.y = ry;
  if (p.face) ch.setFace(p.face);
  if (p.noRefl) ch.g.userData.noRefl = true;
  pose(ch, p); return ch;
}
function face2(from, to) { return Math.atan2(to.x - from.x, to.z - from.z); }
function pose(ch, p) {
  const P = ch.P, t = p.t || 0;
  const breathe = Math.sin(t * 2.2 + ch.id.length) * 0.03;
  P.Torso.rotation.x = 0; P.Head.rotation.x = breathe + (p.headX || 0); P.Head.rotation.y = p.headY || 0;
  P.ArmL.rotation.z = -0.06 - breathe; P.ArmR.rotation.z = 0.06 + breathe;
  if (p.walk !== undefined) {
    const a = p.amp ?? 0.75, s = Math.sin(p.walk);
    P.LegL.rotation.x = s * a; P.LegR.rotation.x = -s * a; P.ArmL.rotation.x = -s * a * 0.9; P.ArmR.rotation.x = s * a * 0.9;
    ch.g.position.y += Math.abs(Math.cos(p.walk)) * 0.08 * a;
  }
  if (p.waveR) { P.ArmR.rotation.z = 2.7 * p.waveR + Math.sin(t * 11) * 0.35 * p.waveR; P.ArmR.rotation.x = 0; }
  if (p.waveL) { P.ArmL.rotation.z = -2.7 * p.waveL - Math.sin(t * 11) * 0.35 * p.waveL; P.ArmL.rotation.x = 0; }
  if (p.armsUp) { P.ArmL.rotation.z = -2.8 * p.armsUp; P.ArmR.rotation.z = 2.8 * p.armsUp; }
  if (p.reach) { P.ArmL.rotation.x = -2.6 * p.reach; P.ArmR.rotation.x = -2.6 * p.reach; P.ArmL.rotation.z = 0.15; P.ArmR.rotation.z = -0.15; }
  if (p.point) { P.ArmR.rotation.x = -1.55 * p.point; }
  if (p.hold) { P.ArmL.rotation.x = -1.2 * p.hold; P.ArmR.rotation.x = -1.2 * p.hold; }
  if (p.ring) { P.ArmR.rotation.z = 1.7 + Math.sin(t * 22) * 0.3; P.ArmR.rotation.x = -0.5; }
  if (p.knock) { P.ArmR.rotation.x = -1.7 + Math.max(0, Math.sin(t * 9)) * 0.5; }
  if (p.cower) { P.Torso.rotation.x = 0; P.ArmL.rotation.x = -2.2; P.ArmR.rotation.x = -2.2; P.ArmL.rotation.z = 0.5; P.ArmR.rotation.z = -0.5; P.Head.rotation.x = 0.25; }
  if (p.talk) { P.Head.rotation.x += Math.sin(t * 9) * 0.04; P.ArmR.rotation.x = -0.4 - Math.sin(t * 3) * 0.25; }
  if (p.float) ch.g.position.y += p.float + Math.sin(t * 2) * 0.08;
  if (p.lie) { ch.g.rotation.x = -PI / 2; }
}
function walk(id, a, b, u, t, o = {}) {
  const pos = a.clone().lerp(b, u); return S(id, pos, face2(a, b), { walk: t * (o.speed || 9), amp: o.amp ?? 0.75, t, ...o });
}

const EXTRAS = ['grandma', 'gary', 'fogg', 'doctor', 'dex', 'ben', 'lunchlady', 'ivy', 'remy', 'red', 'pizza_guy', 'rosa', 'tess', 'teacher', 'skye', 'zoe'];
function buildCast() {
  makeChar('dan', { av: 'daniel' });
  makeChar('danT', { av: 'daniel', reflOnly: true, face: 'smile' });
  makeChar('danI', { av: 'daniel', face: 'smile' }); // the impostor
  makeChar('dad', { av: 'dad' });
  makeChar('dadT', { av: 'dad', reflOnly: true, face: 'smile' });
  makeChar('dadU', { av: 'dad', reflOnly: true, face: 'sad' }); // dad under the water
  makeChar('mayor', { av: 'mayor' });
  makeChar('sophie', { av: 'sophie' });
  makeChar('sophieT', { av: 'sophie', reflOnly: true, face: 'blank' });
  makeChar('ghost', { av: 'teacher', pale: true, face: 'hollow', reflOnly: true });
  makeChar('mom', { av: 'mom' });
  makeChar('friend', { av: 'friend' });
  for (let i = 0; i < 18; i++) {
    const o = { av: EXTRAS[i % EXTRAS.length] };
    makeChar('c' + i, o);
    makeChar('p' + i, { ...o, pale: true, face: 'black' }); // their reflections, climbing out
    makeChar('r' + i, { ...o, reflOnly: true, face: 'black' }); // reflection-only copies for the final shot
  }
  dog = new THREE.Group(); const dm = std(0xc8873a);
  addBox(dog, [0.5, 0.45, 1.0], [0, 0.6, 0], dm); addBox(dog, [0.45, 0.45, 0.45], [0, 0.95, 0.6], dm);
  addBox(dog, [0.12, 0.2, 0.12], [-0.15, 1.25, 0.55], std(0x6a4420)); addBox(dog, [0.12, 0.2, 0.12], [0.15, 1.25, 0.55], std(0x6a4420));
  for (const [x, z] of [[-.17, .35], [.17, .35], [-.17, -.35], [.17, -.35]]) addBox(dog, [0.14, 0.4, 0.14], [x, 0.2, z], dm);
  addBox(dog, [0.08, 0.08, 0.4], [0, 0.85, -0.6], dm, [0.6, 0, 0]);
  addBox(dog, [0.3, 0.1, 0.06], [0, 0.95, 0.84], new THREE.MeshBasicMaterial({ color: 0x111111 }));
  world.add(dog);
}
let dog;

// ---------- the old photographs (rendered from the 3D town, then aged) ----------
function bakePhoto(stage, camPos, camLook) {
  const rt = new THREE.WebGLRenderTarget(768, 520);
  allChars.forEach(resetChar); stage();
  look('day', LAKE);
  const pc = new THREE.PerspectiveCamera(42, 768 / 520, 0.1, 600); pc.position.copy(camPos); pc.lookAt(camLook);
  renderer.setRenderTarget(rt); renderer.render(scene, pc); renderer.setRenderTarget(null);
  const px = new Uint8Array(768 * 520 * 4); renderer.readRenderTargetPixels(rt, 0, 0, 768, 520, px);
  return canvasTex(768, 520, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((h - 1 - y) * w + x) * 4, o = (y * w + x) * 4;
      const l = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
      const n = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 * 0.06;
      const v = clamp(Math.pow(clamp(l), 0.45) * 1.1 + n - 0.03);
      img.data[o] = 255 * v * 1.0 + 20; img.data[o + 1] = 230 * v + 10; img.data[o + 2] = 180 * v; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const vg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,20,0,0.75)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
  });
}
function bakePhotos() {
  photo1Mat.map = bakePhoto(() => {
    for (let i = 0; i < 16; i++) S('c' + i, v3(-9 + (i % 8) * 2.3, 0, -4.2 - Math.floor(i / 8) * 1.4), PI + (i % 2 ? 0.5 : -0.5), { headY: i % 2 ? 0.9 : -0.9 });
    S('mayor', v3(9.5, 0, -4.5), PI * 0.6, { headY: 1 });
    S('sophie', v3(0, 0, -9.0), 0, { face: 'blank' }); // in the water, facing the camera
  }, v3(0, 3.2, -15), v3(0, 1.2, -4));
  photo1Mat.map.flipY = false; photo1Mat.needsUpdate = true;
  photo2Mat.map = bakePhoto(() => {
    S('dad', v3(13, 0.45, -9.5), 0.5, { hold: 0.6 });
    S('dadT', v3(13, 0.45, -9.5), 0.5, { hold: 0.6, face: 'smile' });
  }, v3(9.5, 2.0, -14.5), v3(13, 0.2, -8.5));
  photo2Mat.map.flipY = false; photo2Mat.needsUpdate = true;
}

// ---------- camera ----------
const NOANGLE = new Set([1, 3, 4, 6, 19, 20, 22, 27, 32]);
const NOVAR = new Set([0, 11, 17, 19, 26]), PUSHONLY = new Set([7, 8, 13, 14, 15, 22, 28]);
// Camera grammar measured on the reference (124 shots, frame-to-frame feature tracking):
// cuts every ~1.3 s; 77% constant-speed push-ins (median +7% image zoom, often 10-20%),
// ~18% lateral pans with a slight roll, ~8% slow pull-outs, rare crash-zooms; motion is
// linear through the shot (half of it done at 49% of the time), almost no shake.
function hash(a, b) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
function cam(p0, p1, l0, l1, u, fov = 50, shake = 0, t = 0) {
  const e = clamp(u);
  camera.position.copy(p0).lerp(p1, e);
  const L = l0.clone().lerp(l1, e);
  const n = Math.max(1, Math.round(CUR.d / 1.3)), sd = CUR.d / n, k = Math.min(n - 1, Math.floor(CUR.lt / sd)), tau = (CUR.lt - k * sd) / sd;
  const off = camera.position.clone().sub(L), dist = off.length();
  // framing per sub-shot: authored, closer, low angle (looking up), high angle (looking down)
  let v = NOVAR.has(CUR.i) || k === 0 ? 0 : 1 + Math.floor(hash(CUR.i, k) * 3);
  if ((PUSHONLY.has(CUR.i) || NOANGLE.has(CUR.i) || L.x > 200) && v > 1) v = 1; // angle changes only in the open town
  const right = v3(0, 1, 0).cross(off).normalize();
  if (v === 1) off.multiplyScalar(0.62);
  if (v === 2) { off.y = Math.max(0.35 - L.y, off.y * 0.2); off.multiplyScalar(0.72); off.addScaledVector(right, dist * 0.1 * (k % 2 ? 1 : -1)); }
  if (v === 3) { off.y += dist * 0.35; off.addScaledVector(right, dist * 0.18 * (k % 2 ? -1 : 1)); off.multiplyScalar(0.8); }
  // movement per sub-shot, linear in time
  const r = hash(k + 7, CUR.i + 3), dir = hash(CUR.i, k + 11) < 0.5 ? -1 : 1;
  let roll = 0;
  if (r < 0.72) { const z = 0.08 + hash(CUR.i + 5, k) * 0.16; off.multiplyScalar(1 - z * tau); roll = dir * 0.012 * tau; }
  else if (r < 0.9) { off.applyAxisAngle(v3(0, 1, 0), dir * 0.22 * (tau - 0.5)); off.multiplyScalar(1 - 0.05 * tau); roll = dir * 0.035 * (tau - 0.3); }
  else { off.multiplyScalar(1 + 0.08 * tau); }
  camera.position.copy(L).add(off);
  if (shake) { camera.position.x += Math.sin(t * 47) * shake; camera.position.y += Math.cos(t * 53) * shake; }
  camera.lookAt(L); camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix();
}

// ---------- shots: one per narration line ----------
// each: (u = 0..1 progress, t = local seconds, d = duration) -> sets look, characters, camera
const BL = (x, y, z) => v3(BED.x + x, y, BED.z + z), HL = (x, y, z) => v3(HALL.x + x, y, HALL.z + z), OF = (x, y, z) => v3(OFF.x + x, y, OFF.z + z);
const DAN_HOUSE_DOOR = v3(8, 0, 9.1);
const SHOTS = [
  /*0 hook*/ (u, t) => { look('night', LAKE); cam(v3(0, 26, 30), v3(0, 9, 4), v3(0, 0, -14), v3(0, 1, -20), u, 50, 0, t); },
  /*1 someone behind you*/ (u, t) => {
    look('night', v3(2, 0, -6));
    const turned = u > 0.62;
    S('dan', v3(2, 0, -5.4), PI * (1 - snap(u, 0.62, 4, 0.5)), { t, face: turned ? 'scared' : 'normal', headX: turned ? 0 : 0.35 });
    if (!turned) S('ghost', v3(3.5, 0, -3.4), PI, { t });
    cam(v3(0.5, 4.6, -16), v3(1.2, 3.8, -12.8), v3(2.2, 0, -8.2), v3(2.2, 0.4, -7.2), u, 45, 0, t);
  },
  /*2 8PM bell, curtains, locks*/ (u, t, d) => {
    look('night', v3(-17, 0, 15));
    if (u < 0.45) { bellTower.rotation.z = Math.sin(t * 5) * 0.35; cam(v3(-15.5, 9.2, 6), v3(-16.2, 9.8, 8.5), v3(-17, 10.1, 15), v3(-17, 10.2, 15), seg(u, 0, 0.45), 40, 0, t); }
    else { setWindowsStaggered(1 - seg(u, 0.5, 0.95)); cam(v3(4, 5, -2), v3(0, 6, -4), v3(4, 2, 14), v3(2, 2, 14), seg(u, 0.45, 1), 55, 0, t); }
  },
  /*3 day lake*/ (u, t) => { look('day', LAKE); S('dan', v3(-1, 0, -4.8), PI, { t }); cam(v3(-14, 4, -2), v3(10, 3.4, -3), v3(0, 0, -24), v3(0, 0.5, -26), u, 50, 0, t); },
  /*4 reflection doesn't wave back*/ (u, t) => {
    look('night', v3(2, 0, -6));
    const w = seg(u, 0.25, 0.4);
    S('dan', v3(2, 0, -5.4), PI, { t, waveR: w, noRefl: true, face: u > 0.75 ? 'scared' : 'normal' });
    S('danT', v3(2, 0, -5.4), PI, { t, face: u > 0.6 ? 'blank' : 'normal' }); // the reflection keeps still
    cam(v3(0.8, 4.2, -15), v3(1.4, 3.6, -12.4), v3(2, 0, -8.2), v3(2, 0.3, -7.4), u, 45, 0, t);
  },
  /*5 dad the inspector*/ (u, t) => {
    look('day', v3(13, 0, -6));
    S('dad', v3(13, 0.45, -7.5), 0.6, { t, talk: true, hold: 0.5, headY: -0.3 });
    S('dan', v3(14.4, 0.45, -6.3), PI + 0.8, { t, headX: -0.15 });
    cam(v3(8.2, 2.9, -12.6), v3(9.4, 2.6, -11.6), v3(13.6, 1.7, -7.0), v3(13.6, 1.6, -7.0), u, 50, 0, t);
  },
  /*6 he disappeared*/ (u, t) => {
    look('fog', v3(13, 0, -8));
    const clip = CH.dad.P.Clip; // the clipboard left on the dock
    S('dad', v3(13, -40, -7), 0); // hidden below the world, keeps the clipboard ref
    clipboardOnDock.visible = true;
    cam(v3(10.5, 2.8, -4.5), v3(11.8, 1.9, -6.8), v3(13.3, 0.4, -9.6), v3(13.3, 0.4, -9.8), u, 45, 0, t);
  },
  /*7 dad calling at the window*/ (u, t) => {
    look('indoor', BED); warm.position.copy(BL(-2, 4, 0)); warm.intensity = 3;
    curtains(0.45); porchLight.position.copy(BL(1.5, 3.2, -6)); porchLight.intensity = 5; S('dan', BL(-3.4, 1.05, -1.3), 0, { lie: true, face: u > 0.35 ? 'scared' : 'closed', t });
    S('dad', BL(1.5, 0.7, -7.6), 0, { face: 'blank', t, waveR: snap(u, 0.4) * 0.5 });
    cam(BL(1.0, 3.4, 3.8), BL(0.2, 3.1, 2.6), BL(-0.6, 1.6, -3), BL(-0.2, 1.8, -3.4), u, 55, 0, t);
  },
  /*8 didn't open the curtains*/ (u, t) => {
    look('indoor', BED); warm.position.copy(BL(-2, 4, 0)); warm.intensity = 2.2; curtains(0);
    S('dan', BL(-3.4, 1.05, -1.3), 0, { lie: true, face: 'scared', t });
    cam(BL(-1.6, 2.6, 1.4), BL(-2.1, 2.3, 0.6), BL(-3.4, 1.2, -1.8), BL(-3.4, 1.2, -2.2), u, 42, 0, t);
  },
  /*9 the mayor*/ (u, t) => {
    look('office', OF(0, 0, 0)); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4;
    S('mayor', OF(0, 0, -3.3), PI, { t, talk: true });
    S('dan', OF(0.8, 0, 0.6), PI - 0.15, { t, headX: -0.1, face: 'sad' });
    cam(OF(2.6, 2.6, 2.6), OF(1.8, 2.5, 1.4), OF(0, 2.2, -3.1), OF(0, 2.3, -3.2), u, 40, 0, t);
  },
  /*10 Sophie hears her brother*/ (u, t) => {
    look('dusk', v3(-4, 0, 8));
    const a = v3(-5, 0, 8.5), b = v3(-3, 0, 2.5);
    if (u < 0.45) S('sophie', a, u > 0.25 ? PI : 0.4, { t, headY: u > 0.15 ? 0.5 : 0, face: u > 0.25 ? 'blank' : 'normal' });
    else walk('sophie', a, b, seg(u, 0.45, 1), t, { face: 'blank', speed: 7 });
    cam(v3(-9, 2.5, 13), v3(-8, 2.4, 9), v3(-4.5, 1.6, 7), v3(-3, 1.0, 0), u, 45, 0, t);
  },
  /*11 only her shoes*/ (u, t) => { look('fog', v3(3, 0, -6)); shoes.visible = true; cam(v3(5.5, 1.6, -3.5), v3(3.9, 0.9, -5.2), v3(2.8, 0.1, -6.4), v3(2.85, 0.1, -6.4), u, 40, 0, t); },
  /*12 every house got a bell*/ (u, t) => {
    look('indoor', HALL); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 3; hallCurtains(0);
    cam(HL(-2.2, 2.2, -1.2), HL(-3.2, 1.7, -2.6), HL(-4.2, 1.2, -3.6), HL(-4.2, 1.2, -3.6), u, 42, 0, t);
  },
  /*13 knock knock knock*/ (u, t, d, ln) => {
    look('indoor', HALL); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 3; hallCurtains(0);
    frontDoor.position.z = -4.4 + knockShake(ln) * 0.05;
    S('dan', HL(1.2, 0, -0.6), 0.35, { t, face: u > 0.4 ? 'scared' : 'worried' });
    cam(HL(-1.2, 2.1, -3.6), HL(-0.9, 2.0, -3.3), HL(1.2, 1.6, -0.6), HL(1.2, 1.6, -0.6), u, 55, knockShake(ln) * 0.04, t);
  },
  /*14 ring the bell, it's Sophie*/ (u, t) => {
    look('indoor', HALL); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 3;
    if (u < 0.5) {
      hallCurtains(0); handbell.visible = false;
      S('dan', HL(-2.6, 0, -1.8), 0.5, { t, ring: true, face: 'scared' });
      bellInHand.visible = true;
      cam(HL(1.8, 2.4, 3.4), HL(1.0, 2.3, 2.6), HL(-2.6, 1.7, -1.8), HL(-2.6, 1.7, -1.9), seg(u, 0, 0.5), 50, 0, t);
    } else {
      hallCurtains(0.25); look('indoor', HALL);
      S('sophie', HL(2.2, 0.2, -6.6), PI, { t, face: 'normal' }); porchLight.intensity = 6;
      cam(HL(2.2, 2.4, -1.4), HL(2.2, 2.2, -2.9), HL(2.2, 1.5, -6.6), HL(2.2, 1.5, -6.6), seg(u, 0.5, 1), 45, 0, t);
    }
  },
  /*15 dry, smiling, floating*/ (u, t) => {
    look('indoor', HALL); hallCurtains(0.25);
    if (u < 0.55) {
      S('sophie', HL(2.2, 0.2, -6.6), PI, { t, face: 'smile' }); porchLight.intensity = 6;
      cam(HL(2.2, 2.3, -2.2), HL(2.2, 2.0, -3.6), HL(2.2, 2.0, -6.6), HL(2.2, 2.1, -6.6), seg(u, 0, 0.55), 42, 0, t);
    } else {
      S('sophie', HL(2.2, 0.2, -6.6), PI, { t, face: 'smile', float: 0.6 }); porchLight.intensity = 6;
      cam(HL(4.2, 0.9, -9.2), HL(3.7, 0.8, -8.6), HL(2.2, 0.7, -6.6), HL(2.2, 0.8, -6.6), seg(u, 0.55, 1), 45, 0, t);
      red.position.copy(HL(2.2, 2, -5)); red.intensity = 6 * seg(u, 0.9, 1);
    }
  },
  /*16 knocking from inside*/ (u, t) => {
    look('indoor', HALL); hallCurtains(0); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 1.2 + Math.sin(t * 30) * 0.6 * seg(u, 0.4, 0.5);
    const k = Math.max(0, Math.sin(t * 9)) * seg(u, 0.4, 1);
    red.position.copy(HL(0, 3, 2)); red.intensity = 4 * seg(u, 0.4, 0.5);
    if (u < 0.65) S('dan', HL(1, 0, 0.5), PI - 0.6 + seg(u, 0.35, 0.55) * PI, { t, face: 'scared', headY: Math.sin(t * 6) * 0.3 });
    else walk('dan', HL(1, 0, 0.5), HL(-4.4, 1.5, 3.5), seg(u, 0.65, 1), t, { speed: 14, face: 'scared' });
    cam(HL(3.2, 2.8, 5), HL(2.6, 2.6, 4.4), HL(-1, 1.5, 0), HL(-1.5, 1.6, 0.5), u, 48, 0.05 * k, t);
  },
  /*17 the old photograph*/ (u, t) => {
    look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4;
    S('mayor', OF(-1, 0, -1.2), 0.3, { t, point: 0.7 });
    cam(OF(-0.5, 2.8, 4), OF(-2.2, 3.0, -2.6), OF(-2.2, 2.9, -4.4), OF(-2.2, 3.0, -4.4), ease(u), 42 - 6 * u, 0, t);
  },
  /*18 since the beginning*/ (u, t) => {
    look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 3.5;
    S('mayor', OF(0, 0, -3.3), PI, { t, talk: u > 0.45, face: u > 0.5 ? 'blank' : 'normal' });
    cam(OF(0, 2.4, 1.6), OF(0, 2.35, 0.1), OF(0, 2.3, -3.3), OF(0, 2.35, -3.3), u, 40, 0, t);
  },
  /*19 photo of dad*/ (u, t) => {
    look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4;
    cam(OF(1.0, 2.9, 1.5), OF(2.2, 3.0, -2.5), OF(2.2, 2.9, -4.4), OF(2.2, 3.0, -4.4), ease(u), 42 - 8 * u, 0, t);
  },
  /*20 he saw his reflection*/ (u, t) => {
    look('dusk', v3(13, 0, -9));
    const fall = seg(u, 0.62, 0.85);
    S('dad', v3(13, 0.45 - fall * 3.2, -10.2), PI, { t, headX: 0.5, noRefl: true, reach: fall, face: u > 0.45 ? 'scared' : 'normal' });
    S('dadT', v3(13, 0.45, -10.2), PI, { t, headX: 0.5, face: 'smile', reach: snap(u, 0.4) });
    cam(v3(19, 3.4, -16.5), v3(18, 3.0, -15.6), v3(13, 1.3, -10.6), v3(13, 0.9, -10.8), u, 48, fall * 0.06, t);
  },
  /*21 festival, breaking the rule*/ (u, t) => {
    if (u < 0.4) { look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4; cam(OF(3, 2.7, -1), OF(3.6, 2.8, -2.6), OF(4.2, 2.8, -4.4), OF(4.2, 2.8, -4.4), seg(u, 0, 0.4), 40, 0, t); }
    else { look('night', DAN_HOUSE_DOOR); banners.visible = true; walk('dan', v3(8, 0, 8.5), v3(-2, 0, 3), seg(u, 0.4, 1), t, { speed: 8 }); cam(v3(14, 3.4, 4), v3(5, 2.8, 0.5), v3(8, 1.2, 7.5), v3(-1, 1.2, 3), seg(u, 0.4, 1), 48, 0, t); }
  },
  /*22 dad under the water with a note*/ (u, t) => {
    look('night', v3(-6, 0, -16));
        S('dadU', v3(-6, 0.05, -24), 0, { t, hold: 0.55, face: 'sad', point: snap(u, 0.15) * (1 - seg(u, 0.35, 0.45)) });
    note.position.set(-6, 0.95, -23.3); note.rotation.set(0, 0, 0); note.userData.active = u > 0.4;
    porchLight.position.set(-6, 3.5, -21); porchLight.intensity = 9;
    cam(v3(-6.4, 3.4, -18.2), v3(-6.2, 3.1, -18.7), v3(-6, -1.2, -23.2), v3(-6, -1.7, -23.5), u, 55, 0, t);
  },
  /*23 every bell at midnight*/ (u, t) => {
    look('night', v3(-17, 0, 15)); bellTower.rotation.z = Math.sin(t * 7) * 0.45;
    if (u < 0.5) cam(v3(-18.5, 9.4, 7), v3(-17.8, 10, 8.8), v3(-17, 10.1, 15), v3(-17, 10.2, 15), seg(u, 0, 0.5), 38, 0.03, t);
    else { setWindowsStaggered(seg(u, 0.5, 0.95)); cam(v3(0, 4, -3), v3(0, 5, -5), v3(0, 2, 14), v3(0, 2, 14), seg(u, 0.5, 1), 60, 0.02, t); }
  },
  /*24 the festival has begun*/ (u, t) => {
    look('night', v3(0, 0, -4)); banners.visible = true; warm.position.set(0, 4, -3); warm.intensity = 6;
    for (let i = 0; i < 18; i++) { const x = -10 + (i % 9) * 2.4, z0 = 6 + Math.floor(i / 9) * 2; walk('c' + i, v3(x, 0, z0), v3(x * 0.8, 0, -4.2 - Math.floor(i / 9) * 1.5), seg(u, 0, 0.6), t + i, { speed: 8 }); }
    S('mayor', v3(0, 0, -6), 0, { t, armsUp: snap(u, 0.6), face: 'smile' });
    cam(v3(0, 5, -15), v3(0, 3.5, -12.5), v3(0, 1.5, 0), v3(0, 2.5, -6), u, 55, 0, t);
  },
  /*25 reflections climbing out*/ (u, t) => {
    look('night', v3(0, 0, -8)); banners.visible = true;
    for (let i = 0; i < 12; i++) S('c' + i, v3(-9 + (i % 6) * 3.4, 0, -4.4 - Math.floor(i / 6) * 1.3), PI, { t: t + i, face: u > 0.5 ? 'scared' : 'normal' });
    for (let i = 0; i < 14; i++) { const r = seg(u, 0.05 + i * 0.03, 0.55 + i * 0.03); S('p' + i, v3(-10 + (i % 7) * 3.3, -2.8 + r * 2.8, -8.5 - Math.floor(i / 7) * 2.2), 0, { t: t + i, reach: 1 - r * 0.6 }); }
    cam(v3(3, 2.4, -16), v3(2, 2.0, -14.5), v3(0, 0.6, -5), v3(0, 0.8, -5), u, 55, 0.01, t);
  },
  /*26 black eyes*/ (u, t, d) => {
    look('night', v3(0, 0, -6)); warm.position.set(0, 2.8, -3.6); warm.intensity = 7;
    S('mayor', v3(0, 0, -6), PI, { t, face: u > 0.25 ? 'black' : 'smile', headX: 0.1 });
    cam(v3(0, 2.15, -1.6), v3(0, 2.2, -3.6), v3(0, 2.3, -6), v3(0, 2.32, -6), u, 45, u < 0.3 ? 0 : 0.01, t);
  },
  /*27 my reflection waves*/ (u, t) => {
    look('night', v3(-6, 0, -14));
    S('dan', v3(-6, 1.13, -18.4), PI, { t, noRefl: true, face: 'scared' });
    S('danT', v3(-6, 1.13, -18.4), PI, { t, waveR: 1, face: 'smile' });
    porchLight.position.set(-6, 3.5, -21); porchLight.intensity = 8;
    cam(v3(-6.8, 1.3, -28), v3(-6.5, 1.1, -26.5), v3(-6, 0.3, -18.4), v3(-6, 0.1, -18.6), u, 55, 0, t);
  },
  /*28 the mirror*/ (u, t, d, ln) => {
    look('indoor', BED); warm.position.copy(BL(0, 4, 0)); warm.intensity = 2; curtains(0);
    mirrorWet.visible = true;
    S('dan', BL(3.0, 0, 1.0), PI / 2, { t, noRefl: true, face: 'scared' });
    S('danT', BL(3.0, 0, 1.0), PI / 2, { t, knock: knockShake(ln) > 0, face: u > 0.55 ? 'smile' : 'blank' });
    mirror.position.x = BED.x + 5.36 - knockShake(ln) * 0.03;
    cam(BL(0.2, 2.5, 3.2), BL(0.8, 2.4, 2.6), BL(5.4, 2.3, 1.2), BL(5.4, 2.4, 1.2), u, 45, knockShake(ln) * 0.03, t);
  },
  /*29 everyone is different*/ (u, t) => {
    look('day', v3(2, 0, 6));
    S('mom', v3(6, 0, 7.6), PI * 0.9, { face: 'blank', t });
    S('friend', v3(1, 0, 5.5), 0.8, { face: 'blank', t, headY: -0.6 });
    dog.visible = true; dog.position.set(2.6, 0, 6.5); dog.rotation.y = -1.2; dog.position.y = Math.abs(Math.sin(t * 8)) * 0.15;
    S('dan', v3(3.6, 0, 3.6), -0.4, { t, face: 'sad' });
    cam(v3(1, 2.4, -2.5), v3(2.5, 2.2, -1.5), v3(3.5, 1.2, 6), v3(3.5, 1.2, 6.5), u, 50, 0, t);
  },
  /*30 I disappeared three years ago*/ (u, t) => {
    look('fog', v3(0, 0, 4));
    const ch = S('dan', v3(5, 0, 4), 0, { t, face: 'sad', hold: 0.6, headX: 0.35 });
    setOpacity(ch, u > 0.55 ? lerp(1, 0.25, seg(u, 0.55, 0.9)) : 1);
    for (let i = 0; i < 6; i++) walk('c' + i, v3(-12 + i * 1.5, 0, 4.6 + (i % 2)), v3(12 + i * 1.5, 0, 4.6 + (i % 2)), u, t + i, { speed: 7 });
    cam(v3(5, 2.2, -4), v3(5, 1.8, -1.0), v3(5, 1.6, 4), v3(5, 1.6, 4), u, 45, 0, t);
  },
  /*31 the person in my house isn't me*/ (u, t) => {
    look('night', DAN_HOUSE_DOOR); warm.position.set(8, 2.5, 8.4); warm.intensity = 5;
    houseDoorOpen(true);
    S('danI', v3(8, 0, 8.9), PI, { t, face: u > 0.55 ? 'black' : 'smile', waveR: snap(u, 0.1) });
    cam(v3(5, 2.2, -1), v3(7.2, 1.8, 4.2), v3(8, 1.3, 9), v3(8, 1.6, 9), u, 42, 0, t);
  },
  /*32 never look at the lake after dark*/ (u, t) => {
    look('night', LAKE); warm.position.set(0, 5, -9); warm.intensity = 10;
    for (let i = 0; i < 18; i++) S('r' + i, v3(-12 + (i % 9) * 3, 0.05, -12 - Math.floor(i / 9) * 4), 0, { t: t + i });
    S('dadU', v3(-1.5, 0.05, -10.5), 0, { t, face: 'sad' }); S('sophieT', v3(1.5, 0.05, -10.5), 0, { t, face: 'blank' });
    cam(v3(0, 6, -3), v3(0, 4.2, -6), v3(0, 0, -12), v3(0, -1.5, -14), u, 50, 0, t);
  },
];

// helper state used by shots
let clipboardOnDock, bellInHand, houseDoorMesh, houseDoorHole;
function curtains(open) { curtainL.position.x = 0.8 - open * 1.2; curtainR.position.x = 2.2 + open * 1.2; }
function hallCurtains(open) { hallCurtL.position.x = 1.5 - open * 1.2; hallCurtR.position.x = 2.9 + open * 1.2; }
let houseWins = [];
function setWindowsStaggered(k) { houseWins.forEach((m, i) => { const on = clamp(k * houseWins.length - i * 0.6, 0, 1); m.emissiveIntensity = on * 1.6; }); }
function houseDoorOpen(open) { if (houseDoorMesh) houseDoorMesh.visible = !open; if (houseDoorHole) houseDoorHole.visible = open; }
let knockTimes = []; // absolute times of "Knock" words, filled from captions
let curT = 0;
function knockShake(ln) { let s = 0; for (const k of knockTimes) { const dt = curT - k; if (dt >= 0 && dt < 0.25) s = Math.max(s, 1 - dt / 0.25); } return s; }

// ---------- captions ----------
let CAPS = [], TIMING, TOTAL, FLASHES = [];
function buildCaptions() {
  CAPS = []; knockTimes = [];
  if (TIMING.timing[0].words) {
    TIMING.timing.forEach((tm, i) => tm.words.forEach((o, j) => {
      const nx = tm.words[j + 1] ? tm.words[j + 1].s : tm.end + 0.15;
      CAPS.push({ words: [{ w: o.w, s: o.s, e: nx }], s: o.s, e: nx - 0.12, line: i });
      if (/^knock/i.test(o.w)) knockTimes.push(o.s);
    }));
    return;
  }
  TIMING.timing.forEach((tm, i) => {
    const words = TIMING.lines[i].split(/\s+/);
    const weights = words.map(w => w.replace(/[^\w']/g, '').length + 2 + (/[.?!:]$/.test(w) ? 5 : /,$/.test(w) ? 2 : 0));
    const tot = weights.reduce((a, b) => a + b, 0); let acc = tm.start; const span = tm.end - tm.start;
    const ws = words.map((w, j) => { const s = acc; acc += weights[j] / tot * span; return { w, s, e: acc }; });
    ws.forEach(o => { if (/^knock/i.test(o.w)) knockTimes.push(o.s); });
    // chunks of up to 3 words, break after punctuation
    let cur = [];
    ws.forEach((o, j) => { cur.push(o); if (cur.length === 3 || /[.?!,:]["”]?$/.test(o.w) || j === ws.length - 1) { CAPS.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e, line: i }); cur = []; } });
  });
}
function drawCaption(t) {
  const c = CAPS.find(c => t >= c.s && t < c.e + 0.12); if (!c) return;
  const txt = c.words.map(o => o.w).join(' ').replace(/[^A-Za-z0-9' ]/g, '');
  const sc = 0.85 + 0.15 * spr(t - c.s, 9, 0.5);
  ctx.save(); ctx.translate(W / 2, H * 0.66); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  let fs = Math.round(W * 0.085); ctx.font = `800 ${fs}px Cap`;
  while (ctx.measureText(txt).width > W * 0.8 && fs > 30) { fs -= 3; ctx.font = `800 ${fs}px Cap`; }
  ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.12; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = fs * 0.15; ctx.shadowOffsetY = fs * 0.04; ctx.strokeText(txt, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#fff'; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
function grade(t, shot, u) {
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.62);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // short fade-in at every cut, flashes on scares
  for (const e of FLASHES) { const dt = t - e; if (dt >= 0 && dt < 0.4) { ctx.fillStyle = `rgba(255,255,255,${Math.pow(0.5, dt * 30 / 3) * 0.85})`; ctx.fillRect(0, 0, W, H); } }
  const end = TOTAL - t; if (end < 1.2) { ctx.fillStyle = `rgba(0,0,0,${clamp(1 - end / 1.2)})`; ctx.fillRect(0, 0, W, H); }
}

// ---------- timeline ----------
function shotStart(i) { return i === 0 ? 0 : TIMING.timing[i].start - 0.05; }
function shotAt(t) { let i = 0; for (let k = 0; k < TIMING.timing.length; k++) if (t >= shotStart(k)) i = k; return i; }
function renderFrame(t) {
  curT = t;
  const i = shotAt(t), s0 = shotStart(i), s1 = i + 1 < TIMING.timing.length ? shotStart(i + 1) : TOTAL;
  const d = s1 - s0, lt = t - s0, u = clamp(lt / d); CUR.i = i; CUR.lt = lt; CUR.d = d;
  allChars.forEach(resetChar); dog.visible = false; shoes.visible = false; porchLight.intensity = 0; banners.visible = false; note.userData.active = false;
  clipboardOnDock.visible = false; bellInHand.visible = false; handbell.visible = true; mirrorWet.visible = false; houseDoorOpen(false);
  bellTower.rotation.z = 0; frontDoor.position.z = -4.4; mirror.position.x = BED.x + 5.36;
  SHOTS[i](u, lt, d, i);
  renderer.render(scene, camera);
  ctx.filter = curLook.night ? 'saturate(1.35) contrast(1.12)' : 'saturate(1.28) contrast(1.1) sepia(0.1)'; ctx.drawImage(glCanvas, 0, 0); ctx.filter = 'none';
  grade(t, i, u); drawCaption(t);
}

// ---------- boot ----------
async function boot() {
  const loader = new GLTFLoader();
  const names = ['avatar', 'avatar_kid', 'house', 'tree', 'bridge', 'townhall', 'handbell', 'lamp', 'frame', 'rock'];
  await Promise.all(names.map(async n => G[n] = await loader.loadAsync(`../assets/${n}.glb`)));
  RMETA = await (await fetch('../assets/rbx/meta.json')).json();
  const rb = ['daniel', 'dad', 'mayor', 'sophie', 'mom', 'friend', ...EXTRAS].map(a => 'av_' + a).concat(['m_house_small', 'm_lamp', 'm_fence', 'm_bush', 'm_flower_bush', 'm_mailbox', 'm_bench', 'm_trash', 'm_picnic', 'm_pine', 'm_bookshelf', 'm_clock']);
  await Promise.all(rb.map(async n => RBX[n] = await loader.loadAsync(`../assets/rbx/${n}.glb`)));
  await document.fonts.load('900 40px Cap'); await document.fonts.load('700 40px Fred'); await loadFaces();
  TIMING = await (await fetch('../build/timing.json')).json(); TOTAL = TIMING.total + 1.6;
  buildOutdoor(); buildInteriors(); buildCast();
  // misc props
  clipboardOnDock = addBox(world, [0.5, 0.05, 0.65], [13.3, 0.48, -9.6], std(0xc89a5a), [0, 0.4, 0]);
  bellInHand = place('handbell', v3(0, 0, 0), 0, 1.6); CH.dan.P.ArmR.add(bellInHand); bellInHand.position.set(0, -2.1, 0); bellInHand.rotation.x = PI;
  // the town-hall bell pivot
  world.traverse(n => { if (n.isMesh && n.material.name === 'Bell' && n.parent && n.parent !== world && !bellTower && n.position.y > 4) bellTower = n; });
  if (!bellTower) bellTower = new THREE.Object3D();
  // house window materials for the staggered lights (outdoor town only)
  houseWins = windowMats.filter(m => m.name === 'Window');
  // Daniel's front door (house at 8,12)
  world.children.forEach(o => { if (o.position.x === 8 && o.position.z === 12) o.traverse(n => { if (n.name === 'Door') houseDoorMesh = n; }); });
  houseDoorHole = addBox(world, [1.3, 2.4, 0.1], [8, 1.2, 9.35], new THREE.MeshBasicMaterial({ color: 0x2a1a0a }));
  bakePhotos();
  buildCaptions();
  window.EVENTS = buildEvents(); FLASHES = window.EVENTS.filter(e => e.id === 'sting').map(e => e.t);
  window.TOTAL = TOTAL; window.renderFrame = renderFrame; window.READY = true;
  if (Q.get('t')) renderFrame(+Q.get('t'));
}

// sound-effect cues (absolute seconds), read by the audio mixer
function buildEvents() {
  const ev = [], L = i => TIMING.timing[i], at = (i, f) => L(i).start + (L(i).end - L(i).start) * f;
  ev.push({ t: 0, id: 'night_amb', dur: TOTAL });
  ev.push({ t: at(2, 0.05), id: 'bell' }, { t: at(2, 0.55), id: 'curtain' }, { t: at(2, 0.85), id: 'lock' });
  ev.push({ t: at(3, 0), id: 'birds', dur: L(4).start - L(3).start });
  ev.push({ t: at(4, 0.62), id: 'sting' }, { t: at(6, 0.0), id: 'boom' }, { t: at(7, 0.4), id: 'whisper' });
  ev.push({ t: at(10, 0.75), id: 'sting' }, { t: at(11, 0.0), id: 'boom' });
  knockTimes.forEach(k => ev.push({ t: k, id: 'knock' }));
  ev.push({ t: at(14, 0.02), id: 'handbell' }, { t: at(15, 0.6), id: 'sting' });
  [0.42, 0.5, 0.58].forEach(f => ev.push({ t: at(16, f), id: 'knock_in' })); ev.push({ t: at(16, 0.45), id: 'boom' });
  ev.push({ t: at(17, 0.0), id: 'whoosh' }, { t: at(17, 0.85), id: 'sting' }, { t: at(19, 0.0), id: 'whoosh' }, { t: at(19, 0.8), id: 'sting' });
  ev.push({ t: at(20, 0.66), id: 'splash' }, { t: at(22, 0.42), id: 'sting' });
  ev.push({ t: at(23, 0), id: 'bells', dur: L(24).start - L(23).start + 1.5 });
  ev.push({ t: at(24, 0.7), id: 'cheer' }, { t: at(25, 0.05), id: 'rumble' }, { t: at(25, 0.3), id: 'splash' }, { t: at(26, 0.25), id: 'boom' }, { t: at(26, 0.25), id: 'sting' });
  ev.push({ t: at(27, 0.1), id: 'sting' }, { t: at(28, 0.05), id: 'drip' }, { t: at(31, 0.55), id: 'boom' }, { t: at(32, 0.0), id: 'drone' }, { t: at(32, 0.85), id: 'sting' });
  return ev;
}
boot();
