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
// Roblox 'Future'-style rig: one warm key (sun / moon) with soft shadows, a cool sky fill (hemisphere),
// a warm practical (point light, shadowed indoors) and a second unshadowed practical that sits in the nearest lamp.
const hemi = new THREE.HemisphereLight(0xffffff, 0x445544, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 170 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035;
scene.add(sun, sun.target);
const warm = new THREE.PointLight(0xffb060, 0, 18, 1.6); scene.add(warm);
warm.shadow.mapSize.set(512, 512); warm.shadow.camera.near = 0.15; warm.shadow.camera.far = 18; warm.shadow.bias = -0.003; warm.shadow.normalBias = 0.04;
const prac = new THREE.PointLight(0xffa850, 0, 9, 1.8); scene.add(prac); // the lamp nearest the action (interiors)
const red = new THREE.PointLight(0xff2020, 0, 30, 1.2); scene.add(red);

// ---------- sky ----------
// Painted once at boot into an equirectangular canvas (x = azimuth, y = elevation; the horizon is y 512).
// The sun / moon glow is painted where the key light comes from, so the shadows agree with the sky.
const SKY_W = 2048, SKY_H = 1024;
function skyXY(dir) { // a world direction -> canvas pixel on the sky sphere
  const d = dir.clone().normalize(), phi = Math.atan2(d.z, -d.x), el = Math.asin(d.y);
  return [((phi / (2 * PI)) % 1 + 1) % 1 * SKY_W, (0.5 - el / PI) * SKY_H];
}
function paintSky(o) {
  const c = document.createElement('canvas'); c.width = SKY_W; c.height = SKY_H; const g = c.getContext('2d'), r = rng(o.seed);
  const HZ = SKY_H / 2;
  // 1. gradient: zenith -> mid -> warm band at the horizon; below the horizon the fog colour (the ground hides it anyway)
  const gr = g.createLinearGradient(0, 0, 0, HZ);
  o.grad.forEach(([s, col]) => gr.addColorStop(s, col));
  g.fillStyle = gr; g.fillRect(0, 0, SKY_W, HZ); g.fillStyle = o.below; g.fillRect(0, HZ, SKY_W, SKY_H - HZ);
  const wrap = (x, f) => { for (const dx of [-SKY_W, 0, SKY_W]) f(x + dx); };
  // 2. the sun's (moon's) glow: a wide warm bloom and a tight hot core, squashed a little sideways like a real low sun
  const [sx, sy] = o.sunAt ? skyXY(o.sunAt) : [0, 0];
  if (o.glow) wrap(sx, x => {
    g.save(); g.translate(x, sy); g.scale(1.6, 1);
    for (const [rad, col] of o.glow) { const rg = g.createRadialGradient(0, 0, 0, 0, 0, rad); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(-rad, -rad, rad * 2, rad * 2); }
    g.restore();
  });
  // 3. stars (night): many faint, a few bright, none near the horizon haze
  for (let i = 0; i < (o.stars || 0); i++) {
    const x = r() * SKY_W, y = Math.pow(r(), 1.3) * HZ * 0.85, b = Math.pow(r(), 3);
    g.fillStyle = `rgba(230,236,255,${0.25 + 0.75 * b})`; g.fillRect(x, y, b > 0.6 ? 2 : 1, b > 0.6 ? 2 : 1);
  }
  // 4. cumulus: each cloud is a cluster of round puffs: a shaded underside first, then the lit body, then a hot rim on the
  //    side that faces the sun. Clouds near the horizon are flatter and smaller (perspective), and fade into the haze.
  const cl = o.clouds;
  if (cl) for (let i = 0; i < cl.n; i++) {
    const cx = r() * SKY_W, el = Math.pow(r(), cl.pow ?? 1.1), cy = HZ - 14 - el * HZ * 0.62; // most clouds sit lowish in the sky
    const pers = 0.35 + 0.65 * el, w = (60 + r() * 170) * (0.55 + 0.6 * pers), flat = 0.38 + 0.3 * pers;
    const fade = clamp((HZ - cy) / 60) * (cl.alpha ?? 1);
    // which way is the sun from this cloud (for the rim light), wrapped around the sphere
    let dx = sx - cx; if (dx > SKY_W / 2) dx -= SKY_W; if (dx < -SKY_W / 2) dx += SKY_W;
    const toward = Math.sign(dx) || 1, near = clamp(1 - Math.abs(dx) / (SKY_W * 0.32)); // clouds near the sun glow most
    const puffs = []; const np = 8 + Math.floor(r() * 8);
    for (let k = 0; k < np; k++) {
      const px = (r() - 0.5) * w * 1.7, rad = w * (0.2 + r() * 0.26) * (1 - Math.abs(px) / (w * 1.4));
      puffs.push([px, -rad * (0.35 + r() * 0.5) * flat * 1.6, Math.max(rad, w * 0.08)]);
    }
    const blob = (col, ox, oy, sc, soft) => wrap(cx, X => {
      for (const [px, py, rad] of puffs) {
        const x = X + px + ox, y = cy + py * 1 + oy, rr2 = rad * sc;
        const rg = g.createRadialGradient(x, y, rr2 * soft, x, y, rr2); rg.addColorStop(0, col); rg.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
        g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, rr2, rr2 * flat * 1.25, 0, 0, 2 * PI); g.fill();
      }
    });
    g.globalAlpha = fade;
    blob(cl.shade, 0, w * 0.06, 1.0, 0.72);                       // the base: grey-violet underside
    blob(cl.body, -toward * w * 0.02, -w * 0.05, 0.86, 0.78);       // the lit body
    g.globalAlpha = fade * (0.35 + 0.65 * near);
    blob(cl.rim, toward * w * 0.07, -w * 0.09, 0.58, 0.45);         // the rim facing the sun
    g.globalAlpha = 1;
    // a flat dark base line under the cloud (cumulus have flat bottoms)
    g.globalAlpha = fade * 0.5; const bg = g.createLinearGradient(0, cy, 0, cy + w * 0.12); bg.addColorStop(0, cl.shade); bg.addColorStop(1, cl.shade.replace(/[\d.]+\)$/, '0)'));
    wrap(cx, X => { g.fillStyle = bg; g.beginPath(); g.ellipse(X, cy + w * 0.02, w * 0.75, w * 0.07, 0, 0, 2 * PI); g.fill(); }); g.globalAlpha = 1;
  }
  // 5. thin high streaks (cirrus) catching the light
  if (o.cirrus) for (let i = 0; i < o.cirrus[0]; i++) {
    const x = r() * SKY_W, y = 60 + r() * HZ * 0.5, len = 120 + r() * 300;
    wrap(x, X => { const lg = g.createLinearGradient(X - len, 0, X + len, 0); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.5, o.cirrus[1]); lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lg; g.beginPath(); g.ellipse(X, y, len, 3 + r() * 6, (r() - 0.5) * 0.08, 0, 2 * PI); g.fill(); });
  }
  // 6. horizon haze, then a far ring of hills and tree tops melting into the fog colour
  const hz = g.createLinearGradient(0, HZ - 90, 0, HZ); hz.addColorStop(0, o.haze.replace(/[\d.]+\)$/, '0)')); hz.addColorStop(1, o.haze);
  g.fillStyle = hz; g.fillRect(0, HZ - 90, SKY_W, 90);
  if (o.hills) for (const [col, hgt, step, sd] of o.hills) {
    const rh = rng(sd); g.fillStyle = col; g.beginPath(); g.moveTo(0, HZ + 4);
    let y = HZ - hgt; for (let x = 0; x <= SKY_W; x += step) { // rolling hills with bumpy tree tops on them
      const hill = hgt * (0.55 + 0.45 * Math.sin(x / SKY_W * 2 * PI * 3 + sd) * Math.sin(x / SKY_W * 2 * PI * 7 + sd * 2));
      y = HZ - hill - rh() * hgt * 0.35; g.lineTo(x, y); g.lineTo(x + step * 0.5, y - rh() * hgt * 0.25);
    }
    g.lineTo(SKY_W, HZ + 4); g.closePath(); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// key-light directions (also used by LOOKS below: keep in step)
const SUN_DAY = v3(40, 22, 30), SUN_DUSK = v3(-50, 13, -40), MOON_AT = v3(-120, 150, -380);
const SKIES = {
  // golden hour: deep saturated blue overhead, peach at the horizon, big lit cumulus
  day: paintSky({ seed: 11, sunAt: SUN_DAY, below: '#e9c99c', haze: 'rgba(255,214,160,0.85)',
    grad: [[0, '#1f5bbd'], [0.5, '#3f83d8'], [0.8, '#64a2e4'], [0.92, '#a9c8e4'], [0.975, '#ffdcae'], [1, '#ffc88a']],
    glow: [[620, 'rgba(255,190,120,0.55)'], [210, 'rgba(255,224,170,0.75)'], [46, 'rgba(255,250,232,1)'], [26, 'rgba(255,255,250,1)']],
    clouds: { n: 38, shade: 'rgba(146,158,186,0.95)', body: 'rgba(255,250,244,0.98)', rim: 'rgba(255,214,146,1)' },
    cirrus: [26, 'rgba(255,236,214,0.35)'],
    hills: [['rgba(150,150,150,0.0)', 1, 64, 1], ['rgba(122,140,140,0.55)', 26, 22, 3], ['rgba(84,104,92,0.75)', 15, 12, 7]] }),
  dusk: paintSky({ seed: 23, sunAt: SUN_DUSK, below: '#8a5a62', haze: 'rgba(255,150,96,0.8)',
    grad: [[0, '#1d2050'], [0.4, '#4a3c7a'], [0.7, '#b0607a'], [0.9, '#f08a5a'], [1, '#ffb070']],
    glow: [[640, 'rgba(255,120,70,0.5)'], [200, 'rgba(255,170,100,0.7)'], [40, 'rgba(255,236,190,1)']],
    clouds: { n: 40, shade: 'rgba(80,52,92,0.9)', body: 'rgba(196,110,130,0.9)', rim: 'rgba(255,170,110,0.95)' },
    cirrus: [30, 'rgba(255,160,130,0.4)'],
    hills: [['rgba(70,46,72,0.7)', 26, 22, 3], ['rgba(40,28,48,0.85)', 15, 12, 7]] }),
  // moonlit night: deep blue, a cold halo round the moon, faint stars, a few dark clouds with moonlit edges
  night: paintSky({ seed: 37, sunAt: MOON_AT, below: '#141e36', haze: 'rgba(40,58,98,0.8)', stars: 1600,
    grad: [[0, '#02050e'], [0.45, '#071430'], [0.8, '#15284e'], [1, '#2b4170']],
    glow: [[360, 'rgba(90,120,190,0.35)'], [90, 'rgba(170,190,240,0.45)']],
    clouds: { n: 22, shade: 'rgba(8,12,28,0.9)', body: 'rgba(22,32,58,0.85)', rim: 'rgba(84,104,150,0.6)', alpha: 0.8 },
    hills: [['rgba(14,22,40,0.85)', 24, 22, 3], ['rgba(6,10,22,0.95)', 14, 12, 7]] }),
  fog: paintSky({ seed: 41, below: '#c0c8cc', haze: 'rgba(200,208,212,1)',
    grad: [[0, '#7f8b96'], [0.6, '#aab4bc'], [1, '#c6cdd2']],
    clouds: { n: 30, shade: 'rgba(150,158,166,0.6)', body: 'rgba(214,220,224,0.6)', rim: 'rgba(230,234,236,0.4)' } }),
};
const skyMat = new THREE.MeshBasicMaterial({ map: SKIES.day, side: THREE.BackSide, depthWrite: false, fog: false });
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), skyMat); sky.renderOrder = -1; scene.add(sky);
const stars = (() => { // a few bright stars as points on top of the painted ones (they stay sharp at any size)
  const r = rng(7), pts = [];
  for (let i = 0; i < 160; i++) { const a = r() * PI * 2, b = (0.12 + 0.88 * r()) * 0.5 * PI; pts.push(Math.cos(a) * Math.cos(b) * 450, Math.sin(b) * 450, Math.sin(a) * Math.cos(b) * 450); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe6ff, size: Math.max(1, 1.5 * W / 540), sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
})(); sky.add(stars);
const moon = new THREE.Mesh(new THREE.CircleGeometry(13, 32), new THREE.MeshBasicMaterial({ color: 0xf6f3e2, fog: false }));
moon.position.copy(MOON_AT).setLength(440); moon.lookAt(0, 0, 0); sky.add(moon);

const LOOKS = { // fog colours match the painted horizon; hemi = cool sky fill over warm ground bounce
  day: { sky: 'day', fog: [0xeccaa0, 60, 290], hemi: [0xb8d2ff, 0x8a6a48, 1.0], sun: [0xffc58a, 3.9, SUN_DAY], exp: 1.02, night: false, water: 0x9fb0b4 },
  night: { sky: 'night', fog: [0x16233f, 32, 165], hemi: [0x7088b8, 0x221d26, 1.05], sun: [0xb2c4ea, 1.95, v3(-30, 50, -40)], exp: 1.2, night: true, water: 0xb0bccc },
  dusk: { sky: 'dusk', fog: [0x7a5260, 40, 200], hemi: [0xb0a0e0, 0x4a2c30, 0.85], sun: [0xffa874, 2.2, SUN_DUSK], exp: 1.02, night: false, water: 0x7a7080 },
  fog: { sky: 'fog', fog: [0xb4bec4, 6, 55], hemi: [0xdde4ea, 0x667066, 1.1], sun: [0xfff4e4, 0.7, v3(20, 40, 20)], exp: 1.0, night: false, water: 0x8a9498 },
  indoor: { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x7a8cc0, 0x3a2818, 0.85], sun: [0x9ab4ff, 0.9, v3(-10, 40, 30)], exp: 1.3, night: true, indoor: true, water: 0xb0bccc },
  office: { sky: 'day', fog: [0x000000, 200, 600], hemi: [0xfff0dc, 0x5a3c26, 0.85], sun: [0xffcf98, 1.8, v3(20, 40, 30)], exp: 1.05, night: false, indoor: true, water: 0x8fa3a8 },
};
let curLook = null, curLookName = 'day';
function look(name, focus = v3(0, 0, 0)) {
  const L = LOOKS[name]; curLook = L; curLookName = name;
  skyMat.map = SKIES[L.sky]; skyMat.needsUpdate = true;
  scene.fog = new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]);
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
  sun.color.set(L.sun[0]); sun.intensity = L.sun[1];
  sun.position.copy(focus).add(_ld.copy(L.sun[2]).setLength(80)); sun.target.position.copy(focus);
  renderer.toneMappingExposure = L.exp; stars.visible = moon.visible = L.night;
  waterLook(name, L);
  setWindows(L.night ? 1 : 0);
  lampFx(L.night, focus, !!L.indoor);
  warm.intensity = 0; red.intensity = 0; warm.color.set(L.indoor ? 0xffc890 : 0xffb060);
}
const _ld = v3(0, 0, 0);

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
// every face file is also loadable by its own name (f_<file>): the cast v2 face plans (meta_cast_v2.json) point at them
for (const f of ['neutral', 'blank', 'terror', 'sad', 'sleep', 'evil', 'worried', 'grin', 'happy', 'talk', 'shock', 'c_angry', 'c_cry', 'c_grin', 'c_happy', 'c_neutral', 'c_sad', 'c_shock', 'c_smug', 'c_sus', 'c_talk', 'c_worried']) FACE_PNG['f_' + f] = f;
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
// glow at night: windows, lamp / lantern glass, the bridge lanterns ('Glow'); not plain glass jars
const GLOWS = m => m.name === 'Window' || m.name === 'LampGlass' || m.name === 'Glow' || (/glass|neon/i.test(m.name) && !/^(Glass|JarGlass)$/.test(m.name));
const SIZE = {}; // asset height (for shadow decisions)
function assetH(name) {
  if (SIZE[name] === undefined) { const b = new THREE.Box3().setFromObject((G[name] || RBX[name]).scene); SIZE[name] = b.max.y - b.min.y; }
  return SIZE[name];
}
// place a model. Materials are shared between copies unless the copy is recoloured (o.clone / recolor) or has
// house windows (each house keeps its own 'Window' so the lights can go out one house at a time).
// o: { rx, rz, sx, parent, clone, shadow (cast), tint }
function place(name, pos, ry = 0, s = 1, recolor = null, o = {}) {
  const ob = (G[name] || RBX[name]).scene.clone(true);
  if (name === 'm_pine') ob.traverse(n => { if (n.isMesh) { const c = n.material.color; if (c.r > 0.75 && c.g > 0.75 && c.b > 0.75) { n.material = n.material.clone(); n.material.color.setHex(0x3f7a3a); } } });
  ob.position.copy(pos); ob.rotation.set(o.rx || 0, ry, o.rz || 0); ob.scale.setScalar(s); if (o.sx) ob.scale.x *= o.sx;
  const cast = o.shadow ?? (assetH(name) * s > 1.1);
  ob.traverse(n => {
    if (!n.isMesh) return; n.castShadow = cast; n.receiveShadow = true;
    const nm = n.material.name;
    if (o.clone || nm === 'Window' || (recolor && recolor[nm]) || o.tint) n.material = n.material.clone();
    if (recolor && recolor[nm]) n.material.color.set(recolor[nm]);
    if (o.tint && nm === o.tint[0]) n.material.color.multiply(new THREE.Color(o.tint[1]));
    if (nm === 'Window') n.material.userData.hx = pos.x + pos.z * 0.01;
    if (GLOWS(n.material) || /_glass|_neon/.test(n.name)) { if (!windowMats.includes(n.material)) windowMats.push(n.material); }
  });
  (o.parent || world).add(ob); if (LAMP_FX[name]) LAMPS.push({ ob, name, parent: o.parent || world }); return ob;
}
// ---------- practical glow: halos round lamp glass, warm pools on the ground under street lamps and torches ----------
// (cheap fakes: additive sprites and decals, switched on with the night looks; the real lights are 'warm' and 'prac')
const LAMP_FX = { st_lamp_classic: { halo: 2.2, pool: 4.2 }, fs_torch: { halo: 1.3, pool: 2.6, flick: 1 }, in_lamp_table: { halo: 1.1, inside: 1 }, in_lamp_floor: { halo: 1.3, inside: 1 }, in_ceiling_lamp: { halo: 1.4, inside: 1 } };
const LAMPS = [], LAMP_OBJS = [];
function glowTex(stops) { return canvasTex(128, 128, (g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); stops.forEach(([s, c]) => rg.addColorStop(s, c)); g.fillStyle = rg; g.fillRect(0, 0, w, w); }); }
function buildLampFx() {
  const haloT = glowTex([[0, 'rgba(255,240,200,1)'], [0.12, 'rgba(255,200,120,0.75)'], [0.4, 'rgba(255,150,60,0.22)'], [1, 'rgba(255,120,40,0)']]);
  const poolT = glowTex([[0, 'rgba(255,190,110,0.9)'], [0.35, 'rgba(255,160,80,0.45)'], [0.75, 'rgba(255,130,60,0.1)'], [1, 'rgba(0,0,0,0)']]);
  const haloM = new THREE.SpriteMaterial({ map: haloT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true });
  const poolM = new THREE.MeshBasicMaterial({ map: poolT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const bb = new THREE.Box3(), c = v3(0, 0, 0);
  for (const L of LAMPS) {
    const K = LAMP_FX[L.name]; L.ob.updateMatrixWorld(true); bb.makeEmpty();
    L.ob.traverse(n => { if (n.isMesh && n.material.name === 'LampGlass') bb.expandByObject(n); });
    if (bb.isEmpty()) continue; bb.getCenter(c);
    const lp = L.parent.worldToLocal(c.clone()); L.glass = c.clone();
    const h = new THREE.Sprite(haloM); h.scale.setScalar(K.halo); h.position.copy(lp); h.renderOrder = 5; h.userData.k = K; L.parent.add(h); LAMP_OBJS.push(h);
    if (K.pool) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(K.pool * 2, K.pool * 2), poolM); p.rotation.x = -PI / 2;
      p.position.copy(L.parent.worldToLocal(v3(c.x, gy(c.x, c.z) + 0.03, c.z))); p.renderOrder = 4; L.parent.add(p); LAMP_OBJS.push(p);
    }
  }
}
function lampFx(on, focus, indoor) {
  for (const o of LAMP_OBJS) o.visible = on;
  prac.intensity = 0; prac.distance = 9;
  if (!indoor) return;
  let best = null, bd = 1e9; // the room's own lamp nearest the action lights it
  for (const L of LAMPS) { if (!L.glass || !LAMP_FX[L.name].inside) continue; const d = L.glass.distanceToSquared(focus); if (d < bd) { bd = d; best = L; } }
  if (best && bd < 100) { prac.position.copy(best.glass); prac.intensity = on ? 3.2 : 1.2; }
}
// ground height: the sidewalks are 0.16 kerbs (z 0.55..2.05 and 5.95..7.45)
const gy = (x, z) => (Math.abs(z - 1.3) < 0.75 || Math.abs(z - 6.7) < 0.75) && Math.abs(x) < 80 ? 0.16 : 0;
// one hand-typed prop: P('st_trashcan', x, z, ry, s, opts) sits on the ground at (x, z); opts.y overrides the height
function P(name, x, z, ry = 0, s = 1, o = {}) { return place(name, v3(x, o.y ?? gy(x, z), z), ry, s, o.rc || null, o); }
// many copies of a small prop as instanced meshes (still hand-placed: every entry is typed in): [x, z, ry, s, y?]
function inst(name, list, o = {}) {
  const src = G[name].scene; src.updateMatrixWorld(true);
  const M = new THREE.Matrix4(), Mp = new THREE.Matrix4(), Qt = new THREE.Quaternion(), g = new THREE.Group();
  src.traverse(n => {
    if (!n.isMesh) return;
    const im = new THREE.InstancedMesh(n.geometry, n.material, list.length);
    list.forEach((e, i) => { Qt.setFromEuler(new THREE.Euler(e[5] || 0, e[2] || 0, e[6] || 0)); Mp.compose(v3(e[0], e[4] ?? gy(e[0], e[1]), e[1]), Qt, v3(e[3] || 1, e[3] || 1, e[3] || 1)); im.setMatrixAt(i, M.multiplyMatrices(Mp, n.matrixWorld)); });
    im.castShadow = !!o.shadow; im.receiveShadow = true; g.add(im);
    if (GLOWS(n.material) && !windowMats.includes(n.material)) windowMats.push(n.material);
  });
  (o.parent || world).add(g); return g;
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
    const o = place(v[0], v3(x, 0, z), PI, 1, rc, { clone: true, shadow: true }); if (v[1]) o.scale.x = -1;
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
  townhall = place('townhall', v3(-17, 0, 15), PI, 1.6, null, { shadow: true });
  place('m_house_small', v3(14.5, 0, -1.2), PI * 0.02, 0.24); // inspector's office (the new houses are too deep for the lot by the dock)
  place('bridge', v3(-6, 0, -13), 0, 1, null, { shadow: true });
  dressStreet(); dressSquare(); dressShore(); buildFestival();
  const r = rng(3); // far tree line (background only: never framed close)
  for (let i = 0; i < 60; i++) {
    const a = r() * PI * 2, d = LR + 4 + r() * 22; const p = v3(LAKE.x + Math.cos(a) * d, 0, LAKE.z + Math.sin(a) * d);
    if (p.z > -9 && Math.abs(p.x) < 30) continue; // keep the town shore open
    place('m_pine', p, r() * PI, 0.2 + r() * 0.1);
  }
  for (let i = 0; i < 18; i++) { const x = -60 + i * 7 + r() * 3; if (Math.abs(x) < 46) continue; place('m_pine', v3(x, 0, 8 + r() * 25), r() * 3, 0.22 + r() * 0.1); }
  for (let i = 0; i < 10; i++) { const a = PI * 0.2 + r() * PI * 0.6; place('rock', v3(LAKE.x + Math.cos(a) * (LR + 1), 0, LAKE.z - Math.sin(a) * (LR + 1)), r() * 3, 0.6 + r() * 0.8); }
  // the note the father holds under the water (drawn flipped vertically: it reads the right way round in the reflection)
  note = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.08), new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide, map: canvasTex(512, 280, (g, w, h) => {
      g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2); g.scale(1, -1); g.fillStyle = '#7a0a0a';
      g.font = '900 58px Cap'; g.textAlign = 'center'; g.fillText("DON'T LET THEM", 0, -18); g.fillText('RING THE BELL', 0, 56);
    })
  }));
  note.userData = { reflOnly: true, active: false }; note.visible = false; world.add(note); tagged.push(note);
}
let shoes, banners, note, danHouse, townhall, memorial, danGate, sophieGate, rowboat;

// ---------- set dressing: every prop is typed in by hand (position, turn, scale), nothing on a fixed-step loop ----------
// Sizes / pivots are the kit contracts (reports.json). House fronts are at z 9.35 (porches reach 7.8), the fence line is
// z 7.62, the sidewalks are 0.16 kerbs at z 1.3 / 6.7, the road is z 2..6. The lake shore (sand) is a ring r 15.8..17.8.
function fence(x, z, ry = 0, sx = 1, o = {}) { return P('st_picket_fence', x, z, ry, 1, { sx, ...o }); }
function gate(x, z, open = 0, ry = 0) { const g = P('st_gate', x, z, ry); const h = g.getObjectByName('GateHinge'); if (h) h.rotation.y = open; g.userData.hinge = h; return g; }
function chalk(w, h, draw) { return new THREE.MeshStandardMaterial({ map: canvasTex(w, h, draw), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }
function decal(mat, x, y, z, w, h, ry = 0, parent = world) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.set(-PI / 2, 0, ry); m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m; }
function poster(lines, col = '#c0392b', w = 200, h = 280) {
  return new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(w, h, (g) => {
    g.fillStyle = '#f4eedf'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.font = `900 ${w * 0.2}px Cap`; g.textAlign = 'center'; g.fillText(lines[0], w / 2, h * 0.17);
    g.fillStyle = '#d9cfb8'; g.fillRect(w * 0.2, h * 0.24, w * 0.6, h * 0.42); g.fillStyle = '#6a5a48'; g.beginPath(); g.arc(w / 2, h * 0.4, w * 0.12, 0, 2 * PI); g.fill(); g.fillRect(w * 0.32, h * 0.5, w * 0.36, h * 0.16);
    g.fillStyle = '#222'; g.font = `800 ${w * 0.11}px Cap`; lines.slice(1).forEach((l, i) => g.fillText(l, w / 2, h * (0.78 + i * 0.1)));
  }) });
}
function dressStreet() {
  // street lamps: irregular spacing, one old pole leaning
  for (const [x, z, ry, rz] of [[-38.5, 1.0, 0.1, 0], [-27.0, 1.0, -0.05, 0], [-16.4, 1.1, 0.02, 0], [-9.5, 1.0, 0.12, 0], [1.2, 1.0, -0.08, 0], [12.8, 1.0, 0.04, 0],
    [25.0, 1.0, 0.3, 0.07], [37.6, 1.0, -0.15, 0], [-22.0, 6.9, PI + 0.06, 0], [-0.7, 6.9, PI - 0.1, 0], [29.0, 6.9, PI + 0.2, 0]]) P('st_lamp_classic', x, z, ry, 1, { rz });
  P('st_sign', -11.2, 1.5, 0.12); P('st_stopsign', -10.8, 6.95, PI - 0.08);
  P('st_hydrant', 19.4, 1.9, 0.6); P('st_hydrant', -29.5, 6.6, 2.1);
  // trees: behind the rows (above the roofs), by the town hall, along the lake side of the road
  P('nt_oak', -17.8, 22, 0.4, 1.15); P('nt_pine_tall', 40.5, 20, 0.3, 1.1); P('nt_pine_tall', -38, 21.5, 2.0, 1.1);
  P('nt_oak2', 14.4, 18.5, 1.1, 0.92); P('nt_birch', 27.4, 19.6, 1.3); P('nt_oak2', -23.9, 9.3, 2.2, 0.78);
  P('nt_oak', -30.0, -2.0, 0.9, 0.9); P('nt_oak2', -21.5, -1.6, 2.6, 1.0); P('nt_oak', 24.5, -2.4, 4.1, 1.0); P('nt_birch', 33.0, -1.2, 0.2, 0.95);
  // --- x -44 "the old widower": the right fence is broken off, the gate hangs open, overgrown
  fence(-48.9, 7.62, 0, 0.7); fence(-46.1, 7.62, 0.02, 0.68, { rz: 0.07 }); gate(-44, 7.62, 1.25);
  P('st_picket_fence', -41.4, 8.4, 0.2, 1, { sx: 0.7, rx: -PI / 2, y: 0.07 }); // lying in the grass
  P('nt_log', -47.7, 8.7, 0.08, 0.8); P('nt_mushrooms', -46.2, 9.0, 0.7); P('nt_mushrooms', -48.9, 9.05, 2.4, 0.8);
  P('st_trashcan', -40.4, 8.75, 0.5, 1, { rz: 0.04 });
  P('nt_bush_round', -38.6, 8.6, 1.4, 0.75);
  // --- x -31 "tidy family": hedges, a closed gate, flowerbed, planters on the porch
  P('st_hedge', -33.7, 8.2, 0, 0.98); P('st_hedge', -36.7, 8.2, 0.02, 0.9); P('st_hedge', -28.3, 8.2, -0.01, 0.98); P('st_hedge', -25.7, 8.25, 0.03, 0.75);
  gate(-31, 7.62, 0); P('st_flowerbed', -34.0, 8.95, 0, 0.8); P('st_planter', -32.9, 8.35, 0.04, 0.85, { y: 0.45 }); P('st_planter', -29.1, 8.3, -0.06, 0.85, { y: 0.45 });
  // --- x -5 Sophie's house: the gate is open (she went through it), chalk on the sidewalk, her toys on the lawn
  fence(-8.1, 7.62, 0, 0.7); fence(-10.9, 7.62, -0.01, 0.65); fence(-1.9, 7.62, 0, 0.7); fence(0.6, 7.62, 0.01, 0.55);
  sophieGate = gate(-5, 7.62, 0.5);
  decal(chalk(256, 512, (g, w, h) => { g.strokeStyle = 'rgba(255,240,250,0.85)'; g.lineWidth = 7; const b = [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4], [0, 5]];
    b.forEach(([x, y], i) => { g.strokeRect(w / 2 - 40 + x * 80, h - 70 - y * 64, 80, 62); g.fillStyle = ['#ff8fc8', '#8fd0ff', '#fff07a'][i % 3]; g.font = '800 40px Cap'; g.textAlign = 'center'; g.fillText(String(i + 1), w / 2 + x * 80, h - 24 - y * 64); }); }),
    -4.4, 0.165, 6.45, 0.75, 1.5, PI / 2 + 0.05);
  const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(-7.3, 0.03, 8.1), v3(-6.8, 0.03, 8.6), v3(-6.1, 0.03, 8.4), v3(-5.9, 0.03, 8.9), v3(-6.5, 0.03, 9.1)]), 24, 0.025, 5), std(0xff5aa8));
  world.add(rope); addBox(world, [0.07, 0.07, 0.22], [-7.35, 0.04, 8.0], std(0xffe066), [0, 0.6, 0]); addBox(world, [0.07, 0.07, 0.22], [-6.55, 0.04, 9.2], std(0xffe066), [0, -0.3, 0]);
  P('st_flowerbed', -8.5, 8.9, -0.1, 0.85); P('st_bicycle', -2.3, 8.75, 1.25, 0.72, { rz: 1.45, y: 0.26, rc: { BikeRed: 0xff7ab8 } }); P('nt_bush_flower', -10.4, 8.7, 0.3, 0.7);
  // memorial by her gate (from line 11 on) + MISSING posters around town
  memorial = new THREE.Group(); world.add(memorial);
  const cand = (x, z, h) => { addBox(memorial, [0.1, h, 0.1], [x, 0.16 + h / 2, z], std(0xf6efe0)); const f = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 6), new THREE.MeshBasicMaterial({ color: 0xffc860 })); f.position.set(x, 0.16 + h + 0.05, z); memorial.add(f); };
  cand(-4.15, 7.2, 0.22); cand(-3.9, 7.3, 0.15); cand(-4.4, 7.32, 0.28);
  for (const [x, z, c] of [[-3.6, 7.25, 0xff5a7a], [-3.5, 7.1, 0xffffff], [-3.7, 7.05, 0xffd84a]]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), std(c)); f.position.set(x, 0.26, z); memorial.add(f); addBox(memorial, [0.02, 0.14, 0.02], [x, 0.2, z], std(0x3f7a3a));
  }
  addBox(memorial, [0.36, 0.48, 0.02], [-4.1, 1.15, 7.53], poster(['MISSING', 'SOPHIE', 'AGE 7']), [0, 0, 0.03]); // taped to the fence
  addBox(world, [0.42, 0.58, 0.02], [-9.5, 1.75, 1.24], poster(['MISSING', 'SOPHIE', 'AGE 7']), [0, 0.1, -0.04]); // on the lamp post
  addBox(memorial, [0.42, 0.58, 0.02], [12.8, 1.6, 1.13], poster(['MISSING', 'SOPHIE', 'CALL 555-0108']), [0, 0, 0.05]);
  // --- x 8 Daniel's house: fence both sides, his gate, bike, mailbox, hose, ball, boots on the porch
  fence(5.95, 7.62, 0, 0.7); fence(3.1, 7.62, 0.01, 0.68); fence(10.05, 7.62, 0, 0.7); fence(12.85, 7.62, -0.01, 0.62);
  danGate = gate(8, 7.62, 0);
  P('st_bicycle', 10.4, 7.95, 0.05, 1, { rz: 0.22, y: 0.04 });
  place('m_mailbox', v3(9.6, 0.16, 7.1), PI + 0.06, 0.36);
  P('st_trashcan', 11.9, 8.75, 0.3); P('st_flowerbed', 4.6, 8.85, 0.04, 0.82);
  const hose = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 6, 18), std(0x2f8a3a)); hose.rotation.x = -PI / 2; hose.position.set(11.0, 0.05, 8.5); world.add(hose);
  const hose2 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 6, 18), std(0x2f8a3a)); hose2.rotation.set(-PI / 2 + 0.15, 0, 0); hose2.position.set(11.05, 0.12, 8.55); world.add(hose2);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(64, 32, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#111'; for (const [x, y] of [[8, 10], [30, 6], [52, 12], [20, 24], [42, 26]]) { g.beginPath(); g.arc(x, y, 5, 0, 2 * PI); g.fill(); } }) }));
  ball.position.set(5.3, 0.13, 8.3); ball.castShadow = true; world.add(ball);
  addBox(world, [1.2, 0.02, 0.7], [8, 0.46, 8.75], std(0x7a2424, { roughness: 1 })); // welcome mat
  P('shoe', 9.0, 9.05, 0.4, 1.2, { y: 0.45, rc: { ShoeUpper: 0x3a6ad8 } }); P('shoe', 9.35, 8.95, -0.2, 1.2, { y: 0.45, rc: { ShoeUpper: 0x3a6ad8 }, rz: 0.15 });
  // --- x 21 neighbour: hedge, round bush, a garden bench
  P('st_hedge', 17.9, 8.2, 0.02); fence(23.3, 7.62, 0, 0.7); fence(26.0, 7.62, 0.02, 0.55); gate(21, 7.62, 0.12);
  P('nt_bush_round', 24.6, 8.85, 0.8, 0.6); P('nt_bush_flower', 18.4, 9.0, 1.1, 0.55);
  // --- x 34 "the handyman": crates, a ladder against the porch, planter, no gate
  P('st_crates', 37.6, 8.6, 0.2, 0.62); P('st_crates', 36.4, 8.75, -0.15, 0.45); P('st_planter', 31.2, 8.35, 0.1, 0.85, { y: 0.45 }); P('nt_bush_round', 28.6, 8.4, 2.0, 0.6);
  const lad = new THREE.Group(); const lw = std(0xb08a58); addBox(lad, [0.08, 3.6, 0.08], [-0.3, 1.8, 0], lw); addBox(lad, [0.08, 3.6, 0.08], [0.3, 1.8, 0], lw);
  for (let i = 0; i < 9; i++) addBox(lad, [0.6, 0.05, 0.06], [0, 0.35 + i * 0.38, 0], lw);
  lad.position.set(32.6, 0, 8.25); lad.rotation.set(0.24, 0.1, 0); world.add(lad);
  fence(41.6, 7.62, 0.01, 0.6);
  // --- x 47: hedge, flowers, trash
  P('st_hedge', 44.0, 8.2, 0); P('nt_bush_flower', 49.9, 8.7, 2.2, 0.7); P('st_trashcan', 50.6, 8.8, -0.4);
  // sidewalk clutter
  P('st_bench_park', -6.8, 6.6, PI); P('st_trashcan', -8.4, 6.9, 0.3);
  addBox(world, [0.14, 0.03, 0.18], [14.2, 0.175, 6.5], std(0xb02a2a), [0, 0.7, 0]); // a lost glove
  // grass tufts in clumps (lawns, fence feet, lake path)
  inst('nt_grass_tuft', [[-45.4, 8.0, 0.3, 1.2], [-45.0, 8.2, 2.1, 0.9], [-43.1, 9.0, 1.0, 1.3], [-42.6, 8.9, 4.0, 1.1], [-42.0, 8.0, 0.4, 0.9], [-49.6, 8.0, 3.3, 1.4], [-49.1, 8.3, 5.1, 1.0],
    [-6.9, 8.0, 0.2, 0.8], [-3.1, 7.9, 1.3, 0.7], [2.3, 7.95, 4.4, 0.8], [6.9, 8.0, 0.6, 0.6], [13.2, 8.0, 2.2, 0.8], [19.6, 7.95, 0.9, 0.7], [27.4, 8.0, 3.7, 0.9], [39.8, 8.1, 1.2, 1.0], [45.6, 8.0, 5.0, 0.8],
    [-3.3, -3.6, 0.5, 1.0], [-1.6, -3.9, 2.6, 0.9], [-2.9, -4.5, 4.4, 1.2], [-7.9, -3.0, 1.1, 0.9], [-13.0, -4.2, 0.2, 1.1], [-12.5, -4.6, 3.0, 0.8], [-16.2, -4.8, 1.7, 1.0],
    [4.8, -4.9, 2.0, 1.0], [5.3, -5.2, 0.4, 0.8], [7.5, -4.4, 3.9, 1.1], [10.5, -5.3, 1.3, 1.0], [11.3, -5.9, 4.8, 0.8], [15.1, -6.4, 2.4, 1.2], [16.0, -5.9, 0.7, 0.9],
    [-19.8, -5.8, 2.9, 1.1], [-21.4, -4.9, 0.8, 1.0], [-23.2, -6.6, 5.5, 1.2], [19.4, -7.1, 1.6, 1.0], [21.6, -6.2, 3.4, 1.1], [0.8, -4.1, 0.1, 0.7]]);
}
function dressSquare() { // town hall square: cobbles, benches, notice board, bells waiting to be handed out, pigeons
  const cob = tex('../textures/cobble_col.jpg', 13 / 2.5, 3.2 / 2.5);
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.2), new THREE.MeshStandardMaterial({ map: cob, roughness: 0.95, color: 0xd8cfc0 }));
  sq.rotation.x = -PI / 2; sq.position.set(-17.6, 0.012, 9.0); sq.receiveShadow = true; world.add(sq);
  const sq2 = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.6), new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 3.6 / 2.5, 1.6 / 2.5), roughness: 0.95, color: 0xd8cfc0 }));
  sq2.rotation.set(-PI / 2, 0, 0.18); sq2.position.set(-23.4, 0.011, 8.4); sq2.receiveShadow = true; world.add(sq2); // ragged west edge
  P('st_postbox', -13.4, 8.0, -0.2); P('st_bench_park', -21.6, 8.2, 0.3); P('st_bench_park', -12.3, 9.15, -0.5);
  P('st_flowerbed', -20.9, 9.5, 0, 0.8); P('st_flowerbed', -13.3, 9.75, 0.08, 0.75);
  P('st_planter', -19.9, 9.95, 0.03, 0.8); P('st_planter', -14.2, 10.05, -0.05, 0.8);
  P('st_lamp_classic', -23.0, 6.2, 0.4);
  // notice board on two posts: CURFEW 8 PM (+ the MISSING posters on the corkboard itself)
  const nb = new THREE.Group(); nb.position.set(-11.7, 0, 8.3); nb.rotation.y = -0.3; world.add(nb);
  addBox(nb, [0.12, 2.3, 0.12], [-0.85, 1.15, -0.05], std(0x5a3d22)); addBox(nb, [0.12, 2.3, 0.12], [0.85, 1.15, -0.05], std(0x5a3d22));
  place('in_corkboard', v3(0, 1.55, 0), 0, 1, null, { parent: nb });
  addBox(nb, [0.6, 0.38, 0.01], [-0.48, 2.0, 0.1], poster(['CURFEW', '8 PM', 'BY ORDER'], '#1a3a6a', 240, 150), [0, 0, -0.04]);
  // bell distribution (line 12): a crate of hand bells by the steps
  P('st_crates', -15.3, 8.75, 0.1, 0.5);
  for (const [x, z, ry] of [[-15.55, 8.8, 0.3], [-15.1, 8.7, 1.2], [-15.35, 8.55, 2.0]]) place('handbell', v3(x, 0.8, z), ry, 0.32);
  // pigeons on the cobbles
  const pg = std(0x8a8c94), pk = std(0xe0a040);
  for (const [x, z, ry] of [[-16.2, 8.6, 0.4], [-17.9, 8.2, 2.2], [-15.6, 7.95, -0.8], [-18.6, 8.95, 1.1], [-16.9, 7.8, 3.0]]) {
    const b = new THREE.Group(); b.position.set(x, 0.01, z); b.rotation.y = ry; world.add(b);
    addBox(b, [0.14, 0.13, 0.26], [0, 0.12, 0], pg); addBox(b, [0.1, 0.1, 0.1], [0, 0.23, 0.12], pg); addBox(b, [0.03, 0.03, 0.06], [0, 0.22, 0.2], pk);
    addBox(b, [0.12, 0.03, 0.12], [0, 0.12, -0.17], std(0x6a6c74), [0.3, 0, 0]);
  }
}
function dressShore() { // dock, bridge abutments, the lake path; Sophie's shoes
  // dock.glb: deck top 0.45, ladder end on the lake side. It runs out into the water: its root is on the grass at
  // z -6.6, the lake starts at z -12.2 at x 13, the ladder end is at z -13.8.
  place('dock', v3(13, 0, -10.2), 0, 1, null, { shadow: true });
  P('fs_bell_post', 14.6, -6.5, -PI / 2 + 0.08); P('fs_lifebuoy_post', 15.1, -9.0, -0.35);
  P('st_crates', 13.5, -8.0, 0.3, 0.32, { y: 0.45 }); // tackle box
  rowboat = P('fs_rowboat', 10.95, -13.6, PI / 2 - 0.25, 1, { y: 0.0 });
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(11.5, 0.45, -12.0), v3(11.7, 0.15, -11.7), v3(12.1, 0.5, -10.8)]), 12, 0.02, 4), std(0xc8b48a)); world.add(line);
  inst('nt_reeds', [[-8.3, -7.4, 0.4, 1.0], [-7.6, -7.0, 2.2, 0.8], [-3.9, -6.9, 2.0, 1.1], [-4.6, -6.6, 0.9, 0.8], [6.4, -7.6, 1.4, 0.9], [7.1, -8.0, 3.0, 1.1],
    [-12.8, -9.6, 0.6, 1.0], [-13.5, -9.0, 2.7, 0.9], [16.4, -11.2, 1.9, 1.0], [15.9, -10.7, 4.1, 0.8], [11.8, -10.3, 0.2, 0.9]], { shadow: true });
  // shore path
  P('fs_warning_sign', -2.5, -4.0, 0.06, 1, { shadow: true });
  P('st_bench_park', -11.6, -3.6, PI - 0.1); P('st_trashcan', -9.6, -3.4, 0.4);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, map: canvasTex(128, 96, (g) => { g.fillStyle = '#ece6d6'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#333'; g.font = '900 16px Cap'; g.fillText('LAKE GAZETTE', 6, 18); for (let i = 0; i < 7; i++) g.fillRect(6, 28 + i * 9, 50 + (i * 37) % 60, 3); }) }));
  paper.rotation.set(-PI / 2, 0, 0.5); paper.position.set(-11.0, 0.02, -2.9); world.add(paper); // dropped newspaper
  P('nt_log', -15.4, -5.4, 0.3, 0.9); P('nt_mushrooms', -14.6, -5.0, 1.0, 0.7);
  P('nt_rocks_shore', 8.4, -8.4, 1.1, 0.8); P('nt_rocks_shore', -13.0, -10.6, 0.4, 0.9);
  P('nt_birch', -24.5, -6.0, 0.7); P('nt_birch', 20.2, -8.5, 2.4, 0.9);
  // far shore: birches and oaks breaking up the pine ring; lily pads well away from the story reflections
  P('nt_birch', -14, -41, 1.0); P('nt_birch', 12, -42, 2.2, 1.1); P('nt_birch', 22, -30, 0.5, 0.95); P('nt_oak2', -24, -34, 0.3, 0.95); P('nt_oak2', 4, -43, 1.8, 1.1);
  for (const [x, z, ry] of [[-9, -34, 0.4], [9.5, -32, 2.1]]) { const lp = P('nt_lilypads', x, z, ry, 1, { y: 0.03 }); lp.userData = { noRefl: true }; tagged.push(lp); }
  // Sophie's pink shoes at the waterline (line 11)
  shoes = new THREE.Group(); world.add(shoes);
  place('shoe', v3(2.6, 0.03, -6.4), 0.3, 1.05, null, { parent: shoes });
  place('shoe', v3(3.12, 0.11, -6.25), -1.9, 1.05, null, { parent: shoes, rz: 1.4 });
}
function buildFestival() { // everything here is only visible in the festival shots (banners.visible)
  banners = new THREE.Group(); world.add(banners);
  const F = (n, x, z, ry, s = 1, o = {}) => P(n, x, z, ry, s, { parent: banners, ...o });
  F('fs_banner_pole', -3.6, 0.3, 0.05); F('fs_banner_pole', 3.4, 0.5, PI - 0.08); F('fs_banner_pole', -8.2, -5.6, 0.4, 0.9);
  // lantern strings between the poles / lamp heads (endpoints at local y 4, x = +-5 * sx); they sag by different amounts
  F('fs_lantern_string', -0.1, 0.4, 0.03, 1, { sx: 0.7, y: 0.65 });
  F('fs_lantern_string', -12.95, 1.05, 0.02, 1, { sx: 0.69, y: 0.15 });
  F('fs_lantern_string', 7.0, 1.0, -0.01, 1, { sx: 1.16, y: 0.1 });
  F('fs_lantern_string', -8.85, -2.3, 1.376, 1, { sx: 0.67, y: 0.2 });
  // stalls (the counter faces the town); crates and a trash can beside each, never the same count
  F('fs_stall', -12.4, -2.0, 0.06); F('fs_stall', -16.6, -2.7, 0.22); F('fs_stall', 10.4, -2.5, -0.12);
  F('st_crates', -10.3, -2.5, 0.2, 0.5); F('st_trashcan', -14.4, -1.5, 0.6); F('st_crates', -18.6, -2.2, -0.3, 0.45); F('st_crates', -18.9, -3.2, 0.9, 0.4);
  F('st_crates', 12.5, -3.3, 0.5, 0.45); F('st_trashcan', 8.5, -1.9, -0.2);
  F('fs_picnic_table', -19.0, -4.8, 0.25); F('fs_picnic_table', 18.4, -3.0, -0.6);
  // tiki torches along the shore path, leaning a little, not evenly spaced
  for (const [x, z, rz, rx] of [[-13.5, -4.6, 0.05, 0], [-9.1, -4.9, -0.06, 0.03], [-4.6, -5.2, 0.04, -0.05], [4.4, -5.0, -0.08, 0.02], [9.6, -4.7, 0.03, 0.06], [11.8, -5.5, -0.05, 0], [14.3, -5.6, 0.06, -0.03]]) F('fs_torch', x, z, rz * 7, 1, { rz, rx });
  // a low stage at the dock root with bunting
  addBox(banners, [3, 0.44, 2], [13, 0.22, -5.4], new THREE.MeshStandardMaterial({ map: planks(0x8a6a44, 5), roughness: 0.8 }));
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 3), std([0xe23b3b, 0xffd23f, 0x3b8de2, 0xffffff][(i * 3) % 4], { side: THREE.DoubleSide })); f.rotation.z = PI; f.position.set(11.6 + i * 0.35, 1.85 - Math.sin(i / 8 * PI) * 0.25, -4.45); banners.add(f); }
  const lan = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffb060, emissive: 0xff9a40, emissiveIntensity: 1.4 })); lan.position.set(-3.55, 1.95, -3.82); banners.add(lan); // someone hung a lantern on the warning sign
}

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
  addBox(g, [44, 0.2, 30], [x, 0.6, -20.1], new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', 6, 4), color: 0x6f8f58, roughness: 1 }));
  // the real night sky shows through (no flat wall): a back garden dressed by hand, a neighbour's fence and lamp, trees
  const I = (n, px, pz, ry, sc = 1, o = {}) => place(n, v3(px, 0.7, pz), ry, sc, o.rc || null, { parent: g, ...o });
  I('st_picket_fence', x - 2.6, -11.2, 0.04, 1, { sx: 0.8 }); I('st_picket_fence', x + 1.9, -11.3, -0.03, 1, { sx: 0.7, rz: 0.05 });
  I('st_lamp_classic', x + 4.4, -12.4, 0.3); I('nt_oak', x - 4.8, -13.5, 0.7, 0.85); I('nt_pine_tall', x + 7.5, -14.5, 1.2, 0.8);
  I('nt_bush_round', x - 1.2, -10.5, 0.4, 0.7); I('st_trashcan', x + 2.9, -10.6, 0.5, 1, { rz: 0.03 }); I('nt_grass_tuft', x + 0.6, -9.4, 1.1, 1.2);
}
function buildInteriors() {
  // room-local helper: I(group, name, x, y, z, ry, s, opts)
  const I = (g, n, x, y, z, ry = 0, s = 1, o = {}) => place(n, v3(x, y, z), ry, s, o.rc || null, { parent: g, ...o });
  // ---------- bedroom: a kid's room, lived in ----------
  const b = room(BED, 0x8fb2d6, 0x9a6b42, 1.5);
  windowIn(b, 1.5); outsideBackdrop(b, 1.5);
  I(b, 'bed', -3.4, 0, -2.4, 0, 1, { rc: { Blanket: 0x2f6fde } });
  I(b, 'nightstand', -1.5, 0, -4.02, 0.03); I(b, 'in_lamp_table', -1.62, 1.0, -4.12, 0.4);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.55, roughness: 0.1 }));
  glass.position.set(-1.15, 1.09, -3.85); b.add(glass);
  const clk = addBox(b, [0.22, 0.2, 0.1], [-1.25, 1.1, -4.2], std(0xd23a3a), [0, -0.35, 0]);
  addBox(clk, [0.15, 0.13, 0.01], [0, 0.0, 0.055], new THREE.MeshBasicMaterial({ map: canvasTex(64, 48, (g) => { g.fillStyle = '#101010'; g.fillRect(0, 0, 64, 48); g.fillStyle = '#ff4030'; g.font = '700 22px Cap'; g.fillText('8:00', 6, 32); }) }));
  I(b, 'in_toy_box', -4.6, 0, 1.4, PI / 2 + 0.1);
  for (const [x, z, ry, c] of [[-3.5, 2.2, 0.5, 0xe23b3b], [-3.2, 2.45, 1.3, 0x3b8de2]]) addBox(b, [0.22, 0.22, 0.22], [x, 0.11, z], std(c), [0, ry, 0]);
  I(b, 'in_poster', -5.44, 3.1, -0.6, PI / 2); I(b, 'in_poster', -5.44, 3.4, 1.4, PI / 2, 0.8, { rz: 0.04 });
  const ward = I(b, 'in_wardrobe', 4.7, 0, -3.4, -PI / 2); const dr = ward.getObjectByName('Door_R'); if (dr) dr.rotation.y += 0.25;
  addBox(b, [0.1, 2.9, 1.9], [5.42, 2.4, 1.2], std(0x4a3020)); // mirror frame
  addBox(b, [0.06, 0.32, 0.14], [5.3, 3.72, 2.08], std(0xf4f4f4), [0, 0, 0.3]); // a sock hanging off the frame corner
  I(b, 'in_rug', 0.6, 0, 0.4, 0.12); I(b, 'in_bookshelf_full', -5.12, 0, 3.4, PI / 2); I(b, 'in_lamp_floor', 4.6, 0, 3.8, 0.6);
  place('m_clock', v3(BED.x - 3.4, 4.4, -4.42), -PI / 2, 0.36);
  curtainL = I(b, 'curtain', 0.8, 2.5, -4.3, 0, 1, { rc: { Curtain: 0x3f5fa0 } });
  curtainR = I(b, 'curtain', 2.2, 2.5, -4.3, PI, 1, { rc: { Curtain: 0x3f5fa0 } });
  // clutter: backpack by the bed, a kicked-off sneaker, a t-shirt on the rug, a comic on the duvet
  const bp = new THREE.Group(); bp.position.set(-1.65, 0, 0.15); bp.rotation.y = 0.7; b.add(bp);
  addBox(bp, [0.6, 0.72, 0.32], [0, 0.36, 0], std(0xd04a2a)); addBox(bp, [0.46, 0.3, 0.1], [0, 0.26, 0.2], std(0xb03a20)); addBox(bp, [0.07, 0.5, 0.05], [-0.18, 0.45, -0.18], std(0x222222)); addBox(bp, [0.07, 0.5, 0.05], [0.18, 0.45, -0.18], std(0x222222));
  I(b, 'shoe', 0.4, 0, 1.6, 2.3, 1.2, { rc: { ShoeUpper: 0x3a6ad8 } }); I(b, 'shoe', -0.9, 0, -0.2, 0.9, 1.2, { rc: { ShoeUpper: 0x3a6ad8 }, rz: 1.5, y: 0.13 });
  decal(new THREE.MeshStandardMaterial({ color: 0x2a9a5a, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), 1.4, 0.03, 1.1, 0.9, 0.7, 0.6, b);
  addBox(b, [0.42, 0.02, 0.58], [-2.75, 1.05, -0.9], new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTex(64, 88, (g) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 64, 88); g.fillStyle = '#e23b3b'; g.font = '900 16px Cap'; g.fillText('SPACE', 6, 18); g.fillStyle = '#3b8de2'; g.beginPath(); g.arc(32, 52, 18, 0, 2 * PI); g.fill(); }) }), [0, 0.4, 0]);
  mirror = new Reflector(new THREE.PlaneGeometry(1.6, 2.6), { textureWidth: 512, textureHeight: 832, color: 0xb8c4cc, clipBias: 0.003 });
  mirror.position.set(BED.x + 5.36, 2.4, 1.2); mirror.rotation.y = -PI / 2; world.add(mirror); hookReflector(mirror);
  mirrorWet = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshStandardMaterial({
    transparent: true, roughness: 0.05, metalness: 0.2, map: canvasTex(256, 416, (g, w, h) => {
      const r = rng(11); g.fillStyle = 'rgba(40,90,140,0.25)'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const x = r() * w, l = 40 + r() * 300; g.fillStyle = 'rgba(150,200,255,0.55)'; g.fillRect(x, 0, 4 + r() * 6, l); g.beginPath(); g.arc(x + 4, l, 7, 0, 2 * PI); g.fill(); }
    })
  }));
  mirrorWet.position.set(BED.x + 5.33, 2.4, 1.2); mirrorWet.rotation.y = -PI / 2; world.add(mirrorWet);
  // ---------- hallway with the front door ----------
  const h = room(HALL, 0xd9c7a6, 0x7a5534, 2.2);
  frontDoor = new THREE.Group(); frontDoor.position.set(-1, 1.4, -4.4); h.add(frontDoor);
  I(frontDoor, 'door', 0, 0, 0, PI, 1, { rc: { Door: 0x8a5a3a } }); // KnobBack faces the room
  windowIn(h, 2.2);
  hallCurtL = I(h, 'curtain', 1.5, 2.5, -4.25, 0, 1, { rc: { Curtain: 0x8a2b2b } });
  hallCurtR = I(h, 'curtain', 2.9, 2.5, -4.25, PI, 1, { rc: { Curtain: 0x8a2b2b } });
  addBox(h, [1.2, 1.0, 0.8], [-4.2, 0.5, -3.6], std(0x6b4a2b)); // side table (the hand bell lives here)
  handbell = place('handbell', v3(HALL.x - 4.05, 1.0, -3.5), 0.3, 0.5);
  I(h, 'in_lamp_table', -4.55, 1.0, -3.82, 0.2, 0.85);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.06, 12), std(0x8a6a4a)); bowl.position.set(-3.78, 1.03, -3.92); h.add(bowl);
  addBox(h, [0.06, 0.02, 0.16], [-3.76, 1.07, -3.92], std(0xd8b040, { metalness: 0.8, roughness: 0.3 }), [0, 0.7, 0]); // keys
  addBox(h, [0.36, 0.03, 0.28], [-4.62, 1.015, -3.42], std(0x3a2414), [0, -0.25, 0]); // family photo, face down
  I(h, 'in_shoe_rack', -2.6, 0, -4.05, 0.02); I(h, 'in_coat_rack', 0.4, 0, -3.9, 0.3);
  I(h, 'in_rug', -0.8, 0, -1.2, PI / 2 + 0.05, 0.9); I(h, 'in_plant_pot', 4.6, 0, -3.8, 1.1);
  I(h, 'in_ceiling_lamp', 0, 5.85, -1, 0);
  for (let i = 0; i < 8; i++) addBox(h, [2, 0.35, 0.7], [-4.4, 0.18 + i * 0.35, 1 + i * 0.6 - 4.2 + 3.5], std(0x8a6a4a));
  for (let i = 0; i < 8; i++) { const top = 0.35 + i * 0.35; addBox(h, [0.1, top, 0.6], [-3.42, top / 2, 0.3 + i * 0.6], std(0xcbb894)); } // closed panel under the stairs
  I(h, 'door', -3.35, 0.85, 3.2, PI / 2, 0.6, { rc: { Door: 0x6a4a30 } }); // cupboard under the stairs
  for (const [y, z, rz, c] of [[2.6, 0.9, 0.0, 0x7a8aa0], [3.3, 2.3, -0.06, 0xa07a5a], [4.0, 3.6, 0.02, 0x8aa07a]]) { // family photos up the stair wall, one crooked
    addBox(h, [0.06, 0.62, 0.5], [-5.42, y, z], std(0x3a2414), [rz, 0, 0]); addBox(h, [0.02, 0.48, 0.36], [-5.38, y, z], std(c), [rz, 0, 0]);
  }
  place('m_clock', v3(HALL.x + 3.5, 4.2, -4.42), -PI / 2, 0.34);
  // the porch outside the hall window (Sophie stands here)
  const p = new THREE.Group(); p.position.copy(HALL); world.add(p);
  addBox(p, [44, 0.2, 30.5], [0, -0.1, -20.25], new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', 6, 4), color: 0x6f8f58, roughness: 1 }));
  addBox(p, [6, 0.3, 3], [0.5, 0.05, -6.3], new THREE.MeshStandardMaterial({ map: planks(0x6a4e36, 9), roughness: 0.85 })); // porch boards
  // the front garden and the street beyond it under the real night sky (no flat wall): typed in by hand
  const Pp = (n, px, pz, ry, sc = 1, o = {}) => place(n, v3(px, o.y ?? 0, pz), ry, sc, o.rc || null, { parent: p, ...o });
  Pp('st_picket_fence', -1.3, -9.2, 0.03, 1, { sx: 0.75 }); Pp('st_picket_fence', 5.6, -9.25, -0.02, 1, { sx: 0.7 }); Pp('st_gate', 2.2, -9.2, 0.02);
  Pp('st_lamp_classic', 5.2, -11.8, 0.2); Pp('nt_oak', -3.6, -12.8, 1.1, 0.9); Pp('nt_bush_flower', 0.0, -8.6, 0.6, 0.7); Pp('nt_bush_round', 4.4, -8.5, 1.9, 0.65);
  Pp('m_mailbox', 3.4, -9.9, 0.1, 0.36); Pp('st_hedge', -5.0, -9.6, 0.05, 0.8);
  porchLight = new THREE.PointLight(0x9ab4ff, 0, 9, 1.2); porchLight.position.set(HALL.x + 2.2, 3.5, -5.2); world.add(porchLight);
  // ---------- mayor's office ----------
  const o = room(OFF, 0xc9b48a, 0x6b4a2b);
  addBox(o, [12, 6, 0.3], [0, 3, 4.75], std(0xc9b48a)); // the door wall (reverse shots look this way): no open side
  I(o, 'door', -2.6, 1.4, 4.55, 0, 1, { rc: { Door: 0x5a3a24 } });
  addBox(o, [1.0, 0.7, 0.05], [2.2, 3.0, 4.58], std(0x3a2414)); addBox(o, [0.86, 0.56, 0.02], [2.2, 3.0, 4.55], std(0x6a7a5a)); // a dull landscape print
  I(o, 'desk', 0, 0, -2.2, 0); I(o, 'chair', 0.95, 0, -3.75, 0.55); // pushed back: he stands to talk
  I(o, 'in_bookshelf_full', -4.85, 0, -4.15, 0); place('m_clock', v3(OFF.x, 4.6, -4.4), -PI / 2, 0.45);
  I(o, 'in_file_cabinet', 5.05, 0, -2.6, -PI / 2); I(o, 'in_corkboard', 5.44, 3.0, 0.8, -PI / 2);
  I(o, 'in_lamp_floor', -4.6, 0, -0.8, 1.9); I(o, 'in_plant_pot', 4.9, 0, -4.0, 0.4); I(o, 'in_rug', 0, 0, 0.6, 0.02, 1.15);
  I(o, 'in_coat_rack', -4.9, 0, 3.6, -0.4);
  const f1 = place('frame', v3(OFF.x - 2.2, 3.0, -4.38), 0, 1.25, null, { rz: 0.03 }), f2 = place('frame', v3(OFF.x + 2.2, 3.0, -4.38), 0, 1.25);
  f1.traverse(n => { if (n.isMesh && n.material.name === 'Photo') { photo1Mat = n.material = new THREE.MeshBasicMaterial(); } });
  f2.traverse(n => { if (n.isMesh && n.material.name === 'Photo') { photo2Mat = n.material = new THREE.MeshBasicMaterial(); } });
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
// o.av is the asset name (av2_daniel, av_crowd_04, ...); AVMETA has its skin, height and (cast v2) face plan
const AVMETA = {};
// cast v2 face plan keys -> this file's face names (here 'smile' is the evil grin, 'happy' a friendly smile)
const PLAN_KEYS = { neutral: 'normal', talk: 'talk', scared: 'scared', sad: 'sad', evil: 'smile', smile: 'happy' };
function makeChar(id, o) {
  const inner = RBX[o.av].scene.clone(true);
  const m = AVMETA[o.av] || { skin: [0.9, 0.75, 0.6], height: 1 }; inner.scale.setScalar(AV_SCALE * (m.height || 1));
  const fmap = {};
  if (m.faces) for (const [k, f] of Object.entries(m.faces)) fmap[PLAN_KEYS[k]] = 'f_' + f.replace(/^.*\//, '').replace(/\.png$/, '');
  Object.assign(fmap, o.fmap || {});
  const g = new THREE.Group(); g.add(inner);
  const find = sfx => { let r = null; inner.traverse(n => { if (!r && n.name.endsWith(sfx)) r = n; }); return r; };
  const P = { Torso: find('_Torso_joint'), Head: find('_Head_joint'), ArmL: find('_Left_Arm_joint'), ArmR: find('_Right_Arm_joint'), LegL: find('_Left_Leg_joint'), LegR: find('_Right_Leg_joint'), HeadMesh: find('_Head') };
  const skin = '#' + new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace);
  inner.traverse(n => {
    if (!n.isMesh) return; n.castShadow = n.receiveShadow = true; n.material = n.material.clone();
    if (o.pale) { n.material.color = new THREE.Color(0xaabccc); n.material.emissive = new THREE.Color(0x1c2a38); }
  });
  P.HeadMesh.material = new THREE.MeshStandardMaterial({ roughness: 0.6, color: o.pale ? 0xb8c6d2 : 0xffffff, emissive: o.pale ? 0x1c2a38 : 0x000000 });
  const ch = { id, g, P, o, face: null, sc: AV_SCALE * (m.height || 1) };
  ch.setFace = k => { if (ch.face !== k) { P.HeadMesh.material.map = headTex(o.pale ? '#c8d4de' : skin, (!o.pale && fmap[k]) || k); P.HeadMesh.material.needsUpdate = true; ch.face = k; } };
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
    // the exporter wrote an identity pose where a keyframe only carried the Torso as a parent container (Roblox Weight 0:
    // "not keyed here"); those keys make the crouch / sneak torso pop upright for one frame. Interpolate across them.
    for (const k of CLIP_GLITCH[name] || []) {
      const tr = c.tr[k], ts = c.times, id = i => tr[i].q.angleTo(_qi.identity()) < 1e-4 && tr[i].p.lengthSq() < 1e-8;
      for (let i = 1; i < tr.length - 1; i++) if (id(i)) {
        let a = i - 1, b = i + 1; while (b < tr.length - 1 && id(b)) b++;
        const f = (ts[i] - ts[a]) / Math.max(1e-6, ts[b] - ts[a]);
        tr[i] = { q: tr[a].q.clone().slerp(tr[b].q, f), p: tr[a].p.clone().lerp(tr[b].p, f) };
      }
    }
    // locomotion: ground covered per cycle (studs) = 2 x the fore-aft travel of a foot (the sole is 2 studs below our hip pivot)
    if (c.tr.LegL) {
      let lo = 1e9, hi = -1e9; const f = v3(0, 0, 0);
      for (const k of ['LegL', 'LegR']) for (const key of c.tr[k]) { f.set(0, -2, 0).applyQuaternion(key.q).add(key.p); lo = Math.min(lo, f.z); hi = Math.max(hi, f.z); }
      c.stride = 2 * (hi - lo);
    }
    CLIPS[name] = c;
  }
}
const CLIP_GLITCH = { sneak: ['Torso'], crouch: ['Torso'] };
const UPPER = ['ArmL', 'ArmR', 'Head'], UPPER_T = ['ArmL', 'ArmR', 'Head', 'Torso'];
// clip-local time for a segment: o.loop = [a, b] cycles that part of a one-shot clip (a wave that keeps waving),
// o.hold freezes on that time (an emote that ends in a held pose); looping clips get a per-person phase unless o.sync
function clipTime(c, x, o, ch) {
  if (o.loop) { const [a, b] = o.loop; if (x > b) x = a + ((x - a) % (b - a)); }
  if (o.hold !== undefined) x = Math.min(x, o.hold);
  if (c.loop && !o.sync && !o.loop) x += (ch ? ch.ph : 0) * c.len;
  return x;
}
// the acting timeline: list of [t0, clip | null, o] in shot-local seconds (sorted). Each segment cross-fades in over
// 0.2 s from whatever was playing (null = back to the base idle / walk). o: { w, s (amplitude), rate, off (clip time at t0),
// upper (arms + head only: layered over the walk), only: [joints], loop, hold, sync }
const XFADE = 0.2;
function actLayer(B, ch, list, t) {
  let k = -1; for (let i = 0; i < list.length; i++) if (list[i][0] <= t) k = i;
  if (k < 0) return;
  const run = (i, w) => {
    const [t0, name, o = {}] = list[i], c = CLIPS[name]; if (!c || w <= 0) return;
    const x = clipTime(c, (t - t0) * (o.rate || 1) + (o.off || 0), o, ch);
    clip(B, name, x, w * (o.w ?? 1), o.s ?? 1, o.upper ? (o.upper === 'T' ? UPPER_T : UPPER) : (o.only || null));
  };
  const f = ease(clamp((t - list[k][0]) / XFADE));
  if (!list[k][1]) { if (k > 0) run(k - 1, 1 - f); return; }
  if (f < 1 && k > 0) run(k - 1, 1);
  run(k, f);
}
// local time (shot seconds) of the n-th occurrence of a narration word in the current line; `fb` (a fraction of the shot)
// if the recording no longer has the word. Lines 24-32 are a placeholder voice: key those to fractions, not words.
function wd(word, n = 0, fb = 0.5) {
  const W = lineWords(), s0 = CUR.i === 0 ? 0 : TIMING.timing[CUR.i].start - 0.05, key = word.toLowerCase();
  for (const w of W) if (w.w.toLowerCase().replace(/[^a-z0-9']/g, '') === key && n-- === 0) return w.s - s0;
  return fb * CUR.d;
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
    // real R6 locomotion clips. With p.dist (ground covered, scene units, set by walk()) the cadence is locked to the
    // ground: one clip cycle per stride, so the planted foot does not slide. Without it, p.walk is a phase in radians.
    const run = p.run || p.amp > 1, s = (p.amp ?? 0.75) / 0.75;
    const name = run && CLIPS.run ? 'run' : p.sneak && CLIPS.sneak ? 'sneak' : 'walk', c = CLIPS[name];
    let cyc; // cycles completed
    if (p.dist !== undefined && c && c.stride) cyc = p.dist / (c.stride * Math.max(0.35, Math.min(s, 1.3)) * (run ? 0.85 : 1) * ch.sc) + ch.ph;
    else cyc = p.walk * ch.rate / (2 * PI);
    if (c) clip(B, name, cyc * c.len, 1, run ? 0.85 * Math.min(s, 1.15) : s);
    else { const a = 0.75 * s, w = Math.sin(cyc * 2 * PI); rot(B, 'LegL', -w * a); rot(B, 'LegR', w * a); rot(B, 'ArmL', w * a); rot(B, 'ArmR', -w * a); }
    if (p.sad) { clip(B, 'sadwalk', t * 0.9 + ch.ph * 4, 0.85, 1, UPPER_T); rot(B, 'Head', 0.12); } // slumped arms + head over the walking legs
    rot(B, 'Head', 0, 0.06 * Math.sin(cyc * 2 * PI), 0); // head counter-sways with the stride
    g.position.y += Math.abs(Math.cos(cyc * 2 * PI)) * (run ? 0.05 : p.sneak ? 0.01 : 0.03);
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
  // --- acting layer: real R6 clips on a per-character timeline (cross-faded), then emote shorthands ---
  if (p.act) actLayer(B, ch, p.act, t);
  if (p.emote) actLayer(B, ch, [[p.et || 0, p.emote, p.eo || {}]], t);
  if (p.act || p.emote) glance *= 0.3;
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
  // waves: the real R6 'wave' emote, its waving middle (0.3-1.17 s) cycled; the weight (often a spring) raises the arm
  if (p.waveR) { const w = Math.min(p.waveR, 1.15), c = CLIPS.wave; if (c) clip(B, 'wave', clipTime(c, 0.3 + t * 1.15 + ch.ph * 3, { loop: [0.3, 1.17] }), Math.min(w, 1), 1, UPPER_T); else aim(B, 'ArmR', -0.22, 0, 2.55 * w, w * 3); if (w > 1) rot(B, 'ArmR', 0, 0, (w - 1) * 0.6); }
  if (p.waveL) { const w = p.waveL; aim(B, 'ArmL', -0.22, 0, -2.55 * w - Math.sin(t * 10 + ch.ph * 6) * 0.32 * w, w * 3); rot(B, 'Torso', 0, 0, -0.05 * w); rot(B, 'Head', 0, 0, 0.08 * w); }
  if (p.armsUp) { const w = p.armsUp, j = Math.sin(t * 7 + ch.ph * 5) * 0.06 * Math.min(w, 1); aim(B, 'ArmL', -0.15, 0, -2.5 * w - j, w * 3); aim(B, 'ArmR', -0.15, 0, 2.5 * w + j, w * 3); rot(B, 'Torso', 0.08 * w); rot(B, 'Head', 0.22 * w); }
  if (p.ring) { aim(B, 'ArmR', RING_AX + Math.sin(t * 22) * 0.28, 0, 0.16); rot(B, 'Torso', -0.04, 0.05 * Math.sin(t * 22), 0.03 * Math.sin(t * 22)); rot(B, 'Head', -0.12); } // shaken out in front of him, at chest height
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
function walk(id, a, b, u, t, o = {}) { // walk from a to b, facing the way it goes; the stride is locked to the ground covered
  const pos = a.clone().lerp(b, u), dist = Math.hypot(b.x - a.x, b.z - a.z) * u;
  return S(id, pos, face2(a, b) + PI, { walk: t * (o.speed || 9), dist, amp: o.amp ?? ((o.speed || 9) >= 13 ? 1 : 0.75), t, run: (o.speed || 9) >= 13, ...o });
}

// townsfolk: the 46 crowd avatars (assets/rbx/av_crowd_NN.glb). Order picked by hand so that neighbouring ids
// (who stand next to each other in most shots) never look alike: c0 mailman, c1 old lady, c2 woman, c3 kid, c4 old man...
const CROWD = [4, 6, 22, 9, 15, 13, 19, 2, 11, 25, 7, 28, 16, 31, 10, 34, 0, 21, 12, 29, 3, 24, 14, 40, 5, 33, 8, 41, 18, 36, 20, 30, 26, 38, 23, 44, 1, 27, 32, 35, 37, 39, 42, 43, 45, 17];
const NC = 36, NP = 16, NR = 24; // townsfolk / their pale doubles climbing out / reflection-only doubles
const crowdAv = i => 'av_crowd_' + String(CROWD[i % CROWD.length]).padStart(2, '0');
function buildCast() {
  makeChar('dan', { av: 'av2_daniel' });
  makeChar('danT', { av: 'av2_daniel', reflOnly: true, face: 'smile' });
  makeChar('danI', { av: 'av2_daniel', face: 'smile' }); // the impostor
  makeChar('dad', { av: 'av2_dad' });
  makeChar('dadT', { av: 'av2_dad', reflOnly: true, face: 'smile', fmap: { smile: 'smile' } }); // the smiling double: the evil grin, not his angry face
  makeChar('dadU', { av: 'av2_dad', reflOnly: true, face: 'sad' }); // dad under the water
  const MAYOR = { smile: 'f_c_grin', happy: 'f_c_grin' };
  makeChar('mayor', { av: 'av2_mayor', fmap: MAYOR });
  makeChar('sophie', { av: 'av2_sophie' });
  makeChar('sophieT', { av: 'av2_sophie', reflOnly: true, face: 'blank' });
  makeChar('ghost', { av: 'av_crowd_15', pale: true, face: 'hollow', reflOnly: true });
  makeChar('mom', { av: 'av2_mom' });
  makeChar('friend', { av: 'av2_friend' });
  for (let i = 0; i < NC; i++) makeChar('c' + i, { av: crowdAv(i) });
  for (let i = 0; i < NP; i++) makeChar('p' + i, { av: crowdAv(i), pale: true, face: 'black' }); // their reflections, climbing out
  for (let i = 0; i < NR; i++) makeChar('r' + i, { av: crowdAv(i), reflOnly: true, face: 'black' }); // reflection-only copies for the final shot
  dog = new THREE.Group(); place('dog', v3(0, 0, 0), 0, 0.85, null, { parent: dog, shadow: true }); world.add(dog);
}
let dog;

// ---------- the old photographs (rendered from the 3D town, then aged) ----------
function bakePhoto(stage, camPos, camLook) {
  const rt = new THREE.WebGLRenderTarget(768, 520);
  // the lake mirror renders at full photo resolution and without ripples for the bake (the reflection carries line 19)
  const wrt = water.getRenderTarget(), ow = wrt.width, oh = wrt.height, od = water.material.uniforms.uDistort.value;
  wrt.setSize(1536, 1040); water.material.uniforms.uDistort.value = 0.01;
  allChars.forEach(resetChar); dog.visible = false; memorial.visible = false; stage(); // an old photo: no memorial yet (the festival dressing stays: it was taken at a festival)
  look('day', LAKE); water.material.uniforms.uFmin.value = 0.88; // a calm, glassy mirror for the photograph
  // the photographer had the sun behind him: key light from the camera side, so the faces turned to the lens are lit
  _ld.subVectors(camPos, camLook).setY(0).normalize().multiplyScalar(0.8).add(v3(0.35, 0.6, 0)); sun.position.copy(camLook).addScaledVector(_ld.normalize(), 80); sun.target.position.copy(camLook);
  const pc = new THREE.PerspectiveCamera(42, 768 / 520, 0.1, 600); pc.position.copy(camPos); pc.lookAt(camLook);
  renderer.setRenderTarget(rt); renderer.render(scene, pc); renderer.setRenderTarget(null);
  wrt.setSize(ow, oh); water.material.uniforms.uDistort.value = od;
  const px = new Uint8Array(768 * 520 * 4); renderer.readRenderTargetPixels(rt, 0, 0, 768, 520, px);
  return canvasTex(768, 520, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((h - 1 - y) * w + x) * 4, o = (y * w + x) * 4;
      const l = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
      const n = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 * 0.06;
      const v = clamp(Math.pow(clamp(l), 0.6) * 1.12 + n - 0.04);
      img.data[o] = 255 * v * 1.0 + 20; img.data[o + 1] = 230 * v + 10; img.data[o + 2] = 180 * v; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const vg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,20,0,0.75)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
  });
}
function hatT(on) { CH.dadT.g.traverse(n => { if (/Hat/.test(n.name) && n.isMesh) n.visible = on; }); }
function bakePhotos() {
  photo1Mat.map = bakePhoto(() => {
    for (let i = 0; i < 16; i++) S('c' + i, v3(-9 + (i % 8) * 2.3, 0, -4.2 - Math.floor(i / 8) * 1.4), PI + (i % 2 ? 0.5 : -0.5), { headY: i % 2 ? 0.9 : -0.9 });
    S('mayor', v3(9.5, 0, -4.5), PI * 0.6, { headY: 1 });
    S('sophie', v3(0, 0, -9.0), 0, { face: 'hollow', headX: -0.08 }); // in the water, facing the camera (a hollow stare that still reads in an aged print)
  }, v3(0, 3.2, -15), v3(0, 1.2, -4));
  photo1Mat.map.flipY = false; photo1Mat.needsUpdate = true;
  photo2Mat.map = bakePhoto(() => {
    S('dad', v3(13, 0.45, -13.45), 0.15, { hold: 0.6, noRefl: true, face: 'normal' }); // at the very end of the dock; the smiling one is only in the water
    S('dadT', v3(13, 0.45, -13.45), 0.15, { hold: 0.6, face: 'smile', headX: 0.45 }); hatT(false); // seen from under the water the brim would hide its grin
  }, v3(12.3, 0.6, -22.3), v3(13, 0.05, -13.45)); // low over the water: dad in the top half, his reflection in the bottom half
  photo2Mat.map.flipY = false; photo2Mat.needsUpdate = true; hatT(true);
}

// ---------- camera: authored sub-shots ----------
// Every narration line has a hand-written list of sub-shots in SUB (below the shots). Each one starts on a chosen word of
// the line (or, for the placeholder-voice lines 24-32, at a fraction u of the line) and defines the camera at its start
// and end; the move between them is linear in time (constant speed), like the reference: push-ins, pans with a little
// roll, the odd pull-out, and crash zooms (a fast zoom in the first 0.22 s, then hold) on story beats. No random framing.
// Sub-shot fields (all optional except at):
//   at: 'word' (first occurrence at/after the previous cut) | u (number, fraction of the line)   tag: content switch for the shot fn
//   fr: 'B' | 'H' | 'O'  coordinates are room-local (bedroom / hallway / office)
//   L, L1: look-at target start / end      P, P1: camera position start / end (P1 defaults to a push of `push` toward L)
//   a, e, r: orbit instead of P: yaw (deg, 0 = camera on the +Z side), elevation (deg, > 0 above), distance;  pan / de: yaw / elevation change
//   push: image-scale change (0.1 = 10 % closer; negative = pull-out)   fov, fov1   roll: [deg0, deg1]
//   crash: zoom factor - 1 (0.35 = 35 %), crashAt: word | u (default: the cut)   trk: ['id', [ox, oy, oz], w] target follows a character
const RING_AX = 1.25; // the ringing arm's forward angle (rad)
// keep the hand bell upright in the fist whatever the arm's forward angle `ax` (arm-local studs: the grip is 1.9 down the arm)
function gripBell(ax = 0) { bellInHand.rotation.set(-ax, 0, 0); bellInHand.position.set(0, -1.9 - 0.45 * Math.cos(ax), 0.45 * Math.sin(ax)); }
function hash(a, b) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
const SUBS = {}; // line -> [{ t0, t1 (shot-local seconds), s (spec), tc (crash time) }]
function lineWordTime(i, word, after) { // absolute time of `word` in line i at/after `after`
  const key = word.toLowerCase().replace(/[^a-z0-9']/g, ''), W = TIMING.timing[i].words || [];
  for (const w of W) if (w.s >= after - 0.02 && w.w.toLowerCase().replace(/[^a-z0-9']/g, '') === key) return w.s;
  for (const w of W) if (w.w.toLowerCase().replace(/[^a-z0-9']/g, '') === key) return w.s;
  return null;
}
function buildSubs() {
  for (const [k, list] of Object.entries(SUB)) {
    const i = +k; if (i >= TIMING.timing.length) continue;
    const s0 = shotStart(i), s1 = i + 1 < TIMING.timing.length ? shotStart(i + 1) : TOTAL, d = s1 - s0;
    const res = (at, prev, fb) => {
      if (typeof at === 'number') return at * d;
      const w = lineWordTime(i, at, s0 + prev); if (w === null) { console.warn('cut word missing', i, at); return fb; }
      return Math.max(prev, w - s0 - 0.04); // cut one frame before the word
    };
    const out = []; let prev = 0;
    list.forEach((s, j) => {
      const t0 = j === 0 ? 0 : res(s.at, prev, prev + (d - prev) / (list.length - j + 1));
      out.push({ t0, s }); prev = t0;
    });
    out.forEach((o, j) => { o.t1 = j + 1 < out.length ? out[j + 1].t0 : d; o.tc = o.s.crashAt !== undefined ? res(o.s.crashAt, o.t0, o.t0) : o.t0; });
    SUBS[i] = out;
  }
}
// which sub-shot is on screen: sets CUR.k / CUR.tag / CUR.su (0..1 inside it) / CUR.st (local seconds since its cut)
function pickSub() {
  const L = SUBS[CUR.i]; CUR.sub = null; CUR.k = 0; CUR.tag = ''; CUR.su = CUR.lt / CUR.d; CUR.st = CUR.lt;
  if (!L) return; let k = 0; for (let j = 0; j < L.length; j++) if (CUR.lt >= L[j].t0) k = j;
  const o = L[k]; CUR.sub = o; CUR.k = k; CUR.tag = o.s.tag || ''; CUR.st = CUR.lt - o.t0; CUR.su = clamp(CUR.st / Math.max(0.01, o.t1 - o.t0));
}
const tagIs = (...a) => a.includes(CUR.tag);
// local time (shot seconds) where sub-shot `tag` starts (for timing content to a cut)
function subT(tag) { const L = SUBS[CUR.i]; if (L) for (const o of L) if (o.s.tag === tag) return o.t0; return 0; }
const _c0 = v3(0, 0, 0), _c1 = v3(0, 0, 0), _cd = v3(0, 0, 0);
function cam(p0, p1, l0, l1, u, fov = 50, shake = 0, t = 0) {
  const o = CUR.sub; let roll = 0, f = fov, zoom = 1;
  camera.up.set(0, 1, 0);
  if (!o) { // fallback for a line without an authored list: the shot's own move, linear, nothing added
    const e = clamp(u); camera.position.copy(p0).lerp(p1, e); _c0.copy(l0).lerp(l1, e);
  } else {
    const s = o.s, su = CUR.su, O = s.fr === 'B' ? BED : s.fr === 'H' ? HALL : s.fr === 'O' ? OFF : null;
    const V = a => v3(a[0], a[1], a[2]).add(O || _cd.set(0, 0, 0));
    const La = V(s.L), Lb = s.L1 ? V(s.L1) : La.clone();
    _c0.copy(La).lerp(Lb, su);
    if (s.trk) { const ch = CH[s.trk[0]], of = s.trk[1] || [0, 1.5, 0], w = s.trk[2] ?? 1; _c1.copy(ch.g.position).add(v3(of[0], of[1], of[2])); _c0.lerp(_c1, w); }
    const k = 1 / (1 + (s.push || 0)); // distance factor at the end of the sub-shot
    if (s.a !== undefined) {
      const a = (s.a + (s.pan || 0) * su) * PI / 180, el = (s.e + (s.de || 0) * su) * PI / 180, r = s.r * lerp(1, k, su);
      camera.position.set(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)).multiplyScalar(r).add(_c0);
    } else {
      const Pa = V(s.P), Pb = s.P1 ? V(s.P1) : Pa.clone().sub(La).multiplyScalar(k).add(La);
      camera.position.copy(Pa).lerp(Pb, su);
    }
    if (s.roll) roll = lerp(s.roll[0], s.roll[1], su) * PI / 180;
    f = s.fov1 !== undefined ? lerp(s.fov || fov, s.fov1, su) : (s.fov || fov);
    if (s.crash) zoom = 1 + s.crash * ease(clamp((CUR.lt - o.tc) / 0.22));
    shake = s.shake ?? shake;
  }
  if (shake) { camera.position.x += Math.sin(t * 47) * shake; camera.position.y += Math.cos(t * 53) * shake; }
  _c1.copy(_c0).sub(camera.position); if (Math.hypot(_c1.x, _c1.z) < 0.05 * _c1.length()) camera.up.set(0, 0, -1); // straight down
  camera.lookAt(_c0); camera.rotateZ(roll);
  camera.fov = 2 * Math.atan(Math.tan(f * PI / 360) / zoom) * 180 / PI; camera.updateProjectionMatrix();
}

// ---------- shots: one per narration line ----------
// each: (u = 0..1 progress, t = local seconds, d = duration) -> sets look, characters, camera
const BL = (x, y, z) => v3(BED.x + x, y, BED.z + z), HL = (x, y, z) => v3(HALL.x + x, y, HALL.z + z), OF = (x, y, z) => v3(OFF.x + x, y, OFF.z + z);
const DAN_HOUSE_DOOR = v3(8, 0.45, 9.1);
// festival crowd (shot 24): [from, to] per townsperson. They come off the road and the sidewalks, through the gap between
// the banner poles and around the stalls, and stop on the promenade in loose groups (families stand together)
const FEST = [
  [-1.0, 4.6, -1.4, -3.0], [0.6, 5.2, 0.9, -3.2], [-2.2, 6.4, -4.1, -4.6], [2.0, 3.6, 2.6, -3.9], [-0.2, 7.2, -0.6, -4.1], [3.1, 5.8, 4.4, -3.4],
  [-3.4, 4.0, -5.3, -3.6], [1.4, 8.2, 1.7, -4.6], [-5.6, 3.0, -7.2, -4.2], [4.6, 2.8, 6.1, -4.1], [-4.4, 7.8, -6.4, -5.1], [5.8, 6.6, 7.4, -3.3],
  [-7.0, 2.4, -8.6, -3.4], [6.8, 4.2, 8.2, -4.8], [-1.8, 8.8, -4.4, -5.5], [2.6, 9.0, 3.3, -5.0], [-8.4, 5.2, -9.4, -5.2], [7.6, 8.0, 5.6, -5.3],
  [0.2, 2.6, 0.2, -2.4], [-6.2, 6.0, -7.9, -5.9], [3.9, 7.6, 2.2, -2.5], [-2.8, 2.2, -0.7, -5.9], [8.6, 2.0, 7.0, -2.3], [-9.2, 3.6, -9.9, -3.9],
  [1.0, 3.2, -0.3, -1.9], [-4.8, 9.2, -5.0, -2.6], [5.2, 9.4, 4.9, -2.2], [-0.8, 9.6, 1.4, -5.8]].map(e => [v3(e[0], gy(e[0], e[1]), e[1]), v3(e[2], 0, e[3])]);
function belfryLight() { warm.position.set(-17, 8.6, 12.6); warm.intensity = 3.5; prac.position.set(-16.6, 10.6, 12.4); prac.intensity = 5; prac.distance = 7; } // lantern light from the belfry floor: the bell reads as bronze, not a silhouette
const SHOTS = [
  /*0 hook*/ (u, t) => {
    look('night', LAKE);
    // the last townsfolk hurrying home off the lake road (nobody looks back at the water); a mum tows her kid
    walk('c0', v3(-9, 0.16, 1.3), v3(-2.5, 0.16, 1.5), u, t, { speed: 9, headX: 0.15 });
    walk('c1', v3(6.5, 0.16, 1.1), v3(1.5, 0.16, 1.3), u, t, { speed: 7, sad: true });
    walk('c16', v3(-4, 0.16, 6.6), v3(4.5, 0.16, 6.8), u, t, { speed: 11, act: [[0, 'hold', { only: ['ArmR'], w: 0.8 }]] });
    walk('c3', v3(-4.8, 0.16, 6.3), v3(3.7, 0.16, 6.4), u, t, { speed: 11, look: 0.5 });
    if (tagIs('sign')) { warm.position.set(-2.3, 2.3, -2.7); warm.intensity = 10; } // a torch someone left lit by the sign
    cam(v3(0, 26, 30), v3(0, 9, 4), v3(0, 0, -14), v3(0, 1, -20), u, 50, 0, t); },
  /*1 someone behind you*/ (u, t) => {
    look('night', v3(2, 0, -6));
    const tT = wd('turn', 0, 0.62), uT = tT / CUR.d, turned = u > uT;
    if (!tagIs('pov')) S('dan', v3(2, 0, -5.4), PI * snap(u, uT, 4, 0.5), { t, face: turned ? 'shock' : 'normal', headX: 0.35 * (1 - snap(u, uT - 0.02, 4, 0.6)),
      act: [[0, 'crouch', { w: 0.45 }], [tT - 0.05, 'whoa', { hold: 0.45 }]], scared: snap(u, uT + 0.12, 4, 0.45) * 0.3, look: turned ? 0.5 * snap(u, uT + 0.15, 3, 0.6) : 0 });
    if (!turned && t > wd('someone', 0, 0.35) - 0.1) S('ghost', v3(3.2, 0, -4.4), 0.25, { t, calm: true, headX: 0.1 }); // behind him: only in the water
    cam(v3(0.5, 4.6, -16), v3(1.2, 3.8, -12.8), v3(2.2, 0, -8.2), v3(2.2, 0.4, -7.2), u, 45, 0, t);
  },
  /*2 8PM bell, curtains, locks*/ (u, t, d) => {
    look('night', v3(-17, 0, 15));
    const tS = subT('bell'); if (t > tS) bellTower.rotation.z = Math.sin((t - tS) * 5) * 0.35 * Math.min(1, (t - tS) * 2); // the mayor starts it on "sounds"
    belfryLight();
    if (tagIs('out')) setWindowsStaggered(1 - seg(t, subT('out') + 0.1, subT('lock'))); // lights go out house by house, towards us
    if (tagIs('lock')) { look('indoor', HALL); warm.position.copy(HL(-0.2, 2.4, -2.6)); warm.intensity = 3.5; hallCurtains(0); frontDoor.position.z = -4.4 + Math.max(0, Math.sin((CUR.st - 0.05) * 40)) * 0.02 * (CUR.st < 0.2 ? 1 : 0); }
    cam(v3(-15.5, 9.2, 6), v3(-16.2, 9.8, 8.5), v3(-17, 10.1, 15), v3(-17, 10.2, 15), u, 40, 0, t);
  },
  /*3 day lake*/ (u, t) => {
    look('day', LAKE); S('dan', v3(-1, 0, -4.8), PI, { t, headX: 0.12, act: [[wd('still', 0, 0.8) - 0.3, 'relief', { off: 0.6, w: 0.6, upper: 'T' }]] });
    S('friend', v3(0.3, 0, -4.4), PI + 0.7, { t, talk: 0.6, lookAt: v3(-1, 1.5, -4.8), lookW: 0.7, face: 'happy' });
    walk('c3', v3(-9, 0, -4.2), v3(-3.6, 0, -4.6), u, t, { speed: 9, act: [[0, 'skip', { w: 0.9, rate: 1.1 }]], face: 'happy' }); cam(v3(-14, 4, -2), v3(10, 3.4, -3), v3(0, 0, -24), v3(0, 0.5, -26), u, 50, 0, t); },
  /*4 reflection doesn't wave back*/ (u, t) => {
    look('night', v3(2, 0, -6));
    const uW = wd('if', 0, 0.7) / CUR.d, uD = wd("doesn't", 0, 0.86) / CUR.d, uB = wd('back', 0, 0.94) / CUR.d, w = snap(u, uW, 4, 0.45);
    const fc = u > uB ? 'scared' : u > wd('changes', 0, 0.3) / CUR.d ? 'worried' : 'normal', hx = 0.3 * (1 - snap(u, uW - 0.05, 3, 0.6));
    S('dan', v3(2, 0, -5.4), 0, { t, waveR: w * (1 - snap(u, uB, 4, 0.5)), noRefl: true, scared: snap(u, uB + 0.02, 5, 0.45) * 0.6, face: fc, headX: hx });
    S('danT', v3(2, 0, -5.4), 0, { t, calm: true, headX: hx, face: u > uB ? 'f_c_smug' : u > uD ? 'blank' : fc === 'scared' ? 'worried' : fc }); // the reflection keeps still
    cam(v3(0.8, 4.2, -15), v3(1.4, 3.6, -12.4), v3(2, 0, -8.2), v3(2, 0.3, -7.4), u, 45, 0, t);
  },
  /*5 dad the inspector*/ (u, t) => {
    look('day', v3(13, 0, -6));
    const tN = wd('never', 0, 0.45), tD = wd('dark', 0, 0.66), tI = wd('inspector', 0, 0.3), sh = t > tD ? Math.sin((t - tD) * 13) * Math.exp(-(t - tD) * 2.2) * 0.35 : 0;
    S('dad', v3(13, 0.45, -7.5), 0.6, { t, talk: true, hold: t < tN ? 0.5 : 0, headX: 0.3 * (1 - snap(t / CUR.d, tI / CUR.d, 3, 0.6)), headY: -0.3 + sh,
      act: [[tI, 'hello', { w: 0.6, upper: 'T', hold: 0.6 }], [tN - 0.1, 'point', { upper: 'T', hold: 0.75 }], [wd('no', 0, 0.8) + 0.2, null]], face: t > tN ? 'worried' : 'normal' });
    S('dan', v3(14.4, 0.45, -6.3), PI + 0.8, { t, headX: -0.15, lookAt: v3(13, 2.6, -7.5), lookW: 0.7, face: t > tN + 0.3 ? 'worried' : 'normal' });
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
    curtains(0); porchLight.position.copy(BL(1.5, 3.2, -6)); porchLight.intensity = 5; // the curtains stay shut: he only hears him
    const tH = wd('heard', 0, 0.3); // sitting on the edge of his bed with a comic, then the voice: his head snaps to the window
    S('dan', BL(-1.75, 0.55, -1.7), -PI / 2 + 0.2, { t, sit: true, hold: 0.42, face: t > tH ? 'scared' : 'normal', headX: t < tH ? 0.35 : 0,
      lookAt: BL(1.5, 2.2, -4.6), lookW: 0.9 * snap(t / CUR.d, tH / CUR.d, 3, 0.6), scared: t > tH ? 0.15 * knockFlinchAt(t - tH) : 0 });
    S('dad', BL(1.5, 0.7, -7.6), PI, { face: 'blank', t, calm: true, talk: u > 0.3, waveR: snap(u, 0.4, 3, 0.5) * 0.5 });
    cam(BL(1.0, 3.4, 3.8), BL(0.2, 3.1, 2.6), BL(-0.6, 1.6, -3), BL(-0.2, 1.8, -3.4), u, 55, 0, t);
  },
  /*8 didn't open the curtains*/ (u, t) => {
    look('indoor', BED); warm.position.copy(BL(-2, 4, 0)); warm.intensity = 3.2;
    // he goes to the window and reaches for the gap in the curtains ... then the rule: his hand drops, he backs off
    const tO = wd('opened', 0, 0.25), tT = wd('then', 0, 0.55), uO = tO / CUR.d, uT = tT / CUR.d;
    const reach = snap(u, uO - 0.05, 2.2, 0.6) * (1 - snap(u, uT, 4, 0.5)); curtains(0.05 * reach);
    porchLight.position.copy(BL(1.5, 2.4, -3.9)); porchLight.intensity = 1.2 + 3.5 * reach; // cold moonlight leaking through the gap he opens
    S('dan', BL(0.6, 0, -3.3 + 0.35 * seg(u, uT, 1)), -0.74, { t, point: 0.95 * reach, calm: true, face: u > uT ? 'scared' : 'worried', headX: -0.06,
      scared: 0.3 * snap(u, uT + 0.03, 5, 0.45) });
    cam(BL(-1.6, 2.6, 1.4), BL(-2.1, 2.3, 0.6), BL(-3.4, 1.2, -1.8), BL(-3.4, 1.2, -2.2), u, 42, 0, t);
  },
  /*9 the mayor*/ (u, t) => {
    if (tagIs('run')) { // morning: he runs across the town-hall square to the mayor
      look('day', v3(-16, 0, 6));
      walk('dan', v3(-14.4, 0, 1.2), v3(-16.1, 0, 6.0), CUR.su, t, { speed: 14, face: 'worried' });
      walk('c0', v3(-12.6, 0.16, 6.6), v3(-12.9, 0.16, 5.4), CUR.su, t, { speed: 6, lookAt: 'near', lookW: 0.7 });
      cam(v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), u); return;
    }
    look('office', OF(0, 0, 0)); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4;
    const tL = wd('love', 0, 0.5);
    S('mayor', OF(0, 0, -3.3), PI, { t, talk: true, headY: 0.12 * snap(t / CUR.d, tL / CUR.d, 3, 0.6), face: t > wd('lake', 0, 0.6) ? 'f_c_smug' : 'normal' });
    S('dan', OF(0.8, 0, 0.6), -0.15, { t, headX: -0.1, face: t > wd('remember', 0, 0.9) ? 'shock' : t > tL ? 'worried' : 'sad', lookAt: OF(0, 2.6, -3.3), lookW: 0.6,
      act: [[wd('remember', 0, 0.9), 'whoa', { w: 0.5, upper: true, hold: 0.35 }]] });
    cam(OF(2.6, 2.6, 2.6), OF(1.8, 2.5, 1.4), OF(0, 2.2, -3.1), OF(0, 2.3, -3.2), u, 40, 0, t);
  },
  /*10 Sophie hears her brother*/ (u, t) => {
    look('dusk', v3(-4, 0, 8));
    const a = v3(-4.2, 0.16, 7.0), b = v3(-3, 0, 2.5); // at her front gate (house_d at -5, 13), then off toward the lake
    const uH = wd('heard', 0, 0.4) / CUR.d, uBr = wd('brother', 0, 0.48) / CUR.d, uL = Math.min(0.8, wd('lake', 0, 0.67) / CUR.d);
    if (u < uL) S('sophie', a, lerp(-0.45, 0.15, snap(u, uBr, 2.5, 0.55)), { t, headY: 0.7 * snap(u, uH, 4, 0.5) * (1 - snap(u, uBr, 3, 0.6)), face: u > uBr ? 'blank' : 'happy',
      act: [[0, 'skip', { w: 0.8 }], [wd('she', 0, 0.38), null]], calm: u > uBr });
    else walk('sophie', a, b, seg(u, uL, 1), t, { face: 'blank', speed: 7, amp: 0.55, headX: -0.05 });
    const L = a.clone().lerp(b, seg(u, uL, 1)).add(v3(0.2, 1.5, -0.3)); // keep her framed while she stands, then walks
    cam(v3(-9.8, 2.6, 3.0), v3(-8.4, 2.3, 0.8), L, L, u, 45, 0, t); // from the street, her house behind her
  },
  /*11 only her shoes*/ (u, t) => { look('fog', v3(3, 0, -6)); shoes.visible = true; cam(v3(5.5, 1.6, -3.5), v3(3.9, 0.9, -5.2), v3(2.8, 0.1, -6.4), v3(2.85, 0.1, -6.4), u, 40, 0, t); },
  /*12 every house got a bell*/ (u, t) => {
    if (tagIs('square')) { // the mayor hands out bells on the town-hall steps; a queue of townsfolk
      look('day', v3(-16, 0, 7));
      S('mayor', v3(-15.7, 0, 9.3), 0.15, { t, talk: true, act: [[0.25, 'point', { upper: 'T', hold: 0.6, w: 0.6 }]], face: 'normal' });
      [[-16.3, 8.2, PI + 0.2], [-16.9, 7.3, PI - 0.1], [-16.2, 6.4, PI + 0.3], [-17.2, 5.6, PI], [-16.5, 4.9, PI - 0.25], [-18.2, 7.6, PI - 0.6]].forEach(([x, z, r], j) =>
        S('c' + (j + 2), v3(x, 0, z), r, { t: t + j, lookAt: j % 2 ? 'near' : undefined, lookW: 0.6, face: j === 3 ? 'worried' : undefined }));
      walk('c9', v3(-14.8, 0, 8.0), v3(-13.4, 0.16, 6.2), CUR.su, t, { speed: 7, hold: 0.5 });
      cam(v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), u); return;
    }
    look('indoor', HALL); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 3; hallCurtains(0);
    if (tagIs('dan')) { handbell.visible = false; bellInHand.visible = true; gripBell(0.66); S('dan', HL(-2.2, 0, -1.2), PI + 0.35, { t, hold: 0.55, talk: 0.3, calm: true, face: t > wd('just', 0, 0.85) ? 'scared' : 'worried', headX: 0.1 }); }
    cam(HL(-2.2, 2.2, -1.2), HL(-3.2, 1.7, -2.6), HL(-4.2, 1.2, -3.6), HL(-4.2, 1.2, -3.6), u, 42, 0, t);
  },
  /*13 knock knock knock*/ (u, t, d, ln) => {
    if (tagIs('ext')) { look('night', v3(8, 0, 9)); warm.position.set(8, 2.9, 8.6); warm.intensity = 3; cam(v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), u); return; }
    if (tagIs('clock')) { look('indoor', BED); warm.position.copy(BL(-1.5, 2.2, -2.8)); warm.intensity = 2.5; cam(v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), u); return; } // his alarm clock: 8:00
    look('indoor', HALL); warm.position.copy(HL(-0.4, 3.0, -2.2)); warm.intensity = 3.5; hallCurtains(0);
    frontDoor.position.z = -4.4 + knockShake(ln) * 0.05;
    S('dan', HL(1.2, 0, -0.6), 0.35, { t, face: u > 0.4 ? 'scared' : 'worried', scared: 0.2 + 0.75 * knockFlinch(), lookAt: HL(-1, 1.6, -4.4), lookW: 0.6 * snap(u, 0.15, 3, 0.6) });
    cam(HL(-1.2, 2.1, -3.6), HL(-0.9, 2.0, -3.3), HL(1.2, 1.6, -0.6), HL(1.2, 1.6, -0.6), u, 55, knockShake(ln) * 0.04, t);
  },
  /*14 ring the bell, it's Sophie*/ (u, t) => {
    look('indoor', HALL); warm.position.copy(HL(-2, 4, -1)); warm.intensity = 3;
    if (!tagIs('porch')) {
      hallCurtains(0); handbell.visible = false;
      S('dan', HL(-2.6, 0, -1.8), PI + 0.5, { t, ring: true, face: 'scared' });
      bellInHand.visible = true; gripBell(RING_AX);
      cam(HL(1.8, 2.4, 3.4), HL(1.0, 2.3, 2.6), HL(-2.6, 1.7, -1.8), HL(-2.6, 1.7, -1.9), seg(u, 0, 0.5), 50, 0, t);
    } else {
      hallCurtains(0.25); look('indoor', HALL);
      S('sophie', HL(2.2, 0.2, -6.6), PI, { t, face: 'normal', talk: true, calm: true }); porchLight.position.copy(HL(2.2, 3.5, -5.2)); porchLight.intensity = 6;
      cam(HL(2.2, 2.4, -1.4), HL(2.2, 2.2, -2.9), HL(2.2, 1.5, -6.6), HL(2.2, 1.5, -6.6), seg(u, 0.5, 1), 45, 0, t);
    }
  },
  /*15 dry, smiling, floating*/ (u, t) => {
    const tH = wd('her', 0, 0.72), tS = wd('smiling', 0, 0.6);
    if (CUR.k > 0) { // outside: on his own doorstep (the red door of line 13), lit by the porch lamp
      look('night', DAN_HOUSE_DOOR); warm.position.set(8.6, 3.0, 8.4); warm.intensity = 2.2;
      S('sophie', v3(8, 0.45, 8.55), 0, { t, face: t > tS - 0.05 ? 'smile' : 'normal', calm: true, headX: -0.05, float: 0.6 * snap(t / CUR.d, (tH + 0.15) / CUR.d, 1.5, 0.5) });
      red.position.set(8, 2, 7.6); red.intensity = 6 * seg(u, 0.9, 1);
      cam(v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), u); return;
    }
    look('indoor', HALL); hallCurtains(0.25); porchLight.position.copy(HL(2.2, 3.5, -5.2)); porchLight.intensity = 6;
    S('sophie', HL(2.2, 0.2, -6.6), PI, { t, face: t > tS - 0.05 ? 'smile' : 'normal', calm: true, headX: -0.05, float: 0.6 * snap(t / CUR.d, (tH + 0.15) / CUR.d, 1.5, 0.5) });
    if (t > tS) rot(CH.sophie.B, 'Head', 0, 0, 0); // (head tilt comes from the pose)
    red.position.copy(HL(2.2, 2, -5)); red.intensity = 6 * seg(u, 0.9, 1);
    cam(HL(2.2, 2.3, -2.2), HL(2.2, 2.0, -3.6), HL(2.2, 2.0, -6.6), HL(2.2, 2.1, -6.6), u, 42, 0, t);
  },
  /*16 knocking from inside*/ (u, t) => {
    look('indoor', HALL); hallCurtains(0.25); porchLight.position.copy(HL(2.2, 3.5, -5.2)); porchLight.intensity = 6; // the porch bulb, nobody under it
    const tS = subT('she') || 0.6 * CUR.d, tI = wd('inside', 0, 0.8);
    warm.position.copy(HL(-0.4, 3.0, -2.2)); warm.intensity = 2.6 + (t > tI ? Math.sin(t * 30) * 0.6 : 0); // the ceiling lamp flickers with the knocks
    red.position.copy(HL(-2.6, 1.0, 3.2)); red.intensity = 4 * clamp((t - tI + 0.1) * 6); // red light spills from the cupboard
    const turn = snap(t / CUR.d, tS / CUR.d, 2.5, 0.5);
    S('dan', HL(1, 0, 0.5), PI - 0.6 + turn * PI, { t, face: 'scared', look: 1 - turn, scared: 0.3 + 0.6 * snap(t / CUR.d, tI / CUR.d, 5, 0.4) });
    cam(HL(3.2, 2.8, 5), HL(2.6, 2.6, 4.4), HL(-1, 1.5, 0), HL(-1.5, 1.6, 0.5), u, 48, 0, t);
  },
  /*17 the old photograph*/ (u, t) => {
    look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4;
    S('mayor', OF(-1, 0, -1.2), 0.3, { t, talk: true, face: 'f_c_smug', act: [[wd('photograph', 0, 0.05) - 0.15, 'point', { upper: 'T', hold: 0.75 }], [wd('lake', 0, 0.4), null]] });
    cam(OF(-0.5, 2.8, 4), OF(-2.2, 3.0, -2.6), OF(-2.2, 2.9, -4.4), OF(-2.2, 3.0, -4.4), ease(u), 42 - 6 * u, 0, t);
  },
  /*18 since the beginning*/ (u, t) => {
    look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 3.5;
    S('mayor', OF(0, 0, -3.3), PI, { t, talk: t > wd('he', 0, 0.5) - 0.05, calm: true, face: t > wd('beginning', 0, 0.9) - 0.05 ? 'smile' : 'f_c_smug' }); // a slow grin on "beginning"
    S('dan', OF(0.8, 0, 0.6), -0.15, { t, talk: t < wd('he', 0, 0.5) ? 0.5 : 0, face: 'worried', lookAt: OF(0, 2.4, -3.3), lookW: 0.7, act: [[wd('been', 0, 0.3) - 0.2, 'point', { upper: 'T', hold: 0.6, w: 0.5 }], [wd('he', 0, 0.55), null]] });
    cam(OF(0, 2.4, 1.6), OF(0, 2.35, 0.1), OF(0, 2.3, -3.3), OF(0, 2.35, -3.3), u, 40, 0, t);
  },
  /*19 photo of dad*/ (u, t) => {
    look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4;
    cam(OF(1.0, 2.9, 1.5), OF(2.2, 3.0, -2.5), OF(2.2, 2.9, -4.4), OF(2.2, 3.0, -4.4), ease(u), 42 - 8 * u, 0, t);
  },
  /*20 he saw his reflection*/ (u, t) => {
    look('dusk', v3(13, 0, -9));
    const uR = wd('reflection', 0, 0.5) / CUR.d, uS = wd('something', 0, 0.72) / CUR.d, fall = seg(u, uS, Math.min(0.98, uS + 0.22));
    S('dad', v3(13, 0.45 - fall * 3.2, -12.9), 0, { t, headX: 0.5 * (1 - fall), noRefl: true, scared: snap(u, uR, 5, 0.45) * 0.45 * (1 - fall), fall, face: u > uR ? 'scared' : 'normal' });
    S('dadT', v3(13, 0.45, -12.9), 0, { t, headX: 0.5, calm: true, face: u > uR - 0.1 ? 'smile' : 'normal', reach: snap(u, uS - 0.08, 3, 0.4) });
    cam(v3(19, 3.4, -18.6), v3(18, 3.0, -17.8), v3(13, 1.3, -13.1), v3(13, 0.9, -13.3), u, 48, fall * 0.06, t); // dad at the ladder end of the dock, over the water
  },
  /*21 festival, breaking the rule*/ (u, t) => {
    if (tagIs('cal')) { look('office', OFF); warm.position.copy(OF(0, 4.5, 0)); warm.intensity = 4; }
    else if (tagIs('gate')) { look('night', DAN_HOUSE_DOOR); banners.visible = true; danGate.userData.hinge.rotation.y = -1.4 * ease(clamp(CUR.st / 0.5)); walk('dan', v3(8, 0, 8.4), v3(6.4, 0.16, 5.2), CUR.su, t, { speed: 7, sneak: true, look: 0.6, face: 'worried' }); }
    else { look('night', v3(-2, 0, -4)); banners.visible = true; warm.position.set(-2.3, 2.3, -2.7); warm.intensity = 10; walk('dan', v3(0.8, 0, -2.9), v3(-4.6, 0, -3.5), CUR.su, t, { speed: 6, sneak: true, face: 'worried', headX: -0.05 }); }
    cam(v3(14, 3.4, 4), v3(5, 2.8, 0.5), v3(8, 1.2, 7.5), v3(-1, 1.2, 3), u, 48, 0, t);
  },
  /*22 dad under the water with a note*/ (u, t) => {
    look('night', v3(-6, 0, -16));
    const tHim = wd('him', 0, 0.25), tHold = wd('holding', 0, 0.6);
    S('dan', v3(-6, 1.13, -18.4), 0, { t, headX: 0.5, calm: true, face: t > tHim ? 'scared' : 'worried', scared: t > tHim ? 0.2 : 0 }); // at the rail, looking down
    if (t > tHim - 0.1) S('dadU', v3(-6, 0.05, -24), 0, { t, hold: 0.55 + 0.35 * snap(t / CUR.d, tHold / CUR.d, 3, 0.6), face: 'sad' }); // only in the water
    note.position.set(-6, 0.95, -23.3); note.rotation.set(0, 0, 0); note.userData.active = t > tHold;
    porchLight.position.set(-6, 3.5, -21); porchLight.intensity = 9;
    cam(v3(-6.4, 3.4, -18.2), v3(-6.2, 3.1, -18.7), v3(-6, -1.2, -23.2), v3(-6, -1.7, -23.5), u, 55, 0, t);
  },
  /*23 every bell at midnight*/ (u, t) => {
    look('night', v3(-17, 0, 15)); { const tB = subT('bell'); bellTower.rotation.z = t > tB ? Math.sin((t - tB) * 7) * 0.5 * Math.min(1, (t - tB) * 3) : 0; } clockMid.visible = true; // midnight, not 8
    if (tagIs('dan')) { look('night', v3(-6, 0, -16)); S('dan', v3(-6, 1.13, -18.4), PI, { t, face: 'shock', headX: -0.25 * snap(CUR.st, 0.05, 4, 0.5), act: [[0, 'whoa', { hold: 0.45 }]] }); }
    else belfryLight();
    if (tagIs('out')) setWindowsStaggered(seg(t, subT('out'), subT('out') + 1.2)); // every window comes on, house by house
    cam(v3(-18.5, 9.4, 7), v3(-17.8, 10, 8.8), v3(-17, 10.1, 15), v3(-17, 10.2, 15), u, 38, 0.03, t);
  },
  /*24 the festival has begun*/ (u, t) => {
    look('night', v3(0, 0, -4)); banners.visible = true; warm.position.set(0, 4, -3); warm.intensity = 6;
    for (let i = 0; i < FEST.length; i++) { // everyone walks down to the shore (each at their own pace), stops, then cheers
      const [a, b] = FEST[i], arr = 0.42 + 0.22 * hash(i, 24), k = seg(u, 0.02 * (i % 5), arr), id = 'c' + i;
      if (k < 1) walk(id, a, b, k, t + i, { speed: 8 });
      else if (i === 5 || i === 22) S(id, b, face2(a, b) + PI + 0.4, { t: t + i, lookAt: 'near', lookW: 0.8, face: 'f_c_sus', calm: true }); // the two who do not cheer
      else S(id, b, face2(a, b) + PI + (hash(i, 7) - 0.5) * 0.5, { t: t + i, lookAt: i % 3 === 0 ? 'near' : undefined, lookW: 0.7, cheer: u > 0.8 && i % 4 !== 1 ? snap(u, 0.8 + 0.05 * hash(i, 5), 4, 0.5) : 0,
        act: u > 0.8 && i % 4 === 1 ? [[0.8 * CUR.d + 0.3 * hash(i, 6), 'clap']] : u > 0.62 && i % 3 === 2 ? [[0.62 * CUR.d + 0.4 * hash(i, 8), 'point', { upper: 'T', hold: 0.7, w: 0.7 }]] : undefined, face: u > 0.8 && i % 2 ? 'happy' : undefined });
    }
    S('mayor', v3(0, 0, -6), PI, { t, armsUp: snap(u, 0.64, 3.5, 0.4), talk: u > 0.8, face: 'smile' });
    cam(v3(0, 5, -15), v3(0, 3.5, -12.5), v3(0, 1.5, 0), v3(0, 2.5, -6), u, 55, 0, t);
  },
  /*25 reflections climbing out*/ (u, t) => {
    look('night', v3(0, 0, -8)); banners.visible = true;
    for (let i = 0; i < 18; i++) { // the crowd hears the splashing, turns round to the lake one by one, and recoils
      const turn = snap(u, 0.12 + 0.3 * hash(i, 25), 2.5, 0.55), fear = snap(u, 0.42 + 0.2 * hash(i, 26), 5, 0.42);
      S('c' + i, v3(-9.6 + (i % 9) * 2.25 + (hash(i, 29) - 0.5) * 0.7, 0, -4.6 - Math.floor(i / 9) * 1.15 - hash(i, 30) * 0.3), PI * (1 - turn) + (hash(i, 27) - 0.5) * 0.4, { t: t + i, face: fear > 0.3 ? 'scared' : turn > 0.5 ? 'worried' : 'normal', scared: fear * (0.6 + 0.4 * hash(i, 28)), look: (1 - turn) * 0.5 });
    }
    for (let i = 0; i < 14; i++) { // their reflections haul themselves out of the water, then stand still
      const r = seg(u, 0.05 + i * 0.03, 0.55 + i * 0.03);
      S('p' + i, v3(-10 + (i % 7) * 3.3, -2.8 + r * 2.8, -8.5 - Math.floor(i / 7) * 2.2), 0, { t: t + i, climb: r < 0.97, calm: true, reach: r < 0.97 ? 0 : 0.3, headX: r < 0.97 ? 0 : -0.1 });
    }
    cam(v3(3, 2.4, -16), v3(2, 2.0, -14.5), v3(0, 0.6, -5), v3(0, 0.8, -5), u, 55, 0.01, t);
  },
  /*26 black eyes*/ (u, t, d) => {
    look('night', v3(0, 0, -6)); warm.position.set(0, 2.8, -3.6); warm.intensity = 7;
    S('mayor', v3(0, 0, -6), PI, { t, face: u > 0.52 ? 'black' : 'smile', headX: 0.1, calm: true, talk: u > 0.62 });
    cam(v3(0, 2.15, -1.6), v3(0, 2.2, -3.6), v3(0, 2.3, -6), v3(0, 2.32, -6), u, 45, u < 0.3 ? 0 : 0.01, t);
  },
  /*27 my reflection waves*/ (u, t) => {
    look('night', v3(-6, 0, -14));
    S('dan', v3(-6, 1.13, -18.4), 0, { t, noRefl: true, face: 'scared', scared: 0.35 + 0.3 * snap(u, 0.5, 4, 0.5), headX: 0.3 });
    S('danT', v3(-6, 1.13, -18.4), 0, { t, waveR: snap(u, 0.08, 3, 0.45), talk: u > 0.45, calm: true, face: 'smile', headX: 0.3 });
    porchLight.position.set(-6, 3.5, -21); porchLight.intensity = 8;
    cam(v3(-6.8, 1.3, -28), v3(-6.5, 1.1, -26.5), v3(-6, 0.3, -18.4), v3(-6, 0.1, -18.6), u, 55, 0, t);
  },
  /*28 the mirror*/ (u, t, d, ln) => {
    if (tagIs('run')) { look('night', v3(8, 0, 3)); walk('dan', v3(8.3, 0, -2.5), v3(8.15, 0, 4.2), CUR.su, t, { speed: 15, face: 'scared' }); cam(v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0), u); return; }
    look('indoor', BED); warm.position.copy(BL(0, 4, 0)); warm.intensity = 2; curtains(0);
    mirrorWet.visible = true;
    S('dan', BL(3.0, 0, 1.0), -PI / 2, { t, noRefl: true, face: 'scared', scared: 0.25 + 0.6 * knockFlinch() });
    S('danT', BL(3.0, 0, 1.0), -PI / 2, { t, calm: true, knock: knockShake(ln) > 0, talk: u > 0.6, face: u > 0.55 ? 'smile' : 'blank' });
    mirror.position.x = BED.x + 5.36 - knockShake(ln) * 0.03;
    cam(BL(0.2, 2.5, 3.2), BL(0.8, 2.4, 2.6), BL(5.4, 2.3, 1.2), BL(5.4, 2.4, 1.2), u, 45, knockShake(ln) * 0.03, t);
  },
  /*29 everyone is different*/ (u, t) => {
    look('day', v3(2, 0, 6));
    walk('mom', v3(7.6, 0.16, 7.0), v3(4.6, 0.16, 7.1), u, t, { face: 'blank', speed: 6, amp: 0.55, calm: true });
    S('friend', v3(1, 0, 5.5), 0.8, { face: u > 0.3 ? 'f_c_sus' : 'blank', t, headY: -0.6, act: [[0.3 * CUR.d, 'confused']] });
    dog.visible = true; dog.position.set(2.6, 0, 6.5); dog.rotation.y = -1.2; dog.position.y = Math.abs(Math.sin(t * 8)) * 0.15;
    S('dan', v3(3.6, 0, 3.6), -0.4, { t, face: 'sad', headX: 0.15, lookAt: v3(1, 1.6, 5.5), lookW: snap(u, 0.35, 3, 0.6) * 0.6 });
    if (tagIs('town')) for (let i = 0; i < 30; i++) { // rehearsal for tomorrow: the whole town along the shore, facing the water, still
      const a = PI * (0.16 + 0.68 * i / 29) + (hash(i, 41) - 0.5) * 0.03, R = 17.4 + (i % 3) * 0.7 + hash(i, 42) * 0.4, p = v3(LAKE.x + Math.cos(a) * R, 0, LAKE.z + Math.sin(a) * R);
      S('c' + i, p, Math.atan2(p.x - LAKE.x, p.z - LAKE.z), { t: t + i, calm: true, headX: 0.25 });
    }
    cam(v3(1, 2.4, -2.5), v3(2.5, 2.2, -1.5), v3(3.5, 1.2, 6), v3(3.5, 1.2, 6.5), u, 50, 0, t);
  },
  /*30 I disappeared three years ago*/ (u, t) => {
    look('fog', v3(0, 0, 4));
    const ch = S('dan', v3(5, 0, 4), 0, { t, face: 'sad', hold: 0.6, headX: 0.35 });
    setOpacity(ch, u > 0.62 ? lerp(1, 0.25, seg(u, 0.62, 0.95)) : 1);
    for (let i = 0; i < 6; i++) { const sp = 0.85 + 0.3 * hash(i, 30), dir = i % 2 ? 1 : -1; walk('c' + i, v3(-6.5 * dir + i * 1.5, 0, 4.6 + (i % 2)), v3(6.5 * dir + i * 1.5 - dir * 13 * (1 - sp), 0, 4.6 + (i % 2)), u, t * sp + i, { speed: 7, sad: i === 3, headX: 0.1 }); } // nobody looks at him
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
    for (let i = 0; i < NR; i++) S('r' + i, v3(-12.5 + (i % 12) * 2.2 + (hash(i, 31) - 0.5) * 0.8, 0.05, -12 - Math.floor(i / 12) * 3.6 - hash(i, 33) * 0.6), 0, { t: t + i, calm: true, lookAt: 'camR', lookW: snap(u, 0.2 + 0.4 * hash(i, 32), 2, 0.6) });
    S('dadU', v3(-1.5, 0.05, -10.5), 0, { t, face: 'sad', calm: true }); S('sophieT', v3(1.5, 0.05, -10.5), 0, { t, face: 'blank', calm: true, lookAt: 'camR' });
    cam(v3(0, 6, -3), v3(0, 4.2, -6), v3(0, 0, -12), v3(0, -1.5, -14), u, 50, 0, t);
  },
];

// ---------- the authored cut: sub-shots per line (docs/shotlist.md) ----------
// Lines 0-23: cuts on words of the user's recording. Lines 24-32: cuts at fractions of the line (placeholder voice).
const SUB = {
  0: [ // "In this town, nobody is allowed to look at the lake after sunset,"
    { L: [0, 0, -12], a: 22, e: 27, r: 33, push: 0.1, pan: -6, roll: [0, 1.5], fov: 50 },                 // high establishing: town -> lake
    { at: 'nobody', L: [0, 0, 0], trk: ['c3', [0, 1.3, 0]], a: 150, e: -10, r: 4.2, push: 0.08, fov: 44 },  // low angle on the mailman hurrying home
    { at: 'lake', tag: 'sign', L: [-2.5, 1.65, -4.0], a: 6, e: 6, r: 5.2, crash: 0.3, push: 0.03, fov: 40 },           // CRASH on the warning sign
  ],
  1: [ // "...look at the water, you see someone standing behind you, and when you turn around, there's nobody there."
    { P: [3.3, 2.9, -2.4], P1: [3.15, 2.75, -2.9], L: [1.6, 0, -10.5], fov: 45 },                          // OTS: Dan stares into the water
    { at: 'water', L: [2.6, 0.3, -6.2], a: 178, e: 6, r: 5.6, push: 0.12, roll: [0, 2], fov: 46 },          // from over the lake: Dan + reflection; the figure appears
    { at: 'turn', L: [2.0, 1.45, -5.4], a: 168, e: -14, r: 2.8, crash: 0.3, fov: 48 },                    // CRASH low as he whips round
    { at: "there's", tag: 'pov', P: [2.3, 1.65, -5.6], P1: [2.3, 1.7, -6.2], L: [3.6, 1.2, 4], roll: [0, -2], fov: 46 }, // his POV: nobody (pull-out)
  ],
  2: [ // "Every evening at exactly 8 PM the mayor sounds the town bell. Everyone closes their curtains, locks their doors,"
    { P: [-15.8, 5.0, 2.5], L: [-17, 7.9, 13.2], push: 0.06, crash: 0.4, crashAt: '8', fov: 36 },          // up the tower to the clock; CRASH on "8"
    { at: 'sounds', tag: 'bell', P: [-15.6, 9.0, 6.0], P1: [-16.1, 9.5, 7.6], L: [-17, 10.1, 15], fov: 40 }, // the bell starts to swing
    { at: 'bell', tag: 'bell', P: [-16.1, 9.1, 9.8], L: [-17, 10.5, 15.0], roll: [0, 2], fov: 44 },       // extreme low into the swinging bell
    { at: 'everyone', tag: 'out', P: [-21.5, 2.4, 2.0], P1: [-21.0, 2.6, 3.0], L: [-17, 9.4, 14], L1: [-17, 9.6, 14.2], roll: [0, 1], fov: 50 }, // lights out, house by house
    { at: 'locks', tag: 'lock', fr: 'H', P: [1.2, 1.7, 0.0], L: [-0.9, 1.3, -4.35], crash: 0.2, fov: 46 }, // CRASH: the lock
  ],
  3: [ // "The lake is beautiful during the day. It's perfectly still,"
    { P: [-12, 7, -1], P1: [-9.2, 6.6, -1.9], L: [2, 0, -26], L1: [5, 0, -26], roll: [0, 1.5], fov: 52 },    // postcard, pan right
    { at: "it's", P: [4.5, 0.4, -9.2], P1: [3.6, 0.42, -9.9], L: [-6, 1.4, -17], fov: 44 },                // water level, glassy
  ],
  4: [ // "But at night, something changes. The reflections stop matching. If you wave, your reflection doesn't wave back."
    { P: [3.6, 0.42, -9.9], P1: [2.7, 0.44, -10.6], L: [-6, 1.4, -17], L1: [-6.2, 1.4, -17.3], fov: 44 }, // match cut: the same lake at night
    { at: 'the', P: [2.25, 0.45, -9.6], P1: [2.2, 0.5, -9.0], L: [2.0, 0.6, -5.5], fov: 50 },              // Dan above, his reflection below
    { at: 'if', P: [2.15, 1.25, -7.9], P1: [2.1, 1.3, -7.5], L: [2.0, 1.45, -5.4], fov: 44 },              // waist-up: he waves
    { at: "doesn't", P: [2.05, 1.5, -8.6], L: [2.0, -1.25, -5.5], crash: 0.4, roll: [0, -2], fov: 46 },     // CRASH down to the reflection: it doesn't
  ],
  5: [ // "My dad used to be the town's lake inspector. Never look at the lake after dark, no matter what you hear."
    { L: [13.3, 1.8, -7.2], a: -128, e: -12, r: 4.6, push: 0.08, pan: 4, fov: 44 },                       // low: dad at work on the dock
    { at: 'inspector', L: [13.6, 2.2, -7.0], a: -100, e: 0, r: 4.5, push: 0.06, pan: -4, fov: 42 },         // two-shot: dad and young Dan
    { at: 'never', L: [13.0, 2.65, -7.5], a: -146, e: -3, r: 3.4, push: 0.15, fov: 36 },                    // chest-up: the rule
    { at: 'no', P: [13.1, 1.0, -11.2], P1: [13.1, 1.05, -10.6], L: [12, 0, -20], fov: 48 },                 // the empty water (pull-out)
  ],
  6: [ // "He'd been gone for three years."
    { P: [12.9, 5.2, -9.1], P1: [12.95, 3.9, -9.25], L: [13.3, 0.45, -9.65], roll: [0, 2], fov: 38 },        // top-down: the clipboard left on the dock
  ],
  7: [ // "I was sitting in my bedroom when I heard him outside. Daniel? Daniel, come here. It's Dad."
    { fr: 'B', P: [4.6, 3.7, 4.4], P1: [4.1, 3.5, 3.8], L: [-2.0, 1.1, -2.2], fov: 52 },                    // the room from the doorway
    { at: 'heard', fr: 'B', P: [0.2, 2.25, -0.2], L: [-1.7, 1.95, -1.8], crash: 0.25, fov: 42 },          // CRASH on his face as he hears it
    { at: 'daniel', fr: 'B', P: [0.9, 1.7, -4.9], P1: [0.95, 1.75, -5.2], L: [1.5, 2.45, -7.6], roll: [0, 1.5], fov: 52 },     // outside the shut window: dad in the garden
    { at: "it's", fr: 'B', P: [1.5, 2.6, -5.5], L: [1.5, 2.95, -7.6], crash: 0.3, fov: 38 },               // CRASH: "It's Dad."
  ],
  8: [ // "I almost opened the curtains. Then I remembered the rule."
    { fr: 'B', P: [2.95, 2.05, -2.55], P1: [2.75, 2.0, -2.65], L: [0.8, 1.8, -3.5], fov: 48 },                             // beside him at the window: his hand goes to the gap in the curtains
    { at: 'then', fr: 'B', P: [2.3, 3.9, -4.0], P1: [2.45, 4.15, -3.85], L: [0.6, 1.4, -2.9], roll: [0, -1.5], fov: 48 },     // high: he freezes, backs off (pull-out)
  ],
  9: [ // "The next morning, I ran to the mayor He just said, if you hear someone you love calling from the lake, they're not calling you. They're trying to remember you."
    { tag: 'run', L: [0, 0, 0], trk: ['dan', [0, 1.2, 0]], P: [-17.3, 0.6, 9.3], P1: [-17.25, 0.62, 9.1], fov: 46 }, // he runs across the square
    { at: 'he', fr: 'O', P: [2.4, 2.7, 4.4], P1: [2.1, 2.6, 3.8], L: [0, 1.6, -2.8], fov: 50 },             // the office from the door
    { at: 'if', fr: 'O', L: [0, 2.35, -3.3], a: 0, e: -3, r: 3.0, push: 0.07, fov: 36 },                     // chest-up portrait
    { at: "they're", fr: 'O', P: [-1.05, 2.65, -4.4], L: [0.6, 1.85, 0.6], push: 0.1, fov: 38 },          // reverse over his shoulder
    { at: 'remember', fr: 'O', P: [0.35, 1.95, -1.5], L: [0.8, 1.75, 0.6], crash: 0.3, fov: 34 },          // CRASH on Dan
  ],
  10: [ // "A little girl named Sophie disappeared. she heard her brother calling her from the lake. But Sophie didn't have a brother."
    { L: [-4.2, 1.15, 7.0], a: 195, e: 2, r: 4.2, push: 0.08, fov: 44 },                                    // Sophie at her gate, her house behind
    { at: 'disappeared', P: [-9.2, 1.75, 2.9], L: [-9.5, 1.75, 1.24], crash: 0.3, fov: 34 },             // CRASH: MISSING poster
    { at: 'she', L: [-4.2, 1.35, 7.0], a: 100, e: -6, r: 2.9, push: 0.12, fov: 40 },                         // low profile: she hears him
    { at: 'lake', P: [-3.55, 1.1, 8.9], P1: [-3.55, 1.1, 9.2], L: [-3.2, 0.8, -6], fov: 40 },                // the street down to the lake (pull-out)
  ],
  11: [ // "They found her shoes on the shore. Nothing else."
    { P: [8.5, 2.2, -1.5], P1: [7.6, 2.1, -1.9], L: [2.0, 0.4, -7.0], L1: [2.4, 0.3, -7.2], roll: [0, -1.5], fov: 50 }, // fog: the empty shore
    { at: 'shoes', P: [4.5, 0.4, -4.6], P1: [4.0, 0.3, -5.1], L: [2.85, 0.1, -6.35], fov: 36 },        // low: the shoes
    { at: 'nothing', P: [2.95, 2.6, -4.6], P1: [3.0, 3.3, -3.9], L: [2.8, 0.1, -6.4], fov: 40 },           // high (pull-out)
  ],
  12: [ // "every house received a special bell. If you heard three knocks on your front door, you were supposed to ring it. Never open the door. Never answer. Just ring the bell."
    { tag: 'square', P: [-12.6, 1.7, 4.0], P1: [-12.9, 1.7, 4.5], L: [-16.0, 1.9, 9.0], fov: 50 },        // low: the mayor hands out bells (the brick behind him, not the dark doorway)
    { at: 'bell', fr: 'H', P: [-3.0, 1.5, -2.2], L: [-4.05, 1.15, -3.5], push: 0.15, roll: [0, 1], fov: 34 }, // the hand bell on the table
    { at: 'knocks', fr: 'H', P: [-1.0, 1.6, 1.4], P1: [-1.0, 1.55, 0.6], L: [-1.0, 1.4, -4.4], fov: 44 },    // the front door, frontal
    { at: 'never', tag: 'dan', fr: 'H', L: [-2.2, 1.6, -1.2], a: 20, e: -6, r: 2.2, push: 0.1, fov: 40 }, // Dan holds the bell
  ],
  13: [ // "Until last night. At exactly 8 PM I heard three knocks. Knock, knock, knock."
    { tag: 'ext', P: [8, 1.4, 1.2], P1: [8, 1.5, 2.0], L: [8, 3.0, 12], fov: 46 },                          // his house at night
    { at: 'at', tag: 'clock', fr: 'B', P: [-0.95, 1.32, -3.3], L: [-1.25, 1.1, -4.18], crash: 0.3, crashAt: '8', fov: 30 },    // the hall clock; CRASH on "8"
    { at: 'i', fr: 'H', P: [-4.0, 4.6, 3.0], L: [1.0, 0.9, -0.9], push: 0.06, fov: 48 },                    // high from the stairs
    { at: 'knock', fr: 'H', P: [-1.0, 1.6, 0.2], L: [-1.0, 1.45, -4.4], fov: 40 },                          // the door: knock, knock, knock
  ],
  14: [ // "I grabbed the bell and rang it as hard as I could. Daniel? It's Sophie."
    { fr: 'H', L: [-2.85, 1.1, -1.35], a: 22, e: 2, r: 3.3, pan: -14, fov: 46 },                            // he grabs it (whip): face and bell
    { at: 'rang', fr: 'H', L: [-2.95, 1.5, -1.5], a: 14, e: -18, r: 2.8, push: 0.1, shake: 0.02, fov: 50 }, // low: ringing with all his strength
    { at: 'daniel', tag: 'porch', fr: 'H', P: [2.2, 2.0, -3.2], P1: [2.2, 1.9, -3.6], L: [2.2, 1.5, -6.6], fov: 32 }, // through the curtains: Sophie
  ],
  15: [ // "It was her. She was standing on my doorstep, completely dry, smiling. Her feet weren't touching the ground."
    { fr: 'H', P: [2.2, 2.2, -2.6], P1: [2.2, 2.15, -3.1], L: [2.2, 1.6, -6.6], fov: 40 },                   // through the window
    { at: 'she', P: [9.7, 1.45, 4.5], P1: [9.45, 1.45, 4.9], L: [8, 1.75, 8.6], fov: 48 },                   // outside: full figure on his doorstep
    { at: 'smiling', P: [8.3, 2.15, 6.5], L: [8, 2.3, 8.6], crash: 0.35, fov: 40 },                           // CRASH: the smile
    { at: 'her', P: [9.9, 0.7, 7.85], L: [8, 0.9, 8.6], L1: [8, 1.0, 8.6], push: 0.08, fov: 52 },          // low: her feet off the boards
  ],
  16: [ // "she started knocking again. But this time, she wasn't outside. She was knocking from inside my house."
    { fr: 'H', P: [1.8, 1.5, 0.4], L: [-1.0, 1.4, -4.4], push: 0.08, fov: 44 },                                       // the door again
    { at: 'but', fr: 'H', P: [2.1, 2.75, 3.1], L: [-0.6, 1.5, -4.0], push: 0.1, fov: 44 },                  // over Dan's shoulder: the door has gone quiet
    { at: 'she', fr: 'H', P: [-4.0, 4.8, 3.4], L: [1.0, 0.9, 0.5], push: 0.08, fov: 52 },                   // high: he turns to the house
    { at: 'inside', fr: 'H', P: [-1.3, 1.15, 2.6], L: [-3.35, 0.9, 3.2], crash: 0.35, fov: 38 },           // CRASH: the cupboard under the stairs
  ],
  17: [ // the old photograph
    { fr: 'O', P: [1.7, 1.3, 2.2], L: [-1.9, 2.6, -4.2], push: 0.08, fov: 46 },                           // low: the mayor shows the photo
    { at: 'it', fr: 'O', P: [-2.2, 3.0, -1.6], P1: [-2.2, 3.0, -2.1], L: [-2.2, 3.0, -4.38], fov: 38 },      // the photograph
    { at: 'every', fr: 'O', P: [-2.8, 3.0, -2.3], P1: [-1.6, 3.0, -2.3], L: [-2.8, 3.05, -4.38], L1: [-1.6, 3.05, -4.38], roll: [0, 2], fov: 30 }, // along the turned heads
    { at: 'except', fr: 'O', P: [-2.2, 2.85, -2.5], L: [-2.2, 2.72, -4.38], crash: 0.55, push: 0.08, fov: 34 }, // CRASH: the one who looks
  ],
  18: [ // "I asked the mayor how long she'd been there. He said, since the beginning."
    { tag: 'dan', fr: 'O', P: [1.35, 2.2, 1.7], L: [0, 2.0, -3.3], push: 0.06, fov: 42 },                   // over Dan's shoulder
    { at: 'he', fr: 'O', P: [0, 2.12, -1.5], L: [0, 2.15, -3.3], push: 0.2, fov: 32 },                       // the mayor, close
  ],
  19: [ // "A photograph of my father. Behind him in the water was another version of himself. But it was smiling."
    { fr: 'O', P: [1.3, 2.7, -0.6], P1: [1.8, 2.85, -1.6], L: [2.2, 3.0, -4.38], fov: 40 },                 // the second photo
    { at: 'behind', fr: 'O', P: [2.2, 2.8, -2.5], P1: [2.2, 2.72, -2.85], L: [2.2, 2.75, -4.38], L1: [2.2, 2.62, -4.38], fov: 40 }, // toward the water half
    { at: 'but', fr: 'O', P: [2.2, 2.6, -2.9], L: [2.2, 2.55, -4.38], crash: 0.3, fov: 40 },                  // CRASH: it was smiling
  ],
  20: [ // "He hadn't fallen into the lake. He'd seen his reflection. And something had seen him back."
    { L: [13, 1.5, -13], a: 70, e: 8, r: 7, push: 0.06, fov: 44 },                                       // dad alone at the end of the dock
    { at: "he'd", L: [13, 0.9, -13.3], a: 198, e: 4, r: 6, push: 0.12, fov: 52 },                          // from the water: he and his reflection
    { at: 'and', L: [13, 0.2, -13.3], a: 160, e: 9, r: 5.2, crash: 0.3, crashAt: 'back', fov: 50 },          // low over the water: its arms come up and pull him in
  ],
  21: [ // "Tomorrow was the town's annual lake festival. That night I went to the lake. I broke the biggest rule in town."
    { tag: 'cal', fr: 'O', P: [3.0, 2.7, -1.0], P1: [3.6, 2.8, -2.6], L: [4.2, 2.8, -4.4], fov: 40 },         // the calendar: LAKE FESTIVAL
    { at: 'that', tag: 'gate', P: [12.6, 1.4, 1.0], L: [8.2, 1.0, 7.0], push: 0.08, fov: 46 },               // he sneaks out of the gate
    { at: 'i', tag: 'sign', P: [-0.2, 0.85, -1.2], L: [-2.5, 1.5, -4.3], push: 0.2, fov: 42 },                // low: past the warning sign
  ],
  22: [ // "I stood on the bridge and looked down. Then I saw him. My father. Standing directly beneath me. he was holding a piece of paper. Don't let them ring the bell."
    { P: [-2.8, 1.0, -23.6], P1: [-3.3, 1.0, -23.1], L: [-6, 1.9, -18.4], fov: 44 },                        // from the water: Dan alone at the bridge rail, looking down
    { at: 'then', P: [-7.4, 5.4, -16.4], P1: [-7.2, 5.0, -16.8], L: [-6.0, 0, -22], fov: 44 },           // over the rail: down into the water
    { at: 'standing', P: [-6.4, 3.4, -18.2], P1: [-6.2, 3.1, -18.7], L: [-6, -1.2, -23.2], L1: [-6, -1.7, -23.5], fov: 55 }, // dad beneath him
    { at: "don't", P: [-6.3, 3.2, -18.5], L: [-6, -1.5, -23.4], crash: 0.3, fov: 52 },                       // CRASH: the note
  ],
  23: [ // "Suddenly, every church bell in town started ringing. It wasn't 8 PM It was midnight."
    { tag: 'dan', L: [-6, 2.7, -18.4], a: 0, e: -16, r: 2.4, crash: 0.25, fov: 42 },                          // CRASH: his head snaps up
    { at: 'church', tag: 'bell', P: [-16.1, 9.1, 9.8], L: [-17, 10.5, 15.0], roll: [0, -2], shake: 0.03, fov: 50 }, // the bell
    { at: 'ringing', tag: 'out', P: [-11, 2.6, 1.5], P1: [-11.6, 2.8, 2.6], L: [-17, 9.4, 14], L1: [-17, 9.6, 14.2], roll: [0, 2], fov: 50 }, // every window lights up
    { at: 'it', tag: 'bell', P: [-16.2, 6.3, 6.2], L: [-17, 8.5, 13.2], crash: 0.35, crashAt: 'midnight', fov: 40 }, // the clock says midnight, the bell swinging above it; CRASH on "midnight"
  ],
  // ---- placeholder voice from here: cuts at fractions of the line ----
  24: [ // everyone walks to the lake / the mayor raises his arms / the festival has begun
    { P: [0.5, 3.4, 6.0], P1: [0.3, 3.1, 4.0], L: [0, 1.4, -6], fov: 54 },                                  // behind the heads, walking with them
    { at: 0.47, L: [0, 2.4, -6], a: 0, e: 25, r: 3.4, push: 0.15, fov: 46 },                               // low: the mayor
    { at: 0.82, L: [0.6, 1.5, -3.4], a: 170, e: 13, r: 9.5, push: 0.12, roll: [0, -1.5], fov: 48 },       // from over the water: the wall of cheering faces
  ],
  25: [ // the reflections stop copying / they climb out / pale hands over the edge
    { P: [-1.0, 3.2, 1.5], P1: [-0.9, 3.0, 0.6], L: [0, 0.6, -10], fov: 52 },                                        // over the crowd to the water
    { at: 0.37, P: [2.8, 0.7, -10.6], L: [-0.1, 0.7, -8.5], push: 0.06, fov: 50 },                           // water level: one climbs out
    { at: 0.6, P: [0, 3.6, 0.2], P1: [0, 3.5, -0.5], L: [0, 0.8, -9], fov: 56 },                             // behind the crowd: all of them
  ],
  26: [ // his eyes / completely black / we've been waiting a very long time for you
    { L: [0, 2.2, -6], a: 0, e: -6, r: 2.7, push: 0.08, fov: 36 },
    { at: 0.38, L: [0, 2.2, -6], a: -8, e: -2, r: 2.0, crash: 0.4, crashAt: 0.52, fov: 36 },                  // CRASH: black eyes
    { at: 0.64, L: [0, 2.0, -6], a: 25, e: -20, r: 3.5, push: 0.1, fov: 44 },                                // low: "we've been waiting"
  ],
  27: [ // my reflection in the water / smiled, waving / opened its mouth / dad's voice: don't let them take your place
    { P: [-6.8, 1.3, -28], P1: [-6.6, 1.2, -26.6], L: [-6, 0.3, -18.4], fov: 50 },
    { at: 0.2, P: [-4.4, 0.9, -26.4], P1: [-4.5, 0.88, -25.8], L: [-6, 0.1, -18.4], roll: [0, 1.5], fov: 50 }, // low over the water from the right: Dan frozen above, his reflection waving below                // closer: Dan frozen above, his reflection smiling and waving below
    { at: 0.47, P: [-6.25, 0.95, -22.7], L: [-6.0, -1.8, -18.4], push: 0.12, fov: 46 },                         // the reflection talks
    { at: 0.79, P: [-6.3, 1.0, -23.0], L: [-6, -2.5, -18.4], crash: 0.35, fov: 40 },                         // CRASH: its face
  ],
  28: [ // ran home / mirror covered in water / knocking from the other side / my own voice
    { tag: 'run', L: [0, 0, 0], trk: ['dan', [0, 1.3, 0]], P: [8.6, 0.6, 7.4], P1: [8.5, 0.62, 7.0], fov: 46 },
    { at: 0.2, fr: 'B', P: [0.8, 2.4, 2.6], L: [5.4, 2.4, 1.2], push: 0.2, fov: 44 },                       // push onto the wet mirror
    { at: 0.49, fr: 'B', P: [5.0, 2.2, 1.7], P1: [5.0, 2.2, 1.5], L: [3.0, 1.75, 1.0], fov: 46 },           // from the mirror: his face as it knocks
    { at: 0.71, fr: 'B', P: [1.6, 2.2, 1.45], L: [5.4, 2.1, 1.1], push: 0.18, fov: 40 },                     // over his shoulder: "let me out"
  ],
  29: [ // mom forgets my birthday / my friend doesn't know his dog / tomorrow everyone looks at the water
    { L: [5.0, 1.3, 5.5], P: [2.6, 1.5, 0.4], push: 0.08, fov: 48 },
    { at: 0.28, P: [-2.6, 2.2, 0.8], P1: [-2.1, 2.2, 1.0], L: [1.6, 1.4, 6.2], L1: [1.9, 1.4, 6.2], roll: [0, 1], fov: 46 }, // the friend and the dog he no longer knows
    { at: 0.58, tag: 'town', P: [0, 11, 8], P1: [0, 10, 5.5], L: [0, 0, -18], fov: 50 },                  // aerial: the whole town at the shore
  ],
  30: [ // nobody believes me / I disappeared three years ago
    { P: [5, 1.7, -2.4], P1: [5, 1.75, -3.0], L: [5, 1.5, 4], fov: 44 },
    { at: 0.6, L: [5, 1.0, 4], a: 200, e: 34, r: 5, push: -0.1, fov: 44 },                                 // high, pulling away as he fades
  ],
  31: [ // the person living in my house isn't me
    { P: [8, 0.8, 3.0], P1: [8, 0.95, 4.2], L: [8, 2.4, 9], fov: 40 },
    { at: 0.44, P: [8, 2.0, 5.6], L: [8, 2.15, 8.95], crash: 0.5, crashAt: 0.55, fov: 40 },                  // CRASH: black eyes
  ],
  32: [ // so if you ever visit our town / never look at the lake after dark
    { P: [0.5, 3.0, -31], P1: [0.4, 2.8, -29.2], L: [0, 2.2, 0], fov: 46 },                                  // our town across the dark lake; in the water, reflections with no one above them
    { at: 0.42, P: [0.2, 7.2, -9.0], P1: [0.2, 5.6, -10.4], L: [0.3, 0, -13.2], L1: [0.3, 0, -13.6], roll: [0, 2], fov: 50 },
    { at: 0.66, P: [0, 3.0, -7], P1: [0, 2.0, -9.2], L: [0, -2, -14], fov: 50, fov1: 42 },                  // down to the surface
  ],
};

// helper state used by shots
let clockMid, clipboardOnDock, bellInHand, houseDoorMesh, houseDoorHole, bellClapper, handClapper;
function curtains(open) { curtainL.position.x = 0.8 - open * 1.2; curtainR.position.x = 2.2 + open * 1.2; }
function hallCurtains(open) { hallCurtL.position.x = 1.5 - open * 1.2; hallCurtR.position.x = 2.9 + open * 1.2; }
let houseWins = [];
function setWindowsStaggered(k) { houseWins.forEach((m, i) => { const on = clamp(k * houseWins.length - i * 0.6, 0, 1); m.emissiveIntensity = on * 1.6; }); }
function houseDoorOpen(open) { if (houseDoorMesh) houseDoorMesh.visible = !open; if (houseDoorHole) houseDoorHole.visible = open; }
let knockTimes = []; // absolute times of "Knock" words, filled from captions
let curT = 0;
// a startled jolt on every knock: anticipation, spring up, settle back
function knockFlinch() { let f = 0; for (const k of knockTimes) { const dt = curT - k; if (dt > -0.15 && dt < 1.5) f = Math.max(f, pop(dt, 6, 0.4) * (1 - spr(dt - 0.3, 2.5, 0.7))); } return f; }
function knockFlinchAt(dt) { return dt > -0.15 && dt < 1.5 ? pop(dt, 6, 0.4) * (1 - spr(dt - 0.3, 2.5, 0.7)) : 0; }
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
// 2D grade per look: warm, contrasty and saturated like the reference (golden-hour Roblox 'Future' lighting)
const GRADE = {
  day: 'saturate(1.32) contrast(1.14) brightness(1.02) sepia(0.08)',
  dusk: 'saturate(1.25) contrast(1.14) sepia(0.06)',
  fog: 'saturate(1.05) contrast(1.08)',
  night: 'saturate(1.04) contrast(1.16) brightness(1.04)',
  indoor: 'saturate(1.15) contrast(1.14) brightness(1.06)',
  office: 'saturate(1.28) contrast(1.14) sepia(0.1)',
};
// cheap bloom: a quarter-size copy keeps only the bright parts (brightness + contrast act as a soft threshold),
// is blurred at two radii and screened back on top: halos round the sun, lamps, windows and glints
const BLOOM = { day: [0.62, 3.2, 0.55], dusk: [0.62, 3.0, 0.6], fog: [0.6, 3.0, 0.35], night: [0.72, 3.6, 0.75], indoor: [0.7, 3.4, 0.7], office: [0.62, 3.2, 0.5] };
const bc1 = document.createElement('canvas'), bc2 = document.createElement('canvas');
bc1.width = Math.ceil(W / 4); bc1.height = Math.ceil(H / 4); bc2.width = Math.ceil(W / 12); bc2.height = Math.ceil(H / 12);
const bx1 = bc1.getContext('2d'), bx2 = bc2.getContext('2d');
function bloom() {
  const [b, c, k] = BLOOM[curLookName] || BLOOM.day;
  bx1.filter = `brightness(${b}) contrast(${c}) saturate(1.3)`; bx1.drawImage(out, 0, 0, bc1.width, bc1.height); bx1.filter = 'none';
  bx2.filter = `blur(${(bc2.width / 90).toFixed(2)}px)`; bx2.drawImage(bc1, 0, 0, bc2.width, bc2.height); bx2.filter = 'none';
  bx1.filter = `blur(${(bc1.width / 160).toFixed(2)}px)`; bx1.globalCompositeOperation = 'copy'; bx1.drawImage(bc1, 0, 0); bx1.filter = 'none'; bx1.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = k * 0.55; ctx.drawImage(bc1, 0, 0, W, H);
  ctx.globalAlpha = k * 0.7; ctx.drawImage(bc2, 0, 0, W, H);
  ctx.restore();
}
function grade(t, shot, u) {
  // warm light from above, cool shade at the bottom (a soft split tone), then the vignette
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  const tone = ctx.createLinearGradient(0, 0, 0, H), nt = curLook.night && !curLook.indoor;
  tone.addColorStop(0, nt ? 'rgba(90,130,200,0.3)' : 'rgba(255,190,110,0.2)'); tone.addColorStop(1, nt ? 'rgba(20,30,70,0.35)' : 'rgba(60,70,120,0.25)');
  ctx.fillStyle = tone; ctx.fillRect(0, 0, W, H); ctx.restore();
  const vg = ctx.createRadialGradient(W / 2, H * 0.47, H * 0.26, W / 2, H * 0.47, H * 0.66);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.6, 'rgba(10,5,0,0.22)'); vg.addColorStop(1, 'rgba(10,5,0,0.62)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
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
  const d = s1 - s0, lt = t - s0, u = clamp(lt / d); CUR.i = i; CUR.lt = lt; CUR.d = d; pickSub();
  allChars.forEach(resetChar); dog.visible = false; shoes.visible = false; porchLight.intensity = 0; banners.visible = false; note.userData.active = false;
  clipboardOnDock.visible = false; bellInHand.visible = false; handbell.visible = true; mirrorWet.visible = false; houseDoorOpen(false);
  bellTower.rotation.z = 0; frontDoor.position.z = -4.4; mirror.position.x = BED.x + 5.36;
  memorial.visible = i >= 11; danGate.userData.hinge.rotation.y = 0; handClapper.rotation.z = 0; gripBell(0); clockMid.visible = false;
  rowboat.position.y = 0.04 * Math.sin(t * 1.3); rowboat.rotation.z = 0.025 * Math.sin(t * 0.9 + 1); // moored: bobs on the swell
  SHOTS[i](u, lt, d, i);
  bellClapper.rotation.z = -0.55 * bellTower.rotation.z; // the clapper hangs nearer plumb: it lags the bell and strikes the lip
  if (bellInHand.visible) handClapper.rotation.z = 0.45 * Math.sin(t * 22 - 0.9);
  lookPass();
  warm.castShadow = warm.intensity > 0 && !!curLook.indoor; // the room light throws real shadows indoors
  renderer.render(scene, camera);
  ctx.filter = GRADE[curLookName] || GRADE.day; ctx.drawImage(glCanvas, 0, 0); ctx.filter = 'none';
  bloom(); grade(t, i, u); drawCaption(t);
}

// ---------- boot ----------
async function boot() {
  const loader = new GLTFLoader();
  const names = ['house_a', 'house_b', 'house_c', 'house_d', 'bridge', 'dock', 'townhall', 'handbell', 'frame', 'rock', 'bed', 'nightstand', 'desk', 'chair', 'door', 'curtain', 'dog', 'shoe', 'clipboard',
    'st_hydrant', 'st_trashcan', 'st_sign', 'st_stopsign', 'st_postbox', 'st_planter', 'st_picket_fence', 'st_gate', 'st_lamp_classic', 'st_bench_park', 'st_hedge', 'st_flowerbed', 'st_bicycle', 'st_crates',
    'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall', 'nt_bush_round', 'nt_bush_flower', 'nt_reeds', 'nt_lilypads', 'nt_rocks_shore', 'nt_grass_tuft', 'nt_log', 'nt_mushrooms',
    'in_rug', 'in_lamp_table', 'in_lamp_floor', 'in_bookshelf_full', 'in_toy_box', 'in_poster', 'in_wardrobe', 'in_coat_rack', 'in_shoe_rack', 'in_plant_pot', 'in_file_cabinet', 'in_corkboard', 'in_ceiling_lamp',
    'fs_stall', 'fs_lantern_string', 'fs_banner_pole', 'fs_torch', 'fs_rowboat', 'fs_lifebuoy_post', 'fs_warning_sign', 'fs_picnic_table', 'fs_bell_post'];
  await Promise.all(names.map(async n => G[n] = await loader.loadAsync(`../assets/${n}.glb`)));
  const mc = await (await fetch('../assets/rbx/meta_crowd.json')).json(), mv = await (await fetch('../assets/rbx/meta_cast_v2.json')).json();
  for (const [k, v] of Object.entries(mc)) AVMETA['av_' + k] = v;
  for (const [k, v] of Object.entries(mv)) AVMETA['av2_' + k] = v;
  try { loadClips(await (await fetch('../anims/r6.json')).json()); } catch (e) { console.warn('anims/r6.json missing: procedural walk only'); }
  const crowdFiles = [...new Set(Array.from({ length: Math.max(NC, NP, NR) }, (_, i) => crowdAv(i)).concat(['av_crowd_15']))];
  const rb = ['daniel', 'dad', 'mayor', 'sophie', 'mom', 'friend'].map(a => 'av2_' + a).concat(crowdFiles, ['m_house_small', 'm_mailbox', 'm_pine', 'm_clock']);
  await Promise.all(rb.map(async n => RBX[n] = await loader.loadAsync(`../assets/rbx/${n}.glb`)));
  await document.fonts.load('900 40px Cap'); await document.fonts.load('700 40px Fred'); await loadFaces();
  TIMING = await (await fetch('../build/timing.json')).json(); TOTAL = TIMING.total + 1.6;
  buildOutdoor(); buildInteriors(); buildCast(); buildLampFx();
  // misc props
  clipboardOnDock = place('clipboard', v3(13.3, 0.45, -9.6), 0.4, 1.1);
  // the hand bell in Daniel's fist (arm-local studs): the hand grips the handle, the bell hangs past the fist
  bellInHand = place('handbell', v3(0, 0, 0), 0, 1.1, null, { parent: CH.dan.P.ArmR, shadow: true }); bellInHand.position.set(0, -2.35, 0);
  // the town-hall bell swings on the 'BellPivot' empty (rotation.z); its clapper on 'ClapperPivot'
  bellTower = townhall.getObjectByName('BellPivot') || new THREE.Object3D(); bellClapper = townhall.getObjectByName('ClapperPivot') || new THREE.Object3D();
  handClapper = bellInHand.getObjectByName('ClapperPivot') || new THREE.Object3D();
  // the tower clock at midnight (line 23): a painted dial over the model's 8:00 hands (clock centre: townhall.py CZ/CR/TW x 1.6)
  clockMid = new THREE.Mesh(new THREE.CircleGeometry(0.66, 40), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(128, 128, 128, 0, 2 * PI); g.fill(); g.fillStyle = '#2a2622';
    for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate(i * PI / 6); const L = i % 3 ? 14 : 26, Wd = i % 3 ? 6 : 11; g.fillRect(-Wd / 2, -116, Wd, L); g.restore(); }
    g.save(); g.translate(128, 128); g.fillRect(-7, -66, 14, 72); g.rotate(0.05); g.fillRect(-4, -100, 8, 106); g.restore(); // hour + minute hand, both on 12
    g.fillStyle = '#b8902a'; g.beginPath(); g.arc(128, 128, 9, 0, 2 * PI); g.fill();
  }) }));
  clockMid.position.set(-17, 7.81, 12.94); clockMid.rotation.y = PI; world.add(clockMid); clockMid.visible = false;
  // house window materials for the staggered lights (outdoor town only)
  // (sorted along the street so the lights go out / come on as a wave across the town)
  houseWins = windowMats.filter(m => m.name === 'Window').sort((a, b) => (a.userData.hx ?? 0) - (b.userData.hx ?? 0));
  // Daniel's front door: the 'Door' node of house_a at (8, 0, 13); its leaf spans x 7.35..8.65, y 0.45..2.85, z 9.15..9.4
  if (danHouse) danHouse.traverse(n => { if (n.name === 'Door' && !houseDoorMesh) houseDoorMesh = n; });
  houseDoorHole = addBox(world, [1.3, 2.4, 0.06], [8, 1.65, 9.32], new THREE.MeshBasicMaterial({ color: 0x1a0f06 }));
  bakePhotos();
  buildCaptions(); buildSubs();
  window.EVENTS = buildEvents(); FLASHES = window.EVENTS.filter(e => e.id === 'sting').map(e => e.t);
  if (Q.get('lab')) window.LAB = { S, CH, cam, look, v3, camera, renderer, scene, allChars, resetChar, walk, pose, CUR, ctx, glCanvas, CLIPS, setCurT: x => { curT = x; },
    // render one hand-set test frame: setup() places characters and the camera (camera.position / lookAt), no shot logic
    frame(setup) { allChars.forEach(resetChar); dog.visible = false; shoes.visible = false; banners.visible = false; setup(); lookPass(); renderer.render(scene, camera); ctx.drawImage(glCanvas, 0, 0); } };
  window.TOTAL = TOTAL; window.renderFrame = renderFrame; window.SUBS = SUBS; window.shotStart = shotStart; window.READY = true;
  if (Q.get('t')) renderFrame(+Q.get('t'));
}

// sound-effect cues (absolute seconds), read by the audio mixer (src/audio.py).
// Most cues are not typed in as times: the cut is dry-run here (every shot staged at 60 Hz without rendering) and the
// sounds are read off what actually happens on screen: each heel strike of a walking character (surface from where the
// foot lands, level from the camera distance), every swing of the town-hall bell to its lip, each hit of the hand bell's
// clapper while it is being shaken, the gate opening, the lock rattling, bodies breaking the water, and the ambience
// under every sub-shot (look / indoors / near the lake / crowd / festival torches). Story beats on top are placed by hand
// on words (lines 0-23, the user's voice) or on fractions of the line (24-32, placeholder voice).
function buildEvents() {
  const ev = [], L = i => TIMING.timing[i], at = (i, f) => L(i).start + (L(i).end - L(i).start) * f;
  const W = (i, w, after = 0, fb = 0.5) => { const x = lineWordTime(i, w, after); return x === null ? at(i, fb) : x; }; // absolute word time
  const sub = (i, k) => { const o = SUBS[i] && SUBS[i][k]; return o ? shotStart(i) + o.t0 : at(i, 0); };
  const subTag = (i, tag) => { for (const o of SUBS[i] || []) if (o.s.tag === tag) return shotStart(i) + o.t0; return null; };
  const crashT = (i, k) => shotStart(i) + SUBS[i][k].tc;
  const push = (t, id, o = {}) => { if (t !== null && t >= 0 && t < TOTAL) ev.push({ t: +t.toFixed(3), id, ...o }); };

  // ---------- 1. dry run ----------
  const DT = 1 / 60, _walk = walk; let walkers = [];
  walk = (id, a, b, u, t, o = {}) => { const ch = _walk(id, a, b, u, t, o); walkers.push({ id, o }); return ch; };
  const feet = {}, lastStep = {}, bellS = { p: 0, dp: 0 }, hb = { p: null, cp: 0, dcp: 0 }, once = new Set(), segs = [], ys = {};
  const foot = v3(0, 0, 0), wp = v3(0, 0, 0), frustum = new THREE.Frustum(), pm = new THREE.Matrix4();
  const TOWER = v3(-17, 9.5, 15);
  const surf = (ch, p) => {
    if (curLook.indoor || p.x > 250) return 'wood';
    if (p.y > 0.3) return 'wood';                                         // dock, bridge, porch boards
    if (p.z > 0.5 && p.z < 7.5 && Math.abs(p.x) < 80) return 'stone';     // road + sidewalks
    if (p.x < -10 && p.z > 0 && p.z < 13) return 'stone';                // town-hall square cobbles
    return 'grass';
  };
  for (let n = 0, t = 0; t < TOTAL; n++, t = n * DT) {
    // stage the frame exactly as renderFrame does, but do not draw it
    curT = t;
    const i = shotAt(t), s0 = shotStart(i), s1 = i + 1 < TIMING.timing.length ? shotStart(i + 1) : TOTAL;
    const d = s1 - s0, lt = t - s0, u = clamp(lt / d); CUR.i = i; CUR.lt = lt; CUR.d = d; pickSub();
    allChars.forEach(resetChar); dog.visible = false; shoes.visible = false; porchLight.intensity = 0; banners.visible = false; note.userData.active = false;
    clipboardOnDock.visible = false; bellInHand.visible = false; handbell.visible = true; mirrorWet.visible = false; houseDoorOpen(false);
    bellTower.rotation.z = 0; frontDoor.position.z = -4.4; mirror.position.x = BED.x + 5.36;
    danGate.userData.hinge.rotation.y = 0; handClapper.rotation.z = 0; gripBell(0);
    walkers = [];
    SHOTS[i](u, lt, d, i);
    if (bellInHand.visible) handClapper.rotation.z = 0.45 * Math.sin(t * 22 - 0.9);
    camera.updateMatrixWorld(true); pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
    const key = i + ':' + CUR.k, indoor = !!curLook.indoor;

    // footsteps: heel strike = the moment a foot is furthest forward (local -Z) in the stride
    const near = walkers.map(w => ({ ...w, ch: CH[w.id] })).map(w => ({ ...w, dist: w.ch.g.position.distanceTo(camera.position) })).sort((a, b) => a.dist - b.dist);
    near.forEach((w, rank) => {
      const ch = w.ch, crowd = /^[cpr]\d/.test(w.id); ch.g.updateMatrixWorld(true);
      for (const leg of ['LegL', 'LegR']) {
        foot.set(0, -2, 0); ch.P[leg].localToWorld(foot); ch.g.worldToLocal(foot);
        const f = -foot.z, k = key + ':' + w.id + ':' + leg, F = feet[k];
        if (F && F.n === n - 1) {
          const df = f - F.f, mx = Math.max(F.mx, Math.abs(f)), last = lastStep[key + w.id] ?? -9;
          // a real plant: the swing turns back, well forward of the hip, and not within 0.2 s of this character's last step
          if (F.df > 0 && df <= 0 && f > 0.4 * mx && f > 0.03 && t - last > 0.2 && rank < (crowd ? 3 : 6)) {
            const inView = frustum.containsPoint(ch.g.position), run = (w.o.speed || 9) >= 13;
            const g = clamp(3.2 / Math.max(0.5, w.dist), 0.06, 1) * (inView ? 1 : 0.5) * (crowd ? 0.6 : 1) * (w.o.sneak ? 0.7 : 1) * (run ? 1.25 : 1);
            if (g > 0.07) { push(t, 'step', { s: surf(ch, ch.g.position), g: +g.toFixed(2), run, leg: leg === 'LegL' ? 0 : 1 }); lastStep[key + w.id] = t; }
          }
          feet[k] = { f, df, n, mx };
        } else feet[k] = { f, df: 0, n, mx: 0.1 };
      }
    });

    // the town-hall bell: the clapper strikes the lip at each end of the swing
    const bz = bellTower.rotation.z, dbz = bz - bellS.p;
    if (bellS.n === n - 1 && bellS.dp * dbz < 0 && Math.abs(bz) > 0.12 && frustum.containsPoint(TOWER)) { // the user's rule: never hear the bell without seeing it
      const dist = camera.position.distanceTo(TOWER), g = clamp(14 / Math.max(4, dist), 0.25, 1) * (indoor ? 0.45 : 1);
      push(t, 'bell', { g: +g.toFixed(2), muffled: indoor || dist > 30, side: bz > 0 ? 1 : 0 });
    }
    bellS.p = bz; bellS.dp = dbz; bellS.n = n;

    // the hand bell: a clapper hit at each end of its swing, only while the bell itself is being shaken
    if (bellInHand.visible) {
      bellInHand.getWorldPosition(wp); const cz = handClapper.rotation.z, dcz = cz - hb.cp;
      const sp = hb.p && hb.n === n - 1 ? wp.distanceTo(hb.p) / DT : 0; hb.sp = hb.n === n - 1 ? lerp(hb.sp || 0, sp, 0.3) : 0;
      if (hb.n === n - 1 && hb.dcp * dcz < 0 && hb.sp > 0.35 && frustum.containsPoint(wp)) push(t, 'handbell_hit', { g: +clamp(hb.sp / 1.6, 0.3, 1).toFixed(2) });
      hb.p = (hb.p || v3(0, 0, 0)).copy(wp); hb.cp = cz; hb.dcp = dcz; hb.n = n;
    }

    // props that move on screen
    if (danGate.userData.hinge && danGate.userData.hinge.rotation.y < -0.02 && !once.has('gate' + key)) { once.add('gate' + key); push(t, 'gate'); }
    if (frontDoor.position.z !== -4.4 && i === 2 && !once.has('lock' + key)) { once.add('lock' + key); push(t, 'lock'); }
    for (const id of ['dad', ...Array.from({ length: NP }, (_, j) => 'p' + j)]) { // bodies breaking the surface
      const ch = CH[id]; if (!ch || !ch.g.userData.active) continue;
      const y = ch.g.position.y, k = key + id, Y = ys[k];
      if (Y && Y.n === n - 1) {
        if (id === 'dad' && Y.y > -0.4 && y <= -0.4) push(t - 0.05, 'splash', { g: 1 });                  // dad goes in
        if (id !== 'dad' && Y.y < -1.2 && y >= -1.2) push(t, 'splash_s', { g: +(0.35 + 0.3 * hash(+id.slice(1), 3)).toFixed(2) }); // one hauls itself out
      }
      ys[k] = { y, n };
    }

    // what the ambience is under this frame
    let crowd = 0; for (const ch of allChars) if (/^[cp]\d/.test(ch.id) && ch.g.userData.active) crowd++;
    const lake = !indoor && Math.hypot(camera.position.x - LAKE.x, camera.position.z - LAKE.z) < LR + 7;
    const amb = indoor ? (curLookName === 'office' ? 'room_day' : 'room_night') : curLookName;
    const st = { amb, lake, crowd: crowd >= 5 && i !== 29 && i !== 32 ? (i >= 24 ? 'fest' : 'town') : '', fire: !indoor && banners.visible };
    const cur = segs[segs.length - 1];
    if (cur && cur.amb === st.amb && cur.lake === st.lake && cur.crowd === st.crowd && cur.fire === st.fire) cur.e = t + DT;
    else segs.push({ ...st, s: t, e: t + DT });
  }
  walk = _walk;
  // ambience beds: one per run of sub-shots that share it (short runs merge into the one before: no 1-frame blips)
  const bed = (field, val, id, extra = {}) => {
    let run = null;
    for (const s of segs) {
      const v = s[field]; const ok = val === undefined ? !!v : v === val;
      if (ok && run && Math.abs(run.e - s.s) < 0.02) run.e = s.e;
      else if (ok) { if (run) push(run.s, id, { dur: +(run.e - run.s).toFixed(3), ...extra, ...(field === 'crowd' ? { kind: run.v } : {}) }); run = { s: s.s, e: s.e, v }; }
    }
    if (run) push(run.s, id, { dur: +(run.e - run.s).toFixed(3), ...extra, ...(field === 'crowd' ? { kind: run.v } : {}) });
  };
  for (const a of ['day', 'night', 'dusk', 'fog', 'room_night', 'room_day']) bed('amb', a, 'amb', { kind: a });
  bed('lake', true, 'lap'); bed('fire', true, 'fire');
  bed('crowd', 'town', 'murmur', {}); bed('crowd', 'fest', 'murmur', {});

  // ---------- 2. story beats, placed by hand ----------
  // 0 the hook: a low hit under the first frame
  push(0.02, 'boom', { g: 0.5 });
  // 1 "when you turn around": he whips round (cloth + hit); "there's nobody there"
  push(sub(1, 2) - 0.08, 'swish'); push(sub(1, 2), 'hit', { g: 0.6 });
  push(W(1, 'someone'), 'whisper', { g: 0.6 });
  // 2 8 PM: the tower clock; curtains drawn up and down the street (the bell itself comes from the dry run)
  push(crashT(2, 0) - 0.12, 'zoom');
  const tc = W(2, 'curtains'); [[0, 0.55], [0.35, 0.32], [0.8, 0.22]].forEach(([dt, g]) => push(tc + dt, 'curtain', { g }));
  // 3 day: a whoosh into the daylight (the biggest change of place in the film)
  push(shotStart(3) - 0.25, 'whoosh', { g: 0.5 });
  // 4 "doesn't wave back"
  push(crashT(4, 3) - 0.12, 'zoom'); push(crashT(4, 3), 'sting');
  // 5 dad on the dock: the boards creak under him
  push(at(5, 0.05), 'creak', { g: 0.5 });
  // 6 three years gone: low hit on the cut, the empty dock creaks in the fog
  push(at(6, 0), 'boom', { g: 0.8 }); push(at(6, 0.45), 'creak', { g: 0.4 });
  // 7 his voice from the garden
  push(sub(7, 1), 'hit', { g: 0.45 }); push(W(7, 'daniel'), 'whisper');
  // 8 he almost opens the curtains (a hand on the cloth, then nothing)
  push(W(8, 'opened'), 'curtain', { g: 0.25 });
  // 9 the next morning
  push(shotStart(9) - 0.2, 'whoosh', { g: 0.45 }); push(sub(9, 1), 'door_open', { g: 0.6 }); push(crashT(9, 4), 'hit', { g: 0.4 });
  // 10 Sophie: the MISSING poster, "didn't have a brother"
  push(crashT(10, 1), 'hit', { g: 0.5 }); push(W(10, 'brother', W(10, "didn't")), 'sting');
  // 11 only her shoes
  push(at(11, 0) - 0.05, 'boom', { g: 0.6 });
  // 12 the hand bells handed out; a tick-tock in the hall
  push(sub(12, 1) + 0.15, 'handbell_hit', { g: 0.3 });
  // 13 the hall clock strikes 8, then the three knocks
  const tCl = subTag(13, 'clock'); if (tCl !== null) push(tCl, 'tick', { dur: +(sub(13, 2) - tCl).toFixed(3) });
  push(crashT(13, 1), 'chime');
  // (the shot code makes the door / mirror jump on every 'knock' word: line 13 door, 28 mirror; 12 and 16 are placed below)
  knockTimes.forEach(k => { const ln = shotAt(k); if (ln === 28) push(k, 'knock_glass'); else if (ln !== 12 && ln !== 16) push(k, 'knock'); });
  const tK12 = W(12, 'knocks'); [0.05, 0.3, 0.55].forEach(dt => push(tK12 + dt, 'knock', { g: 0.45 })); // "if you heard three knocks" (the door, frontal)
  // 14 he grabs the bell (the ringing comes from the dry run)
  push(at(14, 0.01), 'swish', { g: 0.6 });
  // 15 "smiling" / her feet off the ground
  push(crashT(15, 2) - 0.12, 'zoom'); push(crashT(15, 2), 'sting'); push(sub(15, 3), 'whisper', { g: 0.5 });
  // 16 knocking again on the door; then from the cupboard under the stairs
  const tK = W(16, 'knocking'); [0, 0.3, 0.6].forEach(dt => push(tK + dt, 'knock', { g: 0.7 }));
  push(crashT(16, 3) - 0.12, 'zoom'); push(crashT(16, 3), 'boom'); [0.08, 0.36, 0.64].forEach(dt => push(crashT(16, 3) + dt, 'knock_in'));
  // 17 the photograph: everyone looks away, except one
  push(crashT(17, 3) - 0.12, 'zoom'); push(crashT(17, 3), 'sting');
  // 19 "but it was smiling"
  push(crashT(19, 2), 'sting');
  // 20 dad falls in (the splash comes from the dry run)
  push(crashT(20, 2), 'hit', { g: 0.6 });
  // 21 that night: a whoosh out of the office
  push(sub(21, 1) - 0.2, 'whoosh', { g: 0.45 });
  // 22 the bridge creaks; "don't let them ring the bell"
  push(at(22, 0.02), 'creak', { g: 0.45 }); push(crashT(22, 3), 'sting');
  // 23 every bell in town; his head snaps up; midnight
  push(at(23, 0), 'swish', { g: 0.6 }); { const tb = subTag(23, 'bell') ?? at(23, 0); push(tb, 'bells', { dur: +(L(24).start - tb + 0.25).toFixed(3) }); }
  push(crashT(23, 3) - 0.12, 'zoom'); push(crashT(23, 3), 'boom');
  // ---- placeholder voice from here: fractions of the line ----
  // 24 the town walks down to the lake (crowd feet), the mayor raises his arms, the cheer
  push(at(24, 0), 'whoosh', { g: 0.4 }); push(at(24, 0), 'shuffle', { dur: +(at(24, 0.62) - at(24, 0)).toFixed(3) });
  push(at(24, 0.8), 'cheer');
  // 25 the water heaves; hands over the edge (splashes from the dry run); the crowd gasps
  push(at(25, 0.05), 'rumble'); push(at(25, 0.45), 'gasp');
  // 26 black eyes
  push(crashT(26, 1) - 0.12, 'zoom'); push(crashT(26, 1), 'sting');
  // 27 his reflection talks with dad's voice
  push(at(27, 0.47), 'whisper'); push(crashT(27, 3) - 0.12, 'zoom'); push(crashT(27, 3), 'sting');
  // 28 he slams the door and locks it; the mirror drips
  push(at(28, 0.16), 'door_close'); push(at(28, 0.18), 'lock'); push(at(28, 0.21), 'drip');
  // 30 he fades
  push(at(30, 0.6), 'swell');
  // 31 the door stands open; black eyes
  push(at(31, 0.01), 'door_open', { g: 0.5 }); push(crashT(31, 1) - 0.12, 'zoom'); push(crashT(31, 1), 'sting'); push(crashT(31, 1), 'boom', { g: 0.7 });
  // 32 every reflection looks up
  push(at(32, 0.85), 'sting');
  // a low drone under the scares (from the first sign of trouble to the end of the beat)
  [[W(1, 'someone'), L(1).end + 0.3], [W(4, 'something'), L(4).end + 0.4], [W(7, 'heard'), L(8).end + 0.4], [W(10, "didn't"), L(11).end + 0.5],
   [W(13, 'knocks'), L(16).end + 0.3], [W(17, 'except'), L(17).end], [W(19, 'behind'), L(20).end + 0.4], [W(22, 'then'), L(23).end],
   [at(25, 0), L(28).end + 0.3], [at(30, 0.4), TOTAL]].forEach(([a, b]) => push(a, 'drone', { dur: +(b - a).toFixed(3) }));
  return ev.sort((a, b) => a.t - b.t);
}
boot();
