// "In this town, never be the closest" — three.js animation engine.
// Every frame is computed statelessly from time t, so rendering is deterministic.
// Assets come from Blender (assets/*.glb). Timing comes from build/timing.json (narration).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
// ---- engine v2 modules (docs/ENGINE_V2.md) ----
import * as FC from './lib/faces.js';     // word-keyed faces, mouth flaps, blinks, one gesture per line
import * as LKS from './lib/looks.js';    // measured looks (day, night, suspense...), light events, 2D grade
import * as CAMV2 from './lib/camera.js'; // camera grammar v2 (push, follow, crane, scale, ots...)
import * as MV from './lib/moves.js';     // locomotion and big body moves (sprint, jump, fall, kneel, crawl...)
import { applyIX, IX } from './lib/interact.js'; // two-person interactions (hug, carry, pull-up, push, hands, grab)
import { buildCrowd, crowdFrame, hideCrowd, crowdCentroid } from './lib/crowd.js'; // role-coloured crowds, one group state
import { createFX } from './lib/fx.js';  // particles, crust / turn-to-stone, healing light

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
  // night as the reference's sunset (REFERENCE_STYLE 7.1): dusk-blue to violet, clouds lit warm from below by the town, no star field
  night: paintSky({ seed: 37, sunAt: MOON_AT, below: '#5a4256', haze: 'rgba(255,150,110,0.55)', stars: 120,
    grad: [[0, '#1c2a5e'], [0.45, '#2f3f82'], [0.75, '#5a4f92'], [0.9, '#a86a8a'], [1, '#e89a78']],
    glow: [[360, 'rgba(150,150,220,0.3)'], [90, 'rgba(220,210,250,0.45)']],
    clouds: { n: 30, shade: 'rgba(70,60,110,0.9)', body: 'rgba(150,110,150,0.9)', rim: 'rgba(255,176,120,0.95)', alpha: 0.9 },
    hills: [['rgba(60,46,78,0.8)', 24, 22, 3], ['rgba(36,28,52,0.92)', 14, 12, 7]] }),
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
for (const [k, o] of Object.entries(LKS.skyPaints(v3))) SKIES[k] = paintSky(o); // LOOKS2: day2 / night2 / dark / cold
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

const LOOKS = LKS.buildLooks(v3); // LOOKS2 (web/lib/looks.js): day hope morning cold dusk night suspense interior interiorDay (+ old aliases)
let curLook = null, curLookName = 'day';
function look(name, focus = v3(0, 0, 0)) {
  name = (CUR.sub && CUR.sub.s.look) || name; // a sub-shot { look: 'suspense' } overrides the shot's look
  const L = LOOKS[name]; curLook = L; curLookName = name;
  LKS.applyRig(L, { scene, THREE, hemi, sun, renderer, skyMat, SKIES, stars, moon, focus });
  waterLook(L.wl, L);
  setWindows(L.windows);
  lampFx(L.lamps, focus, !!L.indoor, L.prac);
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
for (const f of FC.FACE_FILES) FACE_PNG['f_' + f] = f;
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
function lampFx(on, focus, indoor, pk = 3.2) {
  for (const o of LAMP_OBJS) o.visible = on;
  prac.intensity = 0; prac.distance = 9;
  if (!indoor) return;
  let best = null, bd = 1e9; // the room's own lamp nearest the action lights it
  for (const L of LAMPS) { if (!L.glass || !LAMP_FX[L.name].inside) continue; const d = L.glass.distanceToSquared(focus); if (d < bd) { bd = d; best = L; } }
  if (best && bd < 100) { prac.position.copy(best.glass); prac.intensity = on ? pk : pk * 0.4; }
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
// face variants made from any face image at first use (cached): '#b' = eyes shut (a blink), '#m' = mouth open (a talk flap).
// The ink strokes are split into connected blobs: eyes = roundish blobs in the upper half (brows are flat, so they stay),
// mouth = the blobs in the lower half. A face with no such eyes (happy arcs) or an already open mouth has no variant (null).
const FVAR = {};
function faceVar(kind, v) {
  const key = kind + '#' + v; if (key in FVAR) return FVAR[key];
  const img = face(kind).image; if (!img || !img.width) return FVAR[key] = null;
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.drawImage(img, 0, 0, N, N);
  const d = g.getImageData(0, 0, N, N).data, lab = new Int32Array(N * N).fill(-1), comps = [], st = [];
  const ink = j => d[j * 4 + 3] > 110 && d[j * 4] + d[j * 4 + 1] + d[j * 4 + 2] < 330;
  for (let j0 = 0; j0 < N * N; j0++) {
    if (lab[j0] >= 0 || !ink(j0)) continue;
    const cc = { x0: N, y0: N, x1: 0, y1: 0, n: 0 }; lab[j0] = comps.length; st.push(j0);
    while (st.length) { const j = st.pop(), x = j % N, y = (j / N) | 0; cc.n++; cc.x0 = Math.min(cc.x0, x); cc.x1 = Math.max(cc.x1, x); cc.y0 = Math.min(cc.y0, y); cc.y1 = Math.max(cc.y1, y);
      for (const k of [j - 1, j + 1, j - N, j + N]) if (k >= 0 && k < N * N && lab[k] < 0 && Math.abs((k % N) - x) <= 1 && ink(k)) { lab[k] = comps.length; st.push(k); } }
    if (cc.n > 12) comps.push(cc);
  }
  const W_ = cc => cc.x1 - cc.x0 + 1, H_ = cc => cc.y1 - cc.y0 + 1, CY = cc => (cc.y0 + cc.y1) / 2;
  const box = L => L.reduce((b, cc) => ({ x0: Math.min(b.x0, cc.x0), y0: Math.min(b.y0, cc.y0), x1: Math.max(b.x1, cc.x1), y1: Math.max(b.y1, cc.y1) }), { x0: N, y0: N, x1: 0, y1: 0 });
  g.fillStyle = g.strokeStyle = '#111'; g.lineCap = 'round';
  if (v === 'b') {
    const fill = cc => cc.n / (W_(cc) * H_(cc)); // dots are solid, slanted brows are thin strokes; big ringed eyes are wide
    const eyes = comps.filter(cc => CY(cc) < 0.56 * N && H_(cc) > 10 && W_(cc) < 0.45 * N && ((H_(cc) >= 0.6 * W_(cc) && fill(cc) > 0.5) || (W_(cc) > 0.12 * N && H_(cc) >= 0.7 * W_(cc))));
    if (!eyes.length) return FVAR[key] = null;
    const lowY = Math.max(...eyes.map(CY)); eyes.splice(0, eyes.length, ...eyes.filter(cc => CY(cc) > lowY - 0.06 * N)); // brows sit above the eyes: keep them
    const all = box(eyes), mid = (all.x0 + all.x1) / 2;
    if (all.x1 - all.x0 < 0.2 * N) return FVAR[key] = null;
    for (const b0 of [{ ...all, x1: Math.floor(mid) - 3 }, { ...all, x0: Math.ceil(mid) + 3 }]) {
      const b = eyes.filter(cc => cc.x1 > b0.x0 && cc.x0 < b0.x1).reduce((b, cc) => ({ x0: Math.min(b.x0, Math.max(cc.x0, b0.x0)), y0: Math.min(b.y0, cc.y0), x1: Math.max(b.x1, Math.min(cc.x1, b0.x1)), y1: Math.max(b.y1, cc.y1) }), { x0: N, y0: N, x1: 0, y1: 0 });
      if (b.x1 <= b.x0) return FVAR[key] = null;
      const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, y = b.y0 + h * 0.62;
      g.clearRect(b.x0 - 2, b.y0 - 2, w + 4, h + 4);
      g.lineWidth = Math.max(5, Math.min(10, w * 0.22)); const ex = w > 0.12 * N ? -0.1 : 0.15; g.beginPath(); g.moveTo(b.x0 - w * ex, y); g.quadraticCurveTo((b.x0 + b.x1) / 2, y + Math.min(6, h * 0.12), b.x1 + w * ex, y); g.stroke();
    }
  } else {
    const mo = comps.filter(cc => CY(cc) > 0.55 * N);
    if (!mo.length) return FVAR[key] = null;
    const b = box(mo), w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
    if (h > 0.5 * w && w > 30 && mo.reduce((a, cc) => a + cc.n, 0) / (w * h) > 0.45) return FVAR[key] = null; // already an open mouth
    g.clearRect(b.x0 - 3, b.y0 - 3, w + 6, h + 6);
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2 + 2, rx = Math.max(13, Math.min(34, w * 0.36)), ry = Math.max(10, rx * 0.72);
    g.fillStyle = '#1a0c0c'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 2 * PI); g.fill();
    g.fillStyle = '#b84a52'; g.beginPath(); g.ellipse(cx, cy + ry * 0.45, rx * 0.6, ry * 0.4, 0, 0, 2 * PI); g.fill();
  }
  return FVAR[key] = c;
}
function headTex(skin, kind) {
  const key = skin + kind; if (HEADS[key]) return HEADS[key];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const vi = kind.indexOf('#'), src = vi > 0 ? faceVar(kind.slice(0, vi), kind.slice(vi + 1)) : face(kind).image;
  g.fillStyle = skin; g.fillRect(0, 0, 256, 256); g.drawImage(src, 0, 0, 256, 256);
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
  const skin = o.skin || '#' + new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace);
  inner.traverse(n => {
    if (!n.isMesh) return; n.castShadow = n.receiveShadow = true; n.material = n.material.clone();
    if (o.pale) { n.material.color = new THREE.Color(0xaabccc); n.material.emissive = new THREE.Color(0x1c2a38); }
  });
  P.HeadMesh.material = new THREE.MeshStandardMaterial({ roughness: 0.6, color: o.pale ? 0xb8c6d2 : 0xffffff, emissive: o.pale ? 0x1c2a38 : 0x000000 });
  const ch = { id, g, P, o, face: null, sc: AV_SCALE * (m.height || 1) };
  const fkey = k => (!o.pale && fmap[k]) || k, hskin = o.pale ? '#c8d4de' : skin;
  ch.setFace = k => { if (ch.face !== k || ch._fv) { P.HeadMesh.material.map = headTex(hskin, fkey(k)); P.HeadMesh.material.needsUpdate = true; ch.face = k; ch._fv = null; } };
  // a blink ('b') or a mouth-open talk flap ('m') over the current face, for this frame only (false if the face has none)
  ch.faceVar = v => { if (ch._fv === v) return true; const b = fkey(ch.face); if (!faceVar(b, v)) return false; P.HeadMesh.material.map = headTex(hskin, b + '#' + v); P.HeadMesh.material.needsUpdate = true; ch._fv = v; return true; };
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
const MVH = { THREE, clip, aim, rot, CLIPS }; // the joint helpers lib/moves.js applies its moves with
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
  ch._lk = null; ch._fs = null; ch._mouth = ch._walk = ch._lie = ch._talked = ch._listen = false; ch.setFace(ch.o.face || 'normal'); setOpacity(ch, 1);
  resetStory(ch);
}
function setOpacity(ch, a) {
  if (ch._op === a) return; ch._op = a;
  ch.g.traverse(n => { if (n.isMesh) { n.material.transparent = a < 1; n.material.opacity = a; n.material.depthWrite = a >= 1; } });
}
// show a character: pos, facing angle (0 faces -Z), pose options
function S(id, pos, ry = 0, p = {}) {
  const ch = CH[id]; ch.g.visible = !ch.o.reflOnly; ch.g.userData.active = true;
  ch.g.position.copy(pos); ch.g.rotation.y = ry;
  if (p.face) ch.setFace(FC.faceKey(p.face));
  if (p.faces || p.say || p.blink !== undefined) ch._fs = { faces: p.faces, say: p.say, blink: p.blink, who: p.who };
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
  ch._walk = p.walk !== undefined && !p.sit && !p.lie; ch._lie = !!p.lie;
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
    const tk = p.talk === true ? 1 : p.talk, W = lineWords(), T = curT, QW = quoteWords(CUR.i);
    let mouth = false; ch._talked = true;
    for (let j = 0; j < W.length; j++) {
      if (!QW[j]) continue; // in a line with quotes only the quoted words are spoken (not "Mom said")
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
    ch._mouth = mouth;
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
  // --- big body moves (lib/moves.js): p.mv = one move descriptor or an array (applied in order, each with its own m.w) ---
  if (p.mv) for (const m of [].concat(p.mv)) if (m) {
    MV.applyMove(B, g, m, MVH, m.w ?? 1);
    if (m.face && !p.face && !ch._fs) ch.setFace(FC.faceKey(m.face)); // the move's face snaps on its beat; an authored face / faces timeline wins
    if (m.mouth) ch.faceVar('m');                                       // mouth-open flap (no-op when the face has no variant)
  }
  if (p.ix) applyIX(ch, B, p.ix); // two-person interactions (lib/interact.js): the plan overrides only the joints it names
  // --- authored head direction on top ---
  if (p.headX || p.headY) rot(B, 'Head', -(p.headX || 0), p.headY || 0, 0);
  // --- write the pose ---
  for (const k of JK) { P[k].quaternion.copy(B[k].q); P[k].position.copy(ch.base[k]).add(B[k].p); }
  if (p.lie) g.rotation.set(-PI / 2, g.rotation.y + PI, 0); // on the back, head toward -Z (the pillow), face up
  // blink now and then (normal faces only)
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
// ---------- the life layer (ANIMATOR 2): runs after the shot has posed everyone, before lookPass ----------
// Absolute time (curT), so breathing, blinks and business carry straight across a cut.
// quoted words of a line (true per word); a line without quote marks counts every word as spoken
const QWC = {};
function quoteWords(i) {
  if (QWC[i]) return QWC[i]; const W = (TIMING && TIMING.timing[i] && TIMING.timing[i].words) || [];
  if (!W.some(w => w.w.includes('"'))) return QWC[i] = W.map(() => true);
  let inq = false; return QWC[i] = W.map(w => { const n = (w.w.match(/"/g) || []).length, open = /^["“]/.test(w.w), r = inq || open; if (n % 2) inq = !inq; return r; });
}
// quoted stretches of a line as absolute [s, e]
const QSC = {};
function quoteSegs(i) {
  if (QSC[i]) return QSC[i]; const W = (TIMING.timing[i] && TIMING.timing[i].words) || [], QW = quoteWords(i), out = [];
  W.forEach((w, j) => { if (!QW[j]) return; const L = out[out.length - 1]; if (L && j === L.j + 1) { L.e = w.e; L.j = j; } else out.push({ s: w.s, e: w.e, j }); });
  return QSC[i] = out;
}
// who speaks in a line (one id, or one per quoted stretch); listeners' heads turn to them, their mouth flaps on the words
const SPK = { 13: 'mom', 14: 'ben', 28: 'hollow', 36: 'hollow', 37: 'hollow', 38: 'hollow', 39: 'hollow', 40: 'hollow', 45: ['mom', 'hollow'], 46: 'dan', 47: 'hollow', 50: 'dan', 51: 'ben', 52: 'hollow' };
function speakers() { // the quoted stretches that are live now (started, not yet faded out), oldest first
  const L = SPK[CUR.i]; if (!L || !TIMING) return []; const Q = quoteSegs(CUR.i), out = [];
  for (let k = 0; k < Q.length; k++) if (curT >= Q[k].s - 0.5 && curT <= Q[k].e + 1.6) out.push({ id: Array.isArray(L) ? L[Math.min(k, L.length - 1)] : L, s: Q[k].s, e: Q[k].e });
  return out;
}
const _ql = new THREE.Quaternion(), _el = new THREE.Euler(), _vl = v3(0, 0, 0), _db = new THREE.Box3();
const addRot = (J, x, y, z) => { if (x || y || z) J.quaternion.premultiply(_ql.setFromEuler(_el.set(x, y, z))); };
function lifePass() {
  const T = curT, SP = speakers().filter(q => CH[q.id] && CH[q.id].g.userData.active && CH[q.id].g.visible);
  for (const q of SP) { const c = CH[q.id]; c.g.updateMatrixWorld(true); q.ch = c; q.head = c.P.Head.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.25, 0)); }
  const cur = SP.filter(q => T >= q.s - 0.15 && T <= q.e + 0.7).pop(), sp = cur ? cur.ch : null;
  for (const ch of allChars) {
    if (!ch.g.userData.active || !ch.g.visible || ch.g.scale.x < 0.5) continue;
    const P = ch.P, hol = ch.id === 'hollow', ph = ch.ph, h = ch.hs;
    // breathing (chest up, shoulders out, head counters) and a slow weight shift: on top of clips and held arms
    if (!ch._walk && !ch._lie) {
      const bp = hol ? 5.4 : 3.2 + 1.3 * ph, br = Math.sin(2 * PI * T / bp + ph * 6.3), A = hol ? 0.6 : 1;
      const ws = Math.sin(2 * PI * T / (6.5 + 3 * hash(h, 11)) + ph * 4);
      addRot(P.Torso, 0.014 * br * A, 0, 0.016 * ws * A);
      addRot(P.ArmL, 0, 0, -0.022 * (br + 1) * A); addRot(P.ArmR, 0, 0, 0.022 * (br + 1) * A);
      addRot(P.Head, -0.01 * br * A, 0, -0.012 * ws * A);
    }
    // faces (lib/faces.js): the shot's word-keyed face timeline, mouth flaps / face cycling on this character's quoted words
    // with one gesture per line, and blinks every 3-5 s. A shot that used the old `talk` pose option keeps its own mouth.
    if (!(ch._talked && !ch._fs) && !(ch.face && ch.face.includes('#'))) {
      const fs = ch._fs || { say: sp === ch ? { nods: true } : false, blink: !hol }, W = lineWords();
      const spans = fs.say ? FC.spansFor(ch.id, W, fs.who !== undefined ? fs.who : SPK[CUR.i]) : [];
      const busy = { R: P.ArmR.quaternion.w < 0.95, L: P.ArmL.quaternion.w < 0.95 }; // an arm already raised over ~36 degrees
      const r = FC.faceFrame(T, { words: W, s0: shotStart(CUR.i), seed: h, base: ch.face, spans, busy }, fs);
      if (r.face !== ch.face) ch.setFace(r.face);
      if (r.v) ch.faceVar(r.v);
      for (const [j, x, y, z] of r.rots) addRot(P[j], x, y, z);
    } else if (ch._mouth && ch.face !== 'talk' && ch.face !== 'normal') ch.faceVar('m');
    // listeners turn their heads to whoever is speaking (staggered, springy), then drift back after the quote
    if (ch._listen && SP.length) {
      const L = ch._lk; let to = L && L.to && L.to.isVector3 ? L.to.clone() : null, w = L ? L.w : 0;
      for (const q of SP) {
        if (q.ch === ch) continue;
        const d0 = 0.08 + 0.32 * hash(h, 13), turn = Math.min(1, clamp(spr(T - q.s - d0, 2.2, 0.6), 0, 1.1)) * (1 - ease(clamp((T - q.e - 0.45 - d0) / 0.5)));
        if (turn <= 0.01) continue; to = to ? to.lerp(q.head, turn) : q.head.clone(); w = Math.max(w * (1 - turn), 0.75 * turn, w);
      }
      if (to) ch._lk = { to, w };
    }
  }
  // a door swinging open through the lens (the bell shot, 48) would fill the frame with green for a frame or two: skip it there
  if (SHG.visible && PR.inDoor && PR.inDoor.rotation.y > 0.05) { _db.setFromObject(PR.inDoor); if (_db.distanceToPoint(camera.position) < 0.2) PR.inDoor.visible = false; }
  // lamps: every street-lamp halo shimmers a little, gas torches flicker more
  for (const o of LAMP_OBJS) { const K = o.userData.k; if (!K || !o.isSprite) continue; const n = o.id * 1.7; o.scale.setScalar(K.halo * (1 + (K.flick ? 0.1 : 0.03) * (Math.sin(T * 13 + n) * 0.6 + Math.sin(T * 31 + n * 2) * 0.4))); }
}
// gas-lantern flicker (0.9..1.1), a function of time
const flick = (t, k = 0) => 1 + 0.05 * Math.sin(t * 17 + k) + 0.035 * Math.sin(t * 29 + 1.3 + k * 2) + 0.02 * Math.sin(t * 53 + 0.7 + k * 3);
// a clock hand's tick: a kick forward on every half second (the escapement), springing back (radians, add to a hand's rotation.z)
const tick = t => { const d = ((t % 0.5) + 0.5) % 0.5; return -0.06 * Math.exp(-d * 11) * Math.sin(Math.min(d * 60, PI * 3)); };
// small business for people waiting (the queue, the room): every few seconds each one checks a watch, glances at a neighbour,
// shifts their weight or rubs their hands. k: their place in the line, near: a neighbour's head (or null)
function business(id, k, near, o = {}) {
  const ch = CH[id]; if (!ch || !ch.g.visible) return; const h = ch.hs, per = 4.6 + 2.4 * hash(h, 21), T = curT + hash(h, 22) * per;
  const n = Math.floor(T / per), x = T - n * per, kind = Math.floor(hash(h, n + 31) * (near ? 4 : 3)), len = 1.5 + 0.6 * hash(h, n + 32);
  const w = clamp(spr(x, 3, 0.55), 0, 1.15) * (1 - ease(clamp((x - len) / 0.35))); if (w <= 0.01) return;
  const P = ch.P;
  if (kind === 0) { // a look at the watch: the wrist comes up, the head goes down to it
    if (o.noWrist) return; wristUp(id, w * 0.9); ch._lk = { to: watchPos(id), w: 0.85 * Math.min(1, w) };
  } else if (kind === 1) { // weight onto one leg, a hip out
    const s = hash(h, n + 33) > 0.5 ? 1 : -1; addRot(P.Torso, 0, 0.06 * s * w, 0.05 * s * w); addRot(P.LegL, 0, 0, -0.05 * s * w); addRot(P.LegR, 0, 0, -0.05 * s * w);
  } else if (kind === 2) { // rubs the hands together in front (nervous, cold)
    ch.g.updateMatrixWorld(true); const r = Math.sin(curT * 9 + h) * 0.05;
    armTo(id, 'L', ch.g.localToWorld(v3(0.05 + r, 1.15, -0.5)), 0.85 * Math.min(1, w)); armTo(id, 'R', ch.g.localToWorld(v3(-0.05 - r, 1.15, -0.5)), 0.85 * Math.min(1, w));
  } else { // a glance at the neighbour (a murmur: two small nods)
    ch._lk = { to: near, w: 0.85 * Math.min(1, w) }; addRot(P.Head, -0.05 * Math.max(0, Math.sin(x * 9)) * w, 0, 0);
  }
}
// anticipation and follow-through on a move from local t0 to t1: a lean back before it starts, into it while moving,
// then the body carries past upright on the stop and settles (a = strength)
function moveLean(id, t0, t1, a = 1) {
  const t = CUR.lt; let x;
  if (t < t0) x = 0.08 * ease(clamp((t - t0 + 0.3) / 0.3));
  else if (t < t1) x = 0.08 - 0.21 * ease(clamp((t - t0) / 0.22));
  else x = -0.13 * Math.cos((t - t1) * 11) * Math.exp(-(t - t1) * 5);
  addRot(CH[id].P.Torso, x * a, 0, 0); addRot(CH[id].P.Head, -0.4 * x * a, 0, 0);
}
// steam: soft puffs rising, swelling and fading on a loop (a hot cup, fresh bread)
function steam(pos, t, o = {}) {
  if (!PR.steam) {
    const tx = glowTex([[0, 'rgba(255,252,246,1)'], [0.4, 'rgba(255,246,232,0.55)'], [1, 'rgba(255,255,255,0)']]);
    PR.steam = new THREE.Group(); for (let k = 0; k < 5; k++) PR.steam.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthWrite: false, transparent: true, fog: true }))); world.add(PR.steam);
  }
  const G = PR.steam, s = o.s || 1; G.visible = true; G.position.copy(pos);
  G.children.forEach((sp, k) => { const x = ((t * (o.rate || 0.5) + k / 5) % 1 + 1) % 1; sp.position.set(Math.sin(x * 5 + k * 2) * 0.05 * s + x * 0.04 * s, x * 0.5 * s, Math.cos(x * 4 + k) * 0.03 * s); sp.scale.setScalar((0.05 + 0.2 * x) * s); sp.material.opacity = Math.min(0.85, Math.sin(PI * Math.min(1, x * 1.3)) * 0.5 * (o.a ?? 1)); });
}
// ---- engine v2 helpers (docs/ENGINE_V2.md) ----
// walk (or o.run: sprint) along a polyline [[x,z],...], the stride locked, the corners rounded; o.mv adds moves on top
function walkPath(id, pts, t, o = {}) {
  const ch = CH[id], q = MV.pathWalk(pts, t, o);
  const loco = o.run ? MV.sprint({ dist: q.dist, sc: ch.sc, ph: ch.ph, amp: o.amp ?? 1, w: q.moving })
                     : MV.walkCycle({ dist: q.dist, sc: ch.sc, ph: ch.ph, clips: CLIPS, t, w: q.moving, sad: o.sad, amp: o.amp });
  const { run, amp, sad, speed, t0, round, accel, y, ...rest } = o;
  S(id, v3(q.x, y ?? gy(q.x, q.z), q.z), q.ry, { t, ...rest, mv: [loco, ...[].concat(o.mv || [])] }); return q;
}
// a move that carries its own root motion, from a fixed start (jump, fall, recoil, stumble, kneel, slump...)
function M_(id, pos, ry, m, o = {}) { return S(id, pos, ry, { t: CUR.lt, ...o, mv: [].concat(m) }); }
// role-coloured crowds (lib/crowd.js): CROWDS[name] built at boot; crowd(name, TL) poses it for this frame (TL = [[t0, state, opts], ...])
const CROWDS = {};
const CH_H = { clip, rot, aim, CLIPS };
const crowdDeps = () => ({ THREE, RBX, AVMETA, headTex, faceVar, parent: world, AV_SCALE });
function crowd(name, TL, lt = CUR.lt) { const C = CROWDS[name]; if (!C) return null; C.stats = crowdFrame(C, lt, TL, camera, CH_H); return C; }
// particles / crust / stone (lib/fx.js): created in boot (FXS), CRUST is the town's Grey crust group
let FXS = null, CRUST = null;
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
const _wUp = v3(0, 1, 0);
// cut-away walls of the shop interior (a film set): spec.cut = ['front', 'ceil', 'left', 'right', 'back'] hides those for the shot
function cutWalls(list = []) { if (!PR.inWalls) return; for (const k in PR.inWalls) for (const n of PR.inWalls[k]) n.visible = !list.includes(k); }
function cam(p0, p1, l0, l1, u, fov = 50, shake = 0, t = 0) {
  const o = CUR.sub; cutWalls(o && o.s.cut); let roll = 0, f = fov, zoom = 1, wUpOn = false;
  camera.up.set(0, 1, 0);
  if (!o) { // fallback for a line without an authored list: the shot's own move, linear, nothing added
    const e = clamp(u); camera.position.copy(p0).lerp(p1, e); _c0.copy(l0).lerp(l1, e);
  } else if ((CAM_V2 || o.s.mv) && !o.s.trkW && !o.s.legacy) { // ---- camera grammar v2 (lib/camera.js, docs/ENGINE_V2.md §camera) ----
    const s = o.s, O = frameOf(s.fr), A = a => a && (O ? [a[0] + O.x, a[1] + O.y, a[2] + O.z] : a);
    const spec = { ...s, L: A(s.L), L1: A(s.L1), P: A(s.P), P1: A(s.P1), fg: A(s.fg), kid: A(s.kid), top: A(s.top) };
    if (s.trk) { const ch = CH[s.trk[0]], of = s.trk[1] || [0, 1.5, 0], w = s.trk[2] ?? 1, p = ch.g.position; spec.L = (spec.L || [p.x, p.y, p.z]).map((x, j) => lerp(x, [p.x, p.y, p.z][j] + of[j], w)); }
    const c = CAMV2.shotCam(spec, CUR.st, Math.max(0.01, o.t1 - o.t0), { t: curT, i: CUR.i * 7 + CUR.k, pos: id => { const p = CH[id].g.position; return [p.x, p.y, p.z]; } });
    CAMV2.applyCam(camera, c); _c0.set(c.target[0], c.target[1], c.target[2]);
    if (!s.keepNear) clearLens(s.clearR || 0.7);
    return;
  } else {
    const s = o.s, su = CUR.su, O = frameOf(s.fr);
    const V = a => v3(a[0], a[1], a[2]).add(O || _cd.set(0, 0, 0));
    const La = V(s.L), Lb = s.L1 ? V(s.L1) : La.clone();
    _c0.copy(La).lerp(Lb, su);
    if (s.trkW) { _c0.copy(watchPos(s.trkW)); if (s.L) _c0.add(v3(...(s.trkO || [0, 0, 0]))); }
    if (s.trk) { const ch = s.trk[0] === 'dog' ? { g: dog } : CH[s.trk[0]], of = s.trk[1] || [0, 1.5, 0], w = s.trk[2] ?? 1; _c1.copy(ch.g.position).add(v3(of[0], of[1], of[2])); _c0.lerp(_c1, w); }
    const k = 1 / (1 + (s.push || 0)); // distance factor at the end of the sub-shot
    if (s.a !== undefined) {
      const a = (s.a + (s.pan || 0) * su) * PI / 180, el = (s.e + (s.de || 0) * su) * PI / 180, r = s.r * lerp(1, k, su);
      camera.position.set(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)).multiplyScalar(r).add(_c0);
    } else {
      const Pa = V(s.P), Pb = s.P1 ? V(s.P1) : Pa.clone().sub(La).multiplyScalar(k).add(La);
      camera.position.copy(Pa).lerp(Pb, su);
    }
    if (s.trkW && s.wn) { // camera on the watch face's normal, frame-up along the dial's up: digits always read upright
      const w = CH[s.trkW].watch, o0 = w.localToWorld(v3(0, 0, 0.37)), n = w.localToWorld(v3(0, 0, 1.37)).sub(o0).normalize();
      const up = w.localToWorld(v3(0, 1, 0.37)).sub(o0).normalize().multiplyScalar(s.wn), side = n.clone().cross(up), r = s.r * lerp(1, k, su);
      _c0.copy(o0).addScaledVector(up, -r * (s.wl ?? 0)); camera.position.copy(o0).addScaledVector(n, r).addScaledVector(up, -r * (s.wt ?? 0.3)).addScaledVector(side, r * (s.ws ?? 0.15)); _wUp.copy(up); wUpOn = true;
    }
    if (s.roll) roll = lerp(s.roll[0], s.roll[1], su) * PI / 180;
    f = s.fov1 !== undefined ? lerp(s.fov || fov, s.fov1, su) : (s.fov || fov);
    if (s.crash) zoom = 1 + s.crash * ease(clamp((CUR.lt - o.tc) / 0.22));
    shake = s.shake ?? shake;
  }
  if (shake) { camera.position.x += Math.sin(t * 47) * shake; camera.position.y += Math.cos(t * 53) * shake; }
  _c1.copy(_c0).sub(camera.position);
  if (wUpOn) camera.up.copy(_wUp);
  else if (o && o.s.up) camera.up.set(o.s.up[0], o.s.up[1], o.s.up[2]); // top-downs: which way is 'up' in the frame
  else if (Math.hypot(_c1.x, _c1.z) < 0.05 * _c1.length()) camera.up.set(0, 0, -1); // straight down
  camera.lookAt(_c0); camera.rotateZ(roll);
  camera.fov = 2 * Math.atan(Math.tan(f * PI / 360) / zoom) * 180 / PI; camera.updateProjectionMatrix();
  if (!(o && o.s.keepNear)) clearLens(o && o.s.clearR || 0.7);
}
// hide extras whose body would sit right on the lens (a big blurred block of colour); the hero stays
function clearLens(R) {
  const c = camera.position;
  for (const id in CH) { const g = CH[id].g; if (!g.visible || id === 'hollow' || id === 'dan') continue;
    const y = clamp(c.y, g.position.y, g.position.y + 3 * g.scale.y), d = Math.hypot(c.x - g.position.x, c.y - y, c.z - g.position.z);
    if (d < R) { g.visible = false; g.userData.active = false; } }
}

// =====================================================================================================================
// "NEVER SELL YOUR LAST YEAR" (video #3): the world (docs/shotlist.md section 1, adapted to the built models).
// The street of "Closest" without the clock pole: Mr. Hollow's shop (ho_shop) replaces house_b at x -31, Mrs. Ruiz at
// x -5 (her dirt-pool backyard behind), Daniel and Mom at x 8, Mr. Kaplan at x 23 (empty driveway x 15.6), the baker at
// x 35, the mailman at x 47. Sets far from town: the shop interior SH, the bedroom BED, Mrs. Ruiz's empty front room RZ.
// =====================================================================================================================
const SH = v3(460, 0, 0), BED = v3(300, 0, 0), RZ = v3(380, 0, 0);
const SL = (x, y, z) => v3(SH.x + x, y, SH.z + z);   // shop-interior local -> world
const BL = (x, y, z) => v3(BED.x + x, y, BED.z + z);
// camera grammar v2 for every sub-shot (lib/camera.js). The old story ("Hollow") keeps the legacy camera unless ?camv2=1;
// the demo and the new story switch it on (DEMO sets CAM_V2 = true at boot). A spec with `mv` always uses v2.
let CAM_V2 = !!Q.get('camv2');
const frameOf = f => f === 'S' ? SH : f === 'B' ? BED : f === 'R' ? RZ : null;
// ---- the shop outside (ho_shop at (-31, 0, 13) turned PI: local x -> world -x, local z -> 13 - z) ----
const SHOPX = -31, SHOPZ = 13;
const SW_ = (x, y, z) => v3(SHOPX - x, y, SHOPZ - z);          // shop-exterior local -> world
const DOOR_X = -33.0, WIN_X = -29.95;                           // door centre / display-window centre (world x)
const DH = v3(-29.95, 0, 8.95);                                 // Daniel's hiding spot under the window
const QP = k => k === 0 ? v3(-33.0, 0.35, 8.95) : v3(-33.0 - 0.82 * k, 0, 8.05 + (k % 2) * 0.12); // the queue, west along the front
// ---- inside (ho_shop_interior: room x -4..4, z -3.5..3.5; counter x -2.4..1.6, z -1.45..-0.55, top 1.15; wall of clocks z -3.44)
const CUP_AT = SL(0.52, 1.15, -0.5);
const CTOP = 1.15, LEDGER = SL(-0.55, 1.15, -1.0), HS = SL(0.3, 0.15, -1.72), CS = SL(0.35, 0, -0.3), WR = SL(0.12, 1.36, -0.92);
const IDOOR = SL(2.25, 0, 3.5), IBELL = SL(2.35, 2.87, 3.2), IWIN = SL(-1.4, 1.9, 3.5);
const PEEK = SL(-1.25, 0, 4.05);                                 // Daniel outside the window (seen from inside)
const WALLZ = -3.44;
const RUIZC = SL(0.0, 2.64, -3.3), HARTC = SL(1.77, 0.98, -3.2), MC_AT = SL(0, 3.56, -3.16), MOSS_HOOK = SL(-1.5, 1.75, -3.12);
// the paid wait along the window wall (the group grows on screen during the count)
const GRP = [[-3.3, 1.0], [-2.6, 1.25], [-3.5, 1.9], [-2.8, 2.05], [-2.1, 1.7], [-3.3, 2.75], [-2.5, 2.8], [-1.8, 2.45], [-3.6, 0.35], [-2.9, 0.4], [-1.6, 3.05]].map(([x, z]) => SL(x, 0, z));
// the line inside, from the customer spot back to the door
const LQ = [[-0.5, -0.08], [0.15, 0.75], [0.85, 1.45], [1.55, 2.15], [2.2, 2.85], [2.25, 3.9], [2.3, 4.8]].map(([x, z]) => SL(x, 0, z));
let G_ = {}; // story objects
const PR = {};
function buildTown() {
  // the ground, with a hole where Mrs. Ruiz's dirt pool is (her yard mesh carries its own ground there)
  const sh = new THREE.Shape([new THREE.Vector2(-230, -210), new THREE.Vector2(330, -210), new THREE.Vector2(330, 210), new THREE.Vector2(-230, 210)]);
  sh.holes.push(new THREE.Path([new THREE.Vector2(-9.95, -26), new THREE.Vector2(-9.95, -18.05), new THREE.Vector2(-0.05, -18.05), new THREE.Vector2(-0.05, -26)].reverse()));
  const gt = tex('../textures/grass_col.jpg', 1 / 8.36, 1 / 8.36);
  const ground = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ map: gt, color: 0x9fbf78, roughness: 1 }));
  ground.rotation.x = -PI / 2; ground.receiveShadow = true; world.add(ground);
  water = makeWater(); water.visible = false; // engine kept, story without a lake
  const road = new THREE.Mesh(new THREE.PlaneGeometry(260, 4), new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 65, 1), color: 0x9a9690, roughness: 1 }));
  road.rotation.x = -PI / 2; road.position.set(50, 0.02, 4); road.receiveShadow = true; world.add(road);
  for (const z of [1.3, 6.7]) for (const [x0, x1] of [[-80, -29], [-5, 60]]) {
    const L = x1 - x0, sw = new THREE.Mesh(new THREE.BoxGeometry(L, 0.16, 1.5), new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', L / 2.67, 0.6), color: 0xd8d2c8, roughness: 1 }));
    sw.position.set((x0 + x1) / 2, 0.08, z); sw.receiveShadow = true; world.add(sw);
  }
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
  const HV = { [-44]: ['house_c', 1, 0xfff4ea, null, 0x2f4a6a], [-5]: ['house_d', 1, 0xfff2c8, 0x6a5a20, 0xd8a020], 8: ['house_a', 0, null, null, null],
    23: ['house_c', 0, 0xd8dcd0, 0x3a3a3a, 0x5a2a1a], 35: ['house_b', 1, 0xfff0f0, 0x2a4a6a, 0x6a2a2a], 47: ['house_d', 0, 0xfffaf0, 0x5a2a1a, 0x2a4a3a] };
  for (const x of [-44, -5, 8, 23, 35, 47]) { const o = house(x, 13, HV[x]); if (x === 8) PR.danHouse = o; if (x === -5) PR.ruizHouse = o; if (x === 23) PR.kapHouse = o; }
  const BV = [['house_b', 1, 0xe8e2d4], ['house_a', 1, 0xe4ece4, 0x2a4a3a, 0x2a3a5a], ['house_c', 1, 0xfff0e6], ['house_d', 0, 0xfff8f0, 0x6a2a20], ['house_a', 0, 0xfff4f4, 0x1a1a1a, 0x1a2a4a], ['house_b', 0, 0xe0e8f0, 0x3a2a5a]];
  [-24, -10, 4, 18, 32, 46].forEach((x, i) => house(x, 30, BV[i]));
  townhall = place('townhall', v3(-17, 0, 15), PI, 1.6, null, { shadow: true });
  buildShopOutside(); dressSquare2(); dressStreet2(); buildYard(); buildDriveway(); buildParty();
}
let townhall;
// ---------- small clocks built in code (the master clock MC, the window clock outside, the tweed clock): face canvas + 3 hands ----------
function clockFace(style) {
  return canvasTex(256, 256, (g, w) => {
    const c = w / 2; g.fillStyle = style.bg; g.beginPath(); g.arc(c, c, c - 2, 0, 2 * PI); g.fill();
    g.strokeStyle = style.ink; g.lineWidth = 6; g.beginPath(); g.arc(c, c, c - 14, 0, 2 * PI); g.stroke();
    g.fillStyle = style.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${style.big ? 34 : 28}px Cap`;
    const R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; g.fillText(style.arabic ? String(k || 12) : R[k], c + Math.sin(a) * (c - 44), c - Math.cos(a) * (c - 44)); }
    for (let k = 0; k < 60; k++) { const a = k / 60 * 2 * PI, l = k % 5 ? 6 : 12; g.lineWidth = k % 5 ? 2 : 4; g.beginPath(); g.moveTo(c + Math.sin(a) * (c - 18), c - Math.cos(a) * (c - 18)); g.lineTo(c + Math.sin(a) * (c - 18 - l), c - Math.cos(a) * (c - 18 - l)); g.stroke(); }
    if (style.label) { g.font = '900 20px Cap'; g.fillText(style.label, c, c + 52); }
  });
}
function makeClock(r, style, o = {}) {
  const g = new THREE.Group(), gold = std(0xc89a3a, { metalness: 0.5, roughness: 0.35 });
  const back = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.08, r * 0.22, 40), std(style.case || 0x3a2416)); back.rotation.x = PI / 2; back.position.z = -r * 0.11; g.add(back);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.07, 8, 40), gold); g.add(rim);
  const fm = new THREE.MeshStandardMaterial({ map: clockFace(style), roughness: 0.5, emissive: 0xffe6b0, emissiveIntensity: 0.12 }); fm.emissiveMap = fm.map;
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 40), fm); face.position.z = 0.004; g.add(face);
  const hand = (L, w, col, z) => { const p = new THREE.Group(); p.position.z = z; const m = new THREE.Mesh(new THREE.BoxGeometry(w, L, 0.012), std(col, { roughness: 0.4 })); m.position.y = L * 0.4; p.add(m); g.add(p); return p; };
  g.hh = hand(r * 0.55, r * 0.09, 0x1a1410, 0.016); g.mh = hand(r * 0.82, r * 0.06, 0x1a1410, 0.026);
  if (o.sec) g.sh = hand(r * 0.9, r * 0.025, 0xc02018, 0.036);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.07, 10, 8), gold); cap.position.z = 0.04; g.add(cap);
  if (o.pend) { // a short pendulum under it (swings in the clock's plane)
    g.pend = new THREE.Group(); g.pend.position.set(0, -r * 1.05, 0.02); g.add(g.pend);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.02, r * 1.1, 0.01), gold); rod.position.y = -r * 0.55; g.pend.add(rod);
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.22, 0.02, 20), gold); bob.rotation.x = PI / 2; bob.position.y = -r * 1.1; g.pend.add(bob);
  }
  if (o.plate) {
    const pm = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3, map: canvasTex(256, 64, (gg, w, h) => { gg.fillStyle = '#c49a48'; gg.fillRect(0, 0, w, h); gg.strokeStyle = '#6e4e1e'; gg.lineWidth = 5; gg.strokeRect(4, 4, w - 8, h - 8); gg.fillStyle = '#38240e'; gg.font = '900 34px Cap'; gg.textAlign = 'center'; gg.fillText(o.plate, w / 2, 45); }) });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.5, r * 0.38), pm); pl.position.set(0, -(o.pend ? r * 2.5 : r * 1.32), 0.01); g.add(pl); g.plate = pl;
  }
  g.traverse(n => { if (n.isMesh) n.castShadow = true; });
  return g;
}
function setTime(clk, h, m, s = 0) { // h, m may be fractional (the overshoot of a minute jump)
  clk.hh.rotation.z = -2 * PI * ((h % 12) + m / 60) / 12; clk.mh.rotation.z = -2 * PI * m / 60;
  if (clk.sh) { const f = s - Math.floor(s); clk.sh.rotation.z = -2 * PI * (f > 0 ? Math.floor(s) - 1 + spr(f, 9, 0.3) : s) / 60; } // each second snaps in with an overshoot
}
// ---------- Mr. Hollow's shop, outside ----------
function buildShopOutside() {
  const ob = place('ho_shop', v3(SHOPX, 0, SHOPZ), PI, 1, null, { clone: true, shadow: true }); PR.shopOut = ob;
  PR.extDoor = ob.getObjectByName('Door'); PR.extBell = ob.getObjectByName('DoorBell');
  ob.traverse(n => { if (n.isMesh && n.material.name === 'LampGlass') PR.lanternMat = n.material;
    if (n.isMesh && n.material.name === 'Window') { const i = windowMats.indexOf(n.material); if (i >= 0) windowMats.splice(i, 1); n.material = PR.shopWin || n.material.clone(); n.material.emissive.set(0xffa040); PR.shopWin = n.material; } });
  // the window clock in the display (the shop's hours read through the glass from the street)
  PR.winClock = makeClock(0.26, { bg: '#f4ead2', ink: '#2a1a10', case: 0x5a2a18 }); PR.winClock.position.copy(SW_(-0.3, 2.35, 3.2)); PR.winClock.rotation.y = PI; world.add(PR.winClock);
  // the OPEN / CLOSED card hanging inside the door glass (2-sided: flips round)
  const card = (txt, col) => new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = col; g.font = '900 64px Cap'; g.textAlign = 'center'; g.fillText(txt, w / 2, 88); }), emissive: 0xffffff, emissiveIntensity: 0.15 });
  PR.sign = new THREE.Group(); PR.sign.position.copy(SW_(2.0, 2.15, 3.32)); PR.sign.rotation.y = PI; world.add(PR.sign);
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), card('OPEN', '#1a7a2a')); cf.position.z = 0.003; PR.sign.add(cf);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), card('CLOSED', '#b0201a')); cb.rotation.y = PI; cb.position.z = -0.003; PR.sign.add(cb);
  // the lantern's light pool + halo (switched with the shop hours, not with the night look)
  const haloM = new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,240,200,1)'], [0.12, 'rgba(255,200,120,0.75)'], [0.4, 'rgba(255,150,60,0.22)'], [1, 'rgba(255,120,40,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  PR.lanternHalo = new THREE.Sprite(haloM); PR.lanternHalo.scale.setScalar(1.6); PR.lanternHalo.position.copy(SW_(-3.05, 3.05, 4.2)); world.add(PR.lanternHalo);
  // nothing else of the $1 era: the front yard is clear cobbles up to the queue
  const cob = new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 4, 0.8), roughness: 0.95, color: 0xc8c0b4, polygonOffset: true, polygonOffsetFactor: -1 });
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.95), cob); yard.rotation.x = -PI / 2; yard.position.set(-36.4, 0.025, 8.4); yard.receiveShadow = true; world.add(yard);
}
// ---------- Mr. Hollow's shop, inside: the room, THE WALL OF CLOCKS, the master clock, the ledger, the bell ----------
const CW = { min: [], hr: [], pend: [] };
function buildShopInside() {
  SHG = new THREE.Group(); world.add(SHG);
  const ob = place('ho_shop_interior', SH.clone(), 0, 1, null, { clone: true, shadow: true, parent: SHG }); PR.shopIn = ob;
  ['Floor', 'Ceiling', 'WallBack', 'WallLeft', 'WallRight', 'WallFront'].forEach(n => PR['sh' + n] = ob.getObjectByName(n));
  PR.inWalls = { ceil: [], front: [], left: [], right: [], back: [] };
  ob.traverse(n => { if (!n.isMesh) return; const k = n.name === 'Ceiling' ? 'ceil' : /^Cube014/.test(n.name) ? 'front' : /^Cube006/.test(n.name) ? 'left' : /^Cube010/.test(n.name) ? 'right' : n.name === 'WallBack' ? 'back' : null; if (k) PR.inWalls[k].push(n); });
  PR.inDoor = ob.getObjectByName('Door'); PR.inBell = ob.getObjectByName('DoorBell');
  ob.traverse(n => { if (n.isMesh && n.material.name === 'NightPane') { n.material.transparent = true; n.material.opacity = 0.28; n.material.depthWrite = false; n.material.color.set(0x3a4a70); n.renderOrder = 3; } });
  const wall = place('ho_clock_wall', SL(0, 0, WALLZ), 0, 1, null, { clone: true, shadow: false, parent: SHG }); PR.wall = wall;
  wall.traverse(n => {
    let m;
    if ((m = /^Hand_(\d+)$/.exec(n.name))) CW.min.push({ o: n, z0: n.rotation.z, i: +m[1] });
    if ((m = /^HandH_(\d+)$/.exec(n.name))) CW.hr.push({ o: n, z0: n.rotation.z });
    if ((m = /^Pend_(\d+)$/.exec(n.name))) CW.pend.push({ o: n, i: +m[1] });
    if (n.isMesh && n.material.name === 'ClockFace') { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffe2b0); n.material.emissiveMap = n.material.map; n.material.emissiveIntensity = 0.16; }
    if (n.isMesh) n.receiveShadow = true;
  });
  // the master clock: the only one with a seconds hand, it shows the real time
  PR.mc = makeClock(0.36, { bg: '#f6ecd4', ink: '#22160c', case: 0x2a160c, big: true }, { sec: true }); PR.mc.position.copy(MC_AT); SHG.add(PR.mc);
  // E. Moss's tweed clock (line 4: it drops out of the swirl into Hollow's hand, then hangs on the wall)
  PR.moss = makeClock(0.13, { bg: '#e8dcc0', ink: '#3a2a1a', case: 0x6a5a42, arabic: true }, { pend: true, plate: 'E. MOSS' }); SHG.add(PR.moss);
  // name plates the camera reads up close: WALTER HART (Benji's grandpa), ROSA RUIZ (over the modelled plate)
  const plate = (txt, w = 0.3, h = 0.075) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3, map: canvasTex(320, 80, (g, W2, H2) => { g.fillStyle = '#c49a48'; g.fillRect(0, 0, W2, H2); g.strokeStyle = '#6e4e1e'; g.lineWidth = 5; g.strokeRect(4, 4, W2 - 8, H2 - 8); g.fillStyle = '#38240e'; g.font = '900 40px Cap'; g.textAlign = 'center'; g.fillText(txt, W2 / 2, 56); }) }));
  PR.plateRuiz = plate('ROSA RUIZ', 0.26, 0.065); PR.plateRuiz.position.copy(RUIZC).add(v3(0, -0.34, 0.255)); SHG.add(PR.plateRuiz);
  PR.plateHart = plate('WALTER HART', 0.3, 0.07); PR.plateHart.position.copy(HARTC).add(v3(0, -0.36, 0.1)); SHG.add(PR.plateHart);
  // the ledger (open) on the counter + the closed one, the fountain pen
  PR.ledger = place('ho_ledger', LEDGER.clone(), 0, 1, null, { clone: true, parent: SHG }); PR.ledgerCover = PR.ledger.getObjectByName('FrontCover');
  PR.ledger.traverse(n => { if (n.isMesh && n.material.name === 'Page') { n.material = n.material.clone(); PR.pageMat = n.material; } });
  PR.pen = new THREE.Group(); SHG.add(PR.pen);
  const pbody = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.2, 10), std(0x101014, { roughness: 0.25 })); pbody.position.y = 0.11; PR.pen.add(pbody);
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.04, 10), std(0xd8b048, { metalness: 0.7, roughness: 0.3 })); nib.rotation.x = PI; nib.position.y = -0.0; PR.pen.add(nib);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 10), std(0xd8b048, { metalness: 0.7, roughness: 0.3 })); band.position.y = 0.04; PR.pen.add(band);
  PR.pen.traverse(n => { if (n.isMesh) n.castShadow = true; });
  // a cup of tea by the lamp, steaming all night (life in every H4)
  PR.cup = new THREE.Group(); PR.cup.position.copy(CUP_AT); SHG.add(PR.cup);
  { const china = std(0xf2ece0, { roughness: 0.3 }), rimC = std(0xc89a3a, { metalness: 0.6, roughness: 0.3 });
    const sau = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.015, 24), china); sau.position.y = 0.008; PR.cup.add(sau);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.042, 0.075, 20, 1, true), china); body.position.y = 0.052; PR.cup.add(body);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.054, 20), std(0x5a2a10, { roughness: 0.15 })); tea.rotation.x = -PI / 2; tea.position.y = 0.08; PR.cup.add(tea);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.004, 6, 24), rimC); rim.rotation.x = PI / 2; rim.position.y = 0.089; PR.cup.add(rim);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 12, PI * 1.2), china); hd.position.set(0.062, 0.055, 0); hd.rotation.z = -PI * 0.6; PR.cup.add(hd);
    PR.cup.traverse(n => { if (n.isMesh) n.castShadow = true; }); }
  // Hollow's riser behind the counter (he looms over everyone)
  addBox(SHG, [2.6, 0.15, 1.0], [-0.5, 0.075, -2.05], new THREE.MeshStandardMaterial({ map: planks(0x3a2416, 9), roughness: 0.8 }));
  // the night street outside the window and door: sidewalk, a lamp, the dark houses opposite
  addBox(SHG, [24, 0.2, 14], [0, -0.1, 10.6], new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 6, 4), roughness: 0.95, color: 0x8a8478 }));
  const I = (n, px, pz, ry, sc = 1) => place(n, SL(px, 0, pz), ry, sc, null, { parent: SHG });
  I('st_lamp_classic', 4.6, 6.4, PI + 0.2); I('st_lamp_classic', -6.2, 7.2, PI); I('st_trashcan', -3.6, 5.6, 0.4); I('st_hedge', 6.8, 9.6, 0.1);
  for (const [x, z, ry] of [[-6, 17.5, PI], [7, 18.5, PI + 0.05]]) place('house_d', SL(x, 0, z), ry, 1, null, { parent: SHG, clone: true });
  PR.inLight = new THREE.PointLight(0xa8bcff, 0, 14, 1.3); PR.inLight.position.copy(SL(4.6, 3.4, 6.2)); SHG.add(PR.inLight); // the lamp outside (moon-blue spill)
}
const wallSpot = new THREE.SpotLight(0xffc27a, 0, 11, 0.62, 0.75, 1.3); scene.add(wallSpot); scene.add(wallSpot.target); wallSpot.position.copy(SL(0.4, 5.4, 0.8)); wallSpot.target.position.copy(SL(-0.3, 2.9, WALLZ));
let SHG; // the shop-interior group (hidden when we are elsewhere: frame budget)
// ---------- wall time: every wall clock's minute hand moves together; MC shows h:m:s ----------
// m: minutes after 11:00 (fractional while a jump overshoots), s: seconds on MC
function wallTime(h, m, s = 0) {
  const dm = (h - 11) * 60 + m;
  const tk = tick(curT); for (const c of CW.min) c.o.rotation.z = c.z0 - dm / 60 * 2 * PI + tk * (0.8 + 0.4 * ((c.i * 7) % 5) / 4); // every hand ticks with the pendulums
  for (const c of CW.hr) c.o.rotation.z = c.z0 - dm / 720 * 2 * PI;
  setTime(PR.mc, h, m, s);
}
// pendulums: all in unison (period 1 s), a kick after a jump (k > 0)
function pendulums(t, kick = 0) {
  const a = 0.26 * Math.sin(2 * PI * t) * (1 + kick);
  for (const p of CW.pend) p.o.rotation.z = a * (p.i < 2 ? 0.55 : 1);
  if (PR.moss.pend) PR.moss.pend.rotation.z = a;
  PR.moss.mh.rotation.z = -2 * PI * 0.62 + tick(t); PR.moss.hh.rotation.z = -2 * PI * 0.31;
}
// a minute jump on a word: m0 until tj, then m0+1 with the overshoot (the clunk)
const jump = (m0, tj, t) => m0 + (t < tj ? 0 : spr(t - tj, 7, 0.35));
// ---------- the bell over the door: strikes (local times) kick a swing that decays ----------
function bellRing(bell, strikes, t, A = 0.55) {
  let a = 0; for (const s of strikes) { const dt = t - s; if (dt >= -0.05 && dt < 4) a += A * Math.sin(Math.max(0, dt + 0.05) * 2 * PI * 2.2) * Math.exp(-Math.max(0, dt) * 1.6); }
  bell.rotation.x = a;
}
// ---------- the square ----------
function dressSquare2() {
  const cob = new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 24 / 2.5, 13.6 / 2.5), roughness: 0.95, color: 0xd8cfc0, polygonOffset: true, polygonOffsetFactor: -1 });
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(24, 13.6), cob); sq.rotation.x = -PI / 2; sq.position.set(-17, 0.03, 2.8); sq.receiveShadow = true; world.add(sq);
  const sq2 = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.2), new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 13 / 2.5, 3.2 / 2.5), roughness: 0.95, color: 0xd8cfc0, polygonOffset: true, polygonOffsetFactor: -1 }));
  sq2.rotation.x = -PI / 2; sq2.position.set(-17.6, 0.032, 10.6); sq2.receiveShadow = true; world.add(sq2);
  const edge = std(0x8a8680, { roughness: 1 });
  for (const x of [-29.1, -4.9]) addBox(world, [0.25, 0.04, 13.6], [x, 0.02, 2.8], edge);
  for (const [x, z, ry] of [[-28.2, -3.2, 0.4], [-5.8, -3.2, -0.4], [-28.2, 8.8, 2.7], [-5.8, 8.8, -2.7]]) P('st_lamp_classic', x, z, ry);
  P('st_bench_park', -22.6, -2.6, 0.5); P('st_bench_park', -11.4, -2.6, -0.5); P('st_bench_park', -21.6, 8.6, PI - 0.3); P('st_bench_park', -12.3, 9.15, PI + 0.4);
  P('st_planter', -25.4, -3.4, 0.03, 0.85); P('st_planter', -8.6, -3.5, -0.05, 0.85); P('st_flowerbed', -20.9, 9.9, 0, 0.8); P('st_flowerbed', -13.3, 10.0, 0.08, 0.75);
  P('st_postbox', -7.4, 8.4, -0.2); P('st_trashcan', -9.0, -3.1, 0.3);
  const nb = new THREE.Group(); nb.position.set(-25.6, 0, 8.6); nb.rotation.y = 0.4 + PI; world.add(nb); // notice board: the town's rules
  addBox(nb, [0.12, 2.3, 0.12], [-0.85, 1.15, -0.05], std(0x5a3d22)); addBox(nb, [0.12, 2.3, 0.12], [0.85, 1.15, -0.05], std(0x5a3d22));
  place('in_corkboard', v3(0, 1.55, 0), 0, 1, null, { parent: nb });
  const note = (l, col, x, y, rz) => addBox(nb, [0.5, 0.36, 0.01], [x, y, 0.1], new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(240, 170, (g, w, h) => {
    g.fillStyle = '#f4eedf'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.textAlign = 'center'; g.font = '900 34px Cap'; l.forEach((s, i) => g.fillText(s, w / 2, 48 + i * 44)); }) }), [0, 0, rz]);
  note(['SHOP HOURS', '11 - 12'], '#1a3a6a', -0.45, 1.95, -0.04); note(['ONE', 'A NIGHT'], '#8a1a1a', 0.42, 1.9, 0.05); note(['LOST CAT', '2 YEARS REWARD'], '#1a1a1a', 0, 1.35, 0.02);
  PR.pigeons = new THREE.Group(); world.add(PR.pigeons);
  const pg = std(0x8a8c94), pk = std(0xe0a040);
  for (const [x, z, ry] of [[-14.2, 7.6, 0.4], [-19.9, 7.2, 2.2], [-15.6, -1.95, -0.8], [-20.6, -1.1, 1.1], [-12.9, 0.8, 3.0], [-22.2, 4.9, 2.0]]) {
    const b = new THREE.Group(); b.position.set(x, 0.03, z); b.rotation.y = ry; PR.pigeons.add(b);
    addBox(b, [0.14, 0.13, 0.26], [0, 0.12, 0], pg); addBox(b, [0.1, 0.1, 0.1], [0, 0.23, 0.12], pg); addBox(b, [0.03, 0.03, 0.06], [0, 0.22, 0.2], pk); addBox(b, [0.12, 0.03, 0.12], [0, 0.12, -0.17], std(0x6a6c74), [0.3, 0, 0]);
  }
}
// ---------- the street: lamps, fences, front gardens; a tree screen on the south side ----------
function dressStreet2() {
  for (const [x, z, ry, rz] of [[-38.5, 1.0, 0.1, 0], [1.2, 1.0, -0.08, 0], [12.8, 1.0, 0.04, 0], [25.0, 1.0, 0.3, 0.07], [37.6, 1.0, -0.15, 0], [-0.7, 6.9, PI - 0.1, 0], [29.0, 6.9, PI + 0.2, 0], [49.5, 6.9, PI, 0], [-36.0, 6.9, PI + 0.1, 0]]) P('st_lamp_classic', x, z, ry, 1, { rz });
  P('st_stopsign', -2.8, 6.95, PI - 0.08); P('st_hydrant', 19.4, 1.9, 0.6); P('st_hydrant', -33.5, 1.9, 2.1);
  P('nt_oak', -17.8, 24, 0.4, 1.15); P('nt_pine_tall', 40.5, 20, 0.3, 1.1); P('nt_pine_tall', -38, 21.5, 2.0, 1.1); P('nt_oak2', 14.4, 22.5, 1.1, 0.92); P('nt_birch', 27.4, 19.6, 1.3);
  // Odell (x -44), Ruiz (-5), Daniel (8), Kaplan (23), the baker (35), the mailman (47)
  fence(-48.9, 7.62, 0, 0.7); fence(-46.1, 7.62, 0.02, 0.68, { rz: 0.03 }); PR.odellGate = gate(-44, 7.62, 0); P('nt_log', -47.7, 8.7, 0.08, 0.8);
  fence(-8.1, 7.62, 0, 0.7); PR.ruizGate = gate(-5, 7.62, 0); fence(-1.9, 7.62, 0, 0.7);
  P('nt_bush_flower', -7.6, 8.6, 1.2, 0.8); P('nt_bush_flower', -2.6, 8.7, 2.2, 0.75); P('st_flowerbed', -3.6, 8.9, 0.02, 0.6);
  fence(5.95, 7.62, 0, 0.7); fence(3.1, 7.62, 0.01, 0.68); fence(10.05, 7.62, 0, 0.7); fence(12.4, 7.62, 0, 0.4);
  PR.danGate = gate(8, 7.62, 0);
  place('m_mailbox', v3(6.4, 0.16, 7.1), PI + 0.06, 0.36); P('st_trashcan', 11.9, 8.75, 0.3); P('st_flowerbed', 4.6, 8.85, 0.04, 0.82);
  addBox(world, [1.2, 0.02, 0.7], [8, 0.46, 8.75], std(0x7a2424, { roughness: 1 })); // welcome mat
  fence(18.2, 7.62, 0, 0.4); fence(20.4, 7.62, 0.01, 0.7); PR.kapGate = gate(23, 7.62, 0); fence(25.6, 7.62, -0.01, 0.7);
  P('st_crates', 38.6, 8.6, 0.2, 0.62); P('st_planter', 32.2, 8.35, 0.1, 0.85, { y: 0.45 }); fence(41.6, 7.62, 0.01, 0.6); PR.bakerGate = gate(35, 7.62, 0);
  P('st_hedge', 44.0, 8.2, 0); P('nt_bush_flower', 49.9, 8.7, 2.2, 0.7); P('st_trashcan', 50.6, 8.8, -0.4); PR.mailGate = gate(47, 7.62, 0);
  for (const [x, ry] of [[-2.5, 0.02], [0.3, -0.03], [3.1, 0.01], [5.9, 0.04], [8.7, -0.02], [11.5, 0.03], [14.3, 0], [17.1, -0.04], [19.9, 0.02], [22.7, 0.05], [25.5, -0.01], [28.3, 0.02],
    [-31.0, 0.03], [-33.8, -0.02], [-36.6, 0.01], [-39.4, 0.04], [-42.2, -0.03], [-45.0, 0.02]]) P('st_hedge', x, -2.2, ry, 1.05);
  inst('nt_oak', [[-1, -6.5, 0.3, 1.1], [9, -7.5, 1.2, 1.0], [21, -6.2, 2.0, 1.15], [33, -8, 0.6, 1.0], [-34, -7, 2.4, 1.05], [-46, -6.4, 0.9, 1.1], [45, -7.2, 1.7, 1.0]], { shadow: true });
  inst('nt_oak2', [[4, -9.5, 0.8, 1.0], [15, -10.5, 2.6, 1.05], [27, -9.5, 1.1, 0.95], [-12, -9.5, 0.3, 1.1], [-24, -10, 1.9, 1.0], [-40, -10.5, 2.9, 1.05], [52, -10, 0.2, 1.0]], { shadow: true });
  inst('nt_pine_tall', [[-6, -12, 0.4, 1.1], [-18, -13, 1.4, 1.2], [-30, -12.5, 2.2, 1.1], [10, -13, 0.9, 1.15], [24, -14, 2.7, 1.1], [38, -12, 1.2, 1.2], [-52, -12, 0.5, 1.1], [58, -13, 2.0, 1.1], [70, 2, 0.4, 1.2], [72, 8, 1.4, 1.1], [-62, 3, 2.2, 1.2]]);
  inst('nt_grass_tuft', [[-45.4, 8.0, 0.3, 1.2], [-43.1, 9.0, 1.0, 1.3], [2.3, 7.95, 4.4, 0.8], [6.9, 8.0, 0.6, 0.6], [13.2, 8.0, 2.2, 0.8], [27.4, 8.0, 3.7, 0.9], [39.8, 8.1, 1.2, 1.0], [45.6, 8.0, 5.0, 0.8]]);
  // Kaplan's porch: the rocking chair and the car key on its nail
  PR.rocker = place('chair', v3(26.0, 0.45, 9.0), PI + 0.3, 1, null, { clone: true });
  PR.bike = P('st_bicycle', 0, 0, 0, 1); PR.bike.visible = false; // the kids' bikes (lines 5, 14)
}
// ---------- Mrs. Ruiz's backyard (ho_dirt_pool behind house x -5): the pool that is a hole of dirt ----------
function buildYard() {
  PR.yard = place('ho_dirt_pool', v3(-5, 0, 22), PI, 1, null, { clone: true, shadow: true });
  // the lounger + lemonade, the diving board on a pivot at the -X end, the clothesline with a swimsuit
  const wood = std(0xe8e0d0), blue = std(0x2a7ad0);
  const lo = new THREE.Group(); lo.position.set(-8.6, 0, 19.6); lo.rotation.y = 0.5; world.add(lo); PR.lounger = lo;
  addBox(lo, [0.7, 0.08, 1.9], [0, 0.38, 0], blue); addBox(lo, [0.7, 0.08, 0.8], [0, 0.62, -0.95], blue, [0.7, 0, 0]);
  for (const [x, z] of [[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.8], [0.3, 0.8]]) addBox(lo, [0.05, 0.38, 0.05], [x, 0.19, z], wood);
  PR.board = new THREE.Group(); PR.board.position.set(-7.85, 0.32, 22.4); world.add(PR.board);
  addBox(world, [0.5, 0.32, 0.7], [-8.1, 0.16, 22.4], std(0xd8d4c8));
  addBox(PR.board, [1.9, 0.07, 0.5], [0.95, 0.04, 0], std(0x3a8ad8, { roughness: 0.5 }));
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 6, 4), std(0xeeeeee)); line.rotation.z = PI / 2; line.position.set(-5, 1.75, 25.3); world.add(line);
  for (const x of [-8, -2]) addBox(world, [0.06, 1.8, 0.06], [x, 0.9, 25.3], wood);
  PR.suit = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55), new THREE.MeshStandardMaterial({ color: 0xff5a8a, side: THREE.DoubleSide, roughness: 0.7 }));
  PR.suitP = new THREE.Group(); PR.suitP.position.set(-5.4, 1.75, 25.3); PR.suitP.add(PR.suit); PR.suit.position.y = -0.27; world.add(PR.suitP);
  PR.lemon = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.13, 10), new THREE.MeshStandardMaterial({ color: 0xfff27a, transparent: true, opacity: 0.85 })); world.add(PR.lemon);
  PR.flam = new THREE.Group(); world.add(PR.flam); PR.flam.position.set(-3.6, -0.95, 22.6); // a second (upright) flamingo float on the dirt floor
  const pk = std(0xff7aa8, { roughness: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.13, 8, 20), pk); ring.rotation.x = PI / 2; ring.position.y = 0.13; PR.flam.add(ring);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.6, 8), pk); neck.position.set(0, 0.45, -0.32); neck.rotation.x = -0.2; PR.flam.add(neck);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), pk); hd.position.set(0, 0.77, -0.36); PR.flam.add(hd);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 8), std(0x222222)); bk.position.set(0, 0.74, -0.47); bk.rotation.x = -PI / 2; PR.flam.add(bk);
  PR.dust = new THREE.Group(); world.add(PR.dust); const dm = new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(150,110,70,0.8)'], [0.5, 'rgba(140,100,60,0.35)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false });
  for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(dm); PR.dust.add(s); }
}
function dust(c, t0, t, spread = 1) { // a puff of dirt at c from local time t0
  const dt = t - t0; PR.dust.visible = dt > 0 && dt < 1.6; if (!PR.dust.visible) return;
  PR.dust.children.forEach((s, k) => { const a = k / 14 * 2 * PI + hash(k, 3), r = (0.3 + 1.2 * hash(k, 5)) * (1 - Math.exp(-dt * 3)) * spread;
    s.position.set(c.x + Math.cos(a) * r, c.y + 0.2 + 0.9 * hash(k, 7) * (1 - Math.exp(-dt * 2)), c.z + Math.sin(a) * r); s.scale.setScalar((0.4 + 0.5 * hash(k, 9)) * (0.6 + dt) * spread); s.material.opacity = clamp(1 - dt / 1.6); });
}
// ---------- Kaplan's driveway (ho_car_cover): the tarp lies on nothing ----------
function buildDriveway() {
  PR.drive = place('ho_car_cover', v3(15.6, 0, 11.3), PI, 1, null, { clone: true, shadow: true });
  PR.drive.traverse(n => { if (n.isMesh && n.material.name === 'Tarp' && !PR.tarp) PR.tarp = n; });
  if (PR.tarp) { PR.tarp.material = PR.tarp.material.clone(); PR.tarp0 = { p: PR.tarp.position.clone(), r: PR.tarp.rotation.clone(), s: PR.tarp.scale.clone() }; }
  // the red-fob car key on a nail by Kaplan's door
  PR.key = new THREE.Group(); const fob = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.025), std(0xd02020, { roughness: 0.3 })); PR.key.add(fob);
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.07, 0.006), std(0xc8c8d0, { metalness: 0.8, roughness: 0.3 })); kb.position.y = -0.07; PR.key.add(kb); PR.key.scale.setScalar(1.6); world.add(PR.key);
}
function tarpPose(o = {}) { // lift: 0..1 corner up, fly: 0..1 billow up and away
  const T = PR.tarp; if (!T) return; T.position.copy(PR.tarp0.p); T.rotation.copy(PR.tarp0.r); T.scale.copy(PR.tarp0.s);
  if (o.lift) { T.rotation.x += -0.35 * o.lift; T.position.y += 0.3 * o.lift; }
  if (o.fly) { const f = o.fly; T.position.y += 3.2 * f * f + 0.6 * f; T.position.x += 1.6 * f; T.rotation.z += 1.4 * f * f; T.rotation.x += 0.5 * Math.sin(f * 7) * f; T.scale.z = T.scale.z * (1 + 1.6 * Math.sin(PI * Math.min(f * 1.4, 1))); }
}
// ---------- the street party (ho_party in front of Daniel's house) ----------
function buildParty() {
  PR.party = place('ho_party', v3(8, 0, 3.9), PI, 1, null, { clone: true, shadow: true });
  PR.candles = []; PR.flames = []; PR.balloons = [];
  PR.party.traverse(n => { if (n.isMesh && n.material && n.material.name === 'Banner') { PR.banner = n; PR.banner0 = n.position.y; } }); // QA: raised for the group photo (L18)
  PR.party.traverse(n => { let m; if ((m = /^Candle_(\d+)$/.exec(n.name))) PR.candles[+m[1]] = n; if ((m = /^Balloon_(\d+)$/.exec(n.name))) PR.balloons[+m[1]] = { o: n, r: n.rotation.clone() }; if (/^Flame_/.test(n.name)) PR.flames.push(n); });
  PR.tables = [P('fs_picnic_table', 3.2, 4.2, 0.1), P('fs_picnic_table', 13.4, 3.6, -0.08)];
  PR.lanterns = place('fs_lantern_string', v3(8, 0, 2.6), 0, 1, null, { clone: true });
  // the age card hanging under the banner ("9" / "10" / "11")
  PR.ageCard = {}; for (const n of [9, 10, 11]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.36, 32), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(256, 256, (g, w) => { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 2, 0, 2 * PI); g.fill(); g.strokeStyle = '#e04a2a'; g.lineWidth = 14; g.stroke(); g.fillStyle = '#d0302a'; g.font = '900 150px Cap'; g.textAlign = 'center'; g.fillText(String(n), w / 2, w / 2 + 54); }) }));
    m.position.set(8, 1.88, 4.72); m.rotation.y = PI; world.add(m); PR.ageCard[n] = m;
  }
  // the tripod camera (its flash is the on-screen source of the flash cue)
  const cam_ = new THREE.Group(); cam_.position.set(11, 0, 0.4); world.add(cam_); PR.tripod = cam_;
  for (let k = 0; k < 3; k++) { const a = k / 3 * 2 * PI, l = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 6), std(0x222222)); l.position.set(Math.cos(a) * 0.18, 0.66, Math.sin(a) * 0.18); l.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); cam_.add(l); }
  addBox(cam_, [0.26, 0.17, 0.14], [0, 1.42, 0], std(0x1a1a1e)); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 14), std(0x0a0a0a)); lens.rotation.x = PI / 2; lens.position.set(0, 1.42, 0.1); cam_.add(lens);
  PR.flash = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff })); PR.flash.position.set(0.08, 1.54, 0.08); cam_.add(PR.flash);
}
// ---------- Mrs. Ruiz's empty front room (20b): bare boards, pale squares where the frames hung ----------
function buildRuizRoom() {
  const g = room(RZ, 0xd8c8a0, 0x9a7a52);
  const pale = std(0xeee2c4, { roughness: 1 });
  for (const [x, y, w, h] of [[-2.2, 2.6, 0.8, 1.0], [-0.8, 2.9, 0.6, 0.7], [1.4, 2.5, 1.2, 0.9], [3.2, 2.8, 0.5, 0.6]]) addBox(g, [w, h, 0.01], [x, y, -4.44], pale);
  addBox(g, [1.6, 0.01, 1.0], [0.6, 0.012, -1.2], std(0xb89a6e, { roughness: 1 })); // where the rug was
  place('in_window_frame', v3(RZ.x + 3.6, 0, RZ.z - 4.45), 0, 1, null, { parent: world });
  PR.rzLight = new THREE.PointLight(0xffd8a0, 0, 12, 1.2); PR.rzLight.position.set(RZ.x + 3.5, 2.6, RZ.z - 3.6); world.add(PR.rzLight);
  PR.motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 240 }, (_, k) => [RZ.x - 2 + hash(k, 1) * 6, 0.4 + hash(k, 2) * 3, RZ.z - 4 + hash(k, 3) * 6][k % 3]), 3)),
    new THREE.PointsMaterial({ color: 0xfff0c8, size: 0.025, transparent: true, opacity: 0.7 })); world.add(PR.motes);
}


// ---------- the bedroom (far away from the town): bed, nightstand + alarm clock, the window, the calendar, the "12" balloon, three photos ----------
let alarmMats = {}, photoMats = [], curtainL, curtainR, porchLight;
function buildBedroom() {
  const I = (g, n, x, y, z, ry = 0, s = 1, o = {}) => place(n, v3(x, y, z), ry, s, o.rc || null, { parent: g, ...o });
  const b = room(BED, 0x8fb2d6, 0x9a6b42, 1.5); windowIn(b, 1.5); outsideBackdrop(b, 1.5); PR.bedRoom = b;
  I(b, 'bed', -3.4, 0, -2.4, 0, 1, { rc: { Blanket: 0x2f6fde } });
  I(b, 'nightstand', -1.5, 0, -4.02, 0.03); I(b, 'in_lamp_table', -1.82, 1.0, -4.12, 0.4);
  const clk = addBox(b, [0.3, 0.2, 0.12], [-1.2, 1.1, -3.9], std(0x2a2a2e), [0, -0.35, 0]);
  for (const s of ['11:28', '11:29', '11:30']) alarmMats[s] = new THREE.MeshBasicMaterial({ map: canvasTex(128, 64, (g) => { g.fillStyle = '#100808'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#ff3a28'; g.font = '700 44px Cap'; g.textAlign = 'center'; g.fillText(s, 64, 48); }) });
  PR.alarm = addBox(clk, [0.24, 0.13, 0.01], [0, 0, 0.065], alarmMats['11:29']);
  // three framed photos above the bed: Daniel at 3, 6 and 9, his watch on 1 in every one
  for (const [k, z] of [[0, -3.0], [1, -2.2], [2, -1.4]]) {
    const f = I(b, 'frame', -5.42, 2.75, z, PI / 2, 0.26);
    f.traverse(n => { if (n.isMesh && n.material.name === 'Photo') photoMats[k] = n.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); });
  }
  I(b, 'in_toy_box', -4.6, 0, 1.4, PI / 2 + 0.1); I(b, 'in_poster', 5.44, 3.1, -0.6, -PI / 2); I(b, 'in_rug', 0.6, 0, 0.4, 0.12); I(b, 'in_bookshelf_full', -5.12, 0, 3.4, PI / 2);
  // the calendar: tomorrow circled in red
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.9), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(360, 450, (g, w, h) => {
    g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0302a'; g.fillRect(0, 0, w, 86); g.fillStyle = '#fff'; g.font = '900 52px Cap'; g.textAlign = 'center'; g.fillText('DECEMBER', w / 2, 64);
    g.fillStyle = '#333'; g.font = '700 24px Cap';
    for (let d = 1; d <= 31; d++) { const c = (d + 1) % 7, r = Math.floor((d + 1) / 7); g.fillText(String(d), 30 + c * 50, 132 + r * 60); }
    const d = 20, c = (d + 1) % 7, r = Math.floor((d + 1) / 7), x = 30 + c * 50, y = 124 + r * 60;
    g.strokeStyle = '#e0201a'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 28, 26, 0, 0, 2 * PI); g.stroke();
    g.fillStyle = '#e0201a'; g.font = '900 46px Cap'; g.fillText('DANIEL 12!', w / 2, h - 30); g.font = '900 40px Cap'; g.fillText('\u2665', x + 34, y - 18);
  }) }));
  cal.position.copy(BL(-1.7, 2.45, -4.43)); world.add(cal); PR.cal = cal;
  // the "12" foil balloon tied to the bed post
  PR.balloon12 = new THREE.Group(); world.add(PR.balloon12);
  const bm = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.6, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, map: canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#d8b030'; g.font = '900 190px Cap'; g.textAlign = 'center'; g.fillText('12', w / 2, h - 18); g.strokeStyle = '#fff4b0'; g.lineWidth = 5; g.strokeText('12', w / 2, h - 18); }) });
  const bq = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.48), bm); bq.position.y = 1.0; PR.balloon12.add(bq);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.8, 4), std(0xffffff)); st.position.y = 0.4; PR.balloon12.add(st);
  PR.balloon12.position.copy(BL(-2.45, 0.95, -1.55));
  curtainL = I(b, 'curtain', 0.2, 2.5, -4.3, 0, 1, { rc: { Curtain: 0x3f5fa0 } }); curtainR = I(b, 'curtain', 2.8, 2.5, -4.3, PI, 1, { rc: { Curtain: 0x3f5fa0 } });
  PR.blanket = addBox(world, [1.1, 0.3, 1.3], [BED.x - 3.4, 0.98, -2.3], std(0x2f6fde, { roughness: 0.9 }));
  porchLight = new THREE.PointLight(0x9ab4ff, 0, 9, 1.2); porchLight.position.set(BED.x + 1.5, 3.4, -5.6); world.add(porchLight);
  // the far street through the window: the shop's warm window is a tiny lit rectangle at the end
  PR.farShop = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshBasicMaterial({ color: 0xffc070, fog: false })); PR.farShop.position.set(BED.x + 3.6, 1.9, -26); world.add(PR.farShop);
}
function curtains(open) { curtainL.position.x = 0.4 - open * 1.1; curtainR.position.x = 2.6 + open * 1.1; }
// ---------- the ledger: spreads drawn on its 'Page' material (one UV spread: left page | right page) ----------
const NAMES11 = ['MOM', 'KAPLAN', 'RUIZ', 'BAKER', 'MAILMAN', 'ODELL', 'VOSS', 'MARSH', 'LIN', 'COLE', 'BIRD'];
const NAMES12 = ['MOM', 'KAPLAN', 'BAKER', 'MAILMAN', 'ODELL', 'VOSS', 'MARSH', 'LIN', 'COLE', 'BIRD', 'KHAN', 'RUIZ'];
const BOOK = {};
// kind: 'yA_B' = year A on the left page, year B on the right; 'y12_n' = year 11 | year 12 with n lines ticked;
// 'y12b' = BENJI written over RUIZ; 'y13' = year 12 (paid) | year 13 (empty). 'cover' shows only the gilt name.
function spread(kind) {
  if (BOOK[kind]) return BOOK[kind];
  const t = canvasTex(1024, 720, (g, w, h) => {
    g.fillStyle = '#efe4c8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(w / 2 - 8, 0, 16, h);
    g.strokeStyle = 'rgba(120,90,60,0.3)'; g.lineWidth = 2; for (let y = 150; y < h - 20; y += 44) { g.beginPath(); g.moveTo(40, y); g.lineTo(w / 2 - 30, y); g.moveTo(w / 2 + 30, y); g.lineTo(w - 40, y); g.stroke(); }
    const ink = '#2a1a10', red = '#9a1a14';
    const T = (s, x, y, sz, col = ink, f = 'Cap', wt = 900) => { g.fillStyle = col; g.font = `${wt} ${sz}px ${f}`; g.fillText(s, x, y); };
    const page = (x0, yr, names, o = {}) => { // one page: heading, the price, the names (numbered, a watch doodle "-1" each)
      g.textAlign = 'left';
      T(`YEAR ${yr}`, x0, 66, 50, red); T(`${yr} YEAR${yr > 1 ? 'S' : ''}`, x0 + (yr > 9 ? 236 : 210), 66, 34, ink);
      g.fillStyle = red; g.fillRect(x0, 82, 420, 4);
      const n = o.lines ?? names.length, sz = n > 11 ? 30 : n > 8 ? 34 : 40, dy = n > 11 ? 40 : n > 8 ? 44 : 52;
      for (let k = 0; k < n; k++) {
        const y = 140 + k * dy; T(String(k + 1) + '.', x0, y, sz * 0.9, red, 'Cap', 800);
        const nm = names[k]; if (!nm) continue;
        const shaky = nm === 'RUIZ' && !o.strike;
        g.save(); if (shaky) { g.translate(x0 + 70, y); g.rotate(-0.04); g.translate(-(x0 + 70), -y); }
        T(nm, x0 + 70, y, sz, ink, 'Fred', 700); g.restore();
        if (o.ticks !== undefined ? k < o.ticks : !o.empty) { g.strokeStyle = '#2a6a2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 330, y - 12); g.lineTo(x0 + 345, y); g.lineTo(x0 + 372, y - 30); g.stroke(); }
        g.fillStyle = 'rgba(42,26,16,0.75)'; g.font = `700 ${sz * 0.6}px Cap`; g.fillText('-1', x0 + 390, y);
        if (o.strike && nm === 'RUIZ' && k === 11) { g.strokeStyle = red; g.lineWidth = 7; g.beginPath(); g.moveTo(x0 + 60, y - 10); g.lineTo(x0 + 230, y - 14); g.stroke();
          if (o.benji) { g.save(); g.translate(x0 + 150, y - 26); g.rotate(-0.06); T('BENJI', -60, 0, 40, '#1a2a6a', 'Fred', 700); g.restore(); } }
      }
    };
    const L = 50, R = w / 2 + 44;
    let m;
    if ((m = /^y(\d+)_(\d+)$/.exec(kind)) && kind !== 'y12_' ) {
      const a = +m[1], b = +m[2];
      if (a === 11 && b <= 12 && kind.startsWith('y11')) { page(L, 11, NAMES11); page(R, 12, NAMES12, { lines: 12, ticks: b, strike: true }); }
      else { page(L, a, NAMES11.slice(0, a)); page(R, b, NAMES11.slice(0, b)); }
    } else if (kind === 'y12b') { page(L, 11, NAMES11); page(R, 12, NAMES12, { lines: 12, ticks: 12, strike: true, benji: true }); }
    else if (kind === 'y13') { page(L, 12, NAMES12.slice(0, 11).concat(['BENJI'])); page(R, 13, [], { lines: 13, empty: true }); g.strokeStyle = '#9a1a14'; g.lineWidth = 6; g.beginPath(); g.arc(R + 250, 50, 46, 0, 2 * PI); g.stroke(); }
  });
  t.flipY = false; return BOOK[kind] = t;
}
function showLedger(kind, open = 1) {
  PR.ledger.visible = true;
  if (PR.pageMat.map !== spread(kind)) { PR.pageMat.map = spread(kind); PR.pageMat.color.set(0xc4b49a); /* a toned page: the ink stays readable under the lamp */ PR.pageMat.needsUpdate = true; }
  if (PR.ledgerCover) PR.ledgerCover.rotation.z = -PI * (1 - open);
}
// ---------- the cast ----------
const AVN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 39, 40, 41, 42, 43, 44, 45];
const crowdAv = n => 'av_crowd_' + String(n).padStart(2, '0');
const KIDS = [9, 31, 17, 24, 1, 7, 33];
const NAMED = { hollow: 37, kaplan: 15, ruiz: 6, baker: 10, mail: 4, odell: 22, voss: 19, marsh: 16, lin: 27, cole: 13, bird: 25, khan: 2, moss: 44 };
const PARTY = AVN.filter(n => !Object.values(NAMED).includes(n) && !KIDS.includes(n)); // townsfolk who only come to the party
// the eleven who pay tonight, in order, with their watch before -> after (docs/shotlist.md 3.1)
const PAYERS = [['mom', 9], ['kaplan', 4], ['baker', 12], ['mail', 20], ['odell', 7], ['voss', 15], ['marsh', 2], ['lin', 30], ['cole', 11], ['bird', 5], ['khan', 18]];
const STRAP = { dan: 0x2a62d8, mom: 0xff6aa8, ben: 0xff8a1a, kaplan: 0x6a3a1a, ruiz: 0xd8a020, baker: 0xf0f0f0, mail: 0x2a3a8a, odell: 0x2a9a6a, voss: 0x1a1a1a, marsh: 0x9a3ac2, lin: 0xc02a2a, cole: 0x4a4a4a, bird: 0x3ac2c2, khan: 0x8a6a2a, moss: 0x5a4a32 };
const WTX = {};
function WT(txt, red) {
  const k = txt + (red ? 'r' : ''); if (WTX[k]) return WTX[k];
  const t = canvasTex(256, 200, (g, w, h) => {
    g.fillStyle = '#0c1410'; g.fillRect(0, 0, w, h); g.fillStyle = red ? '#ff3a28' : '#fff2d0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 ${txt.length > 1 ? 140 : 168}px Cap`; g.fillText(txt, w / 2, h / 2 + 8);
  });
  t.flipY = false; return WTX[k] = t;
}
function hatMesh(kind) { // head-joint studs (the head top is ~1.2 above the neck)
  const g = new THREE.Group();
  if (kind === 'baker') { const wm = std(0xf8f6f0, { roughness: 0.8 }); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.7, 16), wm); band.position.y = 1.15; g.add(band); const puff = new THREE.Mesh(new THREE.SphereGeometry(0.82, 16, 10), wm); puff.scale.set(1, 0.62, 1); puff.position.y = 1.75; g.add(puff); }
  if (kind === 'top') { const h = G.ho_tophat.scene.clone(true); h.scale.setScalar(2.2); h.position.y = 1.08; g.add(h); }
  if (kind === 'cap') { const m = std(0x2a3a8a); const c = new THREE.Mesh(new THREE.SphereGeometry(0.66, 16, 8, 0, 2 * PI, 0, PI / 2), m); c.position.y = 1.05; c.scale.y = 0.55; g.add(c); const br = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.6), m); br.position.set(0, 1.08, -0.6); g.add(br); }
  if (kind === 'sun') { const m = std(0xffd23a, { roughness: 0.8 }); const br = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, 0.06, 28), m); br.position.y = 1.08; g.add(br); const d = new THREE.Mesh(new THREE.SphereGeometry(0.66, 18, 9, 0, 2 * PI, 0, PI / 2), m); d.position.y = 1.08; g.add(d); const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.16, 20), std(0xff5a7a)); rb.position.y = 1.16; g.add(rb); }
  if (kind === 'party') { const cols = [0xff4a6a, 0x3a8aff, 0xffd23a, 0x3ac26a, 0xb05ad8]; const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 14), std(cols[Math.floor(Math.random() * 0) + (hatMesh.k = ((hatMesh.k || 0) + 1) % 5)])); c.position.set(0.1, 1.65, 0); c.rotation.z = -0.12; g.add(c); const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), std(0xffffff)); p.position.set(0.17, 2.27, 0); g.add(p); }
  if (kind === 'cap_swim') { const c = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 8, 0, 2 * PI, 0, PI / 2), std(0xffffff, { roughness: 0.3 })); c.position.y = 0.95; g.add(c); }
  g.traverse(n => { if (n.isMesh) n.castShadow = true; }); return g;
}
function buildCast() {
  makeChar('dan', { av: 'av2_daniel' });
  makeChar('ben', { av: 'av2_friend' });
  makeChar('mom', { av: 'av2_mom' });
  makeChar('mia', { av: 'av2_sophie' }); // Daniel's little sister (the new story)
  makeChar('hollow', { av: crowdAv(37), scale: 1.3, face: 'f_c_neutral', bodyCol: 0x34303a, skin: '#e6e0d6', hideHair: true, fmap: { smile: 'f_evil' } });
  for (const [id, n] of Object.entries(NAMED)) if (id !== 'hollow') makeChar(id, { av: crowdAv(n) });
  for (const n of KIDS.concat(PARTY)) makeChar('c' + n, { av: crowdAv(n) });
  for (const ch of allChars) {
    ch.hairM = []; ch.bodyM = [];
    ch.g.traverse(n => { if (!n.isMesh) return; const nm = n.material.name || ''; if (/_acc_/.test(nm)) { ch.hairM.push({ m: n.material, c: n.material.color.clone() }); if (ch.o.hideHair) n.visible = false; } if (/_body$/.test(nm)) ch.bodyM.push(n.material); });
    ch.bodyM.forEach(m => m.color.set(ch.o.bodyCol || 0xffffff));
    // every townsperson wears a watch on the left wrist (Hollow never does)
    if (ch.id !== 'hollow') {
      const w = G.ho_watch.scene.clone(true);
      w.traverse(n => { if (!n.isMesh) return; n.castShadow = true; n.material = n.material.clone();
        if (n.material.name === 'WatchStrap') n.material.color.set(STRAP[ch.id] ?? [0x2a2a2a, 0x8a2a2a, 0x2a6a8a, 0x6a6a2a][idHash(ch.id) % 4]);
        if (n.material.name === 'Screen') { n.material = new THREE.MeshStandardMaterial({ map: WT('1'), emissive: 0xffffff, emissiveMap: WT('1'), emissiveIntensity: 0.7, roughness: 0.25 }); ch.scr = n.material; } });
      w.scale.setScalar(1 / AV_SCALE); w.position.set(0, -1.5, 0); w.rotation.y = PI; ch.P.ArmL.add(w); ch.watch = w;
    }
    ch.hats = {};
  }
  const hat = (id, kind) => { const h = hatMesh(kind); CH[id].P.Head.add(h); CH[id].hats[kind] = h; return h; };
  hat('hollow', 'top'); hat('baker', 'baker'); hat('mail', 'cap'); hat('ruiz', 'sun'); hat('ruiz', 'cap_swim');
  for (const id of ['dan', 'ben', 'mom', 'kaplan', 'baker', 'mail', 'odell', 'voss', 'marsh', 'lin', 'cole', 'bird', 'khan', 'c9', 'c31', 'c17', 'c24', 'c1', 'c7', 'c33', 'c0', 'c3', 'c5', 'c8', 'c11', 'c12']) if (CH[id]) hat(id, 'party');
  // Kaplan's cane (right hand), the mailman's bag, Mom's pink slippers
  const cane = new THREE.Group(), cm = std(0x4a2a14, { roughness: 0.5 });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8), cm); sh.position.y = -1.15; cane.add(sh);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 12, PI), cm); hk.position.set(0.22, 0, 0); cane.add(hk);
  cane.position.set(0, -1.9, -0.25); CH.kaplan.P.ArmR.add(cane); CH.kaplan.cane = cane;
  const bag = new THREE.Group(); const bb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 1.3), std(0x7a4a24, { roughness: 0.9 })); bag.add(bb);
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.2, 0.12), std(0x5a3418)); strap.position.set(-0.9, 1.1, 0); strap.rotation.z = -0.62; bag.add(strap);
  bag.position.set(1.3, -1.2, 0); CH.mail.P.Torso.add(bag); CH.mail.bag = bag;
  for (const [id, col] of [['mom', 0xffa0c0], ['ben', null]]) {
    const ch = CH[id]; ch.slip = [];
    for (const [leg, nm] of [['LegL', 'SlipperL'], ['LegR', 'SlipperR']]) {
      const src = G.ho_slippers.scene.getObjectByName(nm).clone(true); src.position.set(0, 0, 0);
      src.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); if (col && n.material.name === 'SlipperFur') n.material.color.set(col); n.castShadow = true; } });
      const g = new THREE.Group(); g.add(src); g.scale.setScalar(1 / AV_SCALE); g.position.set(0, -2.0, 0.05); g.rotation.y = PI; ch.P[leg].add(g); ch.slip.push(g);
    }
  }
  PR.penHand = null;
}
// per-frame reset of the story layer on a character (called from resetChar)
function resetStory(ch) {
  if (ch.hairM) ch.hairM.forEach(h => { h.m.color.copy(h.c); if (h.e0 !== undefined) h.m.emissive.copy(h.e0); });
  if (ch.bodyM) ch.bodyM.forEach(m => m.color.set(ch.o.bodyCol || 0xffffff));
  if (ch.hats) for (const k in ch.hats) ch.hats[k].visible = (k === 'top' || k === 'baker' || k === 'cap');
  if (ch.cane) ch.cane.visible = false; if (ch.bag) ch.bag.visible = true; if (ch.slip) ch.slip.forEach(s => s.visible = false);
  if (ch.watch) ch.watch.visible = !ch.o.noWatch;
  if (ch.scr) { ch.scr.map = ch.scr.emissiveMap = WT(String(defWatch(ch.id))); ch.scr.emissiveIntensity = 0.7; }
  ch.g.scale.setScalar(ch.o.scale || 1);
}
// story helpers on a character
const GREY = new THREE.Color(0xe4e2de), DARKH = new THREE.Color(0x3a2414);
function setAge(id, a, o = {}) { // hair greys toward white with age (a 0..1); a < 0.15 = dark brown (young)
  const ch = CH[id]; if (!ch.hairM) return;
  for (const h of ch.hairM) { h.m.color.copy(h.c); if (a < 0.15) h.m.color.lerp(DARKH, 0.8); else h.m.color.lerp(GREY, clamp((a - 0.15) * 1.3));
    // o.white: a textured (dark) hair cannot be lightened by its colour alone, so add a grey glow (the L18 photos, where the greying must read)
    if (h.m.emissive) { if (h.e0 === undefined) h.e0 = h.m.emissive.clone(); h.m.emissive.copy(h.e0); if (o.white && a > 0.45) h.m.emissive.copy(GREY).multiplyScalar(0.55 * clamp((a - 0.45) * 2)); } }
}
// the number on a watch; flash at local time tf (the digit change)
function setWatch(id, val, o = {}) {
  const ch = CH[id]; if (!ch.scr) return; const t = WT(String(val), o.red);
  if (ch.scr.map !== t) { ch.scr.map = ch.scr.emissiveMap = t; ch.scr.needsUpdate = true; }
  const dt = o.tf !== undefined ? CUR.lt - o.tf : 9;
  ch.scr.emissiveIntensity = (o.lit ?? 0.75) + (dt >= 0 && dt < 0.6 ? 2.6 * Math.exp(-dt * 9) : 0);
  if (ch.watch) { const k = dt >= 0 && dt < 0.4 ? 1 + 0.18 * Math.sin(dt / 0.4 * PI) : 1; ch.watch.scale.setScalar(k / AV_SCALE); }
}
// before -> after on a word (the change lands 0.05 s after the tap word)
function flip(id, a, b, tw, t, o = {}) { const after = t >= tw + 0.05; setWatch(id, after ? b : a, { ...o, tf: tw + 0.05 }); return after; }
// Daniel's blink: 1 / red 0 at 2 Hz from local time tb
function blink(t, tb, o = {}) { const on = t >= tb && Math.floor((t - tb) * 4) % 2 === 1; setWatch('dan', on ? '0' : '1', { red: on, lit: on ? 1.6 : 0.85 }); return on; }
const tint = (id, col) => CH[id].bodyM.forEach(m => m.color.set(col));
const hat = (id, k, on = true) => { if (CH[id].hats[k]) CH[id].hats[k].visible = on; };
const party = (...ids) => ids.forEach(id => hat(id, 'party'));
const slippers = id => CH[id].slip.forEach(s => s.visible = true);
// ---------- poses on top of the clip layer ----------
// aim one arm (its -Y) at a world point: written into the joint after the pose (w 0..1, may come from a spring)
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _va = v3(0, 0, 0), _vb = v3(0, 0, 0);
function armTo(id, side, target, w = 1, twist = 0) {
  if (w <= 0) return; const ch = CH[id], J = ch.P['Arm' + side]; ch.g.updateMatrixWorld(true);
  J.getWorldPosition(_va); _vb.copy(target).sub(_va).normalize();
  J.parent.getWorldQuaternion(_qa); _vb.applyQuaternion(_qa.invert());
  _qb.setFromUnitVectors(v3(0, -1, 0), _vb); if (twist) _qb.multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), twist));
  J.quaternion.slerp(_qb, Math.min(1, w));
  J.position.copy(ch.base['Arm' + side]);
}
// move a character on the ground so that one arm, held straight, ends exactly on `target` (R6 arms have no elbow)
function fitReach(id, side, target, max = 0.6) {
  const ch = CH[id]; ch.g.updateMatrixWorld(true); const sh = ch.P['Arm' + side].getWorldPosition(v3(0, 0, 0));
  const Lr = 1.9 * ch.sc * ch.g.scale.x, dx = target.x - sh.x, dz = target.z - sh.z, dy = target.y - sh.y, h = Math.hypot(dx, dz);
  if (h < 1e-4 || Math.abs(dy) >= Lr) return; const h2 = Math.sqrt(Lr * Lr - dy * dy), k = clamp((h - h2) / h, -max / h, max / h);
  ch.g.position.x += dx * k; ch.g.position.z += dz * k; ch.g.updateMatrixWorld(true);
}
// world position of a hand (end of the arm) and of the watch face
function handPos(id, side = 'R') { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P['Arm' + side].localToWorld(v3(0, -1.9, 0)); }
function watchPos(id) { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.watch ? ch.watch.localToWorld(v3(0, 0, 0.37)) : handPos(id, 'L'); }
// the pen in Hollow's right hand, its nib on `tip` when down (0..1)
function pen(on = true) { PR.pen.visible = on; if (!on) return; const ch = CH.hollow; ch.g.updateMatrixWorld(true); const p = ch.P.ArmR.localToWorld(v3(0, -2.05, 0)); PR.pen.position.copy(p); PR.pen.quaternion.copy(ch.P.ArmR.getWorldQuaternion(new THREE.Quaternion())); }
// the tap: Hollow's pen comes down onto a watch on word time tw (0.18 s down, overshoot, 0.25 s up); returns the arm target
function tapAt(tw, t, target, rest) {
  const d = t - tw, k = d < -0.22 ? 0 : d < 0 ? ease((d + 0.22) / 0.22) : d < 0.12 ? 1 : 1 - ease(clamp((d - 0.12) / 0.3));
  return rest.clone().lerp(target, k);
}
const sitY = id => -0.6 * CH[id].sc / AV_SCALE;
const faceTo = (from, to) => face2(from, to) + PI; // heading that makes a character face `to`
const RY_E = -PI / 2, RY_W = PI / 2, RY_N = PI, RY_S = 0; // facing +X / -X / +Z / -Z
// face over time: f0 until word w1, then f1 ... (pairs of [word, face] or [time, face])
// a reaction face swap on word time tw: face a, then b, with a blink across the switch (a cartoon double-take)
function rx(t, tw, a, b) { return t < tw ? a : t < tw + 0.09 && faceVar(b, 'b') ? b + '#b' : b; }
function fw(t, f0, list) { let f = f0; for (const [w, ff] of list) if (t >= (typeof w === 'number' ? w : wd(w, 0, 0.5))) f = ff; return f; }
function camAt(p, l, fov = 45, roll = 0) { camera.up.set(0, 1, 0); camera.position.copy(p); camera.lookAt(l); camera.rotateZ(roll * PI / 180); camera.fov = fov; camera.updateProjectionMatrix(); }


// =====================================================================================================================
// shot helpers for this story
// =====================================================================================================================
const DEFW = { dan: 1, mom: 9, kaplan: 4, ben: 61, baker: 12, mail: 20, odell: 7, voss: 15, marsh: 2, lin: 30, cole: 11, bird: 5, khan: 18, ruiz: 3, moss: 1, c9: 64 };
const defWatch = id => DEFW[id] ?? 12 + (idHash(id) % 55);
function lantern(on) {
  if (PR.lanternMat) { PR.lanternMat.emissive.set(0xffb050); PR.lanternMat.emissiveIntensity = on ? 3.2 : 0; }
  PR.lanternHalo.visible = on;
}
function setLook(name, focus) { look(name, focus); lantern(false); }
// the street at night with the shop open: lantern on, the sign swinging, the window clock showing h:m
function nightSt(focus, o = {}) {
  setLook('night', focus); lantern(o.lantern ?? true);
  if (o.lantern ?? true) { prac.position.copy(SW_(-3.05, 2.6, 4.6)); prac.intensity = 7 * flick(curT); prac.distance = 9; prac.color.set(0xffb060); PR.lanternHalo.scale.setScalar(1.6 * flick(curT, 2)); }
  signCard(o.closed ? 1 : 0); setTime(PR.winClock, o.h ?? 11, o.m ?? 20, 0); PR.winClock.mh.rotation.z += tick(curT);
  PR.shopWin.emissiveIntensity = (o.lantern ?? true) ? 0.5 : 0.05; PR.shopWin.color.set(0x2a2018);
}
function daySt(focus, o = {}) { setLook(o.look || 'day', focus); signCard(1); setTime(PR.winClock, 2, 40, 0); PR.shopWin.emissiveIntensity = 0; PR.shopWin.color.set(0x8a9aa8); }
function signCard(closed, sw = 1) { PR.sign.rotation.y = PI + closed * PI + Math.sin(curT * 2.1) * 0.07 * sw; }
// inside the shop: the green-shaded banker's lamp is the key, a pendant fills, the outside lamp spills blue through the window
function inShop(h = 11, m = 30, s = 0, o = {}) {
  look('indoor', SH.clone().add(v3(0, 0, -1))); SHG.visible = true; PR.inLight.intensity = 2.2;
  prac.position.copy(SL(1.0, 1.72, -0.95)); prac.intensity = (o.lamp ?? 6) * (1 + 0.02 * Math.sin(curT * 23) + 0.012 * Math.sin(curT * 41)); prac.distance = 6; prac.color.set(0xffd890);
  warm.position.copy(SL(0.2, 2.95, 0.4)); warm.intensity = o.dark ? 6 : (o.warm ?? 10); warm.distance = 12;
  wallTime(h, m, s); pendulums(curT, o.kick || 0); CUR.noShadow = true; // LOOK: the sun/moon shadow pass is invisible inside the shop (A/B stills identical) and cost up to 0.1 s a frame
  wallSpot.visible = true; wallSpot.intensity = o.dark ? 10 : 16; // the wall of clocks lit like a museum case: a warm spot, the corners falling off to brown
  steam(CUP_AT.clone().add(v3(0, 0.1, 0)), curT, { s: 0.75, rate: 0.4, a: 1.2 });
}
// a customer at the counter: stands at CS, lays the left wrist on the counter (w 0..1)
function payer(id, o = {}) {
  const pos = o.pos || CS, ch = S(id, pos, o.ry ?? 0, { t: o.t ?? CUR.lt, face: o.face, lookAt: o.lookAt ?? WR.clone(), lookW: o.lookW ?? 0.7, act: o.act, calm: true, ...(o.p || {}) });
  const wr = o.wr || WR.clone().add(v3(pos.x - CS.x, 0, 0));
  if (o.fit !== false) fitReach(id, 'L', wr);
  if (o.w) armTo(id, 'L', wr, o.w);
  return ch;
}
// Mr. Hollow behind the counter: leans in; the pen in his right hand comes down on each tap word (taps: local times)
const HREST = SL(0.05, 1.5, -1.2);
function hollow(o = {}) {
  const ch = S('hollow', o.pos || HS, o.ry ?? PI, { t: (o.t ?? CUR.lt) * 0.7, face: o.face || 'f_c_neutral', calm: true, lookAt: o.lookAt ?? WR.clone(), lookW: o.lookW ?? 0.8, act: o.act, ...(o.p || {}) });
  const ln = o.lean ?? 0.3; if (ln) { ch.P.Torso.rotateX(-ln); ch.P.LegL.rotateX(ln); ch.P.LegR.rotateX(ln); }
  if (o.pos === undefined || o.palms) { // the signature pose: both palms flat on the counter (the left stays unless told otherwise)
    if (o.handL !== false) armTo('hollow', 'L', o.handL || HPALM_L.clone().add(v3((o.pos ? o.pos.x - HS.x : 0), 0, 0)), o.handLW ?? 1);
    armTo('hollow', 'R', HPALM_R, 1);
  }
  if (o.tgt) fitReach('hollow', 'R', o.tgt, 0.35);
  if (o.tgt) {
    const rest = o.rest || HREST; let best = rest, bk = 0;
    for (const tw of o.taps || []) { const p = tapAt(tw, CUR.lt, o.tgt, rest), k = p.distanceTo(rest); if (k > bk) { bk = k; best = p; } }
    armTo('hollow', 'R', best, 1);
  } else if (o.hand) armTo('hollow', 'R', o.hand, o.handW ?? 1);
  if (o.pen !== false) pen(true);
  return ch;
}
// the payment beat: watch a -> b on local time tw (pen contact), the payer's hair a step greyer, a shiver
function pay(id, a, b, tw, age0 = 0.3) {
  const after = flip(id, a, b, tw, CUR.lt); setAge(id, age0 + (after ? 0.06 : 0));
  if (after && CUR.lt - tw < 0.3) CH[id].P.Head.rotateX(-0.08 * Math.sin((CUR.lt - tw) / 0.3 * PI));
  return after;
}
// a raised wrist: the left forearm comes up in front of the chest so its owner (and we) read the watch
function wristUp(id, w = 1, o = {}) {
  if (w <= 0) return; const ch = CH[id]; ch.g.updateMatrixWorld(true);
  armTo(id, 'L', ch.g.localToWorld(v3(o.x ?? -0.05, o.y ?? 1.25, o.z ?? -0.55)), w);
}
// one arm out straight toward a point (show a watch to someone, hand over a box...)
const reachTo = (id, side, p, w = 1) => armTo(id, side, p, w);
// a hug: `a` wraps both arms round `b` (they stand face to face)
function hug(a, b, w = 1) {
  const B = CH[b]; B.g.updateMatrixWorld(true);
  armTo(a, 'L', B.g.localToWorld(v3(0.25, 1.35, 0.25)), w); armTo(a, 'R', B.g.localToWorld(v3(-0.25, 1.35, 0.25)), w);
}
// a step on a word: 0 before tw, 1 after (with a spring) ; and a smooth 0..1 between two times
const after = (tw, f = 6, z = 0.5) => CUR.lt < tw ? 0 : spr(CUR.lt - tw, f, z);
const between = (a, b) => ease(seg(CUR.lt, a, b));
// crowd members by id number
const cid = n => 'c' + n;
// ages per birthday (docs 3.2): 0..1, used for hair; payers get +0.06 per tap on top
const AGE = { mom: 0.25, kaplan: 0.75, baker: 0.45, mail: 0.4, odell: 0.6, voss: 0.55, marsh: 0.9, lin: 0.35, cole: 0.5, bird: 0.7, khan: 0.45, ruiz: 0.8, moss: 0.95, hollow: 0 };
const ageOf = (id, extra = 0) => (AGE[id] ?? 0.1) + extra;
function ageAll(extra = 0) { for (const id in AGE) if (CH[id]) setAge(id, ageOf(id, extra)); }


// =====================================================================================================================
// SHOTS: one function per narration line (u 0..1, t local seconds); the camera is SUB[line] (cam() reads CUR.sub)
// =====================================================================================================================
const shoot = t => cam(null, null, null, null, 0, 45, 0, t);
const SHOTS = [];
const SUB = {};
// ---- the locked home setups (REFERENCE_STYLE 2.1, re-measured on our sets: the avatars are taller than the doc assumed,
// so the interior ones use a wider lens and the shop's walls are cut away like a film set where noted). Spread into a use,
// then add only the move: { ...HM.H4, at: 'said', push: 0.06 }. Never retune the base in a single use.
const HM = {
  H1: { L: [-31.0, 3.6, 9.0], a: 180, e: -5, r: 11, fov: 54 },                                   // SHOP exterior, low, lamppost FG
  H1w: { L: [-29.95, 1.9, 9.6], a: 200, e: -2, r: 3.4, fov: 46 },                                // through the bay window from the street
  H2: { fr: 'S', P: [-2.2, 0.6, 1.8], L: [-0.3, 3.0, -3.4], roll: [-20, -21], fov: 60 },          // WALL of clocks, worm's-eye dutch
  H3: { fr: 'S', L: [0, 0, 0], a: 0, e: 0, wn: 1, r: 0.95, wt: -0.4, ws: 0.25, wl: 0.12, fov: 56 }, // WATCH insert (+ trkW per use)
  H3o: { L: [0, 0, 0], a: 0, e: 0, wn: 1, r: 0.95, wt: -0.4, ws: 0.25, wl: 0.12, fov: 56 },         // the same insert outside the shop
  H4: { fr: 'S', P: [-1.5, 1.95, 2.7], L: [0.3, 2.5, -1.72], fov: 46 },                           // HOLLOW behind the counter, low
  H4r: { fr: 'S', P: [2.4, 3.2, -3.1], L: [0.2, 2.1, -0.3], fov: 54 },                            // CUSTOMER over Hollow's shoulder
  H6: { L: [-37.0, 0, 8.3], a: 180, e: 84, r: 14, up: [-1, 0, 0], fov: 50 },                      // TOP-DOWN on the queue outside
  H6i: { fr: 'S', P: [0.0, 9.0, -0.6], L: [0.0, 0.0, 0.2], up: [0, 0, -1], fov: 46, cut: ['ceil'] }, // ... and inside (ceiling cut)
  H7: { fr: 'S', P: [1.9, 1.55, 2.1], L: [2.35, 2.72, 3.25], fov: 36 },                           // the BELL over the door, from below
  H5: { P: [-32.3, 2.3, 7.35], L: [-36.5, 2.25, 8.1], fov: 56 },                                  // FACES: the queue packed into the lens
  // QA: the LEDGER page inserts (top-down, text upright, one whole page fills the portrait frame; keep Hollow's hand off the book)
  LPl: { fr: 'S', P: [-0.84, 2.5, -0.95], L: [-0.84, 1.15, -0.95], up: [0, 0, -1], fov: 40 },      // left page
  LPr: { fr: 'S', P: [-0.27, 2.5, -0.95], L: [-0.27, 1.15, -0.95], up: [0, 0, -1], fov: 40 },      // right page
};
const HFACE = SL(0.3, 3.0, -1.72); // Hollow's face (customers look up at it)
// a wall of faces (H5): ids packed in depth in front of camera P looking at L, all facing the lens; o.wr raises wrists at it
const WALLF = [[1.25, -0.62], [2.2, 0.42], [2.55, -0.55], [3.25, 0.02], [3.75, 0.95], [4.0, -0.95], [4.7, 0.45], [5.1, -0.35], [5.6, 1.15], [6.0, -1.1], [6.6, 0.3], [7.0, -0.6], [7.4, 0.9]];
function wallFaces(P, L, ids, o = {}) {
  const p = v3(...P), d = v3(...L).sub(p).setY(0).normalize(), side = v3(-d.z, 0, d.x);
  ids.forEach((id, k) => {
    if (!CH[id] || !WALLF[k]) return; const [dd, ll] = WALLF[k], pos = p.clone().addScaledVector(d, dd).addScaledVector(side, ll * (1 + dd * 0.08)).setY(o.y ?? 0.16);
    const ph = idHash(id) % 7 / 7, ch = S(id, pos, o.ry ? o.ry(id, k, pos) : faceTo(pos, p), { t: CUR.lt + (o.tOff || 0) + ph * 3, calm: !o.act, face: (o.face && o.face(id, k)) || 'f_c_neutral', lookAt: 'cam', lookW: o.lookWf ? o.lookWf(id, k) : (o.lookW ?? 0.9), act: o.act ? o.act(id, k) : null });
    const w = o.wr ? o.wr(id, k) : 0;
    if (w > 0) { ch.g.updateMatrixWorld(true); armTo(id, 'L', ch.g.localToWorld(v3(-0.1, 1.55 + 0.1 * Math.sin(CUR.lt * 1.7 + k), -0.75)), w); }
    if (o.each) o.each(id, k, ch);
  });
}
// the signature pose (REFERENCE_STYLE 4.3): torso leant 0.35 over the counter, both palms flat on it; one gesture added on a word
const HOFF = SL(0.95, 1.3, -1.5); // QA: a hand clear of the ledger inserts
const HPALM_L = SL(-0.15, 1.22, -1.18), HPALM_R = SL(0.62, 1.22, -1.18), HFINGER = SL(0.55, 3.05, -1.05);
// ---- 0 In this town, you can sell one year of your life for anything you want.
SUB[0] = [
  { tag: 'sign', L: [-31.6, 3.3, 9.45], a: 196, e: -24, r: 4.2, push: 0.13, roll: [0, 2], fov: 50 },
  { at: 'town', tag: 'wide', L: [-29, 2.5, 8.2], a: 100, e: 16, r: 40, push: 0.12, pan: -4, roll: [0, -2], fov: 44 },
  { at: 'sell', tag: 'wrist', ...HM.H3, trkW: 'lin', push: 0.03 },
  { at: 'anything', tag: 'gift', ...HM.H4r, push: 0.3 },
];
SHOTS[0] = (u, t) => {
  if (tagIs('sign', 'wide')) {
    nightSt(v3(-28, 0, 7)); signCard(0, 2.2);
    PR.lanternHalo.scale.setScalar(1.6 + 0.12 * Math.sin(t * 17) + 0.08 * Math.sin(t * 29));
    const ch = walk('lin', v3(-19.5, 0.16, 7.0), v3(-25.5, 0.16, 7.2), between(0, 3.2), t, { speed: 6, face: 'f_c_worried' }); wristUp('lin', 0.85); CH.lin.P.Head.rotateX(-0.3); setWatch('lin', 31);
    walk('voss', v3(-36.2, 0.16, 7.0), v3(-34.6, 0.16, 7.6), between(0, 2), t, { speed: 5 }); setWatch('voss', 15);
  } else {
    inShop(11, 24, 10 + t);
    const tY = wd('year', 0, 0.4), tA = wd('anything', 0, 0.75), tW = wd('want', 0, 0.9);
    payer('lin', { w: tagIs('wrist') ? 1 : 1 - between(tA - 0.1, tA + 0.2), face: fw(t, 'f_c_worried', [['life', 'f_c_happy'], ['anything', 'f_c_grin']]), lookAt: tagIs('gift') ? PR.gift.position : WR.clone(),
      act: tagIs('gift') ? [[tA, 'cheer', { upper: 'T', w: 0.75, hold: 0.55 }]] : null });
    pay('lin', 31, 30, tY, 0.35);
    if (tagIs('gift')) { PR.gift.visible = true; const k = between(tA - 0.05, tA + 0.3); PR.giftLid.position.y = 0.17 + 0.25 * k; PR.giftLid.rotation.x = -1.2 * k; red.color.set(0xffc050); red.position.copy(SL(0.3, 1.45, -0.8)); red.intensity = 8 * k; red.distance = 3; }
    hollow({ tgt: tagIs('wrist') ? watchPos('lin').add(v3(0, 0.09, 0)) : null, taps: [tY], face: tagIs('gift') ? 'f_c_smug' : 'f_c_neutral', lookAt: tagIs('gift') ? CH.lin.g.position.clone().setY(2.4) : watchPos('lin') });
    for (const [k, id] of [[1, 'odell'], [2, 'bird']]) S(id, LQ[k], faceTo(LQ[k], CS), { t, calm: true, face: 'f_c_worried', lookAt: WR, act: [[0, 'look', { upper: true, s: 0.4 }]] });
  }
  shoot(t);
};
// ---- 1 Mr. Hollow's shop opens every night at eleven and closes at midnight.
SUB[1] = [
  { tag: 'shop', ...HM.H1, push: 0.1, pan: -4, roll: [0, -2] },
  { at: 'eleven', tag: 'wall', ...HM.H2, push: 0.14 },
];
SHOTS[1] = (u, t) => {
  const tE = wd('eleven', 0, 0.55), tM = wd('midnight', 0, 0.85), tO = wd('opens', 0, 0.3);
  if (tagIs('shop')) {
    const on = t >= tO; nightSt(v3(-31, 0, 9), { lantern: on, closed: t < tO + 0.15 });
    PR.lanternHalo.scale.setScalar(1.6 * Math.min(1, after(tO, 9, 0.4)));
    PR.sign.rotation.y = PI + PI * (1 - between(tO, tO + 0.35)) + Math.sin(t * 9) * 0.15 * Math.exp(-Math.max(0, t - tO - 0.35) * 3);
    PR.extDoor.rotation.y = 0.9 * after(tO - 0.1, 5, 0.6);
    S('hollow', v3(DOOR_X, 0.35, 9.15), 0, { t: t * 0.7, face: 'f_c_neutral', calm: true, lookAt: 'cam', lookW: 0.9 * between(tO, tO + 0.6) });
    CH.hollow.P.Torso.rotateX(-0.12); armTo('hollow', 'R', v3(DOOR_X + 0.55, 2.0, 9.6), 1 - between(tO, tO + 0.5));
    S('voss', v3(-36.0, 0.16, 7.6), RY_E, { t, face: 'f_c_worried', act: [[0, 'look', { upper: true, s: 0.5 }]] });
  } else {
    inShop(11, jump(-1, tE, t) + 59 * between(tE + 0.2, tM) , 0); // every minute hand sweeps from 11:00 toward 12 on "midnight"
    pendulums(curT, 0.3);
    hollow({ face: 'f_c_neutral', lookAt: MC_AT });
    crowdIn(t, 0, { face: 'f_c_worried', lookAt: MC_AT });
  }
  shoot(t);
};
// ---- 2 He only buys one year a night from each person.
SUB[2] = [
  { tag: 'hol', ...HM.H4, push: 0.06 },
  { at: 'from', tag: 'faces', ...HM.H5, push: 0.18, roll: [0, -3] },
];
SHOTS[2] = (u, t) => {
  const tO = wd('one', 0, 0.3), tN = wd('night', 0, 0.6);
  if (tagIs('hol')) {
    inShop(11, 31, 20 + t);
    const up = after(tO - 0.12, 6, 0.5) * (1 - between(tN + 0.25, tN + 0.6));
    hollow({ hand: HFINGER, handW: up, face: t > tO ? 'smile' : 'f_c_neutral', lookAt: 'cam', lookW: 0.7 });
    payer('voss', { pos: CS.clone().add(v3(1.15, 0, 0.3)), w: 0.6, face: 'f_c_worried', lookAt: HFACE }); setWatch('voss', 15);
    crowdIn(t, 0, { skip: ['voss', 'mom'], lookAt: HFACE });
  } else {
    nightSt(v3(-34, 0, 8), { m: 31 });
    const tw = [wd('from', 0, 0.62), wd('each', 0, 0.75), wd('person', 0, 0.88)];
    wallFaces(HM.H5.P, HM.H5.L, QUEUE, { wr: (id, k) => after(tw[Math.min(2, k % 3)] - 0.1, 5, 0.6) * 0.9, face: (id, k) => k % 3 === 0 ? 'blank' : 'f_c_neutral' });
    for (const id of QUEUE) { setWatch(id, defWatch(id)); setAge(id, ageOf(id, 0.1)); } slippers('mom'); tint('mom', 0xffb6cc); CH.kaplan.cane.visible = true;
  }
  shoot(t);
};
// ---- 3 Just never sell your last one. (whispered)
SUB[3] = [
  { tag: 'pull', ...HM.H3, trkW: 'moss', push: -0.2 },
  { at: 'last', tag: 'hol', ...HM.H4, push: 0.05 },
];
SHOTS[3] = (u, t) => {
  inShop(11, 36, 30 + t, { lamp: 7 });
  const tS = wd('sell', 0, 0.45), tL = wd('last', 0, 0.6), tO = wd('one', 0, 0.85);
  payer('moss', { w: 1, face: 'f_c_worried', lookAt: tagIs('hol') ? HFACE : WR.clone() });
  CH.moss.P.ArmL.rotateZ(0.03 * Math.sin(t * 31)); setAge('moss', 0.95); setWatch('moss', 1, { lit: 1.1 });
  CH.moss.P.Torso.rotateX(-0.12); // stooped
  hollow({ lookAt: tagIs('hol') ? 'cam' : watchPos('moss'), lookW: tagIs('hol') ? between(tL, tO) : 0.8, face: 'f_c_neutral' });
  if (tagIs('hol')) CH.hollow.P.Head.rotateZ(0.12 * between(tO - 0.1, tO + 0.5));
  shoot(t);
};
// ---- 4 If you do, Mr. Hollow keeps you, and you become a clock on his wall.
SUB[4] = [
  { tag: 'tap', ...HM.H4r, push: 0.12 },
  { at: 'keeps', tag: 'keep', fr: 'S', P: [1.6, 0.9, 0.9], L: [0.35, 2.3, -0.4], push: 0.08, pan: 6, roll: [0, 4], fov: 58 },
  { at: 'become', tag: 'wall', ...HM.H2, roll: [-22, -23], push: 0.1 },
];
SHOTS[4] = (u, t) => {
  const tD = wd('do', 0, 0.12), tH = wd('hollow', 0, 0.25), tK = wd('keeps', 0, 0.35), tB = wd('become', 0, 0.6), tC = wd('clock', 0, 0.75);
  inShop(11, 37, 40 + t, { lamp: 7 });
  setAge('moss', 0.95);
  if (!tagIs('wall')) {
    // Hollow's long hand comes down over the old man; he shrinks into it
    const k = 1 - ease(seg(t, tK + 0.15, tB + 0.1));
    if (k > 0.02) {
      payer('moss', { w: 1 - between(tK, tK + 0.3), face: t < tD + 0.05 ? 'f_c_worried' : t < tH + 0.3 ? 'f_c_shock' : 'blank', lookAt: t < tD ? WR : HFACE, lookW: 0.8, fit: k > 0.99 });
      flip('moss', 1, '0', tD, t, { red: t >= tD + 0.05 });
      if (t > tD && t < tK) CH.moss.P.Torso.rotateX(0.08 * Math.sin(Math.min(1, (t - tD) / 0.3) * PI)); // a jolt back
      CH.moss.g.scale.setScalar(k); CH.moss.g.position.y += 0.9 * (1 - k);
    }
    const cup = CS.clone().add(v3(0.0, 2.1 - 1.0 * (1 - k), 0.0));
    hollow({ tgt: tagIs('tap') ? watchPos('moss').add(v3(0, 0.09, 0)) : null, taps: [tD], hand: tagIs('keep') ? cup : HPALM_R, handW: tagIs('keep') ? after(tK - 0.25, 4, 0.7) : 1, lean: 0.4, face: t > tH ? 'smile' : 'f_c_neutral', lookAt: CS.clone().add(v3(0, 1.4, 0)) });
    if (t > tB) { PR.moss.visible = true; PR.moss.position.copy(handPos('hollow', 'R')).add(v3(0, -0.12, 0)); PR.moss.rotation.set(0, 0, 0); PR.moss.scale.setScalar(Math.min(1, after(tB, 6, 0.5))); }
    if (k < 1) dust(CS.clone().add(v3(0, 1.4, 0)), tK + 0.2, t, 0.5);
  } else {
    // the new clock pops onto the empty hook (E. MOSS), its pendulum starts on "wall"
    hollow({ face: 'f_c_smug', lookAt: MOSS_HOOK });
    PR.moss.visible = t > tC - 0.1; PR.moss.position.copy(MOSS_HOOK); const pk = after(tC - 0.1, 7, 0.35); PR.moss.scale.setScalar(Math.max(0.01, pk));
    crowdIn(t, 0, { face: 'f_c_worried', lookAt: MOSS_HOOK });
  }
  shoot(t);
};
// ---- 5 You can hear them ticking from the street.
SUB[5] = [ // LOOK: the ticking wall itself on "ticking" (the glowing bay window alone read as an empty yellow frame), then the street
  { tag: 'wall', ...HM.H2, roll: [-21, -23], push: 0.1 },
  { at: 'from', tag: 'win', L: [-29.3, 1.75, 8.4], a: 160, e: -4, r: 6.2, push: 0.1, pan: -4, roll: [0, -2], fov: 46 },
];
SHOTS[5] = (u, t) => {
  if (tagIs('wall')) { inShop(11, 15, 0); pendulums(curT, 0.4); crowdIn(t, 0, { face: 'f_c_worried', lookAt: MC_AT }); shoot(t); return; }
  nightSt(v3(-30, 0, 8), { m: 15 });
  const tH = wd('hear', 0, 0.2), tT = wd('ticking', 0, 0.55), tS = wd('street', 0, 0.85);
  const x = t < tH ? -26.2 - 2.6 * (t / tH) : t < tS ? -28.8 - 0.4 * ease(seg(t, tH, tH + 0.5)) : -29.2 - 9 * Math.pow(t - tS, 1.6);
  bikeRide('c31', v3(x, 0.16, 7.75), RY_W, t, { pedal: t < tH || t > tS, look: t > tH + 0.1 && t < tS + 0.2 ? 1.1 : 0, face: rx(t, tT, 'f_c_worried', 'f_c_shock') });
  shoot(t);
};
// ---- 6 Everyone here wears a watch that shows how many years they have left.
SUB[6] = [
  { tag: 'street', L: [16, 1.6, 7.2], a: -100, e: 6, r: 12, push: 0.1, pan: -6, roll: [0, -2], fov: 46 },
  { at: 'watch', tag: 'wrist', ...HM.H3o, trkW: 'mail' },
];
SHOTS[6] = (u, t) => {
  daySt(v3(12, 0, 7));
  if (tagIs('street')) {
    const tW = wd('watch', 0, 0.5);
    walk('mail', v3(16.5, 0.16, 6.9), v3(12.5, 0.16, 6.9), between(0, 2.2), t, { speed: 6, face: 'f_c_neutral' });
    walk('baker', v3(19.5, 0.16, 6.75), v3(17.6, 0.16, 6.75), between(0, 2.2), t, { speed: 5, hold: 1, face: 'f_c_happy' });
    S('marsh', v3(13.2, 0, 8.4), RY_E + 0.3, { t, face: 'f_c_happy', calm: true, act: [[0, 'hello', { upper: 'T', s: 0.7 }]] }); setAge('marsh', 0.9);
    walk('c31', v3(20.5, 0.16, 5.6), v3(9.5, 0.16, 5.9), between(0, 1.6), t, { speed: 14, face: 'f_c_grin' }); walk('c17', v3(21.6, 0.16, 5.3), v3(10.5, 0.16, 5.5), between(0.1, 1.8), t, { speed: 14, face: 'f_c_happy' });
    for (const id of ['mail', 'baker', 'marsh']) { const k = after(tW - 0.35 - (id === 'marsh' ? 0.15 : 0), 5, 0.6); wristUp(id, k); CH[id].P.Head.rotateX(-0.45 * Math.min(1, k)); setWatch(id, defWatch(id)); }
    PR.bread.visible = true; CH.baker.g.updateMatrixWorld(true); PR.bread.position.copy(CH.baker.g.localToWorld(v3(0, 1.25, -0.55))); PR.bread.rotation.y = CH.baker.g.rotation.y;
    steam(PR.bread.position.clone().add(v3(0, 0.12, 0)), curT, { s: 1.1, a: 0.8 }); // fresh from the oven
  } else {
    const p = v3(13.6, 0.16, 6.9); S('mail', p, RY_W, { t, face: 'f_c_neutral', lookAt: watchPos('mail'), lookW: 0.6 }); wristUp('mail', 1);
    const tH = wd('how', 0, 0.3); armTo('mail', 'R', watchPos('mail').add(v3(0.02, 0.06, 0.08)), after(tH - 0.2, 7, 0.5) * (1 - between(tH + 0.25, tH + 0.5))); // a finger taps the glass
    setWatch('mail', 20);
  }
  shoot(t);
};
// ---- 7 Nobody asks how old you are. They ask how many you've got.
SUB[7] = [
  { tag: 'two', L: [-16.0, 2.1, 6.9], a: 180, e: -5, r: 7.0, push: 0.06, fov: 44 },
  { at: 'they', tag: 'show', L: [-15.6, 2.35, 6.9], a: 165, e: 2, r: 5.6, fov: 44 },
];
SHOTS[7] = (u, t) => {
  daySt(v3(-16, 0, 7));
  const pV = v3(-16.6, 0, 6.9), pL = v3(-15.4, 0, 6.9);
  if (tagIs('two')) {
    S('voss', pV, faceTo(pV, pV.clone().add(v3(0.6, 0, -1.4))), { t, face: 'f_c_talk', act: [[0.1, 'hello', { upper: 'T' }]], lookAt: pL.clone().setY(1.7), lookW: 0.45 });
    S('lin', pL, faceTo(pL, pL.clone().add(v3(-0.6, 0, -1.4))), { t, face: 'f_c_talk', act: [[0.3, 'hello', { upper: 'T' }]], lookAt: pV.clone().setY(1.7), lookW: 0.45 });
    PR.cakeBox.visible = true; CH.lin.g.updateMatrixWorld(true); PR.cakeBox.position.copy(CH.lin.g.localToWorld(v3(-0.32, 1.05, 0)));
  } else {
    const tA = wd('ask', 1, 0.3), tM = wd('many', 0, 0.55), tG = wd('got', 0, 0.85);
    S('voss', pV, faceTo(pV, pV.clone().add(v3(0.6, 0, -1.4))), { t, face: t < tM ? 'f_c_talk' : rx(t, tG, 'f_c_smug', 'f_c_sad'), lookAt: pL.clone().setY(1.7), lookW: 0.45 });
    S('lin', pL, faceTo(pL, pL.clone().add(v3(-0.6, 0, -1.4))), { t, face: rx(t, tM, 'f_c_talk', 'f_c_grin'), lookAt: t < tM ? pV.clone().setY(1.7) : 'cam' });
    reachTo('voss', 'L', pV.clone().add(v3(0.45, 1.45, 0.15)), after(tM - 0.1, 6, 0.5)); setWatch('voss', 15);
    armTo('lin', 'L', camera.position.clone().lerp(pL.clone().setY(1.6), 0.55), after(tM - 0.05, 6, 0.45)); CH.lin.P.Torso.rotateX(-0.12 * after(tM, 6, 0.5)); setWatch('lin', 30); // thrusts the wrist at the lens
    if (t > tA - 0.2 && t < tM) reachTo('lin', 'R', watchPos('lin'), after(tA - 0.2, 7, 0.6));
    const kx = -13.4 - 1.3 * between(0, CUR.d);
    walk('kaplan', v3(-12.4, 0.0, 8.2), v3(-19.4, 0, 8.2), between(-1, 4.5), t, { speed: 6, face: 'f_c_angry' }); setAge('kaplan', ageOf('kaplan'));
    CH.kaplan.cane.visible = false;
    S('c17', v3(-13.3, 0.0, 9.3), faceTo(v3(-13.3, 0, 9.3), CH.kaplan.g.position), { t, face: 'f_c_grin', point: after(tG - 0.4, 6, 0.5) });
    if (t > tG) armTo('kaplan', 'L', CH.kaplan.g.position.clone().add(v3(0.1, 0.75, 0.25)), after(tG, 7, 0.6));
  }
  shoot(t);
};
// ---- 8 Mr. Kaplan sold three years for a sports car. (flashback)
SUB[8] = [
  { tag: 'young', ...HM.H4r, push: 0.1 },
  { at: 'sports', tag: 'out', L: [-32.7, 1.7, 8.0], a: 160, e: -10, r: 6.6, push: 0.12, pan: -5, roll: [0, -2], fov: 46 },
];
SHOTS[8] = (u, t) => {
  CUR.memory = true;
  const tw = [wd('three', 0, 0.35), wd('years', 0, 0.5), wd('for', 0, 0.65)], tC = wd('car', 0, 0.95);
  if (tagIs('young')) {
    const night = tw.findIndex(x => t < x);
    inShop(11, 20 + (night < 0 ? 3 : night), 5 + t * 3, { warm: 10 });
    payer('kaplan', { w: 1, face: 'f_c_grin', lookAt: HFACE });
    setAge('kaplan', 0.05); CH.kaplan.cane.visible = false;
    let v = 17; tw.forEach(x => { if (t >= x + 0.05) v--; }); setWatch('kaplan', v, { tf: tw.reduce((m, x) => t >= x + 0.05 ? x + 0.05 : m, -9) });
    hollow({ tgt: watchPos('kaplan').add(v3(0, 0.09, 0)), taps: tw, lookAt: watchPos('kaplan') });
    // Hollow's left hand slides the car keys over on the last tap
    const k = between(tw[2], CUR.d), from = SL(-0.3, 1.17, -1.25), to = WR.clone().add(v3(-0.25, -0.2, 0.1));
    PR.key.visible = true; PR.key.position.copy(from.clone().lerp(to, k)).add(v3(0, 0.03, 0)); PR.key.rotation.set(-PI / 2, 0, k * 2 * PI);
    armTo('hollow', 'L', from.clone().lerp(to, k).add(v3(0, 0.1, 0)), 1);
  } else {
    daySt(v3(-32, 0, 8));
    // Kaplan swaggers out of the shop, twirling the car keys round a finger
    PR.extDoor.rotation.y = 1.1;
    const pa = v3(DOOR_X, 0.35, 9.3), pb = v3(DOOR_X + 0.6, 0.16, 7.4), s0 = CUR.lt - CUR.st, k = between(s0 - 0.3, s0 + 1.4);
    walk('kaplan', pa, pb, k, t, { speed: 5, face: 'f_c_grin', act: [[0, 'skip', { only: ['LegL', 'LegR'], w: 0.3 }]] }); setAge('kaplan', 0.05); CH.kaplan.cane.visible = false; setWatch('kaplan', 14);
    CH.kaplan.g.updateMatrixWorld(true); const hp = CH.kaplan.g.localToWorld(v3(0.75, 3.2, -0.05)); armTo('kaplan', 'R', hp, 1);
    const sp = t * 14; PR.key.visible = true; PR.key.position.copy(handPos('kaplan', 'R')).add(v3(0.12 * Math.cos(sp), 0.02, 0.12 * Math.sin(sp))); PR.key.rotation.set(0, -sp, 0);
    CH.kaplan.P.Torso.rotateX(0.08); CH.kaplan.P.Torso.rotateY(0.15 * Math.sin(t * 6)); // chest out, a swagger
  }
  shoot(t);
};
// ---- 9 I've never seen him drive it.
SUB[9] = [ // QA: the 'RESERVED SPORTS CAR' sign big in the left foreground, the flat tarp centre, the boys at the right
  { tag: 'fence', P: [19.2, 2.4, 2.7], L: [15.7, 0.6, 10.4], push: 0.1, fov: 50 },
];
SHOTS[9] = (u, t) => {
  daySt(v3(16, 0, 10));
  const tN = wd('never', 0, 0.25), tD = wd('drive', 0, 0.6), tI = wd('it', 0, 0.85);
  tarpPose({ lift: between(tD - 0.5, tD), fly: between(tD, CUR.d + 0.4) });
  const duck = after(tI + 0.1, 6, 0.6);
  S('dan', v3(14.75, 0.16, 8.9), PI + 0.45, { t, face: t < tN ? 'f_c_neutral' : t < tD ? 'f_c_sus' : rx(t, tI, 'f_c_shock', 'f_c_worried'), lookAt: v3(15.6, 0.6, 11.5), act: duck > 0.05 ? [[tI + 0.1, 'crouch', { hold: 0.5 }]] : null });
  S('ben', v3(13.9, 0.16, 8.5), PI + 0.35, { t, face: rx(t, tD, 'f_c_neutral', 'f_c_shock'), lookAt: v3(15.6, 0.6, 11.5), act: duck > 0.05 ? [[tI + 0.15, 'crouch', { hold: 0.5 }]] : [[tN, 'confused', { upper: 'T', s: 0.7 }]] });
  if (t > tI - 0.15) { PR.kapHouseDoor && (PR.kapHouseDoor.rotation.y = -1.2 * after(tI - 0.15, 8, 0.5)); walk('kaplan', v3(22.4, 0.35, 9.6), v3(20.0, 0.16, 8.2), between(tI - 0.1, tI + 0.9), t, { speed: 11, face: 'f_c_angry' }); setAge('kaplan', ageOf('kaplan')); }
  shoot(t);
};
// ---- 10 Mrs. Ruiz sold years for a swimming pool.
SUB[10] = [
  { tag: 'lounge', L: [-8.3, 1.35, 19.6], a: 15, e: 6, r: 5.4, push: 0.1, fov: 46 },
  { at: 'swimming', tag: 'board', L: [-5.0, 1.7, 22.4], a: 35, e: 8, r: 3.4, push: 0.08, roll: [0, 2], fov: 68 },
];
SHOTS[10] = (u, t) => {
  daySt(v3(-6, 0, 21)); PR.suitP.rotation.x = 0.25 * Math.sin(t * 3.1);
  setWatch('ruiz', 3); setAge('ruiz', 0.6);
  if (tagIs('lounge')) {
    const tS = wd('sold', 0, 0.3);
    S('ruiz', v3(-8.6, sitY('ruiz') + 0.45, 19.6), PI + 0.5, { t, sit: true, face: 'f_c_happy', act: [[0, 'drink', { upper: true, loop: [0.2, 1.4] }], [tS, 'wave', { upper: 'T' }]], lookAt: tS < t ? 'cam' : null });
    hat('ruiz', 'sun');
  } else {
    const tP = wd('pool', 0, 0.8), dt = t - tP;
    const bounce = Math.max(0, Math.sin((t - CUR.lt + CUR.st) * 9)) * (dt < 0 ? 1 : 0);
    PR.board.rotation.z = -0.06 * bounce - (dt > 0 && dt < 0.4 ? 0.12 * Math.sin(dt / 0.4 * PI) : 0);
    const tip = v3(-5.9, 0.62, 22.4), up = dt > 0 ? 1.6 * dt - 4.9 * dt * dt + 0.15 * dt * 0 : 0.12 * bounce;
    S('ruiz', tip.clone().add(v3(1.2 * Math.max(0, dt), up, 0)), RY_E, { t, face: 'f_c_happy', act: dt > 0 ? [[tP, 'jump', {}]] : null, armsUp: dt > 0 ? 0.9 : 0 });
    hat('ruiz', 'cap_swim'); hat('ruiz', 'sun', false);
    if (dt < 0) armTo('ruiz', 'R', CH.ruiz.P.Head.getWorldPosition(v3(0, 0, 0)).add(v3(0.25, 0.05, 0)), 1);
  }
  shoot(t);
};
// ---- 11 Her backyard is still dirt.
SUB[11] = [
  { tag: 'yard', L: [-4.7, -0.9, 22.2], a: 10, e: 58, r: 8.0, push: 0.03, fov: 46 },
];
SHOTS[11] = (u, t) => {
  daySt(v3(-5, 0, 22)); setWatch('ruiz', 2); setAge('ruiz', 0.62); PR.suitP.rotation.x = 0.25 * Math.sin(t * 3.1);
  const tB = wd('backyard', 0, 0.25), tS = wd('still', 0, 0.55), tD = wd('dirt', 0, 0.85), floor = -1.3;
  const fall = t < tB ? 1 - t / tB : 0, pos = v3(-4.6, floor + 3.2 * fall * fall, 22.2);
  S('ruiz', pos.clone().add(v3(0, t >= tB ? sitY('ruiz') * 0.55 : 0, 0)), PI + 0.3, { t, face: rx(t, tS, 'f_c_shock', 'f_c_happy'), sit: t >= tB, fall: t < tB ? 1 : 0, lookAt: t > tS ? 'cam' : null });
  hat('ruiz', 'cap_swim'); hat('ruiz', 'sun', false);
  if (t > tS) { const sw = Math.sin((t - tS) * 7); armTo('ruiz', 'L', pos.clone().add(v3(-0.6 + 0.2 * sw, 0.05, -0.4)), 1); armTo('ruiz', 'R', pos.clone().add(v3(0.6 - 0.2 * sw, 0.05, -0.4)), 1); }
  if (t > tD) wristUp('ruiz', after(tD, 6, 0.5));
  dust(pos.clone().add(v3(0, 0.1, 0)), tB, t, 1.4);
  if (PR.flam) PR.flam.position.y = -0.95 + (t > tB ? 0.35 * Math.abs(Math.sin((t - tB) * 7)) * Math.exp(-(t - tB) * 3) : 0);
  shoot(t);
};


// ---- 12 I'm Daniel, and my watch has always said one.
SUB[12] = [
  { tag: 'dan', L: [0, 0, 0], trk: ['dan', [0.45, 1.3, 0], 1], a: 170, e: 2, r: 6.2, push: 0.1, pan: -6, roll: [0, -2], fov: 44 },
  { at: 'watch', tag: 'wrist', ...HM.H3o, trkW: 'dan' },
];
SHOTS[12] = (u, t) => {
  daySt(v3(8, 0, 8));
  const tD = wd('daniel', 0, 0.2), tA = wd('always', 0, 0.7), tO = wd('one', 0, 0.9);
  if (tagIs('dan')) {
    // Daniel walks at the camera down the garden path and waves
    walk('dan', v3(8.6, 0.16, 9.6), v3(8.1, 0.16, 7.0), between(0, 1.6), t, { speed: 5.5, face: rx(t, tD, 'f_c_happy', 'f_c_grin'), lookAt: 'cam', lookW: 0.8, waveR: after(tD - 0.25, 5, 0.6) });
  } else {
    S('dan', v3(8.1, 0.16, 7.0), 0.2, { t, face: 'f_c_happy', lookAt: watchPos('dan'), lookW: 0.5 }); wristUp('dan', 1);
    armTo('dan', 'R', watchPos('dan').add(v3(0.03, 0.06, 0.08)), after(tA - 0.2, 7, 0.5) * (1 - between(tA + 0.2, tA + 0.45)) + after(tO - 0.15, 8, 0.5) * (1 - between(tO + 0.2, tO + 0.4)));
    setWatch('dan', 1, { tf: tO });
  }
  shoot(t);
};
// ---- 13 Mom says it means I'm her number one.
SUB[13] = [
  { tag: 'mom', L: [7.95, 1.75, 8.8], a: 200, e: 3, r: 4.4, push: 0.05, fov: 44 },
];
SHOTS[13] = (u, t) => {
  daySt(v3(8, 0, 9));
  const pD = v3(8.45, 0.0, 8.7), pM = v3(7.55, 0.0, 8.9), tN = wd('number', 0, 0.7), tO = wd('one', 0, 0.9), tS = wd('says', 0, 0.2);
  // Mom, waist-up to the lens, talks; she points at Daniel on "number", then ruffles his hair on "one"
  S('mom', pM, faceTo(pM, camera.position.clone().lerp(pD, 0.35)), { t, face: 'f_c_happy', talk: 0.8, lookAt: t < tN ? 'cam' : pD.clone().setY(1.9), lookW: 0.8, point: after(tN - 0.15, 6, 0.5) * (1 - between(tO - 0.1, tO + 0.1)) });
  if (t > tN - 0.15) armTo('mom', 'R', t < tO - 0.05 ? pD.clone().setY(1.7) : CH.dan.P.Head.getWorldPosition(v3(0, 0, 0)).add(v3(0, 0.45 + 0.04 * Math.sin(t * 22), 0)), after(tN - 0.15, 6, 0.5));
  S('dan', pD, faceTo(pD, camera.position.clone().lerp(pM, 0.4)), { t, face: rx(t, tN, 'f_c_happy', 'f_c_grin'), lookAt: t < tN ? 'cam' : pM.clone().setY(2.3), lookW: 0.7, act: [[tO, 'laugh', { upper: 'T', s: 0.5 }]] });
  wristUp('dan', 0.6 * (1 - between(tN, tN + 0.4)), { y: 1.0 }); setWatch('dan', 1);
  setAge('mom', ageOf('mom') - 0.1);
  shoot(t);
};
// ---- 14 My best friend Benji says he'll never sell a year, not for anything.
SUB[14] = [
  { tag: 'walk', L: [0, 0, 0], trk: ['dan', [0.5, 1.3, 0.35], 1], a: 245, e: 2, r: 6.0, push: 0.08, pan: -8, roll: [0, -2], fov: 44 },
  { at: 'never', tag: 'ben', L: [6.3, 1.95, 6.4], a: 195, e: 2, r: 4.6, push: 0.05, fov: 44 },
];
SHOTS[14] = (u, t) => {
  daySt(v3(6, 0, 6));
  const tB = wd('benji', 0, 0.2), tN = wd('never', 0, 0.45), tY = wd('year', 0, 0.62), tNo = wd('not', 0, 0.8), tAn = wd('anything', 0, 0.92);
  if (tagIs('walk')) {
    // the two boys walk at the camera along the sidewalk, Benji talking with his hands
    const k = between(0, 2.2);
    walk('dan', v3(8.6, 0.16, 6.2), v3(5.4, 0.16, 6.2), k, t, { speed: 6, face: 'f_c_happy', lookAt: CH.ben ? v3(5.4, 1.5, 6.95) : null, lookW: 0.5 });
    walk('ben', v3(8.7, 0.16, 6.95), v3(5.5, 0.16, 6.95), k, t, { speed: 6, face: 'f_c_grin', talk: 0.8, lookAt: CH.dan.g.position.clone().setY(1.5), lookW: 0.5 });
  } else {
    // Benji, arms crossed, shakes his head on "never" and again on "not for anything"
    const pB = v3(6.3, 0.16, 6.4); S('ben', pB, faceTo(pB, camera.position.clone().setY(0)) + 0.25, { t, face: rx(t, tN + 0.1, 'f_c_neutral', 'f_c_angry'), lookAt: 'cam', lookW: 0.6 });
    CH.ben.g.updateMatrixWorld(true); armTo('ben', 'L', CH.ben.g.localToWorld(v3(0.35, 1.2, -0.4)), 1); armTo('ben', 'R', CH.ben.g.localToWorld(v3(-0.35, 1.25, -0.42)), 1);
    const sh = (tw, n = 2) => { const d = t - tw; return d > 0 && d < 0.5 ? Math.sin(d / 0.5 * n * PI) * 0.35 : 0; };
    CH.ben.P.Head.rotateY(sh(tN) + sh(tNo, 3)); CH.ben.P.Torso.rotateX(0.06); // chin up, leaning back
    S('dan', v3(5.0, 0.16, 6.9), faceTo(v3(5.0, 0, 6.9), pB), { t, face: 'f_c_happy', lookAt: pB.clone().setY(1.6) });
  }
  setWatch('ben', 61);
  shoot(t);
};
// ---- 15 His grandpa is on Mr. Hollow's wall.
SUB[15] = [
  { tag: 'window', L: [-30.0, 2.1, 8.9], a: 115, e: 10, r: 4.6, push: 0.08, fov: 42 },
  { at: 'wall', tag: 'hart', ...HM.H2, push: 0.12, roll: [-20, -23] },
];
SHOTS[15] = (u, t) => {
  if (tagIs('window')) {
    daySt(v3(-30, 0, 8.8));
    const tG = wd('grandpa', 0, 0.35);
    S('ben', v3(-30.2, 0.0, 8.85), PI, { t, face: rx(t, tG, 'f_c_neutral', 'f_c_sad'), lookAt: v3(-30.2, 1.5, 10.5), headX: 0.22 * after(tG, 2.5, 0.7) });
    armTo('ben', 'L', v3(-30.0, 1.62, 9.3)); armTo('ben', 'R', v3(-30.42, 1.62, 9.3));
    S('dan', v3(-29.35, 0.0, 8.55), PI + 0.5, { t, face: 'f_c_sad', lookAt: CH.ben.g.position.clone().setY(1.5) });
    if (t > tG) armTo('dan', 'R', v3(-29.95, 1.25, 8.75), after(tG, 5, 0.6));
  } else {
    inShop(11, 40, t); hollow({ face: 'f_c_neutral', lookAt: HARTC });
  }
  shoot(t);
};
// ---- 16 Every birthday, our whole street throws me a party.
SUB[16] = [
  { tag: 'party', L: [8.6, 1.0, 5.2], a: 165, e: 40, r: 11, push: 0.1, pan: 8, roll: [0, 3], fov: 50 },
  { at: 'throws', tag: 'faces', P: [8.0, 2.2, 1.0], L: [8.0, 2.1, 5.4], push: 0.1, roll: [0, -4], fov: 62 },
];
SHOTS[16] = (u, t) => {
  daySt(v3(8, 0, 6));
  const tB = wd('birthday', 0, 0.15), tT = wd('throws', 0, 0.6), tP = wd('party', 0, 0.85);
  partyOn(10);
  if (tagIs('party')) {
    CUR.noShadow = true; // LOOK: frame budget (1.32-1.42 s a frame at 1080x1920 with the sun's shadow pass, 0.78 s without; A/B stills alike)
    partyCrowd(t, 10);
    S('dan', v3(8.0, 0, 5.1), 0, { t, face: 'f_c_grin', act: [[0, 'cheer', { upper: 'T', w: 0.9 }]] }); party('dan');
    walk('baker', v3(11, 0, 5.4), v3(9.3, 0, 4.8), between(0, CUR.d), t, { speed: 4, hold: 1, face: 'f_c_happy' });
    for (const id of ['c31', 'c17', 'c24']) { const ch = CH[id]; if (ch && ch.g.visible) ch.g.position.y += Math.abs(Math.sin(t * 6 + idHash(id))) * 0.35; } // kids jumping
  } else {
    // the same neighbours as the queue's wall of faces (H5), cheering into the lens in daylight: a visual rhyme
    PR.lanterns.visible = false; CUR.noShadow = true; // LOOK: lanterns hid a face; frame budget (1.53 s at 1080x1920 with the sun's shadow pass; the faces fill the frame, no ground in view)
    const ids = ['mom', 'kaplan', 'baker', 'mail', 'odell', 'voss', 'marsh', 'lin', 'cole', 'bird', 'khan', 'ruiz'];
    wallFaces([8.0, 2.2, 1.0], [8.0, 2.15, 5.4], ids, { face: (id, k) => id === 'kaplan' ? 'f_c_angry' : ['f_c_happy', 'f_c_grin'][k % 2], act: (id, k) => id === 'kaplan' ? null : [[-k * 0.13, k % 2 ? 'cheer' : 'clap', { upper: 'T', s: 0.8 }]], lookW: 0.7,
      each: (id, k, ch) => { party(id); if (AGE[id] !== undefined) setAge(id, ageOf(id, -0.06)); } });
    CH.kaplan.cane.visible = true;
    confetti(v3(8, 2.85, 2.5), tT - 0.05, t); // bursts inside the frame, over the faces (its pop is heard only when seen)
    hornBlow(HORNER, tP + 0.02, t); // a toot on "party" (party_horn in buildEvents, the blower in frame)
  }
  shoot(t);
};
const HORNER = 'mail'; // who blows the party horn in 16b
// ---- 17 Even grumpy Mr. Kaplan comes, and he hates kids.
SUB[17] = [
  { tag: 'kap', L: [14.6, 1.6, 6.0], a: 225, e: -8, r: 5.4, push: 0.1, roll: [0, -2], fov: 46 },
  { at: 'hates', tag: 'kid', L: [15.0, 1.9, 5.7], a: 150, e: 2, r: 5.0, push: 0.05, fov: 44 },
];
SHOTS[17] = (u, t) => {
  daySt(v3(12, 0, 5)); partyOn(10);
  const tG = wd('grumpy', 0, 0.15), tC = wd('comes', 0, 0.45), tH = wd('hates', 0, 0.75), tK = wd('kids', 0, 0.92), pK = v3(14.6, 0, 6.0);
  partyCrowd(t, 10, { far: true });
  party('kaplan'); setAge('kaplan', ageOf('kaplan', -0.08));
  if (tagIs('kap')) {
    // he stomps in with his cane (slow, heavy), stops and crosses his arms on "comes"
    const k = between(0, tC);
    if (k < 1) { walk('kaplan', v3(17.8, 0.16, 7.2), pK, k, t, { speed: 3.5, amp: 0.6, face: 'f_c_angry' }); CH.kaplan.cane.visible = true; armTo('kaplan', 'R', CH.kaplan.g.localToWorld(v3(-0.6, 0.6, -0.5)), 1); CH.kaplan.P.Torso.rotateX(-0.18); }
    else { S('kaplan', pK, faceTo(pK, camera.position.clone().setY(0)) + 0.3, { t, face: 'f_c_angry', lookAt: 'cam', lookW: 0.6 }); CH.kaplan.g.updateMatrixWorld(true);
      const x = after(tC, 6, 0.6); armTo('kaplan', 'L', CH.kaplan.g.localToWorld(v3(0.35, 1.25, -0.42)), x); armTo('kaplan', 'R', CH.kaplan.g.localToWorld(v3(-0.35, 1.3, -0.45)), x); CH.kaplan.P.Torso.rotateX(0.05 * x); }
    const bk = after(tC + 0.15, 5, 0.3); PR.balloonK.visible = true; PR.balloonK.position.copy(pK).add(v3(0.55 - 0.4 * Math.min(1, bk), 3.2 - 0.25 * Math.min(1, bk), -0.2)); PR.balloonK.rotation.z = 0.3 * Math.sin(t * 2);
    if (bk > 0.8 && t - tC < 0.8) CH.kaplan.P.Head.rotateZ(0.15 * Math.sin((t - tC) * 12) * Math.exp(-(t - tC) * 4)); // the balloon bonks his head
  } else {
    // a kid runs up; Kaplan scowls down at him ... and holds out a present on "kids"
    const dt = t - (CUR.lt - CUR.st), kidP = v3(17.5 - 2.3 * ease(clamp(dt / 0.5)), 0, 5.4);
    S('c9', kidP, RY_W, { t, run: dt < 0.5, walk: dt < 0.5 ? t * 12 : undefined, face: dt < 0.5 ? 'f_c_grin' : 'f_c_shock', lookAt: CH.kaplan.g ? pK.clone().setY(2.7) : null }); party('c9');
    S('kaplan', pK, faceTo(pK, kidP) - 0.4, { t, face: rx(t, tK, 'f_c_angry', 'f_c_sus'), lookAt: kidP.clone().setY(1.2), lookW: 0.8 });
    CH.kaplan.g.updateMatrixWorld(true); const x = 1 - after(tK - 0.2, 6, 0.6);
    armTo('kaplan', 'L', CH.kaplan.g.localToWorld(v3(0.35, 1.25, -0.42)), x); armTo('kaplan', 'R', CH.kaplan.g.localToWorld(v3(-0.35, 1.3, -0.45)), x);
    armTo('kaplan', 'R', kidP.clone().add(v3(0.5, 1.25, 0.15)), after(tK - 0.2, 6, 0.6));
    PR.present.visible = t > tK - 0.25; PR.present.position.copy(handPos('kaplan', 'R')).add(v3(0, -0.12, 0));
  }
  shoot(t);
};
// ---- 18 And every birthday, they all look a little older. (three birthdays, one frame)
SUB[18] = [
  { tag: 'b9', L: [8.0, 1.9, 5.6], a: 180, e: 12, r: 9.5, fov: 42 },   // QA: one locked photo frame, wide enough for the whole group
  { at: 'they', tag: 'b10', L: [8.0, 1.9, 5.6], a: 180, e: 12, r: 9.5, fov: 42 },
  { at: 'older', tag: 'b11', L: [8.0, 2.1, 5.6], a: 180, e: 12, r: 9.5, push: 0.18, fov: 42 },
];
SHOTS[18] = (u, t) => {
  daySt(v3(8, 0, 6));
  const b = tagIs('b9') ? 9 : tagIs('b10') ? 10 : 11, yrs = b - 9, tO = wd('older', 0, 0.85);
  partyOn(b, { photo: true }); PR.lanterns.visible = false; CUR.noShadow = true; /* LOOK: 1.37-1.43 s a frame with the shadow pass, 0.85 s without; the faces under the banner also read brighter */ // QA: the lantern string and the banner hid every grown-up head
  if (PR.banner) PR.banner.position.y = PR.banner0 + 1.5 / (PR.banner.parent.matrixWorld.getMaxScaleOnAxis() || 1);
  groupPhoto(t, b);
  if (b === 11) { const k = after(tO, 7, 0.5); armTo('mom', 'R', CH.mom.P.Head.getWorldPosition(v3(0, 0, 0)).add(v3(0.25, 0.2, -0.1)), k * (1 - between(tO + 0.5, tO + 0.7))); CH.mom.setFace(t > tO && t < tO + 0.45 ? 'f_c_sad' : 'f_c_happy'); }
  const fl = t - (b === 11 ? tO : CUR.lt - CUR.st + 0.25); PR.flash.material.color.setScalar(fl > 0 && fl < 0.12 ? 8 : 1);
  if (fl > 0 && fl < 0.18) { red.color.set(0xffffff); red.position.set(11, 1.6, 1.2); red.intensity = 60 * (1 - fl / 0.18); red.distance = 16; }
  shoot(t);
};
// ---- 19 Last year, Mrs. Ruiz hugged me for way too long.
SUB[19] = [
  { tag: 'walk', L: [8.6, 1.6, 3.0], a: 140, e: 6, r: 6, push: 0.08, fov: 46 },
  { at: 'hugged', tag: 'hug', L: [9.1, 2.1, 2.8], a: 60, e: 12, r: 4.8, push: 0.06, fov: 42 },
];
SHOTS[19] = (u, t) => {
  daySt(v3(9, 0, 5)); partyOn(11, { late: true }); // the party stays in golden day light (REFERENCE_STYLE 7.1)
  PR.lanterns.visible = false; if (tagIs('walk')) CUR.noShadow = true; // LOOK: the lantern string hid Ruiz's head; the walk cost 1.33-1.44 s a frame at 1080x1920 with the sun's shadow pass (0.8 s without)
  const tR = wd('ruiz', 0, 0.3), tW = wd('way', 0, 0.55), tT = wd('too', 0, 0.75), tL = wd('long', 0, 0.9);
  const pD = v3(9.6, 0, 2.8), pR = v3(8.95, 0, 2.8);
  setAge('ruiz', 0.95); setWatch('ruiz', 1); party('dan');
  if (tagIs('walk')) {
    walk('ruiz', v3(6.4, 0, 3.6), pR.clone().add(v3(-0.25, 0, 0.1)), between(0, CUR.d + 0.3), t, { speed: 4, face: rx(t, tR, 'f_c_happy', 'f_c_sad') });
    armTo('ruiz', 'L', CH.ruiz.g.localToWorld(v3(-0.6, 1.5, -0.5)), 1); armTo('ruiz', 'R', CH.ruiz.g.localToWorld(v3(0.6, 1.5, -0.5)), 1);
    S('dan', pD, RY_W + 0.4 * between(0, 0.6), { t, face: 'f_c_happy', lookAt: CH.ruiz.g.position.clone().setY(1.5) });
  } else {
    const rock = 0.05 * Math.sin(t * 3.2);
    S('ruiz', pR, RY_E + rock, { t, face: rx(t, tT, 'f_c_sad', 'f_c_cry'), lookAt: pD.clone().setY(1.3), lookW: 0.3 }); hug('ruiz', 'dan', 1 + 0.12 * after(tL, 8, 0.4));
    S('dan', pD, RY_W, { t, face: rx(t, tW, 'f_c_neutral', 'f_c_worried'), lookAt: 'cam', lookW: 0.3 });
    armTo('dan', 'L', pR.clone().add(v3(0.1, 1.15, 0.35)), 0.6); armTo('dan', 'R', pR.clone().add(v3(0.1, 1.15, -0.35)), 0.6);
    S('mom', v3(7.6, 0, 4.0), faceTo(v3(7.6, 0, 4.0), pR), { t, face: 'f_c_sad', lookAt: pR.clone().setY(1.5) }); setAge('mom', ageOf('mom', 0.05));
    if (t > tT) tear(CH.ruiz, t - tT);
  }
  hat('ruiz', 'sun');
  shoot(t);
};
// ---- 20 The next morning, her house was empty.
SUB[20] = [
  { tag: 'house', L: [-5, 2.6, 10.5], a: 190, e: 10, r: 8, fov: 44 },
  { at: 'house', tag: 'room', fr: 'R', L: [0.0, 1.55, -1.1], a: 22, e: 6, r: 6.6, push: 0.12, fov: 50 }, // QA: was a:180 (the lens sat on the back wall, looking out of the open set)
];
SHOTS[20] = (u, t) => {
  const tM = wd('morning', 0, 0.3), tE = wd('empty', 0, 0.85);
  if (tagIs('house')) {
    daySt(v3(-5, 0, 10), { look: 'fog' });
    houseDoor(PR.ruizDoor, 0.4 + 0.12 * Math.sin(t * 1.6));
    PR.sunhat.visible = true; PR.sunhat.position.set(-4.4, 0.47, 9.35); PR.sunhat.rotation.set(0.0, 0, -PI / 2 * 0 + 0.4 * between(tM, tM + 0.6)); PR.sunhat.position.x += 0.15 * between(tM, tM + 0.6);
  } else {
    look('office', RZ.clone()); PR.rzLight.intensity = 9; warm.position.copy(RZ).add(v3(3.4, 3, -3)); warm.intensity = 4; warm.distance = 10;
    const p0 = RZ.clone().add(v3(0.4, 0, 1.6)), p1 = RZ.clone().add(v3(0.4, 0, 0.6));
    const w = between(0, 0.8);
    if (w < 1) walk('dan', p0, p1, w, t, { speed: 4 }); else S('dan', p1, PI * 0, { t, face: rx(t, tE, 'f_c_neutral', 'f_c_worried'), look: 0.7, act: [[0, 'confused', { upper: 'T', s: 0.7 }]] });
    if (t >= tE) CH.dan.setFace('f_c_worried');
    if (w >= 1) { CH.dan.g.updateMatrixWorld(true); reachTo('dan', 'R', CH.dan.g.localToWorld(v3(0.3, 1.75, -0.85)), after(tE - 0.45, 4, 0.6) * 0.9); } // LOOK: reaches for the pale square where a picture hung
    PR.motes.rotation.y = t * 0.02;
  }
  shoot(t);
};
// ---- 21 Tonight is the night before my twelfth birthday.
SUB[21] = [
  { tag: 'bed', fr: 'B', P: [0.6, 3.0, 0.4], L: [-2.7, 1.1, -2.4], push: 0.08, roll: [0, -2], fov: 46 },
  { at: 'twelfth', tag: 'cal', fr: 'B', L: [-1.7, 2.45, -4.43], a: 8, e: -4, r: 1.7, push: 0.12, fov: 40 },
];
SHOTS[21] = (u, t) => {
  bedNight(t);
  const tN = wd('night', 1, 0.45), tB = wd('before', 0, 0.6);
  // Daniel sits on the edge of the bed in the dark and turns his wrist to read the watch
  const p = BL(-2.75, 0.32, -2.25); S('dan', p, RY_E, { t, sit: true, face: rx(t, tB, 'f_c_neutral', 'f_c_worried'), headX: 0.3 * after(0.2, 4, 0.7) });
  CH.dan.g.updateMatrixWorld(true); armTo('dan', 'L', CH.dan.g.localToWorld(v3(-0.05, 1.45, -0.7)), after(0.1, 4, 0.7)); CH.dan.P.ArmL.rotateY(0.4 * between(tN, tN + 0.6)); setWatch('dan', 1, { lit: 1.3 });
  PR.blanket.visible = true;
  PR.balloon12.rotation.y = 0.3 * Math.sin(t * 0.9); PR.balloon12.rotation.z = 0.05 * Math.sin(t * 1.3);
  shoot(t);
};
// ---- 22 At 11:30, I heard our front door close.
SUB[22] = [
  { tag: 'clock', fr: 'B', L: [-1.2, 1.12, -3.9], a: 25, e: 8, r: 1.5, push: 0.1, fov: 40 },
  { at: 'front', tag: 'porch', L: [8, 2.3, 10.2], a: 192, e: -8, r: 6.4, push: 0.1, roll: [0, 2], fov: 46 },
];
SHOTS[22] = (u, t) => {
  const tC = wd('1130', 0, 0.2), tH = wd('heard', 0, 0.45), tO = wd('our', 0, 0.55), tCl = wd('close', 0, 0.9);
  if (tagIs('clock')) {
    bedNight(t); PR.alarm.material = alarmMats[t < tC ? '11:29' : '11:30'];
    danInBed(t, { side: 1, face: rx(t, tH, 'f_c_neutral', 'f_c_shock'), sitUp: between(tH, tH + 0.3) });
    if (t < tH) armTo('dan', 'L', BL(-1.75, 0.75, -3.35), 1);
    PR.glasses.visible = t < tO + 0.1; PR.glasses.position.copy(BL(-1.55, 1.11, -3.85));
  } else {
    nightSt(v3(8, 0, 9), { m: 30 }); porchLight.intensity = 0;
    houseDoor(PR.danDoor, 1.1 * (1 - between(CUR.lt - CUR.st, tCl)));
    PR.slipHeel.visible = t < tCl - 0.25; PR.slipHeel.position.set(8.15 - 0.6 * between(CUR.lt - CUR.st, tCl - 0.25), 0.4, 9.65);
  }
  shoot(t);
};
// ---- 23 Mom was walking down the street in her slippers.
SUB[23] = [
  { tag: 'pov', P: [-1.5, 3.2, 0.2], P1: [-1.8, 2.9, 1.2], L: [0, 0, 0], trk: ['mom', [0, 1.3, 0], 1], roll: [0, -3], fov: 40 },
  { at: 'in', tag: 'feet', L: [-1.0, 0.3, 6.75], a: 200, e: 6, r: 4.2, push: 0.05, pan: -10, trk: ['mom', [0, 0.3, 0], 1], fov: 40 },
];
SHOTS[23] = (u, t) => {
  nightSt(v3(2, 0, 7), { m: 31 });
  const p = between(-2.2, CUR.d + 1.2), from = v3(5.5, 0.16, 6.8), to = v3(-3.5, 0.16, 6.75);
  walk('mom', from, to, p, t, { speed: 4.5, sad: true, face: 'f_c_worried' }); setAge('mom', ageOf('mom', 0.1)); slippers('mom');
  CH.mom.hats.party && (CH.mom.hats.party.visible = false);
  armTo('mom', 'L', CH.mom.g.localToWorld(v3(0.3, 1.3, -0.25)), 0.8); armTo('mom', 'R', CH.mom.g.localToWorld(v3(-0.3, 1.3, -0.25)), 0.8);
  tint('mom', 0xffb6cc);
  if (tagIs('pov')) { PR.curtainFG.visible = false; const ck = between(0, wd('walking', 0, 0.3)); const cp = v3(10.8, 3.4, 8.9); PR.curtainFG.position.copy(cp).add(v3(-0.7 - 0.5 * ck, -0.4, -0.55)); PR.curtainFG.lookAt(cp.clone().add(v3(0, -0.4, 0))); }
  shoot(t);
};
// ---- 24 Mr. Kaplan was behind her. Then the baker. Then the mailman.
SUB[24] = [
  { tag: 'kap', L: [26.4, 1.85, 6.85], a: 184, e: -7, r: 7.8, push: 0.06, roll: [0, 2], fov: 48 },
  { at: 'then', tag: 'baker', L: [26.4, 1.85, 6.85], a: 184, e: -7, r: 7.8, fov: 48 },
  { at: 'then#1', tag: 'mail', L: [26.4, 1.85, 6.85], a: 184, e: -7, r: 7.8, push: 0.1, roll: [0, -2], fov: 48 },
];
SHOTS[24] = (u, t) => {
  nightSt(v3(26, 0, 7), { m: 32 });
  // a locked low framing on one stretch of sidewalk: each walks west through it on their own words (Mom ahead of Kaplan)
  const go = (id, tIn, sp = 1.5, o = {}) => { const dt = t - tIn, x = 28.6 - sp * dt; walk(id, v3(x + 0.01, 0.16, 6.85 + (o.dz || 0)), v3(x - 1, 0.16, 6.85 + (o.dz || 0)), 0.001, t, { speed: 4, face: o.face || 'f_c_neutral', dist: sp * Math.max(0, dt), ...o }); setAge(id, ageOf(id, 0.1)); };
  const tK = wd('kaplan', 0, 0.1), tB = wd('baker', 0, 0.6), tM = wd('mailman', 0, 0.9);
  if (tagIs('kap')) {
    go('mom', tK - 2.6, 1.5, { face: 'f_c_worried', sad: true }); slippers('mom'); tint('mom', 0xffb6cc);
    go('kaplan', tK - 0.9, 1.2, { face: 'f_c_neutral' }); CH.kaplan.cane.visible = true; tint('kaplan', 0x6a7a9a);
    armTo('kaplan', 'L', CH.kaplan.g.localToWorld(v3(0.2, 1.4, -0.3)), after(wd('behind', 0, 0.3), 6, 0.5)); // checks his wrist
  } else if (tagIs('baker')) {
    go('kaplan', tK - 0.9, 1.2); CH.kaplan.cane.visible = true; tint('kaplan', 0x6a7a9a);
    go('baker', tB - 1.0, 1.5, { face: 'f_c_sad', act: [[tB - 0.4, 'whoa', { upper: 'T', s: 0.6 }]] }); tint('baker', 0x8a6a5a);
  } else {
    go('baker', tB - 1.0, 1.5, { face: 'f_c_sad' }); tint('baker', 0x8a6a5a);
    go('mail', tM - 0.9, 2.2, { face: 'f_c_worried', speed: 7 }); // the mailman hurries to catch up
  }
  shoot(t);
};
// ---- 25 They were all lining up outside Mr. Hollow's shop.
SUB[25] = [
  { tag: 'line', ...HM.H6, push: 0.1, pan: 8, roll: [0, 4] },
  { at: 'outside', tag: 'door', ...HM.H1, push: 0.1, roll: [0, 2] },
];
const QUEUE = ['mom', 'kaplan', 'baker', 'mail', 'odell', 'voss', 'marsh', 'lin', 'cole', 'bird', 'khan'];
function queueOut(t, o = {}) { // the eleven in the line outside the shop door (k 0 at the door), small business
  QUEUE.forEach((id, k) => {
    if (o.skip && o.skip.includes(id)) return;
    const p = QP(k), ry = k === 0 ? PI : RY_E + 0.08 * Math.sin(k * 7); // everyone faces the door (+x), the first one faces it head-on
    const sh = k > 0 && o.shuf !== undefined ? o.shuf : null; // a shuffle forward: one short step, stride locked to the ground covered
    if (sh !== null) walk(id, p.clone().add(v3(0.32 * (o.shufBase || 0), 0, 0)), p.clone().add(v3(0.32 * ((o.shufBase || 0) + 1), 0, 0)), sh, t + k * 0.13, { speed: 3, calm: true, face: o.face || 'f_c_worried', lookAt: o.look || QP(0).clone().setY(1.8), lookW: 0.5 });
    else { S(id, p, ry, { t, calm: true, face: o.face || 'f_c_worried', lookAt: o.look || (k === 0 ? null : QP(0).clone().setY(1.8)), lookW: 0.5, scared: id === 'marsh' ? 0.15 : 0 });
      if (o.busy !== false && k > 0) business(id, k, QP(k - 1).clone().setY(1.7), { noWrist: id === 'cole' }); }
    setAge(id, ageOf(id, 0.1)); setWatch(id, defWatch(id));
    if (id === 'cole') wristUp(id, 0.8); if (id === 'kaplan') CH.kaplan.cane.visible = true; if (id === 'mom') { slippers('mom'); tint('mom', 0xffb6cc); }
  });
}
SHOTS[25] = (u, t) => {
  const tL = wd('lining', 0, 0.35), tO = wd('outside', 0, 0.6);
  nightSt(v3(-36, 0, 8), { m: 35 }); signCard(0, 4);
  // the line shuffles one step toward the door on "lining" and again on "outside"
  const st = (tw) => between(tw - 0.1, tw + 0.55);
  queueOut(t, { shuf: tagIs('line') ? st(tL) : st(tO), shufBase: tagIs('line') ? 0 : 1, look: tagIs('door') && t > tO + 0.3 ? SW_(2, 2, 3.5) : null });
  shoot(t);
};
// ---- 26 I hid under the window and looked inside.
SUB[26] = [
  { tag: 'sneak', L: [-30.4, 1.0, 8.6], a: 200, e: 2, r: 4.6, pan: -10, push: 0.05, roll: [0, -3], fov: 46 },
  { at: 'looked', tag: 'peek', fr: 'S', P: [-1.3, 1.85, 0.9], L: [-1.25, 1.55, 4.4], fov: 52 },
];
SHOTS[26] = (u, t) => {
  const tW = wd('window', 0, 0.45), tL = wd('looked', 0, 0.7), tI = wd('inside', 0, 0.9);
  if (tagIs('sneak')) {
    nightSt(v3(-30, 0, 8.6), { m: 38 }); queueOut(t, { skip: ['mom'] });
    if (t < tW) walk('dan', v3(-27.0, 0.16, 7.6), DH, between(-0.1, tW), t, { speed: 5, sneak: true, face: 'f_c_worried' });
    else S('dan', DH, PI + 0.3, { t, face: 'f_c_worried', act: [[tW, 'crouch', { hold: 0.5 }]], lookAt: QP(2).clone().setY(1.2) });
    hood(true);
  } else {
    inShop(11, 39, 30 + t);
    peekIn(t, { rise: between(tL - 0.15, tL + 0.45), face: rx(t, tI, 'f_c_worried', 'f_c_shock') }); // the head rises over the sill
    S('mom', CS, 0, { t, calm: true, face: 'f_c_worried', lookAt: WR }); slippers('mom'); tint('mom', 0xffb6cc);
    hollow({ face: 'f_c_neutral', lookAt: PR.ledger.position });
  }
  shoot(t);
};
// ---- 27 On the counter was a black book with my name on the cover.
SUB[27] = [
  { tag: 'pov', ...HM.H4, push: 0.08 },
  { at: 'book', tag: 'cover', fr: 'S', P: [-0.285, 3.0, -0.5], L: [-0.285, 1.2, -0.95], push: 0.35, fov: 40 },
];
SHOTS[27] = (u, t) => {
  inShop(11, 40, 5 + t);
  showLedger('y11_0', 0); // closed: the gilt name shows
  const tB = wd('black', 0, 0.3), tC = wd('cover', 0, 0.92);
  S('mom', CS, 0, { t, calm: true, face: 'f_c_worried', lookAt: PR.ledger.position }); slippers('mom'); tint('mom', 0xffb6cc); setAge('mom', ageOf('mom', 0.1));
  armTo('mom', 'R', CS.clone().add(v3(-0.05, 1.15, -0.3)), 0.8); armTo('mom', 'L', CS.clone().add(v3(0.05, 1.12, -0.3)), 0.8);
  const drum = tagIs('pov') ? Math.max(0, Math.sin((t - tB) * 18)) * (t > tB ? 1 : 0) : 0;
  const trace = tagIs('cover') ? between(tC - 0.2, CUR.d) : 0;
  hollow({ hand: tagIs('cover') ? SL(-1.05 + 0.4 * trace, 1.32, -1.05) : SL(-0.75, 1.32 + 0.06 * drum, -1.2), lookAt: PR.ledger.position, pen: false, face: 'f_c_smug' });
  if (tagIs('pov')) { PR.mullion.visible = true; }
  shoot(t);
};


// ---- the count, shared: who has paid stands along the window wall, who has not waits in the line toward the door
const PAYW = Object.fromEntries(PAYERS); // id -> watch before paying tonight
function crowdIn(t, paid, o = {}) { // paid: how many of QUEUE have paid (they stand at GRP), the rest wait in LQ (from LQ[1])
  QUEUE.forEach((id, k) => {
    if (o.skip && o.skip.includes(id)) return;
    let p, ry;
    if (k < paid) { p = GRP[k]; ry = faceTo(p, SL(0.2, 0, -1.2)); }
    else { const j = k - paid + 1; if (j >= LQ.length) { p = LQ[LQ.length - 1].clone().add(v3(0.1 * (j - LQ.length + 1), 0, 0.75 * (j - LQ.length + 1))); } else p = LQ[j]; ry = faceTo(p, SL(0.2, 0, -1.0)) + 0.1 * Math.sin(k * 5); }
    const ch = S(id, p, ry, { t: t + k, calm: true, face: o.face || (k < paid ? 'f_c_sad' : 'f_c_worried'), lookAt: o.lookAt || SL(0.2, 1.4, -0.9), lookW: 0.5, scared: id === 'marsh' && k >= paid ? 0.12 : 0 });
    ch._listen = !o.lookAt;
    if (o.busy !== false) { const nb = CH[QUEUE[k - 1]] || CH[QUEUE[k + 1]]; business(id, k, nb && nb.g.userData.active ? nb.g.position.clone().setY(nb.g.position.y + 1.7) : null); }
    setAge(id, ageOf(id, 0.1 + (k < paid ? 0.06 : 0))); setWatch(id, k < paid ? PAYW[id] - 1 : PAYW[id]);
    if (id === 'kaplan') CH.kaplan.cane.visible = true; if (id === 'mom') { slippers('mom'); tint('mom', 0xffb6cc); }
  });
}
// one payment at the counter: id lays the wrist down, the pen comes down on tw
function payShot(id, tw, t, o = {}) {
  const k = QUEUE.indexOf(id), a = PAYW[id];
  payer(id, { w: o.w ?? 1, face: o.face || (rx(t, tw, 'f_c_worried', 'f_c_sad')), act: o.act });
  CH[id].setFace(o.face || (rx(t, tw, 'f_c_worried', 'f_c_sad')));
  pay(id, a, a - 1, tw, ageOf(id, 0.1));
  if (id === 'kaplan') CH.kaplan.cane.visible = true; if (id === 'mom') { slippers('mom'); tint('mom', 0xffb6cc); }
  hollow({ tgt: watchPos(id).add(v3(0, 0.09, 0)), taps: [tw], lookAt: watchPos(id) });
  return k;
}
// the master clock in the count (minutes after 11:00 on line i, local time t)
function countClock(i, t) {
  const J = (w, n = 0) => wd(w, n, 0.5);
  if (i === 36) return [jump(49, J('year'), t), 0];
  if (i === 37) return [jump(50, J('one'), t), 0];
  if (i === 38) return [51, 0];
  if (i === 39) return [jump(51, J('three'), t), 0];
  if (i === 40) { let m = 52; for (const w of ['five', 'seven', 'nine', 'eleven']) m = t >= J(w) ? m + 1 : m; const last = ['eleven', 'nine', 'seven', 'five'].find(w => t >= J(w)); return [last ? m - 1 + spr(t - J(last), 7, 0.35) : m, 0]; }
  if (i === 41) return [jump(56, J('nobody'), t), 0];
  if (i <= 43) return [57, 0];
  return [58, 0];
}
// ---- 28 "Year one, one year. Year two, two years."
SUB[28] = [
  { tag: 'y1', ...HM.H4, push: 0.05 },
  // QA: each page whole and upright (the old insert cropped the heading): YEAR 1 on "one year", YEAR 2 on "Year two"
  { at: 'one#1', tag: 'p1', ...HM.LPr, push: 0.06 }, // (only the right-hand page carries the spread's text: year 1 is shown there as 'y0_1')
  { at: 'year#2', tag: 'y2', ...HM.LPr, push: 0.1 },
];
SHOTS[28] = (u, t) => {
  inShop(11, 41, 3 + t); showLedger(tagIs('p1') ? 'y0_1' : 'y1_2', 1);
  if (tagIs('y1')) { // reads aloud to the lens, one long finger up on each "one"
    const up = tw => after(tw - 0.1, 7, 0.5) * (1 - between(tw + 0.35, tw + 0.55));
    hollow({ hand: HFINGER, handW: Math.max(up(wd('one', 0, 0.15)), up(wd('one', 1, 0.3))), lookAt: 'cam', lookW: 0.6, pen: false, talk: true, face: 'f_c_smug' });
  } else {
    hollow({ hand: HOFF, lookAt: PR.ledger.position, pen: false, talk: true }); // QA: the hand stays off the page
  }
  S('mom', CS, 0, { t, calm: true, face: 'f_c_worried', lookAt: PR.ledger.position }); slippers('mom'); tint('mom', 0xffb6cc);
  shoot(t);
};
// ---- 29 Every birthday, the price went up by one.
SUB[29] = [
  // QA: the same locked page insert as line 28, so the heading's number visibly climbs (4, 6, 8 ... 12) as the pages flip
  { tag: 'flip', ...HM.LPr, push: 0.06 },
  { at: 'up', tag: 'col', ...HM.LPr, push: 0.12 },
];
SHOTS[29] = (u, t) => {
  inShop(11, 42, 3 + t);
  // QA: the flips spread evenly up to "up" (2, 4, 6, 8, 10), then year 12 lands on "up"
  const tU = subT('col'), fp = tU / 5, n = tagIs('flip') ? Math.min(4, Math.floor(t / fp)) : 5; showLedger(['y1_2', 'y3_4', 'y5_6', 'y7_8', 'y9_10', 'y11_0'][n], 1);
  PR.flipPage.visible = tagIs('flip'); PR.flipPage.rotation.z = -PI * ((t / fp) % 1);
  hollow({ hand: HOFF, lookAt: PR.ledger.position, pen: false });
  shoot(t);
};
// ---- 30 Under every year was a list of who paid.
SUB[30] = [
  // QA: the list itself (was Hollow's face): low across the page from the customer's side, Hollow's finger running down the names
  { tag: 'page', fr: 'S', P: [-0.37, 1.66, -0.3], L: [-0.33, 1.12, -1.05], push: 0.12, fov: 42 },
  { at: 'who', tag: 'dan', fr: 'S', P: [-1.3, 1.85, 0.9], L: [-1.25, 1.55, 4.4], fov: 52 },
];
SHOTS[30] = (u, t) => {
  inShop(11, 43, 3 + t); showLedger('y7_8', 1);
  if (tagIs('page')) {
    hollow({ hand: SL(-0.08, 1.24, -1.2 + 0.45 * between(0, subT('dan'))), lookAt: PR.ledger.position, pen: false }); // one long finger down the names (the tick column)
    // (Mom is left out of this insert: at CS her sleeve filled half the lens)
  } else { peekIn(t, { face: t < wd('paid', 0, 0.85) ? 'f_c_worried' : 'f_c_shock' }); hollow({ face: 'f_c_neutral', lookAt: PR.ledger.position }); }
  shoot(t);
};
// Daniel's face over the sill, seen from INSIDE through the window (26b, 30b): o.rise 0 = hidden, 1 = eyes over the sill
function peekIn(t, o = {}) {
  const r = o.rise ?? 1;
  S('dan', PEEK.clone().add(v3(0, -0.85 + 0.84 * r, 0)), 0, { t, face: o.face || 'f_c_worried', lookAt: o.lookAt || SL(0, 1.6, -1), lookW: 0.6 });
  armTo('dan', 'L', PEEK.clone().add(v3(-0.3, 1.25, -0.42)), 0.9); armTo('dan', 'R', PEEK.clone().add(v3(0.3, 1.25, -0.42)), 0.9);
  PR.mullion.visible = true;
}
// Daniel at the window seen from OUTSIDE (his face lit by the window glow)
function peekOut(t, o = {}) {
  const p = v3(-31.25, 0.16, 8.95);
  S('dan', p.clone().add(v3(0, o.low ? -0.35 : -0.1, 0)), PI, { t, face: o.face || 'f_c_worried', act: [[0, 'crouch', { hold: 0.5, s: 0.5 }]], lookAt: v3(-31.25 + (o.scan ? 0.4 * Math.sin(t * 5) : 0), 1.3, 11), lookW: 0.8 });
  armTo('dan', 'L', v3(-31.0, 1.15, 9.3), o.hands ?? 0.9); armTo('dan', 'R', v3(-31.5, 1.15, 9.3), o.hands ?? 0.9);
  prac.position.set(-31.25, 1.6, 9.9); prac.intensity = 5; prac.distance = 4; prac.color.set(0xffc070);
}
// ---- 31 Mom. Mr. Kaplan. Mrs. Ruiz. Every name on our street.
SUB[31] = [
  { tag: 'qmom', ...HM.H4r, push: 0.08 },
  { at: 'mr', tag: 'qkap', fr: 'S', P: [-0.9, 2.5, -2.3], L: [0.85, 2.35, 1.45], push: 0.08, fov: 46, keepNear: true },
  { at: 'mrs', tag: 'ruiz', fr: 'S', L: [-0.37, 1.15, -0.8], a: 0, e: 80, r: 0.75, push: 0.15, fov: 32 }, // RUIZ (struck) on the year-12 page, Hollow's finger on it
  { at: 'every', tag: 'faces', fr: 'S', P: [-0.6, 2.3, -0.4], L: [1.8, 2.2, 3.4], pan: 10, push: 0.05, roll: [0, 4], fov: 54 },
];
SHOTS[31] = (u, t) => {
  inShop(11, 44, 3 + t); showLedger('y11_0', 1);
  const tK = wd('kaplan', 0, 0.3), tE = wd('every', 0, 0.6);
  if (tagIs('faces')) { // the line turns to the lens one by one
    hollow({ face: 'f_c_neutral', lookAt: PR.ledger.position });
    const ids = QUEUE.slice(1, 9), turn = (id, k) => between(tE + 0.12 * k, tE + 0.12 * k + 0.35);
    wallFaces(SL(-0.6, 2.3, -0.4).toArray(), SL(1.8, 2.2, 3.4).toArray(), ids, { lookWf: (id, k) => 0.2 + 0.75 * turn(id, k), face: (id, k) => turn(id, k) > 0.5 ? 'f_c_sad' : 'f_c_worried', y: 0 });
    for (const id of ids) { setWatch(id, defWatch(id)); setAge(id, ageOf(id, 0.1)); } CH.kaplan.cane.visible = true;
    S('mom', CS, 0, { t, calm: true, face: 'f_c_sad', lookAt: PR.ledger.position, headX: 0.25 }); slippers('mom'); tint('mom', 0xffb6cc);
  } else {
    crowdIn(t, 0, { skip: ['mom'], face: 'f_c_worried' });
    const row = t < tK ? 0 : 1;
    hollow({ hand: tagIs('ruiz') ? SL(-0.22, 1.21, -0.83) : SL(-0.05 + 0.15 * ((t - (row ? tK : 0)) % 0.6), 1.3, -1.25 + 0.045 * row), lookAt: PR.ledger.position, pen: false });
    S('mom', CS, 0, { t, calm: true, face: 'f_c_sad', lookAt: PR.ledger.position, headX: 0.3 }); slippers('mom'); tint('mom', 0xffb6cc); // eyes down
    if (tagIs('qkap')) CH.kaplan.setFace('f_c_angry');
  }
  shoot(t);
};
// ---- 32 There was no sports car. There was no pool.
SUB[32] = [
  { tag: 'drive', P: [19.2, 2.4, 2.7], L: [15.7, 0.6, 10.4], push: 0.14, fov: 50 }, // = SUB[9]'s locked setup: the RESERVED SPORTS CAR sign reads
  { at: 'there#1', tag: 'pool', L: [-4.7, -0.9, 22.2], a: 10, e: 58, r: 8.0, fov: 46 },
];
SHOTS[32] = (u, t) => {
  nightSt(v3(5, 0, 14), { m: 45, lantern: false });
  if (tagIs('drive')) { const tC = wd('car', 0, 0.45); tarpPose({ lift: between(tC - 0.5, tC - 0.15) * (1 - between(tC - 0.15, tC + 0.1)) }); }
  else { PR.board.rotation.z = -0.05 * Math.sin((t - wd('there', 1, 0.6)) * 9) * Math.exp(-Math.max(0, t - wd('there', 1, 0.6)) * 2); if (PR.flam) PR.flam.scale.y = 1 - 0.3 * between(wd('pool', 0, 0.85) - 0.1, wd('pool', 0, 0.85) + 0.4); PR.suitP.rotation.x = 0.3 * Math.sin(t * 2.7); }
  shoot(t);
};
// ---- 33 There was only me.
SUB[33] = [{ tag: 'dan', L: [-31.25, 1.75, 8.55], a: 180, e: 2, r: 5.6, push: 0.12, fov: 38 }]; // QA: pulled back (no face close-ups): one small boy at the bright window
SHOTS[33] = (u, t) => {
  if (tagIs('dan')) CUR.noShadow = true; // close on Daniel by the lit window: the moon's shadow pass is invisible here (frame budget)
  nightSt(v3(-31, 0, 9), { m: 46 }); queueOut(t, { skip: ['mom', 'kaplan'] });
  const tMe = wd('me', 0, 0.8);
  { const sink = 0.09 * ease(seg(t, tMe - 0.1, CUR.d + 0.4)), p = v3(-31.25, 0.16 - sink, 8.55); S('dan', p, faceTo(p, v3(-31.25, 0, 5)), { t, face: rx(t, tMe, 'f_c_shock', 'f_c_sad'), lookAt: 'cam', lookW: 0.6 });
    const ex = after(tMe - 0.05, 3, 0.6); CH.dan.P.Torso.rotateX(-0.07 * Math.min(1, ex)); CH.dan.P.Head.rotateX(-0.08 * Math.min(1, ex));
    // LOOK: not arms-at-sides: one hand comes up to his chest on "me", the other grips that elbow
    CH.dan.g.updateMatrixWorld(true); const hk = after(tMe - 0.35, 5, 0.55);
    armTo('dan', 'R', CH.dan.g.localToWorld(v3(0.12, 1.42, -0.32)), hk); armTo('dan', 'L', CH.dan.g.localToWorld(v3(-0.32, 1.12, -0.3)), 0.6 + 0.4 * hk); } // the breath goes out of him
  shoot(t);
};
// ---- 34 My watch didn't say one because I was her number one.
SUB[34] = [
  { tag: 'sit', L: [-31.25, 1.75, 8.55], a: 180, e: 2, r: 5.6 / 1.12, push: 0.06, fov: 38 }, // LOOK: carries 33's push on (was r 2.9: a face filling the frame)
  { at: 'because', tag: 'mem', ...HM.H4r, push: 0.08 },
];
SHOTS[34] = (u, t) => {
  if (tagIs('sit')) {
    CUR.noShadow = true; nightSt(v3(-31, 0, 9), { m: 47 }); queueOut(t, { skip: ['mom', 'kaplan'] });
    const d33 = shotStart(34) - shotStart(33), me33 = (lineWordTime(33, 'me', 0) ?? shotStart(33) + 0.8 * d33) - shotStart(33); // carry 33's sink on (one held push across the cut)
    const sink = 0.09 * ease(seg(d33 + t, me33 - 0.1, d33 + 0.4)), p = v3(-31.25, 0.16 - sink, 8.55), w = after(wd('watch', 0, 0.2) - 0.1, 5, 0.6);
    S('dan', p, faceTo(p, v3(-31.25, 0, 5)), { t, face: 'f_c_sad', lookAt: watchPos('dan'), lookW: 0.8 * w }); wristUp('dan', w, { y: 1.05, z: -0.6 });
    CH.dan.P.Torso.rotateX(-0.07); CH.dan.P.Head.rotateX(-0.08 * (1 - w));
    prac.position.set(-31.25, 1.8, 9.6); prac.intensity = 4; prac.distance = 4; prac.color.set(0xffc070);
  } else { // Mom at the counter looks at her own watch, tender
    inShop(11, 47, 8 + t); showLedger('y11_0', 1); hollow({ face: 'f_c_neutral', lookAt: PR.ledger.position });
    crowdIn(t, 0, { skip: ['mom'] });
    S('mom', CS, 0, { t, calm: true, face: t < wd('number', 0, 0.7) ? 'f_c_sad' : 'f_c_happy', lookAt: watchPos('mom'), lookW: 0.8 }); wristUp('mom', 1, { y: 1.45, z: -0.45 }); slippers('mom'); tint('mom', 0xffb6cc);
  }
  shoot(t);
};
// Daniel sitting on the cobbles under the window, back to the shop wall
function sitWall(t, o = {}) {
  const p = v3(-31.0, 0.0, 8.95);
  S('dan', p.clone().add(v3(0, sitY('dan') * (o.low ? 1.1 : 0.85), 0)), 0, { t, sit: true, face: o.face || 'f_c_sad', headX: o.headX ?? 0.35 });
  if (o.wrist) { armTo('dan', 'L', p.clone().add(v3(0.0, 0.85, -0.5)), o.wrist); }
  if (o.knees) { armTo('dan', 'L', p.clone().add(v3(0.12, 0.72, -0.45)), o.knees); armTo('dan', 'R', p.clone().add(v3(-0.12, 0.72, -0.45)), o.knees); }
  prac.position.set(-31.0, 1.9, 9.6); prac.intensity = 4; prac.distance = 4; prac.color.set(0xffc070);
}
// ---- 35 It said one because that's all I ever had.
SUB[35] = [
  { tag: 'wide', L: [-31.0, 1.15, 8.75], a: 182, e: -10, r: 4.6, push: 0.08, fov: 42 },
  { at: 'had', tag: 'watch', ...HM.H3o, trkW: 'dan' },
];
SHOTS[35] = (u, t) => {
  CUR.noShadow = true; nightSt(v3(-31, 0, 9), { m: 48 }); queueOut(t, { skip: ['mom', 'kaplan'] });
  const tH = wd('had', 0, 0.9);
  if (tagIs('watch')) sitWall(t, { face: 'f_c_sad', wrist: 1, headX: 0.15 });
  else sitWall(t, { face: t < wd('all', 0, 0.6) ? 'f_c_sad' : 'f_c_cry', knees: after(0.1, 4, 0.7) });
  shoot(t);
};
// ---- 36 "Year twelve," Mr. Hollow said. "Twelve years. Tonight, or never."
SUB[36] = [
  { tag: 'top', ...HM.H6i, push: 0.1 },
  { at: 'said', tag: 'ots', ...HM.H4, push: 0.04, crash: 0.35, crashAt: 'twelve#1' },
  { at: 'tonight', tag: 'cu', ...HM.H2, roll: [-20, -20] },
];
SHOTS[36] = (u, t) => {
  const [m] = countClock(36, t); inShop(11, m, 10 + t);
  showLedger('y11_0', 1);
  const tT = wd('twelve', 1, 0.5), tN = wd('never', 0, 0.9);
  crowdIn(t, 0, { face: t > wd('said', 0, 0.35) ? 'f_c_worried' : 'f_c_neutral', lookAt: SL(0.3, 2.1, -1.7) });
  if (tagIs('ots')) hollow({ hand: HFINGER, handW: after(tT - 0.15, 7, 0.5), pen: true, lookAt: 'cam', lookW: 0.8, talk: true, face: t < tT ? 'f_c_neutral' : 'smile' }); // pen up on "Twelve"
  else hollow({ lookAt: tagIs('top') ? SL(0.3, 1.5, 0.6) : MC_AT, talk: tagIs('top'), face: 'f_c_neutral' });
  shoot(t);
};
// ---- 37 Mom stepped up first. "One."
SUB[37] = [
  { tag: 'step', fr: 'S', L: [0.4, 1.55, 0.3], a: 300, e: -6, r: 4.6, push: 0.08, roll: [0, -2], fov: 48 },
  { at: 'one', tag: 'tap', ...HM.H3, trkW: 'mom', push: 0.15 },
];
SHOTS[37] = (u, t) => {
  const [m] = countClock(37, t); inShop(11, m, 15 + t); showLedger('y11_0', 1);
  const tS = wd('stepped', 0, 0.2), tU = wd('up', 0, 0.35), tO = wd('one', 0, 0.85);
  crowdIn(t, 0, { skip: ['mom'] });
  if (tagIs('step')) {
    walk('mom', LQ[1], CS, between(tS - 0.15, tS + 0.55), t, { speed: 4, face: rx(t, tU, 'f_c_worried', 'f_c_neutral') }); slippers('mom'); tint('mom', 0xffb6cc); setAge('mom', ageOf('mom', 0.1));
    moveLean('mom', tS - 0.15, tS + 0.55); wristUp('mom', after(tS + 0.6, 5, 0.6) * 0.8, { y: 1.3, z: -0.6 }); // a breath in, the step, then her wrist comes up ready
    hollow({ hand: HREST, lookAt: CH.mom.g.position.clone().setY(1.6) });
  } else payShot('mom', tO, t, { face: 'f_c_neutral' });
  shoot(t);
};
// ---- 38 Mr. Kaplan. "Two."
SUB[38] = [{ tag: 'side', ...HM.H4r, push: 0.1 }];
SHOTS[38] = (u, t) => {
  const [m] = countClock(38, t); inShop(11, m, 25 + t); showLedger('y11_1', 1);
  const tK = wd('kaplan', 0, 0.3), tT = wd('two', 0, 0.8);
  crowdIn(t, 1, { skip: ['kaplan'] });
  payShot('kaplan', tT, t, { w: after(tK - 0.1, 8, 0.4), face: 'f_c_angry' });
  shoot(t);
};
// ---- 39 The baker. The mailman. "Three. Four."
SUB[39] = [
  { tag: 'two', ...HM.H4r, push: 0.12 },
  { at: 'mailman', tag: 'taps', ...HM.H4r, push: 0.06, pan: -4, roll: [0, -2] },
];
SHOTS[39] = (u, t) => {
  const [m] = countClock(39, t); inShop(11, m, 35 + t); showLedger('y11_2', 1);
  const tB = wd('baker', 0, 0.15), tM = wd('mailman', 0, 0.4), t3 = wd('three', 0, 0.65), t4 = wd('four', 0, 0.85);
  crowdIn(t, 2, { skip: ['baker', 'mail'] });
  const pb = CS.clone().add(v3(-0.4, 0, 0)), pm = CS.clone().add(v3(0.42, 0, 0.05));
  payer('baker', { pos: pb, w: tagIs('two') ? after(tM, 5, 0.6) : 1, face: rx(t, t3, 'f_c_neutral', 'f_c_sad'), act: [[tB - 0.1, 'clap', { upper: 'T', s: 0.5 }], [tB + 0.6, null]] }); pay('baker', 12, 11, t3, ageOf('baker', 0.1));
  payer('mail', { pos: pm, w: tagIs('two') ? after(tM + 0.3, 5, 0.6) : 1, face: rx(t, t4, 'f_c_worried', 'f_c_sad') }); pay('mail', 20, 19, t4, ageOf('mail', 0.1)); CH.mail.bag.visible = t < tM;
  const id = t < t3 + 0.25 ? 'baker' : 'mail';
  hollow({ tgt: watchPos(id).add(v3(0, 0.09, 0)), taps: [t3, t4], lookAt: watchPos(id) });
  if (t > tB - 0.1 && t < tB + 0.9) { PR.flour.visible = true; PR.flour.position.copy(pb).add(v3(0, 1.0, -0.2)); PR.flour.material.opacity = 0.6 * (1 - between(tB, tB + 0.9)); PR.flour.scale.setScalar(0.4 + 0.8 * between(tB - 0.1, tB + 0.9)); }
  shoot(t);
};
// ---- 40 Five. Six. Seven. Eight. Nine. Ten. Eleven.
const N40 = ['five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
SUB[40] = [
  { tag: 'odell', ...HM.H3, trkW: 'odell', push: 0.2 },
  { at: 'six', tag: 'voss', ...HM.H4r, push: 0.25 },
  { at: 'seven', tag: 'marsh', ...HM.H6i, push: 0.15, roll: [0, -3] },
  { at: 'eight', tag: 'lin', ...HM.H3, trkW: 'lin', push: 0.3 },
  { at: 'nine', tag: 'cole', ...HM.H3, trkW: 'cole', push: 0.2 },
  { at: 'ten', tag: 'bird', ...HM.H4r, push: 0.3 },
  { at: 'eleven', tag: 'khan', ...HM.H4r, push: 0.4, roll: [0, -5] }, // the last tap stays in frame (its sound plays only when seen)
];
SHOTS[40] = (u, t) => {
  const [m] = countClock(40, t); inShop(11, m, 40 + t);
  const k = ['odell', 'voss', 'marsh', 'lin', 'cole', 'bird', 'khan'].indexOf(CUR.tag), id = QUEUE[4 + k], tw = wd(N40[k], 0, (k + 0.5) / 7);
  showLedger('y11_' + (4 + k + (t >= tw ? 1 : 0)), 1);
  crowdIn(t, 4 + k, { skip: [id] });
  if (id === 'khan' && t > tw + 0.35) { walk('khan', CS, GRP[10], between(tw + 0.35, tw + 1.5), t, { speed: 3.5, sad: true, face: 'f_c_sad' }); setWatch('khan', 17); setAge('khan', ageOf('khan', 0.16)); hollow({ hand: HREST }); }
  else payShot(id, tw, t, { w: id === 'marsh' ? 0.85 + 0.15 * between(tw - 0.3, tw - 0.08) : 1 });
  if (id === 'marsh') CH.marsh.P.ArmL.rotateZ(0.03 * Math.sin(t * 33) * (t < tw ? 1 : 0.3));
  shoot(t);
};
// ---- 41 Then nobody.
SUB[41] = [{ tag: 'empty', ...HM.H6i }];
SHOTS[41] = (u, t) => {
  const [m] = countClock(41, t); inShop(11, m, 50 + t); showLedger('y11_11', 1);
  crowdIn(t, 11, { face: 'f_c_worried' });
  QUEUE.forEach((id, k) => { CH[id].P.Head.rotateY(0.6 * Math.sin(t * 2.2 + k * 1.7) * between(0.2, 0.6)); });
  const tap = Math.max(0, Math.sin((t - 0.3) * 10)) * (t > 0.3 && t < 0.95 ? 1 : 0);
  hollow({ hand: SL(-0.25, 1.32 + 0.06 * tap, -1.1), lookAt: SL(0.3, 1.5, 0.6) });
  shoot(t);
};
// ---- 42 Mrs. Ruiz used to be twelve.
SUB[42] = [
  { tag: 'page', ...HM.H6i },
  // QA: on "Ruiz" the year-12 page, close on its last line: "12. RUIZ", struck through in red (she used to be twelve)
  { at: 'ruiz', tag: 'row', ...HM.LPr, P: [-0.31, 2.05, -0.8], L: [-0.31, 1.15, -0.8], push: 0.1 },
  { at: 'twelve', tag: 'mom', ...HM.H4r, push: 0.1 },
];
SHOTS[42] = (u, t) => {
  inShop(11, 57, t); showLedger('y11_11', 1);
  crowdIn(t, 11, { face: 'f_c_sad', lookAt: tagIs('mom') ? RUIZC : null }); // nobody steps up: the customer spot stays empty
  hollow({ face: 'f_c_neutral', lookAt: tagIs('mom') ? 'cam' : SL(0.3, 1.5, 0.6), lookW: 0.5, ...(tagIs('row') ? { hand: HOFF } : {}) });
  shoot(t);
};
// ---- 43 Behind the counter, a clock with her name on it was ticking.
SUB[43] = [
  { tag: 'past', ...HM.H4, push: 0.06 },
  { at: 'clock', tag: 'plate', fr: 'S', L: [0.0, 2.55, -3.25], L1: [0.0, 2.4, -3.2], a: -10, e: 0, r: 1.2, push: 0.08, crash: 0.55, crashAt: 'name', fov: 40 },
];
SHOTS[43] = (u, t) => {
  inShop(11, 57, 55 + t); showLedger('y11_11', 1);
  hollow({ hand: HREST, lookAt: t > wd('counter', 0, 0.3) ? RUIZC : 'cam', lookW: 1 });
  shoot(t);
};


// ---- 44 At 11:59, my watch started blinking.
SUB[44] = [
  { tag: 'mc', ...HM.H2, push: 0.12, roll: [-22, -25] },
  { at: 'watch', tag: 'dan', ...HM.H3o, trkW: 'dan' },
];
SHOTS[44] = (u, t) => {
  const t59 = wd('1159', 0, 0.15), tS = wd('started', 0, 0.6), tB = wd('blinking', 0, 0.85);
  if (tagIs('mc')) { inShop(11, jump(58, t59, t), 50 + t); pendulums(curT, t > t59 ? 0.6 * Math.exp(-(t - t59) * 2) : 0); hollow({ hand: HREST }); }
  else {
    nightSt(v3(-31, 0, 9), { m: 59 }); queueOut(t, { skip: QUEUE });
    sitWall(t, { face: rx(t, tS, 'f_c_sad', 'f_c_shock'), wrist: 1, headX: 0.15 });
    blink(t, tS);
    if (t > tB) armTo('dan', 'R', watchPos('dan').add(v3(0, 0.06, 0.05)), after(tB, 6, 0.6));
    const on = t >= tS && Math.floor((t - tS) * 4) % 2 === 1; red.color.set(0xff2a1a); red.position.copy(watchPos('dan')).add(v3(0, 0.1, -0.1)); red.intensity = on ? 4 : 0; red.distance = 1.6;
  }
  shoot(t);
};
// ---- 45 "I'll pay another," Mom said. "One a night," said Mr. Hollow.
SUB[45] = [
  { tag: 'mom', ...HM.H4r },
  { at: 'one', tag: 'no', ...HM.H4 },
];
SHOTS[45] = (u, t) => {
  inShop(11, 59, 18 + t); showLedger('y11_11', 1);
  const tP = wd('pay', 0, 0.2), tO = wd('one', 0, 0.55), tN = wd('night', 0, 0.65), tH = wd('hollow', 0, 0.95), tSd = wd('said', 1, 0.75);
  crowdIn(t, 11, { skip: ['mom'] });
  const out = after(tN, 6, 0.5);
  S('mom', CS.clone().add(v3(0, 0, 0.15 * out)), 0, { t, face: 'f_c_cry', act: [[tP - 0.4, 'lunge', { upper: 'T', s: 0.6 }], [tP + 0.3, null]], lookAt: SL(0.3, 2.2, -1.7) }); slippers('mom'); tint('mom', 0xffb6cc);
  armTo('mom', 'L', WR.clone().add(v3(0, 0.02, 0.3 * out)), after(tP - 0.1, 9, 0.4)); setWatch('mom', 8); setAge('mom', ageOf('mom', 0.16));
  hollow({ hand: HFINGER, handW: after(tO - 0.15, 6, 0.6), lookAt: tagIs('no') ? 'cam' : CH.mom.g.position.clone().setY(1.6), lookW: 0.7, pen: false, face: 'f_c_neutral' });
  if (tagIs('no')) CH.hollow.P.Head.rotateY(0.22 * Math.sin((t - tN) * 5) * between(tN, tN + 0.3)); // a slow head shake
  if (tagIs('no') && t > tSd) for (const id of ['voss', 'lin']) wristUp(id, after(tSd, 5, 0.5) * (1 - between(tH, tH + 0.4)));
  shoot(t);
};
// ---- 46 I stepped inside. "Then I'll pay it."
SUB[46] = [
  { tag: 'door', fr: 'S', L: [1.75, 1.6, 3.2], a: 165, e: -6, r: 4.4, push: 0.1, roll: [0, 2], fov: 48 },
  { at: 'then', tag: 'slap', ...HM.H4r, push: 0.05 },
];
SHOTS[46] = (u, t) => {
  inShop(11, 59, 31 + t); showLedger('y11_11', 1);
  const tS = wd('stepped', 0, 0.2), tT = wd('then', 0, 0.6), tP = wd('pay', 0, 0.8);
  crowdIn(t, 11, { skip: ['mom'], face: t > tS + 0.2 ? 'f_c_shock' : 'f_c_worried', lookAt: tagIs('door') && t > tS ? SL(2.0, 1.4, 3.2) : null, busy: t < tS });
  S('mom', CS.clone().add(v3(-0.75, 0, 0.35)), 0.6, { t, face: tagIs('slap') ? 'f_c_shock' : 'f_c_cry', lookAt: tagIs('door') ? SL(2, 1.4, 3.2) : CS.clone().setY(1.2) }); slippers('mom'); tint('mom', 0xffb6cc); setWatch('mom', 8);
  if (tagIs('door')) {
    if (PR.inDoor) PR.inDoor.rotation.y = 1.5 * Math.max(0.25, after(tS - 0.35, 2.6, 0.5));
    walk('dan', SL(1.9, 0, 4.3), SL(1.6, 0, 2.7), between(tS - 0.2, CUR.d + 0.3), t, { speed: 4, face: 'f_c_worried' }); moveLean('dan', tS - 0.2, CUR.d + 0.3, 0.8);
    armTo('dan', 'R', IBELL.clone().add(v3(0, -0.12, 0)), after(tS, 6, 0.5) * (1 - between(tS + 0.6, tS + 0.9)));
    bellRing(PR.inBell, [tS], t, 0.12);
    hollow({ hand: HREST, lookAt: CH.dan.g.position.clone().setY(1.5) });
  } else {
    payer('dan', { w: after(tP - 0.15, 10, 0.4), face: 'f_c_angry', lookAt: SL(0.3, 2.2, -1.7) }); blink(t + 100, 0);
    hollow({ hand: HREST, lookAt: CH.dan.g.position.clone().setY(1.3), face: 'f_c_neutral' });
  }
  shoot(t);
};
// ---- 47 Mr. Hollow smiled. "You only have one."
SUB[47] = [
  { tag: 'ots', ...HM.H4r, P: [2.0, 3.0, -2.75], push: 0.08 },
  { at: 'you', tag: 'smile', ...HM.H4, push: 0.3 },
];
SHOTS[47] = (u, t) => {
  inShop(11, 59, 40 + t); showLedger('y11_11', 1);
  const tSm = wd('smiled', 0, 0.3), tOn = wd('only', 0, 0.6), tO = wd('one', 0, 0.85);
  crowdIn(t, 11, { skip: ['mom'] });
  S('mom', CS.clone().add(v3(-1.45, 0, 0.1)), 0.6, { t, face: 'f_c_cry', lookAt: CH.hollow.g.position.clone().setY(2.2) }); slippers('mom'); tint('mom', 0xffb6cc); setWatch('mom', 8);
  payer('dan', { w: 1, face: tagIs('ots') ? 'f_c_worried' : 'f_c_angry', lookAt: SL(0.3, 2.1, -1.6) }); blink(t + 100, 0);
  const tap = (tw) => after(tw - 0.12, 10, 0.4) * (1 - between(tw + 0.05, tw + 0.25));
  hollow({ hand: watchPos('dan').add(v3(0, 0.12 - 0.07 * Math.max(tap(tOn), tap(tO)), 0.0)), handW: tagIs('smile') ? 1 : 0, lean: 0.2 + 0.25 * between(0, 0.8), face: tagIs('smile') ? 'smile' : 'f_c_neutral', lookAt: CH.dan.g.position.clone().setY(1.4), pen: false });
  shoot(t);
};
// ---- 48 Then the bell over the door rang.
SUB[48] = [{ tag: 'bell', fr: 'S', L: [2.35, 2.72, 3.25], a: 201, e: -43, r: 1.7, pan: 8, push: 0.15, roll: [0, 6], fov: 36 }];
SHOTS[48] = (u, t) => {
  inShop(11, 59, 47 + t); showLedger('y11_11', 1);
  const tR = wd('rang', 0, 0.75);
  prac.position.copy(IBELL).add(v3(-0.35, -0.5, -0.6)); prac.intensity = 5; prac.distance = 3; prac.color.set(0xffc070);
  if (PR.inDoor) PR.inDoor.rotation.y = 1.5 * after(tR - 0.05, 9, 0.35);
  bellRing(PR.inBell, t > tR - 0.1 ? [tR - 0.05] : [], t, 0.75);
  crowdIn(t, 11, { skip: ['mom'], face: t > tR ? 'f_c_shock' : 'f_c_worried', lookAt: t > tR ? SL(1.8, 1.5, 3.4) : null, busy: t < tR });
  if (t > tR - 0.05) S('ben', SL(1.8, 0, 4.15), PI * 0, { t, face: 'f_c_worried', act: [[tR - 0.05, 'run', { s: 0.5 }]] });
  shoot(t);
};
// ---- 49 It was Benji, out of breath, in his pajamas.
SUB[49] = [
  { tag: 'door', fr: 'S', L: [2.1, 1.5, 3.2], a: 200, e: -8, r: 3.6, push: 0.1, roll: [0, 3], fov: 56 },
  { at: 'out', tag: 'pj', fr: 'S', L: [2.1, 1.25, 3.2], a: 196, e: 0, r: 3.2, push: 0.05, fov: 56 },
];
SHOTS[49] = (u, t) => {
  inShop(11, 59, 50 + t); showLedger('y11_11', 1); if (PR.inDoor) PR.inDoor.rotation.y = 1.5;
  bellRing(PR.inBell, [-0.6], t + CUR.d * 0, 0.6);
  const tB = wd('breath', 0, 0.45), tP = wd('pajamas', 0, 0.9);
  crowdIn(t, 11, { skip: ['mom'], face: 'f_c_shock', lookAt: SL(1.8, 1.4, 3.9), busy: false });
  const pant = Math.sin(t * 9) * 0.04, bent = 1 - between(tP - 0.2, tP + 0.4);
  prac.position.copy(SL(1.7, 2.3, 2.3)); prac.intensity = 4; prac.distance = 3.5; prac.color.set(0xffc890); // shop lamp on his face
  const lur = tagIs('door') ? 1 - clamp(spr(t, 1.6, 0.55), 0, 1.2) : 0; // momentum from the run in: slides to a stop with a little overshoot
  S('ben', SL(2.15, 0, 3.25 + 0.75 * lur), 0, { t, face: t < tB ? 'f_c_worried' : rx(t, tP, 'f_c_worried', 'f_c_grin'), lookAt: SL(0.5, 1.2, 0.5), lookW: 0.5 + 0.5 * bent });
  CH.ben.P.Torso.rotateX(-(0.55 * bent + pant + 0.3 * Math.sin(PI * clamp(t / 0.55)) * (tagIs('door') ? 1 : 0)));
  if (tagIs('pj')) { const g = 0.06 * Math.max(0, Math.sin(t * 4.5)); CH.ben.P.Torso.rotateX(-g); CH.ben.P.Head.rotateX(0.25 * g); } // gasps heave the back armTo('ben', 'L', SL(2.0, 0.62, 2.9), bent); armTo('ben', 'R', SL(2.3, 0.62, 2.9), bent);
  tint('ben', 0x6a8ad0); PR.pjStars.visible = true; CH.ben.g.updateMatrixWorld(true); PR.pjStars.position.copy(CH.ben.g.localToWorld(v3(0, 1.25, -0.205))); PR.pjStars.quaternion.copy(CH.ben.P.Torso.getWorldQuaternion(new THREE.Quaternion()));
  S('dan', SL(-0.4, 0, 1.3), faceTo(SL(-0.4, 0, 1.3), SL(1.8, 0, 3.9)), { t, face: 'f_c_shock', lookAt: SL(1.8, 1.4, 3.9) }); blink(t, -1);
  S('mom', SL(-1.2, 0, 0.6), 0.9 + PI, { t, face: 'f_c_cry', lookAt: SL(1.8, 1.4, 3.9) }); slippers('mom'); tint('mom', 0xffb6cc);
  shoot(t);
};
// ---- 50 "You said you'd never sell one," I said. "Not for anything."
SUB[50] = [
  { tag: 'two', fr: 'S', L: [1.25, 1.6, 1.85], a: 62, e: 2, r: 2.9, fov: 50, keepNear: true }, // LOOK: was r 2.0 (a crying face filling the frame, cut by the edge)
  { at: 'not', tag: 'grip', fr: 'S', L: [1.7, 1.55, 2.85], a: 250, e: 4, r: 3.3, fov: 46, keepNear: true },
];
SHOTS[50] = (u, t) => {
  inShop(11, 59, 52 + t); showLedger('y11_11', 1); if (PR.inDoor) PR.inDoor.rotation.y = 1.5;
  const tN = wd('never', 0, 0.3), tSd = wd('said', 1, 0.55), tA = wd('anything', 0, 0.9);
  crowdIn(t, 11, { skip: ['mom'], face: 'f_c_worried', lookAt: SL(1.4, 1.4, 3.0) });
  const pB = SL(1.8, 0, 3.0), pD0 = SL(0.6, 0, 1.1), pD = SL(1.0, 0, 1.5);
  S('ben', pB, faceTo(pB, pD), { t, face: 'f_c_neutral', lookAt: CH.dan ? pD.clone().setY(1.3) : null }); tint('ben', 0x6a8ad0); pjs();
  wristUp('ben', after(tSd - 0.1, 5, 0.6) * 0.9, { y: 1.05, z: -0.45 });
  walk('dan', pD0, pD, between(0, 0.9), t, { speed: 4, face: rx(t, tN, 'f_c_worried', 'f_c_cry') }); if (t > 0.9) S('dan', pD, faceTo(pD, pB), { t, face: rx(t, tN, 'f_c_worried', 'f_c_cry'), lookAt: pB.clone().setY(1.5), talk: 0.5 });
  blink(t, -1);
  if (t > tN - 0.15 && t < tSd) armTo('dan', 'R', pB.clone().setY(1.75), after(tN - 0.15, 7, 0.5) * (1 - between(tSd - 0.25, tSd))); // points at Benji on "never"
  if (t > tSd - 0.1) armTo('dan', 'R', watchPos('ben').add(v3(0, 0.02, 0)), after(tSd - 0.1, 6, 0.5) * (1 + 0.04 * after(tA, 9, 0.4)));
  if (tagIs('grip')) CH.ben.setFace('f_c_neutral');
  S('mom', SL(-0.3, 0, 0.6), 0.9 + PI, { t, face: 'f_c_cry', lookAt: SL(1.6, 1.4, 3.3) }); slippers('mom'); tint('mom', 0xffb6cc);
  shoot(t);
};
// ---- 51 "This isn't anything," he said.
SUB[51] = [
  { tag: 'ben', fr: 'S', L: [1.7, 1.55, 2.85], a: 250, e: 4, r: 3.3, push: 0.05, fov: 46, keepNear: true },
  { at: 'he', tag: 'walk', ...HM.H4r, push: 0.05 },
];
SHOTS[51] = (u, t) => {
  inShop(11, 59, 54 + t); showLedger('y11_11', 1); if (PR.inDoor) PR.inDoor.rotation.y = 1.5;
  const tI = wd('isnt', 0, 0.3), tA = wd('anything', 0, 0.6), tS = wd('said', 0, 0.9);
  crowdIn(t, 11, { skip: ['mom'], face: 'f_c_worried', lookAt: SL(1.4, 1.4, 3.0) });
  const pB = SL(1.8, 0, 3.0), pD = SL(1.0, 0, 1.5);
  if (tagIs('ben')) {
    S('ben', pB, faceTo(pB, pD), { t, face: rx(t, tA, 'f_c_neutral', 'f_c_happy'), lookAt: pD.clone().setY(1.3) });
    S('dan', pD, faceTo(pD, pB), { t, face: 'f_c_cry', lookAt: pB.clone().setY(1.5) });
    wristUp('ben', 0.9 * (1 - between(tI, tI + 0.4)), { y: 1.05, z: -0.45 });
    armTo('dan', 'R', watchPos('ben').add(v3(0, 0.02, 0)), 1 - between(tI, tI + 0.4));
    if (t > tI - 0.1) armTo('ben', 'R', handPos('dan', 'R'), after(tI - 0.1, 6, 0.6) * (1 - between(tI + 0.4, tI + 0.7)));
  } else {
    walk('ben', pB, CS, between(CUR.lt - CUR.st - 0.1, CUR.d), t, { speed: 4, face: 'f_c_happy' }); moveLean('ben', CUR.lt - CUR.st - 0.1, CUR.d + 0.4, 0.7); // to the counter, steady, a small smile
    S('dan', pD, faceTo(pD, CH.ben.g.position), { t, face: 'f_c_shock', lookAt: CH.ben.g.position.clone().setY(1.4) });
    hollow({ hand: HREST, lookAt: CH.ben.g.position.clone().setY(1.4) });
  }
  tint('ben', 0x6a8ad0); pjs(); blink(t, -1);
  S('mom', SL(-0.3, 0, 0.6), 0.9 + PI, { t, face: 'f_c_cry', lookAt: SL(1.6, 1.4, 3.3) }); slippers('mom'); tint('mom', 0xffb6cc);
  shoot(t);
};
// ---- 52 "Twelve," said Mr. Hollow.
SUB[52] = [{ tag: 'tap', ...HM.H4, crash: 0.35 }];
SHOTS[52] = (u, t) => {
  inShop(11, 59, 56 + t);
  const tT = wd('twelve', 0, 0.15), tS = wd('said', 0, 0.45), tH = wd('hollow', 0, 0.9);
  crowdIn(t, 11, { skip: ['mom'], face: 'f_c_worried' });
  payer('ben', { w: 1, face: 'f_c_neutral' }); pay('ben', 61, 60, tT, 0.1); tint('ben', 0x6a8ad0); pjs();
  S('dan', CS.clone().add(v3(0.8, 0, 0.3)), -0.5, { t, face: 'f_c_cry', lookAt: watchPos('ben') }); blink(t, -1);
  if (tagIs('tap')) { showLedger('y11_12', 1); hollow({ tgt: watchPos('ben').add(v3(0, 0.09, 0)), taps: [tT], lookAt: watchPos('ben') }); }
  else { showLedger('y12b', 1 - between(tH - 0.15, tH + 0.1)); hollow({ hand: SL(-0.12 + 0.12 * Math.sin(t * 22) * (t > tS && t < tH - 0.2 ? 1 : 0), 1.3, -1.4), lookAt: PR.ledger.position, face: 'f_c_sad' }); }
  shoot(t);
};
// ---- 53 At midnight, my watch said one again.
SUB[53] = [
  { tag: 'wall', ...HM.H2, push: 0.12, roll: [-20, -24] },
  { at: 'watch', tag: 'watch', ...HM.H3, trkW: 'dan' },
];
SHOTS[53] = (u, t) => {
  const tM = wd('midnight', 0, 0.2), tO = wd('one', 0, 0.75);
  inShop(t < tM ? 11 : 12, t < tM ? 59 : jump(-1, tM, t), t < tM ? 59 : 0); pendulums(curT, t > tM ? 1.2 * Math.exp(-(t - tM) * 1.5) : 0);
  if (t > tM) for (const c of CW.min) c.o.rotation.z += 0.03 * Math.sin((t - tM) * 30) * Math.exp(-(t - tM) * 3);
  crowdIn(t, 11, { skip: ['mom'], face: t > tO ? 'f_c_happy' : 'f_c_worried', lookAt: SL(1.0, 1.3, 0.8) });
  const pD = SL(1.0, 0, 0.75), pB = tagIs('watch') ? SL(2.1, 0, 2.0) : SL(1.3, 0, 1.25);
  S('dan', pD, faceTo(pD, pB), { t, face: rx(t, tO, 'f_c_worried', 'f_c_happy'), lookAt: tagIs('watch') ? watchPos('dan') : pB.clone().setY(1.5), lookW: 0.6 });
  { const r = after(tO, 3.5, 0.5), dip = Math.sin(PI * clamp((t - tO) / 0.6)); CH.dan.P.Torso.rotateX(0.12 * dip - 0.04 * Math.min(1, r)); CH.dan.P.Head.rotateX(0.1 * dip); } // relief: a breath out, then lighter
  if (tagIs('watch')) { wristUp('dan', 1); }
  if (t < tO - 0.05) blink(t, -1); else setWatch('dan', 1, { tf: tO - 0.05, lit: 0.9 });
  S('ben', pB, faceTo(pB, pD), { t, face: rx(t, tO, 'f_c_neutral', 'f_c_grin'), lookAt: CH.dan.g.position.clone().setY(1.5), lookW: 0.6, act: tagIs('watch') ? null : [[tO + 0.1, 'clap', { upper: 'T', s: 0.7 }], [tO + 1.0, null]] }); // (no clap into the watch insert) tint('ben', 0x6a8ad0); pjs(); setWatch('ben', 60);
  if (tagIs('hug')) { hug('dan', 'ben', 1); hug('ben', 'dan', 0.9); S('mom', SL(0.65, 0, 1.35), faceTo(SL(0.65, 0, 1.35), pD), { t, face: 'f_c_happy' }); hug('mom', 'dan', 0.9); slippers('mom'); tint('mom', 0xffb6cc); setWatch('mom', 8);
    for (const id of QUEUE) if (id !== 'mom') { const ch = CH[id]; ch.P.Torso.rotateX(0.05 * Math.sin(t * 2)); } }
  hollow({ hand: HREST, face: 'f_c_neutral', lookAt: pD.clone().setY(1.3) });
  shoot(t);
};
// ---- 54 In this town, you can sell one year of your life for anything.
SUB[54] = [
  { tag: 'out', L: [-29, 2.5, 8.2], a: 100, e: 16, r: 40, push: 0.12, pan: -4, roll: [0, -2], fov: 44 },
  { at: 'life', tag: 'two', L: [-19, 2.0, 6.9], a: 120, e: 4, r: 5.0, push: 0.08, roll: [0, -2], trk: ['dan', [0.4, 1.4, 0], 1], fov: 42 },
];
const HOME = [['dan', 0, 0], ['ben', 0.7, 0.35], ['mom', -0.7, 0.2], ['kaplan', -1.6, -0.6], ['marsh', -2.6, 0.5], ['bird', -2.6, 1.15], ['baker', -3.3, -0.4], ['mail', -3.7, 0.6], ['odell', -4.4, -0.2], ['voss', -4.8, 0.8], ['lin', -5.5, 0.1], ['cole', -6.1, 0.9], ['khan', -6.6, -0.3]];
function walkHome(t, x0, sp = 0.85) {
  for (const [id, dx, dz] of HOME) {
    const x = x0 + dx + sp * t, ch = walk(id, v3(x - 0.01, 0.16, 6.6 + dz * 0.8), v3(x + 1, 0.16, 6.6 + dz * 0.8), 0.001, t, { speed: 4, dist: sp * t, face: 'f_c_happy', sad: id !== 'dan' && id !== 'ben' });
    const paid = QUEUE.includes(id); if (paid) { setWatch(id, PAYW[id] - 1); setAge(id, ageOf(id, 0.16)); }
  }
  setWatch('ben', 60); tint('ben', 0x6a8ad0); pjs(); slippers('mom'); tint('mom', 0xffb6cc); CH.kaplan.cane.visible = true;
}
SHOTS[54] = (u, t) => {
  const tS = wd('sell', 0, 0.4), tA = wd('anything', 0, 0.9);
  nightSt(v3(-24, 0, 7), { m: 61, lantern: t < tS, closed: true });
  walkHome(t, -27.5, 0.9);
  if (tagIs('two')) { CUR.noShadow = true; /* LOOK: frame budget (1.31 s with the moon's shadow pass) */ armTo('ben', 'L', CH.dan.g.localToWorld(v3(0.15, 1.5, 0.05)), 0.9); CH.dan.setFace(t > tA ? 'f_c_happy' : 'f_c_neutral'); CH.ben.setFace('f_c_grin'); CH.dan._lk = { to: CH.ben.g.position.clone().setY(1.45), w: after(tA - 0.2, 5, 0.6) }; }
  shoot(t);
};
// ---- 55 Twelve people sold one for me.
SUB[55] = [{ tag: 'faces', ...HM.H5, push: 0.1 }];
SHOTS[55] = (u, t) => { endFaces(t, 0); shoot(t); };
// the twelve who paid, into the lens with a gentle wave (55, carried into 56a without a visible cut)
const TWELVE = ['ben', 'mom', 'kaplan', 'baker', 'mail', 'odell', 'voss', 'marsh', 'lin', 'cole', 'bird', 'khan'];
function endFaces(t, tOff) {
  nightSt(v3(-34, 0, 8), { m: 62, lantern: true, closed: true });
  wallFaces(HM.H5.P, HM.H5.L, TWELVE, { tOff, face: (id, k) => k % 3 === 1 ? 'f_c_happy' : 'f_c_neutral', act: (id, k) => k % 3 === 0 ? [[-tOff - k * 0.2, 'wave', { upper: 'T', s: 0.5, loop: [0.3, 1.1] }]] : null, lookW: 0.8 });
  for (const id of TWELVE) { setWatch(id, id === 'ben' ? 60 : PAYW[id] - 1, { lit: 1.2 }); if (id !== 'ben') setAge(id, ageOf(id, 0.16)); }
  tint('ben', 0x6a8ad0); pjs(); slippers('mom'); tint('mom', 0xffb6cc); CH.kaplan.cane.visible = true;
}
// ---- 56 Next year, it costs thirteen.
SUB[56] = [
  { tag: 'faces', P: [-32.68, 2.295, 7.418], P1: [-32.85, 2.293, 7.448], L: [-36.5, 2.25, 8.1], fov: 56 },
  // QA: the page turns from year 12 (BENJI over RUIZ) to YEAR 13 / 13 YEARS with 13 empty lines on "costs", then Hollow's smile
  { at: 'year', tag: 'page', ...HM.LPr, push: 0.1 },
  { at: 'thirteen', tag: 'shop', ...HM.H4, push: 0.03 },
];
SHOTS[56] = (u, t) => {
  if (tagIs('faces')) { endFaces(t, shotStart(56) - shotStart(55)); shoot(t); return; }
  inShop(12, 5, t, { warm: 3, lamp: 6 });
  const tY = wd('year', 0, 0.2), tC = wd('costs', 0, 0.55), tT = wd('thirteen', 0, 0.8);
  showLedger(t < tC ? 'y12b' : 'y13', 1);
  const writing = t < tT + 0.2, up = between(tT + 0.1, tT + 0.6); // writes "13", then looks up into the lens
  if (tagIs('page')) { hollow({ hand: HOFF, lookAt: PR.ledger.position }); PR.flipPage.visible = t > tC - 0.25 && t < tC; PR.flipPage.rotation.z = -PI * clamp((t - tC + 0.25) / 0.25); shoot(t); return; }
  hollow({ hand: SL(-0.2 + 0.05 * Math.sin(t * 18) * (writing ? 1 : 0), 1.3, -1.3), face: t < tT ? 'f_c_neutral' : 'smile', lookAt: up > 0.5 ? 'cam' : PR.ledger.position, lookW: 0.5 + 0.5 * up });
  shoot(t);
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
  ctx.save(); ctx.translate(W / 2, H * 0.70); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  let fs = Math.round(W * 0.085); ctx.font = `800 ${fs}px Cap`;
  while (ctx.measureText(txt).width > W * 0.8 && fs > 30) { fs -= 3; ctx.font = `800 ${fs}px Cap`; }
  ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.12; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = fs * 0.15; ctx.shadowOffsetY = fs * 0.04; ctx.strokeText(txt, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#fff'; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
// 2D grade per look: warm, contrasty and saturated like the reference (golden-hour Roblox 'Future' lighting)
// cheap bloom: a quarter-size copy keeps only the bright parts (brightness + contrast act as a soft threshold),
// is blurred at two radii and screened back on top: halos round the sun, lamps, windows and glints
const bc1 = document.createElement('canvas'), bc2 = document.createElement('canvas');
bc1.width = Math.ceil(W / 4); bc1.height = Math.ceil(H / 4); bc2.width = Math.ceil(W / 12); bc2.height = Math.ceil(H / 12);
const bx1 = bc1.getContext('2d'), bx2 = bc2.getContext('2d');
function bloom() {
  const [b, c, k] = curLook.bloom;
  bx1.filter = `brightness(${b}) contrast(${c}) saturate(1.3)`; bx1.drawImage(out, 0, 0, bc1.width, bc1.height); bx1.filter = 'none';
  bx2.filter = `blur(${(bc2.width / 90).toFixed(2)}px)`; bx2.drawImage(bc1, 0, 0, bc2.width, bc2.height); bx2.filter = 'none';
  bx1.filter = `blur(${(bc1.width / 160).toFixed(2)}px)`; bx1.globalCompositeOperation = 'copy'; bx1.drawImage(bc1, 0, 0); bx1.filter = 'none'; bx1.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = k * 0.55; ctx.drawImage(bc1, 0, 0, W, H);
  ctx.globalAlpha = k * 0.7; ctx.drawImage(bc2, 0, 0, W, H);
  ctx.restore();
}
function grade(t, shot, u) { LKS.gradePass(ctx, W, H, curLook, { dim: CUR.dim || 0 }); } // LOOKS2: split tone, vignette, dim; no flashes, no end fade (REFERENCE_V2 §10.1)

// =====================================================================================================================
// props made at boot, small rigs used by the shots
// =====================================================================================================================
const fill = new THREE.DirectionalLight(0xc8d8ff, 0); scene.add(fill); scene.add(fill.target);
let knockTimes = [], curT = 0;
// a hinged front door on a house clone (the GLB door is a plain mesh): pivot at its left edge, a warm dark doorway behind it
function doorPivot(house) {
  const d = house.getObjectByName('Door'); if (!d) return null;
  house.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(d), sz = bb.getSize(v3(0, 0, 0));
  const piv = new THREE.Group(); piv.position.set(bb.min.x, bb.min.y, (bb.min.z + bb.max.z) / 2); world.add(piv); piv.attach(d);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(sz.x * 0.98, sz.y * 0.98), new THREE.MeshStandardMaterial({ color: 0x1a120c, emissive: 0x3a2410, emissiveIntensity: 1, roughness: 1 }));
  hole.position.set((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, bb.max.z + 0.06); world.add(hole);
  return piv;
}
function houseDoor(p, a) { if (p) p.rotation.y = -a; }
function extraProps() {
  const B = (size, col, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), std(col, o)); m.castShadow = true; world.add(m); return m; };
  // the gift box of line 0 (lid lifts, gold light inside)
  PR.gift = new THREE.Group(); world.add(PR.gift); PR.gift.position.copy(SL(0.28, 1.15, -0.78));
  const gb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.24), std(0x2a1a4a)); gb.position.y = 0.08; PR.gift.add(gb);
  const rib = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.165, 0.04), std(0xd8b048, { metalness: 0.6, roughness: 0.3 })); rib.position.y = 0.08; PR.gift.add(rib);
  PR.giftLid = new THREE.Group(); PR.giftLid.position.set(0, 0.17, -0.12); PR.gift.add(PR.giftLid);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.26), std(0x2a1a4a)); lid.position.z = 0.12; PR.giftLid.add(lid);
  const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.035, 0.012, 32, 6), std(0xd8b048, { metalness: 0.6, roughness: 0.3 })); bow.position.set(0, 0.04, 0.12); PR.giftLid.add(bow);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.22), new THREE.MeshBasicMaterial({ color: 0xffd060 })); glow.rotation.x = -PI / 2; glow.position.y = 0.158; PR.gift.add(glow);
  PR.bread = B([0.7, 0.06, 0.4], 0x8a5a2a); for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 4, 8), std(0xc8883a)); l.rotation.z = PI / 2; l.position.set(0, 0.06, -0.16 + k * 0.08); PR.bread.add(l); }
  PR.cookie = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 14), std(0xc89048)); world.add(PR.cookie);
  PR.cakeBox = B([0.3, 0.22, 0.3], 0xf4e8f0); const cbr = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.23, 0.04), std(0xe0507a)); PR.cakeBox.add(cbr);
  PR.present = B([0.34, 0.26, 0.3], 0x3a7ad8); const pr2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.27, 0.05), std(0xffd23a)); PR.present.add(pr2);
  PR.balloonK = new THREE.Group(); world.add(PR.balloonK); const bk = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), std(0xff4a6a, { roughness: 0.25 })); bk.scale.y = 1.2; PR.balloonK.add(bk);
  PR.sunhat = new THREE.Group(); world.add(PR.sunhat); { const m = std(0xffd23a, { roughness: 0.8 }); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.02, 24), m); PR.sunhat.add(br); const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 8, 0, 2 * PI, 0, PI / 2), m); PR.sunhat.add(d); const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.05, 20), std(0xff5a7a)); rb.position.y = 0.025; PR.sunhat.add(rb); }
  PR.glasses = new THREE.Group(); world.add(PR.glasses); for (const x of [-0.05, 0.05]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 16), std(0x1a1a1a)); r.position.x = x; r.rotation.x = -PI / 2; PR.glasses.add(r); }
  PR.slipHeel = new THREE.Group(); world.add(PR.slipHeel); { const s = G.ho_slippers.scene.getObjectByName('SlipperR').clone(true); s.position.set(0, 0, 0); s.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); if (n.material.name === 'SlipperFur') n.material.color.set(0xffa0c0); } }); PR.slipHeel.add(s); PR.slipHeel.rotation.y = PI / 2; }
  PR.curtainFG = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.2), new THREE.MeshStandardMaterial({ color: 0x2a3a6a, side: THREE.DoubleSide, roughness: 1 })); world.add(PR.curtainFG);
  PR.mullion = new THREE.Group(); SHG.add(PR.mullion); { const m = std(0x2a1a10); for (const x of [-0.45, 0.45]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.2, 0.05), m); b.position.set(x, 0, 0); PR.mullion.add(b); } const h = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.05), m); h.position.y = 0.35; PR.mullion.add(h); PR.mullion.position.copy(SL(-1.4, 1.6, 3.55)); }
  PR.flipPage = new THREE.Group(); SHG.add(PR.flipPage); PR.flipPage.position.copy(LEDGER).add(v3(0, 0.03, 0)); { const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.76), new THREE.MeshStandardMaterial({ color: 0xb8a888, side: THREE.DoubleSide })); pg.rotation.x = -PI / 2; pg.position.x = 0.27; PR.flipPage.add(pg); }
  PR.flour = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false })); SHG.add(PR.flour);
  PR.pjStars = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), new THREE.MeshStandardMaterial({ transparent: true, map: canvasTex(128, 128, (g) => { g.fillStyle = '#ffe070'; for (let k = 0; k < 7; k++) { const x = 18 + (k * 41) % 100, y = 16 + (k * 67) % 100; g.font = '900 30px Cap'; g.fillText('\u2605', x, y); } }) })); world.add(PR.pjStars);
  PR.tear = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshStandardMaterial({ color: 0xbfe0ff, emissive: 0x6090c0, emissiveIntensity: 0.6, roughness: 0.1 })); world.add(PR.tear);
  PR.confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.04), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), 90); world.add(PR.confetti); PR.confetti.frustumCulled = false; // its bounding sphere is the base quad at the origin: never cull it
  { const c = new THREE.Color(), pal = [0xff4a6a, 0x3a8aff, 0xffd23a, 0x3ac26a, 0xb05ad8, 0xffffff]; for (let k = 0; k < 90; k++) PR.confetti.setColorAt(k, c.set(pal[k % 6])); }
  // a party blower (line 16): a striped paper tube that unrolls from the mouth along the head's -Z (PR.hornRoll.scale.z = length 0..1)
  PR.horn = new THREE.Group(); world.add(PR.horn); PR.hornRoll = new THREE.Group(); PR.horn.add(PR.hornRoll);
  { const tx = canvasTex(64, 256, (g, w, h) => { for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? '#ffd23a' : '#ff3a7a'; g.fillRect(0, k * h / 10, w, h / 10); } });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.032, 0.5, 14, 1, true), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55, side: THREE.DoubleSide })); tube.rotation.x = -PI / 2; tube.position.z = -0.25; PR.hornRoll.add(tube);
    const fr = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.08, 14, 1, true), std(0x3ac2ff, { side: THREE.DoubleSide })); fr.rotation.x = PI / 2; fr.position.z = -0.5; PR.hornRoll.add(fr);
    const mp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 10), std(0x3a8aff)); mp.rotation.x = -PI / 2; mp.position.z = 0.02; PR.horn.add(mp); }
  // the kids' bike: one st_bicycle, re-used (line 5 a town kid, line 14 Benji)
  PR.bike.traverse(n => { if (n.isMesh) n.castShadow = true; });
  const bb = new THREE.Box3().setFromObject(PR.bike), bs = bb.getSize(v3(0, 0, 0)); BIKE.h = bs.y; BIKE.long = bs.x > bs.z ? 'x' : 'z';
  // the doors that open
  PR.danDoor = doorPivot(PR.danHouse); PR.ruizDoor = doorPivot(PR.ruizHouse); PR.kapDoor = doorPivot(PR.kapHouse); PR.kapHouseDoor = PR.kapDoor;
}
const BIKE = { h: 1, long: 'x' };
function bikeRide(id, pos, ry, t, o = {}) {
  const b = PR.bike; b.visible = true; b.position.copy(pos); b.rotation.set(0, ry + (BIKE.long === 'x' ? PI / 2 : 0), 0);
  const seat = v3(0, BIKE.h * 0.62, 0), ch = S(id, pos.clone().add(seat).add(v3(0, sitY(id) * 0.3 - 0.35, 0)), ry, { t, pedal: o.pedal ? t * 9 : 0.4, face: o.face, look: o.look ? 0 : 0, headY: o.look || 0 });
  ch.g.updateMatrixWorld(true);
  armTo(id, 'L', ch.g.localToWorld(v3(-0.22, BIKE.h * 0.95 / ch.g.scale.y, -0.55)), 1); armTo(id, 'R', ch.g.localToWorld(v3(0.22, BIKE.h * 0.95 / ch.g.scale.y, -0.55)), 1);
  return ch;
}
function bikeFall(pos, ry, k) { const b = PR.bike; b.visible = true; b.position.copy(pos); b.rotation.set(0, ry + (BIKE.long === 'x' ? PI / 2 : 0), 0); if (BIKE.long === 'x') b.rotateX(1.45 * k * k); else b.rotateZ(1.45 * k * k); }
function confetti(c, t0, t) {
  const dt = t - t0; PR.confetti.visible = dt > 0; if (dt <= 0) return; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let k = 0; k < 90; k++) { const a = hash(k, 1) * 2 * PI, sp = 0.8 + 1.6 * hash(k, 2), up = 0.2 + 1.2 * hash(k, 3); // a burst that rains down through the frame
    const p = v3(c.x + Math.cos(a) * sp * dt * 0.9, c.y + up * dt - 1.9 * dt * dt, c.z - Math.abs(Math.sin(a)) * sp * dt * 0.5);
    q.setFromEuler(e.set(dt * 9 * hash(k, 4), dt * 7 * hash(k, 5), dt * 5)); m.compose(p, q, v3(1, 1, 1)); PR.confetti.setMatrixAt(k, m); }
  PR.confetti.instanceMatrix.needsUpdate = true;
}
// the party blower in id's mouth: rolled up until tw, unrolls in 0.1 s on tw, quivers while it toots, rolls back after 0.55 s
function hornBlow(id, tw, t) {
  const k = t - tw; if (k < -0.6 || k > 1.0 || !CH[id] || !CH[id].g.visible) return; const ch = CH[id]; ch.g.updateMatrixWorld(true);
  PR.horn.visible = true; PR.horn.position.copy(ch.P.Head.localToWorld(v3(0, 0.1, -0.62))); PR.horn.quaternion.copy(ch.P.Head.getWorldQuaternion(new THREE.Quaternion())); PR.horn.rotateY(-0.9); PR.horn.rotateX(0.3); PR.horn.scale.setScalar(1.3); // aimed up and to the side so it reads in profile
  const L = k < 0 ? 0.1 : k < 0.1 ? 0.1 + 0.9 * k / 0.1 : k < 0.55 ? 1 + 0.05 * Math.sin((k - 0.1) * 45) : Math.max(0.1, 1 - (k - 0.55) / 0.12);
  PR.hornRoll.scale.set(1, 1, L); PR.hornRoll.rotation.x = 0.12 * (1 - Math.min(1, L));
}
function tear(ch, dt) { PR.tear.visible = true; ch.g.updateMatrixWorld(true); const p = ch.P.Head.localToWorld(v3(0.28, 0.55, -0.62)); p.y -= Math.min(0.25, dt * 0.25); PR.tear.position.copy(p); }
function pjs() { PR.pjStars.visible = true; const ch = CH.ben; ch.g.updateMatrixWorld(true); PR.pjStars.position.copy(ch.P.Torso.localToWorld(v3(0, 0.1, -0.52))); PR.pjStars.quaternion.copy(ch.P.Torso.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), PI)); }
function hood() {}
function moonBar() {}
// the bedroom at night: moonlight through the window, a dim night-light
function bedNight(t) {
  look('indoor', BED.clone()); curtains(0.35); porchLight.intensity = 3;
  prac.position.copy(BL(-1.8, 1.5, -3.9)); prac.intensity = 2.2; prac.distance = 5; prac.color.set(0xffb070);
  CUR.fill = 1.2; PR.farShop.visible = true;
}
function danInBed(t, o = {}) {
  const ch = S('dan', BL(-3.4, 0.98, -2.0), 0, { t, lie: true, face: o.face || 'f_c_neutral', lookAt: o.lookAt, lookW: 0.6 });
  ch.g.rotateY(-(o.side || 0) * 1.1);
  if (o.sitUp) ch.g.rotateX(o.sitUp * 1.2);
  PR.blanket.visible = !o.sitUp || o.sitUp < 0.5;
}
// ---------- the party ----------
function partyOn(b, o = {}) {
  PR.party.visible = true; PR.tables.forEach(x => x.visible = true); PR.lanterns.visible = true;
  PR.candles.forEach((c, k) => c && (c.visible = k < b));
  PR.flames.forEach((f, k) => { f.scale.setScalar(1 + 0.15 * Math.sin(curT * 23 + k * 3)); });
  PR.balloons.forEach((bl, k) => { bl.o.rotation.set(bl.r.x + 0.06 * Math.sin(curT * 1.3 + k), bl.r.y, bl.r.z + 0.06 * Math.sin(curT * 1.1 + k * 2)); });
  for (const n of [9, 10, 11]) PR.ageCard[n].visible = n === b;
  PR.tripod.visible = !!o.photo;
}
const PARTYSPOT = Array.from({ length: 22 }, (_, k) => { const a = hash(k, 7) * 2 * PI, r = 2.2 + 3.6 * hash(k, 8); return v3(8 + Math.cos(a) * r * 1.3, 0, 4.6 + Math.sin(a) * r * 0.55 + 0.6); });
function partyCrowd(t, b, o = {}) {
  const ids = PARTY.slice(0, 14).map(cid).concat(['odell', 'voss', 'marsh', 'lin', 'cole', 'bird', 'khan', 'c31', 'c17', 'c24']);
  ids.forEach((id, k) => {
    if (!CH[id]) return; const p = PARTYSPOT[k % PARTYSPOT.length]; if (o.far && p.x > 12.5) return;
    const clips = ['dance', 'dance2', 'clap', 'cheer', 'dance3', 'laugh'], c = clips[k % clips.length];
    S(id, p, faceTo(p, v3(8, 0, 4.4)) + 0.4 * Math.sin(k), { t: t + k * 0.37, face: ['f_c_happy', 'f_c_grin', 'f_c_talk'][k % 3], act: [[-k * 0.3, c, { s: 0.8 }]] });
    if (k % 2 === 0 && CH[id].hats.party) hat(id, 'party');
    if (AGE[id] !== undefined) setAge(id, ageOf(id, (b - 11) * 0.06)); if (CH[id].scr) setWatch(id, defWatch(id) + 11 - b);
  });
}
// the yearly group photo behind the cake (match cut over three birthdays)
// QA: packed for the portrait frame (it is ~3.7 m wide): kids in front, the grown-ups in two rows behind, every head clear of the banner
const PHOTO = [['mom', 7.05, 4.7], ['ben', 8.95, 4.55], ['kaplan', 9.55, 5.35], ['ruiz', 6.45, 5.35], ['baker', 7.55, 5.5], ['mail', 8.55, 5.55], ['odell', 6.0, 6.2], ['voss', 10.0, 6.25], ['marsh', 7.05, 6.4], ['lin', 9.1, 6.4], ['cole', 5.6, 5.6], ['bird', 8.1, 6.55], ['khan', 10.4, 5.6]];
function groupPhoto(t, b) {
  const yrs = 11 - b;
  S('dan', v3(8.0, 0, 4.45), 0, { t, face: 'f_c_happy', act: [[0, 'cheer', { upper: 'T', s: 0.5, hold: 0.6 }]] }); CH.dan.g.scale.setScalar(0.96 + 0.02 * (b - 9)); party('dan');
  PHOTO.forEach(([id, x, z], k) => {
    const p = v3(x, z > 6 ? 0.95 : z > 5.2 ? 0.5 : 0, z), cl = k % 3 === 0 ? 'cheer' : null; // QA: photo risers, so every grown-up face clears the row in front
    S(id, p, faceTo(p, v3(8, 0, -2)), { t: t + k, face: 'f_c_happy', act: cl ? [[0, cl, { upper: 'T', s: 0.6, hold: 0.5 }]] : null, calm: true });
    if (id !== 'ben') { setAge(id, ageOf(id, b === 9 ? -0.6 : b === 10 ? -0.05 : 0.35), { white: true }); setWatch(id, (PAYW[id] ?? defWatch(id)) + yrs); } else setWatch('ben', 61 + 0); // QA: the greying must read in one look
    if (k % 2) party(id);
  });
  setWatch('ruiz', 1 + yrs + 0); hat('ruiz', 'sun');
  if (b === 11) { CH.kaplan.cane.visible = true; setAge('ruiz', 1, { white: true }); setAge('mom', 0.6, { white: true }); }
  CH.kaplan.P.Torso.rotateX(-0.06 * (b - 9));
}
// ---------- three photos of Daniel (at 3, 6 and 9: his watch says 1 in every one), rendered from the 3D street at boot ----------
function bakePhotos() {
  const w = 256, h = 320, rt = new THREE.WebGLRenderTarget(w, h); rt.texture.colorSpace = THREE.SRGBColorSpace;
  setLook('day', v3(8, 0, 8)); PR.party.visible = false;
  [0.62, 0.78, 0.9].forEach((s, k) => {
    allChars.forEach(resetChar);
    const p = v3(8, 0.16, 7.2), ch = S('dan', p, 0.2, { t: 0.5 + k, face: ['f_c_grin', 'f_c_happy', 'f_c_grin'][k], act: [[0, 'cheer', { upper: 'T', hold: 0.5, s: 0.6 }]] });
    ch.g.scale.setScalar(s); ch.g.updateMatrixWorld(true); armTo('dan', 'L', ch.g.localToWorld(v3(-0.05, 1.35, -0.6)), 1);
    if (k === 1) { S('mom', v3(7.3, 0.16, 7.5), 0.4, { t: 1, face: 'f_c_happy' }); hug('mom', 'dan', 0.4); }
    const pc = new THREE.PerspectiveCamera(36, w / h, 0.1, 400); pc.position.set(8.1, 0.9 * s + 0.35, 4.6 + k * 0.4); pc.lookAt(8, 0.85 * s, 7.2);
    renderer.setRenderTarget(rt); renderer.render(scene, pc); renderer.setRenderTarget(null);
    const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
    const tx = canvasTex(w, h, (g) => {
      const img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((h - 1 - y) * w + x) * 4, o = (y * w + x) * 4; img.data[o] = Math.min(255, px[i] * 1.05 + 16); img.data[o + 1] = Math.min(255, px[i + 1] * 0.98 + 8); img.data[o + 2] = px[i + 2] * 0.82; img.data[o + 3] = 255; }
      g.putImageData(img, 0, 0); g.strokeStyle = '#fbf6ea'; g.lineWidth = 14; g.strokeRect(0, 0, w, h);
      g.fillStyle = '#3a2a1a'; g.font = '900 26px Fred'; g.textAlign = 'center'; g.fillText(['AGE 3', 'AGE 6', 'AGE 9'][k], w / 2, h - 18);
    });
    tx.flipY = false; if (photoMats[k]) { photoMats[k].map = tx; photoMats[k].needsUpdate = true; }
  });
  allChars.forEach(resetChar);
}

// ---------- timeline ----------
function shotStart(i) { return i === 0 ? 0 : TIMING.timing[i].start - 0.05; }
function shotAt(t) { let i = 0; for (let k = 0; k < TIMING.timing.length; k++) if (t >= shotStart(k)) i = k; return i; }
const RESET_PR = ['steam', 'gift', 'bread', 'cookie', 'cakeBox', 'present', 'balloonK', 'sunhat', 'glasses', 'slipHeel', 'curtainFG', 'mullion', 'flipPage', 'flour', 'pjStars', 'tear', 'confetti', 'key', 'bike', 'farShop', 'pen', 'horn'];
function stage(t) {
  curT = t;
  const i = shotAt(t), s0 = shotStart(i), s1 = i + 1 < TIMING.timing.length ? shotStart(i + 1) : TOTAL;
  const d = s1 - s0, lt = t - s0, u = clamp(lt / d); CUR.i = i; CUR.lt = lt; CUR.d = d; CUR.memory = false; CUR.fill = undefined; CUR.lights = undefined; CUR.noShadow = false; pickSub();
  allChars.forEach(resetChar);
  for (const k in CROWDS) hideCrowd(CROWDS[k]);
  if (FXS) FXS.begin(t);
  for (const k of RESET_PR) if (PR[k]) PR[k].visible = false;
  SHG.visible = false; PR.ledger.visible = true; PR.moss.visible = i > 4; PR.moss.position.copy(MOSS_HOOK); PR.moss.scale.setScalar(1); PR.moss.rotation.set(0, 0, 0);
  if (PR.banner) PR.banner.position.y = PR.banner0; PR.party.visible = false; PR.tables.forEach(x => x.visible = false); PR.lanterns.visible = false; PR.tripod.visible = false; for (const n of [9, 10, 11]) PR.ageCard[n].visible = false;
  tarpPose({}); PR.board.rotation.z = 0; if (PR.flam) { PR.flam.scale.y = 1; PR.flam.position.y = -0.95; } PR.dust.visible = false;
  for (const dd of [PR.danDoor, PR.ruizDoor, PR.kapDoor]) houseDoor(dd, 0);
  if (PR.extDoor) PR.extDoor.rotation.y = 0; if (PR.inDoor) { PR.inDoor.rotation.y = 0; PR.inDoor.visible = true; } if (PR.inBell) PR.inBell.rotation.x = 0;
  PR.alarm.material = alarmMats['11:28']; porchLight.intensity = 0; curtains(0.3);
  red.intensity = 0; wallSpot.intensity = 0; wallSpot.visible = false; PR.inLight.color.set(0xa8bcff); PR.lanternHalo.scale.setScalar(1.6); PR.flash.material.color.setScalar(1);
  PR.blanket.visible = false; PR.balloon12.visible = true; PR.cal.visible = true;
  shoot(lt); // provisional camera from this frame's sub-shot, so poses that aim at the camera never read the previous frame's
  SHOTS[i](u, lt, d, i);
  if (curLook.fill[1] > 0 || CUR.fill) { camera.updateMatrixWorld(); fill.color.set(curLook.fill[0]); // a warm key on every face, night and shop included
    fill.position.copy(camera.position).add(v3(0, 1.5, 0)); fill.target.position.copy(camera.position).add(camera.getWorldDirection(v3(0, 0, 0)).multiplyScalar(10)); fill.intensity = CUR.fill ?? curLook.fill[1]; } else fill.intensity = 0;
  return { i, u };
}
// ---- LOOKS2 light events: CUR.lights (set by a shot) or the sub-shot's `lights` = { windows, lamps, prac, key, dim, mix } (web/lib/looks.js)
function lightEvents() {
  for (const o of LAMP_OBJS) o.material.opacity = 1; CUR.dim = 0; // stateless: undo the last frame's fades
  const spec = CUR.lights || (CUR.sub && CUR.sub.s.lights); if (!spec) return;
  const st = LKS.lightState(spec, CUR.lt, wd, curLook);
  if (st.look !== curLook) { const nm = curLookName; LKS.applyRig(st.look, { scene, THREE, hemi, sun, renderer, skyMat, SKIES, stars, moon, focus: sun.target.position.clone() }); curLook = st.look; curLookName = nm; }
  if (spec.windows) { const n = windowMats.length, sp = spec.windows.stagger || 0, ord = [...windowMats].sort((x, y) => (x.userData.hx ?? 0) - (y.userData.hx ?? 0));
    ord.forEach((m, k) => { m.emissive.set(0xffc060); m.emissiveIntensity = 1.6 * (sp ? LKS.staggerLevel(spec.windows, CUR.lt, wd, curLook.windows, k, n, sp) : st.windows); }); }
  if (spec.lamps) for (const o of LAMP_OBJS) { o.visible = st.lamps > 0.02; o.material.opacity = st.lamps; }
  if (spec.prac) prac.intensity *= st.prac;
  if (spec.key) { sun.intensity *= st.key; hemi.intensity *= st.key; fill.intensity *= st.key; }
  CUR.dim = st.dim;
}
function renderFrame(t) {
  const { i, u } = stage(t);
  lightEvents();
  lifePass(); lookPass();
  if (FXS) FXS.end(camera);
  const macro = camera.position.distanceTo(_c0) < 1.4; // close-ups: the lamp's cube shadow is invisible there and costs ~0.5 s/frame
  warm.castShadow = warm.intensity > 0 && !!curLook.indoor && !macro;
  sun.castShadow = !CUR.noShadow;
  sun.visible = !(SHG.visible && camera.position.x > 400); // the shop ceiling shadows the sun completely: skip its light and shadow pass inside (same picture, ~0.6 s/frame less)
  renderer.render(scene, camera);
  ctx.filter = LKS.cssFor(curLook) + (CUR.memory ? ' sepia(0.32) saturate(1.15) brightness(1.06)' : ''); ctx.drawImage(glCanvas, 0, 0); ctx.filter = 'none';
  bloom(); grade(t, i, u);
  if (CUR.memory) { ctx.fillStyle = 'rgba(255,236,200,0.07)'; ctx.fillRect(0, 0, W, H); }
  drawCaption(t);
}

// ---------- the engine handles the demo reel (web/demo.js) and later story modules use ----------
function demoAPI() {
  return { THREE, Q, W, H, PI, clamp, lerp, ease, spr, v3, rng, hash, CUR, CH, allChars, RBX, AVMETA, G, PR, world, scene, camera, renderer,
    SHOTS, SUB, SPK, TIMING, CLIPS, S, pose, walk, walkPath, M_, wd, face2, handPos, armTo, look, setLook, setWindows, gy, place, std, addBox, tex, canvasTex,
    MV, IX, FC, LKS, CAMV2, crowd, CROWDS, buildCrowd, crowdDeps, crowdCentroid, FXS, CRUST, LOOKS,
    setCurT: x => { curT = x; }, curT: () => curT };
}
// ---------- boot ----------
async function boot() {
  const loader = new GLTFLoader();
  const names = ['house_a', 'house_b', 'house_c', 'house_d', 'townhall', 'frame', 'bed', 'nightstand', 'curtain',
    'st_hydrant', 'st_trashcan', 'st_stopsign', 'st_postbox', 'st_planter', 'st_picket_fence', 'st_gate', 'st_lamp_classic', 'st_bench_park', 'st_hedge', 'st_flowerbed', 'st_crates', 'st_bicycle',
    'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall', 'nt_bush_round', 'nt_bush_flower', 'nt_grass_tuft', 'nt_log',
    'in_rug', 'in_lamp_table', 'in_bookshelf_full', 'in_toy_box', 'in_poster', 'in_corkboard', 'in_window_frame', 'fs_torch', 'fs_picnic_table', 'fs_lantern_string', 'chair',
    'ho_shop', 'ho_shop_interior', 'ho_clock_wall', 'ho_ledger', 'ho_watch', 'ho_party', 'ho_car_cover', 'ho_dirt_pool', 'ho_slippers', 'ho_tophat'];
  await Promise.all(names.map(async n => G[n] = await loader.loadAsync(`../assets/${n}.glb`)));
  const mc = await (await fetch('../assets/rbx/meta_crowd.json')).json(), mv = await (await fetch('../assets/rbx/meta_cast_v2.json')).json();
  for (const [k, v] of Object.entries(mc)) AVMETA['av_' + k] = v;
  for (const [k, v] of Object.entries(mv)) AVMETA['av2_' + k] = v;
  try { loadClips(await (await fetch('../anims/r6.json')).json()); } catch (e) { console.warn('anims/r6.json missing: procedural walk only'); }
  const crowdFiles = [...new Set(AVN.concat(Object.values(NAMED)).map(crowdAv))];
  const rb = ['daniel', 'mom', 'friend', 'sophie'].map(a => 'av2_' + a).concat(crowdFiles, ['m_mailbox']);
  await Promise.all(rb.map(async n => RBX[n] = await loader.loadAsync(`../assets/rbx/${n}.glb`)));
  await document.fonts.load('900 40px Cap'); await document.fonts.load('700 40px Fred'); await loadFaces();
  const DEMO = Q.get('demo') ? await import('./demo.js') : null; // ?demo=1: the engine v2 demo reel (web/demo.js) instead of the story
  if (DEMO) TIMING = DEMO.timing();
  else { // the story's narration timing; until the new story is recorded, the old cut's timing keeps the old shots rendering
    let r = await fetch('../build/timing.json'); if (!r.ok) r = await fetch('../../hollow/build/timing.json'); TIMING = await r.json();
  }
  TOTAL = TIMING.total + 1.6;
  buildTown(); buildShopInside(); buildRuizRoom(); buildBedroom(); buildCast(); extraProps(); buildLampFx();
  FXS = createFX(THREE, world, { renderer });
  CRUST = FXS.crustGroup('grey', { stone: 0x85888c, edge: 0xff9a50, scale: 0.9, jag: 0.7, width: 0.18 }); // the Grey: patch sets with CRUST.add(obj)
  if (DEMO) { CAM_V2 = true; DEMO.install(demoAPI()); TOTAL = TIMING.total + 0.4; }
  buildCaptions(); buildSubs();
  if (!DEMO) { CUR.i = 12; CUR.d = 1; bakePhotos(); }
  window.EVENTS = Q.get('noev') || DEMO ? [] : buildEvents(); FLASHES = window.EVENTS.filter(e => e.id === 'sting').map(e => e.t);
  if (Q.get('lab')) window.LAB = { IX, MV, FC, LKS, CAMV2, FXS, CRUST, CROWDS, crowd, walkPath, M_, ev: s => eval(s), lookPass, THREE, S, CH, cam, look, setLook, v3, camera, renderer, scene, allChars, resetChar, walk, pose, CUR, ctx, glCanvas, CLIPS, PR, stage, SUBS, SL, BL, SH, armTo, watchPos, setWatch, G, SHG, CW, BIKE,
    setCurT: x => { curT = x; },
    frame(setup) { allChars.forEach(resetChar); setup(); lookPass(); renderer.render(scene, camera); ctx.drawImage(glCanvas, 0, 0); } };
  window.LOOKNAME = () => curLookName; window.TOTAL = TOTAL; window.renderFrame = renderFrame; window.SUBS = SUBS; window.shotStart = shotStart; window.READY = true;
  if (Q.get('t')) renderFrame(+Q.get('t'));
}

// ---------- sound-effect cues (absolute seconds), read by src/audio.py ----------
// Everything that makes a sound is ON SCREEN when it sounds (docs/FORMAT.md, shotlist SOUND RULE). A dry run of the cut at 60 Hz reads
// the sounds off what happens on screen, with a frustum check on the source:
//  - footsteps from the strides of every walker (surface by place), the slipper leaving the porch (22b)
//  - watches: a digit change inside one sub-shot = Hollow's pen tap (stamp, only when the pen is on that watch) + the LCD chirp
//    (watch_flip); Daniel's red 0 blink = watch_beep; the bedside alarm digit = watch_flip
//  - the ledger: a new spread inside a sub-shot = a page turn (or a pen scratch when Hollow ticks a name off), the flip page = page
//  - the shop bell: one strike per swing peak of PR.inBell (the clapper hits the lip), the shop door opening, the master clock's
//    minute jumps (clunk; the whole wall at 11:59), the party popper (pop), the photo flash (shutter, tripod in frame)
//  - beds, continuous across cuts and gated per frame: the wall of clocks (tick_wall: full when the wall is in frame, low when only the
//    shop interior is, muffled 'win' from the street when the lit shop window is in frame), a single clock up close (tick_one),
//    the party (party: crowd, kids, laughs), the town murmur, the ambience of the place
// Story beats keyed to WORDS go through the same frame check when they have an on-screen source (a probe); score beats (hits, stings,
// drones, the crash-zoom rush + swish) need none. Nothing here uses absolute seconds: every beat follows its word.
function buildEvents() {
  const ev = [], L = i => TIMING.timing[i], at = (i, f) => L(i).start + (L(i).end - L(i).start) * f;
  const W = (i, w, after = 0, fb = 0.5) => { const x = lineWordTime(i, w, L(i).start + after); return x === null ? at(i, fb) : x; };
  const push = (t, id, o = {}) => { if (t !== null && t >= 0 && t < TOTAL) ev.push({ t: +t.toFixed(3), id, ...o }); };
  const check = []; window.SOUND_CHECK = check;
  const beats = [], beat = (t, id, o, probe) => beats.push({ t, id, o: o || {}, probe });
  const P0 = p => () => p.clone(), WP = obj => () => obj.getWorldPosition(v3(0, 0, 0));
  const SHOPF = v3(-31, 2.2, 9.4); // the shop front from the street
  beat(W(1, 'eleven'), 'chime', { g: 0.6 }, P0(MC_AT));
  beat(W(1, 'midnight'), 'chime', { g: 0.75, low: 1 }, P0(MC_AT));
  beat(W(9, 'it'), 'door_open', { g: 0.6 }, () => v3(23, 1.5, 9.4));
  beat(W(9, 'drive'), 'swish', { g: 0.6 }, WP(PR.tarp));
  beat(W(11, 'backyard'), 'bodyfall', { g: 0.8 }, () => v3(-4.6, -1.0, 22.2));
  beat(W(14, 'benji') - 0.1, 'bike', { g: 0.7 }, WP(PR.bike));
  beat(W(16, 'throws') - 0.03, 'pop', { g: 0.8 }, () => v3(8, 2.6, 2.5)); // the popper's confetti over the faces
  beat(W(16, 'party'), 'cheer', { g: 0.9 }, () => v3(8, 2.0, 3.5));
  beat(W(16, 'party') + 0.02, 'party_horn', { g: 0.8 }, WP(PR.horn));
  beat(W(22, 'close'), 'door_close', { g: 0.8 }, () => v3(8, 1.2, 9.5));
  beat(W(53, 'one') - 0.05, 'watch_beep', { g: 0.8, ok: 1 }, () => watchPos('dan')); // the steady 1: a softer double chirp
  // midnight: every clock in the shop strikes twelve, a chorus a little out of step; each stroke plays only while the wall
  // (or, once we are outside, the shop front) is in frame; the ring of the strokes already struck carries over the cut
  { const tM = W(53, 'midnight'); for (let k = 0; k < 12; k++) beat(tM + k * 0.62, 'chime12', { k, g: 1 - 0.03 * k }, () => [MC_AT.clone(), RUIZC.clone(), SL(-2, 2, -3.4), SL(2, 2, -3.4), SHOPF.clone()]); }
  // ---------- 1. dry run ----------
  const DT = 1 / 60, _walk = walk; let walkers = [];
  walk = (id, a, b, u, t, o = {}) => { const ch = _walk(id, a, b, u, t, o); walkers.push({ id, o }); return ch; };
  const feet = {}, lastStep = {}, segs = [], wmap = {}; let mcR = { r: null, n: -1, i: -1 };
  const foot = v3(0, 0, 0), wp = v3(0, 0, 0), frustum = new THREE.Frustum(), pm = new THREE.Matrix4();
  const inView = p => (Array.isArray(p) ? p : [p]).some(q => q && frustum.containsPoint(q));
  const near = (p, d) => camera.position.distanceTo(p) < d;
  const surf = (ch, p) => { if (curLook.indoor || SHG.visible || p.x > 250) return 'wood'; if (p.y > 0.3) return 'wood'; if (p.x > -29 && p.x < -5 && p.z > -4 && p.z < 12) return 'stone'; if (p.z > 0.5 && p.z < 9.4 && p.x < 170) return 'stone'; return 'grass'; };
  const WIN = v3(-29.95, 1.9, 9.4);
  const WALLPTS = [MC_AT, RUIZC, HARTC, MOSS_HOOK, SL(-2, 2, -3.4), SL(2, 2, -3.4), SL(-1, 1.2, WALLZ + 0.1), SL(1, 1.2, WALLZ + 0.1), SL(-2.6, 3.2, WALLZ + 0.1), SL(2.6, 3.2, WALLZ + 0.1)];
  const ONECL = [RUIZC, HARTC, MOSS_HOOK, MC_AT];
  const bookKind = m => { for (const k in BOOK) if (BOOK[k] === m) return k; return ''; }; // spreads are drawn lazily: look up each time
  const st0 = { key: '' }; let ps = { ...st0 };
  let bi = 0; beats.sort((a, b) => a.t - b.t);
  for (let n = 0, t = 0; t < TOTAL; n++, t = n * DT) {
    walkers = [];
    const { i } = stage(t);
    camera.updateMatrixWorld(true); pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
    const key = i + ':' + CUR.k, same = ps.key === key && ps.n === n - 1, indoor = !!curLook.indoor || SHG.visible;
    const nr = walkers.map(w => ({ ...w, ch: CH[w.id] })).map(w => ({ ...w, dist: w.ch.g.position.distanceTo(camera.position) })).sort((a, b) => a.dist - b.dist);
    nr.forEach((w, rank) => {
      const ch = w.ch; ch.g.updateMatrixWorld(true);
      for (const leg of ['LegL', 'LegR']) {
        foot.set(0, -2, 0); ch.P[leg].localToWorld(foot); ch.g.worldToLocal(foot);
        const f = -foot.z, k = key + ':' + w.id + ':' + leg, F = feet[k];
        if (F && F.n === n - 1) {
          const df = f - F.f, mx = Math.max(F.mx, Math.abs(f)), last = lastStep[key + w.id] ?? -9;
          if (F.df > 0 && df <= 0 && f > 0.4 * mx && f > 0.03 && t - last > 0.2 && rank < 6) {
            const vis = frustum.containsPoint(ch.g.position), run = (w.o.speed || 9) >= 13, slip = CH[w.id].slip && CH[w.id].slip[0].visible;
            const g = clamp(3.2 / Math.max(0.5, w.dist), 0.06, 1) * (vis ? 1 : 0.5) * (w.o.sneak ? 0.6 : 1) * (run ? 1.25 : 1) * (slip ? 0.8 : 1);
            if (g > 0.07) { push(t, slip ? 'slipper' : 'step', { s: surf(ch, ch.g.position), g: +g.toFixed(2), run, leg: leg === 'LegL' ? 0 : 1 }); lastStep[key + w.id] = t; }
          }
          feet[k] = { f, df, n, mx };
        } else feet[k] = { f, df: 0, n, mx: 0.1 };
      }
    });
    // watches: a digit change inside the same sub-shot, heard only when that watch is in frame (and near enough to read)
    for (const ch of allChars) {
      if (!ch.scr || !ch.g.visible) continue;
      const k = key + ':' + ch.id, m = ch.scr.map, prev = wmap[k];
      if (prev && prev.n === n - 1 && prev.m !== m) {
        const p = watchPos(ch.id), d = camera.position.distanceTo(p), vis = frustum.containsPoint(p) && d < 9, g = clamp(2.2 / Math.max(0.6, d), 0.25, 1);
        if (ch.id === 'dan') { // the blink: a beep on every red 0
          const red = m === WT('0', true); check.push({ t: +t.toFixed(2), i, what: 'beep', vis });
          if (red && vis) push(t, 'watch_beep', { g: +g.toFixed(2) });
        } else {
          PR.pen.updateMatrixWorld(true); const pen_ = PR.pen.visible && PR.pen.getWorldPosition(wp).distanceTo(p) < 0.45;
          check.push({ t: +t.toFixed(2), i, what: 'flip ' + ch.id + (pen_ ? ' +pen' : ''), vis });
          if (vis) { if (pen_) push(t - 0.05, 'stamp', { g: +g.toFixed(2) }); push(t, 'watch_flip', { g: +g.toFixed(2) }); }
        }
      }
      wmap[k] = { n, m };
    }
    // the bedside alarm clock's digits (22a)
    if (same && ps.alarm && PR.alarm.material !== ps.alarm && inView(PR.alarm.getWorldPosition(wp))) push(t, 'watch_flip', { g: 0.7, alarm: 1 });
    // the ledger: a new spread (page turn, or the pen ticking a name off), the flip page, the cover shutting
    if (PR.ledger.visible && SHG.visible) {
      const kind = bookKind(PR.pageMat.map), lp = PR.ledger.getWorldPosition(wp).clone(), lv = near(lp, 9) && inView([lp, ...[[-0.22, -0.3], [0.22, -0.3], [-0.22, 0.3], [0.22, 0.3]].map(([x, z]) => lp.clone().add(v3(x, 0.02, z)))]);
      const fr = PR.flipPage.visible ? PR.flipPage.rotation.z : null, cov = PR.ledgerCover ? PR.ledgerCover.rotation.z : 0;
      if (same && lv) {
        const lg = +clamp(3 / camera.position.distanceTo(lp), 0.35, 1).toFixed(2);
        if (fr !== null && (ps.flip === null || fr > ps.flip + 0.5)) push(t, 'page', { g: lg }); // a new page lifts
        else if (ps.kind && kind !== ps.kind && fr === null) { const tickOff = /^y11_\d+$/.test(kind) && /^y11_\d+$/.test(ps.kind); push(t, tickOff ? 'scratch' : 'page', { g: lg }); }
        if (cov < -2.9 && ps.cov > -2.9) push(t, 'book_shut', { g: 0.7 });
      }
      ps.kind = kind; ps.flip = fr; ps.cov = cov;
    } else { ps.kind = ''; ps.flip = null; ps.cov = 0; }
    // the shop bell: the clapper hits the lip at every swing peak; the shop door starting to open
    if (SHG.visible && PR.inBell) {
      const r = PR.inBell.rotation.x, v = same && ps.bell !== undefined ? r - ps.bell : 0;
      if (same && ps.bv !== undefined && Math.sign(v) !== Math.sign(ps.bv) && ps.bv !== 0 && Math.abs(r) > 0.05) {
        const vis = inView(IBELL) && near(IBELL, 9); check.push({ t: +t.toFixed(2), i, what: 'shop_bell ' + Math.abs(r).toFixed(2), vis });
        if (vis) push(t, 'shop_bell', { g: +clamp(Math.abs(r) / 0.6, 0.12, 1).toFixed(2), damp: Math.abs(r) < 0.15 ? 1 : 0 });
      }
      ps.bell = r; ps.bv = v;
      const dr = PR.inDoor ? PR.inDoor.rotation.y : 0;
      if (same && ps.door !== undefined && dr - ps.door > 0.004 && !(ps.dv > 0.004) && t - (ps.doorT ?? -9) > 1.5) { const vis = inView(IDOOR.clone().setY(1.2)); check.push({ t: +t.toFixed(2), i, what: 'shop door', vis }); ps.doorT = t; if (vis) push(t, 'door_open', { g: 0.7 }); }
      ps.dv = same && ps.door !== undefined ? dr - ps.door : 0; ps.door = dr;
    } else { ps.bell = undefined; ps.bv = undefined; ps.door = undefined; ps.dv = 0; }
    // the master clock: a minute jump inside a shot = the clunk (MC in frame); at 11:59 every clock on the wall jumps with it
    if (SHG.visible) {
      const r = PR.mc.mh.rotation.z;
      if (mcR.n === n - 1 && mcR.i === i && mcR.still && Math.abs(r - mcR.r) > 1e-4) { PR.mc.getWorldPosition(wp); const vis = frustum.containsPoint(wp); check.push({ t: +t.toFixed(2), i, what: 'clunk', vis }); if (vis) push(t, 'clunk', { g: 0.8, n: i === 44 ? 12 : 1 }); }
      mcR = { r, n, i, still: mcR.n === n - 1 && Math.abs(r - mcR.r) < 1e-5 };
    }
    // the party popper's confetti, the photo flash (tripod in frame), the slipper leaving the porch
    const fl = PR.flash.material.color.r > 2; if (same && fl && !ps.fl) { const vis = PR.tripod.visible && inView(PR.flash.getWorldPosition(wp)); check.push({ t: +t.toFixed(2), i, what: 'shutter', vis }); if (vis) push(t, 'shutter', { g: 0.8 }); }
    if (PR.slipHeel.visible) { const sp = PR.slipHeel.position.clone(); if (same && ps.slip && sp.distanceTo(ps.slip) > 0 && (ps.slipLast === undefined || sp.distanceTo(ps.slipLast) > 0.22) && t - (ps.slipT ?? -9) > 0.22 && inView(sp)) { push(t, 'slipper', { g: 0.55 }); ps.slipLast = sp; ps.slipT = t; } ps.slip = sp; } else { ps.slip = null; ps.slipLast = undefined; }
    ps.conf = PR.confetti.visible; ps.fl = fl; ps.alarm = PR.alarm.material; ps.key = key; ps.n = n;
    while (bi < beats.length && beats[bi].t < t + DT) {
      const b = beats[bi++]; if (b.t < t - DT) continue;
      const p = b.probe ? b.probe() : null, vis = !p || inView(p); check.push({ t: +b.t.toFixed(2), i, what: b.id, vis });
      if (vis) push(b.t, b.id, { ...b.o, ...(b.id === 'chime12' && !SHG.visible ? { muffled: 1 } : {}) });
    }
    // beds: what this frame shows
    let crowd = 0; for (const ch of allChars) if (ch.g.userData.active) crowd++;
    const amb = SHG.visible ? 'shop' : indoor ? (curLook.night ? 'room_night' : 'day') : ({ morning: 'day', office: 'day', hope: 'day', cold: 'day', interiorDay: 'day', suspense: 'night', interior: 'room_night', indoor: 'room_night' })[curLookName] || curLookName;
    const wallIn = SHG.visible && WALLPTS.some(q => frustum.containsPoint(q));
    const one = SHG.visible && ONECL.some(q => frustum.containsPoint(q) && near(q, 1.9));
    const winD = !SHG.visible && curLook.night && !curLook.indoor && PR.lanternHalo.visible && frustum.containsPoint(WIN) ? camera.position.distanceTo(WIN) : 99;
    const partyIn = PR.party.visible && !curLook.night && crowd >= 6;
    const sg = { amb, crowd: partyIn ? 'party' : !curLook.night && crowd >= 10 ? 'town' : '', tick: wallIn ? 'wall' : SHG.visible ? 'room' : winD < 16 ? 'win' : winD < 45 ? 'winfar' : '', one: one ? 'one' : '' };
    const cur = segs[segs.length - 1];
    if (cur && ['amb', 'crowd', 'tick', 'one'].every(k => cur[k] === sg[k])) cur.e = t + DT; else segs.push({ ...sg, s: t, e: t + DT });
  }
  walk = _walk;
  const bed = (field, val, id, extra = {}) => {
    let run = null; const out = () => push(run.s, id, { dur: +(run.e - run.s).toFixed(3), ...extra });
    for (const s of segs) { const v = s[field], ok = val === undefined ? !!v : v === val;
      if (ok && run && Math.abs(run.e - s.s) < 0.02) run.e = s.e; else if (ok) { if (run) out(); run = { s: s.s, e: s.e }; } }
    if (run) out();
  };
  for (const a of ['day', 'night', 'dusk', 'fog', 'room_night', 'shop']) bed('amb', a, 'amb', { kind: a });
  bed('crowd', 'town', 'murmur', { kind: 'town' }); bed('crowd', 'party', 'party');
  bed('tick', 'wall', 'tick_wall', { g: 1 }); bed('tick', 'room', 'tick_wall', { g: 0.3 }); bed('tick', 'win', 'tick_wall', { g: 0.45, muffled: 1 }); bed('tick', 'winfar', 'tick_wall', { g: 0.2, muffled: 1 }); bed('one', 'one', 'tick_one');
  // ---------- 2. score beats on words ----------
  for (const [k, list] of Object.entries(SUBS)) for (const o of list) if (o.s.crash) { const tc = shotStart(+k) + o.tc; push(tc - 0.12, 'zoom'); push(tc - 0.05, 'swish', { g: 0.5 }); }
  push(0.02, 'boom', { g: 0.45 });
  push(W(3, 'last'), 'sting', { g: 0.6 }); push(W(4, 'become'), 'whoosh', { g: 0.6 }); push(W(4, 'do'), 'hit', { g: 0.4 });
  push(W(8, 'mr'), 'whoosh', { g: 0.3 });
  push(W(11, 'dirt'), 'hit', { g: 0.3 });
  push(W(20, 'empty'), 'hit', { g: 0.35 });
  push(W(21, 'twelfth'), 'hit', { g: 0.35 });
  push(W(27, 'name'), 'sting', { g: 0.5 });
  push(W(27, 'name'), 'drone', { dur: +(L(35).end + 0.4 - W(27, 'name')).toFixed(3), g: 0.8 }); // the reveal: a low drone under the ledger
  push(W(33, 'me'), 'boom', { g: 0.4 });
  push(W(36, 'never'), 'hit', { g: 0.5 });
  push(W(41, 'nobody'), 'drone', { dur: 1.2 });
  push(W(43, 'name'), 'sting', { g: 0.45 });
  push(W(44, 'blinking'), 'drone', { dur: +(L(47).end - W(44, 'blinking')).toFixed(3) });
  push(W(47, 'smiled'), 'sting', { g: 0.6 });
  push(W(49, 'benji'), 'gasp', { g: 0.45 });
  push(W(53, 'again'), 'swell', { g: 0.45 });
  push(W(55, 'me'), 'swell', { g: 0.35 });
  push(W(56, 'thirteen'), 'boom', { g: 0.55 });
  [[0, L(4).end + 0.3]].forEach(([a, b]) => push(a, 'drone', { dur: +(b - a).toFixed(3) }));
  // the music steps back from "Then nobody" to the midnight strike so the ticking and the blink carry it (shotlist 7)
  push(L(41).start, 'mduck', { dur: +(W(53, 'midnight') - L(41).start).toFixed(3), db: -8 });
  return ev.sort((a, b) => a.t - b.t);
}
boot();
