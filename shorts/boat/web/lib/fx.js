// fx.js: particles and surface effects for the Shorts engine. Deterministic in t: every effect is a pure function of
// (t - t0) and seeded hashes, so any frame can be rendered alone and in any order.
//
// Cost model: 5 draw calls in total, whatever the number of effects on screen.
//   - pts.soft  THREE.Points, normal blending     (dust, smoke)
//   - pts.add   THREE.Points, additive blending   (sparks' heads, motes, embers, glows, the healing light)
//   - chips     InstancedMesh of boxes, lit        (stone chips, wood splinters, paper, stone flakes)
//   - streaks   InstancedMesh of boxes, additive   (spark streaks, light rays)
//   - wave      2 meshes (a light wall + a ground ring), only while a wave is on
// plus the crust/stone patch: a shader chunk injected into existing materials (onBeforeCompile), driven by uniforms.
//
// Per frame:  fx.begin(t)  ->  shot code calls fx.dust(...), fx.chips(...), crust.set(...), ...  ->  fx.end(camera)
// begin() empties every pool and switches every crust group off, so a frame only shows what that frame's code asked for.

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export function hash(a, b = 0) { const x = Math.sin(a * 127.1 + b * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); }
const sgn = x => (x < 0 ? -1 : 1);

// ---------------------------------------------------------------------------------------------------------------
// The crust / stone shader chunk (works on MeshStandardMaterial, MeshPhysicalMaterial, MeshLambertMaterial, MeshPhongMaterial)
// Field (world space): f(p) = max( r_i - |p - o_i|  over 4 radial sources,  level - p.y  if the level is on ) + jagged noise
// stone where f > 0; a clear sphere (the healing wave) removes stone where rc - |p - oc| > 0; glowing crackle on both fronts.
// ---------------------------------------------------------------------------------------------------------------
const CRUST_PARS = /* glsl */`
uniform vec4 fxSrc[4];
uniform vec4 fxClr;
uniform vec2 fxLvl;
uniform vec4 fxPar;   // x noise scale (1/m), y jag amplitude (m), z edge width (m), w crack darkness
uniform vec3 fxStone;
uniform vec3 fxEdge;
uniform vec3 fxClrEdge;
uniform vec3 fxGlow;  // x edge glow strength, y clear-edge glow strength, z feature keep (0 flat stone .. 1 keep face/print)
uniform float fxAmt;
uniform float fxTime;
varying vec3 vFxW;
float fxH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float fxN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(fxH(i), fxH(i + vec3(1,0,0)), f.x), mix(fxH(i + vec3(0,1,0)), fxH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(fxH(i + vec3(0,0,1)), fxH(i + vec3(1,0,1)), f.x), mix(fxH(i + vec3(0,1,1)), fxH(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fxFbm(vec3 p) { return 0.55 * fxN(p) + 0.3 * fxN(p * 2.07 + 7.1) + 0.15 * fxN(p * 4.31 + 3.3); }
vec2 fxH2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float fxCell(vec2 x) { // distance to the nearest cell border (0 on a crack)
  vec2 n = floor(x), f = fract(x); vec2 mg, mr; float md = 8.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 r = g + fxH2(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  md = 8.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = mg + vec2(float(i), float(j)); vec2 r = g + fxH2(n + g) - f; if (dot(mr - r, mr - r) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(r - mr))); }
  return md; }
float fxField(vec3 p) { float f = -1e5;
  for (int i = 0; i < 4; i++) if (fxSrc[i].w > 0.0) f = max(f, fxSrc[i].w - distance(p, fxSrc[i].xyz));
  if (fxLvl.x > 0.5) f = max(f, fxLvl.y - p.y);
  return f; }
`;
const CRUST_FRAG = /* glsl */`
float fxE = 0.0, fxEc = 0.0;
if (fxAmt > 0.0) {
  float f0 = fxField(vFxW);
  float c0 = fxClr.w > 0.0 ? fxClr.w - distance(vFxW, fxClr.xyz) : -1e5;
  float reach = fxPar.y + fxPar.z * 5.0;
  if (f0 > -reach) {
    vec3 nw = normalize(inverseTransformDirection(normal, viewMatrix));
    vec3 an = abs(nw); vec2 pp = an.y > max(an.x, an.z) ? vFxW.xz : (an.x > an.z ? vFxW.zy : vFxW.xy);
    float n = fxFbm(vFxW * fxPar.x);
    float jag = (n - 0.5) * 2.0 * fxPar.y;
    float f = f0 + jag, c = c0 + jag * 0.6;
    float m = smoothstep(-0.01, 0.02, f) * (1.0 - smoothstep(-0.02, 0.01, c));
    float cell = fxCell(pp * fxPar.x * 2.2 + n * 0.6), cell2 = fxCell(pp * fxPar.x * 6.1 + 3.7);
    float w1 = fwidth(cell), w2 = fwidth(cell2);
    float crack = 1.0 - smoothstep(0.0, 0.07 + 1.5 * w1, cell);
    float fine = (1.0 - smoothstep(0.0, 0.05 + 1.5 * w2, cell2)) * (1.0 - smoothstep(0.015, 0.06, w2)); // fades out before it aliases
    float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
    vec3 st = fxStone * (0.78 + 0.42 * fxN(vFxW * fxPar.x * 3.0 + 11.0)) * mix(1.0, mix(0.5, 1.12, smoothstep(0.04, 0.45, lum)), fxGlow.z);
    st *= 1.0 - fxPar.w * (0.85 * crack + 0.2 * fine);
    diffuseColor.rgb = mix(diffuseColor.rgb, st, m * fxAmt);
    #ifdef FX_ROUGH
    roughnessFactor = mix(roughnessFactor, 0.96, m * fxAmt); metalnessFactor = mix(metalnessFactor, 0.0, m * fxAmt);
    #endif
    // bump: cracks sink in
    float hgt = -crack * m * 0.006;
    vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
    vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection;
    vec3 grd = sign(det) * (dFdx(hgt) * r1 + dFdy(hgt) * r2); normal = normalize(abs(det) * normal - grd);
    // the creeping front: a band of glowing crackle just outside / inside the stone edge, flickering
    float fl = 0.72 + 0.28 * sin(fxTime * 11.0 + n * 23.0) * sin(fxTime * 7.3 + n * 9.0);
    float band = exp(-abs(f) / fxPar.z) * (1.0 - smoothstep(-0.02, 0.01, c));
    fxE = band * (0.25 + 0.75 * max(crack, fine * 0.7)) * fl * fxGlow.x * fxAmt;
    // the clearing front: a warm edge where stone was
    float cb = exp(-abs(c) / (fxPar.z * 1.6)) * smoothstep(-0.3, 0.05, f);
    fxEc = cb * (0.3 + 0.7 * crack) * fxGlow.y * fxAmt;
  }
}
`;
const CRUST_EMIS = /* glsl */`
totalEmissiveRadiance += fxEdge * fxE + fxClrEdge * fxEc;
`;

function patchMaterial(mat, U) {
  if (mat.userData.fxCrust) return mat.userData.fxCrust === U;
  if (!(mat.isMeshStandardMaterial || mat.isMeshLambertMaterial || mat.isMeshPhongMaterial)) return false;
  mat.userData.fxCrust = U;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vFxW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 fxWP = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
      fxWP = instanceMatrix * fxWP;
      #endif
      vFxW = (modelMatrix * fxWP).xyz;`);
    const rough = mat.isMeshStandardMaterial ? '#define FX_ROUGH\n' : '';
    sh.fragmentShader = rough + CRUST_PARS + sh.fragmentShader
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + CRUST_FRAG)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + CRUST_EMIS);
  };
  const key0 = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
  mat.customProgramCacheKey = () => key0() + '|fxcrust';
  mat.needsUpdate = true;
  return true;
}

// ---------------------------------------------------------------------------------------------------------------
// Points (soft and additive)
// ---------------------------------------------------------------------------------------------------------------
function makePoints(THREE, cap, additive) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(cap * 3), size = new Float32Array(cap), col = new Float32Array(cap * 4);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aCol', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 500 } },
    vertexShader: /* glsl */`attribute float aSize; attribute vec4 aCol; varying vec4 vCol; uniform float uScale;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * uScale / max(0.05, -mv.z), 0.0, 1024.0); vCol = aCol; }`,
    fragmentShader: additive
      ? /* glsl */`varying vec4 vCol; void main() { vec2 d = gl_PointCoord * 2.0 - 1.0; float r = dot(d, d); if (r > 1.0) discard;
          float a = exp(-r * 7.0) + 0.22 * exp(-r * 2.2) * (1.0 - r); gl_FragColor = vec4(vCol.rgb * vCol.a * a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
      : /* glsl */`varying vec4 vCol; void main() { vec2 d = gl_PointCoord * 2.0 - 1.0; float r = dot(d, d); if (r > 1.0) discard;
          float a = pow(1.0 - r, 1.6); gl_FragColor = vec4(vCol.rgb, vCol.a * a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    transparent: true, depthWrite: false,
    blending: additive ? THREE.CustomBlending : THREE.NormalBlending,
  });
  if (additive) { mat.blendSrc = THREE.OneFactor; mat.blendDst = THREE.OneFactor; mat.blendEquation = THREE.AddEquation; }
  const p = new THREE.Points(g, mat); p.frustumCulled = false; p.renderOrder = additive ? 12 : 10;
  return { obj: p, pos, size, col, n: 0, cap,
    add(x, y, z, s, r, gg, b, a) { if (this.n >= cap || a <= 0.002 || s <= 0) return; const i = this.n++;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; size[i] = s; col[i * 4] = r; col[i * 4 + 1] = gg; col[i * 4 + 2] = b; col[i * 4 + 3] = a; },
    commit() { g.setDrawRange(0, this.n); for (const k of ['position', 'aSize', 'aCol']) g.attributes[k].needsUpdate = true; } };
}

// ---------------------------------------------------------------------------------------------------------------
export function createFX(THREE, parent, opts = {}) {
  const fx = { THREE, t: 0, groups: [], debug: { pts: 0, chips: 0, streaks: 0 } };
  const C = c => (c && c.isColor ? c : new THREE.Color(c));
  const _c = new THREE.Color(), _c2 = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(),
    _p = new THREE.Vector3(), _s = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1), _d = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const at = p => (typeof p === 'function' ? p() : p);

  // pools
  const soft = makePoints(THREE, opts.softCap || 1500, false), add = makePoints(THREE, opts.addCap || 2500, true);
  parent.add(soft.obj); parent.add(add.obj);
  const chipCap = opts.chipCap || 700, strCap = opts.streakCap || 500;
  const chipMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
  // instance colours above 1 glow: diffuse = min(c, 1), emissive = c * (max(c) - 1) (flakes turning into light)
  chipMat.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef USE_INSTANCING_COLOR\nvec3 fxc = vColor; float fxo = max(0.0, max(fxc.r, max(fxc.g, fxc.b)) - 1.0); diffuseColor.rgb = diffuseColor.rgb / max(vColor, vec3(1e-4)) * min(fxc, vec3(1.0));\n#else\nvec3 fxc = vec3(0.0); float fxo = 0.0;\n#endif')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fxc * fxo;');
  };
  const chipMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), chipMat, chipCap);
  chipMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); chipMesh.setColorAt(0, _c.set(1, 1, 1)); chipMesh.castShadow = opts.chipShadows ?? true; chipMesh.receiveShadow = true;
  chipMesh.frustumCulled = false; chipMesh.count = 0; parent.add(chipMesh);
  const strMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
  const strMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), strMat, strCap);
  strMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); strMesh.setColorAt(0, _c.set(1, 1, 1)); strMesh.frustumCulled = false; strMesh.count = 0; strMesh.renderOrder = 11; parent.add(strMesh);
  let nChip = 0, nStr = 0;
  function chip(p, q, sx, sy, sz, col) { if (nChip >= chipCap || sx <= 0) return; _m.compose(p, q, _s.set(sx, sy, sz)); chipMesh.setMatrixAt(nChip, _m); chipMesh.setColorAt(nChip, col); nChip++; }
  function streak(a, b, w, col, k) { // a bright bar from a to b (k = brightness multiplier)
    if (nStr >= strCap || k <= 0.003) return; _d.subVectors(b, a); const L = _d.length(); if (L < 1e-4) return;
    _q.setFromUnitVectors(_z, _d.multiplyScalar(1 / L)); _p.addVectors(a, b).multiplyScalar(0.5);
    _m.compose(_p, _q, _s.set(w, w, L)); strMesh.setMatrixAt(nStr, _m); strMesh.setColorAt(nStr, _c2.copy(col).multiplyScalar(k)); nStr++; }

  // wave meshes
  const wallMat = new THREE.ShaderMaterial({ uniforms: { uCol: { value: new THREE.Color(1, 0.9, 0.6) }, uI: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vD; varying float vH; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); vD = -mv.z; vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; vH = length(wp.xz) / max(1e-3, length(wp)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uI; varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vD; varying float vH;
      void main(){ float h = vUv.y; float a = pow(1.0 - h, 2.2) * 0.9 + 0.1 * (1.0 - h);
        float rim = 0.35 + 0.65 * pow(1.0 - abs(dot(vN, vV)), 1.5);
        float streaks = 0.75 + 0.25 * sin(vUv.x * 380.0) * sin(vUv.x * 141.0 + h * 3.0);
        gl_FragColor = vec4(uCol * a * rim * streaks * uI * smoothstep(1.5, 9.0, vD) * vH * vH, 1.0); // fades as it passes the lens (no white-out)
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1, true).translate(0, 0.5, 0), wallMat); wall.frustumCulled = false; wall.visible = false; wall.renderOrder = 13; parent.add(wall);
  const ringMat = new THREE.ShaderMaterial({ uniforms: { uCol: { value: new THREE.Color(1, 0.85, 0.5) }, uR: { value: 1 }, uW: { value: 1 }, uI: { value: 1 }, uTrail: { value: 6 } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uR, uW, uI, uTrail; varying vec2 vP;
      void main(){ float d = length(vP); float x = (d - uR) / uW; float band = exp(-x * x * 2.0);
        float trail = d < uR ? 0.08 * exp(-(uR - d) / uTrail) : 0.0; float a = (band + trail) * uI; if (a < 0.003) discard;
        gl_FragColor = vec4(uCol * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), ringMat); ring.frustumCulled = false; ring.visible = false; ring.renderOrder = 9; parent.add(ring);
  // a plane geometry rotated -90 about X has its local (x, -z) in the ring shader's vP (x, y): radial, so the sign does not matter

  // ---------------------------------------------------------------------------------------------------------------
  fx.begin = t => {
    fx.t = t; soft.n = add.n = 0; nChip = nStr = 0; wall.visible = ring.visible = false;
    for (const G of fx.groups) if (!G.persist) G.off();
  };
  fx.end = camera => {
    const r = opts.renderer; let hpx = opts.height || 1920;
    if (r) { const v = r.getDrawingBufferSize(new THREE.Vector2()); hpx = v.y; }
    const sc = hpx / (2 * Math.tan((camera.fov * Math.PI) / 360));
    soft.obj.material.uniforms.uScale.value = add.obj.material.uniforms.uScale.value = sc;
    soft.commit(); add.commit();
    chipMesh.count = nChip; chipMesh.instanceMatrix.needsUpdate = true; if (chipMesh.instanceColor) chipMesh.instanceColor.needsUpdate = true;
    strMesh.count = nStr; strMesh.instanceMatrix.needsUpdate = true; if (strMesh.instanceColor) strMesh.instanceColor.needsUpdate = true;
    for (const G of fx.groups) G.U.fxTime.value = fx.t;
    fx.debug = { pts: soft.n + add.n, chips: nChip, streaks: nStr };
  };

  // ---------------------------------------------------------------------------------------------------------------
  // DUST: a puff of dirt / stone dust at pos from t0 (landing, impact, a body hitting the ground, a wall cracking).
  //   o.n 18, o.spread 1 (radius scale, m), o.color 0xb8a78a, o.life 1.4 s, o.rise 0.7 (m), o.size 0.55 (m), o.ring 1 (0 = round cloud,
  //   1 = flat ring along the ground, good for landings), o.dir (Vector3: blow the cloud one way), o.alpha 0.75, o.seed
  fx.dust = (pos, t0, t, o = {}) => {
    const dt = t - t0, life = o.life ?? 1.4; if (dt < 0 || dt > life) return;
    const P0 = at(pos), n = o.n ?? 18, sp = o.spread ?? 1, rise = o.rise ?? 0.7, ringK = o.ring ?? 1, seed = o.seed ?? 0, sz = o.size ?? 0.7, al = o.alpha ?? 0.85;
    _c.set(o.color ?? 0xcdbb9c);
    const out = 1 - Math.exp(-dt * 4.2), up = 1 - Math.exp(-dt * 1.8);
    for (let k = 0; k < n; k++) {
      const h1 = hash(k + seed * 31, 1), h2 = hash(k + seed * 31, 2), h3 = hash(k + seed * 31, 3), h4 = hash(k + seed * 31, 4);
      const a = (k / n) * TAU + h1 * 0.9, r = (0.35 + 0.95 * h2) * sp * out;
      const lifeK = life * (0.65 + 0.35 * h4), u = dt / lifeK; if (u >= 1) continue;
      let x = P0.x + Math.cos(a) * r, z = P0.z + Math.sin(a) * r, y = P0.y + 0.08 + rise * (0.25 + 0.75 * h3) * up * (ringK ? 0.45 + 0.55 * (1 - ringK) : 1);
      if (!ringK) { y += (h3 - 0.3) * r * 0.9; }
      if (o.dir) { x += o.dir.x * dt; y += o.dir.y * dt; z += o.dir.z * dt; }
      const s = sz * sp * (0.55 + 0.6 * h3) * (0.5 + 1.1 * Math.sqrt(u));
      const A = al * sstep(0, 0.06, dt) * (1 - u) * (1 - u) * (0.75 + 0.25 * h1);
      const sh = 0.86 + 0.24 * h4;
      soft.add(x, y, z, s, _c.r * sh, _c.g * sh, _c.b * sh, A);
    }
  };

  // CHIPS: chunky debris thrown from pos at t0: ballistic with up to 3 bounces, then lying flat on the ground.
  //   kind: 'stone' (default) | 'wood' (long splinters) | 'paper' (flat sheets that flutter down) | 'flake' (stone skin flakes)
  //   o.n 14, o.color, o.size 0.12 (m), o.speed 4 (m/s), o.up 0.7 (0 sideways .. 1 straight up), o.dir (Vector3: bias), o.cone 1 (spread),
  //   o.ground (y, default pos.y), o.g 14, o.bounce 0.35, o.life 3 (then they shrink away over o.fade 0.4 s; life Infinity keeps them),
  //   o.seed, o.wind (Vector3, for paper/flakes), o.to (a color the chips turn into over their life, e.g. gold for flakes turning to light)
  const PRESET = {
    stone: { color: 0x8d8b86, size: 0.12, speed: 4, up: 0.75, g: 14, bounce: 0.35, shape: [1, 0.75, 0.85] },
    wood: { color: 0x8a5a32, size: 0.12, speed: 3.5, up: 0.65, g: 13, bounce: 0.3, shape: [0.5, 0.4, 2.4] },
    paper: { color: 0xf2efe6, size: 0.22, speed: 2, up: 0.5, g: 0, bounce: 0, shape: [1, 0.02, 0.7], drag: 1.6, fall: 0.55 },
    flake: { color: 0x8d8b86, size: 0.1, speed: 1.6, up: 0.5, g: 0, bounce: 0, shape: [1, 0.12, 0.8], drag: 2.2, fall: 0.35 },
  };
  fx.chips = (pos, t0, t, o = {}) => {
    const dt = t - t0; if (dt < 0) return;
    const pr = PRESET[o.kind || 'stone'], n = o.n ?? 14, seed = o.seed ?? 0, life = o.life ?? 3, fade = o.fade ?? 0.4;
    if (dt > life + fade) return;
    const P0 = at(pos), gy = o.ground ?? P0.y, size = o.size ?? pr.size, sp = o.speed ?? pr.speed, upK = o.up ?? pr.up, g = o.g ?? pr.g, e = o.bounce ?? pr.bounce, cone = o.cone ?? 1;
    const col0 = C(o.color ?? pr.color), col1 = o.to != null ? C(o.to) : null;
    for (let k = 0; k < n; k++) {
      const H = j => hash(k * 7.13 + seed * 101.7, j);
      const a = H(1) * TAU, el = lerp(0.15, 1.45, upK) + (H(2) - 0.5) * 0.9 * cone;
      const spd = sp * (0.45 + 0.75 * H(3));
      let vx = Math.cos(a) * Math.cos(el) * spd * cone, vz = Math.sin(a) * Math.cos(el) * spd * cone, vy = Math.sin(el) * spd;
      if (o.dir) { vx += o.dir.x * sp; vy += o.dir.y * sp; vz += o.dir.z * sp; }
      const s = size * (0.55 + 0.9 * H(4)) * (o.kind === 'paper' ? 1 : 1);
      const x0 = P0.x + (H(9) - 0.5) * (o.jitter ?? 0.1), y0 = P0.y + (H(10) - 0.5) * (o.jitter ?? 0.1), z0 = P0.z + (H(11) - 0.5) * (o.jitter ?? 0.1);
      const w = (6 + 14 * H(5)) * (H(6) < 0.5 ? -1 : 1), ax = _a.set(H(7) - 0.5, H(8) - 0.5, H(12) - 0.5).normalize();
      let x, y, z, rest = false, tr = dt;
      if (pr.drag) { // drag-dominated flight (paper, flakes): exponential approach to the wind, constant fall + flutter
        const kd = o.drag ?? pr.drag, wnd = o.wind || _b.set(0, 0, 0), fall = (o.fall ?? pr.fall) * (0.6 + 0.8 * H(13));
        const ph = H(14) * TAU, fq = 2.2 + 2.5 * H(15), fa = 0.25 + 0.35 * H(16);
        const F = tt => { const ex = (1 - Math.exp(-kd * tt)) / kd;
          return [x0 + vx * ex + wnd.x * tt + Math.sin(ph + fq * tt) * fa * 0.6, y0 + vy * ex + wnd.y * tt - fall * tt + Math.sin(ph * 1.7 + fq * 1.3 * tt) * fa * 0.25, z0 + vz * ex + wnd.z * tt + Math.cos(ph + fq * 0.9 * tt) * fa * 0.6]; };
        let r = F(dt);
        if (r[1] <= gy + 0.005) { let lo = 0, hi = dt; for (let it = 0; it < 14; it++) { const mid = (lo + hi) / 2; if (F(mid)[1] <= gy + 0.005) hi = mid; else lo = mid; } tr = hi; r = F(hi); r[1] = gy + 0.005; rest = true; }
        [x, y, z] = r;
      } else { // ballistic with bounces (closed form per arc)
        let px = x0, py = y0, pz = z0, uy = vy, ux = vx, uz = vz, tt = dt; tr = 0;
        for (let b = 0; b < 4; b++) {
          const disc = uy * uy + 2 * g * Math.max(0, py - gy), th = (uy + Math.sqrt(disc)) / g; // time to hit the ground
          if (tt < th) { px += ux * tt; pz += uz * tt; py += uy * tt - 0.5 * g * tt * tt; tr += tt; tt = 0; break; }
          px += ux * th; pz += uz * th; py = gy; tr += th; tt -= th;
          const vimp = uy - g * th; uy = -vimp * e; ux *= 0.55; uz *= 0.55;
          if (uy < 0.6 || b === 3) { rest = true; break; }
        }
        x = px; y = py; z = pz; if (rest) y = gy + s * pr.shape[1] * 0.5;
      }
      const shrink = life === Infinity ? 1 : 1 - sstep(life, life + fade, dt + H(17) * 0.3);
      if (shrink <= 0) continue;
      if (rest) { _q.setFromEuler(_e.set(0, w * tr * 0.3 + a, 0)); }
      else { _q.setFromAxisAngle(ax, w * tr); }
      _p.set(x, y, z);
      _c.copy(col0).multiplyScalar(0.8 + 0.4 * H(18)); if (col1) { const k = sstep(0.05, 0.55, dt / life); _c.lerp(col1, k).multiplyScalar(1 + (o.glowK ?? 2.2) * k); }
      const sh = pr.shape;
      chip(_p, _q, s * sh[0] * shrink, s * sh[1] * shrink, s * sh[2] * shrink, _c);
    }
  };

  // SPARKS: hot streaks thrown from pos at t0 (pickaxe on stone, metal on metal). o.n 16, o.speed 7, o.life 0.45, o.color 0xffd27a,
  //   o.hot 0xfff6e0 (the head), o.dir (bias Vector3), o.up 0.55, o.g 9, o.len 0.05 (s of trail), o.w 0.018 (m), o.flash 1 (a 0.1 s glow at pos)
  fx.sparks = (pos, t0, t, o = {}) => {
    const dt = t - t0, life = o.life ?? 0.45; if (dt < 0 || dt > life * 1.6) return;
    const P0 = at(pos), n = o.n ?? 16, sp = o.speed ?? 7, g = o.g ?? 9, len = o.len ?? 0.05, w = o.w ?? 0.018, seed = o.seed ?? 0, upK = o.up ?? 0.55;
    const col = C(o.color ?? 0xffc060), hot = C(o.hot ?? 0xfff3d0);
    for (let k = 0; k < n; k++) {
      const H = j => hash(k * 5.31 + seed * 77.7, j + 40);
      const lk = life * (0.5 + 0.9 * H(1)), u = dt / lk; if (u >= 1) continue;
      const a = H(2) * TAU, el = lerp(-0.1, 1.3, upK) + (H(3) - 0.5) * 1.1, s = sp * (0.4 + 0.9 * H(4));
      let vx = Math.cos(a) * Math.cos(el) * s, vy = Math.sin(el) * s, vz = Math.sin(a) * Math.cos(el) * s;
      if (o.dir) { vx += o.dir.x * sp; vy += o.dir.y * sp; vz += o.dir.z * sp; }
      const pAt = tt => _a.set(P0.x + vx * tt, P0.y + vy * tt - 0.5 * g * tt * tt, P0.z + vz * tt);
      const head = pAt(dt).clone(), tail = pAt(Math.max(0, dt - len));
      const k2 = (1 - u) * (1 - u) * 2.2;
      _c.copy(hot).lerp(col, sstep(0, 0.6, u));
      streak(tail, head, w * (1 - 0.5 * u), _c, k2);
      add.add(head.x, head.y, head.z, w * 5, _c.r, _c.g, _c.b, k2 * 0.6);
    }
    const fl = o.flash ?? 1; if (fl && dt < 0.12) { const k = (1 - dt / 0.12) * fl; add.add(P0.x, P0.y, P0.z, 0.7 * k + 0.2, hot.r, hot.g, hot.b, 1.4 * k); }
  };

  // GLOW: a halo of light at pos (a lamp, a hand that holds light, the Stone). o.size 0.8 (m), o.color, o.k 1 (brightness), o.pulse 0 (Hz)
  fx.glow = (pos, t, o = {}) => {
    const P0 = at(pos), k = (o.k ?? 1) * (o.pulse ? 0.8 + 0.2 * Math.sin(t * TAU * o.pulse) : 1); _c.set(o.color ?? 0xffe2a0);
    add.add(P0.x, P0.y, P0.z, o.size ?? 0.8, _c.r, _c.g, _c.b, k);
  };

  // FLOW: glowing motes travelling from one body to another along an arc (healing light, the Grey drained out of someone, a tool
  //   pulling light out of the Stone). from/to: Vector3 or () => Vector3 (follow a moving hand or chest). Motes leave `from` between
  //   t0 and t0 + o.emit (default 1.2 s) and each takes o.travel (0.9 s). o.n 40, o.arc 0.6 (m lift at mid-path), o.swirl 0.25 (m),
  //   o.color 0xfff0a0, o.color2 0xa8ffcf (at arrival), o.size 0.09, o.halo 1 (glow at the source / receiver), o.width 0.15 (stream width)
  fx.flow = (from, to, t0, t, o = {}) => {
    const emit = o.emit ?? 1.2, tr = o.travel ?? 0.9, dt = t - t0; if (dt < 0 || dt > emit + tr + 0.5) return 0;
    const A = at(from), B = at(to), n = o.n ?? 40, arc = o.arc ?? 0.6, sw = o.swirl ?? 0.25, sz = o.size ?? 0.09, seed = o.seed ?? 0, wid = o.width ?? 0.15;
    const c0 = C(o.color ?? 0xfff0a0), c1 = C(o.color2 ?? 0xb8ffd8);
    _d.subVectors(B, A); const L = _d.length() || 1; const dir = _d.clone().multiplyScalar(1 / L);
    const side = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) > 0.9 ? _z : new THREE.Vector3(0, 1, 0)).normalize(), upv = new THREE.Vector3().crossVectors(side, dir).normalize();
    let arrived = 0;
    for (let k = 0; k < n; k++) {
      const H = j => hash(k * 3.71 + seed * 13.3, j + 60);
      const te = (k / n) * emit + (H(1) - 0.5) * (emit / n), tk = tr * (0.8 + 0.4 * H(2)), u = (dt - te) / tk;
      if (u < 0 || u > 1.15) continue;
      const s = clamp(u), se = s * s * (3 - 2 * s);
      const lift = 4 * s * (1 - s) * arc * (0.7 + 0.6 * H(3));
      const ang = H(4) * TAU + s * TAU * (1.2 + H(5)), rr = (sw * Math.sin(Math.PI * s) + wid * 0.3) * (0.5 + H(6));
      _p.copy(A).addScaledVector(dir, L * se).addScaledVector(upv, lift + Math.sin(ang) * rr).addScaledVector(side, Math.cos(ang) * rr);
      const fade = u > 1 ? 1 - (u - 1) / 0.15 : sstep(0, 0.08, u);
      _c.copy(c0).lerp(c1, se);
      const tw = 0.75 + 0.25 * Math.sin(t * 23 + k * 1.7);
      add.add(_p.x, _p.y, _p.z, sz * (0.7 + 0.6 * H(7)) * (1 + 0.6 * Math.sin(Math.PI * s)), _c.r, _c.g, _c.b, 1.6 * fade * tw);
      // a faint comet tail
      const s2 = clamp(s - 0.05), se2 = s2 * s2 * (3 - 2 * s2);
      _a.copy(A).addScaledVector(dir, L * se2).addScaledVector(upv, 4 * s2 * (1 - s2) * arc * (0.7 + 0.6 * H(3)));
      add.add(_a.x, _a.y, _a.z, sz * 0.6, _c.r, _c.g, _c.b, 0.5 * fade);
      if (u >= 1) arrived++;
    }
    const halo = o.halo ?? 1;
    if (halo) {
      const ks = sstep(0, 0.2, dt) * (1 - sstep(emit, emit + 0.3, dt)), kr = sstep(tr * 0.7, tr + 0.3, dt) * (1 - sstep(emit + tr, emit + tr + 0.5, dt));
      add.add(A.x, A.y, A.z, 0.55 * halo, c0.r, c0.g, c0.b, 0.9 * ks);
      add.add(B.x, B.y, B.z, (0.7 + 0.15 * Math.sin(t * 9)) * halo, c1.r, c1.g, c1.b, 1.0 * kr);
    }
    return clamp((dt - tr) / emit); // 0..1 how much has arrived (drive the receiver's healing / crust clear with it)
  };

  // EMBERS: continuous rising sparks in a box (fire, a forge, the climax). box: { min: Vector3, max: Vector3 }. o.n 60, o.rise 1.2 m/s,
  //   o.life 2.2 s, o.size 0.05, o.color 0xff8a30, o.hot 0xffd890, o.drift 0.4, o.k 1
  fx.embers = (box, t, o = {}) => {
    const n = o.n ?? 60, rise = o.rise ?? 1.2, life = o.life ?? 2.2, sz = o.size ?? 0.05, dr = o.drift ?? 0.4, seed = o.seed ?? 0, kk = o.k ?? 1;
    const col = C(o.color ?? 0xff8a30), hot = C(o.hot ?? 0xffd890), mn = box.min, mx = box.max;
    for (let k = 0; k < n; k++) {
      const lk = life * (0.6 + 0.8 * hash(k + seed * 17, 81)), ph = hash(k + seed * 17, 82) * lk, cyc = Math.floor((t + ph) / lk), u = ((t + ph) / lk) - cyc;
      const H = j => hash(k * 1.37 + cyc * 7.77 + seed * 17, j + 83);
      const x = lerp(mn.x, mx.x, H(1)) + Math.sin(t * (1.3 + H(4)) + H(5) * 6) * dr * u, z = lerp(mn.z, mx.z, H(2)) + Math.cos(t * (1.1 + H(6)) + H(7) * 6) * dr * u;
      const y = lerp(mn.y, mn.y + (mx.y - mn.y) * 0.3, H(3)) + rise * u * lk * (0.6 + 0.6 * H(8));
      if (y > mx.y) continue;
      const a = sstep(0, 0.1, u) * (1 - u) * (0.7 + 0.3 * Math.sin(t * 17 + k)) * kk;
      _c.copy(hot).lerp(col, u);
      add.add(x, y, z, sz * (0.6 + 0.8 * H(9)), _c.r, _c.g, _c.b, 1.5 * a);
    }
  };

  // MOTES: slow floating specks of light (dust in a sunbeam, magic in the air near the Stone). box, o.n 50, o.size 0.035, o.color, o.k 0.8
  fx.motes = (box, t, o = {}) => {
    const n = o.n ?? 50, sz = o.size ?? 0.035, seed = o.seed ?? 0, kk = o.k ?? 0.8; _c.set(o.color ?? 0xfff2cc);
    const mn = box.min, mx = box.max, sp = o.speed ?? 0.12;
    for (let k = 0; k < n; k++) {
      const H = j => hash(k * 2.17 + seed * 9.1, j + 120);
      const x = mn.x + (mx.x - mn.x) * ((H(1) + Math.sin(t * sp * (0.6 + H(4)) + H(5) * 6) * 0.06 + 1) % 1);
      const y = mn.y + (mx.y - mn.y) * ((H(2) + t * sp * 0.15 * (H(6) - 0.3) + 10) % 1);
      const z = mn.z + (mx.z - mn.z) * ((H(3) + Math.cos(t * sp * (0.5 + H(7)) + H(8) * 6) * 0.06 + 1) % 1);
      const a = kk * (0.4 + 0.6 * Math.max(0, Math.sin(t * (0.8 + H(9) * 1.5) + H(10) * 6)));
      add.add(x, y, z, sz * (0.6 + 0.8 * H(11)), _c.r, _c.g, _c.b, a);
    }
  };

  // WAVE: the climax spectacle. A wall of light expands from origin at o.speed m/s (default 14) from t0; behind its front a band glows on
  //   the ground and motes rise from it; ahead of it nothing changes. Returns the current radius (0 before t0) so the shot can clear the
  //   crust with it: townGrey.set({ clear: [origin, fx.wave(...)] }). o.height 9, o.maxR 120, o.color 0xffe7a8, o.k 1, o.motes 260,
  //   o.band 1.6 (m, ring width), o.rays 40 (vertical light streaks on the wall), o.ease: 0 = constant speed (default; refs use linear)
  fx.wave = (origin, t0, t, o = {}) => {
    const dt = t - t0; if (dt <= 0) return 0;
    const O = at(origin), sp = o.speed ?? 14, maxR = o.maxR ?? 120, R = Math.min(maxR, sp * dt), hgt = o.height ?? 9, kk = (o.k ?? 1) * (1 - sstep(maxR * 0.85, maxR, R));
    if (kk <= 0) return R;
    const col = C(o.color ?? 0xffe7a8);
    wall.visible = true; wall.position.set(O.x, O.y, O.z); wall.scale.set(R, hgt, R); wallMat.uniforms.uCol.value.copy(col); wallMat.uniforms.uI.value = 0.42 * kk;
    ring.visible = true; ring.position.set(O.x, O.y + 0.03, O.z); const ext = R + 6; ring.scale.set(ext, 1, ext);
    ringMat.uniforms.uR.value = R / ext * 1; ringMat.uniforms.uW.value = (o.band ?? 1.6) / ext; ringMat.uniforms.uTrail.value = 8 / ext; ringMat.uniforms.uI.value = (o.ringK ?? 0.3) * kk; ringMat.uniforms.uCol.value.copy(col);
    // rising motes released when the front passed them
    const nm = o.motes ?? 260, seed = o.seed ?? 0;
    for (let k = 0; k < nm; k++) {
      const H = j => hash(k * 1.91 + seed * 5.3, j + 150);
      const rk = Math.sqrt(H(1)) * maxR, te = rk / sp, age = dt - te, lf = 1.6 + 1.6 * H(2); if (age < 0 || age > lf) continue;
      const a = H(3) * TAU, u = age / lf;
      const x = O.x + Math.cos(a) * rk + Math.sin(age * 2 + k) * 0.2, z = O.z + Math.sin(a) * rk + Math.cos(age * 1.7 + k) * 0.2, y = O.y + 0.2 + age * (1.2 + 1.8 * H(4));
      add.add(x, y, z, 0.07 + 0.09 * H(5), col.r, col.g, col.b, 1.6 * (1 - u) * sstep(0, 0.1, age) * kk);
    }
    // light streaks shooting up the wall
    const nr = o.rays ?? 40;
    for (let k = 0; k < nr; k++) {
      const H = j => hash(k * 4.4 + seed, j + 170); const a = H(1) * TAU + dt * 0.05, ph = ((dt * (0.8 + H(2)) + H(3)) % 1);
      _a.set(O.x + Math.cos(a) * R, O.y + ph * hgt * 0.8, O.z + Math.sin(a) * R); _b.copy(_a); _b.y += 0.8 + 1.5 * H(4);
      streak(_a, _b, 0.05, col, 0.9 * (1 - ph) * kk);
    }
    return R;
  };

  // PEEL: flakes come off the surface of an object (a character's stone skin breaking off as the light passes, a crust peeling off a
  //   wall). They are sampled on the bounding boxes of the meshes under obj, flutter off with o.wind and turn into light (o.to).
  //   o.n 40, o.dur 0.8 (s over which flakes detach), o.kind 'flake', o.color 0x8d8b86, o.to 0xffe7a8, o.life 1.6, o.wind Vector3(0,1.2,0)
  fx.peel = (obj, t0, t, o = {}) => {
    const dt = t - t0, dur = o.dur ?? 0.8, life = o.life ?? 1.6; if (dt < 0 || dt > dur + life + 0.5) return;
    if (!obj.userData.fxSurf) { const L = []; obj.traverse(m => { if (m.isMesh && m.geometry) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); L.push(m); } }); obj.userData.fxSurf = L; }
    const L = obj.userData.fxSurf; if (!L.length) return; obj.updateMatrixWorld(true);
    const n = o.n ?? 40, seed = o.seed ?? 0, wind = o.wind || new THREE.Vector3(0, 1.2, 0);
    const col = C(o.color ?? 0x8d8b86), to = C(o.to ?? 0xffe7a8);
    for (let k = 0; k < n; k++) {
      const H = j => hash(k * 6.1 + seed * 3.3, j + 200);
      const m = L[Math.floor(H(1) * L.length) % L.length], bb = m.geometry.boundingBox, face = Math.floor(H(2) * 6);
      _p.set(lerp(bb.min.x, bb.max.x, H(3)), lerp(bb.min.y, bb.max.y, H(4)), lerp(bb.min.z, bb.max.z, H(5)));
      const ax = face >> 1; _p.setComponent(ax, face & 1 ? bb.max.getComponent(ax) : bb.min.getComponent(ax));
      _p.applyMatrix4(m.matrixWorld);
      const tk = t0 + (o.order === 'up' ? H(4) : H(6)) * dur;
      fx.chips(_p.clone(), tk, t, { kind: o.kind || 'flake', n: 1, seed: seed * 1000 + k, color: col, to, life, fade: 0.35, wind, speed: 0.8, size: o.size, ground: o.ground ?? -1e9, jitter: 0 });
      const age = t - tk; if (age > life * 0.5 && age < life + 0.3) add.add(_p.x + wind.x * age, _p.y + wind.y * age * 0.8, _p.z + wind.z * age, 0.12, to.r, to.g, to.b, 0.9 * sstep(life * 0.5, life, age) * (1 - sstep(life, life + 0.3, age)));
    }
  };

  // ---------------------------------------------------------------------------------------------------------------
  // CRUST GROUPS. One group = one shared field (the uniforms). Patch any number of objects into it (their materials are patched in
  // place: clone shared materials first if only one object should get it, o.clone). The field is in world space: houses, the ground,
  // a wall and the people standing on it can share one creeping front.
  //   const grey = fx.crustGroup('town', { stone: 0x8e8c88, edge: 0xffa060, scale: 1.4, jag: 0.6, width: 0.12 });
  //   grey.add(houseGroup); grey.add(groundMesh);
  //   per frame: grey.set({ src: [[origin, radius], ...up to 4], level: y | null, clear: [origin, radius] | null, amt: 1 })
  // ---------------------------------------------------------------------------------------------------------------
  fx.crustGroup = (name, o = {}) => {
    const U = {
      fxSrc: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, -1)) }, fxClr: { value: new THREE.Vector4(0, 0, 0, -1) }, fxLvl: { value: new THREE.Vector2(0, 0) },
      fxPar: { value: new THREE.Vector4(o.scale ?? 1.4, o.jag ?? 0.5, o.width ?? 0.1, o.crack ?? 0.55) },
      fxStone: { value: C(o.stone ?? 0x85888c).clone() }, fxEdge: { value: C(o.edge ?? 0xff9a50).clone().multiplyScalar(o.edgeK ?? 1.4) },
      fxClrEdge: { value: C(o.clearEdge ?? 0xffe0a0).clone().multiplyScalar(o.clearK ?? 2.2) },
      fxGlow: { value: new THREE.Vector3(o.glow ?? 1, o.clearGlow ?? 1, o.keep ?? 0.6) }, fxAmt: { value: 0 }, fxTime: { value: 0 } };
    const G = { name, U, persist: !!o.persist, mats: new Set(),
      add(obj, ao = {}) {
        const one = m => { if (!m || !m.isMaterial) return m; let mm = m; if (ao.clone) { mm = m.clone(); } if (patchMaterial(mm, U)) G.mats.add(mm); return mm; };
        obj.traverse(n => { if (!n.isMesh || n === chipMesh || n === strMesh) return; if (Array.isArray(n.material)) n.material = n.material.map(one); else n.material = one(n.material); });
        return G; },
      off() { U.fxAmt.value = 0; for (const v of U.fxSrc.value) v.w = -1; U.fxClr.value.w = -1; U.fxLvl.value.x = 0; },
      set(s = {}) {
        G.off(); U.fxAmt.value = s.amt ?? 1;
        (s.src || []).slice(0, 4).forEach(([p, r], i) => { const P = at(p); U.fxSrc.value[i].set(P.x, P.y, P.z, Math.max(0, r)); });
        if (s.level != null) U.fxLvl.value.set(1, s.level);
        if (s.clear) { const P = at(s.clear[0]); U.fxClr.value.set(P.x, P.y, P.z, Math.max(0, s.clear[1])); }
        if (s.jag != null) U.fxPar.value.y = s.jag; if (s.width != null) U.fxPar.value.z = s.width;
        if (s.glow != null) U.fxGlow.value.x = s.glow; if (s.clearGlow != null) U.fxGlow.value.y = s.clearGlow;
        return G; },
    };
    fx.groups.push(G); return G;
  };

  // STONE (turn to stone): a character (or any object) turns to stone from the feet up as u goes 0 -> 1, the stone edge crackling.
  // Uses its own crust group, made at the first call and cached on the object. u 1 = a full statue. Reverse it with a clear sphere
  // (o.clear = [origin, radius], e.g. the light wave) or simply by lowering u (the stone melts down: use fx.peel for flakes).
  //   o.from 'feet' (default) | 'head' (top down) | Vector3 (radial from a touched point, o.radius scaled by u)
  //   o.stone, o.edge, o.jag 0.08, o.width 0.05, o.scale 6 (stone grain per m: small bodies want a fine grain), o.keep 0.7 (face shows through)
  fx.stone = (obj, u, o = {}) => {
    let G = obj.userData.fxStone;
    if (!G) { G = obj.userData.fxStone = fx.crustGroup('stone:' + (obj.name || obj.uuid), { scale: o.scale ?? 3.5, jag: o.jag ?? 0.08, width: o.width ?? 0.05, stone: o.stone ?? 0x95989b, edge: o.edge ?? 0xff8a40, keep: o.keep ?? 0.7, crack: o.crack ?? 0.38, edgeK: o.edgeK ?? 1.6 }); G.add(obj); }
    if (u <= 0 && !o.clear) { G.off(); return G; }
    obj.updateMatrixWorld(true);
    const bb = (o.box || (obj.userData.fxBox ||= new THREE.Box3())).setFromObject(obj, false);
    const jag = G.U.fxPar.value.y, y0 = bb.min.y - jag - 0.05, y1 = bb.max.y + jag + 0.05;
    if (o.from && o.from.isVector3) { const r = bb.getSize(_d).length() * 1.1 * u; G.set({ src: [[o.from, r]], clear: o.clear, amt: 1 }); }
    else if (o.from === 'head') { // top down: a sphere far above, its surface sinking through the body
      const c = bb.getCenter(_d).clone(); const big = 50; c.y = y1 + big; G.set({ src: [[c, big + (y1 - y0) * u]], clear: o.clear, amt: 1 }); }
    else G.set({ level: lerp(y0, y1, u), clear: o.clear, amt: 1 });
    return G;
  };

  // ---------------------------------------------------------------------------------------------------------------
  // PRESETS (what the story beats call)
  // pickaxe hit on stone: chips + sparks + a little dust, aimed back toward the swinger (o.dir)
  fx.hit = (pos, t0, t, o = {}) => {
    fx.chips(pos, t0, t, { kind: 'stone', n: o.n ?? 14, speed: 3.6, up: 0.6, dir: o.dir, seed: o.seed ?? 0, ground: o.ground, color: o.color, size: o.size ?? 0.13, life: o.life ?? 2.5 });
    fx.sparks(pos, t0, t, { n: o.sparks ?? 12, dir: o.dir, seed: o.seed ?? 0, speed: 6 });
    fx.dust(pos, t0, t, { n: 8, spread: 0.45, ring: 0, rise: 0.35, color: o.dustColor ?? 0xa9a59c, size: 0.35, life: 1.0, seed: o.seed ?? 0, dir: o.dir ? o.dir.clone().multiplyScalar(0.6) : undefined });
  };
  // landing / body hitting the ground: a flat dust ring (o.big 1 = a kid; 2-3 = a heavy fall or a statue toppling)
  fx.land = (pos, t0, t, o = {}) => {
    const b = o.big ?? 1; fx.dust(pos, t0, t, { n: Math.round(14 + 8 * b), spread: 0.7 * b, ring: 1, rise: 0.35 * b, size: 0.45 * Math.sqrt(b), life: 1.1 + 0.3 * b, color: o.color, seed: o.seed ?? 0 });
    if (o.chips) fx.chips(pos, t0, t, { kind: 'stone', n: o.chips, speed: 1.8 * b, up: 0.8, size: 0.05, seed: o.seed ?? 0, ground: (o.ground ?? at(pos).y) });
  };
  // a crust crack: the Grey reaching a new spot (a short crackle of sparks low on the ground + grey dust)
  fx.creak = (pos, t0, t, o = {}) => {
    fx.sparks(pos, t0, t, { n: 6, speed: 1.6, up: 0.3, color: o.edge ?? 0xff8a40, hot: 0xffd0a0, life: 0.35, flash: 0.4, seed: o.seed ?? 0, w: 0.012 });
    fx.dust(pos, t0, t, { n: 6, spread: 0.35, ring: 1, rise: 0.2, color: 0x8e8c88, size: 0.3, life: 0.9, seed: o.seed ?? 0 });
  };

  fx.dispose = () => { for (const o of [soft.obj, add.obj, chipMesh, strMesh, wall, ring]) { parent.remove(o); o.geometry.dispose(); o.material.dispose(); } };
  return fx;
}
