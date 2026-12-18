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
  waterLook(name, L);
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
    if (n.material.name === 'Window') n.material.userData.hx = pos.x + pos.z * 0.01;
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
  world.add(makeShore());
  water = makeWater();
  water.rotation.x = -PI / 2; water.position.set(LAKE.x, 0.03, LAKE.z); world.add(water);
  hookReflector(water);
  buildShoreDressing();
  const road = new THREE.Mesh(new THREE.PlaneGeometry(160, 4), new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 40, 1), color: 0x9a9690, roughness: 1 }));
  road.rotation.x = -PI / 2; road.position.set(0, 0.02, 4); road.receiveShadow = true; world.add(road);
  for (const z of [1.3, 6.7]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(160, 0.16, 1.5), new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', 60, 0.6), color: 0xd8d2c8, roughness: 1 })); sw.position.set(0, 0.08, z); sw.receiveShadow = true; world.add(sw); }
  // houses: four original Roblox-Studio-style designs (assets/house_a..d.glb, authored at scene scale,
  // front on +Z, so they are turned by PI to face the lake). Neighbours always differ; some are mirrored
  // and get a slightly different wall / shutter / door paint so the street does not repeat.
  const HX = [-44, -31, -5, 8, 21, 34, 47];
  const HV = [ // design, mirrored, wall tint, shutter colour, door colour
    ['house_c', 1, 0xfff4ea, null, 0x2f4a6a], ['house_b', 0, 0xf6ffee, 0x7a3a2a, null], ['house_d', 1, 0xf2f8ff, null, null],
    ['house_a', 0, null, null, null], // Daniel's house (8, 13): the door-open trick needs its 'Door'
    ['house_c', 0, 0xffeedd, 0x3a4a6a, 0x8a2a20], ['house_b', 1, 0xfff0f0, 0x2a4a6a, 0x6a2a2a], ['house_d', 0, 0xfffaf0, 0x5a2a1a, 0x2a4a3a],
  ];
  // the louver texture is already painted (avg colour below), so it is re-tinted by the ratio new / old
  const LOUVER = { house_a: [132, 24, 20], house_b: [44, 82, 55], house_c: [93, 117, 93], house_d: [22, 22, 24] };
  const house = (x, z, v) => {
    const rc = {}; if (v[2]) rc.Wall = v[2]; if (v[3]) rc.Shutter = v[3]; if (v[4]) rc.DoorPaint = v[4];
    const o = place(v[0], v3(x, 0, z), PI, 1, rc); if (v[1]) o.scale.x = -1;
    if (v[3]) {
      const c = new THREE.Color(v[3]), a = LOUVER[v[0]]; c.convertLinearToSRGB();
      const k = [c.r * 255 / Math.max(a[0], 18), c.g * 255 / Math.max(a[1], 18), c.b * 255 / Math.max(a[2], 18)].map(q => Math.pow(Math.min(q, 6), 2.2));
      o.traverse(n => { if (n.isMesh && n.material.name === 'Louver') n.material.color.setRGB(k[0], k[1], k[2]); });
    }
    return o;
  };
  HX.forEach((x, i) => { const o = house(x, 13, HV[i]); if (x === 8) danHouse = o; });
  const BV = [['house_b', 1, 0xfff6e8], ['house_a', 1, 0xf4fff4, 0x2a4a3a, 0x2a3a5a], ['house_c', 1, 0xfff0e6], ['house_d', 0, 0xfff8f0, 0x6a2a20], ['house_a', 0, 0xfff4f4, 0x1a1a1a, 0x1a2a4a]];
  [-24, -10, 4, 18, 32].forEach((x, i) => house(x, 30, BV[i]));
  place('townhall', v3(-17, 0, 15), PI, 1.6);
  place('m_house_small', v3(14.5, 0, -1.2), PI * 0.02, 0.24); // inspector's office (the new houses are too deep for the lot by the dock)
  HX.forEach((x, i) => {
    // picket fence along the sidewalk with a gate gap at the front path; bushes in the side yards
    place('m_fence', v3(x - 4.1, 0, 7.62), 0, 0.27); place('m_fence', v3(x + 4.1, 0, 7.62), 0, 0.27);
    place(i % 2 ? 'm_bush' : 'm_flower_bush', v3(x - 6.5, 0, 8.4), i, 0.22);
    place(i % 2 ? 'm_flower_bush' : 'm_bush', v3(x + 6.5, 0, 10.8), i + 2, 0.2);
    place('m_mailbox', v3(x + 1.2, 0, 7.15), PI, 0.36);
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
let shoes, banners, note, danHouse;

// ---------- the lake: rippled reflective water, foam line, wet sand, reeds, rocks, lily pads ----------
// Everything is a pure function of curT (frame time), so frames stay deterministic.
const WATER_LOOKS = { // body colours (deep centre / shallow rim), foam, glint strength, reflectance looking straight down / at grazing angles
  day: { deep: 0x136f86, shallow: 0x3fb8b0, foam: 0xfff4e2, glint: 5, fmin: 0.32, fmax: 1 },
  night: { deep: 0x06142a, shallow: 0x18405a, foam: 0x7f94b0, glint: 1.3, fmin: 0.66, fmax: 1 },
  dusk: { deep: 0x24264a, shallow: 0x66607a, foam: 0xffdccc, glint: 4, fmin: 0.5, fmax: 0.97 },
  fog: { deep: 0x34484e, shallow: 0x6a807a, foam: 0xe6eaec, glint: 0.6, fmin: 0.3, fmax: 0.72 },
};
WATER_LOOKS.indoor = WATER_LOOKS.night; WATER_LOOKS.office = WATER_LOOKS.day;
const WATER_VS = /* glsl */`
  uniform mat4 textureMatrix;
  varying vec4 vUv; varying vec3 vWorld; varying float vDist;
  #include <common>
  #include <fog_pars_vertex>
  #include <logdepthbuf_pars_vertex>
  void main() {
    vUv = textureMatrix * vec4(position, 1.0);
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDist = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
    #include <logdepthbuf_vertex>
    #include <fog_vertex>
  }`;
const WATER_FS = /* glsl */`
  uniform vec3 color; uniform sampler2D tDiffuse;
  uniform float uTime, uRadius, uGlint, uFmin, uFmax, uDistort;
  uniform vec2 uCenter;
  uniform vec3 uDeep, uShallow, uFoam, uLightDir, uLightCol;
  varying vec4 vUv; varying vec3 vWorld; varying float vDist;
  #include <common>
  #include <fog_pars_fragment>
  #include <logdepthbuf_pars_fragment>
  float ov(float a, float b) { return a < 0.5 ? 2.0 * a * b : 1.0 - 2.0 * (1.0 - a) * (1.0 - b); }
  vec3 ov(vec3 a, vec3 b) { return vec3(ov(a.r, b.r), ov(a.g, b.g), ov(a.b, b.b)); }
  // slope of one travelling sine wave (direction d, wavenumber k, angular speed w, amplitude a)
  vec2 wv(vec2 p, vec2 d, float k, float w, float a) { return d * (a * k * cos(dot(p, d) * k + uTime * w)); }
  float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + 1.0), f.x), f.y); }
  void main() {
    #include <logdepthbuf_fragment>
    vec2 p = vWorld.xz;
    float near = 1.0 - smoothstep(16.0, 60.0, vDist); // fine ripples fade out with distance (no aliasing)
    vec2 q = p + 0.7 * vec2(sin(p.y * 0.31 + uTime * 0.4), sin(p.x * 0.27 - uTime * 0.35)); // warp: no regular grid
    vec2 g = wv(q, vec2(0.958, 0.287), 0.55, 1.1, 0.05) + wv(q, vec2(-0.371, 0.928), 0.8, -1.4, 0.035)
           + wv(q, vec2(0.753, -0.659), 1.3, 1.9, 0.02)
           + near * (wv(q, vec2(-0.981, -0.196), 2.3, 2.6, 0.012) + wv(q, vec2(0.301, 0.954), 3.4, -3.1, 0.008)
           + wv(q, vec2(0.894, 0.447), 5.1, 3.7, 0.005));
    vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
    vec4 uv = vUv; uv.xy += n.xz * uDistort * uv.w; // small wobble of the mirrored image
    vec3 refl = ov(texture2DProj(tDiffuse, uv).rgb, color);
    vec3 V = normalize(cameraPosition - vWorld);
    float cosT = clamp(dot(V, n), 0.0, 1.0);
    float F = mix(uFmin, uFmax, pow(1.0 - cosT, 4.0)); // fresnel: mirror at grazing angles, lake colour looking down
    float r = length(p - uCenter), edge = uRadius - r; // metres to the shore
    vec3 body = mix(uShallow, uDeep, smoothstep(0.6, 9.0, edge));
    vec3 col = mix(body, refl, F);
    col = mix(col, uShallow * 1.3 + vec3(0.05, 0.04, 0.02), (1.0 - smoothstep(0.0, 1.5, edge)) * 0.4); // sandy shallows
    // sun / moon glints, broken into twinkles by the ripples
    vec3 Hv = normalize(uLightDir + V); float nh = max(dot(n, Hv), 0.0);
    float tw = vn(p * 3.0 + uTime * vec2(0.7, -0.5));
    col += uLightCol * uGlint * (pow(nh, 1400.0) * 5.0 + pow(nh, 260.0) * 0.08) * (0.2 + 1.8 * tw * tw);
    // foam line at the shore + lacy bubbles just inside it
    float ang = atan(p.y - uCenter.y, p.x - uCenter.x);
    float wob = 0.12 * sin(ang * 37.0 + uTime * 1.3) + 0.2 * vn(p * 2.5 + vec2(uTime * 0.3, 0.0));
    float foam = smoothstep(0.32, 0.04, edge + 0.6 * wob - 0.06 * sin(uTime * 1.1));
    foam = max(foam, 0.3 * smoothstep(0.66, 0.8, vn(p * 9.0 + vec2(0.0, uTime * 0.6))) * (1.0 - smoothstep(0.2, 0.8, edge)));
    foam *= mix(1.0, 0.35 + 0.9 * vn(p * 13.0 - vec2(uTime * 0.4, 0.0)), near); // lacy, not a solid band
    col = mix(col, uFoam, clamp(foam, 0.0, 1.0) * 0.7);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;
function makeWater() {
  const shader = {
    name: 'LakeWater', vertexShader: WATER_VS, fragmentShader: WATER_FS,
    uniforms: {
      color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
      uTime: { value: 0 }, uRadius: { value: LR + 0.3 }, uCenter: { value: new THREE.Vector2(LAKE.x, LAKE.z) },
      uGlint: { value: 3 }, uFmin: { value: 0.6 }, uFmax: { value: 1 }, uDistort: { value: 0.07 },
      uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() }, uFoam: { value: new THREE.Color() },
      uLightDir: { value: v3(0, 1, 0) }, uLightCol: { value: new THREE.Color() },
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    },
  };
  const w = new Reflector(new THREE.CircleGeometry(LR + 0.3, 128), { textureWidth: W / 2, textureHeight: H / 2, color: 0x8fa3a8, clipBias: 0.003, shader });
  w.material.fog = true; w.name = 'water'; return w;
}
function waterLook(name, L) { // called from look(): tint, palette, light for glints, and the clock
  const u = water.material.uniforms, P = WATER_LOOKS[name] || WATER_LOOKS.day;
  u.color.value.set(L.water); u.uDeep.value.set(P.deep); u.uShallow.value.set(P.shallow); u.uFoam.value.set(P.foam);
  u.uGlint.value = P.glint; u.uFmin.value = P.fmin; u.uFmax.value = P.fmax; u.uTime.value = curT;
  if (L.night) { u.uLightDir.value.copy(moon.position).normalize(); u.uLightCol.value.set(0xdfe8ff); }
  else { u.uLightDir.value.copy(L.sun[2]).normalize(); u.uLightCol.value.set(L.sun[0]); }
}
// sand ring: wet and dark at the waterline, dry further up, ragged outer edge
function makeShore() {
  const geo = new THREE.RingGeometry(LR - 0.2, LR + 1.8, 160, 6), pos = geo.attributes.position, cols = [];
  const wet = new THREE.Color(0x8c7652), damp = new THREE.Color(0xb8a272), dry = new THREE.Color(0xe0cf98), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), a = Math.atan2(y, x); let r = Math.hypot(x, y);
    if (r > LR + 1.7) { r += 0.45 * Math.sin(a * 23) + 0.3 * Math.sin(a * 57 + 1.3) - 0.2; pos.setXY(i, Math.cos(a) * r, Math.sin(a) * r); }
    const k = r - LR; // 0 at the waterline
    if (k < 0.75) c.copy(wet).lerp(damp, clamp((k - 0.35) / 0.4)); else c.copy(damp).lerp(dry, clamp((k - 0.75) / 0.6));
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  m.rotation.x = -PI / 2; m.position.set(LAKE.x, 0.015, LAKE.z); m.receiveShadow = true; return m;
}
// reeds + cattails, rocks and lily pads, kept off the town shore (where the story happens)
function buildShoreDressing() {
  const r = rng(41), M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), E = new THREE.Euler(), one = v3(1, 1, 1), c = new THREE.Color();
  const offTown = a => Math.sin(a) < 0.15; // z = LAKE.z + sin(a) * R: positive sin is the town side
  const reedGeo = new THREE.CylinderGeometry(0.012, 0.04, 1, 4, 1).translate(0, 0.5, 0);
  const reeds = new THREE.InstancedMesh(reedGeo, std(0xffffff, { roughness: 0.8, flatShading: true }), 420);
  const tails = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 6), std(0x5a3a1e, { roughness: 0.9 }), 160);
  let nr = 0, nt = 0;
  for (let k = 0; k < 30 && nr < 400; k++) {
    let a; do a = r() * PI * 2; while (!offTown(a));
    const rr = LR + 0.1 + (r() - 0.5) * 1.0, cx = LAKE.x + Math.cos(a) * rr, cz = LAKE.z + Math.sin(a) * rr, n = 9 + Math.floor(r() * 9);
    for (let j = 0; j < n && nr < 420; j++) {
      const p = v3(cx + (r() - 0.5) * 1.3, 0, cz + (r() - 0.5) * 1.3), h = 0.7 + r() * 1.0;
      E.set((r() - 0.5) * 0.35, r() * PI, (r() - 0.5) * 0.35); Qt.setFromEuler(E);
      M.compose(p, Qt, v3(1, h, 1)); reeds.setMatrixAt(nr, M);
      reeds.setColorAt(nr, c.set(r() < 0.25 ? 0xa89a52 : 0x4f8a3a).offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.08)); nr++;
      if (r() < 0.35 && nt < 160) { const top = v3(0, h * 0.92, 0).applyQuaternion(Qt).add(p); M.compose(top, Qt, one); tails.setMatrixAt(nt++, M); }
    }
  }
  reeds.count = nr; tails.count = nt; reeds.castShadow = tails.castShadow = true; world.add(reeds, tails);
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0), std(0xffffff, { roughness: 0.95, flatShading: true }), 60);
  let nk = 0;
  for (let k = 0; k < 16; k++) {
    let a; do a = r() * PI * 2; while (!offTown(a));
    const rr = LR + 0.3 + (r() - 0.5) * 0.8;
    for (let j = 0; j < 2 + Math.floor(r() * 3); j++) {
      const s = 0.35 + r() * 0.6, p = v3(LAKE.x + Math.cos(a) * rr + (r() - 0.5) * 1.2, s * 0.12, LAKE.z + Math.sin(a) * rr + (r() - 0.5) * 1.2);
      E.set(r() * 3, r() * 3, r() * 3); Qt.setFromEuler(E); M.compose(p, Qt, v3(s * 1.2, s * 0.6, s)); rocks.setMatrixAt(nk, M);
      rocks.setColorAt(nk++, c.set(0x8e8a82).offsetHSL(0, 0, (r() - 0.5) * 0.14));
    }
  }
  rocks.count = nk; rocks.castShadow = rocks.receiveShadow = true; world.add(rocks);
  // lily pads on the far side only (never over the reflections the story shows)
  const padGeo = new THREE.CircleGeometry(0.5, 14, 0.35, 2 * PI - 0.55).rotateX(-PI / 2);
  const pads = new THREE.InstancedMesh(padGeo, std(0xffffff, { roughness: 0.6, side: THREE.DoubleSide }), 40);
  const flowers = new THREE.InstancedMesh(new THREE.ConeGeometry(0.13, 0.16, 6), std(0xf06aa8, { roughness: 0.7 }), 12);
  let np = 0, nf = 0;
  for (const [a0, d0] of [[-PI * 0.62, 3.2], [-PI * 0.3, 2.4], [-PI * 0.08, 2.6], [-PI * 0.86, 2.2]]) {
    for (let j = 0; j < 9; j++) {
      const a = a0 + (r() - 0.5) * 0.35, d = LR - d0 + (r() - 0.5) * 2.2, s = 0.6 + r() * 0.7;
      const p = v3(LAKE.x + Math.cos(a) * d, 0.045, LAKE.z + Math.sin(a) * d);
      Qt.setFromAxisAngle(v3(0, 1, 0), r() * PI * 2); M.compose(p, Qt, v3(s, 1, s)); pads.setMatrixAt(np, M);
      pads.setColorAt(np++, c.set(0x3f8f3a).offsetHSL((r() - 0.5) * 0.05, 0, (r() - 0.5) * 0.1));
      if (r() < 0.3 && nf < 12) { M.compose(p.clone().setY(0.12), Qt, one); flowers.setMatrixAt(nf++, M); }
    }
  }
  pads.count = np; flowers.count = nf; pads.receiveShadow = true; world.add(pads, flowers);
  for (const o of [pads, flowers]) { o.userData = { noRefl: true }; tagged.push(o); } // they float on the mirror: no mirrored copy
}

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
// ---------- character animation ----------
// Roblox R6 rig: Motor6D-style joints at the neck, shoulders, hips and root. rotY = 0 faces -Z (Roblox convention).
// Joint conventions: rotation.x > 0 swings an arm / leg FORWARD; Head x > 0 looks UP; Torso x < 0 leans forward;
// ArmR z > 0 / ArmL z < 0 raise the arm out to the side. Pose options keep the old meanings: headX > 0 looks down,
// hold / reach / point / knock move the arms forward.
// The base motion is real R6 keyframe data (anims/r6.json: the default Animate set + emotes, converted from
// Motor6D Transform space into these joint frames at load), sampled at time t; procedural layers (breathing, glances,
// talk gestures timed to the narration words, fear tremble...) go on top. Everything is a pure function of time.
const JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
const CLIPS = {};
const _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _e = new THREE.Euler(), _p = v3(0, 0, 0);
function loadClips(data) {
  const TR = { Torso: 'Torso', Head: 'Head', 'Left Arm': 'ArmL', 'Right Arm': 'ArmR', 'Left Leg': 'LegL', 'Right Leg': 'LegR' };
  const RJ = [-1, 0, 0, 0, 0, 1, 0, 1, 0], RS = [0, 0, 1, 0, 1, 0, -1, 0, 0], LS = [0, 0, -1, 0, 1, 0, 1, 0, 0]; // Motor6D C0 rotations
  const C0 = { Torso: RJ, Head: RJ, ArmR: RS, LegR: RS, ArmL: LS, LegL: LS };
  const HIP = { LegR: v3(0.5, 0, 0), LegL: v3(-0.5, 0, 0) }; // Roblox's hip pivot sits 0.5 stud further out than ours
  const M = new THREE.Matrix4(), Mi = new THREE.Matrix4(), T = new THREE.Matrix4(), sc = v3(1, 1, 1);
  for (const [name, a] of Object.entries(data)) {
    const c = { len: a.length, loop: a.loop, times: a.times, tr: {} };
    for (const [tn, keys] of Object.entries(a.tracks)) {
      const k = TR[tn]; if (!k) continue; const r = C0[k];
      M.set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1); Mi.copy(M).transpose();
      c.tr[k] = keys.map(f => { // joint = C0rot * Transform * C0rot^-1 (Part1 = Part0 * C0 * Transform * C1^-1)
        T.set(f[3], f[4], f[5], f[0], f[6], f[7], f[8], f[1], f[9], f[10], f[11], f[2], 0, 0, 0, 1);
        const J = M.clone().multiply(T).multiply(Mi), p = v3(0, 0, 0), q = new THREE.Quaternion(); J.decompose(p, q, sc);
        if (HIP[k]) p.add(HIP[k]).sub(HIP[k].clone().applyQuaternion(q));
        return { p, q };
      });
    }
    CLIPS[name] = c;
  }
}
// blend clip `name` at `time` into pose buffer B with weight w; s scales the motion (amplitude), `only` limits joints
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
// add a rotation on top (in the joint's parent frame)
function rot(B, k, x, y = 0, z = 0) { if (x || y || z) { _q.setFromEuler(_e.set(x, y, z)); B[k].q.premultiply(_q); } }
// pose-to-pose: blend a joint toward an absolute rotation (w can come from spr()/snap(), so it may overshoot a bit)
function aim(B, k, x, y, z, w = 1) {
  if (w <= 0) return; const ww = Math.min(w, 1);
  _q.setFromEuler(_e.set(x, y, z)); B[k].q.slerp(_q, ww); B[k].p.multiplyScalar(1 - ww);
  if (z && (k === 'ArmR' || k === 'ArmL')) { // raise sideways about the top of the arm, not the inner shoulder edge
    const sx = k === 'ArmR' ? 0.3 : -0.3, sy = 0.1, c = Math.cos(z), s = Math.sin(z); // pivot: just inside the shoulder corner
    B[k].p.x += (sx - (sx * c - sy * s)) * ww; B[k].p.y += (sy - (sx * s + sy * c)) * ww;
  }
}
// spring step with anticipation: a small opposite dip just before dt = 0, then the 0 -> 1 spring with overshoot
function pop(dt, f = 5, z = 0.42, lead = 0.12, dip = 0.22) {
  if (dt < -lead) return 0; if (dt < 0) return -dip * Math.sin(PI * (dt + lead) / lead); return spr(dt, f, z);
}
function idHash(id) { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; }
// narration words of the current line (absolute seconds)
function lineWords() { const tm = TIMING && TIMING.timing[CUR.i]; return tm && tm.words ? tm.words : []; }

function resetChar(ch) {
  const P = ch.P; ch.g.visible = false; ch.g.userData.active = false; ch.g.userData.noRefl = false;
  ch.g.position.set(0, 0, 0); ch.g.rotation.set(0, 0, 0); ch.g.scale.setScalar(1);
  if (!ch.base) {
    ch.base = {}; ch.B = {}; for (const k of JK) { ch.base[k] = P[k].position.clone(); ch.B[k] = { q: new THREE.Quaternion(), p: v3(0, 0, 0) }; }
    const h = idHash(ch.id.replace(/[A-Z]$/, '')); // a reflection twin (danT, dadU...) shares its person's rhythm
    ch.ph = hash(h, 1); ch.rate = 0.88 + 0.24 * hash(h, 2); ch.style = Math.floor(hash(h, 3) * 6); ch.hs = h;
  }
  for (const k of JK) { P[k].rotation.set(0, 0, 0); P[k].position.copy(ch.base[k]); }
  ch._lk = null; ch.setFace(ch.o.face || 'normal'); setOpacity(ch, 1);
}
function setOpacity(ch, a) {
  if (ch._op === a) return; ch._op = a;
  ch.g.traverse(n => { if (n.isMesh) { n.material.transparent = a < 1; n.material.opacity = a; n.material.depthWrite = a >= 1; } });
}
// show a character: pos, facing angle (0 faces -Z), pose options
function S(id, pos, ry = 0, p = {}) {
  const ch = CH[id]; ch.g.visible = !ch.o.reflOnly; ch.g.userData.active = true;
  ch.g.position.copy(pos); ch.g.rotation.y = ry;
  if (p.face) ch.setFace(p.face);
  if (p.noRefl) ch.g.userData.noRefl = true;
  pose(ch, p); return ch;
}
function face2(from, to) { return Math.atan2(to.x - from.x, to.z - from.z); } // heading that points local +Z at `to`
// Pose options (all optional; numbers are 0..1 weights unless noted):
//   t (local seconds)  walk (phase, radians)  amp  run  sad  talk  hold  reach  point  waveR  waveL  armsUp  ring  knock
//   scared / cower  fall  climb  cheer  clap  sit  lie  float  look (look around)  lookAt ('cam' | 'near' | Vector3)
//   headX (> 0 looks down)  headY  face  noRefl  calm (less idle motion)
function pose(ch, p) {
  const P = ch.P, B = ch.B, t = p.t || 0, tt = t * ch.rate + ch.ph * 17, g = ch.g;
  for (const k of JK) { B[k].q.identity(); B[k].p.set(0, 0, 0); }
  const crowd = /^[cpr]\d/.test(ch.id), live = p.calm ? 0.4 : 1;
  const busyR = p.hold || p.reach || p.point || p.waveR || p.armsUp || p.ring || p.knock || p.scared || p.cower || p.fall || p.climb || p.cheer || p.clap;
  const busyL = p.reach || p.waveL || p.armsUp || p.scared || p.cower || p.fall || p.climb || p.cheer || p.clap || (p.hold && !p.talk);
  let glance = 1;
  // --- base layer: locomotion or idle ---
  if (p.lie) {
    const br = Math.sin(tt * 1.6);
    rot(B, 'Torso', 0.02 * br); aim(B, 'ArmL', 0.05, 0, -0.08); aim(B, 'ArmR', 0.05, 0, 0.08);
    rot(B, 'LegL', 0, 0, -0.04); rot(B, 'LegR', 0, 0, 0.05); glance = 0.5;
  } else if (p.sit) {
    clip(B, 'sit', tt);
  } else if (p.climb) {
    clip(B, 'climb', tt * 0.8); glance = 0;
  } else if (p.walk !== undefined) {
    const run = p.run || p.amp > 1, s = (p.amp ?? 0.75) / 0.75, ph = p.walk * ch.rate / (2 * PI);
    if (p.sad) clip(B, 'sadwalk', ph * 1.3, 1, s);
    else if (CLIPS.walk) clip(B, 'walk', ph * CLIPS.walk.len, 1, run ? Math.max(s, 1.3) : s);
    else { const a = 0.75 * (run ? Math.max(s, 1.3) : s), w = Math.sin(p.walk * ch.rate); rot(B, 'LegL', -w * a); rot(B, 'LegR', w * a); rot(B, 'ArmL', w * a); rot(B, 'ArmR', -w * a); }
    if (run) { rot(B, 'Torso', -0.22); rot(B, 'Head', 0.16); rot(B, 'ArmL', 0, 0, -0.12); rot(B, 'ArmR', 0, 0, 0.12); }
    rot(B, 'Head', 0, 0.06 * Math.sin(p.walk * ch.rate), 0); // head counter-sways with the stride
    g.position.y += Math.abs(Math.cos(p.walk * ch.rate)) * (run ? 0.07 : 0.035);
    glance = run ? 0 : 0.35;
  } else {
    clip(B, 'idle', tt * 0.6);
    // breathing, arm sway and slow weight shifts; crowd members get one of a few stances so nobody is a copy
    const br = Math.sin(tt * 2.1), sh = Math.sin(tt * 0.55 + ch.ph * 4);
    rot(B, 'Torso', 0.018 * br * live, 0, 0.025 * sh * live);
    rot(B, 'LegL', 0, 0, -0.025 * sh * live); rot(B, 'LegR', 0, 0, -0.025 * sh * live);
    rot(B, 'ArmL', 0.05 * Math.sin(tt * 0.9) * live, 0, -(0.05 + 0.03 * br) * live);
    rot(B, 'ArmR', 0.05 * Math.sin(tt * 0.9 + 1.7) * live, 0, (0.05 + 0.03 * br) * live);
    rot(B, 'Head', 0.025 * br * live);
    if (crowd) {
      const st = ch.style;
      if (st === 1) { rot(B, 'ArmL', 0.42, 0, 0.12); rot(B, 'ArmR', 0.42, 0, -0.12); } // hands together in front
      if (st === 2) { rot(B, 'Torso', 0.05, 0.12); rot(B, 'Head', 0, 0, 0.14); } // leaning back, head tilted
      if (st === 3) glance = 2.2; // looks around a lot
      if (st === 4) { rot(B, 'ArmR', 0.25 + 0.15 * Math.sin(tt * 1.7), 0, 0.15); rot(B, 'LegR', -0.12, 0, 0.06); } // fidgety, one foot out
      if (st === 5) { rot(B, 'Torso', -0.06); rot(B, 'Head', -0.1); } // slouched
    }
  }
  // --- idle glances: every few seconds the head turns somewhere else and settles there (pose to pose) ---
  if (glance > 0) {
    const per = 2.4 + 2.2 * ch.ph, x = t * ch.rate + ch.ph * per * 3, n = Math.floor(x / per), dt = (x - n * per);
    const tgt = m => (hash(m, ch.hs) > 0.42 ? (hash(m + 0.5, ch.hs) - 0.5) * 1.1 : 0);
    const y = lerp(tgt(n - 1), tgt(n), spr(dt, 2.2, 0.55)) * glance * (p.headY !== undefined ? 0.3 : 1);
    rot(B, 'Head', 0, Math.max(-1.1, Math.min(1.1, y)), 0);
  }
  if (p.look) { // nervous look-around: head sweeps side to side, the body follows a little
    const l = p.look === true ? 1 : p.look, a = Math.sin(t * 1.5 + ch.ph * 6) * 0.85 * l;
    rot(B, 'Head', 0.05 * l, a, 0); rot(B, 'Torso', 0, a * 0.25, 0);
  }
  // --- talking: a nod on every word, mouth flaps, and arm gestures that spring in on stressed words ---
  if (p.talk) {
    const tk = p.talk === true ? 1 : p.talk, W = lineWords(), T = curT;
    let mouth = false;
    for (let j = 0; j < W.length; j++) {
      const w = W[j], e = Math.max(w.e, w.s + 0.12);
      if (T >= w.s && T < e + 0.04) { const x = clamp((T - w.s) / (e - w.s)); rot(B, 'Head', -Math.sin(PI * x) * (0.05 + 0.07 * hash(j, ch.hs)) * tk); mouth = x < 0.7; }
      // gestures: about every third word, alternating arms / shapes; each eases into the next (pose to pose)
      if (hash(j, ch.hs + 9) > 0.62 || j === 0) {
        const dt = T - w.s, hold = 0.45 + 0.5 * hash(j, 3); if (dt < -0.15 || dt > hold + 0.8) continue;
        const gw = pop(dt, 5, 0.42) * (1 - spr(dt - hold, 3.2, 0.6)) * tk * (p.calm ? 0 : 1), kind = Math.floor(hash(j, ch.hs + 4) * 4);
        if (kind === 0 && !busyR) aim(B, 'ArmR', 1.05, 0, 0.22, gw);
        else if (kind === 1 && !busyL) aim(B, 'ArmL', 0.95, 0, -0.25, gw);
        else if (kind === 2 && !busyL && !busyR) { aim(B, 'ArmL', 0.8, 0, -0.25, gw); aim(B, 'ArmR', 0.8, 0, 0.25, gw); }
        else if (!busyR) aim(B, 'ArmR', 1.5, 0, 0.12, gw);
        rot(B, 'Torso', -0.04 * gw, 0.08 * gw * (kind === 1 ? -1 : 1));
      }
    }
    if (mouth && (ch.face === 'normal' || ch.face === 'talk')) ch.setFace('talk');
    else if (ch.face === 'talk') ch.setFace(p.face || ch.o.face || 'normal');
  }
  // --- arm actions (weights may come from snap(): they spring in with overshoot) ---
  if (p.hold) { aim(B, 'ArmR', 1.2 * p.hold, 0, -0.06, p.hold * 4); if (!p.talk) aim(B, 'ArmL', 1.2 * p.hold, 0, 0.06, p.hold * 4); }
  if (p.reach) { aim(B, 'ArmL', 2.5 * p.reach, 0, 0.1 * p.reach, p.reach * 3); aim(B, 'ArmR', 2.5 * p.reach, 0, -0.1 * p.reach, p.reach * 3); rot(B, 'Torso', -0.12 * p.reach); }
  if (p.point) { aim(B, 'ArmR', 1.6 * p.point, 0, 0.05, p.point * 3); rot(B, 'Torso', 0, -0.12 * p.point, 0); rot(B, 'Head', 0, -0.1 * p.point, 0); }
  if (p.waveR) { const w = p.waveR; aim(B, 'ArmR', -0.22, 0, 2.55 * w + Math.sin(t * 10 + ch.ph * 6) * 0.32 * w, w * 3); rot(B, 'Torso', 0, 0, 0.05 * w); rot(B, 'Head', 0, 0, -0.08 * w); }
  if (p.waveL) { const w = p.waveL; aim(B, 'ArmL', -0.22, 0, -2.55 * w - Math.sin(t * 10 + ch.ph * 6) * 0.32 * w, w * 3); rot(B, 'Torso', 0, 0, -0.05 * w); rot(B, 'Head', 0, 0, 0.08 * w); }
  if (p.armsUp) { const w = p.armsUp, j = Math.sin(t * 7 + ch.ph * 5) * 0.06 * Math.min(w, 1); aim(B, 'ArmL', -0.15, 0, -2.5 * w - j, w * 3); aim(B, 'ArmR', -0.15, 0, 2.5 * w + j, w * 3); rot(B, 'Torso', 0.08 * w); rot(B, 'Head', 0.22 * w); }
  if (p.ring) { aim(B, 'ArmR', -0.15, 0, 1.7 + Math.sin(t * 22) * 0.3); rot(B, 'Torso', 0, 0, 0.03 * Math.sin(t * 22)); }
  if (p.knock) { aim(B, 'ArmR', 1.75 - Math.max(0, Math.sin(t * 9)) * 0.5, 0, 0.1); }
  if (p.cheer) { // jump-for-joy emote on a per-person cycle
    const c = typeof p.cheer === 'number' ? p.cheer : 1, cy = 1.25 + 0.5 * ch.ph; clip(B, 'cheer', (tt % cy), c);
  }
  if (p.clap) clip(B, 'clap', tt * 1.4, typeof p.clap === 'number' ? p.clap : 1);
  // --- fear: hands up in front of the face, leaning away, trembling ---
  const sc = p.scared === true || p.cower ? 1 : (p.scared || 0);
  if (sc) {
    aim(B, 'ArmL', 1.95, 0, 0.42, sc * 2); aim(B, 'ArmR', 2.05, 0, -0.42, sc * 2);
    rot(B, 'Torso', 0.1 * sc); rot(B, 'Head', -0.12 * sc);
    rot(B, 'LegL', 0, 0, -0.07 * sc); rot(B, 'LegR', 0, 0, 0.07 * sc);
    const sh = Math.sin(t * 43 + ch.ph * 9) * sc; rot(B, 'Torso', 0, 0, 0.025 * sh); rot(B, 'Head', 0.03 * sh, 0.04 * Math.sin(t * 37));
  }
  if (p.fall) { const f = p.fall; clip(B, 'fall', tt, Math.min(1, f * 2)); rot(B, 'Torso', -0.5 * f); rot(B, 'Head', 0.3 * f); }
  if (p.float) { // dangling feet, arms a little out, head tilted
    const s = Math.sin(t * 1.7 + ch.ph * 3);
    rot(B, 'LegL', 0.12 * s, 0, -0.04); rot(B, 'LegR', -0.12 * s, 0, 0.04); rot(B, 'ArmL', 0.05, 0, -0.22); rot(B, 'ArmR', 0.05, 0, 0.22);
    rot(B, 'Head', 0, 0, 0.16 + 0.04 * s);
    g.position.y += p.float + Math.sin(t * 2) * 0.08;
  }
  // --- authored head direction on top ---
  if (p.headX || p.headY) rot(B, 'Head', -(p.headX || 0), p.headY || 0, 0);
  // --- write the pose ---
  for (const k of JK) { P[k].quaternion.copy(B[k].q); P[k].position.copy(ch.base[k]).add(B[k].p); }
  if (p.lie) g.rotation.set(-PI / 2, g.rotation.y + PI, 0); // on the back, head toward -Z (the pillow), face up
  // blink now and then (normal faces only)
  if (!p.talk && ch.face === 'normal') { const bp = 2.6 + 1.8 * ch.ph, x = (t + ch.ph * 5) % bp; if (x < 0.12) ch.setFace('closed'); }
  if (p.lookAt) ch._lk = { to: p.lookAt, w: p.lookW ?? 1 };
}
// heads that look at the camera or at the nearest person: resolved after the shot has placed the camera
const _v = v3(0, 0, 0), _v2 = v3(0, 0, 0);
function lookPass() {
  for (const ch of allChars) {
    const L = ch._lk; if (!L || !ch.g.userData.active) continue;
    let to = L.to;
    if (to === 'cam') to = camera.position;
    else if (to === 'camR') to = _v2.copy(camera.position).setY(-camera.position.y); // reflection-only people stare at the viewer through the water
    else if (to === 'near') {
      let best = null, bd = 1e9;
      for (const o of allChars) { if (o === ch || !o.g.userData.active || !o.g.visible) continue; const d = o.g.position.distanceToSquared(ch.g.position); if (d < bd) { bd = d; best = o; } }
      if (!best) continue; to = _v2.copy(best.g.position).add(v3(0, 1.6, 0));
    }
    ch.g.updateMatrixWorld(true); ch.P.Head.getWorldPosition(_v);
    const d = _v.subVectors(to, _v).applyQuaternion(_q.copy(ch.g.quaternion).invert());
    const yaw = clamp(Math.atan2(-d.x, -d.z), -1.15, 1.15), pit = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.5, 0.5);
    ch.P.Head.quaternion.slerp(_q.setFromEuler(_e.set(pit, yaw * 0.8, 0)), clamp(L.w));
    ch.P.Torso.quaternion.premultiply(_q.setFromEuler(_e.set(0, yaw * 0.2 * clamp(L.w), 0)));
  }
}
function walk(id, a, b, u, t, o = {}) { // walk from a to b, facing the way it goes
  const pos = a.clone().lerp(b, u); return S(id, pos, face2(a, b) + PI, { walk: t * (o.speed || 9), amp: o.amp ?? ((o.speed || 9) >= 13 ? 1 : 0.75), t, run: (o.speed || 9) >= 13, ...o });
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
const NOANGLE = new Set([1, 2, 3, 4, 6, 10, 23, 19, 20, 22, 27, 32]);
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
const DAN_HOUSE_DOOR = v3(8, 0.45, 9.1);
const SHOTS = [
  /*0 hook*/ (u, t) => { look('night', LAKE); cam(v3(0, 26, 30), v3(0, 9, 4), v3(0, 0, -14), v3(0, 1, -20), u, 50, 0, t); },
  /*1 someone behind you*/ (u, t) => {
    look('night', v3(2, 0, -6));
    const turned = u > 0.62;
    S('dan', v3(2, 0, -5.4), PI * (1 - snap(u, 0.62, 4, 0.5)), { t, face: turned ? 'scared' : 'normal', headX: 0.35 * (1 - snap(u, 0.6, 4, 0.6)), scared: snap(u, 0.7, 4, 0.45) * 0.55, look: turned ? 0.7 : 0 });
    if (!turned) S('ghost', v3(3.5, 0, -3.4), PI, { t, calm: true, headX: 0.1 });
    cam(v3(0.5, 4.6, -16), v3(1.2, 3.8, -12.8), v3(2.2, 0, -8.2), v3(2.2, 0.4, -7.2), u, 45, 0, t);
  },
  /*2 8PM bell, curtains, locks*/ (u, t, d) => {
    look('night', v3(-17, 0, 15));
    if (u < 0.45) { bellTower.rotation.z = Math.sin(t * 5) * 0.35; cam(v3(-15.5, 9.2, 6), v3(-16.2, 9.8, 8.5), v3(-17, 10.1, 15), v3(-17, 10.2, 15), seg(u, 0, 0.45), 40, 0, t); }
    else { setWindowsStaggered(1 - seg(u, 0.5, 0.95)); cam(v3(-13, 4.2, 1.5), v3(-11.5, 4.6, 2.2), v3(12, 3.2, 11), v3(14, 3.4, 11), seg(u, 0.45, 1), 55, 0, t); } // lights go out house by house, towards us
  },
  /*3 day lake*/ (u, t) => { look('day', LAKE); S('dan', v3(-1, 0, -4.8), PI, { t, headX: 0.12 }); cam(v3(-14, 4, -2), v3(10, 3.4, -3), v3(0, 0, -24), v3(0, 0.5, -26), u, 50, 0, t); },
  /*4 reflection doesn't wave back*/ (u, t) => {
    look('night', v3(2, 0, -6));
    const w = snap(u, 0.25, 4, 0.45);
    S('dan', v3(2, 0, -5.4), PI, { t, waveR: w * (1 - snap(u, 0.74, 4, 0.5)), noRefl: true, scared: snap(u, 0.76, 5, 0.45) * 0.6, face: u > 0.75 ? 'scared' : 'normal' });
    S('danT', v3(2, 0, -5.4), PI, { t, calm: true, face: u > 0.6 ? 'blank' : 'normal' }); // the reflection keeps still
    cam(v3(0.8, 4.2, -15), v3(1.4, 3.6, -12.4), v3(2, 0, -8.2), v3(2, 0.3, -7.4), u, 45, 0, t);
  },
  /*5 dad the inspector*/ (u, t) => {
    look('day', v3(13, 0, -6));
    S('dad', v3(13, 0.45, -7.5), 0.6, { t, talk: true, hold: 0.5, headY: -0.3 });
    S('dan', v3(14.4, 0.45, -6.3), PI + 0.8, { t, headX: -0.15, lookAt: v3(13, 2.6, -7.5), lookW: 0.7 });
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
    S('dad', BL(1.5, 0.7, -7.6), 0, { face: 'blank', t, calm: true, talk: u > 0.3, waveR: snap(u, 0.4, 3, 0.5) * 0.5 });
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
    S('dan', OF(0.8, 0, 0.6), PI - 0.15, { t, headX: -0.1, face: 'sad', lookAt: OF(0, 2.6, -3.3), lookW: 0.6 });
    cam(OF(2.6, 2.6, 2.6), OF(1.8, 2.5, 1.4), OF(0, 2.2, -3.1), OF(0, 2.3, -3.2), u, 40, 0, t);
  },
  /*10 Sophie hears her brother*/ (u, t) => {
    look('dusk', v3(-4, 0, 8));
    const a = v3(-4.2, 0, 7.0), b = v3(-3, 0, 2.5); // at her front gate (house_d at -5, 13), then off toward the lake
    if (u < 0.45) S('sophie', a, lerp(PI - 0.5, 0.2, snap(u, 0.25, 2.5, 0.55)), { t, headY: 0.5 * snap(u, 0.12, 4, 0.5) * (1 - snap(u, 0.3, 3, 0.6)), face: u > 0.25 ? 'blank' : 'normal' });
    else walk('sophie', a, b, seg(u, 0.45, 1), t, { face: 'blank', speed: 7 });
    const L = a.clone().lerp(b, seg(u, 0.45, 1)).add(v3(0.2, 1.5, -0.3)); // keep her framed while she stands, then walks
    cam(v3(-9.8, 2.6, 3.0), v3(-8.4, 2.3, 0.8), L, L, u, 45, 0, t); // from the street, her house behind her
  },
  /*11 only her shoes*/ (u, t) => { look('fog', v3(3, 0, -6)); shoes.visible = true; cam(v3(5.5, 1.6, -3.5), v3(3.9, 0.9, -5.2), v3(2.8, 0.1, -6.4), v3(2.85, 0.1, -6.4), u, 40, 0, t); },
  /*12 every house got a bell*/ (u, t) => {
    look('indoor', HALL); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 3; hallCurtains(0);
    cam(HL(-2.2, 2.2, -1.2), HL(-3.2, 1.7, -2.6), HL(-4.2, 1.2, -3.6), HL(-4.2, 1.2, -3.6), u, 42, 0, t);
  },
  /*13 knock knock knock*/ (u, t, d, ln) => {
    look('indoor', HALL); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 3; hallCurtains(0);
    frontDoor.position.z = -4.4 + knockShake(ln) * 0.05;
    S('dan', HL(1.2, 0, -0.6), 0.35, { t, face: u > 0.4 ? 'scared' : 'worried', scared: 0.2 + 0.75 * knockFlinch(), lookAt: HL(-1, 1.6, -4.4), lookW: 0.6 * snap(u, 0.15, 3, 0.6) });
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
      S('sophie', HL(2.2, 0.2, -6.6), PI, { t, face: 'normal', talk: true, calm: true }); porchLight.intensity = 6;
      cam(HL(2.2, 2.4, -1.4), HL(2.2, 2.2, -2.9), HL(2.2, 1.5, -6.6), HL(2.2, 1.5, -6.6), seg(u, 0.5, 1), 45, 0, t);
    }
  },
  /*15 dry, smiling, floating*/ (u, t) => {
    look('indoor', HALL); hallCurtains(0.25);
    if (u < 0.55) {
      S('sophie', HL(2.2, 0.2, -6.6), PI, { t, face: 'smile', calm: true, headX: -0.05 }); porchLight.intensity = 6;
      cam(HL(2.2, 2.3, -2.2), HL(2.2, 2.0, -3.6), HL(2.2, 2.0, -6.6), HL(2.2, 2.1, -6.6), seg(u, 0, 0.55), 42, 0, t);
    } else {
      S('sophie', HL(2.2, 0.2, -6.6), PI, { t, face: 'smile', calm: true, float: 0.6 * snap(u, 0.55, 1.5, 0.5) }); porchLight.intensity = 6;
      cam(HL(4.2, 0.9, -9.2), HL(3.7, 0.8, -8.6), HL(2.2, 0.7, -6.6), HL(2.2, 0.8, -6.6), seg(u, 0.55, 1), 45, 0, t);
      red.position.copy(HL(2.2, 2, -5)); red.intensity = 6 * seg(u, 0.9, 1);
    }
  },
  /*16 knocking from inside*/ (u, t) => {
    look('indoor', HALL); hallCurtains(0); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 1.2 + Math.sin(t * 30) * 0.6 * seg(u, 0.4, 0.5);
    const k = Math.max(0, Math.sin(t * 9)) * seg(u, 0.4, 1);
    red.position.copy(HL(0, 3, 2)); red.intensity = 4 * seg(u, 0.4, 0.5);
    if (u < 0.65) S('dan', HL(1, 0, 0.5), PI - 0.6 + snap(u, 0.42, 2.5, 0.5) * PI, { t, face: 'scared', look: 1 - snap(u, 0.4, 3, 0.6), scared: 0.3 + 0.6 * snap(u, 0.42, 5, 0.4) });
    else walk('dan', HL(1, 0, 0.5), HL(-4.4, 1.5, 3.5), seg(u, 0.65, 1), t, { speed: 14, face: 'scared' });
    cam(HL(3.2, 2.8, 5), HL(2.6, 2.6, 4.4), HL(-1, 1.5, 0), HL(-1.5, 1.6, 0.5), u, 48, 0.05 * k, t);
  },
  /*17 the old photograph*/ (u, t) => {
    look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4;
    S('mayor', OF(-1, 0, -1.2), 0.3, { t, point: snap(u, 0.1, 4, 0.45), talk: true });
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
    S('dad', v3(13, 0.45 - fall * 3.2, -10.2), PI, { t, headX: 0.5 * (1 - fall), noRefl: true, scared: snap(u, 0.45, 5, 0.45) * 0.45 * (1 - fall), fall, face: u > 0.45 ? 'scared' : 'normal' });
    S('dadT', v3(13, 0.45, -10.2), PI, { t, headX: 0.5, calm: true, face: 'smile', reach: snap(u, 0.4, 3, 0.4) });
    cam(v3(19, 3.4, -16.5), v3(18, 3.0, -15.6), v3(13, 1.3, -10.6), v3(13, 0.9, -10.8), u, 48, fall * 0.06, t);
  },
  /*21 festival, breaking the rule*/ (u, t) => {
    if (u < 0.4) { look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4; cam(OF(3, 2.7, -1), OF(3.6, 2.8, -2.6), OF(4.2, 2.8, -4.4), OF(4.2, 2.8, -4.4), seg(u, 0, 0.4), 40, 0, t); }
    else { look('night', DAN_HOUSE_DOOR); banners.visible = true; walk('dan', v3(8, 0, 7.6), v3(-2, 0, 3), seg(u, 0.4, 1), t, { speed: 8, look: 0.45 }); cam(v3(14, 3.4, 4), v3(5, 2.8, 0.5), v3(8, 1.2, 7.5), v3(-1, 1.2, 3), seg(u, 0.4, 1), 48, 0, t); }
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
    else { setWindowsStaggered(seg(u, 0.5, 0.95)); cam(v3(20, 4.4, 1.5), v3(18.5, 4.0, 2.2), v3(-4, 3.2, 11), v3(-6, 3.0, 11), seg(u, 0.5, 1), 58, 0.02, t); }
  },
  /*24 the festival has begun*/ (u, t) => {
    look('night', v3(0, 0, -4)); banners.visible = true; warm.position.set(0, 4, -3); warm.intensity = 6;
    for (let i = 0; i < 18; i++) { // everyone walks down to the shore (each at their own pace), stops, then cheers
      const x = -10 + (i % 9) * 2.4, z0 = 6 + Math.floor(i / 9) * 2, a = v3(x, 0, z0), b = v3(x * 0.8, 0, -4.2 - Math.floor(i / 9) * 1.5);
      const arr = 0.5 + 0.16 * hash(i, 24), k = seg(u, 0, arr), id = 'c' + i;
      if (k < 1) walk(id, a, b, k, t + i, { speed: 8 });
      else S(id, b, face2(a, b) + PI, { t: t + i, lookAt: i % 3 === 0 ? 'near' : undefined, lookW: 0.7, cheer: u > 0.7 ? snap(u, 0.7 + 0.06 * hash(i, 5), 4, 0.5) : 0, face: u > 0.7 && i % 2 ? 'happy' : undefined });
    }
    S('mayor', v3(0, 0, -6), 0, { t, armsUp: snap(u, 0.6, 3.5, 0.4), talk: u > 0.6, face: 'smile' });
    cam(v3(0, 5, -15), v3(0, 3.5, -12.5), v3(0, 1.5, 0), v3(0, 2.5, -6), u, 55, 0, t);
  },
  /*25 reflections climbing out*/ (u, t) => {
    look('night', v3(0, 0, -8)); banners.visible = true;
    for (let i = 0; i < 12; i++) { // the crowd hears the splashing, turns round to the lake one by one, and recoils
      const turn = snap(u, 0.12 + 0.3 * hash(i, 25), 2.5, 0.55), fear = snap(u, 0.42 + 0.2 * hash(i, 26), 5, 0.42);
      S('c' + i, v3(-9 + (i % 6) * 3.4, 0, -4.4 - Math.floor(i / 6) * 1.3), PI * (1 - turn) + (hash(i, 27) - 0.5) * 0.4, { t: t + i, face: fear > 0.3 ? 'scared' : turn > 0.5 ? 'worried' : 'normal', scared: fear * (0.6 + 0.4 * hash(i, 28)), look: (1 - turn) * 0.5 });
    }
    for (let i = 0; i < 14; i++) { // their reflections haul themselves out of the water, then stand still
      const r = seg(u, 0.05 + i * 0.03, 0.55 + i * 0.03);
      S('p' + i, v3(-10 + (i % 7) * 3.3, -2.8 + r * 2.8, -8.5 - Math.floor(i / 7) * 2.2), 0, { t: t + i, climb: r < 0.97, calm: true, reach: r < 0.97 ? 0 : 0.3, headX: r < 0.97 ? 0 : -0.1 });
    }
    cam(v3(3, 2.4, -16), v3(2, 2.0, -14.5), v3(0, 0.6, -5), v3(0, 0.8, -5), u, 55, 0.01, t);
  },
  /*26 black eyes*/ (u, t, d) => {
    look('night', v3(0, 0, -6)); warm.position.set(0, 2.8, -3.6); warm.intensity = 7;
    S('mayor', v3(0, 0, -6), PI, { t, face: u > 0.25 ? 'black' : 'smile', headX: 0.1, calm: true, talk: u > 0.3 });
    cam(v3(0, 2.15, -1.6), v3(0, 2.2, -3.6), v3(0, 2.3, -6), v3(0, 2.32, -6), u, 45, u < 0.3 ? 0 : 0.01, t);
  },
  /*27 my reflection waves*/ (u, t) => {
    look('night', v3(-6, 0, -14));
    S('dan', v3(-6, 1.13, -18.4), PI, { t, noRefl: true, face: 'scared', scared: 0.35 + 0.3 * snap(u, 0.5, 4, 0.5), headX: 0.3 });
    S('danT', v3(-6, 1.13, -18.4), PI, { t, waveR: snap(u, 0.08, 3, 0.45), talk: u > 0.45, calm: true, face: 'smile', headX: 0.3 });
    porchLight.position.set(-6, 3.5, -21); porchLight.intensity = 8;
    cam(v3(-6.8, 1.3, -28), v3(-6.5, 1.1, -26.5), v3(-6, 0.3, -18.4), v3(-6, 0.1, -18.6), u, 55, 0, t);
  },
  /*28 the mirror*/ (u, t, d, ln) => {
    look('indoor', BED); warm.position.copy(BL(0, 4, 0)); warm.intensity = 2; curtains(0);
    mirrorWet.visible = true;
    S('dan', BL(3.0, 0, 1.0), PI / 2, { t, noRefl: true, face: 'scared', scared: 0.25 + 0.6 * knockFlinch() });
    S('danT', BL(3.0, 0, 1.0), PI / 2, { t, calm: true, knock: knockShake(ln) > 0, talk: u > 0.6, face: u > 0.55 ? 'smile' : 'blank' });
    mirror.position.x = BED.x + 5.36 - knockShake(ln) * 0.03;
    cam(BL(0.2, 2.5, 3.2), BL(0.8, 2.4, 2.6), BL(5.4, 2.3, 1.2), BL(5.4, 2.4, 1.2), u, 45, knockShake(ln) * 0.03, t);
  },
  /*29 everyone is different*/ (u, t) => {
    look('day', v3(2, 0, 6));
    S('mom', v3(6, 0, 7.6), PI * 0.9, { face: 'blank', t, calm: true });
    S('friend', v3(1, 0, 5.5), 0.8, { face: 'blank', t, headY: -0.6 });
    dog.visible = true; dog.position.set(2.6, 0, 6.5); dog.rotation.y = -1.2; dog.position.y = Math.abs(Math.sin(t * 8)) * 0.15;
    S('dan', v3(3.6, 0, 3.6), -0.4, { t, face: 'sad', headX: 0.15, lookAt: v3(1, 1.6, 5.5), lookW: snap(u, 0.35, 3, 0.6) * 0.6 });
    cam(v3(1, 2.4, -2.5), v3(2.5, 2.2, -1.5), v3(3.5, 1.2, 6), v3(3.5, 1.2, 6.5), u, 50, 0, t);
  },
  /*30 I disappeared three years ago*/ (u, t) => {
    look('fog', v3(0, 0, 4));
    const ch = S('dan', v3(5, 0, 4), 0, { t, face: 'sad', hold: 0.6, headX: 0.35 });
    setOpacity(ch, u > 0.55 ? lerp(1, 0.25, seg(u, 0.55, 0.9)) : 1);
    for (let i = 0; i < 6; i++) { const sp = 0.85 + 0.3 * hash(i, 30), dir = i % 2 ? 1 : -1; walk('c' + i, v3(-12 * dir + i * 1.5, 0, 4.6 + (i % 2)), v3(12 * dir + i * 1.5 - dir * 24 * (1 - sp), 0, 4.6 + (i % 2)), u, t * sp + i, { speed: 7, sad: i === 3 }); } // nobody looks at him
    cam(v3(5, 2.2, -4), v3(5, 1.8, -1.0), v3(5, 1.6, 4), v3(5, 1.6, 4), u, 45, 0, t);
  },
  /*31 the person in my house isn't me*/ (u, t) => {
    look('night', DAN_HOUSE_DOOR); warm.position.set(8, 2.5, 8.4); warm.intensity = 5;
    houseDoorOpen(true);
    S('danI', v3(8, 0.45, 8.95), 0, { t, calm: true, face: u > 0.55 ? 'black' : 'smile', waveR: snap(u, 0.1, 3, 0.45) * (1 - 0.6 * snap(u, 0.55, 3, 0.6)), lookAt: 'cam', lookW: 0.8 });
    cam(v3(5, 2.4, -1), v3(7.2, 2.1, 4.2), v3(8, 1.75, 9), v3(8, 2.05, 9), u, 42, 0, t);
  },
  /*32 never look at the lake after dark*/ (u, t) => {
    look('night', LAKE); warm.position.set(0, 5, -9); warm.intensity = 10;
    for (let i = 0; i < 18; i++) S('r' + i, v3(-12 + (i % 9) * 3, 0.05, -12 - Math.floor(i / 9) * 4), 0, { t: t + i, calm: true, lookAt: 'camR', lookW: snap(u, 0.2 + 0.4 * hash(i, 32), 2, 0.6) });
    S('dadU', v3(-1.5, 0.05, -10.5), 0, { t, face: 'sad', calm: true }); S('sophieT', v3(1.5, 0.05, -10.5), 0, { t, face: 'blank', calm: true, lookAt: 'camR' });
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
// a startled jolt on every knock: anticipation, spring up, settle back
function knockFlinch() { let f = 0; for (const k of knockTimes) { const dt = curT - k; if (dt > -0.15 && dt < 1.5) f = Math.max(f, pop(dt, 6, 0.4) * (1 - spr(dt - 0.3, 2.5, 0.7))); } return f; }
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
  lookPass();
  renderer.render(scene, camera);
  ctx.filter = curLook.night ? 'saturate(1.35) contrast(1.12)' : 'saturate(1.28) contrast(1.1) sepia(0.1)'; ctx.drawImage(glCanvas, 0, 0); ctx.filter = 'none';
  grade(t, i, u); drawCaption(t);
}

// ---------- boot ----------
async function boot() {
  const loader = new GLTFLoader();
  const names = ['avatar', 'avatar_kid', 'house', 'house_a', 'house_b', 'house_c', 'house_d', 'tree', 'bridge', 'townhall', 'handbell', 'lamp', 'frame', 'rock'];
  await Promise.all(names.map(async n => G[n] = await loader.loadAsync(`../assets/${n}.glb`)));
  RMETA = await (await fetch('../assets/rbx/meta.json')).json();
  try { loadClips(await (await fetch('../anims/r6.json')).json()); } catch (e) { console.warn('anims/r6.json missing: procedural walk only'); }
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
  // (sorted along the street so the lights go out / come on as a wave across the town)
  houseWins = windowMats.filter(m => m.name === 'Window').sort((a, b) => (a.userData.hx ?? 0) - (b.userData.hx ?? 0));
  // Daniel's front door: the 'Door' node of house_a at (8, 0, 13); its leaf spans x 7.35..8.65, y 0.45..2.85, z 9.15..9.4
  if (danHouse) danHouse.traverse(n => { if (n.name === 'Door' && !houseDoorMesh) houseDoorMesh = n; });
  houseDoorHole = addBox(world, [1.3, 2.4, 0.06], [8, 1.65, 9.32], new THREE.MeshBasicMaterial({ color: 0x1a0f06 }));
  bakePhotos();
  buildCaptions();
  window.EVENTS = buildEvents(); FLASHES = window.EVENTS.filter(e => e.id === 'sting').map(e => e.t);
  if (Q.get('lab')) window.LAB = { S, CH, cam, look, v3, camera, renderer, scene, allChars, resetChar, walk, pose, CUR, ctx, glCanvas, setCurT: x => { curT = x; } };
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
