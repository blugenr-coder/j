// "In this town, never be the closest" — three.js animation engine.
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
const SUN_DAY = v3(40, 22, 30), SUN_DUSK = v3(-50, 13, -40), MOON_AT = v3(-120, 150, -380), SUN_MORN = v3(-46, 17, -40); // morning: low gold sun behind the square (south-west of frame)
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
  // dawn mist (the twins): a warm, milky sky, the sun a soft blur low behind the square
  fog: paintSky({ seed: 41, sunAt: SUN_MORN, below: '#dac6ac', haze: 'rgba(238,214,182,1)',
    grad: [[0, '#8c93a4'], [0.55, '#c8bcb0'], [0.85, '#e6cfb2'], [1, '#f0d6b4']],
    glow: [[520, 'rgba(255,196,130,0.35)'], [140, 'rgba(255,226,180,0.55)'], [40, 'rgba(255,246,226,0.9)']],
    clouds: { n: 30, shade: 'rgba(170,160,156,0.55)', body: 'rgba(236,222,206,0.6)', rim: 'rgba(255,226,186,0.5)' } }),
  // golden morning (the mayor's book): warm peach horizon, the low sun and its glow where the key light comes from
  dawn: paintSky({ seed: 53, sunAt: SUN_MORN, below: '#e8b88a', haze: 'rgba(255,200,140,0.9)',
    grad: [[0, '#2a5cae'], [0.45, '#4f86cf'], [0.75, '#8fb0d8'], [0.9, '#f2c9a0'], [0.965, '#ffc07a'], [1, '#ffaa5c']],
    glow: [[700, 'rgba(255,170,90,0.55)'], [240, 'rgba(255,206,140,0.8)'], [52, 'rgba(255,246,220,1)'], [28, 'rgba(255,255,248,1)']],
    clouds: { n: 34, shade: 'rgba(150,130,150,0.9)', body: 'rgba(255,236,214,0.96)', rim: 'rgba(255,196,120,1)' },
    cirrus: [30, 'rgba(255,214,170,0.45)'],
    hills: [['rgba(130,120,120,0.55)', 26, 22, 3], ['rgba(90,92,80,0.75)', 15, 12, 7]] }),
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
  day: { sky: 'day', fog: [0xeccaa0, 60, 290], hemi: [0xb8d2ff, 0x8a6a48, 1.0], sun: [0xffc58a, 3.9, v3(15, 60, -25)], exp: 1.02, night: false, water: 0x9fb0b4 },
  night: { sky: 'night', fog: [0x16233f, 32, 165], hemi: [0x7490c4, 0x2a2228, 1.12], sun: [0xa9c2f2, 2.15, v3(-30, 50, -40)], exp: 1.26, night: true, water: 0xb0bccc },
  dusk: { sky: 'dusk', fog: [0x7a5260, 40, 200], hemi: [0xb0a0e0, 0x4a2c30, 0.85], sun: [0xffa874, 2.2, SUN_DUSK], exp: 1.02, night: false, water: 0x7a7080 },
  fog: { sky: 'fog', fog: [0xd6c4ac, 9, 62], hemi: [0xeee4d8, 0x7a6a58, 1.12], sun: [0xffd6a0, 1.15, SUN_MORN], exp: 1.02, night: false, water: 0x8a9498 },
  indoor: { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x7a8cc0, 0x3a2818, 0.85], sun: [0x9ab4ff, 0.9, v3(-10, 40, 30)], exp: 1.3, night: true, indoor: true, water: 0xb0bccc },
  morning: { sky: 'dawn', fog: [0xf4c494, 55, 260], hemi: [0xc6d2f4, 0x9a7048, 1.15], sun: [0xffae62, 4.3, SUN_MORN], exp: 1.08, night: false, water: 0x9fb0b4 },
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
const gy = (x, z) => (Math.abs(z - 1.3) < 0.75 || Math.abs(z - 6.7) < 0.75) && x > -80 && x < 60 && (x < -29 || x > -5) ? 0.16 : 0; // no kerb across the square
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
  if (!water) return; const u = water.material.uniforms, P = WATER_LOOKS[name] || WATER_LOOKS.day;
  u.color.value.set(L.water); u.uDeep.value.set(P.deep); u.uShallow.value.set(P.shallow); u.uFoam.value.set(P.foam);
  u.uGlint.value = P.glint; u.uFmin.value = P.fmin; u.uFmax.value = P.fmax; u.uTime.value = curT;
  if (L.night) { u.uLightDir.value.copy(moon.position).normalize(); u.uLightCol.value.set(0xdfe8ff); }
  else { u.uLightDir.value.copy(L.sun[2]).normalize(); u.uLightCol.value.set(L.sun[0]); }
}
// sand ring: wet and dark at the waterline, dry further up, ragged outer edge

function room(o, wallCol, floorCol, wx) {
  const g = new THREE.Group(); g.position.copy(o); world.add(g);
  addBox(g, [12, 0.2, 10], [0, -0.092, 0], new THREE.MeshStandardMaterial({ map: planks(floorCol, floorCol % 97), roughness: 0.7 })); // 8 mm above the town ground: no z-fight (grass through the floor)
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
    const l = p.look === true ? 1 : p.look, a = Math.sin(t * 1.5 + (p.lookPh ?? ch.ph) * 6) * 0.85 * l * (p.lookSgn || 1);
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
  // piggyback: the carrier's arms hook back under the rider's knees, the rider's legs wrap round and arms go over the shoulders
  if (p.pedal !== undefined) { // on a bike saddle: thighs forward-down, the feet going round the pedals
    const a = p.pedal; aim(B, 'LegL', 0.75 + 0.35 * Math.sin(a), 0, -0.04); aim(B, 'LegR', 0.75 - 0.35 * Math.sin(a), 0, 0.04);
  }
  if (p.kick !== undefined) rot(B, 'LegR', -0.25 * Math.max(0, Math.sin(p.kick * 7)), 0, 0); // the good leg pushes off the road
  if (p.drag) { // walking backward bent over, both hands hooked under the other's armpits, leaning back on the weight
    const w = p.drag, h = Math.sin(t * 7) * 0.05; aim(B, 'ArmL', 0.95 + h, 0, 0.12, w); aim(B, 'ArmR', 0.95 - h, 0, -0.12, w);
    rot(B, 'Torso', -0.38 * w); rot(B, 'LegL', 0.3 * w); rot(B, 'LegR', 0.3 * w); rot(B, 'Head', 0.25 * w);
  }
  if (p.walker) { // bent over a walking frame: hands down on its two handles, back hunched, head up to see the road
    const w = p.walker; aim(B, 'ArmL', 0.62, 0, 0.26, w); aim(B, 'ArmR', 0.62, 0, -0.26, w);
    rot(B, 'Torso', -0.3 * w); rot(B, 'LegL', 0.22 * w); rot(B, 'LegR', 0.22 * w); rot(B, 'Head', 0.22 * w);
  }
  if (p.carry) { // hands hooked back under the rider's knees, leaning into the weight (legs kept under him)
    const w = p.carry, b = Math.sin(t * 9 + ch.ph * 3) * 0.04 * w;
    aim(B, 'ArmL', -0.95 + b, 0, -0.2, w); aim(B, 'ArmR', -0.95 - b, 0, 0.2, w);
    rot(B, 'Torso', -0.2 * w); rot(B, 'LegL', 0.2 * w); rot(B, 'LegR', 0.2 * w); rot(B, 'Head', 0.14 * w);
  }
  if (p.ride) { // legs wrapped round the carrier's waist (dangling with his stride), arms round his neck, chin on his shoulder
    const w = p.ride, sw = (p.rideSwing || 0) * Math.sin(p.rideSwing ? p.rideT || t : 0);
    aim(B, 'LegL', 1.0 + 0.12 * sw, 0, -0.62, w); aim(B, 'LegR', 1.0 - 0.12 * sw, 0, 0.62, w);
    aim(B, 'ArmL', 1.12, -0.1, 0.6, w); aim(B, 'ArmR', 1.12, 0.1, -0.6, w); rot(B, 'Torso', -0.16 * w); rot(B, 'Head', 0.1 * w, 0, (p.rideLean ?? 0.18) * w);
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
      if (at.includes('#')) { // 'word#n': the n-th occurrence of a repeated word (0-based), still keyed to the word
        const [wn, n] = at.split('#'), key = wn.toLowerCase().replace(/[^a-z0-9']/g, ''), hits = (TIMING.timing[i].words || []).filter(o => o.w.toLowerCase().replace(/[^a-z0-9']/g, '') === key);
        if (hits[+n]) return Math.max(prev, hits[+n].s - s0 - 0.04); console.warn('cut word missing', i, at); return fb;
      }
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
    if (s.trk) { const ch = s.trk[0] === 'dog' ? { g: dog } : CH[s.trk[0]], of = s.trk[1] || [0, 1.5, 0], w = s.trk[2] ?? 1; _c1.copy(ch.g.position).add(v3(of[0], of[1], of[2])); _c0.lerp(_c1, w); }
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
  _c1.copy(_c0).sub(camera.position);
  if (o && o.s.up) camera.up.set(o.s.up[0], o.s.up[1], o.s.up[2]); // top-downs: which way is 'up' in the frame
  else if (Math.hypot(_c1.x, _c1.z) < 0.05 * _c1.length()) camera.up.set(0, 0, -1); // straight down
  camera.lookAt(_c0); camera.rotateZ(roll);
  camera.fov = 2 * Math.atan(Math.tan(f * PI / 360) / zoom) * 180 / PI; camera.updateProjectionMatrix();
}

// ---------- shots: one per narration line ----------
const BL = (x, y, z) => v3(BED.x + x, y, BED.z + z);


// =====================================================================================================================
// "CLOSEST" (video #2): the world. The lake is out of this story: one ground with no hole, the water is built (engine)
// but never added. Layout = docs/shotlist.md section 1: the square and its clock pole C, Daniel's house (x 8) with the
// side porch, the post and Biscuit's worn circle, the street east to the town limit at x 150, the bedroom far away.
// =====================================================================================================================
const C = v3(-17, 0, 2.8), HEADY = 8.3, DIAL = v3(-17, 8.3, 2.5), BELLW = v3(-17.6, 6.75, 2.8); // pole foot, dial centre (front = -Z), the bell
const BP = v3(19, 0, 12), LEASH_L = 4.1, STEP = 0.41;                                                 // the porch post, the leash, one step
const B5 = v3(-19.5, 0, 2.8), D5 = v3(-14.5, 0, 2.8);                                                // the climax: seated, fists at five steps
const LIMX = 150;                                                                                    // the town limit line
let CLK = null, dog, DOG0, PET, porchBulb, ringGroup, ringLeashes, dialHalo, farDial;
const PR = {}; // props switched per shot
function buildTown() {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(560, 420), new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', 67, 50), color: 0x9fbf78, roughness: 1 }));
  ground.rotation.x = -PI / 2; ground.position.set(50, 0, 0); ground.receiveShadow = true; world.add(ground);
  water = makeWater(); water.visible = false; // engine kept, story without a lake
  const road = new THREE.Mesh(new THREE.PlaneGeometry(260, 4), new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 65, 1), color: 0x9a9690, roughness: 1 }));
  road.rotation.x = -PI / 2; road.position.set(50, 0.02, 4); road.receiveShadow = true; world.add(road);
  for (const z of [1.3, 6.7]) for (const [x0, x1] of [[-80, -29], [-5, 60]]) {
    const L = x1 - x0, sw = new THREE.Mesh(new THREE.BoxGeometry(L, 0.16, 1.5), new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', L / 2.67, 0.6), color: 0xd8d2c8, roughness: 1 }));
    sw.position.set((x0 + x1) / 2, 0.08, z); sw.receiveShadow = true; world.add(sw);
  }
  // houses (same four designs as video #1, front on +Z turned to face the street)
  const LOUVER = { house_a: [132, 24, 20], house_b: [44, 82, 55], house_c: [93, 117, 93], house_d: [22, 22, 24] };
  const house = (x, z, v, dollar) => {
    const rc = {}; if (v[2]) rc.Wall = v[2]; if (v[3]) rc.Shutter = v[3]; if (v[4]) rc.DoorPaint = v[4];
    const o = place(v[0], v3(x, 0, z), PI, 1, rc, { clone: true, shadow: true }); if (v[1]) o.scale.x = -1;
    if (v[3]) {
      const c = new THREE.Color(v[3]), a = LOUVER[v[0]]; c.convertLinearToSRGB();
      const k = [c.r * 255 / Math.max(a[0], 18), c.g * 255 / Math.max(a[1], 18), c.b * 255 / Math.max(a[2], 18)].map(q => Math.pow(Math.min(q, 6), 2.2));
      o.traverse(n => { if (n.isMesh && n.material.name === 'Louver') n.material.color.setRGB(k[0], k[1], k[2]); });
    }
    if (dollar) o.traverse(n => { if (n.isMesh && n.material.name === 'Window') { const i = windowMats.indexOf(n.material); if (i >= 0) windowMats.splice(i, 1); n.material.color.multiplyScalar(0.35); } }); // nobody lives here: never lit
    return o;
  };
  const HV = { [-44]: ['house_c', 1, 0xfff4ea, null, 0x2f4a6a], [-31]: ['house_b', 0, 0xe8e4d6, 0x5a4a3a, null], [-5]: ['house_d', 1, 0xe6e8ea, null, null],
    8: ['house_a', 0, null, null, null], 34: ['house_b', 1, 0xfff0f0, 0x2a4a6a, 0x6a2a2a], 47: ['house_d', 0, 0xfffaf0, 0x5a2a1a, 0x2a4a3a] };
  for (const x of [-44, -31, -5, 8, 34, 47]) { const o = house(x, 13, HV[x], x === -31 || x === -5); if (x === 8) PR.danHouse = o; }
  const BV = [['house_b', 1, 0xe8e2d4], ['house_a', 1, 0xe4ece4, 0x2a4a3a, 0x2a3a5a], ['house_c', 1, 0xfff0e6], ['house_d', 0, 0xfff8f0, 0x6a2a20], ['house_a', 0, 0xfff4f4, 0x1a1a1a, 0x1a2a4a]];
  [-24, -10, 4, 18, 32].forEach((x, i) => house(x, 30, BV[i], x === -24 || x === -10));
  townhall = place('townhall', v3(-17, 0, 15), PI, 1.6, null, { shadow: true });
  // ONE clock in town: the tower's painted clock is covered by a round stained-glass window (it glows with the windows at night)
  const rose = new THREE.MeshStandardMaterial({ name: 'Window', roughness: 0.4, map: canvasTex(256, 256, (g, w) => {
    const c = w / 2; g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(c, c, c, 0, 2 * PI); g.fill();
    const cols = ['#c8402a', '#2a5aa8', '#e0b030', '#3a8a4a', '#8a3aa0', '#e07a2a'];
    for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % 6]; g.beginPath(); g.moveTo(c, c); g.arc(c, c, c - 14, i * PI / 6 + 0.05, (i + 1) * PI / 6 - 0.05); g.closePath(); g.fill(); }
    g.fillStyle = '#f0d890'; g.beginPath(); g.arc(c, c, 34, 0, 2 * PI); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 8; g.beginPath(); g.arc(c, c, 34, 0, 2 * PI); g.arc(c, c, 80, 0, 2 * PI); g.stroke();
  }) });
  rose.emissiveMap = rose.map; windowMats.push(rose);
  const rw = new THREE.Mesh(new THREE.CircleGeometry(0.7, 40), rose); rw.position.set(-17, 7.81, 12.9); rw.rotation.y = PI; world.add(rw);
  buildClock(); dressSquare2(); dressStreet2(); dressDaniel(); buildCountry(); buildRing();
}
let townhall;
// ---------- the clock pole (assets/cl_square_clock.glb, front face = the hand, turned to face -Z / the street) ----------
function buildClock() {
  const ob = place('cl_square_clock', C.clone(), PI, 1, null, { shadow: true, clone: true });
  const g = n => ob.getObjectByName(n);
  CLK = { ob, hh: g('HourHand'), mh: g('MinuteHand'), hhB: g('HourHandB'), mhB: g('MinuteHandB'), root: g('ArmRoot'), j1: g('ArmJoint1'), j2: g('ArmJoint2'),
    claw: g('Claw'), seg: [g('ArmSeg0'), g('ArmSeg1'), g('ArmSeg2')], fing: [0, 1, 2].map(i => g('Finger' + i)), bell: g('BellPivot'), clap: g('ClapperPivot'), tie: g('PoleTie') };
  CLK.bell.scale.setScalar(1.6); // a bigger bell: it has to read in every midnight frame
  CLK.def = ['root', 'j1', 'j2', 'claw'].map(k => ({ q: CLK[k].quaternion.clone(), p: CLK[k].position.clone() }));
  CLK.face = { emissiveIntensity: 0 };
  ob.traverse(n => { if (n.isMesh && n.material.name === 'ClockFace') { CLK.face = n.material; n.material.emissive = new THREE.Color(0xffe2a8); n.material.emissiveMap = n.material.map; n.material.emissiveIntensity = 0; } });
  // the lit dial reads as a warm point from the far end of the town (no fog on the halo)
  const hm = new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,240,200,1)'], [0.2, 'rgba(255,200,120,0.6)'], [0.5, 'rgba(255,150,60,0.15)'], [1, 'rgba(0,0,0,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  dialHalo = new THREE.Sprite(hm); dialHalo.position.set(-17, 8.3, 2.3); dialHalo.scale.setScalar(5); dialHalo.renderOrder = 6; world.add(dialHalo);
}
// time on both faces: h, m (m may be fractional for the minute-jump overshoot)
function setClock(h, m) {
  const hr = -2 * PI * ((h % 12) + m / 60) / 12, mr = -2 * PI * m / 60;
  CLK.hh.rotation.z = CLK.hhB.rotation.z = hr; CLK.mh.rotation.z = CLK.mhB.rotation.z = mr;
}
// minute jump on a word: shows m0 until local time tj, then m0 + 1 with a small overshoot (the clunk)
function clockJump(h, m0, tj, t) { const k = t < tj ? 0 : spr(t - tj, 7, 0.35); setClock(h, m0 + k); }
// ---------- THE HAND: the front minute hand unfolds into the iron arm (rig: ArmRoot > ArmJoint1 > ArmJoint2 > Claw) ----------
// Every pivot's local +Y runs along the arm, local +Z out of the dial. The arm is laid along a curve from the hub to the
// target: each segment is turned (world orientation) onto its chord and telescoped (ArmSeg scale.y + next pivot y), so the
// same rig reaches 2 m (the climax) or 170 m (the town limit). ext 0..1: 0 = folded minute hand, 0..0.3 unfolds, 0.25..1 extends.
const ARM_L = [0.85, 0.82, 0.42], _m4 = new THREE.Matrix4(), _ax = v3(0, 0, 0), _ay = v3(0, 0, 0), _az = v3(0, 0, 0);
function qAlong(dir, ref, out) {
  _ay.copy(dir).normalize(); _az.copy(ref).addScaledVector(_ay, -ref.dot(_ay));
  if (_az.lengthSq() < 1e-4) _az.set(0, 1, 0).addScaledVector(_ay, -_ay.y);
  _az.normalize(); _ax.crossVectors(_ay, _az); _m4.makeBasis(_ax, _ay, _az); return out.setFromRotationMatrix(_m4);
}
function armReset() {
  const K = CLK; ['root', 'j1', 'j2', 'claw'].forEach((k, i) => { K[k].quaternion.copy(K.def[i].q); K[k].position.copy(K.def[i].p); });
  K.seg.forEach(s => s.scale.set(1, 1, 1)); K.claw.scale.setScalar(1); K.fing.forEach(f => f.rotation.set(-0.17, 0, 0)); K.on = false; K.tip = null;
}
// o: { to (claw centre, world), ext, open (0 shut .. 1 wide), cs (claw scale), apex (curve height), out (push out of the dial), clawDir }
function arm(o) {
  const K = CLK; armReset(); if (!o || !(o.ext > 0)) return;
  K.ob.updateMatrixWorld(true);
  const P0 = K.root.getWorldPosition(v3(0, 0, 0)), F = v3(0, 0, -1), T = o.to.clone();
  const d = Math.hypot(T.x - P0.x, T.z - P0.z), near = d < 9, cs = o.cs ?? (near ? 4 : 4.5);
  const apex = o.apex ?? (near ? Math.max(P0.y, T.y) + 0.8 : 18 + 0.08 * d);
  const Cc = P0.clone().lerp(T, 0.5); Cc.y = 2 * apex - (P0.y + T.y) / 2; Cc.addScaledVector(F, o.out ?? (near ? 1.6 : 0)); if (o.ctrl) Cc.copy(o.ctrl);
  const bez = s => v3(0, 0, 0).addScaledVector(P0, (1 - s) * (1 - s)).addScaledVector(Cc, 2 * s * (1 - s)).addScaledVector(T, s * s);
  const Q1 = bez(o.s1 ?? 0.36), Q2 = bez(o.s2 ?? 0.8);
  let cd = (o.clawDir ? o.clawDir.clone() : T.clone().sub(Q2)).normalize(), Q3 = T.clone();
  for (let it = 0; it < 2; it++) { // claw pivot so that the claw's palm (0.4 in front of the axis, 0.3 along it) sits on T
    qAlong(cd, F, _q); const zA = v3(0, 0, 1).applyQuaternion(_q);
    Q3 = T.clone().addScaledVector(cd, -0.3 * cs).addScaledVector(zA, -0.395 * cs); if (!o.clawDir) cd = T.clone().sub(Q2).normalize();
  }
  const Q = [P0, Q1, Q2, Q3], uf = ease(seg(o.ext, 0, 0.3)), e2 = ease(seg(o.ext, 0.25, 1));
  const pq = K.mh.getWorldQuaternion(new THREE.Quaternion()), piv = [K.root, K.j1, K.j2], want = new THREE.Quaternion(), loc = new THREE.Quaternion();
  for (let i = 0; i < 3; i++) {
    const dir = Q[i + 1].clone().sub(Q[i]), len = dir.length();
    qAlong(dir, F, want); loc.copy(pq).invert().multiply(want);
    piv[i].quaternion.slerp(loc, uf); pq.multiply(piv[i].quaternion);
    const k = lerp(1, len / ARM_L[i], e2), th = lerp(1, o.th ?? (near ? 2.4 : 3.4), e2); K.seg[i].scale.set(th, Math.max(0.05, k), th); (i < 2 ? piv[i + 1] : K.claw).position.y = ARM_L[i] * k;
  }
  qAlong(cd, F, want); loc.copy(pq).invert().multiply(want); K.claw.quaternion.slerp(loc, uf); // the claw itself hangs along cd (its palm compensation above assumes it)
  K.claw.scale.setScalar(lerp(1, cs, uf));
  const op = o.open ?? 1; K.fing.forEach(f => f.rotation.x = lerp(-0.17, 0.62, op));
  K.on = true;
}
// the pole's own bell: each strike (local time) kicks a swing that decays; the clapper lags and hits the lip
function bellSwing(strikes, t, A = 0.5) {
  let a = 0; for (const s of strikes) { const dt = t - s; if (dt >= -0.08 && dt < 4) a += A * (s === strikes[strikes.length - 1] && strikes.length > 9 ? 1.15 : 1) * Math.sin(Math.max(0, dt + 0.08) * 2 * PI * 1.25) * Math.exp(-Math.max(0, dt) * 1.1); }
  CLK.bell.rotation.z = a; CLK.clap.rotation.z = -0.6 * a;
}
// ---------- the square ----------
function dressSquare2() {
  const cob = new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 24 / 2.5, 13.6 / 2.5), roughness: 0.95, color: 0xd8cfc0, polygonOffset: true, polygonOffsetFactor: -1 });
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(24, 13.6), cob); sq.rotation.x = -PI / 2; sq.position.set(-17, 0.03, 2.8); sq.receiveShadow = true; world.add(sq);
  const sq2 = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.2), new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 13 / 2.5, 3.2 / 2.5), roughness: 0.95, color: 0xd8cfc0, polygonOffset: true, polygonOffsetFactor: -1 }));
  sq2.rotation.x = -PI / 2; sq2.position.set(-17.6, 0.032, 10.6); sq2.receiveShadow = true; world.add(sq2); // up to the town-hall steps
  const edge = std(0x8a8680, { roughness: 1 }); // granite edging where the asphalt stops
  for (const x of [-29.1, -4.9]) addBox(world, [0.25, 0.04, 13.6], [x, 0.02, 2.8], edge);
  for (const [x, z, ry] of [[-28.2, -3.2, 0.4], [-5.8, -3.2, -0.4], [-28.2, 8.8, 2.7], [-5.8, 8.8, -2.7]]) P('st_lamp_classic', x, z, ry);
  // benches round the pole (facing it: nobody sits on them at night), planters, postbox, pigeons
  P('st_bench_park', -22.6, -2.6, 0.5); P('st_bench_park', -11.4, -2.6, -0.5); P('st_bench_park', -21.6, 8.6, PI - 0.3); P('st_bench_park', -12.3, 9.15, PI + 0.4);
  P('st_planter', -25.4, -3.4, 0.03, 0.85); P('st_planter', -8.6, -3.5, -0.05, 0.85); P('st_flowerbed', -20.9, 9.9, 0, 0.8); P('st_flowerbed', -13.3, 10.0, 0.08, 0.75);
  P('st_postbox', -7.4, 8.4, -0.2); P('st_trashcan', -9.0, -3.1, 0.3);
  const nb = new THREE.Group(); nb.position.set(-25.6, 0, 8.6); nb.rotation.y = 0.4 + PI; world.add(nb); // notice board: the town's rules
  addBox(nb, [0.12, 2.3, 0.12], [-0.85, 1.15, -0.05], std(0x5a3d22)); addBox(nb, [0.12, 2.3, 0.12], [0.85, 1.15, -0.05], std(0x5a3d22));
  place('in_corkboard', v3(0, 1.55, 0), 0, 1, null, { parent: nb });
  const note = (l, col, x, y, rz) => addBox(nb, [0.5, 0.36, 0.01], [x, y, 0.1], new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(240, 170, (g, w, h) => {
    g.fillStyle = '#f4eedf'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.textAlign = 'center'; g.font = '900 34px Cap'; l.forEach((s, i) => g.fillText(s, w / 2, 48 + i * 44)); }) }), [0, 0, rz]);
  note(['CLOSEST LIST', 'POSTED DAILY'], '#1a3a6a', -0.45, 1.95, -0.04); note(['SNEAKERS ON', 'BY 11'], '#8a1a1a', 0.42, 1.9, 0.05); note(['RUN TO THE', 'LINE  11:30'], '#1a1a1a', 0, 1.35, 0.02);
  PR.pigeons = new THREE.Group(); world.add(PR.pigeons);
  const pg = std(0x8a8c94), pk = std(0xe0a040);
  for (const [x, z, ry] of [[-14.2, 7.6, 0.4], [-19.9, 7.2, 2.2], [-15.6, -1.95, -0.8], [-20.6, -1.1, 1.1], [-12.9, 0.8, 3.0], [-22.2, 4.9, 2.0]]) {
    const b = new THREE.Group(); b.position.set(x, 0.03, z); b.rotation.y = ry; PR.pigeons.add(b);
    addBox(b, [0.14, 0.13, 0.26], [0, 0.12, 0], pg); addBox(b, [0.1, 0.1, 0.1], [0, 0.23, 0.12], pg); addBox(b, [0.03, 0.03, 0.06], [0, 0.22, 0.2], pk); addBox(b, [0.12, 0.03, 0.12], [0, 0.12, -0.17], std(0x6a6c74), [0.3, 0, 0]);
  }
  // the $1 houses: boards across the doors, a FOR SALE $1 sign in each weedy lawn
  const plank = std(0x8a6a44, { roughness: 0.9 });
  for (const x of [-31, -5]) { for (const [y, rz] of [[1.1, 0.12], [1.7, -0.1], [2.3, 0.06]]) addBox(world, [1.6, 0.18, 0.06], [x, y, 9.05], plank, [0, 0, rz]); }
  P('cl_sign_dollar', -4.2, 8.2, PI + 0.12, 1, { y: 0.28 }); P('cl_sign_dollar', -33.3, 8.4, PI - 0.18, 1, { y: 0.28 });
  inst('nt_grass_tuft', [[-3.9, 8.1, 0.3, 1.4], [-2.4, 8.6, 2.1, 1.3], [-6.8, 8.3, 1.0, 1.5], [-1.6, 7.95, 4.0, 1.2], [-32.4, 8.0, 0.4, 1.4], [-34.6, 8.9, 3.3, 1.5], [-29.4, 8.6, 5.1, 1.2], [-27.9, 8.1, 1.2, 1.1]]);
}
// ---------- the street: lamps, fences, front gardens (the lake-side clutter is gone); a tree screen on the south side ----------
function dressStreet2() {
  for (const [x, z, ry, rz] of [[-38.5, 1.0, 0.1, 0], [1.2, 1.0, -0.08, 0], [12.8, 1.0, 0.04, 0], [25.0, 1.0, 0.3, 0.07], [37.6, 1.0, -0.15, 0], [-0.7, 6.9, PI - 0.1, 0], [29.0, 6.9, PI + 0.2, 0], [49.5, 6.9, PI, 0]]) P('st_lamp_classic', x, z, ry, 1, { rz });
  P('st_stopsign', -2.8, 6.95, PI - 0.08); P('st_hydrant', 19.4, 1.9, 0.6); P('st_hydrant', -33.5, 6.6, 2.1);
  P('nt_oak', -17.8, 24, 0.4, 1.15); P('nt_pine_tall', 40.5, 20, 0.3, 1.1); P('nt_pine_tall', -38, 21.5, 2.0, 1.1); P('nt_oak2', 14.4, 20.5, 1.1, 0.92); P('nt_birch', 27.4, 19.6, 1.3);
  // x -44: the old widower; x -31 / -5: the $1 houses (no gates, fences broken); x 8 Daniel; x 34 handyman; x 47
  fence(-48.9, 7.62, 0, 0.7); fence(-46.1, 7.62, 0.02, 0.68, { rz: 0.07 }); gate(-44, 7.62, 1.25); P('nt_log', -47.7, 8.7, 0.08, 0.8); P('st_trashcan', -40.4, 8.75, 0.5, 1, { rz: 0.04 });
  P('st_hedge', -36.7, 8.2, 0.02, 0.9); fence(-28.9, 7.62, 0.04, 0.6, { rz: -0.12 });
  fence(-8.1, 7.62, 0, 0.7); fence(-1.9, 7.62, 0, 0.7, { rz: 0.09 });
  fence(5.95, 7.62, 0, 0.7); fence(3.1, 7.62, 0.01, 0.68); fence(10.05, 7.62, 0, 0.7);
  for (const x of [14.3, 17.1, 19.9, 22.7, 25.5]) fence(x, 7.62, (x * 7 % 3 - 1) * 0.01, 0.7); // Daniel's side lawn: fence, no gate
  PR.danGate = gate(8, 7.62, 0);
  place('m_mailbox', v3(6.4, 0.16, 7.1), PI + 0.06, 0.36); P('st_trashcan', 11.9, 8.75, 0.3); P('st_flowerbed', 4.6, 8.85, 0.04, 0.82);
  addBox(world, [1.2, 0.02, 0.7], [8, 0.46, 8.75], std(0x7a2424, { roughness: 1 })); // welcome mat
  P('st_crates', 37.6, 8.6, 0.2, 0.62); P('st_crates', 36.4, 8.75, -0.15, 0.45); P('st_planter', 31.2, 8.35, 0.1, 0.85, { y: 0.45 }); fence(41.6, 7.62, 0.01, 0.6);
  P('st_hedge', 44.0, 8.2, 0); P('nt_bush_flower', 49.9, 8.7, 2.2, 0.7); P('st_trashcan', 50.6, 8.8, -0.4);
  // the south side: hedges and trees where the lake used to be (never framed close)
  for (const [x, ry] of [[-2.5, 0.02], [0.3, -0.03], [3.1, 0.01], [5.9, 0.04], [8.7, -0.02], [11.5, 0.03], [14.3, 0], [17.1, -0.04], [19.9, 0.02], [22.7, 0.05], [25.5, -0.01], [28.3, 0.02],
    [-31.0, 0.03], [-33.8, -0.02], [-36.6, 0.01], [-39.4, 0.04], [-42.2, -0.03], [-45.0, 0.02]]) P('st_hedge', x, -2.2, ry, 1.05);
  inst('nt_oak', [[-1, -6.5, 0.3, 1.1], [9, -7.5, 1.2, 1.0], [21, -6.2, 2.0, 1.15], [33, -8, 0.6, 1.0], [-34, -7, 2.4, 1.05], [-46, -6.4, 0.9, 1.1], [45, -7.2, 1.7, 1.0]], { shadow: true });
  inst('nt_oak2', [[4, -9.5, 0.8, 1.0], [15, -10.5, 2.6, 1.05], [27, -9.5, 1.1, 0.95], [-12, -9.5, 0.3, 1.1], [-24, -10, 1.9, 1.0], [-40, -10.5, 2.9, 1.05], [52, -10, 0.2, 1.0]], { shadow: true });
  inst('nt_pine_tall', [[-6, -12, 0.4, 1.1], [-18, -13, 1.4, 1.2], [-30, -12.5, 2.2, 1.1], [10, -13, 0.9, 1.15], [24, -14, 2.7, 1.1], [38, -12, 1.2, 1.2], [-52, -12, 0.5, 1.1], [58, -13, 2.0, 1.1]]);
  inst('nt_grass_tuft', [[-45.4, 8.0, 0.3, 1.2], [-43.1, 9.0, 1.0, 1.3], [-42.0, 8.0, 0.4, 0.9], [2.3, 7.95, 4.4, 0.8], [6.9, 8.0, 0.6, 0.6], [13.2, 8.0, 2.2, 0.8], [27.4, 8.0, 3.7, 0.9], [39.8, 8.1, 1.2, 1.0], [45.6, 8.0, 5.0, 0.8]]);
}
// ---------- Daniel's house: side porch, the post, Biscuit's worn circle, his bowl and ball, Benji's bike ----------
function dressDaniel() {
  const deck = new THREE.MeshStandardMaterial({ map: planks(0x8a6a48, 5), roughness: 0.85 });
  addBox(world, [1.4, 0.45, 3.4], [14.2, 0.225, 11.7], deck); addBox(world, [0.5, 0.15, 3.4], [15.15, 0.075, 11.7], deck); addBox(world, [0.5, 0.3, 3.4], [15.0, 0.15, 11.7], deck); // two steps down to the east
  for (const z of [10.05, 13.35]) addBox(world, [1.4, 0.06, 0.08], [14.2, 1.3, z], std(0xf4f0e8)); for (const [x, z] of [[13.55, 10.05], [14.85, 10.05], [13.55, 13.35], [14.85, 13.35]]) addBox(world, [0.09, 0.85, 0.09], [x, 0.87, z], std(0xf4f0e8));
  PR.bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.09, 14), std(0xc0392b)); PR.bowl.position.set(14.2, 0.5, 12.6); world.add(PR.bowl);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), std(0xe8d43a)); ball.position.set(16.6, 0.11, 13.5); ball.castShadow = true; world.add(ball);
  porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffc070, emissiveIntensity: 0 })); porchBulb.position.set(14.6, 2.6, 10.1); world.add(porchBulb);
  PR.post = P('cl_porch_post', BP.x, BP.z, -0.3, 0.75, { shadow: true });
  // the worn dirt ring, radius = the leash (it must read as a perfect circle from above)
  const R = LEASH_L, S = R + 0.5;
  const ringMat = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, map: canvasTex(1024, 1024, (g, w) => {
    const c = w / 2, rr = R / S * c, hw = 0.24 / S * c; const r = rng(5);
    for (let k = 0; k < 360; k++) { const a = k / 360 * 2 * PI; for (let j = 0; j < 6; j++) { const q = rr + (r() - 0.5) * hw * 1.6, x = c + Math.cos(a) * q, y = c + Math.sin(a) * q; const rg = g.createRadialGradient(x, y, 0, x, y, hw * 0.9);
      rg.addColorStop(0, 'rgba(122,90,58,0.55)'); rg.addColorStop(1, 'rgba(122,90,58,0)'); g.fillStyle = rg; g.fillRect(x - hw, y - hw, hw * 2, hw * 2); } }
  }) });
  decal(ringMat, BP.x, 0.025, BP.z, S * 2, S * 2);
  PR.bikeLean = P('cl_bike', 21.4, 7.95, 0.02, 1, { rz: 0.24, y: 0.02 }); // Benji's bike on the fence (lines 12-21)
  PR.bikeRide = P('cl_bike', 0, 0, 0, 1); PR.bikeDown = P('cl_bike_down', 0, 0, 0, 1);
  PR.shoe = place('shoe', v3(0, 0, 0), 0, 1.3, { ShoeUpper: 0xe8e8e8 }); PR.shoe.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.color.multiplyScalar(0.5); } }); // a white shoe under the lamp blooms the whole frame
  PR.pie = P('cl_pie', 0, 0, 0, 1.3); PR.walker = P('cl_walker', 0, 0, 0, 1.2);
  PR.book = place('cl_mayor_book', v3(0, 0, 0), 0, 1, null, { clone: true }); PR.book.rotation.order = 'YXZ'; // rot = [tilt toward the reader, yaw, roll]
  PR.book.traverse(n => { if (n.isMesh && n.material.name === 'Page') PR.pageMat = n.material; });
  PR.chalk380 = decal(chalk(256, 128, (g, w, h) => { g.fillStyle = 'rgba(250,250,245,0.92)'; g.font = '900 86px Cap'; g.textAlign = 'center'; g.fillText('380', w / 2, 96); }), 138.8, 0.035, 4.9, 1.1, 0.55, -PI / 2);
  PR.leash = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), LEASH_MAT); m.castShadow = true; world.add(m); return m; });
}
// ---------- country road, pines, the town limit ----------
function buildCountry() {
  const verge = std(0x8fae6a, { roughness: 1 });
  for (const z of [0.8, 7.2]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(115, 1.6), verge); v.rotation.x = -PI / 2; v.position.set(117.5, 0.015, z); world.add(v); }
  for (const x of [62, 81, 99, 117, 136]) P('st_lamp_classic', x, 7.1, PI + (x % 7) * 0.02);
  for (const [x, z, rz] of [[66, 8.2, 0.12], [72, 8.3, -0.2], [79, 8.1, 0.3], [88, 8.4, 0.1], [108, -0.3, -0.15], [126, -0.4, 0.22]]) addBox(world, [0.14, 1.1, 0.14], [x, 0.5, z], std(0x6a4a30), [0, 0, rz]);
  const r = rng(77), pines = [];
  for (let x = 92; x < 182; x += 2.6) {
    const dens = seg(x, 92, 150);
    for (const side of [-1, 1]) for (let k = 0; k < 1 + Math.round(dens * 2); k++) {
      if (r() > 0.45 + 0.55 * dens) continue;
      const z = side < 0 ? -3 - r() * 10 - k * 3 : 9.2 + r() * 12 + k * 3;
      if (x > 146 && x < 153.5 && z > -11 && z < 21) continue; // the line stays clear
      pines.push([x + r() * 2.2, z, r() * 6, 0.9 + r() * 0.5]);
    }
  }
  inst('nt_pine_tall', pines); inst('nt_oak2', [[70, -6, 0.3, 1.1], [84, 12, 2.0, 1.0], [64, 13, 1.1, 1.05], [76, -9, 2.4, 1.0]]);
  // the line: a painted band across the road, a chalk line over the verges
  const white = new THREE.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 });
  const band = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 30), white); band.rotation.x = -PI / 2; band.position.set(LIMX, 0.04, 5); band.receiveShadow = true; world.add(band);
  P('cl_town_edge_sign', 151.2, 0.6, -PI / 2 - 0.08, 1.15, { shadow: true });
  P('fs_torch', 149.0, -0.6, 0.3); P('fs_torch', 149.0, 7.2, -0.4); P('fs_torch', 149.2, 12.5, 0.1); P('fs_torch', 149.2, -5.5, 0.6);
}
// ---------- the final ring: 30 leashes like spokes, all the same length (15 steps), tied to a collar on the pole ----------
const RING_R = 6.15, RING_N = 32;
const ringSlot = k => { const a = PI / 2 + (k / RING_N) * 2 * PI; return v3(C.x + Math.cos(a) * RING_R, 0, C.z + Math.sin(a) * RING_R); }; // slot 0 = north (+Z)
function buildRing() {
  ringGroup = new THREE.Group(); world.add(ringGroup); ringGroup.visible = false;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 20), std(0xb8902a, { metalness: 0.3, roughness: 0.4 })); collar.rotation.x = PI / 2; collar.position.set(C.x, 0.95, C.z); ringGroup.add(collar);
  const cols = [0xc22a2a, 0x2a62c2, 0x2a9a4a, 0xd8a020, 0x8a3ac2, 0xe06a20];
  for (let k = 0; k < RING_N; k++) {
    const s = ringSlot(k), dir = s.clone().sub(C).setY(0).normalize(), a = C.clone().addScaledVector(dir, 0.22).setY(0.95), b = s.clone().addScaledVector(dir, -0.45).setY(0.62);
    const m = new THREE.Mesh(new THREE.TubeGeometry(new Poly([a, b]), 24, 0.028, 5), leashMat(cols[k % cols.length], 15)); m.castShadow = true; ringGroup.add(m);
  }
  // the town's new night: strings of paper lanterns from the pole's crown out to eight posts beyond the ring
  // (lantern bodies are one instanced mesh, the glows one Points cloud: 2 draw calls for the lot)
  const LN = 8, PER = 9, PR_R = 9.4, top = v3(C.x, 6.1, C.z), bodies = [], glows = [], gcol = [];
  const lcols = [0xffb04a, 0xff7a3a, 0xffd27a, 0xff5a4a];
  const postM = std(0x4a3422, { roughness: 0.9 }), wireM = new THREE.LineBasicMaterial({ color: 0x2a2018 });
  for (let k = 0; k < LN; k++) {
    const a = (k + 0.5) / LN * 2 * PI, P0 = v3(C.x + Math.cos(a) * PR_R, 3.3, C.z + Math.sin(a) * PR_R);
    addBox(ringGroup, [0.14, 3.4, 0.14], [P0.x, 1.7, P0.z], postM);
    const pts = [];
    for (let j = 0; j <= 24; j++) { const u = j / 24, p = top.clone().lerp(P0, u); p.y -= 1.1 * Math.sin(u * PI); pts.push(p); }
    ringGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM));
    for (let j = 1; j <= PER; j++) { const u = (j + 0.3) / (PER + 1.3), p = top.clone().lerp(P0, u); p.y -= 1.1 * Math.sin(u * PI) + 0.22; bodies.push([p, lcols[(k + j) % 4]]); }
  }
  const lb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), bodies.length), mm = new THREE.Matrix4(), cc = new THREE.Color();
  bodies.forEach(([p, col], i) => { mm.makeScale(1, 1.25, 1).setPosition(p); lb.setMatrixAt(i, mm); lb.setColorAt(i, cc.set(col)); glows.push(p.x, p.y, p.z); cc.set(col); gcol.push(cc.r, cc.g, cc.b); });
  ringGroup.add(lb);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(glows, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(gcol, 3));
  const gt = glowTex([[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,0.55)'], [0.5, 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']]);
  ringGroup.add(new THREE.Points(gg, new THREE.PointsMaterial({ map: gt, size: 1.5, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, sizeAttenuation: true })));
  // a soft warm pool on the cobbles under the strings
  const pool = new THREE.Mesh(new THREE.CircleGeometry(10.5, 48), new THREE.MeshBasicMaterial({ map: glowTex([[0, 'rgba(255,170,90,0.0)'], [0.45, 'rgba(255,170,90,0.10)'], [0.8, 'rgba(255,150,70,0.16)'], [1, 'rgba(0,0,0,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -3 }));
  pool.rotation.x = -PI / 2; pool.position.set(C.x, 0.05, C.z); ringGroup.add(pool);
}
// ---------- leashes: TubeGeometry along a polyline that sags like a rope; red webbing, a white band every step ----------
class Poly extends THREE.Curve {
  constructor(p) { super(); this.p = p; this.c = [0]; for (let i = 1; i < p.length; i++) this.c.push(this.c[i - 1] + p[i].distanceTo(p[i - 1])); this.L = this.c[this.c.length - 1] || 1; }
  getPoint(t, out = v3(0, 0, 0)) {
    const s = clamp(t) * this.L; let i = 1; while (i < this.p.length - 1 && this.c[i] < s) i++;
    const a = this.c[i - 1], b = this.c[i]; return out.copy(this.p[i - 1]).lerp(this.p[i], b > a ? (s - a) / (b - a) : 0);
  }
}
function leashMat(col = 0xc22a2a, bands = 10) {
  return new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(1024, 8, (g, w, h) => {
    g.fillStyle = '#' + new THREE.Color(col).getHexString(); g.fillRect(0, 0, w, h); g.fillStyle = '#f6f4ee';
    for (let k = 0; k < bands; k++) { const x = (k + 0.5) / bands * w; g.fillRect(x - 6, 0, 12, h); }
    if (bands === 10) { g.fillStyle = '#e0b040'; g.fillRect(w / 2 - 9, 0, 18, h); } // the middle: a brass ring between band 5 and 6
  }) });
}
const LEASH_MAT = leashMat();
// points of a rope of length len hanging from A to B (straight when taut), resting on the ground where it touches it
function ropePts(A, B, len, n = 16) {
  const L = A.distanceTo(B), sag = L >= len ? 0 : Math.sqrt(3 * L * (len - L) / 8), out = [];
  for (let k = 0; k <= n; k++) { const s = k / n, p = A.clone().lerp(B, s); p.y = Math.max(0.035, p.y - 4 * sag * s * (1 - s)); out.push(p); }
  return out;
}
function leash(k, pts, r = 0.03) { const m = PR.leash[k]; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new Poly(pts), Math.max(24, pts.length * 3), r, 5); m.visible = true; return m; }
// ---------- Biscuit (assets/dog.glb, faces +Z): legs re-pivoted at the hips so they can swing ----------
function buildDog(s = 0.85, rc = null) {
  const dog = new THREE.Group(); const inner = place('dog', v3(0, 0, 0), 0, s, rc, { parent: dog, shadow: true }); world.add(dog);
  inner.updateMatrixWorld(true); dog.inner = inner; dog.legs = [];
  for (const nm of ['FL', 'FR', 'BL', 'BR']) {
    const leg = inner.getObjectByName('Leg' + nm), paw = inner.getObjectByName('Paw' + nm); if (!leg) continue;
    const bb = new THREE.Box3().setFromObject(leg), c = bb.getCenter(v3(0, 0, 0)), piv = new THREE.Object3D();
    piv.position.set(c.x / s, bb.max.y / s, c.z / s); inner.add(piv); piv.updateMatrixWorld(true);
    piv.attach(leg); if (paw) piv.attach(paw); dog.legs.push({ piv, front: nm[0] === 'F', left: nm[1] === 'L' });
  }
  dog.tail = inner.getObjectByName('Tail'); dog.collar = inner.getObjectByName('CollarRing');
  return dog;
}
// pos, heading (ry: the dog faces local +Z), o: { gait 0 stand / 1 trot / 2 gallop, t, sit, lie, bark (local time of a bark) }
function dogPose(pos, ry, o = {}) {
  const dog = o.d || DOG0;
  const t = o.t || 0, gt = o.gait || 0; dog.visible = true; dog.position.copy(pos); dog.rotation.set(0, ry, 0); dog.inner.rotation.set(0, 0, 0); dog.inner.position.set(0, 0, 0);
  const w = gt ? (gt > 1 ? 15 : 11) : 0, A = gt > 1 ? 0.75 : 0.5;
  // with o.dist (ground covered) the gait cycle is locked to it: one cycle per stride, so the paws do not skate
  const sc = dog.inner.scale.x / 0.85, ang = o.dist !== undefined && gt ? 2 * PI * o.dist / ((gt > 1 ? 1.5 : 1.0) * sc) : t * w;
  dog.legs.forEach((L, i) => { const ph = (L.front ? 0 : PI) + (L.left ? 0 : (gt > 1 ? 0.6 : PI)); L.piv.rotation.set(gt ? A * Math.sin(ang + ph) : 0, 0, 0); });
  if (gt) { dog.inner.position.y = Math.abs(Math.sin(ang)) * (gt > 1 ? 0.12 : 0.05); dog.inner.rotation.x = (gt > 1 ? 0.08 : 0.03) * Math.sin(ang * 2); }
  if (o.sit) { dog.inner.rotation.x = -0.5; dog.inner.position.y = -0.12; dog.legs.forEach(L => { if (!L.front) L.piv.rotation.x = 1.1; }); }
  if (o.lie) { dog.inner.position.y = -0.3; dog.legs.forEach(L => L.piv.rotation.x = L.front ? -1.3 : 1.3); }
  if (o.bark !== undefined) { const db = t - o.bark; if (db > -0.05 && db < 0.35) dog.inner.rotation.x -= 0.12 * Math.sin(clamp(db / 0.35) * PI); }
  if (dog.tail) dog.tail.rotation.set(-0.7, Math.sin(t * 13) * 0.5, 0);
}
function dogCollar() { dog.updateMatrixWorld(true); return dog.collar ? dog.collar.getWorldPosition(v3(0, 0, 0)) : dog.position.clone().add(v3(0, 0.55, 0)); }
// Biscuit running his circle (angle phi around the post at radius r): position + heading (tangent, counter-clockwise from above)
function dogCircle(phi, r = LEASH_L - 0.25, o = {}) { const p = v3(BP.x + Math.cos(phi) * r, 0, BP.z + Math.sin(phi) * r); dogPose(p, Math.atan2(-Math.sin(phi), Math.cos(phi)) + (o.cw ? PI : 0), { dist: (phi + 100) * r, ...o }); return p; }
function postRing() { return v3(BP.x, 0.42, BP.z); }
// ---------- the bedroom (far away from the town): bed, nightstand, the alarm clock, the photo of the two at six ----------
const BED = v3(300, 0, 0);
let alarmMats = [], photoMat;
function buildBedroom() {
  const I = (g, n, x, y, z, ry = 0, s = 1, o = {}) => place(n, v3(x, y, z), ry, s, o.rc || null, { parent: g, ...o });
  const b = room(BED, 0x8fb2d6, 0x9a6b42, 1.5); windowIn(b, 1.5); outsideBackdrop(b, 1.5);
  // the far clock pole through the window: a tiny lit dial above the garden
  farDial = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), new THREE.MeshBasicMaterial({ color: 0xffe6b0, fog: false })); farDial.position.set(BED.x + 2.4, 3.2, -24); world.add(farDial);
  I(b, 'bed', -3.4, 0, -2.4, 0, 1, { rc: { Blanket: 0x2f6fde } });
  I(b, 'nightstand', -1.5, 0, -4.02, 0.03); I(b, 'in_lamp_table', -1.82, 1.0, -4.12, 0.4);
  const clk = addBox(b, [0.3, 0.2, 0.12], [-1.2, 1.1, -3.9], std(0x2a2a2e), [0, -0.35, 0]);
  alarmMats = ['11:29', '11:30'].map(s => new THREE.MeshBasicMaterial({ map: canvasTex(128, 64, (g) => { g.fillStyle = '#100808'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#ff3a28'; g.font = '700 44px Cap'; g.textAlign = 'center'; g.fillText(s, 64, 48); }) }));
  PR.alarm = addBox(clk, [0.24, 0.13, 0.01], [0, 0, 0.065], alarmMats[0]);
  const f = I(b, 'frame', -1.45, 1.3, -4.3, 0.25, 0.22, { rx: -0.12 });
  f.traverse(n => { if (n.isMesh && n.material.name === 'Photo') photoMat = n.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); });
  I(b, 'in_toy_box', -4.6, 0, 1.4, PI / 2 + 0.1); I(b, 'in_poster', -5.44, 3.1, -0.6, PI / 2); I(b, 'in_rug', 0.6, 0, 0.4, 0.12); I(b, 'in_bookshelf_full', -5.12, 0, 3.4, PI / 2);
  I(b, 'in_corkboard', 3.2, 2.6, -4.4, 0, 0.9);
  addBox(b, [0.5, 0.36, 0.01], [3.2, 2.7, -4.33], new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(200, 144, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a62c2'; g.lineWidth = 5;
    g.beginPath(); g.arc(70, 60, 22, 0, 2 * PI); g.stroke(); g.fillStyle = '#e04a2a'; g.font = '900 22px Cap'; g.fillText('BENJI + DAN', 40, 130); g.beginPath(); g.moveTo(120, 30); g.lineTo(120, 100); g.stroke(); }) }), [0, 0, 0.06]); // Benji's drawing
  curtainL = I(b, 'curtain', 0.2, 2.5, -4.3, 0, 1, { rc: { Curtain: 0x3f5fa0 } }); curtainR = I(b, 'curtain', 2.8, 2.5, -4.3, PI, 1, { rc: { Curtain: 0x3f5fa0 } });
  // the blanket over him and his blue sneakers sticking out at the foot of the bed
  PR.blanket = addBox(world, [1.1, 0.3, 1.3], [BED.x - 3.4, 0.98, -2.3], std(0x2f6fde, { roughness: 0.9 }));
  PR.sneakers = [0, 1].map(i => place('shoe', v3(BED.x - 3.55 + i * 0.3, 1.0, -1.68), PI, 1.25, { ShoeUpper: 0x3a6ad8 }, { rx: -PI / 2 }));
  porchLight = new THREE.PointLight(0x9ab4ff, 0, 9, 1.2); porchLight.position.set(BED.x + 1.5, 3.4, -5.6); world.add(porchLight);
}
let curtainL, curtainR, porchLight;
// ---------- the mayor's book: spreads drawn on the 'Page' material (one UV spread) ----------
const BOOK = {};
function bookSpread(kind) {
  if (BOOK[kind]) return BOOK[kind];
  // 'mon0' / 'wed0': the page before the pencil finishes; 'mon1': the first digit (on "two"), 'mon2': the whole number (on "twelve"), no stamp yet
  const key = kind, stg = /\d$/.test(kind) ? +kind.slice(-1) : 3, full = stg === 3; kind = kind.replace(/\d$/, '');
  return BOOK[key] = canvasTex(1024, 720, (g, w, h) => {
    g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(w / 2 - 6, 0, 12, h);
    g.strokeStyle = 'rgba(70,110,170,0.35)'; g.lineWidth = 2; for (let y = 96; y < h - 20; y += 44) { g.beginPath(); g.moveTo(30, y); g.lineTo(w / 2 - 24, y); g.moveTo(w / 2 + 24, y); g.lineTo(w - 30, y); g.stroke(); }
    const ink = '#1a2a4a', red = '#b0201a', R = (s, x, y, sz = 30, col = ink, wt = 800) => { g.fillStyle = col; g.font = `${wt} ${sz}px Cap`; g.fillText(s, x, y); };
    g.textAlign = 'left';
    if (kind === 'morning' || kind === 'week') {
      R(kind === 'week' ? 'STEPS  MON - SUN' : 'MORNING LIST', 40, 62, 38, red, 900);
      const rows = [['MRS. ODELL', [406, 409, 405, 407, 410, 406, 408]], ['T. KAPLAN', [409, 405, 411, 406, 408, 409, 405]], ['R. VOSS', [405, 407, 406, 409, 405, 407, 410]],
        ['BENJI', [408, 411, 407, 409, 406, 410, 408]], ['DANIEL', [408, 411, 407, 409, 406, 410, 408]], ['J. MARSH', [410, 406, 408, 405, 409, 405, 407]], ['A. ROSS', [407, 410, 405, 408, 407, 406, 409]]];
      const cols = kind === 'week' ? 7 : 1;
      rows.forEach(([n, v], i) => {
        const y = 128 + i * 44, hl = n === 'BENJI' || n === 'DANIEL';
        R(n, 40, y, 28, ink, hl ? 900 : 700);
        for (let c = 0; c < cols; c++) R(String(v[c]), (kind === 'week' ? 300 : 340) + c * (kind === 'week' ? 98 : 0), y, hl ? 32 : 28, hl ? '#0a1a3a' : ink, hl ? 900 : 700);
      });
      if (kind === 'week') { g.strokeStyle = 'rgba(200,40,30,0.8)'; g.lineWidth = 4; for (let c = 0; c < 7; c++) { g.beginPath(); g.ellipse(326 + c * 98, 128 + 3.5 * 44 - 10, 40, 44, 0, 0, 2 * PI); g.stroke(); } }
      R('everyone at the line', w / 2 + 50, 128, 26, ink, 600); R('nobody taken', w / 2 + 50, 172, 26, ink, 600);
      if (kind === 'week') { R('MON  MR. PELL  212', w / 2 + 50, 260, 26, red, 800); R('TUE  BAKER  380', w / 2 + 50, 304, 26, red, 800); R('WED  20 | 20  MIRACLE', w / 2 + 50, 348, 26, red, 800); }
    }
    if (kind === 'mon' || kind === 'tue') {
      R(kind === 'mon' ? 'MONDAY' : 'TUESDAY', 40, 62, 40, red, 900);
      R(kind === 'mon' ? 'MR. PELL' : 'BAKER (A. ROSS)', 40, 150, 40); R('steps:', 40, 230, 32, ink, 700); if (stg >= 1) { const n = kind === 'mon' ? '212' : '380'; R(stg === 1 ? n[0] : n, 160, 236, 64, ink, 900); }
      if (kind === 'tue') R('went back for pie', 40, 300, 26, ink, 600);
      if (full) { g.save(); g.translate(w * 0.25, h * 0.8); g.rotate(-0.18); g.strokeStyle = red; g.lineWidth = 9; g.strokeRect(-150, -52, 300, 104); R('TAKEN', -126, 30, 84, red, 900); g.restore(); }
    }
    if (kind === 'wed') {
      R('WEDNESDAY', 40, 62, 40, red, 900); R('PETERS TWINS', 40, 150, 40); R('20  |  20', 40, 236, 64, ink, 900); R('nobody taken', 40, 300, 28, ink, 600);
      if (full) { g.save(); g.translate(w * 0.27, h * 0.66); g.rotate(-0.08); R('MIRACLE?', -190, 20, 78, red, 900); g.strokeStyle = red; g.lineWidth = 6; g.beginPath(); g.ellipse(-10, -6, 230, 74, 0, 0, 2 * PI); g.stroke(); g.beginPath(); g.ellipse(-6, -4, 244, 84, 0.03, 0, 2 * PI); g.stroke(); g.restore(); }
      // the sketch: the pole, a dashed circle through two stick figures back to back
      const cx = w * 0.75, cy = h * 0.7; g.strokeStyle = ink; g.lineWidth = 5; g.fillStyle = ink; g.beginPath(); g.arc(cx, cy, 10, 0, 2 * PI); g.fill();
      g.setLineDash([14, 12]); g.beginPath(); g.arc(cx, cy, 110, 0, 2 * PI); g.stroke(); g.setLineDash([]);
      for (const s of [-1, 1]) { const x = cx - 110 + s * 14, y = cy; g.beginPath(); g.arc(x, y - 40, 11, 0, 2 * PI); g.stroke(); g.beginPath(); g.moveTo(x, y - 29); g.lineTo(x, y + 12); g.lineTo(x - 10 * s, y + 38); g.moveTo(x, y + 12); g.lineTo(x + 6 * s, y + 38); g.stroke(); }
    }
  });
}
function showBook(kind, pos, rot = [0, 0, 0], s = 1) {
  PR.book.visible = true; PR.book.position.copy(pos); PR.book.rotation.set(rot[0], rot[1], rot[2]); PR.book.scale.setScalar(s);
  if (PR.pageMat && PR.pageMat.map !== bookSpread(kind)) { PR.pageMat.map = bookSpread(kind); PR.pageMat.map.flipY = false; PR.pageMat.map.needsUpdate = true; PR.pageMat.color.set(0xffffff); PR.pageMat.needsUpdate = true; }
}



// ---------- the cast of "Closest" ----------
// dan = Daniel (av2_daniel, always the hero), ben = Benji (av2_friend), mayor, mom; pell = Mr. Pell (crowd_15), baker (crowd_10 + hat),
// twinA / twinB = the Peters twins (crowd_38 twice). Townsfolk: 'c' + their crowd number (c25 = av_crowd_25 ...).
const AVN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 39, 40, 41, 42, 43, 44, 45];
const crowdAv = n => 'av_crowd_' + String(n).padStart(2, '0');
const KIDS = [9, 31, 17, 24, 1, 7, 33];
// the nightly race (24 runners), the row at the town limit (30), the final ring (30; Pell, the baker and crowd_25 are gone)
const RACE = [4, 6, 22, 9, 13, 19, 2, 11, 7, 28, 16, 31, 34, 0, 21, 12, 29, 3, 24, 14, 40, 5, 33, 26];
const ROW = [4, 6, 22, 9, 13, 19, 2, 11, 7, 28, 16, 31, 34, 0, 21, 12, 29, 3, 24, 14, 40, 5, 33, 26, 18, 36, 20, 30, 23, 44];
const RING = [4, 6, 22, 9, 13, 19, 2, 11, 7, 28, 16, 31, 34, 0, 21, 12, 29, 3, 24, 14, 40, 5, 33, 26, 18, 36, 20, 30, 23, 44];
function buildCast() {
  makeChar('dan', { av: 'av2_daniel' });
  makeChar('ben', { av: 'av2_friend' });
  makeChar('mayor', { av: 'av2_mayor', fmap: { smile: 'f_c_grin', happy: 'f_c_grin' } });
  makeChar('mom', { av: 'av2_mom' });
  makeChar('pell', { av: crowdAv(15) }); makeChar('baker', { av: crowdAv(10) });
  makeChar('twinA', { av: crowdAv(38) }); makeChar('twinB', { av: crowdAv(38) });
  for (const n of AVN) makeChar('c' + n, { av: crowdAv(n) });
  DOG0 = dog = buildDog(); PET = buildDog(0.62, { Fur: '#3b3734', FurDark: '#221f1d', FurLight: '#f4f1ea', Collar: '#3a78d8' }); PET.visible = false;
  // the baker's white hat (head-joint studs)
  const hat = new THREE.Group(), wm = std(0xf8f6f0, { roughness: 0.8 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.7, 16), wm); band.position.y = 1.15; hat.add(band);
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.82, 16, 10), wm); puff.scale.set(1, 0.62, 1); puff.position.y = 1.75; hat.add(puff);
  hat.traverse(n => { if (n.isMesh) n.castShadow = true; }); CH.baker.P.Head.add(hat);
  // Benji's cast (left leg, joint studs): from line 22c to the end
  const sc = CH.ben.sc; PR.cast = place('cl_cast', v3(0, 0, 0), 0, 1 / sc, null, { parent: CH.ben.P.LegL, shadow: true });
  PR.cast.position.set(0, 0, 0); PR.cast.scale.set(1.12 / sc, 1.02 / sc, 1.12 / sc);
}
// sitting on the ground: the 'sit' clip keeps the hips at standing height, so the body is lowered by 1.5 studs
const sitY = id => -0.6 * CH[id].sc / AV_SCALE;



// ---------- shots: one per narration line (docs/shotlist.md). Every action is keyed to a WORD of its line (wd / lineWordTime) ----------
const Z0 = v3(0, 0, 0);
function shoot(t) { cam(Z0, Z0, Z0, Z0, 0, 50, 0, t); }
const faceTo = (from, to) => face2(from, to) + PI; // heading that makes a character face `to`
const RY_E = -PI / 2, RY_W = PI / 2, RY_N = PI, RY_S = 0; // facing +X / -X / +Z / -Z
function setLook(name, focus) {
  look(name, focus);
  const nt = !!curLook.night && !curLook.indoor;
  CLK.face.emissiveIntensity = nt ? 0.75 : 0; dialHalo.visible = nt; porchBulb.material.emissiveIntensity = nt ? 2.4 : 0;
}
function limitLight(k = 1) { warm.position.set(149.6, 3.2, 6.4); warm.intensity = 16 * k; warm.distance = 16; warm.color.set(0xffa860); }
function sqLight(k = 1) { warm.position.set(-17, 6.6, 0.9); warm.intensity = 10 * k; warm.distance = 22; warm.color.set(0xffc27a); } // the dial's glow on the square
function bulb(k = 1) { prac.position.set(8.2, 2.7, 8.9); prac.intensity = 5 * k; prac.distance = 8; } // Daniel's front porch bulb
// bell strikes per line (word, occurrence): every one of them is on screen (docs/shotlist.md 3.1)
const BELLS = { 0: [['midnight']], 35: [['midnight'], ['hand'], ['between']], 36: [['it', 0], ['benji'], ['it', 1], ['me']], 37: [['takes'], ['closest']], 38: [['and'], ['one']], 39: [['twelfth']], 44: [['clock']] };
const BT = i => (BELLS[i] || []).map(([w, n]) => wd(w, n || 0, 0.5));
// hand position (end of the arm) of a posed character, world
function handPos(id, side = 'R') { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P['Arm' + side].localToWorld(v3(0, -1.85, 0)); }
// a runner from a toward b at v units/s, T seconds after setting off
function runner(id, a, b, T, v, o = {}) { const L = a.distanceTo(b); return walk(id, a, b, clamp(T * v / L), T, { speed: 14, ...o }); }
// the nightly race east along the street
function race(t, o = {}) {
  RACE.forEach((n, j) => {
    if ((o.except || []).includes(n) || (o.thin && j % o.thin)) return;
    const x0 = (o.x0 ?? 4) + hash(j, 1) * (o.spread ?? 30), z0 = 2.3 + hash(j, 2) * (o.zw ?? 4.6), v = (o.v ?? 3.6) + hash(j, 4) * 1.4, y = gy(x0, z0);
    if (j === 5) { // the dog owner jogs at the piggyback's pace, in the near lane just ahead of the two
      const ax = (o.x0 ?? 4) + 0.55 * (o.spread ?? 30) - 2.0; runner('c' + n, v3(ax, gy(ax, 3.1), 3.1), v3(ax + 90, gy(ax, 3.1), 3.1), t + (o.t0 || 0), 3.5, { face: 'worried' }); return;
    }
    const kid = KIDS.includes(n), slow = !kid && j % 7 === 3; // kids sprint ahead, a few older folk jog behind
    runner('c' + n, v3(x0, y, z0), v3(x0 + 90, y, z0 + (hash(j, 6) - 0.5) * 1.2), t + (o.t0 || 0), kid ? v + 0.9 : slow ? v * 0.6 : v,
      { face: kid ? 'happy' : (hash(j, 8) > 0.5 ? 'worried' : 'normal'), amp: slow ? 0.8 : undefined, headX: slow ? 0.15 : 0 });
  });
  // one family brings their dog: a small black-and-white terrier galloping beside its owner on a short leash
  const jo = 5, on = RACE[jo];
  if (!o.noPet && !(o.except || []).includes(on) && !(o.thin && jo % o.thin) && CH['c' + on].g.visible) {
    const ow = CH['c' + on].g.position, dp = v3(ow.x + 0.8, 0, ow.z - 0.5);
    dogPose(dp, PI / 2, { d: PET, t: t + 0.3, gait: 2 }); PET.updateMatrixWorld(true);
    const col = PET.collar ? PET.collar.getWorldPosition(v3(0, 0, 0)) : dp.clone().add(v3(0, 0.4, 0));
    leash(1, ropePts(handPos('c' + on, 'L'), col, 1.15, 10), 0.022);
  }
}
// the town waiting inside the line at the town limit, facing back toward the town (they watch for the hand)
function limitRow(t, o = {}) {
  const ex = o.except || [];
  ROW.forEach((n, k) => {
    if (ex.includes(n)) return;
    const z = -6.2 + k * 0.72 + (hash(k, 3) - 0.5) * 0.2; if (o.gap && Math.abs(z - o.gap[0]) < o.gap[1]) return;
    const x = 148.75 + (hash(k, 5) - 0.5) * 0.4 - (k % 2) * 0.6, id = 'c' + n, ry = RY_W + (hash(k, 7) - 0.5) * 0.5;
    if (o.sit) S(id, v3(x, sitY(id), z), ry, { t: t + k, sit: true, calm: true, face: o.face || ['normal', 'worried', 'sad', 'happy'][k % 4], lookAt: o.lookAt, lookW: 0.6 });
    else S(id, v3(x, 0, z), ry, { t: t + k, face: o.face || (k % 3 ? 'worried' : 'normal'), look: hash(k, 2) > 0.75 ? 0.4 : 0, lookAt: o.lookAt, lookW: 0.7 });
  });
}
// Benji carries Daniel on his back, heads together (pose rig 'piggy'); carrier / rider can be swapped (line 25)
function piggy(pos, ry, o = {}) {
  const cr = o.carrier || 'ben', rd = o.rider || 'dan', t = o.t || 0;
  const co = { t, face: o.cf || 'grin', carry: o.carry ?? 1, lookAt: o.clook, lookW: 0.7, ...(o.co || {}) };
  if (o.dist !== undefined) Object.assign(co, { walk: t * 9, dist: o.dist, run: !!o.run, amp: o.run ? 1 : 0.75 });
  const c = S(cr, pos, ry, co);
  const hc = c.sc / AV_SCALE, hr = CH[rd].sc / AV_SCALE, dy = c.g.position.y - pos.y;
  const off = v3(o.dx ?? 0.2, 0.8 * hc + 0.4 - 0.8 * hr + dy, 0.38).applyAxisAngle(v3(0, 1, 0), ry);
  S(rd, pos.clone().add(off), ry, { t: t + 1, face: o.rf || 'happy', ride: 1, calm: true, headX: o.rheadX ?? -0.05, lookAt: o.rlook, lookW: 0.8,
    rideSwing: o.dist !== undefined ? 1 : 0, rideT: o.dist !== undefined ? o.dist * 2.2 : 0, ...(o.ro || {}) });
}
// the climax rig: the two kids at the pole, the leash tied by its middle (5 bands each side)
const KB = v3(-17.2, 0.95, 2.8), KD = v3(-16.8, 0.95, 2.8);
function poleKids(t, o = {}) {
  const bp = v3(B5.x, sitY('ben'), B5.z), dp = v3(D5.x, sitY('dan'), D5.z);
  S('ben', bp, RY_E, { t, sit: true, hold: 0.55, face: o.bf || 'normal', lookAt: o.blook, lookW: 0.9, calm: true });
  if (o.dan !== false) S('dan', dp, RY_W, { t: t + 2, sit: true, hold: 0.55, face: o.df || 'normal', lookAt: o.dlook, lookW: 0.9, calm: true });
  PR.cast.visible = true;
  const hb = handPos('ben'), hd = o.dan !== false ? handPos('dan') : null;
  const pts = ropePts(hb, KB, 2.05, 8); if (hd) pts.push(...ropePts(KD, hd, 2.05, 8)); else pts.push(...ropePts(KD, KD.clone().add(v3(0.3, -0.9, -0.2)), 1.2, 6));
  leash(0, pts);
}
function knot() { PR.knot.visible = true; }
// write the camera by hand (shots whose framing follows something that moves)
function camAt(p, l, fov = 45, roll = 0) { camera.up.set(0, 1, 0); camera.position.copy(p); camera.lookAt(l); camera.rotateZ(roll * PI / 180); camera.fov = fov; camera.updateProjectionMatrix(); }
// the cold-open townsfolk standing at different distances from the pole (crowd_25 is the nearest)
const TOP0 = [[25, -11, 3.6], [6, -23.5, 6.4], [13, -10.0, 6.6], [22, -25.0, 1.8], [4, -9.2, 0.2], [19, -21.5, -2.6], [28, -6.0, 1.2], [16, -27.5, 8.4]]; // the man (25) is the closest: 6 steps; the rest 7.4-8.2 (inside the top-down)
// crowd-taken man of the cold open
const MAN = v3(-11, 0, 3.6);
const SHOTS = [
  /*0 In this town, at midnight, the clock in the square takes whoever is closest to it.*/ (u, t) => {
    setLook('night', v3(-12, 0, 3)); sqLight(0.8);
    clockJump(11, 59, wd('midnight', 0, 0.25), t); bellSwing(BT(0), t);
    TOP0.forEach(([n, x, z], j) => { const p = v3(x, gy(x, z), z); S('c' + n, p, faceTo(p, C), { t: t + j * 0.7, calm: true, face: n === 25 ? 'normal' : 'worried', lookAt: v3(-17, 8, 2.8), lookW: 0.5 }); });
    if (tagIs('top')) { CUR.fill = 2.2; const tc = wd('closest', 0, 0.85); prac.position.set(-11, 2.4, 3.6); prac.distance = 5; prac.intensity = 14 * ease(seg(t, tc - 0.15, tc + 0.2)); }
    shoot(t);
  },
  /*1 Its hand bends down and grabs one person.*/ (u, t) => {
    setLook('night', v3(-13, 0, 3)); sqLight(0.8); setClock(12, 0);
    const tH = wd('hand', 0, 0.15), tG = wd('grabs', 0, 0.5), tO = wd('one', 0, 0.7);
    const lift = 9 * ease(seg(t, tO + 0.12, CUR.d + 0.9)), to = v3(MAN.x, 1.5 + lift, MAN.z);
    arm({ to, ext: seg(t, tH - 0.05, tG + 0.1), open: 1 - 0.85 * seg(t, tO - 0.05, tO + 0.1) });
    if (tagIs('man')) CUR.fill = 1.6; // his face reads under the claw
    S('c25', v3(MAN.x, lift, MAN.z), faceTo(MAN, C) + 0.5, { t, face: t < tG - 0.35 ? 'normal' : t < tO + 0.35 ? 'shock' : 'blank', act: [[tG - 0.55, 'whoa', { hold: 0.7 }]],
      lookAt: v3(-12.5, 7, 3), lookW: seg(t, tG - 0.7, tG - 0.2), float: lift > 0.02 ? 0.0001 : 0 });
    shoot(t);
  },
  /*2 Nobody it takes ever comes back.*/ (u, t) => {
    setLook('night', v3(-12, 0, 3)); sqLight(0.6);
    const tE = wd('ever', 0, 0.5), y = 10.5 + 24 * ease(seg(t, 0, tE)), ext = 1 - seg(t, 0.5, tE + 0.05);
    arm({ to: v3(MAN.x, y, MAN.z), ext, open: 0.15 + 0.85 * seg(t, 0.45, 0.75) });
    if (y < 24) S('c25', v3(MAN.x, y - 1.5, MAN.z), faceTo(MAN, C) + 0.5, { t: t + 3, face: 'blank', float: 0.0001 });
    setClock(12, 0);
    PR.shoe.visible = true; PR.shoe.position.set(MAN.x + 0.1, 0.07, MAN.z + 0.15); PR.shoe.rotation.set(0, 0.7, 1.45 + 0.22 * Math.sin(t * 9) * Math.exp(-t * 1.2));
    for (const [n, x, z] of [[13, -3.6, 9.2], [22, 3.0, 9.3]]) S('c' + n, v3(x, 0.45, z), RY_S, { t, face: 'worried', calm: true }); // faces peeking out of doors far behind
    shoot(t);
  },
  /*3 Leave town, and it comes for you first.*/ (u, t) => {
    setLook('night', v3(148, 0, 4));
    const tT = wd('town', 0, 0.2), tC = wd('comes', 0, 0.55), tF = wd('first', 0, 0.85);
    limitRow(t, { except: [14, 19, 4, 27], lookAt: v3(150, 1, 3.6) });
    const cross = ease(seg(t, tT - 0.55, tT + 0.12)), pulled = ease(seg(t, tF - 0.05, tF + 0.35));
    const x14 = lerp(lerp(149.0, 150.45, cross), 147.5, pulled), p14 = v3(x14, 0, 3.6);
    if (t < tF) S('c14', p14, RY_E, { t, walk: cross * 6, dist: cross * 1.45, sneak: true, amp: 0.5, face: t > tC ? 'scared' : 'normal', headY: t > tC - 0.2 ? 0.8 * seg(t, tC - 0.2, tC + 0.2) : 0 });
    else S('c14', p14, RY_E, { t, fall: 1, face: 'shock' });
    [[19, 148.9, 2.9], [4, 148.6, 4.4], [27, 148.2, 3.7]].forEach(([n, x, z], j) => { const p = v3(x + 0.9 * seg(t, tF - 0.4, tF) - 0.9 * pulled, 0, z);
      S('c' + n, p, RY_E, { t: t + j, face: 'shock', reach: seg(t, tF - 0.45, tF - 0.1), lookAt: v3(x14, 1.3, 3.6) }); });
    const dive = ease(seg(t, tC - 0.04, tF + 0.1)), back = seg(t, tF + 0.35, CUR.d);
    const to = v3(lerp(138, 150.4, dive) - 3 * back, lerp(16, 1.9, dive) + 9 * back * back, 3.6);
    if (t > tC - 0.04) arm({ to, ext: 1, open: 1, apex: 33 });
    warm.position.set(150.5, 3.5, 4.5); warm.intensity = 14; warm.distance = 16; warm.color.set(0xffa860);
    shoot(t);
  },
  /*4 So at 11:30, the whole town runs to the edge.*/ (u, t) => {
    setLook('night', v3(18, 0, 4)); sqLight(0.7);
    clockJump(11, 29, wd('1130', 0, 0.25), t);
    if (tagIs('race')) {
      CUR.noShadow = true; // frame budget: the moon shadow of 26 runners costs ~0.3 s a frame
      race(t, { x0: 7, spread: 16 });
      piggy(v3(15 + 3.4 * t, 0, 4.1), RY_E, { t, dist: 3.4 * t, run: true, cf: 'grin', rf: 'worried' });
    }
    shoot(t);
  },
  /*5 Houses near the square cost one dollar, and they're still empty.*/ (u, t) => {
    setLook('day', v3(-8, 0, 6)); setClock(2, 15);
    if (tagIs('high')) race(-3, { x0: 18, spread: 26, v: 0.6 }); // the lived-in end of the street: people out in the sun
    shoot(t);
  },
  /*6 We sleep in our sneakers.*/ (u, t) => {
    look('indoor', BED); warm.position.copy(BL(-1.8, 1.9, -3.6)); warm.intensity = 1.6; porchLight.intensity = 3.5; curtains(0.35);
    const tS = wd('in', 0, 0.45), on = t > tS; // the alarm goes off on 'in' (in frame, by his head); the cut to the sneakers lands on 'sneakers'
    PR.alarm.material = alarmMats[on ? 1 : 0]; PR.blanket.visible = true; PR.sneakers.forEach((s, i) => { s.visible = true; s.rotation.set(-PI / 2 + (on ? 0.25 * Math.sin((t - tS) * 18 + i) * Math.exp(-(t - tS) * 3) : 0), PI, 0); });
    S('dan', BL(-3.4, 1.0, -2.05), 0, { t, lie: true, face: on ? 'shock' : 'closed', calm: true });
    CH.dan.g.rotation.set(PI / 2, PI, 0); // on his back, face up, head on the pillow (-Z); his sneakers stick out at the foot
    shoot(t);
  },
  /*7 Every morning, the mayor writes everyone's steps from the clock pole in his book.*/ (u, t) => {
    setLook('morning', v3(-19, 0, 3)); setClock(7, 0); PR.pigeons.visible = true; CUR.fill = 1.6;
    const tM = wd('mayor', 0, 0.25), tS = wd('steps', 0, 0.55), tB = wd('book', 0, 0.9);
    const steps = 9, x0 = -17.85, x1 = x0 - steps * STEP, k = seg(t, tM - 0.1, tB - 0.2), mp = v3(lerp(x0, x1, k), 0, 2.85);
    if (tagIs('wide')) S('mayor', v3(x0 - 0.1, 0, 2.85), RY_W, { t, hold: 0.7, headX: 0.35, face: 'normal' });
    else if (tagIs('heel')) S('mayor', v3(x0 - 0.05, 0, 2.85), RY_W, { t, walk: 0, hold: 0.7, headX: 0.45, face: 'f_c_talk', act: [[0, 'walk', { rate: 0.0001, off: 0.12 }]] });
    else S('mayor', mp, RY_W, { t, walk: k * 9, dist: k * steps * STEP, amp: 0.38, hold: 0.7, headX: 0.45, face: 'f_c_talk', talk: tagIs('walk') ? 0.3 : 0 });
    const m = CH.mayor; m.g.updateMatrixWorld(true);
    const bp = m.g.position.clone().add(v3(-0.6, 1.15, 0.05));
    if (tagIs('book')) { showBook('morning', bp, [0.6, PI / 2, 0]); PR.pencil.visible = true; PR.pencil.position.copy(bp).add(v3(0.05, 0.12, -0.2 + 0.05 * Math.sin(t * 22))); PR.pencil.rotation.set(0.5, 0, 0.6); }
    else showBook('morning', bp, [0.6, PI / 2, 0], 0.8);
    shoot(t);
  },
  /*8 I'm Daniel, the slowest kid in town.*/ (u, t) => {
    setLook('day', v3(8, 0, 6));
    if (tagIs('port')) S('dan', v3(8, 0.16, 6.75), RY_S + 0.1, { t, face: t > wd('daniel', 0, 0.4) ? 'happy' : 'normal', talk: 0.6, act: [[0.1, 'hello', { w: 0.8, upper: 'T', hold: 0.9 }]] });
    else {
      const T = t - subT('kids');
      [9, 31, 24, 17].forEach((n, j) => runner('c' + n, v3(10 + j * 1.3, 0.16, 6.55 + (j % 2) * 0.5), v3(-30, 0.16, 6.6), T, 5.2 + j * 0.2, { face: 'happy', act: n === 31 && T > 0.6 ? [[0.6, 'laugh', { upper: true }]] : undefined }));
      runner('dan', v3(14.5, 0.16, 6.7), v3(-20, 0.16, 6.7), T, 1.6, { face: t > wd('town', 0, 0.85) ? 'sad' : 'worried', amp: 1.15 });
    }
    shoot(t);
  },
  /*9 Even our dog Biscuit is faster, and he's on a leash.*/ (u, t) => {
    setLook('day', BP); PR.bikeLean.visible = false;
    const tB = wd('faster', 0, 0.5), tL = wd('leash', 0, 0.9);
    let phi;
    if (tagIs('jog')) { phi = -2.3 + 1.9 * t; walk('dan', v3(15.2, 0, 8.6), v3(21, 0, 8.6), u * 1.2, t, { speed: 14, amp: 1.1, face: 'worried' }); }
    else if (tagIs('dog')) { phi = 0.15 * PI + 2.3 * (t - subT('dog')); }
    else { const T = t - subT('arc'); phi = -0.9 + 2.6 * T * Math.exp(-T * 0.5); S('dan', v3(16.3, 0, 9.3), RY_E + 0.4, { t, act: [[0, 'idle']], headX: 0.3, face: 'happy', lookAt: dog.position, lookW: 0.6 }); }
    const p = dogCircle(phi, LEASH_L - 0.3, { t, gait: 2, bark: tB });
    leash(0, ropePts(postRing(), dogCollar(), LEASH_L));
    shoot(t);
  },
  /*10 His leash is exactly ten steps long.*/ (u, t) => {
    setLook('day', BP);
    if (tagIs('clip')) { dogPose(v3(23.05, 0, 12.15), RY_W - 0.2, { t, lie: true }); leash(0, ropePts(postRing(), dogCollar(), LEASH_L)); }
    else {
      const tL = wd('long', 0, 0.9), T0 = subT('count'), k = seg(t, T0, tL), A = v3(19.1, 0, 11.1); // beside the leash: the bands and the dog stay in view
      walk('dan', A, A.clone().add(v3(10 * STEP, 0, 0)), k, t, { speed: 6, amp: 0.4, headX: 0.5, face: 'normal', armsUp: 0.18 });
      dogPose(v3(23.3, 0, 12.0), RY_W, { t, lie: true });
      leash(0, ropePts(postRing(), v3(23.12, 0.04, 12.0), LEASH_L));
    }
    shoot(t);
  },
  /*11 All day, he runs the same circle around the porch post.*/ (u, t) => {
    setLook('day', BP);
    const phi = 0.6 + 0.95 * t; dogCircle(phi, LEASH_L - 0.25, { t, gait: 1 });
    leash(0, ropePts(postRing(), dogCollar(), LEASH_L));
    S('dan', v3(14.5, 0.45 + sitY('dan'), 11.2), RY_E, { t, sit: true, face: 'normal', lookAt: dog.position, lookW: 0.8, act: [[0, 'eat', { upper: true, loop: [0.4, 2.2] }]] });
    shoot(t);
  },
  /*12 Since we were six, my best friend Benji has carried me on his back every night.*/ (u, t) => {
    if (tagIs('photo')) { look('indoor', BED); warm.position.copy(BL(-1.8, 1.9, -3.6)); warm.intensity = 2.6; shoot(t); return; }
    setLook('night', v3(10, 0, 5)); bulb(0.8);
    if (tagIs('gate')) {
      S('ben', v3(8.25, 0.16, 6.45), RY_S, { t, face: 'grin', act: [[0, 'crouch', { w: 0.7 }]], point: 0, talk: 0.5, headY: 0.4 });
      S('dan', v3(8.05, 0.16, 7.25), RY_S, { t, face: 'happy', reach: 0.4 * seg(t, subT('gate') + 0.3, subT('gate') + 0.8) });
    } else {
      const T = t - subT('run') + 1.5;
      CUR.noShadow = true;
      race(T, { x0: -6, spread: 26 });
      piggy(v3(-2 + 3.5 * T, 0, 3.9), RY_E, { t: T, dist: 3.5 * T, run: true, cf: 'grin', rf: 'happy' });
    }
    shoot(t);
  },
  /*13 Even at the edge of town, he never puts me down.*/ (u, t) => {
    setLook('night', v3(148, 0, 4)); limitLight();
    limitRow(t, { sit: true, gap: [3.95, 0.7] });
    S('c16', v3(147.6, sitY('c16'), 6.2), RY_W - 0.6, { t, sit: true, face: 'happy', act: [[0, 'hold', { upper: true }]] });
    const hitch = t > wd('down', 0, 0.9) ? 0.08 * Math.sin(clamp((t - wd('down', 0, 0.9)) / 0.3) * PI) : 0;
    piggy(v3(148.3, hitch, 3.95), RY_E, { t, cf: 'grin', rf: 'happy', co: { act: [[0, 'idle']] } });
    shoot(t);
  },
  /*14 "Promise you'll never leave me behind," I said.*/ (u, t) => {
    setLook('night', v3(148, 0, 4)); limitLight();
    limitRow(t, { sit: true, gap: [3.95, 0.7] });
    const tB = wd('behind', 0, 0.6);
    piggy(v3(148.3, 0, 3.95), RY_E, { t, cf: 'normal', rf: t > tB ? 'worried' : 'talk', clook: t > 0.3 ? 'near' : undefined, rheadX: t > tB && t < wd('said', 0, 0.85) ? 0.3 : 0 });
    shoot(t);
  },
  /*15 "Never," he said. "Wherever you are, I'm right there."*/ (u, t) => {
    setLook('night', v3(148, 0, 4)); limitLight();
    limitRow(t, { sit: true, gap: [3.95, 0.7] });
    piggy(v3(148.3, 0, 3.95), RY_E, { t, cf: t > wd('said', 0, 0.35) ? 'grin' : 'talk', rf: 'happy', co: { talk: 0.7 }, clook: 'near' });
    shoot(t);
  },
  /*16 Benji reads the mayor's book like it's a comic.*/ (u, t) => {
    setLook('morning', v3(-17, 0, 9)); CUR.fill = 1.4; prac.position.set(-17, 2.5, 8); prac.intensity = 5; prac.distance = 6;
    const tC = wd('comic', 0, 0.8);
    S('ben', v3(-17.4, 0.96 + sitY('ben'), 10.4), RY_S + 0.1, { t, sit: true, hold: 0.75, headX: 0.4, face: 'grin', act: t > tC - 0.1 ? [[tC - 0.1, 'laugh', { upper: true }]] : undefined });
    S('mayor', v3(-15.6, 0, 9.3), RY_S - 0.9, { t, face: 'f_c_sus', lookAt: v3(-17.4, 1.5, 10.2), lookW: 0.8, act: [[0, 'hold', { only: ['ArmL', 'ArmR'], w: 0.0 }]] });
    S('dan', v3(-18.4, 0.96 + sitY('dan'), 10.4), RY_S - 0.2, { t: t + 2, sit: true, face: 'normal', lookAt: v3(-17.4, 1.5, 9.95), lookW: 0.6 });
    showBook('morning', v3(-17.4, 1.48, 9.95), [0.6, 0.1, 0], 0.85);
    shoot(t);
  },
  /*17 Monday, it took Mr. Pell and his walker. Two hundred twelve steps.*/ (u, t) => {
    const tT = wd('took', 0, 0.2), tW = wd('walker', 0, 0.45), tTwo = wd('two', 0, 0.55), tS = wd('steps', 1, 0.95);
    if (tagIs('book')) {
      setLook('morning', C);
      const tTw = wd('twelve', 0, 0.8), s = t > tS ? 'mon' : t > tTw + 0.05 ? 'mon2' : t > tTwo + 0.05 ? 'mon1' : 'mon0'; showBook(s, v3(-17, 0.05, 1.6), [0, 0, 0], 1.0); // the digits land on the words
      PR.pencil.visible = t < tS; PR.pencil.position.set(-17.12 + 0.05 * Math.sin(t * 18), 0.16, 1.62 + 0.04 * Math.cos(t * 13)); PR.pencil.rotation.set(0.7, 0.4, 0);
      shoot(t); return;
    }
    setLook('night', v3(70, 0, 4)); setClock(12, 0);
    // Mr. Pell is too slow: walker hop (lift it, set it 0.12 ahead), then two shuffling steps up to it; he stops dead on "took"
    const lift = 12 * ease(seg(t, tW + 0.1, tTwo + 0.4)), y = lift, HP = 0.85, tm = Math.min(t, tT), hn = Math.floor(tm / HP), hf = (tm - hn * HP) / HP;
    const wx = 69.6 + 0.5 + 0.12 * (hn + ease(seg(hf, 0, 0.3))), px = 69.6 + 0.12 * (hn + ease(seg(hf, 0.35, 1))), P0 = v3(px, 0, 4.0);
    const hop = t < tT ? 0.05 * Math.sin(PI * seg(hf, 0, 0.3)) : 0;
    S('pell', v3(P0.x, y, P0.z), RY_E, { t, walk: tm * 3, dist: (px - 69.6) * 1.6, amp: 0.3, walker: t > tW + 0.3 ? 0.7 : 1, face: t > tT ? (t > tW + 0.3 ? 'blank' : 'scared') : 'worried',
      headX: t > tT && t < tW ? -0.55 : 0, float: lift > 0.02 ? 0.0001 : 0 });
    PR.walker.visible = true; PR.walker.position.set(lift > 0 ? P0.x + 0.5 : wx, y + hop + (lift > 0 ? 0.25 : 0), P0.z); PR.walker.rotation.set(0, PI / 2, lift > 0 ? 0.18 * Math.sin(t * 5) : 0);
    const dive = ease(seg(t, tT - 0.35, tW - 0.05)), to = v3(lerp(58, P0.x + 0.1, dive), lerp(26, 1.75, dive) + lift, P0.z);
    if (t > tT - 0.35) arm({ to, ext: 1, open: 1 - 0.85 * seg(t, tW - 0.06, tW + 0.08) });
    shoot(t);
  },
  /*18 Tuesday, the baker, who went back for a pie. Three hundred eighty steps.*/ (u, t) => {
    const tW = wd('who', 0, 0.2), tWe = wd('went', 0, 0.35), tP = wd('pie', 0, 0.55), tTh = wd('three', 0, 0.65), tE = wd('eighty', 0, 0.8);
    if (tagIs('chalk')) { setLook('morning', v3(139, 0, 4)); PR.chalk380.visible = true; PR.pie.visible = true; PR.pie.position.set(138.55, 0.11, 4.2); PR.pie.rotation.set(PI, 0.4, 0);
      S('mayor', v3(139.6, 0, 4.9), RY_W + 0.3, { t, face: 'normal', headX: 0.5 }); shoot(t); return; }
    setLook('night', v3(144, 0, 4)); limitLight();
    if (tagIs('row')) {
      limitRow(t, { except: [22, 16, 10], lookAt: v3(148.6, 1.5, 2.6) });
      const turn = seg(t, tW - 0.35, tW);
      if (t < tW) S('baker', v3(148.6, 0, 2.6), RY_W + turn * PI * 0.9, { t, face: 'normal', act: [[0.2, 'confused', { upper: 'T', w: 0.8 }]] });
      else runner('baker', v3(148.6, 0, 2.6), v3(120, 0, 3.6), t - tW, 3.4, { face: 'grin' });
      [[22, 148.9, 1.6], [16, 148.3, 3.6]].forEach(([n, x, z], j) => S('c' + n, v3(x, 0, z), RY_W - 0.3, { t, face: 'shock', point: seg(t, tW, tW + 0.25), lookAt: CH.baker.g.position }));
    } else {
      // he runs back east with the pie, 11 units short of the line; the claw drops behind him
      const T = t - subT('pie'), bx = 136.2 + 2.6 * Math.min(T, tTh - subT('pie')), lift = 14 * ease(seg(t, tTh + 0.12, CUR.d + 0.6));
      const pb = v3(bx, lift, 4.2);
      if (lift < 0.02) runner('baker', v3(136.2, 0, 4.2), v3(160, 0, 4.2), T, 2.6, { face: t > tTh ? 'shock' : 'grin', reach: 0.78, headX: -0.15, act: [[0, 'run', { only: ['Torso'], w: 0 }]] });
      else S('baker', pb, RY_E, { t, face: 'blank', float: 0.0001, hold: 0.3 });
      // the pie: held high, then it tumbles and lands face down (the splat on "eighty")
      PR.pie.visible = true;
      if (t < tTh + 0.1) { CH.baker.g.updateMatrixWorld(true); const h = handPos('baker').lerp(handPos('baker', 'L'), 0.5); PR.pie.position.copy(h).add(v3(0, 0.12, 0)); PR.pie.rotation.set(0, 0, 0); }
      else { const k = seg(t, tTh + 0.1, tE); PR.pie.position.set(bx + 0.3 + 0.4 * k, Math.max(0.11, 1.6 * (1 - k) + 0.6 * Math.sin(k * PI)), 4.2); PR.pie.rotation.set(PI * ease(k), 0.4, 0); }
      const dive = ease(seg(t, tTh - 0.45, tTh + 0.05)), to = v3(lerp(122, bx + 0.05, dive), lerp(24, 1.75, dive) + lift, 4.2);
      if (t > tTh - 0.45) arm({ to, ext: 1, open: 1 - 0.85 * seg(t, tTh - 0.02, tTh + 0.12), apex: 32 });
      if (tagIs('wide')) limitRow(t, { except: [10], lookAt: v3(139, 2, 4.2), face: 'scared' }); if (tagIs('chalk')) CUR.fill = 2.4;
    }
    shoot(t);
  },
  /*19 Wednesday, the Peters twins woke up on the square, back to back, untouched.*/ (u, t) => {
    setLook('fog', v3(-22, 0, 3)); setClock(6, 40); PR.pigeons.visible = true;
    const tW = wd('woke', 0, 0.3), up = seg(t, tW - 0.1, tW + 0.4), TW = v3(-25.2, 0, 2.8);
    if (t < tW) { S('twinA', TW.clone().add(v3(0, 0.22, -0.22)), RY_N, { t, lie: true, face: 'closed', calm: true }); CH.twinA.g.rotation.set(0, PI / 2, PI / 2); CH.twinA.g.position.set(TW.x - 0.0, 0.42, TW.z - 0.22);
      S('twinB', TW.clone(), RY_S, { t, lie: true, face: 'closed', calm: true }); CH.twinB.g.rotation.set(0, PI / 2, -PI / 2); CH.twinB.g.position.set(TW.x, 0.42, TW.z + 0.22); }
    else {
      // both sit up at the same instant (rolling up off their sides, still back to back), then look round in mirror sync
      const f = t > wd('back', 0, 0.6) ? 'shock' : t > tW + 0.3 ? 'f_c_shock' : 'closed', r = 1.4 * (1 - ease(up)), tl = Math.max(0, t - tW - 0.35);
      const a = S('twinA', v3(TW.x, sitY('twinA') + 0.25 * Math.sin(r), TW.z - 0.27), RY_S, { t: tl, sit: true, face: f, look: up >= 1 ? 0.6 : 0, lookPh: 0.3, calm: true });
      const b = S('twinB', v3(TW.x, sitY('twinB') + 0.25 * Math.sin(r), TW.z + 0.27), RY_N, { t: tl, sit: true, face: f, look: up >= 1 ? 0.6 : 0, lookPh: 0.3, lookSgn: -1, calm: true });
      a.g.rotation.order = b.g.rotation.order = 'YXZ'; a.g.rotation.z = r; b.g.rotation.z = r;
    }
    if (tagIs('wall')) [4, 6, 22, 13, 19, 2, 11, 16].forEach((n, j) => S('c' + n, v3(-23.4 + j * 0.78, 0, -1.6 - (j % 2) * 0.55), RY_N + (j - 3.5) * 0.06, { t: t + j, face: j % 3 ? 'shock' : 'scared', act: [[0, 'whoa', { hold: 0.6, w: 0.8 }]], lookAt: v3(-25.2, 0.6, 2.8), lookW: 0.6 }));
    shoot(t);
  },
  /*20 The mayor wrote "miracle" in his book.*/ (u, t) => {
    setLook('fog', v3(-22, 0, 3)); setClock(6, 45);
    const tM = wd('miracle', 0, 0.4), TW = v3(-25.2, 0, 2.8);
    S('twinA', v3(TW.x, sitY('twinA'), TW.z - 0.27), RY_S, { t, sit: true, face: 'worried', calm: true });
    S('twinB', v3(TW.x, sitY('twinB'), TW.z + 0.27), RY_N, { t, sit: true, face: 'worried', calm: true });
    S('mayor', v3(-22.3, 0, 2.55), RY_W, { t, face: t > tM - 0.4 ? 'f_c_shock' : 'f_c_sus', headX: 0.55, act: [[0, 'crouch', { w: 0.6 }], [0.5, 'confused', { upper: 'T', w: 0.6 }]] });
    if (tagIs('page')) { const k = seg(t, tM - 0.05, tM + 0.5); showBook(k > 0.3 ? 'wed' : 'wed0', v3(-21.3, 0.05, 3.4), [0, 0, 0], 1.0); PR.pencil.visible = true; PR.pencil.position.set(-21.5 + 0.08 * Math.sin(t * 16), 0.16, 3.55 + 0.05 * Math.cos(t * 11)); PR.pencil.rotation.set(0.7, 0.4, 0); }
    shoot(t);
  },
  /*21 Benji read that page for an hour.*/ (u, t) => {
    const lapse = tagIs('lapse') ? seg(t, subT('lapse'), CUR.d) : 0;
    setLook(lapse > 0.55 ? 'dusk' : 'morning', C); setClock(4, 60 * lapse);
    if (lapse > 0) { sun.position.copy(C).add(_ld.set(Math.cos(lapse * 2.2) * 60, 30 - 22 * lapse, Math.sin(lapse * 2.2) * 60)); PR.pigeons.visible = Math.floor(t * 14) % 3 !== 0; }
    S('ben', v3(-17.0, 0.48 + sitY('ben'), 2.3), RY_S, { t: lapse > 0 ? 0.3 : t, sit: true, hold: 0.7, headX: 0.45, face: 'normal', calm: true });
    showBook('wed', v3(-17.0, 1.25, 1.85), [0.6, 0, 0], 0.7);
    shoot(t);
  },
  /*22 Thursday, Benji fell off his bike and broke his leg.*/ (u, t) => {
    const tF = wd('fell', 0, 0.35), tB = wd('broke', 0, 0.7);
    if (tagIs('cast')) {
      setLook('dusk', v3(14, 0, 11)); PR.cast.visible = true; CUR.fill = 1.8;
      S('ben', v3(13.9, 0.45 + sitY('ben'), 11.6), RY_E, { t, sit: true, face: t > tB + 0.5 ? 'grin' : 'sad', lookAt: v3(14.8, 0.6, 11.4) });
      S('dan', v3(14.95, 0.15, 12.45), faceTo(v3(14.95, 0, 12.45), v3(14.6, 0, 11.6)), { t, face: 'worried', headX: 0.5, act: [[0, 'crouch']], hold: 0.6 }); // behind the leg, not in front of the cast
      shoot(t); return;
    }
    setLook('day', v3(14, 0, 4)); PR.bikeLean.visible = false;
    if (tagIs('ride')) {
      const x = 11.4 + 2.3 * t, p = v3(x, 0, 3.6);
      PR.bikeRide.visible = true; PR.bikeRide.position.copy(p); PR.bikeRide.rotation.set(0, 0, 0.04 * Math.sin(t * 3));
      S('ben', v3(x - 0.12, 0.62 + sitY('ben'), 3.6), RY_E, { t, sit: true, pedal: t * 9, armsUp: 0.55, face: 'grin', headY: -0.4 });
      S('dan', v3(12.6, 0.16, 6.6), RY_S - 0.3, { t, clap: 1, face: 'happy', lookAt: CH.ben.g.position });
    } else {
      const k = seg(t, tF - 0.25, tF + 0.35), fly = seg(t, tF - 0.05, tF + 0.45);
      PR.bikeDown.visible = t > tF + 0.1; PR.bikeDown.position.set(16.1 + 0.6 * seg(t, tF, tF + 0.6), 0, 5.4); PR.bikeDown.rotation.set(0, 0.8 - 0.5 * seg(t, tF, tF + 0.6), 0);
      PR.bikeRide.visible = t <= tF + 0.1; PR.bikeRide.position.set(lerp(14.2, 16.2, k), 0, lerp(4.2, 5.7, k)); PR.bikeRide.rotation.set(0, -0.6 * k, 0.5 * fly);
      const bp = v3(lerp(14.1, 16.8, fly), (fly < 0.1 ? 0.62 + sitY('ben') : 0) + Math.sin(fly * PI) * 0.55 - 0.3 * fly, lerp(4.2, 5.5, fly));
      if (fly < 0.98) S('ben', bp, RY_E - 0.6, { t, sit: fly < 0.1, pedal: fly < 0.1 ? t * 9 : undefined, fall: fly, face: fly > 0.05 ? 'shock' : 'grin' }); else S('ben', v3(16.8, sitY('ben'), 5.5), RY_E - 0.7, { t, sit: true, face: 'sad', headX: 0.35, act: [[0, 'fall', { w: 0.4 }]] });
    }
    shoot(t);
  },
  /*23 "I can't stand," he said. "Go. Run."*/ (u, t) => {
    setLook('night', v3(8, 0, 7)); bulb(1); PR.cast.visible = true; PR.danGate.userData.hinge.rotation.y = -1.2;
    const tG = wd('go', 0, 0.6), tR = wd('run', 0, 0.8), push = seg(t, 0.35, 0.8) * (1 - seg(t, 0.85, 1.3));
    S('ben', v3(8.4, 0.45 + sitY('ben') + 0.25 * push, 8.05), RY_S, { t, sit: true, face: t > tR ? 'sad' : t > tG ? 'f_c_angry' : 'worried', point: t > tG - 0.1 ? seg(t, tG - 0.1, tG + 0.1) * (1 - seg(t, tR + 0.3, tR + 0.7)) : 0, talk: 0.6 });
    S('dan', v3(7.65, 0.16, 7.3), RY_N + 0.75, { t, face: 'worried', reach: 0.35, act: [[0, 'crouch', { w: 0.8 }]] });
    race(t + 2, { x0: -10, spread: 30, except: [], zw: 3.0 });
    shoot(t);
  },
  /*24 "You promised," I said. "So did I."*/ (u, t) => {
    setLook('night', v3(8, 0, 7)); bulb(1); PR.cast.visible = true; PR.danGate.userData.hinge.rotation.y = -1.2;
    const tP = wd('promised', 0, 0.3);
    S('ben', v3(8.4, 0.45 + sitY('ben'), 8.05), RY_S, { t, sit: true, face: t > wd('so', 0, 0.6) ? 'normal' : 'sad', lookAt: v3(7.05, 1.3, 7.95) });
    S('dan', v3(7.05, 0.16, 7.95), RY_E, { t, face: t > tP ? 'f_c_angry' : 'talk', talk: 0.7, act: [[0, 'crouch', { w: 0.5 }]], lookAt: v3(8.4, 1.3, 8.05) });
    race(t + 5, { x0: -14, spread: 30, zw: 3.0 });
    shoot(t);
  },
  /*25 At 11:40, I tried to carry him, and fell.*/ (u, t) => {
    setLook('night', v3(8, 0, 6)); bulb(0.7); PR.cast.visible = true;
    clockJump(11, 39, wd('1140', 0, 0.2), t);
    const tF = wd('fell', 0, 0.85);
    if (tagIs('lift')) piggy(v3(8.1, 0.16 + 0.03 * Math.sin(t * 31), 6.6), RY_W + 0.3, { t, carrier: 'dan', rider: 'ben', cf: 'worried', rf: 'worried', carry: 0.8, co: { headX: 0.3 } });
    else if (tagIs('fall')) {
      // his knees give: Daniel pitches forward onto his hands, Benji slides off his back and lands sitting, cast leg out
      const ry = RY_W + 0.3, x = seg(t, tF - 0.18, tF + 0.12), k = x * x, bump = t > tF + 0.12 ? 0.06 * Math.sin(clamp((t - tF - 0.12) / 0.18) * PI) : 0;
      const dp = v3(8.1, 0.16, 6.6), fw = v3(0, 0, -1).applyAxisAngle(v3(0, 1, 0), ry);
      const d = S('dan', dp.clone().addScaledVector(fw, 0.25 * k).add(v3(0, 0.18 * k + bump, 0)), ry, { t, reach: 0.4 + 0.5 * k, face: k > 0.3 ? 'shock' : 'worried', headX: -0.5 * k });
      d.g.rotation.order = 'YXZ'; d.g.rotation.x = -1.35 * k;
      const bs = dp.clone().add(v3(0.2, 0.8 * CH.ben.sc / AV_SCALE + 0.4 - 0.8 * CH.dan.sc / AV_SCALE, 0.38).applyAxisAngle(v3(0, 1, 0), ry));
      const be = dp.clone().addScaledVector(fw, -0.45).add(v3(0.1, 0.16 + sitY('ben'), 0)), kb = ease(seg(t, tF - 0.12, tF + 0.2));
      const b = S('ben', bs.lerp(be, kb).add(v3(0, Math.sin(kb * PI) * 0.12 + bump * 0.5, 0)), ry, { t, ride: 1 - kb, sit: kb > 0.6, scared: kb > 0.1 && kb < 0.9 ? 0.6 : 0, face: 'shock' });
      b.g.rotation.order = 'YXZ'; b.g.rotation.x = 0.35 * Math.sin(kb * PI);
    }
    shoot(t);
  },
  /*26 At 11:50, the whole town ran past us.*/ (u, t) => {
    setLook('night', v3(8, 0, 5)); bulb(0.5); PR.cast.visible = true;
    clockJump(11, 49, wd('1150', 0, 0.2), t);
    if (tagIs('legs')) {
      const T = t - subT('legs'); CUR.noShadow = true; // frame budget: 26 runners + the pan
      S('dan', v3(8.0, 0.16 + sitY('dan'), 6.45), RY_W + 0.4, { t, sit: true, face: 'scared', look: 0.5 });
      S('ben', v3(8.6, 0.16 + sitY('ben'), 6.75), RY_W - 0.3, { t, sit: true, face: 'sad' });
      race(T, { x0: -8, spread: 15, v: 4.4, except: [31] });
      runner('c31', v3(2, 0.16, 5.9), v3(40, 0.16, 5.6), T, 3.0 + 2 * seg(T, 0.6, 0.9), { face: 'worried', headY: T > 0.2 && T < 0.8 ? -1.0 : 0 });
    }
    shoot(t);
  },
  /*27 We were the closest people in town.*/ (u, t) => {
    setLook('night', v3(0, 0, 4)); bulb(0.5); PR.cast.visible = true; setClock(11, 51);
    if (tagIs('low')) { CUR.fill = 1.7; bulb(1.4); } // the two backs read against the lit street
    S('dan', v3(8.0, 0.16 + sitY('dan'), 6.45), RY_W + 0.4, { t, sit: true, face: 'scared', lookAt: v3(-17, 6, 2.8), lookW: 0.8 });
    S('ben', v3(8.6, 0.16 + sitY('ben'), 6.75), RY_W - 0.1, { t, sit: true, face: 'sad', lookAt: v3(-17, 6, 2.8), lookW: 0.5 });
    race(t + 9, { x0: 0, spread: 20, v: 4.4 });
    shoot(t);
  },
  /*28 Then I saw Biscuit on the porch, running his circle.*/ (u, t) => {
    setLook('night', BP); bulb(0.5); PR.cast.visible = false; setClock(11, 52);
    prac.position.set(14.6, 2.5, 10.3); prac.intensity = tagIs('face') ? 0 : 6; prac.distance = 12; // the side-porch bulb
    if (tagIs('face')) { const tb = wd('biscuit', 0, 0.3); S('dan', v3(8.0, 0.16 + sitY('dan'), 6.45), t > 0.15 ? faceTo(v3(8, 0, 6.45), v3(19, 0, 12)) : RY_W + 0.4, { t, sit: true, face: 'scared', lookAt: t > 0.15 ? v3(19, 0.6, 12) : v3(-17, 6, 2.8), lookW: 0.95 }); bulb(1.2); }
    const phi = 2.95 + 0.95 * t; dogCircle(phi, LEASH_L - 0.25, { t, gait: 1, bark: wd('porch', 0, 0.6) }); // phase: in the clear (not behind the house corner) on 'Biscuit'
    leash(0, ropePts(postRing(), dogCollar(), LEASH_L));
    shoot(t);
  },
  /*29 Same circle. Always ten steps from the post.*/ (u, t) => {
    setLook('night', BP); PR.cast.visible = false; prac.position.set(14.6, 2.5, 10.3); prac.intensity = 6; prac.distance = 12; setClock(11, 53);
    if (tagIs('eyes')) { bulb(1.4); S('dan', v3(8.0, 0.16 + sitY('dan'), 6.45), faceTo(v3(8, 0, 6.45), v3(19, 0, 12)), { t, sit: true, face: t > 0.55 ? 'shock' : 'blank', lookAt: v3(19, 0.6, 12), lookW: 0.95 }); }
    const phi = tagIs('around') ? -2.1 + 1.3 * (t - subT('around')) : 0.4 + 0.95 * t;
    dogCircle(phi, LEASH_L - 0.25, { t, gait: 1 }); leash(0, ropePts(postRing(), dogCollar(), LEASH_L));
    if (tagIs('around')) { const a = phi - 0.5, o = v3(BP.x + Math.cos(a) * 0.32, 0.52, BP.z + Math.sin(a) * 0.32); shoot(t); camAt(o, dog.position.clone().setY(0.55), 52, 3 * CUR.su); return; }
    if (tagIs('post')) { // low behind the post, down the taut leash to Biscuit at its end: ten bands, post to collar (push-in)
      const d = dog.position.clone().sub(BP).setY(0).normalize(), sd = v3(-d.z, 0, d.x), k = 1 - 0.15 * CUR.su, o = BP.clone().addScaledVector(d, -2.4 * k).addScaledVector(sd, 0.9).add(v3(0, 1.5, 0));
      shoot(t); camAt(o, BP.clone().lerp(dog.position, 0.5).setY(0.3), 50, -2 * CUR.su); return; }
    shoot(t);
  },
  /*30 I grabbed his leash and dragged Benji toward the clock.*/ (u, t) => {
    setLook('night', v3(10, 0, 8)); PR.cast.visible = true; setClock(11, 55);
    if (tagIs('clip')) {
      prac.position.set(14.6, 2.5, 10.3); prac.intensity = 6; prac.distance = 12;
      S('dan', v3(19.25, 0, 11.35), faceTo(v3(19.25, 0, 11.35), BP), { t, face: 'f_c_angry', act: [[0, 'crouch']], hold: 0.7, headX: 0.3 });
      dogPose(v3(19.9, 0, 11.1), faceTo(v3(19.9, 0, 11.1), v3(19.25, 0, 11.35)) + PI, { t, sit: true });
      const h = handPos('dan'); leash(0, ropePts(postRing(), h, 1.2).concat(ropePts(h, dogCollar(), 0.9)));
      shoot(t); return;
    }
    // the drag: Daniel walks backward toward the square hooking Benji under the arms; Benji slides, cast leg out
    sqLight(0.6);
    const T = t - subT('drag'), bx = 1.6 - 1.25 * T, bp = v3(bx, sitY('ben'), 4.0), dp = v3(bx - 0.62, 0, 4.0);
    S('ben', bp, RY_W, { t, sit: true, face: 'worried', armsUp: 0.28, kick: T });
    S('dan', dp, RY_E, { t, walk: -T * 6, dist: -1.25 * T, amp: 0.6, drag: 1, face: 'f_c_angry', headX: -0.1 });
    const h = handPos('dan'); leash(0, ropePts(h, h.clone().add(v3(0.25, -0.6, 0.3)), 2.5, 6).concat(ropePts(h.clone().add(v3(0.25, -0.6, 0.3)), h.clone().add(v3(-0.4, -0.75, -0.2)), 2.0, 6)));
    shoot(t);
  },
  /*31 At 11:56, I tied the middle of the leash to the clock pole.*/ (u, t) => {
    setLook('night', C); sqLight(1); PR.cast.visible = true;
    clockJump(11, 55, wd('1156', 0, 0.2), t);
    S('dan', v3(-17.05, 0, 1.75), RY_N, { t, act: [[0, 'crouch']], hold: 0.8, face: 'f_c_angry', headX: 0.35, knock: tagIs('tie') ? 0.0 : 0 });
    S('ben', v3(-19.8, sitY('ben'), 2.4), RY_E + 0.4, { t, sit: true, face: 'worried', lookAt: v3(-17, 0.9, 2.2) });
    knot(); const w = tagIs('tie') ? Math.sin(t * 9) * 0.06 : 0;
    leash(0, ropePts(KB.clone().add(v3(0, 0, -0.1)), v3(-17.55, 0.05, 1.6 + w), 1.3, 6).concat(ropePts(v3(-17.55, 0.05, 1.6), handPos('dan'), 1.5, 6)));
    shoot(t);
  },
  /*32 Benji held one end, pulled tight.*/ (u, t) => {
    setLook('night', C); sqLight(1); setClock(11, 57); knot();
    const tP = wd('pulled', 0, 0.6);
    poleKids(t, { bf: t > tP ? 'f_c_angry' : 'grin', dan: false });
    S('dan', v3(-16.6, 0, 1.6), RY_N - 0.6, { t, face: 'worried', lookAt: v3(-19.5, 1, 2.8), lookW: 0.8, hold: 0.5 });
    // before "pulled" Benji's half hangs slack
    if (t < tP) { const hb = handPos('ben'); leash(0, ropePts(hb, KB, 2.4, 10).concat(ropePts(KD, handPos('dan'), 2.2, 8))); }
    else leash(0, ropePts(handPos('ben'), KB, 2.05, 8).concat(ropePts(KD, handPos('dan'), 2.2, 8)));
    shoot(t);
  },
  /*33 I walked around the pole with the other end and sat.*/ (u, t) => {
    setLook('night', C); sqLight(1); setClock(11, 58); knot(); PR.cast.visible = true;
    const tS = wd('sat', 0, 0.85), k = ease(seg(t, 0, tS - 0.3)), a = lerp(-PI / 2 - 0.2, 0, k), r = 2.55;
    const bp = v3(B5.x, sitY('ben'), B5.z); S('ben', bp, RY_E, { t, sit: true, hold: 0.55, face: 'normal', lookAt: CH.dan.g.position.clone().add(v3(0, 1.3, 0)), lookW: 0.6 });
    const dp = v3(C.x + Math.cos(a) * r, 0, C.z + Math.sin(a) * r);
    if (t < tS - 0.2) S('dan', dp, faceTo(dp, dp.clone().add(v3(-Math.sin(a), 0, Math.cos(a)))), { t, walk: t * 6, dist: k * r * 1.75, amp: 0.6, face: 'f_c_angry', hold: 0.5 });
    else S('dan', v3(D5.x, sitY('dan') * ease(seg(t, tS - 0.2, tS + 0.15)), D5.z), RY_W, { t, sit: t > tS - 0.05, hold: 0.55, face: 'normal' });
    const hb = handPos('ben'), hd = handPos('dan');
    leash(0, ropePts(hb, KB, 2.05, 8).concat(ropePts(KD, hd, 2.1, 8)));
    shoot(t);
  },
  /*34 Five steps for him. Five steps for me.*/ (u, t) => {
    setLook('night', C); sqLight(1); knot();
    setClock(11, 59);
    poleKids(t, { bf: t > wd('him', 0, 0.3) ? 'normal' : 'grin', df: 'worried' });
    shoot(t);
  },
  /*35 At midnight, the hand stopped between us.*/ (u, t) => {
    setLook('night', C); sqLight(1.1); knot();
    const tM = wd('midnight', 0, 0.2), tH = wd('hand', 0, 0.45), tB = wd('between', 0, 0.75);
    clockJump(11, 59, tM, t); bellSwing(BT(35), t);
    poleKids(t, { bf: t > tM ? 'scared' : 'normal', df: t > tM ? 'scared' : 'worried', blook: v3(-17, 7.5, 2.6), dlook: v3(-17, 7.5, 2.6) });
    const ext = seg(t, tH - 0.15, tB), stop = t > tB ? 0.06 * Math.sin((t - tB) * 30) * Math.exp(-(t - tB) * 8) : 0;
    arm({ to: v3(-17 + stop, 1.35, 1.6), ext, open: 1, ctrl: v3(-17, 6.4, -1.4) });
    shoot(t);
  },
  /*36 It swung to Benji. It swung to me.*/ (u, t) => {
    setLook('night', C); sqLight(1.1); knot(); setClock(12, 0); bellSwing(BT(36), t);
    const t1 = wd('it', 0, 0.02), t2 = wd('it', 1, 0.5), tB = wd('benji', 0, 0.3), tM = wd('me', 0, 0.85);
    const s = -ease(seg(t, t1, tB)) + 2 * ease(seg(t, t2 - 0.05, tM)) * (t > t2 - 0.05 ? 1 : 0) - (t > t2 - 0.05 ? 1 - ease(seg(t, t2 - 0.05, tM)) : 0) * 0;
    const sw = t < t2 - 0.05 ? -ease(seg(t, t1, tB)) : lerp(-1, 1, ease(seg(t, t2 - 0.05, tM)));
    const q = Math.sin(t * 40) * 0.03;
    const to = v3(-17 + sw * 1.5, 1.25 + 0.1 * Math.abs(sw) + q, lerp(1.6, 2.3, Math.abs(sw)));
    arm({ to, ext: 1, open: 1, ctrl: v3(-17 + sw * 0.6, 6.4, -1.4) });
    const near = (sw < 0 ? 'ben' : 'dan');
    poleKids(t, { bf: sw < -0.6 ? (t > tB + 0.25 ? 'f_c_angry' : 'scared') : 'scared', df: sw > 0.6 ? (t > tM + 0.25 ? 'shock' : 'closed') : 'scared', blook: to, dlook: to });
    shoot(t);
  },
  /*37 It only takes the one who's closest.*/ (u, t) => {
    setLook('night', C); sqLight(1.1); knot(); setClock(12, 0); bellSwing(BT(37), t);
    const sw = 0.55 * Math.sin(t * 8.5) * Math.exp(-t * 0.9), q = Math.sin(t * 47) * 0.025;
    const to = v3(-17 + sw * 1.5, 1.3 + q, 1.6 + 0.4 * Math.abs(sw));
    arm({ to, ext: 1, open: 1, ctrl: v3(-17 + sw * 0.6, 6.4, -1.4) });
    poleKids(t, { bf: 'scared', df: 'scared', blook: to, dlook: to });
    shoot(t);
  },
  /*38 And there wasn't one.*/ (u, t) => {
    setLook('night', C); sqLight(1.1); knot(); setClock(12, 0); bellSwing(BT(38), t);
    const q = Math.sin(t * 31) * 0.015 * Math.exp(-t);
    arm({ to: v3(-17 + q, 1.32, 1.6), ext: 1, open: 1, ctrl: v3(-17, 6.4, -1.4) });
    const mid = wd('one', 0, 0.6);
    poleKids(t, { bf: t > mid ? 'normal' : 'shock', df: t > mid ? 'normal' : 'shock', blook: CH.dan.g.position.clone().add(v3(0, 1.1, 0)), dlook: v3(-19.5, 1.1, 2.8) });
    shoot(t);
  },
  /*39 On the twelfth bell, it went back up empty.*/ (u, t) => {
    setLook('night', C); sqLight(1.1); knot(); bellSwing(BT(39), t, 0.6);
    const tBk = wd('back', 0, 0.55), tE = wd('empty', 0, 0.9), ext = 1 - seg(t, tBk - 0.05, tE);
    arm({ to: v3(-17, 1.32 + 5 * seg(t, tBk - 0.05, tE), 1.6), ext, open: 1, ctrl: v3(-17, 6.4, -1.4) });
    setClock(12, ext <= 0.001 ? spr(t - tE, 7, 0.35) : 0);
    poleKids(t, { bf: 'shock', df: 'shock', blook: CLK.claw.getWorldPosition(v3(0, 0, 0)), dlook: v3(-17, 6, 2.6) });
    shoot(t);
  },
  /*40 Benji grinned. "Took you long enough."*/ (u, t) => {
    setLook('night', C); sqLight(1); knot(); setClock(12, 1);
    const tG = wd('grinned', 0, 0.3);
    poleKids(t, { bf: t > tG ? 'grin' : 'normal', df: t > wd('took', 0, 0.6) + 0.3 ? 'happy' : 'normal', blook: v3(-14.5, 1.1, 2.8), dlook: v3(-19.5, 1.1, 2.8) });
    if (tagIs('ots')) S('dan', v3(D5.x, sitY('dan'), D5.z), RY_W, { t: t + 2, sit: true, hold: 0.55, face: 'happy', act: [[0.1, 'laugh', { upper: true }]], lookAt: v3(-19.5, 1.1, 2.8) });
    shoot(t);
  },
  /*41 On his back, I was always exactly as far from the clock as he was.*/ (u, t) => {
    CUR.memory = true; setClock(11, 33);
    if (tagIs('book')) { setLook('morning', v3(-17, 0, 10)); showBook('week', v3(-17, 0.97, 10.5), [0, PI, 0], 1.0); shoot(t); return; }
    setLook('night', v3(0, 0, 4)); sqLight(0.5);
    const T = t + 1.2;
    CUR.noShadow = true; race(T, { x0: -14, spread: 30 });
    piggy(v3(-6 + 3.5 * T, 0, 3.9), RY_E, { t: T, dist: 3.5 * T, run: true, cf: 'grin', rf: 'happy' });
    shoot(t);
  },
  /*42 He wasn't carrying me to be fast.*/ (u, t) => {
    CUR.memory = true; setLook('night', v3(146, 0, 4)); limitLight();
    limitRow(t, { sit: tagIs('last'), gap: [3.9, 0.9], except: tagIs('run') ? [9, 31, 24, 17] : [] });
    const T = tagIs('run') ? t : t + 1.3;
    if (tagIs('run')) [9, 31, 24, 17].forEach((n, j) => runner('c' + n, v3(138 + j * 0.8, 0, 3.0 + j * 0.7), v3(149, 0, 3.0 + j * 0.7), t, 5 + j * 0.3, { face: 'happy' }));
    const bx = Math.min(148.3, 139.5 + 2.1 * T);
    piggy(v3(bx, 0, 3.95), RY_E, { t: T, dist: bx > 148.2 ? 0 : 2.1 * T, cf: 'grin', rf: 'happy' });
    shoot(t);
  },
  /*43 He was carrying me to be even.*/ (u, t) => {
    if (tagIs('match')) { setLook('night', C); sqLight(1.1); knot(); setClock(12, 0); poleKids(t, { bf: 'normal', df: 'normal' }); shoot(t); return; }
    CUR.memory = true; setLook('night', v3(148, 0, 4)); limitLight(); setClock(11, 52);
    limitRow(t, { sit: true, gap: [3.95, 0.7] });
    piggy(v3(148.3, 0, 3.95), RY_E, { t, cf: 'normal', rf: 'happy', co: { headY: 1.0 * seg(t, 0.2, 0.6) } });
    shoot(t);
  },
  /*44 Now the whole town sits around the clock, every leash the same length.*/ (u, t) => {
    setLook('night', C); sqLight(1.1); ringGroup.visible = true; setClock(12, 0); bellSwing(BT(44), t, 0.4); if (tagIs('crane')) CUR.noShadow = true;
    ringPeople(t);
    shoot(t);
  },
  /*45 In this town, nobody is the closest anymore.*/ (u, t) => {
    setLook('night', C); sqLight(1.1); ringGroup.visible = true; CUR.noShadow = true; // the ring of 30 + lanterns: frame budget (moon shadows barely read here)
    clockJump(12, 0, wd('anymore', 0, 0.85), t);
    ringPeople(t);
    shoot(t);
  },
  /*46 Except Benji and me. To each other.*/ (u, t) => {
    setLook('night', C); sqLight(1.1); ringGroup.visible = true; setClock(12, 1); CUR.noShadow = true; // the ring + lanterns behind the two: frame budget
    ringPeople(t, true);
    const tM = wd('me', 0, 0.35), tO = wd('other', 0, 0.85);
    S('ben', v3(-17.42, sitY('ben'), 8.95), RY_S, { t, sit: true, face: 'grin', hold: 0.4, act: t > tO - 0.2 ? [[tO - 0.2, 'laugh', { upper: true }]] : undefined });
    S('dan', v3(-16.62, sitY('dan'), 8.95), RY_S, { t: t + 1, sit: true, face: 'happy', hold: 0.4, headY: 0.45 * seg(t, tM - 0.2, tM + 0.2), act: t > tO - 0.2 ? [[tO - 0.15, 'laugh', { upper: true }]] : undefined });
    CH.dan.g.rotation.z = 0.12 * seg(t, tM - 0.2, tM + 0.2); PR.cast.visible = true;
    shoot(t);
  },
];
// the final ring: 30 townsfolk sitting at 15 steps, each with a leash (slots 0 / 31 are Daniel and Benji's)
function ringPeople(t, skipUs = false) {
  RING.forEach((n, j) => {
    const k = j + 1; const p = ringSlot(k), id = 'c' + n;
    S(id, p.clone().setY(sitY(id)), faceTo(p, C), { t: t + j, sit: true, hold: 0.5, calm: true, face: ['happy', 'normal', 'talk', 'grin'][j % 4], talk: j % 5 === 0 ? 0.3 : 0,
      act: j % 7 === 3 ? [[0.4 + hash(j, 2), 'laugh', { upper: true }]] : undefined });
  });
  if (!skipUs) {
    S('ben', ringSlot(0).add(v3(-0.42, sitY('ben'), 0)), RY_S, { t, sit: true, hold: 0.5, face: 'grin', calm: true });
    S('dan', ringSlot(0).add(v3(0.38, sitY('dan'), 0)), RY_S, { t: t + 1, sit: true, hold: 0.5, face: 'happy', calm: true });
    PR.cast.visible = true;
  }
  dogPose(v3(-17.6, 0.58, 1.75), 0.6, { t, lie: true });
}

// ---------- the authored cut: sub-shots per line (docs/shotlist.md), every cut on a WORD of its line ----------
// (coordinates: the pole C = (-17, 0, 2.8), dial centre y 8.3 facing -Z, the bell under the drum on the west side (-17.6, 6.75))
const SUB = {
  0: [
    { tag: 'wide', L: [-17, 4, 3], a: 205, e: 20, r: 30, push: 0.12, pan: -6, roll: [0, 1.5], fov: 46 },                    // the town and the one clock
    { at: 'midnight', tag: 'up', P: [-16.3, 0.5, -1.6], L: [-17.1, 7.8, 2.6], push: 0.16, roll: [0, 2], fov: 50 },        // low angle up the pole: XII, the bell  // CRASH up the pole: the hands on XII, the bell
    { at: 'takes', tag: 'top', P: [-17, 22, 3.0], L: [-17, 0, 3.0], up: [-1, 0, 0], push: 0.06, crash: 0.25, crashAt: 'closest', fov: 52 },  // top-down: the pole in the middle, everyone at a distance; CRASH on 'closest' (the man lights up)  // top-down: the pole at the top, everyone at a distance; CRASH on 'closest' (the man lights up)
  ],
  1: [
    { tag: 'dial', L: [-17, 7.9, 2.4], a: 166, e: -4, r: 3.6, push: 0.08, fov: 44 },                                     // the minute hand unfolds
    { at: 'grabs', tag: 'man', L: [-11.4, 2.2, 3.5], a: 150, e: -8, r: 9.5, push: 0.06, crash: 0.3, fov: 54 },        // CRASH on 'grabs'                // the claw closes on one man
  ],
  2: [
    { tag: 'up', P: [-9.6, 0.6, -1.2], L: [-11, 8.5, 3.6], L1: [-11, 12, 3.6], push: -0.12, roll: [0, -2], fov: 56 },                        // up into the dark
    { at: 'ever', tag: 'shoe', L: [-10.9, 0.3, 3.75], a: 200, e: 14, r: 2.6, push: 0.08, fov: 40 },                       // one sneaker
  ],
  3: [
    { tag: 'toe', L: [150.1, 0.5, 3.6], a: 28, e: 9, r: 4.4, push: 0.1, fov: 42 },   // side-on: the toe goes over the painted line                                     // a toe over the line
    { at: 'comes', tag: 'arm', P: [162, 1.2, 5.0], L: [147, 5.5, 4.2], push: 0.12, roll: [0, -1.5], fov: 54 },   // from past the line, looking back at town: the boy, and the arm diving in behind him (in frame from the swoop on)   // low angle: the arm from over the trees down onto the boy at the line       // low angle: the arm from over the trees             // CRASH: the arm from over the trees
  ],
  4: [
    { tag: 'dial', L: [-17, 8.25, 2.5], a: 180, e: -6, r: 2.7, push: 0.14, fov: 38 },      // 11:29 -> 11:30
    { at: 'whole', tag: 'race', P: [50, 3.0, 4.3], L: [10, 2.2, 4.0], L1: [16, 2.0, 4.1], push: 0.08, roll: [0, 1.5], fov: 24 },   // long street, telephoto: the whole town running at us, the lit dial at the far end       // the race east
  ],
  5: [
    { tag: 'house', P: [2.6, 1.5, 4.4], P1: [2.3, 1.5, 4.3], L: [-8.5, 3.0, 7.4], L1: [-10.5, 3.2, 6.4], roll: [0, -1.5], fov: 48 }, // the boarded house + the pole
    { at: 'one', tag: 'sign', L: [-4.2, 0.95, 8.2], a: 180, e: 4, r: 2.4, push: 0.2, fov: 38 },    // CRASH: $1
    { at: 'still', tag: 'high', P: [-18.4, 10.6, 1.4], L: [6, 1, 9], push: -0.08, fov: 50 },                              // the gradient of life
  ],
  6: [
    { fr: 'B', tag: 'bed', P: [-1.8, 3.3, 1.3], L: [-2.3, 1.0, -3.5], push: 0.14, fov: 46 },   // the alarm clock (11:29 -> 11:30 on 'in') and Daniel asleep   // the alarm clock in front, Daniel asleep on the pillow behind it                             // asleep; the alarm clock
    { at: 'sneakers', fr: 'B', tag: 'feet', P: [-3.2, 2.2, -0.55], L: [-3.4, 0.85, -1.85], push: 0.18, roll: [0, 1.5], fov: 46 },         // CRASH: sneakers in bed
  ],
  7: [
    { tag: 'wide', L: [-17.5, 3.0, 3.0], a: 135, e: 8, r: 11, push: 0.08, pan: 6, roll: [0, 1.5], fov: 48 },                             // the square at 7:00
    { at: 'mayor', tag: 'walk', L: [0, 0, 0], trk: ['mayor', [0, 1.1, 0]], a: 235, e: 4, r: 4.0, push: 0.06, fov: 44 },  // heel-to-toe
    { at: 'steps', tag: 'heel', L: [-18.6, 0.7, 2.85], a: 195, e: 10, r: 4.5, push: 0.12, fov: 44 },                  // low, from the pole: heel to toe, the pole behind                       // from the pole
    { at: 'his', tag: 'book', L: [0, 0, 0], trk: ['mayor', [-0.6, 1.15, 0.05]], a: 30, e: 55, r: 1.5, push: 0.08, roll: [0, 1], fov: 42 }, // the list
  ],
  8: [
    { tag: 'port', L: [8, 1.65, 6.75], a: 180, e: -6, r: 2.5, push: 0.08, fov: 42 },                                     // I'm Daniel
    { at: 'slowest', tag: 'kids', L: [0, 0, 0], trk: ['dan', [-2.4, 1.0, 0]], a: 104, e: 12, r: 6.2, push: 0.06, pan: -6, roll: [0, -2], fov: 50 },   // behind Daniel: every kid pulls away down the street                // everyone is faster
  ],
  9: [
    { tag: 'jog', L: [18, 0.9, 9.6], a: 60, e: 4, r: 5, pan: 10, roll: [0, 2], fov: 48 },
    { at: 'biscuit', tag: 'dog', P: [15.7, 0.5, 15.3], L: [20.5, 0.4, 15.7], push: 0.1, fov: 44 },                       // Biscuit at the lens
    { at: 'and', tag: 'arc', L: [19, 0, 11.6], trk: ['dog', [0, 0.3, 0], 0.5], a: 160, e: 60, r: 12, push: 0.08, fov: 46 },   // he hits the end of the leash: post, leash and dog in one frame                              // he hits the end of the leash
  ],
  10: [
    { tag: 'clip', P: [18.2, 0.75, 11.3], L: [21.8, 0.25, 12.0], push: 0.06, roll: [0, -1], fov: 40 },                   // the ring, the bands
    { at: 'ten', tag: 'count', P: [21.2, 8.4, 11.9], L: [21.2, 0, 11.9], up: [-1, 0, 0], crash: 0.12, fov: 40 },   // CRASH (light): the whole leash, post to collar, ten bands          // CRASH: ten steps
  ],
  11: [
    { tag: 'top', P: [19, 14, 12.2], L: [19, 0, 12], up: [0, 0, -1], push: 0.1, roll: [0, 3], fov: 44 },                 // the circle from above
    { at: 'circle', tag: 'ground', P: [17, 1.6, 16.5], L: [0, 0, 0], trk: ['dog', [0, 0.4, 0]], roll: [0, 2], fov: 48 },
    { at: 'post', tag: 'post', L: [19, 0.5, 12], a: 165, e: 6, r: 1.4, push: 0.08, fov: 40 },
  ],
  12: [
    { fr: 'B', tag: 'photo', L: [-1.45, 1.3, -4.25], a: 14, e: 6, r: 1.0, push: 0.12, fov: 34 },                        // the photo at six
    { at: 'best', tag: 'gate', L: [8.2, 1.1, 6.7], a: 195, e: -4, r: 4.6, push: 0.1, fov: 44 },                         // Benji: hop on
    { at: 'carried', tag: 'run', L: [0, 0, 0], trk: ['ben', [0, 1.7, 0]], a: 125, e: -2, r: 6.0, push: 0.06, pan: 10, roll: [0, 1.5], fov: 48 }, // every night
  ],
  13: [
    { tag: 'row', L: [148.3, 1.2, 4], a: -150, e: 5, r: 11, push: 0.08, pan: 8, roll: [0, 1.5], fov: 50 },                                // everyone sits; Benji stands
    { at: 'never', tag: 'prof', P: [152.8, 2.0, 4.7], L: [148.3, 1.62, 3.95], push: 0.06, fov: 30 },                        // heads together, frontal
  ],
  14: [
    { tag: 'two', L: [148.3, 1.45, 3.95], a: 60, e: 0, r: 3.0, push: 0.08, fov: 42 },
    { at: 'behind', tag: 'ots', L: [147.98, 1.95, 4.2], a: 75, e: 6, r: 1.9, push: 0.12, fov: 38 },
  ],
  15: [
    { tag: 'ben', L: [148.3, 1.58, 3.95], a: 100, e: -4, r: 2.0, push: 0.1, fov: 40 },
    { at: 'wherever', tag: 'two', L: [148.1, 1.7, 4.05], a: 75, e: -14, r: 3.4, pan: 6, roll: [0, 2], fov: 48 },
    { at: "i'm", tag: 'top', P: [153, 9, 8], L: [148.3, 1, 3.95], push: -0.1, fov: 40 },           // one dot
  ],
  16: [
    { tag: 'steps', L: [-17.2, 1.6, 10.2], a: 190, e: -2, r: 4.6, push: 0.1, fov: 44 },
    { at: 'like', tag: 'page', L: [-17.4, 1.9, 10.2], a: 180, e: -8, r: 1.8, push: 0.1, fov: 40 },
  ],
  17: [
    { tag: 'pell', L: [69.9, 2.0, 4.0], a: 82, e: 3, r: 8, push: 0.06, fov: 36 },                                        // Mr. Pell, the far dial behind
    { at: 'took', tag: 'claw', L: [69.9, 2.6, 4.0], a: 125, e: -14, r: 6, push: 0.05, crash: 0.38, fov: 56 },          // CRASH on 'took'
    { at: 'walker', tag: 'lift', L: [69.9, 4.5, 4.0], a: 40, e: 2, r: 9, pan: -14, roll: [0, -2.5], fov: 50 },
    { at: 'two', tag: 'book', P: [-17.22, 1.3, 1.6], L: [-17.22, 0.05, 1.6], up: [0, 0, -1], push: 0.08, fov: 40 },          // the book: 212, TAKEN
  ],
  18: [
    { tag: 'row', L: [148.6, 1.6, 2.6], a: -60, e: -4, r: 4.2, push: 0.1, fov: 46 },                                     // the baker forgot his pie
    { at: 'went', tag: 'pie', L: [0, 0, 0], trk: ['baker', [0, 1.4, 0]], a: 90, e: -6, r: 3.6, push: 0.1, fov: 46 },
    { at: 'three', tag: 'wide', L: [139, 3.2, 4.2], a: 80, e: 4, r: 10, push: 0.04, pan: 10, roll: [0, 2], fov: 52 },
    { at: 'steps', tag: 'chalk', L: [138.8, 0.2, 5.0], a: 270, e: 62, r: 3.2, push: 0.08, fov: 40 },
  ],
  19: [
    { tag: 'lie', L: [-25.2, 0.3, 2.8], a: 200, e: 34, r: 9.5, push: 0.1, fov: 40 },
    { at: 'woke', tag: 'sit', L: [-25.2, 0.9, 2.8], a: 115, e: 8, r: 4.6, push: 0.1, fov: 42 },
    { at: 'back', tag: 'top', P: [-25.2, 6.2, 2.8], L: [-25.2, 0, 2.8], up: [0, 0, 1], push: 0.12, roll: [0, 2], fov: 48 },
    { at: 'untouched', tag: 'wall', L: [-21, 1.7, -1.6], a: 20, e: -8, r: 4.2, push: 0.06, pan: 12, roll: [0, 2], fov: 50 },
  ],
  20: [
    { tag: 'kneel', L: [-23.2, 1.0, 2.7], a: 250, e: 4, r: 4.4, push: 0.08, fov: 44 },
    { at: 'miracle', tag: 'page', P: [-21.52, 1.3, 3.4], L: [-21.52, 0.05, 3.4], up: [0, 0, -1], push: 0.1, fov: 40 },
  ],
  21: [
    { tag: 'read', L: [-17, 1.3, 1.75], a: 180, e: 2, r: 3.6, push: 0.08, fov: 44 },                                      // the dial behind him
    { at: 'for', tag: 'lapse', L: [-17, 4.0, 2.4], a: 185, e: 4, r: 10, push: 0.04, pan: 12, roll: [0, 2], fov: 50 },                             // an hour passes
  ],
  22: [
    { tag: 'ride', L: [13, 1.2, 4.6], a: 160, e: -6, r: 6, pan: 10, roll: [0, 2], fov: 48 },
    { at: 'fell', tag: 'crash', L: [16.0, 0.8, 5.6], a: 75, e: 4, r: 4.6, push: 0.18, fov: 52 },
    { at: 'broke', tag: 'cast', L: [14.5, 0.8, 11.7], a: 115, e: 24, r: 4.4, push: 0.14, fov: 42 },   // the white cast on his leg, Daniel crouched behind it
  ],
  23: [
    { tag: 'steps', L: [8.1, 1.3, 7.7], a: 195, e: 32, r: 4.0, push: 0.1, fov: 44 },
    { at: 'go', tag: 'ben', L: [8.4, 1.5, 8.05], a: 165, e: 8, r: 3.0, push: 0.12, fov: 40 },
  ],
  24: [
    { tag: 'dan', L: [7.05, 1.3, 7.95], a: 125, e: 10, r: 2.8, push: 0.1, fov: 40 },
    { at: 'so', tag: 'two', L: [7.7, 1.0, 7.9], a: 200, e: 15, r: 5, push: 0.06, pan: 8, roll: [0, -1.5], fov: 42 },
  ],
  25: [
    { tag: 'dial', L: [-17, 8.3, 2.5], a: 195, e: -8, r: 3.2, push: 0.06, fov: 38 },                                         // 11:40
    { at: 'tried', tag: 'lift', L: [8.1, 1.2, 6.6], a: 225, e: -4, r: 4.8, push: 0.1, fov: 46 },
    { at: 'fell', tag: 'fall', L: [7.5, 0.4, 6.7], a: 240, e: 20, r: 6.2, push: 0.16, fov: 50 },
  ],
  26: [
    { tag: 'dial', L: [-17, 8.25, 2.5], a: 175, e: -14, r: 2.8, push: 0.12, fov: 38 },
    { at: 'whole', tag: 'legs', L: [8.3, 0.9, 6.5], a: 210, e: 40, r: 6, push: -0.12, pan: -10, roll: [0, -2], fov: 50 },              // legs stream past, then up
  ],
  27: [
    { tag: 'crane', L: [8.3, 0.6, 6.6], a: 100, e: 52, r: 15, push: 0.04, crash: 0.45, crashAt: 'closest', roll: [0, -2], fov: 50 },   // the empty street; CRASH on 'closest'
    { at: 'people', tag: 'low', P: [11.4, 2.0, 6.85], L: [-17, 1.0, 4.3], fov: 44, fov1: 39 },                         // OTS of the two: the lit clock at the end of the street
  ],
  28: [
    { tag: 'face', L: [8.0, 1.25, 6.45], a: 63, e: 4, r: 1.8, push: 0.1, fov: 40 },
    { at: 'biscuit', tag: 'pov', P: [8.6, 3.1, 5.6], L: [19, 0.6, 12], trk: ['dog', [0, 0.4, 0], 0.85], push: 0.08, fov: 40 },   // over the fence, the lens follows Biscuit   // clear of the porch column: Biscuit stays in view
    { at: 'circle', tag: 'top', P: [19, 14, 12.2], L: [19, 0, 12], up: [0, 0, -1], push: 0.08, roll: [0, 3], fov: 44 },
  ],
  29: [
    { tag: 'eyes', L: [8.0, 1.24, 6.45], a: 63, e: 2, r: 1.4, push: 0.12, fov: 36 },
    { at: 'always', tag: 'around', L: [19, 0.5, 12], a: -120, e: 4, r: 0.7, fov: 52 },
    { at: 'ten', tag: 'post', L: [19, 0.45, 12], a: 160, e: 2, r: 1.8, crash: 0.38, fov: 38 },                       // CRASH on 'ten'
  ],
  30: [
    { tag: 'clip', P: [22.5, 2.2, 10.0], L: [19.5, 0.6, 11.4], push: 0.1, fov: 44 },
    { at: 'dragged', tag: 'drag', L: [0, 0, 0], trk: ['dan', [0.35, 0.7, 0]], a: 190, e: 10, r: 5.2, push: 0.1, fov: 48 },
    { at: 'clock', tag: 'pole', P: [-8, 1.2, -1.2], L: [-17, 6.5, 2.6], push: 0.15, fov: 40 },
  ],
  31: [
    { tag: 'dial', L: [-17, 8.25, 2.5], a: 180, e: -4, r: 2.2, push: 0.08, fov: 38 },
    { at: 'tied', tag: 'tie', L: [-17.1, 0.6, 2.0], a: 100, e: 35, r: 4.2, push: 0.12, fov: 40 },
    { at: 'clock', tag: 'up', P: [-15.9, 0.3, 1.2], L: [-17, 7.6, 2.7], push: 0.1, roll: [0, 2], fov: 50 },
  ],
  32: [
    { tag: 'ben', L: [-19.5, 0.95, 2.8], a: 125, e: 4, r: 2.6, push: 0.08, fov: 42 },
    { at: 'pulled', tag: 'leash', L: [-18.3, 0.7, 2.6], a: 150, e: 10, r: 3.4, push: 0.16, fov: 42 },
  ],
  33: [
    { tag: 'top', P: [-17, 13, 5.8], L: [-17, 0, 3.0], up: [-1, 0, 0], push: 0.1, roll: [0, -3], fov: 46 },          // straight down: he walks round the pole
    { at: 'and', tag: 'two', L: [-17, 1.6, 2.8], a: 180, e: 6, r: 11.5, push: 0.06, fov: 50 },   // both seated, one each side of the pole, the leash taut
  ],
  34: [
    { tag: 'top', P: [-17, 11, 5.4], L: [-17, 0, 3.0], up: [-1, 0, 0], push: 0.1, roll: [0, 2], fov: 48 },          // top-down: Benji - knot - me, five bands each side
    { at: 'five#1', tag: 'me', P: [-17.05, 0.7, 2.45], L: [-14.5, 0.95, 2.85], push: 0.12, fov: 42 },
  ],
  35: [
    { tag: 'up', P: [-17, 0.6, -5.4], L: [-17, 5.0, 2.8], push: 0.08, fov: 60 },
    { at: 'hand', tag: 'side', L: [-17, 3.8, 2.2], a: 145, e: 12, r: 9.5, push: 0.06, pan: 10, roll: [0, 2], fov: 52 },
    { at: 'between', tag: 'top', P: [-20.2, 12.5, -0.6], L: [-17, 0, 2.5], push: 0.06, fov: 50 },
  ],
  36: [
    { tag: 'toB', L: [-17.6, 3.6, 2.4], a: 125, e: -4, r: 8, pan: -10, roll: [0, -2], fov: 56 },
    { at: 'benji', tag: 'ben', P: [-15.0, 1.2, -3.2], L: [-18.7, 3.2, 2.8], push: 0.12, roll: [0, -1.5], fov: 60 },   // Benji low in frame, the claw and the bell over him
    { at: 'it', tag: 'toD', L: [-16.4, 3.6, 2.4], a: 235, e: -4, r: 8, pan: 10, roll: [0, 2], fov: 56 },
    { at: 'me', tag: 'dan', P: [-11.6, 1.2, -1.9], L: [-15.2, 2.6, 2.8], push: 0.15, fov: 58 },   // Daniel in frame under the claw
  ],
  37: [
    { tag: 'top', P: [-22.5, 9.5, -2.5], L: [-17, 2.5, 2.4], push: 0.08, roll: [0, 2], fov: 54 },
    { at: 'closest', tag: 'side', L: [-17, 4.3, 2.4], a: 160, e: 6, r: 9.5, crash: 0.35, fov: 54 },
  ],
  38: [
    { tag: 'wide', L: [-17, 3.4, 2.8], a: 180, e: -4, r: 10, push: -0.12, pan: -8, roll: [0, 1.5], fov: 56 },   // pull-out: the hand hangs over nobody
  ],
  39: [
    { tag: 'bell', P: [-17.25, 5.5, 2.35], L: [-17.65, 7.4, 2.8], roll: [0, 2], fov: 58 },                               // the twelfth bell
    { at: 'back', tag: 'wide', L: [-17, 4.2, 2.8], a: 170, e: -6, r: 11, push: -0.1, fov: 56 },
  ],
  40: [
    { tag: 'ben', L: [-19.5, 1.15, 2.8], a: 135, e: -10, r: 2.4, push: 0.1, fov: 44 },
    { at: 'took', tag: 'ots', P: [-20.6, 1.4, 1.5], L: [-14.5, 1.0, 2.9], push: 0.04, crash: 0.32, fov: 34 },          // OTS, CRASH on 'Took'
  ],
  41: [
    { tag: 'run', L: [0, 0, 0], trk: ['ben', [0, 1.7, 0]], a: 120, e: -2, r: 5.0, push: 0.06, pan: 10, roll: [0, 2], fov: 48 },
    { at: 'always', tag: 'book', P: [-17, 3.0, 9.6], L: [-17, 0.97, 10.5], push: 0.12, roll: [0, 2], fov: 40 },
    { at: 'clock', tag: 'top', L: [0, 0, 0], trk: ['ben', [0, 0, 0]], a: 0, e: 88, r: 18, up: [1, 0, 0], push: 0.1, fov: 50 },
  ],
  42: [
    { tag: 'run', L: [0, 0, 0], trk: ['ben', [0, 1.6, 0]], a: 70, e: 25, r: 6.0, pan: 8, fov: 46 },
    { at: 'fast', tag: 'last', L: [148, 1.4, 3.95], a: 100, e: 4, r: 6.0, push: 0.06, fov: 46 },
  ],
  43: [
    { tag: 'prof', P: [152.8, 2.0, 4.7], L: [148.3, 1.62, 3.95], push: 0.08, fov: 30 },
    { at: 'even', tag: 'match', P: [-17, 16, -1.0], L: [-17, 0, 2.8], crash: 0.3, fov: 46 },
  ],
  44: [
    { tag: 'crane', L: [-17, 0, 2.8], a: 160, e: 48, r: 21, push: 0.1, pan: 8, roll: [0, -2], fov: 46 },
    { at: 'clock', tag: 'low', P: [-13.8, 1.0, -0.6], L: [-17, 3.5, 2.8], push: 0.08, fov: 60 },
    { at: 'leash', tag: 'ring', L: [-17, 0.6, 2.8], a: 200, e: 14, r: 4.5, pan: 10, roll: [0, 2], fov: 44 },
  ],
  45: [
    { tag: 'top', P: [-17, 30, 2.85], L: [-17, 0, 2.8], up: [0, 0, 1], push: -0.12, roll: [0, 3], fov: 44 },
    { at: 'nobody', tag: 'dial', L: [-17, 8.3, 2.5], a: 180, e: -4, r: 2.8, push: 0.08, fov: 38 },
  ],
  46: [
    { tag: 'us', L: [-17, 0.95, 8.95], a: 172, e: -4, r: 2.7, push: 0.08, fov: 40 },
    { at: 'to', tag: 'end', L: [-17, 1.6, 8.95], a: 160, e: 14, r: 3.0, push: -0.35, roll: [0, 1], fov: 46 },            // pull out: the two, the ring, the lanterns
  ],
};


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
  const txt = c.words.map(o => o.w).join(' ').replace(/(\d):(\d)/g, '$1\u0001$2').replace(/[^A-Za-z0-9' \u0001]/g, '').replace(/\u0001/g, ':');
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
  fog: 'saturate(1.14) contrast(1.08) sepia(0.12)',
  night: 'saturate(1.08) contrast(1.16) brightness(1.05)',
  indoor: 'saturate(1.15) contrast(1.14) brightness(1.06)',
  morning: 'saturate(1.34) contrast(1.13) brightness(1.05) sepia(0.1)',
  office: 'saturate(1.28) contrast(1.14) sepia(0.1)',
};
// cheap bloom: a quarter-size copy keeps only the bright parts (brightness + contrast act as a soft threshold),
// is blurred at two radii and screened back on top: halos round the sun, lamps, windows and glints
const BLOOM = { day: [0.62, 3.2, 0.55], dusk: [0.62, 3.0, 0.6], fog: [0.6, 3.0, 0.35], night: [0.72, 3.6, 0.75], indoor: [0.7, 3.4, 0.7], office: [0.62, 3.2, 0.5], morning: [0.62, 3.2, 0.55] };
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


// ---------- misc props created at boot ----------
let knockTimes = [], curT = 0;
function curtains(open) { curtainL.position.x = 0.4 - open * 1.1; curtainR.position.x = 2.6 + open * 1.1; }
const fill = new THREE.DirectionalLight(0xc8d8ff, 0); scene.add(fill); scene.add(fill.target); // night: a soft key from the camera side, so faces read
function extraProps() {
  PR.pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 6), std(0xe8c030)); PR.pencil.castShadow = true; world.add(PR.pencil);
  PR.knot = new THREE.Group(); world.add(PR.knot); PR.knot.position.set(C.x, 0.95, C.z);
  const km = std(0xc22a2a, { roughness: 0.7 });
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 18), km); t1.rotation.x = PI / 2; PR.knot.add(t1);
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 6, 18), km); t2.rotation.x = PI / 2; t2.position.y = -0.09; PR.knot.add(t2);
  const kb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), km); kb.position.set(0, -0.05, -0.22); PR.knot.add(kb);
}
// the photo on Daniel's nightstand: Benji carrying him at six (rendered from the 3D street at boot, then warmed)
function bakePiggyPhoto() {
  const w = 512, h = 384, rt = new THREE.WebGLRenderTarget(w, h); rt.texture.colorSpace = THREE.SRGBColorSpace;
  allChars.forEach(resetChar); dog.visible = false; armReset();
  setLook('day', v3(8, 0, 4));
  piggy(v3(8, 0.16, 6.6), RY_S + 0.2, { t: 0.4, cf: 'grin', rf: 'happy' });
  CH.ben.g.scale.setScalar(0.82); CH.dan.g.scale.setScalar(0.8); // they were six
  piggy(v3(8, 0.16, 6.6), RY_S + 0.2, { t: 0.4, cf: 'grin', rf: 'happy' });
  lookPass();
  const pc = new THREE.PerspectiveCamera(40, w / h, 0.1, 400); pc.position.set(8.6, 1.5, 2.4); pc.lookAt(8.05, 1.3, 6.6);
  renderer.setRenderTarget(rt); renderer.render(scene, pc); renderer.setRenderTarget(null);
  const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
  allChars.forEach(ch => ch.g.scale.setScalar(1));
  const tx = canvasTex(w, h, (g) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((h - 1 - y) * w + x) * 4, o = (y * w + x) * 4;
      img.data[o] = Math.min(255, px[i] * 1.05 + 14); img.data[o + 1] = Math.min(255, px[i + 1] * 0.98 + 8); img.data[o + 2] = px[i + 2] * 0.85; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.strokeStyle = '#fbf6ea'; g.lineWidth = 18; g.strokeRect(0, 0, w, h);
  });
  tx.flipY = false; photoMat.map = tx; photoMat.needsUpdate = true;
}

// ---------- timeline ----------
function shotStart(i) { return i === 0 ? 0 : TIMING.timing[i].start - 0.05; }
function shotAt(t) { let i = 0; for (let k = 0; k < TIMING.timing.length; k++) if (t >= shotStart(k)) i = k; return i; }
function stage(t) {
  curT = t;
  const i = shotAt(t), s0 = shotStart(i), s1 = i + 1 < TIMING.timing.length ? shotStart(i + 1) : TOTAL;
  const d = s1 - s0, lt = t - s0, u = clamp(lt / d); CUR.i = i; CUR.lt = lt; CUR.d = d; CUR.memory = false; CUR.fill = undefined; CUR.noShadow = false; pickSub();
  allChars.forEach(resetChar); dog.visible = false; PET.visible = false; armReset(); setClock(11, 0); CLK.bell.rotation.z = 0; CLK.clap.rotation.z = 0;
  for (const k of ['shoe', 'pie', 'walker', 'book', 'pencil', 'knot', 'chalk380', 'bikeRide', 'bikeDown', 'cast', 'pigeons', 'blanket']) PR[k].visible = false;
  PR.sneakers.forEach(s => s.visible = false); PR.leash.forEach(m => m.visible = false); ringGroup.visible = false;
  PR.bikeLean.visible = i >= 12 && i < 22; PR.alarm.material = alarmMats[0]; PR.danGate.userData.hinge.rotation.y = 0;
  porchLight.intensity = 0; curtains(0); farDial.visible = false;
  SHOTS[i](u, lt, d, i);
  if (curLook.indoor) farDial.visible = true;
  if (dialHalo.visible && camera.position.distanceTo(DIAL) < 18) dialHalo.visible = false;
  if ((curLook.night && !curLook.indoor) || CUR.fill) { camera.updateMatrixWorld(); fill.position.copy(camera.position).add(v3(0, 1.5, 0)); fill.target.position.copy(camera.position).add(camera.getWorldDirection(v3(0, 0, 0)).multiplyScalar(10)); fill.intensity = CUR.fill ?? 0.95; } else fill.intensity = 0;
  return { i, u };
}
function renderFrame(t) {
  const { i, u } = stage(t);
  lookPass();
  warm.castShadow = warm.intensity > 0 && !!curLook.indoor;
  sun.castShadow = !CUR.noShadow; // a few crowded night street shots skip the moon shadow to stay inside the frame budget
  renderer.render(scene, camera);
  ctx.filter = (GRADE[curLookName] || GRADE.day) + (CUR.memory ? ' sepia(0.32) saturate(1.15) brightness(1.06)' : ''); ctx.drawImage(glCanvas, 0, 0); ctx.filter = 'none';
  bloom(); grade(t, i, u);
  if (CUR.memory) { // a memory: warm, soft, a little faded
    ctx.fillStyle = 'rgba(255,236,200,0.07)'; ctx.fillRect(0, 0, W, H);
  }
  drawCaption(t);
}

// ---------- boot ----------
async function boot() {
  const loader = new GLTFLoader();
  const names = ['house_a', 'house_b', 'house_c', 'house_d', 'townhall', 'frame', 'bed', 'nightstand', 'curtain', 'dog', 'shoe',
    'st_hydrant', 'st_trashcan', 'st_stopsign', 'st_postbox', 'st_planter', 'st_picket_fence', 'st_gate', 'st_lamp_classic', 'st_bench_park', 'st_hedge', 'st_flowerbed', 'st_crates',
    'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall', 'nt_bush_round', 'nt_bush_flower', 'nt_grass_tuft', 'nt_log',
    'in_rug', 'in_lamp_table', 'in_bookshelf_full', 'in_toy_box', 'in_poster', 'in_corkboard', 'fs_torch',
    'cl_square_clock', 'cl_porch_post', 'cl_mayor_book', 'cl_bike', 'cl_bike_down', 'cl_cast', 'cl_sign_dollar', 'cl_town_edge_sign', 'cl_walker', 'cl_pie'];
  await Promise.all(names.map(async n => G[n] = await loader.loadAsync(`../assets/${n}.glb`)));
  const mc = await (await fetch('../assets/rbx/meta_crowd.json')).json(), mv = await (await fetch('../assets/rbx/meta_cast_v2.json')).json();
  for (const [k, v] of Object.entries(mc)) AVMETA['av_' + k] = v;
  for (const [k, v] of Object.entries(mv)) AVMETA['av2_' + k] = v;
  try { loadClips(await (await fetch('../anims/r6.json')).json()); } catch (e) { console.warn('anims/r6.json missing: procedural walk only'); }
  const crowdFiles = [...new Set(AVN.concat([10, 15, 38]).map(crowdAv))];
  const rb = ['daniel', 'mayor', 'mom', 'friend'].map(a => 'av2_' + a).concat(crowdFiles, ['m_mailbox']);
  await Promise.all(rb.map(async n => RBX[n] = await loader.loadAsync(`../assets/rbx/${n}.glb`)));
  await document.fonts.load('900 40px Cap'); await document.fonts.load('700 40px Fred'); await loadFaces();
  TIMING = await (await fetch('../build/timing.json')).json(); TOTAL = TIMING.total + 1.6;
  buildTown(); buildBedroom(); buildCast(); extraProps(); buildLampFx();
  buildCaptions(); buildSubs();
  CUR.i = 12; CUR.d = 1; bakePiggyPhoto();
  window.EVENTS = buildEvents(); FLASHES = window.EVENTS.filter(e => e.id === 'sting').map(e => e.t);
  if (Q.get('lab')) window.LAB = { THREE, S, CH, cam, look, setLook, v3, camera, renderer, scene, allChars, resetChar, walk, pose, CUR, ctx, glCanvas, CLIPS, CLK, PR, arm, armReset, setClock, piggy, dogPose, leash, ropePts, showBook, stage, SUBS,
    setCurT: x => { curT = x; },
    renderCam(t, f) { stage(t); f(camera, CH, v3); lookPass(); sun.castShadow = !CUR.noShadow; renderer.render(scene, camera); ctx.filter = GRADE[curLookName] || GRADE.day; ctx.drawImage(glCanvas, 0, 0); ctx.filter = 'none'; },
    frame(setup) { allChars.forEach(resetChar); dog.visible = false; armReset(); setup(); lookPass(); renderer.render(scene, camera); ctx.drawImage(glCanvas, 0, 0); } };
  window.TOTAL = TOTAL; window.renderFrame = renderFrame; window.SUBS = SUBS; window.shotStart = shotStart; window.READY = true;
  if (Q.get('t')) renderFrame(+Q.get('t'));
}

// sound-effect cues (absolute seconds), read by the audio mixer (src/audio.py).
// The cut is dry-run here (every shot staged at 60 Hz without rendering) and the object sounds are read off what happens
// on screen: footsteps, every strike of the pole's bell (bellSwing's strikes), every minute jump of the dial (the clunk),
// the iron hand (creak while it bends / swings, a rush when it swoops, the claw clamping, a whoosh when it lifts someone),
// Biscuit's barks (dogPose's bark), the clock's tick (tense lines, only while the dial is in frame), the race (running
// feet + kids while runners are in frame). The user's rule: if something makes a sound it is ON SCREEN when it sounds - the
// dry run drops (and reports in window.SOUND_CHECK, vis false) any object sound whose source is off frame.
// Story beats on top are placed by hand on WORDS of the line (W(line, word)); object beats carry a probe (a world point
// that has to be in frame at that moment) and go through the same check.
function buildEvents() {
  const ev = [], L = i => TIMING.timing[i], at = (i, f) => L(i).start + (L(i).end - L(i).start) * f;
  const W = (i, w, after = 0, fb = 0.5) => { const x = lineWordTime(i, w, L(i).start + after); return x === null ? at(i, fb) : x; }; // absolute word time
  const push = (t, id, o = {}) => { if (t !== null && t >= 0 && t < TOTAL) ev.push({ t: +t.toFixed(3), id, ...o }); };
  const check = []; window.SOUND_CHECK = check;

  // object beats keyed to words: [time, id, opts, probe() -> world point(s) that must be in frame]
  const beats = [];
  const beat = (t, id, o, probe) => beats.push({ t, id, o: o || {}, probe });
  const dogP = () => dog.position.clone().add(v3(0, 0.4, 0)), chP = id => () => CH[id].g.position.clone().add(v3(0, 0.8, 0));
  beat(W(6, 'in'), 'alarm', { g: 0.8 }, () => PR.alarm.getWorldPosition(v3(0, 0, 0)));          // the alarm clock goes off (in frame)
  beat(W(9, 'leash'), 'leash', { g: 0.6 }, () => [dogP(), postRing()]);                                // Biscuit hits the end of his leash
  beat(W(18, 'eighty'), 'splat', { g: 0.9 }, () => PR.pie.getWorldPosition(v3(0, 0, 0)));              // the pie lands face down
  beat(W(22, 'fell'), 'bike', { g: 1 }, () => [PR.bikeRide.getWorldPosition(v3(0, 0, 0)), PR.bikeDown.getWorldPosition(v3(0, 0, 0))]); // Benji's bike goes over
  beat(W(22, 'fell') + 0.42, 'bodyfall', { g: 0.8 }, chP('ben'));
  beat(W(3, 'first') + 0.3, 'bodyfall', { g: 0.6 }, chP('c14'));                                       // yanked back off the line
  beat(W(25, 'fell') + 0.1, 'bodyfall', { g: 0.9 }, chP('dan'));                                       // Daniel's knees give
  beat(W(30, 'grabbed'), 'leash', { g: 0.4 }, () => handPos('dan'));                                   // he unclips the leash
  beat(W(31, 'tied'), 'leash', { g: 0.5 }, () => KB.clone());                                          // the knot cinched on the pole
  beat(W(32, 'pulled'), 'leash', { g: 1.0 }, () => [KB.clone(), handPos('ben')]);                      // the snap tight

  // ---------- 1. dry run ----------
  const DT = 1 / 60, _walk = walk, _bell = bellSwing, _arm = arm, _dogPose = dogPose;
  let walkers = [], strikes = [], armO = null, dogs = [];
  walk = (id, a, b, u, t, o = {}) => { const ch = _walk(id, a, b, u, t, o); walkers.push({ id, o }); return ch; };
  bellSwing = (ss, t, A) => { for (const s of ss) { const h = s + 0.1; if (h > t - DT + 1e-7 && h <= t + 1e-7) strikes.push({ late: t - h, last: s === ss[ss.length - 1] && ss.length > 9 }); } return _bell(ss, t, A); };
  arm = o => { armO = o && o.ext > 0 ? { ext: o.ext, open: o.open ?? 1 } : null; return _arm(o); };
  dogPose = (pos, ry, o = {}) => { const r = _dogPose(pos, ry, o); if (o.bark !== undefined) dogs.push({ d: o.d || dog, dt: (o.t || 0) - o.bark }); return r; };
  const feet = {}, lastStep = {}, segs = [];
  let mh = { r: null, n: -1, i: -1 }, hand = { n: -1 }, lastLift = -9, lastSwoop = -9, lastTick = -1, creakOn = null;
  const creaks = [];
  const foot = v3(0, 0, 0), wp = v3(0, 0, 0), frustum = new THREE.Frustum(), pm = new THREE.Matrix4();
  const inView = p => (Array.isArray(p) ? p : [p]).some(q => q && frustum.containsPoint(q));
  const dist = p => camera.position.distanceTo(Array.isArray(p) ? p[0] : p);
  const surf = (ch, p) => {
    if (curLook.indoor || p.x > 250) return 'wood';
    if (p.y > 0.3) return 'wood';                                          // porch boards, town-hall steps
    if (p.x > -29 && p.x < -5 && p.z > -4 && p.z < 12) return 'stone';    // the square
    if (p.z > 0.5 && p.z < 7.5 && p.x < 170) return 'stone';               // road + sidewalks
    return 'grass';
  };
  // the tense stretches where the clock ticks (while a dial is in frame): the cold open up to "closest", 11:30, 11:40 -> midnight
  const TENSE = [[0, W(0, 'closest')], [L(1).start, L(3).end], [L(4).start, W(4, 'whole')], [L(25).start, L(27).end + 0.2], [L(30).start, W(35, 'midnight')]];
  let bi = 0; beats.sort((a, b) => a.t - b.t);
  for (let n = 0, t = 0; t < TOTAL; n++, t = n * DT) {
    walkers = []; strikes = []; armO = null; dogs = [];
    const { i } = stage(t);
    camera.updateMatrixWorld(true); pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
    const key = i + ':' + CUR.k, indoor = !!curLook.indoor;

    // footsteps: heel strike = the moment a foot is furthest forward (local -Z) in the stride
    const near = walkers.map(w => ({ ...w, ch: CH[w.id] })).map(w => ({ ...w, dist: w.ch.g.position.distanceTo(camera.position) })).sort((a, b) => a.dist - b.dist);
    let runners = 0, kids = 0;
    near.forEach((w, rank) => {
      const ch = w.ch, crowd = /^c\d/.test(w.id); ch.g.updateMatrixWorld(true);
      if (crowd && (w.o.speed || 9) >= 13 && frustum.containsPoint(ch.g.position)) { runners++; if (KIDS.includes(+w.id.slice(1))) kids++; }
      for (const leg of ['LegL', 'LegR']) {
        foot.set(0, -2, 0); ch.P[leg].localToWorld(foot); ch.g.worldToLocal(foot);
        const f = -foot.z, k = key + ':' + w.id + ':' + leg, F = feet[k];
        if (F && F.n === n - 1) {
          const df = f - F.f, mx = Math.max(F.mx, Math.abs(f)), last = lastStep[key + w.id] ?? -9;
          if (F.df > 0 && df <= 0 && f > 0.4 * mx && f > 0.03 && t - last > 0.2 && rank < (crowd ? 4 : 6)) {
            const vis = frustum.containsPoint(ch.g.position), run = (w.o.speed || 9) >= 13;
            const g = clamp(3.2 / Math.max(0.5, w.dist), 0.06, 1) * (vis ? 1 : 0.5) * (crowd ? 0.6 : 1) * (w.o.sneak ? 0.7 : 1) * (run ? 1.25 : 1);
            if (g > 0.07) { push(t, 'step', { s: surf(ch, ch.g.position), g: +g.toFixed(2), run, leg: leg === 'LegL' ? 0 : 1 }); lastStep[key + w.id] = t; }
          }
          feet[k] = { f, df, n, mx };
        } else feet[k] = { f, df: 0, n, mx: 0.1 };
      }
    });

    // the pole's bell: one strike per bellSwing strike, as the clapper reaches the lip (only when the bell is in frame)
    if (strikes.length) {
      CLK.ob.updateMatrixWorld(true); CLK.bell.getWorldPosition(wp);
      for (const s of strikes) {
        const vis = frustum.containsPoint(wp), ts = t - s.late; check.push({ t: +ts.toFixed(2), i, what: 'bell', vis });
        if (vis) push(ts, 'pole_bell', { g: +clamp(14 / Math.max(3, camera.position.distanceTo(wp)), 0.45, 1).toFixed(2), last: s.last || undefined });
      }
    }
    // the dial: a minute jump (the hand was resting, now it moves inside the same shot) = the clunk
    const r = CLK.mh.rotation.z;
    if (mh.n === n - 1 && mh.i === i && mh.still && Math.abs(r - mh.r) > 1e-4 && !CLK.on) {
      CLK.mh.getWorldPosition(wp); const vis = frustum.containsPoint(wp); check.push({ t: +t.toFixed(2), i, what: 'clunk', vis });
      if (vis) push(t, 'clunk', { g: +clamp(10 / Math.max(2, camera.position.distanceTo(wp)), 0.35, 1).toFixed(2) });
    }
    mh = { r, n, i, still: mh.n === n - 1 && Math.abs(r - mh.r) < 1e-5 };
    // the clock's tick: in the tense stretches, every half second while the dial is in frame (tick / tock)
    const tk = Math.floor(t / 0.5);
    if (tk !== lastTick && TENSE.some(([a, b]) => t >= a && t < b) && !indoor) {
      lastTick = tk; const dd = camera.position.distanceTo(DIAL);
      if (frustum.containsPoint(DIAL) && dd < 70) push(tk * 0.5, 'tick1', { g: +clamp(6 / Math.max(2, dd), 0.18, 1).toFixed(2), tock: tk % 2 });
    }
    // the hand: creak while it bends or swings, a rush when it swoops, the clamp, a whoosh when it lifts someone
    if (armO) {
      CLK.ob.updateMatrixWorld(true); const cl = CLK.claw.getWorldPosition(v3(0, 0, 0));
      const piv = [CLK.root, CLK.j1, CLK.j2, CLK.claw].map(o => o.getWorldPosition(v3(0, 0, 0))), pts = [cl];
      for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) pts.push(piv[j].clone().lerp(piv[j + 1], k / 6)); // along the arm, not just its joints
      if (armO.ext < 0.35) pts.push(DIAL);
      const vis = inView(pts), dd = Math.min(...pts.map(p => camera.position.distanceTo(p)));
      if (hand.n === n - 1 && hand.i === i) {
        const dExt = Math.abs(armO.ext - hand.ext) / DT, vel = cl.clone().sub(hand.cl).divideScalar(DT), sp = vel.length();
        const bend = (dExt > 0.04 && armO.ext < 0.999) || (sp > 0.25 && sp < 14);
        if (bend) {
          if (creakOn && t - creakOn.e < 0.2) { creakOn.e = t; creakOn.vis = creakOn.vis || vis; creakOn.d = Math.min(creakOn.d, dd); }
          else { creakOn = { s: t, e: t, vis, d: dd, i }; creaks.push(creakOn); }
        }
        if (sp > 14 && hand.sp <= 14 && t - lastSwoop > 0.8) { check.push({ t: +t.toFixed(2), i, what: 'swoop', vis }); if (vis) push(t - 0.1, 'whoosh', { g: 0.5 }); lastSwoop = t; }
        if (armO.open <= 0.3 && hand.open > 0.3) { check.push({ t: +t.toFixed(2), i, what: 'clamp', vis }); if (vis) push(t, 'clamp', { g: +clamp(16 / Math.max(3, dd), 0.5, 1).toFixed(2) }); }
        if (armO.open <= 0.3 && vel.y > 2.5 && hand.vy <= 2.5 && t - lastLift > 1.2) { check.push({ t: +t.toFixed(2), i, what: 'lift', vis }); if (vis) push(t - 0.05, 'lift', { g: 0.8 }); lastLift = t; }
        hand = { n, i, ext: armO.ext, open: armO.open, cl, sp, vy: vel.y };
      } else hand = { n, i, ext: armO.ext, open: armO.open, cl, sp: 0, vy: 0 };
    }
    // Biscuit's bark (dogPose's bark time), only with the dog in frame
    for (const d of dogs) if (d.dt >= -1e-7 && d.dt < DT - 1e-7) {
      const p = d.d.position.clone().add(v3(0, 0.4, 0)), vis = frustum.containsPoint(p); check.push({ t: +t.toFixed(2), i, what: 'bark', vis });
      if (vis) push(t, 'bark', { g: +clamp(5 / Math.max(1, camera.position.distanceTo(p)), 0.45, 1).toFixed(2) });
    }
    // word-keyed object beats due in this frame
    while (bi < beats.length && beats[bi].t < t + DT) {
      const b = beats[bi++]; if (b.t < t - DT) continue;
      const p = b.probe ? b.probe() : null, vis = !p || inView(p); check.push({ t: +b.t.toFixed(2), i, what: b.id, vis });
      if (vis) push(b.t, b.id, b.o);
    }

    // what the ambience is under this frame
    let crowd = 0; for (const ch of allChars) if (/^c\d/.test(ch.id) && ch.g.userData.active) crowd++;
    const amb = indoor ? 'room_night' : curLookName === 'morning' ? 'day' : curLookName;
    const st = { amb, crowd: crowd >= 6 && runners < 4 ? (i >= 44 ? 'end' : 'town') : '', fire: !indoor && camera.position.x > 120 && curLook.night,
      race: runners >= 4 ? 'race' : '', kids: kids >= 1 && runners >= 4 ? 'kids' : '' };
    const cur = segs[segs.length - 1];
    if (cur && ['amb', 'crowd', 'fire', 'race', 'kids'].every(k => cur[k] === st[k])) cur.e = t + DT;
    else segs.push({ ...st, s: t, e: t + DT });
  }
  walk = _walk; bellSwing = _bell; arm = _arm; dogPose = _dogPose;
  // the hand's iron creak: one cue per bend, as long as the bend (heard only if the hand was in frame)
  for (const c of creaks) { check.push({ t: +c.s.toFixed(2), i: c.i, what: 'iron', vis: c.vis }); if (c.vis && c.e - c.s > 0.08) push(c.s, 'iron', { dur: +Math.min(3, c.e - c.s + 0.25).toFixed(3), g: +clamp(18 / Math.max(3, c.d), 0.45, 1).toFixed(2) }); }
  const bed = (field, val, id, extra = {}) => {
    let run = null;
    const out = () => push(run.s, id, { dur: +(run.e - run.s).toFixed(3), ...extra, ...(field === 'crowd' ? { kind: run.v } : {}) });
    for (const s of segs) {
      const v = s[field]; const ok = val === undefined ? !!v : v === val;
      if (ok && run && Math.abs(run.e - s.s) < 0.02 && run.v === v) run.e = s.e;
      else if (ok) { if (run) out(); run = { s: s.s, e: s.e, v }; }
    }
    if (run) out();
  };
  for (const a of ['day', 'night', 'dusk', 'fog', 'room_night']) bed('amb', a, 'amb', { kind: a });
  bed('fire', true, 'fire'); bed('crowd', undefined, 'murmur', {}); bed('race', 'race', 'stampede'); bed('kids', 'kids', 'kids');
  // doors banging along the street as the town sets off at 11:30 (the houses are in the telephoto race frame)
  for (const s of segs) if (s.race && s.s >= L(4).start && s.s < L(4).end) { [0.15, 0.55, 1.05].forEach((o, j) => { if (s.s + o < s.e) push(s.s + o, j === 1 ? 'door_open' : 'door_close', { g: 0.45 - 0.08 * j }); }); break; }

  // ---------- 2. score beats on words (no on-screen source: hits, stings, swells, the crash-zoom rush) ----------
  for (const [k, list] of Object.entries(SUBS)) for (const o of list) if (o.s.crash) push(shotStart(+k) + o.tc - 0.12, 'zoom');  // every crash zoom
  push(0.02, 'boom', { g: 0.5 });
  push(W(1, 'grabs'), 'hit', { g: 0.6 }); push(W(1, 'one'), 'gasp', { g: 0.5 });
  push(W(2, 'back'), 'sting');
  push(W(3, 'comes'), 'rumble'); push(W(3, 'first'), 'gasp');
  push(W(4, 'whole'), 'whoosh', { g: 0.45 });
  push(shotStart(5), 'whoosh', { g: 0.35 }); push(W(5, 'dollar'), 'hit', { g: 0.45 });
  push(shotStart(7) - 0.2, 'whoosh', { g: 0.35 });
  push(W(10, 'long'), 'hit', { g: 0.35 });
  push(W(17, 'took'), 'hit', { g: 0.5 });
  push(W(19, 'untouched'), 'gasp', { g: 0.45 });
  push(W(20, 'miracle'), 'hit', { g: 0.4 });
  push(W(22, 'broke'), 'hit', { g: 0.5 });
  push(W(23, 'run'), 'hit', { g: 0.4 });
  push(W(27, 'closest'), 'boom', { g: 0.45 });
  push(W(29, 'ten'), 'hit', { g: 0.45 });
  push(W(35, 'midnight'), 'boom', { g: 0.6 });
  push(W(38, 'one'), 'sting', { g: 0.8 });
  push(W(39, 'empty') + 0.1, 'swell', { g: 0.35 });
  push(W(40, 'grinned'), 'swell', { g: 0.3 });
  push(shotStart(41), 'whoosh', { g: 0.3 }); push(shotStart(44), 'whoosh', { g: 0.3 });
  push(W(44, 'whole'), 'cheer', { g: 0.35 });
  // a low drone under the dread (the hand coming, the nights at the line, 11:40 -> midnight)
  [[0, L(3).end + 0.3], [W(25, 'at'), L(27).end + 0.2], [W(34, 'five'), L(39).end + 0.4]].forEach(([a, b]) => push(a, 'drone', { dur: +(b - a).toFixed(3) }));
  // the count, for the log: the twelve at midnight
  const mid = ev.filter(e => e.id === 'pole_bell' && e.t >= L(35).start - 0.1 && e.t < L(39).end + 0.5);
  window.BELL_COUNT = { midnight: mid.length, twelfth: mid[11] ? +(mid[11].t - W(39, 'twelfth')).toFixed(2) : null };
  return ev.sort((a, b) => a.t - b.t);
}
boot();
