// s15 "Never Stop Running" - THE RED CLOUD (web/story/m15/cloud15.js). Cloud part (r2). docs/STAGING.md "The cloud", ASSETS 4.
// Everything here is a pure function of story time t (+ the camera, for sorting / the lens-following effects).
//
//   buildCloud(E, ST)   THE WALL. A haboob as big as the sky behind the town (~800 u wide, ~270 u tall, ~200 u deep), its front at
//                       motion15 sCloud(t) (a FIXED gap behind the town: their own dust). ~1900 instanced BILLOW LOBES laid in the
//                       road frame (the wall bends with the valley): a FINE FRONT layer of small lobes low down (the lobes the lens
//                       sees closest), the FRONT WALL (two staggered layers, the top recedes, a bulge pushes forward), the CROWN
//                       (huge lobes on top), the BACK FILL, the ROLLING BASE (small dense lobes along the ground that roll
//                       forward). Vertex: billowy (abs-noise) displacement, the boil animated by t. Fragment: two octaves of
//                       CAULIFLOWER SUB-BILLOWS (cellular domes: each cell a round bulge, dark creases between), wrap light from
//                       the look's key, crease / fold / height / large-shadow darkening, a warm translucent rim, soft noisy alpha
//                       edges (sorted back to front). DUST VEILS (wispy noise billboards) hang in front of the lower wall and
//                       ROLL along the ground at the base, so no lobe edge reads hard against the grass.
//                       C.update(t, sFront, o) o: { cam, hide, sink 0..1 (motion15 sinkK), sun (look key dir), k (brightness),
//                       night (0..1 night palette), lamp: { p: Vector3, i } (the baker's lantern lighting the wall), flicker
//                       (0..1, a glow deep inside the wall: thunder seen from outside; 0 by default) }
//   buildMurk(E, ST)    INSIDE (lines 20-29): dust motes round the lens, wispy rolling dust curtains at 3 depths (light + dark),
//                       a dark floor-hugging dust layer, THUNDER (pure-time strikes: a double flicker + a glow deep in the murk),
//                       M.update(t, cam, on) -> the thunder level 0..1 (feed SET.flash(th * 0.6)). Luma stays >= 65 with the
//                       d15cloud / rcloud looks (fog 3-40).
//   buildSnow(E, ST)    RED SNOW (lines 36-38): flakes falling with a flutter round the lens, k = motion15 snowK.
//   buildPuffs(E, ST)   DUST KICKED UP by running feet and turning wheels (plants the twist: "our running feet kicked up a new
//                       cloud"). Emitters are pure functions of time (positions at fixed emission instants); each puff rises,
//                       grows, drifts back toward the cloud and fades. P.update(t, cam, emitters, k); puffEmitters(CV, MOT, o)
//                       builds the emitters for the whole convoy (runners' feet, pushers' feet, every wheel). Keep k small
//                       (~0.35) before line 35, k 1 on line 38's insert.
//   makeShape(E)        THE DARK SHAPE (lines 3, 23, 28): any character in PURE BLACK (every mesh + prop swapped to one black fog
//                       material: no face, no hair colour, no stick colour; it reads only as a figure), wrapped in a darker dust
//                       swirl. SH.set(id, k, t, cam) per frame; SH.reset() in the sets' reset() (restores the materials).
//   skyTurn(E, k, o)    THE SKY TURNS BLUE (line 36 'blue'): after look() each frame, lerps fog / hemi / sun / exposure toward the
//                       blue look and fades a clear blue sky dome in over the dusty one (k 0..1, skyK(t, K) below).
//   glassesRed(t, K)    DANIEL'S LENSES: 1 = red-tinted (dust) until line 39 'glasses', 0 = clear after (a 0.25 s wipe).
//                       The cast part draws the lenses (faces dr_* / dg_*); GLASS_RED is the tint colour.
import { roadAt, ground } from './motion15.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// how far AHEAD of sCloud(t) the dust reaches at height y above the road (the rolling base curls forward, the bulge at 40-90):
// a lens outside the cloud keeps at least cloudReach(y) + 6 u ahead of sCloud (never inside a lobe, STAGING rule)
export const cloudReach = (y = 0) => y < 20 ? 24 : y < 100 ? 20 : y < 160 ? 12 : 6;
export const GLASS_RED = 0xc8402c;                 // the dust tint on Daniel's lenses (multiply over the lens fill)
const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const glassesRed = (t, K) => t < K.clear + 0.15 ? 1 : 0;   // = cast15's automatic switch (SET.lens): red until 'glasses' + 0.15 s
// the sky turns blue on line 36 'blue' (from just before the word, settled 1.6 s after)
export const skyK = (t, K) => sst(K.blue - 0.6, K.blue + 1.6, t);
const H = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

// FAST ROAD FRAME (the cloud places ~6000 lobes + veils every frame, and the engine's sound dry run stages every frame at 60 Hz):
// the centre line tabulated every 0.5 u of s (from motion15 roadAt) and the land height on a 4 u grid (motion15 ground), both built
// once on first use; rf(s, lx) -> the same frame as roadAt(s, lx) (position on the ground, tangent, right) by interpolation.
// Pure: the tables are fixed functions of the road; the result depends on (s, lx) only.
const RF = { S0: -420, DS: 0.5, n: 0, c: null, X0: -500, Z0: -460, DG: 4, nx: 0, nz: 0, g: null };
function rfInit() { if (RF.c) return;
  RF.n = Math.round((520 - RF.S0) / RF.DS) + 1; RF.c = new Float64Array(RF.n * 6);
  for (let i = 0; i < RF.n; i++) { const r = roadAt(RF.S0 + i * RF.DS, 0); RF.c.set([r.x, r.z, r.tx, r.tz, r.rx, r.rz], i * 6); }
  RF.nx = Math.round(1000 / RF.DG) + 1; RF.nz = Math.round(840 / RF.DG) + 1; RF.g = new Float32Array(RF.nx * RF.nz);
  for (let j = 0; j < RF.nz; j++) for (let i = 0; i < RF.nx; i++) RF.g[j * RF.nx + i] = ground(RF.X0 + i * RF.DG, RF.Z0 + j * RF.DG); }
function gFast(x, z) { const fx = (x - RF.X0) / RF.DG, fz = (z - RF.Z0) / RF.DG, i = Math.floor(fx), j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= RF.nx - 1 || j >= RF.nz - 1) return ground(x, z);
  const a = fx - i, b = fz - j, g = RF.g, k = j * RF.nx + i;
  return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + RF.nx] * (1 - a) + g[k + RF.nx + 1] * a) * b; }
const _rf = { x: 0, y: 0, z: 0, tx: 0, tz: -1, rx: 1, rz: 0 };
function rf(s, lx, out = _rf) { rfInit();
  const f = Math.max(0, Math.min(RF.n - 1.001, (s - RF.S0) / RF.DS)), i = Math.floor(f), a = f - i, c = RF.c, k = i * 6;
  const L = q => c[k + q] + (c[k + 6 + q] - c[k + q]) * a;
  out.tx = L(2); out.tz = L(3); out.rx = L(4); out.rz = L(5);
  out.x = L(0) + out.rx * lx; out.z = L(1) + out.rz * lx; out.y = gFast(out.x, out.z); return out; }

// value noise (sin-free hash: SwiftShader's sin() on big arguments drew black patches in road15) + cellular billows
const NOISE = `
float cH(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 cH3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float cN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(cH(i), cH(i + vec3(1, 0, 0)), f.x), mix(cH(i + vec3(0, 1, 0)), cH(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(cH(i + vec3(0, 0, 1)), cH(i + vec3(1, 0, 1)), f.x), mix(cH(i + vec3(0, 1, 1)), cH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
// ======================================================================================================= billboards
// Camera-facing soft dust billboards (one InstancedMesh, one draw): per instance position, size, alpha, roll angle, tone (0 dark
// .. 1 lit), seed. The puff is drawn in the shader: a radial falloff broken by two octaves of noise (wispy edges), lit from above
// (top lighter), the noise ROLLS with the roll angle. B.set(list, cam) sorts back to front and uploads.
function makeBB(E, max, o = {}) {
  const { THREE } = E;
  const g = new THREE.InstancedBufferGeometry(); const pl = new THREE.PlaneGeometry(1, 1);
  g.index = pl.index; g.setAttribute('position', pl.attributes.position);
  const aP = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), aB = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), aS = new THREE.InstancedBufferAttribute(new Float32Array(max), 1);
  g.setAttribute('aP', aP); g.setAttribute('aB', aB); g.setAttribute('aS', aS); g.instanceCount = 0;
  const U = { uLit: { value: new THREE.Color(o.lit ?? 0xe0906c) }, uShade: { value: new THREE.Color(o.shade ?? 0x6a2218) }, uT: { value: 0 }, uK: { value: 1 }, uSoft: { value: o.soft ?? 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]), fog: o.fog !== false, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 aP; attribute vec4 aB; attribute float aS; varying vec2 vUv; varying vec2 vRu; varying vec4 vB; varying float vS;
#include <common>
#include <fog_pars_vertex>
void main() { vec4 mvPosition = viewMatrix * vec4(aP, 1.0); mvPosition.xy += position.xy * aB.x;
  float c = cos(aB.z), s = sin(aB.z); vUv = position.xy; vRu = mat2(c, -s, s, c) * position.xy; vB = aB; vS = aS;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
    fragmentShader: `uniform vec3 uLit; uniform vec3 uShade; uniform float uT; uniform float uK; uniform float uSoft; varying vec2 vUv; varying vec2 vRu; varying vec4 vB; varying float vS;
#include <common>
#include <fog_pars_fragment>
${NOISE}
void main() {
  vec3 q = vec3(vRu * 3.2 + vS * 17.0, vS * 5.0 + uT * 0.05);
  float n = cN(q) * 0.6 + cN(q * 2.3 + 3.7) * 0.28 + cN(q * 5.1 + 7.1) * 0.12;
  float r = length(vUv) * 2.0, a = smoothstep(1.0, 0.15 * uSoft, r + (n - 0.5) * 0.9) * vB.y;
  if (a < 0.004) discard;
  float lit = clamp(0.35 + vUv.y * 0.9 + (n - 0.5) * 0.8, 0.0, 1.0);
  vec3 c = mix(uShade, uLit, lit * (0.35 + 0.65 * vB.w)) * uK;
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}` });
  Object.assign(mat.uniforms, U);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = o.order ?? 3; mesh.name = o.name || 'dustBB';
  return { mesh, U, max,
    set(list, cam) {
      const n = Math.min(max, list.length);
      if (cam) { for (const e of list) e._d = (e.x - cam.x) ** 2 + (e.y - cam.y) ** 2 + (e.z - cam.z) ** 2; list.sort((a, b) => b._d - a._d); }
      for (let i = 0; i < n; i++) { const e = list[i]; aP.array[3 * i] = e.x; aP.array[3 * i + 1] = e.y; aP.array[3 * i + 2] = e.z;
        aB.array[4 * i] = e.size; aB.array[4 * i + 1] = e.a; aB.array[4 * i + 2] = e.rot || 0; aB.array[4 * i + 3] = e.tone ?? 0.6; aS.array[i] = e.seed || 0; }
      g.instanceCount = n; aP.needsUpdate = aB.needsUpdate = aS.needsUpdate = true; mesh.visible = n > 0; } };
}

// ======================================================================================================= THE WALL
export function buildCloud(E, ST, o = {}) {
  const { THREE, v3, world } = E;
  const lobes = [];   // { lx (across the road), ly (height), lz (behind the front), r, kind (0 wall, 1 crown, 2 back, 3 base, 4 fine front), ph }
  // zf(ly): how far behind the front the wall face is at height ly (the top recedes, a bulge pushes forward at ~40-90 u)
  const zf = ly => 0.22 * Math.max(0, ly - 95) - 10 * Math.exp(-(((ly - 60) / 40) ** 2));
  for (let layer = 0; layer < 2; layer++) for (let lx = -400; lx <= 400; lx += 19) for (let ly = 8; ly <= 225; ly += 18) {
    const h = H(lx * 0.1 + layer * 7, ly * 0.1), jx = (H(lx, ly + layer) - 0.5) * 16, jy = (H(ly, lx - layer) - 0.5) * 12;
    const r = (11 + 15 * h * h) * (0.75 + ly / 200) * (layer ? 1.2 : 1);
    lobes.push({ lx: lx + jx + layer * 12, ly: ly + jy + layer * 11, lz: zf(ly) + 10 + layer * 24 + h * 8, r, kind: 0, ph: h * 6.28 });
  }
  // CAULIFLOWER CLUSTERS: every front-face lobe below the crown carries 3-4 child billows heaped on its front / upper surface
  // (each a smaller round lobe: the bulges-on-bulges of a dust wall), and the lower ones a few grandchildren
  for (const l of lobes.filter(q => q.kind === 0 && q.lz < 30 && q.ly < 190)) { const nk = 3 + Math.floor(l.r / 8);
    for (let c = 0; c < nk; c++) { const dx = (H(l.lx + c * 3.1, l.ly) - 0.5) * 1.8, dy = (H(l.ly + c, l.lx) - 0.4) * 1.5, dz = -(0.45 + 0.6 * H(c, l.lx + l.ly));   // the front hemisphere (-lz)
      const n = Math.hypot(dx, dy, dz), rr = l.r * (0.3 + 0.18 * H(c + 7, l.lx));
      const ch = { lx: l.lx + dx / n * l.r * 0.9, ly: l.ly + dy / n * l.r * 0.9, lz: l.lz + dz / n * l.r * 0.9, r: rr, kind: 5, ph: H(c, l.ph) * 6.28 };
      lobes.push(ch);
      if (l.ly < 100 && c < 2) { const a2 = H(c, l.lx) * 6.28, rr2 = rr * 0.5; lobes.push({ lx: ch.lx + Math.cos(a2) * rr * 0.75, ly: ch.ly + Math.sin(a2) * rr * 0.75, lz: ch.lz - rr * 0.6, r: rr2, kind: 5, ph: H(c, l.ph + 1) * 6.28 }); } }
    l.r *= 0.8; }   // the parent shrinks into a core under its billows (its own bulges no longer bury them)
  // the fine front: small lobes heaped on the lower front face where the lens comes closest (a finer lobe size near the lens:
  // no smooth boulders at 30-60 u), denser near the road
  for (let lx = -260; lx <= 260; lx += 8.5) for (let ly = 6; ly <= 92; ly += 9) {
    const w = Math.abs(lx); if (w > 120 && H(lx, ly * 3) < 0.5) continue;
    const h = H(lx * 0.31 + 2, ly * 0.17), jx = (H(lx + 5, ly) - 0.5) * 7, jy = (H(ly + 5, lx) - 0.5) * 6;
    lobes.push({ lx: lx + jx, ly: ly + jy, lz: zf(ly) + 1.5 + h * 7 - 4 * Math.exp(-(((ly - 50) / 30) ** 2)), r: (4.8 + 5.5 * h) * (0.8 + ly / 160), kind: 4, ph: h * 6.28 });
  }
  for (let lx = -420; lx <= 420; lx += 38) { const h = H(lx, 3.3);
    lobes.push({ lx: lx + (h - 0.5) * 24, ly: 236 + h * 30, lz: zf(240) + 30 + h * 20, r: 36 + 24 * h, kind: 1, ph: h * 6.28 }); }
  for (let lx = -420; lx <= 420; lx += 60) for (let lz = 90; lz <= 210; lz += 60) for (let ly = 40; ly <= 200; ly += 80) { const h = H(lx + lz, ly);
    lobes.push({ lx: lx + (h - 0.5) * 30, ly, lz: lz + h * 20, r: 50 + 20 * h, kind: 2, ph: h * 6.28 }); }
  // the rolling base: small dense lobes along the ground (+ a few ahead of the wall: the dust curls forward over the grass)
  for (let lx = -330; lx <= 330; lx += 6.5) for (let row = 0; row < 3; row++) { const h = H(lx * 0.7, row * 9.1);
    lobes.push({ lx: lx + (h - 0.5) * 6, ly: 1.5 + row * 6 + h * 3, lz: -4 - (row === 0 ? 5 * H(lx, 1) : 0) + row * 7 + h * 5, r: 4.5 + 5 * h + row * 2.5, kind: 3, ph: h * 6.28 }); }
  const N = lobes.length;
  // indexed spheres (position only: the shader derives everything from it), so each shared vertex is displaced once
  const ico = d => { const g = new THREE.IcosahedronGeometry(1, d); g.deleteAttribute('normal'); g.deleteAttribute('uv'); return mergeVertices(g, 1e-4); };
  const geoFine = ico(4), geoBig = ico(3), geoSmall = ico(2);
  const U = { uT: { value: 0 }, uSun: { value: v3(0.3, 0.6, -1).normalize() }, uLit: { value: new THREE.Color(0xffa868) }, uMid: { value: new THREE.Color(0xc04a2c) },
    uShade: { value: new THREE.Color(0x44100e) }, uRim: { value: new THREE.Color(0xffb07a) }, uBase: { value: new THREE.Color(0x3c0e0b) }, uHaze: { value: new THREE.Color(0xd8907a) },
    uSink: { value: 0 }, uFlash: { value: 0 }, uK: { value: 1 }, uNight: { value: 0 }, uLampP: { value: v3(0, -999, 0) }, uLampI: { value: 0 },
    uGlowP: { value: v3(0, -999, 0) }, uGlowI: { value: 0 } };
  const vs = `
attribute vec4 aL; attribute float aY;    // aL: phase, kind, radius, local height; aY: ground y under the lobe
uniform float uT; uniform float uSink;
varying vec3 vN; varying vec3 vN0; varying vec3 vWp; varying vec3 vC; varying float vH; varying float vKind; varying float vR; varying float vD; varying float vPh;
#include <common>
#include <fog_pars_vertex>
${NOISE}
// billowy displacement: abs-noise (rounded bulges, creases where the noise crosses its middle), the boil animated by t
float disp(vec3 n, float ph, float kind, float oct) {
  vec3 q = n * 1.35 + vec3(ph * 3.1, ph * 1.7, ph * 2.3) + vec3(0.0, uT * 0.045, uT * 0.03);
  float n0 = cN(q), n1 = cN(q * 2.2 + 4.0);
  float b = mix(abs(n0 * 2.0 - 1.0), n0 * n0, 0.55) * 0.58 + mix(abs(n1 * 2.0 - 1.0), n1, 0.5) * 0.28 + oct * abs(cN(q * 4.6 + 9.0) * 2.0 - 1.0) * 0.06;   // review15_0: rounder (pure abs-noise ridges read as rock)
  return (b - 0.27) * (kind < 0.5 ? 0.3 : kind > 2.5 && kind < 3.5 ? 0.55 : 0.6);
}
void main() {
  vec3 n = normalize(position);
  float ph = aL.x, kind = aL.y, R = aL.z;
  float d = disp(n, ph, kind, 0.0);
  vec3 t1 = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0, 1, 0) : vec3(1, 0, 0))), t2 = cross(n, t1);
  float e = 0.07, d1 = disp(normalize(n + t1 * e), ph, kind, 0.0), d2 = disp(normalize(n + t2 * e), ph, kind, 0.0);
  vec3 nn = normalize(n - (t1 * (d1 - d) + t2 * (d2 - d)) / e * 0.85);
  vec3 p = n * (1.0 + d);
  vec4 wp = instanceMatrix * vec4(p, 1.0);
  vC = instanceMatrix[3].xyz;
  float gy = aY;
  wp.y = max(wp.y, gy - 0.4);              // the base stays out of the ground (a flattened skirt)
  vH = wp.y - gy;
  // SINKING: the whole wall settles down into the land like a lowered curtain (each lobe ends just under the ground at 1)
  float sk = uSink * uSink * (3.0 - 2.0 * uSink);
  wp.y -= sk * (aL.w + R * 1.3 + 6.0);
  vWp = wp.xyz; vKind = kind; vR = R; vD = d; vPh = ph;
  vN = normalize(mat3(instanceMatrix) * nn); vN0 = normalize(mat3(instanceMatrix) * n);
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
  const fs = `
uniform vec3 uHaze; uniform vec3 uSun; uniform vec3 uLit; uniform vec3 uMid; uniform vec3 uShade; uniform vec3 uRim; uniform vec3 uBase;
uniform float uFlash; uniform float uK; uniform float uSink; uniform float uT; uniform float uNight;
uniform vec3 uLampP; uniform float uLampI; uniform vec3 uGlowP; uniform float uGlowI;
varying vec3 vN; varying vec3 vN0; varying vec3 vWp; varying vec3 vC; varying float vH; varying float vKind; varying float vR; varying float vD; varying float vPh;
#include <common>
#include <fog_pars_fragment>
${NOISE}
void main() {
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vWp);
  // soft sub-lumps on every lobe (value-noise gradient bumps at two scales, in the lobe's own frame so they ride with it) + a
  // fine dusty grain; the lumps also shade (a soft occlusion in their hollows)
  vec3 lp = (vWp - vC) / vR + vec3(vPh * 1.3, vPh * 2.1, vPh * 0.7) + vec3(0.0, uT * 0.01, 0.0);
  vec3 q1 = lp * 2.2, q2 = lp * 4.8 + 5.3;
  float n1 = cN(q1), n2 = cN(q2);
  vec3 g1 = vec3(cN(q1 + vec3(0.12, 0, 0)), cN(q1 + vec3(0, 0.12, 0)), cN(q1 + vec3(0, 0, 0.12))) - n1;
  vec3 g2 = vec3(cN(q2 + vec3(0.12, 0, 0)), cN(q2 + vec3(0, 0.12, 0)), cN(q2 + vec3(0, 0, 0.12))) - n2;
  vec3 w3 = vWp * 0.45 + vec3(uT * 0.12, 0.0, 0.0);
  vec3 gr = vec3(cN(w3), cN(w3 + 3.1), cN(w3 + 7.7)) - 0.5;
  vec3 pert = g1 * 2.2 + g2 * 1.1;   // review15_0: 5.0 / 2.6 faceted the near lobes into rock (boulders / potatoes)
  N = normalize(N - (pert - dot(pert, N) * N) + gr * 0.12);
  float ao = mix(0.68, 1.0, smoothstep(0.2, 0.7, n1)) * mix(0.85, 1.0, smoothstep(0.2, 0.7, n2)) * mix(0.6, 1.0, smoothstep(-0.12, 0.22, vD));
  float ndl = dot(N, uSun), wrap = clamp((ndl + 0.4) / 1.4, 0.0, 1.0);
  vec3 c = mix(uShade, uMid, smoothstep(0.0, 0.5, wrap)); c = mix(c, uLit, smoothstep(0.5, 1.0, wrap));
  c *= ao;
  // big shadows: lower and deeper lobes are shaded by the billows above them (the height + a large slow noise)
  float hk = smoothstep(-5.0, 120.0, vH), sh = smoothstep(0.3, 0.7, cN(vWp * 0.012 + vec3(0.0, 0.0, uT * 0.01)));
  c *= mix(0.45, 1.08, hk) * mix(0.5, 1.22, sh);   // review15_0: stronger big-mass light / shadow (was 0.55-1 / 0.62-1.1: one even brown cliff)
  c = mix(c, uLit * (0.9 + 0.2 * sh), smoothstep(0.62, 1.0, wrap) * smoothstep(90.0, 230.0, vH) * 0.35 * (1.0 - uNight));   // sunlit tops of the big billows
  c = mix(uBase, c, 0.4 + 0.6 * smoothstep(0.0, 28.0, vH));
  c *= 0.72 + 0.28 * smoothstep(-0.7, 0.4, N.y);                // folds facing down
  float fr = 1.0 - clamp(dot(normalize(vN), V), 0.0, 1.0);
  // creases: a lobe darkens toward its silhouette where it tucks behind / into its neighbours (the dark folds of a heap of
  // billows), except at the very top edge against the sky, which glows with a warm translucent rim
  float up = smoothstep(0.1, 0.8, normalize(vN0).y);
  c *= mix(1.0, vKind > 4.5 ? 0.8 : vKind > 2.5 ? 0.84 : 0.82, smoothstep(0.3, 0.97, fr) * (1.0 - 0.6 * up) * (0.45 + 0.55 * smoothstep(4.0, 40.0, vH)));   // review15_0: softer creases (the dark outline round every lobe read as rock)
  c += uRim * pow(fr, 3.0) * 0.3 * wrap * up;
  c = mix(c, uHaze * (0.55 + 0.45 * hk), 0.12);
  // review15_0: DUST, not rock: a fine grain in the colour, the thin silhouette of every billow lit through (toward the haze)
    c *= 0.9 + 0.2 * cN(vWp * 1.6 + vec3(0.0, uT * 0.2, 0.0));
  c = mix(c, uHaze * (0.62 + 0.38 * hk), smoothstep(0.5, 1.0, fr) * 0.3 * (1.0 - 0.5 * uNight));

  // night: the wall a deep maroon mass, barely lit by the moon, warm where the baker's lantern reaches it
  c = mix(c, c * vec3(0.11, 0.06, 0.07), uNight);
  if (uLampI > 0.0) { vec3 Ld = uLampP - vWp; float dl = length(Ld); c += vec3(1.0, 0.5, 0.22) * uLampI * 0.6 * clamp(dot(N, Ld / dl) * 0.6 + 0.4, 0.0, 1.0) * ao / (1.0 + dl * dl / 36.0); }
  // a glow deep inside (thunder seen from outside): lobes near the glow point light up from within (the creases glow most)
  if (uGlowI > 0.0) { float dg = length(uGlowP - vWp); c += vec3(1.0, 0.62, 0.4) * uGlowI * (1.2 - ao * 0.7) * exp(-dg * dg / 2500.0); }
  c *= uK * (1.0 + 1.6 * uFlash);
  // soft edges: the lobe fades toward its silhouette, broken by noise (wispy, not a disc edge); lobes are drawn back to front
  // (the min with the DISPLACED normal: the fade reaches 0 at the displaced mesh's own silhouette, so no polygon edge shows)
  float fv = clamp(min(dot(normalize(vN0), V), dot(normalize(vN), V) * 1.3), 0.0, 1.0), wisp = cN(vWp * 0.35 + uT * 0.15);
  // (children / the fine front: a narrow edge, so the dark crease where a billow tucks into its parent shows)
  float soft = vKind > 4.5 ? 0.95 : vKind > 2.5 ? 1.45 : 1.3;   // review15_0: wider soft edges (were 0.6 / 1.35 / 1.0: hard-edged boulders)
  float alpha = smoothstep(0.0, (0.36 + 0.26 * wisp) * soft, fv + (wisp - 0.5) * 0.16 * soft);   // review15_0: (0.22 + 0.2 w): translucent dusty rims
  // sinking: the dust thins (a noisy fade) as it settles
  if (uSink > 0.0) { float th = cN(vWp * 0.015 + vec3(0.0, uT * 0.05, 0.0)), th2 = cN(vWp * 0.07 + vec3(0.0, uT * 0.12, 0.0)) * 0.65 + cN(vWp * 0.19 - uT * 0.1) * 0.35;   // review15_0: + a fine break-up (the last lobes faded as smooth pale discs: 'lens dirt')
    alpha *= clamp(1.0 - uSink * (1.35 + 0.9 * smoothstep(20.0, 200.0, vH)) + (th - 0.5) * 0.6 + (th2 - 0.5) * 1.6 * smoothstep(0.05, 0.4, uSink), 0.0, 1.0);   /* the top thins first */ if (alpha < 0.01) discard; }
  gl_FragColor = vec4(c, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
  const mat = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]), vertexShader: vs, fragmentShader: fs, fog: true, transparent: true, depthWrite: true });
  Object.assign(mat.uniforms, U);
  const group = new THREE.Group(); group.name = 'cloud15'; world.add(group);
  const mk = (list, geo) => { const m = new THREE.InstancedMesh(geo, mat, list.length); m.frustumCulled = false;
    const aL = new Float32Array(list.length * 4), aY = new Float32Array(list.length);
    m.geometry = geo.clone(); m.geometry.setAttribute('aL', new THREE.InstancedBufferAttribute(aL, 4)); m.geometry.setAttribute('aY', new THREE.InstancedBufferAttribute(aY, 1));
    m.castShadow = false; m.receiveShadow = false; group.add(m); const n = list.length, F = () => new Float32Array(n);
    return { m, list, aY: m.geometry.attributes.aY, buf: { x: F(), y: F(), z: F(), gy: F(), rx: F(), rz: F(), d: new Float64Array(n), o: new Int32Array(n) } }; };
  const near = l => l.kind === 0 && l.ly < 130 && l.lz < 30;
  const sets = [mk(lobes.filter(l => (l.kind <= 2 && !near(l))), geoBig), mk(lobes.filter(near), geoFine), mk(lobes.filter(l => l.kind === 4 || l.kind === 5), geoBig), mk(lobes.filter(l => l.kind === 3), geoBig)];
  sets.forEach((s, i) => { s.m.renderOrder = i; });
  // DUST VEILS (front of the lower wall) + the ROLLING BASE DUST (low wide billboards that roll along the ground ahead of the base)
  const BB = makeBB(E, 420, { name: 'cloudVeils', lit: 0xd88a66, shade: 0x6e2418, order: 5 }); group.add(BB.mesh);
  const veils = [];
  for (let k = 0; k < 150; k++) veils.push({ lx: (H(k, 41) - 0.5) * 640, ly: 3 + H(k, 42) ** 3 * 90, lz: -12 + H(k, 43) * 16, r: 30 + 60 * H(k, 44), ph: H(k, 45) * 6.28, tone: 0.3 + 0.6 * H(k, 46), a: 0.2 + 0.18 * H(k, 47), seed: H(k, 48) });
  for (let k = 0; k < 220; k++) veils.push({ lx: (H(k, 51) - 0.5) * 520, ly: 0.5 + 3 * H(k, 52), lz: -10 + H(k, 53) * 10, r: 7 + 9 * H(k, 54), ph: H(k, 55) * 6.28, tone: 0.25 + 0.5 * H(k, 56), a: 0.5 + 0.3 * H(k, 57), seed: H(k, 58), roll: true });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = v3(1, 1, 1), P = v3(0, 0, 0), ax = v3(1, 0, 0);
  const C = { group, U, lobes, N, veilBB: BB, sets,
    update(t, sFront, oo = {}) {
      group.visible = !oo.hide; if (oo.hide) return;
      const sink = oo.sink || 0;
      U.uT.value = t; U.uSink.value = sink; U.uFlash.value = oo.flash || 0; U.uK.value = oo.k ?? 1; U.uNight.value = oo.night || 0;
      if (oo.sun) { if (Array.isArray(oo.sun)) U.uSun.value.set(oo.sun[0], oo.sun[1], oo.sun[2]); else U.uSun.value.copy(oo.sun); U.uSun.value.normalize(); }   // a look's sun dir: Vector3 or [x, y, z]
      if (oo.lamp) { U.uLampP.value.copy(oo.lamp.p); U.uLampI.value = oo.lamp.i ?? 1; } else U.uLampI.value = 0;
      // the inner glow (thunder from outside): a pure-time strike schedule, at a hashed spot inside the wall
      U.uGlowI.value = 0;
      if (oo.flicker) { const th = thunderAt(t); if (th.f > 0) { const r = roadAt(sFront - 12 - 25 * th.h, (th.h2 - 0.5) * 70); U.uGlowP.value.set(r.x, r.y + 30 + 50 * th.h, r.z); U.uGlowI.value = 1.6 * th.f * oo.flicker; } }
      const cp = oo.cam ? (oo.cam.position || oo.cam) : null;
      const dbg = globalThis.CLOUD15_DBG || {};   // (timing / debug only: { hide: [set indices], noVeils })
      sets.forEach((st, k) => { st.m.visible = (oo.only === undefined || oo.only === k) && !(dbg.hide || []).includes(k); });
      for (const st of sets) { const n = st.list.length, A = st.buf;
        for (let i = 0; i < n; i++) { const l = st.list[i];
          const r = rf(sFront - l.lz, l.lx), fw = l.kind === 0 || l.kind >= 4 ? Math.sin(t * 0.21 + l.ph) * (l.kind === 4 ? 1.2 : 2.2) : 0;   // the wall breathes
          const x = r.x + r.tx * fw, y = r.y + l.ly, z = r.z + r.tz * fw;
          A.x[i] = x; A.y[i] = y; A.z[i] = z; A.gy[i] = r.y; A.rx[i] = r.rx; A.rz[i] = r.rz;
          A.d[i] = cp ? (x - cp.x) ** 2 + (y - cp.y) ** 2 + (z - cp.z) ** 2 : -i; A.o[i] = i; }
        const ord = Array.from(A.o.subarray(0, n)).sort((a, b) => A.d[b] - A.d[a]);   // back to front (soft edges blend)
        const im = st.m.instanceMatrix.array, aL = st.m.geometry.attributes.aL, aY = st.aY.array;
        for (let k = 0; k < n; k++) { const i = ord[k], l = st.list[i], sc = l.r * (1 + 0.05 * Math.sin(t * 0.35 + l.ph * 3));
          if (l.kind === 3) { ax.set(A.rx[i], 0, A.rz[i]); Q.setFromAxisAngle(ax, -(sFront / l.r) - t * 0.4 - l.ph); }   // the base rolls forward
          else Q.identity();
          P.set(A.x[i], A.y[i], A.z[i]); S.setScalar(sc); M4.compose(P, Q, S); M4.toArray(im, k * 16);
          aY[k] = A.gy[i]; aL.array[4 * k] = l.ph; aL.array[4 * k + 1] = l.kind; aL.array[4 * k + 2] = l.r; aL.array[4 * k + 3] = l.ly; }
        st.m.instanceMatrix.needsUpdate = true; st.aY.needsUpdate = true; aL.needsUpdate = true; }
      const list = [];
      for (const v of veils) { const lx = v.lx + (v.roll ? 0 : 6 * Math.sin(t * 0.05 + v.ph));
        const r = rf(sFront - v.lz - (v.roll ? 2.5 * Math.sin(t * 0.6 + v.ph) : 0), lx);
        const a = v.a * (1 - sst(0.0, 0.7, sink)) * (oo.night ? 1 - 0.5 * oo.night : 1);
        if (a < 0.01) continue;
        list.push({ x: r.x, y: r.y + v.ly * (1 - sink) + v.r * (v.roll ? 0.28 : 0.22), z: r.z, size: v.r * 2 * (1 + 0.08 * Math.sin(t * 0.3 + v.ph)), a, tone: v.tone,
          rot: v.roll ? -(sFront / (v.r * 0.5)) - t * 0.3 - v.ph : v.ph + 0.05 * t, seed: v.seed }); }
      BB.U.uT.value = t; BB.U.uK.value = (oo.k ?? 1) * (1 - 0.7 * (oo.night || 0));
      BB.set(dbg.noVeils ? [] : list, cp);
    } };
  return C;
}

// thunder: a fixed irregular schedule over the whole film (pure in t), each strike a double flicker
const STRIKES = []; { let t = 0.7; let k = 0; while (t < 150) { STRIKES.push([t, 0.6 + 0.4 * H(k, 9), H(k, 10), H(k, 12)]); t += 2.0 + 3.6 * H(k, 11); k++; } }
function thunderAt(t) { let f = 0, h = 0, h2 = 0;
  for (const [ts, a, b, c] of STRIKES) { const d = t - ts; if (d < 0 || d > 0.7) continue;
    const v = a * (Math.exp(-(((d - 0.03) / 0.04) ** 2)) + 0.7 * Math.exp(-(((d - 0.22) / 0.07) ** 2)) + 0.25 * Math.exp(-(((d - 0.45) / 0.1) ** 2)));
    if (v > f) { f = v; h = b; h2 = c; } }
  return { f: Math.min(1, f), h, h2 }; }
export const thunder = t => thunderAt(t).f;

// ======================================================================================================= INSIDE: THE MURK
// Inside the cloud (lines 20-29): the look (d15cloud / rcloud) gives the short dark-red fog; this adds what makes it a VOLUME:
// dust motes drifting past the lens (a wrapped box of points round the camera), wispy rolling dust CURTAINS (billboards at three
// depths, light and dark, drifting across), a dark dust layer hugging the ground, and THUNDER (strikes: a glow deep in the murk
// + the returned level for SET.flash). M.update(t, cam, on) -> thunder 0..1.
export function buildMurk(E, ST) {
  const { THREE, v3, world, canvasTex } = E;
  const g = new THREE.Group(); g.name = 'murk15'; g.visible = false; world.add(g);
  const soft = canvasTex(128, 128, (c, w) => { const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
  const NP = 2600, pp = new Float32Array(NP * 3), seed = new Float32Array(NP * 3);
  for (let i = 0; i < NP; i++) { seed[3 * i] = H(i, 1); seed[3 * i + 1] = H(i, 2); seed[3 * i + 2] = H(i, 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pm = new THREE.PointsMaterial({ map: soft, color: 0xffb08a, size: 0.14, transparent: true, opacity: 0.7, depthWrite: false, fog: true });
  const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; g.add(pts);
  const BB = makeBB(E, 80, { name: 'murkVeils', lit: 0xe09474, shade: 0x4a140e, fog: false, order: 6 }); g.add(BB.mesh);
  const cur = []; for (let k = 0; k < 34; k++) cur.push({ a: H(k, 5), b: H(k, 6), c: H(k, 7), d: H(k, 8), dark: k % 3 === 1 });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0xffd0a0, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  glow.renderOrder = 7; g.add(glow);
  // MURK SHELLS: two camera-centred dust spheres (r 13 half-dense, r 22 solid) in the fog colour, so nothing further than ~20 u
  // can be seen whatever its material's fog does (no hills / trees / horizon inside), lighter overhead, darker low; a thunder
  // strike lights them from within toward the strike direction
  const shellMat = a => new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color() }, uA: { value: a }, uFl: { value: 0 }, uFd: { value: v3(0, 1, 0) }, uT: { value: 0 } },
    side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uC; uniform float uA; uniform float uFl; uniform vec3 uFd; uniform float uT; varying vec3 vD;
${NOISE}
void main() { vec3 d = normalize(vD); float n = cN(d * 5.0 + vec3(uT * 0.08, 0.0, uT * 0.05)) * 0.6 + cN(d * 11.0 - uT * 0.1) * 0.4;
  vec3 c = uC * mix(1.0, 1.25, smoothstep(0.0, 0.7, d.y)) * (0.94 + 0.12 * n * smoothstep(-0.1, 0.3, d.y));
  c += vec3(1.0, 0.62, 0.42) * uFl * (0.25 + exp(-(1.0 - dot(d, uFd)) * 6.0));
  gl_FragColor = vec4(c, uA * (0.85 + 0.15 * n));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const shells = [[10, 0.4], [17, 1.0]].map(([rad, a]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), shellMat(a)); m.scale.setScalar(rad); m.renderOrder = 5; m.frustumCulled = false; g.add(m); return m; });
  const f = v3(0, 0, 0), r = v3(0, 0, 0);
  const M = { group: g, thunder, strikes: STRIKES,
    update(t, cam, on) { g.visible = !!on; if (!on) return 0;
      const B = 14, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, w = (v, m) => ((v % m) + m) % m;
      for (let i = 0; i < NP; i++) { const a = seed[3 * i], b = seed[3 * i + 1], c = seed[3 * i + 2];
        const x = a * 2 * B + t * (0.9 + 0.6 * b) + Math.sin(t * 0.7 + c * 9) * 0.3, y = b * 2 * B * 0.6 - t * 0.15 * (c - 0.3), z = c * 2 * B + t * 0.25;
        pp[3 * i] = cx - B + w(x - cx, 2 * B); pp[3 * i + 1] = cy - 0.6 * B + w(y - cy, 1.2 * B); pp[3 * i + 2] = cz - B + w(z - cz, 2 * B); }
      pg.attributes.position.needsUpdate = true;
      f.set(0, 0, -1).applyQuaternion(cam.quaternion); r.set(1, 0, 0).applyQuaternion(cam.quaternion);
      const fh = v3(f.x, 0, f.z).normalize(), list = [];
      cur.forEach((u, k) => { const depth = k % 3, dist = 3.5 + depth * 5 + u.c * 3, span = 30 + dist * 2;
        const side = w(u.a * span + t * (0.5 + 0.8 * u.b) * (u.d > 0.5 ? 1 : -1), span) - span / 2;
        const p = cam.position.clone().addScaledVector(f, dist).addScaledVector(r, side * (dist / 10));
        p.y = Math.min(p.y + (u.b - 0.5) * dist * 0.5, ground(p.x, p.z) + 0.6 + dist * 0.45 * u.b);
        list.push({ x: p.x, y: p.y, z: p.z, size: dist * (1.0 + 0.8 * u.c), a: u.dark ? 0.24 : 0.13, tone: u.dark ? 0.0 : 0.7, rot: u.a * 6 + t * 0.12 * (u.d - 0.5), seed: u.d }); });
      // the floor layer: dark dust rolling over the ground ahead of the lens
      for (let k = 0; k < 10; k++) { const d = 2.5 + k * 2.2, p = cam.position.clone().addScaledVector(fh, d).addScaledVector(r, (H(k, 61) - 0.5) * d * 1.4);
        list.push({ x: p.x, y: ground(p.x, p.z) + 0.25 + d * 0.06, z: p.z, size: 2.5 + d * 0.9, a: 0.42, tone: 0.1, rot: -t * 0.5 + k, seed: H(k, 62) }); }
      BB.U.uT.value = t; BB.set(list, cam.position);
      const th = thunderAt(t);
      glow.material.opacity = th.f * 0.8;
      const fd = f.clone().addScaledVector(r, (th.h - 0.5) * 2.4).add(v3(0, 0.5 + 0.6 * th.h, 0)).normalize();
      if (th.f > 0) { glow.position.copy(cam.position).addScaledVector(fd, 12); glow.scale.setScalar(16); }
      const fogC = E.scene.fog ? E.scene.fog.color : new THREE.Color(0x7c2a20);
      if (E.scene.fog && E.scene.fog.isFog) { E.scene.fog.near = Math.min(E.scene.fog.near, 1.5); E.scene.fog.far = Math.min(E.scene.fog.far, 16.5); }   // visibility a few metres
      for (const m of shells) { m.position.copy(cam.position); const u = m.material.uniforms; u.uC.value.copy(fogC); u.uFl.value = th.f * 0.8; u.uFd.value.copy(fd); u.uT.value = t; }
      return th.f; } };
  return M;
}

// ======================================================================================================= RED SNOW
// Lines 36-38: the cloud falls like red snow. Flakes in a wrapped box round the camera, falling ~1.1 u/s with a flutter,
// k (0..1) = how many are alive (motion15 snowK). Two sizes (near big soft flakes, far fine ones).
export function buildSnow(E, ST) {
  const { THREE, world, canvasTex } = E;
  const soft = canvasTex(64, 64, (c, w) => { const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
  const mk = (NP, size, color, B) => { const pp = new Float32Array(NP * 3), sd = new Float32Array(NP * 4);
    for (let i = 0; i < NP; i++) for (let k = 0; k < 4; k++) sd[4 * i + k] = H(i + B * 1000, k + 20);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setDrawRange(0, 0);
    const pm = new THREE.PointsMaterial({ map: soft, color, size, transparent: true, depthWrite: false, fog: true });
    const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; pts.name = 'snow15'; world.add(pts); return { pts, pp, sd, pg, NP, B }; };
  const L = [mk(5000, 0.085, 0xd8442a, 18), mk(700, 0.1, 0xd84e34, 7)];
  return { pts: L[0].pts, update(t, cam, k) { for (const s of L) { s.pts.visible = k > 0.001; if (!s.pts.visible) continue;
    const B = s.B, n = Math.floor(s.NP * Math.min(1, k)); s.pg.setDrawRange(0, n);
    const w = (v, m) => ((v % m) + m) % m, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, pp = s.pp, sd = s.sd;
    for (let i = 0; i < n; i++) { const a = sd[4 * i], b = sd[4 * i + 1], c = sd[4 * i + 2], d = sd[4 * i + 3];
      const x = a * 2 * B + Math.sin(t * (0.8 + d) + c * 20) * 0.5 + t * 0.3, y = b * 2 * B - t * (0.8 + 0.6 * d), z = c * 2 * B + Math.cos(t * (0.7 + a) + d * 20) * 0.5;
      pp[3 * i] = cx - B + w(x - cx, 2 * B); pp[3 * i + 1] = cy - B + w(y - cy, 2 * B); pp[3 * i + 2] = cz - B + w(z - cz, 2 * B);
      const ex = pp[3 * i] - cx, ey = pp[3 * i + 1] - cy, ez = pp[3 * i + 2] - cz; if (ex * ex + ey * ey + ez * ez < (s.B < 10 ? 9 : 2.6)) pp[3 * i + 1] -= 4 * B; }
    s.pg.attributes.position.needsUpdate = true; } } };
}

// ======================================================================================================= DUST PUFFS
// Emitter: { pos(tk) -> {x, y, z} (pure: where the foot / wheel touches the road at time tk), dt (seconds between puffs),
//   ph (time offset), side (alternating lateral foot offset), v(tk) (speed: no puff when < 1), size, rx/rz (the road's right) }.
// Puff k of an emitter is born at tk = (floor((t - ph) / dt) - k) * dt + ph, age = t - tk (life 1.3 s): it grows, rises,
// drifts back (toward the cloud: -tangent) and fades. Pure: no state carried between frames.
export function buildPuffs(E, ST) {
  const BB = makeBB(E, 900, { name: 'footDust', lit: 0xb8694a, shade: 0x5e2418, order: 4 });
  E.world.add(BB.mesh);
  const LIFE = 1.3;
  return { BB, update(t, cam, emitters, k = 1) {
    const list = [], cp = cam.position || cam; if (k > 0.001) for (let ei = 0; ei < emitters.length; ei++) { const e = emitters[ei];
      const n0 = Math.floor((t - e.ph) / e.dt), nk = Math.ceil(LIFE / e.dt);
      for (let j = 0; j <= nk; j++) { const n = n0 - j, tk = n * e.dt + e.ph, age = t - tk; if (age < 0 || age > LIFE) continue;
        if (e.v && e.v(tk) < 1) continue;
        const p = e.pos(tk); if (!p) continue;
        const sd = H(ei * 7.3 + n, 3.7), side = e.side ? (n % 2 ? 1 : -1) * e.side : 0, x = age / LIFE;
        const back = (e.back ?? 2.2) * age * (1 - 0.3 * x);
        const px = p.x + (p.rx || 0) * side - (p.tx || 0) * back + (sd - 0.5) * 0.4 * x, py = p.y + 0.1 + 0.32 * Math.sqrt(age) * (e.rise ?? 1), pz = p.z + (p.rz || 0) * side - (p.tz || 0) * back;
        const dc = cp ? Math.hypot(px - cp.x, py - cp.y, pz - cp.z) : 9;   // no puff right on the lens
        list.push({ x: px, y: py, z: pz, size: (e.size || 0.6) * (0.3 + 1.3 * Math.sqrt(x)), a: k * 0.48 * sst(0, 0.08, age) * (1 - sst(0.35, 1, x)) * sst(1.2, 3.5, dc), tone: 0.5 + 0.4 * sd, rot: sd * 6 + age * (sd - 0.5) * 2, seed: sd }); } }
    BB.U.uT.value = t; BB.set(list, cp); return list; } };
}
// emitters for the whole convoy (motion15 + convoy15 formulas, re-evaluated at the emission instant tk: pure in time):
// runners' and pushers' feet (a footfall every ~0.17 s, alternating sides), every wheel (a puff every 0.12 s at the contact).
// o: { feet: true, wheels: true, only: [ids] }
export function puffEmitters(CV, MOT, o = {}) {
  const em = [], v = tk => MOT.vTown(tk);
  const P = (s, x) => { const r = rf(s, x, {}); return r; };
  if (o.feet !== false) {
    for (const [k, q] of CV.runners.entries()) { if (o.only && !o.only.includes(q.id)) continue;
      em.push({ dt: 0.17 + 0.03 * H(k, 71), ph: H(k, 72), side: 0.22, size: q.kid ? 0.32 : 0.42, v,
        pos: tk => P(MOT.sTown(tk) + q.o + q.amp * Math.sin(tk * 0.21 + q.ph) + MOT.bunch(tk, 1.1), q.x + 0.6 * Math.sin(tk * 0.13 + q.ph * 2)) }); }
    for (const [k, p] of CV.pushers.entries()) { if (o.only && !o.only.includes(p.id)) continue; const h = p.h;
      const back = (h.dad ? 2.4 : 1.2) + 7.6 / 2;
      em.push({ dt: 0.19, ph: H(k, 73), side: 0.22, size: 0.42, v, pos: tk => P(CV.sOf(h.o, h.lag, tk) - back - 0.85, h.x + p.gx * 1.1) }); }
  }
  if (o.wheels !== false) for (const [k, h] of CV.houses.entries()) for (const wz of [-2.55, 2.55]) for (const wx of [-3.92, 3.92])
    em.push({ dt: 0.12, ph: H(k * 4 + wz + wx, 74), size: 0.75, back: 1.2, rise: 0.7, v, pos: tk => P(CV.sOf(h.o, h.lag, tk) + wz - 0.9, h.x + wx) });
  return em;
}

// ======================================================================================================= THE DARK SHAPE
// SH.set(id, k, t, cam, o): character id drawn as a PURE BLACK figure THIS frame. The character's own materials are never touched:
// its group is hidden for this frame (the engine shows it again on the next S()) and a black PROXY of every visible mesh (body,
// accessories, cast15's hood + cloak, the stick) is drawn in its place, its matrices copied from the real meshes at render time
// (so the head turns / the apron swings exactly as staged). One black fog material: no face, no hair colour can show. The proxies
// are drawn after the dust layers (renderOrder 8), with their own fog: o.fogK (0..1, default 0.6: how much of the murk is in front
// of it) and o.haze (0..1, default 0: dust colour over it in the open), o.a (opacity, default 0.92). A dark dust SWIRL turns
// round it (o.swirl false: none). Nothing to reset: a frame that does not call SH.set shows no proxies (checked at render).
// With cast15: call SET.darkShape('gpa', 1) first (the hood over the white hair + the blanket cloak), then SH.set('gpa', ...).
export function makeShape(E) {
  const { THREE, CH, scene } = E;
  const blk = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uC: { value: new THREE.Color(0x0b0606) }, uFogK: { value: 0.6 }, uA: { value: 1 }, uHazeC: { value: new THREE.Color(0x9a4a38) }, uHaze: { value: 0 } }]),
    fog: true, transparent: true,
    vertexShader: `#include <common>
#include <fog_pars_vertex>
void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform vec3 uC; uniform float uFogK; uniform float uA; uniform vec3 uHazeC; uniform float uHaze;
#include <common>
#include <fog_pars_fragment>
void main() { gl_FragColor = vec4(uC, uA);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#if defined(USE_FOG) && !defined(FOG_EXP2)
  float fogFactor = smoothstep(fogNear, fogFar, vFogDepth) * uFogK;   // the shape stays darker than the dust round it
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeC, uHaze);           // seen through the dust in the open (o.haze)
}` });
  const G = new THREE.Group(); G.name = 'shape15'; G.visible = false; scene.add(G);
  const pool = [], live = [];   // live: [proxy, source mesh]
  const BB = makeBB(E, 40, { name: 'shapeSwirl', lit: 0x7a2a1e, shade: 0x1e0806, order: 7 }); G.add(BB.mesh);
  // which staged frame the proxies belong to: the engine's CUR (time, shot, dissolve flag) at the SH.set call; at render they
  // show only if that is still the frame being drawn (a frame / shot that does not call SH.set shows none; the sound dry run
  // stages without rendering and simply rebuilds the list per frame)
  const key = () => { const c = E.CUR || {}; return c.T + '|' + c.i + '|' + c.forced; };
  let setKey = null;
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = (...a) => { if (prev) prev(...a);
    G.visible = setKey !== null && setKey === key();
    if (G.visible) for (const [p, n] of live) { p.matrixWorld.copy(n.matrixWorld); } };
  const visibleUnder = (n, root) => { for (let q = n; q && q !== root; q = q.parent) if (!q.visible) return false; return true; };
  return { BB, blk, group: G,
    set(id, k = 1, t = 0, cam = null, o = {}) { const ch = CH[id]; if (!ch || k <= 0) return;
      blk.uniforms.uFogK.value = o.fogK ?? 0.6; blk.uniforms.uA.value = (o.a ?? 0.92) * Math.min(1, k); blk.uniforms.uHaze.value = o.haze ?? 0;
      const kk = key(); if (setKey !== kk) { live.length = 0; for (const p of pool) p.visible = false; BB.mesh.visible = false; }   // the first call this frame
      setKey = kk;
      ch.g.updateMatrixWorld(true);
      ch.g.traverse(n => { if (!n.isMesh || !visibleUnder(n, ch.g)) return;
        let p = pool[live.length]; if (!p) { p = new THREE.Mesh(n.geometry, blk); p.matrixAutoUpdate = false; p.frustumCulled = false; p.renderOrder = 8; pool.push(p); G.add(p); }
        p.geometry = n.geometry; p.visible = true; live.push([p, n]); });
      ch.g.visible = false;   // the real figure is not drawn this frame (S() shows it again next frame)
      if (o.swirl === false || !cam) { BB.mesh.visible = false; return; }
      const pp = ch.g.position, list = [];
      for (let i = 0; i < 18; i++) { const a = H(i, 81) * 6.28 + t * (0.25 + 0.3 * H(i, 82)) * (i % 2 ? 1 : -1), rr = 1.2 + 2.2 * H(i, 83);
        list.push({ x: pp.x + Math.cos(a) * rr, y: pp.y + 0.3 + 2.6 * H(i, 84) + 0.3 * Math.sin(t * 0.7 + i), z: pp.z + Math.sin(a) * rr, size: 1.4 + 2.0 * H(i, 85), a: 0.2 * k, tone: 0.35, rot: a, seed: H(i, 86) }); }
      BB.U.uT.value = t; BB.set(list, cam.position || cam); },
    reset() {} };   // kept for callers of the r1 API: nothing to undo
}

// ======================================================================================================= THE SKY TURNS BLUE
// skyTurn(E, k, o): call AFTER look(<the day look>) and BEFORE cam()/render, every frame of lines 36-41. k 0..1 (skyK(t, K)).
// Lerps the fog, hemi, sun and exposure toward o.to (a LOOKS name, default 'd15blue' / 'rblue') and fades a clear sky dome
// (o.sky, default the target look's sky) in over the current one (follows o.cam). Pure: everything is set from k each frame.
let _skyDome = null;
// skyTurnReset(): hide the clear dome (call from the sets' reset() every frame: a frame that does not turn the sky shows none)
export function skyTurnReset() { if (_skyDome) _skyDome.visible = false; }
export function skyTurn(E, k, o = {}) {
  const { THREE, LOOKS, SKIES, scene, hemi, sun } = E;
  const toName = o.to || (LOOKS.d15blue ? 'd15blue' : 'rblue'), to = LOOKS[toName];
  if (!_skyDome) { _skyDome = new THREE.Mesh(new THREE.SphereGeometry(480, 48, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
    _skyDome.renderOrder = -1; _skyDome.name = 'skyTurn15'; scene.add(_skyDome); }
  _skyDome.visible = k > 0.001 && !!to; if (!_skyDome.visible) return;
  const tex = SKIES[o.sky || to.sky]; if (_skyDome.material.map !== tex) { _skyDome.material.map = tex; _skyDome.material.needsUpdate = true; }
  _skyDome.material.opacity = k;
  if (o.cam) _skyDome.position.copy(o.cam.position || o.cam);
  const c = new THREE.Color();
  if (scene.fog) { scene.fog.color.lerp(c.set(to.fog[0]), k); scene.fog.near += (to.fog[1] - scene.fog.near) * k; scene.fog.far += (to.fog[2] - scene.fog.far) * k; }
  hemi.color.lerp(c.set(to.hemi[0]), k); hemi.groundColor.lerp(c.set(to.hemi[1]), k); hemi.intensity += (to.hemi[2] - hemi.intensity) * k;
  sun.color.lerp(c.set(to.sun[0]), k); sun.intensity += (to.sun[1] - sun.intensity) * k;
  E.renderer.toneMappingExposure += (to.exp - E.renderer.toneMappingExposure) * k;
}
