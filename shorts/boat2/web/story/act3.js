// "Dad's New Boat" — act 3: lines 40-58 (the climb, the jaws, the knife, the sail; Dad yells for his boat; out to sea).
// Contract: export default (E) => ({ lines: [40, 58], shots, sub, events(H) })  (docs/ENGINE.md). Follows docs/shotlist.md
// (act 3) in the lake grammar: close / low / OTS, cuts on words, linear push-ins, crash zooms only on story words.
//  40 She threw me the rope.   41 "Climb, Daniel!" she screamed.   42 I climbed as fast as I could.
//  43 A giant mouth came up out of the water.   44 It snapped shut right where my feet had just been.
//  45 Mia grabbed Dad's fishing knife and cut the rope that tied the boat to the dock.   46 The wind filled the sail, and we started moving.
//  47 "Stop them!" the mayor yelled.   48 Dad ran down the dock, yelling.   49 But he wasn't yelling my name.
//  50 He was yelling for his boat.   51 Mom just stood there and cried.   52 We sailed out past the rocks, and we never went back.
//  53 I promised I'd save Mia.   54 But she saved me first.   55 Now it's just me and Mia.   56 And Mia is eight.
//  57 In seven years, Dad would've wanted a bigger boat.   58 So we took this one.
//
// WHAT THIS ACT READS FROM sets.js (E.SET), each with a code-built FALLBACK in this file so the act always renders:
//   SET.boat        Dad's new boat (bt2_boat_new). Empties used if present: BowTip SternTip TillerSpot RailSpotF ClimbSpotF
//                   CleatStern MastTop, pivots Sail/Boom/Tiller, meshes SailFurled/SailFull. Name meshes NameF_* / NameB_*.
//   SET.jaws        bt2_monster_jaws (pivots JawUpper / JawLower, rest open, 0 = shut).
//   SET.knife       bt2_knife (Grip empty).          SET.key  bt2_boat_key.
//   SET.pier / SET.pierHead   the pier (deck y SET.pierDeck, default 1.6) and its T head (map: docs/shotlist.md §0.1).
//   SET.moorBollard (Object3D, the bollard the mooring line is tied to), SET.lighthouse, SET.breakwater, SET.trawlers ([...]).
//   SET.plaque + SET.plaqueState(state) (act1's memorial plaque; state 'after' = "2025 DANIEL" + blank "2032" row).
// Every fallback lives in one group that is only drawn on lines 40-58 (scene.onBeforeRender gate below), so nothing
// built here can show up in acts 1-2. The boat's pose is driven here on lines 40-58 and restored for the other lines.
export default function act3(E) {
  const faceTo = (a, b) => E.face2(a, b) + PI; // ry that turns a character at a to look at b (face2 points local +Z)
  const { THREE, PI, v3, clamp, lerp, ease, spr, pop, snap, rng, S, walk, look, cam, CH, SET, TRACK, wd, CUR, world, scene,
    canvasTex, std, addBox, planks, tex, G, place, warm, setWindows, glowTex, LAMPS, face2, tagIs, subT, TIMING } = E;
  const A3 = new THREE.Group(); A3.name = 'act3_fallbacks'; world.add(A3);

  // ======================================================================================================================
  // ACT-3 LIGHT: the sun goes down through the act (the lake's variety, not one dusk). Looks used only here, so they are
  // registered here (E.LOOKS / E.SKIES are the engine's tables; same fields as sets.js LOOKS), keeping hemi <= 1.1:
  //   40-44 a3storm  the monster: a grey-teal squall, the sun gone behind slate cloud, cold key, warm practicals on faces
  //   45-46 a3gold   the rescue: the cloud breaks, a deep low golden sun (the knife, the sail filling)
  //   47-52 dusk     the pier, the rocks: the lake's pink-orange dusk (the engine look)
  //   53-56 a3blue   out at sea: blue hour, a last orange band on the horizon, the first stars and the moon
  //   57-58 night    the lake's moonlit night
  // ======================================================================================================================
  const { SKIES, paintSky, LOOKS } = E;
  const SUN_STORM = v3(-30, 34, -42), SUN_GOLD = v3(-52, 9, -36), SUN_BLUE = v3(-52, 3, -40);
  if (!SKIES.a3storm) SKIES.a3storm = paintSky({ seed: 71, sunAt: SUN_STORM, below: '#3e5054', haze: 'rgba(120,142,142,0.85)',
    grad: [[0, '#141e24'], [0.35, '#24363c'], [0.7, '#3e585c'], [0.9, '#6a8486'], [1, '#93a8a4']],
    glow: [[520, 'rgba(170,196,196,0.22)'], [160, 'rgba(210,226,222,0.25)']],
    clouds: { n: 64, pow: 0.8, shade: 'rgba(16,24,28,0.96)', body: 'rgba(52,70,76,0.94)', rim: 'rgba(150,176,174,0.7)' },
    hills: [['rgba(30,42,46,0.8)', 26, 22, 3], ['rgba(16,24,28,0.92)', 15, 12, 7]] });
  if (!SKIES.a3gold) SKIES.a3gold = paintSky({ seed: 83, sunAt: SUN_GOLD, below: '#9a6030', haze: 'rgba(255,176,80,0.9)',
    grad: [[0, '#2c2a48'], [0.35, '#5a3e4e'], [0.65, '#9c5834'], [0.86, '#d88a36'], [0.96, '#f4ac48'], [1, '#ffcc78']],
    glow: [[760, 'rgba(255,160,50,0.6)'], [260, 'rgba(255,200,90,0.85)'], [56, 'rgba(255,244,200,1)'], [30, 'rgba(255,255,240,1)']],
    clouds: { n: 60, pow: 1.35, shade: 'rgba(70,44,46,0.94)', body: 'rgba(160,88,56,0.92)', rim: 'rgba(255,206,110,1)' },
    cirrus: [24, 'rgba(255,196,110,0.45)'],
    hills: [['rgba(96,58,40,0.7)', 26, 22, 3], ['rgba(52,32,26,0.88)', 15, 12, 7]] });
  if (!SKIES.a3blue) SKIES.a3blue = paintSky({ seed: 97, sunAt: SUN_BLUE, below: '#1c2440', haze: 'rgba(214,128,96,0.75)', stars: 700,
    grad: [[0, '#040a1c'], [0.4, '#0e1c40'], [0.7, '#22366c'], [0.86, '#4a5288'], [0.95, '#b0707a'], [1, '#f0985a']],
    glow: [[560, 'rgba(255,120,70,0.35)'], [180, 'rgba(255,160,100,0.5)']],
    clouds: { n: 26, shade: 'rgba(14,20,44,0.9)', body: 'rgba(40,50,92,0.85)', rim: 'rgba(240,150,140,0.55)', alpha: 0.85 },
    hills: [['rgba(22,26,50,0.85)', 24, 22, 3], ['rgba(10,12,28,0.95)', 14, 12, 7]] });
  Object.assign(LOOKS, {
    a3storm: { sky: 'a3storm', fog: [0x4a5e62, 34, 175], hemi: [0x8aa6ac, 0x2a2a28, 0.95], sun: [0xc6dcd8, 1.7, SUN_STORM], exp: 1.12, night: false, water: 0x7a9094, amb: 'storm',
      grade: 'saturate(1.08) contrast(1.2) brightness(1.0)', bloom: [0.66, 3.2, 0.45],
      waterLook: { deep: 0x0e2428, shallow: 0x2c4c4e, foam: 0xdce8e6, glint: 0.9, fmin: 0.46, fmax: 0.95 } },
    a3gold: { sky: 'a3gold', fog: [0xc07a44, 48, 240], hemi: [0xa89ccc, 0x6a4020, 0.9], sun: [0xffa848, 3.7, SUN_GOLD], exp: 1.04, night: false, water: 0xb08460, amb: 'dusk',
      grade: 'saturate(1.34) contrast(1.16) sepia(0.12)', bloom: [0.6, 3.0, 0.72],
      waterLook: { deep: 0x3a2628, shallow: 0x8a5a36, foam: 0xffe6c0, glint: 6, fmin: 0.5, fmax: 1 } },
    a3blue: { sky: 'a3blue', fog: [0x26305a, 40, 200], hemi: [0x7a92d4, 0x2a2232, 1.05], sun: [0xff9a6a, 1.3, SUN_BLUE], exp: 1.18, night: true, water: 0x8a98c4, amb: 'night',
      grade: 'saturate(1.16) contrast(1.15) brightness(1.04)', bloom: [0.7, 3.4, 0.72],
      waterLook: { deep: 0x0c1834, shallow: 0x283a6a, foam: 0xc8d0f0, glint: 2.6, fmin: 0.6, fmax: 1 } },
  });
  // practicals per look: [halo/pool, portholes, mast lamp, trawler windows, town windows (null = the look's own)]
  const GLOWS = { dusk: [0.85, 1.1, 1.6, 1.0, 0.55], night: [1, 2.0, 2.4, 1.6, null], a3storm: [0.8, 1.2, 1.6, 1.0, 0.6], a3gold: [0.45, 0.7, 1.1, 0.7, 0.3], a3blue: [1, 1.7, 2.3, 1.4, null] };
  const DECK = SET.deckY ?? SET.pierDeck ?? 1.6;                     // pier deck height (water y = 0)
  const T = (i, w, n = 0) => { const W = TIMING.timing[i].words.filter(o => o.w.toLowerCase().replace(/[^a-z0-9']/g, '') === w); return (W[n] || W[0]).s; }; // absolute word time
  const LS = i => TIMING.timing[i].start - 0.05;          // the line's shot start (absolute)
  const LE = i => (i + 1 < TIMING.timing.length ? TIMING.timing[i + 1].start - 0.05 : TIMING.total + 1.6);
  const r3 = rng(4040);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
  const mesh = (geo, mat, parent = A3, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // ======================================================================================================================
  // textures (code-drawn, lake style: weathered, never flat colour on big surfaces)
  // ======================================================================================================================
  const noiseFill = (g, w, h, base, n, a, sz, seed) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${a * r()})`; const s = sz * (0.3 + r()); g.beginPath(); g.ellipse(r() * w, r() * h, s, s * (0.4 + r() * 0.6), r() * 3, 0, 2 * PI); g.fill(); } };
  const hullT = canvasTex(1024, 512, (g, w, h) => { // plank seams along the hull (v = across), brush grain, a few scuffs
    noiseFill(g, w, h, '#ffffff', 900, 0.05, 10, 7);
    for (let k = 1; k < 12; k++) { const y = k * h / 12; g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(0, y - 1.5, w, 3); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y + 1.5, w, 2); }
    const r = rng(9); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 20 + r() * 120, 1 + r() * 1.5); }
  });
  const wood = (base, seed) => planks(base, seed);
  const ropeT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#b89a6a'; g.fillRect(0, 0, w, h); for (let y = -w; y < h + w; y += 10) { g.strokeStyle = 'rgba(70,50,25,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * 0.7); g.stroke(); g.strokeStyle = 'rgba(255,240,200,0.3)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y + 4); g.lineTo(w, y + 4 + w * 0.7); g.stroke(); } });
  ropeT.wrapS = ropeT.wrapT = THREE.RepeatWrapping;
  const ropeM = M(0xffffff, { map: ropeT, roughness: 0.9 });
  // close-up rope (45b ECU): three twisted strands with dark grooves, tiled along the length so the lay reads at 1 m
  const strandT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#c4a272'; g.fillRect(0, 0, w, h);
    for (let k = -2; k < 10; k++) { const x = k * 32; g.fillStyle = 'rgba(255,236,196,0.35)'; g.beginPath(); g.moveTo(x + 6, 0); g.lineTo(x + 20, 0); g.lineTo(x + 20 + 32, h); g.lineTo(x + 6 + 32, h); g.fill();
      g.strokeStyle = 'rgba(60,40,18,0.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, h); g.stroke(); }
    const r = rng(14); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '80,56,28' : '255,240,210'},${0.1 + r() * 0.2})`; g.fillRect(r() * w, r() * h, 6 + r() * 10, 1); } });
  strandT.wrapS = strandT.wrapT = THREE.RepeatWrapping; strandT.repeat.set(26, 1);
  const ropeEcuM = M(0xffffff, { map: strandT, roughness: 0.85 });
  const foamT = canvasTex(256, 256, (g, w, h) => { const r = rng(5); g.clearRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 3 + r() * 16; const rg = g.createRadialGradient(x, y, 0, x, y, s); rg.addColorStop(0, `rgba(255,255,255,${0.5 + r() * 0.5})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(x - s, y - s, 2 * s, 2 * s); } });
  foamT.wrapS = foamT.wrapT = THREE.RepeatWrapping;
  const dotT = glowTex([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(240,248,255,0.7)'], [1, 'rgba(255,255,255,0)']]);
  const haloT = glowTex([[0, 'rgba(255,240,200,1)'], [0.12, 'rgba(255,200,120,0.75)'], [0.4, 'rgba(255,150,60,0.22)'], [1, 'rgba(255,120,40,0)']]);
  const poolT = glowTex([[0, 'rgba(255,190,110,0.9)'], [0.35, 'rgba(255,160,80,0.45)'], [0.75, 'rgba(255,130,60,0.1)'], [1, 'rgba(0,0,0,0)']]);
  const haloM = new THREE.SpriteMaterial({ map: haloT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true });
  const poolM = new THREE.MeshBasicMaterial({ map: poolT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true, polygonOffset: true, polygonOffsetFactor: -2 });
  // act-3 practical glows (the engine only lights its LAMP_FX halos in the night looks; the pier lamps are on from dusk here)
  const HALOS = [];
  const halo = (p, s, parent = A3, pool = 0) => { const h = new THREE.Sprite(haloM); h.scale.setScalar(s); h.position.copy(p); h.renderOrder = 5; parent.add(h); HALOS.push(h);
    if (pool) { const q = new THREE.Mesh(new THREE.PlaneGeometry(pool * 2, pool * 2), poolM); q.rotation.x = -PI / 2; q.position.set(p.x, DECK + 0.03, p.z); q.renderOrder = 4; parent.add(q); HALOS.push(q); } return h; };
  const glowOn = k => { for (const h of HALOS) h.visible = k > 0; haloM.opacity = clamp(k); poolM.opacity = clamp(k); };
  const portM = M(0x40302a, { emissive: new THREE.Color(0xffb050), emissiveIntensity: 0, roughness: 0.2, name: 'act3Port' }); // portholes, lit by hand per shot
  const lampM = M(0xfff0c0, { emissive: new THREE.Color(0xffc070), emissiveIntensity: 0, roughness: 0.3 });
  const winM = M(0x5a4a3a, { emissive: new THREE.Color(0xffc060), emissiveIntensity: 0, roughness: 0.3 });

  // ======================================================================================================================
  // hull generator (Dad's sloop and the trawler fallbacks). Local frame: bow toward -Z, starboard +X, waterline y 0.
  // a = metres ahead of midships (bow +), w in [-1, 1] across the hull (port < 0), v = |w| (0 keel .. 1 sheer)
  // ======================================================================================================================
  function hullKit(o) {
    const { L, HB } = o, aB = L / 2 + 0.1, aS = -L / 2;
    const beam = a => a > 0.4 ? HB * Math.sqrt(Math.max(0, 1 - Math.pow((a - 0.4) / (aB - 0.4), 2))) : HB * (1 - 0.42 * Math.pow((0.4 - a) / (0.4 - aS), 2));
    const sheer = a => o.sh + o.bowRise * Math.pow(Math.max(0, a / aB), 1.8) + 0.12 * Math.pow(Math.max(0, -a / -aS), 2);
    const keel = a => -o.draft * (1 - Math.pow(a / (L / 2 + 0.4), 6));
    const pt = (a, w, out = v3(0, 0, 0)) => { const v = Math.abs(w), b = beam(a), k = keel(a), h = sheer(a) - k;
      return out.set(Math.sign(w) * b * Math.pow(Math.sin(v * PI / 2), 0.7), k + h * Math.pow(1 - Math.cos(v * PI / 2), 0.85), -a); };
    const vAtY = (a, y) => { let lo = 0, hi = 1; const p = v3(0, 0, 0); for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; pt(a, m, p); if (p.y < y) lo = m; else hi = m; } return (lo + hi) / 2; };
    return { beam, sheer, keel, pt, vAtY, aB, aS, L, HB };
  }
  function hullMesh(K, paint, parent) {
    const NA = 48, NW = 36, pos = [], col = [], uv = [], idx = [], p = v3(0, 0, 0), c = new THREE.Color();
    for (let i = 0; i <= NA; i++) {
      const a = lerp(K.aS, K.aB, i / NA);
      for (let j = 0; j <= NW; j++) {
        const w = -1 + 2 * j / NW; K.pt(a, w, p); pos.push(p.x, p.y, p.z); uv.push(a / 3, Math.abs(w));
        paint(p.y, Math.abs(w), a, c); col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NW; j++) { const q = i * (NW + 1) + j, r = q + NW + 1; idx.push(q, r, q + 1, r, r + 1, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const hm = mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: hullT, roughness: 0.36, metalness: 0.02, side: THREE.DoubleSide }), parent);
    // transom (flat stern board)
    const sh = new THREE.Shape(); for (let j = 0; j <= 16; j++) { K.pt(K.aS, -1 + 2 * j / 16, p); j ? sh.lineTo(p.x, p.y) : sh.moveTo(p.x, p.y); }
    const tm = mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: c.set(paint(0.6, 0.9, K.aS, c)).getHex(), map: hullT, roughness: 0.4, side: THREE.DoubleSide }), parent);
    tm.position.z = -K.aS; return hm;
  }
  function deckMesh(K, mat, parent, inset = 0.97) {
    const NA = 40, NS = 10, pos = [], uv = [], idx = [];
    for (let i = 0; i <= NA; i++) { const a = lerp(K.aS, K.aB - 0.05, i / NA), b = K.beam(a) * inset, y = K.sheer(a) - 0.05;
      for (let j = 0; j <= NS; j++) { const s = -b + 2 * b * j / NS; pos.push(s, y + 0.05 * (1 - Math.pow(s / Math.max(b, 0.01), 2)), -a); uv.push(a / 2.6, s / 1.4 + 0.5); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NS; j++) { const q = i * (NS + 1) + j, r = q + NS + 1; idx.push(q, q + 1, r, r, q + 1, r + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return mesh(g, mat, parent);
  }
  function ribbon(K, side, h, mat, parent, a0 = K.aS, a1 = K.aB - 0.05) { // bulwark: from the sheer up h, along one side
    const N = 40, pos = [], idx = [], uv = [];
    for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N), b = K.beam(a) * 0.995, y = K.sheer(a); pos.push(side * b, y, -a, side * b * 0.985, y + h, -a); uv.push(a / 3, 0, a / 3, 1); }
    for (let i = 0; i < N; i++) { const q = 2 * i; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return mesh(g, mat, parent);
  }
  const tube = (pts, r, mat, parent, closed = false, seg = 48) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 8, closed), mat, parent);
  const PAINT_SLOOP = (y, v, a, c) => y < -0.02 ? c.set(0x2a1c1c) : y < 0.2 ? c.set(0x6a2420) : v > 0.93 ? c.set(0xefe6cf) : c.set(0x1f4a3a);

  // ======================================================================================================================
  // FALLBACK: Dad's new boat (bt2_boat_new spec: 9 u LOA, beam 3, deck 1.05 mid, sheer 1.5 at the bow, mast 7.5)
  // ======================================================================================================================
  function buildBoat() {
    const B = new THREE.Group(); B.name = 'act3_boat';
    const K = hullKit({ L: 9, HB: 1.5, sh: 1.05, bowRise: 0.45, draft: 0.7 });
    hullMesh(K, PAINT_SLOOP, B);
    const deckT = wood(0x9c7a52, 21); deckT.wrapS = deckT.wrapT = THREE.RepeatWrapping;
    deckMesh(K, M(0xffffff, { map: deckT, roughness: 0.8 }), B);
    const mah = M(0xffffff, { map: wood(0x6e3a20, 22), roughness: 0.42 });
    for (const sd of [-1, 1]) {
      ribbon(K, sd, 0.26, new THREE.MeshStandardMaterial({ color: 0xefe6cf, map: hullT, roughness: 0.4, side: THREE.DoubleSide }), B);
      const top = [], rr = [], rr2 = []; for (let i = 0; i <= 24; i++) { const a = lerp(K.aS + 0.02, K.aB - 0.12, i / 24); top.push(v3(sd * K.beam(a) * 0.985, K.sheer(a) + 0.27, -a)); }
      tube(top, 0.045, mah, B);
      for (const [yy, arr] of [[0.5, rr], [0.78, rr2]]) { for (let i = 0; i <= 24; i++) { const a = lerp(K.aS + 0.05, K.aB - 0.3, i / 24), p = K.pt(a, sd * K.vAtY(a, yy)); arr.push(p.multiply(v3(1.02, 1, 1))); } tube(arr, 0.035, mah, B); }
    }
    // stem post
    tube([K.pt(K.aB - 0.02, 0.02), K.pt(K.aB - 0.02, 0.6).setX(0), v3(0, K.sheer(K.aB) + 0.3, -K.aB + 0.05)], 0.05, mah, B, false, 12);
    // bow pulpit: stanchions + a rail at Mia's waist (0.8 over the deck)
    const steel = M(0xc8ccd0, { metalness: 0.8, roughness: 0.3 });
    for (const sd of [-1, 1]) { const rail = [];
      for (let k = 0; k <= 4; k++) { const a = lerp(1.9, K.aB - 0.35, k / 4), b = K.beam(a) * 0.93, y = K.sheer(a); const st = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.8, 6), steel, B); st.position.set(sd * b, y + 0.4, -a); rail.push(v3(sd * b, y + 0.8, -a)); }
      rail.push(v3(0, K.sheer(K.aB - 0.2) + 0.8, -(K.aB - 0.12))); tube(sd > 0 ? rail : rail, 0.03, steel, B, false, 24);
    }
    // cuddy cabin with brass portholes (lit by hand at dusk / night)
    const cab = new THREE.Group(); cab.position.set(0, K.sheer(0.5) - 0.04, -0.5); B.add(cab);
    const cream = M(0xffffff, { map: hullT, color: 0xefe6cf, roughness: 0.45 });
    addBox(cab, [1.7, 0.95, 2.3], [0, 0.475, 0], cream); addBox(cab, [1.86, 0.1, 2.46], [0, 0.99, 0], mah); addBox(cab, [1.5, 0.08, 2.0], [0, 1.08, 0], M(0xffffff, { map: wood(0xb08a60, 23), roughness: 0.7 }));
    addBox(cab, [0.7, 0.55, 0.05], [0, 0.45, 1.16], mah); // the hatch
    const brass = M(0xc89a48, { metalness: 0.85, roughness: 0.3 });
    for (const sd of [-1, 1]) for (const z of [-0.55, 0.45]) { const pm = mesh(new THREE.CircleGeometry(0.13, 20), portM, cab, false); pm.position.set(sd * 0.856, 0.55, z); pm.rotation.y = sd * PI / 2;
      const ring = mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 20), brass, cab, false); ring.position.copy(pm.position); ring.rotation.y = sd * PI / 2; }
    for (const x of [-0.4, 0.4]) { const pm = mesh(new THREE.CircleGeometry(0.12, 20), portM, cab, false); pm.position.set(x, 0.6, -1.156); pm.rotation.y = PI; }
    const buoy = mesh(new THREE.TorusGeometry(0.26, 0.07, 10, 24), M(0xf4f0e6, { roughness: 0.5 }), cab); buoy.position.set(0.88, 0.52, 0.0); buoy.rotation.y = PI / 2;
    // mast, boom, sail (furled until the wind fills it: line 46)
    const MA = 1.25, mastY0 = K.sheer(MA) - 0.05, MH = 7.5;
    const mast = mesh(new THREE.CylinderGeometry(0.06, 0.085, MH, 10), mah, B); mast.position.set(0, mastY0 + MH / 2, -MA);
    const lamp = mesh(new THREE.SphereGeometry(0.1, 12, 8), lampM, B, false); lamp.position.set(0, mastY0 + MH + 0.08, -MA);
    const mastHalo = halo(lamp.position.clone(), 1.1, B);
    const boomP = new THREE.Group(); boomP.name = 'Boom'; boomP.position.set(0, mastY0 + 1.95, -MA); B.add(boomP);
    const boom = mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 8), mah, boomP); boom.rotation.x = PI / 2; boom.position.z = 2.1;
    const furled = mesh(new THREE.CylinderGeometry(0.15, 0.12, 3.7, 10), M(0xf2ead6, { roughness: 0.85 }), boomP); furled.rotation.x = PI / 2; furled.position.set(0, 0.17, 1.95);
    for (let k = 0; k < 4; k++) { const tie = mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 12), M(0xb33a2a), boomP, false); tie.position.set(0, 0.17, 0.7 + k * 0.9); }
    const sailT = canvasTex(256, 512, (g, w, h) => { noiseFill(g, w, h, '#f4ecd8', 300, 0.04, 8, 12); g.strokeStyle = 'rgba(120,100,70,0.35)'; g.lineWidth = 2; for (let k = 1; k < 9; k++) { g.beginPath(); g.moveTo(0, k * h / 9); g.lineTo(w, k * h / 9 - 20); g.stroke(); } g.fillStyle = 'rgba(90,70,40,0.5)'; for (let k = 0; k < 6; k++) g.fillRect(20 + k * 38, h * 0.86, 3, 10); });
    const sg = new THREE.BufferGeometry(), sp = [], su = [], si = [], NP = 14, NQ = 18; // tack (0,0,0), head (0,5.25,0), clew (0,0,4.15); belly along x
    for (let q = 0; q <= NQ; q++) for (let p = 0; p <= NP; p++) { const pq = p / NP, qq = q / NQ, z = 4.15 * pq * (1 - qq), y = 5.25 * qq + 0.15 * pq * (1 - qq);
      sp.push(0.55 * Math.sin(PI * pq) * Math.pow(1 - qq, 0.6) * (0.5 + 0.5 * Math.sin(PI * Math.min(1, qq * 1.3 + 0.2))), y, z); su.push(pq, qq); }
    for (let q = 0; q < NQ; q++) for (let p = 0; p < NP; p++) { const a = q * (NP + 1) + p, b = a + NP + 1; si.push(a, b, a + 1, b, b + 1, a + 1); }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sg.setIndex(si); sg.computeVertexNormals();
    const sail = mesh(sg, new THREE.MeshStandardMaterial({ map: sailT, roughness: 0.85, side: THREE.DoubleSide }), boomP); sail.position.y = 0.05; sail.name = 'SailFull';
    // tiller + rudder head; cleats; fenders; dressing
    const tillP = new THREE.Group(); tillP.name = 'Tiller'; tillP.position.set(0, K.sheer(K.aS) + 0.2, -K.aS - 0.05); B.add(tillP);
    tube([v3(0, 0, 0), v3(0, 0.25, -0.5), v3(0, 0.45, -1.15)], 0.04, mah, tillP, false, 10);
    const rud = addBox(B, [0.06, 1.3, 0.55], [0, -0.15, -K.aS + 0.25], mah);
    for (const [sd, a] of [[-1, -4.05], [1, -4.05], [-1, 3.6], [1, 3.6], [-1, -0.2]]) { const cl = addBox(B, [0.08, 0.06, 0.26], [sd * (K.beam(a) - 0.16), K.sheer(a) + 0.02, -a], brass); }
    for (const a of [-2.2, 0.2, 2.4]) { const p = K.pt(a, -0.9); const f = mesh(new THREE.CapsuleGeometry(0.15, 0.32, 6, 12), M(0x2c4f7a, { roughness: 0.45 }), B); f.position.set(p.x - 0.12, 0.62, p.z);
      tube([v3(p.x - 0.1, 0.85, p.z), v3(-K.beam(a) + 0.05, K.sheer(a) + 0.27, -a)], 0.012, ropeM, B, false, 4); }
    const coil = mesh(new THREE.TorusGeometry(0.26, 0.055, 8, 22), ropeM, B); coil.rotation.x = PI / 2; coil.position.set(0.5, K.sheer(2.3) + 0.0, -2.3);
    const coil2 = mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 20), ropeM, B); coil2.rotation.x = PI / 2; coil2.position.set(-0.55, K.sheer(-3.0) + 0.0, 3.0);
    const fb = addBox(B, [0.75, 0.32, 0.5], [0.75, K.sheer(-2.0) + 0.16, 2.0], M(0xffffff, { map: wood(0x5c6c78, 24), roughness: 0.85 }));
    // the climbing rope: a loop hanging over the port bow (line 42)
    const ca = 3.3, cb = K.beam(ca);
    tube([v3(-cb + 0.1, K.sheer(ca) + 0.28, -ca), v3(-cb - 0.08, 0.6, -ca - 0.1), v3(-cb - 0.12, -0.25, -ca + 0.05), v3(-cb - 0.06, -0.35, -ca - 0.3)], 0.035, ropeM, B, false, 20);
    // DANIEL on both sides, mid-hull, hand-brushed white with short drips (never across the letters)
    const nameT = canvasTex(1024, 192, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.font = '900 150px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6f3ea';
      g.save(); g.translate(w / 2, h * 0.46); g.scale(1.06, 1); g.fillText('DANIEL', 0, 0); g.restore();
      const r = rng(77); g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.45})`; g.fillRect(r() * w, r() * h, 2 + r() * 14, 1 + r() * 1.5); } // brush streaks
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#f6f3ea';
      for (const x of [175, 228, 312, 395, 488, 560, 640, 700, 796, 850]) { const L = 10 + r() * 22; g.fillRect(x, h * 0.83, 6, L); g.beginPath(); g.arc(x + 3, h * 0.83 + L, 4, 0, 2 * PI); g.fill(); }
    });
    const nameM = new THREE.MeshStandardMaterial({ map: nameT, transparent: true, roughness: 0.2, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    for (const sd of [-1, 1]) { const pos = [], uv = [], idx = [], N = 24, NV = 6, p = v3(0, 0, 0);
      for (let i = 0; i <= N; i++) { const a = lerp(2.0, -2.0, i / N); for (let j = 0; j <= NV; j++) { const y = lerp(0.3, 0.95, j / NV); K.pt(a, sd * K.vAtY(a, y), p); p.x *= 1.012; pos.push(p.x, p.y, p.z); uv.push(sd < 0 ? i / N : 1 - i / N, j / NV); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < NV; j++) { const q = i * (NV + 1) + j, r = q + NV + 1; sd < 0 ? idx.push(q, r, q + 1, r, r + 1, q + 1) : idx.push(q, q + 1, r, r, q + 1, r + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const nm = mesh(g, nameM, B, false); nm.renderOrder = 2; }
    // knife in its sheath by the tiller (Mia grabs it in 45a)
    const sheath = addBox(B, [0.09, 0.3, 0.05], [0.95, K.sheer(-3.6) + 0.12, 3.6], M(0x5a3a22, { roughness: 0.8 }));
    B.traverse(n => { if (n.isMesh) n.userData.a3 = 1; });
    return { B, K, boomP, sail, furled, tillP, mastHalo, sheath, spots: {
      tiller: [0.12, K.sheer(-3.25) - 0.04, -3.25], rail: [-0.62, K.sheer(3.5) - 0.04, 3.5], climb: [-K.beam(3.35) - 0.42, 0, 3.35], fore: [0.05, K.sheer(2.4) - 0.04, 2.6],
      cabinTop: [0.15, K.sheer(0.5) + 1.08, 0.75], cleat: [-(K.beam(-4.05) - 0.16), K.sheer(-4.05) + 0.06, -4.05], stern: [-0.45, K.sheer(-3.9) - 0.04, -3.9],
      mid: [0, 0.6, 0], nameP: [-1.55, 0.62, 0], mastTop: [0, mastY0 + MH, MA], sailMid: [0.3, mastY0 + 3.8, MA - 1.3], knife: [0.95, K.sheer(-3.6) + 0.12, -3.6],
      aft: [0.35, K.sheer(-2.2) - 0.04, -2.2], deck: a => K.sheer(a) - 0.04 } };
  }
  // ---------- the boat: the real one from sets.js if it exists, else the fallback ----------
  let BOAT;
  if (SET.boat) {
    const B = SET.boat, f = n => B.getObjectByName(n), loc = (n, d) => { const o = f(n); if (!o) return d; B.updateMatrixWorld(true); const p = o.getWorldPosition(v3(0, 0, 0)); return B.worldToLocal(p); };
    const bow = loc('BowTip', v3(0, 1.4, -4.6)), stern = loc('SternTip', v3(0, 1.1, 4.5)), Fl = bow.clone().sub(stern).setY(0).normalize(), Rl = Fl.clone().cross(v3(0, 1, 0)), Ol = bow.clone().add(stern).multiplyScalar(0.5).setY(0);
    const toS = p => { const d = p.clone().sub(Ol); return [d.dot(Rl), p.y, d.dot(Fl)]; }, len = bow.distanceTo(stern), k = len / 9;
    const sp = (n, d) => f(n) ? toS(loc(n)) : [d[0] * k, d[1], d[2] * k];
    BOAT = { B, real: true, Fl, Rl, Ol, boomP: f('Sail') || f('Boom'), sail: f('SailFull'), furled: f('SailFurled'), tillP: f('Tiller'), mastHalo: null, sheath: f('Sheath'),
      spots: { tiller: sp('TillerSpot', [0.12, 1.0, -3.25]), rail: sp('RailSpotF', [-0.62, 1.32, 3.5]), climb: sp('ClimbSpotF', [-1.45, 0, 3.35]), fore: sp('DeckSpot', [0.05, 1.3, 2.6]),
        cabinTop: [0.15 * k, 2.0, 0.75 * k], cleat: sp('CleatStern', [-0.9, 1.15, -4.05]), stern: [-0.45 * k, 1.1, -3.9 * k], mid: [0, 0.6, 0], nameP: [-1.55 * k, 0.62, 0],
        mastTop: sp('MastTop', [0, 8.5, 1.25]), sailMid: [0.3, 4.9, -0.05 * k], knife: [0.95 * k, 1.2, -3.6 * k], aft: sp('DeckSpot2', [0.3, 1.1, -2.2]), deck: a => 1.05 + 0.45 * Math.pow(Math.max(0, a / 4.6), 1.8) } };
  } else {
    BOAT = buildBoat(); BOAT.Fl = v3(0, 0, -1); BOAT.Rl = v3(1, 0, 0); BOAT.Ol = v3(0, 0, 0); A3.add(BOAT.B);
    BOAT.B.position.set(10.6, 0, -41.5);
  }
  const BB = BOAT.B; if (!TRACK.boat) TRACK.boat = BB;
  const MOOR0 = BB.position.clone(); MOOR0.y = 0;
  const hF = Math.atan2(-BOAT.Fl.x, -BOAT.Fl.z);
  const save0 = { p: BB.position.clone(), q: BB.quaternion.clone() };
  const boatState = { h: 0, pos: v3(0, 0, 0) };
  // boat-local spot (s starboard, y up, a ahead) -> world, using the boat's current transform
  const bw = (s, y, a, out = v3(0, 0, 0)) => { BB.updateMatrixWorld(true); return BB.localToWorld(out.copy(BOAT.Ol).addScaledVector(BOAT.Rl, s).addScaledVector(BOAT.Fl, a).setY(y)); };
  const SP = (n, ds = 0, dy = 0, da = 0) => { const s = BOAT.spots[n]; return bw(s[0] + ds, s[1] + dy, s[2] + da); };

  // the sail-out course (docs/shotlist.md §0.1): mooring -> (2,-80) -> the breakwater gap (0,-100) -> past the rocks -> open sea
  const PATH = [v3(MOOR0.x, 0, MOOR0.z), v3(2, 0, -80), v3(0, 0, -100), v3(-8, 0, -140), v3(-24, 0, -205), v3(-34, 0, -260)];
  const SEGL = PATH.slice(1).map((p, k) => p.distanceTo(PATH[k]));
  const pathAt = s => { let k = 0; while (k < SEGL.length - 1 && s > SEGL[k]) { s -= SEGL[k]; k++; } const u = s / SEGL[k]; const p = PATH[k].clone().lerp(PATH[k + 1], u); const d = PATH[k + 1].clone().sub(PATH[k]).normalize(); return { p, h: Math.atan2(-d.x, -d.z) }; };
  // distance along the course (s) at absolute time t: word-keyed, so it follows the voice
  const SK = [[LS(40), 0], [T(45, 'boat'), 0], [LE(45), 0.35], [T(46, 'filled'), 0.7], [LE(46), 3.2], [LE(47), 7], [LE(48), 10.5], [LE(49), 14], [LE(50), 17.5], [LE(51), 20.5],
    [LS(52), 49], [LE(52), 66], [LS(53), 86], [LE(56), 94], [LS(57), 120], [LS(58), 127], [LE(58), 140]];
  const sAt = t => { if (t <= SK[0][0]) return 0; for (let k = 1; k < SK.length; k++) if (t <= SK[k][0]) { const [t0, s0] = SK[k - 1], [t1, s1] = SK[k]; return t1 > t0 ? lerp(s0, s1, (t - t0) / (t1 - t0)) : s1; } return SK[SK.length - 1][1]; };
  const tFree = T(45, 'boat');
  function setBoat(t) { // pose the boat for absolute time t: moored (bobbing) until the line parts, then under way
    const s = sAt(t), A = pathAt(s), h0 = 0, free = clamp((t - tFree) / 1.6);
    const h = lerp(h0, A.h, ease(clamp(s / 7))), lat = 0.7 * ease(free) * (1 - clamp(s / 9));
    const pos = A.p.clone(); if (s < 0.01) pos.copy(MOOR0);
    pos.x += lat * Math.cos(h); pos.z += -lat * Math.sin(h);
    const under = clamp((s - 0.5) / 3), heel = (0.02 + 0.085 * under) * (1 + 0.15 * Math.sin(t * 1.1)), bob = 0.05 * Math.sin(t * 1.3) + 0.03 * Math.sin(t * 2.3 + 1);
    BB.position.set(pos.x, bob, pos.z);
    BB.quaternion.setFromAxisAngle(v3(0, 1, 0), h - hF); BB.rotateOnAxis(BOAT.Fl, heel * (s < 0.01 ? 0.25 : 1)); BB.rotateOnAxis(BOAT.Rl, 0.012 * Math.sin(t * 0.9 + 2));
    boatState.h = h; boatState.pos.copy(pos); BB.updateMatrixWorld(true); return h;
  }
  // sail: furled -> full on "filled" (a spring with overshoot), the boom swings out
  function setSail(t) {
    const tf = T(46, 'filled') - 0.05, k = t < tf ? 0 : spr(t - tf, 5, 0.38), on = t >= tf - 0.02 && CUR.i >= 46;
    if (BOAT.sail && BOAT.real) { BOAT.sail.visible = on; BOAT.sail.scale.setScalar(lerp(0.88, 1, clamp(k)) * (1 + 0.015 * Math.sin(t * 3.1))); }
    else if (BOAT.sail) { BOAT.sail.visible = on; BOAT.sail.scale.set(Math.max(0.05, k) * (1 + 0.06 * Math.sin(t * 3.1)), clamp(0.2 + 0.8 * spr(t - tf, 7, 0.5), 0.05, 1.1), 1); }
    if (BOAT.furled) BOAT.furled.visible = !on;
    if (BOAT.boomP) BOAT.boomP.rotation.y = -0.42 * (CUR.i >= 46 ? clamp(k) : 0) - (CUR.i >= 47 ? 0.05 * Math.sin(t * 0.7) : 0);
    if (BOAT.tillP) BOAT.tillP.rotation.y = CUR.i >= 46 ? 0.18 * Math.sin(t * 0.6) : 0;
  }
  // everything built here is only drawn on lines 40-58: a getter (not a per-render toggle) so the dry run that reads the
  // sound cues off the screen sees exactly what the render sees. A real SET.boat is put back where sets.js left it.
  Object.defineProperty(A3, 'visible', { get: () => CUR.i >= 40, set() {}, configurable: true });
  if (BOAT.real) { const prevBR = scene.onBeforeRender;
    scene.onBeforeRender = function (...a) { if (CUR.i < 40) { BB.position.copy(save0.p); BB.quaternion.copy(save0.q); } if (prevBR) prevBR.apply(this, a); }; }

  // ======================================================================================================================
  // FALLBACK: the pier + T head (map §0.1: pier x -4..4, z -6..-38; head x -8..8, z -38..-45; deck 1.6)
  // ======================================================================================================================
  const LAMPP = []; // lamp glass positions with act-3 halos (pier lamps on from dusk)
  let MOORB = SET.moorBollard ? SET.moorBollard.getWorldPosition(v3(0, 0, 0)) : v3(7.4, DECK, -38.4);
  if (!SET.pier && !SET.pierHead) {
    const deckT = wood(0x8a6a48, 31); deckT.wrapS = deckT.wrapT = THREE.RepeatWrapping; deckT.repeat.set(1, 11);
    const deckT2 = wood(0x846446, 32); deckT2.wrapS = deckT2.wrapT = THREE.RepeatWrapping; deckT2.repeat.set(2, 2.5);
    addBox(A3, [8, 0.3, 32], [0, DECK - 0.15, -22], M(0xffffff, { map: deckT, roughness: 0.85 }));
    addBox(A3, [16, 0.3, 7], [0, DECK - 0.15, -41.5], M(0xffffff, { map: deckT2, roughness: 0.85 }));
    const pileM = M(0xffffff, { map: wood(0x5a4630, 33), roughness: 0.9 }), wetM = M(0x1c2620, { roughness: 0.35 }), kerbM = M(0xffffff, { map: wood(0x6a5038, 34), roughness: 0.85 });
    const pile = (x, z) => { const p = mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.4, 10), pileM); p.position.set(x, DECK - 2.85, z); const w = mesh(new THREE.CylinderGeometry(0.235, 0.25, 1.1, 10), wetM, A3, false); w.position.set(x, -0.25, z); };
    for (let z = -6; z >= -38; z -= 4) { pile(-3.8, z); pile(3.8, z); pile(0, z); }
    for (let x = -7.8; x <= 7.8; x += 3.9) { pile(x, -38.2); pile(x, -44.8); } pile(-7.8, -41.5); pile(7.8, -41.5);
    for (const sd of [-1, 1]) { addBox(A3, [0.22, 0.2, 32], [sd * 3.89, DECK + 0.1, -22], kerbM); addBox(A3, [0.3, 0.35, 32], [sd * 3.8, DECK - 0.45, -22], kerbM); }
    addBox(A3, [16, 0.2, 0.22], [0, DECK + 0.1, -44.89], kerbM); addBox(A3, [0.22, 0.2, 7], [7.89, DECK + 0.1, -41.5], kerbM); addBox(A3, [0.22, 0.2, 7], [-7.89, DECK + 0.1, -41.5], kerbM);
    addBox(A3, [4, 0.2, 0.22], [6, DECK + 0.1, -38.1], kerbM); addBox(A3, [4, 0.2, 0.22], [-6, DECK + 0.1, -38.1], kerbM);
    const iron = M(0x26282a, { metalness: 0.6, roughness: 0.45 });
    const bollard = (x, z) => { const b = mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.55, 12), iron); b.position.set(x, DECK + 0.27, z); const c = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12), iron); c.position.set(x, DECK + 0.56, z); return b; };
    for (const [x, z] of [[3.5, -14], [-3.5, -22], [3.5, -30], [-7.4, -44.4], [3.8, -44.4]]) bollard(x, z);
    bollard(MOORB.x, MOORB.z);
    if (G.st_lamp_classic) for (const [x, z, ry] of [[3.6, -10, -PI / 2], [-3.6, -18, PI / 2], [3.6, -26, -PI / 2], [-3.6, -34, PI / 2], [-7.4, -44.3, 0.4], [7.4, -44.3, -0.4]]) {
      const L = place('st_lamp_classic', v3(x, DECK, z), ry, 1, null, { parent: A3 }); L.updateMatrixWorld(true);
      const bb = new THREE.Box3(); L.traverse(n => { if (n.isMesh && n.material.name === 'LampGlass') bb.expandByObject(n); });
      if (!bb.isEmpty()) { const c = bb.getCenter(v3(0, 0, 0)); halo(c, 2.2, A3, 4.2); LAMPP.push(c); }
    }
    if (G.st_crates) { place('st_crates', v3(-5.6, DECK, -39.4), 0.3, 0.5, null, { parent: A3 }); place('st_crates', v3(0, DECK, -43.8), 0, 0.55, null, { parent: A3 }); }
    if (G.fs_lifebuoy_post) place('fs_lifebuoy_post', v3(-3.6, DECK, -12), PI / 2, 1, null, { parent: A3 });
    const coilP = mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 22), ropeM); coilP.rotation.x = PI / 2; coilP.position.set(5.2, DECK + 0.06, -39.2);
  } else {
    for (const L of LAMPS) if (L.glass && L.name === 'st_lamp_classic' && L.glass.z < -6 && L.glass.z > -50) { halo(L.glass, 2.2, A3, 4.2); LAMPP.push(L.glass); }
  }
  // the mooring line: CleatStern -> MoorBollard (code rope, sags; Mia cuts it in 45; the cut end hangs off the bollard after)
  const ROPE = { m: null };
  function rope(name, a, b, sag, r = 0.032) {
    const sg = typeof sag === 'number' ? v3(0, -sag, 0) : sag, mid = a.clone().lerp(b, 0.5).add(sg); // sag: metres down, or a Vector3 (a slack rope off the vertical)
    const q1 = a.clone().lerp(mid, 0.5).addScaledVector(sg, 0.25), q2 = mid.clone().lerp(b, 0.5).addScaledVector(sg, 0.25);
    let m = ROPE[name]; const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, q1, mid, q2, b]), 24, r, 6, false);
    if (!m) { m = ROPE[name] = mesh(geo, ropeM, A3, false); ropeT.repeat.set(1, 6); m.frustumCulled = false; } else { m.geometry.dispose(); m.geometry = geo; }
    m.material = CUR.i === 45 && CUR.tag === 'cut' ? ropeEcuM : ropeM; m.visible = true; return m;
  }
  const hideRopes = () => { for (const k in ROPE) if (ROPE[k]) ROPE[k].visible = false; };

  // ======================================================================================================================
  // FALLBACK: the jaws (bt2_monster_jaws spec: ~10 u mouth, ~8 u above the water when up, hinge under the water)
  // ======================================================================================================================
  const JAWP = v3(7.2, 0, -49.6);
  let JAWS;
  if (SET.jaws) JAWS = { J: SET.jaws, up: SET.jaws.getObjectByName('JawUpper'), lo: SET.jaws.getObjectByName('JawLower'), real: true };
  else {
    const J = new THREE.Group(); J.name = 'act3_jaws'; A3.add(J);
    const skinT = canvasTex(512, 512, (g, w, h) => { noiseFill(g, w, h, '#2a3c40', 1400, 0.16, 18, 41); const r = rng(42);
      for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(150,170,150,${0.25 + r() * 0.3})`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 6, 0, 2 * PI); g.fill(); } // barnacle specks
      for (let k = 0; k < 18; k++) { g.strokeStyle = 'rgba(200,210,190,0.25)'; g.lineWidth = 2; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + (r() - 0.5) * 60); g.stroke(); } }); // old scars
    const skin = M(0xffffff, { map: skinT, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide });
    const gumT = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#050203'); gr.addColorStop(0.35, '#2a0c14'); gr.addColorStop(1, '#4a1a26'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let y = 30; y < h; y += 26) { g.strokeStyle = 'rgba(255,170,180,0.12)'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, h - y); g.quadraticCurveTo(w / 2, h - y - 18, w - 10, h - y); g.stroke(); } }); // ribbed palate
    const gum = M(0xffffff, { map: gumT, roughness: 0.4, side: THREE.DoubleSide });
    const tooth = M(0xeee2c4, { roughness: 0.32 }), toothY = M(0xcbb98a, { roughness: 0.5 });
    // two thick jaw shells (rims in the local y-z plane, teeth along the rims) hinged under the water on the local z
    // axis, on a barnacled head hump that stays at the waterline; turned so the 43b / 44a cameras are on the lower-jaw
    // side: the lower jaw near, and up into the open upper jaw (gum, rows of teeth, the throat), the boat behind.
    const JH = 9.6, JW = 2.7, JD = 3.3, sides = {};
    for (const sd of [1, -1]) {
      const piv = new THREE.Group(); piv.name = sd > 0 ? 'JawUpper' : 'JawLower'; piv.position.set(0, -2.6, 0); J.add(piv); sides[sd] = piv;
      const sh = mesh(new THREE.SphereGeometry(1, 44, 24, PI / 2, PI, 0, PI / 2), skin, piv); sh.scale.set(sd * JD, JH, JW);
      const lip = mesh(new THREE.TorusGeometry(1, 0.09, 8, 56, PI), M(0x1a2224, { roughness: 0.3 }), piv); lip.scale.set(JW, JH, 1); lip.rotation.y = PI / 2;
      const gs = new THREE.Shape(); gs.absellipse(0, 0, JW * 0.97, JH * 0.97, 0, PI, false); gs.lineTo(-JW * 0.97, 0);
      const gm = mesh(new THREE.ShapeGeometry(gs, 28), gum, piv); gm.rotation.y = -sd * PI / 2; gm.position.x = sd * 0.08;
      const rt = rng(sd > 0 ? 51 : 52);
      for (const [row, inset, n, h0] of [[0, 0.16, 19, 1.25], [1, 0.7, 14, 0.8], [2, 1.3, 9, 0.5]]) for (let k = 0; k < n; k++) {
        const tau = (k + (sd > 0 ? 0.25 : 0.75) + (rt() - 0.5) * 0.2) / n * PI, ry = (JH - inset * 1.3) * Math.sin(tau), rz = (JW - inset) * Math.cos(tau);
        if (ry < 0.9) continue; const h = h0 * (0.6 + rt() * 0.8) * (row === 0 && (k % 4 === 1) ? 1.45 : 1);
        const tm = mesh(new THREE.ConeGeometry(0.14 + h * 0.22, h, 7), rt() < 0.2 ? toothY : tooth, piv, false);
        tm.position.set(sd * 0.08 - sd * h * 0.45, ry, rz); tm.rotation.z = sd * PI / 2; tm.rotation.x = (rt() - 0.5) * 0.3; tm.rotation.y = (rt() - 0.5) * 0.25 - rz * 0.06;
      }
      for (let k = 0; k < 40; k++) { const b = mesh(new THREE.SphereGeometry(0.09 + rt() * 0.14, 6, 5), M(0x8a9488, { roughness: 0.9 }), piv, false); const th = rt() * PI * 0.5, ph = (rt() - 0.5) * PI; b.position.set(sd * JD * Math.cos(th) * Math.cos(ph) * 0.98, JH * Math.sin(th) * 0.95, JW * Math.cos(th) * Math.sin(ph)); }
      if (sd > 0) for (const ez of [-1, 1]) { // the eyes, low on the upper jaw, one each side (yellow, a black slit)
        const ex = JD * 0.55, ey = 2.3, z = ez * JW * Math.sqrt(Math.max(0, 1 - 0.3025 - Math.pow(ey / JH, 2))) * 1.01;
        const eye = mesh(new THREE.SphereGeometry(0.46, 18, 12), M(0xd8b030, { emissive: new THREE.Color(0xc89020), emissiveIntensity: 0.9, roughness: 0.15 }), piv, false); eye.position.set(ex, ey, z); eye.scale.set(1, 1, 0.55);
        const pu = mesh(new THREE.SphereGeometry(0.47, 12, 8), new THREE.MeshBasicMaterial({ color: 0x050505 }), piv, false); pu.position.set(ex, ey, z + ez * 0.02); pu.scale.set(0.18, 0.92, 0.56);
        const brow = mesh(new THREE.SphereGeometry(0.6, 12, 8), skin, piv); brow.position.set(ex + 0.1, ey + 0.42, z * 0.97); brow.scale.set(1.2, 0.45, 0.6);
      }
    }
    // the head hump at the waterline (seen between and behind the jaws when they are open)
    const hump = mesh(new THREE.SphereGeometry(1, 32, 18), skin, J); hump.scale.set(JD * 1.25, 3.4, JW * 1.15); hump.position.y = -2.9;
    const throat = mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: 0x020102 }), J, false); throat.scale.set(1.6, 2.4, 2.2); throat.position.y = -2.0;
    J.rotation.y = -0.15; J.position.copy(JAWP).setY(-14); J.traverse(n => { if (n.isMesh) n.frustumCulled = false; });
    JAWS = { J, up: sides[1], lo: sides[-1], real: false };
  }
  // white water: the swelling foam dome (42b-43a), the foam ring, and spray (deterministic particles)
  const foamM = new THREE.MeshStandardMaterial({ color: 0xe8f0f2, map: foamT, roughness: 0.25, transparent: true, opacity: 0.92, depthWrite: true });
  const dome = mesh(new THREE.SphereGeometry(1, 32, 12, 0, 2 * PI, 0, PI / 2), foamM, A3, false); dome.position.copy(JAWP);
  const ringM = new THREE.MeshBasicMaterial({ map: foamT, transparent: true, opacity: 0.85, depthWrite: false, color: 0xf4f8fa, fog: true });
  const ring = mesh(new THREE.RingGeometry(0.6, 1, 48, 2), ringM, A3, false); ring.rotation.x = -PI / 2; ring.position.copy(JAWP).setY(0.06);
  const NSP = 520, spG = new THREE.BufferGeometry(), spPos = new Float32Array(NSP * 3), spSeed = []; const rs = rng(88);
  for (let k = 0; k < NSP; k++) spSeed.push([rs() * 2 * PI, 0.4 + rs() * 0.6, 5 + rs() * 9, 0.5 + rs() * 3.5, rs() * 0.5]);
  spG.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const spM = new THREE.PointsMaterial({ map: dotT, size: 0.32, transparent: true, depthWrite: false, color: 0xf2f6f8, fog: true, sizeAttenuation: true });
  const spray = new THREE.Points(spG, spM); spray.frustumCulled = false; A3.add(spray);
  function white(t, o) { // o: { dome: h, ring: [r, alpha], spray: [t0, strength, radius], at: centre }
    const c = o.at || JAWP;
    dome.visible = !!o.dome; if (o.dome) { dome.scale.set(2.2 + o.dome * 0.7, o.dome, 2.2 + o.dome * 0.7); dome.position.copy(c); dome.rotation.y = t * 0.6; }
    ring.visible = !!o.ring; if (o.ring) { ring.scale.setScalar(o.ring[0]); ringM.opacity = o.ring[1]; ring.position.copy(c).setY(0.06); ring.rotation.z = t * 0.3; }
    spray.visible = !!o.spray; if (o.spray) { const [t0, k, R] = o.spray, dt = t - t0; spM.opacity = clamp(1.2 - dt * 0.55) * k;
      for (let n = 0; n < NSP; n++) { const [ang, rr, vu, vo, del] = spSeed[n], tt = Math.max(0, dt - del * 0.6); const rad = R * rr + vo * tt;
        spPos[3 * n] = c.x + Math.cos(ang) * rad; spPos[3 * n + 1] = Math.max(-1, vu * tt - 4.9 * tt * tt) + (R > 3 ? 1.5 * rr : 0); spPos[3 * n + 2] = c.z + Math.sin(ang) * rad; }
      spG.attributes.position.needsUpdate = true; }
  }
  // jaws pose: y rise (0 = fully up) and the open angle (rad, 0 = shut)
  function jaws(rise, open) {
    const J = JAWS.J; J.visible = rise > 0.01; J.position.set(JAWP.x, -14 * (1 - rise), JAWP.z);
    if (JAWS.up) JAWS.up.rotation.z = -open; if (JAWS.lo) JAWS.lo.rotation.z = open;
  }

  // ======================================================================================================================
  // FALLBACKS: breakwater + lighthouse, sea rocks, a trawler across the water (57b), the memorial plaque (57a), knife, key
  // ======================================================================================================================
  const darken = (o, k) => o.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.color.multiplyScalar(k); n.material.roughness = 0.3; } });
  if (!SET.breakwater) {
    const stoneT = tex('../textures/concrete_col.jpg', 20, 1); const wallM = M(0x9a948a, { map: stoneT, roughness: 0.9 });
    for (const [x0, x1] of [[-80, -6.5], [6.5, 70]]) { addBox(A3, [x1 - x0, 2.6, 3.4], [(x0 + x1) / 2, 0.9, -100], wallM);
      if (G.rock) for (let x = x0; x < x1; x += 2.4) { const rk = place('rock', v3(x + r3(), -0.3, -97.6 - r3() * 0.8), r3() * 6, 1.6 + r3() * 1.4, null, { parent: A3 }); darken(rk, 0.5); } }
  }
  let LH = SET.lighthouse;
  if (!LH) {
    LH = new THREE.Group(); LH.position.set(8.2, 2.2, -100); A3.add(LH);
    const bands = canvasTex(64, 256, (g, w, h) => { noiseFill(g, w, h, '#f2efe6', 200, 0.05, 6, 61); g.fillStyle = '#a8282a'; g.fillRect(0, h * 0.18, w, h * 0.16); g.fillRect(0, h * 0.52, w, h * 0.16); });
    const tw = mesh(new THREE.CylinderGeometry(1.05, 1.6, 12, 24, 1, true), M(0xffffff, { map: bands, roughness: 0.6 }), LH); tw.position.y = 6;
    const gal = mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.18, 24), M(0x1c1c1e, { roughness: 0.5 }), LH); gal.position.y = 12.1;
    const lr = mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.4, 16), lampM, LH, false); lr.position.y = 12.9;
    const cap = mesh(new THREE.ConeGeometry(1.15, 1.1, 16), M(0x1c1c1e, { roughness: 0.5 }), LH); cap.position.y = 14.15;
    for (let k = 0; k < 16; k++) { const s = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 4), M(0x1c1c1e), LH, false); const a = k / 16 * 2 * PI; s.position.set(Math.cos(a) * 1.55, 12.55, Math.sin(a) * 1.55); }
    LH.userData.halo = halo(v3(8.2, 2.2 + 12.9, -100), 5.5, A3);
    const beamM = new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: true });
    const beam = mesh(new THREE.ConeGeometry(3.2, 40, 20, 1, true), beamM, LH, false); beam.rotation.z = PI / 2; beam.position.set(20, 12.9, 0); const bp = new THREE.Group(); bp.position.y = 0; LH.add(bp); bp.add(beam); beam.position.set(20, 12.9, 0); LH.userData.beam = bp;
  }
  const ROCKS = [], ROCKG = new THREE.Group(); ROCKG.name = 'act3_rocks'; A3.add(ROCKG);
  const REEF = v3(6.6, 0, -112.5); // the rock the boat passes close by in 52a
  if (!SET.seaRocks && G.nt_rocks_shore) for (const [x, z, s, ry] of [[REEF.x, REEF.z, 2.2, 1.7], [-15, -112, 3.2, 0.4], [16.5, -118, 3.8, 2.1], [-3.5, -131, 2.6, 1.2], [-17, -126, 2.0, 3.0], [9, -150, 3.4, 0.9]]) {
    const rk = place('nt_rocks_shore', v3(x, -0.4, z), ry, s, null, { parent: ROCKG }); darken(rk, 0.35); ROCKS.push(v3(x, 0, z)); }
  let TRAWLER = SET.trawlers ? SET.trawlers[SET.trawlers.length - 1] : null;
  if (!TRAWLER) { // a working boat moored on the pier's west side (57b: "a bigger boat")
    const g = new THREE.Group(); g.position.set(-6.4, 0, -31); A3.add(g);
    const K = hullKit({ L: 11.5, HB: 1.95, sh: 1.55, bowRise: 0.6, draft: 1.0 });
    hullMesh(K, (y, v, a, c) => y < 0 ? c.set(0x221a18) : v > 0.94 ? c.set(0x2a2624) : c.set(0x7a2a22), g);
    deckMesh(K, M(0xffffff, { map: wood(0x7a6a58, 41), roughness: 0.9 }), g);
    const wh = new THREE.Group(); wh.position.set(0, K.sheer(-1.8), 1.8); g.add(wh);
    addBox(wh, [2.6, 2.2, 2.4], [0, 1.1, 0], M(0xffffff, { map: hullT, color: 0xe8e0cc, roughness: 0.6 })); addBox(wh, [2.9, 0.15, 2.7], [0, 2.27, 0], M(0x2a2624));
    for (const [x, z, ry] of [[0, -1.21, PI], [1.31, -0.3, PI / 2], [-1.31, -0.3, -PI / 2]]) { const wm = mesh(new THREE.PlaneGeometry(1.6, 0.7), winM, wh, false); wm.position.set(x, 1.55, z); wm.rotation.y = ry; }
    const m2 = mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.5, 8), M(0x2a2624), g); m2.position.set(0, K.sheer(1.5) + 3.2, -1.5);
    const tl = mesh(new THREE.SphereGeometry(0.12, 10, 8), lampM, g, false); tl.position.set(0, K.sheer(1.5) + 6.5, -1.5); g.userData.halo = halo(tl.getWorldPosition(v3(0, 0, 0)), 1.4, A3);
    TRAWLER = g;
  }
  const TRW = TRAWLER.getWorldPosition(v3(0, 0, 0));
  // the plaque: act1's (re-texted for the end) or a fallback board at the pier root
  // the plaque (act1 builds its own, gated to act 1; this is the same board seven years on: "2025 DANIEL" freshly painted,
  // and a new blank row for 2032)
  const plaqueT = canvasTex(400, 520, (c, w, h) => {
    const r = rng(21); c.fillStyle = '#6b4a2e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(${40 + r() * 40},${25 + r() * 20},10,0.35)`; c.fillRect(0, i * h / 9, w, 3); for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(30,18,8,0.18)'; c.fillRect(r() * w, i * h / 9 + r() * h / 9, 20 + r() * 60, 2); } }
    c.strokeStyle = '#3a2614'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
    c.textAlign = 'center'; c.fillStyle = '#e9dcbc'; c.font = '900 50px Cap'; c.fillText('PICKING DAY', w / 2, 78);
    c.fillStyle = '#cbb991'; c.fillRect(60, 96, w - 120, 4);
    const rows = [['1983', 'TOM'], ['1990', 'LILY'], ['1997', 'SAM'], ['2004', 'JACK'], ['2011', 'EMMA'], ['2018', 'ROSE'], ['2025', 'DANIEL'], ['2032', '']];
    rows.forEach(([y, n], k) => { const yy = 146 + k * 46; c.font = '800 32px Cap'; c.fillStyle = '#efe4c8'; c.textAlign = 'left'; c.fillText(y, 64, yy); c.textAlign = 'right';
      if (n === 'DANIEL') { c.fillStyle = '#ffffff'; c.fillText(n, w - 64, yy); c.fillRect(w - 170, yy + 4, 3, 12); c.fillRect(w - 98, yy + 4, 3, 8); } // fresh paint, two drips
      else if (n) c.fillText(n, w - 64, yy); else { c.fillStyle = '#efe4c8'; c.fillRect(w - 190, yy - 4, 126, 4); } });
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.12})`; c.fillRect(r() * w, r() * h, 2, 2); }
  });
  let PLAQ;
  if (SET.plaque) { PLAQ = SET.plaque.getWorldPosition(v3(0, 0, 0)); }
  else { const PA = (SET.MAP && SET.MAP.PlaqueSpot) || v3(2.8, DECK, -7), g = new THREE.Group(); g.position.copy(PA); A3.add(g);
    const post = M(0x5a4230, { roughness: 0.9 }), dark = M(0x4a3220);
    addBox(g, [0.22, 2.2, 0.22], [0, 1.1, -0.08], post);
    const bd = mesh(new THREE.BoxGeometry(1.15, 1.5, 0.08), [dark, dark, dark, dark, new THREE.MeshStandardMaterial({ map: plaqueT, roughness: 0.75 }), dark], g); bd.position.set(0, 1.75, 0.06);
    const co = mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 18), M(0xb89a68, { roughness: 0.9 }), g); co.position.set(0, 0.75, 0.08); co.scale.y = 1.3;
    PLAQ = PA.clone().add(v3(0, 1.75, 0.11)); }
  // the knife (Mia's from 45a to 54) and the key (Dad's)
  let KNIFE = SET.knife;
  if (!KNIFE) { KNIFE = new THREE.Group(); A3.add(KNIFE);
    const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.lineTo(0.045, 0); bs.quadraticCurveTo(0.05, 0.13, 0.008, 0.25); bs.lineTo(0, 0.24); bs.lineTo(0, 0);
    const bl = mesh(new THREE.ExtrudeGeometry(bs, { depth: 0.008, bevelEnabled: false }), M(0xd8dde2, { metalness: 0.9, roughness: 0.2 }), KNIFE, false); bl.position.set(-0.022, 0.0, -0.004);
    addBox(KNIFE, [0.05, 0.14, 0.035], [0, -0.075, 0], M(0xffffff, { map: wood(0x6a3a1c, 82), roughness: 0.5 }));
    for (const y of [-0.04, -0.11]) { const rv = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.04, 6), M(0xc89a48, { metalness: 0.9, roughness: 0.3 }), KNIFE, false); rv.rotation.x = PI / 2; rv.position.y = y; }
    KNIFE.scale.setScalar(1.25); }
  let KEY = SET.key;
  if (!KEY) { KEY = new THREE.Group(); A3.add(KEY);
    const br = M(0xc89a48, { metalness: 0.9, roughness: 0.28 });
    addBox(KEY, [0.018, 0.12, 0.008], [0, -0.06, 0], br); const bow = mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12), br, KEY, false); bow.position.y = 0.01;
    const fl = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 10), M(0xd08a3a, { roughness: 0.7 }), KEY, false); fl.position.set(0, 0.1, 0); KEY.scale.setScalar(1.6); }
  // handles for the sound cues (cues.js reads these names to put an object's sound only where it is on screen). Aliases
  // that act1 / act2 do not read, so registering them changes nothing in their lines.
  ROPE.throw || rope('throw', v3(0, -50, 0), v3(0, -50, 1), 0); ROPE.moor || rope('moor', v3(0, -50, 0), v3(0, -50, 1), 0); hideRopes();
  const reg = (k, o) => { if (o && !SET[k]) SET[k] = o; };
  reg('moorRope', ROPE.moor); // the line Mia cuts (45) and its cut end on the bollard
  reg('throwRope', ROPE.throw); reg('moorLine', ROPE.moor); reg('knife', KNIFE); reg('boatKey', KEY); reg('sailFull', BOAT.sail); reg('dadBoat', BB);
  if (!JAWS.real) { reg('monsterJaws', JAWS.J); reg('monsterShadow', dome); }
  if (ROCKS.length) reg('seaRocks', ROCKG);
  const hand = (id, side = 'ArmR', dy = -1.75, out = v3(0, 0, 0)) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P[side].localToWorld(out.set(0, dy, -0.1)); };
  // the bare blade reads as steel in close-up: a less mirror-like copy of its steel (a pure metal goes black in the boat's shadow)
  KNIFE.traverse(n => { if (n.isMesh && n.material && /^Steel/.test(n.material.name)) { n.material = n.material.clone(); n.material.color.set(n.material.name === 'SteelEdge' ? 0xffffff : 0xc4ced8); n.material.metalness = 0.55; n.material.roughness = 0.22;
    n.material.emissive = new THREE.Color(n.material.name === 'SteelEdge' ? 0x8a96a4 : 0x46505c); n.material.emissiveIntensity = 0.7; } }); // a cool steel that stays steel under the gold sun
  // the knife placed by hand (45): grip at g, blade pointing along bd, edge (local +Z) toward ed (made square to bd)
  const _kx = v3(0, 0, 0), _ky = v3(0, 0, 0), _kz = v3(0, 0, 0), _km = new THREE.Matrix4();
  function knifeAt(g, bd, ed) { KNIFE.visible = true; _ky.copy(bd).normalize().negate(); _kz.copy(ed).addScaledVector(_ky, -ed.dot(_ky)).normalize(); _kx.crossVectors(_ky, _kz);
    _km.makeBasis(_kx, _ky, _kz); KNIFE.quaternion.setFromRotationMatrix(_km); KNIFE.position.copy(g); }
  function holdIn(obj, id, side, tilt = 0) { const ch = CH[id]; obj.visible = true; ch.g.updateMatrixWorld(true); const P = ch.P[side];
    obj.position.copy(P.localToWorld(v3(0, -1.85, -0.15))); P.getWorldQuaternion(obj.quaternion); obj.rotateX(PI + tilt); }

  // ======================================================================================================================
  // per-frame helpers for the shots
  // ======================================================================================================================
  const HD = { dan: 1.81, mia: 1.54, mom: 2.04, dad: 2.16, mayor: 2.22, guard: 2.0, fish1: 2.0 }; // head centre above the feet
  function base(name, t, focus) { // every act-3 shot starts here: the look, the boat, the sail, the practicals
    look(name, focus); const h = setBoat(CUR.T); setSail(CUR.T); hideRopes(); jaws(0, 0.5); white(t, {});
    KNIFE.visible = false; KEY.visible = false; if (BOAT.sheath) BOAT.sheath.visible = true;
    if (SET.seaRocks) SET.seaRocks.visible = CUR.i !== 55; // QA_LOOK: in 55 the side camera ran into a sea rock (a black wedge over Mia); out at sea there, so no rocks
    if (SET.moorLine && (CUR.i > 45 || (CUR.i === 45 && CUR.T > T(45, 'knife') - 0.06))) SET.moorLine.visible = false;
    const gl = GLOWS[name], lit = !!gl;
    glowOn(lit ? gl[0] : 0); portM.emissiveIntensity = lit ? gl[1] : 0; lampM.emissiveIntensity = lit ? gl[2] : 0; winM.emissiveIntensity = lit ? gl[3] : 0;
    if (BOAT.mastHalo) BOAT.mastHalo.visible = lit;
    if (LH.userData && LH.userData.beam) { LH.userData.beam.rotation.y = CUR.T * 0.9; LH.userData.beam.visible = lit && CUR.i !== 55 && CUR.i !== 56; } // 55/56: far out, the sweeping cone only read as a pale tube in the sky
    if (lit && gl[4] !== null) setWindows(gl[4]); // the town's windows come on as the sun goes (the lake's night windows, dimmer)
    return h;
  }
  const onDeck = (id, spot, rel, pose = {}, ds = 0, da = 0) => S(id, SP(spot, ds, 0, da), boatState.h + rel, { t: CUR.lt, ...pose });
  const camDyn = (o, shake = 0) => { if (CUR.sub) Object.assign(CUR.sub.s, o); cam(null, null, null, null, 0, 44, shake, CUR.lt); };
  const arr = p => [p.x, p.y, p.z];
  const head = (id, k = 1) => { const ch = CH[id]; return ch.g.position.clone().add(v3(0, HD[id] * k, 0)); };

  // the real head centre (after the pose), and per-frame cameras built on it (the sub-shot spec is updated before cam(),
  // so push / crash / roll from the sub table still apply)
  const headW = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P.HeadMesh.getWorldPosition(v3(0, 0, 0)); };
  const camAt = (P, L, shake = 0) => { if (CUR.sub) { const s = CUR.sub.s; delete s.a; delete s.trk; s.P = arr(P); s.L = arr(L); } cam(null, null, null, null, 0, 44, shake, CUR.lt); };
  // orbit in front of a character's face: arel (deg, + = the subject's left), e (deg), r; L = the head + dl
  const faceCam = (id, arel, e, r, dl = [0, 0, 0], shake = 0) => { const h = headW(id).add(v3(dl[0], dl[1], dl[2])), ry = CH[id].g.rotation.y + PI + arel * PI / 180, el = e * PI / 180;
    camAt(h.clone().add(v3(Math.sin(ry) * Math.cos(el), Math.sin(el), Math.cos(ry) * Math.cos(el)).multiplyScalar(r)), h, shake); };
  const flat = v => v.setY(0).normalize();

  // moored-boat anchors (lines 40-45), computed once from the boat at its mooring
  setBoat(LS(40));
  const RAIL = SP('rail'), CLIMB = SP('climb'), FORE = SP('fore'), CLEAT = SP('cleat'), TILL = SP('tiller'), NAMEW = SP('nameP'), SAILW = SP('sailMid'), MASTW = SP('mastTop');
  const DW40 = v3(JAWP.x + 0.6, -1.45, JAWP.z + 1.6);               // Daniel in the water, a few metres off the bow
  const DW41 = CLIMB.clone().setY(-1.45).add(v3(-0.35, 0, -0.25));   // ... pulled in to the hull under the rail
  const RAILH = RAIL.clone().setY(RAIL.y + HD.mia);
  // pier-head people (lines 47-51, 57)
  const MAYOR = v3(6.6, DECK, -44.3), DADE = v3(6.9, DECK, -44.35), MOM = v3(-6.3, DECK, -43.6), DADN = v3(MOORB.x - 0.9, DECK, MOORB.z - 0.6);
  const GUARDR = [v3(1.5, DECK, -40.2), v3(5.4, DECK, -44.0)], FISHR = [v3(-0.5, DECK, -41.3), v3(4.6, DECK, -44.2)];
  const DADRUN = [v3(2.0, DECK, -27.5), v3(2.6, DECK, -37.6)];

  // ======================================================================================================================
  // SHOTS
  // ======================================================================================================================
  const shots = {
    // 40 "She threw me the rope." Low on the water in front of Daniel (3/4): his wet face big and sharp, glasses on, both hands
    //     on the rope that runs up out of frame to Mia at the rail (QA: was an OTS 4 m back, Daniel tiny behind her arm).
    40: (u, t, d) => {
      base('a3storm', JAWP);
      const tp = wd('rope'), mp = SP('rail');
      const dp = DW40.clone().lerp(DW41, 0.22 + 0.08 * ease(u)); dp.y += 0.05 * Math.sin(t * 2.2);
      S('mia', mp, faceTo(mp, dp), { t, face: 'f_c_brave', reach: 0.55 + 0.15 * pop(t - tp + 0.1), lookAt: head('dan', 0.85) });
      S('dan', dp, faceTo(dp, mp), { t, face: 'f_c_worried_open', reach: 1.0 - 0.08 * snap(u, tp / d, 6, 0.45), lookAt: head('mia'), lookW: 0.5, calm: true });
      rope('throw', hand('mia').lerp(hand('mia', 'ArmL'), 0.5), hand('dan').lerp(hand('dan', 'ArmL'), 0.5), v3(0.2, -0.25, 0.1));
      white(t, { ring: [1.0, 0.3], at: dp.clone().setY(0) });
      const dh = headW('dan'), mh = headW('mia'), fw = flat(mh.clone().sub(dh)), sd = v3(0, 1, 0).cross(fw);
      const cp = dh.clone().addScaledVector(fw, 2.1).addScaledVector(sd, -0.9).setY(Math.max(0.5, dh.y + 0.22));
      camAt(cp, dh.clone().add(v3(0, -0.3, 0)));
      warm.position.copy(dh).addScaledVector(fw, 1.2).addScaledVector(sd, 0.6).add(v3(0, 0.9, 0)); warm.intensity = 4.5; // a warm bounce on his wet face (the storm key is cold and behind)
    },
    // 41 "Climb, Daniel! she screamed." Low off the water: Daniel's wet face near (3/4), Mia screaming over the rail far.
    41: (u, t, d) => {
      base('a3storm', JAWP);
      const tc = wd('climb'), tsc = wd('screamed'), mp = SP('rail');
      const dp = DW41.clone(); dp.y += 0.05 * Math.sin(t * 2.4);
      const cp = dp.clone().add(v3(-2.1, 0, -4.1)); cp.y = 0.24; // off the end of the pier head, low on the water
      S('mia', mp, faceTo(mp, dp), { t, face: 'f_c_scream', talk: true, point: 0.9 * pop(t - tc + 0.05) * (1 - 0.6 * clamp((t - tsc) * 2)), reach: 0.3, lookAt: head('dan', 0.9) });
      S('dan', dp, faceTo(dp, cp.clone().lerp(mp, 0.3)), { t, face: 'f_c_terror', reach: 0.6, lookAt: tagIs('dan') ? 'cam' : head('mia'), calm: true }); // 41b: to the lens (his face is to the hull when he looks up at her)
      rope('throw', hand('mia').lerp(hand('mia', 'ArmL'), 0.5), hand('dan').lerp(hand('dan', 'ArmL'), 0.5), v3(0.3, -0.15, 0.15));
      white(t, { ring: [1.0, 0.28], at: dp.clone().setY(0) });
      // QA_LOOK: one near-far frame put Daniel's face on the bottom edge and cut Mia off at the top; now two sub-shots:
      // 41a from Daniel in the water up at Mia screaming over the rail, 41b (on 'she') his wet face, low off the water
      { const dh = headW('dan'), mh = headW('mia'), out = flat(dh.clone().sub(boatState.pos)), al = v3(0, 1, 0).cross(out); // Daniel's head is against the hull, Mia right above him at the rail
        if (tagIs('dan')) faceCam('dan', 15, 14, 1.9, [0, 0.02, 0]); // in front of him, a little above (QA verify: the outboard camera saw his hair, one lens): his wet face to the lens, both lenses, DANIEL's hull behind
        else faceCam('mia', 20, -26, 2.4, [0, -0.05, 0]); }     // low, in front of her: she screams down over the rail
    },
    // 42 "I climbed as fast as I could." Side-on up the hull on the rope, the water swelling behind; on "fast" from above the rail.
    42: (u, t, d) => {
      base('a3storm', JAWP);
      const tf = wd('fast'), k = ease(clamp(t / d)), mp = SP('rail', 0.1, 0, -1.3);
      const dp = DW41.clone().lerp(CLIMB, 0.6); dp.y = lerp(-1.45, BOAT.spots.deck(3.35) - 1.3, k);
      S('dan', dp, faceTo(dp, CLIMB.clone().add(v3(1, 0, 0))), { t: 0.21 + t * 0.28, face: 'f_c_terror', climb: 1, lookAt: 'cam' }); // a slower hand-over-hand, phased so no arm crosses his face in 42b
      S('mia', mp, faceTo(mp, dp) + 0.3, { t, face: 'f_c_scream', reach: 0.6 + 0.35 * clamp((t - tf) * 3), lookAt: head('dan') });
      const sw = clamp((t - tf + 0.3) / (d - tf + 0.3));
      white(t, { dome: 0.25 + 1.2 * sw * sw, ring: [2.5 + 2.5 * sw, 0.4 + 0.4 * sw] });
      const dh = headW('dan');
      // QA_LOOK: the camera over the rail sat behind Mia's head (a hair blob over the top half); now along the hull, clear of her.
      // QA (fix list): 42a was side-on and his climbing arms covered his face. He faces the hull, so his face only reads from
      // up along the hull: both sub-shots now use that angle (he looks up at the lens), 42a wider with the swell below him,
      // 42b pushed in on "fast"; the hand-over-hand runs slower, so an arm crosses his face less often.
      const out = flat(dh.clone().sub(boatState.pos)), al = v3(0, 1, 0).cross(out), kk = tagIs('top') ? 1 : 1.9;
      camAt(dh.clone().add(v3(0, 0.75 * kk, 0)).addScaledVector(al, -0.8 * kk).addScaledVector(out, 1.0 * kk), dh.clone().add(v3(0, tagIs('top') ? -0.15 : -0.45, 0)));
    },
    // 43 "A giant mouth came up out of the water." The water bulges by the bow; on "mouth" the jaws burst up (CRASH + flash).
    43: (u, t, d) => {
      base('a3storm', JAWP);
      const tm = wd('mouth') - 0.06, k = t < tm ? 0 : spr(t - tm, 3.2, 0.55), mp = SP('rail');
      const dk = BOAT.spots.deck(3.35), dp = DW41.clone().lerp(CLIMB, 0.6); dp.y = dk - 1.3;
      S('dan', dp, faceTo(dp, CLIMB.clone().add(v3(1, 0, 0))), { t, face: 'f_c_terror', climb: 1, lookAt: JAWP.clone().setY(3) });
      S('mia', mp, faceTo(mp, JAWP), { t, face: 'f_c_scream', reach: 0.9, lookAt: JAWP.clone().setY(4) });
      jaws(Math.min(1.04, k), 0.2 + 0.42 * clamp(k));
      white(t, { dome: t < tm ? 1.3 + 0.5 * (t / tm) : 0, ring: [t < tm ? 4.5 : 6 + 3 * k, 0.85], spray: t >= tm ? [tm, 1, 3.4] : null });
      cam();
    },
    // 44 "It snapped shut right where my feet had just been." The snap (shake); then Daniel sprawled on deck, the jaws sinking.
    44: (u, t, d) => {
      base('a3storm', JAWP);
      const ts = wd('snapped') - 0.02, sh = clamp((t - ts) / 0.12), tw = wd('where'), sink = clamp((t - tw - 0.15) / (wd('been') - tw + 0.2));
      jaws(1 - 0.95 * ease(sink), lerp(0.62, 0.03, ease(sh)));
      white(t, { ring: [8, 0.85 - 0.4 * sink], spray: [ts, 0.9, 3.6] });
      const shake = tagIs('snap') && t > ts && t < ts + 0.25 ? 0.04 * (1 - (t - ts) / 0.25) : 0;
      if (tagIs('snap')) {
        const up = clamp((t - ts + 0.3) / 0.4), dk = BOAT.spots.deck(3.35), dp = DW41.clone().lerp(CLIMB, 0.6 + 0.6 * up); dp.y = dk - 1.3 + 1.3 * up;
        S('dan', dp, faceTo(dp, CLIMB.clone().add(v3(1, 0, 0))), { t, face: 'f_c_terror', climb: 1 - up });
        S('mia', SP('rail'), faceTo(SP('rail'), dp), { t, face: 'f_c_scream', reach: 0.9, lookAt: head('dan') });
        cam(null, null, null, null, 0, 44, shake, t);
      } else {
        const dp = SP('fore', 0.15, -0.6, -0.3), away = dp.clone().add(flat(dp.clone().sub(JAWP)).add(v3(0, 0, 0.35))); // sprawled on the deck, his back to the jaws
        S('dan', dp, faceTo(dp, away), { t, face: 'f_c_terror', sit: 1, reach: 0.25, scared: 0.6, lookAt: 'cam', lookW: 0.6 });
        const side = v3(0, 1, 0).cross(flat(away.clone().sub(dp))), mp = dp.clone().addScaledVector(side, -0.75).add(v3(0, 0, 0.15));
        S('mia', mp, faceTo(mp, away) + 0.5, { t, face: 'f_c_worried_open', sit: 1, reach: 0.45, lookAt: head('dan', 0.6) });
        faceCam('dan', -12, -4, 2.7, [0.0, 0.15, 0]);
      }
    },
    // 45 "Mia grabbed Dad's fishing knife and cut the rope that tied the boat to the dock."
    //     45a MCU Mia (low, the gold sun breaking behind her): she snatches the knife up beside her face on "grabbed".
    //     45b on "cut": its own ECU (QA: was a camera behind her arm, a giant block hand over the cut): the bare blade sawing
    //     on the stern line from the outboard side, her fist small behind the handle; on "boat" the line parts and both ends
    //     spring apart and drop away (the bollard end into the gap, the cleat end down the hull), held to the end of the line.
    45: (u, t, d) => {
      base('a3gold', CLEAT);
      const tg = wd('grabbed'), tc = wd('cut'), tb = wd('boat'), kn = SP('knife');
      const ms = CLEAT.clone().add(v3(0.85, 0, -0.3)); ms.y = BOAT.spots.deck(-3.9);
      const cl = SP('cleat'), mb = MOORB.clone().add(v3(0, 0.45, 0));
      if (tagIs('grab')) {
        const mp = SP('stern', 0.6, 0, 0.5), up = pop(t - tg, 5, 0.42);
        S('mia', mp, faceTo(mp, kn), { t, face: t > tg + 0.15 ? 'f_c_angry_open' : 'f_c_brave', point: t > tg ? 1.35 * up : 0, reach: t < tg ? 0.15 : 0, lookAt: t > tg + 0.2 ? 'cam' : kn, lookW: 0.45 });
        if (!SET.moorLine || !SET.moorLine.visible) rope('moor', cl, mb, 0.3);
        if (t > tg + 0.06) { const ch = CH.mia, hr = hand('mia'), mh = headW('mia'), bd = mh.clone().sub(hr).setY(0).normalize().multiplyScalar(-0.35).add(v3(0, 1, 0)).normalize();
          knifeAt(hr.addScaledVector(bd, 0.04), bd, flat(mh.clone().sub(hr)).negate()); }
        faceCam('mia', -25, -10, 2.5, [0, 0.0, 0]);
        warm.position.copy(E.camera.position).add(v3(0, 1.2, 0)).lerp(headW('mia'), 0.5); warm.intensity = 3.2;
        return;
      }
      // the cut: Mia at the stern lifts the line in her left fist and saws just outboard of it with the knife in her right
      const saw = t > tc && t < tb ? Math.sin((t - tc) * 21) : 0;
      S('mia', ms, faceTo(ms, CLEAT), { t, face: 'f_c_angry_open', reach: 0.5 + 0.05 * saw, lookAt: CLEAT });
      const dn = SP('tiller', 0.4, 0, 0.6); S('dan', dn, faceTo(dn, CLEAT), { t, face: 'f_c_worried', lookAt: CLEAT, calm: true });
      const hr = hand('mia'), hl = hand('mia', 'ArmL');
      const lift = hl.clone().add(v3(0, 0.02, 0));                                        // the line runs over her left fist
      const toB = mb.clone().sub(lift).normalize();                                       // along the line, toward the bollard
      const C = lift.clone().addScaledVector(toB, 0.8);                                   // the cut: outboard of her fist, over the gap
      const across = v3(0, 1, 0).cross(toB).normalize(); if (across.dot(hr.clone().sub(C)) > 0) across.negate(); // blade points away from her right hand
      const down = v3(0, -1, 0).addScaledVector(toB, toB.y).normalize();
      const edge = down.clone().addScaledVector(toB, -0.9).normalize();                     // the blade tipped toward the lens (its flat reads, not its spine)
      const free = t < tb ? 0 : clamp((t - tb) / 0.9), dropT = Math.max(0, t - tb);
      // the knife: edge down on the line, blade across it, sawing along its own length; on "boat" it drops through
      const kc = C.clone().addScaledVector(edge, -0.07 + 0.11 * ease(clamp(dropT / 0.12))).addScaledVector(across, 0.035 * saw - 0.02);
      knifeAt(kc.clone().addScaledVector(across, -0.3), across, edge);
      if (t < tb) { rope('moor', mb, C, 0.12); rope('moorB', cl, lift, 0.05); rope('moorC', lift, C, 0.0); }
      else { // two free ends: the bollard end swings down into the gap and falls, the boat end drops down the hull
        const g = 4.9 * dropT * dropT, e1 = C.clone().addScaledVector(toB, 0.25 * ease(free)).add(v3(0, -Math.min(g, 3.2), 0)).add(across.clone().multiplyScalar(0.08 * Math.sin(dropT * 9) * (1 - free)));
        const e2 = C.clone().addScaledVector(toB, -0.1 - 0.3 * ease(free)).add(v3(0, -Math.min(g * 0.8, 1.6), 0));
        rope('moor', mb, e1, 0.1 + 0.35 * free); rope('moorB', cl, lift, 0.05); rope('moorC', lift, e2, 0.02 + 0.05 * free); }
      if (tagIs('cut')) { // ECU from above and behind her fist: the blade's flat across the line, the water of the gap below
        camAt(C.clone().addScaledVector(toB, -1.35).addScaledVector(across, 0.62).add(v3(0, 0.85, 0)), C.clone().addScaledVector(toB, 0.1).addScaledVector(across, 0.08).add(v3(0, -0.12, 0)));
        warm.position.copy(C).addScaledVector(toB, -0.3).addScaledVector(across, 0.6).add(v3(0, 0.7, 0)); warm.intensity = 5.0; // a hot glint on the steel
      } else cam();
    },
    // 46 "The wind filled the sail, and we started moving." Low up the mast: the sail cracks full; Daniel at the tiller, the pier sliding away.
    46: (u, t, d) => {
      base('a3gold', boatState.pos);
      onDeck('dan', 'tiller', 0, { face: 'f_c_brave', hold: 0.75, lookAt: SP('fore', 0, 1.5) });
      onDeck('mia', 'fore', PI * 0.9, { face: 'f_c_brave', lookAt: SP('sailMid') }, 0.3, -1.2);
      const cl = SP('cleat'); rope('moorB', cl, cl.clone().add(v3(-0.25, -0.75, 0.2)), 0.04);
      rope('moor', MOORB.clone().add(v3(0, 0.45, 0)), MOORB.clone().add(v3(0.4, -0.75, -0.2)), 0.05);
      if (!tagIs('dan')) camAt(SP('tiller', 0.55, 0.35, 0.2), SP('mastTop', 0, -3.6, -0.9)); else cam();
    },
    // 47 "Stop them! the mayor yelled."  CRASH on the mayor; then OTS behind him to the boat, the guard and a fisherman too late.
    47: (u, t, d) => {
      base('dusk', MAYOR);
      const tb = boatState.pos;
      S('mayor', MAYOR, faceTo(MAYOR, tb), { t, face: 'f_c_angry_open', talk: true, point: 0.95, lookAt: tb.clone().setY(2) });
      const ru = clamp((t - wd('the') + 0.5) / 1.1);
      walk('guard', GUARDR[0], GUARDR[1], ease(ru), t, { speed: 14, face: 'f_c_angry_open' });
      walk('fish1', FISHR[0], FISHR[1], ease(ru), t, { speed: 14 });
      ['c3', 'c5', 'c8', 'c11'].forEach((c, k) => S(c, v3(-1.5 + k * 1.3, DECK, -40.6 + (k % 2) * 0.6), faceTo(v3(-1.5 + k * 1.3, 0, -40.6), tb), { t, face: 'f_c_shock', lookAt: tb.clone().setY(2) }));
      onDeck('dan', 'tiller', 0, { face: 'f_c_brave', hold: 0.75 }); { const mp = SP('stern', 0.4, 0, 0.3); S('mia', mp, faceTo(mp, MAYOR) - 0.35, { t, face: 'f_c_brave', lookAt: MAYOR.clone().setY(3.5), lookW: 0.8 }); } // her body turned to the mayor
      rope('moor', MOORB.clone().add(v3(0, 0.45, 0)), MOORB.clone().add(v3(0.4, -0.75, -0.2)), 0.05);
      // QA_LOOK: every OTS behind the mayor read as a black backlit mass (he is 1-2 m from the boat here); now Mia at the stern,
      // defiant, looking back at him. QA (fix list): the low camera put her near arm (a block) over her mouth; now 3/4 from her
      // other side, just under her eyes, so both arms hang clear below the face
      if (tagIs('ots')) { const ih = headW('mia'), to = headW('mayor').sub(ih).setY(0).normalize(), sd = v3(0, 1, 0).cross(to);
        camAt(ih.clone().addScaledVector(to, 1.75).addScaledVector(sd, -0.7).add(v3(0, -0.2, 0)), ih.clone().add(v3(0, -0.12, 0)));
        warm.position.copy(ih).addScaledVector(to, 1.4).addScaledVector(sd, -0.4).add(v3(0, 0.8, 0)); warm.intensity = 3.0; }
      else faceCam('mayor', 22, -12, 2.8, [0, 0.05, 0]);
    },
    // 48 "Dad ran down the dock, yelling." Low and frontal: Dad runs into the lens down the lamp-lit pier, skids on "yelling".
    48: (u, t, d) => {
      base('dusk', DADRUN[1]);
      const ty = wd('yelling'), k = clamp(t / (ty + 0.1));
      if (t < ty + 0.1) walk('dad', DADRUN[0], DADRUN[1], k, t, { speed: 15, amp: 0.55, face: 'f_c_angry_open', lookAt: 'cam' }); // QA verify: amp 1 swung a fist box over his mouth; the boat is behind the lens
      else S('dad', DADRUN[1], faceTo(DADRUN[1], boatState.pos), { t, face: 'f_c_angry_open', talk: true, point: 0.9 * spr(t - ty, 5, 0.45), lookAt: boatState.pos.clone().setY(2) });
      S('mayor', MAYOR.clone().add(v3(-1.2, 0, 1.4)), faceTo(MAYOR, boatState.pos), { t, face: 'f_c_angry_open', point: 0.6 });
      cam();
    },
    // 49 "But he wasn't yelling my name." Daniel's profile at the stern, near; Dad yelling on the edge, far and shrinking.
    49: (u, t, d) => {
      base('dusk', DADE);
      S('dad', DADE, faceTo(DADE, boatState.pos), { t, face: 'f_c_angry_open', talk: true, reach: 0.65, lookAt: boatState.pos.clone().setY(2.5) });
      KEY.visible = true; holdIn(KEY, 'dad', 'ArmR');
      onDeck('dan', 'stern', 0, { face: 'f_c_worried', calm: true, lookAt: head('dad'), lookW: 0.3 }, 0.25, 0.3);
      onDeck('mia', 'tiller', 0.4, { face: 'f_c_worried', hold: 0.6 }, -0.3, 0.2);
      const dnh = headW('dan'), dh = headW('dad'), fw = flat(dnh.clone().sub(dh)), sd = v3(0, 1, 0).cross(fw);
      const P = dnh.clone().addScaledVector(fw, 1.7).addScaledVector(sd, 0.3).add(v3(0, 0.6, 0)), dir = dnh.clone().sub(P).normalize().add(dh.clone().sub(P).normalize());
      camAt(P, P.clone().add(dir));
    },
    // 50 "He was yelling for his boat." OTS behind Dad: his arms reach for the hull with DANIEL on it, sliding away.
    50: (u, t, d) => {
      base('dusk', DADE);
      const bp = boatState.pos;
      S('dad', DADE, faceTo(DADE, bp), { t, face: 'f_c_angry_open', talk: true, point: 0.95 + 0.06 * Math.sin(t * 5), lookAt: SP('nameP') }); // one arm out (the key in it): both reaching put a block over the lens
      KEY.visible = true; holdIn(KEY, 'dad', 'ArmR', 0.4 * Math.sin(t * 6));
      onDeck('dan', 'stern', PI, { face: 'f_c_worried', calm: true, lookAt: head('dad') }, 0.25, 0.3); onDeck('mia', 'tiller', 0.4, { face: 'f_c_worried', hold: 0.6 }, -0.3, 0.2);
      rope('moor', MOORB.clone().add(v3(0, 0.45, 0)), MOORB.clone().add(v3(0.4, -0.75, -0.2)), 0.05);
      const dh = headW('dad'), nm = SP('nameP'), fw = flat(nm.clone().sub(dh)), rt = fw.clone().cross(v3(0, 1, 0));
      // QA_LOOK: the OTS camera sat 2 m behind his back, so his yellow coat filled half the frame and the boat was a speck; now
      // 50a his yelling face, low and 3/4 (the key in his raised hand). QA (fix list): 50b's OTS had his arm as a block over the
      // left of frame; now an insert on the hull: DANIEL sliding past low over the water, the pier and Dad small beyond it
      if (tagIs('name')) {
        const nc = BB.getObjectByName('NameCenterF'), N = nc ? nc.getWorldPosition(v3(0, 0, 0)) : SP('nameP');
        const q = BB.getWorldQuaternion(new THREE.Quaternion()), out = v3(0, 0, -1).applyQuaternion(q).setY(0).normalize(), aft = v3(-1, 0, 0).applyQuaternion(q).setY(0).normalize();
        if (!nc) { out.copy(BOAT.Rl).negate().applyQuaternion(q); aft.copy(BOAT.Fl).negate().applyQuaternion(q); }
        camAt(N.clone().addScaledVector(out, 7.2).addScaledVector(aft, 4.6).setY(0.75), N.clone().addScaledVector(aft, 0.4).add(v3(0, -0.15, 0)));
        warm.position.copy(N).addScaledVector(out, 1.6).add(v3(0, 1.2, 0)); warm.intensity = 3.5;
      } else faceCam('dad', -28, -12, 2.6, [0, 0.0, 0]);
    },
    // 51 "Mom just stood there and cried." Low MCU under the pier-head lamp, warm light on her face, the crowd soft behind.
    51: (u, t, d) => {
      base('dusk', MOM);
      const tc = wd('cried');
      S('mom', MOM, faceTo(MOM, boatState.pos) + 0.25, { t, face: 'f_c_cry', calm: true, scared: 0.12, reach: 0.0, act: [[tc - 0.2, 'hold', { upper: true, w: 0.0 }]], headX: 0.12 + 0.1 * spr(t - tc, 4, 0.6), lookAt: boatState.pos.clone().setY(1.5) });
      ['c1', 'c4', 'c6', 'c9', 'c12', 'c14'].forEach((c, k) => S(c, v3(-4.2 + k * 1.15, DECK, -40.4 - (k % 3) * 0.7), faceTo(v3(-4.2 + k * 1.15, 0, -40.4), boatState.pos), { t, face: k % 2 ? 'f_c_worried' : 'f_c_shock', lookAt: boatState.pos.clone().setY(2) }));
      warm.position.copy(MOM).add(v3(0.9, 3.4, -0.4)); warm.intensity = 4;
      cam();
    },
    // 52 "We sailed out past the rocks, and we never went back." The boat through the breakwater past the lighthouse; then
    //     behind the two kids at the stern, the town far away (they never turn round).
    52: (u, t, d) => {
      base('dusk', boatState.pos);
      onDeck('dan', 'tiller', 0, { face: 'f_c_brave', hold: 0.7, lookAt: SP('fore', 0, 1.6) });
      onDeck('mia', 'stern', 0.3, { face: 'f_c_neutral', calm: true }, 0.95, 0.5);
      if (tagIs('back')) { onDeck('dan', 'stern', PI, { face: 'f_c_worried', calm: true }, -0.1, 0.4); onDeck('mia', 'stern', PI, { face: 'f_c_neutral', calm: true }, 0.55, 0.4); } // looking back at the town
      if (tagIs('rocks')) { white(t, { ring: [2.6, 0.55], at: REEF }); const lh = LH.getWorldPosition(v3(0, 0, 0)).add(v3(0, 6, 0)); camAt(v3(4, 1.7, -124), boatState.pos.clone().add(v3(0, 2.6, 0)).lerp(lh, 0.3)); }
      else cam();
    },
    // 53 "I promised I'd save Mia," CU Daniel at the tiller, the sunset behind him; he looks across at Mia on "save".
    53: (u, t, d) => {
      base('a3blue', boatState.pos);
      const ts = wd('save');
      onDeck('mia', 'aft', -PI / 2, { face: 'f_c_grin', calm: true, lookAt: SP('fore', 0, 1.6) });
      onDeck('dan', 'tiller', 0.2, { face: 'f_c_worried', hold: 0.6, calm: true, lookAt: t > ts - 0.1 ? head('mia') : SP('fore', 0, 1.6) });
      warm.position.copy(SP('tiller', 0.9, 2.2, 1.2)); warm.intensity = 2.2;
      cam();
    },
    // 54 "but she saved me first." CU Mia in the cockpit, grinning, the knife held up on "saved".
    54: (u, t, d) => {
      base('a3blue', boatState.pos);
      const tv = wd('saved'), lift = pop(t - tv + 0.08); // the knife goes up on "saved"
      onDeck('mia', 'aft', -PI / 2, { face: 'f_c_grin', point: 0.9 * lift, lookAt: 'cam', lookW: 0.8 });
      onDeck('dan', 'tiller', 0.2, { face: 'f_c_brave', hold: 0.6, calm: true, lookAt: head('mia') });
      holdIn(KNIFE, 'mia', 'ArmR', -0.6);
      faceCam('mia', 25, -12, 2.3, [0, -0.1, 0]);
    },
    // 55 "Now it's just me and Mia," over Mia's shoulder onto Daniel, the empty sea at blue hour behind him (pull-out).
    55: (u, t, d) => {
      base('a3blue', boatState.pos);
      onDeck('mia', 'aft', -0.95, { face: 'f_c_grin', calm: true, lookAt: head('dan'), lookW: 0.45 }, 0.35, 0.35);
      { const dp = SP('tiller'); S('dan', dp, faceTo(dp, CH.mia.g.position) - 0.25, { t: CUR.lt, face: 'f_c_neutral', hold: 0.5, calm: true, lookAt: head('mia') }); } // turned to her (and so to the lens) // QA_LOOK: turned to the lens side (was -PI/2 - 0.3: her back to the camera); QA: moved clear of the deck box that hid her
      const mid = headW('dan').lerp(headW('mia'), 0.5), port = v3(0, 0, 0).sub(SP('mid', 1, 0, 0)).add(SP('mid')).setY(0).normalize(), fwd = SP('mid', 0, 0, 1).sub(SP('mid')).setY(0).normalize();
      // QA_LOOK: was 9.5 m off at y 1.5 (two small dark silhouettes); now 5 m off, under their eyes, a warm bounce on the faces
      // QA (fix list): Daniel's face was small (two figures side by side, 5 m off); now over Mia's shoulder onto Daniel: his face
      // and glasses big, her hair soft in the corner, the empty sea and the last light behind him (the pull-out opens it up)
      { const dh = headW('dan'), mh = headW('mia'), ax = flat(mh.clone().sub(dh)), sd = v3(0, 1, 0).cross(ax);
        camAt(mh.clone().addScaledVector(ax, 0.95).addScaledVector(sd, -0.55).add(v3(0, 0.05, 0)), dh.clone().lerp(mh, 0.22).add(v3(0, -0.05, 0)));
        warm.position.copy(dh).addScaledVector(ax, 1.4).add(v3(0, 0.7, 0)); warm.intensity = 4.0; }
    },
    // 56 "and Mia is eight." The slow dread push on Mia; her smile fades on "eight".
    56: (u, t, d) => {
      base('a3blue', boatState.pos);
      const te = wd('eight');
      onDeck('mia', 'aft', -PI / 2, { face: t > te ? 'f_c_neutral' : 'f_c_grin', calm: true, lookAt: SP('mid', -12, 2.5, 10), lookW: 0.6 });
      onDeck('dan', 'tiller', 0.2, { face: 'f_c_worried', hold: 0.6, calm: true });
      faceCam('mia', 18, -6, 1.9, [0, -0.08, 0]);
    },
    // 57 "In seven years, Dad would've wanted a bigger boat." Night: the plaque (CRASH on "seven"); Dad alone at the empty
    //     mooring turns his head to the big trawler on "wanted".
    57: (u, t, d) => {
      base('night', tagIs('plaque') ? PLAQ : DADN);
      if (SET.plaqueState) SET.plaqueState('after');
      const tw = wd('wanted');
      S('dad', DADN, faceTo(DADN, v3(DADN.x + 6, 0, DADN.z - 8)), { t, face: t > tw ? 'f_c_smug' : 'f_c_neutral', calm: true, lookAt: t > tw - 0.05 ? TRW.clone().setY(4) : v3(DADN.x + 6, 2, DADN.z - 8), lookW: 1 });
      KEY.visible = true; holdIn(KEY, 'dad', 'ArmR');
      rope('moor', MOORB.clone().add(v3(0, 0.45, 0)), MOORB.clone().add(v3(0.4, -0.75, -0.2)), 0.05);
      if (tagIs('plaque')) { warm.position.copy(PLAQ.clone().add(v3(1.0, 0.8, 1.6))); warm.intensity = 3.5; cam(); }
      else { faceCam('dad', 38, -10, 3.0, [0, -0.1, 0]); warm.position.copy(E.camera.position).add(v3(0, 1.0, 0)).lerp(headW('dad'), 0.45); warm.intensity = 4; }
    },
    // 58 "So we took this one." The hull name gliding past in the moonlight; then the boat sails toward the moon. Fade.
    58: (u, t, d) => {
      base('night', boatState.pos);
      onDeck('dan', 'tiller', 0, { face: 'f_c_brave', hold: 0.7, calm: true }); onDeck('mia', 'cabinTop', PI * 0.1, { face: 'f_c_grin', sit: 1, calm: true });
      warm.position.copy(SP('mid', -2.5, 1.6, 0)); warm.intensity = tagIs('name') ? 3 : 0;
      cam();
    },
  };

  // the lake's warm bounce by the faces: every act-3 shot that does not place its own gets one by the camera (dusk / night)
  const { camera } = E, _r = v3(0, 0, 0);
  for (const k of Object.keys(shots)) { const f = shots[k]; shots[k] = (u, t, d, i) => { f(u, t, d, i);
    if (warm.intensity === 0) { _r.set(1, 0, 0).applyQuaternion(camera.quaternion); warm.position.copy(camera.position).addScaledVector(_r, 0.7).add(v3(0, 0.9, 0)); warm.intensity = E.curLookName === 'night' ? 2.0 : 2.6; } }; }

  // ======================================================================================================================
  // THE CUT (sub-shots on words). Coordinates come from the anchors above; trk follows the moving boat / characters.
  // ======================================================================================================================
  const D = (a, b) => a.clone().sub(b);
  const sub = {
    40: [{ P: [0, 0, 0], L: [0, 0, 0], push: 0.08, fov: 44 }],                                    // (dynamic) low on the water: Daniel's face, the rope up to Mia
    41: [{ P: [0, 0, 0], L: [0, 0, 0], push: 0.12, fov: 38, roll: [0, -1.5] },                   // (dynamic) LOW from the water: Mia screams over the rail
      { at: 'she', tag: 'dan', P: [0, 0, 0], L: [0, 0, 0], push: 0.10, fov: 38 }],                 // (dynamic) Daniel's wet face, looking up at her
    42: [
      { P: [0, 0, 0], L: [0, 0, 0], push: 0.08, fov: 44 },                                     // (dynamic) up along the hull, wider: his face up, the swell below
      { at: 'fast', tag: 'top', P: [0, 0, 0], L: [0, 0, 0], push: 0.12, fov: 40 },               // (dynamic) from over the rail, his face up
    ],
    43: [
      { L: arr(JAWP.clone().lerp(CLIMB, 0.35).add(v3(0, 1.4, 0))), a: 228, e: 2, r: 10, push: 0.06, fov: 44 },                        // the bulge by the bow
      { at: 'mouth', P: arr(JAWP.clone().add(v3(-15.2, 3.0, -14.4))), L: arr(JAWP.clone().add(v3(0, 3.0, 1.6))), crash: 0.22, fov: 50 }, // CRASH: the jaws (QA_LOOK: was a camera beside the lower jaw, the mouth only spikes at the edges; now the open mouth frames the boat and the kids)
    ],
    44: [
      { tag: 'snap', P: arr(JAWP.clone().add(v3(-11.2, 1.8, -11.4))), L: arr(JAWP.clone().add(v3(-0.7, 2.5, 1.1))), crash: 0.25, crashAt: 'snapped', fov: 46 }, // QA_LOOK: was a/e/r from inside the jaws (a dark wall)     // CRASH on the snap
      { at: 'where', P: [0, 0, 0], L: [0, 0, 0], push: 0.08, fov: 42 },                                                                  // (dynamic) Daniel on deck
    ],
    45: [
      { tag: 'grab', P: [0, 0, 0], L: [0, 0, 0], push: 0.1, fov: 40 },                                                                   // (dynamic) MCU Mia, low: the knife snatched up
      { at: 'cut', tag: 'cut', P: [0, 0, 0], L: [0, 0, 0], push: 0.07, fov: 30 },                                                        // (dynamic) ECU the blade on the line; it parts on "boat"
    ],
    46: [
      { P: [0, 0, 0], L: [0, 0, 0], push: 0.08, fov: 44, roll: [0, 2] },                                                                      // (dynamic) low up the mast: the sail fills                             // up the mast: the sail fills
      { at: 'we', tag: 'dan', L: [0, 0, 0], trk: ['dan', [0, 1.7, 0], 1], a: 168, e: -8, r: 3.2, push: 0.08, fov: 42 },                                     // Daniel at the tiller
    ],
    47: [
      { P: [0, 0, 0], L: [0, 0, 0], crash: 0.3, fov: 38 },                                                                                    // (dynamic) CRASH on the mayor                                         // CRASH on the mayor
      { at: 'the', tag: 'ots', P: [0, 0, 0], L: [0, 0, 0], push: 0.06, fov: 44 },                                                               // (dynamic) OTS -> the boat       // OTS -> the boat
    ],
    48: [
      { L: [0, 0, 0], trk: ['dad', [0, 1.9, 0], 1], a: 150, e: -5, r: 5.0, push: 0.36, fov: 40 },                                              // Dad runs into the lens (QA verify: his swinging arm boxed over his mouth; now a smaller arm swing, his face up to the lens)
    ],
    49: [{ P: [0, 0, 0], L: [0, 0, 0], push: -0.08, fov: 42 }],                                                                                           // (dynamic: profile + far Dad)
    50: [{ P: [0, 0, 0], L: [0, 0, 0], push: 0.1, fov: 38 },                                     // (dynamic) Dad yelling, low 3/4
      { at: 'his', tag: 'name', P: [0, 0, 0], L: [0, 0, 0], push: 0.06, fov: 36 }],                  // (dynamic) insert: DANIEL on the hull, Dad far beyond
    51: [
      { L: arr(MOM.clone().add(v3(0, HD.mom, 0))), a: 146, e: -12, r: 3.4, push: 0.08, fov: 40 },                                            // Mom under the lamp
    ],
    52: [
      { tag: 'rocks', P: [0, 0, 0], L: [0, 0, 0], push: 0.06, fov: 46 },                                  // seaward of the gap: the boat comes through, the lighthouse, the rocks                                // past the lighthouse and rocks
      { at: 'never', tag: 'back', L: [0, 0, 0], trk: ['dan', [0.3, 1.5, 3.5], 1], a: 172, e: 6, r: 5.6, push: -0.1, fov: 44 },                   // behind the kids -> the town
    ],
    53: [
      { L: [0, 0, 0], trk: ['dan', [0, 1.75, 0], 1], a: 210, e: -10, r: 2.4, push: 0.1, fov: 38, roll: [0, 1] },                               // CU Daniel, sunset rim
    ],
    54: [
      { P: [0, 0, 0], L: [0, 0, 0], push: 0.1, fov: 38 },                                               // CU Mia, the knife up
    ],
    55: [
      { P: [0, 0, 0], L: [0, 0, 0], push: -0.12, fov: 46 },                                               // two kids alone, the reflection
    ],
    56: [
      { P: [0, 0, 0], L: [0, 0, 0], push: 0.15, fov: 34 },                                               // the dread push
    ],
    57: [
      { tag: 'plaque', L: arr(PLAQ.clone().add(v3(0, -0.35, 0))), a: 0, e: -10, r: 3.9, push: 0.04, fov: 34, crash: 0.25, crashAt: 'seven' },  // the plaque
      { at: 'dad', P: [0, 0, 0], L: [0, 0, 0], push: 0.08, fov: 40 },                                  // Dad alone at night
    ],
    58: [
      { tag: 'name', L: [0, 0, 0], trk: ['boat', [0, 0.6, 0], 1], a: 270, e: 2, r: 6, pan: -14, fov: 40 },                                     // the name gliding past
      { at: 'one', L: [0, 0, 0], trk: ['boat', [0, 3.0, 0], 1], a: 8, e: 2.5, r: 26, push: -0.1, fov: 44 },                                    // toward the moon; fade
    ],
  };

  return {
    lines: [40, 58], shots, sub,
    // no events here: every act-3 sound (object cues gated on screen, stings + crash zooms, drones) is placed by cues.js
    events() {},
  };
}
