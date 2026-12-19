// fx lab: a small stand-in for scene.js (same renderer settings, day/night looks, R6 rigs from assets/rbx) to test lib/fx.js.
// The full scene.js copy (scene_copy.js) cannot boot here without build/timing.json; the hook points are documented in INTEGRATE.md.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createFX } from '../../lib/fx.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 270), H = +(Q.get('h') || 480), PI = Math.PI;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (u, a, b) => clamp((u - a) / (b - a));
const ease = u => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 900);
const hemi = new THREE.HemisphereLight(0xb8d2ff, 0x8a6a48, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffc58a, 3.9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 170 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; scene.add(sun, sun.target);
const world = new THREE.Group(); scene.add(world);
function look(night) {
  if (night) { scene.background = new THREE.Color(0x0b1226); scene.fog = new THREE.Fog(0x141a30, 30, 140); hemi.color.set(0x6a78b8); hemi.groundColor.set(0x2a2030); hemi.intensity = 0.7; sun.color.set(0x9fb0ff); sun.intensity = 0.9; renderer.toneMappingExposure = 1.2; }
  else { scene.background = new THREE.Color(0x9cc6f2); scene.fog = new THREE.Fog(0xd8d6c8, 60, 290); hemi.color.set(0xb8d2ff); hemi.groundColor.set(0x8a6a48); hemi.intensity = 1.0; sun.color.set(0xffc58a); sun.intensity = 3.9; renderer.toneMappingExposure = 1.02; }
  sun.position.set(22, 50, 34).setLength(80); sun.target.position.set(0, 0, 0);
}
const TL = new THREE.TextureLoader();
const tex = (f, r) => { const t = TL.load('../../../textures/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(r, r); t.colorSpace = THREE.SRGBColorSpace; return t; };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });

// ---------- set: grass, a cobbled square, a stretch of the town wall, two houses, the Stone ----------
const S = {};
function buildSet() {
  const gm = std(0xffffff, { map: tex('grass_col.jpg', 40) });
  S.ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-PI / 2), gm); S.ground.receiveShadow = true; world.add(S.ground);
  S.square = new THREE.Mesh(new THREE.CircleGeometry(9, 48).rotateX(-PI / 2), std(0xffffff, { map: tex('cobble_col.jpg', 6) })); S.square.position.y = 0.01; S.square.receiveShadow = true; world.add(S.square);
  S.wall = new THREE.Group(); world.add(S.wall);
  const wm = std(0xd8cbb4, { map: tex('concrete_col.jpg', 2) });
  for (let k = -4; k <= 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.2, 0.8), wm); b.position.set(k * 2.02, 1.6, -10); b.castShadow = b.receiveShadow = true; S.wall.add(b);
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.9), wm); c.position.set(k * 2.02 - 0.5, 3.5, -10); c.castShadow = true; S.wall.add(c); }
  S.houses = [];
  const house = (x, z, col, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), std(col)); b.position.y = 1.5; b.castShadow = b.receiveShadow = true; g.add(b);
    const r = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.8, 4).rotateY(PI / 4), std(0x8a3a2a)); r.position.y = 3.9; r.castShadow = true; g.add(r);
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.1), std(0x5a3a22)); d.position.set(0, 0.85, 2.02); g.add(d);
    for (const sx of [-1.2, 1.2]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.1), std(0x9ac0e0, { emissive: 0x000000 })); w.position.set(sx, 1.9, 2.02); g.add(w); }
    S.houses.push(g); return g; };
  house(7, -5, 0xe8d8b0, -0.5); house(-7.5, -4.5, 0xd0e0e8, 0.45); house(10, 5, 0xf0c8a8, -1.4); house(-10, 5, 0xc8e0b8, 1.3);
  S.stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0).scale(1.2, 0.8, 1), std(0x8c8a84, { roughness: 0.95, flatShading: true })); S.stone.position.set(0, 0.5, 0); S.stone.castShadow = S.stone.receiveShadow = true; world.add(S.stone);
  S.anvil = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.5), std(0x3a3a40, { metalness: 0.6, roughness: 0.4 })); S.anvil.position.set(0, 0.3, 0); world.add(S.anvil); S.anvil.visible = false;
  S.crate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), std(0xa07040)); S.crate.position.set(-1.6, 0.5, 0); S.crate.castShadow = S.crate.receiveShadow = true; world.add(S.crate); S.crate.visible = false;
}

// ---------- characters (same loading as makeChar in scene.js) ----------
const RBX = {}, AVM = {}, CH = {}, FACE = {};
const AV_SCALE = 0.407;
async function loadAll() {
  const L = new GLTFLoader();
  const mc = await (await fetch('../../../assets/rbx/meta_crowd.json')).json(), mv = await (await fetch('../../../assets/rbx/meta_cast_v2.json')).json();
  for (const [k, v] of Object.entries(mc)) AVM['av_' + k] = v; for (const [k, v] of Object.entries(mv)) AVM['av2_' + k] = v;
  const avs = ['av2_daniel', 'av2_sophie', 'av_crowd_01', 'av_crowd_05', 'av_crowd_09', 'av_crowd_12', 'av_crowd_17', 'av_crowd_24', 'av_crowd_31'];
  await Promise.all(avs.map(async n => RBX[n] = await L.loadAsync(`../../../assets/rbx/${n}.glb`)));
  await Promise.all(['neutral', 'terror', 'happy', 'shock', 'worried', 'c_cry', 'grin'].map(async f => { const img = new Image(); img.src = `../../../faces/${f}.png`; await img.decode(); FACE[f] = img; }));
}
const HT = {};
function headTex(skin, f) { const k = skin + f; if (HT[k]) return HT[k]; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = skin; g.fillRect(0, 0, 256, 256); g.drawImage(FACE[f], 0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return HT[k] = t; }
function makeChar(id, av, o = {}) {
  const inner = RBX[av].scene.clone(true), m = AVM[av] || { skin: [0.9, 0.75, 0.6], height: 1 }; inner.scale.setScalar(AV_SCALE * (m.height || 1) * (o.scale || 1));
  const g = new THREE.Group(); g.add(inner); g.name = id;
  const find = sfx => { let r = null; inner.traverse(n => { if (!r && n.name.endsWith(sfx)) r = n; }); return r; };
  const P = { Torso: find('_Torso_joint'), Head: find('_Head_joint'), ArmL: find('_Left_Arm_joint'), ArmR: find('_Right_Arm_joint'), LegL: find('_Left_Leg_joint'), LegR: find('_Right_Leg_joint'), HeadMesh: find('_Head') };
  inner.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); } });
  const skin = '#' + new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace);
  P.HeadMesh.material = new THREE.MeshStandardMaterial({ roughness: 0.6, color: 0xffffff });
  const ch = { id, g, P, base: {} }; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) ch.base[k] = P[k].position.clone();
  ch.setFace = f => { P.HeadMesh.material.map = headTex(skin, f); P.HeadMesh.material.needsUpdate = true; };
  ch.setFace('neutral'); g.visible = false; world.add(g); CH[id] = ch; return ch;
}
function reset(ch) { ch.g.visible = false; ch.g.position.set(0, 0, 0); ch.g.rotation.set(0, 0, 0); for (const k in ch.base) { ch.P[k].rotation.set(0, 0, 0); ch.P[k].position.copy(ch.base[k]); } }
function show(id, pos, ry, f) { const ch = CH[id]; ch.g.visible = true; ch.g.position.copy(pos); ch.g.rotation.y = ry; if (f) ch.setFace(f); return ch; }
const R = (ch, k, x, y = 0, z = 0) => ch.P[k].rotation.set(x, y, z);
function walkPose(ch, ph, amp = 0.7) { const s = Math.sin(ph); R(ch, 'LegL', s * amp); R(ch, 'LegR', -s * amp); R(ch, 'ArmL', -s * amp * 0.9); R(ch, 'ArmR', s * amp * 0.9); }
const handPos = (ch, side = 'R') => { ch.g.updateMatrixWorld(true); return ch.P['Arm' + side].localToWorld(v3(0, -1.9, 0)); };
const chest = ch => { ch.g.updateMatrixWorld(true); return ch.P.Torso.localToWorld(v3(0, 0.6, -0.5)); };
const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) + PI;

// a pickaxe held in the right hand
let pick;
function buildPick() { pick = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 0.22), std(0x7a5030)); h.position.y = -1.5; pick.add(h);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 2.4), std(0x6a6c72, { metalness: 0.5, roughness: 0.45 })); hd.position.set(0, -2.95, 0); pick.add(hd); pick.traverse(n => n.castShadow = true); }

function cam(p0, p1, l0, l1, u, fov = 50) { camera.position.lerpVectors(p0, p1, u); camera.up.set(0, 1, 0); camera.lookAt(_l.lerpVectors(l0, l1, u)); camera.fov = fov; camera.updateProjectionMatrix(); }
const _l = v3(0, 0, 0);
const pushCam = (target, dir, d0, d1, u, fov = 45, lift = 0) => { const p = target.clone().addScaledVector(dir.clone().normalize(), lerp(d0, d1, u)); p.y += lift; cam(p, p, target, target, 0, fov); };

let FX, TOWN;
// ---------- tests: each is (t) => void, shot-local seconds ----------
const T = {
  // a jump off a crate and a landing with a dust ring (v1 "jump"/"fall" beats)
  land(t) { look(false); S.crate.visible = true; S.stone.visible = false;
    const ch = show('dan', v3(0, 0, 0), RY(-PI / 2), 'neutral');
    const tl = 0.62, a = v3(-1.6, 1.0, 0), b = v3(1.0, 0, 0);
    if (t < 0.15) { ch.g.position.copy(a); R(ch, 'LegL', 0.3); R(ch, 'LegR', 0.3); R(ch, 'Torso', -0.25); R(ch, 'ArmL', -0.5); R(ch, 'ArmR', -0.5); }
    else if (t < tl) { const u = (t - 0.15) / (tl - 0.15); ch.g.position.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + 4 * u * (1 - u) * 0.9, 0); R(ch, 'ArmL', 0, 0, -2.6); R(ch, 'ArmR', 0, 0, 2.6); R(ch, 'LegL', 0.5); R(ch, 'LegR', -0.2); ch.setFace('shock'); }
    else { ch.g.position.copy(b); const k = Math.exp(-(t - tl) * 5); ch.g.position.y = -0.18 * k; R(ch, 'Torso', -0.45 * k); R(ch, 'LegL', 0.9 * k); R(ch, 'LegR', 0.9 * k); R(ch, 'ArmL', 0, 0, -1.2 * k); R(ch, 'ArmR', 0, 0, 1.2 * k); ch.setFace('happy'); }
    FX.land(v3(1.0, 0.02, 0), tl, t, { big: 1.2 });
    pushCam(v3(lerp(-1.2, 0.8, ease(seg(t, 0.1, 0.8))), 0.9, 0), v3(0.15, 0.12, 1), 6.4, 5.4, t / 1.6, 45);
  },
  // two pickaxe hits on the Stone: chips, sparks, a little dust
  pick(t) { look(false);
    const ch = show('c1', v3(0, 0, 1.55), 0, 'grin'); ch.P.ArmR.add(pick); pick.visible = true; pick.rotation.set(-PI / 2, 0, 0);
    const hits = [0.5, 1.3]; let ph = t;
    for (const h of hits) if (t > h - 0.8) ph = t - (h - 0.5);
    // wind up 0..0.35 (arms over the head), strike 0.35..0.5 (fast), recoil 0.5..0.8
    const u = ph < 0 ? 0 : ph;
    const ax = u < 0.35 ? lerp(0.2, 2.9, ease(u / 0.35)) : u < 0.5 ? lerp(2.9, 0.55, (u - 0.35) / 0.15) : lerp(0.55, 0.75, Math.sin(seg(u, 0.5, 0.8) * PI));
    R(ch, 'ArmR', ax); R(ch, 'ArmL', ax * 0.9, 0, 0.25); R(ch, 'Torso', u < 0.35 ? 0.1 * ease(u / 0.35) : -0.3 * seg(u, 0.35, 0.5)); R(ch, 'Head', -0.1);
    for (const h of hits) FX.hit(v3(0, 0.95, 0.45), h, t, { dir: v3(0, 0.25, 0.5), seed: h * 10, ground: 0.02 });
    pushCam(v3(0, 1.0, 0.75), v3(1, 0.22, 0.25), 4.8, 4.1, t / 1.8, 45);
  },
  // a girl turns to stone from the feet up, the edge crackling
  stone(t) { look(false);
    S.stone.visible = false; const ch = show('mia', v3(0, 0, 0), PI + 0.35, t < 0.35 ? 'worried' : 'terror'); R(ch, 'ArmL', 0, 0, -0.5); R(ch, 'ArmR', 0.9, 0, 0.3); R(ch, 'Head', 0.05);
    const u = ease(seg(t, 0.3, 1.6)); FX.stone(ch.g, u);
    FX.creak(v3(0.0, 0.02, 0.15), 0.32, t, {});
    pushCam(v3(0, 0.8, 0), v3(0.1, 0.05, 1), 3.6, 3.1, t / 1.8, 45);
  },
  // the Grey creeping out from the foot of the wall across the ground and up a house
  crust(t) { look(false);
    const o = v3(1.5, 0, -9.6), r = lerp(0.5, 13, seg(t, 0, 1.9));
    TOWN.set({ src: [[o, r], [v3(-5, 0, -9.6), r * 0.7]] });
    for (let k = 0; k < 6; k++) { const a = k * 1.1 + 0.4, rr = lerp(0.5, 13, seg(0.15 + k * 0.28, 0, 1.9)); FX.creak(v3(o.x + Math.cos(a) * rr, 0.03, o.z + Math.abs(Math.sin(a)) * rr), 0.15 + k * 0.28, t, { seed: k }); }
    cam(v3(4, 2.6, 6.5), v3(3.6, 2.4, 5.2), v3(1, 0.8, -6), v3(1, 0.8, -6), t / 2, 50);
  },
  // Daniel heals Mia: light flows from his hand into her chest, the stone breaks off her in flakes that turn to light
  heal(t) { look(false); S.stone.visible = false;
    const d = show('dan', v3(-0.6, 0, 0.1), 0, 'worried'), m = show('mia', v3(0.6, 0, -0.1), 0, 'terror');
    d.g.rotation.y = faceTo(d.g.position, m.g.position); m.g.rotation.y = faceTo(m.g.position, d.g.position) + 0.35;
    R(d, 'ArmR', lerp(0.2, 1.45, ease(seg(t, 0, 0.25)))); R(m, 'ArmR', 0.9, 0, 0.3); R(m, 'ArmL', 0, 0, -0.5);
    const src = () => handPos(d, 'R'), dst = () => chest(m);
    FX.glow(src, t, { size: 0.32, k: ease(seg(t, 0.05, 0.3)) * 0.9, pulse: 3 });
    const arrived = FX.flow(src, dst, 0.25, t, { emit: 1.0, travel: 0.55, n: 46, arc: 0.25, swirl: 0.16 });
    const c = chest(m); const rc = lerp(0, 1.6, ease(clamp(arrived)));
    FX.stone(m.g, 1, { clear: [c, rc] });
    FX.peel(m.g, 0.75, t, { n: 46, dur: 1.0, wind: v3(0.3, 1.0, 0.2), size: 0.07 });
    if (t > 1.2) m.setFace('happy'); if (t > 1.3) d.setFace('happy');
    pushCam(v3(0, 1.0, 0), v3(0.4, 0.12, 1), 5.0, 4.4, t / 1.8, 45);
  },
  // the climax: a wave of light sweeps out from the Stone, the Grey and the statues break into light behind it
  wave(t) { look(false);
    const O = v3(0, 0, 0), sp = 9, t0 = 0.15, R0 = FX.wave(O, t0, t, { speed: sp, height: 8, maxR: 60 });
    TOWN.set({ src: [[O, 40]], clear: [O, R0], jag: 0.8 });
    const P = [['c1', -3, 3.5], ['c2', 3.2, 2.6], ['c3', -5.5, -1.5], ['c4', 5.6, -1.8], ['c5', 1.2, 6.5], ['c6', -1.6, 7.2], ['mia', 0.6, 2.2]];
    for (const [id, x, z] of P) { const ch = show(id, v3(x, 0, z), faceTo(v3(x, 0, z), O), 'terror'); R(ch, 'ArmL', 0.6, 0, -0.3); R(ch, 'ArmR', 1.0, 0, 0.3);
      const dist = Math.hypot(x, z), tp = t0 + dist / sp; FX.stone(ch.g, 1, { clear: [v3(0, 0, 0), R0] }); FX.peel(ch.g, tp - 0.05, t, { n: 24, dur: 0.35, wind: v3(x / dist * 0.8, 1.4, z / dist * 0.8), size: 0.07 });
      if (t > tp + 0.2) { ch.setFace('happy'); R(ch, 'ArmL', 0, 0, -2.5); R(ch, 'ArmR', 0, 0, 2.5); } }
    FX.glow(v3(0, 1.0, 0), t, { size: 2.2, k: 1.4, pulse: 2 });
    FX.motes({ min: v3(-8, 0.2, -6), max: v3(8, 5, 8) }, t, { n: 60, k: 0.5 * clamp((t - 0.4) * 2) });
    cam(v3(0, 9.5, 15.5), v3(0, 10.5, 17.5), v3(0, 0.5, 1.5), v3(0, 0.5, 1.5), t / 2, 50);
  },
  // night: embers over a forge fire and motes
  embers(t) { look(true); S.stone.visible = false;
    FX.embers({ min: v3(-0.5, 0.3, -0.5), max: v3(0.5, 4, 0.5) }, t, { n: 70 });
    FX.glow(v3(0, 0.55, 0), t, { size: 1.6, color: 0xff7a30, k: 1.1, pulse: 1.5 });
    const ch = show('dan', v3(-1.2, 0, 0.9), faceTo(v3(-1.2, 0, 0.9), v3(0, 0, 0)), 'worried');
    S.anvil.visible = true; FX.sparks(v3(0, 0.62, 0), 0.4, t, { n: 18, speed: 5, up: 0.7 }); FX.sparks(v3(0, 0.62, 0), 1.0, t, { n: 18, speed: 5, up: 0.7, seed: 3 });
    pushCam(v3(-0.3, 1.1, 0.3), v3(0.4, 0.1, 1), 4.6, 4.0, t / 1.5, 45);
  },
  // the v4 snow-of-paper, as stone dust and flakes: a statue blown apart along the street by the wind of the wave
  storm(t) { look(false); S.stone.visible = false;
    const ch = show('c1', v3(0, 0, 0), PI + 0.4, 'terror'); R(ch, 'ArmR', 1.0, 0, 0.3);
    FX.stone(ch.g, 1, { clear: [v3(-3, 1, 0), lerp(0, 4.5, seg(t, 0.1, 1.2))] });
    FX.peel(ch.g, 0.2, t, { n: 140, dur: 1.0, order: 'up', wind: v3(2.6, 0.9, 0.6), life: 1.8, size: 0.13 });
    FX.chips(v3(0, 1, 0), 0.25, t, { kind: 'paper', n: 50, color: 0xf4f1ea, wind: v3(2.2, 0.2, 0.5), speed: 1.5, size: 0.3, ground: 0.01, life: Infinity, seed: 2 });
    pushCam(v3(0.6, 1.0, 0), v3(0.25, 0.15, 1), 5.2, 4.4, t / 1.8, 45);
  },
};
function RY(a) { return a; }

async function boot() {
  buildSet(); await loadAll(); buildPick();
  makeChar('dan', 'av2_daniel'); makeChar('mia', 'av2_sophie', { scale: 0.82 });
  ['av_crowd_01', 'av_crowd_05', 'av_crowd_09', 'av_crowd_12', 'av_crowd_17', 'av_crowd_24'].forEach((a, i) => makeChar('c' + (i + 1), a));
  FX = createFX(THREE, world, { renderer });
  TOWN = FX.crustGroup('town', { scale: 0.9, jag: 0.7, width: 0.18 });
  TOWN.add(S.ground); TOWN.add(S.square); TOWN.add(S.wall); S.houses.forEach(h => TOWN.add(h)); TOWN.add(S.stone);
  window.LAB = {
    frame(name, t) { for (const k in CH) reset(CH[k]); S.stone.visible = true; if (pick) pick.visible = false; S.crate.visible = false; S.anvil.visible = false;
      FX.begin(t); T[name](t); FX.end(camera); if (window.PRE) eval(window.PRE); const t0 = performance.now(); renderer.render(scene, camera); return { ms: performance.now() - t0, dbg: FX.debug }; },
    fx: () => FX, shot() { return renderer.domElement.toDataURL('image/jpeg', 0.9).split(',')[1]; },
  };
  window.READY = true;
}
boot().catch(e => { console.error('BOOT', e.stack || e); window.BOOTERR = String(e); });
