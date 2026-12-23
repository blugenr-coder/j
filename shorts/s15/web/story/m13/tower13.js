// s13 "Don't Blink" - THE BELL TOWER, THE BELL, THE COLLAPSE (web/story/m13/tower13.js). Sets part.
// The tower stands on the hole's east rim at TW = SET.L13.TW (17.5, 0, -150): 4 splayed bark-log posts (0.55 thick, foot +-3,
// top +-2.1, 18.4 high) on stone footings, two tiers of X braces + rings (hewn beams), a plank platform at 11.5 with a rail and
// a ROPE HOLE, a ladder up the south face, the bell frame (yoke + headstock + iron straps) at 16.7, a shingle roof + finial, two
// hand lanterns hung under the platform (+ a practical light). THE BELL: bronze lathe (canons, shoulder band, waist, sound bow
// bands, lip) in TWO HALVES with a matching jagged crack seam (no gap at rest), an inner dark lathe, a clapper, a lever + pull rope.
//   SET.tower13                 the tower group (world)          SET.bell13  the bell's swing pivot (rotation.x = swing)
//   SET.bellRing(t, o)          ring it: swing 0.42 sin(2 PI t / 1.7) (o.amp scales it), the clapper lags, the rope follows the
//                               lever; o.waves: sound rings round the bell (default true). Pure function of t. Not called = still.
//   SET.towerDrop(k, o)         THE COLLAPSE, a pure function of rig time k (0..1; k <= 0 = intact, standing):
//       0.00-0.12  the last tunnel post is kicked out (SET.tunnel13.kick), the tower sags 0.5 and starts to lean west, dust at the footings
//       0.12-0.50  it tilts west about the west footings (accelerating) while the rim crumbles under them (dirt clods slide in)
//       0.50-0.70  it falls into the hole head first and hits (k 0.70: planks fly, a dust cloud); the BELL tears off the frame at 0.52
//       0.52-0.75  the bell falls to the hole floor, lands mouth down at 0.75 and CRACKS IN HALF (0.75-0.82: the halves fall apart)
//       0.75-1.00  everything settles; dust drifts and thins. The bell never swings again (bellRing does nothing once k > 0.52).
//     o.dust (default true). SET.towerDrop.K = { kick: 0.0, lean: 0.12, fall: 0.5, hit: 0.7, bell: 0.52, crack: 0.75 }.
//   MAP.BellRest  where the bell lands (hole floor)  MAP.TowerTop  the bell's position when standing (world)
// reset (sets.js) puts it all back every frame (intact, bell still).
export function tower13(E, ST, U) {
  const { THREE, v3, PI, world, SET } = E;
  const { M, mesh, merge, logGeo, beamGeo, sm, clamp01, stoneTex, shingleTex, puffTex, rnd } = U;
  const H = (a, b) => E.hash(a, b);
  const L = SET.L13, TW = L.TW, depth = SET.depth13, MAP = SET.MAP;
  const barkT = E.tex('../textures/t12_bark_col.png', 1, 1), barkN = E.tex('../textures/t12_bark_nrm.png', 1, 1); barkN.colorSpace = THREE.NoColorSpace;
  const logM = M(0x9a8068, { map: barkT, normalMap: barkN, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.92 });
  const beamM = ST.mats.beamM, plankM = ST.mats.plankM, ropeM = ST.mats.ropeM;
  const stoneM = M(0xb0aca6, { map: stoneTex(13), roughness: 1 }), roofM = M(0xc8b8a8, { map: shingleTex(11), roughness: 0.9 });
  const ironM = M(0x2e2c2c, { roughness: 0.5, metalness: 0.7 });
  // review13_0: the bronze read as matte grey-brown at night (metalness 0.85 mirrors the dark night sky): less metal, a warmer
  // brighter base and a little more emissive, so the bell reads as BRONZE (gold-brown with a sheen) in the lantern light
  const bronze = M(0xb4732c, { roughness: 0.3, metalness: 0.5, emissive: 0x3a1e06, emissiveIntensity: 0.45 }), bronzeIn = M(0x4a2e14, { roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide });
  const bronzeDk = M(0xa86e32, { roughness: 0.4, metalness: 0.55, emissive: 0x2a1806, emissiveIntensity: 0.4 });
  const T = new THREE.Group(); T.name = 'BellTower13'; T.position.copy(TW); world.add(T); SET.tower13 = T;
  const FT = 3.0, TP = 2.1, TH = 11.5, TOP = 18.4, YK = 16.7, BS = 1.35;
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => [v3(sx * FT, 0, sz * FT), v3(sx * TP, TOP, sz * TP)]);
  const at = (k, y) => { const [a, b] = legs[k]; return a.clone().lerp(b, y / TOP); };
  const parts = [];
  // posts (bark logs) + stone footings (bevelled blocks)
  legs.forEach(([a, b], k) => { parts.push([logGeo(a.clone().add(v3(0, 0.2, 0)), b.clone().add(v3(0, 0.5, 0)), 0.3, 0.26, 10), logM]);
    const f = new THREE.BoxGeometry(1.2, 0.6, 1.2, 1, 1, 1); f.translate(a.x, 0.12, a.z); parts.push([f, stoneM]);
    const f2 = new THREE.BoxGeometry(0.95, 0.25, 0.95); f2.translate(a.x, 0.52, a.z); parts.push([f2, stoneM]); });
  // X braces + rings (hewn beams) at two tiers, rings under the platform and at the top
  for (const [y0, y1] of [[1.0, 6.0], [6.0, 11.0]]) for (let k = 0; k < 4; k++) { const j = (k + 1) % 4;
    parts.push([beamGeo(at(k, y0), at(j, y1), 0.22, 0.2), beamM]); parts.push([beamGeo(at(j, y0), at(k, y1), 0.22, 0.2), beamM]);
    parts.push([beamGeo(at(k, y1), at(j, y1), 0.28, 0.26), beamM]); }
  for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; parts.push([beamGeo(at(k, 1.0), at(j, 1.0), 0.28, 0.26), beamM]); parts.push([beamGeo(at(k, TOP - 0.2), at(j, TOP - 0.2), 0.3, 0.3), beamM]); }
  // the platform: planks along X (0.46 wide) on two joists, a rope hole at the rope's spot, a rail round it
  const RX = 0.34, RZ = 1.55;   // the rope's x / z (tower local) where it passes the platform
  { const w = 2 * TP + 1.9, n = Math.round(w / 0.48);
    for (let i = 0; i < n; i++) { const z = -w / 2 + (i + 0.5) * w / n, tone = 0.92 + 0.16 * H(i, 7);
      const seg = (x0, x1) => { const g = new THREE.BoxGeometry(x1 - x0 - 0.03, 0.16, w / n - 0.05); g.translate((x0 + x1) / 2, TH + (H(i, 3) - 0.5) * 0.02, z); parts.push([g, plankM]); };
      if (Math.abs(z - RZ) < 0.3) { seg(-w / 2, RX - 0.28); seg(RX + 0.28, w / 2); } else seg(-w / 2, w / 2); }
    for (const x of [-TP + 0.3, TP - 0.3]) { const j = new THREE.BoxGeometry(0.3, 0.3, w); j.translate(x, TH - 0.23, 0); parts.push([j, beamM]); }
    const rh = TH + 1.15, c = w / 2 - 0.12;
    for (const [x, z] of [[-c, -c], [c, -c], [c, c], [-c, c], [0, -c], [0, c], [-c, 0], [c, 0]]) { const p = new THREE.BoxGeometry(0.14, 1.2, 0.14); p.translate(x, TH + 0.6, z); parts.push([p, beamM]); }
    for (const [a, b] of [[[-c, -c], [c, -c]], [[c, -c], [c, c]], [[c, c], [-c, c]], [[-c, c], [-c, -c]]]) { parts.push([beamGeo(v3(a[0], rh, a[1]), v3(b[0], rh, b[1]), 0.12, 0.16), beamM]); parts.push([beamGeo(v3(a[0], rh - 0.55, a[1]), v3(b[0], rh - 0.55, b[1]), 0.08, 0.08), beamM]); } }
  // the ladder up the south face (two rails + rungs) from the ground to the platform edge
  { const z0 = FT + 0.55, z1 = TP + 1.0, s = v3(1, 0, 0);
    for (const x of [-0.38, 0.38]) parts.push([beamGeo(v3(x, 0, z0), v3(x, TH + 0.9, z1), 0.1, 0.12), beamM]);
    for (let y = 0.4; y < TH; y += 0.45) { const z = z0 + (z1 - z0) * y / (TH + 0.9), g = new THREE.CylinderGeometry(0.045, 0.045, 0.82, 6); g.rotateZ(PI / 2); g.translate(0, y, z); parts.push([g, beamM]); } }
  // the bell frame: two uprights from the platform to the top ring (x +-1.5) + the yoke beam across x + iron straps
  for (const x of [-1.55, 1.55]) { const u = new THREE.BoxGeometry(0.32, TOP - TH, 0.38); u.translate(x, (TOP + TH) / 2, 0); parts.push([u, beamM]);
    const br = beamGeo(v3(x, TH + 0.2, -1.4), v3(x, YK - 0.6, -0.1), 0.18, 0.16); parts.push([br, beamM]); const br2 = beamGeo(v3(x, TH + 0.2, 1.4), v3(x, YK - 0.6, 0.1), 0.18, 0.16); parts.push([br2, beamM]); }
  parts.push([beamGeo(v3(-TP - 0.1, YK, 0), v3(TP + 0.1, YK, 0), 0.42, 0.42), beamM]);
  for (const x of [-1.2, 1.2]) { const s = new THREE.BoxGeometry(0.08, 0.5, 0.5); s.translate(x, YK, 0); parts.push([s, ironM]); }
  // the roof: a 4-sided shingle pyramid with a deep overhang, a fascia board, a ridge finial
  { const r = new THREE.ConeGeometry(TP * 2.05, 3.2, 4, 1, true); r.rotateY(PI / 4); r.translate(0, TOP + 1.6 + 0.25, 0); const uv = r.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 3); parts.push([r, roofM]);
    const under = new THREE.ConeGeometry(TP * 2.0, 3.1, 4, 1, true); under.rotateY(PI / 4); under.scale(-1, 1, 1); under.translate(0, TOP + 1.6 + 0.18, 0); parts.push([under, beamM]);
    const ri = TP * 2.05 * Math.SQRT1_2 * 2; for (const s of [-1, 1]) for (const ax of [0, 1]) { const f = new THREE.BoxGeometry(ax ? 0.12 : ri + 0.2, 0.3, ax ? ri + 0.2 : 0.12); f.translate(ax ? s * ri / 2 : 0, TOP + 0.3, ax ? 0 : s * ri / 2); parts.push([f, beamM]); }
    const fin = new THREE.CylinderGeometry(0.02, 0.12, 0.9, 6); fin.translate(0, TOP + 3.7, 0); parts.push([fin, ironM]); const ball = new THREE.SphereGeometry(0.14, 8, 6); ball.translate(0, TOP + 4.15, 0); parts.push([ball, bronzeDk]); }
  merge(parts, T, { name: 'Tower13' });
  // two hand lanterns hung from the platform joists (they light the bell from below) + the practical light
  ST.towerLanterns = [];
  for (const [x, z] of [[-1.8, 1.6], [1.8, -1.6]]) { const o = E.place('bt_lantern', v3(0, 0, 0), 0, 1); const b = new THREE.Box3().setFromObject(o); o.scale.setScalar(0.62 / (b.max.y - b.min.y));
    o.traverse(n => { if (n.isMesh && /glow|glass|flame|light/i.test(n.material.name)) n.material = ST.lanGlowM || n.material; }); o.position.set(x, TH - 1.0, z); T.add(o);
    const hk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 4), ironM); hk.position.set(x, TH - 0.6, z); T.add(hk); ST.towerLanterns.push(o); }
  ST.towerPrac = SET.prac13(TW.clone().add(v3(0, TH - 1.2, 0)), { I: 16, d: 26, tag: 'tower' });
  ST.towerPrac2 = SET.prac13(TW.clone().add(v3(-1.0, YK - 1.0, 2.6)), { I: 6, d: 9, tag: 'bell' });
  // ------------------------------------------------------------------------------------------------ THE BELL
  const piv = new THREE.Group(); piv.name = 'BellPivot13'; piv.position.set(0, YK - 0.22, 0); piv.scale.setScalar(BS); T.add(piv); SET.bell13 = piv;
  const copies = ST.bellCopies13 = [];   // bell pivots of tower copies (the bedroom window's far tower) that ring with this one
  const prof = [[0.0, 0.0], [0.38, -0.02], [0.62, -0.12], [0.76, -0.34], [0.8, -0.7], [0.84, -1.1], [0.92, -1.45], [1.08, -1.8], [1.28, -2.08], [1.42, -2.26], [1.45, -2.36], [1.36, -2.4]];
  // review13_0: the profile runs top -> bottom, which made the lathe's faces point INWARD: the outer bronze shell was back-face
  // culled and the lens saw the dark inner shell through it (the bell read flat grey-brown). Reversed: bottom -> top = outward.
  const P2 = prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), PI2 = prof.map(([r, y]) => new THREE.Vector2(Math.max(0, r - 0.11), y - 0.02)).reverse();
  const zig = y => 0.07 * Math.sin(y * 9.3) + 0.04 * Math.sin(y * 23 + 1);   // the crack's jagged seam (same on both halves)
  const seam = (g, p0) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-4) continue;
      let a = Math.atan2(x, z); if (a < 0) a += 2 * PI; const ed = [0, PI, 2 * PI].find(e => Math.abs(a - e) < 1e-3); if (ed === undefined) continue;
      const na = a + zig(y) * (ed === PI ? -1 : 1); p.setXYZ(i, r * Math.sin(na), y, r * Math.cos(na)); } g.computeVertexNormals(); return g; };
  const band = (y, r, t, p0) => { const g = new THREE.TorusGeometry(r, t, 6, 24, PI); g.rotateX(PI / 2); g.rotateY(p0 - PI / 2 + PI); g.translate(0, y, 0); return g; };
  const halves = [0, PI].map((p0, h) => { const g = new THREE.Group(); g.name = 'BellHalf' + h;
    const o = new THREE.Mesh(seam(new THREE.LatheGeometry(P2, 28, p0, PI), p0), bronze); o.castShadow = true; g.add(o);
    const i = new THREE.Mesh(seam(new THREE.LatheGeometry(PI2, 28, p0, PI), p0), bronzeIn); g.add(i);
    const bands = [[-0.3, 0.775, 0.035], [-0.42, 0.79, 0.025], [-2.0, 1.2, 0.035], [-2.12, 1.32, 0.028]].map(([y, r, t]) => { const b = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 20, PI), bronzeDk);
      b.rotation.x = PI / 2; b.rotation.z = p0 === 0 ? 0 : PI; b.rotation.order = 'XZY'; b.position.y = y; return b; });
    // torus arcs lie in their xy plane: rotate to the half's side (x >= 0 for p0 = 0, x <= 0 for p0 = PI)
    bands.forEach(b => { b.rotation.set(-PI / 2, 0, p0 === 0 ? -PI / 2 : PI / 2); g.add(b); });
    piv.add(g); return g; });
  SET.bellHalves13 = halves;
  // the canons (crown loops) + the headstock block + the lever + the clapper (on its own pivot: it lags the swing)
  { const crown = new THREE.Group(); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 6, 12), bronzeDk); c.rotation.y = k * PI / 3; c.position.y = 0.14; crown.add(c); }
    const hs = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.42), beamM); hs.position.y = 0.38; crown.add(hs);
    for (const x of [-0.55, 0.55]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.46), ironM); s.position.set(x, 0.32, 0); crown.add(s); }
    const lev = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.25), beamM); lev.position.set(RX / BS, 0.38, 0.62); crown.add(lev);
    halves[0].add(crown); ST.bellCrown = crown; }
  const clapPiv = new THREE.Group(); clapPiv.position.y = -0.25; piv.add(clapPiv);
  { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 6), ironM); rod.position.y = -0.8; clapPiv.add(rod);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), M(0x2a2420, { metalness: 0.7, roughness: 0.45 })); ball.position.y = -1.75; ball.scale.y = 1.25; clapPiv.add(ball); }
  ST.clapPiv = clapPiv;
  // the pull rope: from the lever tip straight down through the platform hole to 1.2 above the ground (re-aimed every ring frame)
  const ropeG = new THREE.CylinderGeometry(0.045, 0.045, 1, 6); ropeG.translate(0, -0.5, 0);
  const rope = mesh(ropeG, ropeM, T); rope.name = 'BellRope13';
  const ropeBot = v3(RX, 1.4, RZ);
  const aimRope = () => { piv.updateMatrix(); T.updateMatrixWorld(true); const tip = T.worldToLocal(ST.bellCrown.localToWorld(v3(RX / BS, 0.38, 1.2)));
    rope.position.copy(tip); const d = ropeBot.clone().sub(tip); rope.scale.set(1, d.length(), 1); rope.quaternion.setFromUnitVectors(v3(0, -1, 0), d.normalize()); };
  // sound waves: 3 thin additive rings expanding from the bell (alpha fades out as they grow)
  const waveM = new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const waves = [0, 1, 2].map(() => { const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 4, 48), waveM.clone()); w.rotation.x = PI / 2; w.position.set(0, YK - 1.6, 0); w.visible = false; T.add(w); return w; });
  // ------------------------------------------------------------------------------------------------ ringing
  let dropped = false;
  SET.bellRing = (t, o = {}) => { if (dropped) return; const amp = o.amp ?? 1, ph = 2 * PI * t / 1.7;
    piv.rotation.x = 0.42 * amp * Math.sin(ph); clapPiv.rotation.x = 0.22 * amp * Math.sin(ph - 0.9); for (const c of copies) c.rotation.x = piv.rotation.x;
    aimRope();
    if (o.waves ?? true) waves.forEach((w, k) => { const u = ((t / 1.7) * 2 + k / 3) % 1; w.visible = true; w.scale.setScalar(1.6 + u * 7); w.material.opacity = 0.55 * amp * (1 - u) * (1 - u); });
  };
  // ------------------------------------------------------------------------------------------------ THE COLLAPSE
  const K = { kick: 0.0, lean: 0.12, fall: 0.5, hit: 0.7, bell: 0.52, crack: 0.75 };
  const P0 = TW.clone().add(v3(-FT, 0, 0));                     // the west footings: the hinge
  const ease = x => x * x * (3 - 2 * x), eIn = x => x * x;
  // tower pose: hinge position + the tilt (rotation about +Z: +Y leans to -X = west, into the hole)
  const pose = k => { if (k <= 0) return { p: P0.clone(), th: 0 };
    let th, p = P0.clone();
    if (k < K.lean) { const u = k / K.lean; th = 0.05 * ease(u); p.y -= 0.5 * ease(u); }
    else if (k < K.fall) { const u = (k - K.lean) / (K.fall - K.lean); th = 0.05 + 0.65 * eIn(u); p.y -= 0.5 + 0.9 * ease(u); p.x -= 1.6 * ease(u); }
    else if (k < K.hit) { const u = (k - K.fall) / (K.hit - K.fall); th = 0.7 + 0.98 * eIn(u); p.y -= 1.4 + 1.3 * eIn(u); p.x -= 1.6 + 2.4 * ease(u); }
    else { const u = Math.min(1, (k - K.hit) / 0.12); th = 1.68 - 0.08 * Math.sin(u * PI) * (1 - u) ; p.y -= 2.7 + 0.15 * ease(u); p.x -= 4.0 + 0.2 * ease(u); }
    return { p, th }; };
  const _q = new THREE.Quaternion(), ZA = v3(0, 0, 1);
  const placeTower = ({ p, th }) => { _q.setFromAxisAngle(ZA, th); T.quaternion.copy(_q); T.position.copy(p).add(v3(FT, 0, 0).applyQuaternion(_q)); T.updateMatrixWorld(true); };
  // the bell's free fall: from where it tears off (k = K.bell) to the floor spot
  const bellLocal = v3(0, YK - 0.22, 0);
  const bellTear = (() => { placeTower(pose(K.bell)); const w = T.localToWorld(bellLocal.clone()); placeTower(pose(0)); return w; })();
  // review13_0: the rest spot moved from (-1.2, +5) to (+0.4, +4.5): the old one was 1 m from the west terrace wall, so the west
  // half sank into the dirt when the halves fell apart. Here the floor is flat (-6 +- 0.1) for 2.7 m round it, clear of the platform
  const rest = v3(L.HC.x + 0.4, 0, L.HC.z + 4.5); rest.y = depth(rest.x, rest.z) + 2.4 * BS - 0.08; MAP.BellRest = rest.clone(); MAP.BellRest.y -= 2.4 * BS;
  MAP.TowerTop = TW.clone().add(bellLocal);
  const bellHome = { p: piv.position.clone(), q: piv.quaternion.clone(), parent: T };
  // crumbling rim clods (between the tower and the hole) + flying planks (instanced) + dust sprites
  const clodG = new THREE.DodecahedronGeometry(0.4, 0), clodM = ST.dirtM13 ? ST.dirtM13.clone() : M(0x6e4a2e);
  clodM.vertexColors = false; clodM.color.set(0x7a5434);
  const NC = 26, clods = new THREE.InstancedMesh(clodG, clodM, NC); clods.castShadow = true; clods.frustumCulled = false; world.add(clods);
  const clodSeed = [...Array(NC)].map((_, i) => ({ x: TW.x - 3.5 - H(i, 1) * 3.5, z: TW.z + (H(i, 2) - 0.5) * 7, s: 0.5 + H(i, 3) * 1.1, k0: K.lean + H(i, 4) * 0.4 }));
  const NPL = 34, planks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.14, 2.2), plankM, NPL); planks.castShadow = true; planks.frustumCulled = false; world.add(planks);
  const plSeed = [...Array(NPL)].map((_, i) => ({ u: H(i, 11), vx: (H(i, 12) - 0.5) * 9, vy: 3 + H(i, 13) * 7, vz: (H(i, 14) - 0.5) * 9, w: (H(i, 15) - 0.5) * 14, len: 0.6 + H(i, 16) * 0.8, kd: H(i, 17) * 0.05 }));
  const dustM = new THREE.SpriteMaterial({ map: puffTex('168,138,104'), transparent: true, depthWrite: false, opacity: 0.6 });
  const ND = 40, dust = [...Array(ND)].map(() => { const s = new THREE.Sprite(dustM.clone()); s.visible = false; s.renderOrder = 7; world.add(s); return s; });
  const OFF = new THREE.Matrix4().makeTranslation(0, -600, 0), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s3 = v3(1, 1, 1);
  const hideFx = () => { for (let i = 0; i < NC; i++) clods.setMatrixAt(i, OFF); clods.instanceMatrix.needsUpdate = true; for (let i = 0; i < NPL; i++) planks.setMatrixAt(i, OFF); planks.instanceMatrix.needsUpdate = true; dust.forEach(d => d.visible = false); waves.forEach(w => w.visible = false); };
  // seconds of rig time per unit k for the ballistic bits (the acts map k over ~3.5 s; only the look of the arcs depends on it)
  const KS = 3.6, G = 14;
  let di = 0; const puff = (p, s, a) => { if (di >= ND || a <= 0.01) return; const d = dust[di++]; d.visible = true; d.position.copy(p); d.scale.setScalar(s); d.material.opacity = Math.min(0.8, a); };
  SET.towerDrop = (k, o = {}) => { hideFx(); di = 0;
    if (SET.tunnel13 && SET.tunnel13.kick) SET.tunnel13.kick(clamp01(k / K.lean));
    if (k <= 0) { placeTower(pose(0)); return; }
    const ps = pose(k); placeTower(ps); waves.forEach(w => w.visible = false);
    // the bell: attached (still) until K.bell, then free
    if (k < K.bell) { dropped = true; piv.rotation.x = 0.1 * Math.sin(k * 40) * clamp01(k / 0.2); }
    else { dropped = true; if (piv.parent !== world) world.add(piv);
      const u = clamp01((k - K.bell) / (K.crack - K.bell)), p = bellTear.clone().lerp(rest, ease(u)); p.y = bellTear.y + (rest.y - bellTear.y) * eIn(u);
      piv.position.copy(p); piv.scale.setScalar(BS); const tilt = (1 - ease(u)) * pose(K.bell).th; piv.quaternion.setFromAxisAngle(ZA, tilt); piv.rotateX(0.25 * (1 - u) * Math.sin(u * 9));
      clapPiv.rotation.x = 0; }
    // the crack: the halves fall apart about their outer lip points (half 0 is x >= 0)
    const c = clamp01((k - K.crack) / 0.07), ce = 1 - (1 - c) * (1 - c);
    halves.forEach((h, i) => { const s = i === 0 ? 1 : -1; h.position.set(0, 0, 0); h.rotation.set(0, 0, 0);
      if (c > 0) { const pv = v3(s * 1.45, -2.4, 0); h.position.copy(pv).negate().applyAxisAngle(ZA, -s * 0.45 * ce).add(pv).add(v3(s * 0.25 * ce, -0.02 * ce, 0)); h.rotation.z = -s * 0.45 * ce; h.rotation.y = s * 0.12 * ce; } });
    if (k > K.crack) clapPiv.rotation.set(0.9 * ce, 0, 0.3 * ce);
    // rim clods sliding into the hole
    clodSeed.forEach((cs, i) => { const u = clamp01((k - cs.k0) / 0.3); if (u <= 0 || u >= 1.2) return; const x = cs.x - 4.5 * ease(u), z = cs.z, y = depth(x, z) + 0.2 * cs.s;
      q4.setFromEuler(new THREE.Euler(u * 6 * cs.s, i, u * 4)); s3.setScalar(cs.s); m4.compose(v3(x, y, z), q4, s3); clods.setMatrixAt(i, m4); });
    clods.instanceMatrix.needsUpdate = true; s3.setScalar(1);
    // planks flying at the hit
    if (k > K.hit) plSeed.forEach((pl, i) => { let t = Math.max(0, (k - K.hit - pl.kd) * KS); if (t <= 0) return;
      const src = T.localToWorld(v3(0, 4 + pl.u * 13, (pl.u - 0.5) * 2));
      // review13_0: long arcs were still in the air at k 1 (frozen mid-air in the settled wreck): every flight is sped up so it
      // lands by k 0.9 at the latest
      { const g0 = depth(src.x, src.z), tl0 = (pl.vy + Math.sqrt(pl.vy * pl.vy + 2 * G * Math.max(0, src.y - g0 + 2))) / G, tmax = (0.9 - K.hit - pl.kd) * KS; t *= Math.max(1, tl0 / tmax); } let x = src.x + pl.vx * t, z = src.z + pl.vz * t, y = src.y + pl.vy * t - 0.5 * G * t * t; const gy = depth(x, z) + 0.08;
      let rot = pl.w * t, flat = false; if (y < gy) { y = gy; const tl = (pl.vy + Math.sqrt(pl.vy * pl.vy + 2 * G * Math.max(0, src.y - gy))) / G; x = src.x + pl.vx * tl; z = src.z + pl.vz * tl; rot = pl.w * tl; flat = true;
        // review13_0: a landed plank lies FLAT on the ground (it kept its tumble angle and stood on end, half buried) and never
        // inside the fallen bell's footprint (pushed out to 3.2 from the bell's rest spot)
        const bx = x - rest.x, bz = z - rest.z, br = Math.hypot(bx, bz); if (br < 3.2) { const f = 3.2 / Math.max(br, 0.01); x = rest.x + bx * f; z = rest.z + bz * f; }
        y = depth(x, z) + 0.07 + 0.037 * (i % 4); }   // staggered heights: overlapping landed planks never share a top face (no z-fighting)
      q4.setFromEuler(flat ? new THREE.Euler(0, rot, 0) : new THREE.Euler(rot * 0.3, rot, rot * 0.7)); s3.set(1, 1, pl.len); m4.compose(v3(x, y, z), q4, s3); planks.setMatrixAt(i, m4); });
    planks.instanceMatrix.needsUpdate = true; s3.setScalar(1);
    // dust: at the footings (sag / lean), along the tower where it hits, round the bell when it lands
    if (o.dust ?? true) {
      if (k < 0.55) for (let i = 0; i < 6; i++) { const u = clamp01((k - 0.02 - i * 0.02) / 0.4), a = Math.sin(u * PI) * 0.7; puff(P0.clone().add(v3(1 + H(i, 21) * 4, 0.6 + u * 2.5, (H(i, 22) - 0.5) * 7)), 2.5 + u * 5, a); }
      if (k > K.hit - 0.02) for (let i = 0; i < 18; i++) { const u = clamp01((k - K.hit + 0.02 - H(i, 31) * 0.05) / 0.3), a = (1 - u) * Math.min(1, u * 8) * 0.85;
        const s = T.localToWorld(v3((H(i, 32) - 0.5) * 6, 1 + H(i, 33) * 17, (H(i, 34) - 0.5) * 6)); s.y = Math.max(s.y, depth(s.x, s.z) + 0.5) + u * 3.5; puff(s, 4 + u * 9, a); }
      if (k > K.crack - 0.01) for (let i = 0; i < 10; i++) { const u = clamp01((k - K.crack + 0.01) / 0.25), a = (1 - u) * Math.min(1, u * 10) * 0.75, ang = i / 10 * 2 * PI;
        puff(rest.clone().add(v3(Math.sin(ang) * (1.6 + u * 3), -2.2 * BS + 0.4 + u * 1.5, Math.cos(ang) * (1.6 + u * 3))), 2.2 + u * 4.5, a); } }
  };
  SET.towerDrop.K = K;
  // ------------------------------------------------------------------------------------------------ reset every frame
  ST.reset13.push(() => { dropped = false; for (const c of copies) c.rotation.x = 0; if (piv.parent !== T) T.add(piv); piv.position.copy(bellHome.p); piv.quaternion.copy(bellHome.q); piv.scale.setScalar(BS); piv.rotation.x = 0;
    clapPiv.rotation.set(0, 0, 0); halves.forEach(h => { h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); }); placeTower(pose(0)); hideFx(); aimRope(); if (SET.tunnel13 && SET.tunnel13.kick) SET.tunnel13.kick(0); });
  placeTower(pose(0)); hideFx(); aimRope();
  return T;
}
