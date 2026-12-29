// s12 "The Fog Below" - THE FOG LAYER (web/story/m12/fog.js; split out of kit12.js with identical behaviour,
// docs/MODELS_12.md). Owner: the fog part. Y_FB .. Y_FT (16 .. 30) are fixed: staging, the hands field and the looks use them.
// buildFog (last thing in kit12 buildKit): the fog shader chunk patch, the FogSlab volume, ST.fogLook per look, ST.fogFrame.
// r2 (fog-hands part, docs/MODELS_12.md 13): from below (looks with `ceil`: below) the underside is a real lit surface, the
// FogCeiling mesh (round hanging sacks, deep drips, skirts round the trunks; anything in the last ~4 u under it fades into it);
// the light-beam quads are off; the fall (lens inside the layer) is dense beyond ~3 u of the lens. ST.SF_COMMON / ST.fogUni
// are shared with the hands field (kit12 buildHands: the arms stand a fixed depth under the local fog top).
export const Y_FB = 16, Y_FT = 30;

export function buildFog(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  // ================================================================================================= THE FOG LAYER
  // A horizontal slab of drifting 3D-noise fog, Y_FB .. Y_FT, infinite in x / z, integrated along every view ray (the s10
  // technique, docs/FOG_R10.md, turned on its side): (1) THREE's fog step is patched so every fogged material is covered by
  // the slab between the lens and the fragment (the village under it, trunks going into it, people in it); (2) a big
  // back-face box draws the same integral against the sky. Lit from above (a bright soft sea, darker billow valleys, a moon
  // glint), lit from below (a glowing ceiling). Per look: ST.fogLook. Animated from E.T only (reproducible).
  const SF_COMMON = `
#define SF_JITTER
uniform vec4 sfA; uniform vec4 sfB; uniform vec4 sfC; uniform vec4 sfD; uniform vec4 sfE; uniform vec4 sfF; uniform vec4 sfG; uniform vec4 sfH;
float sfHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float sfNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sfHash(i), sfHash(i + vec3(1, 0, 0)), f.x), mix(sfHash(i + vec3(0, 1, 0)), sfHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(sfHash(i + vec3(0, 0, 1)), sfHash(i + vec3(1, 0, 1)), f.x), mix(sfHash(i + vec3(0, 1, 1)), sfHash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
// sfA: bottom y, top y, time, density     sfB: lit (top) colour, billow height     sfC: deep colour, glint toward the key
// sfD: key direction, wisps (0..1)         sfE: under (bottom) colour, under contrast
// sfF: far colour (the horizon / backdrop the layer melts into), far distance
// sfG: warm glow centre x, z, radius, strength (the village's lights on the ceiling)   sfH: warm glow colour
// sfI: recess colour (the hollows between the ceiling's lobes, deep inside it), lobe depth (u)
// sfJ: hanging tendrils, light shafts (density), strata (layers inside the body), trunk collars (wisps round the trunks)
// sfK: shaft colour, jitter (0/1)        sfT[12]: the trunks nearest the lens (x, z, r, phase; the first 6 are used)
uniform vec4 sfI; uniform vec4 sfJ; uniform vec4 sfK; uniform vec4 sfT[12];
float sfLobe(vec2 xz, float t) {   // the ceiling's pillows (0 a crease .. 1 the middle of a lobe, hanging lowest)
  float a = sfNoise(vec3(xz * 0.06 + vec2(t * 0.006, -t * 0.004), 1.7));
  return pow(clamp(abs(2.0 * a - 1.0) * 1.6, 0.0, 1.0), 0.55);   // billow noise: round pillows, narrow creases between
}
// r2 (fog-hands): the trunk collar and the underside are shared with the CEILING mesh (seen from below) and the hands field
// the nearest trunk (of sfT[0..5]): cl the collar strength (0 far .. ~1.6 at the bark), cdd the distance to the bark, csw its swirl
float sfTrunk(vec3 p, float t, out float cdd, out float csw) {
  float cl = 0.0; csw = 0.5; cdd = 99.0;
  if (sfJ.w > 0.0) { vec4 TN = vec4(0.0);
    float b2d = 1e9;
    for (int i = 0; i < 6; i++) { vec4 T = sfT[i]; vec2 dv = p.xz - T.xy; float q2 = dot(dv, dv) - T.z * T.z; if (q2 < b2d) { b2d = q2; TN = T; } }
    if (TN.z > 0.0) cdd = length(p.xz - TN.xy) - TN.z;
    if (cdd < 12.0) { float ang = atan(p.z - TN.y, p.x - TN.x);
      csw = sfNoise(vec3(ang * 1.9 + p.y * 0.18 - t * 0.09 + TN.w, p.y * 0.25 + TN.w, max(cdd, 0.0) * 0.3));
      cl = sfJ.w * exp(-max(cdd, 0.0) * 0.32) * (0.35 + 0.9 * csw); } }
  return cl;
}
// the underside (2D, so the ceiling mesh and the volume agree): big hanging pouches (sfLobe), small lumps on them, a few deep
// hanging lumps ("drips", sfL.x deep), and a skirt that clings down round each trunk (cl, sfL.y deep). lob 0 crease .. 1 pouch.
uniform vec4 sfL; uniform vec4 sfN;   // sfN: the lens inside the layer (the fall): x inside 0..1, y density near the lens, z far
// round hanging sacks (mammatus): a 2D cell field; returns the sack bulge 0 (the crease between sacks) .. 1 (the middle of a
// sack) and, in hc, the nearest cell's random number (its own depth / a deep "drip")
vec2 sfH2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float sfCells(vec2 x, out float hc) {
  vec2 i = floor(x), f = fract(x); float d1 = 8.0, d2 = 8.0; hc = 0.5;
  for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) { vec2 g = vec2(float(k), float(j)), h = sfH2(i + g), r = g + 0.12 + 0.76 * h - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; hc = h.y; } else if (d < d2) d2 = d; }
  float b = clamp((sqrt(d2) - sqrt(d1)) / 0.7, 0.0, 1.0);
  return pow(b * b * (3.0 - 2.0 * b), 0.6);   // a soft round profile: a rounded crease, a full belly
}
float sfBotF(vec2 xz, float t, float cl, out float lob) {
  float skirt = (2.2 + sfL.y) * min(cl, 1.2) * min(cl, 1.2) * 0.7;
  if (sfL.z > 0.5) {   // (the ceiling mesh off: the cheap underside, only seen through the volume)
    float a = sfLobe(xz, t); lob = clamp(a * 0.8 + 0.1, 0.0, 1.0);
    return sfA.x + 2.6 - sfI.w * lob - skirt; }
  float h1, h2, A = 1.0 - smoothstep(45.0, 120.0, length(xz - sfG.xy));   // sacks fade out far off (the grid is sparse there)
  vec2 w = vec2(sfNoise(vec3(xz * 0.04, 3.3)), sfNoise(vec3(xz * 0.04, 8.1))) * 2.0;   // bends the cells (no grid look)
  float a = sfCells((xz + vec2(t * 0.05, -t * 0.03)) / 7.5 + w, h1);
  float b = sfCells((xz + vec2(-t * 0.08, t * 0.05)) / 3.6 + w * 1.7, h2);
  float dep = 0.75 + 0.5 * h1, drip = smoothstep(0.8, 0.97, h1);
  lob = clamp(a * 0.9 + b * 0.1, 0.0, 1.0);
  float y = sfA.x + 2.6 - sfI.w * A * (a * dep * 0.94 + b * 0.06) - sfL.x * A * drip * a * a - skirt;
  return max(y, sfA.x - 7.0);
}
`, SF_MARCH = `
float sfDen(vec3 p, out float n, out float hf, out float lob, out float shf, out float rel) {
  float t = sfA.z;
  vec3 q = vec3(p.x * 0.045 + t * 0.03, p.y * 0.09 - t * 0.02, p.z * 0.045 + t * 0.022);
  float n1 = sfNoise(q);
  n = n1 * 0.62 + sfNoise(q * 2.6 + vec3(3.1, 7.7 + n1, 1.3) + vec3(-t * 0.07, t * 0.05, t * 0.06)) * 0.38;
  float b2 = sfNoise(vec3(p.x * 0.018 - t * 0.01 + n1 * 0.35, 0.5, p.z * 0.018 + t * 0.012));
  // the trunks: near one, the fog climbs it (an irregular, swirling rise of the top) and hangs lower round it (the underside)
  float cdd, csw, cl = sfTrunk(p, t, cdd, csw);   // the nearest trunk only (one noise)
  float top = sfA.y + (n - 0.5) * sfB.w * 2.0 + (b2 - 0.5) * sfB.w * 1.6 + 2.4 * cl;     // billowing top surface (+ climbing the trunks)
  float bot = sfBotF(p.xz, t, cl, lob) + (n - 0.5) * 1.4 * sfL.z;                     // the underside: soft pillows hanging down
  lob = clamp(lob + (n - 0.5) * 0.5 * sfL.z, 0.0, 1.0);
  // relief: the lobe's slope toward the village's light (the glow centre) - the side facing the light is lit, the far side shaded
  rel = 0.0;
  if (p.y < bot + 3.0) { vec2 ld = sfG.xy - p.xz; float ll = length(ld); ld = ll > 1.0 ? ld / ll : vec2(0.7, 0.7);
    rel = clamp((lob - sfLobe(p.xz + ld * 2.2, t) * 0.8 - 0.1) * 2.2, -1.0, 1.0); }
  hf = clamp((p.y - bot) / max(1.0, top - bot), 0.0, 1.0);
  float lo = smoothstep(bot - 1.1 + 1.6 * step(0.001, sfL.w), bot + 1.9 + 0.6 * step(0.001, sfL.w), p.y);   // (the ceiling mesh on: the mesh is the underside)
  float d = lo * (1.0 - smoothstep(top - 3.2 + 2.4 * sfH.w, top + 0.4, p.y));   // sfH.w: a crisper top (the hands field)
  // strata: thin sheets inside the body (falling through it, layers rush past; from above / below it only shades)
  if (sfJ.z > 0.0) { float st = sfNoise(vec3(p.x * 0.035 + t * 0.02 + n1 * 0.6, p.y * 0.24, p.z * 0.035 - t * 0.015));
    d *= mix(1.0, 0.1 + 1.4 * smoothstep(0.42, 0.72, st), sfJ.z * smoothstep(bot + 1.5, bot + 4.0, p.y) * (1.0 - smoothstep(top - 4.5, top - 1.5, p.y))); }
  float h = 0.02 * smoothstep(bot - 8.0, bot, p.y);   // a thin haze under the ceiling: trunks fade up into it
  // tendrils: long soft streaks hanging from the ceiling (vertical-stretched noise)
  if (sfJ.x > 0.0 && p.y < bot + 1.5 && p.y > bot - 12.0) {
    float tn = sfNoise(vec3(p.x * 0.19 + n1 * 0.9, p.y * 0.04 - t * 0.012, p.z * 0.19));
    h += sfJ.x * smoothstep(0.56, 0.82, tn) * smoothstep(bot - 11.0 * tn, bot + 0.5, p.y) * 0.55; }
  // wisps: thin drifting veils just over the top surface (fine noise, low density)
  float w = sfD.w * smoothstep(top - 0.5, top + 0.8, p.y) * (1.0 - smoothstep(top + 1.5, top + 5.5, p.y));
  if (w > 0.0) w *= smoothstep(0.52, 0.8, sfNoise(vec3(p.x * 0.11 + t * 0.12, p.y * 0.35, p.z * 0.07 - t * 0.05) + n1)) * 0.5;
  // collars: the fog thickens and curls round each trunk where it goes in (under the ceiling and over the top)
  float co = 0.0;
  if (cl > 0.0 && sfL.w <= 0.0) { float lowB = smoothstep(bot - 8.0 * csw - 1.0, bot - 0.5, p.y) * (1.0 - smoothstep(bot + 1.0, bot + 3.0, p.y));
    float topB = smoothstep(top - 1.0, top + 0.3, p.y) * (1.0 - smoothstep(top + 0.8, top + 1.2 + 4.0 * csw, p.y));
    co = (lowB * 0.8 + topB * 0.7) * exp(-max(cdd, 0.0) * 0.45) * smoothstep(0.3, 0.72, csw); }
  // light shafts: faint slanted columns of lit haze under the thin places of the ceiling
  float sh = 0.0;
  if (sfJ.y > 0.0 && p.y < bot) { float m = sfNoise(vec3(p.x * 0.03 + p.y * 0.012, 0.37, p.z * 0.03 - p.y * 0.008));
    sh = sfJ.y * smoothstep(0.64, 0.86, m) * smoothstep(bot - 16.0, bot - 1.0, p.y); }
  float body = sfA.w * (d * (0.45 + 1.1 * smoothstep(0.2, 0.75, n)) + w + h + co);
  shf = sh / max(body + sh, 1e-4);
  return body + sh;
}
vec3 sfCol(vec3 p, float hf, float n, float lob, float shf, float rel) {
  vec3 above = mix(sfC.rgb, sfB.rgb, clamp(0.08 + hf * 1.05 + 0.55 * (n - 0.5), 0.0, 1.0));
  // from below: the lobes' undersides glow (lit by the village), the hollows between them and the inside go dark
  float rec = smoothstep(0.0, 0.45, hf);
  float lit = clamp(0.62 + 0.55 * rel + 0.25 * (n - 0.5), 0.0, 1.25);
  vec3 under = mix(sfE.rgb * lit, sfI.rgb, clamp(rec * 0.85 + (1.0 - lob) * 0.55 * sfE.w, 0.0, 1.0));
  float wg = sfG.w * (1.0 - smoothstep(sfG.z * 0.15, sfG.z, length(p.xz - sfG.xy)));
  under += sfH.rgb * wg * (0.3 + 0.7 * lob) * (0.6 + 0.6 * max(rel, 0.0)) * (1.0 - 0.8 * rec);
  vec3 c = mix(under, above, smoothstep(0.05, 0.5, hf));
  return mix(c, sfK.rgb, shf);
}
void sfSeg(vec3 ro, vec3 rd, float a, float b, int N, bool quad, float jt, inout float T, inout vec3 acc) {
  float sp = b - a; if (sp <= 0.0) return;
  for (int i = 0; i < 20; i++) { if (i >= N) break;
    float fN = float(N), u = (float(i) + jt) / fN, tt = quad ? a + sp * u * u : a + sp * u, dt = quad ? sp * 2.0 * u / fN : sp / fN;
    vec3 p = ro + rd * tt; float n, hf, lob, shf, rel; float d = sfDen(p, n, hf, lob, shf, rel);
    d *= mix(1.0, mix(sfN.y, sfN.z, smoothstep(2.5, 11.0, tt)), sfN.x);   // falling: thin round the lens (he reads), a blind wall beyond
    float k = 1.0 - exp(-d * max(dt, 0.05));
    acc += T * k * sfCol(p, hf, n, lob, shf, rel); T *= 1.0 - k;
    if (T < 0.008) return;
  }
}
vec4 sfAcc(vec3 ro, vec3 pe) {
  if (sfA.w <= 0.0) return vec4(0.0);
  vec3 rd = pe - ro; float L = length(rd); rd /= max(L, 1e-4);
  float y0 = sfA.x - 8.0, y1 = sfA.y + sfB.w * 1.9 + 6.0, t0 = 0.0, t1 = min(L, 700.0);
  if (abs(rd.y) > 1e-5) { float a = (y0 - ro.y) / rd.y, b = (y1 - ro.y) / rd.y; t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b)); }
  else if (ro.y < y0 || ro.y > y1) return vec4(0.0);
  if (t1 <= t0) return vec4(0.0);
  float jt = 0.5;
#ifdef SF_JITTER
  jt = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));   // interleaved gradient noise
  jt = mix(0.5, jt, sfK.w);
#endif
  float tA = min(t1, t0 + 30.0);
  float T = 1.0; vec3 acc = vec3(0.0);
  // samples scale with the length of the ray inside the layer (a short ray through the edge of the range costs a few)
  int N1 = int(clamp(ceil((tA - t0) / 1.8), 2.0, 15.0)), N2 = int(clamp(ceil((t1 - tA) / 14.0), 2.0, 8.0));
  sfSeg(ro, rd, t0, tA, N1, false, jt, T, acc);
  if (T >= 0.008) sfSeg(ro, rd, tA, t1, N2, true, jt, T, acc);
  float al = 1.0 - T; if (al < 1e-4) return vec4(0.0);
  vec3 col = acc / al;
  float fw = max(dot(rd, normalize(sfD.xyz)), 0.0);
  col += sfB.rgb * sfC.w * pow(fw, 5.0) * step(sfA.y - 2.0, ro.y);
  col = mix(col, sfF.rgb, smoothstep(sfF.w * 0.3, sfF.w, t0) * 0.85);   // far away it melts into the horizon / backdrop
  return vec4(min(col, vec3(1.0)), al);
}
// r2: with the ceiling mesh on (sfL.w > 0), anything in the last ~4 u under the underside fades smoothly into the fog colour
// there (a trunk disappears INTO the ceiling instead of a hard cut; no march, no dither)
void sfCeilFade(vec3 p, inout vec3 c) {
  if (sfL.w <= 0.0 || p.y < sfA.x - 12.0) return;
  float cdd, csw, lob, cl = sfTrunk(p, sfA.z, cdd, csw); cl = sfJ.w * exp(-max(cdd, 0.0) * 0.32) * 0.8;   // r2-judge: the smooth skirt (no spiky crown on the trunk)
  float b = sfBotF(p.xz, sfA.z, cl, lob);
  float k = smoothstep(b - sfL.w, b + 0.3, p.y + (csw - 0.5) * 0.6); k = k * k * (3.0 - 2.0 * k);   // r2-judge: a long soft fade (no jagged blue rim)
  c = mix(c, mix(sfI.rgb, sfE.rgb, 0.7 + 0.1 * csw), k * 0.98);
}`;
  const FOG_GLSL = SF_COMMON + SF_MARCH;
  ST.SF_COMMON = SF_COMMON;
  // ================================================================================================= THE CEILING (r2 fog-hands)
  // Seen from below (looks with ceil), the fog's underside is a real surface: a world-fixed grid (dense round the catch spot,
  // sparse at 450 u) displaced in the vertex shader by the same underside function as the volume (sfBotF: hanging pouches,
  // lumps, deep "drips", a skirt clinging down every trunk), so the trunks visibly go INTO it. Shaded as a glowing white-blue
  // layer: bright pouch bellies, blue creases, cauliflower detail, the square's warm glow and each lantern cluster's warm spot
  // on its underside, faint soft shadows of the town's decks above; the volume (haze, tendrils) is integrated in front of it.
  // Opaque (depth-writes), so the slab's sky box is skipped behind it: no extra cost from below.
  function buildCeiling(uni) {
    const C = SET.MAP.Catch || v3(-28, 0, 37), N = 320, R = 450, g = new THREE.PlaneGeometry(2, 2, N, N); g.rotateX(PI / 2);
    const P = g.attributes.position, wp = u => Math.sign(u) * Math.pow(Math.abs(u), 1.8) * R;
    for (let i = 0; i < P.count; i++) P.setXYZ(i, C.x + wp(P.getX(i)), 0, C.z + wp(P.getZ(i)));
    g.computeBoundingSphere();
    const U = ST.fogU; U.P = Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, 0)); U.S = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0));
    U.M = new THREE.Vector4(0.3, 9, 0.25, 220); U.Mc = new THREE.Color(0.25, 0.25, 0.22); U.Mw = new THREE.Color(1.0, 0.62, 0.3);
    const cu = { ...uni, sfP: { value: U.P }, sfS: { value: U.S }, sfM: { value: U.M }, sfMc: { value: U.Mc }, sfMw: { value: U.Mw } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: cu, fog: false, toneMapped: false, side: THREE.FrontSide,
      vertexShader: SF_COMMON + `
varying vec3 vW; varying vec3 vN; varying float vLob;
float sfCeil(vec2 xz, out float lob) { float cdd, csw, cl = sfTrunk(vec3(xz.x, sfA.x, xz.y), sfA.z, cdd, csw); cl = sfJ.w * exp(-max(cdd, 0.0) * 0.32) * 0.8; return sfBotF(xz, sfA.z, cl, lob); }   // r2-judge: smooth skirt
void main() {
  vec2 xz = (modelMatrix * vec4(position, 1.0)).xz; float lob, l1;
  float y = sfCeil(xz, lob), e = 0.45, yx = sfCeil(xz + vec2(e, 0.0), l1), yz = sfCeil(xz + vec2(0.0, e), l1);
  vN = normalize(vec3(yx - y, -e, yz - y));   // the downward normal of y = f(x, z)
  y = mix(y, sfA.x + 2.6 - sfI.w * 0.6, smoothstep(18.0, 60.0, length(xz - cameraPosition.xz)));   // r2-judge: far off the sacks flatten (no blue mountain line)
  vW = vec3(xz.x, y, xz.y); vLob = lob;
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
}`,
      fragmentShader: FOG_GLSL + `
uniform vec4 sfP[16]; uniform vec4 sfS[8]; uniform vec4 sfM; uniform vec3 sfMc; uniform vec3 sfMw;
varying vec3 vW; varying vec3 vN; varying float vLob;
void main() {
  float t = sfA.z;
  // cauliflower detail: two octaves of world noise bend the normal and the shade a little
  float f1 = sfNoise(vW * 0.32 + vec3(t * 0.05, 0.0, -t * 0.04)), f2 = sfNoise(vW * 0.85 + vec3(3.1, 1.7, 5.3));
  float det = f1 * 0.65 + f2 * 0.35;
  // per-pixel normal (the vertex normals streaked the bellies)
  float l1, cd0, cs0, clp = sfTrunk(vec3(vW.x, sfA.x, vW.z), t, cd0, cs0), e = 1.1; clp = sfJ.w * exp(-max(cd0, 0.0) * 0.32) * 0.8;
  float yx = sfBotF(vW.xz + vec2(e, 0.0), t, clp, l1) - sfBotF(vW.xz - vec2(e, 0.0), t, clp, l1), yz = sfBotF(vW.xz + vec2(0.0, e), t, clp, l1) - sfBotF(vW.xz - vec2(0.0, e), t, clp, l1);
  vec3 n = normalize(vec3(yx, -2.0 * e, yz));   // central differences over 2.2 u: a soft, blurred relief (fog, not plastic)
  float face = clamp(-n.y, 0.0, 1.0), belly = smoothstep(0.08, 0.85, vLob), lit = pow(face, 1.5);
  // the body: bright white-blue bellies, the sides of the pouches darker, deep blue creases; a slow glow pattern (thinner
  // places of the layer glow more) so it is not an even sheet
  float gp = sfNoise(vec3(vW.xz * 0.02 + vec2(t * 0.004, 0.0), 6.6));
  float dist = length(vW - cameraPosition), farK = smoothstep(18.0, 100.0, dist);   // far off: an even glow, no relief (no "mountains")
  vec3 col = mix(sfI.rgb, sfE.rgb, mix(pow(clamp(belly * 0.5 + lit * 0.42 - 0.02 + (det - 0.5) * 0.25 + (gp - 0.5) * 0.5, 0.0, 1.0), 1.2), 0.62 + (gp - 0.5) * 0.3, farK));
  // soft edges: where the view grazes a pouch, it goes pale and glowing (light through the thin edge of the fog)
  vec3 vd = normalize(vW - cameraPosition); float rim = 1.0 - abs(dot(n, vd));
  col = mix(col, sfE.rgb * 1.08, pow(rim, 3.0) * 0.55 * (1.0 - smoothstep(25.0, 90.0, length(vW - cameraPosition))));
  col += sfMc * pow(belly * lit, 2.0) * (0.75 + 0.5 * det);                 // the glowing cores
  // warm: the square's glow pooled under the ceiling + a spot over each lantern cluster
  vec3 warm = vec3(0.0);
  { vec2 dv = vW.xz - sfG.xy; float gw = sfG.w * exp(-dot(dv, dv) / (sfG.z * sfG.z * 0.09)); vec3 ld = normalize(vec3(sfG.x, 2.0, sfG.y) - vW);
    warm += sfH.rgb * gw * (0.3 + 0.7 * max(dot(n, ld), 0.0)); }
  for (int i = 0; i < 16; i++) { vec4 L = sfP[i]; if (L.w <= 0.0) continue; vec3 d = L.xyz - vW; float dd = dot(d, d);
    float fo = 1.0 / (1.0 + dd / (sfM.y * sfM.y)); warm += sfMw * L.w * (0.3 + 0.7 * max(dot(n, d * inversesqrt(dd)), 0.0)) * fo * fo; }
  warm = min(warm, vec3(0.4, 0.22, 0.06)); col += warm * (0.55 + 0.6 * belly);
  // the town above: faint soft shadows of its decks
  float s = 0.0;
  for (int i = 0; i < 8; i++) { vec4 S = sfS[i]; if (S.z <= 0.0) continue; s = max(s, S.w * (1.0 - smoothstep(S.z * 0.45, S.z * 1.25, length(vW.xz - S.xy) + (det - 0.5) * 4.0))); }
  col *= 1.0 - sfM.z * s;
  col = mix(col, sfF.rgb, smoothstep(sfM.w * 0.2, sfM.w, length(vW - cameraPosition)) * 0.8);   // far: it melts into the backdrop
  // the thin haze under the ceiling (analytic: the marched volume dithered on a near surface)
  col = mix(col, sfF.rgb, (1.0 - exp(-length(vW - cameraPosition) * 0.006)) * 0.6);
  col = mix(col, mix(sfE.rgb, sfF.rgb, 0.35), 0.22 + 0.3 * smoothstep(10.0, 60.0, length(vW - cameraPosition)));   // r2-judge: a veil of mist in front of the relief (fog, not foam)
  gl_FragColor = vec4(col, 1.0);
}` }));
    m.name = 'FogCeiling'; m.frustumCulled = false; m.visible = false; m.raycast = () => {}; world.add(m); SET.fogCeil = m; return m; }
  // the lantern clusters (village lamps + paper lanterns under the fog) for the ceiling's warm spots: 6 u cells, made once
  const ceilLights = () => { if (ST.ceilL) return ST.ceilL; const pts = [], cell = new Map();
    for (const l of E.LAMPS || []) if (l.glass && l.glass.y < Y_FB - 2) pts.push([l.glass, 1]);
    const mm = new THREE.Matrix4(), q = v3(0, 0, 0);
    world.traverse(o => { if (o.isInstancedMesh && o.name === 'PaperLanterns' && /paper/i.test(o.material.name || 'paper')) for (let k = 0; k < o.count; k += 2) { o.getMatrixAt(k, mm); q.setFromMatrixPosition(mm); if (q.y < Y_FB - 2) pts.push([q.clone(), 0.5]); } });
    for (const [p, w] of pts) { const key = Math.floor(p.x / 6) + ',' + Math.floor(p.z / 6); let c = cell.get(key); if (!c) cell.set(key, c = { p: v3(0, 0, 0), w: 0 }); c.p.addScaledVector(p, w); c.w += w; }
    ST.ceilL = [...cell.values()].map(c => ({ p: c.p.multiplyScalar(1 / c.w), w: c.w })); return ST.ceilL; };
  ST.fogU = { A: { x: Y_FB, y: Y_FT, z: 0, w: 0 }, B: { x: 0.8, y: 0.8, z: 0.8, w: 3 }, C: { x: 0.5, y: 0.5, z: 0.55, w: 0 }, D: { x: 0, y: 1, z: 0, w: 0 }, E: { x: 0.8, y: 0.8, z: 0.8, w: 0 },
    F: { x: 0.2, y: 0.25, z: 0.4, w: 400 }, G: { x: 0, y: 0, z: 1, w: 0 }, H: { x: 1, y: 0.7, z: 0.4, w: 0 },
    I: { x: 0.2, y: 0.22, z: 0.3, w: 4.5 }, J: { x: 0, y: 0, z: 0, w: 0 }, K: { x: 0.8, y: 0.85, z: 1.0, w: 1 }, L: { x: 0, y: 0, z: 1, w: 0 }, N: { x: 0, y: 1, z: 1, w: 0 },
    T: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) };
  { const U = ST.fogU, uni = { sfA: { value: U.A }, sfB: { value: U.B }, sfC: { value: U.C }, sfD: { value: U.D }, sfE: { value: U.E }, sfF: { value: U.F }, sfG: { value: U.G }, sfH: { value: U.H },
      sfI: { value: U.I }, sfJ: { value: U.J }, sfK: { value: U.K }, sfL: { value: U.L }, sfN: { value: U.N }, sfT: { value: U.T } };
    ST.fogUni = uni; ST.FOG_GLSL = FOG_GLSL;
    Object.assign(THREE.UniformsLib.fog, uni);
    for (const sh of Object.values(THREE.ShaderLib)) if (sh.uniforms && sh.uniforms.fogColor) Object.assign(sh.uniforms, uni);
    const C = THREE.ShaderChunk;
    if (!C.fog_pars_fragment.includes('sfAcc')) {
      C.fog_pars_vertex += '\n#ifdef USE_FOG\nvarying vec3 vSfW;\n#endif\n';
      C.fog_vertex += '\n#ifdef USE_FOG\nvSfW = (mvPosition.xyz - viewMatrix[3].xyz) * mat3(viewMatrix);\n#endif\n';
      C.fog_pars_fragment += '\n#ifdef USE_FOG\nvarying vec3 vSfW;\n' + FOG_GLSL + '\n#endif\n';
      C.fog_fragment += '\n#ifdef USE_FOG\n{ vec4 fb = sfAcc(cameraPosition, vSfW); gl_FragColor.rgb = mix(gl_FragColor.rgb, fb.rgb, fb.a); sfCeilFade(vSfW, gl_FragColor.rgb); }\n#endif\n';
    }
    // the sky side: a box round everything (x / z +-450, y -6 .. 46), back faces, the same integral (the village floor and its
    // backdrop are inside it, so their own fog step does that work and the box only shows where a ray reaches the sky)
    const vol = new THREE.Mesh(new THREE.BoxGeometry(900, 52, 900), new THREE.ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, toneMapped: false,
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: FOG_GLSL + '\nvarying vec3 vW; void main() { gl_FragColor = sfAcc(cameraPosition, vW); }' }));
    vol.position.set(0, 20, 0); vol.renderOrder = 2; vol.frustumCulled = false; vol.name = 'FogSlab'; vol.raycast = () => {};
    world.add(vol); SET.fogSlab = vol;
    buildCeiling(uni); }
  // per look: d density, bw billow height, lit (top) / deep / under (bottom) colours (display-referred, the volume is not tone
  // mapped), gl glint toward the key, on
  // per look: d density, bw billow height, lit (top) / deep (valley) / under (bottom) colours (display-referred: the volume is
  // not tone mapped), gl glint toward the key, wi wisps over the top, uc the underside's lobe contrast, far / fd the colour and
  // distance it melts into (the horizon from above, the backdrop from below), glow the village lights on the ceiling (below)
  // (fog part r1) new per-look keys: rec the recess colour (hollows between the ceiling's lobes / deep inside it), lob the lobe
  // depth (u), td hanging tendrils, sh light shafts (density) + shc their colour, st strata inside the body, co the collars round
  // the trunks. The village's warm glow (glow) pools under the lobes round the square.
  ST.fogLook = {
    tnight: { d: 0.55, bw: 2.8, lit: [0.60, 0.69, 0.92], deep: [0.17, 0.23, 0.42], under: [0.50, 0.55, 0.66], gl: 0.30, wi: 0.6, uc: 0.8, far: [0.24, 0.33, 0.56], fd: 380, glow: 0,
      rec: [0.30, 0.34, 0.48], lob: 4.5, td: 0.5, sh: 0.0, st: 0.6, co: 1.0 },
    // the storm: a dark blue churning sea (not grey), more wisps, lightning lights it up (SET.fogFlash)
    tstorm: { d: 0.62, bw: 3.8, lit: [0.42, 0.50, 0.70], deep: [0.05, 0.07, 0.15], under: [0.30, 0.34, 0.46], gl: 0.0, wi: 1.0, uc: 0.8, far: [0.10, 0.13, 0.23], fd: 240, glow: 0,
      rec: [0.12, 0.14, 0.22], lob: 4.5, td: 0.5, sh: 0.0, st: 0.7, co: 1.2 },
    tday: { d: 0.55, bw: 2.6, lit: [0.98, 0.98, 1.0], deep: [0.70, 0.75, 0.85], under: [0.85, 0.86, 0.88], gl: 0.15, wi: 0.5, uc: 0.8, far: [0.86, 0.89, 0.95], fd: 420, glow: 0,
      rec: [0.62, 0.65, 0.72], lob: 4.5, td: 0.4, sh: 0.0, st: 0.5, co: 0.9 },
    tdusk: { d: 0.55, bw: 2.6, lit: [1.0, 0.80, 0.70], deep: [0.48, 0.38, 0.48], under: [0.80, 0.72, 0.70], gl: 0.35, wi: 0.6, uc: 0.8, far: [0.78, 0.55, 0.52], fd: 380, glow: 0,
      rec: [0.50, 0.40, 0.46], lob: 4.5, td: 0.4, sh: 0.0, st: 0.5, co: 0.9 },
    // from below: a low glowing ceiling of soft grey-lavender pillows (not a sky), warm over the square, dark hollows between
    // the lobes, tendrils hanging between the trunks, faint moonlit shafts
    // r2 (fog-hands): + ceil (the ceiling mesh: core glow, warm lantern spots, deck shadows, far fade), drip (deep hanging lumps),
    // skirt (the fog clinging down the trunks); the light-beam quads are off (they read as vertical smears)
    below: { d: 0.62, bw: 2.6, lit: [0.66, 0.73, 0.88], deep: [0.22, 0.27, 0.40], under: [0.54, 0.68, 1.0], gl: 0.0, wi: 0.6, uc: 1.0, far: [0.30, 0.38, 0.62], fd: 230, glow: 0.10,
      rec: [0.30, 0.35, 0.56], lob: 2.6, td: 0.0, sh: 0, beams: 0, shc: [0.78, 0.85, 1.0], st: 1.0, co: 1.3, drip: 1.8, skirt: 0.3,
      ceil: { core: [0.05, 0.07, 0.10], warm: [1.0, 0.62, 0.3], lampK: 0.8, lampR: 7, shadow: 0.25, fd: 130, fade: 9 } },   // r2-judge: softer, shallower sacks; trunks fade over 9 u
  };
  SET.fogK = 1;   // a shot may thin the whole layer for a frame (0..1)
  SET.fogFlash = 0;   // a lightning flash (0..1) for one frame: the storm fog lights up (reset() puts it back to 0)

  // ================================================================================================= THE STORM LOOK (fog part)
  // The storm (lines 9-20) was grey and washed out. tstorm (sets.js LOOKS) is pushed here toward a dark blue night storm with
  // contrast: a deep blue distance fog, a cool blue sky fill, more saturation and contrast; the faces stay readable (the key
  // and exposure are unchanged; mean luma checked >= 65 on the storm views). Only these keys are overridden.
  { const L = E.LOOKS.tstorm; if (L) Object.assign(L, { fog: [0x1f2a48, 30, 230], hemi: [0x8ea2d6, 0x2a2a3c, 1.12], env: [0x7c90c8, 0x34405e, 0x14161e, 0.55],
      sat: 1.16, con: 1.12, bloomK: 0.5 }); }
  // THE LIGHTNING CUE: SET.lightning(k, o) for this frame (k 0..1; shots drive k from their own time, e.g. with
  // SET.lightningK(t - t0), a double flicker that is a pure function of time): the sky fill jumps and the storm fog lights up
  // (SET.flash), and a forked bolt is drawn far off behind the trees (o.at: a ground point it strikes toward, o.seed: its shape).
  { const boltM = new THREE.MeshBasicMaterial({ color: 0xe8f0ff, fog: false, toneMapped: false, transparent: true, depthWrite: false });
    const glowM = new THREE.MeshBasicMaterial({ color: 0x8fb0ff, fog: false, toneMapped: false, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
    const bolts = [], seg = new THREE.BoxGeometry(1, 1, 1);
    for (let s = 0; s < 3; s++) { const g = new THREE.Group(); g.name = 'Lightning' + s; g.visible = false; world.add(g);
      const pts = [v3(0, 0, 0)]; let p = v3(0, 0, 0);
      for (let k = 0; k < 14; k++) { p = p.clone().add(v3((E.hash(k, s * 7 + 1) - 0.5) * 16, -11 - 6 * E.hash(k, s * 7 + 2), (E.hash(k, s * 7 + 3) - 0.5) * 10)); pts.push(p); }
      const add = (A, B, w) => { const d = B.clone().sub(A), m = new THREE.Mesh(seg, boltM), h = new THREE.Mesh(seg, glowM);
        for (const [o, ww] of [[m, w], [h, w * 7]]) { o.scale.set(ww, d.length(), ww); o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); o.frustumCulled = false; o.renderOrder = 1; g.add(o); } };
      for (let k = 0; k + 1 < pts.length; k++) add(pts[k], pts[k + 1], 0.9);
      for (const k of [3, 7, 10]) { let q = pts[k]; for (let j = 0; j < 4; j++) { const r = q.clone().add(v3((E.hash(j, k + s) - 0.5) * 12 + 6, -8, (E.hash(k, j + s) - 0.5) * 8)); add(q, r, 0.5); q = r; } }
      bolts.push(g); }
    SET.lightningK = dt => (dt < 0 || dt > 0.9) ? 0 : Math.max(Math.exp(-dt * 22), 0.85 * Math.exp(-Math.max(0, dt - 0.16) * 14) * (dt > 0.16 ? 1 : 0), 0.5 * Math.exp(-Math.max(0, dt - 0.42) * 10) * (dt > 0.42 ? 1 : 0));
    // (the bolt is placed in fogFrame, after the shot has set the lens)
    SET.lightning = (k = 1, o = {}) => { k = Math.max(0, Math.min(1, k)); if (k <= 0) return; if (SET.flash) SET.flash(k); if (k >= 0.35) ST.boltReq = o; };
    ST.placeBolt = (E2) => { const o = ST.boltReq; ST.boltReq = null; if (!o) return; const cp = E2.camera.position, b = bolts[(o.seed || 0) % 3];
      let at = o.at; if (!at) { const f = v3(0, 0, 0); E2.camera.getWorldDirection(f); f.y = 0; f.normalize(); const sd = v3(-f.z, 0, f.x);
        at = cp.clone().addScaledVector(f, 240).addScaledVector(sd, (E.hash(o.seed || 0, 5) - 0.5) * 120); }
      b.position.set(at.x, 175, at.z); b.lookAt(cp.x, 175, cp.z); b.visible = true; ST.boltOn = b; };
    ST.bolts = bolts; }
  // rain lit by the lanterns: each streak within ~7 u of a lit lantern is tinted warm and brighter (per frame, from the
  // streak's position; the lanterns are the engine's LAMPS with glass)
  const rainLit = () => { const im = ST.rainIM; if (!im || !im.visible) return;
    if (!ST.rainLamps) ST.rainLamps = (E.LAMPS || []).filter(l => l.glass && l.glass.y > Y_FT).map(l => l.glass.clone());
    const N = im.count, a = im.instanceMatrix.array, c = new THREE.Color(), L = ST.rainLamps;
    if (!im.instanceColor) { im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); im.material.needsUpdate = true; }
    const fl = Math.max(0, Math.min(1, SET.fogFlash || 0));
    for (let j = 0; j < N; j++) { const x = a[j * 16 + 12], y = a[j * 16 + 13], z = a[j * 16 + 14]; let w = 0;
      for (const g of L) { const dx = x - g.x, dy = y - g.y, dz = z - g.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < 49) w = Math.max(w, 1 - Math.sqrt(d2) / 7); }
      const b = 0.62 + 0.5 * fl; c.setRGB(b * 0.78 + w * 1.5, b * 0.86 + w * 0.95, b + w * 0.35); im.instanceColor.setXYZ(j, c.r, c.g, c.b); }
    im.instanceColor.needsUpdate = true; im.material.opacity = 0.55; };

  // THE FALL THROUGH THE FOG: when the lens is inside the layer, ~10 soft horizontal cloud sheets (fixed heights, following the
  // lens in x / z) rush past a vertical camera move; each fades in as it nears the lens and out as the lens passes through it
  const fallTex = E.canvasTex(512, 512, (g, w) => { g.clearRect(0, 0, w, w);
    for (let k = 0; k < 34; k++) { const x = E.hash(k, 3) * w, y = E.hash(k, 5) * w, r = 22 + 60 * E.hash(k, 7), al = 0.35 + 0.4 * E.hash(k, 9);
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]]) { const cx = x + ox, cy = y + oy, rg = g.createRadialGradient(cx - r * 0.2, cy - r * 0.25, 0, cx, cy, r);
        rg.addColorStop(0, `rgba(255,255,255,${al})`); rg.addColorStop(0.55, `rgba(205,212,232,${al * 0.75})`); rg.addColorStop(1, 'rgba(150,160,190,0)');
        g.fillStyle = rg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); } } });
  fallTex.wrapS = fallTex.wrapT = THREE.RepeatWrapping; fallTex.repeat.set(3, 3);
  const fallA = E.canvasTex(256, 256, (g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); rg.addColorStop(0, '#fff'); rg.addColorStop(0.45, '#fff'); rg.addColorStop(1, '#000'); g.fillStyle = rg; g.fillRect(0, 0, w, w); });
  fallA.colorSpace = THREE.NoColorSpace;
  const cards = [];
  for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshBasicMaterial({ map: fallTex.clone(), alphaMap: fallA, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = Y_FB + 2.0 + k * 1.75; m.renderOrder = 3; m.visible = false; m.frustumCulled = false;
    m.userData.off = [E.hash(k, 13), E.hash(k, 17)]; m.name = 'FogFallCard' + k; world.add(m); cards.push(m); }
  const fallCards = (E2, L, inside) => { const cp = E2.camera.position;
    for (const m of cards) { const dy = Math.abs(m.position.y - cp.y), sm = (a0, a1, x) => { const u = Math.max(0, Math.min(1, (x - a0) / (a1 - a0))); return u * u * (3 - 2 * u); }, a = inside * sm(0.4, 1.4, dy) * (1 - sm(3.5, 8.0, dy));
      m.visible = a > 0.01; if (!m.visible) continue;
      m.position.x = cp.x; m.position.z = cp.z;
      m.material.map.offset.set(m.userData.off[0] + cp.x / 46.7, m.userData.off[1] - cp.z / 46.7);   // world-locked pattern
      const hf = (m.position.y - Y_FB) / (Y_FT - Y_FB), c = m.material.color;
      c.setRGB(0.5 + 0.5 * L.lit[0], 0.5 + 0.5 * L.lit[1], 0.5 + 0.5 * L.lit[2]).multiplyScalar(0.7 + 0.3 * hf); m.material.opacity = a * 0.85; } };

  // LIGHT SHAFTS UNDER THE CEILING (cheap): ~9 soft slanted beams of pale moonlight coming down through thin places of the fog
  // round the square (additive camera-facing quads, turning about their own slanted axis); drawn only for looks with
  // beams, with the lens under the fog. A slow breathing of their strength (E.T).
  const beamTex = E.canvasTex(64, 256, (g, w, h) => { const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gx; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, h);
    gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.12, 'rgba(0,0,0,1)'); gy.addColorStop(0.55, 'rgba(0,0,0,0.55)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, w, h); });
  const beams = [];
  for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: beamTex, color: 0xb8c8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
    m.renderOrder = 4; m.visible = false; m.frustumCulled = false; m.name = 'FogBeam' + k; world.add(m);
    beams.push({ m, a: E.hash(k, 21) * 2 * Math.PI, r: 13 + 26 * E.hash(k, 23), w: 2.2 + 3.0 * E.hash(k, 25), lean: 0.18 + 0.12 * E.hash(k, 27), ph: E.hash(k, 29) * 6 }); }
  const _ax = v3(0, 0, 0), _to = v3(0, 0, 0), _x = v3(0, 0, 0), _z = v3(0, 0, 0), _mm = new THREE.Matrix4();
  const beamFrame = (E2, L, cy) => { const on = !!(L && L.beams) && cy < Y_FB - 1, C = SET.MAP.Catch;
    for (const b of beams) { b.m.visible = on && !!C; if (!b.m.visible) continue;
      const top = v3(C.x + Math.sin(b.a) * b.r, Y_FB + 0.5, C.z + Math.cos(b.a) * b.r), H = Y_FB + 0.5;
      _ax.set(0.55 * b.lean, -1, 0.35 * b.lean).normalize();   // the beams lean the same way (one moon)
      const mid = top.clone().addScaledVector(_ax, H / 2 / -_ax.y);
      _to.copy(E2.camera.position).sub(mid); _x.copy(_ax).cross(_to).normalize(); _z.copy(_x).cross(_ax).normalize();
      _mm.makeBasis(_x.multiplyScalar(b.w), _ax.clone().multiplyScalar(-H / -_ax.y), _z); _mm.setPosition(mid); b.m.matrixAutoUpdate = false; b.m.matrix.copy(_mm); b.m.matrixWorldNeedsUpdate = true;
      b.m.material.opacity = L.beams * (0.2 + 0.07 * Math.sin(E2.T * 0.4 + b.ph)); } };

  ST.fogFrame = (E2) => {
    for (const m of cards) m.visible = false;
    beamFrame(E2, ST.fogLook[E2.curLookName], E2.camera.position.y); const L = ST.fogLook[E2.curLookName], U = ST.fogU, cy = E2.camera.position.y;
    for (const o of ST.lowFx || []) if (cy > Y_FB) o.visible = false;
    for (const o of ST.highFx || []) if (cy < Y_FT) o.visible = false;
    ST.boltOn = null; if (ST.placeBolt) ST.placeBolt(E2); for (const b of ST.bolts || []) if (b !== ST.boltOn) b.visible = false;
    rainLit();
    if (!L) { U.A.w = 0; SET.fogSlab.visible = false; if (SET.fogCeil) SET.fogCeil.visible = false; return; }
    SET.fogSlab.visible = true;
    const fl = Math.max(0, Math.min(1, SET.fogFlash || 0)), FT = [0.74, 0.80, 0.98]; let fi = 0; const lf = c => { const g = FT[fi++ % 3]; return c + (g - c) * fl * 0.65; };
    const inside = Math.max(0, Math.min(1, (cy - Y_FB - 1) / 2, (Y_FT - 1 - cy) / 2));   // the lens inside the layer (the fall)
    U.A.x = Y_FB; U.A.y = Y_FT; U.A.z = E2.T; U.A.w = L.d * SET.fogK; U.N.x = inside; U.N.y = 0.42; U.N.z = 1.9;   // r2: the fall is dense (blind) but Daniel, close to the lens, reads
    fallCards(E2, L, inside);
    U.B.x = lf(L.lit[0]); U.B.y = lf(L.lit[1]); U.B.z = lf(L.lit[2]); U.B.w = ST.handsOn ? Math.min(L.bw, 0.9) : L.bw; U.H.w = ST.handsOn ? 1 : 0;   // the hands field: a calmer top so every figure is half in it
    U.C.x = lf(L.deep[0]); U.C.y = lf(L.deep[1]); U.C.z = lf(L.deep[2]); U.C.w = L.gl;
    U.D.w = ST.handsOn ? Math.min(L.wi ?? 0, 0.15) : (L.wi ?? 0);   // r2: the veils over the top would wash out the hands field
    U.E.x = L.under[0]; U.E.y = L.under[1]; U.E.z = L.under[2]; U.E.w = L.uc ?? 0.85;
    U.F.x = L.far[0]; U.F.y = L.far[1]; U.F.z = L.far[2]; U.F.w = L.fd;
    const C = SET.MAP.Catch; if (C) { U.G.x = C.x; U.G.y = C.z; } U.G.z = 80; U.G.w = L.glow || 0; U.H.x = 1.0; U.H.y = 0.72; U.H.z = 0.38;
    const rc = L.rec || L.deep; U.I.x = rc[0]; U.I.y = rc[1]; U.I.z = rc[2]; U.I.w = L.lob ?? 4.5;
    U.J.x = cy < Y_FB + 2 ? (L.td || 0) : 0; U.J.y = cy < Y_FB ? (L.sh || 0) : 0; U.J.z = (L.st || 0) * inside; U.J.w = L.co || 0;   // the costly terms only where they can be seen
    const sc = L.shc || [0.8, 0.85, 1.0]; U.K.x = sc[0]; U.K.y = sc[1]; U.K.z = sc[2]; U.K.w = cy < Y_FB ? 1.0 : 0.0;   // judge pass: dither the march from below (the ceiling banded into horizontal steps)
    // r2: THE CEILING mesh (looks with ceil, the lens under the fog)
    const ce = L.ceil, ceilOn = !!ce && cy < Y_FB + 2 && U.A.w > 0;
    if (SET.fogCeil) SET.fogCeil.visible = ceilOn;
    U.L.x = L.drip || 0; U.L.y = L.skirt || 0; U.L.z = ceilOn ? 0 : 1; U.L.w = ceilOn ? (ce.fade ?? 4) : 0;
    if (ceilOn) { U.M.set(0, ce.lampR ?? 9, ce.shadow ?? 0.25, ce.fd ?? 220); U.Mc.setRGB(...(ce.core || [0.25, 0.25, 0.22])); U.Mw.setRGB(...(ce.warm || [1, 0.62, 0.3]));
      const cx0 = E2.camera.position.x, cz0 = E2.camera.position.z, d2 = p => (p.x - cx0) ** 2 + (p.z - cz0) ** 2;
      const Ls = ceilLights().map(c => [c, c.w / (1 + d2(c.p) / 2500)]).sort((a, b) => b[1] - a[1]);
      for (let i = 0; i < 16; i++) { const c = Ls[i] && Ls[i][0]; if (c) U.P[i].set(c.p.x, c.p.y, c.p.z, (ce.lampK ?? 0.5) * Math.min(2.2, Math.sqrt(c.w))); else U.P[i].set(0, 0, 0, 0); }
      const Ds = (SET.kit && SET.kit._decks || []).map(D => { const p = D.g.getWorldPosition(v3(0, 0, 0)); return [p, Math.max(D.w || 6, D.d || 6) * 0.62, d2(p)]; }).sort((a, b) => a[2] - b[2]);
      for (let i = 0; i < 8; i++) { const D = Ds[i]; if (D) U.S[i].set(D[0].x, D[0].z, D[1], 1); else U.S[i].set(0, 0, 0, 0); } }
    // the 12 trunks nearest the lens (for the collars)
    const cx = E2.camera.position.x, cz = E2.camera.position.z;
    const Ts = (SET.trees || []).map(T => [T, (T.x - cx) ** 2 + (T.z - cz) ** 2]).sort((p, q) => p[1] - q[1]);
    for (let i = 0; i < 12; i++) { const T = Ts[i] && Ts[i][0]; if (T) U.T[i].set(T.x, T.z, T.r, E2.hash(i, Math.round(T.x)) * 9); else U.T[i].set(0, 0, 0, 0); }
    const s = E2.curLook && E2.curLook.sun && E2.curLook.sun[2]; if (s) { U.D.x = s.x; U.D.y = s.y; U.D.z = s.z; } };
}
