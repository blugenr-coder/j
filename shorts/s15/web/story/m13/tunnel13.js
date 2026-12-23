// s13 "Don't Blink" - MIA'S TUNNEL (web/story/m13/tunnel13.js). Sets part.
// The mouth is in the woods east of the tower: a trench cut in the ground (x 31..42, |z - TZ| < 1.3; the ground mesh leaves the
// cut open and this file fills it) ramping down from the forest floor (x 42) to the timber portal at x 34.5 (floor -3.4), plank
// revetments and stakes on the trench walls, log steps on the ramp, bushes round it and a camouflaged PLANK LID over the deep end.
// Inside: a corridor 2.6 wide x 2.9 high (posts + cap beams + ceiling lagging every 2 units, hung lanterns) running west and
// gently down to THE CHAMBER under the tower (x 13.8..21.2, |z - TZ| < 3.5, floor -3.6, ceiling -0.6): a big ridge beam carried
// by ONE LAST POST in the middle (the others lie on the floor: she already took them out), shoring planks on the walls.
//   SET.tunnel13 = { kick(u), lid(k), mouth, portal, chamber, post, corridor(u), CEIL, FLOOR }
//     kick(u)    u 0..1: the last post is kicked out (its foot flies west, it topples flat), the ridge beam sags, dirt trickles.
//                SET.towerDrop(k) drives it (u = k / 0.12); call it yourself for the kick shot.
//     lid(k)     k 0 closed (flat over the trench, leaves on it) .. 1 swung open on its north edge (leaning back, 105 deg)
//     corridor(u) a point on the corridor floor centre line, u 0 (portal) .. 1 (chamber door)
//     MAP.TunnelMouth (the ramp top), MAP.TunnelPortal, MAP.Chamber, MAP.LastPost
export function tunnel13(E, ST, U) {
  const { THREE, v3, PI, world, SET } = E;
  const { M, mesh, merge, beamGeo, logGeo, sm, clamp01, puffTex } = U;
  const H = (a, b) => E.hash(a, b);
  const L = SET.L13, MAP = SET.MAP, depth = SET.depth13;
  const { TZ, TW2, TX0, TXP, TX1, TFLOOR } = L;
  // review13_0: the trench floor and the cap over the covered part are the visible ground in the cut: their tint now matches the
  // ground's dirt vertex colour round the mouth (they were lighter / darker and showed as flat rectangles)
  const dirtM = M(0x8c6444, { map: ST.dirtT13, roughness: 1 }), dirtDk = M(0x86603f, { map: ST.dirtT13, roughness: 1 });
  const beamM = ST.mats.beamM, plankM = ST.mats.plankM;
  const barkT = E.tex('../textures/t12_bark_col.png', 1, 1), logM = M(0x9a8068, { map: barkT, roughness: 0.92 });
  const CX0 = 21.2, CX1 = 13.8, CZ = 3.5, CF = -3.6, CC = -0.6;   // the chamber
  const ceilAt = x => TFLOOR + 2.9 - 0.0 * x, floorAt = x => x >= TXP ? TFLOOR : TFLOOR + (CF - TFLOOR) * clamp01((TXP - x) / (TXP - CX0));
  const parts = [];
  // ------------------------------------------------------------------------------------------------ the trench (fills the ground cut)
  { const nx = 44, fl = x => depth(x, TZ);   // the ground function in the cut IS the trench floor
    const pos = [], uv = [], idx = [];
    // floor strip (x TX0..TX1, z -TW2..TW2) + two side walls (floor -> 0) + the east end (nothing: the ramp meets the ground at TX1)
    const quadStrip = (fn, nu, nv) => { const b = pos.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(p.u, p.v); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j, c = a + nv + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); } };
    quadStrip((u, v) => { const x = TXP + (TX1 - TXP) * u, z = TZ - TW2 + 2 * TW2 * v; return { x, y: fl(x), z, u: x / 3.2, v: -z / 3.2 }; }, nx, 4);
    for (const s of [-1, 1]) quadStrip((u, v) => { const x = TXP + (TX1 - TXP) * u, z = TZ + s * TW2, y = fl(x) * (1 - v); return { x: x, y, z, u: x / 2.2, v: y / 2.2 }; }, nx, 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, dirtM.clone()); m.material.side = THREE.DoubleSide; m.receiveShadow = true; m.name = 'Trench13'; world.add(m); }
  // the cap over the covered part (x TX0..TXP): a slab of ground at y 0 (forest-floor dirt on top), its underside is the corridor ceiling
  { const g = new THREE.BoxGeometry(TXP - TX0, 0.5, 2 * TW2); g.translate((TX0 + TXP) / 2, -0.25 + 0.015, TZ); parts.push([g, dirtDk]); }
  // the portal: two log posts + a lintel, a plank headwall from the lintel to the ground, a sill log
  { const x = TXP + 0.05; for (const s of [-1, 1]) parts.push([logGeo(v3(x, TFLOOR - 0.1, TZ + s * 1.05), v3(x, 0.25, TZ + s * 1.05), 0.2, 0.18, 8), logM]);
    parts.push([logGeo(v3(x, -0.75, TZ - 1.45), v3(x, -0.75, TZ + 1.45), 0.22, 0.2, 8), logM]);
    for (let y = -0.55; y < 0.05; y += 0.3) { const b = new THREE.BoxGeometry(0.08, 0.28, 2.6); b.translate(x + 0.12, y, TZ); parts.push([b, plankM]); }
    parts.push([logGeo(v3(x + 0.1, TFLOOR + 0.05, TZ - 1.2), v3(x + 0.1, TFLOOR + 0.05, TZ + 1.2), 0.12, 0.12, 6), logM]); }
  // trench revetment: boards on both walls held by stakes, log steps on the ramp
  for (const s of [-1, 1]) for (let x = TXP + 0.4; x < TX1 - 0.6; x += 1.15) { const y0 = depth(x + 0.5, TZ); if (y0 > -0.4) continue;
    for (let y = y0 + 0.1; y < -0.1; y += 0.32) { const b = new THREE.BoxGeometry(1.1, 0.28, 0.07); b.rotateY((H(x, y) - 0.5) * 0.03); b.translate(x + 0.55, y + 0.14, TZ + s * (TW2 - 0.05)); parts.push([b, plankM]); }
    parts.push([beamGeo(v3(x + 0.05, y0 - 0.1, TZ + s * (TW2 - 0.12)), v3(x + 0.05, 0.25, TZ + s * (TW2 - 0.1)), 0.1, 0.1), beamM]); }
  for (let x = TX1 - 0.9; x > TXP + 0.6; x -= 0.85) { const y = depth(x, TZ); parts.push([logGeo(v3(x, y + 0.08, TZ - 1.1), v3(x, y + 0.08, TZ + 1.1), 0.1, 0.1, 6), logM]); }
  // ------------------------------------------------------------------------------------------------ the corridor (inside faces)
  const box = (x0, x1, z0, z1, f0, f1, c0, c1, mat) => {   // a sloped room box from x0 (floor f0, ceiling c0) to x1 (floor f1, ceiling c1); inside faces only
    const g = new THREE.BufferGeometry(), P = [], UV = [];
    // review13_0: floor / ceiling are mapped by x / z (they were mapped by x + z / y: y is constant on them, so the dirt texture
    // smeared into long streaks that read as wooden planks); the walls by x + z / y
    const quad = (a, b, c, d, su, sv, flat) => { for (const p of [a, b, c, a, c, d]) { P.push(p.x, p.y, p.z); UV.push(flat ? p.x / su : (p.x + p.z) / su, flat ? p.z / sv : p.y / sv); } };
    const A = (x, y, z) => v3(x, y, z);
    quad(A(x0, f0, z0), A(x1, f1, z0), A(x1, f1, z1), A(x0, f0, z1), 2.4, 2.4, true);   // floor
    quad(A(x0, c0, z1), A(x1, c1, z1), A(x1, c1, z0), A(x0, c0, z0), 2.4, 2.4, true);   // ceiling
    quad(A(x0, f0, z0), A(x0, c0, z0), A(x1, c1, z0), A(x1, f1, z0), 2.2, 2.2);         // wall z0
    quad(A(x1, f1, z1), A(x1, c1, z1), A(x0, c0, z1), A(x0, f0, z1), 2.2, 2.2);         // wall z1
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.computeVertexNormals(); return [g, mat]; };
  const CW = TW2 - 0.0;
  { const sidesM = dirtM.clone(); sidesM.side = THREE.DoubleSide; parts.push(box(TXP + 0.06, CX0, TZ - CW, TZ + CW, TFLOOR, CF, TFLOOR + 2.9, CC, sidesM)); }
  // the chamber box (+ its east wall with the corridor door, its west wall)
  { const sidesM = dirtM.clone(); sidesM.side = THREE.DoubleSide; parts.push(box(CX0, CX1, TZ - CZ, TZ + CZ, CF, CF, CC, CC, sidesM));
    const wall = (x, z0, z1, y0, y1) => { const g = new THREE.PlaneGeometry(z1 - z0, y1 - y0); g.rotateY(PI / 2); g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2); return [g, sidesM]; };
    parts.push(wall(CX1, TZ - CZ, TZ + CZ, CF, CC)); parts.push(wall(CX0, TZ - CZ, TZ - CW, CF, CC)); parts.push(wall(CX0, TZ + CW, TZ + CZ, CF, CC)); parts.push(wall(CX0, TZ - CW, TZ + CW, CC - 0.25, CC)); }
  // corridor sets: two posts, a cap beam, ceiling lagging, every 2 units; boards on the walls between some sets
  for (let x = TXP - 0.8, n = 0; x > CX0 + 0.6; x -= 2.0, n++) { const f = floorAt(x), c = TFLOOR + 2.9 + (CC - (TFLOOR + 2.9)) * clamp01((TXP - x) / (TXP - CX0));
    for (const s of [-1, 1]) parts.push([logGeo(v3(x, f - 0.05, TZ + s * (CW - 0.18)), v3(x + (H(n, s) - 0.5) * 0.06, c - 0.28, TZ + s * (CW - 0.2)), 0.15, 0.14, 7), logM]);
    parts.push([logGeo(v3(x, c - 0.17, TZ - CW + 0.02), v3(x, c - 0.17, TZ + CW - 0.02), 0.16, 0.16, 7), logM]);
    for (let k = 0; k < 5; k++) { const b = new THREE.BoxGeometry(2.0, 0.07, 0.42); b.translate(x - 1.0, c - 0.05, TZ - CW + 0.3 + k * 0.5); parts.push([b, plankM]); }
    if (n % 2 === 0) for (const s of [-1, 1]) for (let y = f + 0.25; y < c - 0.6; y += 0.42) { const b = new THREE.BoxGeometry(1.8, 0.36, 0.06); b.translate(x - 1.0, y, TZ + s * (CW - 0.06)); parts.push([b, plankM]); } }
  // the chamber: the ridge beam along x on two end posts (against the walls) and THE LAST POST in the middle; shoring on the walls;
  // the posts she already took out lie on the floor along the walls
  const LPX = 17.4, LPZ = TZ + 0.0;
  { const beamY = CC - 0.22; parts.push([logGeo(v3(CX0 - 0.1, beamY, LPZ), v3(CX1 + 0.1, beamY, LPZ), 0.24, 0.24, 8), logM]);
    for (const x of [CX1 + 0.3, CX0 - 0.3]) parts.push([logGeo(v3(x, CF - 0.05, LPZ), v3(x, beamY - 0.2, LPZ), 0.2, 0.18, 8), logM]);
    for (let x = CX1 + 0.6; x < CX0 - 0.4; x += 0.48) { const b = new THREE.BoxGeometry(0.42, 0.07, 2 * CZ - 0.1); b.translate(x, CC - 0.04, TZ); parts.push([b, plankM]); }
    for (const s of [-1, 1]) for (let x = CX1 + 0.8; x < CX0 - 0.6; x += 1.6) { parts.push([logGeo(v3(x, CF, TZ + s * (CZ - 0.2)), v3(x, CC - 0.1, TZ + s * (CZ - 0.2)), 0.13, 0.12, 6), logM]);
      for (let y = CF + 0.3; y < CC - 0.4; y += 0.45) { const b = new THREE.BoxGeometry(1.5, 0.38, 0.06); b.translate(x + 0.8, y, TZ + s * (CZ - 0.06)); parts.push([b, plankM]); } }
    for (const [x, z, a] of [[15.2, TZ - 2.6, 0.08], [19.6, TZ + 2.7, -0.06], [16.4, TZ + 2.55, 0.03]]) { const p = v3(x - 1.2, CF + 0.17, z), q = v3(x + 1.2, CF + 0.17, z + a * 10); parts.push([logGeo(p, q, 0.17, 0.16, 7), logM]); } }
  merge(parts, world, { name: 'Tunnel13' });
  // THE LAST POST (its own mesh: the kick moves it). Origin at its foot.
  const post = new THREE.Group(); post.name = 'LastPost13'; const postH = (CC - 0.46) - CF;
  { const m = mesh(logGeo(v3(0, 0, 0), v3(0, postH, 0), 0.22, 0.2, 9), logM, post); const cap = mesh(new THREE.BoxGeometry(0.6, 0.12, 0.6), beamM, post); cap.position.y = postH - 0.06; const pad = mesh(new THREE.BoxGeometry(0.55, 0.1, 0.55), beamM, post); pad.position.y = 0.05; }
  post.position.set(LPX, CF, LPZ); world.add(post);
  // the hung lanterns inside (lake bt_lantern, glowing) + practical lights (the tunnel is lit only by these and the kids' lanterns)
  for (const [x, z, y] of [[TXP - 2.8, TZ + 0.75, TFLOOR + 2.25], [27.0, TZ - 0.75, -1.3], [CX0 - 1.5, TZ + 2.4, CC - 0.8], [CX1 + 1.6, TZ - 2.4, CC - 0.8]]) {
    const o = E.place('bt_lantern', v3(x, y, z), 0, 1); const b = new THREE.Box3().setFromObject(o); o.scale.setScalar(0.55 / (b.max.y - b.min.y));
    o.traverse(n => { if (n.isMesh && /glow|glass|flame|light/i.test(n.material.name)) n.material = ST.lanGlowM || n.material; });
    SET.prac13(v3(x, y + 0.25, z), { I: 7, d: 9, pri: 0.5, tag: 'tunnel' }); }
  // the bushes round the mouth (hiding it) + the camouflaged plank lid
  for (const [x, dz, s, ry] of [[TX1 + 1.2, -2.4, 1.0, 0.3], [TX1 - 2.5, 2.9, 0.9, 1.2], [TXP + 1.0, -3.0, 1.1, 2.0], [TX1 + 0.6, 2.6, 0.8, 0.7], [TXP - 0.6, 2.7, 0.85, 2.6]]) E.place('nt_bush_round', v3(x, depth(x, TZ + dz), TZ + dz), ry, s);
  // Mia's lantern on a stake at the mouth (the only light out here) + its practical light
  { const sx = L.TX1 - 1.6, sz = TZ + TW2 + 0.7, sy = depth(sx, sz), st = mesh(U.logGeo(v3(sx, sy - 0.1, sz), v3(sx + 0.05, sy + 1.25, sz), 0.07, 0.06, 6), logM, world);
    const o = E.place('bt_lantern', v3(sx + 0.05, sy + 1.25, sz), 0.4, 1); const b = new THREE.Box3().setFromObject(o); o.scale.setScalar(0.55 / (b.max.y - b.min.y));
    o.traverse(n => { if (n.isMesh && /glow|glass|flame|light/i.test(n.material.name)) n.material = ST.lanGlowM || n.material; });
    SET.prac13(v3(sx, sy + 1.6, sz), { I: 14, d: 17, tag: 'mouth' }); }
  const lid = new THREE.Group(); lid.name = 'TunnelLid13';
  { const w = 3.0, d = 3.4, lp = []; for (let i = 0; i < 7; i++) { const b = new THREE.BoxGeometry(w / 7 - 0.03, 0.09, d); b.translate(-w / 2 + (i + 0.5) * w / 7, 0.045, d / 2); lp.push([b, plankM]); }
    for (const x of [-1.0, 1.0]) { const c = new THREE.BoxGeometry(0.16, 0.08, d - 0.3); c.translate(x, 0.13, d / 2); lp.push([c, beamM]); }
    // review13_0: the underside (what the lens sees when it is open) had no framing and read as one flat board: three cross
    // cleats + a diagonal brace (a built hatch), and an iron pull ring on the free edge
    for (const z of [0.35, d / 2, d - 0.35]) { const c = new THREE.BoxGeometry(w - 0.2, 0.09, 0.2); c.translate(0, -0.045, z); lp.push([c, beamM]); }
    lp.push([U.beamGeo(v3(-w / 2 + 0.25, -0.045, 0.45), v3(w / 2 - 0.25, -0.045, d - 0.45), 0.16, 0.08), beamM]);
    { const r = new THREE.TorusGeometry(0.12, 0.022, 6, 14); r.translate(0, 0.1, d - 0.12); lp.push([r, M(0x2e2c2c, { roughness: 0.5, metalness: 0.7 })]); }
    merge(lp, lid, { name: 'LidPlanks' });
    if (SET.kit.leafClump) for (let k = 0; k < 4; k++) SET.kit.leafClump(lid, v3(-0.9 + k * 0.6, 0.25, 0.7 + (k % 2) * 1.6), 0.45, 30 + k, 4); }
  // hinge on the north edge (z = TZ - TW2 - 0.2); the lid spans z TZ - 1.5 .. TZ + 1.9 over x 35..38 (the deep end of the ramp)
  const LIDX = (TXP + 0.4 + 38) / 2; lid.position.set(LIDX + 0.4, 0.02, TZ - TW2 - 0.2); lid.scale.set(1.15, 1, 1); world.add(lid);
  // dirt trickling from the chamber ceiling when the post goes (sprites)
  const trM = new THREE.SpriteMaterial({ map: puffTex('150,120,90'), transparent: true, depthWrite: false, opacity: 0.5 });
  const trick = [...Array(10)].map(() => { const s = new THREE.Sprite(trM.clone()); s.visible = false; world.add(s); return s; });
  const T13 = SET.tunnel13 = { CEIL: CC, FLOOR: CF, post, lid };
  const ridge = null;
  T13.kick = u => { u = clamp01(u); const a = clamp01(u / 0.3), b = clamp01((u - 0.25) / 0.75);
    post.position.set(LPX - 0.9 * (1 - (1 - a) * (1 - a)) - 0.5 * b, CF + 0.22 * Math.sin(b * PI) * (1 - b), LPZ + 0.15 * b);
    post.rotation.set(0, 0, 0); post.rotateZ(0.25 * a + (PI / 2 - 0.25 - 0.06) * b * b); post.rotateX(0.1 * b);
    if (b >= 1) post.position.y = CF + 0.2;
    trick.forEach((s, i) => { const v = clamp01((u - 0.15 - H(i, 3) * 0.5) / 0.4); s.visible = v > 0 && v < 1; if (!s.visible) return;
      s.position.set(LPX + (H(i, 4) - 0.5) * 5, CC - 0.2 - v * 2.6, LPZ + (H(i, 5) - 0.5) * 4); s.scale.set(0.5 + v * 0.6, 1.2 + v, 1); s.material.opacity = 0.55 * Math.sin(v * PI); }); };
  T13.lid = k => { k = clamp01(k); lid.rotation.set(-1.83 * (k * k * (3 - 2 * k)), 0, 0); };
  T13.corridor = u => { const x = TXP - 0.3 + (CX0 - (TXP - 0.3)) * clamp01(u); return v3(x, floorAt(x), TZ); };
  MAP.TunnelMouth = v3(TX1 + 0.5, depth(TX1 + 0.5, TZ), TZ); MAP.TunnelPortal = v3(TXP + 0.5, TFLOOR, TZ); MAP.Chamber = v3((CX0 + CX1) / 2, CF, TZ); MAP.LastPost = v3(LPX, CF, LPZ);
  ST.reset13.push(() => { T13.kick(0); T13.lid(0); trick.forEach(s => s.visible = false); });
  T13.kick(0); T13.lid(0);
  return T13;
}
