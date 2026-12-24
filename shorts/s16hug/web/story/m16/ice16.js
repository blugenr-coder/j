// s16 "Hug Before Midnight" - ICE + FROST + WARMTH on the R6 cast (ice part r1; docs/ASSETS.md C5, C6, F3, F4, F8).
// Everything here is a pure function of its arguments (story times are passed in; E.T only drives the sparkle twinkle).
// Key every time you pass in to words (W(line, 'word')) in the acts, never to absolute seconds.
//
//   SET.frost(id, k, o)   FROST CLIMBING a live character, k 0..1 = the frost front from the feet (0) to the top of the head (1),
//                         measured on the character's standing height above its feet (ch.g.position.y). Below the front: a white-blue
//                         crystalline frost layer (fbm crystals, glints) + real 3D ICE CRYSTALS (an InstancedMesh of faceted crystal
//                         clusters growing out of the surface, biggest at the ragged front = the crusty rim); above it the clothes as
//                         they are. o.pale (default smoothstep(0.35, 1, k) * 0.85): the whole body + face go pale blue (cold skin).
//                         o.crystals (default true). Call it every frame you want it (the per-frame reset puts 0).
//   SET.ice(id, k, o)     the character IS an ice statue (k >= 0.5) / is not: every part (and every prop parented to it, re-scanned
//                         every call) swaps to the ICE material: MeshPhysical transmission (refracts what is behind), ior 1.31, blue
//                         attenuation, clearcoat, fresnel rim, trapped-air clouds, hairline cracks, frosted block EDGES, star GLINTS;
//                         the face / clothes survive as an engraving (luminance of the original maps; the face stronger) so a statue
//                         still reads as WHO it was. o.snow (0..1): snow on its top surfaces (a year-old statue: 0.6-0.8).
//                         o.tint (hex). Materials named Mitten* / Pom* and meshes with userData.noIce stay as they are (the pink).
//   SET.iceProp(obj, o)   the same ice on any prop group (the phone, the toilet paper...): o.keep = material names left as they are.
//   SET.statueHold(id, obj, arm, o)  parent a prop into a character's hand (arm 'ArmR' | 'ArmL'), o.at = local offset (studs) from the
//                         hand end, o.rot = [x, y, z], o.s = world size multiplier, or o.sv = [sx, sy, sz] (stud units). Returns it.
//   SET.statue16(kind, P, ry, o)  the four story statues, posed then iced (o.ice 0 = the same pose, not iced: flashbacks / match cut):
//                         'leo'    av2_friend: RIGHT arm out + up (~26 deg above horizontal) = reads as POINTING at the sky; LEFT fist
//                                  down-forward closed on a small crumpled PINK blob (could be candy). o.mitten: 'blob' (default,
//                                  before line 18) | 'full' (line 18+: the mitten, cuff + thumb visible) | 'none'. o.snow 0.7.
//                         'phone'  s_phone: right hand at the ear holding an iced phone, head tilted to it, mid-word.
//                         'sneeze' s_sneeze: head thrown back, both hands up in front of the face, 'sneeze' face, a knee bent.
//                         'fenn'   fenn: mid-stride out of the door (left leg forward, right back, feet on the ground), right hand
//                                  raised with the toilet paper roll (+ its trailing sheets), left arm swinging back, 'shock' face.
//                         Returns { id, prop }. o.id overrides the character id; o.t = idle time; o.face.
//   SET.leoPose16(id)     only the Leo joint angles (the flashback push of 16-17 ends on EXACTLY these: the match cut).
//   SET.warmth(ids, ts, t, o)  the GOLDEN WARMTH travelling along a hug chain, e.g. (['mia', 'dan', 'leo'], [W(29,'Mia'),
//                         W(29,'I'), W(29,'into'), W(29,'him.')], t): character i lights from its entry point (i = 0: her chest; then
//                         the contact = where the previous one's hands are) as a gold front spreading over the body between ts[i] and
//                         ts[i + 1] (a bright band at the front, a warm glow + gold rim inside, flowing light), gold motes flowing from
//                         one body into the next, a soft gold light at the front. Also shows THROUGH the ice (Leo). o.k (0..1 overall
//                         strength), o.at = [p0, p1, ...] entry points override, o.light (default true).
//   SET.frostFall(id, t, t0, t1, o)  the frost FALLING OFF like snow: the front drops from o.from (default 0.85) at t0 to 0 at t1, from
//                         the head down; every crystal the front leaves breaks off and tumbles down, with powder flakes, settling on
//                         the ground and melting away (1.2 s). Call instead of SET.frost for that character.
//   SET.crack(id, k, o)   CRACK LINES growing over an iced character (k 0..1): a 3D voronoi crack network (big cracks first, fine
//                         ones after) spreading from o.at (world; default his chest), glowing (gold if SET.warmth is on him), a
//                         tremble (o.shake, default 0.012 world) above k 0.55.
//   SET.shatter(id, t, tb, o)  the shell BREAKS at tb (CRACK!): from tb the character is himself again (SET.ice off) and his ice comes
//                         off as SHARDS (jittered plates over every face of every R6 block + the head, egg-shell style: the top pops
//                         up highest), flying out, spinning, landing flat, sliding, melting away; ice dust + a cold flash. The shards
//                         start where his blocks are WHEN THIS IS CALLED: call it while he is in the statue pose (SET.statue16 with
//                         o.ice 0 or SET.leoPose16), THEN pose him for the moment (blink, look round). Before tb: nothing.
//   SET.melt(id, k, o)    a statue MELTING (line 32): k 0 = ice, 1 = the person. The ice goes from the top down (a wet rim at the melt
//                         line), the person under it pale, drips falling, a puddle growing at the feet (stays after). o.snow.
//   ST.iceReset()         per-frame reset (sets.js reset): frost 0, ice off, warmth / cracks off, crystals / shards / particles hidden.
import { NOISE_GLSL, snowCap } from './snow16.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// the skin luminance of a head texture (linear, as the shader sees it): the head canvas is filled with the skin first, so its corner
// pixel is the skin (scene.js headTex); 1 if it cannot be read (then the engraving is as before)
const SKINL = new WeakMap();
function skinL16(map) { if (!map || !map.image) return 1; if (SKINL.has(map)) return SKINL.get(map);
  let L = 1; try { const im = map.image, c = im.getContext ? im : null;
    if (c) { const d = c.getContext('2d').getImageData(3, 3, 1, 1).data, lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      L = Math.max(0.02, 0.299 * lin(d[0]) + 0.587 * lin(d[1]) + 0.114 * lin(d[2])); } } catch (e) { L = 1; }
  SKINL.set(map, L); return L; }
const GLSL_EXTRA = `
#ifndef S16ICEX
#define S16ICEX
vec3 s16h3(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
// F2 - F1 of a 3D voronoi (~ twice the distance to the nearest cell wall): crack lines
float s16vor(vec3 x) { vec3 n = floor(x), f = fract(x); float F1 = 8.0, F2 = 8.0;
  for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec3 g = vec3(float(i), float(j), float(k)); vec3 r = g + s16h3(n + g) - f; float d = dot(r, r);
    if (d < F1) { F2 = F1; F1 = d; } else if (d < F2) { F2 = d; } }
  return sqrt(F2) - sqrt(F1); }
// a star glint on a plane (cells, one point per lit cell, a core + a cross), twinkling with t
float s16glint(vec2 p, float t, float dens) { vec2 c = floor(p), f = fract(p) - 0.5; float h = s16h(c);
  vec2 o = vec2(s16h(c + 3.1), s16h(c + 7.7)) - 0.5; vec2 d = f - o * 0.6;
  float on = step(1.0 - dens, h) * smoothstep(0.2, 1.0, 0.5 + 0.5 * sin(t * 4.0 + h * 61.0));
  float core = exp(-dot(d, d) * 110.0);
  float crs = exp(-abs(d.x) * 70.0) * exp(-abs(d.y) * 9.0) + exp(-abs(d.y) * 70.0) * exp(-abs(d.x) * 9.0);
  return on * (core + crs * 0.45); }
#endif
`;
// the warmth term, shared by the frost layer (live bodies) and the ice (Leo): a gold front spreading from uWarmO
const WARM_DIFF = `
  float wIn16 = 0.0, wBand16 = 0.0, wFl16 = 0.0;
  if (uWarm > 0.001) { float wd = distance(vWP16, uWarmO) + (s16f(vWP16.xy * 4.0 + vWP16.zz * 3.0) - 0.5) * 0.22;
    wBand16 = exp(-pow((wd - uWarmR) / 0.12, 2.0)) * (1.0 - step(uWarmR, 0.0));
    wIn16 = 1.0 - smoothstep(uWarmR - 0.3, uWarmR + 0.02, wd);
    wFl16 = s16f(vWP16.xy * 5.0 + vWP16.zz * 3.0 - vec2(0.0, uT * 1.6));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.1, 1.0, 0.86) + vec3(0.03, 0.015, 0.0), wIn16 * uWarm * 0.45); }`;
const WARM_EMIT = `
  if (uWarm > 0.001) { float wf = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.2);
    totalEmissiveRadiance += vec3(1.0, 0.62, 0.2) * uWarm * (wBand16 * (0.6 + 0.6 * wFl16) + wIn16 * (0.05 + 0.08 * wFl16 + wf * 0.75)); }`;

export function ice16(E, ST) {
  const { THREE, SET, CH, v3, scene } = E;
  const ACTIVE = new Set();   // characters touched this frame (reset puts them back)
  const clamp01 = x => Math.min(1, Math.max(0, x));
  const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const rngOf = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  // per character uniforms, shared by the frost layer on its own materials and its ice materials
  const U0 = () => ({ uFrost: { value: 0 }, uFeet: { value: 0 }, uHgt: { value: 2.2 }, uPale: { value: 0 }, uT: { value: 0 },
    uWarm: { value: 0 }, uWarmO: { value: v3(0, -99, 0) }, uWarmR: { value: 0 },
    uCrack: { value: 0 }, uCrackO: { value: v3(0, -99, 0) }, uCrackR: { value: 2 }, uCut: { value: 1e5 } });
  const UNI_DECL = 'uniform float uFrost, uFeet, uHgt, uPale, uT, uWarm, uWarmR, uCrack, uCrackR, uCut; uniform vec3 uWarmO, uCrackO;\n';
  const skipMat = m => !m || /^(Mitten|Pom)/.test(m.name || '') || /glass|lens/i.test(m.name || '') && m.transparent;

  // ---------------------------------------------------------------------------------------------------------------- FROST layer
  const frostPatch = (m, U) => {
    if (m.userData.frost16) return; m.userData.frost16 = true;
    const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vWP16;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWP16 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vWP16;\n' + UNI_DECL + NOISE_GLSL + GLSL_EXTRA + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
        float fr16 = 0.0, cry16 = 0.0;
        if (uFrost > 0.001 || uPale > 0.001) {
          float h = (vWP16.y - uFeet) / uHgt;
          float rag = (s16f(vWP16.xz * 7.0 + vWP16.y * 2.0) - 0.5) * 0.10 + (s16f(vec2(vWP16.y * 11.0, (vWP16.x + vWP16.z) * 6.0)) - 0.5) * 0.06;
          float front = uFrost * 1.08 - 0.04 + rag;
          fr16 = (1.0 - smoothstep(front - 0.03, front + 0.005, h)) * step(0.001, uFrost);
          cry16 = s16f(vWP16.xy * 18.0 + vWP16.zx * 11.0);
          float cry2 = s16f(vWP16.zy * 31.0 + 4.0);
          // feathery frost ferns: thin bright veins of a voronoi-like noise
          float fern = 1.0 - smoothstep(0.0, 0.06, abs(s16f(vWP16.xy * 6.0 + vWP16.zz * 4.0) - 0.5));
          float lw0 = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          vec3 frostC = mix(vec3(0.58, 0.74, 0.96), vec3(0.95, 0.98, 1.0), smoothstep(0.3, 0.85, cry16 * 0.7 + cry2 * 0.5));
          vec3 under = diffuseColor.rgb * 0.35 + vec3(0.42, 0.58, 0.82) * 0.45;
          // the frost keeps the shapes under it (face features, seams, prints): its brightness follows the original's
          vec3 fz = mix(under, frostC, 0.55 + 0.3 * cry2) * (0.5 + 0.62 * smoothstep(0.02, 0.55, lw0));
          fz = mix(fz, vec3(0.97, 0.99, 1.0), fern * 0.45);
          diffuseColor.rgb = mix(diffuseColor.rgb, fz, fr16);
          float rim = (1.0 - smoothstep(0.0, 0.028, abs(h - front))) * step(0.001, uFrost) * step(h, 1.02);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.99, 1.0), rim * 0.85);
          float lw = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lw) * vec3(0.8, 0.9, 1.06) + vec3(0.07, 0.1, 0.16), uPale * (1.0 - fr16 * 0.5));
        }
        ${WARM_DIFF}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.35 + 0.3 * cry16, fr16);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (fr16 > 0.0) { vec3 an = abs(normalize(cross(dFdx(vWP16), dFdy(vWP16))));
          vec2 gp = an.x > max(an.y, an.z) ? vWP16.zy : (an.y > an.z ? vWP16.xz : vWP16.xy);
          totalEmissiveRadiance += vec3(0.8, 0.92, 1.0) * s16glint(gp * 16.0, uT, 0.16) * 1.6 * fr16 + vec3(0.04, 0.07, 0.12) * fr16; }
        ${WARM_EMIT}`);
    };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|frost16b'; m.needsUpdate = true;
  };
  const charHeight = ch => { if (ch.h16) return ch.h16; const b = new THREE.Box3(), g = ch.g;
    const v = g.visible; g.visible = true; g.updateMatrixWorld(true); b.setFromObject(g); g.visible = v;
    return (ch.h16 = Math.max(1, b.max.y - g.position.y)); };
  const uniOf = ch => { if (ch.U16) return ch.U16; const U = ch.U16 = U0();
    ch.g.traverse(n => { if (n.isMesh && !n.userData.ice16shell) (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => { if (!skipMat(m)) frostPatch(m, U); }); }); return U; };

  // ---------------------------------------------------------------------------------------------------------------- crystals
  // one faceted crystal cluster (3 elongated hexagonal bipyramids + 2 small ones), base at y 0, growing along +y; unit ~0.3 studs
  const crystalGeo = (() => { const parts = [];
    const spike = (h, r, rx, rz, ox, oz) => { const g = new THREE.CylinderGeometry(0, r, h, 6, 1); g.translate(0, h / 2, 0);
      const b = new THREE.CylinderGeometry(r, r * 0.5, h * 0.18, 6, 1); b.translate(0, -h * 0.09 + 0.001, 0);
      const m = mergeGeometries([g.toNonIndexed(), b.toNonIndexed()]); m.rotateX(rx); m.rotateZ(rz); m.translate(ox, 0, oz); return m; };
    parts.push(spike(0.34, 0.055, 0.05, 0.08, 0, 0), spike(0.24, 0.045, 0.55, -0.35, 0.03, 0.02), spike(0.27, 0.05, -0.45, 0.5, -0.03, -0.01),
      spike(0.14, 0.035, 0.9, 0.7, 0.02, -0.04), spike(0.12, 0.03, -0.8, -0.9, -0.04, 0.04));
    const g = mergeGeometries(parts); g.computeVertexNormals(); return g; })();
  const crystalMat = new THREE.MeshStandardMaterial({ name: 'Ice', color: 0xe4f2ff, roughness: 0.12, metalness: 0.05, emissive: 0x1d3656, emissiveIntensity: 1, flatShading: true });
  crystalMat.userData.snow16 = 0;
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = v3(), _n = v3(), _s = v3(), UP = v3(0, 1, 0);
  // area-weighted surface samples of a character (mesh-local point + normal), the hair capped, Mitten / glasses skipped
  const surfSamples = (ch, N, seed) => {
    const meshes = []; ch.g.updateMatrixWorld(true);
    ch.g.traverse(n => { if (!n.isMesh || n.userData.ice16shell || n.userData.noIce || skipMat(n.material) || n.isInstancedMesh) return;
      if (n.parent && /Mitten|tp_|phone|Shard/i.test(n.name + (n.parent.name || ''))) return;
      const g = n.geometry, P = g.attributes.position, I = g.index; if (!P) return;
      const tris = [], cum = []; let A = 0; const a = v3(), b = v3(), c = v3(), ab = v3(), ac = v3();
      const nt = I ? I.count / 3 : P.count / 3;
      for (let i = 0; i < nt; i++) { const i0 = I ? I.getX(3 * i) : 3 * i, i1 = I ? I.getX(3 * i + 1) : 3 * i + 1, i2 = I ? I.getX(3 * i + 2) : 3 * i + 2;
        a.fromBufferAttribute(P, i0); b.fromBufferAttribute(P, i1); c.fromBufferAttribute(P, i2);
        const ar = ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() / 2; if (ar < 1e-6) continue; A += ar; tris.push([i0, i1, i2]); cum.push(A); }
      const ws = n.getWorldScale(v3()).x; const acc = /Accessory/i.test(n.name);
      if (A > 0) meshes.push({ n, P, tris, cum, A: A * ws * ws * (acc ? 0.35 : 1) }); });
    const tot = meshes.reduce((s, m) => s + m.A, 0), r = rngOf(seed), out = [];
    for (const m of meshes) { const k = Math.max(2, Math.round(N * m.A / tot)); const a = v3(), b = v3(), c = v3();
      for (let j = 0; j < k; j++) { let lo = 0, hi = m.cum.length - 1; const tgt = r() * m.cum[m.cum.length - 1];
        while (lo < hi) { const mid = (lo + hi) >> 1; if (m.cum[mid] < tgt) lo = mid + 1; else hi = mid; }
        const [i0, i1, i2] = m.tris[lo]; a.fromBufferAttribute(m.P, i0); b.fromBufferAttribute(m.P, i1); c.fromBufferAttribute(m.P, i2);
        let u = r(), w = r(); if (u + w > 1) { u = 1 - u; w = 1 - w; }
        const p = a.clone().addScaledVector(b.clone().sub(a), u).addScaledVector(c.clone().sub(a), w);
        const nn = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
        out.push({ n: m.n, p, nn, s: 0.6 + 0.8 * r() * r(), tw: r() * 6.283, tilt: (r() - 0.5) * 1.9, tilt2: (r() - 0.5) * 1.9, rnd: r(), rnd2: r() }); } }
    return out; };
  const NCRY = 640;
  const crystalsOf = ch => { if (ch.cry16) return ch.cry16;
    const im = new THREE.InstancedMesh(crystalGeo, crystalMat, NCRY); im.name = 'FrostCrystals_' + ch.id; im.frustumCulled = false; im.count = 0; im.visible = false;
    im.castShadow = false; im.receiveShadow = false; im.userData.noSnow = true; scene.add(im);
    ch.cry16 = { im, S: surfSamples(ch, NCRY, hashStr(ch.id) ^ 0x9e37) }; return ch.cry16; };
  // world position / normal of a sample in the character's CURRENT pose
  const sampleWorld = (s, P, N) => { P.copy(s.p).applyMatrix4(s.n.matrixWorld); N.copy(s.nn).transformDirection(s.n.matrixWorld); return P; };
  const crystalQ = (s, N, q) => { q.setFromUnitVectors(UP, N); _q2.setFromEuler(new THREE.Euler(s.tilt, s.tw, s.tilt2)); return q.multiply(_q2); };
  // frost front (no rag) -> crystals: grown where the front has passed, biggest just below the front (the crusty rim)
  const crystalsFrost = (ch, k, U) => { const C = crystalsOf(ch), im = C.im; let n = 0; const sc = ch.sc / 0.395;
    const FR = k * 1.08 - 0.04;
    for (const s of C.S) { if (n >= NCRY) break; sampleWorld(s, _p, _n); const h = (_p.y - U.uFeet.value) / U.uHgt.value;
      const g = sm(0.015, 0.09, FR - h - (s.rnd - 0.5) * 0.04); if (g <= 0.01 || h < 0.01) continue;
      const rim = 1 + 0.7 * (1 - sm(0.05, 0.2, FR - h));
      { const z = s.s * g * rim * 0.3 * sc * (h > 0.86 ? 0.5 : 1); _s.set(z, z * 0.6, z); }   // flatter crust; smaller on the face
      _p.addScaledVector(_n, -0.012 * sc); crystalQ(s, _n, _q); _m4.compose(_p, _q, _s); im.setMatrixAt(n++, _m4); }
    im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = true; };

  SET.frost = (id, k, o = {}) => { const ch = CH[id]; if (!ch) return; const U = uniOf(ch);
    U.uFrost.value = k; U.uFeet.value = (o.feet ?? ch.g.position.y); U.uHgt.value = charHeight(ch) * (o.hk ?? 1);
    U.uPale.value = o.pale ?? sm(0.35, 1.0, k) * 0.85; U.uT.value = E.T; ACTIVE.add(ch);
    if (o.crystals !== false && k > 0.005) { ch.g.updateMatrixWorld(true); crystalsFrost(ch, k, U); } };

  // ---------------------------------------------------------------------------------------------------------------- particles
  const dotTex = E.canvasTex(64, 64, (c, w) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.85)'); r.addColorStop(0.7, 'rgba(255,255,255,0.25)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
  const makeParts = (max, additive, name) => { const pos = new Float32Array(max * 3), col = new Float32Array(max * 4), siz = new Float32Array(max);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('size', new THREE.BufferAttribute(siz, 1));
    const U = { uMap: { value: dotTex }, uH: { value: 960 } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false,
      vertexShader: `attribute vec4 color; attribute float size; uniform float uH; varying vec4 vC;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vC = color; gl_PointSize = clamp(size * uH / max(-mv.z, 0.3), 1.0, 64.0); }`,
      fragmentShader: `uniform sampler2D uMap; varying vec4 vC; void main() { float a = texture2D(uMap, gl_PointCoord).a * vC.a; if (a < 0.004) discard; gl_FragColor = vec4(vC.rgb * ${additive ? 'a' : '1.0'}, a); }` });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.name = name; pts.renderOrder = 7; pts.visible = false; scene.add(pts);
    pts.onBeforeRender = () => { U.uH.value = E.HEIGHT; };
    const P = { n: 0, max, pts, reset() { this.n = 0; pts.visible = false; g.setDrawRange(0, 0); },
      add(x, y, z, r, gg, b, a, s) { if (this.n >= max) return; const i = this.n++; pos[3 * i] = x; pos[3 * i + 1] = y; pos[3 * i + 2] = z;
        col[4 * i] = r; col[4 * i + 1] = gg; col[4 * i + 2] = b; col[4 * i + 3] = a; siz[i] = s;
        g.setDrawRange(0, this.n); pts.visible = true; g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.size.needsUpdate = true; } };
    return P; };
  const FLK = makeParts(5000, false, 'IceFlakes');   // snow-like frost flakes, drips (normal blend)
  const GLW = makeParts(4000, true, 'IceGlow');      // gold motes, ice dust, glints (additive)

  // ---------------------------------------------------------------------------------------------------------------- ICE material
  const iceOf = (m0, o, U, info = {}) => {
    const keyCol = new THREE.Color(o.tint ?? 0xa6d0ff);
    const m = new THREE.MeshPhysicalMaterial({ name: 'IceStatue', color: keyCol, roughness: 0.1, metalness: 0, transmission: 0.72, thickness: 0.9, ior: 1.31,
      attenuationColor: new THREE.Color(0x5a9ae6), attenuationDistance: 1.0, clearcoat: 1, clearcoatRoughness: 0.06, specularIntensity: 1,
      envMapIntensity: 1.4, emissive: new THREE.Color(0x0e2238), emissiveIntensity: 1 });
    m.userData.base0 = m0 && m0.color ? m0.color.clone() : new THREE.Color(1, 1, 1);
    const IU = { uEng: { value: (m0 && m0.map) || null }, uHasEng: { value: m0 && m0.map ? 1 : 0 }, uBase: { value: m.userData.base0 },
      uEngK: { value: info.engK ?? 0.62 }, uBox: { value: info.box || v3(1, 1, 1) }, uIsBox: { value: info.box ? 1 : 0 }, uSkinL: { value: info.head ? skinL16(m0 && m0.map) : 0 } };
    m.userData.U = IU; m.userData.CU = U;
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, IU);
      sh.vertexShader = 'varying vec3 vWP16; varying vec2 vIUv; varying vec3 vILP;\n' + sh.vertexShader
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n vIUv = uv;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n vWP16 = (modelMatrix * vec4(transformed, 1.0)).xyz; vILP = position;');
      sh.fragmentShader = 'varying vec3 vWP16; varying vec2 vIUv; varying vec3 vILP; uniform sampler2D uEng; uniform float uHasEng, uEngK, uIsBox, uSkinL; uniform vec3 uBase, uBox;\n'
        + UNI_DECL + NOISE_GLSL + GLSL_EXTRA + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
        float cut16 = uCut + (s16f(vWP16.xz * 7.0) - 0.5) * 0.08;
        if (vWP16.y > cut16) discard;
        float wet16 = 1.0 - smoothstep(0.0, 0.06, cut16 - vWP16.y);
        float air16 = s16f(vWP16.xy * 3.0 + vWP16.zz * 2.0) * 0.6 + s16f(vWP16.zy * 7.0 + 2.0) * 0.4;
        float crack16 = 1.0 - smoothstep(0.0, 0.03, abs(s16f(vWP16.xz * 2.5 + vWP16.y * 1.7) - 0.5));
        float edge16 = 0.0;
        if (uIsBox > 0.5) { vec3 dm = max(uBox - abs(vILP), 0.0); float mn = min(dm.x, min(dm.y, dm.z)), mx = max(dm.x, max(dm.y, dm.z));
          float sec = dm.x + dm.y + dm.z - mn - mx; edge16 = 1.0 - smoothstep(0.0, 0.2, sec + (s16f(vWP16.xy * 9.0 + vWP16.zz * 5.0) - 0.5) * 0.16); }
        {
          vec3 src = uBase; if (uHasEng > 0.5) src *= texture2D(uEng, vIUv).rgb;
          float lw = dot(src, vec3(0.299, 0.587, 0.114));
          // heads: the luminance is taken RELATIVE to the skin (review16_0: a dark skin read as a black visor under the ice), so
          // the skin goes to clear ice and only the features (eyes, brows, mouth) engrave
          if (uSkinL > 0.0) { src = clamp(src / max(uSkinL, 0.02), 0.0, 1.0); lw = clamp(lw / max(uSkinL, 0.02), 0.0, 1.0); }
          // the original's darks show as an engraving (faces, shirt patterns), a little of the colour kept
          vec3 eng = mix(vec3(lw), src, 0.25);
          diffuseColor.rgb = diffuseColor.rgb * mix(vec3(1.0), eng * 1.35 + 0.05, uEngK);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.96, 1.0), smoothstep(0.6, 0.88, air16) * 0.32 + crack16 * 0.22);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.97, 1.0), edge16 * 0.6);
        }
        float cr16 = 0.0;
        if (uCrack > 0.001) { float dd = distance(vWP16, uCrackO);
          float reach = uCrack * uCrackR * (0.8 + 0.4 * s16f(vWP16.xz * 3.0 + vWP16.y * 2.0));
          float big = 1.0 - smoothstep(0.0, 0.03, s16vor(vWP16 * 2.3));
          float fine = 1.0 - smoothstep(0.0, 0.022, s16vor(vWP16 * 5.1 + 5.0));
          cr16 = max(big * (1.0 - smoothstep(reach - 0.12, reach, dd)), fine * (1.0 - smoothstep(reach * 0.55 - 0.1, reach * 0.55, dd)) * 0.7 * smoothstep(0.45, 0.9, uCrack));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.99, 1.0), cr16); }
        ${WARM_DIFF}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.5, edge16 * 0.7); roughnessFactor = mix(roughnessFactor, 0.02, wet16);`)
        .replace('#include <transmission_fragment>', `#include <transmission_fragment>
        totalDiffuse = mix(totalDiffuse, totalDiffuse * 0.6 + diffuseColor.rgb * 0.05, edge16 * 0.5);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float fres = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 3.0);
          totalEmissiveRadiance += vec3(0.55, 0.78, 1.0) * fres * 0.9 + vec3(0.16, 0.24, 0.34) * edge16;
          vec3 an = abs(normalize(cross(dFdx(vWP16), dFdy(vWP16))));
          vec2 gp = an.x > max(an.y, an.z) ? vWP16.zy : (an.y > an.z ? vWP16.xz : vWP16.xy);
          totalEmissiveRadiance += vec3(0.85, 0.95, 1.0) * (s16glint(gp * 15.0, uT, 0.12) * 1.8 + s16glint(gp * 31.0 + 17.0, uT * 1.3, 0.07) * 1.0);
          totalEmissiveRadiance += mix(vec3(0.7, 0.88, 1.0), vec3(1.0, 0.7, 0.25), clamp(uWarm * 1.5, 0.0, 1.0)) * cr16 * (0.7 + 1.6 * uWarm);
          totalEmissiveRadiance += vec3(0.5, 0.65, 0.8) * wet16 * 0.5;
          totalEmissiveRadiance += vec3(1.0, 0.58, 0.18) * uWarm * wIn16 * (0.16 + 0.22 * wFl16); }
        ${WARM_EMIT}`);
    };
    m.customProgramCacheKey = () => 'ice16b';
    if (o.snow) snowCap(m, o.snow, true);
    return m;
  };
  const meshInfo = n => { const g = n.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox;
    const box = g.attributes.position.count <= 48 ? b.getSize(v3()).multiplyScalar(0.5) : null;   // the R6 blocks (42 verts)
    const head = /Head/.test(n.name) && !/Accessory/i.test(n.name);
    // accessories (hair, hats) engrave weakly: a black hair read as a dark visor through an iced beanie (review16_0)
    return { box, head, engK: head ? 0.9 : /Accessory/i.test(n.name) ? 0.3 : 0.62 }; };
  const iceScan = (root, o, keep, U) => { const list = [];
    root.traverse(n => { if (!n.isMesh || n.userData.ice16shell || n.isInstancedMesh || n.userData.hide16) return; const m0 = n.material;
      if ((keep && keep.has(m0.name)) || skipMat(m0) || n.userData.noIce) return;
      if (!n.userData.ice16 || n.userData.ice16.snow !== (o.snow ?? 0)) n.userData.ice16 = { m0: n.userData.ice16 ? n.userData.ice16.m0 : m0, snow: o.snow ?? 0, ice: iceOf(n.userData.ice16 ? n.userData.ice16.m0 : m0, o, U, meshInfo(n)) };
      list.push(n); });
    return list; };
  // meshes the cast hid for good (userData.hide16: Leo's glasses accessory '(gv)') stay hidden: through the ice they showed as a
  // black visor (review16_0)
  const iceOn = (ch, on) => { for (const n of ch.ice16list || []) { const d = n.userData.ice16; n.material = on ? d.ice : d.m0; if (n.userData.hide16) n.visible = false; } ch.isIce16 = on; };
  SET.ice = (id, k = 1, o = {}) => { const ch = CH[id]; if (!ch) return; const U = uniOf(ch);
    // (re-scan: props parented to the character after the first call also turn to ice)
    ch.ice16list = iceScan(ch.g, o, o.keep ? new Set(o.keep) : null, U);
    const on = k >= 0.5; U.uT.value = E.T; U.uFeet.value = ch.g.position.y; U.uHgt.value = charHeight(ch);
    // the head: its map changes with the face; the engraving follows the CURRENT face
    // (review16_0) ch.setFace / cast14 browTex write the new face into HeadMesh.material.map, which is the ICE material while iced:
    // the face map then multiplied the ice (a dark skin = a black visor) and the result depended on earlier frames (flicker).
    // Hand such a map back to the original material and keep the ice map-free (the face is the uEng engraving)
    // (hunt16 L2, docs/HUNT_NOTES.md) only a map written while the ICE material was on the mesh is the current face; a map left on the
    // ice material by resetChar's setFace('normal') (ice still on at reset) while the shot then set the real face on m0 is STALE:
    // moving it overwrote the statue's face with 'normal' from the 2nd frame on (sneeze / phone / Fenn: frame-order dependent)
    for (const n of ch.ice16list) { const d = n.userData.ice16; if (d.ice.map) { if (n.material === d.ice) { d.m0.map = d.ice.map; d.m0.needsUpdate = true; } d.ice.map = null; d.ice.needsUpdate = true; } }
    for (const n of ch.ice16list) { const d = n.userData.ice16; if (d.m0.map !== d.ice.userData.U.uEng.value) { d.ice.userData.U.uEng.value = d.m0.map || null; d.ice.userData.U.uHasEng.value = d.m0.map ? 1 : 0;
      if (d.ice.userData.U.uSkinL.value > 0) d.ice.userData.U.uSkinL.value = skinL16(d.m0.map); } }
    iceOn(ch, on); ACTIVE.add(ch); };
  SET.iceProp = (obj, o = {}) => { const U = obj.userData.U16 || (obj.userData.U16 = U0()); U.uT.value = E.T;
    const list = iceScan(obj, o, o.keep ? new Set(o.keep) : null, U);
    for (const n of list) n.material = n.userData.ice16.ice; return obj; };
  SET.statueHold = (id, obj, arm = 'ArmR', o = {}) => { const ch = CH[id]; const J = ch.P[arm];
    if (obj.parent !== J) J.add(obj);
    const at = o.at || [0, 0, 0]; obj.position.set((arm === 'ArmR' ? 0.5 : -0.5) + at[0], -1.5 + at[1], at[2]);
    const r = o.rot || [0, 0, 0]; obj.rotation.set(r[0], r[1], r[2]);
    if (o.sv) obj.scale.set(o.sv[0], o.sv[1], o.sv[2]); else obj.scale.setScalar((o.s ?? 1) / ch.sc); return obj; };

  // ---------------------------------------------------------------------------------------------------------------- the statues
  const PROPS = {};
  const prop = (key, asset) => { if (!PROPS[key]) { const G = E.G[asset]; if (!G) return null; PROPS[key] = G.scene.clone(true); PROPS[key].name = 'prop16_' + key; } PROPS[key].visible = true; return PROPS[key]; };
  // keep a posed character's lowest foot point on the ground (mid-stride legs lift the hips)
  const groundFeet = id => { const ch = CH[id]; if (!SET.footY) return; ch.g.updateMatrixWorld(true); const p = ch.g.position;
    ch.g.position.y += E.gy(p.x, p.z) - SET.footY(id); ch.g.updateMatrixWorld(true); };
  SET.leoPose16 = id => { SET.aim(id, 'ArmR', 2.02, 0, 0.1); SET.aim(id, 'ArmL', 0.22, 0, -0.04); };
  SET.statue16 = (kind, P, ry, o = {}) => {
    const ice = o.ice ?? 1; let id, pr = null;
    if (kind === 'leo') { id = o.id || 'leo'; E.S(id, P, ry, { t: o.t ?? 3, face: o.face || 'happy', calm: true, nostance: true }); SET.leoPose16(id);
      const mk = o.mitten ?? 'blob';
      if (mk !== 'none') { pr = prop('leo_mit_' + id, 't16_mitten');
        if (pr) { if (mk === 'full') SET.statueHold(id, pr, 'ArmL', { at: [0.0, 0.16, 0.12], rot: [0.5, 0.35, 0.15], sv: [5.0, 2.3, 8.4] });
          else SET.statueHold(id, pr, 'ArmL', { at: [0.05, 0.36, 0.05], rot: [0.25, 0.6, 0.2], sv: [3.4, 1.75, 5.2] }); } }
      if (ice) SET.ice(id, 1, { snow: o.snow ?? 0.7 }); }
    else if (kind === 'phone') { id = o.id || 's_phone';
      // frozen mid video-call: the phone held up in front of his face, screen to him, head bent to it, mouth open
      E.S(id, P, ry, { t: o.t ?? 3, face: o.face || 'talk', calm: true, nostance: true, headX: 0.1, headY: -0.15 });
      const a = o.arm || [1.78, 0, -0.5]; SET.aim(id, 'ArmR', a[0], a[1], a[2]); SET.aim(id, 'ArmL', 0.25, 0, -0.1);
      pr = prop('phone_' + id, 't16_phone'); if (pr) { SET.statueHold(id, pr, 'ArmR', { at: o.phoneAt || [-0.05, -0.12, -0.42], rot: o.phoneRot || [-Math.PI / 2 + 0.25, 0, 0], s: o.phoneS ?? 0.95 }); }
      if (ice) SET.ice(id, 1, { snow: o.snow ?? 0.6 }); }
    else if (kind === 'sneeze') { id = o.id || 's_sneeze'; E.S(id, P, ry, { t: o.t ?? 3, face: o.face || 'sneeze', calm: true, nostance: true, headX: -0.35 });
      SET.aim(id, 'ArmR', 2.2, 0, -0.35); SET.aim(id, 'ArmL', 2.2, 0, 0.35);
      const ch = CH[id]; ch.P.Torso.rotation.x += 0.12; groundFeet(id);
      if (ice) SET.ice(id, 1, { snow: o.snow ?? 0.6 }); }
    else if (kind === 'fenn') { id = o.id || 'fenn'; E.S(id, P, ry, { t: o.t ?? 3, face: o.face || 'shock', calm: true, nostance: true });
      const ch = CH[id]; ch.P.LegL.rotation.set(0.45, 0, 0); ch.P.LegR.rotation.set(-0.45, 0, 0);
      SET.aim(id, 'ArmR', 2.6, 0, 0.08); SET.aim(id, 'ArmL', -0.55, 0, -0.1); ch.P.Torso.rotation.x -= 0.08;
      groundFeet(id);
      // the roll in the raised fist, its sheets streaming out behind him (ribbon = the prop's -Y, turned to trail back + down)
      pr = prop('tp_' + id, 't16_tp_roll'); if (pr) SET.statueHold(id, pr, 'ArmR', { at: o.tpAt || [0, -0.28, 0], rot: o.tpRot || [2.55, 0, 0], s: o.tpS ?? 2.4 });
      if (ice) SET.ice(id, 1, { snow: o.snow ?? 0.55 }); }
    return { id, prop: pr }; };

  // ---------------------------------------------------------------------------------------------------------------- WARMTH
  const warmL = new THREE.PointLight(0xffb048, 0, 7, 2); warmL.name = 'WarmthLight'; scene.add(warmL);
  const chestOf = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P.Torso.localToWorld(v3(0, 0.3, 0)); };
  SET.warmth = (ids, ts, t, o = {}) => { const K = o.k ?? 1; let light = null, lightI = 0;
    const org = [];
    for (let i = 0; i < ids.length; i++) { const id = ids[i], ch = CH[id]; if (!ch) { org.push(null); continue; }
      let p = o.at && o.at[i];
      if (!p) { if (i === 0) p = chestOf(id); else { const pv = ids[i - 1]; const a = SET.hand(pv, 'ArmL'), b = SET.hand(pv, 'ArmR');
        // the hand of the previous body that is nearest to this one's chest
        const c = chestOf(id); p = (a.distanceTo(c) < b.distanceTo(c) ? a : b).clone(); } }
      org.push(p);
      const t0 = ts[i], t1 = ts[i + 1] ?? (t0 + 1.2); if (t < t0 - 0.2) continue;
      const U = uniOf(ch), H = charHeight(ch);
      const g = sm(0, 1, (t - t0) / Math.max(0.2, t1 - t0));
      U.uWarmO.value.copy(p); U.uWarmR.value = 0.05 + g * H * 1.35;
      U.uWarm.value = K * sm(t0 - 0.2, t0 + 0.25, t) * (1 - 0.55 * sm(t1 + 0.4, t1 + 2.2, t)); U.uT.value = E.T; ACTIVE.add(ch);
      if (t <= t1 + 0.4) { light = p; lightI = U.uWarm.value * (0.6 + 0.6 * Math.sin(Math.min(1, g) * Math.PI)); }
      // gold motes flowing from the previous body into this one around the entry time
      if (i > 0 && org[i - 1]) { const a = org[i - 1], b = p, fl = sm(t0 - 0.6, t0 - 0.2, t) * (1 - sm(t0 + 0.5, t0 + 1.1, t));
        if (fl > 0.01) { const r = rngOf(hashStr(ids[i]) + 17); const d = b.clone().sub(a);
          for (let j = 0; j < 70; j++) { const ph = (r() + (t - t0) * (0.9 + 0.5 * r())) % 1, u = ph < 0 ? ph + 1 : ph;
            const sw = 0.06 + 0.05 * r(), an = r() * 6.283 + t * 5.0;
            const x = a.x + d.x * u + Math.cos(an) * sw, y = a.y + d.y * u + Math.sin(an) * sw + Math.sin(u * 3.14) * 0.12, z = a.z + d.z * u + Math.sin(an * 1.3) * sw;
            const al = fl * Math.sin(u * 3.14) * K; GLW.add(x, y, z, 1.0, 0.72 + 0.2 * r(), 0.3, al, 0.025 + 0.02 * r()); } } }
      // sparkling gold motes rising off the warm body
      if (U.uWarm.value > 0.05) { const r = rngOf(hashStr(id) + 99), c = chestOf(id);
        for (let j = 0; j < 40; j++) { const ph = (r() + t * (0.25 + 0.2 * r())) % 1; const an = r() * 6.283, rr = (0.25 + 0.35 * r()) * H / 2;
          const al = U.uWarm.value * Math.sin(ph * 3.14) * sm(0, 1, g * 1.4 - r() * 0.4) * 0.8;
          GLW.add(c.x + Math.cos(an) * rr, c.y - H * 0.35 + ph * H * 0.9, c.z + Math.sin(an) * rr, 1.0, 0.8, 0.4, al, 0.018 + 0.012 * r()); } } }
    if (light && o.light !== false) { warmL.position.copy(light).add(v3(0, 0.15, 0)); warmL.intensity = 1.6 * lightI * K; warmL.visible = true; }
  };

  // ---------------------------------------------------------------------------------------------------------------- FROST FALL
  SET.frostFall = (id, t, t0, t1, o = {}) => { const ch = CH[id]; if (!ch) return; const from = o.from ?? 0.85;
    const p = clamp01((t - t0) / Math.max(0.1, t1 - t0)), k = from * (1 - p);
    SET.frost(id, k, { pale: o.pale ?? sm(0.35, 1.0, from) * 0.85 * (1 - sm(0, 0.8, p)), crystals: true, feet: o.feet });
    if (t < t0) return;
    const U = ch.U16, C = crystalsOf(ch), im = C.im; let n = im.count; const sc = ch.sc / 0.395, FR0 = from * 1.08 - 0.04;
    const gy = E.gy(ch.g.position.x, ch.g.position.z);
    for (const s of C.S) { if (n >= NCRY) break; sampleWorld(s, _p, _n); const h = (_p.y - U.uFeet.value) / U.uHgt.value;
      if (h > FR0 - 0.02 || h < 0.01) continue;                       // never frosted
      const FR = k * 1.08 - 0.04; if (h < FR - 0.02) continue;        // still on him (drawn by SET.frost)
      // released when the front passed it: front(tr) = h
      const pr = clamp01(1 - (h + 0.04) / 1.08 / from), tr = t0 + pr * (t1 - t0), dt = t - tr; if (dt < 0) continue;
      // the crystal itself breaks off, tumbles a little and crumbles (0.55 s); it leaves a puff of powder that falls like snow
      const life = 1 - sm(0.15, 0.55, dt), sx = _p.x, sy = _p.y, sz = _p.z;
      if (life > 0.01) { const fd = Math.min(dt, 0.6);
        _p.x += _n.x * 0.12 * (1 - Math.exp(-dt * 4)); _p.z += _n.z * 0.12 * (1 - Math.exp(-dt * 4)); _p.y = Math.max(gy + 0.01, _p.y - 0.9 * fd * fd * 2 + 0.06 * (1 - Math.exp(-dt * 6)));
        _q.setFromUnitVectors(UP, _n); _q2.setFromAxisAngle(v3(s.rnd - 0.5, 0.3, s.rnd2 - 0.5).normalize(), dt * (3 + 5 * s.rnd)); _q.premultiply(_q2);
        { const z = s.s * 0.3 * sc * life; _s.set(z, z * 0.6, z); } _m4.compose(_p, _q, _s); im.setMatrixAt(n++, _m4); }
      for (let j = 0; j < 6; j++) { const rj = ((s.rnd * 977 + j * 131.7) % 1), rk = ((s.rnd2 * 613 + j * 71.3) % 1);
        const vfall = 0.55 + 0.45 * rj, fT = Math.max(0.2, (sy - gy) / vfall), td = Math.min(dt, fT), landed = dt > fT;
        const al = (1 - sm(fT + 0.3, fT + 1.4, dt)) * sm(0, 0.12, dt); if (al <= 0.01) continue;
        const out = (0.06 + 0.18 * rk) * (1 - Math.exp(-td * 2.5)), a = s.tw + j * 1.05;
        const x = sx + _n.x * out + Math.cos(a) * 0.05 + Math.sin(td * 2.2 + j) * 0.06, z = sz + _n.z * out + Math.sin(a) * 0.05 + Math.cos(td * 1.9 + j) * 0.06;
        const y = landed ? gy + 0.015 : sy - vfall * td + 0.04 * (1 - Math.exp(-td * 5));
        FLK.add(x, y, z, 0.94, 0.97, 1.0, 0.85 * al, (0.014 + 0.012 * rk) * sc); } }
    im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = true; };

  // ---------------------------------------------------------------------------------------------------------------- CRACK
  SET.crack = (id, k, o = {}) => { const ch = CH[id]; if (!ch) return; const U = uniOf(ch);
    U.uCrack.value = clamp01(k); U.uCrackO.value.copy(o.at || chestOf(id)); U.uCrackR.value = charHeight(ch) * 0.95; U.uT.value = E.T;
    const sh = (o.shake ?? 0.012) * sm(0.55, 1, k); if (sh > 0) { const T = E.T * 40; ch.g.position.x += Math.sin(T * 1.7) * sh; ch.g.position.z += Math.cos(T * 2.3) * sh; ch.g.updateMatrixWorld(true); }
    // ice dust trickling out of the growing cracks
    if (k > 0.2) { const C = crystalsOf(ch), r = rngOf(hashStr(id) + 5);
      for (let j = 0; j < 40; j++) { const s = C.S[(j * 37) % C.S.length]; sampleWorld(s, _p, _n); const ph = (r() + E.T * 0.8) % 1;
        GLW.add(_p.x + _n.x * ph * 0.15, _p.y - ph * 0.5, _p.z + _n.z * ph * 0.15, 0.8, 0.92, 1.0, 0.6 * (1 - ph) * sm(0.2, 0.8, k), 0.012); } }
    ACTIVE.add(ch); };

  // ---------------------------------------------------------------------------------------------------------------- SHATTER
  const shardMat = new THREE.MeshPhysicalMaterial({ name: 'IceShard', color: 0xb4d8ff, roughness: 0.08, metalness: 0, transmission: 0.6, thickness: 0.3, ior: 1.31,
    attenuationColor: new THREE.Color(0x6aa6ea), attenuationDistance: 0.6, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color(0x1a3350), emissiveIntensity: 1, side: THREE.DoubleSide });
  shardMat.userData.snow16 = 0;
  shardMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float fres = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.5); totalEmissiveRadiance += vec3(0.6, 0.82, 1.0) * fres * 1.1; }`); };
  shardMat.customProgramCacheKey = () => 'iceshard16';
  const shardGroup = new THREE.Group(); shardGroup.name = 'IceShards'; scene.add(shardGroup);
  // jittered-grid plates over the faces of a mesh-local box (skip faces in `skip`), each an extruded polygon (thickness th, off out)
  const shardsOfBox = (mesh, half, skip, seed, cell, th, off) => { const r = rngOf(seed), out = [];
    const faces = [['+x', 0, 1], ['-x', 0, -1], ['+y', 1, 1], ['-y', 1, -1], ['+z', 2, 1], ['-z', 2, -1]];
    for (const [nm, ax, sg] of faces) { if (skip.includes(nm)) continue;
      const ua = (ax + 1) % 3, va = (ax + 2) % 3, W = half.getComponent(ua) * 2, Hh = half.getComponent(va) * 2;
      const nu = Math.max(2, Math.round(W / cell)), nv = Math.max(2, Math.round(Hh / cell));
      const G = []; for (let j = 0; j <= nv; j++) { G.push([]); for (let i = 0; i <= nu; i++) {
        const ju = i > 0 && i < nu ? (r() - 0.5) * 0.7 / nu : 0, jv = j > 0 && j < nv ? (r() - 0.5) * 0.7 / nv : 0;
        G[j].push([(i / nu + ju - 0.5) * W, (j / nv + jv - 0.5) * Hh]); } }
      const to3 = (uv, d) => { const p = v3(); p.setComponent(ua, uv[0]); p.setComponent(va, uv[1]); p.setComponent(ax, sg * (half.getComponent(ax) + d)); return p; };
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]];
        const polys = r() < 0.45 ? (r() < 0.5 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) : [q];
        for (const poly of polys) { const bot = poly.map(uv => to3(uv, off)), top = poly.map(uv => to3(uv, off + th * (0.7 + 0.6 * r())));
          const c = top.reduce((s, p) => s.add(p), v3()).add(bot.reduce((s, p) => s.add(p), v3())).multiplyScalar(1 / (2 * poly.length));
          const P = []; const tri = (a, b, cc) => P.push(a.x - c.x, a.y - c.y, a.z - c.z, b.x - c.x, b.y - c.y, b.z - c.z, cc.x - c.x, cc.y - c.y, cc.z - c.z);
          const flip = sg < 0 !== (ax === 1);   // keep the outward winding consistent (DoubleSide anyway)
          for (let k = 1; k < poly.length - 1; k++) { flip ? tri(top[0], top[k + 1], top[k]) : tri(top[0], top[k], top[k + 1]); flip ? tri(bot[0], bot[k], bot[k + 1]) : tri(bot[0], bot[k + 1], bot[k]); }
          for (let k = 0; k < poly.length; k++) { const k2 = (k + 1) % poly.length; tri(bot[k], bot[k2], top[k2]); tri(bot[k], top[k2], top[k]); }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
          const nl = v3(); nl.setComponent(ax, sg);
          out.push({ mesh, g, c, nl, rnd: r(), rnd2: r(), rnd3: r(), top: nm === '+y' }); } } }
    return out; };
  const shardsOf = ch => { if (ch.sh16) return ch.sh16; const list = [];
    for (const k of ['Torso', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const m = ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)); if (!m) continue;
      m.geometry.computeBoundingBox(); const half = m.geometry.boundingBox.getSize(v3()).multiplyScalar(0.5);
      const skip = k === 'Torso' ? [] : k.startsWith('Leg') ? ['+y', '-y'] : [];
      list.push(...shardsOfBox(m, half, skip, hashStr(ch.id + k), 0.5, 0.1, 0.015)); }
    const hm = ch.P.HeadMesh; if (hm) { hm.geometry.computeBoundingBox(); const half = hm.geometry.boundingBox.getSize(v3()).multiplyScalar(0.5 * 0.93);
      list.push(...shardsOfBox(hm, half, ['-y'], hashStr(ch.id + 'H'), 0.42, 0.09, 0.03)); }
    for (const s of list) { s.m = new THREE.Mesh(s.g, shardMat); s.m.visible = false; s.m.frustumCulled = false; s.m.userData.noSnow = true; s.m.name = 'Shard'; shardGroup.add(s.m); }
    ch.sh16 = list; return list; };
  const flashL = new THREE.PointLight(0xcfe6ff, 0, 9, 2); flashL.name = 'ShatterFlash'; scene.add(flashL);
  const _M = new THREE.Matrix4(), _c = v3(), _sc = v3(), _qq = new THREE.Quaternion(), _qf = new THREE.Quaternion();
  SET.shatter = (id, t, tb, o = {}) => { const ch = CH[id]; if (!ch || t < tb) return; const dt = t - tb; if (dt > (o.life ?? 7)) return;
    SET.ice(id, 0); const L = shardsOf(ch); ch.g.updateMatrixWorld(true);
    const core = chestOf(id).add(v3(0, -0.15, 0)), gy = E.gy(core.x, core.z), G = 9.8, spd = o.speed ?? 1, sc = ch.sc / 0.395;
    // the bodies round him (the huggers): no shard starts inside one or flies through one; o.avoidPts = [[x, y, z, r]] (e.g. the lens)
    const av = (o.avoid || E.allChars.filter(c => c !== ch && c.g.visible && c.g.position.distanceTo(ch.g.position) < 2.2).map(c => c.id)).map(a => CH[a]).filter(Boolean);
    const OB = []; for (const c of av) { c.g.updateMatrixWorld(true); for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) if (SET.partBox) OB.push(SET.partBox(c.id, k)); }
    const AP = o.avoidPts || [];
    const hit = (x, y, z, m) => { for (const B of OB) { const dx = x - B.c.x, dy = y - B.c.y, dz = z - B.c.z; let inn = true;
        for (let i = 0; i < 3 && inn; i++) { const A = B.ax[i]; if (Math.abs(dx * A.x + dy * A.y + dz * A.z) > B.h[i] + m) inn = false; } if (inn) return true; }
      for (const q of AP) { const dx = x - q[0], dy = y - q[1], dz = z - q[2]; if (dx * dx + dy * dy + dz * dz < q[3] * q[3]) return true; } return false; };
    const flight = (c, vx, vy, vz, tl, m) => { for (let j = 0; j <= 8; j++) { const tt = tl * j / 8; if (hit(c.x + vx * tt, c.y + vy * tt - 0.5 * G * tt * tt, c.z + vz * tt, m)) return true; } return false; };
    const landT = (c, vy) => { const h0 = Math.max(0.02, c.y - gy - 0.02); return (vy + Math.sqrt(vy * vy + 2 * G * h0)) / G; };
    for (const s of L) { _M.copy(s.mesh.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(s.c.x, s.c.y, s.c.z)); _M.decompose(_c, _qq, _sc);
      if (hit(_c.x, _c.y, _c.z, 0.06)) { s.m.visible = false; continue; }      // crushed between him and a hugger: dust only
      const nW = s.nl.clone().applyQuaternion(_qq);
      const dir = _c.clone().sub(core); dir.y *= 0.4; dir.normalize().lerp(nW, 0.5).normalize();
      const head = s.mesh === ch.P.HeadMesh, sp = (1.4 + 1.8 * s.rnd) * spd * sc;
      let vx = dir.x * sp, vz = dir.z * sp, vy = (1.0 + 2.0 * s.rnd2 + (head ? 1.8 : 0) + (s.top ? 1.2 : 0)) * spd * sc + dir.y * sp * 0.5;
      let tl = landT(_c, vy);
      if (OB.length || AP.length) { if (flight(_c, vx, vy, vz, tl, 0.04)) {
          // try up and over (a steep pop), then straight back out of his own face, else it stays hidden (dust)
          const alts = [[vx * 0.25, vy + 2.2 * sc, vz * 0.25], [nW.x * sp, Math.max(vy, 1.2), nW.z * sp], [-vx, vy, -vz]]; let ok = false;
          for (const [ax, ay, az] of alts) { const t2 = landT(_c, ay); if (!flight(_c, ax, ay, az, t2, 0.04)) { vx = ax; vy = ay; vz = az; tl = t2; ok = true; break; } }
          if (!ok) { s.m.visible = false; continue; } } }
      const ax = v3(s.rnd - 0.5, s.rnd2 - 0.5, s.rnd3 - 0.5).normalize(), w = 5 + 9 * s.rnd3;
      const ta = Math.min(dt, tl); const P = v3(_c.x + vx * ta, _c.y + vy * ta - 0.5 * G * ta * ta, _c.z + vz * ta);
      const q = _qq.clone().premultiply(_qf.setFromAxisAngle(ax, w * ta));
      if (dt > tl) { const u = dt - tl, sl = (1 - Math.exp(-u * 5)) / 5 * 0.35; P.x += vx * sl; P.z += vz * sl; P.y = gy + 0.015 * sc;
        const nl = s.nl.clone().applyQuaternion(q); const flat = new THREE.Quaternion().setFromUnitVectors(nl, nl.y >= 0 ? UP : v3(0, -1, 0)).multiply(q);
        q.slerp(flat, sm(0, 0.12, u)); }
      const melt = 1 - sm(tl + 1.8 + s.rnd * 1.2, tl + 3.0 + s.rnd * 1.2, dt);
      s.m.position.copy(P); s.m.quaternion.copy(q); s.m.scale.copy(_sc).multiplyScalar(Math.max(0.001, melt)); s.m.visible = melt > 0.01; }
    // ice dust + glints blowing out, the cold flash
    const r = rngOf(hashStr(id) + 404), H = charHeight(ch);
    for (let j = 0; j < 260; j++) { const a = r() * 6.283, el = (r() - 0.3) * 1.4, sp = (2.5 + 5 * r()) * sc; const tt = Math.min(dt, 1.6);
      const dr = (1 - Math.exp(-tt * 2.2)) / 2.2;
      const x = core.x + Math.cos(a) * Math.cos(el) * sp * dr, z = core.z + Math.sin(a) * Math.cos(el) * sp * dr, y = core.y + (r() - 0.5) * H * 0.8 + Math.sin(el) * sp * dr - 0.6 * tt * tt;
      const al = (1 - sm(0.2, 1.2 + r() * 0.4, dt)) * (0.5 + 0.5 * r()); if (al > 0.01) GLW.add(x, Math.max(gy + 0.02, y), z, 0.82, 0.93, 1.0, al, 0.012 + 0.02 * r()); }
    if (dt < 0.6) { flashL.position.copy(core).add(v3(0, 0.3, 0)); flashL.intensity = 9 * Math.exp(-dt * 7); flashL.visible = true; }
    ACTIVE.add(ch); };

  // ---------------------------------------------------------------------------------------------------------------- MELT
  const puddleTex = E.canvasTex(256, 256, (c, w) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, w); const r = rngOf(77);
    c.fillStyle = '#fff'; c.beginPath(); const N = 40; for (let i = 0; i <= N; i++) { const a = i / N * 6.283, rr = w * (0.36 + 0.08 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7) + 0.03 * r());
      const x = w / 2 + Math.cos(a) * rr, y = w / 2 + Math.sin(a) * rr; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.fill();
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w / 2 + (r() - 0.5) * w * 0.8, w / 2 + (r() - 0.5) * w * 0.8, w * (0.04 + 0.05 * r()), 0, 6.283); c.fill(); } });
  const puddleMat = new THREE.MeshStandardMaterial({ name: 'IcePuddle', color: 0x4a6f96, roughness: 0.03, metalness: 0.4, transparent: true, opacity: 0.5, alphaMap: puddleTex,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, emissive: 0x0a1a2c });
  puddleMat.userData.snow16 = 0;
  const puddles = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), puddleMat); m.visible = false; m.renderOrder = 2; m.userData.noSnow = true; m.name = 'IcePuddle'; scene.add(m); return m; });
  let puddleN = 0;
  const shellsOf = ch => { if (ch.shell16) return ch.shell16; const list = [];
    for (const n of ch.ice16list || []) { const d = n.userData.ice16; const s = new THREE.Mesh(n.geometry, d.ice); s.userData.ice16shell = true; s.userData.noSnow = true;
      s.scale.setScalar(1.025); s.visible = false; s.name = 'IceShell'; n.add(s); list.push(s); }
    ch.shell16 = list; return list; };
  SET.melt = (id, k, o = {}) => { const ch = CH[id]; if (!ch) return; k = clamp01(k);
    if (k <= 0.001) { SET.ice(id, 1, o); return; }
    SET.ice(id, 1, o); iceOn(ch, false); const U = ch.U16, H = charHeight(ch), gy = ch.g.position.y;
    const S = shellsOf(ch); for (const s of S) s.visible = k < 0.999;
    U.uCut.value = gy + (1 - k) * H * 1.06 - 0.03; U.uT.value = E.T;
    SET.frost(id, 0, { pale: 0.6 * (1 - sm(0.4, 1, k)), crystals: false });
    // drips: from the melt line and the ice below it, falling to the puddle
    const C = crystalsOf(ch), r = rngOf(hashStr(id) + 31); const gY = E.gy(ch.g.position.x, ch.g.position.z);
    if (k < 0.999) for (let j = 0; j < 60; j++) { const s = C.S[Math.floor(r() * C.S.length)]; sampleWorld(s, _p, _n); if (_p.y > U.uCut.value) continue;
      const ph = (r() + E.T * (0.7 + 0.6 * r())) % 1, fall = Math.min(_p.y - gY, ph * ph * 4.9 * 0.9);
      FLK.add(_p.x + _n.x * 0.03, _p.y - fall, _p.z + _n.z * 0.03, 0.75, 0.88, 1.0, 0.75 * (1 - ph * 0.5), 0.012); }
    // the puddle
    if (o.puddle !== false && puddleN < puddles.length) { const pm = puddles[puddleN++]; const s = (0.35 + 0.75 * sm(0, 0.9, k)) * ch.sc / 0.395;
      pm.position.set(ch.g.position.x, gY + 0.012, ch.g.position.z); pm.scale.set(s, 1, s); pm.rotation.y = (hashStr(id) % 628) / 100; pm.visible = true; }
    ACTIVE.add(ch); };

  // ---------------------------------------------------------------------------------------------------------------- reset
  ST.iceReset = () => { for (const ch of ACTIVE) { const U = ch.U16;
      if (U) { U.uFrost.value = 0; U.uPale.value = 0; U.uWarm.value = 0; U.uCrack.value = 0; U.uCut.value = 1e5; }
      if (ch.isIce16) iceOn(ch, false);
      if (ch.cry16) { ch.cry16.im.count = 0; ch.cry16.im.visible = false; }
      if (ch.shell16) for (const s of ch.shell16) s.visible = false;
      if (ch.sh16) for (const s of ch.sh16) s.m.visible = false; }
    ACTIVE.clear(); FLK.reset(); GLW.reset(); warmL.intensity = 0; flashL.intensity = 0; warmL.visible = flashL.visible = false;
    for (const p of puddles) p.visible = false; puddleN = 0;
    for (const p of Object.values(PROPS)) { p.visible = false; } };
}
