// s13 "Don't Blink" - THE GROUND + THE DIG SITE (web/story/m13/ground13.js). Sets part.
// ONE heightfield for the whole outdoor world (the town, the woods, the path, the clearing, the hole, the tunnel trench), so
// there is no seam, no set hole and no z-fighting. Two materials on the same vertices (geometry groups): DIRT (the hole, the
// heaps, the path, the trench, under the trees) and GRASS (the town lawns, the forest floor). Vertex colours carry the hue.
//   SET.depth13(x, z)   the ground height at (x, z) (feet: p.y = SET.depth13(p.x, p.z)); also E.setGround (lamp pools, E.gy)
//   SET.L13             the layout (HC hole centre, TW tower, R(th) the rim, PATH(u), the trench / tunnel numbers)
// The hole (as the design prototype, docs/ASSETS.md 3.1): rim R(th) ~13, terraces y -2 / -4, floor -6, a ramp south, 7 spoil
// heaps; gold glints (instanced nuggets); the guards' cart + the sack pile (north rim), lantern posts round the rim (practical
// lights), ladders down the terraces, loose shovels / planks / buckets of dirt (static dressing).
export function ground13(E, ST, U) {
  const { THREE, v3, PI, world, SET } = E;
  const { M, mesh, merge, sm, rnd, dirtTex } = U;
  const H = (a, b) => E.hash(a, b);
  const HC = v3(0, 0, -150), TW = v3(17.5, 0, -150);
  const Rh = th => 13 + 1.1 * Math.sin(3 * th + 1) + 0.6 * Math.sin(5 * th + 2.4);
  const heaps = [[-17, 8, 3.2, 4.5], [-15, -11, 2.6, 4], [-4, -18, 2.4, 4.2], [8, -17.5, 1.8, 3.5], [-20, -1, 2.0, 3.6], [13, 14.5, 1.6, 3.2], [-10, 16, 1.8, 3.4]];
  // the PATH from the woods edge (0, 0, -45) to the ramp top (0, 0, -136.5): x = 3.5 sin(u * 2.4 PI), z = -45 - 91.5 u
  const PATH = u => v3(3.5 * Math.sin(u * 2.4 * PI), 0, -45 - 91.5 * u);
  const pathX = z => { const u = (-45 - z) / 91.5; return 3.5 * Math.sin(Math.max(-0.2, Math.min(1.1, u)) * 2.4 * PI); };
  // the TUNNEL (tunnel13.js builds it): the trench cut x TX0..TX1 (|z - TZ| < TW2), the ramp from TX1 (y 0) down to the portal
  // at TXP (y TFLOOR), the covered part TX0..TXP (a cap at ground level), then underground west to the chamber.
  const TZ = HC.z, TW2 = 1.3, TX0 = 31, TXP = 34.5, TX1 = 42, TFLOOR = -3.4;
  const L13 = SET.L13 = { HC, TW, Rh, heaps, PATH, pathX, TZ, TW2, TX0, TXP, TX1, TFLOOR, STREET: { x0: -4, x1: 4, z0: 46, z1: -42 } };
  const inCut = (x, z) => x > TX0 + 1e-6 && x < TX1 - 1e-6 && Math.abs(z - TZ) < TW2 - 1e-6;
  const hole = (x, z) => { const dx = x - HC.x, dz = z - HC.z, th = Math.atan2(dx, dz), r = Math.hypot(dx, dz), q = r / Rh(th);
    if (q > 1.6) { let y = 0; for (const [hx, hz, hh, hr] of heaps) { const d2 = (dx - hx) ** 2 + (dz - hz) ** 2; if (d2 < hr * hr * 9) y += hh * Math.exp(-d2 / (hr * hr)); } return y; }
    let y = -(2 * sm(1.0, 0.9, q) + 2 * sm(0.74, 0.65, q) + 2 * sm(0.5, 0.43, q));
    y += 0.12 * Math.sin(x * 1.3 + z * 0.7) * sm(1.05, 0.95, q);
    const ramp = sm(0.32, 0.18, Math.abs(Math.atan2(Math.sin(th), Math.cos(th))));
    if (ramp > 0 && q < 1.05) y = y * (1 - ramp) + ramp * (-6 * sm(1.02, 0.42, q));
    for (const [hx, hz, hh, hr] of heaps) { const d = Math.hypot(dx - hx, dz - hz); y += hh * Math.exp(-(d * d) / (hr * hr)) * sm(0.95, 1.05, q); }
    return y; };
  // gentle forest-floor undulation away from the town, the path, the hole and the tunnel (feet stay on it: depth13 includes it)
  const roll = (x, z) => { if (z > -48) return 0; const dT = (x > 10 && x < TX1 + 3) ? Math.abs(z - TZ) : 99;
    const k = sm(-48, -60, z) * sm(3.2, 7, Math.abs(x - pathX(z))) * sm(30, 36, Math.hypot(x - HC.x, z - HC.z)) * sm(4, 9, dT);
    return k * (0.35 * Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.09 + 0.4) + 0.18 * Math.sin(x * 0.27 + z * 0.21)); };
  const trench = (x, z) => { const ramp = Math.min(1, Math.max(0, (TX1 - x) / (TX1 - TXP))); return TFLOOR * (ramp * ramp * (3 - 2 * ramp)); };
  const depth = SET.depth13 = (x, z) => { if (inCut(x, z)) return trench(x, z); return hole(x, z) + roll(x, z); };
  E.setGround(depth);
  // ------------------------------------------------------------------------------------------------ the grid (non-uniform)
  const axis = (lo, hi, stepAt, exact) => { const a = []; for (let u = lo; u < hi; ) { a.push(u); u += stepAt(u); } a.push(hi); for (const e of exact) if (!a.some(v => Math.abs(v - e) < 1e-6)) a.push(e); a.sort((p, q) => p - q);
    return a.filter((v, i) => i === 0 || v - a[i - 1] > 0.05 || exact.some(e => Math.abs(v - e) < 1e-6)); };
  const xs = axis(-180, 180, u => (u > HC.x - 26 && u < HC.x + 44) ? 0.45 : Math.abs(u) < 60 ? 1.2 : Math.abs(u) < 100 ? 3 : 6, [TX0, TX1]);
  const zs = axis(-340, 80, u => (u > HC.z - 26 && u < HC.z + 26) ? 0.45 : (u > -140 && u < -40) ? 1.2 : (u > -40 && u < 60) ? 1.6 : 6, [TZ - TW2, TZ + TW2]);
  const NX = xs.length, NZ = zs.length, pos = new Float32Array(NX * NZ * 3), col = new Float32Array(NX * NZ * 3), uvs = new Float32Array(NX * NZ * 2), dirtW = new Float32Array(NX * NZ);
  const dirt = [new THREE.Color(0x8a6040), new THREE.Color(0x6e4a2e), new THREE.Color(0x9a7048)], deep = new THREE.Color(0x5a3c26);
  // review13_0: the forest floor +15 % (the woods' grass beyond the lanterns read near-black: luma 54-59 on the wide sheet views)
  const forest = new THREE.Color(0x728c56), moss = new THREE.Color(0x889e5a), litter = new THREE.Color(0x9c8460), lawn = new THREE.Color(0x7a9a56), lawn2 = new THREE.Color(0x6a8a4a), pathC = new THREE.Color(0x8a7050);
  const c = new THREE.Color(), g2 = new THREE.Color();
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = xs[i], z = zs[j], y = depth(x, z), k = j * NX + i; pos.set([x, y, z], k * 3); uvs.set([x / 3.2, -z / 3.2], k * 2);
    const dx = x - HC.x, dz = z - HC.z, th = Math.atan2(dx, dz), q = Math.hypot(dx, dz) / Rh(th);
    const heap = heaps.reduce((m, [hx, hz, hh, hr]) => Math.max(m, Math.exp(-((dx - hx) ** 2 + (dz - hz) ** 2) / (hr * hr * 1.4))), 0);
    const pth = (z < -40 && z > -142) ? sm(3.0, 2.0, Math.abs(x - pathX(z)) + 0.35 * Math.sin(z * 1.7) + 0.25 * Math.sin(z * 0.6 + x)) : 0;
    const tr = (x > TX0 - 2.2 && x < TX1 + 2.5 && Math.abs(z - TZ) < TW2 + 2.2) ? sm(TW2 + 2.0, TW2 + 0.3, Math.abs(z - TZ)) * sm(TX1 + 2.4, TX1 + 0.4, x) * sm(TX0 - 2.0, TX0, x) : 0;
    const dk = Math.max(sm(1.14, 0.98, q), heap > 0.25 ? 1 : heap * 4, pth, tr), n = H(Math.round(x * 3), Math.round(z * 3));
    c.copy(dirt[Math.floor(n * 3) % 3]).lerp(deep, sm(-1, -6, y) * 0.55);
    if (pth > 0 && q > 1.1) c.lerp(pathC, 0.5);
    const town = sm(-36, -46, z);   // 0 in town, 1 in the woods
    g2.copy(lawn).lerp(lawn2, H(Math.round(x * 0.4), Math.round(z * 0.4) + 3)).lerp(forest.clone().lerp(moss, H(Math.round(x * 0.5), Math.round(z * 0.5) + 7)).lerp(litter, 0.3 * H(Math.round(x * 0.9) + 5, Math.round(z * 0.9))), town);
    c.lerp(g2, 1 - dk); col.set([c.r, c.g, c.b], k * 3); dirtW[k] = dk; }
  const idxD = [], idxG = [];
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, cc = a + NX, d = cc + 1;
    const mx = (xs[i] + xs[i + 1]) / 2, mz = (zs[j] + zs[j + 1]) / 2; if (inCut(mx, mz)) continue;   // the trench is its own mesh (tunnel13)
    const w = (dirtW[a] + dirtW[b] + dirtW[cc] + dirtW[d]) / 4; (w > 0.5 ? idxD : idxG).push(a, cc, b, b, cc, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('dw', new THREE.BufferAttribute(dirtW, 1));
  geo.setIndex([...idxD, ...idxG]); geo.computeVertexNormals();
  const dirtT = ST.dirtT13 = dirtTex(5); const grassT = E.tex('../textures/grass_col.jpg', 1, 1);
  const dirtM = ST.dirtM13 = M(0xffffff, { map: dirtT, vertexColors: true, roughness: 1 });
  const grassM = ST.grassM13 = M(0xd8e0c8, { map: grassT, vertexColors: true, roughness: 1 });
  // review13_0: ONE ground material that blends the dirt and grass textures per pixel by the dirt weight (the old per-quad
  // material switch drew a saw-tooth staircase along every dirt / grass edge: the path, the hole rim, the trench). The edge is
  // broken up by the two textures' own brightness so it reads as an organic border, not the grid.
  const groundM = ST.groundM13 = M(0xffffff, { map: dirtT, vertexColors: true, roughness: 1 });
  groundM.onBeforeCompile = sh => { sh.uniforms.grassMap = { value: grassT }; sh.uniforms.grassTint = { value: new THREE.Color(0xe2eacc) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float dw;\nvarying float vDw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDw = dw;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grassMap;\nuniform vec3 grassTint;\nvarying float vDw;')
      .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 sD = texture2D( map, vMapUv ); vec4 sG = texture2D( grassMap, vMapUv ) * vec4( grassTint, 1.0 );
  float nz = dot( sG.rgb, vec3( 0.6 ) ) - 0.3 + ( dot( sD.rgb, vec3( 0.33 ) ) - 0.6 ) * 0.5;
  float wD = smoothstep( 0.38, 0.62, vDw + nz * 0.55 );
  diffuseColor *= mix( sG, sD, wD );
#endif`); };
  groundM.customProgramCacheKey = () => 'ground13blend';
  const ground = new THREE.Mesh(geo, groundM); ground.receiveShadow = true; ground.name = 'Ground13'; world.add(ground); ST.ground13 = ground;
  // the far backdrop ring (the sky shows above; the ring is a dark tree line at the fog distance)
  // ------------------------------------------------------------------------------------------------ gold glints in the dirt
  { const n = 300, im = new THREE.InstancedMesh(SET.props13.nuggetGeo, ST.goldM, n), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), s = v3(1, 1, 1); let cnt = 0;
    for (let k = 0; k < 1200 && cnt < n; k++) { const a = H(k, 1) * 2 * PI, r = 3 + H(k, 2) * 19, x = HC.x + Math.sin(a) * r, z = HC.z + Math.cos(a) * r, y = depth(x, z);
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.34) continue;            // not on the ramp
      if (y > -1.5 && r < 12.5) continue; if (r > 12.5 && y < 0.6) continue;           // in the hole (terraces / floor) or up on a heap
      q.setFromEuler(new THREE.Euler(H(k, 3) * 6, H(k, 4) * 6, 0)); s.setScalar(0.7 + H(k, 5) * 0.8); mm.compose(v3(x, y + 0.03, z), q, s); im.setMatrixAt(cnt++, mm); }
    im.count = cnt; im.name = 'GoldGlints13'; world.add(im); ST.goldGlints = im; }
  // ------------------------------------------------------------------------------------------------ dressing round the hole
  const P = SET.props13, MAP = SET.MAP;
  const at = (dx, dz) => v3(HC.x + dx, depth(HC.x + dx, HC.z + dz), HC.z + dz);
  // the guards' cart (north rim, on the heap side) + the sack pile beside it (12 sacks, two rows + a top row)
  MAP.Cart = at(2.5, -18.5); const cart = E.place('t12_cart', MAP.Cart, 0.2, 1.15);
  // review13_0: #12's market cart carried apples / pumpkins: the guards' gold cart carries sacks of gold instead (produce hidden,
  // three open sacks standing on the cart bed, their bases on the bed top found by a ray)
  { cart.traverse(n => { if (n.isMesh && /apple|pumpkin|stem|^sack$/i.test(n.material.name)) n.visible = false; }); cart.updateMatrixWorld(true);
    const rc = new THREE.Raycaster(), cb = new THREE.Box3().setFromObject(cart), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    const spots = [[-0.32, -0.25, 0.4], [0.3, 0.05, 2.1], [-0.1, 0.38, 4.0]].map(([u, w, ry]) => { const lp = v3(u, 0, w).applyQuaternion(cart.quaternion), x = MAP.Cart.x + lp.x, z = MAP.Cart.z + lp.z;
      rc.set(v3(x, cb.max.y + 2, z), v3(0, -1, 0)); const h = rc.intersectObject(cart, true).find(i => i.object.visible); return [v3(x, h ? h.point.y : cb.max.y - 0.3, z), ry]; });
    for (const [geo, mat] of P.sackGeos) { const im = new THREE.InstancedMesh(geo, mat, spots.length);
      spots.forEach(([p, ry], i) => { q.setFromEuler(new THREE.Euler(0, ry, 0)); m4.compose(p.clone().add(v3(0, 1.03 * 0.62, 0)), q, v3(0.62, 0.62, 0.62)); im.setMatrixAt(i, m4); });
      im.castShadow = true; im.name = 'CartSacks13'; world.add(im); }
    MAP.CartBed = spots[0][0].clone(); }
  { const sg = P.sackGeos, list = []; const pile = [];
    for (let k = 0; k < 12; k++) { const row = k < 5 ? 0 : k < 9 ? 1 : 2, i = row === 0 ? k : row === 1 ? k - 5 : k - 9;
      const dx = -5.2 + i * 0.95 + row * 0.47 + (H(k, 9) - 0.5) * 0.15, dz = -17.0 - row * 0.05 + (row === 1 ? -0.75 : row === 2 ? -0.35 : 0);
      const p = at(dx, dz); p.y += row === 0 ? 0 : row === 1 ? 0.0 : 0.62; if (row === 1) p.y = depth(HC.x + dx, HC.z + dz);
      pile.push([p, H(k, 11) * 6, row === 2 ? 0.25 : (H(k, 12) - 0.5) * 0.12]); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = v3(1.1, 1.1, 1.1);
    for (const [geo, mat] of sg) { const im = new THREE.InstancedMesh(geo, mat, pile.length); pile.forEach(([p, ry, tilt], i) => { q.setFromEuler(new THREE.Euler(tilt, ry, 0)); m4.compose(p.clone().add(v3(0, 1.03 * 1.1, 0)), q, s); im.setMatrixAt(i, m4); });
      im.castShadow = true; im.receiveShadow = true; im.name = 'SackPile13'; world.add(im); }
    MAP.SackPile = at(-3.3, -17.4); }
  // lantern posts round the rim (the light the diggers work by) + their practical lights; two hung over the floor on poles
  MAP.RimPosts = [];
  for (const [x, z] of [[-11, -9], [-13, 6], [9, -12], [6, 13.5], [-3, 15], [-14.5, -2.5], [2.5, -15]]) { const p = at(x * 1.08, z * 1.08); MAP.RimPosts.push(p);
    SET.lantern(p, Math.atan2(-x, -z), 1.2); SET.prac13(p.clone().add(v3(0, 3.0, 0)), { I: 14, d: 22, tag: 'rim' }); }
  for (const [x, z, y] of [[-2, 2, -3.0], [4, -4, -3.0]]) SET.prac13(v3(HC.x + x, y, HC.z + z), { I: 12, d: 20, tag: 'floor' });
  // wooden ladders leaning on the terrace walls (two rails + round rungs, the plank wood), foot on the lower terrace, top 0.8 over the edge
  { const pm = ST.mats.beamM, list = [];
    for (const [th, q0] of [[-1.75, 1.0], [-2.5, 0.76], [2.35, 1.0], [-1.15, 0.52]]) {
      const pt = q => { const r = Rh(th) * q, p = v3(HC.x + Math.sin(th) * r, 0, HC.z + Math.cos(th) * r); p.y = depth(p.x, p.z); return p; };
      const top = pt(q0 - 0.01), bot = pt(q0 - 0.135); top.y += 0.75;
      const up = top.clone().sub(bot), L = up.length(); up.normalize(); const side = v3(Math.cos(th), 0, -Math.sin(th));
      for (const s of [-1, 1]) list.push([U.beamGeo(bot.clone().addScaledVector(side, s * 0.32), top.clone().addScaledVector(side, s * 0.32), 0.09, 0.12), pm]);
      for (let y = 0.35; y < L - 0.1; y += 0.42) { const c = bot.clone().addScaledVector(up, y), g = new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), side)); g.translate(c.x, c.y, c.z); list.push([g, pm]); } }
    merge(list, world, { name: 'Ladders13' }); }
  // static dressing: shovels stuck upright in the heaps / leaning, plank walkways on the terraces, dirt buckets
  const shovelStatic = (base, up, front) => { const g = new THREE.Group(); for (const [geo, m] of P.shovelParts) mesh(geo, m, g);
    const y = up.clone().normalize(), z = front.clone().addScaledVector(y, -front.dot(y)).normalize(), x = v3().crossVectors(y, z);
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); g.position.copy(base); world.add(g); return g; };
  ST.shovelStatic13 = shovelStatic;
  for (let k = 0; k < 7; k++) { const [hx, hz, hh] = heaps[k], p = at(hx + 0.6, hz - 0.4); p.y -= 0.35; shovelStatic(p, v3(0.18 * Math.sin(k * 2), 1, 0.15 * Math.cos(k)), v3(Math.sin(k), 0, Math.cos(k))); }
  { const pm = ST.mats.plankM, list = [];
    for (let k = 0; k < 9; k++) { const th = 0.9 + k * 0.55, q = k % 2 ? 0.81 : 0.57; if (Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) < 0.4) continue;
      const r = Rh(th) * q, x = HC.x + Math.sin(th) * r, z = HC.z + Math.cos(th) * r, y = depth(x, z);
      const b = new THREE.BoxGeometry(0.42, 0.07, 2.6); b.rotateY(th + PI / 2); b.translate(x, y + 0.04, z); list.push([b, pm]);
      const b2 = new THREE.BoxGeometry(0.42, 0.07, 2.4); b2.rotateY(th + PI / 2 + 0.05); b2.translate(x + Math.sin(th) * 0.46, depth(x + Math.sin(th) * 0.46, z + Math.cos(th) * 0.46) + 0.04, z + Math.cos(th) * 0.46); list.push([b2, pm]); }
    merge(list, world, { name: 'Walkways13' }); }
  // ------------------------------------------------------------------------------------------------ MAP anchors
  MAP.Hole = HC.clone(); MAP.Tower = TW.clone(); MAP.Path = PATH; MAP.WoodsEdge = v3(0, 0, -45);
  MAP.FacesSpot = v3(-2, 0, -118); MAP.FacesSpot.y = depth(MAP.FacesSpot.x, MAP.FacesSpot.z);
  MAP.RampTop = v3(0, 0, -136.5); MAP.HoleFloor = v3(HC.x, -6, HC.z);
  // dig spots: SET.digSpots13 = [{ p, ry }] 60 places on the terraces / floor facing the wall in front (outward), clash-free
  // (>= 1.5 apart), none on the ramp or within 4 of the tower footings
  { const spots = []; const ring = (q, cnt, a0) => { for (let k = 0; k < cnt; k++) { const a = a0 + (k + 0.35 * H(k, q * 10)) / cnt * 2 * PI;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.32) continue;
      const r = Rh(a) * q, p = v3(HC.x + Math.sin(a) * r, 0, HC.z + Math.cos(a) * r); p.y = depth(p.x, p.z); spots.push({ p, ry: a + PI, q }); } };
    ring(0.81, 26, 0.2); ring(0.575, 19, 0.5); ring(0.3, 9, 0.1);
    SET.digSpots13 = spots; }
  return L13;
}
