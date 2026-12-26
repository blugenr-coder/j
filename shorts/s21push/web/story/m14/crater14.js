// s14 "Never Climb the Mountain" - THE SUMMIT CRATER (web/story/m14/crater14.js). Volcano redo (REDO_PLAN V2; audit rows
// 5.5-6.9 / 54-57 / 127.5-129 "crater rim: identical flat-shaded faceted boulders, orange polyhedron shards", 55.0 / 55.5 / 60.5).
//   - THE BROKEN RIM: ~40 layered crags (t14_mtn_rocks crag_a / b / c: 4-6 stepped strata tiers) round the rim, leaning out,
//     with gaps at the lava's notch (south), where the path tops out (MAP.Rim, a 0.55) and over Mia's ledge (a -0.5).
//   - THE INNER WALL: ~300 boulders in 6 variants (rock_a / b / d / f / c + scree) on the bowl's terraces; HOT rocks crusted at
//     the pool's edge (their cracks glow with the shot's heat, mountain14's SET.mtnHeat).
//   - STEAM / SMOKE WISPS rising off the pool (billow puffs from t14_mtn_lava, lit orange from below, soft and fading):
//     a pure function of the lava clock (lava14 onLavaT).
// (world14's dice on the rim / inner wall are removed by mountain14.) Mia's ledge GLB is fitted in erupt14 (SET.edge).
import { parts, scatter } from './mountain14.js';
import { onLavaT } from './lava14.js';

export function crater14(E, ST, W) {
  const { THREE, PI, v3, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b), MC = MAP.Mtn, RR = 20, RP = 15, LAVA_Y = 131;
  const mtnH = SET.slopeY;
  const dA = (a, a0) => { const d = a - a0; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
  const keepOut = (a, w = 1) => dA(a, 0) < 0.17 * w || dA(a, 0.55) < 0.17 * w || dA(a, -0.5) < 0.22 * w;
  const G = new THREE.Group(); G.name = 'Crater14'; W.add(G);
  // ---- the rim crags
  const CR = { crag_a: [], crag_b: [], crag_c: [] }, names = Object.keys(CR); const BASE = { rock_g: [], rock_b: [], rock_d: [] };
  for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI + (H(i, 701) - 0.5) * 0.12; if (keepOut(a)) continue;
    const r = RR + 0.6 + 1.8 * H(i, 702), x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r, s = 1.5 + 0.9 * H(i, 703);
    // lean outward (away from the pool): rotate about the tangent
    // (review: the crags read as repeated pancake stacks / cairns in a row (lines 1 / 17 / 39): the variant by hash, squat or tall,
    // sunk to different depths so they read as outcrops coming out of the rim, scree + boulders piled at their feet)
    const sy = 0.8 + 0.45 * H(i, 705), sink = 0.5 + 1.3 * H(i, 706);   // (squat < 0.8 read as flat plates in front of the dragons)
    CR[names[i % 3]].push([x, mtnH(x, z) - sink, z, a + (H(i, 704) - 0.5) * 1.2, s, sy,   // (the variant order kept: the dragons' rim shots were framed on it)
      0.12 * Math.cos(a), 0]);
    for (let k = 0; k < 3; k++) { const aa = a + (H(i * 7 + k, 709) - 0.5) * 0.16, rr = r + (H(i * 7 + k, 710) - 0.3) * 3.2, bx = MC.x + Math.sin(aa) * rr, bz = MC.z + Math.cos(aa) * rr, bs = 0.4 + 0.8 * H(i * 7 + k, 711);
      BASE[k === 0 ? 'rock_g' : k === 1 ? 'rock_b' : 'rock_d'].push([bx, mtnH(bx, bz) - 0.2 * bs, bz, H(i * 7 + k, 712) * 6.28, bs, 0.7 + 0.4 * H(i * 7 + k, 713), (H(i * 7 + k, 714) - 0.5) * 0.4, (H(i * 7 + k, 715) - 0.5) * 0.4]); } }
  for (const n of names) G.add(scatter(E, parts(E, 't14_mtn_rocks', n), CR[n], { name: 'rim_' + n }));
  for (const [n, v] of Object.entries(BASE)) if (v.length) G.add(scatter(E, parts(E, 't14_mtn_rocks', n), v, { name: 'rimbase_' + n }));
  // ---- the inner wall boulders (between the pool and the rim), hot rocks crusted at the pool's edge
  const L = {}; const add = (n, v) => (L[n] = L[n] || []).push(v);
  for (let i = 0; i < 1500; i++) { const a = H(i, 711) * 2 * PI, f = H(i, 712), r = RP + 0.2 + f * (RR - RP + 0.3);
    if (keepOut(a, f < 0.3 ? 0.8 : 1.1)) continue;
    const x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r, p = H(i, 713);
    const n = f < 0.22 ? (p < 0.6 ? 'hot_a' : 'hot_b') : p < 0.25 ? 'rock_a' : p < 0.45 ? 'rock_d' : p < 0.6 ? 'rock_f' : p < 0.75 ? 'rock_b' : p < 0.88 ? 'rock_c' : 'rock_g';
    const s = (0.45 + 1.0 * H(i, 714) ** 1.5) * (f < 0.22 ? 0.9 : 1.0);
    add(n, [x, Math.max(mtnH(x, z), LAVA_Y - 0.3) - 0.15 * s, z, H(i, 715) * 2 * PI, s, 0.8 + 0.3 * H(i, 716), (H(i, 717) - 0.5) * 0.4, (H(i, 718) - 0.5) * 0.4]);
    if (Object.values(L).reduce((t, l) => t + l.length, 0) > 300) break; }
  for (const [n, v] of Object.entries(L)) G.add(scatter(E, parts(E, 't14_mtn_rocks', n), v, { name: 'wall_' + n }));

  // ---- steam / smoke wisps off the pool (and off the stopped flow: SET.wisps for the eruption code)
  const PZ = ['puff_a', 'puff_b', 'puff_c'].map(n => parts(E, 't14_mtn_lava', n)[0]).filter(Boolean);
  const wispMat = new THREE.MeshStandardMaterial({ color: 0x8a7c7a, roughness: 1, transparent: true, opacity: 0.5, depthWrite: false, emissive: 0x000000 });
  wispMat.onBeforeCompile = sh => { sh.uniforms.uLitK = { value: 1 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = normal.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.9, 0.3, 0.08) * smoothstep(0.2, -0.8, vY) * 0.9;')
      .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\n{ vec3 vd = normalize(vViewPosition); float fr = abs(dot(normalize(vNormal), vd)); diffuseColor.a *= smoothstep(0.05, 0.6, fr); }'); };
  wispMat.customProgramCacheKey = () => 'wisp14';
  const mkWisps = (n, seedK) => { const out = []; for (let i = 0; i < n; i++) { const pz = PZ[i % PZ.length]; const m = new THREE.Mesh(pz.geo, wispMat.clone()); m.material.onBeforeCompile = wispMat.onBeforeCompile; m.material.customProgramCacheKey = wispMat.customProgramCacheKey;
    m.renderOrder = 4; m.frustumCulled = false; G.add(m); out.push({ m, ph: H(i, seedK), a: H(i, seedK + 1) * 2 * PI, r: H(i, seedK + 2), sp: 0.6 + 0.8 * H(i, seedK + 3), s: 0.7 + 0.8 * H(i, seedK + 4) }); } return out; };
  const W1 = mkWisps(16, 731);
  // wisps(list, centre, radius, t, k, o): rise ~14 over each one's ~6 s life, swell, drift with the wind (+x), fade in / out
  const place = (list, c, rad, t, k = 1, o = {}) => { for (const w of list) { const life = (o.life || 6) / w.sp, u = (((t / life) + w.ph) % 1 + 1) % 1;
    const rr = rad * Math.sqrt(w.r); w.m.visible = k > 0.01;
    w.m.position.set(c.x + Math.sin(w.a) * rr + u * (o.drift ?? 6), c.y + u * (o.rise || 14) * w.sp, c.z + Math.cos(w.a) * rr + u * 1.5);
    const s = w.s * (o.size || 1.6) * (0.5 + 1.6 * u); w.m.scale.set(s, s * 0.8, s); w.m.rotation.y = w.a + u;
    w.m.material.opacity = (o.op ?? 0.42) * k * Math.min(1, u / 0.15) * (1 - u) ** 1.2; } };
  SET.craterWisps = (t, k = 1) => place(W1, v3(MC.x, LAVA_Y + 0.5, MC.z), RP - 2, t, k);
  SET.makeWisps = (n, seed) => { const l = mkWisps(n, seed); return (c, rad, t, k, o) => place(l, c, rad, t, k, o); };
  onLavaT(t => SET.craterWisps(t, 1));
  // the steady SMOKE PLUME over the crater (SET.plume(t, k), world14's sprite loop): now modelled billows rising ~70 off the
  // pool, lit orange underneath, drifting downwind; k > 1 (the eruption) = bigger, denser. world14's sprites are kept off.
  const W2 = mkWisps(12, 741), plume0 = SET.plume;
  SET.plume = (t, k = 1) => { if (plume0) plume0(t, 0);
    place(W2, v3(MC.x, LAVA_Y + 3, MC.z - 2), 6, t, Math.min(1, k), { rise: 45 * (0.8 + 0.2 * k), size: 5.5 * (0.8 + 0.3 * k), drift: 26, life: 14, op: 0.55 }); };
  SET.plume(0, 1);
  return G;
}
