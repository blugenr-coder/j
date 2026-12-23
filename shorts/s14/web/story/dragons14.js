// s14 "Never Climb the Mountain": THE TWO DRAGONS, models part r2 (web/story/dragons14.js). It replaces the design blockout
// m14/dragon14.js and keeps its API: makeDragon(E, who) -> { g, J, pose, palm, back, mouth, S, H, who, mat } (a superset).
//
// three.js parts animated in code (pure functions of the pose options; every joint, every swept surface and every fx sprite is
// set from scratch on each call, nothing is carried from frame to frame). The look: chunky, rounded, Roblox-friendly toy
// dragons that sit next to the R6 cast: smooth super-ellipsoid body parts with baked vertex colour (belly plates with grooves,
// darker undersides, a faint hand-painted mottle), ONE continuous swept neck and tail (no bead chain), curved ivory claws and
// horns, subdivided scalloped wing membranes with a billow, big cute eyes with lids, and a soft rim light so they read at night.
//
//   makeDragon(E, 'dad')  THE HUGE RED DRAGON (Dad). Head top 12.6 u standing (R6 Dad 2.7). NO EYEBROWS: bald, singed pink brow
//                         ridges with soot. A white FLOUR patch (+ dust puffs) on the cream chest. Big ivory claws, curled horns,
//                         a long neck, big hands (the cupped claw holds Mia).
//   makeDragon(E, 'dan')  THE SMALL BLUE DRAGON (Daniel). Head top 5.3 u. Sky blue, HOODIE-BLUE belly with a kangaroo pocket and
//                         a hood collar with two drawstrings, dark RINGS AROUND THE EYES LIKE GLASSES (+ a bridge), dark eyebrow
//                         tufts (brows: 0 after the lava), nub horns, bigger eyes, bigger wings (he carries Mia).
//   The SIZE IS FIXED per character (never rescale d.g; the root scale is set by pose() every call: only the transformation's
//   pop uses o.pop, inside the flash).
//
// Placement: d.g.visible = true; d.g.position = the feet (standing; in flight the hips are d.hipY above it); d.g.rotation.y =
// heading (0 = facing +Z). For a fly path use DR.flyAlong(d, curve, u, t, o) (sets position, heading, pitch and bank).
//
// d.pose(o): o = {
//   t        seconds (breathing, blinks, sway, flap when hover)       breathe 0..1 (default 1)
//   gulp     0..1 one swallow: a glowing lava bulge runs from the jaw down the whole neck into the chest (the belly then glows)
//   gulps    { rate, n, t0 } repeated swallows (gulp = frac((t - t0) * rate), n of them)
//   dip      0..1 neck bent down / forward to drink (crater, river), jaw open at the bottom
//   roar     0..1 jaw wide, neck up and forward, arms out, wings half open     jaw 0..1 extra jaw (talking: "Got you, peanut")
//   wing     0 folded .. 1 spread      flap  phase in radians (undefined = no flap)   flapAmp (default 1)
//   hover    0..1 upright hovering: legs dangle, wings spread + flapping (flap = t * 5 if not given), a bob
//   fly      0..1 the body horizontal (legs trail, tail straight)     dive 0..1 (with fly) nose down, wings swept back
//   clawR / clawL { reach 0..1 (arm forward), up 0..1 (palm turned up, level: the cupped claw), close 0..1, lift 0..1 (raise the
//            claw toward the face) }
//   twist    torso yaw (radians, the spin before the catch)       look [yaw, pitch] head (radians)
//   brows    0..1 (Daniel's tufts; 0 = burnt off)     glow 0..1 throat / belly inner lava glow     smoke 0..1 nostril smoke
//   spicy    0..1 eyes squeezed, cheeks red, tongue out, steam    squint 0..1     blink false to stop blinking
//   sil      0..1 silhouette (black, for the backlit rim shot)     pop  root scale factor (transformation only, default 1)
// }
// Handles: d.palm('R'|'L') -> { p, q, up } the palm socket (world; up = the palm normal), d.back() -> { p, q, up, fwd } the rider's
// seat on the shoulders, d.mouth() world point, d.headPt() head centre, d.chestPt() the flour patch / chest front, d.H head top.
//
// makeDragons(E, { parent, home }) -> DR = { dad, dan, holdMia, rideMia, flyAlong, transform, sneeze, catchOpts, fx }:
//   DR.holdMia(d, id, t, o)   the R6 child seated in d's right palm (the palm up, its fingers pointing across the body), facing
//                             outward, the curled fingers + thumb round her back like a chair (o.face, o.side, o.look, o.yaw). Returns the contact report.
//   DR.rideMia(d, id, t, o)   the R6 child astride d's shoulders, hands on the neck (o.wave: one arm waving).
//   DR.catchOpts(k, t)        the catch beat as clawR / twist / look for k 0..1 (reach, palm up, close by ~0.6).
//   DR.sneeze(k, { id, fire }) the human sneeze: head snap + a smoke puff (fire: a fire puff) from the nose.
//   DR.transform(k, { id, p, ry, t }) Daniel's TRANSFORMATION (k 0..1): 0-0.16 sneeze -> fire puff; 0.16-0.42 hands glow; 0.42-0.72
//                             wings sprout from his back, he grows; 0.72-0.82 the flash + a ring of light (covers the swap);
//                             >= 0.8 the blue dragon stands there (pop 0.86 -> 1). Pure function of k.
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const DRAGON_H = { dad: 12.6, dan: 5.3 };

const SPEC = {
  dad: { body: 0xc72b22, dark: 0x8f1a16, belly: 0xf3cb8b, bellyDark: 0xc9925a, wing: 0xe8693a, wingDark: 0xa83a22, bone: 0x8a1b16,
    claw: 0xf6ecd6, horn: 0xf3e4c4, hornDark: 0xc7ae84, iris: 0xffc21e, spike: 0xf3a33c, brow: 0xe8796a, rim: 0xff8a6a,
    neckN: 4, neckL: 0.4, neckR: 0.54, headK: 1.18, eyeR: 0.22, hand: 1.3, wingK: 1.0, horns: 'big', flour: true, tailN: 7 },
  dan: { body: 0x56a6ee, dark: 0x2f73c4, belly: 0x2c5fc9, bellyDark: 0x1f479c, wing: 0x8ed0ff, wingDark: 0x3d86d6, bone: 0x2a5eb0,
    claw: 0xf4f6f2, horn: 0xeaf4ff, hornDark: 0xb7cbe4, iris: 0x7a4a22, spike: 0xa6dcff, brow: 0x23243a, rim: 0x9fd4ff,
    neckN: 3, neckL: 0.36, neckR: 0.46, headK: 1.36, eyeR: 0.24, hand: 1.0, wingK: 1.45, horns: 'nub', rings: true, hood: true, brows: true, tailN: 6 },
};

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
const ss = (a, b, x) => sm((x - a) / (b - a));
const hsh = (x, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

// -------------------------------------------------------------------------------------------------------- shared shader patch
// every dragon material: + aGlow (vertex) * uGlow (lava glowing through: throat bulge, belly), + a soft fresnel rim (reads at
// night), + uSil (silhouette). Materials without the aGlow attribute read 0.
export const KNEE = { value: { x: 0.22, y: 0.22, isVector2: true } };   // (review14_2) the lit-part soft knee: start, width (linear, pre-exposure)
function patchMat(m, U, glowU) {
  m.userData.r8desat = 1;          // the dragons are cast, not world: sets.js desatWorld() skips them
  m.userData.uGlow = glowU || { value: 0 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uSil: U.uSil, uRim: U.uRim, uRimC: U.uRimC, uGlowC: U.uGlowC, uGlow: m.userData.uGlow, uKnee: KNEE });
    sh.vertexShader = 'attribute float aGlow;\nvarying float vGlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vGlow = aGlow;');
    sh.fragmentShader = 'uniform float uSil;\nuniform vec2 uKnee;\nuniform float uRim;\nuniform float uGlow;\nuniform vec3 uRimC;\nuniform vec3 uGlowC;\nvarying float vGlow;\n' + sh.fragmentShader
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += uGlowC * vGlow * uGlow;
  { float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))); totalEmissiveRadiance += uRimC * uRim * pow(fr, 2.6); }`)
      // (review14_2) a hue-preserving soft knee on the LIT part (not the emissive glow / rim): next to the crater's point lights
      // (inside the pool, where Dad stands) the red went salmon-pink and blew out; this keeps the red red under any light.
      .replace('#include <opaque_fragment>', `{ vec3 lit = max(outgoingLight - totalEmissiveRadiance, vec3(0.0)); float mx = max(lit.r, max(lit.g, lit.b));
    if (mx > uKnee.x) { float c = uKnee.x + (mx - uKnee.x) / (1.0 + (mx - uKnee.x) / uKnee.y); outgoingLight = lit * (c / mx) + totalEmissiveRadiance; } }
  #include <opaque_fragment>`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.018, 0.014, 0.024), uSil);');
  };
  m.customProgramCacheKey = () => 'dragon14r2';
  return m;
}

// -------------------------------------------------------------------------------------------------------- geometry builders
function geoKit(THREE, v3) {
  const C = new THREE.Color();
  // a smooth super-ellipsoid (e < 1 = chunkier), optional warp(p) and colour fn(p, n) -> THREE.Color, glow fn(p, n) -> 0..1
  function blob(rx, ry, rz, o = {}) {
    let g = new THREE.SphereGeometry(1, o.ws || 36, o.hs || 26); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g);
    const e = o.e ?? 0.8, pos = g.attributes.position, f = c => Math.sign(c) * Math.pow(Math.abs(c), e), p = v3(0, 0, 0);
    for (let i = 0; i < pos.count; i++) { p.set(f(pos.getX(i)) * rx, f(pos.getY(i)) * ry, f(pos.getZ(i)) * rz); if (o.warp) o.warp(p, rx, ry, rz); pos.setXYZ(i, p.x, p.y, p.z); }
    g.computeVertexNormals(); paint(g, o.col || (() => C.set(0xffffff)), o.glow, o.mottle ?? 0.05, o.ao ?? 0.22, ry); return g;
  }
  // vertex colour (+ a hashed mottle and a baked under-shadow) and the aGlow attribute
  function paint(g, col, glow, mottle = 0.05, ao = 0.22, ry = 1) {
    const pos = g.attributes.position, nrm = g.attributes.normal, n = pos.count, cs = new Float32Array(n * 3), gs = new Float32Array(n);
    const p = v3(0, 0, 0), q = v3(0, 0, 0);
    for (let i = 0; i < n; i++) { p.fromBufferAttribute(pos, i); q.fromBufferAttribute(nrm, i);
      const c = col(p, q).clone(); const m = 1 + mottle * (hsh(Math.round(p.x * 9), Math.round(p.y * 9), Math.round(p.z * 9)) - 0.5) * 2;
      const a = 1 - ao * ss(0.1, 1, -q.y) - 0.06 * ss(0, 1, -p.y / ry);
      cs[i * 3] = c.r * m * a; cs[i * 3 + 1] = c.g * m * a; cs[i * 3 + 2] = c.b * m * a; gs[i] = glow ? glow(p, q) : 0; }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); g.setAttribute('aGlow', new THREE.BufferAttribute(gs, 1)); return g;
  }
  // a swept tube along points (rings x segs), radius / colour / glow per (u, around): updated in place every pose
  function sweep(rings, segs, o = {}) {
    const g = new THREE.BufferGeometry(), n = rings * (segs + 1);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(n), 1));
    const idx = [];
    for (let r = 0; r < rings - 1; r++) for (let s = 0; s < segs; s++) { const a = r * (segs + 1) + s, b = a + segs + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    if (o.capEnd) { /* the last ring collapses to a point by radius 0 */ }
    g.setIndex(idx);
    const curve = new THREE.CatmullRomCurve3([v3(0, 0, 0), v3(0, 1, 0)], false, 'centripetal');
    const c = v3(0, 0, 0), T = v3(0, 0, 0), sd = v3(0, 0, 0), vn = v3(0, 0, 0), d = v3(0, 0, 0), nn = v3(0, 0, 0), col = new THREE.Color();
    // pts: Vector3[], sides: Vector3[] (the left-right axis at each point), rad(u) -> [rSide, rVentral], paintFn(u, ventralDot, out)
    g.userData.update = (pts, sides, rad, paintFn, glowFn, flip = false) => {
      curve.points = pts; const P = g.attributes.position, N = g.attributes.normal, CO = g.attributes.color, GL = g.attributes.aGlow, m = pts.length - 1;
      for (let r = 0; r < rings; r++) { const u = r / (rings - 1);
        curve.getPoint(u, c); const u0 = Math.max(0, u - 0.01), u1 = Math.min(1, u + 0.01); T.copy(curve.getPoint(u1)).sub(curve.getPoint(u0)).normalize();
        const fi = u * m, i0 = Math.min(m - 1, Math.floor(fi)), f = fi - i0; sd.copy(sides[i0]).lerp(sides[i0 + 1], f);
        sd.addScaledVector(T, -sd.dot(T)).normalize(); vn.crossVectors(sd, T); if (flip) vn.negate();
        const [ra, rb] = rad(u), gw = glowFn ? glowFn(u) : 0;
        for (let s = 0; s <= segs; s++) { const a = -Math.PI / 2 + s / segs * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = r * (segs + 1) + s;
          d.copy(sd).multiplyScalar(ca * ra).addScaledVector(vn, sa * rb); P.setXYZ(k, c.x + d.x, c.y + d.y, c.z + d.z);
          nn.copy(sd).multiplyScalar(ca / Math.max(ra, 1e-3)).addScaledVector(vn, sa / Math.max(rb, 1e-3)).normalize(); N.setXYZ(k, nn.x, nn.y, nn.z);
          paintFn(u, sa, col, ca); CO.setXYZ(k, col.r, col.g, col.b); GL.setX(k, gw * (0.55 + 0.45 * ss(-0.3, 0.8, sa))); } }
      P.needsUpdate = N.needsUpdate = CO.needsUpdate = GL.needsUpdate = true; g.computeBoundingSphere();
    };
    return g;
  }
  // a static tapered curved horn / claw: pts along, radius r0 -> r1, solid colour (the tip closes)
  function horn(pts, r0, r1, o = {}) {
    const rings = o.rings || 14, segs = o.segs || 12, g = sweep(rings, segs), sides = pts.map(() => o.side || v3(1, 0, 0));
    const c0 = new THREE.Color(o.c0 ?? 0xffffff), c1 = new THREE.Color(o.c1 ?? o.c0 ?? 0xffffff);
    g.userData.update(pts, sides, u => { const r = r0 + (r1 - r0) * Math.pow(u, o.pow || 1); return [r, r]; },
      (u, sa, out) => { out.copy(c0).lerp(c1, u); if (o.rings2) { const k = Math.abs(Math.sin(u * Math.PI * o.rings2)); out.multiplyScalar(0.86 + 0.14 * k); } });
    return g;
  }
  return { blob, paint, sweep, horn };
}

// radial-gradient sprite textures (fire, smoke, glow, ring)
function texKit(THREE) {
  const cache = {};
  const radial = (key, stops) => { if (cache[key]) return cache[key];
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [o, s] of stops) gr.addColorStop(o, s); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (cache[key] = t); };
  const puff = key => { if (cache[key]) return cache[key];   // a lumpy smoke puff (several overlapping soft discs, fixed seed)
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 26 : 0, cx = 64 + Math.cos(a) * r * 0.8, cy = 64 + Math.sin(a) * r * 0.7, R = i ? 30 : 40;
      const gr = x.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (cache[key] = t); };
  return {
    fire: () => radial('fire', [[0, 'rgba(255,236,150,1)'], [0.2, 'rgba(255,170,50,0.9)'], [0.5, 'rgba(240,80,15,0.55)'], [1, 'rgba(200,30,5,0)']]),
    glow: () => radial('glow', [[0, 'rgba(255,240,200,1)'], [0.3, 'rgba(255,190,90,0.6)'], [1, 'rgba(255,120,40,0)']]),
    white: () => radial('white', [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,250,235,0.85)'], [1, 'rgba(255,240,220,0)']]),
    blue: () => radial('blue', [[0, 'rgba(235,250,255,1)'], [0.35, 'rgba(150,210,255,0.7)'], [1, 'rgba(80,150,255,0)']]),
    smoke: () => puff('smoke'),
  };
}

// ======================================================================================================== ONE DRAGON
export function makeDragon(E, who = 'dad') {
  const { THREE, v3 } = E;
  const C = SPEC[who], K = geoKit(THREE, v3), TX = texKit(THREE);
  const col = h => new THREE.Color(h);
  const cBody = col(C.body), cDark = col(C.dark), cBelly = col(C.belly), cBellyD = col(C.bellyDark);
  const U = { uSil: { value: 0 }, uRim: { value: 0.22 }, uRimC: { value: col(C.rim) }, uGlowC: { value: new THREE.Color(1.0, 0.42, 0.08).multiplyScalar(1.6) } };
  const STD = (o) => patchMat(new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0, ...o }), U);
  const mat = {
    skin: STD({ color: 0xffffff, vertexColors: true }),
    neck: patchMat(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.55 }), U, { value: 1 }),
    tail: STD({ color: 0xffffff, vertexColors: true }),
    wing: STD({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, roughness: 0.7, emissive: new THREE.Color(C.wing).multiplyScalar(0.07) }),
    bone: STD({ color: C.bone, roughness: 0.6 }),
    claw: STD({ color: C.claw, roughness: 0.38 }),
    horn: STD({ color: 0xffffff, vertexColors: true, roughness: 0.42 }),
    spike: STD({ color: C.spike, roughness: 0.5 }),
    eyeW: STD({ color: 0xffffff, roughness: 0.25 }),
    iris: STD({ color: C.iris, roughness: 0.25, emissive: C.iris, emissiveIntensity: who === 'dad' ? 0.22 : 0.05 }),
    pupil: STD({ color: 0x120e16, roughness: 0.15 }),
    hl: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouth: STD({ color: 0x5c1620, roughness: 0.8, emissive: 0xff4a10, emissiveIntensity: 0 }),
    tongue: STD({ color: 0xe0606e, roughness: 0.5 }),
    tooth: STD({ color: 0xfffaf0, roughness: 0.35 }),
    ring: STD({ color: 0x1b1f2e, roughness: 0.35 }),
    brow: STD({ color: C.brow, roughness: 0.85 }),
    nostril: STD({ color: 0x2a0c10, roughness: 0.9 }),
    flour: STD({ color: 0xfdfcf6, roughness: 1 }),
    string: STD({ color: 0xf3f3ee, roughness: 0.7 }),
    cheek: new THREE.MeshBasicMaterial({ color: 0xff4f5a, transparent: true, opacity: 0, depthWrite: false }),
  };
  mat.body = mat.skin;   // (blockout name)
  const g = new THREE.Group(); g.name = 'Dragon_' + who;
  const root = new THREE.Group(); g.add(root);
  const J = {};
  const grp = (name, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.name = name; o.position.set(x, y, z); parent.add(o); J[name] = o; return o; };
  const add = (geo, m, parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, name) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
    o.castShadow = true; o.receiveShadow = true; if (name) o.name = name; parent.add(o); return o; };
  // colour functions
  const bodyCol = (p, n) => C.__c.copy(cBody).lerp(cDark, 0.35 * ss(0.2, 1, -n.y));
  C.__c = new THREE.Color();
  const solid = h => { const c = col(h); return () => c; };
  // the belly plates: front (n.z) region in belly colour, horizontal grooves every `ph` in y
  const bellyCol = (cx, w, ph, y0, front = 0.42) => (p, n) => { const out = bodyCol(p, n).clone();
    const f = ss(front - 0.12, front + 0.12, n.z) * ss(w + 0.08, w - 0.08, Math.abs(p.x - cx));
    if (f > 0) { const gr = Math.pow(Math.abs(Math.cos(Math.PI * (p.y - y0) / ph)), 14); out.lerp(C.__b.copy(cBelly).lerp(cBellyD, 0.65 * gr), f); }
    return out; };
  C.__b = new THREE.Color();

  // ---------------------------------------------------------------- body: hips (legs, tail) -> torso -> chest (arms, wings, neck)
  const body = grp('body', root, 0, 1.3, 0);              // the pivot of fly / dive (at the hips; y set by the foot fit below)
  const hips = grp('hips', body, 0, 0, 0);
  add(K.blob(0.84, 0.7, 0.74, { e: 0.78, warp: p => { p.x *= 1 + 0.12 * ss(0.3, -0.7, p.y / 0.7); p.z += 0.08 * ss(0.2, -0.8, p.y / 0.7) * Math.sign(p.z + 0.4); },
    col: bellyCol(0, 0.5, 0.3, 0.0, 0.5), glow: (p, n) => 0.7 * ss(0.3, 0.7, n.z) * ss(0.6, 0.2, Math.abs(p.x)) }), mat.skin, hips, 0, 0, -0.02);
  // legs: thigh (a big drumstick blob), shin, foot with 3 toes + hooked claws
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
    const th = grp('thigh' + k, hips, 0.6 * s, -0.08, 0.06);
    add(K.blob(0.44, 0.58, 0.54, { e: 0.8, col: bodyCol }), mat.skin, th, 0.06 * s, -0.24, 0.1, -0.2, 0, 0.1 * s);
    const sh = grp('shin' + k, th, 0.05 * s, -0.66, 0.16);
    add(K.blob(0.25, 0.36, 0.27, { e: 0.85, col: bodyCol }), mat.skin, sh, 0, -0.18, -0.1, 0.42);
    const ft = grp('foot' + k, sh, 0, -0.44, -0.2);
    add(K.blob(0.3, 0.15, 0.4, { e: 0.75, col: bodyCol }), mat.skin, ft, 0, -0.04, 0.18);
    for (const [i, x] of [[0, -0.17], [1, 0], [2, 0.17]]) {
      add(K.blob(0.1, 0.09, 0.13, { e: 0.85, col: bodyCol, ws: 16, hs: 12 }), mat.skin, ft, x * 1.05, -0.07, 0.52 - Math.abs(x) * 0.25);
      add(K.horn([v3(0, 0, 0), v3(0, 0.02, 0.1), v3(0, -0.04, 0.19), v3(0, -0.1, 0.23)], 0.055, 0.004, { c0: C.claw, rings: 8, segs: 10 }), mat.horn, ft, x * 1.05, -0.06, 0.6 - Math.abs(x) * 0.25); } }
  // the tail: one swept tube through 8 points (joints tail0..tailN-1 for the sway / fly), spikes on top, a spade at the tip
  const tailN = C.tailN, tailJ = [];
  { let par = hips; for (let i = 0; i < tailN; i++) { const sg = grp('tail' + i, par, 0, i ? 0 : -0.15, i ? -0.5 : -0.52); tailJ.push(sg); par = sg; }
    J.tailTip = grp('tailTip', J['tail' + (tailN - 1)], 0, 0, -0.5); }
  const tailGeo = K.sweep(30, 22), tailMesh = add(tailGeo, mat.tail, root); tailMesh.frustumCulled = false;
  const tailSp = []; for (let i = 0; i < 7; i++) tailSp.push(add(new THREE.ConeGeometry(1, 1, 8), mat.spike, root));
  const spade = add(K.blob(who === 'dad' ? 0.3 : 0.22, 0.05, who === 'dad' ? 0.34 : 0.26, { e: 0.6, col: solid(C.spike), ws: 20, hs: 10,
    warp: p => { p.x *= 1 - 0.85 * ss(-0.1, 0.34, p.z); } }), mat.skin, root);
  // torso + chest (the belly plates; Dad's flour patch; Daniel's hoodie pocket + hood collar)
  const torso = grp('torso', hips, 0, 0.3, -0.05);
  const chest = grp('chest', torso, 0, 0, 0);
  const chestGeo = K.blob(0.92, 1.08, 0.78, { e: 0.8, ws: 44, hs: 36,
    warp: p => { const y = p.y / 1.08; p.x *= 1 - 0.14 * ss(0.2, 1, y); p.z *= 1 - 0.1 * ss(0.4, 1, y); p.z += 0.08 * ss(0.4, -0.6, y) * (p.z > 0 ? 1 : 0); },
    col: (p, n) => { const out = bellyCol(0, 0.52, 0.32, -0.1, 0.45)(p, n);
      if (C.hood) { const pk = ss(0.1, 0.0, Math.abs(p.x) - 0.36 + 0.25 * ss(-0.15, -0.7, p.y)) * ss(-0.2, -0.12, p.y) * ss(-0.78, -0.7, -p.y) * ss(0.4, 0.55, n.z);
        if (pk > 0) out.lerp(C.__b.copy(cBellyD).multiplyScalar(0.85), pk); }
      return out; },
    glow: (p, n) => ss(0.25, 0.7, n.z) * ss(0.65, 0.2, Math.abs(p.x)) * ss(0.9, 0.2, p.y) }), chestM = add(chestGeo, mat.skin, chest, 0, 0.95, 0);
  for (const [y, s] of [[0.2, 0.8], [0.6, 1.0], [1.0, 1.05], [1.4, 0.95], [1.78, 0.8]]) add(new THREE.ConeGeometry(0.17 * s, 0.44 * s, 8), mat.spike, chest, 0, y + 0.1, -0.74 + 0.08 * ss(1.2, 1.8, y), -1.05 - 0.2 * ss(1.2, 1.8, y));
  if (C.flour) {   // flour: a big soft white patch (3D puffs flattened onto the chest) + dust specks, off-centre like a floured paw-wipe
    for (const [x, y, z, r] of [[0.2, 1.42, 0.78, 0.27], [-0.04, 1.56, 0.74, 0.22], [0.4, 1.22, 0.76, 0.18], [0.04, 1.28, 0.8, 0.18], [0.34, 1.6, 0.7, 0.15], [-0.22, 1.36, 0.76, 0.13], [0.52, 1.44, 0.7, 0.12]]) {
      const f = add(K.blob(r, r * 0.9, r * 0.3, { e: 0.9, col: solid(0xfdfcf6), mottle: 0.02, ao: 0.08, ws: 18, hs: 12 }), mat.skin, chest, x, y, z); f.castShadow = false; }
    for (const [x, y] of [[0.62, 1.05], [-0.34, 1.7], [0.52, 1.78], [-0.4, 1.12], [0.68, 1.3]]) { const f = add(new THREE.SphereGeometry(0.045, 8, 6), mat.flour, chest, x, y, 0.74 - 0.12 * Math.abs(x)); f.scale.z = 0.4; f.castShadow = false; } }
  if (C.hood) {    // Daniel: a hood collar round the neck base (hoodie blue) + two drawstrings with white tips
    const h = add(new THREE.TorusGeometry(0.5, 0.17, 12, 28), STD({ color: C.belly, roughness: 0.75 }), chest, 0, 1.86, 0.02, Math.PI / 2 - 0.3); h.scale.set(1.18, 1.05, 1);
    for (const x of [-0.15, 0.15]) { add(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), mat.string, chest, x, 1.5, 0.83, 0.12);
      add(new THREE.CapsuleGeometry(0.036, 0.06, 4, 8), mat.string, chest, x, 1.27, 0.86); } }
  // arms: shoulder -> fore -> hand (palm pad, 3 two-segment fingers with hooked claws, a thumb); palm socket = palmR / palmL
  const HK = C.hand;
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
    const sh = grp('arm' + k, chest, 0.88 * s, 1.42, 0.3);
    add(K.blob(0.32, 0.32, 0.32, { e: 0.9, col: bodyCol }), mat.skin, sh);
    add(K.blob(0.25, 0.42, 0.25, { e: 0.85, col: bodyCol }), mat.skin, sh, 0.03 * s, -0.36, 0);
    const el = grp('fore' + k, sh, 0.03 * s, -0.72, 0);
    add(K.blob(0.21, 0.36, 0.21, { e: 0.85, col: bodyCol }), mat.skin, el, 0, -0.27, 0.02);
    const hd = grp('hand' + k, el, 0, -0.6, 0.02);
    hd.scale.setScalar(HK);
    add(K.blob(0.29, 0.13, 0.27, { e: 0.75, col: bodyCol }), mat.skin, hd, 0, 0, 0.14);
    add(K.blob(0.23, 0.05, 0.2, { e: 0.8, col: solid(C.belly), ao: 0.05 }), mat.skin, hd, 0, -0.1, 0.15);                // palm pad
    const pm = grp('palm' + k, hd, 0, -0.15, 0.17); pm.rotation.set(Math.PI, 0, 0);                                     // +Y = the palm normal
    J['fingM' + k] = [];
    for (const [i, x] of [[0, -0.17], [1, 0], [2, 0.17]]) { const f1 = grp(`fing${k}${i}`, hd, x, -0.02, 0.36);
      const a = add(K.blob(0.075, 0.07, 0.12, { e: 0.85, col: bodyCol, ws: 14, hs: 10 }), mat.skin, f1, 0, 0, 0.09);
      const f2 = grp(`fingB${k}${i}`, f1, 0, 0, 0.2);
      const b = add(K.blob(0.065, 0.06, 0.1, { e: 0.85, col: bodyCol, ws: 14, hs: 10 }), mat.skin, f2, 0, 0, 0.07);
      add(K.horn([v3(0, 0.01, 0), v3(0, 0.0, 0.1), v3(0, -0.04, 0.18), v3(0, -0.1, 0.22)], 0.05, 0.004, { c0: C.claw, segs: 10 }), mat.horn, f2, 0, 0, 0.13);
      J['fingM' + k].push(a, b); }
    const t1 = grp('thumb' + k, hd, -0.27 * s, -0.03, 0.12); t1.rotation.y = -0.5 * s;
    const ta = add(K.blob(0.07, 0.066, 0.12, { e: 0.85, col: bodyCol, ws: 14, hs: 10 }), mat.skin, t1, 0, 0, 0.08);
    add(K.horn([v3(0, 0, 0), v3(0, 0, 0.08), v3(0, -0.04, 0.15), v3(0, -0.09, 0.18)], 0.045, 0.004, { c0: C.claw, segs: 10 }), mat.horn, t1, 0, 0, 0.18);
    J['fingM' + k].push(ta); }
  // wings (re-laid every pose: arm bone, wrist knob + thumb claw, 3 finger bones with tip claws, a subdivided membrane)
  const wingParts = {};
  const RA = 6, RR = 6;                     // membrane panel subdivision (across, radial)
  const panels = 5, wv = panels * (RA + 1) * (RR + 1);
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
    const w = grp('wing' + k, chest, 0.42 * s, 1.62, -0.56);
    const cyl = () => add(new THREE.CylinderGeometry(1, 1, 1, 10), mat.bone, w);
    const bones = [cyl(), cyl(), cyl(), cyl(), cyl()];
    const knob = add(new THREE.SphereGeometry(1, 12, 10), mat.bone, w);
    const thumbC = add(new THREE.ConeGeometry(1, 1, 8), mat.claw, w);
    const tips = [0, 1, 2].map(() => add(new THREE.ConeGeometry(1, 1, 8), mat.claw, w));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wv * 3), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(wv * 3), 3));
    geo.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(wv), 1));
    const idx = []; for (let p = 0; p < panels; p++) { const o = p * (RA + 1) * (RR + 1);
      for (let r = 0; r < RR; r++) for (let a = 0; a < RA; a++) { const i0 = o + r * (RA + 1) + a, i1 = i0 + RA + 1; idx.push(i0, i1, i0 + 1, i0 + 1, i1, i1 + 1); } }
    geo.setIndex(idx);
    const mem = add(geo, mat.wing, w); mem.frustumCulled = false;
    wingParts[k] = { w, bones, knob, thumbC, tips, geo, mem, s }; }
  // the neck: one swept tube (joints neck0..N-1 drive it), dorsal spikes, the throat bulge = a radius + glow wave in the sweep
  const neckN = C.neckN, NL = C.neckL;
  { let par = grp('neck0', chest, 0, 1.78, 0.24);
    for (let i = 1; i < neckN; i++) par = grp('neck' + i, par, 0, NL, 0);
    J.neckEnd = par; }
  const neckGeo = K.sweep(34, 26), neckMesh = add(neckGeo, mat.neck, root); neckMesh.frustumCulled = false;
  const neckSp = []; for (let i = 0; i < neckN + 1; i++) neckSp.push(add(new THREE.ConeGeometry(1, 1, 8), mat.spike, root));
  J.neckIn = grp('neckIn', chest, 0, 1.45, 0.05);   // the tube starts inside the chest
  // ---------------------------------------------------------------- the head
  const HKh = C.headK;
  const head = grp('head', J.neckEnd, 0, NL + 0.02, 0.04); head.scale.setScalar(HKh);
  J.headIn = grp('headIn', head, 0, 0.22, -0.05);
  const headCol = (p, n) => { const out = bodyCol(p, n).clone(); const f = ss(0.15, -0.35, n.y) * ss(0.25, 0.6, p.z); return f > 0 ? out.lerp(cBelly, 0.85 * f) : out; };
  add(K.blob(0.56, 0.46, 0.54, { e: 0.78, col: bodyCol, warp: p => { p.y += 0.06 * ss(0, 0.5, p.z) * ss(0, 0.4, p.y); } }), mat.skin, head, 0, 0.36, 0.05);   // skull
  add(K.blob(0.43, 0.26, 0.44, { e: 0.72, col: bodyCol, warp: p => { p.y += 0.07 * ss(0.1, 0.44, p.z) * ss(0, 0.2, p.y); p.x *= 1 - 0.12 * ss(0, 0.44, p.z); } }), mat.skin, head, 0, 0.22, 0.76);   // snout
  add(K.blob(0.34, 0.12, 0.38, { e: 0.8, col: solid(0x5c1620), mottle: 0, ao: 0 }), mat.mouth, head, 0, 0.02, 0.62);                 // the inside of the mouth
  for (const x of [-0.3, -0.18, -0.06, 0.06, 0.18, 0.3]) add(new THREE.ConeGeometry(0.045, 0.12, 6), mat.tooth, head, x, 0.0, 0.98 + 0.1 * (1 - Math.abs(x) / 0.3) * 0.4 - Math.abs(x) * 0.35, Math.PI);
  for (const s of [-1, 1]) { add(K.blob(0.055, 0.035, 0.04, { col: solid(0x2a0c10), mottle: 0, ao: 0, ws: 12, hs: 8 }), mat.skin, head, 0.14 * s, 0.43, 1.16, -0.5); }
  const jaw = grp('jaw', head, 0, 0.04, 0.32);
  add(K.blob(0.39, 0.13, 0.46, { e: 0.75, col: headCol, warp: p => { p.x *= 1 - 0.15 * ss(0, 0.46, p.z); } }), mat.skin, jaw, 0, -0.12, 0.42);
  add(K.blob(0.3, 0.05, 0.36, { e: 0.8, col: solid(0x6a1a24), mottle: 0, ao: 0 }), mat.mouth, jaw, 0, -0.02, 0.38);
  const tg = add(K.blob(0.17, 0.045, 0.28, { e: 0.9, col: solid(0xe0606e), mottle: 0, ao: 0, ws: 18, hs: 10 }), mat.skin, jaw, 0, 0.02, 0.38, 0, 0, 0, 'tongue'); J.tongue = tg;
  for (const x of [-0.27, 0.27]) add(new THREE.ConeGeometry(0.05, 0.15, 6), mat.tooth, jaw, x, 0.06, 0.74);
  for (const x of [-0.12, 0.12]) add(new THREE.ConeGeometry(0.035, 0.08, 6), mat.tooth, jaw, x, 0.03, 0.82);
  // eyes (big, cute: white + iris + pupil + 2 highlights) with lids for blinks / squint / the spicy squeeze
  const eyes = [];
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R', R = C.eyeR;
    const eg = grp('eye' + k, head, 0.3 * s, 0.5, 0.54); eg.rotation.set(0, 0.32 * s, 0);
    const wb = add(new THREE.SphereGeometry(R, 22, 16), mat.eyeW, eg); wb.scale.z = 0.72;
    add(new THREE.SphereGeometry(R * 0.64, 18, 12), mat.iris, eg, -0.03 * s, -0.01, R * 0.5).scale.z = 0.45;
    add(new THREE.SphereGeometry(R * 0.38, 14, 10), mat.pupil, eg, -0.03 * s, -0.01, R * 0.6).scale.z = 0.45;
    add(new THREE.SphereGeometry(R * 0.14, 8, 6), mat.hl, eg, -0.03 * s + 0.05, R * 0.3, R * 0.74);
    add(new THREE.SphereGeometry(R * 0.07, 8, 6), mat.hl, eg, -0.03 * s - 0.05, -R * 0.22, R * 0.74);
    const lid = add(new THREE.SphereGeometry(R * 1.07, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat.skin, eg); lid.scale.z = 0.8; lid.name = 'lid';
    K.paint(lid.geometry, () => cBody, null, 0.02, 0.0);
    eyes.push({ eg, lid, s });
    if (C.rings) {   // Daniel: GLASSES RINGS (dark frames round each eye) + temples back to the ears
      const rg = add(new THREE.TorusGeometry(R * 1.16, 0.05, 10, 32), mat.ring, eg, 0, 0, R * 0.42); rg.scale.z = 0.8;
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 6), mat.ring, eg, s * R * 1.12, 0.03, R * 0.1 - 0.16, Math.PI / 2, 0, 0); }
    if (C.brows) { const br = add(K.blob(0.17, 0.055, 0.07, { e: 0.7, col: solid(C.brow), mottle: 0.02, ao: 0, ws: 14, hs: 8 }), mat.skin, head, 0.3 * s, 0.5 + R * 1.3, 0.62, 0.1, -0.2 * s, -0.12 * s, 'brow' + k); J['brow' + k] = br; }
    else {   // NO EYEBROWS: a bald, singed pink ridge (a little soot at its front), nothing on it
      add(K.blob(0.2, 0.07, 0.11, { e: 0.8, col: (p, n) => C.__c.copy(col(C.brow)).lerp(col(0x3a2424), 0.5 * ss(0.0, 0.1, p.z) * ss(0.05, -0.15, p.x * s)), mottle: 0.04, ao: 0, ws: 18, hs: 10 }),
        mat.skin, head, 0.3 * s, 0.53 + R + 0.02, 0.52, 0.15, 0.3 * s, -0.12 * s); } }
  if (C.rings) add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), mat.ring, head, 0, 0.53, 0.74, 0, 0, Math.PI / 2);     // the glasses' bridge
  // horns (curved, ringed ivory) / nubs, ear frills
  if (C.horns === 'big') for (const s of [-1, 1]) {
    add(K.horn([v3(0, 0, 0), v3(0.06 * s, 0.22, -0.12), v3(0.12 * s, 0.38, -0.36), v3(0.1 * s, 0.42, -0.62), v3(0.04 * s, 0.32, -0.8)], 0.14, 0.012, { c0: C.horn, c1: C.hornDark, rings2: 6, rings: 20 }), mat.horn, head, 0.32 * s, 0.72, -0.08); }
  else for (const s of [-1, 1]) add(K.horn([v3(0, 0, 0), v3(0.03 * s, 0.12, -0.05), v3(0.05 * s, 0.2, -0.14)], 0.1, 0.02, { c0: C.horn, c1: C.hornDark }), mat.horn, head, 0.28 * s, 0.76, -0.06);
  for (const s of [-1, 1]) { const fr = add(K.blob(0.05, 0.2, 0.16, { e: 0.7, col: solid(C.wing), warp: p => { p.z *= 1 - 0.8 * ss(-0.1, 0.2, p.y); }, ws: 14, hs: 10 }), mat.skin, head, 0.56 * s, 0.48, -0.18, -0.6, 0, -0.55 * s); }
  // cheeks (the spicy blush), smoke / steam sprites (nostrils + ears)
  const cheeks = [-1, 1].map(s => { const c = add(new THREE.CircleGeometry(0.12, 18), mat.cheek, head, 0.4 * s, 0.26, 0.74, 0, 0.75 * s, 0); c.castShadow = false; c.renderOrder = 2; return c; });
  const smokeM = new THREE.SpriteMaterial({ map: TX.smoke(), color: 0xb4b2b8, transparent: true, opacity: 0, depthWrite: false });
  const smoke = []; for (let i = 0; i < 8; i++) { const sp = new THREE.Sprite(smokeM); sp.renderOrder = 3; head.add(sp); smoke.push(sp); }
  J.eyes = eyes; J.cheeks = cheeks; J.smoke = smoke;

  // ---------------------------------------------------------------- helpers for the pose
  const _m = new THREE.Matrix4(), _mi = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
  const inRoot = (o, p = v3(0, 0, 0)) => p.applyMatrix4(_m.multiplyMatrices(_mi, o.matrixWorld));       // a point of o in root space
  const sideOf = o => v3(1, 0, 0).transformDirection(_m.multiplyMatrices(_mi, o.matrixWorld));
  const R = (o, x = 0, y = 0, z = 0) => o.rotation.set(x, y, z);
  const L = (m, a, b, r0, r1 = r0) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); m.scale.set(r1, l, r1); m.userData.r0 = r0; };
  const cone = (m, at, dir, r, h) => { m.position.copy(at).addScaledVector(dir, h * 0.5); m.quaternion.setFromUnitVectors(v3(0, 1, 0), dir); m.scale.set(r, h, r); };
  const cWing = col(C.wing), cWingD = col(C.wingDark), _c = new THREE.Color();
  function layWing(P, open, flapA, sweep, dip) {
    const s = P.s, o = sm(open), Kw = C.wingK;
    const sh = v3(0, 0, 0);
    const arm = v3(s * (0.45 + 1.05 * o) * (1 + (Kw - 1) * 0.55 * o), 0.5 + 0.35 * o - 0.3 * sweep - 0.2 * dip, -0.3 - 0.25 * (1 - o) - 0.55 * sweep);   // the wrist
    arm.applyAxisAngle(v3(0, 0, 1), s * flapA);
    const fan = [0, 1, 2].map(i => { const a = (-0.2 - 0.6 * i) * (0.2 + 0.8 * o), len = [2.15, 2.3, 1.85][i] * (0.5 + 0.5 * o) * (1 + (Kw - 1) * o);
      const d = v3(s * Math.cos(a) * (0.25 + 0.75 * o), Math.sin(a) - 0.25 * (1 - o), -0.22 - 0.42 * (1 - o) - 0.1 * i - 0.6 * sweep).normalize();
      d.applyAxisAngle(v3(0, 0, 1), s * flapA * 1.3);
      return arm.clone().addScaledVector(d, len); });
    const base = v3(s * 0.08, -1.05 + 0.15 * (1 - o), -0.12);
    const elbow = sh.clone().lerp(arm, 0.5).add(v3(0, 0.12 + 0.1 * o, -0.08));
    L(P.bones[0], sh, elbow, 0.11); L(P.bones[4], elbow, arm, 0.1);
    P.knob.position.copy(arm); P.knob.scale.setScalar(0.13);
    cone(P.thumbC, arm, v3(s * 0.15, 0.6, 0.75).normalize(), 0.06, 0.24);
    fan.forEach((f, i) => { L(P.bones[1 + i], arm, f, 0.07 - 0.012 * i); cone(P.tips[i], f, f.clone().sub(arm).normalize(), 0.055, 0.2); });
    // membrane panels (apex = the wrist): leading (shoulder -> f0 via the elbow line), f0-f1, f1-f2, f2-base, base-shoulder
    const edges = [[sh, fan[0], 0], [fan[0], fan[1], 1], [fan[1], fan[2], 1], [fan[2], base, 1], [base, sh, 0.4]];
    const Pp = P.geo.attributes.position, Cc = P.geo.attributes.color; let k = 0;
    const nrm = v3(0, 0, 0), e = v3(0, 0, 0), q = v3(0, 0, 0);
    edges.forEach(([A, B, sc], pi) => {
      nrm.crossVectors(A.clone().sub(arm), B.clone().sub(arm)).normalize(); if (nrm.y * s > 0 === false) nrm.negate();
      for (let r = 0; r <= RR; r++) for (let a = 0; a <= RA; a++) { const ua = a / RA, ur = r / RR;
        e.copy(A).lerp(B, ua);
        e.lerp(arm, sc * 0.24 * Math.sin(Math.PI * ua));                                  // the scallop between the finger tips
        if (pi === 0) e.lerp(elbow, 0.85 * Math.sin(Math.PI * ua));                       // the leading edge follows the arm bones
        q.copy(arm).lerp(e, ur).addScaledVector(nrm, -0.12 * Math.sin(Math.PI * ua) * Math.sin(Math.PI * ur) * (0.4 + 0.6 * o) * (pi ? 1 : 0.3));   // billow
        Pp.setXYZ(k, q.x, q.y, q.z);
        const edge = Math.min(ua, 1 - ua) * 2, shade = 0.72 + 0.28 * ss(0, 0.7, edge) - 0.12 * (1 - ur);
        _c.copy(cWingD).lerp(cWing, ss(0.0, 0.6, edge) * (0.5 + 0.5 * ur)).multiplyScalar(shade + 0.15); Cc.setXYZ(k, _c.r, _c.g, _c.b); k++; } });
    Pp.needsUpdate = Cc.needsUpdate = true; P.geo.computeVertexNormals(); P.geo.computeBoundingSphere();
  }
  // the palm-up claw: the hand's local orientation that puts the palm normal on root +Y and the fingers on root +Z (yawed in)
  const qPalmUp = (k, s) => { const fwd = v3(-0.9 * s, 0.18, 0.4).normalize(), up = v3(0, 1, 0); const X = v3().crossVectors(up.clone().negate(), fwd).normalize();
    // hand local axes in root space: Z = fwd, -Y = up (palm side), X = Y x Z
    const Y = up.clone().negate(), Z = v3().crossVectors(X, Y); const m = new THREE.Matrix4().makeBasis(X, Y, Z); return new THREE.Quaternion().setFromRotationMatrix(m); };
  const cNeckB = cBody, cNeckBelly = cBelly;

  // ---------------------------------------------------------------- the pose (pure function of o)
  const S0 = { v: 1 }; let hipY = 1.3;
  function pose(o = {}) {
    const t = o.t || 0, br = (o.breathe ?? 1) * Math.sin(t * 1.7);
    const hover = sm(o.hover || 0), fly = sm(Math.max(o.fly || 0, 0)), dive = sm(o.dive || 0), roar = sm(o.roar || 0), dip = sm(o.dip || 0);
    const flap = o.flap !== undefined ? o.flap : (hover > 0 ? t * 5.2 : undefined);
    let gulp = o.gulp ?? -1;
    if (o.gulps) { const ph = (t - (o.gulps.t0 || 0)) * o.gulps.rate; gulp = ph < 0 || ph >= (o.gulps.n ?? 1e9) ? -1 : ph % 1; }
    const gl = gulp >= 0 ? Math.sin(Math.PI * gulp) : 0;
    root.scale.setScalar(S0.v * (o.pop ?? 1)); root.position.set(0, 0, 0);
    U.uSil.value = cl(o.sil || 0); U.uRim.value = 0.22 * (1 - U.uSil.value);
    // body: fly = horizontal about the hips, dive = nose down; hover = upright with a bob
    const bob = hover * Math.sin((flap || 0) + 0.6) * 0.12;
    body.position.set(0, hipY + bob, 0);
    R(body, fly * 1.2 + dive * 0.5 + hover * 0.25, 0, 0);
    R(hips, 0, 0, 0);
    R(torso, 0.18 - 0.12 * roar + 0.2 * dip - fly * 0.22 + 0.01 * br, (o.twist || 0) * 0.6, 0);
    R(chest, 0, (o.twist || 0) * 0.4, 0);
    chest.scale.set(1 + 0.02 * br, 1 + 0.01 * br, 1 + 0.025 * br);
    // legs: standing (feet flat), flying (trail back), hovering (dangle)
    const dang = Math.max(hover, 0) * (1 - fly);
    for (const k of ['L', 'R']) { const s = k === 'L' ? -1 : 1, sw = Math.sin(t * 2.2 + (s > 0 ? 0 : 1.3)) * 0.08 * dang;
      R(J['thigh' + k], fly * 1.0 - 0.25 * dang + sw, 0, s * 0.05 * dang); R(J['shin' + k], fly * 0.55 + 0.35 * dang, 0, 0); R(J['foot' + k], -fly * 0.35 + 0.45 * dang, 0, 0); }
    // tail: on the ground behind (standing), straight out (flying), a slow sway
    for (let i = 0; i < tailN; i++) { const sw = Math.sin(t * 1.1 - i * 0.55) * (0.04 + 0.025 * i) * (1 - 0.6 * fly);
      const stand = i === 0 ? -0.5 : i < 3 ? 0.17 : 0.06, flyR = i === 0 ? -1.05 : 0.02;
      R(J['tail' + i], stand * (1 - fly) * (1 - 0.6 * dang) + flyR * fly + 0.12 * dive * (i ? 1 : 0) + dang * (i === 0 ? -0.2 : 0.12), sw, 0); }
    // neck + head
    const nk = o.look || [0, 0];
    for (let i = 0; i < neckN; i++) {
      const base = i === 0 ? 0.34 : i === neckN - 1 ? -0.2 : 0.05;
      const dp = i === 0 ? 0.62 : i === neckN - 1 ? -0.1 : 0.2, rr = i === 0 ? 0.2 : -0.06;
      R(J['neck' + i], base + dip * dp + roar * rr - fly * (i === 0 ? 0.7 : 0.1) - gl * 0.07 + dive * 0.22 + hover * (i === 0 ? -0.15 : 0), nk[0] / neckN, 0); }
    R(head, -0.32 + 0.05 * dip - 0.5 * roar - 0.25 * gl - fly * 0.12 + dive * 0.4 + nk[1], nk[0] * 0.5, 0);
    const jawO = cl(0.04 + 0.9 * roar + 0.55 * dip * (1 - gl) + (o.jaw || 0) + 0.22 * (o.spicy || 0) - gl * 0.1, 0, 1.0);
    R(jaw, jawO * 0.75, 0, 0);
    mat.skin.userData.uGlow.value = Math.max(cl(o.glow || 0), gulp >= 0 ? 0.75 * ss(0.8, 1, gulp) : 0);
    mat.mouth.emissiveIntensity = 0.25 * cl((o.glow || 0) + gl + dip * 0.5);
    J.tongue.position.z = 0.38 + 0.36 * (o.spicy || 0); J.tongue.rotation.x = 0.35 * (o.spicy || 0);
    // arms: rest (paws forward), roar (out), claw (reach / palm up / close / lift)
    for (const k of ['L', 'R']) { const s = k === 'L' ? -1 : 1, c = o['claw' + k] || {};
      const reach = sm(c.reach || 0), up = sm(c.up || 0), close = cl(c.close ?? 0.3), lift = sm(c.lift || 0);
      R(J['arm' + k], -0.3 - 1.25 * reach - 0.35 * lift - 0.5 * roar - fly * 0.7 + 0.04 * br, -0.15 * s * reach, s * (0.14 + 0.5 * roar + 0.1 * reach - 0.08 * lift));
      R(J['fore' + k], -0.75 + 0.62 * reach - 0.75 * lift + 0.35 * roar - fly * 0.3, 0, 0);
      R(J['hand' + k], 0.85 - 0.3 * reach - 0.2 * roar, 0, 0);
      if (up > 0) { root.updateMatrixWorld(true); _mi.copy(root.matrixWorld).invert();
        const pq = _q2.setFromRotationMatrix(_m.multiplyMatrices(_mi, J['fore' + k].matrixWorld)).clone().invert();
        const want = pq.multiply(qPalmUp(k, s)); J['hand' + k].quaternion.slerp(want, up); }
      const curl = 0.25 + 1.0 * close;
      for (let i = 0; i < 3; i++) { R(J[`fing${k}${i}`], curl * (up > 0.5 ? 1.05 : 0.8), s * (i - 1) * 0.1, 0); R(J[`fingB${k}${i}`], curl * 0.9, 0, 0); }
      R(J['thumb' + k], 0.2 + 0.9 * close, -0.5 * s, 0); }
    // wings
    const wo = cl(Math.max(o.wing ?? 0, roar * 0.6, fly, hover)), fa = flap !== undefined ? Math.sin(flap) * 0.6 * (o.flapAmp ?? 1) : Math.sin(t * 0.9) * 0.03;
    for (const k of ['L', 'R']) layWing(wingParts[k], wo, fa, dive * 0.9, 0);
    // eyes: blinks (deterministic), squint / spicy, the brows
    const bl = ((t * 0.21 + (who === 'dad' ? 0.3 : 0.7)) % 1), blink = o.blink === false ? 0 : bl < 0.035 ? Math.sin(bl / 0.035 * Math.PI) : 0;
    const shut = cl(Math.max(blink, (o.spicy || 0) * 0.9, o.squint || 0));
    J.eyes.forEach(e => { e.lid.rotation.x = -Math.PI * 0.62 + shut * Math.PI * 0.62; e.lid.visible = shut > 0.02 && !(U.uSil.value > 0.5); });
    J.cheeks.forEach(c => { c.material.opacity = 0.7 * (o.spicy || 0); c.visible = (o.spicy || 0) > 0.01; });
    if (C.brows) for (const k of ['L', 'R']) J['brow' + k].visible = (o.brows ?? 1) > 0.5;
    // smoke (nostrils, rising) + steam (the ears, when spicy): sprites on a loop (pure function of t)
    const sk = cl(Math.max(o.smoke || 0, (o.spicy || 0) * 0.8)); smokeM.opacity = 0.6 * sk; smokeM.color.set((o.spicy || 0) > 0.3 ? 0xf0f0f4 : 0xa8a6ae);
    J.smoke.forEach((sp, i) => { const u = (t * 0.7 + i / 4) % 1, ear = i >= 4, s = i % 2 ? 1 : -1;
      sp.visible = sk > 0.01 && !(U.uSil.value > 0.5) && (!ear || (o.spicy || 0) > 0.2);
      if (ear) sp.position.set(s * (0.62 + u * 0.3), 0.6 + u * 0.7, -0.15 - u * 0.1); else sp.position.set(s * (0.14 + u * 0.18), 0.48 + u * 0.75, 1.22 + u * 0.32);
      sp.scale.setScalar((ear ? 0.1 + 0.3 * u : 0.14 + 0.45 * u) * (0.5 + 0.5 * sk)); sp.material.rotation = i; });
    // ---- the swept surfaces (need world matrices)
    root.updateMatrixWorld(true); _mi.copy(root.matrixWorld).invert();
    // neck: chest inside -> neck joints -> the head inside; the throat bulge runs head -> chest (gulp 0 -> 1)
    { const js = [J.neckIn, ...Array.from({ length: neckN }, (_, i) => J['neck' + i]), head, J.headIn];
      const pts = js.map(o => inRoot(o)), sides = js.map(o => sideOf(o));
      const n = pts.length - 1, rBase = C.neckR, rHead = 0.34 * HKh;
      const ug = 1 - cl(gulp) * 1.08, bulge = gulp >= 0 ? 1 : 0, gK = cl(o.glow || 0);
      neckGeo.userData.update(pts, sides,
        u => { const fi = u * n; let r = fi < 1 ? 0.62 - (0.62 - rBase) * fi : rBase - (rBase - rHead) * ((fi - 1) / (n - 1)); r *= 1 + 0.02 * br;
          const b = bulge * Math.exp(-Math.pow((u - ug) / 0.07, 2)) * 0.32; return [r * (1 + b * 0.85), r * (1 + b) * 1.05]; },
        (u, sa, out) => { const f = ss(0.15, 0.55, sa); out.copy(cNeckB).lerp(cDark, 0.25 * ss(0.3, 0.9, -sa));
          if (f > 0) { const gr = Math.pow(Math.abs(Math.cos(Math.PI * u * (neckN * 2 + 1))), 12); out.lerp(_c.copy(cNeckBelly).lerp(cBellyD, 0.6 * gr), f); } },
        u => Math.max(bulge * Math.exp(-Math.pow((u - ug) / 0.08, 2)) * 1.1, gK * 0.6 * ss(0.6, 0.1, u)));
      for (let i = 0; i <= neckN; i++) { const u = (i + 0.75) / (n + 0.5), sp = neckSp[i];
        const a = pts[Math.min(n, i + 1)], b = pts[Math.min(n, i + 2)] || a, tdir = b.clone().sub(a).normalize(), sd = sides[i + 1] || sides[n];
        const dors = v3().crossVectors(sd, tdir).negate().normalize(), rr = (i === 0 ? rBase : rBase - (rBase - rHead) * (i / neckN));
        cone(sp, a.clone().addScaledVector(dors, rr * 0.8), dors.clone().lerp(tdir.clone().negate(), 0.45).normalize(), 0.11 * (1 - 0.1 * i), 0.34 * (1 - 0.1 * i)); } }
    // tail
    { const js = [hips, ...tailJ, J.tailTip]; const pts = js.map(o => inRoot(o)), sides = js.map(o => sideOf(o));
      pts[0] = inRoot(hips, v3(0, 0.0, -0.25));
      const r0 = 0.5;
      tailGeo.userData.update(pts, sides, u => { const r = r0 * Math.pow(1 - u, 0.9) + 0.03; return [r, r * 0.88]; },
        (u, sa, out) => { const f = ss(0.2, 0.6, sa); out.copy(cBody).lerp(cDark, 0.3 * ss(0.3, 0.9, -sa)); if (f > 0) out.lerp(cBelly, f * 0.9); }, null, true);
      for (let i = 0; i < 7; i++) { const fi = 0.6 + i * 0.95, i0 = Math.min(pts.length - 2, Math.floor(fi)), f = fi - i0, a = pts[i0].clone().lerp(pts[i0 + 1], f);
        const tdir = pts[i0 + 1].clone().sub(pts[i0]).normalize(), sd = sides[i0].clone().lerp(sides[i0 + 1], f).normalize();
        const dors = v3().crossVectors(sd, tdir).normalize(), u = fi / (pts.length - 1), rr = r0 * Math.pow(1 - u, 0.9) + 0.03, sz = 1 - u * 0.8;
        cone(tailSp[i], a.clone().addScaledVector(dors, rr * 0.75), dors.clone().lerp(tdir, 0.45).normalize(), 0.14 * sz, 0.36 * sz); }
      const a = pts[pts.length - 2], b = pts[pts.length - 1], tdir = b.clone().sub(a).normalize();
      spade.position.copy(b).addScaledVector(tdir, -0.02); spade.quaternion.setFromUnitVectors(v3(0, 0, 1), tdir); }
    root.updateMatrixWorld(true);
  }

  // ---------------------------------------------------------------- fit: feet on y 0, the head top at DRAGON_H
  pose({ t: 0, blink: false });
  { root.updateMatrixWorld(true); _mi.copy(root.matrixWorld).invert(); const b = new THREE.Box3(), bb = new THREE.Box3();
    for (const k of ['L', 'R']) J['foot' + k].traverse(n => { if (n.isMesh) { n.geometry.computeBoundingBox(); bb.copy(n.geometry.boundingBox).applyMatrix4(_m.multiplyMatrices(_mi, n.matrixWorld)); b.union(bb); } });
    hipY -= b.min.y; pose({ t: 0, blink: false });
    root.updateMatrixWorld(true); const all = new THREE.Box3(); g.traverse(n => { if (n.isMesh && n.visible && n !== neckMesh) { n.geometry.computeBoundingBox(); bb.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld); all.union(bb); } });
    S0.v = DRAGON_H[who] / all.max.y; pose({ t: 0, blink: false }); }
  const _qq = new THREE.Quaternion();
  const palm = (k = 'R') => { g.updateMatrixWorld(true); const m = J['palm' + k]; const q = m.getWorldQuaternion(_qq.clone()); return { p: m.getWorldPosition(v3(0, 0, 0)), q, up: v3(0, 1, 0).applyQuaternion(q) }; };
  // the rider's seat: on the shoulders between the neck base and the wing roots (chest local), up = the back's normal
  const back = () => { g.updateMatrixWorld(true); const q = chest.getWorldQuaternion(_qq.clone());
    const p = chest.localToWorld(v3(0, 1.7, -0.42)), up = v3(0, 0.55, -1).normalize().applyQuaternion(q).normalize(), fwd = v3(0, 1, 0.5).normalize().applyQuaternion(q);
    fwd.addScaledVector(up, -fwd.dot(up)).normalize(); return { p, q, up, fwd }; };
  const mouth = () => { g.updateMatrixWorld(true); return head.localToWorld(v3(0, 0.08, 1.0)); };
  const headPt = () => { g.updateMatrixWorld(true); return head.localToWorld(v3(0, 0.38, 0.3)); };
  const chestPt = () => { g.updateMatrixWorld(true); return chest.localToWorld(v3(0.15, 1.35, 0.8)); };
  const d = { g, J, pose, palm, back, mouth, headPt, chestPt, who, mat, U, root };
  Object.defineProperty(d, 'S', { get: () => S0.v });
  Object.defineProperty(d, 'hipY', { get: () => hipY * S0.v });
  d.H = DRAGON_H[who];
  d.fingerMeshes = k => J['fingM' + k];
  d.bodyMeshes = () => [chestM];
  return d;
}

// ======================================================================================================== THE PAIR + FX + CONTACT HELPERS
export function makeDragons(E, o = {}) {
  const { THREE, v3, PI } = E;
  const parent = o.parent || E.scene, home = o.home || (x => x);
  const dad = makeDragon(E, 'dad'), dan = makeDragon(E, 'dan');
  for (const d of [dad, dan]) { parent.add(d.g); home(d.g, false); }
  const TX = texKit(THREE);
  // fx groups (each hidden by reset() through home(); every call sets all of its children)
  const fxG = new THREE.Group(); fxG.name = 'DragonFX'; parent.add(fxG); home(fxG, false);
  const spr = (map, color, add = true) => { const m = new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: 0 });
    const s = new THREE.Sprite(m); s.renderOrder = 5; fxG.add(s); return s; };
  const fire = Array.from({ length: 9 }, (_, i) => spr(TX.fire(), 0xffffff, false));   // normal blend: stays orange on bright skies
  const smoke = Array.from({ length: 6 }, () => spr(TX.smoke(), 0xc4c2cc, false));   // (review14_2: 0x8a8890 vanished on the night faces)
  const handGlow = [0, 1, 2, 3].map(() => spr(TX.glow(), 0xffd08a));
  const aura = spr(TX.blue(), 0xbfe4ff), flashS = spr(TX.white(), 0xffffff);
  const ringM = new THREE.MeshBasicMaterial({ color: 0xcfeeff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 64), ringM); ring.renderOrder = 6; fxG.add(ring);
  // the sprouting wings on the R6 boy (a mini copy of Daniel's wing rig: two membranes + bones, laid by the same code)
  const mini = makeDragon(E, 'dan'); mini.g.visible = true; fxG.add(mini.g);
  mini.g.traverse(n => { if (n.isMesh && !/wing|bone/i.test(n.parent && n.parent.name) && !(n.parent && /^wing/.test(n.parent.name))) n.visible = false; });
  const miniWings = [mini.J.wingL, mini.J.wingR];
  const allFx = [...fire, ...smoke, ...handGlow, aura, flashS];
  const clearFx = () => { for (const s of allFx) { s.visible = false; s.material.opacity = 0; } ring.visible = false; mini.g.visible = false; };
  const CHR = () => E.CH;
  // the R6 head's nose point and forward (world)
  const nose = id => { const ch = CHR()[id]; ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh; hm.geometry.computeBoundingBox(); const bb = hm.geometry.boundingBox;
    const c = hm.localToWorld(bb.getCenter(v3(0, 0, 0))), sz = bb.getSize(v3()).multiplyScalar(hm.getWorldScale(v3()).x);
    const fwd = v3(0, 0, -1).applyQuaternion(ch.g.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();   // the body's facing
    return { p: c.addScaledVector(fwd, Math.max(sz.x, sz.z) * 0.55).add(v3(0, -sz.y * 0.1, 0)), fwd }; };
  // a puff of fire (or smoke) along dir from p; k 0..1 = its life
  const puff = (p, dir, k, sc, isFire) => {
    if (isFire) fire.forEach((s, i) => { const h = hsh(i, 3), lag = i / fire.length * 0.35, u = cl((k - lag) / 0.65); const on = u > 0 && u < 1;
      s.visible = on; if (!on) return; const d = (0.15 + 1.6 * Math.pow(u, 0.6)) * sc;
      s.position.copy(p).addScaledVector(dir, d).add(v3((h - 0.5) * 0.3 * sc * u, (hsh(i, 7) - 0.3) * 0.35 * sc * u, (hsh(i, 9) - 0.5) * 0.3 * sc * u));
      s.scale.setScalar((0.25 + 0.85 * u) * sc * (0.7 + 0.5 * h)); s.material.opacity = Math.sin(PI * Math.pow(u, 0.7)) * 0.75; s.material.rotation = h * 6; });
    smoke.forEach((s, i) => { const lag = (isFire ? 0.3 : 0) + i * 0.06, u = cl((k - lag) / (1 - lag)); const on = u > 0 && u < 1 && (isFire ? i < 4 : true);
      s.visible = on; if (!on) return; s.position.copy(p).addScaledVector(dir, (0.12 + (isFire ? 1.6 : 0.55) * Math.pow(u, 0.5)) * sc).add(v3(0, 0.5 * u * sc, 0)).addScaledVector(v3((hsh(i, 1) - 0.5), 0, (hsh(i, 2) - 0.5)), 0.25 * sc * u);
      s.scale.setScalar((0.18 + (isFire ? 0.9 : 0.5) * u) * sc); s.material.opacity = (isFire ? 0.5 : 0.75) * Math.sin(PI * Math.pow(u, 0.6)); s.material.rotation = i * 1.3 + u; });
  };
  const DR = { dad, dan, fx: fxG };

  // ---- the human sneeze (12: a little smoke; 27: FIRE): k 0..1 over ~1 s. Poses nothing but the fx: the caller poses the boy
  // with DR.sneezeHead(k) added to its headX
  DR.sneezeHead = k => (k < 0.3 ? -0.35 * ss(0, 0.3, k) : 0.5 * ss(0.3, 0.38, k) * (1 - ss(0.5, 0.9, k)) - 0.35 * (1 - ss(0.3, 0.36, k)));
  DR.sneeze = (k, so = {}) => { clearFx(); const id = so.id || 'dan'; if (k <= 0.32 || k >= 1) return; fxG.visible = true;
    const n = nose(id); puff(n.p, n.fwd.clone().add(v3(0, -0.15, 0)).normalize(), (k - 0.32) / 0.68, so.fire ? (so.scale ?? 1.6) : 1.15 * (so.scale ?? 1), !!so.fire); };   // (review14_2: the smoke 0.6 -> 1.15 and the fire 1 -> 1.6, the transformation's size: both were too small to read)

  // ---- the catch beat as pose options (k 0..1 over the catch: the spin, the reach, the palm turning up, the fingers closing)
  DR.catchOpts = (k, t = 0) => ({ twist: -0.5 * (1 - ss(0.0, 0.45, k)), clawR: { reach: 0.25 + 0.65 * ss(0.05, 0.45, k), up: ss(0.15, 0.5, k), close: 0.1 + 0.5 * ss(0.5, 0.75, k), lift: 0.2 * ss(0.6, 1, k) },   // (review14_2: close 0.85 -> 0.6, the fingers hid Mia to the chin)
    look: [-0.25, 0.3 * ss(0.1, 0.5, k)], wing: 0.35 });

  // ---- R6 seating helpers
  const legMesh = (ch, k) => ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh);
  const underThigh = (ch, k) => { const m = legMesh(ch, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; let lo = null;
    for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) { const w = m.localToWorld(v3(x, bb.max.y - (bb.max.y - bb.min.y) * 0.12, z)); if (!lo || w.y < lo.y) lo = w; } return lo; };
  const rotJ = (ch, k, x, y = 0, z = 0) => ch.P[k].quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));
  // seat an R6 character with its under-thighs on the point `seat` along `up`, facing `fwd` (world vectors)
  const seatOn = (id, seat, up, fwd, t, po = {}) => { const ch = E.S(id, seat.clone(), 0, { t, sit: 1, calm: true, face: po.face || 'happy', ...(po.pose || {}) });
    if (po.legs) po.legs(ch); if (po.arms) po.arms(ch);
    // orientation: local +Y = up, local -Z = fwd
    const Z = fwd.clone().negate(), X = v3().crossVectors(up, Z).normalize(), Zz = v3().crossVectors(X, up).normalize();
    ch.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, up.clone().normalize(), Zz)); ch.g.position.copy(seat); ch.g.updateMatrixWorld(true);
    const a = underThigh(ch, 'LegL'), b = underThigh(ch, 'LegR'), mid = a.clone().lerp(b, 0.5);
    const lowA = a.clone().sub(seat).dot(up), lowB = b.clone().sub(seat).dot(up), off = Math.min(lowA, lowB);
    ch.g.position.addScaledVector(up, -off + 0.01);
    const lat = mid.clone().sub(seat); lat.addScaledVector(up, -lat.dot(up)); ch.g.position.sub(lat).addScaledVector(fwd, po.back ?? 0); ch.g.updateMatrixWorld(true);
    return ch; };
  // Mia in the claw: seated on the palm pad, her back to the curled fingers, facing the dragon (looking up at his face)
  DR.holdMia = (d, id = 'mia', t = 0, ho = {}) => { const pm = d.palm(ho.side || 'R');
    const away = v3(0, 0, -1).applyQuaternion(pm.q); away.addScaledVector(pm.up, -away.dot(pm.up)).normalize();   // opposite the fingers
    const fwd = away.applyAxisAngle(pm.up, ho.yaw || 0);
    const seat = pm.p.clone().addScaledVector(fwd, -(ho.back ?? 0.12) * d.S);
    const ch = seatOn(id, seat, pm.up, fwd, t, { face: ho.face || 'happy', back: 0, arms: c => { if (ho.reach) { rotJ(c, 'ArmL', -1.9 * ho.reach, 0, -0.3); rotJ(c, 'ArmR', -1.9 * ho.reach, 0, 0.3); }
      else if (E.SET.aim) { E.SET.aim(id, 'ArmL', ho.armX ?? 0.7, 0, -0.18); E.SET.aim(id, 'ArmR', ho.armX ?? 0.7, 0, 0.18); } } });   // (review14_2: the arms stood out level, a T-pose read: now forward-down onto the front claws)
    if (ho.look !== false) { const hp = d.headPt(); ch._lk = { to: hp, w: 0.8 }; }
    const rep = E.SET.clashWorld ? E.SET.clashWorld(id, d.fingerMeshes(ho.side || 'R'), { tol: 0.03 }) : [];
    return { ch, seat, clash: rep }; };
  // Mia riding astride the blue dragon's shoulders: legs out round the neck base, hands on the neck (o.wave: right arm waves)
  DR.rideMia = (d, id = 'mia', t = 0, ro = {}) => { const b = d.back();
    const ch = seatOn(id, b.p.clone(), b.up, b.fwd, t, { face: ro.face || 'happy', back: ro.back ?? 0,
      legs: c => { rotJ(c, 'LegL', 0.25, 0, -0.42); rotJ(c, 'LegR', 0.25, 0, 0.42); },
      arms: c => { rotJ(c, 'ArmL', -1.15, 0, -0.18); if (!ro.wave) rotJ(c, 'ArmR', -1.15, 0, 0.18);
        else { c.P.ArmR.quaternion.setFromEuler(new THREE.Euler(-0.2 + 0.2 * Math.sin(t * 9), 0, 2.5)); } } });
    return { ch }; };

  // ---- a fly path: the dragon flies along a curve (u 0..1), heading along the tangent, pitched with it, banked into turns
  DR.flyAlong = (d, curve, u, t, fo = {}) => { const p = curve.getPointAt(cl(u)), a = curve.getTangentAt(cl(u - 0.01)), b = curve.getTangentAt(cl(u + 0.01));
    const h = Math.atan2(a.x + b.x, a.z + b.z), pitch = -Math.asin(cl((a.y + b.y) / 2, -1, 1)) * 0.8, turn = Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z);
    d.g.visible = true; d.g.position.copy(p).add(v3(0, -d.hipY, 0)); d.g.rotation.set(0, 0, 0, 'YXZ'); d.g.rotation.order = 'YXZ';
    d.g.rotation.set(pitch * (fo.pitchK ?? 1), h, cl(-turn * 18, -0.6, 0.6) * (fo.bankK ?? 1));
    d.pose({ t, fly: 1, wing: 1, flap: fo.flap ?? t * (d.who === 'dad' ? 4 : 5.5), dive: fo.dive || 0, ...(fo.pose || {}) }); return p; };

  // ---- Daniel's TRANSFORMATION (k 0..1), at p facing ry (R6 convention: ry PI faces +Z). The dragon after it faces the same way.
  DR.transform = (k, to = {}) => { const id = to.id || 'dan', t = to.t || 0, p = to.p, ry = to.ry ?? PI; clearFx(); fxG.visible = true;
    const dRy = ry - PI;                                                     // the dragon's heading for the same facing
    if (k < 0.8) {   // ---- the boy
      const sneezeK = cl(k / 0.16), handK = ss(0.16, 0.3, k), wingK = ss(0.42, 0.72, k), grow = 1 + 0.32 * ss(0.5, 0.8, k);
      const po = { t, calm: true, face: k < 0.16 ? (k < 0.05 ? 'scared' : 'closed') : k < 0.42 ? 'shock' : 'happy' };
      if (k >= 0.16 && k < 0.45) Object.assign(po, { hold: 0.9 * handK });
      if (k >= 0.45) Object.assign(po, { armsUp: 0.35 + 0.4 * wingK });
      const ch = E.S(id, p, ry, po); ch.g.scale.setScalar(grow);
      if (k < 0.16) rotJ(ch, 'Head', -DR.sneezeHead(sneezeK)); else if (k < 0.45) rotJ(ch, 'Head', 0.35 * handK);
      ch.g.updateMatrixWorld(true);
      // sneeze -> fire
      if (k < 0.24) { const n = nose(id); puff(n.p, n.fwd.clone().add(v3(0, -0.05, 0)).normalize(), cl((k - 0.035) / 0.2), 1.6, true); }
      // hands glow (pulse, then stay)
      const hg = ss(0.16, 0.24, k) * (1 - 0.0 * ss(0.72, 0.8, k));
      ['ArmL', 'ArmR'].forEach((a, i) => { const hp = E.SET.hand(id, a), s1 = handGlow[i * 2], s2 = handGlow[i * 2 + 1], pu = 0.85 + 0.15 * Math.sin(t * 14 + i);
        s1.visible = s2.visible = hg > 0.01; s1.position.copy(hp); s2.position.copy(hp); s1.scale.setScalar(0.9 * hg * pu * grow); s2.scale.setScalar(0.38 * hg * grow);
        s1.material.opacity = 0.9 * hg; s2.material.opacity = hg; s1.material.color.set(0xffb45a); s2.material.color.set(0xfff4d8); });
      // wings sprout from the back (scale 0.15 -> 0.55 of Daniel's dragon wings)
      if (wingK > 0) { mini.g.visible = true; mini.pose({ t, wing: 0.25 + 0.75 * wingK, flap: t * 6, flapAmp: 0.35 * wingK, breathe: 0, blink: false, brows: 0 });
        const T = ch.P.Torso; T.updateMatrixWorld(true); const tq = T.getWorldQuaternion(new THREE.Quaternion());
        const bp = T.localToWorld(v3(0, 0.55, 0.32));   // the upper back (R6 back = local +Z)
        mini.g.position.copy(bp); mini.g.quaternion.copy(tq).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), PI));
        const ws = (0.1 + 0.32 * wingK) * grow; mini.root.scale.setScalar(mini.S * ws);
        // put the wing roots (chest-local) on the back point: offset the mini root so wingL/R sit at bp
        mini.g.updateMatrixWorld(true); const wl = mini.J.wingL.getWorldPosition(v3()), wr = mini.J.wingR.getWorldPosition(v3()), wc = wl.lerp(wr, 0.5);
        mini.g.position.add(bp.clone().sub(wc)); }
      // the aura grows with the wings
      const au = 0.25 * hg + 0.75 * ss(0.45, 0.78, k); aura.visible = au > 0.01; aura.position.copy(p).add(v3(0, 1.1 * grow, 0)); aura.scale.setScalar((1.6 + 2.2 * au) * grow); aura.material.opacity = 0.55 * au;
    } else {         // ---- the blue dragon (pop 0.86 -> 1, the inner glow fading)
      const u = ss(0.8, 1.0, k); dan.g.visible = true; dan.g.position.copy(p); dan.g.rotation.set(0, dRy, 0);
      dan.pose({ t, wing: 0.7 - 0.35 * u, brows: 1, glow: 0.8 * (1 - u), pop: 0.86 + 0.14 * (1 - Math.pow(1 - u, 3)) + 0.03 * Math.sin(u * PI), look: [0, -0.1 * (1 - u)], ...(to.pose || {}) });
      const au = 1 - ss(0.8, 0.95, k); aura.visible = au > 0.01; aura.position.copy(p).add(v3(0, 2.4, 0)); aura.scale.setScalar(6 * au + 2); aura.material.opacity = 0.5 * au; }
    // the flash (0.7 -> 0.86) and a ring of light expanding
    const fl = ss(0.7, 0.78, k) * (1 - ss(0.8, 0.9, k));
    if (fl > 0.005) { flashS.visible = true; flashS.position.copy(p).add(v3(0, 1.6, 0)); flashS.scale.setScalar(5 + 9 * fl); flashS.material.opacity = fl; if (E.SET.flash) E.SET.flash(fl); }
    const rk = ss(0.74, 0.95, k); if (rk > 0 && rk < 1) { ring.visible = true; ring.position.copy(p).add(v3(0, 0.4 + 1.4 * rk, 0)); ring.rotation.set(PI / 2, 0, 0); ring.scale.setScalar(0.8 + 5.5 * rk); ringM.opacity = 0.85 * (1 - rk); }
    return { dragon: k >= 0.8 }; };
  return DR;
}
