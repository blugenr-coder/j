// s14 "Never Climb the Mountain" - THE VOLCANO (web/story/m14/mountain14.js). Volcano redo (docs/audit14/REDO_PLAN.md V1).
// Replaces world14's smooth tiled cone + dodecahedron "dice" + flat mauve path ribbon + box sign (audit MODEL rows 0/14/23/34,
// the path row L0/2/14-16) with:
//   - TERRACES: mtnDetail() (called from world14's mtnH, so SET.mtnY / SET.slopeY, the path, the anchors, the lava route all
//     follow it): 5-6 stepped ledge tiers with cliff risers, jittered by angle, faded out at the rim (r < ~37: the crater,
//     MAP.Rim / Edge / DragonPool keep their heights), at the foot (the town stays at y 0) and along the path corridor.
//   - THE SLOPE SHADER (a MeshStandardMaterial + onBeforeCompile): cliff faces get the STRATA texture (three rock tones in level
//     bands, triplanar), flats get ash / gravel; the LOWER slope on the town side is GREEN (moss + scrub grass), the old SW flow
//     (50 years ago) is black charcoal; HOT CRACKS (an emission network) brighten with height and with the shot's look
//     (mpath / mcrater hot, mnight a faint glow near the top) and SET.mtnHeat(k) (an extra multiplier the acts may set per shot).
//   - DRESSING (bpy GLBs, src/models/t14_mtn_*.py): ~520 boulders in 8 variants (mossy low, plain mid, hot high), scree heaps,
//     pines / oaks / bushes / grass on the green lower slope, charred stumps and snags on the burned SW side, a re-laid dirt path
//     (follows the ground, no floating slab edge) with edge stones, wooden posts + a sagging rope rail on the downhill side, the
//     TURN BACK sign (planks on log posts, cairns, NO CLIMBING plank) and two more heat-weathered signs (HOT ROCKS, DANGER LAVA).
// Keeps: SET.mountain (now the new mesh), SET.path { curve, at }, SET.turnBack (the group, same place / turn), SET.pathCracks
// (hidden: the cracks are in the shader now), every MAP anchor.
// Exports: MTN_ASSETS (the GLBs: world14 spreads them into ASSETS14), mtnDetail(E, o) (world14 mtnH), mountain14(E, ST, W),
//          parts(E, file, node) / scatter(E, parts, mats, o) (instancing helpers, shared with crater14 / eruption code).
import { frontDress } from './lava14.js';
export const MTN_ASSETS = ['t14_mtn_rocks', 't14_mtn_sign', 't14_mtn_ledge', 't14_mtn_lava'];

// the path's control points (world14 THE PATH: keep in step if it ever changes)
const PATH_CTL = [[6, -60], [10, -72], [24, -84], [16, -98], [30, -112], [22, -128], [34, -144], [26, -160], [32, -176], [24, -192], [17.5, -204], [12.6, -222.4]];
const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ===================================================================================================== TERRACES
// mtnDetail(E, { MC, RR, RB, HR, n1 }) -> (x, z, h, u, a) => h'   (u = (r - RR) / (RB - RR), a = the angle, 0 = toward the town)
export function mtnDetail(E, o) {
  const { THREE } = E;
  const { MC, RR, RB, n1 } = o;
  // the path corridor mask (1 on the path, 0 beyond ~5 units): a 1-unit grid over the path's box
  const curve = new THREE.CatmullRomCurve3(PATH_CTL.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const X0 = -10, Z0 = -235, NX = 60, NZ = 190, D = new Float32Array(NX * NZ).fill(99);
  for (const p of curve.getSpacedPoints(1600)) { const ix = Math.round(p.x - X0), iz = Math.round(p.z - Z0);
    for (let dz = -7; dz <= 7; dz++) for (let dx = -7; dx <= 7; dx++) { const gx = ix + dx, gz = iz + dz; if (gx < 0 || gz < 0 || gx >= NX || gz >= NZ) continue;
      const d = Math.hypot(gx + X0 - p.x, gz + Z0 - p.z), k = gz * NX + gx; if (d < D[k]) D[k] = d; } }
  const pathD = (x, z) => { const fx = x - X0, fz = z - Z0; if (fx < 0 || fz < 0 || fx >= NX - 1 || fz >= NZ - 1) return 99;
    const ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, w = fz - iz, k = iz * NX + ix;
    return (D[k] * (1 - u) + D[k + 1] * u) * (1 - w) + (D[k + NX] * (1 - u) + D[k + NX + 1] * u) * w; };
  const S = 12.5;
  const f = (x, z, h, u, a) => {
    if (u <= 0.02 || u >= 0.99) return h;
    // the tier boundaries wander with the angle (big + small) AND with the height (each tier its own wander), so the ledges
    // break into separate cliff bands instead of rings round a ziggurat
    const tq = h / S, ti = Math.floor(tq), tw = sm(0.2, 0.8, tq - ti);
    const J = t => (n1(a, 11, 31 + t) - 0.5) * 9 + (n1(a, 29, 52 + t) - 0.5) * 4;
    const jit = J(ti) * (1 - tw) + J(ti + 1) * tw + (n1(a, 71, 34) - 0.5) * 1.6;
    const hh = h + jit, q = hh / S, i = Math.floor(q), fr = q - i;
    const step = (i + sm(0.55, 1, fr)) * S - jit;                                  // flat for 55 % of a tier, then the riser
    const sect = n1(a, 5, 33) * 0.6 + n1(a, 17, 35) * 0.4;                         // some faces stepped hard, some nearly smooth
    let k = 0.75 * sm(0.2, 0.75, sect) * sm(0.1, 0.2, u) * sm(0.97, 0.82, u);
    const pd = pathD(x, z); if (pd < 9) k *= 0.15 + 0.85 * sm(3.5, 9, pd);
    return h + k * (step - h + 0.275 * S);
  };
  f.pathD = pathD;
  return f;
}

// ===================================================================================================== GLB HELPERS
// parts(E, file, node): the meshes of one node of a GLB as [{ geo, mat }] in the NODE's own frame (the node's offset dropped)
export function parts(E, file, node) {
  const G = E.G[file]; if (!G) { console.warn('mountain14: GLB not loaded', file); return []; }
  const o = G.scene.getObjectByName(node); if (!o) { console.warn('mountain14: no node', file, node); return []; }
  o.updateMatrixWorld(true); const inv = new E.THREE.Matrix4().copy(o.matrixWorld).invert(), out = [];
  o.traverse(n => { if (!n.isMesh) return; const g = n.geometry.clone(); g.applyMatrix4(new E.THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld)); out.push({ geo: g, mat: n.material }); });
  return out;
}
// scatter(E, ps, list, o): one InstancedMesh per part; list = [[x, y, z, ry, s, sy?, rx?, rz?]]; returns the group
export function scatter(E, ps, list, o = {}) {
  const { THREE } = E; const g = new THREE.Group(); g.name = o.name || 'scatter';
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  for (const { geo, mat } of ps) {
    const im = new THREE.InstancedMesh(geo, o.mat ? o.mat(mat) : mat, list.length);
    list.forEach((L, i) => { e.set(L[6] || 0, L[3] || 0, L[7] || 0); q.setFromEuler(e); p.set(L[0], L[1], L[2]); s.set(L[4], L[4] * (L[5] ?? 1), L[4]); m.compose(p, q, s); im.setMatrixAt(i, m); });
    im.castShadow = !!o.shadow; im.receiveShadow = true; im.name = (o.name || 'scatter') + '_' + mat.name; g.add(im);
  }
  return g;
}
const matByName = (E, file, name) => { let r = null; const G = E.G[file]; if (G) G.scene.traverse(n => { if (n.isMesh && n.material.name === name) r = n.material; }); return r; };
export { matByName };

// ===================================================================================================== THE MOUNTAIN
export function mountain14(E, ST, W) {
  const { THREE, PI, v3, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const MC = MAP.Mtn, RR = 20, RB = 175, HR = 138, RP = 15, LAVA_Y = 131;
  const mtnH = SET.slopeY, pathD = ST.mtnPathD || (() => 99);
  const ang = (x, z) => Math.atan2(x - MC.x, z - MC.z);
  const dA = (a, a0) => { let d = a - a0; return Math.atan2(Math.sin(d), Math.cos(d)); };
  const n1 = ST.mtnN1;
  ST.hotMats = ST.hotMats || [];

  // ---- the textures (from the rocks GLB: the same strata / ash / moss / hot-crack art as the boulders)
  const mRT = matByName(E, 't14_mtn_rocks', 'RockTop'), mRS = matByName(E, 't14_mtn_rocks', 'CragStrata') || matByName(E, 't14_mtn_rocks', 'RockStrata'),
    mMT = matByName(E, 't14_mtn_rocks', 'MossTop'), mHot = matByName(E, 't14_mtn_rocks', 'HotRock');
  const rep = t => { if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; } return t; };
  const tTop = rep(mRT && mRT.map), tStr = rep(mRS && mRS.map), tMoss = rep(mMT && mMT.map), tHot = rep(mHot && mHot.emissiveMap);

  let routeD = () => 99;   // (review) distance to the lava route (set in the mesh block)
  // ---- the mesh: a polar grid, fine radially (the terrace risers read as cliffs), the crater bowl included
  {
    const NA = 360, rings = [];
    for (let r = 10; r < RP + 1; r += 2) rings.push(r);
    for (let r = RP + 1; r < RR + 8; r += 0.7) rings.push(r);
    for (let r = RR + 8; r < RB + 3; r += r < 120 ? 1.15 : 1.6) rings.push(r);
    rings.push(RB + 3);
    const pos = [], col = [], idx = [], zh = [];
    // (redo14r2) PATH HEAT: 'the rocks got hotter' (line 16, mtn14 views 3 / 4): the ground beside the path from ~0.2 of the way up
    // (the mid-slope the climb shots see) gets its own hot-crack zone, even on the green lower slope: 0 below path.at(0.15), 1 by
    // path.at(0.26), on a band 1.6 .. ~15 from the path's centre line (the shader fades it out with the camera's distance, so the
    // town wides stay clean)
    const pY0 = SET.path ? SET.path.at(0.15).y : 1e9, pY1 = SET.path ? SET.path.at(0.26).y : 1e9;
    // (review) the bare gully follows the lava route's meanders (SET.lavaRoute) instead of a straight angular wedge: a dark old-basalt
    // stream bed, not the wide pale ash band the town shots showed (lines 14 / 23)
    const GX0 = -24, GZ0 = -232, GNX = 49, GNZ = 185, GD = new Float32Array(GNX * GNZ).fill(99);
    if (SET.lavaRoute) for (const p of SET.lavaRoute.getSpacedPoints(900)) { if (p.z > -50) continue; const ix = Math.round(p.x - GX0), iz = Math.round(p.z - GZ0);
      for (let dz = -10; dz <= 10; dz++) for (let dx = -10; dx <= 10; dx++) { const gx = ix + dx, gz = iz + dz; if (gx < 0 || gz < 0 || gx >= GNX || gz >= GNZ) continue;
        const d = Math.hypot(gx + GX0 - p.x, gz + GZ0 - p.z), k = gz * GNX + gx; if (d < GD[k]) GD[k] = d; } }
    routeD = (x, z) => { const ix = Math.round(x - GX0), iz = Math.round(z - GZ0); return ix < 0 || iz < 0 || ix >= GNX || iz >= GNZ ? 99 : GD[iz * GNX + ix]; };
    rings.forEach((r, ri) => { for (let k = 0; k <= NA; k++) { const a = k / NA * 2 * PI, x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r, y = mtnH(x, z);
      pos.push(x, y, z);
      const u = (r - RR) / (RB - RR), aa = Math.atan2(Math.sin(a), Math.cos(a));
      // R = green (the lower slope on the town side), G = burned (the old SW flow + the charred SW flank), B = heat (with height)
      let green = sm(0.5, 0.75, u) * sm(1.45, 0.9, Math.abs(aa)) * (0.65 + 0.35 * n1(a, 29, 41));
      const gul = SET.lavaRoute ? sm(6.5, 3.2, routeD(x, z)) * sm(0.03, 0.12, u) : sm(0.075, 0.03, Math.abs(dA(a, 0)));
      green *= 1 - gul * 0.9;                                                              // the south gully (the lava's way): bare
      const trench = Math.exp(-(dA(a, 0) ** 2) / (0.09 * 0.09)) * sm(0.05, 0.2, u);   // world14's gully trench (its walls read as a pale band)
      const burned = Math.max(gul * 0.42, trench * 0.3, sm(0.22, 0.08, Math.abs(dA(a, -0.55))) * sm(0.25, 0.45, u), sm(0.5, 0.25, Math.abs(dA(a, -0.75))) * sm(0.6, 0.8, u) * 0.6);
      green *= 1 - burned;
      const heat = sm(0.55, 0.0, u) * (0.5 + 0.5 * n1(a, 17, 43));
      col.push(green, burned, r < RR + 0.5 ? 0.0 : heat);
      { const pd = pathD(x, z); zh.push(pd > 30 ? 0 : sm(pY0, pY1, y) * sm(1.2, 2.6, pd) * sm(16, 7, pd) * (0.55 + 0.45 * n1(a, 37, 47)) * sm(0.03, 0.1, u)); } } });
    for (let ri = 0; ri < rings.length - 1; ri++) for (let k = 0; k < NA; k++) { const a = ri * (NA + 1) + k, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('zone', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('zoneP', new THREE.Float32BufferAttribute(zh, 1));
    g.setIndex(idx); g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, emissive: 0x000000 });
    mat.name = 'Volcano';
    // (review: the green lower slope read as flat olive felt up close (line 16, mtn14 view 3): the town lawns' photo grass, two scales)
    const tGrass = E.tex('../textures/grass_col.jpg', 1, 1); tGrass.anisotropy = 8;
    const U = { tTop: { value: tTop }, tStr: { value: tStr }, tMoss: { value: tMoss }, tHot: { value: tHot }, tGrass: { value: tGrass }, uHot: { value: 0.4 } };
    ST.mtnU = U;
    mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 zone; attribute float zoneP; varying vec3 vWP; varying vec3 vWN; varying vec3 vZone; varying float vZP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(position, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * normal); vZone = zone; vZP = zoneP;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D tTop, tStr, tMoss, tHot, tGrass; uniform float uHot; varying vec3 vWP; varying vec3 vWN; varying vec3 vZone; varying float vZP;
        float hsh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hsh(i), hsh(i + vec2(1, 0)), u.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), u.x), u.y); }
        vec3 tri(sampler2D t, vec3 p, vec3 w, float s, float sv) { return (texture2D(t, vec2(p.z * s, p.y * sv)).rgb * w.x + texture2D(t, vec2(p.x * s, p.y * sv)).rgb * w.z) / max(w.x + w.z, 1e-4); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 n = normalize(vWN); vec3 w = pow(abs(n), vec3(3.0));
          float cliff = smoothstep(0.86, 0.62, n.y);
          float big = vn(vWP.xz * 0.045), mid = vn(vWP.xz * 0.21 + 7.0);
          vec3 top = texture2D(tTop, vWP.xz / 7.0).rgb * (0.85 + 0.3 * big);
          vec3 side = tri(tStr, vWP + vec3(0.0, (big - 0.5) * 9.0 + (mid - 0.5) * 2.5 + (vn(vWP.xz * 0.6 + 3.0) - 0.5) * 0.8, 0.0), w, 1.0 / 9.0, 1.0 / 7.0) * (0.85 + 0.25 * mid);   // (review: warped: the rim's strata read as a layer cake)
          vec3 moss = texture2D(tMoss, vWP.xz / 9.0).rgb;
          vec3 grass = mix(vec3(0.17, 0.25, 0.09), vec3(0.30, 0.38, 0.14), smoothstep(0.3, 0.8, mid)) * (0.75 + 0.5 * texture2D(tTop, vWP.xz / 3.0).g);
          grass = mix(grass, top * vec3(0.95, 0.85, 0.7), smoothstep(0.62, 0.8, vn(vWP.xz * 0.11 + 2.0)) * 0.5);   // (review) worn dirt patches
          vec3 green = mix(moss * 1.15, grass, smoothstep(0.35, 0.75, big + 0.25 * vZone.r));
          { vec3 gp = texture2D(tGrass, vWP.xz / 3.1).rgb * 0.65 + texture2D(tGrass, vWP.xz / 11.3 + 0.37).rgb * 0.35;   // (review) the photo grass
            vec3 gA = texture2D(tGrass, vec2(0.5), 12.0).rgb;                        // its mean (the smallest mip)
            vec3 gd = gp / max(gA, vec3(0.02)); float gdl = dot(gd, vec3(0.333)); gd = mix(vec3(gdl), gd, 0.35);   // (keep the slope's own hue: the photo adds light/dark detail only)
            green *= mix(vec3(1.0), gd, 0.8); green = mix(vec3(dot(green, vec3(0.333))), green, 1.15); }                // detail on the moss + grass: blades, clumps, not felt
          vec3 flatc = mix(top, green, smoothstep(0.15, 0.6, vZone.r));
          vec3 sideg = mix(side, side * vec3(0.75, 0.95, 0.65) + vec3(0.0, 0.03, 0.0), smoothstep(0.3, 0.9, vZone.r) * 0.6);
          vec3 c = mix(flatc, sideg, cliff);
          vec3 charc = vec3(0.045, 0.04, 0.038) * (0.7 + 0.6 * mid) + 0.08 * texture2D(tTop, vWP.xz / 5.0).rgb;
          c = mix(c, charc, smoothstep(0.1, 0.7, vZone.g));
          { float zp = vZP * smoothstep(95.0, 45.0, length(vWP - cameraPosition));   // (redo14r2) the path heat: scorched, dried-out ground round the cracks
            float sc = zp * smoothstep(0.45, 0.75, vn(vWP.xz * 0.13 + 8.0) * 0.65 + vn(vWP.xz * 0.5 + 2.0) * 0.35 + 0.08 * zp);   // (the same patches as the cracks)
            c = mix(c, mix(top * vec3(0.55, 0.45, 0.4), charc * 1.3, 0.6), sc * 0.75); }
          c *= 0.82 + 0.18 * smoothstep(0.0, 0.4, n.y);                                       // overhang undersides darker
          c *= mix(0.62, 1.0, smoothstep(0.25, 0.6, vn(vWP.xz * 0.018 + 4.0)) * (1.0 - cliff * 0.5) + 0.4 * vZone.r);   // old dark flows across the flats
          float dC = length(vWP.xz - vec2(${MC.x.toFixed(1)}, ${MC.z.toFixed(1)}));
          c = mix(c, c * vec3(0.42, 0.34, 0.32), smoothstep(${(RR + 3).toFixed(1)}, ${(RR - 1).toFixed(1)}, dC));   // the crater's inner wall: dark scorched basalt
          diffuseColor.rgb = c * 1.12; }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 n = normalize(vWN); vec3 w = pow(abs(n), vec3(3.0));
          vec2 wq = vWP.xz / 11.0 + vec2(vn(vWP.xz * 0.3), vn(vWP.xz * 0.3 + 9.0)) * 0.35;      // warped: no regular cells
          float crk = mix(texture2D(tHot, wq).r, tri(tHot, vWP, w, 1.0 / 9.0, 1.0 / 9.0).r, smoothstep(0.8, 0.5, n.y));
          float hpat = smoothstep(0.55, 0.8, vn(vWP.xz * 0.06 + 3.0)) * smoothstep(0.3, 0.6, vn(vWP.xz * 0.23 + 1.0));
          float k = vZone.b * uHot * hpat * (1.0 - vZone.r);
          totalEmissiveRadiance += vec3(1.0, 0.28, 0.04) * pow(crk, 3.0) * k * 1.9;
          // (redo14r2) the path heat zone: fine glowing crack networks in patches beside the path + a soft heat bloom round them,
          // lit even in the mnight look (the climb's first half, line 16 'the rocks got hotter')
          float zp = vZP * smoothstep(95.0, 45.0, length(vWP - cameraPosition)) * smoothstep(2.5, 7.0, length(vWP - cameraPosition));   // (not right under the lens: the cells turn into fat arcs)
          if (zp > 0.001) { vec2 q2 = vWP.xz / 1.7 + vec2(vn(vWP.xz * 0.9), vn(vWP.xz * 0.9 + 4.0)) * 0.6;
            vec2 i2 = floor(q2), f2 = fract(q2); float d1 = 8.0, d2 = 8.0;                   // cellular F2 - F1: the crust's crack lines
            for (int yy = -1; yy <= 1; yy++) for (int xx = -1; xx <= 1; xx++) { vec2 gg = vec2(float(xx), float(yy)); vec2 r2 = gg + vec2(hsh(i2 + gg), hsh(i2 + gg + 17.1)) - f2; float dd = dot(r2, r2);
              if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; }
            float gap = sqrt(d2) - sqrt(d1);
            float patchP = smoothstep(0.5, 0.7, vn(vWP.xz * 0.13 + 8.0) * 0.65 + vn(vWP.xz * 0.5 + 2.0) * 0.35 + 0.08 * zp);
            float line = (1.0 - smoothstep(0.0, 0.018 + 1.3 * fwidth(gap), gap)) * smoothstep(0.25, 0.6, vn(vWP.xz * 2.1 + 1.0));   // broken, not a full net
            float kP = zp * patchP * max(uHot, 0.75);
            totalEmissiveRadiance += vec3(1.0, 0.2, 0.02) * line * kP * 2.2 + vec3(0.5, 0.06, 0.0) * kP * (1.0 - smoothstep(0.0, 0.3, gap)) * 0.22; } }`);
    };
    mat.customProgramCacheKey = () => 'volcano14';
    const m = new THREE.Mesh(g, mat); m.name = 'Mountain'; m.receiveShadow = true; m.castShadow = false; W.add(m);
    if (SET.mountain) { SET.mountain.visible = false; SET.mountain.parent && SET.mountain.parent.remove(SET.mountain); }
    SET.mountain = m;
    // world14's dodecahedron "dice" (the slope + rim scatter) and the flat path cracks: gone
    const dead = []; W.traverse(n => { if (n.isInstancedMesh && n.geometry.type === 'DodecahedronGeometry') dead.push(n); });
    for (const n of dead) n.parent.remove(n);
    for (const c of SET.pathCracks || []) c.visible = false;
  }

  // ---- the heat per shot: the look (mpath / mcrater hot) x SET.mtnHeat (default 1; the acts may set it per shot, reset every frame)
  const HEAT = { mpath: 1.0, mcrater: 1.15, mnight: 0.45 };
  SET.mtnHeatK = 1; SET.mtnHeat = k => { SET.mtnHeatK = k; };
  (ST.propsReset = ST.propsReset || []).push(() => { SET.mtnHeatK = 1; });
  ST.frameHooks = ST.frameHooks || [];
  if (!ST.frameHooksOn) { ST.frameHooksOn = true; const prev = E.scene.onBeforeRender;   // the per-render hooks (after the shot set the look + camera)
    E.scene.onBeforeRender = function (r, s, cam, rt) { if (prev) prev.call(this, r, s, cam, rt); for (const f of ST.frameHooks) f(cam); }; }
  ST.frameHooks.push((cam) => { const k = (HEAT[E.curLookName] ?? 0.25) * SET.mtnHeatK; ST.mtnU.uHot.value = k;
    for (const hm of ST.hotMats) hm.emissiveIntensity = hm.userData.e0 * (0.35 + 0.9 * k); });
  frontDress(E, ST, W);   // (redo14r2) the stopped lava front's glow, steam + door glow (lava14.js)

  // ---- BOULDERS (deterministic scatter in 8 variants; none on the path, the lava's gully or the crater bowl)
  const RK = {}; for (const n of ['rock_a', 'rock_b', 'rock_c', 'rock_d', 'rock_e', 'rock_f', 'rock_g', 'rock_m', 'hot_a', 'hot_b', 'stump', 'snag']) RK[n] = parts(E, 't14_mtn_rocks', n);
  for (const n of ['hot_a', 'hot_b']) for (const p of RK[n]) if (!ST.hotMats.includes(p.mat)) { p.mat.userData.e0 = p.mat.emissiveIntensity || 1; ST.hotMats.push(p.mat); }
  const lists = {}; const add = (n, L) => (lists[n] = lists[n] || []).push(L);
  // (redo14r2: a mossy boulder hung over the slope in mtn14 view 3, its underside showing) SEAT: each boulder leans part way into
  // the slope (k of the ground's tilt) and sinks until its whole footprint (8 samples round its bounding radius) is in the ground
  const FP = {}; for (const [n, ps] of Object.entries(RK)) { const bb = new THREE.Box3(); for (const p of ps) { p.geo.computeBoundingBox(); bb.union(p.geo.boundingBox); }
    FP[n] = ps.length ? { r: Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z), y0: bb.min.y, h: bb.max.y - bb.min.y } : { r: 1, y0: 0, h: 1 }; }
  const sq = new THREE.Quaternion(), sq2 = new THREE.Quaternion(), se = new THREE.Euler(), sup = v3(0, 1, 0), sn = v3();
  const seat = (n, x, z, s, ry, k = 0.6, rx = 0, rz = 0) => { const f = FP[n] || FP.rock_a, e = 0.6, gx = (mtnH(x + e, z) - mtnH(x - e, z)) / (2 * e), gz = (mtnH(x, z + e) - mtnH(x, z - e)) / (2 * e);
    const rf = f.r * s * 0.85; let yMin = 1e9;
    for (let j = 0; j < 8; j++) { const a = j / 8 * 2 * PI, dx = Math.cos(a) * rf, dz = Math.sin(a) * rf; yMin = Math.min(yMin, mtnH(x + dx, z + dz) - k * (gx * dx + gz * dz)); }
    const y = Math.min(mtnH(x, z) - 0.12 * s, yMin - f.y0 * s - 0.06 * f.h * s);
    sn.set(-gx * k, 1, -gz * k).normalize(); sq.setFromUnitVectors(sup, sn); se.set(rx, ry, rz); sq2.setFromEuler(se); sq.multiply(sq2); se.setFromQuaternion(sq, 'XYZ');
    return [x, y, z, se.y, s, 1, se.x, se.z]; };
  const slopeN = (x, z) => { const e = 0.8; return Math.hypot(mtnH(x + e, z) - mtnH(x - e, z), mtnH(x, z + e) - mtnH(x, z - e)) / (2 * e); };
  for (let i = 0; i < 1400; i++) {
    const a = H(i, 21) * 2 * PI, u = Math.pow(H(i, 22), 0.9) * 0.97 + 0.02, r = RR + 3 + u * (RB - RR - 6);
    const x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r;
    if (routeD(x, z) < 5.4 && u > 0.05) continue;                                          // the lava gully (its bed; rocks on the trench walls: review)
    if (pathD(x, z) < 3.2) continue;
    if (Math.hypot(x, z + 60) < 12) continue;                                              // the gate / TURN BACK
    let y = mtnH(x, z); const sl = slopeN(x, z), aa = Math.atan2(Math.sin(a), Math.cos(a));
    const green = u > 0.5 && Math.abs(aa) < 1.3, burned = Math.abs(dA(a, -0.55)) < 0.22 && u > 0.3;
    const pick = H(i, 23);
    let n = green ? (pick < 0.55 ? 'rock_m' : pick < 0.75 ? 'rock_a' : pick < 0.9 ? 'rock_e' : 'rock_f')
      : u < 0.35 ? (pick < 0.22 ? 'hot_a' : pick < 0.34 ? 'hot_b' : pick < 0.55 ? 'rock_d' : pick < 0.7 ? 'rock_c' : pick < 0.85 ? 'rock_b' : 'rock_g')
      : (pick < 0.2 ? 'rock_a' : pick < 0.36 ? 'rock_b' : pick < 0.5 ? 'rock_c' : pick < 0.64 ? 'rock_d' : pick < 0.76 ? 'rock_e' : pick < 0.88 ? 'rock_f' : 'rock_g');
    if (burned && H(i, 29) < 0.5) n = H(i, 30) < 0.6 ? 'stump' : 'snag';
    if (green && i > 900) continue;
    let s = (0.7 + 1.9 * H(i, 24) ** 1.6) * (u < 0.3 ? 1.5 : 1.0);
    if (n === 'stump' || n === 'snag') s = 0.9 + 0.5 * H(i, 24);
    if (sl > 1.1 && n !== 'snag') s *= 0.8;                                                // on the cliffs: smaller, wedged in
    // (review: on a terrace lip: sit down to the low side) (redo14r2: seat() = the whole footprint in the ground, leaning into the slope)
    add(n, seat(n, x, z, s, H(i, 25) * 2 * PI, n === 'stump' || n === 'snag' ? 0.25 : 0.6, (H(i, 26) - 0.5) * 0.25, (H(i, 27) - 0.5) * 0.25));
  }
  // rock falls: scree + boulders piled at the foot of a few risers
  for (let j = 0; j < 9; j++) { const a0 = 0.7 + j * 0.55 + H(j, 91) * 0.3, u0 = 0.25 + 0.5 * H(j, 92);
    for (let k = 0; k < 9; k++) { const a = a0 + (H(j * 13 + k, 93) - 0.5) * 0.06, r = RR + 3 + u0 * (RB - RR) + (H(j * 13 + k, 94) - 0.5) * 6, x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r;
      if (pathD(x, z) < 3.2) continue;
      const n = k < 4 ? 'rock_g' : (k % 2 ? 'rock_a' : 'rock_f'); add(n, seat(n, x, z, 0.9 + 1.4 * H(j * 13 + k, 96), H(j * 13 + k, 95) * 6)); } }
  // (redo14r2) HOT ROCKS beside the path where its heat zone starts ('the rocks got hotter', line 16): small cracked glowing
  // boulders on both sides from 0.2 of the way up, more of them higher up; the STEAM VENTS (see below) sit among them
  const VENTS = [];
  if (SET.path) { const cv = SET.path.curve;
    for (let i = 0; i < 70; i++) { const u = 0.2 + 0.6 * H(i, 961) ** 0.8, p = cv.getPointAt(u), tg = cv.getTangentAt(u), sd = v3(tg.z, 0, -tg.x).normalize();
      const side = H(i, 962) < 0.5 ? -1 : 1, off = 2.8 + 5.5 * H(i, 963) ** 1.4, x = p.x + sd.x * side * off, z = p.z + sd.z * side * off;
      if (pathD(x, z) < 2.6 || slopeN(x, z) > 0.9) continue;
      const n = H(i, 964) < 0.6 ? 'hot_a' : 'hot_b'; add(n, seat(n, x, z, 0.35 + 0.55 * H(i, 965) * (0.6 + 0.6 * u), H(i, 966) * 6.28)); }
    for (const [u, side, off] of [[0.255, 1, 3.6], [0.29, -1, 4.2], [0.315, 1, 5.5], [0.34, -1, 3.4], [0.37, 1, 4.4], [0.6, -1, 4.0], [0.7, 1, 3.6], [0.76, -1, 5.0], [0.82, 1, 4.2]]) {
      const p = cv.getPointAt(u), tg = cv.getTangentAt(u), sd = v3(tg.z, 0, -tg.x).normalize(), x = p.x + sd.x * side * off, z = p.z + sd.z * side * off;
      VENTS.push(v3(x, mtnH(x, z) + 0.05, z)); add('hot_b', seat('hot_b', x + 0.5, z - 0.3, 0.45, u * 17)); } }
  const RG = new THREE.Group(); RG.name = 'MtnRocks'; W.add(RG);
  for (const [n, L] of Object.entries(lists)) RG.add(scatter(E, RK[n], L, { name: 'mtn_' + n }));
  // (redo14r2) the STEAM VENTS beside the hot path: thin wisps (crater14's SET.makeWisps, made on the first render) on the lava clock,
  // shown in the path looks while the camera is within ~70 of a vent (a pure function of ST.lavaTime + the camera)
  let ventW = null;
  ST.frameHooks.push(cam => { if (!VENTS.length || !SET.makeWisps) return;
    if (!ventW) { const cg = W.getObjectByName('Crater14'), n0 = cg ? cg.children.length : 0; ventW = VENTS.map((v, i) => SET.makeWisps(7, 971 + i * 7));
      if (cg) for (const m of cg.children.slice(n0)) if (m.material) m.material.color.setHex(0xcfc6c0); }
    const on = E.curLookName === 'mpath' || E.curLookName === 'mnight', t = ST.lavaTime || 0;
    VENTS.forEach((v, i) => { const d = cam.position.distanceTo(v), k = on ? sm(75, 45, d) * (0.75 + 0.25 * (SET.mtnHeatK ?? 1)) : 0;
      ventW[i](k > 0.01 ? v : v3(0, -999, 0), 0.35, t + i * 1.7, k, { rise: 5, size: 0.8, drift: 1.4, life: 4.5, op: 0.5 }); });
    const cg = W.getObjectByName('Crater14'); if (cg) cg.updateMatrixWorld(true); });   // (placed after the renderer's matrix update: refresh them now)

  // ---- VEGETATION on the green lower slope (the town side) + the town edge
  const veg = { nt_pine_tall: [], nt_oak: [], nt_bush_round: [], nt_grass_tuft: [], nt_birch: [] };
  for (let i = 0; i < 2600; i++) {
    const a = (H(i, 51) - 0.5) * 2.7, u = 0.5 + 0.48 * Math.sqrt(H(i, 52)), r = RR + u * (RB - RR), x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r;
    if (routeD(x, z) < 6.5 || (Math.abs(dA(a, 0)) < 0.04 && u < 0.6)) continue;            // the lava gully's bed stays bare (review: was the whole trench)
    if (Math.abs(dA(a, -0.55)) < 0.3) continue;                                             // the old flow: burned
    if (pathD(x, z) < 3.5) continue;
    if (Math.hypot(x - 8.6, z + 60.5) < 9 || (Math.abs(x) < 16 && z > -70)) continue;     // the gate, the street's end
    const gch = n1(a, 29, 41) * sm(0.5, 0.8, u); if (H(i, 53) > 0.35 + gch) continue;
    const y = mtnH(x, z), sl = slopeN(x, z); if (sl > 0.9) continue;                        // not on the risers
    const p = H(i, 54);
    const kind = p < 0.32 ? 'nt_pine_tall' : p < 0.4 ? 'nt_oak' : p < 0.45 ? 'nt_birch' : p < 0.68 ? 'nt_bush_round' : 'nt_grass_tuft';
    if (kind !== 'nt_grass_tuft' && kind !== 'nt_bush_round' && Math.abs(dA(a, 0)) < 0.14 && pathD(x, z) < 11) continue;   // (review) the path's views up the slope stay open (line 16's red sky)
    const s = kind === 'nt_pine_tall' ? 0.8 + 0.7 * H(i, 55) : kind === 'nt_grass_tuft' ? 1.2 + 1.2 * H(i, 55) : 0.8 + 0.6 * H(i, 55);
    veg[kind].push([x, z, H(i, 56) * 6.28, s, y - 0.05]);
  }
  const VG = new THREE.Group(); VG.name = 'MtnVeg'; W.add(VG);
  for (const [k, L] of Object.entries(veg)) if (E.G[k] && L.length) E.inst(k, L, { parent: VG });

  // ---- THE PATH, re-laid: a dirt ribbon that hugs the ground (+0.05), worn darker in the middle, stones along its edges
  {
    const old = W.getObjectByName('Path'); if (old) old.visible = false;
    const curve = SET.path.curve, N = 900, pos = [], uvs = [], idx = [], HW = 1.45;
    const dirt = E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a7462'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 1400; k++) { const x = H(k, 801) * w, y = H(k, 802) * h, r = 1 + 5 * H(k, 803) ** 3, v = H(k, 804);
        g.fillStyle = v < 0.5 ? `rgba(60,48,40,${0.25 + 0.3 * v})` : `rgba(190,170,150,${0.2 + 0.3 * (v - 0.5)})`; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill(); }
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(70,60,50,0.55)'); gr.addColorStop(0.18, 'rgba(70,60,50,0)'); gr.addColorStop(0.4, 'rgba(50,40,32,0.18)');
      gr.addColorStop(0.6, 'rgba(50,40,32,0.18)'); gr.addColorStop(0.82, 'rgba(70,60,50,0)'); gr.addColorStop(1, 'rgba(70,60,50,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping;
    // (review: the ribbon's last metre ran over the crater lip and stood up as a vertical speckled slab in the rim shots, lines 17 /
    // mtn14 view 5): the ribbon ends where the path tops out (the highest point of its centre line, minus 1.5 units)
    let NE = N; { let yM = -1e9, iM = N; for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), y = mtnH(p.x, p.z); if (y > yM) { yM = y; iM = i; } }
      NE = Math.max(10, Math.min(N, iM - Math.round(1.5 / curve.getLength() * N))); }
    for (let i = 0; i <= N; i++) { if (i > NE) { const j = i; for (let k = 0; k <= 4; k++) { pos.push(pos[(NE * 5 + k) * 3], pos[(NE * 5 + k) * 3 + 1], pos[(NE * 5 + k) * 3 + 2]); uvs.push(k / 4, j / N * 90); } continue; } const p = curve.getPointAt(i / N), tg = curve.getTangentAt(i / N), sd = v3(tg.z, 0, -tg.x).normalize();
      const tap = 0.2 + 0.8 * sm(0, 5 / curve.getLength() * N, NE - i);   // (review) the top end tapers out (no square-cut pale board on the crest)
      for (let k = 0; k <= 4; k++) { const s = (k / 4 - 0.5) * 2, q = p.clone().addScaledVector(sd, s * HW * tap); q.y = mtnH(q.x, q.z) + 0.06 + 0.04 * (1 - s * s); pos.push(q.x, q.y, q.z); uvs.push(k / 4, i / N * 90); } }
    for (let i = 0; i < NE; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    // (review14: the ribbon's straight edges and its square foot at the street read as a pale board laid on the grass, line 15)
    // vertex alpha: the outer columns fray to 0 with a little per-row jitter, and the first ~3 units at the street fade in
    { const ca = [], L0 = curve.getLength(); for (let i = 0; i <= N; i++) { const fin = sm(0, 3 / L0 * N, i); for (let k = 0; k <= 4; k++) { const e = k === 0 || k === 4 ? 0.12 * H(i, 811 + k) : k === 2 ? 1 : 0.92; ca.push(1, 1, 1, e * fin); } }
      g.setAttribute('color', new THREE.Float32BufferAttribute(ca, 4)); }
    const pm = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: dirt, roughness: 1, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    pm.name = 'Path14'; pm.receiveShadow = true; pm.renderOrder = -1; W.add(pm);   // (review14: transparent now; drawn before the footprint decals)
    // edge stones + the posts / rope rail on the downhill side
    const L = curve.getLength(), stones = [], posts = [], ropeP = [];
    for (let d = 1.2; d < L; d += 1.1) { const u = d / L, p = curve.getPointAt(u), tg = curve.getTangentAt(u), sd = v3(tg.z, 0, -tg.x).normalize();
      for (const s of [-1, 1]) { if (H(Math.round(d * 10), s + 5) < 0.45) continue; const q = p.clone().addScaledVector(sd, s * (HW + 0.25 + 0.2 * H(Math.round(d * 10), s + 7)));
        stones.push([q.x, mtnH(q.x, q.z) - 0.05, q.z, H(Math.round(d * 10), s + 9) * 6, 0.22 + 0.22 * H(Math.round(d * 10), s + 11), 1]); } }
    for (let d = 3; d < L - 3; d += 6.5) { const u = d / L, p = curve.getPointAt(u), tg = curve.getTangentAt(u), sd = v3(tg.z, 0, -tg.x).normalize();
      const down = mtnH(p.x + sd.x * 3, p.z + sd.z * 3) < mtnH(p.x - sd.x * 3, p.z - sd.z * 3) ? 1 : -1, q = p.clone().addScaledVector(sd, down * (HW + 0.45));
      const y = mtnH(q.x, q.z); posts.push([q.x, y - 0.1, q.z, Math.atan2(tg.x, tg.z) + (H(d, 61) - 0.5) * 0.3, 1, 1, (H(d, 62) - 0.5) * 0.12, (H(d, 63) - 0.5) * 0.12]); ropeP.push(v3(q.x, y - 0.1 + 0.95, q.z)); }
    RG.add(scatter(E, RK.rock_e, stones, { name: 'pathStones' }));
    RG.add(scatter(E, parts(E, 't14_mtn_sign', 'post'), posts, { name: 'pathPosts', shadow: true }));
    // the rope: catenary spans between neighbouring posts on the same side (skip spans that jump across the path)
    const rp = [], ri = []; let base = 0;
    for (let i = 0; i + 1 < ropeP.length; i++) { const A = ropeP[i], B = ropeP[i + 1]; if (A.distanceTo(B) > 8.5) continue;
      const seg = 8, ring = 5, r0 = 0.03, c = new THREE.CatmullRomCurve3(Array.from({ length: seg + 1 }, (_, k) => { const f = k / seg; return A.clone().lerp(B, f).add(v3(0, -0.28 * 4 * f * (1 - f), 0)); }));
      const tg = new THREE.TubeGeometry(c, seg, r0, ring, false), P = tg.attributes.position;
      for (let k = 0; k < P.count; k++) rp.push(P.getX(k), P.getY(k), P.getZ(k));
      const I = tg.index.array; for (let k = 0; k < I.length; k++) ri.push(I[k] + base); base += P.count; tg.dispose(); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setIndex(ri); rg.computeVertexNormals();
    const rope = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0x8a7048, roughness: 0.95 })); rope.name = 'PathRope'; W.add(rope);
    // the two warning signs up the path (beside it, on the uphill side, facing down the path)
    const sideSign = (u, node, off) => { const p = curve.getPointAt(u), tg = curve.getTangentAt(u), sd = v3(tg.z, 0, -tg.x).normalize();
      const up = mtnH(p.x + sd.x * 3, p.z + sd.z * 3) > mtnH(p.x - sd.x * 3, p.z - sd.z * 3) ? 1 : -1, q = p.clone().addScaledVector(sd, up * off);
      const gS = new THREE.Group(); for (const { geo, mat } of parts(E, 't14_mtn_sign', node)) { const mm = new THREE.Mesh(geo, mat); mm.castShadow = mm.receiveShadow = true; gS.add(mm); }
      gS.position.set(q.x, mtnH(q.x, q.z) - 0.05, q.z); gS.rotation.y = Math.atan2(-tg.x, -tg.z) + up * 0.5; W.add(gS); return gS; };
    SET.signHot = sideSign(0.38, 'sign_hot', HW + 1.1); SET.signDanger = sideSign(0.7, 'sign_danger', HW + 1.0);
  }

  // ---- TURN BACK: the GLB sign in world14's group (same place, same turn; the old box board + sticks hidden)
  if (SET.turnBack) { for (const c of SET.turnBack.children) c.visible = false;
    for (const { geo, mat } of parts(E, 't14_mtn_sign', 'sign_turnback')) { const mm = new THREE.Mesh(geo, mat); mm.castShadow = mm.receiveShadow = true; mm.name = 'TurnBack14'; SET.turnBack.add(mm); }
    SET.turnBack.position.y = mtnH(SET.turnBack.position.x, SET.turnBack.position.z); }
  return W;
}
