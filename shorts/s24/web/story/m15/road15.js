// s15 "Never Stop Running" - THE LAND (web/story/m15/road15.js). DESIGN part. buildLand(E, ST) builds:
//   TERRAIN   one sheared grid (rows along z every 1.25 u, columns at offsets d from the road centre: 0.9 u near the road
//             growing to ~45 u at +-700), heights = motion15 ground(x, z) (the road profile + crown inside the corridor, rolling
//             meadows and hills outside). No flat plane anywhere, no second ground mesh (no z-fighting).
//   SHADER    MeshStandardMaterial + onBeforeCompile: photo grass (textures/grass_col.jpg, world-space UV) on the meadows, the
//             DIRT ROAD (red-brown packed earth: two fbm tones, pebbles, wheel ruts on the houses' wheel lines (world15 lanes), grass
//             tufts down the middle of each lane)
//             with a FRAYED edge (noise), red DUST settled on the grass along the verges (the planted truth: the town's own dust).
//   SCENERY   instanced library models (E.inst): oaks / birches / pines in clumps and tree lines on the hills, round bushes,
//             flower bushes, grass tufts by the verges, shore rocks, picket-fence runs + a farm gate, a lone well, stone markers.
//             Nothing on the road corridor (|d| < RW/2 + 3).
// SET.land = { ground(x, z), roadAt(s, x) }; E.setGround(ground) so E.inst / place / gy() sit everything on the hills.
import { RW, ground, roadAt, lateral, fbm2, uOfS, sOfU } from './motion15.js';

export function buildLand(E, ST, o = {}) {
  const { THREE, PI, v3, world, SET } = E;
  E.setGround(ground);
  const G = new THREE.Group(); G.name = 'land15'; world.add(G);
  // ---------------------------------------------------------------------------------------------------- the terrain grid
  const Z0 = o.z0 ?? -820, Z1 = o.z1 ?? 470, DZ = o.dz ?? 1.25;
  const cols = []; { let d = 0, st = 0.9; cols.push(0); while (d < 700) { d += st; cols.push(d); if (d > 13) st = Math.min(45, st * 1.085); } }
  const D = [...cols.slice(1).reverse().map(x => -x), ...cols];
  const NX = D.length, NZ = Math.round((Z1 - Z0) / DZ) + 1;
  const pos = new Float32Array(NX * NZ * 3), uv = new Float32Array(NX * NZ * 2), aD = new Float32Array(NX * NZ);
  const X = u => { const r = roadAt(sOfU(u)); return r.x - 0; };
  for (let j = 0; j < NZ; j++) {
    const z = Z0 + j * DZ, xc = roadAt(sOfU(-z)).x;   // the road centre on this row (u ~ -z)
    for (let i = 0; i < NX; i++) { const x = xc + D[i], k = j * NX + i; pos[3 * k] = x; pos[3 * k + 1] = ground(x, z); pos[3 * k + 2] = z;
      uv[2 * k] = x / 7; uv[2 * k + 1] = z / 7; aD[k] = Math.abs(D[i]) < 60 ? lateral(x, z).d : D[i]; }
  }
  const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let q = 0;
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('aD', new THREE.BufferAttribute(aD, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const gt = E.tex(new URL('../../../textures/grass_col.jpg', import.meta.url).href, 1, 1);
  const at = E.tex(new URL('../../../textures/asphalt_col.jpg', import.meta.url).href, 1, 1);
  // review15_0: a DIRT detail map for the road (it read as a flat smooth beige plane at the lens): the #13 dirt recipe (clods with a
  // lit top + a shadow, crumbs, pebbles, root threads) + the town's shoe scuffs; near-white multiplier, seeded (deterministic)
  const dirtT = E.canvasTex(512, 512, (g, w, h) => { let sd = 515; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { const x = r() * w, y = r() * h, s = 1 + r() * 5, l = 150 + r() * 105; g.fillStyle = `rgba(${l | 0},${(l * 0.93) | 0},${(l * 0.84) | 0},${0.35 + r() * 0.5})`; g.fillRect(x, y, s, s * (0.6 + r() * 0.6)); }
    for (let k = 0; k < 160; k++) { const x = r() * w, y = r() * h, a = r() * PI, l = 8 + r() * 5;   // shoe scuffs (heel + sole, in pairs)
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgba(110,85,66,${0.16 + r() * 0.16})`;
      g.beginPath(); g.ellipse(0, 0, l * 0.5, l * 0.22, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(l * 0.75, 0, l * 0.3, l * 0.2, 0, 0, 2 * PI); g.fill(); g.restore(); }
    for (let k = 0; k < 220; k++) { const x = r() * w, y = r() * h, s = 4 + r() * 12; g.fillStyle = `rgba(90,70,55,${0.25 + r() * 0.3})`; g.beginPath(); g.ellipse(x, y + s * 0.35, s, s * 0.55, 0, 0, 2 * PI); g.fill();
      g.fillStyle = `rgba(250,240,225,${0.35 + r() * 0.3})`; g.beginPath(); g.ellipse(x - s * 0.15, y - s * 0.1, s * 0.8, s * 0.45, 0, 0, 2 * PI); g.fill(); }
    for (let k = 0; k < 90; k++) { const x = r() * w, y = r() * h, s = 2 + r() * 4; g.fillStyle = `rgba(70,58,50,0.55)`; g.beginPath(); g.arc(x + s * 0.3, y + s * 0.4, s, 0, 2 * PI); g.fill();
      g.fillStyle = `rgba(${200 + r() * 55 | 0},${195 + r() * 50 | 0},${185 + r() * 50 | 0},0.92)`; g.beginPath(); g.arc(x, y, s, 0, 2 * PI); g.fill(); }   // pebbles + their shadow
    g.strokeStyle = 'rgba(80,60,45,0.35)'; g.lineWidth = 1.4; for (let k = 0; k < 40; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 22; y += (r() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); } });
  dirtT.wrapS = dirtT.wrapT = THREE.RepeatWrapping; dirtT.anisotropy = 8;
  const U = { uDust: { value: o.dust ?? 1 }, uAsph: { value: at }, uRed: { value: 0 }, uDirt: { value: dirtT } };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: gt, roughness: 0.96, name: 'Land15' });
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); ST.landU = U;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aD; varying float vD; varying vec3 vW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvD = aD; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vD; varying vec3 vW; uniform float uDust; uniform sampler2D uAsph; uniform float uRed; uniform sampler2D uDirt;
float lh(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }   // no sin(): SwiftShader's sin of large args breaks (black patches)
float ln(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lh(i), lh(i + vec2(1, 0)), f.x), mix(lh(i + vec2(0, 1)), lh(i + vec2(1, 1)), f.x), f.y); }
float lf(vec2 p) { return 0.5 * ln(p) + 0.25 * ln(p * 2.03) + 0.125 * ln(p * 4.1) + 0.0625 * ln(p * 8.3); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 w = vW.xz; float ad = abs(vD);
  // grass: two scales of the photo (breaks the tiling), a little hue variation by large noise
  vec3 g2 = texture2D(map, w / 23.0).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, g2, 0.35);
  float big = lf(w / 60.0); diffuseColor.rgb *= mix(vec3(0.86, 0.95, 0.78), vec3(1.08, 1.04, 0.86), big);
  // the dirt road: packed red-brown earth, pebbles, ruts, a grassy middle strip, frayed edges
  float edge = ${(RW / 2).toFixed(2)} + (lf(w / 3.0) - 0.5) * 2.6 + (ln(w * 1.3) - 0.5) * 0.9;
  float road = 1.0 - smoothstep(edge - 0.6, edge + 0.35, ad);
  vec3 a1 = texture2D(uAsph, w / 9.0).rgb, a2 = texture2D(uAsph, w / 2.3).rgb;
  float gr = dot(a1, vec3(0.333)) * 0.55 + dot(a2, vec3(0.333)) * 0.45;
  vec3 dirt = mix(vec3(0.52, 0.31, 0.21), vec3(0.76, 0.52, 0.36), smoothstep(0.25, 0.75, lf(w / 7.0))) * (0.66 + 0.74 * gr);
  vec3 dd1 = texture2D(uDirt, w / 2.4).rgb, dd2 = texture2D(uDirt, w / 7.5 + 0.37).rgb;   // review15_0: clods / pebbles / scuffs
  dirt *= mix(vec3(1.0), dd1 * 1.24, 0.7) * mix(vec3(1.0), dd2 * 1.24, 0.85);   // (the fine scale softer: full strength read as polka-dot coins)
  float peb = smoothstep(0.86, 0.93, ln(w * 3.1 + 7.0)) * smoothstep(0.5, 0.8, ln(w * 0.6)); dirt = mix(dirt, vec3(0.78, 0.70, 0.62) * (0.8 + 0.4 * gr), peb * 0.7);
  // wheel ruts on the houses' wheel lines (world15 HOUSES15: lane A x -3.9, lane B x +4.6, wheels +-3.92): -7.82, 0.02 / 0.68
  // (the two inner lines wear one wide band), 8.52; a darker, smoother trough with a lighter compacted lip
  float rut = 0.0, lip = 0.0; float wob = (ln(w * 0.35) - 0.5) * 0.35;
  for (int k = 0; k < 3; k++) { float c = (k == 0 ? -7.82 : k == 1 ? 0.35 : 8.52) + wob, hw = k == 1 ? 0.62 : 0.34, e = abs(vD - c);
    rut = max(rut, 1.0 - smoothstep(hw - 0.12, hw + 0.22, e)); lip = max(lip, smoothstep(hw - 0.05, hw + 0.25, e) * (1.0 - smoothstep(hw + 0.3, hw + 0.7, e))); }
  dirt *= 1.0 - 0.3 * rut * (0.7 + 0.3 * ln(w * 0.7)); dirt *= 1.0 + 0.08 * lip;
  float mid = (1.0 - smoothstep(0.4, 1.1, min(abs(vD + 3.9), abs(vD - 4.6)) + (ln(w * 0.9) - 0.5) * 1.2)) * smoothstep(0.42, 0.66, lf(w / 11.0)) * 0.8;   // grass tufts down the middle of each lane (between a house's wheels)
  dirt = mix(dirt, diffuseColor.rgb * vec3(0.95, 0.9, 0.8), mid * 0.75);
  // red dust settled on the verges (fades out over ~9 u from the road edge)
  float dust = (1.0 - smoothstep(edge, edge + 9.0 + 4.0 * lf(w / 5.0), ad)) * uDust * 0.55;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 0.86, 0.72) + vec3(0.06, 0.0, -0.02), dust);
  diffuseColor.rgb = mix(diffuseColor.rgb, dirt, road);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.25, 0.8, 0.7), uRed);
}`);
  };
  mat.customProgramCacheKey = () => 'land15';
  const land = new THREE.Mesh(g, mat); land.receiveShadow = true; land.name = 'Land15'; G.add(land);
  // ---------------------------------------------------------------------------------------------------- the scenery
  const H = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const has = n => !!E.G[n];
  const keep = (x, z, r) => Math.abs(lateral(x, z).d) > RW / 2 + 3 + r;
  const lists = {}; const add = (n, e) => { if (!has(n)) return; (lists[n] = lists[n] || []).push(e); };
  const uA = o.u0 ?? -420, uB = o.u1 ?? 720;
  // tree clumps: placed on a jittered grid in road coordinates, density from noise (woods and open meadows), thinner near the road
  for (let u = uA; u < uB; u += 9) for (let side = -1; side <= 1; side += 2) for (let r = 0; r < 14; r++) {
    const hh = H(u * 0.37 + r * 3.1, side * 5.3 + r), dd = side * (RW / 2 + 9 + r * r * 2.2 + hh * 12);
    const rr = roadAt(sOfU(u + (H(u, r + side) - 0.5) * 8), dd); const x = rr.x, z = rr.z;
    const dens = fbm2(x / 70 + 11, z / 70 - 4, 3), near = Math.abs(dd) < 30 ? 0.42 : 0;
    if (H(x * 0.13, z * 0.17) > (dens - 0.18 - near) * 1.9) continue;
    if (!keep(x, z, 2.2)) continue;
    const kk = H(x, z), s = 0.9 + 0.7 * H(z, x);
    const nm = kk < 0.42 ? 'nt_oak' : kk < 0.62 ? 'nt_oak2' : kk < 0.8 ? 'nt_pine_tall' : 'nt_birch';
    add(nm, [x, z, H(x + 1, z) * 6.28, s * (Math.abs(dd) > 120 ? 1.35 : 1)]);
    if (H(x + 3, z) < 0.5) { const bx = x + (H(x, 1) - 0.5) * 6, bz = z + (H(z, 2) - 0.5) * 6; if (keep(bx, bz, 1)) add('nt_bush_round', [bx, bz, H(bx, bz) * 6, 0.8 + 0.7 * H(bz, bx)]); }
  }
  // the verges: grass tufts, flower bushes, rocks, every few metres just off the road edge
  for (let u = uA; u < uB; u += 1.7) for (let side = -1; side <= 1; side += 2) {
    const h = H(u, side), dd = side * (RW / 2 + 1.4 + h * 7), rr = roadAt(sOfU(u), dd);
    if (H(u * 3, side) < 0.75) add('nt_grass_tuft', [rr.x, rr.z, h * 6.28, 0.8 + 0.8 * H(side, u)]);
    if (H(u * 5, side + 2) < 0.12) add('nt_bush_flower', [rr.x + side * 2, rr.z, h * 6, 0.7 + 0.5 * h]);
    if (H(u * 7, side + 4) < 0.05) add('nt_rocks_shore', [rr.x + side * 3, rr.z, h * 6, 0.5 + 0.6 * h]);
    if (H(u * 11, side + 5) < 0.06) add('nt_mushrooms', [rr.x + side * 1.5, rr.z, h * 6, 1]);
  }
  for (const [n, l] of Object.entries(lists)) { const big = /oak|pine|birch/.test(n); const m = E.inst(n, l, { shadow: big }); m.name = 'land15_' + n; G.add(m); }
  // fence runs (picket fence along a farm field on the flat before the hill), on the ground
  const fence = (u0, u1, side) => { if (!has('st_picket_fence')) return; const l = [];
    for (let u = u0; u < u1; u += 2.0) { const a = roadAt(sOfU(u), side * (RW / 2 + 4.5)), b = roadAt(sOfU(u + 2.0), side * (RW / 2 + 4.5));
      l.push([(a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(b.x - a.x, b.z - a.z) + PI / 2, 1]); }
    const m = E.inst('st_picket_fence', l, { shadow: true }); m.name = 'land15_fence'; G.add(m); };
  for (const [a, b, sd] of o.fences || [[60, 110, 1], [150, 200, -1], [200, 236, 1], [-120, -60, -1]]) fence(a, b, sd);
  SET.land = { ground, roadAt, group: G, U };
  return SET.land;
}
