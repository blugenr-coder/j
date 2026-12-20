// "In this town" engine (video #4 "The Golden Ticket"): three.js animation engine. Story layer: web/story/*.js (docs/gt_scaffold.md).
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
// FIX_PLAN B4: snap() is a TWEEN now (quadOut over 0.9 / f s: f 6 = 0.15 s), no overshoot; spr() / pop() stay for props and FX
const snap = (u, a, f = 6) => MV.tw((u - a) * CUR.d, 0, 0.9 / f, 'quadOut');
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
// Future/Realistic look (FIX_PLAN C2): a PMREM room environment gives plastic sheen and soft corner fill. Its level is set per
// look (looks.js env, applyRig -> scene.environmentIntensity, 0.04-0.32). Metal stays 0 (looks.js normalizeMaterials).
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const ENV_MAP = (() => { const pm = new THREE.PMREMGenerator(renderer); const t = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); return t; })();
scene.environment = Q.get('noenv') ? null : ENV_MAP; scene.environmentIntensity = LKS.ENV_DEFAULT; // ?noenv=1 / ?nonorm=1: A/B switches for QA
const camera = new THREE.PerspectiveCamera(CAMV2.FOV, W / H, 0.1, 900); // the Roblox lens, 70 deg vertical (FIX_PLAN A1)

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
  // the face lives in the head texture: keep the environment's sheen off it (the decal stays ink-black and crisp)
  for (const ch of allChars) { const m = ch.P && ch.P.HeadMesh && ch.P.HeadMesh.material; if (m && m.envMap !== ENV_MAP) { m.envMap = ENV_MAP; m.envMapIntensity = 0; m.needsUpdate = true; } }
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
const PR = {}; // story / engine props by name (steam ...)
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
// every loaded GLB goes through the material normaliser once (looks.js normalizeMaterials, FIX_PLAN C1): metal 0, bright
// plastic gold / silver, opaque glass, backface culling, no shadows from Beam* / Glow*. The first place() does all of G, so props
// cloned elsewhere (gt_cast dress-up, crowd props) share the fixed materials too.
let NORM_ALL = false;
function normAsset(name) {
  if (!NORM_ALL) { NORM_ALL = true; for (const k in G) normAsset(k); }
  const a = G[name]; if (!a || a.__norm || Q.get('nonorm')) return; a.__norm = true; LKS.normalizeMaterials(a.scene, THREE, { name });
}
function place(name, pos, ry = 0, s = 1, recolor = null, o = {}) {
  normAsset(name);
  const ob = (G[name] || RBX[name]).scene.clone(true);
  if (name === 'm_pine') ob.traverse(n => { if (n.isMesh) { const c = n.material.color; if (c.r > 0.75 && c.g > 0.75 && c.b > 0.75) { n.material = n.material.clone(); n.material.color.setHex(0x3f7a3a); } } });
  ob.position.copy(pos); ob.rotation.set(o.rx || 0, ry, o.rz || 0); ob.scale.setScalar(s); if (o.sx) ob.scale.x *= o.sx;
  const cast = o.shadow ?? (assetH(name) * s > 1.1);
  ob.traverse(n => {
    if (!n.isMesh) return; n.castShadow = cast && !n.userData.noShadow; n.receiveShadow = !n.userData.noShadow;
    const nm = n.material.name;
    if (o.clone || nm === 'Window' || (recolor && recolor[nm]) || o.tint) n.material = n.material.clone();
    if (recolor && recolor[nm]) n.material.color.set(recolor[nm]);
    if (o.tint && nm === o.tint[0]) n.material.color.multiply(new THREE.Color(o.tint[1]));
    if (nm === 'Window') n.material.userData.hx = pos.x + pos.z * 0.01;
    if (GLOWS(n.material) || /_glass|_neon/.test(n.name)) { if (!windowMats.includes(n.material)) windowMats.push(n.material); }
  });
  (o.parent || world).add(ob); if (LAMP_FX[name]) LAMPS.push({ ob, name, parent: o.parent || world });
  if (o.clear && Q.get('lab')) clearReg(name, ob, o.clear);
  return ob;
}
// ---------- placement sanity (FIX_PLAN C6, lab only, never at render time) ----------
// place(..., { clear: true | metres }) registers the asset; it warns at once when its box overlaps an earlier clear-checked
// asset by more than 5 cm on every axis, and clearCheck(t) (window.CLEARCHECK in the lab) warns for every visible character
// whose body box (feet to head, 0.25 u round the root) sinks > 5 cm into a registered asset at the current frame.
const CLEAR = [];
function overlapDepth(a, b) { return Math.min(a.max.x - b.min.x, b.max.x - a.min.x, a.max.y - b.min.y, b.max.y - a.min.y, a.max.z - b.min.z, b.max.z - a.min.z); }
function clearReg(name, ob, pad) {
  ob.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(ob), tol = typeof pad === 'number' ? pad : 0.05;
  for (const c of CLEAR) { const d = overlapDepth(box, c.box); if (d > tol) console.warn(`[clear] ${name} overlaps ${c.name} by ${(d * 100).toFixed(0)} cm`, box.getCenter(v3(0, 0, 0)).toArray().map(v => +v.toFixed(2))); }
  CLEAR.push({ name, ob, box, tol });
  if (!window.CLEARCHECK) window.CLEARCHECK = clearCheck;
}
function clearCheck(t = null) {
  const out = [], cb = new THREE.Box3(), c = v3(0, 0, 0);
  for (const ch of allChars) {
    if (!ch.g.visible) continue; ch.g.getWorldPosition(c);
    cb.min.set(c.x - 0.25, c.y + 0.1, c.z - 0.25); cb.max.set(c.x + 0.25, c.y + 2.28 * (ch.sc / AV_SCALE), c.z + 0.25);
    for (const a of CLEAR) { if (!a.ob.visible) continue; const d = overlapDepth(cb, a.box); if (d > a.tol) out.push({ t, char: ch.id, asset: a.name, cm: Math.round(d * 100) }); }
  }
  for (const w of out) console.warn(`[clear] t=${w.t ?? '?'} ${w.char} inside ${w.asset} by ${w.cm} cm`);
  return out;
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
// ground height: set by whoever builds the world (the story's common.js, or the demo's legacy town: 0.16 kerbs at z 1.3 / 6.7)
let GY = (x, z) => 0;
const gy = (x, z) => GY(x, z);
const setGround = f => { GY = f; };
// one hand-typed prop: P('st_trashcan', x, z, ry, s, opts) sits on the ground at (x, z); opts.y overrides the height
function P(name, x, z, ry = 0, s = 1, o = {}) { return place(name, v3(x, o.y ?? gy(x, z), z), ry, s, o.rc || null, o); }
// many copies of a small prop as instanced meshes (still hand-placed: every entry is typed in): [x, z, ry, s, y?]
function inst(name, list, o = {}) {
  normAsset(name);
  const src = G[name].scene; src.updateMatrixWorld(true);
  const M = new THREE.Matrix4(), Mp = new THREE.Matrix4(), Qt = new THREE.Quaternion(), g = new THREE.Group();
  src.traverse(n => {
    if (!n.isMesh) return;
    const im = new THREE.InstancedMesh(n.geometry, n.material, list.length);
    list.forEach((e, i) => { Qt.setFromEuler(new THREE.Euler(e[5] || 0, e[2] || 0, e[6] || 0)); Mp.compose(v3(e[0], e[4] ?? gy(e[0], e[1]), e[1]), Qt, v3(e[3] || 1, e[3] || 1, e[3] || 1)); im.setMatrixAt(i, M.multiplyMatrices(Mp, n.matrixWorld)); });
    im.castShadow = !!o.shadow && !n.userData.noShadow; im.receiveShadow = true; g.add(im);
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
// XFADE (0.1 s, Roblox's Animate fadeTime) from whatever was playing (null = back to the base idle / walk). o: { w, s (amplitude), rate, off (clip time at t0),
// upper (arms + head only: layered over the walk), only: [joints], loop, hold, sync }
const XFADE = 0.1;
function actLayer(B, ch, list, t) {
  let k = -1; for (let i = 0; i < list.length; i++) if (list[i][0] <= t) k = i;
  if (k < 0) return;
  const run = (i, w) => {
    const [t0, name, o = {}] = list[i], c = CLIPS[name]; if (!c || w <= 0) return;
    const x = clipTime(c, (t - t0) * (o.rate || 1) + (o.off || 0), o, ch);
    clip(B, name, x, w * (o.w ?? 1), o.s ?? 1, o.upper ? (o.upper === 'T' ? UPPER_T : UPPER) : (o.only || null));
  };
  const f = clamp((t - list[k][0]) / XFADE); // linear cross-fade, like AnimationTrack:Play(fadeTime)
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
// pose-to-pose: blend a joint toward an absolute rotation (w is a tween weight, MV.tw(); clamped to 1: no overshoot)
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
//   FIX_PLAN B: v (the authored ground speed with walk / dist, u/s: sets the skate factor), moving (0..1: < 0.05 = stood still,
//   the legs go to idle), glance (opt-in idle head glances, 0 by default)
// Sets ch.verb ('walk' | 'run' | 'kneel' | 'fall' | 'hug' | 'push' | 'gesture' | 'jump' | null, read by the camera lint) and
// ch._posed (a clip, move, interaction or arm pose is held: the life layer leaves the body alone).
function pose(ch, p) {
  const P = ch.P, B = ch.B, t = p.t || 0, tt = t * ch.rate + ch.ph * 17, g = ch.g;
  for (const k of JK) { B[k].q.identity(); B[k].p.set(0, 0, 0); }
  const crowd = /^[cpr]\d/.test(ch.id);
  ch._walk = p.walk !== undefined && !p.sit && !p.lie; ch._lie = !!p.lie; ch.verb = null; ch._cyc = undefined;
  const busyR = p.hold || p.reach || p.point || p.waveR || p.armsUp || p.ring || p.knock || p.scared || p.cower || p.fall || p.climb || p.cheer || p.clap;
  const busyL = p.reach || p.waveL || p.armsUp || p.scared || p.cower || p.fall || p.climb || p.cheer || p.clap || (p.hold && !p.talk);
  let glance = p.glance || 0; // B3: no idle head glances unless a shot asks for them
  ch._posed = !!(busyR || busyL || p.act || p.emote || p.mv || p.ix || p.sit || p.lie || p.talk);
  // --- base layer: locomotion or idle ---
  if (p.lie) {
    aim(B, 'ArmL', 0.05, 0, -0.08); aim(B, 'ArmR', 0.05, 0, 0.08);
    rot(B, 'LegL', 0, 0, -0.04); rot(B, 'LegR', 0, 0, 0.05);
  } else if (p.sit) {
    clip(B, 'sit', tt);
  } else if (p.climb) {
    clip(B, 'climb', tt * 0.8); glance = 0;
  } else if (p.walk !== undefined && (p.moving ?? 1) >= 0.05 && !(p.dist !== undefined && p.dist <= 0 && !p.walk)) {
    // real R6 locomotion clips at the Roblox cadence (MV.cadence: clip rate = max(v, ROBLOX_SPEED) / (sc * 14.5); the feet
    // skate when a shot moves slower than Roblox). With p.dist (ground covered) the phase follows the ground; p.v is the
    // authored speed (default 1.6 u/s, the old stories' typical speed). Without dist, p.walk is a phase in radians.
    const run = p.run || p.amp > 1, s = (p.amp ?? 0.75) / 0.75, c = CLIPS[p.sneak && CLIPS.sneak ? 'sneak' : 'walk'];
    let cyc;
    if (p.dist !== undefined) cyc = MV.cadence({ dist: p.dist, v: p.v ?? clamp(p.dist / Math.max(t, 0.5), 1.1, 9), sc: ch.sc, len: CLIPS.walk ? CLIPS.walk.len : 0.667, gait: run ? 'run' : 'walk', ph: ch.ph });
    else cyc = p.walk * ch.rate / (2 * PI);
    const mw = clamp(p.moving ?? 1);
    if (mw < 1) clip(B, 'idle', t);
    if (c && !run) clip(B, c === CLIPS.sneak ? 'sneak' : 'walk', cyc * c.len, mw, s);
    else if (c) { clip(B, 'walk', cyc * c.len, mw, 0.8, ['LegL', 'LegR', 'Torso', 'Head']); clip(B, 'walk', cyc * c.len, mw, 1.0, ['ArmL', 'ArmR']); rot(B, 'ArmL', 0.15 * mw); rot(B, 'ArmR', 0.15 * mw); rot(B, 'Torso', -0.15 * mw); }
    else { const a = 0.75 * s * mw, w = Math.sin(cyc * 2 * PI); rot(B, 'LegL', -w * a); rot(B, 'LegR', w * a); rot(B, 'ArmL', w * a); rot(B, 'ArmR', -w * a); }
    if (p.sad) { clip(B, 'sadwalk', t * 0.9 + ch.ph * 4, 0.85, 1, UPPER_T); rot(B, 'Head', 0.12); } // slumped arms + head over the walking legs
    if (run) g.position.y += Math.abs(Math.cos(cyc * 2 * PI)) * 0.04 * mw;
    ch.verb = run ? 'run' : 'walk'; ch._posed = true; ch._cyc = cyc;
  } else {
    clip(B, 'idle', t + ch.ph * 7); // the R6 idle clip is the only idle (it is nearly a statue); breathing comes from the life layer
    if (crowd) { // crowd members get one of a few still stances so nobody is a copy
      const st = ch.style;
      if (st === 1) { rot(B, 'ArmL', 0.42, 0, 0.12); rot(B, 'ArmR', 0.42, 0, -0.12); } // hands together in front
      if (st === 2) { rot(B, 'Torso', 0.05, 0.12); rot(B, 'Head', 0, 0, 0.14); } // leaning back, head tilted
      if (st === 4) { rot(B, 'ArmR', 0.3, 0, 0.15); rot(B, 'LegR', -0.12, 0, 0.06); } // one foot out
      if (st === 5) { rot(B, 'Torso', -0.06); rot(B, 'Head', -0.1); } // slouched
    }
  }
  // --- acting layer: real R6 clips on a per-character timeline (cross-faded), then emote shorthands ---
  if (p.act) actLayer(B, ch, p.act, t);
  if (p.emote) actLayer(B, ch, [[p.et || 0, p.emote, p.eo || {}]], t);
  // --- idle glances (opt in with p.glance): every few seconds the head SNAPS (1 frame) to a new small angle and holds ---
  if (glance > 0) {
    const per = 2.4 + 2.2 * ch.ph, x = t * ch.rate + ch.ph * per * 3, n = Math.floor(x / per);
    const y = (hash(n, ch.hs) > 0.42 ? (hash(n + 0.5, ch.hs) - 0.5) * 0.8 : 0) * glance;
    rot(B, 'Head', 0, clamp(y, -0.4, 0.4), 0);
  }
  if (p.look) { // nervous look-around: the head snaps to a new side every 0.35-0.8 s (v4: 1 frame), the chest follows a little
    const l = p.look === true ? 1 : p.look, m = MV.lookAround(t, { seed: ch.hs + (p.lookPh ? 7 : 0), amp: l * (p.lookSgn || 1), body: 0.25 });
    for (const [k, x, y, z] of m.rot) rot(B, k, x, y, z);
  }
  // --- talking (legacy p.talk): mouth flaps on the quoted words and ONE gesture per quoted stretch, tweened in over 0.2 s
  //     and held for the stretch (no per-word nods: B6) ---
  if (p.talk) {
    const tk = p.talk === true ? 1 : p.talk, W = lineWords(), T = curT, QW = quoteWords(CUR.i);
    let mouth = false; ch._talked = true;
    for (let j = 0; j < W.length; j++) {
      if (!QW[j]) continue; // in a line with quotes only the quoted words are spoken (not "Mom said")
      const w = W[j], e = Math.max(w.e, w.s + 0.12);
      if (T >= w.s && T < e + 0.04) mouth = ((T - w.s) * 4.5) % 1 < 0.55; // 4.5 Hz flaps (v4)
      if (j > 0 && QW[j - 1]) continue; // the gesture: once, on the first word of each quoted stretch
      let j1 = j; while (j1 + 1 < W.length && QW[j1 + 1]) j1++;
      const gw = MV.twIO(T, w.s - 0.1, W[j1].e + 0.25, 0.2, 0.2) * tk * (p.calm ? 0 : 1), kind = Math.floor(hash(j, ch.hs + 4) * 4);
      if (gw <= 0) continue;
      if (kind === 0 && !busyR) aim(B, 'ArmR', 1.05, 0, 0.22, gw);
      else if (kind === 1 && !busyL) aim(B, 'ArmL', 0.95, 0, -0.25, gw);
      else if (kind === 2 && !busyL && !busyR) { aim(B, 'ArmL', 0.8, 0, -0.25, gw); aim(B, 'ArmR', 0.8, 0, 0.25, gw); }
      else if (!busyR) aim(B, 'ArmR', 1.5, 0, 0.12, gw);
    }
    ch._mouth = mouth; if (!ch.verb) ch.verb = 'gesture';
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
  if (p.armsUp) { const w = Math.min(p.armsUp, 1); aim(B, 'ArmL', -0.15, 0, -2.5 * w, w * 3); aim(B, 'ArmR', -0.15, 0, 2.5 * w, w * 3); rot(B, 'Torso', 0.05 * w); rot(B, 'Head', 0.15 * w); }
  if (p.ring) { aim(B, 'ArmR', RING_AX + Math.sin(t * 22) * 0.28, 0, 0.16); rot(B, 'Torso', -0.04, 0.05 * Math.sin(t * 22), 0.03 * Math.sin(t * 22)); rot(B, 'Head', -0.12); } // shaken out in front of him, at chest height
  if (p.knock) { aim(B, 'ArmR', 1.75 - Math.max(0, Math.sin(t * 9)) * 0.5, 0, 0.1); }
  if (p.cheer) { // the up-pump of the R6 cheer clip looped with a 0.5 s period (ref v2 131 s), the phase loosely shared (+-0.1 s)
    const c = typeof p.cheer === 'number' ? p.cheer : 1, u = (((t + 0.2 * ch.ph) / 0.5) % 1 + 1) % 1, tri = 1 - Math.abs(2 * u - 1);
    clip(B, 'cheer', lerp(CHEER_PUMP[0], CHEER_PUMP[1], tri), c);
    ch.verb = 'gesture';
  }
  if (p.clap) clip(B, 'clap', tt * 1.4, typeof p.clap === 'number' ? p.clap : 1);
  // --- fear: hands up in front of the face, leaning away, trembling ---
  const sc = p.scared === true || p.cower ? 1 : (p.scared || 0);
  if (sc) {
    aim(B, 'ArmL', 1.95, 0, 0.42, sc * 2); aim(B, 'ArmR', 2.05, 0, -0.42, sc * 2);
    rot(B, 'Torso', 0.1 * sc); rot(B, 'Head', -0.12 * sc);
    rot(B, 'LegL', 0, 0, -0.07 * sc); rot(B, 'LegR', 0, 0, 0.07 * sc); // a held cower (no tremble layer: B6)
  }
  if (p.fall) { const f = p.fall; clip(B, 'fall', tt, Math.min(1, f * 2)); rot(B, 'Torso', -0.5 * f); rot(B, 'Head', 0.3 * f); ch.verb = 'fall'; }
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
    if (m.verb && (m.w ?? 1) > 0.05 && ch.verb !== 'run') ch.verb = m.verb;
    if (m.cyc !== undefined && m.verb) ch._cyc = m.cyc;
    if (m.face && !p.face && !ch._fs) ch.setFace(FC.faceKey(m.face)); // the move's face snaps on its beat; an authored face / faces timeline wins
    if (m.mouth) ch.faceVar('m');                                       // mouth-open flap (no-op when the face has no variant)
  }
  if (p.ix) { applyIX(ch, B, p.ix); if (p.ix.verb) ch.verb = p.ix.verb; } // two-person interactions (lib/interact.js): the plan overrides only the joints it names
  if (!ch.verb && (p.point || p.reach || p.waveR || p.waveL || p.armsUp || p.knock || p.clap)) ch.verb = 'gesture';
  // --- authored head direction on top ---
  if (p.headX || p.headY) rot(B, 'Head', -(p.headX || 0), p.headY || 0, 0);
  // --- write the pose ---
  for (const k of JK) { P[k].quaternion.copy(B[k].q); P[k].position.copy(ch.base[k]).add(B[k].p); }
  if (p.lie) g.rotation.set(-PI / 2, g.rotation.y + PI, 0); // on the back, head toward -Z (the pillow), face up
  // blink now and then (normal faces only)
  if (p.lookAt) ch._lk = { to: p.lookAt, w: p.lookW ?? 1 };
}
// the up-pump of the R6 cheer clip (clip seconds) that p.cheer loops with a 0.5 s period
const CHEER_PUMP = [0.5, 0.66]; // crouched with the arms low (0.50) -> both arms straight up (0.66)
// heads that look at the camera or at the nearest person: resolved after the shot has placed the camera.
// FIX_PLAN B3: the head stays locked to the torso. Yaw is clamped to +-0.45 rad (L.max), pitch to +-0.3; the rest of the turn
// goes to the WHOLE BODY (the root yaw, weighted by lookW, so a lookW tween is a body-turn tween) unless the character is
// walking / running (it keeps its heading). A target behind the torso plane (|yaw| > 90 degrees) is never looked at.
// Then the prop weld (B7): every prop registered with MV.weld() this frame is put on its hand, after all poses.
const _v = v3(0, 0, 0), _v2 = v3(0, 0, 0);
const LOOK_YAW = 0.45, LOOK_PITCH = 0.3;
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
    if (!to || !to.isVector3) continue;
    ch.g.updateMatrixWorld(true); ch.P.Head.getWorldPosition(_v);
    // the direction in the TORSO's frame (the head turns relative to the torso, not the root)
    const tq = ch.P.Torso.getWorldQuaternion(_q), d = _v.subVectors(to, _v).applyQuaternion(tq.invert());
    const yaw = Math.atan2(-d.x, -d.z), w = clamp(L.w);
    if (Math.abs(yaw) > PI / 2 || w <= 0) continue; // behind the torso plane: never
    const mx = L.max ?? LOOK_YAW, hy = clamp(yaw, -mx, mx), pit = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -LOOK_PITCH, LOOK_PITCH);
    const moving = ch.verb === 'walk' || ch.verb === 'run' || L.noBody;
    if (!moving && !ch._lie && Math.abs(yaw) > mx + 0.02) { ch.g.rotation.y += (yaw - hy) * w; ch.g.updateMatrixWorld(true); } // turn the body
    ch.P.Head.quaternion.slerp(_q.setFromEuler(_e.set(pit, hy, 0)), w);
  }
  // B3 hard limit: whatever a shot authored, the head never turns more than LOOK_YAW + 0.05 from the torso (a body turn is the
  // shot's job); skipped near a 90 degree pitch, where yaw is undefined
  for (const ch of allChars) {
    if (!ch.g.userData.active) continue; const hq = ch.P.Head.quaternion; _eh.setFromQuaternion(hq, 'YXZ');
    const lim = LOOK_YAW + 0.05; if (Math.abs(_eh.y) > lim && Math.abs(_eh.x) < 1.2) { _eh.y = clamp(_eh.y, -lim, lim); hq.setFromEuler(_eh); }
  }
  weldPass();
  if (Q.get('lab') && !window.ANIMLAB) window.ANIMLAB = { CH, allChars, CLIPS, MV, camera, THREE, CUR, CROWDS, welds: LAST_WELDS, // src/lint_anim.js
    poseAt: t => { stage(t); lifePass(); lookPass(); return curT; } };
}
// the R6 arm centre in its joint node's local space (studs), measured from the rig (the grip is 1 stud below it)
const ARM_C = { R: [0.5, -0.5, 0], L: [-0.5, -0.5, 0] }; // the arm block spans x 0..1 (R), y -1.5..0.5 in joint space
// the prop weld (interface 1): MV.weld(ob, id, side, o) from the story this frame -> the prop's `Grip` empty (else its bbox
// centre) on the R6 grip of that arm, (0, -1, 0) studs from the arm centre in arm space, the prop's +Y up the forearm.
// o: { flip (the prop points away from the arm: a raised ticket), ry (a twist about the forearm), s (scale), off: [x, y, z]
// (arm-space studs added to the grip) }. A held prop is NEVER placed in world space.
const _wq = new THREE.Quaternion(), _wq2 = new THREE.Quaternion(), _wv = v3(0, 0, 0), _wflip = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), PI);
function gripPos(id, side = 'R', out = v3(0, 0, 0), off = null) {
  const ch = CH[id], J = ch.P['Arm' + side]; ch.g.updateMatrixWorld(true);
  const c = ARM_C[side]; return J.localToWorld(out.set(c[0] + (off ? off[0] : 0), c[1] - 1 + (off ? off[1] : 0), c[2] + (off ? off[2] : 0)));
}
const _eh = new THREE.Euler(0, 0, 0, 'YXZ'); // lookPass's head limit
const LAST_WELDS = []; // the last frame's welds with their errors (lab / lint): { id, side, name, pre (u: where the story had put it), post }
function weldPass() {
  const L = MV.weldList(); LAST_WELDS.length = 0; if (!L.length) return;
  for (const w of L) {
    const ch = CH[w.id], ob = w.ob; if (!ch || !ob || !ch.g.userData.active) continue;
    ob.visible = true; ch.g.updateMatrixWorld(true); ob.updateMatrixWorld(true);
    const g0 = ob.getObjectByName('Grip'), pre = (g0 ? g0.getWorldPosition(v3(0, 0, 0)) : _db.setFromObject(ob).getCenter(v3(0, 0, 0))).distanceTo(gripPos(w.id, w.side, v3(0, 0, 0), w.o.off));
    ch.P['Arm' + w.side].getWorldQuaternion(_wq); if (w.o.flip) _wq.multiply(_wflip); if (w.o.ry) _wq.multiply(_wq2.setFromAxisAngle(v3(0, 1, 0), w.o.ry));
    if (ob.parent && ob.parent !== scene) { ob.parent.getWorldQuaternion(_wq2).invert(); _wq.premultiply(_wq2); }
    ob.quaternion.copy(_wq); if (w.o.s) ob.scale.setScalar(w.o.s);
    const gp = gripPos(w.id, w.side, v3(0, 0, 0), w.o.off); if (ob.parent) ob.parent.worldToLocal(gp);
    ob.position.copy(gp); ob.updateMatrixWorld(true);
    // put the Grip empty (or the bbox centre) on the grip point
    const g = ob.getObjectByName('Grip'); let at;
    if (g) at = g.getWorldPosition(_wv); else { _db.setFromObject(ob); at = _db.getCenter(_wv); }
    const want = gripPos(w.id, w.side, v3(0, 0, 0), w.o.off); const dlt = want.sub(at);
    if (ob.parent) { const p0 = ob.parent.worldToLocal(at.clone()), p1 = ob.parent.worldToLocal(at.clone().add(dlt)); ob.position.add(p1.sub(p0)); } else ob.position.add(dlt);
    ob.updateMatrixWorld(true);
    const post = (g ? g.getWorldPosition(v3(0, 0, 0)) : _db.setFromObject(ob).getCenter(v3(0, 0, 0))).distanceTo(gripPos(w.id, w.side, v3(0, 0, 0), w.o.off));
    LAST_WELDS.push({ id: w.id, side: w.side, name: ob.name || '', pre: +pre.toFixed(3), post: +post.toFixed(3) });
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
const SPK = {}; // filled by the story's act modules (web/story/act*.js) or the demo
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
    // breathing (B6): half amplitude, only on a free-standing idle body (no clip, move, pose or interaction held), and off in
    // an MCU or closer (the camera < 2 u from the head). No weight shift. The arms are never touched (they hang flush).
    if (!ch._walk && !ch._lie && !ch._posed) {
      ch.P.Head.getWorldPosition(_vl);
      if (_vl.distanceTo(camera.position) > 2) {
        const bp = hol ? 5.4 : 3.2 + 1.3 * ph, br = Math.sin(2 * PI * T / bp + ph * 6.3), A = (hol ? 0.6 : 1) * 0.5;
        addRot(P.Torso, 0.014 * br * A, 0, 0); addRot(P.Head, -0.01 * br * A, 0, 0);
      }
    }
    // faces (lib/faces.js): the shot's word-keyed face timeline, mouth flaps / face cycling on this character's quoted words
    // with one gesture per line, and blinks every 3-5 s. A shot that used the old `talk` pose option keeps its own mouth.
    if (!(ch._talked && !ch._fs) && !(ch.face && ch.face.includes('#'))) {
      const fs = ch._fs || { say: sp === ch ? {} : false, blink: !hol }, W = lineWords();
      const spans = fs.say ? FC.spansFor(ch.id, W, fs.who !== undefined ? fs.who : SPK[CUR.i]) : [];
      const busy = { R: P.ArmR.quaternion.w < 0.95, L: P.ArmL.quaternion.w < 0.95 }; // an arm already raised over ~36 degrees
      const r = FC.faceFrame(T, { words: W, s0: shotStart(CUR.i), seed: h, base: ch.face, spans, busy }, fs);
      if (r.face !== ch.face) ch.setFace(r.face);
      if (r.v) ch.faceVar(r.v);
      for (const [j, x, y, z] of r.rots) addRot(P[j], x, y, z);
    } else if (ch._mouth && ch.face !== 'talk' && ch.face !== 'normal') ch.faceVar('m');
    // listeners (B3): the head SNAPS (1 frame, <= 0.4 rad, the body never turns for it) to whoever is speaking, a staggered
    // beat after the quote starts, and snaps back after it
    if (ch._listen && SP.length) {
      for (const q of SP) {
        if (q.ch === ch) continue;
        const d0 = 0.08 + 0.32 * hash(h, 13);
        if (T >= q.s + d0 && T < q.e + 0.45 + d0) { ch._lk = { to: q.head.clone(), w: 1, max: 0.4, noBody: true }; break; }
      }
    }
  }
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
  const w = MV.twIO(x, 0, len, 0.25, 0.25); if (w <= 0.01) return; // tween in, hold, tween out (B4)
  const P = ch.P;
  if (kind === 0) { // a look at the watch: the wrist comes up, the head goes down to it
    if (o.noWrist) return; wristUp(id, w * 0.9); ch._lk = { to: watchPos(id), w: 0.85 * Math.min(1, w) };
  } else if (kind === 1) { // weight onto one leg, a hip out
    const s = hash(h, n + 33) > 0.5 ? 1 : -1; addRot(P.Torso, 0, 0.06 * s * w, 0.05 * s * w); addRot(P.LegL, 0, 0, -0.05 * s * w); addRot(P.LegR, 0, 0, -0.05 * s * w);
  } else if (kind === 2) { // rubs the hands together in front (nervous, cold)
    ch.g.updateMatrixWorld(true); const r = 0;
    armTo(id, 'L', ch.g.localToWorld(v3(0.05 + r, 1.15, -0.5)), 0.85 * Math.min(1, w)); armTo(id, 'R', ch.g.localToWorld(v3(-0.05 - r, 1.15, -0.5)), 0.85 * Math.min(1, w));
  } else { // a glance at the neighbour (a murmur: two small nods)
    ch._lk = { to: near, w: x < len ? 1 : 0, max: 0.4, noBody: true }; // a 1-frame head snap to the neighbour
  }
}
// a lean into a move from local t0 to t1 (B4: no anticipation, no follow-through settle): tweens forward over 0.15 s at the
// start, back upright over 0.15 s at the stop, then holds (a = strength)
function moveLean(id, t0, t1, a = 1) {
  const x = -0.12 * MV.twIO(CUR.lt, t0, t1, 0.15, 0.15);
  addRot(CH[id].P.Torso, x * a, 0, 0);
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
// The legs play the R6 clips at the Roblox cadence (MV.cadence) and go to idle when the path is done (B5).
function walkPath(id, pts, t, o = {}) {
  const ch = CH[id], q = MV.pathWalk(pts, t, o), ts = o.t0 || 0;
  const w = t <= ts ? 0 : q.done ? 1 - clamp((t - q.T) / 0.1) : clamp((t - ts) / 0.1); // Animate: 0.1 s idle <-> walk fades
  const loco = o.run ? MV.sprint({ dist: q.dist, v: q.v, sc: ch.sc, ph: ch.ph, amp: o.amp ?? 1, w, clips: CLIPS, t })
                     : MV.walkCycle({ dist: q.dist, v: q.v, sc: ch.sc, ph: ch.ph, clips: CLIPS, t, w, sad: o.sad, amp: o.amp });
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
function walk(id, a, b, u, t, o = {}) { // walk from a to b, facing the way it goes, at the Roblox cadence (o.v: the ground speed, u/s;
  // default dist / t, i.e. u grows linearly from t = 0). o.run (or the old o.speed >= 13): run.
  const pos = a.clone().lerp(b, u), dist = Math.hypot(b.x - a.x, b.z - a.z) * u, run = o.run || (o.speed || 9) >= 13;
  return S(id, pos, face2(a, b) + PI, { walk: t * (o.speed || 9), dist, v: o.v ?? dist / Math.max(t, 0.3), amp: o.amp ?? (run ? 1 : 0.75), t, run, moving: u > 0 && u < 1 ? 1 : 0, ...o });
}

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
// cut-away walls (a film set): sets register named wall meshes in WALLS (key -> [Object3D]); a SUB spec's cut: ['room.front', ...]
// hides those for the sub-shot, every other registered wall is shown
const WALLS = {};
function cutWalls(list = []) { for (const k in WALLS) for (const n of WALLS[k]) n.visible = !list.includes(k); }
// set frames: a SUB spec's fr: 'K' offsets L / L1 / P / P1 / fg / kid / top by FRAMES.K (registered by the story's common.js)
const FRAMES = {};
const frameOf = f => (f && FRAMES[f]) || null;
let CAM_V2 = !!Q.get('camv2');
function cam(p0, p1, l0, l1, u, fov = CAMV2.FOV, shake = 0, t = 0) {
  const o = CUR.sub; cutWalls(o && o.s.cut); let roll = 0, f = fov, zoom = 1, wUpOn = false;
  camera.up.set(0, 1, 0);
  if (!o) { // fallback for a line without an authored list: the shot's own move, linear, nothing added
    const e = clamp(u); camera.position.copy(p0).lerp(p1, e); _c0.copy(l0).lerp(l1, e);
  } else if ((CAM_V2 || o.s.mv) && !o.s.trkW && !o.s.legacy) { // ---- camera grammar v2 (lib/camera.js, docs/ENGINE_V2.md §camera) ----
    const s = o.s, O = frameOf(s.fr), A = a => a && (O ? [a[0] + O.x, a[1] + O.y, a[2] + O.z] : a);
    const spec = { ...s, L: A(s.L), L1: A(s.L1), P: A(s.P), P1: A(s.P1), fg: A(s.fg), kid: A(s.kid), top: A(s.top) };
    if (s.trk) { const ch = CH[s.trk[0]], of = s.trk[1] || [0, 1.5, 0], w = s.trk[2] ?? 1, p = ch.g.position; spec.L = (spec.L || [p.x, p.y, p.z]).map((x, j) => lerp(x, [p.x, p.y, p.z][j] + of[j], w)); }
    if (spec.mv === 'insert' && !spec.box && s.prop) spec.box = propBox(s.prop); // insert: frame the prop's world box
    const c = CAMV2.shotCam(spec, CUR.st, Math.max(0.01, o.t1 - o.t0), { t: curT, i: CUR.i * 7 + CUR.k, aspect: W / H, ground: gy, pos: id => { const p = CH[id].g.position; return [p.x, p.y, p.z]; } });
    CAMV2.applyCam(camera, c); _c0.set(c.look[0], c.look[1], c.look[2]); // _c0 = the subject point (the aim sits below it: head 0.37)
    if (!s.keepNear) clearLens(s.clearR || 0.7);
    return;
  } else {
    const s = o.s, su = CUR.su, O = frameOf(s.fr);
    const V = a => v3(a[0], a[1], a[2]).add(O || _cd.set(0, 0, 0));
    const La = V(s.L), Lb = s.L1 ? V(s.L1) : La.clone();
    _c0.copy(La).lerp(Lb, su);
    if (s.trkW) { _c0.copy(watchPos(s.trkW)); if (s.L) _c0.add(v3(...(s.trkO || [0, 0, 0]))); }
    if (s.trk) { const ch = CH[s.trk[0]], of = s.trk[1] || [0, 1.5, 0], w = s.trk[2] ?? 1; _c1.copy(ch.g.position).add(v3(of[0], of[1], of[2])); _c0.lerp(_c1, w); }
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
    f = s.fov1 !== undefined ? lerp(s.fov || CAMV2.FOV, s.fov1, su) : (s.fov || CAMV2.FOV); // legacy specs get the 70 deg lens too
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
// ---- camera lint probe (FIX_PLAN A6-A12): window.CAMLINT(t, o) poses frame t (no render) and checks the framing ----
// shot size (head % of H), head y, head cut by the frame, occluders between the lens and the hero, characters within
// 1.2 u of the lens, through-geometry (near pixels / corner rays), void (rays that see nothing indoors), overhead
// readability, insert box, camera height. window.CAMLINT.shots() lints the whole SUB list (CAMV2.lintShots).
// Driven by src/lint_cam.js. o: { grid: [nx, ny] (through-geometry rays, default [12, 21]) }.
const _rc = new THREE.Raycaster(), _lb = new THREE.Box3(), _lp = v3(0, 0, 0), _lq = v3(0, 0, 0);
function camLint(t, o = {}) {
  stage(t); lightEvents(); lifePass(); lookPass();
  sky.position.copy(camera.position); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  const s = CUR.sub ? CUR.sub.s : {}, fails = [], warns = [];
  const fwd = camera.getWorldDirection(v3(0, 0, 0)), cup = v3(0, 1, 0).applyQuaternion(camera.quaternion), crt = v3(1, 0, 0).applyQuaternion(camera.quaternion);
  const res = { t: +t.toFixed(3), line: CUR.i, k: CUR.k, tag: CUR.tag, su: +CUR.su.toFixed(2), mv: s.mv || 'push', fov: +camera.fov.toFixed(1), fails, warns };
  const P2 = p => { _lq.copy(p).project(camera); return [_lq.x, _lq.y, _lq.z]; }; // NDC (z > 1 = behind)
  const ancestorCH = obj => { for (let n = obj; n; n = n.parent) for (const id in CH) if (CH[id].g === n) return id; return null; };
  // what the lens can see: visible, opaque-ish meshes, the sky and reflection-only doubles excluded
  const meshes = []; scene.traverseVisible(n => {
    if (!(n.isMesh) || n === sky) return; const m = Array.isArray(n.material) ? n.material[0] : n.material;
    if (!m || m.visible === false || m.colorWrite === false || (m.transparent && m.opacity < 0.05) || m.blending === THREE.AdditiveBlending) return;
    if (/^(Beam|Glow)/.test(n.name)) return;
    for (let q = n; q; q = q.parent) { if (q === sky || (q.userData && q.userData.reflOnly)) return; }
    meshes.push(n);
  });
  const cast = (org, dir, far) => { _rc.set(org, dir); _rc.near = 0.02; _rc.far = far; const h = _rc.intersectObjects(meshes, false); return h[0] || null; };
  const cover = obj => { _lb.setFromObject(obj); if (_lb.isEmpty()) return 0; if (_lb.distanceToPoint(camera.position) < 0.3) return 1;
    let x0 = 1, x1 = -1, y0 = 1, y1 = -1, behind = 0; for (let m = 0; m < 8; m++) { _lp.set(m & 1 ? _lb.max.x : _lb.min.x, m & 2 ? _lb.max.y : _lb.min.y, m & 4 ? _lb.max.z : _lb.min.z); const q = P2(_lp); if (q[2] > 1) { behind++; continue; } x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    if (behind) return behind === 8 ? 0 : 1; return Math.max(0, Math.min(1, x1) - Math.max(-1, x0)) * Math.max(0, Math.min(1, y1) - Math.max(-1, y0)) / 4; };
  // the hero: spec.who / spec.hero, else the visible character whose head is nearest the subject point _c0
  const vis = Object.keys(CH).filter(id => CH[id].g.visible && !CH[id].g.userData.reflOnly);
  const headOf = id => CH[id].P.HeadMesh.getWorldPosition(v3(0, 0, 0));
  let hero = s.who || s.hero; if (!hero || !vis.includes(hero)) { const fr = vis.filter(id => { const q = P2(headOf(id)); return q[2] < 1 && Math.abs(q[0]) < 1.1 && Math.abs(q[1]) < 1.1; }); hero = (fr.length ? fr : vis).sort((a, b) => headOf(a).distanceTo(_c0) - headOf(b).distanceTo(_c0))[0] || null; } // in frame first
  res.hero = hero;
  if (hero) {
    const ch = CH[hero], sf = ch.g.scale.y * ch.sc / AV_SCALE, hc = headOf(hero), hh = (CAMV2.HEAD_H || 0.49) * sf, q = P2(hc);
    const qa = P2(hc.clone().addScaledVector(cup, hh / 2)), qb = P2(hc.clone().addScaledVector(cup, -hh / 2));
    const dist = hc.clone().sub(camera.position).dot(fwd);
    res.head = { size: +(Math.abs(qa[1] - qb[1]) / 2).toFixed(3), y: +((1 - q[1]) / 2).toFixed(3), x: +((1 + q[0]) / 2).toFixed(3), d: +dist.toFixed(2),
      camDy: +(camera.position.y - hc.y).toFixed(2), e: +(Math.asin(clamp((camera.position.y - _c0.y) / Math.max(1e-3, camera.position.distanceTo(_c0)), -1, 1)) * 180 / PI).toFixed(1) };
    const inFront = q[2] < 1 && dist > 0;
    const cut = [-1, 1].some(sx => [-1, 1].some(sy => { const c = P2(hc.clone().addScaledVector(crt, sx * 0.55 * hh).addScaledVector(cup, sy * hh / 2)); return Math.abs(c[0]) > 1 || Math.abs(c[1]) > 1 || c[2] > 1; }));
    if (!inFront || Math.abs(q[0]) > 1 || Math.abs(q[1]) > 1) fails.push('hero head off frame');
    else {
      if (cut && !s.ecu) fails.push('head cut by the frame edge');
      if (res.head.y < 0.12 || res.head.y > 0.55) (CUR.su > 0.05 && CUR.su < 0.95 ? fails : warns).push(`head y ${res.head.y} (0.12-0.55)`);
      if (res.head.y > 0.62 && res.head.y < 0.72) fails.push('head in the caption band');
      if (res.head.size > 0.20 && !s.ecu) warns.push(`ECU head ${res.head.size}`);
      // which way the hero's face points (R6: rotY 0 faces -Z): a back view hides the face and the verb (allowed with back:true)
      const hf = v3(0, 0, -1).transformDirection(ch.P.HeadMesh.matrixWorld), tc = camera.position.clone().sub(hc); hf.y = 0; tc.y = 0;
      res.head.face = hf.lengthSq() > 1e-6 && tc.lengthSq() > 1e-6 ? +(hf.angleTo(tc) * 180 / PI).toFixed(0) : 0;
      if (res.head.face > 110 && !s.back && !(fwd.y < -Math.sin(60 * PI / 180))) fails.push(`hero ${hero} faces away (${res.head.face} deg off the camera line)`);
      else if (res.head.face > 80 && !s.back) warns.push(`hero ${hero} in profile (${res.head.face} deg): the face may hide behind a partner`);
      const over = fwd.y < -Math.sin(60 * PI / 180);
      res.overhead = over;
      if (over && res.head.size < 0.04) fails.push(`overhead: hero head ${res.head.size} < 0.04 H`);
      if (!over && res.head.e < -5 && !s.low && s.mv !== 'scale') warns.push(`low angle e ${res.head.e} without low:true`);
      if (!over && res.head.camDy < -0.3 && res.head.size > 0.06 && s.mv !== 'scale' && !s.low) warns.push(`camera ${-res.head.camDy} u below the hero head on a MS`);
            // 12 rays: a 3x4 grid on the head (2 rows), the upper and the mid torso. An occluder FAILs when it blocks a face ray or >= 4 rays and covers > 12% of the frame;
      // a hug partner or a prop over the torso alone is a warning. OTS: the listener (fg) is the deliberate edge occluder.
      if (!(s.fg === 'threat' || s.fg === 'crowd')) {
        const otsFg = s.mv === 'ots' && Array.isArray(s.fg) ? vis.filter(id => id !== hero).sort((a, b) => headOf(a).distanceToSquared(v3(...s.fg)) - headOf(b).distanceToSquared(v3(...s.fg)))[0] : null;
        const hits = {};
        [0.05, -0.2, -0.5, -0.85].forEach((ry, row) => { for (const rx2 of [-0.18, 0, 0.18]) {
          const p = hc.clone().addScaledVector(crt, rx2 * sf).addScaledVector(cup, ry * sf), dir = p.clone().sub(camera.position), D = dir.length();
          const h = cast(camera.position, dir.normalize(), D - 0.04); if (!h) continue;
          const who = ancestorCH(h.object); if (who === hero || (who && who === otsFg)) continue;
          const key = who || h.object.name || h.object.uuid, H = hits[key] = hits[key] || { n: 0, face: false, obj: who ? CH[who].g : h.object };
          H.n++; if (row < 2) H.face = true;
        } });
        for (const [key, H] of Object.entries(hits)) { const cv = cover(H.obj); if (cv <= 0.12) continue;
          ((H.face || H.n >= 4) ? fails : warns).push(`occluder ${key} covers ${(cv * 100).toFixed(0)}% in front of ${hero}${H.face ? ' (face)' : ''}, ${H.n}/12 rays`); }
      }
    }
  }
  // characters too close to the lens (any part within 1.2 u)
  for (const id of vis) { let dmin = 1e9; CH[id].g.traverse(n => { if (n.isMesh && n.visible) { _lb.setFromObject(n); dmin = Math.min(dmin, _lb.distanceToPoint(camera.position)); } });
    if (dmin < 1.2) (id === hero ? warns : fails).push(`${id} ${dmin.toFixed(2)} u from the lens`); }
  // through-geometry and void: a grid of pixel rays and the 4 frustum corners
  const [nx, ny] = o.grid || [12, 21]; let near = 0, miss = 0, N = 0; const nd = new THREE.Vector2();
  for (let j = 0; j < ny; j++) for (let i2 = 0; i2 < nx; i2++) { nd.set(-1 + (2 * i2 + 1) / nx, 1 - (2 * j + 1) / ny); _rc.setFromCamera(nd, camera); _rc.near = 0.02; _rc.far = 900;
    const h = _rc.intersectObjects(meshes, false)[0]; N++; if (!h) miss++; else if (h.distance < 0.6) near++; }
  res.near = +(near / N).toFixed(3); res.sky = +(miss / N).toFixed(3);
  if (res.near > 0.08) fails.push(`through-geometry: ${(res.near * 100).toFixed(0)}% of rays hit within 0.6 u`);
  let corner = 0; for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { nd.set(cx, cy); _rc.setFromCamera(nd, camera); _rc.near = 0.02; _rc.far = 0.4; if (_rc.intersectObjects(meshes, false).length) corner++; }
  if (corner) fails.push(`through-geometry: ${corner} frustum corner ray(s) hit within 0.4 u`);
  const indoor = !!(curLook && curLook.indoor) || !sky.visible;
  res.indoor = indoor;
  if (indoor && res.sky > 0.03) fails.push(`void: ${(res.sky * 100).toFixed(0)}% of rays see nothing (set edge) on an interior look`);
  // inserts: the whole prop inside the frame at the end
  if (s.mv === 'insert' && CUR.su > 0.9) { const bx = s.box || (s.prop && propBox(s.prop)); if (bx) { let out = 0; for (let m = 0; m < 8; m++) { const q = P2(v3(bx[m & 1][0], bx[(m >> 1) & 1][1], bx[(m >> 2) & 1][2])); if (Math.abs(q[0]) > 1 || Math.abs(q[1]) > 1 || q[2] > 1) out++; } if (out) fails.push(`insert: ${out} prop box corner(s) outside the frame`); } }
  return res;
}
// every authored sub-shot as { s, d, i, line, k, tag, T0 } (i = the default-move index cam() uses)
function camShots() { const out = []; for (const [line, L] of Object.entries(SUBS)) L.forEach((o, k) => out.push({ s: o.s, d: Math.max(0.01, o.t1 - o.t0), i: +line * 7 + k, line: +line, k, tag: o.s.tag || '', T0: shotStart(+line) + o.t0, T1: shotStart(+line) + o.t1 })); return out; }
window.CAMLINT = camLint; window.CAMSHOTS = camShots;
camLint.shots = () => { const L = camShots(); const r = CAMV2.lintShots(L); r.errors = (r.errors || []).map(e => e.replace(/^#(\d+)/, (m, j) => `L${L[+j].line}.${L[+j].k} (${L[+j].T0.toFixed(2)} s)`)); r.warns = (r.warns || []).map(e => e.replace(/^#(\d+)/, (m, j) => `L${L[+j].line}.${L[+j].k} (${L[+j].T0.toFixed(2)} s)`)); return r; };
// LAST RESORT: hide extras whose body would sit right on the lens (a big blurred block of colour); the hero stays.
// A per-frame hide is a pop risk, so every hide is logged once per sub-shot (window.CAMHIDES, console.info) and the
// staging should be fixed instead (window.CAMLINT / src/lint_cam.js flag characters within 1.2 u of the lens).
const CAMHIDES = window.CAMHIDES = [], _hid = new Set();
function clearLens(R) {
  const c = camera.position;
  for (const id in CH) { const g = CH[id].g; if (!g.visible || id === 'dan' || (CUR.keep && CUR.keep.includes(id))) continue;
    const y = clamp(c.y, g.position.y, g.position.y + 3 * g.scale.y), d = Math.hypot(c.x - g.position.x, c.y - y, c.z - g.position.z);
    if (d < R) { g.visible = false; g.userData.active = false;
      const key = `${CUR.i}.${CUR.k}:${id}`; if (!_hid.has(key)) { _hid.add(key); CAMHIDES.push({ line: CUR.i, k: CUR.k, tag: CUR.tag, id, t: +curT.toFixed(2), d: +d.toFixed(2) }); console.info('clearLens hid', key, 't', curT.toFixed(2)); } } }
}
// an insert's prop: an Object3D, a function returning one, or a box [[x0,y0,z0],[x1,y1,z1]] -> its world AABB
function propBox(pr) {
  const o = typeof pr === 'function' ? pr() : pr; if (Array.isArray(o)) return o;
  o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); return [[b.min.x, b.min.y, b.min.z], [b.max.x, b.max.y, b.max.z]];
}


// =====================================================================================================================
// generic character helpers (arms, reach, faces over time)
// =====================================================================================================================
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
function handPos(id, side = 'R') { return gripPos(id, side); } // the R6 grip: (0, -1, 0) studs from the arm centre (was 0.5 stud inside, 0.4 below)
function watchPos(id) { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.watch ? ch.watch.localToWorld(v3(0, 0, 0.37)) : handPos(id, 'L'); }
const sitY = id => -0.6 * CH[id].sc / AV_SCALE;
const faceTo = (from, to) => face2(from, to) + PI; // heading that makes a character face `to`
const RY_E = -PI / 2, RY_W = PI / 2, RY_N = PI, RY_S = 0; // facing +X / -X / +Z / -Z
// face over time: f0 until word w1, then f1 ... (pairs of [word, face] or [time, face])
// a reaction face swap on word time tw: face a, then b, with a blink across the switch (a cartoon double-take)
function rx(t, tw, a, b) { return t < tw ? a : t < tw + 0.09 && faceVar(b, 'b') ? b + '#b' : b; }
function fw(t, f0, list) { let f = f0; for (const [w, ff] of list) if (t >= (typeof w === 'number' ? w : wd(w, 0, 0.5))) f = ff; return f; }
function camAt(p, l, fov = CAMV2.FOV, roll = 0) { camera.up.set(0, 1, 0); camera.position.copy(p); camera.lookAt(l); camera.rotateZ(roll * PI / 180); camera.fov = fov; camera.updateProjectionMatrix(); }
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
// per-frame reset of the story layer on a character (called from resetChar): scale, optional story hook (ch.reset)
function resetStory(ch) {
  ch.g.scale.setScalar(ch.o.scale || 1);
  if (ch.watch) ch.watch.visible = false;
  if (ch.reset) ch.reset(ch);
}
// the demo's cast (web/demo.js): Daniel, Mia, Benji, Mom
function buildDemoCast() {
  makeChar('dan', { av: 'av2_daniel' }); makeChar('ben', { av: 'av2_friend' }); makeChar('mom', { av: 'av2_mom' }); makeChar('mia', { av: 'av2_sophie' });
}
// =====================================================================================================================
// SHOTS: one function per narration line (u 0..1, t local seconds); the camera is SUB[line] (cam() reads CUR.sub).
// The story fills them from web/story/act1.js, act2.js, act3.js (docs/gt_scaffold.md); the demo from web/demo.js.
// =====================================================================================================================
const shoot = t => cam(null, null, null, null, 0, 45, 0, t);
const SHOTS = [];
const SUB = {};

// ---------- captions: one word, hard swap (no pop), white narration, quoted words in the speaker's colour ----------
// CAP_COL[id] = '#rrggbb' (the story sets it from GT_CAST[id].cap); the speaker of a quoted word is SPK[line] (one id, or one per
// quoted stretch). CUR.capY (0.72 default, or 0.79 when a face / the key prop sits low) can be set per shot or per sub (capY).
let CAPS = [], TIMING, TOTAL, FLASHES = [];
const CAP_COL = {};
function buildCaptions() {
  CAPS = []; knockTimes = [];
  TIMING.timing.forEach((tm, i) => {
    const ws = tm.words || [], QW = quoteWords(i), L = SPK[i]; let seg = -1;
    ws.forEach((o, j) => {
      if (QW[j] && (j === 0 || !QW[j - 1])) seg++;
      const nx = ws[j + 1] ? ws[j + 1].s : tm.end + 0.15, hasQ = ws.some(w => w.w.includes('"'));
      const who = hasQ && QW[j] && L ? (Array.isArray(L) ? L[Math.min(Math.max(seg, 0), L.length - 1)] : L) : null;
      CAPS.push({ w: o.w, s: o.s, e: nx, line: i, col: (who && CAP_COL[who]) || '#ffffff' });
    });
  });
}
function drawCaption(t) {
  let c = null; for (const x of CAPS) if (t >= x.s - 0.02 && t < x.e) c = x; if (!c) return;
  const txt = c.w.replace(/(\d):(\d)/g, '$1\u0001$2').replace(/[^A-Za-z0-9' \u0001]/g, '').replace(/\u0001/g, ':'); if (!txt) return;
  const y = (CUR.capY || (CUR.sub && CUR.sub.s.capY) || 0.72);
  ctx.save(); ctx.translate(W / 2, H * y); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let fs = Math.round(H * 0.042); ctx.font = `800 ${fs}px Cap`;
  while (ctx.measureText(txt).width > W * 0.82 && fs > 12) { fs -= 2; ctx.font = `800 ${fs}px Cap`; }
  ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.16; ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = fs * 0.12; ctx.shadowOffsetY = fs * 0.05; ctx.strokeText(txt, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = c.col; ctx.fillText(txt, 0, 0);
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

// ---------- timeline ----------
function shotStart(i) { return i === 0 ? 0 : TIMING.timing[i].start - 0.05; }
function shotAt(t) { let i = 0; for (let k = 0; k < TIMING.timing.length; k++) if (t >= shotStart(k)) i = k; return i; }
const STAGE_RESET = []; // per-frame reset hooks: (t, line) => void
function stage(t) {
  curT = t;
  const i = shotAt(t), s0 = shotStart(i), s1 = i + 1 < TIMING.timing.length ? shotStart(i + 1) : TOTAL;
  const d = s1 - s0, lt = t - s0, u = clamp(lt / d); CUR.i = i; CUR.lt = lt; CUR.d = d; CUR.memory = false; CUR.fill = undefined; CUR.lights = undefined; CUR.noShadow = false; pickSub();
  if (PR.steam) PR.steam.visible = false;
  allChars.forEach(resetChar);
  for (const k in CROWDS) hideCrowd(CROWDS[k]);
  if (FXS) FXS.begin(t);
  red.intensity = 0; CUR.capY = undefined; CUR.keep = undefined; CUR.noSun = false;
  for (const f of STAGE_RESET) f(t, i); // the story's per-frame reset (props hidden, doors shut, vehicles parked: web/story/common.js)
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
  sun.visible = !CUR.noSun; // closed interiors (CUR.noSun = true) skip the sun's light and shadow pass
  sky.position.copy(camera.position); // the sky sphere (r 500) rides with the camera: the sets lie up to 1800 apart
  renderer.render(scene, camera);
  ctx.filter = LKS.cssFor(curLook) + (CUR.memory ? ' sepia(0.32) saturate(1.15) brightness(1.06)' : ''); ctx.drawImage(glCanvas, 0, 0); ctx.filter = 'none';
  bloom(); grade(t, i, u);
  if (CUR.memory) { ctx.fillStyle = 'rgba(255,236,200,0.07)'; ctx.fillRect(0, 0, W, H); }
  drawCaption(t);
}

// ---------- the engine handles the demo reel (web/demo.js) and the story modules (web/story/*.js) use ----------
function demoAPI() {
  return { THREE, Q, W, H, PI, clamp, lerp, ease, seg, spr, snap, pop, v3, rng, hash, CUR, CH, allChars, RBX, AVMETA, AV_SCALE, G, PR, world, scene, camera, renderer,
    SHOTS, SUB, SUBS, SPK, TIMING, CLIPS, S, pose, walk, walkPath, M_, wd, subT, tagIs, face2, faceTo, handPos, armTo, fitReach, reachTo, wristUp, hug, after, between,
    rx, fw, camAt, sitY, addRot, moveLean, business, steam, flick, look, setLook: (n, f) => look(n, f), setWindows, windowMats, gy, setGround, place, P, inst, std, addBox, tex, canvasTex,
    glowTex, decal, chalk, planks, fence, gate, makeChar, faceVar, headTex, setOpacity, clip, aim, rot, lineWords, lineWordTime, shotStart, quoteWords,
    hemi, sun, warm, prac, red, fill, moon, stars, LAMPS, LAMP_FX, LAMP_OBJS, FRAMES, WALLS, STAGE_RESET, CAP_COL, RY_E, RY_W, RY_N, RY_S,
    MV, IX, FC, LKS, CAMV2, crowd, CROWDS, buildCrowd, crowdDeps, crowdCentroid, FXS, CRUST, LOOKS,
    setCurT: x => { curT = x; }, curT: () => curT, curLookName: () => curLookName };
}
// ---------- boot ----------
// ?demo=1: the engine v2 demo reel (web/demo.js on the old town square, web/legacy/demo_town.js). Otherwise the story:
// web/story/common.js (sets, cast, looks) + web/story/act1.js, act2.js, act3.js (SUB / SHOTS / SPK per line), docs/gt_scaffold.md.
const CROWD_AVS = Array.from({ length: 46 }, (_, n) => n).filter(n => n !== 38).map(n => 'av_crowd_' + String(n).padStart(2, '0'));
async function boot() {
  const loader = new GLTFLoader();
  const DEMO = Q.get('demo') ? await import('./demo.js') : null; // ?demo=1: the engine v2 demo reel (web/demo.js) instead of the story
  const SET = DEMO ? await import('./legacy/demo_town.js') : await import('./story/common.js');
  const ACTS = DEMO ? [] : await Promise.all(['act1', 'act2', 'act3'].map(a => import(`./story/${a}.js`)));
  const SOUND = DEMO ? null : await import('./story/sound.js'); // the story-level sound layer: music arc, beds (REFERENCE_V2 §7)
  await Promise.all(SET.ASSETS.map(async n => G[n] = await loader.loadAsync(`../assets/${n}.glb`)));
  const mc = await (await fetch('../assets/rbx/meta_crowd.json')).json(), mv = await (await fetch('../assets/rbx/meta_cast_v2.json')).json();
  for (const [k, v] of Object.entries(mc)) AVMETA['av_' + k] = v;
  for (const [k, v] of Object.entries(mv)) AVMETA['av2_' + k] = v;
  try { loadClips(await (await fetch('../anims/r6.json')).json()); } catch (e) { console.warn('anims/r6.json missing: procedural walk only'); }
  const rb = [...new Set(SET.AVATARS.concat(CROWD_AVS))];
  await Promise.all(rb.map(async n => RBX[n] = await loader.loadAsync(`../assets/rbx/${n}.glb`)));
  await document.fonts.load('900 40px Cap'); await document.fonts.load('700 40px Fred'); await loadFaces();
  if (DEMO) TIMING = DEMO.timing();
  else { const r = await fetch('../build/timing.json'); TIMING = await r.json(); }
  TOTAL = TIMING.total + 1.6;
  water = makeWater(); water.visible = false; // the lake shader is kept in the engine; no set uses it now
  FXS = createFX(THREE, world, { renderer });
  CRUST = FXS.crustGroup('grey', { stone: 0x85888c, edge: 0xff9a50, scale: 0.9, jag: 0.7, width: 0.18 }); // the Grey: patch sets with CRUST.add(obj)
  const E = demoAPI();
  if (DEMO) { SET.build(E); buildDemoCast(); buildLampFx(); CAM_V2 = true; DEMO.install(demoAPI()); TOTAL = TIMING.total + 0.4; }
  else {
    CAM_V2 = true;
    const C = SET.build(E);                 // sets, frames, ground, cast, crowds, looks, the per-frame reset
    buildLampFx();
    for (const A of ACTS) A.install(demoAPI(), C); // each act fills SUB / SHOTS / SPK for its own lines
    for (let i = 0; i < TIMING.timing.length; i++) if (!SHOTS[i]) { console.warn('no shot for line', i); SHOTS[i] = () => { look('day'); }; }
    STORY = { C, ACTS, SOUND };
  }
  buildCaptions(); buildSubs();
  window.EVENTS = Q.get('noev') || DEMO ? [] : buildEvents(); FLASHES = [];
  if (Q.get('lab')) window.LAB = { IX, MV, FC, LKS, CAMV2, FXS, CRUST, CROWDS, crowd, walkPath, M_, ev: s => eval(s), lookPass, THREE, S, CH, cam, look, v3, camera, renderer, scene, allChars, resetChar, walk, pose, CUR, ctx, glCanvas, CLIPS, PR, stage, SUBS, armTo, G, FRAMES, WALLS, STORY: () => STORY,
    setCurT: x => { curT = x; },
    frame(setup) { allChars.forEach(resetChar); setup(); lookPass(); renderer.render(scene, camera); ctx.drawImage(glCanvas, 0, 0); } };
  window.LOOKNAME = () => curLookName; window.TOTAL = TOTAL; window.renderFrame = renderFrame; window.SUBS = SUBS; window.shotStart = shotStart; window.READY = true;
  if (Q.get('t')) renderFrame(+Q.get('t'));
}
let STORY = null;
// ---------- sound-effect cues (absolute seconds), read by src/audio.py ----------
// Every sound's source is ON SCREEN when it sounds (REFERENCE_V2 §7). Each act module may export events(E, C) returning
// [{ t (absolute s), id, g?, ... }]; they are concatenated here and sorted.
function buildEvents() {
  // web/story/sound.js may export refine(ev, E): it rewrites the acts' cues (ids by line, drops their coarse beds) before its own
  // story-level events are added. src/bt_events.js builds the same list without a browser.
  let ev = [];
  if (STORY) for (const A of STORY.ACTS) if (A && A.events) for (const e of A.events(demoAPI(), STORY.C) || []) if (e) ev.push(e);
  if (STORY && STORY.SOUND && STORY.SOUND.refine) ev = STORY.SOUND.refine(ev, demoAPI());
  if (STORY && STORY.SOUND && STORY.SOUND.events) ev.push(...(STORY.SOUND.events(demoAPI(), STORY.C) || []));
  return ev.filter(e => e && e.t >= 0 && e.t < TOTAL).sort((a, b) => a.t - b.t);
}

boot();

