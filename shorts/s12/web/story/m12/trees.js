// s12 "The Fog Below" - THE TREES (web/story/m12/trees.js, docs/MODELS_12.md section 5 "trees").
// Owner: the trees part. Kit (kitTrees, called from kit12 buildKit): the bark / leaf / crack materials, SET.kit.tree (giant
// trunk + root flare + buttress roots + leaf crown), SET.kit.branch (a limb with collar, bark ridges, twigs and leaf tufts),
// SET.kit.breakBranch (THE BREAKABLE BRANCH: crack / snap state), SET.kit.leafClump (a blocky leaf cluster, for other parts).
// Sets (called from kit12 buildSets, in this order): buildGiants (T0-T9 + the far forest -> SET.T, SET.trees),
// buildHomeBranches (SET.walkBranch y 58, SET.crackBranch y 57), buildStormBranch (SET.storm y 40, SET.stormFork, SET.stormRope,
// MAP.Storm / StormDir / StormRope). World coordinates are fixed: staging depends on them.
//
// r2 (models pass, the user: "make the models A LOT better quality"): every tree model is rich three.js geometry built here
// (no frame-stepped anything; all variation from E.hash seeds), one merged BufferGeometry per material per model, flat-shaded
// faces with per-vertex colours (a baked-AO feel: plate feet and side faces dark, ledges lit) times a mottled grain map.
//  * trunk: an inner dark core (the furrows) wrapped in staggered blocky bark PLATES (trapezoid section: the lit outer face and
//    two shaded bevel sides), plates of uneven width and length with cross-gaps, moss on the plates round the fog line and at the
//    foot, knot holes (flush in the deck band), burls (village / upper trunk), climbing vines. The trunk surface stays within
//    r +- 0.15 from y 14 to y 92 (decks are cut round r + 0.08); below y 12 it flares out (1.62 r at the ground), above y 92 it
//    tapers to 0.8 r at the top.
//  * roots: 5-8 buttress roots per tree, one continuous tapering loft each, growing out of the flare and bending down into the
//    ground (max reach 2.0 r, inside the village's r * 2.15 + 1 keep-out circle; none within 10 of the catch spot), stones.
//  * crown (the SET.wind pivot group at top - 34 is unchanged): thick limbs out of the trunk top that fork, carrying many
//    bevelled leaf blocks in 4 greens (lit tops, dark undersides), hanging vines.
//  * branch: a bevelled octagonal limb. The top centre line stays flat at y (feet) for the whole length and the side faces stay
//    flat at +-w/2 up to u 0.75 (the hang / slip rigs); a collar flare at the trunk (sideways and down only), bark ridges under
//    it, a taper past u 0.75, side twigs with leaf tufts, a forked tip, hanging moss.
//
// r3 (bark pass, the user: "make the bark look like REAL tree bark"): the trunks, roots, crown limbs and branches wear one baked
// bark (src/models/t12_bark.mjs -> textures/t12_bark_{col,nrm,h}.png): a domain-warped stretched-voronoi net of furrows that wander,
// split and merge, rounded plates broken by uneven horizontal cracks, fibre streaks, grey weathered crests, sparse lichen; colour +
// normal map, a 1/4-size detail layer in the shader, moss grown into the crevices by a per-vertex 'moss' attribute. The trunk is now
// ONE smooth vertex-displaced surface (the plate / core blocks of r2 are gone): buttress ridges flaring into the roots, a slow
// irregular wobble, knot eyes and burls. The r2 notes above about plates / core no longer apply; everything else stands.
import { kitUtil } from './util.js';

// ------------------------------------------------------------------------------------- the baked bark (src/models/t12_bark.mjs)
// textures/t12_bark_col.png (RGBA: colour + moss affinity), _nrm.png (normal), _h.png (the blurred height the trunk vertices are
// displaced by). Loaded once with a top-level await (the module graph waits, so the first frame always has them); flipY: row 0 =
// v 0. Missing files -> null (flat fallback, a console warning).
const BARKIMG = await (async () => {
  try {
    const url = n => new URL(`../../../textures/t12_bark_${n}.png`, import.meta.url);
    const bm = async n => createImageBitmap(await (await fetch(url(n))).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' });
    const [col, nrm, hb] = await Promise.all([bm('col'), bm('nrm'), bm('h')]);
    const c = document.createElement('canvas'); c.width = hb.width; c.height = hb.height; const g = c.getContext('2d'); g.drawImage(hb, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, h = new Float32Array(c.width * c.height); for (let k = 0; k < h.length; k++) h[k] = d[k * 4] / 255;
    return { col, nrm, h, gw: c.width, gh: c.height };
  } catch (e) { console.warn('trees.js: bark textures missing (node src/models/t12_bark.mjs)', e); return null; }
})();
const BTW = 10.4, BTH = 20;   // one bark tile in world units (around x up)

// ------------------------------------------------------------------------------------- geometry builder (flat faces, colours, uv)
function makeGB(THREE) {
  const P = [], C = [], U = [], I = [], MO = []; let n = 0;
  const st = { mz: 0 };   // the moss amount written with the next faces (bark material only)
  const V = THREE.Vector3, nm = new V(), e1 = new V(), e2 = new V(), d = new V();
  // a convex polygon (3+ points). cols: one THREE.Color or one per point. hint: the normal is flipped to point along it.
  const face = (pts, cols, hint, tu = 2, tv = 2, uvs = null) => {
    const k = pts.length; nm.set(0, 0, 0);
    for (let i = 0; i < k; i++) { const a = pts[i], b = pts[(i + 1) % k]; nm.x += (a.y - b.y) * (a.z + b.z); nm.y += (a.z - b.z) * (a.x + b.x); nm.z += (a.x - b.x) * (a.y + b.y); }
    if (nm.lengthSq() < 1e-14) return;
    const ord = [...Array(k).keys()]; if (hint && nm.dot(hint) < 0) { ord.reverse(); nm.negate(); }
    nm.normalize(); const p0 = pts[ord[0]]; e1.subVectors(pts[ord[1]], p0).normalize(); e2.crossVectors(nm, e1);
    for (const i of ord) { const p = pts[i], c = Array.isArray(cols) ? cols[i] : cols; d.subVectors(p, p0);
      P.push(p.x, p.y, p.z); C.push(c.r, c.g, c.b); MO.push(st.mz); if (uvs) U.push(uvs[i][0], uvs[i][1]); else U.push(d.dot(e1) / tu, d.dot(e2) / tv); }
    for (let i = 1; i < k - 1; i++) I.push(n, n + i, n + i + 1); n += k;
  };
  const cen = pts => { const c = new V(); for (const p of pts) c.add(p); return c.divideScalar(pts.length); };
  // loft: rings of m points (closed). col(s, i) -> Color | [4 Colors] | null (skip). o: { cap0, cap1 (Colors), hint(fc, s, i), tu, tv }
  const loft = (rings, col, o = {}) => {
    const m = rings[0].length;
    for (let s = 0; s + 1 < rings.length; s++) { const A = rings[s], B = rings[s + 1], cc = cen(A.concat(B));
      for (let i = 0; i < m; i++) { const j = (i + 1) % m, c = col(s, i); if (!c) continue; const pts = [A[i], A[j], B[j], B[i]], fc = cen(pts);
        face(pts, Array.isArray(c) ? c : c, o.hint ? o.hint(fc, s, i) : fc.clone().sub(cc), o.tu, o.tv, o.uv ? [o.uv(s, i), o.uv(s, i + 1), o.uv(s + 1, i + 1), o.uv(s + 1, i)] : null); } }
    const c0 = cen(rings[0]), c1 = cen(rings[rings.length - 1]);
    if (o.cap0) face(rings[0], o.cap0, c0.clone().sub(c1), o.tu, o.tv);
    if (o.cap1) face(rings[rings.length - 1], o.cap1, c1.clone().sub(c0), o.tu, o.tv);
  };
  const geo = () => { const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('moss', new THREE.Float32BufferAttribute(MO, 1)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return g; };
  return { face, loft, geo, cen, st, get count() { return n; } };
}

export function kitTrees(E, ST) {
  const { THREE, PI, v3, world, SET, canvasTex } = E;
  const { M, mesh } = kitUtil(E);
  const KIT = SET.kit, H = E.hash, V = THREE.Vector3;
  const col = h => new THREE.Color(h), mul = (c, f) => c.clone().multiplyScalar(f);
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // ------------------------------------------------------------------------------------------------- materials
  // the old canvas bark (kept: ST.mats.barkT)
  const barkT = canvasTex(256, 512, (g, w, h) => { const r = E.rng(12);
    g.fillStyle = '#24160d'; g.fillRect(0, 0, w, h);
    let x = 0; while (x < w) { const cw = 16 + Math.floor(r() * 22), ww = Math.min(cw, w - x); let y = -Math.floor(r() * 200);
      while (y < h) { const bh = 130 + Math.floor(r() * 260), c = new THREE.Color(0x7a5236).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.12);
        for (const dy of [0, h]) { const yy = y - dy; g.fillStyle = '#' + c.getHexString(); g.fillRect(x + 3, yy + 2, ww - 6, bh - 4); }
        y += bh; }
      x += cw; } });
  barkT.wrapS = barkT.wrapT = THREE.RepeatWrapping;
  // grain: a light mottled map (blotches, short fibre streaks, specks) that multiplies the vertex colours; isotropic enough that
  // the face uv orientation does not matter
  const grainT = canvasTex(256, 256, (g, w, h) => { const r = E.rng(31);
    g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 140; k++) { const s = 6 + r() * 26, v = 200 + Math.floor(r() * 55); g.fillStyle = `rgba(${v},${v},${v},0.5)`;
      const x = r() * w, y = r() * h; for (const ox of [0, -w, w]) for (const oy of [0, -h, h]) g.fillRect(x + ox, y + oy, s, s * (0.5 + r())); }
    for (let k = 0; k < 220; k++) { const x = r() * w, y = r() * h, l = 6 + r() * 22, v = 120 + Math.floor(r() * 60); g.fillStyle = `rgba(${v},${v},${v},0.55)`;
      if (r() < 0.5) g.fillRect(x, y, 2, l); else g.fillRect(x, y, l, 2); }
    for (let k = 0; k < 400; k++) { const v = 90 + Math.floor(r() * 80); g.fillStyle = `rgba(${v},${v},${v},0.6)`; g.fillRect(r() * w, r() * h, 2, 2); } });
  grainT.wrapS = grainT.wrapT = THREE.RepeatWrapping; grainT.colorSpace = THREE.NoColorSpace;
  // leaves: chunky Roblox leaf mottling (small squares lighter / darker)
  const leafT = canvasTex(128, 128, (g, w, h) => { const r = E.rng(57);
    g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const v = 196 + Math.floor(r() * 59); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 8, 8); }
    for (let k = 0; k < 60; k++) { const v = 255; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(Math.floor(r() * 16) * 8, Math.floor(r() * 16) * 8, 16, 8); }
    for (let k = 0; k < 24; k++) { g.fillStyle = 'rgba(90,90,90,0.25)'; g.fillRect(Math.floor(r() * 8) * 16, Math.floor(r() * 8) * 16, 16, 16); } });
  leafT.wrapS = leafT.wrapT = THREE.RepeatWrapping; leafT.colorSpace = THREE.NoColorSpace;
  const barkVM = M(0xffffff, { map: grainT, vertexColors: true, roughness: 0.95 });
  const leafVM = M(0xffffff, { map: leafT, vertexColors: true, roughness: 0.9 });
  const branchM = barkVM;
  const leafM = M(0x3f7a3a), leafM2 = M(0x4f8c44), crackM = M(0x120b06), stubM = M(0xd8b88c);

  // palettes (sRGB hex -> linear Colors)
  const BARK = ['#7c5538', '#6c4830', '#86603f', '#61412a', '#74503a', '#80583a'].map(col);
  const GROOVE = col('#1e130b'), MOSS = col('#4a6a2c'), MOSS2 = col('#5d7c34'), PALE = col('#dcbd8e'), PALE2 = col('#b8946a');
  const VINE = col('#2f5d27'), VINE2 = col('#3f7431'), STONE = col('#8d8a84'), BEARD = col('#8f9a68');
  const GREENS = ['#3b7434', '#4a8a3e', '#5b9e48', '#2f622c', '#6aac4f'].map(col);
  const barkC = (a, b) => BARK[Math.floor(H(a, b) * BARK.length)].clone().offsetHSL((H(b, a) - 0.5) * 0.02, 0, (H(a + 3, b) - 0.5) * 0.06);

  // ------------------------------------------------------------------------------------------------- THE BARK (r3, "real bark")
  // barkM: the baked bark colour + normal map; vertex colours are near-white multipliers (AO in the furrows, damp base, tint);
  // the per-vertex 'moss' attribute grows green moss into the crevices first (texture alpha = moss affinity), then over plates.
  const mkT = (img, srgb) => { const t = new THREE.Texture(img); t.flipY = false; t.premultiplyAlpha = false; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const barkM = BARKIMG ? new THREE.MeshStandardMaterial({ map: mkT(BARKIMG.col, true), normalMap: mkT(BARKIMG.nrm, false), normalScale: new THREE.Vector2(1.15, 1.15),
    vertexColors: true, roughness: 1.0, metalness: 0 }) : new THREE.MeshStandardMaterial({ color: 0x7c5538, map: grainT, vertexColors: true, roughness: 0.95 });
  barkM.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float moss;\nvarying float vMoss;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMoss = moss;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vMoss;
// judge pass: close-range bark fibres. Value noise stretched along the trunk (thin vertical fibre ridges + short cross checks), faded
// in only where the baked tile is magnified (fwidth), so medium / wide shots are unchanged and close-ups stop reading as smooth clay.
float bkH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float bkN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(bkH(i), bkH(i + vec2(1.0, 0.0)), f.x), mix(bkH(i + vec2(0.0, 1.0)), bkH(i + vec2(1.0, 1.0)), f.x), f.y); }
float bkFib(vec2 uv) { float w = bkN(uv * vec2(14.0, 2.5)) * 1.7 + bkN(uv * vec2(40.0, 9.0)) * 0.35;
  float r = smoothstep(0.0, 0.85, abs(fract(uv.x * 150.0 + w) * 2.0 - 1.0));   // fibre ridges (0 at the thin dark gaps between them)
  float c = smoothstep(0.82, 0.95, bkN(uv * vec2(60.0, 70.0)));               // short dark cross checks
  return clamp(0.6 * r + 0.4 * smoothstep(0.2, 0.8, bkN(uv * vec2(96.0, 22.0))) - 0.5 * c, 0.0, 1.0); }
float bkFade(vec2 uv) { return 1.0 - smoothstep(0.2, 0.6, fwidth(uv.x) * 230.0); }
// r2-trunks: CRISP LICHEN. Crustose rosettes on the plate tops (world-size cells 0.9 u, clustered by a slow patch noise), lobed
// edges anti-aliased by fwidth (sharp at every distance, never a soft blob), a darker rim, a paler centre and tiny dark fruit dots.
// Returns (mask, kind). Faded out once a rosette is only a few pixels (no sparkle); the baked soft lichen is neutralised where
// these show.
vec2 bkLich(vec2 p) { float best = 0.0, kind = 0.0;
  float clu = smoothstep(0.42, 0.72, bkN(p * 0.33 + 7.1));
  vec2 cg = floor(p / 0.9);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = cg + vec2(float(i), float(j));
    float h0 = bkH(c * 1.37 + 11.0); if (h0 > 0.02 + 0.13 * clu) continue;
    vec2 ctr = (c + 0.2 + 0.6 * vec2(bkH(c + 3.1), bkH(c + 5.7))) * 0.9; float rr = 0.1 + 0.22 * bkH(c + 9.3);
    vec2 d = p - ctr; float an = atan(d.y, d.x), sd = bkH(c + 2.2) * 6.28;
    float q = length(d) / (rr * (1.0 + 0.16 * sin(6.0 * an + sd) + 0.09 * sin(11.0 * an + 2.0 * sd) + 0.07 * (bkN(d * 14.0 + c) - 0.5)));
    float aa = max(fwidth(q), 1e-4) * 0.75, m = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, q);
    if (m > best) { best = m; kind = step(0.62, bkH(c + 4.4)) + q * 0.001 + (1.0 - smoothstep(0.62 - aa, 0.62 + aa, q)) * 0.5; } }
  return vec2(best, kind); }`)
      .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 texelColor = texture2D( map, vMapUv );
  vec3 dC = texture2D( map, vMapUv * 3.73 + vec2( 0.31, 0.17 ) ).rgb;   // the same bark at ~1/4 size: fine scales on the plates
  texelColor.rgb *= clamp( 0.55 + 1.6 * dot( dC, vec3( 0.3, 0.55, 0.15 ) ) / max( 0.04, dot( texelColor.rgb, vec3( 0.3, 0.55, 0.15 ) ) + 0.06 ) * 0.5, 0.55, 1.25 );
  { float fz = bkFade( vMapUv ), fb = bkFib( vMapUv ), pl = smoothstep( 0.06, 0.16, dot( texelColor.rgb, vec3( 0.3, 0.55, 0.15 ) ) );
    texelColor.rgb *= mix( 1.0, 0.58 + 0.62 * fb, fz * ( 0.5 + 0.5 * pl ) );
    // r2-trunks: crisp lichen (see bkLich); the baked soft lichen (raises g / r over its surroundings) is pulled back to bark
    vec2 wp = vMapUv * vec2( 10.4, 20.0 ); float lf = 1.0 - smoothstep( 0.035, 0.09, length( fwidth( wp ) ) );
    if ( lf > 0.0 ) { vec3 b3 = texture2D( map, vMapUv, 5.5 ).rgb; float gr = texelColor.g / max( 0.01, texelColor.r ), gb = b3.g / max( 0.01, b3.r );
      float sT = 1.0 - texelColor.b / max( 0.01, texelColor.r ), sB = 1.0 - b3.b / max( 0.01, b3.r );   // the soft baked lichen is pale and grey: less saturated than the bark round it
      float kL = max( smoothstep( 0.03, 0.12, gr - gb ), smoothstep( 0.06, 0.2, sB - sT ) ) * lf; texelColor.rgb = mix( texelColor.rgb, vec3( texelColor.r, texelColor.r * gb, texelColor.r * b3.b / max( 0.01, b3.r ) ) * 0.9, kL );
      vec2 L = bkLich( wp ); float lm = L.x * lf * smoothstep( 0.03, 0.12, dot( texelColor.rgb, vec3( 0.3, 0.55, 0.15 ) ) ) * 0.9;
      vec3 lc = L.y >= 1.0 ? vec3( 0.32, 0.27, 0.11 ) : vec3( 0.27, 0.29, 0.24 ); float cen = fract( L.y );
      lc *= mix( 0.78, 1.08, step( 0.4, cen ) );                                                      // darker rim, paler middle
      { vec2 dc = wp / 0.11, di = floor( dc ); float dd = length( fract( dc ) - 0.5 - 0.25 * ( vec2( bkH( di + 1.3 ), bkH( di + 7.9 ) ) - 0.5 ) ), da = max( fwidth( dd ), 1e-4 );
        lc *= 1.0 - 0.5 * step( 0.72, bkH( di + 0.5 ) ) * ( 1.0 - smoothstep( 0.2 - da, 0.2 + da, dd ) ) * step( 0.4, cen ); }   // tiny round dark fruit dots
      lc *= 0.8 + 0.4 * clamp( dot( texelColor.rgb, vec3( 0.3, 0.55, 0.15 ) ) / 0.16, 0.0, 1.2 );   // follows the plate shading
      texelColor.rgb = mix( texelColor.rgb, lc, lm ); }
    // r2-trunks: FAR trunks (> ~110 u): the minified tile aliased into fine vertical stripes ("striped columns"). There the bark
    // becomes its blurred tone with a few broad wandering fissures (a tree's macro bark), fading in with the view distance.
    float vd = length( vViewPosition ), fk = 0.8 * smoothstep( 120.0, 220.0, vd );
    if ( fk > 0.0 ) { vec3 bl = texture2D( map, vMapUv, 4.5 ).rgb; float fx = vMapUv.x * 5.0 + 0.6 * bkN( vMapUv * vec2( 4.0, 0.9 ) ) + 0.2 * bkN( vMapUv * vec2( 9.0, 2.0 ) );
      float fwX = fwidth( fx ), fm = abs( fract( fx ) - 0.5 ) * 2.0, fis = 1.0 - smoothstep( 0.0, 0.28 + fwX * 1.5, 1.0 - fm );
      float cst = 0.6 * ( 1.0 - smoothstep( 0.22, 0.6, fwX ) ) * ( 0.35 + 0.65 * smoothstep( 0.25, 0.65, bkN( vMapUv * vec2( 6.0, 1.2 ) + 3.0 ) ) );
      vec3 farC = bl * 1.15 * ( 1.0 - cst * fis ) * ( 0.9 + 0.2 * bkN( vMapUv * vec2( 2.0, 0.35 ) ) );
      texelColor.rgb = mix( texelColor.rgb, farC, fk ); }
  }
  // r2-trunks: the moss edge is ragged (fine noise in the threshold) and the moss itself is a cushion of small clumps, not flat paint
  vec2 mp = vMapUv * vec2( 10.4, 20.0 ); float mq = bkN( mp * 5.0 ) * 0.6 + bkN( mp * 13.0 ) * 0.4;
  float mA = texelColor.a, mm = smoothstep( 0.12, 0.42, vMoss * 1.2 - ( 1.0 - mA ) * 1.05 + ( mq - 0.5 ) * 0.55 * step( 0.02, vMoss ) );
  vec3 mossC = mix( vec3( 0.035, 0.06, 0.016 ), vec3( 0.1, 0.15, 0.035 ), clamp( mA * 1.3 - 0.2, 0.0, 1.0 ) ) * ( 0.6 + 0.8 * smoothstep( 0.25, 0.8, bkN( mp * 26.0 ) * 0.5 + mq * 0.5 ) );
  diffuseColor.rgb *= mix( texelColor.rgb, mossC, mm );
#endif`);
  };
  barkM.customProgramCacheKey = () => 't12bark';
  { const ob = barkM.onBeforeCompile; barkM.onBeforeCompile = sh => { ob(sh);
    const nm = THREE.ShaderChunk.normal_fragment_maps, key = 'vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;';
    if (nm.includes(key)) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', nm.replace(key, key +
      '\n\tvec3 dN = texture2D( normalMap, vNormalMapUv * 3.73 + vec2( 0.31, 0.17 ) ).xyz * 2.0 - 1.0; mapN = normalize( vec3( mapN.xy + dN.xy * 0.55, mapN.z ) );' +
      '\n\t{ vec2 bu = vNormalMapUv, e = vec2( 0.6 / 230.0, 0.0 ); float fz = bkFade( bu ); mapN = normalize( vec3( mapN.x + ( bkFib( bu + e ) - bkFib( bu - e ) ) * 1.6 * fz, mapN.y + ( bkFib( bu + e.yx * 2.5 ) - bkFib( bu - e.yx * 2.5 ) ) * 0.5 * fz, mapN.z ) ); }' +
      '\n\tmapN = normalize( mix( mapN, vec3( 0.0, 0.0, 1.0 ), 0.6 * smoothstep( 120.0, 220.0, length( vViewPosition ) ) ) );'));
  }; }
  // the baked height (0 furrow floor .. 1 plate top) at tile coords (u, v), bilinear, wrapping
  const hS = (u, v) => { if (!BARKIMG) return 0.75; const { h, gw, gh } = BARKIMG, x = u * gw - 0.5, y = v * gh - 0.5, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const at = (i, j) => h[(((j % gh) + gh) % gh) * gw + (((i % gw) + gw) % gw)];
    return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy; };
  const grey = (f, a = 0, b = 0) => new THREE.Color(f, f * (0.97 + 0.04 * H(a, b)), f * (0.94 + 0.06 * H(b, a)));
  // an indexed smooth grid surface: rows[s][i] (i = 0..m, the last column repeats the first: the uv seam), uv / colour / moss per
  // vertex; the seam normals are averaged (no seam line). Returns a BufferGeometry.
  const gridGeo = (rows, uvs, cols, moss, closed = true) => {
    const R = rows.length, Cn = rows[0].length, P = new Float32Array(R * Cn * 3), U = new Float32Array(R * Cn * 2), Co = new Float32Array(R * Cn * 3), Mo = new Float32Array(R * Cn), I = [];
    for (let s = 0; s < R; s++) for (let i = 0; i < Cn; i++) { const k = s * Cn + i, p = rows[s][i], c = cols[s][i];
      P[k * 3] = p.x; P[k * 3 + 1] = p.y; P[k * 3 + 2] = p.z; U[k * 2] = uvs[s][i][0]; U[k * 2 + 1] = uvs[s][i][1]; Co[k * 3] = c.r; Co[k * 3 + 1] = c.g; Co[k * 3 + 2] = c.b; Mo[k] = moss[s][i]; }
    // winding: outward (checked on the first quad against the row centre)
    let flip = false; { const r0 = rows[0], r1 = rows[1], cc = new V(); for (const q of r0) cc.add(q); cc.divideScalar(r0.length);
      const k0 = Math.floor((Cn - 1) / 4), nn = new V().crossVectors(new V().subVectors(r0[k0 + 1], r0[k0]), new V().subVectors(r1[k0], r0[k0])); flip = nn.dot(new V().subVectors(r0[k0], cc)) < 0; }
    for (let s = 0; s + 1 < R; s++) for (let i = 0; i + 1 < Cn; i++) { const a = s * Cn + i, b = a + 1, c = a + Cn, d = c + 1; if (flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    g.setAttribute('color', new THREE.BufferAttribute(Co, 3)); g.setAttribute('moss', new THREE.BufferAttribute(Mo, 1)); g.setIndex(I); g.computeVertexNormals();
    if (closed) { const N = g.attributes.normal.array; for (let s = 0; s < R; s++) { const a = s * Cn, b = s * Cn + Cn - 1;
      for (let q = 0; q < 3; q++) { const v = (N[a * 3 + q] + N[b * 3 + q]) / 2; N[a * 3 + q] = N[b * 3 + q] = v; } } }
    g.computeBoundingSphere(); return g; };
  // a smooth round bark tube along pts (radii rads), n sides, bark scale bs (crown limbs, roots): displaced by the bark height
  const barkTube = (pts, rads, o = {}) => {
    const n = o.n || 10, bs = o.bs ?? 0.6, rows = [], uvs = [], cols = [], mo = []; let acc = 0;
    for (let k = 0; k < pts.length; k++) { if (k) acc += pts[k].distanceTo(pts[k - 1]);
      const t = new V().subVectors(pts[Math.min(k + 1, pts.length - 1)], pts[Math.max(k - 1, 0)]).normalize(), { side, up } = frame(t), per = 2 * PI * rads[k];
      const row = [], uv = [], cl = [], m = [];
      for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, u = (i / n) * Math.max(1, Math.round(per / (BTW * bs))) + (o.u0 || 0), v = acc / (BTH * bs) + (o.v0 || 0), hh = hS(u, v);
        const rr = rads[k] * (1 + 0.05 * Math.sin(a * 3 + k)) + (hh - 1) * Math.min(0.3, rads[k] * 0.22) * (o.dk ?? 1), nn = side.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
        row.push(pts[k].clone().addScaledVector(nn, rr)); uv.push([u, v]); const up1 = Math.max(0, nn.y);
        cl.push(grey((0.72 + 0.4 * hh) * (0.84 + 0.18 * up1) * (o.gf ?? 1), k, i)); m.push((o.moss || 0) * (0.4 + 0.6 * up1)); }
      rows.push(row); uvs.push(uv); cols.push(cl); mo.push(m); }
    return gridGeo(rows, uvs, cols, mo); };
  // a polyline (with radii) resampled every ~step (smooth Catmull-Rom through the points)
  const subdiv = (pts, rads, step) => { const cv = new THREE.CatmullRomCurve3(pts), L = cv.getLength(), n = Math.max(2, Math.ceil(L / step)), P = [], Rr = [];
    for (let k = 0; k <= n; k++) { const t = k / n; P.push(cv.getPointAt(t)); const f = t * (rads.length - 1), i0 = Math.min(rads.length - 2, Math.floor(f)); Rr.push(rads[i0] + (rads[i0 + 1] - rads[i0]) * (f - i0)); }
    return [P, Rr]; };
  const mergeG = gs => { gs = gs.filter(Boolean); if (gs.length === 1) return gs[0]; let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; }
    const out = new THREE.BufferGeometry(), at = {}; for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['moss', 1]]) at[k] = new Float32Array(nv * w);
    const I = new Uint32Array(ni); let ov = 0, oi = 0;
    for (const g of gs) { for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['moss', 1]]) at[k].set(g.attributes[k].array, ov * w);
      const gi = g.index.array; for (let q = 0; q < gi.length; q++) I[oi + q] = gi[q] + ov; ov += g.attributes.position.count; oi += gi.length; }
    for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['moss', 1]]) out.setAttribute(k, new THREE.BufferAttribute(at[k], w));
    out.setIndex(new THREE.BufferAttribute(I, 1)); out.computeBoundingSphere(); return out; };

  // ------------------------------------------------------------------------------------------------- shared limb pieces
  // a tapering octagonal (or n-gon) tube through points pts with radii rads (twigs, crown limbs, vines)
  const ringAt = (c, t, side, up, prof) => prof.map(([x, y]) => c.clone().addScaledVector(side, x).addScaledVector(up, y));
  const frame = (t) => { const up0 = Math.abs(t.y) > 0.95 ? v3(1, 0, 0) : v3(0, 1, 0); const side = new V().crossVectors(up0, t).normalize(); const up = new V().crossVectors(t, side).normalize(); return { side, up }; };
  const circ = (n, r) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * PI + PI / n) * r, Math.sin(i / n * 2 * PI + PI / n) * r]);
  const tube = (gb, pts, rads, colF, o = {}) => {
    const n = o.n || 6, rings = pts.map((p, k) => { const t = new V().subVectors(pts[Math.min(k + 1, pts.length - 1)], pts[Math.max(k - 1, 0)]).normalize(); const { side, up } = frame(t);
      return ringAt(p, t, side, up, circ(n, rads[k])); });
    gb.loft(rings, colF, { cap0: o.cap0, cap1: o.cap1 ?? colF(pts.length - 2, 0), tu: 1.5, tv: 1.5 });
  };
  // a bevelled leaf block: bottom (inset), full middle, inset top; yaw ry. Colours: dark underside, lit top
  const leafBlock = (gb, c, sx, sy, sz, ry, g0) => {
    const cs = Math.cos(ry), sn = Math.sin(ry), q = (x, y, z) => v3(c.x + x * cs + z * sn, c.y + y, c.z - x * sn + z * cs);
    const ring = (f, y) => [q(-sx * f, y, -sz * f), q(sx * f, y, -sz * f), q(sx * f, y, sz * f), q(-sx * f, y, sz * f)];
    const rs = [ring(0.82, -sy), ring(1, -sy * 0.35), ring(1, sy * 0.55), ring(0.84, sy)];
    const top = g0.clone().offsetHSL(0.015, 0.03, 0.06), mid = g0, low = mul(g0, 0.62), bot = mul(g0, 0.42);
    const lv = [low, mid, mid, top];
    gb.loft(rs, (s, i) => { const a = lv[s], b = lv[s + 1], f = (i % 2 ? 0.92 : 1); return [mul(a, f), mul(a, f), mul(b, f), mul(b, f)]; }, { cap0: bot, cap1: mul(top, 1.08), tu: 3, tv: 3 });
  };
  // a leaf cluster of m blocks round c (ellipsoid radius rc), greens from seed
  const clump = (gb, c, rc, m, seed) => {
    for (let k = 0; k < m; k++) { const a = H(seed, k) * 2 * PI, rr = rc * 0.62 * Math.sqrt(H(k, seed + 1)), yy = (H(seed + 2, k) - 0.35) * rc * 0.55;
      const s = rc * (0.42 + 0.3 * H(k + 7, seed)), g0 = GREENS[Math.floor(H(seed + k, 5) * GREENS.length)].clone().offsetHSL(0, 0, (H(k, seed + 9) - 0.5) * 0.05);
      leafBlock(gb, v3(c.x + Math.cos(a) * rr, c.y + yy + (k === 0 ? rc * 0.2 : 0), c.z + Math.sin(a) * rr), s * (0.8 + 0.4 * H(k, 3)), s * (0.42 + 0.2 * H(k, 4)), s * (0.8 + 0.4 * H(k, 6)), H(seed, k + 11) * PI, g0); }
  };
  // a hanging strand (vine / moss beard) from p down len, small leaf blocks along it (lf: leaf gb or null)
  const strand = (gb, lgb, p, len, seed, c0 = VINE) => {
    const pts = [], rads = []; const N = Math.max(2, Math.round(len / 1.2));
    for (let k = 0; k <= N; k++) { const y = -len * k / N; pts.push(v3(p.x + 0.25 * Math.sin(k * 1.7 + seed), p.y + y, p.z + 0.25 * Math.cos(k * 1.3 + seed))); rads.push(0.11 * (1 - 0.5 * k / N)); }
    tube(gb, pts, rads, (s) => mul(c0, 0.8 + 0.3 * H(s, seed)), { n: 4 });
    if (lgb) for (let k = 1; k <= N; k += 1) if (H(k, seed + 4) < 0.7) { const q = pts[k]; leafBlock(lgb, v3(q.x + (H(k, seed) - 0.5) * 0.4, q.y, q.z + (H(seed, k) - 0.5) * 0.4), 0.28, 0.2, 0.28, H(k, seed + 2) * 3, (k % 2 ? GREENS[3] : GREENS[0])); }
  };

  // ------------------------------------------------------------------------------------------------- THE GIANT TREE
  SET.trees = [];
  const CATCH = () => (SET.MAP && SET.MAP.Catch) || v3(-28.1, 0, 37.0);
  // radius profile (r2-trunks): a near-vertical wall down to the ground (only a slight foot swell below y 8, 1.08 r at the ground:
  // the old 1.62 r cone read as a volcano); the flare is carried by the buttress fins (separate lofts). Straight r from 8 to 92,
  // taper to 0.8 r at the top.
  const Rof = (r, top) => y => { let k = 1; if (y < 8) k += 0.08 * Math.pow(1 - Math.max(0, y) / 8, 2); if (y > 92) k -= 0.2 * Math.min(1, (y - 92) / Math.max(1, top - 92)); return r * k; };
  // smooth 2D value noise (moss patches etc.)
  const vnz = (x, y, sd) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const h = (i, j) => H(i * 1.731 + sd * 0.117, j * 2.377 - sd * 0.071);
    return (h(xi, yi) * (1 - ux) + h(xi + 1, yi) * ux) * (1 - uy) + (h(xi, yi + 1) * (1 - ux) + h(xi + 1, yi + 1) * ux) * uy; };
  // a moss patch mask: 0 outside, ~1 inside (sharp-ish edges: the crevices fill first at the rim, see barkM), amount a = coverage
  const mossP = (x, y, sd, a) => { const n = 0.65 * vnz(x, y, sd) + 0.35 * vnz(x * 2.3, y * 2.3, sd + 5); return sm(0.78 - 0.32 * a, 0.86 - 0.32 * a, n) * sm(0, 0.12, a); };
  KIT.tree = (x, z, r, o = {}) => {
    const id = SET.trees.length, g = new THREE.Group(); g.name = 'Tree' + id; g.position.set(x, 0, z); world.add(g);
    const top = o.top ?? 150, lod = o.lod ?? 0, R = Rof(r, top), sd = x * 0.37 + z * 0.71 + id;
    const gb = makeGB(THREE), lgb = makeGB(THREE);
    const C0 = CATCH(), dC = Math.hypot(x - C0.x, z - C0.z), toC = Math.atan2(C0.x - x, C0.z - z);
    const lampA = dC < 75 ? [toC, toC + 0.7, toC - 0.75] : [];   // village.js nails bracket lanterns here (y 7.6-11.5): no buttress
    const wrapA = d => { d = (d + PI) % (2 * PI); if (d < 0) d += 2 * PI; return d - PI; };
    // ---- the buttress / root angles (the trunk grows a ridge above each root)
    const roots = [];
    { const nR = lod ? 5 : 8;
      for (let k = 0; k < nR; k++) { let ar = (k + (H(sd, k + 80) - 0.5) * 0.45) / nR * 2 * PI;
        for (const la of lampA) { const d = wrapA(ar - la); if (Math.abs(d) < 0.38) ar = la + Math.sign(d || 1) * 0.38; }
        const reach = r * (1.65 + 0.33 * H(k, sd + 81)), bend = (H(k, sd + 82) - 0.5) * 0.5;
        const tipW = v3(x + Math.sin(ar + bend * 0.15) * reach, 0, z + Math.cos(ar + bend * 0.15) * reach);
        roots.push({ ar, reach, bend, k, ok: Math.hypot(tipW.x - C0.x, tipW.z - C0.z) >= 10.5, w: 0.15 + 0.06 * H(k, sd + 83),
          hF: r * (0.95 + 0.5 * H(k, sd + 84)), tB: (0.95 + 0.45 * H(k, sd + 85)) * (r / 6.5) }); } }
    // ---- knots: burls (outside the deck band: may stand proud) and knot eyes (the deck band: flush, a dark hole in rolled bark)
    const knots = [];
    if (!lod) { const far = la => lampA.every(q => Math.abs(wrapA(la - q)) > 1.0);
      for (let k = 0; k < 9; k++) { const a = H(sd, k + 40) * 2 * PI;
        if (k < 2) { if (far(a)) knots.push({ a, y: 3.5 + 6 * H(k, sd), s: 1.0 + 0.5 * H(sd, k), burl: true }); }
        else if (k === 2) knots.push({ a, y: 98 + (top - 140) * H(k, sd), s: 1.3 + 0.5 * H(sd, k), burl: true });
        else knots.push({ a, y: 18 + (top - 60) * H(k, sd + 1), s: 1.0 + 0.5 * H(sd, k + 1), burl: false }); } }
    // ---- THE TRUNK: one smooth displaced surface. radius = profile R(y) + buttress ridges (y < 11) + a slow irregular wobble
    // (inward only in the deck band) + the bark relief (plate tops at R + 0.1, furrow floors 0.42-0.6 deeper) + knots / burls.
    // In y 14..92 the surface stays within R - 0.65 .. R + 0.1 (decks are cut at r + 0.08).
    // fit pass: barkR(th, y, hw, hh) = the outermost bark radius (from the trunk axis) over a patch hw (round) x hh (up) at angle
    // th (0 = +Z, PI/2 = +X) and height y, read off the trunk grid itself (bilinear), so things seated on the bark (deck
    // brackets, vines, trunk lanterns) touch its ridges instead of floating over a furrow / wobble or sinking into a ridge
    let barkR = null; const vines = [], groundR = [];
    // vineAt(th, y): true where a vine (its stem or band leaves, +-1.0 u round the stem) climbs the bark: decks cut clear of it
    const vineAt = (th, y) => vines.some(V => y > V.yBot - 1 && y < V.yTop + 1 && Math.abs(wrapA(th - V.a0 - 0.22 * Math.sin(y * 0.11 + V.ph))) < 1.0 / Math.max(1, R(y)));
    { const rep = Math.max(2, Math.round(2 * PI * r / BTW)), u0 = H(sd, 1) * rep, v0 = H(sd, 2), tws = (H(sd, 99) < 0.5 ? 1 : -1) * (0.003 + 0.002 * H(sd, 98));
      const NA = lod ? Math.round(2 * PI * r / 0.55) : Math.round(2 * PI * r / 0.3), ys = [];
      for (let y = -0.8; y < top; ) { ys.push(y); y += lod ? 1.2 : (y < 16 ? 0.4 : 0.8); } ys.push(top);
      const p1 = H(sd, 51) * 6, p2 = H(sd, 52) * 6, p3 = H(sd, 53) * 6, nAng = H(sd, 54) * 2 * PI;
      const rows = [], uvs = [], cols = [], mo = [];
      for (const y of ys) { const Ry = R(y), row = [], uv = [], cl = [], m = [];
        const band = sm(11, 14, y) * (1 - sm(92, 95, y)), irrA = 0.2 * band + (1 - band) * (y < 50 ? 0.12 + 0.3 * (1 - sm(0, 12, y)) : 0.12 + 0.35 * sm(92, 115, y));
        const bA = r * 0.13, deep = 0.42 + 0.06 * (1 - sm(0, 10, y));
        for (let i = 0; i <= NA; i++) { const th = (i % NA) / NA * 2 * PI;
          let u = i / NA * rep + u0 + tws * y, v = y / BTH + v0, col = 1, mz = 0, rad = Ry, roll = 0;
          // buttress ridges
          // r2-trunks: a low ridge on the wall above each fin (only where a fin grows: q.ok), dying out a little above the fin's crest;
          // the crotch on both sides of a fin and the ground line are darker (baked AO)
          let lob = 0, cro = 0; for (const q of roots) { if (!q.ok || y > q.hF + 5) continue; const dA = wrapA(th - q.ar), d = dA / (q.w * 0.8), fy = Math.pow(Math.max(0, 1 - Math.max(0, y) / (q.hF + 5)), 1.2);
            lob += Math.exp(-d * d) * fy; cro += Math.exp(-Math.pow(dA * r / (q.tB * 2.2), 2)) * (1 - Math.exp(-d * d)) * (1 - sm(0, q.hF, y)); }
          rad += bA * Math.min(1.2, lob);
          // the foot: low knuckles of root wood round the whole base where it meets the ground (also on T1's catch side, which has no fins)
          rad += (1 - sm(0, 2.6, y)) * (0.2 + 0.6 * vnz(th * Ry / 1.7, 0.5, sd + 31)) * (r / 6.5); col *= (1 - 0.3 * Math.min(1, cro)) * (0.72 + 0.28 * sm(0, 3.5, y));
          // slow wobble (inward only in the band)
          const irr = 0.5 * Math.sin(3 * th + p1 + 0.03 * y) + 0.3 * Math.sin(5 * th + p2 - 0.05 * y) + 0.2 * Math.sin(2 * th + p3 + 0.021 * y);
          rad += band * (-irrA * (irr + 1) / 2) + (1 - band) * irrA * irr;
          // r2-trunks: far trees (no decks) get broad vertical flutes and lobes, so the light runs up them in bands (form, not stripes)
          if (lod) rad += r * (0.045 * Math.sin(7 * th + p1 + 0.012 * y) + 0.03 * Math.sin(12 * th + p2 - 0.02 * y) + 0.04 * Math.sin(3 * th + p3));
          // knots / burls: the furrows flow round them (uv pushed away from the centre), eyes are dark holes in rolled bark
          for (const K of knots) { const dx = wrapA(th - K.a) * Ry, dy = y - K.y; if (Math.abs(dy) > K.s * 4 || Math.abs(dx) > K.s * 3) continue;
            const q = Math.hypot(dx / K.s, dy / (1.7 * K.s)), f = Math.exp(-q * q * 0.7);
            u -= Math.sign(dx) * 0.3 * K.s * f / (2 * PI * Ry / rep); v -= Math.sign(dy) * 0.12 * K.s * f / BTH;
            if (K.burl) { rad += 0.85 * K.s * Math.exp(-q * q * 1.0) * (1 + 0.25 * Math.sin(dx * 3.1 + dy * 2.3)); roll = Math.max(roll, 0.45 * Math.exp(-q * q * 0.8)); col *= 1 - 0.12 * Math.exp(-q * q); }
            else if (q < 1.4) roll = Math.max(roll, 1 - sm(0.7, 1.4, q)); }
          let hh = hS(u, v); hh = hh + (1 - hh) * roll * 0.85;
          rad += 0.1 + (hh - 1) * deep;
          row.push(v3(Math.sin(th) * rad, y, Math.cos(th) * rad)); uv.push([u, v]);
          // colour: furrow AO, damp dark base, wetter fog line, a touch of per-tree tint
          const damp = 0.8 + 0.2 * sm(0, 6, y), fogW = 1 - 0.08 * sm(20, 26, y) * (1 - sm(34, 40, y));
          const fl = lod ? 0.88 + 0.14 * Math.sin(7 * th + p1 + 0.012 * y) + 0.08 * Math.sin(3 * th + p3) : 1;
          cl.push(grey((0.7 + 0.42 * hh) * col * damp * fogW * fl * (0.95 + 0.1 * H(sd, 7)), sd, 3));
          // moss: the fog line (wet), the foot, the north-ish side, low-frequency patches
          const nS = Math.max(0, Math.cos(th - nAng)), pt = 0.5 + 0.5 * Math.sin(th * 2 + y * 0.13 + p2) * Math.sin(th * 3 - y * 0.07 + p1);
          // r2-trunks: moss grows in PATCHES (world-size noise blobs, not per-furrow stripes): many at the damp foot, some on the
          // north-ish side round the fog line, a few elsewhere
          const ax = th * R(y), mFoot = mossP(ax / 1.9, y / 1.4, sd + 3, 0.85 * (1 - sm(0.3, 5, y)) * (0.4 + 0.6 * nS)), mFog = mossP(ax / 3.5, y / 2.8, sd + 9, 0.6 * sm(21, 27, y) * (1 - sm(33, 40, y)) * (0.3 + 0.7 * nS)),
            mOld = 0.3 * nS * sm(0.6, 0.95, pt) * (y < 100 ? 1 : 0.4) * sm(12, 16, y);   // the old sparse crevice moss up the trunk (crevices only)
          mz = Math.max(0.95 * Math.max(mFoot, mFog), mOld) + 0.12 * (1 - sm(0, 1.2, y));
          if (lod) mz *= 0.8; m.push(Math.min(1, mz)); }
        rows.push(row); uvs.push(uv); cols.push(cl); mo.push(m); }
      const tg = gridGeo(rows, uvs, cols, mo);
      // r2-trunks: BUTTRESS FINS. Each root is a tall thin fin that grows out of the trunk wall (crest at hF where it leaves the
      // wall), drops in a concave curve and runs out along the ground as a rounded root that dives into the cobbles at its reach
      // (max 2.0 r; none within 10.5 of the catch spot). Rows are vertical slices across the fin (perpendicular to its direction);
      // the section is a wedge (widest at the ground, a rounded crest), sunk 1.4 u into the ground. Bark uv: u = the true arc length
      // round the section measured from the crest (furrows run parallel to the crest, the flow of a buttress), v = the distance
      // along each column: the bark plates keep the upper trunk's size (no stretching). The section seam is underground.
      const rg = [], s = r / 6.5;
      for (const q of roots) { if (!q.ok) continue;
        const hF = q.hF, rc = q.reach, cv = new THREE.CatmullRomCurve3([[0.72 * r, hF + 1.2], [0.98 * r, hF * 0.7], [1.17 * r, hF * 0.4], [1.38 * r, hF * 0.2], [1.6 * r, Math.max(0.9, hF * 0.09)], [rc - 0.6, 0.45], [rc, -0.25]].map(([d, y]) => v3(d, y, 0)), false, 'centripetal');
        const NSg = lod ? 10 : 26, NP = lod ? 10 : 20, rows2 = [], uvs2 = [], cols2 = [], mo2 = [], prevP = [], vAcc = [];
        for (let k = 0; k <= NSg; k++) { const t = k / NSg, cp = cv.getPointAt(t), dd = cp.x, yt = cp.y, yb = -1.4;
          const aa = q.ar + q.bend * (dd / rc) * 0.15 + 0.04 * Math.sin(dd * 0.45 + q.k), dir = v3(Math.sin(aa), 0, Math.cos(aa)), side = v3(Math.cos(aa), 0, -Math.sin(aa));
          const hwB = q.tB * (1.55 - 0.75 * t) * (lod ? 1.1 : 1), sec = [];
          for (let i = 0; i <= NP; i++) { const ph = Math.PI + (i / NP) * 2 * Math.PI, f = (1 + Math.cos(ph)) / 2, sn = Math.sin(ph);
            const hw = hwB * (1 - 0.62 * Math.pow(f, 1.3)) + 0.12 * s; sec.push([Math.sign(sn) * hw * Math.pow(Math.abs(sn), 0.4) * (1 + 0.06 * Math.sin(k * 0.9 + i)), yb + (yt - yb) * f]); }
          // the arc length from the crest (i = NP / 2) round each side; the in-plane outward normal
          const cum = [0]; for (let i = 1; i <= NP; i++) cum.push(cum[i - 1] + Math.hypot(sec[i][0] - sec[i - 1][0], sec[i][1] - sec[i - 1][1]));
          const cTop = cum[NP / 2], ym = (yt + yb) / 2, row = [], uv = [], cl = [], m = [];
          for (let i = 0; i <= NP; i++) { const A = sec[i === 0 ? NP - 1 : i - 1], B = sec[i === NP ? 1 : i + 1], tx = B[0] - A[0], ty = B[1] - A[1];
            let nx = ty, ny = -tx; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl; if (nx * sec[i][0] + ny * (sec[i][1] - ym) < 0) { nx = -nx; ny = -ny; }
            const p0 = dir.clone().multiplyScalar(dd).addScaledVector(side, sec[i][0]).setY(sec[i][1]);
            if (k === 0) vAcc[i] = (q.k * 0.21 + H(q.k, sd) * 0.5); else vAcc[i] += p0.distanceTo(prevP[i]) / BTH; prevP[i] = p0;
            const uu = (cum[i] - cTop) / BTW + q.k * 0.37 + u0, vv = vAcc[i] + 0.25 * (cum[i] - cTop) / BTH, hb = hS(uu, vv);
            const thin = Math.min(1, Math.abs(sec[i][0]) / 0.55 + 0.25), dsp = ((hb - 1) * 0.42 + 0.06) * thin;
            const pp = p0.clone().addScaledVector(side, nx * dsp); pp.y += ny * dsp; row.push(pp); uv.push([uu, vv]);
            const upF = Math.max(0, ny), wy = pp.y;
            const crot = 1 - 0.32 * (1 - sm(0.85 * r, 1.25 * r, dd)) * (1 - sm(0, hF * 0.8, wy)), gAO = 0.74 + 0.26 * sm(-0.2, 1.6, wy);
            cl.push(grey((0.7 + 0.42 * hb) * (0.84 + 0.24 * upF) * crot * gAO, q.k, i));
            const mp = mossP(dd / 1.1 + q.k * 3.1 + sec[i][0] * 0.5, wy / 0.9 + sec[i][0] * 0.4, sd + 23 + q.k, 0.5 * upF * (0.5 + 0.5 * (1 - sm(0, 3, wy))));
            m.push(Math.min(1, 0.95 * mp + 0.12 * (1 - sm(0, 1, wy)))); }
          rows2.push(row); uvs2.push(uv); cols2.push(cl); mo2.push(m); }
        rg.push(gridGeo(rows2, uvs2, cols2, mo2)); }
      // r2-trunks: ground roots gripping the cobbles (hero trees): one or two per gap between the fins, snaking outward half sunk in
      // the ground, some arching clear of it (a dark gap under the arch) before they dive back in. Same reach / catch rules.
      if (!lod) { const okR = roots.filter(q => q.ok), srt = roots.slice().sort((A, B) => A.ar - B.ar);
        for (let k = 0; k < srt.length; k++) { const A = srt[k], B = srt[(k + 1) % srt.length], gap = wrapA(B.ar - A.ar) < 0 ? wrapA(B.ar - A.ar) + 2 * PI : wrapA(B.ar - A.ar);
          const nG = gap > 0.95 ? 2 : 1;
          for (let j = 0; j < nG; j++) { const sdG = sd + k * 7 + j * 3, a0 = A.ar + gap * (nG === 1 ? 0.5 : 0.3 + 0.4 * j) + (H(sdG, 1) - 0.5) * gap * 0.18;
            const len = r * (0.7 + 0.3 * H(sdG, 2)), rad0 = (0.4 + 0.2 * H(sdG, 3)) * s, arch = H(sdG, 4) < 0.4, nP = 11, pts = [], rads = []; let bad = false;
            for (let i = 0; i <= nP; i++) { const t = i / nP, dd = r * 0.96 + len * t, aa = a0 + (H(sdG, 5) - 0.5) * 0.12 * t + 0.05 * Math.sin(t * 5 + sdG);
              const rr = rad0 * (1 - 0.65 * t) + 0.06; let yc = rr * (0.2 + 0.35 * (1 - t)) - (t > 0.86 ? (t - 0.86) * 5 * rr : 0);
              if (arch) yc += Math.pow(Math.sin(Math.min(1, Math.max(0, (t - 0.22) / 0.58)) * PI), 1.5) * (rr * 0.9 + 0.3 + 0.2 * H(sdG, 6));   // a long low arch
              if (i === 0) yc = rr * 0.6 + 0.15;
              const pw = v3(Math.sin(aa) * dd, yc, Math.cos(aa) * dd); if (dd > 1.97 * r || Math.hypot(x + pw.x - C0.x, z + pw.z - C0.z) < 10.5) { bad = true; break; }
              pts.push(pw); rads.push(rr); }
            if (bad || pts.length < 4) continue;
            groundR.push({ a: a0, d0: r, d1: r * 0.96 + len });
            const [P2, R2] = subdiv(pts, rads, 0.5); rg.push(barkTube(P2, R2, { n: 9, bs: 0.4, moss: 0.25, u0: sdG * 0.13, dk: 0.6 })); } } }
      // knot eyes (deck band): a lens-shaped lip of rolled bark (peak <= r + 0.13) round a dark hollow
      for (const K of knots) { if (K.burl) continue;
        const irr = 0.5 * Math.sin(3 * K.a + p1 + 0.03 * K.y) + 0.3 * Math.sin(5 * K.a + p2 - 0.05 * K.y) + 0.2 * Math.sin(2 * K.a + p3 + 0.021 * K.y);
        const Rk = R(K.y) - 0.2 * (irr + 1) / 2 + 0.1, tr = 0.1 + 0.05 * K.s, lipC = Rk - tr * 0.8, ax = 0.42 * K.s, ay = 0.8 * K.s;
        const pt = (ph, rr, f = 1) => { const xx = ax * f * Math.sin(ph) * (0.55 + 0.45 * Math.sin(ph) ** 2), yy = ay * f * Math.cos(ph), aa = K.a + xx / rr; return v3(Math.sin(aa) * rr, K.y + yy, Math.cos(aa) * rr); };
        const loop = []; for (let k = 0; k <= 28; k++) loop.push(pt(k / 28 * 2 * PI, lipC));
        rg.push(barkTube(loop, loop.map((_, k) => tr * (1 + 0.25 * Math.sin(k * 0.9 + K.s * 7))), { n: 8, bs: 0.22, moss: 0.15, dk: 0.4, gf: 1.05 }));
        const ring = (f, rr) => Array.from({ length: 16 }, (_, k) => pt(k / 16 * 2 * PI, rr, f));
        gb.loft([ring(0.98, lipC + 0.02), ring(0.7, lipC - 0.12), ring(0.35, lipC - 0.3)], (s2) => s2 ? [mul(GROOVE, 0.55), mul(GROOVE, 0.55), mul(GROOVE, 0.35), mul(GROOVE, 0.35)] : [mul(PALE2, 0.35), mul(PALE2, 0.35), mul(GROOVE, 0.55), mul(GROOVE, 0.55)],
          { cap1: mul(GROOVE, 0.3), hint: (fc) => v3(fc.x, 0, fc.z).normalize().negate().add(v3(0, 0, 0)), tu: 1, tv: 1 }); }
      const tm = mesh(mergeG([tg, ...rg]), barkM, g, !lod); tm.name = 'Trunk';
      { const radT = rows.map(row => row.map(p => Math.hypot(p.x, p.z))), nY = ys.length;
        const at = (th, y) => { let f = th / (2 * PI) * NA; f = ((f % NA) + NA) % NA; const i0 = Math.floor(f), fi = f - i0, i1 = (i0 + 1) % NA;
          let s0 = 0; if (y <= ys[0]) s0 = 0; else if (y >= ys[nY - 1]) s0 = nY - 2; else { let lo = 0, hi = nY - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ys[m] <= y) lo = m; else hi = m; } s0 = lo; }
          const fy = Math.max(0, Math.min(1, (y - ys[s0]) / (ys[s0 + 1] - ys[s0]))), a = radT[s0], b = radT[s0 + 1];
          return (a[i0] * (1 - fi) + a[i1] * fi) * (1 - fy) + (b[i0] * (1 - fi) + b[i1] * fi) * fy; };
        barkR = (th, y, hw = 0, hh = 0) => { const Ry = Math.max(1, R(y)), da = hw / Ry, na = Math.max(1, Math.ceil(hw / 0.08)), ny = Math.max(1, Math.ceil(hh / 0.15)); let best = -Infinity;
          for (let i = -na; i <= na; i++) for (let j = -ny; j <= ny; j++) best = Math.max(best, at(th + da * i / na, y + hh * j / ny)); return best; }; } }
    // ---- vines climbing the trunk (hero trees): a wavy stem on the bark, leaves only where nothing docks (y < 14, y > 92)
    if (!lod) for (let v = 0; v < 3; v++) { const a0 = H(sd, v + 60) * 2 * PI, ph = H(v, sd) * 6, yTop = top - 36 - 4 * H(v, 2), yBot = 1 + 6 * H(sd, v);
      if (lampA.some(q => Math.abs(wrapA(a0 - q)) < 0.45)) continue;
      vines.push({ a0, ph, yTop, yBot });
      let prev = null;
      for (let y = yTop; y > yBot; y -= 1.6) { const a = a0 + 0.22 * Math.sin(y * 0.11 + ph), Rr = barkR(a, y, 0.14, 0) - 0.05, nn = v3(Math.sin(a), 0, Math.cos(a)), tt = v3(Math.cos(a), 0, -Math.sin(a));   // fit pass: on the bark ridges (was R(y) + 0.1 below y 11)
        const cur = { a, y, nn, tt, Rr };
        if (prev) { const q = (P, f, w, dr) => P.nn.clone().multiplyScalar(P.Rr + dr).setY(P.y).addScaledVector(P.tt, w);
          const w = 0.14, A = [q(prev, 0, -w, 0.0), q(prev, 0, w, 0.0), q(prev, 0, w, 0.14), q(prev, 0, -w, 0.14)], B = [q(cur, 0, -w, 0.0), q(cur, 0, w, 0.0), q(cur, 0, w, 0.14), q(cur, 0, -w, 0.14)];
          gb.loft([A, B], (s, i) => i === 2 ? VINE2 : mul(VINE, 0.75), {});
          const free = y < 14 || y > 92;
          // r2-trunks: the village part (y < 14) is now in plain view (no cone round it): sparse, dark ivy there, so it reads as a
          // vine and not as green paint blobs
          const low = y < 14, nl = H(y * 3, v + sd) < (free ? (low ? 0.32 : 0.55) : 0.3) ? (free ? (low ? 1 + Math.floor(2 * H(y, v + 3)) : 2 + Math.floor(4 * H(y, v + 3))) : 1) : 0;
          for (let q = 0; q < nl; q++) { const s2 = free ? 0.14 + 0.16 * H(v + q, y) : 0.16;
            // fit pass: each leaf sits on the bark under it (its own angle / height), its back 0.08 into the ridges (was R(y) + 0.08 + out:
            // up to 0.25 off the bark over furrows); the free ivy leaves still stand out by their depth
            const ly = y + (H(q, y) - 0.5) * 1.6, lt = (H(y + q, v + 1) - 0.5) * 1.6, sy2 = free ? s2 * (0.5 + 0.5 * H(q, y + 1)) : 0.06, sz2 = free ? s2 * (0.6 + 0.6 * H(q, v)) : 0.06;
            const la = a + lt / Math.max(1, Rr), dl = (H(q, y) - 0.5) * 1.2 * 0.4, ext = sz2 * Math.cos(dl) + s2 * Math.abs(Math.sin(dl));
            const lr = barkR(la, ly + 0.1 * sy2, s2, 0.45 * sy2) + ext - 0.08,   // (the patch of the leaf's full-size middle rings)
              lc = v3(Math.sin(la) * lr, ly, Math.cos(la) * lr);
            leafBlock(lgb, lc, s2, sy2, sz2, la + dl, low ? mul(GREENS[H(y, q + v) < 0.5 ? 3 : 0], 0.7) : GREENS[Math.floor(H(y, q + v) * 5)]); } }
        prev = cur; } }
    // stones between the roots
    { const s = r / 6.5;
      if (!lod) for (let k = 0; k < 7; k++) { const a = (k + 0.5 + (H(k, sd + 7) - 0.5) * 0.6) / 7 * 2 * PI, dd = r * (1.45 + 0.45 * H(sd, k + 8)), ss = (0.45 + 0.6 * H(k, sd + 9)) * s;
        const c = v3(Math.sin(a) * dd, 0, Math.cos(a) * dd); if (Math.hypot(x + c.x - C0.x, z + c.z - C0.z) < 10.5) continue;
        if (roots.some(q => Math.abs(wrapA(a - q.ar)) < 0.2) || groundR.some(q => Math.abs(wrapA(a - q.a)) < 0.16)) continue;
        const ry = H(k, sd) * 3, rg2 = (f, y) => circ(6, ss * f).map(([p, q]) => v3(c.x + p * Math.cos(ry) - q * Math.sin(ry), y, c.z + p * Math.sin(ry) + q * Math.cos(ry)));
        const st = STONE.clone().offsetHSL(0, 0, (H(k, sd + 3) - 0.5) * 0.08);
        gb.loft([rg2(1, -0.1), rg2(1.08, ss * 0.35), rg2(0.62, ss * 0.72)], (s2) => s2 ? [mul(st, 0.85), mul(st, 0.85), mul(st, 1.05), mul(st, 1.05)] : [mul(st, 0.55), mul(st, 0.55), mul(st, 0.85), mul(st, 0.85)], { cap1: st.clone().lerp(MOSS, 0.35 * H(k, 1)), tu: 1, tv: 1 }); } }
    if (gb.count) mesh(gb.geo(), barkVM, g, !lod);   // vines + stones (the far forest casts no shadows: cost)
    if (lgb.count) mesh(lgb.geo(), leafVM, g, false);
    // ---- the crown (pivot at top - 34 for SET.wind): limbs out of the trunk top that fork, leaf blocks, hanging vines
    const crown = new THREE.Group(); crown.position.y = top - 34; g.add(crown);
    if (!o.noLeaves) {
      const cb = makeGB(THREE), cl = makeGB(THREE), cg = [], Rt = y => R(top - 34 + y), sc = r / 6.5, nL = lod ? 4 : 6;
      for (let k = 0; k < nL; k++) { const al = (k + 0.35 * H(k, sd + 20)) / nL * 2 * PI, ly = 8 + ((k * 3) % nL) * (lod ? 4 : 3) + 2 * H(k, sd), dir = v3(Math.sin(al), 0, Math.cos(al));
        const L1 = r + 4 + 2 * H(k, sd + 21), L2 = r + 10 + 5 * H(k, sd + 22), p0 = dir.clone().multiplyScalar(Rt(ly) * 0.3).setY(ly), p1 = dir.clone().multiplyScalar(L1).setY(ly + 4.5), p2 = dir.clone().multiplyScalar(L2).setY(ly + 9 + 4 * H(k, sd + 23));
        const bc = barkC(k + 30, sd);
        cg.push(barkTube(...subdiv([p0.clone().addScaledVector(dir, -1.5).setY(ly - 1.5), p0, p1, p2], [2.2 * sc, 1.9 * sc, 1.25 * sc, 0.8 * sc], 0.8), { n: lod ? 7 : 12, bs: 0.6, moss: 0.35, u0: k * 0.3 }));
        for (const sgn of [-1, 1]) { const fa = al + sgn * (0.5 + 0.2 * H(k, sgn + sd)), fd = v3(Math.sin(fa), 0, Math.cos(fa)), q = p2.clone().addScaledVector(fd, 4.5 + 2 * H(sgn, k)).add(v3(0, 2.5 + 1.5 * H(k, sgn), 0));
          cg.push(barkTube(...subdiv([p2.clone().addScaledVector(dir, -0.6), q], [0.75 * sc, 0.32 * sc], 1.0), { n: lod ? 5 : 8, bs: 0.35, moss: 0.3 }));
          clump(cl, q.clone().add(v3(0, 1.6, 0)), (6.8 + 3 * H(k + sgn, sd + 24)) * sc, lod ? 5 : 10, sd + k * 10 + sgn); }
        clump(cl, p1.clone().add(v3(0, 2.2, 0)), 4 * sc, lod ? 2 : 4, sd + k * 10 + 5);
        if (!lod) for (let v = 0; v < 2; v++) { const f = 0.35 + 0.4 * H(v, k + sd), hp = p1.clone().lerp(p2, f).add(v3(0, -0.9 * sc, 0)); strand(cb, cl, hp, 5 + 8 * H(k, v + sd), sd + k * 5 + v, v ? BEARD : VINE); }
      }
      // the crown's top dome and a ring of masses round the trunk top (the trunk ends inside leaves)
      clump(cl, v3(0, 37, 0), (r + 7), lod ? 7 : 14, sd + 91);
      for (let k = 0; k < 4; k++) { const a = (k + 0.5) / 4 * 2 * PI + H(k, sd), d = r * 0.9; clump(cl, v3(Math.sin(a) * d, 27 + 3 * H(k, sd + 3), Math.cos(a) * d), (r * 0.75 + 4), lod ? 4 : 8, sd + 70 + k); }
      if (cb.count) mesh(cb.geo(), barkVM, crown, !lod); mesh(mergeG(cg), barkM, crown, !lod); mesh(cl.geo(), leafVM, crown, !lod);
    }
    const T = { g, x, z, r, top, crown, c: v3(x, 0, z), knots, barkR, vineAt }; SET.trees.push(T); return T;
  };
  // a blocky leaf cluster (other parts: the branch over a roof etc.): KIT.leafClump(parent, pos, radius, seed, blocks)
  KIT.leafClump = (parent, p, rc = 3, seed = 1, m = 7) => { const lb = makeGB(THREE); clump(lb, v3(0, 0, 0), rc, m, seed); const lm = mesh(lb.geo(), leafVM, parent); lm.position.copy(p); return lm; };

  // ------------------------------------------------------------------------------------------------- THE LIMB (branch body)
  // the branch section at z (local, +Z out of the trunk): top flat at y 0, side faces flat at +-W/2 between -c1 and -(H - c2)
  const limbSec = (T, L, w, h, z) => { const u = (z - T.r) / L, cf = 1 + 0.55 * (1 - sm(T.r - 0.3, T.r + 1.8, z)), tf = u > 0.75 ? 1 - 0.42 * Math.min(1, (u - 0.75) / 0.25) : 1;
    return { W: w * tf * (1 + (cf - 1) * 0.75), Hh: h * tf * cf, u }; };
  const octSec = (W, Hh) => { const c1 = 0.07, c2 = 0.28 * Hh, hw = W / 2;
    const sy = (-c1 - Hh + c2) / 2;
    return [[-hw + c1, 0], [-hw * 0.3, 0], [hw * 0.25, 0], [hw - c1, 0], [hw, -c1], [hw, sy], [hw, -Hh + c2], [hw - c2 * 0.9, -Hh], [-hw + c2 * 0.9, -Hh], [-hw, -Hh + c2], [-hw, sy], [-hw, -c1]]; };
  // build the limb from z0 to z1 into gb, offset (ox, oy, oz) (the breakable branch's outer part is built in its pivot frame)
  const FM = [1.12, 1.12, 1.12, 1.0, 0.86, 0.86, 0.7, 0.55, 0.7, 0.86, 0.86, 1.0];   // face light: top, chamfer, side, low chamfer, bottom, low chamfer, side, chamfer
  const limb = (gb, T, L, w, h, z0, z1, seed, off = v3(0, 0, 0), o = {}) => {
    const zs = []; for (const zz of [z0, T.r - 0.3, T.r + 0.5, T.r + 1.2, T.r + 1.8]) if (zz > z0 - 1e-6 && zz < z1) zs.push(zz);
    let zz = Math.max(z0, T.r + 1.8); while (zz < z1 - 0.4) { zz += 1.5 + 0.9 * H(zz, seed); if (zz < z1 - 0.3) zs.push(zz); } zs.push(z1);
    const uniq = [...new Set(zs.map(v => +v.toFixed(4)))].sort((a, b) => a - b);
    const secs = uniq.map(z => { const { W, Hh } = limbSec(T, L, w, h, z); return octSec(W, Hh); });
    const rings = secs.map((sc, s) => sc.map(([x, y]) => v3(x + off.x, y + off.y, uniq[s] + off.z)));
    // bark uv: u = the distance round the section (from the top centre), v = along the limb; the bark at half scale (bs 0.5)
    const bs = 0.5, cum = secs.map(sc => { const c = [0]; for (let i = 0; i < sc.length; i++) { const a = sc[i], b = sc[(i + 1) % sc.length]; c.push(c[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return c; });
    const uv = (s, i) => [cum[s][i] / (BTW * bs) + seed * 0.13, uniq[s] / (BTH * bs) + seed * 0.07];
    gb.loft(rings, (s, i) => { const near = 0.75 + 0.25 * sm(T.r - 0.5, T.r + 2.5, uniq[s]); const c = grey((0.8 + 0.3 * FM[i]) * near * (0.9 + 0.16 * H(s + i * 3, seed)), s, seed);
      gb.st.mz = i < 4 ? 0.1 : 0.03;
      return [c, c, mul(c, 0.95), mul(c, 0.95)]; }, { uv });
    gb.st.mz = 0;
    const wg = o.wgb || gb, c0 = gb.cen(rings[0]), c1 = gb.cen(rings[rings.length - 1]);
    if (o.cap0) wg.face(rings[0], o.cap0, c0.clone().sub(c1), 2.2, 2.2);
    if (o.cap1) wg.face(rings[rings.length - 1], o.cap1, c1.clone().sub(c0), 2.2, 2.2);
    // bark ridges: raised strips under the limb (bottom + low chamfers), and on the sides only outside u 0.25-0.78 (the hang /
    // slip span keeps flat sides)
    for (let s = 0; s + 1 < uniq.length; s++) { const za = uniq[s] + 0.12, zb = uniq[s + 1] - 0.12; if (zb - za < 0.5) continue;
      for (const i of [6, 7, 8, 4, 5, 9, 10]) { const uM = ((za + zb) / 2 - T.r) / L; const sideF = i === 4 || i === 5 || i === 9 || i === 10; if (sideF && uM > 0.22 && uM < 0.8) continue;
        if (o.cut && za < o.cut[1] && zb > o.cut[0]) continue;
        if (H(s * 9 + i, seed) < 0.3) continue;
        const sa = limbSec(T, L, w, h, za), sb = limbSec(T, L, w, h, zb), pa = octSec(sa.W, sa.Hh), pb = octSec(sb.W, sb.Hh);
        const q = (p, j, z) => v3(p[j][0], p[j][1], z), j2 = (i + 1) % 12;
        const A0 = q(pa, i, za), A1 = q(pa, j2, za), B0 = q(pb, i, zb), B1 = q(pb, j2, zb);
        const nrm = new V().crossVectors(new V().subVectors(A1, A0), new V().subVectors(B0, A0)).normalize(); const ctr = v3(0, -sa.Hh / 2, za);
        if (nrm.dot(new V().subVectors(A0, ctr)) < 0) nrm.negate();
        const pr = sideF ? 0.06 : 0.09, ins = 0.2 + 0.1 * H(s, i);
        const L0 = A0.clone().lerp(A1, ins), L1 = A0.clone().lerp(A1, 1 - ins), M0 = B0.clone().lerp(B1, ins), M1 = B0.clone().lerp(B1, 1 - ins);
        const lift = (p, f) => p.clone().addScaledVector(nrm, f).add(off);
        const rc = grey(0.9 + 0.15 * H(s * 11 + i, seed + 3), s, i), lo = mul(rc, FM[i] * 0.7), hi = mul(rc, FM[i] * 1.05);
        gb.loft([[lift(L0, -0.03), lift(L1, -0.03), lift(L1, pr), lift(L0, pr)], [lift(M0, -0.03), lift(M1, -0.03), lift(M1, pr), lift(M0, pr)]], (s2, f) => f === 2 ? hi : (f === 0 ? null : lo), { cap0: lo, cap1: lo }); } }
  };
  // tip / twigs / leaves of a branch (bare: no leaves, short dead twigs) into gb (wood) / lgb (leaves), offset off
  // low (fit pass, the walk branch: the homeShop bridge passes 0.6 over its tip): the forks droop and their leaf clumps hang
  // below the branch top instead of rising 1.5-3 u through the bridge
  const tipDress = (gb, lgb, T, L, w, h, seed, bare, off, uFrom = 0, low = false) => {
    const zt = T.r + L, s1 = limbSec(T, L, w, h, zt - 0.05), bc = barkC(seed, 77), wf = (s, i) => mul(bc, FM[i % 8] * (s ? 0.9 : 1));
    for (const sg of [-1, 1]) { const fa = sg * (0.42 + 0.15 * H(seed, sg)), len = bare ? 2.0 : 3.2 + 0.8 * H(sg, seed), rise = bare ? 0.3 : low ? -0.6 : 0.9;
      const p0 = v3(0, -s1.Hh * 0.5, zt - 0.5).add(off), p1 = p0.clone().add(v3(Math.sin(fa) * len, rise, Math.cos(fa) * len));
      tube(gb, [p0, p0.clone().lerp(p1, 0.55).add(v3(0, 0.15, 0)), p1], [Math.min(s1.W, s1.Hh) * 0.42, 0.26, 0.12], wf, { n: 6 });
      if (!bare) clump(lgb, p1.clone().add(v3(0, low ? -0.8 : 0.5, 0)), low ? 1.5 + 0.2 * H(seed, sg + 3) : 2.2 + 0.5 * H(seed, sg + 3), 5, seed + sg * 7); }
    if (!bare) for (const [u, sg] of [[0.9, 1], [0.97, -1]]) { if (u < uFrom) continue; const z = T.r + L * u, sc = limbSec(T, L, w, h, z);
      const p0 = v3(sg * sc.W * 0.25, -sc.Hh * 0.5, z).add(off), p1 = p0.clone().add(v3(sg * 2.3, -0.5, 1.0));   // out and down: clear of anyone standing on the top (sets12 20: a kid at u 0.85)
      tube(gb, [p0, p1], [0.24, 0.1], wf, { n: 5 }); clump(lgb, p1.clone().add(v3(sg * 0.4, low ? -0.5 : -0.1, 0)), 1.3, 4, seed + 31 + sg); }
    if (!bare) for (let k = 0; k < 3; k++) { const u = 0.84 + 0.12 * k / 2; if (u < uFrom) continue; const z = T.r + L * u, sc = limbSec(T, L, w, h, z);
      strand(gb, null, v3((k - 1) * sc.W * 0.25, -sc.Hh + 0.05, z).add(off), 1.3 + 1.6 * H(k, seed), seed + k, BEARD); }
    if (bare) for (const u of [0.66, 0.86]) { const z = T.r + L * u, sc = limbSec(T, L, w, h, z), sg = u > 0.8 ? 1 : -1;   // dead stubs, low on the side
      const p0 = v3(sg * sc.W * 0.3, -sc.Hh * 0.7, z).add(off); tube(gb, [p0, p0.clone().add(v3(sg * 0.9, -0.35, 0.4))], [0.2, 0.12], wf, { n: 5, cap1: PALE2 }); }
  };

  // a branch from tree T's surface outward (angle a, 0 = +Z, PI/2 = +X), top at y, length L, width w, thickness h.
  // Returns { g, top: y, at(u) -> the walkable point on its top centre line at u (0 trunk .. 1 tip) }
  KIT.branch = (T, a, y, L, o = {}) => {
    const w = o.w ?? 1.6, h = o.h ?? 1.2, g = new THREE.Group(); g.position.set(T.x, y, T.z); g.rotation.y = a; world.add(g);
    const seed = Math.round(a * 100 + y * 7 + T.x), gb = makeGB(THREE), wb = makeGB(THREE), lgb = makeGB(THREE);
    limb(gb, T, L, w, h, T.r - 1.4, T.r + L, seed, v3(0, 0, 0), { cap1: mul(PALE2, 0.7), wgb: wb });
    tipDress(wb, lgb, T, L, w, h, seed, !!o.bare, v3(0, 0, 0), 0, !!o.tipLow);
    mesh(gb.geo(), barkM, g); if (wb.count) mesh(wb.geo(), barkVM, g); if (lgb.count) mesh(lgb.geo(), leafVM, g);
    const dir = v3(Math.sin(a), 0, Math.cos(a));
    return { g, top: y, a, dir, T, L, w, h, at: u => v3(T.x, y, T.z).addScaledVector(dir, T.r + L * u) };
  };
  // THE BREAKABLE BRANCH: a branch whose outer part breaks off at u = brk. The outer part pivots at the break (on its underside).
  // b.snap(k): 0 intact (no crack shown) | 0..0.3 the crack opens on the top (a dark jagged crack grows, the wedge opens: pale
  // torn fibres show) and the outer part sags up to 6 deg | 0.3..1 it snaps and swings down 75 deg (long splinters on both
  // fracture ends) | > 1 it falls away (k - 1 = seconds of free fall, 9.8 u/s2), spinning.
  // Deterministic: call it every frame from the shot (reset() puts it back).
  // The fracture: both parts end in interlocking pale wood teeth (inside the limb while it is whole).
  KIT.breakBranch = (T, a, y, L, brk = 0.55, o = {}) => {
    const w = o.w ?? 1.5, h = o.h ?? 1.1, g = new THREE.Group(); g.position.set(T.x, y, T.z); g.rotation.y = a; world.add(g);
    const z0 = T.r - 0.75, zb = T.r + L * brk, z1 = T.r + L, seed = Math.round(a * 100 + y * 7 + T.x) + 5;
    const gi = makeGB(THREE), giw = makeGB(THREE); limb(gi, T, L, w, h, z0 - 0.65, zb, seed, v3(0, 0, 0), { cap1: PALE, cut: [zb - 1.2, zb + 1.2], wgb: giw });
    const piv = new THREE.Group(); piv.position.set(0, -h, zb); g.add(piv);
    const go = makeGB(THREE), gow = makeGB(THREE), gl = makeGB(THREE), offO = v3(0, h, -zb);
    limb(go, T, L, w, h, zb, z1, seed, offO, { cap0: PALE, cap1: mul(PALE2, 0.7), cut: [zb - 1.2, zb + 1.2], wgb: gow });
    tipDress(gow, gl, T, L, w, h, seed, false, offO, brk + 0.05);
    // the interlocking teeth (pale torn wood): 4 x 3 cells across the section
    const sb = limbSec(T, L, w, h, zb);
    for (let ci = 0; ci < 4; ci++) for (let ri = 0; ri < 3; ri++) {
      const cx = -sb.W * 0.36 + ci * sb.W * 0.24, cy = -sb.Hh * 0.22 - ri * sb.Hh * 0.27, hx = sb.W * 0.105, hy = sb.Hh * 0.115, li = 0.12 + 0.6 * H(ci * 3 + ri, seed), lo = 0.75 - li;
      const sq = (z, f, dy) => [v3(cx - hx * f, cy - hy * f + dy, z), v3(cx + hx * f, cy - hy * f + dy, z), v3(cx + hx * f, cy + hy * f + dy, z), v3(cx - hx * f, cy + hy * f + dy, z)];
      const pc = (H(ci, ri + seed) < 0.5 ? PALE : PALE2), dk = mul(pc, 0.7);
      giw.loft([sq(zb - 0.1, 1, 0), sq(zb + li * 0.6, 0.8, 0), sq(zb + li, 0.25, (H(ri, ci) - 0.5) * hy)], () => [dk, dk, pc, pc], { cap1: pc, tu: 1, tv: 1 });
      const so = (z, f, dy) => sq(z, f, dy).map(p => p.add(offO));
      gow.loft([so(zb + 0.1, 1, 0), so(zb - lo * 0.6, 0.8, 0), so(zb - lo, 0.25, (H(ci, ri) - 0.5) * hy)], () => [dk, dk, pc, pc], { cap1: pc, tu: 1, tv: 1 });
    }
    mesh(gi.geo(), barkM, g); mesh(giw.geo(), barkVM, g);
    const outer = mesh(go.geo(), barkM, piv); outer.name = 'BranchOuter'; mesh(gow.geo(), barkVM, piv); if (gl.count) mesh(gl.geo(), leafVM, piv);
    // the crack: a jagged dark line across the top and down both sides at the break, with pale torn fibres lifting along it;
    // its scale grows with the crack amount (snap)
    const crack = new THREE.Group(); crack.position.set(0, 0, zb); g.add(crack);
    { const cg = makeGB(THREE), fg = makeGB(THREE), N = 7, D = mul(GROOVE, 0.5);
      const zz = k => (k % 2 ? 0.13 : -0.11) * (0.6 + 0.8 * H(k, seed)), wd = k => 0.05 + 0.07 * Math.sin(PI * k / N);
      for (let k = 0; k < N; k++) { const xa = -w / 2 + w * k / N, xb = -w / 2 + w * (k + 1) / N, za = zz(k), zbb = zz(k + 1), wa = wd(k), wb = wd(k + 1);
        cg.loft([[v3(xa, -0.004, za - wa), v3(xa, -0.004, za + wa), v3(xa, 0.024, za + wa), v3(xa, 0.024, za - wa)], [v3(xb, -0.004, zbb - wb), v3(xb, -0.004, zbb + wb), v3(xb, 0.024, zbb + wb), v3(xb, 0.024, zbb - wb)]], () => D, { cap0: D, cap1: D }); }
      for (const s2 of [-1, 1]) { const M2 = 4; for (let k = 0; k < M2; k++) { const ya = -h * 0.62 * k / M2, yb = -h * 0.62 * (k + 1) / M2, za = (k % 2 ? 0.1 : -0.08), zbb = ((k + 1) % 2 ? 0.1 : -0.08), wa = 0.06 * (1 - k / M2) + 0.02, wb = 0.06 * (1 - (k + 1) / M2) + 0.02, xx = s2 * (w / 2 + 0.012);
          cg.loft([[v3(xx - 0.015, ya, za - wa), v3(xx - 0.015, ya, za + wa), v3(xx + 0.015, ya, za + wa), v3(xx + 0.015, ya, za - wa)], [v3(xx - 0.015, yb, zbb - wb), v3(xx - 0.015, yb, zbb + wb), v3(xx + 0.015, yb, zbb + wb), v3(xx + 0.015, yb, zbb - wb)]], () => D, { cap0: D, cap1: D }); } }
      for (let k = 0; k < 6; k++) { const x0 = -w * 0.4 + w * 0.8 * k / 5, zf = zz(k) + (k % 2 ? 0.07 : -0.07);
        tube(fg, [v3(x0, -0.03, zf), v3(x0 + 0.05, 0.12 + 0.08 * H(k, seed), zf + (k % 2 ? 0.12 : -0.12))], [0.035, 0.012], () => PALE, { n: 4 }); }
      mesh(cg.geo(), crackM, crack, false); mesh(fg.geo(), barkVM, crack, false); }
    // splinters: long pale fibres sticking out of both fracture ends once it breaks (spl on the inner end, capO on the outer)
    const spl = new THREE.Group(); spl.position.set(0, 0, zb); g.add(spl);
    const capO = new THREE.Group(); piv.add(capO); capO.visible = false;
    { const si = makeGB(THREE), so = makeGB(THREE);
      for (let k = 0; k < 9; k++) { const x0 = (H(k, seed + 1) - 0.5) * sb.W * 0.85, y0 = -sb.Hh * (0.12 + 0.75 * H(seed, k + 2)), l = 0.5 + 0.9 * H(k, seed + 3), bx = (H(k, 4) - 0.5) * 0.5, by = (H(k, 5) - 0.3) * 0.6;
        const pc = k % 3 ? PALE : PALE2;
        tube(si, [v3(x0, y0, -0.2), v3(x0 + bx * 0.4, y0 + by * 0.3, l * 0.55), v3(x0 + bx, y0 + by, l)], [0.07 + 0.05 * H(k, 6), 0.05, 0.012], () => pc, { n: 4 });
        const x1 = (H(k, seed + 11) - 0.5) * sb.W * 0.85, y1 = h - sb.Hh * (0.12 + 0.75 * H(seed, k + 12)), l1 = 0.4 + 0.7 * H(k, seed + 13);
        tube(so, [v3(x1, y1, 0.2), v3(x1 - bx * 0.4, y1 - by * 0.3, -l1 * 0.55), v3(x1 - bx, y1 - by, -l1)], [0.07 + 0.05 * H(k, 16), 0.05, 0.012], () => pc, { n: 4 }); }
      mesh(si.geo(), barkVM, spl, false); mesh(so.geo(), barkVM, capO, false); }
    const B = { g, piv, outer, crack, spl, capO, top: y, T, a, dir: v3(Math.sin(a), 0, Math.cos(a)), brk, L, w, h,
      at: u => v3(T.x, y, T.z).addScaledVector(v3(Math.sin(a), 0, Math.cos(a)), T.r + L * u) };
    B.snap = k => {
      crack.visible = k > 0.01 && k < 0.3; const c = Math.min(1, k / 0.3); crack.scale.set(Math.max(0.2, c), 1, 1 + 1.5 * c); spl.visible = capO.visible = k >= 0.3;
      piv.position.set(0, -h, zb); piv.rotation.set(0, 0, 0); piv.visible = true;
      if (k <= 0.3) piv.rotation.x = 0.105 * c * c;
      else if (k <= 1) piv.rotation.x = 0.105 + (1.31 - 0.105) * E.easeIn((k - 0.3) / 0.7);
      else { const ft = k - 1; piv.rotation.x = 1.31 + ft * 1.6; piv.position.y = -h - 4.9 * ft * ft; piv.position.z = zb + ft * 1.5; }
    };
    ST.breakables = ST.breakables || []; ST.breakables.push(B); B.snap(0); return B;
  };
  return { barkT, branchM, barkVM, barkM, leafVM, leafM, leafM2, crackM, stubM };
}

// ---------------------------------------------------------------------- the giant trees (shared by the town and the village)
export function buildGiants(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  const K = SET.kit;
  const T0 = K.tree(0, 0, 6.5);          // HOME tree (the family's tree house)
  const T1 = K.tree(-30, 22, 6.0);       // STORM tree (the branch they cling to for three nights)
  const T2 = K.tree(38, -16, 7.5);       // SCHOOL tree
  const T3 = K.tree(-40, -26, 6.5);      // SHOP tree
  const T4 = K.tree(8, -52, 7.0);        // PARTY tree
  const T5 = K.tree(46, 30, 5.5), T6 = K.tree(-2, 68, 6.0), T7 = K.tree(-74, 8, 7.0), T8 = K.tree(80, -50, 6.5), T9 = K.tree(-62, -70, 7.5);
  // the forest beyond (no decks): a ring of giant trunks out to ~240 so every wide has trunks going down into the fog (cheap lod)
  const far = [[120, 10], [100, -110], [20, -130], [-90, -130], [-150, -30], [-140, 70], [-60, 120], [40, 120], [130, 90], [170, -60], [-200, 20], [190, 40], [-30, -190], [90, 180], [-130, 170], [210, -150], [-220, -120], [0, 220]];
  far.forEach(([x, z], k) => K.tree(x, z, 6 + 3 * E.hash(k, 9), { top: 140 + 30 * E.hash(k, 4), lod: 1 }));
  SET.T = { T0, T1, T2, T3, T4, T5, T6, T7, T8, T9 };
}

// the home tree's other side: the walk branch (lines 9-10) and the breakable branch (5-7)
export function buildHomeBranches(E, ST) {
  const { PI, SET } = E;
  const K = SET.kit, { T0 } = SET.T;
  SET.walkBranch = K.branch(T0, -PI / 2, 58, 15, { w: 1.8, h: 1.3, tipLow: true });   // fit pass: tip leaves under the homeShop bridge
  SET.crackBranch = K.breakBranch(T0, PI / 2 + 0.35, 57, 14, 0.55, { w: 1.6 });
}

export function buildStormBranch(E, ST) {
  const { v3, SET } = E;
  const K = SET.kit, MAP = SET.MAP, { T1 } = SET.T;
  // ---------------------------------------------------------------------- THE STORM BRANCH (lines 12-20)
  // a long bare branch from T1 toward +Z at y 40 (10 u above the fog top), a short fork above it (y 46.5) with a knotted
  // rope hanging from it to the branch: Dad kneels on the branch at u 0.55, holds the rope (left hand), Mia on his back, his
  // right hand holds Daniel, who hangs below the branch's side. The hands come up out of the fog below.
  SET.storm = K.branch(T1, 0.25, 40, 18, { w: 1.6, h: 1.2, bare: true });
  SET.stormFork = K.branch(T1, 0.05, 47.5, 12, { w: 1.3, h: 1.0, bare: true });
  // fit pass: the rope's top goes 0.12 up into the fork's underside (found by a ray up; it hung 0.06 under it, tied to nothing);
  // the bottom end stays where it was (y 40.1)
  { const p = SET.stormFork.at(0.75); SET.stormFork.g.updateMatrixWorld(true);
    const hit = new E.THREE.Raycaster(p.clone().setY(44), v3(0, 1, 0), 0, 6).intersectObject(SET.stormFork.g, true)[0], top = hit ? Math.max(46.5, hit.point.y + 0.12) : 46.5;
    SET.stormRope = K.rope(p.clone().setY(top), 6.4 + top - 46.5); MAP.StormRope = p.clone().setY(40); }
  MAP.Storm = SET.storm.at(0.55); MAP.StormDir = SET.storm.dir.clone();
}
