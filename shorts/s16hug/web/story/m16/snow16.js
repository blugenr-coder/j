// s16 "Hug Before Midnight" - SNOW (design part, docs/ASSETS.md G1-G3). Deterministic (pure functions of world position / time).
//   snowGround(E, o)        the square's ground: one subdivided plane, the cobble photo texture (textures/cobble_col.jpg) with a
//                           snow layer mixed in by a world-space noise mask: thin trodden slush in the middle of the square, drifts
//                           against walls / kerbs / outside the plaza rectangle (o.plaza = [x0, z0, x1, z1]), frayed edges (fbm
//                           threshold, no straight lines), footprints-darker slush lanes along o.lanes ([[x0, z0, x1, z1, w]]).
//   snowCap(mat, k)         onBeforeCompile layer for ANY world material: faces that look up (world normal y) get a soft snow cover
//                           with a noisy edge (roofs, ledges, branches, bench seats, stall canopies, lamp tops). Glow / glass /
//                           transparent materials are skipped. Chains any previous onBeforeCompile (the r8 desat runs after it).
//   snowCapWorld(root, skip) applies snowCap to every mesh material under root (once per material).
//   snowFall(E, o)          falling snow: one Points cloud in a box that follows the camera (o.n flakes, o.box size); every flake is a
//                           pure function of time (wrapped fall + sway). SET.snowK (0..1, per frame) sets its opacity (reset 1).
export const NOISE_GLSL = `
#ifndef S16NOISE
#define S16NOISE
float s16h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float s16n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(s16h(i), s16h(i + vec2(1, 0)), f.x), mix(s16h(i + vec2(0, 1)), s16h(i + vec2(1, 1)), f.x), f.y); }
float s16f(vec2 p) { return 0.5 * s16n(p) + 0.25 * s16n(p * 2.03 + 7.1) + 0.125 * s16n(p * 4.01 + 3.3) + 0.0625 * s16n(p * 8.07 + 1.7); }
#endif
`;
const SNOW_COL = 'vec3(0.88, 0.92, 0.99)';

export function snowCap(mat, k = 1, force = false) {
  if (!mat || mat.userData.snow16 !== undefined || !mat.isMeshStandardMaterial) return;
  const nm = mat.name || '';
  if (!force && (mat.transparent || /glass|neon|window|glow|lamp|snow|ice|clockface/i.test(nm) || (mat.emissive && mat.emissive.getHex() && mat.emissiveIntensity > 0.2))) { mat.userData.snow16 = 0; return; }
  mat.userData.snow16 = k; const prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => { if (prev) prev.call(mat, sh, r);
    sh.vertexShader = 'varying vec3 vSnN; varying vec3 vSnP;\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        { vec3 sn = objectNormal;
        #ifdef USE_INSTANCING
          sn = mat3(instanceMatrix) * sn;
        #endif
          vSnN = normalize(mat3(modelMatrix) * sn); }`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 sp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          sp = instanceMatrix * sp;
        #endif
          vSnP = (modelMatrix * sp).xyz; }`);
    sh.fragmentShader = 'varying vec3 vSnN; varying vec3 vSnP;\n' + NOISE_GLSL + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float up = normalize(vSnN).y, nz = s16f(vSnP.xz * 2.3 + vSnP.y * 0.7);
          float sn = smoothstep(0.42, 0.78, up + (nz - 0.5) * 0.45) * ${k.toFixed(3)};
          diffuseColor.rgb = mix(diffuseColor.rgb, ${SNOW_COL} * (0.93 + 0.07 * nz), sn); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        { float up = normalize(vSnN).y; roughnessFactor = mix(roughnessFactor, 0.62, smoothstep(0.5, 0.8, up)); }`);
  };
  mat.customProgramCacheKey = () => (pk ? pk.call(mat) : '') + '|snow16' + k; mat.needsUpdate = true;
}
export function snowCapWorld(root, skip = new Set(), k = 1) {
  root.traverse(o => { if (skip.has(o) || o.userData.noSnow) return; if (o.isMesh && !o.isSkinnedMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => snowCap(m, k)); });
}

export function snowGround(E, o = {}) {
  const { THREE, PI, world } = E;
  const size = o.size ?? 160, seg = o.seg ?? 160;
  const tx = new THREE.TextureLoader().load(new URL('../../../textures/cobble_col.jpg', import.meta.url).href);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(size / 1.2, size / 1.2); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-PI / 2);
  const m = new THREE.MeshStandardMaterial({ color: 0xc4c2c6, map: tx, roughness: 0.86, name: 'SquareGround' });
  const PL = o.plaza || [-22, -24, 22, 22], lanes = (o.lanes || []).slice(0, 8);
  while (lanes.length < 8) lanes.push([0, 0, 0, 0, 0]);
  const U = { uPlaza: { value: new THREE.Vector4(...PL) }, uLanes: { value: lanes.map(l => new THREE.Vector4(l[0], l[1], l[2], l[3])) },
    uLaneW: { value: lanes.map(l => l[4]) }, uSnowBase: { value: o.base ?? 0.32 } };
  m.userData.snow16 = 0;   // the ground has its own snow
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vGP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vGP; uniform vec4 uPlaza; uniform vec4 uLanes[8]; uniform float uLaneW[8]; uniform float uSnowBase;\n` + NOISE_GLSL +
      `float segD(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0); return length(pa - ba * h); }\n` +
      sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 p = vGP.xz;
        // distance inside the plaza rectangle (0 at its edge, grows inward)
        float din = min(min(p.x - uPlaza.x, uPlaza.z - p.x), min(p.y - uPlaza.y, uPlaza.w - p.y));
        float edge = 1.0 - smoothstep(-1.0, 3.5, din);              // drifts at the plaza edge and outside it
        float big = s16f(p * 0.11), mid = s16f(p * 0.45 + 3.0), fine = s16f(p * 2.2 + 9.0);
        float lane = 0.0; for (int k = 0; k < 8; k++) { if (uLaneW[k] > 0.0) lane = max(lane, 1.0 - smoothstep(uLaneW[k] * 0.4, uLaneW[k], segD(p, uLanes[k].xy, uLanes[k].zw))); }
        float cover = uSnowBase + 0.55 * edge + 0.35 * (big - 0.5) + 0.22 * (mid - 0.5) - 0.38 * lane;
        float sn = smoothstep(0.46, 0.54, cover + (fine - 0.5) * 0.3 + (s16f(p * 6.5 + 2.0) - 0.5) * 0.08);   // frayed, crisp edge (review16_0: the soft edge read as haze)
        // cobble joints catch snow first (dark crevices go white where the cover is thin)
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        // (review16_0: even the trodden lanes keep snow in the joints + a fresh powder dusting, never bare summer cobbles)
        float joint = smoothstep(0.34, 0.18, lum) * smoothstep(0.25, 0.45, cover);
        float dust = smoothstep(0.45, 0.8, s16f(p * 3.1 + 5.0)) * 0.22 + 0.05 + smoothstep(0.08, 0.02, lum) * 0.35;
        vec3 slush = mix(diffuseColor.rgb, vec3(0.58, 0.6, 0.66), 0.35 * lane);
        slush = mix(slush, ${SNOW_COL}, dust);
        diffuseColor.rgb = mix(slush, ${SNOW_COL} * (0.9 + 0.1 * fine), max(sn, joint * 0.85)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = 0.8;');
  };
  m.customProgramCacheKey = () => 'snowGround16';
  const gm = new THREE.Mesh(g, m); gm.receiveShadow = true; gm.name = 'SquareGround'; gm.userData.noSnow = true; world.add(gm);
  return gm;
}

export function snowFall(E, o = {}) {
  const { THREE, camera, scene } = E;
  const n = o.n ?? 2600, B = o.box ?? [36, 22, 36];
  const pos = new Float32Array(n * 3), seed = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { seed[i * 4] = E.hash(i, 1); seed[i * 4 + 1] = E.hash(i, 2); seed[i * 4 + 2] = E.hash(i, 3); seed[i * 4 + 3] = E.hash(i, 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  const flake = E.canvasTex(32, 32, (c, w) => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
  const U = { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3(...B) }, uMap: { value: flake }, uK: { value: 1 }, uH: { value: 960 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute vec4 seed; uniform float uT; uniform vec3 uC; uniform vec3 uB; uniform float uH; varying float vA;
      void main() { float sp = 0.9 + 0.9 * seed.w; vec3 p;
        p.y = mod(seed.y * uB.y - uT * sp - uC.y + 1000.0 * uB.y, uB.y) + uC.y - uB.y * 0.4;
        p.x = mod(seed.x * uB.x - uC.x + 1000.0 * uB.x + sin(uT * 0.7 + seed.z * 30.0) * 0.6, uB.x) + uC.x - uB.x * 0.5;
        p.z = mod(seed.z * uB.z - uC.z + 1000.0 * uB.z + cos(uT * 0.6 + seed.x * 30.0) * 0.6, uB.z) + uC.z - uB.z * 0.5;
        vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float d = -mv.z; vA = smoothstep(0.6, 2.5, d) * (1.0 - smoothstep(14.0, 30.0, d));
        gl_PointSize = clamp((0.035 + 0.035 * seed.w) * uH / max(d, 0.1), 1.0, 12.0); }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uK; varying float vA; void main() { vec4 c = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vec3(0.95, 0.97, 1.0), c.a * vA * 0.85 * uK); if (gl_FragColor.a < 0.01) discard; }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.name = 'SnowFall'; pts.renderOrder = 5; scene.add(pts);
  pts.onBeforeRender = (r) => { U.uT.value = E.T; U.uC.value.copy(camera.position); U.uK.value = E.SET.snowK ?? 1; U.uH.value = E.HEIGHT; };
  return pts;
}
