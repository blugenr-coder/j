// s14 PROTOTYPE B "detailed" (web/story/proto/detailed/dragonsB.js). NOT wired into the story: a candidate replacement for
// dragons14.js. The models are Blender-built skinned GLBs (src/models/proto_detailed_dragons.py -> assets/proto_detailed_dad.glb,
// assets/proto_detailed_dan.glb): an SDF-sculpted body meshed with surface nets, a real armature (~70 bones), eyelids, teeth,
// horns, claws, dorsal blades, wing bones with membranes. This module loads them (top-level await: import it, then build),
// gives them their shaders and poses them.
//
//   import { build } from './proto/detailed/dragonsB.js';
//   const DR = build(E, { parent: E.scene });       // { dad, dan, holdMia, rideMia, catchOpts }
//   const d = DR.dad;  d.g.visible = true; d.g.position.copy(feet); d.g.rotation.y = heading (0 = facing +Z);
//   d.pose(t, o)       PURE function of (t, o): every bone is reset to its rest pose and re-posed, every uniform re-set.
//     o = { mouth 0..1 (jaw open; roar = 1), wings 0 folded .. 1 spread, flap (phase rad, undefined = none),
//           neck number (-1 dip / lower .. 0 .. +1 raised back) or { lift, yaw, curl }, look [yaw, pitch] (head),
//           claw { side 'R'|'L', reach 0..1, up 0..1 (palm up, cupped), close 0..1, lift 0..1 },
//           gulp 0..1 (one swallow: the bolus runs from the jaw down the neck, the throat glows; the belly glows after),
//           glow 0..1 (throat + belly inner lava glow), roar 0..1 (whole-body roar: neck up, arms out, wings spread, jaw open),
//           blink (false = no blinks), lids 0..1 (1 = wide open, 0 = shut), squint 0..1, gaze [yaw, pitch] (eyes),
//           breathe 0..1 (default 1), stance (dan: 0 standing on four, 1 sitting up), fly 0..1 (legs tucked, body level) }
//   d.palm('R'|'L') -> { p, up, fwd } (world) the palm pad socket;   d.back() -> { p, up, fwd } the rider's seat (Daniel: between the
//   shoulders and the hips; Dad: on the upper back);   d.mouth(), d.headPt(), d.chestPt() (the flour patch) world points;
//   d.H standing head-top height, d.who, d.mats, d.bones.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

const loader = new GLTFLoader();
const [GLB_DAD, GLB_DAN] = await Promise.all(['dad', 'dan'].map(w => loader.loadAsync(`../assets/proto_detailed_${w}.glb`)));
export const META = {};
for (const [w, g] of [['dad', GLB_DAD], ['dan', GLB_DAN]]) { g.scene.traverse(o => { if (o.userData && o.userData.meta) META[w] = JSON.parse(o.userData.meta); }); }

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
const frac = x => x - Math.floor(x);

// ------------------------------------------------------------------------------------------------ shaders
const NOISE = /* glsl */`
vec3 h33(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453123); }
float h13(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
// worley: x = F1, y = F2, z = cell id hash
vec3 worley(vec3 p){ vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; float id = 0.0;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 g = vec3(float(x),float(y),float(z)); vec3 o = h33(i+g)*0.85+0.075; vec3 r = g+o-f; float d = dot(r,r);
    if(d<d1){ d2=d1; d1=d; id=h13(i+g); } else if(d<d2){ d2=d; } }
  return vec3(sqrt(d1), sqrt(d2), id); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
// (finish) worley with the offset to the nearest feature point's y (w = r.y): for the sloped scales
vec4 worley4(vec3 p){ vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; float id = 0.0; float ry = 0.0;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 g = vec3(float(x),float(y),float(z)); vec3 o = h33(i+g)*0.85+0.075; vec3 r = g+o-f; float d = dot(r,r);
    if(d<d1){ d2=d1; d1=d; id=h13(i+g); ry = r.y; } else if(d<d2){ d2=d; } }
  return vec4(sqrt(d1), sqrt(d2), id, ry); }
vec3 perturbH(vec3 pos, vec3 n, float h){ vec3 dpdx = dFdx(pos), dpdy = dFdy(pos); float dhdx = dFdx(h), dhdy = dFdy(h);
  vec3 r1 = cross(dpdy, n), r2 = cross(n, dpdx); float det = dot(dpdx, r1); vec3 g = sign(det) * (dhdx * r1 + dhdy * r2);
  return normalize(abs(det) * n - g); }
`;

// (finish) the colour HOLD: under a strongly coloured key (the crater's lava light, the dawn) the lit diffuse is pulled back toward the
// albedo's own hue at the same luminance (uHold), the env / Fresnel sheen is turned down (uSpecK) and very bright diffuse is rolled off
// before AgX (uRoll): AgX bleaches hot saturated light to pastel, which made Dad pale pink and Daniel chalk grey on the summit.
// (finish) the summit wash: the crater's point lights (650 at ~20 m) drive a dragon's lit side 3-5x past white, AgX turns that salmon /
// chalk. The dragons' point-light irradiance goes through a soft knee (uPtK): a lamp's warmth stays, its overload is gone.
const PT_GLSL = THREE.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );',
  'getPointLightInfo( pointLight, geometryPosition, directLight ); { float pm = max(directLight.color.r, max(directLight.color.g, directLight.color.b)); directLight.color *= 1.0 / (1.0 + uPtK * pm); }');
const HOLD_GLSL = /* glsl */`
  { vec3 lw = vec3(0.2126, 0.7152, 0.0722); vec3 alb = max(diffuseColor.rgb, vec3(1e-4));
    float Ll = dot(totalDiffuse, lw), La = dot(alb, lw);
    vec3 held = mix(totalDiffuse, alb / La * Ll, uHold);
    float mx = max(held.r, max(held.g, held.b)), kn = uKnee;   // a soft knee on the brightest channel (a lava-lit red channel at 3-4x)
    if (mx > kn) held *= (kn + (mx - kn) / (1.0 + (mx - kn) * uRoll)) / mx;
    outgoingLight = held + totalSpecular * uSpecK + totalEmissiveRadiance;
    // AgX mixes a share of each channel into the others before its curve (the 'inset'): a strongly lit red turns salmon, a blue turns
    // chalk. uAgXc = its inverse (in sRGB): blended in by uAgX, the dragons keep their saturation through the tone mapper.
    outgoingLight = mix(outgoingLight, uAgXc * outgoingLight, uAgX); }`;

function skinMat(U, o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.56, metalness: 0, side: o.side ?? THREE.FrontSide, envMapIntensity: 0.9 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 uv1; attribute vec2 uv2; attribute vec2 uv3; varying vec3 vRest; varying vec2 vU0; varying vec2 vU1; varying vec2 vU2; varying vec2 vU3; varying vec3 vWN; varying vec3 vWPos;
        uniform float uGulpS, uGulpK, uGulpW, uBrowIn;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRest = position; vU0 = vec2(uv.x, 1.0 - uv.y); vU1 = vec2(uv1.x, 1.0 - uv1.y); vU2 = vec2(uv2.x, 1.0 - uv2.y); vU3 = vec2(uv3.x, 1.0 - uv3.y);   // (glTF flips V)
        { float gq = (vU0.y - uGulpS) / uGulpW; float b = exp(-gq * gq) * uGulpK * step(0.0, vU0.y) * (1.0 - vU3.x); transformed += objectNormal * b * (0.55 + 0.45 * vU0.x); }
        transformed -= objectNormal * vU1.y * uBrowIn;   // (review) Dad: flatten the bald brow ridges (they read as two big domes from above)`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vWN = normalize(mat3(modelMatrix) * objectNormal); vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vRest; varying vec2 vU0; varying vec2 vU1; varying vec2 vU2; varying vec2 vU3; varying vec3 vWN; varying vec3 vWPos;
        uniform float uScale, uPlate, uBump, uGulpS, uGulpK, uGulpW, uGlow, uBellyGlow, uSChest, uSHead, uRim, uSil, uHeadK, uHK;
        uniform float uGlowSide; uniform float uFlour, uSootK, uSinge, uBlushK, uBlushR, uMouthGlow, uHold, uSpecK, uRoll, uKnee, uAgX, uPtK; uniform mat3 uAgXc;
        uniform vec3 uRimCol, uLava, uFlourCol, uSingeCol, uBlushCol, uBlushA, uBlushB;
        ${NOISE}
        float gH; float gEdge; float gId;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float belly = vU0.x, flour = vU1.x * uFlour, soot = vU1.y * uSootK, fabric = vU2.x, wet = vU3.y, headm = vU3.x;
          // scales: worley cells on the rest position. (finish) finer, and SLOPED (each scale rises toward its lower, free edge, so they
          // read as overlapping scales, not round pebbles); smaller again on the head (headm: the head mask)
          float hd = max(headm, smoothstep(uSHead - 0.55 * uHK, uSHead + 0.1 * uHK, vU0.y));
          float sK = uScale * mix(1.0, uHeadK, hd);
          vec4 w = hd < 0.5 ? worley4(vRest * uScale) : worley4(vRest * uScale * uHeadK);
          if (hd > 0.02 && hd < 0.98) { vec4 w1 = worley4(vRest * uScale), w2 = worley4(vRest * uScale * uHeadK); float mh = smoothstep(0.0, 1.0, hd);
            w = vec4(mix(w1.xy, w2.xy, mh), mh < 0.5 ? w1.z : w2.z, mix(w1.w, w2.w, mh)); }
          float edge = w.y - w.x; gEdge = edge; gId = w.z;
          float slope = clamp(0.5 + w.w * 1.3, 0.0, 1.0);
          float cellH = smoothstep(0.0, 0.3, edge) * (0.72 + 0.28 * slope) * (0.85 + 0.15 * w.z);
          // fade the scales out before they alias (full-body distance): they then read as a fine texture, not sandpaper
          float aa = 1.0 - smoothstep(0.07, 0.2, length(fwidth(vRest * sK)));
          float sc = aa * (1.0 - belly) * (1.0 - flour) * (1.0 - fabric) * (1.0 - wet) * (1.0 - soot * 0.85);
          // belly plates along s (the spine arc length)
          float pl = fract(vU0.y / uPlate); float plateH = smoothstep(0.0, 0.12, pl) * smoothstep(1.0, 0.8, pl);
          gH = cellH * sc + plateH * belly * (1.0 - flour) * (1.0 - headm) * 1.4;
          // albedo: dark grooves (softer than before), a per-scale tint, a lighter free edge
          diffuseColor.rgb *= mix(1.0, 0.84 + 0.16 * smoothstep(0.0, 0.18, edge), sc);
          diffuseColor.rgb *= 1.0 + ((w.z - 0.5) * 0.1 + (slope - 0.5) * 0.08) * sc;
          diffuseColor.rgb *= mix(1.0, 0.82 + 0.18 * plateH, belly * (1.0 - flour) * (1.0 - headm));
          // flour (painted here, option flour 0..1): a powdery white with a speckle
          float sp = vn(vRest * uScale * 7.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, uFlourCol * (0.9 + 0.12 * sp), clamp(flour, 0.0, 1.0));
          // Daniel's singed brows (option singe 0..1) and the spicy blush (option blush 0..1)
          { float sg = clamp(vU1.y * uSinge * 1.3, 0.0, 1.0), ash = vn(vRest * uScale * 3.0);   // charcoal, with grey ash flecks at the edge
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(uSingeCol, vec3(0.32, 0.3, 0.29), smoothstep(0.55, 0.8, ash) * (1.0 - sg) * 1.6) * (0.8 + 0.4 * ash), sg * 0.95); }
          // (review) Dad's bald singed patches: the baked pink core blew out to pale bulbs under the warm looks -> a darker, duller
          // raw-skin red with soot, so the brow ridge reads as 'burnt off', not as two pale lumps
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.40, 0.06, 0.04) * (0.85 + 0.3 * vn(vRest * uScale * 2.0)), clamp(soot * 1.2, 0.0, 1.0) * 0.75);
          float bd = min(length(vRest - uBlushA), length(vRest - uBlushB));
          diffuseColor.rgb = mix(diffuseColor.rgb, uBlushCol, smoothstep(uBlushR, uBlushR * 0.25, bd) * uBlushK * headm * 0.75);
          float fab = 0.5 + 0.5 * sin(atan(vRest.x, vRest.z + 0.0001) * 70.0);
          gH += fabric * (fab * 0.7 + 0.3 * vn(vRest * uScale * 4.0));
          diffuseColor.rgb *= mix(1.0, 0.85 + 0.15 * fab, fabric);
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.95, vU1.x * uFlour); roughnessFactor = mix(roughnessFactor, 0.62, vU1.y * uSootK); roughnessFactor = mix(roughnessFactor, 0.88, vU2.x);
        roughnessFactor = mix(roughnessFactor, 0.22, vU3.y); roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.85, vU0.x);
        roughnessFactor *= 0.9 + 0.2 * smoothstep(0.0, 0.25, gEdge);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = perturbH(-vViewPosition, normal, gH * uBump);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float s = vU0.y; float nohead = 1.0 - vU3.x;
          float neck = smoothstep(uSChest - 0.4, uSChest + 0.6, s) * (1.0 - smoothstep(uSHead - 2.2, uSHead - 0.6, s)) * step(0.0, s);
          float gq = (s - uGulpS) / (uGulpW * 1.3); float bol = exp(-gq * gq) * step(0.0, s) * step(0.001, uGulpK);
          float fl = 0.6 + 0.4 * vn(vRest * 3.0 + vec3(0.0, -uGulpS * 2.0, 0.0));
          float th = (bol * 3.2 + uGlow * neck * 0.9) * (uGlowSide + (1.0 - uGlowSide) * vU0.x) * fl * nohead;   // (review) Daniel: the glow stays on the belly (orange over blue skin read as a pink band)
          float bg = uBellyGlow * vU0.x * (1.0 - smoothstep(uSChest, uSChest + 1.2, s)) * smoothstep(uSChest - 4.0, uSChest - 1.5, s) * fl;
          totalEmissiveRadiance += uLava * (th + bg * 1.6) * (1.0 - vU1.x * uFlour * 0.6);
          totalEmissiveRadiance += uLava * uMouthGlow * vU3.y * 2.2 * fl;   // the lava in the open mouth (the inner mouth only)
          vec3 Vw = normalize(cameraPosition - vWPos); float fr = pow(1.0 - clamp(dot(normalize(vWN), Vw), 0.0, 1.0), 3.0);
          totalEmissiveRadiance += uRimCol * fr * uRim * mix(vec3(1.0), diffuseColor.rgb * 2.2, 0.5) * (1.0 - 0.7 * vU1.y * uSootK); }`)
      .replace('#include <lights_fragment_begin>', PT_GLSL).replace('#include <opaque_fragment>', HOLD_GLSL + '\n#include <opaque_fragment>')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.0), uSil);`);
  };
  m.customProgramCacheKey = () => 'protoB_skin2_' + (o.side ?? 0);
  return m;
}

function membraneMat(U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.8 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vU0; varying vec3 vRest; varying vec3 vWPos2; varying vec3 vWN2;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvU0 = vec2(uv.x, 1.0 - uv.y); vRest = position;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos2 = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN2 = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vU0; varying vec3 vRest; varying vec3 vWPos2; varying vec3 vWN2; uniform float uScale, uBump, uSil, uTrans, uHold, uSpecK, uRoll, uKnee, uAgX, uPtK; uniform mat3 uAgXc; uniform vec3 uSunDir, uRimCol; ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float wr = vn(vRest * uScale * 0.9) * 0.6 + vn(vRest * uScale * 2.7) * 0.4;   // leathery wrinkles
        diffuseColor.rgb *= 0.9 + 0.16 * wr;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = perturbH(-vViewPosition, normal, (vU0.x * 1.6 + wr * 0.5) * uBump);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 Vw = normalize(cameraPosition - vWPos2); float back = pow(clamp(dot(-Vw, normalize(uSunDir)), 0.0, 1.0), 2.0);
          totalEmissiveRadiance += diffuseColor.rgb * (uTrans * (0.25 + 0.75 * back)) * (1.0 - vU0.y * 0.7) * (1.0 - vU0.x * 0.5); }`)
      .replace('#include <lights_fragment_begin>', PT_GLSL).replace('#include <opaque_fragment>', HOLD_GLSL + '\n#include <opaque_fragment>')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.0), uSil);');
  };
  m.customProgramCacheKey = () => 'protoB_membrane2';
  return m;
}

function plainMat(U, o, hold = false) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, ...o });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSil, uHold, uSpecK, uRoll, uKnee, uAgX, uPtK; uniform mat3 uAgXc;')
      .replace('#include <lights_fragment_begin>', PT_GLSL).replace('#include <opaque_fragment>', (hold ? HOLD_GLSL : '') + '\n#include <opaque_fragment>')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.0), uSil);'); };
  m.customProgramCacheKey = () => 'protoB_plain2_' + hold + JSON.stringify(o);
  return m;
}

// ------------------------------------------------------------------------------------------------ one dragon
const LOOK = {   // per-character shading constants (finish: finer scales; the colour hold)
  dad: { scale: 7.0, headK: 1.7, plate: 0.42, bump: 0.03, rim: 0xff8a60, rimK: 0.16, lava: 0xff6a10, trans: 0.32, hold: 0.55, specK: 0.6, roll: 0.8,
    flour: 0xf6f2ea, singe: 0x2a1a18, blush: 0xff6a70 },
  dan: { scale: 17.0, headK: 1.6, plate: 0.15, bump: 0.016, rim: 0x9fd8ff, rimK: 0.18, lava: 0xff9a30, trans: 0.36, hold: 0.55, specK: 0.6, roll: 0.8,
    flour: 0xf6f2ea, singe: 0x16120f, blush: 0xff4f6e },
};
const lin = h => new THREE.Color(h);
// the AgX pre-compensation (see HOLD_GLSL): sRGB -> Rec2020 -> AgX inset^-1 -> sRGB (three r170's AgXToneMapping constants)
const AGXC = (() => { const R = new THREE.Matrix3().set(0.6274, 0.3293, 0.0433, 0.0691, 0.9195, 0.0113, 0.0164, 0.0880, 0.8956);
  const I = new THREE.Matrix3().set(0.856627153315983, 0.0951212405381588, 0.0482516061458583, 0.137318972929847, 0.761241990602591, 0.101439036467562, 0.11189821299995, 0.0767994186031903, 0.811302368396859);
  const S = new THREE.Matrix3().set(1.6605, -0.5876, -0.0728, -0.1246, 1.1329, -0.0083, -0.0182, -0.1006, 1.1187);
  return S.multiply(I.invert()).multiply(R); })();   // (THREE.Color(hex) converts sRGB -> linear working space)

export function makeDragonB(E, who) {
  const src = who === 'dad' ? GLB_DAD : GLB_DAN, meta = META[who], LK = LOOK[who];
  const g = new THREE.Group(); g.name = 'protoB_' + who;
  const model = skClone(src.scene); g.add(model);
  const bl = meta.blush || [[0, 0, 0], [0, 0, 0], 0.1];
  const U = { uScale: { value: LK.scale }, uPlate: { value: LK.plate }, uBump: { value: LK.bump }, uGulpS: { value: -10 }, uGulpK: { value: 0 },
    uGulpW: { value: who === 'dad' ? 0.55 : 0.16 }, uGlow: { value: 0 }, uBellyGlow: { value: 0 }, uSChest: { value: meta.s_chest }, uSHead: { value: meta.s_head }, uHeadK: { value: LK.headK }, uHK: { value: meta.hk },
    uRim: { value: LK.rimK }, uRimCol: { value: lin(LK.rim) }, uLava: { value: lin(LK.lava) }, uSil: { value: 0 },
    uTrans: { value: LK.trans }, uSunDir: { value: v3(0.3, 0.6, -0.7) },
    uFlour: { value: 1 }, uFlourCol: { value: lin(LK.flour) }, uSootK: { value: who === 'dad' ? 1 : 0 }, uBrowIn: { value: who === 'dad' ? 0.1 : 0 }, uGlowSide: { value: who === 'dad' ? 0.35 : 0.06 }, uSinge: { value: 0 }, uSingeCol: { value: lin(LK.singe) },
    uBlushK: { value: 0 }, uBlushCol: { value: lin(LK.blush) }, uBlushA: { value: v3(...bl[0]) }, uBlushB: { value: v3(...bl[1]) }, uBlushR: { value: bl[2] },
    uMouthGlow: { value: 0 }, uHold: { value: LK.hold }, uSpecK: { value: LK.specK }, uRoll: { value: LK.roll }, uKnee: { value: LK.knee ?? 0.9 },
    uAgX: { value: E.renderer && E.renderer.toneMapping !== THREE.AgXToneMapping ? 0 : (LK.agx ?? 0.9) }, uAgXc: { value: AGXC }, uPtK: { value: LK.ptK ?? 2.0 } };
  const mats = {
    skin: skinMat(U), lids: skinMat(U, { side: THREE.DoubleSide }), membrane: membraneMat(U),
    eye: plainMat(U, { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4 }),
    glint: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
    ivory: plainMat(U, { roughness: 0.42, envMapIntensity: 0.9 }), spike: plainMat(U, { roughness: 0.5 }, true),
    string: plainMat(U, { roughness: 0.85 }),
    tongue: plainMat(U, { roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25 }, true),
    lens: new THREE.MeshPhysicalMaterial({ color: 0xe6f2ff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 1.8, side: THREE.DoubleSide }),
    tear: new THREE.MeshPhysicalMaterial({ color: 0xeef8ff, roughness: 0.02, metalness: 0, transparent: true, opacity: 0, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02,
      envMapIntensity: 2.4, emissive: 0xc4e2ff, emissiveIntensity: 0.9 }),
  };
  const meshes = {};
  let skel = null;
  model.traverse(o => {
    if (o.isSkinnedMesh) {
      const nm = o.name.replace(/[._]\d+$/, '');
      o.material = nm === 'lids' ? mats.lids : mats[o.material.name in mats ? o.material.name : 'skin'];
      o.castShadow = !['glint', 'lens', 'tear'].includes(nm); o.receiveShadow = !['lens', 'tear'].includes(nm); o.frustumCulled = false; meshes[nm] = o; skel = o.skeleton;
      if (nm === 'lens' || nm === 'tear') o.renderOrder = 2;
    }
  });
  const bones = {}; for (const b of skel.bones) bones[b.name] = b;
  // rest data (the model at identity)
  model.updateMatrixWorld(true);
  const REST = {};
  const _q = new THREE.Quaternion();
  for (const [n, b] of Object.entries(bones)) REST[n] = { q: b.quaternion.clone(), p: b.position.clone(), s: b.scale.clone(), Qw: b.getWorldQuaternion(new THREE.Quaternion()), Pw: b.getWorldPosition(v3()),
    Mi: b.matrixWorld.clone().invert() };
  const restDir = n => { const bb = meta.bones[n]; return v3(...bb[1]).sub(v3(...bb[0])).normalize(); };
  const _qa = new THREE.Quaternion();
  const dirNow = n => { const q = bones[n].getWorldQuaternion(new THREE.Quaternion()).multiply(_qa.copy(REST[n].Qw).invert()); return restDir(n).applyQuaternion(q); };
  // ---- absolute (model-space) target rotations -> per-bone deltas (D_i = A_parent^-1 A_i), cached per rig constant
  const basisM = (x, y) => { const X1 = x.clone().normalize(), Z1 = v3().crossVectors(X1, y).normalize(), Y1 = v3().crossVectors(Z1, X1); return new THREE.Matrix4().makeBasis(X1, Y1, Z1); };
  const absRot = (n, dir, restUp, up) => { const r = restDir(n), d0 = dir.clone().normalize();
    if (!up) return new THREE.Quaternion().setFromUnitVectors(r, d0);
    const m = basisM(d0, up).multiply(basisM(r, restUp).transpose()); return new THREE.Quaternion().setFromRotationMatrix(m); };
  const twistAbout = (q, axis) => { const p = v3(q.x, q.y, q.z).projectOnVector(axis); const t = new THREE.Quaternion(p.x, p.y, p.z, q.w); return t.length() < 1e-6 ? new THREE.Quaternion() : t.normalize(); };
  const slerpI = (q, k) => new THREE.Quaternion().slerp(q, k);
  const preD = (n, q) => { if (!bones[n]) return; (D[n] = D[n] || new THREE.Quaternion()).premultiply(q); };
  // the wing plane normals (L / R) and hinge axes, from the rest skeleton
  const wingN = {};
  for (const sd of ['L', 'R']) { const r = REST['wingUp_' + sd].Pw, e = REST['wingFore_' + sd].Pw, w = REST['wingHand_' + sd].Pw;
    const n = v3().crossVectors(e.clone().sub(r), w.clone().sub(r)).normalize(); if (n.y < 0) n.negate(); wingN[sd] = n; }
  const MX = (v, sd) => sd === 'L' ? v.clone() : v3(-v.x, v.y, v.z);
  const FOLD = who === 'dad'
    ? { up: v3(0.32, 0.8, -0.5), fore: v3(0.14, -0.94, -0.18), f: [v3(0.18, 0.93, -0.32), v3(0.22, 0.9, -0.38), v3(0.26, 0.85, -0.45), v3(0.3, 0.77, -0.56)], n: v3(0.94, 0.05, 0.33) }
    : { up: v3(0.42, 0.62, -0.66), fore: v3(0.2, -0.32, -0.92), f: [v3(0.02, 0.42, 0.9), v3(0.06, 0.36, 0.93), v3(0.1, 0.3, 0.95), v3(0.14, 0.22, 0.96)], n: v3(0.8, 0.6, 0.0) };
  const foldD = {};
  for (const sd of ['L', 'R']) { const rn = wingN[sd], tn = MX(FOLD.n, sd).normalize();
    const Au = absRot('wingUp_' + sd, MX(FOLD.up, sd), rn, tn), Af = absRot('wingFore_' + sd, MX(FOLD.fore, sd), rn, tn);
    foldD['wingUp_' + sd] = Au; foldD['wingFore_' + sd] = Au.clone().invert().multiply(Af); foldD['wingHand_' + sd] = new THREE.Quaternion();
    for (let i = 0; i < 4; i++) { const Ai = absRot(`wingF${i}_${sd}`, MX(FOLD.f[i], sd), rn, tn); foldD[`wingF${i}_${sd}`] = Af.clone().invert().multiply(Ai); } }

  // ---- (finish) THE FIST HOLD: a two-bone IK puts the palm pad at a hold point in front of the chest, the palm turned to face forward
  // (the held child's back against it), the fingers level, pointing in across the body, so they can wrap round her side and front
  const ARM = {};
  for (const sd of ['L', 'R']) { const S0 = REST['upperarm_' + sd].Pw, E0 = REST['forearm_' + sd].Pw, W0 = REST['hand_' + sd].Pw;
    ARM[sd] = { S0, L1: E0.distanceTo(S0), L2: W0.distanceTo(E0) }; }
  const AL = ARM.R.L1 + ARM.R.L2;
  // hold frame (R side; L mirrored): the pad point relative to the shoulder in arm lengths, the palm normal, the elbow pole
  const FISTDEF = { at: v3(0.13, 0.17, 0.88), n: v3(0.3, 0.0, 1.0), pole: v3(-1.0, -0.7, -0.35) };
  const armIK = (sd, padT, nT, pole) => { const A = ARM[sd];
    nT = nT.clone().normalize(); const fT = v3().crossVectors(v3(0, 1, 0), nT).normalize(); if (sd === 'L') fT.negate();
    const Ah = absRot('hand_' + sd, fT, restDir('sock_palm_' + sd), nT);
    const W = padT.clone().sub(REST['sock_palm_' + sd].Pw.clone().sub(REST['hand_' + sd].Pw).applyQuaternion(Ah));
    const dv = W.clone().sub(A.S0), dn = dv.clone().normalize(), d = Math.min(dv.length(), (A.L1 + A.L2) * 0.995);
    const a = (A.L1 * A.L1 - A.L2 * A.L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A.L1 * A.L1 - a * a));
    const pp = pole.clone().addScaledVector(dn, -pole.dot(dn)).normalize();
    const El = A.S0.clone().addScaledVector(dn, a).addScaledVector(pp, h), Wl = A.S0.clone().addScaledVector(dn, d);
    const Au = absRot('upperarm_' + sd, El.clone().sub(A.S0)); let Af = absRot('forearm_' + sd, Wl.clone().sub(El));
    const rel = Af.clone().invert().multiply(Ah), tw = twistAbout(rel, restDir('forearm_' + sd)); Af = Af.clone().multiply(slerpI(tw, 0.5));
    return { ['upperarm_' + sd]: Au, ['forearm_' + sd]: Au.clone().invert().multiply(Af), ['hand_' + sd]: Af.clone().invert().multiply(Ah) }; };
  const fistAt = (sd, c) => { const at = c.at ? v3(...c.at) : MX(FISTDEF.at, sd).multiplyScalar(AL).add(ARM[sd].S0);
    if (c.lift) at.y += c.lift * AL * 0.12; return armIK(sd, at, c.n ? v3(...c.n) : MX(FISTDEF.n, sd), MX(FISTDEF.pole, sd)); };
  const FIST0 = { L: fistAt('L', {}), R: fistAt('R', {}) };
  // the finger chains, their curl axes (rest, model space: toward the palm = CURL * angle) and the spread to undo in a fist
  const CHAINS = {}, CURLAX = {}, SPREAD = {};
  for (const sd of ['L', 'R']) { const back = restDir('sock_palm_' + sd).negate(), hf = restDir('hand_' + sd);
    CHAINS[sd] = [0, 1, 2].map(i => [`fing${i}a_${sd}`, `fing${i}b_${sd}`]).concat([[`thumba_${sd}`, `thumbb_${sd}`]]);
    for (const ch of CHAINS[sd]) for (const n of ch) CURLAX[n] = v3().crossVectors(restDir(n), back).normalize();
    for (let i = 0; i < 3; i++) { const n = `fing${i}a_${sd}`, fd = restDir(n).addScaledVector(back, -restDir(n).dot(back)).normalize(), h0 = hf.clone().addScaledVector(back, -hf.dot(back)).normalize();
      SPREAD[n] = { ax: back, a: Math.atan2(v3().crossVectors(h0, fd).dot(back), h0.dot(fd)) }; } }
  // per bone: the vertices it carries (>= 0.3 weight), for the grip contact solve
  const VB = {};
  { const ids = {}; skel.bones.forEach((b, i) => { ids[i] = b.name; });
    for (const [nm, m] of Object.entries(meshes)) { if (['lens', 'tear', 'glint'].includes(nm)) continue; const geo = m.geometry, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
      for (let i = 0; i < geo.attributes.position.count; i++) for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w < 0.3) continue; const bn = ids[si.getComponent(i, k)];
        if (!/^(fing|thumb|hand_|forearm_)/.test(bn)) continue; (VB[bn] = VB[bn] || []).push([m, i]); } } }
  const EY = meta.eyes;
  const D = {};   // per-pose accumulated model-space deltas
  const GB = {};  // (finish) the finger bones' deltas before the curl (the grip solve curls on top of these)
  const rotA = (n, axis, a) => { if (!bones[n] || !a) return; const q = new THREE.Quaternion().setFromAxisAngle(axis, a); (D[n] = D[n] || new THREE.Quaternion()).premultiply(q); };
  const rotE = (n, x, y = 0, z = 0) => { if (!bones[n]) return; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); (D[n] = D[n] || new THREE.Quaternion()).premultiply(q); };
  const X = v3(1, 0, 0), Y = v3(0, 1, 0), Z = v3(0, 0, 1);
  const nk = ['neck0', 'neck1', 'neck2', 'neck3'].filter(n => bones[n]);
  const tails = Object.keys(bones).filter(n => /^tail\d+$/.test(n)).sort((a, b) => +a.slice(4) - +b.slice(4));
  const S = who === 'dad' ? 1 : 0.42 / 1.0;   // the size unit (Dad's head k = 1)
  const CURL = -1;   // finger curl sign (toward the palm)
  // (port) per-character body constants: fly level (Dad stands upright: pitched 1.25 rad forward), dip (bow + neck down), hover, legs
  const PIV = REST.pelvis.Pw.clone(), HIPY = PIV.y, _qb = new THREE.Quaternion();
  const BODY = who === 'dad'
    ? { pitch: (f, dv, h) => 1.25 * f + 0.45 * dv + 0.12 * h, bowS: 0.75, bowC: 0.35, dipL: 2.4, dipH: 0.45, flyL: 0.9, flyH: 0.95, hovL: 0.2, hovH: 0.05, tail0: 0.75,
        uncurl: [0.31, 0.31, 0.33, 0.31, 0.42], legF: [-0.5, 0.7, 0.6], legH: [-0.25, 0.35, 0.55], armF: [-0.35, -0.45] }
    : { pitch: (f, dv, h) => 0.02 * f + 0.5 * dv - 0.85 * h, bowS: 0.08, bowC: 0.08, dipL: 2.2, dipH: 0.35, flyL: 0.5, flyH: 0.25, hovL: 0.3, hovH: 0.75, tail0: 0.35,
        uncurl: [0.5, 0.4, 0.37, 0.55], legF: [-1.0, 0.6, 0.6], legH: [0.6, 0.5, 0.4], armF: [-0.9, -0.3] };
  const LID = who === 'dad' ? [0.95, 0.72] : [1.2, 0.85];
  // the tongue (finish): its length and rest direction; the tear drops' paths in the head bone's local frame
  const TG = bones.tongue0 ? { dir: v3(...meta.bones.tongue2[1]).sub(v3(...meta.bones.tongue0[0])) } : null; if (TG) { TG.L = TG.dir.length(); TG.dir.normalize(); }
  const TEAR = {};
  if (meta.tearPath) for (const sd of ['L', 'R']) TEAR[sd] = meta.tearPath[sd].map(p => v3(...p).applyMatrix4(REST.head.Mi));
  const setLocalMove = (n, vModel) => { const pq = REST[bones[n].parent.name] ? REST[bones[n].parent.name].Qw : new THREE.Quaternion();
    bones[n].position.add(vModel.clone().applyQuaternion(pq.clone().invert())); };
  let lastClaw = null;

  function pose(t = 0, o = {}) {
    for (const k in D) delete D[k];
    for (const k in GB) delete GB[k];
    for (const [n, b] of Object.entries(bones)) { b.quaternion.copy(REST[n].q); b.position.copy(REST[n].p); b.scale.copy(REST[n].s); }
    const roar = o.roar ?? 0, br = o.breathe ?? 1, fly = o.fly ?? 0, spicy = o.spicy ?? 0;
    // (port) the body options for the story: dip (bow to drink: crater / river), hover (upright, wings beating), dive (nose down)
    const dip = cl(o.dip ?? 0), hover = cl(o.hover ?? 0) * (1 - cl(fly)), dive = cl(o.dive ?? 0) * cl(fly);
    const BP = BODY.pitch(fly, dive, hover);   // the whole-body pitch about the hips (rad, + = nose down)
    _qb.setFromAxisAngle(X, BP); const FLAPAX = Z.clone().applyQuaternion(_qb.clone().invert());
    const breath = Math.sin(t * (who === 'dad' ? 1.5 : 2.2)) * br;
    // ---- the gulp timing (finish): 0-0.25 the mouth opens wide and the lava goes in (the inner mouth glows), the jaw shuts, the head
    // dips as he swallows; 0.25-0.85 the bolus runs down the throat (glowing, the neck bulging); then the belly glows
    const gk = o.gulp !== undefined && o.gulp > 0 ? cl(o.gulp) : 0;
    const gOpen = gk ? ss(0.0, 0.08, gk) * (1 - ss(0.17, 0.27, gk)) : 0, gDip = gk ? ss(0.2, 0.32, gk) * (1 - ss(0.55, 0.85, gk)) : 0;
    // ---- spine / breathing / stance
    rotE('spine', -0.02 * breath - 0.12 * roar + BODY.bowS * dip, 0, 0); rotE('chest', -0.025 * breath - 0.1 * roar + BODY.bowC * dip);
    if (o.twist) { rotE('spine', 0, o.twist * 0.5); rotE('chest', 0, o.twist * 0.5); }
    // ---- neck (lift > 0 raises / pulls the head back, < 0 lowers it forward), yaw, curl
    const nko = typeof o.neck === 'number' ? { lift: o.neck } : (o.neck || {});
    const lift = (nko.lift ?? 0) + 0.25 * roar + 0.25 * gOpen - 0.12 * gDip - BODY.dipL * dip + BODY.flyL * fly * (1 - 0.6 * dive) + BODY.hovL * hover, nyaw = nko.yaw ?? 0, curl = (nko.curl ?? 0) + 0.6 * gDip;
    nk.forEach((n, i) => { const k = (i + 1) / nk.length;
      rotE(n, -lift * (who === 'dad' ? 0.2 : 0.22) + curl * 0.12 * (k - 0.4) + 0.015 * Math.sin(t * 0.9 + i) , nyaw / nk.length + 0.02 * Math.sin(t * 0.7 + i * 0.6)); });
    // ---- head
    const lk = o.look || [0, 0];
    rotE('head', lk[1] + BODY.dipH * dip - BODY.flyH * fly * (1 - 0.5 * dive) + BODY.hovH * hover + lift * 0.35 - 0.05 * roar + 0.18 * gDip + 0.02 * Math.sin(t * 1.1) + 0.06 * spicy * Math.sin(t * 9), lk[0] + 0.03 * Math.sin(t * 0.6), (o.tilt ?? 0));
    // ---- jaw
    const mouth = Math.max(o.mouth ?? 0, roar, 0.62 * gOpen, spicy * (0.4 + 0.06 * Math.sin(t * 9)), gk ? 0 : 0.3 * dip);
    rotA('jaw', X, mouth * (who === 'dad' ? 0.72 : 0.62));
    // ---- the tongue: curled back in the roar; out and drooping, wagging, in the spicy face
    if (TG) { const tout = cl(o.tongue ?? spicy);
      if (tout > 0) { setLocalMove('tongue0', TG.dir.clone().multiplyScalar(TG.L * 0.62 * tout).add(v3(0, -0.035 * S * tout, 0))); }
      const wag = Math.sin(t * 7.5);
      rotA('tongue0', X, -0.12 * tout); rotA('tongue1', X, 0.38 * tout + 0.1 * tout * wag - 0.15 * roar); rotA('tongue2', X, 0.55 * tout + 0.16 * tout * Math.sin(t * 7.5 - 1.2) - 0.35 * roar);
      rotA('tongue2', Y, 0.12 * tout * Math.sin(t * 5.1)); }
    // ---- eyes: gaze, lids (rest = shut; open them), blinks
    const gz = o.gaze || [0, 0];
    let blink = 0;
    if (o.blink !== false) { const ph = frac(t / 3.3 + (who === 'dad' ? 0.3 : 0.7)); blink = ph < 0.05 ? Math.sin(ph / 0.05 * Math.PI) : 0; }
    const open = cl((o.lids ?? 1) * (1 - blink));
    const sq = cl((o.squint ?? 0) + 0.35 * spicy + 0.3 * gDip);
    for (const sd of ['L', 'R']) { const e = EY[sd]; const side = v3(...e.side), up = v3(...e.up);
      rotA('eye_' + sd, up, gz[0]); rotA('eye_' + sd, side, gz[1]);
      rotA('lidU_' + sd, side, -lerp(0.0, LID[0], open) * (1 - 0.35 * sq) - 0.12 * roar);
      rotA('lidD_' + sd, side, lerp(0.0, LID[1], open) * (1 - 0.45 * sq) + 0.05 * roar); }
    // ---- tears (spicy): the drops slide down the cheeks (a pure function of t)
    const tk = cl(o.tears ?? spicy);
    if (meshes.tear) { meshes.tear.visible = tk > 0.01; mats.tear.opacity = 0.95 * tk; }
    for (const sd of ['L', 'R']) if (TEAR[sd] && bones['tear_' + sd]) { const P = TEAR[sd], ph = frac(t * 0.3 + (sd === 'L' ? 0.0 : 0.47)), x = ph * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x));
      bones['tear_' + sd].position.copy(P[i]).lerp(P[i + 1], x - i); bones['tear_' + sd].scale.setScalar(Math.max(1e-3, tk * ss(0.0, 0.12, ph) * (1 - ss(0.85, 1.0, ph)))); }
    // ---- tail sway (on the ground: yaw)
    tails.forEach((n, i) => rotE(n, (i === 0 ? -BODY.tail0 * (fly + 0.5 * hover) : i === 1 ? -0.12 * fly : 0.03 * fly), 0.05 * Math.sin(t * 0.8 - i * 0.55) * (i + 1) / tails.length + (o.tailYaw || 0) / tails.length
      + (i >= 2 ? (BODY.uncurl[i - 2] || 0) * Math.max(fly, 0.6 * hover) : 0)));
    // ---- wings: rest = spread. fold = 1 - wings
    const wsp = cl(o.wings ?? 0.15), fold = 1 - wsp;
    for (const sd of ['L', 'R']) { const sg = sd === 'L' ? 1 : -1;
      const fl = o.flap !== undefined ? Math.sin(o.flap) * (o.flapAmp ?? 1) : 0;
      for (const n of ['wingUp_', 'wingFore_', 'wingHand_', 'wingF0_', 'wingF1_', 'wingF2_', 'wingF3_']) preD(n + sd, slerpI(foldD[n + sd], fold));
      rotA('wingUp_' + sd, FLAPAX, sg * 0.6 * fl * wsp); rotA('wingFore_' + sd, Z, sg * 0.25 * Math.sin((o.flap ?? 0) - 0.6) * (o.flap !== undefined ? 1 : 0) * wsp);
      if (wsp > 0.5) rotA('wingUp_' + sd, X, -0.1 * (wsp - 0.5) * 2);
    }
    // ---- arms
    const claw = o.claw || (o.clawR ? { side: 'R', ...o.clawR } : o.clawL ? { side: 'L', ...o.clawL } : null);
    lastClaw = claw ? { side: claw.side || 'R', close: claw.close ?? 0 } : null;
    for (const sd of ['L', 'R']) { const sg = sd === 'L' ? 1 : -1;
      const c = claw && (claw.side || 'R') === sd ? claw : null;
      const ro = roar;
      rotE('upperarm_' + sd, -0.5 * ro, 0, sg * 0.55 * ro);
      rotE('forearm_' + sd, -0.4 * ro, 0, 0);
      if (c) { const reach = cl(c.reach ?? 1), close = cl(c.close ?? 0), F = (c.at || c.n || c.lift) ? fistAt(sd, c) : FIST0[sd];
        for (const n of ['upperarm_', 'forearm_', 'hand_']) preD(n + sd, slerpI(F[n + sd], reach));
        // the fingers: open (spread a little wider, straight) at close 0 -> level and side by side for the fist; the default curl is a
        // nominal fist (the grip solve, DR.holdMia -> d.grip, replaces it with the contact curl around the held child)
        for (let i = 0; i < 3; i++) { const n = `fing${i}a_${sd}`; rotA(n, SPREAD[n].ax, -SPREAD[n].a * (0.75 * close * reach - 0.35 * (1 - close) * reach)); }
        for (const ch of CHAINS[sd]) for (const n of ch) GB[n] = (D[n] || new THREE.Quaternion()).clone();
        for (const ch of CHAINS[sd]) { rotA(ch[0], CURLAX[ch[0]], CURL * (1.2 * close - 0.12 * (1 - close) * reach)); rotA(ch[1], CURLAX[ch[1]], CURL * 1.25 * close); }
      } else {
        const idle = 0.04 * Math.sin(t * 1.3 + sg);
        rotE('upperarm_' + sd, idle, 0, 0);
        for (let i = 0; i < 3; i++) { rotA(`fing${i}a_${sd}`, CURLAX[`fing${i}a_${sd}`], CURL * (0.12 - 0.4 * ro)); rotA(`fing${i}b_${sd}`, CURLAX[`fing${i}b_${sd}`], CURL * (0.15 - 0.3 * ro)); }
      }
    }
    // ---- legs (fly: tuck)
    for (const sd of ['L', 'R']) { const sw = 0.07 * Math.sin(t * 2.1 + (sd === 'L' ? 0 : 1.4)) * hover;
      rotE('thigh_' + sd, BODY.legF[0] * fly + BODY.legH[0] * hover + sw, 0, 0); rotE('shin_' + sd, BODY.legF[1] * fly + BODY.legH[1] * hover); rotE('foot_' + sd, BODY.legF[2] * fly + BODY.legH[2] * hover);
      if (!claw || (claw.side || 'R') !== sd) { rotE('upperarm_' + sd, BODY.armF[0] * fly); rotE('forearm_' + sd, BODY.armF[1] * fly); } }
    // ---- gulp glow: the bolus from the back of the mouth down the throat into the chest; the belly glows after. The head never glows
    // (the shader's head mask), only the inner mouth while the lava is in it.
    if (gk) {
      U.uGulpS.value = lerp(meta.s_head - 0.5 * S, meta.s_chest - 0.8 * S, ss(0.22, 0.85, gk)); U.uGulpK.value = (who === 'dad' ? 0.36 : 0.06) * ss(0.2, 0.3, gk) * (1 - ss(0.85, 1, gk));
      U.uMouthGlow.value = ss(0.04, 0.12, gk) * (1 - ss(0.2, 0.32, gk));
      U.uBellyGlow.value = ss(0.7, 1.0, gk) * 0.8 + (o.glow ?? 0) * 0.5; U.uGlow.value = (o.glow ?? 0) + 0.08 * ss(0.22, 0.35, gk) * (1 - ss(0.8, 1, gk)); }
    else { U.uGulpS.value = -10; U.uGulpK.value = 0; U.uMouthGlow.value = o.mouthGlow ?? 0; U.uGlow.value = o.glow ?? 0; U.uBellyGlow.value = (o.glow ?? 0) * 0.6; }
    U.uFlour.value = cl(o.flour ?? 1); U.uSinge.value = cl(o.singe ?? 0); U.uBlushK.value = cl(o.blush ?? spicy * 0.9);
    U.uSil.value = o.sil ?? 0;
    // ---- apply: q_local = q0 * Qw0^-1 * D * Qw0
    for (const [n, dq] of Object.entries(D)) { const R = REST[n]; _q.copy(R.Qw).invert().multiply(dq).multiply(R.Qw); bones[n].quaternion.copy(R.q).multiply(_q); }
    // (port) the body transform on the model node: pitch about the hips, the hover bob, pop (the transformation's grow, about the feet)
    { const pop = o.pop ?? 1, bob = hover * Math.sin((o.flap ?? t * 5) + 0.6) * 0.1 * HIPY;
      model.quaternion.copy(_qb); model.scale.setScalar(pop);
      const pv = PIV.clone().multiplyScalar(pop); model.position.copy(pv).sub(pv.clone().applyQuaternion(_qb)).add(v3(0, bob, 0)); }
    g.updateMatrixWorld(true);
  }

  // ---- (finish) THE GRIP: curl each finger (and the thumb) round the held body until it touches: joint by joint from the knuckle,
  // each stopping when its own segment or anything beyond it would come within `margin` of a box; two passes. boxes: OBBs
  // { c, ax[3], h[3] } (world). close 0..1 scales the contact curl (the catch). Returns the solved angles.
  const _v = v3();
  const setCurl = (n, a) => { const R = REST[n], dq = new THREE.Quaternion().setFromAxisAngle(CURLAX[n], CURL * a).multiply(GB[n] || new THREE.Quaternion());
    _q.copy(R.Qw).invert().multiply(dq).multiply(R.Qw); bones[n].quaternion.copy(R.q).multiply(_q); bones[n].updateMatrixWorld(true); };
  const hits = (names, boxes, m) => { for (const n of names) for (const [mesh, i] of VB[n] || []) { mesh.getVertexPosition(i, _v); mesh.localToWorld(_v);
      for (const B of boxes) { const q = _v.clone().sub(B.c); let inside = true; for (let a = 0; a < 3; a++) if (Math.abs(q.dot(B.ax[a])) > B.h[a] + m) { inside = false; break; } if (inside) return true; } }
    return false; };
  function grip(boxes, go = {}) { const sd = go.side || (lastClaw && lastClaw.side) || 'R', close = cl(go.close ?? (lastClaw ? lastClaw.close : 1)), m = go.margin ?? 0.02 * S;
    const MAXA = [1.75, 1.9], out = {};
    for (const ch of CHAINS[sd]) { const ang = [0, 0]; ch.forEach(n => setCurl(n, 0));
      for (let pass = 0; pass < 2; pass++) for (let j = 0; j < ch.length; j++) { const down = ch.slice(j);
        let lo = ang[j], hi = MAXA[j];
        setCurl(ch[j], hi);
        if (!hits(down, boxes, m)) { ang[j] = hi; continue; }
        setCurl(ch[j], lo);
        if (hits(down, boxes, m)) {   // touching already: open this joint (down to -0.7) until free
          let a0 = -0.7, a1 = lo; setCurl(ch[j], a0); if (hits(down, boxes, m)) { ang[j] = a0; continue; }
          for (let it = 0; it < 10; it++) { const mid = (a0 + a1) / 2; setCurl(ch[j], mid); if (hits(down, boxes, m)) a1 = mid; else a0 = mid; }
          ang[j] = a0; setCurl(ch[j], a0); continue; }
        for (let it = 0; it < 12; it++) { const mid = (lo + hi) / 2; setCurl(ch[j], mid); if (hits(down, boxes, m)) hi = mid; else lo = mid; }
        ang[j] = lo; setCurl(ch[j], lo); }
      ch.forEach((n, j) => { setCurl(n, ang[j] * close); out[n] = +(ang[j]).toFixed(3); }); }
    g.updateMatrixWorld(true); return out; }

  const wpos = n => bones[n].getWorldPosition(v3());
  const sockDir = n => dirNow(n);
  // free a held body from the palm / wrist: the shift along dir (world) the box set needs so no hand / forearm vertex is inside it
  function palmClear(sd, boxesAt, dir, m = 0.02 * S, maxS = 1.2 * S) { const nm = ['hand_' + sd, 'forearm_' + sd];
    for (const ch of CHAINS[sd]) ch.forEach(n => setCurl(n, 0));
    if (!hits(nm, boxesAt(0), m)) return 0; let lo = 0, hi = maxS; if (hits(nm, boxesAt(hi), m)) return hi;
    for (let it = 0; it < 12; it++) { const mid = (lo + hi) / 2; if (hits(nm, boxesAt(mid), m)) lo = mid; else hi = mid; } return hi; }
  const d = { g, who, meta, mats, bones, meshes, U, pose, REST, grip, palmClear, S,
    lastClaw: () => lastClaw,
    palm: (sd = 'R') => { g.updateMatrixWorld(true); const p = wpos('sock_palm_' + sd), up = sockDir('sock_palm_' + sd);
      const fdir = dirNow('hand_' + sd); fdir.addScaledVector(up, -fdir.dot(up)).normalize(); return { p, up, fwd: fdir }; },
    back: () => { g.updateMatrixWorld(true); const p = wpos('sock_seat'), up = sockDir('sock_seat'); const f = wpos(nk[0]).sub(wpos('pelvis')); f.addScaledVector(up, -f.dot(up)).normalize(); return { p, up, fwd: f }; },
    mouth: () => wpos('sock_mouth'), headPt: () => wpos('sock_head'), chestPt: () => wpos('sock_chest'),
    H: meta.h, hipY: HIPY, model,
  };
  pose(0, {});
  return d;
}

// ------------------------------------------------------------------------------------------------ the pair + R6 helpers
export function build(E, o = {}) {
  const dad = makeDragonB(E, 'dad'), dan = makeDragonB(E, 'dan');
  const parent = o.parent || E.scene; parent.add(dad.g, dan.g); dad.g.visible = dan.g.visible = false;
  const DR = { dad, dan };
  const legMesh = (ch, k) => ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh);
  const underThigh = (ch, k) => { const m = legMesh(ch, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; let lo = null;
    for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) { const w = m.localToWorld(v3(x, bb.max.y - (bb.max.y - bb.min.y) * 0.12, z)); if (!lo || w.y < lo.y) lo = w; } return lo; };
  const rotJ = (ch, k, x, y = 0, z = 0) => ch.P[k].quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));
  const orient = (ch, up, fwd) => { const Zc = fwd.clone().negate(), Xc = v3().crossVectors(up, Zc).normalize(), Zz = v3().crossVectors(Xc, up).normalize();
    ch.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xc, up.clone().normalize(), Zz)); };
  const seatOn = (id, seat, up, fwd, t, po = {}) => { const ch = E.S(id, seat.clone(), 0, { t, sit: 1, calm: true, face: po.face || 'happy', ...(po.pose || {}) });
    if (po.legs) po.legs(ch); if (po.arms) po.arms(ch);
    orient(ch, up, fwd); ch.g.position.copy(seat); ch.g.updateMatrixWorld(true);
    const a = underThigh(ch, 'LegL'), b = underThigh(ch, 'LegR'), mid = a.clone().lerp(b, 0.5);
    const off = Math.min(a.clone().sub(seat).dot(up), b.clone().sub(seat).dot(up));
    ch.g.position.addScaledVector(up, -off + (po.lift ?? 0.01));
    const lat = mid.clone().sub(seat); lat.addScaledVector(up, -lat.dot(up)); ch.g.position.sub(lat).addScaledVector(fwd, po.back ?? 0); ch.g.updateMatrixWorld(true);
    return ch; };
  DR.seatOn = seatOn; DR.rotJ = rotJ;
  // R6 part boxes (world OBBs) of a character
  const PARTS = ['Torso', 'Head', 'LegL', 'LegR', 'ArmL', 'ArmR'];
  const boxesOf = id => PARTS.map(k => { try { return E.SET.partBox(id, k); } catch (e) { return null; } }).filter(Boolean);
  DR.boxesOf = boxesOf;
  // the catch as claw options (k 0..1): the arm reaches out to the hold point, the hand opens, then closes round her
  DR.catchOpts = (k, t = 0) => ({ claw: { side: 'R', reach: 0.25 + 0.75 * ss(0.05, 0.5, k), close: ss(0.5, 0.9, k) },
    look: [-0.3 * ss(0.3, 1, k), 0.25 * ss(0.3, 1, k)], neck: { lift: -0.2 * ss(0.3, 1, k), yaw: -0.25 * ss(0.3, 1, k) } });
  // (finish) Mia HELD in the fist: her back against the palm, upright, facing out over the palm normal; the fingers then curl round her
  // side and front until they touch (d.grip on her R6 part boxes: no clipping), the thumb under them; her arms up over the fingers,
  // her legs dangling. Call after d.pose(t, { claw: { side, reach, close } }) (DR.catchOpts gives the catch). ho: { face, arms: 'up' |
  // 'cling', dy (her height in the hand, d.S units), gap, close (default: the pose's), margin }
  DR.holdMia = (d, id = 'mia', t = 0, ho = {}) => { const lc = d.lastClaw() || { side: 'R', close: 1 }, sd = ho.side || lc.side;
    const pm = d.palm(sd); const up = v3(0, 1, 0).addScaledVector(pm.up, -pm.up.y).normalize(), fwd = pm.up.clone().addScaledVector(up, -pm.up.dot(up)).normalize();
    const ch = E.S(id, pm.p.clone(), 0, { t, calm: true, face: ho.face || 'scared' });
    // her arms up and out over the fist (they wave a little); her legs together inside it (the fist is round her hips and thighs)
    rotJ(ch, 'ArmL', -2.05 + 0.14 * Math.sin(t * 3.1), 0, -0.45); rotJ(ch, 'ArmR', -2.05 + 0.14 * Math.sin(t * 3.1 + 1.3), 0, 0.45);
    rotJ(ch, 'LegL', 0.06 * Math.sin(t * 2.3), 0, 0); rotJ(ch, 'LegR', -0.06 * Math.sin(t * 2.3 + 0.6), 0, 0);
    orient(ch, up, fwd); ch.g.updateMatrixWorld(true);
    // her torso's centre onto the hold: the back plate on the palm pad, her waist above the pad (dy) so the stacked fingers take her
    // belly, hips and thighs; then out along the palm normal until no palm / wrist vertex touches her; then the fingers close
    const T = E.SET.partBox(id, 'Torso'); let hd = 0; for (let a = 0; a < 3; a++) hd += T.h[a] * Math.abs(T.ax[a].dot(fwd));
    const want = pm.p.clone().addScaledVector(fwd, hd).addScaledVector(up, (ho.dy ?? 0.42) * d.S);
    ch.g.position.add(want.sub(T.c)); ch.g.updateMatrixWorld(true);
    const p0 = ch.g.position.clone(), at = s_ => { ch.g.position.copy(p0).addScaledVector(fwd, s_); ch.g.updateMatrixWorld(true); return boxesOf(id); };
    const push = d.palmClear(sd, at, fwd, (ho.gap ?? 0.025) * d.S); at(push);
    const angles = d.grip(boxesOf(id), { side: sd, close: ho.close ?? lc.close, margin: ho.margin });
    if (ho.look !== false) { ch._lk = { to: d.headPt(), w: 0.8 }; }
    return { ch, seat: pm.p, angles }; };
  // Mia astride the blue dragon's back (the finish: a flatter saddle sculpted on his back; her hands on his shoulders)
  DR.rideMia = (d, id = 'mia', t = 0, ro = {}) => { const b = d.back();
    const ch = seatOn(id, b.p.clone(), b.up, b.fwd, t, { face: ro.face || 'happy', back: ro.back ?? 0, lift: ro.lift ?? 0.02,
      legs: c => { rotJ(c, 'LegL', 0.35, 0, -0.55); rotJ(c, 'LegR', 0.35, 0, 0.55); },
      arms: c => { rotJ(c, 'ArmL', -0.75, 0, -0.32); if (!ro.wave) rotJ(c, 'ArmR', -0.75, 0, 0.32); else c.P.ArmR.quaternion.setFromEuler(new THREE.Euler(-0.2 + 0.2 * Math.sin(t * 9), 0, 2.5)); } });
    return { ch }; };
  // CPU-skinned vertex sample (for the clip checks): world positions of a mesh's vertices weighted to the given bones
  DR.sampleVerts = (d, meshName, boneNames, every = 3) => { const m = d.meshes[meshName]; if (!m) return []; const geo = m.geometry, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    const ids = new Set(boneNames.map(n => m.skeleton.bones.findIndex(b => b.name === n)).filter(i => i >= 0)); const out = []; const vv = v3();
    for (let i = 0; i < geo.attributes.position.count; i += every) { let w = 0; for (let k = 0; k < 4; k++) if (ids.has(si.getComponent(i, k))) w += sw.getComponent(i, k);
      if (w < 0.5) continue; m.getVertexPosition(i, vv); m.localToWorld(vv); out.push(vv.clone()); } return out; };
  return DR;
}
