// s8 engine ("Mia's Guards"): s7's engine ("The Claw", itself a fork of boat2), i.e. the LAKE engine (video #1, the approved look) with the story split out into web/story/*.js.
// Every frame is computed statelessly from time t, so rendering is deterministic.
// Assets come from Blender (assets/*.glb). Timing comes from build/timing.json (narration).
// Story files (loaded in this order): story/sets.js (world + cast), story/act1.js, act2.js, act3.js (shots + sub-shots
// for their lines), story/cues.js (sound cues). The helper API they get is the object E built in makeAPI() below (docs/ENGINE.md).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

import * as SETS from './story/sets.js';
import ACT1 from './story/act1.js';
import ACT2 from './story/act2.js';
import ACT3 from './story/act3.js';
import * as CUES from './story/cues.js';
const Q = new URLSearchParams(location.search);
const PULL = +(Q.get('pull') || 1); // camera distance multiplier around its look point (same lens)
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
const SUN_DAY = v3(40, 22, 30), SUN_DUSK = v3(-50, 13, -40), MOON_AT = v3(-120, 150, -380), SUN_MORN = v3(-46, 17, -40); // SUN_MORN: closest's low gold morning sun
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
  // (added from video #2 'closest', not used by the lake) golden morning: warm peach horizon, the low sun and its glow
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
  day: { sky: 'day', fog: [0xeccaa0, 60, 290], hemi: [0xb8d2ff, 0x8a6a48, 1.0], sun: [0xffc58a, 3.9, SUN_DAY], exp: 1.02, night: false, water: 0x9fb0b4 },
  night: { sky: 'night', fog: [0x16233f, 32, 165], hemi: [0x7088b8, 0x221d26, 1.05], sun: [0xb2c4ea, 1.95, v3(-30, 50, -40)], exp: 1.2, night: true, water: 0xb0bccc },
  dusk: { sky: 'dusk', fog: [0x7a5260, 40, 200], hemi: [0xb0a0e0, 0x4a2c30, 0.85], sun: [0xffa874, 2.2, SUN_DUSK], exp: 1.02, night: false, water: 0x7a7080 },
  fog: { sky: 'fog', fog: [0xb4bec4, 6, 55], hemi: [0xdde4ea, 0x667066, 1.1], sun: [0xfff4e4, 0.7, v3(20, 40, 20)], exp: 1.0, night: false, water: 0x8a9498 },
  indoor: { sky: 'night', fog: [0x000000, 200, 600], hemi: [0x7a8cc0, 0x3a2818, 0.85], sun: [0x9ab4ff, 0.9, v3(-10, 40, 30)], exp: 1.3, night: true, indoor: true, water: 0xb0bccc },
  office: { sky: 'day', fog: [0x000000, 200, 600], hemi: [0xfff0dc, 0x5a3c26, 0.85], sun: [0xffcf98, 1.8, v3(20, 40, 30)], exp: 1.05, night: false, indoor: true, water: 0x8fa3a8 },
  // (added from 'closest') golden morning outdoors
  morning: { sky: 'dawn', fog: [0xf4c494, 55, 260], hemi: [0xc6d2f4, 0x9a7048, 1.15], sun: [0xffae62, 4.3, SUN_MORN], exp: 1.08, night: false, water: 0x9fb0b4 },
};
// a story can add looks (sets.js LOOKS: same fields; 'grade' and 'bloom' fields set its 2D grade, 'waterLook' its water palette)
let curLook = null, curLookName = 'day';
function look(name, focus = v3(0, 0, 0)) {
  const L = LOOKS[name]; if (!L) throw new Error('unknown look ' + name); curLook = L; curLookName = name;
  skyMat.map = SKIES[L.sky]; skyMat.needsUpdate = true;
  scene.fog = new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]);
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
  sun.color.set(L.sun[0]); sun.intensity = L.sun[1];
  sun.position.copy(focus).add(_ld.copy(L.sun[2]).setLength(80)); sun.target.position.copy(focus);
  renderer.toneMappingExposure = L.exp; stars.visible = moon.visible = L.night;
  WATERS.forEach(w => waterLook(w, name, L));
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
for (const f of ['neutral', 'blank', 'terror', 'sad', 'sleep', 'evil', 'worried', 'grin', 'happy', 'talk', 'shock', 'c_angry', 'c_cry', 'c_grin', 'c_happy', 'c_neutral', 'c_sad', 'c_shock', 'c_smug', 'c_sus', 'c_talk', 'c_worried',
  // more faces in the same Town-Story-Engine style (boat's pass-1 originals, faces/*.png): f_c_scream, f_c_terror ...
  'c_angry_open', 'c_brave', 'c_cry_smile', 'c_gasp', 'c_sad_open', 'c_scream', 'c_talk_open', 'c_tears', 'c_terror', 'c_wail', 'c_worried_open', 'cry', 'scream',
  // s7 story faces (src/faces_new.py): Kyle's puffed cheeks and soaked look, Mia's quiet watch
  'puff', 'soaked', 'watch']) FACE_PNG['f_' + f] = f;
async function loadFaces() {
  const L = new THREE.TextureLoader();
  await Promise.all(Object.entries(FACE_PNG).map(async ([k, f]) => { const t = await L.loadAsync(`../faces/${f}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; FACES[k] = t; }));
  // the glasses versions (faces/dg_<file>.png, src/faces_glasses.py): every face with Daniel's round glasses on
  await Promise.all([...new Set(Object.values(FACE_PNG))].map(async f => { try { const t = await L.loadAsync(`../faces/dg_${f}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; FACES['dg_' + f] = t; } catch (e) { console.warn('no glasses face for', f); } }));
}
// a glasses character (makeChar o.glasses) wears his glasses on EVERY face: the face name -> its dg_ version
function glassesFace(kind) { const f = FACE_PNG[kind]; return f && FACES['dg_' + f] ? 'dg_' + f : kind; }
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
const WATERS = []; // every Reflector water body made with makeWater() (the sea, a pond...)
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
// ground height under (x, z): the set decides it (sets.js calls E.setGround(fn); the lake had 0.16 kerbs at z 1.3 / 6.7)
let groundFn = () => 0;
const gy = (x, z) => groundFn(x, z);
function setGround(f) { groundFn = f; }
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

// ---------- water: the lake's rippled reflective water (three.js Reflector), foam line, glints ----------
// makeWater(o) builds a body of it (the sea, a pond); each one is a Reflector (one extra scene render per frame while on screen).
// Everything is a pure function of curT (frame time), so frames stay deterministic.
const WATER_LOOKS = { // body colours (deep centre / shallow rim), foam, glint strength, reflectance looking straight down / at grazing angles
  day: { deep: 0x136f86, shallow: 0x3fb8b0, foam: 0xfff4e2, glint: 5, fmin: 0.32, fmax: 1 },
  night: { deep: 0x06142a, shallow: 0x18405a, foam: 0x7f94b0, glint: 1.3, fmin: 0.66, fmax: 1 },
  dusk: { deep: 0x24264a, shallow: 0x66607a, foam: 0xffdccc, glint: 4, fmin: 0.5, fmax: 0.97 },
  fog: { deep: 0x34484e, shallow: 0x6a807a, foam: 0xe6eaec, glint: 0.6, fmin: 0.3, fmax: 0.72 },
};
WATER_LOOKS.indoor = WATER_LOOKS.night; WATER_LOOKS.office = WATER_LOOKS.day; WATER_LOOKS.morning = WATER_LOOKS.day;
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
  uniform float uTime, uRadius, uGlint, uFmin, uFmax, uDistort, uMode, uFoamK;
  uniform vec2 uCenter, uN;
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
    float r = length(p - uCenter), edge = uMode > 0.5 ? dot(p - uCenter, uN) : uRadius - r; // metres to the shore (circle, or a straight shore line)
    vec3 body = mix(uShallow, uDeep, smoothstep(0.6, 9.0, edge));
    vec3 col = mix(body, refl, F);
    col = mix(col, uShallow * 1.3 + vec3(0.05, 0.04, 0.02), (1.0 - smoothstep(0.0, 1.5, edge)) * 0.4); // sandy shallows
    // sun / moon glints, broken into twinkles by the ripples
    vec3 Hv = normalize(uLightDir + V); float nh = max(dot(n, Hv), 0.0);
    float tw = vn(p * 3.0 + uTime * vec2(0.7, -0.5));
    col += uLightCol * uGlint * (pow(nh, 1400.0) * 5.0 + pow(nh, 260.0) * 0.08) * (0.2 + 1.8 * tw * tw);
    // foam line at the shore + lacy bubbles just inside it
    float ang = uMode > 0.5 ? dot(p, vec2(-uN.y, uN.x)) * 0.25 : atan(p.y - uCenter.y, p.x - uCenter.x);
    float wob = 0.12 * sin(ang * 37.0 + uTime * 1.3) + 0.2 * vn(p * 2.5 + vec2(uTime * 0.3, 0.0));
    float foam = smoothstep(0.32, 0.04, edge + 0.6 * wob - 0.06 * sin(uTime * 1.1));
    foam = max(foam, 0.3 * smoothstep(0.66, 0.8, vn(p * 9.0 + vec2(0.0, uTime * 0.6))) * (1.0 - smoothstep(0.2, 0.8, edge)));
    foam *= mix(1.0, 0.35 + 0.9 * vn(p * 13.0 - vec2(uTime * 0.4, 0.0)), near); // lacy, not a solid band
    col = mix(col, uFoam, clamp(foam, 0.0, 1.0) * 0.7 * uFoamK);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;
// o: { center: v3 (on the ground), radius (a round lake, foam at its rim) | w, d (a rectangle: the sea),
//      shore: { p: [x, z], n: [nx, nz] } (rectangles: a straight shore line through p, n pointing out to sea; no shore = open water),
//      foam (0..1, default 1), y (surface height, default 0.03), res (reflection texture scale, default 0.5 of the frame), segs }
function makeWater(o = {}) {
  const c = o.center || v3(0, 0, 0), rect = o.w !== undefined, sh = o.shore;
  const n = sh ? new THREE.Vector2(sh.n[0], sh.n[1]).normalize() : new THREE.Vector2(0, 1);
  const shader = {
    name: 'LakeWater', vertexShader: WATER_VS, fragmentShader: WATER_FS,
    uniforms: {
      color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
      uTime: { value: 0 }, uRadius: { value: rect ? 1e5 : o.radius + 0.3 }, uCenter: { value: sh ? new THREE.Vector2(sh.p[0], sh.p[1]) : new THREE.Vector2(c.x, c.z) },
      uMode: { value: rect && sh ? 1 : 0 }, uN: { value: n }, uFoamK: { value: o.foam ?? 1 },
      uGlint: { value: 3 }, uFmin: { value: 0.6 }, uFmax: { value: 1 }, uDistort: { value: 0.07 },
      uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() }, uFoam: { value: new THREE.Color() },
      uLightDir: { value: v3(0, 1, 0) }, uLightCol: { value: new THREE.Color() },
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    },
  };
  const geo = rect ? new THREE.PlaneGeometry(o.w, o.d, 1, 1) : new THREE.CircleGeometry(o.radius + 0.3, o.segs || 128), res = o.res || 0.5;
  const w = new Reflector(geo, { textureWidth: Math.round(W * res), textureHeight: Math.round(H * res), color: 0x8fa3a8, clipBias: 0.003, shader });
  w.material.fog = true; w.name = o.name || 'water';
  w.rotation.x = -PI / 2; w.position.set(c.x, o.y ?? 0.03, c.z); (o.parent || world).add(w); hookReflector(w);
  w.userData.water = { center: c.clone(), radius: o.radius, w: o.w, d: o.d }; WATERS.push(w);
  if (curLook) waterLook(w, curLookName, curLook);
  return w;
}
// is p within `m` metres of any water body (for the water-lapping ambience)
function nearWater(p, m = 7) {
  for (const w of WATERS) { const o = w.userData.water, c = o.center;
    if (o.w === undefined ? Math.hypot(p.x - c.x, p.z - c.z) < o.radius + m : Math.abs(p.x - c.x) < o.w / 2 + m && Math.abs(p.z - c.z) < o.d / 2 + m) return true; }
  return false;
}
function waterLook(water, name, L) { // called from look(): tint, palette, light for glints, and the clock
  const u = water.material.uniforms, P = L.waterLook || WATER_LOOKS[name] || WATER_LOOKS.day;
  u.color.value.set(L.water); u.uDeep.value.set(P.deep); u.uShallow.value.set(P.shallow); u.uFoam.value.set(P.foam);
  u.uGlint.value = P.glint; u.uFmin.value = P.fmin; u.uFmax.value = P.fmax; u.uTime.value = curT;
  if (L.night) { u.uLightDir.value.copy(moon.position).normalize(); u.uLightCol.value.set(0xdfe8ff); }
  else { u.uLightDir.value.copy(L.sun[2]).normalize(); u.uLightCol.value.set(L.sun[0]); }
}
// sand ring round a round lake (centre LAKE, radius LR): wet and dark at the waterline, dry further up, ragged outer edge
function makeShore(LAKE, LR) {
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

// ---------- interiors (far away from the town) ----------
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
  // o.glasses: every face (the avatar's plan, f_c_*, the blink, ...) is drawn with the glasses on (glassesFace)
  ch.setFace = k => { if (ch.face !== k) { const kind = (!o.pale && fmap[k]) || k; P.HeadMesh.material.map = headTex(o.pale ? '#c8d4de' : skin, o.glasses ? glassesFace(kind) : kind); P.HeadMesh.material.needsUpdate = true; ch.face = k; } };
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
// if the recording does not have the word (s7: build/timing.json is a Piper PLACEHOLDER until the user records; check its words).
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
//   (from 'closest') pedal (phase)  kick  drag  walker  carry  ride (+ rideSwing, rideT, rideLean)  lookPh  lookSgn
//   act: [[t0, clip, o], ...] real R6 clips cross-faded on a timeline   emote / et / eo: one clip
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
  // (pose options added in video #2 'closest': pedal, kick, drag, walker, carry, ride)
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
  if (DRY) DRY.walkers.push({ id, o }); // the sound dry run hears its footsteps
  return S(id, pos, face2(a, b) + PI, { walk: t * (o.speed || 9), dist, amp: o.amp ?? ((o.speed || 9) >= 13 ? 1 : 0.75), t, run: (o.speed || 9) >= 13, ...o });
}

// townsfolk: the 46 crowd avatars (assets/rbx/av_crowd_NN.glb). Order picked by hand so that neighbouring ids
// (who stand next to each other in most shots) never look alike: c0 mailman, c1 old lady, c2 woman, c3 kid, c4 old man...
const CROWD = [4, 6, 22, 9, 15, 13, 19, 2, 11, 25, 7, 28, 16, 31, 10, 34, 0, 21, 12, 29, 3, 24, 14, 40, 5, 33, 8, 41, 18, 36, 20, 30, 26, 38, 23, 44, 1, 27, 32, 35, 37, 39, 42, 43, 45, 17];
const crowdAv = i => 'av_crowd_' + String(CROWD[i % CROWD.length]).padStart(2, '0');

// ---------- old photographs (rendered from the 3D world at boot, then aged to sepia) ----------
// bakePhoto(stage, camPos, camLook, o) -> CanvasTexture. stage() places the characters / props (S(...)) after every
// character was reset; o: { look ('day'), w, h (768 x 520), fov (42), sepia (true; false = a warm colour print, closest's style) }.
// Put the texture on a frame's 'Photo' material (set map.flipY = false for the frame.glb UVs), a poster, a fullscreen insert...
function bakePhoto(stage, camPos, camLook, o = {}) {
  const PW = o.w || 768, PH = o.h || 520, rt = new THREE.WebGLRenderTarget(PW, PH);
  // the water mirrors render at full photo resolution and without ripples for the bake (a reflection in a photo has to read)
  const saved = WATERS.map(w => { const r = w.getRenderTarget(), u = w.material.uniforms; const s = [w, r.width, r.height, u.uDistort.value]; r.setSize(PW * 2, PH * 2); u.uDistort.value = 0.01; return s; });
  allChars.forEach(resetChar); stage();
  look(o.look || 'day', camLook); WATERS.forEach(w => { w.material.uniforms.uFmin.value = 0.88; }); // a calm, glassy mirror for the photograph
  // the photographer had the sun behind him: key light from the camera side, so the faces turned to the lens are lit
  _ld.subVectors(camPos, camLook).setY(0).normalize().multiplyScalar(0.8).add(v3(0.35, 0.6, 0)); sun.position.copy(camLook).addScaledVector(_ld.normalize(), 80); sun.target.position.copy(camLook);
  lookPass();
  const pc = new THREE.PerspectiveCamera(o.fov || 42, PW / PH, 0.1, 600); pc.position.copy(camPos); pc.lookAt(camLook);
  renderer.setRenderTarget(rt); renderer.render(scene, pc); renderer.setRenderTarget(null);
  for (const [w, ow, oh, od] of saved) { w.getRenderTarget().setSize(ow, oh); w.material.uniforms.uDistort.value = od; }
  const px = new Uint8Array(PW * PH * 4); renderer.readRenderTargetPixels(rt, 0, 0, PW, PH, px);
  allChars.forEach(resetChar);
  if (o.sepia === false) return canvasTex(PW, PH, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((h - 1 - y) * w + x) * 4, k = (y * w + x) * 4;
      img.data[k] = Math.min(255, px[i] * 1.05 + 14); img.data[k + 1] = Math.min(255, px[i + 1] * 0.98 + 8); img.data[k + 2] = px[i + 2] * 0.85; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0); g.strokeStyle = '#fbf6ea'; g.lineWidth = Math.round(w * 0.035); g.strokeRect(0, 0, w, h);
  });
  return canvasTex(PW, PH, (g, w, h) => {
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

// ---------- camera: authored sub-shots ----------
// Every narration line has a hand-written list of sub-shots in SUB (below the shots). Each one starts on a chosen word of
// the line (or, for the placeholder-voice lines 24-32, at a fraction u of the line) and defines the camera at its start
// and end; the move between them is linear in time (constant speed), like the reference: push-ins, pans with a little
// roll, the odd pull-out, and crash zooms (a fast zoom in the first 0.22 s, then hold) on story beats. No random framing.
// Sub-shot fields (all optional except at):
//   at: 'word' (first occurrence at/after the previous cut) | u (number, fraction of the line)   tag: content switch for the shot fn
//   fr: 'K'  coordinates are local to the frame registered as FRAMES.K (sets.js: E.FRAMES.BED = v3(300, 0, 0) for a room far away)
//   at: 'word#n'  the n-th occurrence (0-based) of a repeated word in the line (from 'closest')
//   L, L1: look-at target start / end      P, P1: camera position start / end (P1 defaults to a push of `push` toward L)
//   a, e, r: orbit instead of P: yaw (deg, 0 = camera on the +Z side), elevation (deg, > 0 above), distance;  pan / de: yaw / elevation change
//   push: image-scale change (0.1 = 10 % closer; negative = pull-out)   fov, fov1   roll: [deg0, deg1]
//   crash: zoom factor - 1 (0.35 = 35 %), crashAt: word | u (default: the cut)   trk: ['id', [ox, oy, oz], w] target follows a character
//   (trk id may also name an Object3D registered in TRACK: sets.js E.TRACK.boat = boatGroup)   shake (amplitude; the lake never shakes)
const RING_AX = 1.25; // the ringing arm's forward angle (rad) for pose 'ring'
const FRAMES = {}, TRACK = {}; // named local frames for sub-shot coordinates / trackable objects (filled by the story)
let SUB = {}; // line -> authored sub-shot list (merged from the acts at boot)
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
// cam(p0, p1, l0, l1, u, fov, shake, t): a line WITH an authored sub-shot list ignores the arguments (cam() is enough;
// the engine calls it itself if a shot did not); a line without one gets the linear move p0 -> p1 looking l0 -> l1.
function cam(p0, p1, l0, l1, u, fov = 50, shake = 0, t = 0) {
  const o = CUR.sub; let roll = 0, f = fov, zoom = 1; CUR.camDone = true;
  if (!o && !p0) return;
  camera.up.set(0, 1, 0);
  if (!o) { // fallback for a line without an authored list: the shot's own move, linear, nothing added
    const e = clamp(u); camera.position.copy(p0).lerp(p1, e); _c0.copy(l0).lerp(l1, e);
  } else {
    const s = o.s, su = CUR.su, O = s.fr ? FRAMES[s.fr] : null;
    if (s.fr && !O) throw new Error('unknown sub-shot frame ' + s.fr);
    const V = a => v3(a[0], a[1], a[2]).add(O || _cd.set(0, 0, 0));
    const La = V(s.L), Lb = s.L1 ? V(s.L1) : La.clone();
    _c0.copy(La).lerp(Lb, su);
    if (s.trk) { const ob = CH[s.trk[0]] ? CH[s.trk[0]].g : TRACK[s.trk[0]], of = s.trk[1] || [0, 1.5, 0], w = s.trk[2] ?? 1; ob.updateMatrixWorld(true); ob.getWorldPosition(_c1).add(v3(of[0], of[1], of[2])); _c0.lerp(_c1, w); }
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
  if (PULL !== 1) camera.position.sub(_c0).multiplyScalar(PULL).add(_c0); // global pull-out (Q pull)
  if (shake) { camera.position.x += Math.sin(t * 47) * shake; camera.position.y += Math.cos(t * 53) * shake; }
  _c1.copy(_c0).sub(camera.position); if (Math.hypot(_c1.x, _c1.z) < 0.05 * _c1.length()) camera.up.set(0, 0, -1); // straight down
  camera.lookAt(_c0); camera.rotateZ(roll);
  camera.fov = 2 * Math.atan(Math.tan(f * PI / 360) / zoom) * 180 / PI; camera.updateProjectionMatrix();
}

// ---------- captions ----------
let CAPS = [], TIMING, TOTAL, FLASHES = [], curT = 0;
function buildCaptions() {
  CAPS = [];
  if (TIMING.timing[0].words) {
    TIMING.timing.forEach((tm, i) => tm.words.forEach((o, j) => {
      const nx = tm.words[j + 1] ? tm.words[j + 1].s : tm.end + 0.15;
      CAPS.push({ words: [{ w: o.w, s: o.s, e: nx }], s: o.s, e: nx - 0.12, line: i });
    }));
    return;
  }
  TIMING.timing.forEach((tm, i) => {
    const words = TIMING.lines[i].split(/\s+/);
    const weights = words.map(w => w.replace(/[^\w']/g, '').length + 2 + (/[.?!:]$/.test(w) ? 5 : /,$/.test(w) ? 2 : 0));
    const tot = weights.reduce((a, b) => a + b, 0); let acc = tm.start; const span = tm.end - tm.start;
    const ws = words.map((w, j) => { const s = acc; acc += weights[j] / tot * span; return { w, s, e: acc }; });
    // chunks of up to 3 words, break after punctuation
    let cur = [];
    ws.forEach((o, j) => { cur.push(o); if (cur.length === 3 || /[.?!,:]["”]?$/.test(o.w) || j === ws.length - 1) { CAPS.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e, line: i }); cur = []; } });
  });
}
function drawCaption(t) {
  const c = CAPS.find(c => t >= c.s && t < c.e + 0.12); if (!c) return;
  const txt = c.words.map(o => o.w).join(' ').replace(/(\d):(\d)/g, '$1\u0001$2').replace(/[^A-Za-z0-9' \u0001]/g, '').replace(/\u0001/g, ':'); // keeps '8:00'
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
const GRADE = { // (a story look can carry its own: LOOKS.x.grade / LOOKS.x.bloom)
  day: 'saturate(1.32) contrast(1.14) brightness(1.02) sepia(0.08)',
  dusk: 'saturate(1.25) contrast(1.14) sepia(0.06)',
  fog: 'saturate(1.05) contrast(1.08)',
  night: 'saturate(1.04) contrast(1.16) brightness(1.04)',
  indoor: 'saturate(1.15) contrast(1.14) brightness(1.06)',
  office: 'saturate(1.28) contrast(1.14) sepia(0.1)',
  morning: 'saturate(1.34) contrast(1.13) brightness(1.05) sepia(0.1)', // closest
};
// cheap bloom: a quarter-size copy keeps only the bright parts (brightness + contrast act as a soft threshold),
// is blurred at two radii and screened back on top: halos round the sun, lamps, windows and glints
const BLOOM = { day: [0.62, 3.2, 0.55], dusk: [0.62, 3.0, 0.6], fog: [0.6, 3.0, 0.35], night: [0.72, 3.6, 0.75], indoor: [0.7, 3.4, 0.7], office: [0.62, 3.2, 0.5], morning: [0.62, 3.2, 0.55] };
const bc1 = document.createElement('canvas'), bc2 = document.createElement('canvas');
bc1.width = Math.ceil(W / 4); bc1.height = Math.ceil(H / 4); bc2.width = Math.ceil(W / 12); bc2.height = Math.ceil(H / 12);
const bx1 = bc1.getContext('2d'), bx2 = bc2.getContext('2d');
function bloom() {
  const [b, c, k] = curLook.bloom || BLOOM[curLookName] || BLOOM.day;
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
// One shot function per narration line (from the acts). A shot runs every frame: (u = 0..1 through the line,
// t = seconds since the line's cut, d = the line's duration, i = line index) -> sets the look, characters, props, camera.
let SHOTS = [];
function shotStart(i) { return i === 0 ? 0 : TIMING.timing[i].start - 0.05; }
function shotAt(t) { let i = 0; for (let k = 0; k < TIMING.timing.length; k++) if (t >= shotStart(k)) i = k; return i; }
const warned = new Set();
function fallbackShot(u, t, d, i) { // a line no act covers: Daniel talking to camera in the day look (and a warning)
  if (!warned.has(i)) { warned.add(i); console.warn('no shot for line', i); }
  look('day'); if (CH.dan) S('dan', v3(0, 0, 0), 0, { t, talk: 1 });
  camera.position.set(0.3, 1.25, -2.2); camera.lookAt(0, 1.45, 0); camera.fov = 40; camera.updateProjectionMatrix();
}
// stage(t): put the world in its state at time t (characters, props, camera, look) without drawing it.
// renderFrame and the sound dry run both use it, so what you hear is what is on screen.
function stage(t) {
  curT = t;
  const i = shotAt(t), s0 = shotStart(i), s1 = i + 1 < TIMING.timing.length ? shotStart(i + 1) : TOTAL;
  const d = s1 - s0, lt = t - s0, u = clamp(lt / d);
  Object.assign(CUR, { i, lt, d, T: t, memory: false, fill: undefined, noShadow: false, overlay: null, camDone: false }); pickSub();
  allChars.forEach(resetChar);
  if (SETS.reset) SETS.reset(E, t, i);
  (SHOTS[i] || fallbackShot)(u, lt, d, i);
  if (!curLook) look('day');
  if (!CUR.camDone && CUR.sub) cam();
  if (SETS.after) SETS.after(E, t, i);
  lookPass();
  // opt-in soft key from the camera side (closest's night fill; the lake never used it): a shot sets CUR.fill = intensity
  if (CUR.fill) { camera.updateMatrixWorld(); fill.position.copy(camera.position).add(v3(0, 1.5, 0)); fill.target.position.copy(camera.position).add(camera.getWorldDirection(_v).multiplyScalar(10)); fill.intensity = CUR.fill; } else fill.intensity = 0;
  return { i, u };
}
const fill = new THREE.DirectionalLight(0xc8d8ff, 0); scene.add(fill, fill.target);
function renderFrame(t) {
  const { i, u } = stage(t);
  warm.castShadow = warm.intensity > 0 && !!curLook.indoor; // the room light throws real shadows indoors
  sun.castShadow = !CUR.noShadow;
  renderer.render(scene, camera);
  ctx.filter = (curLook.grade || GRADE[curLookName] || GRADE.day) + (CUR.memory ? ' sepia(0.32) saturate(1.15) brightness(1.06)' : ''); ctx.drawImage(glCanvas, 0, 0); ctx.filter = 'none';
  bloom(); grade(t, i, u);
  if (CUR.memory) { ctx.fillStyle = 'rgba(255,236,200,0.07)'; ctx.fillRect(0, 0, W, H); } // a memory: warm, soft, a little faded (closest)
  if (CUR.overlay) CUR.overlay(ctx, W, H, t); // a shot's own 2D layer (an insert, a photo held to the lens...): under the caption
  drawCaption(t);
}

// ---------- the helper API handed to the story files (docs/ENGINE.md) ----------
let E = null, DRY = null;
function makeAPI() {
  return {
    THREE, Reflector, PI, clamp, lerp, ease, seg, v3, spr, snap, pop, rng, hash, idHash,
    renderer, scene, camera, WIDTH: W, HEIGHT: H, ctx, glCanvas, Q,
    hemi, sun, warm, prac, red, fill,
    LOOKS, SKIES, paintSky, look, WATER_LOOKS, GRADE, BLOOM, get curLook() { return curLook; }, get curLookName() { return curLookName; },
    SUN_DAY, SUN_DUSK, SUN_MORN, MOON_AT, moon, stars,
    canvasTex, tex, planks, rr, glowTex, face, FACES, headTex,
    world, G, RBX, AVMETA, place, P, inst, addBox, std, assetH, fence, gate, chalk, decal, poster, setGround, gy,
    windowMats, setWindows, LAMP_FX, LAMPS, room, windowIn, outsideBackdrop, makeWater, WATERS, nearWater, makeShore,
    tagged, hookReflector, bakePhoto,
    makeChar, CH, allChars, S, walk, pose, face2, resetChar, setOpacity, crowdAv, CROWD, AV_SCALE, CLIPS, clip, aim, rot, lookPass,
    cam, CUR, tagIs, subT, wd, lineWords, lineWordTime, shotStart, shotAt, FRAMES, TRACK, SUBS,
    TIMING, TOTAL, get T() { return curT; },
    SET: {}, // the story's own handles (sets.js puts its props / groups here; the acts read them)
  };
}

// ---------- boot ----------
async function boot() {
  const loader = new GLTFLoader();
  const names = [...new Set(SETS.ASSETS || [])];
  await Promise.all(names.map(async n => G[n] = await loader.loadAsync(`../assets/${n}.glb`)));
  const mc = await (await fetch('../assets/rbx/meta_crowd.json')).json(), mv = await (await fetch('../assets/rbx/meta_cast_v2.json')).json();
  for (const [k, v] of Object.entries(mc)) AVMETA['av_' + k] = v;
  for (const [k, v] of Object.entries(mv)) AVMETA['av2_' + k] = v;
  try { loadClips(await (await fetch('../anims/r6.json')).json()); } catch (e) { console.warn('anims/r6.json missing: procedural walk only'); }
  const rb = [...new Set(SETS.RBX_ASSETS || [])];
  await Promise.all(rb.map(async n => RBX[n] = await loader.loadAsync(`../assets/rbx/${n}.glb`)));
  await document.fonts.load('900 40px Cap'); await document.fonts.load('700 40px Fred'); await loadFaces();
  TIMING = await (await fetch('../build/timing.json')).json(); TOTAL = TIMING.total + 1.6;
  if (SETS.LOOKS) Object.assign(LOOKS, SETS.LOOKS);
  E = makeAPI();
  SETS.build(E); SETS.cast(E); buildLampFx();
  if (SETS.boot) SETS.boot(E); // after the cast: bake photos, put props in hands...
  // the acts: each returns { lines: [first, last], shots: { i: fn }, sub: { i: [...] }, events(H) }
  const ACTS = [ACT1, ACT2, ACT3].map(f => f(E)), N = TIMING.timing.length, owner = [];
  SHOTS = new Array(N).fill(null); SUB = {};
  ACTS.forEach((a, k) => {
    const [f0, f1] = a.lines || [0, N - 1];
    for (const [key, fn] of Object.entries(a.shots || {})) {
      const i = +key; if (i < f0 || i > f1) console.warn(`act${k + 1}: shot ${i} is outside its lines ${f0}-${f1}`);
      if (owner[i] !== undefined) console.warn(`line ${i}: shot defined by act${owner[i] + 1} and act${k + 1}`);
      owner[i] = k; SHOTS[i] = fn;
    }
    for (const [key, list] of Object.entries(a.sub || {})) SUB[+key] = list;
  });
  for (let i = 0; i < N; i++) if (!SHOTS[i]) console.warn('no shot for line', i);
  E.ACTS = ACTS;
  buildCaptions(); buildSubs();
  window.EVENTS = buildEvents(); FLASHES = window.EVENTS.filter(e => e.id === 'sting').map(e => e.t);
  if (Q.get('lab')) window.LAB = { E, S, CH, cam, look, v3, camera, renderer, scene, allChars, resetChar, walk, pose, CUR, ctx, glCanvas, CLIPS, stage, setCurT: x => { curT = x; },
    // render one hand-set test frame: setup() places characters and the camera (camera.position / lookAt), no shot logic
    frame(setup) { allChars.forEach(resetChar); setup(); lookPass(); renderer.render(scene, camera); ctx.drawImage(glCanvas, 0, 0); } };
  window.TOTAL = TOTAL; window.renderFrame = renderFrame; window.SUBS = SUBS; window.shotStart = shotStart; window.READY = true;
  if (Q.get('t')) renderFrame(+Q.get('t'));
}

// ---------- sound-effect cues (absolute seconds), read by the audio mixer (src/audio.py from build/events.json) ----------
// As in the lake, most cues are not typed in as times: the cut is dry-run here (every frame staged at 60 Hz without
// rendering) and the sounds are read off what actually happens on screen: each heel strike of a walking character
// (surface from sets.js surface(), level from the camera distance), the ambience under every sub-shot (look / indoors /
// near water / crowd). Object sounds (a bell swinging, a rope snapping, a splash) are read off the screen in cues.js dry();
// story beats are placed by hand on words in each act's events(H) and in cues.js beats(H).
function buildEvents() {
  const ev = [], L = i => TIMING.timing[i], at = (i, f) => L(i).start + (L(i).end - L(i).start) * f;
  const Wd = (i, w, after = 0, fb = 0.5) => { // absolute word time ('word#n' = the n-th occurrence)
    if (w.includes('#')) { const [wn, n] = w.split('#'), key = wn.toLowerCase().replace(/[^a-z0-9']/g, ''), hits = (L(i).words || []).filter(o => o.w.toLowerCase().replace(/[^a-z0-9']/g, '') === key); return hits[+n] ? hits[+n].s : at(i, fb); }
    const x = lineWordTime(i, w, after); return x === null ? at(i, fb) : x;
  };
  const sub = (i, k) => { const o = SUBS[i] && SUBS[i][k]; return o ? shotStart(i) + o.t0 : at(i, 0); };
  const subTag = (i, tag) => { for (const o of SUBS[i] || []) if (o.s.tag === tag) return shotStart(i) + o.t0; return null; };
  const crashT = (i, k) => SUBS[i] && SUBS[i][k] ? shotStart(i) + SUBS[i][k].tc : at(i, 0);
  const push = (t, id, o = {}) => { if (t !== null && t !== undefined && t >= 0 && t < TOTAL) ev.push({ t: +t.toFixed(3), id, ...o }); };
  const frustum = new THREE.Frustum(), pm = new THREE.Matrix4();
  const H = { push, L, at, W: Wd, sub, subTag, crashT, shotStart, shotAt, TIMING, TOTAL, E, frustum, camera,
    inView: p => frustum.containsPoint(p), once: new Set(), state: {}, DT: 1 / 60, n: 0, t: 0, i: 0, key: '' };

  // ---------- 1. dry run ----------
  const DT = 1 / 60;
  const feet = {}, lastStep = {}, segs = [];
  const foot = v3(0, 0, 0);
  const surf = (ch, p) => {
    if (SETS.surface) { const s = SETS.surface(p, E, ch); if (s) return s; }
    if (curLook.indoor || p.y > 0.3) return 'wood';
    return 'grass';
  };
  DRY = { walkers: [] };
  for (let n = 0, t = 0; t < TOTAL; n++, t = n * DT) {
    DRY.walkers = [];
    const { i } = stage(t);
    camera.updateMatrixWorld(true); pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
    const key = i + ':' + CUR.k, indoor = !!curLook.indoor;
    Object.assign(H, { n, t, i, key, indoor });

    // footsteps: heel strike = the moment a foot is furthest forward (local -Z) in the stride
    const near = DRY.walkers.map(w => ({ ...w, ch: CH[w.id] })).map(w => ({ ...w, dist: w.ch.g.position.distanceTo(camera.position) })).sort((a, b) => a.dist - b.dist);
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

    // the story's own on-screen sounds (props that move, bodies hitting the water...)
    if (CUES.dry) CUES.dry(E, H);

    // what the ambience is under this frame
    let crowd = 0; for (const ch of allChars) if (/^c\d/.test(ch.id) && ch.g.userData.active) crowd++;
    const amb = curLook.amb || (indoor ? (curLook.night ? 'room_night' : 'room_day') : curLookName);
    const st = { amb, lake: !indoor && nearWater(camera.position, 7), crowd: crowd >= 5 ? 'town' : '', fire: false };
    if (CUES.ambience) CUES.ambience(E, H, st); // may change st (e.g. crowd: 'fest', fire: true)
    const cur = segs[segs.length - 1];
    if (cur && cur.amb === st.amb && cur.lake === st.lake && cur.crowd === st.crowd && cur.fire === st.fire) cur.e = t + DT;
    else segs.push({ ...st, s: t, e: t + DT });
  }
  DRY = null;
  // ambience beds: one per run of sub-shots that share it
  const bed = (field, val, id, extra = {}) => {
    let run = null;
    for (const s of segs) {
      const v = s[field]; const ok = val === undefined ? !!v : v === val;
      if (ok && run && Math.abs(run.e - s.s) < 0.02) run.e = s.e;
      else if (ok) { if (run) push(run.s, id, { dur: +(run.e - run.s).toFixed(3), ...extra, ...(field === 'crowd' ? { kind: run.v } : {}) }); run = { s: s.s, e: s.e, v }; }
    }
    if (run) push(run.s, id, { dur: +(run.e - run.s).toFixed(3), ...extra, ...(field === 'crowd' ? { kind: run.v } : {}) });
  };
  for (const a of [...new Set(segs.map(s => s.amb))]) bed('amb', a, 'amb', { kind: a });
  bed('lake', true, 'lap'); bed('fire', true, 'fire');
  for (const c of [...new Set(segs.map(s => s.crowd).filter(Boolean))]) bed('crowd', c, 'murmur', {});

  // ---------- 2. story beats, placed by hand (each act's events(H), then cues.js beats(H)) ----------
  for (const a of E.ACTS) if (a.events) a.events(H);
  if (CUES.beats) CUES.beats(E, H);
  return ev.sort((a, b) => a.t - b.t);
}
boot();
