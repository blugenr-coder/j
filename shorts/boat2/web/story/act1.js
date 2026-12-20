// "Dad's New Boat" — act 1: lines 0-19 (the hook, the family, the night before, the morning, Picking Day up to "Daniel").
// Contract: export default (E) => ({ lines: [0, 19], shots: { i: (u, t, d, i) => {...} }, sub: { i: [sub-shots] }, events(H) {...} })
// Grammar and look: the lake (docs/FORMAT.md, docs/LAKE_STYLE.md); the cut: docs/shotlist.md act 1 (37 sub-shots, cuts on words).
// Lines (build/timing.json):
//  0 In this town, every seven years, we throw one kid into the sea.   1 That way, the sea monster leaves our boats alone.
//  2 This year, it was me.   3 And this is how I found out who really picked me.   4 Everybody here fishes. My dad too.
//  5 But last winter, his old boat hit the rocks and broke in half.   6 "We can't fix it," Dad said. "And we can't buy a new one."
//  7 The night before Picking Day, my little sister Mia climbed into my bed.   8 She's eight, and she was shaking.
//  9 "What if they pick me?" she said.   10 "Then I'll jump in for you," I said.   11 In the morning, Mom made my favorite pancakes.
//  12 But she wouldn't look at me. Not once.   13 Dad wasn't even home.
//  14 I found him down at the harbor, painting something under a big blue tarp.   15 When he saw me, he pulled the tarp down fast.
//  16 At noon, the whole town came to the dock.   17 The mayor held up a big bowl full of names.
//  18 But he didn't even put his hand in.   19 He just looked right at me. "Daniel," he said.
//
// HOW THIS FILE TALKS TO sets.js (built in parallel by the sets author):
//  * Places come from the world map of docs/shotlist.md §0.1 (pier deck y 1.6 at x -4..4, pier head x -8..8 z -38..-45, the new
//    boat at NewBoatMoor (10.6, 0, -41.5) bow -Z, podium (0, 1.6, -43.8)...). Every anchor is looked up first in SET.MAP[name]
//    (a Vector3 or [x, y, z]), then as a node of that name anywhere in the world (the GLB empties named in docs/ASSETS.md:
//    DanielSpot, MayorSpot, EdgeSpot, NewBoatMoor, PlateSpot...), and only then falls back to the shot-list number.
//  * Story props are taken from sets.js when it built them (SET.<name>, or the GLB loaded under its agreed asset name) and
//    otherwise built HERE as act-local stand-ins (code meshes in the lake manner). Every stand-in is "frame-gated": it is only
//    visible in the frames where one of this act's shots shows it, so nothing of this file can leak into acts 2-3.
//  * Lights added here are frame-gated the same way (their intensity reads 0 unless this act's shot set it this frame).
export default function act1(E) {
  const { THREE, v3, PI, S, walk, look, cam, CH, SET, wd, snap, pop, spr, clamp, lerp, ease, seg, FRAMES, warm, prac, place, G, world,
    canvasTex, planks, std, addBox, face2, CUR, tagIs, subT, rng, hash, bakePhoto, scene, tex } = E;
  const DEG = 180 / PI;
  const V = a => (a && a.isVector3) ? a.clone() : v3(a[0], a[1], a[2]);

  // ------------------------------------------------------------------------------------------------ frame gating
  // gate(o): o is drawn only in a frame where show(o) was called (E.T = this frame's time). The setter is a no-op, so nobody
  // else can switch a stand-in on by accident (the reflector's reflOnly / noRefl pass only touches E.tagged objects).
  const gate = o => { o.userData._t = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._t === E.T; }, set() {} }); return o; };
  const show = (...os) => { for (const o of os) if (o) o.userData._t = E.T; };
  const glight = L => { let v = 0, tt = -1; Object.defineProperty(L, 'intensity', { configurable: true, get: () => (tt === E.T ? v : 0), set: x => { v = x; tt = E.T; } }); return L; };
  // a cold moon / hall light for the interiors and a warm second practical (the lake had porchLight; boat2's engine does not)
  const cold = glight(new THREE.PointLight(0x9ab4ff, 0, 16, 1.4)); scene.add(cold);
  const warm2 = glight(new THREE.PointLight(0xffb468, 0, 14, 1.6)); scene.add(warm2);

  // ------------------------------------------------------------------------------------------------ anchors (world map)
  const MAP = SET.MAP || {};
  const nodeAt = n => { const o = world.getObjectByName(n); if (!o) return null; o.updateWorldMatrix(true, false); return o.getWorldPosition(v3(0, 0, 0)); };
  const anchor = (n, fb) => (MAP[n] ? V(MAP[n]) : nodeAt(n) || v3(...fb));
  const DECK = anchor('PierDeck', [0, 1.6, -20]).y;                    // the pier / pier-head deck height
  const A = {
    dan: anchor('DanielSpot', [2.2, DECK, -40.8]), mayor: anchor('MayorSpot', [0, DECK, -43.8]), edge: anchor('EdgeSpot', [5, DECK, -45]),
    boat: anchor('NewBoatMoor', [10.6, 0, -41.5]), plaque: anchor('PlaqueSpot', [2.8, DECK, -7]), banner: anchor('BannerSpot', [0, DECK, -6.5]),
    sally: anchor('SallyMoor', [-6.6, 0, -12.5]), work: anchor('QuayWork', [-2.2, DECK, -11]),
  };
  const MAYOR_Y = A.mayor.y > DECK + 0.3 ? A.mayor.y : A.mayor.y + 0.9; // MayorSpot (bt2_pier_head) is already on the podium top; the fallback is on the deck
  const PODIUM_H = 0.9; // the stand-in podium's height (the mayor stands on its top)
  const BED = FRAMES.BED || v3(300, 0, 0), KIT = FRAMES.KIT || v3(340, 0, 0);
  const BL = (x, y, z) => v3(BED.x + x, BED.y + y, BED.z + z), KL = (x, y, z) => v3(KIT.x + x, KIT.y + y, KIT.z + z);
  // the wreck: a far frame in the sea, hidden by the fog look (sets.js may register FRAMES.WRECK; else inside the sea body)
  const seaO = SET.sea && SET.sea.userData.water;
  const WRECK = FRAMES.WRECK || (seaO ? v3(seaO.center.x - Math.min(150, seaO.w * 0.35), 0, seaO.center.z - Math.min(90, seaO.d * 0.3)) : v3(-120, 0, -220));
  if (!FRAMES.WRECK) FRAMES.WRECK = WRECK;
  const WR = (x, y, z) => v3(WRECK.x + x, WRECK.y + y, WRECK.z + z);
  // heads (head centre above the feet; ENGINE.md measured heights)
  const HEAD = { dan: 1.8, mia: 1.54, mom: 2.04, dad: 2.16, mayor: 2.22, c: 2.0 };
  const head = id => { const c = CH[id]; c.g.updateMatrixWorld(true); return c.P.HeadMesh.getWorldPosition(v3(0, 0, 0)); };
  const azF = (ry, arel = 0) => ry * DEG + 180 + arel; // sub-shot yaw that sees the face of someone with heading ry (+arel toward their left)
  const H3 = (p, id, dy = 0) => [p.x, p.y + (HEAD[id] || 2) + dy, p.z];

  // ------------------------------------------------------------------------------------------------ materials / textures
  const R = rng(911);
  const woodTex = (base, seed, rx, ry) => { const t = planks(base, seed); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const noiseCanvas = (w, h, base, spots, seed) => canvasTex(w, h, (g) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (const [col, n, sz] of spots) for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = 0.25 + 0.5 * r(); g.beginPath(); g.ellipse(r() * w, r() * h, sz * (0.3 + r()), sz * (0.2 + r() * 0.6), r() * 3, 0, 2 * PI); g.fill(); } g.globalAlpha = 1; });
  const mesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const grp = (parent = world, pos = v3(0, 0, 0), ry = 0) => { const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; parent.add(g); return g; };
  const has = n => !!G[n];

  // ================================================================================================ STAND-INS (only if missing)
  // ---- the pier and the pier head (bt2_pier_seg / bt2_pier_head): deck planks, kerbs, piles with a wet band, lamps
  const PIER = has('bt2_pier_seg') ? null : (() => {
    const g = gate(grp());
    const deckMat = new THREE.MeshStandardMaterial({ map: woodTex(0x8d6b48, 5, 2, 23), roughness: 0.85 });
    const headMat = new THREE.MeshStandardMaterial({ map: woodTex(0x87664a, 9, 4, 20), roughness: 0.85 });
    const kerbMat = std(0x5e4631, { roughness: 0.9 }), pileMat = std(0x4a3a2c, { roughness: 0.9 }), wetMat = std(0x1d2a22, { roughness: 0.35 });
    mesh(new THREE.BoxGeometry(8, 0.3, 32), deckMat, g, [0, DECK - 0.15, -22]);
    mesh(new THREE.BoxGeometry(16, 0.3, 7), headMat, g, [0, DECK - 0.15, -41.5]);
    for (const x of [-3.9, 3.9]) mesh(new THREE.BoxGeometry(0.2, 0.22, 32), kerbMat, g, [x, DECK + 0.11, -22]);
    mesh(new THREE.BoxGeometry(16, 0.22, 0.2), kerbMat, g, [0, DECK + 0.11, -44.9]);
    for (const x of [-7.9]) mesh(new THREE.BoxGeometry(0.2, 0.22, 7), kerbMat, g, [x, DECK + 0.11, -41.5]);
    const pile = (x, z) => { mesh(new THREE.CylinderGeometry(0.22, 0.24, DECK + 0.1, 10), pileMat, g, [x, (DECK + 0.1) / 2 - 0.05, z]); mesh(new THREE.CylinderGeometry(0.245, 0.26, 0.9, 10), wetMat, g, [x, -0.25, z]); };
    for (let z = -6.5; z > -38; z -= 4) { pile(-3.8, z); pile(3.8, z); pile(0, z); }
    for (const x of [-7.8, -4, 0, 4, 7.8]) { pile(x, -38.3); pile(x, -44.8); }
    // the lower landing on the boat side (east face): Dad paints from it
    mesh(new THREE.BoxGeometry(1.8, 0.2, 6), headMat, g, [7.0, 0.5, -41.5]);
    for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.5, 0.18, 1.4), headMat, g, [6.4 - k * 0.42, 0.65 + k * 0.27, -38.9]);
    // dressing: crates, a rope coil (torus), cleats
    const ropeMat = new THREE.MeshStandardMaterial({ map: noiseCanvas(128, 32, '#b89a68', [['#7a6040', 60, 3]], 4), roughness: 0.9 });
    for (const [x, z] of [[3.3, -12], [-3.3, -20], [3.2, -29], [-6.8, -39.4], [7.2, -44.2]]) { const c = mesh(new THREE.TorusGeometry(0.28, 0.09, 8, 18), ropeMat, g, [x, DECK + 0.09, z], [PI / 2, 0, 0]); c.scale.z = 0.7; }
    for (const [x, z] of [[3.75, -14], [-3.75, -26], [7.85, -40], [7.85, -43]]) mesh(new THREE.BoxGeometry(0.5, 0.14, 0.18), std(0x2b2b2e, { metalness: 0.6, roughness: 0.4 }), g, [x, DECK + 0.07, z]);
    if (has('st_crates')) { place('st_crates', v3(-3.0, DECK, -9.5), 0.4, 0.5, null, { parent: g }); place('st_crates', v3(3.0, DECK, -24), -0.3, 0.45, null, { parent: g }); place('st_crates', v3(-6.6, DECK, -44), 0.2, 0.5, null, { parent: g }); }
    if (has('st_lamp_classic')) for (const [x, z, ry] of [[-3.6, -10, 0.1], [3.6, -18, -0.1], [-3.6, -26, 0.05], [3.6, -34, 0.1], [-7.6, -38.6, 0.3], [3.9, -37.4, -0.2], [-7.6, -44.6, 0], [-3.9, -37.4, 0.1]]) place('st_lamp_classic', v3(x, DECK, z), ry, 1, null, { parent: g });
    return g;
  })();

  // ---- the new boat under the blue tarp (bt2_boat_new + bt2_boat_tarp). The stand-in is a hull with a tented canvas cover; its
  //      pier-side panel (-X, the port side) hinges at the cover's shoulder: lift > 0 = propped up like a work tent (line 14),
  //      pull > 0 = yanked down tight to the waterline (line 15).
  const boatHull = (L, B, H, col, deckCol) => { // a simple planked hull, origin at the waterline, bow toward -Z
    const g = new THREE.Group(), sh = new THREE.Shape();
    sh.moveTo(0, -L / 2); sh.quadraticCurveTo(B * 0.55, -L * 0.28, B / 2, 0); sh.lineTo(B / 2, L * 0.38); sh.quadraticCurveTo(B * 0.46, L / 2, 0, L / 2);
    sh.quadraticCurveTo(-B * 0.46, L / 2, -B / 2, L * 0.38); sh.lineTo(-B / 2, 0); sh.quadraticCurveTo(-B * 0.55, -L * 0.28, 0, -L / 2);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 18 });
    geo.rotateX(-PI / 2); geo.translate(0, -0.35, 0); // top at H - 0.35 above the water
    const hm = new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, i * h / 9, w, 1.5); } c.fillStyle = 'rgba(20,18,16,0.85)'; c.fillRect(0, h * 0.84, w, h * 0.16); }), roughness: 0.5 });
    hm.map.wrapS = hm.map.wrapT = THREE.RepeatWrapping; hm.map.repeat.set(0.25, 1 / H);
    mesh(geo, hm, g); mesh(new THREE.BoxGeometry(B * 0.86, 0.06, L * 0.8), std(deckCol, { roughness: 0.8 }), g, [0, H - 0.36, 0.1]);
    return g;
  };
  const tentGeo = (L, W, Hr, side) => { // one half of the tented cover (side -1 = port), a bent plane with soft folds
    const nx = 24, ny = 8, geo = new THREE.PlaneGeometry(1, 1, nx, ny), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, z = (u - 0.5) * L, taper = 1 - Math.pow(Math.abs(u - 0.5) * 2, 3) * 0.55;
      const ang = v * PI / 2, x = side * Math.sin(ang) * W / 2 * taper, y = 0.25 + Math.cos(ang) * (Hr - 0.25) * (0.75 + 0.25 * taper);
      const fold = 0.06 * Math.sin(u * 37 + side) * Math.sin(v * PI) + 0.03 * Math.sin(u * 91) * v;
      p.setXYZ(i, x + side * fold, y + fold * 0.5, z);
    }
    geo.computeVertexNormals(); return geo;
  };
  const BOAT = has('bt2_boat_new') ? null : (() => {
    const g = gate(grp(world, A.boat, 0));
    g.add(boatHull(9, 3, 1.4, '#1f4a3a', 0x8a6a48));
    const mast = mesh(new THREE.CylinderGeometry(0.09, 0.11, 7.5, 10), std(0x7a5a3a), g, [0, 4.4, -1.2]); mast.castShadow = true;
    const tarpTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#3d5a80'; c.fillRect(0, 0, w, h); const r = rng(3);
      for (let i = 0; i < 1400; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; c.fillRect(r() * w, r() * h, 2, 2); }
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(160,190,220,0.12)'; c.fillRect(0, r() * h, w, 6 + r() * 10); }
      c.fillStyle = 'rgba(20,30,50,0.35)'; c.fillRect(0, h - 18, w, 18); c.fillStyle = '#c9a84a'; for (let x = 10; x < w; x += 32) { c.beginPath(); c.arc(x, h - 9, 3, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(245,242,230,0.8)'; for (let i = 0; i < 5; i++) { const x = 80 + r() * 90; c.fillRect(x, h - 26 - r() * 30, 3, 30); } });
    tarpTex.wrapS = tarpTex.wrapT = THREE.RepeatWrapping; tarpTex.repeat.set(3, 1);
    const tm = new THREE.MeshStandardMaterial({ map: tarpTex, roughness: 0.85, side: THREE.DoubleSide });
    const starb = mesh(tentGeo(9.4, 3.3, 2.5, 1), tm, g); // the sea side (+X), always down
    const piv = new THREE.Group(); piv.position.set(0, 2.15, 0); g.add(piv); // the pier-side panel hinges here
    const port = mesh(tentGeo(9.4, 3.3, 2.5, -1), tm, piv); port.position.y = -2.15;
    for (let k = 0; k < 6; k++) { const z = -3.6 + k * 1.45; mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 4), std(0xcdb88a), g, [1.75, 0.6, z], [0, 0, 0.12]); }
    g.userData = { ...g.userData, piv, set(lift, pull) { piv.rotation.z = -lift * 1.05 + pull * 0.12; port.scale.set(1, 1, 1 - pull * 0.02); } };
    return g;
  })();
  // the real boat + tarp from sets.js (morph targets Lift / PullDown on the tarp: docs/ASSETS.md 4.2)
  const tarpMorphs = []; world.traverse(n => { if (n.isMesh && n.morphTargetDictionary && n.morphTargetDictionary.PullDown !== undefined) tarpMorphs.push(n); });
  const tarpSet = (lift, pull) => {
    if (BOAT) { show(BOAT); BOAT.userData.set(lift, pull); return; }
    for (const m of tarpMorphs) { const d = m.morphTargetDictionary; m.frustumCulled = false; if (d.Lift !== undefined) m.morphTargetInfluences[d.Lift] = lift; if (d.PullDown !== undefined) m.morphTargetInfluences[d.PullDown] = pull; }
  };

  // ---- the mayor's podium (bt2_podium), the glass bowl of names (bt2_name_bowl)
  const PODIUM = has('bt2_podium') ? null : (() => {
    const g = gate(grp(world, v3(A.mayor.x, MAYOR_Y - PODIUM_H, A.mayor.z), 0));
    const crate = new THREE.MeshStandardMaterial({ map: woodTex(0x9a7650, 13, 1, 2), roughness: 0.85 });
    mesh(new THREE.BoxGeometry(1.7, PODIUM_H - 0.08, 1.2), crate, g, [0, (PODIUM_H - 0.08) / 2, 0]);
    mesh(new THREE.BoxGeometry(1.9, 0.08, 1.4), new THREE.MeshStandardMaterial({ map: woodTex(0x7a5a3c, 17, 1, 1.5), roughness: 0.8 }), g, [0, PODIUM_H - 0.04, 0]);
    const cloth = new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#1f3d2c'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < w; x += 9) c.fillRect(x, 0, 3, h); c.fillStyle = '#c9a23c'; c.fillRect(0, h - 8, w, 8); }), roughness: 0.9 });
    mesh(new THREE.BoxGeometry(1.75, 0.6, 0.04), cloth, g, [0, PODIUM_H - 0.38, 0.62]);
    const brass = std(0xc9a040, { metalness: 0.8, roughness: 0.3 });
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), brass, g, [0, PODIUM_H + 0.85, 0.66], [0, 0, PI / 2]);
    for (const x of [-0.78, 0.78]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8), brass, g, [x, PODIUM_H + 0.42, 0.66]);
    return g;
  })();
  const BOWL = SET.bowl || (() => {
    const g = new THREE.Group(); world.add(g); gate(g);
    if (has('bt2_name_bowl')) { place('bt2_name_bowl', v3(0, 0, 0), 0, 1, null, { parent: g }); return g; }
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff2f4, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, side: THREE.DoubleSide, clearcoat: 1, depthWrite: false });
    const sph = new THREE.SphereGeometry(0.48, 32, 20, 0, 2 * PI, 0.55, PI - 0.55); mesh(sph, glass, g, [0, 0.42, 0], [0, 0, 0], false);
    mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 32), new THREE.MeshPhysicalMaterial({ color: 0xeaf8fa, roughness: 0.02, transparent: true, opacity: 0.55, clearcoat: 1 }), g, [0, 0.83, 0], [PI / 2, 0, 0], false);
    mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 24), glass, g, [0, 0.0, 0], [0, 0, 0], false);
    const names = ['TOM', 'LILY', 'MIA', 'SAM', 'JACK', 'EMMA', 'ROSE', 'BEN', 'ZOE', 'MAX', 'ANNA', 'LEO'];
    const slipT = names.map(n => canvasTex(64, 32, (c, w, h) => { c.fillStyle = '#f2ead6'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, h / 2, w, 1); c.fillStyle = '#5a5248'; c.font = '600 15px Cap'; c.textAlign = 'center'; c.fillText(n, w / 2, h * 0.68); }));
    const r = rng(77);
    for (let k = 0; k < 70; k++) {
      const a = r() * 2 * PI, rad = Math.sqrt(r()) * 0.34, y = 0.12 + r() * 0.5 * (1 - rad * 0.9), m = new THREE.MeshStandardMaterial({ map: slipT[k % slipT.length], roughness: 0.9, side: THREE.DoubleSide });
      const s = mesh(new THREE.PlaneGeometry(0.16, 0.08), m, g, [Math.cos(a) * rad, y, Math.sin(a) * rad], [r() * 3, r() * 3, r() * 3], false);
      if (y > 0.5) s.position.y = 0.5 + r() * 0.08;
    }
    return g;
  })();

  // ---- banner + bunting (fs_banner_pole, fs_lantern_string): "PICKING DAY" on two poles, flag strings at the pier head
  const bannerTex = (l2) => canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,90,50,${0.03 + r() * 0.05})`; c.fillRect(r() * w, r() * h, 3, 2); }
    c.strokeStyle = '#8a2a20'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#8a2a20'; c.textAlign = 'center'; c.font = `900 ${l2 ? 70 : 92}px Cap`; c.fillText('PICKING DAY', w / 2, l2 ? 86 : 112);
    if (l2) { c.fillStyle = '#2a3a4a'; c.font = '800 34px Cap'; c.fillText(l2, w / 2, 132); } });
  const mkBanner = (pos, ry, l2) => {
    const g = gate(grp(world, pos, ry)), pole = std(0x6a4a30, { roughness: 0.8 });
    for (const x of [-2.4, 2.4]) { mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.2, 10), pole, g, [x, 2.6, 0]); mesh(new THREE.SphereGeometry(0.13, 10, 8), std(0xc9a040, { metalness: 0.7, roughness: 0.3 }), g, [x, 5.25, 0]); }
    const cloth = new THREE.PlaneGeometry(4.6, 1.44, 24, 4), cp = cloth.attributes.position; cloth.userData.base = Float32Array.from(cp.array);
    const m = mesh(cloth, new THREE.MeshStandardMaterial({ map: bannerTex(l2), roughness: 0.9, side: THREE.DoubleSide }), g, [0, 4.15, 0]);
    g.userData.cloth = m; return g;
  };
  const flutter = (b, t, k = 1) => { const geo = b.userData.cloth.geometry, p = geo.attributes.position, B = geo.userData.base;
    for (let i = 0; i < p.count; i++) { const x = B[i * 3], y = B[i * 3 + 1]; p.setZ(i, k * (0.06 * Math.sin(x * 2.1 + t * 3.1) + 0.03 * Math.sin(x * 5 - t * 4.3 + y * 2)) * (1 - Math.abs(x) / 2.5)); } p.needsUpdate = true; geo.computeVertexNormals(); };
  const BANNER = mkBanner(A.banner, 0, null), BANNER7 = mkBanner(SET.danHouse ? SET.danHouse.position.clone().add(v3(-3.4, 0, -11.6)) : v3(4.6, 0, 1.4), PI - 0.35, 'TOMORROW  ·  NOON');
  const bunting = (a, b, sag, n, seed) => {
    const g = gate(grp()), r = rng(seed), cols = [0xb8352a, 0xe8c25a, 0x2f6a8a, 0xf2ead6, 0x3f7a4a], line = [];
    for (let k = 0; k <= n; k++) { const u = k / n, p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u); line.push(p); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 40, 0.015, 4), std(0x3a3028), g, [0, 0, 0], [0, 0, 0], false);
    for (let k = 1; k < n; k++) { const tri = new THREE.BufferGeometry().setFromPoints([v3(-0.16, 0, 0), v3(0.16, 0, 0), v3(0, -0.36, 0)]); tri.computeVertexNormals();
      const f = mesh(tri, new THREE.MeshStandardMaterial({ color: cols[Math.floor(r() * cols.length)], side: THREE.DoubleSide, roughness: 0.9 }), g, line[k].toArray(), [0.1 * (r() - 0.5), Math.atan2(b.x - a.x, b.z - a.z) + PI / 2, 0], false); }
    return g;
  };
  const BUNT = [bunting(v3(-7.6, DECK + 4.3, -38.6), v3(7.6, DECK + 4.3, -38.6), 0.9, 30, 3), bunting(v3(-7.6, DECK + 4.3, -44.6), v3(7.6, DECK + 4.3, -44.6), 0.8, 30, 4),
    bunting(v3(-7.6, DECK + 4.3, -38.6), v3(-7.6, DECK + 4.3, -44.6), 0.5, 12, 5), bunting(v3(-3.6, DECK + 4.3, -10), v3(3.6, DECK + 4.3, -18), 0.9, 22, 6)];

  // ---- the memorial plaque (fs_warning_sign re-texted): every seven years, a name; this year's row still blank
  const PLAQUE = (() => {
    const g = gate(grp(world, A.plaque, 0)), post = std(0x5a4230, { roughness: 0.9 });
    mesh(new THREE.BoxGeometry(0.22, 2.2, 0.22), post, g, [0, 1.1, -0.08]);
    const tx = canvasTex(400, 520, (c, w, h) => {
      const r = rng(21); c.fillStyle = '#6b4a2e'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(${40 + r() * 40},${25 + r() * 20},10,0.35)`; c.fillRect(0, i * h / 9, w, 3); for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(30,18,8,0.18)'; c.fillRect(r() * w, i * h / 9 + r() * h / 9, 20 + r() * 60, 1.5); } }
      c.strokeStyle = '#3a2614'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
      c.textAlign = 'center'; c.fillStyle = '#e9dcbc'; c.font = '900 50px Cap'; c.fillText('PICKING DAY', w / 2, 78);
      c.fillStyle = '#cbb991'; c.fillRect(60, 96, w - 120, 4);
      const rows = [['1983', 'TOM'], ['1990', 'LILY'], ['1997', 'SAM'], ['2004', 'JACK'], ['2011', 'EMMA'], ['2018', 'ROSE'], ['2025', '']];
      rows.forEach(([y, n], k) => { const yy = 150 + k * 52; c.font = '800 34px Cap'; c.fillStyle = '#efe4c8'; c.textAlign = 'left'; c.fillText(y, 64, yy); c.textAlign = 'right';
        if (n) c.fillText(n, w - 64, yy); else { c.fillStyle = '#efe4c8'; c.fillRect(w - 190, yy - 4, 126, 4); } });
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.12})`; c.fillRect(r() * w, r() * h, 2, 2); }
    });
    const board = mesh(new THREE.BoxGeometry(1.15, 1.5, 0.08), [std(0x4a3220), std(0x4a3220), std(0x4a3220), std(0x4a3220), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75 }), std(0x4a3220)], g, [0, 1.75, 0.06]);
    // a rope coil hung on the post
    const c = mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 18), new THREE.MeshStandardMaterial({ color: 0xb89a68, roughness: 0.9 }), g, [0.0, 0.75, 0.08]); c.scale.y = 1.3;
    return g;
  })();

  // ---- the harbour fleet for line 1 (bt2_trawler): stand-ins = the lake's rowboats + two bigger hulls
  const FLEET = has('bt2_trawler') ? null : (() => {
    const g = gate(grp()), out = [];
    for (const [z, col] of [[-14, '#7a2e26'], [-24, '#4a6a4a'], [-32, '#d8cdb0']]) { const b = grp(g, v3(-6.6, 0, z), 0); b.add(boatHull(8, 2.8, 1.6, col, 0x6a5038)); mesh(new THREE.BoxGeometry(1.6, 1.4, 1.7), std(0xe8e0cc, { roughness: 0.7 }), b, [0, 1.9, 1.2]); mesh(new THREE.BoxGeometry(1.8, 0.12, 1.9), std(0x3a3a3a), b, [0, 2.66, 1.2]); out.push(b); }
    if (has('fs_rowboat')) for (const [x, z, ry] of [[-10.5, -19, 0.2], [-10.2, -28.5, -0.15]]) out.push(place('fs_rowboat', v3(x, 0, z), PI / 2 + ry, 1.3, null, { parent: g }));
    g.userData.boats = out; return g;
  })();
  // the monster's shadow gliding under the water surface (bt_monster_shadow card / bt2_monster_body): a long dark eel shape
  const SHADOW = (() => {
    // fix list (line 1): the old card was blurred 9 px + a 14 px teal rim and read as a purple smear on the pink dusk sea. Now a
    // crisp sea-serpent silhouette (round head, neck, long body, pectoral fins, tail fluke), edges only 2 px soft, so it reads
    // as an ANIMAL longer than the boats on one watch.
    const wOf = k => k < 0.09 ? 0.86 * Math.sqrt(k / 0.09) : k < 0.2 ? 0.86 - 0.2 * Math.sin((k - 0.09) / 0.11 * PI) : k < 0.62 ? 0.9 + 0.1 * Math.sin((k - 0.2) / 0.42 * PI) : 0.9 * Math.pow((1 - k) / 0.38, 0.9) + 0.06;
    const tx = canvasTex(128, 1024, (c, w, h) => {
      c.fillStyle = '#000'; c.beginPath(); c.moveTo(w / 2, 0); for (let y = 0; y <= h * 0.94; y += 4) c.lineTo(w / 2 + wOf(y / h) * w * 0.3, y);
      c.lineTo(w * 0.92, h); c.lineTo(w / 2, h * 0.965); c.lineTo(w * 0.08, h); // the tail fluke
      for (let y = h * 0.94; y >= 0; y -= 4) c.lineTo(w / 2 - wOf(y / h) * w * 0.3, y); c.fill();
      for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + sd * w * 0.24, h * 0.24); c.quadraticCurveTo(w / 2 + sd * w * 0.52, h * 0.27, w / 2 + sd * w * 0.47, h * 0.36); c.lineTo(w / 2 + sd * w * 0.26, h * 0.31); c.fill(); // pectoral fins
        c.beginPath(); c.moveTo(w / 2 + sd * w * 0.25, h * 0.6); c.quadraticCurveTo(w / 2 + sd * w * 0.44, h * 0.63, w / 2 + sd * w * 0.4, h * 0.7); c.lineTo(w / 2 + sd * w * 0.22, h * 0.66); c.fill(); }
      const k2 = document.createElement('canvas'); k2.width = w; k2.height = h; const x2 = k2.getContext('2d'); x2.filter = 'blur(2px)'; x2.drawImage(c.canvas, 0, 0); // soft edges (blur a copy;
      c.clearRect(0, 0, w, h); c.drawImage(k2, 0, 0); });                                                                              // drawing a canvas onto itself came out empty)
    const geo = new THREE.PlaneGeometry(6, 34, 2, 30); geo.rotateX(-PI / 2); geo.userData.base = Float32Array.from(geo.attributes.position.array);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, color: 0x050a10, transparent: true, opacity: 0.93, depthWrite: false, fog: false }));
    m.renderOrder = 50; world.add(m); gate(m); // after the sea (which is drawn late and would paint over a non-depth-writing plane)
    const eyeT = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(245,255,190,1)'); g.addColorStop(0.3, 'rgba(210,245,120,0.95)'); g.addColorStop(0.55, 'rgba(150,220,90,0.3)'); g.addColorStop(1, 'rgba(120,200,80,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const rimT = canvasTex(128, 1024, (c, w, h) => { c.filter = 'blur(5px)'; c.drawImage(tx.image, 0, 0); c.filter = 'none'; c.globalCompositeOperation = 'source-in'; c.fillStyle = '#7fd0c8'; c.fillRect(0, 0, w, h); });
    const rim = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: rimT, transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    rim.scale.set(1.08, 1, 1.025); rim.position.y = -0.01; rim.renderOrder = 49; m.add(rim); // a thin cold glow around the silhouette: it pops off the dark water seen from above
    m.userData.eyes = [-1, 1].map(sd => { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: eyeT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); e.scale.setScalar(1.0); e.position.set(sd * 0.72, 0.02, -14.1); e.renderOrder = 51; m.add(e); return e; });
    return m;
  })();
  const shadowAt = (x, z, t) => { const p = SHADOW.geometry.attributes.position, B = SHADOW.geometry.userData.base; SHADOW.position.set(x, 0.3, z); // well clear of the sea surface (it z-fought at grazing angles)
    for (let i = 0; i < p.count; i++) p.setX(i, B[i * 3] + 1.0 * Math.sin(B[i * 3 + 2] * 0.24 - t * 2.4)); p.needsUpdate = true; show(SHADOW);
    const hx = 1.0 * Math.sin(-14.1 * 0.24 - t * 2.4); for (const [k, e] of SHADOW.userData.eyes.entries()) { e.position.x = (k ? 0.72 : -0.72) + hx; e.material.opacity = 0.75 + 0.25 * Math.sin(t * 3.1); } };

  // ---- SALLY, Dad's old boat (bt2_boat_old / bt2_boat_broken), whole (line 4, 5a) and broken in two (5b)
  const sallyName = canvasTex(256, 64, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.fillStyle = '#efe6cf'; c.font = '900 44px Cap'; c.textAlign = 'center'; c.fillText('SALLY', w / 2, 48);
    c.globalCompositeOperation = 'destination-out'; const r = rng(9); for (let i = 0; i < 120; i++) { c.fillRect(r() * w, r() * h, 3 + r() * 6, 2 + r() * 3); } });
  const mkSally = () => {
    const g = new THREE.Group(), r = rng(4);
    const hullCol = '#3f8a8a', peel = canvasTex(256, 128, (c, w, h) => { c.fillStyle = hullCol; c.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, i * h / 10, w, 1.5); }
      for (let i = 0; i < 90; i++) { c.fillStyle = r() > 0.4 ? '#8a6a48' : '#c9c1a8'; c.globalAlpha = 0.7; c.beginPath(); c.ellipse(r() * w, r() * h * 0.85, 2 + r() * 9, 1 + r() * 4, r(), 0, 7); c.fill(); }
      c.globalAlpha = 1; for (let i = 0; i < 8; i++) { const x = r() * w; const gr = c.createLinearGradient(0, 20, 0, 90); gr.addColorStop(0, 'rgba(120,60,20,0.6)'); gr.addColorStop(1, 'rgba(120,60,20,0)'); c.fillStyle = gr; c.fillRect(x, 18, 4, 70); }
      c.fillStyle = 'rgba(15,20,18,0.9)'; c.fillRect(0, h * 0.86, w, h * 0.14); });
    const half = (z0, z1, L, B, H) => { // a hull section between z0 and z1 (bow at -L/2)
      const sh = new THREE.Shape(), wAt = z => z < -L * 0.2 ? B / 2 * Math.sqrt(Math.max(0.02, (z + L / 2) / (L * 0.3))) : B / 2 * (z > L * 0.38 ? 0.9 : 1);
      const N = 10, pts = []; for (let k = 0; k <= N; k++) { const z = lerp(z0, z1, k / N); pts.push([wAt(z), z]); }
      sh.moveTo(pts[0][0], pts[0][1]); for (const [x, z] of pts) sh.lineTo(x, z); for (let k = N; k >= 0; k--) sh.lineTo(-pts[k][0], pts[k][1]);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false, curveSegments: 8 }); geo.rotateX(-PI / 2); geo.translate(0, -0.35, 0);
      return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: peel, roughness: 0.75 }));
    };
    const bow = new THREE.Group(), stern = new THREE.Group(); g.add(bow, stern);
    const hb = half(-3.5, 0.15, 7, 2.4, 1.3), hs = half(-0.15, 3.5, 7, 2.4, 1.3); hb.castShadow = hs.castShadow = true; bow.add(hb); stern.add(hs);
    // splinters along the break
    for (let k = 0; k < 9; k++) { const x = -1.1 + k * 0.27; mesh(new THREE.BoxGeometry(0.12, 0.08 + R() * 0.5, 0.06), std(0xb08a60), bow, [x, 0.3 + R() * 0.4, 0.2 + R() * 0.25], [R() * 0.5, 0, R() * 0.4]); mesh(new THREE.BoxGeometry(0.12, 0.08 + R() * 0.5, 0.06), std(0xb08a60), stern, [x, 0.3 + R() * 0.4, -0.2 - R() * 0.25], [R() * 0.5, 0, R() * 0.4]); }
    mesh(new THREE.BoxGeometry(2.1, 0.06, 3.2), std(0x7a6048, { roughness: 0.85 }), bow, [0, 0.9, -1.4]); mesh(new THREE.BoxGeometry(2.1, 0.06, 3.3), std(0x7a6048, { roughness: 0.85 }), stern, [0, 0.9, 1.7]);
    // the wheelhouse (cracked windows: 'Window' glows warm inside at night / in the fog with prac)
    const wh = grp(stern, v3(0, 0.93, 1.4)); const wallM = std(0xd8d0b8, { roughness: 0.8 });
    mesh(new THREE.BoxGeometry(1.6, 1.9, 1.4), wallM, wh, [0, 0.95, 0]); mesh(new THREE.BoxGeometry(1.8, 0.12, 1.6), std(0x3a4a4a), wh, [0, 1.96, 0]);
    const win = new THREE.MeshStandardMaterial({ color: 0x223038, emissive: 0xffb060, emissiveIntensity: 0.25, roughness: 0.2, metalness: 0.2 });
    mesh(new THREE.BoxGeometry(1.3, 0.6, 0.04), win, wh, [0, 1.35, -0.71]); for (const x of [-0.81, 0.81]) mesh(new THREE.BoxGeometry(0.04, 0.5, 0.9), win, wh, [x, 1.35, 0]);
    g.userData.win = win;
    // nets + floats, tyre fenders, the name on the bow
    const net = mesh(new THREE.SphereGeometry(0.55, 10, 6, 0, 2 * PI, 0, PI / 2), new THREE.MeshStandardMaterial({ map: noiseCanvas(64, 64, '#5a6a4a', [['#2a3a2a', 50, 3]], 3), roughness: 1 }), stern, [0.3, 0.92, 2.8]); net.scale.y = 0.6;
    for (let k = 0; k < 6; k++) mesh(new THREE.SphereGeometry(0.07, 8, 6), std(0xe06a20), stern, [0.3 + Math.cos(k) * 0.45, 1.1, 2.8 + Math.sin(k) * 0.4]);
    for (const [x, z] of [[1.25, -1.4], [1.25, 1.4], [-1.25, -1.4], [-1.25, 1.4]]) mesh(new THREE.TorusGeometry(0.22, 0.09, 8, 14), std(0x1a1a1a, { roughness: 0.9 }), z < 0 ? bow : stern, [x, 0.3, z], [0, PI / 2, 0]);
    const nm = new THREE.MeshStandardMaterial({ map: sallyName, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(1.2, 0.3), nm, bow, [s * 0.95, 0.62, -2.35], [0, s * (PI / 2 - 0.42), 0], false);
    g.userData.bow = bow; g.userData.stern = stern;
    return g;
  };
  const SALLY = has('bt2_boat_old') ? null : gate(mkSally()); if (SALLY) { world.add(SALLY); SALLY.position.copy(A.sally); }
  const WRECKB = has('bt2_boat_broken') ? null : gate(mkSally()); if (WRECKB) { world.add(WRECKB); WRECKB.position.copy(WR(0, 0, 0)); }
  const ROCKS = (() => { // black wet rocks (bt2_sea_rocks): the lake's rocks, scaled up, darkened and glossed
    const g = gate(grp(world, WR(0, 0, 0)));
    const dark = o => o.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.color.multiplyScalar(0.28); n.material.roughness = 0.28; } });
    if (has('rock')) for (const [x, z, s, ry] of [[-1.2, -4.2, 4.2, 0.3], [2.6, -5.6, 3.4, 1.2], [-4.2, -6.5, 3.0, 2.2], [0.6, -7.8, 5.2, 0.7], [5.6, -3.4, 2.4, 2.7], [-6.4, -2.4, 2.0, 0.1], [3.6, 1.4, 1.6, 1.9], [-2.6, 2.2, 1.4, 0.8]]) dark(place('rock', v3(x, -0.6, z), ry, s, null, { parent: g, clone: true, shadow: true }));
    if (has('nt_rocks_shore')) for (const [x, z, s] of [[-8.5, -9, 2.6], [8, -8.5, 2.2]]) dark(place('nt_rocks_shore', v3(x, -0.5, z), x, s, null, { parent: g, clone: true, shadow: true }));
    // foam rings round the rocks
    const fm = new THREE.MeshBasicMaterial({ color: 0xe8eef0, transparent: true, opacity: 0.55, depthWrite: false });
    for (const [x, z, r] of [[-1.2, -4.2, 2.6], [2.6, -5.6, 2.2], [0.6, -7.8, 3.4], [-4.2, -6.5, 2.0], [5.6, -3.4, 1.6]]) { const m = mesh(new THREE.RingGeometry(r, r + 0.5, 40), fm, g, [x, 0.06, z], [-PI / 2, 0, 0], false); m.renderOrder = 3; }
    return g;
  })();
  // spray burst (white cards) for the hit on the rocks
  const SPRAY = (() => { const g = gate(grp()), tx = E.glowTex([[0, 'rgba(255,255,255,0.95)'], [0.5, 'rgba(240,246,250,0.5)'], [1, 'rgba(255,255,255,0)']]);
    for (let k = 0; k < 26; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, fog: true })); s.userData = { ...s.userData, a: k * 2.39996, v: 1.5 + (k % 5) * 0.8, up: 3 + (k % 4) * 1.4 }; g.add(s); }
    return g; })();
  const spray = (p, k) => { if (k < 0 || k > 1.3) return; show(SPRAY); SPRAY.position.copy(p);
    for (const s of SPRAY.children) { const { a, v, up } = s.userData, y = up * k - 4.9 * k * k; s.position.set(Math.cos(a) * v * k, Math.max(0, y), Math.sin(a) * v * k); s.scale.setScalar(0.8 + 2.4 * k); s.material.opacity = clamp(1 - k / 1.3) * 0.9; } };

  // ---- the kitchen stand-ins (bt2_kitchen_table, bt2_pancakes, bt2_wallet, bt2_raincoat_hook, a stove at the counter)
  const KT = anchor('KitchenTable', [KIT.x + 0.3, KIT.y, KIT.z + 1.3]); // table centre (floor)
  const TABLE_H = 1.25;
  const TABLE = has('bt2_kitchen_table') ? null : (() => {
    const g = gate(grp(world, KT)), top = new THREE.MeshStandardMaterial({ map: woodTex(0x8a5e3a, 23, 1, 1.5), roughness: 0.6 });
    mesh(new THREE.BoxGeometry(2.6, 0.1, 1.5), top, g, [0, TABLE_H - 0.05, 0]);
    for (const [x, z] of [[-1.18, -0.62], [1.18, -0.62], [-1.18, 0.62], [1.18, 0.62]]) mesh(new THREE.BoxGeometry(0.1, TABLE_H - 0.1, 0.1), std(0x6a4528), g, [x, (TABLE_H - 0.1) / 2, z]);
    const run = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(58,110,70,0.75)'; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 8, 0, 8, h); c.fillRect(0, i * 8, w, 8); } });
    run.wrapS = run.wrapT = THREE.RepeatWrapping; run.repeat.set(4, 2);
    mesh(new THREE.BoxGeometry(2.66, 0.012, 0.6), new THREE.MeshStandardMaterial({ map: run, roughness: 0.95 }), g, [0, TABLE_H + 0.006, 0]);
    const mugM = std(0xe8e0d0, { roughness: 0.4 }); for (const [x, z] of [[-0.9, 0.35], [0.95, -0.4]]) { mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.18, 14), mugM, g, [x, TABLE_H + 0.09, z]); }
    mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.12, 16), std(0x8a5a30), g, [-0.6, TABLE_H + 0.06, -0.45]); // fruit bowl
    for (let k = 0; k < 4; k++) mesh(new THREE.SphereGeometry(0.07, 10, 8), std([0xc23a2a, 0xe0b040, 0x5a9a3a, 0xc23a2a][k]), g, [-0.6 + Math.cos(k * 1.6) * 0.08, TABLE_H + 0.16, -0.45 + Math.sin(k * 1.6) * 0.08]);
    return g;
  })();
  // (the chairs: Dad's on the far side facing +Z, Daniel's on the near side facing -Z)
  const chairDad = KT.clone().add(v3(-0.6, 0, -1.05)), chairDan = KT.clone().add(v3(0.55, 0, 1.0));
  const CH2 = has('chair') ? [gate(place('chair', chairDad, PI, 1)), gate(place('chair', chairDan, 0, 1))] : [];
  const PANCAKES = (() => {
    const g = new THREE.Group(); world.add(g); gate(g);
    if (has('bt2_pancakes')) { place('bt2_pancakes', v3(0, 0, 0), 0, 1, null, { parent: g }); return g; }
    mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.05, 32), std(0xf4efe2, { roughness: 0.35 }), g, [0, 0.025, 0]);
    mesh(new THREE.TorusGeometry(0.38, 0.015, 6, 40), std(0xc9a040, { roughness: 0.4 }), g, [0, 0.052, 0], [PI / 2, 0, 0]);
    const top = canvasTex(128, 128, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); gr.addColorStop(0, '#b0682a'); gr.addColorStop(0.75, '#c98a40'); gr.addColorStop(1, '#e8c07a'); c.fillStyle = gr; c.fillRect(0, 0, w, w); const r = rng(2); for (let i = 0; i < 120; i++) { c.fillStyle = 'rgba(90,45,10,0.25)'; c.fillRect(r() * w, r() * w, 2, 2); } });
    const side = std(0xe6c48a, { roughness: 0.8 });
    for (let k = 0; k < 6; k++) { const m = mesh(new THREE.CylinderGeometry(0.3 - (k % 2) * 0.01, 0.31, 0.065, 28), [side, new THREE.MeshStandardMaterial({ map: top, roughness: 0.7 }), side], g, [0.01 * Math.sin(k * 2), 0.09 + k * 0.066, 0.01 * Math.cos(k * 3)], [0, k, 0]); }
    const syrup = new THREE.MeshStandardMaterial({ color: 0x8a3c08, roughness: 0.12, transparent: true, opacity: 0.85 });
    mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.02, 24), syrup, g, [0, 0.47, 0]); for (let k = 0; k < 5; k++) { const a = k * 1.3; mesh(new THREE.CapsuleGeometry(0.025, 0.12 + (k % 3) * 0.06, 3, 6), syrup, g, [Math.cos(a) * 0.29, 0.4 - (k % 3) * 0.04, Math.sin(a) * 0.29]); }
    mesh(new THREE.BoxGeometry(0.1, 0.05, 0.08), std(0xf6e08a, { roughness: 0.4 }), g, [0.02, 0.5, 0.01], [0, 0.4, 0]);
    for (let k = 0; k < 4; k++) mesh(new THREE.SphereGeometry(0.035, 10, 8), std([0x5a1a4a, 0xb0202a, 0x5a1a4a, 0xb0202a][k], { roughness: 0.3 }), g, [0.12 * Math.cos(k * 1.7 + 1), 0.49, 0.12 * Math.sin(k * 1.7 + 1)]);
    mesh(new THREE.BoxGeometry(0.03, 0.01, 0.42), std(0xc8c8cc, { metalness: 0.9, roughness: 0.25 }), g, [0.47, 0.06, 0], [0, 0.15, 0]);
    return g;
  })();
  const WALLET = (() => {
    const g = new THREE.Group(); world.add(g); gate(g);
    if (has('bt2_wallet')) { place('bt2_wallet', v3(0, 0, 0), 0, 1, null, { parent: g }); g.userData.coins = []; return g; }
    const lth = new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#5a3420'; c.fillRect(0, 0, w, h); const r = rng(6); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,220,180' : '0,0,0'},0.06)`; c.fillRect(r() * w, r() * h, 2, 2); }
      c.strokeStyle = '#d8b88a'; c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeRect(6, 6, w - 12, h - 12); }), roughness: 0.7 });
    const L = mesh(new THREE.BoxGeometry(0.22, 0.02, 0.2), lth, g, [-0.115, 0.012, 0], [0, 0, -0.06]), Rr = mesh(new THREE.BoxGeometry(0.22, 0.02, 0.2), lth, g, [0.115, 0.012, 0], [0, 0, 0.06]);
    mesh(new THREE.BoxGeometry(0.19, 0.005, 0.15), std(0x3a2214), g, [0.115, 0.027, 0]); // the empty pocket
    const coin = std(0xc9a040, { metalness: 0.85, roughness: 0.3 }); g.userData.coins = [0, 1].map(k => mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 18), coin, g, [0.15, 0.03, 0]));
    return g;
  })();
  const HOOKS = has('bt2_raincoat_hook') ? null : (() => { // the coat board on the kitchen wall: Mom's cardigan, a scarf, an EMPTY hook
    const g = gate(grp(world, KL(-4.4, 0, -4.42))); const board = new THREE.MeshStandardMaterial({ map: woodTex(0x7a5232, 31, 1, 0.5), roughness: 0.7 });
    mesh(new THREE.BoxGeometry(2.0, 0.26, 0.06), board, g, [0, 3.1, 0]); const iron = std(0x2a2a2a, { metalness: 0.6, roughness: 0.4 });
    for (const x of [-0.65, 0, 0.65]) { mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), iron, g, [x, 3.08, 0.1], [PI / 2 - 0.4, 0, 0]); mesh(new THREE.SphereGeometry(0.04, 8, 6), iron, g, [x, 3.14, 0.2]); }
    const card = mesh(new THREE.BoxGeometry(0.55, 1.25, 0.14), new THREE.MeshStandardMaterial({ map: noiseCanvas(64, 128, '#9a4a5a', [['#7a3444', 80, 3]], 8), roughness: 1 }), g, [-0.65, 2.42, 0.14], [0.05, 0, 0.03]);
    const scarf = mesh(new THREE.BoxGeometry(0.16, 1.0, 0.06), new THREE.MeshStandardMaterial({ map: canvasTex(32, 128, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#e8c25a' : '#c23a2a'; c.fillRect(0, i * 8, w, 8); } }), roughness: 1 }), g, [0.65, 2.55, 0.14]);
    return g;
  })();
  const STOVE = (() => { // a cast-iron stove + frying pan at the counter; the pan follows Mom's hand in line 11
    const g = gate(grp(world, KL(-3.6, 0, -3.7))); mesh(new THREE.BoxGeometry(1.2, 1.05, 0.9), std(0x26262a, { metalness: 0.4, roughness: 0.5 }), g, [0.4, 0.525, 0]);
    for (const x of [0.1, 0.7]) mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 18), std(0x111111), g, [x, 1.065, 0.1]);
    mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 16), std(0xb87333, { metalness: 0.8, roughness: 0.3 }), g, [0.7, 1.22, -0.15]); // kettle
    return g;
  })();
  const PAN = (() => { const g = gate(grp()); mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.06, 22), std(0x1c1c1e, { metalness: 0.5, roughness: 0.45 }), g, [0, 0, 0]); mesh(new THREE.BoxGeometry(0.06, 0.035, 0.5), std(0x2a1a10), g, [0, 0.01, 0.48]);
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), new THREE.MeshStandardMaterial({ color: 0xd49a50, roughness: 0.8 }), g, [0, 0.04, 0]); return g; })();
  const STEAM = (() => { const g = gate(grp()), tx = E.glowTex([[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]);
    for (let k = 0; k < 7; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0.35 })); g.add(s); } return g; })();
  const steam = (p, t) => { show(STEAM); STEAM.position.copy(p); STEAM.children.forEach((s, k) => { const ph = (t * 0.45 + k / 7) % 1; s.position.set(0.08 * Math.sin(ph * 9 + k), ph * 0.9, 0.06 * Math.cos(ph * 7 + k)); s.scale.setScalar(0.12 + 0.35 * ph); s.material.opacity = 0.32 * Math.sin(PI * ph); }); };

  // ---- the paint gear and the ladder (bt2_paint_can, bt2_paint_brush, bt2_ladder)
  const PAINT = (() => { const g = gate(grp()), can = std(0xe8e4d8, { metalness: 0.5, roughness: 0.4 });
    const c = grp(g, v3(0.9, 0, 0.5)); mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.32, 18), [can, new THREE.MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.2 }), can], c, [0, 0.16, 0]);
    mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.12, 18, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(64, 16, (x, w, h) => { x.fillStyle = '#2f6a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#efe6cf'; x.fillRect(0, 5, w, 6); }), roughness: 0.6 }), c, [0, 0.14, 0]);
    for (let k = 0; k < 4; k++) mesh(new THREE.CapsuleGeometry(0.012, 0.06 + k * 0.02, 2, 4), new THREE.MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.2 }), c, [0.15 * Math.cos(k * 1.4), 0.26, 0.15 * Math.sin(k * 1.4)]);
    return g; })();
  const BRUSH = (() => { const g = gate(grp()); g.scale.setScalar(1.8); mesh(new THREE.BoxGeometry(0.04, 0.3, 0.025), std(0x9a6a3a), g, [0, 0.15, 0]); mesh(new THREE.BoxGeometry(0.07, 0.05, 0.03), std(0xb8b8bc, { metalness: 0.8, roughness: 0.3 }), g, [0, -0.02, 0]);
    mesh(new THREE.BoxGeometry(0.07, 0.09, 0.028), std(0xf6f3ea, { roughness: 0.3 }), g, [0, -0.09, 0]); return g; })();
  // Dad on a ladder against the pier head's east face, beside the port hull (bt2_ladder; a code ladder if missing)
  const NAMEC = anchor('NameCenterF', [A.boat.x - 1.46, 0.66, A.boat.z - 0.15]);             // the port name (faces the pier)
  const DADP = v3(NAMEC.x - 0.6, 0.45, NAMEC.z + 0.75);                                         // his feet on a rung
  const LADDER = (() => { const g = gate(grp(world, v3(DADP.x - 0.28, -0.5, DADP.z), 0)); if (has('bt2_ladder')) { place('bt2_ladder', v3(0, 0, 0), -PI / 2, 1, null, { parent: g }); return g; }
    const wd0 = new THREE.MeshStandardMaterial({ map: woodTex(0x8a6a44, 21, 1, 2), roughness: 0.85 });
    for (const z of [-0.36, 0.36]) mesh(new THREE.BoxGeometry(0.09, 2.7, 0.09), wd0, g, [0, 1.35, z], [0, 0, -0.08]);
    for (let k = 0; k < 7; k++) mesh(new THREE.BoxGeometry(0.07, 0.06, 0.74), wd0, g, [0.03 + 0.0 * k, 0.25 + k * 0.36, 0]);
    return g; })();
  const NAMES = []; if (SET.boat) SET.boat.traverse(n => { if (n.name && /^Name(F|B|PencilF|PencilB)_/.test(n.name)) NAMES.push(n); });
  const hideNames = () => { for (const n of NAMES) n.visible = false; }; // the secret stays secret in act 1 (sets.reset puts them back)
  const handPos = (id, side = 'R', d = 1.05) => { const c = CH[id]; c.g.updateMatrixWorld(true); const arm = c.P[side === 'R' ? 'ArmR' : 'ArmL']; return arm.localToWorld(v3(0, -d / c.sc * 0.42, 0)); };

  // ---- Daniel's bedroom extras: a blanket over the kids' legs, the night harbour seen through the window (bakePhoto)
  const BLANKET = (() => { const g = gate(grp(world, BL(-3.4, 0, -2.4))); const bm = new THREE.MeshStandardMaterial({ map: noiseCanvas(128, 128, '#2f6fde', [['#2558b8', 60, 6], ['#4a84ea', 30, 5]], 12), roughness: 0.95 });
    const geo = new THREE.BoxGeometry(2.5, 0.18, 2.2, 12, 1, 12), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.05 * Math.sin(p.getX(i) * 5) * Math.cos(p.getZ(i) * 4) + 0.12 * Math.exp(-Math.pow(p.getX(i) + 0.45, 2) * 6) + 0.12 * Math.exp(-Math.pow(p.getX(i) - 0.45, 2) * 6)); }
    geo.computeVertexNormals(); mesh(geo, bm, g, [0, 1.1, 0.7]); return g; })();
  const BOARD = (() => { // the sill / a book on it
    const g = gate(grp(world, BL(1.5, 0, -4.45))); mesh(new THREE.BoxGeometry(2.9, 0.08, 0.36), std(0xf4f4f4), g, [0, 1.42, 0.06]); return g; })();
  let winPhoto = null;
  const WINVIEW = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 6.0), new THREE.MeshBasicMaterial({ color: 0x223355, fog: false })); m.position.copy(BL(1.5, 3.0, -8.6)); world.add(m); gate(m); return m; })();
  const DAN_WIN = SET.danHouse ? SET.danHouse.position.clone().add(v3(0, 7.6, -4.2)) : v3(8, 7.6, 8.8);
  // the framed sepia print of SALLY on the kitchen wall (line 6)
  const PRINT = has('frame') ? gate(place('frame', KL(-1.9, 3.3, -4.38), 0, 0.85, null, { clone: true })) : null;
  if (PRINT) PRINT.traverse(n => { if (n.isMesh && n.material.name === 'Photo') { PRINT.userData.photo = n.material; } });

  // ------------------------------------------------------------------------------------------------ boot: bake the photos
  {
    const camR = v3(DAN_WIN.x - 0.5, DAN_WIN.y, DAN_WIN.z - 1.0), lampP = A.boat.clone().add(v3(-2.6, 3.2, 1.0));
    try {
      const halos = []; scene.traverse(n => { if ((n.renderOrder === 5 || n.renderOrder === 4) && n.visible) halos.push(n); }); // the lamp halos glare into a camera this far off: off for the bake
      // fix list (line 3): bakePhoto's look('night') switches every lamp halo and pool back ON after stage() (lampFx sets .visible),
      // so the 'off' above never held and they baked in as big red-orange discs. Shrink them for the bake instead (look() leaves
      // scale alone): the lamps keep a small glow, the deck pools go.
      const fx = []; scene.traverse(n => { if ((n.renderOrder === 5 && n.isSprite) || (n.renderOrder === 4 && n.isMesh && n.material && n.material.blending === THREE.AdditiveBlending)) fx.push([n, n.scale.clone()]); });
      for (const [n] of fx) n.scale.multiplyScalar(n.isSprite ? 0.28 : 0.001);
      winPhoto = bakePhoto(() => { halos.forEach(h => h.visible = false); show(PIER, BOAT, PODIUM, FLEET, ...BUNT); tarpSet(0, 0); for (const b of FLEET ? FLEET.userData.boats : []) b.position.y = 0; }, camR, v3(A.boat.x - 1.2, 2.6, A.boat.z + 0.8), { sepia: false, look: 'night', w: 960, h: 600, fov: 23 });
      halos.forEach(h => h.visible = true); for (const [n, sc] of fx) n.scale.copy(sc);
      // QA_LOOK: the night bake came out nearly black, so 3b's OTS showed no harbour and no tarp boat: lift the print itself
      // (a gamma-like brightness lift on the baked canvas; the lamps already glow, so they only bloom a little more)
      if (winPhoto.image && winPhoto.image.getContext) { const c = winPhoto.image, tmp = document.createElement('canvas'); tmp.width = c.width; tmp.height = c.height;
        tmp.getContext('2d').drawImage(c, 0, 0); const g = c.getContext('2d');
        // fix list (line 3): the flat brightness(2.2) lift + a 1.75x material burnt the pier lamps and their water pools into a big
        // orange glare blob (bloom). A tone curve instead: the darks are lifted (gamma), the highlights roll off under ~0.8 so the
        // lamps stay small warm points and nothing in the print crosses the indoor bloom threshold.
        const id = g.getImageData(0, 0, c.width, c.height), px = id.data, LUT = new Uint8ClampedArray(256);
        for (let v = 0; v < 256; v++) { const x = Math.pow(v / 255, 0.62) * 1.15; LUT[v] = Math.round(255 * 0.8 * (1 - Math.exp(-x * 1.6)) / (1 - Math.exp(-1.15 * 1.6))); }
        for (let k = 0; k < px.length; k += 4) { const r = px[k], gg = px[k + 1], b = px[k + 2], m = Math.max(r, gg, b, 1), s = LUT[m] / m; // scale by the max channel: hue kept, no orange clipping
          px[k] = Math.min(255, r * s); px[k + 1] = Math.min(255, gg * s); px[k + 2] = Math.min(255, b * s * 1.06); }
        g.putImageData(id, 0, 0); winPhoto.needsUpdate = true; }
      winPhoto.repeat.set(0.92, 0.9); winPhoto.offset.set(0.04, 0.05); // crop the print's white border
      WINVIEW.material.map = winPhoto; WINVIEW.material.color.setRGB(1.0, 1.0, 1.08); WINVIEW.material.needsUpdate = true; // a night photo on an unlit plane: lifted to read through the window
      if (PRINT && PRINT.userData.photo) {
        const SB = SALLY || SET.sally; // QA_LOOK: with bt2_boat_old loaded there is no stand-in, so bake the print from SET.sally
        if (SB) { const ph = bakePhoto(() => { if (SALLY) show(SALLY); show(PIER); SB.visible = true; SB.position.copy(A.sally); SB.rotation.set(0, SALLY ? 0 : SB.rotation.y, 0); SB.updateMatrixWorld(true);
            S('dad', SALLY ? A.sally.clone().add(v3(0.3, 0.93, -1.2)) : SB.localToWorld(v3(0, 0.86, -0.3)), -PI / 2 - 0.3, { t: 0, face: 'happy' }); },
          A.sally.clone().add(v3(5.5, 2.6, 1.2)), A.sally.clone().add(v3(0, 1.4, 0)), { look: 'day', w: 640, h: 460, fov: 40 });
        ph.flipY = false; PRINT.userData.photo.map = ph; PRINT.userData.photo.color.set(0xffffff); PRINT.userData.photo.needsUpdate = true; }
      }
    } catch (e) { console.warn('act1: bakePhoto failed', e.message); }
    for (const o of [PIER, BOAT, PODIUM, FLEET, SALLY, ...BUNT]) if (o) o.userData._t = -1;
  }

  // ------------------------------------------------------------------------------------------------ small helpers for shots
  const harbour = () => show(PIER, PODIUM, ...BUNT); // the pier + pier head dressing (stand-ins)
  const keyLight = (p, k = 2.6, off = v3(0.9, 0.7, 1.4)) => { warm.position.copy(p).add(off); warm.intensity = k; }; // a warm bounce on the face
  const bob = (o, t, ph = 0, k = 1) => { if (!o) return; o.position.y = (o.userData.y0 ?? (o.userData.y0 = o.position.y)) + 0.05 * k * Math.sin(t * 1.3 + ph); o.rotation.z = 0.02 * k * Math.sin(t * 0.9 + ph * 2); };
  // the crowd on the pier head (16-19): rows behind the front row, facing the podium (-Z); r = row, k = place in it
  const CROWD = []; { const r = rng(55); let n = 0;
    for (let row = 0; row < 4; row++) for (let k = 0; k < 8; k++) { if (n >= 32) break; const x = -6.2 + k * 1.6 + (row % 2) * 0.7 + (r() - 0.5) * 0.5, z = A.dan.z + 1.25 + row * 1.25 + (r() - 0.5) * 0.4;
      if (row === 0 && x > -3.4 && x < 3.2) continue; CROWD.push({ id: 'c' + n++, p: v3(x, DECK, z), ry: (r() - 0.5) * 0.25 }); } }
  const family = (t, o = {}) => { // the front row on Picking Day: Dad, Mom, Mia (and Daniel at DanielSpot)
    const fr = A.dan.z + 0.4;
    S('dad', v3(A.dan.x - 5.0, DECK, fr), 0.12, { t, calm: true, face: o.dad || 'normal', lookAt: o.look || v3(A.mayor.x, MAYOR_Y + 2, A.mayor.z), lookW: 0.8 });
    S('mom', v3(A.dan.x - 3.6, DECK, fr), 0.06, { t, calm: true, face: o.mom || 'sad', headX: 0.3, lookAt: o.momLook });
    S('mia', v3(A.dan.x - 2.6, DECK, fr), -0.05, { t, calm: true, face: o.mia || 'worried', lookAt: o.look || v3(A.mayor.x, MAYOR_Y + 2, A.mayor.z) });
  };
  const crowdAll = (t, o = {}) => { for (const c of CROWD) S(c.id, c.p, c.ry, { t, lookAt: o.look || 'near', lookW: o.lookW ?? 0.7, face: o.face || 'normal', calm: o.calm }); };
  const mayorHead = () => v3(A.mayor.x, MAYOR_Y + HEAD.mayor, A.mayor.z);
  const danHead = () => v3(A.dan.x, A.dan.y + HEAD.dan, A.dan.z);
  const armQ = (ch, k, x, y, z) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); CH[ch].P[k].quaternion.premultiply(q); };
  const lapArms = (...ids) => { for (const id of ids) if (CH[id].g.visible) { CH[id].g.updateMatrixWorld(true); armQ(id, 'ArmR', -1.05, 0, 0); armQ(id, 'ArmL', -1.05, 0, 0); } }; // sitting up in bed: hands in the lap, not held out

  // ================================================================================================ SHOTS
  const shots = {
    // 0 --- the hook: the town on the sea at sundown; the plaque; Daniel at the edge looking into the water
    0: (u, t) => {
      if (tagIs('plaque')) { look('dusk', A.plaque); show(PLAQUE); harbour(); warm.position.copy(A.plaque).add(v3(0.9, 2.6, 1.3)); warm.intensity = 5; cam(); return; }
      if (tagIs('dan')) {
        look('dusk', A.edge); harbour(); tarpSet(0, 0);
        const p = v3(A.edge.x, DECK, A.edge.z + 0.5);
        S('dan', p, 0.15, { t, face: 'worried', headX: 0.35, calm: true });
        keyLight(p.clone().setY(p.y + HEAD.dan), 2.2, v3(-1.2, 0.4, -1.6)); cam(); return;
      }
      look('dusk', v3(0, 0, -20)); harbour(); tarpSet(0, 0); show(FLEET, PLAQUE); for (const b of FLEET ? FLEET.userData.boats : []) bob(b, t, b.position.z);
      for (let k = 0; k < 5; k++) walk('c' + (20 + k), v3(-14 + k * 6, E.gy(-14 + k * 6, 1.3) + 0.02, 1.3 + (k % 2) * 5.4), v3(-9 + k * 6, E.gy(-9 + k * 6, 1.4) + 0.02, 1.4 + (k % 2) * 5.4), u, t, { speed: 7 });
      cam();
    },
    // 1 --- "the sea monster leaves our boats alone": a shape bigger than the boats glides under them, top-down
    1: (u, t, d) => {
      look('dusk', v3(-6.6, 0, -22)); harbour(); show(FLEET); tarpSet(0, 0); CUR.fill = 0.8; // fix list: a soft key from above so the decks and the two men read
      const tM = wd('monster', 0, 0.37), tA = wd('alone', 0, 0.75), k = clamp((t - 0.1) / (d - 0.2));
      const sz = lerp(-6, -19, k); /* fix list: its head (eyes 14 u ahead of the centre) slides up the frame along the west ends of the two trawlers */ shadowAt(-9.7 + 0.35 * Math.sin(t * 0.7), sz, t);
      for (const b of FLEET ? FLEET.userData.boats : []) { const near = Math.exp(-Math.pow((b.position.z - sz) / 9, 2)), calm = 1 - snap(t / d, tA / d, 2, 0.7) * 0.7; bob(b, t, b.position.z, 1 + 3 * near * calm); }
      const lean = pop(t - tM, 5, 0.42) * (1 - snap(t / d, tA / d, 3, 0.6));
      S('fish1', v3(-3.55, DECK, -19.6), PI / 2 + 0.2, { t, headX: 0.5 - 0.35 * lean, scared: 0.35 * lean, face: t > tM ? 'shock' : 'normal' });
      S('fish2', v3(-3.55, DECK, -22.4), PI / 2 - 0.25, { t, headX: 0.55 - 0.35 * lean, scared: 0.25 * lean, face: t > tM ? 'worried' : 'normal' });
      cam();
    },
    // 2 --- flash-forward to Picking Day: Daniel picked, a wall of faces staring at him
    2: (u, t, d) => {
      look('day', A.dan); harbour(); tarpSet(0, 0); show(BOWL); BOWL.position.set(A.mayor.x + 0.7, MAYOR_Y + 0.02, A.mayor.z + 0.35);
      const tMe = wd('me', 0, 0.7), dh = danHead();
      S('dan', A.dan, 0, { t, face: t > tMe - 0.02 ? 'shock' : 'worried', scared: 0.25 * snap(t / d, tMe / d, 5, 0.45), lookAt: t > tMe ? 'cam' : mayorHead(), lookW: 0.6 });
      crowdAll(t, { look: dh, lookW: 1, face: t > tMe ? 'worried' : 'normal' }); family(t, { look: dh, mia: 'scared', mom: 'sad' });
      keyLight(dh, 3.0, v3(-0.6, 0.6, -2.0)); cam();
    },
    // 3 --- the night before: Daniel at his window; over his shoulder, the harbour and the tarp-covered boat under the lamp
    3: (u, t) => {
      look('indoor', BL(1.5, 0, -3.7)); show(BOARD, WINVIEW);
      if (SET.curtainL && SET.curtainR) { SET.curtainL.position.x = -0.15; SET.curtainR.position.x = 3.15; } // drawn back: he is looking out
      warm.position.copy(BL(-1.62, 2.0, -3.6)); warm.intensity = 2.4; cold.position.copy(BL(1.3, 3.2, -6.2)); cold.intensity = 5;
      S('dan', BL(1.5, 0, -3.72), 0, { t, face: 'worried', headX: 0.22, hold: 0.42, calm: true });
      warm2.position.copy(BL(2.6, 2.9, -2.4)); warm2.intensity = tagIs('who') ? 1.4 : 0; // the lamp's rim on his hair and shoulder in the OTS
      cam();
    },
    // 4 --- everybody here fishes (the quay at work); my dad too (Dad on SALLY, coiling a rope)
    4: (u, t, d) => {
      look('day', A.work); harbour(); show(SALLY, FLEET); tarpSet(0, 0); bob(SALLY, t, 1, 0.6); for (const b of FLEET ? FLEET.userData.boats : []) bob(b, t, b.position.z);
      if (tagIs('dad')) {
        const p = SALLY ? SALLY.position.clone().add(v3(0.3, 0.93 + SALLY.position.y - A.sally.y, -1.2)) : A.sally.clone().add(v3(0.3, 0.93, -1.2)), tT = wd('too', 0, 0.8) - subT('dad');
        const st = CUR.st, nod = pop(st - tT, 5, 0.45) * (1 - spr(st - tT - 0.45, 3, 0.6));
        S('dad', p, -PI / 2 - 0.25, { t, face: 'happy', act: [[0, 'hold', { upper: true, w: 0.8 }]], headX: 0.28 * (1 - snap(st / (CUR.d - subT('dad')), Math.max(0, tT - 0.3) / (CUR.d - subT('dad')), 3, 0.6)) - 0.08 + 0.12 * nod, lookAt: v3(p.x + 4, p.y + 3.2, p.z), lookW: snap(st, tT - 0.3, 3, 0.6) });
        keyLight(p.clone().setY(p.y + HEAD.dad), 1.8, v3(1.6, 0.4, -0.6)); cam(); return;
      }
      const w = A.work, tF = wd('fishes', 0, 0.5);
      S('c12', w.clone().add(v3(-0.6, 0, 0.4)), -PI / 2 + 0.3, { t, act: [[0, 'hold', { w: 0.9 }], [tF, 'point', { upper: true, hold: 0.7, w: 0.6 }]], face: 'happy', lookAt: 'near' });
      S('c16', w.clone().add(v3(1.4, 0, -1.2)), PI / 2 + 0.6, { t, act: [[0.2, 'laugh', { upper: true, w: 0.8 }]], face: 'happy', lookAt: 'near' });
      S('c20', w.clone().add(v3(0.8, 0, 1.6)), PI + 0.5, { t, hold: 0.6 * snap(t / d, 0.15, 4, 0.5), face: 'normal' });
      walk('c27', w.clone().add(v3(2.5, 0, 3.5)), w.clone().add(v3(2.2, 0, -4)), u, t, { speed: 7, hold: 0.5 });
      cam();
    },
    // 5 --- last winter: SALLY in the fog heading for black rocks; CRASH: broken in half on the rocks
    5: (u, t, d) => {
      look('fog', WR(0, 0, 0)); show(ROCKS);
      const wb = WRECKB; if (wb) show(wb);
      if (tagIs('broken')) {
        if (wb) { wb.position.copy(WR(0.4, 0, -4.6)); wb.rotation.set(0, 0.6, 0); const B = wb.userData.bow, St = wb.userData.stern; B.position.set(0, 0.55, -0.3); B.rotation.set(0.28, 0, 0.12); St.position.set(0.3, -0.25, 0.9); St.rotation.set(-0.22, 0.25, -0.2); }
        spray(WR(0.2, 0.2, -4.4), CUR.st);
      } else {
        const k = clamp(t / d), heave = Math.sin(t * 2.5);
        if (wb) { wb.position.copy(WR(-1.5 + k * 1.6, 0.08 * heave, 7 - k * 5)); wb.rotation.set(0.1 * Math.sin(t * 2.5 + 0.6), -0.2, 0.05 * Math.sin(t * 1.7)); const B = wb.userData.bow, St = wb.userData.stern; B.position.set(0, 0, 0); B.rotation.set(0, 0, 0); St.position.set(0, 0, 0); St.rotation.set(0, 0, 0);
          wb.userData.win.emissiveIntensity = 1.2;
          wb.updateMatrixWorld(true); const whp = St.localToWorld(v3(0, 0.93, 0.35)); /* at the helm, in front of the wheelhouse */ S('dad', whp, wb.rotation.y, { t, face: 'scared', scared: 0.3, calm: true }); prac.position.copy(whp).add(v3(0, 2.2, 0)); prac.intensity = 3; prac.distance = 5; }
      }
      cam();
    },
    // 6 --- the kitchen at night: "We can't fix it," (Dad at the table) / "and we can't buy a new one." (the empty wallet)
    6: (u, t, d) => {
      look('indoor', KT); show(TABLE, CH2[0], HOOKS, STOVE, PRINT); warm.position.copy(KT).add(v3(0, 3.6, 0.2)); warm.intensity = 3.6;
      warm2.position.copy(chairDad).add(v3(0.5, 2.3, 1.6)); warm2.intensity = 1.8; // the lamp's bounce off the cloth onto his face
      const tN = wd('new', 0, 0.85), tA = wd('and', 0, 0.6), w = KT.clone().add(v3(0.05, TABLE_H + 0.012, -0.2));
      S('dad', chairDad.clone().add(v3(0, 0.02, 0.05)), PI, { t, sit: true, talk: true, face: 'sad', headX: tagIs('wallet') ? 0.35 : 0.08, hold: tagIs('wallet') ? 0.5 + 0.3 * snap(t / d, tN / d, 4, 0.5) : 0 });
      show(WALLET);
      if (tagIs('wallet')) { // held up open toward us (inside facing the lens), shaken once: two coins drop out onto the cloth
        const st = t - subT('wallet'), up = snap(st, 0.0, 6, 0.5), shake = 0.12 * Math.sin(st * 22) * pop(t - tN, 4, 0.5);
        WALLET.scale.setScalar(1.9); WALLET.position.copy(KT).add(v3(-0.25, TABLE_H + 0.16 + 0.34 * up, -0.48)); WALLET.rotation.set(PI / 2 * up - 0.15 * up, 0, shake);
        const tB = wd('buy', 0, 0.7), cs = WALLET.userData.coins || []; cs.forEach((c, k) => { const f = snap(t / d, (tB - 0.05 + k * 0.16) / d, 5, 0.6); c.visible = f < 0.98; c.position.set(0.1 + k * 0.06, 0.03, 0.02 + 0.33 * f * f); c.rotation.set(0, 0, f * 4); });
      } else { WALLET.scale.setScalar(1.9); WALLET.position.copy(w); WALLET.rotation.set(0, 0.2, 0); (WALLET.userData.coins || []).forEach((c, k) => { c.visible = true; c.position.set(0.14 + k * 0.05, 0.03, 0); c.rotation.set(0, 0, 0); }); }
      cam();
    },
    // 7 --- the night before Picking Day: the house and the banner; Mia sneaks in and climbs into Daniel's bed
    7: (u, t, d) => {
      if (!tagIs('bed')) { look('night', DAN_WIN.clone().setY(0)); show(BANNER7); flutter(BANNER7, t, 0.6); warm.position.copy(BANNER7.position).add(v3(0.5, 4.5, 2)); warm.intensity = 3; cam(); return; }
      look('indoor', BL(-3.4, 0, -3)); show(BLANKET); warm.position.copy(BL(-1.62, 2.2, -3.5)); warm.intensity = 1.6;
      const s0 = subT('bed'), st = t - s0, tC = wd('climbed', 0, 0.8) - s0, sd = d - s0;
      cold.position.copy(BL(1.6, 3.0, -5.6)); cold.intensity = 4;
      warm2.position.copy(BL(0.4, 1.4, 0.8)); warm2.intensity = 2.4 * clamp(st / 0.3); // the hall light: the door opened
      S('dan', BL(-3.95, 0.55, -3.65), PI, { t, sit: true, face: 'worried', lookAt: st < tC + 0.4 ? head0('mia') : 'cam', lookW: 0.85 }); lapArms('dan');
      // Mia: sneaks in from the door side (frame right), then climbs up into the bed beside him
      const a = BL(-0.6, 0, -2.0), b = BL(-1.9, 0, -3.0), inBed = BL(-3.0, 0.55, -3.65);
      if (st < tC) walk('mia', a, b, clamp(st / Math.max(0.3, tC)), t, { speed: 5, sneak: true, face: 'worried', lookAt: head0('dan') });
      else { const c = clamp((st - tC) / 0.45), sp = spr(st - tC, 3.2, 0.7), p = b.clone().lerp(inBed, Math.min(1, sp)); p.y = inBed.y * Math.min(1, sp) + 0.35 * Math.sin(PI * c);
        S('mia', p, lerp(face2(a, b) + PI, PI, Math.min(1, sp)), { t, sit: c > 0.6, climb: c < 0.6 ? 1 : 0, face: 'worried', lookAt: head0('dan'), lookW: 0.8 }); }
      cam();
    },
    // 8 --- she's eight, and she was shaking: Mia in bed beside him, trembling
    8: (u, t) => {
      look('indoor', BL(-3.4, 0, -3)); show(BLANKET); warm.position.copy(BL(-1.62, 2.2, -3.5)); warm.intensity = 1.4; cold.position.copy(BL(1.2, 3.2, -5.8)); cold.intensity = 5;
      const tS = wd('shaking', 0, 0.6), sh = snap(t / CUR.d, (tS - 0.2) / CUR.d, 4, 0.5);
      S('dan', BL(-3.95, 0.55, -3.65), PI, { t, sit: true, face: 'worried', lookAt: head0('mia'), lookW: 0.9 });
      S('mia', BL(-3.0, 0.55, -3.65), PI - 0.1, { t, sit: true, face: 'scared', scared: 0.15 + 0.22 * sh, headX: 0.05, lookAt: head0('dan'), lookW: 0.25 }); lapArms('dan', 'mia');
      cam();
    },
    // 9 --- "What if they pick me?": Mia big, low and frontal
    9: (u, t, d) => {
      look('indoor', BL(-3.4, 0, -3)); show(BLANKET); warm.position.copy(BL(-1.62, 2.2, -3.5)); warm.intensity = 1.4; cold.position.copy(BL(1.0, 3.0, -5.4)); cold.intensity = 4.5;
      warm2.position.copy(BL(0.6, 1.0, 0.5)); warm2.intensity = 1.6;
      const tP = wd('pick', 0, 0.3), tS = wd('she', 0, 0.65);
      S('dan', BL(-3.95, 0.55, -3.65), PI, { t, sit: true, face: 'worried', lookAt: head0('mia'), lookW: 0.9 });
      S('mia', BL(-3.0, 0.55, -3.65), PI - 0.1, { t, sit: true, talk: t < tS, face: t > tP ? 'scared' : 'worried', scared: 0.08, lookAt: 'cam', lookW: 0.35 + 0.3 * snap(t / d, tP / d, 3, 0.6) }); lapArms('dan', 'mia');
      cam();
    },
    // 10 --- "Then I'll jump in for you": Daniel's promise, an arm round her
    10: (u, t, d) => {
      look('indoor', BL(-3.4, 0, -3)); show(BLANKET); warm.position.copy(BL(-1.62, 2.2, -3.5)); warm.intensity = 1.5; cold.position.copy(BL(0.6, 3.0, -5.2)); cold.intensity = 4.5;
      const tJ = wd('jump', 0, 0.2), tI = wd('i', 1, 0.65), arm = snap(t / d, (tJ - 0.08) / d, 4, 0.5);
      S('mia', BL(-3.0, 0.55, -3.65), PI, { t, sit: true, face: 'worried', scared: 0.15 * (1 - arm), lookAt: head0('dan'), lookW: 0.8 });
      S('dan', BL(-3.95, 0.55, -3.65), PI, { t, sit: true, talk: t < tI, calm: true, face: 'normal', lookAt: t < tI ? head0('mia') : 'cam', lookW: 0.7 });
      lapArms('mia'); CH.dan.g.updateMatrixWorld(true); armQ('dan', 'ArmR', -1.05, 0, 0); armQ('dan', 'ArmL', -1.05 * (1 - arm) - 0.5 * arm, 0, -1.55 * arm); // the arm goes up and round her shoulders
      cam();
    },
    // 11 --- the morning: Mom at the stove, then the plate of pancakes set down
    11: (u, t, d) => {
      look('office', KT); show(TABLE, ...CH2, HOOKS, STOVE); warm.position.copy(KL(-2.4, 3.6, -2.4)); warm.intensity = 2.2;
      const tMo = wd('mom', 0, 0.5), tMr = wd('morning', 0, 0.3), turn = snap(t / d, tMo / d, 3, 0.55), mp = KL(-3.2, 0, -2.85);
      if (tagIs('cakes')) {
        const s0 = subT('cakes'), st = t - s0, tP = wd('pancakes', 0, 0.8) - s0, land = spr(st - tP + 0.2, 4, 0.55);
        const pp = KT.clone().add(v3(0.55, TABLE_H, 0.55)); show(PANCAKES); PANCAKES.position.copy(pp).add(v3(0, 0.25 * (1 - Math.min(1, land)), -0.25 * (1 - Math.min(1, land)))); steam(pp.clone().add(v3(0, 0.6, 0)), t);
        S('mom', KT.clone().add(v3(0.45, 0, -0.75)), PI, { t, hold: 0.9 - 0.2 * Math.min(1, land), headX: 0.45, face: 'sad', calm: true });
        S('dan', chairDan.clone().add(v3(0, 0.02, 0)), 0, { t, sit: true, face: 'happy', headX: 0.3 });
        cam(); return;
      }
      show(PAN); const flip = pop(t - tMr, 5, 0.42) * (1 - spr(t - tMr - 0.35, 4, 0.6));
      S('mom', mp, lerp(0, -0.95, turn), { t, face: 'sad', headX: 0.2, headY: 0, lookAt: 'cam', lookW: 0.4, hold: 0.75 + 0.25 * flip, calm: true }); // fix list: she turns TO the lens (on her way to the table); a light pull of the head to the lens, eyes down, keeps her 3/4 face (an idle head turn swung it away just before 'Mom') // fix list: she turns TO the lens (on her way to the table), not her back to us
      CH.mom.g.updateMatrixWorld(true); PAN.position.copy(handPos('mom', 'R', 1.0)); PAN.rotation.set(0.5 * flip, CH.mom.g.rotation.y, 0);
      if (turn < 0.5) steam(PAN.position.clone().add(v3(0, 0.1, 0)), t);
      cam();
    },
    // 12 --- but she wouldn't look at me: OTS onto Mom at the window; not once: Daniel at the table
    12: (u, t, d) => {
      look('office', KT); show(TABLE, ...CH2, HOOKS, PANCAKES); // QA_LOOK: no STOVE here (a black void cube mid-pan) PANCAKES.position.copy(KT).add(v3(0.55, TABLE_H, 0.55)); warm.position.copy(KL(-1.2, 3.6, -1.6)); warm.intensity = 2.2;
      const tL = wd('look', 0, 0.3), away = snap(t / d, (tL - 0.1) / d, 3, 0.6);
      S('mom', KL(1.9, 0, 0.2), lerp(PI - 0.45, PI - 0.95, away), { t, face: 'sad', headX: 0.1 + 0.12 * away, act: [[0, 'hold', { w: 0.6, upper: true }]], calm: true }); // fix list: by the table, her face to us; on 'look' she turns her face away to 3/4, eyes down (was her back at the window)
      S('dan', chairDan.clone().add(v3(0, 0.02, 0)), 0, { t, sit: true, face: tagIs('dan') ? 'worried' : 'normal', lookAt: head0('mom'), lookW: 0.9 });
      cam();
    },
    // 13 --- Dad wasn't even home: his empty chair, then the empty hook
    13: (u, t) => {
      look('office', KT); show(TABLE, ...CH2, HOOKS, PANCAKES); // QA_LOOK: no STOVE here (a black void cube mid-pan) PANCAKES.position.copy(KT).add(v3(0.55, TABLE_H, 0.55)); warm.position.copy(KL(-2.0, 3.6, -1.6)); warm.intensity = 2.4;
      warm2.position.copy(chairDad).add(v3(0.9, 2.2, 2.0)); warm2.intensity = 1.6; // the window light on his empty chair
      cam();
    },
    // 14 --- I found him down at the harbour (Daniel walks out along the pier) / painting something under a big blue tarp
    14: (u, t, d) => {
      look('day', A.boat); harbour();
      if (tagIs('dad')) {
        const s0 = subT('dad'), st = t - s0, p = DADP;
        tarpSet(0.62, 0); hideNames(); show(PAINT, BRUSH, LADDER); PAINT.position.copy(v3(p.x - 1.6, DECK, p.z + 0.1));
        const stroke = Math.sin(st * 5.2);
        S('dad', p, -PI / 2 - 0.35, { t, face: 'normal', hold: 0.9 + 0.25 * stroke, headX: 0.12, calm: true });
        CH.dad.g.updateMatrixWorld(true); BRUSH.position.copy(handPos('dad', 'R', 1.05)); BRUSH.rotation.set(0, -PI / 2, 0.4 + 0.3 * stroke);
        warm.position.copy(p).add(v3(0.5, 3.0, 0.3)); warm.color.set(0x9ab8ff); warm.intensity = 2.2; // light through the blue canvas
        warm2.position.copy(p).add(v3(0.2, 2.0, 2.2)); warm2.intensity = 1.5; // bounce off the water onto his face
        cam(); return;
      }
      tarpSet(0.62, 0);
      const a = v3(A.dan.x - 1.2, DECK, -12), b = v3(A.dan.x - 0.6, DECK, -12 - 1.9 * CUR.d), tH = wd('harbor', 0, 0.4);
      walk('dan', a, b, u, t, { speed: 8, face: t > tH ? 'worried' : 'normal', look: 0.5 });
      walk('c30', v3(-2.2, DECK, -22), v3(-2.4, DECK, -16), u, t, { speed: 6 }); S('c31', v3(3.0, DECK, -24.5), PI / 2, { t, hold: 0.5, lookAt: 'near' });
      cam();
    },
    // 15 --- when he saw me (Dad caught), he pulled the tarp down fast (OTS from behind Daniel)
    15: (u, t, d) => {
      look('day', A.boat); harbour(); hideNames(); show(LADDER, PAINT); PAINT.position.copy(v3(DADP.x - 1.6, DECK, DADP.z + 0.1));
      const tSaw = wd('saw', 0, 0.12), tMe = wd('me', 0, 0.2), tPu = wd('pulled', 0, 0.4), tD = wd('down', 0, 0.6), tF = wd('fast', 0, 0.8), p = DADP;
      const pull = snap(t / d, (tD - 0.12) / d, 6, 0.45), lift = 0.62 * (1 - Math.min(1, snap(t / d, (tD - 0.3) / d, 6, 0.45)));
      tarpSet(Math.max(0, lift), Math.min(1, pull));
      const dpos = v3(DADP.x - 2.5, DECK, DADP.z + 3.6); // Daniel on the pier head above and behind him
      const turn = snap(t / d, tSaw / d, 3, 0.6), grab = snap(t / d, (tPu - 0.05) / d, 5, 0.45), back = snap(t / d, (tF - 0.1) / d, 4, 0.55);
      S('dad', p, lerp(-PI / 2 - 0.35, -PI / 2 - 1.3, turn) + 1.1 * grab - 0.8 * back, { t, face: t > tF ? 'happy' : t > tMe ? 'shock' : 'normal', scared: 0.2 * snap(t / d, tMe / d, 5, 0.5) * (1 - grab),
        reach: grab * (1 - 0.7 * pull) * (1 - back), hold: t < tPu ? 0.8 : 0, lookAt: t > tSaw ? danHead0(dpos) : null, lookW: 0.9 * (1 - 0.6 * grab * (1 - back)) });
      if (t < tPu) { show(BRUSH); CH.dad.g.updateMatrixWorld(true); BRUSH.position.copy(handPos('dad', 'R', 1.05)); BRUSH.rotation.set(0, -PI / 2, 0.4); } // then behind his back
      S('dan', dpos, Math.atan2(-(p.x - dpos.x), -(p.z - dpos.z)), { t, face: 'worried', lookAt: head0('dad'), lookW: 0.8 });
      warm.position.copy(p).add(v3(0.5, 3.0, 0.3)); warm.color.set(0x9ab8ff); warm.intensity = 2.2 * (1 - pull) + 0.6;
      warm2.position.copy(p).add(v3(0.2, 2.0, 2.2)); warm2.intensity = 1.5;
      cam();
    },
    // 16 --- at noon (the PICKING DAY banner) the whole town came to the dock (the crowd walks out along the pier)
    16: (u, t, d) => {
      look('day', tagIs('crowd') ? v3(0, DECK, -32) : A.banner); harbour(); show(BANNER); flutter(BANNER, t); tarpSet(0, 0);
      if (!tagIs('crowd')) { cam(); return; }
      const s0 = subT('crowd'), st = t - s0;
      let n = 0;
      for (let row = 0; row < 7; row++) for (let k = 0; k < 5; k++) {
        const id = 'c' + n++; if (n > 34) break; const x = -3.0 + k * 1.5 + (row % 2) * 0.6 + (hash(row, k) - 0.5) * 0.4, z0 = -36.5 + row * 1.9 + (hash(k, row) - 0.5) * 0.6;
        walk(id, v3(x, DECK, z0 + 5), v3(x, DECK, z0 - 2.5), clamp((t - s0 + 1.4) / 4.5), t, { speed: 6.5, sad: hash(row, k + 3) > 0.7, look: hash(k, row + 9) > 0.6 ? 0.4 : 0 });
      }
      const z1 = -33.8 - 2.5 * clamp((st + 1.4) / 4.5);
      walk('mia', v3(-1.0, DECK, -31 + 0.4), v3(-1.0, DECK, -33.5), clamp((st + 1.4) / 4.5), t, { speed: 6, face: 'worried' });
      walk('mom', v3(-1.9, DECK, -31), v3(-1.9, DECK, -33.5), clamp((st + 1.4) / 4.5), t, { speed: 6, face: 'sad', sad: true });
      walk('dan', v3(-0.3, DECK, -29.8), v3(-0.3, DECK, -32.3), clamp((st + 1.4) / 4.5), t, { speed: 6, face: 'worried' });
      walk('dad', v3(-3.0, DECK, -31.2), v3(-3.0, DECK, -33.7), clamp((st + 1.4) / 4.5), t, { speed: 6, face: 'normal' });
      keyLight(v3(0, DECK + 2.0, -34), 9, v3(0.6, 1.6, -4.5)); // QA_LOOK: the low sun is behind them: a warm bounce in front so the wall of faces reads
      cam();
    },
    // 17 --- the mayor held up (on the podium, the tarped boat behind him) a big bowl full of names (CRASH on "bowl")
    17: (u, t, d) => {
      look('day', A.mayor); harbour(); tarpSet(0, 0); show(BOWL);
      const tH = wd('held', 0, 0.2), up = snap(t / d, (tH - 0.05) / d, 4, 0.5), mp = A.mayor.clone().setY(MAYOR_Y);
      S('mayor', mp, PI, { t, face: 'f_c_neutral', hold: 0.6 * (1 - up), armsUp: up, headX: -0.18 * up, calm: true });
      CH.mayor.g.updateMatrixWorld(true); const hl = handPos('mayor', 'L', 1.0), hr = handPos('mayor', 'R', 1.0);
      BOWL.position.copy(hl).add(hr).multiplyScalar(0.5).lerp(mp.clone().add(v3(0, HEAD.mayor + 0.62, 0.18)), up); BOWL.rotation.set(0, t * 0.05, 0); // up over his head (his face stays clear)
      crowdAll(t, { look: mayorHead(), lookW: 0.8 }); family(t);
      S('dan', A.dan, 0, { t, face: 'worried', lookAt: BOWL.position, lookW: 0.8 });
      keyLight(mp.clone().setY(mp.y + HEAD.mayor), 2.2, v3(0.8, 0.2, 2.0)); cam();
    },
    // 18 --- but he didn't even put his hand in: the hand hovers over the bowl and rests flat on the rim
    18: (u, t, d) => {
      look('day', A.mayor); harbour(); tarpSet(0, 0); show(BOWL);
      const tH = wd('hand', 0, 0.55), rest = snap(t / d, (tH - 0.05) / d, 4, 0.55), mp = A.mayor.clone().setY(MAYOR_Y);
      S('mayor', mp, PI, { t, face: 'f_c_smug', headX: 0.25, calm: true, hold: 0.55 });
      CH.mayor.g.updateMatrixWorld(true); const hl = handPos('mayor', 'L', 1.0); armQ('mayor', 'ArmR', 0.95 - 0.18 * rest + 0.06 * Math.sin(t * 3) * (1 - rest), 0, -0.5); // across his front, over the bowl, then down onto the rim
      BOWL.position.copy(mp).add(v3(0.1, 0.78, 0.6)); BOWL.rotation.set(0, 0.3, 0); // hugged in his left arm at the belly; the right hand comes over the rim
      crowdAll(t, { look: BOWL.position, lookW: 0.6 }); family(t, { look: BOWL.position });
      S('dan', A.dan, 0, { t, face: 'worried', lookAt: BOWL.position, lookW: 0.8 });
      keyLight(BOWL.position, 2.4, v3(0.6, 0.8, 1.2)); cam();
    },
    // 19 --- he just looked right at me (the mayor) / everyone turns to Daniel (OTS) / "Daniel" (CRASH)
    19: (u, t, d) => {
      look('day', A.dan); harbour(); tarpSet(0, 0); show(BOWL);
      const tR = wd('right', 0, 0.2), tMe = wd('me', 0, 0.3), tDn = wd('daniel', 0, 0.55), mp = A.mayor.clone().setY(MAYOR_Y), dh = danHead();
      S('mayor', mp, PI, { t, face: t > tR ? 'f_c_smug' : 'f_c_neutral', hold: 0.6, talk: t > tDn - 0.1, lookAt: dh, lookW: snap(t / d, 0.02, 2.2, 0.55) });
      CH.mayor.g.updateMatrixWorld(true); BOWL.position.copy(handPos('mayor', 'L', 1.0)).add(v3(0.3, -0.35, 0.3));
      const turnAll = k => snap(t / d, (tMe - 0.25 + 0.08 * k) / d, 2.6, 0.6);
      for (const [j, c] of CROWD.entries()) S(c.id, c.p, c.ry, { t, lookAt: dh, lookW: 0.3 + 0.7 * turnAll(j % 5), face: t > tDn ? 'f_c_shock' : 'normal' });
      family(t, { look: dh, mia: t > tDn ? 'scared' : 'worried', mom: 'sad', dad: 'normal' });
      const sc = t > tDn ? 0.25 + 0.2 * snap(t / d, (tDn + 0.4) / d, 4, 0.5) : 0;
      S('dan', A.dan.clone().add(v3(0, 0, 0.35 * snap(t / d, (tDn + 0.3) / d, 3, 0.6))), 0, { t, face: t > tDn + 0.55 ? 'scared' : t > tDn ? 'shock' : 'worried', scared: sc, lookAt: mayorHead(), lookW: 0.85 });
      keyLight(dh, 3.0, v3(-0.4, 0.5, -2.0)); cam();
    },
  };
  // a character's head centre without touching the frame's pose (for lookAt targets set before that character is staged)
  function head0(id) { const c = CH[id]; return c.g.visible ? head(id) : (id === 'mia' ? BL(-3.0, 2.4, -3.65) : id === 'dan' ? BL(-3.95, 2.55, -3.65) : id === 'mom' ? KL(1.0, 2.0, -3.3) : id === 'dad' ? DADP.clone().add(v3(0, HEAD.dad, 0)) : v3(0, 2, 0)); }
  function danHead0(p) { return p.clone().setY(p.y + HEAD.dan); }

  // ================================================================================================ THE CUT (sub-shots on words)
  const dh = H3(A.dan, 'dan'), mh = [A.mayor.x, MAYOR_Y + HEAD.mayor, A.mayor.z];
  const edgeH = [A.edge.x, DECK + HEAD.dan - 0.05, A.edge.z + 0.5];
  const P19 = (() => { const m = v3(...mh), w = v3(...dh).sub(m).normalize(); return [m.x + 3.3 * w.x - 0.9 * w.z, m.y + 3.3 * w.y + 0.1, m.z + 3.3 * w.z + 0.9 * w.x]; })(); // 3.3 u down the mayor->Daniel line
  const sallyDad = [A.sally.x + 0.3, 0.93 + HEAD.dad, A.sally.z - 1.2]; // on the foredeck, the wheelhouse behind him
  const sub = {
    0: [
      { P: [34, 16, -70], L: [0, 3, -20], L1: [-6, 3, -21], push: 0.10, roll: [0, 1.5], fov: 48 },                                       // 0a WS: the town on the sea at sundown
      { at: 'every', tag: 'plaque', L: [A.plaque.x, A.plaque.y + 1.72, A.plaque.z], a: 0, e: -14, r: 1.75, push: 0.12, fov: 36 },          // 0b the plaque: a name every seven years
      { at: 'kid', tag: 'dan', L: edgeH, a: azF(0.15, 25), e: -16, r: 3.2, push: 0.08, roll: [0, -1.5], fov: 40 },                         // 0c Daniel at the edge, looking down
    ],
    1: [{ P: [-8.6, 33, -21.2], L: [-8.6, 0, -27.0], push: 0.04, crash: 0.15, crashAt: 'monster', roll: [0, 1.5], fov: 46 }],              // 1a TOP-DOWN (pitch -80): the serpent glides under the two west trawlers (fix list: was a 27 deg oblique from 31 m, the card a purple smear)
    2: [{ L: dh, a: azF(0, 10), e: -14, r: 3.0, push: 0.06, crash: 0.45, crashAt: 'me', fov: 42 }],                                       // 2a CRASH on "me"
    3: [
      { fr: 'BED', L: [1.5, 1.82, -3.72], a: azF(0, -20), e: -6, r: 3.0, push: 0.08, fov: 42 },                                          // 3a through the window, low
      { at: 'who', tag: 'who', fr: 'BED', P: [2.3, 2.1, -1.75], L: [1.1, 2.45, -8.6], P1: [2.15, 2.15, -2.2], L1: [1.0, 2.5, -8.6], fov: 42 },    // 3b OTS: the harbour, the tarp boat under the lamp
    ],
    4: [
      { L: [A.work.x + 0.2, DECK + 1.9, A.work.z - 0.5], a: 62, e: -6, r: 11.0, pan: 10, roll: [0, 1.5], fov: 42 },                             // 4a everybody here fishes
      { at: 'my', tag: 'dad', L: sallyDad, a: azF(-PI / 2 - 0.25, 22), e: -10, r: 3.6, push: 0.08, fov: 42 },                             // 4b my dad too: Dad on SALLY
    ],
    5: [
      { fr: 'WRECK', P: [2.4, 1.3, -4.2], L: [-0.6, 2.1, 4.6], push: 0.10, roll: [0, 2], fov: 38 }, // QA_LOOK: was P (3.2,3.4,-13.5) fov 42, SALLY and Dad tiny                                       // 5a SALLY heading for the rocks
      { at: 'rocks', tag: 'broken', fr: 'WRECK', L: [0.2, 0.4, -4.6], a: 30, e: 40, r: 12.5, crash: 0.30, roll: [0, -1.5], fov: 44 },        // 5b CRASH: broken in half
    ],
    6: [
      { L: [chairDad.x, chairDad.y + 2.0, chairDad.z], a: 0, e: -8, r: 3.4, push: 0.08, fov: 40 },                                       // 6a Dad: "We can't fix it"
      { at: 'and', tag: 'wallet', L: [KT.x - 0.27, KT.y + TABLE_H + 0.62, KT.z - 0.62], a: 8, e: -4, r: 1.75, push: 0.10, fov: 40 },              // 6b TOP-DOWN: the empty wallet
    ],
    7: [
      { P: [DAN_WIN.x - 2.6, E.gy(DAN_WIN.x - 2.6, DAN_WIN.z - 10.6) + 0.9, DAN_WIN.z - 10.6], L: [DAN_WIN.x, DAN_WIN.y + 0.2, DAN_WIN.z + 0.6], push: 0.08, roll: [0, 1], fov: 44 }, // 7a the house, the banner: the night before
      { at: 'sister', tag: 'bed', fr: 'BED', L: [-3.3, 1.95, -3.4], a: 4, e: -5, r: 3.8, push: 0.10, fov: 44 },                           // 7b Daniel in bed; Mia climbs in beside him
    ],
    8: [{ fr: 'BED', L: [-3.2, 2.1, -3.65], a: 12, e: -5, r: 3.0, push: 0.12, fov: 38 }],                                            // 8a past Daniel's head: Mia shaking
    9: [{ fr: 'BED', L: [-3.0, 2.1, -3.62], a: -10, e: -6, r: 2.1, push: 0.06, crash: 0.25, crashAt: 'pick', fov: 36 }],                   // 9a Mia: "What if they pick me?"
    10: [{ fr: 'BED', L: [-3.8, 2.3, -3.6], a: 26, e: -8, r: 2.5, push: 0.08, fov: 38 }],                                              // 10a Daniel: "Then I'll jump in for you"
    11: [
      { L: [KIT.x - 3.1, KIT.y + 1.72, KIT.z - 2.85], a: 116, e: 6, r: 2.5, push: 0.08, fov: 44 },                                       // 11a Mom at the stove (3/4 face), turns to us with the pan (fix list: was her back)
      { at: 'favorite', tag: 'cakes', L: [KT.x + 0.55, KT.y + TABLE_H + 0.45, KT.z + 0.45], a: 92, e: -3, r: 2.3, push: 0.12, fov: 36 },     // 11b the pancakes land
    ],
    12: [
      { P: [chairDan.x + 0.05, chairDan.y + 2.05, chairDan.z + 1.35], L: [KIT.x + 1.55, KIT.y + 1.8, KIT.z + 0.6], push: 0.08, fov: 42 },    // 12a OTS over Daniel onto Mom's face: she won't look at him
      { at: 'not', tag: 'dan', L: [chairDan.x, chairDan.y + 1.72, chairDan.z], a: 228, e: -2, r: 2.0, push: 0.10, roll: [0, -1], fov: 38 },   // 12b Daniel: not once
    ],
    13: [{ L: [chairDad.x, chairDad.y + 1.3, chairDad.z], L1: [KIT.x - 4.4, KIT.y + 2.6, KIT.z - 4.4], P: [KT.x + 0.6, KT.y + 2.0, KT.z + 2.6], P1: [KT.x - 1.6, KT.y + 2.2, KT.z + 0.4], roll: [0, 1.5], fov: 40 }], // 13a empty chair -> empty hook
    14: [
      { L: [A.dan.x - 1.0, DECK + 1.8, -13], trk: ['dan', [0, 1.8, 0], 1], a: 180, e: -10, r: 3.6, push: 0.06, fov: 40 },                  // 14a Daniel walks out along the pier
      { at: 'painting', tag: 'dad', P: [DADP.x + 0.75, DADP.y + 1.9, DADP.z + 3.3], L: [DADP.x + 0.55, DADP.y + 1.85, DADP.z - 0.1], push: 0.10, fov: 40 }, // 14b Dad painting under the tarp (QA_STORY: was from behind him, no brush and no tarp read; now his profile, the brush and the lifted blue tarp)
    ],
    15: [
      { P: [DADP.x + 0.3, DADP.y + 1.55, DADP.z + 2.55], L: [DADP.x, DADP.y + HEAD.dad - 0.05, DADP.z], push: 0.08, fov: 38 },                        // 15a Dad is caught
      { at: 'pulled', P: [DADP.x + 0.6, DADP.y + 2.15, DADP.z + 4.3], L: [DADP.x + 0.5, DADP.y + 1.8, DADP.z - 0.1], push: 0.10, roll: [0, -1.5], fov: 44 }, // 15b from the water off the bow end: Dad and the big blue tarp as he yanks it down (QA_STORY: was OTS behind Daniel, his head covered the tarp and the yank never read)
    ],
    16: [
      { L: [A.banner.x, A.banner.y + 3.8, A.banner.z], a: 30, e: -20, r: 10.5, push: 0.10, fov: 40 },                                      // 16a the PICKING DAY banner
      { at: 'whole', tag: 'crowd', P: [0.6, DECK + 1.2, -41.5], L: [0, DECK + 2.0, -30], push: 0.08, fov: 44 },                             // 16b the whole town walks out
    ],
    17: [
      { L: [mh[0], mh[2] === undefined ? 0 : mh[1] + 0.35, mh[2]], a: azF(PI, -15), e: -14, r: 3.2, push: 0.10, fov: 44 },                                                                      // 17a LOW: the mayor holds it up
      { at: 'big', L: [A.mayor.x, MAYOR_Y + HEAD.mayor + 0.95, A.mayor.z + 0.35], a: 6, e: -22, r: 2.4, push: 0.06, crash: 0.25, crashAt: 'bowl', fov: 36 }, // 17b CRASH: the bowl
    ],
    18: [{ L: [A.mayor.x + 0.05, MAYOR_Y + 1.45, A.mayor.z + 0.6], a: -22, e: 24, r: 2.4, push: 0.12, fov: 40 }],             // 18a the hand rests on the rim
    19: [
      { L: mh, P: P19, push: 0.10, fov: 40 },                                                                     // 19a the mayor: he already knows (QA_STORY: on his eyeline from Daniel, so he looks right into the lens on "right at me"; was azF(PI, -20), he looked off-frame)
      { at: 'me', P: [A.mayor.x + 0.55, MAYOR_Y + 2.75, A.mayor.z - 0.5], L: dh, push: 0.08, roll: [0, 1.5], fov: 44 },        // 19b OTS: everyone turns to Daniel
      { at: 'daniel', L: dh, a: azF(0, 15), e: -8, r: 2.4, crash: 0.40, fov: 38 },                                                            // 19c CRASH: "Daniel"
    ],
  };

  // Dad's avatar wears a pink bear "Mailman Bag": off in every act-1 frame (only while an act-1 shot runs: other acts unchanged)
  const BAG = []; CH.dad.g.traverse(n => { if (/Mailman_Bag/i.test(n.name)) BAG.push(n); });
  for (const o of BAG) { let v = o.visible; o.userData._h = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._h === E.T ? false : v; }, set(x) { v = x; } }); }
  for (const k of Object.keys(shots)) { const f = shots[k]; shots[k] = (u, t, d, i) => { for (const o of BAG) o.userData._h = E.T; return f(u, t, d, i); }; }

  return {
    lines: [0, 19], shots, sub,
    events(H) {
      // Only the object sounds whose SOURCE is one of this act's own stand-ins (cues.js finds sets/asset sources and the
      // characters itself, and writes boom / drone / zoom / sting / beds). Ids and gains follow cues.js OBJ; each object is
      // on screen at that moment by construction (the shot that shows it is running).
      const s = (i, k) => H.sub(i, k);
      H.push(s(1, 0), 'rumble', { dur: +(s(2, 0) - s(1, 0)).toFixed(2), g: 0.6 });   // 1a: the shape under the boats (SHADOW)
      H.push(H.W(5, 'rocks') - 0.04, 'hit', { g: 0.6 });                              // 5b: SALLY on the rocks (WRECKB)
      H.push(H.W(5, 'rocks') - 0.02, 'splash', { size: 0.8, g: 0.7 });                 //     the spray
      H.push(H.W(5, 'broke'), 'crack', { g: 0.9 });                                   //     the hull splits
      H.push(H.W(5, 'half'), 'boat_creak', { g: 0.7 });                               //     the halves grind
      H.push(H.W(6, 'buy'), 'coins', { g: 0.6 });                                     // 6b: the coins out of the wallet (WALLET)
      H.push(s(11, 0), 'sizzle', { dur: +(s(11, 1) - s(11, 0)).toFixed(2), g: 0.8 });  // 11a: the pan on the stove (PAN / STOVE)
      H.push(H.W(11, 'pancakes'), 'plate', { g: 0.8 });                               // 11b: the plate lands (PANCAKES)
      H.push(H.W(17, 'big') + 0.05, 'bowl', { g: 0.8 });                              // 17b: the bowl of names (BOWL)
      H.push(H.W(17, 'mayor'), 'creak', { g: 0.6 });                                  // 17a: the podium boards as he shifts (he is in frame; the podium's foot is not)
    },
  };
}
